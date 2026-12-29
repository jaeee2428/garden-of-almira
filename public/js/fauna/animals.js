/* =====================================================================
   fauna/animals.js - the yard's other animals (Dec 2026)
     iro (a brown askal dog), baka (a cow) and kabayo (a horse): Quaternius' Ultimate Animated Animal Pack (CC0),
       public/assets/animals/*.glb, recoloured here to flat garden colours, with their own idle / eat / walk / gallop clips
     itik (ducks and ducklings) on the lily pond: built in code like the chickens
   Every animal is clickable (a card, a sound and a reaction). The dog comes to keep you company when you are near.
   ===================================================================== */
(() => {
const { B, V3, MB, rgb, mixA, shade, clamp, scene, hFn } = G;
if (G.params.has('noanimals')) return;
const { part, steer, freeFor } = G.faunaKit, R = G.R, rand = G.rand, PH = G.physics;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const SFX = (k, p) => G.animalSfx && G.animalSfx[k](p.x, p.y, p.z);
G.animals = [];

/* ---------- where each one lives: open lawn, never in a bed, on the path or in the house ---------- */
function spotNear(x0, z0, rad, need) {
  for (let k = 0; k < 400; k++) { const a = rand() * 6.283, d = Math.sqrt(rand()) * rad, x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d;
    if (G.blocked(x, z, 1.2) || (G.inBeds && G.inBeds(x, z)) || (G.bedEdgeDist && G.bedEdgeDist(x, z) < need) || !freeFor(x, z, need)) continue; return [x, z]; }
  return [x0, z0];
}

/* ---------- the glTF animals ---------- */
const SPEC = {
  iro:    { file: 'iro.glb',    height: .68, colours: { Main: '#a8743a', Main_Light: '#e3c79c', Black: '#2a1c14' }, walk: 1.0, run: 3.6, rad: .35, sound: 'bark' },
  baka:   { file: 'baka.glb',   height: 1.45, colours: { Main: '#8a5a34', Main_Light: '#e2d2b6', Muzzle: '#d9a7a0', Horns: '#e9dfc8', Hooves: '#3a2a20' }, walk: .55, run: 2.2, rad: .8, sound: 'moo' },
  kabayo: { file: 'kabayo.glb', height: 1.75, colours: { Main: '#7a4a2a', Main_Dark: '#4a2a18', Hair: '#22160e', Main_Light: '#d8c0a0', Muzzle: '#3a2a22', Hooves: '#2a201a' }, walk: .8, run: 3.2, rad: .8, sound: 'neigh' },
};
const mats = {};
const flatMat = (kind, name, src) => { const key = kind + name; if (mats[key]) return mats[key]; const hex = SPEC[kind].colours[name];
  const col = hex ? B.Color3.FromHexString(hex) : (src && src.albedoColor ? src.albedoColor.toGammaSpace() : new B.Color3(.6, .55, .5));
  return mats[key] = G.mat('an_' + key, { diffuse: col, specular: new B.Color3(.06, .05, .05), power: 18, emissive: new B.Color3(.05, .04, .035) }); };

function loadAnimal(kind, home, opts = {}) {
  const S = SPEC[kind];
  return B.SceneLoader.LoadAssetContainerAsync('/assets/animals/', S.file, scene).then(con => {
    con.addAllToScene(); const inst = { rootNodes: con.rootNodes, skeletons: con.skeletons, animationGroups: con.animationGroups };   // one of each: use the loaded model itself
    // ALL of the file's top-level nodes go under one scaled node (the skinned body sits beside the armature in these files, not under it)
    const holder = new B.TransformNode(kind, scene), root = new B.TransformNode(kind + '_scale', scene); root.parent = holder;
    inst.rootNodes.forEach(n => { n.parent = root; });
    const meshes = root.getChildMeshes(false);
    meshes.forEach(m => { if (m.material) { const nm = m.material.name.replace(/^.*?_/, '').replace(/\.\d+$/, ''); const so = m.material.sideOrientation; m.material = flatMat(kind, SPEC[kind].colours[m.material.name] ? m.material.name : nm, m.material); if (so !== undefined && so !== null) m.material.sideOrientation = so; }
      m.isPickable = false; m.receiveShadows = true; G.cast(m); m.alwaysSelectAsActiveMesh = true; });
    // size from the bones (skinned meshes' bounding boxes leave out the rig's own scale): tallest to lowest bone = the standing height
    const sk = inst.skeletons[0], bonesY = () => { holder.computeWorldMatrix(true); root.computeWorldMatrix(true); let lo = 1e9, hi = -1e9; (sk ? sk.bones : []).forEach(bn => { const tn = bn.getTransformNode && bn.getTransformNode(); if (!tn) return; tn.computeWorldMatrix(true); const y = tn.getAbsolutePosition().y; lo = Math.min(lo, y); hi = Math.max(hi, y); }); return [lo, hi]; };
    inst.animationGroups.forEach(g => g.stop()); const idle0 = inst.animationGroups.find(g => /Idle$/.test(g.name)); if (idle0) { idle0.start(false, 1); idle0.goToFrame(idle0.from); idle0.pause(); }
    let [lo, hi] = bonesY(); const k = S.height / Math.max(1e-4, (hi - lo) * 1.08); root.scaling.scaleInPlace(k); [lo] = bonesY(); root.position.y -= lo - holder.getAbsolutePosition().y - .02 * S.height;
    const clips = {}; inst.animationGroups.forEach(g => { g.stop(); const n = g.name.replace(kind + '_', '').replace(/^.*\|/, ''); clips[n] = g; });
    ['Idle', 'Idle_2', 'Eating', 'Walk', 'Gallop', 'Idle_HitReact_Left', 'Jump_ToIdle', 'Idle_Headlow'].forEach(n => { if (clips[n]) { clips[n].start(true, 1); clips[n].weight = n === 'Idle' ? 1 : 0; } });
    // how fast each gait really travels: follow the planted foot (the lowest foot target) through the clip, in the animal's own frame.
    // Played at spd / that speed, the hoof or paw on the ground stays put instead of sliding.
    const feet = ['IKFrontLeg.L', 'IKFrontLeg.R', 'IKBackLeg.L', 'IKBackLeg.R'].map(n => root.getChildTransformNodes(false).find(q => q.name.replace(/^.*\|/, '') === n || q.name.endsWith(n))).filter(Boolean);
    const measure = g => { if (!g || feet.length < 2) return 0; const ws = {}; for (const n in clips) { ws[n] = clips[n].weight; clips[n].weight = 0; } g.weight = 1;
      const f0 = g.from, f1 = g.to, fps = (g.targetedAnimations[0] && g.targetedAnimations[0].animation.framePerSecond) || 30, N = 60; let dist = 0, time = 0, last = null;
      g.start(true, 1); g.pause();
      for (let i = 0; i <= N; i++) { g.goToFrame(f0 + (f1 - f0) * i / N); holder.computeWorldMatrix(true); root.computeWorldMatrix(true); feet.forEach(q => { let p0 = q.parent; const ch = []; while (p0) { ch.push(p0); p0 = p0.parent; } ch.reverse().forEach(c => c.computeWorldMatrix(true)); q.computeWorldMatrix(true); });
        const inv = B.Matrix.Invert(holder.getWorldMatrix()), P = feet.map(q => B.Vector3.TransformCoordinates(q.getAbsolutePosition(), inv)); let lo = 0; P.forEach((v, k) => { if (v.y < P[lo].y) lo = k; });
        if (last && last.lo === lo) { dist += Math.abs(P[lo].z - last.z); time += (f1 - f0) / N / fps; } last = { lo, z: P[lo].z }; }
      g.play(true); for (const n in clips) clips[n].weight = ws[n]; return time > 0 ? dist / time : 0; };
    const vWalk = measure(clips.Walk), vRun = measure(clips.Gallop);
    if (G.params.has('perf')) console.log('ANIMAL ' + kind + ' walk ' + vWalk.toFixed(2) + ' m/s, gallop ' + vRun.toFixed(2) + ' m/s');
    const [x, z] = home, a = { kind, holder, clips, x, z, vWalk: vWalk > .1 && vWalk < 4 ? vWalk : S.walk, vRun: vRun > .3 && vRun < 12 ? vRun : S.run, pace: 1, look: 0, pitch: 0,
      head: root.getChildTransformNodes(false).find(q => /(^|\|)Head$/.test(q.name)), neck: root.getChildTransformNodes(false).find(q => /(^|\|)Neck1$/.test(q.name)), yaw: rand() * 6.28, spd: 0, state: 'idle', timer: R(1, 4), home: { x, z }, rad: S.rad, W: {}, roam: opts.roam || 6, react: null, nextVoice: R(25, 60) };
    a.hot = { pos: new V3(x, S.height * .7, z), r: S.height * .55, kind, ref: a }; G.hot.push(a.hot);
    a.react = () => { a.state = 'react'; a.timer = kind === 'iro' ? 1.4 : 1.6; a.spd = 0; a.oneShot = clips[kind === 'iro' ? 'Jump_ToIdle' : 'Idle_HitReact_Left']; if (a.oneShot) a.oneShot.goToFrame(a.oneShot.from); SFX(S.sound, { x: a.x, y: S.height, z: a.z }); };
    // its body, for the player to bump into: a box along its spine that turns with it
    const BODY = { iro: [.17, .42], baka: [.42, 1.0], kabayo: [.36, 1.08] }[kind];
    if (BODY && G.bodies) G.bodies.push({ box: true, hw: BODY[0], hd: BODY[1], get x() { return a.x; }, get z() { return a.z; }, get yaw() { return a.yaw; }, off: () => !a.holder.isEnabled(), tag: kind });
    G.animals.push(a); return a;
  }).catch(e => console.warn('[animals] ' + kind + ' not loaded', e));
}

const you = { rad: .3, get x() { return G.avatar.x; }, get z() { return G.avatar.z; } };   // the player, as one more body for the animals to keep clear of
function stepAnimal(a, t, dt) {
  const S = SPEC[a.kind], av = G.avatar, cam = G.camera.position, far = Math.hypot(a.x - cam.x, a.z - cam.z) > 70; a.holder.setEnabled(!far); if (far) return;
  a.timer -= dt; let want = 'Idle';
  const dAv = av && av.active ? Math.hypot(av.x - a.x, av.z - a.z) : 99;
  const dog = a.kind === 'iro', avSpd = av && av.active ? av.speed || 0 : 0;
  if (dog) a.greetT = (a.greetT || 0) - dt;
  if (a.state === 'react') { want = a.oneShot ? (dog ? 'Jump_ToIdle' : 'Idle_HitReact_Left') : 'Idle'; if (a.timer <= 0) { a.state = dog && dAv < 9 ? 'follow' : 'idle'; a.timer = R(1, 3); } }
  // the dog: a happy jump and a bark when you come up to it (now and then), and a playful dash away if you run straight at it
  else if (dog && dAv < 3 && a.greetT <= 0 && a.state !== 'zoom') { a.greetT = R(25, 45); a.react(); }
  else if (dog && avSpd > 2.4 && dAv < 2.8 && a.state !== 'zoom') {
    const ux = (a.x - av.x) / dAv, uz = (a.z - av.z) / dAv, toward = Math.sin(av.yaw || 0) * ux + Math.cos(av.yaw || 0) * uz;
    if (toward > .7) { for (const turn of [0, .7, -.7, 1.3, -1.3]) { const c = Math.cos(turn), s2 = Math.sin(turn), dx = ux * c - uz * s2, dz = ux * s2 + uz * c, x = a.x + dx * 5, z = a.z + dz * 5;
      if (freeFor(x, z, a.rad) && !(G.inBeds && G.inBeds(x, z))) { a.state = 'zoom'; a.tx = x; a.tz = z; a.timer = 1.8; SFX('bark', { x: a.x, y: .5, z: a.z }); break; } } }
  }
  else if (dog && a.state !== 'zoom' && dAv < 9 && dAv > 2 && avSpd > .2) { a.state = 'follow'; }   // the dog comes along when you walk by
  // the ball: the dog sees it roll, runs after it and noses it back to you; big animals look at whatever rolls by
  const ball = dog && G.world && G.world.ball; a.ballT = Math.max(0, (a.ballT || 0) - dt);
  if (ball && a.ballT <= 0 && a.state !== 'react' && a.state !== 'ball' && !ball.wet && ball.speed > .7 && Math.hypot(ball.x - a.x, ball.z - a.z) < 11) { a.state = 'ball'; a.timer = 6; SFX('bark', { x: a.x, y: .5, z: a.z }); }
  if (a.state === 'ball') { const bx = ball.x - a.x, bz = ball.z - a.z, bd = Math.hypot(bx, bz); a.tx = ball.x + ball.vx * .25; a.tz = ball.z + ball.vz * .25;
    if (bd < .5 + ball.K.r) { const you2 = av && av.active && dAv < 14 ? Math.atan2(av.x - ball.x, av.z - ball.z) : a.yaw, k = Math.min(3.2, 1.2 + dAv * .28); ball.vx = ball.vz = 0; G.world.shove(ball, Math.sin(you2) * k, 1, Math.cos(you2) * k); a.ballT = 3.5; a.greetT = Math.max(a.greetT, 6); a.state = 'follow'; SFX('bark', { x: a.x, y: .5, z: a.z }); } else if (a.timer <= 0 || ball.wet) { a.state = 'follow'; a.ballT = 4; } }
  if (a.state === 'zoom' && a.timer <= 0) { a.state = 'follow'; }
  if (a.state === 'follow') { if (dAv > 12 || (dAv < 1.9 && (!av || av.speed < .2))) { a.state = 'idle'; a.timer = R(2, 5); } else if (avSpd > 2.5) { a.tx = av.x + Math.sin((av.yaw || 0) + .9) * 1.5; a.tz = av.z + Math.cos((av.yaw || 0) + .9) * 1.5; }   // you run: it runs at your side
    else { a.tx = av.x - Math.sin(av.yaw || 0) * 1.4; a.tz = av.z - Math.cos(av.yaw || 0) * 1.4; } }
  if (a.state === 'idle' && a.timer <= 0) { const q = rand();
    if (q < (a.kind === 'iro' ? .45 : .35)) { a.pace = R(.82, 1.08); for (let k = 0; k < 12; k++) { const ang = rand() * 6.283, d = R(1.5, a.roam), x = a.home.x + Math.cos(ang) * d, z = a.home.z + Math.sin(ang) * d; if (!G.blocked(x, z, .8) && !(G.inBeds && G.inBeds(x, z)) && freeFor(x, z, a.rad)) { a.tx = x; a.tz = z; a.state = 'walk'; a.timer = R(4, 9); break; } } }
    else if (q < .8 && a.kind !== 'iro') { a.state = 'eat'; a.timer = R(5, 12); }
    else { a.state = 'rest'; a.timer = R(3, 8); }
    if (a.state === 'idle') a.timer = R(1, 3); }
  if ((a.state === 'eat' || a.state === 'rest') && a.timer <= 0) { a.state = 'idle'; a.timer = R(.5, 2); }
  let target = 0;
  if (a.state === 'walk' || a.state === 'follow' || a.state === 'zoom' || a.state === 'ball') { const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz);
    if (d < .4 || (a.state === 'walk' && a.timer <= 0)) { if (a.state === 'walk') { a.state = 'idle'; a.timer = R(1, 4); } }
    else { const dy = wrap(Math.atan2(dx, dz) - a.yaw); a.yaw += dy * Math.min(1, dt * (a.kind === 'iro' ? 5 : a.kind === 'baka' ? 1.5 : 2.1)); /* a cow comes round slowly, a dog in a moment */ const sw = a.vWalk, sr = a.kind === 'iro' ? S.run : a.vRun; target = a.state === 'zoom' ? sr : a.state === 'ball' ? sr * .92 : a.state === 'follow' && avSpd > 2.5 ? clamp(avSpd * 1.05 + (d > 2 ? .6 : 0), sw, sr) : a.state === 'follow' && d > 4 ? sr * .85 : sw * (a.state === 'follow' ? 1.15 : a.pace);
      if (a.state === 'walk' && d < 1.2) target *= .45 + .55 * d / 1.2;                       // slows down coming up to where it was going
      target *= .35 + .65 * Math.max(0, Math.cos(dy)); } }                                    // and while still turning round to it
  // you are in its way: it stops and waits rather than walking into you (the dog only slows: it is right beside you on purpose)
  if (target > 0 && dAv < a.rad + 1.15) { const hx = Math.sin(a.yaw), hz = Math.cos(a.yaw), into = (hx * (av.x - a.x) + hz * (av.z - a.z)) / Math.max(.01, dAv);
    if (into > .45) { if (dog) target = Math.min(target, .2); else { target = 0; if (a.state === 'walk') a.timer = Math.max(a.timer, .8); } } }
  a.spd += (target - a.spd) * Math.min(1, dt * (a.kind === 'iro' ? (target > a.spd ? 5 : 6) : target > a.spd ? 1.8 : 2.6));             // a big animal gets going gently and stops a little quicker
  if (a.spd > .02) steer(a, dt, a.rad, G.world ? G.world.around(a) : av && av.active ? G.animals.concat(you) : G.animals);   // keeps clear of the others and of you
  // clips: walk / gallop by speed, eat, rest, idle; weights ease so nothing snaps
  if (a.state !== 'react') want = a.spd > (a.vWalk + a.vRun) / 2 ? 'Gallop' : a.spd > .08 ? 'Walk' : a.state === 'eat' ? 'Eating' : a.state === 'rest' ? (a.clips.Idle_2 ? 'Idle_2' : 'Idle') : 'Idle';
  for (const n in a.clips) { const g = a.clips[n], w = a.W[n] = PH.damp(a.W[n] || 0, n === want ? 1 : 0, 6, dt); g.weight = w; }
  if (a.clips.Walk) a.clips.Walk.speedRatio = clamp(a.spd / a.vWalk, .35, 2.2); if (a.clips.Gallop) a.clips.Gallop.speedRatio = clamp(a.spd / a.vRun, .5, a.kind === 'iro' ? 3.4 : 1.6);   // feet that touch the ground stay put; the little dog's legs go faster to keep up with you
  const gy = hFn(a.x, a.z); a.holder.position.set(a.x, gy, a.z); a.holder.rotation.y = a.yaw;
  // on a slope it tilts with the ground under its feet (nose up going uphill)
  const L = S.height * .55, hx = Math.sin(a.yaw), hz = Math.cos(a.yaw), slope = Math.atan2(hFn(a.x + hx * L, a.z + hz * L) - hFn(a.x - hx * L, a.z - hz * L), 2 * L);
  a.pitch = PH.damp(a.pitch, clamp(slope, -.35, .35), 5, dt); a.holder.rotation.x = -a.pitch;
  // it turns its head to look at you when you are close and it isn't busy (eating, walking off, playing)
  const rolls = G.world && G.world.loud(a.x, a.z, 6), eyeX = rolls ? rolls.x : av ? av.x : 0, eyeZ = rolls ? rolls.z : av ? av.z : 0;   // something rolling past is worth a look
  const lookOK = rolls || dAv < (a.kind === 'iro' ? 7 : 6) && (a.state === 'idle' || a.state === 'rest' || (a.state === 'follow' && a.spd < .3)) && (rolls || (av && av.active));
  const want2 = lookOK ? clamp(wrap(Math.atan2(eyeX - a.x, eyeZ - a.z) - a.yaw), -1.1, 1.1) : 0;
  a.look = PH.damp(a.look, want2, lookOK ? 4 : 2.5, dt);
  a.hot.pos.set(a.x, gy + S.height * .6, a.z);
  if ((a.nextVoice -= dt) <= 0) { a.nextVoice = R(30, 75); if (a.kind !== 'iro' || a.state === 'follow' || rand() < .3) SFX(S.sound, { x: a.x, y: gy + S.height, z: a.z }); }
}

/* ---------- itik: ducks and ducklings on the lily pond, built like the chickens ---------- */
function duckParts(white) {
  const body = new MB(), c = white ? ['#f2efe6', '#d9d4c6', '#f0b43a'] : ['#7a5a3a', '#c8a878', '#e0a030'];
  const fl = (u, v) => mixA(rgb(c[0]), rgb(c[1]), clamp((v - .5) * 2, 0, 1));
  body.ellipsoid(0, .09, 0, .1, .075, .16, 14, 10, fl);                                          // a boat-shaped body
  body.ellipsoid(0, .12, -.13, .05, .05, .06, 10, 7, fl);                                        // the tail end, tipped up
  body.tube([new V3(0, .12, .1), new V3(0, .19, .13), new V3(0, .23, .13)], [.04, .03], 10, () => rgb(c[0]));   // neck
  body.ellipsoid(0, .245, .14, .042, .042, .05, 12, 9, () => rgb(white ? c[0] : '#3a5a3a'));   // head (a green head on the brown duck)
  body.ellipsoid(0, .232, .205, .025, .01, .04, 10, 6, () => rgb(c[2]));                        // flat bill
  for (const sd of [-1, 1]) { body.ellipsoid(sd * .03, .255, .165, .006, .006, .006, 6, 5, () => [.03, .02, .02]); body.ellipsoid(sd * .085, .11, -.02, .02, .045, .1, 10, 7, () => shade(rgb(c[0]), .9)); }   // eyes, folded wings
  return part(body);
}
function ducklingPart() {
  const body = new MB(), y = ['#f6d24a', '#fff0a0'];
  body.ellipsoid(0, .045, 0, .045, .04, .06, 12, 9, (u, v) => mixA(rgb(y[0]), rgb(y[1]), clamp((v - .5) * 2, 0, 1)));
  body.ellipsoid(0, .09, .045, .03, .03, .03, 10, 8, () => rgb(y[0]));
  body.ellipsoid(0, .085, .078, .014, .006, .02, 8, 5, () => rgb('#e89a3a'));
  for (const sd of [-1, 1]) body.ellipsoid(sd * .019, .097, .062, .004, .004, .004, 5, 4, () => [.03, .02, .02]);
  return part(body);
}
(function ducks() {
  const P = G.POND; if (!P) return; const WY = -.17;
  const src = [duckParts(true), duckParts(false), ducklingPart()], list = [];
  const mk = (si, k, leader) => { const m = src[si].createInstance('itik'); m.isPickable = false; m.setEnabled(true); G.cast(m);
    const a = { m, kind: 'itik', ang: rand() * 6.283, r: R(.8, P.r - 1.1), spd: R(.12, .2), dir: rand() < .5 ? 1 : -1, dab: 0, ph: rand() * 6.28, leader, small: si === 2 };
    a.hot = { pos: new V3(P.x, WY + .2, P.z), r: a.small ? .2 : .3, kind: 'itik', ref: a }; G.hot.push(a.hot);
    a.react = () => { a.dab = 0; a.burst = 1.5; if (!a.leader && a.tx !== undefined) { const ang = rand() * 6.283; a.tx = P.x + Math.cos(ang) * (P.r - 1.5); a.tz = P.z + Math.sin(ang) * (P.r - 1.5); } SFX('quack', { x: m.position.x, y: WY, z: m.position.z }); list.filter(b => b.leader === a).forEach(b => { b.burst = 1.2; }); };
    if (G.bodies) G.bodies.push({ r: a.small ? .09 : .18, get x() { return a.m.position.x; }, get z() { return a.m.position.z; }, off: () => !a.m.isEnabled(), tag: 'itik' });
    list.push(a); return a; };
  const d1 = mk(0), d2 = mk(1); mk(0); [d1, d1, d1, d2, d2].forEach(L => { const c = mk(2, 0, L); c.ang = L.ang - .3 * L.dir; c.r = L.r; });
  G.ducks = list;
  // where each duck is: start on the old ring, then each one moves freely
  for (const a of list) { a.x = P.x + Math.cos(a.ang) * a.r; a.z = P.z + Math.sin(a.ang) * a.r; a.yaw = rand() * 6.283; a.v = 0; a.push = 0; }
  const inPond = (x, z, m) => Math.hypot(x - P.x, z - P.z) < P.r - m;
  const pickSpot = a => { for (let k = 0; k < 10; k++) { const ang = rand() * 6.283, d = Math.sqrt(rand()) * (P.r - 1.1), x = P.x + Math.cos(ang) * d, z = P.z + Math.sin(ang) * d; if (Math.hypot(x - a.x, z - a.z) > 1.2) { a.tx = x; a.tz = z; return; } } a.tx = P.x; a.tz = P.z; };
  G.systems.add('ducks', (t, dt) => {
    dt = G.faunaKit.dt(dt); const cam = G.camera.position, far = Math.hypot(P.x - cam.x, P.z - cam.z) > 60, av = G.avatar;
    for (const a of list) { a.m.setEnabled(!far); if (far) continue;
      let want, spd;
      if (a.leader) {                                                                        // a duckling: tucked in behind the duck ahead of it in the line
        const line = list.filter(b => b.leader === a.leader), ahead = line.indexOf(a) ? line[line.indexOf(a) - 1] : a.leader, gap = ahead === a.leader ? .42 : .3;
        const fx = ahead.x - Math.sin(ahead.yaw) * gap, fz = ahead.z - Math.cos(ahead.yaw) * gap, d = Math.hypot(fx - a.x, fz - a.z);
        want = Math.atan2(fx - a.x, fz - a.z); spd = Math.min(.9, d * 2.2) * (a.burst > 0 ? 1.4 : 1);
      } else {                                                                               // a mother duck: paddles toward a spot she picked, gliding between strokes
        if (a.tx === undefined || Math.hypot(a.tx - a.x, a.tz - a.z) < .5 || rand() < dt * .05) pickSpot(a);
        if (av && av.active && Math.hypot(av.x - a.x, av.z - a.z) < 2.2) { const ang = Math.atan2(a.x - av.x, a.z - av.z), x = a.x + Math.sin(ang) * 2.5, z = a.z + Math.cos(ang) * 2.5; if (inPond(x, z, 1)) { a.tx = x; a.tz = z; } if (!a.burst || a.burst <= 0) a.burst = .8; }   // you come close: she paddles away
        want = Math.atan2(a.tx - a.x, a.tz - a.z);
        if ((a.push -= dt) <= 0) a.push = R(.5, 1.1);                                          // stroke ... glide ... stroke
        spd = (a.dab > 0 ? 0 : (a.push > .35 ? .26 : .08)) * (a.burst > 0 ? 3 : 1);
        if (!a.burst && a.dab <= 0 && rand() < dt * .06) a.dab = 2.2;
      }
      if (a.burst > 0) a.burst -= dt;
      a.dab = Math.max(0, (a.dab || 0) - dt);
      const dy = wrap(want - a.yaw); a.yaw += clamp(dy, -1, 1) * Math.min(1, dt * (a.small ? 4 : 2));      // water turns are slow and smooth
      a.v += (spd * (.4 + .6 * Math.max(0, Math.cos(dy))) - a.v) * Math.min(1, dt * (spd > a.v ? 2.5 : .8));   // quick to push off, slow to lose way
      let x = a.x + Math.sin(a.yaw) * a.v * dt, z = a.z + Math.cos(a.yaw) * a.v * dt;
      for (const b of list) if (b !== a) { const ox = x - b.x, oz = z - b.z, d = Math.hypot(ox, oz), m = a.small || b.small ? .16 : .3; if (d < m && d > 1e-3) { x += ox / d * (m - d) * .5; z += oz / d * (m - d) * .5; } }   // don't overlap
      const rr = Math.hypot(x - P.x, z - P.z), maxR = P.r - .8; if (rr > maxR) { x = P.x + (x - P.x) / rr * maxR; z = P.z + (z - P.z) / rr * maxR; }
      a.x = x; a.z = z;
      const dip = a.dab > 0 ? Math.sin(Math.min(1, (2.2 - a.dab) / .4) * Math.PI / 2) * (a.dab > .4 ? 1 : a.dab / .4) : 0;   // dabbling: tail up, head under
      const roll = clamp(dy, -1, 1) * a.v * .25, pitch = (a.push > .35 && !a.leader ? -.03 : 0);
      a.m.position.set(x, WY + Math.sin(t * 2 + a.ph) * .006, z); a.m.rotation.set(dip * 1.1 + pitch, a.yaw, Math.sin(t * 1.3 + a.ph) * .03 - roll);
      a.hot.pos.set(x, WY + .15, z);
      if (!a.small && rand() < dt * .02) SFX('quack', { x, y: WY, z });
    }
  }, { order: 61, every: 1 });
})();

/* ---------- put them in the garden ---------- */
const H = G.L.house, door = G.houseLocalToWorld ? G.houseLocalToWorld(2.5, 0, -9.5) : new V3(H.x - 8, 0, H.z);
loadAnimal('iro', spotNear(door.x, door.z, 3, .5), { roam: 7 });
loadAnimal('baka', spotNear(31, -27, 8, 1.4), { roam: 5 });
loadAnimal('kabayo', spotNear(G.L.kubo.x + 7, G.L.kubo.z + 5, 7, 1.4), { roam: 4 });
G.systems.add('animals', (t, dt) => { dt = G.faunaKit.dt(dt); for (const a of G.animals) stepAnimal(a, t, dt); }, { order: 62 });
// head turns, laid on top of the clips: split between the neck and the head, about the animal's own up axis
const _ax = new V3(), _inv = new B.Matrix(), _q = new B.Quaternion();
const turnUp = (n, ang, a) => { if (!n || !n.rotationQuaternion || !n.parent || Math.abs(ang) < 1e-3) return; n.parent.computeWorldMatrix(true); n.parent.getWorldMatrix().invertToRef(_inv);
  a.holder.getWorldMatrix(); V3.TransformNormalToRef(V3.Up(), a.holder.getWorldMatrix(), _ax); V3.TransformNormalToRef(_ax, _inv, _ax); _ax.normalize(); B.Quaternion.RotationAxisToRef(_ax, ang, _q); _q.multiplyToRef(n.rotationQuaternion, n.rotationQuaternion); };
scene.onAfterAnimationsObservable.add(() => { const dt = scene.getEngine().getDeltaTime() / 1000; for (const a of G.animals) { if (!a.holder.isEnabled()) continue;
  if (Math.abs(a.look) >= .01) { a.holder.computeWorldMatrix(true); turnUp(a.neck, a.look * .45, a); turnUp(a.head, a.look * .55, a); }
  // passing from one clip to another (or round the end of one), a hoof or the tip of the tail could snap across in a single frame: no joint may (avatar/actions.js)
  if (!a.calm && G.actions) a.calm = G.actions.calmer(a.holder.getChildTransformNodes(false).filter(n => n.rotationQuaternion && !n.getTotalVertices && !/_end$|^PoleTarget/.test(n.name)), { rate: 70, top: 18 }); if (a.calm) a.calm(dt); } });
})();
