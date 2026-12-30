/* =====================================================================
   story/story.js - the story prototype director (on by default; ?story=0 turns the story off)
   Chapters (one day each) > pages (one flower each) > the loop:
     Lola reads her page -> collect clues (walk near the plant / landmarks) -> fill the blanks (J) ->
     find + pick the flower -> bring it to Lola (she takes it, you tell her 3 true details) -> her poem + the card -> next page
   Plus: subtitles, chapter cards with a sweeping time of day, side tales (overheard), the brownout (lamparilla), Mata ni Lola (hold O).
   Staging (story/cine.js): shots on Lola while she speaks, a push-in when you pick a flower, each day begins at the house.
   Characters: Lola (story/lola.js) hands over her book, reaches for the flower and smells it; Ikaw (story/ikaw-story.js) carries
   the bayong, the journal and the flower, reads, looks at Lola, examines plants.
   Keys: Enter talk to Lola · I pick / take (nearest thing in reach) · J journal · hold O Mata ni Lola · N next line · ` skip this page
   Dev: &chapter=1..6 start chapter · &fresh=1 reset progress · &storyshot=journal|tell|card|mata|sub|poem
   ===================================================================== */
(() => {
const { V3, scene, canvas } = G, S = G.STORY, params = G.params, P = G.player, cine = G.cine, IK = G.ikaw, HS = G.house;
const $ = id => document.getElementById(id), el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
document.body.classList.add('story');
if (G.seats) for (let i = G.seats.length - 1; i >= 0; i--) if (G.seats[i].kind === 'hammock') G.seats.splice(i, 1);   // in the story the duyan is for looking at: L near it does nothing (it is still there, still solid)

/* ---------- progress ---------- */
const KEY = 'almira.story';
let st = (() => { if (params.has('fresh')) return null; try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } })();
if (!st || params.has('chapter')) st = { ch: Math.max(0, Math.min(S.chapters.length - 1, (parseInt(params.get('chapter') || '1') - 1))), pg: 0, solved: [], words: {}, found: {}, tales: [], met: false, fill: {}, picked: {}, lamp: false, briefed: {} };
if (params.has('chapter') && st.ch > 0) { st.met = true; for (let i = 0; i < st.ch; i++) st.solved.push(...S.chapters[i].pages); }
st.briefed = st.briefed || {}; if (params.has('chapter')) S.chapters.slice(0, st.ch).forEach(c => { st.briefed[c.id] = true; });
if (st.met && (st.ch === 0 || st.pg > 0)) st.briefed[S.chapters[st.ch].id] = true;     // older saves, or a day already under way
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
const chapter = () => S.chapters[st.ch], pageId = () => st.extra || (chapter() && chapter().pages[st.pg]);   // st.extra: a side page somebody offered, done before the day goes on
// side pages offered so far and not yet written (a flower offered in an earlier part can still be taken later)
const sideOffers = by => S.chapters.slice(0, st.ch + 1).flatMap(c => c.side || []).filter(o => o.by === by && !st.solved.includes(o.id) && o.id !== st.extra);
const EN = w => S.EN[w] || w;                                      // the English of a word the player picks (story-words.js)
const TOTAL = () => G.FLOWER_ORDER.length;
const info = id => G.INFO[id];

// pages without written content get a placeholder built from the flower card
function page(id) {
  if (S.pages[id]) return S.pages[id];
  const I = info(id); return S.pages[id] = { placeholder: true, note: ['(placeholder) ' + I.look, ''], tigmo: null, blanks: [['Ngalan', I.ceb]],
    clues: [{ kind: 'sense', ceb: 'Mao kaha ni?', en: I.look.split(';')[0] + '.' }], traits: null };
}
const words = id => (st.words[id] = st.words[id] || []);
function seedWords(id) {                                      // chapter flower names are known; the rest must be found
  const w = words(id); if (w.length) return; const ch = S.chapters.find(c => c.pages.includes(id) || (c.side || []).some(o => o.id === id)) || chapter();
  [...ch.pages, ...(ch.side || []).map(o => o.id)].forEach(p => w.push(info(p).ceb)); if (ch.pages.length < 3) ['Gumamela', 'Santan'].forEach(n => w.includes(n) || w.push(n));
  const pg = page(id); pg.blanks.slice(1).forEach(([k]) => (k === 'Gamit' ? S.decoys.Gamit : k === 'Asa' ? (S.decoys.Asa || S.decoys.Kanus) : S.decoys.Kanus).forEach(d => w.includes(d) || w.push(d)));
}
const addWord = (id, w) => { const a = words(id); if (w && !a.includes(w)) { a.push(w); toast('New words · <b>' + esc(EN(w)) + '</b>'); save(); } };
const filled = id => page(id).blanks.every(([k, a]) => (st.fill[id] || {})[k] === a);
const brownoutNow = () => !!(chapter() && chapter().brownout);

/* ---------- UI ---------- */
const ui = el('div', null); ui.id = 'story'; document.body.appendChild(ui);
ui.innerHTML = `
<div id="st-bars"><i></i><i></i></div>
<div id="st-hud"><div id="st-chap"></div><div id="st-goal"></div><div id="st-steps"></div></div>
<div id="st-toast"></div>
<div id="st-way"><span class="arr"><svg viewBox="0 0 24 24" width="28" height="28"><path d="M4 12h13M12 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="lbl"></span><span class="dist"></span></div>
<div id="st-prompt"><b></b> <span></span></div>
<div id="st-sub"><div class="who"></div><div class="ceb"></div><div class="en"></div><div class="opts"></div></div>
<div id="st-black"></div>
<div id="st-card"><div class="n"></div><div class="t"></div><div class="l"></div><div class="e"></div><div class="f"></div></div>
<div id="st-brown"></div><div id="st-scent"></div>
<div id="st-journal"><div class="book"><div class="pg left"></div><div class="pg right"></div></div><div class="tabs"></div><button class="x">Close</button></div>
<div id="st-tell"><div class="box"><div class="paper"><canvas aria-hidden="true"></canvas></div><div class="talk"><div class="who">Lola Almira</div><div class="ceb"></div><div class="en"></div><div class="chips"></div><p class="mine" aria-live="polite"></p><div class="bar"><span class="cnt"></span><button class="go">Tell Lola</button></div></div></div></div>
<div id="st-poem"><aside class="done"></aside><div class="sheet"><h3></h3><div class="sci"></div><div class="verse"></div><div class="by"></div><p class="kp"></p><button class="ok">Next</button><details><summary>About this flower</summary><p class="tr"></p><p class="cr"></p></details></div></div>
<div id="st-garland"><div class="box"><div class="who">Lola Almira</div><div class="ceb"></div><div class="en"></div><div class="string"></div><div class="chips"></div><div class="bar"><span class="cnt"></span><button class="undo">Undo</button></div></div></div>
<div id="st-book"><div class="leaf"><span class="num"></span><img alt=""><h4></h4><p class="c"></p><p class="e"></p></div></div>
<div id="st-end"><div class="sheet"><h3></h3><p class="c"></p><p class="e"></p><div class="day"></div><p class="note"></p><div class="btns"><button class="walk">Keep walking</button><button class="again">Start again</button></div></div></div>
<div id="st-keys"><b>Enter</b> talk · <b>I</b> pick · <b>J</b> journal · <b>O</b> Lola’s eyes · <b>N</b> next</div>`;
const goalEl = $('st-goal'), goal = { set innerHTML(v) { goalEl.innerHTML = G.sayTouch ? G.sayTouch(v) : v; }, get innerHTML() { return goalEl.innerHTML; } };   // on a phone the line talks about thumbs, not keys
const sub = $('st-sub'), card = $('st-card'), jr = $('st-journal'), tell = $('st-tell'), poem = $('st-poem'), steps = $('st-steps'), way = $('st-way'), prompt = $('st-prompt');

let tt = 0; function toast(h) { const t = $('st-toast'); t.innerHTML = G.sayTouch ? G.sayTouch(h) : h; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200); }

/* subtitles: a queue of [who, ceb, en]; auto-advance, N or click to skip. Who speaks drives the faces (G.lolaTalk / G.ikawTalk) */
const q = []; let cur = null, subT = 0;
function say(lines, cb) { lines.forEach(l => q.push(l)); if (cb) q.push(cb); if (!cur) next(); }
let lastWho = null, beatT = 0;
function next() {
  clearTimeout(beatT);                                                                            // skipping during a breath must not bring the skipped line back
  while (q.length && typeof q[0] === 'function') q.shift()();
  cur = q.shift() || null; G.lolaTalk = false; G.ikawTalk = false; G.talkName = null;
  if (!cur) { sub.classList.remove('on'); lastWho = null; return; }
  if (cur[0] && lastWho && cur[0] !== lastWho) { const line = cur; cur = null; sub.classList.remove('on'); clearTimeout(beatT); beatT = setTimeout(() => { cur = line; showLine(); }, 520); return; }   // a breath when the other one answers
  showLine();
}
function showLine() {
  if (!cur) return; lastWho = cur[0] || lastWho;
  const [who, ceb, en, opts] = cur; G.lolaTalk = who === 'Lola Almira'; G.ikawTalk = who === 'Ikaw'; G.talkName = who;
  // the talk beat: who speaks, when the line began, a seed for the rhythm and a gesture picked for this line (the characters act it out)
  const seed = [...ceb].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7); G.talkLine = { who, t0: G.clock, seed, gesture: /[?]/.test(ceb) ? 0 : seed % 4, len: ceb.length, text: ceb };
  sub.querySelector('.who').textContent = who; sub.querySelector('.ceb').innerHTML = ceb.split(' ').map((w, i) => `<span style="animation-delay:${(i * .11).toFixed(2)}s">${esc(w)}</span>`).join(' '); sub.querySelector('.en').textContent = en || '';
  const o = sub.querySelector('.opts'); o.innerHTML = ''; if (opts) opts.forEach(([label, fn]) => { const b = el('button', null, esc(label)); b.onclick = e => { e.stopPropagation(); fn(); next(); }; o.appendChild(b); });
  sub.classList.add('on'); subT = opts ? 1e9 : 2.2 + (ceb.length + (en || '').length * .4) * .045;
}
sub.onclick = () => next();
// a scene: lines spoken by someone other than Ikaw are always on screen: the camera frames the first speaker, input waits until it ends
const PPL = G.people, headOf = who => who === 'Lola Almira' ? (G.lola.head.computeWorldMatrix(true), G.lola.head.getAbsolutePosition().add(new V3(0, .08, 0))) : who === 'Nang Iday' ? PPL.iday.headPos() : who === 'Nang Pilar' && PPL.pilar ? PPL.pilar.headPos() : who === 'Bebe' ? PPL.bebe.headPos() : who === 'Radyo' ? G.houseLocalToWorld(3.1, 3.85, -4.9) : null;
function act(lines, cb) { const sp = lines.find(l => Array.isArray(l) && l[0] && l[0] !== 'Ikaw' && headOf(l[0])), h = sp && headOf(sp[0]); const shot = h && !cine.busy() && P.mode === 'walk';
  if (shot) cine.personShot(h, { hold: Infinity }); say(lines, () => { if (shot) cine.release(); if (cb) cb(); }); }
G.systems.add('storySub', (t, dt) => { if (cur && (subT -= dt) <= 0) next(); }, { order: 92 });

function chapterCard(ch, cb) {                                // the title card over a day that passes: the light sweeps to the chapter's hour
  card.querySelector('.n').textContent = ch.id === 'prologue' ? 'Prologue' : ch.id === 'fiesta' ? 'Fiesta' : 'Chapter ' + ch.id; { const t = card.querySelector('.t'); t.textContent = ch.title; if (ch.ten && ch.ten !== ch.title) { const s2 = document.createElement('small'); s2.className = 'te'; s2.textContent = ch.ten; t.appendChild(s2); } } /* the title, and its English under it */ card.querySelector('.l').textContent = '“' + ch.line[0] + '”'; card.querySelector('.e').textContent = ch.line[1];
  card.querySelector('.f').textContent = ch.fresh || ''; card.classList.add('on'); G.autoTime = false;
  if (params.get('storyshot') === 'card') { G.hud.setTime(ch.u); return; }
  if (Math.abs(G.timeU - ch.u) < .02) G.hud.setTime(ch.u); else cine.timeTo(ch.u, 5.2);
  document.body.classList.toggle('brownout', !!ch.brownout); HS.brownout(!!ch.brownout);
  setTimeout(() => { card.classList.remove('on'); cb && cb(); }, 5600);
}

/* ---------- the goal line, the four steps, the waypoint ---------- */
const STEPS = [['Timailhan', 'clues'], ['Pahina', 'fill the page'], ['Bulak', 'find + pick'], ['Lola', 'bring it to her']];
function stepIndex(id) { if (!id) return -1; if (st.picked[id]) return 3; if (filled(id)) return 2; const pg = page(id), f = st.found[id] || []; return f.length >= pg.clues.filter(c => c.kind !== 'lola').length ? 1 : 0; }
function refreshGoal() {
  const id = pageId(), n = st.solved.length + 1, chId = chapter().id, C = chapter();
  $('st-chap').innerHTML = '<b>' + esc(C.title) + (C.ten && C.ten !== C.title ? ' <small>' + esc(C.ten) + '</small>' : '') + '</b>';
  steps.innerHTML = ''; const si = st.met && id ? stepIndex(id) : -1;
  if (si >= 0) STEPS.forEach(([, e], i) => { const d = el('span', i < si ? 'done' : i === si ? 'now' : '', ''); d.title = e; steps.appendChild(d); });
  if (!st.met) { goal.innerHTML = 'Go to Lola, on the bamboo bench'; return; }
  if (brownoutNow() && !st.lamp) { goal.innerHTML = 'The lights are out. Take the lamp from the balcony'; return; }
  if (chId === 'fiesta') { goal.innerHTML = st.done ? 'The garden is yours now' : st.garland ? 'Read Lola the book' : 'Go to Lola and thread her a garland'; return; }
  if (!briefed()) { steps.innerHTML = ''; goal.innerHTML = 'Go to Lola. She will tell you about today'; return; }
  if (!id) { goal.innerHTML = '<b>' + esc(chapter().title) + '</b>' + (chapter().ten ? ' <small>' + esc(chapter().ten) + '</small>' : ''); return; }
  const pg = page(id), pk = st.picked[id], tinta = G.inkPage.waiting(st);
  const step = pk ? 'Bring it to Lola' : filled(id) ? 'Find the flower and pick it (hold O for Lola’s eyes: she finds it by its scent)' : si === 1 ? 'Open the journal (J) and fill in the page' : 'Follow the marker to the clues';
  goal.innerHTML = step + ' <span class="opt">' + n + ' / ' + TOTAL() + '</span>';
  if (tinta) goal.innerHTML += '<br><span class="opt">TINTA (J) · a patient is waiting</span>';
  if (waterOn()) goal.innerHTML += '<br><span class="opt">Water ' + '●'.repeat(st.can ?? CAN) + '○'.repeat(CAN - (st.can ?? CAN)) + ' · ' + (st.watered || []).length + ' / ' + chapter().water.length + ' plants</span>';
  { const ot = taleOpen(); if (ot) goal.innerHTML += '<br><span class="opt">Optional · ' + ({ iday: 'Nang Iday has a story to tell', radyo: 'the radio on the balcony is on', bebe: 'Bebe wants a story', pilar: 'Nang Pilar has a story to tell' })[OPT_BY[ot]] + '</span>'; }
  { const so = ['bebe', 'iday', 'pilar'].filter(b => sideOffers(b).length); if (so.length && !st.extra && briefed()) goal.innerHTML += '<br><span class="opt">Optional · ' + so.map(b => ({ bebe: 'Bebe', iday: 'Nang Iday', pilar: 'Nang Pilar' })[b]).join(', ') + ' has a flower for your book</span>'; }
}
const where = { well: G.L.well, kubo: G.L.kubo, shrine: G.L.shrine, arch: { x: G.L.arch.x, z: 0 }, house: G.L.house, tambalan: G.L.tambalan };
const NAMES = { well: 'atabay', kubo: 'kubo', shrine: 'krus', arch: 'ganghaan', house: 'balay', tambalan: 'Nang Pilar' };
function wayTarget() { const tg = wayTarget0(); return G.interior && G.interior.route ? G.interior.route(tg) : tg; }
// every place a hero flower grows: the bed plants, plus the ones built as scenery (the pond lilies, the ilang-ilang trees, the orchids on the trunks,
// the kadena on the pergola) which only exist as G.hot spots. reach = how far that spot spreads (a whole pond), added to every "near" test.
const _spots = {};
function spotsOf(id) {
  if (_spots[id]) return _spots[id];
  const out = G.plants.filter(p => p.sp === id);
  for (const h of G.hot) if (h.kind === 'plant' && h.sp === id && h.pos) out.push({ sp: id, x: h.pos.x, z: h.pos.z, y: h.pos.y - h.r * .5, H: Math.max(.6, h.r * .9), reach: Math.min(h.r, 3.2), hot: h });
  return _spots[id] = out;
}
/* ---------- the watering round (chapter V, Alburo's frame story): the rigadera from the old well along the line of flowers to the gate,
   the bombil last "not only because she is last in the line but also because she can stay a whole week without drinking".
   The can holds water for three; it is filled at the atabay. Until the round is done, the bombil's page waits. chapter.water = the line. ---------- */
const CAN = 3;
const waterOn = () => { const C = chapter(); return !!(C && C.water && st.met && briefed() && (st.watered || []).length < C.water.length); };
const waterNext = () => chapter().water[(st.watered || []).length];
function nearestSpot(id, max) { let best = null, bd = max; for (const p of spotsOf(id)) { const d = Math.hypot(p.x - G.avatar.x, p.z - G.avatar.z) - (p.reach || 0); if (d < bd) { bd = d; best = p; } } return best; }
const WATER_SAY = {
  3: ['Lola Almira', 'Ang mga higala sa atabay, nakainom na. Paminaw: daw nagpasalamat sila.', 'The friends by the well have had their drink. Listen: as if they are saying thank you.'],
  6: ['Lola Almira', 'Ang mga kahoy, gamay ra ang ilang gusto. Lawom ang ilang gamot.', 'The trees want only a little. Their roots go deep.'],
  9: ['Lola Almira', 'Ang rosal, dili tubig sa gripo, ha! Tubig sa atabay ra.', 'Not tap water for the rosal, remember! Only water from the well.'],
};
function waterAt(hit) {
  const C = chapter(); st.watered = st.watered || []; if (st.can === undefined) st.can = CAN;
  if (hit.early) { say([['Lola Almira', 'Dili pa, day! Ang bombil ang katapusan. Makasugakod siya og usa ka semana nga walay inom.', 'Not yet, dear! The bougainvillea is last. She can go a whole week without a drink.']]); return; }
  if (hit.sp !== waterNext()) return;                              // a stale prompt (a slow frame, the plant just left): only the next in line takes water
  if (st.can <= 0) { say([['Ikaw', 'Walay tubig. Balik sa atabay.', 'No water left. Back to the well.']]); return; }
  st.can--; st.watered.push(hit.sp); save(); IK.examine(hit.pos); if (G.splash) G.splash(hit.pos.x, hit.pos.y + .3, hit.pos.z, 46);
  const n = st.watered.length; if (WATER_SAY[n]) say([WATER_SAY[n]]);
  if (n >= C.water.length) act([['Lola Almira', 'Ug ang bombil, katapusan. Hinol-hinola ang iyang mala-papel nga gihay, day.', 'And the bougainvillea, last. Rub her papery petals gently, dear.'], ['Ikaw', 'Nahuman ang linya, La. Gikan sa atabay hangtod sa ganghaan.', 'The line is done, La. From the well to the gate.']], refreshGoal);
  else refreshGoal();
}
function refill() { st.can = CAN; save(); const w = G.L.well; if (G.splash) G.splash(w.x, G.hFn(w.x, w.z) + .8, w.z, 30); if (!st.fills) { st.fills = 1; say([['Ikaw', 'Timba, unya punoa ang rigadera. Sama sa gibuhat ni Lola kaniadto.', 'Draw the bucket, fill the can. Just as Lola used to.']]); } refreshGoal(); }

function wayTarget0(plain) { if (pin && !plain) { const e = pin.at(); return { pos: new V3(e.x, G.hFn(e.x, e.z) + 1.7, e.z), lbl: pin.lbl }; }
                                         // where the marker points: Lola, the lamp, the next clue place
  const lp = G.lola.pos(), lola = new V3(lp.x, lp.y + 1.1, lp.z);
  if (!st.met) return { pos: lola, lbl: 'Lola' };
  if (brownoutNow() && !st.lamp) return { pos: HS.lampPos(), lbl: 'lamp' };
  if (chapter().id === 'fiesta' || !briefed()) return { pos: lola, lbl: 'Lola' };
  if (waterOn()) { if ((st.can ?? CAN) <= 0) { const w = G.L.well; return { pos: new V3(w.x, G.hFn(w.x, w.z) + 1.6, w.z), lbl: 'the well' }; }
    const sp = nearestSpot(waterNext(), 1e9); return sp ? { pos: new V3(sp.x, sp.y + sp.H + .4, sp.z), lbl: 'water' } : null; }
  const id = pageId(); if (!id) return null;
  if (st.picked[id]) return { pos: lola, lbl: 'Lola' };
  if (filled(id)) { let fb = null, fd = 1e9; for (const p of spotsOf(id)) { const d = Math.hypot(p.x - G.avatar.x, p.z - G.avatar.z) - (p.reach || 0); if (d < fd) { fd = d; fb = p; } } return fb ? { pos: new V3(fb.x, fb.y + fb.H + .4, fb.z), lbl: 'flower' } : null; }
  const pg = page(id), f = st.found[id] || [], px = G.avatar.x, pz = G.avatar.z; let best = null, bd = 1e9;
  pg.clues.forEach((c, i) => { if (c.kind !== 'place' || f.includes(i) || !where[c.at]) return; if (c.who === 'Nang Iday' || c.who === 'Nang Pilar') { const q2 = c.who === 'Nang Iday' ? PPL.iday : PPL.pilar; if (!q2) return; const d = Math.hypot(q2.x - px, q2.z - pz); if (d < bd) { bd = d; best = { pos: q2.headPos().add(new V3(0, .5, 0)), lbl: c.who }; } return; } const w = where[c.at], d = Math.hypot(w.x - px, w.z - pz); if (d < bd) { bd = d; best = { pos: new V3(w.x, G.hFn(w.x, w.z) + 1.6, w.z), lbl: NAMES[c.at] || c.at }; } });
  return best;
}
G.systems.add('storyWay', () => {
  const tg = (jr.classList.contains('on') || poem.classList.contains('on') || cine.active) ? null : wayTarget();
  if (!tg) { way.classList.remove('on'); return; }
  const s = cine.project(tg.pos), A = G.avatar, d = Math.hypot(tg.pos.x - A.x, tg.pos.z - A.z); if (d < 2.2) { way.classList.remove('on'); return; }
  let x = s.x, y = s.y, off = s.z < 0 || s.z > 1 || x < 0 || x > s.w || y < 0 || y > s.h, ang = 0;
  if (off) { const cx = s.w / 2, cy = s.h / 2; let dx = x - cx, dy = y - cy; if (s.z > 1 || s.z < 0) { dx = -dx; dy = -dy; } const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const X0 = 60, X1 = s.w - 60, Y0 = 210, Y1 = s.h - 170, m = Math.min(dx > 0 ? (X1 - cx) / dx : dx < 0 ? (X0 - cx) / dx : 1e9, dy > 0 ? (Y1 - cy) / dy : dy < 0 ? (Y0 - cy) / dy : 1e9);   // a safe frame: never over the text at the top or the bar at the bottom
    x = cx + dx * m; y = cy + dy * m; ang = Math.atan2(dy, dx); }
  way.style.transform = `translate(${x}px,${y}px)`; way.querySelector('.arr').style.transform = off ? `rotate(${ang}rad)` : 'rotate(90deg)'; way.classList.toggle('off', off);
  way.querySelector('.lbl').textContent = tg.lbl; way.querySelector('.dist').textContent = Math.round(d) + ' m'; way.classList.add('on');
}, { order: 95, every: 2 });

/* ---------- journal (J) ---------- */
let jTab = 'page', pick = null;
function openJournal(on = !jr.classList.contains('on'), tab = 'ink') { if (on && !jr.classList.contains('on')) jTab = tab === 'ink' && !st.met ? 'page' : tab;              // the book opens on TINTA's living map
  jr.classList.toggle('on', on); document.body.classList.toggle('st-jopen', on); IK.reading(on); if (on) { if (document.pointerLockElement) document.exitPointerLock(); renderJournal(); } else G.inkPage.leave(); }
jr.querySelector('.x').onclick = () => openJournal(false);
// what the garden tells TINTA (story/ink-page.js): today's work, and where things stand
const near1 = id => { let b = null, bd = 1e9; for (const p of spotsOf(id)) { const d = Math.hypot(p.x - G.avatar.x, p.z - G.avatar.z); if (d < bd) { bd = d; b = p; } } return b; }, asPos = p => ({ x: p.x, z: p.z, pos: { x: p.x, z: p.z } });
let pin = null;
const inkCtx = () => ({ st, save, known: k => st.solved.includes(k), title: chapter().ten || chapter().title, goal: () => goalText(), target: () => wayTarget0(true),
  page: () => { const id = briefed() && pageId(); if (!id) return null; const F = st.fill[id] || {}; return { left: page(id).blanks.filter(([k, a]) => F[k] !== a).length, picked: !!st.picked[id] }; },
  openPage: () => { jTab = 'page'; renderJournal(); }, pin: p => { pin = p; openJournal(false); G.inkMap.lead({ at: p.at, done: () => { pin = null; toast('Here · ' + esc(p.lbl)); } }); },
  clues: () => { const id = briefed() && pageId(); if (!id) return []; const f = st.found[id] || []; return page(id).clues.flatMap((c, i) => { if (c.kind !== 'place' || f.includes(i)) return []; const w = c.who === 'Nang Iday' ? PPL.iday : c.who === 'Nang Pilar' ? PPL.pilar : where[c.at]; return w ? [{ lbl: ['Nang Iday', 'Nang Pilar'].includes(c.who) ? c.who : NAMES[c.at] || c.at, pos: { x: w.x, z: w.z } }] : []; }); },
  flowers: () => [...chapter().pages, st.extra].filter(id => id && !st.solved.includes(id)).flatMap(id => { const p = near1(id); return p ? [asPos(p)] : []; }),
  scents: () => G.FLOWER_ORDER.filter(id => STRONG.test(info(id).scent || '')).flatMap(id => { const p = near1(id); return p ? [{ ...asPos(p), scent: info(id).scent }] : []; }),
  water: () => (chapter().water || []).flatMap(id => { const p = near1(id); return p ? [{ ...asPos(p), done: (st.watered || []).includes(id) }] : []; }),
  solved: () => st.solved.flatMap(id => { const p = near1(id); return p ? [{ id, ...asPos(p) }] : []; }), nearest: id => { const p = near1(id); return p && { x: p.x, z: p.z }; },
  offers: () => ['iday', 'bebe', 'pilar'].filter(k => (sideOffers(k).length && !st.extra && briefed()) || (taleOpen() && OPT_BY[taleOpen()] === k) || (k === 'pilar' && !st.herbs && briefed())) });
function goalText() { const c = $('st-goal').cloneNode(true); c.querySelectorAll('.opt, br').forEach(e => e.remove()); return c.textContent.trim().replace(/\.$/, '').replace('Open the journal (J) and fill in the page', 'You have the clues. Fill in today’s page'); }
function renderJournal() {
  const L = jr.querySelector('.left'), R = jr.querySelector('.right'), tabs = jr.querySelector('.tabs'), id = pageId();
  tabs.innerHTML = ''; G.inkPage.leave(); jr.classList.toggle('inky', jTab === 'ink');
  [['page', 'Page'], ['all', 'Book'], ['tales', 'Stories'], ['ink', 'TINTA']].forEach(([k, n]) => { const b = el('button', (jTab === k ? 'on' : '') + (k === 'ink' && G.inkPage.waiting(st) ? ' waits' : ''), n); if (k === 'ink') b.title = 'TINTA, the living ink: help a patient, or ask the journal'; b.onclick = () => { jTab = k; renderJournal(); }; tabs.appendChild(b); });
  if (jTab === 'ink' && st.met) { L.scrollTop = R.scrollTop = 0; G.inkPage.render(L, R, inkCtx()); return; }
  if (jTab === 'ink') { L.innerHTML = '<p class="hd">The living ink</p><h4>TINTA</h4><p class="dim">TINTA lives in Lola’s book and answers questions about her plants. Greet Lola first, and she will give the book to you.</p>'; R.innerHTML = ''; return; }
  if (jTab === 'tales') {
    L.innerHTML = '<h4>Stories I heard</h4>' + Object.entries(S.tales).map(([k, t]) => st.tales.includes(k) ? `<p class="tale"><b>${esc(t.title)}</b>${t.ten ? ` <span class="ten">${esc(t.ten)}</span>` : ''}</p>` : '<p class="dim">Not heard yet</p>').join('');
    R.innerHTML = st.tales.length ? st.tales.map(k => `<p class="lolahand">${S.tales[k].lines.map(l => esc(l[1])).join(' ')}</p>`).join('') : '<p class="dim">Walk past people in the garden at the right hour, or sit with them (L).</p>'; return;
  }
  if (jTab === 'all') {
    L.innerHTML = '<h4>Lola’s book</h4><p class="dim">' + st.solved.length + ' of ' + TOTAL() + ' pages</p><div class="dots">' + G.FLOWER_ORDER.map((f, i) => `<span class="${st.solved.includes(f) ? 'ok' : f === id ? 'now' : ''}" title="${st.solved.includes(f) ? esc(info(f).ceb) : '?'}"${st.solved.includes(f) ? ` style="background-image:url(/flowers/${f}/photo.jpg)"` : ''}>${st.solved.includes(f) ? '' : i + 1}</span>`).join('') + '</div>' +
      (st.solved.length ? '<p class="hd">Poems</p>' + st.solved.map(f => { const pm = S.poemFor(f); return `<p class="lolahand"><b>${esc(info(f).ceb)}</b> · ${esc(pm.ceb[0])}</p>`; }).join('') : '');
    R.innerHTML = S.chapters.map((c, i) => `<p class="${i === st.ch ? 'now' : ''}"><b>${esc(c.n)}</b> · ${esc(c.title)}${c.ten && c.ten !== c.title ? ` <span class="ten">(${esc(c.ten)})</span>` : ''}${i <= st.ch ? ` <button class="redo" data-ch="${i}">Restart</button>` : ''}<br><span class="dim">${c.pages.map(p => st.solved.includes(p) ? esc(info(p).ceb) : '???').join(' · ') || '·'}</span></p>`).join('');
    R.querySelectorAll('.redo').forEach(b => b.onclick = () => restartChapter(+b.dataset.ch)); return;
  }
  if (!st.met || !id) { L.innerHTML = '<h4>Lola’s book</h4><p class="dim">Lola has not given you her book yet.</p>'; R.innerHTML = ''; return; }
  // one page: on the left Lola's slip (and her riddle) and what Ikaw found, in Ikaw's hand; on the right the pressed flower and the page to fill
  const pg = page(id), F = st.fill[id] = st.fill[id] || {}, found = st.found[id] || [], ch = S.chapters.find(c => c.pages.includes(id) || (c.side || []).some(o => o.id === id));
  const ICON = { lola: '<svg viewBox="0 0 20 20"><path d="M4 3h9l3 3v11H4z M13 3v3h3 M7 9h6 M7 12h6 M7 15h4"/></svg>', sense: '<svg viewBox="0 0 20 20"><path d="M2 10c3-5 13-5 16 0-3 5-13 5-16 0z"/><circle cx="10" cy="10" r="2.4"/></svg>',
    heard: '<svg viewBox="0 0 20 20"><path d="M6 8a4 4 0 1 1 7 2.6c-1.4 1.2-2 2-2 3.4a2.3 2.3 0 0 1-4.5.4 M9 8.3a1.4 1.4 0 0 1 2.6.2"/></svg>', place: '<svg viewBox="0 0 20 20"><path d="M10 18s-5-5.2-5-9a5 5 0 0 1 10 0c0 3.8-5 9-5 9z"/><circle cx="10" cy="9" r="1.8"/></svg>' };
  const clueLine = c => { const k = c.kind === 'lola' ? 'lola' : c.kind === 'sense' ? 'sense' : c.who && c.who !== 'Ikaw' ? 'heard' : 'place';
    return `<li class="found ${k}"><i class="ic">${ICON[k]}</i><div>${c.kind === 'lola' ? `<span class="c">${esc(c.word)}</span><span class="e">${esc(EN(c.word))}</span>` : `${c.who && c.who !== 'Ikaw' ? `<span class="who">${esc(c.who)}</span> ` : ''}<span class="c">${esc(c.ceb || '')}</span><span class="e">${esc(c.en || '')}</span>`}</div></li>`; };
  L.innerHTML = `<p class="kicker">${ch ? esc(ch.ten || ch.title) : ''}</p><h4>Page ${st.solved.length + 1}</h4>
    <div class="slip"><span class="tape"></span><p class="lolahand">${esc(pg.note[0])}</p><p class="lolahand en">${esc(pg.note[1])}</p><span class="sig">— A.</span></div>
    ${pg.tigmo ? `<div class="riddle"><span class="q">?</span><p class="c">${esc(pg.tigmo[0])}</p><p class="e">${esc(pg.tigmo[1])}</p></div>` : ''}
    <p class="hd">What I found</p>
    ${found.length ? '<ul class="finds">' + found.map(i => clueLine(pg.clues[i])).join('') + '</ul>' : '<p class="ikawhand soft">Nothing yet. Follow the marker in the garden.</p>'}`;
  const solvedNow = filled(id), left = pg.blanks.filter(([k, a]) => F[k] !== a).length, LBL = { Ngalan: 'Name', 'Kanus-a': 'When', Asa: 'Where', Gamit: 'Used for' };
  R.innerHTML = `<div class="frame${st.picked[id] ? ' got' : ''}"><span class="tape"></span>${st.picked[id] ? `<img src="/flowers/${id}/photo.jpg" alt="">` : '<svg viewBox="0 0 60 60"><path d="M30 46c0-10 0-16 0-22 M30 34c-6-2-10-6-10-12 6 0 10 4 10 10 M30 30c5-2 9-6 9-11-6 0-9 4-9 9"/><circle cx="30" cy="16" r="6"/></svg>'}<span class="cap">${st.picked[id] ? esc(info(id).ceb) : 'press it here'}</span></div>
    <p class="hd">Fill in Lola’s page</p>` +
    pg.blanks.map(([k, a]) => `<p class="ln"><span class="lb">${LBL[k] || esc(k)}</span><span class="slot ${F[k] === a ? 'ok' : ''}" data-k="${esc(k)}">${F[k] === a ? esc(EN(a)) + (EN(a) === a ? '' : `<small>${esc(a)}</small>`) : ''}</span></p>`).join('') +
    '<p class="hd">Tap a word, then a line</p><div class="bank">' + words(id).map(w => `<button data-w="${esc(w)}" class="${Object.values(F).includes(w) ? 'used' : ''}">${esc(EN(w))}${EN(w) === w ? '' : `<small>${esc(w)}</small>`}</button>`).join('') + '</div>' +
    `<p class="pencil ${solvedNow ? 'ok' : ''}">${st.picked[id] ? 'Bring it to Lola!' : solvedNow ? 'Done! Now find the flower.' : left + ' to go'}</p>`;
  R.querySelectorAll('.bank button').forEach(b => b.onclick = () => { R.querySelectorAll('.bank button').forEach(x => x.classList.remove('sel')); pick = b.dataset.w; b.classList.add('sel'); });
  R.querySelectorAll('.slot').forEach(sl => sl.onclick = () => {
    if (!pick) return; const k = sl.dataset.k, a = pg.blanks.find(b => b[0] === k)[1];
    if (pick === a) { F[k] = a; pick = null; save(); renderJournal(); refreshGoal(); if (filled(id)) toast('The page is done · <b>find the flower</b>'); }
    else { sl.classList.remove('bad'); void sl.offsetWidth; sl.classList.add('bad'); }
  });
}

/* ---------- tell Lola ---------- */
let chosen = new Set();
function openTell() {
  IK.speakWith('Lola Almira');
  const id = pageId(), pg = page(id); if (!pg.traits) { solvePage(); return; }
  if (document.pointerLockElement) document.exitPointerLock();
  chosen = new Set(); const all = [...pg.traits.yes, ...pg.traits.no].sort((a, b) => (a.length * 7 + a.charCodeAt(0)) % 5 - (b.length * 7 + b.charCodeAt(0)) % 5);
  tell.querySelector('.ceb').textContent = '“Unsa may hitsura niya, day? Isulti kanako.”'; tell.querySelector('.en').textContent = 'What is she like, dear? My eyes are tired. Tell me three true things.';
  // the flower itself is drawn beside the words, so the player can look and choose (Lola cannot see it: that is why she asks)
  const box = tell.querySelector('.chips'); box.innerHTML = ''; all.forEach(w => { const b = el('button', null, esc(EN(w)) + (EN(w) === w ? '' : `<small>${esc(w)}</small>`)); b.dataset.w = w; b.onclick = () => { if (chosen.has(w)) chosen.delete(w); else if (chosen.size < 3) chosen.add(w); tellShow(); }; box.appendChild(b); });
  tellShow(); tell.classList.add('on'); if (tellPen) tellPen.stop(); tellPen = G.ink.pen(tell.querySelector('canvas')); if (tellPen.has(id)) tellPen.plant(id).then(() => tellPen.colour());
  G.lolaTalk = true; setTimeout(() => { G.lolaTalk = false; }, 1600);
}
let tellPen = null;
function tellShow() { tell.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', chosen.has(b.dataset.w))); const left = 3 - chosen.size, w = [...chosen].map(EN);
  tell.querySelector('.cnt').textContent = left ? 'Choose ' + left + ' more' : ''; tell.querySelector('.go').disabled = !!left; tell.querySelector('.mine').textContent = w.length ? '“Lola: ' + w.join(', ') + (left ? '…' : '.') + '”' : ''; }
tell.querySelector('.go').onclick = () => {
  const id = pageId(), pg = page(id); if (chosen.size < 3) return;
  const good = [...chosen].filter(w => pg.traits.yes.includes(w));
  if (good.length >= 3) { tell.classList.remove('on'); if (tellPen) tellPen.stop(); G.lola.smell(2.6); setTimeout(() => G.lola.clap(), 2300); say([['Lola Almira', 'Mao na! Ang ' + info(id).ceb + '.', "That's it! The " + info(id).ceb + '.']], solvePage); return; }
  const miss = pg.traits.yes.find(w => !chosen.has(w)), a = (pg.ask && pg.ask[miss]) || ['Hmm. Tan-awa pag-usab, day.', 'Hmm. Look again, dear.'];
  tell.querySelector('.ceb').textContent = '“' + a[0] + '”'; tell.querySelector('.en').textContent = a[1];
  chosen = new Set(good); tellShow(); tell.querySelector('.cnt').textContent = good.length ? 'Right so far. Choose ' + (3 - good.length) + ' more' : 'Look at the flower again'; G.lolaTalk = true; setTimeout(() => { G.lolaTalk = false; }, 1800);   // what was right stays
};

/* ---------- solving a page: her poem (line by line, Cebuano then English) + the card, then the next page or chapter ---------- */
function solvePage() {
  const id = pageId(), I = info(id), pg = page(id), pm = S.poemFor(id);
  poem.querySelector('h3').textContent = I.ceb; poem.querySelector('.sci').textContent = (I.english || '').split(',')[0];
  // the book's poems: her Cebuano and her English side by side, each whole (they do not match line for line); our short verses: line by line
  const V = poem.querySelector('.verse'); V.classList.toggle('book', !!pm.book);
  V.innerHTML = pm.book ? ['ceb', 'en'].map((k, c) => `<div class="col ${k}">${pm[k].map((l, i) => `<p class="ln" style="animation-delay:${(.6 + c * 1.2 + i * .45).toFixed(2)}s">${esc(l)}</p>`).join('')}</div>`).join('')
    : pm.ceb.map((l, i) => `<p class="ln" style="animation-delay:${.6 + i * 1.1}s"><span class="c">${esc(l)}</span><span class="e">${esc(pm.en[i] || '')}</span></p>`).join('');
  poem.querySelector('.by').textContent = pm.book ? G.BOOK.author : '';                             // whose poem it is; everything else is one tap away
  poem.querySelector('.kp').textContent = pm.book ? '' : I.keep || ''; poem.querySelector('details').open = false; const note = pm.book && G.BOOK.poems[id].note;
  poem.querySelector('.tr').textContent = (I.tradition || I.fact) + (note && note[1] ? ' ' + note[1] : ''); poem.querySelector('.cr').textContent = I.sci + (pm.book ? ' · ' + pm.note[0] : '');
  doneCard(id);
  poem.classList.add('on'); G.lolaTalk = true; G.petalBurst && G.petalBurst(G.lola.pos().add(new V3(0, 1, 0)), 60);
  if (!cine.busy() && P.mode === 'walk') cine.lolaShot({ hold: Infinity });
  poem.querySelector('.ok').onclick = () => {
    poem.classList.remove('on'); G.lolaTalk = false; st.solved.push(id); if (st.extra === id) st.extra = null; else st.pg++; save(); IK.carry(null);
    const after = pg.memory && G.memories ? [() => G.memories.show(pg.memory), ...(pg.after || []), () => G.memories.hide()] : (pg.after || []);                                                              // a breath after the poem, then what Lola adds (the camera stays on her)
    setTimeout(() => say(after, () => advance()), after.length ? 900 : 300);
  };
}
function restartChapter(i) {                                    // start chapter i again: everything from that day on is undone, earlier days stay solved
  const later = S.chapters.slice(i).flatMap(c => c.pages);
  st.ch = i; st.pg = 0; st.lamp = false; st.solved = st.solved.filter(p => !later.includes(p));
  later.forEach(p => { delete st.fill[p]; delete st.picked[p]; delete st.found[p]; delete st.words[p]; });
  S.chapters.slice(i).forEach(c => { delete st.briefed[c.id]; }); const tl = { I: 'hens', II: 'pusong', III: 'ilang', IV: 'alitaptap' };
  st.tales = st.tales.filter(k => !S.chapters.slice(i).some(c => tl[c.id] === k)); if (i === 0) { st.met = false; st.tales = []; }
  delete st.garland; delete st.done; save(); const u = new URL(location.href); u.searchParams.delete('chapter'); u.searchParams.delete('fresh'); location.href = u.toString();
}
// the flower beside the poem: the pen draws it, colour washes in, and the drawing becomes the photograph
const photoCredit = {};
const credit = id => photoCredit[id] || (photoCredit[id] = fetch('/flowers/' + id + '/photo.json').then(r => r.ok ? r.json() : null).catch(() => null));
function doneCard(id) {
  const box = poem.querySelector('.done'), I = info(id); box.classList.remove('photo');
  box.innerHTML = `<figure><canvas aria-hidden="true"></canvas><img src="/flowers/${id}/photo.jpg" alt="${esc(I.ceb)}"></figure>`;
  const fig = box.firstElementChild, pen = G.ink.pen(box.querySelector('canvas')), show = () => { if (fig.isConnected) box.classList.add('photo'); };
  requestAnimationFrame(() => { if (!pen.has(id)) return show(); pen.plant(id, 3000).then(() => { pen.colour(); setTimeout(show, 2600); }); });
  credit(id).then(c => { const e = poem.querySelector('.cr'); if (e && c && fig.isConnected) e.textContent += ' · Photo: ' + c.author + ', ' + c.license + ', Wikimedia Commons (edited)'; });
}
function advance() {
  if (pageId()) { cine.release(); setTimeout(openPage, 600); return; }
  const out = chapter().outro || [];                           // the day closes: a pause, Lola's last line of the day (still on her), a longer pause, then night falls
  const end = () => setTimeout(nextDay, 1400);                    // the camera stays on Lola; the dark comes first and the camera is reset unseen (no frame snaps back before the black)
  if (cine.busy()) setTimeout(() => say(out, end), out.length ? 900 : 0); else act(out, end);
}
const black = on => { $('st-black').classList.toggle('on', on); cine.dark = on; };   // while it is dark, cuts need no dip of their own
function nextDay() {                                            // the day changes: fade to black, the chapter card on the dark while the light moves to the new hour,
  st.ch++; st.pg = 0; st.lamp = false; save();                 // the new place set up unseen, then a slow fade up on the opening shot (no words for a few seconds)
  const ch = chapter(); if (!ch) return;
  black(true);
  setTimeout(() => { if (cine.busy()) cine.end(); placePeople(); chapterCard(ch, () => {
    const up = ch.id === 'I' ? 2200 : 400;                       // breakfast: stay dark long enough that her move to the chair is never seen
    dayStart(ch, ch.id === 'I' ? morning : () => { refreshGoal(); toast('<b>' + esc(ch.title) + '</b> · go to Lola'); });
    setTimeout(() => { $('st-black').classList.add('slow'); black(false); setTimeout(() => $('st-black').classList.remove('slow'), 2000); }, up); }); }, 1550);   // only once the black fully covers the screen (1.3 s fade) does anything move
}
function dayStart(ch, cb) { if (ch.id === 'I' && G.interior && G.interior.breakfast) { G.interior.breakfast(cb); return; } if (G.interior && G.interior.setTable) G.interior.setTable('plain'); if (G.lola.atTable) G.lola.home(); HS.startDay(cb); }   // chapter I begins at breakfast inside the house
const briefed = () => !!st.briefed[chapter().id];
function morning() { refreshGoal(); if (!briefed()) brief(); else if (G.interior && G.interior.toDoor) G.interior.toDoor(() => { if (st.met) openPage(); }); else openPage(); }   // chapter I: from the breakfast shot straight into the talk (or, already told, up and to the door)
let briefing = false;
function brief() {                                              // Lola tells you what today is about, then the first page of the day
  if (briefed() || briefing) return; briefing = true; const ch = chapter();
  const tl = ch.tale, extra = tl && !st.tales.includes(tl) ? (st.tales.push(tl), taleLines(tl)) : [];
  const intro = ch.intro || [], mem = ch.id === 'I' && G.memories ? G.memories.breakfast() : [];   // at breakfast they remember, after the small talk (memAt lines)
  const at = ch.memAt || 2, lines = [...intro.slice(0, at), ...mem, ...intro.slice(at), ...extra];
  if (ch.id === 'I' && G.interior && G.interior.talkShot && G.ikaw && G.ikaw.eating) { G.interior.talkShot(); say(lines, briefDone); } else act(lines, briefDone);
  function briefDone() { st.briefed[ch.id] = true; save(); briefing = false; if (ch.brownout) toast('Hold <b>O</b> for Lola’s eyes: follow the scent');
    if (ch.id === 'I' && G.interior && G.interior.toDoor) openPage(() => setTimeout(() => G.interior.toDoor(() => setTimeout(() => say(ch.door ? [ch.door] : [], () => toast('Go and find the clues')), 900)), 1100)); else openPage(); }
}
function openPage(cb) {
  const id = pageId(); if (!id) return advance(); seedWords(id); const pg = page(id);
  (pg.clues.map((c, i) => c.kind === 'lola' ? i : -1).filter(i => i >= 0)).forEach(i => { foundClue(id, i, true); });
  refreshGoal(); toast('A new page · press J');
  const lp = G.lola.pos(), nearLola = Math.hypot(lp.x - G.avatar.x, lp.z - G.avatar.z) < 9;
  placePeople();
  if (nearLola) act([['Lola Almira', pg.note[0], pg.note[1]]], cb);
  else say([['Ikaw', '“' + pg.note[0] + '”', '(reading Lola\'s page) ' + pg.note[1]]], cb);
}
function foundClue(id, i, quiet) {
  const f = st.found[id] = st.found[id] || []; if (f.includes(i)) return; f.push(i); const c = page(id).clues[i];
  if (c.word) addWord(id, c.word); if (!quiet && c.kind !== 'lola') { const line = [c.who || 'Ikaw', c.ceb, c.en]; if (c.who && c.who !== 'Ikaw') act([line], placePeople); else say([line]); } save(); if (jr.classList.contains('on')) renderJournal(); refreshGoal();
}
/* ---------- the fiesta: Lola's morning, the garland (a small game), reading her the book, the end ---------- */
const FS = S.fiesta, garlandEl = $('st-garland'), bookEl = $('st-book'), endEl = $('st-end');
let fiestaBusy = false, ended = false, strung = [];
function fiesta() {
  if (ended || fiestaBusy || st.done) return; fiestaBusy = true;
  if (st.garland) { ending(); return; }
  act(FS.intro, openGarland);
}
function openGarland() {
  if (document.pointerLockElement) document.exitPointerLock();
  const Gd = FS.garland; strung = [];
  garlandEl.querySelector('.ceb').textContent = '“' + Gd.ask[0] + '”'; garlandEl.querySelector('.en').textContent = Gd.ask[1];
  const pool = [...Gd.good, ...Object.keys(Gd.bad)].sort((a, b) => (a.charCodeAt(1) * 7 + a.length) % 11 - (b.charCodeAt(1) * 7 + b.length) % 11);
  const box = garlandEl.querySelector('.chips'); box.innerHTML = '';
  pool.forEach(id => { const b = el('button', null, `<img src="/flowers/${id}/photo.jpg" alt=""><span>${esc(info(id).ceb)}</span>`); b.dataset.id = id; b.onclick = () => pickBead(id, b); box.appendChild(b); });
  drawString(); garlandEl.classList.add('on'); G.lolaTalk = true; setTimeout(() => { G.lolaTalk = false; }, 1600);
}
function drawString() {
  const need = FS.garland.need, sEl = garlandEl.querySelector('.string');
  sEl.innerHTML = Array.from({ length: need }, (_, i) => strung[i] ? `<i class="bead" title="${esc(info(strung[i]).ceb)}" style="background-image:url(/flowers/${strung[i]}/photo.jpg)"></i>` : '<i class="bead empty"></i>').join('<b class="thr"></b>');
  garlandEl.querySelector('.cnt').textContent = strung.length < need ? (need - strung.length) + ' pa · ' + (need - strung.length) + ' more' : '';
  garlandEl.querySelector('.undo').disabled = !strung.length;
  garlandEl.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', strung.includes(b.dataset.id)));
}
function pickBead(id, b) {
  const Gd = FS.garland; if (strung.includes(id) || strung.length >= Gd.need) return;
  const no = Gd.bad[id];
  if (no) { b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); garlandEl.querySelector('.ceb').textContent = '“' + no[0] + '”'; garlandEl.querySelector('.en').textContent = no[1]; G.lolaTalk = true; setTimeout(() => { G.lolaTalk = false; }, 1800); return; }
  strung.push(id); drawString();
  if (strung.length === Gd.need) setTimeout(() => {
    garlandEl.classList.remove('on'); st.garland = strung.slice(); save(); refreshGoal(); IK.carry('sampaguita');
    G.lola.smell && G.lola.smell(2.6); setTimeout(() => G.lola.clap && G.lola.clap(), 2300);
    act(Gd.done, () => { IK.carry(null); fiestaBusy = false; ending(); });
  }, 700);
}
garlandEl.querySelector('.undo').onclick = () => { strung.pop(); drawString(); };
function showLeaf(id, n) {
  const I = info(id), pg = page(id); bookEl.querySelector('.num').textContent = 'Pahina ' + n + ' / ' + st.solved.length;
  bookEl.querySelector('img').src = '/flowers/' + id + '/photo.jpg'; bookEl.querySelector('h4').textContent = I.ceb;
  bookEl.querySelector('.c').textContent = pg.note[0]; bookEl.querySelector('.e').textContent = pg.note[1] || '';
  const lf = bookEl.querySelector('.leaf'); lf.classList.remove('turn'); void lf.offsetWidth; lf.classList.add('turn'); bookEl.classList.add('on');
}
function ending() {
  if (ended) return; ended = true; fiestaBusy = true; refreshGoal();
  if (!cine.busy()) cine.lolaShot({ hold: Infinity });
  const order = G.FLOWER_ORDER.filter(f => st.solved.includes(f)), pages = st.solved.length ? st.solved : order, lines = [];
  // the first sentence (no lookbehind in the pattern: iPhones before iOS 16.4 cannot even load a file that has one)
  const firstSentence = t => { const m = /^[\s\S]*?[.!?](?=\s|$)/.exec(t || ''); return m ? m[0] : (t || ''); };
  pages.forEach((id, i) => { const n = i + 1, pg = page(id), first = firstSentence(pg.note[0]), firstEn = firstSentence(pg.note[1]);
    lines.push(() => showLeaf(id, n));
    lines.push([FS.read[0], FS.read[1].replace('{n}', n).replace('{name}', info(id).ceb).replace('{line}', first), FS.read[2].replace('{n}', n).replace('{en}', firstEn)]);
    if (FS.between[id]) lines.push(FS.between[id]); });
  const pm = S.poemFor('sampaguita');
  lines.push(() => bookEl.classList.remove('on'), ['Lola Almira', pm.ceb.join(' / '), '(Lola says the first page along with you: ' + pm.en.join(' / ') + ')'], ...FS.last);
  say(lines, () => { cine.release(); G.awaken && G.awaken(); G.petalBurst && G.petalBurst(G.lola.pos().add(new V3(0, 1.4, 0)), 200); st.done = true; save(); refreshGoal(); const o = $('pit'); if (o) { o.classList.add('show'); setTimeout(() => o.classList.remove('show'), 6500); } setTimeout(showEnd, 3200); });
}
function showEnd() {
  const E = FS.epilogue; endEl.querySelector('h3').textContent = E.title; if (E.ten) { const s3 = document.createElement('small'); s3.className = 'te'; s3.textContent = E.ten; endEl.querySelector('h3').appendChild(s3); } endEl.querySelector('.c').textContent = '“' + E.ceb + '”'; endEl.querySelector('.e').textContent = E.en; endEl.querySelector('.note').textContent = E.note;
  endEl.querySelector('.day').innerHTML = (st.solved.length ? st.solved : G.FLOWER_ORDER).map(p => `<img src="/flowers/${p}/photo.jpg" alt="${esc(info(p).ceb)}" title="${esc(info(p).ceb)}">`).join('');
  if (document.pointerLockElement) document.exitPointerLock(); endEl.classList.add('on');
}
endEl.querySelector('.walk').onclick = () => { endEl.classList.remove('on'); toast('The garden is yours'); };
endEl.querySelector('.again').onclick = () => restartChapter(0);


/* ---------- hooks into interaction.js: "???" for unsolved flowers, story clicks (and E) ---------- */
const HERO = new Set(G.FLOWER_ORDER);
G.storyLabel = (hit, inf) => { if (!inf) return ''; if (hit.kind === 'plant' && HERO.has(hit.sp) && !st.solved.includes(hit.sp)) return st.met ? '???' : ''; /* before Lola gives the journal there is nothing to look up yet */ return inf.ceb; };
G.storyPick = hit => {
  if (hit.kind === 'lola') { talkToLola(); return true; }
  if (hit.kind === 'lamparilla') { takeLamp(); return true; }
  if (hit.kind === 'refill') { refill(); return true; }
  if (hit.kind === 'water') { waterAt(hit); return true; }
  if (hit.kind === 'iday' || hit.kind === 'bebe' || hit.kind === 'pilar') { talkTo(hit.kind); return true; }
  if (hit.kind && hit.kind.startsWith('in_')) { const it2 = hit.it; if (it2 && it2.at) IK.faceTo(G.houseLocalToWorld(it2.at[0], it2.at[1], it2.at[2])); if (it2) it2.act(); else G.interior.pick(hit.kind.slice(3)); return true; }   // things in the house
  if (hit.kind === 'radyo') { if (chapter().id === 'II' && tale('pusong')) return true; return false; }
  if (hit.kind !== 'plant' || !HERO.has(hit.sp) || st.solved.includes(hit.sp)) return false;
  const id = pageId();
  if (!st.met) { say([['Ikaw', 'Humot kaayo. Pero si Lola una.', 'It smells lovely. But Lola first.']]); return true; }   // no journal yet: Lola gives it when you meet (the story starts there)
  if (hit.sp !== id) { say([['Ikaw', 'Unsa kaha ni nga bulak? Wala pa ni sa journal.', "I wonder what this flower is. It's not in the journal yet."]]); return true; }
  if (!filled(id)) { IK.examine(hit.pos); const si = page(id).clues.findIndex(c => c.kind === 'sense'); if (si >= 0 && !(st.found[id] || []).includes(si)) { if (!cine.busy() && P.mode === 'walk') cine.flowerShot(hit.pos, { hold: 2.4 }); foundClue(id, si); } else say([['Ikaw', 'Mao kaha ni?', 'Could this be it?']]); return true; }
  if (!st.picked[id]) { st.picked[id] = true; save(); if (hit.p) hit.p.pulse = 1; if (!cine.busy() && P.mode === 'walk') cine.flowerShot(hit.pos, { hold: 4.2 }); IK.examine(hit.pos, () => { G.petalBurst && G.petalBurst(hit.pos, 30); IK.carry(id); setTimeout(() => say([['Ikaw', 'Mao diay ni ang ' + info(id).ceb + '.', 'So this is the ' + info(id).ceb + '.'], ['Ikaw', 'Ihatod ni nako kang Lola.', "I'll bring this to Lola."]]), 800); }); refreshGoal(); }   // said over the close-up on her hand
  return true;
};
function takeLamp() { if (!brownoutNow() || st.lamp) return; if (HS.takeLamp()) { st.lamp = true; save(); toast('You carry the lamp now'); say([['Ikaw', 'Hala, naa ra diay ang lamparilla sa balkon.', 'Oh, the lamp was right here on the balcony.']]); refreshGoal(); } }
function talkToLola() {
  IK.speakWith('Lola Almira');
  if (!st.met) return meet();
  if (chapter().id === 'fiesta') return fiesta();
  if (brownoutNow() && !st.lamp) { say([['Lola Almira', 'Ngitngit kaayo, day. Kuhaa una ang lamparilla sa balkon.', 'It is so dark, dear. Get the lamp from the balcony first.']]); return; }
  if (!briefed()) return brief();
  const id = pageId(); if (!id) return;
  if (st.picked[id]) { if (telling) return; telling = true; G.lola.take(2.2); IK.look(G.lola.pos().add(new V3(0, 1.2, 0))); if (!cine.busy() && P.mode === 'walk') cine.lolaShot({ hold: Infinity }); setTimeout(() => { IK.carry(null); openTell(); telling = false; }, 1300); return; }
  const pg = page(id); say([['Lola Almira', filled(id) ? 'Nakit-an na nimo? Dad-a diri, day.' : pg.note[0], filled(id) ? 'Did you find it? Bring it here, dear.' : pg.note[1]]]);
}
let telling = false;
function meet() {
  if (st.met || meeting) return; meeting = true;
  if (!cine.busy() && P.mode === 'walk') cine.lolaShot({ hold: Infinity, dur: 1.8 });
  const L = S.prologue; say([L[0], L[1], () => G.lola.giveBook(() => IK.hasBook(true)), L[2], L[3], ...(chapter().intro || [])], () => { st.met = true; st.briefed[chapter().id] = true; save(); meeting = false; cine.release(); toast('The journal is yours · <b>J</b> to read it'); openPage(); });
}
let meeting = false;

/* ---------- E: the nearest thing in reach (Lola, the page's flower, the lamp, the radio) ---------- */
const near = (x, z, r) => { const A = G.avatar, cam = scene.activeCamera, px = A && A.active ? A.x : cam.position.x, pz = A && A.active ? A.z : cam.position.z; return Math.hypot(px - x, pz - z) < r; };
function reach() {
  if (P.mode !== 'walk' || cine.active || jr.classList.contains('on') || tell.classList.contains('on') || poem.classList.contains('on')) return null;
  const lp = G.lola.pos(); if (near(lp.x, lp.z, 3.2)) return { kind: 'lola', lbl: st.met ? (pageId() && st.picked[pageId()] ? 'Give it to Lola' : 'Talk to Lola') : 'Greet Lola' };
  if (brownoutNow() && !st.lamp) { const l = HS.lampPos(); if (near(l.x, l.z, 2.2)) return { kind: 'lamparilla', lbl: 'Take the lamp' }; }
  const it = G.interior && G.interior.near && G.interior.near(); if (it) { const lp2 = G.lola.pos(); if (!(near(lp2.x, lp2.z, 2.2))) return { kind: 'in_' + it.id, it, lbl: it.lbl }; }
  for (const k of ['iday', 'bebe', 'pilar']) { const q2 = PPL[k]; if (q2 && near(q2.x, q2.z, 2.4)) return { kind: k, lbl: 'Talk to ' + NAME[k] + (taleOpen() && OPT_BY[taleOpen()] === k ? ' (a story, optional)' : !st.extra && briefed() && sideOffers(k).length ? ' (a flower for the book)' : k === 'pilar' && !st.herbs && st.met ? ' (the healer)' : '') }; }
  if (waterOn()) { const w = G.L.well; if ((st.can ?? CAN) < CAN && near(w.x, w.z, 2.6)) return { kind: 'refill', lbl: 'Fill the watering can' };
    const nx = waterNext(), sp = nearestSpot(nx, 2.6), C = chapter(); if (sp) return { kind: 'water', sp: nx, pos: new V3(sp.x, sp.y + sp.H * .6, sp.z), lbl: (st.can ?? CAN) > 0 ? 'Water the ' + info(nx).ceb : 'The can is empty' };
    const last = C.water[C.water.length - 1], lb = nx !== last && nearestSpot(last, 2.6); if (lb) return { kind: 'water', sp: last, early: true, pos: new V3(lb.x, lb.y + lb.H * .6, lb.z), lbl: 'Water the ' + info(last).ceb };
    return null; }
  const id = pageId(); if (st.met && id && !st.picked[id]) { let best = null, bd = 2.6; for (const p of spotsOf(id)) { const d = Math.hypot(p.x - G.avatar.x, p.z - G.avatar.z) - (p.reach || 0); if (d < bd) { bd = d; best = p; } }
    if (best) return { kind: 'plant', sp: id, p: best.hot ? null : best, pos: new V3(best.x, best.y + best.H * .6, best.z), lbl: filled(id) ? 'Pick the flower' : 'Look closer' }; }
  if (taleOpen() === 'pusong') { const r = G.houseLocalToWorld(3.1, 0, -5); if (near(r.x, r.z, 3)) return { kind: 'radyo', lbl: 'Listen to the radio' }; }
  return null;
}
let inReach = null;
G.systems.add('storyReach', () => { inReach = reach(); prompt.classList.toggle('on', !!inReach && !sub.classList.contains('on')); if (inReach) { prompt.querySelector('b').textContent = ['lola', 'iday', 'bebe', 'pilar'].includes(inReach.kind) ? 'Enter' : 'I'; prompt.querySelector('span').textContent = inReach.lbl; } }, { order: 94, every: 4 });

/* ---------- triggers: clues near plants and landmarks, overheard tales, who Ikaw looks at ---------- */
// a tale's lines; with a karilyo (story/karilyo.js) the shadow play opens first and moves on with each line, then closes
function taleLines(k) { const t = S.tales[k], K = t.karilyo && G.karilyo, out = [];
  if (K) out.push(() => K.open(t.karilyo, t));
  t.lines.forEach((l, i) => { if (K) out.push(() => K.beat(i)); out.push(l); });
  if (K) out.push(() => K.close());
  out.push(['', '', '(' + t.type + ' · ' + t.title + ' · written at the back of the journal)']); return out; }
function tale(k) { if (st.tales.includes(k) || cur) return false; st.tales.push(k); save(); act(taleLines(k), refreshGoal); return true; }
const OPT_BY = { sunoy: 'iday', hens: 'iday', pusong: 'radyo', bao: 'pilar', alitaptap: 'bebe' };    // who tells the day's optional story (chapter.optTale)
const taleOpen = () => { const k = chapter() && chapter().optTale; return k && !st.tales.includes(k) ? k : null; };
const SMALL = { iday: [['Nang Iday', 'Kumusta si Lola nimo, day? Ayaw siya pasagdi.', 'How is your Lola, dear? Do not leave her alone.'], ['Nang Iday', 'Init kaayo karon. Inom og tubig, ha.', 'It is so hot today. Drink some water, okay.']], bebe: [['Bebe', 'Ate, dula ta human!', 'Ate, let us play later!'], ['Bebe', 'Unsa man na nga bulak, Ate?', 'What flower is that, Ate?']] , pilar: [['Nang Pilar', 'Ang tambal dili lang sa botelya, day. Sa hardin usab.', 'Medicine is not only in bottles, dear. It is in the garden too.'], ['Nang Pilar', 'Kumusta ang mata sa imong Lola? Ipainom siyag tsa sa pukingan.', 'How are your Lola’s eyes? Have her drink pukingan tea.']] };
const NAME = { iday: 'Nang Iday', bebe: 'Bebe', pilar: 'Nang Pilar' };
function talkTo(k) { IK.speakWith(NAME[k]); const id = pageId(), pg = id && page(id), f = id ? (st.found[id] || []) : [], who = NAME[k];
  if (k === 'pilar' && !st.herbs && briefed()) { herbGame(); return; }                     // first visit: she teaches her remedies, then the rest
  const ci = pg ? pg.clues.findIndex((c, i) => c.who === who && !f.includes(i)) : -1; if (ci >= 0 && st.briefed[chapter().id]) { foundClue(id, ci); return; }
  if (taleOpen() && OPT_BY[taleOpen()] === k) { tale(taleOpen()); return; }
  const so = !st.extra && briefed() && sideOffers(k)[0];                                     // a flower for the book: take it now, or later
  if (so) { act([...so.offer.slice(0, -1), [...so.offer[so.offer.length - 1], [['Oo, isulat nato · yes', () => takeSide(so.id)], ['Unya na lang · later', () => { }]]]]); return; }
  const l = SMALL[k]; act([l[Math.floor(Math.random() * l.length)]]); }
function takeSide(id) { st.extra = id; save(); setTimeout(() => openPage(), 400); }

/* ---------- Nang Pilar's remedies: match the complaint to the herb she would reach for (a small game; the Department of Health's
   ten herbal medicines, docs/knowledge/README.md > folk medicine). Each right match goes in the bayong; a wrong one, she explains. ---------- */
const HERBS = [
  { h: 'Lagundi', sci: 'Vitex negundo', for: ['ubo ug hubak', 'cough and asthma'], how: ['Pabukali ang dahon, imna sama sa tsa.', 'Boil the leaves, drink it like tea.'] },
  { h: 'Akapulko', sci: 'Senna alata', for: ['buni ug alipunga', 'ringworm and athlete\u2019s foot'], how: ['Dugmoka ang dahon, ipahid sa panit.', 'Crush the leaves, rub them on the skin.'] },
  { h: 'Bayabas', sci: 'Psidium guajava', for: ['panghugas sa samad', 'washing a wound'], how: ['Pabukali ang dahon, ihugas kon mabugnaw na.', 'Boil the leaves, wash with it once cool.'] },
  { h: 'Yerba buena', sci: 'Clinopodium douglasii', for: ['sakit sa ulo ug lawas', 'headache and body pain'], how: ['Tsa sa dahon, o dugmoka ug ipahid.', 'A tea of the leaves, or crushed and rubbed on.'] },
  { h: 'Tsaang gubat', sci: 'Ehretia microphylla', for: ['sakit sa tiyan', 'stomach ache'], how: ['Pabukali ang dahon, imna.', 'Boil the leaves, drink it.'] },
];
const herbEl = el('div', null); herbEl.id = 'st-herb'; herbEl.innerHTML = '<div class="box"><div class="who">Nang Pilar</div><div class="ceb"></div><div class="en"></div><div class="string"></div><div class="chips"></div><div class="bar"><span class="cnt"></span><span class="safe">If it is serious, see a doctor</span></div></div>';
ui.appendChild(herbEl);
function herbGame() {
  let k = 0; const order = HERBS.map((_, i) => i).sort(() => Math.random() - .5), bag = herbEl.querySelector('.string'), chips = herbEl.querySelector('.chips');
  act([['Nang Pilar', 'Ikaw diay ang apo ni Almira. Sulod, day. Una, tabangi ko: kinsa man ang tambal sa matag sakit?', 'So you are Almira\u2019s grandchild. Come in, dear. First, help me: which remedy for which complaint?']], () => { herbEl.classList.add('on'); ask(); });
  function ask() {
    if (k >= order.length) return done(); const H = HERBS[order[k]];
    herbEl.querySelector('.ceb').textContent = 'Kon ' + H.for[0] + '?'; herbEl.querySelector('.en').textContent = 'For ' + H.for[1] + '?';
    herbEl.querySelector('.cnt').textContent = k + ' / ' + HERBS.length + ''; chips.innerHTML = '';
    HERBS.forEach((C, ci) => { const b = el('button', st.herbsGot && st.herbsGot.includes(ci) ? 'got' : '', '<b>' + esc(C.h) + '</b><i>' + esc(C.sci) + '</i>'); b.onclick = () => {
      if (C === H) { (st.herbsGot = st.herbsGot || []).push(ci); bag.appendChild(el('span', 'bundle', esc(C.h))); say([['Nang Pilar', H.how[0], H.how[1]]]); k++; setTimeout(ask, 900); }
      else { b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); say([['Nang Pilar', 'Dili kana, day. Ang ' + C.h + ', para sa ' + C.for[0] + '.', 'Not that one, dear. ' + C.h + ' is for ' + C.for[1] + '.']]); } };
      chips.appendChild(b); });
  }
  function done() { herbEl.classList.remove('on'); st.herbs = true; save();
    act([['Nang Pilar', 'Maayo! Sama sa imong Lola. Siya ang nagsulat sa mga tambal sa iyang hardin, kay ang uban sa reseta ra mosalig.', 'Good! Just like your Lola. She wrote down the remedies of her garden, because others only trust the prescription.'],
      ['Nang Pilar', 'Ug ang tuob: pabukali ang dahon, tabuni ang ulo sa habol, ginhawa ang aso. Para sa sip-on.', 'And the tuob: boil the leaves, cover your head with a blanket, breathe the steam. For a cold.'],
      ['Nang Pilar', 'Apan ang tambal sa tanom, dili ilisan ang doktor kon grabe. Duha ka kamot, day: ang usa sa tanom, ang usa sa doktor.', 'But plant remedies do not replace the doctor when it is serious. Two hands, dear: one for the plants, one for the doctor.']], () => { refreshGoal(); talkTo('pilar'); }); }
}
function placePeople() {                                        // where Nang Iday works today (or where the page needs her), Bebe with Lola in the brownout
  const ch = chapter(), id = pageId(), pg = id && page(id), f = id ? (st.found[id] || []) : [], need = pg && pg.clues.find((c, i) => c.who === 'Nang Iday' && !f.includes(i)); if (!ch) return;
  PPL.iday.goTo(need && need.at !== 'tambalan' ? need.at : ch.iday || 'well'); PPL.bebe.withLola(!!ch.brownout); if (G.people_flores) G.people_flores(!!ch.flores); }
G.systems.add('storyTriggers', () => {
  if (P.mode !== 'walk') return; const lp = G.lola.pos();
  // where she looks: Lola when close, else the page's flower when close
  const id = pageId(); let lookAt = null;
  if (Math.hypot(lp.x - G.avatar.x, lp.z - G.avatar.z) < 6.5) lookAt = lp.add(new V3(0, 1.15, 0));
  else if (id && !st.solved.includes(id)) { for (const p of spotsOf(id)) { if (Math.hypot(p.x - G.avatar.x, p.z - G.avatar.z) < 4 + (p.reach || 0)) { lookAt = new V3(p.x, p.y + p.H * .6, p.z); break; } } }
  IK.look(lookAt);
  if (!st.met) { if (near(lp.x, lp.z, 3.6)) meet(); return; }
  const chId = chapter() && chapter().id;
  if (chId === 'fiesta') { if (!cur && near(lp.x, lp.z, 3.2)) fiesta(); return; }
  if (!briefed()) { if (!cur && near(lp.x, lp.z, 3.2) && !(brownoutNow() && !st.lamp)) brief(); return; }
  if (id && !cur) {
    const pg = page(id);
    pg.clues.forEach((c, i) => {
      if ((st.found[id] || []).includes(i)) return;
      if (c.who === 'Nang Iday') { const ip = PPL.iday; if (PPL.at() === c.at && near(ip.x, ip.z, 3.2)) foundClue(id, i); return; }
      if (c.who === 'Nang Pilar') { const q3 = PPL.pilar; if (q3 && st.herbs && near(q3.x, q3.z, 3.2)) foundClue(id, i); return; }
      if (c.kind === 'place' && where[c.at] && near(where[c.at].x, where[c.at].z, 4)) { foundClue(id, i); G.sparkBurst && G.sparkBurst(new V3(where[c.at].x, G.hFn(where[c.at].x, where[c.at].z) + 1.2, where[c.at].z)); }
      else if (c.kind === 'sense' && spotsOf(id).some(p => near(p.x, p.z, 2.4 + (p.reach || 0)))) foundClue(id, i);
    });
  }
  if (!cur && brownoutNow() && !talesTabi && G.L.mango.some(([x, z]) => near(x, z, 4))) { talesTabi = true; say([['Ikaw', 'Tabi, tabi…', '(Ikaw whispers it without thinking, the way Lola does)']]); }
}, { order: 93, every: 10 });
let talesTabi = false;

/* ---------- Mata ni Lola (hold O): the view goes soft and dim, scents glow ---------- */
const scentLayer = $('st-scent'), dots = []; for (let i = 0; i < 14; i++) { const d = el('div', 'sc'); scentLayer.appendChild(d); dots.push(d); }
const STRONG = /strong|sweet|very/i; let mata = false;
const setMata = on => { if (mata === on) return; mata = on; document.body.classList.toggle('mata', on); };
G.systems.add('storyMata', () => {
  if (!mata) return; const cam = scene.activeCamera, w = canvas.clientWidth, h = canvas.clientHeight, vp = cam.viewport.toGlobal(w, h), M = scene.getTransformMatrix();
  const list = [...G.plants, ...G.FLOWER_ORDER.flatMap(f => spotsOf(f).filter(q => q.hot))].filter(p => HERO.has(p.sp) && STRONG.test(info(p.sp).scent || '') && Math.hypot(p.x - cam.position.x, p.z - cam.position.z) < 16).slice(0, dots.length);
  dots.forEach((d, i) => { const p = list[i]; if (!p) { d.style.opacity = 0; return; } const s = V3.Project(new V3(p.x, p.y + p.H * .7, p.z), G.M4.Identity(), M, vp);
    if (s.z < 0 || s.z > 1) { d.style.opacity = 0; return; } const dd = Math.hypot(p.x - cam.position.x, p.z - cam.position.z); d.style.opacity = G.smooth(16, 3, dd); d.style.transform = `translate(${s.x}px,${s.y}px) scale(${1.6 - dd / 14})`; });
}, { order: 94, every: 2 });

/* ---------- keys (E, J, O, N, `) ---------- */
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (e.code === 'KeyJ') openJournal();
  else if (e.code === 'Enter' || e.code === 'NumpadEnter') { if (inReach && ['lola', 'iday', 'bebe', 'pilar'].includes(inReach.kind)) G.storyPick(inReach); else if (sub.classList.contains('on')) next(); }
  else if (e.code === 'KeyI') { if (inReach && !['lola', 'iday', 'bebe', 'pilar'].includes(inReach.kind)) G.storyPick(inReach); }
  else if (e.code === 'KeyO') setMata(true);
  else if (e.code === 'KeyN') next();
  else if (e.code === 'Backquote') { const id = pageId(); if (!st.met) { st.met = true; st.briefed[chapter().id] = true; save(); IK.hasBook(true); openPage(); return; } if (!briefed() && !(brownoutNow() && !st.lamp)) { st.briefed[chapter().id] = true; save(); openPage(); return; } if (brownoutNow() && !st.lamp) takeLamp(); if (id) { page(id).blanks.forEach(([k, a]) => { (st.fill[id] = st.fill[id] || {})[k] = a; }); solvePage(); } }
  else if (e.code === 'Escape') { openJournal(false); tell.classList.remove('on'); }
});
addEventListener('keyup', e => { if (e.code === 'KeyO') setMata(false); });
// the R key (back to the start of the camera tour) has no place in the story: swallowed before avatar/controls.js sees it, and its line leaves the keys panel
addEventListener('keydown', e => { if (e.code === 'KeyR' && e.target.tagName !== 'INPUT') { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
[...document.querySelectorAll('#keys .kg b')].filter(b => /^R$/.test(b.textContent.trim())).forEach(b => { const n = b.nextElementSibling; b.remove(); if (n) n.remove(); });
{ const kg = document.querySelector('#keys .kg'); if (kg) kg.prepend(...[['Enter', 'talk'], ['I', 'pick / take'], ['J', 'journal, with TINTA'], ['O', 'Lola’s eyes (hold): dim, but scents glow']].flatMap(([k, t]) => [el('b', '', k), el('span', '', t)])); }

/* ---------- start ---------- */
function start() {
  const ch = chapter(); placePeople();
  if (params.has('lolacam')) {                                                              // dev: frame Lola from the front
    const lp = G.lola.pos(), f = new V3(Math.sin(G.lola.root.rotation.y), 0, Math.cos(G.lola.root.rotation.y)), d = parseFloat(params.get('lolacam')) || 1.6;
    P.mode = 'static'; scene.activeCamera.position.set(lp.x + f.x * d + .35, lp.y + .75, lp.z + f.z * d); scene.activeCamera.setTarget(new V3(lp.x, lp.y + .45, lp.z));
  } else if (!params.has('walk') && !params.has('cam') && !params.has('at')) {                      // begin at the gate, walking in (prologue), or at the house (every other day)
    const gx = G.L.arch.x + 3, gz = 0, lp = G.lola.pos(), yaw = Math.atan2(lp.x - gx, lp.z - gz);
    G.controls.setMode('walk'); P.yaw = yaw; P.pitch = .08; G.avatar.enter(gx, gz, yaw); G.avatar.setView('third');
    if (st.met && st.ch === 0) { const sx = lp.x - Math.sin(yaw) * 3, sz = lp.z - Math.cos(yaw) * 3; G.avatar.enter(sx, sz, yaw); }
    if (st.met) IK.hasBook(true);
  }
  const shot = params.get('storyshot');
  if (shot && shot !== 'card') { G.hud.setTime(ch.u); document.body.classList.toggle('brownout', !!ch.brownout); HS.brownout(!!ch.brownout); }
  else { const later = st.ch > 0 && !params.has('walk') && !params.has('cam') && !params.has('at');
    if (later) { const bk = $('st-black'); bk.style.transition = 'none'; black(true); void bk.offsetWidth; bk.style.transition = ''; }   // a later day starts dark at once: the title card on black, nothing of the old scene in between
    const lift = () => setTimeout(() => { $('st-black').classList.add('slow'); black(false); setTimeout(() => $('st-black').classList.remove('slow'), 2000); }, ch.id === 'I' ? 2200 : 600);
    chapterCard(ch, () => { if (later) lift(); if (st.ch > 0 && !params.has('walk') && !params.has('cam') && !params.has('at')) dayStart(ch, ch.id === 'I' ? morning : () => { if (st.met && ch.id !== 'fiesta' && briefed()) openPage(); refreshGoal(); }); else { if (st.met && ch.id !== 'fiesta' && briefed()) openPage(); refreshGoal(); } }); }
  refreshGoal();
  if (shot === 'journal') { jTab = 'page'; st.met = true; st.briefed[chapter().id] = true; IK.hasBook(true); openPage(); const id = pageId(); page(id).clues.forEach((c, i) => foundClue(id, i, true)); cur = null; q.length = 0; sub.classList.remove('on'); openJournal(true); refreshGoal(); }
  if (shot === 'tell') { st.met = true; st.briefed[chapter().id] = true; openPage(); st.picked[pageId()] = true; cur = null; q.length = 0; sub.classList.remove('on'); openTell(); refreshGoal(); }
  if (shot === 'poem') { st.met = true; st.briefed[chapter().id] = true; openPage(); cur = null; q.length = 0; sub.classList.remove('on'); solvePage(); }
  if (shot === 'memory') { st.met = true; IK.hasBook(true); G.interior.breakfast(() => {}); G.interior.talkShot(); G.memories.show(params.get('mem') || 'herbarium'); }
  if (shot === 'breakfast') { st.met = true; IK.hasBook(true); G.interior.breakfast(() => refreshGoal()); }
  if (params.has('sitdev')) { const want = params.get('sitdev'), stt = (G.seats || []).find(q => want === 'duyan' ? q.kind === 'hammock' : q.kind === 'bench');   // dev: start seated (duyan | bench) for renders
    if (stt) { G.controls.setMode('walk'); G.avatar.enter(stt.x + Math.sin(stt.outYaw ?? stt.yaw) * .4, stt.z + Math.cos(stt.outYaw ?? stt.yaw) * .4, stt.yaw); G.avatar.setView('third'); const A = G.avatar; A.seat = stt; stt.leaving = false; A.sitFrom = { x: A.x, z: A.z }; A.sitK = 1; } }
  if (shot === 'mata') setMata(true);
  if (shot === 'sub') { cur = null; q.length = 0; say([S.prologue[3]]); subT = 1e9; }
}
G.whenReady(() => G.onBegin(() => start()));   // the story starts when the player presses Magsugod / Padayon on the start screen
G.story = { st, say, openJournal, openTell, tale, next, ending, fiesta, openGarland, showEnd };
// &readydbg=1 (dev): every 8 s, log what still keeps the scene from being ready (meshes, particle systems, effects)
if (params.has('readydbg')) setInterval(() => { if (scene.isReady()) { console.log('[readydbg] scene ready'); return; }
  const bad = scene.meshes.filter(m => m.subMeshes && m.subMeshes.length && !m.isReady(true)).map(m => m.name), ps = scene.particleSystems.filter(p => !p.isReady()).map(p => p.name);
  console.log('[readydbg] not ready · meshes: ' + bad.slice(0, 12).join(',') + ' (' + bad.length + ') · particles: ' + ps.join(',') + ' · effects ' + G.engine.areAllEffectsReady() + ' · pending ' + (scene._pendingData || []).length); }, 8000);
})();
