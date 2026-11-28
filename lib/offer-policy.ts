export const OFFER_ID = 'founding-2026-11';
export const FOUNDING_LIMIT = 3;
export const FOUNDING_PRICE = 500;
export const STANDARD_PRICE = 750;
export function offerForCount(used: number) {
  const remainingSlots = Math.max(0, FOUNDING_LIMIT - used);
  return { offerId: OFFER_ID, remainingSlots, priceUSD: remainingSlots ? FOUNDING_PRICE : STANDARD_PRICE, standardPriceUSD: STANDARD_PRICE, availabilityKnown: true };
}
export function confirmBooking(details: Record<string, unknown>, used: number, agreedPrice: number, now = new Date()) {
  if (details.foundingBooking) return details;
  const expected = offerForCount(used).priceUSD;
  if (agreedPrice !== expected) throw new Error(`Confirm the agreed $${expected} price before marking this project booked.`);
  return { ...details, foundingBooking: { offerId: OFFER_ID, priceUSD: agreedPrice, confirmedAt: now.toISOString() } };
}
