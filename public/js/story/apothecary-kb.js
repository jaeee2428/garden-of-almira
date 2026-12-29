/* =====================================================================
   story/apothecary-kb.js - what the living ink knows (G.APO): plants, rules, warnings, patients, words, sources.
   ONLY facts live here; how it reasons with them is in story/apothecary.js. Both files are also bundled into the
   server (src/worker/ask.js), so the game and the server always know exactly the same things.
   Every rule names its source. tier: 'cebu' healers interviewed in Cebu · 'doh' promoted by the Department of Health ·
   'book' Alburo's poems · 'record' plant records (the place is said when it is not the Philippines).
   Adding a rule: docs/architecture/LIVING-INK.md. Folk tradition, not medical advice: no doses here, ever.
   ===================================================================== */
{
const G = globalThis.G = globalThis.G || {};
const sx = (n, u) => ({ t: 'StuartXchange, Philippine Medicinal Plants: ' + n, url: 'https://www.stuartxchange.org/' + u });
const poem = (n, p) => ({ t: 'Erlinda K. Alburo, “' + n + '”, Sinug-ang, p. ' + p + ' (used with permission)' });
const SRC = {
  miano: { t: 'Miano, Picardal, Alonso & Reuyan (2011). Medically-important plant roots in Cebu Island: 100 healers in Argao, Naga, San Fernando and San Remigio. Asian Journal of Biodiversity 2(1)', url: 'https://doi.org/10.7828/ajob.v2i1.93' },
  doh: { t: 'Department of Health, ten medicinal plants (Bureau of Plant Industry leaflet; RA 8423)', url: 'https://buplant.da.gov.ph/wp-content/uploads/2025/03/10-Medicinal-Plants-Approved-by-DOH-IEC.pdf' },
  gaab: { t: 'Gaabucayan (1971). The medicine men of Agusan in Mindanao, Philippines. Asian Folklore Studies', url: 'https://asianethnology.org/article/1755/download' },
  shed: { t: 'The garden’s own note: tuob as it is taught at Nang Pilar’s shed (to be checked with a healer)' },
  sxGumamela: sx('Gumamela', 'Gumamela'), sxTsampaka: { t: 'StuartXchange, Philippine Medicinal Plants: Tsampakang pula', url: 'https://stuartxchange.com/TsampakangPula.html' }, sxSantan: sx('Santan', 'Santan.html'), sxSampaguita: sx('Sampagita', 'Sampagita.html'),
  sxKamia: sx('Kamia', 'Kamia.html'), sxRosal: sx('Rosal', 'Rosal.html'), sxAdelfa: sx('Adelfa', 'Adelfa.html'), sxPukingan: { t: 'StuartXchange, Philippine Medicinal Plants: Pukingan', url: 'https://stuartxchange.com/Pukingan' },
  card: { t: 'The game’s own flower card, from StuartXchange and PTKDL (the exact page is still to be checked)' },
  bGumamela: poem('Antulanga', '17'), bAdelfa: poem('Adelfa', '19'), bPukingan: poem('Pukingan', '21'), bKalachuchi: poem('Kalatsutsi', '23'), bTsampaka: poem('Tsampaka', '25'), bYlang: poem('Ylang-Ylang', '27'), bDama: poem('Dama de Noche', '29'), bRosal: poem('Rosal', '33'),
};
const PART = { flower: ['bulak', 'flower'], bud: ['putot', 'bud'], leaf: ['dahon', 'leaf'], stem: ['punoan', 'stem'], root: ['gamot', 'root'], bark: ['panit', 'bark'], sap: ['duga', 'sap'], fruit: ['bunga', 'fruit'] };
const WAY = { pound: ['Dugmoka', 'Pound it, lay it on'], boil: ['Pabukali', 'Boil it'], steam: ['Tuob', 'Breathe the steam'], rub: ['Ipahid', 'Rub it on'] };
// parts: where each one sits on its drawing (percent). herb: from Nang Pilar's shed, known from the start
const PLANTS = {
  sampaguita: { n: 'Sampaguita', alt: ['manul', 'sampagita', 'jasmine', 'jasminum'], parts: { flower: [50, 12], leaf: [14, 52], root: [50, 95] } },
  gumamela: { n: 'Gumamela', alt: ['antulanga', 'antulunga', 'hibiscus'], parts: { flower: [13, 20], bud: [85, 33], leaf: [15, 76], root: [63, 92] } },
  adelfa: { n: 'Adelfa', alt: ['oleander', 'baladre', 'nerium'], parts: { flower: [50, 9], leaf: [87, 52], sap: [31, 90] }, poison: true },
  pukingan: { n: 'Pukingan', alt: ['blue ternate', 'ternate', 'butterfly pea', 'clitoria', 'kolokanting', 'balog-balog'], parts: { flower: [72, 14], leaf: [15, 46], root: [50, 95] } },
  santan: { n: 'Santan', alt: ['ixora', 'jungle geranium'], parts: { flower: [50, 10], leaf: [14, 52], root: [50, 95] } },
  kalachuchi: { n: 'Kalachuchi', alt: ['kalatsutsi', 'calachuchi', 'frangipani', 'plumeria'], parts: { flower: [50, 9], leaf: [12, 40], bark: [68, 74], sap: [30, 90] } },
  tsampaka: { n: 'Tsampaka', alt: ['champaca', 'champak', 'champaka', 'sampaka', 'magnolia', 'michelia'], parts: { flower: [46, 13], leaf: [82, 64], bark: [37, 81], sap: [26, 95] } },
  ilangilang: { n: 'Ilang-ilang', alt: ['ylang-ylang', 'ylang', 'cananga', 'ilang ilang'], parts: { flower: [30, 60], leaf: [86, 30], bark: [66, 80] } },
  kadena: { n: 'Kadena de amor', alt: ['kadena', 'coral vine', 'antigonon'], parts: { flower: [74, 14], leaf: [15, 46], root: [50, 95] } },
  canna: { n: 'Canna', alt: ['balunsaying', 'kolintasan', 'tikas'], parts: { flower: [50, 9], leaf: [15, 44], root: [50, 95] } },
  dama: { n: 'Dama de noche', alt: ['dama', 'night jessamine', 'cestrum', 'queen of the night'], parts: { flower: [84, 69], leaf: [13, 57] }, poison: true },
  kamia: { n: 'Kamia', alt: ['kamya', 'white ginger', 'ginger lily', 'hedychium', 'mariposa', 'katkatan'], parts: { flower: [50, 9], leaf: [15, 40], stem: [68, 70], root: [50, 95] } },
  rosal: { n: 'Rosal', alt: ['gardenia'], parts: { flower: [50, 11], leaf: [14, 52], fruit: [84, 40], root: [50, 95] } },
  bogambilya: { n: 'Bogambilya', alt: ['bombil', 'bougainvillea', 'bugambilya', 'bombi'], parts: { flower: [74, 14], leaf: [15, 46], root: [50, 95] } },
  rosas: { n: 'Rosas', alt: ['rose', 'roses'], none: true }, orkidyas: { n: 'Orkidyas', alt: ['orchid', 'orchids', 'phalaenopsis'], none: true }, liryo: { n: 'Liryo sa tubig', alt: ['liryo', 'water lily', 'lotus'], none: true }, heliconia: { n: 'Heliconia', alt: ['lobster claw'], none: true },
  lagundi: { n: 'Lagundi', herb: true, alt: ['vitex', 'chaste tree'], parts: { flower: [50, 9], leaf: [14, 48], root: [50, 95] } },
  akapulko: { n: 'Akapulko', herb: true, alt: ['acapulco', 'senna alata', 'cassia alata', 'candle bush'], parts: { flower: [50, 9], leaf: [14, 48], root: [50, 95] } },
  bayabas: { n: 'Bayabas', herb: true, alt: ['guava', 'psidium'], parts: { fruit: [84, 40], leaf: [14, 44], bark: [66, 78], root: [64, 96] } },
  gabon: { n: 'Gabon', herb: true, alt: ['sambong', 'blumea', 'alibhon'], parts: { flower: [50, 9], leaf: [14, 52], root: [50, 95] } },
  mangagaw: { n: 'Mangagaw', herb: true, alt: ['tawa-tawa', 'tawa tawa', 'tawatawa', 'gatas-gatas', 'euphorbia hirta', 'asthma weed'], parts: { flower: [50, 12], leaf: [15, 46], root: [50, 95] } },
  yerbabuena: { n: 'Yerba buena', herb: true, alt: ['hierba buena', 'mint'] }, tsaanggubat: { n: 'Tsaang gubat', herb: true, alt: ['tsaang-gubat', 'wild tea', 'ehretia'] },
};
// what people complain of: [Cebuano, English], and every word that may mean it (Cebuano, Tagalog, English)
const AIL = {
  ubo: ['ubo', 'cough'], hubag: ['hubag', 'a boil'], bughat: ['bughat', 'relapse'], buni: ['buni', 'ringworm'], tutunlan: ['sakit sa tutunlan', 'a sore throat'], samad: ['samad', 'a wound'], hilanat: ['hilanat', 'fever'],
  dengue: ['dengue', 'dengue fever'], piang: ['piang', 'a sprain'], kabuhi: ['kabuhi ug panuhot', 'wind in the belly'], tiyan: ['sakit sa tiyan', 'stomach ache'], ngipon: ['sakit sa ngipon', 'toothache'], rayuma: ['rayuma', 'aching joints'], ulo: ['sakit sa ulo', 'headache'],
  katol: ['katol', 'itching'], pasma: ['pasma', 'pasma'], kalibanga: ['kalibanga', 'loose bowels'], alta: ['alta presyon', 'high blood pressure'], sipon: ['sip-on', 'a cold'], kabalaka: ['kabalaka', 'a troubled heart'], kakapoy: ['kakapoy', 'tiredness'], kalimot: ['kalimot', 'forgetfulness'],
};
const WORDS = {
  ubo: 'ubo ubohon gi-ubo cough coughing hubak hika asthma phlegm plema', hubag: 'hubag pigsa boil boils abscess abscesses nana pus carbuncle swelling swollen', bughat: 'bughat mabughat gibughat relapse relapses binat postpartum', buni: 'buni an-an alipunga ringworm fungus fungal tinea athlete athletes', tutunlan: 'tutunlan totonlan throat tonsil tonsils tonsillitis lalamunan',
  samad: 'samad samadon wound wounds cut cuts sugat laceration', hilanat: 'hilanat hilantan gihilantan kalintura fever feverish lagnat nilalagnat', dengue: 'dengue platelet platelets', piang: 'piang napiang sprain sprains sprained pilay bruise bruises lagom', kabuhi: 'kabuhi panuhot flatulence gas wind kabag bloating bloated',
  tiyan: 'tiyan stomach stomachache belly nausea kasukaon', ngipon: 'ngipon tooth teeth toothache gum gums ngipin lagos', rayuma: 'rayuma arthritis rheumatism rheumatic joint joints lutahan kasukasuan', ulo: 'labad headache migraine', katol: 'katol itch itches itching itchy kati scabies nuka-nuka', pasma: 'pasma', kalibanga: 'kalibanga diarrhea diarrhoea kalibang pagtatae dysentery',
  alta: 'alta presyon hypertension blood pressure', sipon: 'sip-on sipon cold colds sinus', kabalaka: 'kabalaka nabalaka anxious anxiety worry worried calm kalma stress stressed', kakapoy: 'kakapoy gikapoy kapoy fatigue tired tiredness', kalimot: 'kalimot forgetful forgetfulness memory',
};
const RULES = [
  { id: 'gumamela-hubag', plant: 'gumamela', parts: ['bud', 'leaf'], way: 'pound', for: ['hubag'], tier: 'record', src: ['sxGumamela'], ceb: 'Oo. Dugmokon ang putot, ug ibutang sa hubag.', say: 'Yes. The buds or leaves, pounded soft and laid on the boil.' },
  { id: 'gumamela-tsa', plant: 'gumamela', parts: ['flower'], way: 'boil', for: [], tier: 'book', src: ['bGumamela'], say: 'The red flowers were boiled and sipped like Lola’s tea. The poem does not call it a cure.' },
  { id: 'santan-piang', plant: 'santan', parts: ['leaf', 'stem'], way: 'pound', for: ['piang', 'hubag'], tier: 'record', src: ['sxSantan'], ceb: 'Oo. Ang lab-as nga dahon, dugmokon ug itapal.', say: 'Yes. Fresh santan leaves, pounded and laid on boils, sprains and bruises.' },
  { id: 'santan-tiyan', plant: 'santan', parts: ['root'], way: 'boil', for: ['tiyan'], tier: 'record', src: ['sxSantan'], say: 'Santan root, boiled, is recorded in the Philippines for nausea and an upset stomach.' },
  { id: 'lagundi-ubo', plant: 'lagundi', parts: ['leaf'], way: 'boil', for: ['ubo'], tier: 'doh', src: ['doh'], ceb: 'Oo. Ang dahon sa lagundi, pabukalan alang sa ubo.', say: 'Yes. Lagundi leaves, boiled, for cough. It is one of the ten plants the Department of Health promotes.' },
  { id: 'lagundi-bughat', plant: 'lagundi', parts: ['root'], way: 'boil', for: ['bughat'], tier: 'cebu', src: ['miano'], ceb: 'Oo. Ang gamot sa lagundi, pinabukalan. Mao ang sulti sa mga mananambal sa San Remigio.', say: 'Yes. Lagundi root, boiled, for relapse: so said the healers of San Remigio, in the north of Cebu.' },
  { id: 'sampaguita-ubo', plant: 'sampaguita', parts: ['flower', 'leaf'], way: 'boil', for: ['ubo', 'hilanat'], tier: 'record', src: ['sxSampaguita'], ceb: 'Oo. Ang bulak sa manul, pinabukalan alang sa ubo ug hilanat.', say: 'Yes. Sampaguita flowers, boiled, are recorded for cough and fever.' },
  { id: 'tsampaka-bughat', plant: 'tsampaka', parts: ['sap'], way: 'rub', for: ['bughat'], tier: 'book', src: ['bTsampaka'], ceb: 'Oo. Ang duga, ihidhid sa buhok, aron dili mabughat. Ni Lola pa.', say: 'Yes. The sap, rubbed on the hair, to keep the relapse away. So Lola did, in the book.' },
  { id: 'tsampaka-hilanat', plant: 'tsampaka', parts: ['bark'], way: 'boil', for: ['hilanat'], tier: 'record', src: ['sxTsampaka'], say: 'Tsampaka bark, boiled, is recorded for fever in Asian plant records. No study in Cebu records it.' },
  { id: 'tsampaka-humot', plant: 'tsampaka', parts: ['flower'], way: null, for: ['kabalaka'], tier: 'book', src: ['bTsampaka'], say: 'In the book, the fragrance of tsampaka and ylang-ylang calms the anxious and the heavy of heart.' },
  { id: 'akapulko-buni', plant: 'akapulko', parts: ['leaf'], way: 'pound', also: ['rub'], for: ['buni'], tier: 'doh', src: ['doh'], ceb: 'Oo. Dugmokon ang dahon sa akapulko, ipahid sa buni.', say: 'Yes. Akapulko leaves, pounded and rubbed on ringworm. It is one of the Department of Health’s ten.' },
  { id: 'bayabas-samad', plant: 'bayabas', parts: ['leaf'], way: 'boil', for: ['samad'], tier: 'doh', src: ['doh'], ceb: 'Oo. Ang dahon sa bayabas, pabukalan, pabugnawan, ug ihugas sa samad.', say: 'Yes. Guava leaves, boiled and left to cool, to wash the wound. The Department of Health promotes it.' },
  { id: 'bayabas-kalibanga', plant: 'bayabas', parts: ['root'], way: 'boil', for: ['kalibanga'], tier: 'cebu', src: ['miano'], say: 'Healers in San Remigio, Cebu, named guava root, boiled, for loose bowels.' },
  { id: 'gabon-kabuhi', plant: 'gabon', parts: ['root'], way: 'boil', for: ['kabuhi'], tier: 'cebu', src: ['miano'], say: 'Healers in San Remigio, Cebu, named gabon root, boiled, for wind in the belly.' },
  { id: 'gabon-rayuma', plant: 'gabon', parts: ['root'], way: 'pound', for: ['rayuma'], tier: 'cebu', src: ['miano'], say: 'Healers in San Remigio, Cebu, pounded gabon root and laid it on aching joints.' },
  { id: 'mangagaw-dengue', plant: 'mangagaw', parts: ['root'], way: 'boil', for: ['dengue'], tier: 'cebu', src: ['miano'], doctor: true, say: 'Healers in all four towns of the Cebu study named mangagaw for dengue. But dengue can kill, and no plant replaces the hospital.' },
  { id: 'kamia-tutunlan', plant: 'kamia', parts: ['stem'], way: 'boil', for: ['tutunlan'], tier: 'record', src: ['sxKamia'], ceb: 'Oo. Ang punoan sa kamya, pinabukalan, ilimugmog.', say: 'Yes. Kamia stem, boiled, and used as a gargle for swollen tonsils.' },
  { id: 'rosal-hilanat', plant: 'rosal', parts: ['fruit', 'root'], way: 'boil', for: ['hilanat'], tier: 'book', src: ['bRosal', 'sxRosal'], say: 'In the book, Lola says rosal cures the feverish. Plant records name its fruit, bark and root for fever, mostly in Chinese and other Asian practice.' },
  { id: 'rosal-piang', plant: 'rosal', parts: ['fruit'], way: 'pound', for: ['piang', 'hubag'], tier: 'record', src: ['sxRosal'], say: 'Rosal fruit, powdered and laid on sprains and boils, is recorded in Asian practice.' },
  { id: 'kalachuchi-ngipon', plant: 'kalachuchi', parts: ['bark'], way: 'boil', for: ['ngipon'], tier: 'book', src: ['bKalachuchi'], care: 'kalachuchi', say: 'In the book, boiled kalachuchi bark is for swollen gums and toothache.' },
  { id: 'kalachuchi-hubag', plant: 'kalachuchi', parts: ['leaf'], way: 'pound', for: ['hubag'], tier: 'book', src: ['bKalachuchi'], care: 'kalachuchi', say: 'In the book, kalachuchi leaves are laid on boils.' },
  { id: 'kalachuchi-katol', plant: 'kalachuchi', parts: ['sap'], way: 'rub', for: ['katol'], tier: 'book', src: ['bKalachuchi'], care: 'kalachuchi', say: 'In the book, the juice of kalachuchi is for itches.' },
  { id: 'pukingan-tsa', plant: 'pukingan', parts: ['flower'], way: 'boil', for: ['kakapoy', 'kalimot'], tier: 'book', src: ['bPukingan'], care: 'pukingan', say: 'In the book, pukingan flowers with lemongrass or honey ease the tired and help the forgetful.' },
  { id: 'pukingan-rayuma', plant: 'pukingan', parts: ['leaf'], way: 'pound', for: ['rayuma'], tier: 'record', src: ['sxPukingan'], care: 'pukingan', say: 'Pukingan leaves, pounded and laid on swollen joints, are a recorded folk use.' },
  { id: 'ilangilang-alta', plant: 'ilangilang', parts: ['flower'], way: 'rub', for: ['alta'], tier: 'book', src: ['bYlang'], doctor: true, say: 'In the book, the oil of ylang-ylang is for high blood pressure. That is a tradition; high blood pressure needs a doctor.' },
  { id: 'canna-pasma', plant: 'canna', parts: ['leaf'], way: 'rub', also: ['pound'], for: ['pasma'], tier: 'record', src: ['card'], say: 'Pounded canna leaves, wrapped in cloth and rubbed on the skin, are said to be used in Cebu for pasma.' },
  { id: 'kadena-hubag', plant: 'kadena', parts: ['leaf'], way: 'pound', for: ['hubag', 'samad'], tier: 'record', src: ['card'], say: 'Kadena de amor leaves were laid on swellings and small wounds.' },
  { id: 'yerbabuena-ulo', plant: 'yerbabuena', parts: ['leaf'], way: 'boil', for: ['ulo', 'rayuma'], tier: 'doh', src: ['doh'], say: 'Yerba buena leaves, for headache and body pain. It is one of the Department of Health’s ten.' },
  { id: 'tsaanggubat-tiyan', plant: 'tsaanggubat', parts: ['leaf'], way: 'boil', for: ['tiyan'], tier: 'doh', src: ['doh'], say: 'Tsaang gubat leaves, boiled, for stomach ache. It is one of the Department of Health’s ten.' },
];
const WARN = {
  adelfa: { ceb: 'Hunong. Makahilo ang adelfa, ang tanang bahin niya. Ayaw tilawi. Ayaw sunoga.', say: 'Stop. Adelfa is poison, every part of it. Do not taste it. Do not burn it.', src: ['sxAdelfa', 'bAdelfa'] },
  dama: { ceb: 'Walay laing ayo sa dama de noche. Ang iyang humot, igo na. Dili siya alang sa tsa.', say: 'No healer wrote a cure for this one. She is kept for her scent, and she is not safe for tea.', src: ['bDama', 'card'] },
};
const CARE = { kalachuchi: 'Her milky sap can burn the skin and eyes, and she is toxic if eaten.', pukingan: 'Her roots and seeds are toxic.' };
const NONE = {
  bogambilya: ['Colour for those who pass by. No healer here wrote a cure for the bougainvillea.', ['card']], rosas: ['The rose is for the altar in May. Nobody wrote a cure beside it.', ['card']],
  orkidyas: ['Leave the orchid on her tree. Nobody wrote a cure beside her.', ['card']], liryo: ['Say tabi before you reach into the water. No cure is written for the water lily here.', ['card']], heliconia: ['She is new to our yards. The old healers did not use her.', ['card']],
};
// other notes the journal can be asked about
const NOTES = [
  { id: 'bughat', k: ['bughat'], src: ['miano'], say: 'Bughat is a relapse: getting up and working too soon after an illness. Among the healers interviewed in Cebu it was the complaint they named most, above all in women who had just given birth.' },
  { id: 'mananambal', pic: 'healer', x: 'mananambal mananambal healer healers tambalan albularyo hilot who what folk doctor', src: ['gaab', 'miano'], say: 'A mananambal is a Cebuano healer. Most of their medicines are plants, and prayer goes with them. People see them alongside doctors.' },
  { id: 'study', pic: 'cebu', x: 'study source sources research cebu healers towns argao naga san fernando remigio how know true proven get got', src: ['miano'], say: 'In 2010, researchers from Cebu Normal University interviewed 100 healers in Argao, Naga, San Fernando and San Remigio. They wrote down only the roots, so a leaf or a flower may be missing from that study.' },
  { id: 'doh', pic: 'clinic', x: 'department of health doh approved ten 10 law government safe proven medicine plants', src: ['doh'], say: 'The Department of Health promotes ten medicinal plants, under the Traditional and Alternative Medicine Act of 1997. Lagundi, akapulko, bayabas, yerba buena, tsaang gubat and sambong (gabon) are among them.' },
  { id: 'tuob', k: ['sipon'], x: 'tuob steam steaming inhale blanket habol', src: ['shed'], say: 'Tuob: a sick person sits under a blanket and breathes the steam of boiled leaves, for a cold. The water is hot enough to scald, so it stays on a steady table, away from children.' },
  { id: 'tabi', pic: 'tree', x: 'tabi permission leave spirits unseen old tree pasintabi why say', src: ['card'], say: 'Tabi asks leave of whoever might live in the tree or the water. Elders in the Visayas still say it before they pass or pick.' },
  { id: 'doktor', pic: 'clinic', x: 'doctor doktor hospital serious grabe when clinic replace instead', src: ['doh'], say: 'Two hands, as Nang Pilar says: one for the plants, one for the doctor. If it is serious, or it does not get better, go to the doctor.' },
  { id: 'maya', pic: 'book', x: 'lola maya almira wrote remedies journal who book', src: ['bTsampaka'], say: 'Lola Maya taught Almira what the flowers were for, and Almira wrote it down, because others trusted only the prescription.' },
];
// one patient for each part of the story (st.ch). plants: who stands on the map that day, each in a free spot (SPOTS, percent of the map)
const SPOTS = { A: [17, 25], B: [38, 29], C: [55, 25], D: [87, 45], E: [15, 85], F: [35, 86], G: [70, 94], H: [89, 94] };
const CASES = [
  { id: 'ubo', use: 'ubo', plants: { lagundi: 'F', bayabas: 'B', akapulko: 'E', sampaguita: 'G' }, ceb: 'Usa ka mangingisda. Tulo na ka gabii nga gi-ubo, ug dili makatulog ang iyang mga silingan.', en: 'A fisherman. He has coughed for three nights, and his neighbours cannot sleep.' },
  { id: 'hubag', use: 'hubag', plants: { gumamela: 'A', adelfa: 'E', pukingan: 'B', santan: 'C', lagundi: 'F', sampaguita: 'G' }, ceb: 'Naay hubag sa iyang abaga, pula ug sakit. Dili siya makaalsa sa pukot.', en: 'He has a boil on his shoulder, red and sore. He cannot lift the nets.' },
  { id: 'bughat', use: 'bughat', plants: { tsampaka: 'C', kalachuchi: 'B', ilangilang: 'G', lagundi: 'F', adelfa: 'E', kadena: 'D' }, ceb: 'Bag-o pa siyang nakabangon gikan sa sakit, unya nanglaba dayon. Karon, luya na usab siya.', en: 'She was just up from a long illness, and went straight back to the washing. Now she is weak again.' },
  { id: 'buni', use: 'buni', plants: { akapulko: 'F', bayabas: 'B', kalachuchi: 'C', gumamela: 'A', canna: 'G', adelfa: 'E' }, ceb: 'Naay lingin nga pula sa iyang bukton, ug katol kaayo.', en: 'There is a red ring on his arm, and it itches.' },
  { id: 'tutunlan', use: 'tutunlan', plants: { kamia: 'H', dama: 'G', rosal: 'D', lagundi: 'F', sampaguita: 'B', adelfa: 'E' }, ceb: 'Sakit ang tutunlan sa magkakanta sa Flores. Ugma pa ang sunod nga awit.', en: 'The singer of the Flores has a sore throat. The next song is tomorrow.' },
  { id: 'hilanat', use: 'dengue', doctor: true, plants: { mangagaw: 'E', lagundi: 'F', sampaguita: 'G', tsampaka: 'C', rosal: 'D', bogambilya: 'B' }, ceb: 'Upat na ka adlaw ang taas nga hilanat. Sakit ang luyo sa iyang mga mata, ug naay gagmay nga pula sa panit.', en: 'Four days of high fever. It hurts behind her eyes, and there are tiny red spots on her skin.' },
  { id: 'samad', use: 'samad', plants: { bayabas: 'B', gumamela: 'A', santan: 'F', kalachuchi: 'C', adelfa: 'E', kadena: 'D' }, ceb: 'Nagsayaw siya nga nagtiniil, ug nasamad og kinhason. Gamay ra ang samad, apan naay balas.', en: 'She danced barefoot and cut her foot on a shell. The cut is small, but there is sand in it.' },
];
G.APO = { SRC, PART, WAY, PLANTS, AIL, WORDS, RULES, WARN, CARE, NONE, NOTES, CASES, SPOTS,
  TIER: { cebu: ['Mananambal sa Sugbo', 'recorded with healers in Cebu'], doh: ['DOH', 'promoted by the Department of Health'], book: ['Ang libro', 'from Alburo’s book'], record: ['Talaan', 'from plant records'] } };
}
