# The Garden of Almira  ·  Ang Hardin ni Almira
A folk-tale garden in Sugbo (Cebu), built in Babylon.js. Inspired by the title *Garden of Almira* by Erlinda Alburo.

## The vision
*Mga bulak nga gitambal sa atong mga lola*: a garden of the plants Visayan healers (mananambal, herbolaryo) and grandmothers have known by heart. This knowledge was rarely written down. It lives in practice and is passed on by word of mouth: tuob (healing steam), palina (cleansing smoke), hilot with lana (herbal oil), the orasyon whispered over the herbs, "tabi" said before stepping near old trees or water, and the garlands, processions and stories that each flower belongs to.

Every hero flower's card now has two extra parts:
- **Sa naandan · in tradition**: how the plant lives in Visayan healing and oral tradition.
- **Nakat-unan · what we learned**: what we keep doing with it today (and, for plants like adelfa, the warnings that are taught just as carefully).

The folk uses come from public Philippine ethnobotany sources and shared community knowledge. They are traditions, not medical advice, and they are not taken from Alburo's text (which we could not find).

## Run
Double-click `run.command`, or:  `python3 server.py`  then open http://localhost:8765  (Python 3 only, nothing to install)

## Play it
The plain address opens the story (Lola Almira, the journal, five days and a fiesta). `?story=0` opens the garden without the story.

**Picture quality.** The game picks a level for the computer it runs on and shows it in the bottom bar (click to change; the choice is remembered):
- **Lite**: low-poly plants only, fewer of them, no shadows or glow. For integrated graphics (Intel HD/UHD, most school and office laptops).
- **Balanced**: low-poly plants, a medium density, light shadows.
- **Full**: everything, for a dedicated GPU or Apple silicon.
If the game stays slow for about 10 seconds on its own choice, it turns off shadows and glow at once, offers a lighter version, and starts lighter next time. Numbers live in `config/settings.js` (`lodTiers`, `quality`); the choice is made in `config/quality.js`. Testing: `?q=lite|balanced|full`.

## Deploy (Cloudflare)
A static site: `wrangler.jsonc` serves `public/` from Cloudflare Workers, `public/_headers` sets caching, `public/404.html` is the not-found page. No build step and no server code.
- **From GitHub (every push to `main` redeploys):** Cloudflare dashboard → Workers & Pages → Create → Import a repository → this repo. Build command empty, deploy command `npx wrangler deploy`.
- **By hand:** `npx wrangler login`, then `npx wrangler deploy`.

## What to do
- **Click any flower** → its Cebuano name, scientific name and a fact. Each new flower fills your *bayong*.
  Collect all 18 and the garden awakens ("Pit Señor!").
- **Look for the lights**: parol star lanterns glow in the trees,
  a ring of mushrooms (some glow at night) is hidden at the edge of the garden. Click them.
- **Animals**: native Filipino chickens (a rooster, three hens and chicks that follow them), maya sparrows on the roof ridge and flying overhead, an egret at the pond, thirty alibangbang (butterflies) by day, moths around the porch lamp and a great many alitaptap (fireflies) at night. Click them to meet them.
- **All around the garden**: roses, canna, heliconia and kamia join the sampaguita, gumamela, kalachuchi, santan, dama de noche, bogambilya, kadena de amor and ilang-ilang; orchids grow on the trunks; a lily pond with lotus; mango trees; bamboo clumps; a bahay kubo; a tubod (well); a duyan (hammock) between two palms; clay tapayan jars and flower pots; mossy rocks.
- Click the puso, the candles at the roadside cross (light / snuff them), the bangka, the hens, the butterflies (alibangbang)
- **You**: walking puts you in the garden as a visitor in tsinelas, through your own eyes or (Tab / 👤) from behind. Run with Shift, jump with Space. Plants part and rustle as you pass, your feet sound like grass, sand, stone or water, the surf and pond splash, hens scatter and butterflies take off.
- **🚶 Walk** (or press T): W A S D, Shift to run, click to look, Esc to free the mouse
- **Buntag ↔ Gabii** slider: morning → udto (noon) → hapon (golden afternoon) → kilumkilom (dusk) → gabii (night); windows and lanterns glow, fireflies and shooting stars appear. The name of the hour shows beside the slider.
- **Living wind**: a sea breeze blows all the time, turns slowly and sends gusts rolling through. Every plant bends from its root like a real stem (stiff trees barely move, grass sways quickly, nothing stretches), on the GPU. The star lanterns and fiesta flags are little pendulums that lean downwind and settle; the wind also carries petals and fireflies. Plants part around you as you walk, and a click sends a ripple through the garden.
- **Keys**: press **K** for the full list: W A S D / arrows walk and turn, Shift run, F fly (Space up, C down), Z (hold) or mouse wheel to zoom, T tour/walk, Space pause the tour, R restart, 1-5 pick the hour (Buntag, Udto, Hapon, Kilumkilom, Gabii), , . or [ ] step through the day, P let time pass, H hide panels, M music.
- **Sound**: the garden's own sounds are generated live, with no melody and no audio files: the sea (louder near the shore), wind in the leaves (louder near palms and bamboo), birds you hear where they actually fly or perch, the rooster crowing when he crows, hens clucking, chicks peeping, frogs and an owl at night (no bee hum or cricket drone, on purpose: it stays peaceful), and your footsteps on grass, stone or sand. Browsers only allow sound after your first click or key press. Press **M** or the Sound button to mute.
- Always runs at full detail. If a computer struggles it quietly renders fewer pixels, nothing else changes.

## Look and credits
- UI: no boxes, lettering over the garden in cream and gold (`css/ui.css`, loaded last); menus and cards sit on a soft haze; the journal is the one paper thing. Start screen with Magsugod / Padayon, a pause menu (Esc or the ☰ button) holding time of day, sound, picture quality, camera and keys.
- Fonts (self-hosted in `public/fonts`, SIL OFL): Cormorant Garamond, Alegreya Sans, Caveat.
- Icon: a sampaguita, the national flower (`favicon.svg`; `icon-512.png` and `apple-touch-icon.png` are the same flower on the night-brown of the loading screen). The loading screen opens it petal by petal.
- Ikaw: Quaternius' Ultimate Modular Women "Formal" (CC0), animated with clips from Quaternius' Universal Animation Library (CC0), retargeted in the browser (`game/avatar-glb.js`, `?oldmotion=1` for her original clips). See `assets/avatar/LICENSE.txt`.
- Animals: iro (dog), baka (cow), kabayo (horse) from Quaternius' Ultimate Animated Animals (CC0, `assets/animals`), ducks and ducklings on the pond, a rooster, five hens and fourteen chicks (built in code). Click any of them: they answer (bark, moo, neigh, quack, crow, cluck, peep) and react.
- The garden: shaped beds with mulch, a stone edge and low foliage; tall plants in the middle, short ones at the edge, the same kind in drifts; the lawn stays a lawn (wild weeds only at bed edges, the path and beyond).

## Made for speed
Wind bends every plant on the GPU. Every plant is built in 3 levels of detail and drawn by distance; plants behind you or far away are skipped; grass is
split into chunks that are culled; shadows are redrawn every few frames; lights that are off cost nothing; the pixel
ratio is capped at 1.5.

## Files
The code is split by responsibility; see **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** for the full map and the rules for adding to it.
- `wrangler.jsonc` Cloudflare deploy config · `public/_headers` caching
- `server.py` tiny local web server · `run.command` double-click launcher
- `public/js/boot.js` the load order (one manifest) · `public/js/config/settings.js` every tunable number
- `public/js/engine/` engine core: namespace, system registry, GPU wind, pendulum physics, mesh builder, rendering, time of day
- `public/js/data/` the flower and lore cards (content only)
- `public/js/world/` terrain, sky, sea, layout, house/arch/pergola/shrine/boats, props
- `public/js/flora/` plant geometry library, garden beds + trees, wild plants
- `public/js/fauna/` chickens, birds, butterflies & moths, night glow
- `public/js/fx/` fireflies & petals, parols, orbs, fairy ring, shooting stars
- `public/js/game/` controls (tour/walk/zoom), interaction (picking, card, bayong), the frame loop
- `public/js/ui/hud.js`, `public/js/audio/soundscape.js`, `public/js/dev/debug.js`
- `tools/` headless Chrome screenshot + console helpers · `archive/` the first prototype (not loaded)

## Sea, boats and flowers (latest)
- The sea uses Gerstner waves on the GPU; the sailing bangka rides the same wave function on the CPU, and the beached bangka sits clear of the rocks.
- Weeds are flower-like and unlabeled; the 14 named flowers are the ones you can click (card + bayong).
- Cards describe Visayan folk and herbal practice (mostly medicinal, some cultural) from public Philippine ethnobotany sources (StuartXchange, Philippine Traditional Knowledge Digital Library). They are folk uses, not medical advice, and were not checked by a Cebuano healer.
- The text of Erlinda Alburo's "Garden of Almira" could not be found online, so the plant list is typical of Cebuano gardens, not taken from the work.

## Log in with MANGOs (optional)

Players can log in with their MANGOs account from the title screen or the pause menu (Esc). It is optional: the garden plays the same without it.
`src/worker.js` handles it on Cloudflare using the MANGOs OAuth flow, because the game is not hosted on `*.mangosgo.com`.
The code is swapped for a token on the server, and the token is kept in an encrypted HttpOnly cookie. The page only ever gets the player's name and picture.

To turn it on:
1. In the MANGOs app settings (needs maintainer access): App URL `https://garden-of-almira.jadejaena.workers.dev/`, Allowed redirect domains `garden-of-almira.jadejaena.workers.dev`.
2. In Cloudflare: Workers & Pages > garden-of-almira > Settings > Variables and Secrets > Add, Type **Secret**, name `MANGOS_CLIENT_SECRET`, value = the client secret. Never put it in the code.
The client ID and API addresses are in `wrangler.jsonc` under `vars`. Until the secret is added, the login link stays hidden.
