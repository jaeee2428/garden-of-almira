# Working on the game, and keeping it healthy

Owner: Princess Jaena Marie O. De La Pena ([@jaeee2428](https://github.com/jaeee2428)) · Live: https://garden-of-almira.jadejaena.workers.dev/

## One-time setup on a new computer
```bash
git clone https://github.com/jaeee2428/garden-of-almira.git
cd garden-of-almira
npm install                      # the dev tools: wrangler, eslint, puppeteer-core (no browser download; it uses your Chrome)
npm run hooks                    # turn on the check before each commit
git config user.name  "Princess Jaena"
git config user.email "170301367+jaeee2428@users.noreply.github.com"   # so GitHub credits your commits to jaeee2428
cp .dev.vars.example .dev.vars   # then put the MANGOs client secret in it (only needed for npm run dev with the login)
```

## The everyday loop
1. **Small change straight to `main`** (a fix, a tweak): edit, play it (`npm run serve` or `npm run dev`), commit, push.
   The pre-commit check runs in seconds. Cloudflare deploys a minute after the push; the **Checks** workflow runs at the same time.
2. **Bigger change** (a new scene, mini-game, chapter, anything that touches many files): make a branch, push it, open a pull request.
   The checks run on the pull request; merge when they are green. Cloudflare only deploys `main`.
   ```bash
   git switch -c palengke-scene
   # ... work, commit ...
   git push -u origin palengke-scene     # then "Compare & pull request" on GitHub
   ```
3. Add a line to `CHANGELOG.md` for anything a player will notice.

## What runs, and when

| When | What | Where to see it |
| --- | --- | --- |
| every commit, on your computer | `scripts/hooks/pre-commit`: code checks, lint, server tests (seconds) | your terminal |
| every push and pull request | **Checks** workflow: code + secret scan + Cloudflare dry run, then the game in Chrome, then the performance budget | GitHub → Actions → Checks (summary table at the bottom of each run) |
| every night, 02:17 PH time (or Actions → Nightly → Run workflow) | **Nightly**: every chapter, the performance budget, and whether the live site and its MANGOs login answer | GitHub → Actions → Nightly |
| Once a month | Check for updates by hand: `npm outdated` (wrangler, eslint, puppeteer-core) and the action versions in `.github/workflows`; update in a commit of your own (no update bot: every commit in this repo is yours) | Commits |

## When a check fails
- **"code after a // comment (it will never run)"**: a line ends with a `//` comment that swallowed code after it. Move the comment onto its own line, or use `/* */`. (This bug hid the tuned glow settings and the chapter-card quote for two days in Dec 2026.)
- **"does not parse"**: a syntax error; the message has the file and line.
- **lint error**: a real mistake (an undefined name, unreachable code, an expression that does nothing). Run `npx eslint .` to see it.
- **"looks like it contains a MANGOs client secret"** or the gitleaks step fails: a secret got into the code. Remove it, **change the secret in MANGOs and in Cloudflare** (see below), and never commit `.dev.vars`.
- **a game test fails**: the message says which (e.g. "you walked through the cow", "chapter 3: VALIDATE WARN ..."). Run just that one locally: `node tests/e2e/run.mjs animals` or `node tests/e2e/run.mjs chapter3`.
- **over the performance budget**: the change makes a frame cost more. Make it lighter, or, if it is worth it, raise the number in `tests/perf-budget.json` in the same commit and say why. See today's numbers with `npm run perf -- --record`.
- **Nightly "live site"** fails: open the site; check Cloudflare → Workers & Pages → garden-of-almira → Deployments, and that `MANGOS_CLIENT_SECRET` is still under Settings → Variables and Secrets.

## Releasing
There is no build step: what is in `public/` on `main` is what players get, a minute after the push. To roll back, either `git revert <commit>` and push, or in Cloudflare → Deployments pick an earlier version → **Rollback**.

## Secrets and settings
- **MANGOs client secret**: lives in two places only: MANGOs (the app page, Client secret) and Cloudflare (Settings → Variables and Secrets → `MANGOS_CLIENT_SECRET`, type Secret). Locally, in `.dev.vars` (git ignores it). To change it: set a new one in MANGOs → paste the same in Cloudflare → Deploy. Changing it signs every player out of the game (their saves stay).
- **MANGOs app settings**: App URL `https://garden-of-almira.jadejaena.workers.dev/`, OAuth redirect URL `…/api/mangos/callback`, Allowed redirect domains `garden-of-almira.jadejaena.workers.dev`. A new domain for the game must be added there.
- **Saves**: Cloudflare KV namespace `garden-of-almira-saves` (id in `wrangler.jsonc`). Keys: `save:<MANGOs user id>`, `profile:<MANGOs user id>`.

## Updating Babylon.js
`public/vendor/babylon.js` and the glTF loader are copied in by hand. Update both together on a branch, then run `npm run verify` (every check plus the performance budget) and play a chapter before merging.

## Protecting `main` (on since 2026-12-24: the "Protect main" ruleset)
Settings → Rules → Rulesets → New branch ruleset → target `main`:
- **Block force pushes** and **Restrict deletions** (keeps history safe).
- Optionally **Require status checks to pass** (Checks / Code) for pull requests, once you work mostly through pull requests.

## The manuscript (Cebuano and English)
`docs/knowledge/manuscript/manuscript.md` is every line of the story in play order; `manuscript-check.csv` is the same as a table to verify. Both are written from the game's files by `npm run manuscript`. After changing any line, run it and commit the result (the checks remind you).
1. Send the csv to a native Cebuano speaker (it opens in Google Sheets or Excel). They fill in **ok** (yes / no), **correction** and **checked by**. The **question** column points out words we are unsure of (`glossary.json`).
2. Put the file back in `docs/knowledge/manuscript/`, change the lines they corrected in the game, and run `npm run manuscript`. Lines marked ok stay ok until their Cebuano changes.

## Verified commits
Commits are signed with an SSH key, and GitHub shows **Verified** beside them. On your own computer, once:
```
ssh-keygen -t ed25519 -C "commit signing" -f ~/.ssh/almira_signing
git config gpg.format ssh
git config user.signingkey ~/.ssh/almira_signing.pub
git config commit.gpgsign true
pbcopy < ~/.ssh/almira_signing.pub
```
Then paste it at https://github.com/settings/ssh/new with **Key type: Signing Key**. Never share or commit the file without `.pub`. If a computer is lost, delete its key on GitHub.

## Phones
On a phone the game runs in a frame that `js/landscape.js` turns, so it is always wide; `?turn=0` opens it without the frame (then the upright layout shows). In the browser's phone view, pick the frame (`wide`) in the console's list to reach `G`.
`?phone=1` gives a computer the phone's picture, `?touch=1` its controls. Look at both 844 x 390 and 390 x 844 (Chrome: F12, then the phone icon) after changing any screen. The numbers for phones are `quality.phone` and `quality.phoneTier` in `js/config/settings.js`.

## Checklist for new content (scenes, mini-games, flowers, people)
- Story first: every scene opens from something of Lola's and ends back in the garden; the journal records it.
- Culture and language: a source for each fact; a Cebuano speaker checks the lines; celebrations and faith shown with respect.
- Healing plants: tradition and story, never dosing or "take this"; keep the "what we learned" notes, warnings included.
- Performance: run `npm run perf`; new scenes load their own models when entered, not at the start.
