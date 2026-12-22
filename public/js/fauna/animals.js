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
  iro:    { file: 'iro.glb',    height: .55, colours: { Main: '#a8743a', Main_Light: '#e3c79c', Black: '#2a1c14' }, walk: 1.0, run: 3.6, rad: .35, sound: 'bark' },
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
    let [lo, hi] = bonesY(); const k = S.height / Math.max(1e-4, (hi - lo) * 1.08); root.scaling.scaleInPlace(k); [lo, hi] = bonesY(); root.position.y -= lo - holder.getAbsolutePosition().y - .02 * S.height;
    const clips = {}; inst.animationGroups.forEach(g => { g.stop(); const n = g.name.replace(kind + '_', '').replace(/^.*\|/, ''); clips[n] = g; });
    ['Idle', 'Idle_2', 'Eating', 'Walk', 'Gallop', 'Idle_HitReact_Left', 'Jump_ToIdle', 'Idle_Headlow'].forEach(n => { if (clips[n]) { clips[n].start(true, 1); clips[n].weight = n === 'Idle' ? 1 : 0; } });
    const [x, z] = home, a = { kind, holder, clips, x, z, yaw: rand() * 6.28, spd: 0, state: 'idle', timer: R(1, 4), home: { x, z }, rad: S.rad, W: {}, roam: opts.roam || 6, react: null, nextVoice: R(25, 60) };
    a.hot = { pos: new V3(x, S.height * .7, z), r: S.height * .55, kind, ref: a }; G.hot.push(a.hot);
    a.react = () => { a.state = 'react'; a.timer = kind === 'iro' ? 1.4 : 1.6; a.spd = 0; a.oneShot = clips[kind === 'iro' ? 'Jump_ToIdle' : 'Idle_HitReact_Left']; if (a.oneShot) a.oneShot.goToFrame(a.oneShot.from); SFX(S.sound, { x: a.x, y: S.height, z: a.z }); };
    // its body, for the player to bump into: a box along its spine that turns with it
    const BODY = { iro: [.17, .42], baka: [.42, 1.0], kabayo: [.36, 1.08] }[kind];
    if (BODY && G.bodies) G.bodies.push({ box: true, hw: BODY[0], hd: BODY[1], get x() { return a.x; }, get z() { return a.z; }, get yaw() { return a.yaw; }, off: () => !a.holder.isEnabled(), tag: kind });
    G.animals.push(a); con.removeAllFromScene && 0; return a;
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
  if (a.state === 'zoom' && a.timer <= 0) { a.state = 'follow'; }
  if (a.state === 'follow') { if (dAv > 12 || (dAv < 1.9 && (!av || av.speed < .2))) { a.state = 'idle'; a.timer = R(2, 5); } else if (avSpd > 2.5) { a.tx = av.x + Math.sin((av.yaw || 0) + .9) * 1.5; a.tz = av.z + Math.cos((av.yaw || 0) + .9) * 1.5; }   // you run: it runs at your side
    else { a.tx = av.x - Math.sin(av.yaw || 0) * 1.4; a.tz = av.z - Math.cos(av.yaw || 0) * 1.4; } }
  if (a.state === 'idle' && a.timer <= 0) { const q = rand();
    if (q < (a.kind === 'iro' ? .45 : .35)) { for (let k = 0; k < 12; k++) { const ang = rand() * 6.283, d = R(1.5, a.roam), x = a.home.x + Math.cos(ang) * d, z = a.home.z + Math.sin(ang) * d; if (!G.blocked(x, z, .8) && !(G.inBeds && G.inBeds(x, z)) && freeFor(x, z, a.rad)) { a.tx = x; a.tz = z; a.state = 'walk'; a.timer = R(4, 9); break; } } }
    else if (q < .8 && a.kind !== 'iro') { a.state = 'eat'; a.timer = R(5, 12); }
    else { a.state = 'rest'; a.timer = R(3, 8); }
    if (a.state === 'idle') a.timer = R(1, 3); }
  if ((a.state === 'eat' || a.state === 'rest') && a.timer <= 0) { a.state = 'idle'; a.timer = R(.5, 2); }
  let target = 0;
  if (a.state === 'walk' || a.state === 'follow' || a.state === 'zoom') { const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz);
    if (d < .4 || (a.state === 'walk' && a.timer <= 0)) { if (a.state === 'walk') { a.state = 'idle'; a.timer = R(1, 4); } }
    else { const dy = wrap(Math.atan2(dx, dz) - a.yaw); a.yaw += dy * Math.min(1, dt * 4); target = a.state === 'zoom' ? S.run : a.state === 'follow' && avSpd > 2.5 ? clamp(avSpd * 1.05 + (d > 2 ? .6 : 0), S.walk, S.run) : a.state === 'follow' && d > 4 ? S.run : S.walk * (a.state === 'follow' ? 1.3 : 1); } }
  // you are in its way: it stops and waits rather than walking into you (the dog only slows: it is right beside you on purpose)
  if (target > 0 && dAv < a.rad + 1.15) { const hx = Math.sin(a.yaw), hz = Math.cos(a.yaw), into = (hx * (av.x - a.x) + hz * (av.z - a.z)) / Math.max(.01, dAv);
    if (into > .45) { if (dog) target = Math.min(target, .2); else { target = 0; if (a.state === 'walk') a.timer = Math.max(a.timer, .8); } } }
  a.spd += (target - a.spd) * Math.min(1, dt * 3);
  if (a.spd > .02) steer(a, dt, a.rad, av && av.active ? G.animals.concat(you) : G.animals);   // keeps clear of the others and of you
  // clips: walk / gallop by speed, eat, rest, idle; weights ease so nothing snaps
  if (a.state !== 'react') want = a.spd > S.walk * 1.6 ? 'Gallop' : a.spd > .12 ? 'Walk' : a.state === 'eat' ? 'Eating' : a.state === 'rest' ? (a.clips.Idle_2 ? 'Idle_2' : 'Idle') : 'Idle';
  for (const n in a.clips) { const g = a.clips[n], w = a.W[n] = PH.damp(a.W[n] || 0, n === want ? 1 : 0, 6, dt); g.weight = w; }
  if (a.clips.Walk) a.clips.Walk.speedRatio = clamp(a.spd / S.walk, .5, 1.8); if (a.clips.Gallop) a.clips.Gallop.speedRatio = clamp(a.spd / S.run, .6, 1.5);
  const gy = hFn(a.x, a.z); a.holder.position.set(a.x, gy, a.z); a.holder.rotation.y = a.yaw;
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
    a.react = () => { a.dab = 0; a.spd = .9; a.burst = 1.5; SFX('quack', { x: m.position.x, y: WY, z: m.position.z }); list.filter(b => b.leader === a).forEach(b => { b.spd = .7; b.burst = 1.2; }); };
    if (G.bodies) G.bodies.push({ r: a.small ? .09 : .18, get x() { return a.m.position.x; }, get z() { return a.m.position.z; }, off: () => !a.m.isEnabled(), tag: 'itik' });
    list.push(a); return a; };
  const d1 = mk(0), d2 = mk(1); mk(0); [d1, d1, d1, d2, d2].forEach(L => { const c = mk(2, 0, L); c.ang = L.ang - .3 * L.dir; c.r = L.r; });
  G.ducks = list;
  G.systems.add('ducks', (t, dt) => {
    dt = G.faunaKit.dt(dt); const cam = G.camera.position, far = Math.hypot(P.x - cam.x, P.z - cam.z) > 60;
    for (const a of list) { a.m.setEnabled(!far); if (far) continue;
      if (a.burst > 0) { a.burst -= dt; if (a.burst <= 0) a.spd = R(.12, .2); }
      if (a.leader) { const L = a.leader; a.dir = L.dir; a.r += (L.r - a.r) * Math.min(1, dt); const want = L.ang - (.35 + .12 * list.indexOf(a) % 3) * L.dir; a.ang += wrap(want - a.ang) * Math.min(1, dt * 1.5); }   // ducklings in a line behind their mother
      else { a.ang += a.dir * a.spd * dt / Math.max(.6, a.r); a.r += Math.sin(t * .2 + a.ph) * dt * .15; a.r = clamp(a.r, .7, P.r - 1); if (rand() < dt * .03) a.dir *= -1; if (!a.burst && rand() < dt * .08) a.dab = 2.2; }
      a.dab = Math.max(0, a.dab - dt);
      const x = P.x + Math.cos(a.ang) * a.r, z = P.z + Math.sin(a.ang) * a.r, yaw = Math.atan2(-Math.sin(a.ang) * a.dir, Math.cos(a.ang) * a.dir) ;
      const dip = a.dab > 0 ? Math.sin(Math.min(1, (2.2 - a.dab) / .4) * Math.PI / 2) * (a.dab > .4 ? 1 : a.dab / .4) : 0;   // dabbling: tail up, head under
      a.m.position.set(x, WY + Math.sin(t * 2 + a.ph) * .006, z); a.m.rotation.set(dip * 1.1, yaw, Math.sin(t * 1.3 + a.ph) * .04);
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
})();
