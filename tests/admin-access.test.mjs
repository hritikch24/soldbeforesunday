import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, privateDecrypt, constants } from 'node:crypto';
import { deriveAdminKey, isAdminKey, sealAdminKey } from '../lib/admin.ts';

test('configured keys take priority and absent secrets fail closed', () => {
  assert.equal(deriveAdminKey(' configured ', 'database-secret'), 'configured');
  assert.equal(deriveAdminKey(undefined, undefined), '');
  assert.equal(isAdminKey('', ''), false);
  assert.equal(isAdminKey(undefined, 'secret'), false);
  assert.equal(isAdminKey('secret', 'secret'), true);
  assert.equal(isAdminKey('wrong!', 'secret'), false);
});
test('fallback is stable and rotates with the server secret or owner key', () => {
  const a = deriveAdminKey(undefined, 'private-server-secret', 'owner-a');
  assert.match(a, /^[a-f0-9]{64}$/);
  assert.equal(a, deriveAdminKey(undefined, 'private-server-secret', 'owner-a'));
  assert.notEqual(a, deriveAdminKey(undefined, 'changed-secret', 'owner-a'));
  assert.notEqual(a, deriveAdminKey(undefined, 'private-server-secret', 'owner-b'));
});
test('recovery ciphertext opens only with the matching private key', () => {
  const pair = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const other = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const publicKey = pair.publicKey.export({ type: 'spki', format: 'pem' }).toString();
  const secret = 'a'.repeat(64), encrypted = sealAdminKey(secret, publicKey);
  assert.equal(privateDecrypt({ key: pair.privateKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, Buffer.from(encrypted, 'base64')).toString(), secret);
  assert.throws(() => privateDecrypt({ key: other.privateKey, oaepHash: 'sha256' }, Buffer.from(encrypted, 'base64')));
  assert.notEqual(encrypted, sealAdminKey(secret, publicKey));
  assert.throws(() => sealAdminKey('', publicKey));
});
