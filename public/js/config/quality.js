/* =====================================================================
   config/quality.js - picks how much the garden draws, BEFORE anything is built
   Three levels (numbers in settings.js > quality):
     0 Lite      low-poly plants only, fewer of them, no shadows/bloom/MSAA: for integrated graphics and older laptops
     1 Balanced  medium detail, lighter shadows
     2 Full      everything (a good dedicated GPU or Apple silicon)
   Choice order: ?q=lite|balanced|full (testing) > the player's choice in the bar (localStorage almira.quality)
                 > a level the game stepped down to by itself last time it ran slowly (almira.quality.auto) > a guess from the GPU.
   Publishes window.GARDEN_QUALITY = { level, name, source, gpu, ...settings.quality[level] }.
   ===================================================================== */
(() => {
const QC = window.GARDEN_CONFIG.quality, NAMES = ['lite', 'balanced', 'full'];
const ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const parse = v => { if (v == null) return -1; v = String(v).toLowerCase(); if (v === 'low') return 0; if (v === 'medium' || v === 'med') return 1; if (v === 'high') return 2; return NAMES.indexOf(v); };

const mobile = params0().has('phone') || /android|iphone|ipad|mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /macintosh/i.test(navigator.userAgent) && screen.width < 1400);
function params0() { return new URLSearchParams(location.search); }
function gpuName() {
  try {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return 'none';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const s = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    return String(s || 'unknown');
  } catch (e) { return 'unknown'; }
}

// a cautious guess: anything that is not clearly a strong GPU starts lighter (it steps back up if you choose Full)
function guess(gpu) {
  const g = gpu.toLowerCase(), mem = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 8;
  if (g === 'none' || /swiftshader|llvmpipe|softpipe|basic render|microsoft basic|software/.test(g)) return 0;
  if (mobile || mem <= 4) return 0;
  if (/intel/.test(g)) return /iris|arc/.test(g) && cores >= 8 ? 1 : 0;           // HD / UHD Graphics: Lite; Iris Xe / Arc: Balanced
  if (/mali|adreno|powervr|videocore|vivante/.test(g)) return 0;
  if (/radeon/.test(g) && !/rx|pro|vii|r9|r7 [0-9]{3}x/.test(g)) return 1;           // "AMD Radeon(TM) Graphics" = laptop integrated
  if (/apple a\d/.test(g)) return 1;                                                // phone-class Apple chips (A-series, e.g. MacBooks with an A18 Pro): Balanced
  if (/nvidia|geforce|rtx|gtx|quadro|radeon rx|apple m|apple gpu|apple/.test(g)) return cores <= 4 ? 1 : 2;
  return 1;                                                                          // unknown: the middle
}

const params = new URLSearchParams(location.search);
let level = parse(params.get('q')), source = 'url', gpu = gpuName();
if (params.get('q') === 'auto') { level = guess(gpu); source = 'auto'; }                 // ?q=auto : what a first visit gets, whatever this browser remembers (dev/perf-test.js)
if (level < 0) { level = parse(ls('almira.quality')); source = 'chosen'; }
if (level < 0) { const a = parse(ls('almira.quality.auto')), g = guess(gpu); level = a >= 0 ? Math.min(a, g) : g; source = 'auto'; }
window.GARDEN_QUALITY = Object.assign({ level, name: NAMES[level], source, gpu, phone: mobile }, QC.levels[level], mobile && level === 0 ? QC.phone : null);
if (mobile && level === 0) Object.assign(window.GARDEN_CONFIG.lodTiers[0], QC.phoneSteps[1], { name: 'Lite' });     // a phone's Lite: the same garden, drawn a little nearer and sparser
document.documentElement.dataset.quality = NAMES[level];
})();
