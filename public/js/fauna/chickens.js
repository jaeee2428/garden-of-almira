/* =====================================================================
   fauna/chickens.js - native Filipino chickens: a rooster, three hens and their chicks
   Built once from procedural parts, then instanced. A small state machine per bird: idle / walk / peck / crow.
   ===================================================================== */
(() => {
const { B, V3, C3, M4, MB, basis, rgb, mixA, shade, clamp, lerp, rng, scene, hFn } = G, geo = G.geo;
const Rr = (a, b, r) => a + (b - a) * r(), R = G.R, rand = G.rand, UP = V3.Up(), P = G.POND, T0 = G.L.tree;
const { hash, soft, part, avoid } = G.faunaKit;
/* ====================== chickens ====================== */
const CH = {
  hen1: { body: '#9a5a2a', belly: '#c89050', hackle: '#b8782e', wing: '#7a3e1a', tail: ['#1a1410', '#3a2a1a'], comb: '#d02a2a', rooster: false },
  hen2: { body: '#1c1c22', belly: '#2a2c34', hackle: '#2a3a34', wing: '#16161c', tail: ['#0e1a16', '#2c5a44'], comb: '#c02222', rooster: false },
  hen3: { body: '#8a7860', belly: '#b8a888', hackle: '#a89070', wing: '#6a5a46', tail: ['#2a2218', '#5a4a34'], comb: '#cc2a2a', rooster: false, speckle: true },
  roo: { body: '#a8421c', belly: '#8a3a1a', hackle: '#e8a830', wing: '#8a2c10', tail: ['#0e3a28', '#5a3a8a'], comb: '#e02a22', rooster: true },
};
// Dec 2026: rebuilt as clean, rounded low-poly shapes (like the dog and cow models): an egg body, a smooth hackle cape,
// folded wings, a proper comb and wattles, sickle tail feathers on the rooster. Same pivots as before, so the motion code is unchanged.
function chickenParts(v) {
  const c = CH[v], roo = c.rooster, S = roo ? 1.1 : .9, r = rng(v.length * 91 + 3), P0 = new V3(0, 0, 0);
  const body = new MB(), head = new MB(), legL = new MB(), tail = new MB(), wing = new MB();
  const two = (top, under, k = 2) => (u, vv) => mixA(rgb(top), rgb(under), clamp((vv - .55) * k, 0, 1));                 // darker back, lighter underside
  const speck = c.speckle ? (u, vv) => shade(two(c.body, c.belly)(u, vv), hash(Math.floor(u * 18), Math.floor(vv * 10)) > .8 ? 1.35 : 1) : two(c.body, c.belly);
  body.ellipsoid(0, .27, -.01, .12, .118, .19, 14, 10, speck);                                   // the egg
  body.ellipsoid(0, .25, .115, .1, .1, .095, 12, 8, two(c.body, c.belly, 3));                    // breast
  body.ellipsoid(0, .3, -.15, .08, .075, .085, 10, 7, two(c.body, c.body));                      // rump under the tail
  body.tube([new V3(0, .31, .1), new V3(0, .38, .155), new V3(0, .44, .195)], [.08, .046], 10, (t) => mixA(rgb(c.body), rgb(c.hackle), .3 + .7 * t));
  body.ellipsoid(0, .37, .13, .092, .078, .088, 12, 8, (u, vv) => shade(rgb(c.hackle), .86 + .14 * Math.sin(u * 20)));   // the hackle cape over the shoulders
  if (roo) body.ellipsoid(0, .33, -.08, .085, .05, .1, 10, 7, () => rgb('#d88a22'));           // the rooster's golden saddle
  // head: pivots at the top of the neck
  head.ellipsoid(0, .016, .02, .034, .036, .046, 12, 9, () => mixA(rgb(c.body), rgb(c.hackle), .5));
  head.tube([new V3(0, .01, .058), new V3(0, .0, .098)], [.015, .002], 8, () => rgb('#e8b04a'));   // beak
  const cb = roo ? 5 : 3; for (let i = 0; i < cb; i++) { const t = i / Math.max(1, cb - 1), h = (roo ? .03 : .016) * (.65 + .45 * Math.sin(Math.PI * (.2 + t * .7))); head.ellipsoid(0, .044 + h * .55, -.008 + t * (roo ? .062 : .05), .007, h, roo ? .012 : .011, 8, 6, () => rgb(c.comb)); }   // comb: rounded points
  for (const sd of [-1, 1]) {
    head.ellipsoid(sd * .008, -.03, .05, .007, roo ? .026 : .015, .009, 8, 6, () => rgb(c.comb));   // wattles
    head.ellipsoid(sd * .03, .0, .014, .007, .01, .006, 6, 5, () => rgb(roo ? '#efe6dc' : '#d84a3a'));   // ear lobe
    head.ellipsoid(sd * .028, .02, .034, .008, .008, .008, 8, 6, () => [.04, .025, .02]);         // eye
    head.ellipsoid(sd * .032, .023, .038, .0026, .0026, .0026, 5, 4, () => [1, 1, 1]);           // the glint
  }
  // one leg (mirrored for the other): pivots at the hip
  legL.ellipsoid(0, -.02, 0, .036, .058, .05, 10, 7, two(c.body, c.belly));                     // feathered thigh
  legL.tube([new V3(0, -.06, .004), new V3(0, -.12, .006), new V3(0, -.19, 0)], [.013, .009], 7, () => rgb('#dcb450'));
  for (const [ang, L] of [[-.45, .056], [0, .064], [.45, .056], [Math.PI, .03]]) legL.tube([new V3(0, -.19, 0), new V3(Math.sin(ang) * L, -.193, Math.cos(ang) * L)], [.007, .003], 5, () => rgb('#d0a844'));
  if (roo) legL.tube([new V3(0, -.125, -.01), new V3(0, -.12, -.036)], [.008, .0015], 5, () => rgb('#c8b890'));   // spur
  // tail: pivots at its base. Hen: a neat upright fan. Rooster: long sickle feathers that arch over and down.
  if (roo) { for (let i = 0; i < 7; i++) { const a = (i - 3) * .09, L = .36 - Math.abs(i - 3) * .03, pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8, ang = .9 - t * 2.2; pts.push(new V3(Math.sin(a) * t * L * .6, Math.sin(ang) * t * L * .75 + t * .05, -Math.cos(ang) * t * L * .4 - t * L * .55)); }
      tail.tube(pts, [.022, .004], 6, (t) => mixA(rgb(c.tail[0]), rgb(c.tail[1]), .25 + .6 * t)); } }
  else for (let i = 0; i < 5; i++) { const a = (i - 2) * .26; tail.ellipsoid(Math.sin(a) * .05, .08, -.05 - Math.cos(a) * .02, .012, .09, .045, 8, 6, (u, vv) => mixA(rgb(c.tail[0]), rgb(c.tail[1]), vv)); }
  tail.ellipsoid(0, .03, -.02, .06, .055, .05, 10, 7, two(c.body, c.body));                    // where the tail meets the body
  // one wing (mirrored): a folded wing lying along the side, with a darker flight-feather edge
  wing.ellipsoid(0, 0, -.03, .022, .075, .13, 10, 8, (u, vv) => shade(rgb(c.wing), .85 + .2 * (1 - vv)));
  wing.ellipsoid(.002, -.03, -.1, .02, .05, .09, 8, 6, () => shade(rgb(c.wing), .7));
  const m = { body: part(body), head: part(head), leg: part(legL), tail: part(tail), wing: part(wing) };
  return { m, S, roo, hip: new V3(.052, .19, -.01) };
}
// chicks: round and fluffy, a little bigger than before so you can see (and click) them
function chickParts(brown) {
  const body = new MB(), leg = new MB(), col = brown ? ['#9a7442', '#e6cc94'] : ['#ffd450', '#fff2a8'];
  const fluff = (u, v) => shade(mixA(rgb(col[0]), rgb(col[1]), clamp((v - .45) * 2, 0, 1)), brown && Math.sin(u * 3.14 * 6) > .6 && v < .5 ? .75 : 1);
  body.ellipsoid(0, .062, 0, .056, .054, .066, 12, 9, fluff);                                    // round body
  body.ellipsoid(0, .118, .046, .04, .04, .04, 12, 9, fluff);                                    // head
  body.tube([new V3(0, .114, .082), new V3(0, .11, .1)], [.009, .002], 6, () => rgb('#f0a030'));  // beak
  for (const sd of [-1, 1]) { body.ellipsoid(sd * .026, .124, .072, .0055, .0055, .0055, 6, 5, () => [.03, .02, .02]); body.ellipsoid(sd * .052, .07, -.004, .012, .026, .036, 8, 6, () => shade(rgb(col[0]), .9)); }   // eyes, wing nubs
  body.ellipsoid(0, .078, -.066, .02, .02, .018, 8, 6, () => shade(rgb(col[0]), .92));           // tail tuft
  leg.tube([new V3(0, 0, 0), new V3(0, -.035, .002), new V3(0, -.07, 0)], [.005, .0035], 5, () => rgb('#f0a030'));
  for (const ang of [-.45, 0, .45]) leg.tube([new V3(0, -.07, 0), new V3(Math.sin(ang) * .024, -.071, Math.cos(ang) * .024)], [.003, .0015], 4, () => rgb('#f0a030'));
  return { body: part(body), leg: part(leg) };
}
const chicken = [];
(function chickens() {
  const sets = { hen1: chickenParts('hen1'), hen2: chickenParts('hen2'), hen3: chickenParts('hen3'), roo: chickenParts('roo') }, chicks = [chickParts(false), chickParts(true)];
  const HOME = new V3(8, 0, 10.5);
  const mk = (kind, set, x, z, leader) => {
    const root = new B.TransformNode('chk', scene), a = { kind, root, x, z, yaw: rand() * 6.28, tx: x, tz: z, state: 'idle', timer: R(.5, 3), ph: rand() * 6.28, spd: 0, leader, hip: set.hip, S: set.S || 1, crow: 0, flap: 0, pk: G.physics.spring(), wk: 0 };   // pk / wk: eased blends between poses (no snapping)
    if (G.bodies) G.bodies.push({ r: kind === 'chick' ? .07 : kind === 'rooster' ? .17 : .15, get x() { return a.x; }, get z() { return a.z; }, off: () => !a.root.isEnabled(), tag: kind });   // you can't walk through them (they run off first)
    const inst = (src, par, pos) => { const m = src.createInstance('i'); m.parent = par; if (pos) m.position.copyFrom(pos); m.isPickable = false; return m; };
    // Everything above the legs hangs off a torso pivot at hip height, so pecking / crowing tilts the
    // body, head, tail and wings TOGETHER over the planted legs (the head used to stay put and float off the neck).
    const torso = a.torso = new B.TransformNode('torso', scene); torso.parent = root;
    if (kind === 'chick') { const hipC = new V3(0, .07, 0); a.hipY = hipC.y; torso.position.copyFrom(hipC); a.body = inst(set.body, torso, hipC.scale(-1)); a.legL = inst(set.leg, root, new V3(-.02, .07, 0)); a.legR = inst(set.leg, root, new V3(.02, .07, 0)); a.S = R(.9, 1.1); root.scaling.setAll(a.S); }
    else { const s = set.m, S = set.S, hip = new V3(0, .19, -.01), rel = (x, y, z) => new V3(x - hip.x, y - hip.y, z - hip.z); a.hipY = hip.y; a.neckTop = rel(0, .45, .2);
      root.scaling.setAll(S); torso.position.copyFrom(hip);
      a.body = inst(s.body, torso, rel(0, 0, 0)); a.head = inst(s.head, torso, a.neckTop.clone()); a.tail = inst(s.tail, torso, rel(0, .31, -.17)); a.wingR = inst(s.wing, torso, rel(.108, .31, .03)); a.wingL = inst(s.wing, torso, rel(-.108, .31, .03)); a.wingL.scaling.x = -1;
      a.legL = inst(s.leg, root, new V3(-.052, .19, -.01)); a.legR = inst(s.leg, root, new V3(.052, .19, -.01)); a.legL.scaling.x = -1; G.cast(a.body); }
    a.hot = { pos: new V3(x, .3, z), r: kind === 'chick' ? .26 : .46, kind: kind === 'chick' ? 'sisiw' : kind === 'rooster' ? 'rooster' : 'hen', ref: a }; G.hot.push(a.hot); chicken.push(a);
    const at = () => ({ x: a.x, y: hFn(a.x, a.z) + .3, z: a.z }), snd = k => { const p = at(); G.animalSfx && G.animalSfx[k](p.x, p.y, p.z); };
    a.react = kind === 'rooster' ? () => { a.state = 'crow'; a.timer = 1.6; a.spd = 0; snd('crow'); }
      : kind === 'hen' ? () => { a.state = 'peck'; a.timer = 2.2; a.flap = 1.1; snd('cluck'); chicken.filter(c => c.leader === a).forEach(c => { c.state = 'walk'; c.tx = a.x + R(-.4, .4); c.tz = a.z + R(-.4, .4); c.timer = 3; }); }   // her chicks come running
      : () => { snd('peep'); if (a.leader) { a.state = 'walk'; a.tx = a.leader.x + R(-.3, .3); a.tz = a.leader.z + R(-.3, .3); a.timer = 3; a.spd = .9; } };   // the chick runs back to its mother
    return a;
  };
  const roo = mk('rooster', sets.roo, HOME.x, HOME.z), hens = [mk('hen', sets.hen1, HOME.x + 2, HOME.z + 1), mk('hen', sets.hen2, HOME.x - 2, HOME.z + 2.4), mk('hen', sets.hen3, HOME.x + .5, HOME.z - 2.4), mk('hen', sets.hen1, HOME.x + 3.5, HOME.z - 1.2), mk('hen', sets.hen3, HOME.x - 3.2, HOME.z - .8)];
  [[0, 0], [0, 1], [0, 0], [0, 0], [1, 1], [1, 0], [1, 1], [2, 0], [2, 1], [3, 0], [3, 0], [3, 1], [4, 1], [4, 0]].forEach(([h, v]) => mk('chick', chicks[v], hens[h].x + Rr(-.6, .6, rand), hens[h].z + Rr(-.6, .6, rand), hens[h]));
  G.chicken = chicken; G.chickenHome = HOME;
})();
function updateChicken(t, dt, cam) {
  const you = { rad: .3, x: G.avatar ? G.avatar.x : 0, z: G.avatar ? G.avatar.z : 0 };   // the player, as one more body to keep clear of
  for (const a of chicken) {
    const dxc = a.x - cam.x, dzc = a.z - cam.z, lim = G.QUAL.life || 55, far = dxc * dxc + dzc * dzc > lim * lim; a.root.setEnabled(!far); if (far) continue;
    a.timer -= dt; const chick = a.kind === 'chick';
    const av = G.avatar; if (av && av.active && a.state !== 'flee') {                       // you come too close (closer still if you walk slowly): they scatter
      const dx = a.x - av.x, dz = a.z - av.z, d = Math.hypot(dx, dz), reach = .9 + .45 * av.speed;
      if (d < reach && av.speed > .35) { a.state = 'flee'; a.timer = R(.9, 1.6); a.fleeYaw = Math.atan2(dx, dz) + R(-.5, .5); if (!chick) a.flap = .7; }
    }
    const rolls = G.world && a.state !== 'flee' && G.world.loud(a.x, a.z, 1.3, 1);           // something rolls at them: they jump out of its way
    if (rolls) { a.state = 'flee'; a.timer = R(.6, 1.1); a.fleeYaw = Math.atan2(a.x - rolls.x, a.z - rolls.z) + R(-.4, .4); if (!chick) a.flap = .8; }
    if (a.state === 'idle' && a.timer <= 0 && G.world && rand() < .35) { const f = G.world.nearest(a.x, a.z, 5, 'mangga2'); if (f && f.sleep) { const d = Math.hypot(f.x - a.x, f.z - a.z), out = (chick ? .12 : .3) + f.K.r; if (d < out + .12) { a.state = 'peck'; a.timer = R(2, 4); a.yaw = Math.atan2(f.x - a.x, f.z - a.z); if (!chick && rand() < .5) G.world.shove(f, Math.sin(a.yaw) * .35, .3, Math.cos(a.yaw) * .35); } else { a.state = 'walk'; a.tx = f.x - (f.x - a.x) / d * out; a.tz = f.z - (f.z - a.z) / d * out; a.timer = 6; } } }   // a fallen mango: they come and peck at it, and it rolls
    if (a.state === 'idle') { a.spd += (0 - a.spd) * Math.min(1, dt * 6); if (a.timer <= 0) { const q = rand(); if (chick && a.leader) { a.state = 'walk'; a.tx = a.leader.x + Rr(-1, 1, rand); a.tz = a.leader.z + Rr(-1, 1, rand); a.timer = R(1, 2.5); } else if (q < .45) { a.state = rand() < .4 && !chick ? 'scratch' : 'peck'; a.timer = R(1.4, 3.2); a.peckT = R(.1, .5); } else { for (let k = 0; k < 10; k++) { const ang = rand() * 6.283, d = R(2, 6), x = (a.leader ? a.leader.x : a.x) + Math.cos(ang) * d, z = (a.leader ? a.leader.z : a.z) + Math.sin(ang) * d; if (Math.hypot(x - G.chickenHome.x, z - G.chickenHome.z) < 18 && !G.blocked(x, z, 0) && G.faunaKit.freeFor(x, z, .25)) { a.tx = x; a.tz = z; a.state = 'walk'; a.timer = R(3, 7); break; } } if (a.state !== 'walk') a.timer = 1; } if (a.kind === 'rooster' && rand() < .22) { a.state = 'crow'; a.timer = 1.6; } if (a.kind === 'hen' && rand() < .06) { a.flap = 1.2; } } }
    else if (a.state === 'peck' || a.state === 'scratch') { a.spd += (0 - a.spd) * Math.min(1, dt * 6); if (a.timer <= 0) { a.state = a.state === 'scratch' ? 'peck' : 'idle'; a.timer = a.state === 'peck' ? R(.8, 1.6) : R(.5, 2); if (a.state === 'peck') { a.yaw -= Math.PI * .9 + R(-.3, .3); } } }   // scratch the ground, turn round, peck at what came up
    else if (a.state === 'flee') { let dy = a.fleeYaw - a.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); a.yaw += dy * Math.min(1, dt * 10); a.spd += ((chick ? 1.5 : 2.1) - a.spd) * Math.min(1, dt * 6); if (a.timer <= 0) { a.state = 'idle'; a.timer = R(.8, 2); } }
    else if (a.state === 'crow') { a.spd = 0; if (a.timer <= 0) { a.state = 'idle'; a.timer = R(3, 8); } }
    else if (a.state === 'walk') { const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz); if (d < .25 || a.timer <= 0) { a.state = 'idle'; a.timer = R(.6, 2.5); } else { const want = Math.atan2(dx, dz); let dy = want - a.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); a.yaw += dy * Math.min(1, dt * 5); a.spd += ((chick ? .85 : .55) - a.spd) * Math.min(1, dt * 4); } }
    if (a.spd > .01) { a.rad = chick ? .1 : .2; G.faunaKit.steer(a, dt, a.rad, G.world ? chicken.concat(G.world.around(a).filter(q => q.rad > .16 || q.rad < .05)) : av && av.active ? chicken.concat(you) : chicken);   // they keep clear of each other and of you
      a.stuck = a.state === 'walk' && a.moved < a.spd * .35 ? (a.stuck || 0) + dt : 0;            // walking but hardly getting anywhere: choose somewhere else
      if (a.stuck > 1.2) { a.stuck = 0; a.state = 'idle'; a.timer = R(.3, .9); } }
    // gait: one stride per so many centimetres actually walked, so faster means quicker steps and the feet never slide
    const stride = chick ? .07 : .17; a.gp = (a.gp || a.ph) + (a.moved0 !== undefined ? Math.hypot(a.x - a.mx, a.z - a.mz) : 0) / stride * Math.PI; a.mx = a.x; a.mz = a.z; a.moved0 = 1;
    const gy = hFn(a.x, a.z), w = a.wk = G.physics.damp(a.wk, a.spd > .05 ? 1 : 0, 8, dt), sw = Math.sin(a.gp) * w; a.root.position.set(a.x, gy, a.z); a.root.rotation.y = a.yaw;
    a.lean = G.physics.damp(a.lean || 0, a.state === 'flee' ? .35 : a.spd > .3 ? .12 : 0, 6, dt); a.root.rotation.x = a.lean;   // running: body low and forward
    // looking about: the head snaps to a new angle, holds, snaps again (as birds do), and turns to you when you're near
    if ((a.lookT = (a.lookT || 0) - dt) <= 0) { a.lookT = R(.35, 1.6); const avn = av && av.active && Math.hypot(av.x - a.x, av.z - a.z) < 3.5; a.lookTo = avn && rand() < .6 ? Math.max(-1, Math.min(1, Math.atan2(Math.sin(Math.atan2(av.x - a.x, av.z - a.z) - a.yaw), Math.cos(Math.atan2(av.x - a.x, av.z - a.z) - a.yaw)))) : rand() < .4 ? 0 : R(-.8, .8); }
    a.lookY = (a.lookY || 0) + ((a.state === 'walk' || a.state === 'flee' ? 0 : a.lookTo || 0) - (a.lookY || 0)) * Math.min(1, dt * 22);
    if ((a.peckT = (a.peckT || 0) - dt) <= 0) { a.peckT = R(.25, .9); a.peckGo = .22; } a.peckGo = Math.max(0, (a.peckGo || 0) - dt);   // one quick peck, a pause, another
    const jab = (a.state === 'peck') && a.peckGo > 0 ? Math.sin((1 - a.peckGo / .22) * Math.PI) : 0;
    if (chick) { a.legL.rotation.x = sw * .9; a.legR.rotation.x = -sw * .9; a.torso.position.y = a.hipY + Math.abs(sw) * .006; a.torso.rotation.x = a.state === 'peck' ? .35 + jab * .45 : 0; a.torso.rotation.y = a.lookY * .6; }
    else { const scr = a.state === 'scratch' ? Math.sin(t * 13) : 0, scrL = scr > 0 ? -scr * .9 : 0, scrR = scr < 0 ? scr * .9 : 0;   // scratching: one foot rakes back, then the other
      a.legL.rotation.x = sw * .75 + scrL; a.legR.rotation.x = -sw * .75 + scrR; a.torso.position.y = a.hipY + Math.abs(Math.sin(a.gp)) * w * .008;
      const peck = G.physics.stepSpring(a.pk, a.state === 'peck' ? .55 + .45 * jab : a.state === 'scratch' ? .25 : 0, 16, .6, dt), crow = a.state === 'crow' ? G.ease.inOutSine(Math.sin(Math.min(1, (1.6 - a.timer) / 1.6) * Math.PI)) : 0;   // the head dips in with a little overshoot
      // a walking hen keeps her head still in the air, then thrusts it forward (hold-and-thrust head bob), once per step
      const f = (((a.gp) / Math.PI) % 1 + 1) % 1, bob = f < .72 ? 1 - 2 * f / .72 : -1 + 2 * G.ease.outCubic((f - .72) / .28);
      a.head.rotation.x = peck * 1.15 - crow * .6 + w * bob * .06; a.head.rotation.y = a.lookY; a.head.position.z = a.neckTop.z + w * bob * .016; a.head.position.y = a.neckTop.y + crow * .02; a.torso.rotation.x = peck * .32 - crow * .22;
      a.tail.rotation.x = -.15 + Math.sin(t * 1.3 + a.ph) * .05 + crow * .2 + w * Math.sin(a.gp) * .05 + a.lean * .4; a.flap = Math.max(0, a.flap - dt); const fl = a.flap > 0 ? Math.sin(t * 34) * .9 : 0; a.wingR.rotation.z = -fl - crow * .6; a.wingL.rotation.z = fl + crow * .6; a.wingR.rotation.y = a.wingL.rotation.y = 0; }
    a.hot.pos.set(a.x, gy + (chick ? .1 : .3), a.z);
  }
}
G.systems.add('chickens', (t, dt) => updateChicken(t, G.faunaKit.dt(dt), G.camera.position), { order: 60 });
})();
