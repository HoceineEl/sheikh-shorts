import * as R from '../engine/real.js';
import * as X from '../engine/x/a6.js';
import * as D from '../engine/x/deep.js';
import { swim, woven } from '../engine/x/crisp.js';
import { phone, mosque } from '../engine/x/a10.js';
import { jamaah } from '../engine/x/salah.js';
import { THREE, mix, ramp, inOut, clamp } from '../engine/base.js';
import { key } from '../engine/kit.js';

// the night is a deep sea: he sinks through it asleep. Gold is only ever the rescue: Isha, Fajr and the cord between them
const V = (x, y, z) => new THREE.Vector3(x, y, z), ease = (p) => p * p * (3 - 2 * p), hs = (i, k) => { const s = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return s - Math.floor(s); };
const MOON = { az: -105, el: 58, power: 5.5, color: '#86dfe8', area: 3, at: [0, 0, 0], soft: 0.03 };
const KEY = { az: 58, el: 60, power: 7.5, color: '#8fe6ee', area: 3, at: [0, 0.3, 0], soft: 0.03 };
const DEEP = { sky: 'qwantani_moonrise_puresky', bg: '#010507', env: 0.1, exp: 1.25, lens: 0.008, con: 1.26, sat: 1.12, vignette: 0.55, bloom: 0.13, fog: ['#02141a', 0.045], sun: MOON, hand: 0.6, ao: 0.25, caustic: 0.7 };
const wool = async (c = '#3d474e') => { const m = await R.fabric(c, 'cotton_jersey', 2.2); m.roughness = 0.72; m.sheen = 1; m.sheenColor = new THREE.Color('#5f8f98'); m.sheenRoughness = 0.38; return m; };
const blanket = async () => woven(await wool('#66767e'), 2, 2.5);
const man = (g, o = {}) => R.person(g, { who: 'man', head: 'bare', headColor: '#59646a', robe: '#333d44', sash: '#20272c', seed: 5, detail: 1, barefoot: true, ...o });

// asleep on his back in open water, a blanket lifting off him as he sinks
async function sleeper(g, from, to, { reach } = {}) {
  const q = new THREE.Group(); g.add(q); q.rotation.set(0.1, 0, 0.98); const turn = new THREE.Group(); turn.rotation.y = 2.0; q.add(turn);
  const m = await man(turn), sw = swim(m, (t) => [[0.62 + 0.07 * Math.sin(t * 0.9), 1.05 + 0.1 * Math.sin(t * 0.8 + 1), 0.06], [0.16 + 0.06 * Math.sin(t * 0.8 + 2), 0.55 + 0.1 * Math.sin(t * 0.7), 0.05]], { wave: 0.045 }); sw.set(from); m.root.position.y = -0.95; q.updateMatrixWorld(true);
  const w = (x, y, z) => turn.localToWorld(V(x, y - 0.95, z));
  const caps = [[w(0, 0.95, 0), w(0, 1.32, 0), 0.215], [w(-0.12, 1.36, 0), w(0.12, 1.36, 0), 0.15], ...[0, 1].flatMap((i) => [[w(...sw.at(i, 0.86)), w(...sw.at(i, 0.47)), 0.17], [w(...sw.at(i, 0.47)), w(...sw.at(i, 0.1)), 0.17]]), [w(0, 1.62, 0), w(0, 1.7, 0), 0.135]];
  const c = D.cloth(g, await blanket(), { nx: 50, ny: 64, fine: 3, size: [2, 2.5], fringe: 70, from, to, caps,
    place: (u, v) => { const p = w((u - 0.5) * 2.0, 1.34 - v * 2.5, 0.27 + 0.03 * Math.sin(u * 23) + 0.03 * Math.sin(v * 17 + u * 5)); return [p.x, p.y, p.z]; },
    pin: (u, v) => { const p = w((u - 0.5) * 0.62, 1.34 - v * 1.5, 0.23 + 0.02 * Math.sin(u * 40)); return (v < 0.001 && Math.abs(u - 0.5) < 0.3) || (Math.abs(v - 0.5) < 0.009 && Math.abs(u - 0.5) < 0.12) ? [p.x, p.y, p.z] : null; },
    flow: (x, y, z, t) => [0.34 * Math.sin(y * 1.9 + t * 0.7) + 0.2 * Math.sin(z * 3 + t * 1.3) + 0.12, 0.62 + 0.3 * Math.sin(x * 2.3 + t * 0.9), 0.3 * Math.sin(x * 2.1 - t * 0.8) + 0.16] });
  return { q, m, w, frame(t) {
    const r = reach ? reach(t) : 0, d = 0.03 * Math.sin(t * 0.9); sw.set(t);
    m.pose(t, { wind: 0.7, walk: 0.5, phase: 0.7 + 0.12 * Math.sin(t * 0.8), look: 0.35, lean: -0.1, nod: -0.24 + 0.03 * Math.sin(t * 0.6), L: [0.5, 1.2 + d, 0.36], R: [mix(-0.46, -0.2, r), mix(1.02 - d, 1.72, r), mix(0.42, 0.42, r)], curlL: 0.3, curlR: mix(0.32, 0.1, r), palmL: [-0.4, 0.2, -1], palmR: [0.4, 0.2, -1] }); sw.feet(); c.at(t);
  } };
}

// both hands on the cord, rising; his cloak streams below him
async function climber(g, from, to, { speed = 1.15 } = {}) {
  const q = new THREE.Group(); g.add(q); q.rotation.set(0.05, 2.55, -0.08); const m = await man(q), sw = swim(m, (t) => [[0.75 + 0.12 * Math.sin(t * 1.1), 1.2 + 0.12 * Math.sin(t * 1.1 + 0.8), 0.04], [-0.12 + 0.12 * Math.sin(t * 1.1 + 2.4), 0.35 + 0.14 * Math.sin(t * 1.1 + 3), 0.04]], { wave: 0.05 }), w = (x, y, z) => q.localToWorld(V(x, y, z)); q.updateMatrixWorld(true);
  const caps = [[w(0, 0.95, 0), w(0, 1.3, 0), 0.215], [w(-0.13, 1.37, 0), w(0.13, 1.37, 0), 0.15], [w(0, 0.95, 0), w(0, 0.1, 0), 0.215]];
  const c = D.cloth(g, await blanket(), { nx: 48, ny: 60, fine: 3, size: [2, 2.5], fringe: 60, from, to, caps,
    place: (u, v) => { const a = (u - 0.5) * 2.5, p = w(Math.sin(a) * (0.42 + v * 0.42), 1.46 - v * 1.75, -Math.cos(a) * (0.36 + v * 0.38)); return [p.x, p.y, p.z]; },
    pin: (u, v) => { if (v > 0.001) return null; const a = (u - 0.5) * 2.1, k = 1 + 0.09 * Math.sin(u * 62), p = w(Math.sin(a) * 0.235 * k, 1.46, -Math.cos(a) * 0.175 * k); return [p.x, p.y, p.z]; },
    flow: (x, y, z, t) => [0.5 * Math.sin(y * 2.2 + t * 1.1) + 0.2, -speed + 0.3 * Math.sin(x * 3 + t), 0.45 * Math.sin(y * 1.7 - t * 0.9) + 0.3] });
  return { q, m, w, at: [-0.06, 2.0, 0.24], frame(t) { sw.set(t); m.pose(t, { wind: 0.9, walk: 0.35, phase: 0.5 + 0.2 * Math.sin(t), lean: 0.02, nod: -0.34, L: [0.04, 1.74, 0.29], R: [-0.07, 1.93, 0.25], curlL: 0.85, curlR: 0.88, palmL: [-0.7, 0, 0.7], palmR: [0.7, 0, 0.7] }); sw.feet(); c.at(t); } };
}

const grab = (k) => [mix(0.05, 0.95, k), mix(0.14, 0.8, k), mix(0.16, 0.86, k), mix(0.2, 0.9, k), mix(0.26, 0.96, k)];

// a hand from below closes on the cord
async function gripShot(g, seed, two) {
  const o = { robe: '#46525a', skin: '#8a6552', len: 0.6, cloth: 'cotton_jersey', seed }, h = await X.arm(g, 'right', o), h2 = two && (await X.arm(g, 'left', o)), c = D.cord(g, { r: 0.0125, glow: 0.2, seg: 260, turns: 30, hairs: 900 });
  const lit = R.lamp(g, 0.02, 0.24, 0.07, { color: '#ffb354', power: 0.5, far: 1.4 }), lit2 = R.lamp(g, -0.05, -0.2, 0.1, { color: '#ffa040', power: 0.18, far: 1 });
  return (t, k, k2 = 0) => {
    const sway = 0.012 * Math.sin(t * 1.1) * (1 - k);
    c.path((u) => { const y = (u - 0.5) * 1.1; return [sway * (1 - y) + 0.006 * Math.sin(y * 7 + t), y, 0.004 * Math.sin(y * 9 - t)]; }, t * 0.05); c.mat.emissiveIntensity = 0.12 + 0.2 * k;
    X.grip(h, [mix(0.075, 0.008, k), mix(-0.07, 0, k), mix(-0.05, -0.006, k)], [-0.94, 0.33, 0.04], [0.12, -0.06, 0.99], grab(k)); lit.intensity = 0.04 + 0.05 * k;
    if (h2) X.grip(h2, [mix(-0.11, -0.008, k2), mix(-0.2, -0.125, k2), mix(-0.05, -0.006, k2)], [0.94, 0.33, 0.04], [-0.12, -0.06, 0.99], grab(k2)); lit2.intensity = 0.02 + 0.04 * k2;
  };
}

// the ring of the night: twenty four lanterns on one great wheel
async function ring(g, view = 1) {
  const o = new THREE.Group(); g.add(o); const metal = await R.scan('rusty_metal_02', 0.6, { color: '#8fa0a4' }), T = (r, k) => R.add(o, new THREE.TorusGeometry(r, k, 20, 260), metal);
  T(5, 0.13); T(5.42, 0.05); T(4.3, 0.045); for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.2832, b = R.add(o, new THREE.BoxGeometry(i % 2 ? 0.05 : 0.1, i % 2 ? 0.34 : 1.1, 0.08), metal, 4.86 * Math.cos(a), 4.86 * Math.sin(a), 0); b.rotation.z = a - Math.PI / 2; }
  const L = []; for (let i = 0; i < 24; i++) { const a = -Math.PI / 2 + ((i + 0.5) / 24) * Math.PI * 2; L.push(await D.lantern(o, { x: 5 * Math.cos(a), y: 5 * Math.sin(a) - 0.6, z: 0.3, size: 1.15, light: false, halo: 1.3, view })); }
  const G = [-0.9, 0.9, 2.24, 4.04].map((a) => R.lamp(o, 4.6 * Math.cos(a), 4.6 * Math.sin(a), 1.2, { color: '#ffa850', power: 0, far: 6 }));
  return Object.assign((t, n) => { L.forEach((f, i) => f(t, ease(clamp((n - i) * 0.7)))); G.forEach((l, i) => (l.intensity = 13 * clamp((n - i * 6) / 6))); }, { o });
}
const sea = (g, o = {}) => { const a = D.water(g, o.water), b = D.rays(g, { x: 0, y: 5, z: -9, w: 17, h: 26, power: 0.34, ...o.rays }), c = D.snow(g, { ...o.snow }); return (t, k = 1) => { a(t); b(t, k); c(t); }; };

export default {
  real: true, fine: true, crisp: true, sharp: 0.45, grain: 0.02, spp: 14, source: '2FJ8KrtGs3o', voice: [0, 46.1], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, to: 49.2, hookTo: 2.9, endAt: 46,
  hook: 'قيامُ ليلةٍ<br><em>بصلاتين؟</em>', end: '<b>«يصلي هاتين الصلاتين في جماعة»</b><p>الشيخ عبدالسلام الشويعر</p>', ref: '',
  css: '.shade{background:linear-gradient(180deg,transparent 62%,rgba(0,5,8,.5) 84%,rgba(0,5,8,.72))}.cap{top:1440px;font-size:58px;font-weight:800;line-height:1.5;text-shadow:0 2px 14px rgba(0,8,12,.95)}.hook{font-size:88px;top:230px;text-shadow:0 0 36px rgba(0,20,28,.9)}.end{background:rgba(0,8,12,.6)}.end b{font-size:84px}.end p{font-size:46px;color:#b9d6da}',
  sfx: [[-0.6, 'splash', -30], [-0.6, 'sea', -36, 24], [3.4, 'cloth', -28], [12.6, 'fire', -31, 1.6], [14.6, 'fire', -33, 1.8], [16.45, 'fire', -31, 1], [20.6, 'fire', -31, 2.8], [25.9, 'cloth', -27], [27.9, 'night', -36, 5.6], [33.6, 'sea', -34, 9], [39.2, 'cloth', -28], [44.7, 'sea', -31, 4.5]],
  caps: ['اعلم@0 أنّ@.18 من@.4 فضل@.54 الله@.8', 'الواسع@.98 علينا@1.4', 'أنّ@2.71 الله@2.8 يثيب@3.04', 'قيام@3.46 الليل@3.78', 'لشخصٍ@5.09 لم@5.58 يصلِّ@6.04', 'من@6.56 الليل@6.74 إلا@7.04 الفرائض.@7.24',
    'فقد@8.68 جاء@8.84 في@9.02 حديث@9.14', 'عثمان@9.42 وغيره@9.82', 'أنّ@10.61 النبي@10.74 ﷺ@11.12 قال:@12.32', '«من@12.64 شهد@12.9 العشاء@13.28', 'فكأنما@14.57 قام@15.06 نصف@15.36 الليل،@15.66', 'ومن@16.56 شهد@16.74 الفجر»@17.08', 'وفي@17.48 بعض@17.78 طرق@18.68 الحديث:@18.84', '«ومن@19.08 شهد@19.3 العشاء@19.76 والفجر@20.16', 'فكأنما@21.01 قام@21.56 الليل@21.88 كلها»@22.16',
    'وهذا@23.54 يدلّنا@23.82 على@24.12 أنّ@24.3', 'المسلم@25.37 يحرص@25.78 على@26.16 أنْ@26.32', 'يصلي@26.48 هاتين@26.96 الصلاتين@27.42', 'في@27.94 جماعة:@28.06', 'العشاء@29.08 والفجر.@30.08', 'فمن@31.06 صلى@31.22 العشاء@31.48 والفجر@31.88', 'مع@32.34 الإمام،@32.5',
    'فإنّ@33.84 حديث@34.1 رسول@34.46 الله@34.74 ﷺ@34.94', 'يدل@35.96 على@36.22 أنه@36.38 يُكتب@36.7 له@37', 'أجر@37.12 قيام@37.36 ليلة.@37.62', 'فهذا@39.15 أقل@39.5', 'ما@40.53 يمكن@40.66 للمسلم@41.08', 'أنْ@41.58 يحرص@41.74 عليه@42.1', 'إن@42.34 شُغل@42.52 عن@42.82 غيرها@42.96', 'من@43.3 الصلوات@43.44', 'كالتراويح@44.89 وغيرها.@45.42'],
  shots: [
    // God's wide bounty: the vast surface from below as we begin to sink, no figure and no glare
    { at: -9, ...DEEP, exp: 1.1, fog: ['#02141a', 0.02],
      async build(g) { const s = sea(g, { water: { power: 0.34, lift: -0.1 }, rays: { z: -12, y: 6, w: 26, h: 30, power: 0.2, spread: 0.3 }, snow: { at: [0, 4, -3], area: [9, 12, 8], n: 520, rise: 0.5 } }), c = D.ceiling(g, { y: 9.5, at: [0, -9], power: 0.42, reach: 9 }), b = D.bubbles(g, { at: [0.7, 2, -3], n: 70, h: 7, wide: 0.5, r: 0.04, speed: 1.3 }), f = D.plunge(g, { t0: -0.75 }); return { frame(t) { s(t); c(t); b(t); const k = ease(ramp(t, -0.6, 4.1)); f(t, [mix(-0.4, 0.2, k), mix(8.2, 3.2, k), 3]); } }; },
      cam: (t) => { const p = ease(ramp(t, -0.6, 4.1)); return [mix(-0.4, 0.2, p), mix(8.2, 3.2, p), 3, 0, mix(10.6, 7.6, p), -6, 46, mix(0.12, -0.04, p)]; } },
    // a man who prayed only what is owed: from the weave of his blanket out to the whole sleeping, sinking figure
    { at: 3.4, ...DEEP, env: 0.2, sun: KEY, focus: (t) => mix(0.72, 5.6, ease(ramp(t, 3.6, 4.6))),
      async build(g) { const s = sea(g, { rays: { x: -0.4, y: 3.4, z: -5, w: 11, h: 17, power: 0.42 }, snow: { at: [0, 0.4, 0.5], area: [6, 8, 6], n: 460, rise: 0.55, nearAt: [-0.3, 0.5, 2.2], near: 34 } }), rimA = R.lamp(g, -1.2, 1.4, -1.6, { color: '#7fe6f2', power: 7, far: 6 }), f = await sleeper(g, 3.4, 8.6), b = D.bubbles(g, { n: 46, h: 2.6, r: 0.018, wide: 0.1 }); R.lamp(g, 1.6, -0.9, 1.8, { color: '#2d7f8e', power: 1.6, far: 5 }); return { frame(t) { s(t); f.frame(t); const h = f.w(0.02, 1.68, 0.16); b(t, 1, [h.x, h.y, h.z]); } }; },
      cam: (t) => { const p = ease(ramp(t, 3.0, 5.4)); return [mix(0.15, 0.6, p), mix(1.05, 0.2, p), mix(1.0, 6.0, p), mix(-0.1, 0.05, p), mix(0.55, 0.45, p), 0, 34, mix(0.25, -0.05, p)]; } },
    // who narrated it: drowned arches on the sea floor, empty
    { at: 8.55, ...DEEP, exp: 1.45, fog: ['#03181e', 0.055], sun: { ...MOON, az: -80, el: 48, power: 4, area: 14, at: [0, 0, -9] },
      async build(g) {
        await R.ground(g, 'coast_sand_01', (x, z) => 0.05 * Math.sin(z * 5 + 1.6 * Math.sin(x * 0.9)) + 0.6 * (R.fbm(x * 0.16, z * 0.16, 4) - 0.5) + 0.6 * R.smooth(2.4, 6, Math.abs(x)), { size: 90, seg: 520, rep: 0.6, color: '#8a979a' });
        const st = await R.scan('sandstone_blocks_04', 0.5, { color: '#7f8d90' }); for (let i = 0; i < 6; i++) R.wall(g, 9, 6.4, 0.9, st, [{ x: 0, w: 3, h: 4.9 }], { x: 0.25 * Math.sin(i * 2), z: -3 - i * 4.2, ry: 0.03 * Math.sin(i * 3) });
        await R.scatter(g, 'namaqualand_stones_01', R.spread(110, 9, [-4, 4], [-22, 1], { s: [0.3, 1.3], y: () => 0 }), { size: 0.2 });
        const s = sea(g, { rays: { x: 0.6, y: 5, z: -17, w: 15, h: 20, power: 0.6 }, snow: { at: [0, 2, -4], area: [7, 5, 12], n: 520, rise: 0.05 } }), r2 = D.rays(g, { x: -0.8, y: 5.6, z: -6.4, w: 7, h: 13, power: 0.22 }), mist = R.haze(g, 22, { at: [0, 0.5, -8], area: [10, 0.9, 16], size: 3.4, alpha: 0.1, color: '#2c6a74', drift: 0.25 });
        return { frame(t) { s(t); r2(t); mist(t); } };
      },
      cam: (t, l, p) => [mix(-0.5, 0.25, ease(p)), mix(0.55, 1.5, ease(p)), mix(2.4, -2.2, p), 0, mix(1.9, 2.1, p), -13, 42] },
    // Isha: one flame wakes in the dark
    { at: 12.5, ...DEEP, env: 0.07, exp: 1.2, lens: 0.02, bloom: 0.2, sun: { ...MOON, power: 2.6, area: 1.5 },
      async build(g) { const s = sea(g, { rays: { x: -1, y: 3, z: -5, w: 9, h: 14, power: 0.16 }, snow: { at: [0, 0.2, 0], area: [2.4, 2.4, 2.4], n: 260, size: 0.006, rise: 0.05, color: '#ffd9a0', nearSize: 0.03 } }), l = await D.lantern(g, { y: -0.25, size: 0.52, power: 2.6, far: 4, halo: 0.75, shadow: true }), c = D.cord(g, { r: 0.012, glow: 0.12, seg: 90, turns: 16, hairs: 500 }); return { frame(t) { s(t); l(t, ease(ramp(t, 12.85, 0.75))); l.o.rotation.z = 0.05 * Math.sin(t * 1.3); c.mat.emissiveIntensity = 0.03 + 0.12 * ramp(t, 13, 0.8); c.path((u) => [-0.012 * Math.sin(t * 1.3) * (1 - u), 0.24 + u * 1.9, 0]); } }; },
      cam: (t, l, p) => [mix(0.42, 0.2, ease(p)), mix(-0.1, 0.02, p), mix(1.05, 1.5, ease(p)), 0, mix(-0.04, 0.03, p), 0, 36, mix(0.1, 0, p)] },
    // as if he stood half the night: half of the great ring takes light
    { at: 14.4, ...DEEP, env: 0.14, exp: 1.25, lens: 0.02, fog: ['#02141a', 0.012], bloom: 0.2, sun: { ...MOON, power: 3.6, area: 8, az: -75, el: 35 },
      async build(g) { const s = sea(g, { rays: { x: 0, y: 11, z: -12, w: 40, h: 46, power: 0.24 }, snow: { at: [0, 0, 6], area: [16, 22, 22], n: 620, size: 0.035, near: 18, nearAt: [0, 0, 20] } }), r = await ring(g); r.o.rotation.y = 0.42; return { frame(t) { s(t); r(t, 12.6 * inOut(ramp(t, 14.45, 1.75))); r.o.rotation.y = 0.42 - 0.05 * (t - 14.4); } }; },
      cam: (t, l, p) => [mix(5.5, 2.4, ease(p)), mix(-7.5, -2.5, ease(p)), mix(16, 33, ease(p)), 0, mix(-2.6, 0.6, ease(p)), 0, 36, mix(-0.12, 0, p)] },
    // Fajr: the second flame, lower in the frame and mirrored
    { at: 16.45, ...DEEP, env: 0.07, exp: 1.2, lens: 0.02, bloom: 0.2, sun: { ...MOON, power: 2.6, area: 1.5, az: -60 },
      async build(g) { const s = sea(g, { water: { top: '#1b5a72', power: 0.6 }, rays: { x: 1, y: 3, z: -5, w: 9, h: 14, power: 0.2 }, snow: { at: [0, 0.2, 0], area: [2.4, 2.4, 2.4], n: 260, size: 0.006, rise: 0.05, color: '#ffd9a0', nearSize: 0.03 } }), l = await D.lantern(g, { y: -0.25, size: 0.52, power: 2.6, far: 4, halo: 0.75, shadow: true }), c = D.cord(g, { r: 0.012, glow: 0.12, seg: 90, turns: 16, hairs: 500 }); return { frame(t) { s(t); l(t, ease(ramp(t, 16.65, 0.5))); l.o.rotation.y = 0.7; l.o.rotation.z = -0.05 * Math.sin(t * 1.3); c.mat.emissiveIntensity = 0.03 + 0.12 * ramp(t, 16.7, 0.5); c.path((u) => [0.012 * Math.sin(t * 1.3) * (1 - u), 0.24 + u * 1.9, 0]); } }; },
      cam: (t, l, p) => [mix(-0.5, -0.3, p), mix(0.5, 0.32, p), mix(1.15, 1.3, p), 0, 0.02, 0, 36, mix(-0.1, -0.03, p)] },
    // some routes of the narration: loose golden strands twist into one cord
    { at: 17.45, ...DEEP, env: 0.08, exp: 1.2, lens: 0.014, bloom: 0.16, hand: 0.3, sun: { ...MOON, power: 3.2, area: 1.2 },
      async build(g) { const s = sea(g, { rays: { x: 0, y: 3, z: -4, w: 8, h: 12, power: 0.2 }, snow: { at: [0, 0, 0], area: [1.4, 1.8, 1.4], n: 240, size: 0.004, rise: 0.03, color: '#ffdca8', nearSize: 0.018 } }), N = 15, C = [...Array(N)].map(() => D.cord(g, { r: 0.0034, glow: 0.14, seg: 170, turns: 40 })); R.lamp(g, 0.1, 0.1, 0.35, { color: '#ffb258', power: 0.5, far: 1.6 }); return { frame(t) { s(t); const e = mix(1.25, -0.7, ease(ramp(t, 17.35, 1.25))); C.forEach((c, i) => c.path((u) => { const y = (u - 0.5) * 1.5, k = R.smooth(e - 0.42, e + 0.1, -y + 0.25), a = (i / N) * 6.2832 + y * 15 * 1 + t * 0.4, r0 = i ? 0.0125 : 0, sp = (1 - k); return [Math.cos(a) * mix(r0, 0.05, sp) + sp * sp * 0.36 * (hs(i, 1) - 0.5) + sp * 0.03 * Math.sin(y * 9 + t * 1.3 + i), y, Math.sin(a) * mix(r0, 0.05, sp) + sp * sp * 0.3 * (hs(i, 2) - 0.5)]; })); } }; },
      cam: (t, l, p) => [mix(0.22, 0.05, ease(p)), mix(0.2, -0.05, ease(p)), mix(0.62, 0.5, p), 0, mix(0.1, 0, p), 0, 38, mix(0.5, 0.2, ease(p))] },
    // Isha and Fajr together: the whole night is alight and we pass through its ring
    { at: 19.05, ...DEEP, env: 0.14, exp: 1.2, lens: 0.02, fog: ['#02141a', 0.012], bloom: 0.2, sun: { ...MOON, power: 3.6, area: 8, az: -75, el: 35 },
      async build(g) { const s = sea(g, { rays: { x: 0, y: 12, z: -16, w: 44, h: 50, power: 0.26 }, snow: { at: [0, 0, 6], area: [16, 22, 26], n: 700, size: 0.035, near: 18, nearAt: [0, 0, 18] } }), r = await ring(g); return { frame(t) { s(t); r(t, 12 + 12.8 * inOut(ramp(t, 19.9, 2.4))); r.o.rotation.y = -0.28 + 0.28 * ease(ramp(t, 19, 3.4)); r.o.rotation.z = 0.02 * (t - 19); } }; },
      cam: (t, l, p) => { const q = ramp(t, 22.0, 1.5) ** 2; return [mix(-3.4, 0, ease(ramp(t, 19, 2.6))), mix(2, 0, p), mix(mix(36, 31, ramp(t, 19, 3)), 5, q), 0, 0, -6, 36, mix(0.06, 0, p)]; } },
    // so the Muslim is keen: the cord comes down to him and his hand lifts to it
    { at: 23.45, ...DEEP, env: 0.2, sun: KEY,
      async build(g) { const s = sea(g, { rays: { x: 0.2, y: 3.6, z: -5, w: 11, h: 17, power: 0.42 }, snow: { at: [0, 0.4, 0.5], area: [6, 8, 6], n: 460, rise: 0.4, nearAt: [0, 0.5, 2.6] } }), f = await sleeper(g, 23.45, 25.9, { reach: (t) => ease(ramp(t, 24.5, 1.2)) }), c = D.cord(g, { r: 0.017, glow: 0.5, seg: 160, turns: 46, hairs: 500 }), l = R.lamp(g, 0, 1.4, 0.4, { color: '#ffb050', power: 2.4, far: 3 }); R.lamp(g, 1.6, -0.9, 1.8, { color: '#2d7f8e', power: 1.4, far: 5 }); return { frame(t) { s(t); f.frame(t); const h = f.w(-0.2, 1.8, 0.46), e = mix(3.4, h.y - 0.22, ease(ramp(t, 23.3, 1.9))); c.path((u) => [h.x + 0.05 * Math.sin((1 - u) * 5 + t * 1.4) * (1 - u), e + u * 5, h.z + 0.03 * Math.sin(u * 6 + t)]); l.position.set(h.x + 0.1, e + 0.25, h.z + 0.2); } }; },
      cam: (t, l, p) => [mix(1.0, 0.1, ease(p)), mix(-0.3, 0.1, ease(p)), mix(4.6, 3.1, ease(p)), mix(0, -0.3, p), mix(0.7, 0.62, p), 0, 34, mix(-0.08, 0.03, p)] },
    { at: 25.85, ...DEEP, env: 0.1, exp: 1.25, lens: 0.01, hand: 0.25, bloom: 0.14, sun: { ...KEY, az: 140, el: 42, power: 6.5, area: 0.8, at: [0, 0, 0] },
      async build(g) { const s = sea(g, { rays: { x: 0, y: 2.4, z: -3, w: 6, h: 10, power: 0.34 }, snow: { at: [0, 0, 0], area: [1.2, 1.6, 1.2], n: 240, size: 0.0035, rise: 0.05, nearSize: 0.02 } }), h = await gripShot(g, 2), b = D.bubbles(g, { at: [0.08, -0.12, 0.02], n: 26, h: 0.7, r: 0.006, wide: 0.05, speed: 0.2 }); return { frame(t) { s(t); h(t, ease(ramp(t, 25.75, 0.75))); b(t); } }; },
      cam: (t, l, p) => [mix(0.2, -0.05, ease(p)), mix(-0.16, 0.02, ease(p)), mix(0.44, 0.52, p), 0.015, mix(-0.02, 0.02, p), 0, 36, mix(0.2, 0.02, ease(p))] },
    // in congregation: from the feet that touch, up over the full rows to the imam, while the windows turn from night to dawn
    { at: 27.92, ...DEEP, caustic: 0, bg: '#020608', env: 0.09, exp: 1.6, lens: 0.008, fog: ['#04141a', 0.03], hand: 0.5, sun: { az: -118, el: 38, power: 3.4, color: '#7fc4e8', area: 6, at: [0, 0, -4], soft: 0.03 },
      async build(g) {
        await X.hall(g, { lamps: false, tone: '#b9c2c4' }); g.traverse((o) => o.isPointLight && (o.visible = false));
        const pray = await jamaah(g, { z: -3.8 }), key1 = R.lamp(g, -1.7, 3.9, -7.6, { color: '#74d2ea', power: 26, far: 11, shadow: true }), key2 = R.lamp(g, 1.9, 3.8, -6.6, { color: '#5fb6d8', power: 12, far: 9 }), over = R.lamp(g, -0.6, 4.4, -2.9, { color: '#7cd6ea', power: 7, far: 6, shadow: true }), floor = R.lamp(g, 1.5, 0.75, -1.9, { color: '#9fe2f0', power: 4.5, far: 4 }), glowF = R.lamp(g, -1.5, 0.35, -4.6, { color: '#ffa552', power: 3.4, far: 3.4 }), toes = R.lamp(g, 1.3, 0.75, -4.7, { color: '#a9e6f2', power: 4.2, far: 3 }), niche = R.lamp(g, 0, 1.5, -9.0, { color: '#ff9430', power: 16, far: 5 }), warm = R.lamp(g, 0, 0.5, -7.2, { color: '#ff9430', power: 5, far: 4 });
        for (const [x, z] of [[-4.1, -7], [4.1, -7], [-4.1, -3], [4.1, -3], [4.1, 1], [-4.1, 1]]) R.lamp(g, x, 1.5, z, { color: '#ff9a3c', power: 5.5, far: 4.4 });
        const beams = [-6.4, -4.4, -2.4].map((z, i) => R.shaft(g, [-3.6, 4.5, z - 1.2], [0.9, 0.1, z + 0.5], 0.28, 0.8, { alpha: 0.13, color: '#6fc6dd' })), dust = R.dust(g, 220, 0.007, [5, 3.4, 8], [0, 1.6, -3.4], { color: '#bfeaf2' });
        const day = new THREE.Color('#ffc58a'), nite = new THREE.Color('#74d2ea');
        return { frame(t) { pray(t); dust(t); const d = ease(ramp(t, 29.9, 2.6)); beams.forEach((b, i) => { b(t, 1 + 0.5 * d); }); key1.color.copy(nite).lerp(day, 0.62 * d); key1.intensity = mix(24, 34, d); key2.intensity = mix(12, 16, d); } };
      },
      cam: (t) => { if (t < 29.75) { const a = ramp(t, 27.9, 1.9); return [mix(1.0, 0.55, a), mix(0.42, 0.36, a), mix(-4.75, -4.6, a), mix(-0.15, -0.35, a), 0.07, -3.72, 34]; } const q = ease(ramp(t, 29.7, 3.9)); return [mix(1.5, -0.1, q), mix(1.75, 2.75, q), mix(-1.5, 1.7, q), mix(-0.5, 0, q), mix(1.32, 0.95, q), mix(-4.4, -4.9, q), mix(36, 42, q)]; } },
    // the hadith points to it: up through the dark toward the surface
    { at: 33.7, ...DEEP, exp: 1.15, fog: ['#02141a', 0.02],
      async build(g) { const s = sea(g, { water: { power: 0.42 }, rays: { z: -9, y: 8, w: 22, h: 30, power: 0.3, spread: 0.3 }, snow: { at: [0, 4, -3], area: [8, 12, 8], n: 560, rise: -0.9 } }), c = D.ceiling(g, { y: 10, at: [0, -6], power: 0.36, reach: 8 }); return { frame(t) { s(t); c(t); } }; },
      cam: (t, l, p) => [0.3 * Math.sin(p * 2), mix(1, 6.4, ease(p)), 2.5, 0, mix(8, 11.4, p), -5, 48, mix(-0.06, 0.1, p)] },
    // the reward of a whole night is written for him: he rises on the cord, the full ring burning above
    { at: 35.95, ...DEEP, env: 0.12, exp: 1.25, bloom: 0.17, fog: ['#02141a', 0.02], sun: { ...KEY, az: 128, el: 52, at: [0, 1.2, 0] },
      async build(g) { const s = sea(g, { rays: { x: 0, y: 8, z: -9, w: 18, h: 26, power: 0.42 }, snow: { at: [0, 1.4, 0.5], area: [7, 10, 7], n: 520, rise: -1.3, nearAt: [0, 1.4, 3] } }), f = await climber(g, 35.95, 39.2), c = D.cord(g, { r: 0.017, glow: 0.5, seg: 240, turns: 90 }), r = await ring(g, 0.4); r.o.scale.setScalar(0.42); r.o.position.set(0.1, 6.1, -6); R.lamp(g, 0.05, 2.5, 0.6, { color: '#ffb050', power: 3, far: 3.4 }); R.lamp(g, 1.5, 0.3, 1.8, { color: '#2d7f8e', power: 1.3, far: 5 }); return { frame(t) { s(t); f.frame(t); r(t, 24.8); r.o.rotation.z = 0.05 * (t - 36); const h = f.w(-0.04, 1.86, 0.3); c.path((u) => { const y = u * 7.5 - 0.7, b = Math.max(0, y); return [h.x + 0.03 * Math.sin(y * 1.4 + t * 1.6) * (y < 0 ? 1 : 0.4) + 0.012 * b, h.y + y, h.z - 0.09 * b * b * 0.6]; }); f.q.position.y = 0; } }; },
      cam: (t, l, p) => [mix(-1.5, 0.35, ease(p)), mix(0.1, 0.7, p), mix(3.4, 6.6, ease(p)), 0, mix(1.65, 2.5, ease(p)), -0.4, 38, mix(0.07, 0, p)] },
    // the least he can hold to: the second hand locks beneath the first
    { at: 39.15, ...DEEP, env: 0.1, exp: 1.25, lens: 0.011, hand: 0.25, bloom: 0.14, sun: { ...KEY, az: 45, el: 42, power: 6.5, area: 0.8, at: [0, 0, 0] },
      async build(g) { const s = sea(g, { rays: { x: 0, y: 2.4, z: -3, w: 6, h: 10, power: 0.34 }, snow: { at: [0, 0, 0], area: [1.2, 1.8, 1.2], n: 260, size: 0.0035, rise: -0.16, nearSize: 0.022 } }), h = await gripShot(g, 4, true); return { frame(t) { s(t); h(t, 1, ease(ramp(t, 41.2, 0.8))); } }; },
      cam: (t, l, p) => [mix(-0.3, 0.12, ease(p)), mix(0.2, -0.05, ease(p)), mix(0.42, 0.62, ease(p)), 0, mix(0.03, -0.06, p), 0, 36, mix(-0.24, -0.02, ease(p))] },
    // when busied from the rest: the weight of the day sinks past him and he keeps his hold
    { at: 42.25, ...DEEP, focus: (t) => mix(1.7, 5.2, ease(ramp(t, 43.3, 0.9))), env: 0.16, sun: { ...KEY, az: 128, el: 52, power: 6.5, at: [0, 1.2, 0], area: 4 },
      async build(g) {
        const s = sea(g, { rays: { x: 0, y: 6, z: -6, w: 13, h: 20, power: 0.42 }, snow: { at: [0, 1.4, 1], area: [6, 8, 7], n: 420, rise: -0.5, nearAt: [0, 1.4, 4] } }), f = await climber(g, 42.25, 44.8, { speed: 0.8 }), c = D.cord(g, { r: 0.017, glow: 0.5, seg: 160, turns: 60 }); R.lamp(g, 0.05, 2.5, 0.6, { color: '#ffb050', power: 3, far: 3.4 });
        const list = [['vintage_pocket_watch', 0.26, -0.42, 3.6, 2.5], ['cross_pein_hammer', 0.42, 0.42, 3.35, 3.0], ['vintage_suitcase', 0.62, -0.75, 1.9, 3.5], ['brass_pot_01', 0.34, 0.66, 2.3, 4.0], ['book_encyclopedia_set_01', 0.45, 0.85, 0.6, 4.6], ['hatchet', 0.5, -0.95, 0.4, 5.0]], T = [];
        for (const [n, size, x, z, y] of list) { const o = new THREE.Group(); g.add(o); await R.put(o, n, { size, y: -size * 0.3 }); T.push([o, x, z, y]); }
        const ph = new THREE.Group(); g.add(ph); phone(ph); ph.scale.setScalar(1.5); T.push([ph, 0.12, 3.9, 2.05]);
        const gm = new THREE.MeshPhysicalMaterial({ color: '#8c989c', metalness: 1, roughness: 0.32 }), coin = [...Array(60)].map((_, i) => R.add(g, new THREE.CylinderGeometry(0.022, 0.022, 0.004, 28), gm)), pm = new THREE.MeshPhysicalMaterial({ color: '#a9b8ba', roughness: 0.9, side: THREE.DoubleSide }), sheet = [...Array(9)].map(() => R.loft(g, 10, 10, pm, { open: true }));
        const b = D.bubbles(g, { at: [0.1, 0.2, 3.2], n: 60, h: 3, r: 0.02, wide: 0.6 });
        return { frame(t) { s(t); f.frame(t); b(t, 0.8); const l = t - 42.25, h = f.w(-0.04, 1.86, 0.3);
          c.path((u) => { const y = u * 5 - 0.7; return [h.x + 0.03 * Math.sin(y * 1.4 + t * 1.6), h.y + y, h.z]; });
          T.forEach(([o, x, z, y], i) => { o.position.set(x + 0.05 * Math.sin(t * 1.1 + i), y - l * (0.92 + 0.1 * (i % 3)), z); o.rotation.set(0.6 + l * (0.5 + 0.2 * hs(i, 1)), i + l * 0.5, 0.5 + l * 0.6 * (i % 2 ? 1 : -1)); });
          coin.forEach((o, i) => { o.position.set((hs(i, 1) - 0.5) * 2.2 + 0.03 * Math.sin(t * 3 + i), 4.4 * hs(i, 2) + 0.9 - l * (0.7 + 0.5 * hs(i, 3)), 0.8 + hs(i, 4) * 3); o.rotation.set(t * (1 + 2 * hs(i, 5)) + i, i, t * hs(i, 6) * 2); });
          sheet.forEach((o, i) => { const a = i * 1.9 + l * 0.7, x0 = (hs(i, 7) - 0.5) * 2 + 0.16 * Math.sin(t * 1.4 + i), y0 = 0.7 + 3.4 * hs(i, 8) - l * 0.6, z0 = 0.6 + 2.6 * hs(i, 9); o.shape((u, v) => { const x = (u - 0.5) * 0.3, z = (v - 0.5) * 0.21, y = 0.035 * Math.sin(u * 4 + t * 2.4 + i) + 0.02 * Math.sin(v * 5 + i); return [x0 + x * Math.cos(a) - y * Math.sin(a), y0 + x * Math.sin(a) + y * Math.cos(a) + z * 0.9, z0 + z * 0.5]; }); }); } };
      },
      cam: (t, l, p) => [mix(0.35, -0.1, p), mix(1.5, 1.4, p), mix(5.6, 5.3, p), 0, mix(1.65, 1.5, p), 0, 34, 0.03 - 0.05 * p] },
    // Tarawih and the rest: he has surfaced. Calm water, a far mosque alight before dawn
    { at: 44.8, caustic: 0, sky: 'qwantani_dusk_2_puresky', skyPower: 0.055, env: 0.12, exp: 1.5, lens: 0.01, con: 1.25, sat: 1.05, tint: [0.5, 1, 1.12], vignette: 0.5, bloom: 0.16, fog: ['#0a2430', 0.012], fogPower: 0.3, sun: { az: -100, el: 14, power: 0.9, color: '#8fc6dc', area: 20, at: [0, 0, -20] },
      async build(g) { const s = await R.sea(g, { color: '#03161c', amp: 0.035 }); await mosque(g, -1.5, -78, { s: 0.9, y: 0.55, ry: 0.12, color: '#8fa0a2', glow: 1.1 }); R.lamp(g, -1.5, 3, -68, { color: '#ffa04a', power: 150, far: 22 }); const isle = R.add(g, new THREE.SphereGeometry(1, 60, 24), await R.scan('coast_sand_01', 6, { color: '#6d6a60', metalness: 0 }), 0, -0.3, -76); isle.scale.set(24, 1, 13); const mist = R.haze(g, 30, { at: [0, 0.8, -30], area: [60, 1.6, 26], size: 8, alpha: 0.13, color: '#3d7482', drift: 0.6 }), d = D.bubbles(g, { at: [0.3, -0.4, -0.4], n: 24, h: 0.6, r: 0.02, wide: 0.5, alpha: 0.2 }); return { frame(t) { s.uT.value = t; mist(t); d(t, 1 - ramp(t, 45, 1)); } }; },
      cam: (t) => { const p = ease(ramp(t, 44.8, 3.8)); return [0, mix(0.14, 1.5, p), 2, 0, mix(1.6, 3.4, p), -30, 36, mix(0.03, 0, p)]; } },
  ],
};
