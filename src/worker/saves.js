/* Progress kept with the MANGOs account, in Workers KV (binding SAVES), under the MANGOs user id. */
import { json } from './lib.js';
import { session } from './session.js';
export const SAVE_MAX = 200 * 1024, SAVE_KEYS = ['almira.story', 'almira.bayong', 'almira.body'];
/* progress saved under the MANGOs user id. GET returns it; PUT replaces it ({ data: {key: string|null}, savedAt }) */
export async function saves(req, env) {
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

