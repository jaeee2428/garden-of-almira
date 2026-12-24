// the shape reader behind avatar/autorig.js, on a stick figure made of boxes (no browser needed)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../../public/js/avatar/rig-worker.js', import.meta.url), 'utf8'), { rig } = await import('data:text/javascript,' + encodeURIComponent(src));
const box = (x0, x1, y0, y1, z0 = -.05, z1 = .05) => { const pos = []; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pos.push(x, y, z); return { pos, idx: [0, 1, 3, 0, 3, 2, 4, 6, 7, 4, 7, 5, 0, 4, 5, 0, 5, 1, 2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3] }; };
const join = L => { const pos = [], idx = []; for (const b of L) { const n = pos.length / 3; pos.push(...b.pos); idx.push(...b.idx.map(i => i + n)); } return [{ pos: new Float32Array(pos), idx: new Uint32Array(idx) }]; };
const legs = [box(.04, .14, 0, .92), box(-.14, -.04, 0, .92)], body = box(-.16, .16, .9, 1.42), head = box(-.09, .09, 1.5, 1.75), neck = box(-.04, .04, 1.4, 1.52);
test('finds legs, arms and head, left on the left', () => { const r = rig(join([...legs, body, neck, head, box(.15, .7, 1.3, 1.38), box(-.7, -.15, 1.3, 1.38)])); assert.ok(r); const J = r.joints;
  assert.ok(J['UpperLeg.L'][0] > 0 && J['UpperLeg.R'][0] < 0); assert.ok(J['LowerLeg.L'][1] > .3 && J['LowerLeg.L'][1] < .65, 'knee ' + J['LowerLeg.L'][1]); assert.ok(J['Wrist.L'][0] > .45, 'wrist ' + J['Wrist.L']); assert.ok(J['Wrist.R'][0] < -.45); assert.ok(J.Head[1] > 1.35 && J.Head[1] < 1.62, 'head ' + J.Head[1]); });
test('every point follows bones that add up to one', () => { const r = rig(join([...legs, body, neck, head])); for (let v = 0; v < r.skin[0].jw.length; v += 4) assert.ok(Math.abs(r.skin[0].jw[v] + r.skin[0].jw[v + 1] + r.skin[0].jw[v + 2] + r.skin[0].jw[v + 3] - 1) < 1e-4); });
test('a box is not a person', () => assert.equal(rig(join([box(-.4, .4, 0, 1)])), null));
