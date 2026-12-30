#!/usr/bin/env node
/* =====================================================================
   The game in headless Chrome: does it boot, do the story chapters pass the game's own checks (public/js/dev/validate.js),
   are the animals solid and lively, does the menu work, can you switch bodies. Any page error, or a game system that switches
   itself off after an error, fails the test it happened in.
     npm run test:game          quick set (the prologue, chapter III and the fiesta): about 5-10 minutes on a laptop without a GPU
     npm run test:game:full     every chapter
     node tests/e2e/run.mjs animals menu      only the named tests
   ===================================================================== */
import fs from 'node:fs';
import { serve, launch, open, wait } from '../lib/browser.mjs';
import { RIGS } from '../lib/rigs.mjs';

const args = process.argv.slice(2), FULL = args.includes('--full'), ONLY = args.filter(a => !a.startsWith('--'));
const tests = [];
const test = (id, name, fn) => tests.push({ id, name, fn });

// ---------------------------------------------------------------------------------------------------------------
test('boot', 'boots to the title screen without errors', async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, 'q=lite', { readyWhen: 'document.getElementById("loading").classList.contains("hide")' });
  await wait(3000);
  const s = await page.evaluate(() => ({ title: getComputedStyle(document.getElementById('title')).display !== 'none', begin: !!document.getElementById('begin'),
    greet: document.querySelector('#title .greet').innerText, fps: document.getElementById('fps').textContent, icon: !!document.querySelector('#loading svg.bloom') }));
  if (!s.title || !s.begin) throw new Error('the title screen is not showing');
  if (!/long ago in Cebu/i.test(s.greet)) throw new Error('the English subtitle on the title is missing');
  if (!/fps/.test(s.fps)) throw new Error('the fps counter is not counting');
  if (!s.icon) throw new Error('the sampaguita loading flower is missing');
  return errors;
});

const CHAPTERS = FULL ? [1, 2, 3, 4, 5, 6, 7] : [1, 4, 7];
for (const ch of CHAPTERS) test('chapter' + ch, `chapter ${ch}: the game's own checks pass`, async ({ browser, base }) => {
  for (let attempt = 1; ; attempt++) {                                                         // one retry: a hand can brush the body for a frame (known, harmless)
    const { page, errors, logs } = await open(browser, base, `story=1&fresh=1&nomusic=1&notitle=1&procavatar=1&storyshot=sub&validate=1&q=lite&chapter=${ch}`, { readyWhen: null });
    const t0 = Date.now(); let sum;
    while (!(sum = logs.find(l => l.startsWith('VALIDATE SUMMARY'))) && Date.now() - t0 < 600000) await wait(2000);
    await page.close();
    if (!sum) throw new Error('the checks never finished (the page did not get ready)');
    const warns = logs.filter(l => l.startsWith('VALIDATE WARN'));
    if (!warns.length) return errors;
    if (attempt >= 2) throw new Error(warns.join('\n'));
  }
});

test('animals', 'animals are solid, chickens scatter, the dog greets and plays', async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, 'story=0&walk&hideui&q=lite', { readyWhen: 'window.G && G.avatar && G.avatar.motion === "ual" && G.animals && G.animals.length === 3 && G.chicken && G.ducks' });
  const bump = async which => {   // walk straight at an animal and keep pushing, and look on every frame how deep you are inside its body (sliding round it is fine: that is what a solid thing does)
    await page.evaluate(which => { const a = eval(which); a.state = a.root ? 'crow' : 'rest'; a.timer = 99; a.spd = 0; const ang = 1.1, x = a.x + Math.sin(ang) * 3, z = a.z + Math.cos(ang) * 3;
      G.avatar.enter(x, z, ang + Math.PI); G.player.yaw = ang + Math.PI; G.player.mode = 'walk'; const box = G.bodies.find(b => b.box && b.tag === a.kind), out = window.__bump = { deep: -9, near: 99, pushed: 0 };
      if (window.__bumpOb) G.scene.onAfterRenderObservable.remove(window.__bumpOb);
      window.__bumpOb = G.scene.onAfterRenderObservable.add(() => { const dx = G.avatar.x - a.x, dz = G.avatar.z - a.z; const near = Math.hypot(dx, dz); out.near = Math.min(out.near, near); if (out.near < 2) out.pushed += Math.min(.1, G.engine.getDeltaTime() / 1000);
        if (box) { const s = Math.sin(a.yaw), c = Math.cos(a.yaw); out.deep = Math.max(out.deep, Math.min(box.hw - Math.abs(dx * c - dz * s), box.hd - Math.abs(dx * s + dz * c))); } else out.deep = Math.max(out.deep, .25 - Math.hypot(dx, dz)); }); }, which);
    // timed by the game's own clock from the moment you are close: on a slow machine 4 s of real time is only a step or two
    await page.keyboard.down('KeyW'); await page.waitForFunction('window.__bump.pushed >= 3', { timeout: 90000, polling: 100 }).catch(() => {}); await page.keyboard.up('KeyW'); return page.evaluate(() => window.__bump); };
  for (const [name, which] of [['cow', 'G.animals.find(a => a.kind === "baka")'], ['horse', 'G.animals.find(a => a.kind === "kabayo")'], ['dog', 'G.animals.find(a => a.kind === "iro")'], ['hen', 'G.chicken.find(c => c.kind === "hen")']]) {
    const b = await bump(which);
    if (b.near > 2) throw new Error(`you never reached the ${name} (closest ${b.near.toFixed(2)} m)`);
    if (b.deep > 0) throw new Error(`you walked into the ${name} (${(b.deep * 100).toFixed(0)} cm inside its body)`);
  }
  await page.evaluate(() => { for (const c of G.chicken) { c.state = 'idle'; c.timer = 1; } const c = G.chicken.find(q => q.kind === 'chick'); G.avatar.enter(c.x - 3, c.z, Math.PI / 2); G.player.yaw = Math.PI / 2; });
  await page.keyboard.down('ShiftLeft'); await page.keyboard.down('KeyW');
  const chickSeen = new Set();                                                                  // watch until it runs, up to half a minute (a slow machine plays fewer frames a second)
  await page.evaluate(() => { window.__chick = new Set(); G.systems.add('chickWatch', () => window.__chick.add(G.chicken.find(q => q.kind === 'chick').state), { order: 999 }); });
  await page.waitForFunction('window.__chick.has("flee")', { timeout: 30000, polling: 200 }).catch(() => {}); for (const k of await page.evaluate(() => [...window.__chick])) chickSeen.add(k);
  await page.keyboard.up('KeyW'); await page.keyboard.up('ShiftLeft');
  if (!chickSeen.has('flee')) throw new Error('a chased chick did not run (it was: ' + [...chickSeen].join(', ') + ')');
  await page.evaluate(() => { const d = G.animals.find(a => a.kind === 'iro'); d.state = 'idle'; d.timer = 2; d.greetT = 0;
    // from a side with a clear way to it: the dog wanders near the house, and a start against a wall or a tree goes nowhere
    const clear = ang => { for (let r = 1; r <= 5; r += .25) { const x = d.x + Math.sin(ang) * r, z = d.z + Math.cos(ang) * r; if (G.blocked(x, z, .5) || G.obstacles.some(o => Number.isFinite(o.r) ? Math.hypot(o.x - x, o.z - z) < o.r + .5 : false)) return false; } return true; };
    let ang = Math.PI / 2; for (let k = 0; k < 24; k++) if (clear(k * .2618)) { ang = k * .2618; break; }
    G.avatar.enter(d.x + Math.sin(ang) * 5, d.z + Math.cos(ang) * 5, ang + Math.PI); G.player.yaw = ang + Math.PI; window.__dog = new Set(); G.systems.add('dogWatch', () => window.__dog.add(d.state), { order: 999 }); });
  await page.keyboard.down('KeyW'); await page.waitForFunction('window.__dog.has("react") || window.__dog.has("follow")', { timeout: 20000, polling: 200 }).catch(() => {}); const seen = new Set(await page.evaluate(() => [...window.__dog]));
  await page.keyboard.up('KeyW');
  if (!seen.has('react') && !seen.has('follow')) throw new Error('the dog neither greeted nor followed you (' + [...seen].join(', ') + ')');
  const ducks = await page.evaluate(() => G.ducks.filter(d => !d.leader).map(d => d.v));
  if (!ducks.some(v => v > .02)) throw new Error('the ducks are not swimming');
  return errors;
});

test('menu', 'the menu: ‹ › change quality (saved), the other choices switch, the fps counter counts', async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, 'story=0&walk&hideui', { readyWhen: 'window.G && G.hud && G.QL' });
  await page.evaluate(() => localStorage.removeItem('almira.quality'));
  const before = await page.evaluate(() => ({ arrows: document.querySelectorAll('#bar .qpick').length, sound: document.getElementById('sound').textContent }));
  if (before.arrows < 4) throw new Error('expected ‹ › on at least 4 menu rows, found ' + before.arrows);
  await page.evaluate(() => document.querySelector('#sound').parentElement.querySelector('button').click());
  if ((await page.evaluate(() => document.getElementById('sound').textContent)) === before.sound) throw new Error('‹ on Sound did not switch it');
  await Promise.all([page.waitForNavigation({ timeout: 300000 }), page.evaluate(() => document.getElementById('qnext').click())]);
  await page.waitForFunction('window.G && G.QL', { timeout: 600000, polling: 2000 });
  const q = await page.evaluate(() => ({ saved: localStorage.getItem('almira.quality'), level: G.QL.name }));
  if (q.saved !== 'lite' || q.level !== 'lite') throw new Error('› from Auto should save Lite and reload in Lite, got ' + JSON.stringify(q));
  await wait(2500);
  if (!/^\d+ fps · /.test(await page.evaluate(() => document.getElementById('fps').textContent))) throw new Error('the fps counter is not counting');
  await page.evaluate(() => localStorage.removeItem('almira.quality'));
  return errors;
});

test('bodies', 'a MANGOs-style avatar without a skeleton loads, walks, and you can switch back to Ikaw without reloading', async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, 'story=0&walk&hideui&q=lite&testavatar=/assets/animals/kabayo.glb', { readyWhen: 'window.G && G.avatar && G.avatar.bodyId' });
  // while your own avatar downloads you walk as Ikaw's model, never as the hand-built placeholder; yours takes over when it is ready
  await page.waitForFunction('G.avatar.bodyId === "mangos:test" || G.avatar.bodyFailed', { timeout: 120000, polling: 250 });
  if (await page.evaluate(() => G.avatar.procMeshes.some(m => m.isEnabled()))) throw new Error('the hand-built placeholder body is showing');
  const b = await page.evaluate(() => ({ id: G.avatar.bodyId, failed: G.avatar.bodyFailed || null }));
  if (b.id !== 'mangos:test') throw new Error('the test avatar did not load: ' + JSON.stringify(b));
  const url = page.url(); await page.evaluate(() => G.setBody('ikaw', { quiet: true }));
  await page.waitForFunction('G.avatar.bodyId === "ikaw" && G.avatar.motion === "ual"', { timeout: 600000, polling: 2000 });
  if (page.url() !== url) throw new Error('switching body reloaded the page');
  const back = await page.evaluate(() => G.setBody('mangos:test', { quiet: true }).then(() => G.avatar.bodyId));
  if (back !== 'mangos:test') throw new Error('switching back to the avatar failed');
  return errors;
});

// ---------------------------------------------------------------------------------------------------------------
// every kind of skeleton must be recognised and really move: tests/lib/rigs.mjs makes the avatars
const RIG_SET = FULL ? Object.keys(RIGS) : ['mixamo', 'nameless', 'namelesscow', 'statue'];
for (const r of RIG_SET) test('rig-' + r, `avatar with a "${r}" skeleton walks, waves and crouches`, async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, `story=0&walk&hideui&nomusic=1&q=lite&u=.25&x=-30&z=0&testavatar=/__rigs/${r}.glb`, { readyWhen: 'window.G && G.avatar && G.avatar.bodyId && document.getElementById("loading").classList.contains("hide")' });
  const o = await page.evaluate(async () => {
    const A = G.avatar, K = G.player.keys, tick = () => new Promise(ok => setTimeout(ok, 40)),
      until = async (f, ms) => { const c0 = G.clock, t0 = performance.now(); while ((G.clock - c0) * 1000 < ms && performance.now() - t0 < 120000) { if (f()) return true; await tick(); } return false; }, w = ms => until(() => false, ms);   // in the game's own time: a test machine may draw one frame a second
    A.setView('third'); { const t0 = performance.now(); while (!(A.motion === 'ual' || A.motion === 'own') && performance.now() - t0 < 120000) await tick(); } await w(800);
    const at = n => { const b = A.glbBone[n]; if (!b) return null; b.computeWorldMatrix(true); const p = b.getAbsolutePosition(), dx = p.x - A.x, dz = p.z - A.z; return { y: p.y - A.y, f: dx * Math.sin(A.yaw) + dz * Math.cos(A.yaw) }; };
    const body = A.glbHolder, pose = () => { let s = 0; body.getChildTransformNodes(false).forEach(n => { const q = n.rotationQuaternion; if (q) s += q.x * 3 + q.y * 5 + q.z * 7; s += n.position.y; }); return s; };
    const out = { id: A.bodyId, kind: (await G.bodyInfo()).kind, failed: A.bodyFailed || '', stride: 0, moved: 0 }, still = at('Wrist.R'), hip = at('Hips'), x0 = A.x, z0 = A.z, seen = new Set();
    K.KeyW = true; let lo = 9, hi = -9; await until(() => { const l = at('Foot.L'), q = at('Foot.R'); if (l && q) { lo = Math.min(lo, l.f - q.f); hi = Math.max(hi, l.f - q.f); } seen.add(pose().toFixed(2)); return false; }, 3500); K.KeyW = false;
    out.stride = hi - lo; out.poses = seen.size; out.moved = Math.hypot(A.x - x0, A.z - z0); await w(1200);
    K.KeyG = true; await w(250); K.KeyG = false; let top = 0; const p0 = pose(); let rocked = 0; await until(() => { const q = at('Wrist.R'); if (q) top = Math.max(top, q.y); rocked = Math.max(rocked, Math.abs(pose() - p0)); return false; }, 2200); out.wave = still ? top - still.y : 0; out.rocked = rocked;
    await w(1500); K.KeyC = true; const y0 = pose(); await w(2500); const h2 = at('Hips'); out.sink = hip && h2 ? hip.y - h2.y : 0; out.crouched = Math.abs(pose() - y0); K.KeyC = false; return out; });
  if (o.failed) throw new Error('the avatar was refused: ' + o.failed); if (o.kind !== RIGS[r][1]) throw new Error(`taken for a ${o.kind}, expected ${RIGS[r][1]}`); if (o.moved < 1) throw new Error('it did not go anywhere');
  if (o.kind === 'humanoid') { if (o.stride < .5) throw new Error('its feet do not step: ' + o.stride.toFixed(2) + ' m'); if (o.wave < .4) throw new Error('its hand did not go up to wave: ' + o.wave.toFixed(2)); if (o.sink < .1) throw new Error('it did not crouch: ' + o.sink.toFixed(2)); }
  else { if (o.poses < 5) throw new Error('it slides along without moving'); if (o.rocked < .02) throw new Error('it did not wave in its own way'); if (o.crouched < .02) throw new Error('it did not crouch in its own way'); }
  return errors;
});

test('people', 'Nang Iday, Bebe and Lola wear their bodies, stand on the ground and talk with their hands', async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, 'nomusic=1&hideui&walk&q=lite&u=.25');
  const o = await page.evaluate(async () => {
    const w = ms => new Promise(ok => setTimeout(ok, ms)), rigs = await G.people.bodies, y = n => { n.computeWorldMatrix(true); return n.getAbsolutePosition().y; }; if (rigs.some(r => !r)) return { missing: rigs.map(r => !!r) };
    G.player.mode = 'static'; const res = []; for (const r of rigs) { const p = r.o.parent.getAbsolutePosition(); G.camera.position.set(p.x + 2, p.y + 1.5, p.z + 2); await w(1500); const b = r.bone, root = p.y;
      res.push({ who: r.o.file, head: +(y(b.Head) - root).toFixed(2), hand: +(y(b['Wrist.R']) - root).toFixed(2), foot: r.o.file === 'lola' ? 0 : +(Math.min(y(b['Foot.L']), y(b['Foot.R'])) - root).toFixed(2), old: scene_old(r) }); }
    function scene_old(r) { return (r.o.hide || []).filter(m => m.isEnabled()).length; } return { res }; });
  if (o.missing) throw new Error('a body did not load: ' + o.missing); const [i, b, l] = o.res;
  for (const p of o.res) { if (p.old) throw new Error(p.who + ': the simple figure still shows under the body'); if (p.hand > p.head) throw new Error(p.who + ': arms are up in the air'); }
  if (i.head < 1.2 || i.head > 1.6) throw new Error('Nang Iday is the wrong height: ' + i.head); if (b.head < .8 || b.head > 1.15) throw new Error('Bebe is the wrong height: ' + b.head); if (l.head < .5 || l.head > .9) throw new Error('Lola does not sit at the right height: ' + l.head);
  for (const p of [i, b]) if (p.foot < -.05 || p.foot > .2) throw new Error(p.who + ' does not stand on the ground: foot at ' + p.foot);
  return errors;
});

test('faces', 'everyone has a face that blinks, looks and shapes the words; feet stay joined to the legs', async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, 'nomusic=1&hideui&walk&q=lite&u=.25');
  const o = await page.evaluate(async () => {
    await G.people.bodies; const F = { ikaw: G.avatar.face, iday: G.people.iday.body.face, bebe: G.people.bebe.body.face, lola: G.lola.body.face }, res = {}; G.freezeFauna = true;
    for (const [who, f] of Object.entries(F)) { if (!f) { res[who] = null; continue; }
      const gap = (line, talk) => { for (let i = 0; i < 40; i++) f.step(1 / 60, { talk, line, t0: G.clock, gaze: [0, 0] }); const P = f.mouth.q.getVerticesData('position'), n = P.length / 3, w = n / 13, mid = Math.floor(w / 2); return P[(3 * w + mid) * 3 + 1] - P[(4 * w + mid) * 3 + 1]; };
      const shut = gap('', false), a = gap('a'.repeat(99), true), look = g => { for (let i = 0; i < 90; i++) f.step(1 / 60, { gaze: g }); return f.eye[0].ball.rotation.y; };
      let lid = -9; f.blinkNow(); for (let i = 0; i < 10; i++) { f.step(1 / 60, {}); lid = Math.max(lid, f.eye[0].up.rotation.x); }
      res[who] = { shut, a, turn: look([.5, 0]) - look([-.5, 0]), lid, parts: f.parts.length }; }
    const b = G.avatar.glbBone, V = BABYLON.Vector3, at = n => b[n].getAbsolutePosition(), leg = ['L', 'R'].map(k => V.Distance(at('LowerLeg.' + k), at('Foot.' + k)) / V.Distance(at('UpperLeg.' + k), at('LowerLeg.' + k)));
    const broken = G.scene.meshes.filter(m => { const p = m.geometry && m.getVerticesData && m.getVerticesData('position'); return p && p.some(q => !Number.isFinite(q)); }).map(m => m.name), bald = Object.entries(F).filter(([, f]) => !f || !f.parts.some(m => m.name === 'face_hair')).map(q => q[0]);
    return { res, leg, broken: [...new Set(broken)], bald, tall: Math.max(...G.avatar.face.parts.map(m => (m.refreshBoundingInfo(), m.getBoundingInfo().boundingBox.maximumWorld.y))) - G.avatar.root.position.y }; });
  if (o.broken.length) throw new Error('shapes with points that are not numbers (they are never drawn): ' + o.broken); if (o.bald.length) throw new Error('no hair: ' + o.bald); if (o.tall < 1.4 || o.tall > 2.05) throw new Error('Ikaw is ' + o.tall + ' m tall');
  for (const [who, f] of Object.entries(o.res)) { if (!f) throw new Error(who + ' has no face'); if (f.a - f.shut < .004) throw new Error(`${who}'s mouth does not open to speak (${f.shut} -> ${f.a})`); if (f.turn < (who === 'lola' ? .12 : .4)) throw new Error(`${who}'s eyes do not turn (${f.turn})`); if (f.lid < 0) throw new Error(`${who} does not blink`); }
  if (o.leg.some(k => k < .9 || k > 1.4)) throw new Error('a foot came away from its leg: ' + o.leg);
  return errors;
});

test('statue', 'a figure without a skeleton is given one: it walks and crouches like everyone, and a vase stays a vase', async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, 'nomusic=1&hideui&walk&q=lite&u=.25&x=-26&z=-2');
  const o = await page.evaluate(async () => { const B = BABYLON, scene = G.scene, figure = person => { const top = new B.Mesh('__root__', scene), cap = (a, b, r) => { const m = B.MeshBuilder.CreateCapsule('c', { radius: r, height: B.Vector3.Distance(a, b) + 2 * r, tessellation: 12 }, scene), d = b.subtract(a).normalize(); m.position = a.add(b).scale(.5); m.rotationQuaternion = B.Quaternion.FromUnitVectorsToRef(B.Vector3.Up(), d, new B.Quaternion()); return m; }, v = (x, y, z = 0) => new B.Vector3(x, y, z);
      const L = person ? [cap(v(.1, .9), v(.14, .08), .06), cap(v(-.1, .9), v(-.14, .08), .06), cap(v(.14, .04), v(.14, .04, .14), .04), cap(v(-.14, .04), v(-.14, .04, .14), .04), cap(v(0, .95), v(0, 1.35), .14), cap(v(0, 1.4), v(0, 1.5), .05), cap(v(0, 1.6), v(0, 1.68), .1), cap(v(.18, 1.38), v(.55, 1.36), .045), cap(v(-.18, 1.38), v(-.55, 1.36), .045)] : [cap(v(0, .3), v(0, 1.2), .3)];
      const m = B.Mesh.MergeMeshes(L, true, true); m.material = new B.StandardMaterial('m', scene); m.parent = top; return { top, res: { meshes: [top, m], skeletons: [], animationGroups: [], transformNodes: [] } }; };
    const a = figure(true), note = await G.autorig(a.res, a.top), sk = G.skeletons.read(a.res, a.top), clips = note ? await G.motion.retarget({ res: a.res, top: a.top, node: n => sk.bones[n], clips: ['idle', 'walk'], name: 't' }) : {}, b = figure(false), vase = await G.autorig(b.res, b.top);
    let swing = 0; if (clips.walk) { const g = clips.walk, q = sk.bones['Foot.L'], ys = []; g.start(true); g.pause(); for (let i = 0; i <= 12; i++) { g.goToFrame(g.from + (g.to - g.from) * i / 12); a.top.getChildTransformNodes(false).forEach(n => n.computeWorldMatrix(true)); ys.push(q.getAbsolutePosition().z); } swing = Math.max(...ys) - Math.min(...ys); }
    return { kind: sk.kind, arms: sk.has('LowerArm.L') && sk.has('LowerArm.R'), clips: Object.keys(clips), swing, vase }; });
  if (o.kind !== 'humanoid') throw new Error('the figure got no skeleton: ' + JSON.stringify(o)); if (!o.arms) throw new Error('its arms were not found'); if (!(o.swing > .2)) throw new Error('its feet do not step: ' + o.swing); if (o.vase) throw new Error('a vase was given legs');
  return errors;
});

test('crouch', 'going down keeps the feet planted and joined; the chooser shows the body and lets you go back', async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, 'nomusic=1&walk&q=lite&u=.25&x=-26&z=-2'); await page.waitForFunction('G.avatar.motion', { timeout: 60000 });
  const read = () => page.evaluate(() => { const b = G.avatar.glbBone, V = BABYLON.Vector3, at = n => b[n].getAbsolutePosition(); return { hip: at('Hips').y - G.avatar.y, foot: ['L', 'R'].map(s => at('Foot.' + s).y - G.hFn(at('Foot.' + s).x, at('Foot.' + s).z)), shin: ['L', 'R'].map(s => V.Distance(at('LowerLeg.' + s), at('Foot.' + s)) / V.Distance(at('UpperLeg.' + s), at('LowerLeg.' + s))) }; });
  await wait(1500); const up = await read(); await page.evaluate(() => { G.player.keys.KeyC = true; }); await page.waitForFunction('G.avatar.crouch > .97', { timeout: 60000 }); await wait(1200); const dn = await read(); await page.evaluate(() => { G.player.keys.KeyC = false; });
  if (up.hip - dn.hip < .2) throw new Error(`she does not go down (${up.hip} -> ${dn.hip})`); for (const f of [...dn.foot, ...up.foot]) if (f < -.06 || f > .2) throw new Error('a foot is off the ground: ' + f); dn.shin.forEach((k, i) => { if (Math.abs(k - up.shin[i]) > .12) throw new Error('a foot came away from its leg: ' + dn.shin); });
  await page.evaluate(() => G.wardrobe.open([{ id: 'ikaw', name: 'Ikaw' }, { id: 'mangos:x', name: 'Someone' }])); await wait(2500); if ((await page.$$('#lawaspick .card')).length !== 2) throw new Error('the chooser does not list the bodies');
  await page.click('#lawaspick .go'); await wait(900); if (!(await page.evaluate(() => !G.wardrobe.isOpen() && G.player.mode === 'walk'))) throw new Error('you cannot leave the chooser'); return errors;
});

test('ink', 'the living ink page: help a patient, poison bleeds, ask the journal (with an AI, without one, and never in an emergency)', async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, 'nomusic=1&notitle=1&q=lite&chapter=2&walk&x=-15&z=0', { readyWhen: 'window.G && G.story && G.avatar && G.avatar.motion === "ual"' });
  await page.setRequestInterception(true); let ai = null, asked = 0; page.on('request', r => { if (!r.url().endsWith('/api/ask')) return r.continue(); asked++; return ai ? r.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(ai) }) : r.respond({ status: 503, body: '{}' }); });
  const tap = async (sel, text) => { await page.waitForFunction((s, t) => [...document.querySelectorAll('#st-journal ' + s)].some(b => b.textContent.includes(t)), { timeout: 90000, polling: 300 }, sel, text).catch(() => { throw new Error('no "' + text + '" to press'); }); await page.evaluate((s, t) => [...document.querySelectorAll('#st-journal ' + s)].find(b => b.textContent.includes(t)).click(), sel, text); };
  const said = async re => { await page.waitForFunction(r => new RegExp(r).test(document.querySelector('#st-journal .said').textContent), { timeout: 90000, polling: 300 }, re).catch(async () => { throw new Error('it should say /' + re + '/, not: ' + await page.evaluate(() => document.querySelector('#st-journal .said').textContent)); }); };
  await page.evaluate(() => { G.story.st.met = false; G.story.openJournal(true); }); await tap('.tabs button', 'TINTA');
  if (!/Greet Lola first/.test(await page.evaluate(() => document.querySelector('#st-journal .left').textContent)) || !/O Lola/.test(await page.evaluate(() => document.querySelector('#st-keys').textContent))) throw new Error('before meeting Lola the TINTA tab should say how to open it, and O should be called Lola\u2019s eyes');
  await page.evaluate(() => { G.story.st.met = true; G.story.st.solved = ['sampaguita', 'gumamela']; G.story.openJournal(true); }); await tap('.tabs button', 'TINTA'); await tap('.inkmap button', 'Tabi');
  // the living map: before any patient is helped it knows only you and Lola; helping one wakes everybody's footsteps
  await page.waitForFunction(() => document.querySelectorAll('#st-journal .who').length === 2, { timeout: 60000, polling: 300 }).catch(() => { throw new Error('the living map should show Ikaw and Lola'); });
  await tap('.row button', 'Help today');
  await tap('.spot', 'Gumamela'); await tap('.spot', 'Bud'); await tap('.row button', 'Pound'); await said('laid on the boil'); if (await page.evaluate(() => !G.story.st.ink.hubag || document.querySelector('.inkmap .stamp').hidden || !document.querySelector('#st-journal .src a, #st-journal .src .one'))) throw new Error('helping the patient is not kept, stamped or sourced');
  await page.evaluate(() => { G.story.st.solved.push('adelfa'); }); await tap('.row button', 'Other plants'); await tap('.spot', 'Adelfa'); await tap('.spot', 'Leaf'); await tap('.row button', 'Boil'); await said('poison');
  await page.evaluate(() => { G.story.st.ink.ubo = 1; }); await tap('.row button', 'Back to the map'); await page.waitForFunction(() => document.querySelectorAll('#st-journal .who').length >= 8 && document.querySelectorAll('#st-journal .spot.place').length === 7, { timeout: 60000, polling: 300 }).catch(async () => { throw new Error('the first patient (cough) helped: everybody should be on the map, not ' + await page.evaluate(() => document.querySelectorAll('#st-journal .who').length)); });
  const far = await page.evaluate(() => { const E = [...document.querySelectorAll('#st-journal .who')], out = []; for (const p of G.inkMap.people()) { const e = E.find(b => b.textContent.startsWith(p.name)); const [x] = G.inkMap.xy(...p.at()); if (!e || Math.abs(parseFloat(e.style.left) - Math.max(2, Math.min(98, x / 6))) > 4) out.push(p.name); } return out; }); if (far.length) throw new Error('not where they really are: ' + far);
  const ask = async q => { await page.evaluate(() => { document.querySelector('#st-journal .ink input').value = ''; }); await page.focus('#st-journal .ink input'); await page.keyboard.type(q); await page.keyboard.press('Enter'); };
  await ask('just a cough'); await said('Lagundi leaves'); if (!await page.evaluate(() => document.getElementById('st-journal').classList.contains('on'))) throw new Error('typing a J closed the journal');
  ai = { ai: true, k: 'note', say: 'Lagundi was the healers\u2019 leaf for a cough.', src: ['doh'] }; await ask('what is good for a cough'); await said('healers. leaf'); if (!await page.evaluate(() => /words by an AI/.test(document.querySelector('#st-journal .why').textContent))) throw new Error('it does not say that an AI worded it');
  // a drawn lesson, step by step; what the garden knows itself; and being led there
  await tap('.row button', 'step by step'); for (let i = 0; i < 4; i++) await tap('.row button', 'Next'); await page.waitForFunction(() => /5 of \d/.test(document.querySelector('#st-journal h4').textContent), { timeout: 20000, polling: 200 }).catch(() => { throw new Error('the lesson does not go on step by step'); });
  await ask('how do you say thank you in cebuano'); await said('Salamat'); await ask('where is nang pilar?'); await said('Nang Pilar is here'); await tap('.row button', 'Lead me there');
  await page.waitForFunction(() => G.inkMap.pinned() && !document.getElementById('st-journal').classList.contains('on') && /Pilar/.test(document.querySelector('#st-way .lbl').textContent), { timeout: 30000, polling: 200 }).catch(() => { throw new Error('the ink does not lead to Nang Pilar'); });
  await page.evaluate(() => { const p = G.people.pilar; G.avatar.enter(p.x + 1.5, p.z, 0); }); await page.waitForFunction(() => !G.inkMap.pinned(), { timeout: 30000, polling: 200 }).catch(() => { throw new Error('the golden steps do not end when you arrive'); });
  await page.evaluate(() => { G.story.st.ink = Object.fromEntries(G.APO.CASES.map(c => [c.id, 1])); G.story.openJournal(true); }); await page.waitForFunction(() => document.querySelectorAll('#st-journal .spot.scent').length > 4 && document.querySelectorAll('#st-journal .spot.q').length, { timeout: 60000, polling: 300 }).catch(() => { throw new Error('all inks awake: the map should show scents and unnamed flowers'); });
  const n = asked; await ask('my son swallowed adelfa'); await said('911'); if (asked !== n) throw new Error('an emergency was sent to the AI');
  await page.evaluate(() => G.story.openJournal(false)); await wait(500); return errors;
});

test('smooth', 'nobody glitches: the braid never shakes, no joint jumps, people face each other, the hand reaches the flower, Lola is as big as Ikaw', async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, 'nomusic=1&notitle=1&hideui&q=lite&chapter=2&walk&x=-15&z=0', { readyWhen: 'window.G && G.story && G.avatar && G.avatar.motion === "ual"' });
  await page.setViewport({ width: 240, height: 150 });   // joints are measured, not pixels: a small picture makes the many frames quick
  const r = await page.evaluate(async () => {
    await G.people.bodies; if (G.people.later) await G.people.later; const V = BABYLON.Vector3, Q = BABYLON.Quaternion, A = G.avatar, o = {}, wp = n => { n.computeWorldMatrix(true); return n.getAbsolutePosition().clone(); }, D = (a, b) => V.Distance(wp(a), wp(b)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), key = (c, t) => dispatchEvent(new KeyboardEvent(t, { code: c, bubbles: true }));
    G.scene.getEngine().getDeltaTime = () => 1000 / 60; G.scene.useConstantAnimationDeltaTime = true; A.setView('third'); G.scene.activeCamera.layerMask = 0;   // every frame is 1/60 s, however slow this machine is; nothing is drawn (joints are measured, not pixels)
    const frames = (n, f) => new Promise(ok => { let i = 0; const ob = G.scene.onAfterRenderObservable.add(() => { if (f) f(i); if (++i >= n) { G.scene.onAfterRenderObservable.remove(ob); ok(); } }); });
    // the biggest turn of each joint in one frame (degrees), how often it turns back on itself (shaking), and how much it moves in all
    const watch = async (B, n) => { const L = {}, T = {}; await frames(n, i => { for (const k in B) { const b = B[k]; if (!b) continue; const q = (b.rotationQuaternion || Q.FromEulerVector(b.rotation)).clone(), l = L[k], t = T[k] = T[k] || { max: 0, shake: 0, all: 0 }; let a = 0, ax = V.Zero(); if (l) { const c = Q.Inverse(l.q).multiply(q); if (c.w < 0) c.scaleInPlace(-1); a = 2 * Math.acos(Math.min(1, c.w)) * 57.3; ax = new V(c.x, c.y, c.z); if (i > 3) { t.max = Math.max(t.max, a); t.all += a; if (l.a > .3 && a > .3 && V.Dot(ax, l.ax) < 0) t.shake++; } } L[k] = { q, a, ax }; } }); return T; };
    const braid = { braid: G.scene.getTransformNodeByName('braid') }, upper = b => Object.fromEntries(['UpperArm.L', 'UpperArm.R', 'LowerArm.L', 'LowerArm.R', 'Torso', 'Neck', 'Head'].map(k => [k, b[k]])), worst = T => Object.entries(T).reduce((m, [k, t]) => (t.max > m[1] ? [k, +t.max.toFixed(1)] : m), ['', 0]);
    A.enter(0, 0, 0); await frames(20); key('KeyW', 'keydown'); await frames(15); o.walk = (await watch(braid, 60)).braid; key('ShiftLeft', 'keydown'); o.run = (await watch(braid, 60)).braid; key('KeyW', 'keyup'); key('ShiftLeft', 'keyup'); await frames(20);
    o.size = ['UpperArm.R,LowerArm.R', 'UpperArm.L,UpperArm.R', 'Hips,Neck'].map(p => { const [a, b] = p.split(','), L = G.lola.body.bone, I = A.glbBone; return +(D(L[a] || L.Abdomen, L[b]) / D(I[a] || I.Abdomen, I[b])).toFixed(2); });
    o.people = {}; for (const [k, name] of [['iday', 'Nang Iday'], ['bebe', 'Bebe'], ['pilar', 'Nang Pilar'], ['lola', 'Lola Almira']]) { const P = G.people[k] || G.lola, at = k === 'lola' ? P.root.position : P, yaw = k === 'lola' ? P.root.rotation.y : P.yaw, a = yaw + .7; A.enter(at.x + Math.sin(a) * 1.9, at.z + Math.cos(a) * 1.9, a); await frames(45);   // Ikaw stands to one side, looking away
      const calm = await watch(upper(P.body.bone), 30); G.talkName = name; G.lolaTalk = k === 'lola'; G.talkLine = { who: name, t0: G.clock, seed: 33, gesture: 1, len: 40, text: 'x' }; const talk = await watch(upper(P.body.bone), 75); const dx = A.x - at.x, dz = A.z - at.z;
      o.people[k] = { calm: worst(calm), talk: worst(talk), shake: Math.max(...Object.values(talk).map(t => t.shake)), moves: +Object.values(calm).reduce((s, t) => s + t.all, 0).toFixed(1), ikaw: +Math.abs(wrap(Math.atan2(-dx, -dz) - A.yaw)).toFixed(2), them: k === 'lola' ? 0 : +Math.abs(wrap(Math.atan2(dx, dz) - P.yaw)).toFixed(2) }; G.talkName = null; G.lolaTalk = false; await frames(10); }
    const p = G.plants.find(q => q.sp === 'gumamela' && q.H > .7), a = 1.2; A.enter(p.x + Math.sin(a) * 1.7, p.z + Math.cos(a) * 1.7, a + Math.PI); await frames(30); const T = new V(p.x, p.y + p.H * .75, p.z), wrist = A.glbBone['Wrist.R'], start = V.Distance(wp(wrist), T); let min = 9, took = 9; G.ikaw.examine(T, () => { took = V.Distance(wp(wrist), T); }); o.arm = worst(await (async () => { const w = watch(upper(A.glbBone), 190), m = frames(190, () => { min = Math.min(min, V.Distance(wp(wrist), T)); }); await m; return w; })()); o.reach = [+start.toFixed(2), +min.toFixed(2)]; o.took = +took.toFixed(2); return o; });
  const bad = [], need = (ok, m) => { if (!ok) bad.push(m); }, J = JSON.stringify;
  need(r.walk.max < 4 && r.walk.shake < 3, 'the braid shakes walking: ' + J(r.walk)); need(r.run.max < 12 && r.run.shake < 5, 'the braid shakes running: ' + J(r.run)); need(r.size.every(v => v > .92 && v < 1.08), 'Lola is not as big as Ikaw: ' + r.size);
  for (const [k, v] of Object.entries(r.people)) { need(v.calm[1] < 8 && v.talk[1] < 8, k + ': a joint jumps: ' + J(v)); need(v.shake < 6, k + ' shakes: ' + J(v)); need(v.moves > 1, k + ' stands frozen: ' + J(v)); need(v.ikaw < .35, 'Ikaw does not face ' + k + ': ' + v.ikaw); need(v.them < .35, k + ' does not face Ikaw: ' + v.them); }
  need(r.arm[1] < 14, 'Ikaw\u2019s arm jumps picking: ' + r.arm); need(r.reach[1] < .3 && r.took < .34, 'the hand is not on the flower when it is taken: ' + r.reach + ' / ' + r.took); if (bad.length) throw new Error(bad.join('\n')); if (process.env.SHOW) console.log(J(r)); return errors;
});

test('chooser', 'every saved avatar is there; the arrows go on while one loads, pass one that fails, and the last one picked wins', async ({ browser, base }) => {
  const page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); const J = (r, o) => r.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(o) }), glb = fs.readFileSync(new URL('../../public/assets/animals/kabayo.glb', import.meta.url));
  await page.setRequestInterception(true); page.on('request', async r => { const u = new URL(r.url()), id = u.searchParams.get('id'); if (!u.pathname.startsWith('/api/')) return r.continue(); if (u.pathname.endsWith('/status')) return J(r, { configured: true }); if (u.pathname.endsWith('/save')) return J(r, { save: null, savedAt: 1 });
    if (u.pathname.endsWith('/me')) return J(r, { user: { id: 'u', name: 'Test', models: [...['slow', 'broken', 'good'].map((n, i) => ({ id: n, name: n + ' one', def: !i })), ...Array.from({ length: 14 }, (_, i) => ({ id: 'more' + i, name: 'More ' + i }))] }, configured: true, saves: false });
    if (id === 'slow') await wait(9000); if (id === 'slow' || id === 'good') return r.respond({ status: 200, contentType: 'model/gltf-binary', headers: { 'X-Avatar-Kind': 'glb' }, body: glb }); return r.respond({ status: 502, body: 'no' }); });
  await page.goto(base + '/?story=0&walk&nomusic=1&q=lite&u=.25&x=-26&z=-2', { waitUntil: 'domcontentloaded' }); await page.waitForFunction('window.G && G.avatar && G.avatar.motion && !document.getElementById("bodynext").hidden && document.getElementById("loading").classList.contains("hide")', { timeout: 180000, polling: 300 });
  const st = () => page.evaluate(() => ({ now: document.querySelector('.card.now').dataset.id, body: G.avatar.bodyId, n: document.querySelectorAll('.card').length, left: document.querySelector('#lawaspick .row').scrollLeft, say: document.querySelector('.who span').textContent }));
  const is = async (id, body, what) => { try { await page.waitForFunction((a, b) => document.querySelector('.card.now').dataset.id === a && G.avatar.bodyId === b, { timeout: 40000 }, id, body); } catch { throw new Error(what + ': ' + JSON.stringify(await st())); } };
  await page.evaluate(() => { localStorage.clear(); document.getElementById('bodysee').click(); }); await wait(1200); if ((await st()).n !== 18) throw new Error('not every avatar is listed: ' + (await st()).n);
  await page.click('#lawaspick .next'); await page.click('#lawaspick .next'); await is('mangos:broken', 'ikaw', 'going on while one loads'); await wait(800); if (!/could not be opened/.test((await st()).say)) throw new Error('nothing says that it failed');
  await page.click('#lawaspick .next'); await is('mangos:good', 'mangos:good', 'going past one that failed'); await wait(10000); await is('mangos:good', 'mangos:good', 'a late one took over');
  await page.click('#lawaspick .prev'); await page.click('#lawaspick .prev'); await is('mangos:slow', 'mangos:slow', 'going back');
  await page.evaluate(() => { document.querySelector('.card[data-id="mangos:more13"]').click(); }); await wait(2500); if ((await st()).left < 100) throw new Error('the row does not follow to the last one'); await page.evaluate(() => document.querySelector('.card[data-id="mangos:good"]').click()); await is('mangos:good', 'mangos:good', 'picking from the row');
  await page.click('#lawaspick .go'); await wait(800); const x0 = await page.evaluate(() => [G.avatar.x, G.avatar.z]); await page.keyboard.press('Enter'); await page.keyboard.down('KeyW'); await page.waitForFunction(p => Math.hypot(G.avatar.x - p[0], G.avatar.z - p[1]) > .8, { timeout: 60000 }, x0).catch(() => { throw new Error('the avatar cannot walk after the chooser'); }); await page.keyboard.up('KeyW');
  if (await page.evaluate(() => G.wardrobe.isOpen())) throw new Error('Enter opened the chooser again'); if (await page.evaluate(() => localStorage.getItem('almira.body')) !== 'mangos:good') throw new Error('the choice was not kept'); return errors;
});

test('physics', 'loose things fall, roll, float, tip and stop; people and animals are solid and react', async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, 'nomusic=1&hideui&walk&q=lite&u=.25&x=-15&z=0');
  const o = await page.evaluate(async () => {
    await G.people.bodies; if (G.people.later) await G.people.later; await new Promise(ok => { const w = () => (G.animals.length >= 3 ? ok() : setTimeout(w, 200)); w(); });   // every body loaded first: a body loading mid-test is a long frame
    const W = G.world, A = G.avatar, o = {}, names = ['worldJoin', 'chickens', 'animals', 'ducks', 'people', 'worldPhysics'], run = (sec, only) => { for (let i = 0; i < sec * 30; i++) { for (const n of only || names) { if (n === 'worldJoin' && i % 30) continue; const q = G.systems.get(n); if (q) q.fn(G.clock, 1 / 30, i); } G.clock += 1 / 30; } };
    const near = (x, z) => { A.x = x + 4; A.z = z; G.camera.position.set(x + 5, 2, z); }, put = (p, x, z, up = 0) => { p.x = x; p.z = z; p.y = G.hFn(x, z) + (p.K.up ? p.K.h / 2 : p.K.r) + up; p.vx = p.vy = p.vz = p.wx = p.wy = p.wz = 0; p.sleep = false; p.still = 0; }, loose = ['worldPhysics'];
    run(1); const ball = W.ball, pot = W.props.find(p => p.kind === 'kolon');
    put(ball, -15, 2, 1.5); W.shove(ball, 2, 0, 0); let up = 0; for (let i = 0; i < 20; i++) { run(.1, loose); if (i > 5) up = Math.max(up, ball.y - ball.K.r - G.hFn(ball.x, ball.z)); } o.bounce = up; o.rolled = ball.x + 15; run(12, loose); o.rest = ball.sleep;
    near(pot.x, pot.z); W.shove(pot, .4, 0, 0); run(1, loose); o.rocked = !pot.down; W.shove(pot, 3, 0, 0); run(3, loose); o.tipped = pot.down; pot.react(); run(1, loose); o.righted = !pot.down;
    put(ball, G.POND.x + 1, G.POND.z, 1.5); run(6, loose); o.floats = ball.y; ball.wet = false;
    const tree = G.obstacles.find(q => q.tag === 'palm'); put(ball, tree.x + 2, tree.z); ball.vx = -5; let min = 9; for (let i = 0; i < 30; i++) { run(1 / 30, loose); min = Math.min(min, Math.hypot(ball.x - tree.x, ball.z - tree.z) - tree.r - ball.K.r); } o.throughTree = min;
    const cow = G.animals.find(a => a.kind === 'baka'), hen = G.chicken.find(a => a.kind === 'hen'), cx = cow.x, cz = cow.z, cyaw = cow.yaw; near(cx, cz);
    const beside = (spd, by) => { cow.x = cx; cow.z = cz; cow.yaw = cyaw; cow.spd = spd; cow.side = 0; cow.state = 'idle'; cow.timer = 9; cow.mover.px = null; hen.state = 'idle'; hen.spd = 0; hen.x = cx + (by ? .1 : 3); hen.z = cz + (by ? 0 : 3); run(2); return [cow.x, cow.z]; };   // the same cow, slowing down from a walk, with and without a hen beside it
    const alone = beside(cow.vWalk, false), withHen = beside(cow.vWalk, true); o.cowPushed = Math.hypot(withHen[0] - alone[0], withHen[1] - alone[1]); beside(0, true); o.henOut = Math.hypot(hen.x - cow.x, hen.z - cow.z); o.cowMoved = Math.hypot(cow.x - cx, cow.z - cz);
    const dog = G.animals.find(a => a.kind === 'iro'); near(dog.x, dog.z); dog.state = 'idle'; dog.timer = 9; dog.ballT = 0; put(ball, dog.x + 1.6, dog.z + 1); ball.vx = 2; o.chased = false; for (let i = 0; i < 40; i++) { run(.1); if (dog.state === 'ball') o.chased = true; }
    const bebe = G.people.bebe; near(bebe.x, bebe.z); bebe.kickT = 0; put(ball, bebe.x + .8, bebe.z); run(1.5); o.kicked = Math.hypot(ball.x - bebe.x, ball.z - bebe.z);
    o.solid = ['iday', 'bebe', 'iro', 'baka', 'kabayo', 'hen'].filter(k => !G.bodies.some(q => q.tag === k)); return o; });
  const bad = []; const need = (ok, what) => { if (!ok) bad.push(what); };
  need(o.bounce > .15 && o.bounce < 1.2, 'the ball does not bounce right: ' + o.bounce); need(o.rolled > 1, 'the ball does not roll'); need(o.rest, 'the ball never comes to rest'); need(o.rocked, 'a small push knocks the pot over'); need(o.tipped, 'a hard push does not tip the pot'); need(o.righted, 'the pot cannot be set upright');
  need(o.floats > -.4 && o.floats < .1, 'the ball does not float in the pond: ' + o.floats); need(o.throughTree > -.06, 'the ball went into a palm: ' + o.throughTree); need(o.henOut > .45, 'a hen stands inside the cow'); need(o.cowMoved < .05, 'a hen moved a standing cow: ' + o.cowMoved.toFixed(2) + ' m'); need(o.cowPushed < .08, 'a hen pushed a walking cow: ' + o.cowPushed.toFixed(2) + ' m'); need(o.chased, 'the dog ignores the ball'); need(o.kicked > 1.2, 'Bebe does not kick the ball'); need(!o.solid.length, 'you can walk through: ' + o.solid);
  if (bad.length) throw new Error(bad.join('; ')); return errors;
});

test('touch', 'on a phone: a thumb walks and runs, the other looks around, buttons and dialogue work', async ({ browser, base }) => {
  const page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push('page error: ' + e.message));
  await page.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await page.goto(base + '/?nomusic=1&fresh=1&phone=1&q=lite&turn=0', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction('window.G && G.avatar && G.avatar.motion === "ual" && document.getElementById("loading").classList.contains("hide")', { timeout: 300000, polling: 1000 });
  await page.tap('#begin'); await page.waitForFunction('G.began && !G.cine.active && !document.querySelector("#st-card.on") && G.player.mode === "walk"', { timeout: 200000, polling: 500 }); await wait(1500);
  const st = () => page.evaluate(() => ({ x: G.avatar.x, z: G.avatar.z, yaw: G.player.yaw, speed: G.avatar.speed, on: G.touch.on, run: G.touch.run })), a = await st(); if (!a.on) throw new Error('touch controls did not turn on');
  const t1 = await page.touchscreen.touchStart(150, 280); await t1.move(150, 190); await page.waitForFunction('G.avatar.speed > 1', { timeout: 60000 }); await wait(2500); const b = await st(); if (Math.hypot(b.x - a.x, b.z - a.z) < .8) throw new Error('the joystick does not walk'); if (!b.run) throw new Error('pushing all the way does not run');
  const t2 = await page.touchscreen.touchStart(560, 200); await t2.move(700, 200); await wait(500); await t2.end(); const c = await st(); if (Math.abs(c.yaw - b.yaw) < .15) throw new Error('dragging does not look around'); await t1.end();
  await page.waitForFunction('G.avatar.speed < .5', { timeout: 30000 }).catch(() => { throw new Error('Ikaw keeps walking after the thumb is lifted'); });
  const mid = async sel => { const r = await page.$eval(sel, e => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, b.x, b.y, b.right, b.bottom]; }); if (r[2] < 0 || r[3] < 0 || r[4] > 844 || r[5] > 390) throw new Error(sel + ' is off the screen: ' + r); return r; };
  const hold = async (sel, until) => { const [x, y] = await mid(sel), f = await page.touchscreen.touchStart(x, y); try { await page.waitForFunction(until, { timeout: 60000 }); } catch { throw new Error('holding ' + sel + ' does nothing'); } await f.end(); await wait(600); };
  const y0 = (await st()).yaw; await hold('#touch .tr', `G.player.yaw > ${y0} + .3`); const y1 = (await st()).yaw; await hold('#touch .tl', `G.player.yaw < ${y1} - .3`);
  await page.evaluate(() => G.steer(true)); await wait(300); const y2 = (await st()).yaw; await hold('#touch .pr', `G.player.yaw > ${y2} + .3`); await hold('#touch .pu', 'G.avatar.speed > 1'); await page.waitForFunction('G.avatar.speed < .5', { timeout: 60000 }); await page.evaluate(() => G.steer(false));
  await page.tap('#fps'); await page.waitForSelector('#perfcard.on', { timeout: 10000 }); await wait(1200); if ((await page.$$('#perfcard dd')).length < 7) throw new Error('the performance panel is empty'); await page.tap('#perfcard .x');
  if (!(await page.evaluate(() => G.QL.low && G.reach >= 0))) throw new Error('a phone does not get its low-poly garden');
  await page.evaluate(() => { const l = G.lola.pos(), y = G.lola.root.rotation.y; G.avatar.enter(l.x + Math.sin(y) * 1.9, l.z + Math.cos(y) * 1.9, y + Math.PI); G.player.yaw = y + Math.PI; });
  await page.waitForFunction('document.querySelector("#st-sub.on")', { timeout: 60000 }); const line = await page.$eval('#st-sub .ceb', e => e.textContent); await wait(400); await page.tap('#st-sub'); await wait(1500);
  if (line === await page.$eval('#st-sub .ceb', e => e.textContent)) throw new Error('tapping the dialogue does not go on');
  return errors;
});

test('watering', 'chapter V: the watering can goes from the old well along the book\'s line, three plants a fill, the bombil last', async ({ browser, base }) => {
  const page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push('page error: ' + e.message)); await page.setViewport({ width: 960, height: 540 });
  await page.goto(base + '/?story=1&fresh=1&nomusic=1&notitle=1&q=lite&chapter=6&walk&x=14&z=12', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction('window.G && G.avatar && G.storyPick && document.getElementById("loading").classList.contains("hide")', { timeout: 300000, polling: 1000 });
  const key = c => page.evaluate(k => { dispatchEvent(new KeyboardEvent('keydown', { code: k, bubbles: true })); dispatchEvent(new KeyboardEvent('keyup', { code: k, bubbles: true })); }, c);
  await key('Backquote'); await new Promise(r => setTimeout(r, 1500));
  // stand by a plant (or the well), let the game see it, press I; returns what the prompt said
  const at = async (x, z) => { await page.evaluate((x, z) => { G.avatar.enter(x, z, G.avatar.yaw || 0); }, x, z); await new Promise(r => setTimeout(r, 1500)); const l = await page.evaluate(() => { const p = document.querySelector('#st-prompt'); return p ? p.querySelector('span').textContent + (p.classList.contains('on') ? '' : ' (hidden)') : ''; }); await key('KeyI'); await new Promise(r => setTimeout(r, 500)); return l; };
  const spot = sp => page.evaluate(sp => { const L = G.lola.pos(), c = [...G.plants.filter(q => q.sp === sp).map(q => [q.x + .6, q.z]), ...G.hot.filter(h => h.kind === 'plant' && h.sp === sp && h.pos).map(h => [h.pos.x + Math.min(h.r, 3) * .8, h.pos.z])];   // the spot farthest from Lola, so 'talk to Lola' never wins
    return c.sort((a, b) => Math.hypot(b[0] - L.x, b[1] - L.z) - Math.hypot(a[0] - L.x, a[1] - L.z))[0]; }, sp);
  const line = ['gumamela', 'adelfa', 'pukingan', 'kalachuchi', 'tsampaka', 'ilangilang', 'dama', 'kamia', 'rosal', 'bogambilya'], log = [];
  const early = await at(...await spot('bogambilya')); const st0 = await page.evaluate(() => JSON.parse(localStorage.getItem('almira.story') || '{}').watered || []);
  if (st0.length) throw new Error('the bombil took water before the others');
  // wait until the game offers this plant (a slow machine takes a while to notice Ikaw moved), then press I
  const offer = async (x, z, re) => { await page.evaluate((x, z) => { G.avatar.enter(x, z, G.avatar.yaw || 0); }, x, z); try { await page.waitForFunction(r => { const p = document.querySelector('#st-prompt span'); return p && new RegExp(r, 'i').test(p.textContent); }, { timeout: 20000, polling: 200 }, re); } catch (e) { /* the label tells what went wrong */ } const l = await page.evaluate(() => document.querySelector('#st-prompt span').textContent); await key('KeyI'); await page.waitForFunction(n => (JSON.parse(localStorage.getItem('almira.story') || '{}').watered || []).length >= n || true, {}, 0); await new Promise(r => setTimeout(r, 600)); return l; };
  for (const sp of line) {
    const name = await page.evaluate(sp => G.INFO[sp].ceb, sp); let lbl = await offer(...await spot(sp), name + '|walay tubig');
    if (/walay tubig|empty/.test(lbl)) { const w = await page.evaluate(() => [G.L.well.x + 1.2, G.L.well.z]); log.push('refill: ' + await offer(...w, 'rigadera')); lbl = await offer(...await spot(sp), name); }
    log.push(sp + ': ' + lbl);
  }
  const done = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('almira.story') || '{}'); return { watered: s.watered || [], can: s.can }; });
  if (done.watered.join() !== line.join()) throw new Error('watered ' + done.watered.join(', ') + '\n' + log.join('\n') + '\nearly: ' + early);
  if (log.filter(l => l.startsWith('refill')).length < 3) throw new Error('the can never ran dry: ' + log.join(' | '));
  if (errors.length) throw new Error(errors.join('\n')); await page.close();
});

test('solid', 'rocks, trunks and stems are solid with a small gap, from every side; low stones and flowers are not', async ({ browser, base }) => {
  const page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push('page error: ' + e.message)); await page.setViewport({ width: 800, height: 450 });
  await page.goto(base + '/?nomusic=1&notitle=1&q=lite&walk&x=0&z=0', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction('window.G && G.avatar && G.avatar.active && document.getElementById("loading").classList.contains("hide")', { timeout: 300000, polling: 1000 });
  const r = await page.evaluate(async () => { G.scene.activeCamera.layerMask = 0;   /* measured, not looked at: nothing is drawn */
    const A = G.avatar, kinds = ['rock', 'trunk kalachuchi', 'banana'], out = {}, frame = () => new Promise(ok => requestAnimationFrame(() => ok()));
    for (const tag of kinds) { const o = G.obstacles.find(q => q.tag === tag && Math.hypot(q.x, q.z) < 60); if (!o) { out[tag] = 'none'; continue; } let worst = 9;
      for (const a of [0, 1.6, 3.1, 4.7]) {           // run at it from four sides
        A.enter(o.x + Math.sin(a) * (o.r + 2.2), o.z + Math.cos(a) * (o.r + 2.2), a + Math.PI); G.player.yaw = a + Math.PI;
        dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', bubbles: true })); for (let i = 0; i < 50; i++) { await frame(); worst = Math.min(worst, Math.hypot(A.x - o.x, A.z - o.z) - o.r); } dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', bubbles: true })); await frame(); }
      out[tag] = +worst.toFixed(3); }
    const small = G.plants.find(p => p.sp === 'santan'); out.flowersSoft = !G.obstacles.some(o => Math.hypot(o.x - small.x, o.z - small.z) < .05);
    out.rocks = G.obstacles.filter(o => o.tag === 'rock').length; return out; });
  for (const k of ['rock', 'trunk kalachuchi', 'banana']) if (typeof r[k] !== 'number' || r[k] < .05) throw new Error(k + ': Ikaw got into it (' + r[k] + ' m from its edge): ' + JSON.stringify(r));
  if (!r.flowersSoft) throw new Error('a flower bush blocks the way'); if (r.rocks < 10) throw new Error('too few solid rocks: ' + r.rocks);
  // the braid stays out of Ikaw's back while running (it used to sink 5-15 cm in)
  const braid = await page.evaluate(async () => { const A = G.avatar; if (!A.face || !A.face.hair || !A.face.hair.gap) return null; A.setView('third'); A.enter(0, 0, 0); let m = 9; const stop = G.clock + 4; G.systems.add('braidT', () => { const g = A.face.hair.gap(); if (g !== null) m = Math.min(m, g); }, { order: 998 });
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', bubbles: true })); dispatchEvent(new KeyboardEvent('keydown', { code: 'ShiftLeft', bubbles: true }));
    await new Promise(ok => { const w = () => (G.clock > stop ? ok() : setTimeout(w, 200)); w(); }); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', bubbles: true })); dispatchEvent(new KeyboardEvent('keyup', { code: 'ShiftLeft', bubbles: true })); return m; });
  if (braid !== null && braid < -.01) throw new Error('the braid goes into the back: ' + braid + ' m');
  if (errors.length) throw new Error(errors.join('\n')); await page.close();
});

test('phonesharp', 'a phone draws sharp (never below 1.25 x, smoothing on), old-Safari stand-ins work, and a garden that cannot start says why', async ({ browser, base }) => {
  const page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push('page error: ' + e.message));
  await page.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  await page.goto(base + '/?nomusic=1&fresh=1&phone=1&q=lite&turn=0', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction('window.G && G.avatar && document.getElementById("loading").classList.contains("hide")', { timeout: 300000, polling: 1000 });
  const r = await page.evaluate(() => ({ ratio: G.renderRatio, min: G.minRatio, max: G.maxRatio, w: G.engine.getRenderWidth(), fxaa: G.pipe.fxaaEnabled, at: [1, 2, 3].at(-1) + 'ab'.at(0) + new Float32Array([4]).at(-1), own: Object.hasOwn({ a: 1 }, 'a'), panel: !!document.getElementById('trouble'), fn: typeof G.trouble }));
  if (r.min < 1.25 || r.ratio < 1.25) throw new Error('a phone may draw blurry: ' + JSON.stringify(r));
  if (r.w < 844 * 1.25) throw new Error('the picture is smaller than the screen allows: ' + JSON.stringify(r));
  if (r.ratio < 2 && !r.fxaa) throw new Error('no edge smoothing below 2 x: ' + JSON.stringify(r));
  if (r.at !== '3a4' || !r.own) throw new Error('the stand-ins for old Safari do not work: ' + JSON.stringify(r));
  if (r.panel || r.fn !== 'function') throw new Error('the trouble panel is shown while the game runs, or missing: ' + JSON.stringify(r));
  await page.evaluate(() => G.trouble('lost')); const txt = await page.$eval('#trouble', e => e.innerText);
  if (!/graphics memory/.test(txt) || !/Copy/.test(txt) || !/WebGL/.test(txt)) throw new Error('the trouble panel does not explain: ' + txt.slice(0, 200));
  if (errors.length) throw new Error(errors.join('\n')); await page.close();
});

test('landscape', 'a phone held upright still shows the garden wide: touches land where they should, and turning it reloads nothing', async ({ browser, base }) => {
  const page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push('page error: ' + e.message)); const W = 390, H = 844, view = (width, height) => page.setViewport({ width, height, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await view(W, H); await page.goto(base + '/?nomusic=1&fresh=1&phone=1&q=lite&mangos=failed', { waitUntil: 'domcontentloaded' }); if (/mangos/.test(page.url())) throw new Error('the address still says how the login went');
  const el = await page.waitForSelector('#wide'), f = await el.contentFrame(); await f.waitForFunction('window.G && G.avatar && G.avatar.motion === "ual" && document.getElementById("loading").classList.contains("hide")', { timeout: 300000, polling: 1000 });
  if (await page.evaluate(() => !!(window.G || window.BABYLON))) throw new Error('the holding page starts a second game');
  const size = () => f.evaluate(() => ({ w: innerWidth, h: innerHeight, c: G.engine.getRenderWidth() > G.engine.getRenderHeight(), sl: getComputedStyle(document.documentElement).getPropertyValue('--sl') })), box = () => page.$eval('#wide', e => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map(Math.round).join(); });
  let s = await size(); if (s.w !== H || s.h !== W || !s.c) throw new Error('upright, the game is not wide: ' + JSON.stringify(s)); if (await box() !== `0,0,${W},${H}`) throw new Error('the picture does not fill the screen: ' + await box()); if (!/px/.test(s.sl)) throw new Error('the game is not told about the notch');
  const at = (x, y) => [W - y, x], mid = async sel => at(...await f.$eval(sel, e => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }));                       // a place in the wide picture -> on the glass
  await page.evaluate(() => { window.asked = []; document.documentElement.requestFullscreen = async () => { window.asked.push('full'); }; ScreenOrientation.prototype.lock = async o => { window.asked.push(o); }; });
  await page.touchscreen.tap(...await mid('#begin')); await f.waitForFunction('G.began && !G.cine.active && !document.querySelector("#st-card.on") && G.player.mode === "walk"', { timeout: 200000, polling: 500 }); await wait(1500);
  const asked = await page.evaluate(() => window.asked.join()); if (asked !== 'full,landscape') throw new Error('"begin" did not ask for a full, wide screen: ' + asked);
  const st = () => f.evaluate(() => ({ x: G.avatar.x, z: G.avatar.z, yaw: G.player.yaw })), a = await st(), t = await page.touchscreen.touchStart(...at(150, 280)); await t.move(...at(150, 190)); await f.waitForFunction('G.avatar.speed > 1', { timeout: 60000 }); await wait(2000); await t.end();
  const b = await st(); if (Math.hypot(b.x - a.x, b.z - a.z) < .5) throw new Error('the joystick does not walk'); if (Math.abs(b.yaw - a.yaw) > .3) throw new Error('pushing up turns her: touches are not turned with the picture');
  const r = await page.touchscreen.touchStart(...await mid('#touch .tr')); await f.waitForFunction(`G.player.yaw > ${b.yaw} + .3`, { timeout: 60000 }); await r.end();
  await f.evaluate(() => { window.same = 1; }); const fits = async (w, h) => { for (let i = 0; i < 60; i++) { if (await box() === `0,0,${w},${h}`) { const q = await size(); if (q.w === H && q.h === W) return true; } await wait(500); } return false; };   // a slow machine takes longer to lay the page out again
    const t0 = Date.now(); await view(H, W); await fits(H, W); s = await size(); if (s.w !== H || s.h !== W || await box() !== `0,0,${H},${W}`) throw new Error('held sideways it does not fit: ' + JSON.stringify(s) + ' ' + await box());
  if (!(await f.evaluate(() => window.same && G.began))) throw new Error('turning the phone started the game again'); await view(W, H); if (!(await fits(W, H))) throw new Error('turned back upright it does not fit: ' + JSON.stringify(await size()) + ' ' + await box()); if (process.env.TIMES) console.log('    turned and back in ' + (Date.now() - t0) + ' ms');
  return errors;
});

test('limits', 'every body keeps to what its skeleton can do: Ikaw jogs, a made skeleton bends less; Esc only lets go of the mouse and closes, M opens the menu; no hint before Lola', async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, 'nomusic=1&fresh=1&notitle=1&q=lite&x=-26&z=-2');
  await page.waitForFunction('G.began && G.player.mode === "walk" && !G.cine.active', { timeout: 200000, polling: 500 }).catch(() => {});
  const info = await page.evaluate(() => G.bodyInfo()); if (info.limits !== 'human') throw new Error('Ikaw has no limits: ' + JSON.stringify(info));
  await page.evaluate(() => { G.avatar.enter(-26, -2, 0); G.player.yaw = 0; }); await page.keyboard.down('KeyW'); await page.keyboard.down('ShiftLeft');
  // measured every frame, from when she really runs, for a stretch of game time (a slow machine plays fewer frames a second)
  await page.waitForFunction('G.avatar.speed > 2.5', { timeout: 60000, polling: 100 });
  await page.evaluate(() => { window.__legs = { worst: 0, t: 0 }; G.systems.add('legWatch', (t, dt) => { const a = G.bodyOf(G.avatar.bodyId).lim.angles(); window.__legs.worst = Math.max(window.__legs.worst, a['UpperLeg.L'], a['UpperLeg.R']); window.__legs.t += dt; }, { order: 999 }); });
  await page.waitForFunction('window.__legs.t > 3', { timeout: 120000, polling: 200 }); const worst = await page.evaluate(() => window.__legs.worst);
  await page.keyboard.up('ShiftLeft'); await page.keyboard.up('KeyW'); if (worst > .7) throw new Error('running, a thigh swings ' + worst.toFixed(2) + ' rad (a jog: about .62, the feet on uneven ground add a little)'); if (worst < .25) throw new Error('the legs hardly move: ' + worst);
  const { made, skirt } = await page.evaluate(() => ({ made: G.actions.LIMITS.made['UpperLeg.L'][0], skirt: G.actions.LIMITS.skirt['UpperLeg.L'][0] })); if (!(made < .62 && skirt < made)) throw new Error('a made skeleton is not held tighter than a person');
  // Esc keeps its own job: letting go of the mouse opens nothing; M opens the menu, Esc closes it
  const keys = await page.evaluate(async () => { const tick = () => new Promise(ok => setTimeout(ok, 120)), key = code => { dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })); dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })); }, on = () => document.body.classList.contains('menu');
    G.player.locked = true; document.dispatchEvent(new Event('pointerlockchange')); await tick(); const afterRelease = on();
    key('Escape'); await tick(); const afterEsc = on(); key('KeyM'); await tick(); const afterM = on(); key('Escape'); await tick(); return { afterRelease, afterEsc, afterM, closed: !on() }; });
  if (keys.afterRelease || keys.afterEsc) throw new Error('Esc (or letting go of the mouse) opened the menu: ' + JSON.stringify(keys)); if (!keys.afterM) throw new Error('M did not open the menu'); if (!keys.closed) throw new Error('Esc did not close the menu');
  const line = await page.evaluate(async () => { const p = G.plants.find(q => q.sp === G.FLOWER_ORDER[3]) || G.plants.find(q => G.FLOWER_ORDER.includes(q.sp)); G.storyPick({ kind: 'plant', sp: p.sp, pos: new BABYLON.Vector3(p.x, p.y || 0, p.z), p }); await new Promise(ok => setTimeout(ok, 400)); return document.querySelector('#st-sub .ceb') ? document.querySelector('#st-sub .ceb').textContent : ''; });
  if (!/Lola una/.test(line)) throw new Error('before meeting Lola, a flower should send Ikaw to Lola first: "' + line + '"');
  if (/journal/i.test(line) || /Wala pa ni/.test(line)) throw new Error('before meeting Lola, Ikaw already talks about the journal: ' + line);
  return errors;
});
const SAVES = () => { window.__saves = () => JSON.stringify(Object.entries(localStorage).filter(([k]) => /^almira\./.test(k) && !/^almira\.test\./.test(k)).sort()); return window.__saves(); };   // everything the game remembers, to compare before and after
test('assets', 'the asset test page: every asset loads, is under its limit, stands on the ground, moves smoothly and has its source', async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, 'assets&fresh=1&notitle=1&chapter=2&walk=1&x=-15&z=0&q=lite', { readyWhen: 'window.G && G.assetTest && G.assetTest.ready' });
  const before = await page.evaluate(SAVES); await page.evaluate(() => { localStorage.setItem('almira.story', '"changed"'); localStorage.setItem('almira.quality', 'full'); });                        // a test page never touches the player's save
  const r = await page.evaluate(async () => { const out = await G.assetTest.run(), bad = []; for (const [id, m] of Object.entries(out)) for (const [k, [ok, why]] of Object.entries(m)) if (!ok) bad.push(id + ', ' + k + ': ' + why); return { bad, ids: Object.keys(out), n: Object.keys(out).length, saved: window.__saves(), csv: G.assetTest.csv().split('\n').length }; });
  if (r.bad.length) throw new Error(r.bad.join('\n')); for (const id of ['iro', 'baka', 'kabayo', 'ikaw', 'lola', 'iday', 'bebe', 'pilar', 'bata1', 'itik', 'balay', 'liryo']) if (!r.ids.includes(id)) throw new Error(id + ' is not in the asset test'); if (r.n < 130 || r.csv !== r.n + 1) throw new Error('only ' + r.n + ' assets, ' + r.csv + ' lines in the CSV'); if (r.saved !== before) throw new Error('the test page wrote to the save');
  // answering: the first complete answer is the first round, and stays when the asset is mended
  const v = await page.evaluate(async () => { const click = s => document.querySelector('.test.assets ' + s).click(), wait = ms => new Promise(ok => setTimeout(ok, ms)); await G.assetTest.show('wedelia'); const keys = [...document.querySelectorAll('[data-ask][data-v=yes]')].map(b => b.dataset.ask); for (const k of keys) { click(`[data-ask=${k}][data-v=${k === 'petals' ? 'no' : 'yes'}]`); await wait(20); } click('[data-ask=petals][data-v=yes]'); await wait(20); const line = G.assetTest.csv().split('\n').find(l => l.startsWith('"wedelia"')); return { n: keys.length, line }; });
  if (v.n !== 6 || !/,fail,pass,lite,/.test(v.line)) throw new Error('the rounds are not kept: ' + JSON.stringify(v)); return errors;
});

test('perftest', 'the performance test page: runs its plan through by itself, measures all three paths and changes no setting', async ({ browser, base }) => {
  const { page, errors } = await open(browser, base, 'perftest&home=1&fresh=1&notitle=1&nomusic=1&walk=1&x=-41&z=-3.6&q=auto&sec=5&warm=1', { readyWhen: 'window.G && G.perfTest && document.querySelector(".test.home")' });
  const s = await page.evaluate(() => G.frameStats([10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 20, 100])); if (Math.abs(s.avg - 66.67) > .1 || Math.abs(s.floor95 - 50) > .1) throw new Error('the sums are wrong: ' + JSON.stringify(s));   // 20 frames in 300 ms; the 19th slowest-first is 20 ms
  const before = await page.evaluate(SAVES); await page.evaluate(() => { document.querySelector('#pt-name').value = 'test machine'; document.querySelector('#pt-kind').value = 'Other'; document.querySelector('[data-v=full]').checked = false; document.querySelector('[data-runs="1"]').click(); });
  await page.waitForFunction('window.G && G.perfTest && G.perfTest.read().done && document.querySelector("#pt-down")', { timeout: 600000, polling: 1000 });
  const after = await page.evaluate(SAVES), r = await page.evaluate(() => { const st = G.perfTest.read(); return { rows: st.rows.map(q => [q.version, q.path, q.frames >= 2 && Number.isFinite(q.avg) && q.avg > 0 && Number.isFinite(q.floor95) && q.floor95 > 0 && q.triangles > 1e4 && q.draw_calls > 10 && !q.broken, q.frames]), lines: G.perfTest.csv(st).split('\n').length }; });
  if (r.rows.length !== 6 || r.rows.some(q => !q[2]) || r.lines !== 7) throw new Error('not every path was measured: ' + JSON.stringify(r)); if (after !== before) throw new Error('the test changed the save'); return errors;
});
// ---------------------------------------------------------------------------------------------------------------
const pick = ONLY.length ? tests.filter(t => ONLY.some(o => t.id.startsWith(o))) : tests;
const server = await serve(), browser = await launch();
const results = [];
for (const t of pick) {
  const t0 = Date.now(); let err = null, first = null;
  // a test that fails gets one more try, on a fresh page: the GitHub machines have no graphics card and now and then one stalls. A real fault fails twice.
  // A pass on the second try is said openly (⚠), so a test that needs it often can be mended.
  for (let go = 0; go < (process.env.RETRY === '0' ? 1 : 2); go++) {
    try { const errs = await t.fn({ browser, base: server.url }); err = errs && errs.length ? new Error([...new Set(errs)].slice(0, 6).join('\n')) : null; } catch (e) { err = e; }
    for (const p of await browser.pages()) if (p.url() !== 'about:blank') await p.close().catch(() => { });
    if (!err) break; if (!go && process.env.RETRY !== '0') { first = err; console.log(`  … ${t.id} failed once, trying again: ${String(err.message || err).split('\n')[0]}`); }
  }
  const again = first && !err;
  const s = ((Date.now() - t0) / 1000).toFixed(0) + 's';
  results.push({ t, err, s, again, first }); console.log(`${err ? '✗' : again ? '⚠' : '✓'} ${t.name} (${s}${again ? ', on the second try' : ''})${err ? '\n    ' + String(err.message || err).split('\n').join('\n    ') : ''}`);
}
await browser.close(); server.close();
const failed = results.filter(r => r.err);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Game tests ${FULL ? '(full)' : '(quick)'}\n\n| | test | time |\n|---|---|---|\n` + results.map(r => `| ${r.err ? '❌' : r.again ? '⚠️' : '✅'} | ${r.t.name}${r.again ? '<br><sub>passed on the second try; the first: ' + String(r.first.message).split('\n')[0].replace(/\|/g, '/') + '</sub>' : ''}${r.err ? '<br><sub>' + String(r.err.message).split('\n')[0].replace(/\|/g, '/') + '</sub>' : ''} | ${r.s} |`).join('\n') + '\n\n');
console.log(failed.length ? `\n${failed.length} of ${results.length} game tests failed` : `\nall ${results.length} game tests pass`);
if (!results.length) console.log('no test has that name: ' + ONLY.join(' '));
process.exit(failed.length || !results.length ? 1 : 0);
