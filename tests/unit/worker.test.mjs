/* The worker (src/worker/), tested without a browser or Cloudflare: a fake MANGOs answers fetch(), a Map stands in for KV.
   Run: npm test */
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../../src/worker/index.js';
import { niceName } from '../../src/worker/lib.js';

const ID = '25e3da00-c5d1-4d44-baed-4f36375a7942', SECRET = 'test-secret-' + 'x'.repeat(20), ORIGIN = 'https://garden.example';
const API = 'https://api.mangos.test/api/v1';
const kv = () => { const m = new Map(); return { get: async k => m.has(k) ? m.get(k) : null, put: async (k, v) => { m.set(k, v); }, _m: m }; };
let env, mangosCalls;
const AVATARS = [
  { id: 7, avatarType: 'avatar', isDefault: false, url: '/api/v1/avatar-files/u/1797925341513-fairy-3d-model--1-.glb' },
  { id: 9, avatarType: 'avatar', isDefault: true, url: '/api/v1/avatar-files/u/1797925303991-1797495015419-Tawan--Nursing-Mascot.glb' },
  { id: 3, avatarType: 'digital_twin', isDefault: true, url: '/api/v1/avatar-files/u/twin.glb' },
  { id: 4, avatarType: 'avatar', isDefault: false, url: '/api/v1/avatar-files/u/sep/model.gltf' },
];
// the fake MANGOs
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === 'string' ? input : input.url), h = new Headers(init.headers || {});
  mangosCalls.push(url.pathname);
  const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
  if (url.pathname === '/api/v1/o-auth/auth-to-access') {
    if (h.get('Authorization') !== 'Basic ' + btoa(ID + ':' + SECRET)) return J({ message: 'bad client' }, 400);
    const body = JSON.parse(init.body); if (body.authCode !== 'good-code') return J({ message: 'bad code' }, 401);
    return J({ data: { accessToken: 'tok', userId: 'u-1', accessTokenExpiresAt: new Date(Date.now() + 9e5).toISOString(), type: 'OAUTH' } });
  }
  const authed = h.get('Authorization') === 'Bearer tok';
  if (url.pathname === '/api/v1/users/me') return authed ? J({ data: { User: { id: 'u-1', firstName: 'Princess Jaena', lastName: 'De La Pena', email: 'private@x', avatarImageUrl: '/api/v1/user-avatar-images/u-1/p.jpeg' } } }) : J({}, 401);
  if (url.pathname === '/api/v1/avatars') return authed ? J({ data: { Avatars: AVATARS } }) : J({}, 401);
  if (url.pathname.endsWith('.glb')) return new Response(new Uint8Array([0x67, 0x6c, 0x54, 0x46]), { headers: { 'Content-Length': '4' } });
  if (url.pathname.endsWith('model.gltf')) return J({ asset: { version: '2.0' }, buffers: [{ uri: 'model.bin', byteLength: 3 }], images: [{ uri: 'https://elsewhere.example/x.png' }] });
  if (url.pathname.endsWith('model.bin')) return new Response(new Uint8Array([1, 2, 3]));
  return new Response('not found', { status: 404 });
};
beforeEach(() => { mangosCalls = []; env = { MANGOS_CLIENT_ID: ID, MANGOS_CLIENT_SECRET: SECRET, MANGOS_API: API, MANGOS_LOGIN_PAGE: 'https://mangos.test/oauth-login', SAVES: kv(), ASSETS: { fetch: async () => new Response('the game') } }; });

const call = (path, { method = 'GET', cookie, body } = {}) => worker.fetch(new Request(ORIGIN + path, { method, headers: cookie ? { Cookie: cookie } : {}, body }), env);
const cookiesOf = r => r.headers.getSetCookie().map(c => c.split(';')[0]).filter(c => !c.endsWith('='));
async function logIn() {
  const go = await call('/api/mangos/login'), n = new URL(new URL(go.headers.get('Location')).searchParams.get('redirectUrl')).searchParams.get('n');
  const back = await call(`/api/mangos/callback?n=${n}&authCode=good-code`, { cookie: cookiesOf(go).join('; ') });
  return { back, cookie: cookiesOf(back).join('; ') };
}

test('everything outside /api goes to the game files', async () => { assert.equal(await (await call('/index.html')).text(), 'the game'); });
test('status says whether the login is set up', async () => {
  assert.deepEqual(await (await call('/api/mangos/status')).json(), { configured: true });
  delete env.MANGOS_CLIENT_SECRET; assert.deepEqual(await (await call('/api/mangos/status')).json(), { configured: false });
});
test('login sends you to MANGOs with the client id and a one-time nonce in the callback', async () => {
  const r = await call('/api/mangos/login'); assert.equal(r.status, 302);
  const to = new URL(r.headers.get('Location')); assert.equal(to.searchParams.get('metaverseClientId'), ID);
  const cb = new URL(to.searchParams.get('redirectUrl')); assert.equal(cb.origin + cb.pathname, ORIGIN + '/api/mangos/callback'); assert.ok(cb.searchParams.get('n').length > 20);
  assert.match(r.headers.get('Set-Cookie'), /almiraMangosNonce=.*HttpOnly; Secure; SameSite=Lax/);
});
test('a callback the game did not start is refused (no nonce, wrong nonce, no code)', async () => {
  for (const q of ['authCode=good-code', 'n=abc&authCode=good-code']) {
    const r = await call('/api/mangos/callback?' + q, { cookie: 'almiraMangosNonce=xyz' }); assert.match(r.headers.get('Location'), /mangos=expired/);
  }
  assert.ok(!mangosCalls.includes('/api/v1/o-auth/auth-to-access'), 'never asked MANGOs to swap a code it should have refused');
});
test('a good login: code swapped on the server with Basic auth, profile and avatars remembered, 30-day cookie', async () => {
  const { back, cookie } = await logIn();
  assert.match(back.headers.get('Location'), /\/\?mangos=in$/);
  assert.match(back.headers.getSetCookie().find(c => c.startsWith('almiraMangos=')), /Max-Age=2592000; HttpOnly; Secure/);
  assert.ok(!cookie.includes('tok'), 'the MANGOs token never goes to the browser');
  const p = JSON.parse([...env.SAVES._m].find(([k]) => k.startsWith('profile:u-1:'))[1]);
  assert.deepEqual(p.models.map(m => [m.id, m.name, m.def]), [['9', 'Tawan Nursing Mascot', true], ['7', 'fairy 3d model', false], ['4', 'model', false], ['3', 'twin', false]]);   // the default first, digital twins last
});
test('a wrong client secret means no login', async () => {
  const go = await call('/api/mangos/login'), n = new URL(new URL(go.headers.get('Location')).searchParams.get('redirectUrl')).searchParams.get('n');
  env.MANGOS_CLIENT_SECRET = 'not-the-secret-at-all-xx';   // fake secret
  const r = await call(`/api/mangos/callback?n=${n}&authCode=good-code`, { cookie: cookiesOf(go).join('; ') });
  assert.match(r.headers.get('Location'), /mangos=failed/);
});
test('who is playing: name, picture and avatar list only (no email, no token)', async () => {
  const { cookie } = await logIn(); const j = await (await call('/api/mangos/me', { cookie })).json();
  assert.equal(j.user.name, 'Princess Jaena De La Pena'); assert.equal(j.user.models.length, 4); assert.ok(!JSON.stringify(j).includes('private@x'));
  assert.equal(j.user.avatar, 'https://api.mangos.test/api/v1/user-avatar-images/u-1/p.jpeg');
});
test('a tampered or foreign cookie is not a login', async () => {
  const { cookie } = await logIn(), bad = cookie.replace(/almiraMangos=(.)/, (m, c) => 'almiraMangos=' + (c === 'A' ? 'B' : 'A'));
  assert.equal((await call('/api/mangos/me', { cookie: bad })).status, 401);
  env.MANGOS_CLIENT_SECRET = 'a-new-secret-signs-everyone-out';   // fake secret
  assert.equal((await call('/api/mangos/me', { cookie })).status, 401);
});
test('saves: guests are refused; a player saves and loads; bad data and huge saves are refused', async () => {
  assert.equal((await call('/api/save')).status, 401);
  const { cookie } = await logIn();
  assert.deepEqual((await (await call('/api/save', { cookie })).json()).save, null);
  const data = { 'almira.story': '{"ch":2}', 'almira.bayong': '["sampaguita"]', 'almira.body': 'mangos:9' };
  assert.equal((await call('/api/save', { method: 'PUT', cookie, body: JSON.stringify({ data, savedAt: 1 }) })).status, 200);
  assert.deepEqual((await (await call('/api/save', { cookie })).json()).save.data, data);
  assert.equal((await call('/api/save', { method: 'PUT', cookie, body: JSON.stringify({ data: { 'almira.story': 5 } }) })).status, 400);
  assert.equal((await call('/api/save', { method: 'PUT', cookie, body: 'x'.repeat(300 * 1024) })).status, 413);
  const unknown = await call('/api/save', { method: 'PUT', cookie, body: JSON.stringify({ data: { 'almira.story': '{}', 'something.else': 'kept out' } }) });
  assert.equal(unknown.status, 200); assert.ok(!(await (await call('/api/save', { cookie })).text()).includes('kept out'), 'only the game\'s own keys are stored');
});
test('avatar model: the default, or the one asked for; a .gltf comes back with its own .bin inside', async () => {
  const { cookie } = await logIn();
  const def = await call('/api/mangos/avatar-model', { cookie }); assert.equal(def.headers.get('X-Avatar-Kind'), 'glb'); assert.ok(mangosCalls.some(p => p.includes('Tawan')));
  const g = await call('/api/mangos/avatar-model?id=4', { cookie }), js = await g.json();
  assert.equal(g.headers.get('X-Avatar-Kind'), 'gltf'); assert.match(js.buffers[0].uri, /^data:.*;base64,AQID$/);
  assert.equal(js.images[0].uri, 'https://elsewhere.example/x.png', 'files from other servers are not fetched');
  assert.equal((await call('/api/mangos/avatar-model')).status, 401);
});
test('logout forgets the login in this game', async () => {
  const r = await call('/api/mangos/logout', { method: 'POST' }); assert.match(r.headers.get('Set-Cookie'), /almiraMangos=; .*Max-Age=0/);
  assert.equal((await call('/api/mangos/logout')).status, 405);
});
test('avatar names read like names', () => {
  assert.equal(niceName({ url: 'x/1797925303991-1797495015419-Tawan--Nursing-Mascot.glb' }), 'Tawan Nursing Mascot');
  assert.equal(niceName({ url: 'x/1797925341513-fairy-3d-model--1-.glb' }), 'fairy 3d model');
  assert.equal(niceName({ url: 'x/my_vroid.vrm' }), 'my vroid');
  assert.equal(niceName({ name: 'Kept as given', url: 'x/y.glb' }), 'Kept as given');
});
test('unknown /api paths are 404', async () => { assert.equal((await call('/api/nope')).status, 404); });
