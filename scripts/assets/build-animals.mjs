/* Rounds the dog, the cow and the horse the way build-people.mjs rounds the people, so everyone in the garden is drawn in one style: one round of
   subdivision, normals that run smooth over the body and keep an edge at the ears, horns and hooves. Skeletons, clips and colours are untouched.
     node scripts/assets/build-animals.mjs <folder with the pack's iro.glb, baka.glb, kabayo.glb> [out folder] */
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld } from '@gltf-transform/functions';
import { smooth } from './smooth.mjs';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), [, , IN, OUT = 'public/assets/animals'] = process.argv;
for (const file of ['iro', 'baka', 'kabayo']) {
  const doc = await io.read(path.join(IN, file + '.glb')), root = doc.getRoot(), buf = root.listBuffers()[0]; let was = 0, now = 0;
  for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) {
    const mat = p.getMaterial() ? p.getMaterial().getName() : 'x', P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), J = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'), I = p.getIndices(), count = I ? I.getCount() : P.getCount();
    // sizes differ a lot between files: bring each part to about one unit, so points that touch are found, and back again after
    let big = 0; for (let i = 0; i < P.getCount(); i++) big = Math.max(big, ...P.getElement(i, []).map(Math.abs)); const at = i => ({ p: P.getElement(i, []).map(v => v / big), n: N.getElement(i, []), j: J ? J.getElement(i, []) : [0, 0, 0, 0], w: W ? W.getElement(i, []) : [1, 0, 0, 0] });
    let T = []; for (let k = 0; k < count; k += 3) T.push({ mat, v: [0, 1, 2].map(d => at(I ? I.getScalar(k + d) : k + d)) }); was += T.length;
    T = smooth(T, { '*': /Eye|Hoo|Black|Horn/.test(mat) ? { crease: 60 } : { split: 1, crease: 80 } }); now += T.length;
    const V = T.flatMap(t => t.v), acc = (type, a) => doc.createAccessor().setType(type).setArray(a).setBuffer(buf);
    p.setIndices(acc('SCALAR', V.length > 65535 ? Uint32Array.from(V, (_, i) => i) : Uint16Array.from(V, (_, i) => i))).setAttribute('POSITION', acc('VEC3', new Float32Array(V.flatMap(v => v.p.map(q => q * big))))).setAttribute('NORMAL', acc('VEC3', new Float32Array(V.flatMap(v => v.n))));
    if (J) p.setAttribute('JOINTS_0', acc('VEC4', new Uint8Array(V.flatMap(v => v.j)))).setAttribute('WEIGHTS_0', acc('VEC4', new Float32Array(V.flatMap(v => v.w)))); for (const s of ['TEXCOORD_0', 'TEXCOORD_1', 'TANGENT', 'COLOR_0']) if (p.getAttribute(s)) p.setAttribute(s, null);
  }
  await doc.transform(weld(), dedup({ propertyTypes: ['Accessor'] }), prune({ keepLeaves: true, propertyTypes: ['Accessor', 'Buffer'] })); await io.write(path.join(OUT, file + '.glb'), doc); console.log(file, was, '->', now, 'triangles');
}
