/* =====================================================================
   avatar/hair.js - hair for our own people, grown on the very skull it covers (avatar/face.js), so the hairline is clean and no skin shows through
   Every strand is a path over the skull, from a point on the hairline to the place where the hair is gathered; between two paths the surface dips a
   little. Styles (look.style):
     braid    swept back, a long braid down the back that swings as Ikaw moves (Ikaw)      bun    swept up into a knot (Nang Iday, Lola)
     bob      falls from the crown to the jaw, with a fringe (Bebe)
   look: { style, hair, volume, part, locks, ribbon, flower }     G.hair.build(look, tools) -> { step(dt) }
   ===================================================================== */
(() => {
const { B, V3, scene, clamp } = G, PH = G.physics, sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, TAU = Math.PI * 2;
const hex = h => { const c = B.Color3.FromHexString(h); return [c.r, c.g, c.b]; }, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), mul = (c, k) => c.map(v => v * k);
// the hairline: how far down from the crown (angle) the hair begins, by direction (0 = forehead, PI = nape); the same on both sides
const LINE = [[0, .93], [.3, .92], [.62, .99], [.9, 1.2], [1.12, 1.42], [1.3, 1.6], [1.45, 1.52], [1.62, 1.3], [1.85, 1.34], [2.1, 1.66], [2.5, 2.08], [Math.PI, 2.2]];
const lineAt = a => { a = Math.abs(a); let i = 0; while (i < LINE.length - 2 && LINE[i + 1][0] < a) i++; const p = LINE[Math.max(0, i - 1)][1], q = LINE[i], r = LINE[i + 1], s = LINE[Math.min(LINE.length - 1, i + 2)][1], t = clamp((a - q[0]) / (r[0] - q[0]), 0, 1); return .5 * (2 * q[1] + (r[1] - p) * t + (2 * p - 5 * q[1] + 4 * r[1] - s) * t * t + (3 * q[1] - p - 3 * r[1] + s) * t * t * t); };
const dir = (ph, th) => [Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)], ang = d => [Math.atan2(d[0], d[2]), Math.acos(clamp(d[1], -1, 1))];
const slerp = (a, b, t) => { const c = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1), w = Math.acos(c), s = Math.sin(w); if (s < 1e-4) return a; const k = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s; return a.map((v, i) => v * k + b[i] * q); };
// rounded strands with crisp valleys between them, not all of the same width (x runs once round the head)
const strand = (x, n) => { const k = x * n + .32 * Math.sin(x * TAU * 3 + 1) + .22 * Math.sin(x * TAU * 7), f = Math.abs(Math.cos(Math.PI * k)); return Math.pow(f, .55); };

const coil = (u, v) => .5 + .5 * Math.cos(TAU * (7 * u + 2.2 * v));                                    // the turns of a bun

function build(L, { M, S, put, side, lite, node, neck }) {
  const base = hex(L.hair), dark = mul(base, .55), light = mix(base, [.62, .42, .3], L.style === 'bun' && base[0] > .6 ? 0 : .22), grey = base[0] > .6, V = L.volume ?? 1, mat = G.mat('hair_' + L.hair, { diffuse: B.Color3.White(), specular: grey ? new B.Color3(.12, .12, .12) : new B.Color3(.26, .2, .17), power: 38, emissive: new B.Color3(.2, .19, .185) });
  if (side !== undefined) mat.sideOrientation = side; if (G.softSun) G.softSun(mat); const e0 = mat.emissiveColor.clone(), day = St => mat.emissiveColor.copyFrom(e0).scaleInPlace(.45 + .85 * (1 - (St.night || 0))); G.onTime.push(day); if (G.state) day(G.state);
  const tint = (g, v) => mix(mix(dark, base, sm(.1, .75, g)), light, .55 * sm(.55, 1, g) * Math.sin(Math.PI * clamp(v, 0, 1)));       // valleys darker, the round of a strand catches the light half way
  const out = (d, off) => { const [ph, th] = ang(d), q = S(ph, th); return q.map((c, i) => c + d[i] * off); };
  const m = new M(), swing = []; let gather = null, tipL = null, faceSign = 0, lastGap = null;
  if (L.style === 'bob') {
    const NU = lite ? 96 : 176, NV = lite ? 14 : 24, n = 30, fringe = ph => sm(1.02, .78, Math.abs(ph + .12)), hem = ph => mix([-.103 - .005 * Math.cos(ph)], [.026 - .02 * Math.min(1, Math.abs(ph + .12))], fringe(ph))[0];
    m.grid(NU, NV, (u, v) => { const ph = u * TAU - Math.PI, x = u, g = strand(x, n), th1 = 1.35, e = hem(ph) + .003 * g; const vv = Math.pow(v, .85), k = vv < .5 ? vv / .5 : 1, d = dir(ph + .10 * (1 - k) * Math.sin(ph), Math.max(.02, th1 * k)); const T = (.0155 + .006 * sm(0, .5, vv)) * V, p = out(d, T + .0034 * g * sm(.06, .3, vv)); if (vv <= .5 || p[1] < e) { if (p[1] < e) p[1] = e; if (vv <= .5) return p; }
      const t = (vv - .5) / .5, y = p[1] + (e - p[1]) * t, fl = 1 + (.09 * Math.sin(Math.PI * t * .75) - .10 * t * t) * (1 - fringe(ph) * .7), back = 1 - .1 * t * sm(.25, -.6, d[2]); return [p[0] * fl, Math.min(y, p[1]), p[2] * fl * back + (fringe(ph) > .5 ? .004 * t : 0)]; },
    (u, v) => tint(strand(u, n), v * .8 + .1), true);
    // the inside, so nobody looks up into an empty shell
    m.grid(NU >> 1, 4, (u, v) => { const ph = Math.PI - u * TAU, e = hem(ph), d = dir(ph, 1.35), p = out(d, .012), y = p[1] + (e + .014 - p[1]) * v; const q = 1 - .1 * v * sm(.25, -.6, d[2]) - .05 * v; return [p[0] * (1 - .05 * v), Math.min(y, p[1]), p[2] * q]; }, mul(base, .85));
  } else {
    const high = L.style === 'bun', G0 = dir(Math.PI, high ? 1.12 : 1.72), NU = lite ? 120 : 232, NV = lite ? 13 : 24, n = L.strands || 28, part = L.part ?? .22; gather = G0;
    const surf = (u, w) => { const ph = u * TAU - Math.PI, th = lineAt(ph), a = dir(ph, th), d = slerp(a, G0, w), g = strand(u, n), front = Math.exp(-ph * ph / 1.1), pt = Math.exp(-(((ph - part) / .075) ** 2)) * (1 - sm(.12, .42, w)); const T = (.0105 + .010 * front * Math.sin(Math.PI * Math.min(1, w * 1.5 + .05)) * V) * V * sm(-.03, .13, w) * (1 - .35 * sm(.75, 1, w)); return out(d, -.0016 + T + (.0036 * g - .001) * sm(.0, .14, w) * (1 - .5 * sm(.85, 1, w)) - .007 * pt * sm(0, .1, w)); };
    m.grid(NU, NV, (u, v) => surf(u, 1 - Math.pow(v, .8) * 1), (u, v) => { const w = 1 - Math.pow(v, .8); return mix(tint(strand(u, n), w), hex(L.skin), .42 * sm(.05, 0, w)); });       // the first few millimetres fade into the skin
    // a few loose locks in front of the ears
    for (const sx of [-1, 1]) for (let i = 0; i < (L.locks ?? 2); i++) { const a = out(dir(sx * (1.02 + .2 * i), 1.27 + .16 * i), .003), ln = (.082 - .026 * i) * (L.lockLen || 1), pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push([a[0] + sx * (.011 * Math.sin(Math.PI * Math.min(1, t * 1.15)) + .002 * t), a[1] - ln * t, a[2] + (.006 - .004 * i) * Math.sin(Math.PI * t) - .006 * t]); } m.tube(pts, v => .0052 * (1 - .25 * i) * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, .16 + v * .84))), .8) + .0002, lite ? 6 : 9, (u, v) => mix(base, light, .3 * Math.sin(Math.PI * v)), .62); }
    const c = out(G0, high ? .036 : .002);
    if (high) { const r = (L.bun || 1) * .046, NB = lite ? 26 : 44; m.grid(NB, lite ? 12 : 20, (u, v) => { const a = u * TAU, t = v * Math.PI, g = coil(u, v), q = r * (1 + .07 * g); const e1 = [1, 0, 0], e2 = [0, G0[2] * -1, G0[1]], x = Math.sin(t) * Math.cos(a), y = Math.sin(t) * Math.sin(a), z = Math.cos(t); return [0, 1, 2].map(i => c[i] + (e1[i] * x + e2[i] * y) * q + G0[i] * z * q * .86); }, (u, v) => tint(coil(u, v), .5));
      m.grid(lite ? 18 : 30, 8, (u, v) => { const a = u * TAU, b = -v * TAU, R = r * .72, q = .0075, x = Math.cos(a) * (R + q * Math.cos(b)), y = Math.sin(a) * (R + q * Math.cos(b)), z = q * Math.sin(b), e2 = [0, -G0[2], G0[1]], c1 = out(G0, .012); return [c1[0] + x, c1[1] + e2[1] * y + G0[1] * z, c1[2] + e2[2] * y + G0[2] * z]; }, L.ribbon ? hex(L.ribbon) : dark); }
    else { // the braid: three strands laid over each other, thinner toward the end, a ribbon, a tuft
      const bn = new B.TransformNode('braid', scene), b = new M(), len = L.braid || .30, NS = lite ? 60 : 110, sides = lite ? 7 : 10, turns = 4.6; bn.parent = node; bn.position.set(c[0], c[1], c[2]);
      const mid = t => [0, -.010 - len * t, -.010 - .026 * Math.sin(Math.PI * Math.min(1, t * 1.25)) - .012 * t], thick = t => .0165 * (1 - .52 * t) * (1 - .5 * Math.exp(-t * 26));
      for (let s = 0; s < 3; s++) { const pts = []; for (let k = 0; k <= NS; k++) { const t = k / NS, q = t * turns * TAU + s * TAU / 3, p = mid(t), w = thick(t); pts.push([p[0] + Math.sin(q) * w * 1.02, p[1], p[2] + Math.sin(2 * q) * w * .5]); } b.tube(pts, v => thick(v) * .74, sides, (u, v) => mix(mix(dark, base, .75), light, .5 * Math.max(0, Math.sin(v * turns * 2 * TAU + s * 2.1))), .8); }
      const e = mid(1), rb = L.ribbon ? hex(L.ribbon) : dark; b.tube([[e[0], e[1] + .012, e[2]], [e[0], e[1], e[2]], [e[0], e[1] - .012, e[2]]], v => .0105 - .001 * Math.abs(v - .5), 12, rb); for (const sx of [-1, 1]) b.grid(8, 5, (u, v) => { const a = -u * TAU, t = v * Math.PI; return [e[0] + sx * (.016 + .0125 * Math.cos(t)), e[1] + .0095 * Math.sin(t) * Math.sin(a) * (1 + .4 * Math.cos(t)), e[2] - .008 + .004 * Math.sin(t) * Math.cos(a) * sx]; }, rb);
      for (let s = 0; s < 5; s++) { const a = s / 5 * TAU, pts = []; for (let k = 0; k <= 7; k++) { const t = k / 7; pts.push([e[0] + Math.cos(a) * .006 * Math.sin(Math.PI * (.25 + t * .6)), e[1] - .008 - .052 * t, e[2] + Math.sin(a) * .006 * Math.sin(Math.PI * (.25 + t * .6)) + .004 * t]); } b.tube(pts, v => .0055 * Math.pow(1 - v, .6) + .0002, 6, mix(base, light, .25)); }
      const bm = b.build('face_hairbraid', mat); put(bm, bn); G.cast(bm); swing.push(bn); tipL = new V3(...mid(1)); }
  }
  const hm = m.build('face_hair', mat); put(hm); G.cast(hm);
  // a gumamela tucked behind their left ear: five petals, a long stamen
  if (L.flower) { const f = new M(), pc = hex(L.flower), n0 = new B.TransformNode('flower', scene); n0.parent = node; n0.position.set(.088, .03, .012); n0.rotation.set(-.12, 1.02, -.18);
    for (let p = 0; p < 5; p++) { const a0 = p / 5 * TAU + .3; for (const flip of [1, -1]) f.grid(8, 7, (u, v) => { const r = .004 + .034 * v, w = (u - .5) * 2 * flip, sp = w * .74 * Math.pow(Math.sin(Math.PI * (.12 + .7 * v)), .7), a = a0 + sp; const z = .004 + .016 * Math.sin(v * 1.9) - .010 * v * v + .003 * Math.sin(w * 7 + p) * v * v + .0045 * w * flip * (1 - .3 * v) + (flip < 0 ? -.0004 : 0); return [Math.cos(a) * r, Math.sin(a) * r, z]; }, (u, v) => mix(mul(pc, .45), mix(pc, [1, .62, .55], .22 * v), sm(.02, .4, v))); }
    f.tube([[0, 0, .004], [.001, .002, .02], [.002, .006, .036]], v => .0014 * (1 - .3 * v), 6, [.95, .72, .4]); for (let i = 0; i < 12; i++) { const a = i * 2.4, z = .024 + .001 * i; f.grid(5, 4, (u, v) => { const b = -u * TAU, t = v * Math.PI; return [.0015 + Math.cos(a) * .0042 + .0015 * Math.sin(t) * Math.cos(b), .003 + Math.sin(a) * .0042 + .0015 * Math.sin(t) * Math.sin(b), z + .0015 * Math.cos(t)]; }, [1, .84, .3]); }
    for (const s of [-1, 1]) f.grid(6, 6, (u, v) => { const w = (u - .5) * .022 * Math.sin(Math.PI * Math.min(1, v * .92 + .06)); return [s * (.02 + .036 * v), -.016 - .012 * v + w, -.004 + .004 * Math.sin(v * 3) - Math.abs(w) * .3]; }, (u, v) => mul([.2, .42, .16], .8 + .4 * v)); const fm = f.build('face_flower', mat); put(fm, n0); }

  /* the braid hangs: it lags a little behind when Ikaw turns or starts, and settles, without ever trembling: the push comes from a smoothed
     speed (a raw one jumps with every frame), and the springs do not ring */
  const sx = PH.spring(0), sz = PH.spring(0), p0 = new V3(), v0 = new V3(), v1 = new V3(), inv = new B.Matrix(), a = new V3(), d = new V3(), dl = new V3(); let first = true, push = 0, outS = 0;
  return { gather, gap: () => lastGap, step(dt) { if (!swing.length || dt <= 0) return; const p = node.getAbsolutePosition(); if (first || V3.DistanceSquared(p, p0) > 4) { first = false; p0.copyFrom(p); v0.setAll(0); return; }
      p.subtractToRef(p0, a); a.scaleInPlace(1 / dt); p0.copyFrom(p); v1.copyFrom(v0); V3.LerpToRef(v0, a, 1 - Math.exp(-dt * 7), v0); v0.subtractToRef(v1, d); node.getWorldMatrix().invertToRef(inv);
      dl.set(0, -1, 0); V3.TransformNormalToRef(dl, inv, dl); dl.normalize(); const acc = d.scaleInPlace(1 / dt * .03); V3.TransformNormalToRef(acc, inv, acc);   // down, and the push of their own movement, in the head's space
      PH.stepSpring(sx, clamp(-Math.atan2(dl.z, -dl.y) * .8 + clamp(acc.z, -.25, .25), -.5, .32), 6, .9, dt); PH.stepSpring(sz, clamp(Math.atan2(dl.x, -dl.y) * .8 - clamp(acc.x, -.25, .25), -.4, .4), 6, .9, dt);
      for (const n of swing) n.rotation.set(sx.x, 0, sz.x); if (neck && tipL) keepOut(dt); } };
  /* the braid never goes into the body: its tip stays behind the back (a plane through the neck, facing the way the body faces, set back by
     about the depth of the upper back). The exact turn that puts the tip on that plane is found by halving, so it changes as smoothly as the
     body moves; it is added on top of the spring (never written into it), eased in fast and out slowly. Test: tests/e2e/run.mjs smooth. */
  function keepOut(dt) {
    const bn = swing[0]; let root = node; while (root.parent) root = root.parent;
    const np = neck.getAbsolutePosition(), hp = node.getAbsolutePosition(), back = .65 * V3.Distance(np, hp) + .035;
    const rf = root.getDirection(V3.Forward()); rf.y = 0; if (rf.lengthSquared() < 1e-6) return; rf.normalize();
    if (!faceSign) { const ff = V3.TransformNormal(new V3(0, 0, 1), node.getWorldMatrix()); faceSign = V3.Dot(ff, rf) < 0 ? -1 : 1; } rf.scaleInPlace(faceSign);   // which way the body faces, from how the face sat at the start
    const inside = k => { bn.rotation.set(sx.x + k, 0, sz.x); bn.computeWorldMatrix(true); return V3.Dot(V3.TransformCoordinates(tipL, bn.getWorldMatrix()).subtract(np), rf) + back; };
    if (!outS) outS = inside(.2) < inside(-.2) ? 1 : -1;                                       // which way of turning takes the tip out of the back
    let need = 0; if (inside(0) > 0) { let lo = 0, hi = 1.2; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (inside(outS * m) > 0) lo = m; else hi = m; } need = hi; }
    if (G.params.has('nokeepout')) need = 0;                                                      // ?nokeepout: measure only (to compare)
    push += (need - push) * (1 - Math.exp(-dt * (need > push ? 16 : 4))); lastGap = .015 - inside(outS * push);
  }
}
G.hair = { build };

/* strong sun, true colours: above about three quarters of full brightness a surface gets brighter ever more slowly and keeps its hue, instead of
   burning out to white (skin, hair and cloth of our own people) */
class SoftSun extends B.MaterialPluginBase {
  constructor(m) { super(m, 'SoftSun', 220, { SOFTSUN: false }); this._enable(true); }
  prepareDefines(d) { d.SOFTSUN = true; }
  getClassName() { return 'SoftSun'; }
  // the engine cuts light off at 1 for each colour on its own, which turns bright coral into cream: keep the full sum, then ease it down below
  getCustomCode(type) { return type === 'fragment' ? { '!clamp\\(diffuseBase\\*diffuseColor\\+emissiveColor\\+vAmbientColor,0\\.0,1\\.0\\)': 'max(diffuseBase*diffuseColor+emissiveColor+vAmbientColor,vec3(0.0))', CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR: `#ifdef SOFTSUN
float ss_ = max(color.r, max(color.g, color.b)); if (ss_ > 0.55) color.rgb *= (0.55 + 0.37 * (1.0 - exp(-(ss_ - 0.55) / 0.55))) / ss_;
#endif` } : null; }
}
G.softSun = m => { if (!m._softSun) m._softSun = new SoftSun(m); return m; };
})();
