import * as R from '../real.js';
import * as D from './deep.js';
import { THREE, mix, ramp, clamp } from '../base.js';
import { hs } from './stone.js';

/* the deep style in one place: film flags, light, the man, the air. Spread a look into a shot and change only what the scene needs */
export { hs };
export const S = R.smooth, ease = (p) => p * p * (3 - 2 * p), V = (x, y, z) => new THREE.Vector3(x, y, z), fr = (v) => v - Math.floor(v);

// small captions low in the frame, a calm hook, a dark end card; hook and end are font sizes
export const css = (hook = 86, end = 82) => `.shade{background:linear-gradient(180deg,transparent 62%,rgba(0,5,8,.5) 84%,rgba(0,5,8,.72))}.cap{top:1440px;font-size:58px;font-weight:800;line-height:1.5;text-shadow:0 2px 14px rgba(0,8,12,.95)}.hook{font-size:${hook}px;top:230px;text-shadow:0 0 36px rgba(0,20,28,.9)}.end{background:rgba(0,8,12,.55)}.end b{font-size:${end}px}.end p{font-size:45px;color:#d5dfda}`;
export const FILM = { fine: true, crisp: true, sharp: 0.45, grain: 0.02, spp: 12, af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, ref: '', css: css() };

// keys: SUN skims the land from behind, TOP falls into a closed place, UNDER comes down through water
export const SUN = { az: -80, el: 24, power: 4, color: '#8fd6e4', area: 9, at: [0, 1, 0], soft: 0.025 };
export const TOP = { az: 58, el: 60, power: 7, color: '#8fe6ee', area: 3, at: [0, 0.3, 0], soft: 0.03 };
const BASE = { sky: 'qwantani_moonrise_puresky', lens: 0.009, vignette: 0.55, hand: 0.5 };
export const NIGHT = { ...BASE, bg: '#02080b', env: 0.14, exp: 1.5, con: 1.25, sat: 1.1, bloom: 0.15, fog: ['#062028', 0.022], sun: SUN, ao: 0.35 };
export const CLOSED = { ...BASE, bg: '#020507', env: 0.1, exp: 1.35, lens: 0.008, con: 1.27, sat: 1.12, bloom: 0.17, fog: ['#04141b', 0.045], sun: TOP, ao: 0.4 };
export const SEA = { ...BASE, bg: '#010507', env: 0.12, exp: 1.28, lens: 0.008, con: 1.26, sat: 1.12, bloom: 0.14, fog: ['#02141a', 0.035], sun: { ...TOP, az: -105, el: 58, power: 5.5 }, ao: 0.25, caustic: 0.7 };
// one object close to the lens on black
export const MACRO = { ...NIGHT, sky: 'qwantani_sunset_puresky', bg: '#010405', env: 0.2, lens: 0.004, hand: 0.25, bloom: 0.17, fog: ['#02090c', 0.03], sun: { ...SUN, az: -120, el: 42, power: 3, area: 0.8, at: [0, 0.05, 0] } };

// the same plain man in every film
export const man = (g, o = {}) => R.person(g, { who: 'man', head: 'bare', headColor: '#c8c4b6', robe: '#8b8d86', sash: '#3a4144', seed: 5, detail: 1, ...o });
// pose values for the hand that carries a lantern, with `carried` from night.js
export const holdLamp = { R: [-0.35, 1.12, 0.3], curlR: 0.88, palmR: [0.9, 0, 0.2] };

// open land under a far cold glow
export const flat = (x, z) => 0.05 * (R.fbm(x * 0.7 + 4, z * 0.7, 4) - 0.5);
export const plain = (g, h = flat, { scan = 'gravelly_sand', ...o } = {}) => R.ground(g, scan, h, { size: 130, seg: 420, rep: 0.5, color: '#8f8c88', ...o });
export const dusk = (g, power = 0.4, o = {}) => D.pool(g, { at: [0, 2, -70], size: 95, color: '#3f93a6', power, ...o });

// floating specks, a few soft discs near the lens, low mist far off; frame(t)
export const air = (g, o = {}) => { const a = D.snow(g, { at: [0, 1.6, 0], area: [9, 5, 10], n: 360, size: 0.007, rise: -0.03, nearAt: [0, 1.3, 4], near: 10, nearSize: 0.03, nearAlpha: 0.05, color: '#cfe9ec', ...o }), m = R.haze(g, 20, { at: [0, 0.5, -12], area: [40, 1.3, 16], size: 7, alpha: 0.1, color: '#39707c', drift: 0.35 }); return (t) => { a(t); m(t); }; };
// specks for a macro shot; frame(t)
export const specks = (g, o = {}) => D.snow(g, { at: [0, 0.1, 0], area: [1, 0.9, 1], n: 200, size: 0.0018, rise: -0.015, nearSize: 0.009, color: '#ffdca0', ...o });

// wind you can see: dust streaks and torn mist. frame(t, strength, half width of calm air round x = 0)
export function gale(g, { at = [0, 1.6, 0], area = [10, 4, 10], n = 900, mist = 1 } = {}) {
  const b = R.bills(g, n, { stretch: 16, color: '#b9d2d6' }), m = 46, c = R.bills(g, m, { map: R.puffMap(4), color: '#4f7f8a' });
  return (t, k = 1, gap = 0) => {
    for (let i = 0; i < n; i++) { const v = 7 + 7 * hs(i, 4), x = (fr(hs(i, 1) + (t * v) / area[0]) - 0.5) * area[0], e = gap > 0 ? S(gap * 0.75, gap * 1.15, Math.abs(x + at[0])) : 1; b.P.set([at[0] + x, at[1] + (hs(i, 2) - 0.5) * area[1] + 0.12 * Math.sin(x * 2 + i), at[2] + (hs(i, 3) - 0.5) * area[2]], i * 3); b.D.set([0.005 + 0.011 * hs(i, 5), 0.8 * k * e * (0.4 + 0.6 * hs(i, 6)), Math.PI / 2 + 0.12 * Math.cos(x * 2 + i), 0], i * 4); } b.up();
    for (let i = 0; i < m; i++) { const x = (fr(hs(i, 11) + (t * (2.6 + 2 * hs(i, 14))) / (area[0] * 1.4)) - 0.5) * area[0] * 1.4, e = gap > 0 ? S(gap * 0.9, gap * 1.9, Math.abs(x + at[0])) : 1; c.P.set([at[0] + x, at[1] * 0.6 + (hs(i, 12) - 0.5) * area[1] * 0.8, at[2] + (hs(i, 13) - 0.5) * area[2]], i * 3); c.D.set([1.6 + 2.4 * hs(i, 15), 0.14 * k * e * mist, hs(i, 16) * 6 + t * 0.6, 0], i * 4); } c.up(); };
}

// one long camera move: glide(t, start, seconds, from, to), both [x, y, z, lookX, lookY, lookZ, fov]
export const glide = (t, a, d, from, to) => { const p = ease(ramp(t, a, d)); return from.map((v, i) => mix(v, to[i], p)); };
// n things in an area that keep a distance from each other: [{ x, y, z, ry, s }]
export const field = (n, seed, [x0, x1], [z0, z1], { keep = () => true, h = flat, gap = 0.62 } = {}) => { const L = []; for (let i = 0; L.length < n && i < n * 30; i++) { const x = mix(x0, x1, hs(i, seed)), z = mix(z0, z1, hs(i, seed + 1)); if (keep(x, z) && L.every((l) => Math.hypot(l.x - x, l.z - z) > gap)) L.push({ x, y: h(x, z), z, ry: hs(i, seed + 2) * 6.283, s: 0.95 + 0.35 * hs(i, seed + 3) }); } return L; };
// 0 to 1 as something passes a point, for lamps lit by a walking man
export const near = (d, w = 0.45) => ease(clamp(d / w));
