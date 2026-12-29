# References: the papers and sources the game is built on

This folder answers "why is it done this way?". Every entry is something that changed a decision in the game: how a flower is shaped, why Ikaw jogs instead of sprinting, why the phone draws less, why the brows of a kind face slope the way they do. Each entry says **what we took from it** and **where it lives in the code**, so a future developer can check the reasoning and decide whether it still holds.

`references.bib` has the same papers as BibTeX, for a thesis or a paper. The story, poem and plant sources are in [`../knowledge/`](../knowledge/README.md).

**Rules for this folder**

- Add a source only when it shaped something in the game, and say what and where. A reading list without that is not useful here.
- Paraphrase; never paste whole passages (copyright). A link and a one-line summary are enough.
- When a decision changes, keep the entry and add a line saying what replaced it and why.
- Checked against a live source on the date at the end. A paper we have not found ourselves is marked *(as cited in …)*.

---

## 1. Character animation: why things move the way they do

**Lasseter, J. (1987). Principles of traditional animation applied to 3D computer animation.** *Computer Graphics (SIGGRAPH 87)* 21(4), 35–44. doi:10.1145/37401.37407  
What we took: squash and stretch, anticipation, follow-through, slow in and out, arcs and secondary action, applied to a 3D character. Lasseter warns that easy keyframe tools mostly produce more bad animation when these are ignored.  
In code: `engine/physics.js` (springs and easing, never linear), `avatar/ikaw.js` (knee dip before a jump, landing that compresses and rebounds, hair and skirt settling after a stop), `fauna/birds.js`, `avatar/hair.js` (the braid lags and settles).

**Thomas, F. & Johnston, O. (1981). *Disney Animation: The Illusion of Life*.** Abbeville Press.  
What we took: the twelve principles at the source, especially *appeal* and avoiding "twins" (left and right doing the same thing at the same time). Idle weight shifts and the glance before a turn come from here.  
In code: `avatar/ikaw.js` (idle shifts, head leads the body), `avatar/life.js`, `story/lola.js` (Lola's gestures are never mirrored).

## 2. Moving one motion onto many bodies

**Gleicher, M. (1998). Retargetting motion to new characters.** *Proc. SIGGRAPH 98*, 33–42. doi:10.1145/280814.280820  
What we took: adapting a motion to a figure with the same structure but different bone lengths while keeping what matters, mainly feet on the ground.  
In code: `avatar/motion.js` (the Universal Animation Library clips retargeted to Ikaw, the neighbours and any MANGOs avatar), `avatar/body.js` (clip speed measured from the planted foot).

**Kovar, L., Schreiner, J. & Gleicher, M. (2002). Footskate cleanup for motion capture editing.** *Proc. ACM SIGGRAPH/Eurographics Symposium on Computer Animation*.  
What we took: feet that slide while they should be planted are the most visible fault of reused motion. The fix is to play each clip at the speed its planted foot really travels, and solve the leg with IK where the ground differs.  
In code: `avatar/body.js` `measure()` (the speed of each clip, measured after the joint limits below), `avatar/life.js` `G.footing` (feet on uneven ground), `fauna/animals.js` (dog, cow and horse gaits at their measured speed).

**Aristidou, A. & Lasenby, J. (2011). FABRIK: A fast, iterative solver for the inverse kinematics problem.** *Graphical Models* 73(5), 243–260. doi:10.1016/j.gmod.2011.05.003  
What we took: position-based IK that is cheap and stable, and accepts joint constraints. We use the two-bone special case in closed form (thigh and shin), with the knee pushed forward when the body goes down.  
In code: `avatar/life.js` (`G.footing`, `aim`, the knee direction), `story/ikaw-story.js` (hands to the journal and the bayong).

## 3. Joint limits: what a skeleton can do

**Soucie, J. M. et al. (2011). Range of motion measurements: reference values and a database for comparison studies.** *Haemophilia* 17(3), 500–507. doi:10.1111/j.1365-2516.2010.02399.x  
What we took: measured normal ranges of the hip, knee, shoulder, elbow and ankle in healthy people of all ages (CDC study). These set the *wide* ranges, used only by clips that need them (a wave, a jump, a reach).  
In code: `avatar/actions.js` `LIMITS.human` (the second number of each pair).

**Novacheck, T. F. (1998). The biomechanics of running.** *Gait & Posture* 7(1), 77–95. doi:10.1016/S0966-6362(97)00038-6  
What we took: joint motion grows with speed from walking to running to sprinting. The library's run clip is close to a sprint; a person running in a garden, in a dress, is jogging. So the *normal* thigh range is set to a jog's, and the run is played faster rather than longer.  
In code: `avatar/actions.js` `LIMITS.human` (thigh about 0.62 rad from standing), eased in near the limit so a limb never freezes at the end of a swing; tested by the `limits` game test.

## 4. Giving a skeleton to a figure that has none (statues, scans, generated models)

**Baran, I. & Popović, J. (2007). Automatic rigging and animation of 3D characters (Pinocchio).** *ACM Transactions on Graphics* 26(3), article 72. doi:10.1145/1276377.1276467  
What we took: fit a generic skeleton into any closed figure, attach the surface to it, and reuse one motion library for every character. Pinocchio does it in under a minute; we do a lighter version in the browser in a few seconds.  
In code: `avatar/autorig.js`, `avatar/rig-worker.js` (legs, crotch, neck, arms and wings found from the shape).

**Dionne, O. & de Lasa, M. (2013). Geodesic voxel binding for production character meshes.** *Proc. Symposium on Computer Animation*, 173–180. doi:10.1145/2485895.2485919  
What we took: fill the figure with small cubes (voxels) and weight each part of the skin by the distance *through the body* to each bone, not through the air. This works on messy models with many pieces, holes and overlapping parts, which is exactly what a scanned or generated avatar is (the fairy avatar from MANGOs is eight separate parts).  
In code: `avatar/rig-worker.js` steps 1 to 3 (solid, joints, weights).

**Xu, Z., Zhou, Y., Kalogerakis, E., Landreth, C. & Singh, K. (2020). RigNet: Neural rigging for articulated characters.** *ACM Transactions on Graphics* 39(4). doi:10.1145/3386569.3392379  
**Zhang, J.-P., Pu, C.-F., Guo, M.-H., Cao, Y.-P. & Hu, S.-M. (2025). One model to rig them all: Diverse skeleton rigging with UniRig.** *ACM Transactions on Graphics (SIGGRAPH 2025)*. arXiv:2504.12451  
What we take: learned rigging now predicts skeletons and skin weights for humans, animals and invented characters. UniRig was made with Tripo, the tool some MANGOs avatars come from. We do not run these in the browser (too large), but they show where automatic rigging is going: if MANGOs ships its avatars rigged, the game uses that skeleton and skips ours. A skeleton made by our rig is held to the tighter `made` limits because its weights are guesses.  
In code: `avatar/actions.js` `LIMITS.made` and `LIMITS.skirt`, `avatar/body.js` (a made skeleton crouches less).

## 5. Faces: kind, readable, never uncanny

**Mori, M. (1970/2012). The uncanny valley** (trans. K. F. MacDorman & N. Kageki). *IEEE Robotics & Automation Magazine* 19(2), 98–100. doi:10.1109/MRA.2012.2192811  
What we took: affinity rises with human likeness, then drops sharply just before a real human, and movement makes the drop worse. So our people are stylised on purpose: soft shapes and big clear eyes, not almost-real skin.  
In code: `avatar/face.js` (sculpted stylised faces), `docs/art/ART-STYLE.md`.

**Glocker, M. L. et al. (2009). Baby schema in infant faces induces cuteness perception and motivation for caretaking in adults.** *Ethology* 115(3), 257–263. doi:10.1111/j.1439-0310.2008.01603.x  
What we took: a rounder face, higher forehead, larger eyes, smaller nose and mouth read as more appealing and caring. We used it sparingly: Bebe gets the most, Lola the least.  
In code: `avatar/face.js` (`EYE`, iris size, `kid` look), `story/people-body.js` (per-person face settings).

**Aronoff, J., Barclay, A. M. & Stevenson, L. A. (1988). The recognition of threatening facial stimuli.** *Journal of Personality and Social Psychology* 54, 647–655. Also Aronoff, Woike & Hyman (1992), same journal, vol. 62.  
What we took: angular, diagonal shapes pointing down toward the centre read as threat; rounded shapes read as warmth. Brows that slope down toward the nose made our characters look cross, so at rest their inner ends now sit a little higher and the brow is a soft curve.  
In code: `avatar/face.js` (brow angle `kind`), `config/settings.js` (`face.kind`).

## 6. Physics that stays calm

**Jakobsen, T. (2001). Advanced character physics.** *Game Developers Conference 2001*.  
**Müller, M., Heidelberger, B., Hennix, M. & Ratcliff, J. (2007). Position based dynamics.** *Journal of Visual Communication and Image Representation* 18(2), 109–118.  
What we took: move positions directly and satisfy constraints, instead of integrating forces that can blow up; a stable step matters more than exact physics in a game.  
In code: `game/world-physics.js` (things that roll, float and tip), `engine/physics.js` (damped pendulums and springs with sub-steps).

## 7. Plants and wind

**Prusinkiewicz, P. & Lindenmayer, A. (1990). *The Algorithmic Beauty of Plants*.** Springer-Verlag (free online edition at algorithmicbotany.org).  
What we took: plants are built from repeated modules with simple growth rules, and organs are arranged by fixed angles (phyllotaxis). Petals and florets around a centre are placed at the golden angle (about 137.5°, 2.39996 rad), so they never line up in rows.  
In code: `flora/plant-geometry.js` (the golden angle in flower heads), `flora/garden-beds.js`, `public/flowers/<id>/model.hd.js`.

**Sousa, T. (2008). Vegetation procedural animation and shading in Crysis.** In H. Nguyen (ed.), *GPU Gems 3*, ch. 16, 373–385. Addison-Wesley.  
What we took: bend every plant vertex on the graphics chip with a few cheap waves (main bend, then edge flutter), so thousands of plants move in the wind for almost no cost.  
In code: `engine/wind.js` (one shared wind field, bent into every plant vertex in a material plugin).

## 8. Animals

**Reynolds, C. W. (1987). Flocks, herds, and schools: A distributed behavioral model.** *Computer Graphics (SIGGRAPH 87)* 21(4), 25–34. doi:10.1145/37402.37406  
What we took: group motion that comes from each animal following simple local rules (keep apart, keep up, go the same way), not from a script.  
In code: `fauna/chickens.js` (hens and chicks scatter from you and from rolling things, then regroup), `fauna/birds.js`, `fauna/insects.js`, the ducks following their leader.

## 9. Light, sky and sea

**Reinhard, E., Stark, M., Shirley, P. & Ferwerda, J. (2002). Photographic tone reproduction for digital images.** *ACM Transactions on Graphics (SIGGRAPH 2002)* 21(3), 267–276.  
What we took: map the very wide brightness of a sunny scene onto a screen the way photographers do, compressing the highlights instead of clipping them. The garden uses Babylon's ACES tone curve. People also get `G.softSun`, a gentle highlight roll-off, because clipping each colour on its own turned coral cloth and brown skin into cream at noon.  
In code: `engine/render.js` (ACES tone mapping), `avatar/hair.js` (`G.softSun`).

**Tessendorf, J. (2001). Simulating ocean water.** *SIGGRAPH course notes* (1999–2001).  
What we took: Gerstner waves (water points moving in circles, so crests sharpen and troughs widen) as the cheap, controllable sea, and the same function on the CPU so boats ride the same waves.  
In code: `world/sea.js` (four Gerstner swells, shore refraction, `G.waveAt`).

**Preetham, A. J., Shirley, P. & Smits, B. (1999). A practical analytic model for daylight.** *Proc. SIGGRAPH 99*, 91–100.  
What we took: the sky's colour follows the sun's height, and distance hazes towards the sky colour (aerial perspective). Our sky is a simpler hand-tuned gradient, but the keyframes in `config/settings.js` follow this idea.  
In code: `world/sky.js`, `engine/time-of-day.js`.

**Dimitrov, R. (2007). Cascaded shadow maps.** NVIDIA whitepaper. **Zhang, F., Sun, H., Xu, L. & Lun, L. K. (2006). Parallel-split shadow maps for large-scale virtual environments.** *Proc. VRCIA 2006*.  
What we took: split the view into slices by distance, each with its own shadow map, so near shadows are sharp and far ones cheap. Phones and Lite skip shadows entirely (budget: 0 casters).  
In code: `engine/render.js`, `tests/perf-budget.json`.

**Lottes, T. (2009). FXAA.** NVIDIA whitepaper.  
What we took: smoothing jagged edges after the picture is drawn, in one cheap pass; turned off on phones where the screen is already sharp.  
In code: `engine/render.js`, `config/settings.js` (`fxaa`).

## 10. Doing less work for the same picture

**Garland, M. & Heckbert, P. S. (1997). Surface simplification using quadric error metrics.** *Proc. SIGGRAPH 97*, 209–216.  
What we took: remove triangles where the shape hardly changes, measured by a small error matrix per point. A scanned avatar can have two million triangles; a phone gets about twenty thousand. We use meshoptimizer (MIT licence), which builds on this method and keeps texture seams.  
In code: `avatar/rig-worker.js` `lighten()`, `public/vendor/meshopt_simplifier.js`, `avatar/autorig.js` (`TARGET` per quality level).

Level of detail, the phone's own garden and the performance budget are described in [`../architecture/PERFORMANCE.md`](../architecture/PERFORMANCE.md).

## 11. Phones: thumbs, sizes, landscape

**Fitts, P. M. (1954). The information capacity of the human motor system in controlling the amplitude of movement.** *Journal of Experimental Psychology* 47(6), 381–391. doi:10.1037/h0055392  
What we took: a target is quicker to hit when it is bigger and nearer. The thumb buttons sit where the thumbs already rest, and the joystick comes to the thumb instead of the thumb going to it.  
In code: `avatar/touch.js`, `css/touch.css`.

**Parhi, P., Karlson, A. K. & Bederson, B. B. (2006). Target size study for one-handed thumb use on small touchscreen devices.** *Proc. MobileHCI 2006*, 203–210. doi:10.1145/1152215.1152260  
What we took: about 9.2 mm for single taps and 9.6 mm for repeated taps is enough for a thumb. Our buttons are 52 to 66 CSS px (`--t`), comfortably above that on any phone.  
In code: `css/touch.css` (`--t: clamp(52px, 13vmin, 66px)`).

**W3C (2023). Web Content Accessibility Guidelines (WCAG) 2.2,** success criteria 2.5.8 *Target Size (Minimum)*, 24 × 24 CSS px, and 2.5.5 *Target Size (Enhanced)*, 44 × 44.  
What we took: 44 px as our smallest touch target (menu arrows, corner buttons, the card's close button).  
In code: `css/touch.css`, `css/ui.css`.

Landscape on phones (`js/landscape.js`): a wide picture gives both thumbs their own side of the screen and keeps the garden visible between them. Browsers can only lock the orientation in full screen and not at all on iPhones, so the game turns its own frame instead.

## 12. Why a game, and why this one

**Gee, J. P. (2003). *What Video Games Have to Teach Us About Learning and Literacy*.** Palgrave Macmillan.  
What we took: good games teach by letting players act, fail cheaply and build meaning in context. Here you learn a flower by looking, smelling and asking, before it is named for you.

**Mortara, M., Catalano, C. E., Bellotti, F., Fiucci, G., Houry-Panchetti, M. & Petridis, P. (2014). Learning cultural heritage by serious games.** *Journal of Cultural Heritage* 15(3), 318–325. doi:10.1016/j.culher.2013.04.004  
What we took: heritage games work best when the learning goal shapes the genre and the setting, and when they reach beyond the museum.  
The full related-literature list of the study (plant awareness, knowledge erosion, Cebu ethnobotany, learning gains) is in [`../knowledge/README.md`](../knowledge/README.md#the-studys-related-literature).

---

## 13. The story's anchor: the book, the tales, the healer, the shadow play (2026-12-28)

**Alburo, E. K., Tapia, E. & Almerino, C. (2021). *Sinug-Ang: A Cebuano Trio*.** Cebu City: USC Publishing House. ISBN 978-971-539-182-5. [Publisher's page](https://publishinghouse.usc.edu.ph/Books/BookDetails/21). The copy used has the running head *SINUG-ANG: Bag-ong haon*; section *i. Mga Bulak sa Hardin / Garden Blooms*, pp. 12-35. First edition: Women in Literary Arts, Cebu, 1999 ([Cebuano Studies Center](https://www.cebuanostudiescenter.com/sinug-ang-a-cebuano-trio/)). **Used with permission.**  
What we took: everything the story stands on. Almira's garden and its order (the old well, the gate's trees, the azotea, the bougainvillea over the gate), her dimming sight, Lola Maya, the gardener's rose, and the ten poems shown whole when their pages are done.  
In code: `story/book.js` (the text), `story/story-data.js` (chapters and clues), `story/story-poems.js`; docs: `../knowledge/book/`.

**Alburo, E. K. (ed. and tr.). *Cebuano Folktales 1: A Bilingual Reader for All Ages*.** Cebu City: San Carlos Publications, University of San Carlos (project director R. B. Mojares; art by F. C. Dimaya). Preview read on [Studocu](https://www.studocu.com/ph/document/mandaue-city-college/beed-general-content/cebuano-folktales-1-a-bilingual-reader-for-all-ages/153308305); the preview shows 5 of its 11 tales.  
What we took: two tales, retold in our own words: why the rooster crows, why the turtle carries his house.  
In code: `story/story-data.js` > `S.tales.sunoy`, `S.tales.bao`; played as shadow plays in `story/karilyo.js`.

**Jenkins, H. (2004). Game design as narrative architecture.** In N. Wardrip-Fruin & P. Harrigan (eds.), *First Person*, MIT Press, 118–130. [Author's text](https://web.mit.edu/~21fms/People/henry3/games&narrative.html)  
What we took: designers as "narrative architects" who spread a story through space. Here, the garden's layout itself tells the book (the well, the gate, the azotea, Nang Pilar's shed with her father's roses behind it) and each clue is found where it belongs.  
In code: `world/layout.js` (`L.tambalan`), `world/props.js` (the tambalan), `flora/garden-beds.js` (no roses in Almira's beds; roses only at Nang Pilar's).

**Carrillo (karilyo), Philippine shadow puppetry.** Cardboard figures on sticks behind a white cloth lit by a lamp, played in late 19th-century Pampanga, Manila and Nueva Ecija; Rizal staged one. Sources: [Wikipedia](https://en.wikipedia.org/wiki/Carrillo_(puppetry)), [NCCA](https://ncca.gov.ph/?p=2310), [World Encyclopedia of Puppetry Arts](https://wepa.unima.org/en/?p=6076).  
What we took: the look of the animated tales. Dark paper figures with soft edges, a warm cloth that breathes like a lamp, figures that bob as if held on sticks. It is drawn in 2D with no image files, so it costs almost nothing on a phone.  
In code: `story/karilyo.js`, `css/story.css` (`#karilyo`).

**Magos, A. P. (1995). The binokot (kept-maiden) in a changing socio-cultural perspective.** *Edukasyon* (UP-ERP), UP Diliman; **Muyco, M. C. (2016). Binukot at nabukot: from myth to practice.** *Humanities Diliman* 13(2). [Article](https://www.journals.upd.edu.ph/index.php/humanitiesdiliman/article/view/5161); **Abrera, M. B. L. Seclusion and veiling of women: a historical and cultural approach.** *Philippine Social Sciences Review*. [PDF](https://journals.upd.edu.ph/index.php/pssr/article/download/1274/1630)  
What we took: who the binukot of Alburo's *Ylang-Ylang* is (a maiden kept from view, who goes out veiled), so the shadow play shows her veiled in her room and never mocks the custom.  
In code: `story/karilyo.js` > `binukot`; `story/story-data.js` > `S.tales.binukot`.

**Republic Act No. 8423, Traditional and Alternative Medicine Act (1997).** [Text (WIPO Lex)](https://wipolex-res.wipo.int/edocs/lexdocs/laws/en/ph/ph050en.pdf); **PITAHC**, the institute it created, which promotes the Department of Health's ten medicinal plants: [pitahc.gov.ph](https://pitahc.gov.ph/); the ten plants with their uses: [Bureau of Plant Industry leaflet](https://buplant.da.gov.ph/wp-content/uploads/2025/03/10-Medicinal-Plants-Approved-by-DOH-IEC.pdf).  
What we took: the five herbs and their uses in Nang Pilar's game (lagundi, akapulko, bayabas, yerba buena, tsaang gubat), and the rule that comes with them: if it does not get better, or it is serious, see a doctor.  
In code: `story/story.js` > `HERBS`, `herbGame`.

**On the mananambal.** Gaabucayan, S. (1971). The medicine men of Agusan in Mindanao, Philippines. *Asian Folklore Studies*. [PDF](https://asianethnology.org/article/1755/download); overview with sources: [Wikipedia, Mananambal](https://en.wikipedia.org/wiki/Mananambal).  
What we took: the mananambal as a Cebuano healer whose medicines are mostly plants, consulted alongside doctors, often a relative or neighbour. Nang Pilar is drawn that way: a neighbour with a shed of drying herbs and lana, no sorcery.  
In code: `story/people.js` (Nang Pilar), `world/props.js` (her tambalan).

## 14. Hands and running (2026-12-28)

**Magnenat-Thalmann, N., Laperrière, R. & Thalmann, D. (1988). Joint-dependent local deformations for hand animation and object grasping.** *Proc. Graphics Interface '88*, 26–33. [PDF](https://graphicsinterface.org/wp-content/uploads/gi1988-4.pdf)  
What we took: a hand's fingers bend at the knuckles, each joint further along bending more, and a grasp closes the hand round the object. Our people's models have no finger bones, so on load the fingers are bent in the mesh itself into a relaxed curl, and a closed "grip" shape is kept as a morph target.  
In code: `story/people-body.js` > `hands()`; Lola's cup in her own hand (`seatedLola`).

**Lewis, J. P., Cordner, M. & Fong, N. (2000). Pose space deformation: a unified approach to shape interpolation and skeleton-driven deformation.** *Proc. SIGGRAPH 2000*, 165–172. doi:10.1145/344779.344862  
What we took: a shape blended on top of a skinned mesh (a morph target) can do what the skeleton cannot. Here it is the grip.  
In code: `story/people-body.js` (the `grip` targets, one per hand).

Running: the stretched leg was a skinning artefact, not a stride. In Ikaw's file the foot bone hangs off the root, so when the joint limits (§ 3) turned the leg, the foot stayed behind and the skin stretched between them. The foot is now carried with its shin. In code: `avatar/body.js` (`footOn`).

## 15. The journal's AI: the living ink (2026-12-29)

How it fits together: [`../architecture/LIVING-INK.md`](../architecture/LIVING-INK.md).

**Buchanan, B. G. & Shortliffe, E. H. (eds.) (1984). *Rule-Based Expert Systems: The MYCIN Experiments of the Stanford Heuristic Programming Project*.** Addison-Wesley.  
What we took: knowledge kept as separate rules, apart from the engine that reasons with them, and a system that can say why.  
In code: `story/apothecary-kb.js` (rules), `story/apothecary.js > reason` (the steps under "How does it know?").

**Robertson, S. & Zaragoza, H. (2009). The probabilistic relevance framework: BM25 and beyond.** *Foundations and Trends in Information Retrieval* 3(4), 333-389. doi:10.1561/1500000019  
What we took: the ranking of the journal's notes for a typed question.  
In code: `story/apothecary.js > search`.

**Lewis, P. et al. (2020). Retrieval-augmented generation for knowledge-intensive NLP tasks.** *NeurIPS 2020*. [arXiv:2005.11401](https://arxiv.org/abs/2005.11401)  
What we took: find the passages first, then let the model write only from them.  
In code: `src/worker/ask.js`.

**Ng, R. et al. (2025). SEA-LION: Southeast Asian Languages in One Network.** *IJCNLP-AACL 2025*. [arXiv:2504.05747](https://arxiv.org/abs/2504.05747)  
What we took: the model that words the answers. Open, made for 11 languages of the region, Filipino among them (not Cebuano).  
In code: `src/worker/ask.js > MODEL`; [Cloudflare's page](https://developers.cloudflare.com/workers-ai/models/gemma-sea-lion-v4-27b-it), [free allowance](https://developers.cloudflare.com/workers-ai/platform/pricing/).

**Miano, R. S., Picardal, J. P., Alonso, C. A. G. & Reuyan, D. (2011). Ethnobotanical inventory and assessment of medically-important plant roots in Cebu Island, Philippines.** *Asian Journal of Biodiversity* 2(1), 81-102. [doi:10.7828/ajob.v2i1.93](https://doi.org/10.7828/ajob.v2i1.93)  
What we took: what 100 healers in Argao, Naga, San Fernando and San Remigio named: lagundi root for relapse, gabon root for wind and aching joints, guava root for loose bowels, mangagaw for dengue in all four towns; and that relapse (*bughat*) was their most named complaint. The study covers roots only.  
In code: the rules marked `tier: 'cebu'`.

**Roediger, H. L. & Karpicke, J. D. (2006). Test-enhanced learning: taking memory tests improves long-term retention.** *Psychological Science* 17(3), 249-255. doi:10.1111/j.1467-9280.2006.01693.x  
What we took: now and then the journal asks the player, instead of only telling.  
In code: `story/ink-page.js > test`.

Plant pages read for the rules: StuartXchange on [gumamela](https://www.stuartxchange.org/Gumamela), [tsampaka](https://stuartxchange.com/TsampakangPula.html), [santan](https://www.stuartxchange.org/Santan.html), [sampaguita](https://www.stuartxchange.org/Sampagita.html), [kamia](https://www.stuartxchange.org/Kamia.html), [rosal](https://www.stuartxchange.org/Rosal.html), [adelfa](https://www.stuartxchange.org/Adelfa.html). Still from the game's own cards only, to be checked: canna, kadena de amor.

## Recent work we are watching (not in the game yet)

- **UniRig (2025)** and its successor SkinTokens: learned skeletons and skin weights for any character; see section 4.
- **RigNet (2020)**: the first widely used learned rigging method; see section 4.

Last checked against live sources: 28 December 2026 (section 13 links opened that day).
