/* =====================================================================
   ui/account.js - "Log in with MANGOs" (optional). The server part is src/worker.js.
   Shows a text link on the title screen and a row in the pause menu. Saving to the account: js/cloud-save.js. Hidden when the login isn't set up
   (no secret in Cloudflare yet, or a local preview without the worker). Playing never needs it.
   ===================================================================== */
(() => {
const $ = id => document.getElementById(id);
const row = $('acctrow'), btn = $('acctbtn'), who = $('acctwho'), title = $('tacct'), bodyRow = $('bodyrow'), bodyBtn = $('bodybtn');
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
function askBody(mine) {
  const el = document.createElement('div'); el.id = 'lawaspick';
  el.innerHTML = '<div class="sheet"><small>Lawas · your body in the garden</small><h3>Kinsa ang molakaw sa hardin?</h3><p>Who walks in the garden?</p>' +
    '<div class="opts"><button data-b="ikaw"><b>Ikaw</b><span>Lola Almira\'s granddaughter</span></button><button data-b="mangos"><b>Akong avatar</b><span>your MANGOs avatar</span></button></div>' +
    '<p class="note">You can change this any time: Esc, then Lawas.</p></div>';
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
  el.querySelectorAll('button').forEach(b => { if ((b.dataset.b === 'mangos') === mine) b.classList.add('now'); b.onclick = () => {
    const want = b.dataset.b; el.classList.remove('on'); setTimeout(() => el.remove(), 400);
    if ((want === 'mangos') !== mine) G.setBody(want); else { try { localStorage.setItem('almira.body', want); } catch (e) { } }
  }; });
}
btn.onclick = async () => {
  if (!user) return go();
  if (window.AlmiraCloud) { await window.AlmiraCloud.push(); window.AlmiraCloud.stop(); }   // last save up, then stop
  await fetch('/api/mangos/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => { });
  user = null; G.mangosUser = null; bodyRow.hidden = true; try { localStorage.removeItem('almira.body'); } catch (e) { } draw();
};

(async () => {
  try {
    const st = await fetch('/api/mangos/status', { credentials: 'same-origin' });
    if (!st.ok || !(await st.json()).configured) return;          // not set up: stay hidden
    const r = await fetch('/api/mangos/me', { credentials: 'same-origin' });
    const j = await r.json().catch(() => ({}));
    user = j.user || null; saves = !!j.saves; G.mangosUser = user;
    row.hidden = false; title.hidden = false; draw();
    // Lawas (body): walk as Ikaw or as your own MANGOs avatar, when you have one. Changing it reloads (progress is saved).
    if (user && user.model && G.setBody) {
      const mine = (() => { try { return localStorage.getItem('almira.body') === 'mangos'; } catch (e) { return false; } })();
      bodyRow.hidden = false;
      bodyBtn.textContent = mine ? (G.avatar && G.avatar.body === 'ikaw-fallback' ? 'Ikaw (your avatar could not load)' : 'Your MANGOs avatar') : 'Ikaw';
      bodyBtn.onclick = () => G.setBody(mine ? 'ikaw' : 'mangos');
      // just logged in: ask once who walks in the garden (the answer can be changed later in the menu > Lawas)
      if (back === 'in') askBody(mine);
    }
  } catch (e) { /* offline or local preview: no login, the garden is the same */ }
})();
})();
