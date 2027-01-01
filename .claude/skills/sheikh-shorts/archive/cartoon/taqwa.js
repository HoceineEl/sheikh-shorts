import { THREE, V, ball, cyl, inOut, mat, mesh, mix, out, ramp, rng, slab } from '../engine/base.js';
import * as K from '../engine/kit.js';
import * as P from '../engine/props.js';
const { G, key, pop, sky } = K;
const MAN = { robe: 0xe9dcc3, stripe: 0xc9b48e, skin: 0xb87a52, hat: 'turban', hatColor: 0xf3e8d2, beard: 0x2a1b12, bare: true };
const morning = sky('#6fa9cf', '#cfe0dc', '#ffe0b2'), gold = sky('#e79a55', '#ffd08a', '#fff0cc');
const L1 = { keyC: 0xffd9a0, key: 2.7, pos: [-7, 6, 4], env: 0.6, exp: 0.92 }, L2 = { keyC: 0xffc27a, key: 2.9, pos: [-5, 4, -7], env: 0.62, rim: 1.6, rimC: 0xffd9a0, exp: 0.95 };
const fogA = [0xf0d9b4, 12, 46], fogB = [0xffd9a0, 10, 40];
const bushes = (g, list) => list.map(([x, z, s], i) => P.thorns(g, x, z, s, i + 1, { y: P.groundY(x, z) }));
const FIELD = [[-0.5, -1.2, 1], [0.55, -1.9, 1.15], [-0.15, -2.9, 1.2], [0.8, -3.6, 1], [-0.9, -3.8, 1.2], [0.1, -4.9, 1.25], [-1.5, -1.9, 1.1], [1.5, -2.6, 1.2], [-1.8, -5, 1.3], [1.2, -5.6, 1.2], [-0.4, -6.6, 1.2], [1.9, -1, 0.9]];
export default {
  source: 'Zl-531Tbb1c', voice: [0, 28.95], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.7, to: 32.6, hookTo: 5.2, endAt: 29.3,
  hook: 'ما هي<br><em>التقوى؟</em>', end: '<b>«كذلك التقوى»</b><p>الشيخ عبد الرزاق البدر</p>',
  sfx: [[22.35, 'cloth', -22], [22.45, 'whoosh', -27], ], coins: [],
  caps: ['ومما@0 يروى@.46 عن@.88 أبي@1 هريرة@1.24', 'رضي@2.35 الله@2.62 عنه@2.86', 'أن@3.91 رجلًا@4.1 سأله@5.57', 'عن@6.75 التقوى@6.9 ما@7.52 هي@7.7', 'قال:@8.89 هل@9 سلكت@9.26 طريقًا@10.77 ذا@11.22 شوك؟@11.48', 'قال:@13.4 نعم@13.62', 'قال:@14.41 ما@14.52 صنعت؟@14.7', 'يعني@15.62 لو@15.74 سرت@15.9 في@16.28 طريق@16.46', 'وفيه@17.49 أشواك@17.8', 'وليس@19.34 عليك@19.74 حذاء@20.08', 'ماذا@20.44 تصنع؟@20.92', 'قال:@22.09 إما@22.22 أن@22.62 أتجاوزه@22.8', 'أو@24.29 أقصر@24.4 دونه@24.82', 'أو@25.2 أميل@25.38 عنه@25.7', 'يعني@26 لا@26.3 أطأ@26.4 الشوك@26.7', 'قال:@27.55 كذلك@28.04 التقوى@28.48'],
  shots: [
    { at: -9, bg: morning, fog: fogA, light: L1, build(g) { P.valley(g); const m = K.figure(g, MAN), st = cyl(m.body, 0.028, 0.034, 2, mat(0x6b4526, 0.8), 0.62, 0.72, 0.42); st.rotation.x = 0.06; bushes(g, [[-1.9, 1.6, 1.2], [2.0, 0.4, 1.3], [-2.2, -2.4, 1.2]]);
      return { frame(t) { const z = (t - 2.4) * 0.62 - 1.0; m.root.position.set(P.pathX(z), 0, z); m.pose(t, { walk: 0.8, R: [0.56, 0.98, 0.42], nod: 0.06 }); } }; },
      cam: (t) => { const p = inOut(ramp(t, -0.7, 6.2)); return [mix(2.6, 0.9, p), mix(2.8, 1.9, p), mix(12.5, 9.2, p), 0, mix(2.1, 1.75, p), 0]; } },
    { at: 5.35, bg: morning, fog: fogA, light: L1, build(g) { P.valley(g); const m = K.figure(g, MAN); bushes(g, [[-1.9, -2.6, 1.2], [2.1, -3, 1.3]]); return { frame(t) { m.pose(t, { R: key(t, [[5, m.R0], [6.7, [0.14, 1.34, 0.6], 0.7]]), tilt: key(t, [[5, 0], [6.8, 0.2]]), turn: key(t, [[5, 0.3], [7, -0.15, 0.8]]), nod: -0.05 }); } }; },
      cam: (t, l, p) => [mix(-1.6, -0.8, p), 2.0, mix(6.9, 6.0, p), 0, 1.45, 0] },
    { at: 8.75, bg: gold, fog: fogB, light: L2, focus: (t) => key(t, [[8, 2.4], [11.4, 4.6, 1.2]]), build(g) { P.valley(g, { tufts: 160 }); bushes(g, FIELD); return {}; },
      cam: (t) => { const p = inOut(ramp(t, 8.75, 4.2)); return [mix(-0.9, 0.3, p), mix(0.42, 2.3, p), mix(1.0, 3.2, p), mix(-0.2, 0, p), mix(0.35, -0.55, p), mix(-2, -2.6, p), 34]; } },
    { at: 13.1, bg: gold, fog: fogB, light: L2, build(g) { P.valley(g); const m = K.figure(g, MAN); m.root.rotation.y = Math.PI; bushes(g, FIELD);
      return { frame(t) { const w = key(t, [[13, 1], [16.6, 0, 0.5]]); m.root.position.z = key(t, [[13, 2.3], [16.9, 0.2, 3.8]]); m.pose(t, { walk: w * 0.8, nod: key(t, [[13, 0], [15.4, 0.3]]), lean: 0.03 }); } }; },
      cam: (t, l, p) => [mix(1.5, 0.7, p), mix(2.9, 3.3, p), mix(9.6, 8.2, p), 0, mix(1.35, 0.95, p), -1] },
    { at: 17.4, bg: gold, fog: fogB, light: { ...L2, pos: [-5, 5, 5], key: 2.5 }, build(g) { P.valley(g, { tufts: 120 }); const m = K.figure(g, MAN); bushes(g, [[0.28, 0.98, 0.26], [-0.5, 1.25, 0.34], [0.95, 0.75, 0.5], [-1.15, 0.5, 0.6], [1.4, -0.4, 0.8], [-0.1, 1.75, 0.24]]);
      return { frame(t) { m.pose(t, { nod: 0.35 }); const k = key(t, [[17, 0], [19.6, 1, 0.5], [20.5, 0.15, 0.4], [21, 0.8, 0.35], [21.6, 0, 0.35]]); m.feet[1].position.set(0.2, k * 0.24, 0.12 + k * 0.3); m.feet[1].rotation.x = -k * 0.35; } }; },
      cam: (t, l, p) => [mix(0.95, 0.35, p), mix(0.95, 0.85, p), mix(5.0, 4.4, p), 0.05, mix(0.14, 0.12, p), 0.4, 27] },
    { at: 21.95, bg: gold, fog: fogB, light: { ...L2, pos: [2, 5, 7], key: 2.6 }, build(g) { P.valley(g); const m = K.figure(g, MAN); m.root.rotation.y = Math.PI / 2; bushes(g, [[0, 0.1, 1.05], [0.4, -0.35, 0.9], [-0.35, -0.45, 1]]); const du = [...Array(12)].map(() => K.halo(g, 0.4, 0xf3d6a4));
      return { frame(t) { const u = ramp(t, 22.5, 0.85), k = inOut(ramp(t, 21.9, 0.6)), x = mix(-2.0 + k * 0.6, 1.4, u) + ramp(t, 23.4, 1) * 0.5; m.root.position.set(x, Math.sin(Math.PI * u) * 1.0, 0); m.pose(t, { walk: u > 0 && u < 1 ? 0 : 0.7, L: [-0.42, 0.72 + 0.25 * k, 0.42], R: [0.42, 0.72 + 0.25 * k, 0.42], lean: 0.12 * Math.sin(Math.PI * u), nod: 0.15 }); if (u > 0 && u < 1) m.feet.forEach((f, i) => { f.position.z = i ? 0.5 : -0.25; f.position.y = 0.12; }); du.forEach((h, i) => { const q = ramp(t, 23.33, 0.8); h.position.set(1.3 + Math.cos(i * 2.4) * q * 0.7, 0.08 + q * 0.2, 0.1 + Math.sin(i * 2.4) * q * 0.4); h.material.opacity = q > 0 ? 0.35 * (1 - q) : 0; }); } }; },
      cam: (t, l, p) => [mix(-0.4, 0.4, p), 1.5, 11.2, mix(-0.35, 0.35, p), 1.2, 0] },
    { at: 24.15, bg: gold, fog: [0xffd9a0, 18, 60], light: { ...L1, pos: [-6, 9, 3] }, dof: 0.35, build(g) { P.valley(g); const m = K.figure(g, MAN); bushes(g, [[-0.2, 0.2, 1.15], [0.45, 0.45, 1], [0.1, -0.5, 1.1], [-0.75, -0.25, 0.9]]);
      return { frame(t) { const u = inOut(ramp(t, 25.25, 2.1)), x = Math.sin(Math.PI * u) * 1.3, z = mix(mix(-3.6, -2.1, ramp(t, 24.1, 0.75)), 2.6, u), dx = Math.cos(Math.PI * u) * 1.65 * Math.PI, w = (t < 24.85 || (u > 0 && u < 1)) ? 0.8 : 0; m.root.position.set(x, P.groundY(x, z) + 0.02, z); m.root.rotation.y = u > 0 && u < 1 ? Math.atan2(dx, 4.7) * Math.min(1, u * 8) : 0; m.pose(t, { walk: w, nod: 0.25, palm: t < 25.2 ? 1 : 0, L: key(t, [[24, m.L0], [24.75, [-0.5, 1.05, 0.55], 0.3], [25.3, m.L0]]), R: key(t, [[24, m.R0], [24.75, [0.5, 1.05, 0.55], 0.3], [25.3, m.R0]]) }); } }; },
      cam: (t, l, p) => [mix(0.6, 0.9, p), mix(9.6, 8.8, p), mix(10.4, 9.8, p), 0.3, mix(0.0, 0.1, p), -0.4, 33] },
    { at: 27.4, bg: sky('#d98a55', '#ffd189', '#fff3d0'), fog: [0xffe0a8, 9, 36], light: { ...L2, key: 3.2, exp: 1.0 }, build(g) { P.valley(g); const m = K.figure(g, MAN); m.root.rotation.y = Math.PI; K.halo(g, 15, 0xfff0c4, 0.4, 4.0, -26).material.opacity = 0.95; K.halo(g, 5, 0xffffff, 0.4, 4.0, -25).material.opacity = 0.95; bushes(g, [[-1.7, 1.4, 1.2], [1.8, 1.9, 1.25], [-2.1, -1.6, 1.3], [2.2, -1.2, 1.2], [-1.8, -4.6, 1.2], [1.9, -4.8, 1.3]]);
      return { frame(t) { const z = 1.6 - (t - 27.4) * 0.72; m.root.position.set(P.pathX(z), 0, z); m.pose(t, { walk: 0.8, nod: -0.05 }); } }; },
      cam: (t, l, p) => [mix(-0.6, 0.2, p), mix(2.2, 3.0, p), mix(9.4, 10.6, p), 0, mix(1.7, 1.95, p), -2] },
  ],
};
