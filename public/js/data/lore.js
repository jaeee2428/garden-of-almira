/* =====================================================================
   data/lore.js - info cards for everything clickable that is not one of the 14 flowers
   Keyed by the `kind` used in G.hot entries (world, fauna, fx modules).
   ===================================================================== */
G.INFO_OTHER = {
  // things of the yard
  puso: { ceb: 'Puso', sci: 'hanging rice', color: '#8ec253', fact: 'Rice boiled inside a woven pouch of coconut leaf. A Cebuano fiesta table is unthinkable without it, and it is eaten with lechon, inasal and grilled fish.' },
  candle: { ceb: 'Kandila', sci: 'candle', color: '#ffd27a', fact: 'Lighting a candle at a roadside cross is an everyday act of devotion in Cebu. Click each one to light or snuff it.' },
  shrine: { ceb: 'Krus', sci: 'the roadside cross', color: '#caa56a', fact: 'Small crosses and shrines stand at crossroads and gates across the Visayas. This one is draped with sampaguita garlands. Cebu\'s Magellan\'s Cross dates to 1521. Many Visayan healers pray as they heal, whispering an orasyon over the herbs.' },
  bangka: { ceb: 'Bangka', sci: 'outrigger boat', color: '#c0905c', fact: 'The outrigger canoe that has carried fishermen and families between the islands for centuries. The two bamboo floats keep it steady in the swell.' },
  // trees, buildings, props
  mangga: { ceb: 'Mangga', sci: 'Mangifera indica', color: '#ffc23a', fact: 'A mango tree shades a yard for generations. Cebu is famous for its sweet dried mangoes, a favourite pasalubong (gift) that visitors carry home.' },
  kawayan: { ceb: 'Kawayan', sci: 'bamboo', color: '#a8b24a', fact: 'The backbone of rural life in the Philippines: house posts, floors, fences, ladders and the outriggers of a bangka are all bamboo. A clump rustles loudly in the wind.' },
  tambalan: { ceb: 'Tambalan ni Nang Pilar', sci: 'the healer’s shed', color: '#8a5a8c', fact: 'Where a mananambal works: bundles of lagundi, akapulko, bayabas and yerba buena drying from the beam, bottles of lana (herbs steeped in coconut oil), a clay pot for tuob, the steam you breathe under a blanket for a cold. Folk healers like Nang Pilar learn from their elders; the Department of Health now lists ten of these plants as herbal medicines. Plant remedies do not replace a doctor when it is serious.' },
  bahaykubo: { ceb: 'Bahay Kubo', sci: 'the nipa hut', color: '#c7a766', fact: 'The traditional house of the Philippines: raised on stilts, walled with woven bamboo and roofed with thatch. It stays cool and lets the breeze run straight through. Bundles of leaves and roots for tea, tuob (steam) and palina (cleansing smoke) are hung under the eaves to dry.' },
  tubod: { ceb: 'Tubod', sci: 'the well', color: '#9a9a96', fact: 'A well like this was a gathering place in a village, where neighbours drew water and traded news, and where remedies were shared by word of mouth: which leaf for a fever, which root for a cough.' },
  duyan: { ceb: 'Duyan', sci: 'the hammock', color: '#e0522a', fact: 'A hammock slung between two coconut palms is the Visayan way to rest through the afternoon heat. The word duyan also means a baby’s cradle.' },
  tapayan: { ceb: 'Tapayan', sci: 'clay jar', color: '#b0643a', fact: 'Big clay jars that store water, rice, or ferment vinegar and wine. A tapayan by the stairs is a very Filipino sight. Healers also keep lana, coconut oil steeped with roots and herbs for hilot (healing massage), in small jars like these.' },
  // folk-tale lights
  parol: { ceb: 'Parol', sci: 'star lantern', color: '#ffc24a', fact: 'The star lantern of the Philippines, made of bamboo and capiz shell or paper, hung at Christmas (its name comes from the Spanish “farol”, lantern). San Fernando, Pampanga is famous for giant ones.' },
  fairyring: { ceb: 'Uhong', sci: 'a ring of mushrooms', color: '#9fe8ff', fact: 'Mushrooms (uhong) often spring up in a neat ring on damp ground after the rain. In the garden a few of them glow softly in the dark.' },
  // you
  ikaw: { ceb: 'Ikaw', sci: 'apo ni Lola Almira · Lola Almira’s grandchild', color: '#ee9c8a', fact: 'Grew up in the city and comes home to Lola for one summer, the first time in years. Long ago Lola taught Ikaw the names of the flowers; now Lola cannot see them. Walk with W A S D.' },
  // animals
  hen: { ceb: 'Manok', sci: 'native chicken (hen)', color: '#c8782a', fact: 'Free-range native chickens scratch around almost every Visayan yard. The hen leads her chicks, clucking, and teaches them where to peck.' },
  rooster: { ceb: 'Tandang', sci: 'native rooster', color: '#d06a1a', fact: 'The rooster guards the flock and crows at first light. Native roosters are lean and long-legged, with a glossy green-black tail.' },
  iro: { ceb: 'Iro', sci: 'askal, the native dog', color: '#a8743a', fact: 'Every Visayan yard has a dog or two: brown askal (asong kalye) who guard the gate, nap in the shade under the house and walk you to wherever you are going. Click to say hello.' },
  baka: { ceb: 'Baka', sci: 'cow', color: '#8a5a34', fact: 'Cows graze tethered on the edges of the yard and the fields, and are moved to fresh grass morning and afternoon. Their dung goes on the garden beds.' },
  kabayo: { ceb: 'Kabayo', sci: 'horse', color: '#7a4a2a', fact: 'In the hills of Cebu small sturdy horses still carry harvests and people along mountain trails where no road goes.' },
  itik: { ceb: 'Itik', sci: 'duck', color: '#e8e2d2', fact: 'Ducks are raised beside ponds and rice paddies across the Visayas; their eggs become balut and salted red eggs. The ducklings follow their mother in a line.' },
  sisiw: { ceb: 'Sisiw', sci: 'chick', color: '#ffd65a', fact: 'Chicks stay close to the mother hen all day and hide under her wings when it rains or when a hawk passes.' },
  maya: { ceb: 'Maya', sci: 'Passer montanus', color: '#a0522d', fact: 'The Eurasian tree sparrow, locally called maya, lives around houses and rice fields all over the Philippines. It nests in roofs and tree holes.' },
  tagak: { ceb: 'Tagak', sci: 'egret', color: '#ffffff', fact: 'Egrets stand still at the edge of ponds and rice paddies and strike with a quick stab of the bill. They sleep in tall trees at dusk.' },
  alibangbang: { ceb: 'Alibangbang', sci: 'butterfly', color: '#ffd24a', fact: 'The Cebuano word for butterfly. They sip nectar from flowers and rest with their wings open when the sun is warm.' },
  gamugamo: { ceb: 'Gamu-gamo', sci: 'moth', color: '#d8cdb0', fact: 'Moths come out at night and circle any light. The porch lamp of a Visayan house is always surrounded by them.' },
};
