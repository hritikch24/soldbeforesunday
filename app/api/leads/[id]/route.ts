import { NextRequest, NextResponse } from 'next/server';
import { updateLeadStatus } from '@/lib/offer';
import { ADMIN_KEY, isAdminKey } from '@/lib/admin';

function isAuthorized(request: NextRequest): boolean {
  if (!ADMIN_KEY) return false;
  const authHeader = request.headers.get('authorization');
  if (authHeader) {
    const [scheme, token] = authHeader.split(' ');
    if (scheme === 'Bearer' && isAdminKey(token)) return true;
  }
  const { searchParams } = new URL(request.url);
  return isAdminKey(searchParams.get('key'));
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAuthorized(request)) return NextResponse.json({ error: 'Unauthorised.' }, { status: 401 });
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { status?: string; confirmedPriceUSD?: number };
  const status = String(body.status ?? '');
  if (!['new', 'contacted', 'sold', 'junk'].includes(status)) {
    return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
  }
  try {
    await updateLeadStatus(id, status, body.confirmedPriceUSD);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const expected = error instanceof Error && (error.message.startsWith('Confirm the agreed') || error.message.startsWith('This weekly intake'));
    return NextResponse.json({ error: expected ? error.message : 'Update failed. Check the project and try again.' }, { status: expected ? 409 : 500 });
  }
}
