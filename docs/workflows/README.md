# Workflows: how work gets from an idea to the live game

The full how-to (setup, secrets, releasing, signing, protecting `main`) is in [`MAINTENANCE.md`](MAINTENANCE.md). This page is the map.

## The loop

```
edit  ->  look at it locally  ->  npm run verify  ->  commit (signed, the pre-commit check runs)  ->  push to main
      ->  GitHub "Checks" run  ->  Cloudflare builds and deploys  ->  the live game  ->  "Nightly" checks it again every night
```

| Step | Command | What it does |
|---|---|---|
| Run locally | `npm run serve` (or `scripts/run.command`) | serves `public/` at http://localhost:8765 |
| Fast checks | `npm run check` | every script parses, no code hidden after a `//` comment, `boot.js` lists every module, no secrets, file sizes, the manuscript is up to date, lint |
| Server tests | `npm test` | login, saves and avatar routes of the Cloudflare worker |
| Game tests | `npm run test:game` (`--full` for every chapter) | the real game in headless Chrome: boot, chapters, animals, menu, bodies, faces, physics, the chooser, phones, landscape, joint limits |
| Performance | `npm run perf` | triangles, visible meshes, shadow casters and download size against `tests/perf-budget.json`, for the phone and each quality level |
| All of it | `npm run verify` | the four above |
| Asset and performance tests for the paper | the page `/test` ([TESTING.md](TESTING.md)) | every asset one by one; average fps and the 95% floor on a real device |
| Like a slow machine | `SLOW=4 node tests/e2e/run.mjs limits animals` | the same tests with the processor four times slower, to make sure a test waits on the game and not on the clock |
| Manuscript | `npm run manuscript` | rewrites `docs/knowledge/manuscript/` from the game's own lines |

## Automatic checks

- **Before each commit** (`scripts/hooks/pre-commit`, turn on once with `npm run hooks`): fast checks, manuscript, lint, server tests. Refuses to commit `.dev.vars` or `.env`.
- **Checks** (`.github/workflows/ci.yml`, every push and pull request): code, the game in Chrome (quick set), the performance budget, a secret scan of the whole history, a Cloudflare build without deploying. A game test that fails is tried once more on a fresh page; a pass on the second try shows as ⚠ in the summary. A real fault fails twice.
- **Nightly** (`.github/workflows/nightly.yml`, 02:17 Philippine time, or by hand: Actions > Nightly > Run workflow): every chapter and the performance budget, then the **live** site opened on a computer and on an upright phone, with screenshots kept as an artifact.

## Assets

| What | How it is made | Where |
|---|---|---|
| Ikaw's body | `scripts/assets/build-ikaw.mjs` from the CC0 "Formal" model: smoothed, recoloured, head and hair removed (sculpted in the game), the dress recut with piping and a hem band | `public/assets/avatar/ikaw.glb` |
| Neighbours' bodies | `scripts/assets/build-people.mjs` from the same pack | `public/assets/people/` |
| Motion | Quaternius' Universal Animation Library (CC0), retargeted in the browser (`avatar/motion.js`) and held to each skeleton's joint limits (`avatar/actions.js`) | `public/assets/avatar/ikaw-motion.glb` |
| Faces and hair | sculpted in code (`avatar/face.js`, `avatar/hair.js`) | no files |
| Plants, house, animals' rigs | built in code from shapes (`engine/mesh-builder.js`, `flora/`, `world/`) | no files |
| Players' own avatars | downloaded from MANGOs when chosen; a figure without a skeleton is rigged in a worker (`avatar/rig-worker.js`) | never stored |

Every new model follows [`../art/ART-STYLE.md`](../art/ART-STYLE.md) and must pass `npm run perf` at Lite and on the phone.

## Who commits

Commits are made and signed as the project's owner only. No other name, co-author line or tool name goes in a commit, a comment or a file.
