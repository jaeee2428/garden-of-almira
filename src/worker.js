/* =====================================================================
   src/worker.js - the garden's small server on Cloudflare.
   Everything in public/ is served as before. Only /api/* runs here: logging in with a MANGOs account (OAuth).

   How the login goes (docs: MANGOs "Third-Party OAuth Integration"):
     1. /api/mangos/login     makes a one-time nonce, keeps it in a short cookie, and sends the player to the MANGOs login page.
     2. MANGOs sends them back to /api/mangos/callback?n=<nonce>&authCode=...
     3. The callback checks the nonce, then swaps the code for an access token *here on the server*,
        using the client secret (a Cloudflare secret, never sent to the browser).
     4. The token is sealed (AES-GCM) into an HttpOnly cookie. The page only ever sees the name and picture via /api/mangos/me.
   The game works the same with or without logging in.

   Settings (wrangler.jsonc "vars"):  MANGOS_CLIENT_ID, MANGOS_API, MANGOS_LOGIN_PAGE
   Secret (Cloudflare dashboard > the Worker > Settings > Variables and Secrets):  MANGOS_CLIENT_SECRET
   ===================================================================== */

const SESSION = 'almiraMangos';      // our own cookie names: never "accessToken"/"refreshToken" (MANGOs reserves those)
const NONCE = 'almiraMangosNonce';
const enc = new TextEncoder(), dec = new TextDecoder();

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try {
      switch (url.pathname) {
        case '/api/mangos/status': return json({ configured: configured(env) });
        case '/api/mangos/login': return login(req, env, url);
        case '/api/mangos/callback': return callback(req, env, url);
        case '/api/mangos/me': return me(req, env);
        case '/api/mangos/logout': return req.method === 'POST' ? logout() : json({ error: 'use POST' }, 405);
      }
      return json({ error: 'not found' }, 404);
    } catch (e) {
      console.error('mangos:', e && e.message);   // never log codes, tokens or the secret
      return json({ error: 'server error' }, 500);
    }
  },
};

const configured = env => !!(env.MANGOS_CLIENT_ID && env.MANGOS_CLIENT_SECRET);

/* 1. off to MANGOs */
async function login(req, env, url) {
  if (!configured(env)) return back(url, 'unconfigured');
  const nonce = b64u(crypto.getRandomValues(new Uint8Array(24)));
  const cb = new URL('/api/mangos/callback', url.origin);
  cb.searchParams.set('n', nonce);
  const go = new URL(env.MANGOS_LOGIN_PAGE);
  go.searchParams.set('metaverseClientId', env.MANGOS_CLIENT_ID);
  go.searchParams.set('redirectUrl', cb.toString());
  return new Response(null, { status: 302, headers: [
    ['Location', go.toString()], ['Cache-Control', 'no-store'],
    ['Set-Cookie', cookie(NONCE, nonce, 600, '/api/mangos')],
  ] });
}

/* 2-4. back from MANGOs */
async function callback(req, env, url) {
  const nonce = url.searchParams.get('n'), code = url.searchParams.get('authCode');
  const saved = readCookie(req, NONCE);
  const clearNonce = cookie(NONCE, '', 0, '/api/mangos');
  if (!configured(env)) return back(url, 'unconfigured', [clearNonce]);
  // reject anything we did not start ourselves (MANGOs does not forward its own "state", so this nonce is our check)
  if (!nonce || !saved || !code || !same(nonce, saved)) return back(url, 'expired', [clearNonce]);

  const r = await fetch(api(env, '/o-auth/auth-to-access'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + btoa(env.MANGOS_CLIENT_ID + ':' + env.MANGOS_CLIENT_SECRET) },
    body: JSON.stringify({ authCode: code }),
  });
  const body = await r.json().catch(() => null);
  const d = body && (body.data || body);
  if (!r.ok || !d || !d.accessToken) { console.error('mangos: code exchange failed', r.status); return back(url, 'failed', [clearNonce]); }

  const exp = Date.parse(d.accessTokenExpiresAt) || Date.now() + 15 * 60e3;
  const maxAge = Math.max(60, Math.floor((exp - Date.now()) / 1000));
  const sealed = await seal(env, { t: d.accessToken, u: d.userId, e: exp });
  return back(url, 'in', [clearNonce, cookie(SESSION, sealed, maxAge, '/api')]);
}

/* who is playing: only the name and picture leave the server */
const seen = new Map();   // short cache so we don't ask MANGOs on every page load (docs: ~60 s, successes only)
async function me(req, env) {
  const raw = readCookie(req, SESSION);
  if (!raw || !configured(env)) return json({ user: null, configured: configured(env) }, 401);
  const s = await unseal(env, raw);
  if (!s || s.e <= Date.now()) return json({ user: null, configured: true, expired: !!s }, 401, [cookie(SESSION, '', 0, '/api')]);

  const key = s.u + ':' + s.e, hit = seen.get(key);
  if (hit && hit.until > Date.now()) return json({ user: hit.user, configured: true });
  const r = await fetch(api(env, '/users/me'), { headers: { Authorization: 'Bearer ' + s.t } });
  if (!r.ok) return json({ user: null, configured: true, expired: true }, 401, [cookie(SESSION, '', 0, '/api')]);
  const U = ((await r.json()).data || {}).User || {};
  if (s.u && U.id && U.id !== s.u) return json({ user: null, configured: true }, 401, [cookie(SESSION, '', 0, '/api')]);
  const user = {
    id: U.id,
    name: U.displayName || [U.firstName, U.lastName].filter(Boolean).join(' ').trim() || 'MANGOs player',
    avatar: U.avatarImageUrl ? new URL(U.avatarImageUrl, new URL(env.MANGOS_API).origin).href : null,
  };
  seen.set(key, { user, until: Date.now() + 60e3 });
  if (seen.size > 500) seen.clear();
  return json({ user, configured: true });
}

/* leaving: forgets the login in this game only (MANGOs has no OAuth sign-out; the token just runs out) */
function logout() { return json({ ok: true }, 200, [cookie(SESSION, '', 0, '/api')]); }

/* ---------- helpers ---------- */
const api = (env, p) => env.MANGOS_API.replace(/\/$/, '') + p;
function back(url, status, cookies = []) {
  const to = new URL('/', url.origin); to.searchParams.set('mangos', status);
  return new Response(null, { status: 302, headers: [['Location', to.toString()], ['Cache-Control', 'no-store'], ...cookies.map(c => ['Set-Cookie', c])] });
}
function json(obj, status = 200, cookies = []) {
  return new Response(JSON.stringify(obj), { status, headers: [['Content-Type', 'application/json'], ['Cache-Control', 'no-store'], ...cookies.map(c => ['Set-Cookie', c])] });
}
function cookie(name, value, maxAge, path) {
  return `${name}=${value}; Path=${path}; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}
function readCookie(req, name) {
  const h = req.headers.get('Cookie') || '';
  for (const part of h.split(/;\s*/)) { const i = part.indexOf('='); if (i > 0 && part.slice(0, i) === name) return part.slice(i + 1); }
  return null;
}
function same(a, b) { if (a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; }
function b64u(bytes) { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64u(s) { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)); return Uint8Array.from(b, c => c.charCodeAt(0)); }

/* the session cookie is encrypted with a key made from the client secret, so changing the secret also signs everyone out */
async function key(env) {
  const base = await crypto.subtle.importKey('raw', enc.encode(env.MANGOS_CLIENT_SECRET), 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('garden-of-almira'), info: enc.encode('session v1') },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(env, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(env), enc.encode(JSON.stringify(obj))));
  return b64u(iv) + '.' + b64u(ct);
}
async function unseal(env, s) {
  try {
    const [iv, ct] = s.split('.');
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64u(iv) }, await key(env), unb64u(ct))));
  } catch (e) { return null; }
}
