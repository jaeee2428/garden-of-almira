# Trial runs, 30 December 2026

The first runs of the two test tools ([how to use them](../../workflows/TESTING.md)). **These are trials, not the results for the paper.** They show that the tools work and what they find; the figures in the paper must come from the three real devices, with the 60-second paths and five runs.

## 1. Asset test — `asset-test-measured.csv`

Every asset measured at Full detail, on the build of 30 December. The researcher's own answers (colour, petals, leaf, growth, whole, size, place, movement, sound) are **empty**: nobody has gone through the list by eye yet, so no asset has a first round or a final round recorded.

What the measured part covers, per asset: loading, triangles and file size against the limit of its kind, height and shape, where its copies stand in the garden, how its joints move, how the far versions compare with the full one, and whether its source and licence are recorded.

What the first runs found and what was done:

| Found | Done |
|---|---|
| Wedelia's flowers floated beside the plant | the petals were put back on the stem |
| The orchid's stem did not reach its leaves | the stem was joined to the plant |
| Candle tops were lit from the wrong side | the triangles were turned the right way |
| The shoulder towel stood out behind Nang Iday and Nang Pilar | the towel is laid on the dress and moves with it |
| A horse's or cow's hoof could snap across in one frame | every joint of an animal is now eased, as the people's already were |
| The mango and bamboo leaves had far too many triangles | they are simpler; Full now draws about half the triangles it did (18.9 → 9.6 million in the test view) |
| The far versions of a plant were shorter, thinner and paler than the full one, so plants changed as you walked up | the simpler versions are matched to the full one |
| People are over the 30,000-triangle limit at Balanced and Full | the limit was raised to 50,000 for those levels, because the smoother skin and faces are wanted. Agreed by the researcher on 30 December 2026; the seven people now measure 32,192 to 46,780. At Lite the limit stays 30,000. |

## 2. Performance test — `performance-trial-2026-12-30.csv`

A trial on Jaena's Mac through a remote-controlled Chrome window, **10-second paths and one run each**, not the 60 seconds and five runs the paper asks for. Treat it as a smoke test of the tool. The numbers below are as read from the page during the run (one decimal; the browser's own export was cleared afterwards, along with the test's other traces).

| Version | Average fps | 95% floor | Processor work per frame |
|---|---|---|---|
| Full detail, fixed | 11 to 18 | 4 to 9 | 42 to 63 ms |
| Lowest detail, fixed | 50 to 53 | 26 to 31 | 14 to 16 ms |
| With the quality controller | 22 to 28 | 9 to 14 | 33 to 41 ms |

What this trial already suggests, to be confirmed on the real devices:

- Lowest detail passes both targets with room to spare (30 average, 24 floor).
- Full detail does not reach them on this machine, which is what the three-version comparison in Chapter 3 is for.
- The controller settles on Balanced here and lands between the two, below the targets on this machine. Whether the controller should drop further, and how fast, is the question the real-device runs have to answer.
- Loading took 54 s at Full, 39 s at Lowest and 22 s with the controller, on a first visit with nothing saved in the browser. The paper's loading target (20 s on 10 Mbps) needs its own measurement in a private window.

Since this trial, the garden builds about a third faster (10.2 → 6.5 s of building at Balanced), so loading times here are already out of date.

## Still to do

1. Go through the asset test by eye on a laptop and press **Download CSV**; that gives the first round.
2. Run the performance test on a low-end laptop, a mid-range laptop and a phone: full test, five runs, 60-second paths.
3. Run the 20-minute memory test once, in Chrome on a computer.
4. Save each CSV in a new dated folder beside this one.
