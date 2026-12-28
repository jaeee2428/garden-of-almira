# How Alburo writes: notes for writing the game's Cebuano

What we learned from reading her ten flower poems and the frame story side by side (`README.md` here, typed from the book). The game's own lines should sound like they belong in the same garden: the same voice, the same habits. Read these notes before writing a new line. Every line that is not hers still goes to a native speaker (`docs/knowledge/manuscript/manuscript-check.csv`).

## Her voice

- **Plain and close.** No ornament for its own sake: a fact about the plant, a memory, a turn at the end. Most poems end on a small surprise. The adelfa was the first flower after Hiroshima; the bombil's true flower is three small white ones; the ylang-ylang is tucked into a book so the scent comes with the reading. **The game does the same**: a page's last line (`after`) turns the fact into a feeling.
- **The flowers are "siya" (she).** Every flower is a person: *siya*, *niya*, *kaniya*, and in her English *she*, *her*. They are thirsty friends (*uhaw niyang mga higala*), they bow in shame (*naminghoy sa kaulaw*), they take shelter (*mobakwit*). Lola Almira talks about her plants the same way.
- **"Ni Lola pa" and "kuno".** Knowledge comes with its source: *ug ni Lola pa* ("and as Lola said"), *matod sa sugilon* ("the old tale says"), *kuno* (hearsay: "they say"), *matod ni John Iremil* ("says John Iremil"). The remedies are always Lola Maya's, not the speaker's own. **In the game**: Lola quotes Lola Maya, Nang Iday says *kuno*, and nobody claims a cure as fact.
- **Use, then wonder.** Each poem moves from what the plant is for (tea, soap bubbles, a lei, oil for blood pressure) to a story (a legend, a custom, a memory of the Flores) to the speaker's own feeling.

## Words and forms she uses

| Form | In her poems | What it does |
|---|---|---|
| **-a** on the noun after *kini/niining* | *niining bulaka*, *kining ngalana*, *aning kamya* | "this very flower": close, a little tender. Lola uses it: *kining bulaka*. |
| **-on** adjectives | *mabulokon* (colourful), *tunokon* (thorny), *humokon* (soft), *lapokon* (muddy), *kapoyon* (the tired), *kalimtanon* (the forgetful) | Describes by what something is full of. Good for clues. |
| **ma-/maka-** of what a plant can do | *makapakalma* (can calm), *makahilo* (poisonous), *makaayo* (heals), *makaalibyo* (relieves) | The remedy words; a clue's *Gamit* blank uses them. |
| Old words kept | *atabay* (well), *ganghaan* (gate), *gula* (the outside), *pungango* (bough), *alimyon* (fragrance), *anunugba* (moth), *bangkiyod* (wagtail), *biday* | The game says *atabay*, not *tubod*, for Almira's well, and *ganghaan* for the gate. |
| Spanish words, unchanged | *alta presyon*, *semana*, *kolor*, *rigadera* (watering can), *azotea*, *katsila*, *Flores*, *Birhen*, *el tor* | Cebuano as it is spoken. Do not "purify" them. |
| English words, unchanged | *Number Five*, *turista*, *Hawaiian*, *Chanel* | The same: say what people say. |
| Spelling | *kalatsutsi* (also *kalachuchi* in the same poem), *tsampaka*, *ylang-ylang*, *kamya* (*kamia* on the flower card), *bombil* (*bogambilya*) | Both spellings live side by side; the flower cards keep the book's names among their *names*. |

## How she translates

- **Not line for line.** Her English is a second poem, not a gloss: lines merge or split (Antulanga has 16 Cebuano lines, 15 English; Dama de Noche 23 and 20). **So the game shows her two versions side by side as wholes**, never paired line by line (`story.js > solvePage`, `.verse.book`).
- **She translates the meaning, and keeps the name.** *Antulanga* stays *antulanga* in the English, with *gumamela* beside it; *rosal* stays *rosal* even as the title becomes *Gardenia*.
- **She keeps the frankness.** Blue ternate's shape, ylang-ylang as an aphrodisiac, the adelfa's poison: said plainly, without a wink. The game keeps her text whole; in our own lines for children (Bebe), we say less.

## Using this in the game

- New Cebuano lines (clues, Lola's notes, Nang Pilar's remedies) follow the table above: the source of the knowledge (*matod ni Lola Maya*), the flower as *siya*, the -on and maka- forms, the old words.
- English subtitles follow her translations: the meaning in plain English, the Cebuano names kept.
- Any fact a clue gives about the ten book flowers comes from her poem or the frame story. If it does not, it is marked in `story-data.js` as ours.
