import { createHash, createHmac, publicEncrypt, constants, timingSafeEqual } from 'node:crypto';

// Public encryption key only. Its private counterpart belongs to the owner and
// is never committed, deployed or sent to this server.
export const OWNER_PUBLIC_KEY = "-----BEGIN PUBLIC KEY-----\nMIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAwSGiXCZn/nFBnTuoptSX\nQcO7ESk/0DjMDqDYUPOJKadtDrZ4/Q5y01DESxdkcHlfLlzoPwE+mgc2pvd3UCGk\nSS/OOomJW54yM0PBxd6cSGKDGEpceWmn3rkQA14fs8WYEwo0U3Glu/AVwXXOpzqc\nD/bo261Ol8ZueSTarogHzAHO10zoqVNefSYi5PWROymCXHyZajH3k5mksaiJZShQ\nP4MgvyShMKJlVpLm+FZZA6S2ffzWa9Q9W406vOIyn/J9ESi6Ba/E1OzkoLyMpzf1\nDo54c1Dl3LrilP8uV5BSLcVWtpbFO3eMIilZ7iTuCGoS5jVKFMLxazKUTrcJvUyf\nMA8Dqk3wgvuvS6lXix+DiM6FkU58jSalNEwtkNX5vGmcM2BZmEQ3TLKiCpR+fjde\nlHJNcuITG8b4EnwESFfg7iIpTSLQNzknhAnCLW5hoYsBCo6w3XoKv6s2iAUlFIJO\n7/t7knXQ5PbJHLdAkBZ9xtz2leI200cszAvqWK0K/fd5AgMBAAE=\n-----END PUBLIC KEY-----\n";
export const OWNER_KEY_ID = createHash('sha256').update(OWNER_PUBLIC_KEY).digest('hex').slice(0, 20);

export function deriveAdminKey(configured: string | undefined, databaseSecret: string | undefined, ownerKeyId = OWNER_KEY_ID) {
  if (configured?.trim()) return configured.trim();
  if (!databaseSecret) return '';
  // Stable across serverless instances. Rotating the owner public key or the
  // database credential invalidates this fallback. DATABASE_URL stays server-side.
  return createHmac('sha256', databaseSecret).update('soldbeforesunday:owner-admin:v1:' + ownerKeyId).digest('hex');
}
export const ADMIN_KEY = deriveAdminKey(process.env.ADMIN_KEY, process.env.DATABASE_URL);

export function isAdminKey(candidate: unknown, expected = ADMIN_KEY) {
  if (!expected || typeof candidate !== 'string') return false;
  const supplied = Buffer.from(candidate), required = Buffer.from(expected);
  return supplied.length === required.length && timingSafeEqual(supplied, required);
}

export function sealAdminKey(secret: string, publicKey = OWNER_PUBLIC_KEY) {
  if (!secret) throw new Error('Owner access is not configured.');
  return publicEncrypt({ key: publicKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, Buffer.from(secret)).toString('base64');
}
