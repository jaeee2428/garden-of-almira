# avatar/ · the body you walk in

Everything about moving, steering and animating the player's body, in load order (`../boot.js`).

| File | What it does |
|---|---|
| `skeletons.js` | Looks at any model once and says what it is: a **humanoid**, a **creature** or a **still** model, and which bone is which. By the file's own list (VRM), by names (Mixamo, Ready Player Me, VRoid, Unreal, Unity, Rigify, 3ds Max Biped, Character Creator, Daz ...), or by shape when the names mean nothing. |
| `autorig.js`, `rig-worker.js` | A figure without a skeleton gets one: the shape is filled with small cubes, the joints are found, and every point learns which bones it follows. Runs in a worker. |
| `motion.js` | The motion library (idle, talk, walk, run, jump, dance, kneel, pick up), put onto any humanoid skeleton. Straightens A-poses, scales to leg length, keeps the feet under the hips. |
| `actions.js` | The table of what each kind of body does for each action, the motion of creatures (steps, wings, a wave along the back) and still models (float, lean, stretch), and the **joint limits**: how far each bone may turn from standing, wider only for the clips that need it (`human`, and the tighter `made` and `skirt` for skeletons made by `autorig.js`). Why: `docs/references/README.md` sections 3 and 4. |
| `controls.js` | Navigation: keyboard, mouse, gamepad, the camera tour, flying, zoom, collisions. |
| `touch.js` | Navigation by thumbs on a phone or tablet (`../../css/touch.css`). |
| `ikaw.js` | The physics of walking (speed, slope, water, jumping, sitting, bumping) and Ikaw's hand-built body, the fallback. |
| `hair.js` | Hair grown on the sculpted head (braid, bun or bob, with a soft hairline), the gumamela behind Ikaw's ear, and `G.softSun` (strong sun keeps true colours). |
| `face.js` | Faces: a smooth sculpted head, eyes that turn, lids, brows and lips that shape the vowels of the line. A MANGOs avatar keeps its own face; if its file has blink, mouth or smile shapes, or eye bones, they are used. |
| `life.js` | Where everyone looks, whose mouth moves, turning to an animal you touch, and feet that find the ground on a slope. |
| `body.js` | Shows Ikaw's model first and lets a MANGOs avatar take over when it has downloaded (the hand-built body only if no model opens); loads either, picks clips by speed, bends the legs to sit and crouch, waves, keeps arms out of the body, switches bodies live. |

## When an avatar does not move right

1. Open the game with the browser console. The line `[body] ... humanoid (names)` says what it was taken for. `?perf=1` also prints how many bones were matched.
2. **Taken for a creature or a still model but it is a person?** Its hip or leg bones were not found. Add the missing name to `PART` in `skeletons.js`, and the naming style to `tests/lib/rigs.mjs` so it stays fixed.
3. **Try a model without logging in:** put it in `public/__test/` (never committed) and open `?story=0&walk&testavatar=/__test/file.glb`.
4. **Moves too far, or the skin folds?** The joint limits are in `LIMITS` in `actions.js`; `G.bodyOf(G.avatar.bodyId).lim.angles()` in the console shows how far each bone is from standing. `?nolimits` turns them off to compare.
5. `node tests/e2e/run.mjs rig` walks, waves and crouches a set of made-up avatars; `npm run test:game:full` does all of them.

Movement is always asked for by action (walk, sit, wave), never by clip or bone name, so a new body needs no changes anywhere else.
