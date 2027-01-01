import * as R from '../engine/real.js';
import { FILM, LOOK, sky, land, man, shade, glide, near } from '../engine/x/shadow.js';
import { lantern, carry, pair, ranges } from '../engine/x/p-shadow.js';
import { tree } from '../engine/x/a4.js';
import { mix, ramp } from '../engine/base.js';

// silhouette theatre. First line here: the shape that tells his words in one look, and what the small light is
export default {
  real: true, ...FILM, source: '<id>', voice: [0, 11.2], to: 14, hookTo: 3, endAt: 11.4,
  hook: 'سؤال قصير…<br><em>والكلمة المهمة؟</em>', end: '<b>«عبارة من كلامه»</b><p>المصدر</p><p>اسم الشيخ</p>',
  sfx: [[-0.6, 'wind', -35, 14]],
  caps: ['كلمة@0 كلمة@.6 كلمة@1.2', 'كلمة@4 كلمة@4.8', 'كلمة@8 كلمة@9'],
  shots: [
    { at: -9, ...LOOK('ember'),
      async build(g) { sky(g, 'ember', { disc: [0, 9, 8] }); ranges(g, [-40, 1.6, 1.6, 3, 0.08, '#6e2b22']); const h = land(g), m = await man(g, { staff: true }); return { frame(t) { const x = -1.3 + 0.5 * (t + 0.6); m.root.position.set(x, h(x, 0), 0); m.root.rotation.y = Math.PI / 2; m.pose(t, { walk: 0.9, pace: 1.3, wind: 0.5, lean: 0.07 }); } }; },
      cam: (t) => glide(t, -0.6, 4.6, [-0.5, 0.35, 7.4, -0.3, 1.0, 0, 34], [0.3, 0.4, 6.8, 0.2, 1.0, 0, 34]) },
    { at: 4, ...LOOK('dusk'), lens: 0.003,
      async build(g) { sky(g, 'dusk', { disc: null }); ranges(g, [-30, -1.2, 1, 5, 0.12, '#33285a']); const l = lantern(g, { s: 0.55 }), h = await pair(g); return { frame(t) { const k = ramp(t, 4.3, 1.2); l.position.set(0, 0.2 + 0.03 * k, 0); l.frame(t, ramp(t, 4.9, 0.4)); for (const i of [0, 1]) { const s = i ? 1 : -1; h.set(i, [s * (0.2 - 0.06 * k), -0.1 + 0.02 * k, 0.02], [-s * 0.28, 1, 0], [-s, 0.1, 0.35], 0.16, 0.45); } } }; },
      cam: (t) => glide(t, 4, 4, [0.04, 0.02, 1.7, 0, 0.04, 0, 30], [0, 0.02, 1.5, 0, 0.05, 0, 30]) },
    { at: 8, ...LOOK('jade'),
      async build(g) { sky(g, 'jade', { disc: [1, 8, 9] }); const h = land(g), q = new R.THREE.Group(); g.add(q); await tree(q, { x: 1.1, y: h(1.1, -1.6) - 0.05, z: -1.6, h: 4.4, r: 0.16, seed: 3, leaves: 1.2 }); shade(q); const m = await man(g), l = lantern(g, { s: 0.9 }); return { frame(t) { const x = -1.7 + 0.5 * (t - 8); m.root.position.set(x, h(x, -1), -1); m.root.rotation.y = Math.PI / 2; m.pose(t, { walk: 0.75 * (1 - ramp(t, 11.5, 0.5)), pace: 1.35, wind: 0.4, R: [-0.28, 1.0, 0.42], curlR: 0.9, palmR: [1, 0, 0] }); carry(m, g, l); l.frame(t, 1); } }; },
      cam: (t) => glide(t, 8, 5.5, [-0.4, 0.4, 7.2, 0, 1.25, 0, 36], [0.3, 0.55, 9.0, 0.1, 1.7, 0, 36]) },
  ],
};
