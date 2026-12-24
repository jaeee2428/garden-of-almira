# Changelog

What a player (or the person keeping the game running) will notice. Newest first.

## 2026-12-24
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
