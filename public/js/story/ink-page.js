/* =====================================================================
   story/ink-page.js - the journal's living ink page (tab "TINTA": Traceable Inference for Traditional-knowledge Answering, the name in the paper): G.inkPage.render(left, right, ctx), .leave(), .waiting(st)
   The journal opens here. Say "Tabi" and ink creeps over the empty page:
     the living map    the garden as it is now (story/ink-map.js): everyone's footsteps, today's work, and "Lead me there"
     a patient a day   each one helped wakes a new ink on the map (G.inkMap.POWERS): footsteps, clues, flowers, stories, scent, water,
                       colour. No chapter is locked by it, but the map does much more once it is done. A map of the garden: choose the plant, the part, the way; the rules in story/apothecary.js decide, and show how
     ask the journal   any question: it answers from its notes, drawn as three small sketches (the plant and its part, how it was
                       prepared, where it hurts) while the words write themselves; an AI may word the answer from those same notes
                       (/api/ask). Then it offers what to ask next, and now and then asks YOU, which is how things are remembered
                       (retrieval practice: Roediger & Karpicke 2006). "Show me, step by step" draws the whole answer one picture at a
                       time (G.APO.lesson). "Where is ...?" and "What do I do now?" are answered from the garden itself.
   Progress: st.ink = { <patient>: 1 }, st.inkSeen = [ids of the notes read].
   ===================================================================== */
(() => {
const A = G.APO, $el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const cap = s => s[0].toUpperCase() + s.slice(1);
const M = G.inkMap, SAY = ch => [['What is TINTA?', 'What does Sampaguita look like?'], ['What do I do now?', 'What is good for a boil?'], ['Where is Nang Iday?', 'What is the story of Ilang-ilang?'], ['Who are the mananambal?', 'What is tuob?'], ['What does Dama de noche smell like?', 'What is good for a sore throat?'], ['When is it dengue?', 'What is the story of Bogambilya?'], ['What is good for a wound?', 'Who is Erlinda Alburo?']][Math.min(ch, 6)];
let pen = null, ro = null, ask = 0, live = null, last = null;
const caseFor = ch => A.CASES[Math.min(ch, A.CASES.length - 1)], done = st => st.ink || {};

function render(L, R, ctx) {
  leave(); const { st, save } = ctx; let C = caseFor(st.ch), sel = {};
  L.innerHTML = `<div class="ink"><p class="hd">TINTA · the living ink</p><h4></h4><p class="patient"><span class="c"></span><span class="e"></span></p>
    <div class="act" aria-live="polite"><p class="lead"></p><p class="said"></p><div class="row"></div><details hidden><summary>How does it know?</summary><ul class="why"></ul><p class="src"></p></details></div>
    <form><div class="days"></div><div class="line"><input type="text" maxlength="160" autocomplete="off" enterkeyhint="send" aria-label="Ask the journal about a plant or a complaint" placeholder="Ask TINTA: what is good for a cough?"><button type="submit">Ask</button></div>
    <p class="fine">Answers can use AI and can be wrong. Tradition, not medical advice.</p></form></div>`;
  R.innerHTML = '<div class="inkmap"><canvas class="pen" aria-hidden="true"></canvas><canvas class="feet" aria-hidden="true"></canvas><div class="spots"></div><span class="stamp" hidden>Helped</span></div>';
  const q = s => L.querySelector(s), title = q('h4'), lead = q('.lead'), said = q('.said'), row = q('.row'), why = q('details'), spots = R.querySelector('.spots'), stamp = R.querySelector('.stamp'), cv = R.querySelector('.pen'), feet = R.querySelector('.feet'), P = pen = G.ink.pen(cv);
  { let w = 0; ro = new ResizeObserver(() => { if (cv.clientWidth !== w) { w = cv.clientWidth; P.resize(); } }); ro.observe(cv); }
  const write = (e, ceb, en, cls) => { e.className = (e.classList.contains('said') ? 'said ' : 'lead ') + (cls || ''); e.textContent = ''; let i = 0; for (const [t, k] of [[ceb, 'c'], [en, 'e']]) { if (!t) continue; const s = $el('span', k); for (const w of t.split(' ')) { const x = $el('i', null, w); x.style.animationDelay = Math.min(i++ * 60, 3200) + 'ms'; s.append(x, ' '); } e.append(s); } };
  const btn = (host, a, b, fn, cls) => { const x = $el('button', cls, a); x.type = 'button'; if (b) x.append($el('small', null, b)); x.onclick = () => fn(x); host.append(x); return x; };
  const clear = () => { ask++; if (live) live.stop(); live = null; feet.style.opacity = 0; row.textContent = ''; said.textContent = ''; said.className = 'said'; why.hidden = true; why.open = false; spots.textContent = ''; stamp.hidden = true; };
  const spot = (a, b, [x, y], fn, cls = '') => { const s = btn(spots, a, b, fn, 'spot ' + cls); s.style.left = x + '%'; s.style.top = y + '%'; return s; };
  const caption = (t, x, y, late) => { const s = $el('span', 'cap', t); s.style.left = x + '%'; s.style.top = y + '%'; s.style.animationDelay = late + 'ms'; spots.append(s); };
  const sources = (ids, steps) => { const ul = q('.why'), src = q('.src'); ul.textContent = ''; src.textContent = ''; (steps || []).forEach(([k, t]) => ul.append($el('li', k, t))); ids.forEach(id => { const s = A.SRC[id]; if (!s) return; const p = $el('span', 'one'); if (s.url) { const l = $el('a', null, s.t); l.href = s.url; l.target = '_blank'; l.rel = 'noopener'; p.append(l); } else p.textContent = s.t; src.append(p); }); why.hidden = !ids.length && !(steps || []).length; };
  const map = () => btn(row, 'Back to the map', '', home), again = () => btn(row, 'Other plants', '', () => { patient(); garden(); });
  const woke = i => !!done(st)[A.CASES[i].id], awake = id => { const i = M.POWERS.findIndex(p => p.id === id); return woke(i); }, inks = () => A.CASES.filter((c, i) => woke(i)).length;

  /* ---------- the living map: what the journal opens on ---------- */
  const at = p => M.xy(p.x, p.z).map(v => Math.max(3, Math.min(97, v / 6)));
  const lead_ = (lbl, get) => btn(row, 'Lead me there', 'follow the golden steps', () => ctx.pin({ lbl, at: get }), 'go');
  function home() {
    clear(); C = caseFor(st.ch); const now = Math.min(st.ch, A.CASES.length - 1), pw = M.POWERS[now], me = ask, pg = ctx.page(); q('.patient').hidden = true; form.hidden = false; title.textContent = ctx.title; title.append($el('small', null, inks() + ' of ' + A.CASES.length + ' inks awake'));
    write(lead, '', ctx.goal()); if (pg) btn(row, 'Today’s page', pg.left ? pg.left + ' to go' : pg.picked ? 'bring it to Lola' : 'filled in: find the flower', ctx.openPage, 'main'); const tg = ctx.target(); if (tg) lead_(tg.lbl, () => (ctx.target() || tg).pos);
    if (!woke(now)) btn(row, 'Help today’s patient', pw.soon, () => { patient(); garden(); }, 'main'); else { write(said, '', pw.say); btn(row, 'The patients', 'look again', () => { patient(); garden(); }); }
    const D = q('.days'); D.hidden = false; D.textContent = ''; SAY(st.ch).forEach(t => btn(D, t, '', () => question(t), 'chip'));
    P.world(M.world()).then(() => { if (me !== ask) return; feet.style.opacity = 1; live = M.live(spots, feet, { shown: id => awake('steps') || id === 'ikaw' || id === 'lola', onTap: person }); marks(); if (awake('colour')) P.colour(); }); }
  function marks() {                                                          // everything on the map that can be touched
    for (const [k, n, x, z] of M.places()) spot(n, '', at({ x, z }).map((v, i) => v + (i ? 4.6 : 0)), () => place(k, n, x, z), 'place');
    if (awake('clues')) for (const c of ctx.clues()) spot('', '', at(c.pos), () => { clear2(); write(said, '', 'A clue for today’s page is here: ' + c.lbl + '.'); lead_(c.lbl, () => c.pos); map(); }, 'ring').setAttribute('aria-label', 'a clue: ' + c.lbl);
    const F = ctx.flowers(); if (awake('flowers')) for (const f of F) spot('?', '', at(f), () => { clear2(); write(said, '', 'A flower you still need grows here. Its page tells you how to know it.'); lead_('a flower', () => f.pos); map(); }, 'q').setAttribute('aria-label', 'a flower you still need');
    if (awake('scent')) for (const f of ctx.scents()) spot('', '', at(f), () => { clear2(); write(said, '', 'The scent here is ' + f.scent + '. Hold O for Lola’s eyes when you are near.'); lead_('the scent', () => f.pos); map(); }, 'scent').setAttribute('aria-label', 'a strong scent');
    if (awake('water')) ctx.water().forEach((f, i) => { const s = spot(String(i + 1), '', at(f), () => { clear2(); write(said, '', f.done ? 'She has had her drink.' : 'Number ' + (i + 1) + ' in the line of water.'); if (!f.done) lead_('water', () => f.pos); map(); }, 'num' + (f.done ? ' ok' : '')); s.setAttribute('aria-label', 'watering, number ' + (i + 1)); });
    for (const f of ctx.solved()) spot('', '', at(f), () => question(A.PLANTS[f.id].n), 'bloom').setAttribute('aria-label', A.PLANTS[f.id].n);
    if (awake('offers')) for (const id of ctx.offers()) { const b = [...spots.querySelectorAll('.who')].find(e => e.textContent === ({ iday: 'Nang Iday', bebe: 'Bebe', pilar: 'Nang Pilar' })[id]); if (b) b.classList.add('star'); } }
  const clear2 = () => { row.textContent = ''; said.textContent = ''; said.className = 'said'; why.hidden = true; };      // a word about a mark: the map stays, and goes on moving
  function person(id, name) { clear2(); const n = A.local({ sunoy: 'rooster' }[id] || name), w = ctx.offers().includes(id); write(said, '', id === 'ikaw' ? 'This is you, here, now.' : (n.k === 'note' && n.more ? n.say : name + ' is in the garden today.') + (w && awake('offers') ? ' There is something to tell you.' : '')); if (id !== 'ikaw') lead_(name, () => { const p = M.people().find(x => x.id === id); if (!p) return G.avatar; const [x, z] = p.at(); return { x, z }; }); map(); }
  function place(k, n, x, z) { clear2(); const o = { house: 'The house where Lola was born. Your room is upstairs, past the balcony.', arch: 'The high gate. The village road begins behind it.', shed: 'Nang Pilar’s shed, where the healer keeps her plants.', pond: 'Linaw, the still pond. Water lilies grow here. Say tabi before you reach in.' }[k]; write(said, '', o || A.local({ kubo: 'bahay kubo', shrine: 'krus', well: 'atabay' }[k]).say); lead_(n, () => ({ x, z })); map(); }

  /* ---------- a patient ---------- */
  function patient() { form.hidden = false; const n = A.AIL[C.id === 'hilanat' ? 'hilanat' : C.use]; title.textContent = cap(n[1]); title.append($el('small', null, n[0])); q('.patient').hidden = false; q('.patient .c').textContent = C.ceb; q('.patient .e').textContent = C.en;
    const D = q('.days'); D.textContent = ''; A.CASES.slice(0, st.ch + 1).forEach((c, i) => { const b = btn(D, String(i + 1), '', () => { C = c; patient(); garden(); }, (c === C ? 'now ' : '') + (done(st)[c.id] ? 'ok' : '')); b.setAttribute('aria-label', 'Patient ' + (i + 1) + ': ' + A.AIL[c.use][1] + (done(st)[c.id] ? ', helped' : '')); }); D.hidden = st.ch < 1; }
  const doctor = () => btn(row, 'Take them to a doctor', '', () => { clear(); if (C.doctor) { win(); P.thing('clinic').then(() => P.colour()); write(said, 'Husto. Mao kini ang dalan.', 'Right. High fever for days, pain behind the eyes, spots on the skin: these are signs of dengue. The healers of Cebu have a plant for it, and they too know when the hospital must take over.', 'ok'); sources(['miano'], [['ok', 'High fever, four days'], ['ok', 'Pain behind the eyes, spots on the skin'], ['ok', 'Signs like these are read before any plant.']]); map(); } else { write(said, 'Dili gyud na sayop.', 'That is never wrong. But for this one, the healers also wrote something down.'); map(); } }, 'doc');
  function win() { stamp.hidden = false; const i = A.CASES.indexOf(C), fresh = !done(st)[C.id]; if (fresh) { st.ink = { ...done(st), [C.id]: 1 }; save(); } patient();
    if (fresh) { const p = M.POWERS[i], n = $el('p', 'woke'); n.append($el('b', null, 'A new ink is awake: ' + p.n + '. '), p.say); said.after(n); const o = new MutationObserver(() => { n.remove(); o.disconnect(); }); setTimeout(() => o.observe(said, { childList: true }), 400); } }

  function closed() { title.textContent = 'An empty page'; q('.patient').hidden = true; form.hidden = true; write(lead, 'Pananghid una, sama sa duol sa karaang kahoy.', 'Ask leave first, the way you would near an old tree.'); btn(spots, 'Tabi', 'press to ask leave', () => { st.inkOpen = 1; save(); home(); }, 'tabi'); }
  function garden() { sel = {}; clear(); write(lead, '', done(st)[C.id] ? 'This one is helped already. You can still look around.' : 'Which plant would the healer look for?');
    doctor(); map(); const list = Object.entries(C.plants).map(([k, s]) => [k, ...A.SPOTS[s], !!A.PLANTS[k].herb || ctx.known(k)]), me = ask;
    P.map(list.map(([k, x, y, on]) => [on ? k : null, x, y])).then(() => { if (me !== ask) return; for (const [k, x, y, on] of list) spot(on ? A.PLANTS[k].n : '?', '', [x, y], () => (on ? plant(k) : write(lead, '', 'You have not met this one yet. Finish its page in Lola’s book and its name will come up here.')), on ? '' : 'dim'); }); }
  function plant(k) { sel = { k }; clear(); write(lead, '', A.PLANTS[k].n + '. Which part would you gather?'); again(); const me = ask;
    P.plant(k).then(() => { if (me !== ask) return; for (const [p, xy] of Object.entries(A.PLANTS[k].parts)) spot(cap(A.PART[p][1]), A.PART[p][0], xy, b => { sel.p = p; spots.querySelectorAll('.spot').forEach(e => e.classList.toggle('on', e === b)); ways(); }); }); }
  function ways() { row.textContent = ''; said.textContent = ''; why.hidden = true; write(lead, '', 'The ' + A.PART[sel.p][1] + '. How would you prepare it?'); for (const [k, [a, b]] of Object.entries(A.WAY)) btn(row, b, a.toLowerCase(), () => answer(k)); again(); }
  function answer(w) { const { k, p } = sel, r = A.reason(k, p, w, C.use, { doctor: C.doctor }); clear(); write(lead, '', A.PLANTS[k].n + ', ' + A.PART[p][1] + '. ' + A.WAY[w][1] + '.'); const me = ask;
    P.answer(k, w).then(() => { if (me !== ask) return; write(said, r.ceb, r.say, r.k === 'ok' ? 'ok' : r.k === 'bad' || r.k === 'doctor' ? 'bad' : ''); sources(r.src, r.why); if (r.tier) q('.src').prepend($el('span', 'tier', cap(A.TIER[r.tier][1])));
      if (r.k === 'ok') { P.colour(); win(); seen(r.rule.id); } if (r.k === 'bad') P.blots(); if (r.k === 'none') P.fade(.3);
      if (r.k === 'doctor') doctor(); if (r.k === 'near') btn(row, 'Try again', '', () => plant(k)); if (r.k === 'ok') steps({ id: r.rule.id, plant: k }); again(); map(); }); }

  /* ---------- ask the journal ---------- */
  const form = q('form'), input = q('input'), seen = id => { const s = st.inkSeen = st.inkSeen || []; if (!s.includes(id)) { s.push(id); save(); } };
  input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') input.blur(); }); input.addEventListener('keyup', e => e.stopPropagation());   // typing a J must not close the journal
  // the answer, drawn: the plant with its part ringed, how it was prepared, and where it hurts; or a book, a tree, the island, a clinic
  function sketch(r, d) { const me = ask, late = (p, f) => p.then(() => { if (me === ask) f(); });
    if (r.k === 'bad') return late(P.plant('adelfa'), () => P.blots()); if (['urgent', 'doctor', 'dose'].includes(r.k)) return late(P.thing('clinic'), () => P.colour()); if (r.k === 'crisis') return P.thing('together'); if (r.k === 'none') return late(P.plant('dama'), () => P.colour()); if (!d) return P.fade(0);
    if (d.plant && P.has(d.plant)) { const Q = A.PLANTS[d.plant], use = d.asked || d.use[0]; if (!d.part || !use) return late(P.plant(d.plant), () => { P.colour(); caption(Q.n, 50, 97, 0); });
      P.strip({ plant: d.plant, part: d.part, xy: (Q.parts || {})[d.part], way: d.way, use }); caption(Q.n + ', ' + A.PART[d.part][1], 23, 53, 900); if (d.way) caption(A.WAY[d.way][1].toLowerCase(), 77, 53, 2000); caption(A.AIL[use][1], 73, 82, 3000); const now = ask; return setTimeout(() => now === ask && P.colour(), still ? 0 : 3900); }
    if (d.more) return d.land ? P.land(d.land) : d.who || (d.steps && d.steps[0][2].person) ? P.person() : P.thing(d.thing || 'book');
    if (d.id === 'tuob') return P.answer('lagundi', 'steam'); if (d.id === 'bughat') return P.strip({ plant: 'tsampaka', part: 'sap', xy: A.PLANTS.tsampaka.parts.sap, way: 'rub', use: 'bughat' }); return P.thing(d.pic || 'book'); }
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* one thing at a time, each with its own picture (A.lesson) */
  const steps = d => { const L = A.lesson(d); if (L.length > 1) btn(row, 'Show me, step by step', L.length + ' drawings', () => lesson(L, 0), 'main'); };
  function lesson(L, i) { clear(); const s = L[i], w = s.draw, me = ask; q('.patient').hidden = true; title.textContent = s.h; title.append($el('small', null, (i + 1) + ' of ' + L.length)); write(lead, '', ''); write(said, s.ceb, s.say, w.bad ? 'bad' : '');
    if (i < L.length - 1) btn(row, 'Next', L[i + 1].h.toLowerCase(), () => lesson(L, i + 1), 'main next'); if (i) btn(row, 'Before', '', () => lesson(L, i - 1)); map();
    const p = w.plant && !P.has(w.plant) ? P.thing('book') : w.plant ? P.part(w.plant, w.part && (A.PLANTS[w.plant].parts || {})[w.part]) : w.way ? P.way(w.way) : w.person ? P.person(w.person === 1 ? undefined : w.person) : w.land ? P.land(w.land) : P.thing(w.thing);
    p.then(() => { if (me !== ask) return; if (w.bad) P.blots(); else P.colour(); }); if (w.plant && w.part) caption(A.PART[w.part][1], 84, 5, 900); }
  /* what only the garden itself knows: where someone is, and what to do now */
  function here(text) { const s = ' ' + text.toLowerCase().replace(/[^a-z0-9ñ -]/g, ' ').replace(/\s+/g, ' ') + ' '; if (/what (do|should|can) i do( now| next| today)?|what now|what is next|unsa(on)? (na|akong buhaton)|where (do|should) i go/.test(s)) { const tg = ctx.target(); return { say: ctx.goal() + '.', lbl: tg && tg.lbl, get: tg && (() => (ctx.target() || tg).pos) }; }
    if (!/ (where|asa|nasaan|find) /.test(s)) return null; const p = M.people().find(x => s.includes(' ' + x.name.toLowerCase() + ' ') || (x.id === 'lola' && / lola /.test(s)) || (x.id === 'iday' && / iday /.test(s)) || (x.id === 'pilar' && / pilar /.test(s)) || (x.id === 'iro' && / dog /.test(s)) || (x.id === 'baka' && / cow /.test(s)) || (x.id === 'kabayo' && / horse /.test(s)) || (x.id === 'sunoy' && / rooster /.test(s)));
    if (p) return { say: p.name + ' is here, where the ring is.', lbl: p.name, get: () => { const n = M.people().find(x => x.id === p.id); const [x, z] = (n || p).at(); return { x, z }; } };
    const l = M.places().find(([k, n]) => [n.toLowerCase(), k, ...({ house: ['balay', 'home'], shrine: ['cross', 'altar'], arch: ['gate'], well: ['tubod'], shed: ['healer'], kubo: ['hut'], pond: ['lilies'] })[k] || []].some(w => s.includes(' ' + w + ' '))); if (l) return { say: l[1] + ' is here, where the ring is.', lbl: l[1], get: () => ({ x: l[2], z: l[3] }) };
    const f = A.plantsIn(text)[0]; if (!f) return null; if (!ctx.known(f)) return A.PLANTS[f].herb ? { say: A.PLANTS[f].n + ' hangs in Nang Pilar’s shed, past the pond.', lbl: 'Tambalan', get: () => G.L.tambalan } : { say: 'You have not named that one yet, so the ink keeps quiet about where it grows. Finish its page first.' };
    const t = ctx.nearest(f); return t ? { say: 'The nearest ' + A.PLANTS[f].n + ' grows here, where the ring is.', lbl: A.PLANTS[f].n, get: () => t } : null; }
  function show_(text, h) { clear(); q('.patient').hidden = true; title.textContent = '“' + text + '”'; write(lead, '', ''); write(said, '', h.say); const me = ask; if (h.get) lead_(h.lbl, h.get); map();
    P.world(M.world()).then(() => { if (me !== ask) return; feet.style.opacity = 1; live = M.live(spots, feet, { shown: id => awake('steps') || id === 'ikaw' || id === 'lola' || h.lbl === M.people().find(p => p.id === id)?.name, onTap: person }); if (h.get) spot('', '', at(h.get()), () => { }, 'ring').setAttribute('aria-label', h.lbl); }); }
  async function question(asked) { const text = A.follow(asked, last), h = !A.guard(asked) && !A.guard(text) && here(text); if (h) return show_(asked, h); clear(); const me = ask, mine = A.local(text), found = A.search(text), d = mine.hits[0] && { ...mine.hits[0], asked: found.uses.find(u => mine.hits[0].use.includes(u)) }; q('.patient').hidden = true; title.textContent = '“' + asked + '”'; write(lead, '', ''); if (d && d.plant) last = d.plant; else if (found.plants[0]) last = found.plants[0];
    sketch(mine, d); const show = r => { if (me !== ask) return; write(said, r.ceb, r.say, ['bad', 'urgent', 'doctor'].includes(r.k) ? 'bad' : ''); sources(r.src || [], r.ai ? [['ok', 'Found in the journal’s notes, and put into words by an AI (SEA-LION).']] : r.k === 'blank' || r.fixed ? [] : [['ok', 'Straight from the journal’s notes.']]);
      if (!mine.fixed) { if (d) { if (!d.more) seen(d.id); steps(d); } const S = (st.inkSeen || []).filter(i => A.recall(i)); st.inkAsked = (st.inkAsked || 0) + 1; save(); if (st.inkAsked % 3 === 0 && S.length > 1) btn(row, 'Test me', 'do I remember?', () => test(S[Math.floor(Math.random() * S.length)])); A.nextAsks(text).slice(0, 3).forEach(t => btn(row, t, '', () => question(t), 'ask')); } map(); };
    if (mine.fixed || mine.more || mine.k === 'blank') return show(mine);
    write(said, '', 'The ink is gathering…', 'wait'); show(await fromServer(text) || mine); }
  form.onsubmit = e => { e.preventDefault(); const text = input.value.trim(); if (text.length < 2) return; input.value = ''; input.blur(); question(text); };
  // it asks you: three plants, one was remembered for this
  function test(id) { const T = A.recall(id); if (!T) return; clear(); title.textContent = 'Do you remember?'; write(lead, '', T.q); P.fade(0); T.opts.forEach(k => btn(row, A.PLANTS[k].n, '', () => { const ok = k === T.answer, r = A.RULES.find(x => x.id === id); clear(); write(lead, '', T.q); write(said, ok ? 'Husto!' : 'Dili pa.', (ok ? '' : 'It was ' + A.PLANTS[T.answer].n + '. ') + T.say, ok ? 'ok' : ''); sketch({ k: 'note' }, { plant: T.answer, part: r.parts[0], way: r.way, use: r.for, id }); sources(r.src, []); map(); })); map(); }
  if (st.inkOpen) home(); else closed();
}
async function fromServer(q) { try { const c = new AbortController(), t = setTimeout(() => c.abort(), 14000), r = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q }), signal: c.signal }); clearTimeout(t); if (!r.ok) return null; const j = await r.json(); return j && j.ai && j.say ? j : null; } catch (e) { return null; } }
function leave() { ask++; if (live) live.stop(); live = null; if (pen) pen.stop(); if (ro) ro.disconnect(); pen = ro = null; }
G.inkPage = { render, leave, waiting: st => st.met && !done(st)[caseFor(st.ch).id] };
})();
