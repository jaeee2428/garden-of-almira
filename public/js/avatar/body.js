/* =====================================================================
   avatar/body.js - the body you walk in: Ikaw's ready-made model, or one of your own MANGOs avatars
   Model: "Formal" (a figure in a sundress) from Quaternius' Ultimate Modular Women pack, CC0 (public/assets/avatar/ikaw.glb + LICENSE.txt).
   avatar/ikaw.js still does everything that moves them (physics, facing, lean, sitting, the duyan); this file
     - puts the model on their root node at their height (1.58 m x CONFIG.avatar.scale), recoloured to their config colours
     - asks avatar/skeletons.js what kind of body it is, and avatar/motion.js for clips made for that skeleton
     - blends idle / walk / run by speed, and plays each clip at the speed that keeps the planted foot still
     - crouching, sitting and waving turn its own bones after the clips are applied
   The hand-built body in avatar/ikaw.js is hidden (and its CPU cloth/hair work skipped) once this is ready. ?procavatar=1 keeps it.
   Any MANGOs avatar works (.glb, .gltf or .vrm): a person gets the whole motion library, a creature or a statue moves its own way
   (avatar/actions.js has the table). It keeps its own colours. Bodies are kept once loaded, so switching (G.setBody) is instant.
   ===================================================================== */
(() => {
const { B, V3, scene, clamp } = G; const A = G.avatar;
if (!A || G.params.has('procavatar') || !B.SceneLoader) return;
const CROWN = 1.838, C = G.CONFIG.avatar, HEIGHT = 1.58 * (C.scale || 1) * (G.params.get('story') === '1' ? (C.storyScale || 1) : 1), sm = G.smooth, PH = G.physics;
const lin = hex => B.Color3.FromHexString(hex);
const COLOURS = { Skin: lin(C.skin), Red: lin(C.hair), LimeGreen: lin(C.dress), Gold: lin(C.trim), Brown: lin('#2a1c14'), Shoes: lin(C.shoes) };   // Red = their hair and shoes in this model

// which body: 'ikaw', or 'mangos:<avatar id>' (one of the player's MANGOs avatars; plain 'mangos' = their default). Saved in
// localStorage almira.body, which cloud-save.js keeps with the account. ?testavatar=/path.glb loads any same-site model (dev).
const BODY_KEY = 'almira.body';
const testPath = (G.params.get('testavatar') || '').startsWith('/') ? G.params.get('testavatar') : null;
const choice = () => { if (testPath) return 'mangos:test'; let c = null; try { c = localStorage.getItem(BODY_KEY); } catch (e) { } return c && c.startsWith('mangos') && window.AlmiraCloud && window.AlmiraCloud.user ? c : 'ikaw'; };
const BODIES = new Map(), loading = new Map(), changed = [];
A.bodyId = null; G.onBodyChange = fn => changed.push(fn);
// a MANGOs avatar's file, made ready for the loader: VRM bone list -> node names we can find; unsupported required extensions dropped
async function fetchMine(id) {
  const avId = id.split(':')[1];
  const r = await fetch(testPath || ('/api/mangos/avatar-model' + (avId && avId !== 'default' ? '?id=' + encodeURIComponent(avId) : '')), { credentials: 'same-origin' });
  if (!r.ok) throw new Error('avatar not available (' + r.status + ')');
  const kind = r.headers.get('X-Avatar-Kind') || (/\.gltf$/i.test(testPath || '') ? 'gltf' : /\.vrm$/i.test(testPath || '') ? 'vrm' : 'glb');
  // read it piece by piece, so whoever is waiting can see it arrive (ui/wardrobe.js); no news at all for 60 s = give up
  const total = +(r.headers.get('X-Avatar-Bytes') || 0), rd = r.body.getReader(), bits = []; let got = 0;
  for (;;) { let to; const { done, value } = await Promise.race([rd.read(), new Promise((_, no) => { to = setTimeout(() => { rd.cancel().catch(() => { }); no(new Error('the download stopped')); }, 60000); })]).finally(() => clearTimeout(to)); if (done) break; bits.push(value); got += value.length; if (G.onBodyLoad) G.onBodyLoad(id, got, total); }
  const buf = await new Blob(bits).arrayBuffer();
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
    ? B.SceneLoader.ImportMeshAsync(null, '/assets/avatar/', 'ikaw.glb', scene).then(res => build(res, false, id))
    : fetchMine(id).then(f => B.SceneLoader.ImportMeshAsync(null, '', f.data, scene, null, f.ext)).then(async res => {
        try { const made = G.autorig ? await G.autorig(res, res.meshes[0]) : null, b = build(res, true, id); b.made = !!made; return b; } catch (e) { res.meshes.forEach(m => m.dispose()); res.transformNodes.forEach(q => q.dispose()); res.animationGroups.forEach(g => g.dispose()); throw e; } }))
    .then(body => { BODIES.set(id, body); loading.delete(id); return body; }, e => { loading.delete(id); throw e; });
  loading.set(id, pr); return pr;
}
function activate(body) {
  for (const b of BODIES.values()) b.holder.setEnabled(b === body);
  Object.assign(A, { glb: true, face: body.face || null, bodyId: body.id, body: body.id === 'ikaw' ? 'ikaw' : 'mangos', glbBone: body.bone, glbHolder: body.holder, glbClips: body.clips,
    interact: body.interact, swing: body.swing, armInside: body.armInside, onView: body.onView, motion: body.motion, customFacing: body.facing });
  (A.procMeshes || []).forEach(m => m.setEnabled(false)); A.onView(A.view);
  changed.forEach(fn => { try { fn(body.id); } catch (e) { } });
}
// switch bodies while playing: the new one is loaded if needed (a second or two), then takes over where the old one stood
let asked = 0;                                                                                 // tapping on while one still loads: only the last one asked for takes over
G.setBody = (which, opts = {}) => {
  const me = ++asked, mine = b => { if (me === asked) activate(b); }; A.bodyFailed = null; A.bodyWanted = which;
  try { localStorage.setItem(BODY_KEY, which); } catch (e) { }
  if (!opts.quiet && window.AlmiraCloud) window.AlmiraCloud.push();
  return loadBody(which).then(mine, e => { console.warn('[ikaw] that avatar could not be used, Ikaw instead:', e && e.message); if (me !== asked) return null; A.bodyFailed = which; return loadBody('ikaw').then(mine); }).finally(() => { if (me === asked) A.bodyWanted = null; });
};
G.bodyChoice = choice; G.bodyOf = id => BODIES.get(id) || null; G.loadBody = loadBody;
G.bodyInfo = () => { const b = BODIES.get(A.bodyId); return Promise.resolve(b ? { id: b.id, kind: b.kind, how: b.how, limits: b.limits } : null); };   // what kind of body it is (tests, support)
// the first body. The hand-built one (avatar/ikaw.js) is never shown while a model downloads: Ikaw's own model is small and comes first, and
// a MANGOs avatar (often ten times bigger, and slow on a weak connection) takes over where Ikaw stands once it is ready. Only if no model at
// all can be opened does the hand-built body appear. G.bodyReady settles when the first body is in place (the title waits for it).
A.waitBody = true; (A.procMeshes || []).forEach(m => m.setEnabled(false));
const want = choice(), fallback = () => { A.waitBody = false; (A.procMeshes || []).forEach(m => m.setEnabled(true)); A.setView(A.view); console.warn('[ikaw] no model could be opened: the hand-built body'); };
const ikawFirst = loadBody('ikaw').then(b => { if (!asked && !A.bodyId) activate(b); return b; }, e => { console.warn('[ikaw] ikaw.glb could not be opened:', e && e.message); return null; });
const mine = want === 'ikaw' ? ikawFirst : loadBody(want).then(b => { if (!asked) activate(b); return b; }, e => { console.warn('[ikaw] your MANGOs avatar could not be used, Ikaw instead:', e && e.message); if (!asked) A.bodyFailed = want; return null; });
G.bodyReady = Promise.race([ikawFirst, mine.then(b => b || ikawFirst)]).then(b => b || mine).then(b => { A.waitBody = false; if (!b && !A.bodyId) fallback(); });

function build(res, custom, id) {
  const holder = new B.TransformNode('body_' + id, scene); holder.parent = A.root; holder.setEnabled(false);
  const top = res.meshes[0], turn = new B.TransformNode('turn_' + id, scene); turn.parent = holder; top.parent = turn;
  const live = () => A.bodyId === id;                                                       // only the body in use runs its per-frame work
  // custom models: what kind of body is it? Anything that is not a person is moved its own way (avatar/actions.js)
  const sk0 = custom ? G.skeletons.read(res, holder) : null, found = sk0 ? sk0.bones : {}; if (custom) console.log('[body] ' + id + ': ' + sk0.kind + ' (' + sk0.how + ')' + (sk0.kind === 'humanoid' && !sk0.has('UpperArm.L') ? ', no arms' : ''));
  if (custom && sk0.kind !== 'humanoid') return buildFree(res, id, holder, turn, top, sk0);
  res.animationGroups.forEach(g => g.stop());
  // one flat standard material per colour (matches the rest of the garden's lighting), shadows on
  const mats = {}, C_ = G.CONFIG.avatar;
  // per surface: skin with a soft sheen and a warm rim (light scattering through the edges of the face and arms), glossy black hair,
  // matte cotton for the dress, a little shine on the gold and the sandals
  const SUNNY = .86;                                                                           // the same as their face (avatar/face.js); G.softSun keeps the noon sun from burning it out
  const LOOK = {
    Skin:      { specular: new B.Color3(.085, .07, .06), power: 28, emissive: new B.Color3(.29, .188, .131), rim: [new B.Color3(1, 1, 1), .45, 2.2, .62] },
    Red:       { specular: new B.Color3(.38, .33, .3), power: 60, emissive: new B.Color3(.075, .05, .04), rim: [new B.Color3(1, 1, 1), .35, 3, .45] },
    Shoes:     { specular: new B.Color3(.3, .24, .22), power: 44, emissive: new B.Color3(.1, .045, .04) },
    LimeGreen: { specular: new B.Color3(.05, .045, .04), power: 14, emissive: new B.Color3(.235, .135, .115) },
    Gold:      { specular: new B.Color3(.3, .27, .2), power: 48, emissive: new B.Color3(.2, .19, .17) },
    Brown:     { specular: new B.Color3(.2, .17, .14), power: 32, emissive: new B.Color3(.04, .03, .025) },
  };
  if (custom) res.meshes.forEach(m => { if (!m.getTotalVertices || !m.getTotalVertices()) return; m.isPickable = false; m.receiveShadows = true; G.cast(m); m.alwaysSelectAsActiveMesh = true; });   // its own colours
  else res.meshes.forEach(m => { if (!m.material) return; const n = m.material.name === 'Red' && /Feet/.test(m.name + (m.parent ? m.parent.name : '')) ? 'Shoes' : m.material.name, L = LOOK[n] || { specular: new B.Color3(.06, .05, .05), power: 18, emissive: new B.Color3(.07, .055, .05) };
    const mt = mats[n] || (mats[n] = G.mat('ikaw_' + n, { diffuse: (COLOURS[n] || (m.material.albedoColor ? m.material.albedoColor.toGammaSpace() : lin('#888888'))).scale(SUNNY), specular: L.specular, power: L.power, emissive: L.emissive }));
    G.softSun(mt);
    if (L.rim && !mt.emissiveFresnelParameters) { const f = new B.FresnelParameters(); f.bias = L.rim[1]; f.power = L.rim[2]; f.leftColor = L.rim[0]; f.rightColor = L.rim[3] ? new B.Color3(L.rim[3], L.rim[3], L.rim[3]) : B.Color3.Black(); mt.emissiveFresnelParameters = f; }
    if (m.material.sideOrientation !== undefined && m.material.sideOrientation !== null) mt.sideOrientation = m.material.sideOrientation;   // glTF faces wind the other way: keep the loader's setting or Ikaw renders inside-out (lit from behind)
    m.material = mt; m.isPickable = false; m.receiveShadows = true; if (n !== 'Gold') G.cast(m); m.alwaysSelectAsActiveMesh = true; });
  // their own soft fill: a warm glow on their surfaces that follows the time of day (a real extra light would recompile every material in the garden)
  const emBase = Object.fromEntries(Object.entries(mats).map(([n, m]) => [n, m.emissiveColor.clone()]));
  const fillK = S => .55 + .9 * (1 - (S.night || 0));
  G.onTime.push(S => { const k = fillK(S); for (const n in mats) mats[n].emissiveColor.copyFrom(emBase[n]).scaleInPlace(k); });
  if (G.state) { const k = fillK(G.state); for (const n in mats) mats[n].emissiveColor.copyFrom(emBase[n]).scaleInPlace(k); }
  // size: bind-pose height -> their height, feet on the ground
  const nodesOf = n => custom ? found[n] : res.transformNodes.find(q => q.name === n);
  const updateAll = () => { top.computeWorldMatrix(true); res.transformNodes.forEach(q => q.computeWorldMatrix(true)); res.meshes.forEach(q => q.computeWorldMatrix(true)); };
  updateAll();
  // facing: Ikaw faces +z in the holder. A model built facing the other way (VRM 0.x does) is turned round. Which way a model faces is
  // read from where its toes point (a foot's child bone), whatever its bones are called; without toes, from its knees' bend.
  if (custom) { const inv = B.Matrix.Invert(holder.getWorldMatrix()), at = q => B.Vector3.TransformCoordinates(q.getAbsolutePosition(), inv);
    let fwd = 0;
    for (const sd of ['L', 'R']) { const foot = nodesOf('Foot.' + sd), toe = found['Toe.' + sd] || (foot && res.transformNodes.find(q => q.parent === foot)); if (toe) fwd += at(toe).z - at(foot).z; }
    if (!fwd) for (const sd of ['L', 'R']) { const th = nodesOf('UpperLeg.' + sd), kn = nodesOf('LowerLeg.' + sd), ft = nodesOf('Foot.' + sd); if (th && kn && ft) fwd += at(kn).z - (at(th).z + at(ft).z) / 2; }   // knees bend forward
    turn.metadata = { facing: fwd };
    if (fwd < 0) { turn.rotation.y = Math.PI; updateAll(); } }
  let lo = 1e9, hi = -1e9; res.meshes.forEach(m => { if (!m.getTotalVertices || !m.getTotalVertices()) return; if (custom && m.skeleton) { m.skeleton.prepare(true); m.refreshBoundingInfo({ applySkeleton: true }); } else m.refreshBoundingInfo(); const bb = m.getBoundingInfo().boundingBox; lo = Math.min(lo, bb.minimumWorld.y); hi = Math.max(hi, bb.maximumWorld.y); });
  if (!custom) hi = lo + CROWN * (A.root.scaling.y || 1);                                                               // their head is sculpted in the game: the body file ends at the shoulders
  // their face (avatar/face.js), or whatever face the player's own avatar came with
  const face = custom ? null : G.face.attach({ head: nodesOf('Head'), neck: nodesOf('Neck'), bindOf: G.motion.bindOf(res, top), side: Object.values(mats)[0] && Object.values(mats)[0].sideOrientation, neckMat: mats.Skin, look: { ...C_.face, skin: C_.skin, hair: C_.hair, lips: C_.lips } }), ownFace = custom ? G.face.borrow(res) : null;
  const headMeshes = (face ? face.parts : []).concat(res.meshes.filter(m => m.getTotalVertices && m.getTotalVertices() && m.getBoundingInfo().boundingBox.minimumWorld.y > lo + .78 * (hi - lo)));   // head + hair: hidden in first person
  const rs = A.root.scaling.y || 1, base = holder.getAbsolutePosition().y, s = HEIGHT / Math.max(.1, hi - lo); holder.scaling.setAll(s); holder.position.y = -(lo - base) / rs * s;
  const bone = {}; ['Hips', 'Abdomen', 'UpperLeg.L', 'UpperLeg.R', 'LowerLeg.L', 'LowerLeg.R', 'Foot.L', 'Foot.R', 'Torso', 'Chest', 'Neck', 'Head', 'Shoulder.L', 'Shoulder.R', 'UpperArm.L', 'UpperArm.R', 'LowerArm.L', 'LowerArm.R', 'Wrist.L', 'Wrist.R'].forEach(n => bone[n] = nodesOf(n));
  // what this skeleton can do (avatar/actions.js): measured from the pose the model rests in, before any clip moves it
  const made = !!(res.skeletons[0] && res.skeletons[0].name === 'autorig'), lim = G.actions.limits(bone, made ? (res.metadata && res.metadata.rig && res.metadata.rig.skirt ? 'skirt' : 'made') : 'human');
  const body = { id, holder, bone, face, facing: turn.metadata && turn.metadata.facing, kind: sk0 ? sk0.kind : 'humanoid', how: sk0 ? sk0.how : 'own', limits: lim.profile, lim };                                                     // for props (a bayong, the journal, a lamp) and poses layered on by story/ikaw-story.js
  if (custom && bone['Foot.L'] && bone['Foot.R']) { updateAll(); const g0 = A.root.getAbsolutePosition().y; body.soles = {}; for (const sd of ['L', 'R']) body.soles[sd] = clamp(bone['Foot.' + sd].getAbsolutePosition().y - g0, 0, .22); }   // heels, boots, paws
  // clips
  const clip = n => res.animationGroups.find(g => g.name === n);
  const G_ = { idle: clip('Idle_Neutral') || clip('Idle'), walk: clip('Walk'), run: clip('Run'), wave: clip('Wave'), interact: clip('Interact') };
  body.clips = G_;
  // clips made for this skeleton (avatar/motion.js); they take over from the model's own when they are ready (their own Wave stays: the library has none)
  const PLAYED = ['idle', 'walk', 'run', 'talk', 'jump', 'dance', 'kneel', 'interact'];
  if (!G.params.has('oldmotion')) G.motion.retarget({ res, top, node: nodesOf, own: !custom, clips: PLAYED, name: id }).then(made => {
    if (!made.walk) return;
    for (const k of PLAYED) if (made[k]) { if (G_[k]) { G_[k].stop(); G_[k].weight = 0; } G_[k] = made[k]; G_[k].start(true, 1); G_[k].weight = k === 'idle' ? 1 : 0; }
    if (G_.idle) lim.rebase(new Map(G_.idle.targetedAnimations.filter(ta => ta.animation.targetProperty === 'rotationQuaternion').map(ta => [ta.target, ta.animation.getKeys()[0].value])));   // the limits count from standing still (the idle's first frame, read from the clip)
    const vw = measure(G_.walk), vr = measure(G_.run); if (vw) vWalk = vw; if (vr) vRun = vr;
    for (const k of PLAYED) if (made[k]) { G_[k].start(true, 1); G_[k].weight = W[k] || 0; }
    body.motion = 'ual'; if (live()) A.motion = 'ual'; if (G.params.has('perf')) console.log('IKAW motion: ' + Object.keys(made).join(', ') + ' walk=' + vWalk.toFixed(2) + ' run=' + vRun.toFixed(2));
  }).catch(e => console.warn('[ikaw] motion library not loaded', e));
  body.interact = () => { const g = G_.interact; if (!g) return 0; g.goToFrame(g.from); const fps = g.targetedAnimations[0].animation.framePerSecond || 30; return A.interactT = (g.to - g.from) / fps; };   // play the model's own "Interact" clip once (reaching down to a flower)
  // measure how fast each locomotion clip moves the ground under the planted foot (m/s at their size), so playback can match their real speed
  const measure = g => { if (!g || !bone['Foot.L']) return 0; g.start(true, 1); g.pause(); const f0 = g.from, f1 = g.to, fps = g.targetedAnimations[0].animation.framePerSecond, N = 48; let dist = 0, time = 0, last = null;
    for (let i = 0; i <= N; i++) { g.goToFrame(f0 + (f1 - f0) * i / N); lim.apply(0); updateAll(); const inv = B.Matrix.Invert(holder.getWorldMatrix()), pl = B.Vector3.TransformCoordinates(bone['Foot.L'].getAbsolutePosition(), inv), pr = B.Vector3.TransformCoordinates(bone['Foot.R'].getAbsolutePosition(), inv), low = pl.y < pr.y ? 0 : 1, p = low ? pr : pl;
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
    lastWave = A.waveT || 0; const waving = lastWave > 0 && G_.wave ? 1 : 0;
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

  // arm guard: their body is an ellipse in their own frame (wider than deep) from the hips to the chest; if an elbow, the middle of a forearm or a
  // wrist ends up inside it (the clips, the walk swing or a story pose), the upper arm is turned out from the shoulder a step at a time until it clears
  const Zx = new V3(0, 0, 1), qg = new B.Quaternion(), CHAIN = ['Hips', 'Abdomen', 'Torso', 'Chest'], guardSign = {}, _p = new V3();
  const updLegs = () => ['Hips', 'UpperLeg.L', 'UpperLeg.R', 'LowerLeg.L', 'LowerLeg.R'].forEach(n => bone[n] && bone[n].computeWorldMatrix(true));
  const upd = names => names.forEach(n => bone[n] && bone[n].computeWorldMatrix(true));
  const turnOut = (b, ang) => { B.Quaternion.RotationAxisToRef(Zx, ang, qg); b.rotationQuaternion.multiplyInPlace(qg); };
  const armInside = body.armInside = s => { if (!bone['Chest'] || !bone['LowerArm.' + s] || !bone['Wrist.' + s]) return 0;                                                                       // how deep the arm is inside the body ellipse (0 = clear)
    const sc = A.root.scaling.x || 1, hip = bone['Hips'].getAbsolutePosition(), ch = bone['Chest'].getAbsolutePosition(), cy = Math.cos(A.yaw), sy = Math.sin(A.yaw), ax = .19 * sc, az = .13 * sc, r = .035 * sc;
    let worst = 0; const el = bone['LowerArm.' + s].getAbsolutePosition(), wr = bone['Wrist.' + s].getAbsolutePosition();
    for (const p of [el, V3.LerpToRef(el, wr, .5, _p).clone(), wr]) { if (p.y < hip.y - .3 * sc || p.y > ch.y + .12 * sc) continue;
      const dx = p.x - hip.x, dz = p.z - hip.z, lx = dx * cy - dz * sy, lz = dx * sy + dz * cy, e = Math.hypot(lx / (ax + r), lz / (az + r)); if (e < 1) worst = Math.max(worst, 1 - e); }
    return worst; };
  // A.swing(name, 'fwd' | 'out', ang): turn a bone in HER frame, whatever its own axes are. 'fwd' brings the hand forward / up in front
  // of them (about their right axis), 'out' moves it away from their side (about their forward axis). Which sign does that is measured once on
  // the real model by trying a small turn and watching where the wrist goes, so an arm can never be bent backward by mistake.
  const qs = new B.Quaternion(), _ax = new V3(), _inv = new B.Matrix(), swingSign = {};
  const armOf = n => n.endsWith('.L') ? 'L' : 'R', chainFrom = n => { const s2 = armOf(n), all = ['Shoulder.' + s2, 'UpperArm.' + s2, 'LowerArm.' + s2, 'Wrist.' + s2]; return all.slice(all.indexOf(n)); };
  const herFrame = p => { const hip = bone['Hips'].getAbsolutePosition(), cy = Math.cos(A.yaw), sy = Math.sin(A.yaw), dx = p.x - hip.x, dz = p.z - hip.z; return { lx: dx * cy - dz * sy, lz: dx * sy + dz * cy }; };
  function rawSwing(n, kind, ang) { const b = bone[n]; if (!b || !b.parent) return; if (!b.rotationQuaternion) b.rotationQuaternion = B.Quaternion.FromEulerVector(b.rotation);
    const cy = Math.cos(A.yaw), sy = Math.sin(A.yaw); if (kind === 'fwd') _ax.set(cy, 0, -sy); else _ax.set(sy, 0, cy);   // their right axis / their forward axis (world)
    b.parent.getWorldMatrix().invertToRef(_inv); V3.TransformNormalToRef(_ax, _inv, _ax); _ax.normalize();
    B.Quaternion.RotationAxisToRef(_ax, ang, qs); qs.multiplyToRef(b.rotationQuaternion, b.rotationQuaternion); }   // rotate in the parent's space
  const swing = body.swing = (n, kind, ang) => { if (!bone[n] || Math.abs(ang) < 1e-4) return; const key = n + kind, s2 = armOf(n), w = bone['Wrist.' + s2]; if (!w) return;
    if (!swingSign[key]) { upd(CHAIN); upd(chainFrom(n)); const f0 = herFrame(w.getAbsolutePosition()); rawSwing(n, kind, .2); upd(chainFrom(n)); const f1 = herFrame(w.getAbsolutePosition()); rawSwing(n, kind, -.2);
      swingSign[key] = kind === 'fwd' ? (f1.lz >= f0.lz ? 1 : -1) : ((Math.abs(f1.lx) >= Math.abs(f0.lx)) ? 1 : -1); }
    rawSwing(n, kind, swingSign[key] * ang); };
  // arm guard: the correction is a spring per arm, applied as an OUTWARD swing only (never backward); it rises quickly when the arm is
  // inside their body and lets go slowly once it is clear, so the arm eases out and back instead of stepping every frame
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
  const tr = body.turn = G.actions.turner(A); let waveK = 0, v0 = 0, yaw0 = 0; const push = PH.spring(0), sway = PH.spring(0);
  const K = { thigh: G.params.has('ikawflip') ? 1 : -1 };                                     // bend direction of the leg bones (dev switch to flip)
  const footOn = { L: new B.Matrix(), R: new B.Matrix() }, _shInv = new B.Matrix(), _ftW = new B.Matrix(), _ftL = new B.Matrix(), _ftS = new V3();   // a free foot, measured on its shin
  scene.onAfterAnimationsObservable.add(() => {
    if (!A.glb || !A.active || !live()) return;
    // first the limits on what the clips did; the poses below are the game's own. A foot that hangs off the root (Ikaw's file) is not carried by its shin:
    // when the limits turn a leg, the foot is put back where it was on that shin, or the skin between them stretches (the long leg seen when running)
    const freeFeet = ['L', 'R'].filter(sd => bone['Foot.' + sd] && bone['LowerLeg.' + sd] && bone['Foot.' + sd].parent !== bone['LowerLeg.' + sd]);
    for (const sd of freeFeet) { const sh = bone['LowerLeg.' + sd], ft = bone['Foot.' + sd]; sh.computeWorldMatrix(true); ft.computeWorldMatrix(true); sh.getWorldMatrix().invertToRef(_shInv); ft.getWorldMatrix().multiplyToRef(_shInv, footOn[sd]); }
    if (lim.apply(Math.max(W.wave, W.jump, W.interact, W.dance, W.kneel, (A.crouch || 0), A.seat ? 1 : 0)) && freeFeet.length) { updLegs();
      for (const sd of freeFeet) { const sh = bone['LowerLeg.' + sd], ft = bone['Foot.' + sd]; footOn[sd].multiplyToRef(sh.getWorldMatrix(), _ftW); ft.parent.computeWorldMatrix(true).invertToRef(_shInv); _ftW.multiplyToRef(_shInv, _ftL);
        if (!ft.rotationQuaternion) ft.rotationQuaternion = new B.Quaternion(); _ftL.decompose(_ftS, ft.rotationQuaternion, ft.position); ft.computeWorldMatrix(true); } }
    const ck = G.ease.inOutSine(clamp(A.crouch || 0, 0, 1)), sk = A.seat ? G.ease.inOutSine(clamp(A.sitK || 0, 0, 1)) : 0;
    const lounge = A.seat && A.seat.lounge, th = (lounge ? 1.75 : 1.5) * sk, kn = (lounge ? .22 : 1.5) * sk, ft = 0;   // in the duyan the legs lie out along the cloth
    if (!body.shins && bone['Foot.L']) { body.shins = { L: 0, R: 0 }; if (G.learnShins) G.learnShins(bone); }
    if (sk > .01 && G.carryFeet && body.shins) for (const sd of ['L', 'R']) body.shins[sd] = V3.Distance(bone['LowerLeg.' + sd].getAbsolutePosition(), bone['Foot.' + sd].getAbsolutePosition());
    // weight: setting off Ikaw leans into it, stopping Ikaw rocks back and settles, in a turn Ikaw leans to the inside; the chest breathes
    { const dt = Math.min(.1, scene.getEngine().getDeltaTime() / 1000) || .016, hv = A.speed || 0, dy = Math.atan2(Math.sin(A.yaw - yaw0), Math.cos(A.yaw - yaw0)) / dt; yaw0 = A.yaw; PH.stepSpring(push, clamp((hv - v0) / dt * .022, -.16, .16) + .012 * hv, 9, .5, dt); v0 = hv; PH.stepSpring(sway, clamp(-dy * hv * .018, -.14, .14), 7, .6, dt);
      const w = 1 - sk, br = Math.sin(G.clock * 1.7) * .012; tr(bone['Abdomen'], 'pitch', push.x * .5 * w); tr(bone['Chest'], 'pitch', push.x * .5 * w - br); tr(bone['Abdomen'], 'roll', sway.x * w); tr(bone['Head'], 'pitch', -push.x * .6 * w + br); tr(bone['Head'], 'roll', -sway.x * .6 * w); }
    if (ck > .01) { tr(bone['Abdomen'], 'pitch', .22 * ck); tr(bone['Chest'], 'pitch', .16 * ck); tr(bone['Head'], 'pitch', -.26 * ck); }        // going down: the back curls a little, the eyes stay up
    if (custom) { for (const sd of ['L', 'R']) { tr(bone['UpperLeg.' + sd], 'pitch', -th); tr(bone['LowerLeg.' + sd], 'pitch', kn); tr(bone['Foot.' + sd], 'pitch', -ft); }   // in the body's own frame: any rig's bone axes will do
      waveK = PH.damp(waveK, (A.waveT || 0) > 0 && !G_.wave ? 1 : 0, 8, Math.min(.1, scene.getEngine().getDeltaTime() / 1000));                      // no Wave clip: the right arm is raised and the forearm swings
      if (waveK > .01 && bone['UpperArm.R'] && bone['LowerArm.R'] && bone['Wrist.R']) { G.actions.point(A, bone['UpperArm.R'], bone['LowerArm.R'], .8, .15, .35, waveK); G.actions.point(A, bone['LowerArm.R'], bone['Wrist.R'], .15 + .45 * Math.sin(G.clock * 9), 1, .15, waveK); } }
    else for (const sd of ['L', 'R']) { bend('UpperLeg.' + sd, K.thigh * th); bend('LowerLeg.' + sd, -K.thigh * kn); bend('Foot.' + sd, K.thigh * ft); }
    if (sk > .01 && G.carryFeet) { updLegs(); G.carryFeet(bone, body.shins); }
    if (A.afterPose) A.afterPose(bone, bend, custom ? tr : null);                                                 // poses layered on top of the clips by other modules (reading the journal, looking at Lola)
    if (found['Wing.L']) { for (const n of ['Wing.L', 'Wing.R']) found[n].rotationQuaternion.set(0, 0, 0, 1); const f = Math.sin(G.clock * (3 + 9 * Math.max(A.gm || 0, A.grounded ? 0 : 1))) * (.12 + .3 * Math.max((A.gm || 0) * .5, A.grounded ? 0 : 1)); tr(found['Wing.L'], 'yaw', f); tr(found['Wing.R'], 'yaw', -f); }   // wings beat slowly at rest, fast in the air
    if (face || ownFace) { const q = A.faceQ || {}, dtF = Math.min(.1, scene.getEngine().getDeltaTime() / 1000); q.near = A.view === 'third'; if (face && G.headFollow) G.headFollow(body.hf || (body.hf = {}), q.near && !(A.crouch > .3) ? q.gaze : null, tr, bone, dtF, A.speed > 2 ? .4 : 1); if (face) face.step(dtF, q); else ownFace.step(dtF, q, A); }   // eyes, lids, lips (what to look at and say: story/ikaw-story.js, avatar/life.js)
    armGuard();                                                                               // last: no hand or forearm inside their body, whatever the clips and poses did
    // lower the body: crouch ~26 cm; seated, the hips come down onto the seat
    let drop = 0;                                                                              // crouching is done with the feet planted, at the end (footing)
    if (sk > 0) { const st = A.seat, gy = A.y, hipH = .93 * HEIGHT / 1.58; drop = (hipH - (st.y - gy) - .02) * sk; }   // first guess from the standing hip height
    holder._offY = holder._offY || 0;
    holder.position.y = (holder._baseY ?? (holder._baseY = holder.position.y)) - drop / (A.root.scaling.y || 1) + holder._offY;
    // a barrier under them: seated, the hip JOINT must stay a hand's width above the seat (what Ikaw sits on is below the joint),
    // so measure it and lift or lower the body until it does: Ikaw sits on the chair, never in it
    if (A.seat && sk > .3 && bone['Hips']) { holder.computeWorldMatrix(true); bone['Hips'].computeWorldMatrix(true); const want = A.seat.y + .1 * HEIGHT / 1.58, hy = bone['Hips'].getAbsolutePosition().y;
      holder._offY += (want - hy) / (A.root.scaling.y || 1) * .5 * sk; }
    else holder._offY *= .8;
    // seated: measure where their hips really are and slide the body so they sit in the middle of the seat, a little forward of the back
    // (the model's hips are not over its root, so without this Ikaw sits into the backrest or off the edge)
    const hb = holder._baseXZ || (holder._baseXZ = { x: holder.position.x, z: holder.position.z }); holder._off = holder._off || { x: 0, z: 0 };
    if (A.seat && sk > .3 && bone['Hips']) { const st = A.seat, fw = st.lounge ? 0 : .05, tx = st.x + Math.sin(st.yaw) * fw, tz = st.z + Math.cos(st.yaw) * fw;
      holder.computeWorldMatrix(true); bone['Hips'].computeWorldMatrix(true); const hp = bone['Hips'].getAbsolutePosition(), dx = tx - hp.x, dz = tz - hp.z, cy = Math.cos(A.yaw), sy = Math.sin(A.yaw), rs = A.root.scaling.x || 1;
      holder._off.x += (dx * cy - dz * sy) / rs * .5; holder._off.z += (dx * sy + dz * cy) / rs * .5; }
    else { holder._off.x *= .8; holder._off.z *= .8; }
    holder.position.x = hb.x + holder._off.x; holder.position.z = hb.z + holder._off.z;
    // feet on the ground they are over (avatar/life.js)
    if (G.footing) G.footing('you', bone, A.y, (x, z) => (G.walkH ? G.walkH(x, z, A.y) : G.hFn(x, z)), A.grounded && !A.seat && !(A.wade > .2) ? 1 : 0, Math.min(.1, scene.getEngine().getDeltaTime() / 1000), d => { holder.position.y += d / (A.root.scaling.y || 1); holder.computeWorldMatrix(true); }, ((made ? .2 : .34) * ck + .1 * clamp(A.land || 0, 0, 1)) * (1 - sk) * HEIGHT / 1.58, body.soles);   // a made skeleton goes down less: its knees were guessed
  });
  return body;
}

/* ---------- a creature, or a model without a skeleton ----------
   Sized to their height and stood on their spot. How it walks, jumps, sits and waves is in avatar/actions.js.
   Props and poses that need hands simply have none to use. */
function buildFree(res, id, holder, turn, top, sk) {
  const live = () => A.bodyId === id;
  res.animationGroups.forEach(g => g.stop());
  const meshes = res.meshes.filter(m => m.getTotalVertices && m.getTotalVertices());
  meshes.forEach(m => { m.isPickable = false; m.receiveShadows = true; G.cast(m); m.alwaysSelectAsActiveMesh = true; });
  const updateAll = () => { top.computeWorldMatrix(true); res.transformNodes.forEach(q => q.computeWorldMatrix(true)); res.meshes.forEach(q => q.computeWorldMatrix(true)); };
  updateAll(); let lo = 1e9, hi = -1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  meshes.forEach(m => { if (m.skeleton) m.skeleton.prepare(true); m.refreshBoundingInfo({ applySkeleton: !!m.skeleton }); const bb = m.getBoundingInfo().boundingBox; lo = Math.min(lo, bb.minimumWorld.y); hi = Math.max(hi, bb.maximumWorld.y);
    x0 = Math.min(x0, bb.minimumWorld.x); x1 = Math.max(x1, bb.maximumWorld.x); z0 = Math.min(z0, bb.minimumWorld.z); z1 = Math.max(z1, bb.maximumWorld.z); });
  const rs = A.root.scaling.y || 1, base = holder.getAbsolutePosition().y, size = Math.max(.1, hi - lo, .8 * Math.max(x1 - x0, z1 - z0)), s = HEIGHT / size;
  holder.scaling.setAll(s); holder.position.y = -(lo - base) / rs * s;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, inv = B.Matrix.Invert(holder.getWorldMatrix()), c = B.Vector3.TransformCoordinates(new V3(cx, 0, cz), inv);   // centred on their spot
  turn.position.x -= c.x; turn.position.z -= c.z;
  const mv = G.actions.freeBody({ A, live, res, sk, turn, s });
  G.systems.add('ikawBody_' + id, mv.step, { order: 7 }); scene.onAfterAnimationsObservable.add(mv.pose);
  const onView = v => meshes.forEach(q => q.setEnabled(v === 'third'));
  return { id, holder, bone: {}, clips: {}, facing: 0, motion: 'own', interact: () => 0, swing: () => { }, armInside: () => 0, onView, still: true, kind: sk.kind, how: sk.how, ownClips: mv.own };
}
})();
