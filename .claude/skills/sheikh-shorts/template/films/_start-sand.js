import * as R from '../engine/real.js';
import { FILM, LOOK, sky, land, man, shade, spark, glide } from '../engine/x/sand.js';
import { stage, gust } from '../engine/x/p-mixed.js';
import { tree } from '../engine/x/a4.js';
import { mix, ramp } from '../engine/base.js';

// sand on a lit table. First line here: the one picture each phrase leaves on the glass. The camera hardly moves
export default {
  real: true, ...FILM, source: '<id>', voice: [0, 11.2], to: 14, hookTo: 3, endAt: 11.4,
  hook: 'سؤال قصير…<br><em>والكلمة المهمة؟</em>', end: '<b>«عبارة من كلامه»</b><p>المصدر</p><p>اسم الشيخ</p>',
  sfx: [[-0.6, 'wind', -35, 14]],
  caps: ['كلمة@0 كلمة@.6 كلمة@1.2', 'كلمة@4 كلمة@4.8', 'كلمة@8 كلمة@9'],
  shots: [
    { at: -0.6, ...LOOK,
      async build(g) { stage(g, [0, 9, 8]); const h = () => 0.02, m = await man(g, { staff: true }), w = gust(g, { y: 1.5, z: -0.6 }); return { frame(t) { w(t, -2.5 + 1.6 * (t - 1), ramp(t, 1, 0.4) * (1 - ramp(t, 3.3, 0.4))); const x = -0.9 + 0.35 * (t + 0.6); m.root.position.set(x, h(x, 0), 0); m.root.rotation.y = Math.PI / 2; m.pose(t, { walk: 0.7, pace: 1.1, wind: 0.6, lean: 0.06 }); } }; },
      cam: () => [0, 0.4, 8.4, 0, 0.95, 0, 32] },
    { at: 4, ...LOOK,
      async build(g) { sky(g, 'ash', { disc: [0, 6, 14] }); const o = new R.THREE.Group(); g.add(o); land(g); await R.put(o, 'wooden_lantern_01', { size: 0.5, y: 0.02 }); shade(o); const s = spark(g, 0, 0.23, 0, { size: 0.16, power: 2.4, color: '#ffffff' }); return { frame(t) { s(t, ramp(t, 4.9, 0.4)); } }; },
      cam: (t) => glide(t, 4, 4, [0.3, 0.16, 1.9, 0, 0.12, 0, 32], [0.3, 0.16, 1.8, 0, 0.12, 0, 32]) },
    { at: 8, ...LOOK,
      async build(g) { sky(g, 'ash', { disc: [1, 8, 9] }); const h = land(g), q = new R.THREE.Group(); g.add(q); await tree(q, { x: 1.0, y: h(1, -1.6) - 0.05, z: -1.6, h: 4.4, r: 0.17, seed: 3, leaves: 1.2 }); shade(q); const m = await man(g, { staff: true }); return { frame(t) { const x = -1.6 + 0.4 * (t - 8); m.root.position.set(x, h(x, -1), -1); m.root.rotation.y = Math.PI / 2; m.pose(t, { walk: 0.6, pace: 1.2, wind: 0.4 }); } }; },
      cam: () => [0, 0.45, 8.4, 0, 1.5, 0, 36] },
  ],
};
