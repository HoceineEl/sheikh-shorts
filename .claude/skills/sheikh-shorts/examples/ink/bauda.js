import * as R from '../engine/real.js';
import { FILM, LOOK, gold, css } from '../engine/x/ink.js';
import * as M from '../engine/x/p-mixed.js';
import { THREE, mix, ramp, inOut } from '../engine/base.js';

const { stroke, strokes, oval } = M;
const grp = (g, x = 0, y = 0) => { const o = new THREE.Group(); o.position.set(x, y, 0); g.add(o); return o; };
const S = (g, p, r = 0.005, sharp = true) => stroke(g, p, { r, sharp });
// the ruled border of the naturalist's plate, the same on every page
const plate = (g) => { const box = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d], [a, b]]; S(g, box(-0.455, -0.355, 0.455, 0.72), 0.0045)(1); S(g, box(-0.437, -0.337, 0.437, 0.702), 0.0018)(1); };
// frontal view of the page, drifting slowly closer
const view = (a, d, z0 = 3.0, z1 = 2.86, y0 = 0, y1 = y0) => (t) => { const k = ramp(t, a, d), y = mix(y0, y1, k) - 0.09; return [0, y, mix(z0, z1, k), 0, y, 0, 34]; };

function openBook(g, y = 0) {
  const o = grp(g, 0, y), list = [];
  for (const s of [-1, 1]) {
    list.push(S(o, [[0, 0.24], [s * 0.1, 0.285], [s * 0.24, 0.283], [s * 0.36, 0.245]], 0.005, false), S(o, [[s * 0.36, 0.245], [s * 0.36, -0.2]]), S(o, [[s * 0.36, -0.2], [s * 0.24, -0.165], [s * 0.1, -0.16], [0, -0.205]], 0.005, false));
    for (let k = 1; k <= 3; k++) list.push(S(o, [[s * 0.36, -0.2 - k * 0.012], [s * 0.24, -0.165 - k * 0.012], [s * 0.1, -0.16 - k * 0.012], [0, -0.205 - k * 0.012]], 0.0022, false));
  }
  list.push(S(o, [[0, 0.24], [0, -0.245]], 0.004), S(o, [[-0.38, 0.235], [-0.38, -0.25], [-0.03, -0.25], [0, -0.265], [0.03, -0.25], [0.38, -0.25], [0.38, 0.235]], 0.007));
  const text = [];
  for (const s of [-1, 1]) for (let j = 0; j < 9; j++) { const v = 0.21 - j * 0.04; let u = 0.04; while (u < 0.31) { const w = 0.025 + 0.07 * M.hs(j * 7 + u * 100, s + 3); text.push(S(o, [[s * u, v + 0.018 * Math.sin(u * 8)], [s * Math.min(0.32, u + w), v + 0.018 * Math.sin((u + w) * 8)]], 0.0032)); u += w + 0.018; } }
  return { o, frame: strokes(list), text: strokes(text) };
}

const PAGE = { real: true, ...LOOK, hand: 0.1 };
export default {
  real: true, ...FILM, source: 'EVgM3RN6QZg', voice: [0, 40.75], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, to: 43.8, hookTo: 3.4, endAt: 40.7, css: css(96, 88),
  hook: 'كم تساوي<br><em>الدنيا؟</em>', end: '<b>«جناح بعوضة»</b><p>رواه الترمذي<br><small style="font-size:42px">من دروس الشيخ عبد الرزاق البدر</small></p>', ref: 'رواه الترمذي',
  sfx: [[-0.6, 'room', -37, 9], [-0.4, 'paper', -30], [3.3, 'page', -26], [8.7, 'paper', -31], [10.2, 'thud', -34], [11.75, 'paper', -30], [14.3, 'drip', -27, 0.8], [17.85, 'thud', -31], [20, 'page', -26], [23.6, 'page', -25], [28.5, 'paper', -31], [30.9, 'sand', -34, 1.2], [33, 'wind', -35, 2.2], [35.15, 'paper', -31], [36.7, 'thud', -30], [38, 'wind', -37, 5]],
  caps: ['حديث@0 سهل@.5 بن@1.14 سعد@1.28 الساعدي@2.8', 'رضي@3.54 الله@4.02 عنه@4.26', 'قال@4.8 قال@5.1 رسول@5.32 الله@5.88 ﷺ@6.24', 'لو@8.8 كانت@9.1 الدنيا@9.6', 'تعدل@10.2 عند@11 الله@11.4', 'جناح@11.82 بعوضة@12.6', 'ما@14.18 سقى@14.3 كافرًا@14.8 منها@15.38', 'شربة@15.92 ماء@16.78', 'رواه@17.91 الترمذي@18.26', 'وقال@20.03 حديث@20.44 حسن@21.02 صحيح@21.8', 'وفي@23.66 هذا@24.2 الحديث@24.44', 'أيها@25.55 المستمعون@26.14 الكرام@27.02', 'بيان@28.58 هوان@29.72 الدنيا@30.86', 'على@33 الله@33.14 سبحانه@33.42 وتعالى@34.08', 'وأن@35.22 الدنيا@35.52 لا@36.6 تساوي@36.92', 'عنده@37.58 جل@38.14 في@38.46 علاه@38.66', 'جناح@39.1 بعوضة@39.54'],
  shots: [
    // the plate asks its question: the world engraved, a gnat beside it, a ruled line between
    { at: -9, ...PAGE,
      async build(g) {
        plate(g);
        const w = M.inkWorld(g, { x: 0, y: -0.02, s: 1.15 }), n = M.inkGnat(g, { x: 0.02, y: -0.22, s: 0.2 }), rule = S(g, [[-0.34, -0.07], [0.34, -0.07]], 0.0025);
        return { frame(t) { w(ramp(t, -1.6, 2.6)); rule(ramp(t, 0.8, 0.8)); n(ramp(t, 1.3, 1.6)); } };
      },
      cam: view(-0.6, 4, 3.0, 2.85) },
    // the book of the hadith is drawn open, line by line, for the companion who narrated it
    { at: 3.4, ...PAGE,
      async build(g) {
        plate(g);
        const b = openBook(g, 0.12), under = S(g, [[-0.32, 0.105], [-0.05, 0.115]], 0.008), under2 = S(g, [[0.05, 0.115], [0.32, 0.105]], 0.008);
        return { frame(t) { b.frame(ramp(t, 3.1, 0.9)); b.text(ramp(t, 3.6, 2.4)); under(inOut(ramp(t, 5.3, 0.6))); under2(inOut(ramp(t, 5.9, 0.6))); } };
      },
      cam: view(3.4, 5.3, 3.0, 2.6, 0.08, 0.1) },
    // "if the world weighed": the engraved world is set in one pan of a balance
    { at: 8.65, ...PAGE,
      async build(g) {
        plate(g);
        const b = M.inkBalance(g, { y: -0.3, h: 0.78, half: 0.25 }), w = M.inkWorld(b.pans[1], { s: 0.38, y: 0.008 });
        return { frame(t) { b.draw(ramp(t, 8.5, 0.9)); w(ramp(t, 9.2, 0.8)); b.set(0.2 * inOut(ramp(t, 10.1, 0.5)) * (1 - inOut(ramp(t, 11.1, 0.5)))); } };
      },
      cam: view(8.65, 3.1, 3.0, 2.84, 0.06, 0.08) },
    // the wing of the gnat, drawn large vein by vein, its edge in gold
    { at: 11.72, ...PAGE,
      async build(g) {
        plate(g);
        const w = M.inkWing(g, { x: -0.38, y: 0.22, len: 0.76, ang: 0.1 }), n = M.inkGnat(g, { x: -0.06, y: -0.2, s: 0.26 });
        return { frame(t) { w(ramp(t, 11.65, 1.5)); n(ramp(t, 12.3, 0.9)); } };
      },
      cam: view(11.72, 2.4, 2.9, 2.75, 0.1, 0.12) },
    // not one drink of water: the jug is tipped, the drop hangs, the cup stays dry
    { at: 14.1, ...PAGE,
      async build(g) {
        plate(g);
        const table = S(g, [[-0.4, -0.22], [0.4, -0.22]], 0.007), j = grp(g, 0.14, 0.38), c = grp(g, -0.17, -0.22);
        const jug = strokes([S(j, [[-0.07, 0.13], [-0.05, 0.08], [-0.12, 0], [-0.11, -0.09], [-0.06, -0.14], [0.06, -0.14], [0.11, -0.09], [0.12, 0], [0.05, 0.08], [0.07, 0.13]], 0.007, false), S(j, [[-0.09, 0.14], [0.08, 0.13]], 0.007), S(j, [[-0.06, -0.14], [-0.075, -0.17], [0.075, -0.17], [0.06, -0.14]], 0.006), S(j, [[0.065, 0.115], [0.17, 0.08], [0.17, -0.02], [0.11, -0.05]], 0.009, false), S(j, [[-0.116, 0.015], [0.117, 0.015]], 0.003), S(j, [[-0.113, -0.075], [0.113, -0.075]], 0.003)]);
        const cup = strokes([S(c, oval(0, 0.17, 0.1, 0.028), 0.0055, false), S(c, [[-0.1, 0.17], [-0.075, 0.04], [-0.04, 0.005], [0.04, 0.005], [0.075, 0.04], [0.1, 0.17]], 0.007, false), S(c, oval(0, 0.062, 0.062, 0.014, Math.PI, Math.PI * 2, 16), 0.0025, false)]);
        const drop = grp(g); S(drop, [[0, 0.035], [-0.017, 0.004], [-0.014, -0.014], [0, -0.022], [0.014, -0.014], [0.017, 0.004], [0, 0.035]], 0.006, false)(1);
        j.rotation.z = 0.85; j.updateMatrixWorld(true);
        const lip = new THREE.Vector3(-0.092, 0.141, 0).applyMatrix4(j.matrixWorld);
        return { frame(t) { table(ramp(t, 13.9, 0.4)); jug(ramp(t, 13.9, 0.7)); cup(ramp(t, 14.2, 0.7)); const k = ramp(t, 15.0, 1.2); drop.visible = k > 0; drop.scale.setScalar(mix(0.25, 1.05, k)); drop.position.set(lip.x - 0.004, lip.y - 0.012 - 0.035 * k, 0.01); } };
      },
      cam: view(14.1, 3.8, 3.0, 2.72, 0.06, 0.08) },
    // narrated by al-Tirmidhi: the bound volumes, one taken out and marked sound
    { at: 17.82, ...PAGE,
      async build(g) {
        plate(g);
        const shelf = S(g, [[-0.4, -0.23], [0.4, -0.23]], 0.008), spines = [-0.31, -0.2, -0.09, 0.2, 0.31].map((x, i) => { const o = grp(g, x, -0.23), h = 0.44 + 0.06 * M.hs(i, 4), w = 0.048; return strokes([S(o, [[-w, 0], [-w, h], [w, h], [w, 0]], 0.006), ...[0.12, 0.17, 0.78, 0.83].map((k) => S(o, [[-w, h * k], [w, h * k]], 0.0035)), S(o, oval(0, h * 0.48, 0.022, 0.035), 0.0028, false)]); });
        const v = grp(g, 0.055, -0.23), front = strokes([S(v, [[-0.085, 0], [-0.085, 0.58], [0.085, 0.58], [0.085, 0], [-0.085, 0]], 0.008), S(v, [[-0.06, 0.03], [-0.06, 0.55], [0.06, 0.55], [0.06, 0.03], [-0.06, 0.03]], 0.003), S(v, [[0, 0.44], [0.035, 0.38], [0, 0.32], [-0.035, 0.38], [0, 0.44]], 0.004)]);
        const u1 = S(g, [[0.0, -0.09], [0.11, -0.09]], 0.006), u2 = S(g, [[0.0, -0.13], [0.11, -0.13]], 0.006);
        return { frame(t) { shelf(ramp(t, 17.6, 0.4)); spines.forEach((s, i) => s(ramp(t, 17.65 + i * 0.07, 0.6))); front(ramp(t, 18.0, 0.7)); const k = inOut(ramp(t, 20.0, 0.6)); v.scale.setScalar(1 + 0.16 * k); v.position.set(0.055, -0.23 + 0.06 * k, 0.02); u1.mesh.position.set(0.0, 0.02, 0.05); u2.mesh.position.set(0.0, 0.02, 0.05); u1(inOut(ramp(t, 20.95, 0.35))); u2(inOut(ramp(t, 21.75, 0.35))); } };
      },
      cam: view(17.82, 5.8, 3.0, 2.78, 0.05, 0.07) },
    // "in this hadith, listeners": a glass is brought over the wing so that it can be looked at closely
    { at: 23.55, ...PAGE,
      async build(g) {
        plate(g);
        const w = M.inkWing(g, { x: -0.36, y: 0.15, len: 0.72, ang: 0.22 });
        const lens = grp(g), rim = strokes([S(lens, oval(0, 0, 0.17, 0.17, -0.8, Math.PI * 2 - 0.8, 60), 0.012, false), S(lens, oval(0, 0, 0.15, 0.15), 0.003, false), S(lens, [[0.12, -0.12], [0.27, -0.29]], 0.024), S(lens, oval(0, 0, 0.125, 0.125, 1.9, 2.8, 12), 0.003, false)]);
        return { frame(t) { w(ramp(t, 23.35, 1.1)); rim(ramp(t, 24.0, 0.7)); const k = inOut(ramp(t, 25.4, 1.3)); lens.position.set(mix(-0.17, 0.08, k), mix(0.0, 0.24, k), 0.03); } };
      },
      cam: view(23.55, 5, 3.0, 2.72, 0.07, 0.1) },
    // the lowliness of the world: under the glass the engraved town shrinks and its lines come apart
    { at: 28.5, ...PAGE,
      async build(g) {
        plate(g);
        S(g, oval(0, 0.18, 0.33, 0.33, 0, Math.PI * 2, 90), 0.012, false)(1); S(g, oval(0, 0.18, 0.31, 0.31, 0, Math.PI * 2, 90), 0.003, false)(1); S(g, [[0.235, -0.055], [0.4, -0.27]], 0.028)(1);
        const w = M.inkWorld(g, { s: 0.85, y: 0.08 }), bits = [...Array(60)].map((_, i) => { const o = grp(g), a = M.hs(i, 2) * 6.28; S(o, [[-0.012, 0], [0.012, 0]], 0.0035)(1); o.rotation.z = a; return o; });
        return { frame(t) { w(ramp(t, 28.35, 0.9)); const k = inOut(ramp(t, 29.7, 1.6)), s = mix(0.85, 0.3, k); w.o.scale.set(s, s, 1); w.o.position.y = mix(0.08, 0.02, k); const f = ramp(t, 30.85, 1.4); bits.forEach((o, i) => { const u = Math.max(0, f * 1.4 - M.hs(i, 5) * 0.4); o.visible = u > 0 && u < 1; o.position.set((M.hs(i, 6) - 0.5) * 0.24, 0.03 + M.hs(i, 7) * 0.08 - u * u * 0.22, 0.01); }); } };
      },
      cam: view(28.5, 4.4, 2.95, 2.75, 0.07, 0.08) },
    // before Allah, glorified and exalted: an open sky of drawn cloud over a very small land
    { at: 32.9, ...PAGE,
      async build(g) {
        plate(g);
        const cloud = (x, y, s) => { const o = grp(g, x, y); o.scale.set(s, s, 1); return strokes([S(o, [[-0.2, 0], [-0.17, 0.05], [-0.11, 0.045], [-0.07, 0.11], [0.02, 0.12], [0.07, 0.07], [0.13, 0.085], [0.18, 0.035], [0.21, 0]], 0.0055, false), S(o, [[-0.23, 0], [0.24, 0]], 0.0045), S(o, [[-0.16, -0.025], [0.1, -0.025]], 0.0025), S(o, [[-0.06, -0.048], [0.17, -0.048]], 0.0025)]); };
        const C = [cloud(-0.16, 0.5, 1), cloud(0.17, 0.3, 0.8), cloud(-0.12, 0.12, 0.6)];
        const land = strokes([S(g, [[-0.4, -0.22], [-0.24, -0.18], [-0.08, -0.215], [0.14, -0.17], [0.4, -0.225]], 0.004, false), S(g, [[-0.4, -0.255], [0.4, -0.255]], 0.0025)]);
        const w = M.inkWorld(g, { s: 0.22, y: -0.215 });
        return { frame(t) { C.forEach((c, i) => c(ramp(t, 32.7 + i * 0.25, 0.8))); land(ramp(t, 32.8, 0.7)); w(ramp(t, 33.2, 0.8)); } };
      },
      cam: view(32.9, 2.3, 2.9, 3.05, 0.1, 0.13) },
    // the world is not worth it: the wing goes into the other pan and the world rides up
    { at: 35.12, ...PAGE,
      async build(g) {
        plate(g);
        const b = M.inkBalance(g, { y: -0.3, h: 0.78, half: 0.25 }), w = M.inkWorld(b.pans[1], { s: 0.38, y: 0.008 }), wing = M.inkWing(b.pans[0], { x: -0.11, y: 0.06, len: 0.23, ang: 0.08 });
        return { frame(t) { b.draw(ramp(t, 34.9, 0.6)); w(ramp(t, 35.25, 0.5)); const k = ramp(t, 36.2, 0.5); wing(k); b.set(-0.34 * inOut(ramp(t, 36.65, 0.6))); } };
      },
      cam: view(35.12, 2.9, 2.75, 2.65, 0.06, 0.07) },
    // with Him, not a gnat's wing: the wing alone fills the page, the world a speck beneath it
    { at: 38.0, ...PAGE,
      async build(g) {
        plate(g);
        const w = M.inkWing(g, { x: -0.4, y: 0.24, len: 0.8, ang: 0.12 }), rule = S(g, [[-0.3, -0.16], [0.3, -0.16]], 0.0025), s = M.inkWorld(g, { s: 0.2, y: -0.28 });
        return { frame(t) { w(ramp(t, 37.8, 1.6)); rule(ramp(t, 38.2, 0.7)); s(ramp(t, 38.4, 1.0)); } };
      },
      cam: view(38.0, 5.8, 2.85, 2.7, 0.1, 0.12) },
  ],
};
