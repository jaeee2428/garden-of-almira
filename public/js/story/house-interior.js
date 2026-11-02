/* =====================================================================
   story/house-interior.js - the upper floor of the ancestral house, and the way up (loaded only with ?story=1)
   Nothing in world/structures.js changes; this adds:
     walking : the front stairs are a ramp you simply walk up and down, the balcony and the upper floor are floors
               (G.walkH), the house's ground-floor block only stops you at ground level, and the upper floor has its own walls,
               rails and furniture as obstacles (yMin / yMax levels in game/avatar.js)
     the door: walk to the front door from the balcony and the screen dips to black and you are inside; walk back to it and
               you are out on the balcony again (no extra keys)
     inside  : narra plank floor and a beamed ceiling, the capiz windows lit from outside, the door, a partition with a curtain,
               a dining table with a lace runner on a banig, chairs, breakfast for Cebu: puto maya on banana leaves on a bilao,
               ripe mango, a chocolatera of sikwate with its batirol, tasa cups with steam; a capiz lamp over the table, a
               Santo Nino altar with candles and sampaguita, an aparador with a mirror, a banggerahan of plates, a rocking chair
               that rocks, a treadle sewing machine, a banga of water, framed photos, a calendar
     light   : interior surfaces carry a warm bounce (emissive), the capiz glows by day, the porch lamp moves in over the table
               while you are inside (no new lights: a new light would recompile every material)
     camera  : stays inside the room and under the ceiling (G.camLimit)
   G.interior.where() -> 'inside' | 'balcony' | 'stairs' | 'ground'   G.interior.route(target) -> where to point the arrow
   G.interior.breakfast(cb)   chapter I: Lola at the table, Nang Iday stirring the sikwate, Bebe eating, Ikaw at the door
   ===================================================================== */
(() => {
const { B, V3, C3, MB, rgb, shade, mixA, scene, hFn, clamp } = G, root = G.houseRoot, Hw = G.houseLocalToWorld, H = G.L.house, PH = G.physics;
if (!root) return;
const HY = G.houseY, F1 = 2.7, F2 = 5.5, HW = 4.7, HD = 3.5, BZ = HD + 1.5, SX0 = -2.8, SX1 = -1.6, STEPS = 9, RUN = .27, SZ0 = -BZ - STEPS * RUN, FLOOR = F1 + .02;
const c = Math.cos(H.yaw), s = Math.sin(H.yaw);
const toLocal = (x, z) => { const dx = x - H.x, dz = z - H.z; return [dx * c - dz * s, dx * s + dz * c]; };
const UP = HY + 1.2;                                                                           // above this you are on the upper level

/* ---------- walking: stairs, balcony, upper floor ---------- */
const onStairs = (lx, lz) => lx > SX0 - .05 && lx < SX1 + .05 && lz > SZ0 - .05 && lz < -BZ + .02;
const onBalcony = (lx, lz) => Math.abs(lx) < HW + .25 && lz >= -BZ && lz < -HD + .05;
const inRoom = (lx, lz) => Math.abs(lx) < HW - .05 && Math.abs(lz) < HD - .05;
const prevWalk = G.walkH;
G.walkH = (x, z, y) => {
  const [lx, lz] = toLocal(x, z), g = prevWalk ? prevWalk(x, z, y) : hFn(x, z);
  if (onStairs(lx, lz)) { const t = clamp((lz - SZ0) / (-BZ - SZ0), 0, 1); return Math.max(g, HY - .1 + t * (FLOOR + .1)); }   // a ramp along the steps
  if (y > UP && (onBalcony(lx, lz) || inRoom(lx, lz))) return HY + FLOOR;
  return g;
};
const where = () => { const A = G.avatar; if (!A || !A.active) return 'ground'; const [lx, lz] = toLocal(A.x, A.z);
  if (A.y > UP && inRoom(lx, lz)) return 'inside'; if (A.y > UP && onBalcony(lx, lz)) return 'balcony'; if (onStairs(lx, lz) && A.y > HY + .2) return 'stairs'; return 'ground'; };
// obstacles: the house's ground block only at ground level; the upper floor gets its own (local box -> world box)
const houseBox = G.obstacles.find(o => o.box && o.x === H.x && o.z === H.z); if (houseBox) houseBox.yMax = UP;
const wall = (lx0, lz0, lx1, lz1, lo = UP) => { const cx = (lx0 + lx1) / 2, cz = (lz0 + lz1) / 2, p = Hw(cx, 0, cz); G.obstacles.push({ box: true, x: p.x, z: p.z, hw: Math.abs(lx1 - lx0) / 2, hd: Math.abs(lz1 - lz0) / 2, yaw: H.yaw, yMin: lo, tag: 'house upper' }); };
wall(-HW - .25, -BZ + .02, SX0 - .02, -BZ + .14); wall(SX1 + .02, -BZ + .02, HW + .25, -BZ + .14);   // balcony front rail (open at the stairs)
wall(-HW - .3, -BZ, -HW - .18, -HD); wall(HW + .18, -BZ, HW + .3, -HD);                          // balcony side rails
wall(-HW - .2, -HD - .08, HW + .2, -HD + .08);                                                  // the front wall (the door is a transition, below)
wall(-HW - .2, HD - .08, HW + .2, HD + .08); wall(-HW - .08, -HD, -HW + .08, HD); wall(HW - .08, -HD, HW + .08, HD);   // back and side walls
wall(SX0 - .12, SZ0, SX0 - .04, -BZ, HY + .5); wall(SX1 + .04, SZ0, SX1 + .12, -BZ, HY + .5);  // stair rails: once you are on the steps you do not fall off the side

/* ---------- materials: warm bounce light on the inside surfaces, glowing capiz ---------- */
const IN = G.mat('interiorM', { emissive: new C3(.2, .16, .12), specular: new C3(.06, .05, .04), power: 22 });
const capIn = G.mat('capizIn', { emissive: new C3(.95, .85, .62), diffuse: new C3(.95, .9, .8), specular: C3.Black() });
const lampM = G.mat('capizLampM', { emissive: new C3(.5, .42, .3), diffuse: new C3(.95, .9, .8), specular: C3.Black() });
G.onTime.push(S => { const n = S.night || 0; capIn.emissiveColor.set(.95 - .8 * n, .85 - .72 * n, .62 - .48 * n); lampM.emissiveColor.set(.5 + .9 * n, .42 + .6 * n, .3 + .25 * n); });
const meshes = [];
const build = (name, fill, mat = IN, cast = true) => { const mb = new MB(); fill(mb); const m = mb.build('in_' + name, mat); m.parent = root; m.isPickable = false; m.receiveShadows = true; if (cast) G.cast(m); meshes.push(m); return m; };
const box6 = (mb, x0, y0, z0, x1, y1, z1, cf) => { const f = typeof cf === 'function' ? cf : () => cf; const F = [[[x0, y0, z1], [x1, y0, z1], [x0, y1, z1]], [[x1, y0, z0], [x0, y0, z0], [x1, y1, z0]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z0]], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z1]], [[x0, y1, z1], [x1, y1, z1], [x0, y1, z0]], [[x0, y0, z0], [x1, y0, z0], [x0, y0, z1]]];
  F.forEach(([o, p, q], k) => mb.grid(1, 1, (u, v) => [o[0] + (p[0] - o[0]) * u + (q[0] - o[0]) * v, o[1] + (p[1] - o[1]) * u + (q[1] - o[1]) * v, o[2] + (p[2] - o[2]) * u + (q[2] - o[2]) * v], (u, v) => f(k, u, v))); };
// lathe: a turned shape (legs, cups, pots), wound so its faces point outward
const lathe = (mb, x, y, z, prof, n, cf) => { const m = prof.length - 1; mb.grid(n, m * 2, (u, v) => { const t = v * m, i = Math.min(m - 1, Math.floor(t)), f = t - i, r = prof[i][0] + (prof[i + 1][0] - prof[i][0]) * f, h = prof[i][1] + (prof[i + 1][1] - prof[i][1]) * f, a = -u * 6.283; return [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r]; }, typeof cf === 'function' ? cf : () => cf); };
const NARRA = rgb('#7a4a2a'), NARRA2 = rgb('#93603a'), DARKW = rgb('#4a2e1a'), wood = (k = 1) => (f, u, v) => shade(mixA(NARRA, NARRA2, .5 + .5 * Math.sin(u * 31 + v * 7)), k * (f === 4 ? 1.06 : .94));
const T = FLOOR + .76;                                                                         // the table top

/* ---------- the room ---------- */
build('floor', mb => { const n = 26; for (let i = 0; i < n; i++) { const x0 = -HW + .05 + i * (2 * HW - .1) / n, x1 = x0 + (2 * HW - .1) / n - .008, tone = (i * 37 % 10) / 10;
  mb.grid(1, 6, (u, v) => [x0 + (x1 - x0) * u, FLOOR, -HD + .05 + v * (2 * HD - .1)], (u, v) => shade(mixA(rgb('#6e4126'), rgb('#9a6438'), tone), .9 + .14 * Math.sin(v * 9 + i))); } }, IN, false);   // wide narra planks, polished
build('ceiling', mb => { mb.grid(1, 1, (u, v) => [-HW + u * 2 * HW, F2 - .08, HD - v * 2 * HD], () => rgb('#c9b08a'));
  for (let x = -HW + .6; x < HW; x += 1.15) box6(mb, x - .06, F2 - .26, -HD, x + .06, F2 - .08, HD, wood(.8)); }, IN, false);   // a pale board ceiling under dark beams
build('baseboard', mb => { for (const z of [-HD + .03, HD - .03]) box6(mb, -HW, FLOOR, z - .02, HW, FLOOR + .14, z + .02, DARKW); for (const x of [-HW + .03, HW - .03]) box6(mb, x - .02, FLOOR, -HD, x + .02, FLOOR + .14, HD, DARKW); });
// the capiz windows from inside (sun through the shells) and the door
const WIN = [-3.75, -1.9, 1.9, 3.75], wy0 = F1 + .78, wh = 1.55, ww = 1.45;
build('capizIn', mb => { for (const cx of WIN) for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) { const pw = ww / 5, ph = wh / 6, g = .02; mb.grid(1, 1, (u, v) => [cx - ww / 2 + i * pw + g + u * (pw - 2 * g), wy0 + j * ph + g + v * (ph - 2 * g), -HD + .07], () => shade(rgb('#fff4dc'), .9 + .1 * Math.sin(i * 3 + j * 5 + cx))); } }, capIn, false);
build('winFrames', mb => { for (const cx of WIN) { for (let i = 0; i <= 5; i++) box6(mb, cx - ww / 2 + i * ww / 5 - .012, wy0, -HD + .06, cx - ww / 2 + i * ww / 5 + .012, wy0 + wh, -HD + .1, DARKW); for (let j = 0; j <= 6; j++) box6(mb, cx - ww / 2, wy0 + j * wh / 6 - .012, -HD + .06, cx + ww / 2, wy0 + j * wh / 6 + .012, -HD + .1, DARKW);
  box6(mb, cx - ww / 2 - .08, wy0 - .1, -HD + .06, cx + ww / 2 + .08, wy0, -HD + .2, wood(1)); }                                          // the sill
  for (const sd of [-1, 1]) { box6(mb, sd * .02, FLOOR, -HD + .05, sd * .76, FLOOR + 2.3, -HD + .1, wood(.85)); for (const yy of [.6, 1.5]) box6(mb, sd * .1, FLOOR + yy, -HD + .1, sd * .66, FLOOR + yy + .55, -HD + .12, wood(.7)); } });   // the double door, panelled
// the partition to the bedrooms, with a doorway and a floral curtain
const PX = 2.0;
build('partition', mb => { box6(mb, PX - .05, FLOOR, -HD, PX + .05, F2 - .08, -.6, wood(.95)); box6(mb, PX - .05, FLOOR, .6, PX + .05, F2 - .08, HD, wood(.95)); box6(mb, PX - .05, FLOOR + 2.15, -.6, PX + .05, F2 - .08, .6, wood(.9));
  for (let z = -HD + .3; z < HD; z += .5) if (Math.abs(z) > .7) box6(mb, PX - .07, FLOOR + 2.4, z - .2, PX - .05, FLOOR + 2.75, z + .2, (f, u, v) => shade(rgb('#d9c8a0'), .9 + .1 * Math.sin(u * 20))); });   // calado vents above the doors
build('curtain', mb => mb.grid(20, 10, (u, v) => [PX - .1 + .03 * Math.sin(u * 22), FLOOR + 2.12 - v * 2.0, -.58 + u * 1.16], (u, v) => (Math.sin(u * 40) * Math.sin(v * 30) > .6 ? rgb('#d65a6a') : shade(rgb('#f2e6cc'), .92 + .08 * Math.sin(u * 22)))), IN, false);
wall(PX - .1, -HD, PX + .1, HD);                                                               // the curtain closes the bedrooms (not part of the story)
// a banig under the table
const TX = -1.4, TZ = .8;
build('banig', mb => mb.grid(24, 16, (u, v) => [TX - 1.4 + u * 2.8, FLOOR + .006, TZ - 1.0 + v * 2.0], (u, v) => { const a = Math.floor(u * 48), b = Math.floor(v * 32), k = (a + b) % 2, band = (b % 8 === 3) ? rgb('#a83248') : (b % 8 === 5) ? rgb('#2f6b5a') : null; return band || shade(k ? rgb('#d8c08a') : rgb('#bfa264'), .95); }), IN, false);
// the dining table (narra, turned legs) with a lace runner
build('table', mb => { box6(mb, TX - .85, T - .05, TZ - .48, TX + .85, T, TZ + .48, wood(1.05)); box6(mb, TX - .8, T - .14, TZ - .43, TX + .8, T - .05, TZ + .43, wood(.8));
  for (const [dx, dz] of [[-.75, -.38], [.75, -.38], [-.75, .38], [.75, .38]]) lathe(mb, TX + dx, FLOOR, TZ + dz, [[.035, 0], [.03, .08], [.045, .14], [.028, .3], [.04, .45], [.026, .62], [.04, .7]], 10, wood(.9));
  mb.grid(16, 1, (u, v) => [TX - .7 + u * 1.4, T + .002, TZ - .2 + v * .4], (u, v) => shade(rgb('#f7f2e4'), .95 + .05 * Math.sin(u * 60)));
  for (const sd of [-1, 1]) mb.grid(32, 1, (u, v) => [TX - .7 + u * 1.4, T + .003, TZ + sd * (.2 + .03 * v + .012 * Math.max(0, Math.sin(u * 32 * 3.14)))], () => rgb('#fbf8ef')); });   // scalloped lace edges
wall(TX - .85, TZ - .48, TX + .85, TZ + .48);
// chairs: narra frames with rattan seats; Lola's at the head of the table
const CH = [{ x: TX - 1.12, z: TZ, a: Math.PI / 2, lola: true }, { x: TX - .4, z: TZ - .78, a: 0 }, { x: TX + .4, z: TZ - .78, a: 0 }, { x: TX - .4, z: TZ + .78, a: Math.PI }, { x: TX + .4, z: TZ + .78, a: Math.PI }];
build('chairs', mb => CH.forEach(ch => { const ca = Math.cos(ch.a), sa = Math.sin(ch.a), P = (x, z) => [ch.x + x * ca + z * sa, ch.z - x * sa + z * ca];
  const bx = (x0, y0, z0, x1, y1, z1, cf) => { const [ax, az] = P(x0, z0), [bx2, bz] = P(x1, z1); box6(mb, Math.min(ax, bx2), y0, Math.min(az, bz), Math.max(ax, bx2), y1, Math.max(az, bz), cf); };
  for (const [x, z] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) bx(x - .02, FLOOR, z - .02, x + .02, FLOOR + .45, z + .02, wood(.85));
  bx(-.22, FLOOR + .43, -.22, .22, FLOOR + .47, .22, (f, u, v) => shade(mixA(rgb('#c8a464'), rgb('#a8844a'), (Math.floor(u * 14) + Math.floor(v * 14)) % 2), .95));   // rattan weave
  for (const x of [-.2, .2]) bx(x - .02, FLOOR + .45, -.22, x + .02, FLOOR + 1.0, -.18, wood(.85)); bx(-.2, FLOOR + .8, -.22, .2, FLOOR + .96, -.19, wood(.9)); }));
CH.forEach(ch => wall(ch.x - .18, ch.z - .18, ch.x + .18, ch.z + .18));
// breakfast: puto maya on banana leaves on a bilao, ripe mango, the chocolatera and batirol, tasa cups of sikwate
const steamAt = [];
build('breakfast', mb => {
  const bx = TX + .05, bz = TZ; mb.grid(28, 2, (u, v) => { const a = u * 6.283, r = .2 + .03 * v; return [bx + Math.cos(a) * r, T + .01 + .03 * v, bz + Math.sin(a) * r]; }, (u, v) => shade(mixA(rgb('#d9bd84'), rgb('#b8975a'), (Math.floor(u * 40) + Math.floor(v * 2)) % 2), .95));   // the bilao (round woven tray)
  mb.grid(28, 2, (u, v) => { const a = u * 6.283, r = .2 * (1 - v); return [bx + Math.cos(a) * r, T + .012, bz + Math.sin(a) * r]; }, (u, v) => shade(rgb('#c9a96c'), .9));
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + .3; mb.grid(8, 3, (u, v) => { const L2 = .3, w = .07 * Math.sin(Math.PI * u); return [bx + Math.cos(a) * (u - .5) * L2 - Math.sin(a) * (v - .5) * w * 2, T + .016 + .005 * Math.sin(u * 3.14), bz + Math.sin(a) * (u - .5) * L2 + Math.cos(a) * (v - .5) * w * 2]; }, (u, v) => shade(rgb('#3f8a3a'), .85 + .2 * Math.abs(v - .5))); }   // banana leaves
  const puto = [[-.08, -.05, 1], [.06, -.08, 0], [.1, .05, 1], [-.04, .09, 0], [-.12, .05, 0], [.0, .0, 1]];
  for (const [x, z, ube] of puto) mb.ellipsoid(bx + x, T + .04, bz + z, .045, .032, .045, 12, 8, (u, v) => ube ? shade(rgb('#7a3d76'), .85 + .2 * v) : shade(rgb('#f2ecdc'), .88 + .15 * v));   // puto maya: white and ube
  for (let k = 0; k < 4; k++) { const a = k * .5 - .8, mx = TX + .55 + Math.cos(a) * .05, mz = TZ + .22 + Math.sin(a) * .05; mb.grid(8, 3, (u, v) => { const t2 = (u - .5) * 1.4; return [mx + Math.cos(a) * .06 * t2, T + .012 + .022 * Math.sin(v * 3.14) * Math.cos(t2), mz + Math.sin(a) * .06 * t2 + (v - .5) * .045 * Math.cos(t2)]; }, (u, v) => shade(rgb('#f7b52a'), .9 + .15 * v)); }   // mango cheeks
  lathe(mb, TX + .58, T + .006, TZ + .22, [[.0, 0], [.1, 0], [.1, .012], [.0, .014]], 18, rgb('#f4f0e6'));                                                    // their plate
  const cx = TX + .55, cz = TZ - .2; lathe(mb, cx, T, cz, [[.0, 0], [.065, 0], [.075, .03], [.08, .12], [.07, .17], [.062, .19], [.066, .2]], 18, (u, v) => shade(rgb('#a8a49a'), .8 + .3 * Math.max(0, Math.sin(u * 6.283 * 2 + .5))));   // the chocolatera (aluminum)
  mb.tube([new V3(cx - .07, T + .16, cz), new V3(cx - .2, T + .17, cz), new V3(cx - .24, T + .17, cz)], .011, 6, () => rgb('#3a2a1c'));                   // its long handle
  mb.tube([new V3(cx + .015, T + .05, cz), new V3(cx + .02, T + .34, cz + .01)], .008, 6, () => rgb('#8a5a32')); mb.ellipsoid(cx + .015, T + .07, cz, .03, .03, .03, 10, 8, () => rgb('#8a5a32'));   // the batirol in the pot
  steamAt.push([cx, T + .21, cz]);
  for (const [x, z] of [[TX - .65, TZ], [TX - .3, TZ - .3], [TX + .3, TZ - .3], [TX - .3, TZ + .3], [TX + .3, TZ + .3]]) { lathe(mb, x, T + .002, z, [[0, 0], [.065, 0], [.068, .008], [0, .01]], 14, rgb('#f4f0e6'));   // saucer
    lathe(mb, x, T + .008, z, [[0, 0], [.024, 0], [.03, .02], [.034, .05], [.035, .052]], 14, (u, v) => v > .85 ? rgb('#3a5f9a') : rgb('#f6f3ec'));   // tasa, blue rim
    mb.grid(12, 1, (u, v) => { const a = u * 6.283, r = .032 * (1 - v); return [x + Math.cos(a) * r, T + .053, z + Math.sin(a) * r]; }, () => rgb('#3a1e10')); steamAt.push([x, T + .07, z]); }
  for (let k = 0; k < 5; k++) mb.ellipsoid(TX + .28 + k * .035, T + .007, TZ - .05, .016, .006, .016, 8, 4, () => rgb('#4a2614'));   // a few tablea discs
});
// the capiz lamp over the table (on its chain)
build('lampChain', mb => { mb.tube([new V3(TX, F2 - .08, TZ), new V3(TX, F2 - .75, TZ)], .006, 4, () => rgb('#3a3a36')); }, IN, false);
const lamp = build('lamp', mb => { lathe(mb, TX, F2 - 1.05, TZ, [[.0, 0], [.16, .02], [.24, .12], [.2, .22], [.1, .28], [.03, .3]], 20, (u, v) => shade(rgb('#fff1d2'), .92 + .1 * Math.sin(u * 40)));
  for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; mb.tube([new V3(TX + Math.cos(a) * .22, F2 - 1.02, TZ + Math.sin(a) * .22), new V3(TX + Math.cos(a) * .24, F2 - 1.14, TZ + Math.sin(a) * .24)], .012, 4, () => rgb('#f6ead0')); } }, lampM, false);   // capiz fringe
// the altar: a corner shelf with the Santo Nino, candles, sampaguita, a vase
const AX = -3.9, AZ = 3.25, AY = FLOOR + 1.15;
build('altar', mb => { box6(mb, AX - .45, AY - .04, AZ - .25, AX + .45, AY, AZ + .2, wood(.9)); for (const x of [-.4, .4]) box6(mb, AX + x - .02, AY - .3, AZ + .14, AX + x + .02, AY, AZ + .18, wood(.8));
  mb.grid(10, 2, (u, v) => [AX - .44 + u * .88, AY - v * .06, AZ - .26], (u, v) => shade(rgb('#f6efe0'), .95));                                // a lace edge on the shelf
  const sx = AX, sz = AZ;                                                                                                                       // the Santo Nino: red cape, gold crown, the globe in his hand
  mb.grid(16, 6, (u, v) => { const a = u * 6.283, r = .07 - .04 * v; return [sx + Math.cos(a) * r, AY + v * .2, sz + Math.sin(a) * r * .8]; }, (u, v) => shade(rgb('#b8202a'), .85 + .2 * v + (Math.sin(u * 30) > .9 ? .3 : 0)));
  mb.ellipsoid(sx, AY + .23, sz, .028, .032, .028, 10, 8, () => rgb('#e8c6a4')); lathe(mb, sx, AY + .25, sz, [[.026, 0], [.03, .03], [.012, .06], [.0, .07]], 10, rgb('#e2b84a'));
  mb.ellipsoid(sx + .05, AY + .14, sz + .03, .016, .016, .016, 8, 6, () => rgb('#e2b84a')); mb.tube([new V3(sx - .05, AY + .1, sz + .02), new V3(sx - .06, AY + .3, sz + .02)], .004, 4, () => rgb('#e2b84a'));   // globe, sceptre
  for (const x of [-.25, .25]) { lathe(mb, AX + x, AY, AZ - .05, [[.0, 0], [.03, 0], [.03, .015], [.012, .02], [.012, .14], [0, .145]], 10, (u, v) => v > .2 ? rgb('#f6efe0') : rgb('#c9a64a')); }   // candles in brass
  for (let k = 0; k < 18; k++) { const t = k / 17, x = AX - .2 + .4 * t; mb.ellipsoid(x, AY + .12 - .07 * Math.sin(Math.PI * t), AZ - .1, .012, .012, .012, 6, 4, () => rgb('#fbf8ef')); }   // a sampaguita garland in front
  lathe(mb, AX + .36, AY, AZ + .05, [[0, 0], [.035, 0], [.045, .05], [.025, .11], [.03, .13]], 12, rgb('#3a6a8a'));                                // vase
  for (let k = 0; k < 4; k++) { const a = k * 1.6; mb.tube([new V3(AX + .36, AY + .12, AZ + .05), new V3(AX + .36 + Math.cos(a) * .04, AY + .26, AZ + .05 + Math.sin(a) * .04)], .003, 3, () => rgb('#3f7a2e')); mb.ellipsoid(AX + .36 + Math.cos(a) * .045, AY + .27, AZ + .05 + Math.sin(a) * .045, .02, .014, .02, 8, 5, () => rgb('#e0405a')); }
});
const altarFlames = [-.25, .25].map(x => { const f = B.MeshBuilder.CreateSphere('in_altarFlame', { diameter: 1, segments: 6 }, scene); f.scaling.set(.012, .03, .012); f.material = G.mat('in_flameM', { noLight: true, emissive: new C3(1.6, .95, .3) }); f.parent = root; f.position.set(AX + x, AY + .165, AZ - .05); f.isPickable = false; meshes.push(f); return f; });
wall(AX - .45, AZ - .25, AX + .45, AZ + .2);
// the aparador (wardrobe) with a mirror; the banggerahan (dish rack) with plates; a banga of water
build('aparador', mb => { const x0 = .3, x1 = 1.4, z0 = HD - .55, z1 = HD - .06; box6(mb, x0, FLOOR, z0, x1, FLOOR + 1.95, z1, wood(.75)); box6(mb, x0 - .03, FLOOR + 1.95, z0 - .03, x1 + .03, FLOOR + 2.05, z1, wood(.9));
  mb.grid(1, 1, (u, v) => [x0 + .04 + u * (x1 - x0 - .08), FLOOR + .22 + v * 1.66, z0 + .03], () => rgb('#2a1a10'));                          // the dark inside, seen when the doors open
  for (const [y, k] of [[.5, 0], [1.0, 1], [1.45, 2]]) { box6(mb, x0 + .05, FLOOR + y - .02, z0 + .04, x1 - .05, FLOOR + y, z1 - .03, wood(.7));
    for (let q = 0; q < 4; q++) box6(mb, x0 + .08 + q * .25, FLOOR + y, z0 + .08, x0 + .3 + q * .25, FLOOR + y + .07 + (q % 2) * .03, z1 - .08, ['#e8dcc4', '#b8443c', '#4a6a8a', '#efe8d8', '#c9a64a', '#6a8a5a'][(q + k * 2) % 6].startsWith('#') ? rgb(['#e8dcc4', '#b8443c', '#4a6a8a', '#efe8d8', '#c9a64a', '#6a8a5a'][(q + k * 2) % 6]) : null); }   // folded clothes: her baro't saya, the good tablecloth
  box6(mb, x0 + .04, FLOOR, z0 - .02, x1 - .04, FLOOR + .2, z0, wood(.6)); });
wall(.3, HD - .55, 1.4, HD - .06);
build('banggerahan', mb => { const x0 = -2.9, x1 = -1.9, z = HD - .25; for (const y of [1.0, 1.35, 1.7]) { box6(mb, x0, FLOOR + y, z - .2, x1, FLOOR + y + .025, z + .18, wood(.85)); for (let k = 0; k < 9; k++) box6(mb, x0 + .02 + k * .115, FLOOR + y + .025, z - .2, x0 + .045 + k * .115, FLOOR + y + .04, z + .18, wood(.7)); }
  for (const x of [x0, x1]) box6(mb, x - .025, FLOOR, z - .2, x + .025, FLOOR + 1.9, z + .18, wood(.8));
  for (let k = 0; k < 7; k++) mb.grid(14, 1, (u, v) => { const a = u * 6.283, r = .1 * (1 - v * .1); return [x0 + .12 + k * .13, FLOOR + 1.38 + .1 + Math.sin(a) * r, z + .05 + Math.cos(a) * r * .15]; }, () => rgb('#f4f0e6'));   // plates on edge
  for (let k = 0; k < 5; k++) lathe(mb, x0 + .15 + k * .17, FLOOR + 1.04, z, [[0, 0], [.03, 0], [.035, .07], [.036, .075]], 10, (u, v) => v > .85 ? rgb('#3a5f9a') : rgb('#f6f3ec')); });
wall(-2.95, HD - .45, -1.85, HD - .07);
build('banga', mb => { lathe(mb, -4.2, FLOOR, 2.3, [[0, 0], [.12, 0], [.2, .1], [.22, .22], [.17, .36], [.1, .42], [.12, .45]], 18, (u, v) => shade(rgb('#9a5430'), .85 + .2 * Math.sin(u * 20) * .3 + .1 * v));
  mb.tube([new V3(-4.2, FLOOR + .45, 2.3), new V3(-4.05, FLOOR + .55, 2.32)], .008, 4, () => rgb('#c8a464')); mb.ellipsoid(-4.02, FLOOR + .56, 2.32, .04, .02, .04, 8, 5, () => rgb('#5a3a22')); });   // with a coconut-shell dipper (kabo)
G.obstacles.push((() => { const p = Hw(-4.2, 0, 2.3); return { x: p.x, z: p.z, r: .3, yMin: UP, tag: 'banga' }; })());
// a treadle sewing machine by the window; framed photos and a calendar on the walls
build('sewing', mb => { const x = -3.4, z = -3.05; box6(mb, x - .45, FLOOR + .72, z - .22, x + .45, FLOOR + .76, z + .22, wood(.9)); for (const sx of [-.4, .4]) box6(mb, x + sx - .03, FLOOR, z - .2, x + sx + .03, FLOOR + .72, z + .2, rgb('#2a2a2a'));
  box6(mb, x - .3, FLOOR + .76, z - .07, x + .2, FLOOR + .86, z + .07, rgb('#1d1d1d')); box6(mb, x + .12, FLOOR + .86, z - .06, x + .2, FLOOR + 1.02, z + .06, rgb('#1d1d1d')); box6(mb, x - .3, FLOOR + .96, z - .06, x + .2, FLOOR + 1.04, z + .06, rgb('#1d1d1d'));
  mb.grid(10, 1, (u, v) => [x - .1 + .02, FLOOR + .9 + .002, z + .072], () => rgb('#c9a64a'));
  mb.grid(16, 1, (u, v) => { const a = u * 6.283; return [x + .1, FLOOR + .25 + Math.sin(a) * .18, z + Math.cos(a) * .18]; }, () => rgb('#2a2a2a')); });   // the treadle wheel
wall(-3.85, -3.27, -2.95, -2.83);
build('frames', mb => { [[-1.2, 1.9, .5, .38, '#7a6a5a'], [-.3, 1.95, .36, .46, '#6a5a4a'], [.6, 1.85, .44, .34, '#8a7a66']].forEach(([z, y, w, h, tone]) => { const x = -HW + .06;
    box6(mb, x, FLOOR + y - h / 2, z - w / 2, x + .03, FLOOR + y + h / 2, z + w / 2, wood(.6)); mb.grid(4, 4, (u, v) => [x + .032, FLOOR + y - h / 2 + .04 + v * (h - .08), z - w / 2 + .04 + u * (w - .08)], (u, v) => shade(rgb(tone), .7 + .5 * Math.exp(-(((u - .5) ** 2 + (v - .6) ** 2) * 8)))); });   // sepia family photos
  const cx2 = -.2, cy = FLOOR + 1.7, z = HD - .06; mb.grid(1, 1, (u, v) => [cx2 - .2 + u * .4, cy - .3 + v * .55, z], (u, v) => v > .7 ? rgb('#c43a2e') : rgb('#f6f1e4'));   // a calendar from the sari-sari store
  for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) mb.grid(1, 1, (u, v) => [cx2 - .17 + k * .05 + u * .03, cy - .26 + r * .065 + v * .03, z - .002], () => rgb('#d8d0c0')); });
// the rocking chair by the front windows (it rocks a little when someone has just stood up from it)
const rockN = new B.TransformNode('in_rockN', scene); rockN.parent = root; rockN.position.set(1.1, FLOOR, -2.5); rockN.rotation.y = -.5;
(() => { const mb = new MB(); for (const sd of [-1, 1]) { const pts = []; for (let k = 0; k <= 12; k++) { const a = (k / 12 - .5) * 1.2; pts.push(new V3(sd * .24, .6 - Math.cos(a) * .6 + .02, Math.sin(a) * .6)); } mb.tube(pts, .02, 6, () => NARRA); }
  box6(mb, -.24, .4, -.22, .24, .44, .22, (f, u, v) => shade(mixA(rgb('#c8a464'), rgb('#a8844a'), (Math.floor(u * 14) + Math.floor(v * 14)) % 2), .95));
  for (const sd of [-1, 1]) { box6(mb, sd * .24 - .02, .05, -.2, sd * .24 + .02, .44, -.16, wood(.85)); box6(mb, sd * .24 - .02, .44, -.24, sd * .24 + .02, 1.05, -.2, wood(.85)); box6(mb, sd * .24 - .02, .6, -.2, sd * .24 + .02, .64, .2, wood(.9)); }
  box6(mb, -.24, .6, -.25, .24, 1.0, -.22, (f, u, v) => shade(mixA(rgb('#c8a464'), rgb('#a8844a'), (Math.floor(u * 14) + Math.floor(v * 20)) % 2), .9));
  const m = mb.build('in_rocker', IN); m.parent = rockN; m.isPickable = false; G.cast(m); meshes.push(m); })();
{ const p = Hw(1.1, 0, -2.5); G.obstacles.push({ x: p.x, z: p.z, r: .38, yMin: UP, tag: 'rocking chair' }); }

/* ---------- the door: a dip to black, then you are on the other side ---------- */
const fade = document.createElement('div'); fade.id = 'st-fade'; fade.style.cssText = 'position:fixed;inset:0;background:#0a0705;opacity:0;pointer-events:none;transition:opacity .35s ease;z-index:30'; document.body.appendChild(fade);
let busy = false, cool = 0;
function through(toInside) {
  if (busy) return; busy = true; fade.style.opacity = 1; const A = G.avatar, P = G.player;
  setTimeout(() => { const lz = toInside ? -2.6 : -4.3, p = Hw(0, 0, lz), yaw = H.yaw + (toInside ? 0 : Math.PI);
    A.y = HY + FLOOR; A.enter(p.x, p.z, yaw); A.setView('third'); P.yaw = yaw; P.pitch = .12; cool = 1.2;
    setTimeout(() => { fade.style.opacity = 0; busy = false; }, 120); }, 380);
}
const yawLocal = () => { const A = G.avatar, wx = A.vx, wz = A.vz; return [wx * c - wz * s, wx * s + wz * c]; };   // her velocity in house-local axes

/* ---------- per frame: the door, the porch lamp moving in, the camera, the rocking chair, steam ---------- */
const steam = (() => { const tex = scene.getTextureByName && scene.textures.find(t => t.name === 'smokeTex'); if (!tex) return null; const ps = new B.ParticleSystem('in_steam', 60, scene); ps.particleTexture = tex; ps.emitter = new V3();
  ps.minEmitBox = new V3(-.01, 0, -.01); ps.maxEmitBox = new V3(.01, 0, .01); ps.direction1 = new V3(-.03, .25, -.03); ps.direction2 = new V3(.03, .4, .03); ps.minEmitPower = .3; ps.maxEmitPower = .5; ps.minLifeTime = 1.2; ps.maxLifeTime = 2.2; ps.minSize = .04; ps.maxSize = .09;
  ps.addSizeGradient(0, .5); ps.addSizeGradient(1, 2.2); ps.addColorGradient(0, new B.Color4(1, 1, 1, 0)); ps.addColorGradient(.3, new B.Color4(1, 1, 1, .1)); ps.addColorGradient(1, new B.Color4(1, 1, 1, 0)); ps.blendMode = B.ParticleSystem.BLENDMODE_STANDARD; ps.emitRate = 0; ps.start(); return ps; })();   // drawn normally, faint: additive puffs stacked into a white blob
let steamK = 0, rockA = PH.spring(0), wasIn = false, lampHome = null;
G.systems.add('interior', (t, dt) => {
  const A = G.avatar; if (!A) return; const w = where(), cam = G.camera.position, near = Math.hypot(cam.x - H.x, cam.z - H.z) < 26;
  meshes.forEach(m => m.setEnabled(near)); rockN.setEnabled(near);
  altarFlames.forEach((f, i) => f.scaling.set(.012 + .0012 * Math.sin(t * 7 + i), .03 + .004 * Math.sin(t * 9.3 + i * 2), .012));
  // the door: on the balcony moving into it -> inside; inside moving out at it -> the balcony
  cool = Math.max(0, cool - dt);
  if (A.active && !busy && cool <= 0) { const [lx, lz] = toLocal(A.x, A.z), [vx, vz] = yawLocal();
    if (w === 'balcony' && Math.abs(lx) < .8 && lz > -HD - .75 && vz > .3) through(true);
    else if (w === 'inside' && Math.abs(lx) < .8 && lz < -HD + .7 && vz < -.3) through(false); }
  // the porch lamp hangs in over the table while you are inside (moving a light costs nothing; a new one would)
  const pl = G.porchLight; if (pl) { if (!lampHome) lampHome = pl.position.clone();
    if (w === 'inside') { pl.position.set(TX + .3, F2 - .5, TZ - .4); const n = (G.state && G.state.night) || 0; if (!(G.house && G.house.boOn)) pl.intensity = .85 + .6 * n; wasIn = true; }   // up by the ceiling, soft: close to the table it blew out the pot
    else if (wasIn) { pl.position.copyFrom(lampHome); pl.intensity = 2.2 * clamp(((G.state && G.state.night) || 0) * 1.4, 0, 1); wasIn = false; } }
  // the rocking chair settles slowly when nobody is in it
  PH.stepSpring(rockA, 0, 2.2, .08, dt); rockN.rotation.x = rockA.x * .12;
  // steam over the cups, cycling between them (one small system)
  if (steam) { steamK = (steamK + dt * 1.7) % steamAt.length; const sp = steamAt[Math.floor(steamK)]; steam.emitter = Hw(sp[0], sp[1], sp[2]); steam.emitRate = near && w === 'inside' ? 6 : 0; }
}, { order: 63 });
G.interior = { where, route: null, through, rock: () => { rockA.v += 3; } };

/* ---------- the camera stays inside the room and under the ceiling; on the balcony it stays out in front of the wall ---------- */
G.camLimit = (cp, tg) => { const w = where(); if (w !== 'inside' && w !== 'balcony') return; let [lx, lz] = toLocal(cp.x, cp.z);
  if (w === 'inside') { lx = clamp(lx, -HW + .3, PX - .3); lz = clamp(lz, -HD + .3, HD - .3); cp.y = clamp(cp.y, HY + FLOOR + .5, HY + F2 - .4); }
  else { lz = Math.min(lz, -HD - .3); cp.y = Math.min(cp.y, HY + F2 - .3); }
  const p = Hw(lx, 0, lz); cp.x = p.x; cp.z = p.z; };

/* ---------- where the arrow should point when the target is on the other side of a wall ---------- */
const targetInside = v => { const [lx, lz] = toLocal(v.x, v.z); return v.y > UP && inRoom(lx, lz); };
G.interior.route = tg => { if (!tg) return tg; const w = where(), tin = targetInside(tg.pos);
  if (tin && w !== 'inside') { if (w === 'balcony' || w === 'stairs') return { pos: Hw(0, FLOOR + 1.2, -HD - .2), lbl: 'pultahan · door' }; return { pos: Hw((SX0 + SX1) / 2, .9, SZ0 - .3), lbl: 'hagdan · stairs' }; }
  if (!tin && w === 'inside') return { pos: Hw(0, FLOOR + 1.2, -HD + .2), lbl: 'pultahan · door' };
  return tg; };

/* ---------- chapter I: breakfast inside ---------- */
const lolaChair = CH.find(ch => ch.lola);
G.interior.breakfast = cb => {
  const A = G.avatar, P = G.player, L = G.lola; G.interior.setTable('breakfast');
  if (L && L.moveTo) { L.moveTo(Hw(lolaChair.x - .05, FLOOR + .45 - .02, lolaChair.z), H.yaw + lolaChair.a); L.breakfast(true); }   // seated at the head of the table, her tasa in hand
  const far = () => where() !== 'inside';                                                       // Nang Iday and Bebe go back to their day once you have left the house
  const ip = Hw(TX + .25, FLOOR, TZ + 1.1), bp = Hw(TX + 1.2, FLOOR, TZ - .35);                 // Nang Iday behind the table facing the door side, Bebe at its far end
  if (G.people) { G.people.hold('iday', { x: ip.x, y: HY + FLOOR, z: ip.z, yaw: H.yaw + Math.PI, chore: 'stir', release: far }); G.people.hold('bebe', { x: bp.x, y: HY + FLOOR, z: bp.z, yaw: H.yaw - Math.PI / 2, chore: 'eat', release: far }); }
  const p = Hw(.6, 0, -1.6); A.y = HY + FLOOR; A.enter(p.x, p.z, H.yaw - Math.PI * .6); A.setView('third'); P.yaw = A.yaw; P.pitch = .15;   // Ikaw just came in, by the door
  // from the front corner: Lola at the head, Nang Iday across the table, Bebe at the end
  if (G.cine) { const cpos = Hw(TX + 1.9, FLOOR + 1.55, TZ - 2.1), look = Hw(TX - .3, T + .12, TZ + .1); G.cine.shot(cpos, look, { dur: .01, hold: 3.6, cb }); } else if (cb) cb();
};

/* ---------- life in the house: curtains, a clock, the cat, light through the windows, and things you can use (I or click) ---------- */
const life = [];                                                                               // per-frame updaters
// lace curtains at each front window, gathered to the sides; they breathe with the breeze from the garden
build('curtainRods', mb => { for (const cx of WIN) mb.tube([new V3(cx - ww / 2 - .25, wy0 + wh + .12, -HD + .16), new V3(cx + ww / 2 + .25, wy0 + wh + .12, -HD + .16)], .012, 6, () => rgb('#c9a64a')); });
const lace = (u, v) => shade(rgb('#fbf7ee'), .9 + .1 * Math.max(0, Math.sin(u * 60) * Math.sin(v * 50)) + (Math.sin(u * 23 + v * 31) > .85 ? -.08 : 0));
const curtains = [];
for (const cx of WIN) for (const sd of [-1, 1]) {
  const n = new B.TransformNode('in_curtainN', scene); n.parent = root; n.position.set(cx + sd * (ww / 2 + .02), wy0 + wh + .12, -HD + .17);
  const mb = new MB(); mb.grid(10, 12, (u, v) => { const gather = .55 - .4 * Math.sin(Math.PI * v * .8); return [sd * u * .38 * gather + sd * .02 * Math.sin(u * 18), -v * (wh + .45), .025 * Math.sin(u * 16 + v)]; }, lace);
  const m = mb.build('in_curtain', IN); m.parent = n; m.isPickable = false; meshes.push(m); curtains.push({ n, sd, ph: Math.random() * 6, sw: PH.pendulum() });
}
life.push((t, dt) => { const W = G.windState || { gain: .3 }; curtains.forEach(c => { PH.stepPendulum(c.sw, 6, .25 * W.gain * PH.gusty(t, c.ph) * Math.sin(t * .7 + c.ph), 1.4, dt); c.n.rotation.x = -Math.abs(c.sw.a) * .6 - .02; c.n.rotation.z = c.sd * c.sw.a * .2; }); });
// a pendulum wall clock (orasan) on the back wall; it ticks
const clk = { x: 1.75, y: FLOOR + 1.75, z: HD - .08 };
build('clock', mb => { box6(mb, clk.x - .16, clk.y - .55, clk.z - .1, clk.x + .16, clk.y + .22, clk.z, wood(.75)); lathe(mb, clk.x, clk.y, clk.z - .1, [[0, 0], [.13, 0], [.13, .01], [0, .012]], 20, rgb('#f2ead8'));
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; box6(mb, clk.x + Math.sin(a) * .105 - .005, clk.y + Math.cos(a) * .105 - .005, clk.z - .113, clk.x + Math.sin(a) * .105 + .005, clk.y + Math.cos(a) * .105 + .005, clk.z - .111, rgb('#2a2018')); }
  mb.grid(1, 1, (u, v) => [clk.x - .1 + u * .2, clk.y - .5 + v * .34, clk.z - .101], () => rgb('#3a2616')); });
const pend = new B.TransformNode('in_pendN', scene); pend.parent = root; pend.position.set(clk.x, clk.y - .17, clk.z - .105);
(() => { const mb = new MB(); mb.tube([new V3(0, 0, 0), new V3(0, -.25, 0)], .004, 4, () => rgb('#c9a64a')); lathe(mb, 0, -.27, 0, [[0, 0], [.035, .0], [.035, .006], [0, .008]], 14, rgb('#e2b84a')); const m = mb.build('in_pend', IN); m.parent = pend; m.rotation.x = Math.PI / 2; m.isPickable = false; meshes.push(m); })();
const hands = new B.TransformNode('in_handsN', scene); hands.parent = root; hands.position.set(clk.x, clk.y, clk.z - .116);
(() => { const mb = new MB(); box6(mb, -.003, 0, -.001, .003, .07, .001, rgb('#1a1410')); box6(mb, -.002, 0, -.002, .002, .095, 0, rgb('#1a1410')); const m = mb.build('in_clockHands', IN); m.parent = hands; m.isPickable = false; meshes.push(m); })();
life.push(t => { pend.rotation.z = .22 * Math.sin(t * Math.PI); hands.rotation.z = -((G.timeU || 0) * 24 % 12) / 12 * 6.283; });
// Muning the cat, asleep on the banig by the rocking chair; she breathes, flicks an ear, and lifts her head when you are close
const cat = new B.TransformNode('in_catN', scene); cat.parent = root; cat.position.set(.55, FLOOR + .005, -1.85); cat.rotation.y = .8;
const catHead = new B.TransformNode('in_catHead', scene); catHead.parent = cat; catHead.position.set(.17, .07, 0);
(() => { const fur = (u, v) => shade(Math.sin(u * 30 + v * 9) > .4 ? rgb('#c98a4a') : rgb('#f2e6d0'), .9 + .1 * v);
  let mb = new MB(); mb.ellipsoid(0, .07, 0, .2, .075, .11, 16, 10, fur); mb.tube([new V3(-.18, .03, .02), new V3(-.12, .02, .12), new V3(.02, .02, .14), new V3(.12, .03, .1)], [.022, .014], 8, () => rgb('#c98a4a'));   // body curled, tail wrapped round
  let m = mb.build('in_cat', IN); m.parent = cat; m.isPickable = false; meshes.push(m);
  mb = new MB(); mb.ellipsoid(0, 0, 0, .065, .055, .06, 12, 8, fur); for (const sz of [-1, 1]) mb.tube([new V3(-.01, .04, sz * .03), new V3(.0, .085, sz * .04)], [.018, .002], 4, () => rgb('#c98a4a'));
  for (const sz of [-1, 1]) mb.ellipsoid(.055, .008, sz * .022, .004, .002, .008, 5, 4, () => rgb('#2a2018')); mb.ellipsoid(.064, -.008, 0, .006, .005, .006, 5, 4, () => rgb('#d9868a'));
  m = mb.build('in_catHead', IN); m.parent = catHead; m.isPickable = false; meshes.push(m); })();
const catLook = PH.spring(0);
life.push((t, dt) => { const A = G.avatar, near2 = A && where() === 'inside' && (() => { const [lx, lz] = toLocal(A.x, A.z); return Math.hypot(lx - .55, lz + 1.85) < 1.6; })();
  cat.scaling.y = 1 + .04 * Math.sin(t * 2.2); PH.stepSpring(catLook, near2 ? 1 : 0, 3, .9, dt); catHead.rotation.z = .5 * catLook.x - .25; catHead.position.y = .07 + .05 * catLook.x; catHead.rotation.y = .15 * Math.sin(t * .3) * catLook.x; });
// light through the windows: slow dust in the shafts by day
const dust = (() => { const tex = scene.textures.find(tx => tx.name === 'smokeTex'); if (!tex) return null; const ps = new B.ParticleSystem('in_dust', 80, scene); ps.particleTexture = tex; ps.emitter = Hw(0, FLOOR + 1.3, -HD + 1.2);
  ps.minEmitBox = new V3(-4, -1, -.8); ps.maxEmitBox = new V3(4, 1, .8); ps.direction1 = new V3(-.02, .01, -.02); ps.direction2 = new V3(.02, .03, .02); ps.minEmitPower = .02; ps.maxEmitPower = .05; ps.minLifeTime = 6; ps.maxLifeTime = 10; ps.minSize = .01; ps.maxSize = .022;
  ps.addColorGradient(0, new B.Color4(1, .95, .8, 0)); ps.addColorGradient(.5, new B.Color4(1, .95, .8, .5)); ps.addColorGradient(1, new B.Color4(1, .95, .8, 0)); ps.blendMode = B.ParticleSystem.BLENDMODE_ADD; ps.emitRate = 0; ps.start(); return ps; })();
life.push(() => { if (dust) dust.emitRate = where() === 'inside' ? 6 * (1 - ((G.state && G.state.night) || 0)) : 0; });

/* the table changes with the day: breakfast in chapter I, otherwise a crocheted doily with a vase of sampaguita and a bowl of fruit */
build('tableset', mb => { lathe(mb, TX, T + .003, TZ, [[0, 0], [.22, 0], [.24, .002], [0, .003]], 28, (u, v) => shade(rgb('#fbf8ef'), .95 + .05 * Math.sin(u * 90)));
  lathe(mb, TX - .1, T + .004, TZ, [[0, 0], [.05, 0], [.06, .06], [.035, .16], [.045, .2]], 14, rgb('#4a7a9a'));
  for (let k = 0; k < 7; k++) { const a = k * .9; mb.tube([new V3(TX - .1, T + .18, TZ), new V3(TX - .1 + Math.cos(a) * .06, T + .32, TZ + Math.sin(a) * .06)], .003, 3, () => rgb('#3f7a2e')); for (let q = 0; q < 3; q++) mb.ellipsoid(TX - .1 + Math.cos(a) * (.06 - q * .012), T + .32 - q * .03, TZ + Math.sin(a) * (.06 - q * .012), .013, .011, .013, 6, 4, () => rgb('#fbf8ef')); }
  lathe(mb, TX + .2, T + .004, TZ, [[0, 0], [.08, 0], [.13, .05], [.14, .06]], 18, rgb('#c9a464'));
  [[.0, .0, '#f7b52a'], [.05, .03, '#7ab030'], [-.04, .04, '#e0602a'], [.03, -.05, '#f7b52a']].forEach(([x, z, cl]) => mb.ellipsoid(TX + .2 + x, T + .07, TZ + z, .04, .035, .055, 10, 8, () => rgb(cl))); });
const breakfastM = scene.getMeshByName('in_breakfast'), tablesetM = scene.getMeshByName('in_tableset');
G.interior.setTable = kind => { if (breakfastM) breakfastM.metadata = { on: kind === 'breakfast' }; if (tablesetM) tablesetM.metadata = { on: kind !== 'breakfast' }; };
G.interior.setTable('plain');

/* things you can use (I near them, or click): each shows a small card and does something */
const card = (ceb, sci, fact, color = '#c9a464') => G.interact && G.interact.showCard({ ceb, sci, fact, color });
let lampOn = true, candlesLit = true, apaOpen = PH.spring(0), apaWant = 0, wheel = 0;
const apaDoors = [[.3 + .06, .85 - .02, -1], [.85 + .02, 1.4 - .06, 1]].map(([a, b, sd], i) => { const hx = sd < 0 ? a : b, n = new B.TransformNode('in_apaDoor', scene); n.parent = root; n.position.set(hx, FLOOR, HD - .55);
  const mb = new MB(); box6(mb, sd < 0 ? 0 : -(b - a), .25, -.015, sd < 0 ? (b - a) : 0, 1.85, 0, wood(.95)); if (i === 0) mb.grid(1, 1, (u, v) => [.06 + u * .38, .5 + v * 1.1, -.017], (u, v) => shade(rgb('#c9d4d8'), .8 + .3 * (1 - v)));   // the mirror on the left door
  box6(mb, (sd < 0 ? (b - a) - .05 : -(b - a) + .03), 1.0, -.03, (sd < 0 ? (b - a) - .03 : -(b - a) + .05), 1.1, -.015, rgb('#c9a64a'));   // brass pull
  const m = mb.build('in_apaDoor', IN); m.parent = n; m.isPickable = false; G.cast(m); meshes.push(m); return { n, sd }; });
const ITEMS = [
  { id: 'altar', at: [AX, AY + .2, AZ - .3], r: 1.3, lbl: 'ang altar · the Santo Nino', act: () => { candlesLit = !candlesLit; altarFlames.forEach(f => f.setEnabled(candlesLit));
      card('Santo Niño', 'ang altar ni Lola · her home altar', candlesLit ? 'You light the two candles again. In Cebu the Santo Niño is everyone’s: Lola dances the Sinulog for him every January, slowly, two steps forward and one back.' : 'You snuff the candles. Lola keeps them lit at night for the ones who are away, Ikaw included.', '#b8202a'); } },
  { id: 'aparador', at: [.85, FLOOR + 1.0, HD - .7], r: 1.2, lbl: 'ablihi ang aparador · open the wardrobe', act: () => { apaWant = apaWant ? 0 : 1;
      if (apaWant) card('Aparador', 'the narra wardrobe', 'Folded inside: her baro’t saya for the fiesta, the good tablecloth for visitors, and the smell of naphthalene balls that every lola’s aparador has.', '#7a4a2a'); } },
  { id: 'banga', at: [-4.2, FLOOR + .5, 2.3], r: 1.1, lbl: 'inom og tubig · drink from the banga', act: () => { G.ikaw && G.ikaw.examine(Hw(-4.2, FLOOR + .5, 2.3)); G.story && G.story.say([['Ikaw', 'Bugnaw gihapon ang tubig sa banga.', 'The water in the clay jar is still cool.']]); } },
  { id: 'lamp', at: [TX, F2 - 1.1, TZ], r: 1.6, lbl: 'ang suga sa kisame · the capiz lamp', act: () => { lampOn = !lampOn; lampM.emissiveColor.scaleInPlace(lampOn ? 3 : 1 / 3); card('Suga sa capiz', 'the lamp over the table', lampOn ? 'Capiz shells from the sea at the foot of the garden, cut thin enough to let the light through.' : 'Off. In the day the windows give enough light.', '#fff1d2'); } },
  { id: 'sewing', at: [-3.4, FLOOR + .9, -3.05], r: 1.1, lbl: 'ang makina · the sewing machine', act: () => { wheel = 3; card('Makina sa tahi', 'a treadle sewing machine', 'Lola sewed every school uniform in the family on this, pedalling with both feet. The wheel still turns.', '#2a2a2a'); } },
  { id: 'photos', at: [-HW + .3, FLOOR + 1.9, -.3], r: 1.4, lbl: 'tan-awa ang mga litrato · look at the photos', act: () => card('Mga litrato', 'family photographs', 'Lola young in the garden with a basket of flowers; Lolo in his barong on their wedding day; a little girl on Lola’s lap, which must be you.', '#7a6a5a') },
  { id: 'clock', at: [clk.x, clk.y - .2, clk.z - .2], r: 1.1, lbl: 'ang orasan · the clock', act: () => card('Orasan', 'the pendulum clock', 'It runs a little fast. Lola sets it by the church bells on Sunday.', '#4a2e1a') },
  { id: 'cat', at: [.55, FLOOR + .15, -1.85], r: 1.0, lbl: 'hikapa si Muning · pet the cat', act: () => { G.story && G.story.say([['Ikaw', 'Muning, nakatulog ra gyud ka diri.', 'Muning, you are always asleep here.']]); } },
  { id: 'calendar', at: [-.2, FLOOR + 1.7, HD - .2], r: 1.0, lbl: 'ang kalendaryo · the calendar', act: () => card('Kalendaryo', 'from the sari-sari store', 'Free with every sack of rice. The fiesta is circled in red.', '#c43a2e') },
];
const RK = { x: 1.1, z: -2.5 };
ITEMS.forEach(it => { G.INFO_OTHER['in_' + it.id] = { ceb: it.lbl.split(' · ')[1] || it.lbl, sci: '', fact: '', color: '#c9a464' }; G.hot.push({ pos: new V3(), local: new V3(...it.at), r: 0, r2: .45, kind: 'in_' + it.id, it }); });
// sit in the rocking chair (L, like the papag) and at the table
{ const p = Hw(RK.x, 0, RK.z); G.seats.push({ x: p.x, z: p.z, y: HY + FLOOR + .44, yaw: H.yaw - .5, r: 1.1, kind: 'bench', rocker: true }); }
CH.filter(ch => !ch.lola).forEach(ch => { const p = Hw(ch.x, 0, ch.z); G.seats.push({ x: p.x, z: p.z, y: HY + FLOOR + .47, yaw: H.yaw + ch.a, r: .8, kind: 'bench' }); });
G.interior.near = () => { if (where() !== 'inside') return null; const A = G.avatar, [lx, lz] = toLocal(A.x, A.z); let best = null, bd = 1e9;
  for (const it of ITEMS) { const d = Math.hypot(lx - it.at[0], lz - it.at[2]); if (d < it.r && d < bd) { bd = d; best = it; } } return best; };
G.interior.pick = id => { const it = ITEMS.find(i => i.id === id); if (it) it.act(); };
life.push((t, dt) => {
  PH.stepSpring(apaOpen, apaWant, 4, .8, dt); apaDoors.forEach(d => { d.n.rotation.y = d.sd * -1.6 * apaOpen.x; });
  if (wheel > 0) { wheel -= dt; } const sw = scene.getMeshByName('in_sewing');
  const A = G.avatar; if (A && A.seat && A.seat.rocker) { rockA.v += Math.sin(t * 2.4) * dt * 6; }                 // sitting in it, it rocks
  if (breakfastM) breakfastM.setEnabled(meshes.includes(breakfastM) ? (breakfastM.isEnabled() && breakfastM.metadata && breakfastM.metadata.on) : false);
  if (tablesetM) tablesetM.setEnabled(tablesetM.isEnabled() && tablesetM.metadata && tablesetM.metadata.on);
});
G.systems.add('interiorLife', (t, dt) => { const cam = G.camera.position; if (Math.hypot(cam.x - H.x, cam.z - H.z) > 26) return; life.forEach(f => f(t, dt)); }, { order: 64 });
})();
