import { NextResponse } from 'next/server';
import { getSprintWindow } from '@/lib/sprint';
export const dynamic = 'force-dynamic';
export function GET() { return NextResponse.json({ ...getSprintWindow(), serverNow: new Date().toISOString() }, { headers: { 'Cache-Control': 'no-store' } }); }
