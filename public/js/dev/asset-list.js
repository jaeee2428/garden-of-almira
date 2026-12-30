/* =====================================================================
   dev/asset-list.js - every asset of the garden, for the asset test (only with ?assets; dev/asset-test.js runs it)
   One line per asset: what it is, which meshes it is made of, how big it should be and where it comes from.
     A(group, id, name, meshes, size, options)
       meshes   names in the scene, as a pattern. A mesh drawn hundreds of times (a weed) is tested once, as one plant.
       size     [shortest, tallest] in metres that would look right beside Ikaw (1.6 m); null = no fixed size
       options  sci      scientific name                     look     what a real one looks like (from the flower's card)
                lod      its three levels of detail: 'L' (name ends in L0..L2) or 'order' (same name built three times)
                body     () => a living thing: { root, bones, name }      whole    keep every leaf that is drawn as a copy
                stand    ground | hung | house | water | air | carried    file     where it is built      from     the file it was loaded from
                photo    reference photograph (flowers/<id>/photo.jpg)
   A mesh in the garden that belongs to no line here, and is not in PARTS below, fails the last test ("Nothing left out").
   ===================================================================== */
(() => {
const LIST = [], A = (group, id, name, meshes, size, o = {}) => LIST.push({ group, id, name, meshes, size, ...o });
/* the most triangles one asset of a kind may have, at full, medium and far detail (Groves: every tree of its kind together;
   People: smoother skin and faces at Balanced and Full, so more than at Lite); and the largest file, in KB */
const LIMITS = { Flowers: [60000, 9000, 3500], Trees: [90000, 40000, 20000], Groves: [400000], 'Small plants': [4000, 4000, 4000], People: [G.QL.lowPoly ? 30000 : 50000], Animals: [10000], Buildings: [30000], Objects: [12000], 'Inside the house': [8000], Land: [90000], fileKB: 700 };

/* ---------- the 18 flowers of the story, every colour ---------- */
const COLOUR = { gumamela: { red: 'red', pink: 'pink', yellow: 'yellow', orange: 'orange' }, kalachuchi: { white: 'white', pink: 'pink' }, santan: { red: 'red', yellow: 'yellow' }, bogambilya: { m: 'magenta', o: 'orange' }, rosas: { red: 'red', pink: 'pink', white: 'white', yellow: 'yellow' }, canna: { red: 'red', yellow: 'yellow' }, adelfa: { pink: 'pink', white: 'white' } };
// how tall the plant is grown in a garden (metres); a pruned hedge is shorter than the wild shrub
const TALL = { gumamela: [.9, 3], sampaguita: [.4, 2], kalachuchi: [1.2, 6], santan: [.5, 1.5], dama: [.9, 4], bogambilya: [.6, 5], rosas: [.5, 2], canna: [.6, 2], heliconia: [.8, 3], kamia: [.8, 2], adelfa: [1, 4], pukingan: [.6, 3], tsampaka: [2, 10], rosal: [.6, 2] };
const card = sp => G.INFO[sp] || {}, flower = (sp, o) => ({ sci: card(sp).sci, look: card(sp).look, photo: sp, stand: 'ground', file: 'js/flora', ...o });
for (const k of G.kinds) { if (!G.plants.some(p => G.kinds[p.ki] === k)) continue;      // a colour the garden does not plant
  const c = (COLOUR[k.sp] || {})[k.v]; A('Flowers', k.sp + '-' + k.v, (card(k.sp).ceb || k.sp) + (c ? ', ' + c : ''), new RegExp(`^${k.sp}${k.v}\\d+L\\d$`), TALL[k.sp], flower(k.sp, { lod: 'L', kind: k })); }
A('Flowers', 'liryo', card('liryo').ceb || 'Liryo', /^(lilypad|lotus)\d*$/, [.1, 1.2], flower('liryo', { stand: 'water' }));
A('Flowers', 'orkidyas', card('orkidyas').ceb || 'Orkidyas', /^orch\d$/, [.2, .9], flower('orkidyas', { stand: 'hung', apart: true }));
A('Flowers', 'ilangilang', card('ilangilang').ceb || 'Ilang-ilang', /^ilang\d+$/, [4, 20], flower('ilangilang', { lod: 'order', oneOf: true, limit: 'Trees' }));
A('Flowers', 'kadena', card('kadena').ceb || 'Kadena de amor', /^raceme\d$|^heartLeaf$/, [.1, 5], flower('kadena', { stand: 'hung', whole: true, limit: 'Groves' }));

/* ---------- trees ---------- */
const flora = { stand: 'ground', file: 'js/flora' };
A('Trees', 'lubi', 'Lubi, coconut palm', /^palm\d+$/, [4, 30], { ...flora, sci: 'Cocos nucifera', lod: 'order', oneOf: true, at: /^palmI\d+L0$/, limit: 'Trees', look: 'A tall single trunk with leaf-scar rings, a crown of long feather leaves, coconuts under the crown.' });
A('Trees', 'saging', 'Saging, banana', /^banana\d+$/, [1.5, 6], { ...flora, sci: 'Musa', lod: 'order', oneOf: true, at: /^banI\d+L0$/, look: 'A soft green stem, a few very broad paddle leaves with a strong middle rib, often torn at the edges.' });
A('Trees', 'mangga', 'Mangga, mango trees', /^mango(Trunk|Leaves|LeavesNew|Fruit)$/, [4, 20], { ...flora, sci: 'Mangifera indica', whole: true, limit: 'Groves', look: 'A broad round crown, long narrow pointed leaves, reddish when new, fruit hanging on long stalks.' });
A('Trees', 'kawayan', 'Kawayan, bamboo clumps', /^bamboo(Culms|Leaves)$/, [4, 20], { ...flora, sci: 'Bambusa', whole: true, limit: 'Groves', look: 'A clump of jointed hollow stems with a clear ring at each joint, and thin pointed leaves near the top.' });
A('Trees', 'lasang', 'Trees on the far hills', /^hillForest\d+_\d+[NF]$/, [2, 25], { ...flora, oneOf: true, sci: '', plain: true, stand: 'free' });

/* ---------- small plants ---------- */
const weed = (id, name, sci, meshes, size, look, o) => A('Small plants', id, name, meshes, size, { ...flora, sci, look, apart: true, scatter: true, ...o });
weed('lantana', 'Lantana', 'Lantana camara', /^lantana[A-D]$/, [.4, 2], 'A rough-leaved shrub; round heads of many tiny flowers, often two colours in one head.');
weed('makahiya', 'Makahiya, touch-me-not', 'Mimosa pudica', /^makahiya[AB]$/, [.08, .6], 'Low and creeping; feather leaves of many tiny leaflets; pink pom-pom flowers.');
weed('ageratum', 'Ageratum', 'Ageratum conyzoides', /^age[AB]$/, [.12, .9], 'Soft toothed oval leaves; small fluffy lilac or white flower heads in clusters.');
weed('wedelia', 'Wedelia', 'Sphagneticola trilobata', /^wed[AB]$/, [.08, .5], 'A creeping mat; shiny three-lobed leaves; yellow daisy flowers.');
weed('cosmos', 'Cosmos', 'Cosmos sulphureus', /^cos[A-C]$/, [.3, 1.6], 'Thin stems, finely cut leaves, open daisy flowers with eight broad petals.');
weed('cogon', 'Cogon grass', 'Imperata cylindrica', /^cogon[AB]$/, [.4, 3], 'Upright narrow blades from the ground; silky white plumes.');
weed('talahib', 'Talahib grass', 'Saccharum spontaneum', /^talahib[AB]$/, [1, 4], 'Tall clumps of long arching blades with silvery feather plumes.');
weed('croton', 'Croton, San Francisco', 'Codiaeum variegatum', /^croton[A-C]$/, [.4, 2.5], 'Thick glossy leaves splashed with yellow, orange, red and green.');
weed('portulaca', 'Portulaca, moss rose', 'Portulaca grandiflora', /^port[A-D]$/, [.04, .35], 'Low; fleshy narrow leaves; bright cup-shaped flowers.');
weed('dayflower', 'Dayflower', 'Commelina', /^day[AB]$/, [.06, .5], 'Creeping; pointed leaves that wrap the stem; small blue flowers, two large petals above.');
weed('oxalis', 'Oxalis', 'Oxalis', /^ox[AB]$/, [.04, .35], 'Leaves of three hearts; small five-petalled flowers on thin stalks.');
weed('bidens', 'Bidens', 'Bidens alba', /^bid[AB]$/, [.15, 1.2], 'White petals round a yellow centre; toothed leaves; upright stems.');
weed('clover', 'Clover', 'Trifolium repens', /^clo[AB]$/, [.04, .35], 'Leaves of three rounded leaflets; round white flower heads.');
weed('vinca', 'Vinca, periwinkle', 'Catharanthus roseus', /^vin[AB]$/, [.2, 1], 'Glossy oval leaves in pairs with a pale middle line; flat flowers of five petals.');
weed('pako', 'Fern', 'Nephrolepis', /^fern[AB]$/, [.2, 1.2], 'Arching feather fronds from one centre.');
weed('lambayong', 'Beach morning glory', 'Ipomoea pes-caprae', /^glory[AB]$/, [.05, .5], 'Runners over the sand; rounded leaves notched at the tip; pink-purple funnel flowers.');
weed('pandan', 'Pandan', 'Pandanus', /^pandan[AB]$/, [.4, 4], 'Long sword leaves in a spiral from the centre.');
weed('halaman', 'Leafy plants between the flowers', '', /^clump(Green|Deep|Oyster)$/, [.15, .9], '', { plain: true, scatter: false, thin: true });
weed('sagbot', 'Grass and wildflowers', '', /^wf\d+$|^g\d+$/, [.05, .9], '', { plain: true });
weed('balagon', 'Climbing vines', '', /^cl\d+$|^bl$|^archVines$/, [.02, 5], '', { plain: true, scatter: false, stand: 'hung', apart: false, whole: true, limit: 'Groves' });
weed('uhong', 'Mushrooms of the ring (larger than real, on purpose)', '', /^shroom(Red|Glow\d*)$/, [.1, .8], '', { plain: true, scatter: false, thin: true, stand: 'free' });
A('Land', 'kampanilya', 'Glowing bells of the night garden', /^bluebells$/, null, { stand: 'free', file: 'js/fauna/night-glow.js' });

/* ---------- people: loaded bodies, faces built in code ---------- */
const person = (id, name, get, from, size, o) => A('People', id, name, null, size, { body: get, stand: 'ground', from, file: 'js/story/people-body.js', talks: true, ...o });
const nodesOf = root => root.getChildTransformNodes(false), named = b => Object.fromEntries(['UpperArm.L', 'UpperArm.R', 'LowerArm.L', 'LowerArm.R', 'Torso', 'Neck', 'Head'].filter(k => b[k]).map(k => [k, b[k]]));
if (G.avatar) person('ikaw', 'Ikaw, the player', () => ({ root: G.avatar.root, bones: named(G.avatar.glbBone || {}), lim: G.bodyOf && G.bodyOf(G.avatar.bodyId) && G.bodyOf(G.avatar.bodyId).lim }), 'assets/avatar/ikaw.glb', [1.4, 1.8], { file: 'js/avatar', walk: true, talks: false });
if (G.lola) person('lola', 'Lola Almira', () => ({ root: G.lola.root, bones: named((G.lola.body || {}).bone || {}), at: G.lola.root.position }), 'assets/people/lola.glb', [1.3, 1.75], { upstairs: true });
if (G.people) { for (const [id, name] of [['iday', 'Nang Iday'], ['bebe', 'Bebe'], ['pilar', 'Nang Pilar']]) if (G.people[id]) person(id, name, () => ({ root: G.people[id].root, bones: named((G.people[id].body || {}).bone || {}) }), `assets/people/${id === 'pilar' ? 'iday' : id}.glb`, id === 'bebe' ? [.9, 1.4] : [1.4, 1.75]);
  (G.people.kids || []).forEach((k, i) => person('bata' + (i + 1), k.name, () => ({ root: k.root, bones: named((k.body || {}).bone || {}) }), 'assets/people/bebe.glb', [.9, 1.4])); }

/* ---------- animals ---------- */
const animal = (id, name, get, size, o) => A('Animals', id, name, null, size, { body: get, stand: 'ground', file: 'js/fauna', ...o });
const herd = () => { const at = LIST.findIndex(q => q.group === 'Animals'), rest = at < 0 ? [] : LIST.splice(at); for (const a of G.animals || []) { const N = { iro: ['Iro, dog', [.35, .9]], baka: ['Baka, cow', [1, 1.9]], kabayo: ['Kabayo, horse', [1.2, 2.2]] }[a.kind]; if (N) animal(a.kind, N[0], () => ({ root: a.holder, bones: Object.fromEntries(nodesOf(a.holder).filter(n => n.rotationQuaternion && !n.getTotalVertices).map(n => [n.name, n])) }), N[1], { from: `assets/animals/${a.kind}.glb`, file: 'js/fauna/animals.js' }); } LIST.push(...rest); };                // they load a moment after the garden: asset-test.js calls this when they are here
const joints = root => Object.fromEntries(nodesOf(root).filter(n => !n.getTotalVertices).map((n, i) => [n.name + i, n]));
for (const [kind, name, size] of [['rooster', 'Sunoy, rooster', [.3, .8]], ['hen', 'Himungaan, hen', [.22, .6]], ['chick', 'Piso, chick', [.06, .2]]]) { const c = (G.chicken || []).find(q => q.kind === kind); if (c) animal(kind, name, () => ({ root: c.root, bones: joints(c.root) }), size); }
if ((G.ducks || []).length) animal('itik', 'Itik, duck', () => ({ root: G.ducks[0].m, bones: { itik: G.ducks[0].m } }), [.12, .7], { stand: 'water' });
if ((G.birds || []).length) animal('langgam', 'Langgam, small bird', () => ({ root: G.birds[0].root, bones: joints(G.birds[0].root) }), [.03, .5], { stand: 'air', wings: true });
if (G.egret) animal('tagak', 'Tagak, egret', () => ({ root: G.egret.root, bones: joints(G.egret.root) }), [.4, 1.2], { stand: 'water' });
{ const f = (G.flyers || []).find(q => !q.moth); if (f) animal('alibangbang', 'Alibangbang, butterfly', () => ({ root: f.root, bones: { body: f.root } }), [.005, .3], { stand: 'air', wings: true }); }
A('Animals', 'iring', 'Iring, the cat in the house', /^in_cat(Body|Head|Tail\d|Leg)M\d*$/, [.1, .6], { stand: 'house', file: 'js/story/house-interior.js' });

/* ---------- buildings ---------- */
const built = { stand: 'ground', file: 'js/world' };
A('Buildings', 'balay', 'Lola\u2019s house', /^(stoneWalls|arches|plankWalls|trim|capiz|balcony|roof|roofTrim|shutter-?\d-?\d?|kitchenPipe(Cap)?)$/, [6, 14], built);
A('Buildings', 'bahaykubo', 'Bahay kubo', /^bahayKubo$/, [3, 8], built);
A('Buildings', 'tambalan', 'Karilyo\u2019s hut (tambalan)', /^tambalan$/, [2, 7], built);
A('Buildings', 'pergola', 'Bamboo pergola', /^pergola$/, [2, 4.5], built);
A('Buildings', 'arko', 'Garden arch and its sign', /^(arch|signFace|signRope)$/, [2, 5], built);
A('Buildings', 'karatula', 'Sign with the garden\u2019s name', /^signFace\d+$/, [.2, 3], { ...built, stand: 'hung', apart: true });
A('Buildings', 'altar', 'Small shrine', /^shrine(Roof|Base)$|^candles$|^garlandFlower$/, [1.2, 4], { ...built, whole: true });
A('Buildings', 'atabay', 'Old well (tubod)', /^tubod$/, [.5, 3.5], built);

/* ---------- objects ---------- */
const thing = (id, name, meshes, size, o) => A('Objects', id, name, meshes, size, { stand: 'ground', file: 'js/world', ...o });
thing('tapayan', 'Tapayan jars', /^tapayan$/, [.4, 2.5]); thing('kolonan', 'Clay flower pots', /^clayPots$/, [.2, 2]); thing('papag', 'Papag, bamboo bed', /^papag$/, [.3, 1.2]);
thing('bangka', 'Bangka with its sail', /^bangka$|^sail$/, [.5, 6], { oneOf: true, stand: 'free' }); thing('duyan', 'Duyan, hammock', /^duyan$/, [.3, 2.5], { stand: 'hung' });
thing('parol', 'Parol lanterns', /^parol(Cord)?$/, [.2, 1.6], { stand: 'hung' }); thing('banderitas', 'Fiesta flags on their poles', /^flag\d$|^flagPoles$|^strings$/, [1, 7], { whole: true });
thing('sunlag', 'Porch lamp', /^lampBracket$|^porchLamp$/, [.1, 1.2], { stand: 'house' }); thing('puso', 'Puso, hanging rice', /^puso$/, [.1, 1.2], { stand: 'house' });
thing('radyo', 'Old radio', /^radyo(Grille|Dial|Antenna)?$/, [.1, .9], { stand: 'house', file: 'js/story/house-story.js' }); thing('bato', 'Rocks', /^rock\d$/, [.2, 2.5], { apart: true, stand: 'free', thin: true });
thing('lakang', 'Stepping stones and bed stones', /^stepping$|^bedStone$/, [.02, 9], { stand: 'free', single: true });
const loose = { lubi: ['Coconut', [.12, .4]], mangga: ['Mango', [.05, .2]], bola: ['Sipa ball', [.08, .3]], balde: ['Bucket', [.15, .5]], kolon: ['Kolon, clay pot', [.1, .5]] };
for (const k in loose) thing('luag-' + k, loose[k][0] + ' (can be pushed)', new RegExp(`^loose_${k}\\d*$`), loose[k][1], { file: 'js/game/world-physics.js', stand: 'free', apart: true });
const held = { stand: 'carried', file: 'js/story/ikaw-story.js' };
thing('bayong', 'Bayong, woven bag', /^ik_bayong$/, [.15, .8], held); thing('lapis', 'Pencil', /^ik_pencil$/, [.01, .25], held); thing('talaan', 'Ikaw\u2019s journal', /^ik_journal$/, [.01, .4], held);
thing('lamparilya', 'Lamparilla, oil lamp', /^ik_(lamparilla|glow)$/, [.1, .5], held); thing('libro', 'Lola\u2019s book, cup and garland', /^lola(Book|BookPages|Cup|Garland)$/, [.02, .8], { ...held, file: 'js/story/lola.js', apart: true });

/* ---------- inside the house ---------- */
const room = (id, name, meshes, size) => A('Inside the house', id, name, meshes, size, { stand: 'house', file: 'js/story/house-interior.js' });
room('sulod', 'Room: floor, ceiling, windows, partition', /^in_(floor|ceiling|baseboard|capizIn|winFrames|partition)$/, [2, 5]); room('kurtina', 'Curtains', /^in_curtain(Rods)?$/, [1, 3.5]); room('banig', 'Banig, woven mat', /^in_banig$/, [0, .1]);
room('lamesa', 'Table and chairs', /^in_(table|chairs)$/, [.7, 1.5]); room('pamahaw', 'Breakfast and table setting', /^in_(breakfast|tableset)$/, [.05, 1.5]); room('lampara', 'Capiz lamp', /^in_lamp(Chain)?$/, [.2, 2.5]);
room('santonino', 'House altar', /^in_(altar|altarFlame|rosary)$/, [.3, 2.5]); room('aparador', 'Aparador, wardrobe', /^in_apa(rador|Door)$/, [1.4, 2.6]); room('banggerahan', 'Banggerahan, dish rack', /^in_banggerahan$/, [.4, 2.5]);
room('banga', 'Banga, water jar', /^in_banga$/, [.3, 1.4]); room('makina', 'Sewing machine', /^in_sewing$/, [.6, 1.3]); room('kwadro', 'Framed photographs', /^in_frames$/, [.2, 2]); room('tumba', 'Rocking chair', /^in_rocker$/, [.7, 1.4]);
room('orasan', 'Wall clock', /^in_(clock|pend|clockHands)$/, [.3, 2.4]); room('sala', 'Sala set', /^in_sala$/, [.4, 1.5]); room('tsinelas', 'Slippers', /^in_slippers$/, [.02, .2]); room('tanom', 'House plants', /^in_plants$/, [.2, 2]); room('bentilador', 'Electric fan', /^in_fan(Base|HeadM|BladesM)$/, [.2, 1.6]);

/* ---------- land and water ---------- */
const land = (id, name, meshes, size) => A('Land', id, name, meshes, size, { stand: 'free', file: 'js/world' });
land('yuta', 'Ground', /^ground$/, null); land('dagat', 'Sea', /^sea$/, null); land('langit', 'Sky', /^sky$/, null); land('linaw', 'Pond water', /^pondWater$/, null);

/* ---------- sounds: made in the browser, no sound files ---------- */
const SOUNDS = [['cluck', 'Hen', 'animalSfx'], ['peep', 'Chick', 'animalSfx'], ['crow', 'Rooster', 'animalSfx'], ['bark', 'Dog', 'animalSfx'], ['moo', 'Cow', 'animalSfx'], ['neigh', 'Horse', 'animalSfx'], ['quack', 'Duck', 'animalSfx'], ['step', 'Footstep on grass', 'sfx', 'grass'], ['step', 'Footstep on stone', 'sfx', 'stone'], ['splash', 'Splash', 'sfx', 1], ['rustle', 'Leaves', 'sfx', 1], ['thud', 'Bump', 'sfx', 1], ['jump', 'Jump', 'sfx']];
SOUNDS.forEach(([fn, name, on, arg], i) => LIST.push({ group: 'Sounds', id: 'tingog-' + fn + (arg && arg.length ? '-' + arg : ''), name, sound: { fn, on, arg }, stand: 'free', file: 'js/audio/soundscape.js' }));

/* ---------- parts of things already tested above, and light effects ---------- */
const PARTS = [/^cov/, /^decor/, /^(palm|ban)I\d+L\d$/, /^hamPalm/,                                    // copies of the plants above, spread over the garden
  /^(fauna|itik|i|b|w\d*|e\d|eu|el|wl|wr|bd)$/, /^loose$/, /^face_/, /^(ShibaInu|Cow|Horse|Formal_\w+|iday|bebe|lola)_primitive\d+$/,   // parts of living things (tested as one body), and copies of loose things
  /^av_/, /^(lola|iday|bebe|pilar|bata\d)(Legs|Chest|Face|MouthIn|UA-?\d|FA-?\d)$/, /^person/,                                            // the older bodies built in code: shown only if a loaded one is missing
  /^(flame|ik_flame|shroomGlow\d*|ringGlow|shoot|in_dust|in_steam)$/, /^inkstep$/, /^(studio|test_)/];
G.ASSETS = { list: LIST, limits: LIMITS, parts: PARTS, herd };
})();
