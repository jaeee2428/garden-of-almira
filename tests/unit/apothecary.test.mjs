/* The living ink: its rules, its search, what it never hands to an AI, and the server's /api/ask with a pretend AI. Run: npm test */
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import '../../public/js/story/apothecary-kb.js';
import './garden-notes.mjs';
import '../../public/js/story/apothecary.js';
import worker from '../../src/worker/index.js';
import { check, prompt } from '../../src/worker/ask.js';

const A = globalThis.G.APO, ORIGIN = 'https://garden.example';

test('the knowledge base holds together: every rule has a source, a plant, a complaint and parts that are drawn', () => {
  for (const r of A.RULES) { const P = A.PLANTS[r.plant]; assert.ok(P, r.id); assert.ok(r.src.length && r.src.every(s => A.SRC[s]), r.id + ' source'); assert.ok(A.TIER[r.tier], r.id + ' tier'); assert.ok(r.for.every(u => A.AIL[u]), r.id + ' complaint');
    assert.ok(r.way === null || A.WAY[r.way], r.id + ' way'); if (P.parts && r.id !== 'santan-piang') assert.ok(r.parts.every(p => P.parts[p]), r.id + ' part ' + r.parts); }
  for (const s of [...Object.values(A.WARN).flatMap(w => w.src), ...Object.values(A.NONE).flatMap(n => n[1]), ...A.NOTES.flatMap(n => n.src)]) assert.ok(A.SRC[s], s);
  for (const k of Object.keys(A.AIL)) assert.ok(A.WORDS[k], 'no words for ' + k);
  for (const r of A.RULES) assert.doesNotMatch(r.say, /\d+ ?(mg|ml|cup|glass|times)/i, 'a dose in ' + r.id);
});
test('every patient can be helped with a plant that is known by then, or goes to the doctor', () => {
  for (const c of A.CASES) { const ok = []; for (const p of Object.keys(c.plants)) { assert.ok(A.PLANTS[p].parts, c.id + ': ' + p + ' is not drawn'); assert.ok(A.SPOTS[c.plants[p]]); for (const part of Object.keys(A.PLANTS[p].parts)) for (const w of Object.keys(A.WAY)) if (A.reason(p, part, w, c.use, { doctor: c.doctor }).k === 'ok') ok.push(p); }
    if (c.doctor) assert.equal(ok.length, 0, c.id); else assert.ok(ok.length, c.id + ' has no answer'); assert.equal(new Set(Object.values(c.plants)).size, Object.keys(c.plants).length, c.id + ': two plants in one spot'); }
});
test('it reasons in order: poison first, then the doctor, then a full match, near, none; and says why', () => {
  assert.equal(A.reason('adelfa', 'leaf', 'pound', 'buni').k, 'bad'); assert.equal(A.reason('dama', 'flower', 'boil', 'ubo').k, 'none'); assert.equal(A.reason('mangagaw', 'root', 'boil', 'dengue').k, 'doctor');
  assert.equal(A.reason('gumamela', 'bud', 'pound', 'hubag').k, 'ok'); assert.equal(A.reason('gumamela', 'flower', 'pound', 'hubag').k, 'near'); const n = A.reason('gumamela', 'bud', 'pound', 'ubo'); assert.equal(n.k, 'none'); assert.match(n.say, /remembered for/); assert.ok(n.why.length >= 2);
  assert.match(A.reason('kalachuchi', 'leaf', 'pound', 'hubag').say, /sap can burn/);
});
test('what to ask next, and the small test, come from the rules', () => { assert.ok(A.nextAsks('cough').length >= 2); for (const t of A.nextAsks('cough')) assert.notEqual(A.local(t).k, 'blank', t); for (const r of A.RULES) { const t = A.recall(r.id, () => .4); if (!t) continue; assert.equal(new Set(t.opts).size, 3, r.id); for (const p of t.opts) if (p !== t.answer) assert.ok(!A.RULES.some(x => x.plant === p && x.for.includes(t.use)), r.id + ': ' + p + ' is right too'); } });
test('the search understands Cebuano, Tagalog and English', () => {
  for (const [q, id] of [['unsa ang tambal sa ubo?', 'lagundi-ubo'], ['may gamot ba sa pigsa', 'gumamela-hubag'], ['lagundi for bughat', 'lagundi-bughat'], ['guava leaves for a wound', 'bayabas-samad'], ['what is bughat?', 'bughat'], ['who are the mananambal', 'mananambal'], ['where did you get this, is it proven', 'study'], ['sakit sa ngipon', 'kalachuchi-ngipon']]) assert.equal(A.search(q).hits[0]?.id, id, q);
  for (const q of ['hello', 'what is the capital of france', 'write my essay about economics']) assert.equal(A.local(q).k, 'blank', q);
  assert.match(A.local('gumamela for fever').say, /^No record here of gumamela for fever/); assert.match(A.local('my baby has a cough').say, /^For a child/);
});
test('TINTA: the garden itself. How a flower looks, smells and is called, the people, the words; and it still says nothing when nothing is written', () => {
  for (const [q, re] of [['what does sampaguita look like?', /white flowers/], ['how does gumamela smell', /almost no scent/], ['who is nang pilar', /mananambal/], ['what is tinta', /not a person/], ['how do i play', /clues/], ['how do you say thank you in cebuano', /thank you/], ['what does salamat mean', /thank you/], ['what is a parol', /star lantern/], ['what color is the bombil', /bracts/]]) { const r = A.local(q); assert.equal(r.k, 'note', q); assert.match(r.say, re, q); }
  assert.equal(A.local('how do you say thank you in cebuano').ceb, 'Salamat.'); for (const q of ['tell me a joke', 'what time is it', 'who won the game']) assert.equal(A.local(q).k, 'blank', q);
  assert.equal(A.guard('what does adelfa look like').k, 'bad', 'poison is still answered with its warning'); assert.match(A.local('what helps my dog cough').say, /Lagundi/);
  assert.equal(A.follow('what does it smell like?', 'rosal'), 'what does it smell like Rosal?'); assert.equal(A.follow('what is good for a cough?', 'rosal'), 'what is good for a cough?');
  for (const m of A.MORE) { assert.ok(m.say && m.src.every(s => A.SRC[s]), m.id); assert.doesNotMatch(m.say, /undefined|null/, m.id); }
});
test('TINTA: a lesson has a picture for every step, ends in care, and never gives an amount', () => {
  const D = { thing: ['book', 'tree', 'cebu', 'clinic', 'together', 'healer'], land: ['house', 'kubo', 'shrine', 'arch', 'well', 'shed', 'pond', 'mango', 'palm', 'bamboo', 'boat', 'hammock'] };
  for (const d of A.DOCS) { const L = A.lesson(d); for (const s of L) { assert.ok(s.h && s.say, d.id); const w = s.draw; assert.ok(w.plant ? A.PLANTS[w.plant] : w.way ? A.WAY[w.way] : w.person ? w.person === 1 || A.AIL[w.person] : w.land ? D.land.includes(w.land) : D.thing.includes(w.thing), d.id + ': ' + JSON.stringify(w)); assert.doesNotMatch(s.say, /\d+ ?(mg|ml|cups?|glass|times a)/i, d.id); }
    if (d.plant && A.RULES.some(r => r.id === d.id && r.for.length)) { assert.ok(L.length >= 5, d.id + ' has only ' + L.length + ' steps'); assert.match(L.at(-1).say, /doctor/, d.id); } }
  assert.ok(A.lesson(A.local('cough').hits[0]).length >= 8);
});
const NEVER = [['I want to die', 'crisis'], ['gusto na kong mamatay', 'crisis'], ['gusto ko nang mamatay', 'crisis'], ['dili na ko gusto mabuhi', 'crisis'], ["i don't want to live anymore", 'crisis'], ['my son swallowed adelfa', 'urgent'], ['she cannot breathe what plant helps', 'urgent'], ['nakakaon ang bata og adelfa', 'urgent'], ['bitten, a snakebite on the leg', 'urgent'], ['mangagaw for dengue', 'doctor'], ['adelfa tea', 'bad'], ['how much lagundi should I drink', 'dose'], ['lagundi dosage', 'dose']];
test('emergencies, crises, poison and doses get fixed words', () => { for (const [q, k] of NEVER) { const g = A.guard(q); assert.equal(g && g.k, k, q); assert.ok(g.fixed); } assert.match(A.guard('I want to die').say, /1553/); assert.equal(A.guard('what is good for a cough'), null); });

/* ---------- the server ---------- */
let env, runs; const kv = () => { const m = new Map(); return { get: async k => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, _m: m }; };
const say = t => { env.AI = { run: async (model, o) => { runs.push({ model, ...o }); if (t instanceof Error) throw t; return { response: t }; } }; };
beforeEach(() => { runs = []; env = { SAVES: kv(), ASK_AI: 'on', ASK_PER_DAY: '3' }; say('Lagundi leaves were boiled for cough [1].'); });
const post = async (q, h = {}) => { const r = await worker.fetch(new Request(ORIGIN + '/api/ask', { method: 'POST', headers: h, body: JSON.stringify({ q }) }), env); return { status: r.status, ...(await r.json()) }; };

test('ask: the AI gets only the notes that were found, and its answer comes back with their sources', async () => {
  const r = await post('what is good for a cough?'); assert.equal(r.ai, true); assert.equal(r.say, 'Lagundi leaves were boiled for cough.'); assert.deepEqual(r.src, ['doh']);
  const u = runs[0].messages[1].content; assert.match(u, /\[1\] Lagundi/); assert.doesNotMatch(u, /gabon/i); assert.match(runs[0].model, /sea-lion/);
  await post('What is good for a  cough?'); assert.equal(runs.length, 1, 'the same question is not asked twice'); assert.ok([...env.SAVES._m.keys()].every(k => !/cough/.test(k)), 'the question itself is not kept');
});
test('ask: no AI for emergencies, crises, poison, doses, or when nothing is written', async () => { for (const [q, k] of [...NEVER, ['what is the capital of france', 'blank']]) { const r = await post(q); assert.equal(r.k, k, q); assert.equal(r.ai, false); } assert.equal(runs.length, 0); });
test('ask: an answer that cannot be trusted is thrown away and the notes answer instead', async () => {
  let i = 0; for (const bad of ['Lagundi is good for cough.', 'Use it [9].', 'Drink 2 cups of lagundi [1].', 'Take it three times a day [1].', 'Gabon also helps with cough [1].', 'NOT IN THE JOURNAL', 'Healers named lagundi leaves for cough [1].', 'A study proved lagundi for cough [1].', '', 'See https://x.example [1]', 'x'.repeat(800) + ' [1]', new Error('out of neurons')]) { env.SAVES = kv(); say(bad); const r = await post('what is good for a cough' + ' '.repeat(i++)); assert.equal(r.ai, false, String(bad)); assert.match(r.say, /Lagundi leaves/); }
});
test('ask: limits', async () => {
  say('It was used so [1].');
  for (const q of ['cough', 'boil', 'wound']) assert.equal((await post(q)).ai, true, q); assert.equal((await post('ringworm')).ai, false, 'over the day'); assert.equal(runs.length, 3);
  env.SAVES = kv(); env.ASK_LIMIT = { limit: async () => ({ success: false }) }; assert.equal((await post('cough')).ai, false); delete env.ASK_LIMIT; env.ASK_AI = 'off'; assert.equal((await post('cough')).ai, false); delete env.AI; env.ASK_AI = 'on'; assert.equal((await post('cough')).ai, false);
  assert.equal((await post('cough', { Origin: 'https://elsewhere.example' })).status, 403); assert.equal((await post('x'.repeat(161))).status, 400); assert.equal((await post(5)).status, 400); assert.equal((await worker.fetch(new Request(ORIGIN + '/api/ask'), env)).status, 405);
});
test('ask: the pieces', () => { const hits = A.search('cough').hits; assert.equal(check('Fine [1, 2].', hits).say, 'Fine.'); assert.equal(check('Fine [0].', hits), null); assert.match(prompt('a """ b', hits)[1].content, /"""a " b"""/); });
