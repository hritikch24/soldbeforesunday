import prisma, { type RawCapable } from './prisma';
import { OFFER_ID, offerForCount, confirmBooking } from './offer-policy';
import { getSprintWindow } from './sprint';
// Count permanent booking receipts, not enquiry/status totals. Changing a project's
// status or rolling into another week never replenishes the founding offer.
async function countBookings(db: RawCapable, intakeId: string) {
  const rows = await db.$queryRawUnsafe<{ details: string }[]>(`SELECT "details" FROM "Lead" WHERE "type"='launch-brief' AND ("details" LIKE '%foundingBooking%' OR "details" LIKE '%confirmedBooking%')`);
  let founding = 0, weekly = 0;
  for (const row of rows) {
    try {
      const d = JSON.parse(row.details), booking = d.foundingBooking;
      if (booking?.offerId === OFFER_ID && booking?.priceUSD === 500) founding++;
      const bookingIntake = d.confirmedBooking?.intakeId || (booking ? d.intakeId : null);
      if (bookingIntake === intakeId) weekly++;
    } catch { /* Legacy non-JSON records cannot contain booking receipts. */ }
  }
  return { founding, weekly };
}
export async function readLaunchOffer() {
  try {
    const counts = await countBookings(prisma, getSprintWindow().intakeId);
    return offerForCount(counts.founding, counts.weekly);
  } catch {
    return { offerId: OFFER_ID, remainingSlots: null, priceUSD: null, standardPriceUSD: 750, availabilityKnown: false, weeklyLimit: 10, weeklyRemainingSlots: null };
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
    const now = new Date(), intakeId = getSprintWindow(now).intakeId;
    const counts = await countBookings(tx, intakeId);
    const updated = confirmBooking(details, counts.founding, Number(agreedPrice), now, counts.weekly, intakeId);
    await tx.$executeRawUnsafe('UPDATE "Lead" SET "status"=$1, "details"=$2 WHERE "id"=$3', status, JSON.stringify(updated), id);
    return updated;
  });
}
