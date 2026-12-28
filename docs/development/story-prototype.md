# Story prototype (branch `story-prototype`)

A playable placeholder of the game flow and story from `docs/development/proposal/game-flow.html`.
It is **on by default**: the plain address plays it (`?story=0` opens the garden alone). The address bar is not rewritten.

Run: `python3 scripts/server.py`, then open http://localhost:8765/ (add `?fresh=1` to start over)

## What you can play
- **Pag-uli (prologue):** you arrive at the gate in third person. Walk to Lola Almira on the papag under the ilang-ilang. The camera eases over your shoulder onto her face while she greets you; she lifts her book from her lap and hands it to you (it appears under your arm).
- **The loop, every page:** Lola reads her note → follow the **waypoint** to the clue places (the well, the cross, the kubo, the gate) and press **E** near the flower to look closer → press **J**: Ikaw lifts the journal and reads; fill the blanks from the word bank → find and pick the flower (**E**: she turns, reaches down, the camera pushes in, the sprig is in her hand) → bring it to Lola (**E**: she reaches out and takes it, you tell her 3 true details, she smells it and claps) → her poem, line by line, Cebuano then English → next page.
- **Four steps** are shown top left for every page: Timailhan · Pahina · Bulak · Lola.
- **Chapters:** one day each. The chapter card runs over a day that passes: the light sweeps to the chapter's hour instead of snapping. **Every day begins at the house**: a shot from the balcony rail down the stairs and over the garden, then Ikaw at the foot of the steps. The window shutters slide open in the morning and shut at night; wood smoke rises from the kitchen chimney in the morning.
- **Chapter IV, the brownout:** the porch light and the windows flicker and die. First task: take the **lamparilla** from the balcony (E). Ikaw carries it (a real light that swings from Ikaw's wrist) through the dark pages.
- **Fiesta (ending):** start at the house, walk to Lola. She asks for a garland for the Santo Niño: **Hikay og kuwintas**, pick 5 flowers that are fragrant and harm nothing (wrong picks, like adelfa, get her reason). Then Ikaw reads her the whole journal, a page turning for every flower, Lola's last words, the garden awakens, and an end card (keep walking or start again).
- **Side tales:** overheard, not assigned. *Ang Banog ug ang Himungaan* near the hens (I), Juan Pusong on the radio: by the duyan or at the **radio on the balcony rail** (II), the ilang-ilang legend under the tree (III), the alitaptap in the brownout (IV). Kept under "Mga sugilanon" in the journal.
- **Mata ni Lola:** hold **O**. The view goes soft and dim, and strong scents glow.
- **Unsolved flowers** show "???" on hover until their page is done.

## Keys (story mode only)
Enter talk (Lola, Nang Iday, Bebe) · I pick / take (flower, lamp, radio) · mouse click works for both · J journal · hold O Mata ni Lola · N next line · ` (backquote) skip the current page · click a subtitle to skip it

## Talking is acted out
Every subtitle line sets a **talk beat** (`G.talkLine`: who, when it began, a seed, a gesture). The speaker starts the line with a gesture chosen for it (open hands for a question, pointing, a hand to the chest, an emphatic chop), bobs the head on the stresses of the words, sways a little; Lola's mouth moves and her brows lift. The listener turns to the speaker, leans in, nods now and then, tilts the head; Ikaw turns to face Lola while she speaks. The Cebuano line arrives word by word in time with it.

## Staging
- `story/cine.js`: shots on springs (never a cut while playing): over the shoulder on Lola while she speaks, a push-in on a picked flower, the balcony shot at the start of each day. Letterbox bars while a shot runs; keys that would move the camera are swallowed. `G.cine.timeTo` sweeps the time of day.
- `story/ikaw-story.js`: Ikaw's bayong (swings with each stride), a pencil behind the ear, the journal (under the arm; in both hands while reading, head down), the carried sprig, the lamparilla. Ikaw's head turns to Lola or the nearby flower; Ikaw nods and lifts a hand while speaking; "examine" plays the model's Interact clip (or a crouch on the hand-built body).
- `story/lola.js`: she hands the book over, reaches for the flower, lifts it to her face and breathes in, claps three times when the page is right; her mouth moves while she speaks.
- `story/house-story.js`: shutters, kitchen chimney + smoke, the radio (card `radyo`), the brownout (porch light + capiz glow off, lamparilla on the balcony), `G.house.startDay`.

## Written vs placeholder
- All 18 pages are written (note, riddle, blanks, clues at the tubod, krus, kubo, ganghaan or balay, traits to tell Lola, and most have a few lines after the poem). Content is in `story-data.js`; the flower cards' folk uses are the source.
- Flowers built as scenery (the pond lilies, the ilang-ilang trees, the orchids on the trunks, the kadena on the pergola) are found, marked and picked like the bed plants (`spotsOf` in story.js).
- **Poems are placeholders** (`story/story-poems.js`): 18 short verses written for the prototype so the reward page can be played and timed. They are not Ma'am Alburo's and the page says so ("pansamantalang balak"). Her poems replace them when they arrive.
- Lola Almira is a placeholder figure built from simple shapes, with spring animation.
- Nang Iday, Bebe and Toto Ben speak in subtitles only (no models yet).
- All Cebuano lines are placeholders for a native speaker to check.

## Dev switches
`&fresh=1` reset progress · `&chapter=1..6` start at a chapter · `&lolacam=1.6` frame Lola · `&storyshot=journal|tell|card|mata|sub|poem` open a screen for screenshots · `&procavatar=1` the hand-built Ikaw instead of the glTF body

## Files
`public/js/story/story-data.js` (text), `story-poems.js` (placeholder verses), `cine.js` (camera), `lola.js` (Lola), `ikaw-story.js` (Ikaw's props and poses), `house-story.js` (the house), `story.js` (director + UI), `public/css/story.css`.
Hooks: `boot.js` loads them only with `?story=1`; `game/interaction.js` asks `G.storyLabel` / `G.storyPick` when they exist; `avatar/ikaw.js` exposes `A.nodes`; `avatar/body.js` exposes `A.glbBone`, `A.interact()` and the `A.afterPose` hook.

## Pacing: cutscene, play, cutscene (Nov 2026)
Every day runs the same way, so the player always knows whether they are watching or playing:
1. **Cutscene:** the chapter card while the light sweeps to the new hour, then the balcony shot, then Ikaw at the foot of the stairs.
2. **Play:** walk to Lola (the arrow points at her; in the brownout, first the lamp).
3. **Cutscene:** Lola tells you what today is about (the chapter's `intro` in story-data.js). In chapter III she also tells the ilang-ilang legend; in IV, Bebe is scared of the dark and Lola tells the alitaptap story.
4. **Play:** the pages. The arrow points at the next clue place, at Nang Iday when she holds the clue, then at the flower itself, then back at Lola.
5. **Cutscene:** each solved page, Lola's poem; the last page of the day, a short closing exchange (`outro`), then the next day.
Anyone who speaks is on screen: the camera frames them over Ikaw's shoulder (Lola, Nang Iday, Bebe, the radio). Nang Iday and Bebe are now models (story/people.js): Nang Iday works at the tubod, the kubo, the krus or by the house and moves only while you are far away; Bebe stays with her, or with Lola in the brownout.
**Side stories are optional:** chapter I Nang Iday has a story (press Enter by her), chapter II the radio on the balcony is on (press I). The goal line says when one is waiting.

## Restart a chapter
Journal (J) → **Tanang pahina**: every day you have reached has *Sugdi pag-usab · restart*. It undoes that day and every later day (pages, clues, picked flowers, the day's side story) and reloads at the start of that day; earlier days stay solved. Restarting the prologue starts the whole story over.

## Checks
`scripts/mac/validate.sh` (and `scripts/mac/validate.sh "chapter=5"`) runs `public/js/dev/validate.js` in the real scene: HUD overlap / off-screen / overflow, NaN transforms, Nang Iday and Bebe on the ground and not inside anything, Ikaw's hands outside the body, the bayong clear of Ikaw, story meshes above the ground. Run it after every model or UI change (skill `model-validator`). In a browser: `&validate=1&log=1&showlog=1`.
