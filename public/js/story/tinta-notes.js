/* =====================================================================
   story/tinta-notes.js - what TINTA knows besides remedies (G.APO.MORE, .GLOSS, .LOOK, .HOW): how each flower looks, smells and is called,
   the people, places and animals of the garden, how to play, and everyday Cebuano words.
   The flowers come from their own cards (flowers/<id>/card.js) and the things of the yard from data/lore.js, so nothing is written twice.
   A note here is found only when the question names it (names) and, for a flower, asks about that side of it (facet): it never pushes
   itself into an answer about a complaint. These notes are shown as they are written: no AI rewords them.
     { id, names: [..], facet?: 'look'|'scent'|'name'|'story'|'grow', plant?, title, say, pic?, land?, who?, steps?: [[heading, text, picture]], src }
   ===================================================================== */
{
const G = globalThis.G, A = G.APO, first = (s, n = 2) => (String(s).replace(/\s*(Click|Walk with)[^.]*\./g, '').match(/[^.!?]+[.!?]+/g) || [String(s)]).slice(0, n).join('').trim(), low = s => s[0].toLowerCase() + s.slice(1);
Object.assign(A.SRC, { game: { t: 'The garden itself: what the game shows (story/tinta-notes.js)' }, yard: { t: 'The garden’s cards about the yard (data/lore.js)' } });
const MORE = [];

/* ---------- the flowers: five sides of each card ---------- */
for (const [id, c] of Object.entries(G.INFO || {})) { const n = (A.PLANTS[id] || { n: c.ceb }).n, add = (facet, title, say) => say && MORE.push({ id: id + '-' + facet, plant: id, facet, title, say, src: ['card'], names: [] });
  add('look', 'How to know it', n + ': ' + low(c.look) + (/[.]$/.test(c.look) ? '' : '.'));
  add('scent', 'Its scent', /^none|^mostly none/.test(c.scent) ? n + ' has almost no scent. Look for it with your eyes.' : 'The scent of ' + n + ' is ' + c.scent + '.');
  add('name', 'Its names', n + (c.names.length ? ' is also called ' + c.names.join(', ') : '') + (c.names.length ? '. ' : ': ') + 'In English: ' + c.english + '. Botanists write ' + c.sci + ', of the ' + (String(c.family).match(/\(([^)]+)\)/) || [0, c.family])[1] + '.');
  add('story', 'What people remember', first(c.tradition, 3)); }

/* ---------- the things of the yard ---------- */
const YARD = { puso: ['puso', 'hanging rice'], candle: ['kandila', 'candle', 'candles'], shrine: ['krus', 'cross', 'shrine', 'roadside cross'], bangka: ['bangka', 'boat', 'outrigger'], mangga: ['mangga', 'mango', 'mangoes', 'mango tree'], kawayan: ['kawayan', 'bamboo'], bahaykubo: ['bahay kubo', 'kubo', 'nipa hut', 'hut'],
  tubod: ['atabay', 'well', 'tubod', 'old well'], duyan: ['duyan', 'hammock'], tapayan: ['tapayan', 'clay jar', 'jars', 'jar'], parol: ['parol', 'lantern', 'star lantern'], fairyring: ['uhong', 'mushroom', 'mushrooms'], hen: ['hen', 'manok', 'chicken', 'chickens'], rooster: ['rooster', 'tandang', 'sunoy'], iro: ['iro', 'dog', 'askal'], baka: ['baka', 'cow'], kabayo: ['kabayo', 'horse'],
  itik: ['itik', 'duck', 'ducks'], sisiw: ['sisiw', 'piso', 'chick', 'chicks'], maya: ['sparrow', 'maya bird', 'birds'], tagak: ['tagak', 'egret'], alibangbang: ['alibangbang', 'butterfly', 'butterflies'], gamugamo: ['gamu-gamo', 'moth', 'moths'] };
const LANDS = { shrine: 'shrine', bangka: 'boat', mangga: 'mango', kawayan: 'bamboo', bahaykubo: 'kubo', tubod: 'well', duyan: 'hammock' };
for (const [k, names] of Object.entries(YARD)) { const c = (G.INFO_OTHER || {})[k]; if (c) MORE.push({ id: 'yard-' + k, names, title: c.ceb, land: LANDS[k], say: c.ceb + ', ' + c.sci + '. ' + first(c.fact, 3), src: ['yard'] }); }

/* ---------- the people ---------- */
const P = (id, names, title, say, o = {}) => MORE.push({ id: 'who-' + id, names, title, say, who: id, src: ['game'], ...o });
P('ikaw', ['ikaw', 'who am i', 'myself'], 'Ikaw', 'That is you: the grandchild who grew up in the city and came home for the summer. Ikaw means “you” in Cebuano.');
P('lola', ['lola', 'lola almira', 'almira', 'grandmother'], 'Lola Almira', 'Lola Almira knows every flower in this garden, and her sight is leaving her. She wrote this book. You are her eyes now: find a flower, describe it to her, and she gives you its poem.', { steps: [['Who she is', 'Lola Almira is your grandmother. She learned the flowers from her own Lola Maya, and wrote them down in this book.', { person: 1 }], ['What is happening', 'Her sight is fading. The last pages of her book are still unfinished.', { thing: 'book' }], ['What you do for her', 'You look, she remembers. Find the clues, fill in the page, bring her the flower, and tell her what you see.', { thing: 'together' }]] });
P('iday', ['nang iday', 'iday'], 'Nang Iday', 'Nang Iday is the neighbour who helps with the washing and the hens. She hears everything, so she often holds a clue. She also knows old stories.');
P('bebe', ['bebe'], 'Bebe', 'Bebe is the little girl next door. She calls you Ate, wants to play, and notices flowers that others walk past.');
P('pilar', ['nang pilar', 'pilar'], 'Nang Pilar', 'Nang Pilar is the mananambal, the healer. Her shed stands past the pond, near the shore. She teaches which plant was used for what, and when to send someone to the doctor.', { land: 'shed' });
P('maya', ['lola maya'], 'Lola Maya', 'Lola Maya was Almira’s grandmother. She taught Almira what the flowers were for, and Almira wrote it down.', { who: null });
P('alburo', ['alburo', 'erlinda alburo', 'erlinda', 'poet', 'author', 'poems', 'poem'], 'Erlinda K. Alburo', 'The poems in this book are by Erlinda K. Alburo, a Cebuano poet and scholar, from her book Sinug-ang. They are used with her permission.', { who: null, thing: 'book' });

/* ---------- how to play, and what TINTA is ---------- */
const H = (id, names, title, say, o = {}) => MORE.push({ id: 'how-' + id, names, title, say, src: ['game'], ...o });
H('tinta', ['tinta', 'who are you', 'what are you', 'living ink', 'are you an ai', 'are you ai', 'robot'], 'TINTA', 'I am TINTA, the ink in Lola’s book. I keep what she and her sources wrote, and I draw it for you. I am not a person: rules find the notes, and an AI sometimes helps to word them. I always show where an answer comes from.',
  { thing: 'book', steps: [['What I keep', 'Notes about the garden’s plants, from Lola’s poems, healers interviewed in Cebu, plant records and the Department of Health.', { thing: 'book' }], ['How I answer', 'First I check for danger. Then I look for the notes that fit your words. If nothing is written, I say so.', { thing: 'healer' }], ['What I draw', 'The garden as it is now, with everyone’s footsteps. The more patients you help, the more the ink can show.', { land: 'house' }], ['What I am not', 'I am not a doctor. When it is serious, I send you to one.', { thing: 'clinic' }]] });
H('play', ['how do i play', 'how to play', 'what is this game', 'help me play', 'rules of the game'], 'How a page is finished', 'Each flower has a page. Find its clues, fill in the page, pick the flower, and tell Lola about it. Then she gives you its poem.',
  { thing: 'book', steps: [['Find the clues', 'Follow the marker. Some clues are places, some are people, some are a scent.', { land: 'well' }], ['Fill in the page', 'Open the book and choose “Today’s page”. Tap a word, then the line it belongs to.', { thing: 'book' }], ['Find the flower', 'Look for what the page describes. Hold O for Lola’s eyes: strong scents glow.', { plant: 'sampaguita' }], ['Bring it to Lola', 'Describe it to her: the colour, the size, the scent. When she knows it, the page is done.', { thing: 'together' }]] });
H('map', ['living map', 'the map', 'footprints', 'footsteps', 'map'], 'The living map', 'The map shows the garden as it is now. Footprints move when someone walks. Touch a name, a place or a flower, and the ink can lead you there.', { land: 'house' });
H('eyes', ['lolas eyes', 'lola eyes', 'mata ni lola', 'hold o'], 'Lola’s eyes', 'Hold O (or the eye button on a phone) to see as Lola does. The garden turns dim, and flowers with a strong scent glow.', { person: 1 });
H('patients', ['patient', 'patients', 'wake the ink', 'inks'], 'The patients', 'Someone in the village needs a remedy in every chapter. Choose the plant, the part and the way, as the healers did. Each one you help wakes a new ink on the map.', { thing: 'healer' });
H('save', ['save my game', 'save the game', 'progress', 'saved'], 'Saving', 'The garden remembers by itself, in this browser. If you log in with MANGOs from the menu, it follows you to another device.', { thing: 'book' });

/* ---------- everyday Cebuano: [Cebuano, English, other English words that mean it] ---------- */
A.GLOSS = [['salamat', 'thank you', 'thanks'], ['daghang salamat', 'thank you very much', 'many thanks'], ['maayong buntag', 'good morning'], ['maayong udto', 'good noon'], ['maayong hapon', 'good afternoon'], ['maayong gabii', 'good evening', 'good night'], ['kumusta', 'how are you', 'hello'], ['oo', 'yes'], ['dili', 'no'], ['palihug', 'please'], ['amping', 'take care', 'goodbye'],
  ['gihigugma ko ikaw', 'I love you'], ['apo', 'grandchild'], ['lola', 'grandmother'], ['lolo', 'grandfather'], ['bata', 'child'], ['higala', 'friend'], ['bulak', 'flower', 'flowers'], ['dahon', 'leaf', 'leaves'], ['gamot', 'root', 'roots'], ['kahoy', 'tree', 'wood'], ['tubig', 'water'], ['dagat', 'sea', 'ocean'], ['balay', 'house', 'home'], ['adlaw', 'sun', 'day'], ['bulan', 'moon', 'month'], ['bituon', 'star'], ['ulan', 'rain'], ['hangin', 'wind'],
  ['langgam', 'bird'], ['iro', 'dog'], ['iring', 'cat'], ['isda', 'fish'], ['humot', 'fragrant', 'sweet smelling'], ['pula', 'red'], ['puti', 'white'], ['dilaw', 'yellow'], ['lunhaw', 'green'], ['gamay', 'small'], ['dako', 'big'], ['nindot', 'beautiful', 'nice'], ['tabi', 'excuse me (said to the unseen)'], ['tambal', 'medicine', 'remedy'], ['doktor', 'doctor'], ['kasingkasing', 'heart'], ['mata', 'eye', 'eyes'], ['basa', 'to read', 'read'], ['sugilanon', 'story'], ['balak', 'poem', 'poetry']];

/* ---------- for the drawn lessons: the healers' plants that have no card, and each way of preparing, in steps ---------- */
A.LOOK = { lagundi: 'A shrub with leaves of five narrow fingers and spikes of small violet-blue flowers.', akapulko: 'A tall shrub with long feather leaves and upright yellow flower spikes, like candles.', bayabas: 'A small tree with smooth peeling bark, veined oval leaves and round green fruit.', gabon: 'A tall herb with soft, woolly leaves that smell of camphor.', mangagaw: 'A small hairy weed, low to the ground, with reddish stems and milky sap.', yerbabuena: 'A low mint that creeps along the ground, with small leaves that smell cool when rubbed.', tsaanggubat: 'A shrub with small, dark, rough leaves and tiny white flowers.' };
A.HOW = { pound: [['Wash it', 'The part is picked clean and washed.'], ['Pound it soft', 'It is pounded in a stone mortar until the juice comes out.'], ['Lay it on', 'The pulp is laid on the skin over the sore place. It is not eaten.']], boil: [['Wash it', 'The part is picked clean and washed.'], ['Boil it', 'It is boiled in clean water in a clay pot.'], ['Strain and cool it', 'The leaves are taken out, and the water is left to cool.']],
  steam: [['Boil the leaves', 'The leaves are boiled in a pot, set on a steady place.'], ['Breathe the steam', 'The sick person sits near it under a blanket and breathes. The water can scald, so children are kept away.']], rub: [['Take a little', 'Only the juice, the sap or the bruised leaf is used.'], ['Rub it on', 'It is rubbed on the skin or the hair, and never on the eyes.']] };
A.MORE = MORE;
}
