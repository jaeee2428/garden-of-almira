#!/usr/bin/env node
/* =====================================================================
   Performance budget: the game must not quietly get heavier. For each quality level it measures, from three fixed spots,
   how many triangles and draw calls a frame takes, and the size of what a player downloads; then compares with
   tests/perf-budget.json. Over budget = fail. (Frame rates are not measured here: the test machine has no GPU.)
     npm run perf                 check against the budget
     npm run perf -- --record     print today's numbers (to set a new budget after a deliberate change)
   ===================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, open, wait, ROOT } from '../lib/browser.mjs';

const RECORD = process.argv.includes('--record');
const budget = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/perf-budget.json'), 'utf8'));
const VIEWS = [[0, 0], [.6, 1.5], [3.1, 0]];                                                  // [turn from her heading, extra height]
const server = await serve(), browser = await launch({ width: 640, height: 400 });
const got = { levels: {}, download: {} }, problems = [];

for (const level of ['phone', 'lite', 'balanced', 'full']) {
  const { page, errors } = await open(browser, server.url, `story=0&walk&hideui&nomusic=1&q=${level === 'phone' ? 'lite&phone=1' : level}`);
  const per = [];
  for (const [turn, up] of VIEWS) {
    await page.evaluate((turn, up) => { G.applyTime(.45); const A = G.avatar; G.player.mode = 'static'; A.setView('third'); const y = G.hFn(A.x, A.z), yaw = A.yaw + turn, fx = Math.sin(yaw), fz = Math.cos(yaw);
      G.camera.position.set(A.x - fx * 3, y + 1.7 + up, A.z - fz * 3); G.camera.setTarget(new BABYLON.Vector3(A.x + fx * 8, y + 1, A.z + fz * 8)); G.updateCover && G.updateCover();
      if (!G.__inst) { G.__inst = new BABYLON.SceneInstrumentation(G.scene); G.__inst.captureFrameTime = false; } }, turn, up);
    await wait(3500);
    per.push(await page.evaluate(() => ({ tris: Math.round(G.scene.getActiveIndices() / 3), draws: G.__inst.drawCallsCounter.current, meshes: G.scene.getActiveMeshes().length,
      casters: G.sg && G.sunLight.shadowEnabled ? G.sg.getShadowMap().renderList.length : 0 })));
  }
  await page.close();
  if (errors.length) problems.push(`${level}: errors while measuring: ${errors[0]}`);
  const max = k => Math.max(...per.map(p => p[k]));
  // enforced: what is the same on any machine. Draw calls are shown too, but not enforced: how many shadow passes a test machine
  // gets through depends on its speed (without a GPU, Full manages a frame every few seconds and its shadow cascades settle late).
  got.levels[level] = { triangles: max('tris'), activeMeshes: max('meshes'), shadowCasters: max('casters'), drawCalls_info: max('draws') };
}

// what a player downloads (the game, not docs or flower studio renders)
const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/^(renders|__test)$/.test(e.name)) walk(p, out); } else out.push(p); } return out; };
const files = walk(path.join(ROOT, 'public')), size = re => files.filter(f => re.test(f)).reduce((s, f) => s + fs.statSync(f).size, 0);
got.download = { totalMB: +(size(/./) / 1048576).toFixed(2), scriptsKB: Math.round(size(/\.js$/) / 1024), modelsMB: +(size(/\.(glb|gltf|bin)$/) / 1048576).toFixed(2) };
await browser.close(); server.close();

const rows = [];
for (const [level, m] of Object.entries(got.levels)) for (const [k, v] of Object.entries(m)) {
  const lim = k.endsWith('_info') ? undefined : budget.levels?.[level]?.[k]; rows.push([level + ' ' + k.replace('_info', ' (info)'), v, lim]);
  if (!RECORD && lim !== undefined && v > lim) problems.push(`${level}: ${k} ${v.toLocaleString()} is over the budget of ${lim.toLocaleString()}`);
}
for (const [k, v] of Object.entries(got.download)) { const lim = budget.download?.[k]; rows.push(['download ' + k, v, lim]); if (!RECORD && lim !== undefined && v > lim) problems.push(`download: ${k} ${v} is over the budget of ${lim}`); }
const table = rows.map(([k, v, lim]) => `${(lim !== undefined && v > lim) ? '✗' : '✓'} ${k.padEnd(24)} ${String(v.toLocaleString()).padStart(12)}  / budget ${lim === undefined ? '-' : lim.toLocaleString()}`).join('\n');
console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '### Performance budget\n\n| | measure | now | budget |\n|---|---|---|---|\n' + rows.map(([k, v, lim]) => `| ${(lim !== undefined && v > lim) ? '❌' : '✅'} | ${k} | ${v.toLocaleString()} | ${lim === undefined ? '-' : lim.toLocaleString()} |`).join('\n') + '\n\n');
if (RECORD) { console.log('\n(recorded only: put the numbers you want as limits in tests/perf-budget.json)'); process.exit(0); }
if (problems.length) { console.error('\n✗ over budget:\n  ' + problems.join('\n  ') + '\n  If the extra cost is on purpose, raise the limit in tests/perf-budget.json in the same commit and say why.'); process.exit(1); }
console.log('\n✓ within the performance budget');
