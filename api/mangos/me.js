// GET /api/mangos/me : { configured, user } for the page to draw the account chip. Never returns the token.
const m = require('../_lib/mangos');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const user = m.configured() ? await m.currentUser(req).catch(() => null) : null;
  res.end(JSON.stringify({ configured: m.configured(), user }));
};
