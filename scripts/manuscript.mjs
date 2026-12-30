#!/usr/bin/env node
/* The manuscript: every line spoken, narrated or shown as a title in the story, Cebuano beside English, in play order.
   It is READ FROM THE GAME'S OWN FILES, so it is always what the player sees.
     npm run manuscript            writes docs/knowledge/manuscript/manuscript.md (to read), manuscript-check.csv (to verify, opens in Sheets / Excel)
                                   and docs/knowledge/script/ (one page per chapter, as a screenplay)
     npm run manuscript -- --check fails when they are out of date, or when a line has no English (part of npm run check)
   Whoever checks the Cebuano fills the last three columns of the csv: ok (yes / no), correction, checked by. They are kept when the
   manuscript is written again, for as long as the Cebuano of that line stays the same: change a line and it must be checked again. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), DIR = path.join(ROOT, 'docs/knowledge/manuscript');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const G = { INFO: {}, INFO_OTHER: {}, params: new URLSearchParams() }, ctx = vm.createContext({ G, window: {}, console });
for (const f of ['book', 'story-data', 'story-poems', 'apothecary-kb', 'tinta-notes']) vm.runInContext(read(`public/js/story/${f}.js`), ctx);
const cards = {}; vm.runInContext('G.flowerCard = c => { G.CARDS = G.CARDS || {}; G.CARDS[c.id] = c; }', ctx);
for (const d of fs.readdirSync(path.join(ROOT, 'public/flowers'))) { const f = `public/flowers/${d}/card.js`; if (fs.existsSync(path.join(ROOT, f))) vm.runInContext(read(f), ctx); }
Object.assign(cards, G.CARDS);
const S = G.STORY, GL = JSON.parse(read('docs/knowledge/manuscript/glossary.json')), out = [];

let section = '', n = 0;
const sec = t => { section = t; n = 0; out.push({ section: t }); };
const add = (who, ceb, en, kind = 'spoken') => { if (!ceb && !en) return; out.push({ id: section.split(' · ')[0].replace(/\W+/g, '-').toLowerCase() + '-' + String(++n).padStart(3, '0'), who, kind, ceb: ceb || '', en: en || '' }); };
const lines = a => (a || []).forEach(l => Array.isArray(l) && typeof l[1] === 'string' && add(l[0] || 'Narration', l[1], l[2], l[0] ? 'spoken' : 'narration'));

// lines written directly in the code: ['Who', 'Cebuano', 'English'] (house, memories, small talk, the lamp)
const WHO = '(?:Lola Almira|Ikaw|Nang Iday|Nang Pilar|Bebe|Inday Tess|Dodong|Radyo)', STR = `('(?:[^'\\\\]|\\\\.)*'|"(?:[^"\\\\]|\\\\.)*")`;
const inCode = f => { const src = read(`public/js/story/${f}.js`), re = new RegExp(`\\['(${WHO})',\\s*${STR},\\s*${STR}\\]`, 'g'), a = []; let m; while ((m = re.exec(src))) a.push([m[1], vm.runInNewContext(m[2]), vm.runInNewContext(m[3])]); return a; };

sec('Titles · what each day is called');
for (const c of S.chapters) { add('Title', c.title, c.ten, 'title'); if (c.line) add('Title', c.line[0], c.line[1], 'title'); if (c.goal) add('Goal', c.goal[0], c.goal[1], 'title'); }
sec('Meeting · Ikaw comes home'); lines(S.prologue);
for (const c of S.chapters) {
  sec(`${c.id === 'prologue' ? 'Prologue' : c.id === 'fiesta' ? 'Fiesta' : 'Chapter ' + c.id} · ${c.title} · ${c.ten || ''}`);
  lines(c.intro); if (c.memAt !== undefined) lines(inCode('memories')); if (c.door) lines([c.door]);
  for (const id of c.pages) {
    const pg = S.pages[id], name = cards[id] ? cards[id].ceb : id; if (!pg) continue;
    if (pg.note) add(`Lola's page (${name})`, pg.note[0], pg.note[1], 'written');
    if (pg.tigmo) add(`Riddle (${name})`, pg.tigmo[0], pg.tigmo[1], 'written');
    for (const [k, a] of pg.blanks || []) add(`Blank (${name}: ${k})`, a, '(answer to fill in)', 'word');
    for (const cl of pg.clues || []) if (cl.ceb) add(cl.who || 'Ikaw', cl.ceb, cl.en);
    if (pg.traits) { add(`Details, true (${name})`, pg.traits.yes.join(' / '), '(what you may tell Lola)', 'word'); add(`Details, false (${name})`, pg.traits.no.join(' / '), '(wrong choices)', 'word'); }
    for (const a of Object.values(pg.ask || {})) add('Lola Almira', a[0], a[1]);
    const pm = S.poemFor(id); if (pm.book) add(`Poem (${pm.title}, Erlinda K. Alburo, pp. ${pm.page}-${pm.enPage})`, pm.ceb.join(' / '), pm.en.join(' / '), 'poem');   // her poem whole: her English does not follow it line for line
    else if (S.POEMS && S.POEMS[id]) S.POEMS[id].ceb.forEach((l, i) => add(`Poem (${name}, ours)`, l, S.POEMS[id].en[i], 'poem'));
    lines(pg.after);
  }
  lines(c.outro);
}
for (const [k, t] of Object.entries(S.tales || {})) { sec(`Tale ${k} · ${t.title} · ${t.ten || t.type}`); lines(t.lines); }
{ const Q = ctx.G.APO, cap = t => t[0].toUpperCase() + t.slice(1); sec('The living ink · patients and answers (the journal, optional)');
  for (const c of Q.CASES) add('Living ink (patient)', c.ceb, c.en, 'written'); for (const r of Q.RULES) if (r.ceb) add('Living ink (answer)', r.ceb, r.say, 'written'); for (const w of Object.values(Q.WARN)) add('Living ink (warning)', w.ceb, w.say, 'written');
  for (const [k, a] of Object.entries({ ...Q.PART, ...Q.WAY, ...Q.AIL })) if (k) add('Living ink (word)', cap(a[0]), a[1], 'word'); for (const [c, e] of Q.GLOSS) add('Living ink (word)', cap(c), e, 'word');
  const src = read('public/js/story/ink-page.js'), re = new RegExp(`write\\((?:lead|said), ${STR}, ${STR}`, 'g'); let m; while ((m = re.exec(src))) { const a = vm.runInNewContext(m[1]), b = vm.runInNewContext(m[2]); if (a) add('Living ink', a, b, 'written'); } }
{ const F = S.fiesta || {}; sec('Fiesta scenes · garland, the book, the ending');
  const walk = o => { if (Array.isArray(o)) { if (typeof o[0] === 'string') { if (o.length === 3) add(o[0] || 'Narration', o[1], o[2], o[0] ? 'spoken' : 'narration'); else if (o.length === 2) add('Lola Almira', o[0], o[1]); } else o.forEach(walk); } else if (o && typeof o === 'object') { if (typeof o.ceb === 'string') add('Epilogue', o.ceb, o.en, 'narration'); if (typeof o.title === 'string') add('Title', o.title, o.ten, 'title'); Object.values(o).forEach(v => typeof v === 'object' && walk(v)); } };
  walk(F); }   // S.ending is the older, unused ending
sec('Small talk · said around the garden and the house');
for (const f of fs.readdirSync(path.join(ROOT, 'public/js/story')).filter(f => !/story-data|story-poems|memories/.test(f)).sort()) lines(inCode(f.replace('.js', '')));

/* ---------- the csv: keep what the checker wrote, for lines whose Cebuano did not change ---------- */
const parseCsv = t => { const rows = [[]]; let c = '', q = false; for (let i = 0; i < t.length; i++) { const ch = t[i]; if (q) { if (ch === '"' && t[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; } else if (ch === '"') q = true; else if (ch === ',') { rows.at(-1).push(c); c = ''; } else if (ch === '\n') { rows.at(-1).push(c); c = ''; rows.push([]); } else if (ch !== '\r') c += ch; } if (c || rows.at(-1).length) rows.at(-1).push(c); return rows.filter(r => r.length > 1); };
const csvFile = path.join(DIR, 'manuscript-check.csv'), old = new Map();
if (fs.existsSync(csvFile)) { const [h, ...rows] = parseCsv(fs.readFileSync(csvFile, 'utf8').replace(/^\uFEFF/, '')); const at = k => h.indexOf(k); for (const r of rows) old.set(r[at('who')] + '|' + r[at('Cebuano')], [r[at('ok')], r[at('correction')], r[at('checked by')]]); }
const question = ceb => Object.entries(GL.ask).filter(([w]) => new RegExp(`(^|[^\\p{L}-])${w}($|[^\\p{L}-])`, 'iu').test(ceb)).map(([, q]) => q).join(' ');
const cell = v => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v, all = out.filter(l => l.id); let checked = 0, fixes = 0;
const csv = ['\uFEFFid,scene,who,kind,Cebuano,English,question,ok,correction,checked by']; let sc = '';
for (const l of out) { if (l.section) { sc = l.section; continue; } const k = old.get(l.who + '|' + l.ceb) || ['', '', '']; l.ok = k[0]; if (/^y/i.test(k[0])) checked++; if (k[1]) fixes++; csv.push([l.id, sc, l.who, l.kind, l.ceb, l.en, question(l.ceb), ...k].map(v => cell(v || '')).join(',')); }
const md = [`# The Garden of Almira · manuscript`, '', `Every line the player hears or reads in the story, in play order. Written by \`npm run manuscript\` from the game's files: change the game, not this page.`, '',
  `**${all.length} lines · ${checked} checked by a Cebuano speaker.** The Cebuano is a draft until each line is marked ok in \`manuscript-check.csv\`. Poem lines marked *ours* were written for the game. Erlinda K. Alburo's own poems are in [\`../book/\`](../book/README.md).`, ''];
for (const l of out) { if (l.section) { md.push('', `## ${l.section.replace(/ · $/, '')}`, ''); continue; } md.push(`**${l.who}**${/^y/i.test(l.ok) ? ' ✓' : ''}: ${l.ceb}  \n*${l.en}*`, ''); }

const files = [[path.join(DIR, 'manuscript.md'), md.join('\n').replace(/\n{3,}/g, '\n\n') + '\n'], [csvFile, csv.join('\n') + '\n']];

/* ---------- the book: Alburo's text as the game carries it (story/book.js), for reading and for checking the game against the printed page ---------- */
const BK = G.BOOK, BDIR = path.join(ROOT, 'docs/knowledge/book');
{ const b = [`# ${BK.author}, *${BK.title}* · ${BK.section[0]} / ${BK.section[1]}`, '', 'The book the game is built on, **used with permission**: the frame story of Almira\'s garden and its ten flower poems, Cebuano with the book\'s own English, as printed (pp. 12-35). Typed from the physical copy into `public/js/story/book.js`, which the game reads; this page is written from that file by `npm run manuscript`. How the game uses it: [../README.md](../README.md). How Alburo writes: [LANGUAGE.md](LANGUAGE.md).', '',
    `## ${BK.frame.title[0]} · ${BK.frame.title[1]}`, '', `*pp. ${BK.frame.pages[0].join('-')} (Cebuano), ${BK.frame.pages[1].join('-')} (English)*`, ''];
  BK.frame.ceb.forEach((p, i) => b.push(p, '', '> ' + BK.frame.en[i], ''));
  b.push('## The poems', '', '| Flower in the game | Poem | Scientific name | Pages |', '|---|---|---|---|'); BK.order.forEach(id => { const q = BK.poems[id]; b.push(`| ${cards[id] ? cards[id].ceb : id} | ${q.title}${q.ten ? ' / ' + q.ten : ''} | *${q.latin}* | ${q.page}, ${q.enPage} |`); }); b.push('');
  BK.order.forEach(id => { const q = BK.poems[id]; b.push(`### ${q.title}${q.ten ? ' · ' + q.ten : ''}`, `*${q.latin}* · pp. ${q.page} (Cebuano), ${q.enPage} (English)`, '', '<table><tr><td valign="top">', '', q.ceb.join('<br>\n'), '', '</td><td valign="top">', '', q.en.join('<br>\n'), '', '</td></tr></table>', ''); if (q.note && q.note[1]) b.push(q.note[1], ''); });
  files.push([path.join(BDIR, 'README.md'), b.join('\n').replace(/\n{3,}/g, '\n\n') + '\n']); }

/* ---------- the script: one page per chapter, as a screenplay (who speaks, the Cebuano they say, the English subtitle under it) ---------- */
const SDIR = path.join(ROOT, 'docs/knowledge/script'), KIND = { narration: 'narration', written: 'written in the journal', poem: 'poem', word: 'choice on screen', title: 'title on screen' };
const scenes = []; for (const l of out) { if (l.section) scenes.push({ title: l.section.replace(/ · $/, ''), lines: [] }); else if (scenes.length) scenes.at(-1).lines.push(l); }
const slug = t => t.split(' · ')[0].toLowerCase().normalize('NFD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');
const index = ['# The Garden of Almira · the script', '', 'What the player sees and hears, chapter by chapter: who speaks, what they say in Cebuano, and the English subtitle shown under it. Narration and journal pages are marked. Written by `npm run manuscript` from the game\'s own files, so it is always the game as it is: change the game, not these pages. To check the Cebuano line by line, use [../manuscript/manuscript-check.csv](../manuscript/manuscript-check.csv).', '', '| # | Scene | Lines |', '|---|---|---|'];
scenes.forEach((sc, i) => { const name = String(i).padStart(2, '0') + '-' + slug(sc.title) + '.md'; index.push(`| ${i} | [${sc.title}](${name}) | ${sc.lines.length} |`);
  const page = [`# ${sc.title}`, '', `[← all scenes](README.md)${i ? ` · [← ${scenes[i - 1].title.split(' · ')[0]}](${String(i - 1).padStart(2, '0')}-${slug(scenes[i - 1].title)}.md)` : ''}${scenes[i + 1] ? ` · [${scenes[i + 1].title.split(' · ')[0]} →](${String(i + 1).padStart(2, '0')}-${slug(scenes[i + 1].title)}.md)` : ''}`, '', sc.lines.length ? `${sc.lines.length} lines. Cebuano first, the English subtitle in italics under it.` : 'No lines of its own: what is said at the fiesta is in the fiesta scenes further on.', ''];
  for (const l of sc.lines) { const how = l.kind === 'spoken' ? '' : ` (${KIND[l.kind] || l.kind})`; page.push(`**${l.who === 'Narration' ? 'NARRATION' : l.who.toUpperCase()}**${how}  `, `${l.ceb}  `, `*${l.en}*`, ''); }
  files.push([path.join(SDIR, name), page.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n']); });
files.push([path.join(SDIR, 'README.md'), index.join('\n') + '\n']);
const keep = new Set(files.map(([f]) => f)), orphans = fs.existsSync(SDIR) ? fs.readdirSync(SDIR).map(f => path.join(SDIR, f)).filter(f => !keep.has(f)) : [];
const noEn = all.filter(l => l.ceb && !l.en && l.kind !== 'title' && !l.ceb.startsWith('(')), stale = files.filter(([f, t]) => !fs.existsSync(f) || fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') !== t).map(([f]) => path.relative(DIR, f)).concat(orphans.map(f => path.relative(DIR, f) + ' (no longer a scene)'));
if (process.argv.includes('--check')) {
  noEn.forEach(l => console.error(`✗ no English subtitle: ${l.who}: ${l.ceb}`)); if (stale.length) console.error(`✗ the manuscript is out of date (${stale.join(', ')}): run npm run manuscript`);
  if (noEn.length || stale.length) process.exit(1); console.log(`✓ manuscript is up to date (${all.length} lines, ${checked} checked by a Cebuano speaker${fixes ? ', ' + fixes + ' corrections waiting' : ''})`);
} else { fs.mkdirSync(SDIR, { recursive: true }); fs.mkdirSync(BDIR, { recursive: true }); orphans.forEach(f => fs.unlinkSync(f)); files.forEach(([f, t]) => fs.writeFileSync(f, t)); console.log(`${all.length} lines · ${all.filter(l => question(l.ceb)).length} with a question · ${noEn.length} without English`); noEn.forEach(l => console.log('  no English:', l.who, l.ceb)); }
