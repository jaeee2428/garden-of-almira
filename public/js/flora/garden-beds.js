/* =====================================================================
   flora/garden-beds.js - planting the buwakan (flower beds, hedges, pots), ground cover, arch vines, trees + their LOD
   ===================================================================== */
(() => {
const { B, V3, C3, M4, MB, basis, rgb, mixA, shade, clamp, lerp, rng, scene, hFn, geo } = G;
const Rr = (a, b, r) => a + (b - a) * r();
const rand = G.rand, R = G.R, Q = G.Q;
const T = G.L.tree;
const NO = (G.params.get('no') || '').split(',');          // debugging switches: ?no=cover,trees,plants

/* ---------- where plants may grow ---------- */
const beds = [{ x: -30, z: 8, rx: 8, rz: 6 }, { x: -3, z: 29, rx: 12, rz: 4 }, { x: -26, z: -16, rx: 9, rz: 5 }, { x: -5, z: -27, rx: 11, rz: 5 }, { x: 22, z: -20, rx: 9, rz: 5 }, { x: 31, z: 12, rx: 5, rz: 9 }, { x: -37, z: -4, rx: 4, rz: 9 }, { x: -14, z: 10, rx: 15, rz: 8 }, { x: -10, z: -12, rx: 17, rz: 8 }, { x: 4, z: 14, rx: 9, rz: 6 }, { x: 5, z: -10, rx: 10, rz: 6 }, { x: 12, z: -3, rx: 5, rz: 5 }, { x: -30, z: 8, rx: 7, rz: 6 }, { x: -29, z: -9, rx: 7, rz: 5 }, { x: 24, z: 16, rx: 6, rz: 5 }];
// Dec 2026: the beds are real beds now (mulch, a stone edge, layered planting), so they are smaller and do not overlap
beds.splice(12, 1);                                                   // a duplicate of the first bed
beds.forEach((b, i) => { b.rx *= .66; b.rz *= .66; b.rot = (i * 1.37) % 3.14; b.seed = 31 + i * 7; });
const bedQ = (b, x, z) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.rot), s = Math.sin(b.rot), u = (dx * c - dz * s) / b.rx, v = (dx * s + dz * c) / b.rz, a = Math.atan2(v, u);
  const wob = 1 + .13 * Math.sin(a * 3 + b.seed) + .07 * Math.sin(a * 5 + b.seed * 2.3); return Math.hypot(u, v) / wob; };   // < 1 inside, 1 on the edge
const bedQ0 = bedQ, PATHGAP = 1.35;
const bedQp = (b, x, z) => { const q = bedQ0(b, x, z), pd = G.path ? G.path.dist(x, z) : 9; return pd < PATHGAP + .6 ? Math.max(q, 1 + (PATHGAP + .6 - pd) * .55) : q; };   // the path stays grass
const inBeds = (x, z) => beds.some(b => bedQp(b, x, z) < 1);
const bedEdgeDist = (x, z) => { let d = 1e9; for (const b of beds) d = Math.min(d, (bedQp(b, x, z) - 1) * Math.min(b.rx, b.rz)); return d; };   // metres outside the nearest bed (negative inside)
Object.assign(G, { beds, bedQ: bedQp, inBeds, bedEdgeDist });
const H = G.L.house, hc = Math.cos(H.yaw), hs = Math.sin(H.yaw);
const nearHouse = (x, z, m = 0) => { const dx = x - H.x, dz = z - H.z, lx = dx * hc - dz * hs, lz = dx * hs + dz * hc; return Math.abs(lx) < 5.9 + m && lz > -8.6 - m && lz < 5 + m; };
G.nearHouse = nearHouse;
const blocked = (x, z, pc) => nearHouse(x, z, 1) || G.path.dist(x, z) < pc || Math.hypot(x - G.L.shrine.x, z - G.L.shrine.z) < 2.2 || Math.hypot(x - G.L.ring.x, z - G.L.ring.z) < 4.4 || G.L.keepOut.some(k => Math.hypot(x - k.x, z - k.z) < k.r) || G.pergola.frames.some(f => [-1, 1].some(sd => Math.hypot(f.p.x + f.N.x * 1.9 * sd - x, f.p.z + f.N.z * 1.9 * sd - z) < 1.0)) || [-1, 1].some(sd => Math.hypot(G.arch.ax - x, G.arch.az + 1.75 * sd - z) < 1.0) || Math.hypot(x - T.x, z - T.z) < 1.4 || Math.hypot(x - (T.x + 1.6), z - (T.z + 2.4)) < 1.5 || x < G.shoreX(z) + 5;
G.blocked = blocked;

/* ---------- the plants: every kind is built once, then planted hundreds of times ---------- */
const kinds = [
  { sp: 'gumamela', v: 'red', w: 14, build: s => geo.gumamela('red', s), H: 1.3, sc: [.8, 1.08] },
  { sp: 'gumamela', v: 'pink', w: 6, build: s => geo.gumamela('pink', s), H: 1.3, sc: [.8, 1.08] },
  { sp: 'gumamela', v: 'yellow', w: 5, build: s => geo.gumamela('yellow', s), H: 1.3, sc: [.8, 1.08] },
  { sp: 'gumamela', v: 'orange', w: 4, build: s => geo.gumamela('orange', s), H: 1.3, sc: [.8, 1.08] },
  { sp: 'sampaguita', v: 'w', w: 22, build: s => geo.sampaguita(s), H: .9, sc: [.85, 1.3] },
  { sp: 'kalachuchi', v: 'white', w: 7, build: s => geo.kalachuchi('white', s), H: 1.7, sc: [.9, 1.25] },
  { sp: 'kalachuchi', v: 'pink', w: 5, build: s => geo.kalachuchi('pink', s), H: 1.7, sc: [.9, 1.25] },
  { sp: 'santan', v: 'red', w: 14, build: s => geo.santan('red', s), H: .95, sc: [.85, 1.3] },
  { sp: 'santan', v: 'yellow', w: 7, build: s => geo.santan('yellow', s), H: .95, sc: [.85, 1.3] },
  { sp: 'dama', v: 'n', w: 10, build: s => geo.dama(s), H: 1.5, sc: [.8, 1.05] },
  { sp: 'bogambilya', v: 'm', w: 5, build: s => geo.bougainvillea('magenta', s), H: 1.5, sc: [.85, 1.1] },
  { sp: 'bogambilya', v: 'o', w: 3, build: s => geo.bougainvillea('orange', s), H: 1.5, sc: [.85, 1.1] },
  { sp: 'rosas', v: 'red', w: 0, build: s => geo.rosas('red', s), H: 1.0, sc: [.85, 1.25] },
  { sp: 'rosas', v: 'pink', w: 0, build: s => geo.rosas('pink', s), H: 1.0, sc: [.85, 1.25] },
  { sp: 'rosas', v: 'white', w: 0, build: s => geo.rosas('white', s), H: 1.0, sc: [.85, 1.25] },
  { sp: 'rosas', v: 'yellow', w: 0, build: s => geo.rosas('yellow', s), H: 1.0, sc: [.85, 1.25] },
  { sp: 'canna', v: 'red', w: 5, build: s => geo.canna('red', s), H: 1.3, sc: [.85, 1.2] },
  { sp: 'canna', v: 'yellow', w: 4, build: s => geo.canna('yellow', s), H: 1.3, sc: [.85, 1.2] },
  { sp: 'heliconia', v: 'h', w: 5, build: s => geo.heliconia(s), H: 1.5, sc: [.85, 1.2] },
  { sp: 'kamia', v: 'k', w: 6, build: s => geo.kamia(s), H: 1.3, sc: [.85, 1.2] },
  // planted by their own pass below (w: 0 keeps the original random layout of everything above exactly as it was)
  { sp: 'adelfa', v: 'pink', w: 0, build: s => geo.adelfa('pink', s), H: 1.7, sc: [.9, 1.15] },
  { sp: 'adelfa', v: 'white', w: 0, build: s => geo.adelfa('white', s), H: 1.7, sc: [.9, 1.15] },
  { sp: 'pukingan', v: 'b', w: 0, build: s => geo.pukingan(s), H: 1.6, sc: [.95, 1.1] },
  { sp: 'tsampaka', v: 't', w: 0, build: s => geo.tsampaka(s), H: 3.0, sc: [.9, 1.1] },
  { sp: 'rosal', v: 'w', w: 0, build: s => geo.rosal(s), H: 1.1, sc: [.9, 1.2] },
];
G.kinds = kinds;
// no roses in Almira's garden (Alburo, Sinug-ang): w 0 keeps the rose models for Nang Pilar's pots, out of every bed
const bag = kinds.flatMap((k, i) => Array(k.w).fill(i));
G.plants = [];                                                     // every plant, for picking
const groups = kinds.map(() => ({ list: [] }));
const clusters = []; for (let i = 0; i < 34; i++) { const b = beds[i % beds.length]; clusters.push({ x: b.x + R(-b.rx, b.rx), z: b.z + R(-b.rz, b.rz), k: bag[Math.floor(rand() * bag.length)] }); }
function addPlant(ki, x, z, o) {
  const k = kinds[ki], p = { x, z, y: o && o.y !== undefined ? o.y : hFn(x, z) - .02, s: o && o.s ? o.s : R(k.sc[0], k.sc[1]) * 1.12, yaw: rand() * 6.28, lx: R(-.04, .04), lz: R(-.04, .04), ph: rand() * 6.28, ki, sp: k.sp, H: k.H };
  // pr: pick radius, follows the real crown (trees are wider than shrubs)
  p.H *= p.s; p.r = .55 * p.s; p.pr = Math.max(p.r * .85, p.H * .28); groups[ki].list.push(p); G.plants.push(p); return p;
}
const idxOf = (sp, v) => kinds.findIndex(k => k.sp === sp && (!v || k.v === v));
(function plant(N) {
  // each bed has a palette of 3 kinds (a tall one, a middle one, a short edge one), planted in drifts
  const byH = bag.map(ki => ki).filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => kinds[b].H - kinds[a].H), pr = rng(4242);
  const tall = byH.filter(ki => kinds[ki].H >= 1.4), mid = byH.filter(ki => kinds[ki].H >= 1.05 && kinds[ki].H < 1.4), low = byH.filter(ki => kinds[ki].H < 1.05);
  const wpick = list => { const w = list.map(ki => kinds[ki].w), tot = w.reduce((a, b) => a + b, 0); let q = pr() * tot; for (let i = 0; i < list.length; i++) if ((q -= w[i]) < 0) return list[i]; return list[0]; };
  beds.forEach(b => { b.pal = [wpick(tall), wpick(mid), wpick(mid), wpick(low), wpick(low)]; b.area = b.rx * b.rz; });
  const totA = beds.reduce((a, b) => a + b.area, 0);
  for (const b of beds) {
    const want = Math.round(N * b.area / totA); let n = 0, tries = 0;
    while (n < want && tries++ < want * 50) {
      const a = rand() * 6.283, rr = Math.sqrt(rand()) * 1.02, c = Math.cos(b.rot), sn = Math.sin(b.rot), u = Math.cos(a) * rr * b.rx, v = Math.sin(a) * rr * b.rz, x = b.x + u * c + v * sn, z = b.z - u * sn + v * c;
      const q = bedQp(b, x, z); if (q > .93 || blocked(x, z, 1.5)) continue;
      const ring = q < .42 ? 0 : q < .72 ? 1 : 2;                                    // centre, middle, edge
      const sector = Math.floor(((a + 6.283) % 6.283) / 6.283 * 3);                   // drifts: the ring is cut into 3 arcs, each one kind
      const ki = ring === 0 ? b.pal[0] : ring === 1 ? b.pal[1 + (sector % 2)] : b.pal[3 + (sector === 1 ? 1 : 0)];
      const gap = .38 + kinds[ki].H * .22; let ok = true;
      for (let k = Math.max(0, G.plants.length - 80); k < G.plants.length; k++) { const p = G.plants[k]; if ((p.x - x) ** 2 + (p.z - z) ** 2 < gap * gap) { ok = false; break; } }
      if (!ok) continue; addPlant(ki, x, z); n++;
    }
  }
})(Math.round(430 * Q));
G.potSpots = [];
(function pottedPlants() {                                   // flowers in clay pots along the stairs and porch (the foot of the stairs is kept clear for walking)
  const r = rng(77), spots = [[-6.0, -6.4], [-6.9, -5.2], [2.2, -6.5], [3.1, -6.6], [4.1, -6.2], [5.6, -6.0], [-.95, -7.75], [-6.6, -3.6], [6.3, -4.4], [0.6, -7.0]], opts = [['gumamela', 'red'], ['santan', 'red'], ['rosal', null], ['gumamela', 'yellow'], ['canna', 'red'], ['kamia', null], ['santan', 'yellow'], ['gumamela', 'pink'], ['gumamela', 'orange'], ['canna', 'yellow']];
  spots.forEach(([lx, lz], i) => { const p = G.houseLocalToWorld(lx, 0, lz), gy = hFn(p.x, p.z), s = .46 + r() * .12; addPlant(idxOf(opts[i][0], opts[i][1]), p.x, p.z, { y: gy + .46 * 1.0, s }); G.potSpots.push({ x: p.x, z: p.z, y: gy, s: 1 + r() * .3 }); });
})();
(function trunks() {                                     // the garden's small trees have a woody trunk: solid at the trunk, soft at the leaves, which part around you
  const TRUNK = { kalachuchi: .11, tsampaka: .14 };
  for (const p of G.plants) if (TRUNK[p.sp] && (p.H || 0) > 1.5) G.obstacles.push({ x: p.x, z: p.z, r: TRUNK[p.sp] * Math.max(1, p.H / 2.3) + G.SOLID.gap, tag: 'trunk ' + p.sp });
})();
(function gardenersRoses() {                              // Nang Pilar's pots of red roses, behind her hut by the shore: her father's roses (story: the rose that never reached Almira)
  const T = G.L.tambalan, c = Math.cos(T.yaw), s = Math.sin(T.yaw), r = rng(1955);
  [[-1.6, 2.3], [-.8, 2.6], [0, 2.75], [.8, 2.6], [1.6, 2.3]].forEach(([lx, lz], i) => { const x = T.x + lx * c + lz * s, z = T.z - lx * s + lz * c, gy = hFn(x, z), sc = .5 + r() * .1;
    addPlant(idxOf('rosas', i === 2 ? 'red' : r() < .8 ? 'red' : 'pink'), x, z, { y: gy + .46, s: sc }); G.potSpots.push({ x, z, y: gy, s: 1.1 + r() * .25 }); });
})();
(function pathHedges() {                                   // Philippine yards are lined along the path: sampaguita hedges, santan borders, gumamela
  const pts = G.path.pts, r = rng(909); let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i]; acc += B.Vector3.Distance(a, b); if (acc < .95 / Math.max(.6, Q)) continue; acc = 0;
    const T = b.subtract(a).normalize(), nx = -T.z, nz = T.x;
    for (const sd of [-1, 1]) { const off = 1.75 + Rr(0, .5, r), x = b.x + nx * off * sd + Rr(-.2, .2, r), z = b.z + nz * off * sd + Rr(-.2, .2, r); if (blocked(x, z, 1.3) || false) continue;
      const q = r(); addPlant(q < .5 ? idxOf('sampaguita') : q < .78 ? idxOf('santan', r() < .7 ? 'red' : 'yellow') : q < .92 ? idxOf('gumamela', pick4(r)) : idxOf('dama'), x, z); }
  }
})();
(function heritagePlants() {                               // adelfa, pukingan, tsampaka, rosal: into free spots in the beds, never on another plant
  const r = rng(1898), want = [['adelfa', 'pink', 6, 1.2], ['adelfa', 'white', 3, 1.2], ['pukingan', null, 6, .9], ['tsampaka', null, 3, 2.2], ['rosal', null, 8, .9]];
  for (const [sp, v, n, gap] of want) { let placed = 0, tries = 0;
    while (placed < Math.round(n * Math.max(.6, Q)) && tries++ < 4000) {
      const b = beds[Math.floor(r() * beds.length)], a = r() * 6.283, rr = Math.sqrt(r()); const x = b.x + Math.cos(a) * rr * b.rx, z = b.z + Math.sin(a) * rr * b.rz;
      if (blocked(x, z, 1.5) || !G.isFree(x, z, gap * .5)) continue;
      if (G.plants.some(p => (p.x - x) ** 2 + (p.z - z) ** 2 < (gap + p.r * .6) ** 2)) continue;
      addPlant(idxOf(sp, v), x, z); if (sp === 'tsampaka' || sp === 'pukingan') G.claim(x, z, sp === 'tsampaka' ? .25 : .35, true, sp); placed++; }
  }
})();
/* ---------- the beds themselves (Dec 2026): dark mulch painted into the ground, a ring of small stones, and low foliage between the flowers ---------- */
(function bedDressing() {
  const g = G.ground, col = g && g.getVerticesData(B.VertexBuffer.ColorKind), pos = g && g.getVerticesData(B.VertexBuffer.PositionKind);
  if (col && pos) {                                                              // mulch inside, a worn, slightly darker ring of soil just outside
    const mulch = [rgb('#3a2a1a'), rgb('#4f3a22')], halo = rgb('#5d5a2c');
    for (let i = 0, n = pos.length / 3; i < n; i++) { const x = pos[i * 3], z = pos[i * 3 + 2]; if (Math.abs(x) > 60 || Math.abs(z) > 60) continue;
      let q = 9; for (const b of beds) q = Math.min(q, bedQp(b, x, z)); if (q > 1.35) continue;
      const c = [col[i * 4], col[i * 4 + 1], col[i * 4 + 2]], nz = G.vnoise(x * 1.7, z * 1.7), m = mixA(mulch[0], mulch[1], nz);
      const k = G.smooth(1.04, .9, q), h = G.smooth(1.35, 1.0, q) * (1 - k) * .35, o = mixA(mixA(c, halo, h), m, k);
      col[i * 4] = o[0]; col[i * 4 + 1] = o[1]; col[i * 4 + 2] = o[2]; }
    g.updateVerticesData(B.VertexBuffer.ColorKind, col);
  }
  // stone edging: small low-poly river stones every ~45 cm along each outline (skipped where the path or the house is)
  const stone = B.MeshBuilder.CreateIcoSphere('bedStone', { radius: 1, subdivisions: 1, flat: true }, scene); {
    const p = stone.getVerticesData('position'), n = p.length / 3, c = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const y = p[i * 3 + 1], k = .85 + .3 * G.vnoise(p[i * 3] * 3, p[i * 3 + 2] * 3 + y); p[i * 3] *= k * 1.25; p[i * 3 + 1] = Math.max(y * .55, -.1); p[i * 3 + 2] *= k; const t = mixA(rgb('#9c9585'), rgb('#c8bfa8'), G.vnoise(p[i * 3] * 4, p[i * 3 + 2] * 4)); c.set([t[0], t[1], t[2], 1], i * 4); }
    stone.updateVerticesData('position', p); const nr = []; B.VertexData.ComputeNormals(p, stone.getIndices(), nr); stone.updateVerticesData('normal', nr); stone.setVerticesData('color', c); stone.material = G.vc; stone.isPickable = false;
  }
  const sb = [], tmp = new B.Matrix(), r = rng(515);
  for (const b of beds) {
    const per = Math.PI * (3 * (b.rx + b.rz) - Math.sqrt((3 * b.rx + b.rz) * (b.rx + 3 * b.rz))), N = Math.round(per / (G.QL.low ? .7 : .46));
    for (let i = 0; i < N; i++) { const a = i / N * 6.283; let lo = .2, hi = 2.5; const c = Math.cos(b.rot), sn = Math.sin(b.rot);
      for (let it = 0; it < 18; it++) { const m = (lo + hi) / 2, u = Math.cos(a) * m * b.rx, v = Math.sin(a) * m * b.rz; if (bedQp(b, b.x + u * c + v * sn, b.z - u * sn + v * c) < 1) lo = m; else hi = m; }
      const m = lo + .03, u = Math.cos(a) * m * b.rx, v = Math.sin(a) * m * b.rz, x = b.x + u * c + v * sn, z = b.z - u * sn + v * c;
      if (G.path.dist(x, z) < PATHGAP + .3 || nearHouse(x, z, .6) || x < G.shoreX(z) + 5) continue;
      const s = Rr(.09, .15, r); M4.ComposeToRef(new V3(s * Rr(1, 1.5, r), s, s), B.Quaternion.RotationYawPitchRoll(a + Rr(-.3, .3, r), 0, 0), new V3(x, hFn(x, z) - .02, z), tmp); sb.push(...tmp.toArray()); }
  }
  stone.thinInstanceSetBuffer('matrix', new Float32Array(sb), 16, true); stone.thinInstanceRefreshBoundingInfo(true);
  // foliage clumps: a rosette of a few broad leaves (green, and the purple-and-green oyster plant every Filipino yard has)
  const clump = (name, cA, cB, n, L, W) => { const m = new MB(), cr = rng(name.length * 31); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Rr(-.25, .25, cr), el = Rr(.35, .85, cr);
      geo.leaf(m, L * Rr(.8, 1.15, cr), W, basis(new V3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)), V3.Up(), new V3(0, .01, 0)), cA, cB, { nu: 3, nv: 2, fold: .3, curl: -.2, base: .55, sharp: .6 }); }
    const mesh = m.build(name, G.mats.shrub); mesh.isPickable = false; return mesh; };
  const fill = [clump('clumpGreen', rgb('#244d1c'), rgb('#4f8a34'), 9, .34, .11), clump('clumpDeep', rgb('#1c3d18'), rgb('#3c7330'), 7, .44, .15), clump('clumpOyster', rgb('#4a2148'), rgb('#6b8a3e'), 8, .3, .09)];
  const fb = fill.map(() => []);
  for (const b of beds) { const n = Math.round(b.area * 5.2 * (G.QL.low ? .45 : Math.max(.75, Q))), c = Math.cos(b.rot), sn = Math.sin(b.rot);
    for (let i = 0; i < n; i++) { const a = r() * 6.283, rr = Math.sqrt(r()), u = Math.cos(a) * rr * b.rx, v = Math.sin(a) * rr * b.rz, x = b.x + u * c + v * sn, z = b.z - u * sn + v * c;
      const q = bedQp(b, x, z); if (q > .97 || blocked(x, z, 1.3)) continue;
      const s = Rr(.95, 1.7, r) * (q > .75 ? .85 : 1.25), vi = q > .7 && r() < .5 ? 2 : r() < .55 ? 0 : 1;
      M4.ComposeToRef(new V3(s, s * Rr(.8, 1.2, r), s), B.Quaternion.RotationYawPitchRoll(r() * 6.28, 0, 0), new V3(x, hFn(x, z) - .02, z), tmp); fb[vi].push(...tmp.toArray()); } }
  fill.forEach((m, i) => { m.thinInstanceSetBuffer('matrix', new Float32Array(fb[i]), 16, true); m.thinInstanceRefreshBoundingInfo(true); });
})();

function pick4(r) { const q = r(); return q < .5 ? 'red' : q < .7 ? 'pink' : q < .85 ? 'yellow' : 'orange'; }

// the night-blooming dama de noche flowers glow after dusk
G.damaMat = G.mat('damaGlow', { diffuse: new C3(1, 1, 1), emissive: new C3(.03, .04, .02) }); G.nightObjs.push({ mat: G.damaMat, day: new C3(.03, .04, .02), night: new C3(.55, .6, .32) });
// quality tiers: how far each level of detail reaches, and what gets switched off on weaker machines
G.TIERS = G.CONFIG.lodTiers;
G.QUAL = G.TIERS[G.QL.level];
// every plant kind is built three times (full, medium, far) and drawn by distance
kinds.forEach((k, ki) => {
  const g = groups[ki]; if (!g.list.length) return; g.lod = []; const built = [];
  for (let l = 0; l < 3; l++) {
    G.setLOD(G.QL.lowPoly ? Math.max(l, 1) : l); const mbs = k.build(100 + ki * 7), meshes = mbs.map((mb, mi) => { const m = mb.build(k.sp + k.v + mi + 'L' + l, G.mats.shrub); m.alwaysSelectAsActiveMesh = true; if (k.sp === 'dama' && mi === 1) m.material = G.damaMat; return m; });
    built.push(meshes); if (l === 2) G.matchLOD(built);
    if (G.params.has('perf')) console.log('LODTRI ' + k.sp + k.v + ' L' + l + ' n=' + g.list.length + ' tris/plant=' + Math.round(meshes.reduce((a, m) => a + m.getTotalIndices() / 3, 0)));
    const buf = new Float32Array(g.list.length * 16); meshes.forEach(m => { m.thinInstanceSetBuffer('matrix', buf, 16, false); m.isVisible = false; }); g.lod.push({ meshes, buf, n: 0 });
  }
  G.setLOD(0);
});

const _q = new B.Quaternion(), _s = new V3(), _p = new V3(), _m = new B.Matrix();
G.camFwd = new V3(1, 0, 0); G.stats = { drawn: 0 }; G.pulsing = false;
let _fr = 0, _lx = 1e9, _lz = 1e9, _lyaw = 1e9;
// Wind now bends every vertex on the GPU (see WindPlugin in core.js), so this only decides WHICH plants to draw at which detail level.
G.swayPlants = t => {
  if (NO.includes('plants')) return;
  _fr++; const cam = G.camera.position, yaw = Math.atan2(G.camFwd.x, G.camFwd.z), moved = Math.abs(cam.x - _lx) + Math.abs(cam.z - _lz) > 1.2, turned = Math.abs(Math.atan2(Math.sin(yaw - _lyaw), Math.cos(yaw - _lyaw))) > .08;
  if (!(G.pulsing || moved || turned || _fr % 6 === 0)) return;
  _lx = cam.x; _lz = cam.z; _lyaw = yaw; let pulsing = false;
  const Qd = G.QUAL, d0 = Qd.d0 * Qd.d0, d1 = Qd.d1 * Qd.d1, cull = Qd.cull * Qd.cull, fl = Math.hypot(G.camFwd.x, G.camFwd.z) || 1, fx = G.camFwd.x / fl, fz = G.camFwd.z / fl; let drawn = 0;
  // no shadows to miss: what is outside the picture is not drawn either (a little margin, as this runs every few frames)
  const wide = Math.max(G.camera.fov, .9), half = Math.atan(Math.tan(wide / 2) * Math.max(.5, G.engine.getAspectRatio(G.camera))) + .28, cosH = !Qd.shadow && half < 1.5 ? Math.cos(half) : -2;
  for (const g of groups) { const L = g.lod; if (!L) continue; L[0].n = L[1].n = L[2].n = 0; const list = g.list;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], dx = p.x - cam.x, dz = p.z - cam.z, d2 = dx * dx + dz * dz; if (d2 > cull) continue;
      if (d2 > 25 && dx * fx + dz * fz < -9) continue;                     // well behind you: not drawn at all
      if (d2 > 30 && cosH > -1 && dx * fx + dz * fz + 1.2 < cosH * Math.sqrt(d2)) continue;
      const lv = d2 < d0 ? 0 : d2 < d1 ? 1 : 2, l = L[lv];
      if (p.pulse > 0) { p.pulse = Math.max(0, p.pulse - .035); pulsing = true; } const sc = p.s * (1 + (p.pulse || 0) * .16);
      B.Quaternion.RotationYawPitchRollToRef(p.yaw, p.lx, p.lz, _q); _s.set(sc, sc, sc); _p.set(p.x, p.y, p.z); M4.ComposeToRef(_s, _q, _p, _m); _m.copyToArray(l.buf, (l.n++) * 16); drawn++;
    }
    for (const l of L) for (const m of l.meshes) { if (l.n > 0) { m.isVisible = true; m.thinInstanceCount = l.n; m.thinInstanceBufferUpdated('matrix'); } else m.isVisible = false; }
  }
  G.pulsing = pulsing; G.stats.drawn = drawn;
};

/* ---------- far versions of scattered patches ----------
   Every chunk of scattered weeds, wildflowers and grass also gets a sparse twin: every Nth copy, each a little bigger, so a patch
   far away looks just as full for a third of the triangles. G.updateCover shows the full chunk near you and the twin farther off. */
G.FAR = G.FAR || { keep: G.QL.level === 2 ? 2 : 3 };
G.sparseTwin = (m, arr) => {
  const keep = G.FAR.keep, n = arr.length / 16, out = [], grow = Math.cbrt(keep) * .85;      // a bit bigger, not the full volume back
  for (let i = 0; i < n; i += keep) for (let j = 0; j < 16; j++) out.push(j < 12 && j % 4 !== 3 ? arr[i * 16 + j] * grow : arr[i * 16 + j]);
  if (!out.length) return null;
  const t = m.clone(m.name + '_far'); t.thinInstanceSetBuffer('matrix', new Float32Array(out), 16, true); t.thinInstanceRefreshBoundingInfo(true); t.doNotSyncBoundingInfo = true; t.isPickable = false; t.setEnabled(false);
  return t;
};

/* ---------- ground cover: meadow flowers and grass tufts ---------- */
(function groundcover() {
  if (NO.includes('cover')) { G.cover = []; G.updateCover = () => { }; return; }
  const wf = [geo.wildflower(1)[0].build('wf1', G.mats.wild), geo.wildflower(3)[0].build('wf3', G.mats.wild)], gr = [geo.grassBlade(5)[0].build('g1', G.mats.grass), geo.grassBlade(6)[0].build('g2', G.mats.grass)], tmp = new B.Matrix(), r = rng(3), CELL = 20;
  [...wf, ...gr].forEach(m => m.setEnabled(false)); G.cover = []; const vds = new Map();
  const fill = (srcs, N, maxR, pc, scMin, scMax, tilt, ySq, where) => {
    const cells = new Map(); let n = 0;
    while (n < N) { const a = r() * 6.283, rr = Math.sqrt(r()) * maxR, x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (blocked(x, z, pc) || x < G.shoreX(z) + 6.2 + G.vnoise(x * .3, z * .3) * 1.5 || inBeds(x, z) || (where && !where(x, z))) continue;        // grass stops where the dry sand begins (ragged edge)
      const s = Rr(scMin, scMax, r);
      M4.ComposeToRef(new V3(s, s * Rr(ySq[0], ySq[1], r), s), B.Quaternion.RotationYawPitchRoll(r() * 6.28, tilt ? Rr(-tilt, tilt, r) : 0, tilt ? Rr(-tilt, tilt, r) : 0), new V3(x, hFn(x, z) - .015, z), tmp);
      const key = Math.floor(x / CELL) + ',' + Math.floor(z / CELL) + ',' + Math.floor(r() * srcs.length), arr = cells.get(key) || []; arr.push(...tmp.toArray()); cells.set(key, arr); n++; }
    for (const [key, arr] of cells) { const [cx, cz, vi] = key.split(',').map(Number), m = new B.Mesh('cov' + key, scene); (vds.get(srcs[vi]) || (vds.set(srcs[vi], B.VertexData.ExtractFromMesh(srcs[vi])), vds.get(srcs[vi]))).applyToMesh(m); m.material = srcs[vi].material; m.isPickable = false; m.thinInstanceSetBuffer('matrix', new Float32Array(arr), 16, true); m.thinInstanceRefreshBoundingInfo(true); G.cover.push({ m, lo: G.sparseTwin(m, arr), x: (cx + .5) * CELL, z: (cz + .5) * CELL, h: CELL / 2 }); }
  };
  if (!NO.includes('wf')) fill(wf, Math.round(5000 * Q), 46, .5, .8, 1.5, .12, [.8, 1.3], (x, z) => { const e = bedEdgeDist(x, z); return (e > 0 && e < 1.6) || G.path.dist(x, z) < 2.6 || Math.hypot(x, z) > 34; });   // along bed edges and the path, and wild past the garden
  if (!NO.includes('grass')) fill(gr, Math.round(24000 * (G.QL.low ? .36 : Math.max(.6, Q))), 62, .3, .9, 2.1, 0, [.7, 1.3]);   // the lawn keeps most of its tufts even on Lite: they are cheap and they are what makes it a lawn
  let k = 0; G.updateCover = () => { const c = G.camera.position, lim = G.QUAL.grass + 14; for (const e of G.cover) e.m.setEnabled(Math.hypot(e.x - c.x, e.z - c.z) < lim); };
})();

/* ---------- bougainvillea & kadena de amor on the entrance arch ---------- */
(function archVines() {
  const a = G.arch, r = rng(21), cols = [G.geo.BOUGAIN.magenta, G.geo.BOUGAIN.magenta, G.geo.BOUGAIN.orange, G.geo.BOUGAIN.white];
  G.setLOD(1); const clusters = cols.map((c, i) => { const m = new MB(); geo.bougainBract(m, basis(new V3(0, 0, 1), V3.Up(), V3.Zero(), 0, 1.6), c, rng(i + 30)); return m.build('cl' + i, G.mats.vine); });
  const leafM = (() => { const m = new MB(); geo.leaf(m, .09, .06, basis(new V3(0, 0, 1), V3.Up(), V3.Zero()), rgb('#2b6a30'), rgb('#59a042'), { nu: 4, nv: 2, base: .6, sharp: .6, fold: .3 }); return m.build('bl', G.mats.vine); })(); G.setLOD(0);
  const buf = clusters.map(() => []), lb = [], tmp = new B.Matrix(), vines = new MB();
  for (let k = 0; k < 4; k++) { const off = (k % 2 ? 1 : -1) * .06, pts = a.curve.map((p, i) => new V3(p.x + off + Math.sin(i * 1.3 + k) * .08, p.y + Math.sin(i * .9 + k * 2) * .1, p.z + Math.cos(i * 1.1 + k) * .08)); vines.tube(pts, [.018, .012], 5, () => rgb('#5a4a30')); }
  const down = [[-1.75, 0], [1.75, 0]]; for (const [dz] of down) { const pts = []; for (let i = 0; i <= 10; i++) pts.push(new V3(a.ax + Math.sin(i + dz) * .1, a.ay + 2.3 * (1 - i / 10), a.az + dz + Math.cos(i) * .1)); vines.tube(pts, .02, 5, () => rgb('#5a4a30')); }
  vines.build('archVines');
  const place = (n, spread) => { for (let i = 0; i < n; i++) { const t = r(), idx = t * (a.curve.length - 1), j = Math.floor(idx), p = V3.Lerp(a.curve[j], a.curve[Math.min(j + 1, a.curve.length - 1)], idx - j), under = r() < .35;
    const out = new V3(Rr(-.6, .6, r), under ? Rr(-.2, .8, r) : Rr(.2, 1, r), Rr(-.6, .6, r)).normalize(); const s = Rr(.9, 1.6, r), pos = p.add(new V3(Rr(-.18, .18, r), Rr(-.1, .22, r) * spread, Rr(-.18, .18, r)));
    M4.ComposeToRef(new V3(s, s, s), B.Quaternion.FromRotationMatrix(basis(out, V3.Up(), V3.Zero(), r() * 6.28)), pos, tmp); buf[Math.floor(r() * 4)].push(...tmp.toArray()); } };
  place(Math.round(260 * Q + 40), 1);
  for (let i = 0; i < 380 * Q + 60; i++) { const t = r(), idx = t * (a.curve.length - 1), j = Math.floor(idx), p = V3.Lerp(a.curve[j], a.curve[Math.min(j + 1, a.curve.length - 1)], idx - j), s = Rr(.9, 1.7, r); M4.ComposeToRef(new V3(s, s, s), B.Quaternion.RotationYawPitchRoll(r() * 6.28, Rr(-.8, .8, r), r() * 6.28), p.add(new V3(Rr(-.2, .2, r), Rr(-.12, .2, r), Rr(-.2, .2, r))), tmp); lb.push(...tmp.toArray()); }
  clusters.forEach((m, i) => { m.thinInstanceSetBuffer('matrix', new Float32Array(buf[i]), 16, true); m.alwaysSelectAsActiveMesh = true; }); leafM.thinInstanceSetBuffer('matrix', new Float32Array(lb), 16, true); leafM.alwaysSelectAsActiveMesh = true;
  G.hot.push({ pos: new V3(a.ax, a.ay + 3.4, a.az), r: 1.7, kind: 'plant', sp: 'bogambilya' }, { pos: G.pergola.center.add(new V3(0, 1.9, 0)), r: 2.4, kind: 'plant', sp: 'kadena' });
})();

/* ---------- ilang-ilang trees, coconut palms, bananas (each has 3 levels of detail) ---------- */
const trees = [];
(function bigTrees() {
  if (NO.includes('trees')) { G.trees = []; return; }
  const buildLODs = (fn) => { const L = [0, 1, 2].map(l => { G.setLOD(l); return fn(); }); G.matchLOD(L.map(m => [].concat(m))); return L; }, done = () => G.setLOD(0);
  const addTree = (x, z, levels, th, sway) => { levels.forEach((ms, i) => ms.forEach(m => { m.setEnabled(false); if (m.isInstance === undefined) { } G.cast(m.sourceMesh || m); })); trees.push({ x, z, levels, t: th, cur: -1, sway, ph: rand() * 6.28 }); };
  const place = (x, z, seed) => { const y = hFn(x, z); const lv = buildLODs(() => geo.ilangIlang(seed).map((mb, i) => { const m = mb.build('ilang' + seed + i, G.mats.tree); m.position.set(x, y, z); m.receiveShadows = false; return m; })); done(); addTree(x, z, lv, [24, 60, 150], false); G.obstacles.push({ x, z, r: .55 }); G.hot.push({ pos: new V3(x, y + 4.4, z), r: 2.6, kind: 'plant', sp: 'ilangilang' }); };
  place(T.x, T.z, 11); place(T.x - 15, T.z + 12, 12); place(18, -8, 13);
  const palmSrc = [1, 2, 3, 4].map(s => buildLODs(() => { const p = geo.coconutPalm(s * 31), m = p.mb.build('palm' + s, G.mats.palm); m.setEnabled(false); m.isPickable = false; return m; })); done();
  G.palmSrc = palmSrc;
  const spots = [[-38, 12], [-40, -10], [-36, 26], [-42, 0], [-30, -22], [-20, 22], [-26, 20], [-2, -22], [10, 20], [14, -14], [26, 12], [27, -4], [22, 22], [8, 28], [-8, 24], [32, -12], [-18, -26], [36, 6]];
  const onLand = (x, z) => x > G.shoreX(z) + 4.5;                       // palms lean over the sand but stand on firm ground
  const nudge = (x, z, r, tag) => { const [nx, nz, m] = G.findFree(x, z, r, onLand); if (m) G.moved.push(tag + ' ' + x + ',' + z + ' -> ' + nx.toFixed(1) + ',' + nz.toFixed(1)); G.claim(nx, nz, r, false, tag); return [nx, nz]; };   // claimed one by one, so they also keep clear of each other
  spots.map(([x, z]) => nudge(x, z, .8, 'palm')).forEach(([x, z], i) => { const srcs = palmSrc[i % 4], y = hFn(x, z), yaw = rand() * 6.28, sc = R(.85, 1.15), inst = srcs.map((src, l) => { const m = src.createInstance('palmI' + i + 'L' + l); m.position.set(x, y - .05, z); m.rotation.y = yaw; m.scaling.setAll(sc); m.isPickable = false; return m; }); addTree(x, z, inst.map(m => [m]), [26, 62, 170], true); Object.assign(trees[trees.length - 1], { pidx: i % 4, yaw, sc }); G.obstacles.push({ x, z, r: .5, tag: 'palm' }); });
  const banSrc = [1, 2, 3].map(s => buildLODs(() => { const m = geo.bananaPlant(s * 17).build('banana' + s, G.mats.banana); m.setEnabled(false); m.isPickable = false; return m; })); done();
  // bananas: their leaves reach ~2 m, so they keep that far from the house walls and eaves (the footprint alone let the leaves into the wall)
  const H0 = G.L.house, hc = Math.cos(H0.yaw), hs = Math.sin(H0.yaw), clearOfHouse = (x, z) => { const dx = x - H0.x, dz = z - H0.z, lx = dx * hc - dz * hs, lz = dx * hs + dz * hc; return Math.abs(lx) > 4.7 + 2.3 || lz > 3.5 + 2.3 || lz < -5.75 - 2.3; };
  const nudgeB = (x, z) => { const [nx, nz, m] = G.findFree(x, z, 1.0, (a, b) => onLand(a, b) && clearOfHouse(a, b), 5); if (m) G.moved.push('banana ' + x + ',' + z + ' -> ' + nx.toFixed(1) + ',' + nz.toFixed(1)); G.claim(nx, nz, 1.0, false, 'banana'); G.obstacles.push({ x: nx, z: nz, r: .2 + G.SOLID.gap, tag: 'banana' }); return [nx, nz]; };
  [[28, 1], [29, 6.5], [27.5, 11], [25, 16], [30, -3], [-33, 14], [-36, 18], [-34, -17], [-37, -12], [23, -12], [20, 24], [16, -2]].map(([x, z]) => nudgeB(x, z)).forEach(([x, z], i) => { const srcs = banSrc[i % 3], y = hFn(x, z), yaw = rand() * 6.28, sc = R(.85, 1.2), inst = srcs.map((src, l) => { const m = src.createInstance('banI' + i + 'L' + l); m.position.set(x, y - .05, z); m.rotation.y = yaw; m.scaling.setAll(sc); m.isPickable = false; return m; }); addTree(x, z, inst.map(m => [m]), [20, 48, 120], true); G.obstacles.push({ x, z, r: .4 }); });
  G.trees = trees;
})();
G.updateTrees = () => { const c = G.camera.position; for (const tr of G.trees) { const d = Math.hypot(tr.x - c.x, tr.z - c.z) / G.QUAL.trees, lv = d < tr.t[0] ? 0 : d < tr.t[1] ? 1 : d < tr.t[2] ? 2 : 3; if (lv !== tr.cur) { tr.levels.forEach((ms, i) => ms.forEach(m => m.setEnabled(i === lv))); tr.cur = lv; } } };
G.systems.add('plantLOD', t => G.swayPlants(t), { order: 10 });           // wind is on the GPU; this only picks detail levels
G.systems.add('treeLOD', () => G.updateTrees(), { order: 12, every: 10 });


/* ---------- the soil under the plants: shade and mulch darken the ground beneath every bush (vertex colours, done once: free per frame) ---------- */
(function groundUnderPlants() {
  const g = G.ground; if (!g || !G.plants.length) return;
  const pos = g.getVerticesData(B.VertexBuffer.PositionKind), col = g.getVerticesData(B.VertexBuffer.ColorKind); if (!col) return;
  const cell = 2, grid = new Map(); for (const p of G.plants) { const k = Math.floor(p.x / cell) + ',' + Math.floor(p.z / cell); (grid.get(k) || grid.set(k, []).get(k)).push(p); }
  const soil = [.2, .17, .1];
  for (let i = 0, n = pos.length / 3; i < n; i++) { const x = pos[i * 3], z = pos[i * 3 + 2], cx = Math.floor(x / cell), cz = Math.floor(z / cell); let k = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = grid.get((cx + a) + ',' + (cz + b)); if (L) for (const p of L) { const d = Math.hypot(p.x - x, p.z - z), R = p.r * 1.5 + .5; if (d < R) k += (1 - d / R) * (1 - d / R); } }
    k = Math.min(1, k) * .42; if (k > .001) for (let c = 0; c < 3; c++) col[i * 4 + c] = col[i * 4 + c] * (1 - k) + soil[c] * k; }
  g.setVerticesData(B.VertexBuffer.ColorKind, col);
})();
})();
