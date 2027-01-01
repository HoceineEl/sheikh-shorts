# Free assets and libraries

Checked 31 December 2026. Only CC0 goes into films. Read the licence at the source before adding anything new, and write it here.

## In use

| Source | Licence | What we take |
|---|---|---|
| Poly Haven (polyhaven.com) | CC0 | Scans, skies, models: `python3 tools/fetch.py t:<name> m:<name>@1k h:<name>@2k`. Full lists: `https://api.polyhaven.com/assets?t=textures`, `models`, `hdris` |
| MakeHuman base mesh, targets, rig (github.com/makehumancommunity/makehuman) | Assets CC0 (its LICENSE.md, part C). **The program's code is AGPL: do not copy code** | Hands and feet with modelled nails and knuckles: `assets/x/mh-*`. Rebuild: `tools/mhhand.py`, `tools/mhfoot.py` (usage in the first lines) |
| Freesound, CC0 filter | CC0 | `tools/sounds.py` |

## Skills and projects studied for the styles (1 January 2027)

Ideas only; no code or pictures were copied.

| Project | What we took |
|---|---|
| [animation-styles](https://github.com/deenukhan/animation-styles) (MIT) | Every style tells one fixed story so that they can be compared; timing and look kept apart; a style must be named from one still; hand-made media move in steps |
| [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) (Apache-2.0) | A final review by someone who did not make the film |
| [motion-skills](https://github.com/iart-ai/motion-skills) (MIT), [explainer-video](https://github.com/doorlessai/explainer-video) (MIT) | A style is chosen from the subject and the feeling |
| The `narrated-product-video` skill, papercut page | One paper event for each stressed word; paper never stretches |
| [Codrops, Susurrus](https://tympanus.net/codrops/2026/04/24/susurrus-crafting-a-cozy-watercolor-world-with-three-js-and-shaders/) | One screen pass can carry a whole hand-made look |
| [SeekersGuidance](https://seekersguidance.org/answers/sunna/can-we-use-stand-ins-to-depict-the-prophet-peace-be-upon-him-in-a-movie-or-production/) (seen through a search result) | Stand-ins and shadows for the Prophet ﷺ are to be avoided too: so the rule holds in the silhouette style |

Not added: watercolour or oil filters flicker once things move; voxel, meme and rubber-hose looks do not suit the subject.

## Worth trying next

| Source | Licence | For |
|---|---|---|
| ambientCG (ambientcg.com) | CC0 by its site, confirm on the page | About 100 fabrics and carpets, chainmail, wicker |
| MakeHuman whole body | CC0 as above | Forearms, neck and ears in one body with the hands |
| CMU motion capture (mocap.cs.cmu.edu) | Reported free for any use; read their page first | Real walking, sitting, climbing |
| OSU ACCAD motion data | CC BY 3.0 as reported: needs a credit | A few walks |
| gkjohnson/three-gpu-pathtracer | MIT | True bounced light for a still or a slow shot; too slow for a whole film here |
| martinRenou/threejs-caustics | BSD-3-Clause | Caustics that follow a real wave surface |
| bandinopla/three-simplecloth | MIT | Cloth on WebGPU |

## Looked at and left

- Bandai Namco motion set: non-commercial, no derivatives. Mixamo: its terms are unclear for this use.
- CGTrader, Fab, RenderHub: paid or "royalty free, no AI", which is not CC0.
- No CC0 mosque or realistic robed man was found. Both are built in code.
- Any statue, idol, cross or instrument, whatever its licence: outside the rules.
