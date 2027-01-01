import * as R from '../real.js';
import * as D from './deep.js';
import { THREE, mix, clamp } from '../base.js';
import { block, rock, hs } from './stone.js';

// a slab with split sides and a broken top
const torn = (w, h, d, i) => { const e = block(w, h, d, i % 6, 0.16, [26, 90, 5]), p = e.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), sx = x / (w / 2), a = R.fbm(y * 0.45 + i * 7, sx > 0 ? 3 : 9, 5) - 0.5, b = R.fbm(y * 2.1 + i, sx > 0 ? 5 : 1, 3) - 0.5, t = clamp((y / h + 0.5 - 0.72) / 0.28); p.setXYZ(k, x + Math.sign(sx) * Math.abs(sx) ** 3 * (1.5 * a + 0.4 * b) * Math.min(1, w / 6), y + t * t * h * 0.16 * (R.fbm(x * 0.55 + i * 5, 2, 4) - 0.62), z + 0.5 * (R.fbm(x * 0.6 + i, y * 0.35, 5) - 0.5)); } e.computeVertexNormals(); return e; };

// pieces of night: black slabs, tall as towers, that come down on the plain.
// list = [[x, z, w, h, t0, ry]]; t0 = the second it lands, -99 if it always stood. frame(t)
export async function slabs(g, list, { color = '#2a3437', thick = 1.5, from = 46, take = 0.8, dust = true } = {}) {
  const m = await rock(color, 'rock_face_03', 0.16), O = list.map(([x, z, w, h, t0 = -99, ry = 0], i) => { const o = R.add(g, torn(w, h, thick, i), m, x, h / 2 - 0.3, z); o.rotation.y = ry; o.frustumCulled = false; return { o, x, z, w, h, t0 }; }), F = O.filter((s) => s.t0 > -50), n = 34, b = dust && F.length ? R.bills(g, F.length * n, { map: R.puffMap(4), color: '#5d8b94' }) : null;
  return Object.assign((t) => { O.forEach((s) => { const u = clamp((t - s.t0 + take) / take), l = t - s.t0; s.o.visible = u > 0; s.o.position.y = s.h / 2 - 0.3 + from * (1 - u * u) + (l > 0 ? 0.05 * Math.sin(l * 46) * Math.exp(-l * 9) : 0); });
    if (b) { F.forEach((s, j) => { const l = t - s.t0; for (let i = 0; i < n; i++) { const k = j * n + i, a = 1 - Math.exp(-2.2 * Math.max(0, l)), sd = (hs(k, 1) - 0.5) * s.w * 1.15; b.P.set([s.x + sd + (hs(k, 2) - 0.5) * 2 * a, 0.25 + a * 1.7 * hs(k, 3), s.z + 0.9 + a * 3.2 * hs(k, 4)], k * 3); b.D.set([(1.0 + 3.4 * a) * (0.6 + 0.7 * hs(k, 5)), l > 0 ? 0.2 * Math.exp(-l * 0.75) * Math.min(1, l * 9) : 0, hs(k, 6) * 6.28 + l * 0.2, 0], k * 4); } }); b.up(); } }, { list: O });
}

// a lantern hanging from a person's right hand; frame(t, power) after m.pose
export async function carried(g, m, { size = 0.36, side = 1, ...o } = {}) {
  const P = o.power ?? 3, l = await D.lantern(g, { size, ...o, power: P * 0.3 }), low = R.lamp(g, 0, 0, 0, { color: '#ffa64a', power: 0, far: o.far ?? 5 }), h = new THREE.Vector3();
  return Object.assign((t, k = 1, sway = 1) => { m.root.updateMatrixWorld(true); m.hands[side].localToWorld(h.set(0, 0.085, 0.03)); g.updateMatrixWorld(); g.worldToLocal(h); l.o.position.set(h.x, h.y - size, h.z); low.position.set(h.x, h.y - size - 0.22, h.z); low.intensity = P * 0.7 * k; l.o.rotation.z = sway * 0.07 * Math.sin(t * 2.1); l(t, k); }, { l });
}

// inside of a pit seen from its floor
export async function shaftWall(g, { r = 2, h = 14, color = '#7f8a8a', seed = 2 } = {}) {
  const e = new THREE.CylinderGeometry(r, r * 1.15, h, 150, 150, true), p = e.attributes.position, u = e.attributes.uv; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i), c = Math.cos(a), s = Math.sin(a), k = 1 + 0.34 * (R.fbm(c * 2 + seed, s * 2 + y * 0.5, 5) - 0.5) + 0.1 * (R.fbm(c * 7, s * 7 + y * 2.1, 4) - 0.5), q = Math.hypot(p.getX(i), p.getZ(i)); p.setXYZ(i, c * q * k, y + h / 2, s * q * k); u.setXY(i, (a / 6.2832) * r * 6.28, y); } e.computeVertexNormals();
  const m = await R.scan('rock_face_03', 0.35, { color, metalness: 0, side: THREE.DoubleSide }); return R.add(g, e, m);
}
