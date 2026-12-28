#!/usr/bin/env node
/* Opens the LIVE game in Chrome, on a computer and on a phone, and waits until the garden is really showing.
     node tests/e2e/live.mjs [address] [folder for screenshots]       (run every night, and by hand after a release: Actions > Nightly > Run workflow) */
import path from 'node:path';
import { launch, wait } from '../lib/browser.mjs';
const URL0 = process.argv[2] || 'https://garden-of-almira.jadejaena.workers.dev', OUT = process.argv[3], browser = await launch(); let bad = 0;
for (const [name, view, q] of [['computer', { width: 960, height: 540 }, 'q=lite'], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }, 'q=lite&phone=1']]) {
  const page = await browser.newPage(), errors = [], t0 = Date.now(); let ready = '';
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { const t = m.text(); if (/^READY_MS/.test(t)) ready = t.slice(0, 60); if (m.type() === 'error' && !/Failed to load resource|AudioParam/.test(t)) errors.push(t.slice(0, 200)); });
  page.on('requestfailed', r => errors.push('did not load: ' + r.url())); page.on('response', r => { if (r.status() >= 400 && !/\/api\//.test(r.url())) errors.push(r.status() + ' ' + r.url()); });
  try {
    await page.setViewport({ deviceScaleFactor: 1, ...view }); await page.goto(`${URL0}/?nomusic=1&${q}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const g = name === 'phone' ? await (await page.waitForSelector('#wide', { timeout: 30000 })).contentFrame() : page;       // on a phone the game runs in a turned frame (js/landscape.js)
    await g.waitForFunction('window.G && document.getElementById("loading").classList.contains("hide")', { timeout: 240000, polling: 1000 }); const s = Math.round((Date.now() - t0) / 1000);
    await g.waitForFunction('document.getElementById("title").classList.contains("ready")', { timeout: 30000, polling: 500 }); await g.evaluate(() => document.getElementById('begin').click()); await g.waitForFunction('G.began && G.avatar && G.avatar.motion === "ual"', { timeout: 120000, polling: 1000 });
    const [people, want] = await g.evaluate(async () => { const b = [...await G.people.bodies, ...(G.people.later ? await G.people.later : [])]; return [b.filter(Boolean).length, b.length]; }); if (await g.evaluate(() => innerWidth < innerHeight)) errors.push('the garden is not wide'); if (people !== want || want < 3) errors.push(people + ' of ' + want + ' people have their bodies'); await wait(9000);
    if (OUT) await page.screenshot({ path: path.join(OUT, `live-${name}.png`) }); console.log(`${errors.length ? '✗' : '✓'} ${name}: the garden shows after ${s} s on this machine (${ready})`);
  } catch (e) { errors.push(e.message); if (OUT) await page.screenshot({ path: path.join(OUT, `live-${name}.png`) }).catch(() => {}); console.log(`✗ ${name}`); }
  if (errors.length) { bad++; console.log('    ' + [...new Set(errors)].slice(0, 8).join('\n    ')); } await page.close();
}
await browser.close(); process.exit(bad ? 1 : 0);
