# Architecture — The Garden of Almira

Babylon.js 9.29 (local copy in `public/vendor/`), plain browser JavaScript, no build step.
`python3 scripts/server.py` serves `public/` at http://localhost:8765.

## Folder layout

```
wrangler.jsonc            Cloudflare: public/ as static files, src/worker/ for /api/* only, KV namespace SAVES
src/worker/               the only server code: index.js (routes), mangos.js (OAuth login, who is playing, the avatar pass-through),
                          saves.js (/api/save), session.js (the 30-day encrypted cookie), lib.js (helpers)
public/
  index.html              markup only (loading flower, title, HUD, menu, card, bayong)
  css/garden.css          base page/HUD styles · css/ui.css the look of every screen (loaded last) · css/story.css
  js/landscape.js         loaded first: on a phone the game runs in a frame turned to landscape (window.TURNED: the holding page starts no game)
  js/trouble.js           loaded next, before Babylon: stand-ins for older Safari, and a panel that says why when the garden cannot start (docs/architecture/MOBILE.md)
  js/cloud-save.js        loaded before boot.js: brings a logged-in player's save down, sends changes up
  vendor/babylon.js       the engine (never edit)
  js/
    boot.js               THE load order: one manifest, modules execute in sequence (after cloud-save's pull, at most ~2 s)
    config/settings.js    every tunable number: render, wind stiffness, LOD tiers, time-of-day keys
    engine/               no garden content: core services every module uses
      engine.js           namespace G, Babylon engine + scene, math/colour helpers, base material
      systems.js          per-frame system registry (create / read / update / delete)
      wind.js             GPU wind (MaterialPluginBase) + one wind material per stiffness class
      physics.js          damped pendulums for hanging / swinging things
      mesh-builder.js     MB: procedural tubes, grids, ellipsoids; placement matrices
      render.js           lights, camera, cascaded shadows, post-processing (MSAA + FXAA, bloom, ACES)
      time-of-day.js      G.applyTime(u): blends the keyframes from config
    data/                 content only (no Babylon code)
      flowers.js          registry of the 18 hero flowers (G.INFO filled by public/flowers/<id>/card.js) + bayong order
      lore.js             cards for every other clickable thing
    world/                the land and the made things
      terrain.js sky.js sea.js layout.js structures.js props.js
    flora/                plants
      plant-geometry.js   the plant toolkit (G.geo: leaf, petal, branch, shrub generator, palms, grass)
      garden-beds.js      hero flowers, hedges, pots, ground cover, trees + LOD
      wild-plants.js      unlabeled flower-like weeds, chunked + culled
    fauna/                animals: common.js chickens.js birds.js insects.js night-glow.js
    fx/                   particles.js (fireflies, petals), magic.js (parols, orbs, fairy ring, shooting stars)
    avatar/               your body: which skeleton it has, its clips, actions, steering by keys, pad or thumbs (own README.md)
    game/                 interaction.js (picking, card, bayong), world-physics.js (weight), loop.js
    story/                Lola Almira, the journal, chapters, people (people-body.js: their models, hands), the house, the fiesta;
                          book.js (Alburo's text, the anchor) · story-data.js (chapters, pages, tales) · karilyo.js (tales as shadow plays)
    ui/hud.js             the pause menu (time, sound, quality, camera, keys) · ui/account.js the MANGOs login link and Lawas (body) choice
    audio/soundscape.js   procedural environmental sound
    dev/debug.js          URL switches for screenshots and tests (inert without them)
tests/                    unit/ (server), e2e/ (the game in headless Chrome + the performance budget), lib/, perf-budget.json
scripts/                  check-code.mjs (fast checks), hooks/pre-commit, server.py + run.command (local, no Node), mac/ (older Mac helpers)
docs/                     architecture/ (this file, PERFORMANCE.md, MOBILE.md), workflows/, development/, art/, references/ (papers), knowledge/ (story, the book, plants, manuscript, script), media/ (see docs/README.md)
.github/                  workflows/ (Checks on every push, Nightly), issue forms, PR checklist, dependabot
```

## Rules of the road

1. **One namespace.** Every module is an IIFE that reads what it needs from `window.G` and publishes
   only what others need. No ES-module bundler yet; `boot.js` is the dependency order.
2. **Adding a module:** create the file in the right folder, add its path to `MODULES` in `boot.js`
   after everything it reads.
3. **Per-frame work goes through the registry**, never a hard-coded call in the loop:
   ```js
   G.systems.add('boats', (t, dt, frame) => G.updateBoats(t), { order: 31, every: 2 });
   G.systems.get('boats'); G.systems.set('boats', { enabled: false }); G.systems.remove('boats');
   ```
   A system that throws is disabled and logged instead of freezing the scene.
4. **Numbers live in `config/settings.js`**, text lives in `data/`. Modules hold logic + geometry.
5. **No overlaps:** anything solid on the ground claims its footprint (`G.claim(x, z, r, solid)`); placements ask
   `G.isFree` / `G.findFree` and are NUDGED to the nearest free spot, never dropped. `?audit=1` prints any overlaps.
6. **Clickables:** push `{ pos, r, kind }` to `G.hot`; add a card for `kind` in `data/lore.js`.
   Walk-blockers go in `G.obstacles`. Landmark positions live in `world/layout.js` (`G.L`).
7. **Performance:** thin instances for anything repeated, three geometry LODs for plants/trees,
   chunked + distance-culled ground cover, wind and LOD fade in the vertex shader (no CPU per vertex).
8. **Anchoring:** anything hanging must hang from a real support (branch, beam, eave).

## Physics model (no rigid-body engine needed)

- **Plants (GPU, engine/wind.js):** each plant is a cantilever bending from its root (instance origin).
  Offset ∝ height² × flex × wind, whole plant shares its root's phase (moves as one body), natural sway
  frequency `hz` per stiffness class, bend capped at `maxBend`, and stems keep their length
  (the tip drops by h − √(h² − s²)). Mean bend from the breeze + gusts that swell and fade.
- **Hanging things (CPU, engine/physics.js):** parol lanterns (2-axis) and fiesta flags (1-axis) are damped
  pendulums: wind drag drives them, gravity (g/L) restores, turbulence makes them flutter.
- **Air:** an onshore sea breeze by day turns into a weaker offshore land breeze at night (`breeze.landBreeze`),
  with gusts that swell and fade. Everything that reads `G.windState` (plants, flags, parols, petals, fireflies) follows it.
- **Sea and shore (world/sea.js, numbers in `config.sea`):** Gerstner swells generated from one table for GPU and CPU.
  Near the beach they refract to face the shore, grow (shoaling) and break around `breakAt`; a foam bore follows each
  crest up the beach; the swash sheet runs up the sand and drains once per swell; the waterline foam sits where the water
  is thin over the real sand height. Night surf glows faintly (bioluminescence).
- **Boats:** ride the same wave function the sea shader uses (`G.waveAt`). The beached bangka rests on its keel along
  the real slope of the sand, bow to the sea.
- **Everything with weight (game/world-physics.js):** still things (`G.obstacles`), movers (you, the neighbours, every animal, each with a real mass: a
  hen gives way to a cow) and loose things (ball, coconuts, mangoes, pail, clay pots) that fall, bounce, roll, float, rock and tip over in fixed 1/120 s
  steps. Things at rest sleep. The dog chases the ball, Bebe kicks it, hens peck at fallen mangoes and jump out of the way of whatever rolls.
- **Frame cost (engine/frame-cost.js, docs/architecture/PERFORMANCE.md):** what is looked at each frame, and the phone's own low-poly garden (`G.QL.low`).
- **Who you are (ui/wardrobe.js, ui/account.js):** the stage where each body is shown before you walk as it.
- **You (avatar/ikaw.js):** acceleration/deceleration, slower uphill, wading slows you and deep water turns you back,
  gravity + jump + landing that bends the knees, inelastic stop with a thud when you walk into something solid. The gait
  phase advances with distance travelled (no foot sliding); every footfall plays the sound of the surface under that foot.
- **Animals:** the chicken's body, head, tail and wings hang off a torso pivot at hip height,
  so pecking and crowing tilt them together over planted legs.

## Level of detail / anti-aliasing

- Geometry LOD: plants 3 levels (`lodTiers` d0/d1/cull), trees and palms 3 levels + culled.
- LOD fade: small plants sink into the ground over `fade: [start, end]` metres before their chunk is
  culled: no popping, and no sub-pixel shimmer far away.
- MSAA ×4 + FXAA, ACES tone mapping, gentle bloom (threshold .92), EXP2 fog for aerial perspective.

## Testing (no GPU needed)

```
npm run check                 # parse, code hidden after // comments, boot.js manifest, secrets, sizes, lint (seconds)
npm test                      # the server (seconds)
npm run test:game             # the game in headless Chrome: boot, chapters, animals, menu, bodies (minutes)
npm run perf                  # triangles / draw calls / download size against tests/perf-budget.json (minutes)
python3 scripts/server.py &   # then, on a Mac, the older helpers:
scripts/mac/shot.sh out.png "hideui=1&nomusic=1&u=.45"           # screenshot
# console on screen: add &log=1&showlog=1 to any shot (&audit=1 lists overlapping footprints)
```
See the header of `js/dev/debug.js` for camera presets (`?cam=`, `?atsp=`, `?at=hen`, `?walk=1`).

## Hero flowers: one folder each (Oct 2026)
```
public/flowers/<id>/
  card.js     G.flowerCard({...})  name, English + local names, family, scent, look (botanical description), fact, sources
  model.js    the 3D model; registers its builder(s) on G.geo (built with the toolkit, mostly geo.shrub)
  README.md   the card as text + how to re-render
  renders/    before-/after- plant + close-up studio shots
public/flowers/index.html    local gallery of every card and render (http://localhost:8765/flowers/)
```
boot.js lists the ids once (FLOWERS) and loads every card after data/flowers, every model after flora/plant-geometry.
To add a flower: make the folder (card.js + model.js), add its id to FLOWERS in boot.js and to G.FLOWER_ORDER, add a kind in
flora/garden-beds.js. Studio view: `?specimen=<id>[&close=1]`; batch: `scripts/mac/flower-archive.sh <label> [ids...]`.
Leaves/petals get a shared vein texture (LeafDetailPlugin in engine/wind.js) via UVs tagged x+2 by geo.leaf / geo.petal.
