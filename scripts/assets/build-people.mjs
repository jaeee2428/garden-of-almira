/* Builds public/assets/people/{iday,bebe,lola}.glb from Quaternius' Ultimate Modular Women (CC0), the pack Ikaw's own model comes from,
   so everyone in the garden shares one art style. Only needed when their look changes (the results are committed).
     npm i --no-save @gltf-transform/core @gltf-transform/functions @gltf-transform/extensions
     node scripts/assets/build-people.mjs <folder with Casual.glb and Formal.glb>
   Parts are mixed (a head, a body, legs, feet), reshaped a little, given flat-shaded accessories tied to one bone, merged to one mesh with
   one primitive per colour, and the finger bones are folded into the hands. Colours are set in the game (js/story/people-body.js). */
import { NodeIO } from '@gltf-transform/core';
import { KHRMeshQuantization } from '@gltf-transform/extensions';
import { dedup, prune, quantize, weld } from '@gltf-transform/functions';
const IN = process.argv[2], OUT = new URL('../../public/assets/people/', import.meta.url).pathname, io = new NodeIO().registerExtensions([KHRMeshQuantization]);

// everything is worked on in metres, y up, face toward +z; the file keeps the pack's own mesh space (z up, 1/100)
const toW = ([x, y, z]) => [x * 100, z * 100, -y * 100], toL = ([x, y, z]) => [x / 100, -z / 100, y / 100];
const dirW = ([x, y, z]) => [x, z, -y], dirL = ([x, y, z]) => [x, -z, y];

function tris(doc, part) {                                         // a part's triangles: [{ mat, v: [{ p, n, j, w } x3] }]
  const mesh = doc.getRoot().listNodes().find(n => n.getMesh() && n.getName().endsWith(part)).getMesh(), out = [];
  for (const pr of mesh.listPrimitives()) { const P = pr.getAttribute('POSITION'), N = pr.getAttribute('NORMAL'), J = pr.getAttribute('JOINTS_0'), W = pr.getAttribute('WEIGHTS_0'), I = pr.getIndices(), mat = pr.getMaterial().getName();
    const at = i => ({ p: toW(P.getElement(i, [])), n: dirW(N.getElement(i, [])), j: J.getElement(i, []), w: W.getElement(i, []) });
    for (let k = 0; k < I.getCount(); k += 3) out.push({ mat, v: [0, 1, 2].map(d => at(I.getScalar(k + d))) }); }
  return out; }
const mapV = (T, f) => { T.forEach(t => t.v.forEach(v => { v.p = f(...v.p); })); return T; };
const mid = t => [0, 1, 2].map(i => (t.v[0].p[i] + t.v[1].p[i] + t.v[2].p[i]) / 3);
const paint = (T, m) => { T.forEach(t => { const r = typeof m === 'function' ? m(t) : m[t.mat]; if (r) t.mat = r; }); return T; };
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// flat-shaded shapes tied to one bone
const face = (mat, joint, a, b, c) => { const u = b.map((x, i) => x - a[i]), w = c.map((x, i) => x - a[i]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; n = n.map(x => x / l); return { mat, v: [a, b, c].map(p => ({ p, n, j: [joint, 0, 0, 0], w: [1, 0, 0, 0] })) }; };
const grid = (mat, joint, nu, nv, f, both = false) => { const out = []; for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) { const a = f(i / nu, k / nv), b = f((i + 1) / nu, k / nv), c = f((i + 1) / nu, (k + 1) / nv), d = f(i / nu, (k + 1) / nv); out.push(face(mat, joint, a, b, c), face(mat, joint, a, c, d)); if (both) out.push(face(mat, joint, a, c, b), face(mat, joint, a, d, c)); } return out; };
const ball = (mat, joint, c, r, nu = 9, nv = 6) => grid(mat, joint, nu, nv, (u, v) => { const a = u * 2 * Math.PI, t = v * Math.PI; return [c[0] + r[0] * Math.sin(t) * Math.sin(a), c[1] - r[1] * Math.cos(t), c[2] + r[2] * Math.sin(t) * Math.cos(a)]; });
const ring = (mat, joint, c, R, r) => grid(mat, joint, 12, 4, (u, v) => { const a = u * 2 * Math.PI, t = v * 2 * Math.PI; return [c[0] + Math.cos(a) * (R[0] + r * Math.cos(t)), c[1] + Math.sin(a) * (R[1] + r * Math.cos(t)), c[2] + r * Math.sin(t)]; });
const bar = (mat, joint, a, b, r) => grid(mat, joint, 4, 1, (u, v) => { const t = u * 2 * Math.PI, along = Math.abs(b[2] - a[2]) > Math.abs(b[0] - a[0]); return a.map((x, i) => x + (b[i] - x) * v + (i === 1 ? r * Math.sin(t) : i === (along ? 0 : 2) ? r * Math.cos(t) : 0)); });

const casual = await io.read(IN + '/Casual.glb'), formal = await io.read(IN + '/Formal.glb');
const names = casual.getRoot().listSkins()[0].listJoints().map(j => j.getName()), JI = n => names.indexOf(n);
{ const f = formal.getRoot().listSkins()[0].listJoints().map(j => j.getName()); if (f.join() !== names.join()) throw new Error('the two parts do not share a skeleton'); }
const HEAD = JI('Head'), CHEST = JI('Chest'), headAt = [0, 1.587, .043];
const eyes = T => { const e = T.filter(t => t.mat === 'Brown').map(mid), side = s => { const a = e.filter(p => p[0] * s > 0); return [0, 1, 2].map(i => a.reduce((m, p) => m + p[i], 0) / a.length); }; return [side(-1), side(1)]; };
const longSkirt = (T, k, flare) => mapV(T, (x, y, z) => { const d = Math.max(0, 1.06 - y); return y < 1.06 ? [x * (1 + flare * d), 1.06 - d * k, z * (1 + flare * d)] : [x, y, z]; });

const soften = (T, k) => mapV(T.filter(t => !['Skin'].includes(t.mat)), (x, y, z) => { const a = sm(1.2, 1.27, y) * sm(1.47, 1.41, y) * sm(.2, .15, Math.abs(x)), flat = .145 - .16 * Math.abs(x) - .35 * Math.max(0, y - 1.38); return z > .06 ? [x, y, z + (Math.min(z, flat) - z) * k * a + (z < flat ? (flat - z) * k * a : 0)] : [x, y, z]; });   // a plainer front under cloth

const people = {
  // Nang Iday: a house dress (daster) to mid-calf with sleeves, hair tied up with a bun, a good-morning towel over one shoulder
  iday() {
    const head = paint(tris(formal, 'Head'), { Red: 'Hair', Brown: 'Eye' }), body = paint(tris(casual, 'Body'), { White: 'Dress' }), legs = tris(formal, 'Legs'), feet = paint(tris(formal, 'Feet'), { Red: 'Sole' });
    const skirt = longSkirt(paint(legs.filter(t => t.mat === 'LimeGreen'), { LimeGreen: 'Dress' }), 1.62, .16);
    soften(body, .55);
    mapV(body.filter(t => t.mat === 'Dress'), (x, y, z) => [x * 1.07, y, z * (z > 0 ? 1.04 : 1.1)]); mapV(skirt, (x, y, z) => [x * 1.07, y, z * 1.07]);
    const towel = grid('Towel', CHEST, 3, 10, (u, v) => { const s = (v - .5) * 2, over = 1 - Math.abs(s) ** 1.6; return [.075 + u * .085, 1.27 + .262 * over - .015 * u, .045 + s * .135 + .01 * Math.sin(u * 6)]; }, true);
    return [...head, ...ball('Hair', HEAD, [0, 1.70, -.115], [.058, .055, .05]), ...body, ...legs.filter(t => t.mat === 'Skin'), ...skirt, ...feet, ...towel];
  },
  // Bebe: a child (a bigger head, a straight little body), a bob, a loose T-shirt and shorts
  bebe() {
    const big = T => mapV(T, (x, y, z) => { const k = 1.38, a = sm(1.53, 1.6, y); return [x * (1 + (k - 1) * a), headAt[1] + (y - headAt[1]) * (1 + (k - 1) * a), headAt[2] + (z - headAt[2]) * (1 + (k - 1) * a)]; });
    const head = big(paint(tris(casual, 'Head'), { Hair_Blond: 'Hair', Hair_Brown: 'Hair', Brown: 'Eye' })), body = paint(tris(casual, 'Body'), { White: 'Shirt' }), legs = tris(casual, 'Legs'), feet = paint(tris(casual, 'Feet'), { Grey: 'Sole' });
    // a straight T-shirt: the same width all the way down, flat in front
    mapV(body.filter(t => t.mat === 'Shirt'), (x, y, z) => { if (y > 1.48 || Math.abs(x) > .17) return [x, y, z]; const k = sm(1.48, 1.41, y), r = Math.hypot(x / .15, (z - .035) / .105) || 1, a = [x / r, .035 + (z - .035) / r]; return [x + (a[0] - x) * k, y - .03 * sm(1.25, 1.08, y), z + (a[1] - z) * k]; });
    mapV(legs, (x, y, z) => { const top = sm(.62, .8, y), s = x > 0 ? 1 : -1; return y > .6 ? [x * (1 + .06 * top) + s * .004, y, .04 + (z - .04) * (1 + .1 * (1 - sm(.85, 1.02, y)) - .1 * sm(.85, 1.02, y))] : [x + (s * .09 - x) * .12 * sm(.24, .14, y), y - .035 * sm(.22, .14, y), z]; });
    paint(legs, t => (mid(t)[1] > .68 ? 'Shorts' : 'Skin')); return [...head, ...body, ...legs, ...feet];
  },
  // Lola: white hair in a bun, round glasses, a white blouse, a green panyo over her shoulders (her long skirt and slippers are lola.js's own, she sits)
  lola() {
    const head = paint(tris(formal, 'Head'), { Red: 'Hair', Brown: 'Eye' }), body = paint(tris(casual, 'Body'), { White: 'Blouse' }), [el, er] = eyes(tris(formal, 'Head'));
    soften(body, .7); const g = Math.max(el[2], er[2]) + .02, lens = [el, er].flatMap(e => [...ring('Frame', HEAD, [e[0], e[1], g], [.027, .024], .0034), ...bar('Frame', HEAD, [e[0] + Math.sign(e[0]) * .027, e[1], g], [Math.sign(e[0]) * .088, e[1] + .006, .02], .003)]);
    const shawl = grid('Shawl', CHEST, 18, 6, (u, v) => { const a = u * 2 * Math.PI, f = Math.cos(a), front = Math.max(0, f) ** 5, w = Math.min(1, v * 1.35), hang = Math.max(0, v - .55) / .45; return [Math.sin(a) * (.066 + .142 * w) * (1 - .1 * front * w), 1.548 - .038 * w - .085 * hang - (.13 * front + .05 * Math.max(0, -f)) * v * v - .012 * Math.sin(a * 6) * hang, .036 + f * (.058 + .083 * w) + .02 * front * v]; }, true);
    mapV(body.filter(t => t.mat === 'Blouse'), (x, y, z) => (Math.abs(x) < .19 ? [x * 1.1, y, .035 + (z - .035) * (z > .035 ? .92 : 1.12)] : [x, y, z]));
    return [...head, ...ball('Hair', HEAD, [0, 1.715, -.118], [.05, .048, .045]), ...lens, ...bar('Frame', HEAD, [el[0] + .024, el[1] + .006, g], [er[0] - .024, er[1] + .006, g], .003), ...body, ...shawl, ...ball('Shawl', CHEST, [0, 1.3, .172], [.026, .03, .018], 7, 5)];
  },
};

for (const [id, make] of Object.entries(people)) {
  const doc = await io.read(IN + '/Casual.glb'), root = doc.getRoot(), buf = root.listBuffers()[0], skin = root.listSkins()[0], joints = skin.listJoints(), T = make();
  root.listNodes().filter(n => n.getMesh()).slice(1).forEach(n => n.dispose()); const node = root.listNodes().find(n => n.getMesh()); node.setName(id); root.listMaterials().forEach(m => m.dispose());
  // fingers fold into the hand: their weights go to it, their bones leave the skin
  const keep = joints.filter(j => !/Index|Middle|Ring|Pinky|Thumb/.test(j.getName())), to = joints.map(j => { let q = j; while (!keep.includes(q)) q = q.getParentNode(); return keep.indexOf(q); });
  const ib = skin.getInverseBindMatrices(), m = new Float32Array(keep.length * 16); keep.forEach((j, i) => m.set(ib.getElement(joints.indexOf(j), []), i * 16)); joints.forEach(j => skin.removeJoint(j)); keep.forEach(j => skin.addJoint(j)); skin.setInverseBindMatrices(doc.createAccessor().setType('MAT4').setArray(m).setBuffer(buf));
  joints.filter(j => !keep.includes(j)).forEach(j => j.dispose());
  const mesh = doc.createMesh(id); node.setMesh(mesh);
  for (const t of T) { const [a, b, c] = t.v.map(v => v.p), n = face('', 0, a, b, c).v[0].n; if (n.every(Number.isFinite) && Math.hypot(...n) > .5) t.v.forEach(v => { v.n = n; }); }   // reshaped parts need new normals (the pack is flat-shaded)
  for (const mat of [...new Set(T.map(t => t.mat))]) { const V = T.filter(t => t.mat === mat).flatMap(t => t.v), n = V.length, P = new Float32Array(n * 3), N = new Float32Array(n * 3), J = new Uint8Array(n * 4), W = new Float32Array(n * 4), I = new Uint16Array(n);
    V.forEach((v, i) => { P.set(toL(v.p), i * 3); N.set(dirL(v.n), i * 3); I[i] = i; const acc = new Map(); v.j.forEach((j, k) => { if (v.w[k] > 0) acc.set(to[j], (acc.get(to[j]) || 0) + v.w[k]); }); const s = [...acc].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = s.reduce((a, b) => a + b[1], 0) || 1; s.forEach(([j, w], k) => { J[i * 4 + k] = j; W[i * 4 + k] = w / sum; }); });
    const acc = (type, a) => doc.createAccessor().setType(type).setArray(a).setBuffer(buf);
    mesh.addPrimitive(doc.createPrimitive().setIndices(acc('SCALAR', I)).setAttribute('POSITION', acc('VEC3', P)).setAttribute('NORMAL', acc('VEC3', N)).setAttribute('JOINTS_0', acc('VEC4', J)).setAttribute('WEIGHTS_0', acc('VEC4', W)).setMaterial(doc.createMaterial(mat).setRoughnessFactor(1))); }
  await doc.transform(dedup({ propertyTypes: ['Accessor'] }), weld(), prune({ keepLeaves: true }), quantize({ quantizePosition: 14, quantizeNormal: 8 })); await io.write(OUT + id + '.glb', doc); console.log(id, T.length + ' triangles', mesh.listPrimitives().map(p => p.getMaterial().getName()).join(' '), keep.length + ' bones');
}
