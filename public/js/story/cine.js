/* =====================================================================
   story/cine.js - the story's camera director (on by default; ?story=0 turns the story off)
   Short cinematic shots that ease the camera off Ikaw's shoulder and back again (never a cut, never linear),
   letterbox bars while a shot runs, a time of day that SWEEPS between chapters instead of snapping, and a
   world-to-screen helper for the waypoint. Walking is paused during a shot (P.mode 'static') and handed back
   with an eased return to the third-person camera, so the player never notices the seam.
     G.cine.shot(pos, look, { dur, hold, bars, cb })   ease to pos looking at look, hold (seconds, or Infinity), then return
     G.cine.lolaShot({ hold })                          frame Lola from Ikaw's shoulder while she speaks
     G.cine.flowerShot(pos, { hold })                   a push-in on a flower
     G.cine.houseShot({ hold })                         from the balcony, down the stairs and over the garden
     G.cine.release() / G.cine.busy()                   end the hold early / is a shot running
     G.cine.timeTo(u, dur, cb)                          sweep the time of day forward to u over dur seconds
     G.cine.project(v3) -> { x, y, z, w, h }            screen position (z < 0 or > 1 = off screen)
   ===================================================================== */
(() => {
const { V3, scene, canvas, camera, hFn, clamp } = G, P = G.player, E = G.ease;
const C = G.cine = { active: false, prevMode: 'walk' };
let shot = null, tw = null;
const fwdLook = () => camera.position.add(camera.getForwardRay().direction.scale(4));
function thirdCam() {                                                  // where the follow camera would be right now (avatar/ikaw.js:placeCamera)
  const A = G.avatar, T = G.CONFIG.avatar.third, p = clamp(P.pitch, -.55, 1.0), yaw = P.yaw, tx = A.x, ty = A.y + 1.45, tz = A.z;
  const x = tx - Math.sin(yaw) * Math.cos(p) * T.dist, z = tz - Math.cos(yaw) * Math.cos(p) * T.dist, y = Math.max(ty + Math.sin(p) * T.dist + T.height, hFn(x, z) + .35);
  return { pos: new V3(x, y, z), look: new V3(tx, ty, tz) };
}
C.busy = () => !!shot;
// a cut (a shot with no travel) is never a jump: the screen dips to dark, the camera moves unseen, then the picture fades back
const dip = document.createElement('div'); dip.style.cssText = 'position:fixed;inset:0;background:#0a0705;opacity:0;pointer-events:none;z-index:29;transition:opacity .38s ease'; document.body.appendChild(dip);
C.dip = (mid, inMs = 1100) => { dip.style.transition = 'opacity .7s ease'; dip.style.opacity = 1; setTimeout(() => { mid(); dip.style.transition = 'opacity ' + inMs / 1000 + 's ease'; setTimeout(() => { dip.style.opacity = 0; }, 200); }, 750); };   // slow: out .7 s, a beat of dark, back in 1.1 s
C._shot = (pos, look, o = {}) => {
  if (!shot) { C.prevMode = P.mode === 'static' ? 'walk' : P.mode; C.active = true; const A = G.avatar; C.prevView = A && A.active ? A.view : null; if (C.prevView === 'first') A.setView('third'); }   // in a shot the camera is outside her: show her head
  shot = { from: camera.position.clone(), to: pos.clone(), look0: fwdLook(), look1: look.clone(), dur: o.dur ?? 1.6, hold: o.hold ?? 3, k: 0, phase: 'in', cb: o.cb || null, bars: o.bars !== false };
  P.mode = 'static'; if (document.pointerLockElement) document.exitPointerLock(); document.body.classList.toggle('cine', shot.bars);
  return shot;
};
C.shot = (pos, look, o = {}) => {                                         // shots that travel ease; cuts dip to dark (unless the screen is already dark, or o.hard)
  if ((o.dur ?? 1.6) < .05 && !o.hard && !C.dark) { C.dip(() => C._shot(pos, look, o)); return shot; }
  return C._shot(pos, look, o);
};

C.release = () => {                                                      // ease back to the follow camera, then hand the controls back
  if (!shot || shot.phase === 'out') return; const tc = thirdCam();
  shot.phase = 'out'; shot.k = 0; shot.from = camera.position.clone(); shot.look0 = fwdLook(); shot.to = tc.pos; shot.look1 = tc.look; shot.dur = Math.max(.9, shot.dur * .8);
};
C.end = () => { const cb = shot && shot.cb; shot = null; C.active = false; P.mode = C.prevMode; if (C.prevView === 'first' && G.avatar && G.avatar.active) G.avatar.setView('first'); C.prevView = null; document.body.classList.remove('cine'); camera.rotation.set(P.pitch, P.yaw, 0); if (cb) cb(); };
const _p = new V3(), _l = new V3();
const STILL = { fwd: 0, strafe: 0, run: false, jump: false, sit: false, crouch: false, wave: false, yaw: 0, pitch: 0 };
G.systems.add('cine', (t, dt) => {
  { const A = G.avatar; if (shot && A && A.active && P.mode === 'static') { const to = G.ikaw && G.ikaw.stepTo; STILL.fwd = to ? .75 : 0; STILL.yaw = to ? to.yaw : P.yaw; STILL.pitch = P.pitch;   /* except the last steps up to a flower */
    A.step(dt, STILL, t); } }   // during a shot she still lives: placed, seated, breathing (the walk code does not run in a shot)
  if (tw) {                                                              // the day moves on: a sweep, eased, always forward around the clock
    tw.k += dt / tw.dur; const k = Math.min(1, tw.k), u = (tw.u0 + (tw.u1 - tw.u0) * E.inOutSine(k)) % 1;
    G.hud.setTime(u); if (k >= 1) { const cb = tw.cb; tw = null; if (cb) cb(); }
  }
  if (!shot) return;
  if (shot.phase === 'hold') { shot.k += dt; if (shot.k >= shot.hold) C.release(); camera.setTarget(shot.look1); return; }
  shot.k += dt / shot.dur; const k = E.inOutSine(Math.min(1, shot.k));
  V3.LerpToRef(shot.from, shot.to, k, _p); V3.LerpToRef(shot.look0, shot.look1, E.inOutQuad(Math.min(1, shot.k * 1.15)), _l);     // the look settles a touch before the dolly
  _p.y = Math.max(_p.y, hFn(_p.x, _p.z) + .3); camera.position.copyFrom(_p); camera.setTarget(_l);
  if (shot.k >= 1) { if (shot.phase === 'in') { shot.phase = 'hold'; shot.k = 0; } else C.end(); }
}, { order: 91 });

/* ---------- named shots ---------- */
const ikawHead = () => { const A = G.avatar; return A && A.active ? new V3(A.x, A.y + 1.5, A.z) : camera.position.clone(); };
C.lolaShot = (o = {}) => { const L = G.lola; if (!L) return null; L.head.computeWorldMatrix(true); return C.personShot(L.head.getAbsolutePosition().add(new V3(0, .08, 0)), o); };
C.personShot = (lh, o = {}) => {                                        // over Ikaw's shoulder, the speaker's face in the frame
  const ih = ikawHead();
  const d = ih.subtract(lh); d.y = 0; const len = d.length() || 1; d.scaleInPlace(1 / len); const side = new V3(d.z, 0, -d.x);
  const pos = lh.add(d.scale(Math.min(1.9, Math.max(1.3, len - .3)))).add(side.scale(.5)); pos.y = lh.y + .22;
  return C.shot(pos, lh, { dur: o.dur ?? 1.5, hold: o.hold ?? 4, cb: o.cb });
};
C.pickShot = (pos, o = {}) => {                                          // Ikaw and the flower from the side: the step, the hand, the flower brought up to look at, all in one calm shot
  const A = G.avatar, d = new V3(pos.x - A.x, 0, pos.z - A.z); if (d.length() < .05) d.set(Math.sin(A.yaw), 0, Math.cos(A.yaw)); d.normalize(); const side = new V3(d.z, 0, -d.x), c = camera.position, s = (c.x - pos.x) * side.x + (c.z - pos.z) * side.z < 0 ? -1 : 1;
  const mid = new V3(pos.x - d.x * .42, A.y + 1.12, pos.z - d.z * .42), p = mid.add(side.scale(1.75 * s)).add(d.scale(.55)); p.y = A.y + 1.42; return C.shot(p, mid, { dur: o.dur ?? 1.5, hold: o.hold ?? 3, cb: o.cb }); };
C.flowerShot = (pos, o = {}) => {                                        // a slow push-in on the flower, from the side you came from
  if (G.avatar && G.avatar.active && Math.hypot(pos.x - G.avatar.x, pos.z - G.avatar.z) < 3.4 && pos.y - G.avatar.y < 2.2) return C.pickShot(pos, o);   // Ikaw is standing there: never through their head
  const d = camera.position.subtract(pos); d.y = 0; const len = d.length() || 1; d.scaleInPlace(1 / len);
  const side = new V3(d.z, 0, -d.x), p = pos.add(d.scale(1.25)).add(side.scale(.35)); p.y = pos.y + .45;
  return C.shot(p, pos, { dur: o.dur ?? 1.3, hold: o.hold ?? 2.2, cb: o.cb });
};
C.handShot = (o = {}) => {                                               // close on the flower in her right hand, from in front of her
  const A = G.avatar, IK = G.ikaw; if (!A || !IK || !IK.handPos) return null; const h = IK.handPos().add(new V3(0, .1, 0)), f = new V3(Math.sin(A.yaw), 0, Math.cos(A.yaw)), r = new V3(Math.cos(A.yaw), 0, -Math.sin(A.yaw));
  const pos = h.add(f.scale(.6)).add(r.scale(.18)).add(new V3(0, .06, 0)); return C.shot(pos, h, { dur: o.dur ?? 1.0, hold: o.hold ?? 2.4, cb: o.cb });
};
C.houseShot = (o = {}) => {                                              // from the balcony rail, looking down the steps and over the garden
  const H = G.houseLocalToWorld, p = H(-2.2, 4.4, -5.9), look = H(-2.2, 1.2, -13); look.y = hFn(look.x, look.z) + .6;
  return C.shot(p, look, { dur: o.dur ?? .01, hold: o.hold ?? 3.2, cb: o.cb });
};
C.timeTo = (u, dur = 7, cb) => { tw = { u0: G.timeU, u1: u <= G.timeU + .01 ? u + 1 : u, dur, k: 0, cb }; };
C.timeBusy = () => !!tw;
C.project = v => { const w = canvas.clientWidth, h = canvas.clientHeight, s = V3.Project(v, G.M4.Identity(), scene.getTransformMatrix(), camera.viewport.toGlobal(w, h)); return { x: s.x, y: s.y, z: s.z, w, h }; };
// while a shot runs, keys that would move the camera or re-enter walking are swallowed (capture phase: before avatar/controls.js sees them)
addEventListener('keydown', e => { if (C.active && ['Tab', 'KeyF', 'KeyT', 'KeyR', 'KeyL', 'Space'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
})();
