/* =====================================================================
   config/settings.js - every tunable number in one place
   Loaded before the engine; has no dependencies. engine.js exposes it as G.CONFIG.
   Change looks/feel here, not inside the modules.
   ===================================================================== */
window.GARDEN_CONFIG = {
  render: {
    maxPixelRatio: 2,                   // never render more than 2x CSS pixels (each quality level sets its own cap below)
    msaa: 4,                            // multisample anti-aliasing (geometry edges)
    fxaa: false,                        // FXAA smeared the whole picture (that was the blur); MSAA x4 handles the edges
    bloom: { threshold: .92, weight: .14, kernel: 32, scale: .4 },     // gentle: only real lights glow
    contrast: 1.04, exposure: 1, vignette: 1.0,
    shadows: { size: 2048, cascades: 3, lambda: .88, blend: .14, maxZ: 100, bias: .0035, normalBias: .022, darkness: .52 },
  },

  // Each wind material is one stiffness class (see engine/wind.js for the bend model):
  //   flex    : bend per unit wind; the offset grows with height^2 (a cantilever stem). Lower = stiffer.
  //   hz      : natural sway frequency (rad/s): stiff/tall things sway slowly, grass quickly
  //   maxBend : cap on sideways offset / height (.5 = about 30 degrees)
  //   flutter : small leaf tremble at the tips (metres)        hang: hangs below its attachment point
  //   fade    : [start, end] m - LOD fade just before the chunk/plant cull distance: hides the pop, removes nothing (thin-instanced meshes only)
  // Rough targets: a 1 m shrub tip moves ~3 cm in the breeze, ~15 cm in a gust; a palm crown ~0.3 m / ~1 m.
  wind: {
    materials: {
      shrub:  { flex: .05,  hz: 2.4, maxBend: .35, flutter: .01, fade: [78, 98] },  grass: { flex: .6, hz: 5.5, maxBend: .5, flutter: 0, fade: [62, 90] },
      wild:   { flex: .7,   hz: 4.5, maxBend: .45, flutter: .003, fade: [52, 78] }, palm:  { flex: .0032, hz: 1.0, maxBend: .22, flutter: .018 },
      banana: { flex: .02,  hz: 1.6, maxBend: .3, flutter: .03 },   tree:  { flex: .004, hz: .9, maxBend: .2, flutter: .018 },
      vine:   { flex: .04,  hz: 2.2, maxBend: .35, flutter: .02 },  hang:  { flex: .05, hz: 3.0, maxBend: .45, flutter: .02, hang: true },
      // wild plants (flora/wild-plants.js)
      low:    { flex: .8,   hz: 5.0, maxBend: .45, flutter: .004, fade: [44, 66] }, cosmos: { flex: .2, hz: 3.5, maxBend: .45, flutter: .012, fade: [52, 76] },
      cogon:  { flex: .2,   hz: 3.0, maxBend: .5, flutter: .012, fade: [92, 122] },  tall:  { flex: .06, hz: 2.2, maxBend: .4, flutter: .02 },
      fern:   { flex: .3,   hz: 2.5, maxBend: .4, flutter: .025, fade: [48, 70] },  pandan: { flex: .04, hz: 2.0, maxBend: .3, flutter: .02 },
      glory:  { flex: .2,   hz: 3.0, maxBend: .4, flutter: .02, fade: [44, 66] },
    },
    breeze: { base: .5, slow: .2, fast: .12, landBreeze: true },   // onshore sea breeze by day; turns offshore (and 35% weaker) at night
    gust: { every: [14, 36], len: [6, 11], amp: [.35, .85] },   // gusts swell and fade (sin^2), never snap
  },

  // The sea (world/sea.js). swells: [dirX, dirZ, wavelength m, amplitude m] - +x is toward the land.
  //   breakAt: where waves break (m from the shoreline, negative = seaward); shoal: how much they grow before breaking;
  //   swash: how high (m) the water sheet runs up the beach per swell
  sea: { swells: [[1, .15, 26, .30], [.95, -.35, 13, .15], [.7, .7, 7.5, .075], [1, -.1, 3.8, .04]], breakAt: -9, shoal: .35, swash: .16 },

  // Sound mix (audio/soundscape.js): ambience = sea, wind, leaves; animals = birds, hens, frogs; effects = your steps, splashes, rustling
  audio: { ambience: .45, animals: .7, effects: 1.6 },

  // The avatar (avatar/ikaw.js): Ikaw, about 1.60 m, in a sundress (Ikaw means “you”: no he or she in the story). Speeds in m/s (a real walk is ~1.4, a jog ~3, a run ~5).
  avatar: {
    face: { iris: '#5a3418', blush: .75, lashes: .0013, full: 1.05, studs: '#e0b04a', smile: .95, kind: .02, open: 1.24, style: 'braid', ribbon: '#fbf0dc', flower: '#d3302f' },            // Ikaw's face (avatar/face.js reads all of these)
    scale: 1.12, storyScale: .88, walk: 1.7, run: 4.2, accel: 9, decel: 12, airControl: .25, jump: 3.4, windup: .14, gravity: 9.81, radius: .3,
    eye: 1.5, third: { dist: 2.9, height: .3, lag: 10 }, wadeSlow: .6, maxWade: .8,
    skin: '#c4916c', hair: '#2a1b15', dress: '#ee9c8a', trim: '#fbf6ee', sandal: '#c39466', shoes: '#b8463c', lips: '#c4635c',   // morena skin, black hair, blush-coral sundress
  },

  // Level of detail: how far each detail level reaches (metres), what is culled. One tier per quality level (config/quality.js).
  //   d0: full-detail plants up to here (0 = never: the low-poly meshes only) · d1: medium detail · cull: nothing beyond · grass: ground cover reach
  //   trees: multiplies each tree's own LOD distances · scale: render resolution divisor (1 = native, capped by maxPixelRatio)
  lodTiers: [
    { name: 'Lite',     d0: 0,  d1: 9,  cull: 40, grass: 26, trees: .55, shadow: false, bloom: false, scale: 1 },
    { name: 'Balanced', d0: 0,  d1: 16, cull: 58, grass: 40, trees: .8,  shadow: true,  bloom: true,  scale: 1 },
    { name: 'Full',     d0: 11, d1: 26, cull: 84, grass: 58, trees: 1,   shadow: true,  bloom: true,  scale: 1 },
  ],

  // Quality levels (config/quality.js picks one before anything is built; the player can change it in the bar).
  //   density: how many plants, leaves and ground-cover tufts are grown (1 = all) · lowPoly: build even the "near" plant meshes at the low level
  //   maxPixelRatio / msaa / shadowSize / cascades override render.* above
  //   Sharpness comes first: the picture is drawn at the screen's own pixel density (up to maxPixelRatio) and only lowered, a little at
  //   a time, when the frame rate really drops (game/loop.js), never below minPixelRatio. The savings come from fewer plants, low-poly
  //   meshes and lighter shadows instead. fxaa is only used while the picture is drawn below 1.5x (above that it smears more than it helps).
  quality: {
    levels: [
      { density: .35, lowPoly: true,  maxPixelRatio: 1.5, minPixelRatio: .85, msaa: 1, fxaa: true,  shadowSize: 1024, cascades: 1 },
      { density: .55, lowPoly: true,  maxPixelRatio: 2,   minPixelRatio: 1,   msaa: 2, fxaa: false, shadowSize: 1024, cascades: 2 },
      { density: 1,   lowPoly: false, maxPixelRatio: 2,   minPixelRatio: 1,   msaa: 4, fxaa: false, shadowSize: 2048, cascades: 3 },
    ],
    // Lite on a phone or tablet (?phone=1 to try it on a computer): its own low-poly garden (low: the simplest model of every plant, coarser land and sea,
    // half the butterflies). Sharp first: a phone's screen has 2 to 3 pixels per point, and below about 1.25 the picture is visibly soft and its
    // edges jagged (it was 0.75 to 1.5 until 2026-12-28, and players saw a blurry, pixelated garden). The savings come from drawing less far, not
    // from fewer pixels. A light edge-smoothing pass (FXAA) runs while the picture is drawn below 2 x. Why and how: docs/architecture/MOBILE.md
    phone: { low: true, density: .2, maxPixelRatio: 2.5, minPixelRatio: 1.25, fxaa: true, fxaaBelow: 2.01 },
    // how far a phone draws. It starts at the middle step and moves by itself with the frame rate (game/loop.js); `ratio` is its sharpest picture
    phoneSteps: [
      { name: 'Near', d1: 0, cull: 17, grass: 5,  trees: .2, life: 14, ratio: 1.5 },
      { name: 'Mid',  d1: 0, cull: 26, grass: 12, trees: .3, life: 22, ratio: 2 },
      { name: 'Far',  d1: 0, cull: 40, grass: 24, trees: .5, life: 34, ratio: 2.5 },
    ],
    targetFps: [30, 55], // below the first: draw a little less sharp; above the second: a little sharper again (the frame rate decides, not a guess)
    phoneFps: [40, 55],   // the same two on a phone, where it starts lighter and has further to go
    slowFps: 24,          // below this for ~10 s: drop to the next lighter level (remembered for the next visit)
  },

  // Time of day keyframes (fogD = exponential-squared fog density: ~7% haze at 40 m, ~38% at 100 m by day)
  //   0 = buntag, .2 = udto, .45 = hapon, .7 = kilumkilom, 1 = gabii
  timeNames: [[0, 'Buntag'], [.2, 'Udto'], [.45, 'Hapon'], [.7, 'Kilumkilom'], [1, 'Gabii']],
  timeKeys: [
    [0,   { zen: '#3a7fd0', hor: '#ffd9b0', grd: '#9bb09a', sunEl: 24, sunAz: 12, sunCol: '#ffe2b8', sunI: 1.75, hemiD: '#b8cff0', hemiG: '#6f8a52', hemiI: .92, fog: '#e9dccb', fogD: .007, cloud: '#fff2e6', cloudK: .85, moonI: 0, exp: 1.0, night: 0, deep: '#0f7aa0', shal: '#43c0b4' }],
    [.2,  { zen: '#2b78cf', hor: '#a9d3ef', grd: '#8fae96', sunEl: 64, sunAz: 100, sunCol: '#fff1d4', sunI: 1.9, hemiD: '#b4cdf0', hemiG: '#6e8450', hemiI: .88, fog: '#b9d6ea', fogD: .006, cloud: '#ffffff', cloudK: .9, moonI: 0, exp: 1.0, night: 0, deep: '#0f6f93', shal: '#2fb7b0' }],
    [.45, { zen: '#27498a', hor: '#ff9a55', grd: '#7a5b45', sunEl: 13, sunAz: 188, sunCol: '#ffb15c', sunI: 2.0, hemiD: '#98a6cc', hemiG: '#6a7a42', hemiI: .88, fog: '#e6a273', fogD: .0078, cloud: '#ff9e72', cloudK: 1.0, moonI: 0, exp: 1.0, night: 0, deep: '#124a6e', shal: '#3fa59c' }],
    [.7,  { zen: '#25306e', hor: '#e0617f', grd: '#4a3a4c', sunEl: -1, sunAz: 192, sunCol: '#ff6a4a', sunI: .5,  hemiD: '#6a6aa8', hemiG: '#3a3a48', hemiI: .58, fog: '#a8587a', fogD: .0092, cloud: '#ff7a8a', cloudK: 1.0, moonI: .25, exp: 1.1, night: .45, deep: '#14274f', shal: '#2d5a78' }],
    [1,   { zen: '#040919', hor: '#17284c', grd: '#0d131c', sunEl: -14, sunAz: 195, sunCol: '#ff7a40', sunI: 0,  hemiD: '#3b4c8a', hemiG: '#1a2438', hemiI: .5,  fog: '#0f1a30', fogD: .0102, cloud: '#27325a', cloudK: .55, moonI: .8, exp: 1.3, night: 1, deep: '#050d20', shal: '#0d2038' }],
  ],
};
