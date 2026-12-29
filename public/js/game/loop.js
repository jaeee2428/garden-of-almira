/* =====================================================================
   game/loop.js - the frame loop: player, wind, then every registered system (engine/systems.js)
   Also the silent safety net: if the machine struggles, render fewer pixels (nothing else changes).
   Loaded last among the game modules: it starts the render loop.
   ===================================================================== */
(() => {
const { scene, engine, camera, clamp } = G;
const $ = id => document.getElementById(id), params = G.params, P = G.player, CW = G.CONFIG.wind;

G.clock = parseFloat(params.get('t') || '0');
G.applyTime(params.has('u') ? parseFloat(params.get('u')) : .45);

/* ---------- quality: the level config/quality.js chose (Lite / Balanced / Full) ---------- */
G.qLevel = G.QL.level;
G.setQuality = l => { l = clamp(l, 0, 2); G.qLevel = l; const T = G.TIERS[l]; G.QUAL = T; engine.setHardwareScalingLevel(T.scale / G.renderRatio); G.sunLight.shadowEnabled = T.shadow; G.pipe.bloomEnabled = T.bloom; G.bloomBase = G.CONFIG.render.bloom.weight * (l ? 1 : 0); G.pipe.grainEnabled = false; G.updateCover(); G.updateTrees(); };
G.setQuality(G.QL.level);

/* ---------- the wind: a steady sea breeze, a slowly turning direction, and gusts that roll through now and then ---------- */
let nextGust = 9, gustStart = -99, gustLen = 6, gustAmp = 1;
const Rr = ([a, b]) => a + Math.random() * (b - a);
function windStep(t) {
  const W = G.windState, gc = CW.gust, br = CW.breeze; W.time = t;
  if (t > nextGust) { gustStart = t; gustLen = Rr(gc.len); gustAmp = Rr(gc.amp); nextGust = t + Rr(gc.every); }
  // sea breeze by day (onshore, from the sea in the west -> +x), land breeze at night (offshore and weaker):
  // the land heats faster than the sea by day and cools faster at night, so the wind turns around at dusk
  const night = (G.state && G.state.night) || 0, turn = Math.PI * G.smooth(.5, .95, night) * (br.landBreeze ? 1 : 0);
  const gp = (t - gustStart) / gustLen, gust = gp >= 0 && gp <= 1 ? Math.pow(Math.sin(Math.PI * gp), 2) * gustAmp : 0, ang = .38 + turn + .3 * Math.sin(t * .045) + .12 * Math.sin(t * .13 + 1) + gust * .12;
  W.gain = (br.base + br.slow * Math.sin(t * .12) + br.fast * Math.sin(t * .29 + 2) + gust) * (1 - .35 * G.smooth(.5, .95, night)); W.dx = Math.cos(ang); W.dz = Math.sin(ang); G.wind = W.gain;
  W.px = camera.position.x; W.py = camera.position.y; W.pz = camera.position.z; W.playerR = params.has('playerr') ? parseFloat(params.get('playerr')) : (P.mode === 'walk' ? 1.7 : 1.3);
}

/* ---------- adaptive resolution, and stepping down a quality level when the computer can't keep up ---------- */
let fpsT = 0, lowCount = 0, highCount = 0, slowFor = 0, stepped = false;
function setRatio(r) {
  G.renderRatio = clamp(r, G.minRatio, G.maxRatio); engine.setHardwareScalingLevel(G.QUAL.scale / G.renderRatio);
  G.pipe.fxaaEnabled = (G.QL.fxaa && G.renderRatio < (G.QL.fxaaBelow || 1.5) && G.pipe.samples < 2) || G.params.has('nomsaa');
}
const SLOW = G.CONFIG.quality.slowFps;
/* a phone has three steps of its own (settings.js > quality.phoneSteps): slow even at its softest picture -> draw nearer; smooth at its sharpest -> draw
   farther. The step it settled on is remembered, so the next visit starts there. ?reach=0|1|2 holds one still for testing. */
const STEPS = G.QL.low ? G.CONFIG.quality.phoneSteps : null; let still = 0;
G.setReach = (i, keep) => { if (!STEPS) return; G.reach = clamp(i, 0, STEPS.length - 1); const S = STEPS[G.reach]; Object.assign(G.QUAL, S, { name: 'Lite' }); G.maxRatio = Math.max(G.minRatio, Math.min(S.ratio, window.devicePixelRatio || 1)); G.stepFloor = Math.max(G.minRatio, G.maxRatio - .5);   /* each step softens by at most half a pixel, then the next step draws nearer */ if (G.renderRatio > G.maxRatio) setRatio(G.maxRatio);
  G.updateCover(); G.updateTrees(); lowCount = highCount = 0; still = 0; if (keep) try { localStorage.setItem('almira.reach', G.reach); } catch (e) { } };
if (STEPS) { let v = parseInt(params.get('reach') ?? '', 10); if (Number.isNaN(v)) { v = 1; try { const k = parseInt(localStorage.getItem('almira.reach'), 10); if (k >= 0) v = k; } catch (e) { } } G.setReach(v); }
G.systems.add('holdStill', () => { G.holdStill(); G.systems.set('holdStill', { enabled: false }); }, { order: 98, every: 90 });
const FIXED = params.get('fixed');                                      // ?fixed=max|min : the picture stays at its sharpest or softest and nothing adapts (dev/perf-test.js)
if (FIXED) setRatio(FIXED === 'min' ? G.minRatio : G.maxRatio);
function perfStep(dt, frame) {
  if (FIXED) return;
  fpsT += dt; if (fpsT <= 2 || frame <= 120 || document.hidden) return; const f = engine.getFps(), base = G.baseScale * G.QUAL.scale;
  // too slow for ~10 s (and the player didn't pick this level themselves): switch off the costly effects now, start lighter next time
  if (!stepped && G.QL.source === 'auto' && G.qLevel > 0) {
    slowFor = f < SLOW ? slowFor + fpsT : Math.max(0, slowFor - fpsT);
    if (slowFor > 10) { stepped = true; G.sunLight.shadowEnabled = false; G.pipe.bloomEnabled = false; G.pipe.samples = 1;
      try { localStorage.setItem('almira.quality.auto', ['lite', 'balanced', 'full'][G.qLevel - 1]); } catch (e) { }
      if (G.hud && G.hud.offerLighter) G.hud.offerLighter(); }
  }
  const fpsT0 = fpsT; fpsT = 0;
  // sharpness follows the frame rate: a little less when it is slow, back up when there is room, never below minRatio
  const [lo, hi] = (STEPS && G.CONFIG.quality.phoneFps) || G.CONFIG.quality.targetFps || [30, 55];
  if (STEPS && !params.has('reach') && document.body.classList.contains('playing')) {
    const floor = G.stepFloor || G.minRatio;
    still = f < lo && G.renderRatio <= floor + .01 ? Math.min(0, still) - fpsT0 : f > hi && G.renderRatio >= G.maxRatio - .01 ? Math.max(0, still) + fpsT0 : 0;
    if (still < -5 && G.reach > 0) G.setReach(G.reach - 1, true); else if (still > 40 && G.reach < STEPS.length - 1 && !G.steppedBack) { G.setReach(G.reach + 1, true); G.steppedUp = G.clock; } else if (still < -3 && G.steppedUp) G.steppedBack = true; }
  if (f < lo) { highCount = 0; if (++lowCount >= 2 && G.renderRatio > (STEPS ? G.stepFloor || G.minRatio : G.minRatio) + .01) { lowCount = 0; setRatio(Math.max(STEPS ? G.stepFloor || G.minRatio : G.minRatio, G.renderRatio - (STEPS ? .25 : .15))); } }
  else if (f > hi) { lowCount = 0; if (++highCount >= 3 && G.renderRatio < G.maxRatio) { highCount = 0; setRatio(G.renderRatio + .1); } }
  else { lowCount = 0; highCount = 0; }
}

let frame = 0;
scene.onBeforeRenderObservable.add(() => {
  const dt = Math.min(engine.getDeltaTime() / 1000, .1); G.clock += dt; const t = G.clock; frame++;
  G.controls.step(dt);
  windStep(t);
  G.systems.run(t, dt, frame);
  perfStep(dt, frame);
});
engine.runRenderLoop(() => scene.render());
addEventListener('resize', () => engine.resize());
// the garden is shown when it is ready to look at. scene.executeWhenReady alone is not enough: it also waits on particle systems,
// and on some GPUs (Apple Metal) one of them never reports ready, which left the loading screen up forever over a running game.
// So: Babylon's own signal, OR every visible mesh + every shader ready (checked twice a second), OR 20 s at the latest.
let shown = false; const readyCbs = [];
G.whenReady = cb => { if (shown) setTimeout(cb, 0); else readyCbs.push(cb); };   // use this, not scene.executeWhenReady (see above)
function onReady(why) {
  if (shown) return; shown = true; setTimeout(() => readyCbs.splice(0).forEach(cb => cb()), 0);
  console.log('READY_MS ' + Math.round(performance.now()) + ' via=' + why + ' quality=' + G.QL.name + ' (' + G.QL.source + ', ' + G.QL.gpu + ') ' + JSON.stringify(window.__t));
  $('loading').classList.add('hide');
  // the start screen: its buttons appear once the garden is ready; links used for tests and screenshots begin at once
  if (['t', 'walk', 'notitle', 'storyshot', 'cam', 'at', 'atsp', 'specimen', 'hideui', 'validate'].some(k => params.has(k))) { G.begin(true); return; }
  let saved = null; try { if (!params.has('fresh')) saved = JSON.parse(localStorage.getItem('almira.story')); } catch (e) { }   // ?fresh=1 starts clean, like the story does
  const t = $('title'), b = $('begin'), c = $('cont');
  if (saved && saved.met) { c.hidden = false; b.innerHTML = 'Bag-ong sugod <small>new game</small>'; b.classList.add('quiet'); c.onclick = () => G.begin(); b.onclick = () => { try { localStorage.removeItem('almira.story'); localStorage.removeItem('almira.bayong'); localStorage.setItem('almira.savedAt', String(Date.now())); } catch (e) { } if (window.AlmiraCloud) window.AlmiraCloud.push(); setTimeout(() => location.reload(), 400); }; setTimeout(() => c.focus(), 50); }
  else { b.onclick = () => G.begin(); setTimeout(() => b.focus(), 50); }
  Promise.race([G.bodyReady || Promise.resolve(), new Promise(ok => setTimeout(ok, 20000))]).then(() => t.classList.add('ready'));   // "begin" appears once you have a body to walk in
}
// G.begin: the start screen fades, the HUD comes in, and whoever waited for the player (the story) starts
const beginCbs = []; G.began = false;
G.onBegin = cb => { if (G.began) setTimeout(cb, 0); else beginCbs.push(cb); };
G.begin = instant => { if (G.began) return; G.began = true; const t = $('title'); if (instant) t.style.display = 'none'; else { t.classList.add('hide'); setTimeout(() => { t.style.display = 'none'; }, 1600); }
  document.body.classList.add('playing'); if (G.audio && !instant) G.audio.start(); beginCbs.splice(0).forEach(cb => setTimeout(cb, 0)); };
addEventListener('keydown', e => { if (!G.began && shown && (e.code === 'Enter' || e.code === 'Space')) { const c = $('cont'); (c && !c.hidden ? c : $('begin')).click(); } });
scene.executeWhenReady(() => onReady('scene'));
const readyPoll = setInterval(() => {
  if (shown) { clearInterval(readyPoll); return; }
  if (performance.now() > 20000) { clearInterval(readyPoll); onReady('timeout'); return; }
  if (frame > 30 && engine.areAllEffectsReady() && scene.meshes.every(m => !m.isEnabled() || !m.isVisible || m.isReady(true))) { clearInterval(readyPoll); onReady('meshes'); }
}, 500);
G.applyTime(G.timeU); G.hud.showName();
if (params.has('hideui')) document.body.classList.add('noui');
if (params.has('notitle') && document.getElementById('title')) document.getElementById('title').style.display = 'none';   // archive renders: no title card
if (params.has('showkeys')) G.hud.toggleKeys();
window.__garden = G;
})();
