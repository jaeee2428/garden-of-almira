# Knowledge: the story, the poems, the language and the plants

What the game says, and where it comes from. The technical papers are in [`../references/`](../references/README.md).

## Where the story comes from: the book

The game is built on **Erlinda K. Alburo**'s *Sinug-ang* (the copy's running head reads *SINUG-ANG: Bag-ong haon*; the 2021 edition is *Sinug-Ang: A Cebuano Trio*, Alburo, Tapia and Almerino, [USC Publishing House](https://publishinghouse.usc.edu.ph/Books/BookDetails/21), ISBN 978-971-539-182-5; confirm the title page of the copy used before citing). Its first section, *i. Mga Bulak sa Hardin / Garden Blooms* (pp. 12-35), is the anchor: the frame story *Ang Hardin ni Almira* and ten flower poems, each in Cebuano with her own English. **Used with permission.** Alburo (Erlinda Kintanar-Alburo) is a Cebuano poet and scholar, former director of the Cebuano Studies Center of the University of San Carlos.

- The book's text, as the game carries it: [`book/README.md`](book/README.md) (written from `public/js/story/book.js`). How she writes, for anyone writing new Cebuano lines: [`book/LANGUAGE.md`](book/LANGUAGE.md).
- What the game takes from her frame story: **Almira is our Lola Almira.** In her garden she still sees light as her sight dims. The colourful ones grow by the **old well** (*karaang atabay*): antulanga (gumamela), adelfa, pukingan. The **trees towards the high gate** (*habog nga ganghaan*) are kalatsutsi, tsampaka and ylang-ylang. The **dama de noche** grows by the azotea stairs, the **kamya** in the shade and mud under the azotea, and the **rosal** waits for the Virgin of May. The **bombil** (bougainvillea) has climbed over the gate; it is the last in the sprinkler's line and needs water once a week. There are **no roses**: the gardener once offered her the reddest rose, her father had it thrown away, and that is when her sight began to dim. She wrote down the flowers' uses, which others ignore because they trust only the prescription. Her grandmother **Lola Maya** taught her. And the flowers would "take shelter in book and calendar", except the bougainvillea.
- **Her poems are shown in full** when a page of the ten book flowers is done, Cebuano and her English side by side, with the book and page under them (`story/story-poems.js`). The other eight flowers have short verses of ours, and the game says so under each one.

## The story

**Lola Almira** is the Almira of the book, now old, her sight nearly gone. **Ikaw** ("you" in Cebuano) comes home for the first time in years and meets her at the bamboo bench. She gives Ikaw her flower book to finish: *Ikaw na ang akong mata*, "you will be my eyes". The chapters walk her garden in the book's order.

Ikaw is never called he or she: Lola Almira's grandchild (*apo*).

| Part | Time | Title | Pages (side pages, optional, in brackets) | What happens |
|---|---|---|---|---|
| Prologue | Hapon | Pag-uli · Coming home | sampaguita | The meeting; the book handed over |
| I | Buntag | Ang karaang atabay · The old well | gumamela, adelfa, pukingan (santan, from Bebe) | Breakfast (puto maya, sikwate from tablea she ground at dawn); remembering the herbarium; her thirsty friends by the well |
| II | Udto | Ang habog nga ganghaan · The high gate | kalachuchi, tsampaka, ilang-ilang (kadena de amor, from Nang Iday) | The trees; the sungkit for tall flowers; Lola tells Ylang the binukot (shadow play) |
| III | Hapon | Ang mananambal · The healer | rosas (orchids, water lily, canna, heliconia, from Nang Pilar) | Nang Pilar, the healer by the shore, daughter of the old gardener; her remedy game; the red rose and Lola's memory of it |
| IV | Gabii | Sa ilalom sa azotea · Under the azotea | dama de noche, kamia, rosal | Brownout under a full moon; the queen of the night (shadow play); the Flores de Mayo children sing at the cross |
| V | Kaadlawon | Ang bombil · The bougainvillea | bogambilya | Dawn: the watering round, from the old well along the line, three plants a fill, refilled at the atabay, the bombil last (the book: she can go a week without water); the one that stays |
| Fiesta | Buntag | Pagmata · Awakening | a garland, then the book | Ikaw reads Lola the whole book |

**People:** Lola Almira; Ikaw; **Lola Maya** (her grandmother, in memories and in every remedy); Nang Iday, a neighbour who works around the yard; Bebe, her daughter; **Nang Pilar**, the mananambal by the shore, daughter of the gardener who offered the rose; **Inday Tess and Dodong**, children of the Flores de Mayo.

**Tales**, written at the back of the journal; the ones marked ▶ play as a *karilyo*, the shadow play once shown in Philippine towns with paper figures behind a lamp-lit cloth (`story/karilyo.js`):

| Tale | Kind | Told by | Source |
|---|---|---|---|
| ▶ Nganong motuktugaok ang sunoy · Why the rooster crows | Sugilanon | Nang Iday (I, optional) | Retold from *Cebuano Folktales 1: A Bilingual Reader for All Ages*, Alburo (ed., tr.), University of San Carlos |
| Juan Pusong | Sugilanon | the radio (II, optional) | Visayan; Hart & Hart, 1974 |
| ▶ Si Ylang nga binukot · Ylang, the cloistered maiden | Alamat | Lola (II) | Alburo's *Ylang-Ylang*; on the binukot: Magos (1995), Muyco (2016) |
| ▶ Nganong dala-dala sa bao ang iyang balay · Why the turtle carries his house | Sugilanon | Nang Pilar (III, optional) | Retold from *Cebuano Folktales 1* (Alburo, USC) |
| ▶ Ang hara sa kagabhion · The queen of the night | Alamat | Lola (IV) | Alburo's *Dama de Noche* |
| ▶ Ang alitaptap · The firefly | Alamat | Bebe (IV, optional) | Eugenio, 1996 (versions differ) |
| ▶ Ang Banog ug ang Himungaan · The Hawk and the Hen | Pabula | Nang Iday (V, optional) | Visayan; Cole, 1916 |

## Folk medicine: what the game says, and how

Lola's remedies are the book's (each attributed, as Alburo does, to Lola Maya: *ni Lola pa*). Nang Pilar's game uses five of the ten plants the Department of Health promotes under the Traditional and Alternative Medicine Act (RA 8423, 1997; [text](https://wipolex-res.wipo.int/edocs/lexdocs/laws/en/ph/ph050en.pdf), [PITAHC](https://pitahc.gov.ph/)): lagundi (cough, asthma), akapulko (ringworm, athlete's foot), bayabas (washing wounds), yerba buena (aches), tsaang gubat (stomach ache). She teaches *tuob* (steam) and ends with the rule the game keeps everywhere: plant remedies do not replace a doctor when it is serious. The adelfa is always poison; nothing in the game tells a player to eat or drink a plant. The *mananambal* as a figure: Cebuano folk healers who use mostly plants alongside prayer; see `../references/README.md` § 13.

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
