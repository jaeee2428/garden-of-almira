/* Logging in with MANGOs (OAuth, docs: MANGOs "Third-Party OAuth Integration"), who is playing, logging out, and the avatar pass-through. */
import { SESSION, NONCE, DAYS, api, abs, niceName, back, json, cookie, readCookie, same, b64u } from './lib.js';
import { configured, session, bye, seal } from './session.js';
/* 1. off to MANGOs */
export async function login(req, env, url) {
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

const profileKey = s => 'profile:' + s.id + (s.v ? ':' + s.v : '');                          // logins from before Dec 26 have no v
const profile = async (env, s) => (env.SAVES ? JSON.parse(await env.SAVES.get(profileKey(s)) || 'null') : null);

/* 2-4. back from MANGOs */
export async function callback(req, env, url) {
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
    const twin = a => (a.avatarType || 'avatar') !== 'avatar';                               // digital twins too, after the avatars
    models = list.filter(a => a.url && a.id !== undefined).sort((a, b) => twin(a) - twin(b) || (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0))
      .map(a => ({ id: String(a.id), url: abs(env, a.url), name: niceName(a), def: !!a.isDefault && !twin(a), ...(twin(a) ? { twin: true } : {}) }));
  } catch (e) { }
  // each login writes a list of its own: KV may go on answering with an old value for a minute, and then a new avatar would be missing right after logging in
  const v = Date.now().toString(36) + b64u(crypto.getRandomValues(new Uint8Array(4)));
  if (env.SAVES) await env.SAVES.put(profileKey({ id: user.id, v }), JSON.stringify({ ...user, models, model: models[0] || null, at: Date.now() }), { expirationTtl: DAYS * 86400 + 3600 });
  const sealed = await seal(env, { ...user, v, m: models.length, e: Date.now() + DAYS * 864e5 });
  return back(url, 'in', [clearNonce, cookie(SESSION, sealed, DAYS * 86400, '/api')]);
}

/* who is playing: only the name and picture leave the server */
export async function me(req, env) {
  const s = await session(req, env);
  if (!s) return json({ user: null, configured: configured(env) }, 401, readCookie(req, SESSION) ? [bye()] : []);
  const p = s.m ? await profile(env, s) : null;
  const models = p && p.models ? p.models.map(m => ({ id: m.id, name: m.name, def: m.def, ...(m.twin ? { twin: true } : {}) })) : p && p.model ? [{ id: 'default', name: niceName(p.model), def: true }] : [];   // logged in before Dec 22: only the default was kept (log in again for all of them)
  return json({ user: { id: s.id, name: s.name, avatar: s.avatar, model: !!s.m, models }, configured: true, saves: !!env.SAVES });
}

/* the player's own MANGOs avatar model, passed through so the browser can load it from this site (no CORS trouble).
   .glb and .vrm go through as they are; a .gltf with separate .bin / texture files comes back as one .gltf with those files inside it. */
export async function avatarModel(req, env) {
  const s = await session(req, env);
  if (!s) return json({ error: 'not logged in' }, 401);
  const p = await profile(env, s);
  const want = new URL(req.url).searchParams.get('id'), list = (p && (p.models || (p.model ? [p.model] : []))) || [];
  const pick = want ? list.find(m => m.id === want) : list[0];
  if (!pick) return json({ error: 'no avatar' }, 404);
  const u = new URL(pick.url);
  if (u.protocol !== 'https:' && !env.MANGOS_API.startsWith('http://127.0.0.1')) return json({ error: 'bad url' }, 400);   // plain http only for the local test server
  const r = await fetch(u.toString(), { cf: { cacheTtlByStatus: { '200-299': 30 * 86400, '400-599': 0 }, cacheEverything: true } });   // MANGOs gives every upload its own address, so a copy never goes stale (its server can take most of a minute)
  const len = +r.headers.get('Content-Length') || 0;
  if (!r.ok || len > 50 * 1024 * 1024) return json({ error: 'could not fetch the avatar' }, 502);
  const kind = /\.vrm$/i.test(u.pathname) ? 'vrm' : /\.gltf$/i.test(u.pathname) ? 'gltf' : 'glb';
  const head = { 'Cache-Control': 'private, max-age=86400', 'X-Avatar-Kind': kind };
  if (kind !== 'gltf') return new Response(r.body, { headers: { ...head, 'Content-Type': 'model/gltf-binary', ...(len ? { 'X-Avatar-Bytes': String(len) } : {}) } });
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
export function logout() { return json({ ok: true }, 200, [bye()]); }

