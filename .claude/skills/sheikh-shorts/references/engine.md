# Engine manual

A film is one file, `films/<id>.js`, drawn by `engine/real.js` and `engine/real-main.js` (`real: true`): scanned materials, real-size people, a camera that averages several exposures a frame for true blur. Three.js 0.188, 30 fps, 1080x1920.

Extra props a film needs go in its own file or in a new `engine/x/<name>.js`. The files `a1.js` to `a10.js` are shared by finished films: add to them, keep what exists working.

## Film file

Copy the starter of the style. It renders as it stands, so a first sheet also proves the set-up.

```js
import * as R from '../engine/real.js';
import { FILM, NIGHT, MACRO, man, plain, dusk, air, glide } from '../engine/x/look.js';
export default {
  real: true, ...FILM, source: '<yt id>', voice: [0, 31.2], to: 34.5, hookTo: 3.2, endAt: 31.4,
  hook: 'سطر أول<br><em>سطر ثانٍ؟</em>', end: '<b>«عبارة»</b><p>المصدر</p><p>الشيخ عبد الرزاق البدر</p>',
  sfx: [[-0.6, 'wind', -36, 12], [13.6, 'doorcreak', -27]],
  caps: ['ومما@0 يروى@.46', '…'],
  shots: [ { at: -9, ...NIGHT, async build(g) { …; return { frame(t, l, p) {} }; }, cam: (t, l, p) => [x, y, z, lookX, lookY, lookZ, fov, roll] }, … ],
};
```

- `FILM` holds `fine`, `crisp`, `sharp`, `grain`, `spp`, `af`, `from: -0.6` and the caption style; anything written after it wins. Long hook or card: `css: css(hookSize, endSize)`. Keep `real: true` written out: the builder looks for it.
- `to` about 3 s after `endAt`; `endAt` just after the last word. First shot `at` is far negative. All times are source seconds. In `frame`/`cam`: `t` = source time, `l` = seconds since the shot began, `p` = 0..1 through the shot.
- Everything must be a pure function of `t`: no state, no Math.random. Use `R.fbm`, sines, `hs(i, k)` from `look.js`.
- Every shot is loaded at once: keep a film under about 12 people. Scans are shared by themselves; share people with `cast()` (`a10.js`) and sets with `share()` (`a8.js`).
- Shot flag `caustic: 0..1`: moving light under water, 0 on land. `lookAt: (t) => ({ sun, … })` changes settings during a shot.

### Style hooks

Film flags a style sets in its `FILM`. Without them nothing changes.

- `step: 12`: `frame` is called with time held in steps of 1/12 s; the camera stays smooth.
- `glsl`: shader text that defines `vec3 look(vec3 c, vec2 u)`, run on the finished colour (0 to 1) before grain. It can read `a` (the picture), `d` with `near`, `far` (depth), `px` (one pixel), `t`, and `lt` (seconds since the shot began). Name its helpers so they do not clash with `h` and `agx`.
- `capOn`, `capOff`: caption colours for the spoken and the waiting word. On a light page use dark ones.

### Shot settings (the looks in `look.js` set most of them)
- `sky`: `kloofendal_43d_clear_puresky`, `kloofendal_48d_partly_cloudy_puresky`, `kloofendal_misty_morning_puresky`, `kloofendal_overcast_puresky`, `qwantani_dawn_puresky`, `qwantani_sunset_puresky`, `qwantani_dusk_2_puresky`, `qwantani_moonrise_puresky`, `qwantani_night_puresky`, `quarry_01_puresky`, `lythwood_room` (indoor light: also set `bg: '#0c0a08'`). `skyPower` (visible brightness; true night: night sky with `skyPower: 0.15`, `env: 0.12`), `env` light from the sky (0.8).
- `sun: { az, el, power: 3, color, area: 7, soft: 0.02, at: [x,y,z] }`: az/el in degrees; the sky turns so its sun matches `az`. Camera looking down -Z sees az -90 ahead (back light, beautiful: az -120 to -60), az 90 is behind camera (flat, avoid), 0/180 from the sides. `area` = half size in metres of the shadowed region around `at`; keep it small for crisp shadows.
- `fog: ['sky' or colour, 0.005 to 0.03]`, `fogPower` 0.7. `exp` exposure 1.3, `sat`, `con`, `bloom` 0.07, `vignette` 0.35, `tint`.
- `lens`: aperture in metres. 0.012 normal, 0.02 to 0.04 wide shots with blurred background, 0.004 for macro. `focus`: number or (t)=>metres; default is the look-at point.
- `hand: 0` locks the camera. fov: numbers in `filmmaking.md`.

### Toolkit `R` (metres, y up, people face +Z, 1.78 tall)
- `await R.ground(g, scan, heightFn, { rep, color })`; height functions `R.dunes(amp, flatRadius)`, `R.rough(amp, freq)`, or your own `(x,z)=>y`; call it again to stand things on the ground.
- Scans for `R.scan(name, repeatsPerMetre, { color })`: sand_01 aerial_sand coast_sand_01 red_sand gravelly_sand dirt_floor brown_mud_02 aerial_rocks_02 asphalt_02 plastered_wall_02 brick_wall_006 castle_wall_slates stone_wall rock_wall_08 rock_face_03 wood_table_worn dark_wood wooden_planks brown_leather rough_linen cotton_jersey denim_fabric waffle_pique_cotton. More: `python3 tools/fetch.py t:<name> m:<model>@1k h:<sky>@2k` (Poly Haven, CC0; names on polyhaven.com); add new ones to `tools/assets.sh` too.
- `await R.put(g, model, { x,y,z, ry, s | size })`, `await R.scatter(g, model, list, { size, sink })` for many, `R.spread(n, seed, [x0,x1], [z0,z1], { s, y: heightFn, keep })` makes the list. Models: namaqualand_boulder_02/04/05 namaqualand_boulders_01 namaqualand_stones_01 stone_01 rock_face_01 shrub_01..04 wild_rooibos_bush grass_medium_01 grass_bermuda_01 fern_02 quiver_tree_01 dead_tree_trunk dry_branches_medium_01 dead_quiver_branch_01 stone_fire_pit wooden_lantern_01 vintage_oil_lamp brass_candleholders brass_goblets brass_pot_01 brass_vase_01 jug_01 wooden_bowl_01 wooden_bucket_01 wicker_basket_01 wooden_barrels_01 WoodenTable_01 wooden_stool_01 treasure_chest vintage_suitcase vintage_pocket_watch vintage_grandfather_clock_01 book_encyclopedia_set_01 food_apple_01 food_pomegranate_01 large_castle_door large_iron_gate dutch_ship_medium covered_car. Some scans hold several pieces side by side (shrub_03, shrub_04, fern_02, grass_*, namaqualand_boulders_01, stones, books): `put` one with `pick: 0..n`, or use `scatter`. Hand-made props: `references/props.md`. Too heavy, never use: island_tree_01 jacaranda_tree tree_small_02 sand_rocks_small_01.
- `const m = await R.person(g, { who, head, robe, headColor, sash, beard, detail, seed })`: who young|man|lean|broad|old|dark; head hood|ghutra|turban|bare; `detail` 1 near, .35 mid, .1 far (matters for speed); `beard` and `face` options do nothing: heads are plain by rule. `m.root.position / rotation.y`, `m.pose(t, { walk: 0..1, pace, sit: 0..1, lean, nod, look, turn, wind, L:[x,y,z], R:[x,y,z], palmL, palmR, curlL, curlR })`. Hand targets are metres from the person's own feet, and they turn with `lean`: bowing in prayer is `lean: 1.53` with `L` and `R` near `[±0.12, 1.2, 0.45]`. `sit` is cross-legged; sitting on the heels is `kneel(m)` in `p-deep-b.js`, with `L` and `R` given, or the hands hang. Walking speed that matches the feet: about 1.05 m/s at walk 0.9. Take `man` from the style's own file: it sets cloth and head.
- With `crisp`, `curl([thumb, index, middle, ring, pinky], fan)`: 0 open, about 0.9 a fist with the thumb over it; `fan` below 0 closes the fingers side by side.
- `await R.hand(g, 'left'|'right', R.skin(color))`: real-size hand for close-ups: origin at the wrist, fingers +Y, palm +Z; `.curl(0..1 | [thumb,index,middle,ring,pinky], fan)`. Always give it a sleeve (`R.loft` + `R.fabric`) so the wrist is never seen cut.
- `R.wall(g, w, h, d, material, [{x,w,h,y,flat,round}], {x,y,z,ry})` with pointed-arch openings, `R.box`, `R.lathe`, `R.domeOn`, `R.minaret`, `R.loft`, `R.add(g, geometry, material, x,y,z)`.
- Living air, each returns or has a frame function you call from `frame(t)`: `R.dust(g, n, size, box, at)`, `R.haze(g, n, { at, area, size, alpha, color, drift })`, `f = R.fire(g, { x,y,z,s,light })` then `f.frame(t, power)`, `R.shaft(g, from, to, r0, r1)`, `R.rain(g)`, `R.birds(g, n, { at })`, `s = await R.sea(g)` then `s.uT.value = t` (from far off its default shine gives black and white stripes: `sea` in `p-deep-b.js` is calmer and can be laid flat with `uK`), `d = await R.dog(g, { color, height })` then `d.act('Walk'|'Run'|'Survey', t)` (animals only dark, far or back-lit), `R.lamp`, `R.glowMat`, `R.bills` for your own particles.
- From `../engine/base.js`: `THREE, V, clamp, ramp(t, start, duration), inOut, out, mix, rng`. From `../engine/kit.js`: `key(t, [[time, value, ease?], …])` for keyframes.

## Commands

| Command | Does |
|---|---|
| `tools/status.sh` | Every film and its next step |
| `tools/sheet.sh <id> t,t,t` or `auto` | Stills in `stills/<id>.jpg`. Times count from the film's start: caption time minus `from`, so about 0.6 s later |
| `tools/still.sh <id> t,t` | Full-size frames in `stills/full-<id>-<t>.jpg`: for every hand, foot and head close-up. Delete them after looking |
| `tools/make.sh <id> v1 [workers]` | Mix, render, join, check |
| `tools/patch.sh <id> a-b [c-d]` | Renders only those seconds (caption times) again and joins them into the newest version, as the next one. Cut on shot changes; then open `stills/joins-<id>.jpg` |
| `tools/remix.sh <id>` | New sound on the finished picture, next version |
| `node render.mjs meta <id>` | Refresh `out/<id>.json` (what mix and QA read) without rendering |
| `tools/queue.sh` | Renders every `out/ready/<id>` one by one until `out/ready/STOP` exists |

## Known traps of the toolkit

Everything else that went wrong: `mistakes.md`.

| Trap | Way round |
|---|---|
| Plant scans show dark solid cards | `await X.plants()` from `a4.js` before placing shrubs, grass or fern |
| Several seas in one film share the first one's waves | `ocean()` from `a7.js` |
| `rng(seed)` bunches particles for small seeds | `rng` from `a9.js` |
| `R.rain` hardly shows | `downpour` from `a9.js`, or `rain` from `a2.js` |
| `R.scan('brown_leather')` fails (no colour image) | `X.leather(color)` from `a4.js`, or `fabric_leather_01` |
| `plastered_wall_02` shows vertical panel lines | `mud()` from `a5.js`, `plaster()` from `a8.js` or `adobe()` from `a1.js` |
| `jug_01`, `vintage_oil_lamp`, `hatchet` look modern | `pitcher`, `clayLamp`, `axe` from `a4.js` |
| Doubled edges on far buildings, ghosted ropes | `lens` 0.007 to 0.01; 0.007 or less for near subjects |
| Ground turns into combed stripes far away | Fade bumps out 1 to 2 m from the centre (`level` in `a5.js`) |
| Stars break into dots | Wrap the shots in `steady()` from `a10.js` |

