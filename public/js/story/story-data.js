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
  { id: 'prologue', n: 'Prologue · Hapon', title: 'Pag-uli', ten: 'Coming home', u: .5, line: ['Kaniadto, ako ang nagtudlo nimo sa ngalan sa mga bulak.', 'Long ago, I was the one who taught you the names of the flowers.'], goal: ['Ang unang pahina', 'the first page'], intro: [['Lola Almira', 'Ang unang pahina, ang sampaguita. Basaha, day.', 'The first page is the sampaguita. Read it, dear.'], ['Lola Almira', 'Lakaw-lakaw sa hardin. Paminaw sa mga tawo, simhota ang mga bulak.', 'Walk around the garden. Listen to people, smell the flowers.'], ['Lola Almira', 'Kon kompleto na ang pahina, pupha ang bulak ug dad-a diri kanako.', 'When the page is complete, pick the flower and bring it to me.'], ['Ikaw', 'Sige, La. Ako na ang bahala.', 'Okay, La. Leave it to me.']], outro: [['Lola Almira', 'Hapit na mosalop ang adlaw. Ugma sa buntag, mas klaro ang tanan.', 'The sun is about to set. Tomorrow morning everything will be clearer.'], ['Ikaw', 'Sige, La. Ugma sa buntag.', 'Okay, La. Tomorrow morning.']], pages: ['sampaguita'] },
  { id: 'I', n: 'Kapitulo I · Buntag', title: 'Ang nataran', ten: 'The yard', u: .1, line: ['Sa buntag, klaro ang tanan. Para nimo, dili na para nako.', 'In the morning everything is clear. For you, not for me anymore.'], goal: ['Lima ka bulak sa nataran', 'five flowers of the yard'], memAt: 5, intro: [['Lola Almira', 'Maayong buntag, day. Nakatulog ka ba og maayo?', 'Good morning, dear. Did you sleep well?'], ['Ikaw', 'Oo, La. Ang manok ra ang nakamata nako.', 'Yes, La. Only the rooster woke me.'], ['Lola Almira', 'Kaon pa. Puto maya ug sikwate, sama sa imong gusto gamay pa ka.', 'Have some more. Puto maya and sikwate, the way you liked it when you were small.'], ['Ikaw', 'Lahi gyud ang sikwate dinhi, La. Sa siyudad, sa pakete ra.', 'The sikwate here is different, La. In the city it comes from a packet.'], ['Lola Almira', 'Tablea gikan sa merkado. Gigaling nako ganina sa kadlawon.', 'Tablea from the market. I ground it at dawn.'],
    ['Lola Almira', 'Karon, ang akong mata na ang dili makakita sa mga ugat.', 'Now it is my eyes that cannot see the veins anymore.'], ['Ikaw', 'Mao nga ania ko, La.', 'That is why I am here, La.'], ['Lola Almira', 'Karong buntag, ang mga bulak sa nataran. Lima ka pahina.', 'This morning, the flowers of the yard. Five pages.'], ['Lola Almira', 'Ang matag pahina adunay tigmo. Sulbara, sama sa atong gibuhat sauna.', 'Each page has a riddle. Solve it, like we used to.'], ['Ikaw', 'Unsa man ang una, La?', 'Which one is first, La?'], ['Lola Almira', 'Naa na sa imong journal ang unang pahina. Basaha una, unya pangita.', 'The first page is already in your journal. Read it first, then go looking.'], ['Lola Almira', 'Dad-a ang bayong. Kon init na kaayo, pahulay sa landong.', 'Take the bayong. If it gets too hot, rest in the shade.'], ['Ikaw', 'Sige, La. Mobalik ko sa udto.', 'Okay, La. I will be back by noon.']], door: ['Lola Almira', 'Amping, day! Ayaw kalimot og inom og tubig.', 'Take care, dear! Remember to drink some water.'], outro: [['Lola Almira', 'Lima na! Kapoy ka na? Kaon sa ta, udto na.', 'Five already! Tired? Let us eat, it is noon.']], pages: ['gumamela', 'santan', 'rosas', 'bogambilya', 'pukingan'], fresh: 'Bag-o: mga tigmo (riddles)' },
  { id: 'II', n: 'Kapitulo II · Udto', title: 'Lim-aw ug baybayon', ten: 'The pond and the shore', u: .3, line: ['Kaon na ta. Unya na ang bulak.', "Let's eat first. The flowers can wait."], goal: ['Ang lim-aw ug ang baybayon', 'the pond and the shore'], intro: [['Lola Almira', 'Human sa kaon, adto sa lim-aw ug sa baybayon.', 'After lunch, go to the pond and the shore.'], ['Lola Almira', 'Pangutan-a si Nang Iday sa tubod. Daghan siyag nahibaloan.', 'Ask Nang Iday at the well. She knows a lot.'], ['Ikaw', 'Sige, La. Mobalik ra ko dayon.', 'Okay, La. I will be right back.']], outro: [['Lola Almira', 'Paminaw, ang radyo. Hapon na diay.', 'Listen, the radio. It is afternoon already.']], pages: ['liryo', 'canna', 'heliconia', 'orkidyas', 'kadena'], fresh: 'Bag-o: mga silingan (neighbours)' },
  { id: 'III', n: 'Kapitulo III · Hapon', title: 'Tambal', ten: 'Remedies', u: .52, line: ['Ang tambal dili lang tanom, day. Tawo pud.', 'A remedy is not only a plant, dear. It is people too.'], goal: ['Ang mga tambal', 'the remedies'], intro: [['Lola Almira', 'Karong hapon, ang mga tambal.', 'This afternoon, the remedies.'], ['Lola Almira', 'Ang uban nga bulak makaayo, ang uban makadaot. Hikapa, simhota, apan ayaw tilawi.', 'Some flowers heal, some harm. Touch them, smell them, but never taste.'], ['Ikaw', 'Bisan ang adelfa, La?', 'Even the adelfa, La?'], ['Lola Almira', 'Labi na ang adelfa.', 'Especially the adelfa.']], outro: [['Lola Almira', 'Ngitngit na. Ug murag mapalong na pud ang suga.', 'It is getting dark. And it looks like the lights will go out again.']], pages: ['kamia', 'ilangilang', 'tsampaka', 'adelfa'], fresh: 'Bag-o: humot ug hikap (scent and touch)' },
  { id: 'IV', n: 'Kapitulo IV · Gabii', title: 'Brownout', ten: 'When the lights go out', u: .93, line: ['Dili na ko makakita. Simhota, paminawa.', "I can't see anymore. Smell. Listen."], goal: ['Humot lang', 'scent only'], intro: [['Lola Almira', 'Brownout na pud. Naa kay suga, day?', 'Another brownout. Do you have a light, dear?'], ['Ikaw', 'Ang lamparilla, La.', 'The lamp, La.'], ['Lola Almira', 'Karon, pareho na ta. Ang humot ang imong mata.', 'Now we are the same. Scent is your eyes.'], ['Lola Almira', 'Pikita ang imong mata, ug simhota ang hangin.', 'Close your eyes, and smell the air.']], outro: [['Lola Almira', 'Nibalik na ang suga. Ugma na ang fiesta.', 'The lights are back. Tomorrow is the fiesta.']], pages: ['dama', 'kalachuchi', 'rosal'], fresh: 'Bag-o: humot lang (scent only) · hold O', brownout: true },
  { id: 'fiesta', n: 'Fiesta · Buntag', title: 'Pagmata', ten: 'Awakening', u: .12, line: ['Basaha, day. Gusto nakong madungog.', 'Read it to me, dear. I want to hear it.'], goal: ['Kuwintas, unya ang libro', 'a garland, then the book'], intro: [], outro: [], pages: [], fresh: 'Bag-o: hikay og kuwintas (threading a garland)' },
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
// ---- the other fourteen pages (Dec 2026). Same shape as above; Cebuano lines are placeholders for a native speaker to check.
Object.assign(S.pages, {
  // Kapitulo I · the yard
  rosas: {
    note: ['Tunok sa tukog, pero humok ang talulot. Para kini sa Mahal nga Birhen kada Mayo.', 'Thorns on the stem, but soft petals. It is for the Virgin every May.'],
    tigmo: ['Gwapa kaayo apan nagdala og kutsilyo.', 'Very pretty, but she carries a knife.'],
    blanks: [['Ngalan', 'Rosas'], ['Kanus-a', 'Flores de Mayo'], ['Gamit', 'halad sa Birhen']],
    clues: [
      { kind: 'lola', word: 'Flores de Mayo' },
      { kind: 'place', at: 'shrine', who: 'Nang Iday', ceb: 'Sa Mayo, ang mga dalaga magdala og rosas diri sa krus para sa Birhen.', en: 'In May the young women bring roses here to the cross for the Virgin.', word: 'halad sa Birhen' },
      { kind: 'sense', ceb: 'Aray! Tunok. Ang talulot nagpatong-patong sama sa usa ka liko.', en: 'Ouch! A thorn. The petals are layered round and round like a spiral.' },
    ],
    traits: { yes: ['tunokon', 'patong-patong nga talulot', 'humot', 'halad sa Mayo'], no: ['walay tunok', 'usa ka adlaw ra', 'asul'] },
    ask: { tunokon: ['Unsa may naa sa iyang tukog?', 'What does its stem have?'], 'patong-patong nga talulot': ['Giunsa pagkahan-ay sa mga talulot?', 'How are the petals arranged?'] },
  },
  bogambilya: {
    note: ['Ang kolor dili talulot, day. Dahon kana nga nagpakaaron-ingnon. Ang tinuod nga bulak, gamay ug puti sa tunga.', "The colour is not petals, dear. Those are leaves pretending. The real flower is tiny and white in the middle."],
    tigmo: ['Papel nga pula sa koral, apan walay nagsulat.', 'Red paper on the fence, but nobody wrote on it.'],
    blanks: [['Ngalan', 'Bogambilya'], ['Asa', 'nagkatkat sa ganghaan'], ['Gamit', 'wala sa tambal sa mga lola']],
    clues: [
      { kind: 'place', at: 'arch', who: 'Ikaw', ceb: 'Sa ganghaan, nagkatkat ang usa ka tunokon nga baging, puno sa kolor nga morag papel.', en: 'Over the gate a thorny vine climbs, full of colour like paper.', word: 'nagkatkat sa ganghaan' },
      { kind: 'place', at: 'well', who: 'Nang Iday', ceb: 'Bogambilya? Nindot ra na tan-awon, day. Wala na sa tambal sa atong mga lola.', en: 'Bougainvillea? It is just pretty, dear. It was never in our grandmothers’ remedies.', word: 'wala sa tambal sa mga lola' },
      { kind: 'sense', ceb: 'Nipis kaayo, morag papel. Sa sulod, tulo ka gagmayng puting bulak.', en: 'So thin, like paper. Inside, three tiny white flowers.' },
    ],
    traits: { yes: ['morag papel', 'tunokon', 'nagkatkat', 'walay humot'], no: ['humot kaayo', 'naglutaw sa tubig', 'tambal sa hubag'] },
    ask: { 'morag papel': ['Unsa man ang pamati sa kolor nga bahin? Humok, o nipis?', 'What does the coloured part feel like? Soft, or thin?'], nagkatkat: ['Nagbarug ba siya, o nagkatkat?', 'Does it stand, or does it climb?'] },
    after: [['Lola Almira', 'Dili tanan nga nindot kay tambal. Maayo nga moingon ta: wala ko kahibalo.', 'Not everything beautiful is a remedy. It is good to say: I do not know.']],
  },
  pukingan: {
    note: ['Asul nga bulak sa baging, mokolor og asul sa bugas. Pigai og lemonsito, mahimong ube.', 'A blue flower on a vine that turns rice blue. Squeeze calamansi on it and it turns purple.'],
    tigmo: ['Langit nga gamay nga nagkatkat sa kawayan.', 'A small piece of sky climbing the bamboo stake.'],
    blanks: [['Ngalan', 'Pukingan'], ['Asa', 'sa kawayan tupad sa utanon'], ['Gamit', 'kolor sa puto']],
    clues: [
      { kind: 'place', at: 'kubo', who: 'Nang Iday', ceb: 'Ang asul nga bulak sa kawayan, akong ibutang sa puto. Asul kaayo ang mogawas!', en: 'The blue flower on the bamboo, I put it in the puto. It comes out so blue!', word: 'kolor sa puto' },
      { kind: 'place', at: 'kubo', who: 'Ikaw', ceb: 'Tupad sa utanon, may baging nga nagkatkat sa kawayan.', en: 'Beside the vegetables, a vine is climbing a bamboo stake.', word: 'sa kawayan tupad sa utanon' },
      { kind: 'sense', ceb: 'Usa ka dakong asul nga talulot, ug puti-dalag sa tunga.', en: 'One big blue petal, and a pale yellow-white centre.' },
    ],
    traits: { yes: ['asul', 'baging', 'usa ka dakong talulot', 'kolor sa pagkaon'], no: ['pula', 'kahoy', 'humot kaayo'] },
    ask: { asul: ['Unsa may kolor niya, day?', 'What colour is it, dear?'], baging: ['Kahoy ba, o baging?', 'Is it a tree, or a vine?'] },
    after: [['Lola Almira', 'Sulayi unya sa kusina. Asul, dayon lemonsito, ube na.', 'Try it later in the kitchen. Blue, then calamansi, purple.'], ['Ikaw', 'Salamangka, La!', 'Magic, La!'], ['Lola Almira', 'Dili, day. Kusina ra.', 'No, dear. Just the kitchen.']],
  },

  // Kapitulo II · the pond and the shore
  liryo: {
    note: ['Naglutaw sa lim-aw. Ang dahon lingin nga naay pikas. Moabli inig buntag, mopiyong inig hapon.', 'It floats on the pond. The leaf is round with a slit. It opens in the morning and closes in the afternoon.'],
    tigmo: ['Plato nga berde sa tubig, ug bituon sa ibabaw.', 'A green plate on the water, and a star on top.'],
    blanks: [['Ngalan', 'Liryo sa Tubig'], ['Asa', 'naglutaw sa lim-aw'], ['Gamit', 'tabi una sa tubig']],
    clues: [
      { kind: 'lola', word: 'naglutaw sa lim-aw' },
      { kind: 'place', at: 'well', who: 'Nang Iday', ceb: 'Inig duol nimo sa tubig, isulti una: tabi. Mangayo kag tugot.', en: 'When you go near water, say it first: tabi. Ask for permission.', word: 'tabi una sa tubig' },
      { kind: 'sense', ceb: 'Lingin nga dahon nga naglutaw, ug bulak nga morag bituon. Naay baki sa ilalom.', en: 'Round floating leaves, and a flower like a star. A frog underneath.' },
    ],
    traits: { yes: ['naglutaw', 'lingin nga dahon', 'morag bituon', 'sa lim-aw'], no: ['tunokon', 'nagkatkat', 'sa baybayon'] },
    ask: { naglutaw: ['Asa man siya nagpuyo? Sa yuta o sa tubig?', 'Where does it live? On land or on water?'], 'lingin nga dahon': ['Unsa may porma sa dahon?', 'What shape is the leaf?'] },
    after: [['Lola Almira', 'Tabi. Ang akong lola moingon niana bisan sa batang.', 'Tabi. My grandmother said it even to a fallen log.']],
  },
  canna: {
    note: ['Dagko ug lapad ang dahon, sama sa bugsay. Ang liso itom ug gahi sama sa bala.', 'Its leaves are big and broad, like paddles. The seeds are black and hard as shot.'],
    tigmo: ['Ang iyang liso, kuwintas sa mga bata.', 'Its seeds are the children’s necklace.'],
    blanks: [['Ngalan', 'Canna'], ['Asa', 'daplin sa agianan'], ['Gamit', 'liso nga kuwintas']],
    clues: [
      { kind: 'place', at: 'well', who: 'Bebe', ceb: 'Tan-awa akong kuwintas, Ate! Gikan sa itom nga liso sa pula nga bulak!', en: 'Look at my necklace, Ate! From the black seeds of the red flower!', word: 'liso nga kuwintas' },
      { kind: 'place', at: 'arch', who: 'Ikaw', ceb: 'Sa daplin sa agianan, mga tag-as nga tukog nga naay pula ug dalag nga bulak.', en: 'Along the path, tall stems with red and yellow flowers.', word: 'daplin sa agianan' },
      { kind: 'sense', ceb: 'Lapad kaayo ang dahon. Ang liso gahi kaayo, mosaba inig uyog.', en: 'Such broad leaves. The seeds are very hard and rattle when shaken.' },
    ],
    traits: { yes: ['lapad nga dahon', 'gahi nga liso', 'pula o dalag', 'tag-as nga tukog'], no: ['naglutaw', 'humot kaayo', 'gagmay nga dahon'] },
    ask: { 'gahi nga liso': ['Unsa man ang iyang liso? Humok o gahi?', 'What are its seeds like? Soft or hard?'], 'lapad nga dahon': ['Unsa ka dako ang dahon?', 'How big are the leaves?'] },
  },
  heliconia: {
    note: ['Morag kuko sa lagang, pula ug dalag. Bag-o ra kini sa atong mga nataran.', "Like a lobster's claws, red and yellow. It is new to our yards."],
    tigmo: ['Mga sakayan nga pula nga nagbitay, apan walay dagat.', 'Red boats hanging in a row, but no sea.'],
    blanks: [['Ngalan', 'Heliconia'], ['Asa', 'tupad sa saging'], ['Gamit', 'dekorasyon sa fiesta']],
    clues: [
      { kind: 'place', at: 'house', who: 'Nang Iday', ceb: 'Ugma-ugma, putlon nato ang pula nga kuko para sa simbahan sa fiesta.', en: 'One of these days we will cut the red claws for the church at the fiesta.', word: 'dekorasyon sa fiesta' },
      { kind: 'place', at: 'kubo', who: 'Ikaw', ceb: 'Tupad sa saging, may laing tanom nga sama og dahon, apan pula ang bulak.', en: 'Beside the bananas, another plant with the same leaves, but red flowers.', word: 'tupad sa saging' },
      { kind: 'sense', ceb: 'Gahi ug morag sakayan ang pula. Ang tinuod nga bulak natago sa sulod.', en: 'The red parts are stiff, like little boats. The real flowers hide inside.' },
    ],
    traits: { yes: ['morag kuko', 'pula ug dalag', 'dahon sama sa saging', 'walay humot'], no: ['puti', 'tunokon', 'naglutaw'] },
    ask: { 'morag kuko': ['Unsa man ang porma niya? Morag unsa?', 'What shape is it? Like what?'], 'dahon sama sa saging': ['Unsa man ang dahon? Sama sa unsa?', 'What are the leaves like?'] },
  },
  orkidyas: {
    note: ['Dili kini motubo sa yuta. Mokupot kini sa kahoy, ug ang gamot nagbitay sa hangin.', "It does not grow in the soil. It holds on to a tree, and its roots hang in the air."],
    tigmo: ['Kabayo-kabayo nga gikan sa kalasangan, natulog sa punoan.', 'A moth from the forest, asleep on a trunk.'],
    blanks: [['Ngalan', 'Orkidyas'], ['Asa', 'nagkupot sa punoan'], ['Gamit', 'ayaw kuhaa sa lasang']],
    clues: [
      { kind: 'lola', word: 'nagkupot sa punoan' },
      { kind: 'place', at: 'well', who: 'Nang Iday', ceb: 'Sauna, gikuha namo sila sa lasang. Karon dili na. Ang waling-waling, gibantayan na.', en: 'Long ago we took them from the forest. Not any more. The waling-waling is protected now.', word: 'ayaw kuhaa sa lasang' },
      { kind: 'sense', ceb: 'Abuhon nga gamot nga nagkupot sa panit sa kahoy. Ang bulak lapad, morag alibangbang.', en: 'Grey roots gripping the bark. The flowers are flat, like moths.' },
    ],
    traits: { yes: ['sa punoan', 'gamot sa hangin', 'morag kabayo-kabayo', 'walay yuta'], no: ['sa lim-aw', 'tunokon', 'baging sa koral'] },
    ask: { 'sa punoan': ['Asa man siya nagtubo?', 'Where does it grow?'], 'gamot sa hangin': ['Asa man ang iyang gamot?', 'Where are its roots?'] },
    after: [['Lola Almira', 'Higugmaa ang ihalas nga tanom pinaagi sa pagtanom, dili sa pagkuha.', 'Love a wild plant by growing it, not by taking it.']],
  },
  kadena: {
    note: ['Baging sa koral, gagmayng rosas nga morag kasingkasing. Ang ngalan, kadena sa gugma.', 'A vine on the fence, tiny pink hearts. Its name is the chain of love.'],
    tigmo: ['Kadena nga walay puthaw, gihigot ang duha ka balay.', 'A chain with no iron that ties two houses together.'],
    blanks: [['Ngalan', 'Kadena de Amor'], ['Asa', 'koral tali sa silingan'], ['Gamit', 'gihatag nga sanga']],
    clues: [
      { kind: 'place', at: 'arch', who: 'Ikaw', ceb: 'Sa ganghaan, rosas nga baging nga nagbitay sama sa kadena.', en: 'At the gate, a pink vine hanging like a chain.', word: 'koral tali sa silingan' },
      { kind: 'place', at: 'well', who: 'Nang Iday', ceb: 'Kana? Sanga ra kana nga gihatag sa imong Lola sa akong inahan. Karon naa na sa tibuok barangay.', en: 'That one? Just a cutting your Lola gave my mother. Now it is all over the barangay.', word: 'gihatag nga sanga' },
      { kind: 'sense', ceb: 'Gagmayng rosas nga bulak, morag kasingkasing. Ang dahon pud morag kasingkasing.', en: 'Tiny pink flowers, like hearts. Even the leaves are heart-shaped.' },
    ],
    traits: { yes: ['rosas', 'morag kasingkasing', 'baging', 'nagbitay'], no: ['asul', 'nagbarug', 'dagko nga bulak'] },
    ask: { 'morag kasingkasing': ['Unsa may porma sa mga bulak?', 'What shape are the flowers?'], rosas: ['Unsa may kolor?', 'What colour?'] },
    after: [['Lola Almira', 'Mao kana ang hardin, day. Mohatag ka og sanga, mobalik kini kanimo sa laing koral.', 'That is a garden, dear. You give a cutting, and it comes back to you over another fence.']],
  },

  // Kapitulo III · the remedies
  kamia: {
    note: ['Puti nga bulak nga morag alibangbang, humot inig hapon. Ig-agaw sa luy-a ang iyang gamot.', 'White flowers like butterflies, sweet in the afternoon. Its root is a cousin of ginger.'],
    tigmo: ['Alibangbang nga puti nga dili molupad, nagpuyo tupad sa tubig.', 'White butterflies that never fly away, living beside the water.'],
    blanks: [['Ngalan', 'Kamia'], ['Asa', 'basa nga suok tupad sa tubod'], ['Gamit', 'tuob sa sip-on']],
    clues: [
      { kind: 'lola', word: 'tuob sa sip-on' },
      { kind: 'place', at: 'well', who: 'Ikaw', ceb: 'Sa basa nga suok tupad sa tubod, tag-as nga tanom nga puti ang bulak.', en: 'In the wet corner by the well, tall plants with white flowers.', word: 'basa nga suok tupad sa tubod' },
      { kind: 'sense', ceb: 'Humot inig hapon. Puti nga talulot morag pako sa alibangbang. Ang gamot, baho og luy-a.', en: 'Sweet in the afternoon. White petals like butterfly wings. The root smells of ginger.' },
    ],
    traits: { yes: ['puti', 'morag alibangbang', 'humot inig hapon', 'gamot sama sa luy-a'], no: ['tunokon', 'pula', 'naglutaw'] },
    ask: { 'morag alibangbang': ['Unsa man ang porma sa bulak?', 'What shape is the flower?'], 'gamot sama sa luy-a': ['Unsa may baho sa gamot?', 'What does the root smell like?'] },
    after: [['Lola Almira', 'Ang tuob: pabukal, tabuni og habol, ginhawa. Sama sa gibuhat sa imong inahan nimo.', 'Tuob: boil it, cover yourself with a blanket, breathe. Like your mother did for you.']],
  },
  ilangilang: {
    note: ['Kahoy nga lumad dinhi. Ang bulak berde, unya modalag, ug mao na ang labing humot.', 'A tree born on these islands. The flowers are green, then turn yellow, and then they are sweetest.'],
    tigmo: ['Usa ka dalaga nga gitawag ug gitawag, hangtod nahimong humot.', 'A girl who was called and called until she became a scent.'],
    blanks: [['Ngalan', 'Ilang-ilang'], ['Kanus-a', 'pupha inig dalag sa buntag'], ['Gamit', 'lana sa hilot']],
    clues: [
      { kind: 'lola', word: 'pupha inig dalag sa buntag' },
      { kind: 'place', at: 'kubo', who: 'Nang Iday', ceb: 'Ang bulak sa ilang-ilang, isagol sa lana sa lubi. Mao kana among lana sa hilot.', en: 'Ilang-ilang flowers mixed into coconut oil. That is our oil for hilot.', word: 'lana sa hilot' },
      { kind: 'sense', ceb: 'Tag-as ug kulot ang talulot, berde-dalag, nagbitay. Bug-at ug tam-is ang humot.', en: 'Long curly petals, green-yellow, hanging down. A heavy, sweet scent.' },
    ],
    traits: { yes: ['kahoy', 'kulot nga talulot', 'dalag-berde', 'humot kaayo'], no: ['baging', 'asul', 'walay humot'] },
    ask: { 'kulot nga talulot': ['Unsa man ang porma sa mga talulot?', 'What shape are the petals?'], kahoy: ['Tanom ba, o kahoy?', 'A plant, or a tree?'] },
  },
  tsampaka: {
    note: ['Usa ka bulak, igo na para sa tibuok drawer. Dalag nga mahimong kahel.', 'One flower is enough for a whole drawer. Yellow turning orange.'],
    tigmo: ['Gamay nga suga nga dalag, ang iyang kahayag humot.', 'A small yellow lamp whose light is a scent.'],
    blanks: [['Ngalan', 'Tsampaka'], ['Asa', 'gamayng kahoy tupad sa balay'], ['Gamit', 'humot sa sinina']],
    clues: [
      { kind: 'place', at: 'house', who: 'Nang Iday', ceb: 'Ang imong Lola, mobutang og usa ka tsampaka sa baul. Humot gihapon ang iyang mga sinina.', en: 'Your Lola puts one champak flower in the chest. Her clothes still smell of it.', word: 'humot sa sinina' },
      { kind: 'place', at: 'house', who: 'Ikaw', ceb: 'Tupad sa balay, gamayng kahoy nga humot kaayo bisan layo pa.', en: 'Beside the house, a small tree you can smell from far away.', word: 'gamayng kahoy tupad sa balay' },
      { kind: 'sense', ceb: 'Usa ka bulak ra sa matag dahon. Daghang nipis nga talulot, dalag-kahel.', en: 'Just one flower at each leaf. Many narrow petals, yellow-orange.' },
    ],
    traits: { yes: ['dalag-kahel', 'humot kaayo', 'kahoy', 'nipis nga talulot'], no: ['asul', 'baging', 'walay humot'] },
    ask: { 'dalag-kahel': ['Unsa may kolor?', 'What colour?'], 'humot kaayo': ['Unsa may humot niya? Hinay o kusog?', 'How is its scent? Faint or strong?'] },
    after: [['Lola Almira', 'Sa akong kasal, naa koy tsampaka sa buhok.', 'At my wedding I had a champak in my hair.'], ['Ikaw', 'Wala ka ana gisulti nako, La.', 'You never told me that, La.'], ['Lola Almira', 'Karon gisulti na nako.', 'Now I have.']],
  },
  adelfa: {
    note: ['Nindot ug rosas, apan hilo ang tanan: dahon, bulak, duga, bisan ang aso.', 'Pretty and pink, but all of it is poison: leaf, flower, sap, even the smoke.'],
    tigmo: ['Gwapa nga silingan nga dili nimo hagkan.', 'A beautiful neighbour you must never kiss.'],
    blanks: [['Ngalan', 'Adelfa'], ['Asa', 'layo sa kusina'], ['Gamit', 'hilo, ayaw tilawi']],
    clues: [
      { kind: 'lola', word: 'hilo, ayaw tilawi' },
      { kind: 'place', at: 'kubo', who: 'Nang Iday', ceb: 'Ayaw gyud sunoga ang sanga sa adelfa sa abuhan, day. Bisan ang aso makadaot.', en: 'Never burn adelfa branches in the stove, dear. Even the smoke harms.', word: 'layo sa kusina' },
      { kind: 'sense', ceb: 'Tulo ka dahon sa matag lingin, nipis ug gahi. Ang bulak morag kitiran. (Ayaw hikapa ang duga.)', en: 'Three leaves to a whorl, narrow and stiff. Pinwheel flowers. (Don’t touch the sap.)' },
    ],
    traits: { yes: ['hilo', 'rosas o puti', 'dahon tulo-tulo', 'morag kitiran'], no: ['makaon', 'tsaa', 'naglutaw'] },
    ask: { hilo: ['Ug unsa ang pinakaimportante nga kinahanglan mahibaloan bahin niini?', 'And what is the most important thing to know about it?'], 'dahon tulo-tulo': ['Pila ka dahon sa matag lingin?', 'How many leaves in each ring?'] },
    after: [['Lola Almira', 'Ang pahimangno, gitudlo sama ka mainampingon sa tambal.', 'A warning is taught as carefully as a cure.'], ['Bebe', '(from afar) Lola! Pwede kaonon ang rosas nga bulak?', '(from afar) Lola! Can we eat the pink flower?'], ['Lola Almira', 'DILI!', 'NO!']],
  },

  // Kapitulo IV · scent only, in the brownout
  kalachuchi: {
    note: ['Sa simbahan ug sa sementeryo. Inig Undas, mao ni ang humot sa atong mga patay.', 'By the church and the cemetery. At Undas it is the scent of our dead.'],
    tigmo: ['Puti nga bituon nga may dalag nga kasingkasing, natulog tupad sa mga patay.', 'A white star with a yellow heart, asleep beside the dead.'],
    blanks: [['Ngalan', 'Kalachuchi'], ['Kanus-a', 'humot inig gabii'], ['Gamit', 'bulak sa Undas']],
    clues: [
      { kind: 'lola', word: 'humot inig gabii' },
      { kind: 'place', at: 'shrine', who: 'Ikaw', ceb: 'Ngitngit sa krus. Apan humot. Morag Undas, sa dihang naglimpyo mi sa lubnganan ni Lolo.', en: 'It is dark at the cross. But sweet. Like Undas, when we cleaned Lolo’s grave.', word: 'bulak sa Undas' },
      { kind: 'sense', ceb: 'Baga ug humok ang talulot, sama sa kandila. Lima, nagliko. Gatas ang duga, ayaw ihapid sa mata.', en: 'Thick, waxy petals, like a candle. Five, in a pinwheel. Milky sap, keep it from your eyes.' },
    ],
    traits: { yes: ['baga nga talulot', 'lima ka talulot', 'humot inig gabii', 'gatas nga duga'], no: ['tunokon', 'asul', 'naglutaw'] },
    ask: { 'baga nga talulot': ['Unsa ang pamati sa talulot sa imong tudlo?', 'How do the petals feel under your fingers?'], 'gatas nga duga': ['Unsa may mogawas kon mabali ang sanga?', 'What comes out if a twig breaks?'] },
    after: [['Lola Almira', 'Ang imong Lolo, ganahan kaayo ani. Mao nga gitanom nako dinhi, aron makita nako gikan sa bintana.', 'Your Lolo loved this one. That is why I planted it here, where I can see it from the window.'], ['Lola Almira', 'Bisan karon nga dili na ko makakita, mahibalo ko nga naa siya.', 'Even now that I cannot see, I know it is there.']],
  },
  rosal: {
    note: ['Puti, doble ang talulot, humot kaayo. Mahimong krema inig katigulang. Sama nako.', 'White, double petals, very sweet. It turns cream as it ages. Like me.'],
    tigmo: ['Puti nga sinina nga mahimong dalag sa paglabay sa adlaw.', 'A white dress that turns yellow as the days go by.'],
    blanks: [['Ngalan', 'Rosal'], ['Asa', 'tupad sa hagdan'], ['Gamit', 'korona sa paghinumdom']],
    clues: [
      { kind: 'place', at: 'house', who: 'Nang Iday', ceb: 'Sa lamay sa imong Lolo, rosal ang among korona. Humot ang tibuok balay.', en: 'At your Lolo’s wake, our wreath was rosal. The whole house smelled of it.', word: 'korona sa paghinumdom' },
      { kind: 'place', at: 'house', who: 'Ikaw', ceb: 'Sa ngitngit, tupad sa hagdan, ang humot. Didto siya.', en: 'In the dark, beside the stairs, the scent. It is there.', word: 'tupad sa hagdan' },
      { kind: 'sense', ceb: 'Hinay ug baga nga talulot, nagliko-liko. Ang dahon hamis ug mabaga.', en: 'Soft, thick petals, turning round and round. The leaves are glossy and thick.' },
    ],
    traits: { yes: ['puti o krema', 'doble nga talulot', 'humot kaayo', 'hamis nga dahon'], no: ['pula', 'walay humot', 'baging'] },
    ask: { 'doble nga talulot': ['Pila ka lut-od ang mga talulot?', 'How many layers of petals?'], 'puti o krema': ['Unsa may kolor, bisan sa ngitngit?', 'What colour is it, even in the dark?'] },
    after: [['Lola Almira', 'Itanom ang bulak nga gusto nimo nga ikahinumdom nimo, day.', 'Plant the flowers you want to be remembered by, dear.'], ['Ikaw', 'Rosal ug sampaguita, La. Para nimo.', 'Rosal and sampaguita, La. For you.']],
  },
});
S.decoys = { Gamit: ['bula sa mga bata', 'tsaa sa hilanat'], Kanus: ['mobukad inig buntag', 'inig ting-ulan'], Asa: ['sa bukid', 'sa baybayon'] };

// side tales: overheard, optional, written at the back of the journal
S.tales = {
  hens: { title: 'Ang Banog ug ang Himungaan', ten: 'The Hawk and the Hen', type: 'Pabula', chapter: 'I', src: 'Visayan · Cole, 1916', lines: [
    ['Bebe', 'Nang, nganong nagkutkot man ang mga manok?', 'Nang, why do the hens keep scratching?'],
    ['Nang Iday', 'Ingon sila, sauna, gihatagan sa banog og singsing ang himungaan.', 'They say, long ago, the hawk gave the hen a ring.'],
    ['Nang Iday', 'Gilabay kini sa himungaan. Mao nga hangtod karon, nangita gihapon sila.', 'The hen threw it away. So to this day, they are still looking for it.'],
    ['Bebe', 'Tabangan nako sila pangita!', "I'll help them look!"]] },
  pusong: { title: 'Juan Pusong', type: 'Sugilanon', chapter: 'II', src: 'Visayan · Hart & Hart, 1974', lines: [
    ['Radyo', '…ug si Juan Pusong mipahiyom. Gilimbongan na pud niya ang datu!', '…and Juan Pusong smiled. He has fooled the datu again!'],
    ['Ikaw', 'Hahaha. Kanang Pusong gyud, sama sa giingon ni Lola.', 'Hahaha. That Pusong, just like Lola says.']] },
  ilang: { title: 'Ang ilang-ilang', ten: 'The ilang-ilang', type: 'Alamat', chapter: 'III', src: 'Sevilla, 1908 · versions differ', lines: [
    ['Lola Almira', 'Kining kahoy sa ibabaw nato, ilang-ilang.', 'This tree above us is an ilang-ilang.'],
    ['Lola Almira', 'Ingon sila, adunay dalaga nga ginganlan og Ilang. Ang iyang hinigugma nagsige og tawag: Ilang, Ilang!', 'They say there was a girl named Ilang. The one who loved her kept calling: Ilang, Ilang!'],
    ['Lola Almira', 'Mao nga humot gihapon ang iyang ngalan.', 'That is why her name still smells sweet.']] },
  alitaptap: { title: 'Ang alitaptap', ten: 'The firefly', type: 'Alamat', chapter: 'IV', src: 'Eugenio, 1996 · versions differ', lines: [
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

// ---- the fiesta (Dec 2026): Lola's morning, the garland, reading her the book, the end
S.fiesta = {
  intro: [
    ['Lola Almira', 'Maayong buntag, day. Fiesta na! Nadungog nimo ang tambor sa plaza?', 'Good morning, dear. It is the fiesta! Do you hear the drums in the plaza?'],
    ['Ikaw', 'Oo, La. Pit Señor!', 'Yes, La. Pit Señor!'],
    ['Lola Almira', 'Pit Señor. Sa wala pa nimo basaha ang libro, hikayi una ko og kuwintas para sa Santo Niño.', 'Pit Señor. Before you read me the book, thread me a garland for the Santo Niño first.'],
    ['Lola Almira', 'Lima ka bulak. Humot, ug walay makadaot. Kahibalo na ka kon unsa.', 'Five flowers. Fragrant, and nothing that harms. You know which ones now.'],
  ],
  garland: {
    need: 5,
    ask: ['Lima ka bulak alang sa kuwintas. Humot, ug walay makadaot.', 'Five flowers for the garland. Fragrant, and nothing that harms. (pick 5, they are threaded in the order you choose)'],
    good: ['sampaguita', 'ilangilang', 'tsampaka', 'rosal', 'kamia', 'dama'],
    bad: {
      adelfa: ['Dili ang adelfa, day! Hilo kana, bisan sa kamot sa Santo Niño.', 'Not the adelfa, dear! It is poison, even in the Santo Niño’s hands.'],
      bogambilya: ['Nindot, apan walay humot, ug ang tunok mokawit sa hilo.', 'Pretty, but it has no scent, and the thorns catch the thread.'],
      heliconia: ['Gahi kaayo kana para sa hilo. Ibutang na lang sa plorera sa simbahan.', 'Too stiff for the thread. Put it in the church vase instead.'],
      kalachuchi: ['Ang iyang gatas mopilit sa imong kamot. Para kana sa Undas, dili sa fiesta.', 'Its milk sticks to your hands. That one is for Undas, not the fiesta.'],
    },
    done: [
      ['Lola Almira', 'Simhota! Mao kana ang humot sa fiesta sa akong pagkabata.', 'Smell it! That is the scent of the fiesta when I was a child.'],
      ['Lola Almira', 'Ihatag nato kang Nang Iday. Siya ang modala sa simbahan.', 'We will give it to Nang Iday. She will take it to the church.'],
      ['Nang Iday', 'Salamat, day. Matahum kaayo. Ang imong Lola nagtudlo nimo og maayo.', 'Thank you, dear. It is beautiful. Your Lola taught you well.'],
      ['Lola Almira', 'Karon, ang libro. Lingkod diri tupad nako.', 'Now, the book. Sit here beside me.'],
    ],
  },
  // reading the book: one line per page as Ikaw turns it, and what Lola says between them
  read: ['Ikaw', 'Pahina {n}. {name}. {line}', '(page {n}: {en})'],
  between: {
    5: ['Lola Almira', 'Ang nataran. Daw makita nako ang adlaw sa buntag.', 'The yard. I can almost see the morning sun.'],
    10: ['Lola Almira', 'Ang lim-aw. Tabi, tabi…', 'The pond. Tabi, tabi…'],
    14: ['Lola Almira', 'Ang mga tambal. Ug ang adelfa, ayaw kalimti.', 'The remedies. And the adelfa, never forget.'],
    17: ['Lola Almira', 'Ang gabii nga walay suga. Ikaw ang akong suga niadto.', 'The night without lights. You were my light then.'],
  },
  last: [
    ['Ikaw', 'Nahuman na, La. Napulog-walo ka pahina.', 'It is finished, La. Eighteen pages.'],
    ['Lola Almira', 'Dili kini nahuman, day. Nagsugod pa lang.', 'It is not finished, dear. It has only begun.'],
    ['Lola Almira', 'Ang libro dili akoa na. Ang hardin, dili na akoa. Imo na kini.', 'The book is not mine any more. The garden is not mine. It is yours now.'],
    ['Lola Almira', 'Kon moabot ang adlaw nga ikaw na ang dili makakita, kinsa man ang imong mata?', 'When the day comes that you cannot see, who will be your eyes?'],
    ['Ikaw', 'Tudloan nako sila, La. Sama sa pagtudlo nimo nako.', 'I will teach them, La. The way you taught me.'],
    ['Lola Almira', 'Mao na. Imo na ning hardin, day.', 'That is it. This garden is yours now, dear.'],
  ],
  epilogue: {
    title: 'Ang Hardin ni Almira', ten: 'The Garden of Almira',
    ceb: 'Ang mga bulak nga gitambal sa atong mga lola, nabuhi pa, kay adunay nakahinumdom.',
    en: 'The flowers our grandmothers healed with are still alive, because someone remembered.',
    note: 'Inspired by the title by Erlinda K. Alburo. Folk uses from public Philippine ethnobotany sources; not medical advice. Cebuano lines are placeholders for a native speaker to check. The poems are placeholders for Ma’am Alburo’s.',
  },
};

G.INFO_OTHER = G.INFO_OTHER || {};
G.INFO_OTHER.lola = { ceb: 'Lola Almira', sci: 'ang tag-iya sa hardin · the keeper of the garden', fact: 'A botanist who is losing her sight. Inspired by Erlinda K. Alburo’s Sinug-ang Hardin ni Almira.', color: '#c9a36b' };
})();
