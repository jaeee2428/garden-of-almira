/* =====================================================================
   story/people.js - the neighbours who speak in the story, so every voice has a body (on by default; ?story=0 turns the story off)
   Nang Iday : the neighbour who helps Lola, ~1.58 m, a faded floral daster, a towel over her shoulder, hair in a bun.
               She is always somewhere doing a chore (washing at the tubod, at the kubo, lighting candles at the krus,
               sweeping by the ganghaan): story.js tells her where (G.people.iday.goTo(place)); she only moves when
               Ikaw is far from both spots, so she never pops in or out in view.
   Bebe      : her daughter, ~1.15 m, yellow shirt, red shorts, a bob; stays near her mother, hops, looks at Ikaw.
               In the brownout she stays close to Lola by the papag, scared of the dark.
   Built like Lola (story/lola.js): jointed TransformNodes, shapes from the mesh builder, animated with springs.
   Both act out their lines from G.talkLine (nod on the stresses, a gesture at the start of a line) and turn to Ikaw.
   ===================================================================== */
(() => {
const { B, V3, MB, scene, hFn, clamp } = G, PH = G.physics, E = G.ease;
const col = c => () => c;
const node = (name, parent, x, y, z) => { const n = new B.TransformNode(name, scene); n.parent = parent; n.position.set(x, y, z); return n; };
const part = (name, parent, fill) => { const mb = new MB(); fill(mb); const m = mb.build(name); m.parent = parent; m.isPickable = false; G.cast(m); return m; };
const tube = (mb, a, b, r, cf, sides = 9) => mb.tube([new V3(...a), new V3(...b)], Array.isArray(r) ? r : [r, r], sides, cf);
const flor = (base, dot) => (u, v) => { const k = (Math.sin(u * 47) * Math.sin(v * 31) > .55) ? dot : base; return [k[0] * (.94 + .06 * Math.sin(u * 13)), k[1] * (.94 + .06 * Math.sin(u * 13)), k[2] * (.94 + .06 * Math.sin(u * 13))]; };

/* ---------- one standing person ---------- */
function person(id, o) {
  const s = o.h / 1.52, root = new B.TransformNode(id, scene); root.scaling.setAll(s);
  const hips = node(id + 'Hips', root, 0, .82, 0);
  // legs (static) and the skirt / shorts
  part(id + 'Legs', root, mb => {
    for (const sx of [-1, 1]) {
      tube(mb, [sx * .07, o.legTop, 0], [sx * .065, .06, .01], [.05, .036], col(o.skin));                    // leg, from under the hem to the ankle
      mb.ellipsoid(sx * .065, .04, .05, .04, .02, .085, 10, 6, col(o.skin));                                 // foot
      mb.ellipsoid(sx * .065, .018, .05, .046, .016, .1, 10, 6, col(o.sole));                               // tsinelas
    }
    if (o.dress) mb.grid(20, 6, (u, v) => { const a = u * 6.283, r = .17 + v * .08 + .006 * Math.sin(a * 9) * v; return [Math.sin(a) * r, .86 - v * .5, Math.cos(a) * r * .85]; }, flor(o.dress, o.dot));   // the daster's skirt, to mid-calf
    else { mb.ellipsoid(0, .74, 0, .16, .1, .12, 14, 8, col(o.shorts)); for (const sx of [-1, 1]) tube(mb, [sx * .075, .74, 0], [sx * .08, .6, .01], [.075, .07], col(o.shorts), 12); }
  });
  const torso = node(id + 'Torso', hips, 0, .02, 0);
  part(id + 'Chest', torso, mb => {
    mb.ellipsoid(0, .2, 0, .15, .23, .11, 16, 12, o.dress ? flor(o.dress, o.dot) : col(o.shirt));          // body
    tube(mb, [0, .41, 0], [0, .5, .01], [.042, .038], col(o.skin));                                           // neck
    if (o.towel) mb.grid(10, 3, (u, v) => { const a = u * 3.4 - .2, r = .135 + .01 * v; return [Math.cos(a) * r * .95, .39 - v * .05 + Math.sin(a) * .015, Math.sin(a) * r * .75 - .02]; }, col([.93, .92, .86]));   // good-morning towel over the shoulder
  });
  const neck = node(id + 'Neck', torso, 0, .5, .01), head = node(id + 'Head', neck, 0, 0, 0);
  part(id + 'Face', head, mb => {
    const hr = o.headR;
    mb.ellipsoid(0, hr, .005, hr * .84, hr, hr * .92, 16, 12, col(o.skin));
    mb.ellipsoid(0, hr * 1.25, -hr * .2, hr * .9, hr * .86, hr * .92, 16, 10, col(o.hair));                    // hair cap
    if (o.bun) mb.ellipsoid(0, hr * 1.45, -hr * .95, hr * .45, hr * .42, hr * .42, 10, 8, col(o.hair));
    if (o.bob) mb.grid(16, 4, (u, v) => { const a = (u - .5) * 4.2 + Math.PI, r = hr * (.95 + .08 * v); return [Math.sin(a) * r, hr * (1.25 - v * .85), Math.cos(a) * r * .95 - hr * .05]; }, col(o.hair));   // a bob around the back and sides
    mb.ellipsoid(0, hr * .85, hr * .93, hr * .14, hr * .2, hr * .15, 8, 6, col([o.skin[0] * .95, o.skin[1] * .9, o.skin[2] * .88]));   // nose
    for (const sx of [-1, 1]) { mb.ellipsoid(sx * hr * .33, hr * 1.05, hr * .8, hr * .1, hr * .08, hr * .05, 8, 6, col([.08, .06, .05])); mb.tube([new V3(sx * hr * .2, hr * 1.24, hr * .82), new V3(sx * hr * .45, hr * 1.27, hr * .74)], hr * .025, 4, col(o.hair)); }   // eyes, brows
  });
  const mouth = node(id + 'Mouth', head, 0, o.headR * .55, o.headR * .88); part(id + 'MouthIn', mouth, mb => mb.ellipsoid(0, 0, 0, o.headR * .16, o.headR * .07, o.headR * .06, 8, 6, col([.32, .12, .12]))); mouth.scaling.y = .1;
  const arms = [-1, 1].map(sx => {
    const sh = node(id + 'Sh' + sx, torso, sx * .16, .37, 0);
    part(id + 'UA' + sx, sh, mb => tube(mb, [0, 0, 0], [sx * .02, -.25, 0], [.045, .036], o.sleeve ? col(o.sleeve) : col(o.skin)));
    const el = node(id + 'El' + sx, sh, sx * .02, -.25, 0);
    part(id + 'FA' + sx, el, mb => { tube(mb, [0, 0, 0], [0, -.22, .02], [.033, .026], col(o.skin)); mb.ellipsoid(0, -.25, .025, .03, .045, .022, 8, 6, col(o.skin)); });
    return { sx, sh, el, sw: PH.spring(0) };
  });
  const hot = { pos: new V3(), r: .55 * s, kind: id }; G.hot.push(hot);
  const P = { id, root, hips, torso, neck, head, mouth, arms, hot, s, yaw: 0, x: 0, z: 0, look: PH.spring(0), nod: PH.spring(0), gest: PH.spring(0), lean: PH.spring(0), hop: PH.spring(0), sit: 0, chore: o.chore, ph: Math.random() * 6, nodT: 0, hopT: 2 };
  P.place = (x, z, yaw, y) => { P.x = x; P.z = z; P.yaw = yaw; root.position.set(x, y !== undefined ? y : hFn(x, z) - .02, z); root.rotation.y = yaw; };   // y: a floor (indoors), else the ground
  P.headPos = () => { head.computeWorldMatrix(true); return head.getAbsolutePosition().add(new V3(0, o.headR * s, 0)); };
  return P;
}

// their bodies (story/people-body.js): the jointed figure above is the acting, the model wears it. Until it has loaded (or if it cannot), the figure itself is shown
const iday = person('iday', { h: 1.58, skin: [.66, .47, .34], hair: [.12, .1, .09], sole: [.2, .35, .55], dress: [.38, .5, .66], dot: [.92, .86, .74], legTop: .42, headR: .1, bun: true, towel: true, chore: 'wash' });
const bebe = person('bebe', { h: 1.15, skin: [.7, .5, .36], hair: [.08, .06, .05], sole: [.85, .3, .4], shirt: [.95, .78, .28], shorts: [.72, .2, .2], legTop: .62, headR: .115, bob: true, sleeve: [.95, .78, .28], chore: 'play' });
// Nang Pilar, the mananambal (chapter III): ~1.54 m, grey hair in a bun, a plum daster; she works at her tambalan by the shore and never wanders
const pilar = person('pilar', { h: 1.54, skin: [.6, .42, .3], hair: [.62, .6, .57], sole: [.45, .3, .2], dress: [.46, .3, .46], dot: [.88, .8, .72], legTop: .42, headR: .1, bun: true, chore: 'stir' });
// two children in white for the Flores de Mayo at the cross (chapter IV): they hold candles and sing; only there that night
const kids = [['bata1', 'Inday Tess'], ['bata2', 'Dodong']].map(([id, name], i) => { const k = person(id, { h: 1.08 + i * .06, skin: [.69, .48, .33], hair: [.08, .06, .05], sole: [.8, .72, .55], shirt: [.96, .94, .9], shorts: [.93, .9, .83], legTop: .62, headR: .112, bob: !!i, bun: !i, sleeve: [.96, .94, .9], chore: 'candle' }); k.name = name; k.root.setEnabled(false); return k; });
G.INFO_OTHER = G.INFO_OTHER || {};
G.INFO_OTHER.bata1 = G.INFO_OTHER.bata2 = { ceb: 'Mga bata sa Flores', sci: 'Flores de Mayo · the May offering', fact: 'In May, children in white bring flowers to the Virgin every evening and sing. Lola Almira was one of them once: the rosal makes her an angel of May again.', color: '#e8dcc4' };
G.INFO_OTHER.iday = { ceb: 'Nang Iday', sci: 'ang silingan · the neighbour who helps Lola', fact: 'She washes at the tubod, cooks at the kubo, lights the candles at the krus. She knows which plant is for what, and says it plainly.', color: '#6a8ab0' };
G.INFO_OTHER.bebe = { ceb: 'Bebe', sci: 'anak ni Nang Iday · her daughter', fact: 'Seven years old, always asking why. Sucks the sweet from santan on the way home from school.', color: '#e8b83a' };

/* ---------- where they can be (a free spot near each place, facing into it) ---------- */
const L = G.L, SPOT = {
  well: { x: L.well.x - 2.1, z: L.well.z - .6, face: L.well, chore: 'wash' },
  kubo: { x: L.kubo.x + 3.0, z: L.kubo.z + 2.2, face: L.kubo, chore: 'sweep' },
  shrine: { x: L.shrine.x + .3, z: L.shrine.z - 1.9, face: L.shrine, chore: 'candle' },
  arch: { x: L.arch.x + 2.6, z: 2.6, face: { x: L.arch.x + 6, z: 0 }, chore: 'sweep' },
  house: { x: L.house.x - 7.5, z: L.house.z - 3, face: L.house, chore: 'sweep' },
};
{ const T = L.tambalan, c = Math.cos(T.yaw), sn = Math.sin(T.yaw); SPOT.tambalan = { x: T.x + .15 * sn, z: T.z + .15 * c, face: { x: T.x - 3 * sn, z: T.z - 3 * c }, chore: 'stir', fixed: true }; }   // inside her shed, facing out
for (const k in SPOT) { if (SPOT[k].fixed) continue; const sp = SPOT[k], f = G.findFree(sp.x, sp.z, .45, () => true, 3); sp.x = f[0]; sp.z = f[1]; }
const ikawXZ = () => { const A = G.avatar; return A && A.active ? [A.x, A.z] : [G.camera.position.x, G.camera.position.z]; };
let idayAt = 'well', want = 'well', bebeMode = 'mother';
function put(P, sp, off = 0) { const a = Math.atan2(sp.face.x - sp.x, sp.face.z - sp.z), ox = Math.cos(a) * off, oz = -Math.sin(a) * off; P.place(sp.x + ox, sp.z + oz, a); P.chore = sp.chore; }
put(iday, SPOT.well); put(bebe, SPOT.well, 1.1); bebe.chore = 'play'; put(pilar, SPOT.tambalan);
G.people_flores = on => kids.forEach((k, i) => { k.root.setEnabled(!!on); if (on) { const sh = L.shrine, a = -.6 + i * 1.2, x = sh.x + Math.sin(a) * 1.9, z = sh.z - Math.cos(a) * 1.9; const f = G.findFree(x, z, .25, () => true, 2); k.place(f[0], f[1], Math.atan2(sh.x - f[0], sh.z - f[1])); k.chore = 'candle'; } });
iday.goTo = k => { if (SPOT[k]) want = k; };
const lolaSeat = () => { const lp = G.lola.pos(), y = G.lola.root.rotation.y, [x, z] = G.findFree(lp.x + Math.sin(y) * .9 + Math.cos(y) * .5, lp.z + Math.cos(y) * .9 - Math.sin(y) * .5, .3, () => true, 2.5); return { x, z, yaw: Math.atan2(lp.x - x, lp.z - z) }; };   // close in front of her, on the nearest free ground (never inside the papag)   // standing close in front of her, holding on
bebe.withLola = on => { bebeMode = on ? 'lola' : 'mother'; };
G.people = { iday, bebe, pilar, kids, spot: k => SPOT[k], at: () => idayAt,
  // a scene can hold someone in place (indoors at breakfast): { x, y, z, yaw, chore, release() -> true when they may go back }
  hold(k, h) { const P = k === 'iday' ? iday : k === 'pilar' ? pilar : bebe; P.held = h; if (h) { P.place(h.x, h.z, h.yaw, h.y); P.chore = h.chore; } } };

/* ---------- per frame ---------- */
const all = [iday, bebe, pilar, ...kids];
// they have weight too (game/world-physics.js): you cannot walk through them, and they feel a bump
iday.name = 'Nang Iday'; bebe.name = 'Bebe'; pilar.name = 'Nang Pilar';
if (G.world) { G.world.addPerson(iday, { r: .22, mass: 60, h: 1.5 }); G.world.addPerson(bebe, { r: .17, mass: 21, h: 1.1 }); G.world.addPerson(pilar, { r: .22, mass: 55, h: 1.48 }); }
for (const P of all) P.bumped = (b, v) => { P.startle = .9; P.lean.v -= Math.min(1.6, v * .5); P.nod.v += .8; if (P === bebe) { P.hop.v += 2.4; if (b.prop && b.prop.kind === 'bola') bebe.kickT = Math.min(bebe.kickT ?? 2, .5); } };
// Bebe and the ball: when it comes near she kicks it, to you if you are close, else a little way off to run after with her eyes
function playBall(t, dt, px, pz) { const ball = G.world && G.world.ball; if (!ball || bebe.held || bebe.sit) return; bebe.kickT = (bebe.kickT ?? 2) - dt; const dx = ball.x - bebe.x, dz = ball.z - bebe.z, d = Math.hypot(dx, dz);
  if (d < 1.15 && bebe.kickT <= 0 && !ball.wet) { bebe.kickT = 2.2 + Math.random() * 2; const you = Math.hypot(px - bebe.x, pz - bebe.z), a = you < 9 ? Math.atan2(px - ball.x, pz - ball.z) : Math.random() * 6.283, k = you < 9 ? Math.min(3.6, 1.4 + you * .3) : 1.4; ball.vx = ball.vz = 0; G.world.shove(ball, Math.sin(a) * k, 1.5, Math.cos(a) * k); bebe.hop.v += 3.4; bebe.gest.v += 3; bebe.kick = .35; }
  // it got lost and nobody is looking: she has fetched it
  if (d > 14 && ball.sleep && Math.hypot(px - ball.x, pz - ball.z) > 16 && Math.hypot(px - bebe.x, pz - bebe.z) > 16) { const f = G.findFree(bebe.x + .9, bebe.z + .5, .15, () => true, 2); ball.x = f[0]; ball.z = f[1]; ball.y = hFn(f[0], f[1]) + ball.K.r; ball.home.x = f[0]; ball.home.z = f[1]; G.world.shove(ball, 0, .2, 0); } }
G.systems.add('people', (t, dt) => {
  const [px, pz] = ikawXZ();
  for (const P of [iday, bebe]) if (P.held && P.held.release && P.held.release()) { P.held = null; put(P, SPOT[idayAt], P === bebe ? 1.1 : 0); if (P === bebe) bebe.chore = 'play'; }   // a scene let them go (Ikaw is out of sight of them)
  // move only out of sight: Ikaw is far from where she is and from where she is going
  if (!iday.held && want !== idayAt) { const a = SPOT[idayAt], b = SPOT[want]; if (Math.hypot(a.x - px, a.z - pz) > 14 && Math.hypot(b.x - px, b.z - pz) > 14) { idayAt = want; put(iday, b); if (bebeMode === 'mother') { put(bebe, b, 1.1); bebe.chore = 'play'; } } }
  if (!bebe.held && bebeMode === 'lola' && !bebe.sit) { const ls = lolaSeat(); bebe.place(ls.x, ls.z, ls.yaw); bebe.sit = 1; }
  if (!bebe.held && bebeMode === 'mother' && bebe.sit) { bebe.sit = 0; put(bebe, SPOT[idayAt], 1.1); bebe.chore = 'play'; }
  playBall(t, dt, px, pz);
  const TL = G.talkLine;
  for (const P of all) { if (!P.root.isEnabled()) continue;
    const dx = px - P.x, dz = pz - P.z, d = Math.hypot(dx, dz), name = P.name, talking = G.talkName === name, lineT = TL && TL.who === name ? t - TL.t0 : 99;
    // spoken with: they turn round to you, body and all, and back to what they were doing afterwards (not at the table, and Bebe stays by Lola)
    if (P.home0 === undefined || P.placed !== P.x + P.z) { P.home0 = P.yaw; P.placed = P.x + P.z; P.turnT = 0; }
    if (!P.held && !P.sit) { P.turnT = Math.max(0, (P.turnT || 0) - dt); if (G.talkName && d < 5.5 && (talking || (G.ikaw && G.ikaw.with === name))) P.turnT = 2.5; const to = P.turnT > 0 ? Math.atan2(dx, dz) : P.home0; let q = to - P.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); if (Math.abs(q) > .01) { P.yaw += clamp(q * (1 - Math.exp(-dt * 4)), -2.4 * dt, 2.4 * dt); P.root.rotation.y = P.yaw; } }
    let want = 0; if (d < 7) { want = Math.atan2(dx, dz) - P.yaw; want = Math.atan2(Math.sin(want), Math.cos(want)); want = clamp(want, -1.2, 1.2) * G.smooth(7, 3, d); }
    const rolls = !talking && G.world && G.world.loud(P.x, P.z, 6); if (rolls) { const w = Math.atan2(rolls.x - P.x, rolls.z - P.z) - P.yaw; want = clamp(Math.atan2(Math.sin(w), Math.cos(w)), -1.2, 1.2); }   // something rolls by
    PH.stepSpring(P.look, want, 6, .8, dt);
    const emph = talking ? Math.max(0, Math.sin(t * 19 + P.ph) * Math.sin(t * 7.1)) : 0;
    PH.stepSpring(P.nod, (talking ? .04 + emph * .05 : 0), 13, .55, dt); PH.stepSpring(P.gest, talking && lineT < 1.7 ? 1 : 0, 6.5, .7, dt);
    P.nodT -= dt; if (!talking && G.talkName && d < 6 && P.nodT < 0) { P.nodT = 1.8 + Math.random() * 1.5; P.nod.v += .9; }        // listening: nods now and then
    const busy = d < 4.5 || talking ? 0 : 1, ch = P.chore, br = Math.sin(t * 1.7 + P.ph);
    // the chore: hands working at a basin (wash), sweeping side to side (sweep), lifting a candle (candle), hopping and swinging arms (play)
    let shx = [0, 0], elx = [0, 0], shz = [0, 0], bodyY = 0, lean = 0;
    if (ch === 'wash') { const k = Math.sin(t * 4.2 + P.ph) * busy; lean = .35 * busy; shx = [-.7 - .15 * k, -.7 + .15 * k].map(v => v * busy); elx = [-.6 * busy, -.6 * busy]; }
    else if (ch === 'sweep') { const k = Math.sin(t * 2.4 + P.ph) * busy; lean = .25 * busy; shx = [-.5 * busy, -.4 * busy]; elx = [-.3 * busy, -.5 * busy]; shz = [.25 * k, .25 * k]; P.torso.rotation.y = .25 * k; }
    else if (ch === 'candle') { lean = .1 * busy; shx = [0, -.9 * busy]; elx = [0, -.9 * busy]; }
    else if (ch === 'stir') { const k = Math.sin(t * 7 + P.ph); lean = .18; shx = [-.75, -.75]; elx = [-.75 + .12 * k, -.75 - .12 * k]; }   // the batirol rolled between her palms (works even while she talks to you)
    else if (ch === 'eat') { const k = Math.max(0, Math.sin(t * 1.3 + P.ph)); shx = [0, -.55 * k - .1]; elx = [0, -1.6 * k]; }   // a bite of puto maya now and then
    else if (ch === 'play' && !P.sit) { P.hopT -= dt; if (P.hopT < 0) { P.hopT = 1.2 + Math.random() * 2.5; P.hop.v += 3.2; } bodyY = Math.max(0, P.hop.x) * .08; shx = [.3 * Math.sin(t * 3 + P.ph), -.3 * Math.sin(t * 3 + P.ph)]; }
    PH.stepSpring(P.hop, 0, 9, .35, dt); PH.stepSpring(P.lean, lean, 4, .9, dt);
    if (ch !== 'sweep') P.torso.rotation.y = 0;
    P.hips.position.y = .82 + bodyY;
    P.torso.rotation.x = P.lean.x + br * .015 + (talking ? -.04 : 0); P.torso.rotation.z = talking ? .025 * Math.sin(t * 1.2 + P.ph) : 0;
    P.neck.rotation.y = P.look.x * .35; P.head.rotation.y = P.look.x * .65; P.neck.rotation.x = -P.lean.x * .6 + P.nod.x;
    P.mouth.scaling.y = .1 + (talking ? 1.1 * Math.max(0, .35 + .65 * Math.sin(t * 11.3 + P.ph) * Math.sin(t * 4.7)) : 0);
    const g = P.gest.x, gi = TL ? TL.gesture : 0;
    P.arms.forEach((a, i) => { const R = a.sx > 0; let x = shx[i] * (1 - g), z = a.sx * (.06 + shz[i]), e = elx[i] * (1 - g);
      if (g > .001) { if (gi === 0) { x -= .4 * g; z += a.sx * .3 * g; e -= .9 * g; } else if (R && gi === 1) x -= 1.0 * g; else if (R && gi === 2) { x -= .35 * g; e -= 1.7 * g; } else if (R && gi === 3) { x -= .6 * g; e -= 1.05 * g; } }
      PH.stepSpring(a.sw, x, 9, .8, dt); a.sh.rotation.x = a.sw.x; a.sh.rotation.z = z; a.el.rotation.x = e; });
    const hp = P.headPos(); P.hot.pos.set(hp.x, hp.y - .5 * P.s, hp.z);
  }
}, { order: 62 });
})();
