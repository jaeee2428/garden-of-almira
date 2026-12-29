/* =====================================================================
   dev/perf-test.js - the performance test of the paper (only with ?perftest; the page /test links here)
   The same three recorded camera paths, 60 seconds each, in three versions of the same garden:
     full    everything on, nothing adapts            lowest   the lightest garden, nothing adapts            auto   the quality controller decides, as for a player
   Every run opens the garden afresh, so no run inherits what the one before it settled on; the versions take turns, so a laptop
   that warms up does not favour one of them. Frame times are measured between frames actually shown.
     average fps = frames / seconds            95% floor = 1000 / the 95th percentile of the frame times (Liu et al., 2023): 95% of frames are this fast or faster
   Memory: one garden kept open for 20 minutes, the JavaScript memory read every 30 seconds (Chrome only).
   Results stay in this browser (almira.test.perf) until cleared, and leave it only by Download or Copy.
     ?perftest                 the start page            &sec=2&warm=1   shorter runs, to test the test
   ===================================================================== */
(() => {
const { B, V3, scene, engine, camera, hFn } = G, P = G.player, params = G.params, KEY = 'almira.test.perf';
const SEC = parseFloat(params.get('sec')) || 60, WARM = parseFloat(params.get('warm')) || 6, MEM_MIN = parseFloat(params.get('mem')) || 20;
const VERSIONS = { full: ['Full detail, fixed', 'q=full&fixed=max'], lowest: ['Lowest detail, fixed', 'q=lite&reach=0&fixed=min'], auto: ['With the quality controller', 'q=auto'] };
// [x, z, height above the ground] looking at [x, y, z]
const PATHS = {
  walk: ['Walk to the house', [[[-41, -3.6, 1.9], [-22, 1.8, .5]], [[-30, .4, 1.8], [-8, 1.8, 0]], [[-21, 2.6, 1.7], [-4, 1.8, -1]], [[-13, -.2, 1.7], [0, 3.2, 7]], [[-5.5, -3, 1.7], [3, 4.2, 7.5]], [[-.5, -.2, 1.7], [9, 1.9, 4]], [[4.2, 3.6, 1.8], [19, 4.5, 4]]]],
  beds: ['Close to the flowers', [[[-36, 3, 1.7], [-28, .8, 9]], [[-24, 3.4, 1.6], [-14, .7, 9]], [[-12, 2.4, 1.6], [-5, .7, 12]], [[-3, -1.6, 1.6], [6, .8, -9]], [[2, -4.6, 1.8], [-6, .7, -14]], [[-9, -4.4, 1.8], [-18, .8, -13]], [[-22, -4.5, 1.8], [-31, .9, -14]]]],
  wide: ['The whole garden', [[[-50, -14, 9], [-10, 1, 2]], [[-30, -34, 11], [0, 1, 0]], [[4, -40, 12], [2, 1, 2]], [[40, -26, 12], [4, 1, 4]], [[44, 16, 12], [0, 1, 4]], [[8, 42, 11], [-6, 1, 0]], [[-34, 34, 10], [-4, 1, 0]]]],
};
const curve = pts => B.Curve3.CreateCatmullRomSpline(pts, 40, false).getPoints(), at = (a, u) => { const f = Math.min(.99999, Math.max(0, u)) * (a.length - 1), i = Math.floor(f); return V3.Lerp(a[i], a[i + 1], f - i); };
for (const k in PATHS) { const w = PATHS[k][1]; PATHS[k].push(curve(w.map(([p]) => new V3(p[0], p[2], p[1]))), curve(w.map(([, t]) => new V3(...t)))); }
function look(k, u) { const [, , pos, tgt] = PATHS[k], p = at(pos, u), t = at(tgt, u); camera.position.set(p.x, hFn(p.x, p.z) + p.y, p.z); camera.setTarget(t); G.camFwd.set(t.x - p.x, 0, t.z - p.z); }
G.perfPaths = { list: Object.keys(PATHS), look };                       // for the checks: look('walk', .5)

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, write = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } };
const go = q => location.replace('/?perftest&story=1&fresh=1&notitle=1&nomusic=1&walk=1&x=-41&z=-3.6&u=.45' + (params.has('phone') ? '&phone=1' : '') + (params.has('sec') ? '&sec=' + SEC : '') + (params.has('warm') ? '&warm=' + WARM : '') + (params.has('mem') ? '&mem=' + MEM_MIN : '') + '&' + q);
const el = (cls, html) => { const d = document.createElement('div'); d.className = 'test ' + cls; d.innerHTML = html; document.body.appendChild(d); return d; }, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const med = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2 : NaN; }, f1 = v => Number.isFinite(v) ? v.toFixed(1) : '-';
const heap = () => performance.memory ? performance.memory.usedJSHeapSize / 1048576 : null, sleep = ms => new Promise(r => setTimeout(r, ms));

/** What a list of frame times says. Exported for the unit tests. */
G.frameStats = times => { const s = times.slice().sort((a, b) => a - b), sum = s.reduce((a, b) => a + b, 0), pc = q => s[Math.min(s.length - 1, Math.ceil(s.length * q) - 1)]; return { frames: s.length, seconds: sum / 1000, avg: s.length * 1000 / sum, floor95: 1000 / pc(.95), floor99: 1000 / pc(.99), median_ms: pc(.5) }; };

/* ---------- one run: warm up, then the three paths, measured ---------- */
let rec = null, last = 0, drawIn = null, work0 = 0;
scene.onBeforeAnimationsObservable.add(() => { work0 = performance.now(); });
scene.onAfterRenderObservable.add(() => { const t = performance.now(); if (rec && last) { rec.times.push(t - last); rec.work += t - work0; rec.tris += scene.getActiveIndices() / 3; rec.draws += drawIn.drawCallsCounter.current; rec.ratio += G.renderRatio; } last = t; });
document.addEventListener('visibilitychange', () => { if (document.hidden && rec) rec.broken = true; });
async function path(k, seconds, note) {
  look(k, 0); await sleep(700); last = 0; rec = { times: [], work: 0, tris: 0, draws: 0, ratio: 0, broken: document.hidden };
  const t0 = performance.now(); await new Promise(done => { const o = scene.onBeforeRenderObservable.add(() => { const u = (performance.now() - t0) / 1000 / seconds; look(k, u); if (u >= 1) { scene.onBeforeRenderObservable.remove(o); done(); } }); });
  const r = rec; rec = null; const s = G.frameStats(r.times), n = Math.max(1, r.times.length); return Object.assign(s, { ...note, path: k, work_ms: r.work / n, triangles: Math.round(r.tris / n), draw_calls: Math.round(r.draws / n), sharpness: r.ratio / n, level: G.QL.name, shadows: G.sunLight.shadowEnabled ? 'yes' : 'no', reach: G.reach ?? '', heap_mb: heap(), broken: r.broken, too_few: s.frames < 20 }); }   // too few frames to say anything: the device stalled, or the run was cut short
let st0 = true;                                                           // one hour of the day for every run, whatever the story wants
const device = () => ({ browser: navigator.userAgent, graphics: G.QL.gpu, cores: navigator.hardwareConcurrency || '', memory_gb: navigator.deviceMemory || '', screen: `${innerWidth}x${innerHeight} @${devicePixelRatio}` });
async function begin() { P.mode = 'static'; G.autoTime = false; if (st0) scene.onBeforeRenderObservable.add(() => { if (G.timeU !== .45) G.applyTime(.45); }); st0 = false; if (G.avatar && G.avatar.exit) G.avatar.exit(); G.applyTime(.45); drawIn = new B.SceneInstrumentation(scene); try { await navigator.wakeLock.request('screen'); } catch (e) { /* the screen may dim: the person is told */ } }
function panel(st, text) { const p = document.querySelector('.test.now') || el('now', ''); p.style.cssText = 'left:12px;bottom:12px;max-width:min(420px,calc(100vw - 24px));padding:10px 14px'; p.innerHTML = `<b>${esc(text)}</b><br><span class="mut">Keep this window open and in front.</span> <button class="stop">Stop</button>`; p.querySelector('.stop').onclick = () => { st.on = false; write(st); go('home=1'); }; }

async function runStep(st) {
  const step = st.plan[st.i], load_s = performance.now() / 1000; await begin(); panel(st, `${step.v === 'memory' ? 'Memory' : VERSIONS[step.v][0]} · the neighbours are arriving`); look('walk', 0); if (G.people && G.people.later) await Promise.race([G.people.later, sleep(30000)]);
  if (step.v === 'memory') return memory(st);
  const name = VERSIONS[step.v][0], label = `${name}, run ${step.run} of ${st.runs} · part ${st.i + 1} of ${st.plan.length}`; panel(st, label + ' · getting ready');
  for (const k in PATHS) { const t0 = performance.now(), sec = WARM / 3; while (performance.now() - t0 < sec * 1000) { look(k, (performance.now() - t0) / 1000 / sec); await sleep(30); } }   // every shader and shadow is made before anything is measured
  const rows = []; for (const k in PATHS) { panel(st, `${label} · ${PATHS[k][0]}`); rows.push(await path(k, SEC, { version: step.v, run: step.run, load_s })); }
  const cur = read(); if (!cur.on) return;
  if (rows.some(r => r.broken)) { cur.retry = (cur.retry || 0) + 1; if (cur.retry > 3) { cur.on = false; cur.note = 'Stopped: the window was hidden during a run, three times.'; } write(cur); return cur.on ? next(cur) : go('home=1'); }   // a hidden window draws nothing: that run is taken again
  cur.retry = 0; cur.rows.push(...rows); cur.device = device(); cur.i++; write(cur); next(cur);
}
async function memory(st) {
  const t0 = performance.now(), keys = Object.keys(PATHS), rows = []; let lastRead = -1e9;
  for (;;) { const s = (performance.now() - t0) / 1000, min = s / 60; if (min >= MEM_MIN) break; const u = s / SEC; look(keys[Math.floor(u) % 3], u % 1);
    if (s - lastRead >= Math.min(30, MEM_MIN * 60 / 8)) { lastRead = s; rows.push({ version: 'memory', minute: +min.toFixed(2), heap_mb: heap() }); panel(st, `Memory over ${MEM_MIN} minutes · ${min.toFixed(1)} min`); } await sleep(33); }
  const cur = read(); if (!cur.on) return; cur.mem = rows; cur.device = device(); cur.i++; write(cur); next(cur);
}
function next(st) { if (st.i >= st.plan.length) { st.on = false; st.done = new Date().toISOString(); write(st); return go('home=1'); } const v = st.plan[st.i].v; go(v === 'memory' ? VERSIONS.auto[1] : VERSIONS[v][1]); }

/* ---------- results ---------- */
const COLS = ['device', 'device_class', 'date', 'version', 'run', 'path', 'avg', 'floor95', 'floor99', 'median_ms', 'work_ms', 'frames', 'seconds', 'triangles', 'draw_calls', 'sharpness', 'level', 'shadows', 'reach', 'load_s', 'heap_mb', 'too_few', 'minute', 'graphics', 'cores', 'memory_gb', 'screen', 'browser'];
const csv = st => [COLS.join(',')].concat([...(st.rows || []), ...(st.mem || [])].map(r => { const o = { ...st.device, ...r, device: st.name, device_class: st.kind, date: st.started }; return COLS.map(c => { const v = o[c]; return v == null ? '' : typeof v === 'number' ? +v.toFixed(3) : '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); })).join('\n');
function table(st) {
  const R = st.rows || []; let h = ''; if (R.length) { h += '<h3>Frames per second</h3><table><tr><th>Version</th><th>Path</th><th>Average</th><th>95% floor</th><th>Lowest to highest average</th></tr>';
    for (const v in VERSIONS) for (const k in PATHS) { const q = R.filter(r => r.version === v && r.path === k); if (!q.length) continue; const a = med(q.map(r => r.avg)), f = med(q.map(r => r.floor95)), all = q.map(r => r.avg);
      h += `<tr><td>${VERSIONS[v][0]}</td><td>${PATHS[k][0]}</td><td class="${a >= 30 ? 'ok' : 'no'}">${f1(a)}</td><td class="${f >= 24 ? 'ok' : 'no'}">${f1(f)}</td><td>${f1(Math.min(...all))} to ${f1(Math.max(...all))} (${q.length} run${q.length > 1 ? 's' : ''})</td></tr>`; }
    const thin = R.filter(r => r.too_few).length;
    h += `</table>${thin ? `<p class="no">${thin} of ${R.length} runs recorded fewer than 20 frames, so their figures are rough. Run those again with nothing else open.</p>` : ''}<p class="mut">Middle value of the runs. Green: at least 30 on average, and a 95% floor of at least 24. Loading: ${f1(med(R.map(r => r.load_s)))} s (middle value, files already saved in this browser after the first run).</p>`; }
  if (st.mem && st.mem.length && st.mem[0].heap_mb) { const m = st.mem, q = Math.max(1, Math.floor(m.length / 4)), a = med(m.slice(0, q).map(r => r.heap_mb)), b = med(m.slice(-q).map(r => r.heap_mb)); h += `<h3>Memory</h3><p>${f1(a)} MB in the first quarter, ${f1(b)} MB in the last quarter: ${b - a > 0 ? '+' : ''}${f1(b - a)} MB over ${f1(m[m.length - 1].minute)} minutes.</p>`; }
  else if (st.mem) h += '<h3>Memory</h3><p>This browser does not tell how much memory a page uses. Use Chrome on a computer.</p>';
  return h;
}
function home() {
  const st = read(), phone = !!G.QL.phone, has = !!((st.rows && st.rows.length) || st.mem), d = el('home', ''); d.style.cssText = 'inset:0;margin:auto;width:min(760px,calc(100vw - 24px));height:fit-content;max-height:calc(100dvh - 24px)';
  d.innerHTML = `<h2>Performance test</h2><p>The camera follows the same three paths, ${SEC} seconds each, and this page writes down how smooth the garden was. Plug in the charger, close other windows, and leave this one in front until it is done.</p>${st.note ? `<p class="no">${esc(st.note)}</p>` : ''}
  <div class="row"><label>Name of this device <input type="text" id="pt-name" value="${esc(st.name || '')}" placeholder="for example, Acer Aspire 3"></label><label>Kind <select id="pt-kind"><option value="">Choose</option>${['Low-end laptop', 'Mid-range laptop', 'Budget Android phone', 'Other'].map(k => `<option${(st.kind || (phone ? 'Budget Android phone' : '')) === k ? ' selected' : ''}>${k}</option>`).join('')}</select></label></div>
  <div class="row">${Object.entries(VERSIONS).map(([v, [n]]) => `<label><input type="checkbox" data-v="${v}" ${phone && v === 'full' ? '' : 'checked'}> ${n}</label>`).join('')}</div>${phone ? '<p class="mut">Full detail is off for phones: it can run out of memory and close the page. Tick it only if you want to try.</p>' : ''}
  <div class="row"><button class="go" data-runs="5">Full test: 5 runs of each</button><button data-runs="1">Quick test: 1 run of each</button><button data-runs="0">Memory: ${MEM_MIN} minutes</button></div><p class="mut" id="pt-long"></p>
  ${st.plan && st.i < st.plan.length && has ? `<div class="row"><button id="pt-go">Go on from part ${st.i + 1} of ${st.plan.length}</button></div>` : ''}
  ${has ? `<h3>Results: ${esc(st.name || 'this device')}</h3>${table(st)}<div class="row"><button class="go" id="pt-down">Download CSV</button><button id="pt-copy">Copy CSV</button><button id="pt-clear">Clear results</button><span id="pt-say" role="status"></span></div>` : ''}<p><a href="/test">Back to the test page</a></p>`;
  const q = s => d.querySelector(s), picked = () => [...d.querySelectorAll('[data-v]:checked')].map(c => c.dataset.v), mins = n => Math.round(n * picked().length * (SEC * 3 + WARM + 15) / 60), say = () => { q('#pt-long').textContent = `About ${mins(5)} minutes for the full test, ${mins(1)} for the quick one.`; }; say(); d.addEventListener('change', say);
  d.querySelectorAll('[data-runs]').forEach(b => { b.onclick = () => { const runs = +b.dataset.runs, vs = picked(), old = read(), name = q('#pt-name').value.trim(); if (!name) { q('#pt-name').focus(); q('#pt-long').textContent = 'Write the name of this device first, so the results can be told apart.'; return; } if (!q('#pt-kind').value) { q('#pt-kind').focus(); q('#pt-long').textContent = 'Choose the kind of device first.'; return; } if (runs && !vs.length) return;
    const plan = runs ? Array.from({ length: runs }, (_, r) => vs.map((_v, i) => ({ v: vs[(i + r) % vs.length], run: r + 1 }))).flat() : [{ v: 'memory', run: 1 }];
    const s = { on: true, plan, runs, i: 0, name, kind: q('#pt-kind').value, started: new Date().toISOString(), rows: runs ? [] : old.rows || [], mem: runs ? old.mem || null : null }; if (old.name && old.name !== name) { s.rows = []; s.mem = null; } write(s); next(s); }; });
  if (q('#pt-go')) q('#pt-go').onclick = () => { const s = read(); s.on = true; s.note = ''; write(s); next(s); };
  if (has) { q('#pt-down').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv(st)], { type: 'text/csv' })); a.download = `almira-performance-${(st.name || 'device').replace(/[^\w-]+/g, '-')}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
    q('#pt-copy').onclick = () => navigator.clipboard.writeText(csv(st)).then(() => { q('#pt-say').textContent = 'Copied.'; }, () => { q('#pt-say').textContent = 'The browser blocked the copy. Use Download.'; });
    let sure = false; q('#pt-clear').onclick = e => { if (!sure) { sure = true; e.currentTarget.textContent = 'Press again to clear'; return; } localStorage.removeItem(KEY); go('home=1'); }; }
}
G.perfTest = { read, csv, home, go };
G.whenReady(() => { const st = read(); if (st.on && !params.has('home') && params.has('q')) runStep(st); else { P.mode = 'static'; look('walk', .35); home(); } });
})();
