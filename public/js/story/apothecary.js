/* =====================================================================
   story/apothecary.js - how the living ink thinks (G.APO.reason, .guard, .search, .local). No screen, no network, no AI model:
   it runs the same in the browser, in the server (src/worker/ask.js) and in the tests (tests/unit/apothecary.test.mjs).

   1. reason(plant, part, way, complaint): an expert system. Forward chaining over the rules in apothecary-kb.js, warnings first
      (poison beats any match), then "this is for a doctor", then a full match, the nearest rule, and "no record".
      It returns its steps, so the page can show WHY (as MYCIN did: Buchanan & Shortliffe 1984).
   2. search(question): the retrieval half of RAG. The question's words are turned into the complaints and plants they mean
      (Cebuano, Tagalog or English), then the notes are ranked with BM25 (Robertson & Zaragoza 2009).
   3. guard(question): what must never reach an AI: emergencies, crises, poison, doses. It answers those in fixed words.
   ===================================================================== */
{
const A = globalThis.G.APO, { PLANTS, AIL, WORDS, RULES, WARN, CARE, NONE, NOTES, PART, WAY } = A;

/* ---------- 1 · the expert system ---------- */
const low = s => s.toLowerCase();
function reason(plant, part, way, use, { doctor = false } = {}) {
  const P = PLANTS[plant], why = [], out = (k, o) => ({ k, why, ...o });
  if (WARN[plant]) { why.push(['no', P.n + ': a warning is written beside it. Warnings are read before anything else.']); return out(P.poison && plant === 'adelfa' ? 'bad' : 'none', WARN[plant]); }
  why.push(['ok', P.n + ': no poison warning.']);
  const mine = RULES.filter(r => r.plant === plant), near = mine.filter(r => r.for.includes(use));
  if (doctor || (near[0] && near[0].doctor)) { why.push(['no', 'The signs (' + AIL[use][1] + ') are on the list for a doctor. No plant is enough.']);
    return out('doctor', { ceb: 'Dad-a siya sa doktor karon dayon.', say: (near[0] ? near[0].say + ' ' : 'Whatever the plant, this one is for the doctor. ') + 'Take her to the hospital now.', src: near[0] ? near[0].src : ['doh'], rule: near[0] }); }
  if (!near.length) { why.push(['no', 'No rule joins ' + P.n + ' to ' + AIL[use][1] + '.']); const uses = [...new Set(mine.flatMap(r => r.for))].map(u => AIL[u][1]);
    return out('none', { say: NONE[plant] ? NONE[plant][0] : 'No record of ' + low(P.n) + ' for ' + AIL[use][1] + '. ' + (uses.length ? 'Here it is remembered for ' + list(uses) + '.' : 'Here it is remembered only as a flower.'), src: NONE[plant] ? NONE[plant][1] : mine[0] ? mine[0].src : ['card'] }); }
  why.push(['ok', P.n + ' is remembered for ' + AIL[use][1] + '.']);
  const okWay = r => r.way === way || (r.also || []).includes(way), score = r => (r.parts.includes(part) ? 2 : 0) + (okWay(r) ? 1 : 0), r = [...near].sort((a, b) => score(b) - score(a))[0], p = r.parts.includes(part), w = okWay(r);
  why.push([p ? 'ok' : 'no', 'The part: ' + PART[part][1] + '.'], [w ? 'ok' : 'no', 'The way: ' + low(WAY[way][1]) + '.']);
  if (p && w) return out('ok', { ceb: r.ceb, say: r.say + care(plant), src: r.src, tier: r.tier, rule: r });
  return out('near', { ceb: 'Haduol na.', say: p ? 'The right plant, and the right part. But they did not prepare it this way.' : w ? 'The right plant, and the right way. But they used another part.' : 'The right plant. But another part, and another way.', src: r.src, tier: r.tier, rule: r });
}
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const care = p => (CARE[p] ? ' ' + CARE[p] : '');

/* ---------- 2 · the notes, and finding the right ones ---------- */
const plain = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '');
const STOP = new Set('a an and are as at be but by can could do does did for from has have how i in is it its me my of on or our should so that the their them then there they this to use used uses using was we were what when where which who why will with would you your about any good best plant plants flower flowers cure cures treat treats help helps remedy medicine herb herbs tell give ang ang sa si ni nga ug o og mga kang kay unsa unsay asa kinsa kanusa ngano nganong ba man pa na ra ko nako ikaw imo akong ako siya niya kini kana mao tambal tanom bulak alang para kon kung ano anong gamot gamut halaman ng nang at ay po'.split(' '));
const TERM = new Map(); for (const [k, w] of Object.entries(WORDS)) for (const t of w.split(' ')) { const e = TERM.get(t) || []; e.push('@' + k); TERM.set(t, e); }
const NAMES = Object.entries(PLANTS).flatMap(([k, p]) => [k, p.n, ...(p.alt || [])].map(n => [plain(n).replace(/-/g, ' '), k])).sort((a, b) => b[0].length - a[0].length);
const plantsIn = q => { let s = ' ' + plain(q).replace(/-/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ') + ' '; const f = []; for (const [n, k] of NAMES) if (s.includes(' ' + n + ' ')) { if (!f.includes(k)) f.push(k); s = s.split(' ' + n + ' ').join('  '); } return f; };
function tokens(text) { const out = plantsIn(text).map(p => '#' + p); for (const w of plain(text).split(/[^a-z0-9-]+/)) { const t = w.replace(/^-+|-+$/g, ''); if (!t || t.length < 2 || STOP.has(t)) continue; const m = TERM.get(t); if (m) out.push(...m); else out.push(t.length > 4 ? t.replace(/s$/, '') : t); } return out; }
const named = r => { const t = r.say.replace(/^Yes\. /, ''); return new RegExp(PLANTS[r.plant].n.split(/[ -]/)[0] + '|ylang|guava', 'i').test(t) ? t : PLANTS[r.plant].n + ': ' + low(t[0]) + t.slice(1); };   // a note read alone must say which plant it is about
const DOCS = [
  ...RULES.map(r => ({ id: r.id, plant: r.plant, use: r.for, tier: r.tier, doctor: r.doctor, part: r.parts[0], way: r.way, care: !!CARE[r.plant], text: named(r), src: r.src, tok: ['#' + r.plant, '#' + r.plant, ...r.for.flatMap(u => ['@' + u, '@' + u])] })),
  ...Object.entries(WARN).map(([p, w]) => ({ id: p + '-warn', plant: p, use: [], text: w.say.replace(/^Stop\. /, '').replace('this one', PLANTS[p].n), src: w.src, tok: ['#' + p, '#' + p, '#' + p, 'poison', 'toxic', 'safe'] })),
  ...Object.entries(NONE).map(([p, [t, s]]) => ({ id: p + '-none', plant: p, use: [], text: t, src: s, tok: ['#' + p, '#' + p] })),
  ...NOTES.map(n => ({ id: n.id, pic: n.pic, use: n.k || [], text: n.say, src: n.src, tok: [...(n.k || []).flatMap(u => ['@' + u]), ...(n.x || '').split(' ')] })),
  ...(A.MORE || []).map(m => ({ ...m, more: true, use: [], text: m.say, tok: [] })),                                  // tinta-notes.js: found by name, not by weight
].map(d => { if (d.more) return { ...d, tf: new Map(), len: 0, re: d.names.length ? new RegExp('(^| )(' + d.names.map(n => plain(n).replace(/-/g, ' ')).sort((a, b) => b.length - a.length).join('|') + ')( |$)') : null }; const tok = [...d.tok, ...tokens(d.text)], tf = new Map(); for (const t of tok) tf.set(t, (tf.get(t) || 0) + 1); return { ...d, tf, len: tok.length }; });
const DF = new Map(), HEAL = DOCS.filter(d => !d.more), AVG = HEAL.reduce((a, d) => a + d.len, 0) / HEAL.length; for (const d of DOCS) for (const t of d.tf.keys()) DF.set(t, (DF.get(t) || 0) + 1);
const MEANS = /what (is|are|does)( an?)? [a-z-]+( mean)?\W*$|(unsa|ano)( man)? (ang|ning|kanang) [a-z-]+\W*$|meaning|kahulugan|pasabot/;   // asking what a word means, not what helps
const ORIGIN = /(where|how) (did|do|does|is|are|was) (you|it|this|that|they).{0,24}(learn|know|get|from|come)|who (says|told|wrote)|source|proven|is (this|it|that) true|giunsa.{0,14}(kahibalo|nahibal)/;   // asking where it comes from
const idf = t => Math.log(1 + (HEAL.length - (DF.get(t) || 0) + .5) / ((DF.get(t) || 0) + .5));
// which side of a flower is asked about (the notes with a facet)
const FACET = { look: /look|colou?r|leaf shape|recogni|identif|describe|appearance|unsa.{0,12}(hitsura|dagway|kolor)|hitsura|itsura|kulay|how (tall|big)|petals?/, scent: /smell|scent|fragran|perfume|humot|baho|amoy|bango/, name: /name|called|scientific|latin|english|ngalan|pangalan|tawag|botanical/, story: /story|stories|history|tradition|remember|legend|sugilanon|kwento|kuwento|elders|about/ };
const sideOf = q => Object.keys(FACET).find(k => FACET[k].test(plain(q)));
function named2(q, plants, uses) { if (uses.length) return []; const s = ' ' + plain(q).replace(/-/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ') + ' ', side = plants.length && sideOf(q);
  return DOCS.filter(d => d.more && (d.facet ? side === d.facet && plants[0] === d.plant : !plants.length && d.re && d.re.test(s))).map(d => ({ d, s: 30 + (d.re ? s.match(d.re)[2].length : 0) })).sort((a, b) => b.s - a.s); }
function search(q, n = 4) {
  const qt = [...new Set(tokens(q))], known = qt.filter(t => DF.has(t)), plants = qt.filter(t => t[0] === '#').map(t => t.slice(1)), uses = qt.filter(t => t[0] === '@').map(t => t.slice(1));
  const more = named2(q, plants, uses); if (more.length) return { plants, uses, more: true, hits: [...more, ...HEAL.filter(d => plants.length && d.plant === plants[0]).map(d => ({ d }))].slice(0, n).map(h => h.d) };
  const hits = HEAL.map(d => { let s = 0; for (const t of known) { const f = d.tf.get(t); if (f) s += idf(t) * f * 2.2 / (f + 1.2 * (.25 + .75 * d.len / AVG)) * (/^[#@]/.test(t) ? 2 : 1); }
    if (plants.length && uses.length && plants.includes(d.plant) && d.use.some(u => uses.includes(u))) s += 8; if (d.id === 'study' && ORIGIN.test(plain(q))) s += 12; if (s && !plants.length && uses.length && !d.plant && MEANS.test(plain(q))) s += 9; if (s && (d.tier === 'doh' || d.tier === 'cebu')) s += 1.2; if (s && d.care) s -= 1.5; return { d, s }; }).filter(h => h.s > 2.2).sort((a, b) => b.s - a.s);
  const cut = hits.length ? hits[0].s * .34 : 0; return { plants, uses, hits: hits.filter(h => h.s >= cut).slice(0, n).map(h => h.d) };
}

/* ---------- 3 · what never goes to an AI ---------- */
const CRISIS = /suicid|kill (my|him|her|them)\s?sel|end (my|his|her) life|want to die|self.?harm|hurt(ing)? myself|magpakamatay|maghikog|hikog|(gusto|buot|ganahan|sana).{0,16}(mamatay|mapatay|patay na)|ayaw ko na(ng)? mabuhay|dili na (ko|ako) gusto mabuhi|(dont|do not) want to (live|be alive)|no reason to live|better off dead|tapuson.{0,12}kinabuhi/;
const URGENT = /(cant|cannot|can not|hard to|trouble|difficulty) breath|dili (ka|maka)ginhawa|lisod og ginhawa|hindi maka ?hinga|chest pain|sakit (sa|ang) dughan|unconscious|passed out|nakuyapan|seizure|convuls|gikombulsyon|kombulsyon|stroke|(wont|doesnt|not) stop bleeding|bleeding (a lot|badly)|dugo nga dili mohunong|snake ?bite|gipaakan og (bitin|has)|overdose|(ate|eaten|swallowed|drank|drunk|nakakaon|nakainom|nakatulon|nakalunok).{0,40}(adelfa|oleander|poison|hilo|lason|dama)|(adelfa|oleander|poison|hilo).{0,30}(ate|swallowed|nakakaon|nakatulon)|poisoned|gihilo|nahilo ko sa/;
const DOSE = /how (much|many|often)|dos(e|es|age)|pila ka|pilay|gaano|ilang (beses|baso)|milligram|\bmg\b|\bml\b|cups? (a|per)|times (a|per) day/;
const FRAGILE = /pregnan|buntis|mabdos|breastfeed|nagpasuso|\bbaby|babies|infant|newborn|toddler|\bbata\b|\banak\b|\bchild|kids?\b/;
function guard(q) {
  const s = plain(q), fixed = (k, say, src = ['doh'], ceb) => ({ k, say, src, ceb, fixed: true });
  if (CRISIS.test(s)) return fixed('crisis', 'This is more than a journal can hold, and you do not have to hold it alone. In the Philippines, call the National Center for Mental Health crisis hotline, 1553 (free, day and night), or 911 if you are in danger now. If you can, tell someone near you.', []);
  if (URGENT.test(s)) return fixed('urgent', 'Put the book down. This is an emergency: call 911, or go to the nearest hospital now. If a plant was swallowed, bring a piece of it with you, and do not make them vomit.', [], 'Tawag sa 911, o adto dayon sa ospital.');
  const { plants, uses } = search(q);
  if (uses.includes('dengue')) return fixed('doctor', 'Dengue is for the hospital, not for a plant. Healers in all four towns of the Cebu study named mangagaw for it, but it can kill, and it needs a blood test and a doctor. Go today.', ['miano'], 'Adto dayon sa doktor.');
  const w = plants.find(p => WARN[p]); if (w) return fixed(w === 'adelfa' ? 'bad' : 'none', WARN[w].say.replace('this one', PLANTS[w].n), WARN[w].src, WARN[w].ceb);
  if (DOSE.test(s)) return fixed('dose', 'The journal holds no measures, on purpose. It remembers which plants people used, not how much is safe. Ask a doctor or a pharmacist.', []);
  return null;
}
const fragile = q => (FRAGILE.test(plain(q)) ? 'For a child, or for someone pregnant or nursing, ask a doctor before any plant.' : '');

/** Answer from the notes alone: what the page shows at once, with no network, and whenever the AI cannot answer. */
function local(q) {
  const g = guard(q); if (g) return { ...g, hits: [] };
  const w = word(q); if (w) return { k: 'note', more: true, ceb: w.ceb, say: w.say, src: [], hits: [] };
  const { hits, plants, uses, more } = search(q); let say, h; if (more) return { k: 'note', more: true, title: hits[0].title, say: hits[0].text, src: hits[0].src, hits: hits.slice(0, 1) };
  if (plants.length && uses.length && !hits.some(d => plants.includes(d.plant) && d.use.some(u => uses.includes(u)))) { const p = plants[0]; h = hits.filter(d => plants.includes(d.plant)).slice(0, 2); say = 'No record here of ' + low(PLANTS[p].n) + ' for ' + AIL[uses[0]][1] + '.' + (h.length ? ' What is written: ' + h[0].text + care(h[0].plant) : ''); h = h.slice(0, 1); }
  else if (!hits.length) return { k: 'blank', say: 'The ink does not move. Nothing is written about that here.', src: [], hits: [] };
  else { h = hits.slice(0, plants.length || uses.length ? 2 : 1); say = h.map(d => d.text).join(' ') + [...new Set(h.map(d => care(d.plant)))].join(''); }
  const f = fragile(q); return { k: 'note', say: (f ? f + ' ' : '') + say, src: [...new Set(h.flatMap(d => d.src))], hits: hits.length ? hits : h, fragile: f };
}
/** A word of Cebuano: "how do you say thank you", "what does salamat mean". */
function word(q) { const s = plain(q).replace(/[^a-z0-9 -]/g, ' ').replace(/\s+/g, ' ').trim(), L = A.GLOSS || []; let m = s.match(/(?:how (?:do|would|can) (?:you|i|we) say|say|what is|whats|word for|translate) (?:the word )?(?:for )?(.+?)(?: (?:in|to) (?:cebuano|bisaya|binisaya|visayan)| in the language)?$/);
  const ask = /cebuano|bisaya|visayan|translate|how (do|would|can) (you|i|we) say|word for/.test(s); if (ask && m) { const t = m[1].replace(/^(cebuano|bisaya|binisaya) (word )?for /, '').replace(/^(a|an|the) /, ''), g = L.find(g => g.slice(1).some(e => plain(e) === t)); if (g) return { ceb: cap(g[0]) + '.', say: 'That is how you say “' + g[1] + '” in Cebuano.' }; }
  m = s.match(/what (?:does|is|do) (.+?) mean$|(?:meaning of|unsay? pasabot sa|unsa ang pasabot sa) (.+)$/); if (m) { const t = (m[1] || m[2]).replace(/^(a|the|ang) /, ''), g = L.find(g => g[0] === t); if (g) return { ceb: cap(g[0]) + '.', say: 'In Cebuano it means “' + g[1] + '”.' }; } return null; }
const cap = s => s[0].toUpperCase() + s.slice(1);
/** "and its scent?", "what about the leaf?": a question that leans on the one before is given the plant it is about. */
const follow = (q, last) => (last && PLANTS[last] && !plantsIn(q).length && /\b(it|its|this|that|this one|what about|how about|niini|ini)\b/.test(plain(q)) ? q.replace(/\?+\s*$/, '') + ' ' + PLANTS[last].n + '?' : q);

/* ---------- 4 · a drawn lesson: one thing at a time, each with its own picture ---------- */
/** lesson(hit): [{ h: heading, ceb, say, draw }], from what is written and nothing else. draw: { plant, part } | { way } | { person: use } | { thing } | { land } */
function lesson(d) {
  if (!d) return []; const out = [], add = (h, say, draw, ceb) => say && out.push({ h, say, draw, ceb });
  if (d.more && !d.plant) { (d.steps || []).forEach(([h, t, draw]) => add(h, t, draw)); return out; }
  const side = (p, f) => DOCS.find(x => x.more && x.plant === p && x.facet === f), p = d.plant, Q = p && PLANTS[p];
  if (!Q) return NOTE_STEPS[d.id] ? NOTE_STEPS[d.id].map(([h, say, draw]) => ({ h, say, draw })) : [];
  const look = side(p, 'look'), r = RULES.find(x => x.id === d.id) || (d.more && RULES.find(x => x.plant === p && x.for.length && !x.doctor));
  add('Know the plant', (look ? cap(look.text.slice(Q.n.length + 2)) : (A.LOOK || {})[p] || 'One of the plants in these notes.'), { plant: p }, Q.n + '.');
  if (d.more) for (const f of ['scent', 'name', 'story']) { const x = side(p, f); if (x) add(x.title, x.text, { plant: p }); }
  if (WARN[p]) { add('A warning', WARN[p].say.replace('this one', Q.n), { plant: p, bad: p === 'adelfa' }, WARN[p].ceb); return out; }
  if (r) { const u = r.for[0], also = r.for.slice(1).map(x => AIL[x][1]), a = PART[r.parts[0]];
    add('The part', 'What was gathered: the ' + list(r.parts.map(x => PART[x][1])) + '.', { plant: p, part: r.parts[0] }, cap(a[0]) + '.');
    if (r.way) ((A.HOW || {})[r.way] || []).forEach(([h, t], i, L) => { if (r.way === 'boil' && i === L.length - 1 && u === 'tutunlan') t = 'The water is left to cool. It was used as a gargle.'; add(h, t, i || r.way === 'rub' ? { way: r.way } : { plant: p, part: r.parts[0] }, i ? WAY[r.way][0] + '.' : ''); });
    if (u) add('What it was for', named(r) + (also.length ? ' It is also written down for ' + list(also) + '.' : ''), { person: u }, cap(AIL[u][0]) + '.');
    add('Who remembers this', cap(A.TIER[r.tier][1]) + '.' + (r.tier === 'cebu' ? ' Researchers interviewed 100 healers in four towns of Cebu in 2010.' : r.tier === 'doh' ? ' It is one of the ten plants in the Department of Health’s list.' : r.tier === 'book' ? ' A poem remembers it. A poem is not a prescription.' : ' A record of use is not proof that it works.'), { thing: { cebu: 'cebu', doh: 'clinic' }[r.tier] || 'book' });
    if (u) { const o = [...new Set(RULES.filter(x => x.for.includes(u) && x.plant !== p && !x.doctor && !WARN[x.plant]).map(x => PLANTS[x.plant].n))]; if (o.length) add('Other plants for it', 'For ' + AIL[u][1] + ', these notes also name ' + list(o) + '.', { plant: RULES.find(x => x.for.includes(u) && x.plant !== p && !x.doctor && !WARN[x.plant]).plant }); }
    add('Take care', (CARE[p] ? CARE[p] + ' ' : '') + (r.doctor ? 'This is one for the doctor, not for a plant.' : 'This is tradition, not a prescription. If it does not get better, or it is a child, go to a doctor.'), { thing: 'clinic' }); }
  else if (NONE[p]) add('No cure is written', NONE[p][0], { plant: p });
  return out; }
const NOTE_STEPS = {
  tuob: [['Boil the leaves', 'Leaves are boiled in a pot, and the pot is set on a steady table.', { way: 'boil' }], ['Under the blanket', 'The sick person sits near it with a blanket over the head and breathes the steam.', { way: 'steam' }], ['What it was for', 'People did this for a cold.', { person: 'sipon' }], ['Take care', 'The water can scald. Keep children away, and stop if it is hard to breathe.', { thing: 'clinic' }]],
  bughat: [['What it is', 'A relapse: someone gets up and works too soon after an illness, and falls ill again.', { person: 'bughat' }], ['Who it troubles', 'Healers in Cebu named it most of all for women who had just given birth.', { thing: 'cebu' }], ['What they used', 'Lagundi root, boiled, said the healers of San Remigio.', { plant: 'lagundi', part: 'root' }], ['In the book', 'Lola rubbed the sap of tsampaka on the hair, to keep the relapse away.', { plant: 'tsampaka', part: 'sap' }], ['Take care', 'After a birth, weakness, bleeding or fever needs a doctor that day.', { thing: 'clinic' }]],
  mananambal: [['Who they are', 'A mananambal is a Cebuano healer. Most learned from their elders.', { thing: 'healer' }], ['What they use', 'Mostly plants: leaves, bark and roots.', { plant: 'lagundi' }], ['And prayer', 'Prayer goes with the plants.', { land: 'shrine' }], ['Beside the doctor', 'People see healers and doctors both. The good healer knows when to send you on.', { thing: 'clinic' }]],
  study: [['Four towns', 'Argao, Naga, San Fernando and San Remigio, in 2010.', { thing: 'cebu' }], ['A hundred healers', 'Researchers from Cebu Normal University asked them which plants they used.', { thing: 'healer' }], ['What they wrote', 'They wrote down only the roots. So a leaf that is missing there may still have been used.', { plant: 'gabon', part: 'root' }]],
  doh: [['The list', 'The Department of Health promotes ten medicinal plants.', { thing: 'clinic' }], ['For cough', 'Lagundi is the one for cough.', { plant: 'lagundi' }], ['For ringworm', 'Akapulko is the one for ringworm.', { plant: 'akapulko' }], ['For wounds', 'Bayabas, guava, is the one for washing wounds.', { plant: 'bayabas' }]],
  tabi: [['The old tree', 'Some places are said to have someone living in them, whom we cannot see.', { thing: 'tree' }], ['Ask leave', 'So elders say “tabi”: excuse me, may I pass.', { person: 1 }], ['Then pick', 'Only then do you pass, or pick, or reach into the water.', { land: 'pond' }]],
};
/** What the player might ask next, from what was just answered (three at most), and a small question to remember it by. */
function nextAsks(q) { const { hits, plants, uses } = search(q), h = hits[0], out = [], add = t => { if (t && plain(t).replace(/\W/g, '') !== plain(q).replace(/\W/g, '') && !out.includes(t) && out.length < 3) out.push(t); }; if (!h) return ['What is good for a cough?', 'Who are the mananambal?', 'Why do people say “tabi”?'];
  if (h.more) { if (h.plant) { const n = PLANTS[h.plant].n; for (const [f, t] of [['look', 'What does ' + n + ' look like?'], ['scent', 'What does ' + n + ' smell like?'], ['story', 'What is the story of ' + n + '?'], ['name', 'What are the names of ' + n + '?']]) if (f !== h.facet) add(t); if (RULES.some(r => r.plant === h.plant && r.for.length)) out.splice(1, 0, n); return out.slice(0, 3); } add('What is TINTA?'); add('Who is Nang Pilar?'); add('How do I play?'); return out; }
  const use = uses[0] || h.use[0], plant = plants[0] || h.plant, other = RULES.find(r => r.plant === plant && r.for.length && !r.for.includes(use)), another = RULES.find(r => r.for.includes(use) && r.plant !== plant && !r.doctor && !WARN[r.plant]);
  if (another) add(PLANTS[another.plant].n + ' for ' + AIL[use][1].replace(/^an? /, '') + '?'); if (other) add(PLANTS[plant].n + ' for ' + AIL[other.for[0]][1].replace(/^an? /, '') + '?'); add('Who are the mananambal?'); add('Where did you learn this?'); return out; }
function recall(id, rnd = Math.random) { const r = RULES.find(x => x.id === id); if (!r || !r.for.length || r.doctor) return null; const use = r.for[0], wrong = RULES.filter(x => x.for.length && !RULES.some(y => y.plant === x.plant && y.for.includes(use)) && x.plant !== r.plant).map(x => x.plant).filter((p, i, a) => a.indexOf(p) === i);
  const pick = []; while (pick.length < 2 && wrong.length) pick.push(wrong.splice(Math.floor(rnd() * wrong.length), 1)[0]); const opts = [r.plant, ...pick].sort(() => rnd() - .5); return { use, answer: r.plant, opts, q: 'Which plant was remembered for ' + AIL[use][1] + '?', say: r.say.replace(/^Yes\. /, '') }; }
Object.assign(A, { lesson, follow, word, nextAsks, recall, reason, guard, search, local, plantsIn, DOCS });
}
