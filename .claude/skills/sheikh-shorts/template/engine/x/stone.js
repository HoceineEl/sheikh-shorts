import * as R from '../real.js';
import { THREE, mix, clamp } from '../base.js';

const hs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
export { hs };
// each copy of a block reads another part of the scan, with chips and soot in the joints
const vary = (m) => { m.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_INSTANCING\n{vec2 of=fract(instanceMatrix[3].yz*vec2(.37,.23)+instanceMatrix[3].x*.11);\n#ifdef USE_MAP\nvMapUv+=of;\n#endif\n#ifdef USE_NORMALMAP\nvNormalMapUv+=of;\n#endif\n#ifdef USE_ROUGHNESSMAP\nvRoughnessMapUv+=of;\n#endif\n}\n#endif');
}; m.customProgramCacheKey = () => 'block'; return m; };
export const rock = async (color = '#75858a', name = 'rock_boulder_dry', rep = 0.55, o = {}) => vary(await R.scan(name, rep, { color, metalness: 0, normalScale: new THREE.Vector2(1.5, 1.5), ...o }));

// a dressed block with worn edges, centred
export function block(w, h, d, seed = 1, chip = 0.03, seg = [10, 14, 18]) {
  const e = new THREE.BoxGeometry(w, h, d, ...seg), p = e.attributes.position, u = e.attributes.uv, n0 = e.attributes.normal, H = [w / 2, h / 2, d / 2], q = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    const v = [p.getX(i), p.getY(i), p.getZ(i)], n = R.fbm(v[0] * 5 + v[1] * 3 + seed * 7, v[2] * 5 - v[1] * 2 + seed, 4), r = chip * (0.5 + 1.8 * Math.max(0, n - 0.35)); let l = 0;
    for (let k = 0; k < 3; k++) { const c = clamp(v[k], -H[k] + r, H[k] - r); q[k] = v[k] - c; l += q[k] * q[k]; v[k] = c; } l = Math.sqrt(l) || 1; const lift = 0.02 * (R.fbm(v[2] * 2.3 + seed * 3 + v[0], v[1] * 2.3 + seed, 4) - 0.5);
    const nx = n0.getX(i), ny = n0.getY(i); nx > 0.5 || nx < -0.5 ? u.setXY(i, v[2], v[1]) : ny > 0.5 || ny < -0.5 ? u.setXY(i, v[0], v[2]) : u.setXY(i, v[0], v[1]);
    p.setXYZ(i, v[0] + (q[0] / l) * r + (Math.abs(nx) > 0.5 ? nx * lift : 0), v[1] + (q[1] / l) * r, v[2] + (q[2] / l) * r + (Math.abs(n0.getZ(i)) > 0.5 ? n0.getZ(i) * lift : 0));
  }
  e.computeVertexNormals(); return e;
}

/* a wall of loose blocks facing the x = 0 plane. side = ±1; frame(face) with face(y, z, i) the distance of each block's face from the middle */
export function press(g, mat, side, { y = [0, 9], z = [-10, 4], h = 0.62, l = 1.05, d = 1.7, seed = 1, gap = 0.012 } = {}) {
  const L = [], rows = Math.ceil((y[1] - y[0]) / h), cols = Math.ceil((z[1] - z[0]) / l) + 1; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) L.push([y[0] + (r + 0.5) * h, z[0] + (c + (r % 2) * 0.5) * l]);
  const kinds = [0, 1, 2].map((k) => { const mine = L.map((_, i) => i).filter((i) => Math.floor(hs(i + seed * 50, 3) * 3) === k), o = new THREE.InstancedMesh(block(d, h - gap, l - gap, seed * 3 + k), mat, mine.length); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return { mine, o }; }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), P = new THREE.Vector3();
  return (face, move) => kinds.forEach(({ mine, o }) => { mine.forEach((i, k) => { const [by, bz] = L[i], m = move?.(by, bz, i) ?? [0, 0, 0, 0]; P.set(side * (face(by, bz, i) + d / 2) + m[0], by + m[1], bz + m[2]); M.compose(P, Q.setFromEuler(E.set(m[3], m[3] * 0.6, m[3] * 0.8)), one); o.setMatrixAt(k, M); }); o.instanceMatrix.needsUpdate = true; });
}

// grit that falls from the joints when stone moves; frame(t, power)
export function grit(g, { at = [0, 4, 0], area = [1, 3, 6], n = 260, size = 0.008, color = '#a9b4b6', speed = 2.6 } = {}) {
  const b = R.bills(g, n, { color }), d = R.bills(g, 34, { map: R.puffMap(6), color: '#6f8085' }), fr = (v) => v - Math.floor(v);
  return (t, k = 1) => { for (let i = 0; i < n; i++) { const u = fr(hs(i, 1) + t * (0.35 + 0.3 * hs(i, 2))); b.P.set([at[0] + (hs(i, 3) > 0.5 ? 1 : -1) * area[0] * (0.7 + 0.3 * hs(i, 4)) + 0.05 * Math.sin(t * 3 + i), at[1] + area[1] * (hs(i, 5) - 0.2) - u * u * speed * 2, at[2] + (hs(i, 6) - 0.5) * area[2]], i * 3); b.D.set([size * (0.3 + 1.6 * hs(i, 7) ** 3), 0.9 * k * (1 - u), 0, 0], i * 4); } b.up();
    for (let i = 0; i < 34; i++) { const u = fr(hs(i, 11) + t * 0.22); d.P.set([at[0] + (hs(i, 13) - 0.5) * 2 * area[0], at[1] + area[1] * (hs(i, 15) - 0.5) - u * 1.6, at[2] + (hs(i, 16) - 0.5) * area[2]], i * 3); d.D.set([0.5 + 0.9 * u, 0.13 * k * Math.sin(u * 3.14), i + t * 0.1, 0], i * 4); } d.up(); };
}

/* a bottomless round tower with one stair winding down its wall. Step i stands at angle i·DA and height -i·RISE.
   opts: from/to step range, doors: [step], y wall range. Returns { step(i) → place, frame(t, { fall(i) → seconds since it broke, open(k) → 0..1 }) } */
export const DA = Math.PI / 18, RISE = 0.19, RIN = 3.3, ROUT = 5;
export const onStair = (s, r = 4.1) => ({ x: Math.cos(s * DA) * r, z: Math.sin(s * DA) * r, y: -s * RISE, ry: -s * DA });
export async function tower(g, { from = -10, to = 60, doors = [], wall = [-12, 6], glow = '#ffb14a', seed = 1, light = 3 } = {}) {
  const wm = await rock('#8b9493', 'medieval_blocks_02', 0.45), sm = await rock('#a2a7a2', 'rock_boulder_dry', 0.8), put = (o) => { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return o; }, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const h = 0.6, na = 30, R0 = ROUT + 0.02, d = 0.7, L = [], near = (a, y) => doors.some((k) => { let q = a - k * DA; q -= Math.round(q / 6.28318) * 6.28318; const v = y + k * RISE; return Math.abs(q) < 0.235 && v > -0.35 && v < 3.15; });
  for (let r = 0; r * h < wall[1] - wall[0]; r++) for (let c = 0; c < na; c++) { const a = ((c + (r % 2) * 0.5) / na) * 6.28318, y = wall[0] + (r + 0.5) * h; if (!near(a, y)) L.push([a, y, hs(r * 91 + c, seed)]); }
  for (let k = 0; k < 3; k++) { const mine = L.filter((_, i) => i % 3 === k), o = put(new THREE.InstancedMesh(block(d, h - 0.012, (6.28318 * R0) / na + 0.03, k + seed * 3, 0.035, [4, 7, 12]), wm, mine.length)); mine.forEach(([a, y, n], i) => { const r = R0 + d / 2 - 0.07 * n; M.compose(P.set(Math.cos(a) * r, y, Math.sin(a) * r), Q.setFromEuler(E.set(0, -a, 0)), one); o.setMatrixAt(i, M); }); }
  const S = [...Array(to - from)].map((_, i) => from + i), T = [0, 1, 2].map((k) => { const mine = S.filter((i) => ((i % 3) + 3) % 3 === k); return { mine, o: put(new THREE.InstancedMesh(block(ROUT - RIN + 0.3, 0.26, 0.86, k + 20, 0.03, [16, 5, 10]), sm, mine.length)) }; });
  const wood = await R.scan('old_planks_02', 0.7, { color: '#8a6a4c' }), iron = await R.scan('rusty_metal_02', 1.2, { color: '#8a8580' }), frame = await rock('#b6b2a4', 'sandstone_blocks_04', 0.8), D = [];
  for (const k of doors) {
    const o = new THREE.Group(), p = onStair(k, ROUT); o.position.set(p.x, p.y + 0.12, p.z); o.rotation.y = -k * DA - Math.PI / 2; g.add(o); const W = 1.36, H = 2.5; R.wall(o, 3.1, 3.5, 0.5, wm.clone(), [{ x: 0, w: W, h: H }], { z: -0.12, y: -0.2 }); for (let i = 0; i < 11; i++) { const a = (i / 10) * Math.PI, v = R.add(o, block(0.24, 0.34, 0.16, i + 3, 0.02, [6, 8, 4]), frame, Math.cos(a) * (W / 2 + 0.12), H - 0.85 + Math.sin(a) * 1.0, 0.26); v.rotation.z = a - Math.PI / 2 + (i < 5 ? -0.2 : 0.2) * Math.sin(a); }
    const leaf = [-1, 1].map((s) => { const q = new THREE.Group(); q.position.set((s * W) / 2, 0, -0.16); o.add(q); const sh = new THREE.Shape(), w = W / 2 - 0.004, hy = H - W * 0.675; sh.moveTo(0, 0.02); sh.lineTo(-s * w, 0.02); sh.lineTo(-s * w, H - 0.02); sh.quadraticCurveTo(-s * 0.05, H - 0.32, 0, hy); sh.closePath(); const e = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 18 }), m = R.add(q, e, wood, 0, 0, -0.035); m.material.side = THREE.DoubleSide; for (const y of [0.35, 1.15, 1.85]) R.box(q, w * 0.94, 0.075, 0.02, iron, -s * w * 0.48, y, 0.046); for (const y of [0.35, 1.15, 1.85]) for (let i = 0; i < 4; i++) R.add(q, new THREE.SphereGeometry(0.017, 14, 10), iron, -s * w * (0.12 + i * 0.25), y, 0.058); const rg = R.add(q, new THREE.TorusGeometry(0.075, 0.011, 12, 34), iron, -s * (w - 0.13), 1.05, 0.075); rg.rotation.x = 0.12; return { q, s }; });
    const gm = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, uniforms: { c: { value: new THREE.Color(glow) }, k: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 c;uniform float k,t;void main(){float e=exp(-pow((u.x-.5)*3.4,2.))*exp(-pow((u.y-.42)*2.4,2.));gl_FragColor=vec4(c*e*k*2.6+vec3(1.,.8,.5)*pow(e,5.)*k*1.6,1.);}' }), back = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.2), gm); back.position.set(0, 1.55, -0.95); o.add(back);
    const lp = R.lamp(o, 0, 1.3, 0.75, { color: '#ffa648', power: 0, far: 6 }), beam = R.shaft(o, [0, 1.5, -0.9], [0, 0.3, 1.9], 0.5, 1.05, { color: '#ffbe6a', alpha: 0.07 }); D.push({ k, o, leaf, gm, lp, beam });
  }
  return { D, frame(t, { fall = () => -1, open = () => 0, power = 1 } = {}) {
    T.forEach(({ mine, o }) => { mine.forEach((i, n) => { const q = Math.max(0, fall(i)), p = onStair(i, (RIN + ROUT) / 2 + 0.12), n1 = hs(i, 2); M.compose(P.set(p.x * (1 - 0.02 * q), p.y - 0.13 - 4.4 * q * q, p.z * (1 - 0.02 * q)), Q.setFromEuler(E.set(q * (1.4 * n1 - 0.3), p.ry + 0.02 * (n1 - 0.5) + q * 0.6 * (hs(i, 4) - 0.5), q * (1.6 * hs(i, 3) - 0.8))), one); o.setMatrixAt(n, M); }); o.instanceMatrix.needsUpdate = true; });
    D.forEach(({ k, leaf, gm, lp, beam }, i) => { const v = clamp(open(k, i)); leaf.forEach(({ q, s }) => (q.rotation.y = -s * 1.75 * v)); const w = v * power * (0.95 + 0.05 * Math.sin(t * 7 + i * 2)); gm.uniforms.k.value = Math.min(1, v * 1.4) * power; lp.intensity = light * w; beam(t, w); });
  } };
}
// coins poured down along the stair; frame(t)
export function coinFall(g, n, { at, spread = 0.5, up = 3, rate = 0.5, r = 0.02, seed = 1, t0 = -1e9, t1 = 1e9 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#e2a23c', metalness: 1, roughness: 0.32, emissive: '#5a2a06', emissiveIntensity: 0.35 }), e = new THREE.CylinderGeometry(r, r, r * 0.16, 30), o = new THREE.InstancedMesh(e, m, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), one = new THREE.Vector3(); o.frustumCulled = false; o.castShadow = true; g.add(o);
  return (t, c = at) => { for (let i = 0; i < n; i++) { const q = hs(i, seed) + t * rate * (0.8 + 0.4 * hs(i, seed + 1)), f = Math.floor(q), u = q - f, born = t - u / rate, a = hs(i + f * 13, seed + 2) * 6.283, d = Math.sqrt(hs(i + f * 7, seed + 3)) * spread, k = born > t0 && born < t1 ? 1 : 0; P.set(c[0] + Math.cos(a) * d, c[1] + up * (1 - u * u * 1.0) - (u * u * up * 0.35), c[2] + Math.sin(a) * d); M.compose(P, Q.setFromEuler(E.set(t * (4 + 6 * hs(i, 5)) + i, i, t * (3 + 5 * hs(i, 6)))), one.setScalar(k)); o.setMatrixAt(i, M); } o.instanceMatrix.needsUpdate = true; };
}
