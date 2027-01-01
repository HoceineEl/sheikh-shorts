# Mistakes already made

Read once before writing a film, and again at the sheet. Each row was seen in a film or sent back by the user.

## Hands and feet: the first thing the user notices

| Seen | Do |
|---|---|
| Hands swapped, thumbs crossing in the middle | Camera behind him looking -Z: his right hand is at +x, his left at -x. Facing him it is the other way round |
| Thumb stands up while the fist closes | With `crisp` the thumb folds over the fingers by itself: pass 0.9 or so as the first curl number |
| Hand grips a rope at a slant, fingers cut it | Fingers at right angles to the rope: direction `[-0.94, 0.33, 0.04]` for a vertical one |
| Two cupped hands overlap | Wrists 11 cm apart, directions parallel, curl about 0.18, little fingers just touching |
| Fingers poke through a phone, or the thumb is a lump | Copy the grip from the second shot of `bahr.js`: hand 4.3 cm behind the glass, curls `[0.5, 0, 0, 0.02, 0.03]`, only the thumb comes over the front |
| Coins or beads cut through the fingers | Rest them on the palm (z about 0.03 above it), curl the fingers up around them, look from the front |
| A thing meant to touch a hand stops short or goes in (thorn, leaf, key) | Look at the contact at full size, at two moments |
| Nails look painted on a hand in shadow | Tint from the skin colour. Already in `crisp.js` |
| The sleeve fills the frame | Camera opposite the arm, or the arm enters from the side |
| The wrist is seen cut | Every close-up hand gets a sleeve (`arm`, `sleeveHand`) |
| Sleeve opening gapes with a sharp corner | `pose(t, { cuff: 0.3 })`, or the arm hanging down |
| Hand angles guessed, wrong every time | `orient(hand, fingers, palm)` and `pinch()` in `a10.js`, `aim` in `a3.js` to `a6.js` |
| Hand inside the object he holds | `R.person` targets are the wrist: stop 8 to 10 cm short |
| Hand on a chest or back sinks in | A separate `sleeveHand` (`a3.js`) about 4 cm in front of the cloth |
| Bare feet look like stumps | Camera in front and 20 to 28 cm up, feet nearly parallel (`m.feet[i].rotation.y` about 0.02). A low side view hides the ankle |

## Him

| Seen | Do |
|---|---|
| The blank head fills the frame or comes at the lens | From behind, from above, or cut at the collar. He walks away from the camera |
| He faces us at the bottom of a pit | Turn him away: the head is the lightest thing there |
| A bare neck makes him a mannequin | Neck cloth, hood or ghutra. A cap shows a gap when he leans |
| His hands leave a portrait frame | Arms out need 1.5 m of width: numbers in `filmmaking.md` |
| He looks milky and see-through | A beam or haze passes in front of him. End beams behind him |
| Odd patch on the robe | Check the next frame first: it may be a leaf or coin passing |
| A tan robe in lamp light reads as bare skin | The robe of `man`, or a colder grey |

## Light

| Seen | Do |
|---|---|
| A lantern in the hand burns the sleeve white | `carried` splits the power: a weak lamp at the glass, a second one lower |
| Orange or grey haze over a whole shot | The camera stands inside a beam. End the beam in front of the lens |
| Far glow shows squares or steps | `pool` or `dusk`, not a stretched `R.bills` disc |
| A halo is cut by a straight edge | `depthTest = false` on the halo material |
| Gold, rings and coins turn pale green | The cold key hits them: `sun.power` 1.5 to 2.5 and a warm lamp on them |
| Lamps or doors that open on a word stay dark for a second | Start them 0.5 to 1 s before the word |
| A far ridge comes out as a bright wall | Dark `MeshBasicMaterial` on it: `far` in `waraq.js` |

## Things and ground

| Seen | Do |
|---|---|
| Earth turns red or mossy green | `gravelly_sand` or `brown_mud_03` with a grey `color`. Check every overhead shot |
| Broken pieces look like boxes | Tear the edges (`torn` in `night.js`) |
| A tall space from below is only ceiling | Camera at mid height, looking across it |
| Cloth has sharp corners | Too few points: `fine: 3` |
| Leftover object at the origin | `InstancedMesh` count larger than the matrices you set |
| Pieces lie there before the jar breaks | Hide them until the event; sheet the moment just before it |
| Hand-made shape is black and flat | Its faces point inward: flip them |
| A new model is modern, huge, carved or empty | One plain test sheet of each new prop before building shots |
| Foreign titles on book spines | `book_encyclopedia_set_01` carries Latin text: build plain spines |
| Stone blocks float in the mosque hall | `hall` in `a6.js` needs a `len` that is a multiple of 4 |
| Marks on stars slide off them | The stars are at infinity: move the marks with the camera |
| Burnt cloth still looks alight | Heat back to exactly 0 once the words move on |
| A model folder holds no `.gltf` | side_table_01, Chandelier_02, Lantern_01, Ottoman_01, antique_estoc, bananas, ceramic_pot, croissant, medical_box, modular_electricity_poles, plastic_monobloc_chair_01 |

## Meaning

| Seen | Do |
|---|---|
| A lone bright figure in a doorway | Remove it: it can be read as an angel or a devil. Light and an open door are enough. More in `religious-care.md` |
| A phrase has no picture of its own | The user asks for this every time: one event for each phrase |
| A word he says is missing from the caption | Read captions against the transcript word by word before the render |

## Time and render

| Seen | Do |
|---|---|
| Mix fails, or the sound starts late | `from` earlier than the first word: -0.6 is safe |
| A shot is a blank page, no error | Its `cam` array has 8 numbers: it is x, y, z, look x, y, z, fov, and a roll only if you mean it |
| Black screen, the sheet stops at once | An error in `frame` at the very first moment, where `t` is just under the first time: clamp list indexes at 0 |
| A render dies late on a curve position | Wrap with `((u % 1) + 1) % 1` |
| A shot was edited after its last still | It is unchecked. Sheet it again |
| The render says `done` and never ends | The browser did not close. Current `render.mjs` stops waiting after 8 s; kill an older one and run it again |
| QA says `freeze_start` at the end card | The last camera settled early: keep a slow drift until `to` |
| Three jobs at once slow all of them two to three times | Two renders at most, no sheet beside them |
