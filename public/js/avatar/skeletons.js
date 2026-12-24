/* =====================================================================
   avatar/skeletons.js - what kind of body is this, and which bone is which?
   Any model a player brings (.glb, .gltf, .vrm) goes through G.skeletons.read(res) once, when it is loaded. It answers with a `kind`:
     humanoid  hips and two legs with knees were found (arms too, when it has them): gets the whole motion library (avatar/motion.js)
     creature  a skeleton that is not a person: four legs, a bird, a snake, a fish: gets steps, wing beats or a wave along its spine (avatar/actions.js)
     still     no skeleton, and not a figure on two legs either (those get one: avatar/autorig.js): floats, leans, hops (avatar/actions.js)
   How bones are found, first one that works:
     1. the file says so itself: VRM lists its humanoid bones (body.js names those '@Hips' and so on before loading)
     2. their names: Mixamo, Ready Player Me, VRoid, Unreal, Unity, Godot, Rigify, 3ds Max Biped, Character Creator, Daz, Quaternius ...
     3. their shape: names that say nothing ("bone_07") are read from where the joints sit: two chains to the ground are legs, and so on
   Our own bone names are the ones in Ikaw's model: Hips Abdomen Torso Chest Neck Head, and with .L / .R: Shoulder UpperArm LowerArm Wrist
   UpperLeg LowerLeg Foot (+ Toe).
   ===================================================================== */
(() => {
const { B } = G;
const SPINE = ['Abdomen', 'Torso', 'Chest'], ARM = ['Shoulder', 'UpperArm', 'LowerArm', 'Wrist'], LEG = ['UpperLeg', 'LowerLeg', 'Foot'];

/* ---------- a bone's name, taken apart: "mixamorig:LeftForeArm" -> side L, words "fore arm" ---------- */
const NOT_A_BONE = /twist|roll|\bik\b|pole|target|ctrl|control|nub|helper|dummy|socket|attach|weapon|prop|hair|skirt|cloth|breast|jaw|eye|brow|lip|tongue|teeth|finger|thumb|index|middle|ring|pinky|little|metacarp|carpal/;
function parse(raw) {
  let n = raw.replace(/^.*[:|]/, '').replace(/^(mixamorig\d*|bip0*\d*|cc_base|def|org|mch|j_bip|valvebiped|b|bn|bone|jnt|joint)[\s_.-]+/i, '').replace(/^(mixamorig\d*)/i, '').replace(/\.\d{3}$/, '');
  n = n.replace(/([a-z\d])([A-Z])/g, '$1 $2').replace(/([a-zA-Z])(\d)/g, '$1 $2').replace(/[_.\s-]+/g, ' ').trim().toLowerCase();
  let side = ''; const w = n.split(' ').filter(t => { if (/^(l|left)$/.test(t)) { side = 'L'; return false; } if (/^(r|right)$/.test(t)) { side = 'R'; return false; } return !/^(c|m|center|\d+|bone|jnt|joint|bip)$/.test(t); });
  let words = w.join(' '); if (!side) { const m = /^(left|right)(.+)$/.exec(words); if (m) { side = m[1] === 'left' ? 'L' : 'R'; words = m[2].trim(); } }
  return { side, words, key: words.replace(/ /g, '') };
}
const PART = [   // [ours, needs a side?, the name with spaces and side taken out]
  ['Hips', false, /^(hips?|pelvis|root ?hips?)$/], ['Neck', false, /^neck(lower)?$/], ['Head', false, /^head$/],
  ['Toe', true, /^(toe|toes|toebase|ball)$/], ['Foot', true, /^(foot|ankle)$/],
  ['LowerLeg', true, /^(calf|shin|knee|lowerleg|lowleg|legl(ower)?|legbend|shinbend|tibia)$/], ['UpperLeg', true, /^(thigh|upleg|upperleg|upleg|legupper|thighbend|femur|hip|hipjoint)$/],
  ['Shoulder', true, /^(shoulder|clavicle|collar|collarbone)$/], ['LowerArm', true, /^(forearm|lowerarm|lowarm|elbow|armlower|forearmbend|radius)$/],
  ['UpperArm', true, /^(upperarm|uparm|armupper|shldr|shldrbend|humerus)$/], ['Wrist', true, /^(hand|wrist|palm)$/],
];
function byNames(nodes) {
  const got = {}, spine = [], loose = {};
  for (const q of nodes) {
    if (q.name[0] === '@') { got[q.name.slice(1)] = q; continue; }                       // VRM's own list
    const p = parse(q.name); if (!p.key || NOT_A_BONE.test(p.words)) continue;
    if (!p.side && /^(spine|chest|upperchest|abdomen|waist|torso|stomach|lowerback|spinelower|spineupper)$/.test(p.key)) { spine.push(q); continue; }
    if (p.side && /^(arm|leg)$/.test(p.key)) { (loose[p.key + p.side] = loose[p.key + p.side] || []).push(q); continue; }       // "Arm" and "Leg" mean different bones in different rigs: decided below
    for (const [ours, sided, re] of PART) if (!!p.side === sided && re.test(p.key)) { const k = sided ? ours + '.' + p.side : ours; if (!got[k]) got[k] = q; break; }
  }
  for (const s of ['L', 'R']) {
    const arm = (loose['arm' + s] || []), leg = (loose['leg' + s] || []);
    if (arm[0] && !got['UpperArm.' + s]) got['UpperArm.' + s] = arm[0];                       // Mixamo: LeftArm, LeftForeArm
    if (arm[1] && !got['LowerArm.' + s]) got['LowerArm.' + s] = arm[1];
    if (leg[0]) { if (got['LowerLeg.' + s] && !got['UpperLeg.' + s]) got['UpperLeg.' + s] = leg[0]; else if (!got['LowerLeg.' + s]) got[(got['UpperLeg.' + s] ? 'LowerLeg.' : 'UpperLeg.') + s] = leg[0]; }   // Mixamo: LeftUpLeg, LeftLeg; others: leg, knee
    if (leg[1] && !got['LowerLeg.' + s]) got['LowerLeg.' + s] = leg[1];
    if (!got['UpperArm.' + s] && got['Shoulder.' + s] && got['LowerArm.' + s]) { got['UpperArm.' + s] = got['Shoulder.' + s]; delete got['Shoulder.' + s]; }   // shoulder, elbow, wrist: that "shoulder" is the upper arm
  }
  const free = SPINE.filter(k => !got[k]); if (spine.length && free.length) {                 // however many spine bones it has: the lowest, the middle, the top
    const d = q => { let i = 0; for (let x = q; x; x = x.parent) i++; return i; }; spine.sort((a, b) => d(a) - d(b));
    const pick = free.length >= spine.length ? spine : [spine[0], spine[Math.floor(spine.length / 2)], spine[spine.length - 1]].slice(0, free.length); if (free.length < 3 && spine.length > free.length) pick[pick.length - 1] = spine[spine.length - 1];
    const slot = pick.length === 1 ? ['Chest'] : pick.length === 2 ? ['Abdomen', 'Chest'] : SPINE; pick.forEach((q, i) => { const k = free.length === 3 ? slot[i] : free[i]; if (k && !Object.values(got).includes(q)) got[k] = q; });
  }
  return got;
}

/* ---------- by shape: where the joints sit at rest ---------- */
// J: [{ q, p (x right-left, y up 0..1 of the height, z), kids: [...] }]
function byShape(J) {
  const got = {}, at = new Map(J.map(j => [j.q, j])), leaves = J.filter(j => !j.kids.length), up = j => { const a = []; for (let x = j; x; x = at.get(x.q.parent)) a.push(x); return a; };   // leaf .. root
  const low = J.filter(j => j.p.y < .12), legs = [];
  for (const j of leaves.filter(l => l.p.y < .14)) { const chain = up(j).reverse(), i = chain.findIndex(c => c.p.y < .7 && c.kids.length === 1 && c.p.y > .25); if (i > 0) legs.push({ chain, top: chain[i], foot: chain.slice(i + 1).find(c => c.p.y < .14), x: j.p.x, z: j.p.z }); }
  const uniq = []; legs.forEach(l => { if (!uniq.some(u => u.top === l.top)) uniq.push(l); });
  if (uniq.length !== 2 || !low.length || uniq.some(l => !l.foot) || Math.sign(uniq[0].x) === Math.sign(uniq[1].x)) return got;
  let toe = uniq.reduce((s, l) => { const e = l.chain[l.chain.length - 1]; return s + (e !== l.foot ? e.p.z - l.foot.p.z : 0); }, 0);     // which way it faces: its toes, or the way its knees bend
  if (Math.abs(toe) < .01) toe = uniq.reduce((s, l) => { const k = l.chain[l.chain.indexOf(l.top) + 1]; return s + k.p.z - (l.top.p.z + l.foot.p.z) / 2; }, 0);
  const fwd = toe < 0 ? -1 : 1, sideOf = x => (x * fwd < 0 ? 'L' : 'R');                      // in the garden's space (left-handed) a figure facing +z has its left at -x
  for (const l of uniq) { const s = sideOf(l.x), a = l.chain.indexOf(l.top), b = l.chain.indexOf(l.foot), mid = (l.top.p.y + l.foot.p.y) / 2, knee = l.chain.slice(a + 1, b).sort((m, n) => Math.abs(m.p.y - mid) - Math.abs(n.p.y - mid))[0]; if (!knee) return {}; got['UpperLeg.' + s] = l.top.q; got['LowerLeg.' + s] = knee.q; got['Foot.' + s] = l.foot.q; }
  const c0 = new Set(uniq[0].chain); let hips = [...uniq[1].chain].reverse().find(c => c0.has(c)); if (!hips) return {};
  if (hips.p.y < uniq[0].top.p.y - .2) hips = hips.kids.find(c => Math.abs(c.p.x) < .04 && Math.abs(c.p.y - uniq[0].top.p.y) < .15) || hips; got.Hips = hips.q;   // the legs may hang off the root itself: then the hips are the bone beside them
  // up from the hips: the middle line to the head, the long side chains are the arms
  const top = leaves.filter(l => l.p.y > hips.p.y && Math.abs(l.p.x) < .08).sort((a, b) => b.p.y - a.p.y)[0], line = top ? up(top).reverse() : [], from = line.indexOf(hips);
  const arms = ['L', 'R'].map(s => [s, leaves.filter(l => l.p.y > hips.p.y - .1 && sideOf(l.p.x) === s && Math.abs(l.p.x) > .1).sort((a, b) => Math.abs(b.p.x) - Math.abs(a.p.x))[0]]);
  let chest = null; for (const [s, tip] of arms) { if (!tip) continue; const ch = up(tip).reverse(), k = ch.findIndex(c => !line.includes(c) && ch.indexOf(c) > ch.indexOf(hips)); if (k < 1) continue; chest = ch[k - 1]; const own = ch.slice(k), len = i => own[i + 1] ? B.Vector3.Distance(own[i].p, own[i + 1].p) : 0;
    let b = 0, bl = 0; for (let i = 0; i + 2 < own.length + 0; i++) { const L = len(i) + len(i + 1); if (L > bl) { bl = L; b = i; } }                                       // the two longest bones in a row: upper arm, forearm
    if (own[b + 2]) { got['UpperArm.' + s] = own[b].q; got['LowerArm.' + s] = own[b + 1].q; got['Wrist.' + s] = own[b + 2].q; if (b > 0) got['Shoulder.' + s] = own[b - 1].q; } }
  if (from >= 0) { const ci = chest ? line.indexOf(chest) : -1, sp = line.slice(from + 1, ci >= 0 ? ci + 1 : line.length - 2), rest = line.slice((ci >= 0 ? ci : from + sp.length) + 1);
    if (sp.length) { got.Chest = sp[sp.length - 1].q; if (sp.length > 1) got.Abdomen = sp[0].q; if (sp.length > 2) got.Torso = sp[Math.floor(sp.length / 2)].q; }
    if (rest.length > 1) { got.Neck = rest[0].q; got.Head = rest[1].q; } else if (rest[0]) got.Head = rest[0].q; }
  return got;
}

/* ---------- a creature: its legs (chains to the ground), wings (chains far out to the sides, off the ground), the line of its back ---------- */
function creature(J) {
  const at = new Map(J.map(j => [j.q, j])), leaves = J.filter(j => !j.kids.length), up = j => { const a = []; for (let x = j; x; x = at.get(x.q.parent)) a.push(x); return a; }, legs = [], wings = [];
  const shared = new Map(); leaves.forEach(l => up(l).forEach(c => shared.set(c, (shared.get(c) || 0) + 1)));
  for (const l of leaves) { const own = up(l).filter(c => shared.get(c) === shared.get(l)).reverse(); if (own.length < 2) continue; const topY = Math.max(...own.map(c => c.p.y));
    if (l.p.y < .38 && topY - l.p.y > .2 && Math.abs(l.p.x) > .02) { while (own.length > 2 && own[1].p.y > own[0].p.y - .05) own.shift(); if (!legs.some(g => g.bones[0] === own[0].q)) legs.push({ bones: own.map(c => c.q), x: own[0].p.x, z: own[0].p.z, end: own[own.length - 1] }); }   // from the hip or shoulder down (short bones at the top are left alone)
    else if (l.p.y > .3 && Math.abs(l.p.x) > .35 && Math.abs(l.p.x) > 2 * Math.abs(own[0].p.x)) wings.push({ bones: own.map(c => c.q), side: Math.sign(l.p.x) }); }
  // hooves and paws that hang off the root (IK rigs): each belongs to the leg that ends above it, and follows it (avatar/actions.js)
  for (const g of legs) { const inLeg = new Set(g.bones), f = J.filter(j => j.p.y < .16 && !inLeg.has(j.q) && !up(j).some(c => inLeg.has(c.q)) && Math.hypot(j.p.x - g.end.p.x, (j.p.z - g.end.p.z) * .4) < .12 && !(at.get(j.q.parent) && at.get(j.q.parent).p.y < .16 && at.get(j.q.parent).p.y > .001)).sort((a, b) => Math.abs(a.p.z - g.end.p.z) - Math.abs(b.p.z - g.end.p.z))[0]; if (f) g.foot = f.q; delete g.end; }
  const spine = leaves.map(l => up(l)).sort((a, b) => b.length - a.length)[0] || [];
  return { legs: legs.length > 1 && legs.length <= 8 ? legs : [], wings: wings.slice(0, 4), spine: spine.map(j => j.q).reverse() };
}

const NEED = ['Hips', 'UpperLeg.L', 'UpperLeg.R', 'LowerLeg.L', 'LowerLeg.R'];
/** read(res, holder): { kind, bones: { ours: node }, how, legs, wings, spine, has(name) } */
function read(res, holder) {
  const skin = new Set(); (res.skeletons || []).forEach(sk => sk.bones.forEach(b => { const n = b.getTransformNode && b.getTransformNode(); if (n) skin.add(n); }));
  const none = { kind: 'still', bones: {}, how: 'no skeleton', legs: [], wings: [], spine: [], has: () => false }; if (skin.size < 3) return none;
  const inv = B.Matrix.Invert(holder.getWorldMatrix()), pts = new Map(); let lo = 1e9, hi = -1e9;
  skin.forEach(q => { q.computeWorldMatrix(true); const p = B.Vector3.TransformCoordinates(q.getAbsolutePosition(), inv); pts.set(q, p); lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); });
  const H = Math.max(1e-4, hi - lo), J = [...pts].map(([q, p]) => ({ q, p: new B.Vector3(p.x / H, (p.y - lo) / H, p.z / H), kids: [] })), at = new Map(J.map(j => [j.q, j])); let cx = 0;
  J.forEach(j => { let x = j.q.parent; while (x && !at.has(x)) x = x.parent; if (x) at.get(x).kids.push(j); cx += j.p.x / J.length; }); J.forEach(j => { j.p.x -= cx; });
  const animal = [...skin].some(q => /\b(tail|wing|paw|hoof|fore ?leg|hind|front ?leg|back ?leg|fin|beak)\b/.test(parse(q.name).words));
  const ok = g => NEED.every(k => g[k]); let bones = byNames(res.transformNodes), how = 'names'; if (Object.keys(bones).length && res.transformNodes.some(q => q.name[0] === '@')) how = 'the file\'s own list (VRM)';
  if (!ok(bones) && !animal) { const s = byShape(J); if (ok(s)) { bones = s; how = 'shape'; } }
  else if (!animal && !(bones['UpperArm.L'] && bones['LowerArm.L'])) { const s = byShape(J), used = new Set(Object.values(bones)); for (const k in s) if (/Arm|Wrist|Shoulder/.test(k) && !bones[k] && !used.has(s[k])) { bones[k] = s[k]; how = 'names, arms by shape'; } }   // legs with names, arms without
  const kind = ok(bones) && !(animal && how === 'names' && !bones['UpperArm.L'] && creature(J).legs.length !== 2) ? 'humanoid' : 'creature', cr = kind === 'creature' ? creature(J) : { legs: [], wings: [], spine: [] };
  return { kind, how: kind === 'humanoid' ? how : cr.legs.length ? cr.legs.length + ' legs' : cr.wings.length ? 'wings' : 'a long back', bones: kind === 'humanoid' ? bones : {}, ...cr, has: k => !!bones[k] };
}
G.skeletons = { read, parse, byNames, byShape, SPINE, ARM, LEG, NEED };
})();
