/* =====================================================================
   cloud-save.js - keeps the story, bayong and garland with your MANGOs account (when you are logged in).
   Loaded before boot.js. boot.js waits for AlmiraCloud.pull() (at most ~2 s) before the game modules run,
   because the story reads its progress from localStorage as soon as it loads.
     pull():  if this account's save in the cloud is newer (or, the first time on this browser, went further), it replaces the local one.
     then:    every 15 s and when the tab is closed, a changed local save is sent up.
   Guests: one quick 401 and nothing else happens. The server side is src/worker.js (/api/save).
   ===================================================================== */
(() => {
const KEYS = ['almira.story', 'almira.bayong', 'almira.body'], AT = 'almira.savedAt', WHO = 'almira.syncUser';
const ls = {
  get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } },
};
const local = () => { const o = {}; for (const k of KEYS) o[k] = ls.get(k); return o; };
// how far a save went: finished > chapter > pages solved > met Lola > flowers in the bayong
function progress(data) {
  let st = null, bag = [];
  try { st = JSON.parse(data['almira.story'] || 'null'); } catch (e) { }
  try { bag = JSON.parse(data['almira.bayong'] || '[]') || []; } catch (e) { }
  if (!st) return bag.length;
  return (st.done ? 1e7 : 0) + (st.ch || 0) * 1e5 + ((st.solved || []).length) * 1e3 + (st.met ? 100 : 0) + bag.length;
}

let user = null, lastSent = null, timer = null;
async function push(keepalive) {
  if (!user || /[?&](perftest|assets)\b/.test(location.search)) return;     // a test page never writes to the account
  const data = local(), body = JSON.stringify({ data, savedAt: Date.now() });
  if (body.slice(0, body.lastIndexOf(',"savedAt"')) === lastSent) return;   // nothing new
  try {
    const r = await fetch('/api/save', { method: 'PUT', credentials: 'same-origin', keepalive: !!keepalive, headers: { 'Content-Type': 'application/json' }, body });
    if (r.ok) { const j = await r.json(); ls.set(AT, String(j.savedAt)); lastSent = body.slice(0, body.lastIndexOf(',"savedAt"')); }
    else if (r.status === 401) stop();
  } catch (e) { }
}
function start() {
  if (timer) return;
  timer = setInterval(() => push(false), 15000);
  addEventListener('pagehide', () => push(true));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') push(true); });
}
function stop() { user = null; clearInterval(timer); timer = null; }

async function pull() {
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 2000);
    const r = await fetch('/api/save', { credentials: 'same-origin', signal: ctl.signal });
    clearTimeout(t);
    if (!r.ok) return;                                 // guest, or saving not set up here
    const j = await r.json(); user = j.user;
    const cloud = j.save, mine = local(), firstHere = ls.get(WHO) !== user.id;
    if (cloud && cloud.data) {
      const useCloud = firstHere ? progress(cloud.data) >= progress(mine) : (cloud.savedAt || 0) > (+ls.get(AT) || 0);
      if (useCloud) { for (const k of KEYS) ls.set(k, cloud.data[k]); ls.set(AT, String(cloud.savedAt || Date.now())); }
    }
    ls.set(WHO, user.id);
    const now = local();
    // matches what is in the cloud already: don't send it straight back
    if (cloud && cloud.data && KEYS.every(k => (cloud.data[k] ?? null) === now[k])) lastSent = JSON.stringify({ data: now });
    start();
    if (!cloud) push(false);                           // first time with this account: keep what was played as a guest
  } catch (e) { /* offline or slow: play on with the local save */ }
}

window.AlmiraCloud = { pull, push: () => push(false), stop, get user() { return user; } };
})();
