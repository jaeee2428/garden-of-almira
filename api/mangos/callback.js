// GET /api/mangos/callback?n=<nonce>&authCode=<code> : trade the code for a token, keep it in an encrypted httpOnly cookie
const crypto = require('crypto');
const m = require('../_lib/mangos');

const back = (res, flag) => { res.statusCode = 302; res.setHeader('Location', flag ? `/?login=${flag}` : '/'); res.end(); };

module.exports = async (req, res) => {
  if (!m.configured()) return back(res, 'unconfigured');
  const q = new URL(req.url, 'http://x').searchParams;
  const nonce = m.cookies(req)[m.NONCE];
  m.clearCookie(res, m.NONCE);
  const a = Buffer.from(String(q.get('n') || '')), b = Buffer.from(String(nonce || ''));
  if (!nonce || a.length !== b.length || !crypto.timingSafeEqual(a, b)) return back(res, 'failed');   // not a login we started
  const authCode = q.get('authCode');
  if (!authCode) return back(res, 'failed');
  const basic = Buffer.from(`${process.env.MANGOS_CLIENT_ID}:${process.env.MANGOS_CLIENT_SECRET}`).toString('base64');
  const r = await m.getJson(`${m.API}/o-auth/auth-to-access`, {
    method: 'POST',
    headers: { Authorization: `Basic ${basic}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ authCode }),
  }).catch(() => null);
  if (!r || !r.ok || !r.data.accessToken) return back(res, 'failed');
  const ttl = Math.max(60, Math.floor((Date.parse(r.data.accessTokenExpiresAt) - Date.now()) / 1000));
  m.setCookie(res, m.SESSION, m.seal({ accessToken: r.data.accessToken, expiresAt: r.data.accessTokenExpiresAt }), ttl);
  back(res);
};
