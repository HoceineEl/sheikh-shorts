// Films istidraj, hidaya, yaqin: falling coins, spreading ink, open country, small shared looks.
import * as R from '../real.js';
import { coins } from './a7.js';
import { desert } from './a3.js';
import { THREE, clamp, mix, rng } from '../base.js';

export const DAWN = { sky: 'qwantani_dawn_puresky', fog: ['sky', 0.008], skyPower: 0.6, lens: 0.008, sat: 1.1, con: 1.22 };
export const DUSK = { sky: 'qwantani_dusk_2_puresky', fog: ['sky', 0.01], skyPower: 0.45, lens: 0.008, sat: 1.08, con: 1.2, env: 0.8, exp: 1.35 };
export const ROOM = { sky: 'kloofendal_43d_clear_puresky', bg: '#140e09', env: 0.45, exp: 1.45, lens: 0.008, sat: 1.08, con: 1.2 };

export const open = (g, o = {}) => desert(g, { h: R.rough(0.06), stones: 90, shrubs: 24, ...o });

// coins dropping onto a surface one after another; frame(t)
export function coinRain(g, n, { x = 0, y = 0, z = 0, spread = 0.12, t0 = 0, dur = 2, from = 0.6, r = 0.016, seed = 3, rise = 0.5 } = {}) {
  const q = rng(seed * 97 + 5), L = [...Array(n)].map((_, i) => { const a = q() * 6.283, d = Math.sqrt(q()) * spread; return { x: x + Math.cos(a) * d, z: z + Math.sin(a) * d, y: y + r * 0.09 + (1 - d / spread) * rise * spread * (i / n), at: t0 + (i / n) * dur, a: q() * 6, tx: (q() - 0.5) * 0.35, tz: (q() - 0.5) * 0.35 }; });
  const o = coins(g, L.map((c) => [c.x, -9, c.z]), { r });
  return (t) => L.forEach((c, i) => {
    const fall = Math.sqrt((2 * from) / 9.8), u = (t - c.at) / fall;
    if (u < 0) return o.set(i, c.x, -9, c.z);
    const k = clamp(u), spin = (1 - k) * 9;
    o.set(i, c.x, c.y + from * (1 - k * k), c.z, c.tx + spin, c.a, c.tz + spin * 0.6);
  });
}

// glossy dark ink creeping over a surface; frame(size 0..1)
export function blot(g, x, y, z, r, seed = 1, color = '#07060a') {
  const n = 180, e = new THREE.CircleGeometry(1, n), p = e.attributes.position;
  for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), k = 0.8 + 0.45 * R.fbm(Math.cos(a) * 1.6 + seed * 5, Math.sin(a) * 1.6 + seed, 3); p.setXY(i, Math.cos(a) * k, Math.sin(a) * k); }
  e.rotateX(-Math.PI / 2);
  const o = R.add(g, e, new THREE.MeshPhysicalMaterial({ color, roughness: 0.12, clearcoat: 1, envMapIntensity: 0.6 }), x, y, z); o.castShadow = false;
  return (k) => { o.visible = k > 0.001; o.scale.set(r * Math.max(0.001, k), 1, r * Math.max(0.001, k)); };
}

export const glowPane = (g, w, h, x, y, z, color = '#ffad5a', power = 2.2) => { const m = R.glowMat(color, power), o = R.add(g, new THREE.PlaneGeometry(w, h), m, x, y, z); o.castShadow = false; return (k) => (m.emissiveIntensity = power * Math.max(0, k)); };
export const smooth = (t, a, d) => { const p = clamp((t - a) / d); return p * p * (3 - 2 * p); };
export { mix, clamp };
