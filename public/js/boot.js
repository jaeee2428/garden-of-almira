/* =====================================================================
   boot.js - loads every module in dependency order (the ONE place that lists them)
   Scripts download in parallel but execute in this order (async = false).
   Add a new module by adding its path here, after everything it reads from G.
   window.__t records when each layer finished (printed with READY_MS).
   ===================================================================== */
(() => {
// the story is the default: the plain address plays it (?story=0 opens the plain garden). The address bar is left clean.
const STORY = !/[?&]story=0/.test(location.search);
// ?log=1 : mirror console output (?showlog=1 also draws it on screen, for headless screenshots) + uncaught errors into <pre id="__log"> (headless checks read it with --dump-dom)
if (/[?&]log=1/.test(location.search)) {
  const out = []; const pre = document.createElement('pre'); pre.id = '__log'; pre.style.cssText = /showlog=1/.test(location.search) ? 'position:fixed;left:0;top:0;z-index:99;max-width:60vw;margin:0;padding:6px;font:11px/1.25 monospace;color:#fff;background:rgba(0,0,0,.65);white-space:pre-wrap;pointer-events:none' : 'display:none'; document.body.appendChild(pre);
  const put = (k, a) => { out.push(k + ' ' + [...a].map(x => x && x.stack ? x.stack : String(x)).join(' ')); pre.textContent = out.join('\n'); };
  for (const k of ['log', 'warn', 'error']) { const f = console[k].bind(console); console[k] = (...a) => { put(k.toUpperCase(), a); f(...a); }; }
  addEventListener('error', e => put('UNCAUGHT', [e.message + ' @ ' + (e.filename || '').split('/js/')[1] + ':' + e.lineno]));
}
// the hero flowers: one folder each in public/flowers/<id>/ (card + model + renders)
const FLOWERS = ['sampaguita', 'gumamela', 'adelfa', 'pukingan', 'santan', 'kalachuchi', 'tsampaka', 'ilangilang', 'kadena', 'rosas', 'orkidyas', 'liryo', 'canna', 'heliconia', 'dama', 'kamia', 'rosal', 'bogambilya'];
const MODULES = [
  // 1 · config + engine core
  'config/settings', 'config/quality', 'engine/engine', 'engine/systems', 'engine/frame-cost', 'engine/wind', 'engine/physics', 'engine/mesh-builder',
  // 2 · the world's base: land, sky, sea, then lights/camera/post and the day cycle (needs sky + sea)
  'world/terrain', 'world/sky', 'world/sea', 'engine/render', 'engine/time-of-day',
  // 3 · content data (cards)
  'data/flowers', ...FLOWERS.map(f => `flowers/${f}/card`), 'data/lore',
  // 4 · plant geometry library, then the built world
  'flora/plant-geometry', 'flora/plant-geometry-extra', 'flora/plant-geometry-heritage',
  'world/layout', 'world/structures', 'flora/garden-beds', 'fx/particles', 'world/props', 'world/hill-forest', 'flora/wild-plants',
  // 5 · folk-tale lights, then the animals
  'fx/magic', 'fauna/common', 'fauna/chickens', 'fauna/birds', 'fauna/insects', 'fauna/night-glow', 'fauna/animals',
  // 6 · player, interaction, HUD, loop (starts rendering), sound, dev switches
  'avatar/skeletons', 'avatar/autorig', 'avatar/motion', 'avatar/actions', 'avatar/hair', 'avatar/face', 'avatar/controls', 'avatar/ikaw', 'avatar/body', 'game/world-physics', 'avatar/life', 'game/interaction', 'ui/hud', 'ui/wardrobe', 'ui/account', 'avatar/touch', 'game/loop', 'ui/perf-card', 'audio/soundscape', 'dev/debug',
];
// the story (Lola Almira, journal, chapters): on unless ?story=0
if (STORY) { const only = /[?&]storymods=([^&]*)/.exec(location.search); let sm = ['story/book', 'story/story-data', 'story/story-words', 'story/story-poems', 'story/apothecary-kb', 'story/tinta-notes', 'story/apothecary', 'story/ink', 'story/ink-map', 'story/ink-page', 'story/karilyo', 'story/cine', 'story/lola', 'story/people', 'story/people-body', 'story/ikaw-story', 'story/house-story', 'story/house-interior', 'story/memories', 'story/story'];   // &storymods=a,b (dev): load only these story modules
  if (only) sm = sm.filter(m => only[1].split(',').includes(m.split('/')[1])); MODULES.push(...sm); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/story.css'; document.head.appendChild(l); }
{ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/ui.css'; document.head.appendChild(l); }   // the look of every screen: always last, after story.css
if (/[?&](perftest|assets)\b/.test(location.search)) { MODULES.unshift('dev/test-guard'); MODULES.push(/[?&]assets\b/.test(location.search) ? 'dev/asset-list' : 'dev/perf-test'); if (/[?&]assets\b/.test(location.search)) MODULES.push('dev/asset-test'); }   // the two test pages (/test)
if (/[?&]validate=/.test(location.search)) MODULES.push('dev/validate');                  // ?validate=1 : model + UI checks (dev/validate.js, scripts/mac/validate.sh)
const t = window.__t = window.__t || [];
// logged in with MANGOs? bring that account's save down first (cloud-save.js; at most ~2 s, nothing for guests)
const ready = window.AlmiraCloud && !/[?&](fresh|chapter|validate|perftest|assets)=?/.test(location.search) ? window.AlmiraCloud.pull() : Promise.resolve();
ready.then(() => { for (const m of MODULES) {
  const s = document.createElement('script'); s.src = m.startsWith('flowers/') ? `/${m}.js` : `/js/${m}.js`; s.async = false;
  s.onload = () => t.push([m, Math.round(performance.now())]);
  s.onerror = () => { console.error('[boot] failed to load ' + m); document.getElementById('loading').textContent = 'could not load ' + m; };
  document.body.appendChild(s);
} });
})();
