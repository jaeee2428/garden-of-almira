// POST /api/mangos/logout : forget the session here only (the shared MANGOs login is left alone)
const m = require('../_lib/mangos');

module.exports = (req, res) => {
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }
  m.clearCookie(res, m.SESSION);
  res.setHeader('Cache-Control', 'no-store');
  res.end('{}');
};
