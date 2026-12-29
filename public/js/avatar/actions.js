/* =====================================================================
   avatar/actions.js - every body can do every action, whatever skeleton it has
   The game asks for actions by name (A.speed, A.grounded, A.crouch, A.seat, A.waveT, A.dancing ... set in avatar/ikaw.js). How a body
   answers depends on what avatar/skeletons.js found:

     action            humanoid (hips + legs)                 creature (legs / wings / long back)        still (no skeleton)
     walk, run, idle   clips from the motion library          its own clips, else steps, beats, waves    floats, leans, bobs
     jump              jump clip                              legs tucked, stretched body                stretches
     sit, crouch       leg bones bent from the hips           legs folded, body lowered                  sinks, tips back
     wave              arm raised and waved (no clip needed)  front leg or wing lifted, body rocks       rocks side to side
     talk, dance       clips                                  bobs, turns                                bobs, turns
     arms missing      legs still walk; arm poses are skipped

   G.actions.turner(A, holder)   turn a bone in the BODY's frame (pitch / yaw / roll), whatever the bone's own axes are
   G.actions.point(A, bone, child, right, up, fwd)   point a limb somewhere, in the body's frame
   G.actions.freeBody(...)       the per-frame motion of a creature or a still model
   ===================================================================== */
(() => {
const { B, V3, clamp } = G, PH = G.physics;
const _ax = new V3(), _inv = new B.Matrix(), _q = new B.Quaternion();

// pitch + = nods forward / down, a hanging limb swings back · yaw + = to its right · roll + = tips to its left. In the parent's space, so any rig works.
function turner(A) {
  return (b, axis, ang) => {
    if (!b || !b.parent || !(Math.abs(ang) > 1e-4)) return; if (!b.rotationQuaternion) b.rotationQuaternion = B.Quaternion.FromEulerVector(b.rotation);
    const cy = Math.cos(A.yaw), sy = Math.sin(A.yaw); if (axis === 'pitch') _ax.set(cy, 0, -sy); else if (axis === 'yaw') _ax.set(0, 1, 0); else _ax.set(sy, 0, cy);
    const P = b.parent.computeWorldMatrix(true), s = P.determinant() < 0 ? -1 : 1; P.invertToRef(_inv); V3.TransformNormalToRef(_ax, _inv, _ax); _ax.normalize();
    B.Quaternion.RotationAxisToRef(_ax, ang * s, _q); _q.multiplyToRef(b.rotationQuaternion, b.rotationQuaternion); b.computeWorldMatrix(true); };
}

// point a bone (its child joint) along a direction given in the body's frame: right, up, forward; k = how much (0..1)
const _d = new V3(), _w = new V3();
function point(A, b, child, right, up, fwd, k = 1) {
  if (!b || !child || k < .01) return; if (!b.rotationQuaternion) b.rotationQuaternion = B.Quaternion.FromEulerVector(b.rotation);
  const cy = Math.cos(A.yaw), sy = Math.sin(A.yaw), P = b.parent.computeWorldMatrix(true), s = P.determinant() < 0 ? -1 : 1; b.computeWorldMatrix(true); child.computeWorldMatrix(true);
  child.getAbsolutePosition().subtractToRef(b.getAbsolutePosition(), _d); _w.set(cy * right + sy * fwd, up, -sy * right + cy * fwd); if (_d.length() < 1e-5) return; _d.normalize(); _w.normalize();
  const ax = V3.Cross(_d, _w); if (ax.length() < 1e-5) return; ax.normalize(); P.invertToRef(_inv); V3.TransformNormalToRef(ax, _inv, _ax); _ax.normalize();
  B.Quaternion.RotationAxisToRef(_ax, Math.acos(clamp(V3.Dot(_d, _w), -1, 1)) * k * s, _q); _q.multiplyToRef(b.rotationQuaternion, b.rotationQuaternion); b.computeWorldMatrix(true); }

/* a body that is not a person: { A, live, res, sk (skeletons.read), turn, s (its scale), size } -> step(t, dt) */
function freeBody({ A, live, res, sk, turn, s }) {
  const find = re => res.animationGroups.find(g => re.test(g.name)), clips = { idle: find(/idle|stand|breath|hover|float|eating/i), walk: find(/walk|move|fly|swim|crawl/i), run: find(/run|gallop|jog|sprint/i) };
  if (!clips.walk && clips.run) { clips.walk = clips.run; clips.run = null; } if (!clips.idle && !clips.walk && res.animationGroups[0]) clips.idle = res.animationGroups[0];
  for (const k in clips) if (clips[k]) { clips[k].start(true, 1); clips[k].weight = k === 'idle' ? 1 : 0; }
  const own = !!clips.walk, W = { idle: 1, walk: 0, run: 0 }, baseY = turn.position.y, base = turn.rotation.y, tr = turner(A), S1 = turn.scaling.clone();
  // legs step in diagonal pairs (a walk's order), front ones a little ahead; a bird's two legs simply take turns
  const fz = sk.legs.reduce((m, l) => m + l.z, 0) / Math.max(1, sk.legs.length), legs = sk.legs.map(l => ({ ...l, front: l.z > fz, ph: ((l.x > 0) !== (l.z > fz) ? 0 : Math.PI) + (l.z > fz ? .5 : 0) }));
  if (legs.length === 2) legs.forEach((l, i) => { l.ph = i * Math.PI; });
  const posed = [...new Set([...legs.flatMap(l => l.bones.slice(0, 3)), ...sk.wings.flatMap(w => w.bones.slice(0, 2)), ...sk.spine.slice(0, 12)])], rest = new Map(posed.map(q => [q, (q.rotationQuaternion || B.Quaternion.FromEulerVector(q.rotation)).clone()]));
  // a hoof that hangs off the root keeps its place under the end of its leg
  const under = legs.filter(l => l.foot).map(l => { const e = l.bones[l.bones.length - 1]; e.computeWorldMatrix(true); l.foot.computeWorldMatrix(true); if (!l.foot.rotationQuaternion) l.foot.rotationQuaternion = B.Quaternion.FromEulerVector(l.foot.rotation);
    return { e, f: l.foot, M: l.foot.getWorldMatrix().multiply(B.Matrix.Invert(e.getWorldMatrix())) }; }), _s = new V3();
  const spring = PH.spring(0), hop = PH.spring(0); let phase = 0, m = 0, up = 0, low = 0, spin = 0, wv = 0;
  const step = (t, dt) => {
    if (!A.active || !live()) return;
    const hv = A.speed || 0, sit = A.seat ? clamp(A.sitK || 0, 0, 1) : 0, air = A.grounded ? 0 : 1, runK = G.smooth(2, 4, hv);
    m = PH.damp(m, clamp(Math.max(A.gm || 0, .45 * (A.turnK || 0)), 0, 1), 8, dt); up = PH.damp(up, air, 10, dt); low = PH.damp(low, Math.max(sit, clamp(A.crouch || 0, 0, 1)), 8, dt); wv = PH.damp(wv, (A.waveT || 0) > 0 ? 1 : 0, 7, dt);
    if (clips.walk) { W.run = PH.damp(W.run, clips.run ? m * runK : 0, 8, dt); W.walk = Math.max(0, m - W.run); W.idle = 1 - m; for (const k in W) if (clips[k]) clips[k].weight = W[k]; clips.walk.speedRatio = clamp(hv > .2 ? hv / 1.3 : 1, .5, 2.4); if (clips.run) clips.run.speedRatio = clamp(hv / 3.6, .6, 1.8); }
    phase += dt * (hv > .2 ? 3.2 + 1.9 * hv : 5 * (A.turnK || 0));
    const talk = G.ikawTalk && !m ? 1 : 0, dance = A.dancing ? 1 - m : 0, floats = !legs.length && !own ? 1 : own ? 0 : .15, lift = legs.length || own ? 0 : 1;
    PH.stepSpring(spring, .12 * m * (legs.length ? .4 : 1) - .3 * sit * lift + .1 * up, 7, .7, dt); PH.stepSpring(hop, up, 10, .5, dt);
    turn.position.y = baseY + (Math.sin(t * (2.2 + 4 * m)) * .06 * floats + Math.abs(Math.sin(phase)) * .03 * m * (own ? 0 : 1) + .03 * talk * Math.abs(Math.sin(t * 6)) + .05 * dance * Math.abs(Math.sin(t * 5)) - low * (legs.length ? .3 : .12)) / s;
    turn.rotation.x = (base ? -1 : 1) * spring.x; turn.rotation.z = Math.sin(t * (1.6 + 3 * m)) * .06 * floats * (.4 + m) + wv * .16 * Math.sin(t * 9) + dance * .12 * Math.sin(t * 5);
    spin = dance ? spin + dt * 1.6 : spin * Math.max(0, 1 - 4 * dt); turn.rotation.y = base + spin;
    const st = 1 + .1 * hop.x - .1 * low * lift; turn.scaling.set(S1.x * (1 - .05 * hop.x + .05 * low * lift), S1.y * st, S1.z * (1 - .05 * hop.x + .05 * low * lift));   // a small stretch in the air, a small sink when it sits
  };
  const pose = () => {                                                                          // bones, after the clips
    if (!A.active || !live() || !posed.length) return; if (!own) for (const [q, r] of rest) { if (!q.rotationQuaternion) q.rotationQuaternion = r.clone(); else q.rotationQuaternion.copyFrom(r); }
    const t = G.clock, run = G.smooth(2, 4, A.speed || 0), amp = (.42 + .25 * run) * m * (1 - up);
    if (!own) legs.forEach((l, i) => { const c = Math.sin(phase + l.ph), lift = Math.max(0, Math.cos(phase + l.ph)), wave = wv && l.front && i === legs.findIndex(x => x.front) ? wv : 0, bk = l.front ? 1 : -1;
      tr(l.bones[0], 'pitch', -amp * c - .9 * wave + (.5 * up + .7 * low) * bk * -1); if (l.bones[1]) tr(l.bones[1], 'pitch', (l.front ? .8 : .7) * lift * amp * (l.front ? 1 : 1) + (1 * up + 1.3 * low) * bk + .4 * wave * Math.sin(t * 9)); if (l.bones[2]) tr(l.bones[2], 'pitch', -.3 * lift * amp - .6 * low * bk); });
    if (!own) under.forEach(({ e, f, M }) => { e.computeWorldMatrix(true); M.multiply(e.getWorldMatrix()).multiply(B.Matrix.Invert(f.parent.computeWorldMatrix(true))).decompose(_s, f.rotationQuaternion, f.position); });
    if (!own) sk.wings.forEach(w => { const f = Math.sin(t * (5 + 6 * Math.max(m, up))) * (.12 + .5 * Math.max(m * (legs.length ? .3 : 1), up)) + wv * .5; tr(w.bones[0], 'roll', w.side * f); if (w.bones[1]) tr(w.bones[1], 'roll', w.side * f * .5); });
    if (!own && !legs.length && !sk.wings.length) sk.spine.slice(0, 12).forEach((q, i) => tr(q, 'yaw', Math.sin(t * (2 + 3 * m) - i * .7) * (.05 + .13 * m)));   // a snake or a fish: a wave runs down its back
  };
  return { step, pose, own };
}
/* joint limits: what a skeleton can do. Every bone may turn only so far from how it is when the body stands still (the first frame of its idle clip; before that, the model's own pose). Past about two
   thirds of its range a turn is eased in (never a hard stop, which would make a limb freeze at the end of each swing), so a run's stride
   becomes a jog's, and a skeleton made by avatar/autorig.js stays inside the angles its skin can follow without tearing or folding.
   Ranges in radians from rest: { bone: [normal, wide] }; `wide` applies while a clip that needs it plays (wave, jump, reach, dance).
     limits(bone, PROFILE) -> apply(open)      open 0..1: how far the wide ranges are allowed (body.js passes the weight of those clips) */
const LIMITS = {
  // a person with a skeleton of their own (Ikaw, rigged MANGOs avatars): a garden jog, not a sprint; anything human beyond that only for the clips that need it
  human: { 'UpperLeg.L': [.62, 2.1], 'UpperLeg.R': [.62, 2.1], 'LowerLeg.L': [1.9, 2.4], 'LowerLeg.R': [1.9, 2.4], 'UpperArm.L': [1.15, 3.1], 'UpperArm.R': [1.15, 3.1], 'LowerArm.L': [1.9, 2.6], 'LowerArm.R': [1.9, 2.6],
    Abdomen: [.35, .7], Torso: [.3, .6], Chest: [.35, .7], Neck: [.45, .8], Head: [.6, .9] },
  // a figure that came without one (a statue, a scan): its skin follows small turns well and large ones badly (it was never made to bend)
  made: { 'UpperLeg.L': [.5, .9], 'UpperLeg.R': [.5, .9], 'LowerLeg.L': [.95, 1.5], 'LowerLeg.R': [.95, 1.5], 'Foot.L': [.35, .5], 'Foot.R': [.35, .5], 'UpperArm.L': [.5, 1.9], 'UpperArm.R': [.5, 1.9],
    'LowerArm.L': [.8, 1.4], 'LowerArm.R': [.8, 1.4], 'Wrist.L': [.4, .6], 'Wrist.R': [.4, .6], Abdomen: [.16, .3], Torso: [.14, .25], Chest: [.18, .3], Neck: [.25, .4], Head: [.4, .6] },
};
LIMITS.skirt = { ...LIMITS.made, 'UpperLeg.L': [.38, .7], 'UpperLeg.R': [.38, .7] };   // one piece from the waist down: the legs inside it step shorter still
function limits(bone, profile) {
  const P = LIMITS[profile] || LIMITS.human, list = Object.entries(P).filter(([n]) => bone[n]).map(([n, r]) => { const b = bone[n]; if (!b.rotationQuaternion) b.rotationQuaternion = B.Quaternion.FromEulerVector(b.rotation); return { b, r, rest: b.rotationQuaternion.clone() }; });
  const inv = new B.Quaternion(), rel = new B.Quaternion();
  const off = G.params && G.params.has('nolimits');                                        // dev: see the clips unlimited
  const apply = (open = 0) => { let n = 0; if (off) return n; for (const { b, r, rest } of list) { const q = b.rotationQuaternion; if (!q || !Number.isFinite(q.w + rest.w)) continue; B.Quaternion.InverseToRef(rest, inv); inv.multiplyToRef(q, rel);
      const ang = 2 * Math.acos(Math.min(1, Math.abs(rel.w))), max = r[0] + (r[1] - r[0]) * clamp(open, 0, 1), a0 = .65 * max; if (ang <= a0) continue;
      const want = a0 + (max - a0) * Math.tanh((ang - a0) / (max - a0)); B.Quaternion.SlerpToRef(rest, q, want / ang, q); n++; } return n; };   // how many joints it held back
  const angles = () => Object.fromEntries(list.map(({ b, rest }) => { B.Quaternion.InverseToRef(rest, inv); inv.multiplyToRef(b.rotationQuaternion, rel); return [b.name.replace(/^@/, ''), +(2 * Math.acos(Math.min(1, Math.abs(rel.w)))).toFixed(2)]; }));   // tests
  const rests = () => list.map(e => [e.b.name, e.rest.asArray().map(v => +v.toFixed(3))]);
  const rebase = pose => { for (const e of list) { const q = pose.get(e.b); if (q && Number.isFinite(q.w)) e.rest.copyFrom(q); } };   // measure from a standing pose: Map(node -> quaternion)
  return { apply, angles, rebase, rests, profile, ranges: P };
}
/* calm joints: whatever poses a body (clips, springs, a hand put on a cup), no joint may jump. Each one follows its pose through a short
   glide and never turns faster than a person could. calmer(bones)(dt) is called last, after everything else has posed them. */
function calmer(bones, { rate = 15, top = 5.2 } = {}) { const L = bones.filter(Boolean).map(b => ({ b, q: null })), inv = new B.Quaternion(), rel = new B.Quaternion();
  return dt => { if (dt <= 0) return; for (const e of L) { const q = e.b.rotationQuaternion; if (!q) continue; if (!e.q || dt > .25) { e.q = q.clone(); continue; }
    B.Quaternion.InverseToRef(e.q, inv); inv.multiplyToRef(q, rel); const ang = 2 * Math.acos(Math.min(1, Math.abs(rel.w))); if (ang < 1e-5) { e.q.copyFrom(q); continue; }
    const k = Math.min(1 - Math.exp(-dt * rate), top * dt / ang); B.Quaternion.SlerpToRef(e.q, q, k, e.q); q.copyFrom(e.q); } }; }
// reach: shoulder and elbow turned so that the hand gets to a place (world), the elbow hanging down and a little out. k = how much (0..1)
const _p1 = new V3(), _p2 = new V3(), _q0 = new B.Quaternion(), at = n => { n.computeWorldMatrix(true); return n.getAbsolutePosition(); };
function aimAt(b, child, to, k) { const p = at(b).clone(); at(child).subtractToRef(p, _p1); to.subtractToRef(p, _p2); if (_p1.length() < 1e-5 || _p2.length() < 1e-5) return; _p1.normalize(); _p2.normalize(); const ax = V3.Cross(_p1, _p2); if (ax.length() < 1e-5) return; const ang = Math.acos(clamp(V3.Dot(_p1, _p2), -1, 1)) * k;
  const P = b.parent.computeWorldMatrix(true), s = P.determinant() < 0 ? -1 : 1; P.invertToRef(_inv); V3.TransformNormalToRef(ax.normalize(), _inv, _ax); _ax.normalize(); B.Quaternion.RotationAxisToRef(_ax, ang * s, _q0); _q0.multiplyToRef(b.rotationQuaternion, b.rotationQuaternion); b.computeWorldMatrix(true); }
function reach(bone, side, to, k, yaw) { const u = bone['UpperArm.' + side], l = bone['LowerArm.' + side], w = bone['Wrist.' + side]; if (!u || !l || !w || k < .005) return false; const S = at(u).clone(), a = V3.Distance(S, at(l)), b = V3.Distance(at(l), at(w)); if (a < .01 || b < .01) return false;
  const d = to.subtract(S), D = clamp(d.length(), Math.abs(a - b) + .03, (a + b) * .97), n = d.normalize(), T = S.add(n.scale(D)), sd = side === 'R' ? 1 : -1, pole = new V3(Math.cos(yaw) * sd * .45, -1, -Math.sin(yaw) * sd * .45); pole.subtractInPlace(n.scale(V3.Dot(pole, n))); if (pole.length() < 1e-3) return false; pole.normalize();
  const h = (a * a - b * b + D * D) / (2 * D), E = S.add(n.scale(h)).add(pole.scale(Math.sqrt(Math.max(0, a * a - h * h)))); aimAt(u, l, E, k); aimAt(l, w, T, k); return true; }
G.actions = { turner, point, freeBody, limits, LIMITS, calmer, reach };
})();
