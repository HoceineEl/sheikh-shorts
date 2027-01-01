import * as R from '../real.js';
import * as D from './fd.js';
import { sleeveHand } from './a3.js';
import { orient } from './a10.js';
import { THREE, clamp, mix, rng } from '../base.js';

// two open palms held up, seen from behind the wrists. set(y, spread, tremble)
export async function duaHands(g, { x = 0, y = 1.2, z = 0, cloth = '#6d7488', skin = '#9a6a4c' } = {}) {
  const l = await sleeveHand(g, 'left', { cloth, skin, len: 0.55 }), r = await sleeveHand(g, 'right', { cloth, skin, len: 0.55 });
  const set = (dy = 0, sp = 0.062, t = 0) => {
    for (const [h, s] of [[l, -1], [r, 1]]) {
      h.position.set(x + s * sp, y + dy + 0.003 * Math.sin(t * 2.1 + s), z);
      orient(h, [-s * 0.08, 0.5, -0.86], [-s * 0.22, 0.86, 0.5]);
      h.curl([0.1, 0.14, 0.18, 0.22, 0.28], -s * 0.02);
    }
  };
  set();
  return { l, r, set };
}

// wheat grains falling from `from` into a heap at `at`. frame(t, fill 0..1, flowing)
export function grainPour(g, at, { from = 0.3, n = 1400, r = 0.07, h = 0.05, color = '#d3a352', size = 1 } = {}) {
  const geo = new THREE.SphereGeometry(1, 8, 6); geo.scale(0.0022 * size, 0.0019 * size, 0.0045 * size);
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.55 });
  const heap = new THREE.InstancedMesh(geo, m, n), fall = new THREE.InstancedMesh(geo, m, 260), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), q = rng(29);
  const P = [...Array(n)].map((_, i) => { const a = q() * 6.283, d = Math.sqrt(q()) * r, y = (i / n) * h * (1 - (d / r) ** 1.6) + q() * 0.006; return [at[0] + Math.cos(a) * d, at[1] + y, at[2] + Math.sin(a) * d, q() * 6, q() * 6]; });
  P.forEach((p, i) => heap.setMatrixAt(i, M.compose(new THREE.Vector3(p[0], p[1], p[2]), Q.setFromEuler(E.set(p[3], p[4], 0)), one)));
  for (const o of [heap, fall]) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); }
  return (t, fill, on = true) => {
    heap.count = Math.floor(n * clamp(fill));
    for (let i = 0; i < 260; i++) {
      const u = (((t * 2.6 + i / 260 * 3.7) % 1) + 1) % 1, a = i * 2.4, w = 0.004 + 0.012 * u;
      fall.setMatrixAt(i, M.compose(new THREE.Vector3(at[0] + Math.cos(a) * w * ((i % 7) / 7), at[1] + 0.02 + (from - 0.02) * (1 - u * u), at[2] + Math.sin(a) * w * ((i % 5) / 5)), Q.setFromEuler(E.set(a, i, t * 5)), on ? one : new THREE.Vector3()));
    }
    heap.instanceMatrix.needsUpdate = fall.instanceMatrix.needsUpdate = true;
  };
}

// a lined paper page (no letters) with an ink stain that spreads. frame(k 0..1)
export function inkPage(g, { x = 0, y = 0, z = 0, ry = 0, w = 0.34, l = 0.46 } = {}) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 1040;
  const q = c.getContext('2d'), base = document.createElement('canvas'); base.width = 768; base.height = 1040;
  const b = base.getContext('2d'), r = rng(12);
  b.fillStyle = '#d9c7a0'; b.fillRect(0, 0, 768, 1040);
  for (let i = 0; i < 6000; i++) { b.fillStyle = r() < 0.5 ? 'rgba(90,60,25,.09)' : 'rgba(255,245,215,.12)'; b.fillRect(r() * 768, r() * 1040, 2 + r() * 4, 2 + r() * 4); }
  for (let yy = 90; yy < 970; yy += 52) for (let xx = 690; xx > 80;) { const ww = 24 + r() * 80; b.fillStyle = 'rgba(52,34,18,.78)'; b.fillRect(Math.max(78, xx - ww), yy + r() * 3, Math.min(ww, xx - 78), 9 + r() * 4); xx -= ww + 15; }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
  const o = R.add(g, new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), x, y, z); o.rotation.y = ry;
  const blot = (cx, cy, rad, seed) => { q.beginPath(); for (let i = 0; i <= 90; i++) { const a = (i / 90) * 6.283, k = rad * (0.72 + 0.6 * R.fbm(Math.cos(a) * 2.6 + seed, Math.sin(a) * 2.6 + seed, 4)); i ? q.lineTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k) : q.moveTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k); } q.fill(); };
  return (k) => {
    q.drawImage(base, 0, 0); q.fillStyle = '#120d12';
    if (k > 0) { blot(420, 520, 30 + 300 * k, 3); for (let i = 0; i < 26; i++) { const a = i * 2.4, d = 60 + (i % 7) * 52, s = clamp(k * 1.6 - (i % 9) * 0.08); if (s > 0) blot(420 + Math.cos(a) * d * 1.1, 520 + Math.sin(a) * d * 1.4, (5 + (i % 4) * 9) * s, i); } }
    tex.needsUpdate = true;
  };
}

// upright plank door; returns the hinged group. side = which jamb the hinge is on
export function plankDoor(g, wood, { x = 0, y = 0, z = 0, w = 0.9, h = 2.3, side = -1, iron } = {}) {
  const d = new THREE.Group(); d.position.set(x + side * w / 2, y, z); g.add(d);
  const n = Math.round(w / 0.17), pw = w / n;
  for (let i = 0; i < n; i++) D.slab(d, pw - 0.006, h, 0.06, wood, -side * (pw / 2 + i * pw), h / 2, 0, { seed: 60 + i + side * 7, amp: 0.004 });
  for (const yy of [0.18, 0.5, 0.82]) { D.slab(d, w * 0.96, 0.09, 0.02, wood, -side * w / 2, h * yy, 0.042, { seed: 80 + yy * 9, amp: 0.003 }); if (iron) for (let i = 0; i < n; i++) R.add(d, new THREE.SphereGeometry(0.012, 10, 8), iron, -side * (pw / 2 + i * pw), h * yy, 0.055); }
  return d;
}
