import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
export const dynamic = 'force-dynamic';

// Read-only deployment check. It sends no messages and creates no test leads.
export async function GET() {
  let database = false, notifications = false;
  const checks = [
    (async () => { try { await prisma.$queryRawUnsafe('SELECT 1'); database = true; } catch { /* No configuration or connection. */ } })(),
    (async () => {
      const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
      if (!token || !chat) return;
      try {
        const response = await fetch(`https://api.telegram.org/bot${token}/getChat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chat }), signal: AbortSignal.timeout(5000) });
        notifications = response.ok && (await response.json()).ok === true;
      } catch { /* Notification credentials are not ready. */ }
    })(),
  ];
  await Promise.all(checks);
  return NextResponse.json({ ok: database || notifications, database, notifications, service: 'sunday-sprint' }, { status: database || notifications ? 200 : 503, headers: { 'Cache-Control': 'no-store' } });
}
