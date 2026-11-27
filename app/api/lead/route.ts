import { NextResponse } from 'next/server';
export function POST() { return NextResponse.json({ error: 'The property enquiry service has closed. For landing-page sprints, use /api/brief.' }, { status: 410 }); }
