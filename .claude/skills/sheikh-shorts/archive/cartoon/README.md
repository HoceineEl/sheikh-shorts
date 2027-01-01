# The old cartoon engine

For changing the four older films only (`zuhd`, `mustamli`, `taqwa`, `zawal`). New films use `real: true` and `engine.md`. Its figures have drawn faces, which this skill no longer uses: a remake goes to the realistic engine.

## File

```js
import { THREE, V, ball, cyl, slab, mat, mesh, mix, inOut, out, ramp, rng } from '../engine/base.js';
import * as K from '../engine/kit.js';
export default {
  source: '<youtube id>', voice: [12.3, 61.0], af: 'highpass=f=70',        // seconds in the source; add afftdn=nr=8 for hiss
  from: 11.7, to: 64, hookTo: 4, endAt: 61.4,                              // film start, film end, hook leaves, end card arrives
  hook: 'سطر<br><em>الكلمة المهمة</em>', end: '<b>«من كلامه»</b><p>الشيخ ...</p>',
  caps: ['كلمة@12.4 كلمة@12.9', ...],                                       // 2 to 5 words a line, start times from tools/get.sh
  sfx: [[14.5, 'pop', -24]], coins: [],                                    // names are in sfx/, levels -20 to -28 dB
  shots: [{ at: 0, bg, fog, light, focus, dof, motes,
    build(g) { /* make objects once */ return { frame(t, l, p) { /* move them */ } }; },
    cam: (t, l, p) => [x, y, z, lookX, lookY, lookZ, fov] }],
};
```

All times are seconds in the source clip, so an event at 34.2 happens when he says the word at 34.2. `t` is that time, `l` seconds since the shot began, `p` 0 to 1 through the shot.

## Kit

- `K.figure(g, { robe, stripe, skin, hat, hatColor, beard, sit, bare, low })`: hats are taqiyah, turban, bigturban, fez, hood. `low: true` for crowds. Move with `pose(t, { L, R, turn, nod, tilt, lean, walk, palm, ph })`; hands are `[x, y, z]`, about y 0.7 at rest, 1.1 open palms, 1.9 at the ear.
- `K.key(t, [[time, value], [time, value, seconds]])` eases numbers or arrays. `K.pop(t, at)` makes things appear.
- Sets: `K.medina`, `K.mosque`, `K.floor`, `K.archWall`, `K.throne`. Things: `heart`, `coins`, `heap`, `chest`, `lantern`, `plant`, `hand`, `cloud`, `rings`, `panel`, `halo`, `pen`.
- `cloth(color)` for fabric, `mat(color, 0.9)` for plaster, stone and wood (textured automatically), roughness under 0.5 for smooth surfaces.

## Camera and frame

- Visible width is about 0.30 x camera distance at fov 30. One person: 7 to 9. Two: 11 to 12. Crowd: 12 or more.
- Captions fill 70% to 83% of the height. Keep faces and the point of the shot above that, so look at a point lower than the subject. The hook needs the top 15% to 30% clear.
- Blur focuses on the look target. Set `focus: (t) => distance` when the subject is elsewhere, `dof: 0.4` for wide sets.
- Move the camera slowly in every shot, and change angle or size at every cut.
- Numbers for `bg` and textures from `K.sky(top, middle, bottom)` both work.

## Mistakes already made

| What happened | What to do |
|---|---|
| Bread looked like rocks | Model the recognisable parts: crust, crumb, cut face |
| Barefoot shot showed the robe | Frame the thing the word names |
| Hook sat on the turban | Pull back or look higher during the hook |
| Bubbles and name panel cut off at the edges | Check width: 0.30 x distance |
| A render died at 85% on a negative curve position | Wrap with `((u % 1) + 1) % 1`; sheets must sample the start of each shot |
| Word starts were early after a pause | `tools/transcribe.py` now moves them to the end of the silence |
| Glows turned green on yellow walls | Normal blending with a pale colour |
