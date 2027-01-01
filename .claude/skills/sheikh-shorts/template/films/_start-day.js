import * as R from '../engine/real.js';
import * as D from '../engine/x/deep.js';
import { FILM, DAWN, SUNSET, man, land, flat, air, glide } from '../engine/x/day.js';
import { tree } from '../engine/x/a4.js';
import { mix, ramp } from '../engine/base.js';

// daylight cinema. First line here: what the camera could really record that proves his words
export default {
  real: true, ...FILM, source: '<id>', voice: [0, 11.2], to: 14, hookTo: 3, endAt: 11.4,
  hook: 'سؤال قصير…<br><em>والكلمة المهمة؟</em>', end: '<b>«عبارة من كلامه»</b><p>المصدر</p><p>اسم الشيخ</p>',
  sfx: [[-0.6, 'wind', -35, 14], [4, 'birds', -35, 4]],
  caps: ['كلمة@0 كلمة@.6 كلمة@1.2', 'كلمة@4 كلمة@4.8', 'كلمة@8 كلمة@9'],
  shots: [
    { at: -9, ...DAWN,
      async build(g) { await land(g); const m = await man(g), a = air(g); return { frame(t) { a(t); const z = 1.2 - 0.9 * (t + 0.6); m.root.position.set(0, flat(0, z) + 0.01, z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.85, pace: 1.45, wind: 0.5 }); } }; },
      cam: (t) => glide(t, -0.6, 4.6, [-0.9, 1.0, 5.2, 0, 1.25, 0, 36], [0.3, 1.5, 5.6, 0, 1.3, -4, 36]) },
    { at: 4, ...DAWN, lens: 0.006, sun: { ...DAWN.sun, az: -112, area: 1.2, at: [0, 0.1, 0] },
      async build(g) { await land(g, flat, { stones: 20, shrubs: 8 }); await R.scatter(g, 'namaqualand_stones_01', R.spread(16, 8, [-0.7, 0.7], [-0.7, 0.3], { y: flat, s: [0.3, 1] }), { size: 0.09 }); const l = await D.lantern(g, { y: flat(0, 0), size: 0.42, power: 1.4, far: 2, halo: 0.4, view: 0.7 }), a = air(g); return { frame(t) { a(t); l(t, ramp(t, 4.1, 0.5)); } }; },
      cam: (t) => glide(t, 4, 4, [0.5, 0.34, 1.5, 0, 0.13, 0, 28], [0.1, 0.3, 1.3, 0, 0.13, 0, 28]) },
    { at: 8, ...SUNSET,
      async build(g) { await land(g); await tree(g, { x: 0.2, y: flat(0.2, -5.5) - 0.05, z: -5.5, h: 4.6, r: 0.17, seed: 3, leaves: 1.3 }); const m = await man(g), a = air(g); return { frame(t) { a(t); const z = 0.8 - 0.95 * (t - 8); m.root.position.set(-0.25, flat(-0.25, z) + 0.01, z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.85, pace: 1.5, wind: 0.3 }); } }; },
      cam: (t) => glide(t, 8, 5.5, [-0.8, 0.9, 5.2, 0, 1.3, -1, 36], [0.5, 1.9, 7.2, 0.1, 1.6, -5, 36]) },
  ],
};
