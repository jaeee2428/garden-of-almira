/* =====================================================================
   story/ikaw-story.js - what Ikaw carries and how Ikaw acts in the story (on by default; ?story=0 turns the story off)
   Layered on top of avatar/ikaw.js (and the glTF body in avatar/body.js) without changing them:
     props : a woven bayong on their left arm (swings as Ikaw walks), a pencil behind their ear, Lola's journal in both
             hands while Ikaw reads (J), the flower Ikaw picked in their right hand, a lamparilla in the brownout
     poses : reading (arms come up, head tips down), looking at Lola / the flower Ikaw is near (head leads, eased),
             a nod and a hand lift while Ikaw speaks, an "examine" when Ikaw picks a flower (the model's Interact clip,
             or a crouch on the hand-built body)
   Props are placed each frame from the real elbow and wrist positions of whichever body is active, so they ride
   the animation instead of guessing bone axes. All motion is on springs / pendulums (engine/physics.js).
     G.ikaw.carry(flowerId | null)   G.ikaw.lamp(on)   G.ikaw.examine(pos)   G.ikaw.look(v3 | null)
     G.ikaw.reading(on)              G.ikaw.hasBook(on)
   ===================================================================== */
(() => {
const { B, V3, MB, rgb, shade, mixA, scene, clamp, hFn } = G, A = G.avatar, PH = G.physics, E = G.ease, P = G.player;
if (!A) return;
const part = (name, draw, mat) => { G.LODV = 0; const mb = new MB(); draw(mb); const m = mb.build('ik_' + name, mat || G.vc); m.isPickable = false; m.alwaysSelectAsActiveMesh = true; G.cast(m); m.setEnabled(false); return m; };
const col = c => () => c;
/* ---------- the props ---------- */
// a box from (x0,y0,z0) to (x1,y1,z1), six faces, coloured by cf(face, u, v)
const box6 = (mb, x0, y0, z0, x1, y1, z1, cf, n = 1) => { const F = [[[x0, y0, z1], [x1, y0, z1], [x0, y1, z1]], [[x1, y0, z0], [x0, y0, z0], [x1, y1, z0]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z0]], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z1]], [[x0, y1, z1], [x1, y1, z1], [x0, y1, z0]], [[x0, y0, z0], [x1, y0, z0], [x0, y0, z1]]];
  F.forEach(([o, p, q], f) => mb.grid(n, n, (u, v) => [o[0] + (p[0] - o[0]) * u + (q[0] - o[0]) * v, o[1] + (p[1] - o[1]) * u + (q[1] - o[1]) * v, o[2] + (p[2] - o[2]) * u + (q[2] - o[2]) * v], (u, v) => cf(f, u, v))); };
/* the bayong: a buri market bag the way they are sold in Cebu: a soft box, wider at the mouth than at the flat base, twill-woven
   strips of natural buri with two dyed bands (magenta and green), a rattan-wrapped rim, two twisted abaca handles over their forearm.
   Origin = where the handles rest on the arm; the bag hangs below it. */
const BUR = rgb('#d9c08a'), BUR2 = rgb('#bf9f62'), MAG = rgb('#a8325e'), GRN = rgb('#3f7a4a'), RIM = rgb('#8a6234'), ABA = rgb('#c9ad74');
const sqr = (c, n) => Math.sign(c) * Math.pow(Math.abs(c), 2 / n);                           // superellipse: a box with soft corners
const twill = (u, v, W, H) => { const a = Math.floor(u * W), b = Math.floor(v * H), on = ((a + b) >> 1) % 2, band = v > .52 && v < .62 ? MAG : v > .66 && v < .71 ? GRN : null;
  const base = band ? (on ? band : shade(band, .8)) : (on ? BUR : BUR2); return shade(base, .9 + .1 * (((a * 7 + b * 13) % 5) / 4)); };
const BAG = { top: -.13, bot: -.43, hw0: .15, hw1: .19, hd0: .055, hd1: .07 };
const bayong = part('bayong', mb => {
  const sec = v => ({ y: BAG.bot + (BAG.top - BAG.bot) * v, hw: BAG.hw0 + (BAG.hw1 - BAG.hw0) * v, hd: BAG.hd0 + (BAG.hd1 - BAG.hd0) * v });
  mb.grid(56, 20, (u, v) => { const S = sec(v), a = u * 6.283, bulge = 1 + .05 * Math.sin(Math.PI * v); return [sqr(Math.cos(a), 5) * S.hw * bulge, S.y + .004 * Math.sin(u * 56 * 3.14), sqr(Math.sin(a), 5) * S.hd * bulge]; }, (u, v) => twill(u, v, 64, 22));   // the walls
  mb.grid(56, 3, (u, v) => { const S = sec(0), a = u * 6.283, k = 1 - v; return [sqr(Math.cos(a), 5) * S.hw * k, BAG.bot, sqr(Math.sin(a), 5) * S.hd * k]; }, (u, v) => shade(BUR2, .85));   // flat base
  mb.grid(56, 3, (u, v) => { const S = sec(1), a = u * 6.283, k = 1 - v * .12; return [sqr(Math.cos(a), 5) * S.hw * k, BAG.top - v * .05, sqr(Math.sin(a), 5) * S.hd * k]; }, (u, v) => shade(BUR2, .62));   // inside of the mouth (shadowed)
  const rim = []; for (let k = 0; k <= 48; k++) { const a = k / 48 * 6.283, S = sec(1); rim.push(new V3(sqr(Math.cos(a), 5) * S.hw * 1.01, BAG.top, sqr(Math.sin(a), 5) * S.hd * 1.01)); }
  mb.tube(rim, .009, 6, (t, w) => shade(RIM, .85 + .2 * Math.max(0, Math.sin(t * 48 * 6.283))), null, false);    // rattan-wrapped rim
  for (const sz of [-1, 1]) { const pts = []; for (let k = 0; k <= 14; k++) { const t = k / 14; pts.push(new V3(-.1 + .2 * t, BAG.top + Math.sin(Math.PI * t) * .13, sz * .045 * (1 - .7 * Math.sin(Math.PI * t)))); }
    mb.tube(pts, .0075, 6, (t, w) => shade(ABA, .8 + .25 * Math.max(0, Math.sin(t * 60 + w * 6.283))), null, true); }                // twisted abaca handles meeting over the arm
  for (let k = 0; k < 4; k++) { const x = -.09 + k * .06, z = .0 + (k % 2) * .02; G.geo.leaf(mb, .08, .02, G.basis(new V3(.15 * (k - 1.5), 1, .1).normalize(), V3.Up(), new V3(x, BAG.top - .02, z), 0), rgb('#2e5a22'), rgb('#5c9a3a'), { nu: 4, nv: 2, fold: .3, curl: .1, base: .5, sharp: .5 }); }   // leaves of what Ikaw has gathered, showing over the rim
  for (let k = 0; k < 5; k++) { const a = k * 1.3 + .4; mb.ellipsoid(Math.cos(a) * .08, BAG.top + .015, Math.sin(a) * .035, .016, .012, .016, 7, 5, col(rgb('#f6f1e2'))); }   // sampaguita heads
});
const pencil = part('pencil', mb => { mb.tube([new V3(0, 0, -.06), new V3(0, 0, .06)], .0045, 6, col(rgb('#e8b83a'))); mb.tube([new V3(0, 0, .06), new V3(0, 0, .075)], [.0045, .001], 6, col(rgb('#d8c8a0'))); mb.tube([new V3(0, 0, -.06), new V3(0, 0, -.068)], .0045, 6, col(rgb('#e07a86'))); });
/* Lola's journal, once Lola has handed it over: a hand-bound field notebook. Two brown leather boards a little larger than the page block,
   a rounded spine with raised bands, cream pages whose edges show the lines of the sheets, a pressed gumamela pasted on the cover inside a
   stitched border, a red ribbon marker hanging out. Local: x across (spine at -x), y thickness, z height. */
const LEA = rgb('#5e3c22'), LEA2 = rgb('#7a5132'), PAGE = rgb('#efe4c8');
const book = part('journal', mb => {
  const W = .075, D = .105, T = .016, bt = .0035, lea = (f, u, v) => shade(mixA(LEA, LEA2, .5 + .5 * Math.sin(u * 23 + v * 31) * Math.sin(u * 7 - v * 5)), .92 + .1 * v);
  box6(mb, -W, T - bt, -D, W + .004, T, D, lea); box6(mb, -W, -T, -D, W + .004, -T + bt, D, lea);                            // front and back boards
  box6(mb, -W + .004, -T + bt, -D + .004, W, T - bt, D - .004, (f, u, v) => f === 3 || f === 0 || f === 1 ? shade(PAGE, (f === 3 ? (Math.floor(v * 40) % 2 ? .93 : 1) : (Math.floor(u * 40) % 2 ? .93 : 1))) : PAGE, 2);   // page block; its edges show the leaves
  mb.grid(10, 8, (u, v) => { const a = Math.PI * (.5 + u), r = T; return [-W + Math.cos(a) * .008, Math.sin(a) * r * -1 + 0, -D + 2 * D * v]; }, (u, v) => shade(LEA, Math.floor(v * 5) % 2 && (v * 5) % 1 < .12 ? .7 : .95));   // rounded spine with raised bands
  for (const s of [-1, 1]) { const ring = [[-W + .012, -D + .012], [W - .008, -D + .012], [W - .008, D - .012], [-W + .012, D - .012], [-W + .012, -D + .012]].map(([x, z]) => new V3(x, T + .0005, z)); if (s > 0) for (let k = 0; k < 4; k++) mb.tube([ring[k], ring[k + 1]], .0009, 3, col(rgb('#d8c49a'))); }   // stitched border on the cover
  const fc = rgb('#c8343a'); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; mb.grid(3, 3, (u, v) => { const r = .004 + .022 * v, w = (u - .5) * .9 * (1 - v * .3); return [Math.cos(a + w) * r + .01, T + .0012, Math.sin(a + w) * r + .02]; }, (u, v) => shade(fc, .82 + .25 * v)); }   // the pressed gumamela
  mb.tube([new V3(.01, T + .0014, .02), new V3(.016, T + .0014, -.03), new V3(.02, T + .0014, -.06)], .0012, 3, col(rgb('#4f6e2e')));       // its stem
  mb.ellipsoid(.01, T + .0016, .02, .004, .001, .004, 6, 4, col(rgb('#f0c84a')));
  mb.tube([new V3(-.02, T - .006, -D + .01), new V3(-.022, 0, -D - .015), new V3(-.016, -.004, -D - .045)], .0022, 4, col(rgb('#a8372f')), null, false);   // the ribbon hanging out of the bottom
});
book.setEnabled(false);
const lamp = part('lamparilla', mb => {                                    // a tin kerosene lamp: base, glass, a wire bail from the wrist
  mb.grid(14, 3, (u, v) => { const a = u * 6.283, r = .028 + .012 * v; return [Math.cos(a) * r, -.3 + v * .05, Math.sin(a) * r]; }, col(rgb('#8c8a80')));
  mb.grid(14, 2, (u, v) => { const a = u * 6.283, r = .04 * (1 - v); return [Math.cos(a) * r, -.3, Math.sin(a) * r]; }, col(rgb('#6c6a60')));
  mb.grid(14, 6, (u, v) => { const a = u * 6.283, r = .022 + .01 * Math.sin(v * 3.14); return [Math.cos(a) * r, -.25 + v * .11, Math.sin(a) * r]; }, (u, v) => mixA(rgb('#fff1c8'), rgb('#ffd27a'), v));   // the glass
  mb.tube([new V3(-.03, -.25, 0), new V3(-.045, -.1, 0), new V3(0, 0, 0), new V3(.045, -.1, 0), new V3(.03, -.25, 0)], .003, 4, col(rgb('#7a7870')));
});
const flame = B.MeshBuilder.CreateSphere('ik_flame', { diameter: 1, segments: 6 }, scene); flame.scaling.set(.016, .042, .016); flame.material = G.mat('ik_flameM', { noLight: true, emissive: new B.Color3(1.7, 1.05, .35) }); flame.parent = lamp; flame.position.set(0, -.2, 0); flame.isPickable = false;
{ const gm = G.mat('ik_glassM', { noLight: true, emissive: new B.Color3(.9, .62, .25), alpha: .55 }); const g2 = B.MeshBuilder.CreateCylinder('ik_glow', { height: .11, diameterTop: .05, diameterBottom: .06, tessellation: 10 }, scene); g2.material = gm; g2.parent = lamp; g2.position.set(0, -.195, 0); g2.isPickable = false; }   // the lit glass itself glows
let lampLight = null, lampOrb = null;                                      // made only when the lamp is first lit: a new light makes every material recompile (slow), so not at boot
const lightLamp = () => { if (lampLight) return lampLight; lampLight = new B.PointLight('ik_lampLight', new V3(0, -.18, 0), scene); lampLight.parent = lamp; lampLight.diffuse = new B.Color3(1, .68, .32); lampLight.specular = B.Color3.Black(); lampLight.range = 10; lampLight.intensity = 0;
  if (G.addOrb) { G.addOrb(new V3(0, -1, 0), 1.3, 0, 0, true); lampOrb = G.orbs[G.orbs.length - 1]; } return lampLight; };
const flowers = {};                                                        // the flower Ikaw carries: that species' own flower head(s) from the garden models, on a short stem with leaves
const g = G.geo, HEADS = {
  sampaguita: (mb, M, r) => g.sampaguitaFlower(mb, M, r),
  gumamela: (mb, M, r) => g.gumamelaFlower(mb, M, { eye: '#6a0a18', body: '#d4202c', edge: '#ef4a3c' }, r),
  kalachuchi: (mb, M, r) => g.kalachuchiFlower(mb, M, { throat: '#f2c94a', body: '#fbf3e6', edge: '#f6d6dc' }, r),
  santan: (mb, M, r) => g.santanHead(mb, M, '#e8452c', r, 22),
  dama: (mb, M, r) => g.damaFlower(mb, M, r),
  bogambilya: (mb, M, r) => g.bougainBract(mb, M, { base: '#e9c2d4', body: '#c2246e', edge: '#d93a86' }, r),
  rosas: (mb, M, r) => g.roseFlower && g.roseFlower(mb, M, { base: '#7a0c18', body: '#c41a2a', edge: '#e23a44' }, r),
  adelfa: (mb, M, r) => g.adelfaFlower && g.adelfaFlower(mb, M, ['#f6d0de', '#e87aa6', '#f4b6cc'], r),
  pukingan: (mb, M, r) => g.pukinganFlower && g.pukinganFlower(mb, M, r),
  tsampaka: (mb, M, r) => g.tsampakaFlower && g.tsampakaFlower(mb, M, r, .4),
  rosal: (mb, M, r) => g.rosalFlower && g.rosalFlower(mb, M, r, .15),
};
const CLUSTER = { sampaguita: 3, kalachuchi: 3, dama: 6, bogambilya: 3, adelfa: 3, tsampaka: 2 };
function sprig(id) {
  if (flowers[id]) return flowers[id]; const I = G.INFO[id] || {}, c = rgb(I.color || '#ffffff'), r = G.rng(id.length * 7 + 3), head = HEADS[id];
  return flowers[id] = part('sprig_' + id, mb => {
    mb.tube([new V3(0, 0, 0), new V3(.008, .1, .004), new V3(0, .2, 0)], [.0045, .003], 6, col(rgb('#4f7a2e')));
    for (const [a, h] of [[0, .07], [2.6, .11], [4.4, .15]]) G.geo.leaf(mb, .07, .03, G.basis(new V3(Math.cos(a), .4, Math.sin(a)).normalize(), V3.Up(), new V3(0, h, 0), 0), rgb('#2e5a22'), rgb('#5c9a3a'), { nu: 5, nv: 2, fold: .25, curl: .1, base: .5, sharp: .5, rib: rgb('#7ab04a') });
    const n = head ? (CLUSTER[id] || 1) : 1;
    for (let k = 0; k < n; k++) { const a = k / n * 6.283 + .4, off = n > 1 ? .022 : 0, dir = new V3(Math.cos(a) * (n > 1 ? .35 : .05), 1, Math.sin(a) * (n > 1 ? .35 : .05)).normalize(), pos = new V3(Math.cos(a) * off, .2 + (n > 1 ? .01 * (k % 2) : 0), Math.sin(a) * off);
      if (head) head(mb, G.geo.pm(dir, V3.Up(), pos, r() * 6, 1.25), r);
      else for (let q = 0; q < 2; q++) for (let p2 = 0; p2 < 6; p2++) { const aa = p2 / 6 * 6.283 + q * .5, d = new V3(Math.cos(aa) * (.6 - q * .25), .75 + q * .2, Math.sin(aa) * (.6 - q * .25)).normalize(); G.geo.petal(mb, .04 - q * .01, .024, G.basis(d, V3.Up(), pos.add(d.scale(.004)), 0), [shade(c, .8), c, shade(c, 1.15)], { nu: 5, nv: 4, cup: .45, curl: .15, pw: .5, sh: .5, throat: .25, veins: .4 }); }
    }
    if (!head) mb.ellipsoid(0, .205, 0, .009, .008, .009, 6, 5, col(rgb('#f2d060')));
  });
}
/* ---------- where their hands are (works for both bodies) ---------- */
const _e = new V3(), _w = new V3(), hands = { L: { e: new V3(), w: new V3() }, R: { e: new V3(), w: new V3() }, head: new V3(), neck: new V3(), ok: false };
function locate() {
  const b = A.glb && A.glbBone;
  if (b && b['Wrist.L'] && b['LowerArm.L'] && b['Head']) {
    for (const s of ['L', 'R']) { hands[s].e.copyFrom(b['LowerArm.' + s].getAbsolutePosition()); hands[s].w.copyFrom(b['Wrist.' + s].getAbsolutePosition()); }
    hands.head.copyFrom(b['Head'].getAbsolutePosition()); hands.neck.copyFrom((b['Neck'] || b['Head']).getAbsolutePosition()); hands.ok = true; return;
  }
  const N = A.nodes; if (!N) { hands.ok = false; return; }
  for (const [s, arm] of [['L', N.armL], ['R', N.armR]]) { arm.el.computeWorldMatrix(true); hands[s].e.copyFrom(arm.el.getAbsolutePosition()); V3.TransformCoordinatesFromFloatsToRef(0, -.25, .004, arm.el.getWorldMatrix(), hands[s].w); }
  N.head.computeWorldMatrix(true); V3.TransformCoordinatesFromFloatsToRef(0, .1, 0, N.head.getWorldMatrix(), hands.head); hands.neck.copyFrom(N.neck.getAbsolutePosition()); hands.ok = true;
}

/* ---------- state ---------- */
const K = G.ikaw = { carryId: null, lampOn: false, book: false, read: 0, readT: 0, lookAt: null, talk: 0, exam: 0, face: 0, faceT: 0, listen: 0, nodT: 0, gi: 0 };
const showS = PH.spring(0), readS = PH.spring(0), lookY = PH.spring(0), lookP = PH.spring(0), nod = PH.spring(0), gest = PH.spring(0), gestG = PH.spring(0), sway = PH.spring(0), bagSw = PH.pendulum(), bagSwZ = PH.pendulum(), lampSw = PH.pendulum(), lampSwZ = PH.pendulum();
K.carry = id => { if (K.carryId && flowers[K.carryId]) flowers[K.carryId].setEnabled(false); K.carryId = id || null; if (id) { sprig(id).setEnabled(true); K.showT = 3.2; } };   // Ikaw lifts it to look at it
K.handPos = () => hands.R.w.clone();
let lampFlies = null;                                                      // alitaptap drawn to the lamp in the dark (made with the light, never at boot)
const fliesFor = () => { if (lampFlies || !G.fireflies) return lampFlies; const ps = new B.ParticleSystem('lampFlies', 60, scene); ps.particleTexture = G.fireflies.particleTexture; ps.emitter = lamp; ps.minEmitBox = new V3(-.9, -.6, -.9); ps.maxEmitBox = new V3(.9, .5, .9);
  ps.direction1 = new V3(-.3, -.15, -.3); ps.direction2 = new V3(.3, .25, .3); ps.minEmitPower = .08; ps.maxEmitPower = .3; ps.minLifeTime = 3; ps.maxLifeTime = 6; ps.emitRate = 0; ps.minSize = .04; ps.maxSize = .09; ps.blendMode = B.ParticleSystem.BLENDMODE_ADD;
  ps.addColorGradient(0, new B.Color4(1, .9, .4, 0)); ps.addColorGradient(.3, new B.Color4(1, .95, .5, .9)); ps.addColorGradient(.7, new B.Color4(1, .9, .45, .7)); ps.addColorGradient(1, new B.Color4(1, .85, .4, 0)); ps.start(); return lampFlies = ps; };
K.lamp = on => { K.lampOn = !!on; lamp.setEnabled(K.lampOn); if (K.lampOn) { lightLamp().setEnabled(true); const f = fliesFor(); if (f) f.emitRate = 9; } else { if (lampLight) lampLight.setEnabled(false); if (lampFlies) lampFlies.emitRate = 0; } };
K.hasBook = on => { K.book = !!on; };
K.reading = on => { K.readT = on ? 1 : 0; };
K.faceTo = pos => { if (!pos) return; K.face = Math.atan2(pos.x - A.x, pos.z - A.z); K.faceT = 1.4; K.look(pos); setTimeout(() => { if (K.lookAt && Math.hypot(K.lookAt.x - pos.x, K.lookAt.z - pos.z) < .01) K.look(null); }, 2500); };   // turn to something you use (the cat, the altar)
K.look = v => { K.lookAt = v ? (K.lookAt || new V3()).copyFrom(v) : null; };
K.examine = (pos, grab) => {                                                       // Ikaw turns to it, then reaches down (clip) or crouches (hand-built body); pressing again while Ikaw is at it does nothing
  if (K.exam > 0 || (A.interactT || 0) > 0 || K.stepTo) return;
  if (pos) { K.face = Math.atan2(pos.x - A.x, pos.z - A.z); K.faceT = 1.2; }
  const arm = A.glb && A.glbBone && A.glbBone['UpperArm.R'] && A.glbBone['Wrist.R'];
  K.withT = 0;
  // too far for an arm: first the last steps up to it (a plant is soft: its leaves part), then the reach
  if (arm && pos && !K.near && !A.seat && A.active) { const d = Math.hypot(pos.x - A.x, pos.z - A.z); if (d > .7 && d < 3.2) { K.exam = 0; K.stepTo = { x: pos.x, z: pos.z, yaw: K.face, t: 2, then: () => { K.near = true; K.examine(pos, grab); K.near = false; } }; return; } }
  K.grab = grab || null; if (grab && !(arm && pos)) { setTimeout(grab, 700); K.grab = null; }
  if (arm && pos) { K.exam = PICK; K.examAt = pos.clone(); const low = pos.y - A.y < .5; if (low) { K.crouchHold = true; setTimeout(() => { K.crouchHold = false; }, 900); } return; }   // the hand goes to the flower itself (afterPose below)
  K.examAt = null; K.exam = A.glb && A.interact ? A.interact() || 1.2 : 1.3; if (!A.glb) { K.crouchHold = true; setTimeout(() => { K.crouchHold = false; }, 1000); }
};
/* the right hand: one path, no jumps. K.arm.p is where the hand should be in the body's own frame (right, up from the feet, forward); it glides
   from wherever the hand is to the flower, waits there a moment, then brings it to the chest to look at, and lets go as smoothly */
const PICK = 1.5; K.arm = { k: 0, p: new V3(), want: new V3(), lean: 0 };
/* whoever Ikaw is speaking with: Ikaw turns the whole body to them, not only the eyes */
const headFor = n => { const Q = G.people || {}, P = n === 'Lola Almira' ? null : [Q.iday, Q.bebe, Q.pilar, ...(Q.kids || [])].find(p => p && p.name === n); if (P) return P.root.isEnabled() ? P.headPos() : null; if (n === 'Lola Almira' && G.lola) { G.lola.head.computeWorldMatrix(true); return G.lola.head.getAbsolutePosition().add(new V3(0, .08, 0)); } return null; };
K.speakWith = n => { K.with = n || null; K.withT = 4; };
let pvx = 0, pvz = 0;
const q = new B.Quaternion(), yawOf = () => A.yaw;
const EAR = new V3(-.097, .008, -.016), TUCK = B.Quaternion.RotationYawPitchRoll(.12, .16, 0), earP = new V3(), earS = new V3(), earQ = new B.Quaternion();   // where a pencil sits on a sculpted head
const place = (m, pos, yaw, pitch, roll) => { m.position.copyFrom(pos); B.Quaternion.RotationYawPitchRollToRef(yaw, pitch, roll, q); m.rotationQuaternion = m.rotationQuaternion || new B.Quaternion(); m.rotationQuaternion.copyFrom(q); };

G.systems.add('ikawStory', (t, dt) => {
  const show = A.active, third = show && A.view === 'third';
  bayong.setEnabled(show); pencil.setEnabled(third);
  if (!show) { book.setEnabled(false); if (K.carryId) sprig(K.carryId).setEnabled(false); lamp.setEnabled(false); return; }
  locate(); if (!hands.ok) return;
  const yaw = yawOf(), fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const idt = 1 / Math.max(dt, 1e-3), ax = (A.vx - pvx) * idt, az = (A.vz - pvz) * idt; pvx = A.vx; pvz = A.vz;
  const alx = clamp(ax * rx + az * rz, -10, 10), alz = clamp(ax * fx + az * fz, -10, 10), m = clamp(A.speed / 1.7, 0, 1);
  // turn to face what Ikaw examines (only while standing)
  if (K.stepTo) { const s = K.stepTo, d = Math.hypot(s.x - A.x, s.z - A.z); s.yaw = Math.atan2(s.x - A.x, s.z - A.z); s.t -= dt; s.still = A.speed < .08 ? (s.still || 0) + dt : 0; if (d < .62 || s.t <= 0 || s.still > .5) { K.stepTo = null; s.then(); } }
  if (K.grab && K.exam > 0 && K.exam < PICK - .72) { const f = K.grab; K.grab = null; f(); }              // the hand is on it now
  if (K.faceT > 0) { K.faceT -= dt; if (A.speed < .3) { let d = K.face - A.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); A.yaw += d * (1 - Math.exp(-dt * 6)); } }
  if (G.talkName && G.talkName !== 'Ikaw') K.speakWith(G.talkName); else if (G.talkName) K.withT = Math.max(K.withT || 0, 1.2);
  K.withT = Math.max(0, (K.withT || 0) - dt); const other = K.with && K.withT > 0 && !K.eating && !A.seat ? headFor(K.with) : null, near = other && Math.hypot(other.x - A.x, other.z - A.z) < 6.5;
  if (near && K.exam <= 0 && !K.stepTo) { K.lookAt = (K.lookAt || new V3()).copyFrom(other); if (A.speed < .3) { K.face = Math.atan2(other.x - A.x, other.z - A.z); K.faceT = .2; } }
  if (K.exam > 0 && K.examAt) K.lookAt = (K.lookAt || new V3()).copyFrom(K.examAt);
  // reading: arms come up, head tips down (eased, with a little overshoot)
  PH.stepSpring(readS, K.readT, 6, .8, dt); K.read = clamp(readS.x, 0, 1.05);
  // looking at Lola / the flower: the head leads, the neck follows, never snaps
  let wy = 0, wp = 0; if (K.lookAt && K.read < .5) { const dx = K.lookAt.x - hands.head.x, dz = K.lookAt.z - hands.head.z, dy = K.lookAt.y - hands.head.y, dh = Math.hypot(dx, dz); let a = Math.atan2(dx, dz) - yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) < 1.6 && dh < 7) { wy = clamp(a, -1.0, 1.0); wp = clamp(-Math.atan2(dy, dh), -.5, .6); } }
  PH.stepSpring(lookY, wy, 7, .85, dt); PH.stepSpring(lookP, wp + K.read * .55, 7, .85, dt);
  // talking: Ikaw acts the line out (story.js sets G.talkLine): a gesture at the start of the line, head emphasis in the rhythm of the
  // words, a sway of the body, and Ikaw turns to face Lola; while Lola speaks Ikaw listens: nods now and then, tilts their head
  const talk = K.talk = PH.damp(K.talk, G.ikawTalk ? 1 : 0, 6, dt), TL = G.talkLine, lineT = TL && TL.who === 'Ikaw' ? t - TL.t0 : 99, seed = TL ? TL.seed : 0; if (TL && TL.who === 'Ikaw') K.gi = TL.gesture;
  PH.stepSpring(gestG, .55 * talk * (lineT < 1.7 ? 1 : 0) * (1 - K.read), 4.5, 1, dt);   // one calm gesture at the start of a line, no overshoot
  const listen = K.listen = PH.damp(K.listen, G.lolaTalk && K.lookAt ? 1 : 0, 5, dt);
  K.nodT -= dt; if (listen > .5 && K.nodT < 0) { K.nodT = 1.6 + 1.6 * Math.random(); nod.v += 1.0; }
  const emph = talk * Math.max(0, Math.sin(t * 19.5 + seed) * Math.sin(t * 7.3 + seed * .3));
  PH.stepSpring(nod, talk * (.04 + .035 * Math.sin(t * 2.7)) + emph * .04, 12, .6, dt); PH.stepSpring(gest, talk * .35 * (1 - K.read) * (1 - gestG.x), 4, 1, dt);   // a small, steady lift while Ikaw talks (no bobbing)
  PH.stepSpring(sway, talk * .035 * Math.sin(t * 1.3 + seed) + listen * .012 * Math.sin(t * .75), 3, .9, dt);
  if (talk > .5 && K.lookAt && A.speed < .3) { K.face = Math.atan2(K.lookAt.x - A.x, K.lookAt.z - A.z); K.faceT = Math.max(K.faceT, .2); }
  if (K.watchLola && G.lola) { G.lola.head.computeWorldMatrix(true); K.look(G.lola.head.getAbsolutePosition()); }   // at breakfast: their eyes stay on Lola
  K.exam = Math.max(0, K.exam - dt);
  K.showT = Math.max(0, (K.showT || 0) - dt); PH.stepSpring(showS, K.showT > 0 ? 1 : 0, 5, .9, dt);
  // ---- the props ride the hands
  const L = hands.L, R = hands.R, up = new V3(0, 1, 0);
  // bayong: hangs from the crook of the left arm, swings against their acceleration and with their stride
  const bagA = L.w.add(new V3(0, -.02, 0)); PH.stepPendulum(bagSw, 26, -alz * .9 + Math.sin(2 * A.phase) * m * 1.2, 4, dt); PH.stepPendulum(bagSwZ, 26, alx * .8, 4, dt);   // held by its handles in their left hand
  // a barrier: never closer to their middle than their hip and skirt allow; it only swings outward or forward / back (never into them)
  const lat = (bagA.x - A.x) * rx + (bagA.z - A.z) * rz, MIN = .27 * (A.root.scaling.x || 1);
  if (lat > -MIN) { bagA.x -= rx * (MIN + lat); bagA.z -= rz * (MIN + lat); }
  place(bayong, bagA, yaw + Math.PI / 2, .1 + clamp(-bagSwZ.a, 0, .45), clamp(bagSw.a, -.5, .5));
  // pencil behind the right ear (on their own head; for another avatar, from the head's position and their facing)
  const ear = A.face && A.face.node;
  if (ear) { ear.computeWorldMatrix(true).decompose(earS, earQ, earP); V3.TransformCoordinatesToRef(EAR, ear.getWorldMatrix(), earP); pencil.position.copyFrom(earP); pencil.rotationQuaternion = pencil.rotationQuaternion || new B.Quaternion(); earQ.multiplyToRef(TUCK, pencil.rotationQuaternion); }
  else place(pencil, hands.head.add(new V3(rx * .085 + fx * .005, .02, rz * .085 + fz * .005)), yaw + .35, .15, 0);
  // the journal: in both hands while reading, else tucked under the left arm against their side
  const rd = K.read; book.setEnabled(K.book);
  // a barrier for the journal: reading, it rests ABOVE their hands (its underside a finger's width over the higher wrist) and a hand's
  // length in front of them, so the fingers hold its lower edge instead of passing through it; tucked away, it sits against them
  // side OUTSIDE the arm (never through the forearm or the body)
  if (K.book) { if (rd > .04) { const mid = V3.Lerp(L.w, R.w, .5), top = Math.max(L.w.y, R.w.y) + .035; mid.x += fx * .09; mid.z += fz * .09; mid.y = top;
      place(book, mid, yaw, -.95 * rd, 0); }
    else { const p = V3.Lerp(L.e, L.w, .4), lat = (p.x - A.x) * rx + (p.z - A.z) * rz, out = Math.min(lat, -.2 * (A.root.scaling.x || 1)) - .055; p.x += rx * (out - lat); p.z += rz * (out - lat);
      place(book, p, yaw, 1.45, 1.57); } }
  // the picked flower, upright in their right hand
  if (K.carryId) { const f = sprig(K.carryId), sh = clamp(showS.x, 0, 1); f.setEnabled(rd < .6); place(f, R.w.add(new V3(fx * (.03 + .02 * sh), .02 - .06 * sh, fz * (.03 + .02 * sh))), yaw + .3 * (1 - sh), (.35 + .2 * Math.sin(t * 1.3) * (1 - m)) * (1 - sh) - .25 * sh, .25 * (1 - sh)); }   // showing it: upright, held up in front
  // the lamparilla: hangs from the left wrist on its bail, swinging as Ikaw walks; its light breathes and flickers
  if (K.lampOn) { PH.stepPendulum(lampSw, 30, -alz * 1.1 + Math.sin(2 * A.phase) * m * 1.6, 3.6, dt); PH.stepPendulum(lampSwZ, 30, alx * 1.0, 3.6, dt);
    place(lamp, L.w.add(new V3(rx * .05 - fx * .02, -.01, rz * .05 - fz * .02)), yaw, clamp(lampSw.a, -.55, .55), clamp(lampSwZ.a, -.55, .55));
    const night = (G.state && G.state.night) || 0; lightLamp().intensity = (2.4 + .3 * Math.sin(t * 7.3) * Math.sin(t * 3.1) + .12 * Math.sin(t * 23)) * clamp(night * 1.6, .2, 1); flame.scaling.set(.016 + .002 * Math.sin(t * 9.1), .042 + .005 * Math.sin(t * 11.7), .016);
    if (lampOrb) { flame.computeWorldMatrix(true); lampOrb.base.copyFrom(flame.getAbsolutePosition()); } }
  else if (lampOrb) lampOrb.base.set(0, -50, 0);
  // ---- poses on the hand-built body (the glTF body is posed in afterPose below)
  if (!A.glb && A.nodes) { const N = A.nodes, k = rd, wave = A.waveT > 0;
    // these are NOT reset by avatar/ikaw.js each frame, so they are set here, never added to (else they wind up over time)
    N.armL.el.rotation.y = 0; N.armR.el.rotation.y = 0; N.neck.rotation.y = 0; if (!wave) N.head.rotation.z = 0;
    if (!wave) for (const [arm, sd] of [[N.armL, -1], [N.armR, 1]]) { arm.sh.rotation.x = arm.sh.rotation.x * (1 - k) - .55 * k; arm.sh.rotation.z = arm.sh.rotation.z * (1 - k) + sd * .12 * k; arm.el.rotation.x = arm.el.rotation.x * (1 - k) - 1.55 * k; arm.el.rotation.y = sd * .35 * k; }
    if (!wave) { N.armR.sh.rotation.x -= .35 * gest.x; N.armR.el.rotation.x -= .5 * gest.x; }
    if (!wave) { const shw = clamp(showS.x, 0, 1); N.armR.sh.rotation.x -= .8 * shw; N.armR.el.rotation.x -= 1.25 * shw; }
    if (K.eating) { const eat = Math.max(0, Math.sin(t * 1.1)) ** 2; N.armR.sh.rotation.x -= .55 * eat; N.armR.el.rotation.x -= 1.75 * eat; }
    const g = wave ? 0 : gestG.x, gi = K.gi;                                           // this line's gesture: 0 open hands, 1 pointing, 2 hand to chest, 3 a chop
    if (g > .001) for (const [arm, sd] of [[N.armL, -1], [N.armR, 1]]) { const R = sd > 0;
      if (gi === 0) { arm.sh.rotation.x -= .4 * g; arm.sh.rotation.z += sd * .3 * g; arm.el.rotation.x -= .9 * g; arm.el.rotation.y += sd * .4 * g; }
      else if (R && gi === 1) { arm.sh.rotation.x -= 1.05 * g; arm.el.rotation.x -= .2 * g; }
      else if (R && gi === 2) { arm.sh.rotation.x -= .35 * g; arm.el.rotation.x -= 1.75 * g; arm.el.rotation.y -= .55 * g; }
      else if (R && gi === 3) { arm.sh.rotation.x -= .6 * g; arm.el.rotation.x -= 1.05 * g; } }
    N.spine.rotation.z += sway.x; N.spine.rotation.x += listen * .04;
    N.head.rotation.y += lookY.x; N.head.rotation.x += lookP.x + nod.x; N.head.rotation.z += listen * .07 * Math.sin(t * .6) - sway.x * .4; N.neck.rotation.y += lookY.x * .3; }
}, { order: 9 });

// the glTF body: bend its bones after the clips have posed it (same hook the crouch uses in avatar/body.js)
const qa = new B.Quaternion(), X = new V3(1, 0, 0), Y = new V3(0, 1, 0);
const bendAx = (b, axis, ang) => { if (!b || !b.rotationQuaternion || Math.abs(ang) < 1e-4) return; B.Quaternion.RotationAxisToRef(axis, ang, qa); b.rotationQuaternion.multiplyInPlace(qa); };
A.afterPose = (bone, bend, tr) => {                                                                      // all arm poses in HER frame (A.swing), so nothing bends backward
  const k = K.read, sit = A.seat ? clamp(A.sitK || 0, 0, 1) : 0, kk = k * (1 - sit), sw = A.swing || (() => {}), wave = A.waveT > 0;
  if (kk > .001 && !wave) for (const s of ['L', 'R']) { sw('UpperArm.' + s, 'fwd', .7 * kk); sw('UpperArm.' + s, 'out', -.12 * kk); sw('LowerArm.' + s, 'fwd', 1.2 * kk); }   // the journal held up in front
  if (gest.x > .001 && !wave) { sw('UpperArm.R', 'fwd', .25 * gest.x); sw('LowerArm.R', 'fwd', .45 * gest.x); }
  const eat = K.eating ? Math.max(0, Math.sin(G.clock * 1.1)) ** 2 : 0; if (eat > .001) { sw('UpperArm.R', 'fwd', .55 * eat); sw('UpperArm.R', 'out', -.15 * eat); sw('LowerArm.R', 'fwd', 1.75 * eat); }   // a bite of puto maya, a sip
  const shw = clamp(showS.x, 0, 1) * (1 - (K.eating ? 0 : sit)), canReach = bone['UpperArm.R'] && bone['Wrist.R'];
  if (canReach) { const ar = K.arm, dt = Math.min(.05, scene.getEngine().getDeltaTime() / 1000), c = Math.cos(A.yaw), s = Math.sin(A.yaw), feet = A.y, loc = (v, o) => { const x = v.x - A.x, z = v.z - A.z; return o.set(x * c - z * s, v.y - feet, x * s + z * c); }, picking = K.exam > 0 && K.examAt && A.speed < .6, going = picking && PICK - K.exam < .85, S2 = A.root ? A.root.scaling.y || 1 : 1;
    if (ar.k < .02) { bone['Wrist.R'].computeWorldMatrix(true); loc(bone['Wrist.R'].getAbsolutePosition(), ar.p); }
    if (going) { loc(K.examAt, ar.want); ar.want.y -= .05; ar.want.z = Math.max(ar.want.z, .15); } else ar.want.set(.13, 1.12 * S2, .3);   // the flower, or in front of the chest
    const on = !wave && kk < .3 && (picking || K.showT > 0) ? 1 - sit : 0; ar.k = PH.damp(ar.k, on, on ? 6 : 4, dt); const g = 1 - Math.exp(-dt * (going ? 6.5 : 4.5)); V3.LerpToRef(ar.p, ar.want, g, ar.p);
    ar.lean = PH.damp(ar.lean, going ? clamp((1.25 - ar.want.y) * .55, 0, .5) + clamp(ar.want.z - .55, 0, .4) * .5 : 0, 5, dt);   // bends to it: more for a low or a far flower
    if (ar.lean > .004) { const T = tr || (K.turner || (K.turner = G.actions.turner(A))); T(bone['Abdomen'], 'pitch', ar.lean * .45); T(bone['Torso'], 'pitch', ar.lean * .35); T(bone['Chest'], 'pitch', ar.lean * .2); T(bone['Neck'], 'pitch', -ar.lean * .4); }
    if (ar.k > .005) { const p = ar.p; G.actions.reach(bone, 'R', new V3(A.x + p.x * c + p.z * s, feet + p.y, A.z - p.x * s + p.z * c), G.ease.inOutSine(clamp(ar.k, 0, 1)), A.yaw); } }
  else if (shw > .001 && !wave) { sw('UpperArm.R', 'fwd', .8 * shw); sw('UpperArm.R', 'out', .1 * shw); sw('LowerArm.R', 'fwd', 1.25 * shw); }   // holding the flower up to look at it
  const g = wave ? 0 : gestG.x * (1 - sit), gi = K.gi;                                         // this line's gesture
  if (g > .001) for (const s of ['L', 'R']) { const R = s === 'R';
    if (gi === 0) { sw('UpperArm.' + s, 'fwd', .35 * g); sw('UpperArm.' + s, 'out', .3 * g); sw('LowerArm.' + s, 'fwd', .8 * g); }      // open hands
    else if (R && gi === 1) { sw('UpperArm.R', 'fwd', .95 * g); sw('LowerArm.R', 'fwd', .15 * g); }                                       // pointing
    else if (R && gi === 2) { sw('UpperArm.R', 'fwd', .35 * g); sw('UpperArm.R', 'out', -.15 * g); sw('LowerArm.R', 'fwd', 1.5 * g); }    // hand to their chest
    else if (R && gi === 3) { sw('UpperArm.R', 'fwd', .55 * g); sw('LowerArm.R', 'fwd', .95 * g); } }                                     // a firm chop
  if (tr) {                                                                                 // someone else's avatar: the same looks and nods in the body's own frame (its bones may point any way)
    tr(bone['Torso'], 'roll', sway.x); tr(bone['Neck'], 'yaw', lookY.x * .3); tr(bone['Head'], 'yaw', lookY.x * .7); tr(bone['Head'], 'pitch', lookP.x * .8 + nod.x); return; }
  const Z = new V3(0, 0, 1); bendAx(bone['Torso'], Z, sway.x); bendAx(bone['Chest'], X, K.listen * .05);
  bendAx(bone['Head'], Y, lookY.x * .7); bendAx(bone['Neck'], Y, lookY.x * .3); bendAx(bone['Head'], X, lookP.x * .8 + nod.x); bendAx(bone['Head'], Z, K.listen * .07 * Math.sin(G.clock * .6) - sway.x * .4);
};
})();
