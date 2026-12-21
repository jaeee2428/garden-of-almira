/* =====================================================================
   story/house-story.js - the ancestral house joins the story (on by default; ?story=0 turns the story off)
   Added to the house in world/structures.js, nothing there changes:
     shutters   : sliding wooden shutters over the four capiz windows; they slide open in the morning and shut at
                  night (springs, staggered), and stay shut through the brownout
     kitchen    : a tin chimney at the back and a plume of wood smoke in the morning (Nang Iday cooking), blown by the wind
     radio      : a transistor radio on the balcony rail with a dial light at night (the Juan Pusong tale also plays here)
     brownout   : the porch light and the window glow flicker and die when chapter IV begins; a lamparilla waits on the
                  balcony by the stairs for Ikaw to pick up and carry (story/ikaw-story.js)
     each day   : starts at the foot of the stairs, with a shot from the balcony over the garden (story/cine.js)
     G.house.brownout(on)   G.house.takeLamp()   G.house.lampPos()   G.house.stairsPos()   G.house.startDay(cb)
   ===================================================================== */
(() => {
const { B, V3, C3, MB, rgb, shade, scene, clamp, hFn } = G, PH = G.physics, root = G.houseRoot, H = G.houseLocalToWorld;
if (!root) return;
const F1 = 2.7, F2 = 5.5, hd = 3.5, hw = 4.7, bz = hd + 1.5;
const K = G.house = { bo: 0, boT: 0, lampTaken: false };

/* ---------- sliding shutters over the capiz windows ---------- */
const WIN = [-3.75, -1.9, 1.9, 3.75], w = 1.45, h = 1.55, y0 = F1 + .78, zz = -hd - .06 - .085;
const shutterMat = G.mat('shutterM', { diffuse: new C3(.3, .19, .11), specular: new C3(.08, .07, .06), power: 20 }); shutterMat.bumpTexture = G.texMats.plankMat.bumpTexture;   // dark stained wood, so they read against the plank wall
const shutters = WIN.map((cx, i) => {
  const mk = sd => { const m = B.MeshBuilder.CreateBox('shutter' + i + sd, { width: w / 2 + .03, height: h + .05, depth: .035 }, scene); m.material = shutterMat; m.parent = root; m.position.set(cx + sd * w / 4, y0 + h / 2, zz); m.receiveShadows = true; m.isPickable = false; G.cast(m); return m; };
  return { cx, L: mk(-1), R: mk(1), open: PH.spring(0), ph: i * .35 };
});
/* ---------- the kitchen: chimney pipe + morning smoke ---------- */
const pipe = B.MeshBuilder.CreateCylinder('kitchenPipe', { height: 1.0, diameter: .16, tessellation: 8 }, scene); pipe.material = G.mat('tinM', { diffuse: new C3(.3, .3, .32), specular: new C3(.2, .2, .2), power: 30 }); pipe.parent = root; pipe.position.set(3.6, 6.2, 4.0); G.cast(pipe);
const cap = B.MeshBuilder.CreateCylinder('kitchenPipeCap', { height: .05, diameter: .3, tessellation: 8 }, scene); cap.material = pipe.material; cap.parent = pipe; cap.position.y = .55;
const smokeTex = (() => { const t = new B.DynamicTexture('smokeTex', { width: 64, height: 64 }, scene, true), g = t.getContext(), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(235,230,225,.55)'); gr.addColorStop(.5, 'rgba(225,220,215,.18)'); gr.addColorStop(1, 'rgba(220,215,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); t.update(); t.hasAlpha = true; return t; })();
const smoke = new B.ParticleSystem('kitchenSmoke', 140, scene); smoke.particleTexture = smokeTex; smoke.emitter = H(3.6, 6.75, 4.0); smoke.minEmitBox = new V3(-.05, 0, -.05); smoke.maxEmitBox = new V3(.05, .1, .05);
smoke.direction1 = new V3(-.15, .9, -.15); smoke.direction2 = new V3(.15, 1.4, .15); smoke.minEmitPower = .7; smoke.maxEmitPower = 1.3; smoke.minLifeTime = 6; smoke.maxLifeTime = 10; smoke.emitRate = 0; smoke.minSize = .5; smoke.maxSize = .9;
smoke.addSizeGradient(0, .4); smoke.addSizeGradient(1, 3.2); smoke.addColorGradient(0, new B.Color4(.85, .84, .86, 0)); smoke.addColorGradient(.15, new B.Color4(.8, .8, .84, .5)); smoke.addColorGradient(.6, new B.Color4(.82, .82, .86, .3)); smoke.addColorGradient(1, new B.Color4(.85, .85, .9, 0)); smoke.blendMode = B.ParticleSystem.BLENDMODE_STANDARD; smoke.start();
/* ---------- a transistor radio on the balcony rail ---------- */
(function radio() {
  const body = B.MeshBuilder.CreateBox('radyo', { width: .27, height: .15, depth: .09 }, scene); body.material = G.mat('radioM', { diffuse: new C3(.45, .3, .18), specular: new C3(.15, .12, .1), power: 40 }); body.parent = root; body.position.set(3.1, F1 + 1.04 + .075, -bz + .09); G.cast(body); body.isPickable = false;
  const grille = B.MeshBuilder.CreateBox('radyoGrille', { width: .13, height: .1, depth: .005 }, scene); grille.material = G.mat('radioGrilleM', { diffuse: new C3(.82, .76, .6), specular: C3.Black() }); grille.parent = body; grille.position.set(-.05, 0, -.047);
  const dial = B.MeshBuilder.CreateBox('radyoDial', { width: .08, height: .05, depth: .005 }, scene); const dm = G.mat('radioDialM', { noLight: true, emissive: new C3(.35, .45, .25) }); G.nightObjs.push({ mat: dm, day: new C3(.3, .38, .22), night: new C3(.55, 1.1, .45) }); dial.material = dm; dial.parent = body; dial.position.set(.07, .02, -.047); K.dialMat = dm;
  const ant = B.MeshBuilder.CreateCylinder('radyoAntenna', { height: .36, diameter: .006, tessellation: 4 }, scene); ant.material = pipe.material; ant.parent = body; ant.position.set(.1, .24, .02); ant.rotation.z = -.35;
  G.hot.push({ pos: new V3(), local: new V3(3.1, F1 + 1.12, -bz + .09), r: 0, r2: .8, kind: 'radyo' });
  G.INFO_OTHER = G.INFO_OTHER || {}; G.INFO_OTHER.radyo = { ceb: 'Radyo', sci: 'the transistor radio on the balcony rail', fact: 'Drama sa radyo in the afternoon: Lola listens to the serials and laughs at Juan Pusong. In a brownout it runs on batteries, the one voice still on in the dark.', color: '#8fbf6a' };
})();
/* ---------- the lamparilla on the balcony (brownout) ---------- */
const lampAt = new V3(-2.25, F1 + .02, -4.65);
let lampMesh = null, lampLight = null;
function buildLamp() {
  const src = scene.getMeshByName('ik_lamparilla'); if (!src) return;
  lampMesh = src.clone('houseLamp'); lampMesh.parent = root; lampMesh.position.set(lampAt.x, lampAt.y + .3, lampAt.z); lampMesh.setEnabled(false); lampMesh.getChildMeshes().forEach(m => { if (m.name.startsWith('ik_flame')) m.isPickable = false; });
  lampLight = new B.PointLight('houseLampLight', new V3(0, -.18, 0), scene); lampLight.parent = lampMesh; lampLight.diffuse = new C3(1, .68, .32); lampLight.specular = C3.Black(); lampLight.range = 8; lampLight.intensity = 0;
  if (G.addOrb) { G.addOrb(H(lampAt.x, lampAt.y + .1, lampAt.z), 1.4, 0, 0, true); K.lampOrb = G.orbs[G.orbs.length - 1]; }                                  // a warm halo, so the lamp reads as light from the garden
  G.hot.push({ pos: new V3(), local: new V3(lampAt.x, lampAt.y + .15, lampAt.z), r: 0, r2: .7, kind: 'lamparilla', house: true });
  G.INFO_OTHER.lamparilla = { ceb: 'Lamparilla', sci: 'a small kerosene lamp', fact: 'The light of every brownout: a tin lamp with a cotton wick, kept on the balcony with the matches.', color: '#ffc46a' };
}
K.lampPos = () => H(lampAt.x, lampAt.y + .3, lampAt.z);
K.stairsPos = () => H(-2.2, 0, -8.3);
K.takeLamp = () => { if (K.lampTaken) return false; K.lampTaken = true; if (lampMesh) lampMesh.setEnabled(false); if (K.lampOrb) K.lampOrb.base.set(0, -50, 0); G.hot.forEach(hh => { if (hh.kind === 'lamparilla') hh.r2 = 0; }); if (G.ikaw) G.ikaw.lamp(true); return true; };
K.brownout = on => { if (!!on === !!K.boOn) return; K.boOn = !!on; K.boT = on ? 3.2 : 0; if (!on) { K.lampTaken = false; if (G.ikaw) G.ikaw.lamp(false); if (lampMesh) lampMesh.setEnabled(false); } };
K.startDay = cb => {                                                       // Ikaw at the foot of the stairs, looking out over the garden; a shot from the balcony rail
  const A = G.avatar, p = K.stairsPos(), yaw = -Math.PI / 2; if (A) { A.enter(p.x, p.z, yaw); A.setView('third'); G.player.yaw = yaw; G.player.pitch = .12; }
  if (G.cine) G.cine.houseShot({ hold: 4.4, cb }); else if (cb) cb();
};
/* ---------- per frame ---------- */
const capMat = scene.getMaterialByName('capiz'), capDay = new C3(.05, .045, .03), bulbMat = scene.getMaterialByName('porchLampMat'), bulbDay = new C3(.35, .28, .18);
let dayK = 1;
G.systems.add('houseStory', (t, dt) => {
  const S = G.state || {}, night = S.night || 0, u = G.timeU || 0;
  // shutters: open by day, shut after dark and through the brownout (each a beat behind the last)
  const want = night < .55 && !K.boOn ? 1 : 0;
  shutters.forEach(s => { PH.stepSpring(s.open, want, 1.6 + .2 * Math.sin(s.ph), .85, dt); const k = clamp(s.open.x, 0, 1.04), slide = (w / 2 + .1) * G.ease.inOutSine(clamp(k, 0, 1)); s.L.position.x = s.cx - w / 4 - slide; s.R.position.x = s.cx + w / 4 + slide; });
  // kitchen smoke in the morning, bent by the wind
  const morning = G.smooth(.02, .08, u) * (1 - G.smooth(.28, .4, u)); smoke.emitRate = 18 * morning; const W = G.windState; smoke.gravity.set(W.dx * W.gain * .9, .05, W.dz * W.gain * .9);
  // brownout: the porch light and window glow flicker, then die; the lamparilla on the balcony is lit
  if (K.boOn) { K.boT = Math.max(0, K.boT - dt); const fl = K.boT > 0 ? (Math.sin(t * 37) * Math.sin(t * 11) > -.2 ? .6 + .4 * Math.sin(t * 53) : 0) * clamp(K.boT / 3.2, 0, 1) : 0;
    if (G.porchLight) G.porchLight.intensity = 2.2 * clamp(night * 1.4, 0, 1) * fl; if (capMat) capMat.emissiveColor.copyFrom(capDay).addInPlace(new C3(1, .67, .29).scale(fl)); if (bulbMat) bulbMat.emissiveColor.copyFrom(bulbDay).scaleInPlace(.5 + .5 * fl); if (K.dialMat) K.dialMat.emissiveColor.set(.55, 1.1, .45);
    if (!lampMesh) buildLamp(); if (lampMesh && !K.lampTaken) { lampMesh.setEnabled(true); lampLight.intensity = 2.2 + .3 * Math.sin(t * 7.3) * Math.sin(t * 3.1); } }
}, { order: 99 });
})();
