# Changelog

What a player (or the person keeping the game running) will notice. Newest first.

## 2026-12-30
- **The journal opens on TINTA, and TINTA is a living map:** the garden in ink, with everyone's names and footprints moving where they really are.
- **Every patient you help wakes an ink**, a new power on the map: footsteps, clues, the flowers you still need, who has a story, scents, the line of water, and at the end the whole map in colour.
- **"Lead me there"** puts golden footprints on the ground of the garden, to any person, place, clue or flower.
- **TINTA knows much more:** how every flower looks, smells and is called, the people, the trees and animals, Cebuano words, how to play, where someone is and what to do now. You can ask a follow-up ("what does it smell like?").
- **"Show me, step by step"** turns an answer into up to nine drawings, from knowing the plant to when to see a doctor.
- **TINTA has its name in the game:** the journal tab "Living ink" is now **TINTA**, and it shows from the start (before you meet Lola it says how to open it).
- **O is Lola's eyes** everywhere: the hint line, the phone button, the goals and the keys list called it "smell" or "Mata", or left it out.
- **Nightly: a watch for tests that only pass sometimes.** The quick tests run once more with no second try, on a machine made four times slower. A test that quietly waits a fixed number of seconds now fails there, where it is expected, instead of failing a push at random.
- The animal test no longer depends on where the dog and the cow happen to stand, or on how fast the machine is: it pushes until you stop getting nearer and then measures how deep inside the body you are.
- The performance recorder marks a run that recorded fewer than 20 frames, so a device that stalls is visible in the results instead of quietly giving a wrong average.
- The first trial runs of both test tools are in [docs/testing/2026-12-30](docs/testing/2026-12-30/).

## 2026-12-29
- **Test page** (`/test`): an asset test that shows every plant, person, animal, building, object and sound one at a time, and a performance test that records the average frames per second and the 95% floor on any device.
- **Full detail is much lighter:** about half the triangles (18.9 to 9.6 million in the test view) for the same picture, and 14 to 19% fewer at the other levels. The leaves of the mango trees and the bamboo are simpler, and triangles that covered nothing are gone from every plant.
- **The garden opens about a third sooner** (10.2 to 6.5 seconds of building on the same machine, Balanced): laying out the plants asked for the distance to the path in a slow way.
- **Plants no longer change size or brightness** as you walk up to them.
- **Found by the asset test and mended:** wedelia's flowers floated beside the plant, the orchid's stem did not reach its leaves, candle tops were lit from the wrong side, the shoulder towel stood out behind Nang Iday and Nang Pilar, and a hoof of the horse or cow could snap across when it changed from walking to standing.
- **The living ink**, a new page in the journal: help a patient a day on an ink map of the garden, or ask it anything. Rules based on studies decide, a search finds the notes, and a free AI model words the answer, drawn as small sketches. `docs/architecture/LIVING-INK.md`.
- **Telling Lola about the flower** is in English now (with the Cebuano under it), beside a drawing of the flower. What was right stays chosen.
- **A finished page** shows only the flower and its poem: the pen draws the flower, colour washes in, and it turns into the photograph. Everything else is behind "About this flower".
- **Plain words on every button, menu, goal and tab.** Cebuano stays in the story, always with its English.
- **Picking a flower:** Ikaw steps up to it, the hand goes to the flower, takes it and brings it to the chest, filmed from the side.
- **People face each other when they talk**, body and all. Lola is as big as Ikaw. The braid no longer trembles, and the neighbours' joints no longer jump. A new check on GitHub watches all of it frame by frame (`smooth`).
- **A hen can no longer push the cow:** animals now make way for each other by weight. A walking cow used to slide 30 cm aside for a hen (the nightly test caught it).
- **Nothing walks through solid things any more:** rocks taller than a shin, the trunks of the kalachuchi and tsampaka trees and banana stems are now solid, with a small gap so skin never touches stone or bark. Flowers and leaves stay soft and part as you pass. The rules: `docs/architecture/COLLISION.md`.
- **Ikaw's braid stays out of the body:** it used to sink 5 to 15 cm into the back when running or looking up; now it is turned back out.
- **Lola keeps her own low-poly hands** (the finger reshaping is off; her cup still sits in her hand).
- **The watering round at dawn (chapter V):** Ikaw carries Lola's rigadera from the old well along the book's line of flowers, the well's colourful ones, the gate's trees, the azotea's night flowers, and waters the bombil last, "because she can stay a whole week without drinking". The can waters three plants a fill; refill it at the atabay. The bombil's page opens once the line is done.
- Nang Pilar's and the Flores children's bodies load one at a time, in quiet moments, so a slow phone does not stutter a few seconds into the game.
- Dependabot is off and every commit in the repository is now under Princess Jaena's account.

## 2026-12-28 (evening): the story now stands on Erlinda K. Alburo's book
- **The garden is Almira's, as in her book.** The chapters walk it in her order: the colourful ones by the **old well** (antulanga, adelfa, pukingan), the **trees towards the high gate** (kalatsutsi, tsampaka, ylang-ylang), **under the azotea** at night (dama de noche, kamya, rosal), and the **bougainvillea** at dawn, last in the watering line. The prologue's sampaguita and the breakfast stay.
- **Her poems, in full.** When one of the ten book flowers' pages is done, Lola reads Alburo's poem: her Cebuano and her own English side by side (used with permission). The clues and Lola's notes now come from the poems: Lola Maya's tea, the moth that finds no sweetness, Joy and Number Five, the binukot, the queen of the night, Flores de Mayo.
- **A secret: the rose.** There are no roses in Lola's garden any more. A new chapter, **Ang mananambal**, takes Ikaw to **Nang Pilar**, the healer by the shore. She is the daughter of the gardener who once offered young Almira the reddest rose. Her shed has drying herbs, bottles of lana and a pot for tuob, and her father's roses grow behind it. Bring Lola a rose, and a memory comes back.
- **Nang Pilar's remedies**, a small game: match the complaint to the herb (lagundi, akapulko, bayabas, yerba buena, tsaang gubat, from the Department of Health's ten). She always adds: if it is serious, see a doctor.
- **The tales as shadow plays (karilyo):** Ylang the binukot, the queen of the night, why the rooster crows and why the turtle carries his house (both from Alburo's *Cebuano Folktales 1*), the firefly, the hawk and the hen. Paper puppets behind a lamp-lit cloth, above the subtitles.
- **More people:** Nang Pilar; Inday Tess and Dodong, children in white who sing at the cross for the Flores de Mayo; Lola Maya in every remedy.
- **Side pages:** six flowers that are not in the book (santan, kadena de amor, orchids, water lily, canna, heliconia) are offered by Bebe, Nang Iday and Nang Pilar. Take them or leave them.
- **A calmer journal:** Lola's note taped in, what you found in your own hand with small ink marks, a frame to press the flower in, and a pencil note in place of the red stamp.
- **Lola's hands** rest with curled fingers instead of stiff spread ones, and close round her cup, which now sits in her own hand at breakfast (it used to float beside her).
- **Running looks right:** the leg no longer stretches when Ikaw runs (the foot was left behind its shin).
- Keys: **B** is the sound now (N stays "next line"; M the menu).
- Docs: the book's text and notes on how Alburo writes (`docs/knowledge/book/`), the script per chapter regenerated, new references with links (`docs/references/` § 13-14).

## 2026-12-28
- **Sharper on phones:** the garden is drawn at 1.5 to 2.5 × the screen's points (it was 0.75 to 1.5 ×, which made it blurry and blocky), with edge smoothing. When a phone is slow it draws less far instead of blurrier.
- **Older iPhones start the game:** a piece of code that Safari before iOS 16.4 could not read stopped the story from loading; older WebGL 1 phones also failed on the leaves. Both fixed, and small stand-ins cover what older Safari lacks.
- **When a phone cannot start the garden it says why** (no 3D, an error, out of graphics memory, a very long load), with a button to copy the details, try again, or open the lightest garden. More in `docs/architecture/MOBILE.md`.
- **Keys: M opens the menu, B turns the sound on or off. Esc only lets go of the mouse and closes what is open**, as it does everywhere else.
- **The script, chapter by chapter**, in `docs/knowledge/script/`: who speaks, the Cebuano, the English subtitle, narration and journal pages marked. Written from the game, so it is always current.
- **No more low-poly stand-in:** while your MANGOs avatar downloads you walk as Ikaw's real model, and yours takes over where you stand once it is ready. "Magsugod" appears once you have a body to walk in.
- **Every body keeps to what its skeleton can do:** Ikaw jogs instead of leaping like a sprinter, and an avatar whose skeleton the game had to make (a statue, a scan, a generated model) swings and bends less, so its skin never tears or folds.
- Before you meet Lola, flowers no longer make Ikaw wonder about the journal (Lola has not given it yet); they say "Lola first".
- Ikaw is described without he or she: Lola Almira's grandchild.
- Documentation reorganised in `docs/`: architecture, workflows, development stages, art, **references** (the papers each decision rests on, and where it is in the code) and **knowledge** (the story, the poems, the Cebuano lines and the plant sources).
- **Phones are always landscape:** open the game and it fills the screen sideways by itself, even with the phone's rotation locked. Turning the phone never reloads the game. On Android, "Magsugod" also goes full screen.
- The arrow to Lola no longer shows while you choose an avatar, and on phones the goal no longer shows through the menu.

## 2026-12-27
- **A new look for Ikaw:** kinder brows, brighter eyes with a fold above them, a fuller smile, a clearer jaw and nose, and her hair swept back into a braid that swings as she moves, with a red gumamela by her ear. Her dress has a smooth bodice, cream piping and a cream band at the hem.
- **Nang Iday, Bebe and Lola Almira** have new hair in the same style: a bun with a red tie, a bob with a fringe, and a silver bun. No more jagged hairlines or locks across the face.
- Skin, hair and clothes keep their true colours in full sun and no longer go dark in the shade. Necks join the shoulders without a step.
- Thin round things that had never been drawn now are: the handles of Ikaw's basket, the pencil behind her ear, stems and ribbons.

## 2026-12-26
- **Choosing an avatar:** all your MANGOs avatars are listed, digital twins too, and "Bag-oha" fetches the list again after you add one. The arrows keep working while an avatar is still downloading (you see how far it is), go past one that cannot be opened, and are no longer covered by the text on small windows. The row stays where you scrolled it.
- A new avatar shows right after logging in (it could be missing for a minute before), and avatars that were opened once come much faster.
- Ikaw and the neighbours keep their colours in the midday sun; her pink dress had burned out to cream.

## 2026-12-24
- **Avatars without a skeleton can walk:** a figure that comes as a statue (most generated or scanned models) is studied, given hips, knees, elbows, a head and, if it has them, wings, and then walks, runs, jumps, sits and crouches like everyone. Very heavy files are thinned so the garden stays smooth.
- **See who walks:** after logging in, or from Menu > Lawas, each body stands in front of you alive, with portraits to pick from. Drag to turn it round.
- **Crouching and sitting:** feet stay planted and joined to the legs, for every body. A crouch button on phones.
- Ikaw has red shoes you can see, stands with her legs under her, leans into a start and a turn and settles when she stops.
- Nang Iday is Ikaw's size (Bebe is a child, so a head shorter). Softer faces, bigger eyes, warmer smiles, and heads that turn to what the eyes look at.
- **Lighter on phones:** a low-poly garden of their own (a third fewer triangles, a quarter fewer draw calls, about half the processor work per frame). It draws nearer or farther by itself to stay smooth, and remembers.
- **Controls on phones:** the joystick is always in view, hold ‹ or › to turn, and Menu > Lakaw changes the joystick into four arrows.
- **Tap the fps number** for a table of how the game runs on your device, with a button to copy it.
- Talk and pick labels no longer run into other buttons; menu rows line up.
- **Real faces:** Ikaw, Nang Iday, Bebe and Lola Almira have smooth skin and hair, eyes that blink and look around, brows, and lips that shape the Cebuano line they are saying. MANGOs avatars use the face shapes in their own file, if it has any.
- **Everything has weight:** a rattan ball, fallen coconuts and mangoes, a pail and clay pots that roll, bounce, float, rock and tip over. Click one to nudge it, or to set a pot upright.
- **Everyone notices everything:** the dog chases the ball and noses it back to you, Bebe kicks it, hens peck fallen mangoes and jump away from what rolls at them, heads and eyes follow the speaker or whatever moves.
- You can no longer walk through Nang Iday and Bebe, and animals of different kinds no longer stand inside each other. Bump someone and they feel it.
- Click an animal beside you and you turn to it and reach out. Feet follow the ground on a slope.
- The dog, cow and horse are rounded to match the people; the dog is bigger and the chickens smaller, closer to life.
- **Phones and tablets:** walk with the left thumb, look with the right, tap to pick and talk, buttons for jump, sit, wave and Mata; screens laid out for a phone held either way; its own lighter picture; can be added to the home screen.
- **Nang Iday, Bebe and Lola Almira have real bodies** in Ikaw's art style, that breathe, talk with their hands and do their chores.
- **Any avatar can move:** skeletons are recognised by the file's list, by many naming styles, or by shape. Animals step, birds beat their wings, statues float. All of them jump, sit, crouch and wave in their own way.
- Everyone stands with their feet under them instead of wide apart. The breakfast scene shows both faces.
- About 5 MB less to download (unused animation clips removed).
- The manuscript: every line of the story in `docs/manuscript/`, written from the game itself, with a sheet for a Cebuano speaker to check.
- Fixed: Lola reaches out her hand when she gives you the journal (the line was hidden behind a comment; the check now catches that kind too).
- Repo reorganised: `src/worker/` (server split by job), `tests/` (server tests, the game in Chrome, the performance budget), `scripts/` (checks, git hook, local server), `docs/` (renders, the first prototype, the new maintenance guide).
- Checks on every push and pull request (GitHub Actions): code, lint, secret scan, Cloudflare dry run, the game in headless Chrome, and a performance budget per quality level. A nightly run covers every chapter and the live site.
- A check before each commit on your computer (`npm run hooks`).
- Bug and idea forms, a pull request checklist, weekly dependency updates.
- Fixed: since Dec 22 the glow (bloom) used Babylon's default settings instead of the game's tuned ones, and chapter cards had lost their quote. Both lines were hidden behind a comment; the new checks now catch that.
- Every commit in the history is credited to @jaeee2428.

## 2026-12-22
- Any MANGOs avatar (.glb, .gltf, .vrm, with or without a skeleton); switch with Lawas ‹ › while playing, saved with your progress; a "Who walks in the garden?" choice after logging in.
- Animals are solid and move naturally (walk speeds from their own feet, head turns, slopes; chickens scratch and peck; ducks paddle and glide); the dog greets you and runs at your side.
- Sharper picture at every quality level, a lighter garden, an fps counter, ‹ › menu choices.
- English subtitles under the Cebuano titles; sampaguita icon and a loading flower that opens petal by petal.
- Log in with MANGOs: stay logged in 30 days, progress saved with your account.

## 2026-12-21
- Moved from Vercel to Cloudflare; quality levels for ordinary laptops; the rest of the story and the fiesta ending; text-only UI; more animals.
