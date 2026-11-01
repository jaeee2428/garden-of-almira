/* =====================================================================
   story/story-poems.js - PLACEHOLDER balak for the story prototype (?story=1), one per hero flower
   These are made-up verses written for the prototype so the reward page can be played and timed.
   They are NOT Erlinda K. Alburo's and are never shown as hers: the page says "pansamantalang balak".
   When her poems arrive (with permission), each entry here is replaced by her text and the note is dropped.
   Cebuano first, then a plain English reading under each line. Cebuano is for a native speaker to check.
   ===================================================================== */
(() => {
const S = G.STORY = G.STORY || {};
S.POEM_NOTE = ['Pansamantalang balak · gisulat para sa prototype', 'placeholder verse written for the prototype · not Alburo’s text'];
S.POEMS = {
  sampaguita: { ceb: ['Gagmay nga puti sa kilumkilom,', 'humot nga dili magpataas sa tingog.', 'Gitahi ko ikaw nga walay dagom,', 'sumpa nga wala pa matapos.'],
                en:  ['Small white thing of the dusk,', 'a scent that never raises its voice.', 'I threaded you without a needle,', 'a promise not yet finished.'] },
  gumamela:   { ceb: ['Pula nga payong sa usa ka buntag,', 'mobukad ka nga walay pangutana.', 'Sa gabii mohilom ka na,', 'apan nahinumdom ang koral kanimo.'],
                en:  ['Red umbrella of a single morning,', 'you open without a question.', 'By night you are quiet,', 'but the fence remembers you.'] },
  santan:     { ceb: ['Gagmayng bituon sa koral,', 'tam-is ang tiil sa matag usa.', 'Nahibalo niana ang mga bata', 'sa wala pa sila makakat-on sa pagbasa.'],
                en:  ['Little stars along the hedge,', 'each one with a sweet foot.', 'The children knew it', 'before they ever learned to read.'] },
  dama:       { ceb: ['Wala ka magpakita sa adlaw,', 'magbisti ka lang kon mosalop na.', 'Ang imong alimyon maoy nagdala kanako', 'sa dalan nga dili ko na makita.'],
                en:  ['You never show yourself by day,', 'you dress only when the sun goes down.', 'Your perfume is what carries me', 'along the path I can no longer see.'] },
  rosas:      { ceb: ['Tunok ug talulot sa samang sanga,', 'wala ka magpili unsay ihatag.', 'Mao nga gihigugma ka sa tanan,', 'ug gisamaran pud ang tanan.'],
                en:  ['Thorn and petal on the same branch,', 'you never choose what to give.', 'That is why everyone loves you,', 'and everyone bleeds a little.'] },
  bogambilya: { ceb: ['Papel nga pula ibabaw sa koral,', 'nagsiga bisan walay adlaw.', 'Dili ka bulak, matud nila,', 'apan ikaw ang unang makita gikan sa dalan.'],
                en:  ['Red paper over the fence,', 'burning even without the sun.', 'You are not a flower, they say,', 'but you are the first thing seen from the road.'] },
  pukingan:   { ceb: ['Asul nga nagkatkat sa kawayan,', 'gikuha ko ang imong kolor para sa kan-on.', 'Sa matag tasa nga asul', 'anaa ang imong gagmayng pako.'],
                en:  ['Blue climbing the bamboo,', 'I took your colour for the rice.', 'In every blue cup', 'are your tiny wings.'] },
  liryo:      { ceb: ['Mibukad ka gikan sa lapok,', 'ug walay lapok nga midikit kanimo.', 'Gitudlo mo nga ang kalimpyo', 'dili tungod sa gigikanan.'],
                en:  ['You rose out of the mud,', 'and no mud clung to you.', 'You taught me that clean', 'is not about where you come from.'] },
  canna:      { ceb: ['Bandera nga pula ug dalag sa nataran,', 'nagwagayway sa hangin nga walay kaaway.', 'Ang imong dahon maoy putos sa puso,', 'ang imong bulak maoy pahulay sa mata.'],
                en:  ['Red and yellow flag of the yard,', 'waving in a wind with no enemy.', 'Your leaf wraps the puso,', 'your flower rests the eye.'] },
  heliconia:  { ceb: ['Sungo sa loro nga dili molupad,', 'pula nga mga kamot nga nagtunol og tubig.', 'Moinom ang gagmayng langgam,', 'ug ikaw ra ang magpabilin.'],
                en:  ['Parrot’s beak that never flies,', 'red hands holding out water.', 'The small birds drink,', 'and only you remain.'] },
  orkidyas:   { ceb: ['Wala kay yuta, apan buhi ka,', 'nagkupot sa punoan nga dili imo.', 'Nakat-on ko gikan kanimo', 'nga ang gamot makakaplag sa iyang kaugalingong dalan.'],
                en:  ['You have no soil, yet you live,', 'holding a trunk that is not yours.', 'I learned from you', 'that a root finds its own way.'] },
  kadena:     { ceb: ['Kadena nga walay kandado,', 'gagmayng kasingkasing nga nagbitay sa kawayan.', 'Moagi ang tanan ilawom nimo', 'ug walay usa nga gustong buhian.'],
                en:  ['A chain with no lock,', 'small hearts hanging from the bamboo.', 'Everyone passes beneath you', 'and no one wants to be let go.'] },
  kamia:      { ceb: ['Puti nga alibangbang nga wala molupad,', 'humot sa ulan ug sa kahilom.', 'Ibutang sa buhok sa dalaga,', 'ug ang gabii mosunod kaniya.'],
                en:  ['White butterfly that never flew,', 'scent of rain and of silence.', 'Tucked in a young woman’s hair,', 'and the night follows her.'] },
  ilangilang: { ceb: ['Ilang, Ilang, tawag sa hangin,', 'dalag nga mga tudlo sa taas nga kahoy.', 'Gihatag mo ang imong ngalan sa lana', 'aron dili ka makalimtan sa among mga kamot.'],
                en:  ['Ilang, Ilang, the wind calls,', 'yellow fingers on the tall tree.', 'You gave your name to the oil', 'so our hands would never forget you.'] },
  tsampaka:   { ceb: ['Gagmayng bulak sa dakong kahoy,', 'humot nga moabot una pa sa imong anino.', 'Gisuksok ka sa dalunggan sa mga lola,', 'ug ang pag-ampo nahimong humot.'],
                en:  ['Small flower on a big tree,', 'a scent that arrives before your shadow.', 'The grandmothers tucked you behind the ear,', 'and prayer became a fragrance.'] },
  adelfa:     { ceb: ['Matahom ka, apan ayaw ihikap sa baba,', 'rosas nga walay tunok, apan adunay hilo.', 'Gitudlo ko ikaw sa mga bata', 'aron makakat-on sila sa pagtan-aw lang.'],
                en:  ['You are lovely, but keep hands from the mouth,', 'a rose without thorns, but with poison.', 'I pointed you out to the children', 'so they would learn to only look.'] },
  kalachuchi: { ceb: ['Mahulog ka nga walay kalisod,', 'bug-os gihapon sa yuta.', 'Sa lubnganan nagbantay ka sa mga nawala,', 'ug wala ka mahadlok sa kahilom.'],
                en:  ['You fall without any struggle,', 'still whole on the ground.', 'In the graveyard you keep the lost,', 'and you are not afraid of silence.'] },
  rosal:      { ceb: ['Puti nga gipilo sama sa sulat,', 'humot nga mobasa sa kaugalingon.', 'Gibutang ko ikaw sa bintana', 'aron makasulod ang humot nga gabii.'],
                en:  ['White folded like a letter,', 'a scent that reads itself.', 'I set you on the window sill', 'so the sweet night could come in.'] },
};
S.poemFor = id => S.POEMS[id] || { ceb: ['(walay balak pa)'], en: ['(no verse yet)'] };
})();
