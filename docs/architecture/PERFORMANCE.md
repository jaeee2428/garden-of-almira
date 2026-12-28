# Performance: what a frame costs, and how a phone is kept smooth

**See it on your own device:** tap (or click) the fps number. A small table opens: frames a second, the slowest moments, work per frame, triangles, draw calls, picture size, how far the garden is drawn, and the graphics chip. **Copy** puts it on the clipboard, to send with a bug report.

## Measured (`npm run perf`, the worst of three fixed views, 2026-12-24)

| | Phone | Lite | Balanced | Full |
|---|---|---|---|---|
| Triangles a frame | 0.82 M (was 1.21 M) | 1.78 M | 3.54 M | 18.8 M |
| Things in view | 261 (was 419) | 488 | 578 | 719 |
| Draw calls | about 240 (was 318) | about 385 | about 625 | about 835 |
| Sharpest picture | 1 to 2 x, by step | 1.5 x | 2 x | 2 x |
| Shadows, glow | none | none | yes | yes |

The limits are in `tests/perf-budget.json` and are checked on every push. Frame rates are not in this table: the test machine has no graphics chip, so they have to be read on a real device.

## Good, fair, heavy (the colours in the panel, on a phone)

| | Good | Fair | Heavy |
|---|---|---|---|
| Frames a second | 50 or more | 30 to 49 | under 30 |
| Slowest moments | 30 fps or more | 18 to 29 | under 18 |
| Work per frame | up to 14 ms | up to 28 ms | more |
| Triangles | up to 0.9 M | up to 1.3 M | more |
| Draw calls | up to 300 | up to 380 | more |

## What a phone does differently (`G.QL.low`)

- **Low-poly garden:** every plant is built from its simplest shape, leaves have half the triangles, the land and sea are coarser away from the path, fewer kinds of wildflowers and butterflies. People, animals and the story are the same.
- **Nothing outside the picture is drawn**, and small things (lids, lips, brows, hens, butterflies) only close by.
- **Three steps** (`quality.phoneSteps` in `js/config/settings.js`): Near, Mid, Far. It starts at Mid. Under 40 fps the picture gets at most half a pixel softer, then the garden is drawn nearer; at a steady 55 or more it gets sharper, then draws farther. A phone draws at 1.5 to 2.5 × and never below 1.25 × (why: [`MOBILE.md`](MOBILE.md)). The step is remembered on that phone. `?reach=0`, `1` or `2` holds one.
- **Less work for the processor, on every device** (`js/engine/frame-cost.js`): only things that are switched on are looked at each frame.

Try it on a computer: `?phone=1&q=lite`, with the browser's phone view. Everything about phones (sharpness, iPhones, the trouble panel, testing): [`MOBILE.md`](MOBILE.md).
