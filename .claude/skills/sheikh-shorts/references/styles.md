# The styles

Seven looks on one engine. **Deep is the default**: use it unless the user names another style, asks for a different feel, or asks for variety. `examples/styles.jpg` shows all seven side by side, in frames from finished films. Send it when the user wonders what there is.

| Style | In one look | Best for | Kit in `engine/x/` | Start from |
|---|---|---|---|---|
| **deep** (default) | Night, cold teal, one gold light; his word is a place | The heart, sins, death, trials, night worship | `look.js`, `deep.js`, `stone.js`, `p-deep-a.js`, `p-deep-b.js` | `_start.js` |
| **day** | Real desert and villages in low sun | Hadith parables, stories with land, animals, water, farming | `day.js`, `a1.js` to `a10.js`, `p-mixed.js` | `_start-day.js` |
| **shadow** | Black shapes cut against one burning sky | Travel, old age, two men compared, short strong sayings | `shadow.js`, `p-shadow.js` | `_start-shadow.js` |
| **paper** | A box of cut sheets with real shadows | Manners, daily life, lists, gentle lessons, younger viewers | `paper.js`, `p-paper.js` | `_start-paper.js` |
| **mini** | A clay town on a wooden base, seen very close | Neighbours, markets, society, "imagine a village…" | `mini.js`, `p-mini.js` | `_start-mini.js` |
| **ink** | Pen and hatching on parchment, gold leaf | Sayings of scholars, knowledge, books, history | `ink.js`, `p-mixed.js` | `_start-ink.js` |
| **sand** | Sand poured on a lit glass table, blown from picture to picture | Time, dunya passing, stages of life, poems | `sand.js`, `p-mixed.js` | `_start-sand.js` |

## Choosing

1. The user named a style, or described one ("paper", "ورق", "cartoon", "drawn", "realistic daylight"): use the nearest row and say which.
2. They asked for something different, or several films in a batch with variety: pick by the "Best for" column, and say why in one line.
3. They asked to compare: one film file, its starter copied per style, three stills each through `tools/sheet.sh`. Render only the one they pick.
4. Nothing said: deep. Do not stop to ask.

One film has one style from first frame to end card.

## Changing the style of a finished film

Keep the voice, captions, checked texts, forbidden seconds and the event on every word. Copy the film to `films/<id>-<style>.js`, take the new starter's flags and kit, and build each event again in the new material. The film file is new; once the new video has passed its check, `deliver.py` puts it in the old one's place. Hook, end card and `caps` move over unchanged.

## What holds in every style

- Every rule in `SKILL.md`, unchanged by the material. **A silhouette, a paper cut-out, a clay figure or a pen drawing of a prophet, companion, angel, jinn or devil is still a picture of one.** Landscape only on the forbidden seconds.
- No faces: men are seen from behind, or as an empty outline. A paper, clay or ink head gets no eyes or mouth, even as decoration.
- The thinking of `deep-style.md` sections 1 to 3: one world taken from his word, one object, one job for the accent colour, pressure then release.
- The style must be named from a single still. If the frame could be another style with a colour filter, it is wrong: change the material, not the tint.
- Hand-made styles (`paper`, `mini`, `ink`, `sand`) move in steps of 1/12 s by themselves (`step: 12`). The camera stays smooth. Write motion as usual.

## day

- Looks: `DAWN`, `MORNING`, `SUNSET`, `OVERCAST`. Light does most of it: low sun from the side or behind (`az` -120 to -50), long shadows. When a house front must be lit, keep the sun on the camera's side.
- `land` gives ground with stones, shrubs and hills; nothing bare near the lens. Dust or haze (`air`) in nearly every shot; fog under 0.01 for clear air.
- `skyPower` 0.6 to 0.75, or the sky turns white and eats the hook.
- Cloth: cream, sand, brown, olive, indigo, charcoal, white as `#e8e2d4`. fov 34 to 36 for people, 20 to 28 close.
- From `p-mixed.js`: `rainCoins` (first drops darken the ground), `sprouts`, `cloudShade`, `clayBowl`.
- The finished films in `examples/films/` (pictures in `examples/stills/`) are in this style; study two with a close subject. Props by need: `props.md`.

## shadow

Finished films with their sheets: `examples/shadow/gharib.js`, `kamali5.js`. Open both pictures before the shot list.

Kit `shadow.js` (sky, land, men, light) and `p-shadow.js` (flat cut-outs). Read the exports of both before building: most of what a hadith needs is there.

- `sky(g, palette)`, `ranges` for two or three tinted hill lines, `land` or `band` for the black ground, then the one subject. Props from the library: pass their group to `shade`.
- Palettes: `ember` (fear, heat, end), `dusk` (longing, evening), `jade` (calm, hope), `ash` (loss), `harvest` (wealth, pride), `night`, `calm`, `tide` (quiet seconds). One palette a scene; a change of palette is a turn in meaning.
- The outline must tell it alone: profile or three-quarter, an arm away from the body, something in the hand (`staff: true`, or `lantern` with `carry`). Behind a man there is sky or a lit strip, never another black shape.
- Hands: `pair`, seen large against the sky, fingers apart. They carry `you`, `ask`, `give`, `patience`.
- **Flat cut-outs beat scans here.** `wolf`, `sheep`, `bird`, `tent`, `bundle`, `gate`, `door`, `house`, `bookStand`, `shutBook`, `coinPile`, `highSeat`, `waterSkin`, `sack`, `sapling`, `fence`, `cairn`, `ears` of wheat, `fogWall`. A new one: `cut` for straight edges, `soft` for living things, `limb` for anything long. Animals need sky between their legs.
- `sujud` is a checked side view of prostration. Any other prayer position is looked at full size against `religious-care.md`.
- Paths: `ribbon` across the whole plain, `prints` walking along it. Seen from high enough, or the marks flatten to lines.
- A falling thing needs about one second of sky to fall through. Haze over a hill reads as a volcano. Dark bars on a lit door read as a prison.
- Seconds with no glow: `sky(…, { disc: null, power: 0.5 })` with `night`, `calm` or `tide`, `bloom: 0`, hills and far birds only.
- Depth is tint: near is black, far takes the fog colour. Near objects: `lens` 0.0015 to 0.003; `look(palette)` has it set.

## paper

Finished films with their sheets: `examples/paper/taqwa.js`, `utrujja.js`. Open both pictures before the shot list.

Kit `paper.js` (sheets, stage, light) and `p-paper.js` (the man, torn edges, things).

- Everything is a `sheet`. Stage: `back`, `hill`, `disc`, `arch` (the front of the box), `mosque`, `house`, `palm`, `nightSky`, `yard`, `paperHouse`, `cloud`. Anything else: `sheet(g, [[x, y], …], colour)`, with `holes`; `lay` puts one on the ground, `popup` stands one up, `pop` lets one arrive with a small overshoot.
- Palettes `PAL.night`, `PAL.sand`, `PAL.garden`, from back to front, lighter behind. The accent is used once.
- Sheets stand 0.4 to 0.9 m apart in z and the light comes from the front side, so each throws a shadow on the next. No shadow means it reads as a flat drawing.
- **People are `figure`, not `man`:** seen from behind, two-part arms, hands with fingers. `pose({ hands: [[x, y], [x, y]], fist, flip, drop, lean, nod, crouch, walk })`, hands in metres in his own space. Down: y 0.77. Near the mouth or raised: `drop: 0.9`, or the elbow lifts like a wing. `flip` turns the hand over when the forearm points up. Hands at shoulder height read as hands on hips. Sickness is a slumped body, not a hand on the back.
- Torn paper is the style's strongest move: `tornSheet` for a rough edge with a white core, `tear` for a rip across a wall on a hard word, `patches` for mending.
- Feet and footprints are seen from above: `foot`, `print`. A flat foot from the side never reads.
- Things: `dish`, `bowl`, `plate`, `book`, `stand`, `lamp`, `scent`, `thorn`, `citron`, `date`, `colocynth`, `sapling`, `tornLeaf`, `windbreak`, `rain`, `gust`. Smell is a paper curl; no smell is a short curl that wilts.
- One sheet moves per stressed word: it pops, slides on its edge, tears away or turns. Paper never stretches or bends.
- The stage is about 3 m wide: keep everything within 1.4 m of the centre. Captions over light sand need a darker lower edge: put the front sheet there.

## mini

Finished films with their sheets: `examples/mini/turfa.js`, `sirat.js`. Open both pictures before the shot list.

Kit `mini.js` (base, clay, houses, man, light) and `p-mini.js` (rounded pieces and things).

- `base` (round wooden base with clay land), `house`, `tree`, `palm`, `lantern`, `man`; `mould(group)` turns any prop of the library into clay, `clay(colour)` is the material.
- **One built world for the whole film**, shared by every shot and seen from many sides: two houses and a lane, a ship cut open to its two decks, one straight road between walls. `cottage` opens its roof, back and sides so the camera can go in.
- What sells it: the edge of the base in one shot of the film, a huge lens (`lens` 0.16 far, 0.05 near, 0.012 to 0.02 indoors), a camera looking down at 20 to 35 degrees, soft corners (`soften`, `wobble`, `slab`), uneven tubes (`coil`).
- `LOOK` is a warm day, `NIGHT` a moonlit one where the clay lantern is the only warm thing.
- Men about 1.15 m tall in a town of 1.3 m houses: toy proportions. They face away from the lens: compare `rotation.y` with the camera in every shot, windows included, or a blank head looks at us.
- Small things happen by hand: a house is lifted away, a lantern is set down, a wall rises brick by brick (`bricks`), a cloth drops (`drape`), a rope tightens (`rope`), cups and pots on a `tray`, `fallenLeaves`, `stones` that lay a path.
- `donkey`: loaded, no eyes, no mouth, with a balk, walk, ears. The pattern for other animals.
- Gestures that read: a hand cupped at the ear, a pointing arm, raised palms, one man's hand round another's wrist seen from behind both. A hand on the chest does not.
- Point lights shine through clay walls: switch off the lamps of the other room. Close a long side view with a clay wall, or black shows above the table.

## ink

Finished films with their sheets: `examples/ink/fiqh.js` (a scene), `bauda.js` (plates). Open both pictures before the shot list.

Kit `ink.js` (pen pass, man, land, gold) and `p-mixed.js` (functions marked `ink:`).

- Any scene, drawn by a pen pass. Give it clean shapes: `plainly(group, tone)` strips scans to one tone. Light tone = outline only; `#a8a8a4` = hatched; soil and deep shade `#2c2c2a` to `#5c5c58`. `gold()` is the only colour, on one thing.
- White sky, hard side light, `lens` 0. Cast shadows become hatching and hold things on the ground: keep `sun.area` small and sharp.
- Two ways to draw. **A scene** in depth: `inkHouse`, `inkDoor`, `bricks`, `lineBook`, `inkBook`, `reedPen`, `inkCloud`, `inkRain`, `inkTufts`, `cutEarth` with `inkRoots`. **A plate**, flat, like a page of natural history: `stroke` and `strokes` draw it line by line with no lights, `inkWing`, `inkGnat`, `inkWorld`, `inkBalance`. The plate suits small creatures, tools, comparisons and lines with nobody on screen.
- The drawing grows with his words: `drawnBy` lets the pen build any object upwards, `strokes` one line after another.
- Hands `#8e8e88`, sleeves `#62625c`: a white hand on a white page disappears.
- Large empty walls and bare ground look unfinished: beams, bricks, a door, tufts.

## sand

Finished films with their sheets: `examples/sand/hamm.js`, `shabab.js`. Open both pictures before the shot list.

A shadow scene poured in grains. Kit `sand.js` (the pieces of `shadow.js` come from it) and `p-mixed.js` (functions marked `sand:`).

- Each shot blows itself into place in about 0.4 s: start the shot that much before its word, and the picture stands when the word falls. The first shot starts at `from`, not at -9, so the film opens with the sand moving.
- **Flat shapes work best:** `cutShape`, `dot`, `bar`, `lines`. Ready pictures: `heap` (rises, is bitten away), `heartWell` (fills course by course), `sandTree`, `hourglass`, `balance`, `coinTower`, `footprint`, `feast`, `suitcase`, `car`, `sandHouse`, `sandChest`, `sandWell`, `sickBed`. Moves: `grainFlow`, `gust`.
- One picture that changes carries a whole film: a man's outline rewritten from youth to old age, a scale whose pans turn into their opposites, a well that fills.
- `stage` gives light, ground and the strip before the camera. Camera 8 to 10 m back, height 0.35 to 0.45, looking at 0.7 to 1.1; it is locked or moves by centimetres, because grains are fixed to the glass.
- Black stands out only against light: nothing important below the horizon. A frame with a rope needs its full object (a well has its wall), or it reads as a gallows.
- 4 to 13 pictures a film, each bold enough to be drawn by a hand. Bright things become bare glass: `spark`.
- `gust` keeps its grains above the ground (`floor` 0.01). On bare glass, with no ground, give `floor: -9`, or the grains below zero pile into one dark line.
- The end card stands on empty sky: a black object behind the scholar's name hides it. Move the text with `.end{box-sizing:border-box;padding-bottom:1180px}` added to `css`.
- Sound: one soft sand or wind sweep at each change, -30 dB or lower.

## A new style

Worth adding when the user asks for one, or brings a reference: study its light, material, depth, motion and colour, never its shots or characters. Write `engine/x/<name>.js` with `FILM` (flags, `css`), its looks and kit, and `films/_start-<name>.js` telling the same three beats as the others (he walks, the object, the release), so that styles can be compared. Engine hooks: `engine.md`, "Style hooks". Then a row in the table above, a section here, and a new `examples/styles.jpg`.
