/* The flower cards, the yard's cards and TINTA's own notes, loaded the way the game loads them (plain scripts that fill G). */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const at = p => new URL('../../public/' + p, import.meta.url), run = p => (0, eval)(readFileSync(at(p), 'utf8'));
run('js/data/flowers.js'); for (const d of readdirSync(at('flowers'))) if (existsSync(at('flowers/' + d + '/card.js'))) run('flowers/' + d + '/card.js');
run('js/data/lore.js'); run('js/story/tinta-notes.js');
