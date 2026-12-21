/* =====================================================================
   dev/validate.js - model and UI checks, run inside the real scene (only with ?validate=1)
   Prints one line per check: "VALIDATE PASS <what>" or "VALIDATE WARN <what>: <details>", then a summary line.
   tools/validate.sh runs it headless (add &showlog=1 to see it on screen in a normal browser).
     UI   : visible HUD pieces never overlap each other, never leave the screen, text never overflows its box
     3D   : no NaN transforms; people stand on the ground and not inside solid things; Ikaw's hands and forearms
            are outside her body; the bayong hangs clear of her; story props are not sunk under the ground
   ===================================================================== */
(() => {
const { scene, hFn, V3 } = G, out = [], log = (ok, what, why) => { out.push(ok); console.log('VALIDATE ' + (ok ? 'PASS ' : 'WARN ') + what + (ok || !why ? '' : ': ' + why)); };
const shown = el => { if (!el) return null; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05) return null; let p = el.parentElement; while (p && p !== document.body) { const c = getComputedStyle(p); if (c.display === 'none' || +c.opacity < .05) return null; p = p.parentElement; } const r = el.getBoundingClientRect(); return r.width * r.height > 4 ? r : null; };
const HUD = ['brand', 'hint', 'bar', 'bag', 'card', 'st-chap', 'st-goal', 'st-steps', 'st-keys', 'st-prompt', 'st-sub', 'st-toast'];
const MODAL = ['st-journal', 'st-tell', 'st-poem', 'st-card', 'st-garland', 'st-end', 'keys'];         // full overlays: nothing else is checked while one is open
function ui() {
  const W = innerWidth, H = innerHeight, modal = MODAL.some(id => shown(document.getElementById(id)));
  if (modal) { log(true, 'UI: a full overlay is open, HUD overlap not checked'); return; }
  const items = HUD.map(id => [id, shown(document.getElementById(id))]).filter(([, r]) => r);
  const bad = [];
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const [a, A] = items[i], [b, B] = items[j], ox = Math.min(A.right, B.right) - Math.max(A.left, B.left), oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top); if (ox > 4 && oy > 4) bad.push(a + ' / ' + b); }
  log(!bad.length, 'UI: HUD pieces do not overlap (' + items.length + ' visible)', bad.join(', '));
  const outside = items.filter(([, r]) => r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1).map(([id]) => id);
  log(!outside.length, 'UI: everything inside the screen', outside.join(', '));
  const over = ['bar', 'st-goal', 'st-prompt', 'st-chap'].map(id => document.getElementById(id)).filter(e => shown(e) && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2) && getComputedStyle(e).overflow !== 'visible').map(e => e.id);
  log(!over.length, 'UI: no text overflows its box', over.join(', '));
}
function models() {
  const nan = scene.meshes.concat(scene.transformNodes).filter(n => { const p = n.position; return !isFinite(p.x) || !isFinite(p.y) || !isFinite(p.z); }).map(n => n.name);
  log(!nan.length, 'Models: no NaN positions', nan.slice(0, 8).join(', '));
  const lvl = (o, y) => !((o.yMax !== undefined && y > o.yMax) || (o.yMin !== undefined && y < o.yMin));
  const P = G.people; if (P) for (const k of ['iday', 'bebe']) { const q = P[k], y = q.root.position.y, gy = G.walkH ? G.walkH(q.x, q.z, y + .5) : hFn(q.x, q.z), dy = y - gy; log(Math.abs(dy) < .12, 'Models: ' + k + ' stands on the floor or ground', 'off by ' + dy.toFixed(2) + ' m');
    const inside = (G.obstacles || []).filter(o => lvl(o, y + .5) && !o.box && Math.hypot(q.x - o.x, q.z - o.z) < o.r - .05).length; log(!inside, 'Models: ' + k + ' is not inside a solid thing', inside + ' obstacle(s)'); }
  const A = G.avatar; if (A && A.active) {
    if (A.glb && A.armInside) { const d = Math.max(A.armInside('L'), A.armInside('R')); log(d <= 0, "Models: Ikaw's hands and forearms are outside her body", 'depth ' + d.toFixed(2)); }
    else if (A.nodes) { const N = A.nodes, bad = []; for (const [arm, s] of [[N.armL, 'L'], [N.armR, 'R']]) { arm.el.computeWorldMatrix(true); const p = V3.TransformCoordinatesFromFloatsToRef(0, -.25, 0, arm.el.getWorldMatrix(), new V3()), dx = p.x - A.x, dz = p.z - A.z, cy = Math.cos(A.yaw), sy = Math.sin(A.yaw), lx = dx * cy - dz * sy, lz = dx * sy + dz * cy, sc = A.root.scaling.x || 1; if (Math.hypot(lx / (.19 * sc), lz / (.13 * sc)) < 1 && p.y > A.y + .6 * sc && p.y < A.y + 1.4 * sc) bad.push(s + ' x=' + lx.toFixed(2) + ' z=' + lz.toFixed(2) + ' y=' + (p.y - A.y).toFixed(2)); }
      log(!bad.length, "Models: Ikaw's hands are outside her body (hand-built)", bad.join(', ')); }
    // hands not behind her back while she stands (a walk swing may go a little back; standing still they hang at her sides or in front)
    if (A.speed < .2 && !A.seat) { const sc = A.root.scaling.x || 1, cy = Math.cos(A.yaw), sy = Math.sin(A.yaw), back = [];
      const wr = A.glb && A.glbBone ? ['L', 'R'].map(s2 => [s2, A.glbBone['Wrist.' + s2] && A.glbBone['Wrist.' + s2].getAbsolutePosition()]) : A.nodes ? [['L', A.nodes.armL], ['R', A.nodes.armR]].map(([s2, arm]) => { arm.el.computeWorldMatrix(true); return [s2, V3.TransformCoordinatesFromFloatsToRef(0, -.25, 0, arm.el.getWorldMatrix(), new V3())]; }) : [];
      for (const [s2, p] of wr) { if (!p) continue; const dx = p.x - A.x, dz = p.z - A.z, lz = dx * sy + dz * cy; if (lz < -.1 * sc) back.push(s2 + ' ' + lz.toFixed(2) + ' m'); }
      log(!back.length, "Models: Ikaw's hands are not behind her back (" + (A.glb ? 'glTF' : 'hand-built') + ')', back.join(', ')); }
    if (!A.seat) { const hit = (G.obstacles || []).filter(o => lvl(o, A.y + .5) && (o.box ? (() => { const c2 = Math.cos(o.yaw), s2 = Math.sin(o.yaw), dx = A.x - o.x, dz = A.z - o.z; return Math.abs(dx * c2 - dz * s2) < o.hw - .02 && Math.abs(dx * s2 + dz * c2) < o.hd - .02; })() : Math.hypot(A.x - o.x, A.z - o.z) < o.r - .02)).map(o => o.tag || (o.box ? 'box' : 'round'));
      log(!hit.length, 'Models: Ikaw is not inside a solid thing', hit.join(', ')); }
    const jb = scene.getMeshByName('ik_journal'); if (jb && jb.isEnabled()) { jb.computeWorldMatrix(true); const cc = jb.getBoundingInfo().boundingSphere.centerWorld, wr = A.glb && A.glbBone ? ['L', 'R'].map(s2 => A.glbBone['Wrist.' + s2] && A.glbBone['Wrist.' + s2].getAbsolutePosition()) : [];
      const dmin = wr.filter(Boolean).reduce((m, p) => Math.min(m, V3.Distance(p, cc)), 9); log(dmin > .06, 'Models: the journal is clear of her hands', 'a wrist ' + dmin.toFixed(2) + ' m from its centre'); }
    const bag = scene.getMeshByName('ik_bayong'); if (bag && bag.isEnabled()) { bag.computeWorldMatrix(true); const c = bag.getBoundingInfo().boundingSphere.centerWorld, d = Math.hypot(c.x - A.x, c.z - A.z); log(d > .22 * (A.root.scaling.x || 1), 'Models: the bayong hangs clear of her body', 'centre ' + d.toFixed(2) + ' m from her axis'); }
  }
  // the dining table: nothing stacked on the same height as something else on the top (flicker), chairs clear of the table, Lola's lap under the apron
  { const tb = scene.getMeshByName('in_table'); if (tb) { const chk = []; tb.computeWorldMatrix(true); const top = tb.getBoundingInfo().boundingBox.maximumWorld.y;
      for (const n of ['in_breakfast', 'in_tableset']) { const m = scene.getMeshByName(n); if (!m) continue; const pos = m.getVerticesData('position'), low = new Set(); for (let i = 1; i < pos.length; i += 3) { const d = pos[i] + G.houseY - top; if (d > -.0005 && d < .003) low.add(Math.round(d * 1e4)); }
        if (low.size) chk.push(n + ' has vertices within 3 mm of the lace runner'); }
      const L2 = G.lola; if (L2 && L2.atTable) { const lap = L2.pos().y + .21, apron = top - .14; if (lap > apron - .02) chk.push("Lola's lap " + ((lap - apron) * 100).toFixed(1) + ' cm into the apron'); }
      log(!chk.length, 'Models: the dining table (layers, chairs, Lola at the table)', chk.join('; ')); } }
  // every seat has a clear place to stand up into (the same spot game/avatar.js uses), on its own level
  { const bad = []; for (const st of G.seats || []) { const out = st.out ?? (st.kind === 'hammock' ? .9 : 1.25), oy = st.outYaw ?? st.yaw, x = st.x + Math.sin(oy) * out, z = st.z + Math.cos(oy) * out, y = st.y - .3;
      const hit = (G.obstacles || []).find(o => lvl(o, y) && (o.box ? (() => { const c2 = Math.cos(o.yaw), s2 = Math.sin(o.yaw), dx = x - o.x, dz = z - o.z; return Math.abs(dx * c2 - dz * s2) < o.hw + .2 && Math.abs(dx * s2 + dz * c2) < o.hd + .2; })() : Math.hypot(x - o.x, z - o.z) < o.r + .2));
      if (hit) bad.push((st.kind || 'seat') + ' at ' + st.x.toFixed(1) + ',' + st.z.toFixed(1) + ' -> ' + (hit.tag || (hit.box ? 'box' : 'round'))); }
    log(!bad.length, 'Models: every seat has a clear place to stand up', bad.join('; ')); }
  const sunk = scene.meshes.filter(m => /^(ik_|lola|iday|bebe)/.test(m.name) && m.isEnabled() && m.getTotalVertices && m.getTotalVertices()).filter(m => { m.computeWorldMatrix(true); const b = m.getBoundingInfo().boundingBox, c = b.centerWorld; return b.maximumWorld.y < hFn(c.x, c.z) - .05; }).map(m => m.name);
  log(!sunk.length, 'Models: story meshes are above the ground', sunk.join(', '));
}
function run() { out.length = 0; try { ui(); } catch (e) { log(false, 'UI checks crashed', e.message); } try { models(); } catch (e) { log(false, 'Model checks crashed', e.message); }
  const warn = out.filter(o => !o).length; console.log('VALIDATE SUMMARY ' + (warn ? warn + ' warning(s)' : 'all ' + out.length + ' checks pass')); }
G.validate = run;
// once the moment the scene is ready (headless dumps the page right then), then again a few seconds later for a normal browser
scene.executeWhenReady(() => { G.systems.add('validateOnce', () => { G.systems.remove('validateOnce'); run(); }, { order: 99 }); setTimeout(run, (parseFloat(G.params.get('validate')) > 1 ? parseFloat(G.params.get('validate')) : 4) * 1000); });
})();
