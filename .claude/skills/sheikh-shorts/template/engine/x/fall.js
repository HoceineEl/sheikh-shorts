import * as R from '../real.js';
import { THREE, mix, clamp } from '../base.js';
import { grow } from './a4.js';
import { hs } from './stone.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), S = R.smooth;
const W = 7, H = 12;
// a curled leaf with a midrib, stem at the origin, blade along +Y
const leafGeo = () => { const e = new THREE.PlaneGeometry(1, 1, W, H), p = e.attributes.position, u = e.attributes.uv; for (let i = 0; i < p.count; i++) { const a = u.getX(i) * 2 - 1, v = u.getY(i), b = S(0.1, 0.16, v), w = mix(0.018, 0.34 * Math.sin(Math.PI * clamp((v - 0.1) / 0.9) ** 0.72) ** 0.85 + 0.004, b) * (1 + 0.05 * Math.sin(v * 46) * b); p.setXYZ(i, a * w, v, 0.3 * Math.abs(a) ** 1.5 * w - 0.2 * v * v + 0.035 * Math.sin(v * 9 + a * 3) * b * Math.abs(a)); } e.computeVertexNormals(); return e; };
const draw = (fn) => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; fn(c.getContext('2d'), 256, 512); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
const veins = (c, w, h, a, b, blotch) => { c.fillStyle = a; c.fillRect(0, 0, w, h); if (blotch) for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${hs(i, 1) > 0.5 ? '255,240,220' : '0,0,0'},${0.05 + 0.1 * hs(i, 2)})`; c.beginPath(); c.arc(hs(i, 3) * w, hs(i, 4) * h, 3 + 22 * hs(i, 5) ** 2, 0, 7); c.fill(); } c.strokeStyle = b; c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(w / 2, h); c.lineTo(w / 2, 0); c.stroke(); for (let i = 1; i < 11; i++) for (const s of [-1, 1]) { const y = h - i * 44 + s * 8; c.lineWidth = 3.4; c.beginPath(); c.moveTo(w / 2, y); c.quadraticCurveTo(w / 2 + s * 60, y - 26, w / 2 + s * 126, y - 78); c.stroke(); c.lineWidth = 1.1; for (let k = 1; k < 6; k++) { const q = k / 6, x0 = w / 2 + s * 126 * q, y0 = y - 78 * q ** 1.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + s * 9, y0 - 42); c.stroke(); } } };
let geo, mat;
export const leafMaterial = () => { if (mat) return mat; const map = draw((c, w, h) => veins(c, w, h, '#8a8078', '#c9bda8', true)), glow = draw((c, w, h) => veins(c, w, h, '#4a4a4a', '#ffffff')); map.colorSpace = THREE.SRGBColorSpace;
  mat = new THREE.MeshPhysicalMaterial({ map, color: '#3a3836', roughness: 0.52, bumpMap: glow, bumpScale: 1.4, side: THREE.DoubleSide, emissive: '#ffa63c', emissiveMap: glow, emissiveIntensity: 1 });
  mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow;varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=aGlow;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vGlow;'); }; mat.customProgramCacheKey = () => 'fall-leaf'; return mat; };

/* leaves that hold, loosen in gold, fall and are ash before they rest.
   list = [{ p, q, s, e }]: place, turn, size, order 0..1. frame(t, rel, o): rel(e, i, leaf) = the second it lets go */
export function leaves(g, list, { floor = () => 0, ash = true } = {}) {
  const n = list.length, m = new THREE.InstancedMesh((geo ??= leafGeo()).clone(), leafMaterial(), n), G = new THREE.InstancedBufferAttribute(new Float32Array(n), 1), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), A = new THREE.Quaternion(), ax = V(), P = V(), Z = V(), c = new THREE.Color();
  m.geometry.setAttribute('aGlow', G); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m);
  const FLAT = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2);
  list.forEach((l, i) => { l.ax = V(hs(i, 21) - 0.5, hs(i, 22) - 0.5, hs(i, 23) - 0.5).normalize(); l.v = 0.95 + 0.7 * hs(i, 24); l.ph ??= hs(i, 25) * 6.283; l.lie = new THREE.Quaternion().setFromAxisAngle(UP, l.ph).multiply(FLAT); const k = 0.55 + 0.75 * hs(i, 26); m.setColorAt(i, c.setRGB(k, k * (0.94 + 0.1 * hs(i, 27)), k * (0.9 + 0.14 * hs(i, 28)))); });
  return Object.assign((t, rel = () => 1e9, { wind = [0.25, 0, 0.1], shake = 0.5, glow = 1, speed = 1, spin = 1, sway = 1, fade = [0.15, 0.92] } = {}) => {
    for (let i = 0; i < n; i++) {
      const l = list[i], T = rel(l.e, i, l), d = t - T; let s = l.s, k = 0;
      if (d <= 0) { ax.copy(l.ax); Q.copy(l.q).multiply(A.setFromAxisAngle(ax, shake * 0.16 * Math.sin(t * (3.4 + 2 * hs(i, 29)) + l.ph) + shake * 0.07 * Math.sin(t * 9 + l.ph * 3))); P.copy(l.p); k = glow * (0.55 + 0.85 * hs(i, 32)) * S(-0.5, 0, d); }
      else {
        const v = l.v * speed, y0 = l.p.y, gy = floor(l.p.x, l.p.z) + 0.012, land = Math.max(0.05, (y0 - gy) / v + 0.3), q = Math.min(d, land), a = 1 - Math.exp(-2.2 * q), w = 2.6 + 1.3 * hs(i, 30), sw = 0.3 * a * speed * sway;
        P.set(l.p.x + wind[0] * q * (0.7 + 0.6 * hs(i, 31)) + sw * Math.sin(w * q + l.ph) - sw * Math.sin(l.ph), 0, l.p.z + wind[2] * q + 0.7 * sw * Math.sin(w * 0.83 * q + l.ph * 2) - 0.7 * sw * Math.sin(l.ph * 2)); P.y = Math.max(gy, y0 - v * (q - (1 - Math.exp(-3.3 * q)) / 3.3) + 0.05 * a * Math.cos(2 * w * q + l.ph) * S(0, 0.5, land - q));
        Q.setFromAxisAngle(l.ax, spin * (2.1 * q + 0.9 * Math.sin(w * q + l.ph) * a)).multiply(l.q); Q.slerp(l.lie, S(land - 0.35, land, d)); k = glow * (0.55 + 0.85 * hs(i, 32)) * mix(1, 0.0, S(fade[0], fade[1], d / land)) * (0.85 + 0.15 * Math.sin(t * 11 + l.ph));
        if (ash) s *= 1 - S(land + 0.15, land + 1.5, d);
      }
      M.compose(P, Q, Z.setScalar(s)); m.setMatrixAt(i, M); G.array[i] = k;
    }
    m.instanceMatrix.needsUpdate = true; G.needsUpdate = true;
  }, { m, list });
}

/* an old broad tree whose leaves can be let go. */
export async function oldTree(g, { seed = 4, h = 8, r = 0.42, depth = 5, n = 6500, leaf = 0.15, bark = '#6f6a62', floor, ...o } = {}) {
  const w = new THREE.Group(); g.add(w); const tr = grow(seed, { len: h * 0.36, r, depth, wander: 0.3, lift: 0.06, kids: [3, 4], angle: [0.55, 1.15], shrink: [0.58, 0.82], from: 0.5, ...o }); R.add(w, tr.geo, await R.scan('bark_willow', 1.1, { color: bark, metalness: 0, normalScale: new THREE.Vector2(1.6, 1.6) }));
  const root = await R.scan('bark_willow', 1.1, { color: bark, metalness: 0 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.5 * hs(i, 3), L = r * (3.2 + 3 * hs(i, 4)), k = R.loft(w, 26, 12, root); k.shape((u, v) => { const b = v * 6.283, rr = r * 0.34 * (1 - u) ** 0.7 * (1 + 0.15 * Math.sin(b * 3 + u * 9)) + 0.012, x = r * 0.55 + u * L, bend = 0.35 * Math.sin(u * 4 + i) * u, y = r * 1.5 * (1 - u) ** 3.2 - 0.03 - 0.06 * u; return [Math.cos(a + bend) * x - Math.sin(a + bend) * Math.cos(b) * rr, y + Math.sin(b) * rr, Math.sin(a + bend) * x + Math.cos(a + bend) * Math.cos(b) * rr, v * 0.6, u * L]; }); }
  const tw = tr.twigs, xs = tw.map((a) => a.p.x), x0 = Math.min(...xs), x1 = Math.max(...xs), q0 = new THREE.Quaternion();
  const list = [...Array(n)].map((_, i) => { const a = tw[Math.floor(hs(i, 5) * tw.length)], d = a.d.clone().addScaledVector(V(hs(i, 6) - 0.5, hs(i, 7) - 0.75, hs(i, 8) - 0.5), 2.6).normalize(); return { p: a.p.clone().addScaledVector(V(hs(i, 9) - 0.5, hs(i, 10) - 0.5, hs(i, 11) - 0.5), 0.1), q: new THREE.Quaternion().setFromUnitVectors(UP, d).multiply(q0.clone().setFromAxisAngle(UP, hs(i, 12) * 6.283)), s: leaf * mix(0.62, 1.25, hs(i, 13)), e: 0.6 * hs(i, 14) + 0.4 * clamp((a.p.x - x0) / (x1 - x0)) }; });
  return { o: w, twigs: tw, leaves: leaves(w, list, { floor }), top: Math.max(...tw.map((a) => a.p.y)), low: Math.min(...tw.map((a) => a.p.y)) };
}

/* leaves clinging to a standing man's back and shoulders, in his own space */
export const clad = (m, n = 260, size = 0.1) => leaves(m.root, [...Array(n)].map((_, i) => { const y = mix(0.3, 1.43, hs(i, 41) ** 0.8), a = -Math.PI / 2 + (hs(i, 42) - 0.5) * mix(2.7, 3.3, hs(i, 43)), up = S(0.9, 1.0, y), sh = S(1.3, 1.44, y), rx = mix(mix(0.235, 0.205, S(0.5, 0.95, y)), 0.228, up) * (1 - 0.4 * sh), rz = mix(0.195, 0.158, up) * (1 - 0.5 * sh), nx = Math.cos(a), nz = Math.sin(a), out = V(nx, 0.25 + 1.4 * sh, nz).normalize(), dn = V((hs(i, 44) - 0.5) * 1.1, -1, 0); dn.addScaledVector(out, 0.25 - dn.dot(out)).normalize(); const X = V().crossVectors(dn, out).normalize(), Zz = V().crossVectors(X, dn); return { p: V(nx * (rx + 0.018), y + 0.02, nz * (rz + 0.02)), q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, dn, Zz)), s: size * mix(0.7, 1.25, hs(i, 45)), e: 0.7 * (1 - (y - 0.3) / 1.13) + 0.3 * hs(i, 46) }; }));
