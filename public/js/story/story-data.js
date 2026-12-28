/* =====================================================================
   story/story-data.js - the story's content (text only, no Babylon code)
   ANCHOR: Erlinda K. Alburo, "Sinug-ang: Bag-ong Haon", i. Mga Bulak sa Hardin (story/book.js, used with permission).
   The book's Almira is our Lola Almira: the garden where she still sees light as her sight dims, the colourful ones by the old well,
   the trees towards the high gate, the dama de noche by the azotea stairs, the kamya in the shade under it, the rosal for the Virgin of May,
   the bougainvillea last in the sprinkler's line, and no roses: the gardener's reddest rose, thrown away by her father, the day her sight
   began to dim. She wrote the flowers' uses down; her grandmother Lola Maya taught her. The chapters walk the garden in the book's order.
   Ten pages are the book's flowers (their poem is Alburo's, shown when the page is done). Rosas is the story's secret. Six more flowers
   that the book does not have are side pages, offered by the neighbours and the mananambal (chapter.side): take them or leave them.
   Cebuano lines that are not Alburo's are ours, for a native speaker to check (docs/knowledge/manuscript/manuscript-check.csv).
   ===================================================================== */
(() => {
const S = G.STORY = {};
const POEM = '[ Balak ni Erlinda K. Alburo ]';
S.POEM = POEM;

// one chapter = one day's part. u = time of day (0 Buntag … 1 Gabii). tale: the story Lola tells in the day's talk (karilyo, story/karilyo.js);
// optTale: an optional story somebody tells (by whom); iday: where Nang Iday works that day; side: pages somebody offers, not needed to go on
S.chapters = [
  { id: 'prologue', n: 'Prologue · Hapon', title: 'Pag-uli', ten: 'Coming home', u: .5, iday: 'shrine',
    line: ['Si Lola Maya ang nagtudlo nako sa ngalan sa mga bulak. Karon, ikaw na.', 'Lola Maya taught me the names of the flowers. Now it is your turn.'], goal: ['Ang unang pahina', 'the first page'],
    intro: [['Lola Almira', 'Ang unang pahina, ang sampaguita. Basaha, day.', 'The first page is the sampaguita. Read it, dear.'], ['Lola Almira', 'Lakaw-lakaw sa hardin. Paminaw sa mga tawo, simhota ang mga bulak.', 'Walk around the garden. Listen to people, smell the flowers.'], ['Lola Almira', 'Kon kompleto na ang pahina, pupha ang bulak ug dad-a diri kanako.', 'When the page is complete, pick the flower and bring it to me.'], ['Ikaw', 'Sige, La. Ako na ang bahala.', 'Okay, La. Leave it to me.']],
    outro: [['Lola Almira', 'Hapit na mosalop ang adlaw. Ugma sa buntag, sa karaang atabay ta magsugod.', 'The sun is about to set. Tomorrow morning we begin at the old well.'], ['Ikaw', 'Sige, La. Ugma sa buntag.', 'Okay, La. Tomorrow morning.']], pages: ['sampaguita'] },

  { id: 'I', n: 'Kapitulo I · Buntag', title: 'Ang karaang atabay', ten: 'The old well', u: .1, iday: 'well', optTale: 'sunoy',
    line: ['Dinhi niining hardin, makita nako ang kahayag bisan modulom akong mata.', 'Here in this garden I see light, even as my sight dims.'], goal: ['Ang mabulokon duol sa atabay', 'the colourful ones by the old well'], memAt: 5,
    intro: [['Lola Almira', 'Maayong buntag, day. Nakatulog ka ba og maayo?', 'Good morning, dear. Did you sleep well?'], ['Ikaw', 'Oo, La. Ang manok ra ang nakamata nako.', 'Yes, La. Only the rooster woke me.'], ['Lola Almira', 'Kaon pa. Puto maya ug sikwate, sama sa imong gusto gamay pa ka.', 'Have some more. Puto maya and sikwate, the way you liked it when you were small.'], ['Ikaw', 'Lahi gyud ang sikwate dinhi, La. Sa siyudad, sa pakete ra.', 'The sikwate here is different, La. In the city it comes from a packet.'], ['Lola Almira', 'Tablea gikan sa merkado. Gigaling nako ganina sa kadlawon.', 'Tablea from the market. I ground it at dawn.'],
      ['Lola Almira', 'Karon, ang akong mata na ang dili makakita sa mga ugat sa dahon.', 'Now it is my eyes that cannot see the veins of a leaf anymore.'], ['Ikaw', 'Mao nga ania ko, La.', 'That is why I am here, La.'],
      ['Lola Almira', 'Matag buntag sauna, motimba ko sa karaang atabay. Nagpaabot ang akong uhaw nga mga higala.', 'Every morning I used to draw water at the old well. My thirsty friends were waiting.'], ['Ikaw', 'Mga higala, La?', 'Friends, La?'],
      ['Lola Almira', 'Ang mga bulak, day. Ang mabulokon naglinya duol sa atabay: ang antulanga, ang adelfa, ang pukingan.', 'The flowers, dear. The colourful ones line up by the well: the hibiscus, the adelfa, the blue ternate.'],
      ['Lola Almira', 'Tulo ka pahina karong buntag. Ang matag pahina adunay tigmo, sama sa atong gibuhat sauna.', 'Three pages this morning. Each page has a riddle, like we used to.'], ['Ikaw', 'Unsa man ang una, La?', 'Which one is first, La?'], ['Lola Almira', 'Naa na sa imong journal ang unang pahina. Basaha una, unya pangita.', 'The first page is already in your journal. Read it first, then go looking.'], ['Lola Almira', 'Dad-a ang bayong. Kon init na kaayo, pahulay sa landong.', 'Take the bayong. If it gets too hot, rest in the shade.'], ['Ikaw', 'Sige, La. Mobalik ko sa udto.', 'Okay, La. I will be back by noon.']],
    door: ['Lola Almira', 'Amping, day! Ayaw kalimot og inom og tubig.', 'Take care, dear! Remember to drink some water.'],
    outro: [['Lola Almira', 'Tulo na! Ang akong mga higala sa atabay, nakaila na nimo.', 'Three already! My friends by the well know you now.'], ['Lola Almira', 'Kaon sa ta, udto na.', 'Let us eat, it is noon.']],
    pages: ['gumamela', 'adelfa', 'pukingan'], side: [{ id: 'santan', by: 'bebe', offer: [['Bebe', 'Ate! Kahibalo ka sa tam-is nga bulak sa koral? Tudloan tika!', 'Ate! Do you know the sweet flower in the hedge? I will show you!']] }],
    fresh: 'Bag-o: mga tigmo (riddles) · Bebe has a flower to show you' },

  { id: 'II', n: 'Kapitulo II · Udto', title: 'Ang habog nga ganghaan', ten: 'The high gate', u: .3, iday: 'arch', tale: 'binukot', optTale: 'pusong',
    line: ['Padulong sa habog nga ganghaan, ang mga kahoy nagpasigarbo sa ilang halad sa adlaw.', 'Towards the high gate, the trees show off their offering to the day.'], goal: ['Tulo ka kahoy sa ganghaan', 'three trees by the high gate'],
    intro: [['Lola Almira', 'Busog na ka? Karon, ang mga kahoy padulong sa habog nga ganghaan.', 'Full? Now, the trees on the way to the high gate.'], ['Lola Almira', 'Ang kalatsutsi, ang tsampaka, ang ylang-ylang. Habog sila; lisod kutloon.', 'The calachuchi, the champaca, the ylang-ylang. They are tall; hard to pick.'], ['Ikaw', 'Unsaon man nako pagkutlo, La?', 'How do I pick them then, La?'], ['Lola Almira', 'Ang sungkit, ang taas nga kawayan sa ganghaan. Hinay-hinay lang.', 'The sungkit, the long bamboo pole by the gate. Gently.'], ['Lola Almira', 'Sa Mayo, kini nga mga bulak ang among gibitay sa liog sa Birhen. Paminaw una, day. Usa ka sugilon.', 'In May, these were the flowers we hung around the Virgin\u2019s neck. Listen first, dear. A story.']],
    outro: [['Lola Almira', 'Pagkahumot sa imong kamot, day. Daw naa ko sa Flores de Mayo.', 'Your hands smell so sweet, dear. It is like being at the Flores de Mayo.'], ['Lola Almira', 'Karong hapon, adto ka sa baybayon. Naay tawo nga gusto nakong makaila nimo.', 'This afternoon, go to the shore. There is someone I want you to meet.']],
    pages: ['kalachuchi', 'tsampaka', 'ilangilang'], side: [{ id: 'kadena', by: 'iday', offer: [['Nang Iday', 'Day, nakita nimo ang rosas nga baging sa ganghaan? Naay istorya na. Gusto nimo isulat?', 'Dear, have you seen the pink vine on the gate? It has a story. Want to write it down?']] }],
    fresh: 'Bag-o: usa ka sugilon (a tale) · the sungkit for tall trees' },

  { id: 'III', n: 'Kapitulo III · Hapon', title: 'Ang mananambal', ten: 'The healer', u: .52, iday: 'kubo', optTale: 'bao',
    line: ['Ang tambal dili lang tanom, day. Tawo pud.', 'A remedy is not only a plant, dear. It is people too.'], goal: ['Si Nang Pilar sa baybayon', 'Nang Pilar by the shore'],
    intro: [['Lola Almira', 'Karong hapon, adto ka kang Nang Pilar, ang mananambal sa baybayon.', 'This afternoon, go to Nang Pilar, the healer by the shore.'], ['Ikaw', 'Mananambal, La? Dili ba doktor na man karon?', 'A healer, La? Isn\u2019t it doctors now?'], ['Lola Almira', 'Ang uban, sa reseta ra mosalig. Apan ang tambal sa atong mga lola, kinsa may mahinumdom kon wala tay isulat?', 'Some trust only the prescription. But our grandmothers\u2019 remedies, who will remember them if we write nothing down?'], ['Lola Almira', 'Ang iyang amahan, among hardinero kaniadto.', 'Her father was our gardener, long ago.'], ['Ikaw', 'Hardinero ninyo, La?', 'Your gardener, La?'], ['Lola Almira', '… Lakaw na, day. Siya na ang mosulti nimo. Ug ayaw kalimot og panabi sa mga punoan.', '… Go now, dear. She will tell you. And do not forget to say tabi to the trees.']],
    outro: [['Lola Almira', 'Ngitngit na. Ug murag mapalong na pud ang suga.', 'It is getting dark. And it looks like the lights will go out again.']],
    pages: ['rosas'], side: [
      { id: 'orkidyas', by: 'pilar', offer: [['Nang Pilar', 'Ang orkidyas sa akong punoan, wala sa libro ni Almira. Gusto ka nga isulat nato?', 'The orchid on my tree is not in Almira\u2019s book. Shall we write it down?']] },
      { id: 'liryo', by: 'pilar', offer: [['Nang Pilar', 'Sa lim-aw, ang liryo. Ang mga bata sa una, ang dahon ilang payong. Isulat ba nato?', 'In the pond, the lily. Children used its leaves as umbrellas. Shall we write it?']] },
      { id: 'canna', by: 'pilar', offer: [['Nang Pilar', 'Ang tikas-tikas sa daplin sa lim-aw: ang liso, gihimong rosaryo. Isulat?', 'The canna by the pond: its seeds were made into rosaries. Write it?']] },
      { id: 'heliconia', by: 'pilar', offer: [['Nang Pilar', 'Ang pula nga kuko sa langgam sa baybayon. Para sa simbahan sa fiesta. Isulat?', 'The red parrot\u2019s claw by the shore. For the church at the fiesta. Write it?']] }],
    fresh: 'Bag-o: si Nang Pilar ug ang iyang mga tambal (the healer and her remedies)' },

  { id: 'IV', n: 'Kapitulo IV · Gabii', title: 'Sa ilalom sa azotea', ten: 'Under the azotea', u: .93, brownout: true, flores: true, iday: 'house', tale: 'dama', optTale: 'alitaptap',
    line: ['Pagkalalim hanggapon, ilabi na sa pagtakdol sa bulan.', 'How lovely to breathe it in, under the full moon.'], goal: ['Humot lang', 'scent only'],
    intro: [['Lola Almira', 'Brownout na pud. Naa kay suga, day?', 'Another brownout. Do you have a light, dear?'], ['Ikaw', 'Ang lamparilla, La. Ug ang bulan, takdol.', 'The lamp, La. And the moon is full.'], ['Lola Almira', 'Karon, pareho na ta. Ang humot ang imong mata.', 'Now we are the same. Scent is your eyes.'], ['Lola Almira', 'Ang dama de noche sa hagdan sa azotea, mosayaw ang iyang humot hangtod sa lakbit nga dalan.', 'The dama de noche by the azotea stairs: its scent dances all the way to the next street.'], ['Lola Almira', 'Sa ilalom sa azotea, ang kamya, nagtago sa landong. Ug ang rosal, nagpaabot sa Birhen sa Mayo.', 'Under the azotea, the kamya hides in the shade. And the rosal waits for the Virgin of May.'], ['Lola Almira', 'Una, paminaw. Ang sugilon sa hara sa kagabhion.', 'First, listen. The tale of the queen of the night.']],
    outro: [['Lola Almira', 'Nibalik na ang suga. Apan sa kaadlawon, usa pa ka higala ang nagpaabot.', 'The lights are back. But at dawn, one more friend is waiting.']],
    pages: ['dama', 'kamia', 'rosal'], fresh: 'Bag-o: humot lang (scent only) · hold O · the Flores de Mayo' },

  { id: 'V', n: 'Kapitulo V · Kaadlawon', title: 'Ang bombil', ten: 'The bougainvillea', u: .04, iday: 'well', optTale: 'hens',
    water: ['gumamela', 'adelfa', 'pukingan', 'kalachuchi', 'tsampaka', 'ilangilang', 'dama', 'kamia', 'rosal', 'bogambilya'],   // the line, from the well to the gate (story.js > the watering round)
    line: ['Siya ang katapusan sa linya, ug siya ang mopabilin.', 'She is the last in the line, and she is the one who stays.'], goal: ['Ang katapusang punteriya sa rigadera', 'the last one the sprinkler reaches'],
    intro: [['Lola Almira', 'Kaadlawon na. Ikaw na ang magdala sa rigadera, day.', 'It is dawn. You carry the watering can now, dear.'], ['Lola Almira', 'Gikan sa atabay hangtod sa ganghaan: ang antulanga, ang adelfa, ang pukingan, ang mga kahoy…', 'From the well to the gate: the hibiscus, the adelfa, the blue ternate, the trees…'], ['Lola Almira', 'Ug ang bombil, katapusan. Makasugakod siya og usa ka semana nga walay inom.', 'And the bougainvillea, last. She can go a whole week without a drink.'], ['Ikaw', 'Mao diay nga siya ang katapusan, La.', 'So that is why she is last, La.'], ['Lola Almira', 'Tulo ra ka tanom matag puno sa rigadera. Balik sa atabay kon mahutdan.', 'The can waters three plants a fill. Back to the well when it runs dry.']],
    outro: [['Lola Almira', 'Nahuman na ang linya. Ugma, fiesta na.', 'The line is done. Tomorrow is the fiesta.']],
    pages: ['bogambilya'], fresh: 'Bag-o: ang rigadera (the watering can)' },

  { id: 'fiesta', n: 'Fiesta · Buntag', title: 'Pagmata', ten: 'Awakening', u: .12, iday: 'house', line: ['Basaha, day. Gusto nakong madungog.', 'Read it to me, dear. I want to hear it.'], goal: ['Kuwintas, unya ang libro', 'a garland, then the book'], intro: [], outro: [], pages: [], fresh: 'Bag-o: hikay og kuwintas (threading a garland)' },
];

// clue kinds: lola (her page), place (at a landmark, or what someone there says), sense (near the plant)
// blanks: Ngalan, then Kanus-a or Asa, then Gamit. traits: what you can tell Lola (yes = true of the flower). Facts of the ten book flowers are Alburo's.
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

  // ---- Kapitulo I · the old well: the colourful ones (Alburo: Antulanga, Adelfa, Pukingan)
  gumamela: {
    note: ['Antulanga, o gumamela. Ang pula, among ituson ug higupon sama sa tsa ni Lola Maya.', 'Antulanga, or gumamela. The red one we boiled and sipped like Lola Maya\u2019s tea.'],
    tigmo: ['Payong nga pula nga walay humot; inig salop sa adlaw, moduko sa kaulaw.', 'A red umbrella with no scent; when the sun sets she bows in shame.'],
    blanks: [['Ngalan', 'Gumamela'], ['Kanus-a', 'moduko inig salop sa adlaw'], ['Gamit', 'tsa gikan sa pula nga bulak']],
    clues: [
      { kind: 'lola', word: 'moduko inig salop sa adlaw' },
      { kind: 'place', at: 'well', who: 'Nang Iday', ceb: 'Ang pula nga antulanga, ituson ug higupon. Ang dalag, isagol sa sabon nga Perla, para sa bula ni Bebe.', en: 'The red antulanga, boiled and sipped. The yellow one, mixed with Perla soap, for Bebe\u2019s bubbles.', word: 'tsa gikan sa pula nga bulak' },
      { kind: 'sense', ceb: 'Walay humot. Lut-od ang pula nga talulot, ug taas ang lawas sa tunga.', en: 'No scent. The red one is layered, with a long column in the middle.' },
    ],
    traits: { yes: ['pula o dalag', 'walay humot', 'moduko inig salop', 'gihimong tsa'], no: ['humot kaayo', 'mobukad inig gabii', 'asul'] },
    ask: { 'walay humot': ['Humot ba siya, day?', 'Is she fragrant, dear?'], 'moduko inig salop': ['Unsa man siya inig salop sa adlaw?', 'What does she do when the sun sets?'] },
    after: [['Lola Almira', 'Ganinang udto, usa ka bangkiyod ang mituhak niya, unya milupad. Walay humot, matod pa.', 'At noon a wagtail pecked her, then flew away. No scent, it found.'],
            ['Lola Almira', 'Mao nga moduko siya inig salop. Giuhaw sa gugma nga wala ihatag.', 'That is why she bows at sunset. Thirsty for a love that was withheld.'],
            ['Ikaw', 'Ako na lang ang mobisita niya matag buntag, La.', 'Then I will visit her every morning, La.']],
  },
  adelfa: {
    note: ['Adelfa. Nindot ang kolor apan makahilo, labi na ang duga sa dahon ug sanga. Ayaw gyud tilawi.', 'Adelfa. Lovely colours, but poison, especially the sap of leaf and bough. Never taste it.'],
    tigmo: ['Gwapa sama sa rosas, apan ang buyog mailad: walay dugos sa iyang bisita.', 'Pretty as a rose, but the bee is fooled: no honey for her visitor.'],
    blanks: [['Ngalan', 'Adelfa'], ['Asa', 'bisan sa bato ug duol sa dagat'], ['Gamit', 'tan-awon ra, makahilo']],
    clues: [
      { kind: 'lola', word: 'tan-awon ra, makahilo' },
      { kind: 'place', at: 'well', who: 'Nang Iday', ceb: 'Dihang bag-o pa ang hardin, gipasidan-an ang imong Lola: ayaw tanom og adelfa, kay dili ka maminyo kuno!', en: 'When the garden was new, someone warned your Lola: don\u2019t plant adelfa, or you will never marry!' },
      { kind: 'place', at: 'arch', who: 'Ikaw', ceb: 'Bisan sa bato ug sa huyop sa dagat, namulak gihapon ang adelfa sa daplin sa koral.', en: 'Even on stones and in the sea wind, the adelfa still blooms along the wall.', word: 'bisan sa bato ug duol sa dagat' },
      { kind: 'sense', ceb: 'Rosas ug puti, pundok-pundok. Taas ug higpit ang dahon. Ayaw hikapa ang duga.', en: 'Pink and white clusters. Long narrow leaves. Don\u2019t touch the sap.' },
    ],
    traits: { yes: ['rosas o puti', 'makahilo', 'motubo bisan sa bato', 'walay dugos'], no: ['makaon', 'tambal sa hilantan', 'asul'] },
    ask: { makahilo: ['Makaon ba kini, day?', 'Can it be eaten, dear?'], 'motubo bisan sa bato': ['Asa man siya motubo?', 'Where does she grow?'] },
    after: [['Lola Almira', 'Dili maminyo? Ha! Naminyo ko, day. Ug ang adelfa ang nagbantay sa atong koral.', 'Never marry? Ha! I did, dear. And the adelfa has guarded our wall.'],
            ['Lola Almira', 'Nahibaw-an ba nimo? Siya ang unang bulak nga mituyhakaw human sa pagbomba sa Hiroshima.', 'Did you know? She was the first flower to sprout after the bombing of Hiroshima.'],
            ['Ikaw', 'Lig-on diay siya, La. Ug delikado.', 'So she is strong, La. And dangerous.'], ['Lola Almira', 'Sama sa daghang tawo, day.', 'Like many people, dear.']],
  },
  pukingan: {
    note: ['Pukingan. Mokamang sa basang yuta. Ang bulak, sagolan og tanglad o dugos: makapahulay sa kapoyon, makaalibyo sa kalimtanon.', 'Pukingan. She crawls on moist soil. Her flower, with lemongrass or honey, eases the tired and helps the forgetful.'],
    tigmo: ['Gamay nga langit nga mokamang sa basang yuta.', 'A little piece of sky crawling on wet ground.'],
    blanks: [['Ngalan', 'Pukingan'], ['Asa', 'mokamang sa basang yuta'], ['Gamit', 'tsa alang sa kalimtanon']],
    clues: [
      { kind: 'lola', word: 'tsa alang sa kalimtanon' },
      { kind: 'place', at: 'kubo', who: 'Nang Iday', ceb: 'Ang asul nga bulak, ibutang nako sa puto. Ug ang iyang bunga, makaon sama sa gisantes nga hilaw.', en: 'The blue flower, I put it in the puto. And her pods can be eaten like raw peas.' },
      { kind: 'place', at: 'kubo', who: 'Ikaw', ceb: 'Tupad sa kubo, basa ang yuta. Naay baging nga mokamang sa kawayan.', en: 'Beside the kubo the ground is wet. A vine is crawling up the bamboo.', word: 'mokamang sa basang yuta' },
      { kind: 'sense', ceb: 'Usa ka dakong talulot, lutong anyil. Usahay puti ang biyuos.', en: 'One big petal, deep indigo. Sometimes the buds are white.' },
    ],
    traits: { yes: ['asul', 'baging', 'tsa sa kalimtanon', 'makaon ang bunga'], no: ['pula', 'kahoy', 'makahilo'] },
    ask: { asul: ['Unsa may kolor niya, day?', 'What colour is she, dear?'], 'tsa sa kalimtanon': ['Unsa man ang iyang ayo?', 'What is she good for?'] },
    after: [['Lola Almira', 'Sa ubang dapit sa Asia, asul ang kan-on tungod niya. Ug pigai og lemonsito, mahimong ube.', 'Elsewhere in Asia she turns rice blue. And squeeze calamansi on it, it turns purple.'],
            ['Ikaw', 'Salamangka, La!', 'Magic, La!'],
            ['Lola Almira', 'Dili, day. Kusina ra. Himoi ko unya og tsa niini, ha? Basin mahinumdoman pa nako ang tanan.', 'No, dear. Just the kitchen. Make me tea from it later, will you? Maybe I will still remember everything.']],
  },

  // ---- Kapitulo II · the high gate: the trees (Alburo: Kalatsutsi, Tsampaka, Ylang-Ylang)
  kalachuchi: {
    note: ['Kalatsutsi. Sa gabii, ang anunugba mobalhin-balhin sa iyang kapildi, nangita sa katam-is nga mohaum sa iyang humot.', 'Calachuchi. At night the moth flits about, failing to find a sweetness to match her scent.'],
    tigmo: ['Kwintas sa turista; sa tuong dunggan, wala pay trato.', 'A tourist\u2019s necklace; behind the right ear, no sweetheart yet.'],
    blanks: [['Ngalan', 'Kalachuchi'], ['Kanus-a', 'humot inig gabii, walay dugos'], ['Gamit', 'duga sa katol, panit sa ngipon']],
    clues: [
      { kind: 'lola', word: 'humot inig gabii, walay dugos' },
      { kind: 'place', at: 'arch', who: 'Nang Iday', ceb: 'Ang duga sa kalatsutsi, ipahid sa katol. Ang dahon, ihabak sa hubag. Ang panit, pabukalan alang sa lagos ug ngipon nga gaul-ol.', en: 'Calachuchi sap goes on itches. The leaf is laid on boils. The bark, boiled, for swollen gums and toothache.', word: 'duga sa katol, panit sa ngipon' },
      { kind: 'sense', ceb: 'Lima ka talulot nga nagtuyok, puti ug dalag sa tunga. Mabaga ug humok, sama sa kandila.', en: 'Five petals in a pinwheel, white with yellow at the heart. Thick and soft, like wax.' },
    ],
    traits: { yes: ['lima ka talulot nga nagtuyok', 'puti ug dalag', 'humot', 'gihimong kwintas'], no: ['asul', 'walay humot', 'baging'] },
    ask: { 'lima ka talulot nga nagtuyok': ['Unsaon man pagkahan-ay sa iyang talulot?', 'How are her petals arranged?'], humot: ['Humot ba siya?', 'Is she fragrant?'] },
    after: [['Lola Almira', 'Sa Hawaii kuno, ang mosipit niini sa tuong dunggan, wala pay trato.', 'In Hawaii, they say, whoever wears it behind the right ear has no sweetheart yet.'],
            ['Ikaw', 'Ug sa wala, La?', 'And on the left, La?'],
            ['Lola Almira', 'Naa nay gisaaran. Asa man nimo isipit, day?', 'Someone is already promised. So where will you tuck yours, dear?'],
            ['Ikaw', 'Sa bayong lang, La!', 'In the bayong, La!']],
  },
  tsampaka: {
    note: ['Tsampaka. Ang alimyon makapakalma sa nabalaka o bug-at og dughan. Ang duga, ihidhid ni Lola Maya sa buhok kon mabughat.', 'Champaca. Her fragrance calms the anxious and the heavy of heart. Lola Maya rubbed her sap on the hair to ward off a relapse.'],
    tigmo: ['Kahel nga kandila sa kahoy, ang Birhen ang nagsul-ob.', 'Orange candles on a tree, worn by the Virgin.'],
    blanks: [['Ngalan', 'Tsampaka'], ['Asa', 'sa liog sa Birhen Maria'], ['Gamit', 'ipahid sa buhok kon mabughat']],
    clues: [
      { kind: 'lola', word: 'ipahid sa buhok kon mabughat' },
      { kind: 'place', at: 'shrine', who: 'Ikaw', ceb: 'Sa krus, may daang kwintas sa kahel nga bulak. Humot gihapon bisan laya na.', en: 'At the cross, an old garland of orange flowers. Still fragrant though withered.', word: 'sa liog sa Birhen Maria' },
      { kind: 'sense', ceb: 'Taas ug nipis nga kahel nga talulot. Humot kaayo, morag pahumot sa siyudad.', en: 'Long thin orange petals. So fragrant, like a city perfume.' },
    ],
    traits: { yes: ['kahel', 'humot kaayo', 'makapakalma', 'kwintas sa Birhen'], no: ['walay humot', 'makahilo', 'baging'] },
    ask: { kahel: ['Unsa may kolor niya?', 'What colour is she?'], makapakalma: ['Unsa may mabuhat sa iyang humot?', 'What does her scent do?'] },
    after: [['Lola Almira', 'Ang mahalong pahumot sa Paris, gikan kuno niini. Joy ang ngalan.', 'They say an expensive Paris perfume comes from her. Joy, it is called.'],
            ['Lola Almira', 'Ug ilalom sa iyang punoan, nakaabot si Buddha sa bulahanong kahimtang.', 'And under her tree, Buddha reached the blessed state.'],
            ['Lola Almira', 'Lingkod sa ta diri gamay, day. Ginhawa.', 'Let us sit here a little, dear. Breathe.']],
  },
  ilangilang: {
    note: ['Ylang-ylang. Lisod kutloon kay habog ang punoan. Ang lana, alang sa alta presyon.', 'Ylang-ylang. Hard to pick, the tree is tall. Her oil is for high blood pressure.'],
    tigmo: ['Bitoon sa dagat nga nagbitay sa kahoy, nagduko kanunay.', 'A starfish hanging in a tree, forever bowing.'],
    blanks: [['Ngalan', 'Ilang-ilang'], ['Asa', 'habog nga punoan sa ganghaan'], ['Gamit', 'lana alang sa alta presyon']],
    clues: [
      { kind: 'lola', word: 'lana alang sa alta presyon' },
      { kind: 'place', at: 'arch', who: 'Ikaw', ceb: 'Sa ganghaan, usa ka habog nga kahoy. Nagbitay ang dalag-berde nga bulak sama sa bitoon sa dagat.', en: 'By the gate, a tall tree. Yellow-green flowers hang like starfish.', word: 'habog nga punoan sa ganghaan' },
      { kind: 'sense', ceb: 'Taas ug nipis nga talulot nga nagduko. Dalag-berde. Humot nga dili malimtan.', en: 'Long thin petals that droop. Yellow-green. A scent you do not forget.' },
    ],
    traits: { yes: ['morag bitoon sa dagat', 'nagduko', 'dalag-berde', 'habog nga kahoy'], no: ['pula', 'baging', 'walay humot'] },
    ask: { nagduko: ['Unsa man ang iyang talulot, nagtindog o nagduko?', 'Do her petals stand up, or bow?'], 'morag bitoon sa dagat': ['Unsa may dagway niya?', 'What does she look like?'] },
    after: [['Lola Almira', 'Ipasipit nako ni sa panid sa akong libro, day.', 'I will tuck this between the pages of my book, dear.'],
            ['Lola Almira', 'Aron inigpakli, masinati ang alimyon, ug lami ipadayon ang basa.', 'So when the page turns, the scent is there, and the reading goes on sweetly.']],
  },

  // ---- Kapitulo III · the healer: the rose, the garden's secret (Alburo's frame story)
  rosas: {
    note: ['(Walay sulat. Usa ka uga nga talulot nga pula ang naipit sa panid.)', '(Nothing is written. A dried red petal is pressed between the pages.)'],
    tigmo: ['Ang kinapulahan, nga wala gayod moabot sa akong kamot.', 'The reddest one, that never reached my hand.'],
    blanks: [['Ngalan', 'Rosas'], ['Asa', 'sa tanaman ni Nang Pilar'], ['Gamit', 'halad nga gilabay']],
    clues: [
      { kind: 'place', at: 'tambalan', who: 'Nang Pilar', ceb: 'Ang akong amahan, hardinero ni Almira. Usa ka adlaw, gihatagan niya siya sa kinapulahang rosas nga iyang nakit-an. Gipabalibag sa amahan ni Almira.', en: 'My father was Almira\u2019s gardener. One day he offered her the reddest rose he had ever found. Almira\u2019s father had it thrown away.', word: 'halad nga gilabay' },
      { kind: 'place', at: 'tambalan', who: 'Ikaw', ceb: 'Sa likod sa payag ni Nang Pilar, mga paso sa pula nga rosas.', en: 'Behind Nang Pilar\u2019s hut, pots of red roses.', word: 'sa tanaman ni Nang Pilar' },
      { kind: 'sense', ceb: 'Aray, tunok! Ang talulot nagpatong-patong, pula kaayo, humot.', en: 'Ouch, a thorn! The petals layered round and round, so red, fragrant.' },
    ],
    traits: { yes: ['pula kaayo', 'tunokon', 'patong-patong nga talulot', 'humot'], no: ['walay tunok', 'asul', 'mobukad inig gabii'] },
    ask: { 'pula kaayo': ['Unsa may kolor, day? Ingna ko.', 'What colour is it, dear? Tell me.'], tunokon: ['Unsa may naa sa iyang tukog?', 'What is on her stem?'] },
    memory: 'rosas',
    after: [['Lola Almira', '… Rosas.', '… A rose.'],
            ['Lola Almira', 'Kinse anyos ko. Gihatag niya kini nako, tupad sa atabay.', 'I was fifteen. He gave it to me, beside the well.'],
            ['Lola Almira', 'Gipabalibag ni Papa. Ug sukad niadto, nagsugod pagdulom akong panan-aw.', 'Papa had it thrown away. And from then on, my sight began to dim.'],
            ['Ikaw', 'La…', 'La…'],
            ['Lola Almira', 'Dili na ko masuko, day. Dugay na kaayo. Ibutang ni nato sa akong lamesa.', 'I am not angry any more, dear. It was so long ago. Let us put it on my table.'],
            ['Lola Almira', 'Ug ugma, itanom nato ang iyang sanga. Mobalik ang rosas sa hardin ni Almira.', 'And tomorrow we plant a cutting. The rose comes back to Almira\u2019s garden.']],
  },

  // ---- Kapitulo IV · under the azotea, by night (Alburo: Dama de Noche, Kamya, Rosal)
  dama: {
    note: ['Dama de noche. Bisag walay laing ayo, igo na ang iyang humot. Mosugod igsalop sa adlaw, mohunong igbidlisiw.', 'Dama de noche. No other use, but her scent is enough. It starts at sunset and stops at daybreak.'],
    tigmo: ['Usa ka babaye nga mag-ayo-ayo ra kon mosalop na ang adlaw.', 'A lady who dresses up only when the sun goes down.'],
    blanks: [['Ngalan', 'Dama de Noche'], ['Asa', 'tungod sa hagdan sa azotea'], ['Gamit', 'humot ra, walay laing ayo']],
    clues: [
      { kind: 'lola', word: 'humot ra, walay laing ayo' },
      { kind: 'place', at: 'house', who: 'Ikaw', ceb: 'Sa hagdan sa azotea, tam-is kaayo ang hangin. Mosayaw ang humot padulong sa dalan.', en: 'By the azotea stairs the air is so sweet. The scent dances out towards the street.', word: 'tungod sa hagdan sa azotea' },
      { kind: 'sense', ceb: 'Gagmayng berde-puti nga tubo, pundok-pundok. Ang humot, mas kusog sa ngitngit.', en: 'Tiny greenish-white tubes in bunches. The scent is stronger in the dark.' },
    ],
    traits: { yes: ['humot inig gabii', 'berde-puti', 'morag tubo', 'gagmay'], no: ['pula', 'inig buntag', 'tambal sa hubag'] },
    ask: { 'humot inig gabii': ['Humot ba kini sa gabii o sa buntag?', 'Is it fragrant at night or in the morning?'], 'berde-puti': ['Unsa may kolor, day?', 'What colour is it, dear?'] },
    after: [['Lola Almira', 'Hara sa kagabhion. Mao ang buot ipasabot sa iyang ngalan.', 'Queen of the night. That is what her name means.'],
            ['Lola Almira', 'Bisan dili ko na makakita, kahibalo ko kanus-a siya momata.', 'Even though I cannot see, I know when she wakes.']],
  },
  kamia: {
    note: ['Kamya. Nagtago sa landong ug sa lapokon nga yuta, puti sama sa multo sa gabii. Halad namo sa Flores sa una.', 'Kamya. Hiding in the shade and the mud, white as a ghost at night. Our Flores offering long ago.'],
    tigmo: ['Alibangbang nga puti nga natulog sa lapok.', 'A white butterfly asleep in the mud.'],
    blanks: [['Ngalan', 'Kamia'], ['Asa', 'sa landong ilalom sa azotea'], ['Gamit', 'halad sa altar ni Maria']],
    clues: [
      { kind: 'lola', word: 'halad sa altar ni Maria' },
      { kind: 'place', at: 'house', who: 'Ikaw', ceb: 'Ilalom sa azotea, basa ug ngitngit. Naay puti nga humot nga hapit matabonan sa dama de noche.', en: 'Under the azotea it is damp and dark. A white scent, almost drowned by the dama de noche.', word: 'sa landong ilalom sa azotea' },
      { kind: 'sense', ceb: 'Morag alibangbang ang dagway. Lunsay puti, humot.', en: 'Shaped like a butterfly. Pure white, fragrant.' },
    ],
    traits: { yes: ['puti', 'morag alibangbang', 'sa landong', 'humot'], no: ['pula', 'sa init sa adlaw', 'walay humot'] },
    ask: { 'morag alibangbang': ['Unsa may dagway sa bulak?', 'What does the flower look like?'], 'sa landong': ['Asa man siya nagtago?', 'Where does she hide?'] },
    after: [['Lola Almira', 'Sa Cuba, mariposa ang iyang ngalan. Sa iyang gihay kuno gitago ang mga mensahe sa rebolusyon.', 'In Cuba she is called mariposa. They say messages of the revolution were hidden in her petals.'],
            ['Lola Almira', 'Karon, ang mga bata wala na makaila niya. Sa libro ug kalendaryo na lang siya mabuhi.', 'Now the children no longer know her. She lives on only in books and calendars.'],
            ['Ikaw', 'Ug sa imong libro, La.', 'And in your book, La.']],
  },
  rosal: {
    note: ['Rosal. Mahumot. Ayaw ibulad sa adlaw, ayaw tagaig tubig sa gripo. Matod ni Lola Maya, makaayo sa hilantan.', 'Rosal. Fragrant. Don\u2019t put her in the sun, don\u2019t give her tap water. Lola Maya said she cures fever.'],
    tigmo: ['Puting gihay nga lut-od, anghel sa Mayo.', 'Layered white petals, an angel of May.'],
    blanks: [['Ngalan', 'Rosal'], ['Kanus-a', 'Flores de Mayo'], ['Gamit', 'tambal sa hilantan']],
    clues: [
      { kind: 'lola', word: 'tambal sa hilantan' },
      { kind: 'place', at: 'shrine', who: 'Nang Iday', ceb: 'Karong gabii, ang mga bata magdala og rosal sa tiilan sa altar. Flores de Mayo!', en: 'Tonight the children bring rosal to the foot of the altar. Flores de Mayo!', word: 'Flores de Mayo' },
      { kind: 'sense', ceb: 'Puti ug lut-od ang talulot, humot kaayo. Ang dahon sinaw ug lapad.', en: 'White, layered petals, very fragrant. The leaves are glossy and broad.' },
    ],
    traits: { yes: ['puti', 'lut-od nga talulot', 'tambal sa hilantan', 'halad sa Mayo'], no: ['pula', 'walay humot', 'makahilo'] },
    ask: { 'lut-od nga talulot': ['Giunsa pagkahan-ay sa iyang talulot?', 'How are her petals set?'], 'tambal sa hilantan': ['Unsa may ayo niya, matod ni Lola Maya?', 'What did Lola Maya say she cures?'] },
    after: [['Lola Almira', 'Matag tan-aw nako sa rosal, mabanhaw akong pagka-anghel sa Mayo.', 'Each time I look at the rosal, I rise again as an angel of May.'],
            ['Lola Almira', 'Paminaw, day. Ang mga bata, nagkanta na sa krus.', 'Listen, dear. The children are singing at the cross.'],
            ['Inday Tess', 'Dios te salve, María, llena eres de gracia…', '(the children sing the old Flores de Mayo prayer, in Spanish: Hail Mary, full of grace…)'],
            ['Lola Almira', 'Ingon ana mi kaniadto. Dad-a sila og rosal, day.', 'That was us, long ago. Bring them some rosal, dear.']],
  },

  // ---- Kapitulo V · dawn: the last in the line (Alburo: Bombil)
  bogambilya: {
    note: ['Bombil. Nanambo lang siya kaniadto; karon miambak na sa koral. Walay humot, apan mabulokon, para sa mga lumalabay.', 'Bougainvillea. She used to peer out; now she has climbed over the gate. No scent, but full of colour, for the passers-by.'],
    tigmo: ['Papel nga pula sa koral, apan walay nagsulat.', 'Red paper on the fence, but nobody wrote on it.'],
    blanks: [['Ngalan', 'Bogambilya'], ['Asa', 'miambak sa koral sa ganghaan'], ['Gamit', 'kolor para sa lumalabay']],
    clues: [
      { kind: 'lola', word: 'kolor para sa lumalabay' },
      { kind: 'place', at: 'arch', who: 'Ikaw', ceb: 'Sa ganghaan, ang bombil miambak na sa koral. Molingi ang mga lumalabay.', en: 'At the gate the bougainvillea has climbed over the wall. Passers-by turn to look.', word: 'miambak sa koral sa ganghaan' },
      { kind: 'sense', ceb: 'Nipis sama sa papel. Sa sulod, tulo ka gagmayng puting bulak. Morag kasingkasing kon duolon.', en: 'Thin as paper. Inside, three tiny white flowers. Heart-shaped, up close.' },
    ],
    traits: { yes: ['morag papel', 'walay humot', 'dili moinom kanunay', 'miambak sa koral'], no: ['humot kaayo', 'naglutaw sa tubig', 'tambal sa hubag'] },
    ask: { 'morag papel': ['Unsa man ang pamati sa kolor nga bahin?', 'What does the coloured part feel like?'], 'dili moinom kanunay': ['Kapila man siya moinom?', 'How often does she drink?'] },
    after: [['Lola Almira', 'Hinol-hinola, day. Ang mala-papel nga gihay, ug ang tunok sa ubos. Dili makasamad.', 'Rub them gently, dear. The papery petals, and the thorns below. They cannot hurt you.'],
            ['Lola Almira', 'Ang ubang bulak sa akong hardin, mobakwit na sa libro ug sa kalendaryo.', 'The other flowers of my garden will take shelter in books and calendars.'],
            ['Lola Almira', 'Apan ang bombil, magpabilin sa koral. Para sa gula.', 'But the bougainvillea will stay on the wall. For the world outside.']],
  },
};
// ---- the side pages (flowers the book does not have): offered by Bebe, Nang Iday and Nang Pilar
Object.assign(S.pages, {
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
});

S.decoys = { Gamit: ['bula sa mga bata', 'tapal sa hubag', 'pahumot sa buhok'], Kanus: ['mobukad inig buntag', 'inig ting-ulan'], Asa: ['sa bukid', 'sa baybayon', 'sa kusina'] };

// side tales: overheard, optional, written at the back of the journal
S.tales = {
  hens: { title: 'Ang Banog ug ang Himungaan', ten: 'The Hawk and the Hen', type: 'Pabula', chapter: 'V', src: 'Visayan · Cole, 1916', karilyo: 'hens', lines: [
    ['Bebe', 'Nang, nganong nagkutkot man ang mga manok?', 'Nang, why do the hens keep scratching?'],
    ['Nang Iday', 'Ingon sila, sauna, gihatagan sa banog og singsing ang himungaan.', 'They say, long ago, the hawk gave the hen a ring.'],
    ['Nang Iday', 'Gilabay kini sa himungaan. Mao nga hangtod karon, nangita gihapon sila.', 'The hen threw it away. So to this day, they are still looking for it.'],
    ['Bebe', 'Tabangan nako sila pangita!', "I'll help them look!"]] },
  pusong: { title: 'Juan Pusong', type: 'Sugilanon', chapter: 'II', src: 'Visayan · Hart & Hart, 1974', lines: [
    ['Radyo', '…ug si Juan Pusong mipahiyom. Gilimbongan na pud niya ang datu!', '…and Juan Pusong smiled. He has fooled the datu again!'],
    ['Ikaw', 'Hahaha. Kanang Pusong gyud, sama sa giingon ni Lola.', 'Hahaha. That Pusong, just like Lola says.']] },
  // retold in our words from Cebuano Folktales 1: A Bilingual Reader for All Ages (Erlinda K. Alburo, ed. and tr.; University of San Carlos)
  sunoy: { title: 'Nganong motuktugaok ang sunoy', ten: 'Why the rooster crows', type: 'Sugilanon', chapter: 'I', src: 'Cebuano Folktales 1, ed. Alburo (USC)', karilyo: 'sunoy', lines: [
    ['Bebe', 'Nang, nganong sayo kaayo motuktugaok ang sunoy?', 'Nang, why does the rooster crow so early?'],
    ['Nang Iday', 'Kaniadto, usa ka sundalo ang gisugo sa pagpukaw sa iyang agalon inig kaadlawon. Apan nakatulog siya.', 'Long ago a soldier was told to wake his master at dawn. But he fell asleep.'],
    ['Nang Iday', 'Misubang ang adlaw, ug wala gihapon siya makamata.', 'The sun rose, and still he did not wake.'],
    ['Nang Iday', 'Gisilotan siya: gihimo siyang sunoy, ug sukad niadto, siya na ang unang mosinggit matag kaadlawon.', 'He was punished: made into a rooster, and ever since he is the first to cry out every dawn.'],
    ['Bebe', 'Mao diay! Pasayloa siya, Nang. Dili na siya matulog.', 'So that is why! Forgive him, Nang. He never sleeps in any more.']] },
  bao: { title: 'Nganong dala-dala sa bao ang iyang balay', ten: 'Why the turtle carries his house', type: 'Sugilanon', chapter: 'III', src: 'Cebuano Folktales 1, ed. Alburo (USC)', karilyo: 'bao', lines: [
    ['Nang Pilar', 'Kabalo ka nganong gidala sa bao ang iyang balay? Kaniadto, nagpuyo siya sa baybayon.', 'Do you know why the turtle carries his house? Long ago he lived on the shore.'],
    ['Nang Pilar', 'Usa ka bagyo ang mikuha sa iyang balay sa dagat.', 'A storm took his house into the sea.'],
    ['Nang Pilar', 'Nagtukod siyag bag-o, apan usa ka aninipot ang nakasunog niini.', 'He built a new one, but a firefly set it on fire.'],
    ['Nang Pilar', 'Ingon ang unggoy: "Nganong dili nimo dad-on ang imong balay bisan asa ka moadto?"', 'The monkey said: "Why not carry your house wherever you go?"'],
    ['Nang Pilar', 'Ug mao kana ang iyang gibuhat, hangtod karon.', 'And that is what he has done, to this day.'],
    ['Ikaw', 'Sama sa akong bayong, Nang.', 'Like my bayong, Nang.']] },
  binukot: { title: 'Si Ylang nga binukot', ten: 'Ylang, the cloistered maiden', type: 'Alamat', chapter: 'II', src: 'Alburo, Sinug-ang: Ylang-Ylang · the binukot of Panay', karilyo: 'binukot', lines: [
    ['Lola Almira', 'Matod sa sugilon kaniadto, si Ylang usa ka binukot.', 'The old tale says Ylang was a binukot.'],
    ['Lola Almira', 'Usa ka dalagang dugoon nga gitago sa iyang lawak; makagawas lang siya nga natabonan.', 'A noble maiden kept in her room; she could only go out veiled.'],
    ['Lola Almira', 'Sumala sa usa ka damgo, dili siya angay pakuptan og tawo.', 'According to a dream, no one was ever to touch her.'],
    ['Lola Almira', 'Usa ka adlaw, migawas siya sa lawak, ug usa ka ulitawo mikupot kaniya.', 'One day she left her room, and a young man held her.'],
    ['Lola Almira', 'Ug nahimo siyang punoan, punog humot nga bulak.', 'And she became a tree full of fragrant flowers.'],
    ['Bebe', 'Mao nga nagduko ang iyang mga bulak, La?', 'Is that why her flowers bow, La?'],
    ['Lola Almira', 'Basin, day. Basin naulaw pa siya hangtod karon.', 'Maybe, dear. Maybe she is still shy, even now.']] },
  dama: { title: 'Ang hara sa kagabhion', ten: 'The queen of the night', type: 'Alamat', chapter: 'IV', src: 'Alburo, Sinug-ang: Dama de Noche', karilyo: 'dama', lines: [
    ['Lola Almira', 'Sa dugay nang panahon, usa ka hari ang wala malipay: walay anak nga mopuli kaniya.', 'Long ago, a king was unhappy: he had no child to follow him.'],
    ['Lola Almira', 'Gitalikdan niya ang iyang asawa.', 'He turned his back on his wife.'],
    ['Lola Almira', 'Matag gabii, nagsabwag ang asawa og pahumot sa ilang lawak, aron unta mouli ang iyang bana.', 'Every night the wife scattered perfume in their room, so her husband would come home.'],
    ['Lola Almira', 'Kawang lang. Wala na siya tagda, hangtod nagniwang siya ug namatay.', 'In vain. He paid her no mind, until she wasted away and died.'],
    ['Lola Almira', 'Apan humot gihapon ang lawak. Kay duol niini, mitubo ang usa ka tanom.', 'But the room stayed fragrant. For near it a plant grew.'],
    ['Lola Almira', 'Ang bulak momata igsalop sa adlaw, ug matulog igsidlak sa kabuntagon.', 'Its flowers wake at sunset and sleep when the morning comes.'],
    ['Ikaw', 'Dama de noche…', 'Dama de noche…']] },
  alitaptap: { title: 'Ang alitaptap', ten: 'The firefly', type: 'Alamat', chapter: 'IV', src: 'Eugenio, 1996 · versions differ', karilyo: 'alitaptap', lines: [
    ['Bebe', 'La, ngitngit kaayo…', "La, it's so dark…"],
    ['Lola Almira', 'Ayaw kahadlok. Tan-awa, ang mga alitaptap.', "Don't be afraid. Look, the fireflies."],
    ['Lola Almira', 'Ingon sila, usa ka dalaga gikan sa langit ang mipili nga magpabilin dinhi.', 'They say a maiden from the sky chose to stay here.']] },
};

// the first meeting at the papag
S.prologue = [
  ['Ikaw', 'Lola! Mano po.', '(Ikaw takes her hand to bless)'],
  ['Lola Almira', 'Dako na man ka. Kahumot nimo og siyudad.', "You've grown. You smell like the city."],
  ['Lola Almira', 'Kini akong libro sa mga bulak. Wala na nako mahuman.', "This is my book of flowers. I couldn't finish it."],
  ['Lola Almira', 'Modulom na akong panan-aw, day. Apan dinhi sa hardin, makita pa nako ang kahayag.', 'My sight is dimming, dear. But here in the garden I still see light.'],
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
    pukingan: ['Lola Almira', 'Ang atabay. Daw madungog nako ang timba.', 'The well. I can almost hear the bucket.'],
    ilangilang: ['Lola Almira', 'Ang habog nga ganghaan. Ang mga kahoy nga nagpasigarbo.', 'The high gate. The trees showing off.'],
    rosas: ['Lola Almira', 'Ang rosas. Salamat, day.', 'The rose. Thank you, dear.'],
    rosal: ['Lola Almira', 'Ang gabii nga walay suga. Ikaw ang akong suga niadto.', 'The night without lights. You were my light then.'],
  },
  last: [
    ['Ikaw', 'Nahuman na, La. Ang tanang pahina.', 'It is finished, La. Every page.'],
    ['Lola Almira', 'Dili kini nahuman, day. Nagsugod pa lang.', 'It is not finished, dear. It has only begun.'],
    ['Lola Almira', 'Ang akong mga bulak, mobakwit na sa libro ug sa kalendaryo. Gawas sa bombil.', 'My flowers will take shelter in books and calendars. All but the bougainvillea.'],
    ['Lola Almira', 'Ang libro dili akoa na. Ang hardin, dili na akoa. Imo na kini.', 'The book is not mine any more. The garden is not mine. It is yours now.'],
    ['Lola Almira', 'Kon moabot ang adlaw nga ikaw na ang dili makakita, kinsa man ang imong mata?', 'When the day comes that you cannot see, who will be your eyes?'],
    ['Ikaw', 'Tudloan nako sila, La. Sama sa pagtudlo nimo nako.', 'I will teach them, La. The way you taught me.'],
    ['Lola Almira', 'Mao na. Imo na ning hardin, day.', 'That is it. This garden is yours now, dear.'],
  ],
  epilogue: {
    title: 'Ang Hardin ni Almira', ten: 'The Garden of Almira',
    ceb: 'Ang mga bulak nga gitambal sa atong mga lola, nabuhi pa, kay adunay nakahinumdom.',
    en: 'The flowers our grandmothers healed with are still alive, because someone remembered.',
    note: 'Built on Erlinda K. Alburo, Sinug-ang: Bag-ong Haon (i. Mga Bulak sa Hardin); her poems are used with permission. Folk uses are from her book and public Philippine ethnobotany sources; not medical advice. Other Cebuano lines are ours, for a native speaker to check.',
  },
};

G.INFO_OTHER = G.INFO_OTHER || {};
G.INFO_OTHER.pilar = { ceb: 'Nang Pilar', sci: 'ang mananambal · the healer by the shore', fact: 'Daughter of the gardener who once offered young Almira the reddest rose. She grows his roses still, and knows the herbs the doctors forgot.', color: '#8a5a8c' };
G.INFO_OTHER.lola = { ceb: 'Lola Almira', sci: 'ang tag-iya sa hardin · the keeper of the garden', fact: 'The Almira of Erlinda K. Alburo’s Sinug-ang: her garden is where she still sees light as her sight dims. Her grandmother Lola Maya taught her the flowers; she wrote their uses down.', color: '#c9a36b' };
})();
