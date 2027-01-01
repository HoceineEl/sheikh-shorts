// Films qiyam, hirz, turfa: shot presets, ground, village, lamps, sandals, holding hand.
import * as R from '../real.js';
import * as P from './a4.js';
import { palms, house } from './a7.js';
import { mosque } from './a9.js';
import { flame } from './a6.js';
import { arm, orient } from './a10.js';
import { plaster } from './a8.js';
import { THREE, mix } from '../base.js';

export const mv = (a, b) => (t, l, p) => a.map((v, i) => mix(v, b[i], p));
export const NIGHT = { sky: 'qwantani_night_puresky', bg: '#0a1022', skyPower: 0.25, env: 0.3, exp: 1.45, fog: ['#0e1524', 0.006], lens: 0.004, sat: 1.08, con: 1.18, sun: { az: -35, el: 36, power: 1.2, color: '#a9bfe8', area: 9, at: [0, 0.5, -8] } };
export const DUSK = { sky: 'qwantani_dusk_2_puresky', skyPower: 0.55, env: 0.6, exp: 1.35, fog: ['sky', 0.008], lens: 0.006, sat: 1.1, con: 1.2, sun: { az: -150, el: 14, power: 2.4, color: '#ffb884', area: 9, at: [0, 0.5, -8] } };
export const DAWN = { sky: 'qwantani_dawn_puresky', skyPower: 0.6, env: 0.7, exp: 1.3, fog: ['sky', 0.008], lens: 0.006, sat: 1.1, con: 1.22, sun: { az: -140, el: 18, power: 4, color: '#ffd09a', area: 9, at: [0, 0.5, -8] } };
export const CLOUD = { sky: 'kloofendal_overcast_puresky', skyPower: 0.6, env: 0.8, exp: 1.2, fog: ['sky', 0.006], lens: 0.006, sat: 0.95, con: 1.25, tint: [0.92, 0.99, 1.08], sun: { az: -100, el: 40, power: 0.8, color: '#cdd8e6', area: 9 } };
export const ROOM = { sky: 'kloofendal_43d_clear_puresky', bg: '#140e0a', env: 0.45, exp: 1.45, lens: 0.006, sat: 1.08, con: 1.2 };
export const sun = (az, el, power, color = '#ffd9a4', area = 3, at = [0, 0, 0]) => ({ az, el, power, color, area, at });

export async function land(g, { scan = 'sand_01', color = '#c9a97e', amp = 2, flat = 9, rep = 0.45, stones = 90, seed = 1, h: hx } = {}) {
  const h = hx ?? R.dunes(amp, flat);
  await R.ground(g, scan, h, { size: 140, seg: 300, rep, color });
  if (stones) await R.scatter(g, 'namaqualand_stones_01', R.spread(stones, seed, [-4, 4], [-12, 3], { y: h, s: [0.15, 0.5] }));
  return h;
}
/* mosque at z with houses, palms and two door lanterns */
export async function village(g, { z = -16, glow = 1, houses = true, seed = 2 } = {}) {
  const h = await land(g, { scan: 'dirt_floor', color: '#c3a585', amp: 1.5, flat: 24, stones: 130, seed });
  const p = await plaster('#d2b48e', 0.4, 0.7);
  await mosque(g, { z, p, glow });
  const dark = await plaster('#2a1c12'), win = R.glowMat('#ffb055', 2.4);
  if (houses) for (const [i, [x, hz, ry, w]] of [[-9.5, z + 6, 0.55, 5], [9.8, z + 4, -0.6, 5.4], [-12, z - 5, 0.3, 6], [13, z - 7, -0.3, 6]].entries()) {
    house(g, p, dark, { x, z: hz, ry, w, h: 3.1 + (i % 2) * 0.5, seed: i + seed });
    const c = new THREE.Group(); c.position.set(x, 0, hz); c.rotation.y = ry; g.add(c); R.box(c, 0.5, 0.75, 0.02, win, w * 0.22, 1.87, 2.06);
  }
  for (const x of [-2.1, 2.1]) {
    await R.put(g, 'wooden_lantern_01', { x, y: 1.95, z: z + 1.0, s: 0.9 });
    R.add(g, new THREE.SphereGeometry(0.04, 14, 10), R.glowMat('#ffb45e', 9 * glow), x, 2.16, z + 1.0);
    R.lamp(g, x * 0.92, 2.1, z + 1.5, { color: '#ffa552', power: 7 * glow, far: 9, shadow: x < 0 });
  }
  const trees = await palms(g, [{ x: -7.5, z: z + 1, h: 6 }, { x: 7.8, z: z - 2, h: 7 }, { x: -5, z: z - 12, h: 6.5 }, { x: 6, z: z - 14, h: 7.5 }]);
  return { h, trees, p };
}
/* clay lamp with a live flame at (x, y, z): returns frame(t, power) */
export async function lamp(g, x, y, z, { s = 1, power = 0.8, far = 3, shadow = false } = {}) {
  await P.clayLamp(g, x - 0.045 * s, y, z, { s });
  const f = flame(g, x + 0.048 * s, y + 0.074 * s, z, 1.1 * s, { power, far, shadow });
  return f;
}
/* flat leather sandal with thong, toe toward -Z */
export async function sandals(g) {
  const mats = await Promise.all(['#6b4326', '#3f2a1c', '#8a6038', '#54331f'].map((c) => P.leather(c)));
  const shape = new THREE.Shape(); shape.moveTo(0, -0.135);
  shape.bezierCurveTo(0.055, -0.135, 0.062, -0.075, 0.05, -0.01); shape.bezierCurveTo(0.045, 0.05, 0.05, 0.135, 0, 0.135); shape.bezierCurveTo(-0.05, 0.135, -0.045, 0.05, -0.048, -0.01); shape.bezierCurveTo(-0.062, -0.075, -0.055, -0.135, 0, -0.135);
  const e = new THREE.ExtrudeGeometry(shape, { depth: 0.016, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, curveSegments: 24 }).rotateX(Math.PI / 2);
  const strap = (pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 30, 0.0065, 8);
  const straps = [-1, 1].map((s) => strap([[0, 0.026, -0.085], [s * 0.022, 0.05, -0.045], [s * 0.052, 0.018, 0.012]]));
  return (x, y, z, ry, k = 0) => {
    const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o);
    for (const s of [-1, 1]) { const one = new THREE.Group(); one.position.set(s * 0.066, 0, s * 0.012); one.rotation.y = -s * 0.05; o.add(one); R.add(one, e, mats[k % 4], 0, 0.022, 0); for (const st of straps) R.add(one, st, mats[(k + 1) % 4]); }
    return o;
  };
}
/* a hand in a sleeve closed on something: at = wrist, f = finger direction, n = palm direction */
export async function hold(g, { at = [0, 0, 0], f = [-1, 0, 0], n = [0, -1, 0], curl = 0.75, side = 'right', robe = '#6d5a40', len = 0.6 } = {}) {
  const h = await arm(g, side, { robe, len, skin: '#97684a' });
  orient(h, f, n); h.position.set(...at); h.curl(curl);
  return h;
}
