import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import prisma from '@/lib/prisma';
import { sendTelegram } from '@/lib/telegram';
import { readLaunchOffer } from '@/lib/offer';
import { validateBrief, getSprintWindow, SPRINT_POLICY_VERSION, escapeTelegram, deliverBrief } from '@/lib/sprint';

export async function POST(req: NextRequest) {
  const origin = req.headers.get('origin');
  if (origin && origin !== req.nextUrl.origin) return NextResponse.json({ error: 'Please submit this form from our website.' }, { status: 403 });
  if (Number(req.headers.get('content-length')) > 16384) return NextResponse.json({ error: 'That brief is too long.' }, { status: 413 });
  const text = await req.text();
  if (new TextEncoder().encode(text).length > 16384) return NextResponse.json({ error: 'That brief is too long.' }, { status: 413 });
  const isJSON = req.headers.get('content-type')?.includes('application/json');
  let body: unknown;
  try { body = isJSON ? JSON.parse(text) : Object.fromEntries(new URLSearchParams(text)); } catch { return NextResponse.json({ error: 'Please send a valid brief.' }, { status: 400 }); }
  const checked = validateBrief(body);
  if (checked.error) return NextResponse.json({ error: checked.error }, { status: 400 });
  const data = checked.data!;
  const window = { ...getSprintWindow(), ...await readLaunchOffer() };
  let receiptWindow = window;
  const requestId = data.requestId || randomUUID();
  const details = { ...data, requestId, ...window, policyVersion: SPRINT_POLICY_VERSION, consentRecordedAt: new Date().toISOString() };
  const e = escapeTelegram;
  const result = await deliverBrief(async () => {
    try {
      await prisma.lead.create({ data: { id: requestId, type: 'launch-brief', name: data.name, email: data.email, page: '/', details: JSON.stringify(details) } });
      return 'saved';
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
        const [original] = await prisma.lead.findMany({ where: { id: requestId, type: 'launch-brief' }, take: 1 });
        if (!original) throw error;
        const saved = JSON.parse(original.details || '{}');
        // A retry keeps the original proposal even if another booking used the
        // final founding place between the two requests.
        receiptWindow = { ...window, cutoff: saved.cutoff, targetLaunch: saved.targetLaunch, intakeId: saved.intakeId, priceUSD: saved.priceUSD ?? null };
        return 'duplicate';
      }
      throw error;
    }
  }, () => sendTelegram(`<b>NEW LAUNCH BRIEF — Sold Before Sunday</b>\n${e(data.name)} · ${e(data.brand)}\n${e(data.email)}\nGoal: ${e(data.goal)}\n\n${e(data.idea)}\n\nIntake: ${window.intakeId} · Target Sunday: ${window.targetLaunch.slice(0,10)}\nSource: ${e(data.attribution.source || 'direct')} / ${e(data.attribution.campaign || 'unattributed')}\nRef: ${requestId}`));
  if (!result.accepted) return NextResponse.json({ error: 'Your brief could not be delivered. Your text is still here. Please try again or email support@burgeonus.com.' }, { status: 503 });
  if (!isJSON) return NextResponse.redirect(new URL('/thanks', req.url), 303);
  return NextResponse.json({ ok: true, reference: requestId.slice(0, 8), ...receiptWindow }, { headers: { 'Cache-Control': 'no-store' } });
}
