import * as R from '../engine/real.js';
import * as D from '../engine/x/deep.js';
import { FILM, NIGHT, MACRO, SUN, man, dusk, air, specks, glide, ease, css } from '../engine/x/look.js';
import { hs, block } from '../engine/x/stone.js';
import { blackStone, boulder, stand, shutterWindow, honeyJar, honeyFall, jarLevel, ankles } from '../engine/x/p-deep-a.js';
import { THREE, mix, ramp, clamp } from '../engine/base.js';

// a narrow lane at night whose shutters keep opening on a cold glare; he lowers his eyes. Gold is only the honey: the sweetness
const S = R.smooth, X = 1.3, Y = 1.05;
const LANE = { ...NIGHT, env: 0.09, exp: 1.35, fog: ['#041219', 0.045], sun: { ...SUN, az: -86, el: 62, power: 1.6, area: 7, at: [0, 0, -4] }, bloom: 0.17, lens: 0.007 };

// the lane itself: wet cobbles, two old walls, shuttered windows. open(i, w) gives each window 0..1
async function lane(g, { lit = 6, near = 0.5, upper = true } = {}) {
  const gr = await R.ground(g, 'cobblestone_floor_08', (x, z) => 0.018 * (R.fbm(x * 2.2, z * 2.2, 3) - 0.5), { size: 110, seg: 420, rep: 0.62, color: '#5a6165', normal: 2.2 });
  Object.assign(gr.material, { roughnessMap: null, metalnessMap: null, roughness: 0.4, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.3 });
  const wm = await R.scan('medieval_wall_01', 0.42, { color: '#626a6c', metalness: 0, normalScale: new THREE.Vector2(1.8, 1.8) });
  const mats = { wood: await R.scan('old_planks_02', 1.5, { color: '#6d5c4c', metalness: 0 }), iron: await R.scan('rusty_metal_02', 2, { color: '#4d5052' }), stone: await blackStone({ color: '#707a7d', rep: 0.9, rough: 0.8 }) };
  const W = [], zc = -12, len = 36;
  for (const s of [-1, 1]) {
    const L = [];
    for (let i = 0; i < 11; i++) { const z = 1.9 - i * 2.35 - (s > 0 ? 1.15 : 0); L.push({ z, y: Y, w: 0.74, h: 1.08, low: true }); if (upper && i % 2 === (s > 0 ? 1 : 0)) L.push({ z: z - 0.5, y: 2.85, w: 0.6, h: 0.86 }); }
    R.wall(g, len, 6.5, 0.5, wm, L.map((q) => ({ x: s < 0 ? -(q.z - zc) : q.z - zc, y: q.y, w: q.w, h: q.h, flat: true })), { x: s * (X + 0.25), z: zc, ry: (-s * Math.PI) / 2, y: -0.05 });
    for (const q of L) W.push({ ...q, s });
    for (let i = 0; i < 26; i++) { const h = 0.16 + 0.14 * hs(i, s + 3), b = R.add(g, block(0.12, h, 0.4 + 0.5 * hs(i, s + 5), (i % 5) + 2, 0.025, [6, 6, 14]), mats.stone, s * (X - 0.02), h / 2 - 0.02, 3.5 - i * 0.95 - 0.3 * hs(i, s + 7)); b.rotation.y = 0.04 * (hs(i, 2) - 0.5); }
  }
  W.sort((a, b) => b.z - a.z);
  let lamps = 0;
  W.forEach((q, i) => { q.i = i; const light = q.low && q.z < near && lamps < lit ? 3.4 : 0; if (light) lamps++; q.f = shutterWindow(g, mats, { x: q.s * X, y: q.y - 0.05, z: q.z, ry: (-q.s * Math.PI) / 2, w: q.w, h: q.h, seed: i + 1, light, pool: q.low }); });
  dusk(g, 0.22, { at: [0, 5, -48], size: 40 });
  const mist = R.haze(g, 22, { at: [0, 0.35, -9], area: [2, 0.6, 18], size: 1.6, alpha: 0.1, color: '#3d6d78', drift: 0.25 }), a = D.snow(g, { at: [0, 1.6, -2], area: [2.4, 3, 7], n: 260, size: 0.005, rise: -0.03, near: 8, nearSize: 0.02, color: '#cfe4ef' });
  return { W, frame(t, open) { mist(t); a(t); W.forEach((q) => q.f(open(q), t)); } };
}
const at = (t, t0, d = 0.28) => ease(ramp(t, t0, d));

// the jar on a wet black ledge in the dark lane
async function ledgeJar(g, { win = true } = {}) {
  const stone = await blackStone({ scan: 'rock_boulder_dry', color: '#0d1113', rep: 2.6, rough: 0.24, bump: 7 }); R.add(g, block(1.1, 0.16, 0.34, 6, 0.016, [120, 24, 40]), stone, 0, -0.08, -0.065);
  const geo = [0, 1, 2].map((k) => boulder(60 + k, 18, { flat: 0.6 })); for (let i = 0; i < 16; i++) { const x = (hs(i, 1) - 0.5) * 0.7, z = -0.05 - hs(i, 2) * 0.22; if (Math.hypot(x, z) < 0.11) continue; stand(g, geo[i % 3], stone, x, 0, z, 0.006 + 0.022 * hs(i, 3) ** 2, i); }
  const jar = await honeyJar(g);
  R.lamp(g, -0.35, 0.3, 0.22, { color: '#9fd4ea', power: 0.13, far: 1.3 }); R.lamp(g, 0.28, 0.2, -0.18, { color: '#8fd6e4', power: 0.35, far: 1 });
  const back = [];
  if (win) { const mats = { wood: await R.scan('old_planks_02', 1.5, { color: '#6d5c4c', metalness: 0 }), iron: await R.scan('rusty_metal_02', 2, { color: '#4d5052' }), stone }; const wm = await R.scan('medieval_wall_01', 0.42, { color: '#3c4346', metalness: 0 }); const P = [[-0.75, 0], [0.55, 0.2], [1.5, -0.1]]; R.wall(g, 7, 5, 0.4, wm, P.map(([x, y]) => ({ x, y: y + 0.7, w: 0.74, h: 1.08, flat: true })), { z: -3.4, y: -1 }); for (const [i, [x, y]] of P.entries()) back.push(shutterWindow(g, mats, { x, y: y - 0.3, z: -3.2, seed: i + 2, pool: false })); }
  return { jar, back };
}

export default {
  real: true, ...FILM, source: 'eA2Uu1gnJz0', css: css(86, 72),
  voice: [0, 19.85], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, to: 23, hookTo: 3.2, endAt: 19.8,
  hook: 'حلاوةُ الإيمان<br><em>في قلبك</em>', end: '<b>«غض البصر من أعظم العبادات»</b><p>الشيخ عبدالسلام الشويعر</p>',
  caps: ['احرص@0 حرصًا@.72 تامًّا@1.6', 'على@2.64 غضّ@2.92 البصر،@3.22', 'هذا@3.64 من@4.58 أهم@4.72 الأمور@4.98', 'وغضّ@5.36 البصر@6.36 من@6.7 أعظم@6.82 العبادات@7.18', 'التي@7.86 توقع@8.26 في@8.74 القلب@8.86', 'حلاوة@9.2 الإيمان@9.66', 'وتعرفون@10.1 حديث@11.32 ابن_مسعود@11.6', 'رضي@12 الله@12.2 عنه@12.3', 'النبي@12.7 ﷺ@13.4 قال:@14.18', '«من@14.44 غضّ@14.64 بصره@15.34', 'وهو@15.9 قادر@16.36', 'ابتغاء@16.78 ما@17.26 عند@17.38 الله@17.56', 'أعقب@17.78 الله@18.18 في@18.34 قلبه@18.54', 'حلاوة@18.84 الإيمان»@19.22'],
  sfx: [[-0.6, 'wind', -36, 11], [0.0, 'doorcreak', -30], [0.72, 'dooropen', -27], [1.6, 'dooropen', -26], [3.2, 'doorshut', -23], [3.75, 'doorshut', -27], [5.4, 'room', -36, 2.4], [9.18, 'drip', -20], [10.15, 'doorshut', -24], [10.75, 'doorshut', -26], [11.3, 'doorshut', -28], [12.2, 'night', -38, 5.6], [13.2, 'doorshut', -31], [15.3, 'doorshut', -19], [16.75, 'doorcreak', -30], [17.08, 'doorshut', -20], [17.75, 'pour', -30, 1.9], [20.0, 'night', -36, 3]],
  shots: [
    // be very careful: the lane at night, and one shutter after another bursts open on both sides
    { at: -9, ...LANE,
      async build(g) { const L = await lane(g, { lit: 7 }), m = await man(g); const order = L.W.filter((q) => q.low && q.z < 1); const T = [-0.05, 0.38, 0.72, 1.12, 1.6, 1.95, 2.2, 2.4];
        return { frame(t) { L.frame(t, (q) => { const k = order.indexOf(q); return k >= 0 && k < 8 ? at(t, T[k], 0.26) : !q.low && q.z < -3 ? 0.7 * at(t, 1.2 + 0.15 * (q.i % 7), 0.3) : k >= 8 ? at(t, 2.3 + 0.03 * k, 0.4) : 0; }); const z = -2.6 - 0.28 * Math.max(0, t); m.root.position.set(0.05, 0, z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.3, pace: 1.2, wind: 0.3, nod: 0.04 }); } }; },
      cam: (t) => glide(t, -0.6, 3.2, [-0.25, 1.35, 3.1, 0, 1.6, -6, 50], [0.1, 1.5, 1.2, 0, 1.4, -6, 50]) },
    // lower the gaze: he bows his head and walks on, and the shutters he passes slam behind him
    { at: 2.55, ...LANE,
      async build(g) { const L = await lane(g, { lit: 7, near: 1.5 }), m = await man(g), rim = R.lamp(g, 0, 2.3, -4, { color: '#cfe0ff', power: 6, far: 3.5 }); R.lamp(g, -0.9, 1.9, -0.4, { color: '#7fb6c9', power: 2.2, far: 3 });
        return { frame(t) { const z = -1.3 - 0.75 * (t - 2.55); L.frame(t, (q) => { if (!q.low) return 0.5; if (q.z > -6.5) return 1 - at(t, 2.84 + 0.085 * clamp(1.9 - q.z, 0, 9), 0.17); return 1; }); m.root.position.set(0, 0.005, z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.75, pace: 1.3, wind: 0.2, nod: mix(0.02, 0.62, at(t, 2.75, 0.5)), lean: 0.05 * at(t, 2.75, 0.5), L: [0.25, 0.9, 0.08], R: [-0.25, 0.9, 0.08] }); rim.position.set(0, 2.2, z - 1.1); } }; },
      cam: (t) => { const d = 0.75 * (t - 2.55); return [mix(0.3, 0.12, ramp(t, 2.55, 1.1)), 1.5, 1.6 - d * 0.8, 0, 1.28, -3.2 - d, 42]; } },
    // of the weightiest matters: low beside him, his sandals take the wet stones while the cold pools slide past
    { at: 3.62, ...LANE, env: 0.1, exp: 1.3, lens: 0.005, hand: 0.35, sun: { ...SUN, az: -70, el: 40, power: 3, area: 2, at: [0, 0, -3] },
      async build(g) { const L = await lane(g, { lit: 7, near: 2, upper: false }), m = await man(g, { barefoot: false }); ankles(m); const l = R.lamp(g, 0.5, 0.45, -3, { color: '#b9d4ff', power: 0.7, far: 2 }), f = R.lamp(g, -0.55, 0.25, -3, { color: '#8fd6e4', power: 0.5, far: 1.6 });
        return { frame(t) { const z = -1.4 - 0.72 * (t - 3.62); L.frame(t, (q) => (q.low ? 1 : 0)); m.root.position.set(0, 0.004, z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.72, pace: 1.3, wind: 0.1, nod: 0.6, L: [0.25, 0.9, 0.08], R: [-0.25, 0.9, 0.08] }); l.position.set(0.6, 0.5, z - 0.7); f.position.set(-0.5, 0.3, z + 0.5); } }; },
      cam: (t) => { const z = -1.4 - 0.72 * (t - 3.62), p = ease(ramp(t, 3.62, 1.7)); return [mix(1.35, 1.1, p), mix(0.3, 0.36, p), z - mix(0.7, 0.95, p), 0, 0.13, z, 31]; } },
    // and among the greatest of worship: from above, he walks the dark middle, head down, between two rows of glare
    { at: 5.34, ...LANE, env: 0.1, fog: ['#041219', 0.028], lens: 0.006, sun: { ...SUN, az: -90, el: 70, power: 1.4, area: 7, at: [0, 0, -5] },
      async build(g) { const L = await lane(g, { lit: 8, near: 0 }), m = await man(g), rim = R.lamp(g, 0, 2.6, -4, { color: '#cfe0ff', power: 6, far: 3.5 });
        return { frame(t) { const z = -3.0 - 0.62 * (t - 5.34); L.frame(t, () => 1); m.root.position.set(0, 0.005, z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.65, pace: 1.2, wind: 0.2, nod: 0.6, lean: 0.07, L: [0.25, 0.9, 0.08], R: [-0.25, 0.9, 0.08] }); rim.position.set(0, 2.5, z - 0.9); } }; },
      cam: (t) => { const p = ease(ramp(t, 5.34, 2.5)), z = -3.0 - 0.62 * (t - 5.34); return [mix(0.35, -0.1, p), mix(4.9, 5.6, p), z + mix(3.0, 3.5, p), 0, 0.5, z - 1.0, 46]; } },
    // which lets fall into the heart: one slow heavy drop of honey, and it lands on the sweetness
    { at: 7.84, ...MACRO, env: 0.1, exp: 1.35, lens: 0.0022, bloom: 0.14, sun: { ...SUN, az: -125, el: 40, power: 2.2, area: 0.5, at: [0, 0.1, 0] }, focus: 0.62,
      async build(g) { const { jar, back } = await ledgeJar(g), fall = honeyFall(g, { from: 0.4 }), a = specks(g, { color: '#cfe4ef', n: 140 });
        return { frame(t) { a(t); back.forEach((b, i) => b(i === 1 ? 0 : 1, t, 0.17)); const land = 9.2, k = 0.025 * at(t, land, 0.5), top = jarLevel(k), u = clamp((t - 8.45) / (land - 8.45)), foot = t < 8.45 ? mix(0.4, 0.245, ease(ramp(t, 7.84, 0.61))) : mix(0.245, top, u * u), q = Math.max(0, t - land), bump = t > land ? Math.sin(q * 16) * Math.exp(-q * 5) : 0;
          jar(0.07 + k, 0.7 + 0.5 * S(9.15, 9.35, t), t, bump); fall({ at: t < land ? foot : null, thin: t < 8.45 ? 1 : 1 - 0.9 * u, stream: t >= land ? 0.55 * (1 - S(9.3, 9.9, t)) : 0, to: jarLevel(0.07 + k), t }); } }; },
      cam: (t) => glide(t, 7.84, 2.2, [0.1, 0.36, 0.9, 0, 0.17, 0, 30], [0.05, 0.28, 0.65, 0, 0.1, 0, 30]) },
    // and you know the hadith: with nobody there, the shutters along the wall swing to of themselves, one after another
    { at: 10.04, ...LANE, fog: ['#041219', 0.035], sun: { ...SUN, az: -86, el: 55, power: 1.3, area: 7, at: [0, 0, -4] },
      async build(g) { const L = await lane(g, { lit: 8, near: 2, upper: false }); const row = L.W.filter((q) => q.s < 0);
        return { frame(t) { L.frame(t, (q) => { const k = row.indexOf(q); return 1 - at(t, k < 0 ? 10.4 : 10.22 + 0.36 * k, 0.24); }); } }; },
      cam: (t) => glide(t, 10.04, 2.1, [1.0, 1.65, 2.9, -1.3, 1.45, -2.4, 44], [0.9, 1.55, 2.2, -1.3, 1.4, -3.2, 44]) },
    // of Ibn Masud, from the Prophet: the jar waits on its stone while the windows behind it go dark. Nobody
    { at: 11.98, ...MACRO, env: 0.1, exp: 1.35, lens: 0.006, bloom: 0.14, sun: { ...SUN, az: -125, el: 40, power: 2.2, area: 0.5, at: [0, 0.1, 0] }, focus: 0.86,
      async build(g) { const { jar, back } = await ledgeJar(g), a = specks(g, { color: '#cfe4ef', n: 140 });
        return { frame(t) { a(t); jar(0.095, 0.8, t, 0); back.forEach((b, i) => b(1 - at(t, [12.5, 13.3, 14.0][i], 0.22), t, 0.22)); } }; },
      cam: (t) => glide(t, 11.98, 2.45, [-0.22, 0.2, 0.94, 0, 0.13, 0, 32], [0.16, 0.17, 0.8, 0, 0.12, 0, 32]) },
    // whoever lowers his gaze: close on one blazing window as its shutter swings to, and shuts
    { at: 14.4, ...LANE, env: 0.12, exp: 1.4, lens: 0.006, fog: ['#041219', 0.02], sun: { ...SUN, az: -40, el: 40, power: 1.2, area: 2, at: [0, 1.5, 0] },
      async build(g) { const wm = await R.scan('medieval_wall_01', 0.6, { color: '#6d7577', metalness: 0, normalScale: new THREE.Vector2(2, 2) }), mats = { wood: await R.scan('old_planks_02', 1.8, { color: '#77644f', metalness: 0 }), iron: await R.scan('rusty_metal_02', 2.4, { color: '#55585a' }), stone: await blackStone({ color: '#7c878a', rep: 1.4, rough: 0.75 }) }; R.wall(g, 5, 5, 0.5, wm, [{ x: 0, y: 1.0, w: 0.74, h: 1.08, flat: true }], { z: -0.25 }); const w = shutterWindow(g, mats, { x: 0, y: 1.0, z: 0, light: 2.6, pool: false }), a = D.snow(g, { at: [0, 1.5, 0.5], area: [1.6, 1.8, 1], n: 160, size: 0.003, rise: -0.04, color: '#cfe4ef', near: 6, nearSize: 0.012 }); R.lamp(g, -1.1, 2.6, 0.9, { color: '#7fb6c9', power: 2.4, far: 3.5 });
        return { frame(t) { a(t); const k = ease(ramp(t, 14.75, 0.65)); w(1 - k * k * 0.5 - 0.5 * S(15.15, 15.34, t) + (t > 15.34 ? 0.025 * Math.abs(Math.sin((t - 15.34) * 28)) * Math.exp(-(t - 15.34) * 14) : 0), t, 1, 0.16); } }; },
      cam: (t) => glide(t, 14.4, 1.5, [0.75, 1.65, 2.5, 0, 1.52, 0, 36], [0.42, 1.6, 2.05, 0, 1.52, 0, 36]) },
    // while he is able to look, seeking what is with God: one window stands wide before us, then shuts, and the lane is dark
    { at: 15.86, ...LANE, fog: ['#041219', 0.035], sun: { ...SUN, az: -86, el: 55, power: 1.1, area: 7, at: [0, 0, -4] },
      async build(g) { const L = await lane(g, { lit: 7, near: 0, upper: false }); const last = L.W.find((q) => q.s < 0 && q.z < -1);
        this.win = last;
        return { frame(t) { L.frame(t, (q) => (q === last ? 1 - at(t, 16.82, 0.3) : q.z < last.z - 2 ? 0.8 * (1 - at(t, 16.3 + 0.03 * q.i, 0.25)) : 0)); } }; },
      cam(t) { const q = this.win ?? { z: -2.8 }, p = ease(ramp(t, 15.86, 1.9)); return [mix(0.95, 0.7, p), 1.6, q.z + mix(2.5, 1.9, p), -1.3, 1.45, q.z - 0.15, 42]; } },
    // God puts into his heart the sweetness of faith: honey folds down into the jar until it is full and alight
    { at: 17.7, ...MACRO, env: 0.08, exp: 1.3, lens: 0.0025, bloom: 0.15, sun: { ...SUN, az: -125, el: 40, power: 1.8, area: 0.5, at: [0, 0.1, 0] }, focus: (t) => mix(0.62, 0.7, ramp(t, 19, 2)),
      async build(g) { const { jar } = await ledgeJar(g, { win: false }), fall = honeyFall(g, { from: 0.42 }), a = specks(g, { color: '#ffd9a0', n: 200 });
        return { frame(t) { a(t); const k = 0.1 + 0.82 * ease(ramp(t, 17.75, 2.0)), on = 1 - S(19.6, 20.1, t), q = Math.max(0, t - 19.9);
          jar(k, 0.75 + 0.15 * S(18.0, 18.6, t) + 0.6 * S(18.84, 19.6, t), t, 0.25 * on + 0.6 * Math.sin(q * 12) * Math.exp(-q * 4)); fall({ at: null, stream: S(17.72, 17.95, t) * on, to: jarLevel(k), t }); } }; },
      cam: (t) => glide(t, 17.7, 4.5, [0.09, 0.32, 0.68, 0, 0.11, 0, 30], [-0.04, 0.25, 0.6, 0, 0.095, 0, 30]) },
  ],
};
