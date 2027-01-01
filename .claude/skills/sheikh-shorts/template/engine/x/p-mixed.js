/* props of the ink and sand styles, and a few for day. The word before the colon in each comment names the style */
import * as R from '../real.js';
import { THREE, mix, ramp, clamp, rng } from '../base.js';
import { chalk, gold } from './ink.js';
import { sky, land } from './sand.js';

export const hs = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const box = (g, w, h, d, m, x = 0, y = 0, z = 0, ry = 0, rz = 0) => { const o = R.add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z); o.rotation.set(0, ry, rz); return o; };
const group = (g, x = 0, y = 0, z = 0, ry = 0) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };

// ink: the pen draws an object from bottom to top. frame(k) 0..1; dir is the world axis the drawing runs along
export function drawnBy(o, { lo = 0, hi = 3, dir = [0, 1, 0], rough = 0.12 } = {}) {
  const U = { uR: { value: 0 } }, D = V(...dir).normalize(), made = new Map(), meshes = [];
  o.traverse((m) => { if (!m.isMesh) return; meshes.push(m); const one = (src) => { if (made.has(src)) return made.get(src); const c = src.clone(); c.onBeforeCompile = (s) => { s.uniforms.uR = U.uR; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDr;').replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvDr=(modelMatrix*q).xyz;}'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vDr;uniform float uR;`).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n{float q=dot(vDr,vec3(${D.x.toFixed(3)},${D.y.toFixed(3)},${D.z.toFixed(3)}))+${rough.toFixed(3)}*(sin(vDr.x*11.+vDr.z*7.)*.6+sin(vDr.x*29.-vDr.z*23.+vDr.y*17.)*.4);if(q>uR)discard;}`); }; c.customProgramCacheKey = () => 'drawn' + D.toArray().join(); made.set(src, c); return c; }; m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material); });
  return (k) => { U.uR.value = mix(lo - rough - 0.01, hi + rough, clamp(k)); o.visible = k > 0.001; for (const m of meshes) m.castShadow = k > 0.92; };
}

// ink: brick wall with a dark joint behind every brick, so the pen finds each one
export function bricks(g, w, h, { x = 0, y = 0, z = 0, ry = 0, bw = 0.34, bh = 0.15, d = 0.2, tone = '#e2e2de', joint = '#6a6a66', holes = [], seed = 1 } = {}) {
  const o = group(g, x, y, z, ry), m = chalk(tone), back = chalk(joint), r = rng(seed * 71 + 3), open = (cx, cy) => holes.some((q) => Math.abs(cx - q.x) < q.w / 2 && cy > q.y && cy < q.y + q.h);
  for (let j = 0, cy = bh / 2; cy < h; j++, cy += bh) for (let cx = -w / 2 + (j % 2 ? bw / 2 : 0); cx < w / 2 + bw / 2; cx += bw) {
    const a = Math.max(-w / 2, cx - bw / 2), b = Math.min(w / 2, cx + bw / 2); if (b - a < 0.06 || open((a + b) / 2, cy)) continue;
    box(o, b - a - 0.018, bh - 0.018, d + r() * 0.03, m, (a + b) / 2, cy, (r() - 0.5) * 0.02);
    box(o, b - a, bh, d * 0.6, back, (a + b) / 2, cy, -0.015);
  }
  return o;
}

// ink: a doorway with a pointed head, a panelled leaf left ajar and a hanging lantern beside it
export async function inkDoor(g, { x = 0, z = 0, ry = 0, w = 1.5, h = 2.5, lamp = 1, seed = 1, y = 0 } = {}) {
  const o = group(g, x, y, z, ry), dw = 0.78, dh = 1.75, frame = chalk('#c9c9c4'), dark = chalk('#3c3c3a'), wood = chalk('#b4b4ae');
  bricks(o, w, h, { d: 0.22, holes: [{ x: 0, y: -1, w: dw + 0.06, h: dh + 1.35 }], seed });
  for (const s of [-1, 1]) box(o, 0.09, dh, 0.28, frame, s * (dw / 2 + 0.03), dh / 2, 0);
  for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI, px = Math.cos(a) * (dw / 2 + 0.03), py = dh + Math.sin(a) * (dw / 2 + 0.03) * (1 + 0.25 * Math.sin(a) ** 6); box(o, 0.1, 0.13, 0.3, frame, px, py, 0, 0, a); }
  const tym = new THREE.Shape(); tym.moveTo(-dw / 2, 0); tym.absarc(0, 0, dw / 2, Math.PI, 0, true); R.add(o, new THREE.ShapeGeometry(tym), dark, 0, dh, -0.07);
  box(o, dw, dh, 0.02, dark, 0, dh / 2, -0.1);
  const leaf = group(o, -dw / 2 + 0.02, 0, 0.02, -0.95);
  for (let i = 0; i < 4; i++) box(leaf, dw / 4 - 0.012, dh - 0.04, 0.05, wood, dw / 8 + (i * dw) / 4, dh / 2, 0);
  for (const py of [0.28, 0.95, 1.5]) box(leaf, dw - 0.03, 0.055, 0.075, frame, dw / 2, py, 0);
  box(o, w + 0.2, 0.08, 0.5, frame, 0, h + 0.04, 0); box(o, dw + 0.4, 0.08, 0.5, frame, 0, 0.02, 0.18);
  if (lamp) { const lx = (w / 2 - 0.2) * lamp; box(o, 0.03, 0.03, 0.34, dark, lx, 1.98, 0.28); box(o, 0.012, 0.2, 0.012, dark, lx, 1.88, 0.42); const l = group(o, lx, 1.5, 0.42); await R.put(l, 'wooden_lantern_01', { size: 0.34, y: 0 }); l.traverse((m) => { if (m.isMesh) m.material = chalk('#8f8f8a'); }); }
  return o;
}

// ink: a flat-roofed mud house with roof beams, a plank door and barred windows
export function inkHouse(g, { x = 0, z = 0, y = 0, ry = 0, w = 2.6, h = 2.4, d = 2, seed = 1, door = 0.5, tone = '#e0e0dc' } = {}) {
  const o = group(g, x, y, z, ry), r = rng(seed * 13 + 1), dark = chalk('#454542'), wood = chalk('#b0b0aa'), trim = chalk('#d2d2ce');
  const dx = door * (w / 2 - 0.55), wx = -dx * 1.1 || w * 0.25, holes = [{ x: dx, y: -1, w: 0.74, h: 2.55 }, { x: wx, y: h * 0.48, w: 0.52, h: 0.52 }];
  bricks(o, w, h, { z: d / 2, holes, seed }); for (const s of [-1, 1]) bricks(o, d, h, { x: (s * w) / 2, ry: Math.PI / 2, seed: seed + s + 2, holes: [] }); bricks(o, w, h, { z: -d / 2, seed: seed + 5 });
  box(o, w + 0.12, 0.09, d + 0.12, trim, 0, h + 0.04, 0);
  for (let i = 0; i < 6; i++) box(o, 0.09, 0.09, 0.3, wood, -w / 2 + 0.22 + (i * (w - 0.44)) / 5, h - 0.14, d / 2 + 0.2);
  box(o, w + 0.02, 0.17, 0.1, trim, 0, h + 0.17, d / 2 - 0.06); for (const s of [-1, 1]) box(o, 0.2, 0.14, 0.14, trim, s * (w / 2 - 0.08), h + 0.3, d / 2 - 0.06);
  box(o, 0.74, 1.62, 0.03, dark, dx, 0.81, d / 2 - 0.1); for (let i = 0; i < 4; i++) box(o, 0.155, 1.56, 0.04, wood, dx - 0.255 + i * 0.17, 0.79, d / 2 - 0.02);
  box(o, 0.92, 0.12, 0.28, wood, dx, 1.65, d / 2 + 0.02);
  box(o, 0.52, 0.52, 0.03, dark, wx, h * 0.48 + 0.26, d / 2 - 0.1); for (let i = -1; i <= 1; i++) box(o, 0.025, 0.52, 0.03, wood, wx + i * 0.13, h * 0.48 + 0.26, d / 2 + 0.02); box(o, 0.62, 0.07, 0.26, wood, wx, h * 0.48 - 0.03, d / 2 + 0.03);
  return o;
}

// ink: an open book with ruled lines that follow the curve of the pages; turn(k) flips a leaf, mark(k) gilds one line
export function lineBook(g, { x = 0, y = 0, z = 0, ry = 0, w = 0.15, d = 0.21, seed = 1, goldLine = 6, goldPage = -1 } = {}) {
  const o = group(g, x, y, z, ry), page = chalk('#e6e6e2'), dark = chalk('#222220'), r = rng(seed * 31 + 7);
  const hAt = (u) => 0.012 + 0.024 * Math.sin(Math.min(1, u * 1.3) * Math.PI) ** 0.7 * (1 - u * 0.4) + 0.004 * (1 - u);
  const strip = (sd, u0, u1, v, wid, m, lift = 0.0009) => { const n = 8, P = [], I = []; for (let i = 0; i <= n; i++) { const u = mix(u0, u1, i / n); P.push(sd * u * w, hAt(u) + lift, v - wid / 2, sd * u * w, hAt(u) + lift, v + wid / 2); } for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); e.setIndex(I); e.computeVertexNormals(); const s = R.add(o, e, m, 0, 0, 0); s.castShadow = false; return s; };
  const gilt = [];
  for (const sd of [-1, 1]) {
    strip(sd, 0.005, 1, 0, d, page, 0);
    for (let k = 1; k <= 7; k++) strip(sd, 0.02, 1, 0, d, chalk(k % 2 ? '#8f8f8a' : '#dededa'), -0.0019 * k);
    for (let j = 0; j < 11; j++) { const v = -d / 2 + 0.024 + (j * (d - 0.044)) / 10; let u = 0.12; while (u < 0.9) { const l = 0.07 + 0.17 * r(); strip(sd, u, Math.min(0.9, u + l), v + 0.0012 * (r() - 0.5), 0.0042, dark); u += l + 0.035; } if (sd === goldPage && j === goldLine) gilt.push(strip(sd, 0.11, 0.91, v, 0.0125, gold(), 0.0013)); }
    box(o, w * 1.06, 0.01, d * 1.07, chalk('#6a6a66'), (sd * w * 1.04) / 2, -0.009, 0);
  }
  const e = new THREE.PlaneGeometry(1, 1, 30, 4), leaf = R.add(o, e, chalk('#f0f0ec'), 0, 0, 0); leaf.visible = false;
  o.turn = (k) => { leaf.visible = k > 0.001 && k < 0.999; if (!leaf.visible) return; const p = e.attributes.position; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 30; j++) { const u = j / 30, a = k * Math.PI + Math.sin(k * Math.PI) * (u - 0.5) * 1.1 * ((i / 4) * 0.5 + 0.75); p.setXYZ(i * 31 + j, Math.cos(a) * u * w, 0.03 + Math.sin(a) * u * w * 0.92, (i / 4 - 0.5) * d); } p.needsUpdate = true; e.computeVertexNormals(); };
  o.mark = (k) => gilt.forEach((s) => { s.visible = k > 0.001; s.geometry.setDrawRange(0, Math.ceil(clamp(k) * 8) * 6); });
  o.mark(0);
  return o;
}

// ink: a closed book seen spine on, with raised bands
export function inkBook(g, { x = 0, y = 0, z = 0, w = 0.06, h = 0.24, d = 0.18, ry = 0, rz = 0, tone = '#9a9a94', band = null } = {}) {
  const o = group(g, x, y, z, ry); o.rotation.z = rz;
  box(o, w, h, d, chalk(tone), 0, h / 2, 0); box(o, w * 0.76, h * 0.9, d * 0.96, chalk('#eeeeea'), 0, h / 2, -0.012);
  const b = [0.16, 0.8].map((k) => box(o, w * 1.06, h * 0.045, d * 1.04, band ?? chalk('#42423f'), 0, h * k, 0.002));
  return Object.assign(o, { bands: b });
}

// ink: a reed pen cut to a slant, lying along +x from its nib
export function reedPen(g, len = 0.2, r = 0.005) {
  const o = group(g), body = R.add(o, new THREE.CylinderGeometry(r, r * 0.9, len, 10).rotateZ(-Math.PI / 2).translate(len / 2 + 0.014, 0, 0), chalk('#a6a6a0'), 0, 0, 0);
  R.add(o, new THREE.ConeGeometry(r * 0.9, 0.018, 10).rotateZ(Math.PI / 2).translate(0.005, 0, 0), chalk('#2c2c2a'), 0, 0, 0);
  for (const k of [0.4, 0.72]) R.add(o, new THREE.CylinderGeometry(r * 1.25, r * 1.25, 0.006, 10).rotateZ(Math.PI / 2), chalk('#55554f'), len * k, 0, 0);
  return Object.assign(o, { body });
}

// ink: rain as short dark pen strokes; frame(t, power) shows more strokes as power grows
export function inkRain(g, n = 420, box3 = [9, 6, 10], at = [0, 3, -4], { len = 0.17, thick = 0.006, slant = 0.14, speed = 4.2, seed = 3 } = {}) {
  const o = new THREE.InstancedMesh(new THREE.BoxGeometry(thick, len, thick * 0.4), new THREE.MeshBasicMaterial({ color: '#15120e' }), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -slant), S = V(1, 1, 1), P = V(); o.frustumCulled = false; g.add(o);
  return (t, p = 1) => { o.count = Math.max(0, Math.round(n * clamp(p))); o.visible = o.count > 0; for (let i = 0; i < o.count; i++) { const f = (hs(i, seed) + (t * speed * (0.85 + 0.3 * hs(i, 4))) / box3[1]) % 1, k = 0.6 + 0.8 * hs(i, 5); P.set(at[0] + (hs(i, 2) - 0.5) * box3[0] - slant * f * box3[1], at[1] + (0.5 - f) * box3[1], at[2] + (hs(i, 3) - 0.5) * box3[2]); S.set(1, k, 1); o.setMatrixAt(i, M.compose(P, Q, S)); } o.instanceMatrix.needsUpdate = true; };
}

// ink: a cloud of lumped shapes with a flat belly; the pen hatches the underside
export function inkCloud(g, { x = 0, y = 5, z = -20, s = 1, seed = 1, tone = '#c4c4be' } = {}) {
  const o = group(g, x, y, z), r = rng(seed * 47 + 9);
  for (let i = 0; i < 16; i++) { const u = i / 15 - 0.5, rr = (0.55 + 0.75 * r()) * (1 - u * u * 2.2) * s, b = R.add(o, new THREE.SphereGeometry(rr, 28, 18), chalk(tone), u * 5.4 * s + (r() - 0.5) * 0.4 * s, rr * 0.4 + (r() - 0.5) * 0.25 * s, (r() - 0.5) * 0.8 * s); b.scale.y = 0.72; b.castShadow = false; }
  return o;
}

// ink: stalks and pebbles so that open ground never looks empty
export function inkTufts(g, n, xr, zr, { h = () => 0, seed = 5, size = 0.16, keep = () => true, tone = '#6e6e68' } = {}) {
  const blade = new THREE.ConeGeometry(0.008, 1, 5).translate(0, 0.5, 0), o = new THREE.InstancedMesh(blade, chalk(tone), n * 5), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V(), r = rng(seed * 19 + 2); let k = 0;
  for (let i = 0; i < n; i++) { const x = mix(xr[0], xr[1], r()), z = mix(zr[0], zr[1], r()); if (!keep(x, z)) continue; for (let j = 0; j < 5; j++) { Q.setFromEuler(E.set((r() - 0.5) * 0.9, r() * 6, (r() - 0.5) * 0.9)); o.setMatrixAt(k++, M.compose(P.set(x + (r() - 0.5) * 0.06, h(x, z), z + (r() - 0.5) * 0.06), Q, S.set(1, size * (0.5 + r()), 1))); } }
  o.count = k; o.receiveShadow = true; g.add(o);
  for (let i = 0; i < n / 2; i++) { const x = mix(xr[0], xr[1], r()), z = mix(zr[0], zr[1], r()); if (!keep(x, z)) continue; const p = R.add(g, new THREE.DodecahedronGeometry(0.02 + 0.04 * r(), 0), chalk('#cfcfca'), x, h(x, z) + 0.012, z); p.rotation.set(r() * 3, r() * 3, 0); p.scale.y = 0.6; }
  return o;
}

// ink: the ground cut open so that what happens under it can be seen. front face at z, top at y = 0
export function cutEarth(g, { w = 5, depth = 2.4, z = 0, seed = 4 } = {}) {
  const r = rng(seed * 23 + 5), o = group(g, 0, 0, z);
  const band = (y0, y1, tone, n = 90) => { const s = new THREE.Shape(); const edge = (x, y, k) => y + 0.035 * Math.sin(x * 2.3 + k) + 0.018 * Math.sin(x * 7 + k * 3); s.moveTo(-w / 2, edge(-w / 2, y1, y1)); for (let i = 0; i <= n; i++) { const x = -w / 2 + (i * w) / n; s.lineTo(x, edge(x, y0, y0)); } for (let i = n; i >= 0; i--) { const x = -w / 2 + (i * w) / n; s.lineTo(x, edge(x, y1, y1)); } const e = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }); const m = R.add(o, e, chalk(tone), 0, 0, -0.06); m.castShadow = false; return m; };
  band(-0.16, 0, '#2c2c29'); band(-1.15, -0.175, '#5c5c56'); band(-depth, -1.165, '#45453f'); band(-depth - 2, -depth - 0.015, '#33332f');
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * w * 0.9, y = -0.25 - r() * (depth - 0.1); if (Math.abs(x) < 0.22 && y > -0.85) continue; const p = R.add(o, new THREE.DodecahedronGeometry(0.014 + 0.05 * r() * r(), 1), chalk('#b4b4ae'), x, y, 0.004); p.scale.set(1.25, 0.7, 0.35); p.rotation.z = r() * 3; p.castShadow = false; }
  return o;
}

// ink: roots that push down into the cut earth; frame(k) 0..1
export function inkRoots(g, { x = 0, y = 0, z = 0, len = 1.2, seed = 7, spread = 1, thick = 0.026, tone = '#f4f4f0' } = {}) {
  const r = rng(seed * 97 + 1), o = group(g, x, y, z), parts = [];
  const limb = (p0, dx, L, rad, at, dur) => { const pts = [p0.clone()]; let p = p0.clone(); for (let i = 1; i <= 7; i++) { p = p.clone().add(V((dx / 7) * (1.3 - i / 14) + (r() - 0.5) * L * 0.09, -L / 7, 0)); pts.push(p); } const c = new THREE.CatmullRomCurve3(pts), e = new THREE.TubeGeometry(c, 60, rad, 8), pos = e.attributes.position, q = V(); for (let i = 0; i <= 60; i++) { c.getPointAt(i / 60, q); const k = 1 - 0.86 * (i / 60); for (let j = 0; j <= 8; j++) { const id = i * 9 + j; pos.setXYZ(id, q.x + (pos.getX(id) - q.x) * k, q.y + (pos.getY(id) - q.y) * k, q.z + (pos.getZ(id) - q.z) * k); } } const m = R.add(o, e, chalk(tone), 0, 0, 0); m.castShadow = false; parts.push({ m, at, dur }); return c; };
  const main = limb(V(0, 0, 0), 0.06, len, thick, 0, 0.75);
  for (let i = 0; i < 6; i++) { const u = 0.1 + i * 0.12, s = i % 2 ? 1 : -1, p = main.getPointAt(u), c = limb(p, s * spread * (0.25 + 0.3 * r()), len * (0.28 + 0.24 * r()), thick * 0.52, 0.12 + u * 0.55, 0.35); limb(c.getPointAt(0.5), s * spread * 0.18, len * 0.14, thick * 0.24, 0.4 + u * 0.5, 0.2); }
  return (k) => parts.forEach(({ m, at, dur }) => { const a = clamp((k - at) / dur); m.visible = a > 0.001; m.geometry.setDrawRange(0, Math.ceil(a * 60) * 8 * 6); });
}

// day: a patch of cloud shade that slides over a ground mesh. frame(x, z, strength)
export function cloudShade(mesh, { r = 9, dim = 0.45 } = {}) {
  const U = { uC: { value: new THREE.Vector3(0, -99, 1) } }, m = mesh.material, old = m.onBeforeCompile;
  m.onBeforeCompile = (s, x) => { old?.call(m, s, x); s.uniforms.uC = U.uC; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCl;').replace('#include <project_vertex>', '#include <project_vertex>\nvCl=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCl;uniform vec3 uC;').replace('#include <color_fragment>', `#include <color_fragment>\n{vec2 q=vCl.xz-uC.xy;q+=2.2*vec2(sin(vCl.z*.31+sin(vCl.x*.17)),sin(vCl.x*.27));float d=length(q*vec2(.8,1.))/${r.toFixed(2)};diffuseColor.rgb*=1.-${dim.toFixed(2)}*uC.z*(1.-smoothstep(.55,1.15,d));}`); };
  m.customProgramCacheKey = () => 'cloudShade' + r + dim; m.needsUpdate = true;
  return (x, z, k = 1) => U.uC.value.set(x, z, k);
}

// day: rain coins. Dark round marks appear one by one, then the whole ground soaks. frame(k drops 0..1, soak 0..1)
export function rainCoins(mesh, { cell = 0.14 } = {}) {
  const U = { uK: { value: 0 }, uS: { value: 0 } }, m = mesh.material, old = m.onBeforeCompile;
  m.onBeforeCompile = (s, x) => { old?.call(m, s, x); s.uniforms.uK = U.uK; s.uniforms.uS = U.uS; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRc;').replace('#include <project_vertex>', '#include <project_vertex>\nvRc=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRc;uniform float uK,uS;float rh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float coins(vec2 p,float s){vec2 i=floor(p),f=fract(p);float o=0.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 c=i+vec2(a,b),q=vec2(a,b)+vec2(rh(c+s),rh(c+s+7.))-f;float at=rh(c+s+3.),g=smoothstep(at,at+.04,uK);float an=atan(q.y,q.x);float rad=(.16+.26*rh(c+s+11.))*(.75+.25*g)*(1.+.12*sin(an*5.+rh(c)*9.)+.07*sin(an*11.));o=max(o,g*(1.-smoothstep(rad*.82,rad,length(q))));}return o;}`).replace('#include <color_fragment>', `#include <color_fragment>\nfloat wc=max(coins(vRc.xz/${cell.toFixed(3)},0.),coins(vRc.xz/${(cell * 1.7).toFixed(3)}+31.,5.));float wa=max(wc,uS);diffuseColor.rgb*=mix(vec3(1.),vec3(.4,.37,.36),wa);`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.28,wa*.9);'); };
  m.customProgramCacheKey = () => 'rainCoins' + cell; m.needsUpdate = true;
  return (k, soak = 0) => { U.uK.value = k; U.uS.value = soak; };
}

// day: an empty unglazed clay bowl that can fill to the brim. fill(k 0..1, t) raises the water and ripples it
export async function clayBowl(g, { r = 0.15, x = 0, y = 0, z = 0, color = '#b9714a' } = {}) {
  const o = group(g, x, y, z), m = await R.scan('clay_plaster', 5, { color, metalness: 0, side: THREE.DoubleSide });
  const h = r * 0.7, prof = [[0, 0.012], [0.45, 0.01], [0.5, 0], [0.62, 0], [0.64, 0.07], [0.83, 0.2], [0.97, 0.45], [1.04, 0.68], [1.05, 0.7], [1.0, 0.72], [0.94, 0.69], [0.87, 0.47], [0.72, 0.25], [0.5, 0.14], [0.25, 0.105], [0, 0.095]];
  R.lathe(o, prof.map(([a, b]) => [a * r, (b * h) / 0.7]), m, 0, 0, 0, 120);
  const wm = new THREE.MeshPhysicalMaterial({ color: '#5a6a66', roughness: 0.02, metalness: 0, transparent: true, opacity: 0.72, envMapIntensity: 1.7, clearcoat: 1, depthWrite: false }), e = new THREE.RingGeometry(0.0001, 1, 90, 30).rotateX(-Math.PI / 2), base = e.attributes.position.array.slice(), w = R.add(o, e, wm, 0, 0, 0); w.castShadow = false;
  o.fill = (k, t, drops = 1) => { w.visible = k > 0.002; const yy = (mix(0.105, 0.7, clamp(k)) * h) / 0.7, rr = r * mix(0.3, 0.985, Math.sqrt(clamp(k))), p = e.attributes.position; for (let i = 0; i < p.count; i++) { const X = base[i * 3], Z = base[i * 3 + 2], q = Math.hypot(X, Z); let a = 0; for (let j = 0; j < 4; j++) { const age = (t * 2.3 + j / 4) % 1, n = Math.floor(t * 2.3 + j / 4), d = Math.hypot(X - (hs(n, j + 2) - 0.5), Z - (hs(n, j + 9) - 0.5)); a += Math.exp(-(((d - age * 0.5) / 0.05) ** 2)) * (1 - age); } p.setXYZ(i, X * rr, yy + drops * a * r * 0.02 * (1 - q * q) + Math.max(0, k - 0.93) * r * 0.5 * (1 - q * q), Z * rr); } p.needsUpdate = true; e.computeVertexNormals(); };
  o.fill(0, 0);
  return Object.assign(o, { brim: (h * 0.72) / 0.7, water: w });
}

// day: young green blades that push up out of wet cracks. frame(k)
export function sprouts(g, n, area, at = [0, 0, 0], { h = () => 0, seed = 8, size = 0.09 } = {}) {
  const e = new THREE.PlaneGeometry(0.012, 1, 1, 5).translate(0, 0.5, 0), p = e.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y * y * 0.92)); p.setZ(i, y * y * 0.35); } e.computeVertexNormals();
  const o = new THREE.InstancedMesh(e, new THREE.MeshPhysicalMaterial({ color: '#86ad3c', roughness: 0.6, side: THREE.DoubleSide, emissive: '#24380a', emissiveIntensity: 0.5 }), n * 5), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V(), L = [], r = rng(seed * 61 + 4); o.frustumCulled = false; g.add(o);
  for (let i = 0; i < n; i++) { const x = at[0] + (r() - 0.5) * area[0], z = at[2] + (r() - 0.5) * area[1], born = r() * 0.6; for (let j = 0; j < 5; j++) L.push([x + (r() - 0.5) * 0.02, z + (r() - 0.5) * 0.02, born + r() * 0.08, size * (0.5 + r()), r() * 6.28, 0.15 + r() * 0.5]); }
  const f = (k) => { L.forEach(([x, z, born, s, a, lean], i) => { const v = clamp((k - born) / 0.35); Q.setFromEuler(E.set(lean, a, 0, 'YXZ')); o.setMatrixAt(i, M.compose(P.set(x, h(x, z) - 0.002, z), Q, S.set(v > 0 ? 1 : 0, s * v + 1e-5, s * v + 1e-5))); }); o.instanceMatrix.needsUpdate = true; };
  f(0);
  return f;
}

const BLACK = new THREE.MeshBasicMaterial({ color: '#050306', side: THREE.DoubleSide, toneMapped: false });

// sand: a poured heap seen from the side. set(height, bites [{a: 0..1 across, d: depth, s: width}], t) reshapes it
export function heap(g, { x = 0, y = 0, z = 0, w = 2 } = {}) {
  const n = 160, e = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * 2 * 3), I = []; for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  e.setAttribute('position', new THREE.BufferAttribute(P, 3)); e.setIndex(I); const m = new THREE.Mesh(e, BLACK); m.position.set(x, y, z); m.frustumCulled = false; g.add(m);
  const grains = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), BLACK, 700), M = new THREE.Matrix4(); grains.frustumCulled = false; grains.position.copy(m.position); g.add(grains);
  const set = (H, bites = [], wide = 1) => {
    const top = (u) => { const q = u * 2 - 1; let v = H * Math.max(0, 1 - Math.abs(q) ** 1.25) ** 1.08 * (1 + 0.035 * Math.sin(u * 37) + 0.02 * Math.sin(u * 91 + 2)); for (const b of bites) { const k = (u - b.a) / b.s; if (Math.abs(k) < 1.6) v = Math.max(0.02 * H, v - b.d * Math.exp(-k * k * k * k) * (1 + 0.16 * Math.sin(u * 140) + 0.1 * Math.sin(u * 61))); } return v; };
    for (let i = 0; i <= n; i++) { const u = i / n, X = (u - 0.5) * w * wide; P.set([X, -0.05, 0, X, top(u), 0], i * 6); }
    e.attributes.position.needsUpdate = true;
    for (let i = 0; i < 700; i++) { const u = hs(i, 1), s = 0.005 + 0.009 * hs(i, 3) ** 3; M.makeScale(s, s, s).setPosition((u - 0.5) * w * wide * (1 + 0.16 * hs(i, 7)), Math.max(s, top(u) + 0.03 * (hs(i, 2) - 0.35)), 0.005); grains.setMatrixAt(i, M); }
    grains.instanceMatrix.needsUpdate = true; return top;
  };
  set(0.4);
  return { set, w, at: (u) => x + (u - 0.5) * w };
}

// sand: loose grains that travel from a to b in an arc, for a bite torn away or a heap being fed. frame(t, t0, dur)
export function grainFlow(g, { from = [0, 1, 0], to = [2, 1, 0], n = 260, spread = 0.18, arc = 0.35, size = 0.016, seed = 2 } = {}) {
  const o = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), BLACK, n), M = new THREE.Matrix4(); o.frustumCulled = false; g.add(o);
  return (t, t0, dur = 0.9, keep = 0, A = from, B = to) => { for (let i = 0; i < n; i++) { const lag = hs(i, seed) * 0.45, k = (t - t0 - lag * dur) / (dur * 0.6), u = keep ? ((k % 1) + 1) % 1 : k, on = (keep ? t > t0 + lag * dur : k > 0 && k < 1), s = on ? size * (0.4 + hs(i, 3)) * (0.35 + 0.65 * Math.sin(Math.PI * clamp(u * 0.9 + 0.05))) : 0, j = spread * (0.35 + u); M.makeScale(s, s, s).setPosition(mix(A[0], B[0], u) + (hs(i, 4) - 0.5) * j, mix(A[1], B[1], u) + arc * 4 * u * (1 - u) * (0.4 + hs(i, 5)) + (hs(i, 6) - 0.5) * j, mix(A[2], B[2], u) + (hs(i, 7) - 0.5) * 0.1); o.setMatrixAt(i, M); } o.instanceMatrix.needsUpdate = true; };
}

// sand: a gust you can see, a band of streaks and grains sweeping along x. frame(t, x of its head, strength)
export function gust(g, { y = 1, z = 0.1, height = 1.1, len = 2.2, dir = 1, n = 260, seed = 5, floor = 0.01 } = {}) {
  const o = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), BLACK, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V(); o.frustumCulled = false; g.add(o);
  return (t, head, k = 1, wall = null) => { o.visible = k > 0.001; for (let i = 0; i < n; i++) { const lag = hs(i, seed) ** 1.4 * len, long = i < 46; let x = head - dir * lag, yy = y + (hs(i, seed + 1) - 0.5) * height * (0.5 + lag / len) + 0.07 * Math.sin(x * 4 + hs(i, 2) * 6 + t * 5); let sx = long ? 0.07 + 0.2 * hs(i, 3) : 0.006 + 0.014 * hs(i, 3) ** 2, sy = long ? 0.0045 + 0.004 * hs(i, 4) : sx; if (wall !== null && (x - wall) * dir > 0) { const over = (x - wall) * dir; x = wall - dir * (0.04 + over * 0.12 * hs(i, 8)); yy -= over * (0.5 + hs(i, 9)) + 0.1 * over * over; sx = sy = 0.012 * hs(i, 3); } yy = Math.max(floor, yy); Q.setFromEuler(E.set(0, 0, 0.16 * Math.cos(x * 4 + hs(i, 2) * 6 + t * 5))); M.compose(P.set(x, yy, z + (hs(i, 6) - 0.5) * 0.2), Q, S.set(sx * k, sy * k, sy * k)); o.setMatrixAt(i, M); } o.instanceMatrix.needsUpdate = true; };
}

// sand: a stone well with a crank beam and a hanging empty bucket, as plain solid shapes
export function sandWell(g, { x = 0, y = 0, z = 0, s = 1 } = {}) {
  const o = group(g, x, y, z); o.scale.setScalar(s);
  const m = BLACK, r = rng(5);
  box(o, 0.94, 0.5, 0.5, m, 0, 0.25, 0); for (let i = 0; i < 8; i++) { const b = box(o, 0.15, 0.1 + 0.03 * r(), 0.54, m, -0.5 + i * 0.143, 0.55 + 0.012 * r(), 0, 0, (r() - 0.5) * 0.14); b.castShadow = false; }
  for (const sd of [-1, 1]) { box(o, 0.085, 1.35, 0.09, m, sd * 0.4, 1.05, 0, 0, sd * 0.025); box(o, 0.05, 0.4, 0.05, m, sd * 0.25, 1.53, 0, 0, sd * 0.78); }
  box(o, 1.08, 0.08, 0.1, m, 0, 1.72, 0); R.add(o, new THREE.TorusGeometry(0.1, 0.022, 8, 40), m, 0, 1.58, 0);
  const rope = box(o, 0.012, 0.46, 0.012, m, 0.1, 1.33, 0), bucket = group(o, 0.1, 0.92, 0);
  R.add(bucket, new THREE.CylinderGeometry(0.12, 0.09, 0.19, 24), m, 0, 0, 0); R.add(bucket, new THREE.TorusGeometry(0.11, 0.01, 8, 30, Math.PI), m, 0, 0.09, 0);
  return (t) => { const a = 0.05 * Math.sin(t * 1.7); bucket.position.x = 0.1 + a * 0.5; rope.rotation.z = a; };
}

// ink: a pointed seed with a crease; half = -1 or 1 gives one half of it split
export function almond(g, size = 0.06, half = 0) {
  const o = group(g), pts = [...Array(25)].map((_, i) => { const u = i / 24, y = (u * 2 - 1) * size, w = size * 0.6 * Math.sin(Math.PI * u) ** 0.8 * (1 - 0.35 * u); return new THREE.Vector2(w + 0.0001, y); });
  const shell = R.add(o, new THREE.LatheGeometry(pts, 40, half < 0 ? Math.PI : 0, half ? Math.PI : Math.PI * 2), chalk('#3a3a35'), 0, 0, 0); shell.scale.z = 0.7;
  if (half) { const face = new THREE.Shape([...pts.map((p) => new THREE.Vector2(0, p.y)), ...pts.slice().reverse().map((p) => new THREE.Vector2(half * p.x, p.y))]); const f = R.add(o, new THREE.ShapeGeometry(face), chalk('#f6f6f2'), 0, 0, 0.002); f.scale.x = 0.55; f.position.x = half * 0.002; }
  else R.add(o, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.1, -0.8], [0.12, -0.2], [0.02, 0.4], [-0.05, 0.85]].map(([a, b]) => new THREE.Vector3(a * size, b * size, size * 0.43))), 30, size * 0.035, 6), chalk('#e8e8e4'), 0, 0, 0);
  return o;
}

// sand: a solid shape cut from [x, y] points, for poured silhouettes
export function cutShape(g, pts, { x = 0, y = 0, z = 0, smooth = false, mat = BLACK } = {}) {
  const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]);
  if (smooth) s.splineThru(pts.slice(1).map((p) => new THREE.Vector2(p[0], p[1]))); else for (const p of pts.slice(1)) s.lineTo(p[0], p[1]);
  const o = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), mat); o.position.set(x, y, z); g.add(o); return o;
}

// sand: a man lying under a blanket, seen from the side, head to the left on a pillow. frame(t) breathes
export function sickBed(g, { x = 0, y = 0, z = 0, s = 1 } = {}) {
  const o = group(g, x, y, z); o.scale.setScalar(s);
  box(o, 2.3, 0.09, 0.3, BLACK, 0, 0.26, -0.05); for (const s of [-1, 1]) { box(o, 0.09, s < 0 ? 0.66 : 0.44, 0.1, BLACK, s * 1.13, s < 0 ? 0.33 : 0.22, 0); R.add(o, new THREE.SphereGeometry(0.065, 20, 14), BLACK, s * 1.13, s < 0 ? 0.7 : 0.48, 0); }
  cutShape(o, [[-1.06, 0.3], [-1.08, 0.4], [-0.98, 0.47], [-0.74, 0.46], [-0.58, 0.42], [-0.52, 0.3]], { smooth: true });
  const head = group(o, -0.74, 0.57, 0.04); head.scale.setScalar(1.16); R.add(head, new THREE.SphereGeometry(0.105, 40, 30), BLACK, 0.01, 0, 0).scale.set(1.12, 0.94, 1);
  const wrap = R.add(head, new THREE.SphereGeometry(0.115, 40, 24), BLACK, -0.085, 0.012, 0); wrap.scale.set(0.72, 1.12, 1); for (const k of [-0.035, 0.03]) { const t = R.add(head, new THREE.TorusGeometry(0.092, 0.026, 10, 40).rotateY(Math.PI / 2), BLACK, -0.06 + k, 0.012, 0); t.rotation.z = k * 4; }
  const body = cutShape(o, [[-0.62, 0.3], [-0.6, 0.52], [-0.46, 0.6], [-0.28, 0.63], [-0.05, 0.55], [0.18, 0.53], [0.4, 0.62], [0.55, 0.52], [0.76, 0.47], [0.92, 0.58], [1.02, 0.52], [1.07, 0.3]], { smooth: true, z: 0.02 });
  return (t) => { const b = Math.sin(t * 2.1); body.scale.y = 1 + 0.018 * b; body.position.y = -0.005 * b; };
}

// sand: black ground carried on toward a camera that stands beyond the edge of land()
export function apron(g, h, { z = [6.9, 18], w = 40 } = {}) {
  const e = new THREE.PlaneGeometry(w, z[1] - z[0], 200, 4).rotateX(-Math.PI / 2), p = e.attributes.position;
  for (let i = 0; i < p.count; i++) { const Z = p.getZ(i) + (z[0] + z[1]) / 2; p.setZ(i, Z); p.setY(i, h(p.getX(i), Math.min(Z, 7))); }
  g.add(new THREE.Mesh(e, BLACK));
}

// sand: a shot must be whole before its word, so the hand of the wind draws it in about 0.4 s
export const quickSand = (glsl, k = 2.5) => glsl.replace('lt*1.5', `lt*${k.toFixed(1)}`);
const TONE = {}; export const tone = (c = '#050306') => (TONE[c] ??= new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, toneMapped: false }));
export const dot = (g, x, y, r, m = BLACK, z = 0) => { const o = new THREE.Mesh(new THREE.CircleGeometry(r, 36), m); o.position.set(x, y, z); g.add(o); return o; };
export const bar = (g, x0, y0, x1, y1, w, m = BLACK, z = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(x1 - x0, y1 - y0), w), m); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); o.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(o); return o; };
// a group whose origin is a pivot, for shapes that swing, fall or grow
export const pivot = (g, x = 0, y = 0, z = 0) => group(g, x, y, z);

// sand: a heart-shaped well cut through dry ground. set({ n: courses of water 0..8, wet: metres, pale: 0..1, wave: 0..1, t })
export function heartWell(g, { cx = 0, depth = 1.28, course = 0.155, z = -0.02, dry = '#4c4943' } = {}) {
  const U = { uN: { value: 0 }, uW: { value: 0 }, uP: { value: 0 }, uA: { value: 0 }, uT: { value: 0 }, uC: { value: cx }, uD: { value: depth }, uH: { value: course }, uDry: { value: new THREE.Color(dry) } };
  const m = new THREE.ShaderMaterial({ uniforms: U, toneMapped: false, vertexShader: 'varying vec2 w;void main(){w=(modelMatrix*vec4(position,1.)).xy;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 w;uniform float uN,uW,uP,uA,uT,uC,uD,uH;uniform vec3 uDry;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float half_(float y){float u=clamp(-y/uD,0.,1.);float a=mix(.5,.68,smoothstep(0.,.34,u));return u<.34?a:.68*pow(max(0.,1.-pow((u-.34)/.66,1.7)),.78);}
  float crack(vec2 p){p+=.06*vec2(n(p*7.),n(p*7.+9.));vec2 i=floor(p*4.2),f=fract(p*4.2);float a=8.,b=8.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 c=vec2(x,y),q=c+vec2(h(i+c),h(i+c+7.))-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}return 1.-smoothstep(.015,.06,sqrt(b)-sqrt(a));}
  void main(){float x=w.x-uC,y=w.y;if(y>0.)discard;vec2 p=vec2(abs(x),y);float d=1e3;vec2 a0=vec2(half_(0.),0.);for(int i=1;i<=28;i++){float yy=-uD*float(i)/28.;vec2 b0=vec2(half_(yy),yy),e=b0-a0,q0=p-a0;d=min(d,length(q0-e*clamp(dot(q0,e)/dot(e,e),0.,1.)));a0=b0;}if(y>-uD&&abs(x)<half_(y))d=-d;vec3 c;
    float level=-uD+uN*uH+uA*.018*sin(x*23.-uT*9.)+uA*.008*sin(x*47.+uT*13.);
    if(d<0.){if(y<level&&uN>.01){c=vec3(.004);float s=level-y;c+=vec3(.22)*(1.-smoothstep(.008,.02,s));c+=vec3(.07)*step(.72,n(vec2(x*7.+sin(uT*.7+y*9.)*.4,y*46.)))*(1.-smoothstep(.05,.45,s));c+=vec3(.55)*uP*exp(-dot(vec2(x*2.6,(s-.2)*3.6),vec2(x*2.6,(s-.2)*3.6)))*(.55+.75*n(vec2(x*9.-uT,y*30.)));}else c=vec3(1.4);}
    else if(d<.13){float row=floor((y+uD)/uH),fy=fract((y+uD)/uH),fx=fract((d>.065?.5:0.)+row*.37);float gap=step(fy,.12)+step(abs(d-.065),.006);c=gap>0.?vec3(.32):vec3(.004);}
    else{float q=d-.13+.07*(n(w*5.)-.5)+.03*(n(w*17.)-.5);float wet=1.-smoothstep(uW-.03,uW+.03,q);vec3 dryc=uDry*(.75+.5*n(w*3.));dryc=mix(dryc,vec3(.002),crack(w)*(1.-smoothstep(1.5,2.6,-y)*.5));c=mix(dryc,vec3(.022)*(.6+.8*n(w*22.)),wet);c+=vec3(.16)*(1.-smoothstep(.008,.03,abs(q-uW)))*step(.02,uW);}
    if(y>-.022&&d>0.)c=vec3(.004);gl_FragColor=vec4(c,1.);}` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(9, 7).translate(0, -3.5, 0), m); o.position.z = z; o.frustumCulled = false; g.add(o);
  const level = (n) => -depth + n * course;
  return { level, set({ n = 0, wet = 0, pale = 0, wave = 0, t = 0 }) { U.uN.value = n; U.uW.value = wet; U.uP.value = pale; U.uA.value = wave; U.uT.value = t; } };
}

// sand: a tree that grows limb by limb, then leafs and flowers. frame(grow 0..1, leaves 0..1, bloom 0..1, t)
export function sandTree(g, { x = 0, y = 0, h = 1.4, seed = 5, z = 0 } = {}) {
  const o = group(g, x, y, z), r = rng(seed * 41 + 3), limbs = [], leaves = [], flowers = [];
  const geo = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0), leafGeo = new THREE.CircleGeometry(1, 16);
  const limb = (parent, at, len, ang, wid, depth, born) => {
    const p = new THREE.Group(); p.position.set(at, 0, 0.001); p.rotation.z = ang; parent.add(p);
    const tip = wid * 0.62, sh = new THREE.Shape([new THREE.Vector2(0, -wid / 2), new THREE.Vector2(len, -tip / 2), new THREE.Vector2(len, tip / 2), new THREE.Vector2(0, wid / 2)]); p.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), BLACK)); const j = new THREE.Mesh(leafGeo, BLACK); j.position.x = len; j.scale.setScalar(tip / 2); p.add(j);
    limbs.push({ p, born });
    if (depth > 0) for (let i = 0; i < 3; i++) limb(p, len * [1, 0.72, 0.9][i], len * (0.66 + 0.16 * r()), [0.05, 0.75, -0.72][i] + (r() - 0.5) * 0.4, tip * [1, 0.8, 0.85][i], depth - 1, born + 0.2 + 0.03 * i);
    if (depth < 3) for (let i = 0; i < 9 - depth * 2; i++) { const l = new THREE.Mesh(leafGeo, BLACK); l.position.set(len * (0.35 + 0.8 * r()), (r() - 0.5) * h * 0.16, 0.002); l.rotation.z = r() * 6.3; p.add(l); leaves.push({ l, at: r() * 0.65, s: h * (0.022 + 0.018 * r()) }); if (r() < 0.22) { const f = new THREE.Mesh(leafGeo, tone('#c9bfae')); f.position.set(l.position.x + (r() - 0.5) * 0.05, l.position.y + (r() - 0.5) * 0.05, 0.004); p.add(f); flowers.push({ f, at: r() * 0.7, s: h * 0.012 }); } }
  };
  limb(o, 0, h * 0.34, Math.PI / 2 + 0.04, h * 0.085, 3, 0);
  return (grow, leaf = 0, bloom = 0, t = 0) => {
    o.visible = grow > 0.001; o.rotation.z = 0.012 * Math.sin(t * 1.4 + seed);
    for (const { p, born } of limbs) { const k = clamp((grow - born) / 0.3); p.visible = k > 0.001; p.scale.setScalar(Math.max(0.001, k)); }
    for (const { l, at, s } of leaves) { const k = clamp((leaf - at) / 0.3); l.visible = k > 0.001; l.scale.set(s * 1.5 * k, s * 0.75 * k, 1); }
    for (const { f, at, s } of flowers) { const k = clamp((bloom - at) / 0.25); f.visible = k > 0.001; f.scale.setScalar(Math.max(0.001, s * k)); }
  };
}

// sand: thin grown lines such as roots or cords. frame(k 0..1). paths are [[x, y], …]
export function lines(g, paths, { w = 0.014, m = BLACK, z = 0.01, taper = 0.7 } = {}) {
  const all = paths.map((pts) => { const c = new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))), n = 60, P = [], I = []; for (let i = 0; i <= n; i++) { const u = i / n, p = c.getPoint(u), t = c.getTangent(u), r = (w / 2) * (1 - taper * u); P.push(p.x - t.y * r, p.y + t.x * r, 0, p.x + t.y * r, p.y - t.x * r, 0); } for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); e.setIndex(I); const o = new THREE.Mesh(e, m); o.position.z = z; o.frustumCulled = false; g.add(o); return o; });
  return (k) => all.forEach((o, i) => { const a = clamp((k - (i / all.length) * 0.4) / 0.6); o.visible = a > 0.001; o.geometry.setDrawRange(0, Math.ceil(a * 60) * 6); });
}

// sand: a water drop with its point up
export function sandDrop(g, r = 0.05) { const o = group(g); cutShape(o, [...Array(41)].map((_, i) => { const a = (i / 40) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), k = Math.max(0, c); return [r * s * (1 - 0.75 * k ** 3), r * c * (1 + 0.9 * k ** 4) + r * 0.0]; })); dot(o, -r * 0.35, -r * 0.2, r * 0.18, tone('#d8d0c0'), 0.001); return o; }

// sand: flat ground on a low crest so that silhouettes are cut against the light, carried on toward the camera
export const crestFlat = (x, z) => 0.03 * (R.fbm(x * 0.8, z * 0.8, 3) - 0.5) - 2.4 * R.smooth(-2.2, -5.5, z) + R.smooth(26, 55, -z) * 3.4 * R.fbm(x * 0.07 + 2, z * 0.05, 4);
export const stage = (g, disc = [0, 11, 8], h = crestFlat) => { sky(g, 'ash', { disc }); land(g, h); apron(g, h); };
export const lens = (x, y, d, lx = 0, ly = 0.9) => [x, y, d, lx, ly, 0, 34];

// sand: a coin seen almost edge on
export function coin(g, r = 0.07) { const o = group(g); const e = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.28, 28), BLACK); o.add(e); const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.7, r * 0.05, 6, 30).rotateX(Math.PI / 2), tone('#8c8070')); ring.position.y = r * 0.15; o.add(ring); return o; }
export function coinTower(g, x, y, n, r = 0.11, seed = 1) { const o = group(g, x, y, 0), list = [...Array(n)].map((_, i) => { const c = coin(o, r); c.position.set((hs(i, seed) - 0.5) * r * 0.25, r * 0.17 + i * r * 0.33, 0); c.rotation.x = 0.12; return c; }); return Object.assign(o, { list }); }

// sand: a footprint seen from above (a sole and a heel), toes toward +y
export function footprint(g, x, y, s = 1, ang = 0, side = 1) { const o = group(g, x, y, 0); o.rotation.z = ang; o.scale.set(s * side, s, s); cutShape(o, [[0, -0.135], [0.036, -0.118], [0.04, -0.075], [0.03, -0.02], [0.05, 0.05], [0.052, 0.098], [0.028, 0.135], [-0.012, 0.14], [-0.046, 0.108], [-0.05, 0.06], [-0.032, 0.005], [-0.03, -0.06], [-0.038, -0.11], [0, -0.135]], { smooth: true }); return o; }

// sand: an hourglass in outline with its sand. frame(k 0..1, t) runs the sand from the top bulb to the bottom
export function hourglass(g, { x = 0, y = 0, h = 1.4 } = {}) {
  const o = group(g, x, y, 0), w = h * 0.3, H = h / 2, wid = (v) => 0.03 + (w - 0.03) * Math.sin((Math.min(1, Math.abs(v) / (H * 0.92)) * Math.PI) / 2) ** 0.9;
  for (const s of [-1, 1]) { lines(o, [[...Array(21)].map((_, i) => { const v = -H + (i * h) / 20; return [s * wid(v), v + H]; })], { w: 0.028, taper: 0 })(1); bar(o, s * w * 1.12, 0, s * w * 1.12, h, 0.035); }
  for (const v of [0, h]) bar(o, -w * 1.3, v, w * 1.3, v, 0.085);
  const fill = () => { const m = new THREE.Mesh(new THREE.BufferGeometry(), BLACK); o.add(m); return m; }, top = fill(), bot = fill(), stream = bar(o, 0, 0.05, 0, H, 0.012);
  const shape = (m, a, b, mound) => { const P = [], I = [], n = 24; for (let i = 0; i <= n; i++) { const v = mix(a, b, i / n), ww = Math.max(0.004, wid(v) - 0.022); P.push(-ww, v + H, 0.001, ww, v + H, 0.001); } for (let i = 0; i < n; i++) { const q = i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } if (mound) { const k = P.length / 3, ww = Math.max(0.004, wid(b) - 0.022); P.push(0, b + H + mound, 0.001); I.push(k - 2, k - 1, k); } m.geometry.dispose(); const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); e.setIndex(I); m.geometry = e; };
  return (k, t) => { const u = clamp(k); shape(top, 0.02, mix(H * 0.72, 0.05, u)); shape(bot, -H + 0.05, mix(-H + 0.12, -H * 0.38, u), 0.1); stream.visible = u > 0 && u < 0.98; stream.scale.x = 1; stream.position.x = 0.002 * Math.sin(t * 30); };
}

// sand: a great two-pan balance. set(a) tilts the beam (a > 0 lifts the right side); pans[i] is a group at the pan floor
export function balance(g, { x = 0, y = 0, h = 2.05, half = 0.86, drop = 1.0, z = -0.03 } = {}) {
  const o = group(g, x, y, z);
  cutShape(o, [[-0.34, 0], [0.34, 0], [0.16, 0.09], [0.05, 0.12], [0.035, h], [-0.035, h], [-0.05, 0.12], [-0.16, 0.09]]);
  dot(o, 0, h + 0.05, 0.08); cutShape(o, [[-0.03, h + 0.1], [0.03, h + 0.1], [0, h + 0.28]]);
  const beam = group(o, 0, h, 0.002); cutShape(beam, [[-half, -0.016], [0, -0.045], [half, -0.016], [half, 0.016], [0, 0.045], [-half, 0.016]]); for (const s of [-1, 1]) dot(beam, s * half, 0, 0.045);
  const pans = [-1, 1].map((s) => { const hang = group(o, s * half, h, 0.004); for (const e of [-1, 1]) bar(hang, 0, 0, e * 0.4, -drop, 0.014); cutShape(hang, [[-0.47, -drop], [0.47, -drop], [0.36, -drop - 0.07], [0.15, -drop - 0.11], [-0.15, -drop - 0.11], [-0.36, -drop - 0.07]]); const floor = group(hang, 0, -drop, 0); return Object.assign(floor, { hang, s }); });
  return { o, pans, set(a) { beam.rotation.z = a; for (const p of pans) p.hang.position.set(p.s * half * Math.cos(a), h + p.s * half * Math.sin(a), 0.004); } };
}

// sand: a spread mat with tea, glasses, a bowl and bread; full = false leaves the mat and one fallen glass
export function feast(g, full = true) {
  const o = group(g); cutShape(o, [[-0.5, 0], [0.5, 0], [0.46, 0.03], [-0.46, 0.03]]); for (let i = -8; i <= 8; i++) bar(o, i * 0.06, -0.035, i * 0.06, 0.004, 0.008);
  const glass = (x, y, a = 0) => { const q = group(o, x, y, 0); q.rotation.z = a; cutShape(q, [[-0.028, 0], [0.028, 0], [0.018, 0.035], [0.034, 0.1], [-0.034, 0.1], [-0.018, 0.035]]); return q; };
  if (!full) { glass(0.14, 0.062, 1.5); return o; }
  cutShape(o, [[-0.33, 0.03], [-0.19, 0.03], [-0.13, 0.1], [-0.15, 0.19], [-0.21, 0.23], [-0.22, 0.27], [-0.24, 0.31], [-0.28, 0.27], [-0.29, 0.23], [-0.36, 0.2], [-0.39, 0.12]]);
  lines(o, [[[-0.37, 0.16], [-0.43, 0.21], [-0.46, 0.28], [-0.5, 0.31]]], { w: 0.03, taper: 0.3, m: tone() })(1); lines(o, [[[-0.15, 0.2], [-0.07, 0.21], [-0.06, 0.12], [-0.13, 0.09]]], { w: 0.022, taper: 0, m: tone() })(1);
  glass(0.0, 0.03); glass(0.09, 0.03);
  cutShape(o, [[0.15, 0.1], [0.43, 0.1], [0.37, 0.04], [0.33, 0.03], [0.25, 0.03], [0.21, 0.04]]); for (const [x, y, r] of [[0.23, 0.12, 0.052], [0.32, 0.135, 0.06], [0.28, 0.175, 0.045]]) dot(o, x, y, r);
  return o;
}

// sand: a strapped suitcase, its foot at y = 0
export function suitcase(g, { x = 0, y = 0, s = 1, z = 0 } = {}) {
  const o = group(g, x, y, z); o.scale.setScalar(s);
  cutShape(o, [[-0.24, 0.02], [-0.22, 0], [0.22, 0], [0.24, 0.02], [0.24, 0.3], [0.22, 0.32], [-0.22, 0.32], [-0.24, 0.3]]);
  lines(o, [[[-0.08, 0.31], [-0.075, 0.39], [0, 0.405], [0.075, 0.39], [0.08, 0.31]]], { w: 0.032, taper: 0, m: tone() })(1);
  for (const sx of [-0.13, 0.13]) { bar(o, sx, 0.015, sx, 0.305, 0.014, tone('#b7ab95'), 0.002); bar(o, sx - 0.03, 0.2, sx + 0.03, 0.2, 0.012, tone('#b7ab95'), 0.003); }
  bar(o, -0.22, 0.25, 0.22, 0.25, 0.008, tone('#8c8272'), 0.002);
  return o;
}

// sand: a motor car in profile, empty windows, facing +x. roll(d) turns the wheels after d metres
export function car(g, { x = 0, y = 0, s = 1, z = 0 } = {}) {
  const o = group(g, x, y, z); o.scale.setScalar(s);
  cutShape(o, [[-0.82, 0.2], [-0.84, 0.46], [-0.76, 0.5], [-0.56, 0.52], [-0.42, 0.8], [-0.34, 0.85], [0.22, 0.85], [0.3, 0.81], [0.48, 0.53], [0.76, 0.48], [0.85, 0.4], [0.85, 0.22], [0.78, 0.18]]);
  for (const w of [[[-0.44, 0.55], [-0.34, 0.75], [-0.08, 0.76], [-0.08, 0.55]], [[-0.01, 0.55], [-0.01, 0.76], [0.2, 0.76], [0.36, 0.55]]]) cutShape(o, w, { mat: tone('#e9dfc9'), z: 0.002 });
  for (const sx of [-0.52, 0.5]) dot(o, sx, 0.17, 0.215, tone('#e9dfc9'), 0.003);
  const wheels = [-0.52, 0.5].map((sx) => { const w = group(o, sx, 0.17, 0.006); dot(w, 0, 0, 0.17); dot(w, 0, 0, 0.075, tone('#b7ab95'), 0.001); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; bar(w, -Math.cos(a) * 0.075, -Math.sin(a) * 0.075, Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0.016, tone(), 0.002); } dot(w, 0, 0, 0.022, tone(), 0.003); return w; });
  return Object.assign(o, { roll: (d) => wheels.forEach((w) => (w.rotation.z = -d / (0.17 * s))) });
}

// sand: a house with flat towers and lit windows, the kind of thing a man sets his heart on
export function sandHouse(g, { x = 0, y = 0, s = 1, z = 0 } = {}) {
  const o = group(g, x, y, z); o.scale.setScalar(s);
  cutShape(o, [[-0.3, 0], [-0.3, 0.52], [-0.24, 0.52], [-0.24, 0.47], [-0.18, 0.47], [-0.18, 0.52], [-0.12, 0.52], [-0.12, 0.34], [0.1, 0.34], [0.1, 0.44], [0.16, 0.44], [0.16, 0.4], [0.22, 0.4], [0.22, 0.44], [0.3, 0.44], [0.3, 0]]);
  for (const [wx, wy, wh] of [[-0.21, 0.28, 0.11], [0.2, 0.2, 0.1], [-0.02, 0, 0.17]]) { cutShape(o, [[wx - 0.035, wy], [wx + 0.035, wy], [wx + 0.035, wy + wh * 0.7], [wx, wy + wh], [wx - 0.035, wy + wh * 0.7]], { mat: tone('#d8ceba'), z: 0.002 }); }
  return o;
}

// sand: a treasure box
export function sandChest(g, { x = 0, y = 0, s = 1, z = 0 } = {}) {
  const o = group(g, x, y, z); o.scale.setScalar(s);
  cutShape(o, [[-0.24, 0], [0.24, 0], [0.24, 0.2], [-0.24, 0.2]]); cutShape(o, [[-0.25, 0.21], [0.25, 0.21], [0.23, 0.3], [0.15, 0.36], [-0.15, 0.36], [-0.23, 0.3]]);
  for (const sx of [-0.16, 0.16]) bar(o, sx, 0.01, sx, 0.34, 0.014, tone('#b7ab95'), 0.002); dot(o, 0, 0.19, 0.035, tone('#b7ab95'), 0.003); bar(o, 0, 0.14, 0, 0.19, 0.016, tone('#b7ab95'), 0.003);
  return o;
}

// ink: flat pen drawing in the z plane, unlit; returns k => how much of the line is drawn
const INK = {}; export const inkMat = (c = '#14100c') => (INK[c] ??= new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
export function stroke(g, pts, { r = 0.004, tone, mat, z = 0, sharp = false, closed = false } = {}) {
  const P = pts.map(([x, y]) => V(x, y, z)); let c;
  if (sharp) { c = new THREE.CurvePath(); const Q = closed ? [...P, P[0]] : P; for (let i = 1; i < Q.length; i++) c.add(new THREE.LineCurve3(Q[i - 1], Q[i])); } else c = new THREE.CatmullRomCurve3(P, closed);
  const n = Math.max(24, Math.min(400, Math.round(c.getLength() * 260))), m = R.add(g, new THREE.TubeGeometry(c, n, r, 6), mat ?? inkMat(tone), 0, 0, 0); m.castShadow = m.receiveShadow = false;
  const f = (k) => { m.visible = k > 0.002; m.geometry.setDrawRange(0, Math.ceil(clamp(k) * n) * 36); };
  return Object.assign(f, { mesh: m, curve: c });
}
// draws a list of strokes one after another, slightly overlapping
export const strokes = (list) => (k) => { const n = list.length; list.forEach((f, i) => f(clamp((k - (i / n) * 0.75) / 0.25))); };
export const oval = (x, y, rx, ry = rx, a0 = 0, a1 = Math.PI * 2, n = 40) => [...Array(n + 1)].map((_, i) => { const a = mix(a0, a1, i / n); return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });

// ink: a mosquito wing from root (x, y) to its tip, len long; only its edge is gold
export function inkWing(g, { x = 0, y = 0, len = 0.8, ang = 0, z = 0 } = {}) {
  const o = group(g, x, y, z); o.rotation.z = ang;
  const L = (p) => p.map(([u, v]) => [u * len, v * len]);
  const edge = L([[0, 0], [0.08, 0.035], [0.25, 0.085], [0.5, 0.135], [0.74, 0.145], [0.9, 0.11], [0.99, 0.045], [1.0, -0.01], [0.94, -0.075], [0.8, -0.14], [0.62, -0.17], [0.44, -0.15], [0.3, -0.1], [0.24, -0.108], [0.16, -0.06], [0.06, -0.025], [0, 0]]);
  const veins = [
    [[0, 0.008], [0.2, 0.062], [0.5, 0.108], [0.75, 0.118], [0.9, 0.095]], [[0.02, 0.006], [0.3, 0.05], [0.55, 0.075], [0.75, 0.075], [0.975, 0.062]],
    [[0.24, 0.04], [0.45, 0.04], [0.62, 0.045], [0.8, 0.035], [0.995, 0.015]], [[0.62, 0.045], [0.75, 0.01], [0.9, -0.012], [0.985, -0.028]],
    [[0.02, -0.002], [0.25, 0.008], [0.5, 0.004], [0.75, -0.035], [0.93, -0.08]], [[0.5, 0.004], [0.62, -0.04], [0.74, -0.09], [0.82, -0.135]],
    [[0.04, -0.01], [0.28, -0.035], [0.46, -0.075], [0.6, -0.13], [0.66, -0.166]], [[0.28, -0.035], [0.34, -0.08], [0.42, -0.145]], [[0.05, -0.016], [0.16, -0.035], [0.24, -0.1]]];
  const V2 = veins.map((p) => stroke(o, L(p), { r: len * 0.0036 }));
  const cross = [[[0.42, 0.072], [0.46, 0.04]], [[0.55, 0.043], [0.58, 0.006]], [[0.68, 0.043], [0.7, -0.012]]].map((p) => stroke(o, L(p), { r: len * 0.0026, sharp: true }));
  const E = stroke(o, edge, { r: len * 0.0085, mat: gold(), z: 0.004 });
  const hairs = []; const c = E.curve; for (let i = 0; i < 96; i++) { const u = 0.04 + (i / 96) * 0.92, p = c.getPointAt(u), t = c.getTangentAt(u); let nx = t.y, ny = -t.x; if (nx * (p.x - len * 0.5) + ny * p.y < 0) { nx = -nx; ny = -ny; } const l = len * (p.y < 0 ? 0.036 : 0.017) * (0.7 + 0.6 * hs(i, 3)); hairs.push(stroke(o, [[p.x + nx * len * 0.01, p.y + ny * len * 0.01], [p.x + (nx + 0.5) * l, p.y + ny * l]], { r: len * 0.0014, sharp: true })); }
  const H = strokes(hairs), VV = strokes([...V2, ...cross]);
  return Object.assign((k) => { E(clamp(k / 0.45)); VV(clamp((k - 0.2) / 0.6)); H(clamp((k - 0.5) / 0.5)); }, { o, edge: E });
}

// ink: a whole mosquito in side view, about s long, feet down
export function inkGnat(g, { x = 0, y = 0, s = 0.3, z = 0 } = {}) {
  const o = group(g, x, y, z), P = (p) => p.map(([u, v]) => [u * s, v * s]), l = (p, r = 0.007, sharp = false) => stroke(o, P(p), { r: s * r, sharp });
  const list = [l(oval(0.24, 0.05, 0.09, 0.085), 0.012), l(oval(0.355, 0.04, 0.045, 0.045), 0.02), l([[0.4, 0.01], [0.5, -0.12], [0.55, -0.24]], 0.009), l([[0.37, 0.08], [0.46, 0.2], [0.58, 0.24]], 0.005),
    l([[0.17, 0.02], [-0.06, -0.01], [-0.3, -0.07], [-0.46, -0.15], [-0.3, -0.16], [-0.06, -0.1], [0.17, -0.02]], 0.011), ...[-0.06, -0.18, -0.3].map((u) => l([[u, -0.015 + (u + 0.06) * 0.3], [u - 0.035, -0.115 + (u + 0.06) * 0.25]], 0.006, true)),
    l([[0.26, -0.03], [0.38, -0.14], [0.36, -0.28], [0.46, -0.36]], 0.007, true), l([[0.22, -0.035], [0.2, -0.2], [0.14, -0.34], [0.2, -0.38]], 0.007, true), l([[0.18, -0.02], [-0.02, -0.16], [-0.1, -0.3], [-0.22, -0.38]], 0.007, true),
    l([[0.22, 0.12], [0.06, 0.25], [-0.2, 0.32], [-0.36, 0.28], [-0.3, 0.19], [-0.05, 0.13], [0.2, 0.1]], 0.006), l([[0.18, 0.12], [-0.05, 0.22], [-0.32, 0.27]], 0.004), l([[0.16, 0.115], [-0.08, 0.17], [-0.29, 0.22]], 0.004)];
  return strokes(list);
}

// ink: the world as a small engraving: hills, houses, a dome, palms. base on y
export function inkWorld(g, { x = 0, y = 0, s = 1, z = 0 } = {}) {
  const o = group(g, x, y, z); o.scale.set(s, s, 1);
  const l = (p, r = 0.005, sharp = true) => stroke(o, p, { r, sharp });
  const house = (x0, w, h) => [l([[x0, 0], [x0, h], [x0 + w, h], [x0 + w, 0]]), l([[x0 + w * 0.38, 0], [x0 + w * 0.38, h * 0.45], [x0 + w * 0.62, h * 0.45], [x0 + w * 0.62, 0]], 0.0035), l([[x0 - 0.006, h + 0.018], [x0 + w + 0.006, h + 0.018]], 0.0035)];
  const palm = (px, h) => [l([[px, 0], [px + 0.012, h * 0.5], [px + 0.004, h]], 0.006, false), ...[[-0.08, -0.02], [-0.065, 0.04], [0, 0.065], [0.065, 0.04], [0.085, -0.025]].map(([dx, dy]) => l([[px + 0.004, h], [px + dx * 0.55, h + dy * 0.9 + 0.018], [px + dx, h + dy]], 0.0045, false))];
  const list = [l([[-0.33, 0], [0.33, 0]], 0.006), l([[-0.32, 0.005], [-0.2, 0.17], [-0.12, 0.08], [-0.02, 0.12], [0.14, 0.04], [0.2, 0.09], [0.31, 0.005]], 0.0035, false), ...house(-0.2, 0.11, 0.1), ...house(-0.085, 0.13, 0.15), l([[-0.075, 0.17], [-0.075, 0.235], ...[0, 1, 2].flatMap((i) => { const x0 = -0.075 + i * 0.044; return [[x0, 0.262], [x0 + 0.022, 0.262], ...(i < 2 ? [[x0 + 0.022, 0.235], [x0 + 0.044, 0.235]] : [])]; }), [0.035, 0.17]], 0.0045), ...house(0.06, 0.09, 0.08), ...palm(-0.27, 0.15), ...palm(0.23, 0.18)];
  return Object.assign(strokes(list), { o });
}

// ink: a beam balance; set(a) tips it (positive: right pan down). pans[0] left, pans[1] right, each a floor group
export function inkBalance(g, { x = 0, y = 0, h = 0.72, half = 0.25, drop = 0.34, z = 0 } = {}) {
  const o = group(g, x, y, z), top = [0, h], l = (to, p, r = 0.005, sharp = true) => stroke(to, p, { r, sharp });
  const stand = [l(o, [[-0.14, 0], [0.14, 0]], 0.008), l(o, [[-0.09, 0.028], [0.09, 0.028]]), l(o, [[-0.012, 0.03], [-0.006, h]]), l(o, [[0.012, 0.03], [0.006, h]]), l(o, oval(0, h + 0.02, 0.022), 0.006, false)];
  const beam = group(o, ...top, 0.002), pans = [-1, 1].map((s) => { const p = group(o); stand.push(l(p, [[0, drop], [-0.115, 0]], 0.0028), l(p, [[0, drop], [0.115, 0]], 0.0028), l(p, [[-0.125, 0], [0.125, 0]], 0.007), l(p, oval(0, 0, 0.125, 0.035, Math.PI, Math.PI * 2, 24), 0.004, false)); return p; });
  stand.push(l(beam, [[-half, 0], [half, 0]], 0.009));
  const set = (a) => { beam.rotation.z = -a; pans.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * half * Math.cos(a), h - s * half * Math.sin(a) - drop, 0); }); };
  set(0);
  return { o, pans, set, draw: strokes(stand) };
}
