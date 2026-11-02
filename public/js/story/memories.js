/* =====================================================================
   story/memories.js - remembering at the breakfast table (loaded only with ?story=1)
   While Lola and Ikaw remember their childhoods, a memory floats up over the table: a soft glass bubble with a tiny diorama
   inside, in the garden's own low-poly style but faded to sepia like an old photograph. It swells in on a spring, turns slowly,
   bobs, and drifts up and away when the talk moves on.
     G.memories.show(id)   'sampaguita' (Lola as a girl selling garlands at the church with her mother)
                           'duyan'      (little Ikaw asleep in the duyan by the santan, Lola's shawl over her)
     G.memories.hide()     G.memories.breakfast() -> the remembering lines (with the bubbles cued between them)
   ===================================================================== */
(() => {
const { B, V3, C3, MB, rgb, shade, mixA, scene } = G, PH = G.physics;
const SEP = c => { const g = c[0] * .3 + c[1] * .59 + c[2] * .11; return mixA(c, [g * 1.08 + .06, g * .92 + .04, g * .7], .55); };   // faded toward sepia, colours still there
const col = hex => () => SEP(rgb(hex));
const glass = G.mat('memGlass', { diffuse: new C3(1, .95, .85), emissive: new C3(.25, .2, .14), specular: new C3(.6, .55, .5), power: 64, alpha: .14 });
{ const f = new B.FresnelParameters(); f.bias = .1; f.power = 2.2; f.leftColor = new C3(1, .9, .7); f.rightColor = C3.Black(); glass.emissiveFresnelParameters = f; const o = new B.FresnelParameters(); o.bias = .25; o.power = 2; o.leftColor = C3.White(); o.rightColor = new C3(.15, .15, .15); glass.opacityFresnelParameters = o; }
const inner = G.mat('memInner', { emissive: new C3(.35, .28, .2), specular: C3.Black() });   // the diorama glows a little, like something remembered
const person = (mb, x, z, h, dress, hair, basket) => {                                       // a tiny figure: dress cone, head, hair
  mb.grid(10, 3, (u, v) => { const a = u * 6.283, r = (.05 + .03 * v) * h; return [x + Math.cos(a) * r, (.32 - v * .3) * h, z + Math.sin(a) * r]; }, col(dress));
  mb.ellipsoid(x, .4 * h, z, .045 * h, .05 * h, .045 * h, 8, 6, col('#b07a56')); mb.ellipsoid(x, .43 * h, z - .01 * h, .05 * h, .045 * h, .05 * h, 8, 6, col(hair));
  if (basket) { mb.grid(10, 2, (u, v) => { const a = u * 6.283, r = .035 + .01 * v; return [x + .07 * h + Math.cos(a) * r, .14 * h + v * .04, z + Math.sin(a) * r]; }, col('#c9a464')); for (let k = 0; k < 6; k++) mb.ellipsoid(x + .07 * h + Math.cos(k) * .02, .19 * h, z + Math.sin(k) * .02, .01, .008, .01, 5, 4, col('#fbf8ef')); }
};
const SCENES = {
  sampaguita: mb => {                                                                          // a churchyard: the facade with its bell, a mother and a girl with a basket of garlands
    mb.grid(24, 2, (u, v) => { const a = u * 6.283, r = .2 * (1 - v); return [Math.cos(a) * r, 0, Math.sin(a) * r]; }, col('#bfa47a'));
    const box = (x0, y0, z0, x1, y1, z1, c) => { for (const [o, p, q] of [[[x0, y0, z1], [x1, y0, z1], [x0, y1, z1]], [[x1, y0, z0], [x0, y0, z0], [x1, y1, z0]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z0]], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z1]], [[x0, y1, z1], [x1, y1, z1], [x0, y1, z0]]]) mb.grid(1, 1, (u, v) => [o[0] + (p[0] - o[0]) * u + (q[0] - o[0]) * v, o[1] + (p[1] - o[1]) * u + (q[1] - o[1]) * v, o[2] + (p[2] - o[2]) * u + (q[2] - o[2]) * v], col(c)); };
    box(-.12, 0, -.15, .12, .2, -.1, '#e8dcc0'); mb.grid(6, 1, (u, v) => { const x = -.13 + u * .26; return [x, .2 + (1 - Math.abs(u * 2 - 1)) * .06 + v * .005, -.1]; }, col('#d8ccb0'));   // facade, pediment
    box(-.03, 0, -.099, .03, .09, -.095, '#4a3424'); box(-.03, .2, -.14, .03, .3, -.11, '#e8dcc0'); mb.ellipsoid(0, .25, -.105, .012, .014, .006, 6, 4, col('#c9a64a'));   // door, belfry, bell
    person(mb, -.06, .05, .9, '#6a5a8a', '#2a2018', false); person(mb, .05, .06, .6, '#d8a0a8', '#2a2018', true);
  },
  duyan: mb => {                                                                               // two palms, a duyan between them, a small child asleep under a shawl, red santan
    mb.grid(24, 2, (u, v) => { const a = u * 6.283, r = .2 * (1 - v); return [Math.cos(a) * r, 0, Math.sin(a) * r]; }, col('#7a9a5a'));
    for (const x of [-.15, .15]) { mb.tube([new V3(x, 0, -.02), new V3(x * .95, .15, -.02), new V3(x * .9, .3, -.02)], [.014, .009], 6, col('#7a6a52')); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; mb.tube([new V3(x * .9, .3, -.02), new V3(x * .9 + Math.cos(a) * .08, .27, -.02 + Math.sin(a) * .08)], .004, 3, col('#5a8a3a')); } }
    mb.grid(12, 3, (u, v) => { const x = -.13 + u * .26; return [x, .17 - .07 * Math.sin(Math.PI * u), -.04 + v * .05]; }, (u, v) => SEP(rgb(['#e0522a', '#f4e6c0', '#2a7a8a'][Math.floor(v * 3) % 3])));   // the striped cloth
    mb.ellipsoid(0, .11, -.015, .06, .022, .025, 8, 6, col('#b8443c')); mb.ellipsoid(-.065, .115, -.015, .02, .02, .02, 6, 5, col('#b07a56'));   // the child under Lola's shawl
    for (let k = 0; k < 9; k++) mb.ellipsoid(.08 + (k % 3) * .02, .03 + Math.floor(k / 3) * .012, .1 + (k % 2) * .015, .01, .008, .01, 5, 4, col('#e8452c'));   // santan clusters
    for (let k = 0; k < 4; k++) mb.ellipsoid(.1 + k * .012, .015, .11, .02, .015, .02, 6, 4, col('#3f7a3a'));
  },
};
const built = {};
function bubble(id) {
  if (built[id]) return built[id];
  const root = new B.TransformNode('mem_' + id, scene), sphere = B.MeshBuilder.CreateSphere('memBubble', { diameter: .52, segments: 20 }, scene);
  sphere.material = glass; sphere.parent = root; sphere.isPickable = false; sphere.alphaIndex = 10;
  const mb = new MB(); SCENES[id](mb); const d = mb.build('memScene_' + id, inner); d.parent = root; d.position.y = -.13; d.isPickable = false;
  root.setEnabled(false); return built[id] = { root, d, k: PH.spring(0), on: false, rise: 0 };
}
let cur = null; const _p = new V3();
function anchor() {                                                                            // over the table, between Lola and Ikaw, a little toward the camera
  const L = G.lola, A = G.avatar; L.head.computeWorldMatrix(true); const lh = L.head.getAbsolutePosition(), ih = A && A.active ? new V3(A.x, A.y + 1.35 * (A.root.scaling.y || 1), A.z) : lh;
  return V3.Lerp(lh, ih, .5).add(new V3(0, .42, 0));
}
G.memories = {
  show(id) { if (cur && cur.on) G.memories.hide(); const b = bubble(id); b.root.position.copyFrom(anchor()); b.base = b.root.position.clone(); b.on = true; b.rise = 0; b.k.x = 0; b.k.v = 0; b.root.setEnabled(true); cur = b; },
  hide() { if (cur) cur.on = false; },
  // the remembering, cued between the lines (functions in a say() queue run when they are reached)
  breakfast() { const show = id => () => G.memories.show(id);
    return [show('sampaguita'),
      ['Lola Almira', 'Kaniadto, bata pa ko, mamupo mi ug sampaguita sa akong inahan, ug ibaligya sa simbahan.', 'When I was small, my mother and I picked sampaguita and sold it at the church.'],
      ['Lola Almira', 'Singko sentimos ang usa ka kuwintas. Igo na para sa pan de sal.', 'Five centavos a garland. Enough for pan de sal.'],
      ['Ikaw', 'Mao diay nga kahibalo ka mohikay bisan dili na ka makakita.', 'So that is why you can thread them even now that you cannot see.'],
      show('duyan'),
      ['Ikaw', 'Ako, ang akong nahinumdoman, ang duyan. Gisuyop nako ang santan samtang nag-uyog.', 'What I remember is the duyan. I sucked santan while it swung.'],
      ['Lola Almira', 'Ug natulog ka didto hangtod sa kilumkilom. Gitabonan tika sa akong panyo.', 'And you slept there until dusk. I covered you with my shawl.'],
      () => G.memories.hide()]; },
};
G.systems.add('memories', (t, dt) => {
  for (const id in built) { const b = built[id]; if (!b.root.isEnabled()) continue;
    PH.stepSpring(b.k, b.on ? 1 : 0, b.on ? 7 : 4, b.on ? .55 : 1, dt);                       // swells in with a little overshoot, shrinks away softly
    if (!b.on) b.rise += dt * .25; const s = Math.max(0, b.k.x);
    b.root.scaling.setAll(s); b.root.position.set(b.base.x, b.base.y + .03 * Math.sin(t * 1.3) + b.rise, b.base.z); b.d.rotation.y = t * .25;
    glass.alpha = .14 * Math.min(1, s);
    if (!b.on && s < .02) b.root.setEnabled(false); }
}, { order: 66 });
})();
