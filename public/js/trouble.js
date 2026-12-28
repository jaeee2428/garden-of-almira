/* =====================================================================
   trouble.js - when the garden cannot start on a device, say so, and say why (loaded before everything else in the game page)
   1. Small stand-ins for what older iPhones lack (Array/String .at, Object.hasOwn, findLast), so one missing function is not the end.
   2. A panel, instead of a loading screen that never ends, when:
        - the browser has no WebGL at all,
        - a script fails while the garden is loading (the panel waits a few seconds: a harmless error is not shown),
        - the phone takes the graphics memory back (iPhones do this when a page uses too much) and does not give it back,
        - nothing has finished loading after three minutes.
      It shows the reason in Cebuano and English, the details (device, screen, graphics chip, the errors) with a button to copy them,
      "Try again", and "Lightest" (the nearest, simplest garden a phone has: game/loop.js > phone steps).
   G.trouble(reason) shows it from anywhere. Never shown once the game is running; then errors only go to the console.
   ===================================================================== */
(() => {
// ---------- 1. stand-ins ----------
const at = function (i) { i = Math.trunc(i) || 0; if (i < 0) i += this.length; return i < 0 || i >= this.length ? undefined : this[i]; };
for (const P of [Array.prototype, String.prototype, ...[Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array].map(T => Object.getPrototypeOf(T.prototype))])
  if (P && !P.at) Object.defineProperty(P, 'at', { value: at, writable: true, configurable: true });
if (!Object.hasOwn) Object.hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
if (!Array.prototype.findLast) Object.defineProperty(Array.prototype, 'findLast', { value(f, t) { for (let i = this.length - 1; i >= 0; i--) if (f.call(t, this[i], i, this)) return this[i]; }, writable: true, configurable: true });
if (!Array.prototype.findLastIndex) Object.defineProperty(Array.prototype, 'findLastIndex', { value(f, t) { for (let i = this.length - 1; i >= 0; i--) if (f.call(t, this[i], i, this)) return i; return -1; }, writable: true, configurable: true });

// ---------- 2. the panel ----------
const errors = [], started = performance.now(); let shown = false;
const running = () => !!(window.G && G.began) || !!(document.getElementById('loading') && document.getElementById('loading').classList.contains('hide'));
const note = (msg, where) => { if (errors.length < 8) errors.push(msg + (where ? ' @ ' + where : '')); };
addEventListener('error', e => { const el = e.target && e.target !== window ? e.target : null; if (el && el.tagName !== 'SCRIPT') return;   // a picture that fails is not a reason to stop
  if (el) note('could not load ' + String(el.src).replace(location.origin, '')); else note(String(e.message || e.error || 'error'), (e.filename || '').replace(location.origin, '') + ':' + (e.lineno || 0)); if (!running()) setTimeout(() => { if (!running()) show('error'); }, 6000); }, true);
addEventListener('unhandledrejection', e => note('promise: ' + String(e.reason && e.reason.message || e.reason)));

const TEXT = {
  nogl: ['Dili makadrowing ang imong browser og 3D.', 'This browser cannot draw 3D (no WebGL). Try another browser (Chrome, Safari) or turn off battery saver.'],
  error: ['Naay sayop samtang nag-abli ang tanaman.', 'Something went wrong while the garden was opening.'],
  lost: ['Gikuha sa telepono ang memorya sa graphics.', 'The phone took back the graphics memory (this happens when it runs short). The lightest garden uses much less.'],
  slow: ['Dugay kaayo ang pag-abli.', 'The garden is taking very long to open. A weak connection or a busy phone can do this.'],
};
function details() {
  const Q = window.GARDEN_QUALITY || {}, s = window.screen || {};
  return ['The Garden of Almira', 'when: ' + new Date().toISOString(), 'page: ' + location.pathname + location.search, 'browser: ' + navigator.userAgent,
    'screen: ' + s.width + 'x' + s.height + ' @' + (window.devicePixelRatio || 1) + 'x, window ' + innerWidth + 'x' + innerHeight + (window.frameElement ? ' (turned frame)' : ''),
    'graphics: ' + (Q.gpu || '?') + ' · level ' + (Q.name || '?') + (Q.phone ? ' (phone)' : '') + (window.G && G.engine ? ' · WebGL ' + G.engine.webGLVersion : ''),
    'memory: ' + (navigator.deviceMemory ? navigator.deviceMemory + ' GB' : '?') + (performance.memory ? ' · used ' + Math.round(performance.memory.usedJSHeapSize / 1e6) + ' MB' : ''),
    'loading for: ' + Math.round((performance.now() - started) / 1000) + ' s', 'errors:', ...(errors.length ? errors : ['(none)'])].join('\n');
}
function show(why) {
  if (shown) return; shown = true; const [ceb, en] = TEXT[why] || TEXT.error, d = details();
  const box = document.createElement('div'); box.id = 'trouble'; box.setAttribute('role', 'alertdialog');
  box.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(21,12,6,.94);color:#f6ead2;font:15px/1.45 Georgia,serif;padding:max(16px,env(safe-area-inset-top)) 16px;';
  box.innerHTML = '<div style="max-width:560px;width:100%;max-height:100%;overflow:auto"><div style="font-size:21px;margin-bottom:4px">' + ceb + '</div><div style="opacity:.85;margin-bottom:12px">' + en + '</div>'
    + '<pre style="white-space:pre-wrap;word-break:break-word;font:11px/1.35 ui-monospace,monospace;background:rgba(255,255,255,.07);padding:8px;border-radius:6px;max-height:34vh;overflow:auto;margin:0 0 12px"></pre>'
    + '<div style="display:flex;gap:10px;flex-wrap:wrap"><button data-k="copy">Kopyaha · Copy</button><button data-k="again">Sulayi pag-usab · Try again</button><button data-k="light">Pinakagaan · Lightest</button></div>'
    + '<div style="opacity:.7;font-size:12px;margin-top:10px">Send the copied text to whoever looks after the game.</div></div>';
  box.querySelector('pre').textContent = d;
  box.querySelectorAll('button').forEach(b => { b.style.cssText = 'min-height:44px;padding:0 14px;border-radius:22px;border:1px solid rgba(246,234,210,.5);background:rgba(246,234,210,.1);color:inherit;font:inherit;cursor:pointer'; });
  box.addEventListener('click', e => { const k = e.target.dataset && e.target.dataset.k; if (!k) return;
    if (k === 'copy') { const done = () => { e.target.textContent = 'Nakopya · Copied'; }; (navigator.clipboard ? navigator.clipboard.writeText(d) : Promise.reject()).then(done, () => { const t = document.createElement('textarea'); t.value = d; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (x) { /* select it by hand */ } t.remove(); }); }
    if (k === 'again') (window.leaveTo || (u => location.assign(u)))(location.pathname + location.search);
    if (k === 'light') { try { localStorage.setItem('almira.reach', '0'); localStorage.setItem('almira.quality', 'lite'); } catch (x) { /* private mode */ } (window.leaveTo || (u => location.assign(u)))(location.pathname + location.search); } });
  (document.body || document.documentElement).appendChild(box);
  console.error('[trouble] ' + why + '\n' + d);
}
window.G = window.G || {}; G.trouble = show; G.troubleDetails = details;      // engine.js replaces G; it carries these two over

// no WebGL at all: say so at once
try { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) addEventListener('DOMContentLoaded', () => show('nogl')); } catch (e) { addEventListener('DOMContentLoaded', () => show('nogl')); }
// the phone takes the graphics memory: Babylon asks for it back; if it does not come back in a few seconds, say so
addEventListener('DOMContentLoaded', () => { const c = document.getElementById('scene'); if (!c) return; let back = 0;
  c.addEventListener('webglcontextlost', () => { const asked = performance.now(); setTimeout(() => { if (back < asked) show('lost'); }, 5000); });
  c.addEventListener('webglcontextrestored', () => { back = performance.now(); }); });
// still nothing after three minutes
setTimeout(() => { if (!running()) show(errors.length ? 'error' : 'slow'); }, 180000);
})();
