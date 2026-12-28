# Art style: what every new model, screen and animation has to match

One look: **a storybook garden in warm Cebuano light: rounded, smooth people and animals in a simple low-poly landscape**. Before adding anything, hold it next to Ikaw, a gumamela and the house.

**Models**
- Living things are smooth: soft skin, rounded hair in clear strands, normals that run over the whole form (`scripts/assets/smooth.mjs`). Plants, rocks and buildings keep their simple facets. One colour per part. No photo textures, no realistic skin or cloth, no anime outlines. Hero flowers may be finer than props, never noisier.
- People come from one family: Quaternius' Ultimate Modular pack (CC0), the pack Ikaw is from, 18,000 to 21,000 triangles each after rounding, no more than 7 colours. Build new ones with `scripts/assets/build-people.mjs`; do not mix in people from other packs. Animals go through `scripts/assets/build-animals.mjs`.
- Faces are our own, sculpted in `avatar/face.js`: a small set of numbers per person (eyes, lips, blush, age). Never model a face on a film or game character, or on a real person.
- Hair is our own too, grown on the same head in `avatar/hair.js` (`style`: braid, bun or bob): rounded strands with darker valleys, a soft hairline, nothing across the eyes. Brows never slope down toward the nose at rest: that reads as cross.
- People use `G.softSun`: bright light eases off below white and keeps its hue, so skin and cloth never burn out.
- True sizes in metres: Ikaw 1.58, Nang Iday 1.58, Bebe 1.25, dog .68, cow 1.45, horse 1.75 to the ears, hen .48, rooster .6, chick .19. Nothing floats, nothing sinks into anything.
- Only CC0 or our own work. The licence goes in a `LICENSE.txt` beside the file.

**Colour**
- Skin: warm morena browns (`#a97752` to `#c4916c`). Hair near black, or Lola's off-white. Clothes: soft cotton colours (coral, washed blue, mustard, brick, sage). Bright saturated colour belongs to the flowers.
- Materials are matte (`G.mat`, low specular), with a small glow of their own that follows the time of day, like the ones in `avatar/body.js` and `story/people-body.js`.

**Movement**
- Springs and easing, never straight-line motion: a breath, a small wind-up, follow-through. Clips from the one motion library, with small procedural touches on top. No stretching of people.
- Everyone alive does something small when nothing is happening: breathes, blinks, looks at you, shifts weight. Eyes move first and the head follows (`avatar/life.js`).
- Things have weight (`game/world-physics.js`): give a new loose object a real mass, bounce and grip in `KIND`, and the light always gives way to the heavy.

**Words on screen**
- No boxes and no emojis: cream and gold lettering over the garden, with a soft shade behind it. Cormorant Garamond, Alegreya Sans, and Caveat for handwriting. Cebuano first, English under it.

**Cost** (checked by `npm run perf`): look at it at Lite and with `?phone=1` too. If it only looks right at Full, it is not finished.
