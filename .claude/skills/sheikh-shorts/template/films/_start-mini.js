import * as R from '../engine/real.js';
import { FILM, LOOK, NIGHT, base, tree, house, man, lantern, glide, near } from '../engine/x/mini.js';
import { tray, pot, cup } from '../engine/x/p-mini.js';
import { mix, ramp } from '../engine/base.js';

// miniature. First line here: the small world on the table, and the piece of it that his word moves
const h = (x, z) => 0.16 * Math.exp(-((x + 2) ** 2 + (z + 2) ** 2) * 0.3);
const town = async (g) => { await base(g, h); house(g, -1.7, h(-1.7, -1.6), -1.6, { ry: 0.4, seed: 1 }); house(g, 1.75, 0, -1.9, { ry: -0.35, w: 1.7, h: 1.6, color: '#d8b184', dome: '#5f97a0', seed: 2 }); house(g, 0.1, 0, -3, { w: 1.3, h: 1.1, color: '#e8d6b4', seed: 3 }); tree(g, -2.6, 0, 0.3, { s: 1.05, seed: 1 }); tree(g, 2.7, 0, 0.1, { s: 0.9, seed: 4 }); tree(g, 0.95, 0, -2.9, { s: 0.8, seed: 7 }); };
export default {
  real: true, ...FILM, source: '<id>', voice: [0, 11.2], to: 14, hookTo: 3, endAt: 11.4,
  hook: 'سؤال قصير…<br><em>والكلمة المهمة؟</em>', end: '<b>«عبارة من كلامه»</b><p>المصدر</p><p>اسم الشيخ</p>',
  sfx: [[-0.6, 'room', -37, 14], [4, 'birds', -36, 4]],
  caps: ['كلمة@0 كلمة@.6 كلمة@1.2', 'كلمة@4 كلمة@4.8', 'كلمة@8 كلمة@9'],
  shots: [
    { at: -9, ...LOOK,
      async build(g) { await town(g); const m = await man(g, { height: 1.15 }); return { frame(t) { const z = 2.2 - 0.5 * (t + 0.6); m.root.position.set(0, h(0, z) + 0.01, z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.8, pace: 1.5 }); } }; },
      cam: (t) => glide(t, -0.6, 4.6, [-2.4, 6.6, 13.4, 0, -0.1, -0.3, 34], [0.6, 5.0, 11.2, 0, 0.0, -0.3, 34]) },
    { at: 4, ...NIGHT, sun: { ...NIGHT.sun, area: 1.6, at: [0, 0.3, 1.2] },
      async build(g) { await town(g); const l = lantern(g, 0.1, 0.02, 1.2, { shadow: true, power: 1.5 }), o = tray(g, -0.32, 0.03, 1.45, { r: 0.24 }); pot(g, '#9a5a38', -0.38, 0.06, 1.4, { ry: 0.6 }); cup(g, '#2f7f78', -0.24, 0.06, 1.55); return { frame(t) { l.on(ramp(t, 4.1, 0.4) * (0.94 + 0.06 * Math.sin(t * 15))); } }; },
      cam: (t) => glide(t, 4, 4, [0.7, 0.85, 3.6, -0.1, 0.2, 1.3, 32], [0.1, 0.7, 3.3, -0.1, 0.2, 1.3, 32]) },
    { at: 8, ...NIGHT, lens: 0.1, sun: { ...NIGHT.sun, area: 7, power: 1.8 },
      async build(g) { await town(g); const L = []; for (let i = 0; i < 8; i++) { const x = (i % 2 ? 0.62 : -0.62), z = 2.6 - Math.floor(i / 2) * 1.05; L.push(lantern(g, x, h(x, z) + 0.01, z, { s: 0.8, power: 1.5 })); } const m = await man(g, { height: 1.15 }); return { frame(t) { L.forEach((l, i) => l.on(near(t - 8.3 - Math.floor(i / 2) * 0.35))); const z = 2.3 - 0.5 * (t - 8); m.root.position.set(0, h(0, z) + 0.01, z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.8, pace: 1.5 }); } }; },
      cam: (t) => glide(t, 8, 5.5, [1.4, 4.0, 9.6, 0, 0.1, 0.2, 34], [-1.2, 6.6, 13, 0, -0.2, -0.2, 34]) },
  ],
};
