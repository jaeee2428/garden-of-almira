/* =====================================================================
   src/worker.js - the garden's small server on Cloudflare.
   Everything in public/ is served as before. Only /api/* runs here: logging in with a MANGOs account (OAuth).

   How the login goes (docs: MANGOs "Third-Party OAuth Integration"):
     1. /api/mangos/login     makes a one-time nonce, keeps it in a short cookie, and sends the player to the MANGOs login page.
     2. MANGOs sends them back to /api/mangos/callback?n=<nonce>&authCode=...
     3. The callback checks the nonce, then swaps the code for an access token *here on the server*,
        using the client secret (a Cloudflare secret, never sent to the browser).
     4. With that token the server reads the player's name, picture and default avatar once, then forgets the token.
        The game keeps its own login for 30 days: an encrypted HttpOnly cookie holding only the MANGOs user id, name and picture.
        (MANGOs tokens last minutes and cannot be renewed, so the game does not depend on them after logging in.)
   Saves: /api/save keeps the story, bayong and garland under the MANGOs user id in Workers KV (binding SAVES).
   The game works the same with or without logging in.

   Settings (wrangler.jsonc "vars"):  MANGOS_CLIENT_ID, MANGOS_API, MANGOS_LOGIN_PAGE
   Secret (Cloudflare dashboard > the Worker > Settings > Variables and Secrets):  MANGOS_CLIENT_SECRET
   KV namespace (wrangler.jsonc kv_namespaces):  SAVES  ->  garden-of-almira-saves
   ===================================================================== */

const SESSION = 'almiraMangos';      // our own cookie names: never "accessToken"/"refreshToken" (MANGOs reserves those)
const NONCE = 'almiraMangosNonce';
const DAYS = 30, SAVE_MAX = 200 * 1024, SAVE_KEYS = ['almira.story', 'almira.bayong', 'almira.body'];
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
        case '/api/mangos/avatar-model': return avatarModel(req, env);
        case '/api/save': return saves(req, env);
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

  // read who this is, once, while the token is fresh (MANGOs tokens last minutes and cannot be renewed)
  const auth = { headers: { Authorization: 'Bearer ' + d.accessToken } };
  const [meR, avR] = await Promise.all([fetch(api(env, '/users/me'), auth), fetch(api(env, '/avatars'), auth).catch(() => null)]);
  if (!meR.ok) { console.error('mangos: users/me failed', meR.status); return back(url, 'failed', [clearNonce]); }
  const U = ((await meR.json()).data || {}).User || {};
  if (!U.id || (d.userId && U.id !== d.userId)) return back(url, 'failed', [clearNonce]);
  const user = {
    id: U.id,
    name: U.displayName || [U.firstName, U.lastName].filter(Boolean).join(' ').trim() || 'MANGOs player',
    avatar: U.avatarImageUrl ? abs(env, U.avatarImageUrl) : null,
  };
  // their MANGOs avatars (3D models), remembered so the game can offer each of them; the default first
  let models = [];
  try {
    const list = avR && avR.ok ? (((await avR.json()).data || {}).Avatars || []) : [];
    models = list.filter(a => (a.avatarType || 'avatar') === 'avatar' && a.url)
      .sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0))
      .map(a => ({ id: String(a.id), url: abs(env, a.url), name: niceName(a), def: !!a.isDefault }));
  } catch (e) { }
  if (env.SAVES) await env.SAVES.put('profile:' + user.id, JSON.stringify({ ...user, models, model: models[0] || null, at: Date.now() }));
  const sealed = await seal(env, { ...user, m: models.length, e: Date.now() + DAYS * 864e5 });
  return back(url, 'in', [clearNonce, cookie(SESSION, sealed, DAYS * 86400, '/api')]);
}

/* the game's own login: decrypt the cookie (null if missing, tampered, from an old secret, or past 30 days) */
async function session(req, env) {
  const raw = readCookie(req, SESSION);
  if (!raw || !configured(env)) return null;
  const s = await unseal(env, raw);
  return s && s.id && s.e > Date.now() ? s : null;
}
const bye = () => cookie(SESSION, '', 0, '/api');

/* who is playing: only the name and picture leave the server */
async function me(req, env) {
  const s = await session(req, env);
  if (!s) return json({ user: null, configured: configured(env) }, 401, readCookie(req, SESSION) ? [bye()] : []);
  const p = s.m && env.SAVES ? JSON.parse(await env.SAVES.get('profile:' + s.id) || 'null') : null;
  const models = p && p.models ? p.models.map(m => ({ id: m.id, name: m.name, def: m.def })) : p && p.model ? [{ id: 'default', name: niceName(p.model), def: true }] : [];   // logged in before Dec 22: only the default was kept (log in again for all of them)
  return json({ user: { id: s.id, name: s.name, avatar: s.avatar, model: !!s.m, models }, configured: true, saves: !!env.SAVES });
}

/* progress saved under the MANGOs user id. GET returns it; PUT replaces it ({ data: {key: string|null}, savedAt }) */
async function saves(req, env) {
  const s = await session(req, env);
  if (!s) return json({ error: 'not logged in' }, 401);
  if (!env.SAVES) return json({ error: 'saving is not set up' }, 503);
  const k = 'save:' + s.id;
  if (req.method === 'GET') {
    const v = await env.SAVES.get(k);
    return json({ user: { id: s.id, name: s.name }, save: v ? JSON.parse(v) : null });
  }
  if (req.method !== 'PUT') return json({ error: 'use GET or PUT' }, 405);
  const text = await req.text();
  if (text.length > SAVE_MAX) return json({ error: 'too big' }, 413);
  let body; try { body = JSON.parse(text); } catch (e) { return json({ error: 'bad json' }, 400); }
  const data = {};
  for (const key of SAVE_KEYS) {
    const v = body && body.data ? body.data[key] : null;
    if (v != null && typeof v !== 'string') return json({ error: 'bad data' }, 400);
    data[key] = v == null ? null : v;
  }
  const savedAt = Number.isFinite(body.savedAt) ? Math.min(body.savedAt, Date.now() + 60e3) : Date.now();
  await env.SAVES.put(k, JSON.stringify({ data, savedAt }));
  return json({ ok: true, savedAt });
}

/* the player's own MANGOs avatar model, passed through so the browser can load it from this site (no CORS trouble).
   .glb and .vrm go through as they are; a .gltf with separate .bin / texture files comes back as one .gltf with those files inside it. */
async function avatarModel(req, env) {
  const s = await session(req, env);
  if (!s) return json({ error: 'not logged in' }, 401);
  const p = env.SAVES && JSON.parse(await env.SAVES.get('profile:' + s.id) || 'null');
  const want = new URL(req.url).searchParams.get('id'), list = (p && (p.models || (p.model ? [p.model] : []))) || [];
  const pick = (want && list.find(m => m.id === want)) || list[0];
  if (!pick) return json({ error: 'no avatar' }, 404);
  const u = new URL(pick.url);
  if (u.protocol !== 'https:' && !env.MANGOS_API.startsWith('http://127.0.0.1')) return json({ error: 'bad url' }, 400);   // plain http only for the local test server
  const r = await fetch(u.toString(), { cf: { cacheTtl: 3600, cacheEverything: true } });
  const len = +r.headers.get('Content-Length') || 0;
  if (!r.ok || len > 50 * 1024 * 1024) return json({ error: 'could not fetch the avatar' }, 502);
  const kind = /\.vrm$/i.test(u.pathname) ? 'vrm' : /\.gltf$/i.test(u.pathname) ? 'gltf' : 'glb';
  const head = { 'Cache-Control': 'private, max-age=3600', 'X-Avatar-Kind': kind };
  if (kind !== 'gltf') return new Response(r.body, { headers: { ...head, 'Content-Type': 'model/gltf-binary' } });
  const gl = await r.json(); let total = 0;
  const inline = async item => {
    if (!item.uri || item.uri.startsWith('data:')) return;
    const fu = new URL(item.uri, u); if (fu.origin !== u.origin) return;                  // only files next to the avatar, on the same server
    const fr = await fetch(fu.toString(), { cf: { cacheTtl: 3600, cacheEverything: true } }); if (!fr.ok) return;
    const bytes = new Uint8Array(await fr.arrayBuffer()); total += bytes.length; if (total > 50 * 1024 * 1024) throw new Error('too big');
    let bin = ''; for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    item.uri = 'data:' + (item.mimeType || fr.headers.get('Content-Type') || 'application/octet-stream') + ';base64,' + btoa(bin);
  };
  try { await Promise.all([...(gl.buffers || []), ...(gl.images || [])].map(inline)); } catch (e) { return json({ error: 'avatar too big' }, 413); }
  return new Response(JSON.stringify(gl), { headers: { ...head, 'Content-Type': 'model/gltf+json' } });
}

/* leaving: forgets the login in this game only (MANGOs has no OAuth sign-out) */
function logout() { return json({ ok: true }, 200, [bye()]); }

/* ---------- helpers ---------- */
const api = (env, p) => env.MANGOS_API.replace(/\/$/, '') + p;
// "1797925303991-1797495015419-Tawan--Nursing-Mascot.glb" -> "Tawan Nursing Mascot"
const niceName = a => a.name || decodeURIComponent(String(a.url).split('/').pop()).replace(/\.(glb|gltf|vrm)$/i, '').replace(/^(\d{8,}-)+/, '').replace(/[-_]+/g, ' ').replace(/\(\d+\)|\s\d+\s*$/g, '').replace(/\s+/g, ' ').trim() || '3D avatar';
const abs = (env, u) => new URL(u, new URL(env.MANGOS_API).origin).href;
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
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('garden-of-almira'), info: enc.encode('session v2') },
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
