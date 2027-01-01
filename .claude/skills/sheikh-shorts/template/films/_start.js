import * as R from '../engine/real.js';
import * as D from '../engine/x/deep.js';
import { FILM, NIGHT, MACRO, SUN, man, holdLamp, plain, flat, dusk, air, specks, glide, near } from '../engine/x/look.js';
import { carried } from '../engine/x/night.js';
import { rock, block } from '../engine/x/stone.js';
import { mix, ramp } from '../engine/base.js';

// copy to films/<id>.js. First line here: the one word taken as a place, and the one job gold has in this film
export default {
  real: true, ...FILM, source: '<id>', voice: [0, 11.2], to: 14, hookTo: 3, endAt: 11.4,
  hook: 'سؤال قصير…<br><em>والكلمة المهمة؟</em>', end: '<b>«عبارة من كلامه»</b><p>المصدر</p><p>اسم الشيخ</p>',
  sfx: [[-0.6, 'wind', -36, 14], [4.1, 'fire', -32, 1.6]],
  caps: ['كلمة@0 كلمة@.6 كلمة@1.2', 'كلمة@4 كلمة@4.8', 'كلمة@8 كلمة@9'],
  shots: [
    // wide: the world and the man in it, small
    { at: -9, ...NIGHT,
      async build(g) { await plain(g); dusk(g, 0.4); const m = await man(g), c = await carried(g, m, { power: 4, far: 5, halo: 0.8, shadow: true }), a = air(g); return { frame(t) { a(t); const z = 1.2 - 0.9 * (t + 0.6); m.root.position.set(0, flat(0, z) + 0.01, z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.85, pace: 1.45, wind: 0.4, ...holdLamp }); c(t); } }; },
      cam: (t) => glide(t, -0.6, 4.6, [-0.7, 0.9, 4.6, 0, 1.2, 0, 46], [0.2, 2.2, 5.4, 0, 1.4, -4, 48]) },
    // macro: the object that carries the meaning
    { at: 4, ...MACRO,
      async build(g) { const st = await rock('#9a958a', 'medieval_wall_01', 0.6); R.add(g, block(2.6, 0.4, 1, 3, 0.03, [30, 6, 14]), st, 0, -0.2, 0); const l = await D.lantern(g, { size: 0.42, power: 2, far: 3, halo: 0.5, shadow: true }), d = specks(g); dusk(g, 0.3, { at: [0, 1, -12], size: 16 }); return { frame(t) { d(t); l(t, ramp(t, 4.1, 0.5)); } }; },
      cam: (t) => glide(t, 4, 4, [0.4, 0.3, 1.15, 0, 0.13, 0, 38], [0.05, 0.26, 1.0, 0, 0.13, 0, 38]) },
    // release: the same world answers him
    { at: 8, ...NIGHT, bloom: 0.18, sun: { ...SUN, area: 12, at: [0, 1, -4] },
      async build(g) { await plain(g); dusk(g, 0.35); const L = []; for (let i = 0; i < 20; i++) { const x = (i % 2 ? 1 : -1) * 1.15, z = 1.4 - Math.floor(i / 2) * 2.4; L.push(await D.lantern(g, { x, y: flat(x, z), z, size: 0.44, power: 4, far: 5, light: i < 7, halo: 0.8 })); } const m = await man(g), a = air(g); return { frame(t) { a(t); const z = 1.6 - 0.95 * (t - 8); L.forEach((l, i) => l(t, near(t - 8.2 - Math.floor(i / 2) * 0.16))); m.root.position.set(0, flat(0, z) + 0.01, z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.85, pace: 1.5, wind: 0.25 }); } }; },
      cam: (t) => glide(t, 8, 5.5, [-0.7, 0.9, 4.3, 0, 1.1, -1, 48], [0.1, 3.3, 6.2, 0, 1.9, -8, 48]) },
  ],
};
