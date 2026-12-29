/* =====================================================================
   ui/hud.js - the bottom bar: time-of-day slider (Buntag … Gabii), let-time-pass, keys panel
   ===================================================================== */
(() => {
const $ = id => document.getElementById(id), clamp = G.clamp;
const slider = $('time'), tname = $('tname'), keysPanel = $('keys');
let lastName = '';
const showName = () => { const n = G.timeName(G.timeU); if (n !== lastName) { lastName = n; tname.textContent = ({ Buntag: 'Morning', Udto: 'Noon', Hapon: 'Afternoon', Kilumkilom: 'Dusk', Gabii: 'Night', Kaadlawon: 'Dawn' })[n] || n; } };
function setTime(u) { u = clamp(u, 0, 1); G.applyTime(u); slider.value = Math.round(u * 100); showName(); }
slider.value = Math.round(G.timeU * 100);
slider.oninput = () => { G.applyTime(slider.value / 100); showName(); };
$('autotime').onclick = function () { G.autoTime = !G.autoTime; this.classList.toggle('on', G.autoTime); };
$('keybtn').onclick = () => keysPanel.classList.toggle('show');

/* picture quality: Auto (the game decides) -> Lite -> Balanced -> Full -> Auto. A change reloads the page (story progress is saved). */
const QN = { lite: 'Lite', balanced: 'Balanced', full: 'Full' }, qbtn = $('qbtn');
const chosen = (() => { try { return localStorage.getItem('almira.quality'); } catch (e) { return null; } })();
qbtn.textContent = (G.QL.source === 'auto' ? 'Auto · ' : '') + QN[G.QL.name];
qbtn.title = 'Picture quality: ' + QN[G.QL.name] + (chosen ? '' : ' (chosen for this computer)') + '. Use ‹ › to change. Lite runs best on most laptops.';
function setQualityChoice(v) {
  try { if (v) localStorage.setItem('almira.quality', v); else { localStorage.removeItem('almira.quality'); localStorage.removeItem('almira.quality.auto'); } } catch (e) { }
  const u = new URL(location.href); u.searchParams.delete('q'); location.replace(u.toString());
}
// ‹ › step through Auto · Lite · Balanced · Full (the ends stop, they don't wrap round)
const ORDER = [null, 'lite', 'balanced', 'full'], at = Math.max(0, ORDER.indexOf(chosen)), qprev = $('qprev'), qnext = $('qnext');
qprev.disabled = at === 0; qnext.disabled = at === ORDER.length - 1;
qprev.onclick = () => { if (at > 0) setQualityChoice(ORDER[at - 1]); };
qnext.onclick = () => { if (at < ORDER.length - 1) setQualityChoice(ORDER[at + 1]); };

// every other two-way choice in the menu gets the same ‹ value › look: either arrow switches it (Pass time, Sound, Camera, Lawas)
for (const id of ['autotime', 'sound', 'mode']) {
  const btn = $(id); if (!btn || btn.parentElement.classList.contains('qpick')) continue;
  const wrap = document.createElement('span'); wrap.className = 'qpick'; btn.replaceWith(wrap);
  const arrow = (ch, label) => { const a = document.createElement('button'); a.textContent = ch; a.setAttribute('aria-label', label); a.onclick = () => btn.click(); return a; };
  wrap.append(arrow('‹', 'switch'), btn, arrow('›', 'switch')); btn.classList.add('val');
}

// frames per second, bottom right: green-gold when smooth, amber when it's working hard, rose when it's struggling
const fpsEl = $('fps'); let fpsAcc = 0, fpsN = 0, fpsLast = performance.now();
G.systems.add('fpsCounter', () => {
  const now = performance.now(); fpsN++; if (now - fpsLast < 500) return;
  const f = Math.round(fpsN * 1000 / (now - fpsLast)); fpsN = 0; fpsLast = now;
  fpsEl.textContent = document.documentElement.classList.contains('touch') ? f + ' fps' : f + ' fps · ' + QN[G.QL.name] + ' · ' + G.renderRatio.toFixed(2).replace(/\.?0+$/, '') + '×';
  fpsEl.className = f >= 50 ? 'good' : f >= 30 ? 'ok' : 'slow';
}, { order: 99 });
const toast = $('qtoast');
$('qlite').onclick = () => setQualityChoice(['lite', 'balanced', 'full'][Math.max(0, G.qLevel - 1)]);
$('qkeep').onclick = () => { toast.hidden = true; try { localStorage.setItem('almira.quality', G.QL.name); localStorage.removeItem('almira.quality.auto'); } catch (e) { } };

/* the pause menu (M or the corner button; Esc closes it): time of day, sound, quality, camera, keys. The game keeps running behind it. */
const menu = $('bar');
function setMenu(on) { menu.classList.toggle('open', on); document.body.classList.toggle('menu', on); if (on && document.pointerLockElement) document.exitPointerLock(); if (!on) keysPanel.classList.remove('show'); }
$('resume').onclick = () => setMenu(false);
$('cmenu').onclick = () => setMenu(!menu.classList.contains('open'));
const press = code => { dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })); dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })); };
$('csound').onclick = () => press('KeyB');
$('cjournal').onclick = () => press('KeyJ');
menu.addEventListener('pointerdown', e => { if (e.target === menu) setMenu(false); });

G.hud = {
  setTime, showName, setQualityChoice, toggleMenu: () => setMenu(!menu.classList.contains('open')), closeMenu: () => setMenu(false), keysOpen: () => keysPanel.classList.contains('show'),
  offerLighter: () => { toast.hidden = false; setTimeout(() => { toast.hidden = true; }, 20000); },
  toggleKeys: () => keysPanel.classList.toggle('show'),
  hideKeys: () => keysPanel.classList.remove('show'),
};
// P: let time pass slowly (a full day in ~4 minutes)
G.systems.add('autoTime', (t, dt) => { if (!G.autoTime) return; const u = (G.timeU + dt * .004) % 1.0; G.applyTime(u > .999 ? 0 : u); slider.value = Math.round(G.timeU * 100); showName(); }, { order: 5 });
})();
