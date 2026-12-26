/* =====================================================================
   ui/wardrobe.js - Lawas: choose who walks in the garden by SEEING them, not by a file name
   A small stage in the garden: the body you pick stands in front of you, alive (drag to turn it round). A row of portraits underneath; one tap changes.
   Opens by itself right after logging in with MANGOs, and from the menu (Lawas). ui/account.js gives it the list.
   Portraits are taken here, from the model itself, and kept on this device (localStorage almira.face.<id>), so they are there at once the next time.
     G.wardrobe.open(bodies, { login })     bodies: [{ id, name, def }]
   ===================================================================== */
(() => {
const { B, V3, scene, camera, clamp } = G, A = G.avatar, P = G.player, $ = q => el.querySelector(q); if (!A || !G.setBody) { G.wardrobe = null; return; }
const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
let el = null, list = [], open = false, turn = 0, spin = 0, was = null, wave = 0, login = null, cur = 'ikaw', pick = 0, note = {};               // cur: the one you are looking at (it may still be on its way)

/* ---------- a portrait: the body, drawn alone into a small picture ---------- */
const PW = 180, PH = 240; let rtt = null, eye = null;
let line = Promise.resolve(); const portrait = body => (line = line.then(() => shoot(body)).catch(() => null));                     // one at a time: they share the little picture
async function shoot(body) {
  if (!body || !body.holder) return null; const meshes = body.holder.getChildMeshes(false).filter(m => m.getTotalVertices && m.getTotalVertices() > 0); if (!meshes.length) return null;
  if (!rtt) { rtt = new B.RenderTargetTexture('portrait', { width: PW, height: PH }, scene, false, true, B.Constants.TEXTURETYPE_UNSIGNED_BYTE); eye = new B.FreeCamera('portraitEye', V3.Zero(), scene); eye.minZ = .05; eye.freezeProjectionMatrix(B.Matrix.PerspectiveFovLH(.21, PW / PH, .05, 200)); rtt.activeCamera = eye; rtt.clearColor = new B.Color4(0, 0, 0, 0); scene.activeCamera = camera; }
  const h = 1.62 * (G.CONFIG.avatar.scale || 1); let px = null, k = 1;
  for (let go = 0; go < 8; go++) {                                            // the first tries only wake the shaders up
    if (go) await new Promise(ok => setTimeout(ok, 260)); if (!A.active) return null;
    const on = body.holder.isEnabled(false), off = meshes.filter(m => !m.isEnabled(false)); body.holder.setEnabled(true); off.forEach(m => m.setEnabled(true)); A.root.computeWorldMatrix(true); body.holder.computeWorldMatrix(true);
    const c = A.root.getAbsolutePosition(), y = A.yaw + .38, up = c.y + h * .74; eye.position.set(c.x + Math.sin(y) * 4.7, up + .12, c.z + Math.cos(y) * 4.7); eye.setTarget(new V3(c.x, up, c.z)); eye.computeWorldMatrix(true);
    rtt.renderList = meshes; for (const m of meshes) { m.computeWorldMatrix(true); if (m.skeleton) m.skeleton.prepare(true); }
    rtt.isReadyForRendering(); rtt.render(false); const read = rtt.readPixels(); body.holder.setEnabled(on); off.forEach(m => m.setEnabled(false)); px = await read; if (!px || go < 2) { px = null; continue; }   // it is only switched on while this one picture is drawn, so nobody sees two bodies at once
    // the garden's picture is finished in a later step (light and colour): here that is done by hand, evened out so a portrait taken at night is not black
    let lum = 0, n = 0; const hist = new Uint32Array(256); for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 128) { lum += px[i] * .3 + px[i + 1] * .6 + px[i + 2] * .1; hist[Math.max(px[i], px[i + 1])]++; n++; } if (n < 1500) { px = null; continue; } let top = 255; for (let c = 0; top > 1 && (c += hist[top]) < n * .06;) top--; k = clamp(Math.min(52 / Math.max(2, lum / n), 215 / top), .5, 5); break; }
  if (!px) return null;
  const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; const g = cv.getContext('2d'), im = g.createImageData(PW, PH); for (let y2 = 0; y2 < PH; y2++) for (let x = 0; x < PW; x++) { const a = (y2 * PW + x) * 4, b = ((PH - 1 - y2) * PW + x) * 4; for (let j = 0; j < 3; j++) im.data[b + j] = 255 * Math.pow(Math.min(1, px[a + j] / 255 * k), 1 / 2.2); im.data[b + 3] = px[a + 3]; }
  g.putImageData(im, 0, 0); return cv.toDataURL('image/webp', .82);
}
const key = id => 'almira.face.5.' + id;
async function keep(id) { if (get(key(id)) || !G.bodyOf(id)) return; for (let i = 0; i < 24 && !G.bodyOf(id).motion && G.bodyOf(id).kind === 'humanoid'; i++) await new Promise(ok => setTimeout(ok, 250)); await new Promise(ok => setTimeout(ok, 500));   // once it stands properly
  const url = await portrait(G.bodyOf(id)).catch(() => null); if (url) { put(key(id), url); faces(); } }

/* ---------- the page ---------- */
function build() {
  el = document.createElement('div'); el.id = 'lawaspick'; el.innerHTML = `<div class="head"><small>Lawas · your body in the garden</small><h3>Kinsa ang molakaw sa hardin?</h3><p>Who walks in the garden?</p></div>
    <button class="step prev" aria-label="previous">‹</button><button class="step next" aria-label="next">›</button><div class="who"><b></b><span></span></div>
    <div class="row" role="listbox"></div><div class="foot"><button class="go">Molakaw <small>walk</small></button><button class="mg"></button></div>`;
  document.body.appendChild(el); $('.go').onclick = close; $('.row').addEventListener('wheel', e => { if (!e.deltaX && $('.row').scrollWidth > $('.row').clientWidth) $('.row').scrollLeft += e.deltaY; }, { passive: true }); $('.mg').onclick = () => location.assign('/api/mangos/login'); $('.prev').onclick = () => go(-1); $('.next').onclick = () => go(1);
  let x0 = null; el.addEventListener('pointerdown', e => { if (!e.target.closest('button,.row')) { x0 = e.clientX; el.setPointerCapture(e.pointerId); } }); el.addEventListener('pointermove', e => { if (x0 !== null) { turn += (e.clientX - x0) * .011; spin = 0; x0 = e.clientX; } }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { x0 = null; });
}
// the row of portraits: made once per list, then only brought up to date, so it stays where you scrolled it
function cards() {
  const row = $('.row'); row.textContent = '';
  for (const b of list) { const bt = document.createElement('button'), i = document.createElement('i'), t = document.createElement('b'); bt.className = 'card'; bt.dataset.id = b.id; bt.title = b.name; bt.setAttribute('role', 'option'); i.textContent = (b.name || '?').trim()[0].toUpperCase(); t.textContent = b.name; bt.append(i, t); bt.onclick = () => choose(b.id); row.append(bt); }
}
function faces(move) {
  for (const bt of $('.row').children) { const id = bt.dataset.id, on = id === cur, pic = get(key(id)), was = bt.firstChild; if (pic && was.tagName !== 'IMG') { const i = new Image(); i.alt = ''; i.src = pic; was.replaceWith(i); }
    bt.classList.toggle('now', on); bt.classList.toggle('bad', !!note[id]); bt.setAttribute('aria-selected', on); if (on && move) bt.scrollIntoView({ block: 'nearest', inline: 'center', behavior: move === 'jump' ? 'auto' : 'smooth' }); }
  const me = list.find(b => b.id === cur) || list[0], body = G.bodyOf(cur); $('.who b').textContent = me ? me.name : 'Ikaw';
  $('.who span').textContent = note[cur] || (A.bodyId !== cur ? 'nagpangandam … getting ready' : cur === 'ikaw' ? "Lola Almira's granddaughter" : (me && me.twin ? 'your digital twin: ' : '') + (body && body.kind === 'humanoid' ? (body.made ? 'came as a statue; the garden gave it a skeleton, so it walks, runs and crouches' : 'walks, runs, sits and waves') : body && body.kind === 'creature' ? 'moves on its own legs, wings or back' : 'floats, leans and hops'));
  $('.prev').hidden = $('.next').hidden = list.length < 2; el.classList.toggle('waiting', A.bodyId !== cur && !note[cur]);
}
G.onBodyLoad = (id, got, total) => { if (open && id === cur && A.bodyId !== cur) $('.who span').textContent = 'nagpangandam … getting ready · ' + (total ? Math.min(99, Math.round(got / total * 100)) + '%' : (got / 1e6).toFixed(1) + ' MB'); };
// you can go on to another one while this one is still on its way: the last one you chose takes the stage
function choose(id) { if (id === cur && !note[id]) return; const me = ++pick, b = list.find(q => q.id === id); if (!b) return; cur = id; delete note[id]; faces(true);
  G.setBody(id, { quiet: true }).then(() => { if (me !== pick) return; if (A.bodyFailed) note[id] = b.name + ' could not be opened. Tap it to try again, or choose another (Ikaw stands in)'; if (!open) return; faces(); if (!note[id]) { turn = -.5; spin = 0; wave = .3; setTimeout(() => keep(id), 1800); } }, e => { if (me === pick) { note[id] = b.name + ' could not be opened'; if (open) faces(); console.warn('[wardrobe]', e && e.message); } }); }
const go = d => { if (list.length > 1) choose(list[(Math.max(0, list.findIndex(b => b.id === cur)) + d + list.length) % list.length].id); };

/* ---------- the stage ---------- */
G.systems.add('wardrobeBody', (t, dt) => { if (open) A.step(dt, { fwd: 0, strafe: 0, wave: wave > 0, yaw: A.yaw, pitch: 0 }, t); wave = Math.max(0, wave - dt); }, { order: 5 });   // she stands, breathes and waves
G.systems.add('wardrobe', (t, dt) => { if (!open) return; const y = A.stageYaw + (turn += spin * dt), tall = innerHeight > innerWidth, d = tall ? 5.2 : innerHeight < 480 ? 4.5 : 5.3, h = 1.62 * (G.CONFIG.avatar.scale || 1);
  camera.minZ = .05; camera.fov = tall ? .8 : .66; camera.position.set(A.x + Math.sin(y) * d, Math.max(A.y + h * .55, G.hFn(A.x + Math.sin(y) * d, A.z + Math.cos(y) * d) + .3), A.z + Math.cos(y) * d); camera.setTarget(new V3(A.x, A.y + h * (tall ? .3 : innerHeight < 480 ? .42 : .33), A.z)); }, { order: 997 });
// from which side is nothing growing between you and them?
function clearest() { let best = A.yaw, bs = -1; for (let i = 0; i < 24; i++) { const y = A.yaw + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .262, sx = Math.sin(y), sz = Math.cos(y); let free = 1.6; for (const o of [...(G.plants || []).map(p => [p.x, p.z, p.r || .5]), ...G.obstacles.map(q => [q.x, q.z, q.r || 2])]) { const dx = o[0] - A.x, dz = o[1] - A.z, along = dx * sx + dz * sz; if (along < .2 || along > 5.4) continue; free = Math.min(free, Math.abs(dx * sz - dz * sx) - o[2]); } if (free > bs + .15) { bs = free; best = y; } } return best; }
function show(bodies, o = {}) {
  if (open) return; list = bodies && bodies.length ? bodies : [{ id: 'ikaw', name: 'Ikaw' }]; login = o.login; if (!el) build(); $('.mg').hidden = !login; $('.mg').innerHTML = login === 'again' ? 'Bag-oha <small>refresh from MANGOs</small>' : 'Log in with MANGOs <small>to walk as your own avatar</small>'; open = true; note = {}; pick++; G.hud.closeMenu(); if (document.activeElement) document.activeElement.blur(); for (const k in P.keys) P.keys[k] = false;
  const now = A.bodyWanted || A.bodyId || 'ikaw'; cur = now === 'mangos' || now === 'mangos:default' ? (list.find(b => b.def) || list[1] || list[0]).id : list.some(b => b.id === now) ? now : 'ikaw';   // 'mangos': how the default avatar was saved before Dec 22
  was = { mode: P.mode, active: A.active, view: A.view, fov: camera.fov, minZ: camera.minZ, cam: camera.position.clone(), rot: camera.rotation.clone(), yaw: A.yaw }; if (!A.active) A.enter(-24, 1.5, -1.9); A.setView('third'); P.mode = 'static'; A.stageYaw = clearest(); A.yaw = A.stageYaw - .25; turn = 0; spin = 0;
  document.body.classList.add('wardrobe'); requestAnimationFrame(() => el.classList.add('on')); cards(); faces('jump'); if (A.bodyWanted) { const w = setInterval(() => { if (!A.bodyWanted || !open) { clearInterval(w); if (open) faces(); } }, 300); } setTimeout(() => keep(A.bodyId || 'ikaw'), 1200);
  // the others have their portraits taken quietly, one after the other (not on a phone: each is a big download)
  if (!G.QL.low) (async () => { await new Promise(ok => setTimeout(ok, 2500)); for (const b of list.slice(0, 7)) { while (open && A.bodyWanted) await new Promise(ok => setTimeout(ok, 400)); if (!open) return; if (get(key(b.id)) || note[b.id]) continue; try { await G.loadBody(b.id); await keep(b.id); } catch (e) { console.warn('[wardrobe] no portrait of ' + b.name + ':', e && e.message); } } })(); }
function close() { if (!open) return; open = false; el.classList.remove('on'); document.body.classList.remove('wardrobe'); P.mode = was.mode; A.yaw = was.yaw; if (document.activeElement) document.activeElement.blur(); camera.fov = was.fov; camera.minZ = was.minZ; if (!was.active) { A.exit(); camera.position.copyFrom(was.cam); camera.rotation.copyFrom(was.rot); } A.setView(was.view); if (!A.bodyWanted) put('almira.body', A.bodyFailed ? 'ikaw' : A.bodyId || 'ikaw'); if (window.AlmiraCloud) window.AlmiraCloud.push(); }
addEventListener('keydown', e => { if (!open) return; const k = e.code; if (k === 'ArrowLeft') go(-1); else if (k === 'ArrowRight') go(1); else if (k === 'Enter' || k === 'Escape' || k === 'Space') close(); e.preventDefault(); e.stopImmediatePropagation(); }, true);
G.wardrobe = { open: show, close, isOpen: () => open, portrait };
})();
