# Knowledge: the story, the poems, the language and the plants

What the game says, and where it comes from. The technical papers are in [`../references/`](../references/README.md).

## Where the story comes from

The game is inspired by the title *Garden of Almira* by **Erlinda K. Alburo** (Erlinda Kintanar-Alburo), a Cebuano poet and scholar. She was director of the Cebuano Studies Center of the University of San Carlos and has written and edited many works on Cebuano literature and folklore, among them *Sinug-ang: A Cebuano Trio* (with Cora Almerino and Ester Tapia, Women in Literary Arts-Cebu, 1999), *Cebuano Poetry / Sugboanong Balak* (ed., 1988), *Bibliography of Cebuano Folklore* (1979) and *Bisayangdako: Writing Cebuano Culture and Arts* (USC Press, 2015). Her nature poetry, including her work in *Sinug-ang: Bag-ong Haon*, has been studied as environmental writing.

- Her poems are **not** written in her name. Every poem slot in the game says so (`story/story-data.js`, `POEM`), and the verses there now are placeholders (`story/story-poems.js`) until her text arrives with her permission.
- Before presenting or publishing: add the full publication details of her work, and her poem text where the placeholders are (see `../development/proposal/HOW-TO-PRESENT.md`).

## The story

**Lola Almira** is a botanist who is losing her sight. **Ikaw** ("you" in Cebuano) comes home from the city for one summer, the first time in years, and meets her at the bamboo bench (papag) under the ilang-ilang. She gives Ikaw her unfinished book of flowers: *Ikaw na ang akong mata*, "you will be my eyes". **The game begins at that meeting.** Until then there is no journal, so Ikaw has nothing to look flowers up in.

Ikaw is never called he or she. The name is the Cebuano word for "you", and the descriptions call Ikaw "Lola Almira's grandchild" (*apo*).

Each chapter is one day, at one time of day; each page of the journal is one flower, found from clues (Lola's note, a riddle, the smell near the plant, something overheard at a landmark).

| Chapter | Time | Title | Flowers |
|---|---|---|---|
| Prologue | Hapon (afternoon) | Pag-uli · Coming home | sampaguita |
| I | Buntag (morning) | Ang nataran · The yard | gumamela, santan, rosas, bogambilya, pukingan |
| II | Udto (noon) | Lim-aw ug baybayon · The pond and the shore | liryo, canna, heliconia, orkidyas, kadena de amor |
| III | Hapon | Tambal · Remedies | kamia, ilang-ilang, tsampaka, adelfa |
| IV | Gabii (night) | Brownout · When the lights go out | dama de noche, kalachuchi, rosal |
| Fiesta | Buntag | Pagmata · Awakening | a garland of five fragrant flowers that harm nothing, then Ikaw reads the whole book to Lola |

**People:** Lola Almira; Ikaw; Nang Iday, a neighbour who works around the yard; Bebe, a child of the neighbourhood.

**Side tales**, overheard and written at the back of the journal (optional):

| Tale | Kind | Source given in the game |
|---|---|---|
| Ang Banog ug ang Himungaan · The Hawk and the Hen | Pabula | Visayan; Cole, 1916 |
| Juan Pusong | Sugilanon | Visayan; Hart & Hart, 1974 |
| Ang ilang-ilang | Alamat | Sevilla, 1908 (versions differ) |
| Ang alitaptap · The firefly | Alamat | Eugenio, 1996 (versions differ) |

## The language

- Every spoken and narrated line is in Cebuano with an English subtitle. The full text is in [`manuscript/`](manuscript/): `manuscript.md` to read, `manuscript-check.csv` for a Cebuano speaker to check line by line, `glossary.json` for words kept in Cebuano. To read it as a screenplay, chapter by chapter (who speaks, the Cebuano, the English subtitle, narration marked): [`script/`](script/README.md). Both are written from the game itself by `npm run manuscript`, and the checks fail if they are out of date.
- **Status:** none of the lines have been checked by a native Cebuano speaker yet. This is the most important open task for the story.

## The plants

Eighteen hero flowers, each with a card in `public/flowers/<id>/card.js`: names, scientific name, family, how it looks, a fact, what tradition says (*Sa naandan*), what we learned (*Nakat-unan*), and its sources.

| Flower | Scientific name |
|---|---|
| Sampaguita | *Jasminum sambac* |
| Gumamela | *Hibiscus rosa-sinensis* |
| Santan | *Ixora coccinea* |
| Rosas | *Rosa × hybrida* |
| Bogambilya | *Bougainvillea* |
| Pukingan | *Clitoria ternatea* |
| Liryo | water lily and lotus |
| Canna | *Canna indica* |
| Heliconia | *Heliconia* |
| Orkidyas | *Phalaenopsis* |
| Kadena de amor | *Antigonon leptopus* |
| Kamia | *Hedychium coronarium* |
| Ilang-ilang | *Cananga odorata* |
| Tsampaka | *Magnolia champaca* |
| Adelfa | *Nerium oleander* |
| Dama de noche | *Cestrum nocturnum* |
| Kalachuchi | *Plumeria rubra* |
| Rosal | *Gardenia jasminoides* |

**Sources for the plant knowledge**

- **StuartXchange, Philippine Medicinal Plants** (Godofredo U. Stuart Jr., stuartxchange.org): one page per plant with names, botany and reported folk uses. Every card cites it.
- **PTKDL, the Philippine Traditional Knowledge Digital Library** on health (PITAHC with the University of the Philippines).
- **Quisumbing, E. A. (1951). *Medicinal Plants of the Philippines*.** Department of Agriculture and Natural Resources, Technical Bulletin 16, Manila: the classic survey these sources build on.
- Flower photographs on the "Nahuman" cards: Wikimedia Commons, credited on each card (`story/story-data.js`).

**Rules the game keeps**

- Folk uses are told as **tradition, not medical advice**: no doses, no "take this". The game says so on screen and in the README.
- What is dangerous is taught as carefully as any cure: adelfa is poisonous in every part, even its smoke, and the fiesta garland rejects it with the reason.
- The plant knowledge has not been checked by a Cebuano healer and is not taken from Alburo's text. It should be checked with elders and healers before the game is used in a classroom.

## The study's related literature

From the proposal deck (`../development/proposal/index.html`), as cited there. These are the reasons the game exists: knowledge of healing plants is fading between generations, people tend to overlook plants, and games can carry heritage and teach it.

- Anderson, E. F., McLoughlin, L., Liarokapis, F., Peters, C., Petridis, P., & de Freitas, S. (2010). Developing serious games for cultural heritage: A state-of-the-art review.
- Brooke, J. (1996). SUS: A "quick and dirty" usability scale.
- Cerda, C. (2021). Towards a "Filipino" video game: Teaching Filipino culture and identity for video game development.
- Clark, D. B., Tanner-Smith, E. E., & Killingsworth, S. S. (2016). Digital games, design, and learning: A systematic review and meta-analysis.
- Hake, R. R. (1998). Interactive-engagement versus traditional methods: A six-thousand-student survey of mechanics test data for introductory physics courses.
- Hanazaki, N., Herbst, D. F., Marques, M. S., & Vandebroek, I. (2013). Evidence of the shifting baseline syndrome in ethnobotanical research.
- IJsselsteijn, W. A., de Kort, Y. A. W., & Poels, K. (2013). The Game Experience Questionnaire.
- Miano, R. S., Picardal, J. P., Alonso, C. A. G., & Reuyan, D. (2011). Ethnobotanical inventory and assessment of medically-important plant roots in Cebu Island, Philippines.
- Milani, F., Bottoni, M., Maiellaro, A., Crisci, A., Bruschi, P., Giuliani, C., & Fico, G. (2025). Counteracting traditional knowledge erosion: An ethnobotanical survey in Valle Imagna (Bergamo, Italy) to foster intergenerational transfer.
- Mortara, M., Catalano, C. E., Bellotti, F., Fiucci, G., Houry-Panchetti, M., & Petridis, P. (2014). Learning cultural heritage by serious games. *Journal of Cultural Heritage* 15(3), 318–325.
- Parsley, K. M. (2020). Plant awareness disparity: A case for renaming plant blindness.
- Wandersee, J. H., & Schussler, E. E. (1999). Preventing plant blindness.
- Wouters, P., van Nimwegen, C., van Oostendorp, H., & van der Spek, E. D. (2013). A meta-analysis of the cognitive and motivational effects of serious games.
- Zúñiga-Solórzano, M. E., Fabregat, R., & Jové, T. (2025). Characterization of games technologies for learning in the context of intangible cultural heritage.
