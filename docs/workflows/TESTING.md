# Testing: the asset test and the performance test

Both open from one page: **https://garden-of-almira.jadejaena.workers.dev/test**. Neither changes the saved game or the account. Results stay in the browser (`almira.test.*`) until you press **Download CSV**.

## Asset test

Every plant, person, animal, building, object and sound, shown alone in a studio and then at its place in the garden.

1. Open it on a laptop and press **Measure all**. It takes a few minutes.
2. Go through the list. Look at each asset alone (drag to turn it), then **In the garden**, and answer Yes or No.
3. Write a note for every No. Press **Download CSV**.

| Item | Who checks | Passes when |
|---|---|---|
| Loading | the page | every part is there, no broken numbers, the photograph opens |
| Size | the page | triangles at each level of detail, and the file, are under the limit of the kind |
| Shape | the page | the height is right for the real thing; no surface inside out; no loose petal or leaf |
| Place | the page | the foot of every copy is on the ground; no solid thing stands inside another |
| Movement | the page | no joint turns more than its limit in one frame, none shakes, none passes its joint limit |
| Detail | the page | the medium and far versions keep height (15%), width (25%) and mean colour (10%) |
| Source | the page | outside models and photographs have an author, licence and address |
| Colour, petals, leaf, growth | you | they match the photograph |
| Whole, size, place, movement, sound | you | they look or sound right |

An asset **passes** when every measure passes and every answer is Yes. Its first complete answer is kept as the **first round**. After a fix, measure and answer again: that is the **final round**. The table at the bottom gives the share that passed in each round, for each kind.

### The size limits

The most triangles one asset of a kind may have, at full, medium and far detail. An asset over its limit fails **Size**.

| Kind | Full | Medium | Far | Why this number |
|---|---|---|---|---|
| Flowers | 60,000 | 9,000 | 3,500 | one hero plant with every petal; hundreds are planted, but only the near ones are drawn in full |
| Trees | 90,000 | 40,000 | 20,000 | one palm, banana or ilang-ilang |
| Groves | 400,000 | | | every mango or bamboo of its kind together, drawn as one |
| Small plants | 4,000 | 4,000 | 4,000 | a weed drawn hundreds of times: it must stay cheap at every level |
| People | 50,000 (30,000 at Lite) | | | smoother skin and faces are wanted at Balanced and Full |
| Animals | 10,000 | | | |
| Buildings | 30,000 | | | the house, the bahay kubo, the hut |
| Objects | 12,000 | | | jars, pots, the bangka, the lanterns |
| Inside the house | 8,000 | | | one piece of furniture |
| Land | 90,000 | | | the ground, the sea, the sky, the pond |
| Any loaded file | 700 KB | | | the people and animals that come from a `.glb` file |

The list and these limits are in `public/js/dev/asset-list.js`, and they are the numbers the page tests against, so change them there and the test follows. A new model that is not in the list makes the first test, "Nothing left out", fail.

## Performance test

Three recorded camera paths, 60 seconds each: *Walk to the house*, *Close to the flowers*, *The whole garden*. Three versions:

| Version | Address | What it is |
|---|---|---|
| Full detail, fixed | `q=full&fixed=max` | everything on, nothing adapts |
| Lowest detail, fixed | `q=lite&fixed=min` | the lightest garden, nothing adapts |
| With the quality controller | `q=auto` | what a new player gets on this device |

1. On each device, plug in the charger, close other windows and turn off battery saver.
2. Type the name of the device, choose its kind, and press **Full test** (5 runs of each version, about 50 minutes) or **Quick test** (1 run, about 10 minutes).
3. Leave the window in front. If it is hidden, that run is taken again. If the browser closes, open the page again and press **Go on**.
4. Press **Memory** for the 20-minute memory test (Chrome on a computer only).
5. Press **Download CSV** on every device.

- **Average fps** = frames ÷ seconds. Target: at least 30.
- **95% floor** = 1000 ÷ the 95th percentile of the frame times (ms): 95% of frames are this fast or faster. Target: at least 24.
- The screen sets a ceiling: a 60 Hz screen never shows more than 60. Compare `work_ms` (the processor's work per frame) when two versions both reach it.
- `load_s` is the time to open the garden. After the first run the files are already saved in the browser, so test loading on a 10 Mbps connection separately, in a private window.
- On phones, *Full detail* starts unticked, because it can run out of memory and close the page.

Finished runs are kept in [`docs/testing/<date>/`](../testing/). 

`npm run test:game -- assets perftest` runs both tools on GitHub's machines, with short paths. Those machines have no graphics card, so their frame rates mean nothing. Only the results from real devices go in the paper.
