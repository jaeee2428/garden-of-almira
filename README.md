# The Garden of Almira · Ang Hardin ni Almira

A quiet 3D garden in old Sugbo (Cebu), played in the browser. You come home to Lola Almira, whose eyes can no longer read the veins of the flowers, and fill her journal one page at a time: the names, the riddles, and what the lolas knew each flower was for. Five days and a fiesta.

**Play: https://garden-of-almira.jadejaena.workers.dev/**

Made by **Princess Jaena Marie O. De La Pena** ([@jaeee2428](https://github.com/jaeee2428)).

Inspired by the title *Garden of Almira* by Erlinda K. Alburo.

| | |
| --- | --- |
| ![The title screen at dusk](docs/media/screens/title.jpg) | ![A chapter card: Lim-aw ug baybayon](docs/media/screens/chapter.jpg) |
| ![Ikaw walking the garden path in the afternoon](docs/media/screens/hapon.jpg) | ![The garden at night, with fireflies](docs/media/screens/gabii.jpg) |

## The idea
*Mga bulak nga tambal*: flowers that heal. A garden of the plants Visayan healers (mananambal, herbolaryo) and grandmothers have known by heart. This knowledge was rarely written down. It lives in practice and is passed on by word of mouth: tuob (healing steam), palina (cleansing smoke), hilot with lana (herbal oil), the orasyon whispered over the herbs, "tabi" said before stepping near old trees or water, and the garlands, processions and stories that each flower belongs to.

Each of the 18 hero flowers has a card with two extra parts:
- **Sa naandan · in tradition**: how the plant lives in Visayan healing and oral tradition.
- **Nakat-unan · what we learned**: what we keep doing with it today (and, for plants like adelfa, the warnings that are taught just as carefully).

The folk uses come from public Philippine ethnobotany sources (StuartXchange, the Philippine Traditional Knowledge Digital Library) and shared community knowledge. They are traditions, not medical advice. They were not checked by a Cebuano healer, and they are not taken from Alburo's text, which we could not find.

## Playing
- **The story** opens at the plain address: Lola Almira, the journal (J), a riddle on every page, neighbours to ask, five days (Pag-uli, Buntag, Udto, Hapon, Gabii) and a fiesta where you string a garland. `?story=0` opens the garden on its own.
- **Walk** with W A S D, Shift to run, Space to jump, Tab for your own eyes or a camera behind you. **M** opens the menu: time of day, sound, picture quality, camera, keys (K lists them all). **Esc** lets go of the mouse and closes what is open. **B** turns the sound on or off.
- **Click** flowers, animals and the lights in the trees. Each flower fills your *bayong*. The dog, the cow, the horse, the ducks, the rooster, the hens and their chicks all answer back. They are solid (you walk round them, not through them). Chase the chickens and chicks and they scatter; the dog greets you, follows you, runs at your side when you run, and dashes off for fun if you run straight at it.
- **Time of day**: buntag (morning) to udto, hapon, kilumkilom and gabii. Windows and lanterns glow at night, fireflies come out.
- **Sound** is made live in the browser, with no audio files: the sea, wind in the leaves, birds where the birds are, the animals and your footsteps. Press M to mute.

### Log in with MANGOs (optional)
Players can log in with a MANGOs account from the title screen or the menu. Playing never needs it. When logged in:
- you stay logged in for 30 days;
- your progress (story, bayong, garland) is kept with your account, so it continues on another computer;
- if you have a 3D avatar on MANGOs, you can walk as it instead of Ikaw (menu > **Lawas**).

### Picture quality
The game picks a level for the computer it runs on (menu > Hulagway to change it; the choice is remembered):
- **Lite**: low-poly plants, fewer of them, no shadows or glow. For integrated graphics (most school and office laptops).
- **Balanced**: low-poly plants, medium density, light shadows.
- **Full**: everything, for a dedicated GPU or Apple silicon.

Every level draws at your screen's own sharpness (Retina included, up to 2x; Lite up to 1.5x). The savings come from the low-poly plants, fewer of them and lighter shadows, not from a blurry picture. If the frame rate drops below 30, the game lowers the sharpness a little at a time (never below your screen's normal 1x) and raises it again when there is room. If it stays slow for about 10 seconds, it also turns off shadows and glow and offers a lighter version. Settings live in `config/settings.js` (`quality`); the choice is made in `config/quality.js`. Testing: `?q=lite|balanced|full`.

## Run it on your computer
- **Just the game:** double-click `scripts/run.command` (Mac), or `python3 scripts/server.py`, then open http://localhost:8765 (Python 3 only, nothing to install). The MANGOs login is hidden here.
- **With the login and saves:** `npm install` once, copy `.dev.vars.example` to `.dev.vars` and put the client secret in it (git ignores it), then `npm run dev`.

## Checks (every commit and every push)
Run them yourself with one word each, after `npm install` once:

| Command | What it checks | Time |
| --- | --- | --- |
| `npm run check` | every script parses, no code hidden after a `//` comment, every module in `boot.js` exists, no secrets in the repo, file sizes, lint | seconds |
| `npm test` | the server: login, saves, avatars (a fake MANGOs, no browser) | seconds |
| `npm run test:game` | the game in headless Chrome: boot, chapters I · III · VI with the game's own checks, solid animals, the menu, switching bodies | ~5 min |
| `npm run test:game:full` | the same with every chapter | ~10 min |
| `npm run perf` | triangles, draw calls and download size per quality level, against `tests/perf-budget.json` | ~5 min |
| `npm run verify` | all of the above | |

- **Before each commit** on your computer: `npm run hooks` once turns on `scripts/hooks/pre-commit` (code checks, lint, server tests).
- **On GitHub**, every push and pull request runs the **Checks** workflow (code, game in Chrome, performance budget), and the **Nightly** workflow runs every chapter and checks the live site. Results are in the repo's **Actions** tab, with a summary table.
- How to work, release, rotate the secret, and what to do when a check fails: **[docs/workflows/MAINTENANCE.md](docs/workflows/MAINTENANCE.md)**. Speed on phones and laptops: **[docs/architecture/PERFORMANCE.md](docs/architecture/PERFORMANCE.md)**. What changed: **[CHANGELOG.md](CHANGELOG.md)**.

## How it's hosted (Cloudflare)
- `wrangler.jsonc`: Cloudflare Workers serves `public/` as static files. A small worker, `src/worker/`, answers `/api/*` only.
- **Every push to `main` deploys** (Cloudflare's GitHub integration: build command empty, deploy command `npx wrangler deploy`).
- `public/_headers` sets caching; `public/404.html` is the not-found page.

### The MANGOs login (`src/worker/`)
The game is not on `*.mangosgo.com`, so it uses MANGOs' OAuth flow:
1. `/api/mangos/login` makes a one-time nonce and sends the player to the MANGOs login page.
2. MANGOs returns to `/api/mangos/callback`. The worker checks the nonce and swaps the code for a token on the server, using the client secret.
3. It reads the player's name, picture and list of avatars once (log in again, or menu > Lawas > Bag-oha, to read it anew), then forgets the token. The game's own login is an encrypted HttpOnly cookie (30 days) holding only the MANGOs user id, name and picture.
4. `/api/save` keeps progress in Workers KV (`garden-of-almira-saves`), keyed by MANGOs user id. `/api/mangos/avatar-model` passes the player's avatar model through.

Setup:
- MANGOs app settings: App URL `https://garden-of-almira.jadejaena.workers.dev/`, OAuth redirect URL `https://garden-of-almira.jadejaena.workers.dev/api/mangos/callback`, Allowed redirect domains `garden-of-almira.jadejaena.workers.dev`.
- Cloudflare: Workers & Pages > garden-of-almira > Settings > Runtime variables and secrets: a **Secret** named `MANGOS_CLIENT_SECRET`. Never put it in the code or in git.
- The client id, API addresses and the KV namespace id are in `wrangler.jsonc`.

## Look and credits
- **UI**: no boxes; lettering over the garden in cream and gold (`css/ui.css`, loaded last). The journal is the one paper thing.
- **Fonts** (self-hosted in `public/fonts`, SIL OFL): Cormorant Garamond, Alegreya Sans, Caveat.
- **Icon**: a sampaguita, the national flower (`favicon.svg`; `icon-512.png` and `apple-touch-icon.png` show it on the loading screen's night-brown). The loading screen opens it petal by petal.
- **Nang Iday, Bebe and Lola Almira**: mixed from the same Quaternius pack (CC0). See `assets/people/LICENSE.txt`.
- **Ikaw**: Quaternius' Ultimate Modular Women "Formal" (CC0), animated with Quaternius' Universal Animation Library (CC0), retargeted in the browser (`avatar/body.js`). See `assets/avatar/LICENSE.txt`.
- **Animals**: iro (dog), baka (cow) and kabayo (horse) from Quaternius' Ultimate Animated Animals (CC0, `assets/animals`). The ducks and ducklings, the rooster, five hens and fourteen chicks are built in code.
- **The garden**: shaped beds with mulch, a stone edge and low foliage; tall plants in the middle, short ones at the edge, the same kind in drifts. The sea uses Gerstner waves on the GPU, and the sailing bangka rides the same waves.

## Made for speed
Wind bends every plant on the GPU. Every plant is built at 3 levels of detail and drawn by distance; plants behind you or far away are skipped; grass is split into chunks that are culled; shadows are redrawn every few frames; lights that are off cost nothing; the pixel ratio is capped per quality level.

## Files
The game's code is split by responsibility; **[docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md)** has the full map and the rules for adding to it.

```
public/              the game exactly as served (paths here are the web addresses)
  index.html           markup · css/ the look · fonts/ · favicon.svg (the sampaguita)
  js/boot.js           the load order (one list) · js/cloud-save.js saves with your MANGOs account
  js/config/           every tunable number, quality levels
  js/avatar/            your body: skeletons, clips, actions, steering by keys, pad or thumbs
  js/engine/ world/ flora/ fauna/ fx/ game/ story/ ui/ audio/ data/ dev/    the game, by job
  flowers/<id>/        each hero flower: its card, its 3D model, its notes and studio renders
  assets/              Ikaw, the animals (3D models and their licences)
  vendor/              Babylon.js (updated by hand)
src/worker/          the server on Cloudflare: index (routes) · mangos (login, avatars) · saves · session (the cookie) · lib
tests/
  unit/                server tests (npm test)
  e2e/                 the game in Chrome (npm run test:game) and the performance budget (npm run perf)
  lib/                 serving the game and opening Chrome for the tests
  perf-budget.json     the limits
scripts/
  check-code.mjs       the fast code checks (npm run check)
  hooks/pre-commit     the check before each commit (npm run hooks)
  server.py · run.command    run the game locally without Node
  mac/                 older Mac-only helpers: screenshots, console, flower studio renders
docs/                the map is docs/README.md
  architecture/      how the code is built, and how fast it must be (ARCHITECTURE.md, PERFORMANCE.md)
  workflows/         how to work on it, test it, release it, and what each automatic check does
  development/       the stages the game went through, the story prototype, the proposal, the concept note, the first prototype
  art/               the art style every model and screen follows
  references/        the papers and sources the game is built on, cited, with where each is used in the code
  knowledge/         the story, the poems, the Cebuano lines and the plant knowledge, with their sources; the manuscript
  media/             screenshots and renders
.github/             the Checks and Nightly workflows, bug and idea forms, pull request checklist, dependency updates
wrangler.jsonc       Cloudflare config · package.json the commands · eslint.config.js lint rules
```
