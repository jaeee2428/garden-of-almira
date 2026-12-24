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

/* ---------- touch ---------- */
let pet = null; A.touch = (ref, at) => { if (!A.active || A.view !== 'third' || A.seat || Math.hypot(at.x - A.x, at.z - A.z) > 2.4) return false; pet = { x: at.x, z: at.z, t: .5 }; if (A.interact) A.interact(); return true; };
G.systems.add('petting', (t, dt) => { if (!pet) return; const w = Math.atan2(pet.x - A.x, pet.z - A.z) - A.yaw; if (A.speed < .3) A.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * (1 - Math.exp(-dt * 7)); if ((pet.t -= dt) <= 0) pet = null; }, { order: 8 });

/* ---------- footing: two-bone legs reach for the ground under each foot ---------- */
const lift = {}, _a = new V3(), _b = new V3(), _c = new V3(), _e = new V3(), _ax = new V3(), _inv = new B.Matrix(), _q = new B.Quaternion();
const where = n => { n.computeWorldMatrix(true); return n.getAbsolutePosition(); };
function aim(b, from, to) { from.normalize(); to.normalize(); const ax = V3.Cross(from, to), l = ax.length(); if (l < 1e-5) return; ax.scaleInPlace(1 / l); const P = b.parent.computeWorldMatrix(true), s = P.determinant() < 0 ? -1 : 1; P.invertToRef(_inv); V3.TransformNormalToRef(ax, _inv, _ax); _ax.normalize(); B.Quaternion.RotationAxisToRef(_ax, Math.asin(Math.min(1, l)) * s, _q); _q.multiplyToRef(b.rotationQuaternion, b.rotationQuaternion); b.computeWorldMatrix(true); }
/** footing(id, bone, holder, base height, ground(x, z), k, dt) -> how far the hips came down */
G.footing = (id, bone, base, ground, k, dt, lower) => { if (!bone['Foot.L'] || !bone['Foot.R'] || !bone['LowerLeg.L']) return; const st = lift[id] || (lift[id] = { L: 0, R: 0, d: 0 }), P = {};
  for (const s of ['L', 'R']) { const f = where(bone['Foot.' + s]); P[s] = f.clone(); st[s] = PH.damp(st[s], k * clamp(ground(f.x, f.z) - base, -.24, .3), 14, dt); } st.d = PH.damp(st.d, Math.min(0, st.L, st.R), 12, dt); if (Math.abs(st.L) + Math.abs(st.R) < .008) return;
  lower(st.d); for (const s of ['L', 'R']) { const th = bone['UpperLeg.' + s], sh = bone['LowerLeg.' + s], ft = bone['Foot.' + s], T = P[s]; T.y += st[s]; _a.copyFrom(where(th)); _b.copyFrom(where(sh)); _c.copyFrom(where(ft)); const free = ft.parent !== sh, l1 = V3.Distance(_a, _b), l2 = V3.Distance(_b, _c), d = clamp(V3.Distance(_a, T), .05, (l1 + l2) * .998); if (l1 < 1e-3) continue;
    // the knee: on the same side it already bends to
    const dir = T.subtract(_a).normalize(), h = (l1 * l1 - l2 * l2 + d * d) / (2 * d), o = Math.sqrt(Math.max(0, l1 * l1 - h * h)); const kn = _b.subtract(_a); kn.subtractInPlace(dir.scale(V3.Dot(kn, dir))); if (kn.length() < 1e-3) kn.set(Math.sin(A.yaw), 0, Math.cos(A.yaw)); kn.normalize(); _e.copyFrom(_a).addInPlace(dir.scale(h)).addInPlace(kn.scale(o));
    aim(th, _b.subtract(_a), _e.subtract(_a)); _b.copyFrom(where(sh)); if (free) { ft.parent.computeWorldMatrix(true).invertToRef(_inv); V3.TransformCoordinatesToRef(T, _inv, ft.position); ft.computeWorldMatrix(true); } else { _c.copyFrom(where(ft)); aim(sh, _c.subtract(_b), T.subtract(_b)); } } };
})();
