/* =====================================================================
   avatar/face.js - living faces for our own people: Ikaw, Nang Iday, Bebe and Lola Almira
   A head sculpted in code (one smooth skull with brow, nose, cheeks, lips and chin), round eyes that turn, lids that blink, lashes, brows, and
   lips that shape the vowels of the line being spoken. It sits under the hair of the model and hangs on its Head bone.
     G.face.attach({ res, top, head, neck, look, side, size }) -> face      build it at the model's rest pose
     face.step(dt, { talk, line, gaze: [right, up], mood, near })    every frame
   Four parts move on their own, and none of them touches another's: the gaze (eyes, lids follow), the blink (lids), speech (mouth), mood (brows,
   corners of the mouth, cheeks). Each is eased with springs, so nothing snaps.
   A player's own avatar keeps its own face: G.face.borrow(res) finds its blink / mouth shapes and eye bones, if it has any, and drives them the same way.
   Space: metres, y up, the face toward +z, the character's left at +x (glTF's own), at the size of the 1.8 m source model.
   ===================================================================== */
(() => {
const { B, V3, scene, clamp } = G, PH = G.physics, hex = h => { const c = B.Color3.FromHexString(h); return [c.r, c.g, c.b]; };
const C0 = [0, 1.685, .055], HEAD0 = [0, 1.587, .043], sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, ga = (x, s) => Math.exp(-(x * x) / (s * s));
const EYE = { x: .0352, y: .003, r: .0232 };

/* ---------- the skull: a direction -> a point, in the head's own space (0,0,0 = between the ears) ---------- */
function skull(L) {
  const age = L.age || 0, kid = L.kid || 0, wide = L.wide || 1;
  return (ph, th) => {
    const st = Math.sin(th), dx = st * Math.sin(ph), dy = Math.cos(th), dz = st * Math.cos(ph), a = .0845 * wide, b = dy > 0 ? .117 : .131 - .012 * kid, c = dz > 0 ? .103 : .1, p = 2.25;
    const r = 1 / Math.pow(Math.pow(Math.abs(dx / a), p) + Math.pow(Math.abs(dy / b), p) + Math.pow(Math.abs(dz / c), p), 1 / p); let x = dx * r, y = dy * r, z = dz * r;
    const low = sm(-.005, -.125, y); x *= 1 - (.3 - .1 * kid) * low; if (z > 0) z *= 1 - .1 * low; else z *= 1 - .5 * low; { const jw = sm(-.05, -.115, y) * sm(.075, -.03, z); y += .03 * jw; x *= 1 - .1 * jw; }                 // the jaw narrows to the chin, the back of the head runs into the neck
    const f = sm(-.02, .05, z); if (f > 0) { const ax = Math.abs(x);
      let d = -.0085 * ga(ax - EYE.x, .0235) * ga(y - EYE.y - .002, .0175);                                          // eye sockets
      d += .0035 * ga(ax - .03, .024) * ga(y - .035, .009);                                                         // brow
      d += (.0052 - .003 * kid) * ga(x, .0095) * sm(-.045, -.02, y) * sm(.034, .008, y);                              // bridge of the nose
      d += (.0165 - .005 * kid) * ga(x, .0125) * ga(y + .0325, .0125) + .0062 * ga(ax - .0105, .0072) * ga(y + .037, .008);   // tip and wings
      d += (.0088 + .004 * kid - .002 * age) * ga(ax - .044, .025) * ga(y + .032, .024);                               // cheeks
      d += .005 * ga(x, .026) * ga(y + .064, .016) - .003 * ga(ax - .0275, .006) * ga(y + .064, .008);                // the mouth sits on a soft rise, dimples at its corners
      d += .0095 * ga(x, .019) * ga(y + .104, .015) - .0025 * ga(x, .022) * ga(y + .084, .006);                         // chin, and the fold under the lip
      if (age) d -= age * (.0032 * ga(ax - .03 - .35 * Math.max(0, -.036 - y), .0035) * sm(-.03, -.042, y) * sm(-.078, -.062, y) + .0022 * ga(ax - .034, .018) * ga(y + .024, .0035));   // laugh lines, a fold under each eye
      z += d * f; x += Math.sign(x) * .35 * Math.max(0, d) * f * Math.min(1, ax / .04); }
    return [x, y, z]; };
}
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
/* ---------- a tiny mesh maker: smooth, coloured by vertex ---------- */
class M { constructor() { this.p = []; this.c = []; this.i = []; }
  grid(nu, nv, f, col, close = false) { const b = this.p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, q = f(u, v); this.p.push(...q); this.c.push(...(typeof col === 'function' ? col(u, v, q) : col), 1); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, d = a + nu + 1; this.i.push(a, a + 1, d + 1, a, d + 1, d); } return this; }
  tube(pts, rad, sides, col, flat = 1) { const n = pts.length - 1; return this.grid(sides, n, (u, v) => { const k = Math.min(n, Math.round(v * n)), P = pts[k], A = pts[Math.max(0, k - 1)], D = pts[Math.min(n, k + 1)], t = unit([D[0] - A[0], D[1] - A[1], D[2] - A[2]]), e = unit([-t[1], t[0], 0]), o = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]], r = typeof rad === 'function' ? rad(v) : rad, a = -u * 2 * Math.PI;
    return [0, 1, 2].map(m => P[m] + (e[m] * Math.cos(a) + o[m] * Math.sin(a) * flat) * r); }, col); }
  build(name, mat, dyn) { const m = new B.Mesh(name, scene), vd = new B.VertexData(), n = []; B.VertexData.ComputeNormals(this.p, this.i, n); this.weldN(n); vd.positions = this.p; vd.indices = this.i; vd.normals = n; vd.colors = this.c; vd.applyToMesh(m, !!dyn); m.material = mat; m.isPickable = false; m.receiveShadows = true; return m; }
  weldN(n) { const k = new Map(); for (let i = 0; i < n.length; i += 3) { const id = Math.round(this.p[i] * 2e5) + '_' + Math.round(this.p[i + 1] * 2e5) + '_' + Math.round(this.p[i + 2] * 2e5), s = k.get(id); if (s) s.push(i); else k.set(id, [i]); } for (const s of k.values()) { if (s.length < 2) continue; const v = [0, 0, 0]; s.forEach(i => { v[0] += n[i]; v[1] += n[i + 1]; v[2] += n[i + 2]; }); const u = unit(v); s.forEach(i => { n[i] = u[0]; n[i + 1] = u[1]; n[i + 2] = u[2]; }); } }
}
/* ---------- the eye's picture: white, iris with a dark ring, pupil, two lights ---------- */
const eyes = {};
function eyeMat(iris, haze) { const k = iris + haze; if (eyes[k]) return eyes[k]; const N = 256, t = new B.DynamicTexture('eye_' + k, N, scene, true), g = t.getContext(), h = N / 2, R = N * .3, w = haze ? '#e9e4dc' : '#f6f1e8';
  const white = g.createRadialGradient(h, h, R, h, h, h); white.addColorStop(0, w); white.addColorStop(.75, w); white.addColorStop(1, '#c9a99a'); g.fillStyle = white; g.fillRect(0, 0, N, N);
  const [r, gg, b] = hex(iris).map(v => Math.round(v * 255)), sh = f => `rgb(${[r, gg, b].map(v => Math.min(255, Math.round(v * f))).join()})`, ig = g.createRadialGradient(h, h + R * .35, R * .1, h, h, R); ig.addColorStop(0, sh(1.75)); ig.addColorStop(.55, sh(1.1)); ig.addColorStop(.86, sh(.6)); ig.addColorStop(1, sh(.28)); g.fillStyle = ig; g.beginPath(); g.arc(h, h, R, 0, 7); g.fill();
  g.strokeStyle = sh(1.5); g.globalAlpha = .25; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; g.beginPath(); g.moveTo(h + Math.cos(a) * R * .48, h + Math.sin(a) * R * .48); g.lineTo(h + Math.cos(a + .05) * R * .84, h + Math.sin(a + .05) * R * .84); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = haze ? 'rgba(60,56,60,.75)' : '#0d0806'; g.beginPath(); g.arc(h, h, R * .46, 0, 7); g.fill(); if (haze) { g.fillStyle = `rgba(214,216,222,${haze})`; g.beginPath(); g.arc(h, h, R * .98, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(h - R * .34, h - R * .4, R * .23, R * .27, -.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(h + R * .36, h + R * .38, R * .1, 0, 7); g.fill();
  t.update(); const m = eyes[k] = G.mat('eye_' + k, { diffuse: B.Color3.White(), specular: new B.Color3(.55, .55, .55), power: 160, emissive: new B.Color3(.16, .155, .15) }); m.diffuseTexture = t; return m; }

const mats = {};
const skinMat = (side, over = 0) => { const k = 'skin' + side + (over ? 'over' : ''); if (mats[k]) return mats[k]; const m = mats[k] = G.mat('face_' + k, { diffuse: new B.Color3(.86, .86, .86), specular: new B.Color3(.085, .07, .06), power: 26, emissive: new B.Color3(.38, .33, .31) }); if (over) m.zOffset = -over;   // lips, brows and folds lie on the skin: from afar they must still win over it
  if (G.softSun) G.softSun(m);
  const f = new B.FresnelParameters(); f.bias = .45; f.power = 2.2; f.leftColor = new B.Color3(1, 1, 1); f.rightColor = new B.Color3(.62, .62, .62); m.emissiveFresnelParameters = f; if (side !== undefined) m.sideOrientation = side; const e0 = m.emissiveColor.clone(); G.onTime.push(S => m.emissiveColor.copyFrom(e0).scaleInPlace(.5 + .9 * (1 - (S.night || 0)))); return m; };

/* ---------- build ---------- */
function attach({ head, neck, bindOf, look: L, side, size = 1, neckMat }) {
  const skin = hex(L.skin), hair = hex(L.brow || L.hair), lip = hex(L.lips), scalp = L.scalp && hex(L.scalp), S = skull(L), lite = G.qLevel === 0, mat = skinMat(side), matO = skinMat(side, 3), mul = (c, k) => c.map((v, i) => v * (Array.isArray(k) ? k[i] : k)), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  // rest place: a node on the bone whose space is the face's own (metres, +z front)
  const at = (bone, scaleAbout) => { const n = new B.TransformNode('face_' + bone.name, scene); n.parent = bone; const M = B.Matrix.Invert(bindOf(bone)), s = scaleAbout; const T = s ? B.Matrix.Translation(-HEAD0[0], -HEAD0[1], -HEAD0[2]).multiply(B.Matrix.Scaling(s, s, s)).multiply(B.Matrix.Translation(...HEAD0)) : B.Matrix.Identity(); n.rotationQuaternion = new B.Quaternion(); T.multiply(M).decompose(n.scaling, n.rotationQuaternion, n.position); return n; };
  const hn = at(head, size), o = new B.TransformNode('faceO', scene); o.parent = hn; o.position.set(...C0); const parts = [], put = (m, p = o) => { m.parent = p; parts.push(m); return m; };
  const surfZ = (x, y) => { let ph = Math.atan2(x, .09), th = Math.acos(clamp(y / Math.hypot(x, y, .09), -1, 1)); for (let i = 0; i < 7; i++) { const q = S(ph, th); ph += (x - q[0]) / .095; th -= (y - q[1]) / .1; } return S(ph, th)[2]; };
  // skin: warmer on cheeks, nose, ears and chin; a little darker around the eyes
  const tone = (u, v, [x, y, z]) => { const ax = Math.abs(x), f = sm(0, .05, z), blush = f * ((L.blush ?? .5) * .72 * ga(ax - .045, .02) * ga(y + .03, .017) + .35 * ga(x, .014) * ga(y + .034, .012) + .18 * ga(x, .02) * ga(y + .105, .014)), sh = f * .13 * ga(ax - EYE.x, .024) * ga(y - EYE.y - .006, .017); const c = mul(mul(skin, [1 + .1 * blush, 1 - .2 * blush, 1 - .2 * blush]), 1 - sh); return L.scalp ? mix(c, scalp, sm(.0, -.025, z) * sm(-.1, -.075, y)) : c; };   // scalp: hair colour under loose hair, so no skin shows between the strands
  const NU = lite ? 44 : 68, NV = lite ? 32 : 48, warp = s => Math.sign(s) * Math.pow(Math.abs(s), 1.55), mh = new M().grid(NU, NV, (u, v) => S(Math.PI * warp(u * 2 - 1), Math.PI * (v + .035 * Math.sin(v * 2 * Math.PI))), tone);
  for (const sx of [-1, 1]) mh.grid(12, 8, (u, v) => { const a = -sx * u * 2 * Math.PI, t = v * Math.PI, dip = 1 - .55 * ga(t - 1.1, .5) * (.5 + .5 * Math.cos(a)); return [sx * (.0835 * (L.wide || 1) + .0105 * Math.cos(t) * dip), -.004 + .024 * Math.sin(t) * Math.sin(a) * (1 - .15 * Math.cos(a)), -.004 + .0145 * Math.sin(t) * Math.cos(a) + .004 * Math.sin(a)]; }, mul(skin, [1.02, .86, .84]));   // ears
  const headM = put(mh.build('face_head', mat)); G.cast(headM);
  // the neck: [height, half width, front, back] from the collar bones up; its foot lies over the opening in the body's own skin, so no edge shows
  { const NK = [[1.512, .0455, .0945, .0165], [1.524, .0445, .0935, .0155], [1.534, .0415, .0905, .0145], [1.546, .0378, .088, .0145], [1.562, .0352, .086, .0165], [1.585, .0345, .085, .018], [1.607, .0355, .087, .017]], nn = at(neck || head), m = new M().grid(24, NK.length - 1, (u, v) => { const a = -u * 2 * Math.PI + Math.PI, [y, w, f, b] = NK[Math.round(v * (NK.length - 1))], c = (f + b) / 2; return [Math.sin(a) * w, y, c + Math.cos(a) * (f - b) / 2]; }, neckMat ? [1, 1, 1] : mul(skin, .9)).build('face_neck', neckMat || mat); put(m, nn); }
  // eyes
  const eye = [], R = EYE.r * (L.eyes || 1), ry = EYE.y;
  for (const sx of [-1, 1]) {
    const n = new B.TransformNode('eye', scene); n.parent = o; n.position.set(sx * EYE.x, ry, surfZ(sx * EYE.x, ry) - R * .66); n.rotation.z = sx * (L.tilt ?? .06);
    const ball = new B.Mesh('face_eye', scene), vd = new B.VertexData(), P = [], N = [], U = [], I = [], a1 = lite ? 14 : 22, a2 = lite ? 10 : 16; for (let j = 0; j <= a2; j++) for (let i = 0; i <= a1; i++) { const a = i / a1 * 2 * Math.PI, t = j / a2 * Math.PI * .62, x = Math.sin(t) * Math.cos(a), y = Math.sin(t) * Math.sin(a), z = Math.cos(t); P.push(x * R, y * R, z * R); N.push(x, y, z); U.push(.5 + x * .5, .5 + y * .5); }
    for (let j = 0; j < a2; j++) for (let i = 0; i < a1; i++) { const a = j * (a1 + 1) + i, d = a + a1 + 1; I.push(a, d, d + 1, a, d + 1, a + 1); } vd.positions = P; vd.normals = N; vd.uvs = U; vd.indices = I; vd.applyToMesh(ball); const em = eyeMat(L.iris, L.haze || 0); if (side !== undefined) em.sideOrientation = side; ball.material = em; ball.isPickable = false; ball.parent = n; parts.push(ball);
    // a lid: part of a slightly larger ball, hinged at the corners of the eye. up = 1 the upper one (with lashes), -1 the lower
    const lid = up => { const RL = R * 1.075, m = new M(), E = (al, be) => [Math.sin(al) * Math.cos(be * .98) * RL, Math.sin(be) * RL * up, Math.cos(al) * Math.cos(be) * RL], A = 1.5, c = u => mul(skin, up > 0 ? .9 : .93);
      m.grid(lite ? 12 : 18, 7, (u, v) => { const al = (u * 2 - 1) * A * up, be = v * 1.75; const q = E(al, be); return q; }, (u, v) => mix(mul(skin, .72), c(u), sm(0, .16, v)));
      m.grid(lite ? 12 : 18, 1, (u, v) => { const al = (u * 2 - 1) * A * up, q = E(al, 0), k = 1 - .06 * v; return [q[0] * k, q[1], q[2] * k]; }, mul(skin, .6));     // the lid has a thickness
      if (up > 0) { const N2 = 14, pts = []; for (let i = 0; i <= N2; i++) { const al = (i / N2 * 2 - 1) * 1.42 * sx, q = E(al, -.02); pts.push(q.map((v, k) => v * (k === 1 ? 1 : 1.015))); }   // inner corner .. outer corner
        const dark = L.lash ? hex(L.lash) : [.055, .035, .03]; m.tube(pts, v => .0008 + (L.lashes ?? .0011) * Math.sin(Math.PI * Math.min(1, v * .72 + .1)), 6, dark);
        if ((L.lashes ?? 1) > 0) for (const v of [.72, .84, .95]) { const al = (v * 2 - 1) * 1.42 * sx, q = E(al, -.02), d = unit([sx * (.55 + v), .75, .5]); m.tube([0, .5, 1].map(k => q.map((w, j) => w + d[j] * .0062 * (L.flick ?? 1) * k + (j === 1 ? .0018 * k * k : 0))), w => .0008 * (1 - w) + .00012, 4, dark); } }
      const mm = m.build('face_lid', mat); mm.parent = n; parts.push(mm); return mm; };
    eye.push({ sx, n, ball, up: lid(1), lo: lid(-1) });
  }
  // the fold above each eye, and the nostrils: thin soft shadows that lie on the skin
  { const d = new M(), fold = mul(skin, [.66, .58, .56]); for (const sx of [-1, 1]) { const pts = [], n = 12; for (let i = 0; i <= n; i++) { const a = .32 + i / n * 2.42, x = EYE.x + Math.cos(a) * R * 1.24, y = ry + .0012 + Math.sin(a) * R * 1.02; pts.push([sx * x, y, surfZ(sx * x, y) + .0002]); } d.tube(sx > 0 ? pts : pts.reverse(), v => .0007 * Math.sin(Math.PI * clamp(v, .04, .96)), 5, fold, .6);
      const nx = .0068, ny = -.0408; d.grid(8, 5, (u, v) => { const a = -u * 2 * Math.PI, t = v * Math.PI, x = sx * nx + .0029 * Math.sin(t) * Math.cos(a), y = ny + .0013 * Math.sin(t) * Math.sin(a) + sx * .22 * (x - sx * nx); return [x, y, surfZ(x, y) + .0005 * Math.cos(t)]; }, mul(skin, [.45, .33, .3])); }
    put(d.build('face_lines', matO)); }
  // brows: two soft strokes that ride on the skin
  const brows = [-1, 1].map(sx => { const n = new B.TransformNode('brow', scene); n.parent = o; const pts = [], N2 = 9, cx = .036; for (let i = 0; i <= N2; i++) { const t = i / N2, x = .0145 + t * .044, y = .0385 + .0048 * Math.sin(Math.PI * Math.min(1, t * .8 + .12)) - .0055 * t * t; pts.push([sx * (x - cx), y - .036, surfZ(sx * x, y) - surfZ(sx * cx, .036) + .0012]); }
    n.position.set(sx * cx, .036, surfZ(sx * cx, .036)); const m = new M().tube(pts, v => (L.browW || .0031) * (.5 + .65 * Math.sin(Math.PI * Math.min(1, v * .75 + .2))) * (1 - .75 * sm(.6, 1, v)), 7, (u, v) => mix(hair, skin, .12 + .2 * Math.abs(v - .4)), .55).build('face_brow', matO); m.parent = n; parts.push(m); return { sx, n, y: n.position.y }; });
  // the mouth: two lips round an opening, reshaped as it speaks
  const MU = lite ? 14 : 20, W0 = .0232 * (L.mouth || 1), MY = -.0635, mouthPos = (open, smile, rnd) => { const w = W0 * (1 + .16 * smile - .34 * rnd), P = [], hgt = t => Math.pow(Math.max(0, 1 - t * t), .62), full = L.full || 1;
      const mid = t => MY + .0062 * smile * t * t - .0012 * smile, up = t => mid(t) + open * .0042 * (1 - t * t), dn = t => mid(t) - open * .0165 * Math.pow(1 - t * t, .8), zz = (x, y) => surfZc(x, y), row = (f, bul) => { for (let i = 0; i <= MU; i++) { const t = i / MU * 2 - 1, x = t * w, y = f(t); P.push(x, y, zz(x, y) + bul(t)); } };
      const uh = t => .0056 * full * hgt(t) * (1 - .28 * ga(t, .17) + .1 * ga(Math.abs(t) - .3, .2)), lh = t => .0072 * full * hgt(t), rr = .003 * rnd;
      for (const [k, b] of [[1, .0004], [.72, .0026], [.35, .0036], [0, .0022]]) row(t => up(t) + uh(t) * k, t => (b + rr) * hgt(t) + .0003);      // upper lip: outer edge -> opening
      for (const [k, b] of [[0, .0024], [.35, .0043], [.75, .0033], [1, .0004]]) row(t => dn(t) - lh(t) * k, t => (b + rr) * hgt(t) + .0003);      // lower lip: opening -> outer edge
      const te = sm(.12, .4, open); for (const k of [0, .3 * te, .34 * te, .7, 1]) row(t => up(t) + (dn(t) - up(t)) * k, t => .0012 * hgt(t) * (k < .32 * te ? 1.2 : .4) + .0002);   // inside: teeth (only once it is well open: a closed mouth is one clean line), dark, tongue
      return P; };
  const zc = new Map(), surfZc = (x, y) => { const k = Math.round(x * 2000) + '_' + Math.round(y * 2000); let v = zc.get(k); if (v === undefined) zc.set(k, v = surfZ(Math.round(x * 2000) / 2000, Math.round(y * 2000) / 2000)); return v; };   // the skin under the lips, remembered on a half-millimetre grid
  const mouth = (() => { const m = new M(); m.p = mouthPos(0, .3, 0); const rowC = c => { for (let i = 0; i <= MU; i++) m.c.push(...c, 1); }; [mix(lip, skin, .55), lip, mul(lip, 1.02), mul(lip, .72)].forEach(rowC); [mul(lip, .74), mul(lip, 1.1), mul(lip, 1.04), mix(lip, skin, .6)].forEach(rowC); [[.93, .9, .85], [.95, .92, .87], [.2, .06, .06], [.34, .1, .1], [.62, .27, .26]].forEach(rowC);
    const strip = (r0, n) => { for (let j = 0; j < n; j++) for (let i = 0; i < MU; i++) { const a = (r0 + j) * (MU + 1) + i, d = a + MU + 1; m.i.push(a, d, d + 1, a, d + 1, a + 1); } }; strip(0, 3); strip(4, 3); strip(8, 4); const q = m.build('face_mouth', matO, true); put(q); return { q, i: m.i, key: '' }; })();
  // glasses (Lola): round, resting on their nose, arms to their ears
  if (L.glasses) { const g = new M(), c = hex(L.glasses), gz = Math.max(surfZ(.01, .001), surfZ(EYE.x, ry)) + .0105, ringAt = sx => { const pts = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * 2 * Math.PI; pts.push([sx * (EYE.x + .001) + Math.cos(a) * .0275, ry - .001 + Math.sin(a) * .0255, gz - .10 * Math.abs(sx * EYE.x + Math.cos(a) * .0275) ** 1.6]); } return pts; };
    for (const sx of [-1, 1]) { g.tube(ringAt(sx), .0016, 6, c); g.tube([[sx * .0625, ry + .004, gz - .0013], [sx * .083, ry + .008, gz - .035], [sx * .09, ry + .008, .012], [sx * .089, ry - .002, -.012]], .0014, 5, c); } g.tube([[-.0085, ry + .004, gz], [0, ry + .0075, gz + .0015], [.0085, ry + .004, gz]], .0015, 5, c); put(g.build('face_glasses', mat)); }
  if (L.studs) { const g = new M(), c = hex(L.studs); for (const sx of [-1, 1]) g.grid(8, 6, (u, v) => { const a = -u * 6.2832, t = v * Math.PI; return [sx * .0915 + .0042 * Math.sin(t) * Math.sin(a), -.03 + .0042 * Math.cos(t), .004 + .0042 * Math.sin(t) * Math.cos(a)]; }, c); put(g.build('face_studs', mat)); }

  const hairF = L.style && G.hair ? G.hair.build(L, { M, S, put, side, lite, node: o, neck }) : null;

  /* ---------- alive ---------- */
  const gx = PH.spring(0), gy = PH.spring(0), op = PH.spring(0), rd = PH.spring(0), sl = PH.spring(.3), bu = PH.spring(0), bf = PH.spring(0), R1 = (a, b) => a + Math.random() * (b - a); let bt = R1(1, 4), bk = 0, twice = false, sacT = 0, sx0 = 0, sy0 = 0, wasTalk = false, shown = true;
  const VOW = { a: [.95, 0, .15], e: [.55, 0, .5], i: [.35, 0, .7], o: [.62, .8, -.1], u: [.38, 1, -.2], m: [0, .1, 0], b: [0, .1, 0], p: [0, .1, 0] };
  const F = { node: o, parts, eye, mouth, brows, hair: hairF, blinkNow: () => { bk = 1e-3; }, setOn: v => parts.forEach(m => m.setEnabled(v)),
    step(dt, q = {}) {
      if (G.QL.low) { const c = G.camera.position, w = o.getWorldMatrix().m, close = (c.x - w[12]) ** 2 + (c.z - w[14]) ** 2 < 49; if (close !== shown && parts[0].isEnabled()) { shown = close; for (const m of parts) if (!/head|neck|eye|hair/.test(m.name)) m.isVisible = close; } } if (q.near === false) return; const t = G.clock; if (hairF) hairF.step(dt);   // a phone: lids, brows and lips only within 7 m
      // blink: a quick close, a slower open; now and then twice; always when the eyes jump far
      if ((bt -= dt) <= 0) { bk = 1e-3; bt = twice ? R1(2.4, 5.5) : Math.random() < .18 ? .28 : R1(2.4, 5.5); twice = !twice && bt < .3; } let shut = 0; if (bk > 0) { bk += dt; shut = bk < .07 ? bk / .07 : bk < .11 ? 1 : 1 - (bk - .11) / .15; if (bk > .26) { bk = 0; shut = 0; } shut = shut * shut * (3 - 2 * shut); }
      // gaze: where it is told to look, with the small jumps real eyes make
      if ((sacT -= dt) <= 0) { sacT = R1(.4, 1.9); sx0 = R1(-.07, .07); sy0 = R1(-.04, .04); if (!q.gaze) { sx0 *= 3; sy0 *= 2; } } const g = q.gaze || [0, 0], hz = L.haze ? .35 : 1, wx = clamp(g[0] * hz + sx0, -.62, .62), wy = clamp(g[1] * hz + sy0, -.38, .34); if (Math.abs(wx - gx.x) > .5 && !bk) bk = 1e-3;
      PH.stepSpring(gx, wx, 26, .9, dt); PH.stepSpring(gy, wy, 26, .9, dt);
      // speech: the vowels of the line, one after the other, at the pace of talking
      let v = null; if (q.talk) { const s = q.line || 'aeoa ', i = Math.floor((t - (q.t0 || 0)) * 13), ch = i < s.length ? s[i].toLowerCase() : '', pv = VOW[(s[i - 1] || '').toLowerCase()]; v = VOW[ch] || (/[a-z]/.test(ch) ? (pv ? pv.map(k => k * .5) : [.24, 0, .1]) : [.04, 0, 0]);   // a consonant keeps half of the vowel before it
        if (!wasTalk) bu.v += 2; } wasTalk = !!q.talk; const mood = q.mood ?? (L.smile ?? .35);
      PH.stepSpring(op, v ? v[0] * (L.voice || .8) : 0, 24, .85, dt); PH.stepSpring(rd, v ? v[1] : 0, 18, .9, dt); PH.stepSpring(sl, v ? mood * .55 + v[2] * .5 : mood, 9, .9, dt);
      const ask = q.talk && q.line && /[?]/.test(q.line); PH.stepSpring(bu, (ask ? 1 : 0) + (q.brow || 0) + (q.talk ? .35 * Math.max(0, Math.sin(t * 2.7)) : 0) + 1.4 * Math.max(0, gy.x), 9, .7, dt); PH.stepSpring(bf, q.frown || 0, 8, .9, dt);
      const open = (L.open || 1) - .16 * Math.max(0, sl.x) + .16 * bu.x; for (const e of eye) { e.ball.rotation.set(-gy.x, gx.x, 0); const u0 = -.62 * open - gy.x * .55, lo0 = .5 * open - gy.x * .3 - .12 * Math.max(0, sl.x); e.up.rotation.x = u0 + (.16 - u0) * shut; e.lo.rotation.x = lo0 + (.16 - lo0) * shut * .85; }
      for (const w of brows) { w.n.position.y = w.y + .0042 * bu.x - .003 * bf.x - .0012 * shut; w.n.rotation.z = w.sx * (-.015 - .04 * bu.x + .28 * bf.x - (L.kind || 0)); }
      const key = Math.round(op.x * 40) + '_' + Math.round(sl.x * 30) + '_' + Math.round(rd.x * 30); if (key !== mouth.key) { mouth.key = key; const P = mouthPos(op.x < .06 ? 0 : clamp(op.x, 0, 1.1), clamp(sl.x, -.6, 1.1), clamp(rd.x, 0, 1)), N = []; B.VertexData.ComputeNormals(P, mouth.i, N); mouth.q.updateVerticesData('position', P); mouth.q.updateVerticesData('normal', N); }
    } };
  F.step(1 / 60, {}); return F;
}

/* ---------- a player's own avatar: use what its maker gave it ---------- */
const SHAPES = { blink: /^(.*[._])?(blink|eyesclosed|eye_?close|fcl_eye_close|vrc\.blink)$/i, blinkL: /(blink_?l(eft)?|eyeblinkleft|eye_?close_?l)$/i, blinkR: /(blink_?r(ight)?|eyeblinkright|eye_?close_?r)$/i, mouth: /(jawopen|mouthopen|mouth_?open|viseme_aa|vrc\.v_aa|fcl_mth_a|^aa?$|mth_a)$/i, smile: /(mouthsmile(left|right)?|^joy$|^happy$|fcl_mth_fun)$/i };
function borrow(res) {
  const got = {}; for (const m of res.meshes) { const mg = m.morphTargetManager; if (!mg) continue; for (let i = 0; i < mg.numTargets; i++) { const t = mg.getTarget(i); for (const k in SHAPES) if (SHAPES[k].test(t.name || '')) (got[k] = got[k] || []).push(t); } } if (got.blink) { delete got.blinkL; delete got.blinkR; }
  const eyeB = res.transformNodes.filter(q => /(^|[^a-z])(left|right|l|r)?_?eye(_?(l|r|left|right))?$/i.test(q.name.replace(/^.*[:|]/, '')) && !/brow|lid|lash/i.test(q.name)).slice(0, 2), rest = eyeB.map(q => (q.rotationQuaternion || B.Quaternion.FromEulerVector(q.rotation)).clone()); if (!Object.keys(got).length && !eyeB.length) return null;
  let bt = 3, bk = 0, mo = 0; const set = (k, v) => { if (got[k]) got[k].forEach(t => { t.influence = v; }); };
  return { shapes: Object.keys(got), eyes: eyeB.length, step(dt, q = {}, A) { if ((bt -= dt) <= 0) { bk = 1e-3; bt = 2.4 + Math.random() * 3; } let s = 0; if (bk > 0) { bk += dt; s = bk < .07 ? bk / .07 : bk < .11 ? 1 : 1 - (bk - .11) / .15; if (bk > .26) { bk = 0; s = 0; } } set('blink', s); set('blinkL', s); set('blinkR', s);
    const i = Math.floor((G.clock - (q.t0 || 0)) * 13), c = q.talk && q.line ? (q.line[i] || '').toLowerCase() : ''; mo = PH.damp(mo, q.talk ? (/[ao]/.test(c) ? .8 : /[eiu]/.test(c) ? .45 : .1) : 0, 20, dt); set('mouth', mo); set('smile', q.talk ? 0 : .25);
    eyeB.forEach((n, j) => { n.rotationQuaternion ? n.rotationQuaternion.copyFrom(rest[j]) : (n.rotationQuaternion = rest[j].clone()); if (q.gaze && A) { const tr = G.actions.turner(A); tr(n, 'yaw', clamp(q.gaze[0], -.4, .4)); tr(n, 'pitch', -clamp(q.gaze[1], -.25, .25)); } }); } };
}
G.face = { attach, borrow };
})();
