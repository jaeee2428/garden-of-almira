# The living ink: the journal's AI

A page in Lola's journal (tab **TINTA**, `J`; TINTA is the name in the paper, *Traceable Inference for Traditional-knowledge Answering*). It is optional: no chapter waits for it. Players help one patient a day by choosing a plant, a part and a way to prepare it, or ask the journal anything and get the answer drawn as a small sketch while the words write themselves.

## Why it counts as AI

Three layers, each a known kind of AI. The order matters: **the rules decide, the search finds, the model only words it.**

| Layer | What it does | Kind of AI | Where |
|---|---|---|---|
| 1. Reasoning | Joins plant + part + way + complaint to a rule, reads warnings first, and shows its steps ("How does it know?") | Rule-based **expert system**, forward chaining, with an explanation facility (as in MYCIN) | `public/js/story/apothecary.js` > `reason` |
| 2. Retrieval | Turns a typed question (Cebuano, Tagalog or English) into complaints and plants, then ranks the notes | Information retrieval, **BM25** | `apothecary.js` > `search` |
| 3. Wording | Writes two or three sentences from the notes that were found, and nothing else | **Retrieval-augmented generation** with a language model, SEA-LION | `src/worker/ask.js` |

Layers 1 and 2 run in the player's browser: free, offline, and the same answer every time. Layer 3 runs on the game's own Cloudflare worker. If it is off, slow, out of its daily allowance or untrustworthy, the journal answers with the notes themselves, so **the game never depends on it**.

## The free model, and what was considered

| Option | Cost | Verdict |
|---|---|---|
| **Cloudflare Workers AI, `gemma-sea-lion-v4-27b-it`** (chosen) | Free up to 10,000 neurons a day; one answer takes about 40, so about 250 a day | No new account or key, runs where the game already runs, made for Southeast Asian languages including Filipino, zero data retention |
| Claude (Anthropic API) | Paid per question | Better writing; needs a key and a bill. Can replace the model in `ask.js` later without changing anything else |
| A model inside the browser | Free | Hundreds of megabytes to download: not for phones |
| No model at all | Free | This is the fallback, and it already works |

SEA-LION does not list Cebuano among its languages, so it is told to answer in English or Filipino, and **every Cebuano line on the page is written by hand** (and still waits for a native speaker, like the rest of the script).

Settings in `wrangler.jsonc`: `ASK_AI` (`"off"` turns the model off), `ASK_PER_DAY` (200), `ASK_LIMIT` (8 questions a minute per visitor), `ASK_MODEL` (optional, another model).

## What it must never do

- **Emergencies, crises, poison and doses never reach the model** (`guard`): they get fixed words, with 911 and the 1553 crisis line. Dengue always goes to the hospital.
- **An answer is thrown away** (`check`) if it cites no note, cites one that was not given, names a plant or credits a source (healers, a study, the Department of Health) that is not in the notes, gives an amount or a frequency, or contains a link. The notes answer instead.
- No doses anywhere. The page says that answers can be wrong and are not medical advice.
- Questions are not logged. A finished answer is kept for 30 days under a hash of the question, so the same question costs nothing twice.

## Adding knowledge

Everything it knows is in `public/js/story/apothecary-kb.js`; the server bundles the same file.

1. Add the source to `SRC` (title and link).
2. Add a rule to `RULES`: plant, parts, way, complaint, the sentence, `tier` (`cebu`, `doh`, `book`, `record`) and `src`. Say where it was recorded if it was not the Philippines.
3. New complaint? Add it to `AIL` and every word people use for it to `WORDS`, and its place on the body to `SPOT` in `ink.js`.
4. New plant? Add it to `PLANTS` and draw it in `ink.js > DRAW` on a 600 x 600 page.
5. `npm test` checks that every rule has a source, a plant, a complaint, a drawn part and no dose, and that every patient can be helped.

**Honest limits.** The Cebu study recorded only *roots*. Most flower uses come from general plant records, not from interviews in Cebu, and the page says which is which. The best way to make this stronger is to ask a *mananambal*.

## How it teaches

An answer is drawn as three sketches (the plant and its part, how it was prepared, where it hurts) beside the words, then offers what to ask next. After every third question it can ask the player: recalling something is a stronger way to remember it than reading it again.
