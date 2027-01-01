import { FILM, LOOK, css, glide, pop, hs, sheet, disc, mosque } from '../engine/x/paper.js';
import { lay, thorn, foot, print, figure, oval } from '../engine/x/p-paper.js';
import { key } from '../engine/kit.js';
import { THREE, mix, ramp, clamp, inOut } from '../engine/base.js';

// paper theatre: a path of thorns cut from paper. The object is a bare foot and the gap between thorns. Gold is the clear way

const N = LOOK('night'), V = (x, y) => [x, y], straight = { smooth: false };
const SUN = { az: 142, el: 46, power: 3.7, color: '#fff0d6', area: 2.4, at: [0, 0, 0], soft: 0.012 };
const DAY = { ...N, bg: '#9a5644', exp: 1.4, sat: 1.18, sun: SUN, lens: 0.006, hand: 0.2 };
const path = (z) => 0.22 * Math.sin(z * 1.5) + 0.06 * Math.sin(z * 3.7);

// far sky, sun and two ridges
function sky(g) {
  sheet(g, [V(-20, -2), V(20, -2), V(20, 20), V(-20, 20)], '#a8604a', { z: -13, ...straight });
  disc(g, 0.75, '#f6d79a', { x: 1.1, y: 2.4, z: -12.6 });
  const hill = (top, c, z) => { const P = []; for (let i = 0; i <= 60; i++) { const x = mix(-14, 14, i / 60); P.push(V(x, top(x))); } sheet(g, [...P, V(14, -3), V(-14, -3)], c, { z, cut: 0.01, ...straight }); };
  hill((x) => 1.25 + 0.5 * Math.sin(x * 0.55 + 2) + 0.2 * Math.sin(x * 1.4), '#8a4a38', -11.5); hill((x) => 0.6 + 0.3 * Math.sin(x * 0.8), '#6e3828', -9.5);
}
// the sand, the winding path, and thorns on both sides; `ahead(t)` grows the path piece by piece
function land(g, { seed = 1, thin = 1 } = {}) {
  sky(g);
  lay(g, [[-14, -10], [14, -10], [14, 4], [-14, 4]], '#c4864e', { y: -0.03 });
  const pieces = [...Array(30)].map((_, i) => { const z0 = 1.8 - i * 0.36, z1 = z0 - 0.375, w = 0.27; return lay(g, [[path(z0) - w, z0], [path(z0) + w, z0], [path(z1) + w, z1], [path(z1) - w, z1]], i % 2 ? '#edd3a2' : '#e6ca98', { y: -0.012 + i * 0.00005, thick: 0.008, cut: 0.006, seed: i }); });
  const bushes = [];
  for (let i = 0; i < 90 * thin; i++) { const z = 1.6 - hs(i, seed) * 8.5, side = i % 2 ? 1 : -1, x = path(z) + side * (0.34 + hs(i, seed + 1) ** 1.6 * 1.5); bushes.push(thorn(g, x, -0.02, z, 0.6 + 0.8 * hs(i, seed + 2), i + seed)); }
  for (let i = 0; i < 40; i++) { const z = 1.6 - hs(i, seed + 7) * 8, x = path(z) + (hs(i, seed + 8) - 0.5) * 3.4; if (Math.abs(x - path(z)) > 0.3) lay(g, oval(x, z, 0.02 + 0.03 * hs(i, 9), 0.015 + 0.02 * hs(i, 11), 8), '#a86a3c', { y: -0.018, thick: 0.014 }); }
  return { pieces, bushes };
}
// thorns lying in the path: [x offset from the path, z]
const IN = [[0.1, -0.25], [-0.13, -0.62], [0.12, -1.02], [-0.06, -1.42], [0.16, -1.75], [-0.15, -2.15], [0.05, -2.6]];
const inway = (g, s = 0.55) => IN.map(([dx, z], i) => thorn(g, path(z) + dx, -0.006, z, s, i + 41));
// a pair of sandals left behind
function sandals(g, x, z, a = 0.3) { const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = a; g.add(q); for (const k of [-1, 1]) { lay(q, oval(k * 0.07, 0, 0.052, 0.13, 20), '#7a4526', { thick: 0.022 }); lay(q, oval(k * 0.07, 0, 0.036, 0.11, 20), '#a8683a', { y: 0.022, thick: 0.004 }); for (const s of [-1, 1]) lay(q, [[k * 0.07 - 0.004, -0.06], [k * 0.07 + 0.004, -0.06], [k * 0.07 + s * 0.044 + 0.004, 0.01], [k * 0.07 + s * 0.044 - 0.004, 0.01]], '#4a2818', { y: 0.03, thick: 0.006 }); } return q; }
// a walker seen from above: two bare feet, each coming out from under its side of a long robe. frame(left z, right z, lift of each)
function walker(g) {
  const flap = (k) => { const q = new THREE.Group(); g.add(q); const y = k > 0 ? 0.008 : 0, m = (P) => P.map(([x, z]) => [x + k * 0.006, z]); lay(q, m([[-0.094, 0.068], [-0.062, 0.05], [-0.022, 0.062], [0.022, 0.048], [0.062, 0.062], [0.094, 0.05], [0.118, 0.24], [0.15, 0.62], [-0.15, 0.62], [-0.118, 0.24]]), '#e4d9c0', { y, thick: 0.012 }); lay(q, m([[-0.092, 0.075], [-0.062, 0.058], [-0.022, 0.07], [0.022, 0.056], [0.062, 0.07], [0.092, 0.058], [0.095, 0.078], [-0.095, 0.09]]), '#b7a886', { y: y + 0.013, thick: 0.003 }); lay(q, m([[k * 0.03, 0.11], [k * 0.036, 0.11], [k * 0.09, 0.6], [k * 0.068, 0.6]]), '#cfc2a4', { y: y + 0.013, thick: 0.002 }); return q; };
  const F = [-1, 1].map((k) => { const q = new THREE.Group(); g.add(q); foot(q, k, '#a46c46', '#d9a684'); lay(q, oval(0, 0.085, 0.032, 0.045, 16), '#8e5c3a', { y: 0.03, thick: 0.04 }); return { q, f: flap(k) }; });
  const back = new THREE.Group(); g.add(back); lay(back, [[-0.17, 0.2], [0.17, 0.2], [0.23, 0.72], [-0.23, 0.72]], '#d6cab0', { y: 0, thick: 0.01 });
  return (zl, zr, up = [0, 0], x = 0) => { back.position.set(path((zl + zr) / 2) + x, 0.066, Math.max(zl, zr)); [zl, zr].forEach((z, i) => { const k = i ? 1 : -1, X = path(z) + x + k * 0.085; F[i].q.position.set(X, 0.004 + up[i], z); F[i].f.position.set(X, 0.075 + up[i], z); }); };
}
// steps that alternate: each foot moves in turn from `a`, by `len` every `T` seconds
const gait = (t, a, z0, len = 0.24, T = 0.62) => [0, 1].map((i) => { const u = (t - a) / T - i * 0.5, n = Math.floor(u), f = clamp((u - n) / 0.5), go = u < 0 ? 0 : n + inOut(f); return { z: z0 - go * len - (i ? len / 2 : 0), up: u < 0 || f >= 1 ? 0 : 0.05 * Math.sin(Math.PI * f) }; });
// a trail of footprints that appear one by one: list of [x, z, turn, second]
const trail = (g, list) => { const P = list.map(([x, z, a], i) => print(g, i % 2 ? 1 : -1, x, 0.004, z, a, '#7a4628')); return (t) => P.forEach((p, i) => p.scale.setScalar(t < list[i][3] ? 1e-4 : pop(t, list[i][3], 0.2))); };
const top = (x, z, h, back, fov = 34) => [x, h, z + back, x, 0, z, fov];

export default {
  real: true, ...FILM, source: 'Zl-531Tbb1c', voice: [0, 28.95], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.7, to: 32.6, hookTo: 5.2, endAt: 29.3,
  css: css(104, 80) + '.shade{background:linear-gradient(180deg,transparent 60%,rgba(40,16,8,.5) 74%,rgba(40,16,8,.72))}.end{background:rgba(44,22,16,.82)}',
  hook: 'ما هي<br><em>التقوى؟</em>', end: '<b>«كذلك التقوى»</b><p>الشيخ عبد الرزاق البدر</p>',
  sfx: [[-0.7, 'wind', -34, 16], [2.35, 'wings', -34, 1.6], [5.57, 'leaves', -30, 1], [9.0, 'page', -29], [10.77, 'snap', -28], [11.22, 'snap', -30], [11.48, 'snap', -29], [14.5, 'page', -30], [17.49, 'snap', -27], [17.8, 'snap', -29], [19.34, 'thud', -34], [20.6, 'breath', -32], [22.8, 'page', -26], [24.45, 'page', -26], [25.35, 'page', -26], [26.4, 'wind', -33, 2], [28.48, 'birds', -33, 4]],
  caps: ['ومما@0 يروى@.46 عن@.88 أبي@1 هريرة@1.24', 'رضي@2.35 الله@2.62 عنه@2.86', 'أن@3.91 رجلًا@4.1 سأله@5.57', 'عن@6.75 التقوى@6.9 ما@7.52 هي@7.7', 'قال:@8.89 هل@9 سلكت@9.26 طريقًا@10.77 ذا@11.22 شوك؟@11.48', 'قال:@13.4 نعم@13.62', 'قال:@14.41 ما@14.52 صنعت؟@14.7', 'يعني@15.62 لو@15.74 سرت@15.9 في@16.28 طريق@16.46', 'وفيه@17.49 أشواك@17.8', 'وليس@19.34 عليك@19.74 حذاء@20.08', 'ماذا@20.44 تصنع؟@20.92', 'قال:@22.09 إما@22.22 أن@22.62 أتجاوزه@22.8', 'أو@24.29 أقصر@24.4 دونه@24.82', 'أو@25.2 أميل@25.38 عنه@25.7', 'يعني@26 لا@26.3 أطأ@26.4 الشوك@26.7', 'قال:@27.55 كذلك@28.04 التقوى@28.48'],
  shots: [
    // it is reported from Abu Hurayra: the path winds away between thorns, nobody
    { at: -9, ...DAY, build(g) { land(g); inway(g, 0.45); return {}; }, cam: (t) => glide(t, -0.7, 2.6, [0.35, 2.0, 3.6, 0, 0.35, -1.2, 38], [0.2, 1.65, 3.0, 0, 0.3, -1.4, 38]) },
    // may Allah be pleased with him: low along the sand, paper birds cross the sky
    { at: 1.9, ...DAY, build(g) { land(g, { seed: 5 });
        const B = [...Array(6)].map((_, i) => { const q = new THREE.Group(); g.add(q); const w = [-1, 1].map((k) => { const p = new THREE.Group(); q.add(p); sheet(p, [V(0, 0), V(k * 0.13, 0.055), V(k * 0.26, 0.02), V(k * 0.13, 0.015), V(0, -0.035)], '#3a1e16', { thick: 0.01, cut: 0.001, ...straight }); return p; }); return { q, w }; });
        return { frame(t) { B.forEach(({ q, w }, i) => { q.position.set(-1.6 + (t - 1.9) * 0.85 + (i % 3) * 0.42 - (i > 2 ? 0.25 : 0), 1.75 + 0.22 * (i % 2) + 0.3 * (i > 2) + 0.03 * Math.sin(t * 3 + i), -4 - i * 0.2); w.forEach((p, k) => (p.rotation.z = (k ? 1 : -1) * 0.5 * Math.sin(t * 11 + i))); }); } }; },
      cam: (t) => glide(t, 1.9, 1.9, [-0.15, 0.55, 2.1, 0, 0.75, -2, 40], [0.1, 0.6, 1.8, 0, 0.95, -2.5, 40]) },
    // a man asked him: a pair of sandals at the head of the path, the bushes bristle up
    { at: 3.8, ...DAY, sun: { ...SUN, area: 1.2, at: [0.1, 0, 0.5] }, build(g) { const L = land(g, { seed: 9 }); sandals(g, path(0.7) - 0.05, 0.7); const B = [-1, 1, -1, 1].map((k, i) => thorn(g, path(0.4 - i * 0.22) + k * 0.33, -0.02, 0.4 - i * 0.22, 1.3, 60 + i));
        return { frame(t) { B.forEach((b, i) => b.scale.setScalar(1.3 * (t < 5.57 + i * 0.12 ? 1e-4 : pop(t, 5.57 + i * 0.12, 0.3)))); } }; },
      cam: (t) => glide(t, 3.8, 2.8, [0.55, 1.5, 2.4, 0.05, 0, 0.35, 34], [0.25, 1.2, 2.0, 0.04, 0.05, 0.3, 34]) },
    // about taqwa, what is it: the path lays itself down, piece after piece, into the distance
    { at: 6.6, ...DAY, build(g) { const L = land(g, { seed: 3 });
        return { frame(t) { L.pieces.forEach((p, i) => (p.visible = i < 4 || t > 6.65 + (i - 3) * 0.06)); } }; },
      cam: (t) => glide(t, 6.6, 2.2, [0, 1.15, 2.5, 0, 0.1, -0.6, 38], [0, 1.65, 2.8, 0, 0.1, -1.6, 38]) },
    // he said: have you walked a road: seen from above, the road bending between thorns
    { at: 8.75, ...DAY, sun: { ...SUN, area: 3, at: [0, 0, -1.5] }, build(g) { land(g, { seed: 11 }); inway(g, 0.5); return {}; }, cam: (t) => glide(t, 8.75, 1.85, [0.1, 3.4, 1.6, 0, 0, -0.9, 36], [-0.05, 2.9, 0.4, 0, 0, -1.9, 36]) },
    // that has thorns: close on one bush, its spikes springing out on each word
    { at: 10.6, ...DAY, lens: 0.004, sun: { ...SUN, area: 0.7, at: [0.1, 0.1, -0.25] }, build(g) { land(g, { seed: 2, thin: 0.6 }); const B = [[0.1, -0.22, 1.15], [-0.14, -0.45, 0.95], [0.24, -0.55, 0.8]].map(([dx, z, s], i) => ({ b: thorn(g, path(z) + dx, -0.006, z, s, 70 + i), s }));
        return { frame(t) { B.forEach(({ b, s }, i) => b.scale.setScalar(s * (t < [10.77, 11.22, 11.48][i] ? 1e-4 : pop(t, [10.77, 11.22, 11.48][i], 0.25)))); } }; },
      cam: (t) => glide(t, 10.6, 2.6, [0.38, 0.52, 0.72, 0.05, 0.1, -0.35, 36], [0.12, 0.42, 0.55, 0.07, 0.1, -0.35, 36]) },
    // he said yes, so what did you do: low among thorns, then up to see the gaps between them
    { at: 13.2, ...DAY, sun: { ...SUN, area: 1.6, at: [0, 0, -1] }, build(g) { land(g, { seed: 13 }); inway(g, 0.7); return {}; }, cam: (t) => { const u = inOut(ramp(t, 14.41, 0.8)); return [mix(0.05, 0, u), mix(0.3, 2.2, u), mix(0.75, 0.3, u), mix(0, 0, u), mix(0.12, 0, u), mix(-0.9, -0.95, u), 36]; } },
    // suppose you walked on a road: two bare feet under a robe, seen from above, stepping on
    { at: 15.4, ...DAY, sun: { ...SUN, area: 1.2, at: [0, 0, 0] }, build(g) { land(g, { seed: 4 }); const w = walker(g); return { frame(t) { const [l, r] = gait(t, 15.5, 0.62); w(l.z, r.z, [l.up, r.up]); } }; },
      cam: (t) => { const z = 0.45 - clamp((t - 15.5) / 2) * 0.6; return [0.06, 1.35, z + 0.72, 0.02, 0.02, z - 0.05, 34]; } },
    // and in it thorns: they spring up around the feet
    { at: 17.4, ...DAY, sun: { ...SUN, area: 1, at: [0, 0, -0.1] }, build(g) { land(g, { seed: 4 }); const w = walker(g); const B = [[-0.24, -0.1], [0.2, -0.26], [-0.02, -0.38], [0.26, 0.06], [-0.22, -0.4], [0.05, -0.62], [-0.28, 0.14]].map(([dx, z], i) => thorn(g, path(z) + dx, -0.006, z, 0.62, 80 + i));
        return { frame(t) { w(-0.02, 0.08); B.forEach((b, i) => { const a = i < 3 ? 17.49 + i * 0.07 : 17.8 + (i - 3) * 0.07; b.scale.setScalar(0.62 * (t < a ? 1e-4 : pop(t, a, 0.25))); }); } }; },
      cam: (t) => glide(t, 17.4, 1.85, top(0.04, -0.1, 1.55, 0.75), top(0.01, -0.1, 1.25, 0.6)) },
    // with no sandals on you: the toes bare on the ground, the sandals set aside by the path
    { at: 19.2, ...DAY, sun: { ...SUN, area: 1, at: [0, 0, 0.2] }, build(g) { land(g, { seed: 4 }); const w = walker(g); sandals(g, path(-0.2) - 0.14, -0.24, 0.5); inway(g, 0.62); return { frame(t) { w(0.02, 0.1); } }; },
      cam: (t) => glide(t, 19.2, 1.2, top(0.02, 0.02, 0.95, 0.55, 34), top(-0.04, -0.1, 1.6, 0.8, 34)) },
    // what do you do: one foot lifts and hangs over a thorn
    { at: 20.4, ...DAY, sun: { ...SUN, area: 0.8, at: [0, 0, -0.1] }, build(g) { land(g, { seed: 4 }); const w = walker(g); thorn(g, path(-0.31) + 0.09, -0.006, -0.31, 0.85, 90); thorn(g, path(-0.12) - 0.25, -0.006, -0.12, 0.55, 91);
        return { frame(t) { const u = inOut(ramp(t, 20.5, 0.45)), shake = t > 20.95 ? 0.006 * Math.sin(t * 17) : 0; w(0.08, mix(0.02, -0.17, u), [0, 0.24 * u + shake]); } }; },
      cam: (t) => glide(t, 20.4, 1.3, [0.4, 1.6, 0.5, 0.04, 0.05, -0.16, 34], [0.34, 1.35, 0.36, 0.06, 0.07, -0.2, 34]) },
    // either I step over it: nobody, footprints go up to a thorn and start again on the other side
    { at: 21.7, ...DAY, sun: { ...SUN, area: 1.2, at: [0, 0, -0.2] }, build(g) { land(g, { seed: 6 }); thorn(g, path(-0.25), -0.006, -0.25, 1.0, 95);
        const p = (dx, z) => path(z) + dx, f = trail(g, [[p(-0.07, 0.62), 0.62, 0, 21.9], [p(0.07, 0.42), 0.42, 0, 22.05], [p(-0.07, 0.2), 0.2, 0, 22.22], [p(0.07, 0.03), 0.03, 0, 22.4], [p(-0.07, -0.56), -0.56, 0, 22.8], [p(0.07, -0.76), -0.76, 0, 22.98], [p(-0.07, -0.98), -0.98, 0, 23.18], [p(0.07, -1.18), -1.18, 0, 23.38]]);
        const arc = [...Array(9)].map((_, i) => { const u = i / 8; return lay(g, oval(path(-0.25) + 0.07, mix(-0.05, -0.47, u), 0.011, 0.016, 8), '#7a4628', { y: 0.01 + 0.2 * Math.sin(Math.PI * u), thick: 0.006 }); });
        return { frame(t) { f(t); arc.forEach((a, i) => (a.visible = t > 22.5 + i * 0.035)); } }; },
      cam: (t) => glide(t, 21.7, 2.5, [0.55, 1.75, 0.95, 0, 0, -0.18, 36], [0.38, 1.9, 0.8, 0, 0, -0.32, 36]) },
    // or I stop short of it: the prints end side by side before the thorn
    { at: 24.2, ...DAY, sun: { ...SUN, area: 1, at: [0, 0, 0] }, build(g) { land(g, { seed: 6 }); thorn(g, path(-0.25), -0.006, -0.25, 1.0, 95);
        const p = (dx, z) => path(z) + dx, f = trail(g, [[p(-0.07, 0.5), 0.5, 0, 24.22], [p(0.07, 0.3), 0.3, 0, 24.34], [p(-0.07, 0.1), 0.1, 0, 24.46], [p(0.07, 0.1), 0.1, 0, 24.56]]);
        return { frame: f }; },
      cam: (t) => glide(t, 24.2, 0.95, top(0.02, 0.05, 1.45, 0.8, 34), top(0.01, -0.02, 1.25, 0.65, 34)) },
    // or I turn away from it: the prints bend round the side
    { at: 25.15, ...DAY, sun: { ...SUN, area: 1.2, at: [0, 0, -0.25] }, build(g) { land(g, { seed: 6, thin: 0.7 }); thorn(g, path(-0.25), -0.006, -0.25, 1.0, 95);
        const L = [[-0.06, 0.45, 0], [0.07, 0.27, -0.15], [0.07, 0.08, -0.45], [0.23, -0.05, -0.5], [0.17, -0.24, 0], [0.28, -0.4, 0.15], [0.12, -0.55, 0.55], [0.14, -0.74, 0.3]];
        const f = trail(g, L.map(([dx, z, a], i) => [path(z) + dx, z, a, 25.17 + i * 0.06])); return { frame: f }; },
      cam: (t) => glide(t, 25.15, 0.75, top(0.06, -0.12, 1.75, 0.9, 34), top(0.08, -0.16, 1.65, 0.8, 34)) },
    // that is, I do not tread on the thorns: he walks on, from behind, placing his feet in the gaps
    { at: 25.9, ...DAY, sun: { ...SUN, area: 1.6, at: [0, 0, -0.6] }, build(g) { land(g, { seed: 8 }); inway(g, 0.55); const m = figure(g, { s: 0.52 });
        return { frame(t) { const z = 0.35 - (t - 25.9) * 0.5, x = path(z) - 0.07 * Math.sin((t - 25.9) * 4.4) * (1); m.position.set(x, 0, z); m.pose({ t, walk: 1, drop: 0.8, hands: [[-0.26, 0.77], [0.26, 0.77]], nod: 0.03 }); } }; },
      cam: (t) => glide(t, 25.9, 1.35, [0.1, 1.25, 2.0, 0, 0.42, -0.3, 34], [0.05, 1.15, 1.6, 0, 0.42, -0.7, 34]) },
    // he said: such is taqwa: nobody, the clear way shines gold between the thorns to a far house of prayer
    { at: 27.25, ...DAY, sun: { ...SUN, area: 4, at: [0, 0, -2] }, build(g) { land(g, { seed: 15 }); mosque(g, 0.25, 0.25, -8.6, 0.85, '#5a2a1e');
        const way = [...Array(44)].map((_, i) => { const z = 1.4 - i * 0.18, z1 = z - 0.13; return lay(g, [[path(z) - 0.06, z], [path(z) + 0.06, z], [path(z1) + 0.06, z1], [path(z1) - 0.06, z1]], '#f0a528', { y: 0.002, thick: 0.012, cut: 0.004, seed: i }); });
        return { frame(t) { way.forEach((w, i) => (w.visible = t > 27.7 + i * 0.035)); } }; },
      cam: (t) => glide(t, 27.25, 3.8, [0, 1.35, 2.4, 0, 0.15, -0.9, 38], [0, 2.5, 3.9, 0, 0.35, -2.2, 38]) },
  ],
};
