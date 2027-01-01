import { FILM, LOOK, PAL, back, hill, arch, disc, mosque, house, palm, lantern, pop, glide } from '../engine/x/paper.js';
import { figure, cloud } from '../engine/x/p-paper.js';
import { THREE, mix, ramp } from '../engine/base.js';

// paper theatre. First line here: the sheet that moves on his key word, and the one accent colour
const N = PAL.night, G = PAL.sand;
const stage = (g, P) => { back(g, P[0], -3.4); hill(g, (x) => 1.9 + 0.5 * Math.sin(x * 0.9 + 1), P[1], { z: -2.6 }); hill(g, (x) => 1.2 + 0.35 * Math.sin(x * 1.3 + 3), P[2], { z: -1.8 }); hill(g, (x) => 0.45 + 0.16 * Math.sin(x * 1.1), P[3], { z: -0.9 }); hill(g, (x) => 0.02 + 0.05 * Math.sin(x * 2), P[4], { z: 0.2 }); };
export default {
  real: true, ...FILM, source: '<id>', voice: [0, 11.2], to: 14, hookTo: 3, endAt: 11.4,
  hook: 'سؤال قصير…<br><em>والكلمة المهمة؟</em>', end: '<b>«عبارة من كلامه»</b><p>المصدر</p><p>اسم الشيخ</p>',
  sfx: [[-0.6, 'wind', -37, 14], [4.1, 'page', -28], [8, 'page', -28]],
  caps: ['كلمة@0 كلمة@.6 كلمة@1.2', 'كلمة@4 كلمة@4.8', 'كلمة@8 كلمة@9'],
  shots: [
    { at: -9, ...LOOK('night'),
      build(g) { stage(g, N); disc(g, 0.55, N[5], { x: 0.5, y: 3.7, z: -3.1 }); mosque(g, -0.9, 1.5, -2.2, 0.75, N[2]); house(g, 1.3, 0.55, -1.3, 1.0, 1.0, N[3], N[6]); arch(g, N[7], { rim: N[2] }); cloud(g, 1.5, 0.42, N[1], { x: -0.9, y: 4.1, z: -2.9 }); const m = figure(g), l = lantern(g, N[7]), v = new THREE.Vector3(); return { frame(t) { m.position.set(-0.7 + 0.25 * (t + 0.6), 0.02, -0.1); m.pose({ t, walk: 1, hands: [[-0.27, 0.77], [0.4, 0.98]], fist: [false, true] }); m.at(1, v); l.position.set(v.x, v.y, 0.06); l.rotation.z = 0.08 * Math.sin(t * 4); l.on(1); } }; },
      cam: (t) => glide(t, -0.6, 4.6, [-0.35, 1.7, 7.4, 0, 1.35, 0, 38], [0.35, 1.8, 6.6, 0, 1.3, 0, 38]) },
    { at: 4, ...LOOK('night'), lens: 0.012, sun: { ...LOOK('night').sun, area: 1.6, at: [0, 0.4, 0] },
      build(g) { back(g, N[1], -1.2); hill(g, (x) => 0.55 + 0.12 * Math.sin(x * 3), N[2], { z: -0.8 }); hill(g, (x) => 0.1 + 0.05 * Math.sin(x * 4 + 1), N[3], { z: -0.25 }); const l = lantern(g, N[7], undefined, { light: 1.2, far: 3 }), r = [...Array(9)].map((_, i) => { const q = new THREE.Group(); g.add(q); q.position.set(0, 0.52, -0.16 - i * 0.012); q.rotation.z = (i / 9) * 6.283; const s = disc(q, 0.05, N[6], { y: 0.48 + 0.05 * (i % 2) }); s.scale.set(0.35, 2.2, 1); return q; }); l.scale.setScalar(1.3); return { frame(t) { l.position.set(0, 0.92 + 0, 0); l.rotation.z = 0.05 * Math.sin(t * 2.4); l.on(ramp(t, 4.15, 0.25)); r.forEach((q, i) => q.scale.setScalar(pop(t, 4.25 + i * 0.06))); } }; },
      cam: (t) => glide(t, 4, 4, [0.25, 0.75, 2.5, 0, 0.5, 0, 34], [-0.15, 0.7, 2.25, 0, 0.5, 0, 34]) },
    { at: 8, ...LOOK('sand'),
      build(g) { stage(g, G); disc(g, 0.8, G[5], { x: 0.1, y: 3.5, z: -3.1 }); mosque(g, 0.9, 1.5, -2.2, 0.75, G[2]); const p = [palm(g, -0.95, 0.35, -0.7, 0.95, G[4], G[6], 1), palm(g, 0.85, 0.3, -0.5, 0.7, G[4], G[6], 3)]; arch(g, G[7], { rim: G[3] }); const m = figure(g, { robe: G[5] }); return { frame(t) { p.forEach((q, i) => { q.scale.setScalar((i ? 0.7 : 0.95) * pop(t, 8.2 + i * 0.25)); q.frame(t); }); m.position.set(-0.3, 0.02, -0.1); const k = ramp(t, 9, 0.6); m.pose({ t, hands: [-1, 1].map((s) => [s * mix(0.27, 0.34, k), mix(0.77, 1.5, k)]), flip: [k > 0.5, k > 0.5], drop: 0.9 * k }); } }; },
      cam: (t) => glide(t, 8, 5.5, [0.35, 1.6, 6.4, 0, 1.3, 0, 38], [-0.3, 1.8, 7.3, 0, 1.4, 0, 38]) },
  ],
};
