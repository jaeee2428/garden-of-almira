# What is solid, what is soft, and what must never overlap

The garden has no general physics engine for walking: bodies (Ikaw, the neighbours, the animals) are circles on the ground that slide around obstacles, which keeps it fast on a phone. This page is the set of rules every new object follows. Test: `node tests/e2e/run.mjs solid`.

## The rules

| Kind | Examples | Rule | Where |
|---|---|---|---|
| **Solid** | house, kubo, well, Nang Pilar's shed, jars, palms, mango, ilang-ilang, bamboo clumps, the trunks of kalachuchi and tsampaka, banana stems, rocks taller than a shin | An obstacle on the ground: a circle `{ x, z, r }` or a box `{ box, x, z, hw, hd, yaw }` in `G.obstacles`. Bodies slide round it. | `world/props.js`, `world/structures.js`, `flora/garden-beds.js` |
| **Gap** | every solid thing | Its circle is a little wider than what you see (`G.SOLID.gap`, 4 cm), so skin never touches stone or bark. | `world/layout.js` |
| **Stepped over** | small stones, bed edging, roots | Lower than `G.SOLID.step` (30 cm): no obstacle, you walk over. | `world/props.js > rocks` |
| **Soft** | flowers, herbs, grass, the leaves of shrubs and trees | No obstacle: the plant parts around you as you pass and springs back (`engine/wind.js`, body contact). Only a woody trunk under them is solid. | `engine/wind.js` |
| **Loose** | the ball, pots, the bayong | Moved by the world physics: they fall, roll, tip and float, and push out of each other. | `game/world-physics.js` |
| **Bodies** | people, animals | Solid to each other (`G.bodies`), so you cannot walk through a cow, and a hen does not stand inside it. | `game/world-physics.js`, `fauna/common.js` |
| **Floors** | the house's ground and upper floor | An obstacle can belong to a level (`yMin`, `yMax`), so the table upstairs does not block the room below. | `story/house-interior.js` |

## Placing things

- New things are placed with `G.findFree(x, z, r, ok)` and then `G.claim(x, z, r, solid, tag)`: they never land inside each other, and a solid one becomes an obstacle.
- Plants keep clear of each other and of paths (`G.softSpots`), and their leaves keep clear of walls (bananas: `clearOfHouse` in `flora/garden-beds.js`).

## Hair and clothes

- **The braid** (`avatar/hair.js`) swings on a spring, and its tip must stay behind the back: a plane through the neck, facing the way the body faces, set back by about the depth of the upper back. A braid swung in is turned back out. Before this, it sank 5 to 15 cm into Ikaw's back when running. `?nokeepout` turns the rule off to compare.
- **No joint may jump** (`G.actions.calmer`, `avatar/actions.js`): after every clip, spring and reach has posed a neighbour, each joint glides to that pose and never turns faster than a person could. `node tests/e2e/run.mjs smooth` measures it frame by frame, with the braid, the reach to a flower and who faces whom.
- **Joints** stay within what each skeleton can do (`G.actions.limits`, `avatar/actions.js`), so arms and legs do not fold into the body; a foot that hangs off the root follows its shin (`avatar/body.js`).
- Skirts and bun hair move with the bones they are skinned to; they are not simulated.
