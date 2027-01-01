import * as R from '../engine/real.js';
import { FILM, LOOK, man, land, plainly, gold, chalk, glide, near } from '../engine/x/ink.js';
import { inkHouse, inkTufts } from '../engine/x/p-mixed.js';
import { tree } from '../engine/x/a4.js';
import { THREE, mix, ramp } from '../engine/base.js';

// ink on parchment. First line here: the drawing each phrase adds to the page, and the one thing in gold leaf
export default {
  real: true, ...FILM, source: '<id>', voice: [0, 11.2], to: 14, hookTo: 3, endAt: 11.4,
  hook: 'سؤال قصير…<br><em>والكلمة المهمة؟</em>', end: '<b>«عبارة من كلامه»</b><p>المصدر</p><p>اسم الشيخ</p>',
  sfx: [[-0.6, 'wind', -37, 14], [4, 'page', -29]],
  caps: ['كلمة@0 كلمة@.6 كلمة@1.2', 'كلمة@4 كلمة@4.8', 'كلمة@8 كلمة@9'],
  shots: [
    { at: -9, ...LOOK,
      async build(g) { const h = land(g); inkHouse(g, { x: 1.9, z: -5, y: h(1.9, -5) - 0.1, w: 3.2, ry: -0.5 }); inkTufts(g, 60, [-4, 4], [-8, 3], { h }); const m = await man(g), sun = R.add(g, new THREE.CircleGeometry(1.9, 64), gold(), -5.2, 6.6, -46); return { frame(t) { sun.rotation.z = 0; const z = 1.2 - 0.8 * (t + 0.6); m.root.position.set(-0.3, h(-0.3, z), z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.85, pace: 1.35, wind: 0.4 }); } }; },
      cam: (t) => glide(t, -0.6, 4.6, [-0.9, 1.3, 6.4, 0, 1.3, 0, 36], [0.2, 1.7, 6.2, 0, 1.3, -3, 36]) },
    { at: 4, ...LOOK, sun: { ...LOOK.sun, az: 150, area: 1, at: [0, 0.2, 0] },
      async build(g) { land(g); const q = new THREE.Group(); g.add(q); await R.put(q, 'wooden_lantern_01', { size: 0.5, y: 0.02 }); q.traverse((m) => { if (m.isMesh && m.material.transparent) m.visible = false; }); plainly(q, '#b9b9b4'); const f = R.add(g, new THREE.SphereGeometry(0.036, 32, 24), gold(), 0, 0.19, 0); f.scale.set(0.7, 1.4, 0.7); return { frame(t) { f.visible = t > 4.3; } }; },
      cam: (t) => glide(t, 4, 4, [0.45, 0.36, 1.6, 0, 0.17, 0, 32], [0.2, 0.3, 1.4, 0, 0.17, 0, 32]) },
    { at: 8, ...LOOK,
      async build(g) { const h = land(g), q = new THREE.Group(); g.add(q); await tree(q, { x: 0.9, y: h(0.9, -3) - 0.05, z: -3, h: 5, r: 0.2, seed: 3, leaves: 0.25 }); plainly(q, '#a8a8a4'); const m = await man(g), L = [...Array(26)].map((_, i) => R.add(g, new THREE.SphereGeometry(0.075, 20, 14), gold(), 0.75 + 0.95 * Math.cos(i * 2.4) * Math.sqrt((i + 1) / 26), 3.5 + 0.85 * Math.sin(i * 2.4) * Math.sqrt((i + 1) / 26), -2.5)); return { frame(t) { L.forEach((l, i) => l.scale.setScalar(near(t - 9 - i * 0.06) + 1e-3)); const z = 0.6 - 0.5 * (t - 8); m.root.position.set(-0.6, h(-0.6, z), z); m.root.rotation.y = Math.PI - 0.2; m.pose(t, { walk: 0.7, pace: 1.2 }); } }; },
      cam: (t) => glide(t, 8, 5.5, [-0.6, 1.2, 6.4, 0, 1.9, -1, 36], [0.2, 1.8, 7.6, 0, 2.1, -2, 36]) },
  ],
};
