/* =====================================================================
   story/people-body.js - bodies for Nang Iday, Bebe and Lola Almira, in Ikaw's art style
   Models: assets/people/*.glb, mixed from the same CC0 pack as Ikaw (Quaternius, Ultimate Modular Women; see scripts/assets/build-people.mjs).
   story/people.js and story/lola.js keep deciding what they DO: their jointed figures wash, sweep, thread, point, nod and turn to you with
   springs. Here that acting is worn by a real body: its elbows and hands go where the figure's elbows and hands are, its back and head
   turn the same way, and standing people breathe, shift their weight and talk with clips from the motion library (avatar/motion.js).
   If a model cannot be loaded, the simple figure stays: nobody is ever missing.
   ===================================================================== */
(() => {
const { B, V3, scene, clamp } = G, PH = G.physics;
if (!G.people || !G.skeletons || G.params.has('oldpeople')) return;
const hex = h => B.Color3.FromHexString(h), flat = {};
// one flat material per colour, lit like Ikaw's: soft skin, matte cotton, a little light of their own that follows the day
const LOOK = { Skin: [.08, 28, .18], Hair: [.24, 46, .24], Sole: [.12, 24, .04], Eye: [.5, 120, .02], Frame: [.4, 90, .02] };
function mat(name, colour) { const k = name + colour; if (flat[k]) return flat[k]; const [sp, pw, em] = LOOK[name] || [.04, 14, .075], c = hex(colour);
  const m = flat[k] = G.mat('people_' + k, { diffuse: c.scale(name === 'Skin' ? .86 : .8), specular: new B.Color3(sp, sp * .9, sp * .8), power: pw, emissive: c.scale(em * 1.6) }); m._em = m.emissiveColor.clone(); G.softSun(m); return m; }
const glow = S => { const k = .5 + .9 * (1 - (S.night || 0)); for (const n in flat) flat[n].emissiveColor.copyFrom(flat[n]._em).scaleInPlace(k); };
G.onTime.push(glow);

const _d = new V3(), _w = new V3(), _ax = new V3(), _inv = new B.Matrix(), _q = new B.Quaternion();
const pos = n => { n.computeWorldMatrix(true); return n.getAbsolutePosition(); };
// turn a bone about a world axis; aim a bone so that its child points at a place
function turn(b, ax, ang) { if (!b || Math.abs(ang) < 1e-4) return; const P = b.parent.computeWorldMatrix(true), s = P.determinant() < 0 ? -1 : 1; P.invertToRef(_inv); V3.TransformNormalToRef(ax, _inv, _ax); _ax.normalize(); B.Quaternion.RotationAxisToRef(_ax, ang * s, _q); _q.multiplyToRef(b.rotationQuaternion, b.rotationQuaternion); b.computeWorldMatrix(true); }
function aim(b, child, at, k) { if (!b || !child || k < .01) return; const p = pos(b).clone(); pos(child).subtractToRef(p, _d); at.subtractToRef(p, _w); if (_d.length() < 1e-5 || _w.length() < 1e-5) return; _d.normalize(); _w.normalize(); const ax = V3.Cross(_d, _w); if (ax.length() < 1e-5) return; turn(b, ax.normalize(), Math.acos(clamp(V3.Dot(_d, _w), -1, 1)) * k); }

const turnHead = (b, axis, ang) => heads(b, axis, ang); let heads = () => { };                    // set for whoever is being posed
/* one person: { file, colours, parent (their root), size (scale inside it), y, hide (the figure's meshes), clips, act(rig, t, dt) } */
async function wear(o) {
  const res = await B.SceneLoader.ImportMeshAsync(null, '/assets/people/', o.file + '.glb', scene), top = res.meshes[0];
  const holder = new B.TransformNode('body_' + o.file, scene); holder.parent = o.parent; top.parent = holder; holder.setEnabled(false);
  holder.scaling.setAll(o.size); holder.position.set(0, o.y || 0, o.z || 0);
  res.meshes.slice().forEach(m => { if (!m.getTotalVertices || !m.getTotalVertices() || !m.material) return; if (m.material.name === 'Hair' && o.face.style) { m.dispose(); res.meshes.splice(res.meshes.indexOf(m), 1); return; } const side = m.material.sideOrientation, mt = mat(m.material.name, o.colours[m.material.name] || '#ff00ff'); if (side !== undefined && side !== null) mt.sideOrientation = side; m.material = mt; m.isPickable = false; m.receiveShadows = true; G.cast(m); m.alwaysSelectAsActiveMesh = false;
    m.refreshBoundingInfo({ applySkeleton: true }); });
  if (G.state) glow(G.state);
  const bone = G.skeletons.byNames(res.transformNodes), skinM = res.meshes.find(m => m.material && /Skin/.test(m.material.name)), face = G.face.attach({ head: bone.Head, neck: bone.Neck, bindOf: G.motion.restOf(top), side: skinM.material.sideOrientation, size: o.head || 1, neckMat: skinM.material, look: { skin: o.colours.Skin, hair: o.colours.Hair, ...o.face } }); res.transformNodes.forEach(q => { if (!q.rotationQuaternion) q.rotationQuaternion = B.Quaternion.FromEulerVector(q.rotation); });
  const clips = o.clips ? await G.motion.retarget({ res, top, node: n => bone[n], clips: o.clips, name: o.file }) : {}, rest = new Map(Object.values(bone).map(q => [q, q.rotationQuaternion.clone()])), W = {};
  for (const k in clips) { clips[k].start(true, 1); clips[k].goToFrame(clips[k].from + (clips[k].to - clips[k].from) * (o.phase || 0)); clips[k].weight = W[k] = k === 'idle' ? 1 : 0; }
  const rig = { o, holder, face, bone, clips, W, awake: true, right: new V3(1, 0, 0), fwd: new V3(0, 0, 1), up: V3.Up() };
  (o.hide || []).forEach(m => m.setEnabled(false)); holder.setEnabled(true);
  scene.onAfterAnimationsObservable.add(() => {
    // far away they stand still (their clips are paused): nothing is hidden, it only costs less
    const c = scene.activeCamera.position, r = o.parent.getAbsolutePosition(), near = Math.hypot(c.x - r.x, c.z - r.z) < (G.qLevel ? 34 : 24); if (near !== rig.awake) { rig.awake = near; for (const k in clips) near ? clips[k].play(true) : clips[k].pause(); if (!near) return; } if (!near) return;
    const dt = Math.min(.1, scene.getEngine().getDeltaTime() / 1000); if (!o.clips) for (const [q, r0] of rest) q.rotationQuaternion.copyFrom(r0);
    const y = o.yaw(); heads = rig.turn || (rig.turn = G.actions.turner({ get yaw() { return o.yaw(); } })); rig.right.set(Math.cos(y), 0, -Math.sin(y)); rig.fwd.set(Math.sin(y), 0, Math.cos(y)); o.act(rig, G.clock, dt); if (G.headFollow) G.headFollow(rig.hf || (rig.hf = {}), rig.look && rig.look.near ? rig.look.gaze : null, turnHead, rig.bone, dt, .8); face.step(dt, rig.look || {});
    for (const k in W) clips[k].weight = W[k];
  });
  return rig;
}
// the figure's back, neck and head, worn by the body (pitch, yaw, roll in its own frame)
function back(R, torso, neck, head, k = 1) { const b = R.bone, t = torso.rotation;
  for (const [n, w] of [['Abdomen', .4], ['Torso', .3], ['Chest', .3]]) { turn(b[n], R.right, t.x * w * k); turn(b[n], R.up, t.y * w); turn(b[n], R.fwd, t.z * w); }
  for (const [q, n] of [[neck, 'Neck'], [head, 'Head']]) { turn(b[n], R.up, q.rotation.y); turn(b[n], R.right, q.rotation.x); turn(b[n], R.fwd, q.rotation.z); } }
const _e = new V3(), _h = new V3();
// arms: elbow and hand where the figure has them (side -1 = its left as built, x < 0)
function arm(R, side, el, hand, k) { const s = side < 0 ? 'L' : 'R', b = R.bone; if (k < .01) return; el.computeWorldMatrix(true); _e.copyFrom(el.getAbsolutePosition()); V3.TransformCoordinatesToRef(hand, el.getWorldMatrix(), _h);
  aim(b['UpperArm.' + s], b['LowerArm.' + s], _e, k); aim(b['LowerArm.' + s], b['Wrist.' + s], _h, k); }

/* ---------- Nang Iday and Bebe: standing, on idle and talking clips; their chores and gestures take the arms over when they happen ---------- */
const HAND = new V3(0, -.25, .025);
function standing(P, name, file, colours, extra, face) {
  let ka = 0; const meshes = P.root.getChildMeshes(false).slice();
  return wear({ file, colours, face, head: extra.head, parent: P.root, size: extra.size, hide: meshes, clips: ['idle', 'talk', 'jump'], phase: extra.phase, yaw: () => P.yaw,
    act(R, t, dt) {
      const talking = G.talkName === name, busy = P.arms.some(a => Math.abs(a.sh.rotation.x) > .14 || Math.abs(a.el.rotation.x) > .2) || Math.abs(P.gest.x) > .05, hop = clamp(P.hips.position.y - .82, 0, .3);
      ka = PH.damp(ka, busy ? 1 : 0, 7, dt); const k = G.ease.inOutSine(clamp(ka, 0, 1));
      R.W.talk = PH.damp(R.W.talk || 0, talking ? .9 * (1 - k) : 0, 5, dt); if (R.clips.jump) R.W.jump = PH.damp(R.W.jump || 0, hop > .01 ? .5 : 0, 12, dt); R.W.idle = 1 - R.W.talk - (R.W.jump || 0);
      R.holder.position.y = hop; back(R, P.torso, P.neck, P.head); for (const a of P.arms) arm(R, a.sx, a.el, HAND, k);
      const gy = P.root.position.y + .02; if (!P.held) G.footing(file, R.bone, gy, G.hFn, hop > .01 ? 0 : 1, dt, d => { R.holder.position.y += d / P.root.scaling.y; R.holder.computeWorldMatrix(true); }); } })
    .then(r => { P.body = r; return r; });
}
const seatedLola = L => { const n = q => scene.getTransformNodeByName(q), hide = ['lolaChest', 'lolaFace', 'lolaUA-1', 'lolaUA1', 'lolaFA-1', 'lolaFA1', 'lolaMouthIn'].map(q => scene.getMeshByName(q)).filter(Boolean), torso = n('lolaTorso'), neck = n('lolaNeck'), els = [[-1, n('lolaEl-1')], [1, n('lolaEl1')]];
  return wear({ file: 'lola', colours: { Skin: '#b5835f', Hair: '#ece8e0', Eye: '#6d6a6c', Frame: '#241c18', Blouse: '#f0ead9', Shawl: '#6b8064' }, face: { lips: '#a8665c', iris: '#6e6259', style: 'bun', bun: .92, strands: 30, volume: .85, part: 0, locks: 1, lockLen: .7, haze: .24, age: .85, blush: .6, smile: .7, kind: .1, lashes: .0005, flick: 0, eyes: .92, open: .8, full: .8, brow: '#cfc8bc', lash: '#6b5a50', glasses: '#2c2019' }, parent: L.root, size: .84, y: -.745, z: -.095, hide, yaw: () => { L.root.computeWorldMatrix(true); return L.root.rotation.y; },
    act(R) { back(R, torso, neck, L.head); for (const [sx, el] of els) arm(R, sx, el, new V3(-sx * .06, -.045, .19), 1); } }).then(r => { L.body = r; return r; }); };

const P = G.people, all = [
  standing(P.iday, 'Nang Iday', 'iday', { Skin: '#a97752', Hair: '#291b15', Eye: '#1c120c', Dress: '#6787ad', Sole: '#33598c', Towel: '#ede7d6' }, { size: .902, phase: 0 }, { lips: '#a4574c', iris: '#4a2a14', style: 'bun', strands: 26, part: -.2, ribbon: '#c8553d', age: .25, blush: .45, smile: .55, kind: .08, lashes: .0009, eyes: .95, full: 1.05, studs: '#e0b04a' }),
  standing(P.bebe, 'Bebe', 'bebe', { Skin: '#b98460', Hair: '#2a1b15', Eye: '#1c120c', Shirt: '#ecc14a', Shorts: '#b23a35', Sole: '#d8566a' }, { size: .872, phase: .4, head: 1.38 }, { lips: '#bd6a62', iris: '#4a2a14', style: 'bob', kid: 1, kind: .06, scalp: '#2a1b15', blush: 1, smile: .75, lashes: .0007, flick: .6, eyes: 1.1, mouth: .9, browW: .0028, wide: 1.03 })];
if (G.lola) all.push(seatedLola(G.lola));
G.people.bodies = Promise.allSettled(all).then(r => { r.filter(x => x.status === 'rejected').forEach(x => console.warn('[people] a body could not be loaded, the simple figure stays:', x.reason && x.reason.message)); return r.map(x => x.value || null); });
})();
