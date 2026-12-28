/* =====================================================================
   story/karilyo.js - the tales as a karilyo: a Visayan shadow play, paper puppets behind a lamp-lit cloth (on by default with the story)
   The karilyo (carillo) was played in Visayan and Tagalog towns with cut-out figures between an oil lamp and a sheet; we keep its look:
   warm cloth, dark silhouettes with soft edges, a lamp that breathes, figures that slide and bob like held puppets.
   It shows over the garden (top of the screen) while the tale's lines play as subtitles below; each line moves the play one beat on.
     G.karilyo.open(id, tale)   G.karilyo.beat(i)   G.karilyo.close()
   A scene: { actors: { name: { draw, x, y, s, a } }, beats: [ { name: { x, y, s, a, r, f }, ... }, ... ], sky? }
   x, y in a 16:9 stage (0..16, 0..9, y down; the ground line at 7.6), s scale, a opacity, r tilt, f a free 0..1 the drawing uses (bloom, bow).
   Figures are drawn from simple shapes (no image files): fast, and in the game's plain, low-detail style.
   ===================================================================== */
(() => {
const el = document.createElement('div'); el.id = 'karilyo'; el.innerHTML = '<div class="frame"><canvas></canvas><div class="ttl"></div></div>';
document.body.appendChild(el);
const cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), ttl = el.querySelector('.ttl');
const INK = 'rgba(38,22,12,.94)', LIT = 'rgba(255,226,168,.92)';
const lit = (c, x, y, w, h) => { const f = c.fillStyle; c.fillStyle = LIT; c.fillRect(x, y, w, h); c.fillStyle = f; };   // a window or door with the lamp behind it
let scene = null, actors = {}, raf = 0, t0 = 0, lastT = 0, open = false;

/* ---------- the puppets: each draws itself at the origin, standing on y = 0, about 2.2 units tall at s = 1 ---------- */
const P = {
  person(c, o) {                                                                        // o.f: 0 standing ... 1 kneeling; o.veil, o.crown, o.skirt, o.kid, o.arm (-1..1 reach)
    const k = o.kid ? .62 : 1, kneel = o.f || 0, h = (2.1 - kneel * .7) * k;
    c.beginPath(); c.ellipse(0, -h + .18 * k, .17 * k, .2 * k, 0, 0, 7); c.fill();                                         // head
    if (o.veil) { c.beginPath(); c.moveTo(-.22 * k, -h + .05); c.quadraticCurveTo(0, -h - .32 * k, .22 * k, -h + .05); c.lineTo(.42 * k, -.05); c.lineTo(-.42 * k, -.05); c.closePath(); c.fill(); return; }
    if (o.crown) { c.beginPath(); c.moveTo(-.16, -h - .02); for (let i = 0; i < 5; i++) c.lineTo(-.16 + i * .08, -h - (i % 2 ? .06 : .22)); c.lineTo(.16, -h - .02); c.fill(); }
    c.beginPath(); c.moveTo(-.12 * k, -h + .38 * k); c.lineTo(.12 * k, -h + .38 * k);                                    // body: a dress or a tunic
    if (o.skirt) { c.lineTo(.36 * k, -.04); c.lineTo(-.36 * k, -.04); } else { c.lineTo(.2 * k, -h * .42); c.lineTo(.13 * k, -.02); c.lineTo(.03 * k, -.02); c.lineTo(0, -h * .38); c.lineTo(-.03 * k, -.02); c.lineTo(-.13 * k, -.02); c.lineTo(-.2 * k, -h * .42); }
    c.closePath(); c.fill();
    const arm = o.arm || 0; c.lineWidth = .09 * k; c.lineCap = 'round'; c.strokeStyle = INK;                              // arms: one reaches out with o.arm
    c.beginPath(); c.moveTo(-.12 * k, -h + .45 * k); c.lineTo(-.24 * k, -h * .48); c.stroke();
    c.beginPath(); c.moveTo(.12 * k, -h + .45 * k); c.lineTo(.12 * k + .5 * k * arm, -h + .45 * k + (.55 - .5 * Math.abs(arm)) * k); c.stroke();
  },
  tree(c, o) {                                                                          // o.f: how grown (0..1); o.flowers: star flowers that bow (o.bow)
    const g = o.f ?? 1; if (g <= .01) return; c.save(); c.scale(g, g);
    c.beginPath(); c.moveTo(-.12, 0); c.quadraticCurveTo(-.05, -1.2, -.08, -2.1); c.lineTo(.08, -2.1); c.quadraticCurveTo(.05, -1.2, .12, 0); c.fill();
    for (const [x, y, r] of [[0, -2.6, .75], [-.6, -2.2, .55], [.6, -2.25, .55], [-.25, -3.1, .5], [.35, -3.05, .5]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    if (o.flowers) { c.fillStyle = o.flowerInk || 'rgba(255,232,170,.9)'; for (let i = 0; i < 11; i++) { const x = Math.sin(i * 2.4) * .8, y = -2.4 + Math.cos(i * 1.7) * .55; P.star(c, x, y + (o.bow || 0) * .12, .13, o.bow || 0); } }
    c.restore();
  },
  star(c, x, y, r, bow) { c.save(); c.translate(x, y); c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + bow * .5, l = r * (1 + bow * (i % 2 ? .9 : 0)); c.moveTo(0, 0); c.lineTo(Math.cos(a) * l * .35, Math.sin(a) * l + bow * l * .6); c.lineTo(Math.cos(a + .25) * l, Math.sin(a + .25) * l + bow * l); } c.closePath(); c.fill(); c.restore(); },
  hut(c) { c.beginPath(); c.moveTo(-1.3, -1.4); c.lineTo(0, -2.6); c.lineTo(1.3, -1.4); c.closePath(); c.fill(); c.fillRect(-1, -1.45, 2, 1.45); for (const x of [-.9, .9]) c.fillRect(x - .05, -1.5, .1, 1.5); lit(c, -.3, -1.1, .6, 1.1); },
  palace(c) { c.fillRect(-2, -2, 4, 2); for (const x of [-2, -1, 0, 1]) c.fillRect(x + .1, -2.35, .5, .35); c.beginPath(); c.moveTo(-.6, -2.4); c.quadraticCurveTo(0, -3.6, .6, -2.4); c.fill(); lit(c, -1.6, -1.5, .5, .7); lit(c, 1.1, -1.5, .5, .7); lit(c, -.35, -1, .7, 1); },
  bush(c, o) { const g = o.f ?? 1; c.save(); c.scale(g, g); for (const [x, y, r] of [[0, -.5, .55], [-.45, -.35, .4], [.45, -.35, .42], [0, -.9, .35]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    if (o.bloom) { c.fillStyle = `rgba(250,246,220,${.9 * o.bloom})`; for (let i = 0; i < 14; i++) { const a = i * 2.39, rr = .2 + (i % 5) * .1; c.beginPath(); c.arc(Math.cos(a) * rr, -.55 + Math.sin(a) * rr * .8, .06, 0, 7); c.fill(); } } c.restore(); },
  moon(c, o) { c.fillStyle = 'rgba(255,248,225,.92)'; c.beginPath(); c.arc(0, 0, .55, 0, 7); c.fill(); if (o.f) { c.fillStyle = INK; c.beginPath(); c.arc(.25, -.1, .5, 0, 7); c.fill(); } },
  sun(c) { c.fillStyle = 'rgba(255,214,140,.95)'; c.beginPath(); c.arc(0, 0, .6, 0, 7); c.fill(); },
  bird(c, o) { const w = Math.sin((o.time || 0) * 9) * .35; c.beginPath(); c.moveTo(-.9, -w); c.quadraticCurveTo(-.4, -.25, 0, 0); c.quadraticCurveTo(.4, -.25, .9, -w); c.lineTo(.3, .1); c.lineTo(0, .3); c.lineTo(-.3, .1); c.closePath(); c.fill(); },
  hen(c, o) { const p = Math.sin((o.time || 0) * 7) * .08 * (o.f || 0); c.beginPath(); c.ellipse(0, -.4, .45, .32, -.2, 0, 7); c.fill(); c.beginPath(); c.arc(.42, -.75 + p, .16, 0, 7); c.fill(); c.beginPath(); c.moveTo(.56, -.78 + p); c.lineTo(.72, -.72 + p); c.lineTo(.56, -.68 + p); c.fill(); c.beginPath(); c.moveTo(-.4, -.5); c.lineTo(-.7, -.85); c.lineTo(-.55, -.4); c.fill(); c.lineWidth = .05; c.strokeStyle = INK; c.beginPath(); c.moveTo(-.05, -.1); c.lineTo(-.1, 0); c.moveTo(.1, -.1); c.lineTo(.12 + p, 0); c.stroke(); },
  rooster(c, o) { P.hen(c, o); c.beginPath(); c.moveTo(.32, -.9); c.lineTo(.4, -1.08); c.lineTo(.47, -.92); c.lineTo(.55, -1.06); c.lineTo(.58, -.88); c.fill(); c.beginPath(); c.moveTo(-.4, -.55); c.quadraticCurveTo(-1, -1.3, -.8, -.4); c.fill(); },
  turtle(c, o) { const h = o.house ? 1 : 0; c.beginPath(); c.ellipse(0, -.3, .7, .35, 0, 3.14, 6.283); c.fill(); c.beginPath(); c.arc(.78, -.22, .15, 0, 7); c.fill(); for (const x of [-.45, .45]) c.fillRect(x - .08, -.15, .16, .15);
    if (h) { c.beginPath(); c.moveTo(-.55, -.6); c.lineTo(0, -1.15); c.lineTo(.55, -.6); c.closePath(); c.fill(); c.fillRect(-.42, -.65, .84, .3); } },
  monkey(c, o) { c.beginPath(); c.arc(0, -1.3, .22, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, -.75, .25, .4, 0, 0, 7); c.fill(); c.lineWidth = .08; c.strokeStyle = INK; c.lineCap = 'round'; c.beginPath(); c.moveTo(.2, -.95); c.lineTo(.55, -1.25 + .1 * Math.sin((o.time || 0) * 3)); c.moveTo(-.1, -.4); c.lineTo(-.2, 0); c.moveTo(.1, -.4); c.lineTo(.2, 0); c.moveTo(-.2, -.6); c.quadraticCurveTo(-.9, -.5, -.7, -1.1); c.stroke(); },
  waves(c, o) { c.beginPath(); c.moveTo(-9, 0); for (let x = -9; x <= 9; x += .5) c.lineTo(x, -.25 - .2 * Math.sin(x * 1.3 + (o.time || 0) * 2)); c.lineTo(9, .6); c.lineTo(-9, .6); c.fill(); },
  flame(c, o) { c.fillStyle = `rgba(255,170,80,${.85 * (o.a ?? 1)})`; for (let i = 0; i < 5; i++) { const x = (i - 2) * .22, h = .6 + .3 * Math.sin((o.time || 0) * 11 + i * 2); c.beginPath(); c.moveTo(x - .15, 0); c.quadraticCurveTo(x, -h * 1.4, x + .15, 0); c.fill(); } },
  dots(c, o) { c.fillStyle = o.dotInk || 'rgba(255,240,200,.85)'; for (let i = 0; i < 16; i++) { const a = i * 2.39 + (o.time || 0) * .7, r = .3 + (i % 6) * .25; c.beginPath(); c.arc(Math.cos(a) * r * 1.4, Math.sin(a) * r * .7 - .6 - ((o.time || 0) * .25 + i * .3) % 1.6, .05, 0, 7); c.fill(); } },
  ground(c) { c.beginPath(); c.moveTo(-9, 0); for (let x = -9; x <= 9; x += 1) c.lineTo(x, -.08 * Math.sin(x * 2.1)); c.lineTo(9, 2); c.lineTo(-9, 2); c.fill(); },
};

/* ---------- the plays (the tale's lines in story-data.js; one beat per line) ---------- */
const A = (draw, x, y = 7.6, s = 1, more = {}) => Object.assign({ draw, x, y, s, a: 1, r: 0, f: 0 }, more);
const SCENES = {
  // Ylang, the binukot (Alburo, "Ylang-Ylang"): kept in her room, veiled; she steps out, a young man holds her, she becomes a fragrant tree
  binukot: { sky: ['#f7dfae', '#b98a52'], actors: { ground: A('ground', 8), moon: A('moon', 13, 1.7, .9), hut: A('hut', 4.6), girl: A('person', 4.6, 7.6, 1, { veil: true }), man: A('person', 15, 7.6, 1.05, { a: 0 }), tree: A('tree', 7.6, 7.6, 1, { flowers: true, f: 0 }), dots: A('dots', 7.6, 5.6, 1, { a: 0 }) },
    beats: [{}, { girl: { x: 4.6 } }, { moon: { x: 12, y: 1.4 }, girl: { x: 5 } }, { girl: { x: 7.6, veil: false, skirt: true }, man: { x: 9.1, a: 1, arm: -1 } },
      { girl: { a: 0 }, tree: { f: 1 }, man: { x: 10.4, arm: 0 }, dots: { a: 1 } }, { tree: { bow: .9 } }, { man: { a: 0, x: 13 }, tree: { bow: 1 }, dots: { a: .7 } }] },
  // the queen of the night (Alburo, "Dama de Noche"): the king turns away; the wife scatters perfume each night, wastes away; a plant grows there
  dama: { sky: ['#e9c995', '#7a5232'], actors: { ground: A('ground', 8), moon: A('moon', 13.5, 1.6, .8), palace: A('palace', 5), king: A('person', 7.2, 7.6, 1.1, { crown: true }), wife: A('person', 5, 7.6, .95, { skirt: true }), dots: A('dots', 5.6, 6.2, 1, { a: 0 }), bush: A('bush', 8.2, 7.6, 1.2, { f: 0 }), sun: A('sun', 2, 9.5, 1) },
    beats: [{ king: { x: 6.6 } }, { king: { x: 15.5, a: 0 } }, { wife: { arm: 1 }, dots: { a: 1 } }, { wife: { f: 1, arm: 0 }, dots: { a: .3 } }, { wife: { a: 0 }, bush: { f: 1 }, dots: { a: 0 } },
      { bush: { bloom: 1 }, dots: { x: 8.2, y: 6.6, a: 1 }, moon: { y: 1.2 } }, { sun: { y: 2.2 }, moon: { a: .2 }, bush: { bloom: .25 }, dots: { a: .2 } }] },
  // why the rooster crows (Cebuano Folktales 1, ed. Alburo): a soldier keeping watch sleeps past dawn and is made the bird that wakes the world
  sunoy: { sky: ['#f2d4a2', '#9a6a3a'], actors: { ground: A('ground', 8), moon: A('moon', 12.5, 1.8, .8), soldier: A('person', 6, 7.6, 1.05), sun: A('sun', 3, 9.8), rooster: A('rooster', 6, 7.6, 1.5, { a: 0 }) },
    beats: [{}, { soldier: { f: .9 } }, { sun: { y: 2.6 }, moon: { a: 0 } }, { soldier: { a: 0 }, rooster: { a: 1, f: 1 } }, { rooster: { s: 1.7, r: -.15 } }] },
  // why the turtle carries his house (Cebuano Folktales 1, ed. Alburo): the sea takes his house, a firefly burns the next; the monkey's advice
  bao: { sky: ['#f0d8a8', '#8a6a42'], actors: { waves: A('waves', 8, 8.2, 1, { a: 0 }), ground: A('ground', 8), hut: A('hut', 9, 7.6, .7), turtle: A('turtle', 6, 7.6, 1), flame: A('flame', 9, 7.6, 1, { a: 0 }), monkey: A('monkey', 13.5, 7.6, 1.1, { a: 0 }) },
    beats: [{}, { waves: { a: 1, y: 7.4 }, hut: { a: 0 } }, { waves: { a: 0, y: 8.6 }, hut: { a: 1 }, flame: { a: 1 } }, { hut: { a: 0 }, flame: { a: 0 }, monkey: { a: 1, x: 11.5 } }, { turtle: { house: true, x: 7 }, monkey: { x: 12 } }, { turtle: { x: 3.5 } }] },
  // the hawk and the hen (Visayan, Cole 1916): a ring lent, thrown away; the hens scratch for it to this day
  hens: { sky: ['#f4dcaa', '#a77a48'], actors: { ground: A('ground', 8), hawk: A('bird', 12, 2.5, 1), hen: A('hen', 6, 7.6, 1.5), chick: A('hen', 8, 7.6, .8, { a: 0 }) },
    beats: [{ chick: { a: 1 } }, { hawk: { x: 7.2, y: 5.2 } }, { hawk: { x: 15, y: 1.2 }, hen: { f: 1 } }, { hen: { x: 5.2, f: 1 }, chick: { x: 7.4, f: 1 } }] },
  // the firefly (Eugenio 1996, versions differ): a maiden from the sky stays, her lights in the trees
  alitaptap: { sky: ['#d9b27a', '#4a3020'], actors: { ground: A('ground', 8), tree: A('tree', 11, 7.6, 1.1, { f: 1 }), girl: A('person', 7, 3, 1, { skirt: true, a: 0 }), dots: A('dots', 10.6, 5.2, 1.2, { a: 0, dotInk: 'rgba(210,255,140,.95)' }) },
    beats: [{ dots: { a: .4 } }, { dots: { a: 1 } }, { girl: { a: 1, y: 7.6 } }, { girl: { a: 0 }, dots: { x: 9.5, a: 1 } }] },
};

/* ---------- playing ---------- */
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function size() { const w = Math.min(640, innerWidth * .86, innerHeight * .46 * 16 / 9), h = w * 9 / 16, d = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
addEventListener('resize', () => { if (open) size(); });
function draw(now) {
  raf = open ? requestAnimationFrame(draw) : 0; const t = (now - t0) / 1000, dt = Math.min(.25, (now - (lastT || now)) / 1000); lastT = now;
  const W = cv.width, H = cv.height, u = W / 16, flick = .93 + .05 * Math.sin(t * 7.3) + .03 * Math.sin(t * 17.1);       // the lamp breathes
  const [a, b] = scene.sky, g = ctx.createRadialGradient(W * .5, H * .55, H * .1, W * .5, H * .55, W * .62); g.addColorStop(0, a); g.addColorStop(1, b);
  ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = `rgba(30,15,5,${(1 - flick) * 2.2})`; ctx.fillRect(0, 0, W, H);
  for (const k in actors) { const o = actors[k];
    o.k = Math.min(1, (o.k ?? 1) + dt / 1.1); const e = ease(o.k);                                                       // every beat glides over ~1 s
    for (const p of ['x', 'y', 's', 'a', 'r', 'f', 'bow', 'arm', 'bloom']) if (o['_' + p] !== undefined) o[p] = o['_' + p + '0'] + (o['_' + p] - o['_' + p + '0']) * e;
    if ((o.a ?? 1) < .01) continue;
    ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(o.x * u, (o.y + .03 * Math.sin(t * 1.7 + o.x)) * u); ctx.rotate((o.r || 0) + .015 * Math.sin(t * 1.3 + o.x * 2)); ctx.scale(o.s * u * .9, o.s * u * .9);   // held puppets bob and sway
    ctx.fillStyle = INK; ctx.shadowColor = 'rgba(20,8,0,.55)'; ctx.shadowBlur = u * .25; o.time = t; P[o.draw](ctx, o); ctx.restore(); }
  const v = ctx.createRadialGradient(W * .5, H * .5, H * .35, W * .5, H * .5, W * .7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(25,12,4,.55)'); ctx.globalAlpha = 1; ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);   // the cloth's edge in shadow
}
function set(state) { for (const k in state) { const o = actors[k]; if (!o) continue; o.k = 0;
  for (const p in state[k]) { if (typeof state[k][p] === 'number') { o['_' + p + '0'] = o[p] ?? (p === 'a' || p === 's' ? 1 : 0); o['_' + p] = state[k][p]; } else o[p] = state[k][p]; } } }
G.karilyo = {
  scenes: SCENES,
  open(id, tale) { const S0 = SCENES[id]; if (!S0 || G.params.has('nokarilyo')) return; scene = S0; actors = {}; for (const k in S0.actors) actors[k] = Object.assign({}, S0.actors[k]);
    ttl.textContent = tale ? tale.title + (tale.ten ? ' · ' + tale.ten : '') : ''; size(); open = true; el.classList.add('on'); t0 = performance.now(); lastT = 0; if (!raf) raf = requestAnimationFrame(draw); },
  beat(i) { if (!open || !scene) return; const b = scene.beats[i]; if (b) set(b); },
  close() { open = false; el.classList.remove('on'); },
  isOpen: () => open,
};
})();
