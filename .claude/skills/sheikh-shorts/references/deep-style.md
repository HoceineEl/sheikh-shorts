# The deep style

The default look. Sections 1 to 3 (the world, the constants, the arc) hold for every style; 4 to 7 are deep only. The other styles: `styles.md`. It was learned by studying Rachid Jadir's «الغمرة»: take the method, never his shots, footage or designs.

## 1. The world

Find the one word he leans on and take it **literally as a place**. The whole film happens there. A list of separate illustrations, one per sentence, is the old way and looks cheap next to this.

| Word | World | Gold is | Film |
|---|---|---|---|
| قيام الليل | The night is a sea he sinks through asleep | the rescue | `layl` |
| ضيق الصدر | Two stone walls creep in on him | remembrance: each one pushes the walls back | `sadr2` |
| استدراج | A stair winds down a well; steps fall away behind him | the bait | `daraj` |
| العلم أربعة أرباع | A sea with four rings of light, each deeper and wider | the lamp of the one who dives | `bahr` |
| كما تحط الشجرة ورقها | Sins are the black leaves of one old tree; each hurt shakes some off | a leaf letting go | `waraq` |
| كقطع الليل المظلم | The night breaks into slabs that fall on a plain | the lamp made ready | `fitan` |
| الدنيا كلها فندق | An endless corridor of numbered doors, a key handed back | the light of a room, lent to one guest, then the next | `funduq` |
| إذا خرج من بيته | One door with a gale behind it, a lit road once the words are said | the covering he is given | `khuruj` |
| ألبسته التاج | A crown above ground sown with iron jaws | the bait | `taj` |

Test a world before writing it:

- It can carry **every** phrase, including the dull ones. If half the lines need another set, choose another word.
- It changes: something rises, closes, falls, empties or lights up from first shot to last.
- It is a place a camera could stand in, with one law of its own (steps fall, leaves let go, doors repeat).
- It has pictures with nobody in them, for the forbidden seconds.

## 2. The three constants

1. **One man**, `man` from `look.js`, seen from behind, above or cropped.
2. **One object** that carries the meaning (rope, lantern, door, key, leaf), from first shot to last, seen once in macro.
3. **Gold has one job** in the film, written in the first comment of the film file. Everything else is cold teal and black. A second gold thing that means something else breaks the film.

## 3. The arc

- Open on the strongest wide picture; the hook sits on its dark top.
- Tighten: each shot takes something from him, or brings the thing closer.
- The turn falls on the second he says the answer, and light answers with it: lamps catch one after another, a wall opens, leaves let go.
- Close wide and calm, or with the light gone. The end card dims that picture.

## 4. Light

Start from a look in `engine/x/look.js` and change only what the scene needs:

| Look | For |
|---|---|
| `NIGHT` | Open land under a far glow |
| `CLOSED` | Wells, corridors, walls |
| `SEA` | Under water, with moving light |
| `MACRO` | One object near the lens on black |

- About 70% of the frame is black. One hard cold key from behind or above, one warm light that exists in the scene, `env` 0.1 to 0.2 and no other fill.
- The far glow (`dusk`) is what cuts a dark man out of a dark land. Every wide shot has it, or a beam, behind him.
- Depth in three layers: soft discs near the lens, him, mist far off (`air`).
- A man in a dark robe on a dark ground disappears: give him a rim from behind or a lamp in his hand.
- Judge brightness on the sheet at phone size. Night that reads as an empty black frame is a fault, as is a teal fog with no black in it.

## 5. Camera

- Long takes, 2.5 to 8 s, one slow move each: `glide` from macro to wide, or from low to high. Cut when the word brings the next picture.
- 14 to 22 shots a minute. Neighbours differ in size and height: wide, macro, above, behind.
- The fastest thing in a shot is the event, never the camera.
- `lens` 0.009 wide, 0.004 to 0.006 near. `hand` 0.5; 1 in a storm; 0.25 in macro.

## 6. Detail

The user looks at close-ups first: threads, creases, nails, rust, grain.

- `...FILM` turns on creased cloth, real hands and feet, sharpness and 12 exposures a frame. Slow macro films take `spp: 14`.
- One or two macro shots a film, of the object doing what the words say.
- Cloth near the lens: `cloth` with `fine: 3`, `woven` for patterns. Stone: `rock` with `block`, so edges are chipped.
- Everything near the lens moves a little: flame, dust, hem, leaf.

## 7. Props made for this style

| File in `engine/x/` | Holds |
|---|---|
| `look.js` | Film flags, looks, `man`, `holdLamp`, `plain`, `dusk`, `air`, `specks`, `gale` (wind you can see, with a calm gap), `glide`, `field`, `near` |
| `deep.js` | `water`, `rays`, `ceiling` (surface from below), `snow`, `bubbles`, `plunge`, `cloth`, `cord` (`hairs` for loose fibres), `lantern`, `wheel` (ring of lanterns), `pool` (smooth far glow), `stoneChunk` |
| `stone.js` | `rock`, `block`, `press` (a wall whose blocks move one by one), `grit`, `tower` (round stair with doors that open and steps that fall), `onStair`, `coinFall` |
| `crisp.js` | `woven` blanket, `crumple`, `swim(person, legs)`: call `set(t)` before `pose`, `feet()` after |
| `fall.js` | `leaves` (each with its own second of release; `frame(t, rel, { wind, shake, glow, fade })`), `oldTree`, `clad` (leaves on a man's back) |
| `night.js` | `slabs` (pieces of night that fall), `carried` (a lantern hanging from his hand), `shaftWall` (inside of a pit) |
| `hotel.js` | `corridor`, `atrium`, `rooms` (`back: false` to see through an open door), `plate`, `roomKey` |
| `snare.js` | `crown`, `traps` (iron jaws) |
| `salah.js`, `heart.js`, `insert.js` | `jamaah` (a correct row of prayer), a real beating `heart`, `insert` (put shots into a finished list) |

A swimming man with a lamp: `diver` in `examples/deep/bahr.js`. A sleeper and a climber: `layl.js`. A small home at night: `home` in `taj.js`. A tree and its ground built once and carried from shot to shot: `grove` in `waraq.js`.
