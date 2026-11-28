import test from 'node:test';
import assert from 'node:assert/strict';
import { offerForCount, confirmBooking, OFFER_ID } from '../lib/offer-policy.ts';
import { validateBrief } from '../lib/sprint.ts';

test('three founding bookings exhaust the $500 offer; no weekly reset', () => {
  for (let used = 0; used < 4; used++) {
    const offer = offerForCount(used);
    assert.equal(offer.remainingSlots, Math.max(0, 3 - used));
    assert.equal(offer.priceUSD, used < 3 ? 500 : 750);
  }
  assert.equal(offerForCount(100).remainingSlots, 0);
});
test('confirmation requires explicit agreed price, preserves brief and permanent booking receipt', () => {
  const brief = { brand: 'Example', direction: 'cedar', pageType: 'homepage' };
  assert.throws(() => confirmBooking(brief, 0, NaN), /Confirm the agreed \$500/);
  assert.throws(() => confirmBooking(brief, 3, 500), /Confirm the agreed \$750/);
  const booked = confirmBooking(brief, 2, 500, new Date('2026-11-28T10:00:00Z'));
  assert.deepEqual(booked.foundingBooking, { offerId: OFFER_ID, priceUSD: 500, confirmedAt: '2026-11-28T10:00:00.000Z' });
  assert.equal(booked.brand, brief.brand);
  assert.equal(confirmBooking(booked, 3, 750), booked);
  assert.equal(confirmBooking(brief, 3, 750).foundingBooking.priceUSD, 750);
});
test('only supported page types and demo directions enter a brief', () => {
  const base = { name: 'Demo', brand: 'Example', email: 'owner@example.test', goal: 'Get more enquiries', idea: 'A custom business homepage for interior projects.', consent: true };
  for (const direction of ['sora', 'form', 'cedar', 'field', 'folio', 'undecided']) assert.equal(validateBrief({ ...base, direction, pageType: 'homepage' }).data.direction, direction);
  assert.ok(validateBrief({ ...base, direction: '<script>' }).error);
  assert.ok(validateBrief({ ...base, pageType: 'app' }).error);
  assert.equal(validateBrief({ ...base, foundingBooking: { priceUSD: 500 } }).data.foundingBooking, undefined);
});
test('weekly capacity is independent of the founding offer and cannot overbook', () => {
  assert.equal(offerForCount(0, 0).weeklyRemainingSlots, 10);
  assert.equal(offerForCount(3, 7).weeklyRemainingSlots, 3);
  assert.equal(offerForCount(0, 10).weeklyRemainingSlots, 0);
  assert.throws(() => confirmBooking({}, 0, 500, new Date(), 10, '2026-11-29'), /weekly intake is full/);
  const booked = confirmBooking({}, 0, 500, new Date('2026-11-28T10:00:00Z'), 9, '2026-11-29');
  assert.equal(booked.confirmedBooking.intakeId, '2026-11-29');
  assert.equal(confirmBooking(booked, 1, 500, new Date(), 10, '2026-11-29'), booked);
  assert.equal(offerForCount(3, 0).remainingSlots, 0);
  assert.equal(offerForCount(3, 0).weeklyRemainingSlots, 10);
});
