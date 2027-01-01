import * as R from '../engine/real.js';
import { FILM, LOOK, sky, man, css } from '../engine/x/sand.js';
import * as M from '../engine/x/p-mixed.js';
import { THREE, mix, ramp, inOut, clamp } from '../engine/base.js';

// one heart-shaped well in dry ground, cut in profile on the glass. Every phrase of the du'a raises its water by a course and wets one more ring of land
const CX = 0.12;
// courses of water (0 to 8) and wet metres of land, as the voice goes on
const key = (t, K) => { let v = K[0][1]; for (const [at, val, d = 0.7] of K) v = mix(v, val, inOut(ramp(t, at, d))); return v; };
const WATER = [[0, 0], [6.2, 0.85, 0.35], [9.1, 1.15], [11.05, 1.45], [12.5, 1.75], [13.25, 2.05], [15.0, 2.35], [17.0, 2.6], [18.1, 2.95], [20.75, 3.3], [22.25, 3.65], [23.65, 4.0], [27.1, 4.25], [29.0, 4.5], [31.4, 4.75], [32.4, 5.0], [33.9, 5.25], [36.1, 5.6], [38.1, 5.95], [40.3, 6.45], [43.0, 6.8], [45.6, 7.05], [48.9, 7.25], [52.9, 7.4], [56.2, 7.5]];
const WET = [[0, 0], [11.05, 0.07], [13.25, 0.12], [15.0, 0.17], [17.0, 0.23], [20.75, 0.29], [22.25, 0.34], [23.65, 0.4], [27.1, 0.46], [29.0, 0.52], [31.4, 0.6], [36.1, 0.7], [38.1, 0.78], [40.3, 0.88], [43.0, 1.05], [45.6, 1.2], [48.9, 1.35], [52.9, 1.5], [56.2, 1.65]];
const water = (t) => key(t, WATER), wet = (t) => key(t, WET);
const cam = (x, y, d) => [x, y, d, x, y, 0, 34];
const move = (t, a, d, from, to) => { const k = inOut(ramp(t, a, d)); return cam(mix(from[0], to[0], k), mix(from[1], to[1], k), mix(from[2], to[2], k)); };
const WIDE = [0, -0.28, 8.7];
const scene = (g, disc = null) => { sky(g, 'ash', { disc }); return M.heartWell(g, { cx: CX }); };
const drops = (g, w, times, { x = 0, from = 1.5, r = 0.05 } = {}) => { const list = times.map((at, i) => [M.sandDrop(g, r), at, x + CX + (typeof x === 'number' ? 0.13 * Math.sin(i * 2.4) * Math.min(1, i) : 0)]); return (t) => { let wave = 0; for (const [o, at, X] of list) { const k = (t - at + 0.55) / 0.55, y = mix(from, w.level(water(t)) + r, clamp(k) ** 2); o.visible = k > 0 && k < 1; o.position.set(X, y, 0.02); if (t > at) wave = Math.max(wave, Math.exp(-(t - at) * 2.2)); } return wave; }; };
// everything that has grown by second t: roots, grass, the spring tree
function life(g) {
  const grass = [...Array(34)].map((_, i) => { const side = i < 17 ? -1 : 1, x = CX + side * (0.66 + (i % 17) * 0.062 + 0.02 * Math.sin(i * 7)), p = M.pivot(g, x, -0.01, 0.005), h = 0.07 + 0.08 * M.hs(i, 3); for (const a of [-0.35, 0.05, 0.4]) M.bar(p, 0, 0, Math.sin(a) * h, Math.cos(a) * h, 0.011); return [p, Math.abs(x - CX)]; });
  const roots = M.lines(g, [[[1.08, -0.02], [1.02, -0.22], [0.92, -0.42], [0.88, -0.68], [0.76, -0.9]], [[1.08, -0.02], [1.18, -0.25], [1.16, -0.5], [1.26, -0.75]], [[1.02, -0.22], [0.86, -0.3], [0.79, -0.36]], [[0.92, -0.42], [1.02, -0.62], [1.0, -0.86]], [[1.12, -0.12], [1.32, -0.24], [1.45, -0.4]]], { w: 0.036, m: M.tone('#a79c8a') });
  const tree = M.sandTree(g, { x: 1.08, y: -0.02, h: 1.22, seed: 7 });
  return (t) => {
    const rim = wet(t) * 1.25;
    for (const [p, dist] of grass) { const k = inOut(clamp((rim + 0.5 - dist) / 0.35)) * ramp(t, 29, 1); p.visible = k > 0.01; p.scale.setScalar(Math.max(0.01, k)); p.rotation.z = 0.07 * Math.sin(t * 1.7 + dist * 9); }
    roots(inOut(ramp(t, 16.4, 3.5)));
    tree(0.16 * ramp(t, 15.1, 1) + 0.16 * ramp(t, 36.3, 2.5) + 0.68 * inOut(ramp(t, 42.9, 1.35)), 0.12 * ramp(t, 38.2, 1.5) + 0.88 * inOut(ramp(t, 43.6, 1.1)), inOut(ramp(t, 44.05, 0.8)), t);
  };
}

export default {
  real: true, ...FILM, glsl: M.quickSand(FILM.glsl), source: 'hamm-cut', voice: [0, 59.4], from: -0.6, to: 62.6, hookTo: 3.6, endAt: 59.55, css: css(96, 74),
  hook: 'أصابك ضيقٌ<br><em>أو همّ؟</em>', end: '<b>«ألا بذكر الله تطمئن القلوب»</b><p>حديث الدعاء رواه أحمد<br><small>الشيخ ابن عثيمين رحمه الله</small></p>',
  sfx: [[-0.6, 'wind', -33, 4.4], [3.6, 'sand', -31, 0.7], [6.15, 'drip', -24], [7.7, 'sand', -33, 0.7], [10.45, 'sand', -33, 0.8], [11.05, 'drip', -27], [12.55, 'drip', -29], [13.25, 'drip', -29], [15.0, 'drip', -27], [16.5, 'pour', -33, 1.4], [20.7, 'drip', -28], [22.3, 'drip', -29], [23.7, 'drip', -29], [27.0, 'river', -36, 3.6], [31.35, 'rain', -33, 3.8], [36.0, 'pour', -32, 1.6], [38.0, 'pour', -33, 1.4], [40.3, 'river', -31, 2], [42.9, 'leaves', -31, 2.4], [45.6, 'drip', -29], [48.6, 'wind', -28, 1.6], [50.4, 'leaves', -34, 4], [55.0, 'river', -37, 7]],
  caps: ['لأن@0.17 أسباب@0.40 الاكتئاب@0.84 والضيق@1.80 متنوعة@3.03', 'ولكن@4.00 هناك@5.58 شيء@5.86 واحد@6.18', 'وهو@8.14 أن@8.40 يقول@8.56 ما@8.90 جاءت@9.12 به@9.38 السنة@9.68', 'لا@11.04 إله@11.24 إلا@11.86 أنت@12.20', 'سبحانك@12.54 إني@13.22 كنت@13.54 من@13.86 الظالمين@14.04', 'هذه@14.97 واحدة@15.10', 'الثاني@16.16 أن@17.14 يقرأ@17.34 حديث@18.04', 'ابن@18.58 مسعود@19.02 رضي@19.38 الله@19.60 عنه@19.74', 'اللهم@20.39 إني@20.68 عبدك@20.96', 'ابن@22.11 عبدك@22.34 ابن@23.61 أمتك@23.78', 'ناصيتي@25.21 بيدك@25.72', 'ماضٍ@27.06 فيَّ@27.36 حكمك@27.56', 'عدلٌ@28.99 فيَّ@29.32 قضاؤك@29.56', 'أسألك@30.99 اللهم@31.40 بكل@31.82 اسمٍ@32.30 هو_لك@32.76', 'سمَّيت@33.88 به@34.32 نفسك@34.56', 'أو@35.74 أنزلته@35.84 في@36.28 كتابك@36.46', 'أو@37.66 علَّمته@37.76 أحدًا@38.20 من@38.54 خلقك@38.68', 'أو@39.80 استأثرت@39.90 به@40.36', 'في@40.64 علم_الغيب@40.82 عندك@41.36', 'أن@42.46 تجعل@42.56 القرآن@42.96 العظيم@43.50', 'ربيع@43.92 قلبي@44.32', 'ونور@45.58 صدري@45.96', 'وجلاء@47.11 حزني@47.70', 'وذهاب@48.79 همي@49.34 وغمي@49.80', 'وكلما@50.72 أكثر@51.34 الإنسان@51.82 من@52.30 ذكر@52.44 الله@52.66', 'ارتفعت@52.90 عنه@53.66 الهموم@53.92 والغموم@54.18', 'لقول@55.25 الله@55.46 تعالى:@55.70', '«ألا@56.18 بذكر@56.68 الله@57.18', 'تطمئن@58.28 القلوب»@58.78'],
  shots: [
    // worry has many causes: a bent man beside a dry heart-shaped well, winds of every sort crossing him
    { at: -0.6, ...LOOK,
      async build(g) {
        const w = scene(g, [0.4, 11, 8]), m = await man(g); m.root.position.set(-0.98, -0.01, 0.05); m.root.rotation.y = Math.PI / 2; m.root.scale.setScalar(0.74);
        const winds = [[0.5, 1.35, 0.5, 3], [1.5, 0.75, 0.9, 11], [2.7, 1.9, 0.4, 19]].map(([at, y, hgt, seed]) => ({ at, f: M.gust(g, { y, z: 0.1, len: 1.6, height: hgt, n: 260, seed }) }));
        return { frame(t) { w.set({ n: 0, t }); m.pose(t, { lean: 0.44 + 0.08 * ramp(t, 1.7, 1), nod: 0.4, wind: 0.5, L: [0.15, 0.62, 0.34], R: [-0.15, 0.62, 0.34] }); for (const a of winds) a.f(t, -2.4 + 2.6 * (t - a.at), t > a.at && t < a.at + 2.2 ? 1 : 0); } };
      },
      cam: (t) => move(t, -0.6, 4.2, [0, -0.22, 9.2], [0, -0.28, 8.7]) },
    // but there is one thing: a single drop falls into the dry bed
    { at: 3.7, ...LOOK,
      async build(g) {
        const w = scene(g), d = M.sandDrop(g, 0.075), splash = M.grainFlow(g, { n: 60, spread: 0.04, arc: 0.12, size: 0.009, seed: 5 });
        return { frame(t) { const hang = inOut(ramp(t, 5.0, 0.7)), fall = clamp((t - 6.0) / 0.24) ** 2, y = mix(mix(0.75, 0.22, hang), w.level(0.85) + 0.05, fall); d.visible = t < 6.24; d.position.set(CX, y, 0.03); d.scale.setScalar(0.6 + 0.4 * hang); w.set({ n: water(t), wave: Math.exp(-Math.max(0, t - 6.2) * 2) * (t > 6.2 ? 1 : 0), t }); splash(t, 6.2, 0.7, 0, [CX, w.level(0.9), 0.03], [CX - 0.36, w.level(1.1), 0.03]); } };
      },
      cam: (t) => move(t, 3.7, 4.2, [CX, -0.44, 5.6], [CX, -0.8, 3.5]) },
    // say what the Sunnah brought: bent as he is, he lifts his open hands, and the bed takes water
    { at: 7.75, ...LOOK,
      async build(g) {
        const w = scene(g, [0.4, 11, 8]), m = await man(g); m.root.position.set(-0.98, -0.01, 0.05); m.root.rotation.y = Math.PI / 2; m.root.scale.setScalar(0.74);
        const fall = drops(g, w, [9.1, 9.7, 10.15]);
        return { frame(t) { const up = inOut(ramp(t, 8.3, 0.8)); m.pose(t, { lean: mix(0.5, 0.26, up), nod: mix(0.4, -0.05, up), wind: 0.25, L: [0.14, mix(0.62, 1.2, up), mix(0.34, 0.46, up)], R: [-0.14, mix(0.62, 1.22, up), mix(0.34, 0.46, up)], palmL: [0, 1, 0.1], palmR: [0, 1, 0.1], curlL: 0.15, curlR: 0.15 }); w.set({ n: water(t), wave: fall(t), t }); } };
      },
      cam: (t) => move(t, 7.75, 2.8, [-0.12, -0.24, 8.0], [-0.1, -0.22, 7.4]) },
    // the first: there is no god but You; three drops, and a pool stands in the well
    { at: 10.5, ...LOOK,
      async build(g) { const w = scene(g), fall = drops(g, w, [11.05, 12.55, 13.25], { r: 0.07 }), l = life(g); return { frame(t) { w.set({ n: water(t), wet: wet(t), wave: fall(t), t }); l(t); } }; },
      cam: (t) => move(t, 10.5, 4.2, [CX, -0.5, 5.4], [CX, -0.62, 4.6]) },
    // that is one, and the second is the hadith: the ground turns wet and roots set out
    { at: 14.5, ...LOOK,
      async build(g) { const w = scene(g), fall = drops(g, w, [15.0, 17.0, 18.1]), l = life(g); return { frame(t) { w.set({ n: water(t), wet: wet(t), wave: fall(t) * 0.7, t }); l(t); } }; },
      cam: (t) => move(t, 14.5, 5.6, [0.12, -0.34, 7.6], [0.16, -0.36, 7.0]) },
    // Your servant, son of Your servant, son of Your maidservant: three courses, one after another; then the water lies still
    { at: 19.85, ...LOOK,
      async build(g) { const w = scene(g), fall = drops(g, w, [20.85, 22.3, 23.7], { r: 0.075 }), l = life(g); return { frame(t) { w.set({ n: water(t), wet: wet(t), wave: fall(t) * (1 - ramp(t, 24.8, 0.6)), t }); l(t); } }; },
      cam: (t) => move(t, 19.85, 5, [CX, -0.5, 5.2], [CX, -0.52, 4.9]) },
    // Your judgement runs through me and is just: the surface runs, then settles dead level against the stones
    { at: 26.5, ...LOOK,
      async build(g) { const w = scene(g), l = life(g), fall = drops(g, w, [27.15], { r: 0.06 }); return { frame(t) { fall(t); w.set({ n: water(t), wet: wet(t), wave: (t > 27.1 ? 1.2 : 0) * (1 - inOut(ramp(t, 28.9, 0.45))), t }); l(t); } }; },
      cam: (t) => move(t, 26.5, 4, [CX, -0.58, 3.9], [CX, -0.56, 3.5]) },
    // by every name that is Yours: drop follows drop, no writing anywhere
    { at: 30.45, ...LOOK,
      async build(g) { const w = scene(g), fall = drops(g, w, [31.4, 31.85, 32.35, 32.8, 33.35, 33.9, 34.35, 34.75], { from: 1.9, r: 0.055 }), l = life(g); return { frame(t) { w.set({ n: water(t), wet: wet(t), wave: fall(t), t }); l(t); } }; },
      cam: (t) => move(t, 30.45, 5, [0.08, -0.06, 7.6], [0.1, -0.2, 6.8]) },
    // sent down in Your book, taught to one of Your creation, or kept in the unseen: from above, from the side, from under the ground
    { at: 35.2, ...LOOK,
      async build(g) {
        const w = scene(g), l = life(g), above = M.grainFlow(g, { n: 240, spread: 0.035, arc: 0, size: 0.012, seed: 3 }), jar = M.pivot(g, -0.9, 0.42, 0.015), sideFlow = M.grainFlow(g, { n: 220, spread: 0.018, arc: 0.07, size: 0.014, seed: 8 });
        M.cutShape(jar, [[-0.09, -0.2], [0.09, -0.2], [0.17, -0.06], [0.16, 0.07], [0.07, 0.14], [0.055, 0.2], [0.09, 0.235], [-0.09, 0.235], [-0.055, 0.2], [-0.07, 0.14], [-0.16, 0.07], [-0.17, -0.06], [-0.09, -0.2]], { smooth: true }); M.lines(jar, [[[0.06, 0.19], [0.17, 0.2], [0.2, 0.1], [0.15, 0.02]]], { w: 0.032, taper: 0, m: M.tone() })(1);
        const hidden = M.lines(g, [[[CX - 1.1, -2.1], [CX - 0.8, -1.82], [CX - 0.55, -1.92], [CX - 0.3, -1.6], [CX - 0.08, -1.62], [CX - 0.02, -1.36], [CX, -1.18]], [[CX + 1.2, -2.0], [CX + 0.85, -1.72], [CX + 0.6, -1.86], [CX + 0.34, -1.58], [CX + 0.12, -1.6], [CX + 0.02, -1.36], [CX, -1.18]], [[CX + 0.1, -2.2], [CX - 0.06, -1.95], [CX + 0.07, -1.7], [CX - 0.03, -1.45], [CX, -1.18]]], { w: 0.032, taper: -0.2, m: M.tone('#d8d0c0') });
        return { frame(t) {
          const y = w.level(water(t)), a = t > 35.8 && t < 37.6, b = t > 37.75 && t < 39.7;
          above(t, 35.75, 0.6, a ? 1 : 0, [CX, 1.7, 0.02], [CX, y, 0.02]);
          const show = inOut(ramp(t, 37.5, 0.4)) * (1 - inOut(ramp(t, 39.5, 0.35))), tip = inOut(ramp(t, 37.75, 0.45)); jar.visible = show > 0.01; jar.scale.setScalar(Math.max(0.01, show)); jar.rotation.z = -1.75 * tip; sideFlow(t, 38.05, 0.6, b && tip > 0.8 ? 1 : 0, [-0.67, 0.43, 0.03], [-0.2, y, 0.03]);
          hidden(inOut(ramp(t, 39.85, 0.9)));
          w.set({ n: water(t), wet: wet(t), wave: a || b || (t > 40.3 && t < 41.8) ? 0.55 : 0, t }); l(t);
        } };
      },
      cam: (t) => move(t, 39.5, 1.2, [0.02, -0.42, 6.6], [CX, -0.82, 5.4]) },
    // make the Quran the spring of my heart and the light of my chest: the whole tree comes into leaf and flower, and the water turns pale
    { at: 42.2, ...LOOK,
      async build(g) { const w = scene(g), l = life(g); return { frame(t) { w.set({ n: water(t), wet: wet(t), pale: inOut(ramp(t, 45.5, 0.7)), wave: t > 45.5 && t < 47 ? 0.3 : 0, t }); l(t); } }; },
      cam: (t) => move(t, 45.0, 0.8, [0.3, -0.08, 7.9], [CX, -1.0, 4.0]) },
    // my sorrow cleared and my worry gone: the dark cloud over the well is blown off the glass
    { at: 46.65, ...LOOK,
      async build(g) {
        const w = scene(g), l = life(g), cloud = R.bills(g, 60, { map: R.puffMap(4), color: '#050306' }), away = M.gust(g, { y: 1.15, z: 0.2, len: 2.4, height: 0.9, n: 520, seed: 23 });
        return { frame(t) { const go = inOut(ramp(t, 48.85, 0.8)), part = ramp(t, 47.2, 0.8); for (let i = 0; i < 60; i++) { const d = go * (2.6 + 2.2 * M.hs(i, 5)); cloud.P.set([-0.75 + 1.5 * M.hs(i) + d + 0.05 * Math.sin(t + i), 0.78 + 0.55 * M.hs(i, 2) + go * 0.4 * M.hs(i, 7), 0.15], i * 3); cloud.D.set([0.42 + 0.3 * M.hs(i, 3), (0.9 - 0.25 * part) * (1 - ramp(t, 49.3, 0.5)), M.hs(i, 4) * 6 + t * 0.1, 0], i * 4); } cloud.up(); away(t, -2.4 + 5 * (t - 48.6), t > 48.6 && t < 50.2 ? 1 : 0); w.set({ n: water(t), wet: wet(t), pale: 1 - ramp(t, 47, 1), t }); l(t); } };
      },
      cam: (t) => move(t, 46.65, 4, [0.1, -0.1, 7.8], [0.1, -0.14, 7.4]) },
    // the more a man remembers Allah: he stands upright by the full well, and the dark lifts off him
    { at: 50.3, ...LOOK,
      async build(g) {
        const w = scene(g, [-0.3, 11, 8]), l = life(g), m = await man(g); m.root.position.set(-0.95, -0.01, 0.05); m.root.rotation.y = Math.PI / 2; m.root.scale.setScalar(0.74);
        const weight = R.bills(g, 40, { map: R.puffMap(4), color: '#050306' });
        return { frame(t) { const up = inOut(ramp(t, 50.7, 1.4)); m.pose(t, { lean: mix(0.3, -0.02, up), nod: mix(0.3, -0.14, up), wind: 0.4, L: [0.2, 0.9, 0.14], R: [-0.2, 0.9, 0.14] }); const lift = ramp(t, 52.9, 1.6); for (let i = 0; i < 40; i++) { const u = clamp(lift * 1.4 - M.hs(i, 6) * 0.4); weight.P.set([-0.95 + (M.hs(i) - 0.5) * 0.75 + u * 0.2 * Math.sin(i), 1.35 + 0.35 * M.hs(i, 2) + u * (1.6 + M.hs(i, 8)), 0.1], i * 3); weight.D.set([0.26 + 0.2 * M.hs(i, 3) + u * 0.2, 0.8 * (1 - u), M.hs(i, 4) * 6, 0], i * 4); } weight.up(); w.set({ n: water(t), wet: wet(t), t }); l(t); } };
      },
      cam: (t) => move(t, 50.3, 4.4, [-0.06, -0.24, 8.0], [-0.04, -0.2, 7.4]) },
    // truly in the remembrance of Allah hearts find rest: nobody, only still full water and the tree
    { at: 54.65, ...LOOK,
      async build(g) { const w = scene(g), l = life(g); return { frame(t) { w.set({ n: water(t), wet: wet(t), wave: 0.5 * (1 - inOut(ramp(t, 57.6, 0.9))), t }); l(t); } }; },
      cam: (t) => move(t, 54.65, 7.5, [CX, -0.4, 6.2], [0.16, -0.22, 8.2]) },
  ],
};
