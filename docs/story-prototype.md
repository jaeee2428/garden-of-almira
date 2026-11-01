# Story prototype (branch `story-prototype`)

A playable placeholder of the game flow and story from `docs/proposal/game-flow.html`.
It is **off by default**. The garden on `main` is unchanged; this only runs with `?story=1`.

Run: `python3 server.py`, then open http://localhost:8765/?story=1&fresh=1

## What you can play
- **Pag-uli (prologue):** you arrive at the gate in third person. Walk to Lola Almira on the papag under the ilang-ilang. The camera eases over your shoulder onto her face while she greets you; she lifts her book from her lap and hands it to you (it appears under your arm).
- **The loop, every page:** Lola reads her note → follow the **waypoint** to the clue places (the well, the cross, the kubo, the gate) and press **E** near the flower to look closer → press **J**: Ikaw lifts the journal and reads; fill the blanks from the word bank → find and pick the flower (**E**: she turns, reaches down, the camera pushes in, the sprig is in her hand) → bring it to Lola (**E**: she reaches out and takes it, you tell her 3 true details, she smells it and claps) → her poem, line by line, Cebuano then English → next page.
- **Four steps** are shown top left for every page: Timailhan · Pahina · Bulak · Lola.
- **Chapters:** one day each. The chapter card runs over a day that passes: the light sweeps to the chapter's hour instead of snapping. **Every day begins at the house**: a shot from the balcony rail down the stairs and over the garden, then Ikaw at the foot of the steps. The window shutters slide open in the morning and shut at night; wood smoke rises from the kitchen chimney in the morning.
- **Chapter IV, the brownout:** the porch light and the windows flicker and die. First task: take the **lamparilla** from the balcony (E). Ikaw carries it (a real light that swings from her wrist) through the dark pages.
- **Fiesta (ending):** start at the house, walk to Lola, read her the book.
- **Side tales:** overheard, not assigned. *Ang Banog ug ang Himungaan* near the hens (I), Juan Pusong on the radio: by the duyan or at the **radio on the balcony rail** (II), the ilang-ilang legend under the tree (III), the alitaptap in the brownout (IV). Kept under "Mga sugilanon" in the journal.
- **Mata ni Lola:** hold **O**. The view goes soft and dim, and strong scents glow.
- **Unsolved flowers** show "???" on hover until their page is done.

## Keys (story mode only)
E talk / pick / take (the prompt says what) · J journal · hold O Mata ni Lola · N next line · ` (backquote) skip the current page · click a subtitle to skip it

## Talking is acted out
Every subtitle line sets a **talk beat** (`G.talkLine`: who, when it began, a seed, a gesture). The speaker starts the line with a gesture chosen for it (open hands for a question, pointing, a hand to the chest, an emphatic chop), bobs the head on the stresses of the words, sways a little; Lola's mouth moves and her brows lift. The listener turns to the speaker, leans in, nods now and then, tilts the head; Ikaw turns to face Lola while she speaks. The Cebuano line arrives word by word in time with it.

## Staging
- `story/cine.js`: shots on springs (never a cut while playing): over the shoulder on Lola while she speaks, a push-in on a picked flower, the balcony shot at the start of each day. Letterbox bars while a shot runs; keys that would move the camera are swallowed. `G.cine.timeTo` sweeps the time of day.
- `story/ikaw-story.js`: Ikaw's bayong (swings with her stride), a pencil behind her ear, the journal (under her arm; in both hands while she reads, head down), the carried sprig, the lamparilla. Her head turns to Lola or the flower she is near; she nods and lifts a hand while she speaks; "examine" plays the model's Interact clip (or a crouch on the hand-built body).
- `story/lola.js`: she hands the book over, reaches for the flower, lifts it to her face and breathes in, claps three times when the page is right; her mouth moves while she speaks.
- `story/house-story.js`: shutters, kitchen chimney + smoke, the radio (card `radyo`), the brownout (porch light + capiz glow off, lamparilla on the balcony), `G.house.startDay`.

## Written vs placeholder
- Written pages: sampaguita, gumamela, santan, dama de noche. The other 14 pages are generated from the flower cards and marked "placeholder".
- **Poems are placeholders** (`story/story-poems.js`): 18 short verses written for the prototype so the reward page can be played and timed. They are not Ma'am Alburo's and the page says so ("pansamantalang balak"). Her poems replace them when they arrive.
- Lola Almira is a placeholder figure built from simple shapes, with spring animation. In story mode Ikaw is the hand-built body too (same art style; the glTF body stays on the main garden).
- Nang Iday, Bebe and Toto Ben speak in subtitles only (no models yet).
- All Cebuano lines are placeholders for a native speaker to check.

## Dev switches
`&fresh=1` reset progress · `&chapter=1..6` start at a chapter · `&lolacam=1.6` frame Lola · `&storyshot=journal|tell|card|mata|sub|poem` open a screen for screenshots

## Files
`public/js/story/story-data.js` (text), `story-poems.js` (placeholder verses), `cine.js` (camera), `lola.js` (Lola), `ikaw-story.js` (Ikaw's props and poses), `house-story.js` (the house), `story.js` (director + UI), `public/css/story.css`.
Hooks: `boot.js` loads them only with `?story=1`; `game/interaction.js` asks `G.storyLabel` / `G.storyPick` when they exist; `game/avatar.js` exposes `A.nodes`; `game/avatar-glb.js` exposes `A.glbBone`, `A.interact()` and the `A.afterPose` hook.
