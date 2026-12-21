// MANGOs OAuth helpers (server side only). Client secret and session key come from Vercel env vars:
//   MANGOS_CLIENT_ID, MANGOS_CLIENT_SECRET, SESSION_SECRET (any long random string)
const crypto = require('crypto');

const API = 'https://api.mangosgo.com/api/v1';
const LOGIN = 'https://mangosgo.com/oauth-login';
const SESSION = 'mg_session';
const NONCE = 'mg_nonce';

const key = () => crypto.createHash('sha256').update(String(process.env.SESSION_SECRET || '')).digest();

function configured() {
  return !!(process.env.MANGOS_CLIENT_ID && process.env.MANGOS_CLIENT_SECRET && process.env.SESSION_SECRET);
}

// AES-256-GCM so the OAuth token never sits readable in the cookie
function seal(obj) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const enc = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), enc]).toString('base64url');
}
function open(str) {
  try {
    const b = Buffer.from(String(str), 'base64url');
    const d = crypto.createDecipheriv('aes-256-gcm', key(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
  } catch { return null; }
}

function cookies(req) {
  const out = {};
  for (const p of String(req.headers.cookie || '').split(/;\s*/)) {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1));
  }
  return out;
}
function setCookie(res, name, value, maxAgeSec) {
  const secure = process.env.VERCEL ? '; Secure' : '';
  const add = `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}${secure}`;
  const prev = res.getHeader('Set-Cookie');
  res.setHeader('Set-Cookie', prev ? [].concat(prev, add) : add);
}
const clearCookie = (res, name) => setCookie(res, name, '', 0);

function origin(req) {
  const proto = req.headers['x-forwarded-proto'] || (process.env.VERCEL ? 'https' : 'http');
  return `${proto}://${req.headers['x-forwarded-host'] || req.headers.host}`;
}

async function getJson(url, opts) {
  const r = await fetch(url, opts);
  const body = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, data: body.data !== undefined ? body.data : body };
}

// the signed-in user for this request, or null
async function currentUser(req) {
  const s = open(cookies(req)[SESSION]);
  if (!s || !s.accessToken || Date.parse(s.expiresAt) <= Date.now()) return null;
  const r = await getJson(`${API}/users/me`, { headers: { Authorization: `Bearer ${s.accessToken}` } });
  const u = r.ok && r.data && r.data.User;
  if (!u) return null;
  const name = [u.firstName, u.lastName].filter(Boolean).join(' ') || u.displayName || 'MANGOs user';
  const avatar = u.avatarImageUrl ? new URL(u.avatarImageUrl, 'https://api.mangosgo.com').href : null;
  return { id: u.id, name, avatar };
}

module.exports = { API, LOGIN, SESSION, NONCE, configured, seal, open, cookies, setCookie, clearCookie, origin, getJson, currentUser };
