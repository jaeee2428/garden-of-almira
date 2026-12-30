/* =====================================================================
   avatar/touch.js - moving and doing things on a phone or tablet
   Left thumb: the joystick waits at the bottom left and comes to the thumb wherever it lands on the left half (a little = walk slowly, all the way = run).
   Right thumb: hold ‹ or › to turn, or drag to look around, tap something to meet it, two fingers to zoom.
   Prefer buttons? Menu > Lakaw changes the joystick into four arrows: walk, turn left, turn right, step back (hold "walk" and Ikaw starts to run).
   Tap the down arrow to crouch, tap it again to stand.
   Buttons at the right: the big one does whatever is in reach (talk, pick, take: the same prompt as Enter / I), then jump, sit when a
   seat is near, wave, and hold "Lola's eyes" to find flowers by their scent.
   It turns on by itself: on a touch screen, or at the first touch on a laptop that has both. ?touch=1 turns it on for testing.
   Everything goes through the same doors as the keys (avatar/controls.js reads G.touch; buttons send the key they stand for), so the
   story does not know or care which one you use.
   ===================================================================== */
(() => {
const { canvas, clamp } = G, P = G.player, $ = id => document.getElementById(id);
const T = G.touch = { on: false, x: 0, y: 0, run: false, active: false, spin: 0, pad: false };                      // read by controls.js every frame
const key = (code, type) => dispatchEvent(new KeyboardEvent(type, { code, bubbles: true })), press = code => { key(code, 'keydown'); key(code, 'keyup'); };
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } return null; };
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
let ui, stick, knob;

function build() {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/touch.css'; document.head.appendChild(l);
  ui = document.createElement('div'); ui.id = 'touch';
  const arrow = (c, l, p) => `<button class="${c}" aria-label="${l}">${icon(`<path d="${p}"/>`)}</button>`, L = 'M15 4.5 7.5 12l7.5 7.5', Rr = 'M9 4.5 16.5 12 9 19.5';
  ui.innerHTML = `<div class="stick" aria-hidden="true"><i></i></div>
    ${arrow('turn tl', 'turn left', L)}${arrow('turn tr', 'turn right', Rr)}
    <div class="dpad">${arrow('pu', 'walk', 'M4.5 15 12 7.5l7.5 7.5')}${arrow('pl', 'turn left', L)}${arrow('pr', 'turn right', Rr)}${arrow('pd', 'step back', 'M4.5 9 12 16.5 19.5 9')}</div><div class="hintl">walk</div><div class="hintr">look</div>
    <button class="act" data-key="" aria-label="talk, pick or take">${icon('<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11m0-1V5a1.5 1.5 0 0 1 3 0v6m0-4a1.5 1.5 0 0 1 3 0v6.5c0 3.6-2.2 6-5.4 6-2.6 0-3.9-1.1-5.1-3.2L4.7 13a1.5 1.5 0 0 1 2.5-1.6L8 13"/>')}<span></span></button>
    <button class="jump" aria-label="jump">${icon('<path d="M12 19V6M6.5 11.5 12 6l5.5 5.5"/>')}</button>
    <button class="sit" aria-label="sit down or stand up">${icon('<path d="M7 4v9h9M16 13v7M7 13v7M7 13h9"/>')}<span></span></button>
    <button class="duck" aria-label="crouch">${icon('<path d="M12 4v9M7.5 9 12 13.5 16.5 9M5 19h14"/>')}</button>
    <button class="wave" aria-label="wave">${icon('<path d="M7 20c-2-2.4-3-4.6-3-6.5L5 7m4 8L8 5m5 8V4m4 10 1-8M7 20h7c3 0 4-2.5 4-6"/>')}</button>
    <button class="mata" aria-label="hold for Lola’s eyes: scents glow">${icon('<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/>')}<span>Lola’s eyes</span></button>`;
  document.body.appendChild(ui); stick = ui.querySelector('.stick'); knob = stick.firstChild;
  const tap = (sel, fn, up) => { const b = ui.querySelector(sel); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); b.classList.add('down'); fn(b); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, e => { e.stopPropagation(); if (b.classList.contains('down')) { b.classList.remove('down'); if (up) up(b); } }); };
  tap('.act', b => { if (b.dataset.key) press(b.dataset.key); }); tap('.jump', () => { if (P.mode === 'walk' && !P.fly) P.jump = true; }); tap('.sit', () => press('KeyL')); tap('.duck', b => { const on = !P.keys.KeyC; key('KeyC', on ? 'keydown' : 'keyup'); b.classList.toggle('held', on); });
  const spin = d => () => { T.spin = d; if (P.mode === 'tour') G.controls.setMode('walk'); ui.classList.add('looked'); }, stop = () => { T.spin = 0; };
  for (const [s, d] of [['.tl', -1], ['.tr', 1], ['.pl', -1], ['.pr', 1]]) tap(s, spin(d), stop);
  const go = y => () => { T.x = 0; T.y = y; T.active = true; ui.classList.add('walked'); if (P.mode === 'tour') G.controls.setMode('walk'); if (y > 0) go.t = setTimeout(() => { T.run = true; }, 1600); }, halt = () => { clearTimeout(go.t); T.y = 0; T.active = T.run = false; };
  tap('.pu', go(1), halt); tap('.pd', go(-.7), halt); steer(store('almira.steer') === 'arrows'); rest();
  tap('.wave', () => key('KeyG', 'keydown'), () => key('KeyG', 'keyup')); tap('.mata', () => key('KeyO', 'keydown'), () => key('KeyO', 'keyup'));
}

// joystick or arrows (menu > Lakaw), remembered on this device
function steer(pad) { T.pad = pad; ui.classList.toggle('pad', pad); store('almira.steer', pad ? 'arrows' : 'stick'); const b = $('steerval'); if (b) b.textContent = pad ? 'Arrows' : 'Joystick'; }
G.steer = steer; for (const id of ['steerprev', 'steernext']) if ($(id)) $(id).onclick = () => steer(!T.pad);
function rest() { if (stick) stick.style.transform = ''; if (knob) knob.style.transform = ''; }                 // back to its place at the bottom left

/* ---------- two thumbs on the picture ---------- */
const R = 58; let move = null, look = null, pinch = null;                                        // each { id, x0, y0, x, y, t0, moved }
function down(e) {
  if (e.pointerType !== 'touch' || e.target !== canvas) return; turnOn(); e.stopImmediatePropagation(); if (!G.began) return;
  const t = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: performance.now(), moved: 0 };
  if (!move && !T.pad && e.clientX < innerWidth * .46 && e.clientY > innerHeight * .28) { move = t; stick.style.transform = `translate(${t.x0}px,${t.y0}px)`; stick.classList.add('on'); knob.style.transform = ''; ui.classList.add('walked'); }
  else if (!look) look = t; else if (!pinch) { pinch = t; pinch.d0 = Math.hypot(t.x - look.x, t.y - look.y); pinch.z0 = P.zoomK; }
}
function drag(e) {
  if (e.pointerType !== 'touch') return; const t = [move, look, pinch].find(q => q && q.id === e.pointerId); if (!t) return; e.stopImmediatePropagation();
  const dx = e.clientX - t.x, dy = e.clientY - t.y; t.x = e.clientX; t.y = e.clientY; t.moved = Math.max(t.moved, Math.hypot(t.x - t.x0, t.y - t.y0));
  if (t === move) { let x = t.x - t.x0, y = t.y - t.y0; const d = Math.hypot(x, y), k = Math.min(1, d / R); if (d > R) { t.x0 += x * (1 - R / d); t.y0 += y * (1 - R / d); stick.style.transform = `translate(${t.x0}px,${t.y0}px)`; x *= R / d; y *= R / d; }   // the ring follows a thumb that wanders off
    knob.style.transform = `translate(${x}px,${y}px)`; const live = k < .16 ? 0 : (k - .16) / .84; T.x = d ? x / Math.min(d, R) * live : 0; T.y = d ? -y / Math.min(d, R) * live : 0; T.run = k > .97; T.active = live > 0; stick.classList.toggle('run', T.run);
    if (live && P.mode === 'tour') G.controls.setMode('walk'); }
  else if (pinch && look) { const d = Math.hypot(pinch.x - look.x, pinch.y - look.y); P.zoomK = clamp(pinch.z0 * pinch.d0 / Math.max(30, d), .2, 1); }
  else if (t === look && t.moved > 8) { const s = 2.6 / Math.min(innerWidth, innerHeight) * (.4 + .6 * P.zoomK); P.yaw += dx * s; P.pitch = clamp(P.pitch + dy * s, -1.3, 1.3); P.lastLook = performance.now(); ui.classList.add('looked'); }
}
function up(e) {
  if (e.pointerType !== 'touch') return; const t = [move, look, pinch].find(q => q && q.id === e.pointerId); if (!t) return; e.stopImmediatePropagation();
  const tapped = t.moved < 12 && performance.now() - t.t0 < 450 && e.type === 'pointerup';
  if (t === move) { move = null; T.x = T.y = 0; T.run = T.active = false; stick.classList.remove('on', 'run'); rest(); } else if (t === pinch) pinch = null; else { look = null; pinch = null; if (P.zoomK > .9) P.zoomK = 1; }
  if (tapped) G.interact.onClick(e);                                                             // a tap is a click, wherever the thumb is
}
for (const [n, f] of [['pointerdown', down], ['pointermove', drag], ['pointerup', up], ['pointercancel', up]]) addEventListener(n, f, { capture: true });
addEventListener('blur', () => { move = look = pinch = null; T.x = T.y = 0; T.active = T.run = false; T.spin = 0; if (stick) { stick.classList.remove('on'); rest(); } });
for (const n of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => { if (T.on) e.preventDefault(); });      // no browser zoom, no long-press menu over the game

/* ---------- the buttons follow what is around you ---------- */
G.systems.add('touchUi', () => {
  if (!T.on || !ui) return; const act = ui.querySelector('.act'), pr = $('st-prompt'), b = pr && pr.classList.contains('on') ? pr.querySelector('b').textContent : '', A = G.avatar;
  const k = b === 'Enter' ? 'Enter' : b === 'I' ? 'KeyI' : ''; if (act.dataset.key !== k) { act.dataset.key = k; act.classList.toggle('on', !!k); } if (k) { const full = pr.querySelector('span').textContent, [ceb, en] = full.split(' · '), want = (ceb || '') + '|' + (en || ''); if (act.dataset.lbl !== want) { act.dataset.lbl = want; const s = act.querySelector('span'); s.textContent = ceb; const i = document.createElement('i'); i.textContent = en || ''; s.appendChild(i); } }
  const seat = A && A.active && (A.seat || (G.seats || []).some(s => Math.hypot(s.x - A.x, s.z - A.z) < (s.r || 1.4) && Math.abs((s.y || 0) - A.y) < 1.6)), sb = ui.querySelector('.sit'); sb.classList.toggle('on', !!seat); ui.querySelector('.duck').classList.toggle('off', !!seat); const w = A && A.seat ? 'barog' : 'lingkod'; if (sb.lastChild.textContent !== w) sb.lastChild.textContent = w;
  ui.querySelector('.mata').classList.toggle('on', document.body.classList.contains('story'));
}, { order: 96, every: 6 });

// words that name keys, said for thumbs (story.js and the HUD pass their lines through this)
G.sayTouch = h => (!T.on ? h : String(h).replace(/ ?\((Enter|J|I|L)\)/g, '').replace(/\s*·\s*press (<b>)?J(<\/b>)?/g, '').replace(/· <b>J<\/b> to read it/g, '· tap the book to read it').replace(/hold (<b>)?O(<\/b>)?( for Lola’s eyes)?/gi, 'hold <b>Lola’s eyes</b>').replace(/click/g, 'tap'));
function turnOn() { if (T.on) return; T.on = true; document.documentElement.classList.add('touch'); document.body.classList.add('touch'); build(); G.touchChanged && G.touchChanged(); }
if (G.params.get('touch') === '1' || (matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0)) turnOn();

/* ---------- a phone's own habits ---------- */
// upright, the picture is narrow: open the lens a little so the garden is not seen through a keyhole
G.lens = () => { const a = innerWidth / Math.max(1, innerHeight); return a < 1 ? 1 + .32 * Math.min(1, (1 - a) / .5) : 1; };
// away from the game (another app, the screen off): no sound, no drawing
document.addEventListener('visibilitychange', () => { const c = G.audio && G.audio.ctx && G.audio.ctx(); if (!c || !T.on) return; if (document.hidden) c.suspend(); else c.resume(); });
})();
