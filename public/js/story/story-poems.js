/* =====================================================================
   story/story-poems.js - the poem Lola reads when a page is done
   The ten flowers of Erlinda K. Alburo's book read HER poem (story/book.js), Cebuano and her own English, used with permission.
   The eight flowers her book does not have (sampaguita, santan, rosas and the side pages) keep a short verse written for the game:
   it says so under the poem, and is never shown as hers. Cebuano first, English under it; ours are for a native speaker to check.
   ===================================================================== */
(() => {
const S = G.STORY = G.STORY || {};
S.POEM_NOTE = ['Dili kini balak ni Alburo: mubo nga bersikulo para sa dula', 'not Alburo’s: a short verse written for the game'];
S.POEMS = {
  sampaguita: { ceb: ['Gagmay nga puti sa kilumkilom,', 'humot nga dili magpataas sa tingog.', 'Gitahi ko ikaw nga walay dagom,', 'sumpa nga wala pa matapos.'],
                en:  ['Small white thing of the dusk,', 'a scent that never raises its voice.', 'I threaded you without a needle,', 'a promise not yet finished.'] },
  santan:     { ceb: ['Gagmayng bituon sa koral,', 'tam-is ang tiil sa matag usa.', 'Nahibalo niana ang mga bata', 'sa wala pa sila makakat-on sa pagbasa.'],
                en:  ['Little stars along the hedge,', 'each one with a sweet foot.', 'The children knew it', 'before they ever learned to read.'] },
  rosas:      { ceb: ['Tunok ug talulot sa samang sanga,', 'wala ka magpili unsay ihatag.', 'Mao nga gihigugma ka sa tanan,', 'ug gisamaran pud ang tanan.'],
                en:  ['Thorn and petal on the same branch,', 'you never choose what to give.', 'That is why everyone loves you,', 'and everyone bleeds a little.'] },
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
};
S.poemFor = id => {
  const b = G.BOOK && G.BOOK.poems[id];
  if (b) return Object.assign({ book: true, note: ['Balak ni ' + G.BOOK.author + ' · ' + G.BOOK.title + ', pp. ' + b.page + '–' + b.enPage, 'her own English beside it · used with permission'] }, b);
  return Object.assign({ note: S.POEM_NOTE }, S.POEMS[id] || { ceb: ['(walay balak pa)'], en: ['(no verse yet)'] });
};
})();
