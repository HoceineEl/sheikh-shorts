# Turning words into pictures

Target: a viewer thinks "this looks like cinema" and understands the words with the sound off.

## From sentence to shot

1. Underline the noun or verb he leans on. That is the shot.
2. Ask what a camera could really record that proves it. Physical events beat symbols.
3. Put the event on the second its word is spoken; cut on the word that brings the next image.
4. One idea a shot, 2.5 to 7 s, with a slow camera and something moving.

What worked:

| Words | Picture |
|---|---|
| «منغّصًا بكدر» | Mud dropped into a glass of clear water |
| Cut off from the oxygen of the Quran | A jar lowered over a candle |
| «الشباب يذهب» | A young man striding, then an old man bent on a staff in the same frame |
| «والغنى لا يستقر» | Coins running through fingers |
| The whole body aches | A thorn in a finger, one drop sending rings across a pool |
| Living and dead | The same man under a green tree, then a bare one; a fish on sand, then in water |
| This world against the next | One drop on a fingertip, the sea behind it |
| What a needle takes from the sea | The needle lifted out, wet |
| «جناح بعوضة» | The wing itself, filling the frame |
| The miser's coat of mail | Real metal rings jamming on a hand |
| The strong one holds his anger | A fist that opens |
| Time runs | A pocket watch being buried by sand |
| «كالبنيان» | A stone passed hand to hand, corner stones locking |
| Provision is written | Grain, rain, a full bowl and an empty one from the same camera |

Avoid floating icons, arrows, glowing hearts and text inside the scene.

**Parables:** give the whole situation in one picture first (the ship cut open to show both decks, the perfume stall beside the forge), then close-ups for each phrase.

**Stories:** build one set with one timeline and shoot it from many angles (`share` in `a8.js`). Continuity comes free, and so does memory.

**Comparisons:** same camera, one thing changed.

**Rhythm:** vary wide, mid, close-up, top view, over the shoulder, low angle. No two back views in a row, no two neighbours that look alike. The last picture is wide and calm: the end card dims it.

## Telling it without faces

Plan it that way from the first line of the shot list.

- From behind against a low sun, from the side, from straight above (best for groups), far off, or cropped chest to lap.
- A ghutra, hood or turban with a neck cloth hides the bare neck that makes a figure look like a mannequin. A cap shows a gap when he leans.
- Emotion lives in posture and hands: raised palms from behind, a slipping grip, a bowed back.
- A blank head never fills the frame or stares into the lens.

## Portrait framing in numbers

- Half the visible width at distance d is `d × tan(fov/2) × 0.56`. At fov 30 the whole width is about 0.3 × d; at fov 35, 0.36 × d.
- Keep props within 0.15 × d of the centre line, and hands at 1 to 1.3 m.
- The action lives between y 520 and 1300 of 1920. The hook sits at 200 to 500, captions at 1335 to 1600.
- People: fov 34 to 36. Close-ups 20 to 28.
- Work out where the key point lands from the camera numbers **before** a sheet. Most failed stills were framing: subject under the caption, a shoulder in the way, a chest wider than the frame.

## What makes it look real

- **Light does most of it.** Low sun from the side or behind, long shadows. When a house front must be lit, keep the sun on the camera's side of it.
- **Three depths:** soft foreground, sharp subject, soft background.
- **Ground is never bare:** stones, dry grass, shrubs, tracks near the camera; dust or haze in nearly every shot; fog under 0.008 for clear air.
- **Surfaces over shapes:** worn plaster, short fur, real rings, wind-moved grass blades, visible rain streaks, a living flame.
- **Contrast:** dark things vanish against brown walls. Indoors, aim the sun through the window at the subject and add a warm bounce. Outdoors `skyPower` 0.6 to 0.7, or the sky turns white.
- Nothing perfectly straight, new or evenly spaced. Real sizes only.
- Muted natural cloth: cream, sand, brown, olive, indigo, charcoal; white as `#e8e2d4`. Tan robes in lamp light read as bare skin.

## Hands

- The camera sits opposite the arm, or the arm enters from the side; otherwise the sleeve fills the frame.
- Every close-up hand gets a sleeve. Never guess angles: `orient(hand, fingers, palm)` and `pinch()` in `a10.js`, `aim` in `a3.js` to `a6.js`.
- `R.person` hand targets are the wrist: stop 8 to 10 cm short of the object.
- A hand on someone's chest or back: a separate `sleeveHand` (`a3.js`) about 4 cm in front of the cloth.
- Look for fingers through bowls and a thumb that floats off its object.
