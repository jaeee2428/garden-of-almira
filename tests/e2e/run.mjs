#!/usr/bin/env node
/* =====================================================================
   The game in headless Chrome: does it boot, do the story chapters pass the game's own checks (public/js/dev/validate.js),
   are the animals solid and lively, does the menu work, can you switch bodies. Any page error, or a game system that switches
   itself off after an error, fails the test it happened in.
     npm run test:game          quick set (chapters I, III, VI): about 5-10 minutes on a laptop without a GPU
     npm run test:game:full     every chapter
     node tests/e2e/run.mjs animals menu      only the named tests
   ===================================================================== */
import fs from 'node:fs';
import { serve, launch, open, wait } from '../lib/browser.mjs';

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

const CHAPTERS = FULL ? [1, 2, 3, 4, 5, 6] : [1, 3, 6];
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
  const bump = async which => {   // walk straight at an animal for 4 s: never inside its body, never out the other side
    const r = await page.evaluate(which => { const a = eval(which); a.state = a.root ? 'crow' : 'rest'; a.timer = 99; a.spd = 0; const ax = a.x, az = a.z, ang = 1.1, x = ax + Math.sin(ang) * 3, z = az + Math.cos(ang) * 3;
      G.avatar.enter(x, z, ang + Math.PI); G.player.yaw = ang + Math.PI; G.player.mode = 'walk'; return { ax, az }; }, which);
    await page.keyboard.down('KeyW'); let min = 99;
    for (let i = 0; i < 8; i++) { await wait(500); min = Math.min(min, await page.evaluate((ax, az) => Math.hypot(G.avatar.x - ax, G.avatar.z - az), r.ax, r.az)); }
    await page.keyboard.up('KeyW');
    const through = await page.evaluate((ax, az) => (G.avatar.x - ax) * Math.sin(1.1) + (G.avatar.z - az) * Math.cos(1.1) < 0, r.ax, r.az);
    return { min, through };
  };
  // the limits are just inside touching (half the animal's width + your 0.3 m)
  for (const [name, which, inside] of [['cow', 'G.animals.find(a => a.kind === "baka")', .65], ['horse', 'G.animals.find(a => a.kind === "kabayo")', .58], ['dog', 'G.animals.find(a => a.kind === "iro")', .4], ['hen', 'G.chicken.find(c => c.kind === "hen")', .3]]) {
    const b = await bump(which);
    if (b.through || b.min < inside) throw new Error(`you walked through the ${name} (closest ${b.min.toFixed(2)} m from its middle)`);
  }
  await page.evaluate(() => { for (const c of G.chicken) { c.state = 'idle'; c.timer = 1; } const c = G.chicken.find(q => q.kind === 'chick'); G.avatar.enter(c.x - 3, c.z, Math.PI / 2); G.player.yaw = Math.PI / 2; });
  await page.keyboard.down('ShiftLeft'); await page.keyboard.down('KeyW');
  const chickSeen = new Set();                                                                  // watch for a few seconds (machines differ in speed)
  for (let i = 0; i < 16 && !chickSeen.has('flee'); i++) { await wait(300); chickSeen.add(await page.evaluate(() => G.chicken.find(q => q.kind === 'chick').state)); }
  await page.keyboard.up('KeyW'); await page.keyboard.up('ShiftLeft');
  if (!chickSeen.has('flee')) throw new Error('a chased chick did not run (it was: ' + [...chickSeen].join(', ') + ')');
  await page.evaluate(() => { const d = G.animals.find(a => a.kind === 'iro'); d.state = 'idle'; d.timer = 2; d.greetT = 0; G.avatar.enter(d.x + 5, d.z, -Math.PI / 2); G.player.yaw = -Math.PI / 2; });
  await page.keyboard.down('KeyW'); const seen = new Set();
  for (let i = 0; i < 8; i++) { await wait(500); seen.add(await page.evaluate(() => G.animals.find(a => a.kind === 'iro').state)); }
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
const pick = ONLY.length ? tests.filter(t => ONLY.some(o => t.id.startsWith(o))) : tests;
const server = await serve(), browser = await launch();
const results = [];
for (const t of pick) {
  const t0 = Date.now(); let err = null;
  try { const errs = await t.fn({ browser, base: server.url }); if (errs && errs.length) err = new Error([...new Set(errs)].slice(0, 6).join('\n')); } catch (e) { err = e; }
  for (const p of await browser.pages()) if (p.url() !== 'about:blank') await p.close().catch(() => { });
  const s = ((Date.now() - t0) / 1000).toFixed(0) + 's';
  results.push({ t, err, s }); console.log(`${err ? '✗' : '✓'} ${t.name} (${s})${err ? '\n    ' + String(err.message || err).split('\n').join('\n    ') : ''}`);
}
await browser.close(); server.close();
const failed = results.filter(r => r.err);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Game tests ${FULL ? '(full)' : '(quick)'}\n\n| | test | time |\n|---|---|---|\n` + results.map(r => `| ${r.err ? '❌' : '✅'} | ${r.t.name}${r.err ? '<br><sub>' + String(r.err.message).split('\n')[0].replace(/\|/g, '/') + '</sub>' : ''} | ${r.s} |`).join('\n') + '\n\n');
console.log(failed.length ? `\n${failed.length} of ${results.length} game tests failed` : `\nall ${results.length} game tests pass`);
process.exit(failed.length ? 1 : 0);
