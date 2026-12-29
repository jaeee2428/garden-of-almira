/* Every Cebuano word the player must choose has its English on screen (public/js/story/story-words.js); no true and false choice read the same. */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const G = { INFO: {}, INFO_OTHER: {}, params: new URLSearchParams() }, ctx = vm.createContext({ G, window: {}, console });
for (const f of ['book', 'story-data', 'story-words']) vm.runInContext(fs.readFileSync(new URL(`../../public/js/story/${f}.js`, import.meta.url), 'utf8'), ctx);
const S = G.STORY, names = new Set(Object.values(S.pages).map(p => p.blanks[0][1]));
test('every word to choose has an English side', () => { const need = new Set(Object.values(S.decoys).flat()); for (const p of Object.values(S.pages)) { p.blanks.slice(1).forEach(b => need.add(b[1])); (p.clues || []).forEach(c => c.word && need.add(c.word)); if (p.traits) [...p.traits.yes, ...p.traits.no].forEach(w => need.add(w)); }
  const none = [...need].filter(w => !S.EN[w] && !names.has(w)); assert.equal(none.join(' | '), ''); });
test('for each flower, the true and false details read differently in English', () => { for (const [id, p] of Object.entries(S.pages)) if (p.traits) { const all = [...p.traits.yes, ...p.traits.no].map(w => S.EN[w]); assert.equal(new Set(all).size, all.length, id); } });
