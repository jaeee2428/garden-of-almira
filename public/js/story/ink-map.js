/* =====================================================================
   story/ink-map.js - TINTA's living map (G.inkMap): the garden as it is this moment, drawn in ink on the page the journal opens on.
   The still part (path, house, trees, sea) is drawn once by the pen (story/ink.js > world). Over it a second canvas shows footprints:
   everyone who walks leaves them, true to the 3D garden behind the book, and their names move with them.
     G.inkMap.live(host, who, onTap)   starts the footprints; returns { stop, place }        G.inkMap.xy(x, z)   world metres -> page units (0..600)
     G.inkMap.lead(pin)                 the ink leads you: golden footprints on the ground of the 3D garden, from your feet to pin.at()
   What the ink can show grows with the story: each chapter's patient, once helped, wakes one POWER (used by story/ink-page.js).
   Costs nothing while the book is closed: the page's loop stops with it, and the trail is one small mesh drawn as copies.
   ===================================================================== */
(() => {
const { B, V3, scene, hFn } = G, K = 6.1, xy = (x, z) => [300 + (x + 3) * K, 300 - (z - 1) * K], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* one for each part of the story, in the order of A.CASES */
const POWERS = [
  { id: 'steps', n: 'Footsteps', say: 'Everyone in the garden now leaves footprints on this map.', soon: 'to see where everyone is walking' },
  { id: 'clues', n: 'Clues', say: 'Red rings mark the places that hold a clue for today’s page.', soon: 'to see where today’s clues are' },
  { id: 'flowers', n: 'Unnamed flowers', say: 'A question mark grows where a flower you still need is growing.', soon: 'to see where the flowers you need are growing' },
  { id: 'offers', n: 'Untold things', say: 'A star stands beside anyone who has a story or a flower for you.', soon: 'to see who has a story or a flower for you' },
  { id: 'scent', n: 'Scent', say: 'Strong scents curl up from the page, as Lola knows them.', soon: 'to see the scents in the dark' },
  { id: 'water', n: 'The line of water', say: 'Numbers show the order in which Lola waters her friends.', soon: 'to see the order of the watering' },
  { id: 'colour', n: 'Colour', say: 'The whole map is in colour. The garden is awake.', soon: 'to bring the map into colour' },
];
/* where the still things stand */
const world = () => { const L = G.L, P = G.path.pts, lands = [['house', L.house.x, L.house.z, .95], ['kubo', L.kubo.x, L.kubo.z, .62], ['shrine', L.shrine.x, L.shrine.z, .4], ['arch', L.arch.x, 0, .44], ['well', L.well.x, L.well.z, .4], ['shed', L.tambalan.x, L.tambalan.z, .6], ['pond', G.POND.x, G.POND.z, .62], ['hammock', L.hammock.x, 9.8, .42], ['boat', -48, -14, .4],
    ...L.mango.map(([x, z]) => ['mango', x, z, .5]), ...L.bamboo.map(([x, z]) => ['bamboo', x, z, .5])], beds = [];
  G.plants.forEach((p, i) => { if (i % 3 === 0 && beds.every(([x, z]) => Math.hypot(x - p.x, z - p.z) > 2.5)) beds.push([p.x, p.z]); });
  for (const m of scene.meshes) if (/^palmI\d+L0$/.test(m.name)) { const p = m.getAbsolutePosition(); if (Math.abs(p.x) < 45 && Math.abs(p.z) < 42 && lands.every(([, x, z]) => Math.hypot(x - p.x, z - p.z) > 4.5)) lands.push(['palm', p.x, p.z, .46]); }
  return { xy, path: P.filter((_, i) => i % 12 === 0).map(p => [p.x, p.z]), lands, beds: beds.slice(0, 130), sea: 9 }; };
const PLACES = () => { const L = G.L; return [['house', 'Balay', L.house.x, L.house.z], ['kubo', 'Bahay kubo', L.kubo.x, L.kubo.z], ['shrine', 'Krus', L.shrine.x, L.shrine.z], ['arch', 'Ganghaan', L.arch.x, 0], ['well', 'Atabay', L.well.x, L.well.z], ['shed', 'Tambalan', L.tambalan.x, L.tambalan.z], ['pond', 'Linaw', G.POND.x, G.POND.z]]; };

/* who is in the garden now: position and heading are read live */
function people() { const out = [], add = (id, name, at, yaw, kind = 'shoe', on = true) => on && out.push({ id, name, at, yaw, kind }), Q = G.people || {}, A = G.avatar;
  add('ikaw', 'Ikaw', () => [A.x, A.z], () => A.yaw); add('lola', 'Lola', () => { const p = G.lola.pos(); return [p.x, p.z]; }, () => G.lola.root.rotation.y);
  for (const [k, n] of [['iday', 'Nang Iday'], ['bebe', 'Bebe'], ['pilar', 'Nang Pilar']]) if (Q[k]) add(k, n, () => [Q[k].x, Q[k].z], () => Q[k].yaw, 'shoe', Q[k].root.isEnabled());
  (Q.kids || []).forEach((k, i) => add('kid' + i, k.name, () => [k.x, k.z], () => k.yaw, 'shoe', k.root.isEnabled()));
  for (const a of G.animals || []) add(a.kind, { iro: 'Iro', baka: 'Baka', kabayo: 'Kabayo' }[a.kind], () => [a.x, a.z], () => a.yaw, a.kind === 'iro' ? 'paw' : 'hoof');
  const r = (G.chicken || []).find(c => c.kind === 'rooster'); if (r) add('sunoy', 'Sunoy', () => [r.x, r.z], () => r.yaw, 'claw'); return out; }

/* ---------- footprints ---------- */
const INK = '58,36,19', still = matchMedia('(prefers-reduced-motion:reduce)').matches;
function print(g, x, y, yaw, kind, side, a, me) {                          // one footprint, toes forward
  g.save(); g.translate(x, y); g.rotate(yaw); g.scale(1.75, 1.75); g.translate(side * 3, 0); g.globalAlpha = a; g.fillStyle = g.strokeStyle = me ? '#9c2016' : `rgb(${INK})`; const dot = (dx, dy, rx, ry) => { g.beginPath(); g.ellipse(dx, dy, rx, ry, 0, 0, 7); g.fill(); };
  if (kind === 'shoe') { dot(0, -2.6, 2.1, 3.5); dot(side * -.3, 3.1, 1.6, 1.8); } else if (kind === 'paw') { dot(0, 1, 1.6, 1.5); for (const d of [-1.7, 0, 1.7]) dot(d, -1.8 + Math.abs(d) * .4, .75, .95); }
  else if (kind === 'hoof') { g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 2.5, .9, 2.25 + Math.PI * 1.02, true); g.stroke(); } else { g.lineWidth = 1; g.beginPath(); for (const d of [-.7, 0, .7]) { g.moveTo(0, 2); g.lineTo(Math.sin(d) * 4, 2 - Math.cos(d) * 5); } g.stroke(); } g.restore(); }
function live(host, cv, { shown, onTap }) {
  const g = cv.getContext('2d'), P = people().filter(p => shown(p.id)), trail = [], names = new Map(); let raf = 0, on = true, last = 0, w = 0;
  for (const p of P) { const b = document.createElement('button'); b.type = 'button'; b.className = 'who' + (p.id === 'ikaw' ? ' me' : '') + (p.kind === 'shoe' ? '' : ' beast'); b.textContent = p.name; b.onclick = () => onTap(p.id, p.name); host.append(b); names.set(p, b); p.side = 1; }
  const LIFE = 11, put = (p, x, y, t, yaw) => { trail.push({ x, y, t, yaw, kind: p.kind, side: p.side, me: p.id === 'ikaw' }); p.side = -p.side; };
  function tick(now) { if (!on || !cv.isConnected) return; raf = requestAnimationFrame(tick); if (now - last < 80) return; last = now; const t = now / 1000, W = cv.clientWidth; if (!W) return; if (W !== w) { w = W; const d = Math.min(2, devicePixelRatio || 1); cv.width = cv.height = Math.round(W * d); }
    const k = cv.width / 600; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, 600, 600);
    for (const p of P) { const [x, y] = xy(...p.at()).map(v => clamp(v, 12, 588)), yaw = p.yaw() || 0; if (p.lx === undefined) { p.lx = x; p.ly = y; } const d = Math.hypot(x - p.lx, y - p.ly);
      if (d > 60) { p.lx = x; p.ly = y; } else if (d > 11) { put(p, x, y, t, Math.atan2(x - p.lx, -(y - p.ly))); p.lx = x; p.ly = y; }
      for (const s of [-1, 1]) print(g, x, y, yaw, p.kind, s, .92, p.id === 'ikaw');                                  // where they stand
      const b = names.get(p); p.X = x; p.Y = y; if (!b.w) { b.w = b.offsetWidth / W * 600 || 60; b.h = Math.max(25, parseFloat(getComputedStyle(b).fontSize) * 1.5 / W * 600) || 25; } }
    const set = []; for (const p of [...P].sort((a, b) => a.Y - b.Y)) { const b = names.get(p); let y = p.Y; for (const o of set) if (Math.abs(o.x - p.X) < (o.w + b.w) / 2 && y < o.y + b.h && y > o.y - b.h) y = o.y + b.h; set.push({ x: p.X, y, w: b.w }); b.style.left = p.X / 6 + '%'; b.style.top = y / 6 + '%'; }   // names step down out of each other's way
    for (let i = trail.length - 1; i >= 0; i--) { const q = trail[i], a = 1 - (t - q.t) / LIFE; if (a <= 0) { trail.splice(i, 1); continue; } print(g, q.x, q.y, q.yaw, q.kind, q.side, a * .7, q.me); } }
  if (still) { tick(1e6); } else raf = requestAnimationFrame(tick);
  return { stop() { on = false; cancelAnimationFrame(raf); names.forEach(b => b.remove()); }, count: () => P.length, prints: () => trail.length };
}

/* ---------- the ink leads you: golden footprints on the ground, from your feet to where you asked to go ---------- */
let pin = null, step = null; const N = 16, buf = new Float32Array(N * 16), _m = B.Matrix.Identity(), _q = new B.Quaternion(), _s = new V3(), _p = new V3();
function mesh() { const parts = [[0, .06, .045, .095], [0, -.085, .036, .042]].map(([x, z, rx, rz]) => { const m = B.MeshBuilder.CreateDisc('inkstep', { radius: 1, tessellation: 10, sideOrientation: B.Mesh.DOUBLESIDE }, scene); m.rotation.x = Math.PI / 2; m.scaling.set(rx, rz, 1); m.position.set(x, 0, z); m.bakeCurrentTransformIntoVertices(); return m; });
  step = B.Mesh.MergeMeshes(parts, true); step.name = 'inkstep'; const mat = new B.StandardMaterial('inkstep', scene); mat.emissiveColor = B.Color3.FromHexString('#ffc65a'); mat.diffuseColor = mat.specularColor = B.Color3.Black(); mat.disableLighting = true; mat.alpha = .85; mat.zOffset = -2; step.material = mat; step.isPickable = false; step.alwaysSelectAsActiveMesh = true; step.receiveShadows = false; step.thinInstanceSetBuffer('matrix', buf, 16, false); }
function lead(p) { pin = p; if (p && !step) mesh(); if (step) step.setEnabled(!!p); }
G.systems.add('inkTrail', t => { if (!pin || !step) return; const A = G.avatar, e = pin.at(), dx = e.x - A.x, dz = e.z - A.z, d = Math.hypot(dx, dz); if (d < 2.6) { const f = pin.done; lead(null); if (f) f(); return; }
  const yaw = Math.atan2(dx, dz), walk = (t * 1.1) % .7; B.Quaternion.RotationYawPitchRollToRef(yaw, 0, 0, _q);
  for (let i = 0; i < N; i++) { const s = 1.1 + i * .7 + walk, side = (i + Math.floor(t * 1.1 / .7)) % 2 ? .13 : -.13, x = A.x + dx / d * s + Math.cos(yaw) * side, z = A.z + dz / d * s - Math.sin(yaw) * side, k = s > d - .5 ? 0 : clamp((s - .9) * 2, 0, 1) * clamp((N * .7 + 1 - s) / 3, 0, 1) * 1.25; _s.set(k, k, k); _p.set(x, (G.walkH ? G.walkH(x, z, A.y || 0) : hFn(x, z)) + .035, z); B.Matrix.ComposeToRef(_s, _q, _p, _m); _m.copyToArray(buf, i * 16); }
  step.thinInstanceBufferUpdated('matrix'); }, { order: 96, every: 2 });

G.inkMap = { xy, world, places: PLACES, people, live, lead, POWERS, pinned: () => pin };
})();
