/* =====================================================================
   ui/perf-card.js - tap (or click) the fps number: a small table of how the game runs on this device, measured over the last 30 seconds
   Each line says what was measured and whether it is good, fair or heavy. "Copy" puts it on the clipboard as text, to send with a report.
   ===================================================================== */
(() => {
const { engine, scene } = G, fps = document.getElementById('fps'); if (!fps) return;
let card = null, times = [], on = false, work = 0, draws = 0, calls0 = 0, w0 = 0; const ms = v => v.toFixed(1), n = v => Math.round(v).toLocaleString('en');
const pick = (v, good, fair, up) => (up ? v >= good : v <= good) ? 'good' : (up ? v >= fair : v <= fair) ? 'ok' : 'slow';
G.perfRows = () => { const t = times.slice().sort((a, b) => a - b), avg = t.length ? t.reduce((a, b) => a + b, 0) / t.length : 16.7, worst = t.length ? t[Math.min(t.length - 1, Math.floor(t.length * .99))] : 16.7, phone = !!G.QL.low, tris = scene.getActiveIndices() / 3;
  const cpu = work, lim = phone ? [900e3, 1.3e6, 300, 380] : [4e6, 2e7, 700, 950], step = G.QL.low ? ['Near', 'Mid', 'Far'][G.reach ?? 1] : '';
  return [['Frames a second', n(1000 / avg), pick(1000 / avg, 50, 30, true)], ['Slowest moments', n(1000 / worst) + ' fps', pick(1000 / worst, 30, 18, true)], ['Work per frame', ms(cpu) + ' ms', pick(cpu, 14, 28)],
    ['Triangles drawn', n(tris), pick(tris, lim[0], lim[1])], ['Draw calls', n(draws), pick(draws, lim[2], lim[3])], ['Picture', engine.getRenderWidth() + ' × ' + engine.getRenderHeight() + ' (' + G.renderRatio.toFixed(2).replace(/\.?0+$/, '') + '×)', ''],
    ['Garden', ({ lite: 'Lite', balanced: 'Balanced', full: 'Full' })[G.QL.name] + (phone ? ' · phone · ' + step : ''), ''], ['Graphics chip', String(G.QL.gpu).replace(/^ANGLE \(|\)$/g, '').slice(0, 42), '']]; };
function draw() { const b = card.querySelector('dl'); b.textContent = ''; for (const [k, v, c] of G.perfRows()) { const a = document.createElement('dt'), d = document.createElement('dd'); a.textContent = k; d.textContent = v; d.className = c; b.append(a, d); } }
function show(v) { on = v; if (on && !card) { card = document.createElement('div'); card.id = 'perfcard'; card.innerHTML = '<b>Dagan <small>performance, last 30 seconds</small></b><dl></dl><div class="row"><button class="copy">Copy</button><button class="x">Sira <small>close</small></button></div>'; document.body.appendChild(card);
    card.querySelector('.x').onclick = () => show(false); card.querySelector('.copy').onclick = e => { const b = e.currentTarget, txt = 'The Garden of Almira\n' + G.perfRows().map(r => r[0] + ': ' + r[1]).join('\n') + '\n' + navigator.userAgent; (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Could not copy'; }); setTimeout(() => { b.textContent = 'Copy'; }, 1800); }; }
  if (card) card.classList.toggle('on', on); if (on) draw(); }
fps.addEventListener('click', () => show(!on)); G.perfCard = show;
let last = 0, dt = 0; scene.onBeforeRenderObservable.add(() => { const t = performance.now(); if (last && !document.hidden && (dt = t - last) < 1000) { times.push(dt); if (times.length > 1800) times.splice(0, 300); } last = t; });
scene.onBeforeAnimationsObservable.add(() => { w0 = performance.now(); });
scene.onAfterRenderObservable.add(() => { work += (performance.now() - w0 - work) * .05; const c = engine._drawCalls ? engine._drawCalls.current : 0; draws = c >= calls0 ? c - calls0 : c; calls0 = c; });
G.systems.add('perfCard', () => { if (on) draw(); }, { order: 99, every: 30 });
})();
