/* Shared by the in-browser tests: serve public/ and open the game in headless Chrome (software graphics, so no GPU is needed).
   Chrome is found at $CHROME_PATH, or the usual places on Linux (GitHub runners have it) and macOS. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { RIGS } from './rigs.mjs';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.woff2': 'font/woff2', '.txt': 'text/plain' };

/** Serve public/ on a free port. /api/* answers 404, like the plain local server (the login is tested in tests/unit). */
export function serve() {
  const pub = path.join(ROOT, 'public');
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname), f = path.join(pub, p.endsWith('/') ? p + 'index.html' : p);
    const rig = /^\/__rigs\/(\w+)\.glb$/.exec(p); if (rig && RIGS[rig[1]]) { res.writeHead(200, { 'Content-Type': 'model/gltf-binary' }); return res.end(RIGS[rig[1]][0]()); }   // test avatars (rigs.mjs)
    if (!f.startsWith(pub) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(ok => server.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() })));
}

export function chromePath() {
  const tries = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  const found = tries.find(p => p && fs.existsSync(p));
  if (!found) throw new Error('Chrome not found: set CHROME_PATH to your Chrome or Chromium');
  return found;
}

export async function launch({ width = 800, height = 500, scale = 1 } = {}) {
  return puppeteer.launch({ executablePath: chromePath(), protocolTimeout: 900000,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'],
    defaultViewport: { width, height, deviceScaleFactor: scale } });
}

/** Open the game with a query string; collects page errors and console errors (font 404s and the missing /api aside). */
export async function open(browser, base, query, { readyWhen = 'window.G && G.avatar && G.avatar.motion === "ual"', timeout = 600000 } = {}) {
  const page = await browser.newPage(), errors = [], logs = [];
  if (+process.env.SLOW > 1) await page.emulateCPUThrottling(+process.env.SLOW);                // SLOW=4: a computer four times slower (to check a test does not depend on speed)
  page.on('pageerror', e => errors.push('page error: ' + e.message));
  page.on('console', m => {
    const t = m.text(); logs.push(t);
    if (m.type() === 'error' && !/Failed to load resource|404|AudioParam|favicon/.test(t)) errors.push('console error: ' + t.slice(0, 300));
    if (/\[systems\].*disabled/.test(t)) errors.push('a game system switched itself off: ' + t.slice(0, 300));
  });
  await page.goto(`${base}/?${query}`, { waitUntil: 'domcontentloaded' });
  if (readyWhen) await page.waitForFunction(readyWhen, { timeout, polling: 2000 });
  return { page, errors, logs };
}

export const wait = ms => new Promise(r => setTimeout(r, ms));
