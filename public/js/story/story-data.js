/* =====================================================================
   story/story-data.js - the story prototype's content (text only, no Babylon code)
   Loaded only with ?story=1. Cebuano lines are PLACEHOLDERS for a native speaker to check.
   Poems: Erlinda K. Alburo's text goes where POEM appears (used with her permission); none are written in her name.
   ===================================================================== */
(() => {
const S = G.STORY = {};
const POEM = '[ Balak ni Erlinda K. Alburo · ibutang dinhi ]';
S.POEM = POEM;

// one chapter = one day. u = time of day (0 Buntag … 1 Gabii)
S.chapters = [
  { id: 'prologue', n: 'Prologue · Hapon', title: 'Pag-uli', u: .5, line: ['Kaniadto, ako ang nagtudlo nimo sa ngalan sa mga bulak.', 'Long ago, I was the one who taught you the names of the flowers.'], goal: ['Ang unang pahina', 'the first page'], intro: [['Lola Almira', 'Ang unang pahina, ang sampaguita. Basaha, day.', 'The first page is the sampaguita. Read it, dear.'], ['Lola Almira', 'Lakaw-lakaw sa hardin. Paminaw sa mga tawo, simhota ang mga bulak.', 'Walk around the garden. Listen to people, smell the flowers.'], ['Lola Almira', 'Kon kompleto na ang pahina, pupha ang bulak ug dad-a diri kanako.', 'When the page is complete, pick the flower and bring it to me.'], ['Ikaw', 'Sige, La. Ako na ang bahala.', 'Okay, La. Leave it to me.']], outro: [['Lola Almira', 'Hapit na mosalop ang adlaw. Ugma sa buntag, mas klaro ang tanan.', 'The sun is about to set. Tomorrow morning everything will be clearer.'], ['Ikaw', 'Sige, La. Ugma sa buntag.', 'Okay, La. Tomorrow morning.']], pages: ['sampaguita'] },
  { id: 'I', n: 'Kapitulo I · Buntag', title: 'Ang nataran', u: .1, line: ['Sa buntag, klaro ang tanan. Para nimo, dili na para nako.', 'In the morning everything is clear. For you, not for me anymore.'], goal: ['Lima ka bulak sa nataran', 'five flowers of the yard'], memAt: 5, intro: [['Lola Almira', 'Maayong buntag, day. Nakatulog ka ba og maayo?', 'Good morning, dear. Did you sleep well?'], ['Ikaw', 'Oo, La. Ang manok ra ang nakamata nako.', 'Yes, La. Only the rooster woke me.'], ['Lola Almira', 'Kaon pa. Puto maya ug sikwate, sama sa imong gusto gamay pa ka.', 'Have some more. Puto maya and sikwate, the way you liked it when you were small.'], ['Ikaw', 'Lahi gyud ang sikwate dinhi, La. Sa siyudad, sa pakete ra.', 'The sikwate here is different, La. In the city it comes from a packet.'], ['Lola Almira', 'Tablea gikan sa merkado. Gigaling nako ganina sa kadlawon.', 'Tablea from the market. I ground it at dawn.'],
    ['Lola Almira', 'Karon, ang akong mata na ang dili makakita sa mga ugat.', 'Now it is my eyes that cannot see the veins anymore.'], ['Ikaw', 'Mao nga ania ko, La.', 'That is why I am here, La.'], ['Lola Almira', 'Karong buntag, ang mga bulak sa nataran. Lima ka pahina.', 'This morning, the flowers of the yard. Five pages.'], ['Lola Almira', 'Ang matag pahina adunay tigmo. Sulbara, sama sa atong gibuhat sauna.', 'Each page has a riddle. Solve it, like we used to.'], ['Ikaw', 'Unsa man ang una, La?', 'Which one is first, La?'], ['Lola Almira', 'Naa na sa imong journal ang unang pahina. Basaha una, unya pangita.', 'The first page is already in your journal. Read it first, then go looking.'], ['Lola Almira', 'Dad-a ang bayong. Kon init na kaayo, pahulay sa landong.', 'Take the bayong. If it gets too hot, rest in the shade.'], ['Ikaw', 'Sige, La. Mobalik ko sa udto.', 'Okay, La. I will be back by noon.']], door: ['Lola Almira', 'Amping, day! Ayaw kalimot og inom og tubig.', 'Take care, dear! Remember to drink some water.'], outro: [['Lola Almira', 'Lima na! Kapoy ka na? Kaon sa ta, udto na.', 'Five already! Tired? Let us eat, it is noon.']], pages: ['gumamela', 'santan', 'rosas', 'bogambilya', 'pukingan'], fresh: 'Bag-o: mga tigmo (riddles)' },
  { id: 'II', n: 'Kapitulo II · Udto', title: 'Lim-aw ug baybayon', u: .3, line: ['Kaon na ta. Unya na ang bulak.', "Let's eat first. The flowers can wait."], goal: ['Ang lim-aw ug ang baybayon', 'the pond and the shore'], intro: [['Lola Almira', 'Human sa kaon, adto sa lim-aw ug sa baybayon.', 'After lunch, go to the pond and the shore.'], ['Lola Almira', 'Pangutan-a si Nang Iday sa tubod. Daghan siyag nahibaloan.', 'Ask Nang Iday at the well. She knows a lot.'], ['Ikaw', 'Sige, La. Mobalik ra ko dayon.', 'Okay, La. I will be right back.']], outro: [['Lola Almira', 'Paminaw, ang radyo. Hapon na diay.', 'Listen, the radio. It is afternoon already.']], pages: ['liryo', 'canna', 'heliconia', 'orkidyas', 'kadena'], fresh: 'Bag-o: mga silingan (neighbours)' },
  { id: 'III', n: 'Kapitulo III · Hapon', title: 'Tambal', u: .52, line: ['Ang tambal dili lang tanom, day. Tawo pud.', 'A remedy is not only a plant, dear. It is people too.'], goal: ['Ang mga tambal', 'the remedies'], intro: [['Lola Almira', 'Karong hapon, ang mga tambal.', 'This afternoon, the remedies.'], ['Lola Almira', 'Ang uban nga bulak makaayo, ang uban makadaot. Hikapa, simhota, apan ayaw tilawi.', 'Some flowers heal, some harm. Touch them, smell them, but never taste.'], ['Ikaw', 'Bisan ang adelfa, La?', 'Even the adelfa, La?'], ['Lola Almira', 'Labi na ang adelfa.', 'Especially the adelfa.']], outro: [['Lola Almira', 'Ngitngit na. Ug murag mapalong na pud ang suga.', 'It is getting dark. And it looks like the lights will go out again.']], pages: ['kamia', 'ilangilang', 'tsampaka', 'adelfa'], fresh: 'Bag-o: humot ug hikap (scent and touch)' },
  { id: 'IV', n: 'Kapitulo IV · Gabii', title: 'Brownout', u: .93, line: ['Dili na ko makakita. Simhota, paminawa.', "I can't see anymore. Smell. Listen."], goal: ['Humot lang', 'scent only'], intro: [['Lola Almira', 'Brownout na pud. Naa kay suga, day?', 'Another brownout. Do you have a light, dear?'], ['Ikaw', 'Ang lamparilla, La.', 'The lamp, La.'], ['Lola Almira', 'Karon, pareho na ta. Ang humot ang imong mata.', 'Now we are the same. Scent is your eyes.'], ['Lola Almira', 'Pikita ang imong mata, ug simhota ang hangin.', 'Close your eyes, and smell the air.']], outro: [['Lola Almira', 'Nibalik na ang suga. Ugma na ang fiesta.', 'The lights are back. Tomorrow is the fiesta.']], pages: ['dama', 'kalachuchi', 'rosal'], fresh: 'Bag-o: humot lang (scent only) · hold O', brownout: true },
  { id: 'fiesta', n: 'Fiesta · Buntag', title: 'Pagmata', u: .12, line: ['Basaha, day. Gusto nakong madungog.', 'Read it to me, dear. I want to hear it.'], goal: ['Basaha kang Lola ang libro', 'read Lola the book'], intro: [], outro: [], pages: [] },
];

// clue kinds: lola (her page), tigmo (riddle), sense (near the plant), place (overheard at a landmark)
// blanks are always Ngalan / Kanus-a or Asa / Gamit. traits: what you can tell Lola (yes = true of the flower)
S.pages = {
  sampaguita: {
    note: ['Gagmay ug puti. Humot kaayo inig kilumkilom.', 'Small and white. Sweetest at dusk.'],
    tigmo: null,
    blanks: [['Ngalan', 'Sampaguita'], ['Gamit', 'kuwintas sa altar']],
    clues: [
      { kind: 'place', at: 'shrine', who: 'Ikaw', ceb: 'Sa krus, naay daang kuwintas sa gagmayng puting bulak.', en: 'At the roadside cross, an old garland of small white flowers.', word: 'kuwintas sa altar' },
      { kind: 'sense', ceb: 'Humot. Sama sa gihikay ni Lola sa iyang sabakan.', en: 'Sweet. Like the one Lola is threading in her lap.' },
    ],
    traits: { yes: ['puti', 'gagmay', 'humot inig kilumkilom', 'gihimong kuwintas'], no: ['pula', 'dako', 'walay humot'] },
    ask: { puti: ['Unsa may kolor, day?', 'What colour is it, dear?'], 'humot inig kilumkilom': ['Kanus-a man kini mohumot?', 'When does it smell sweetest?'] },
    after: [['Lola Almira', 'Ingon sila, sauna, duha ka tawo nagsaad: sumpa kita.', 'They say, long ago, two people made a vow: sumpa kita, I promise you.'],
            ['Lola Almira', 'Ug sa lubnganan, mituybo kining gagmayng puting bulak.', 'And on the grave grew this small white flower.'],
            ['Ikaw', 'Sumpa kita, La. Atong humanon ni.', "I promise, La. We'll finish this."]],
  },
  gumamela: {
    note: ['Pula ug dako, lima ka talulot. Sa buntag mobukad, sa gabii malaya na.', 'Red and big, five petals. It opens in the morning and is gone by night.'],
    tigmo: ['Payong nga pula, usa ra ka adlaw ang kinabuhi.', 'A red umbrella that lives for only one day.'],
    blanks: [['Ngalan', 'Gumamela'], ['Kanus-a', 'usa ra ka adlaw ang bukad'], ['Gamit', 'tapal sa hubag']],
    clues: [
      { kind: 'lola', word: 'usa ra ka adlaw ang bukad' },
      { kind: 'place', at: 'well', who: 'Nang Iday', ceb: 'Kadtong pula nga bulak sa koral, gidugmok, ipapilit sa hubag ni Bebe.', en: 'That red flower by the fence, crushed and pressed on Bebe’s boil.', word: 'tapal sa hubag' },
      { kind: 'sense', ceb: 'Lima ka dagkong talulot, ug taas nga lawas sa tunga.', en: 'Five big petals, and a long column in the middle.' },
    ],
    traits: { yes: ['pula', 'dako', 'lima ka talulot', 'usa ka adlaw'], no: ['puti', 'inig gabii', 'gagmay'] },
    ask: { pula: ['Unsa may kolor niya?', 'What colour is it?'], 'lima ka talulot': ['Pila may talulot?', 'How many petals?'] },
  },
  santan: {
    note: ['Ang mga bata mosuyop sa tam-is sa iyang gagmayng bulak, pauli gikan sa eskwelahan.', 'Children suck the sweet from its tiny flowers on the way home from school.'],
    tigmo: ['Usa ka bola nga gagmayng bituon, tam-is ang tiil.', 'A ball of tiny stars with sweet feet.'],
    blanks: [['Ngalan', 'Santan'], ['Asa', 'koral sa nataran'], ['Gamit', 'gamot sa sakit sa tiyan']],
    clues: [
      { kind: 'place', at: 'arch', who: 'Ikaw', ceb: 'Sa ganghaan, ang koral pula ug kahel, pundok-pundok.', en: 'At the gate the hedge is red and orange, in little clusters.', word: 'koral sa nataran' },
      { kind: 'place', at: 'kubo', who: 'Nang Iday', ceb: 'Ang gamot sa santan, akong gilaga para sa sakit sa tiyan ni Bebe.', en: 'I boil santan root when Bebe has a stomach ache.', word: 'gamot sa sakit sa tiyan' },
      { kind: 'sense', ceb: 'Pundok-pundok. Upat ka talulot matag usa.', en: 'Round clusters. Four petals on each little flower.' },
    ],
    traits: { yes: ['pundok-pundok', 'upat ka talulot', 'pula o kahel', 'tam-is'], no: ['puti', 'dako', 'humot kaayo'] },
    ask: { 'pundok-pundok': ['Usa ra ba ka bulak, o daghan nga nagpundok?', 'One flower, or many gathered together?'], 'upat ka talulot': ['Pila may talulot?', 'How many petals?'] },
  },
  dama: {
    note: ['Dili na nako makita, pero kahibalo ko kanus-a siya mobukad. Ang iyang alimyon para sa mga molakaw sa gabii.', "I can't see it anymore, but I know when it opens. Its perfume is for the ones who walk at night."],
    tigmo: ['Usa ka babaye nga mag-ayo-ayo ra kon mosalop na ang adlaw.', 'A lady who dresses up only when the sun goes down.'],
    blanks: [['Ngalan', 'Dama de Noche'], ['Kanus-a', 'mobukad inig gabii'], ['Gamit', 'alimyon ra, dili imnon']],
    clues: [
      { kind: 'lola', word: 'mobukad inig gabii' },
      { kind: 'place', at: 'shrine', who: 'Nang Iday', ceb: 'Simhota lang, day. Ayaw inma.', en: "Just smell it, dear. Don't drink it.", word: 'alimyon ra, dili imnon' },
      { kind: 'sense', ceb: 'Tam-is kaayo ang hangin dinhi. Gagmayng berde-puti nga tubo.', en: 'The air is so sweet here. Tiny greenish-white tubes.' },
    ],
    traits: { yes: ['humot inig gabii', 'berde-puti', 'morag tubo', 'gagmay'], no: ['pula', 'inig buntag', 'dako'] },
    ask: { 'humot inig gabii': ['Humot ba kini sa gabii o sa buntag?', 'Is it fragrant at night or in the morning?'], 'berde-puti': ['Unsa may kolor, day?', 'What colour is it, dear?'] },
  },
};
S.decoys = { Gamit: ['bula sa mga bata', 'tsaa sa hilanat'], Kanus: ['mobukad inig buntag'] };

// side tales: overheard, optional, written at the back of the journal
S.tales = {
  hens: { title: 'Ang Banog ug ang Himungaan', type: 'Pabula', chapter: 'I', src: 'Visayan · Cole, 1916', lines: [
    ['Bebe', 'Nang, nganong nagkutkot man ang mga manok?', 'Nang, why do the hens keep scratching?'],
    ['Nang Iday', 'Ingon sila, sauna, gihatagan sa banog og singsing ang himungaan.', 'They say, long ago, the hawk gave the hen a ring.'],
    ['Nang Iday', 'Gilabay kini sa himungaan. Mao nga hangtod karon, nangita gihapon sila.', 'The hen threw it away. So to this day, they are still looking for it.'],
    ['Bebe', 'Tabangan nako sila pangita!', "I'll help them look!"]] },
  pusong: { title: 'Juan Pusong', type: 'Sugilanon', chapter: 'II', src: 'Visayan · Hart & Hart, 1974', lines: [
    ['Radyo', '…ug si Juan Pusong mipahiyom. Gilimbongan na pud niya ang datu!', '…and Juan Pusong smiled. He has fooled the datu again!'],
    ['Ikaw', 'Hahaha. Kanang Pusong gyud, sama sa giingon ni Lola.', 'Hahaha. That Pusong, just like Lola says.']] },
  ilang: { title: 'Ang ilang-ilang', type: 'Alamat', chapter: 'III', src: 'Sevilla, 1908 · versions differ', lines: [
    ['Lola Almira', 'Kining kahoy sa ibabaw nato, ilang-ilang.', 'This tree above us is an ilang-ilang.'],
    ['Lola Almira', 'Ingon sila, adunay dalaga nga ginganlan og Ilang. Ang iyang hinigugma nagsige og tawag: Ilang, Ilang!', 'They say there was a girl named Ilang. The one who loved her kept calling: Ilang, Ilang!'],
    ['Lola Almira', 'Mao nga humot gihapon ang iyang ngalan.', 'That is why her name still smells sweet.']] },
  alitaptap: { title: 'Ang alitaptap', type: 'Alamat', chapter: 'IV', src: 'Eugenio, 1996 · versions differ', lines: [
    ['Bebe', 'La, ngitngit kaayo…', "La, it's so dark…"],
    ['Lola Almira', 'Ayaw kahadlok. Tan-awa, ang mga alitaptap.', "Don't be afraid. Look, the fireflies."],
    ['Lola Almira', 'Ingon sila, usa ka dalaga gikan sa langit ang mipili nga magpabilin dinhi.', 'They say a maiden from the sky chose to stay here.']] },
};

// the first meeting at the papag
S.prologue = [
  ['Ikaw', 'Lola! Mano po.', '(Ikaw takes her hand to bless)'],
  ['Lola Almira', 'Dako na man ka. Kahumot nimo og siyudad.', "You've grown. You smell like the city."],
  ['Lola Almira', 'Kini akong libro sa mga bulak. Wala na nako mahuman.', "This is my book of flowers. I couldn't finish it."],
  ['Lola Almira', 'Ikaw na ang akong mata.', 'You will be my eyes.'],
];
S.ending = [
  ['Ikaw', '(Ikaw reads the whole journal aloud, page by page)', ''],
  ['Lola Almira', POEM, '(Lola mouths the poems along)'],
  ['Lola Almira', 'Imo na ning hardin, day.', 'This garden is yours now, dear.'],
];

G.INFO_OTHER = G.INFO_OTHER || {};
G.INFO_OTHER.lola = { ceb: 'Lola Almira', sci: 'ang tag-iya sa hardin · the keeper of the garden', fact: 'A botanist who is losing her sight. Inspired by Erlinda K. Alburo’s Sinug-ang Hardin ni Almira.', color: '#c9a36b' };
})();
