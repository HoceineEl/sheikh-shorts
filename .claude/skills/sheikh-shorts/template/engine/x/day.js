import * as R from '../real.js';
import { ridge } from './a2.js';
import { THREE, mix, ramp, clamp } from '../base.js';
import { hs, glide, ease, S, near } from './look.js';

/* daylight cinema: real land, low sun, scanned ground, air you can see */
export { hs, glide, ease, S, near };
export const css = (hook = 90, end = 84) => `.shade{background:linear-gradient(180deg,rgba(20,10,4,.26),transparent 22%,transparent 62%,rgba(20,10,4,.42) 84%,rgba(20,10,4,.58))}.cap{top:1430px;font-size:62px;font-weight:800;line-height:1.48;text-shadow:0 2px 12px rgba(30,14,2,.9),0 0 30px rgba(30,14,2,.5)}.hook{font-size:${hook}px;top:220px;text-shadow:0 2px 10px rgba(50,22,4,.8),0 0 40px rgba(50,22,4,.6)}.end{background:rgba(28,14,5,.56)}.end b{font-size:${end}px}.end p{font-size:46px;color:#f0e4d0}`;
export const FILM = { fine: true, crisp: true, sharp: 0.3, grain: 0.018, spp: 10, af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, ref: '', css: css() };
const BASE = { env: 0.62, skyPower: 0.72, fog: ['sky', 0.007], lens: 0.014, exp: 1.04, con: 1.32, sat: 1.24, hand: 0.7 };
export const DAWN = { ...BASE, sky: 'qwantani_dawn_puresky', sun: { az: -74, el: 11, power: 5.4, color: '#ffc793', area: 9, at: [0, 0, -3] } };
export const MORNING = { ...BASE, sky: 'kloofendal_48d_partly_cloudy_puresky', skyPower: 0.7, sun: { az: -62, el: 32, power: 4.8, color: '#ffe6c2', area: 7, at: [0, 0, -2] } };
export const SUNSET = { ...BASE, sky: 'qwantani_sunset_puresky', sun: { az: -58, el: 12, power: 6, color: '#ffbe84', area: 10, at: [0, 0, -4] } };
export const OVERCAST = { ...BASE, sky: 'kloofendal_overcast_puresky', skyPower: 0.65, env: 0.9, sat: 1.02, sun: { az: -100, el: 50, power: 1.4, color: '#e8eef2', area: 8, soft: 0.12 } };
export const man = (g, o = {}) => R.person(g, { who: 'man', head: 'ghutra', headColor: '#e8e2d4', robe: '#dcc090', sash: '#6b4a30', seed: 5, detail: 1, ...o });
export const flat = (x, z) => 0.06 * (R.fbm(x * 0.7 + 4, z * 0.7, 4) - 0.5) + S(5, 40, Math.hypot(x, z)) * 3.2 * R.fbm(x * 0.05 + 3, z * 0.05, 3);
// land that is never bare: ground, stones, dry shrubs off the path, hills far away; keep(x, z) leaves the path clear
export async function land(g, h = flat, { scan = 'gravelly_sand', color = '#e3c9a0', stones = 90, shrubs = 26, seed = 3, keep = (x) => Math.abs(x) > 0.8, hills = true } = {}) {
  await R.ground(g, scan, h, { rep: 0.45, color }); await R.scatter(g, 'namaqualand_stones_01', R.spread(stones, seed, [-7, 7], [-12, 4], { y: h, s: [0.4, 1.3], keep }), { size: 0.2, sink: 0.01 });
  await R.scatter(g, 'shrub_03', R.spread(shrubs, seed + 4, [-7, 7], [-14, 2], { y: h, s: [0.6, 1.3], keep: (x, z) => keep(x, z) && Math.abs(x) > 1.4 }), { size: 0.55, sink: 0.02 }); if (hills) await ridge(g, -70, 8, { color: '#b89a7c' });
}
// sunlit dust near, haze over the land; frame(t)
export const air = (g, o = {}) => { const d = R.dust(g, 110, 0.009, [5, 3, 6], [0, 1.3, 1]), m = R.haze(g, 18, { at: [0, 0.6, -16], area: [34, 1.2, 14], alpha: 0.12, size: 6, ...o }); return (t) => { d(t); m(t); }; };
