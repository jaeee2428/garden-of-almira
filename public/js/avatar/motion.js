/* =====================================================================
   avatar/motion.js - the motion library, put onto any humanoid skeleton
   assets/avatar/ikaw-motion.glb: Quaternius' Universal Animation Library (CC0), only the clips. For every frame of a clip, each library
   bone's turn away from its rest pose (T-pose) is given to the matching bone of the body, from that body's own rest pose.
     - a body that rests with its arms lowered (an A-pose) is first straightened to the library's T-pose, limb by limb, so its arms do not
       end up inside its sides
     - the hips' up-and-down is scaled to its leg length
     - standing still, the feet are drawn in under the hips (the library stands with its legs wide apart)
   G.motion.retarget({ scene nodes }) -> Promise<{ idle, walk, run, ... AnimationGroup }>. Used by avatar/body.js (Ikaw and every player avatar)
   and by story/people-body.js (Nang Iday, Bebe, Lola).
   ===================================================================== */
(() => {
const { B, scene } = G;
const MAP = { 'DEF-hips': 'Hips', 'DEF-spine.001': 'Abdomen', 'DEF-spine.002': 'Torso', 'DEF-spine.003': 'Chest', 'DEF-neck': 'Neck', 'DEF-head': 'Head',
  'DEF-shoulder.L': 'Shoulder.L', 'DEF-upper_arm.L': 'UpperArm.L', 'DEF-forearm.L': 'LowerArm.L', 'DEF-hand.L': 'Wrist.L', 'DEF-shoulder.R': 'Shoulder.R', 'DEF-upper_arm.R': 'UpperArm.R', 'DEF-forearm.R': 'LowerArm.R', 'DEF-hand.R': 'Wrist.R',
  'DEF-thigh.L': 'UpperLeg.L', 'DEF-shin.L': 'LowerLeg.L', 'DEF-foot.L': 'Foot.L', 'DEF-thigh.R': 'UpperLeg.R', 'DEF-shin.R': 'LowerLeg.R', 'DEF-foot.R': 'Foot.R' };
const CLIPS = { idle: 'Idle_Loop', talk: 'Idle_Talking_Loop', walk: 'Walk_Loop', run: 'Jog_Fwd_Loop', interact: 'PickUp_Table', jump: 'Jump_Loop', dance: 'Dance_Loop', kneel: 'Fixing_Kneeling' };
const STANCE = { idle: .42, talk: .42, interact: .6 };                                         // how much of the library's sideways leg spread is kept
const LIMBS = [['UpperArm', 'LowerArm'], ['LowerArm', 'Wrist'], ['UpperLeg', 'LowerLeg'], ['LowerLeg', 'Foot']];

let lib = null;                                                                                // loaded once, kept: switching bodies does not download it again
function library() {
  return lib || (lib = B.SceneLoader.LoadAssetContainerAsync('/assets/avatar/', 'ikaw-motion.glb', scene).then(con => {
    con.addAllToScene(); con.animationGroups.forEach(g => g.stop());
    const rest = new Map(); con.transformNodes.forEach(q => rest.set(q, (q.rotationQuaternion || B.Quaternion.FromEulerVector(q.rotation)).clone()));
    const top = con.rootNodes[0], src = n => con.transformNodes.find(q => q.name === n);
    // the library, live: matrices from the nodes' current local turn and place, up to (not including) its glTF __root__
    const world = (q, cache) => { if (cache.has(q)) return cache.get(q); const L = B.Matrix.Compose(B.Vector3.One(), q.rotationQuaternion || rest.get(q), q.position), par = q.parent && q.parent !== top ? world(q.parent, cache) : B.Matrix.Identity(), W = L.multiply(par); cache.set(q, W); return W; };
    const T = new Map(), tp = con.animationGroups.find(q => q.name === 'A_TPose'); if (tp) { tp.start(false, 1); tp.pause(); tp.goToFrame(tp.from); }
    { const c = new Map(); Object.keys(MAP).forEach(a => { const q = src(a); if (q) T.set(a, world(q, c)); }); } if (tp) tp.stop();
    return { con, src, world, T };
  }).catch(e => { lib = null; throw e; }));
}
const rot = M => { const q = new B.Quaternion(); M.decompose(undefined, q, undefined); return B.Matrix.Compose(B.Vector3.One(), q, B.Vector3.Zero()); };
const quat = M => { const q = new B.Quaternion(); M.decompose(undefined, q, undefined); return q; };
const between = (a, b) => { const u = a.normalizeToNew(), v = b.normalizeToNew(), d = B.Vector3.Dot(u, v), ax = B.Vector3.Cross(u, v); return ax.length() < 1e-5 ? B.Matrix.Identity() : B.Matrix.RotationAxis(ax.normalize(), Math.acos(Math.max(-1, Math.min(1, d)))); };

// a bone's place at rest (its skin's bind pose) in the model's own glTF space
function restOf(top) { return n => { const up = q => { if (q.parent) up(q.parent); q.computeWorldMatrix(true); }; up(n); return n.getWorldMatrix().multiply(B.Matrix.Invert(top.getWorldMatrix())); }; }   // the same, read from the nodes as they were loaded (files saved in their T-pose)
function bindOf(res, top) { const up = n => { if (n.parent) up(n.parent); n.computeWorldMatrix(true); }; up(top); res.meshes.forEach(up); const inv = B.Matrix.Invert(top.getWorldMatrix()), m = new Map(); for (const sk of res.skeletons) { const mesh = res.meshes.find(q => q.skeleton === sk); if (!mesh) continue; const R = mesh.computeWorldMatrix(true).multiply(inv); sk.bones.forEach(b => { const n = b.getTransformNode && b.getTransformNode(); if (n && !m.has(n)) m.set(n, B.Matrix.Invert(b.getAbsoluteInverseBindMatrix()).multiply(R)); }); } return n => m.get(n); }
/** res: a loaded model · top: its glTF __root__ · node(ours) -> its bone · own: it is Ikaw's own file (hip bob on its Body node) · clips: which ones */
async function retarget({ res, top, node, own = false, clips = Object.keys(CLIPS), name = '' }) {
  const { con, src, world, T } = await library(), custom = !own;
  const sk = res.skeletons[0], skinned = res.meshes.find(m => m.skeleton === sk); if (!sk || !skinned) return {};
  // the body at rest = its skin's bind pose, in the same glTF space: bone bind matrix (mesh space) x mesh -> its __root__
  top.computeWorldMatrix(true); skinned.computeWorldMatrix(true);
  const invTop = B.Matrix.Invert(top.getWorldMatrix()), meshToRoot = skinned.getWorldMatrix().multiply(invTop), bindW = new Map();
  res.skeletons.forEach(s => s.bones.forEach(bn => { const tn = bn.getTransformNode && bn.getTransformNode(); if (tn && !bindW.has(tn)) bindW.set(tn, B.Matrix.Invert(bn.getAbsoluteInverseBindMatrix()).multiply(meshToRoot)); }));
  const BW = q => bindW.get(q) || (custom && q ? q.computeWorldMatrix(true).multiply(invTop) : B.Matrix.Identity());   // a custom rig's non-bone parents (an "Armature" with its own turn and scale) count with their real pose
  const pairs = Object.entries(MAP).map(([a, b]) => [src(a), node(b), b, a]).filter(([a, b]) => a && b && bindW.has(b)), of = n => pairs.find(p => p[2] === n);
  if (!of('Hips') || !of('UpperLeg.L') || !of('LowerLeg.L') || !of('UpperLeg.R') || !of('LowerLeg.R')) { console.warn('[motion] ' + name + ': hips and legs not found, no clips'); return {}; }
  const posT = n => bindW.get(of(n)[1]).getTranslation(), posS = n => T.get(of(n)[3]).getTranslation(), sHip = of('Hips')[0], tHip = of('Hips')[1];
  // do they face the same way in their files? (left leg on the same side) If not, every turn is mirrored through a half turn about up
  const flip = Math.sign(posS('UpperLeg.L').x - posS('UpperLeg.R').x) !== Math.sign(posT('UpperLeg.L').x - posT('UpperLeg.R').x), RY = B.Matrix.RotationY(Math.PI);
  const leg = p => p('UpperLeg.L').y - p('LowerLeg.L').y, hipK = custom ? leg(posT) / Math.max(1e-3, leg(posS)) : posT('Hips').y / Math.max(1e-3, posS('Hips').y);
  // the body's rest turns, straightened to the library's T-pose where a limb rests somewhere else
  const tRest = new Map(pairs.map(([, b]) => [b, rot(bindW.get(b))])); let bent = 0;
  if (custom) for (const s of ['.L', '.R']) for (const [a, b] of LIMBS) { if (!of(a + s) || !of(b + s)) continue;
    const dT = posT(b + s).subtract(posT(a + s)); let dS = posS(b + s).subtract(posS(a + s)); if (flip) dS = B.Vector3.TransformNormal(dS, RY); if (dT.length() < 1e-6) continue;
    const off = Math.acos(Math.max(-1, Math.min(1, B.Vector3.Dot(dT.normalizeToNew(), dS.normalizeToNew())))); if (off < .1) continue;
    const R = between(dT, dS); bent = Math.max(bent, off); tRest.set(of(a + s)[1], tRest.get(of(a + s)[1]).multiply(R)); if (b === 'Wrist') tRest.set(of(b + s)[1], tRest.get(of(b + s)[1]).multiply(R)); }
  const depth = q => { let d = 0; for (let x = q; x; x = x.parent) d++; return d; }, order = pairs.slice().sort((x, y) => depth(x[1]) - depth(y[1]));   // parents first
  // local turn = solved world turn x inverse(the parent's); a parent that is not driven keeps its bind turn
  const parentW = (b, tw) => { const chain = []; let q = b.parent; while (q && q !== top && !tw.has(q)) { chain.push(q); q = q.parent; }
    if (q && tw.has(q)) { let P = tw.get(q); for (let k = chain.length - 1; k >= 0; k--) { const c = chain[k]; P = rot(BW(c)).multiply(rot(BW(c.parent)).invert()).multiply(P); } return P; }
    return rot(BW(b.parent)); };
  const bindLocal = q => BW(q).multiply(B.Matrix.Invert(BW(q.parent)));
  const scaleOf = q => { const v = new B.Vector3(); BW(q).decompose(v); return Math.abs(v.x) || 1; };                                  // a rig scaled 100 x at its armature
  const bodyN = custom ? tHip : (node('Body') || tHip.parent), rootN = bodyN.parent, invRootW = B.Matrix.Invert(BW(rootN));
  const feet = [['Foot.L', 'LowerLeg.L'], ['Foot.R', 'LowerLeg.R']].filter(([f, sh]) => of(f) && of(sh) && of(f)[1].parent !== of(sh)[1]).map(([f, sh]) => [of(f)[1], of(sh)[1]]);   // only feet that hang off the root (IK rigs like Ikaw's); a foot under its shin follows by turning
  const footOff = new Map(feet.map(([f, sh]) => [f, B.Vector3.TransformCoordinates(bindW.get(f).getTranslation(), B.Matrix.Invert(bindW.get(sh)))])), made = {};
  for (const key of clips) {
    const g = con.animationGroups.find(q => q.name === CLIPS[key]); if (!g) continue;
    const fps = (g.targetedAnimations[0] && g.targetedAnimations[0].animation.framePerSecond) || 30, f0 = g.from, f1 = g.to, N = Math.max(2, Math.round((f1 - f0) / fps * 30));
    const keysR = new Map(order.map(([, b]) => [b, []])), keysP = [], keysF = new Map(feet.map(([f]) => [f, []]));
    g.start(false, 1); g.pause();
    for (let i = 0; i <= N; i++) {
      g.goToFrame(f0 + (f1 - f0) * i / N);
      const sc = new Map(), tw = new Map(), tf = new Map(), W = new Map();
      for (const [a, b, , an] of order) { let D = rot(T.get(an)).invert().multiply(rot(world(a, sc))); if (flip) D = RY.multiply(D).multiply(RY); W.set(b, tRest.get(b).multiply(D)); }   // the library bone's turn away from its T-pose, taken from this body's own
      let dy = (world(sHip, sc).getTranslation().y - T.get('DEF-hips').getTranslation().y) * hipK;
      if (STANCE[key] !== undefined) {                                                          // draw the legs in under the hips, then set the body back down on its feet
        const drop = [];
        for (const s of ['.L', '.R']) { let was = 0, now = 0; for (const [a, b] of [['UpperLeg', 'LowerLeg'], ['LowerLeg', 'Foot']]) { if (!of(a + s) || !of(b + s)) continue; const n = of(a + s)[1];
            const d0 = B.Vector3.TransformNormal(posT(b + s).subtract(posT(a + s)), rot(bindW.get(n)).invert()), d = B.Vector3.TransformNormal(d0, W.get(n)), e = d.clone(); e.x *= STANCE[key]; e.z *= .55; e.scaleInPlace(d.length() / Math.max(1e-6, e.length()));
            W.set(n, W.get(n).multiply(between(d, e))); was += d.y; now += e.y; }
          drop.push(was - now); }                                                               // the feet keep their own turn: soles stay flat
        dy += Math.max(...drop); }
      const bodyL = bindLocal(bodyN), bodyPos = bodyL.getTranslation().add(B.Vector3.TransformNormal(new B.Vector3(0, dy, 0), invRootW));
      tf.set(bodyN, B.Matrix.Compose(B.Vector3.One(), quat(bodyL), bodyPos).multiply(BW(bodyN.parent))); keysP.push({ frame: i, value: bodyPos });
      for (const [, b] of order) {
        const Lm = W.get(b).multiply(parentW(b, tw).clone().invert()), lq = quat(Lm); tw.set(b, W.get(b));
        const ks = keysR.get(b), last = ks.length && ks[ks.length - 1].value; if (last && B.Quaternion.Dot(last, lq) < 0) lq.scaleInPlace(-1);   // the short way round between keys
        ks.push({ frame: i, value: lq });
        if (feet.length) { const pf = tf.get(b.parent) || BW(b.parent); tf.set(b, B.Matrix.Compose(B.Vector3.One(), lq, b === bodyN ? bodyPos : bindLocal(b).getTranslation()).multiply(pf)); }
      }
      for (const [foot, shin] of feet) { if (!tf.has(shin)) continue; keysF.get(foot).push({ frame: i, value: B.Vector3.TransformCoordinates(B.Vector3.TransformCoordinates(footOff.get(foot), tf.get(shin)), invRootW) }); }   // the end of the shin is where the foot goes
    }
    g.stop();
    const ng = new B.AnimationGroup('m_' + name + '_' + CLIPS[key], scene), put = (n, prop, type, keys, b) => { const an = new B.Animation(n + b.name, prop, 30, type, B.Animation.ANIMATIONLOOPMODE_CYCLE); an.setKeys(keys); ng.addTargetedAnimation(an, b); };
    for (const [b, keys] of keysR) put('mr_', 'rotationQuaternion', B.Animation.ANIMATIONTYPE_QUATERNION, keys, b);
    put('mp_', 'position', B.Animation.ANIMATIONTYPE_VECTOR3, keysP, bodyN); for (const [f, keys] of keysF) if (keys.length) put('mf_', 'position', B.Animation.ANIMATIONTYPE_VECTOR3, keys, f);
    ng.normalize(0, N); made[key] = ng;
  }
  if (G.params.has('perf')) console.log(`MOTION ${name}: ${Object.keys(made).join(', ')} · ${pairs.length} bones · rests ${(bent * 57.3).toFixed(0)}° from a T-pose${flip ? ' · faces the other way' : ''}${scaleOf(tHip) > 2 ? ' · scaled rig' : ''}`);
  return made;
}
G.motion = { retarget, library, bindOf, restOf, CLIPS };
})();
