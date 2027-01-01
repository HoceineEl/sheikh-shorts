# Free assets and libraries

Checked 31 December 2026. Only CC0 goes into films. Read the licence at the source before adding anything new, and write it here.

## In use

| Source | Licence | What we take |
|---|---|---|
| Poly Haven (polyhaven.com) | CC0 | Scans, skies, models: `python3 tools/fetch.py t:<name> m:<name>@1k h:<name>@2k`. Full lists: `https://api.polyhaven.com/assets?t=textures`, `models`, `hdris` |
| MakeHuman base mesh, targets, rig (github.com/makehumancommunity/makehuman) | Assets CC0 (its LICENSE.md, part C). **The program's code is AGPL: do not copy code** | Hands and feet with modelled nails and knuckles: `assets/x/mh-*`. Rebuild: `tools/mhhand.py`, `tools/mhfoot.py` (usage in the first lines) |
| Freesound, CC0 filter | CC0 | `tools/sounds.py` |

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
