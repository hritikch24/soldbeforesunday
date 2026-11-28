import { NextResponse } from 'next/server';
import { ADMIN_KEY, OWNER_KEY_ID, sealAdminKey } from '@/lib/admin';
export const dynamic = 'force-dynamic';

// Only an RSA-OAEP ciphertext is public. The server never receives the owner's
// private recovery key, accepts a replacement public key, or returns plaintext.
export function GET() {
  if (!ADMIN_KEY) return NextResponse.json({ error: 'Owner access is unavailable.' }, { status: 503 });
  return NextResponse.json({ keyId: OWNER_KEY_ID, algorithm: 'RSA-OAEP-SHA256', encryptedKey: sealAdminKey(ADMIN_KEY) }, { headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
}
