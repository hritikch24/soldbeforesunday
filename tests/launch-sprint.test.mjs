import test from 'node:test';
import assert from 'node:assert/strict';
import { getSprintWindow, validateBrief, deliverBrief, escapeTelegram } from '../lib/sprint.ts';

test('Sunday intake rolls at the UTC boundary, not on refresh', () => {
  const a = getSprintWindow(new Date('2026-11-28T20:00:00Z'));
  assert.equal(a.cutoff, '2026-11-29T23:59:59.999Z');
  assert.equal(a.targetLaunch, '2026-12-06T23:59:59.999Z');
  assert.equal(getSprintWindow(new Date('2026-11-29T23:59:59.999Z')).intakeId, a.intakeId);
  assert.equal(getSprintWindow(new Date('2026-11-30T00:00:00Z')).intakeId, '2026-12-06');
  assert.equal(getSprintWindow(new Date('2026-12-31T21:00:00Z')).intakeId, '2027-01-03');
});
const valid = { name: 'Demo Owner', brand: 'A <Brand>', email: 'owner@example.test', goal: 'Get more enquiries', idea: 'A focused landing page for our interior design consultations.', consent: true, requestId: '9eb765ea-4d9c-4f83-984a-438fd13034f5', attribution: {source:'instagram',campaign:'sunday-sprint'} };
test('brief requires actual contact permission and a bounded, usable project', () => {
  assert.equal(validateBrief(valid).data.brand, 'A <Brand>');
  for (const change of [{consent:false},{consent:'true'},{email:'bad-email'},{idea:' '},{name:['bad']},{company_fax:'bot'},{goal:'Property sale'},{idea:'a'.repeat(1501)},{requestId:'bad'}]) assert.ok(validateBrief({...valid,...change}).error);
  assert.ok(validateBrief(null).error);assert.ok(validateBrief([]).error);
  assert.equal(validateBrief({...valid,consent:'yes'}).data.consent,true);
});
test('untrusted notification text is escaped', () => { assert.equal(escapeTelegram('<a>& hello'), '&lt;a&gt;&amp; hello'); });
test('receipt requires actual delivery through at least one channel', async () => {
  const unavailable = async()=>{throw Error('offline')};
  assert.equal((await deliverBrief(unavailable,async()=>false)).accepted,false);
  assert.equal((await deliverBrief(unavailable,async()=>true)).accepted,true);
  assert.equal((await deliverBrief(async()=>'saved',unavailable)).accepted,true);
  let notifications = 0;
  const result = await deliverBrief(async()=>'duplicate',async()=>{notifications++;return true});
  assert.equal(result.accepted,true);assert.equal(notifications,0);
});
