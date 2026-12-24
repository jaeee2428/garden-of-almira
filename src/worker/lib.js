/* Small helpers shared by the worker: JSON / redirect responses, cookies, base64url, constant-time compare. */
export const SESSION = 'almiraMangos';      // our own cookie names: never "accessToken"/"refreshToken" (MANGOs reserves those)
export const NONCE = 'almiraMangosNonce';
export const DAYS = 30;
export const enc = new TextEncoder(), dec = new TextDecoder();
export const api = (env, p) => env.MANGOS_API.replace(/\/$/, '') + p;
// "1797925303991-1797495015419-Tawan--Nursing-Mascot.glb" -> "Tawan Nursing Mascot"
export const niceName = a => a.name || decodeURIComponent(String(a.url).split('/').pop()).replace(/\.(glb|gltf|vrm)$/i, '').replace(/^(\d{8,}-)+/, '').replace(/[-_]+/g, ' ').replace(/\(\d+\)|\s\d+\s*$/g, '').replace(/\s+/g, ' ').trim() || '3D avatar';
export const abs = (env, u) => new URL(u, new URL(env.MANGOS_API).origin).href;
export function back(url, status, cookies = []) {
  const to = new URL('/', url.origin); to.searchParams.set('mangos', status);
  return new Response(null, { status: 302, headers: [['Location', to.toString()], ['Cache-Control', 'no-store'], ...cookies.map(c => ['Set-Cookie', c])] });
}
export function json(obj, status = 200, cookies = []) {
  return new Response(JSON.stringify(obj), { status, headers: [['Content-Type', 'application/json'], ['Cache-Control', 'no-store'], ...cookies.map(c => ['Set-Cookie', c])] });
}
export function cookie(name, value, maxAge, path) {
  return `${name}=${value}; Path=${path}; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}
export function readCookie(req, name) {
  const h = req.headers.get('Cookie') || '';
  for (const part of h.split(/;\s*/)) { const i = part.indexOf('='); if (i > 0 && part.slice(0, i) === name) return part.slice(i + 1); }
  return null;
}
export function same(a, b) { if (a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; }
export function b64u(bytes) { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
export function unb64u(s) { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)); return Uint8Array.from(b, c => c.charCodeAt(0)); }
