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
   Questions: /api/ask lets the journal's living ink page answer in words (src/worker/ask.js, docs/architecture/LIVING-INK.md).
   The game works the same with or without logging in.

   Settings (wrangler.jsonc "vars"):  MANGOS_CLIENT_ID, MANGOS_API, MANGOS_LOGIN_PAGE
   Secret (Cloudflare dashboard > the Worker > Settings > Variables and Secrets):  MANGOS_CLIENT_SECRET
   KV namespace (wrangler.jsonc kv_namespaces):  SAVES  ->  garden-of-almira-saves
   Files:  index.js (routes) · mangos.js (login, who is playing, avatars) · saves.js · ask.js (questions to the journal, worded by an AI) · session.js (the encrypted cookie) · lib.js (helpers)
   ===================================================================== */

import { json } from './lib.js';
import { configured } from './session.js';
import { login, callback, me, logout, avatarModel } from './mangos.js';
import { saves } from './saves.js';
import { ask } from './ask.js';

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
        case '/api/ask': return await ask(req, env);
      }
      return json({ error: 'not found' }, 404);
    } catch (e) {
      console.error('mangos:', e && e.message);   // never log codes, tokens or the secret
      return json({ error: 'server error' }, 500);
    }
  },
};
