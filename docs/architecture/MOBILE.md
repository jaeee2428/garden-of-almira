# Phones: how the garden runs on a phone, why it looked blurry, and why some iPhones did not start it

The game is the same on every device: same story, people, animals and save. A phone gets a lighter garden, a turned frame, touch controls and its own sharpness rules. This page explains each one, what went wrong on phones before 2026-12-28, and how to test and report a phone problem.

## 1. What a phone gets

| | Where | What it does |
|---|---|---|
| Wide screen | `public/js/landscape.js` (loaded first) | The page holds only a frame (`#wide`); the game runs inside it. Held upright, the frame is turned a quarter so the garden fills the long side. Nothing reloads when the phone turns. `?turn=0` switches it off. |
| Low-poly garden | `quality.phone` in `js/config/settings.js`, `G.QL.low` | The simplest model of every plant, coarser land and sea away from the path, half the butterflies. |
| How far it draws | `quality.phoneSteps`, `G.setReach` in `js/game/loop.js` | Three steps: Near, Mid (where it starts), Far. Moves by itself with the frame rate and is remembered on that phone. `?reach=0/1/2` holds one. |
| Sharpness | `G.renderRatio`, `perfStep` in `js/game/loop.js` | How many real screen pixels each point of the picture gets (below). |
| Touch | `js/avatar/touch.js` | Left thumb walks and runs, right thumb looks around, buttons for jump, journal, menu, sound. |
| Trouble panel | `public/js/trouble.js` (loaded before everything) | If the garden cannot start, it says why instead of loading forever (section 4). |

## 2. Why the garden looked blurry and pixelated on phones

A phone screen has 2 to 3 real pixels for every point (an iPhone's "devicePixelRatio" is 3, most Androids 2.6 to 3.5). The game drew the picture at **1.5 × at best, and dropped to 0.75 ×** whenever the frame rate dipped. At 0.75 on a 3 × screen, every pixel of the picture is stretched over 4 × 4 = 16 screen pixels, which is the blur and the jagged edges players saw. The smoothing pass (FXAA) was also off on phones. Measured in the phone emulator: a 2532 × 1170 screen was drawn from a 1266 × 585 picture.

What changed (settings in `quality.phone` and `quality.phoneSteps`):

| | Before | Now |
|---|---|---|
| Sharpest picture | 1.5 × | 2.5 × (Far), 2 × (Mid), 1.5 × (Near) |
| Softest it may go | 0.75 × | 1.25 × |
| When it is slow | softer first, then nearer | at most half a pixel softer inside a step, then **nearer** (fewer things to draw, same sharpness) |
| Edge smoothing | off | FXAA while the picture is below 2 × (`fxaaBelow`) |

The idea: on a phone the cost is mostly how many things are drawn, so the savings come from drawing less far, not from a blurrier picture. A small picture also saves less than it seems, because the shadows, the water and the post-effects cost the same.

## 3. Why some phones did not start the game

| Cause | Phones | Fix |
|---|---|---|
| A regular-expression "lookbehind" (`(?<=`) in `story.js`. Older Safari cannot read it, so the whole story file failed and the game stopped loading. | iPhones before iOS 16.4 | Rewritten without it. `scripts/check-code.mjs` now refuses lookbehinds anywhere in the game. |
| The leaf shader used `fwidth`, which WebGL 1 does not have. | iPhones before iOS 15, old Androids | Leaf detail only on WebGL 2 (`js/engine/wind.js`). |
| Babylon.js and newer code use `.at()`, `Object.hasOwn`, `findLast`. | iPhones before iOS 15.4 | Small stand-ins in `trouble.js`, loaded before Babylon. |
| A phone that runs short of graphics memory takes it back ("context lost"). iPhones do this, and the page then shows nothing. | Any iPhone with a heavy page, often with many tabs open | `trouble.js` waits 5 s for it to come back, then offers to reload with the lightest garden. |
| A long load on a weak connection looked like a frozen screen. | Any | After 3 minutes with nothing, the panel says so. |

Memory in the emulator: about 200 MB of JavaScript, 46 MB of vertex data, 17 MB of textures, 20 canvases (10 MB). Within what a 3 GB iPhone allows, but not by a wide margin: keep new assets small.

## 4. The trouble panel

When the garden cannot start (no WebGL, a script error while loading, graphics memory taken and not given back, or three minutes with nothing), a panel says why in Cebuano and English, with:

- **Kopyaha · Copy**: the details (device, screen, graphics chip, quality level, memory, the errors). Paste them in a message to whoever looks after the game.
- **Sulayi pag-usab · Try again**: reloads.
- **Pinakagaan · Lightest**: remembers the Lite quality and the Near step on this phone, then reloads.

It is never shown once the game is running. `G.trouble('error')` shows it on purpose (for testing).

## 5. Testing on a phone

On a real phone, open the live game and check:

1. It starts, both held upright and sideways, and turning the phone reloads nothing.
2. The garden is sharp: the edges of leaves, the roof and Lola's face are clean, not blocky.
3. The fps counter (menu › show fps) stays around 40 or more. If it is lower, try the menu's Lite, or `?reach=0`.
4. Walk with the left thumb, look with the right, open the journal and the menu.
5. Leave it a minute in another app and come back: the garden is still there (or the panel offers a reload).

On a computer: `?phone=1&q=lite` in the browser's phone view. Tests: `node tests/e2e/run.mjs touch landscape`, and `SLOW=4` for a slow phone's processor. Real iPhone Safari cannot be tested here (the test browser for it does not install in this environment), so an iPhone is checked by the rules above and by hand.

## 6. Sending a phone problem

If something goes wrong: the panel's Copy button, or with the game running open `?log=1` and take a screenshot of the fps panel. Say which phone, which browser, and whether it was upright or sideways.
