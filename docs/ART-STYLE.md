# Art style: what every new model, screen and animation has to match

One look: **a flat-shaded, low-poly storybook garden in warm Cebuano light**. Before adding anything, hold it next to Ikaw, a gumamela and the house.

**Models**
- Clear facets, one flat colour per part. No photo textures, no realistic skin or cloth, no anime outlines. Hero flowers may be finer than props, never noisier.
- People come from one family: Quaternius' Ultimate Modular pack (CC0), the pack Ikaw is from, about 6,000 triangles each, no more than 7 colours. Build new ones with `scripts/assets/build-people.mjs`; do not mix in people from other packs.
- True sizes in metres: Ikaw 1.58, Nang Iday 1.58, Bebe 1.15. Nothing floats, nothing sinks into anything.
- Only CC0 or our own work. The licence goes in a `LICENSE.txt` beside the file.

**Colour**
- Skin: warm morena browns (`#a97752` to `#c4916c`). Hair near black, or Lola's off-white. Clothes: soft cotton colours (coral, washed blue, mustard, brick, sage). Bright saturated colour belongs to the flowers.
- Materials are matte (`G.mat`, low specular), with a small glow of their own that follows the time of day, like the ones in `avatar/body.js` and `story/people-body.js`.

**Movement**
- Springs and easing, never straight-line motion: a breath, a small wind-up, follow-through. Clips from the one motion library, with small procedural touches on top. No stretching of people.
- Everyone alive does something small when nothing is happening: breathes, looks at you, shifts weight.

**Words on screen**
- No boxes and no emojis: cream and gold lettering over the garden, with a soft shade behind it. Cormorant Garamond, Alegreya Sans, and Caveat for handwriting. Cebuano first, English under it.

**Cost** (checked by `npm run perf`): look at it at Lite and with `?phone=1` too. If it only looks right at Full, it is not finished.
