// Shared one-shot assets: narrow rock gorge opening into dawn land, the walking man, sharpness settings.
import * as R from '../real.js';
import * as P from './a4.js';
import { crop } from './a9.js';
import { mix } from '../base.js';

export const half = (z) => mix(0.66, 26, R.smooth(7.5, 16, -z));
export const H = (x, z) => {
  const d = Math.abs(x + 0.25 * Math.sin(z * 0.45)) - half(z);
  const wall = R.smooth(0, 2.4, d) * (0.9 + 0.8 * R.fbm(x * 0.5 + 3, z * 0.3 + 5, 4)) + R.smooth(0, 0.6, d) * 0.7 * (R.fbm(x * 1.4, z * 1.4, 4) - 0.5);
  const flat = 0.03 * (R.fbm(x * 1.3 + 9, z * 1.3, 4) - 0.5);
  const far = R.smooth(26, 80, -z) * 9 * (R.fbm(x * 0.035 + 7, z * 0.035, 5) - 0.3);
  return wall * (1 - R.smooth(15, 22, -z)) + flat + far;
};


// call last in build(): sharp textures at grazing angles, visible weave on clothes
export function sharpen(g) {
  g.traverse((o) => { const k = o.material; if (o.isMesh && k) for (const n of ['map', 'normalMap', 'roughnessMap']) if (k[n]) k[n].anisotropy = 16; });
}
// plain-headed man with crisp linen; opt goes to R.person
export async function man(g, opt = {}) {
  const m = await R.person(g, { who: 'man', head: 'ghutra', robe: '#776246', headColor: '#d2cabb', sash: '#4a3626', detail: 1, seed: 4, ...opt });
  m.root.traverse((o) => { const k = o.material; if (o.isMesh && k.normalMap) { k.normalScale.set(2.4, 2.4); k.sheen = 0.2; } });
  return m;
}
// gorge from z=+4 to about z=-10, open grassland beyond; path runs along x=0 toward -z. Ground height is H(x,z).
export async function gorgeToLand(g) {
      await R.ground(g, 'rocky_trail', H, { size: 130, seg: 640, rep: 0.6, color: '#c4aa8c', normal: 2 });
      const rocks = [];
      for (let i = 0; i < 34; i++) { const z = 3 - i * 0.55, s = i % 2 ? 1 : -1, x = s * (half(z) + 0.22) - 0.25 * Math.sin(z * 0.45); if (z > -12) rocks.push({ x, z, y: H(x, z) - 0.35, s: 0.4 + 0.3 * ((i * 7) % 5) / 5, ry: i * 2.1 }); }
      await R.scatter(g, 'namaqualand_boulder_02', rocks.filter((_, i) => i % 3 === 0));
      await R.scatter(g, 'namaqualand_boulder_04', rocks.filter((_, i) => i % 3 === 1));
      await R.scatter(g, 'namaqualand_boulder_05', rocks.filter((_, i) => i % 3 === 2));
      const face = [[], [], []];
      for (let i = 0; i < 22; i++) for (let j = 0; j < 4; j++) { const sd = i % 2 ? 1 : -1, z = 4.5 - i * 0.66 - j * 0.17, x = sd * (half(z) + 0.95 + j * 0.22) - 0.25 * Math.sin(z * 0.45); if (z > -9.6) face[(i + j) % 3].push({ x, z, y: -0.3 + j * 1.05 + 0.25 * ((i * 3 + j) % 3), s: 1.05 + 0.3 * ((i * 5 + j * 2) % 4) / 4, ry: i * 1.7 + j * 2.6 }); }
      for (const [k, n] of ['02', '04', '05'].entries()) await R.scatter(g, `namaqualand_boulder_${n}`, face[k], { size: 1.9 });
      await R.scatter(g, 'namaqualand_stones_01', R.spread(60, 8, [-2, 2], [-14, 3], { y: H, s: [0.3, 0.7], keep: (x) => Math.abs(x) > 0.55 }));
      await P.plants();
      const open = (x, z) => -z > 9.5 && Math.hypot(x, z + 12.7) > 0.9;
      await R.scatter(g, 'shrub_02', R.spread(34, 5, [-11, 11], [-34, -12], { y: H, s: [0.7, 1.4], keep: (x, z) => Math.abs(x) > 1.8 }));
      const grass = crop(g, R.spread(5200, 12, [-8, 8], [-27, -10], { y: H, s: [0.6, 1.3], keep: open }), { h: 0.2, ears: false, far: true, seed: 6 });
      await R.scatter(g, 'flower_ursinia', R.spread(70, 3, [-4, 4], [-20, -10], { y: H, s: [1.1, 1.8], keep: open }));
      await R.scatter(g, 'grass_medium_01', R.spread(150, 17, [-6, 6], [-24, -9.5], { y: H, s: [0.7, 1.3], keep: open }));
      g.traverse((o) => { const k = o.material; if (o.isMesh && k?.map) for (const n of ['map', 'normalMap']) if (k[n]) k[n].anisotropy = 16; });
      await R.scatter(g, 'namaqualand_stones_01', R.spread(140, 23, [-4, 4], [-20, -9], { y: H, s: [0.15, 0.5], keep: open }));
  return { grass };
}
