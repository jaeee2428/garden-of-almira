/* =====================================================================
   ui/account.js - "Log in with MANGOs" (optional). The server part is src/worker.js.
   Shows a text link on the title screen and a row in the pause menu. Saving to the account: js/cloud-save.js. Hidden when the login isn't set up
   (no secret in Cloudflare yet, or a local preview without the worker). Playing never needs it.
   ===================================================================== */
(() => {
const $ = id => document.getElementById(id);
const row = $('acctrow'), btn = $('acctbtn'), who = $('acctwho'), title = $('tacct'), bodyRow = $('bodyrow'), bodyName = $('bodyname');
let user = null, saves = false;

// coming back from MANGOs: say how it went, then tidy the address bar
const u = new URL(location.href), back = u.searchParams.get('mangos');
if (back) { u.searchParams.delete('mangos'); history.replaceState(null, '', u.pathname + u.search + u.hash); }
const NOTE = { expired: 'That login link ran out. Try again.', failed: 'MANGOs could not log you in. Try again in a moment.', unconfigured: 'MANGOs login is not set up yet.' };

function draw() {
  const name = user ? user.name : '';
  who.textContent = name; who.hidden = !user;
  if (user && user.avatar) { const img = new Image(); img.alt = ''; img.onerror = () => img.remove(); img.src = user.avatar; who.prepend(img); }
  btn.textContent = user ? 'Log out' : 'Log in with MANGOs';
  title.innerHTML = '';
  if (user) { const line = document.createElement('span'), b = document.createElement('b'); b.textContent = name; line.append('Maayong pag-abot, ', b); title.append(line); if (saves) { const n = document.createElement('small'); n.className = 'ok'; n.textContent = 'your progress is kept with your MANGOs account'; title.append(n); } }
  else { const a = document.createElement('button'); a.textContent = 'Log in with MANGOs'; a.onclick = go; title.append(a); title.append(' · optional'); }
  if (back && NOTE[back] && !user) { const s = document.createElement('small'); s.textContent = NOTE[back]; title.append(s); }
}
function go() { location.assign('/api/mangos/login'); }
// the bodies you can walk as: Ikaw, then each of your MANGOs avatars (your MANGOs default first)
let bodies = [];
const bodyLabel = id => { const b = id === 'mangos' ? bodies.find(x => x.def) || bodies[1] : bodies.find(x => x.id === id); return b ? b.name : 'Ikaw'; };   // plain 'mangos' (saved before Dec 22) = the default
function showBody() {
  const id = (G.avatar && G.avatar.bodyId) || 'ikaw', failed = G.avatar && G.avatar.bodyFailed;
  bodyName.textContent = bodyLabel(id) + (failed && id === 'ikaw' && failed !== 'ikaw' ? ' (' + bodyLabel(failed) + ' could not load)' : '');
}
function stepBody(d) {
  const now = (G.avatar && G.avatar.bodyId) || 'ikaw', i = Math.max(0, bodies.findIndex(b => b.id === now || (now === 'mangos' && b.def))), next = bodies[(i + d + bodies.length) % bodies.length];
  if (!next || next.id === now) return; if (G.avatar) G.avatar.bodyFailed = null;
  bodyName.textContent = next.name + ' …'; G.setBody(next.id);                                // loads it (a second or two the first time), then she becomes it right where she stands
}
function askBody() {
  const el = document.createElement('div'); el.id = 'lawaspick';
  el.innerHTML = '<div class="sheet"><small>Lawas · your body in the garden</small><h3>Kinsa ang molakaw sa hardin?</h3><p>Who walks in the garden?</p><div class="opts"></div>' +
    '<p class="note">You can change this any time: Esc, then Lawas ‹ ›.</p></div>';
  const opts = el.querySelector('.opts'), now = (G.bodyChoice && G.bodyChoice()) || 'ikaw';
  for (const b of bodies) { const bt = document.createElement('button'); bt.innerHTML = '<b></b><span></span>'; bt.querySelector('b').textContent = b.id === 'ikaw' ? 'Ikaw' : b.name;
    bt.querySelector('span').textContent = b.id === 'ikaw' ? "Lola Almira's granddaughter" : b.def ? 'your MANGOs avatar · default' : 'your MANGOs avatar';
    if (b.id === now) bt.classList.add('now');
    bt.onclick = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 400); if (b.id !== ((G.avatar && G.avatar.bodyId) || 'ikaw')) G.setBody(b.id); else { try { localStorage.setItem('almira.body', b.id); } catch (e) { } } };
    opts.appendChild(bt); }
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
}
btn.onclick = async () => {
  if (!user) return go();
  if (window.AlmiraCloud) { await window.AlmiraCloud.push(); window.AlmiraCloud.stop(); }   // last save up, then stop
  await fetch('/api/mangos/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => { });
  user = null; G.mangosUser = null; bodyRow.hidden = true; if (G.avatar && G.avatar.bodyId !== 'ikaw' && G.setBody) G.setBody('ikaw', { quiet: true }); try { localStorage.removeItem('almira.body'); } catch (e) { } draw();
};

(async () => {
  try {
    const st = await fetch('/api/mangos/status', { credentials: 'same-origin' });
    if (!st.ok || !(await st.json()).configured) return;          // not set up: stay hidden
    const r = await fetch('/api/mangos/me', { credentials: 'same-origin' });
    const j = await r.json().catch(() => ({}));
    user = j.user || null; saves = !!j.saves; G.mangosUser = user;
    row.hidden = false; title.hidden = false; draw();
    // Lawas (body): walk as Ikaw or as one of your MANGOs avatars; switching happens on the spot (no reload) and is saved with your progress
    const models = (user && user.models) || [];
    if (user && models.length && G.setBody) {
      bodies = [{ id: 'ikaw', name: 'Ikaw' }, ...models.map(m => ({ id: 'mangos:' + m.id, name: m.name, def: m.def }))];
      bodyRow.hidden = false; showBody(); G.onBodyChange(showBody);
      $('bodyprev').onclick = () => stepBody(-1); $('bodynext').onclick = () => stepBody(1);
      if (back === 'in') askBody();                                                         // just logged in: ask once who walks in the garden
    }
  } catch (e) { /* offline or local preview: no login, the garden is the same */ }
})();
})();
