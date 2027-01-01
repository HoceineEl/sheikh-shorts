/* props of the paper style: jointed man with hands, torn edges, houses, dishes, books, plants, weather */
import * as R from '../real.js';
import { THREE, mix, ramp, clamp } from '../base.js';
import { sheet, disc, lantern, stock, pop, hs } from './paper.js';

const V = (x, y) => [x, y];
const basic = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide });
const straight = { smooth: false };

// outline with torn, fibrous edges: every side is cut into short jagged steps
export const ragged = (pts, amp = 0.012, step = 0.025, seed = 1) => pts.flatMap((a, i) => { const b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), n = Math.max(1, Math.round(L / step)), nx = -dy / (L || 1), ny = dx / (L || 1); return [...Array(n)].map((_, j) => { const u = j / n, k = j ? amp * (hs(j + i * 97, seed) - 0.5) * 2 + amp * 0.8 * (R.fbm(j * 0.31 + i, seed, 3) - 0.5) : 0; return [a[0] + dx * u + nx * k, a[1] + dy * u + ny * k]; }); });
// a torn sheet: the coloured face sits over a slightly larger pale core, the way real torn paper shows
export function tornSheet(g, pts, color, { z = 0, x = 0, y = 0, amp = 0.008, seed = 1, core = '#f4ead4', thick = 0.014 } = {}) {
  const q = new THREE.Group(); q.position.set(x, y, z); g.add(q); const c = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]);
  if (core) sheet(q, ragged(pts.map(([a, b]) => [a + Math.sign(a - c[0]) * amp * 1.2, b + Math.sign(b - c[1]) * amp * 1.2]), amp, 0.016, seed + 7), core, { z: -thick * 0.6, thick: thick * 0.5, cut: 0.001, ...straight });
  sheet(q, ragged(pts, amp * 0.7, 0.022, seed), color, { thick, cut: 0.001, ...straight }); return q;
}
export const oval = (cx, cy, rx, ry, n = 28) => [...Array(n)].map((_, i) => V(cx + rx * Math.cos((i / n) * 6.2832), cy + ry * Math.sin((i / n) * 6.2832)));
// pointed arch outline, base at y0, spring at y1, crown at y2
export const archPts = (x0, x1, y0, y1, y2) => { const m = (x0 + x1) / 2, h = y2 - y1, P = [V(x0, y0), V(x1, y0)]; for (let i = 0; i <= 10; i++) P.push(V(mix(x1, m, (i / 10) ** 1.6), y1 + h * Math.sin((i / 10) * 1.5708))); for (let i = 9; i >= 0; i--) P.push(V(mix(x0, m, (i / 10) ** 1.6), y1 + h * Math.sin((i / 10) * 1.5708))); return P; };

// a cut paper hand, wrist at origin, fingers down; k = 1 right hand (thumb towards the body), fist or open
export function paperHand(g, k, skin, dark, fist = false) {
  const q = new THREE.Group(); g.add(q);
  const cap = (x, y, w, len, a, z, col = skin) => { const f = new THREE.Group(); f.position.set(x, y, z); f.rotation.z = a; q.add(f); sheet(f, [V(-w / 2, 0.006), V(w / 2, 0.006), V(w / 2, -len + w * 0.55), V(w * 0.32, -len + w * 0.12), V(0, -len), V(-w * 0.32, -len + w * 0.12), V(-w / 2, -len + w * 0.55)], col, { thick: 0.006, cut: 0.0004, ...straight }); return f; };
  sheet(q, [V(-0.031, 0.012), V(0.031, 0.012), V(0.046, -0.04), V(0.045, -0.072), V(-0.045, -0.072), V(-0.046, -0.038)], skin, { thick: 0.008, cut: 0.0004, ...straight });
  const len = fist ? [0.036, 0.04, 0.038, 0.032] : [0.06, 0.076, 0.072, 0.052];
  [0, 1, 2, 3].forEach((i) => { const x = k * (-0.033 + i * 0.022); cap(x, -0.068, 0.0205, len[i], fist ? 0 : (x / 0.033) * 0.05, 0.002 + 0.0012 * i); if (fist) sheet(q, [V(x - 0.008, -0.074), V(x + 0.008, -0.074), V(x + 0.006, -0.079), V(x - 0.006, -0.079)], dark, { z: 0.012, thick: 0.002, cut: 0, ...straight }); });
  cap(-k * 0.038, -0.022, 0.028, fist ? 0.062 : 0.072, -k * (fist ? -0.25 : 0.42), fist ? 0.014 : -0.003);
  return q;
}

// a paper man seen from behind, jointed arms with real hands; pose({ t, hands: [left, right] in his own metres, fist, lean, nod, crouch })
export function figure(g, { robe = '#d8ccb2', shade = '#a8987c', cap = '#f3ead6', skin = '#a5714f', crease = '#8a5a3c', s = 1 } = {}) {
  const o = new THREE.Group(), body = new THREE.Group(), top = new THREE.Group(); g.add(o); o.add(body); body.add(top); o.scale.setScalar(s);
  const legs = [-1, 1].map((k) => { const q = new THREE.Group(); body.add(q); sheet(q, oval(k * 0.11, 0.035, 0.075, 0.035, 14), '#4a2e22', { z: -0.03, ...straight }); sheet(q, [V(k * 0.11 - 0.035, 0.05), V(k * 0.11 + 0.035, 0.05), V(k * 0.11 + 0.03, 0.18), V(k * 0.11 - 0.03, 0.18)], skin, { z: -0.04, ...straight }); return q; });
  const skirt = new THREE.Group(); body.add(skirt);
  sheet(skirt, [V(-0.19, 1.0), V(0.19, 1.0), V(0.215, 0.62), V(0.27, 0.12), V(0.17, 0.085), V(0.06, 0.11), V(-0.05, 0.09), V(-0.17, 0.105), V(-0.27, 0.12), V(-0.215, 0.62)], robe, { z: 0, cut: 0.002, ...straight });
  for (const [a, c, w] of [[-0.09, -0.15, 0.012], [0.02, 0.05, 0.008], [0.11, 0.17, 0.012]]) sheet(skirt, [V(a, 0.86), V(a + 0.004, 0.86), V(c + w, 0.13), V(c - w, 0.14)], shade, { z: 0.022, thick: 0.003, cut: 0.001, ...straight });
  sheet(top, [V(-0.188, 0.96), V(0.188, 0.96), V(0.2, 1.22), V(0.235, 1.37), V(0.17, 1.43), V(0.06, 1.47), V(-0.06, 1.47), V(-0.17, 1.43), V(-0.235, 1.37), V(-0.2, 1.22)], robe, { z: 0.018, cut: 0.002, ...straight });
  sheet(top, [V(-0.19, 1.01), V(0.19, 1.01), V(0.188, 0.955), V(-0.188, 0.955)], shade, { z: 0.034, thick: 0.006, ...straight });
  const limb = (len, w0, w1, col, z) => { const q = new THREE.Group(); q.position.z = z; top.add(q); sheet(q, [V(-w0, 0.035), V(0, 0.055), V(w0, 0.035), V(w1, -len), V(0, -len - 0.02), V(-w1, -len)], col, { thick: 0.012, cut: 0.0012, ...straight }); return q; };
  const A = [-1, 1].map((k, i) => { const up = limb(0.31, 0.07, 0.058, robe, 0.05 + i * 0.002), lo = limb(0.27, 0.058, 0.07, robe, 0.066 + i * 0.002), cuff = new THREE.Group(); lo.add(cuff); sheet(cuff, [V(-0.071, -0.252), V(0.071, -0.252), V(0.074, -0.286), V(-0.074, -0.286)], shade, { z: 0.013, thick: 0.004, ...straight }); const wrist = new THREE.Group(); wrist.position.set(0, -0.285, 0.004); wrist.scale.setScalar(1.12); lo.add(wrist); return { k, up, lo, wrist, open: paperHand(wrist, k, skin, crease), shut: paperHand(wrist, k, skin, crease, true) }; });
  const head = new THREE.Group(); head.position.set(0, 1.46, 0.05); top.add(head);
  sheet(head, [V(-0.048, -0.03), V(0.048, -0.03), V(0.043, 0.07), V(-0.043, 0.07)], skin, { z: 0, ...straight });
  sheet(head, oval(0, 0.145, 0.105, 0.112), skin, { z: 0.012, ...straight });
  sheet(head, [V(-0.116, 0.1), V(-0.06, 0.082), V(0, 0.076), V(0.06, 0.082), V(0.116, 0.1), V(0.108, 0.21), V(0.075, 0.258), V(0, 0.278), V(-0.075, 0.258), V(-0.108, 0.21)], cap, { z: 0.032, cut: 0.0012 });
  sheet(head, [V(-0.116, 0.1), V(-0.06, 0.082), V(0, 0.076), V(0.06, 0.082), V(0.116, 0.1), V(0.114, 0.125), V(0, 0.104), V(-0.114, 0.125)], shade, { z: 0.056, thick: 0.003, ...straight });
  const L1 = 0.31, L2 = 0.3, turn = (q, dx, dy) => (q.rotation.z = Math.atan2(dx, -dy));
  return Object.assign(o, {
    at: (i, v = new THREE.Vector3()) => { o.updateMatrixWorld(true); return A[i].wrist.localToWorld(v.set(0, -0.075, 0)); },
    pose({ t = 0, hands = [[-0.27, 0.78], [0.27, 0.78]], fist = [false, false], flip = [false, false], lean = 0, nod = 0, crouch = 0, walk = 0, drop = 0 } = {}) {
      legs.forEach((q, i) => (q.position.y = walk * 0.09 * Math.max(0, (i ? 1 : -1) * Math.sin(t * 5.6))));
      skirt.scale.y = 1 - 0.46 * crouch; skirt.scale.x = 1 + 0.22 * crouch; top.position.y = -0.46 * crouch; body.rotation.z = lean; head.rotation.z = nod; head.position.y = 1.46 - 0.035 * Math.abs(nod) - 0.02 * crouch + 0.004 * Math.sin(t * 2.2);
      A.forEach((a, i) => { const S = [a.k * 0.185, 1.37], T = [hands[i][0], hands[i][1] + 0.46 * crouch], dx = T[0] - S[0], dy = T[1] - S[1], d = clamp(Math.hypot(dx, dy), 0.08, L1 + L2 - 0.002), base = Math.atan2(dy, dx), al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), bend = (q) => a.k * Math.cos(q) - drop * Math.sin(q), u = bend(base + al) > bend(base - al) ? base + al : base - al, E = [S[0] + L1 * Math.cos(u), S[1] + L1 * Math.sin(u)], W = [S[0] + d * Math.cos(base), S[1] + d * Math.sin(base)];
        a.up.position.x = S[0]; a.up.position.y = S[1]; turn(a.up, E[0] - S[0], E[1] - S[1]); a.lo.position.x = E[0]; a.lo.position.y = E[1]; turn(a.lo, W[0] - E[0], W[1] - E[1]); a.shut.visible = !!fist[i]; a.open.visible = !fist[i]; a.wrist.scale.x = (flip[i] ? -1 : 1) * 1.12; });
    },
  });
}

// a young tree of cut paper in two hinged lengths; frame(bend) leans it, lose(k) drops the marked leaf
export function sapling(g, x, y, z, { h = 0.46, trunk = '#8a6444', leaf = '#5f9a78', seed = 1, bloom } = {}) {
  const o = new THREE.Group(), lowr = new THREE.Group(), upr = new THREE.Group(); o.position.set(x, y, z); g.add(o); o.add(lowr); upr.position.y = h * 0.5; lowr.add(upr);
  sheet(lowr, [V(-0.017, -0.03), V(0.017, -0.03), V(0.011, h * 0.52), V(-0.011, h * 0.52)], trunk, { ...straight, thick: 0.014 });
  sheet(upr, [V(-0.011, 0), V(0.011, 0), V(0.003, h * 0.5), V(-0.003, h * 0.5)], trunk, { ...straight, thick: 0.012 });
  const leaves = [], blade = (p, bx, by, a, L, i) => { const q = new THREE.Group(); q.position.set(bx, by, 0.014 + 0.004 * (i % 3)); q.rotation.z = a; p.add(q); sheet(q, [V(0, 0), V(L * 0.3, L * 0.23), V(L * 0.68, L * 0.2), V(L, 0), V(L * 0.68, -L * 0.2), V(L * 0.3, -L * 0.23)], leaf, { ...straight, thick: 0.005, cut: 0.001, seed: i }); sheet(q, [V(0, 0.0025), V(L * 0.8, 0.0008), V(0, -0.0025)], trunk, { z: 0.006, thick: 0.002, cut: 0, ...straight }); leaves.push(q); return q; };
  [[lowr, 0.3, 2.6], [lowr, 0.42, 0.5], [upr, 0.04, 2.5], [upr, 0.14, 0.4], [upr, 0.25, 2.2], [upr, 0.33, 0.9], [upr, 0.49, 1.57], [upr, 0.47, 2.4], [upr, 0.47, 0.7]].forEach(([p, f, a], i) => blade(p, 0, f * h, a + 0.25 * (hs(i, seed) - 0.5), h * (0.2 + 0.07 * hs(i, seed + 2)), i));
  if (bloom) for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.3; disc(upr, 0.016, bloom, { x: 0.018 * Math.cos(a), y: h * 0.53 + 0.018 * Math.sin(a), z: 0.032 + i * 0.001, thick: 0.004, cut: 0 }); }
  const home = leaves.map((q) => [q.position.x, q.position.y, q.rotation.z]);
  return Object.assign(o, { frame(bend, t = 0, drop = -1) { lowr.rotation.z = bend * 0.42; upr.rotation.z = bend * 0.72; leaves.forEach((q, i) => { q.rotation.z = home[i][2] + 0.14 * Math.sin(t * 9 + i * 2) * Math.abs(bend) * 2; q.position.set(home[i][0], home[i][1], q.position.z); }); if (drop >= 0) { const q = leaves[4], u = drop; q.position.x = home[4][0] - u * 0.75; q.position.y = home[4][1] + 0.2 * Math.sin(u * 4) - u * u * 0.18; q.rotation.z = home[4][2] + u * 9; } } });
}

// a storm cloud: one dark sheet with a scalloped top and belly
export function cloud(g, w, h, color, { x = 0, y = 0, z = 0, seed = 1 } = {}) {
  const P = [], n = 5; for (let i = 0; i < n * 10; i++) { const a = (i / (n * 10)) * 6.2832, b = 1 + 0.17 * Math.abs(Math.sin(a * n * 0.5 + seed)) + 0.06 * hs(Math.floor(i / 10), seed); P.push(V((w / 2) * b * Math.cos(a), (h / 2) * b * Math.sin(a) * (Math.sin(a) < 0 ? 0.6 : 1))); }
  return sheet(g, P, color, { x, y, z, cut: 0.005, seed, ...straight });
}
// a curl of wind: a thin tapering strip that ends in a hook
export function gust(g, len, color, { z = 0, seed = 1, w = 0.022 } = {}) {
  const c = []; for (let i = 0; i <= 30; i++) { const u = i / 30, a = clamp((u - 0.7) / 0.3) * 5.0, r = 0.085; c.push(u < 0.7 ? V((u / 0.7) * len, 0.03 * Math.sin(u * 9 + seed)) : V(len + r * Math.sin(a), 0.03 * Math.sin(6.3 + seed) + r * (1 - Math.cos(a)) * (1 - 0.25 * (a / 5)))); }
  const th = (i) => w * Math.sin((Math.PI * (i + 1)) / 33), nr = (i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(30, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; };
  return sheet(g, [...c.map((p, i) => V(p[0] + nr(i)[0] * th(i) * 0.5, p[1] + nr(i)[1] * th(i) * 0.5)), ...c.map((p, i) => V(p[0] - nr(i)[0] * th(i) * 0.5, p[1] - nr(i)[1] * th(i) * 0.5)).reverse()], color, { z, thick: 0.006, cut: 0, ...straight });
}

// a round plate cut into two torn halves; fall(k) tips it off its shelf, split(k) parts the halves
export function plate(g, r, { face = '#efe4c9', ring = '#43607f' } = {}) {
  const o = new THREE.Group(); g.add(o); const cutx = (y) => 0.22 * r * Math.sin((y / r) * 5) + 0.12 * r * Math.sin((y / r) * 13);
  const halves = [-1, 1].map((k) => { const q = new THREE.Group(); o.add(q); const half = (rr, col, z, t) => { const P = []; for (let i = 0; i <= 20; i++) { const a = -1.5708 + (i / 20) * 3.1416; P.push(V(k * rr * Math.cos(a), rr * Math.sin(a))); } for (let i = 1; i < 12; i++) { const y = rr - (i / 12) * 2 * rr; P.push(V(cutx(y), y)); } sheet(q, P, col, { z, thick: t, cut: 0.0008, ...straight }); }; half(r, face, 0, 0.012); half(r * 0.76, ring, 0.012, 0.004); half(r * 0.62, face, 0.017, 0.004); half(r * 0.16, ring, 0.022, 0.003); return q; });
  return Object.assign(o, { split: (k) => halves.forEach((q, i) => { const s = i ? 1 : -1; q.position.set(s * 0.075 * k, -0.025 * k * (i ? 1 : 0.4), 0.004 * i * k); q.rotation.z = -s * (i ? 0.75 : 0.45) * k; }) });
}

// a tear running along a wall: points from where it starts; frame(run 0..1, width) opens the gap with pale torn fibres
export function tear(g, pts, { z = 0, gap = '#0c0a14', fibre = '#f3e6cc', n = 150, seed = 3 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'catmullrom', 0.1).getSpacedPoints(n).map((p, i) => [p.x, p.y + 0.017 * (hs(i, seed) - 0.5) * 2 + 0.03 * (R.fbm(i * 0.22, seed, 3) - 0.5)]);
  const strip = (mat, zz, cast) => { const geo = new THREE.BufferGeometry(), pos = new Float32Array((n + 1) * 6), idx = []; for (let i = 0; i < n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((n + 1) * 4), 2)); geo.setIndex(idx); const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.castShadow = cast; g.add(m); return (f) => { for (let i = 0; i <= n; i++) { const [a, b] = f(i); pos.set([c[i][0], c[i][1] + a, zz, c[i][0], c[i][1] + b, zz], i * 6); geo.attributes.uv.array.set([c[i][0], c[i][1] + a, c[i][0], c[i][1] + b], i * 4); } geo.attributes.position.needsUpdate = geo.attributes.uv.needsUpdate = true; geo.computeVertexNormals(); }; };
  const pale = stock(fibre).clone(); pale.side = THREE.DoubleSide; const dark = basic(gap);
  const core = strip(dark, z + 0.002, false), upr = strip(pale, z + 0.011, true), low = strip(pale, z + 0.009, true);
  return { points: c, frame(run, w = 0.05) { const half = (i) => { const u = i / n, front = clamp((run - u) * 5); return front * w * 0.5 * (0.45 + 0.55 * Math.sin(Math.PI * clamp(u * 0.85 + 0.08))) * (0.75 + 0.5 * R.fbm(i * 0.16, seed + 4, 2)) * (run > 0 ? 1 : 0); }, lip = (i, s) => (half(i) > 0 ? 0.006 + 0.014 * hs(i, seed + s) : 0);
    core((i) => [half(i), -half(i)]); upr((i) => [half(i) + lip(i, 11), half(i) - 0.002 * (half(i) > 0)]); low((i) => [-half(i) + 0.002 * (half(i) > 0), -half(i) - lip(i, 17) * 0.8]); } };
}

// warm strips of paper that fly in from the front and lie across a tear, one at each of `times`
export function patches(g, list, { z = 0, color = '#e8a53a', w = 0.125, len = 0.31 } = {}) {
  const Q = list.map(([x, y, a], i) => { const q = new THREE.Group(); g.add(q); const s = tornSheet(q, [V(-w / 2, -len / 2), V(w / 2, -len / 2 + 0.01), V(w / 2 - 0.004, len / 2), V(-w / 2 + 0.004, len / 2 - 0.012)], color, { amp: 0.006, seed: 5 + i, core: '#ffe9b0', thick: 0.012 }); s.traverse((m) => { if (m.isMesh && !m.userData.warm) { m.material = m.material.map((k) => { const c = k.clone(); c.emissive = new THREE.Color(color); c.emissiveIntensity = 0.16; return c; }); } }); return { q, x, y, a }; });
  return (t, times) => Q.forEach(({ q, x, y, a }, i) => { const u = clamp((t - times[i] + 0.24) / 0.34), k = u >= 1 ? 0 : (1 - u) ** 2; q.visible = u > 0; q.position.set(x + 0.18 * k, y + 0.12 * k, z + 0.55 * k - (u > 0.75 && u < 1 ? 0.004 : 0)); q.rotation.set(0.9 * k, -0.6 * k, a + 0.8 * k); });
}

// a loose page with plain ruled lines, never writing
export function page(g, w, h, seed = 1) { const q = new THREE.Group(); g.add(q); sheet(q, [V(-w / 2, -h / 2), V(w / 2, -h / 2), V(w / 2, h / 2), V(-w / 2, h / 2)], '#efe6cd', { thick: 0.007, cut: 0.0015, seed, ...straight }); for (let i = 0; i < 7; i++) { const y = h * 0.34 - i * h * 0.112, a = -w * 0.38, b = w * (0.38 - (i % 3 === 2 ? 0.28 : 0.05 * hs(i, seed))); sheet(q, [V(a, y - 0.004), V(b, y - 0.004), V(b, y + 0.004), V(a, y + 0.004)], '#6a5a50', { z: 0.0075, thick: 0.0015, cut: 0.0006, ...straight }); } return q; }

// a paper lantern standing or carried: origin at its foot; on(k) lights or puts it out
export function lamp(g, { s = 0.8, frame = '#2c1d16', power = 1.6, far = 3.4, shadow = true } = {}) {
  const o = new THREE.Group(), q = new THREE.Group(); g.add(o); o.add(q); q.position.y = 0.47 * s; q.scale.setScalar(s); const l = lantern(q, frame, '#ffbc50', { light: power, far });
  sheet(l, [V(-0.15, -0.47), V(0.15, -0.47), V(0.15, -0.44), V(-0.15, -0.44)], frame, { z: 0.024, ...straight }); sheet(l, [V(-0.145, -0.16), V(0.145, -0.16), V(0.06, -0.085), V(-0.06, -0.085)], frame, { z: 0.026, ...straight });
  sheet(l, [V(-0.105, -0.12), V(-0.088, 0.008), V(0.088, 0.008), V(0.105, -0.12), V(0.08, -0.12), V(0.07, -0.018), V(-0.07, -0.018), V(-0.08, -0.12)], frame, { z: 0.026, ...straight });
  l.children[2].visible = false;
  const p = l.children.find((m) => m.isPointLight); p.castShadow = shadow; p.shadow.mapSize.set(1024, 1024); p.shadow.bias = -0.003; p.shadow.radius = 4; p.position.z = 0.17;
  const f = sheet(l, [V(0, -0.23), V(0.03, -0.31), V(0.018, -0.365), V(-0.018, -0.365), V(-0.03, -0.31)], '#fff3c4', { z: 0.028, thick: 0.002, cut: 0 }); f.material = basic('#ffd66e', 1.9); f.castShadow = false;
  return Object.assign(o, { h: 0.47 * s, on(k, t = 0) { l.on(k); f.visible = k > 0.04; f.scale.set(1, 1, 1); f.scale.y = 0.9 + 0.1 * Math.sin(t * 11); f.position.y = -0.31 * (1 - f.scale.y); } });
}

// the one paper house, cut open: a room with its wall sheet, shelf and plate, a closed door and the window above it
export function paperHouse(g, { face = '#5f6a8c', trim = '#8088a8', wall = '#b38f70', wood = '#5b3a2a' } = {}) {
  const room = archPts(-1.0, 0.36, 0.3, 1.86, 2.16), door = archPts(0.52, 1.02, 0.3, 1.3, 1.52), win = archPts(0.6, 0.94, 1.7, 1.93, 2.1);
  const out = [V(-1.14, -0.3), V(1.14, -0.3), V(1.14, 2.3)]; for (let i = 7; i > 0; i--) { const x = -1.14 + (i * 2.28) / 8, up = i % 2 ? 2.47 : 2.3, prev = i % 2 ? 2.3 : 2.47; out.push(V(x, prev), V(x, up)); } out.push(V(-1.14, 2.3));
  sheet(g, out, face, { z: 0, thick: 0.035, holes: [room, door, win], cut: 0.003, ...straight });
  const ringOf = (P, k, col, z) => { const cx = P.reduce((s, p) => s + p[0] / P.length, 0), cy = P.reduce((s, p) => s + p[1] / P.length, 0), big = P.map(([x, y]) => V(x + Math.sign(x - cx) * k, y + (y > 0.4 ? Math.sign(y - cy) * k : 0))); sheet(g, big, col, { z, thick: 0.012, holes: [P.map(([x, y]) => V(x, y > 0.301 ? y : y + 0.002))], cut: 0.001, ...straight }); };
  ringOf(room, 0.05, trim, 0.036); ringOf(door, 0.045, trim, 0.036); ringOf(win, 0.035, trim, 0.036);
  sheet(g, [V(-1.2, 2.25), V(1.2, 2.25), V(1.2, 2.31), V(-1.2, 2.31)], trim, { z: 0.04, ...straight });
  for (let i = 0; i < 5; i++) disc(g, 0.028, '#2e3350', { x: -0.72 + i * 0.22, y: 2.235, z: 0.037, thick: 0.004 });
  const W = sheet(g, [V(-1.08, 0.2), V(0.44, 0.2), V(0.44, 2.22), V(-1.08, 2.22)], wall, { z: -0.17, cut: 0, ...straight });
  sheet(g, [V(-1.06, 0.2), V(0.42, 0.2), V(0.42, 0.33), V(-1.06, 0.33)], '#6a4a3a', { z: -0.09, thick: 0.07, cut: 0.002, ...straight });
  for (let i = 0; i < 9; i++) sheet(g, [V(-1.0 + i * 0.155, 0.31), V(-0.86 + i * 0.155, 0.31), V(-0.93 + i * 0.155, 0.355)], i % 2 ? '#8a5a48' : '#3f4a6a', { z: -0.018, thick: 0.004, cut: 0, ...straight });
  sheet(g, [V(-0.78, 1.2), V(-0.28, 1.2), V(-0.28, 1.245), V(-0.78, 1.245)], wood, { z: -0.145, thick: 0.085, cut: 0.002, ...straight });
  for (const x of [-0.72, -0.34]) sheet(g, [V(x - 0.012, 1.2), V(x + 0.012, 1.2), V(x - 0.012, 1.1)], wood, { z: -0.14, thick: 0.05, ...straight });
  sheet(g, [V(-0.93, 0.62), V(-0.57, 0.62), V(-0.57, 0.66), V(-0.93, 0.66)], wood, { z: -0.12, thick: 0.08, ...straight });
  for (const x of [-0.9, -0.6]) sheet(g, [V(x - 0.016, 0.33), V(x + 0.016, 0.33), V(x + 0.012, 0.62), V(x - 0.012, 0.62)], wood, { z: -0.1, thick: 0.03, ...straight });
  sheet(g, door, wood, { z: -0.05, thick: 0.02, cut: 0.001, ...straight });
  for (const x of [0.645, 0.77, 0.895]) sheet(g, [V(x - 0.004, 0.33), V(x + 0.004, 0.33), V(x + 0.004, 1.38), V(x - 0.004, 1.38)], '#2a1a14', { z: -0.029, thick: 0.004, cut: 0, ...straight });
  for (const y of [0.52, 1.1]) sheet(g, [V(0.55, y), V(0.99, y), V(0.99, y + 0.035), V(0.55, y + 0.035)], '#7a5238', { z: -0.026, thick: 0.007, cut: 0.001, ...straight });
  sheet(g, oval(0.935, 0.86, 0.035, 0.035), '#c7b58e', { z: -0.018, thick: 0.01, holes: [oval(0.935, 0.86, 0.021, 0.021, 16)], cut: 0, ...straight });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.48), basic('#141a2e')); glass.position.set(0.77, 1.9, -0.09); g.add(glass);
  for (const a of [-1, 1]) for (const dx of [-0.11, 0, 0.11]) { const q = new THREE.Group(); q.position.set(0.77 + dx, 1.9, -0.06 + 0.004 * a); q.rotation.z = a * 0.62; g.add(q); sheet(q, [V(-0.007, -0.34), V(0.007, -0.34), V(0.007, 0.34), V(-0.007, 0.34)], '#3a2c2a', { thick: 0.004, cut: 0, ...straight }); }
  const inner = R.lamp(g, 0.77, 1.86, 0.18, { color: '#ffb850', power: 0, far: 1.9 }), off = new THREE.Color('#141a2e'), lit = new THREE.Color('#ffc65c').multiplyScalar(1.7);
  return { wall: W, win(k) { glass.material.color.copy(off).lerp(lit, clamp(k)); inner.intensity = 0.9 * clamp(k); } };
}

// slanted slivers of paper rain that fall in a loop; frame(t, amount)
export function rain(g, { n = 90, z = 0.55, color = '#b9c8e8', w = 3.6, h = 3.8, y = 0 } = {}) {
  const L = [...Array(n)].map((_, i) => sheet(g, [V(-0.004, 0), V(0.004, 0), V(0.0015, 0.13), V(-0.0015, 0.13)], color, { z: z + 0.25 * (hs(i, 31) - 0.5), thick: 0.004, cut: 0, ...straight }));
  return (t, k = 1) => L.forEach((q, i) => { const u = (hs(i, 32) * h + t * (2.6 + hs(i, 33))) % h; q.visible = i < n * k; q.position.x = (hs(i, 34) - 0.5) * w + 0.22 * u - 0.4; q.position.y = y + h - u; q.rotation.z = 0.22; });
}
// a windbreak of cut stakes and two rails, feet at y = 0
export function windbreak(g, { color = '#b58a5c', dark = '#7d5a3a', h = 0.4 } = {}) {
  const o = new THREE.Group(); g.add(o);
  for (let i = 0; i < 6; i++) { const x = -0.15 + i * 0.06, t = h * (0.86 + 0.14 * hs(i, 41)); sheet(o, [V(x - 0.017, -0.02), V(x + 0.017, -0.02), V(x + 0.015, t - 0.035), V(x, t), V(x - 0.015, t - 0.035)], color, { z: 0.002 * (i % 2), cut: 0.002, seed: i, ...straight }); }
  for (const y of [h * 0.28, h * 0.62]) sheet(o, [V(-0.19, y), V(0.19, y + 0.008), V(0.19, y + 0.036), V(-0.19, y + 0.03)], dark, { z: 0.024, thick: 0.01, cut: 0.002, ...straight });
  return o;
}

// night behind the house: sky sheet, moon, hills, stars; stars(t, from) lets them pop one by one
export function nightSky(g, { moon = true } = {}) {
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), stock('#2a4470')); sky.position.set(0, 5, -3.2); sky.receiveShadow = true; g.add(sky);
  if (moon) disc(g, 0.22, '#eee4c8', { x: 1.12, y: 2.78, z: -2.4 });
  const hillAt = (top, col, z) => { const P = []; for (let i = 0; i <= 60; i++) { const x = mix(-6, 6, i / 60); P.push(V(x, top(x))); } sheet(g, [...P, V(6, -5), V(-6, -5)], col, { z, cut: 0.004, ...straight }); };
  hillAt((x) => 1.62 + 0.38 * Math.sin(x * 0.9 + 1), '#22365c', -2.3); hillAt((x) => 0.95 + 0.26 * Math.sin(x * 1.4 + 3), '#1b2a4a', -1.5); hillAt((x) => 0.55 + 0.12 * Math.sin(x * 2.1), '#15213c', -0.75);
  const S = [...Array(26)].map((_, i) => disc(g, 0.012 + 0.012 * hs(i, 8), '#f4ecd0', { x: mix(-2.1, 2.1, hs(i, 21)), y: mix(2.6, 4.2, hs(i, 22)), z: -2.9, thick: 0.01, cut: 0 }));
  S.forEach((s) => (s.material = basic('#f4ecd0', 0.9)));
  return { stars: (t, a) => S.forEach((s, i) => s.scale.setScalar(a === undefined ? 1 : pop(t, a + i * 0.035, 0.25))) };
}
// the yard in front of the house: two layers of dark ground sheets
export function yard(g, { flat = false } = {}) {
  const band = (top, col, z) => { const P = []; for (let i = 0; i <= 50; i++) { const x = mix(-5, 5, i / 50); P.push(V(x, top(x))); } sheet(g, [...P, V(5, -4), V(-5, -4)], col, { z, cut: 0.004, ...straight }); };
  if (flat) { const f = sheet(g, ragged([V(-3, -1.6), V(3, -1.6), V(3, 0.06), V(-3, 0.06)], 0.02, 0.1, 4), '#34405e', { cut: 0, thick: 0.02, ...straight }); f.rotation.x = -Math.PI / 2; f.position.set(0, 0.03, 0.05); band((x) => -0.04 + 0.03 * Math.sin(x * 2.3), '#0e1528', 1.62); return; }
  band((x) => 0.14 + 0.035 * Math.sin(x * 2.6 + 1), '#26314f', 0.3); band((x) => -0.14 + 0.07 * Math.sin(x * 1.5), '#111a30', 0.75);
}

// a sheet lying flat: points are [x, z], y is its height
export function lay(g, pts, color, { y = 0, thick = 0.016, ...o } = {}) { const m = sheet(g, pts.map(([x, z]) => V(x, -z)), color, { thick, cut: 0.002, ...straight, ...o }); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; }
// a pop-up hinge: everything added to it stands at k = 1 and folds flat backwards at k = 0
export function popup(g, x, y, z) { const o = new THREE.Group(); o.position.set(x, y, z); g.add(o); return Object.assign(o, { up(k) { o.rotation.x = -(1 - k) * 1.53; o.visible = k > -0.5; } }); }
const half = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI, n = 20) => [...Array(n + 1)].map((_, i) => { const a = mix(a0, a1, i / n); return V(cx + rx * Math.cos(a), cy + ry * Math.sin(a)); });
// a footed bowl seen from the front, feet at y = 0
export function bowl(g, w, color, band, { z = 0 } = {}) { sheet(g, [V(-w * 0.28, 0), V(w * 0.28, 0), V(w * 0.2, 0.03), ...half(0, w * 0.34, w * 0.5, w * 0.3, -0.25, -Math.PI + 0.25).map(([a, b]) => V(a, b)), V(-w * 0.2, 0.03)], color, { z, ...straight, cut: 0.001 }); sheet(g, [V(-w * 0.52, w * 0.33), V(w * 0.52, w * 0.33), V(w * 0.52, w * 0.375), V(-w * 0.52, w * 0.375)], band, { z: z + 0.018, thick: 0.006, cut: 0.001, ...straight }); for (let i = -2; i <= 2; i++) disc(g, w * 0.028, band, { x: i * w * 0.15, y: w * 0.2, z: z + 0.022, thick: 0.004, cut: 0 }); }
// five dishes of a feast as pop-ups: 0 rice and meat, 1 fruit, 2 bread, 3 jug, 4 sweets; 5 is the dark dish
export function dish(g, kind, x, y, z, s = 1) {
  const o = popup(g, x, y, z); const q = new THREE.Group(); q.scale.setScalar(s); o.add(q);
  const G = '#e8a53a', L = '#f6d58a', B = '#a8622a', W = '#f4ead0';
  if (kind === 0) { sheet(q, half(0, 0.115, 0.145, 0.12), W, { z: -0.012, ...straight }); for (let i = 0; i < 26; i++) disc(q, 0.007, '#d9bd84', { x: -0.11 + hs(i, 3) * 0.22, y: 0.13 + hs(i, 4) * 0.07, z: 0.004, thick: 0.003, cut: 0 }); for (const [a, b] of [[-0.05, 0.19], [0.04, 0.21], [0.085, 0.16]]) sheet(q, oval(a, b, 0.04, 0.03, 10), B, { z: 0.008, cut: 0.005, ...straight }); bowl(q, 0.32, G, L, { z: 0.01 }); }
  if (kind === 1) { for (const [a, b, r, c] of [[-0.07, 0.14, 0.055, '#c4442c'], [0.065, 0.135, 0.05, '#e8a53a'], [0, 0.19, 0.056, '#d9682f'], [-0.01, 0.12, 0.05, '#9ab04a']]) { disc(q, r, c, { x: a, y: b, z: b * 0.06 - 0.01, cut: 0.001 }); sheet(q, [V(a - 0.006, b + r - 0.005), V(a + 0.028, b + r + 0.026), V(a + 0.004, b + r + 0.004)], '#4d8a73', { z: b * 0.06 + 0.006, thick: 0.004, ...straight }); } bowl(q, 0.26, '#d79f3f', W, { z: 0.016 }); }
  if (kind === 2) { for (let i = 0; i < 4; i++) { sheet(q, oval(0.008 * (i % 2 ? 1 : -1), 0.028 + i * 0.034, 0.13 - i * 0.008, 0.024, 18), i % 2 ? '#e0a552' : '#cf8f3e', { z: i * 0.004, ...straight }); for (let k = 0; k < 4; k++) disc(q, 0.008, '#a96c2c', { x: -0.07 + k * 0.045, y: 0.028 + i * 0.034, z: i * 0.004 + 0.024, thick: 0.002, cut: 0 }); } }
  if (kind === 3) { sheet(q, [V(-0.055, 0), V(0.055, 0), V(0.095, 0.08), V(0.07, 0.17), V(0.032, 0.21), V(0.032, 0.27), V(0.065, 0.31), V(-0.04, 0.31), V(-0.032, 0.21), V(-0.07, 0.17), V(-0.095, 0.08)], G, { ...straight }); sheet(q, [V(-0.035, 0.29), V(-0.1, 0.25), V(-0.125, 0.16), V(-0.08, 0.11), V(-0.08, 0.135), V(-0.103, 0.17), V(-0.084, 0.232), V(-0.035, 0.258)], G, { z: -0.006, ...straight }); for (const b of [0.09, 0.2]) sheet(q, [V(-0.08 + b * 0.22, b), V(0.08 - b * 0.22, b), V(0.08 - b * 0.22, b + 0.014), V(-0.08 + b * 0.22, b + 0.014)], L, { z: 0.016, thick: 0.004, ...straight }); }
  if (kind === 4) { for (let i = 0; i < 9; i++) { const r = i < 4 ? 0 : i < 7 ? 1 : 2, k = i - [0, 4, 7][r], n = 4 - r; disc(q, 0.03, i % 2 ? '#f0b54a' : '#c97a2a', { x: (k - (n - 1) / 2) * 0.056, y: 0.075 + r * 0.044, z: r * 0.004, cut: 0.001 }); } sheet(q, [V(-0.15, 0.03), V(0.15, 0.03), V(0.12, 0.055), V(-0.12, 0.055)], W, { z: 0.018, ...straight }); sheet(q, [V(-0.04, 0), V(0.04, 0), V(0.016, 0.032), V(-0.016, 0.032)], W, { z: 0.01, ...straight }); }
  if (kind === 5) { sheet(q, half(0, 0.12, 0.14, 0.11), '#3c2a48', { z: -0.012, ...straight }); for (const [a, b, r] of [[-0.06, 0.17, 0.045], [0.02, 0.2, 0.052], [0.075, 0.16, 0.038], [-0.01, 0.145, 0.045]]) sheet(q, oval(a, b, r, r * 0.8, 9), '#241a2c', { z: 0.002 + r * 0.1, cut: 0.007, ...straight }); bowl(q, 0.32, '#1d1622', '#6b4a78', { z: 0.012 }); }
  return o;
}
// a closed or open book with plain ruled pages; open(k) swings the cover
export function book(g, { w = 0.34, h = 0.25, cover = '#2c5a4a', gilt = '#d9b35a' } = {}) {
  const o = new THREE.Group(); g.add(o);
  const leaf = (k) => { const q = new THREE.Group(); o.add(q); sheet(q, [V(0, 0), V(k * w / 2, 0.012), V(k * w / 2, h), V(0, h - 0.012)], '#efe6cd', { ...straight, thick: 0.012 }); for (let i = 0; i < 7; i++) { const y = h * 0.82 - i * h * 0.105; sheet(q, [V(k * w * 0.05, y), V(k * w * (0.44 - (i % 3 === 2 ? 0.14 : 0)), y + 0.006), V(k * w * (0.44 - (i % 3 === 2 ? 0.14 : 0)), y + 0.012), V(k * w * 0.05, y + 0.006)], '#7a6a5c', { z: 0.013, thick: 0.002, cut: 0.0006, ...straight }); } return q; };
  const L = leaf(-1), R2 = leaf(1), C = new THREE.Group(); o.add(C);
  sheet(C, [V(0, -0.012), V(w / 2 + 0.012, 0), V(w / 2 + 0.012, h + 0.012), V(0, h)], cover, { z: 0.022, thick: 0.016, ...straight });
  sheet(C, [V(0.03, 0.025), V(w / 2 - 0.018, 0.032), V(w / 2 - 0.018, h - 0.022), V(0.03, h - 0.028)], gilt, { z: 0.039, thick: 0.003, holes: [[V(0.044, 0.04), V(w / 2 - 0.032, 0.046), V(w / 2 - 0.032, h - 0.036), V(0.044, h - 0.042)]], ...straight, cut: 0 });
  disc(C, 0.026, gilt, { x: w / 4 + 0.006, y: h / 2, z: 0.039, thick: 0.004, cut: 0 });
  return Object.assign(o, { open(k) { C.rotation.y = -k * 3.14; L.visible = k > 0.55; C.visible = k < 0.97; R2.position.z = 0; } });
}
// a low stand with a slanted top for a book
export function stand(g, { w = 0.34, wood = '#6e4630' } = {}) { const o = new THREE.Group(); g.add(o); for (const k of [-1, 1]) sheet(o, [V(k * w * 0.36 - 0.016, 0), V(k * w * 0.36 + 0.016, 0), V(k * w * 0.3 + 0.014, 0.1), V(k * w * 0.3 - 0.014, 0.1)], wood, { ...straight, thick: 0.04 }); sheet(o, [V(-w * 0.55, 0.095), V(w * 0.55, 0.095), V(w * 0.55, 0.13), V(-w * 0.55, 0.13)], wood, { z: 0.002, thick: 0.06, ...straight }); sheet(o, [V(-w * 0.4, 0.04), V(w * 0.4, 0.04), V(w * 0.4, 0.06), V(-w * 0.4, 0.06)], '#4e3020', { z: 0.01, ...straight }); return o; }
// a scent curl rising from a point; frame(t, k) with k 0..1 strength, droop lays it down
export function scent(g, x, y, z, { n = 3, color = '#f4ead4', h = 0.3, spread = 0.09, w = 0.02 } = {}) {
  const L = [...Array(n)].map((_, i) => { const q = new THREE.Group(); g.add(q); const p = new THREE.Group(); q.add(p); gust(p, h * (0.75 + 0.3 * hs(i, 5)), color, { w, seed: i * 2 + 1 }); p.scale.set(1, i % 2 ? -1 : 1, 1); q.rotation.z = Math.PI / 2; return q; });
  return (t, k, droop = 0) => L.forEach((q, i) => { const u = clamp(k * 1.5 - i * 0.22); q.visible = u > 0.02; q.position.set(x + (i - (n - 1) / 2) * spread + 0.012 * Math.sin(t * 3 + i * 2), y + 0.02 * Math.sin(t * 2 + i) * (1 - droop) - 0.02 * droop * i, z + 0.01 * i); q.rotation.z = Math.PI / 2 * (1 - droop) + 0.1 * Math.sin(t * 2.4 + i * 1.7) * (1 - droop) - (i - 1) * 0.14; q.scale.setScalar(Math.max(0.01, u)); });
}
// a thorn bush of three crossed cut sheets
export function thorn(g, x, y, z, s = 1, seed = 1, color = '#4a2c1e') {
  const o = new THREE.Group(); o.position.set(x, y, z); o.scale.setScalar(s); g.add(o);
  for (let k = 0; k < 3; k++) { const P = [V(-0.018, -0.01)], n = 6; for (let i = 0; i < n; i++) { const a = Math.PI * (1 - (i + 0.15) / n) + 0.12 * (hs(i, seed + k) - 0.5), am = a - (Math.PI / n) * 0.5, len = 0.09 + 0.08 * hs(i, seed + k + 9); P.push(V(0.025 * Math.cos(a + 0.22), 0.028 * Math.sin(a + 0.22)), V(len * 0.55 * Math.cos(a + 0.1), len * 0.55 * Math.sin(a + 0.1)), V(len * 0.52 * Math.cos(a + 0.42), len * 0.52 * Math.sin(a + 0.42) + 0.012), V(len * 0.68 * Math.cos(a + 0.07), len * 0.68 * Math.sin(a + 0.07)), V(len * Math.cos(a), len * Math.sin(a) + 0.004), V(len * 0.5 * Math.cos(am), len * 0.5 * Math.sin(am))); } P.push(V(0.018, -0.01)); const q = new THREE.Group(); q.rotation.y = (k / 3) * Math.PI + hs(seed, k) * 0.5; o.add(q); sheet(q, P, k === 1 ? '#6a4028' : color, { thick: 0.006, cut: 0.001, ...straight }); }
  return o;
}
// a bare foot seen from above, heel at +z, toes towards -z; k = 1 right foot (big toe on the inner side)
export function foot(g, k, skin = '#b07a54', nail = '#d9a684') {
  const o = new THREE.Group(); g.add(o);
  lay(o, [[-0.036, 0.11], [-0.018, 0.128], [0.018, 0.128], [0.036, 0.11], [0.038, 0.07], [0.031, 0.025], [0.048, -0.04], [0.05, -0.072], [-0.05, -0.072], [-0.048, -0.035], [-0.04, 0.02], [-0.042, 0.075]].map(([a, b]) => [a * k, b]), skin, { y: 0, thick: 0.035, smooth: true });
  [[-0.032, -0.104, 0.019, 0.034], [-0.004, -0.098, 0.0115, 0.025], [0.017, -0.092, 0.0105, 0.022], [0.034, -0.085, 0.0098, 0.019], [0.048, -0.075, 0.009, 0.016]].forEach(([x, z, rx, rz], i) => { lay(o, oval(x * k, z, rx, rz, 14), skin, { y: 0.001 * (i + 1), thick: 0.03 - 0.002 * i }); lay(o, oval(x * k, z - rz * 0.5, rx * 0.55, rz * 0.3, 10), nail, { y: 0.032 - 0.001 * i, thick: 0.003 }); });
  return o;
}
// the print a bare foot leaves, toes towards -z
export function print(g, k, x, y, z, a = 0, color = '#8d5a34') { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = a; g.add(o); lay(o, [[-0.022, 0.08], [0.022, 0.08], [0.028, 0.035], [0.018, 0.005], [0.034, -0.035], [0.03, -0.055], [-0.032, -0.055], [-0.028, -0.01], [-0.028, 0.045]].map(([p, q]) => [p * k, q]), color, { thick: 0.005, smooth: true }); [[-0.023, -0.075, 0.012], [-0.004, -0.072, 0.0075], [0.011, -0.068, 0.007], [0.024, -0.063, 0.0065], [0.033, -0.055, 0.006]].forEach(([px, pz, r]) => lay(o, oval(px * k, pz, r, r * 1.3, 10), color, { thick: 0.005 })); return o; }

// a cut fruit half: rind, white pith, then the flesh; `seeds` adds dark pips, `pit` a stone
function face(q, pts, { rind, pith = '#f6efd6', flesh, rays, seeds, pit }) {
  const at = (k) => pts.map(([a, b]) => V(a * k, b * k)); sheet(q, pts, rind, { ...straight, thick: 0.016, cut: 0.001 }); sheet(q, at(0.84), pith, { z: 0.017, thick: 0.004, cut: 0.001, ...straight }); sheet(q, at(0.68), flesh, { z: 0.022, thick: 0.004, cut: 0.001, ...straight });
  const ry = Math.max(...pts.map((p) => p[1])), rx = Math.max(...pts.map((p) => p[0]));
  if (rays) for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2; sheet(q, [V(-0.002, 0), V(0.002, 0), V(0.62 * rx * Math.cos(a), 0.62 * ry * Math.sin(a))], rays, { z: 0.027, thick: 0.002, cut: 0, ...straight }); }
  if (seeds) for (let i = 0; i < 9; i++) { const a = i * 0.698, r = i % 2 ? 0.44 : 0.3; sheet(q, oval(rx * r * Math.cos(a), ry * r * Math.sin(a), 0.006, 0.01, 8), seeds, { z: 0.028, thick: 0.004, cut: 0, ...straight }); }
  if (pit) sheet(q, oval(0, 0, rx * 0.16, ry * 0.48, 12), pit, { z: 0.027, thick: 0.01, cut: 0.001, ...straight });
}
// a whole fruit that splits into two cut faces: split(k)
function splitting(g, whole, cut, gap) { const o = new THREE.Group(); g.add(o); const W = new THREE.Group(); o.add(W); whole(W); const H = [-1, 1].map((k) => { const q = new THREE.Group(); o.add(q); cut(q); return q; }); return Object.assign(o, { split: (u) => { W.visible = u <= 0.01; H.forEach((q, i) => { const s = i ? 1 : -1; q.visible = u > 0.01; q.position.set(s * gap * u, 0, 0.004 * i); q.rotation.set(0, s * 0.25 * u, -s * 0.28 * u); }); } }); }
export function citron(g) { const out = (i, n) => 1 + 0.05 * Math.sin(i * 2.6) + 0.025 * Math.sin(i * 5.1), P = [...Array(36)].map((_, i) => { const a = (i / 36) * 6.2832, b = out(i); return V(0.095 * b * Math.cos(a), 0.12 * b * Math.sin(a) * (Math.sin(a) > 0.93 ? 1.12 : 1)); });
  return splitting(g, (q) => { sheet(q, P, '#eab92a', { ...straight, thick: 0.03, cut: 0.001 }); sheet(q, oval(-0.028, 0.035, 0.026, 0.045, 14), '#f7d553', { z: 0.031, thick: 0.004, ...straight }); for (let i = 0; i < 24; i++) disc(q, 0.0035, '#c9941c', { x: (hs(i, 51) - 0.5) * 0.13, y: (hs(i, 52) - 0.5) * 0.17, z: 0.037, thick: 0.002, cut: 0 }); sheet(q, [V(-0.006, 0.12), V(0.006, 0.12), V(0.012, 0.155), V(0.002, 0.155)], '#6a4a28', { z: 0.01, ...straight }); sheet(q, [V(0.008, 0.15), V(0.05, 0.19), V(0.11, 0.18), V(0.07, 0.14)], '#3f7a4a', { z: 0.018, ...straight }); },
    (q) => face(q, P.map(([a, b]) => V(a * 0.92, b * 0.92)), { rind: '#eab92a', flesh: '#f2a62c', rays: '#f9d98a' }), 0.095); }
export function date(g) { const P = oval(0, 0, 0.052, 0.098, 26);
  return splitting(g, (q) => { sheet(q, P, '#7a3c1c', { ...straight, thick: 0.03, cut: 0.002 }); sheet(q, oval(-0.017, 0.022, 0.012, 0.045, 12), '#a95e2a', { z: 0.031, thick: 0.004, ...straight }); for (const [x, y] of [[0.014, 0.02], [0.022, -0.03], [-0.004, -0.045], [0.006, 0.055]]) sheet(q, [V(x - 0.002, y - 0.02), V(x + 0.002, y - 0.018), V(x + 0.005, y + 0.022), V(x + 0.001, y + 0.02)], '#54260f', { z: 0.035, thick: 0.002, cut: 0, ...straight }); disc(q, 0.012, '#c9963c', { y: 0.096, z: 0.014 }); },
    (q) => face(q, P, { rind: '#7a3c1c', pith: '#b86a28', flesh: '#e29a32', pit: '#c9ae80' }), 0.06); }
export function colocynth(g) { const P = oval(0, 0, 0.098, 0.095, 32);
  return splitting(g, (q) => { sheet(q, P, '#a9ad4c', { ...straight, thick: 0.03, cut: 0.001 }); for (const k of [-0.62, -0.2, 0.22, 0.64]) { const L = [...Array(13)].map((_, i) => { const u = -1 + (i / 12) * 2, c = Math.sqrt(1 - u * u * 0.96); return [0.098 * k * c, 0.092 * u]; }); sheet(q, [...L.map(([x, y]) => V(x - 0.006, y)), ...L.map(([x, y]) => V(x + 0.006, y)).reverse()], '#d6d386', { z: 0.031 + 0.001 * k, thick: 0.002, cut: 0.001, ...straight }); } sheet(q, [V(-0.006, 0.09), V(0.006, 0.09), V(0.026, 0.13), V(0.012, 0.132)], '#6a5a28', { z: 0.012, ...straight }); },
    (q) => face(q, P, { rind: '#a9ad4c', pith: '#e9e6c2', flesh: '#b7a8b4', seeds: '#3a2440' }), 0.095); }
// a leaf torn across: a green edge, and inside it the dark bitter colour
export function tornLeaf(g) { const q = new THREE.Group(); g.add(q); const P = [V(0, -0.11), V(0.062, -0.05), V(0.068, 0.02), V(0.04, 0.08), V(0, 0.125), V(-0.04, 0.08), V(-0.068, 0.02), V(-0.062, -0.05)]; const H = [-1, 1].map((k) => { const h = new THREE.Group(); q.add(h); const half = P.filter(([a]) => a * k >= 0), zig = [...Array(9)].map((_, i) => V((i % 2 ? 0.014 : -0.002) * k, mix(0.12, -0.105, i / 8))); sheet(h, k > 0 ? [...half, ...zig.slice().reverse()] : [...half, ...zig], '#4d8a4a', { ...straight, cut: 0.001 }); sheet(h, zig.flatMap(([a, b]) => [V(a, b)]).concat(zig.map(([a, b]) => V(a + k * 0.036, b * 0.96)).reverse()), '#5a3a6a', { z: 0.017, thick: 0.004, cut: 0.001, ...straight }); return h; }); const core = new THREE.Group(); q.add(core); core.position.z = -0.008; sheet(core, oval(0, 0.005, 0.066, 0.112, 20), '#3a2450', { thick: 0.006, cut: 0.004, ...straight }); sheet(core, [V(-0.004, -0.09), V(0.004, -0.09), V(0.002, 0.1), V(-0.002, 0.1)], '#8a5aa0', { z: 0.007, thick: 0.002, cut: 0, ...straight });
  return Object.assign(q, { split: (u) => { core.visible = u > 0.05; H.forEach((h, i) => { const s = i ? 1 : -1; h.position.x = s * 0.07 * u; h.rotation.z = -s * 0.36 * u; }); } }); }
