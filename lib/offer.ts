import prisma, { type RawCapable } from './prisma';
import { OFFER_ID, offerForCount, confirmBooking } from './offer-policy';
// Count permanent booking receipts, not enquiry/status totals. Changing a project's
// status or rolling into another week never replenishes the founding offer.
async function countBookings(db: RawCapable) {
  const rows = await db.$queryRawUnsafe<{ details: string }[]>(`SELECT "details" FROM "Lead" WHERE "type"='launch-brief' AND "details" LIKE '%foundingBooking%'`);
  return rows.filter(row => {
    try { const booking = JSON.parse(row.details).foundingBooking; return booking?.offerId === OFFER_ID && booking?.priceUSD === 500; }
    catch { return false; }
  }).length;
}
export async function readLaunchOffer() {
  try {
    return offerForCount(await countBookings(prisma));
  } catch {
    return { offerId: OFFER_ID, remainingSlots: null, priceUSD: null, standardPriceUSD: 750, availabilityKnown: false };
  }
}
export async function updateLeadStatus(id: string, status: string, agreedPrice?: number) {
  if (!['new', 'contacted', 'sold', 'junk'].includes(status)) throw new Error('Invalid status.');
  if (status !== 'sold') return prisma.lead.update({ where: { id }, data: { status } });
  return prisma.$transaction(async tx => {
    // Serialise bookings across every application instance, not just this process.
    await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(73662701)');
    const [lead] = await tx.$queryRawUnsafe<{ details: string | null; type: string }[]>('SELECT "details", "type" FROM "Lead" WHERE "id"=$1 FOR UPDATE', id);
    if (!lead || lead.type !== 'launch-brief') throw new Error('Launch brief not found.');
    const details = JSON.parse(lead.details || '{}');
    const updated = confirmBooking(details, await countBookings(tx), Number(agreedPrice));
    await tx.$executeRawUnsafe('UPDATE "Lead" SET "status"=$1, "details"=$2 WHERE "id"=$3', status, JSON.stringify(updated), id);
    return updated;
  });
}
