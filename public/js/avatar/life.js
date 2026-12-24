/* =====================================================================
   avatar/life.js - what makes a body belong where it stands
     attention   where everyone's eyes go: whoever is speaking, a thing rolling past, an animal close by, you. Heads follow a little, eyes do the rest.
     speech      the line on screen, handed to the face of the one who says it (avatar/face.js shapes the vowels)
     touch       click a dog, a cow, a hen beside you and you turn to it and reach out; it answers
     footing     feet find the ground they are over: on a slope one knee bends more, and the hips come down to let the lower foot reach
   ===================================================================== */
(() => {
const { B, V3, clamp } = G, PH = G.physics, A = G.avatar; if (!A) return;
const _p = new V3(), _m = new B.Matrix(), _t = new V3();
// a place, seen from a face: [toward its left, up] in radians
const seen = (face, at) => { face.node.computeWorldMatrix(true).invertToRef(_m); V3.TransformCoordinatesToRef(at, _m, _p); return _p.z > -.02 ? [Math.atan2(_p.x, Math.max(.02, _p.z)), Math.atan2(_p.y, Math.hypot(_p.x, _p.z))] : null; };
const headOf = who => who === 'Lola Almira' ? (G.lola && G.lola.body ? G.lola.body.face.node.getAbsolutePosition() : null) : who === 'Nang Iday' ? G.people && G.people.iday.headPos() : who === 'Bebe' ? G.people && G.people.bebe.headPos() : who === 'Ikaw' ? (A.active ? _t.set(A.x, A.y + 1.42, A.z) : null) : null;
// what is worth looking at from (x, z), facing yaw
function interest(x, y, z, yaw, me) {
  if (G.talkName && G.talkName !== me) { const h = headOf(G.talkName); if (h) return h; }
  const r = G.world && G.world.loud(x, z, 7); if (r) return _t.set(r.x, r.y, r.z);
  if (me !== 'Ikaw' && A.active && Math.hypot(A.x - x, A.z - z) < 6) return _t.set(A.x, A.y + 1.42, A.z);
  let best = null, bs = 0; if (G.world) for (const m of G.world.movers) { if (m.away || m.tag === 'you' || (m.ref && m.ref.name === me)) continue; const dx = m.x - x, dz = m.z - z, d = Math.hypot(dx, dz); if (d < .4 || d > 4.5) continue; const front = (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d; if (front < .45) continue; const s = front / d * (1 + Math.hypot(m.vx, m.vz)); if (s > bs) { bs = s; best = m; } }
  return best ? _t.set(best.x, (best.y || 0) + best.h * .75, best.z) : null; }
const line = () => (G.talkLine ? G.talkLine.text || '' : '');
const mine = A.faceQ = {}, tmp = { t: 0 }; let keep = null;
G.systems.add('attention', (t, dt) => {
  // you
  if (A.active) { if ((tmp.t -= dt) <= 0) { tmp.t = .12; const f = A.face, at = f && interest(A.x, A.y, A.z, A.yaw, 'Ikaw'); keep = at && at.clone(); } mine.talk = G.talkName === 'Ikaw'; mine.line = line(); mine.t0 = G.talkLine ? G.talkLine.t0 : 0; mine.mood = A.dancing || A.waveT > 0 ? .9 : undefined; mine.brow = A.grounded ? 0 : .8; mine.frown = A.bump > .1 ? .8 : 0; mine.gaze = keep && A.face ? seen(A.face, keep) : null; }
  // the others
  const cam = G.camera.position, all = [[G.people && G.people.iday, 'Nang Iday'], [G.people && G.people.bebe, 'Bebe'], [G.lola, 'Lola Almira']];
  for (const [P, who] of all) { const r = P && P.body; if (!r || !r.face) continue; const q = r.look || (r.look = {}), p = P.root.position; q.near = Math.hypot(cam.x - p.x, cam.z - p.z) < 18; if (!q.near) continue;
    if ((q.tt = (q.tt || 0) - dt) <= 0) { q.tt = .15; const at = interest(p.x, p.y, p.z, P.yaw && P.yaw.call ? P.yaw() : P.yaw, who); q.at = at && at.clone(); } q.talk = G.talkName === who; q.line = line(); q.t0 = G.talkLine ? G.talkLine.t0 : 0; q.gaze = q.at ? seen(r.face, q.at) : null; q.brow = P.startle > 0 ? 1.4 : 0; if (P.startle > 0) P.startle -= dt; }
}, { order: 63 });

/* the eyes go first, the head follows and takes most of the turn: G.headFollow(state, face gaze [left, up], turner, bone, dt) */
G.headFollow = (h, gaze, tr, bone, dt, k = 1) => { h.y = PH.damp(h.y || 0, gaze ? clamp((h.y || 0) + gaze[0] * .75, -.75, .75) * k : 0, 3.2, dt); h.x = PH.damp(h.x || 0, gaze ? clamp((h.x || 0) + gaze[1] * .5, -.35, .3) * k : 0, 3.2, dt); tr(bone.Neck, 'yaw', -h.y * .4); tr(bone.Head, 'yaw', -h.y * .6); tr(bone.Head, 'pitch', -h.x); };

/* ---------- touch ---------- */
let pet = null; A.touch = (ref, at) => { if (!A.active || A.view !== 'third' || A.seat || Math.hypot(at.x - A.x, at.z - A.z) > 2.4) return false; pet = { x: at.x, z: at.z, t: .5 }; if (A.interact) A.interact(); return true; };
G.systems.add('petting', (t, dt) => { if (!pet) return; const w = Math.atan2(pet.x - A.x, pet.z - A.z) - A.yaw; if (A.speed < .3) A.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * (1 - Math.exp(-dt * 7)); if ((pet.t -= dt) <= 0) pet = null; }, { order: 8 });

/* ---------- footing: two-bone legs reach for the ground under each foot ---------- */
const lift = {}, _a = new V3(), _b = new V3(), _c = new V3(), _e = new V3(), _ax = new V3(), _inv = new B.Matrix(), _q = new B.Quaternion();
const where = n => { n.computeWorldMatrix(true); return n.getAbsolutePosition(); };
function aim(b, from, to) { from.normalize(); to.normalize(); const ax = V3.Cross(from, to), l = ax.length(); if (l < 1e-5) return; ax.scaleInPlace(1 / l); const P = b.parent.computeWorldMatrix(true), s = P.determinant() < 0 ? -1 : 1; P.invertToRef(_inv); V3.TransformNormalToRef(ax, _inv, _ax); _ax.normalize(); B.Quaternion.RotationAxisToRef(_ax, Math.atan2(l, V3.Dot(from, to)) * s, _q); _q.multiplyToRef(b.rotationQuaternion, b.rotationQuaternion); b.computeWorldMatrix(true); }
/** footing(id, bone, base height, ground(x, z), k, dt, lower(d), drop, soles { L, R }, fwd [x, z]) : the feet stay where the clip put them (or on the ground under them),
    the body comes down by `drop` (a crouch) or as far as the lower foot needs, and the knees bend to make it fit. soles: how high each ankle sits when the foot is flat; it never goes lower. Works for any legs: a foot that hangs
    under its shin keeps its own turn, one that hangs off the root (Ikaw's file) is carried along. */
const _fm = new B.Matrix(), _sc = new V3(), _tp = new V3();
G.footing = (id, bone, base, ground, k, dt, lower, drop = 0, soles = null, fwd = null) => { if (!bone['Foot.L'] || !bone['Foot.R'] || !bone['LowerLeg.L'] || !bone['LowerLeg.R']) return; const st = lift[id] || (lift[id] = { L: 0, R: 0, d: 0 }), P = {}, F = {};
  for (const s of ['L', 'R']) { const f = where(bone['Foot.' + s]); P[s] = f.clone(); F[s] = bone['Foot.' + s].getWorldMatrix().clone(); st[s] = PH.damp(st[s], k * clamp(ground(f.x, f.z) - base + (soles ? Math.max(0, soles[s] - (f.y - base)) : 0), -.24, .3), 14, dt); } st.d = PH.damp(st.d, Math.min(0, st.L, st.R), 12, dt); if (Math.abs(st.L) + Math.abs(st.R) < .008 && drop < .004) return;
  const legs = ['L', 'R'].map(s => { const th = bone['UpperLeg.' + s], sh = bone['LowerLeg.' + s], a = where(th).clone(), b = where(sh).clone(); return { s, th, sh, ft: bone['Foot.' + s], l1: V3.Distance(a, b), l2: V3.Distance(b, P[s]) }; });
  lower(st.d - drop); for (const { s, th, sh, ft, l1, l2 } of legs) { const T = P[s]; T.y += st[s]; _a.copyFrom(where(th)); _b.copyFrom(where(sh)); const free = ft.parent !== sh, d = clamp(V3.Distance(_a, T), .05, (l1 + l2) * .998); if (l1 < 1e-3) continue;
    // the knee: to the side it already bends to, and forward when she goes down
    const dir = T.subtract(_a).normalize(), h = (l1 * l1 - l2 * l2 + d * d) / (2 * d), o = Math.sqrt(Math.max(0, l1 * l1 - h * h)), kn = _b.subtract(_a), fx = fwd ? fwd[0] : Math.sin(A.yaw), fz = fwd ? fwd[1] : Math.cos(A.yaw); kn.subtractInPlace(dir.scale(V3.Dot(kn, dir))); const fk = drop * 2.4 + .004; kn.x += fx * fk; kn.z += fz * fk; kn.subtractInPlace(dir.scale(V3.Dot(kn, dir))); kn.normalize(); _e.copyFrom(_a).addInPlace(dir.scale(h)).addInPlace(kn.scale(o));
    aim(th, _b.subtract(_a), _e.subtract(_a)); _b.copyFrom(where(sh)); if (free) shinTo(sh, _b, T); else { _c.copyFrom(where(ft)); aim(sh, _c.subtract(_b), T.subtract(_b)); }
    ft.parent.computeWorldMatrix(true).invertToRef(_inv); F[s].multiplyToRef(_inv, _fm); _fm.decompose(_sc, ft.rotationQuaternion, _tp); if (free) { V3.TransformCoordinatesToRef(T, _inv, ft.position); } ft.computeWorldMatrix(true); } };
// a shin without a foot under it: which way it points is learnt once from where its foot was
const shinAx = new Map(); function shinTo(sh, from, to) { const ax = shinAx.get(sh); if (!ax) return; const w = V3.TransformNormal(ax, sh.getWorldMatrix()); aim(sh, w, to.subtract(from)); }
G.learnShins = bone => { for (const s of ['L', 'R']) { const sh = bone['LowerLeg.' + s], ft = bone['Foot.' + s]; if (!sh || !ft || ft.parent === sh) continue; const a = where(sh).clone(), b = where(ft).clone(); sh.getWorldMatrix().invertToRef(_inv); shinAx.set(sh, V3.TransformNormal(b.subtract(a), _inv).normalize()); } };
/* seated or lying, the legs are bent bone by bone: a foot that hangs off the root goes where its shin ends */
G.carryFeet = (bone, len) => { for (const s of ['L', 'R']) { const sh = bone['LowerLeg.' + s], ft = bone['Foot.' + s], ax = sh && shinAx.get(sh); if (!ax) continue; const a = where(sh), w = V3.TransformNormal(ax, sh.getWorldMatrix()).normalize(), T = a.add(w.scale(len[s])); ft.parent.computeWorldMatrix(true).invertToRef(_inv); V3.TransformCoordinatesToRef(T, _inv, ft.position); ft.computeWorldMatrix(true); } };
})();
