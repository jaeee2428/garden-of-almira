/* Softens Ikaw's own model (public/assets/avatar/ikaw.glb) the way build-people.mjs does the others: round smooth skin, soft hair and cloth, and
   the pack's face taken off (hers is sculpted in the game, js/avatar/face.js). Her skeleton and clips are untouched.
     node scripts/assets/build-ikaw.mjs <ikaw.glb as it came from the pack> */
import { NodeIO } from '@gltf-transform/core';
import { dedup, prune, weld } from '@gltf-transform/functions';
import { smooth } from './smooth.mjs';
const io = new NodeIO(), doc = await io.read(process.argv[2]), root = doc.getRoot(), buf = root.listBuffers()[0];
const mul = (m, [x, y, z], w = 1) => [m[0] * x + m[4] * y + m[8] * z + m[12] * w, m[1] * x + m[5] * y + m[9] * z + m[13] * w, m[2] * x + m[6] * y + m[10] * z + m[14] * w];
for (const node of root.listNodes()) { const mesh = node.getMesh(); if (!mesh) continue; const m = node.getWorldMatrix(), det = Math.hypot(m[0], m[1], m[2]), inv = ([x, y, z]) => { const d = [x - m[12], y - m[13], z - m[14]]; return [0, 1, 2].map(k => (m[k * 4] * d[0] + m[k * 4 + 1] * d[1] + m[k * 4 + 2] * d[2]) / det / det); };   // turn and one scale only
  for (const p of mesh.listPrimitives()) { const mat = p.getMaterial().getName(), P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), J = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'), I = p.getIndices(), at = i => ({ p: mul(m, P.getElement(i, [])), n: mul(m, N.getElement(i, []), 0), j: J.getElement(i, []), w: W.getElement(i, []) });
    if (/Head/.test(node.getName()) && (mat === 'Skin' || mat === 'Brown')) { p.dispose(); continue; }
    let T = []; for (let k = 0; k < I.getCount(); k += 3) T.push({ mat, v: [0, 1, 2].map(d => at(I.getScalar(k + d))) }); T = smooth(T, { Skin: { split: 1, crease: 180 }, Red: { split: 1, crease: 75 }, '*': { crease: 38 } });
    const V = T.flatMap(t => t.v), n = V.length, acc = (type, a) => doc.createAccessor().setType(type).setArray(a).setBuffer(buf);
    p.setIndices(acc('SCALAR', Uint16Array.from({ length: n }, (_, i) => i))).setAttribute('POSITION', acc('VEC3', new Float32Array(V.flatMap(v => inv(v.p))))).setAttribute('NORMAL', acc('VEC3', new Float32Array(V.flatMap(v => { const q = [0, 1, 2].map(k => (m[k * 4] * v.n[0] + m[k * 4 + 1] * v.n[1] + m[k * 4 + 2] * v.n[2]) / det), l = Math.hypot(...q) || 1; return q.map(x => x / l); }))))
      .setAttribute('JOINTS_0', acc('VEC4', new Uint8Array(V.flatMap(v => v.j)))).setAttribute('WEIGHTS_0', acc('VEC4', new Float32Array(V.flatMap(v => v.w)))); if (p.getAttribute('TEXCOORD_0')) p.setAttribute('TEXCOORD_0', null); console.log(node.getName(), mat, T.length); } }
await doc.transform(weld(), dedup({ propertyTypes: ['Accessor'] }), prune({ keepLeaves: true, propertyTypes: ['Accessor', 'Primitive', 'Buffer', 'Material'] })); await io.write(new URL('../../public/assets/avatar/ikaw.glb', import.meta.url).pathname, doc);
