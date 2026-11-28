import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { createHash, createPublicKey, privateDecrypt, constants, randomBytes } from 'node:crypto';
import { homedir } from 'node:os';
import path from 'node:path';

// Run locally on the owner's Mac. The private key never leaves this process.
const privatePath = path.join(homedir(), '.config/soldbeforesunday/owner-recovery-private.pem');
const output = path.join(homedir(), 'Downloads/SoldBeforeSunday-admin-key.txt');
const privateKey = await readFile(privatePath, 'utf8');
const publicKey = createPublicKey(privateKey).export({ type: 'spki', format: 'pem' }).toString();
const expectedId = createHash('sha256').update(publicKey).digest('hex').slice(0, 20);
const response = await fetch('https://www.soldbeforesunday.com/api/owner-access', { cache: 'no-store', signal: AbortSignal.timeout(20000) });
if (!response.ok) throw new Error(`Owner recovery is unavailable (${response.status}).`);
const envelope = await response.json();
if (envelope.keyId !== expectedId || envelope.algorithm !== 'RSA-OAEP-SHA256') throw new Error('The deployment does not match this owner recovery key.');
if (typeof envelope.encryptedKey !== 'string' || envelope.encryptedKey.length > 4096) throw new Error('Invalid recovery envelope.');
const secret = privateDecrypt({ key: privateKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, Buffer.from(envelope.encryptedKey, 'base64')).toString();
if (!secret || secret.length > 512 || /[\r\n]/.test(secret)) throw new Error('Invalid recovered key.');
await mkdir(path.dirname(output), { recursive: true });
const temporary = output + '.' + randomBytes(6).toString('hex') + '.tmp';
await writeFile(temporary, secret + '\n', { mode: 0o600, flag: 'wx' });
await rename(temporary, output);
console.log('Private admin key saved to ' + output + '. No key was printed.');
