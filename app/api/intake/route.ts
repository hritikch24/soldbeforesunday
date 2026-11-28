import { NextResponse } from 'next/server';
import { getSprintWindow } from '@/lib/sprint';
import { readLaunchOffer } from '@/lib/offer';
export const dynamic = 'force-dynamic';
export async function GET() { return NextResponse.json({ ...getSprintWindow(), ...await readLaunchOffer(), serverNow: new Date().toISOString() }, { headers: { 'Cache-Control': 'no-store' } }); }
