/* =====================================================================
   story/memories.js - remembering at the breakfast table (on by default; ?story=0 turns the story off)
   While Lola and Ikaw remember their childhoods, a memory floats up over the table: a soft glass bubble with a tiny diorama
   inside, in the garden's own low-poly style but faded to sepia like an old photograph. It swells in on a spring, turns slowly,
   bobs, and drifts up and away when the talk moves on.
     G.memories.show(id)   'herbarium' (young Almira, botanist, at her desk with the plant press and mounted sheets)
                           'bukid'     (collecting in the mountains of Cebu, hat and tin vasculum)
                           'lente'     (little Ikaw on Lola's lap with the hand lens over one leaf)
   No flower is named in the memories: the pages are the player's to discover.
     G.memories.hide()     G.memories.breakfast() -> the remembering lines (with the bubbles cued between them)
   ===================================================================== */
(() => {
const { B, V3, C3, MB, rgb, shade, mixA, scene } = G, PH = G.physics;
const SEP = c => { const g = c[0] * .3 + c[1] * .59 + c[2] * .11; return mixA(c, [g * 1.08 + .06, g * .92 + .04, g * .7], .55); };   // faded toward sepia, colours still there
const col = hex => () => SEP(rgb(hex));
const glass = G.mat('memGlass', { diffuse: new C3(1, .95, .85), emissive: new C3(.18, .14, .1), specular: new C3(.5, .45, .4), power: 80, alpha: .08 });   // clear glass: the scene inside reads
{ const f = new B.FresnelParameters(); f.bias = .1; f.power = 2.2; f.leftColor = new C3(1, .9, .7); f.rightColor = C3.Black(); glass.emissiveFresnelParameters = f; const o = new B.FresnelParameters(); o.bias = .1; o.power = 3; o.leftColor = C3.White(); o.rightColor = new C3(.04, .04, .04); glass.opacityFresnelParameters = o; }
const inner = G.mat('memInner', { emissive: new C3(.26, .21, .15), specular: C3.Black() });
const vign = document.createElement('div'); vign.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:11;opacity:0;background:radial-gradient(ellipse 45% 70% at 22% 42%, rgba(255,214,150,.16), rgba(120,80,40,.0) 60%), linear-gradient(90deg, rgba(60,40,20,.35), rgba(60,40,20,0) 45%)'; document.body.appendChild(vign);   // a warm, faded glow on the left while remembering   // the diorama glows a little, like something remembered
const person = (mb, x, z, h, dress, hair, basket) => {                                       // a tiny figure: dress cone, head, hair
  mb.grid(10, 3, (u, v) => { const a = u * 6.283, r = (.05 + .03 * v) * h; return [x + Math.cos(a) * r, (.32 - v * .3) * h, z + Math.sin(a) * r]; }, col(dress));
  mb.ellipsoid(x, .4 * h, z, .045 * h, .05 * h, .045 * h, 8, 6, col('#b07a56')); mb.ellipsoid(x, .43 * h, z - .01 * h, .05 * h, .045 * h, .05 * h, 8, 6, col(hair));
  if (basket) { mb.grid(10, 2, (u, v) => { const a = u * 6.283, r = .035 + .01 * v; return [x + .07 * h + Math.cos(a) * r, .14 * h + v * .04, z + Math.sin(a) * r]; }, col('#c9a464')); for (let k = 0; k < 6; k++) mb.ellipsoid(x + .07 * h + Math.cos(k) * .02, .19 * h, z + Math.sin(k) * .02, .01, .008, .01, 5, 4, col('#fbf8ef')); }
};
const SCENES = {
  herbarium: mb => {                                                                           // young Almira's desk at the university: a plant press, stacked mounted sheets, a lamp, a microscope
    mb.grid(24, 2, (u, v) => { const a = u * 6.283, r = .2 * (1 - v); return [Math.cos(a) * r, 0, Math.sin(a) * r]; }, col('#8a6a4a'));
    const box = (x0, y0, z0, x1, y1, z1, c) => { for (const [o, p, q] of [[[x0, y0, z1], [x1, y0, z1], [x0, y1, z1]], [[x1, y0, z0], [x0, y0, z0], [x1, y1, z0]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z0]], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z1]], [[x0, y1, z1], [x1, y1, z1], [x0, y1, z0]]]) mb.grid(1, 1, (u, v) => [o[0] + (p[0] - o[0]) * u + (q[0] - o[0]) * v, o[1] + (p[1] - o[1]) * u + (q[1] - o[1]) * v, o[2] + (p[2] - o[2]) * u + (q[2] - o[2]) * v], col(c)); };
    box(-.16, .1, -.09, .16, .115, .07, '#7a5232'); for (const [x, z] of [[-.14, -.07], [.14, -.07], [-.14, .05], [.14, .05]]) box(x - .008, 0, z - .008, x + .008, .1, z + .008, '#5a3a22');   // the desk
    for (let k = 0; k < 4; k++) { box(-.13 + k * .004, .115 + k * .006, -.06, -.03 + k * .004, .12 + k * .006, .03, '#efe6cc'); }                             // mounted sheets
    for (let k = 0; k < 5; k++) mb.ellipsoid(-.08 + Math.cos(k * 1.4) * .025, .14, -.015 + Math.sin(k * 1.4) * .02, .014, .002, .006, 5, 3, col('#4a6a3a'));   // a pressed specimen on the top sheet
    box(.0, .115, -.05, .07, .15, .03, '#6a4a2a'); box(-.005, .15, -.052, .075, .158, .032, '#3a2a1a');                                                        // the wooden press with its strap
    mb.tube([new V3(.11, .115, -.04), new V3(.11, .2, -.04), new V3(.09, .22, -.02)], .004, 4, col('#2a2a2a')); mb.ellipsoid(.09, .215, -.02, .02, .012, .02, 6, 4, col('#c9b98a'));   // the lamp
    box(.08, .115, .01, .12, .125, .05, '#2a2a2a'); mb.tube([new V3(.1, .125, .03), new V3(.1, .2, .02)], .007, 5, col('#3a3a3a'));                         // a microscope
    person(mb, -.02, .13, .85, '#e8dcc4', '#1a1410', false);                                   // Almira, young, at the desk
  },
  bukid: mb => {                                                                               // collecting in the mountains of Cebu: slopes, a trail, Almira with a hat and her tin vasculum
    mb.grid(24, 2, (u, v) => { const a = u * 6.283, r = .2 * (1 - v); return [Math.cos(a) * r, 0, Math.sin(a) * r]; }, col('#6a8a4a'));
    for (const [x, z, h] of [[-.1, -.1, .22], [.05, -.13, .28], [.13, -.06, .18]]) mb.grid(12, 4, (u, v) => { const a = u * 6.283, r = .09 * (1 - v); return [x + Math.cos(a) * r, v * h, z + Math.sin(a) * r * .8]; }, (u, v) => SEP(v > .8 ? rgb('#9aa07a') : rgb('#4f6e3a')));   // the hills
    for (let k = 0; k < 7; k++) mb.ellipsoid(-.15 + k * .045, .015, .07 + .02 * Math.sin(k * 2), .012, .004, .008, 5, 3, col('#c9b08a'));                   // the trail
    person(mb, .02, .06, .85, '#b8a070', '#1a1410', false); mb.grid(12, 1, (u, v) => { const a = u * 6.283, r = .03 + .025 * v; return [.02 + Math.cos(a) * r, .375 * .85, .06 + Math.sin(a) * r]; }, col('#d8c08a'));   // her wide hat
    mb.tube([new V3(.045, .2, .045), new V3(.075, .2, .045)], .016, 8, col('#a8a49a'));         // the vasculum, a tin collecting box on a strap
    mb.tube([new V3(.0, .3, .06), new V3(.06, .2, .05)], .002, 3, col('#5a3a22'));
  },
  lente: mb => {                                                                               // the hand lens: little Ikaw on Lola's lap, both bent over one leaf
    mb.grid(24, 2, (u, v) => { const a = u * 6.283, r = .2 * (1 - v); return [Math.cos(a) * r, 0, Math.sin(a) * r]; }, col('#8a6a4a'));
    person(mb, -.03, 0, 1.0, '#6a5a8a', '#3a3430', false); person(mb, .02, .04, .55, '#e8a0a0', '#1a1410', false);
    G.geo.leaf(mb, .12, .07, G.basis(new V3(0, 1, .2).normalize(), V3.Up(), new V3(.06, .19, .07), 0), SEP(rgb('#2e6a2a')), SEP(rgb('#7aa24a')), { nu: 6, nv: 3, fold: .1, curl: .05, base: .5, sharp: .5, rib: SEP(rgb('#a8c87a')) });
    const ring = []; for (let k = 0; k <= 20; k++) { const a = k / 20 * 6.283; ring.push(new V3(.05 + Math.cos(a) * .035, .23 + Math.sin(a) * .035, .05)); } mb.tube(ring, .004, 4, col('#c9a64a')); mb.tube([new V3(.05, .195, .05), new V3(.06, .14, .04)], .005, 4, col('#5a3a22'));   // the lens and its handle
  },
  rosas: mb => {                                                                               // the rose (Alburo's frame story): by the old well the gardener holds out the reddest rose to young Almira; her father turns away
    mb.grid(24, 2, (u, v) => { const a = u * 6.283, r = .2 * (1 - v); return [Math.cos(a) * r, 0, Math.sin(a) * r]; }, col('#7a8a5a'));
    mb.grid(16, 3, (u, v) => { const a = u * 6.283, r = .045; return [-.12 + Math.cos(a) * r, v * .05, -.08 + Math.sin(a) * r]; }, col('#a8a49a'));          // the old well
    person(mb, -.02, .02, .8, '#e8dcc4', '#1a1410', false);                                    // Almira, fifteen
    person(mb, .07, .02, .95, '#8a7a5a', '#2a221a', false);                                    // the gardener
    mb.tube([new V3(.06, .19, .02), new V3(.01, .2, .025)], .0035, 4, col('#3e6a2a'));           // the stem, held out to her
    mb.ellipsoid(.008, .207, .025, .013, .012, .013, 6, 5, () => rgb('#c0182a'));               // the rose: the only colour the memory keeps
    person(mb, -.13, .1, 1.05, '#3a3a44', '#2a2a2a', false);                                   // her father, half turned away
    mb.tube([new V3(-.12, .24, .1), new V3(-.17, .27, .08)], .005, 4, col('#3a3a44'));          // his arm, flung out
  },
};
const built = {};
function bubble(id) {
  if (built[id]) return built[id];
  const root = new B.TransformNode('mem_' + id, scene), sphere = B.MeshBuilder.CreateSphere('memBubble', { diameter: .52, segments: 20 }, scene);
  sphere.material = glass; sphere.parent = root; sphere.isPickable = false; sphere.alphaIndex = 10; sphere.renderingGroupId = 1;   // drawn over the scene: a memory is never hidden behind someone's head
  const mb = new MB(); SCENES[id](mb); const d = mb.build('memScene_' + id, inner); d.parent = root; d.position.y = -.16; d.scaling.setAll(.6); d.isPickable = false; d.renderingGroupId = 1;   // small enough to sit inside the glass
  root.setEnabled(false); return built[id] = { root, d, k: PH.spring(0), on: false, rise: 0 };
}
let cur = null; const _p = new V3();
function anchor() {                                                                            // on the left of the view, a little above the middle, in front of the camera (the speaker stays clear in the centre)
  const cam = scene.activeCamera, f = cam.getForwardRay().direction, up = V3.Up(), right = V3.Cross(up, f).normalize(), u2 = V3.Cross(f, right).normalize();
  return cam.position.add(f.scale(1.3)).add(u2.scale(.3)).add(right.scale(-.64));
}
G.memories = {
  show(id) { if (cur && cur.on) G.memories.hide(); const b = bubble(id); b.root.position.copyFrom(anchor()); b.base = b.root.position.clone(); b.on = true; b.rise = 0; b.k.x = G.params.has('memnow') ? 1 : 0; b.k.v = 0; b.snap = 3; b.root.setEnabled(true); cur = b; },
  hide() { if (cur) cur.on = false; },
  // the remembering, cued between the lines (functions in a say() queue run when they are reached)
  breakfast() { const show = id => () => G.memories.show(id), hush = ['', '', ''];   // a blank beat: the memory comes before the words
    return [show('herbarium'), hush,
      ['Lola Almira', 'Kaniadto, sa unibersidad, botanista ko. Ang akong lamesa puno sa mga dahon nga gipitpit.', 'Long ago, at the university, I was a botanist. My desk was covered in pressed leaves.'],
      ['Ikaw', 'Ang herbarium, La? Ang mga papel nga adunay ngalan sa ubos?', 'The herbarium, La? The sheets with a name written at the bottom?'],
      show('bukid'), hush,
      ['Lola Almira', 'Oo. Matag tanom, usa ka papel, usa ka ngalan, usa ka petsa. Gisaka nako ang mga bukid sa Sugbo para niana.', 'Yes. Every plant, one sheet, one name, one date. I climbed the mountains of Cebu for them.'],
      show('lente'), hush,
      ['Lola Almira', 'Ug ikaw, gamay pa, gipahulam tika sa akong lente. Imong gitan-aw ang ugat sa usa ka dahon hangtod nakatulog ka.', 'And you, when you were small, I lent you my hand lens. You looked at the veins of one leaf until you fell asleep.'],
      ['Ikaw', 'Nahinumdom pa ko. Morag mga dalan ang mga ugat.', 'I remember. The veins looked like roads.'],
      () => G.memories.hide()]; },
};
G.systems.add('memories', (t, dt) => {
  for (const id in built) { const b = built[id]; if (!b.root.isEnabled()) continue;
    PH.stepSpring(b.k, b.on ? 1 : 0, b.on ? 2.6 : 1.6, b.on ? .85 : 1, dt);                    // swells in slowly, the way a memory comes; goes even more slowly
    if (!b.on) b.rise += dt * .08; const s = Math.max(0, b.k.x);
    b.base.copyFrom(anchor());                                                                 // pinned to the left of the screen: it never swims when the camera moves   // follows the camera softly as the shots change
    b.root.scaling.setAll(s * .48); b.root.position.set(b.base.x, b.base.y + .01 * Math.sin(t * .9) + b.rise * .5, b.base.z); b.d.rotation.y = .6 + .35 * Math.sin(t * .18);   // a slow turn back and forth, so the scene stays readable
    glass.alpha = .08 * Math.min(1, s); vign.style.opacity = Math.min(1, s) * .9;
    if (!b.on && s < .02) b.root.setEnabled(false); }
}, { order: 66 });
})();
