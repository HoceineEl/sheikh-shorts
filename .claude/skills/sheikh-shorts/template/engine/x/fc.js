// Films istidraj, turfa, fiqh, hirz: paving, hewn-stone walls and arches, hinged plank doors, sharpness.
import * as R from '../real.js';
import * as P from './a4.js';
import * as S from './os.js';
import { THREE, clamp, mix, rng } from '../base.js';

export const stone = async (color = '#e6d2b0', tex = 'rock_boulder_dry', rep = 0.9) => { const m = await R.scan(tex, rep, { color: R.col(color), metalness: 0, normalScale: new THREE.Vector2(1.8, 1.8) }); return m; };
// flagstone floor: separate worn slabs over dark mortar, top surface at y
export async function pave(g, x0, x1, z0, z1, { y = 0, color = '#d6bc96', size = 0.55, seed = 1, tex = 'rock_boulder_dry' } = {}) {
  const q = rng(seed * 131 + 9), ms = await Promise.all(['#ffffff', '#e4dacb', '#fff2df'].map(async (k) => stone(R.col(color).multiply(R.col(k)), tex)));
  R.box(g, x1 - x0, 0.1, z1 - z0, await stone('#8d7458', 'dirt_floor', 1.2), (x0 + x1) / 2, y - 0.075, (z0 + z1) / 2);
  const geo = [...Array(9)].map((_, i) => P.stoneGeo(size * (0.75 + 0.06 * i), 0.06, size, seed * 20 + i, 0.009));
  let row = 0;
  for (let z = z0; z < z1 - 0.1; z += size, row++) for (let x = x0 - q() * 0.3; x < x1 - 0.1;) { const k = Math.floor(q() * 9), w = size * (0.75 + 0.06 * k), o = R.add(g, geo[k], ms[Math.floor(q() * 3)], x + w / 2, y - 0.03 - q() * 0.008, z + size / 2); o.scale.set(0.975, 1, 0.97); o.rotation.y = (q() - 0.5) * 0.02; x += w; }
}
export const wall = (g, o) => P.masonry(g, { rh: 0.23, len: [0.32, 0.6], color: '#e2c9a2', ...o });
// pointed or round archway facing +Z: piers, voussoirs, and wall above. span w, spring height h
export async function arch(g, { x = 0, z = 0, w = 1.7, h = 2.0, d = 0.5, side = 1.2, top = 3.9, color = '#dcc19a', seed = 3 } = {}) {
  const m = await stone(color), m2 = await stone(R.col(color).multiplyScalar(0.82)), r = w / 2;
  for (const s of [-1, 1]) await wall(g, { w: side, rows: Math.ceil(top / 0.23), d, x: x + s * (r + side / 2), z, color, seed: seed + s + 2 });
  const n = 13; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI, rr = r + 0.13, o = R.add(g, P.stoneGeo(0.26, (Math.PI * rr) / n - 0.008, d + 0.06, seed * 40 + i), i % 2 ? m : m2, x - Math.cos(a) * rr, h + Math.sin(a) * rr, z); o.rotation.z = Math.PI - a; }
  for (let row = 0; ; row++) { const y = h + row * 0.23 + 0.115; if (y > top) break; const dy = y - h, hole = dy < r + 0.36 ? Math.sqrt(Math.max(0, (r + 0.25) ** 2 - dy * dy)) : 0; const segs = hole > 0.05 ? [[-r, -hole], [hole, r]] : [[-r, r]]; for (const [a, b] of segs) { let c = a; while (c < b - 0.04) { let l = 0.36 + 0.2 * R.vn(c * 7 + seed, row); if (b - c - l < 0.18) l = b - c; R.add(g, P.stoneGeo(l - 0.012, 0.218, d * 0.97, seed * 90 + row * 9 + Math.round((c + 3) * 10)), m, x + c + l / 2, y, z); c += l; } } }
}
// two plank leaves with iron straps and nails, hinged at the sides; door.open(0..1) swings them toward -Z
export async function doors(g, { x = 0, z = 0, w = 1.7, h = 2.0, round = true, color = '#9a6a44' } = {}) {
  const wd = await R.scan('old_planks_02', 1.1, { color: R.col(color), metalness: 0, normalScale: new THREE.Vector2(1.6, 1.6) }), iron = await R.scan('brown_mud_02', 4, { color: '#4a4038' }); iron.metalnessMap = null; iron.metalness = 0.85; iron.roughnessMap = null; iron.roughness = 0.5;
  const r = w / 2, pivots = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(x + s * r, 0, z); g.add(p); const bw = r / 5;
    for (let i = 0; i < 5; i++) { const cx = -s * (i + 0.5) * bw, edge = r - (i + 0.5) * bw, ht = h + (round ? Math.sqrt(Math.max(0, r * r - edge * edge)) * 0.97 : r * 0.9); const b = R.add(p, P.stoneGeo(bw - 0.008, ht, 0.07, i + 7 * (s + 2), 0.003), wd, cx, ht / 2 + 0.01, 0); b.geometry.attributes.uv.array.forEach(() => {}); }
    for (const y of [0.35, 1.15, 1.85]) { R.box(p, r - 0.05, 0.075, 0.02, iron, -s * r / 2, y, 0.045); for (let i = 0; i < 9; i++) R.add(p, new THREE.SphereGeometry(0.016, 14, 8), iron, -s * (0.07 + i * (r - 0.12) / 8), y, 0.058); }
    const ring = R.add(p, new THREE.TorusGeometry(0.065, 0.011, 12, 30), iron, -s * (r - 0.14), 1.05, 0.075);
    return { p, s, ring };
  });
  return { open(k) { for (const { p, s } of pivots) p.rotation.y = -s * k * 1.75; } };
}
export const sharp = (g) => g.traverse((o) => { const k = o.material; if (o.isMesh && k) for (const n of ['map', 'normalMap', 'roughnessMap']) if (k[n]) k[n].anisotropy = 16; });
// plain-headed man in a visibly woven robe; the head cloth stays fine cotton (the boucle weave reads as houndstooth there)
export async function man(g, opt = {}) {
  const m = await S.man(g, { cloth: 'wool_boucle', ...opt }), hm = await R.fabric(opt.headColor ?? '#d2cabb', 'cotton_jersey', 1.4);
  m.head.traverse((o) => { if (o.isMesh && /wool_boucle/.test(o.material.map?.image?.src ?? '')) o.material = hm; });
  // the robe: the same woven wool, repeated finer so it reads as weave, not as a check pattern
  const bm = await R.fabric(opt.robe ?? '#776246', 'wool_boucle', 4.5); bm.normalScale.set(1.8, 1.8); bm.sheen = 0.2;
  m.root.traverse((o) => { if (o.isMesh && /wool_boucle/.test(o.material.map?.image?.src ?? '')) o.material = bm; });
  return m;
}
