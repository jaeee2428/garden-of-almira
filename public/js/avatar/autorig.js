/* =====================================================================
   avatar/autorig.js - a figure that came without a skeleton (a statue, most scanned or generated models) gets one, so it can walk
   The thinking is done in avatar/rig-worker.js, off to the side. Here its answer becomes a real Babylon skeleton whose bones are named like a VRM's
   ('@Hips', '@UpperLeg.L' ...), so avatar/skeletons.js and avatar/motion.js treat the figure like any other person.
     G.autorig(res, top) -> Promise<note | null>    null: not a person standing on two legs (it stays a statue: avatar/actions.js)
   ===================================================================== */
(() => {
const { B, scene } = G;
if (B.DracoDecoder) B.DracoDecoder.DefaultConfiguration = { wasmUrl: '/vendor/draco/draco_wasm_wrapper.js', wasmBinaryUrl: '/vendor/draco/draco_decoder.wasm', fallbackUrl: '/vendor/draco/draco_wasm_wrapper.js' };   // squeezed models are opened with our own copy, not from another site
const UP = { Hips: null, Abdomen: 'Hips', Torso: 'Abdomen', Chest: 'Torso', Neck: 'Chest', Head: 'Neck' }; for (const s of ['.L', '.R']) Object.assign(UP, { ['UpperArm' + s]: 'Chest', ['LowerArm' + s]: 'UpperArm' + s, ['Wrist' + s]: 'LowerArm' + s, ['UpperLeg' + s]: 'Hips', ['LowerLeg' + s]: 'UpperLeg' + s, ['Foot' + s]: 'LowerLeg' + s, ['Toe' + s]: 'Foot' + s, ['Wing' + s]: 'Chest' });
const TARGET = () => (G.QL.low ? 22000 : [45000, 80000, 130000][G.qLevel ?? 1]);

G.autorig = async (res, top) => {
  if (res.skeletons.length || res.animationGroups.length) return null; const meshes = res.meshes.filter(m => m.getTotalVertices && m.getTotalVertices() && m.getIndices()); if (!meshes.length) return null;
  top.computeWorldMatrix(true); const inv = B.Matrix.Invert(top.getWorldMatrix()), v = new B.Vector3(), parts = meshes.map(m => { const M = m.computeWorldMatrix(true).multiply(inv), get = k => m.getVerticesData(k), pos = Float32Array.from(get('position')), nor = get('normal') && Float32Array.from(get('normal'));
    for (let i = 0; i < pos.length; i += 3) { B.Vector3.TransformCoordinatesFromFloatsToRef(pos[i], pos[i + 1], pos[i + 2], M, v); pos[i] = v.x; pos[i + 1] = v.y; pos[i + 2] = v.z; if (nor) { B.Vector3.TransformNormalFromFloatsToRef(nor[i], nor[i + 1], nor[i + 2], M, v); v.normalize(); nor[i] = v.x; nor[i + 1] = v.y; nor[i + 2] = v.z; } }
    const uv = get('uv'), col = get('color'); return { pos, nor, uv: uv ? Float32Array.from(uv) : null, col: col && col.length === pos.length / 3 * 4 ? Float32Array.from(col) : null, idx: Uint32Array.from(m.getIndices()) }; });
  const move = parts.flatMap(p => [p.pos.buffer, p.idx.buffer, ...(p.nor ? [p.nor.buffer] : []), ...(p.uv ? [p.uv.buffer] : []), ...(p.col ? [p.col.buffer] : [])]), w = new Worker('/js/avatar/rig-worker.js', { type: 'module' });
  const a = await new Promise(ok => { const t = setTimeout(() => ok({ ok: false, error: 'took too long' }), 40000); w.onmessage = e => { clearTimeout(t); ok(e.data); }; w.onerror = e => { clearTimeout(t); ok({ ok: false, error: e.message }); }; w.postMessage({ parts, target: TARGET() }, move); }); w.terminate();
  if (!a.parts) { console.warn('[autorig] ' + a.error); return null; }
  const R = a.rig, made = a.parts.map((p, i) => { const m = new B.Mesh(meshes[i].name + '_r', scene), d = new B.VertexData(); d.positions = p.pos; d.indices = p.idx; if (p.nor) d.normals = p.nor; if (p.uv) d.uvs = p.uv; if (p.col) d.colors = p.col; if (R) { d.matricesIndices = R.skin[i].ji; d.matricesWeights = R.skin[i].jw; } d.applyToMesh(m); m.material = meshes[i].material; m.parent = top; return m; });
  if (R) { const sk = new B.Skeleton('autorig', 'autorig' + Math.random(), scene), J = R.joints, bones = {}, nodes = [], V = n => new B.Vector3(...J[n]), order = [...R.bones, ...['Toe.L', 'Toe.R']], base = new B.TransformNode('rig', scene); base.parent = top; nodes.push(base);
    for (const n of order) { const up = UP[n], p = up ? V(n).subtract(V(up)) : V(n), t = new B.TransformNode('@' + n, scene); t.parent = up ? nodes.find(q => q.name === '@' + up) : base; t.position.copyFrom(p); t.rotationQuaternion = B.Quaternion.Identity(); nodes.push(t); const b = new B.Bone('@' + n, sk, up ? bones[up] : null, B.Matrix.Translation(p.x, p.y, p.z)); b.linkTransformNode(t); bones[n] = b; }
    made.forEach(m => { m.skeleton = sk; m.numBoneInfluencers = 4; }); res.skeletons.push(sk); res.transformNodes.push(...nodes); }
  meshes.forEach(m => { m.material = null; m.dispose(); }); res.meshes.splice(0, res.meshes.length, top, ...made);
  if (R) res.metadata = { ...(res.metadata || {}), rig: R.note }; console.log('[autorig] ' + (R ? 'a skeleton was made: ' + JSON.stringify(R.note) : 'not a figure on two legs') + ' · ' + a.parts.reduce((s, p) => s + p.idx.length / 3, 0) + ' triangles'); return R ? R.note : null;
};
})();
