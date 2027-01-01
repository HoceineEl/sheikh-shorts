/* deep style: cliffs and boulders, open sea, hemp rope, an iron ring, a round stone wall, sitting in prayer, a clothed hand near the lens, field and town things */
import * as R from '../real.js';
import * as D from './deep.js';
import { THREE, mix, ramp, clamp } from '../base.js';
import { block, rock, hs } from './stone.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S = R.smooth, fr = (v) => v - Math.floor(v), ih = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + c * 1440670441) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// cellular noise: [nearest, second nearest, random value of the nearest cell]
export function worley(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = 9, b = 9, id = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const cx = X + i, cy = Y + j, cz = Z + k, d = Math.hypot(cx + ih(cx, cy, cz) - x, cy + ih(cy, cz, cx) - y, cz + ih(cz, cx, cy) - z); if (d < a) { b = a; a = d; id = ih(cx + 7, cy + 3, cz + 5); } else if (d < b) b = d; } return [a, b, id]; }
// fractured rock displacement in metres: flat faces, stepped blocks, deep cracks
export const fracture = (x, y, z, amp = 1, seed = 0) => { const w = 0.35 * (R.fbm(x * 1.4 + seed, y * 1.4 + z, 3) - 0.5), A = worley(x * 0.85 + w + seed, y * 1.7 + w * 2, z * 0.85 + w), B = worley(x * 2.6 + w, y * 4.2 + seed, z * 2.6), blocks = (A[2] - 0.5) * 0.42 * S(0.0, 0.17, A[1] - A[0]) - 0.13 * (1 - S(0.0, 0.11, A[1] - A[0])), small = (B[2] - 0.5) * 0.085 * S(0.0, 0.2, B[1] - B[0]) - 0.032 * (1 - S(0.0, 0.12, B[1] - B[0])); return amp * (blocks + small + 0.07 * (R.fbm(x * 5 + z * 2, y * 5 + z * 3, 4) - 0.5) + 0.018 * (R.fbm(x * 23, y * 23 + z * 19, 3) - 0.5)); };
// scanned stone laid on from three sides, so steep broken faces never stretch the picture
export function triplanar(m, rep) {
  m.onBeforeCompile = (s) => {
    s.uniforms.tpS = { value: rep };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTp,vTn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTp=position;vTn=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTp,vTn;uniform float tpS;uniform mat3 normalMatrix;vec3 tpW(){vec3 w=pow(abs(normalize(vTn)),vec3(6.));return w/(w.x+w.y+w.z);}vec4 tp(sampler2D t){vec3 w=tpW(),p=vTp*tpS;return texture2D(t,p.zy)*w.x+texture2D(t,p.xz+.37)*w.y+texture2D(t,p.xy+.71)*w.z;}')
      .replace('#include <map_fragment>', 'diffuseColor*=tp(map)*(.8+.4*texture2D(map,(vTp.xy+vTp.zz*.6)*tpS*.23).g*2.);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness*tp(roughnessMap).g;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=0.;')
      .replace('#include <normal_fragment_maps>', '{vec3 w=tpW(),p=vTp*tpS,N=normalize(vTn),a=texture2D(normalMap,p.zy).xyz*2.-1.,b=texture2D(normalMap,p.xz+.37).xyz*2.-1.,c=texture2D(normalMap,p.xy+.71).xyz*2.-1.;a.xy*=normalScale;b.xy*=normalScale;c.xy*=normalScale;vec3 n=vec3(N.x,N.y+a.y,N.z+a.x)*w.x+vec3(N.x+b.x,N.y,N.z+b.y)*w.y+vec3(N.x+c.x,N.y+c.y,N.z)*w.z;normal=normalize(normalMatrix*n);}');
  };
  m.customProgramCacheKey = () => 'tri' + rep; return m;
}
export const wetRock = async (color = '#8b959b', { name = 'rock_face_03', rep = 0.42, rough = 0.72 } = {}) => { const m = await R.scan(name, rep, { color, metalness: 0, normalScale: new THREE.Vector2(1.5, 1.5) }); m.roughness = rough; m.vertexColors = true; return triplanar(m, rep); };
// open sea whose waves can be laid down: s.uK from 1 (as built) towards 0 (glass)
export async function sea(g, { color = '#03151b', amp = 0.5, y = -9.4, rough = 0.42, shine = 0.55 } = {}) {
  const s = await R.sea(g, { color, amp, rough }), uK = { value: 1 }, old = s.material.onBeforeCompile; s.material.envMapIntensity = shine; s.position.y = y;
  s.material.onBeforeCompile = (sh, r) => { old(sh, r); sh.uniforms.uK = uK; sh.vertexShader = 'uniform float uK;\n' + sh.vertexShader.replace('vec3 objectNormal=nW;', 'vec3 objectNormal=normalize(vec3(nW.x*uK,nW.y,nW.z*uK));').replace('position+vec3(0.,hW,0.)', 'position+vec3(0.,hW*uK,0.)'); };
  s.material.customProgramCacheKey = () => 'calm' + amp; return Object.assign(s, { uK });
}

const skinned = (g, nu, nv, mat, f) => { const P = new Float32Array((nu + 1) * (nv + 1) * 3), C = new Float32Array(P.length), U = new Float32Array((nu + 1) * (nv + 1) * 2), I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * (nu + 1) + i, [x, y, z, u, v, c = 1] = f(i / nu, j / nv); P.set([x, y, z], k * 3); C.set([c, c, c], k * 3); U.set([u, v], k * 2); if (i < nu && j < nv) I.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.BufferAttribute(P, 3)); e.setAttribute('color', new THREE.BufferAttribute(C, 3)); e.setAttribute('uv', new THREE.BufferAttribute(U, 2)); e.setIndex(I); e.computeVertexNormals(); const o = R.add(g, e, mat); o.frustumCulled = false; return o; };

// a cliff face with a ledge: profile [[y, z, roughness]] from top to bottom, calm [x, y, radius] keeps a spot flat
export function crag(g, mat, profile, { x0 = -9, x1 = 9, nx = 620, ny = 640, seed = 0, amp = 1, calm = [], bend = 1, big = 0 } = {}) {
  const L = [0]; for (let i = 1; i < profile.length; i++) L.push(L[i - 1] + Math.hypot(profile[i][0] - profile[i - 1][0], profile[i][1] - profile[i - 1][1])); const T = L.at(-1);
  const at = (s) => { let i = 0; while (i < profile.length - 2 && s > L[i + 1]) i++; const a = profile[i], b = profile[i + 1], p = clamp((s - L[i]) / (L[i + 1] - L[i] || 1)); return [mix(a[0], b[0], p), mix(a[1], b[1], p), mix(a[2] ?? 1, b[2] ?? 1, p)]; };
  return skinned(g, nx, ny, mat, (u, v) => { const x = mix(x0, x1, u), s = v * T, [y, z, k] = at(s), [ya, za] = at(Math.max(0, s - 0.09)), [yb, zb] = at(Math.min(T, s + 0.09)), l = Math.hypot(yb - ya, zb - za) || 1, n0 = (zb - za) / l, n1 = -(yb - ya) / l; let q = k * amp; for (const [cx, cy, r] of calm) q *= S(r * 0.5, r * 1.5, Math.hypot(x - cx, y - cy)); const m = big ? S(1.6, 3.6, Math.max(Math.abs(x) * 0.8, y - 1, -y * 2)) : 0, d = fracture(x, y, z, q, seed) + (m ? fracture(x * 0.22, y * 0.16, z * 0.22, big * m, seed + 5) * 3 : 0), b = bend * 1.5 * (R.fbm(x * 0.17 + 3 + seed, 5, 3) - 0.5) * S(0.4, 2.5, Math.abs(x)); const c = 0.7 + 0.45 * R.fbm(x * 0.6 + seed, y * 2.2 + z, 4) - (d < -0.07 * q ? 0.25 : 0); return [x, y + n0 * d * (n0 > 0.7 ? 0.35 : 1), z + n1 * d + b, x, s, c * (n0 > 0.7 ? 1.55 : y < -0.25 ? 0.66 : 1)]; });
}

// a great boulder, faceted and cracked; radius r, centred at its own origin
export function boulder(g, mat, r = 1.5, { seed = 3, sq = [1.08, 0.88, 0.98], seg = 300 } = {}) {
  const o = skinned(g, seg * 2, seg, mat, (u, v) => { const a = u * 6.283185, b = v * Math.PI, n = [Math.sin(b) * Math.cos(a), Math.cos(b), -Math.sin(b) * Math.sin(a)], w = worley(n[0] * 1.5 + seed, n[1] * 1.5, n[2] * 1.5), d = r * (1 + 0.2 * (w[2] - 0.5) + 0.22 * (R.fbm(n[0] * 1.6 + seed, n[1] * 1.6 + n[2], 4) - 0.5)) + fracture(n[0] * r, n[1] * r, n[2] * r, 0.55, seed); return [n[0] * d * sq[0], n[1] * d * sq[1], n[2] * d * sq[2], a * r, b * r, 0.75 + 0.5 * R.fbm(n[0] * 3, n[1] * 3 + n[2] * 2, 4)]; });
  return o;
}

// real three-strand hemp rope; path(u => [x, y, z]) each frame, fray = 'end' | 'start' | 'both' unlays the tip
export async function hemp(g, { r = 0.016, color = '#9c8259', seg = 160, pitch = 8.5, fray = null, hairs = 260, side = 10 } = {}) {
  const m = await R.fabric(color, 'rough_linen', 7); m.roughness = 1; m.sheen = 0.5; m.sheenColor = new THREE.Color('#b89a6a');
  const strands = [0, 1, 2].map(() => R.loft(g, seg, side, m)); const hg = new THREE.BufferGeometry(), hp = new Float32Array(hairs * 12); hg.setAttribute('position', new THREE.BufferAttribute(hp, 3)); const hl = new THREE.LineSegments(hg, new THREE.LineBasicMaterial({ color: '#c9ab7a', transparent: true, opacity: 0.28, depthWrite: false })); hl.frustumCulled = false; g.add(hl);
  const p = V(), T = V(), A = V(), B = V(), N = V(), o = { mat: m, strands };
  o.path = (fn) => { const pts = [], fA = [], fB = [], len = [0]; for (let i = 0; i <= seg; i++) pts.push(V(...fn(i / seg))); for (let i = 1; i <= seg; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]));
    let up = V(0, 0, 1); for (let i = 0; i <= seg; i++) { T.copy(pts[Math.min(seg, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize(); A.crossVectors(up, T); if (A.lengthSq() < 1e-6) A.crossVectors(V(1, 0, 0), T); A.normalize(); B.crossVectors(T, A); up = B.clone(); fA.push(A.clone()); fB.push(B.clone()); }
    const L = len[seg], loose = (i) => { const d0 = len[i], d1 = L - len[i]; return Math.max(fray === 'end' || fray === 'both' ? 1 - clamp(d1 / (r * 16)) : 0, fray === 'start' || fray === 'both' ? 1 - clamp(d0 / (r * 16)) : 0); };
    strands.forEach((s, k) => s.shape((u, v) => { const i = Math.round(u * seg), l = loose(i), a = len[i] * pitch / (r * 60) * 6.283 * (1 - 0.75 * l) + k * 2.0944, off = r * (0.5 + 2.1 * l * l + 0.4 * l * Math.sin(len[i] * 90 + k * 4)); N.copy(fA[i]).multiplyScalar(Math.cos(a)).addScaledVector(fB[i], Math.sin(a)); p.copy(pts[i]).addScaledVector(N, off); const c = v * 6.283 + len[i] * pitch / (r * 8), rr = r * 0.56 * (1 + 0.09 * Math.sin(c * 5)) * (1 - 0.65 * l * l); const ca = Math.cos(v * 6.283), sa = Math.sin(v * 6.283); T.crossVectors(fA[i], fB[i]); const Bx = A.crossVectors(T, N); return [p.x + (N.x * ca + Bx.x * sa) * rr, p.y + (N.y * ca + Bx.y * sa) * rr, p.z + (N.z * ca + Bx.z * sa) * rr, v * 0.25, len[i] * 2]; }));
    for (let h = 0; h < hairs; h++) { const frayed = fray && h < hairs * 0.45; let i; if (frayed) { const u = hs(h, 9) ** 2 * 0.12; i = Math.round((fray === 'start' || (fray === 'both' && h % 2) ? u : 1 - u) * seg); } else i = Math.round(hs(h, 1) * (seg - 1)); const a = hs(h, 2) * 6.283, l = r * (frayed ? 1.2 + 3 * hs(h, 3) : 0.35 + 0.8 * hs(h, 3) ** 2), dir = i > seg / 2 ? 1 : -1; T.copy(pts[Math.min(seg, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize(); N.copy(fA[i]).multiplyScalar(Math.cos(a)).addScaledVector(fB[i], Math.sin(a)); p.copy(pts[i]).addScaledVector(N, r * 0.95 * (1 + 1.4 * loose(i))); const m1 = p.clone().addScaledVector(N, l * 0.4).addScaledVector(T, dir * l * 0.5), e1 = m1.clone().addScaledVector(N, l * 0.15).addScaledVector(T, dir * l * 0.55); e1.y -= l * 0.25 * hs(h, 4); hp.set([p.x, p.y, p.z, m1.x, m1.y, m1.z, m1.x, m1.y, m1.z, e1.x, e1.y, e1.z], h * 12); } hg.attributes.position.needsUpdate = true; };
  return o;
}

// forged iron ring in its eye bolt, gilded by its own warm light; origin is the middle of the ring, bar at y = -rad
export async function ironRing(g, { rad = 0.085, tube = 0.0145, out = 0.075, glow = 0.12, color = '#d59a3c' } = {}) {
  const o = new THREE.Group(); g.add(o); const m = await R.scan('rusty_metal_02', 5, { color, metalness: 0.92, normalScale: new THREE.Vector2(1.6, 1.6) }); m.roughness = 0.62; m.metalnessMap = null; m.emissive = new THREE.Color('#5a3408'); m.emissiveIntensity = glow;
  const iron = await R.scan('rusty_metal_02', 4, { color: '#6d6258', metalness: 0.7 }); iron.metalnessMap = null;
  const forge = (e, k = 0.0012) => { const p = e.attributes.position, n = e.attributes.normal; for (let i = 0; i < p.count; i++) { const d = k * (R.fbm(p.getX(i) * 90 + p.getZ(i) * 50, p.getY(i) * 90, 4) - 0.5) * 2.4; p.setXYZ(i, p.getX(i) + n.getX(i) * d, p.getY(i) + n.getY(i) * d, p.getZ(i) + n.getZ(i) * d); } e.computeVertexNormals(); return e; };
  const ring = R.add(o, forge(new THREE.TorusGeometry(rad, tube, 40, 200)), m);
  const eye = R.add(o, forge(new THREE.TorusGeometry(0.03, 0.013, 24, 60)), iron, 0, rad + 0.012, -0.012); eye.rotation.y = Math.PI / 2;
  const pin = R.add(o, forge(new THREE.CylinderGeometry(0.015, 0.019, out, 24, 20), 0.001), iron, 0, rad + 0.018, -0.03 - out / 2); pin.rotation.x = Math.PI / 2;
  const collar = R.add(o, forge(new THREE.CylinderGeometry(0.044, 0.056, 0.022, 40, 3), 0.002), iron, 0, rad + 0.018, -out + 0.004); collar.rotation.x = Math.PI / 2;
  const lead = R.add(o, forge(new THREE.TorusGeometry(0.052, 0.012, 16, 60), 0.004), await R.scan('rusty_metal_02', 6, { color: '#55585a', metalness: 0.5 }), 0, rad + 0.018, -out + 0.0);
  return Object.assign(o, { ring, mat: m, rad, tube });
}

// water beading on a ring: drops slide down both sides, gather at the bottom and fall; frame(t, power)
export function beads(g, ringObj, { n = 30, fall = 1.3 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#9fc4cc', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.38, clearcoat: 1, envMapIntensity: 1.6, emissive: '#27444c', emissiveIntensity: 0.1 }), e = new THREE.SphereGeometry(1, 16, 12), L = [...Array(n)].map(() => R.add(g, e, m)), { rad, tube } = ringObj;
  return (t, k = 1, held = false) => L.forEach((d, i) => { d.visible = hs(i, 8) < k && !(held && i < 6); const c = ringObj.position, hang = i < 6; if (hang) { const u = fr(hs(i, 1) + t * (0.9 + hs(i, 2) * 0.7)), y = u < 0.55 ? -rad - tube - 0.002 - 0.006 * (u / 0.55) : -rad - tube - 0.008 - fall * 2.6 * (u - 0.55) ** 2, r = u < 0.55 ? 0.0018 + 0.0022 * (u / 0.55) : 0.0032; d.position.set(c.x + (hs(i, 3) - 0.5) * 0.03, c.y + y, c.z); d.scale.set(r, r * (u < 0.55 ? 1.3 : 2.6), r); } else { const u = fr(hs(i, 1) + t * (0.12 + hs(i, 2) * 0.22)), s = i % 2 ? 1 : -1, a = s * (0.15 + u * u * (held ? 1.75 : 2.95)), r = 0.0012 + 0.0019 * hs(i, 4), z = tube * (0.75 + 0.2 * hs(i, 5)), q = rad + tube * 0.55 * (hs(i, 6) - 0.5); d.position.set(c.x + Math.sin(a) * q, c.y + Math.cos(a) * q, c.z + z); d.scale.set(r, r * 1.35, r * 0.6); } });
}

// spray of a wave striking rock at `at`, at second t0: frame(t)
export function breaker(g, at, t0, { n = 1500, up = 5, wide = 2.2, back = 0.4, seed = 1, size = 0.035 } = {}) {
  const a = R.bills(g, n, { color: '#cfe2e6', glow: false }), b = R.bills(g, 90, { map: R.puffMap(3), color: '#b4ccd2' });
  return (t, k = 1) => { const q = t - t0; for (let i = 0; i < n; i++) { const d = q - 0.35 * hs(i, seed), v = up * (0.35 + 0.75 * hs(i, seed + 1) ** 0.6), on = d > 0 ? 1 : 0, y = v * d - 4.9 * d * d * (0.7 + 0.5 * hs(i, seed + 2)); a.P.set([at[0] + (hs(i, seed + 3) - 0.5) * wide * (0.5 + d), at[1] + y, at[2] + (hs(i, seed + 4) - 0.6) * back + d * (hs(i, seed + 5) - 0.3) * 1.6], i * 3); a.D.set([size * (0.25 + 1.3 * hs(i, seed + 6) ** 3), on * k * 0.85 * clamp(1 - d / 1.9) * clamp((y + 0.8) * 2), 0, 0], i * 4); } a.up();
    for (let i = 0; i < 90; i++) { const d = q - 0.3 * hs(i, 30), v = up * 0.75 * hs(i, 31), on = d > 0 ? 1 : 0; b.P.set([at[0] + (hs(i, 32) - 0.5) * wide * (0.8 + d), at[1] + v * d - 2.6 * d * d, at[2] + (hs(i, 33) - 0.5) * back + 0.3 * d], i * 3); b.D.set([(0.2 + 0.8 * Math.max(0, d)) * (0.5 + hs(i, 34)), on * k * 0.26 * clamp(1 - d / 2.1) * clamp(d * 8), hs(i, 35) * 6 + d, 0], i * 4); } b.up(); };
}

// boiling foam along a line at the foot of the cliff: frame(t)
export function foam(g, { y = -8, z = 1.2, w = 22, deep = 3, n = 260 } = {}) {
  const b = R.bills(g, n, { map: R.puffMap(7), color: '#aebfc4' });
  return (t) => { for (let i = 0; i < n; i++) { const u = fr(hs(i, 1) + t * (0.22 + 0.2 * hs(i, 2))); b.P.set([(hs(i, 3) - 0.5) * w, y + 0.5 * Math.sin(u * 3.14) * hs(i, 4) + 0.15 * Math.sin(t * 1.3 + i), z + hs(i, 5) * deep + u * 0.6], i * 3); b.D.set([0.35 + 1.1 * hs(i, 6) * (0.5 + u), 0.55 * Math.sin(u * 3.14), i + u, 0], i * 4); } b.up(); };
}

// water running down a rock face in threads: frame(t, power)
export function runoff(g, { x = [-1, 1], y = [-1, 3], z = 0.05, n = 500, size = 0.004, speed = 1.4 } = {}) {
  const b = R.bills(g, n, { color: '#bfe0e6', stretch: 9, glow: true });
  return (t, k = 1) => { for (let i = 0; i < n; i++) { const lane = Math.floor(hs(i, 1) * 24), xx = mix(x[0], x[1], hs(lane, 2)) + 0.012 * Math.sin(i + t * 3), u = fr(hs(i, 3) + t * speed * (0.5 + 0.5 * hs(lane, 4)) / (y[1] - y[0])); b.P.set([xx + 0.03 * Math.sin(u * 14 + lane), mix(y[1], y[0], u), z + 0.03 * Math.sin(u * 9 + lane)], i * 3); b.D.set([size * (0.4 + hs(i, 5)), k * 0.3 * Math.sin(u * 3.14), 0, 0], i * 4); } b.up(); };
}

// solve a hand target so the fist of a posed man closes on a world point; side 1 = right. Returns the pose target
export function grasp(g, m, point, opts, { side = 1, start = [-0.3, 1.4, 0.45], at = [0, 0.085, 0.032] } = {}) {
  const key = side ? 'R' : 'L', tg = [...start], h = V(), want = V(...point);
  for (let i = 0; i < 7; i++) { m.pose(0, { ...opts, still: 1, [key]: tg }); m.root.updateMatrixWorld(true); m.hands[side].localToWorld(h.set(...at)); g.updateMatrixWorld(); g.worldToLocal(h); const d = want.clone().sub(h), q = m.root.rotation.y, c = Math.cos(q), s = Math.sin(q), lx = d.x * c - d.z * s, lz = d.x * s + d.z * c; tg[0] += lx * 0.85; tg[1] += d.y * 0.85; tg[2] += lz * 0.85; }
  return tg;
}

// a man sitting on his heels as in the sitting of prayer; feet out behind, robe pooled on the floor
export function kneel(m, { y = 0 } = {}) {
  const DROP = 0.6; m.root.position.y = y - DROP;
  m.skirt.warp = (q) => { const [x, py, z, u, v] = q, k = clamp((0.96 - py) / 0.89), front = S(-0.06, 0.08, z), f = S(0, 0.55, k), hip = 0.96 - DROP, floor = 0.022 + 0.016 * R.fbm(x * 14, z * 14, 3); const high = mix(hip * (1 - S(0.04, 0.42, k)), hip * (1 - 0.72 * S(0.0, 0.5, k)) * (1 - S(0.62, 0.9, k)), front); return [x * (1 + 0.32 * S(0.05, 0.5, k)), DROP + Math.max(floor, high + (py - 0.96) * 0.05), z + front * 0.43 * f - (1 - front) * 0.2 * S(0.1, 0.8, k), u, v]; };
  const F = m.feet; const place = () => F.forEach((f, i) => { const right = i === 1; f.visible = true; f.position.set(right ? -0.1 : 0.04, DROP + (right ? 0.15 : 0.055), right ? -0.34 : -0.31); f.rotation.set(right ? 1.45 : 2.9, right ? 0.1 : -0.5, right ? 0 : 0.15); });
  const pose = m.pose; m.pose = (t, o = {}) => { pose(t, { ...o, sit: 0, walk: 0 }); place(); }; return m;
}

// a round wall of rough blocks that builds itself, gold light in the joints. frame(t, when(course, i) => seconds, glow)
export async function bastion(g, { r = 3, courses = 4, h = 0.34, per = 30, d = 0.4, color = '#8b9496', y = 0, seed = 2 } = {}) {
  const mat = await rock(color, 'rock_face_03', 0.75), gold = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), KINDS = 5, L = [];
  for (let c = 0; c < courses; c++) for (let i = 0; i < per; i++) L.push({ c, i, a: ((i + (c % 2) * 0.5) / per) * 6.283185, k: Math.floor(hs(c * 97 + i, seed) * KINDS) });
  const l = (6.283185 * r) / per, e = new THREE.Object3D();
  const kinds = [...Array(KINDS)].map((_, k) => { const mine = L.filter((s) => s.k === k), o = new THREE.InstancedMesh(block(l - 0.02, h - 0.018, d, k + seed * 5, 0.028, [16, 12, 14]), mat, mine.length), q = new THREE.InstancedMesh(new THREE.BoxGeometry(l * 0.998, h * 0.998, d * 0.5), gold.clone(), mine.length); const cap = new THREE.InstancedMesh(new THREE.BoxGeometry(l * 0.96, 0.008, 0.035), gold.clone(), mine.length); for (const x of [o, q, cap]) { x.frustumCulled = false; g.add(x); } o.castShadow = o.receiveShadow = true; return { mine, o, q, cap }; });
  const dust = R.bills(g, 260, { map: R.puffMap(4), color: '#7f969c' }), tint = new THREE.Color();
  return Object.assign((t, when, glow = 1) => { let dn = 0; kinds.forEach(({ mine, o, q, cap }) => { mine.forEach((s, n) => { const t0 = when(s.c, s.i), u = clamp((t - t0 + 0.32) / 0.32), seated = t - t0, j = hs(s.c * 97 + s.i, 5), jolt = seated > 0 ? 0.012 * Math.sin(seated * 40) * Math.exp(-seated * 12) : 0, rr = r + 0.03 * (j - 0.5) + (1 - u) ** 2 * 0.5; e.position.set(Math.cos(s.a) * rr, y + h * (s.c + 0.5) + (1 - u * u) * 1.1 + jolt, Math.sin(s.a) * rr); e.rotation.set((1 - u) * (j - 0.5) * 0.8, -s.a - Math.PI / 2 + 0.05 * (j - 0.5) + (1 - u) * (j - 0.5), 0.02 * (hs(s.i, 7) - 0.5)); e.scale.setScalar(u > 0 ? 1 : 0); e.updateMatrix(); o.setMatrixAt(n, e.matrix); const top = s.c === courses - 1 || t < when(s.c + 1, s.i) || t < when(s.c + 1, (s.i + per - 1) % per) ? 0.035 : 0; e.position.set(Math.cos(s.a) * r, y + h * (s.c + 0.5) - top / 2, Math.sin(s.a) * r); e.rotation.set(0, -s.a - Math.PI / 2, 0); e.scale.set(1, 1 - top / h, 1); e.scale.multiplyScalar(seated > 0 ? 1 : 0); e.updateMatrix(); q.setMatrixAt(n, e.matrix); const p = seated > 0 ? glow * Math.min(1, seated * 4) * (1 + 2.2 * Math.exp(-seated * 3)) * (0.8 + 0.3 * j + 0.08 * Math.sin(t * 2 + s.i)) : 0; q.setColorAt(n, tint.setRGB(1.5 * p, 0.66 * p, 0.12 * p)); cap.setColorAt(n, tint); e.position.set(Math.cos(s.a) * r, y + h * (s.c + 1) - 0.006, Math.sin(s.a) * r); e.scale.setScalar(top > 0 && seated > 0 && p > 0 ? 1 : 0); e.updateMatrix(); cap.setMatrixAt(n, e.matrix);
        if (seated > 0 && seated < 1.1 && dn < 250) for (let z = 0; z < 5; z++) { const a = s.a + (hs(z + s.i, 11) - 0.5) * 0.25, w = r + (z % 2 ? 1 : -1) * (d / 2 + 0.3 * seated * hs(z, 12)); dust.P.set([Math.cos(a) * w, y + h * s.c + 0.08 * seated, Math.sin(a) * w], dn * 3); dust.D.set([0.12 + 0.35 * seated, 0.32 * (1 - seated / 1.1) * Math.min(1, seated * 12), z + seated, 0], dn * 4); dn++; } }); o.instanceMatrix.needsUpdate = q.instanceMatrix.needsUpdate = cap.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = cap.instanceColor.needsUpdate = true; }); for (let z = dn; z < 260; z++) dust.D.set([0, 0, 0, 0], z * 4); dust.up(); }, { mat });
}

// darkness that moves: a low bank of black smoke, no shape; frame(t, power, ring radius it breaks against)
export function murk(g, { n = 240, r0 = 3.7, r1 = 9, h = 1.5, arc = [0, 6.283], color = '#000304', seed = 1 } = {}) {
  const b = R.bills(g, n, { map: R.puffMap(6), color });
  return (t, k = 1, crash = 0, from = r0) => { for (let i = 0; i < n; i++) { const u = fr(hs(i, seed) + t * (0.16 + 0.12 * hs(i, seed + 1)) + crash), a = mix(arc[0], arc[1], hs(i, seed + 2)) + 0.12 * Math.sin(t * 0.7 + i), rr = mix(r1, from, u ** 0.6), up = h * (hs(i, seed + 3) * 0.45 + 1.1 * S(0.72, 1, u) * hs(i, seed + 4)); b.P.set([Math.cos(a) * rr, 0.15 + up + 0.18 * Math.sin(t * 1.4 + i * 2), Math.sin(a) * rr], i * 3); b.D.set([0.9 + 1.3 * hs(i, seed + 5) * (1 - 0.4 * u), k * 0.62 * S(0, 0.15, u) * (1 - S(0.9, 1, u)), i + t * (hs(i, seed + 6) - 0.5), 0], i * 4); } b.up(); };
}

// a blanket over a sitting or lying place; frame(k) folds the near part back over a straight line, 0 to 1
export async function quilt(g, { w = 1.3, l = 1.5, color = '#6a4a34', bump = () => 0 } = {}) {
  const m = await R.fabric(color, 'wool_boucle', 2); m.side = THREE.DoubleSide; m.sheen = 0.15; const o = R.loft(g, 150, 130, m, { open: true });
  o.fold = (k, line = 0.1, ang = 0.55) => o.shape((u, v) => { let x = (u - 0.5) * w, z = (v - 0.5) * l; let y = 0.02 + bump(x, z) + 0.016 * Math.sin(x * 17 + z * 5) * Math.sin(z * 11) + 0.03 * (R.fbm(x * 5, z * 5, 4) - 0.5); const nx = Math.cos(ang), nz = Math.sin(ang), d = x * nx + z * nz - line; if (d > 0 && k > 0) { const a = k * 2.9, rad = 0.07, arc = rad * a, along = Math.min(d, arc), th = along / rad, rest = Math.max(0, d - arc), px = rad * Math.sin(th) + rest * Math.cos(a), py = rad * (1 - Math.cos(th)) + rest * Math.sin(a) * (1 - 0.75 * S(0.6, 1, k)); x += nx * (px - d); z += nz * (px - d); y = y * (1 - 0.5 * k) + Math.max(0, py) + 0.012; } return [x, y, z, u * w, v * l]; });
  o.fold(0); return o;
}

// a close-up hand in a sleeve with deep soft folds and a turned hem; the wrist is the origin, fingers +Y
export async function clothedHand(g, side, { skin = '#93664c', color = '#6a726e', len = 0.75, seed = 3, cuff = 1 } = {}) {
  const h = await R.hand(g, side, R.skin(skin)), m = await R.fabric(color, 'rough_linen', 2); m.side = THREE.DoubleSide; const o = R.loft(h, 220, 150, m);
  o.shape((u, v) => { const a = v * 6.283185, inn = u < 0.05, q = inn ? 0 : (u - 0.05) / 0.95, y = inn ? mix(-0.05, 0.004, u / 0.05) : mix(0.004, -len, q);
    const base = (inn ? mix(0.033, 0.041, u / 0.05) : mix(0.042, 0.082, S(0, 0.75, q))) * cuff, grow = S(0.02, 0.22, q), crush = Math.exp(-(((q - 0.34) / 0.2) ** 2));
    const folds = 0.0085 * grow * (0.4 + crush) * (1 - 2 * Math.abs(Math.sin(q * 19 + 1.3 * Math.sin(a * 2 + seed) + 0.8 * Math.sin(a + q * 5))) ** 0.8) + 0.007 * grow * Math.sin(a * 3 + q * 7 + seed) * Math.sin(a * 2 - q * 4) + 0.0025 * (R.fbm(a * 2 + seed, q * 14, 3) - 0.5) * 2;
    const hem = (q < 0.045 && !inn ? 0.0022 : 0) - (Math.abs(q - 0.05) < 0.006 ? 0.0012 : 0), r = base + folds + hem, sag = 0.022 * grow * Math.max(0, -Math.sin(a)) * q;
    return [Math.cos(a) * r * 1.1, y, Math.sin(a) * r * 0.92 - sag, v * 0.5, q * len]; });
  return h;
}

// water that truly mirrors one lantern: ripples k = 0 give its whole picture, k = 1 break it into pieces
export function mirrorWater(g, r, { lamp = [0, 0.8, -0.5], size = [0.07, 0.11], color = '#020d12', sky = '#123844', power = 1, seg = 128 } = {}) {
  const m = new THREE.ShaderMaterial({ toneMapped: false, transparent: true, uniforms: { t: { value: 0 }, k: { value: 1 }, L: { value: V(...lamp) }, S: { value: new THREE.Vector2(...size) }, c0: { value: new THREE.Color(color) }, c1: { value: new THREE.Color(sky) }, pw: { value: power }, drop: { value: new THREE.Vector4(0, 0, -9, 0) }, R: { value: r } },
    vertexShader: 'varying vec3 vw;varying vec3 vl;void main(){vl=position;vec4 w=modelMatrix*vec4(position,1.);vw=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 vw,vl;uniform float t,k,pw,R;uniform vec3 L,c0,c1;uniform vec2 S;uniform vec4 drop;
    vec2 wave(vec2 p){vec2 g=vec2(0.);float a=1.;for(int i=0;i<6;i++){float f=float(i);vec2 d=vec2(cos(f*2.4+.3),sin(f*2.4+.3));float fr=28.+f*17.;g+=d*a*cos(dot(d,p)*fr+t*(5.+f*1.7)+f*4.);a*=.78;}return g;}
    void main(){vec2 p=vl.xz;vec2 g=wave(p)*.085*k+wave(p*.5+3.)*.0035;float q=length(p-drop.xy),age=t-drop.z;if(age>0.&&drop.w>0.){float f=age*.11;g+=normalize(p-drop.xy+1e-5)*drop.w*cos((q-f)*190.)*exp(-pow((q-f*.7)/(.015+f*.3),2.))*exp(-age*.8);}g+=normalize(p+1e-5)*smoothstep(R*.9,R,length(p))*.14;
    vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=normalize(vw-cameraPosition),rf=reflect(v,n);float fres=.04+.96*pow(1.-max(dot(-v,n),0.),5.);
    vec3 col=c0+c1*(fres*.9+.10*smoothstep(.0,1.,rf.y)*(1.+.7*smoothstep(.55,.62,abs(fract(atan(rf.z,rf.x)*2.4)-.5)+.25*rf.y)));
    vec3 to=L-vw;float along=dot(to,rf);if(along>0.){vec3 off=rf*along-to;vec3 side=normalize(cross(vec3(0.,1.,0.),rf));vec2 u=vec2(dot(off,side)/S.x,off.y/S.y);
      float glass=(1.-smoothstep(.55,.66,abs(u.x)))*(1.-smoothstep(.62,.74,abs(u.y)));float bars=smoothstep(.04,.09,abs(u.x))*smoothstep(.04,.08,abs(abs(u.x)-.38));float cap=(1.-smoothstep(.3,.38,abs(u.x)-.35*(1.1-u.y)))*step(.74,u.y)*(1.-smoothstep(1.02,1.1,u.y));float flame=exp(-dot(u*vec2(4.5,2.2),u*vec2(4.5,2.2)));float halo=exp(-dot(u,u)*.5);
      col+=pw*(vec3(1.,.55,.16)*(glass*(.35+.65*bars)*1.5)+vec3(1.,.8,.45)*flame*3.+vec3(.5,.24,.05)*cap+vec3(1.,.5,.12)*halo*.22);}
    gl_FragColor=vec4(col,.985);}` });
  const e = new THREE.CircleGeometry(r, seg, 0, 6.283185).rotateX(-Math.PI / 2), o = new THREE.Mesh(e, m); o.frustumCulled = false; g.add(o); return Object.assign(o, { U: m.uniforms });
}

// a turned wooden bowl; water sits at y = r * 0.42 above its foot
export async function basin(g, r = 0.17, { color = '#a98560', name = 'dark_wood' } = {}) {
  const m = await R.scan(name, 5, { color, metalness: 0, side: THREE.DoubleSide }); m.roughness = 0.62; const pts = [[0.001, 0.012], [0.45, 0.0], [0.62, 0.006], [0.82, 0.13], [0.97, 0.34], [1.06, 0.53], [1.09, 0.56], [1.05, 0.585], [0.99, 0.56], [0.93, 0.42], [0.8, 0.24], [0.55, 0.11], [0.001, 0.08]].map(([a, b]) => [a * r, b * r]);
  return R.lathe(g, pts, m, 0, 0, 0, 96);
}

// a hand cart of planks on two spoked wheels, +x forward, deck at y = 0.62; frame(distance rolled)
export async function cart(g) {
  const o = new THREE.Group(); g.add(o); const wood = await R.scan('old_planks_02', 1.4, { color: '#a58a6c', metalness: 0 }), dark = await R.scan('dark_wood', 2, { color: '#8d735a', metalness: 0 }), iron = await R.scan('rusty_metal_02', 2, { color: '#6a625a', metalness: 0.6 });
  for (let i = 0; i < 5; i++) { const b = R.add(o, block(1.25, 0.032, 0.128, i + 2, 0.007, [40, 3, 6]), wood, 0, 0.6, -0.27 + i * 0.135); b.rotation.y = 0.006 * Math.sin(i * 5); }
  for (const s of [-1, 1]) { R.add(o, block(1.3, 0.1, 0.035, 8, 0.008, [40, 6, 3]), dark, 0, 0.66, s * 0.36); R.add(o, block(0.95, 0.045, 0.045, 9, 0.008, [30, 3, 3]), dark, -1.02, 0.8, s * 0.24).rotation.z = -0.4; }
  for (const x of [-0.62, 0.62]) R.add(o, block(0.035, 0.1, 0.72, 11, 0.008, [3, 6, 30]), dark, x, 0.66, 0);
  const W = [-1, 1].map((s) => { const w = new THREE.Group(); w.position.set(0.05, 0.34, s * 0.43); o.add(w); R.add(w, new THREE.TorusGeometry(0.31, 0.028, 14, 70), dark); R.add(w, new THREE.TorusGeometry(0.336, 0.01, 8, 70), iron); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283185, sp = R.add(w, new THREE.CylinderGeometry(0.012, 0.018, 0.29, 8), dark, Math.sin(a) * 0.15, Math.cos(a) * 0.15, 0); sp.rotation.z = -a; } const hub = R.add(w, new THREE.CylinderGeometry(0.06, 0.06, 0.09, 20), iron); hub.rotation.x = Math.PI / 2; return w; });
  R.add(o, new THREE.CylinderGeometry(0.022, 0.022, 0.86, 12), iron, 0.05, 0.34, 0).rotation.x = Math.PI / 2;
  return Object.assign(o, { roll: (d) => W.forEach((w) => (w.rotation.z = -d / 0.34)) });
}

// ploughed ground: furrows run along z every `gap` metres; returns { h, wet(k) }
export async function field(g, { size = 70, seg = 640, gap = 0.62, deep = 0.075, color = '#8d8178', name = 'brown_mud_02' } = {}) {
  const h = (x, z) => { const u = x / gap + 0.12 * (R.fbm(x * 0.6, z * 0.6, 3) - 0.5), f = Math.abs(u - Math.round(u)) * 2; return deep * (S(0.05, 0.95, f) - 0.5) + 0.05 * (R.fbm(x * 5, z * 5, 4) - 0.5) + 0.22 * (R.fbm(x * 0.14 + 7, z * 0.14, 3) - 0.5) * S(1.5, 6, Math.hypot(x, z)); };
  const o = await R.ground(g, name, h, { size, seg, rep: 0.8, color, normal: 1.7 }), base = o.material.color.clone(), r0 = o.material.roughness;
  return { h, o, wet: (k) => { o.material.color.copy(base).multiplyScalar(mix(1.25, 0.72, k)); o.material.roughness = mix(r0, 0.42, k); } };
}

// wheat grains as small warm gold; frame(list) with [x, y, z, spin, shown]
export function grains(g, n, { glow = 0.22, len = 0.0085 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#e3ad48', roughness: 0.45, metalness: 0.2, emissive: '#8a5208', emissiveIntensity: glow }), e = new THREE.SphereGeometry(1, 10, 8); e.scale(len * 0.3, len * 0.27, len * 0.52);
  const o = new THREE.InstancedMesh(e, m, n), d = new THREE.Object3D(); o.frustumCulled = false; o.castShadow = true; g.add(o);
  return Object.assign((f) => { for (let i = 0; i < n; i++) { const [x, y, z, a = 0, s = 1] = f(i); d.position.set(x, y, z); d.rotation.set(a * 0.7, a, a * 0.3); d.scale.setScalar(s); d.updateMatrix(); o.setMatrixAt(i, d.matrix); } o.instanceMatrix.needsUpdate = true; }, { mat: m });
}

// young wheat: tufts of bent blades that grow; frame(t, grown(i) 0..1)
export function sprouts(g, list, { h = 0.16, blades = 5, color = '#6e9a4a' } = {}) {
  const e = new THREE.PlaneGeometry(0.014, 1, 1, 8).translate(0, 0.5, 0), p = e.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y * 0.9)); p.setZ(i, 0.45 * y * y); p.setY(i, y - 0.12 * y * y * y); } e.computeVertexNormals();
  const o = new THREE.InstancedMesh(e, new THREE.MeshStandardMaterial({ color, roughness: 0.6, side: THREE.DoubleSide, emissive: '#0c1c0a' }), list.length * blades), d = new THREE.Object3D(); o.frustumCulled = false; o.castShadow = true; g.add(o);
  return (t, grown = () => 1) => { list.forEach(([x, y, z], i) => { const k = grown(i); for (let b = 0; b < blades; b++) { const j = i * blades + b; d.position.set(x + (hs(j, 1) - 0.5) * 0.03, y - 0.005, z + (hs(j, 2) - 0.5) * 0.06); d.rotation.set(0.15 * Math.sin(t * 1.7 + x * 3 + z * 2) * 0.5 + (hs(j, 3) - 0.5) * 0.3, b * 1.256 + hs(j, 4), 0, 'YXZ'); const s = k * h * (0.55 + 0.7 * hs(j, 5)); d.scale.set(k > 0 ? 1 : 0, s, s); d.updateMatrix(); o.setMatrixAt(j, d.matrix); } }); o.instanceMatrix.needsUpdate = true; };
}

// a thorny weed with its roots; origin at the soil line, about 0.5 tall
export async function weed(g, { h = 0.45, seed = 1, color = '#6e5a40', roots = true } = {}) {
  const o = new THREE.Group(); g.add(o); const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85 }), rm = new THREE.MeshStandardMaterial({ color: '#b89a74', roughness: 0.9 });
  const twig = (pts, r, mat) => { const c = new THREE.CatmullRomCurve3(pts), n = 16, e = new THREE.TubeGeometry(c, n, r, 5), p = e.attributes.position, q = V(); for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const k = 1 - 0.85 * (i / n); for (let j = 0; j <= 5; j++) { const v = i * 6 + j; p.setXYZ(v, q.x + (p.getX(v) - q.x) * k, q.y + (p.getY(v) - q.y) * k, q.z + (p.getZ(v) - q.z) * k); } } e.computeVertexNormals(); R.add(o, e, mat); return c; };
  const thorn = new THREE.ConeGeometry(0.0065, 0.05, 5);
  for (let i = 0; i < 11; i++) { const a = i * 2.4 + seed, lean = 0.15 + 0.6 * hs(i, seed), len = h * (0.55 + 0.55 * hs(i, seed + 1)), c = twig([V(0, 0, 0), V(Math.cos(a) * len * lean * 0.4, len * 0.45, Math.sin(a) * len * lean * 0.4), V(Math.cos(a) * len * lean, len * (0.95 - lean * 0.35), Math.sin(a) * len * lean)], 0.011, m); if (i % 2) { const q = c.getPointAt(0.5); twig([q, q.clone().add(V(Math.cos(a + 1.7) * len * 0.22, len * 0.16, Math.sin(a + 1.7) * len * 0.22)), q.clone().add(V(Math.cos(a + 2.1) * len * 0.42, len * 0.14, Math.sin(a + 2.1) * len * 0.42))], 0.007, m); } for (let k = 1; k < 7; k++) { const q = c.getPointAt(k / 7.4), t = R.add(o, thorn, m, q.x, q.y, q.z); t.rotation.set(hs(k, i) * 3 - 1.5, 0, hs(i, k) * 3 - 1.5); } }
  if (roots) for (let i = 0; i < 9; i++) { const a = i * 2.1, len = 0.09 + 0.1 * hs(i, seed + 5); twig([V(0, 0.005, 0), V(Math.cos(a) * len * 0.3, -len * 0.5, Math.sin(a) * len * 0.3), V(Math.cos(a) * len * 0.7 + 0.02 * Math.sin(i * 3), -len, Math.sin(a) * len * 0.7)], 0.0045, rm); }
  return o;
}

// soft glows on chosen stars: list of [direction, strength]; frame(t, k)
export function starMarks(g, list, { far = 250, size = 5.5 } = {}) {
  const b = R.bills(g, list.length * 2, { glow: true, color: '#cfe0ff' });
  return (t, k = () => 1) => { list.forEach(([d, s], i) => { const a = k(i); for (const [j, [sc, al]] of [[0.35, 1], [1.6, 0.16]].entries()) { const n = i * 2 + j; b.P.set([d[0] * far, d[1] * far, d[2] * far], n * 3); b.D.set([size * sc * s * (1 + 0.08 * Math.sin(t * 5 + i)), al * a, 0, 0], n * 4); } }); b.up(); };
}
