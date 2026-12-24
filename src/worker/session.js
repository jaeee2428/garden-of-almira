/* The game's own login (30 days): an encrypted HttpOnly cookie holding only the MANGOs user id, name and picture. */
import { SESSION, enc, dec, b64u, unb64u, cookie, readCookie } from './lib.js';
export const configured = env => !!(env.MANGOS_CLIENT_ID && env.MANGOS_CLIENT_SECRET);
/* the game's own login: decrypt the cookie (null if missing, tampered, from an old secret, or past 30 days) */
export async function session(req, env) {
  const raw = readCookie(req, SESSION);
  if (!raw || !configured(env)) return null;
  const s = await unseal(env, raw);
  return s && s.id && s.e > Date.now() ? s : null;
}
export const bye = () => cookie(SESSION, '', 0, '/api');

/* the session cookie is encrypted with a key made from the client secret, so changing the secret also signs everyone out */
async function key(env) {
  const base = await crypto.subtle.importKey('raw', enc.encode(env.MANGOS_CLIENT_SECRET), 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('garden-of-almira'), info: enc.encode('session v2') },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function seal(env, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(env), enc.encode(JSON.stringify(obj))));
  return b64u(iv) + '.' + b64u(ct);
}
export async function unseal(env, s) {
  try {
    const [iv, ct] = s.split('.');
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64u(iv) }, await key(env), unb64u(ct))));
  } catch (e) { return null; }
}

