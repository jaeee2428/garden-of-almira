// GET /api/mangos/login : start the MANGOs OAuth flow (user clicked "Log in with MANGOs")
const crypto = require('crypto');
const m = require('../_lib/mangos');

module.exports = (req, res) => {
  if (!m.configured()) { res.statusCode = 503; return res.end('MANGOs login is not configured yet'); }
  const nonce = crypto.randomBytes(16).toString('hex');
  m.setCookie(res, m.NONCE, nonce, 600);
  // the hosted page keeps existing query params on the callback and adds authCode, so the nonce rides along
  const callback = `${m.origin(req)}/api/mangos/callback?n=${nonce}`;
  const url = new URL(m.LOGIN);
  url.searchParams.set('metaverseClientId', process.env.MANGOS_CLIENT_ID);
  url.searchParams.set('redirectUrl', callback);
  res.statusCode = 302; res.setHeader('Location', url.toString()); res.end();
};
