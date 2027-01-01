// Shared sets and props for fiqh, ghadd and shakwa.
import * as R from '../real.js';
import * as P from './a4.js';
import { hills } from './a9.js';
import { palms } from './a7.js';
import { ridge } from './a2.js';
import { THREE, mix, clamp, ramp, inOut, rng } from '../base.js';

export const DAWN = { sky: 'qwantani_dawn_puresky', fog: ['sky', 0.008], skyPower: 0.55, lens: 0.008, sat: 1.12, con: 1.22 };
export const SOFT = { sky: 'kloofendal_overcast_puresky', fog: ['sky', 0.012], skyPower: 0.5, env: 1, exp: 1.2, lens: 0.008, sat: 1.12, con: 1.2 };
export const ROOM = { sky: 'kloofendal_43d_clear_puresky', bg: '#1a120c', env: 0.5, exp: 1.45, lens: 0.007, sat: 1.08, con: 1.2 };
export const NIGHT = { sky: 'qwantani_dusk_2_puresky', bg: '#0c0a10', skyPower: 0.2, env: 0.25, exp: 1.4, lens: 0.008, sat: 1.08, con: 1.2 };

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export async function land(g, { amp = 6, grass = 2600, flowers = 60, seed = 3, far = -80, high = 9, trees = [], scan, color, tall, dry = 0.3 } = {}) {
  await P.plants();
  const l = await hills(g, { amp, grass, flowers, seed, scan, color, tall, dry });
  if (high) await ridge(g, far, high, { seed: seed + 2, color: '#8f8a72' });
  const sway = trees.length ? await palms(g, trees.map((t) => ({ ...t, y: l.h(t.x, t.z) - 0.1 }))) : null;
  return { h: l.h, frame(t, w = 0.6) { l.wind(t, w); sway?.(t, w); } };
}

// flowing water strip along -z between two banks
export async function channel(g, { w = 1.1, len = 60, y = 0, z = 5, color = '#1d4a48', speed = 0.35, bend = () => 0 } = {}) {
  const nm = (await R.tex(R.A + 't/waternormals.jpg', false, 1)).clone();
  nm.wrapS = nm.wrapT = THREE.RepeatWrapping; nm.repeat.set(1, len / 2); nm.needsUpdate = true;
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.05, ior: 1.33, normalMap: nm, normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 1.5 });
  const e = new THREE.PlaneGeometry(w, len, 4, 300).rotateX(-Math.PI / 2), p = e.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + bend(p.getZ(i) + z - len / 2));
  R.add(g, e, m, 0, y, z - len / 2);
  return (t) => nm.offset.set(0.02 * Math.sin(t * 0.7), t * speed);
}

export function sprout(g, x, y, z, { h = 0.08, seed = 1 } = {}) {
  const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = seed * 2.3; g.add(o);
  const m = new THREE.MeshPhysicalMaterial({ color: '#7fae2c', roughness: 0.5, side: THREE.DoubleSide, emissive: '#2c4a08', emissiveIntensity: 0.5 });
  R.add(o, new THREE.CylinderGeometry(h * 0.035, h * 0.05, h, 10).translate(0, h / 2, 0), m);
  const leaves = [-1, 1].map((s) => {
    const e = new THREE.SphereGeometry(1, 24, 14).scale(h * 0.36, h * 0.03, h * 0.19).translate(h * 0.36, 0, 0);
    const l = R.add(o, e, m, 0, h, 0); l.rotation.y = s > 0 ? 0 : Math.PI; return l;
  });
  return (k) => { o.visible = k > 0.001; const u = clamp(k); o.scale.set(mix(0.4, 1, u), Math.max(0.01, u), mix(0.4, 1, u)); leaves.forEach((l) => (l.rotation.z = mix(1.35, 0.3, inOut(clamp((u - 0.3) / 0.7))))); };
}

const LEATHER = ['#8a4a2c', '#6a3a28', '#7a6238', '#4a4a38', '#8a6a3c', '#5a2c24', '#a8875a'];
export function book(g, { x = 0, y = 0, z = 0, ry = 0, w = 0.16, h = 0.045, d = 0.23, color = LEATHER[0] } = {}) {
  const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o);
  const c = new THREE.MeshPhysicalMaterial({ color, roughness: 0.62, sheen: 0.3, sheenColor: new THREE.Color('#d8a878') });
  const page = new THREE.MeshStandardMaterial({ color: '#d9c59a', roughness: 0.95 }), gilt = new THREE.MeshStandardMaterial({ color: '#b98c3e', metalness: 0.9, roughness: 0.35 });
  R.box(o, w - 0.008, h - 0.012, d - 0.008, page, 0.006, h / 2, 0);
  for (const s of [0.004, h - 0.004]) R.box(o, w, 0.008, d, c, 0, s, 0);
  R.box(o, 0.01, h, d, c, -w / 2, h / 2, 0);
  for (const q of [-0.32, 0.32]) R.box(o, 0.012, h + 0.001, 0.008, gilt, -w / 2, h / 2, q * d);
  return o;
}

export async function shelves(g, { z = 0, cols = 3, rows = 4, cw = 0.62, rh = 0.34, y0 = 0.1, seed = 4 } = {}) {
  const wd = await R.scan('dark_wood', 1, { color: '#b08a66', metalness: 0 }), r = rng(seed * 91 + 1), W = cols * cw;
  R.box(g, W + 0.2, rows * rh + 0.3, 0.06, wd, 0, y0 + (rows * rh) / 2, z - 0.2);
  for (let j = 0; j <= rows; j++) R.box(g, W, 0.035, 0.3, wd, 0, y0 + j * rh, z - 0.05);
  for (let i = 0; i <= cols; i++) R.box(g, 0.035, rows * rh, 0.3, wd, -W / 2 + i * cw, y0 + (rows * rh) / 2, z - 0.05);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    let x = -W / 2 + i * cw + 0.035;
    const flat = (i + j * 2) % 4 === 1, end = -W / 2 + (i + 1) * cw - 0.03;
    while (!flat && x < end - 0.03) {
      const t = 0.03 + r() * 0.035, hh = 0.19 + r() * 0.09;
      if (x + t > end) break;
      const b = book(g, { x: x + t / 2, y: y0 + j * rh + 0.02 + hh / 2, z: z - 0.02 - r() * 0.02, w: 0.2, h: t, d: hh, color: LEATHER[Math.floor(r() * 7)] });
      b.rotation.set(0, Math.PI / 2, Math.PI / 2, 'ZYX');
      b.children.forEach((c) => (c.position.y -= t / 2));
      x += t + 0.004;
    }
    if (flat) for (let k = 0, y = y0 + j * rh + 0.018; k < 4; k++) { const hh = 0.035 + r() * 0.025; book(g, { x: -W / 2 + (i + 0.5) * cw + (r() - 0.5) * 0.05, y, z: z - 0.03, ry: Math.PI / 2 + (r() - 0.5) * 0.15, w: 0.2, h: hh, d: 0.3 + r() * 0.12, color: LEATHER[Math.floor(r() * 7)] }); y += hh; }
  }
}

// bright speckles driven by a wind that starts at `at`: a heap of grain scattering
export function grains(g, n, { at = [0, 0, 0], r = 0.16, h = 0.09, size = 0.006, seed = 2 } = {}) {
  const geo = new THREE.SphereGeometry(size, 8, 6).scale(1.7, 0.8, 0.9), mat = new THREE.MeshPhysicalMaterial({ color: '#d9a64c', roughness: 0.55, sheen: 0.3 });
  const o = new THREE.InstancedMesh(geo, mat, n), q = rng(seed * 57 + 3), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o);
  const L = [...Array(n)].map(() => { const a = q() * 6.283, d = Math.sqrt(q()) * r, y = h * (1 - (d / r) ** 1.3) * (0.55 + 0.45 * q()); return [Math.cos(a) * d, y, Math.sin(a) * d, q(), q(), q()]; });
  return (t, from = 1e9, dur = 2) => {
    L.forEach(([x, y, z, a, b, c], i) => {
      const go = from + (1 - y / h) * dur * 0.55 + (0.5 - x / r / 2) * dur * 0.4 + a * 0.25, u = Math.max(0, t - go);
      const px = at[0] + x + u * u * (0.5 + 0.7 * b), py = at[1] + Math.max(0.004, y + u * (0.18 * c) - u * u * 0.12 + 0.02 * Math.sin(u * 9 + i)), pz = at[2] + z + u * (b - 0.5) * 0.25;
      E.set(a * 6 + u * 7, b * 6 + u * 5, c);
      o.setMatrixAt(i, M.compose(V(px, py, pz), Q.setFromEuler(E), V(1, 1, 1)));
    });
    o.instanceMatrix.needsUpdate = true;
  };
}

export function steam(g, { at = [0, 0, 0], n = 40, h = 0.3, s = 0.05, alpha = 0.22, color = '#d8d0c4', speed = 0.45 } = {}) {
  const b = R.bills(g, n, { map: R.puffMap(5), color }), f = (v) => v - Math.floor(v);
  return (t, k = 1) => {
    for (let i = 0; i < n; i++) { const u = f(i / n + t * speed); b.P.set([at[0] + 0.3 * s * Math.sin(i * 7 + t) + u * s * Math.sin(i), at[1] + u * h, at[2] + 0.3 * s * Math.cos(i * 5 + t * 1.3)], i * 3); b.D.set([s * (0.5 + u * 1.6), alpha * k * Math.sin(Math.PI * u), i, 0], i * 4); }
    b.up();
  };
}

// a trodden earth track laid on ground h, following x = xf(z)
export async function track(g, h, xf, { z0 = 6, z1 = -30, w = 0.9, color = '#e0c49a' } = {}) {
  const e = new THREE.PlaneGeometry(1, 1, 10, 260), p = e.attributes.position, u = e.attributes.uv;
  for (let i = 0; i < p.count; i++) { const s = p.getX(i), z = z0 + (p.getY(i) + 0.5) * (z1 - z0), x = xf(z) + s * w * (1 + 0.25 * (R.fbm(z, 3, 3) - 0.5)); p.setXYZ(i, x, h(x, z) + 0.03 - 0.12 * (Math.abs(s) * 2) ** 4, z); u.setXY(i, x, z); }
  e.setIndex([...e.index.array].reverse()); e.computeVertexNormals();
  const m = await R.scan('dirt_floor', 0.6, { color, side: THREE.DoubleSide });
  const o = R.add(g, e, m); o.castShadow = false;
  if (e.attributes.normal.getY(0) < 0) { e.setIndex([...e.index.array].reverse()); e.computeVertexNormals(); }
  return o;
}

export { THREE, mix, clamp, ramp, inOut, rng, ridge, palms };
