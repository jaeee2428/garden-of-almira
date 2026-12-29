/* =====================================================================
   dev/asset-test.js - the asset test of the paper (only with ?assets; the page /test links here)
   Every asset in asset-list.js is shown alone in a studio, turned round, and then shown at its place in the garden.
   The page measures what can be measured; the researcher looks and answers Yes or No to the rest.
     Loading     every mesh is there, every number in it is a number, its colours are ready, its pictures and files open
     Size        triangles at each level of detail, and the file, under the limit of its kind (G.ASSETS.limits)
     Shape       height in metres; no surface wound against its neighbour (it would be lit from the wrong side); no triangles squashed to
                 nothing; no loose part (a petal or leaf that touches neither the plant nor the ground)
     Place       the foot of every copy in the garden is on the ground (not floating, not sunk)
     Movement    2 seconds at 60 frames a second: the biggest turn of a joint in one frame, and how often it turns back on itself
     Detail      the medium and far versions keep the height, width and mean colour of the full one
     Source      outside models and photographs have a recorded author, licence and address
   An asset passes when every measure passes and every question is a Yes. The first complete answer is kept as the first round.
   Results stay in this browser (almira.test.assets) and leave it only by Download or Copy.
     G.assetTest.run(ids?) measures without the page (tests/e2e)      ?assets=gumamela-red opens one asset
   ===================================================================== */
(() => {
const { B, V3, M4, scene, engine, camera, canvas, hFn } = G, { list: LIST, limits: LIM, parts: PARTS } = G.ASSETS, P = G.player, KEY = 'almira.test.assets', LAYER = 0x20000000, O = new V3(0, 300, 0);
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { r: {} }; } catch (e) { return { r: {} }; } }, write = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }, S = read(); S.r = S.r || {};
const sleep = ms => new Promise(r => setTimeout(r, ms)), base = m => m.sourceMesh || m, round = (v, n = 2) => +v.toFixed(n), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const solidMeshes = () => scene.meshes.filter(m => m.getTotalVertices && m.getTotalVertices() > 0 && !/^studio/.test(m.name));

/* ---------- which meshes an asset is made of, at a level of detail ---------- */
const levelsOf = a => a.lod ? [0, 1, 2] : [0];
function sources(a, level = 0) {
  let S0 = solidMeshes().filter(m => a.meshes.test(m.name));
  if (a.lod === 'L') S0 = S0.filter(m => m.name.endsWith('L' + level));
  if (a.lod === 'order') { const seen = {}; S0 = S0.filter(m => { seen[m.name] = (seen[m.name] ?? -1) + 1; return seen[m.name] === level; }); }
  if (a.oneOf && S0.length) { const f = S0[0], pre = f.name.replace(/\d$/, ''), at = f.getAbsolutePosition(); S0 = a.id === 'bangka' ? [f, ...S0.filter(m => m.parent === f)] : a.id === 'ilangilang' ? S0.filter(m => m.name.startsWith(pre) && V3.Distance(m.getAbsolutePosition(), at) < .1) : [f]; }
  if (a.scatter || a.apart) { const n = new Set(); S0 = S0.filter(m => !n.has(m.name) && n.add(m.name)); }
  return S0;
}
/** Copies of an asset, standing in the studio. Local copies (a weed, one rock) keep y = 0 as the ground they were modelled on. */
function copies(a, level = 0) {
  const local = a.lod || a.apart || a.scatter || a.thin || a.oneOf && a.id !== 'bangka', out = [];
  for (const src of sources(a, level)) {
    const g = base(src), vd = B.VertexData.ExtractFromMesh(g); if (!vd.positions || !vd.indices) continue; const m = new B.Mesh('studio_' + src.name, scene), W = src.computeWorldMatrix(true).clone(), thin = a.whole && src.hasThinInstances; m.metadata = { n: 1 };
    if (!local && !thin) vd.transform(W); vd.applyToMesh(m); m.material = src.material; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; m.layerMask = LAYER;
    if (thin) { const L = src.thinInstanceGetWorldMatrices(), buf = new Float32Array(L.length * 16); L.forEach((t, i) => t.multiply(W).copyToArray(buf, i * 16)); m.thinInstanceSetBuffer('matrix', buf, 16, true); m.metadata.n = L.length; m.metadata.at = L.map(t => t.multiply(W)); }
    m.metadata.box = box(m); out.push(m);
  }
  const all = { min: new V3(1e9, 1e9, 1e9), max: new V3(-1e9, -1e9, -1e9) }; out.forEach(m => { all.min.minimizeInPlace(m.metadata.box.min); all.max.maximizeInPlace(m.metadata.box.max); });
  let x = 0; for (const m of out) { const b = m.metadata.box, own = local && !a.lod && !(a.oneOf && !a.apart), c = own ? b : all, foot = local && a.file === 'js/flora' ? 0 : c.min.y; m.position.set(O.x - (c.min.x + c.max.x) / 2 + (own ? x + (b.max.x - b.min.x) / 2 : 0), O.y - foot, O.z - (c.min.z + c.max.z) / 2); if (own) x += (b.max.x - b.min.x) * 1.15 + .05; }
  if (x) out.forEach(m => { m.position.x -= x / 2; }); return out;
}
function box(m) { const p = m.getVerticesData('position'), lo = new V3(1e9, 1e9, 1e9), hi = new V3(-1e9, -1e9, -1e9), v = new V3(); for (let i = 0; i < p.length; i += 3) { v.set(p[i], p[i + 1], p[i + 2]); lo.minimizeInPlace(v); hi.maximizeInPlace(v); }
  if (!m.metadata || !m.metadata.at) return { min: lo, max: hi }; const L = new V3(1e9, 1e9, 1e9), H = new V3(-1e9, -1e9, -1e9); for (const t of m.metadata.at) for (let c = 0; c < 8; c++) { v.set(c & 1 ? lo.x : hi.x, c & 2 ? lo.y : hi.y, c & 4 ? lo.z : hi.z); const w = V3.TransformCoordinates(v, t); L.minimizeInPlace(w); H.maximizeInPlace(w); } return { min: L, max: H }; }

/* ---------- measuring one mesh ---------- */
function shape(m) {
  const p = m.getVerticesData('position'), edges = new Set(), c = m.getVerticesData('color'), I = m.getIndices(), o = { tris: I.length / 3, bad: 0, flat: 0, wrong: 0, area: 0, col: [0, 0, 0] };
  for (let i = 0; i < p.length; i++) if (!Number.isFinite(p[i])) o.bad++; const top = p.length / 3;
  for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], d = I[i + 2]; if (a >= top || b >= top || d >= top) { o.bad++; continue; }
    const ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2], vx = p[d * 3] - p[a * 3], vy = p[d * 3 + 1] - p[a * 3 + 1], vz = p[d * 3 + 2] - p[a * 3 + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, s = Math.hypot(x, y, z) / 2;
    if (s < 1e-9) { o.flat++; continue; } o.area += s; if (c) { const k = c.length / top; for (let j = 0; j < 3; j++) o.col[j] += s * (c[a * k + j] + c[b * k + j] + c[d * k + j]) / 3; }
    let twice = 0; for (const [s1, s2] of [[a, b], [b, d], [d, a]]) { const e = s1 * top + s2; if (edges.has(e)) twice = 1; else edges.add(e); } o.wrong += twice; }   // two neighbours that run along their shared edge the same way: one is inside out
  return o;
}
function sum(L) { const o = { tris: 0, bad: 0, flat: 0, one: 0, wrong: 0, area: 0, col: [0, 0, 0], colour: L.some(m => m.getVerticesData('color')) }; for (const m of L) { const q = shape(m), k = m.metadata && m.metadata.n || 1; o.tris += q.tris * k; o.one += q.tris; o.bad += q.bad; o.flat += q.flat; o.wrong += q.wrong; o.area += q.area * k; q.col.forEach((v, j) => { o.col[j] += v * k; }); } o.col = o.col.map(v => v / (o.area || 1)); return o; }
const bounds = (L, own) => { const lo = new V3(1e9, 1e9, 1e9), hi = new V3(-1e9, -1e9, -1e9); let tall = 0; for (const m of L) { const b = m.metadata.box; lo.minimizeInPlace(b.min); hi.maximizeInPlace(b.max); tall = Math.max(tall, b.max.y - b.min.y); } if (!own) tall = hi.y - lo.y; return { lo, hi, tall, wide: Math.max(hi.x - lo.x, hi.z - lo.z) }; };
/** Pieces of a plant (a leaf, a petal, a stem) that touch neither the rest of it nor the ground: more than 2 cm of air between them. */
function looseParts(L) {
  let worst = 0; for (const set of L.some(m => /\dL\d$/.test(m.name)) || L.every(m => /ilang/.test(m.name)) ? [L] : L.map(m => [m])) { const bits = [];
    for (const m of set) { const p = m.getVerticesData('position'), I = m.getIndices(), up = Array.from({ length: p.length / 3 }, (_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, by = new Map(); for (let i = 0; i < I.length; i += 3) { up[top(I[i])] = top(I[i + 1]); up[top(I[i + 1])] = top(I[i + 2]); }
      for (const i of new Set(I)) { const k = top(i), b = by.get(k) || by.set(k, [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]).get(k); for (let j = 0; j < 3; j++) { const v = p[i * 3 + j]; if (v < b[j]) b[j] = v; if (v > b[j + 3]) b[j + 3] = v; } } bits.push(...by.values()); }
    const seen = new Uint8Array(bits.length), go = bits.map((b, i) => b[1] < .04 ? i : -1).filter(i => i >= 0); if (!go.length) { let k = 0, big = 0; bits.forEach((b, i) => { const v = (b[3] - b[0]) + (b[4] - b[1]) + (b[5] - b[2]); if (v > big) { big = v; k = i; } }); go.push(k); } go.forEach(i => { seen[i] = 1; }); while (go.length) { const a = bits[go.pop()]; bits.forEach((b, i) => { if (!seen[i] && a[0] - .02 < b[3] && b[0] - .02 < a[3] && a[1] - .02 < b[4] && b[1] - .02 < a[4] && a[2] - .02 < b[5] && b[2] - .02 < a[5]) { seen[i] = 1; go.push(i); } }); }
    worst = Math.max(worst, seen.reduce((n, v) => n + (v ? 0 : 1), 0)); }
  return worst;
}

/* ---------- where its copies stand in the garden ---------- */
const sign = m => { const p = base(m).getVerticesData('position'); return p ? base(m).getTotalIndices() + ':' + Array.from(p.slice(0, 6)).map(v => v.toFixed(4)).join() : ''; };
function places(a) {                                                      // [x, height above the ground, z]
  if (a.kind) return G.plants.filter(p => G.kinds[p.ki] === a.kind).map(p => { const pot = G.potSpots.some(q => Math.hypot(q.x - p.x, q.z - p.z) < .05); return [p.x, p.y - hFn(p.x, p.z) - (pot ? .46 : 0), p.z]; });   // in a clay pot the soil is .46 m up
  if (a.scatter || a.thin) { const S1 = new Set(sources(a).map(sign)), out = [], hosts = a.thin ? sources(a) : scene.meshes.filter(m => /^(decor|cov)/.test(m.name) && !/_far$/.test(m.name) && m.hasThinInstances && S1.has(sign(m))); for (const m of hosts) for (const t of m.thinInstanceGetWorldMatrices()) out.push([t.m[12], t.m[13] - hFn(t.m[12], t.m[14]), t.m[14]]); return out; }
  if (a.at || a.oneOf) return scene.meshes.filter(m => (a.at || a.meshes).test(m.name) && !m.hasThinInstances && (!a.at || m.isInstance || m.sourceMesh || true)).map(m => { const p = m.getAbsolutePosition(); return [p.x, p.y - hFn(p.x, p.z), p.z]; }).filter(p => Math.hypot(p[0], p[2]) > .01);
  const L = sources(a); if (!L.length) return []; let best = null, low = 1e9; const v = new V3(), pts = []; for (const m of L) { const W = m.computeWorldMatrix(true), p = base(m).getVerticesData('position'); if (m.hasThinInstances) continue; for (let i = 0; i < p.length; i += 3) { V3.TransformCoordinatesFromFloatsToRef(p[i], p[i + 1], p[i + 2], W, v); pts.push([v.x, v.y, v.z]); low = Math.min(low, v.y); } }
  for (const q of pts) if (q[1] < low + .4) { const d = q[1] - hFn(q[0], q[2]); if (!best || d < best[1]) best = [q[0], d, q[2]]; } return best ? [best] : [];
}

/* ---------- movement: measured at a steady 60 frames a second, however slow this computer is ---------- */
async function steady(n, each) { const dt = engine.getDeltaTime, k = scene.useConstantAnimationDeltaTime; engine.getDeltaTime = () => 1000 / 60; scene.useConstantAnimationDeltaTime = true;
  await new Promise(ok => { let i = 0; const ob = scene.onAfterRenderObservable.add(() => { each(i); if (++i >= n) { scene.onAfterRenderObservable.remove(ob); ok(); } }); }); engine.getDeltaTime = dt; scene.useConstantAnimationDeltaTime = k; }
async function movement(a, body) {
  const Q = B.Quaternion, L = {}, o = { turn: 0, where: '', shake: 0, all: 0, hop: 0, over: 0 }, bones = Object.entries(body.bones || {}); let last = null; const names = { iday: 'Nang Iday', bebe: 'Bebe', pilar: 'Nang Pilar', lola: 'Lola Almira' }, me = names[a.id];
  const back = {}; await steady(150, i => {
    if (i === 60 && me && a.talks) { G.talkName = me; G.lolaTalk = a.id === 'lola'; G.talkLine = { who: me, t0: G.clock, seed: 33, gesture: 1, len: 40, text: 'x' }; }     // the second half: talking, with the hands
    for (const [k, b] of bones) { const q = (b.rotationQuaternion || Q.FromEulerVector(b.rotation)).clone(), l = L[k]; let ang = 0, ax = null; if (l) { const c = Q.Inverse(l.q).multiply(q); if (c.w < 0) c.scaleInPlace(-1); ang = 2 * Math.acos(Math.min(1, c.w)) * 57.3; ax = new V3(c.x, c.y, c.z); if (i > 5) { if (ang > o.turn) { o.turn = ang; o.where = k; } o.all += ang; if (l.ax && l.ang > .3 && ang > .3 && V3.Dot(ax, l.ax) < 0) back[k] = (back[k] || 0) + 1; } } L[k] = { q, ang, ax }; }
    const p = body.root.getAbsolutePosition(); if (last && i > 5) o.hop = Math.max(o.hop, V3.Distance(p, last)); last = p.clone();
    if (body.lim) { const A = body.lim.angles(), R = body.lim.ranges; for (const k in A) { const r = R[k] || R['@' + k]; if (r && A[k] > r[1] + .06) o.over++; } } });
  G.talkName = null; G.lolaTalk = false; o.shake = Math.max(0, ...Object.values(back)); return o;
}

/* ---------- the measures of one asset: { measure: [passed, what was found] } ---------- */
const files = new Map(), get = (url, as) => { if (!files.has(url + as)) files.set(url + as, fetch(url).then(r => r.ok ? r[as]() : null).catch(() => null)); return files.get(url + as); };
const picture = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i.naturalWidth > 0); i.onerror = () => ok(false); i.src = src; });
async function measure(a) {
  const r = {}, lim = LIM[a.limit || a.group] || [], extra = [];
  if (a.id === 'tanan') { const left = leftOut(), hit = overlaps(); r.Loading = [!left.length, left.length ? 'not in any test: ' + left.slice(0, 8).join(', ') : LIST.length - 1 + ' assets; every mesh in the garden belongs to one']; r.Place = [!hit.length, hit.length ? 'solid things inside each other: ' + hit.slice(0, 5).join('; ') : 'no solid thing stands inside another']; return r; }
  if (a.sound) { const f = G[a.sound.on]; let err = !f || !(a.sound.fn in f); r.Loading = [!err, err ? 'missing' : 'ready to play']; r.Source = [true, 'made in code: ' + a.file]; return r; }
  if (a.photo) { const ok = await picture(`/flowers/${a.photo}/photo.jpg`), j = await get(`/flowers/${a.photo}/photo.json`, 'json'); if (!ok) extra.push('the photograph does not open'); r.Source = [!!(j && j.author && j.license && j.source), j ? `model made in code (${a.file}); photograph: ${j.author}, ${j.license}` : 'the photograph has no record']; }
  else if (a.from) { const lic = await get('/' + a.from.replace(/[^/]+$/, 'LICENSE.txt'), 'text'), f = a.from.split('/').pop(); r.Source = [!!(lic && lic.includes(f) && /CC0/.test(lic) && /https?:/.test(lic)), lic && lic.includes(f) ? 'Quaternius, CC0 1.0 (assets/.../LICENSE.txt)' : f + ' has no licence record']; }
  else r.Source = [true, 'made in code: ' + a.file];
  if (a.body) return Object.assign(r, await measureBody(a, lim, extra));
  const sums = [], dims = []; let loose = a.group === 'Flowers' && !a.whole && a.id !== 'liryo' || a.scatter ? 0 : null; for (const l of levelsOf(a)) { const L = copies(a, l); if (!L.length) { extra.push(l ? 'no version for detail ' + l : 'not in the garden'); L.forEach(m => m.dispose()); continue; } sums[l] = sum(L); dims[l] = bounds(L, a.apart || a.thin); if (loose !== null) loose = Math.max(loose, looseParts(L)); if (L.some(m => !m.material)) extra.push('a part has no material'); L.forEach(m => m.dispose()); }
  const s = sums[0]; if (!s) { r.Loading = [false, extra.join('; ')]; return r; } if (sums.some(q => q.bad)) extra.push('broken numbers in the model'); r.Loading = [!extra.length, extra.join('; ') || 'every part loaded'];
  const show = sums.map(q => a.apart && !a.whole ? Math.max(...sources(a).map(m => m.getTotalIndices() / 3)) : q.tris); r.Size = [show.every((t, i) => t <= (lim[i] ?? lim[0])), show.map(t => Math.round(t).toLocaleString('en')).join(' / ') + ' triangles (limit ' + lim.slice(0, show.length).map(t => t.toLocaleString('en')).join(' / ') + ')'];
  const flat = sums.reduce((m, q) => Math.max(m, q.flat / q.one), 0), wrong = sums.reduce((m, q) => Math.max(m, q.wrong / q.one), 0), d = dims[0], tallOk = !a.size || d.tall >= a.size[0] && d.tall <= a.size[1];
  r.Shape = [tallOk && wrong < .01 && flat < .1 && !loose, `${round(d.tall)} m tall${a.size ? ` (should be ${a.size[0]} to ${a.size[1]})` : ''}, ${round(d.wide)} m wide; ${round(wrong * 100, 1)}% of surfaces turned the wrong way, ${round(flat * 100, 1)}% squashed${loose === null ? '' : `; loose parts: ${loose}`}`];
  if (a.stand === 'ground') { const q = places(a); if (q.length) { const h = q.map(p => p[1]), hi = Math.max(...h), lo = Math.min(...h), deep = a.group === 'Buildings' ? 2.5 : a.group === 'Objects' || a.whole ? 1.5 : .2; r.Place = [hi < .08 && lo > -deep, `${q.length} in the garden; the foot is ${round(lo)} to ${round(hi)} m from the ground`]; } else r.Place = [false, 'not found in the garden']; }
  if (a.lod && sums[2]) { const cmp = [1, 2].map(l => ({ h: dims[l].tall / d.tall, w: dims[l].wide / d.wide, c: Math.hypot(...sums[l].col.map((v, j) => v - s.col[j])) })), ok = cmp.every(q => Math.abs(q.h - 1) < .15 && Math.abs(q.w - 1) < .25 && q.c < .1); r.Detail = [ok, cmp.map((q, i) => `${i ? 'far' : 'medium'}: height ${Math.round(q.h * 100)}%, width ${Math.round(q.w * 100)}%, colour differs ${round(q.c * 100, 1)}%`).join('; ')]; }
  return r;
}
async function measureBody(a, lim, extra) {
  const r = {}, body = a.body(); if (!body.root) return { Loading: [false, 'not in the garden'] }; await see(a, 'studio'); await steady(6, () => { });
  const L = body.root.getChildMeshes(false).concat(body.root.getTotalVertices && body.root.getTotalVertices() ? [body.root] : []).filter(m => m.isEnabled() && m.isVisible && m.getTotalVertices() > 0); if (!L.length) extra.push('nothing to see'); if (a.from && !L.some(m => m.skeleton)) extra.push('its loaded body is missing');
  const S1 = L.map(m => shape(base(m))), tris = S1.reduce((t, q) => t + q.tris, 0); if (S1.some(q => q.bad)) extra.push('broken numbers in the model'); r.Loading = [!extra.length, extra.join('; ') || 'every part loaded']; let kb = 0; if (a.from) { const f = await get('/' + a.from, 'arrayBuffer'); kb = f ? f.byteLength / 1024 : 1e9; }
  r.Size = [tris <= lim[0] && kb <= LIM.fileKB, `${tris.toLocaleString('en')} triangles (limit ${lim[0].toLocaleString('en')})` + (a.from ? `; file ${kb > 1e8 ? 'missing' : Math.round(kb) + ' KB'} (limit ${LIM.fileKB})` : '')];
  const wrong = S1.reduce((t, q) => t + q.wrong, 0) / tris, b = bodyBox(L, body.root), tall = b.hi.y - b.lo.y; r.Shape = [tall >= a.size[0] && tall <= a.size[1] && wrong < .02, `${round(tall)} m tall (should be ${a.size[0]} to ${a.size[1]}); ${round(wrong * 100, 1)}% of surfaces turned the wrong way`];
  const p = body.root.getAbsolutePosition(), gy = G.walkH ? G.walkH(p.x, p.z, p.y + .5) : hFn(p.x, p.z); if (a.stand === 'ground') { const d = b.lo.y - gy; r.Place = [Math.abs(d) < .12, `the feet are ${round(d)} m from the ground`]; }
  const m = await movement(a, body), top = a.group === 'People' ? 8 : a.wings ? 1e9 : 25; r.Movement = [m.turn < top && m.shake < 10 && m.hop < .4 && !m.over, `biggest turn in one frame ${round(m.turn, 1)}° (${m.where || 'none'}${top < 1e8 ? ', limit ' + top + '°' : ', wings are free'}); turned back on itself ${m.shake} times (limit 9); moved at most ${round(m.hop * 100, 1)} cm in a frame` + (body.lim ? `; past a joint limit ${m.over} times` : '')]; return r;
}
function bodyBox(L, root) { const lo = new V3(1e9, 1e9, 1e9), hi = new V3(-1e9, -1e9, -1e9), v = new V3(); for (const m of L) { let p = null; if (m.skeleton) { p = m.getPositionData(true, false); } p = p || base(m).getVerticesData('position'); const W = m.computeWorldMatrix(true); for (let i = 0; i < p.length; i += 9) { V3.TransformCoordinatesFromFloatsToRef(p[i], p[i + 1], p[i + 2], W, v); if (!Number.isFinite(v.x + v.y + v.z)) continue; lo.minimizeInPlace(v); hi.maximizeInPlace(v); } } return { lo, hi, at: root.getAbsolutePosition() }; }
function leftOut() { const known = LIST.filter(a => a.meshes).map(a => a.meshes).concat(PARTS); return [...new Set(solidMeshes().map(m => m.name).filter(n => !known.some(k => k.test(n))))]; }
function overlaps() { const L = G.obstacles.filter(o => !o.box && Number.isFinite(o.r)), out = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.tag && a.tag === b.tag || a.yMin !== b.yMin) continue; const d = Math.hypot(a.x - b.x, a.z - b.z); if (d > .1 && d < (a.r + b.r) * .7) out.push(`${a.tag || 'solid'} and ${b.tag || 'solid'} at ${a.x.toFixed(1)}, ${a.z.toFixed(1)}`); } return out; }
LIST.unshift({ group: 'Whole garden', id: 'tanan', name: 'Nothing left out, nothing inside another', stand: 'free', file: '' });

/* ---------- showing one asset: alone in the studio, or at its place in the garden ---------- */
const stage = [], kept = new Map(); let view = null, turn = .7, tilt = .22, zoom = 1, spin = !matchMedia('(prefers-reduced-motion: reduce)').matches, level = 0;
const flatMat = (n, c) => { const m = new B.StandardMaterial(n, scene); m.diffuseColor = B.Color3.FromHexString(c); m.specularColor = B.Color3.Black(); return m; };
const disc = B.MeshBuilder.CreateDisc('studio_floor', { radius: 1, tessellation: 64, sideOrientation: B.Mesh.DOUBLESIDE }, scene), stick = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const m = B.MeshBuilder.CreateBox('studio_stick' + i, { width: .03, depth: .03, height: .1 }, scene); m.material = i % 2 ? stickB() : stickA(); return m; });
function stickA() { return stickA.m || (stickA.m = flatMat('studio_a', '#f4efe0')); } function stickB() { return stickB.m || (stickB.m = flatMat('studio_b', '#b0392b')); }
disc.rotation.x = Math.PI / 2; disc.material = flatMat('studio_f', '#9aa38e'); [disc, ...stick].forEach(m => { m.layerMask = LAYER; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; });
const grey = new B.Color4(.62, .66, .62, 1), clear0 = scene.clearColor.clone(), auto0 = scene.autoClear, fog0 = scene.fogEnabled;
function clearStage() { stage.splice(0).forEach(m => m.dispose()); kept.forEach((v, m) => { m.layerMask = v; }); kept.clear(); }
function alone(on) { camera.layerMask = on ? LAYER : 0x0FFFFFFF; scene.autoClear = on || auto0; scene.fogEnabled = !on && fog0; [disc, ...stick].forEach(m => m.setEnabled(on)); }
async function see(a, where = 'studio', l = 0) {
  clearStage(); level = l; zoom = 1; view = { a, where, at: O.clone(), lo: O.clone(), tall: 1, wide: 1 }; const inside = a.group === 'Inside the house' || a.id === 'iring' || a.id === 'lola'; if (a.walk) { P.mode = 'walk'; if (!G.avatar.active) { G.avatar.enter(-13, 2.5, 1.2); } G.avatar.setView('third'); } else if (P.mode !== 'static') P.mode = 'static'; view.inside = inside;
  if (a.sound || a.id === 'tanan' || !a.body && !a.meshes) { alone(false); view.free = [[-40, 9, -20], [0, 1, 0]]; return; }
  if (a.body) { const b = a.body(); if (!b.root) return; view.body = b; let n = b.root; while (n) { n.setEnabled(true); n = n.parent; } view.tall = (a.size[0] + a.size[1]) / 2; view.wide = view.tall; alone(where === 'studio'); return; }
  if (where === 'studio' && a.group !== 'Land') { const L = copies(a, l); stage.push(...L); const lo = new V3(1e9, 1e9, 1e9), hi = new V3(-1e9, -1e9, -1e9); L.forEach(m => { lo.minimizeInPlace(m.metadata.box.min.add(m.position)); hi.maximizeInPlace(m.metadata.box.max.add(m.position)); }); if (L.length) { view.tall = hi.y - lo.y; view.wide = Math.max(hi.x - lo.x, hi.z - lo.z); view.at.set((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, (lo.z + hi.z) / 2); view.lo.y = O.y; } alone(true); return; }
  alone(false); if (a.group === 'Land') { view.free = a.id === 'dagat' ? [[-34, 4, 8], [-70, 0, 14]] : a.id === 'langit' ? [[-10, 3, -6], [20, 22, 20]] : a.id === 'linaw' ? [[-15, 3, 15], [-22, .2, 21]] : [[-30, 9, -20], [0, 0, 6]]; return; }
  const L = sources(a), b = L.length ? bounds(L.map(m => ({ metadata: { box: box(base(m)) } }))) : null, q = places(a).sort((m, n) => Math.hypot(m[0] + 8, m[2]) - Math.hypot(n[0] + 8, n[2]))[0]; view.tall = b ? b.tall : 1; view.wide = b ? Math.min(b.wide, view.tall * 3) : 1;
  if (q && (a.stand === 'ground' || a.scatter || a.kind || a.thin)) view.at.set(q[0], hFn(q[0], q[2]) + view.tall / 2, q[2]); else if (L.length) { const h = L.find(m => m.hasThinInstances) || L[0], t = h.hasThinInstances ? h.thinInstanceGetWorldMatrices()[0] : null; if (t) view.at.set(t.m[12], t.m[13], t.m[14]); else { h.computeWorldMatrix(true); view.at.copyFrom(h.getBoundingInfo().boundingBox.centerWorld); } view.wide = Math.min(view.wide, 6); view.tall = Math.min(view.tall, 6); }
}
// the asset sits in the middle of what the panel leaves free. The picture is slid, not the camera, so nothing near the edge is stretched
function lens(px, py) { camera.unfreezeProjectionMatrix(); const M = camera.getProjectionMatrix(true).clone(); M.addAtIndex(8, -px); M.addAtIndex(9, py); camera.freezeProjectionMatrix(M); }
const F = V3.Zero(), panelW = () => { const p = document.querySelector('.test.assets'); if (!p) return [0, 0]; const b = p.getBoundingClientRect(); return b.width > innerWidth * .8 ? [0, b.height / innerHeight] : [b.width / innerWidth, 0]; };
scene.onBeforeRenderObservable.add(() => {
  if (G.timeU !== .2) G.applyTime(.2); scene.clearColor = view && camera.layerMask === LAYER ? grey : clear0;                   // the same daylight for every asset, whatever hour the story wants
  if (!view) return; const v = view; if (v.inside) scene.meshes.forEach(m => { if (/^in_/.test(m.name)) m.setEnabled(true); });
  if (v.free) { lens(...panelW()); camera.position.set(v.free[0][0], hFn(v.free[0][0], v.free[0][2]) + v.free[0][1], v.free[0][2]); camera.setTarget(new V3(...v.free[1])); return; }
  if (v.body) { const p = v.body.root.getAbsolutePosition(); v.lo.set(p.x, p.y, p.z); v.at.set(p.x, p.y + (/air|water/.test(v.a.stand) && v.tall < .6 ? 0 : v.tall / 2), p.z); if (v.where === 'studio') for (const m of v.body.root.getChildMeshes(false).concat(v.body.root.layerMask !== undefined ? [v.body.root] : [])) if (!kept.has(m)) { kept.set(m, m.layerMask); m.layerMask = LAYER; } }
  if (spin && v.where === 'studio') turn += Math.min(.05, engine.getDeltaTime() / 1000 * .35); const [px, py] = panelW(), room = Math.min(1, engine.getAspectRatio(camera) * (1 - px)) * (1 - py), size = Math.max(v.tall, v.wide * .9, .04), T = Math.tan(camera.fov / 2), d = size * .68 / T / Math.max(.3, room) * zoom;
  F.set(Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt)); camera.position.copyFrom(v.at).addInPlaceFromFloats(F.x * d, F.y * d, F.z * d); if (v.where !== 'studio' && !v.inside) camera.position.y = Math.max(camera.position.y, hFn(camera.position.x, camera.position.z) + .15); camera.minZ = Math.min(.1, d * .1);
  camera.setTarget(v.at); lens(px, py);
  if (v.where === 'studio') { disc.position.set(v.at.x, v.lo.y - .004, v.at.z); disc.scaling.setAll(Math.max(v.wide * .75, v.tall * .4, .25)); stick.forEach((m, i) => { m.position.set(v.at.x + Math.max(v.wide * .55, .08) + .05, v.lo.y + .05 + i * .1, v.at.z); m.setEnabled(size > .25); }); }
});
let drag = null; canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; }); addEventListener('pointerup', () => { drag = null; });
addEventListener('pointermove', e => { if (!drag) return; spin = false; turn += (e.clientX - drag[0]) * .008; tilt = G.clamp(tilt + (e.clientY - drag[1]) * .006, -.35, 1.4); drag = [e.clientX, e.clientY]; tell(); });
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom = G.clamp(zoom * (1 + Math.sign(e.deltaY) * .1), .2, 4); }, { passive: false });
for (const t of ['keydown', 'keyup']) addEventListener(t, e => { if (/Arrow(Left|Right)/.test(e.key) && t === 'keydown' && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) step(e.key === 'ArrowLeft' ? -1 : 1); e.stopImmediatePropagation(); }, true);   // the garden's own keys (walk, menu, journal) stay off here

/* ---------- questions only a person can answer ---------- */
const ASK = { colour: 'Is the flower the right colour?', petals: 'Are the number and form of the petals right?', leaf: 'Is the leaf the right shape?', growth: 'Does the plant grow the right way (bush, vine, tree, low cover)?', whole: 'Does it look whole from every side, with no holes and no loose parts?', scale: 'Is it the right size beside the 1 m stick?', place: 'In the garden, does it sit right (not floating, sunk, or through something)?', moves: 'Does it move naturally, with no shaking or sudden jump?', sound: 'Does it sound right?' };
const asks = a => a.id === 'tanan' ? [] : a.sound ? ['sound'] : a.group === 'Land' ? ['whole'] : a.body ? ['whole', 'scale', 'moves', 'place'] : a.sci && !a.plain ? (/lubi|saging|cogon|talahib|croton|pako|pandan|mangga|kawayan/.test(a.id) ? ['leaf', 'growth'] : ['colour', 'petals', 'leaf', 'growth']).concat('whole', 'place') : a.stand === 'carried' ? ['whole', 'scale'] : ['whole', 'scale', 'place'];
function verdict(a) { const r = S.r[a.id]; if (!r) return ''; const auto = r.auto ? Object.values(r.auto).map(v => v[0]) : null, eye = asks(a).map(k => (r.eye || {})[k]); if (auto && auto.includes(false) || eye.includes('no')) return 'fail'; return auto && !eye.includes(undefined) ? 'pass' : ''; }
function settle(a) { const r = S.r[a.id], v = verdict(a), done = r.auto && asks(a).every(k => (r.eye || {})[k]); if (done && !r.first) { r.first = v; r.firstAt = new Date().toISOString(); } r.at = new Date().toISOString(); write(S); }
async function test(a) { const r = S.r[a.id] = S.r[a.id] || {}; try { r.auto = await measure(a); } catch (e) { r.auto = { Loading: [false, 'the test stopped: ' + e.message] }; } settle(a); return r.auto; }
async function run(ids) { const out = {}; alone(true); for (const a of LIST) if (!ids || ids.includes(a.id)) { out[a.id] = await test(a); await sleep(0); } return out; }

/* ---------- results ---------- */
const MEASURES = ['Loading', 'Size', 'Shape', 'Place', 'Movement', 'Detail', 'Source'];
function csv() { const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"'; return ['id,group,name,scientific_name,' + MEASURES.flatMap(m => [m.toLowerCase(), m.toLowerCase() + '_found']).join() + ',' + Object.keys(ASK).join() + ',note,first_round,final_round,quality,date'].concat(LIST.map(a => { const r = S.r[a.id] || {}, au = r.auto || {}, need = asks(a); return [q(a.id), q(a.group), q(a.name), q(a.sci), ...MEASURES.flatMap(m => au[m] ? [au[m][0] ? 'pass' : 'fail', q(au[m][1])] : ['', '']), ...Object.keys(ASK).map(k => need.includes(k) ? (r.eye || {})[k] || '' : 'n/a'), q(r.note), r.first || '', r.first ? verdict(a) : '', G.QL.name, r.at || ''].join(); })).join('\n'); }
function table() { const gs = [...new Set(LIST.map(a => a.group))]; return `<table><tr><th>Kind</th><th>Assets</th><th>Passed, first round</th><th>Passed, final round</th><th>Still to do</th></tr>` + gs.map(g => { const L = LIST.filter(a => a.group === g), done = L.filter(a => (S.r[a.id] || {}).first), f = done.filter(a => S.r[a.id].first === 'pass').length, n = done.filter(a => verdict(a) === 'pass').length, pc = v => done.length ? `${v} of ${done.length} (${Math.round(v / done.length * 100)}%)` : '-'; return `<tr><td>${g}</td><td>${L.length}</td><td>${pc(f)}</td><td>${pc(n)}</td><td>${L.length - done.length}</td></tr>`; }).join('') + '</table>'; }

/* ---------- the page ---------- */
let cur = 0, busy = false, panel = null; const $ = s => panel.querySelector(s), tell = () => { const b = panel && $('[data-do=spin]'); if (b) b.textContent = spin ? 'Stop turning' : 'Turn it'; };
const mark = a => ({ pass: '✓ ', fail: '✗ ' }[verdict(a)] || ((S.r[a.id] || {}).auto ? '· ' : ''));
function draw() {
  const a = LIST[cur], r = S.r[a.id] || {}, need = asks(a), gs = [...new Set(LIST.map(q => q.group))];
  panel.innerHTML = `<h2>Asset test</h2><div class="row"><button data-do="prev" aria-label="Previous asset">‹</button><select aria-label="Asset" style="flex:1;min-width:0">${gs.map(g => `<optgroup label="${g}">${LIST.map((q, i) => q.group === g ? `<option value="${i}"${i === cur ? ' selected' : ''}>${mark(q)}${esc(q.name)}</option>` : '').join('')}</optgroup>`).join('')}</select><button data-do="next" aria-label="Next asset">›</button></div>
  <p><b>${esc(a.name)}</b>${a.sci ? ` <i>${esc(a.sci)}</i>` : ''}<br><span class="mut">${cur + 1} of ${LIST.length} · ${a.group}</span></p>
  ${a.id === 'tanan' ? '' : a.sound ? '<div class="row"><button class="go" data-do="play">Play the sound</button></div>' : a.group === 'Land' ? '' : `<div class="row">${[['studio', 'Alone'], ['garden', 'In the garden']].map(([w, t]) => `<button data-where="${w}" aria-pressed="${!!view && view.where === w}"${view && view.where === w ? ' class="go"' : ''}>${t}</button>`).join('')}${a.lod && view && view.where === 'studio' ? `<select id="at-lod" aria-label="Level of detail">${['Full detail', 'Medium', 'Far'].map((t, i) => `<option value="${i}"${i === level ? ' selected' : ''}>${t}</option>`).join('')}</select>` : ''}<button data-do="spin">${spin ? 'Stop turning' : 'Turn it'}</button></div><p class="mut">Drag to look round, scroll to come closer. The red and white stick is 1 m.</p>`}
  <h3>Measured</h3>${r.auto ? `<table>${MEASURES.filter(m => r.auto[m]).map(m => `<tr><td class="${r.auto[m][0] ? 'ok">Pass' : 'no">Fail'}</td><td><b>${m}</b><br>${esc(r.auto[m][1])}</td></tr>`).join('')}</table>` : '<p class="mut">Not measured yet.</p>'}<div class="row"><button data-do="one">Measure this one</button><button data-do="all">Measure all ${LIST.length}</button></div>
  ${need.length ? `<h3>Your answers</h3>${a.photo ? `<img src="/flowers/${a.photo}/photo.jpg" alt="Photograph of ${esc(a.name)}" style="width:100%;border-radius:8px">` : ''}${a.look ? `<p>${esc(a.look)}</p>` : ''}${a.sci && !a.plain ? `<p><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(a.sci)}&ns6=1">More photographs of ${esc(a.sci)}</a></p>` : ''}${need.map(k => `<div class="row" role="group" aria-label="${ASK[k]}"><span style="flex:1;min-width:150px">${ASK[k]}</span>${['yes', 'no'].map(v => `<button data-ask="${k}" data-v="${v}" aria-pressed="${(r.eye || {})[k] === v}"${(r.eye || {})[k] === v ? ' class="go"' : ''}>${v === 'yes' ? 'Yes' : 'No'}</button>`).join('')}</div>`).join('')}<label>Note<br><input type="text" id="at-note" style="width:100%" value="${esc(r.note || '')}"></label>` : ''}
  <h3>All results</h3>${table()}<div class="row"><button class="go" data-do="down">Download CSV</button><button data-do="copy">Copy CSV</button><button data-do="clear">Clear results</button><span id="at-say" role="status"></span></div><p><a href="/test">Back to the test page</a></p>`;
}
async function show(i, where = 'studio', l = 0) { cur = (i + LIST.length) % LIST.length; await see(LIST[cur], where, l); const y = panel.scrollTop; draw(); panel.scrollTop = where === 'studio' && !l ? 0 : y; }
const step = d => { if (panel && !busy) show(cur + d); };
let sure = false; const DO = { prev: () => step(-1), next: () => step(1), spin: () => { spin = !spin; tell(); }, play: () => { G.audio.start(); G.audio.setMuted(false); const s = LIST[cur].sound, c = camera.position; setTimeout(() => s.on === 'sfx' ? G.sfx[s.fn](s.arg) : G.animalSfx[s.fn](c.x + 1, c.y, c.z + 1), 350); },
  one: async () => { busy = true; say('Measuring…'); await test(LIST[cur]); busy = false; await show(cur); }, all: async () => { busy = true; const back = cur; for (let i = 0; i < LIST.length; i++) { say(`Measuring ${i + 1} of ${LIST.length}: ${LIST[i].name}`); await sleep(0); await test(LIST[i]); } busy = false; const bad = LIST.findIndex(a => verdict(a) === 'fail'); await show(bad >= 0 ? bad : back); },
  down: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv()], { type: 'text/csv' })); a.download = 'almira-assets.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, copy: () => navigator.clipboard.writeText(csv()).then(() => note('Copied.'), () => note('The browser blocked the copy. Use Download.')),
  clear: b => { if (!sure) { sure = true; b.textContent = 'Press again to clear'; setTimeout(() => { sure = false; if (b.isConnected) b.textContent = 'Clear results'; }, 4000); return; } sure = false; S.r = {}; write(S); draw(); } };
const note = t => { $('#at-say').textContent = t; }, say = t => { panel.innerHTML = `<h2>Asset test</h2><p role="status">${esc(t)}</p>`; };
G.assetTest = { list: LIST, run, measure, see, csv, verdict, leftOut, show: id => show(LIST.findIndex(a => a.id === id)), look: (y, t, z = 1) => { turn = y; tilt = t; zoom = z; spin = false; }, ready: false };
G.whenReady(async () => {
  P.mode = 'static'; G.autoTime = false; G.applyTime(.2); if (G.people) { if (G.people.bodies) await G.people.bodies; if (G.people.later) await Promise.race([G.people.later, sleep(60000)]); if (G.people.kids && G.people_flores) G.people_flores(true); }
  for (let i = 0; i < 120 && (G.animals || []).filter(a => a.holder).length < 3; i++) await sleep(500); G.ASSETS.herd();
  panel = document.createElement('div'); panel.className = 'test assets'; document.body.appendChild(panel); const css = document.createElement('style'); css.textContent = '.test.assets{right:12px;top:12px;bottom:12px;width:min(400px,calc(100vw - 24px))}@media(max-width:760px){.test.assets{left:0;right:0;bottom:0;top:auto;width:auto;height:52vh;border-radius:10px 10px 0 0}}'; document.head.appendChild(css);
  panel.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || busy) return; if (b.dataset.do) return DO[b.dataset.do](b); if (b.dataset.where) return show(cur, b.dataset.where); if (b.dataset.ask) { const a = LIST[cur], r = S.r[a.id] = S.r[a.id] || {}; r.eye = r.eye || {}; r.eye[b.dataset.ask] = b.dataset.v; settle(a); const y = panel.scrollTop; draw(); panel.scrollTop = y; const again = $(`[data-ask="${b.dataset.ask}"][data-v="${b.dataset.v}"]`); if (again) again.focus({ preventScroll: true }); } });
  panel.addEventListener('change', e => { if (e.target.id === 'at-lod') return show(cur, 'studio', +e.target.value); if (e.target.id === 'at-note') { const r = S.r[LIST[cur].id] = S.r[LIST[cur].id] || {}; r.note = e.target.value; write(S); return; } if (e.target.tagName === 'SELECT') show(+e.target.value); });
  const want = LIST.findIndex(a => a.id === G.params.get('assets')); await show(want < 0 ? 0 : want); G.assetTest.ready = true;
});
})();
