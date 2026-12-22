/* =====================================================================
   game/avatar-glb.js - Ikaw's body from a ready-made model, driven by our own movement code
   Model: "Formal" (a girl in a sundress) from Quaternius' Ultimate Modular Women pack, CC0
   (public/assets/avatar/ikaw.gltf + LICENSE.txt). It is rigged and comes with Idle / Walk / Run / Wave clips.
   game/avatar.js still does everything that moves her (physics, facing, lean, sitting, the duyan); this file
     - puts the model on her root node at her height (1.58 m x CONFIG.avatar.scale), recoloured to her config colours
     - blends Idle / Walk / Run by speed, and plays each clip at the speed that keeps the planted foot still
       (the clip's own ground speed is measured once from its foot bones)
     - plays Wave on G; crouching and sitting bend the model's own leg bones after the clips are applied
   The hand-built body in avatar.js is hidden (and its CPU cloth/hair work skipped) once this is ready. ?procavatar=1 keeps it.
   Your own MANGOs avatar (menu > Lawas, when logged in and you have one): the same code with that model instead of Ikaw.
     Any of your MANGOs avatars (.glb, .gltf or .vrm). A humanoid's bones come from the VRM bone list when the file has one, else by their
     usual names (Mixamo / Ready Player Me, VRoid, Unreal, Godot, Rigify), and Ikaw's motion library is retargeted onto it. A model
     without a humanoid skeleton (a fairy, an animal, a statue) is used as it is: its own clips if it has any, else a gentle float and sway.
     It keeps its own colours. Bodies are kept once loaded, so switching (G.setBody) is instant: no reload, the game goes on.
   ===================================================================== */
(() => {
const { B, V3, scene, clamp } = G; const A = G.avatar;
if (!A || G.params.has('procavatar') || !B.SceneLoader) return;
const C = G.CONFIG.avatar, HEIGHT = 1.58 * (C.scale || 1) * (G.params.get('story') === '1' ? (C.storyScale || 1) : 1), sm = G.smooth, PH = G.physics;
const lin = hex => B.Color3.FromHexString(hex);
const COLOURS = { Skin: lin(C.skin), Red: lin(C.hair), LimeGreen: lin(C.dress), Gold: lin(C.trim), Brown: lin('#2a1c14') };   // Red = her hair and shoes in this model

// which body: 'ikaw', or 'mangos:<avatar id>' (one of the player's MANGOs avatars; plain 'mangos' = their default). Saved in
// localStorage almira.body, which cloud-save.js keeps with the account. ?testavatar=/path.glb loads any same-site model (dev).
const BODY_KEY = 'almira.body';
const testPath = (G.params.get('testavatar') || '').startsWith('/') ? G.params.get('testavatar') : null;
const choice = () => { if (testPath) return 'mangos:test'; let c = null; try { c = localStorage.getItem(BODY_KEY); } catch (e) { } return c && c.startsWith('mangos') && window.AlmiraCloud && window.AlmiraCloud.user ? c : 'ikaw'; };
const ALIAS = {   // our bone name -> the names other rigs use (lower case, without "mixamorig:" style prefixes). Order matters for the spine.
  'Hips': ['hips', 'pelvis', 'j_bip_c_hips'],
  'Abdomen': ['spine', 'spine_01', 'spine01', 'j_bip_c_spine'],
  'Chest': ['spine2', 'spine_03', 'spine03', 'upperchest', 'j_bip_c_upperchest', 'chest', 'j_bip_c_chest'],
  'Torso': ['spine1', 'spine_02', 'spine02', 'chest', 'j_bip_c_chest'],
  'Neck': ['neck', 'neck_01', 'j_bip_c_neck'], 'Head': ['head', 'j_bip_c_head'],
};
for (const [sd, w, u, v] of [['L', 'left', 'l', 'L'], ['R', 'right', 'r', 'R']]) Object.assign(ALIAS, {
  ['Shoulder.' + sd]: [w + 'shoulder', 'clavicle_' + u, 'shoulder_' + u, 'j_bip_' + u + '_shoulder', 'shoulder.' + u],
  ['UpperArm.' + sd]: [w + 'arm', w + 'upperarm', 'upperarm_' + u, 'j_bip_' + u + '_upperarm', 'upper_arm.' + u, 'upperarm.' + u],
  ['LowerArm.' + sd]: [w + 'forearm', w + 'lowerarm', 'lowerarm_' + u, 'j_bip_' + u + '_lowerarm', 'forearm.' + u, 'lowerarm.' + u],
  ['Wrist.' + sd]: [w + 'hand', 'hand_' + u, 'j_bip_' + u + '_hand', 'hand.' + u, 'wrist.' + u],
  ['UpperLeg.' + sd]: [w + 'upleg', w + 'upperleg', 'thigh_' + u, 'j_bip_' + u + '_upperleg', 'thigh.' + u, 'upperleg.' + u],
  ['LowerLeg.' + sd]: [w + 'leg', w + 'lowerleg', 'calf_' + u, 'shin_' + u, 'j_bip_' + u + '_lowerleg', 'shin.' + u, 'lowerleg.' + u],
  ['Foot.' + sd]: [w + 'foot', 'foot_' + u, 'j_bip_' + u + '_foot', 'foot.' + u],
});
const BODIES = new Map(), loading = new Map(), changed = [];
A.bodyId = null; G.onBodyChange = fn => changed.push(fn);
// a MANGOs avatar's file, made ready for the loader: VRM bone list -> node names we can find; unsupported required extensions dropped
async function fetchMine(id) {
  const avId = id.split(':')[1];
  const r = await fetch(testPath || ('/api/mangos/avatar-model' + (avId && avId !== 'default' ? '?id=' + encodeURIComponent(avId) : '')), { credentials: 'same-origin' });
  if (!r.ok) throw new Error('avatar not available (' + r.status + ')');
  const kind = r.headers.get('X-Avatar-Kind') || (/\.gltf$/i.test(testPath || '') ? 'gltf' : /\.vrm$/i.test(testPath || '') ? 'vrm' : 'glb');
  const buf = await r.arrayBuffer();
  if (kind === 'gltf') { const js = JSON.parse(new TextDecoder().decode(buf)); fixJson(js); return { data: 'data:' + JSON.stringify(js), ext: '.gltf' }; }
  const dv = new DataView(buf); if (dv.getUint32(0, true) !== 0x46546C67) throw new Error('not a glTF binary');
  const jl = dv.getUint32(12, true), js = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))); fixJson(js);
  let text = new TextEncoder().encode(JSON.stringify(js)); const pad = (4 - text.length % 4) % 4; if (pad) { const t2 = new Uint8Array(text.length + pad).fill(32); t2.set(text); text = t2; }
  const rest = new Uint8Array(buf, 20 + jl), out = new Uint8Array(20 + text.length + rest.length), ov = new DataView(out.buffer);
  ov.setUint32(0, 0x46546C67, true); ov.setUint32(4, 2, true); ov.setUint32(8, out.length, true); ov.setUint32(12, text.length, true); ov.setUint32(16, 0x4E4F534A, true);
  out.set(text, 20); out.set(rest, 20 + text.length); return { data: out, ext: '.glb' };
}
const VRM = { hips: 'Hips', spine: 'Abdomen', neck: 'Neck', head: 'Head', leftShoulder: 'Shoulder.L', rightShoulder: 'Shoulder.R', leftUpperArm: 'UpperArm.L', rightUpperArm: 'UpperArm.R',
  leftLowerArm: 'LowerArm.L', rightLowerArm: 'LowerArm.R', leftHand: 'Wrist.L', rightHand: 'Wrist.R', leftUpperLeg: 'UpperLeg.L', rightUpperLeg: 'UpperLeg.R',
  leftLowerLeg: 'LowerLeg.L', rightLowerLeg: 'LowerLeg.R', leftFoot: 'Foot.L', rightFoot: 'Foot.R', leftToes: 'Toe.L', rightToes: 'Toe.R' };
function fixJson(js) {
  const OK = ['KHR_materials_unlit', 'KHR_texture_transform', 'KHR_mesh_quantization', 'KHR_draco_mesh_compression', 'KHR_materials_emissive_strength', 'EXT_meshopt_compression', 'KHR_texture_basisu'];
  if (js.extensionsRequired) js.extensionsRequired = js.extensionsRequired.filter(e => OK.includes(e));
  const ex = js.extensions || {}, hb = ex.VRMC_vrm && ex.VRMC_vrm.humanoid && ex.VRMC_vrm.humanoid.humanBones, h0 = ex.VRM && ex.VRM.humanoid && ex.VRM.humanoid.humanBones;
  const pairs = hb ? Object.entries(hb).map(([b, v]) => [b, v.node]) : h0 ? h0.map(v => [v.bone, v.node]) : [];
  const has = new Set(pairs.map(p => p[0]));
  for (const [b, node] of pairs) { let ours = VRM[b]; if (b === 'chest') ours = has.has('upperChest') ? 'Torso' : 'Chest'; if (b === 'upperChest') ours = 'Chest';
    if (ours && js.nodes && js.nodes[node]) js.nodes[node].name = '@' + ours; }
}
function loadBody(id) {
  if (BODIES.has(id)) return Promise.resolve(BODIES.get(id));
  if (loading.has(id)) return loading.get(id);
  const pr = (id === 'ikaw'
    ? B.SceneLoader.ImportMeshAsync(null, '/assets/avatar/', 'ikaw.gltf', scene).then(res => build(res, false, id))
    : fetchMine(id).then(f => B.SceneLoader.ImportMeshAsync(null, '', f.data, scene, null, f.ext)).then(res => {
        try { return build(res, true, id); } catch (e) { res.meshes.forEach(m => m.dispose()); res.transformNodes.forEach(q => q.dispose()); res.animationGroups.forEach(g => g.dispose()); throw e; } }))
    .then(body => { BODIES.set(id, body); loading.delete(id); return body; }, e => { loading.delete(id); throw e; });
  loading.set(id, pr); return pr;
}
function activate(body) {
  for (const b of BODIES.values()) b.holder.setEnabled(b === body);
  Object.assign(A, { glb: true, bodyId: body.id, body: body.id === 'ikaw' ? 'ikaw' : 'mangos', glbBone: body.bone, glbHolder: body.holder, glbClips: body.clips,
    interact: body.interact, swing: body.swing, armInside: body.armInside, onView: body.onView, motion: body.motion, customFacing: body.facing });
  (A.procMeshes || []).forEach(m => m.setEnabled(false)); A.onView(A.view);
  changed.forEach(fn => { try { fn(body.id); } catch (e) { } });
}
// switch bodies while playing: the new one is loaded if needed (a second or two), then takes over where the old one stood
G.setBody = (which, opts = {}) => {
  try { localStorage.setItem(BODY_KEY, which); } catch (e) { }
  if (!opts.quiet && window.AlmiraCloud) window.AlmiraCloud.push();
  return loadBody(which).then(activate, e => { console.warn('[ikaw] that avatar could not be used, Ikaw instead:', e && e.message); A.bodyFailed = which; return loadBody('ikaw').then(activate); });
};
G.bodyChoice = choice;
loadBody(choice()).then(activate, e => { console.warn('[ikaw] your MANGOs avatar could not be used, Ikaw instead:', e && e.message); A.bodyFailed = choice(); return loadBody('ikaw').then(activate); })
  .catch(e => console.warn('[ikaw] glTF body not loaded, keeping the hand-built one:', e && e.message));

function build(res, custom, id) {
  const holder = new B.TransformNode('body_' + id, scene); holder.parent = A.root; holder.setEnabled(false);
  const top = res.meshes[0], turn = new B.TransformNode('turn_' + id, scene); turn.parent = holder; top.parent = turn;
  const live = () => A.bodyId === id;                                                       // only the body in use runs its per-frame work
  // custom models: find our bones by their common names first, so a non-humanoid model fails before anything is shown
  const norm = n => n.toLowerCase().replace(/^.*[:|]/, '').replace(/\s+/g, '');
  const byName = new Map(); res.transformNodes.forEach(q => { const k = norm(q.name); if (!byName.has(k)) byName.set(k, q); });
  const found = {}, claimed = new Set();
  if (custom) for (const [ours, names] of Object.entries(ALIAS)) { const q = ['@' + ours.toLowerCase(), ...names].map(n => byName.get(n)).find(q => q && !claimed.has(q)); if (q) { found[ours] = q; claimed.add(q); } }
  if (custom && ['Hips', 'Head', 'UpperLeg.L', 'UpperLeg.R', 'LowerLeg.L', 'LowerLeg.R', 'UpperArm.L', 'UpperArm.R', 'LowerArm.L', 'LowerArm.R'].some(n => !found[n])) return buildStatic(res, id, holder, turn, top);
  res.animationGroups.forEach(g => g.stop());
  // one flat standard material per colour (matches the rest of the garden's lighting), shadows on
  const mats = {};
  // per surface: skin with a soft sheen and a warm rim (light scattering through the edges of the face and arms), glossy black hair,
  // matte cotton for the dress, a little shine on the gold and the sandals
  const LOOK = {
    Skin:      { specular: new B.Color3(.16, .12, .1), power: 40, emissive: new B.Color3(.1, .06, .045), rim: [new B.Color3(.42, .25, .17), .5, 2.4] },
    Red:       { specular: new B.Color3(.38, .33, .3), power: 96, emissive: new B.Color3(.025, .02, .02), rim: [new B.Color3(.16, .14, .13), .35, 3] },
    LimeGreen: { specular: new B.Color3(.05, .045, .04), power: 14, emissive: new B.Color3(.08, .06, .055) },
    Gold:      { specular: new B.Color3(.3, .27, .2), power: 48, emissive: new B.Color3(.07, .06, .04) },
    Brown:     { specular: new B.Color3(.2, .17, .14), power: 32, emissive: new B.Color3(.04, .03, .025) },
  };
  if (custom) res.meshes.forEach(m => { if (!m.getTotalVertices || !m.getTotalVertices()) return; m.isPickable = false; m.receiveShadows = true; G.cast(m); m.alwaysSelectAsActiveMesh = true; });   // its own colours
  else res.meshes.forEach(m => { if (!m.material) return; const n = m.material.name, L = LOOK[n] || { specular: new B.Color3(.06, .05, .05), power: 18, emissive: new B.Color3(.07, .055, .05) };
    const mt = mats[n] || (mats[n] = G.mat('ikaw_' + n, { diffuse: COLOURS[n] || (m.material.albedoColor ? m.material.albedoColor.toGammaSpace() : lin('#888888')), specular: L.specular, power: L.power, emissive: L.emissive }));
    if (L.rim && !mt.emissiveFresnelParameters) { const f = new B.FresnelParameters(); f.bias = L.rim[1]; f.power = L.rim[2]; f.leftColor = L.rim[0]; f.rightColor = B.Color3.Black(); mt.emissiveFresnelParameters = f; }
    if (m.material.sideOrientation !== undefined && m.material.sideOrientation !== null) mt.sideOrientation = m.material.sideOrientation;   // glTF faces wind the other way: keep the loader's setting or she renders inside-out (lit from behind)
    m.material = mt; m.isPickable = false; m.receiveShadows = true; G.cast(m); m.alwaysSelectAsActiveMesh = true; });
  // her own soft fill: a warm glow on her surfaces that follows the time of day (a real extra light would recompile every material in the garden)
  const emBase = Object.fromEntries(Object.entries(mats).map(([n, m]) => [n, m.emissiveColor.clone()]));
  const fillK = S => .55 + .9 * (1 - (S.night || 0));
  G.onTime.push(S => { const k = fillK(S); for (const n in mats) mats[n].emissiveColor.copyFrom(emBase[n]).scaleInPlace(k); });
  if (G.state) { const k = fillK(G.state); for (const n in mats) mats[n].emissiveColor.copyFrom(emBase[n]).scaleInPlace(k); }
  // size: bind-pose height -> her height, feet on the ground
  const nodesOf = n => custom ? found[n] : res.transformNodes.find(q => q.name === n);
  const updateAll = () => { top.computeWorldMatrix(true); res.transformNodes.forEach(q => q.computeWorldMatrix(true)); res.meshes.forEach(q => q.computeWorldMatrix(true)); };
  updateAll();
  // facing: Ikaw faces +z in the holder. A model built facing the other way (VRM 0.x does) is turned round. Which way a model faces is
  // read from where its toes point (a foot's child bone), whatever its bones are called; without toes, from its knees' bend.
  if (custom) { const inv = B.Matrix.Invert(holder.getWorldMatrix()), at = q => B.Vector3.TransformCoordinates(q.getAbsolutePosition(), inv);
    let fwd = 0;
    for (const sd of ['L', 'R']) { const foot = nodesOf('Foot.' + sd), toe = byName.get('@toe.' + sd.toLowerCase()) || (foot && res.transformNodes.find(q => q.parent === foot)); if (toe) fwd += at(toe).z - at(foot).z; }
    if (!fwd) for (const sd of ['L', 'R']) { const th = nodesOf('UpperLeg.' + sd), kn = nodesOf('LowerLeg.' + sd), ft = nodesOf('Foot.' + sd); if (th && kn && ft) fwd += at(kn).z - (at(th).z + at(ft).z) / 2; }   // knees bend forward
    turn.metadata = { facing: fwd };
    if (fwd < 0) { turn.rotation.y = Math.PI; updateAll(); } }
  let lo = 1e9, hi = -1e9; res.meshes.forEach(m => { if (!m.getTotalVertices || !m.getTotalVertices()) return; m.refreshBoundingInfo(); const bb = m.getBoundingInfo().boundingBox; lo = Math.min(lo, bb.minimumWorld.y); hi = Math.max(hi, bb.maximumWorld.y); });
  const headMeshes = res.meshes.filter(m => m.getTotalVertices && m.getTotalVertices() && m.getBoundingInfo().boundingBox.minimumWorld.y > lo + .78 * (hi - lo));   // head + hair: hidden in first person
  const rs = A.root.scaling.y || 1, base = holder.getAbsolutePosition().y, s = HEIGHT / Math.max(.1, hi - lo); holder.scaling.setAll(s); holder.position.y = -(lo - base) / rs * s;
  const bone = {}; ['Hips', 'Abdomen', 'UpperLeg.L', 'UpperLeg.R', 'LowerLeg.L', 'LowerLeg.R', 'Foot.L', 'Foot.R', 'Torso', 'Chest', 'Neck', 'Head', 'Shoulder.L', 'Shoulder.R', 'UpperArm.L', 'UpperArm.R', 'LowerArm.L', 'LowerArm.R', 'Wrist.L', 'Wrist.R'].forEach(n => bone[n] = nodesOf(n));
  const body = { id, holder, bone, facing: turn.metadata && turn.metadata.facing };                                                     // for props (a bayong, the journal, a lamp) and poses layered on by story/ikaw-story.js
  // clips
  const clip = n => res.animationGroups.find(g => g.name === n);
  const G_ = { idle: clip('Idle_Neutral') || clip('Idle'), walk: clip('Walk'), run: clip('Run'), wave: clip('Wave'), interact: clip('Interact') };
  body.clips = G_;
  // ---- better motion (Dec 2026): Quaternius' Universal Animation Library (CC0), retargeted onto her own skeleton when the garden loads ----
  // assets/avatar/ikaw-motion.glb holds only the clips (no mesh). Every frame of a clip, each library bone's turn away from its rest pose
  // (in the armature's space) is given to her matching bone from HER rest pose; the hips' up-and-down is scaled to her leg length.
  const MAP = { 'DEF-hips': 'Hips', 'DEF-spine.001': 'Abdomen', 'DEF-spine.002': 'Torso', 'DEF-spine.003': 'Chest', 'DEF-neck': 'Neck', 'DEF-head': 'Head',
    'DEF-shoulder.L': 'Shoulder.L', 'DEF-upper_arm.L': 'UpperArm.L', 'DEF-forearm.L': 'LowerArm.L', 'DEF-hand.L': 'Wrist.L', 'DEF-shoulder.R': 'Shoulder.R', 'DEF-upper_arm.R': 'UpperArm.R', 'DEF-forearm.R': 'LowerArm.R', 'DEF-hand.R': 'Wrist.R',
    'DEF-thigh.L': 'UpperLeg.L', 'DEF-shin.L': 'LowerLeg.L', 'DEF-foot.L': 'Foot.L', 'DEF-thigh.R': 'UpperLeg.R', 'DEF-shin.R': 'LowerLeg.R', 'DEF-foot.R': 'Foot.R' };
  const WANT = { idle: 'Idle_Loop', talk: 'Idle_Talking_Loop', walk: 'Walk_Loop', run: 'Jog_Fwd_Loop', interact: 'PickUp_Table', jump: 'Jump_Loop', dance: 'Dance_Loop', kneel: 'Fixing_Kneeling' };
  if (!G.params.has('oldmotion')) B.SceneLoader.LoadAssetContainerAsync('/assets/avatar/', 'ikaw-motion.glb', scene).then(con => {
    con.addAllToScene(); con.animationGroups.forEach(g => g.stop());
    const src = n => con.transformNodes.find(q => q.name === n);
    const restM = new Map();                                                                   // the library's local node TRS (only for nodes that are never animated)
    con.transformNodes.forEach(q => restM.set(q, { r: (q.rotationQuaternion || B.Quaternion.FromEulerVector(q.rotation)).clone(), p: q.position.clone() }));
    const sTop = con.rootNodes[0];
    // the library, live: armature-space matrices from the nodes' current local TRS, up to (not including) its glTF __root__
    const world = (q, cache) => { if (cache.has(q)) return cache.get(q); const r = q.rotationQuaternion || restM.get(q).r, L = B.Matrix.Compose(B.Vector3.One(), r, q.position), par = q.parent && q.parent !== sTop ? world(q.parent, cache) : B.Matrix.Identity(), W = L.multiply(par); cache.set(q, W); return W; };
    const rot = M => { const q = new B.Quaternion(); M.decompose(undefined, q, undefined); return B.Matrix.Compose(B.Vector3.One(), q, B.Vector3.Zero()); };
    // Ikaw at rest = her skin's bind pose (T-pose), in the same glTF space: bone bind matrix (mesh space) x mesh -> her __root__
    const sk = res.skeletons[0], skinned = res.meshes.find(m => m.skeleton === sk);
    if (!sk || !skinned) { console.warn('[ikaw] no skeleton'); return; }
    top.computeWorldMatrix(true); skinned.computeWorldMatrix(true);
    const meshToRoot = skinned.getWorldMatrix().multiply(B.Matrix.Invert(top.getWorldMatrix())), bindW = new Map();
    sk.bones.forEach(bn => { const tn = bn.getTransformNode && bn.getTransformNode(); if (tn) bindW.set(tn, B.Matrix.Invert(bn.getAbsoluteInverseBindMatrix()).multiply(meshToRoot)); });
    const invTop = B.Matrix.Invert(top.getWorldMatrix());
    const BW = q => bindW.get(q) || (custom && q ? q.computeWorldMatrix(true).multiply(invTop) : B.Matrix.Identity());   // a custom rig's non-bone parents (an "Armature" with its own turn and scale) count with their real pose
    const pairs = Object.entries(MAP).map(([a, b]) => [src(a), nodesOf(b)]).filter(([a, b]) => a && b && bindW.has(b));
    if (pairs.length < 14) { console.warn('[ikaw] motion library: bones not found'); return; }
    // the library at rest = its own T-pose clip (falls back to the file's node pose)
    const sRest = new Map(), tp = con.animationGroups.find(q => q.name === 'A_TPose');
    if (tp) { tp.start(false, 1); tp.pause(); tp.goToFrame(tp.from); }
    { const c = new Map(); pairs.forEach(([a]) => sRest.set(a, world(a, c))); } if (tp) tp.stop();
    const tRest = new Map(pairs.map(([, b]) => [b, bindW.get(b)]));
    const sHip = pairs[0][0], tHip = pairs[0][1], hipK = tRest.get(tHip).getTranslation().y / Math.max(1e-3, sRest.get(sHip).getTranslation().y);
    // do they face the same way in their files? (her left leg on the same side as the library's) If not, every turn is mirrored through a half turn about up
    const side = (m, l, r) => Math.sign(m.get(l).getTranslation().x - m.get(r).getTranslation().x);
    const sL = pairs.find(([a]) => a.name === 'DEF-thigh.L'), sR = pairs.find(([a]) => a.name === 'DEF-thigh.R');
    const flip = sL && sR && side(sRest, sL[0], sR[0]) !== side(tRest, sL[1], sR[1]), RY = B.Matrix.RotationY(Math.PI);
    if (G.params.has('perf')) console.log('IKAW retarget: facing ' + (flip ? 'opposite (turned)' : 'same'));
    const depth = q => { let d = 0; for (let x = q; x; x = x.parent) d++; return d; };
    const order = pairs.slice().sort((x, y) => depth(x[1]) - depth(y[1]));                 // parents first
    // her local rotation = her solved world x inverse(her parent's world); a parent that is not driven keeps its bind turn
    const parentW = (b, tw) => { const chain = []; let q = b.parent; while (q && q !== top && !tw.has(q)) { chain.push(q); q = q.parent; }
      if (q && tw.has(q)) { let P = tw.get(q); for (let k = chain.length - 1; k >= 0; k--) { const c = chain[k], pw = BW(c.parent), lb = rot(BW(c)).multiply(rot(pw).invert()); P = lb.multiply(P); } return P; }
      return rot(BW(b.parent)); };
    const bindLocal = q => BW(q).multiply(B.Matrix.Invert(BW(q.parent)));
    const rotQ = M => { const q = new B.Quaternion(); M.decompose(undefined, q, undefined); return q; };
    const bodyN = custom ? tHip : (nodesOf('Body') || tHip.parent), rootN = bodyN.parent, invRootW = B.Matrix.Invert(BW(rootN));   // the hip bob goes on her Body node, or a custom rig's hips
    const feet = [['Foot.L', 'LowerLeg.L'], ['Foot.R', 'LowerLeg.R']].map(([f, sh]) => [nodesOf(f), nodesOf(sh)]).filter(([f, sh]) => f && sh && bindW.has(f) && bindW.has(sh) && f.parent !== sh);   // only IK feet (hers); a foot under its shin follows by rotation
    const footOff = new Map(feet.map(([f, sh]) => [f, B.Vector3.TransformCoordinates(bindW.get(f).getTranslation(), B.Matrix.Invert(bindW.get(sh)))]));   // the foot joint in the shin's frame
    const made = {};
    for (const [key, name] of Object.entries(WANT)) {
      const g = con.animationGroups.find(q => q.name === name); if (!g) continue;
      const fps = (g.targetedAnimations[0] && g.targetedAnimations[0].animation.framePerSecond) || 30, f0 = g.from, f1 = g.to, N = Math.max(2, Math.round((f1 - f0) / fps * 30));
      const keysR = new Map(order.map(([, b]) => [b, []])), keysP = [], keysF = new Map(feet.map(([f]) => [f, []]));
      g.start(false, 1); g.pause();
      for (let i = 0; i <= N; i++) {
        const f = f0 + (f1 - f0) * i / N; g.goToFrame(f);
        const sc = new Map(), tw = new Map(), tf = new Map();                                   // this frame: library (live), her solved turns, her full matrices
        const dy = (world(sHip, sc).getTranslation().y - sRest.get(sHip).getTranslation().y) * hipK;   // the library's hip bob, at her size
        const bodyL = bindLocal(bodyN), bodyPos = bodyL.getTranslation().add(B.Vector3.TransformNormal(new B.Vector3(0, dy, 0), invRootW));
        tf.set(bodyN, B.Matrix.Compose(B.Vector3.One(), rotQ(bodyL), bodyPos).multiply(BW(bodyN.parent)));
        keysP.push({ frame: i, value: bodyPos });
        for (const [a, b] of order) {
          const Ws = world(a, sc); let D = rot(sRest.get(a)).invert().multiply(rot(Ws)); if (flip) D = RY.multiply(D).multiply(RY);   // the library bone's turn away from its T-pose
          const Wt = rot(tRest.get(b)).multiply(D);                                          // the same turn from HER T-pose
          const P = parentW(b, tw), Lm = Wt.multiply(P.clone().invert()), lq = new B.Quaternion(); Lm.decompose(undefined, lq, undefined);
          tw.set(b, Wt); keysR.get(b).push({ frame: i, value: lq });
          // her full matrix (for the feet): this local turn at the bind offset, under the parent's full matrix
          const pf = tf.get(b.parent) || BW(b.parent); tf.set(b, B.Matrix.Compose(B.Vector3.One(), lq, bindLocal(b).getTranslation()).multiply(pf));
        }
        // the feet are IK bones under Root in her rig: put each one where the end of its shin is now
        for (const [foot, shin] of feet) { if (!tf.has(shin)) continue; const w = B.Vector3.TransformCoordinates(footOff.get(foot), tf.get(shin)); keysF.get(foot).push({ frame: i, value: B.Vector3.TransformCoordinates(w, invRootW) }); }
      }
      g.stop();
      const ng = new B.AnimationGroup('m_' + name, scene);
      for (const [b, keys] of keysR) { const an = new B.Animation('mr_' + b.name, 'rotationQuaternion', 30, B.Animation.ANIMATIONTYPE_QUATERNION, B.Animation.ANIMATIONLOOPMODE_CYCLE); an.setKeys(keys); ng.addTargetedAnimation(an, b); }
      if (keysP.length) { const an = new B.Animation('mp_body', 'position', 30, B.Animation.ANIMATIONTYPE_VECTOR3, B.Animation.ANIMATIONLOOPMODE_CYCLE); an.setKeys(keysP); ng.addTargetedAnimation(an, bodyN); }
      for (const [f, keys] of keysF) if (keys.length) { const an = new B.Animation('mf_' + f.name, 'position', 30, B.Animation.ANIMATIONTYPE_VECTOR3, B.Animation.ANIMATIONLOOPMODE_CYCLE); an.setKeys(keys); ng.addTargetedAnimation(an, f); }
      ng.normalize(0, N); made[key] = ng;
    }
    con.animationGroups.forEach(q => q.dispose()); con.transformNodes.forEach(q => q.dispose());   // the library itself is not needed any more
    // swap: the old idle / walk / run / reach stop, the new ones take over (her own Wave stays: the library has none)
    ['idle', 'walk', 'run', 'interact'].forEach(k => { if (made[k] && G_[k]) { G_[k].stop(); G_[k].weight = 0; } if (made[k]) G_[k] = made[k]; });
    ['talk', 'jump', 'dance', 'kneel'].forEach(k => { if (made[k]) G_[k] = made[k]; });
    for (const k of ['idle', 'walk', 'run', 'talk', 'jump', 'dance', 'kneel', 'interact']) if (G_[k] && made[k]) { G_[k].start(true, 1); G_[k].weight = k === 'idle' ? 1 : 0; }
    const vw = measure(G_.walk), vr = measure(G_.run); if (vw) vWalk = vw; if (vr) vRun = vr;
    for (const k of ['idle', 'walk', 'run', 'talk', 'jump', 'dance', 'kneel', 'interact']) if (G_[k] && made[k]) { G_[k].start(true, 1); G_[k].weight = W[k] || 0; }
    body.motion = 'ual'; if (live()) A.motion = 'ual'; if (G.params.has('perf')) console.log('IKAW motion: ' + Object.keys(made).join(', ') + ' walk=' + vWalk.toFixed(2) + ' run=' + vRun.toFixed(2));
  }).catch(e => console.warn('[ikaw] motion library not loaded', e));
  body.interact = () => { const g = G_.interact; if (!g) return 0; g.goToFrame(g.from); const fps = g.targetedAnimations[0].animation.framePerSecond || 30; return A.interactT = (g.to - g.from) / fps; };   // play the model's own "Interact" clip once (reaching down to a flower)
  // measure how fast each locomotion clip moves the ground under the planted foot (m/s at her size), so playback can match her real speed
  const measure = g => { if (!g || !bone['Foot.L']) return 0; g.start(true, 1); g.pause(); const f0 = g.from, f1 = g.to, fps = g.targetedAnimations[0].animation.framePerSecond, N = 48; let dist = 0, time = 0, last = null;
    for (let i = 0; i <= N; i++) { g.goToFrame(f0 + (f1 - f0) * i / N); updateAll(); const inv = B.Matrix.Invert(holder.getWorldMatrix()), pl = B.Vector3.TransformCoordinates(bone['Foot.L'].getAbsolutePosition(), inv), pr = B.Vector3.TransformCoordinates(bone['Foot.R'].getAbsolutePosition(), inv), low = pl.y < pr.y ? 0 : 1, p = low ? pr : pl;
      if (last && last.low === low) { dist += Math.abs(p.z - last.p.z) * s; time += (f1 - f0) / N / fps; } last = { low, p }; }
    g.stop(); return time > 0 ? dist / time : 0; };
  let vWalk = measure(G_.walk) || 1.3, vRun = measure(G_.run) || 3.6;
  if (G.params.has('perf')) console.log('IKAW clip speeds walk=' + vWalk.toFixed(2) + ' run=' + vRun.toFixed(2) + ' scale=' + s.toFixed(3));
  Object.values(G_).forEach(g => { if (g) { g.start(true, 1); g.weight = 0; } }); if (G_.idle) G_.idle.weight = 1;
  // hide the hand-built body and switch
  const firstHide = custom ? res.meshes.filter(m => m.getTotalVertices && m.getTotalVertices()) : headMeshes;   // a one-piece custom model can't lose just its head: in your own eyes it is hidden whole
  body.onView = v => firstHide.forEach(m => m.setEnabled(v === 'third'));

  const W = { idle: 1, walk: 0, run: 0, wave: 0, interact: 0, talk: 0, jump: 0, dance: 0, kneel: 0 }; let lastWave = 0;
  G.systems.add('ikawBody_' + id, (t, dt) => {
    if (!A.active || !live()) return;
    const hv = A.speed || 0, m = clamp(Math.max(A.gm || 0, .45 * (A.turnK || 0)), 0, 1), runK = sm(C.walk + .3, C.run, hv), air = A.grounded ? 0 : 1, sit = A.seat ? clamp(A.sitK || 0, 0, 1) : 0;
    if ((A.waveT || 0) > lastWave + .5 && G_.wave) G_.wave.goToFrame(G_.wave.from);              // a new wave starts at the beginning
    lastWave = A.waveT || 0; const waving = lastWave > 0 ? 1 : 0;
    A.interactT = Math.max(0, (A.interactT || 0) - dt); const inter = A.interactT > 0 && G_.interact ? 1 : 0;   // the one-shot Interact clip (story: examining a flower)
    const still = (1 - m) * (1 - sit) * (1 - inter) * (1 - waving), jumpK = G_.jump ? air * (1 - sit) : 0, danceK = G_.dance && A.dancing ? still : 0;
    const tgt = { walk: (1 - runK) * m * (1 - sit) * (1 - inter) * (1 - jumpK), run: runK * m * (1 - sit) * (1 - inter) * (1 - jumpK), wave: waving * (1 - m * .6) * (1 - sit) * (1 - inter), interact: inter * (1 - sit), jump: jumpK,
      talk: G_.talk && G.ikawTalk ? still * (1 - danceK) * .85 : 0, dance: danceK, kneel: 0, idle: 0 }; tgt.idle = Math.max(0, 1 - tgt.walk - tgt.run - tgt.wave - tgt.interact - tgt.jump - tgt.talk - tgt.dance);
    for (const k in W) { W[k] = PH.damp(W[k], tgt[k], k === 'interact' || W.interact > .02 ? 4 : 10, dt); if (G_[k]) G_[k].weight = W[k]; }   // the reach blends in and out slowly
    if (G_.walk) G_.walk.speedRatio = clamp(hv > .2 ? hv / vWalk : (A.turnK > .05 ? .7 : 1), .45, 2.7) * (air && !G_.jump ? .3 : 1);
    if (G_.run) G_.run.speedRatio = clamp(hv > .2 ? hv / vRun : 1, .5, 2.4) * (air ? .3 : 1);
    // keep walk and run in step so the blend between them never scissors the legs
    if (G_.walk && G_.run && W.walk > .02 && W.run > .02) { const wa = G_.walk.animatables[0], ra = G_.run.animatables[0]; if (wa && ra) { const fw = (wa.masterFrame - G_.walk.from) / (G_.walk.to - G_.walk.from); ra.goToFrame(G_.run.from + fw * (G_.run.to - G_.run.from)); } }
  }, { order: 7 });

  // arm guard: her body is an ellipse in her own frame (wider than deep) from the hips to the chest; if an elbow, the middle of a forearm or a
  // wrist ends up inside it (the clips, the walk swing or a story pose), the upper arm is turned out from the shoulder a step at a time until it clears
  const Zx = new V3(0, 0, 1), qg = new B.Quaternion(), CHAIN = ['Hips', 'Abdomen', 'Torso', 'Chest'], guardSign = {}, _p = new V3();
  const upd = names => names.forEach(n => bone[n] && bone[n].computeWorldMatrix(true));
  const turnOut = (b, ang) => { B.Quaternion.RotationAxisToRef(Zx, ang, qg); b.rotationQuaternion.multiplyInPlace(qg); };
  const armInside = body.armInside = s => {                                                                       // how deep the arm is inside the body ellipse (0 = clear)
    const sc = A.root.scaling.x || 1, hip = bone['Hips'].getAbsolutePosition(), ch = bone['Chest'].getAbsolutePosition(), cy = Math.cos(A.yaw), sy = Math.sin(A.yaw), ax = .19 * sc, az = .13 * sc, r = .035 * sc;
    let worst = 0; const el = bone['LowerArm.' + s].getAbsolutePosition(), wr = bone['Wrist.' + s].getAbsolutePosition();
    for (const p of [el, V3.LerpToRef(el, wr, .5, _p).clone(), wr]) { if (p.y < hip.y - .3 * sc || p.y > ch.y + .12 * sc) continue;
      const dx = p.x - hip.x, dz = p.z - hip.z, lx = dx * cy - dz * sy, lz = dx * sy + dz * cy, e = Math.hypot(lx / (ax + r), lz / (az + r)); if (e < 1) worst = Math.max(worst, 1 - e); }
    return worst; };
  // A.swing(name, 'fwd' | 'out', ang): turn a bone in HER frame, whatever its own axes are. 'fwd' brings the hand forward / up in front
  // of her (about her right axis), 'out' moves it away from her side (about her forward axis). Which sign does that is measured once on
  // the real model by trying a small turn and watching where the wrist goes, so an arm can never be bent backward by mistake.
  const qs = new B.Quaternion(), _ax = new V3(), _inv = new B.Matrix(), swingSign = {};
  const armOf = n => n.endsWith('.L') ? 'L' : 'R', chainFrom = n => { const s2 = armOf(n), all = ['Shoulder.' + s2, 'UpperArm.' + s2, 'LowerArm.' + s2, 'Wrist.' + s2]; return all.slice(all.indexOf(n)); };
  const herFrame = p => { const hip = bone['Hips'].getAbsolutePosition(), cy = Math.cos(A.yaw), sy = Math.sin(A.yaw), dx = p.x - hip.x, dz = p.z - hip.z; return { lx: dx * cy - dz * sy, lz: dx * sy + dz * cy }; };
  function rawSwing(n, kind, ang) { const b = bone[n]; if (!b || !b.rotationQuaternion || !b.parent) return;
    const cy = Math.cos(A.yaw), sy = Math.sin(A.yaw); if (kind === 'fwd') _ax.set(cy, 0, -sy); else _ax.set(sy, 0, cy);   // her right axis / her forward axis (world)
    b.parent.getWorldMatrix().invertToRef(_inv); V3.TransformNormalToRef(_ax, _inv, _ax); _ax.normalize();
    B.Quaternion.RotationAxisToRef(_ax, ang, qs); qs.multiplyToRef(b.rotationQuaternion, b.rotationQuaternion); }   // rotate in the parent's space
  const swing = body.swing = (n, kind, ang) => { if (!bone[n] || Math.abs(ang) < 1e-4) return; const key = n + kind, s2 = armOf(n), w = bone['Wrist.' + s2];
    if (!swingSign[key]) { upd(CHAIN); upd(chainFrom(n)); const f0 = herFrame(w.getAbsolutePosition()); rawSwing(n, kind, .2); upd(chainFrom(n)); const f1 = herFrame(w.getAbsolutePosition()); rawSwing(n, kind, -.2);
      swingSign[key] = kind === 'fwd' ? (f1.lz >= f0.lz ? 1 : -1) : ((Math.abs(f1.lx) >= Math.abs(f0.lx)) ? 1 : -1); }
    rawSwing(n, kind, swingSign[key] * ang); };
  // arm guard: the correction is a spring per arm, applied as an OUTWARD swing only (never backward); it rises quickly when the arm is
  // inside her body and lets go slowly once it is clear, so the arm eases out and back instead of stepping every frame
  const corr = { L: G.physics.spring(0), R: G.physics.spring(0) }; let lastT = performance.now();
  function armGuard() {
    if (!A.glb || !A.active || !live() || !bone['Hips'] || !bone['Chest']) return; upd(CHAIN);
    const now = performance.now(), dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
    for (const s of ['L', 'R']) { if (!bone['UpperArm.' + s] || !bone['Wrist.' + s]) continue;
      const arm = ['Shoulder.' + s, 'UpperArm.' + s, 'LowerArm.' + s, 'Wrist.' + s], c = corr[s];
      upd(arm); swing('UpperArm.' + s, 'out', c.x); upd(arm);                                   // last frame's correction first
      const d = armInside(s), want = d > 0 ? Math.min(.5, c.x + d * 1.6 + .03) : Math.max(0, c.x - .25 * dt);
      const before = c.x; G.physics.stepSpring(c, want, d > 0 ? 18 : 4, 1, dt); c.x = Math.max(0, Math.min(.5, c.x));
      swing('UpperArm.' + s, 'out', c.x - before); }
  }
  // crouch and sit: bend the model's own leg bones after the clips have posed it (eased by avatar.js: A.crouch, A.sitK)
  const qx = new B.Quaternion(), X = new V3(1, 0, 0);
  const bend = (n, ang) => { const b = bone[n]; if (!b || !b.rotationQuaternion || Math.abs(ang) < 1e-4) return; B.Quaternion.RotationAxisToRef(X, ang, qx); b.rotationQuaternion.multiplyInPlace(qx); };
  const K = { thigh: G.params.has('ikawflip') ? 1 : -1 };                                     // bend direction of the leg bones (dev switch to flip)
  scene.onAfterAnimationsObservable.add(() => {
    if (!A.glb || !A.active || !live()) return;
    const ck = G.ease.inOutSine(clamp(A.crouch || 0, 0, 1)), sk = A.seat ? G.ease.inOutSine(clamp(A.sitK || 0, 0, 1)) : 0;
    const lounge = A.seat && A.seat.lounge, th = (.95 * ck) * (1 - sk) + (lounge ? 1.75 : 1.5) * sk, kn = (1.7 * ck) * (1 - sk) + (lounge ? .22 : 1.5) * sk, ft = (.75 * ck) * (1 - sk);   // in the duyan the legs lie out along the cloth
    for (const sd of ['L', 'R']) { bend('UpperLeg.' + sd, K.thigh * th); bend('LowerLeg.' + sd, -K.thigh * kn); bend('Foot.' + sd, K.thigh * ft); }
    if (A.afterPose) A.afterPose(bone, bend);                                                 // poses layered on top of the clips by other modules (reading the journal, looking at Lola)
    armGuard();                                                                               // last: no hand or forearm inside her body, whatever the clips and poses did
    // lower the body: crouch ~26 cm; seated, the hips come down onto the seat
    let drop = .26 * ck * (1 - sk);
    if (sk > 0) { const st = A.seat, gy = A.y, hipH = .93 * HEIGHT / 1.58; drop = (hipH - (st.y - gy) - .02) * sk; }   // first guess from the standing hip height
    holder._offY = holder._offY || 0;
    holder.position.y = (holder._baseY ?? (holder._baseY = holder.position.y)) - drop / (A.root.scaling.y || 1) + holder._offY;
    // a barrier under her: seated, the hip JOINT must stay a hand's width above the seat (what she sits on is below the joint),
    // so measure it and lift or lower the body until it does: she sits on the chair, never in it
    if (A.seat && sk > .3 && bone['Hips']) { holder.computeWorldMatrix(true); bone['Hips'].computeWorldMatrix(true); const want = A.seat.y + .1 * HEIGHT / 1.58, hy = bone['Hips'].getAbsolutePosition().y;
      holder._offY += (want - hy) / (A.root.scaling.y || 1) * .5 * sk; }
    else holder._offY *= .8;
    // seated: measure where her hips really are and slide the body so they sit in the middle of the seat, a little forward of the back
    // (the model's hips are not over its root, so without this she sits into the backrest or off the edge)
    const hb = holder._baseXZ || (holder._baseXZ = { x: holder.position.x, z: holder.position.z }); holder._off = holder._off || { x: 0, z: 0 };
    if (A.seat && sk > .3 && bone['Hips']) { const st = A.seat, fw = st.lounge ? 0 : .05, tx = st.x + Math.sin(st.yaw) * fw, tz = st.z + Math.cos(st.yaw) * fw;
      holder.computeWorldMatrix(true); bone['Hips'].computeWorldMatrix(true); const hp = bone['Hips'].getAbsolutePosition(), dx = tx - hp.x, dz = tz - hp.z, cy = Math.cos(A.yaw), sy = Math.sin(A.yaw), rs = A.root.scaling.x || 1;
      holder._off.x += (dx * cy - dz * sy) / rs * .5; holder._off.z += (dx * sy + dz * cy) / rs * .5; }
    else { holder._off.x *= .8; holder._off.z *= .8; }
    holder.position.x = hb.x + holder._off.x; holder.position.z = hb.z + holder._off.z;
  });
  return body;
}

/* ---------- a model without a humanoid skeleton: used as it is ----------
   Sized to her height and stood on her spot. Its own clips if it has any (one that sounds like walking while moving, one like idle when
   still), otherwise it floats a little and sways as it goes. Props and poses that need hands simply have none to use. */
function buildStatic(res, id, holder, turn, top) {
  const live = () => A.bodyId === id;
  res.animationGroups.forEach(g => g.stop());
  const meshes = res.meshes.filter(m => m.getTotalVertices && m.getTotalVertices());
  meshes.forEach(m => { m.isPickable = false; m.receiveShadows = true; G.cast(m); m.alwaysSelectAsActiveMesh = true; });
  const updateAll = () => { top.computeWorldMatrix(true); res.transformNodes.forEach(q => q.computeWorldMatrix(true)); res.meshes.forEach(q => q.computeWorldMatrix(true)); };
  updateAll(); let lo = 1e9, hi = -1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  meshes.forEach(m => { m.refreshBoundingInfo(true); const bb = m.getBoundingInfo().boundingBox; lo = Math.min(lo, bb.minimumWorld.y); hi = Math.max(hi, bb.maximumWorld.y);
    x0 = Math.min(x0, bb.minimumWorld.x); x1 = Math.max(x1, bb.maximumWorld.x); z0 = Math.min(z0, bb.minimumWorld.z); z1 = Math.max(z1, bb.maximumWorld.z); });
  const rs = A.root.scaling.y || 1, base = holder.getAbsolutePosition().y, size = Math.max(.1, hi - lo, .8 * Math.max(x1 - x0, z1 - z0)), s = HEIGHT / size;
  holder.scaling.setAll(s); holder.position.y = -(lo - base) / rs * s;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, inv = B.Matrix.Invert(holder.getWorldMatrix()), c = B.Vector3.TransformCoordinates(new V3(cx, 0, cz), inv);   // centred on her spot
  turn.position.x -= c.x; turn.position.z -= c.z;
  const find = re => res.animationGroups.find(g => re.test(g.name));
  const clips = { idle: find(/idle|stand|breath|hover|float/i), walk: find(/walk|run|move|fly|jog/i) };
  if (!clips.idle && !clips.walk && res.animationGroups[0]) clips.idle = res.animationGroups[0];
  for (const k in clips) if (clips[k]) { clips[k].start(true, 1); clips[k].weight = k === 'idle' ? 1 : 0; }
  const own = !!(clips.idle || clips.walk), W = { idle: 1, walk: 0 }, baseY = turn.position.y;
  G.systems.add('ikawBody_' + id, (t, dt) => {
    if (!A.active || !live()) return;
    const m = clamp(Math.max(A.gm || 0, .45 * (A.turnK || 0)), 0, 1), hv = A.speed || 0;
    if (clips.walk) { W.walk = PH.damp(W.walk, m, 8, dt); W.idle = 1 - W.walk; clips.walk.weight = W.walk; if (clips.idle) clips.idle.weight = W.idle; clips.walk.speedRatio = clamp(hv > .2 ? hv / 1.3 : 1, .5, 2.4); }
    // a gentle float and sway (on top of its own clips if it has them, smaller then)
    const k = own ? .35 : 1, f = .06 * k / s * (1 + 1.5 * m);
    turn.position.y = baseY + Math.sin(t * (2.2 + 4 * m)) * f;
    turn.rotation.z = Math.sin(t * (1.6 + 3 * m)) * .06 * k * (.4 + m);
    turn.rotation.x = .12 * k * m;                                                           // leans a little into the way it is going
  }, { order: 7 });
  const onView = v => meshes.forEach(q => q.setEnabled(v === 'third'));
  return { id, holder, bone: {}, clips: {}, facing: 0, motion: 'own', interact: () => 0, swing: () => { }, armInside: () => 0, onView, still: true };
}
})();
