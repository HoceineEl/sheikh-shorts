// props for istighfar, zawja, masaib
import * as R from '../real.js';
import { THREE, mix, ramp, rng } from '../base.js';
import { ridge } from './a2.js';

export async function land(g, { scan = 'sand_01', h = R.rough(0.05), color = '#c3a37e', rep = 0.45, stones = 80, rocks = 6, seg = 220, ridges = [] } = {}) {
  const ground = await R.ground(g, scan, h, { size: 140, seg, rep, color, normal: 1.8 });
  if (stones) await R.scatter(g, 'namaqualand_stones_01', R.spread(stones, 8, [-5, 5], [-16, 2], { y: h, s: [0.2, 0.7], keep: (x) => Math.abs(x) > 0.4 }));
  if (rocks) await R.scatter(g, 'namaqualand_boulder_02', R.spread(rocks, 3, [-14, 14], [-34, -12], { y: (x, z) => h(x, z) - 0.2, s: [0.6, 1.6], keep: (x) => Math.abs(x) > 2.5 }));
  for (const [z, H, color2, seed] of ridges) await ridge(g, z, H, { color: color2, seed });
  return ground;
}

export function bolt(g, from, to, seed = 3) {
  const q = rng(seed), o = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 8, 11), fog: false });
  g.add(o);
  const line = (a, b, n, j, r) => {
    const pts = [...Array(n + 1)].map((_, i) => { const u = i / n, k = i && i < n ? j : 0; return new THREE.Vector3(mix(a[0], b[0], u) + (q() - 0.5) * k, mix(a[1], b[1], u) + (q() - 0.5) * k * 0.4, mix(a[2], b[2], u)); });
    for (let i = 0; i < n; i++) { const d = pts[i + 1].clone().sub(pts[i]), c = new THREE.Mesh(new THREE.CylinderGeometry(r * (1 - (i + 1) / n * 0.6), r * (1 - i / n * 0.6), d.length(), 6, 1, true), m); c.position.copy(pts[i]).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); o.add(c); }
    return pts;
  };
  const main = line(from, to, 16, 2.4, 0.065);
  for (const i of [4, 8, 11]) { const p = main[i]; line([p.x, p.y, p.z], [p.x + (q() - 0.5) * 9, p.y - 2 - q() * 4, p.z], 6, 1.2, 0.028); }
  o.visible = false;
  return (t, at) => { const u = t - at; o.visible = (u > 0 && u < 0.13) || (u > 0.22 && u < 0.36); return o.visible ? 1 : 0; };
}

export function grain(g, from, [x, y, z], { n = 900, r = 0.055, h = 0.05, t0 = 0, rate = 420, color = '#c9973f' } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, sheen: 0.3 }), o = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), m, n), q = rng(11), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(0.0042, 0.0032, 0.0075), zero = new THREE.Vector3();
  const L = [...Array(n)].map((_, i) => { const a = q() * 6.28, d = Math.sqrt(q()) * r; return { a: [a, q() * 3, q() * 6], end: [x + Math.cos(a) * d, y + (i / n) * h * (1.6 - d / r) + q() * 0.004, z + Math.sin(a) * d], j: [(q() - 0.5) * 0.012, (q() - 0.5) * 0.012] }; });
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o);
  return (t) => {
    L.forEach((c, i) => {
      const u = t - (t0 + i / rate), T = Math.sqrt(Math.max(0.01, from[1] - c.end[1]) / 4.9), k = Math.min(1, u / T);
      const p = new THREE.Vector3(mix(from[0] + c.j[0], c.end[0], k), mix(from[1], c.end[1], k * k), mix(from[2] + c.j[1], c.end[2], k));
      M.compose(p, Q.setFromEuler(E.set(...c.a)), u > 0 ? S : zero); o.setMatrixAt(i, M);
    });
    o.instanceMatrix.needsUpdate = true;
  };
}

// small flat shapes drifting on the wind: petals, dry leaves
export function flutter(g, n, { at = [0, 1, 0], box = [3, 2, 2], size = 0.03, color = '#b5543f', fall = 0.25, wind = 0.5, seed = 5, floor = -1e9 } = {}) {
  const e = new THREE.CircleGeometry(1, 10).scale(1, 0.6, 1), m = new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide }), o = new THREE.InstancedMesh(e, m, n), q = rng(seed), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  const L = [...Array(n)].map(() => [q(), q(), q(), 0.6 + q() * 0.8]);
  o.frustumCulled = false; o.castShadow = true; g.add(o);
  const fr = (v) => v - Math.floor(v);
  return (t) => {
    L.forEach(([a, b, c, s], i) => {
      const x = at[0] + (fr(a + (t * wind * s) / box[0]) - 0.5) * box[0], y = at[1] + (fr(b - (t * fall * s) / box[1]) - 0.5) * box[1], z = at[2] + (c - 0.5) * box[2] + 0.1 * Math.sin(t * 2 + i);
      const down = y < floor;
      M.compose(new THREE.Vector3(x, Math.max(floor, y), z), Q.setFromEuler(E.set(down ? -1.57 : t * 3 * s + i, i, down ? 0 : t * 2 + i)), new THREE.Vector3(size * s, size * s, size * s)); o.setMatrixAt(i, M);
    });
    o.instanceMatrix.needsUpdate = true;
  };
}

// hanging two-pan balance; frame(tilt) with tilt > 0 lowering the left pan
export async function scales(g, { y = 0.62, w = 0.3 } = {}) {
  const br = new THREE.MeshPhysicalMaterial({ color: '#b58a48', metalness: 1, roughness: 0.34 }), wd = await R.scan('dark_wood', 3, { color: '#a87a52' });
  R.lathe(g, [[0, 0], [0.11, 0], [0.11, 0.018], [0.05, 0.03], [0.016, 0.05], [0.012, y], [0.022, y + 0.02], [0, y + 0.05]], br, 0, 0, 0, 48);
  R.box(g, 0.34, 0.03, 0.2, wd, 0, -0.016, 0);
  const beam = R.add(g, new THREE.CylinderGeometry(0.008, 0.008, w * 2, 16).rotateZ(Math.PI / 2), br, 0, y, 0);
  const pans = [-1, 1].map((s) => {
    const o = new THREE.Group(); g.add(o);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.283 + 0.5, p = new THREE.Vector3(Math.cos(a) * 0.1, -0.34, Math.sin(a) * 0.1), c = R.add(o, new THREE.CylinderGeometry(0.0018, 0.0018, p.length(), 6), br, p.x / 2, p.y / 2, p.z / 2); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), p.clone().normalize()); }
    R.lathe(o, [[0, -0.362], [0.06, -0.36], [0.105, -0.342], [0.112, -0.33], [0.104, -0.336], [0.06, -0.352], [0, -0.354]], br, 0, 0, 0, 48);
    return { o, s };
  });
  const frame = (tilt) => { beam.rotation.z = tilt; for (const { o, s } of pans) o.position.set(Math.cos(tilt) * w * s, y + Math.sin(tilt) * w * s, 0); };
  frame(0);
  return { pans: pans.map((p) => p.o), frame };
}

// one turning paper page over an open book lying flat, spine on the z axis
export function pageTurn(g, { x = 0, y = 0, z = 0, w = 0.165, h = 0.23 } = {}) {
  const e = new THREE.PlaneGeometry(1, 1, 30, 4), base = e.attributes.position.array.slice(), p = e.attributes.position;
  const c = document.createElement('canvas'); c.width = 256; c.height = 360;
  const k = c.getContext('2d'), q = rng(21); k.fillStyle = '#ddc79c'; k.fillRect(0, 0, 256, 360); k.fillStyle = 'rgba(60,38,20,.6)';
  for (let a = 30; a < 330; a += 17) for (let b = 24; b < 225;) { const l = 6 + q() * 22; k.fillRect(b, a + q() * 2, l, 3); b += l + 5; }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const o = R.add(g, e, new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.85, side: THREE.DoubleSide }), x, y, z); o.frustumCulled = false;
  return (u) => {
    o.visible = u > 0 && u < 1;
    for (let i = 0; i < p.count; i++) { const r = base[i * 3] + 0.5, v = base[i * 3 + 1], a = Math.PI * u - 0.7 * r * Math.sin(Math.PI * u); p.setXYZ(i, Math.cos(a) * r * w, Math.sin(a) * r * w + 0.004, -v * h); }
    p.needsUpdate = true; e.computeVertexNormals();
  };
}

export function seg(g, r, material) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), material); c.castShadow = true; g.add(c);
  const up = new THREE.Vector3(0, 1, 0);
  return (a, b) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A); c.scale.set(1, d.length(), 1); c.position.copy(A).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(up, d.normalize()); };
}

export const clouds = (g, { at = [0, 14, -46], area = [90, 8, 30], n = 44, size = 20, alpha = 0.7, color = '#454b56', drift = 4 } = {}) => R.haze(g, n, { at, area, size, alpha, color, drift });
export { ramp };
