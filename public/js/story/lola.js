/* =====================================================================
   story/lola.js - Lola Almira, a PLACEHOLDER figure for the story prototype (on by default)
   Seated on the papag under the ilang-ilang, threading sampaguita in her lap.
   Jointed with TransformNodes (hips > torso > head, shoulders > forearms) and animated with
   springs / easing from engine/physics.js: breathing, threading hands, a head that turns toward
   Ikaw's voice (a little off, as she can't see), nods and a hand gesture while she talks.
   ===================================================================== */
(() => {
const { B, V3, MB, scene, hFn } = G, PH = G.physics, E = G.ease;
const seat = (G.seats || []).find(s => s.kind === 'bench'); if (!seat) { console.warn('[lola] no papag seat'); return; }

const SKIN = [.74, .55, .42], HAIR = [.9, .89, .86], BLOUSE = [.93, .9, .82], SHAWL = [.42, .5, .4], SKIRT = [.46, .16, .2], SOLE = [.3, .2, .14], DARK = [.14, .11, .09];
const plaid = (u, v) => { const k = (Math.floor(u * 18) + Math.floor(v * 8)) % 2 ? 1 : .82; return [SKIRT[0] * k, SKIRT[1] * k, SKIRT[2] * k]; };
const col = c => () => c;

// root on the left half of the papag, facing the same way as the bench
const yaw = seat.yaw, c = Math.cos(yaw), s = Math.sin(yaw), lx = -.62;
// as big as Ikaw (her shoulders, arms and back measure the same): the whole figure grows, and sits a little higher so her feet still stand on the ground
const SIZE = 1.14, RAISE = .055;
const root = new B.TransformNode('lola', scene); root.scaling.setAll(SIZE);
root.position.set(seat.x + lx * c - .06 * s, seat.y - .02 + RAISE, seat.z - lx * s - .06 * c); root.rotation.y = yaw;
const node = (name, parent, x, y, z) => { const n = new B.TransformNode(name, scene); n.parent = parent; n.position.set(x, y, z); return n; };
const part = (name, parent, fill) => { const mb = new MB(); fill(mb); const m = mb.build(name); m.parent = parent; G.cast && G.cast(m); return m; };
const tube = (mb, a, b, r, cf, sides = 9) => mb.tube([new V3(...a), new V3(...b)], Array.isArray(r) ? r : [r, r], sides, cf);

// lap, legs, skirt (static, on the root)
part('lolaLegs', root, mb => {
  mb.ellipsoid(0, .09, -.02, .19, .12, .16, 14, 10, plaid);                              // hips
  // the legs themselves, so nothing floats: thighs forward from the hips to the knees, round knees, shins straight down to the ankles
  for (const sx of [-1, 1]) {
    mb.tube([new V3(sx * .1, .07, .02), new V3(sx * .1, .085, .22), new V3(sx * .1, .09, .42)], [.075, .06], 10, plaid);   // thigh (under the skirt)
    mb.ellipsoid(sx * .1, .085, .43, .062, .058, .062, 10, 8, plaid);                     // knee
    mb.tube([new V3(sx * .1, .07, .44), new V3(sx * .1, -.22, .455), new V3(sx * .1, -.5, .47)], [.05, .036], 10, col(SKIN));   // shin, knee to ankle (the hem covers the top)
    mb.ellipsoid(sx * .1, -.5, .47, .036, .03, .036, 8, 6, col(SKIN));                    // ankle
    mb.ellipsoid(sx * .1, -.515, .52, .045, .022, .085, 10, 6, col(SOLE));              // tsinelas
    mb.ellipsoid(sx * .1, -.5, .52, .038, .02, .07, 10, 6, col(SKIN));                  // foot
    mb.tube([new V3(sx * .1 - .03, -.49, .56), new V3(sx * .1, -.478, .565), new V3(sx * .1 + .03, -.49, .56)], .004, 4, col(DARK));   // the thong strap
  }
  mb.ellipsoid(0, .11, .2, .2, .08, .26, 14, 8, plaid);                                  // the skirt over the lap, pulled across both thighs
  // the skirt drapes over both knees and falls to mid-calf all round the front and sides, in folds (a half-tube around the knees,
  // wider at the hem), so her shins come out UNDER it instead of a flat sheet hanging between them
  mb.grid(30, 10, (u, v) => { const a = (u - .5) * 3.4, fold = 1 + .05 * Math.sin(u * 30) * v, rx = (.19 + .05 * v) * fold, rz = (.13 + .045 * v) * fold;
    return [Math.sin(a) * rx, .1 - v * .42, .42 + Math.cos(a) * rz - .06 * (1 - Math.cos(a)) * (1 - v)]; }, (u, v) => plaid(u, v * .5));
  mb.grid(30, 3, (u, v) => { const a = (u - .5) * 3.4, rx = .19 * (1 - .15 * v), rz = .13 * (1 - .2 * v); return [Math.sin(a) * rx, .1 + .012 * Math.sin(Math.PI * v), .42 + Math.cos(a) * rz - .1 * v]; }, (u, v) => plaid(u, .2 + v * .1));   // over the knees, joining the lap
});
// torso (breathes, leans when she talks)
const torso = node('lolaTorso', root, 0, .15, -.03); torso.rotation.x = .14;
part('lolaChest', torso, mb => {
  mb.ellipsoid(0, .19, 0, .165, .22, .12, 16, 12, col(BLOUSE));                         // kimona blouse
  mb.ellipsoid(0, .36, -.005, .205, .075, .135, 16, 8, col(SHAWL));                     // panyo over the shoulders
  mb.grid(8, 4, (u, v) => [(-.12 + u * .24) * (1 - v * .5), .34 - v * .16, .105 + Math.sin(u * 3.14) * .02], col(SHAWL));   // its knot falling on the chest
  tube(mb, [0, .4, .0], [0, .5, .015], [.047, .042], col(SKIN));                          // neck
});
// head (turns toward Ikaw's voice, nods while talking)
const neck = node('lolaNeck', torso, 0, .49, .015);
const head = node('lolaHead', neck, 0, 0, 0);
part('lolaFace', head, mb => {
  mb.ellipsoid(0, .1, .005, .084, .104, .094, 16, 12, col(SKIN));
  mb.ellipsoid(0, .135, -.026, .091, .094, .094, 16, 10, col(HAIR));                    // white hair, pulled back
  mb.ellipsoid(0, .165, -.105, .046, .042, .042, 10, 8, col(HAIR));                     // bun
  mb.ellipsoid(0, .087, .094, .014, .02, .016, 8, 6, col([SKIN[0] * .94, SKIN[1] * .9, SKIN[2] * .88]));   // nose
  for (const sx of [-1, 1]) {
    mb.ellipsoid(sx * .033, .108, .082, .011, .008, .006, 8, 6, col([.74, .74, .77]));  // clouded eyes
    const ring = []; for (let k = 0; k <= 16; k++) { const a = k / 16 * 6.283; ring.push(new V3(sx * .034 + Math.cos(a) * .022, .108 + Math.sin(a) * .019, .092)); }
    mb.tube(ring, [.0028, .0028], 5, col(DARK));                                        // glasses
    tube(mb, [sx * .056, .108, .09], [sx * .085, .11, .02], .0025, col(DARK), 5);       // temples
  }
  tube(mb, [-.012, .108, .093], [.012, .108, .093], .0025, col(DARK), 5);
  mb.tube([new V3(-.02, .055, .088), new V3(0, .052, .092), new V3(.02, .055, .088)], [.0035, .0035], 5, col([.45, .22, .2]));   // mouth
});
// arms: shoulder -> forearm -> hand, holding a garland in the lap
const arms = [-1, 1].map(sx => {
  const sh = node('lolaSh' + sx, torso, sx * .175, .35, 0);
  part('lolaUA' + sx, sh, mb => tube(mb, [0, 0, 0], [sx * .03, -.23, .08], [.048, .04], col(BLOUSE)));
  const el = node('lolaEl' + sx, sh, sx * .03, -.23, .08);
  part('lolaFA' + sx, el, mb => { tube(mb, [0, 0, 0], [-sx * .07, -.05, .2], [.036, .03], col(SKIN)); mb.ellipsoid(-sx * .075, -.055, .225, .035, .022, .045, 10, 6, col(SKIN)); });
  return { sx, sh, el, lift: PH.spring(0) };
});
part('lolaGarland', root, mb => {                                                         // sampaguita on a thread in her lap
  for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283; mb.ellipsoid(Math.cos(a) * .085, .16 + Math.sin(a * 2) * .006, .27 + Math.sin(a) * .05, .014, .012, .014, 6, 5, col([.97, .96, .9])); }
});
// her journal, closed on the lap beside the garland until she hands it over (then it rides her right hand, and Ikaw's copy appears)
const book = B.MeshBuilder.CreateBox('lolaBook', { width: .15, height: .022, depth: .2 }, scene); book.material = G.mat('bookCoverM', { diffuse: new B.Color3(.42, .29, .18), specular: new B.Color3(.05, .05, .05) }); book.parent = root; G.cast(book); book.isPickable = false;
const pages = B.MeshBuilder.CreateBox('lolaBookPages', { width: .142, height: .017, depth: .196 }, scene); pages.material = G.mat('bookPagesM', { diffuse: new B.Color3(.94, .89, .78), specular: new B.Color3(.02, .02, .02) }); pages.parent = book; pages.position.x = .006; pages.isPickable = false;
book.position.set(.46, .035, .02); book.rotation.y = .25;   // on the bench beside her (clear of her lap, hands and garland), not on her
// the inside of her mouth: opens a little while she speaks
const mouthN = node('lolaMouth', head, 0, .053, .088); part('lolaMouthIn', mouthN, mb => mb.ellipsoid(0, 0, 0, .012, .006, .006, 8, 6, col([.3, .12, .12]))); mouthN.scaling.y = .01;

// clickable: hover says "Lola Almira", clicking talks to her (handled by story.js)
const hot = { pos: new V3(), r: .7, kind: 'lola' }; G.hot.push(hot);

/* ---------- animation ---------- */
const look = PH.spring(0), tilt = PH.spring(0), nod = PH.spring(0), lean = PH.spring(.14), reach = PH.spring(0), smell = PH.spring(0), brow = PH.spring(0), gestS = PH.spring(0), sway = PH.spring(0);
const L = G.lola = { root, head, talking: 0, hot, pos: () => root.position, gesture: 0, reachT: 0, smellT: 0, clapT: 0, giving: 0, listen: 0, nodT: 0 };
// story actions (story.js): she reaches out for what Ikaw brings, lifts it to her face to smell it, claps when the page is right, hands her book over
L.take = (dur = 1.6) => { L.reachT = dur; };
// she can be moved for a scene (breakfast at the dining table) and back to her papag
const home = { p: root.position.clone(), yaw: root.rotation.y };
L.moveTo = (p, yawW) => { root.position.copyFrom(p); root.position.y += RAISE; root.rotation.y = yawW; };
L.home = () => { root.position.copyFrom(home.p); root.rotation.y = home.yaw; L.breakfast(false); };
L.yaw = () => root.rotation.y;
// breakfast: a tasa of sikwate in her right hand; now and then she lifts it and breathes it in before she sips (she finds it by touch)
const cup = new B.TransformNode('lolaCupN', scene); cup.parent = arms[1].el; cup.position.set(-.075, -.03, .23);
part('lolaCup', cup, mb => { mb.grid(14, 3, (u, v) => { const a = u * 6.283, r = .026 + .008 * v; return [Math.cos(a) * r, v * .045, Math.sin(a) * r]; }, (u, v) => v > .85 ? [.25, .4, .7] : [.95, .95, .92]);
  mb.grid(14, 1, (u, v) => { const a = u * 6.283, r = .032 * (1 - v); return [Math.cos(a) * r, .038, Math.sin(a) * r]; }, () => [.22, .12, .07]); });   // white enamel tasa, blue rim, thick sikwate
cup.setEnabled(false); let sipT = 3;
L.cupNode = cup;   // people-body.js carries it in her own hand once her body has loaded
L.breakfast = on => { L.atTable = !!on; cup.setEnabled(!!on); };
L.smell = (dur = 2.4) => { L.smellT = dur; };
L.clap = () => { L.clapT = 1.3; };
L.giveBook = cb => { if (L.giving) return; L.giving = 1; book.parent = arms[1].el; book.position.set(-.075, .0, .26); book.rotation.set(1.2, 0, 0); L.reachT = 2.6;   // resting on her palm, not through it
  setTimeout(() => { book.setEnabled(false); L.giving = 2; if (cb) cb(); }, 1900); };
const _hp = new V3();
let thread = 0, pause = 0, glance = 0, glanceT = 3;
G.systems.add('lola', (t, dt) => {
  const A = G.avatar, cam = scene.activeCamera, px = A && A.active ? A.x : cam.position.x, pz = A && A.active ? A.z : cam.position.z;
  const dx = px - root.position.x, dz = pz - root.position.z, dist = Math.hypot(dx, dz);
  // where her voice-sense says Ikaw is (local yaw), a little off because she can't see
  let want;
  if (L.atTable) want = .08 * Math.sin(t * .23);                                          // at the table she looks ahead, the way someone who cannot see does
  else if (dist < 8) { want = Math.atan2(dx, dz) - yaw; want = Math.atan2(Math.sin(want), Math.cos(want)); want = G.clamp(want + (G.lolaTalk ? 0 : .14), -1.15, 1.15) * G.smooth(8, 3, dist); }   // listening a little off (she can't see); speaking, she turns right to you
  else { glanceT -= dt; if (glanceT < 0) { glance = G.R(-.5, .5); glanceT = G.R(3, 7); } want = glance * .6; }      // listening around the garden
  PH.stepSpring(look, want, 5.5, .78, dt);                                                // head leads, slight overshoot
  PH.stepSpring(tilt, dist < 8 ? .12 : 0, 3, 1, dt);                                       // tilts her ear toward you
  const talk = L.talking = PH.damp(L.talking, G.lolaTalk ? 1 : 0, 6, dt);
  // acting the line out (story.js sets G.talkLine): a gesture at the start of each line, head emphasis in the rhythm of the words,
  // a slow sway while she speaks; while Ikaw speaks she listens: leans in, nods now and then, brows up
  const TL = G.talkLine, lineT = TL && TL.who === 'Lola Almira' ? t - TL.t0 : 99, gi = TL ? TL.gesture : 0, seed = TL ? TL.seed : 0;
  PH.stepSpring(gestS, talk * (lineT < 1.7 ? 1 : 0), 6.5, .7, dt);
  const listen = L.listen = PH.damp(L.listen, G.ikawTalk && dist < 6 ? 1 : 0, 5, dt);
  L.nodT -= dt; if (listen > .5 && L.nodT < 0) { L.nodT = G.R(1.6, 3.0); nod.v += 1.1; brow.v += 1.6; }
  const emph = talk * Math.max(0, Math.sin(t * 19.5 + seed) * Math.sin(t * 7.3 + seed * .3));                 // the stresses of her speech
  PH.stepSpring(nod, talk * Math.sin(t * 3.1) * .05 + talk * .03 + emph * .045, 14, .55, dt);
  PH.stepSpring(lean, .14 - talk * .06 - listen * .05 + (dist < 3 ? -.03 : 0), 4, .9, dt);   // sits up a little when she talks to you, leans in when she listens
  PH.stepSpring(sway, talk * .03 * Math.sin(t * 1.15 + seed) + listen * .012 * Math.sin(t * .8), 3, .9, dt);
  const br = E.inOutSine((Math.sin(t * 1.6) + 1) / 2);                                     // ~4 s breath
  torso.rotation.x = lean.x + br * .018; torso.rotation.z = sway.x; neck.rotation.x = -lean.x * .55 - br * .01 + nod.x;
  const turnTo = PH.damp(L.turnTo || 0, G.talkName && dist < 6 ? 1 : 0, 3.5, dt); L.turnTo = turnTo; torso.rotation.y = look.x * .42 * turnTo; neck.rotation.y = look.x * (.3 - .06 * turnTo); head.rotation.y = look.x * (.65 - .33 * turnTo) + (gi === 1 ? .12 : 0) * gestS.x; head.rotation.z = tilt.x * Math.sign(look.x || 1) + listen * .08 * Math.sin(t * .6) - sway.x * .5;
  // threading by touch: hands work in turns, with small rests
  pause -= dt; if (pause < 0 && Math.random() < dt * .25) pause = G.R(1.2, 2.6);
  if (L.atTable && !G.lolaTalk) { sipT -= dt; if (sipT < 0) { sipT = G.R(5, 9); L.smellT = 2.2; } }
  L.reachT = Math.max(0, L.reachT - dt); L.smellT = Math.max(0, L.smellT - dt); L.clapT = Math.max(0, L.clapT - dt);
  PH.stepSpring(reach, L.reachT > 0 ? 1 : 0, 5, .75, dt); PH.stepSpring(smell, L.smellT > 0 ? 1 : 0, 4.5, .8, dt);     // reaching out / lifting to her face: eased, slight overshoot
  const busy = Math.max(reach.x, smell.x, L.clapT > 0 ? 1 : 0), work = (pause > 0 ? 0 : 1) * (1 - Math.min(1, busy)); thread += dt * 2.3 * work;
  const clap = L.clapT > 0 ? Math.max(0, Math.sin((1.3 - L.clapT) * 18)) : 0;                 // three quick claps
  for (const a of arms) {
    const ph = thread + (a.sx > 0 ? Math.PI : 0), pull = E.inOutQuad((Math.sin(ph) + 1) / 2) * work;
    const gest = a.sx > 0 ? talk * (.5 + .5 * Math.sin(t * 1.3)) * (1 - busy) : 0;            // her right hand lifts a little as she speaks
    PH.stepSpring(a.lift, gest, 7, .7, dt);
    a.sh.rotation.x = -.05 - pull * .08 - a.lift.x * .35; a.el.rotation.x = -pull * .12 - a.lift.x * .5; a.el.rotation.y = a.sx * pull * .06;
    const rk = a.sx > 0 ? reach.x : reach.x * .25;                                            // the right arm reaches out; the left comes along a little
    a.sh.rotation.x -= 1.05 * rk; a.el.rotation.x -= .15 * rk; a.el.rotation.y -= a.sx * .2 * rk;
    a.sh.rotation.x -= .5 * smell.x; a.el.rotation.x -= 1.55 * smell.x; a.el.rotation.y += a.sx * .3 * smell.x;   // both hands up to her face
    if (clap > 0) { a.sh.rotation.x -= .45; a.el.rotation.x -= 1.2; a.el.rotation.y += a.sx * (.55 - .5 * clap); }
    // the gesture of this line: 0 open hands (a question), 1 pointing (right hand), 2 hand to her chest, 3 an emphatic chop
    const g = gestS.x * (1 - busy), R = a.sx > 0; a.sh.rotation.z = 0;
    if (g > .001) { if (gi === 0) { a.sh.rotation.x -= .28 * g; a.sh.rotation.z = a.sx * .2 * g; a.el.rotation.x -= .5 * g; a.el.rotation.y += a.sx * .3 * g; }
      else if (R && gi === 1) { a.sh.rotation.x -= .6 * g; a.el.rotation.x -= .25 * g; a.el.rotation.y -= a.sx * .15 * g; }
      else if (R && gi === 2) { a.sh.rotation.x -= .25 * g; a.el.rotation.x -= 1.2 * g; a.el.rotation.y -= a.sx * .5 * g; }
      else if (R && gi === 3) { a.sh.rotation.x -= .6 * g; a.el.rotation.x -= 1.05 * g; } }
  }
  neck.rotation.x += .22 * smell.x; PH.stepSpring(brow, smell.x * .5 + clap * .3 + emph * .6 + (gi === 0 ? .4 : 0) * gestS.x, 9, .7, dt);
  mouthN.scaling.y = .01 + 1.1 * talk * Math.max(0, .35 + .65 * Math.sin(t * 11.3) * Math.sin(t * 4.7)) + .5 * smell.x * Math.max(0, Math.sin(t * 2.6));   // speech, and a breath in through the nose and mouth when she smells
  head.position.y = brow.x * .006;
  head.computeWorldMatrix(true); _hp.copyFrom(head.getAbsolutePosition()); hot.pos.set(_hp.x, _hp.y - .25, _hp.z);
}, { order: 61 });
})();
