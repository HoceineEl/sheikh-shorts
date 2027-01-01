import * as R from '../engine/real.js';
import * as D from '../engine/x/deep.js';
import * as P from '../engine/x/p-deep-b.js';
import { FILM, css, man, V, ease, S, hs } from '../engine/x/look.js';
import { THREE, mix, ramp, clamp } from '../engine/base.js';

// the word is a fortress, taken literally: a round stone wall that builds itself on an open plain, a stone for each time he says it. Gold is only the light in the joints between the stones
const RAD = 2.6, COURSE = 0.34, PER = 28;
const NIGHT = { sky: 'qwantani_moonrise_puresky', bg: '#02080b', env: 0.16, exp: 1.5, lens: 0.007, con: 1.25, sat: 1.08, vignette: 0.52, bloom: 0.16, ao: 0.45, hand: 0.5, fog: ['#061c24', 0.02], sun: { az: -55, el: 34, power: 3.6, color: '#93d2e4', area: 7, at: [0, 0.6, 0], soft: 0.025 } };
const DIM = { sky: 'kloofendal_overcast_puresky', skyPower: 0.05, env: 0.3, exp: 1.5, lens: 0.004, con: 1.25, sat: 1.05, vignette: 0.5, bloom: 0.08, ao: 0.4, hand: 0.4, fog: ['#0d222b', 0.012], sun: { az: -110, el: 20, power: 1.3, color: '#9cc4d4', area: 12, at: [0, 0, -3], soft: 0.03 } };
// the second each stone lands: the ring closes from the far side round to the near side
const order = (i, c) => { const a = ((i + (c % 2) * 0.5) / PER) * 6.283185 + 1.570796; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) / Math.PI + 0.012 * hs(i, c + 2); };
const WHEN = (c, i) => [0.86, 3.85, 4.7, 12.15][c] + order(i, c) * [2.65, 0.95, 0.85, 0.75][c];
const ALL = () => -99;
const dirt = (x, z) => 0.045 * (R.fbm(x * 0.8 + 4, z * 0.8, 4) - 0.5) + R.dunes(3.2, 26)(x, z) * S(16, 40, Math.hypot(x, z));
const land = async (g, { stones = 260 } = {}) => { await R.ground(g, 'dry_ground_01', dirt, { size: 150, seg: 520, rep: 0.55, color: '#7d8488' }); await R.scatter(g, 'namaqualand_stones_01', R.spread(stones, 7, [-9, 9], [-11, 9], { s: [0.25, 1.1], y: dirt, keep: (x, z) => Math.abs(Math.hypot(x, z) - RAD) > 0.45 && Math.hypot(x, z) > 0.9 }), { size: 0.2 }); };
const wall = (g, o = {}) => P.bastion(g, { r: RAD, h: COURSE, per: PER, courses: 4, color: '#939c9e', ...o });
const glowPool = (g, power = 0.36, o = {}) => D.pool(g, { at: [0, 2, -70], size: 95, color: '#3f93a6', power, ...o });
const air = (g, o = {}) => { const a = D.snow(g, { at: [0, 1.6, 0], area: [9, 4, 10], n: 240, size: 0.006, rise: -0.03, near: 8, nearAt: [0, 1.4, 4], nearSize: 0.025, nearAlpha: 0.05, color: '#cfe9ec', ...o }), m = R.haze(g, 24, { at: [0, 0.4, -16], area: [50, 1.2, 22], size: 7, alpha: 0.11, color: '#39707c', drift: 0.35 }); return (t) => { a(t); m(t); }; };
// warm light that the joints throw on the ground and on him, as strong as the stones that stand
const warmth = (g, when, power = 1) => { const L = [[0, 0.55, -1.7], [1.7, 0.55, 0.4], [-1.7, 0.55, 0.4], [0, 0.5, 1.8]].map(([x, y, z]) => R.lamp(g, x, y, z, { color: '#ffb04a', power: 0, far: 3.4 })); return (t, k = 1) => { let n = 0; for (let c = 0; c < 4; c++) for (let i = 0; i < PER; i++) if (t > when(c, i)) n++; L.forEach((l) => (l.intensity = power * k * 2.4 * (n / (PER * 4)))); }; };
const who = (g, o = {}) => man(g, { robe: '#8d938e', headColor: '#c9c5b6', barefoot: true, ...o });
const FOLD = { L: [-0.03, 1.2, 0.2], R: [0.03, 1.23, 0.22], palmL: [0, 0, -1], palmR: [0, 0, -1] };
const KNEEL = { L: [0.15, 0.87, 0.26], R: [-0.15, 0.87, 0.26], palmL: [0, -1, 0], palmR: [0, -1, 0], curlL: 0.08, curlR: 0.08 };
const rug = async (g, { x = 0, y = 0.035, z = 0, w = 0.78, d = 1.25 } = {}) => { const m = await R.scan('dirty_carpet', 1, { color: '#6d7b80', metalness: 0 }), e = new THREE.PlaneGeometry(w, d, 40, 60).rotateX(-Math.PI / 2), p = e.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.006 * (R.fbm(p.getX(i) * 9, p.getZ(i) * 9, 3) - 0.5)); e.computeVertexNormals(); const o = R.add(g, e, m, x, y, z); o.castShadow = false; const edge = await R.fabric('#b9b2a0', 'rough_linen', 6); for (const s of [-1, 1]) { R.box(g, w, 0.008, 0.02, edge, x, y + 0.002, z + s * (d / 2 - 0.03)); for (let i = 0; i < 44; i++) R.box(g, 0.005, 0.004, 0.06, edge, x - w / 2 + (i + 0.5) * (w / 44), y - 0.004, z + s * (d / 2 + 0.028)); } return o; };
// men sitting on their heels before an empty mat and a lamp
async function circle(g) {
  await land(g, { stones: 120 }); const w = await wall(g), m = [], seats = [[-0.55, 0.25, '#7c847f'], [0.18, 0.55, '#a09a88'], [0.85, 0.15, '#5f6c70'], [-0.15, 1.35, '#8a7d68']];
  for (const [i, [x, z, robe]] of seats.entries()) { const p = P.kneel(await who(g, { robe, seed: 3 + i * 2, headColor: ['#d4d0c2', '#b9b4a2', '#c9c5b6', '#e0dccd'][i] })); p.root.position.x = x; p.root.position.z = z; p.root.rotation.y = Math.PI - 0.22 * x; m.push(p); }
  await rug(g, { z: -1.15, w: 0.9, d: 0.75 }); const l = await D.lantern(g, { x: 0.12, y: 0.04, z: -1.2, size: 0.34, power: 3.2, far: 4.5, halo: 0.5, shadow: true }); return { w, m, l };
}

const film = {
  real: true, ...FILM, spp: 12, from: -0.6, css: css(88, 80),
  source: '5zdGQ3eIvt4', voice: [0, 38.3], af: 'highpass=f=80,afftdn=nr=6:nf=-45', to: 41.8, hookTo: 3, endAt: 38.2,
  hook: 'تريد حرزًا<br><em>ليومك كله؟</em>', end: '<b>«أعظم حرز من الشيطان»</b><p>متفق عليه</p><p>الشيخ عبدالسلام الشويعر</p>', ref: '',
  caps: ['من@0 قالها@.84 في@1.22 اليوم@1.34 مئة@1.62 مرة@2', 'كانت@3.14 له@3.44 حرزًا@3.58 من@3.98 الشيطان،@4.06', 'أعظم@4.46 حرز@4.96 من@5.3 الشيطان،@5.42', 'يقول@5.94 أهل@6.32 العلم،@6.5', 'هذا@6.7 الذكر:@6.88', '«لا@7.72 إله@7.84 إلا@8.16 الله@8.4 وحده@8.6', 'لا@8.96 شريك@9.1 له،@9.56', 'له@9.6 الملك@9.72 وله@10 الحمد،@10.24', 'وهو@11.06 على@11.32 كل@11.5 شيء@11.7 قدير»@11.9', 'مئة@12.18 مرة،@12.4', 'هذا@13.02 اليوم@13.56 كله@13.92', 'لن@14.46 يأتيك@14.82 الشيطان@15.1', 'ومن@16.35 قالها@16.52 وجد@16.92 أثرها@17.24', 'في@17.58 عبادته@17.7', 'واستيقاظه@18.54 لصلاة@19.08 الفجر@19.34', 'كلمة@20.47 لا@20.7 إله@20.82 إلا@21.02 الله@21.12', 'عظيم،@21.81 عظيمة@22.85', 'جدا@23.24 جدا@23.58 جدا@24.08 جدا،@24.42', 'ما@25.31 من@25.4 عبادة@25.6 إلا@26 وفيها@26.12', 'لا@26.3 إله@26.42 إلا@26.66 الله،@26.86', 'الصلاة@27.02 أما@27.46 تقول@27.56', 'لا_إله…@27.78 في@27.98 التشهد،@28.1', 'كل@29 شيء،@29.1', 'الأذان@29.32 فيه@29.82', 'لا@30.08 إله@30.24 إلا@30.5 الله،@30.72', 'لذلك@31.66 عندما@31.94 يأتي@32.74 المتحدث@33.02', 'فيتحدث@33.85 عن@34.34 معنى@34.5', 'لا@34.82 إله@34.96 إلا@35.3 الله@35.54', 'محمد@35.66 رسول@36.02 الله@36.32', 'يجب@37.3 أن@37.5 نقول@37.6 له:@37.78 زدنا@37.9'],
  sfx: [[-0.6, 'wind', -34, 8], [0.9, 'thud', -29], [1.35, 'thud', -30], [1.8, 'thud', -29], [2.25, 'thud', -30], [2.7, 'thud', -29], [3.15, 'thud', -29], [3.6, 'doorshut', -22], [4.0, 'thud', -27], [4.75, 'thud', -26], [5.9, 'gravel', -31], [6.68, 'thud', -20], [7.2, 'wind', -31, 3], [10.8, 'sea', -31, 1.4], [12.2, 'thud', -27], [12.55, 'thud', -26], [12.95, 'thud', -24], [13.1, 'wind', -33, 1.2], [14.2, 'wind', -23, 1.9], [14.5, 'sea', -29, 1.5], [16.1, 'cloth', -31], [18.55, 'cloth', -22], [20.1, 'night', -34, 2], [21.75, 'wind', -33, 3.5], [25.2, 'cloth', -31], [27.05, 'cloth', -30], [28.95, 'wind', -34, 2.5], [31.4, 'fire', -32, 3.2], [34.6, 'wind', -33, 2.5], [37.2, 'cloth', -29], [39.5, 'birds', -37, 2.3]],
  shots: [
    // whoever says it: a man sits alone on the dark plain, seen from behind
    { at: -9, ...NIGHT,
      async build(g) { await land(g); glowPool(g, 0.42); const w = await wall(g), m = P.kneel(await who(g)), a = air(g), l = R.lamp(g, -0.9, 1.7, -1.6, { color: '#7fd0e4', power: 3.5, far: 4.5 }); m.root.rotation.y = Math.PI; return { frame(t) { a(t); w(t, WHEN); m.pose(t, { ...KNEEL, wind: 0.5, nod: 0.24, lean: 0.07 }); } }; },
      cam: (t) => { const p = ease(ramp(t, -0.6, 1.6)); return [mix(0.9, 0.75, p), mix(1.15, 1.25, p), mix(3.4, 3.15, p), 0, mix(1.0, 0.92, p), -0.6, 44]; } },
    // a hundred times: stone after stone drops into place around him
    { at: 0.82, ...NIGHT,
      async build(g) { await land(g); glowPool(g, 0.36); const w = await wall(g), m = P.kneel(await who(g)), a = air(g), h = warmth(g, WHEN); m.root.rotation.y = Math.PI; return { frame(t) { a(t); w(t, WHEN); h(t); m.pose(t, { ...KNEEL, wind: 0.3, nod: 0.2, lean: 0.05 }); } }; },
      cam: (t) => { const p = ease(ramp(t, 0.82, 2.4)); return [mix(2.4, 3.6, p), mix(1.6, 3.6, p), mix(1.6, 4.4, p), 0, mix(0.4, 0.2, p), mix(-1.6, -0.5, p), 44]; } },
    // it was a guard for him: seen from above, the ring closes
    { at: 3.14, ...NIGHT, exp: 1.55,
      async build(g) { await land(g); const w = await wall(g), m = P.kneel(await who(g)), a = air(g), h = warmth(g, WHEN); m.root.rotation.y = Math.PI; return { frame(t) { a(t); w(t, WHEN); h(t); m.pose(t, { ...KNEEL, nod: 0.1 }); } }; },
      cam: (t, l, p) => [mix(0.5, -0.2, ease(p)), mix(8.6, 8.0, p), mix(4.6, 3.8, ease(p)), 0, 0, mix(0.35, 0.15, p), 46, mix(0.08, -0.03, p)] },
    // the greatest guard: course rises on course, seen from outside, close to the ground
    { at: 4.46, ...NIGHT, sun: { ...NIGHT.sun, az: -20, el: 30, power: 4 },
      async build(g) { await land(g); glowPool(g, 0.4, { at: [-30, 3, -60] }); const w = await wall(g), a = air(g), h = warmth(g, WHEN); return { frame(t) { a(t); w(t, WHEN); h(t); } }; },
      cam: (t, l, p) => [mix(3.5, 3.1, ease(p)), mix(0.38, 0.55, p), mix(3.9, 3.5, ease(p)), 0.4, mix(0.55, 0.75, p), 0.3, 42, mix(-0.04, 0, p)] },
    // the people of knowledge say this remembrance: one stone comes down into its own place
    { at: 5.9, ...NIGHT, lens: 0.004, hand: 0.3, sun: { ...NIGHT.sun, az: 35, el: 44, power: 3, area: 1.6, at: [0, 0.6, 2.6] },
      async build(g) { await land(g); const slot = (c, i) => (c > 2 ? 999 : c === 2 && i >= 5 && i <= 7 ? (i === 6 ? 6.72 : 999) : -99), w = await wall(g), a = air(g, { at: [0, 0.9, 3], area: [2, 1.6, 2], size: 0.002, nearAt: [0, 0.9, 3.4], nearSize: 0.008 }); R.lamp(g, -0.7, 1.4, 3.5, { color: '#7fd0e4', power: 1.4, far: 3 }); R.lamp(g, 0, 0.8, 2.0, { color: '#ffb04a', power: 1.2, far: 2.4 }); return { frame(t) { a(t); w(t, slot, 0.85); } }; },
      cam: (t, l, p) => { const a = (6 / PER) * 6.283185; return [Math.cos(a) * mix(5.4, 4.9, ease(p)) + mix(1.0, 0.6, p), mix(1.6, 1.4, p), Math.sin(a) * mix(5.4, 4.9, ease(p)), Math.cos(a) * RAD, mix(0.8, 0.78, p), Math.sin(a) * RAD, 38, mix(-0.06, 0, p)]; } },
    // there is no god but God alone: the bare land under the night. Nobody, no glow
    { at: 7.22, ...DIM, exp: 1.65,
      async build(g) { await land(g, { stones: 420 }); const mist = R.haze(g, 40, { at: [0, 0.3, -18], area: [50, 0.8, 24], size: 6, alpha: 0.16, color: '#3f6b76', drift: 1.1 }), dust = D.snow(g, { at: [0, 0.6, 0], area: [8, 1.4, 8], n: 300, size: 0.006, rise: 0.02, color: '#b9d2d6' }); return { frame(t) { mist(t); dust(t * 3); } }; },
      cam: (t, l, p) => [mix(-0.4, 0.3, p), mix(1.9, 2.2, ease(p)), mix(9, 7.6, p), 0, mix(0.9, 1.3, p), -14, 48] },
    // His is the dominion and His the praise: the whole sky over a thin line of land. Nobody, no glow
    { at: 9.0, ...DIM, skyPower: 0.065, fog: ['#0d222b', 0.006],
      async build(g) { await land(g, { stones: 120 }); const cl = R.haze(g, 70, { at: [0, 16, -60], area: [90, 14, 30], size: 20, alpha: 0.32, color: '#14303c', drift: 3.5 }), c2 = R.haze(g, 40, { at: [0, 9, -50], area: [70, 6, 20], size: 11, alpha: 0.2, color: '#587f8c', drift: 5 }); return { frame(t) { cl(t); c2(t); } }; },
      cam: (t, l, p) => [0, 1.6, 8, 0, mix(5.4, 8.2, ease(p)), -20, 52, mix(-0.03, 0.03, p)] },
    // and He is over all things able: the great dark sea. Nobody, no glow
    { at: 10.8, ...DIM, skyPower: 0.09, env: 0.3, lens: 0.003, sun: { ...DIM.sun, az: -140, el: 30, power: 0.9 },
      async build(g) { const s = await P.sea(g, { y: 0, amp: 0.34, rough: 0.34, shine: 0.55 }), cl = R.haze(g, 50, { at: [0, 16, -90], area: [140, 16, 20], size: 30, alpha: 0.24, color: '#1c3440', drift: 3 }); return { frame(t) { s.uT.value = t * 1.2; cl(t); } }; },
      cam: (t, l, p) => [mix(5.5, 5, p), mix(2.6, 2.9, p), 4, -1, mix(2.4, 2.1, p), -30, 46] },
    // a hundred times: the last course falls into place, stone on stone, and every joint is lit
    { at: 12.1, ...NIGHT, exp: 1.55,
      async build(g) { await land(g); glowPool(g, 0.34); const w = await wall(g), m = P.kneel(await who(g)), a = air(g), h = warmth(g, WHEN, 1.3); m.root.rotation.y = Math.PI; return { frame(t) { a(t); w(t, WHEN); h(t); m.pose(t, { ...KNEEL, nod: 0.06 }); } }; },
      cam: (t, l, p) => [mix(-2.6, -2.1, ease(p)), mix(4.2, 4.4, p), mix(4.4, 4.0, ease(p)), 0.1, mix(0.5, 0.6, p), -0.7, 46] },
    // all this day: one cold light crosses the wall from the night into the dawn
    { at: 13.0, ...NIGHT, fog: ['#0a242c', 0.018], lookAt: (t) => { const p = ease(ramp(t, 13.0, 1.15)); return { exp: 1.5, env: mix(0.14, 0.5, p), tint: [mix(0.92, 1.1, p), 1, mix(1.08, 0.9, p)], sun: { az: mix(-170, -12, p), el: 10 + 34 * Math.sin(p * 2.7 + 0.2), power: 3.4 + 2.4 * p, color: new THREE.Color('#6fb4d8').lerp(new THREE.Color('#ffd9c0'), p), area: 7, at: [0, 0.6, 0], soft: 0.015 } }; },
      async build(g) { await land(g); const w = await wall(g), a = air(g), h = warmth(g, ALL, 0.7), far = glowPool(g, 0.4, { at: [20, 2, -60] }), c0 = far.material.uniforms.c0.value, n = new THREE.Color('#3f93a6').multiplyScalar(0.25), d = new THREE.Color('#d9a882').multiplyScalar(0.55); return { frame(t) { a(t); const p = ease(ramp(t, 13.0, 1.15)); c0.copy(n).lerp(d, p); w(t, ALL, 0.8); h(t); } }; },
      cam: (t, l, p) => [mix(-1.2, -0.6, p), mix(1.9, 2.1, p), mix(6.6, 6.2, p), 0, 0.8, 0, 42] },
    // Satan will not come to you: the closed wall from outside, every joint brightening, and the plain around it still and empty. Nobody
    { at: 14.12, ...NIGHT, exp: 1.65, fog: ['#0e3a46', 0.02], env: 0.24, sun: { ...NIGHT.sun, az: -140, el: 28, power: 5 },
      async build(g) { await land(g, { stones: 160 }); glowPool(g, 1.5, { at: [-20, 5, -55], size: 90, color: '#57a8bc' }); const w = await wall(g), a = air(g), h = warmth(g, ALL, 0.5);
        return { frame(t) { a(t); const k = ease(ramp(t, 14.3, 1.1)); w(t, ALL, 0.5 + 1.6 * k); h(t, 0.5 + 1.2 * k); } }; },
      cam: (t, l, p) => [mix(5.9, 5.0, ease(p)), mix(0.75, 1.1, p), mix(3.4, 2.5, ease(p)), 0.6, mix(1.0, 1.1, p), -1.0, 48, mix(0.04, -0.02, p)] },
    // and whoever says it finds its mark in his worship: he stands in prayer inside the wall
    { at: 16.0, ...NIGHT, exp: 1.55,
      async build(g) { await land(g); glowPool(g, 0.4); const w = await wall(g), m = await who(g, { robe: '#a2a79f' }), a = air(g), h = warmth(g, ALL, 1.1); await rug(g, { z: -0.35 }); m.root.position.set(0, 0.035, 0.05); m.root.rotation.y = Math.PI; R.lamp(g, 1.2, 2.4, 1.0, { color: '#8fd6e4', power: 2.4, far: 4 }); return { frame(t) { a(t); w(t, ALL, 1); h(t); m.pose(t, { ...FOLD, wind: 0.1, nod: 0.34 }); } }; },
      cam: (t, l, p) => [mix(0.9, 0.35, ease(p)), mix(2.0, 1.75, p), mix(2.35, 2.05, ease(p)), 0, mix(1.0, 1.08, p), -0.8, 46] },
    // and in his rising for the dawn prayer: he throws back his blanket in the first grey light
    { at: 18.45, ...NIGHT, sky: 'qwantani_dawn_puresky', skyPower: 0.2, env: 0.42, exp: 1.45, tint: [0.94, 1, 1.07], fog: ['#1a2c34', 0.025], sun: { az: 5, el: 20, power: 3.2, color: '#b9d8e6', area: 2.4, at: [0, 0.3, 0], soft: 0.03 },
      async build(g) { await land(g, { stones: 140 }); const w = await wall(g), m = await who(g, { robe: '#a2a79f' }), h = warmth(g, ALL, 0.6); await rug(g, { z: -0.1, w: 1.0, d: 1.9 }); m.root.position.set(0, -0.1, 0.16); m.root.rotation.y = Math.PI;
        const bump = (x, z) => 0.26 * Math.exp(-((x / 0.32) ** 2 + ((z - 0.02) / 0.34) ** 2)), q = await P.quilt(g, { w: 1.2, l: 0.95, color: '#6a4632', bump }); q.position.set(0, 0.03, -0.3);
        const pil = await R.fabric('#b0a890', 'rough_linen', 3), pw = R.add(g, new THREE.SphereGeometry(1, 60, 40), pil, 0, 0.1, 0.78); pw.scale.set(0.34, 0.09, 0.18);
        const corner = (k) => { const ang = 0, line = 0.02, d = 0.5 - line, a = k * 2.9, rad = 0.07, along = Math.min(d, rad * a), th = along / rad, rest = Math.max(0, d - rad * a), px = rad * Math.sin(th) + rest * Math.cos(a), py = rad * (1 - Math.cos(th)) + rest * Math.sin(a) * (1 - 0.75 * S(0.6, 1, k)); return k > 0 ? [line + px, 0.05 + py + 0.03, -0.14] : [0.5, 0.09, -0.14]; };
        return { frame(t) { w(t, ALL, 0.6); h(t); const k = ease(ramp(t, 18.62, 0.9)); q.fold(k, 0.02, 0); const c = corner(k); m.pose(t, { sit: 1, wind: 0.1, nod: 0.2, lean: 0.12 - 0.1 * k, look: 0.25 * (1 - k), R: [-c[0], c[1] + 0.1, 0.16 - c[2] + 0.02], L: [0.3, 0.3, 0.06], palmR: [0.3, -1, 0], palmL: [0, -1, 0], curlR: 0.75, curlL: 0.15 }); } }; },
      cam: (t, l, p) => [mix(1.0, 0.8, ease(p)), mix(1.9, 1.75, p), mix(1.75, 1.6, ease(p)), 0.04, mix(0.34, 0.4, p), -0.2, 40] },
    // the word there is no god but God: the dawn sky over the silent plain. Nobody, no glow
    { at: 20.15, ...DIM, sky: 'qwantani_dawn_puresky', skyPower: 0.12, env: 0.45, exp: 1.4, tint: [0.9, 1, 1.1], sun: { ...DIM.sun, az: -20, el: 8 },
      async build(g) { await land(g, { stones: 200 }); const cl = R.haze(g, 60, { at: [0, 12, -70], area: [110, 12, 30], size: 18, alpha: 0.28, color: '#2b4652', drift: 2.5 }), mist = R.haze(g, 34, { at: [0, 0.4, -20], area: [50, 1, 20], size: 6, alpha: 0.15, color: '#6a8d96', drift: 0.9 }); return { frame(t) { cl(t); mist(t); } }; },
      cam: (t, l, p) => [mix(0.4, -0.2, p), 1.5, 8, 0, mix(4.6, 6.6, ease(p)), -20, 50] },
    // is great, very very very very great: with each word we stand higher over the wall
    { at: 21.7, ...NIGHT, fog: ['#061c24', 0.008], lens: 0.004, sun: { ...NIGHT.sun, area: 13, el: 30 },
      async build(g) { await land(g, { stones: 420 }); const w = await wall(g), m = await who(g, { robe: '#a2a79f' }), a = air(g), h = warmth(g, ALL, 1.2); await rug(g, { z: -0.35 }); m.root.position.set(0, 0.035, 0.05); m.root.rotation.y = Math.PI; const T = [23.24, 23.58, 24.08, 24.42];
        return { frame(t) { a(t); const pulse = T.reduce((s, x) => s + (t > x ? Math.exp(-(t - x) * 5) : 0), 0); w(t, ALL, 1 + 1.2 * pulse + 0.12 * T.filter((x) => t > x).length); h(t, 1 + pulse * 0.6); m.pose(t, { ...FOLD, nod: 0.34 }); } }; },
      cam: (t) => { const T = [23.24, 23.58, 24.08, 24.42], s = T.reduce((q, x) => q + ease(ramp(t, x - 0.04, 0.16)), 0), at = (v) => { const i = Math.min(3, Math.floor(s)), f = s - i; return mix(v[i], v[i + 1], f); }, d = ease(ramp(t, 21.7, 1.5)); return [at([0.6, 1.0, 1.4, 1.9, 2.5]) * mix(0.8, 1, d), at([2.3, 4.4, 7.4, 11.6, 17]) * mix(0.9, 1, d), at([4.6, 5.9, 7.8, 10.4, 13.5]) * mix(0.9, 1, d), 0, at([0.8, 0.5, 0.2, 0, -0.3]), at([-0.2, 0, 0.2, 0.4, 0.6]), 46]; } },
    // there is no worship but that it is in it: bowing inside the wall
    { at: 25.15, ...NIGHT, exp: 1.55,
      async build(g) { await land(g); glowPool(g, 0.4, { at: [-70, 2, 0] }).rotation.y = Math.PI / 2; const w = await wall(g), m = await who(g, { robe: '#a2a79f' }), a = air(g), h = warmth(g, ALL, 1.1); await rug(g, { z: -0.35 }); m.root.position.set(0, 0.035, 0.05); m.root.rotation.y = Math.PI; R.lamp(g, 0.8, 2.2, 1.2, { color: '#8fd6e4', power: 2.4, far: 4 });
        return { frame(t) { a(t); w(t, ALL, 1); h(t); const k = ease(ramp(t, 24.75, 0.75)); m.pose(t, { lean: 1.53 * k, nod: -0.16, wind: 0, L: [0.12, mix(1.0, 1.2, k), mix(0.15, 0.45, k)], R: [-0.12, mix(1.0, 1.2, k), mix(0.15, 0.45, k)], palmL: [0, -1, 0], palmR: [0, -1, 0], curlL: 0.3, curlR: 0.3 }); } }; },
      cam: (t, l, p) => [mix(2.1, 1.95, p), mix(1.55, 1.5, p), mix(1.15, 1.05, p), 0, mix(0.8, 0.76, p), -0.25, 42] },
    // there is no god but God: the prayer mat alone in the grey. Nobody, no glow
    { at: 26.0, ...DIM, exp: 1.6, lens: 0.006, sun: { ...DIM.sun, az: -50, el: 30, power: 2, area: 3, at: [0, 0, 0] },
      async build(g) { await land(g); const w = await wall(g); await rug(g, { z: -0.2 }); const a = D.snow(g, { at: [0, 0.6, 0], area: [3, 1.2, 3], n: 120, size: 0.003, rise: 0.02, color: '#b9d2d6', nearSize: 0.012 }); return { frame(t) { w(t, ALL, 0); a(t); } }; },
      cam: (t, l, p) => [mix(0.25, 0.1, p), mix(1.9, 1.75, ease(p)), mix(1.5, 1.35, p), 0, 0, -0.3, 40] },
    // the prayer: sitting in the testimony, right forefinger raised
    { at: 26.98, ...NIGHT, exp: 1.6, lens: 0.005, hand: 0.25, sun: { ...NIGHT.sun, az: 10, el: 42, power: 2.8, area: 1.6, at: [0, 0.4, 0] },
      async build(g) { await land(g); const w = await wall(g), m = P.kneel(await who(g, { robe: '#a2a79f' }), { y: 0.035 }), a = air(g), h = warmth(g, ALL, 1.1); await rug(g, { z: -0.08 }); m.root.position.z = 0.05; m.root.rotation.y = Math.PI; R.lamp(g, 1.1, 1.0, -0.5, { color: '#ffb866', power: 1.1, far: 2.6 }); R.lamp(g, 0.9, 1.6, 1.0, { color: '#8fd6e4', power: 1.4, far: 3 });
        return { frame(t) { a(t); w(t, ALL, 1); h(t); const k = ease(ramp(t, 27.6, 0.35)); m.pose(t, { ...KNEEL, wind: 0.05, nod: 0.28, lean: 0.04, R: [-0.14, 0.86, 0.3], curlR: [mix(0.1, 0.65, k), mix(0.1, 0.0, k), mix(0.1, 0.95, k), mix(0.1, 0.98, k), mix(0.1, 1, k)] }); } }; },
      cam: (t, l, p) => [mix(1.75, 1.5, p), mix(1.45, 1.3, p), mix(1.35, 1.15, p), 0.05, mix(0.55, 0.52, p), -0.18, 40] },
    // and his right forefinger points as he testifies, the hand resting on his thigh
    { at: 27.62, ...NIGHT, exp: 1.55, lens: 0.004, hand: 0.2, sun: { ...NIGHT.sun, az: 20, el: 48, power: 3, area: 0.8, at: [0, 0.2, 0] },
      async build(g) { await land(g, { stones: 60 }); const w = await wall(g), h = warmth(g, ALL, 1.1); await rug(g, { z: -0.25 }); const robe = await R.fabric('#a2a79f', 'rough_linen', 2), limb = (x0, z0, x1, z1, y0, r0, r1) => { const o = R.loft(g, 90, 90, robe); o.shape((u, v) => { const a = v * 6.283185, r = mix(r0, r1, u) * (u > 0.93 ? Math.sqrt(Math.max(0, 1 - ((u - 0.93) / 0.07) ** 2)) : 1), f = 0.007 * Math.sin(a * 5 + u * 9) * Math.sin(u * 13 + a * 2) + 0.006 * (R.fbm(a * 3, u * 12, 3) - 0.5); return [mix(x0, x1, u) + Math.cos(a) * (r * 1.15 + f), y0 + Math.sin(a) * (r * 0.82 + f), mix(z0, z1, u), v * 0.6, u * 0.55]; }); }; limb(0.14, 0.3, 0.13, -0.33, 0.125, 0.115, 0.09); limb(-0.13, 0.3, -0.12, -0.33, 0.125, 0.115, 0.09);
        const hand = await P.clothedHand(g, 'right', { color: '#a2a79f', len: 0.5, seed: 5 }); R.lamp(g, 0.5, 0.55, -0.35, { color: '#ffb866', power: 0.7, far: 1.6 }); R.lamp(g, -0.3, 0.9, 0.3, { color: '#8fd6e4', power: 0.9, far: 2 });
        return { frame(t) { w(t, ALL, 1); h(t); const k = ease(ramp(t, 27.66, 0.28)); hand.position.set(0.145, 0.24, -0.04); hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, -0.06, -1).normalize(), V(0, -1, 0.06).normalize())); hand.curl([mix(0.2, 0.55, k), mix(0.2, 0.0, k), mix(0.25, 0.95, k), mix(0.3, 0.98, k), mix(0.32, 1, k)], -0.6); } }; },
      cam: (t, l, p) => [mix(0.62, 0.52, ease(p)), mix(0.62, 0.56, p), mix(0.12, 0.0, p), 0.12, mix(0.22, 0.23, p), -0.14, 34] },
    // the call to prayer has it: a minaret far off against the cloud, empty. Nobody, no glow
    { at: 28.95, ...DIM, sky: 'qwantani_dusk_2_puresky', skyPower: 0.14, env: 0.5, exp: 1.45, sun: { az: 38, el: 24, power: 3.2, color: '#bcd8e6', area: 22, at: [0, 5, -34], soft: 0.03 }, fog: ['#15303a', 0.014],
      async build(g) { await land(g, { stones: 180 }); const m = await R.scan('clay_plaster', 0.5, { color: '#dfe6e4', metalness: 0 }); R.minaret(g, m, -0.6, -34, 1).traverse((o) => o.isMesh && o.material.metalness === 1 && (o.material = m)); const dark = new THREE.MeshStandardMaterial({ color: '#080c0e', roughness: 1 }); for (const y of [5, 9.5, 14]) { R.box(g, 0.42, 1.3, 0.1, dark, -0.6, y, -31.98); R.add(g, new THREE.CylinderGeometry(0.21, 0.21, 0.1, 20), dark, -0.6, y + 0.65, -31.98).rotation.x = Math.PI / 2; } for (const y of [11.6, 16.2]) R.box(g, 4.5, 0.25, 4.5, m, -0.6, y, -34); const rm = await P.wetRock('#6d777d', { rep: 0.3 }); for (const [x, z, r, i] of [[-9, -40, 3.4, 2], [7.5, -36, 2.2, 8], [12, -46, 4.5, 11]]) { const o = P.boulder(g, rm, r, { seed: i, sq: [1.6, 0.6, 1], seg: 90 }); o.position.set(x, r * 0.2, z); } const cl = R.haze(g, 50, { at: [0, 18, -80], area: [100, 20, 20], size: 20, alpha: 0.3, color: '#1e3844', drift: 2.5 }), mist = R.haze(g, 30, { at: [0, 0.6, -28], area: [44, 1.4, 8], size: 6, alpha: 0.18, color: '#6a8d96', drift: 0.8 }), birds = R.birds(g, 5, { at: [-10, 14, -40], span: 5, size: 0.4 }); return { frame(t) { cl(t); mist(t); birds(t - 29); } }; },
      cam: (t, l, p) => [mix(1.0, 0.2, p), mix(1.4, 2.2, ease(p)), mix(8, 5, ease(p)), -0.4, mix(8.5, 10.5, ease(p)), -34, 40] },
    // so when the speaker comes to speak of its meaning: an empty mat, a lamp, and men who sit to listen
    { at: 31.45, ...NIGHT, exp: 1.5,
      async build(g) { const c = await circle(g), a = air(g), h = warmth(g, ALL, 0.6); return { frame(t) { a(t); c.w(t, ALL, 0.8); c.l(t); h(t); c.m.forEach((m, i) => m.pose(t, { ...KNEEL, wind: 0.08, nod: 0.12 + 0.03 * Math.sin(t * 0.8 + i * 2), lean: 0.03 })); } }; },
      cam: (t, l, p) => [mix(1.5, 0.7, ease(p)), mix(2.35, 2.0, p), mix(3.6, 3.15, ease(p)), 0.05, mix(0.4, 0.45, p), -0.5, 42] },
    // there is no god but God: the night land and its hills. Nobody, no glow
    { at: 34.5, ...DIM, skyPower: 0.11, exp: 1.6,
      async build(g) { await R.ground(g, 'dry_ground_01', (x, z) => 0.06 * R.fbm(x * 0.7, z * 0.7, 4) + R.dunes(9, 22)(x, z), { size: 240, seg: 520, rep: 0.4, color: '#727a80' }); await R.scatter(g, 'namaqualand_stones_01', R.spread(160, 12, [-8, 8], [-14, 6], { s: [0.3, 1.4] }), { size: 0.22 }); const cl = R.haze(g, 50, { at: [0, 20, -90], area: [130, 18, 30], size: 24, alpha: 0.3, color: '#16303c', drift: 4 }), mist = R.haze(g, 34, { at: [0, 0.5, -24], area: [60, 1.2, 24], size: 8, alpha: 0.17, color: '#456f7a', drift: 1.2 }); return { frame(t) { cl(t); mist(t); } }; },
      cam: (t, l, p) => [mix(-0.5, 0.2, p), 3.2, 10, 0, mix(3.2, 4.2, ease(p)), -20, 48] },
    // Muhammad is the Messenger of God: the calm sea under cloud. Nobody, no glow
    { at: 35.75, ...DIM, sky: 'qwantani_dusk_2_puresky', skyPower: 0.1, env: 0.36, lens: 0.003, sun: { ...DIM.sun, az: -130, el: 24, power: 0.9 },
      async build(g) { const s = await P.sea(g, { y: 0, amp: 0.2, rough: 0.3, shine: 0.6 }), cl = R.haze(g, 50, { at: [0, 16, -90], area: [140, 16, 20], size: 30, alpha: 0.22, color: '#1c3440', drift: 2 }); s.uK.value = 0.5; return { frame(t) { s.uT.value = t; cl(t); } }; },
      cam: (t, l, p) => [mix(6, 5.6, p), mix(3.4, 3.7, ease(p)), 4, -1, mix(4.6, 5.2, p), -30, 46] },
    // we should say to him: tell us more. The listeners lean in toward the lamp
    { at: 37.15, ...NIGHT, exp: 1.5,
      async build(g) { const c = await circle(g), a = air(g), h = warmth(g, ALL, 0.6); return { frame(t) { a(t); c.w(t, ALL, 0.9 + 0.4 * ramp(t, 37.6, 1)); c.l(t, 1 + 0.25 * ramp(t, 37.7, 0.8)); h(t); c.m.forEach((m, i) => { const k = ease(ramp(t, 37.35 + i * 0.14, 0.8)); m.pose(t, { ...KNEEL, wind: 0.06, lean: 0.03 + 0.3 * k, nod: 0.12 - 0.22 * k, L: [0.15, 0.87, 0.26 + 0.08 * k], R: [-0.15, 0.87, 0.26 + 0.08 * k] }); }); } }; },
      cam: (t) => { const p = ease(ramp(t, 37.15, 4.6)); return [mix(-0.8, -1.3, p), mix(2.15, 2.9, p), mix(3.0, 4.1, p), 0, mix(0.45, 0.4, p), -0.45, 42]; } },
  ],
};
export default film;
