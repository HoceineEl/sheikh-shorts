import * as R from '../engine/real.js';
import * as D from '../engine/x/deep.js';
import * as A from '../engine/x/a6.js';
import { heart } from '../engine/x/heart.js';
import { swim } from '../engine/x/crisp.js';
import { FILM, SEA, MACRO, specks, man, glide, ease, css } from '../engine/x/look.js';
import { hs } from '../engine/x/stone.js';
import { airBubble } from '../engine/x/p-deep-a.js';
import { THREE, mix, ramp } from '../engine/base.js';

// a man under water with a shrinking bubble of air. The gold light at the surface is the light of the Quran: the Book itself is seen only dry, on its stand, in the first shot
const S = R.smooth, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), fr = (v) => v - Math.floor(v);
const DEEP = { ...SEA, env: 0.16, exp: 1.42, fog: ['#02171f', 0.035], sun: { ...SEA.sun, az: -70, el: 64, power: 6, area: 2.6, at: [0, 0.4, 0] } };
const CLOSE = { ...DEEP, lens: 0.005, hand: 0.35, sun: { ...DEEP.sun, az: -60, el: 44, power: 4.5, area: 1.2 } };
const TOP = 2.2;

const sea = (g, { power = 0.5, ceil = 0.55, snow = {} } = {}) => {
  const w = D.water(g, { power }), r = D.rays(g, { x: 0, y: 4.5, z: -7, w: 14, h: 22, power: 0.3 }), c = ceil && D.ceiling(g, { y: TOP + 0.08, at: [0, -1], power: ceil, reach: 4 }), s = D.snow(g, { at: [0, 0.5, 0], area: [4, 4, 4], n: 340, size: 0.005, rise: 0.06, nearAt: [0, 0.6, 1.4], nearSize: 0.02, ...snow });
  return (t, k = 1, q = 1) => { w(t); r(t, k); c && c(t, q); s(t); };
};
// the warm light at the surface; frame(t, strength) and .p
async function light(g, { x = 0.12, y = TOP, z = -0.2 } = {}) {
  const o = new THREE.Group(); o.position.set(x, y, z); g.add(o); 
  const b = R.bills(o, 3, { glow: true, color: '#ffbe55' }), ry = D.rays(g, { x, y: y - 1.5, z: z - 0.25, w: 2.6, h: 3.2, color: '#ffb24a', power: 0.34, neck: 0.06, spread: 0.2 }), l = R.lamp(g, x + 0.2, y - 0.85, z + 0.5, { color: '#ffb861', power: 2.2, far: 3 });
  return { p: [x, y - 0.04, z], frame(t, k = 1) { o.position.y = y + 0.012 * Math.sin(t * 1.3); o.rotation.z = 0.06 * Math.sin(t * 0.9); [[0.2, 0.16], [0.75, 0.11], [1.7, 0.05]].forEach(([s, a], i) => { b.P.set([0, -0.08, 0], i * 3); b.D.set([s, a * k * (0.92 + 0.08 * Math.sin(t * 2 + i)), 0, 0], i * 4); }); b.up(); ry(t, k); l.intensity = 2.2 * k; } };
}
// a man floating upright, seen from behind; frame(t, [x, y, z], pose) ; head(), grip(side)
async function floater(g, { kick = 1 } = {}) {
  const q = new THREE.Group(); g.add(q); const m = await man(q, { robe: '#7d8587', barefoot: true }), legs = (t) => [[0.16 + 0.2 * kick * Math.sin(t * 1.7), 0.42 + 0.2 * kick * Math.sin(t * 1.7 - 1), 0.04], [0.16 - 0.2 * kick * Math.sin(t * 1.7), 0.42 - 0.2 * kick * Math.sin(t * 1.7 - 1), 0.04]], sw = swim(m, legs, { wave: 0.06 });
  m.root.position.y = -0.95; q.rotation.order = 'YXZ';
  const at = (o, v) => { g.updateMatrixWorld(true); o.localToWorld(v); return g.worldToLocal(v); };
  return { m, q, frame(t, p, pose = {}, { pitch = 0.08, yaw = 0 } = {}) { q.position.set(p[0], p[1] + 0.02 * Math.sin(t * 1.1), p[2]); q.rotation.set(-pitch, Math.PI + yaw, 0.05 * Math.sin(t * 0.8)); sw.set(t); m.pose(t, { wind: 0.8, L: [0.38, 1.12, 0.14], R: [-0.38, 1.12, 0.14], palmL: [0, -1, 0.2], palmR: [0, -1, 0.2], curlL: 0.25, curlR: 0.25, ...pose }); sw.feet(); },
    head: () => at(m.head, V(0, 0.13, -0.005)), grip: (i = 1) => at(m.hands[i], V(0, 0.085, 0.028)) };
}
// beads of light sliding along a path; frame(t, path(u), strength, speed)
function beads(g, n = 26, size = 0.016) {
  const b = R.bills(g, n, { glow: true, color: '#ffc566' });
  return (t, path, k = 1, speed = 0.2) => { for (let i = 0; i < n; i++) { const u = fr(i / n + hs(i, 3) * 0.02 + t * speed); b.P.set(path(u), i * 3); b.D.set([size * (0.5 + hs(i, 5)), k * Math.sin(Math.PI * u), 0, 0], i * 4); } b.up(); };
}
// the golden cord from the light down to a point, a little slack, with its tail below
const tie = (a, b, t, sag = 0.05, tail = 0.3) => (u) => { if (u > 0.82) { const k = (u - 0.82) / 0.18; return [b.x + 0.035 * k * Math.sin(t * 2), b.y - tail * k, b.z + 0.02 * k]; } const k = u / 0.82, w = Math.sin(Math.PI * k) * sag; return [mix(a[0], b.x, k) + w * Math.sin(t * 1.4 + k * 4), mix(a[1], b.y, k), mix(a[2], b.z, k) + w * Math.cos(t * 1.1 + k * 3)]; };
const rope = (g, r = 0.009) => D.cord(g, { r, glow: 0.45, seg: 260, turns: 90, hairs: 120 });
const UP = { R: [-0.24, 1.86, 0.22], palmR: [0.9, 0, 0.3], curlR: 0.82, nod: -0.25 };

export default {
  source: 'XOYlGJnMpZA', voice: [0, 28.86], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, to: 32.2, hookTo: 2.5, endAt: 29.2, hook: 'راه غذاءٌ<br><em>وزاد</em>', end: '<b>«زادٌ نتزوّده يوميًا»</b><p>الشيخ فريد الأنصاري رحمه الله</p>', ref: '',
  caps: ['تلاوة@0 ديال@0.54 الكتاب@0.66 أيها@1.06 المؤمنون@1.34', 'راه@1.88 غذاء@2.52 وزاد@3.08', 'زاد@4.55 نتزوّده@5.04 يوميًا@5.98', 'واللي@6.62 قطع@7.24 الزاد@7.52', 'راه@8.04 قطع@8.52 الهواء@8.9', 'والأكسجين@9.34 على@10.1 نفسه@10.22', 'فهو@10.92 إذن@11.24 مشرفٌ@11.64', 'على@12.4 الاختناق@12.66', 'والاختناق@13.38 حينما@14.18 يختنق@14.7 قلبه@15.26', 'وتنقطع@16.16 عنه@17.36', 'حقائق@17.56 الإيمان@18.04 والعياذ@18.34 بالله@18.62', 'ولذلك@19.06 صمام@19.46 الأمان@20.3', 'ديال@21.26 الإنسان@21.54 المسلم@21.96', 'باش@22.32 يبقى@22.5 شادّ@22.76 الطريق@23.02', 'أن@23.8 لا@23.9 ينقطع@24.04', 'عن@24.6 تلاوة@24.78 القرآن@25.26', 'أيّ@26.46 ظرفٍ@26.7 من@27.1 الظروف@27.28', 'أيّ@27.97 ظرفٍ@28.1 من@28.4 الظروف@28.54'],
  real: true, ...FILM, css: css(92, 82),
  sfx: [[-0.6, 'sea', -33, 12], [2, 'drip', -29], [4.6, 'swish', -31], [7.4, 'whoosh', -30], [8.6, 'drip', -30], [11, 'sea', -36, 20], [13.4, 'heart', -27, 3], [16.4, 'wind', -40, 2.6], [19.2, 'swish', -30], [22.5, 'cloth', -25], [24, 'swish', -31], [26.4, 'wind', -31, 2.5], [27.9, 'sea', -32, 4]],
  shots: [
    // reading the Book, O believers: the open Book on its stand, dry, in lamp light; a page turns
    { at: -9, ...MACRO, env: 0.14, exp: 1.5, sun: { ...MACRO.sun, power: 2.2 },
      async build(g) { R.add(g, new THREE.PlaneGeometry(6, 6).rotateX(-Math.PI / 2), await R.scan('dark_wood', 0.7, { color: '#5a4636', metalness: 0 })).receiveShadow = true; await A.rahle(g, { x: 0, y: 0, z: 0, s: 1.15 }); const b = await A.openBook(g, { y: 0.35, z: 0, tilt: 0.28, s: 1.1, seed: 4 }), a = specks(g, { color: '#ffd9a0', n: 120 }); R.lamp(g, 0.35, 0.95, 0.25, { color: '#ffb45a', power: 2.4, far: 2.6 }); return { frame(t) { a(t); b.turn(ease(ramp(t, 0.3, 1.2))); } }; },
      cam: (t) => glide(t, -0.6, 2.5, [0.34, 1.0, 0.95, 0, 0.36, -0.05, 38], [0.2, 0.9, 0.78, 0, 0.34, -0.05, 38]) },
    // it is food and provision: a man hangs in deep water under one warm light, his air round his head
    { at: 1.8, ...DEEP,
      async build(g) { const s = sea(g), b = await light(g), f = await floater(g), a = airBubble(g);
        return { frame(t) { s(t); b.frame(t, 0.9 + 0.35 * ease(ramp(t, 1.7, 1.6))); f.frame(t, [0, 0, 0], { nod: -0.22, R: [-0.4, 1.2, 0.24] }); a(t, f.head().toArray(), 0.27, 1); } }; },
      cam: (t) => glide(t, 1.8, 2.8, [1.3, 0.2, 3.9, 0, 1.08, -0.1, 46], [0.6, 0.55, 3.1, 0, 1.22, -0.1, 46]) },
    // provision we take every day: a golden cord comes down from the light into his hand, light sliding down it
    { at: 4.5, ...DEEP,
      async build(g) { const s = sea(g), b = await light(g), f = await floater(g), a = airBubble(g), c = rope(g), bd = beads(g, 30, 0.018);
        return { frame(t) { s(t); b.frame(t, 1.1); f.frame(t, [0, 0, 0], UP); a(t, f.head().toArray(), 0.27); const p = tie(b.p, f.grip(), t, 0.04); c.path(p); bd(t, (u) => { const v = p(u * 0.82); return [v[0], v[1], v[2] + 0.018]; }, 1, 0.34); } }; },
      cam: (t) => glide(t, 4.5, 2.2, [1.05, 0.65, 2.25, 0.12, 1.26, -0.1, 46], [0.8, 0.8, 1.9, 0.14, 1.27, -0.1, 46]) },
    // and whoever cuts the provision: his fingers open and the cord slides up out of them
    { at: 6.62, ...CLOSE,
      async build(g) { const s = sea(g, { ceil: 0.4 }), b = await light(g), f = await floater(g), c = rope(g); f.frame(7.2, [0, 0, 0], UP); this.c = f.grip().toArray();
        return { frame(t) { s(t); b.frame(t, 1); const o = ease(ramp(t, 7.15, 0.35)); f.frame(t, [0, 0, 0], { ...UP, curlR: mix(0.82, 0.12, o), R: [-0.24 - 0.05 * o, 1.86 - 0.07 * o, 0.22] }); const h = f.grip(), up = ease(ramp(t, 7.35, 0.9)); const end = V(h.x - 0.05 * up, h.y + 0.55 * up, h.z + 0.07 * o * (1 - up) - 0.05 * up); c.path(tie(b.p, end, t, 0.03 + 0.05 * up, 0.28)); } }; },
      cam(t) { const [x, y, z] = this.c, p = ease(ramp(t, 6.62, 1.5)); return [x + mix(0.62, 0.52, p), y + mix(-0.02, 0.1, p), z + mix(0.5, 0.42, p), x - 0.01, y + mix(0.03, 0.12, p), z, 36]; } },
    // he has cut the air and oxygen from himself: the bubble about his head draws in and lets its air escape
    { at: 8.04, ...CLOSE,
      async build(g) { const s = sea(g, { ceil: 0.4 }), b = await light(g), f = await floater(g), a = airBubble(g), bb = D.bubbles(g, { n: 70, h: 1.3, r: 0.02, wide: 0.11, speed: 0.75 });
        return { frame(t) { s(t); b.frame(t, mix(0.9, 0.55, ramp(t, 8.4, 2.4))); f.frame(t, [0, 0, 0], { nod: -0.05, R: [-0.4, 1.2, 0.2] }); const h = f.head(), r = mix(0.27, 0.185, ease(ramp(t, 8.4, 2.4))); a(t, h.toArray(), r); bb(t, S(8.4, 8.9, t), [h.x, h.y + r, h.z]); } }; },
      cam: (t) => glide(t, 8.04, 2.9, [0.75, 1.05, 1.9, 0, 0.82, 0, 34], [0.5, 0.95, 1.5, 0, 0.8, 0, 34]) },
    // so he is close to suffocating: he sinks, arms loose, away from the light
    { at: 10.92, ...DEEP, exp: 1.35,
      async build(g) { const s = sea(g, { power: 0.38, ceil: 0.3 }), b = await light(g), f = await floater(g, { kick: 0.4 }), a = airBubble(g), bb = D.bubbles(g, { n: 36, h: 1.6, r: 0.016, wide: 0.08, speed: 0.6 });
        return { frame(t) { s(t, 0.7); b.frame(t, 0.4); const p = ramp(t, 10.92, 2.5); f.frame(t, [0, -0.75 * p, 0], { nod: 0.3, lean: 0.16, L: [0.46, 1.16, 0.2], R: [-0.3, 1.74, 0.26], palmL: [0, -0.4, 1], palmR: [0.3, 0, 1], curlL: 0.15, curlR: 0.15 }, { pitch: 0.05, yaw: 0.3 * p }); const h = f.head(), r = mix(0.19, 0.15, p); a(t, h.toArray(), r, 0.9); bb(t, 1, [h.x, h.y + r, h.z]); } }; },
      cam: (t) => glide(t, 10.92, 2.5, [0.5, 1.75, 2.0, 0, 0.35, 0, 40], [0.2, 2.15, 2.2, 0, -0.15, 0, 40]) },
    // and suffocation is when his heart suffocates: the heart alone in dark water, its air closing round it, its beat slowing
    { at: 13.38, ...CLOSE, env: 0.2, exp: 1.4, sun: { ...CLOSE.sun, az: -40, el: 36, power: 3.6, at: [0, 0, 0] },
      async build(g) { const s = sea(g, { power: 0.34, ceil: 0, snow: { at: [0, 0, 0], area: [1.6, 1.8, 1.4], n: 240, size: 0.003, nearAt: [0, 0, 0.6], nearSize: 0.012 } }), h = heart(g, { s: 0.1, y: -0.035, tone: '#a4574a' }), a = airBubble(g), bb = D.bubbles(g, { n: 24, h: 0.6, r: 0.008, wide: 0.05, speed: 0.4 }), l = R.lamp(g, 0.5, 0.5, 0.4, { color: '#9fdcea', power: 1.4, far: 2 });
        return { frame(t) { s(t, 0.5); const p = ramp(t, 13.5, 2.4), r = mix(0.27, 0.185, ease(p)); h.frame(t < 14.7 ? t : 14.7 + (t - 14.7) * 0.55, { beat: mix(1, 0.45, p), spots: 0.1 * p }); a(t, [0, 0, 0], r, 0.9); bb(t, 1 - 0.5 * p, [0, r, 0]); l.intensity = 1.4 * (1 - 0.45 * p); } }; },
      cam: (t) => glide(t, 13.38, 2.8, [0.18, 0.1, 1.35, 0, 0, 0, 34], [0, 0.03, 1.12, 0, 0, 0, 34]) },
    // the truths of faith are cut off from him, God forbid: small lights leave him and rise away in the dim water
    { at: 16.16, ...DEEP, exp: 1.25, bloom: 0.12,
      async build(g) { const s = sea(g, { power: 0.3, ceil: 0.22 }), b = await light(g), f = await floater(g, { kick: 0.25 }), a = airBubble(g), bd = beads(g, 44, 0.027);
        return { frame(t) { s(t, 0.45); b.frame(t, 0.22); const p = ramp(t, 16.16, 2.9); f.frame(t, [0, -0.2 - 0.4 * p, 0], { nod: 0.4, lean: 0.18, L: [0.36, 1.3, 0.24], R: [-0.34, 1.36, 0.24] }); const h = f.head(); a(t, h.toArray(), 0.15, 0.7); bd(t, (u) => [h.x + (u * 0.75) * Math.sin(u * 5 + Math.floor(u * 40)) * 0.7, h.y - 0.35 + u * 1.9, h.z - 0.1 + 0.25 * Math.cos(u * 9)], 0.85 * (1 - S(18.2, 19.05, t)), 0.17); } }; },
      cam: (t) => glide(t, 16.16, 2.9, [-0.8, 0.5, 3.0, 0, 0.35, 0, 42], [-0.45, 0.65, 3.4, 0, 0.35, 0, 42]) },
    // that is why the safety valve of a Muslim: the light brightens and lets the golden cord down to him
    { at: 19.06, ...DEEP,
      async build(g) { const s = sea(g, { ceil: 0.5 }), b = await light(g), f = await floater(g, { kick: 0.4 }), a = airBubble(g), c = rope(g), bd = beads(g, 24, 0.018);
        return { frame(t) { s(t); b.frame(t, mix(0.35, 1.25, ease(ramp(t, 19.1, 1.2)))); const r = ease(ramp(t, 20.4, 1.6)); f.frame(t, [0, -0.15, 0], { nod: mix(0.3, -0.25, r), L: [0.38, 1.12, 0.14], R: [mix(-0.36, -0.24, r), mix(1.2, 1.84, r), mix(0.24, 0.22, r)], curlR: 0.12, palmR: [0.9, 0, 0.3] }); a(t, f.head().toArray(), 0.16, 0.85); const h = f.grip(), d = ease(ramp(t, 19.3, 2.6)); const end = V(h.x + 0.02, mix(TOP - 0.35, h.y + 0.03, d), h.z); const p = tie(b.p, end, t, 0.07 * (1 - 0.6 * d), 0.2); c.path(p); bd(t, (u) => p(u * 0.82), 1, 0.4); } }; },
      cam: (t) => glide(t, 19.06, 3.3, [-1.15, 0.6, 2.7, 0.08, 1.15, 0, 42], [-0.8, 0.85, 2.2, 0.1, 1.15, 0, 42]) },
    // so that he stays holding to the path: his fingers close round the cord
    { at: 22.32, ...CLOSE,
      async build(g) { const s = sea(g, { ceil: 0.45 }), b = await light(g), f = await floater(g, { kick: 0.4 }), c = rope(g), bd = beads(g, 20, 0.014); f.frame(23, [0, -0.15, 0], UP); this.c = f.grip().toArray(); const H = V(...this.c);
        return { frame(t) { s(t); b.frame(t, 1.2); const k = ease(ramp(t, 22.4, 0.65)); f.frame(t, [0, -0.15, 0], { ...UP, curlR: mix(0.1, 0.85, k), R: [-0.24 - 0.05 * (1 - k), 1.86, 0.22] }); const p = tie(b.p, V(H.x, H.y, H.z), t, 0.015, 0.28); c.path(p); bd(t, (u) => { const v = p(u * 0.8); return [v[0], v[1], v[2] + 0.016]; }, 0.9, 0.45); } }; },
      cam(t) { const [x, y, z] = this.c, p = ease(ramp(t, 22.32, 1.5)); return [x + mix(0.55, 0.46, p), y + mix(0.12, 0.04, p), z + mix(0.46, 0.4, p), x - 0.01, y + 0.02, z, 34]; } },
    // and does not stop reading the Quran: hand over hand up the cord, and his air fills again
    { at: 23.8, ...DEEP, exp: 1.48,
      async build(g) { const s = sea(g, { ceil: 0.6 }), b = await light(g), f = await floater(g, { kick: 1.3 }), a = airBubble(g), c = rope(g), bd = beads(g, 30, 0.018);
        return { frame(t) { s(t); b.frame(t, 1.3); const p = ramp(t, 23.8, 2.6), w = (t - 23.8) * 4.4, l = 0.5 + 0.5 * Math.sin(w); f.frame(t, [0, -0.25 + 0.62 * p, 0], { nod: -0.25, L: [0.06, 1.6 + 0.22 * l, 0.3], R: [-0.12, 1.82 - 0.22 * l, 0.28], palmL: [-0.9, 0, 0.3], palmR: [0.9, 0, 0.3], curlL: 0.82, curlR: 0.82 }); a(t, f.head().toArray(), mix(0.17, 0.29, ease(p))); const hi = f.grip(l > 0.5 ? 0 : 1), lo = f.grip(l > 0.5 ? 1 : 0); const path = (u) => { if (u < 0.7) { const k = u / 0.7; return [mix(b.p[0], hi.x, k), mix(b.p[1], hi.y, k), mix(b.p[2], hi.z, k)]; } if (u < 0.82) { const k = (u - 0.7) / 0.12; return [mix(hi.x, lo.x, k), mix(hi.y, lo.y, k), mix(hi.z, lo.z, k)]; } const k = (u - 0.82) / 0.18; return [lo.x + 0.05 * k * Math.sin(t * 2), lo.y - 0.55 * k, lo.z]; }; c.path(path); bd(t, (u) => path(u * 0.7), 1, 0.45); } }; },
      cam: (t) => glide(t, 23.8, 2.6, [-2.2, 0.7, 1.7, 0.05, 1.05, 0, 42], [-1.8, 1.05, 1.45, 0.05, 1.35, 0, 42]) },
    // in any circumstance at all: the surface is torn by a storm, and below it he holds, breathing, the light unmoved
    { at: 26.4, ...DEEP, exp: 1.4,
      async build(g) { const s = sea(g, { ceil: 0.9 }), b = await light(g), f = await floater(g, { kick: 0.35 }), a = airBubble(g), c = rope(g), bd = beads(g, 30, 0.018), B = [-1.3, -0.5, 0.75, 1.5].map((x, i) => [x, D.bubbles(g, { n: 80, h: 0.9, r: 0.018, wide: 0.28, speed: 1.6 + 0.2 * i })]);
        return { frame(t) { const fl = Math.max(0, Math.sin(t * 5.3) * Math.sin(t * 2.1)) ** 2; s(t * 2.2, 0.7 + fl, 0.7 + 1.1 * fl); b.frame(t, 1.25); B.forEach(([x, e], i) => e(t, S(26.4, 26.9, t), [x + 0.2 * Math.sin(t * 2 + i), TOP - 0.85, -0.5 - 0.3 * (i % 2)])); f.frame(t, [0.015 * Math.sin(t * 2), 0.05, 0], { nod: -0.18, L: [0.06, 1.62, 0.3], R: [-0.12, 1.84, 0.28], palmL: [-0.9, 0, 0.3], palmR: [0.9, 0, 0.3], curlL: 0.82, curlR: 0.82 }); a(t, f.head().toArray(), 0.29); const hi = f.grip(1), lo = f.grip(0); const path = (u) => { if (u < 0.7) { const k = u / 0.7; return [mix(b.p[0], hi.x, k), mix(b.p[1], hi.y, k), mix(b.p[2], hi.z, k)]; } if (u < 0.82) { const k = (u - 0.7) / 0.12; return [mix(hi.x, lo.x, k), mix(hi.y, lo.y, k), mix(hi.z, lo.z, k)]; } const k = (u - 0.82) / 0.18; return [lo.x + 0.07 * k * Math.sin(t * 2), lo.y - 0.55 * k, lo.z]; }; c.path(path); bd(t, (u) => path(u * 0.7), 1, 0.4); } }; },
      cam: (t) => glide(t, 26.4, 5.8, [-2.1, 0.5, 1.8, 0.05, 1.1, 0, 44], [-1.9, 0.2, 3.2, 0, 1.08, 0, 46]) },
  ],
};
