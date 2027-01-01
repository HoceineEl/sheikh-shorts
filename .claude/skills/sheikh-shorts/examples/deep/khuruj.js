import * as R from '../engine/real.js';
import * as X from '../engine/x/a6.js';
import * as D from '../engine/x/deep.js';
import { rooms } from '../engine/x/hotel.js';
import { carried } from '../engine/x/night.js';
import { rock, block, hs } from '../engine/x/stone.js';
import { THREE, mix, ramp, clamp } from '../engine/base.js';

// outside the door there is a gale in the dark. The words are said on the sill, and a lit road opens. Gold is the covering he is given
const ease = (p) => p * p * (3 - 2 * p), S = R.smooth, fr = (v) => v - Math.floor(v);
const SUN = { az: -82, el: 26, power: 3.6, color: '#8fd6e4', area: 9, at: [0, 1, 0], soft: 0.025 };
const NIGHT = { sky: 'qwantani_moonrise_puresky', bg: '#02080b', env: 0.14, exp: 1.5, lens: 0.009, con: 1.25, sat: 1.1, vignette: 0.55, bloom: 0.16, fog: ['#07242d', 0.035], sun: SUN, hand: 0.6, ao: 0.35 };
const man = (g, o = {}) => R.person(g, { who: 'man', head: 'bare', headColor: '#c8c4b6', robe: '#8b8d86', sash: '#3a4144', seed: 5, detail: 1, ...o });
// wind you can see: dust streaks and torn mist crossing the frame; k = strength, gap = half width of calm air round x = 0
function gale(g, { at = [0, 1.6, 0], area = [10, 4, 10], n = 900, mist = 1 } = {}) {
  const b = R.bills(g, n, { stretch: 16, color: '#b9d2d6' }), m = 46, c = R.bills(g, m, { map: R.puffMap(4), color: '#4f7f8a' });
  return (t, k = 1, gap = 0) => { for (let i = 0; i < n; i++) { const v = 7 + 7 * hs(i, 4), x = (fr(hs(i, 1) + (t * v) / area[0]) - 0.5) * area[0], e = gap > 0 ? S(gap * 0.75, gap * 1.15, Math.abs(x + at[0])) : 1; b.P.set([at[0] + x, at[1] + (hs(i, 2) - 0.5) * area[1] + 0.12 * Math.sin(x * 2 + i), at[2] + (hs(i, 3) - 0.5) * area[2]], i * 3); b.D.set([0.005 + 0.011 * hs(i, 5), 0.8 * k * e * (0.4 + 0.6 * hs(i, 6)), Math.PI / 2 + 0.12 * Math.cos(x * 2 + i), 0], i * 4); } b.up();
    for (let i = 0; i < m; i++) { const x = (fr(hs(i, 11) + (t * (2.6 + 2 * hs(i, 14))) / (area[0] * 1.4)) - 0.5) * area[0] * 1.4, e = gap > 0 ? S(gap * 0.9, gap * 1.9, Math.abs(x + at[0])) : 1; c.P.set([at[0] + x, at[1] * 0.6 + (hs(i, 12) - 0.5) * area[1] * 0.8, at[2] + (hs(i, 13) - 0.5) * area[2]], i * 3); c.D.set([1.6 + 2.4 * hs(i, 15), 0.14 * k * e * mist, hs(i, 16) * 6 + t * 0.6, 0], i * 4); } c.up(); };
}
const ground = (g, o = {}) => R.ground(g, 'cobblestone_floor_08', (x, z) => 0.02 * (R.fbm(x * 1.5, z * 1.5, 3) - 0.5) + 0.1 * S(1.6, 3, Math.abs(x)) * R.fbm(x, z, 3), { size: 120, seg: 420, rep: 0.45, color: '#85898a', ...o });
// the lane: old stone walls on both sides that end, and lamps on brackets
async function lane(g, { n = 11, lit = 4 } = {}) {
  await ground(g); const wm = await rock('#9a958a', 'medieval_wall_01', 0.42), im = new THREE.MeshPhysicalMaterial({ color: '#15181a', metalness: 0.8, roughness: 0.5 }), L = [];
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const h = 3.4 + 1.2 * hs(i, s + 3) - i * 0.22, z = -1.4 - i * 4.3, b = R.add(g, block(0.6, h, 4.35, (i + 2 + s) % 5, 0.05, [6, 20, 24]), wm, s * (2.15 + 0.1 * hs(i, s + 5)), h / 2 - 0.05, z); b.castShadow = true; }
  for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, z = -0.6 - i * 2.7, x = s * 1.5; R.box(g, 0.5, 0.03, 0.03, im, s * 1.7, 2.42, z); const l = await D.lantern(g, { x, y: 1.98, z, size: 0.42, power: 5, far: 5.5, light: i < lit, halo: 0.9 }); L.push(l); }
  D.pool(g, { at: [0, 4, -60], size: 60, color: '#3f93a6', power: 0.45 });
  return { L, frame(t, on, sway = 0) { L.forEach((l, i) => { l(t, on(i)); l.o.rotation.z = sway * 0.16 * Math.sin(t * 5 + i * 1.7) + 0.02 * Math.sin(t * 1.3 + i); }); } };
}

export default {
  real: true, fine: true, crisp: true, sharp: 0.45, grain: 0.02, spp: 12, source: 'Gq7pVr-xuhI', voice: [0, 23.66], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, to: 27.4, hookTo: 3.0, endAt: 23.5,
  hook: 'قبل أن تخرج…<br><em>قلها عند الباب</em>', end: '<b>«هُديتَ وكُفيتَ ووُقيت»</b><p>رواه أبو داود</p><p>الشيخ عبد الرزاق البدر</p>', ref: '',
  css: '.shade{background:linear-gradient(180deg,transparent 62%,rgba(0,5,8,.5) 84%,rgba(0,5,8,.72))}.cap{top:1440px;font-size:58px;font-weight:800;line-height:1.5;text-shadow:0 2px 14px rgba(0,8,12,.95)}.hook{font-size:88px;top:230px;text-shadow:0 0 36px rgba(0,20,28,.9)}.end{background:rgba(0,8,12,.55)}.end b{font-size:82px}.end p{font-size:46px;color:#d5dfda}',
  sfx: [[-0.6, 'wind', -27, 3.4], [0.5, 'doorcreak', -31], [2.9, 'dooropen', -24], [3.1, 'wind', -24, 3.4], [6.3, 'wind', -27, 3.2], [9.5, 'wind', -35, 2.8], [10.95, 'fire', -31, 1.4], [12.3, 'wind', -26, 2.1], [14.4, 'night', -36, 12], [18.4, 'fire', -36, 7]],
  caps: ['أن@0 النبي@.38 ﷺ@.74 قال:@2.12', 'إذا@2.9 خرج@3.06 الرجل@3.42 من@3.88 بيته@4.06', 'فقال:@4.54 باسم@4.96 الله@5.32', 'توكلت@5.58 على@6.28 الله@6.52', 'لا@6.84 حول@7.04 ولا@7.42 قوة@7.64 إلا@8.2 بالله@8.54', 'قال:@9.54 يقال@9.74 حينئذٍ:@10.28', 'هُديت@10.98', 'وكُفيت@12.42 ووُقيت@13.02', 'فتنحى@14.45 له@15.02 الشيطان@15.18', 'فيقول@15.8 له@16.54 شيطان@17.06 آخر:@17.66', 'كيف@18.52 لك@18.76 برجلٍ@19.04', 'قد@19.6 هُدي@20.08 وكُفي@20.46 ووُقي؟@21.4', 'رواه@22.24 أبو@22.72 داود@23.06'],
  shots: [
    // the Prophet's name ﷺ: a shut door from inside, the gale pushing its light through the cracks. Nobody
    { at: -9, ...NIGHT, env: 0.1, fog: ['#04161d', 0.03], sun: { ...SUN, az: -90, el: 20, power: 2, area: 3, at: [0, 1, 0] },
      async build(g) { const wm = await R.scan('plastered_wall_04', 0.4, { color: '#8a8272', metalness: 0 }), fl = await R.scan('wood_table_worn', 0.6, { color: '#8a6a50', metalness: 0 }); R.wall(g, 5, 3.6, 0.3, wm, [{ x: 0, y: 0, w: 1.22, h: 2.76, flat: true }], { z: 0 }); R.box(g, 5, 0.1, 6, fl, 0, -0.05, 2.8); for (const s of [-1, 1]) R.box(g, 0.2, 3.6, 6, wm, s * 1.9, 1.8, 2.8); const r = await rooms(g, [{ x: 0, y: 0, z: 0.1 }], { warm: '#6fc3d4', wood: '#7a563c' }), under = R.lamp(g, 0, 0.12, 0.35, { color: '#8fdcea', power: 0.5, far: 2.4 }), tr = R.lamp(g, 0, 2.5, 0.6, { color: '#8fdcea', power: 1.6, far: 4 }), l = await D.lantern(g, { x: -1.35, y: 0.72, z: 0.75, size: 0.36, power: 3, far: 5, halo: 0.6, shadow: true }); R.box(g, 0.5, 0.72, 0.5, fl, -1.4, 0.36, 0.75); const d = D.snow(g, { at: [0, 1.2, 1.2], area: [3, 3, 3], n: 260, size: 0.005, rise: -0.03, nearSize: 0.02 }); return { frame(t) { d(t); l(t, 0.9 + 0.1 * Math.sin(t * 17)); const k = 0.5 + 0.5 * Math.sin(t * 7) * Math.sin(t * 2.3); r(t, () => [0.012 * (0.5 + 0.5 * Math.sin(t * 19)) * k, 0.42 + 0.2 * k]); under.intensity = 0.4 + 0.5 * k; tr.intensity = 1.2 + 0.8 * k; } }; },
      cam: (t, l) => { const p = ease(ramp(t, -0.6, 3.4)); return [mix(0.7, 0.1, p), mix(0.8, 1.25, p), mix(4.4, 3.3, p), 0, mix(1.35, 1.3, p), 0, 48]; } },
    // a man goes out of his house: the door swings in and the dark gale is there
    { at: 2.82, ...NIGHT, env: 0.1, fog: ['#04161d', 0.02], sun: { ...SUN, az: -88, el: 24, power: 4.5, area: 3, at: [0, 1, 0] },
      async build(g) { const wm = await R.scan('plastered_wall_04', 0.4, { color: '#8a8272', metalness: 0 }), fl = await R.scan('wood_table_worn', 0.6, { color: '#8a6a50', metalness: 0 }); R.wall(g, 5, 3.6, 0.3, wm, [{ x: 0, y: 0, w: 1.22, h: 2.76, flat: true }], { z: 0 }); R.box(g, 5, 0.1, 6, fl, 0, -0.05, 2.85); for (const s of [-1, 1]) R.box(g, 0.2, 3.6, 6, wm, s * 1.9, 1.8, 2.8); await ground(g); D.pool(g, { at: [0, 4, -26], size: 40, color: '#3f93a6', power: 0.5 });
        const hinge = new THREE.Group(); g.add(hinge); hinge.position.set(-0.46, 0, 0.1); const wd = await R.scan('dark_wood', 0.9, { color: '#7a563c', metalness: 0 }); R.box(hinge, 0.92, 2.1, 0.05, wd, 0.46, 1.05, 0); R.box(hinge, 0.3, 0.7, 0.03, wd, 0.26, 0.55, 0.02); R.box(hinge, 0.3, 0.7, 0.03, wd, 0.68, 0.55, 0.02); R.box(hinge, 0.3, 0.82, 0.03, wd, 0.26, 1.5, 0.02); R.box(hinge, 0.3, 0.82, 0.03, wd, 0.68, 1.5, 0.02); for (const x of [-0.55, 0.55]) R.box(g, 0.14, 2.76, 0.22, wd, x, 1.38, 0.05); R.box(g, 1.22, 0.1, 0.2, wd, 0, 2.15, 0.05); R.box(g, 1.22, 0.1, 0.2, wd, 0, 2.72, 0.05);
        const m = await man(g), l = await D.lantern(g, { x: -1.35, y: 0.72, z: 0.95, size: 0.36, power: 3, far: 5, halo: 0.6, shadow: true }); R.box(g, 0.5, 0.72, 0.5, fl, -1.4, 0.36, 0.95); const w = gale(g, { at: [0, 1.5, -2.5], area: [7, 3.6, 4] }); m.root.position.set(0.22, 0, 1.05); m.root.rotation.y = Math.PI; return { frame(t) { const o = ease(ramp(t, 3.05, 0.8)); w(t, o); l(t, 1 - 0.3 * o * (0.5 + 0.5 * Math.sin(t * 31))); hinge.rotation.y = -1.6 * o; m.root.position.z = mix(1.15, 0.62, ease(ramp(t, 4.3, 1.6))); m.pose(t, { walk: 0.35 * S(4.3, 4.6, t) * (1 - S(5.6, 5.9, t)), pace: 1, wind: 0.2 + 0.9 * o, nod: -0.05, lean: 0.02, R: [mix(-0.1, -0.3, o), mix(1.02, 0.98, o), mix(0.42, 0.12, o)], palmR: [0, 0.2, 1], curlR: 0.5, L: [0.28, 0.9, 0.05] }); } }; },
      cam: (t, l, p) => [mix(0.55, 0.12, ease(p)), mix(1.35, 1.45, p), mix(4.1, 3.0, ease(p)), 0.06, mix(1.25, 1.3, p), 0, 46] },
    // I rely upon God; there is no might nor power but by Him: the gale itself over the lane, and it lays down. Nobody, no glow
    { at: 6.1, ...NIGHT, exp: 1.5, hand: 1.0,
      async build(g) { const a = await lane(g), w = gale(g, { at: [0, 1.8, -4], area: [9, 4.4, 12], n: 1400 }); return { frame(t) { const k = 1 - 0.9 * ease(ramp(t, 6.9, 2.5)); w(t, k); a.frame(t, () => 0, 0.3 + 1.6 * k); } }; },
      cam: (t, l, p) => [mix(-0.5, 0.2, ease(p)), mix(1.9, 1.5, p), mix(3.4, 2.3, p), 0, mix(1.9, 1.7, p), -8, 54, mix(0.05, 0, p)] },
    // then it is said to him: guided. Lamp after lamp takes light down the whole road
    { at: 9.42, ...NIGHT, exp: 1.45, bloom: 0.18,
      async build(g) { const a = await lane(g, { lit: 7 }), d = D.snow(g, { at: [0, 1.6, -3], area: [4, 3.5, 9], n: 360, size: 0.007, rise: -0.05, nearSize: 0.025, color: '#ffe2b8' }); return { frame(t) { d(t); a.frame(t, (i) => ease(ramp(t, 10.75 + i * 0.11, 0.35))); } }; },
      cam: (t, l, p) => [mix(0.2, -0.15, ease(p)), mix(1.15, 1.6, ease(p)), mix(2.6, 1.0, ease(p)), 0, mix(1.55, 1.6, p), -8, 50] },
    // sufficed and protected: everything around the glass is torn by wind, and the flame inside does not move
    { at: 12.3, ...NIGHT, env: 0.14, lens: 0.005, hand: 0.5, bloom: 0.14, sun: { ...SUN, az: -130, el: 36, power: 3.4, area: 1.2, at: [0, 0.2, 0] },
      async build(g) { const st = await rock('#9a958a', 'medieval_wall_01', 0.6); R.add(g, block(2.6, 0.4, 1, 3, 0.03, [30, 6, 14]), st, 0, -0.2, 0); const l = await D.lantern(g, { size: 0.42, power: 2, far: 3, halo: 0.5, shadow: true }), w = gale(g, { at: [0, 0.3, 0.1], area: [2.4, 1.1, 1.6], n: 900, mist: 0.35 }), gt = [...Array(26)].map((_, i) => i), lv = R.bills(g, 90, { color: '#8fa6a8' }); D.pool(g, { at: [0, 1, -12], size: 16, color: '#3f93a6', power: 0.3 }); return { frame(t) { w(t, 1); l(t, 1); for (let i = 0; i < 90; i++) { const x = (fr(hs(i, 1) + t * (1.6 + 1.4 * hs(i, 2))) - 0.5) * 2.6, z = (hs(i, 3) - 0.5) * 1.3, nr = Math.hypot(x, z) < 0.17; lv.P.set([x, 0.03 + 0.5 * hs(i, 4) + 0.05 * Math.sin(x * 9 + i), z], i * 3); lv.D.set([0.006 + 0.01 * hs(i, 5), nr ? 0 : 0.7, i, 0], i * 4); } lv.up(); } }; },
      cam: (t, l, p) => [mix(0.4, 0.05, ease(p)), mix(0.3, 0.26, p), mix(1.0, 0.8, ease(p)), 0, 0.2, 0, 36] },
    // the way is clear before him: open road, still air, lamps burning. Nobody
    { at: 14.36, ...NIGHT, exp: 1.5, fog: ['#082631', 0.02], bloom: 0.18, sun: { ...SUN, area: 14, at: [0, 1, -6] },
      async build(g) { const h = (x, z) => 1.1 * S(-8, -34, z) + 0.4 * S(1.5, 4.5, Math.abs(x - 0.9 * Math.sin(z * 0.13))) * R.fbm(x * 0.4, z * 0.4, 4); await R.ground(g, 'gravelly_sand', h, { size: 140, seg: 460, rep: 0.5, color: '#96948e' }); D.pool(g, { at: [0, 8, -90], size: 110, color: '#3f93a6', power: 0.34 }); const L = []; for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, z = 1.2 - i * 1.9, x = 0.9 * Math.sin(z * 0.13) + s * 1.1; L.push(await D.lantern(g, { x, y: h(x, z), z, size: 0.44, power: 4, far: 5, light: i < 7, halo: 0.8 })); } const d = D.snow(g, { at: [0, 1.6, -3], area: [7, 4, 10], n: 360, size: 0.007, rise: -0.12, nearSize: 0.025 }), m = R.haze(g, 24, { at: [0, 0.5, -16], area: [44, 1.3, 16], size: 7, alpha: 0.1, color: '#39707c', drift: 0.2 }); return { frame(t) { d(t); m(t); L.forEach((l) => l(t, 1)); } }; },
      cam: (t, l, p) => [mix(-0.9, 0.5, ease(p)), mix(0.75, 2.3, ease(p)), mix(3.8, 5.0, p), 0, mix(0.9, 1.1, p), -7, 50] },
    // how could anyone reach a man who was guided, sufficed, protected? He walks on, the gale held off on both sides
    { at: 18.38, ...NIGHT, exp: 1.5, fog: ['#082631', 0.022], bloom: 0.18, sun: { ...SUN, area: 9, at: [0, 1, 0] },
      async build(g) { const h = (x, z) => 0.35 * S(1.6, 4.5, Math.abs(x)) * R.fbm(x * 0.4, z * 0.4, 4); await R.ground(g, 'gravelly_sand', h, { size: 140, seg: 460, rep: 0.5, color: '#96948e' }); D.pool(g, { at: [0, 8, -90], size: 110, color: '#3f93a6', power: 0.32 }); const L = []; for (let i = 0; i < 24; i++) { const s = i % 2 ? 1 : -1, z = 2.2 - Math.floor(i / 2) * 2.6, x = s * 1.15; L.push(await D.lantern(g, { x, y: h(x, z), z, size: 0.44, power: 4, far: 5, light: i < 8, halo: 0.8 })); } const m = await man(g), w = gale(g, { at: [0, 1.7, -1], area: [12, 4.4, 15], n: 2600 }); return { frame(t) { w(t, 1, 1.5); L.forEach((l) => l(t, 1)); const z = 1.6 - (t - 18.38) * 0.98; m.root.position.set(0, 0.01, z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.85, pace: 1.5, wind: 0.25, nod: 0.02, lean: 0 }); } }; },
      cam: (t) => { const p = ease(ramp(t, 18.3, 7)); return [mix(-0.7, 0.1, p), mix(0.9, 3.3, p), mix(4.3, 6.4, p), 0, mix(1.1, 1.9, p), mix(-1, -8, p), 48]; } },
  ],
};
