/* =====================================================================
   game/avatar-glb.js - Ikaw's body from a ready-made model, driven by our own movement code
   Model: "Formal" (a girl in a sundress) from Quaternius' Ultimate Modular Women pack, CC0
   (public/assets/avatar/ikaw.gltf + LICENSE.txt). It is rigged and comes with Idle / Walk / Run / Wave clips.
   game/avatar.js still does everything that moves her (physics, facing, lean, sitting, the duyan); this file
     - puts the model on her root node at her height (1.58 m x CONFIG.avatar.scale), recoloured to her config colours
     - blends Idle / Walk / Run by speed, and plays each clip at the speed that keeps the planted foot still
       (the clip's own ground speed is measured once from its foot bones)
     - plays Wave on G; crouching and sitting bend the model's own leg bones after the clips are applied
   The hand-built body in avatar.js is hidden (and its CPU cloth/hair work skipped) once this is ready. ?procavatar=1 keeps it.
   ===================================================================== */
(() => {
const { B, V3, scene, clamp } = G; const A = G.avatar;
if (!A || G.params.has('procavatar') || !B.SceneLoader) return;
const C = G.CONFIG.avatar, HEIGHT = 1.58 * (C.scale || 1) * (G.params.get('story') === '1' ? (C.storyScale || 1) : 1), sm = G.smooth, PH = G.physics;
const holder = new B.TransformNode('ikawBody', scene); holder.parent = A.root;
const lin = hex => B.Color3.FromHexString(hex);
const COLOURS = { Skin: lin(C.skin), Red: lin(C.hair), LimeGreen: lin(C.dress), Gold: lin(C.trim), Brown: lin('#2a1c14') };   // Red = her hair and shoes in this model

B.SceneLoader.ImportMeshAsync(null, '/assets/avatar/', 'ikaw.gltf', scene).then(res => {
  const top = res.meshes[0]; top.parent = holder;
  res.animationGroups.forEach(g => g.stop());
  // one flat standard material per colour (matches the rest of the garden's lighting), shadows on
  const mats = {};
  // per surface: skin with a soft sheen and a warm rim (light scattering through the edges of the face and arms), glossy black hair,
  // matte cotton for the dress, a little shine on the gold and the sandals
  const LOOK = {
    Skin:      { specular: new B.Color3(.16, .12, .1), power: 40, emissive: new B.Color3(.1, .06, .045), rim: [new B.Color3(.42, .25, .17), .5, 2.4] },
    Red:       { specular: new B.Color3(.38, .33, .3), power: 96, emissive: new B.Color3(.025, .02, .02), rim: [new B.Color3(.16, .14, .13), .35, 3] },
    LimeGreen: { specular: new B.Color3(.05, .045, .04), power: 14, emissive: new B.Color3(.08, .06, .055) },
    Gold:      { specular: new B.Color3(.3, .27, .2), power: 48, emissive: new B.Color3(.07, .06, .04) },
    Brown:     { specular: new B.Color3(.2, .17, .14), power: 32, emissive: new B.Color3(.04, .03, .025) },
  };
  res.meshes.forEach(m => { if (!m.material) return; const n = m.material.name, L = LOOK[n] || { specular: new B.Color3(.06, .05, .05), power: 18, emissive: new B.Color3(.07, .055, .05) };
    const mt = mats[n] || (mats[n] = G.mat('ikaw_' + n, { diffuse: COLOURS[n] || (m.material.albedoColor ? m.material.albedoColor.toGammaSpace() : lin('#888888')), specular: L.specular, power: L.power, emissive: L.emissive }));
    if (L.rim && !mt.emissiveFresnelParameters) { const f = new B.FresnelParameters(); f.bias = L.rim[1]; f.power = L.rim[2]; f.leftColor = L.rim[0]; f.rightColor = B.Color3.Black(); mt.emissiveFresnelParameters = f; }
    if (m.material.sideOrientation !== undefined && m.material.sideOrientation !== null) mt.sideOrientation = m.material.sideOrientation;   // glTF faces wind the other way: keep the loader's setting or she renders inside-out (lit from behind)
    m.material = mt; m.isPickable = false; m.receiveShadows = true; G.cast(m); m.alwaysSelectAsActiveMesh = true; });
  // her own soft fill: a warm glow on her surfaces that follows the time of day (a real extra light would recompile every material in the garden)
  const emBase = Object.fromEntries(Object.entries(mats).map(([n, m]) => [n, m.emissiveColor.clone()]));
  const fillK = S => .55 + .9 * (1 - (S.night || 0));
  G.onTime.push(S => { const k = fillK(S); for (const n in mats) mats[n].emissiveColor.copyFrom(emBase[n]).scaleInPlace(k); });
  if (G.state) { const k = fillK(G.state); for (const n in mats) mats[n].emissiveColor.copyFrom(emBase[n]).scaleInPlace(k); }
  // size: bind-pose height -> her height, feet on the ground
  const nodesOf = n => res.transformNodes.find(q => q.name === n);
  const updateAll = () => { top.computeWorldMatrix(true); res.transformNodes.forEach(q => q.computeWorldMatrix(true)); res.meshes.forEach(q => q.computeWorldMatrix(true)); };
  updateAll(); let lo = 1e9, hi = -1e9; res.meshes.forEach(m => { if (!m.getTotalVertices || !m.getTotalVertices()) return; m.refreshBoundingInfo(); const bb = m.getBoundingInfo().boundingBox; lo = Math.min(lo, bb.minimumWorld.y); hi = Math.max(hi, bb.maximumWorld.y); });
  const headMeshes = res.meshes.filter(m => m.getTotalVertices && m.getTotalVertices() && m.getBoundingInfo().boundingBox.minimumWorld.y > lo + .78 * (hi - lo));   // head + hair: hidden in first person
  const rs = A.root.scaling.y || 1, base = holder.getAbsolutePosition().y, s = HEIGHT / Math.max(.1, hi - lo); holder.scaling.setAll(s); holder.position.y = -(lo - base) / rs * s;
  const bone = {}; ['Hips', 'Abdomen', 'UpperLeg.L', 'UpperLeg.R', 'LowerLeg.L', 'LowerLeg.R', 'Foot.L', 'Foot.R', 'Torso', 'Chest', 'Neck', 'Head', 'Shoulder.L', 'Shoulder.R', 'UpperArm.L', 'UpperArm.R', 'LowerArm.L', 'LowerArm.R', 'Wrist.L', 'Wrist.R'].forEach(n => bone[n] = nodesOf(n));
  A.glbBone = bone; A.glbHolder = holder;                                                     // for props (a bayong, the journal, a lamp) and poses layered on by story/ikaw-story.js
  // clips
  const clip = n => res.animationGroups.find(g => g.name === n);
  const G_ = { idle: clip('Idle_Neutral') || clip('Idle'), walk: clip('Walk'), run: clip('Run'), wave: clip('Wave'), interact: clip('Interact') };
  A.glbClips = G_;
  A.interact = () => { const g = G_.interact; if (!g) return 0; g.goToFrame(g.from); const fps = g.targetedAnimations[0].animation.framePerSecond || 30; return A.interactT = (g.to - g.from) / fps; };   // play the model's own "Interact" clip once (reaching down to a flower)
  // measure how fast each locomotion clip moves the ground under the planted foot (m/s at her size), so playback can match her real speed
  const measure = g => { if (!g || !bone['Foot.L']) return 0; g.start(true, 1); g.pause(); const f0 = g.from, f1 = g.to, fps = g.targetedAnimations[0].animation.framePerSecond, N = 48; let dist = 0, time = 0, last = null;
    for (let i = 0; i <= N; i++) { g.goToFrame(f0 + (f1 - f0) * i / N); updateAll(); const inv = B.Matrix.Invert(holder.getWorldMatrix()), pl = B.Vector3.TransformCoordinates(bone['Foot.L'].getAbsolutePosition(), inv), pr = B.Vector3.TransformCoordinates(bone['Foot.R'].getAbsolutePosition(), inv), low = pl.y < pr.y ? 0 : 1, p = low ? pr : pl;
      if (last && last.low === low) { dist += Math.abs(p.z - last.p.z) * s; time += (f1 - f0) / N / fps; } last = { low, p }; }
    g.stop(); return time > 0 ? dist / time : 0; };
  const vWalk = measure(G_.walk) || 1.3, vRun = measure(G_.run) || 3.6;
  if (G.params.has('perf')) console.log('IKAW clip speeds walk=' + vWalk.toFixed(2) + ' run=' + vRun.toFixed(2) + ' scale=' + s.toFixed(3));
  Object.values(G_).forEach(g => { if (g) { g.start(true, 1); g.weight = 0; } }); if (G_.idle) G_.idle.weight = 1;
  // hide the hand-built body and switch
  A.glb = true; (A.procMeshes || []).forEach(m => m.setEnabled(false));
  A.onView = v => headMeshes.forEach(m => m.setEnabled(v === 'third')); A.onView(A.view);

  const W = { idle: 1, walk: 0, run: 0, wave: 0, interact: 0 }; let lastWave = 0;
  G.systems.add('ikawBody', (t, dt) => {
    if (!A.active) return;
    const hv = A.speed || 0, m = clamp(Math.max(A.gm || 0, .45 * (A.turnK || 0)), 0, 1), runK = sm(C.walk + .3, C.run, hv), air = A.grounded ? 0 : 1, sit = A.seat ? clamp(A.sitK || 0, 0, 1) : 0;
    if ((A.waveT || 0) > lastWave + .5 && G_.wave) G_.wave.goToFrame(G_.wave.from);              // a new wave starts at the beginning
    lastWave = A.waveT || 0; const waving = lastWave > 0 ? 1 : 0;
    A.interactT = Math.max(0, (A.interactT || 0) - dt); const inter = A.interactT > 0 && G_.interact ? 1 : 0;   // the one-shot Interact clip (story: examining a flower)
    const tgt = { walk: (1 - runK) * m * (1 - sit) * (1 - inter), run: runK * m * (1 - sit) * (1 - inter), wave: waving * (1 - m * .6) * (1 - sit) * (1 - inter), interact: inter * (1 - sit), idle: 0 }; tgt.idle = Math.max(0, 1 - tgt.walk - tgt.run - tgt.wave - tgt.interact);
    for (const k in W) { W[k] = PH.damp(W[k], tgt[k], k === 'interact' || W.interact > .02 ? 4 : 10, dt); if (G_[k]) G_[k].weight = W[k]; }   // the reach blends in and out slowly
    if (G_.walk) G_.walk.speedRatio = clamp(hv > .2 ? hv / vWalk : (A.turnK > .05 ? .7 : 1), .45, 2.7) * (air ? .3 : 1);
    if (G_.run) G_.run.speedRatio = clamp(hv > .2 ? hv / vRun : 1, .5, 2.4) * (air ? .3 : 1);
    // keep walk and run in step so the blend between them never scissors the legs
    if (G_.walk && G_.run && W.walk > .02 && W.run > .02) { const wa = G_.walk.animatables[0], ra = G_.run.animatables[0]; if (wa && ra) { const fw = (wa.masterFrame - G_.walk.from) / (G_.walk.to - G_.walk.from); ra.goToFrame(G_.run.from + fw * (G_.run.to - G_.run.from)); } }
  }, { order: 7 });

  // arm guard: her body is an ellipse in her own frame (wider than deep) from the hips to the chest; if an elbow, the middle of a forearm or a
  // wrist ends up inside it (the clips, the walk swing or a story pose), the upper arm is turned out from the shoulder a step at a time until it clears
  const Zx = new V3(0, 0, 1), qg = new B.Quaternion(), CHAIN = ['Hips', 'Abdomen', 'Torso', 'Chest'], guardSign = {}, _p = new V3();
  const upd = names => names.forEach(n => bone[n] && bone[n].computeWorldMatrix(true));
  const turnOut = (b, ang) => { B.Quaternion.RotationAxisToRef(Zx, ang, qg); b.rotationQuaternion.multiplyInPlace(qg); };
  A.armInside = s => {                                                                       // how deep the arm is inside the body ellipse (0 = clear)
    const sc = A.root.scaling.x || 1, hip = bone['Hips'].getAbsolutePosition(), ch = bone['Chest'].getAbsolutePosition(), cy = Math.cos(A.yaw), sy = Math.sin(A.yaw), ax = .19 * sc, az = .13 * sc, r = .035 * sc;
    let worst = 0; const el = bone['LowerArm.' + s].getAbsolutePosition(), wr = bone['Wrist.' + s].getAbsolutePosition();
    for (const p of [el, V3.LerpToRef(el, wr, .5, _p).clone(), wr]) { if (p.y < hip.y - .3 * sc || p.y > ch.y + .12 * sc) continue;
      const dx = p.x - hip.x, dz = p.z - hip.z, lx = dx * cy - dz * sy, lz = dx * sy + dz * cy, e = Math.hypot(lx / (ax + r), lz / (az + r)); if (e < 1) worst = Math.max(worst, 1 - e); }
    return worst; };
  // A.swing(name, 'fwd' | 'out', ang): turn a bone in HER frame, whatever its own axes are. 'fwd' brings the hand forward / up in front
  // of her (about her right axis), 'out' moves it away from her side (about her forward axis). Which sign does that is measured once on
  // the real model by trying a small turn and watching where the wrist goes, so an arm can never be bent backward by mistake.
  const qs = new B.Quaternion(), _ax = new V3(), _inv = new B.Matrix(), swingSign = {};
  const armOf = n => n.endsWith('.L') ? 'L' : 'R', chainFrom = n => { const s2 = armOf(n), all = ['Shoulder.' + s2, 'UpperArm.' + s2, 'LowerArm.' + s2, 'Wrist.' + s2]; return all.slice(all.indexOf(n)); };
  const herFrame = p => { const hip = bone['Hips'].getAbsolutePosition(), cy = Math.cos(A.yaw), sy = Math.sin(A.yaw), dx = p.x - hip.x, dz = p.z - hip.z; return { lx: dx * cy - dz * sy, lz: dx * sy + dz * cy }; };
  function rawSwing(n, kind, ang) { const b = bone[n]; if (!b || !b.rotationQuaternion || !b.parent) return;
    const cy = Math.cos(A.yaw), sy = Math.sin(A.yaw); if (kind === 'fwd') _ax.set(cy, 0, -sy); else _ax.set(sy, 0, cy);   // her right axis / her forward axis (world)
    b.parent.getWorldMatrix().invertToRef(_inv); V3.TransformNormalToRef(_ax, _inv, _ax); _ax.normalize();
    B.Quaternion.RotationAxisToRef(_ax, ang, qs); qs.multiplyToRef(b.rotationQuaternion, b.rotationQuaternion); }   // rotate in the parent's space
  A.swing = (n, kind, ang) => { if (!bone[n] || Math.abs(ang) < 1e-4) return; const key = n + kind, s2 = armOf(n), w = bone['Wrist.' + s2];
    if (!swingSign[key]) { upd(CHAIN); upd(chainFrom(n)); const f0 = herFrame(w.getAbsolutePosition()); rawSwing(n, kind, .2); upd(chainFrom(n)); const f1 = herFrame(w.getAbsolutePosition()); rawSwing(n, kind, -.2);
      swingSign[key] = kind === 'fwd' ? (f1.lz >= f0.lz ? 1 : -1) : ((Math.abs(f1.lx) >= Math.abs(f0.lx)) ? 1 : -1); }
    rawSwing(n, kind, swingSign[key] * ang); };
  // arm guard: the correction is a spring per arm, applied as an OUTWARD swing only (never backward); it rises quickly when the arm is
  // inside her body and lets go slowly once it is clear, so the arm eases out and back instead of stepping every frame
  const corr = { L: G.physics.spring(0), R: G.physics.spring(0) }; let lastT = performance.now();
  function armGuard() {
    if (!A.glb || !A.active || !bone['Hips'] || !bone['Chest']) return; upd(CHAIN);
    const now = performance.now(), dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
    for (const s of ['L', 'R']) { if (!bone['UpperArm.' + s] || !bone['Wrist.' + s]) continue;
      const arm = ['Shoulder.' + s, 'UpperArm.' + s, 'LowerArm.' + s, 'Wrist.' + s], c = corr[s];
      upd(arm); A.swing('UpperArm.' + s, 'out', c.x); upd(arm);                                   // last frame's correction first
      const d = A.armInside(s), want = d > 0 ? Math.min(.5, c.x + d * 1.6 + .03) : Math.max(0, c.x - .25 * dt);
      const before = c.x; G.physics.stepSpring(c, want, d > 0 ? 18 : 4, 1, dt); c.x = Math.max(0, Math.min(.5, c.x));
      A.swing('UpperArm.' + s, 'out', c.x - before); }
  }
  // crouch and sit: bend the model's own leg bones after the clips have posed it (eased by avatar.js: A.crouch, A.sitK)
  const qx = new B.Quaternion(), X = new V3(1, 0, 0);
  const bend = (n, ang) => { const b = bone[n]; if (!b || !b.rotationQuaternion || Math.abs(ang) < 1e-4) return; B.Quaternion.RotationAxisToRef(X, ang, qx); b.rotationQuaternion.multiplyInPlace(qx); };
  const K = { thigh: G.params.has('ikawflip') ? 1 : -1 };                                     // bend direction of the leg bones (dev switch to flip)
  scene.onAfterAnimationsObservable.add(() => {
    if (!A.glb || !A.active) return;
    const ck = G.ease.inOutSine(clamp(A.crouch || 0, 0, 1)), sk = A.seat ? G.ease.inOutSine(clamp(A.sitK || 0, 0, 1)) : 0;
    const lounge = A.seat && A.seat.lounge, th = (.95 * ck) * (1 - sk) + (lounge ? 1.75 : 1.5) * sk, kn = (1.7 * ck) * (1 - sk) + (lounge ? .22 : 1.5) * sk, ft = (.75 * ck) * (1 - sk);   // in the duyan the legs lie out along the cloth
    for (const sd of ['L', 'R']) { bend('UpperLeg.' + sd, K.thigh * th); bend('LowerLeg.' + sd, -K.thigh * kn); bend('Foot.' + sd, K.thigh * ft); }
    if (A.afterPose) A.afterPose(bone, bend);                                                 // poses layered on top of the clips by other modules (reading the journal, looking at Lola)
    armGuard();                                                                               // last: no hand or forearm inside her body, whatever the clips and poses did
    // lower the body: crouch ~26 cm; seated, the hips come down onto the seat
    let drop = .26 * ck * (1 - sk);
    if (sk > 0) { const st = A.seat, gy = A.y, hipH = .93 * HEIGHT / 1.58; drop = (hipH - (st.y - gy) - .02) * sk; }   // first guess from the standing hip height
    holder._offY = holder._offY || 0;
    holder.position.y = (holder._baseY ?? (holder._baseY = holder.position.y)) - drop / (A.root.scaling.y || 1) + holder._offY;
    // a barrier under her: seated, the hip JOINT must stay a hand's width above the seat (what she sits on is below the joint),
    // so measure it and lift or lower the body until it does: she sits on the chair, never in it
    if (A.seat && sk > .3 && bone['Hips']) { holder.computeWorldMatrix(true); bone['Hips'].computeWorldMatrix(true); const want = A.seat.y + .1 * HEIGHT / 1.58, hy = bone['Hips'].getAbsolutePosition().y;
      holder._offY += (want - hy) / (A.root.scaling.y || 1) * .5 * sk; }
    else holder._offY *= .8;
    // seated: measure where her hips really are and slide the body so they sit in the middle of the seat, a little forward of the back
    // (the model's hips are not over its root, so without this she sits into the backrest or off the edge)
    const hb = holder._baseXZ || (holder._baseXZ = { x: holder.position.x, z: holder.position.z }); holder._off = holder._off || { x: 0, z: 0 };
    if (A.seat && sk > .3 && bone['Hips']) { const st = A.seat, fw = st.lounge ? 0 : .05, tx = st.x + Math.sin(st.yaw) * fw, tz = st.z + Math.cos(st.yaw) * fw;
      holder.computeWorldMatrix(true); bone['Hips'].computeWorldMatrix(true); const hp = bone['Hips'].getAbsolutePosition(), dx = tx - hp.x, dz = tz - hp.z, cy = Math.cos(A.yaw), sy = Math.sin(A.yaw), rs = A.root.scaling.x || 1;
      holder._off.x += (dx * cy - dz * sy) / rs * .5; holder._off.z += (dx * sy + dz * cy) / rs * .5; }
    else { holder._off.x *= .8; holder._off.z *= .8; }
    holder.position.x = hb.x + holder._off.x; holder.position.z = hb.z + holder._off.z;
  });
}).catch(e => console.warn('[ikaw] glTF body not loaded, keeping the hand-built one:', e && e.message));
})();
