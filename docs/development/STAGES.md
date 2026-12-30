# How the game was built: the stages

The order things were made in, and what each stage was for. Details of every change are in [`../../CHANGELOG.md`](../../CHANGELOG.md) and the git history; this page is the overview.

## Stage 1 · A garden to walk in (5–9 October 2026)

- One browser page with Babylon.js: land, sky, sea, a day that passes, a garden of Philippine plants, wind in every leaf.
- Split into modules by job (engine, world, flora, fauna, effects, game) with one load order in `boot.js`.
- **Ikaw** arrives: first a hand-built body, then an animation pass following the principles of animation (springs and easing, anticipation, follow-through, lean, idle shifts). Gait solved from leg length so the feet do not skate.
- One folder per hero flower (`public/flowers/<id>/`) with a card, a model and renders.
- Then a ready-made CC0 body for Ikaw (Quaternius), driven by the game's own movement code.

## Stage 2 · What the game is about (12–27 October 2026)

- The concept note: a herbarium journal you complete by deduction, chapters by time of day, Cebu folklore around it.
- **Lola Almira**, a botanist going blind, and her fading book of poems and knowledge; "be my eyes".
- Each flower card gains *Sa naandan* (in tradition) and *Nakat-unan* (what we learned), from Visayan herbal practice and oral tradition.
- The thesis proposal deck and the game-flow plan (`proposal/`), with the related literature.
- The story prototype: chapters as days, the journal, the deduction loop, side tales.

## Stage 3 · The story, played (1–2 November 2026)

- Acted-out dialogue, camera staging, pacing as cutscene, play, cutscene.
- The house: upstairs, stairs, balcony, breakfast of puto maya and sikwate, memories of Lola as a young botanist floating over the table, cats, a clock, curtains in the breeze.
- Arms that never pass through the body; a validator that checks models and screens.

## Stage 4 · Online, for everyone (21–22 December 2026)

- Hosting moved to Cloudflare; quality levels for ordinary laptops; all 18 story pages and the fiesta ending.
- Optional **Log in with MANGOs**: saves kept with the account, and any MANGOs avatar can walk in the garden.
- An indie-game interface made from the house (capiz, narra, terracotta), then simplified to lettering over the garden.
- Animals that are solid and move at the speed of their own feet.

## Stage 5 · Kept safe and checkable (24 December 2026)

- The repository reorganised; checks on every commit and push, and every night; the performance budget; signed commits; `main` protected.
- The **manuscript**: every line of the story, written from the game, with a sheet for a Cebuano speaker.
- Phones and tablets: thumbs, a low-poly garden of its own, a performance panel.
- Real bodies for Nang Iday, Bebe and Lola, from the same CC0 pack as Ikaw.

## Stage 6 · Bodies and faces (24–28 December 2026)

- Sculpted faces that blink, look and speak; hair grown on the same head; true colours in sun and shade.
- Physics: things roll, float and tip; people and animals are solid.
- Any skeleton walks, and a figure without one is given one (auto-rigging in the browser); the avatar chooser.
- Phones always landscape.
- **Joint limits**: every body keeps to what its skeleton can do; Ikaw jogs instead of sprinting.
- No placeholder body while an avatar downloads; the journal hint only after meeting Lola; Esc only lets go of the mouse and closes panels (M is the menu, B the sound); Ikaw described without he or she.
- This documentation folder, with the papers each decision rests on.

## Stage 7 · The book (28 December 2026)

- Erlinda K. Alburo's *Sinug-ang* (*i. Mga Bulak sa Hardin*) typed into the game (`public/js/story/book.js`) and made its anchor: the chapters follow Almira's garden, the ten book flowers show her poems in full (used with permission), the clues come from her text.
- The rose as the story's secret; Nang Pilar, the mananambal, and her remedy game; the Flores de Mayo children; tales as karilyo shadow plays; side pages offered by the neighbours.
- A calmer journal; Lola's hands and her cup at breakfast; the running stretch fixed; phones sharper and older iPhones started (earlier that day).

## Stage 8 · Testing for the paper (29 December 2026)

- An asset test page and a performance recorder (`/test`, [how to use them](../workflows/TESTING.md)), matching the tests in Chapter 3 of the proposal.
- The first run of the asset test found and mended: floating wedelia flowers, an orchid stem apart from its leaves, candle tops lit from the wrong side, a stiff shoulder towel, far versions that did not match the full plant, and leaves with far too many triangles.

## Stage 9 · TINTA becomes part of the game (30 December 2026)

- The journal opens on a living ink map of the garden. Each patient helped wakes one power on it, one for every chapter, and golden footprints lead to whatever is asked for ([how it works](../architecture/LIVING-INK.md)).
- Many more things it can answer, all from the game's own notes, and lessons drawn one step at a time.

## What is next

- The asset test answered by eye for all assets, and the performance test on a low-end laptop, a mid-range laptop and a phone.
- A native Cebuano speaker checks the manuscript (`../knowledge/manuscript/manuscript-check.csv`).
- The eight flowers the book does not have: keep our short verses, or ask Ma'am Alburo for more poems.
- The copy's title page: confirm the edition (running head *Sinug-ang: Bag-ong haon*) before citing it in the thesis.
- The healing-plant knowledge checked with elders and healers.
- The study itself: playtests with Cebuano students, the usability scale and the learning measures from the proposal.
