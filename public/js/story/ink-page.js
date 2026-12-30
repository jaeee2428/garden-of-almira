/* =====================================================================
   story/ink-page.js - the journal's living ink page (tab "TINTA": Traceable Inference for Traditional-knowledge Answering, the name in the paper): G.inkPage.render(left, right, ctx), .leave(), .waiting(st)
   Say "Tabi" and ink creeps over the empty page. Two things to do there, both optional (nothing in the chapters waits for them):
     a patient a day   a map of the garden: choose the plant, the part, the way; the rules in story/apothecary.js decide, and show how
     ask the journal   any question: it answers from its notes, drawn as three small sketches (the plant and its part, how it was
                       prepared, where it hurts) while the words write themselves; an AI may word the answer from those same notes
                       (/api/ask). Then it offers what to ask next, and now and then asks YOU, which is how things are remembered
                       (retrieval practice: Roediger & Karpicke 2006).
   Progress: st.ink = { <patient>: 1 }, st.inkSeen = [ids of the notes read].
   ===================================================================== */
(() => {
const A = G.APO, $el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const cap = s => s[0].toUpperCase() + s.slice(1);
let pen = null, ro = null, ask = 0;
const caseFor = ch => A.CASES[Math.min(ch, A.CASES.length - 1)], done = st => st.ink || {};

function render(L, R, ctx) {
  leave(); const { st, save } = ctx; let C = caseFor(st.ch), sel = {};
  L.innerHTML = `<div class="ink"><p class="hd">TINTA · the living ink</p><h4></h4><p class="patient"><span class="c"></span><span class="e"></span></p>
    <div class="act" aria-live="polite"><p class="lead"></p><p class="said"></p><div class="row"></div><details hidden><summary>How does it know?</summary><ul class="why"></ul><p class="src"></p></details></div>
    <form><div class="days"></div><div class="line"><input type="text" maxlength="160" autocomplete="off" enterkeyhint="send" aria-label="Ask the journal about a plant or a complaint" placeholder="Ask TINTA: what is good for a cough?"><button type="submit">Ask</button></div>
    <p class="fine">Answers can use AI and can be wrong. Tradition, not medical advice.</p></form></div>`;
  R.innerHTML = '<div class="inkmap"><canvas aria-hidden="true"></canvas><div class="spots"></div><span class="stamp" hidden>Helped</span></div>';
  const q = s => L.querySelector(s), title = q('h4'), lead = q('.lead'), said = q('.said'), row = q('.row'), why = q('details'), spots = R.querySelector('.spots'), stamp = R.querySelector('.stamp'), cv = R.querySelector('canvas'), P = pen = G.ink.pen(cv);
  { let w = 0; ro = new ResizeObserver(() => { if (cv.clientWidth !== w) { w = cv.clientWidth; P.resize(); } }); ro.observe(cv); }
  const write = (e, ceb, en, cls) => { e.className = (e.classList.contains('said') ? 'said ' : 'lead ') + (cls || ''); e.textContent = ''; let i = 0; for (const [t, k] of [[ceb, 'c'], [en, 'e']]) { if (!t) continue; const s = $el('span', k); for (const w of t.split(' ')) { const x = $el('i', null, w); x.style.animationDelay = Math.min(i++ * 60, 3200) + 'ms'; s.append(x, ' '); } e.append(s); } };
  const btn = (host, a, b, fn, cls) => { const x = $el('button', cls, a); x.type = 'button'; if (b) x.append($el('small', null, b)); x.onclick = () => fn(x); host.append(x); return x; };
  const clear = () => { ask++; row.textContent = ''; said.textContent = ''; said.className = 'said'; why.hidden = true; why.open = false; spots.textContent = ''; stamp.hidden = true; };
  const spot = (a, b, [x, y], fn, cls = '') => { const s = btn(spots, a, b, fn, 'spot ' + cls); s.style.left = x + '%'; s.style.top = y + '%'; return s; };
  const caption = (t, x, y, late) => { const s = $el('span', 'cap', t); s.style.left = x + '%'; s.style.top = y + '%'; s.style.animationDelay = late + 'ms'; spots.append(s); };
  const sources = (ids, steps) => { const ul = q('.why'), src = q('.src'); ul.textContent = ''; src.textContent = ''; (steps || []).forEach(([k, t]) => ul.append($el('li', k, t))); ids.forEach(id => { const s = A.SRC[id]; if (!s) return; const p = $el('span', 'one'); if (s.url) { const l = $el('a', null, s.t); l.href = s.url; l.target = '_blank'; l.rel = 'noopener'; p.append(l); } else p.textContent = s.t; src.append(p); }); why.hidden = !ids.length && !(steps || []).length; };
  const map = () => btn(row, 'Back to the map', '', () => { patient(); garden(); });

  /* ---------- a patient ---------- */
  function patient() { const n = A.AIL[C.id === 'hilanat' ? 'hilanat' : C.use]; title.textContent = cap(n[1]); title.append($el('small', null, n[0])); q('.patient').hidden = false; q('.patient .c').textContent = C.ceb; q('.patient .e').textContent = C.en;
    const D = q('.days'); D.textContent = ''; A.CASES.slice(0, st.ch + 1).forEach((c, i) => { const b = btn(D, String(i + 1), '', () => { C = c; patient(); garden(); }, (c === C ? 'now ' : '') + (done(st)[c.id] ? 'ok' : '')); b.setAttribute('aria-label', 'Patient ' + (i + 1) + ': ' + A.AIL[c.use][1] + (done(st)[c.id] ? ', helped' : '')); }); D.hidden = st.ch < 1; }
  const doctor = () => btn(row, 'Take them to a doctor', '', () => { clear(); if (C.doctor) { win(); P.thing('clinic').then(() => P.colour()); write(said, 'Husto. Mao kini ang dalan.', 'Right. High fever for days, pain behind the eyes, spots on the skin: these are signs of dengue. The healers of Cebu have a plant for it, and they too know when the hospital must take over.', 'ok'); sources(['miano'], [['ok', 'High fever, four days'], ['ok', 'Pain behind the eyes, spots on the skin'], ['ok', 'Signs like these are read before any plant.']]); map(); } else { write(said, 'Dili gyud na sayop.', 'That is never wrong. But for this one, the healers also wrote something down.'); map(); } }, 'doc');
  function win() { stamp.hidden = false; if (!done(st)[C.id]) { st.ink = { ...done(st), [C.id]: 1 }; save(); } patient(); }

  function closed() { title.textContent = 'An empty page'; q('.patient').hidden = true; form.hidden = true; write(lead, 'Pananghid una, sama sa duol sa karaang kahoy.', 'Ask leave first, the way you would near an old tree.'); btn(spots, 'Tabi', 'press to ask leave', () => { st.inkOpen = 1; save(); form.hidden = false; patient(); garden(); }, 'tabi'); }
  function garden() { sel = {}; clear(); write(lead, '', done(st)[C.id] ? 'This one is helped already. You can still look around.' : 'Which plant would the healer look for?');
    doctor(); const list = Object.entries(C.plants).map(([k, s]) => [k, ...A.SPOTS[s], !!A.PLANTS[k].herb || ctx.known(k)]), me = ask;
    P.map(list.map(([k, x, y, on]) => [on ? k : null, x, y])).then(() => { if (me !== ask) return; for (const [k, x, y, on] of list) spot(on ? A.PLANTS[k].n : '?', '', [x, y], () => (on ? plant(k) : write(lead, '', 'You have not met this one yet. Finish its page in Lola’s book and its name will come up here.')), on ? '' : 'dim'); }); }
  function plant(k) { sel = { k }; clear(); write(lead, '', A.PLANTS[k].n + '. Which part would you gather?'); map(); const me = ask;
    P.plant(k).then(() => { if (me !== ask) return; for (const [p, xy] of Object.entries(A.PLANTS[k].parts)) spot(cap(A.PART[p][1]), A.PART[p][0], xy, b => { sel.p = p; spots.querySelectorAll('.spot').forEach(e => e.classList.toggle('on', e === b)); ways(); }); }); }
  function ways() { row.textContent = ''; said.textContent = ''; why.hidden = true; write(lead, '', 'The ' + A.PART[sel.p][1] + '. How would you prepare it?'); for (const [k, [a, b]] of Object.entries(A.WAY)) btn(row, b, a.toLowerCase(), () => answer(k)); map(); }
  function answer(w) { const { k, p } = sel, r = A.reason(k, p, w, C.use, { doctor: C.doctor }); clear(); write(lead, '', A.PLANTS[k].n + ', ' + A.PART[p][1] + '. ' + A.WAY[w][1] + '.'); const me = ask;
    P.answer(k, w).then(() => { if (me !== ask) return; write(said, r.ceb, r.say, r.k === 'ok' ? 'ok' : r.k === 'bad' || r.k === 'doctor' ? 'bad' : ''); sources(r.src, r.why); if (r.tier) q('.src').prepend($el('span', 'tier', cap(A.TIER[r.tier][1])));
      if (r.k === 'ok') { P.colour(); win(); seen(r.rule.id); } if (r.k === 'bad') P.blots(); if (r.k === 'none') P.fade(.3);
      if (r.k === 'doctor') doctor(); if (r.k === 'near') btn(row, 'Try again', '', () => plant(k)); map(); }); }

  /* ---------- ask the journal ---------- */
  const form = q('form'), input = q('input'), seen = id => { const s = st.inkSeen = st.inkSeen || []; if (!s.includes(id)) { s.push(id); save(); } };
  input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') input.blur(); }); input.addEventListener('keyup', e => e.stopPropagation());   // typing a J must not close the journal
  // the answer, drawn: the plant with its part ringed, how it was prepared, and where it hurts; or a book, a tree, the island, a clinic
  function sketch(r, d) { const me = ask, late = (p, f) => p.then(() => { if (me === ask) f(); });
    if (r.k === 'bad') return late(P.plant('adelfa'), () => P.blots()); if (['urgent', 'doctor', 'dose'].includes(r.k)) return late(P.thing('clinic'), () => P.colour()); if (r.k === 'crisis') return P.thing('together'); if (r.k === 'none') return late(P.plant('dama'), () => P.colour()); if (!d) return P.fade(0);
    if (d.plant && P.has(d.plant)) { const Q = A.PLANTS[d.plant], use = d.asked || d.use[0]; if (!d.part || !use) return late(P.plant(d.plant), () => { P.colour(); caption(Q.n, 50, 97, 0); });
      P.strip({ plant: d.plant, part: d.part, xy: (Q.parts || {})[d.part], way: d.way, use }); caption(Q.n + ', ' + A.PART[d.part][1], 23, 53, 900); if (d.way) caption(A.WAY[d.way][1].toLowerCase(), 77, 53, 2000); caption(A.AIL[use][1], 73, 82, 3000); const now = ask; return setTimeout(() => now === ask && P.colour(), still ? 0 : 3900); }
    if (d.id === 'tuob') return P.answer('lagundi', 'steam'); if (d.id === 'bughat') return P.strip({ plant: 'tsampaka', part: 'sap', xy: A.PLANTS.tsampaka.parts.sap, way: 'rub', use: 'bughat' }); return P.thing(d.pic || 'book'); }
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  async function question(text) { clear(); const me = ask, mine = A.local(text), found = A.search(text), d = mine.hits[0] && { ...mine.hits[0], asked: found.uses.find(u => mine.hits[0].use.includes(u)) }; q('.patient').hidden = true; title.textContent = '“' + text + '”'; write(lead, '', '');
    sketch(mine, d); const show = r => { if (me !== ask) return; write(said, r.ceb, r.say, ['bad', 'urgent', 'doctor'].includes(r.k) ? 'bad' : ''); sources(r.src || [], r.ai ? [['ok', 'Found in the journal’s notes, and put into words by an AI (SEA-LION).']] : r.k === 'blank' || r.fixed ? [] : [['ok', 'Straight from the journal’s notes.']]);
      if (!mine.fixed) { if (d) seen(d.id); const S = (st.inkSeen || []).filter(i => A.recall(i)); st.inkAsked = (st.inkAsked || 0) + 1; save(); if (st.inkAsked % 3 === 0 && S.length > 1) btn(row, 'Test me', 'do I remember?', () => test(S[Math.floor(Math.random() * S.length)])); A.nextAsks(text).slice(0, 2).forEach(t => btn(row, t, '', () => question(t), 'ask')); } map(); };
    if (mine.fixed || mine.k === 'blank') return show(mine);
    write(said, '', 'The ink is gathering…', 'wait'); show(await fromServer(text) || mine); }
  form.onsubmit = e => { e.preventDefault(); const text = input.value.trim(); if (text.length < 2) return; input.value = ''; input.blur(); question(text); };
  // it asks you: three plants, one was remembered for this
  function test(id) { const T = A.recall(id); if (!T) return; clear(); title.textContent = 'Do you remember?'; write(lead, '', T.q); P.fade(0); T.opts.forEach(k => btn(row, A.PLANTS[k].n, '', () => { const ok = k === T.answer, r = A.RULES.find(x => x.id === id); clear(); write(lead, '', T.q); write(said, ok ? 'Husto!' : 'Dili pa.', (ok ? '' : 'It was ' + A.PLANTS[T.answer].n + '. ') + T.say, ok ? 'ok' : ''); sketch({ k: 'note' }, { plant: T.answer, part: r.parts[0], way: r.way, use: r.for, id }); sources(r.src, []); map(); })); map(); }
  if (st.inkOpen) { patient(); garden(); } else closed();
}
async function fromServer(q) { try { const c = new AbortController(), t = setTimeout(() => c.abort(), 14000), r = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q }), signal: c.signal }); clearTimeout(t); if (!r.ok) return null; const j = await r.json(); return j && j.ai && j.say ? j : null; } catch (e) { return null; } }
function leave() { ask++; if (pen) pen.stop(); if (ro) ro.disconnect(); pen = ro = null; }
G.inkPage = { render, leave, waiting: st => st.met && !done(st)[caseFor(st.ch).id] };
})();
