/* Test avatars with other people's skeletons, made on the fly from our own CC0 models: the same body with its bones named the way other
   tools name them, or not named at all, plus animals with their clips taken away and a statue. Served as /__rigs/<name>.glb (browser.mjs). */
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
function glb(file) { const b = fs.readFileSync(path.join(ROOT, 'public/assets', file)), n = b.readUInt32LE(12); return { js: JSON.parse(b.subarray(20, 20 + n).toString()), rest: b.subarray(20 + n) }; }
function pack({ js, rest }) { let t = Buffer.from(JSON.stringify(js)); t = Buffer.concat([t, Buffer.alloc((4 - t.length % 4) % 4, 32)]); const h = Buffer.alloc(20); h.write('glTF', 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(20 + t.length + rest.length, 8); h.writeUInt32LE(t.length, 12); h.write('JSON', 16); return Buffer.concat([h, t, rest]); }
const sided = f => n => { const m = /^(\w+)\.([LR])$/.exec(n); return f(m ? m[1] : n, m ? m[2] : ''); };
const from = table => sided((n, s) => (table[n] === undefined ? n : typeof table[n] === 'function' ? table[n](s) : table[n]));
const NAMES = {
  mixamo: from({ Root: 'Armature', Hips: 'mixamorig:Hips', Abdomen: 'mixamorig:Spine', Torso: 'mixamorig:Spine1', Chest: 'mixamorig:Spine2', Neck: 'mixamorig:Neck', Head: 'mixamorig:Head', ...Object.fromEntries(Object.entries({ Shoulder: 'Shoulder', UpperArm: 'Arm', LowerArm: 'ForeArm', Hand: 'Hand', UpperLeg: 'UpLeg', LowerLeg: 'Leg', Foot: 'Foot' }).map(([a, b]) => [a, s => 'mixamorig:' + (s === 'L' ? 'Left' : 'Right') + b])) }),
  unreal: from({ Hips: 'pelvis', Abdomen: 'spine_01', Torso: 'spine_02', Chest: 'spine_03', Neck: 'neck_01', Head: 'head', ...Object.fromEntries(Object.entries({ Shoulder: 'clavicle', UpperArm: 'upperarm', LowerArm: 'lowerarm', Hand: 'hand', UpperLeg: 'thigh', LowerLeg: 'calf', Foot: 'foot' }).map(([a, b]) => [a, s => b + '_' + s.toLowerCase()])) }),
  biped: from({ Hips: 'Bip001 Pelvis', Abdomen: 'Bip001 Spine', Torso: 'Bip001 Spine1', Chest: 'Bip001 Spine2', Neck: 'Bip001 Neck', Head: 'Bip001 Head', ...Object.fromEntries(Object.entries({ Shoulder: 'Clavicle', UpperArm: 'UpperArm', LowerArm: 'Forearm', Hand: 'Hand', UpperLeg: 'Thigh', LowerLeg: 'Calf', Foot: 'Foot' }).map(([a, b]) => [a, s => 'Bip001 ' + s + ' ' + b])) }),
  charcreator: from({ Hips: 'CC_Base_Hip', Abdomen: 'CC_Base_Waist', Torso: 'CC_Base_Spine01', Chest: 'CC_Base_Spine02', Neck: 'CC_Base_NeckTwist01', Head: 'CC_Base_Head', ...Object.fromEntries(Object.entries({ Shoulder: 'Clavicle', UpperArm: 'Upperarm', LowerArm: 'Forearm', Hand: 'Hand', UpperLeg: 'Thigh', LowerLeg: 'Calf', Foot: 'Foot' }).map(([a, b]) => [a, s => 'CC_Base_' + s + '_' + b])) }),
  kneesandelbows: from({ Hips: 'root_hips', Abdomen: 'stomach', Chest: 'chest', ...Object.fromEntries(Object.entries({ Shoulder: 'collar', UpperArm: 'shoulder', LowerArm: 'elbow', Hand: 'wrist', UpperLeg: 'leg', LowerLeg: 'knee', Foot: 'ankle' }).map(([a, b]) => [a, s => (s === 'L' ? 'left_' : 'right_') + b])) }),
};
const person = rename => { const g = glb('people/iday.glb'); g.js.skins[0].joints.forEach((j, i) => { const n = g.js.nodes[j]; n.name = rename(n.name, i); }); return pack(g); };
const animal = (file, rename) => { const g = glb('animals/' + file); delete g.js.animations; if (rename) g.js.skins[0].joints.forEach((j, i) => { g.js.nodes[j].name = 'joint' + i; }); return pack(g); };
export const RIGS = {   // name -> [make, expected kind, note]
  ...Object.fromEntries(Object.entries(NAMES).map(([k, f]) => [k, [() => person(f), 'humanoid']])),
  nameless: [() => person((n, i) => 'bone_' + String(i).padStart(2, '0')), 'humanoid'],
  noarms: [() => person(n => (/Arm|Hand|Shoulder/.test(n) ? 'thing' + n.length + n.slice(-1) + n.charCodeAt(0) : n)), 'humanoid'],
  horse: [() => animal('kabayo.glb'), 'creature'],
  namelesscow: [() => animal('baka.glb', true), 'creature'],
  statue: [() => { const g = glb('people/iday.glb'); delete g.js.skins; g.js.nodes.forEach(n => { delete n.skin; }); g.js.meshes.forEach(m => m.primitives.forEach(p => { delete p.attributes.JOINTS_0; delete p.attributes.WEIGHTS_0; })); return pack(g); }, 'humanoid'],
};
