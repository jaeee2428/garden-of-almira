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
/* ---------- hands: the models' fingers have no bones and come stiff and spread, as modelled. Once, on load, each finger is bent at the knuckles
   into a relaxed curl, in the mesh itself (bind space, so the skin follows the wrist as before), and a second, closed shape is kept as a morph
   target, "grip": rig.grip(side, 0..1) closes that hand around a cup or a book. The finger part of a hand is found from the skin weights
   (vertices that follow the hand bone) and the hand's own shape: the long axis points to the finger tips, the flat one is the palm. ---------- */
function hands(mesh) {
  const sk = mesh.skeleton, P = mesh.getVerticesData(B.VertexBuffer.PositionKind), I = mesh.getVerticesData(B.VertexBuffer.MatricesIndicesKind), Wt = mesh.getVerticesData(B.VertexBuffer.MatricesWeightsKind);
  if (!sk || !P || !I || !Wt) return null; const out = { grip: {} }, curl = P.slice(), grips = {}, moved = new Set();
  for (const side of ['L', 'R']) {
    const bi = sk.bones.findIndex(b => new RegExp('(hand|wrist)[._]?' + side + '$', 'i').test(b.name)); if (bi < 0) continue;
    const vs = []; for (let v = 0; v < P.length / 3; v++) { let w = 0; for (let j = 0; j < 4; j++) if (I[v * 4 + j] === bi) w += Wt[v * 4 + j]; if (w > .6) vs.push(v); } if (vs.length < 30) continue;
    // the hand's frame: the wrist is the bone's bind position; the fingers point along the hand's longest spread; the palm faces its thinnest
    const inv = sk.bones[bi].getInvertedAbsoluteTransform(), bind = B.Matrix.Invert(inv), wr = V3.TransformCoordinates(V3.Zero(), bind);
    const c = new V3(); vs.forEach(v => c.addInPlace(new V3(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]))); c.scaleInPlace(1 / vs.length);
    const fwd = c.subtract(wr).normalize(); let len = 0; vs.forEach(v => { len = Math.max(len, V3.Dot(new V3(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]).subtract(wr), fwd)); });
    const cov = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; vs.forEach(v => { const d = [P[v * 3] - c.x, P[v * 3 + 1] - c.y, P[v * 3 + 2] - c.z], f = d[0] * fwd.x + d[1] * fwd.y + d[2] * fwd.z; const q = [d[0] - f * fwd.x, d[1] - f * fwd.y, d[2] - f * fwd.z]; for (let a = 0; a < 3; a++) for (let b2 = 0; b2 < 3; b2++) cov[a][b2] += q[a] * q[b2]; });
    let n = new V3(1, 0, 0); for (let it = 0; it < 30; it++) { const m = new V3(cov[0][0] * n.x + cov[0][1] * n.y + cov[0][2] * n.z, cov[1][0] * n.x + cov[1][1] * n.y + cov[1][2] * n.z, cov[2][0] * n.x + cov[2][1] * n.y + cov[2][2] * n.z); n = m.normalize(); }   // the widest spread across the hand: thumb to little finger
    // the palm side: the thumb sits a little towards the palm, so it tells which face of the flat hand is the palm (the file's pose may hold palms down or in)
    let palm = V3.Cross(fwd, n).normalize(), th = 0, tn = 0; vs.forEach(v => { const d = new V3(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]).subtract(wr), al = V3.Dot(d, fwd); if (Math.abs(V3.Dot(d, n)) > len * .3 && al < len * .75) { th += V3.Dot(d, palm); tn++; } });
    if (tn > 4 ? th < 0 : palm.y > 0) palm.scaleInPlace(-1); (out.palm = out.palm || {})[side] = V3.TransformNormal(palm, inv).normalize();   // kept in the hand bone's own frame
    const side3 = V3.Cross(palm, fwd).normalize(), k0 = len * .5;                                                                  // the knuckles, halfway along the hand
    const bend = (arr, maxA) => vs.forEach(v => { const p = new V3(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]), d = p.subtract(wr), along = V3.Dot(d, fwd), across = Math.abs(V3.Dot(d, n)); if (along <= k0) return;
      const thumb = across > len * .38 && along < len * .8 ? .45 : 1, t = Math.min(1, (along - k0) / (len - k0)), ang = maxA * thumb * (.55 * t + .45 * t * t) * 1.6;   // the further along the finger, the more it bends: knuckle, then the joints after it
      const pivot = wr.add(fwd.scale(k0)), r = p.subtract(pivot), q = B.Quaternion.RotationAxis(side3, ang), m = new B.Matrix(); q.toRotationMatrix(m); const rr = V3.TransformNormal(r, m);
      const flip = V3.Dot(V3.TransformNormal(fwd, m), palm) > 0 ? 1 : -1; if (flip < 0) { B.Quaternion.RotationAxis(side3, -ang).toRotationMatrix(m); V3.TransformNormalToRef(r, m, rr); }   // always towards the palm
      arr[v * 3] = pivot.x + rr.x; arr[v * 3 + 1] = pivot.y + rr.y; arr[v * 3 + 2] = pivot.z + rr.z; moved.add(v); });
    bend(curl, .36); grips[side] = { arr: curl.slice(), vs }; bend(grips[side].arr, 1.25); out.grip[side] = true;
  }
  if (!Object.keys(out.grip).length) return null;
  for (const sd in grips) { const g = curl.slice(), { arr, vs } = grips[sd]; for (const v of vs) for (let j = 0; j < 3; j++) g[v * 3 + j] = arr[v * 3 + j]; grips[sd] = g; }   // each grip: the finished curl, with only that hand closed
  // normals: the model's own everywhere but the fingers; there the new ones, turned the way the old ones faced (the file's winding may be flipped)
  // which way the file's triangles wind is decided once, on the untouched mesh: then every new finger normal is turned the same way
  const N0 = mesh.getVerticesData(B.VertexBuffer.NormalKind), n0 = []; B.VertexData.ComputeNormals(P, mesh.getIndices(), n0); let agree = 0; for (let i = 0; i < N0.length; i += 3) agree += n0[i] * N0[i] + n0[i + 1] * N0[i + 1] + n0[i + 2] * N0[i + 2]; const sg = agree < 0 ? -1 : 1;
  const normalsOf = arr => { const nr = []; B.VertexData.ComputeNormals(arr, mesh.getIndices(), nr); const o = N0.slice(); for (const v of moved) for (let j = 0; j < 3; j++) o[v * 3 + j] = nr[v * 3 + j] * sg; return o; };
  mesh.updateVerticesData(B.VertexBuffer.PositionKind, curl); mesh.updateVerticesData(B.VertexBuffer.NormalKind, normalsOf(curl));
  const mm = mesh.morphTargetManager || (mesh.morphTargetManager = new B.MorphTargetManager(scene)); out.target = {};
  for (const sd in grips) { const tg = new B.MorphTarget('grip' + sd, 0, scene); tg.setPositions(grips[sd]); tg.setNormals(normalsOf(grips[sd])); mm.addTarget(tg); out.target[sd] = tg; } return out;
}
/* Nang Iday's towel: the file hangs it on one stiff bone, so when she leaned to work it stood out behind her like a board.
   Each of its points is laid on the dress under it (the thickness of a cloth away) and moves with that part of the dress. */
function drape(meshes) {
  const by = n => meshes.find(m => m.material && m.getTotalVertices && m.getTotalVertices() && new RegExp(n).test(m.material.name)), tw = by('Towel'), dress = by('Dress'); if (!tw || !dress) return;
  const P = Float32Array.from(tw.getVerticesData('position')), D = dress.getVerticesData('position'), N = dress.getVerticesData('normal'), I = dress.getVerticesData('matricesIndices'), W = dress.getVerticesData('matricesWeights'); if (!N || !I || !W) return;
  const ji = Float32Array.from(tw.getVerticesData('matricesIndices')), jw = Float32Array.from(tw.getVerticesData('matricesWeights')); let size = 0; for (let j = 0; j < 3; j++) { let lo = 1e9, hi = -1e9; for (let i = j; i < P.length; i += 3) { lo = Math.min(lo, P[i]); hi = Math.max(hi, P[i]); } size = Math.max(size, hi - lo); }
  const thick = size / .277 * .02;                                                             // the towel is 27.7 cm long as made: that gives the file's own scale
  for (let i = 0; i < P.length; i += 3) { P[i] *= .82; const near = [];                                                             // a little nearer the neck, clear of the sleeve
    for (let k = 0; k < D.length; k += 3) { const d = (P[i] - D[k]) ** 2 + (P[i + 1] - D[k + 1]) ** 2 + (P[i + 2] - D[k + 2]) ** 2; if (near.length < 5 || d < near[4][0]) { near.push([d, k]); near.sort((a, c) => a[0] - c[0]); if (near.length > 5) near.pop(); } }
    const b = near[0][1], n = [0, 0, 0]; let deep = 0, all = 0; for (const [d, k] of near) { const w = 1 / (d + thick * thick); all += w; for (let j = 0; j < 3; j++) n[j] += w * N[k + j]; deep += w * ((P[i] - D[k]) * N[k] + (P[i + 1] - D[k + 1]) * N[k + 1] + (P[i + 2] - D[k + 2]) * N[k + 2]); }
    const l = Math.hypot(...n) || 1, off = thick - deep / all; for (let j = 0; j < 3; j++) P[i + j] += n[j] / l * off; for (let j = 0; j < 4; j++) { ji[i / 3 * 4 + j] = I[b / 3 * 4 + j]; jw[i / 3 * 4 + j] = W[b / 3 * 4 + j]; } }
  const nr = []; B.VertexData.ComputeNormals(P, tw.getIndices(), nr); tw.setVerticesData('position', P); tw.setVerticesData('normal', nr); tw.setVerticesData('matricesIndices', ji); tw.setVerticesData('matricesWeights', jw);
}
/* one person: { file, colours, parent (their root), size (scale inside it), y, hide (the figure's meshes), clips, act(rig, t, dt) } */
async function wear(o) {
  const res = await B.SceneLoader.ImportMeshAsync(null, '/assets/people/', o.file + '.glb', scene), top = res.meshes[0]; if (o.file === 'iday') drape(res.meshes);
  const holder = new B.TransformNode('body_' + o.file, scene); holder.parent = o.parent; top.parent = holder; holder.setEnabled(false);
  holder.scaling.setAll(o.size); holder.position.set(0, o.y || 0, o.z || 0);
  res.meshes.slice().forEach(m => { if (!m.getTotalVertices || !m.getTotalVertices() || !m.material) return; if (m.material.name === 'Hair' && o.face.style) { m.dispose(); res.meshes.splice(res.meshes.indexOf(m), 1); return; } const side = m.material.sideOrientation, mt = mat(m.material.name, o.colours[m.material.name] || '#ff00ff'); if (side !== undefined && side !== null) mt.sideOrientation = side; m.material = mt; m.isPickable = false; m.receiveShadows = true; G.cast(m); m.alwaysSelectAsActiveMesh = false;
    m.refreshBoundingInfo({ applySkeleton: true }); });
  if (G.state) glow(G.state);
  const bone = G.skeletons.byNames(res.transformNodes), skinM = res.meshes.find(m => m.material && /Skin/.test(m.material.name)), face = G.face.attach({ head: bone.Head, neck: bone.Neck, bindOf: G.motion.restOf(top), side: skinM.material.sideOrientation, size: o.head || 1, neckMat: skinM.material, look: { skin: o.colours.Skin, hair: o.colours.Hair, ...o.face } }); res.transformNodes.forEach(q => { if (!q.rotationQuaternion) q.rotationQuaternion = B.Quaternion.FromEulerVector(q.rotation); });
  const clips = o.clips ? await G.motion.retarget({ res, top, node: n => bone[n], clips: o.clips, name: o.file }) : {}, rest = new Map(Object.values(bone).map(q => [q, q.rotationQuaternion.clone()])), W = {};
  for (const k in clips) { clips[k].start(true, 1); clips[k].goToFrame(clips[k].from + (clips[k].to - clips[k].from) * (o.phase || 0)); clips[k].weight = W[k] = k === 'idle' ? 1 : 0; }
  const rig = { o, holder, face, bone, clips, W, awake: true, right: new V3(1, 0, 0), fwd: new V3(0, 0, 1), up: V3.Up() };
  { let h = null; try { if (G.params.has('curlhands')) h = hands(skinM); }   /* the models' own low-poly hands by default; ?curlhands tries the finger curl */ catch (e) { console.warn('[people] hands left as modelled:', e.message); } rig.hands = h; rig.grip = (k, sd = 'R') => { if (h && h.target && h.target[sd]) h.target[sd].influence = clamp(k, 0, 1); }; }
  (o.hide || []).forEach(m => m.setEnabled(false)); holder.setEnabled(true);
  scene.onAfterAnimationsObservable.add(() => {
    // far away they stand still (their clips are paused): nothing is hidden, it only costs less
    const c = scene.activeCamera.position, r = o.parent.getAbsolutePosition(), near = Math.hypot(c.x - r.x, c.z - r.z) < (G.qLevel ? 34 : 24); if (near !== rig.awake) { rig.awake = near; for (const k in clips) near ? clips[k].play(true) : clips[k].pause(); if (!near) return; } if (!near) return;
    const dt = Math.min(.1, scene.getEngine().getDeltaTime() / 1000); if (!o.clips) for (const [q, r0] of rest) q.rotationQuaternion.copyFrom(r0);
    const y = o.yaw(); heads = rig.turn || (rig.turn = G.actions.turner({ get yaw() { return o.yaw(); } })); rig.right.set(Math.cos(y), 0, -Math.sin(y)); rig.fwd.set(Math.sin(y), 0, Math.cos(y)); o.act(rig, G.clock, dt); (rig.calm || (rig.calm = G.actions.calmer(['Abdomen', 'Torso', 'Chest', 'Neck', 'Head', 'Shoulder.L', 'Shoulder.R', 'UpperArm.L', 'UpperArm.R', 'LowerArm.L', 'LowerArm.R', 'Wrist.L', 'Wrist.R'].map(n => bone[n]))))(dt); if (G.headFollow) G.headFollow(rig.hf || (rig.hf = {}), rig.look && rig.look.near ? rig.look.gaze : null, turnHead, rig.bone, dt, .8); face.step(dt, rig.look || {});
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
      R.holder.position.y = hop; back(R, P.torso, P.neck, P.head); const rest = .16 * (1 - k); if (rest > .01) { turn(R.bone['UpperArm.L'], R.fwd, rest); turn(R.bone['UpperArm.R'], R.fwd, -rest); }   /* arms hang closer to the body than in the library's stance */ for (const a of P.arms) arm(R, a.sx, a.el, HAND, k);
      const gy = P.root.position.y + .02; if (!P.held) G.footing(P.id, R.bone, gy, G.hFn, hop > .01 ? 0 : 1, dt, d => { R.holder.position.y += d / P.root.scaling.y; R.holder.computeWorldMatrix(true); }); } })
    .then(r => { P.body = r; return r; });
}
const seatedLola = L => { const n = q => scene.getTransformNodeByName(q), hide = ['lolaChest', 'lolaFace', 'lolaUA-1', 'lolaUA1', 'lolaFA-1', 'lolaFA1', 'lolaMouthIn'].map(q => scene.getMeshByName(q)).filter(Boolean), torso = n('lolaTorso'), neck = n('lolaNeck'), els = [[-1, n('lolaEl-1')], [1, n('lolaEl1')]];
  return wear({ file: 'lola', colours: { Skin: '#b5835f', Hair: '#ece8e0', Eye: '#6d6a6c', Frame: '#241c18', Blouse: '#f0ead9', Shawl: '#6b8064' }, face: { lips: '#a8665c', iris: '#6e6259', style: 'bun', bun: .92, strands: 30, volume: .85, part: 0, locks: 1, lockLen: .7, haze: .24, age: .85, blush: .6, smile: .7, kind: .1, lashes: .0005, flick: 0, eyes: .92, open: .8, full: .8, brow: '#cfc8bc', lash: '#6b5a50', glasses: '#2c2019' }, parent: L.root, size: .84, y: -.745, z: -.095, hide, yaw: () => { L.root.computeWorldMatrix(true); return L.root.rotation.y; },
    act(R, t, dt) { back(R, torso, neck, L.head); for (const [sx, el] of els) arm(R, sx, el, new V3(-sx * .06, -.045, .19), 1);
      const cupN = L.cupNode, held = cupN && cupN.isEnabled(); R.gripK = PH.damp(R.gripK || 0, held ? 1 : 0, 6, dt || .016); R.grip(R.gripK);
      if (held) { const w = R.bone['Wrist.R'], la = R.bone['LowerArm.R']; if (w && la) { if (cupN.parent) cupN.parent = null; const pw = pos(w).clone(), d = pw.subtract(pos(la)).normalize();
        const pm = R.hands && R.hands.palm && R.hands.palm.R, pv = pm ? V3.TransformNormal(pm, w.getWorldMatrix()).normalize() : null;   // the palm, as it faces now (kept in the wrist's frame)
        cupN.position.set(pw.x + d.x * .065 + (pv ? pv.x * .035 : 0), pw.y + d.y * .065 + (pv ? pv.y * .035 : 0) - .03, pw.z + d.z * .065 + (pv ? pv.z * .035 : 0)); if (!cupN.rotationQuaternion) cupN.rotationQuaternion = new B.Quaternion(); B.Quaternion.RotationYawPitchRollToRef(0, clamp(-d.y * .4, -.35, .35), 0, cupN.rotationQuaternion); } } } }).then(r => { L.body = r; return r; }); };

const P = G.people, all = [
  standing(P.iday, 'Nang Iday', 'iday', { Skin: '#a97752', Hair: '#291b15', Eye: '#1c120c', Dress: '#6787ad', Sole: '#33598c', Towel: '#ede7d6' }, { size: .902, phase: 0 }, { lips: '#a4574c', iris: '#4a2a14', style: 'bun', strands: 26, part: -.2, ribbon: '#c8553d', age: .25, blush: .45, smile: .55, kind: .08, lashes: .0009, eyes: .95, full: 1.05, studs: '#e0b04a' }),
  standing(P.bebe, 'Bebe', 'bebe', { Skin: '#b98460', Hair: '#2a1b15', Eye: '#1c120c', Shirt: '#ecc14a', Shorts: '#b23a35', Sole: '#d8566a' }, { size: .872, phase: .4, head: 1.38 }, { lips: '#bd6a62', iris: '#4a2a14', style: 'bob', kid: 1, kind: .06, scalp: '#2a1b15', blush: 1, smile: .75, lashes: .0007, flick: .6, eyes: 1.1, mouth: .9, browW: .0028, wide: 1.03 })];
if (G.lola) all.push(seatedLola(G.lola));
G.people.bodies = Promise.allSettled(all).then(r => { r.filter(x => x.status === 'rejected').forEach(x => console.warn('[people] a body could not be loaded, the simple figure stays:', x.reason && x.reason.message)); return r.map(x => x.value || null); });
// Nang Pilar and the Flores children are needed later in the story: their bodies load once the garden is open and the game has begun,
// so the first load is no longer than before (until then, and if a body cannot load, their simple figures stand in)
const steps = []; { (P.kids || []).forEach((k, i) => steps.push(() => standing(k, k.name, 'bebe', { Skin: ['#b07a54', '#9c6a48'][i % 2], Hair: '#221612', Eye: '#1c120c', Shirt: '#f4efe4', Shorts: '#ebe4d2', Sole: '#c9b48a' }, { size: .82 + i * .03, phase: .2 + i * .3, head: 1.36 }, { lips: '#b8665e', iris: '#4a2a14', style: i ? 'bob' : 'bun', kid: 1, kind: .06, scalp: '#221612', blush: .9, smile: .7, lashes: .0007, eyes: 1.08, mouth: .9, browW: .0028, wide: 1.02 })));  /* the Flores de Mayo children, in white */ if (P.pilar) steps.push(() => standing(P.pilar, 'Nang Pilar', 'iday', { Skin: '#9c6c4a', Hair: '#a9a49c', Eye: '#1c120c', Dress: '#6e4a6e', Sole: '#5a3e2a', Towel: '#e8dcc4' }, { size: .88, phase: .7 }, { lips: '#94544a', iris: '#3a2412', style: 'bun', strands: 24, part: .15, age: .7, blush: .3, smile: .45, kind: .12, lashes: .0006, eyes: .9, full: .95, brow: '#8a847a', studs: '#d8c08a' })); }
// one body at a time, each in a quiet moment (requestIdleCallback where there is one), so a slow phone never takes the whole load in one frame
const idle = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 300)), later = () => new Promise(ok => { const out = [];
  const next = k => { if (k >= steps.length) return ok(out); idle(() => steps[k]().then(r => r, () => null).then(r => { out.push(r || null); setTimeout(() => next(k + 1), 600); })); }; next(0); });
G.people.later = new Promise(ok => { const go = () => (G.began ? setTimeout(() => later().then(ok), 4000) : setTimeout(go, 1000)); go(); });
})();
