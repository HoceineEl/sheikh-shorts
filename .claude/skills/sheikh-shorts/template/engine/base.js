import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { surface } from './cinema.js';
export { THREE };
export const [W, H] = [1080, 1920];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ramp = (t, a, d) => clamp((t - a) / d);
export const out = (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
export const inOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const back = (p) => 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
export const mix = (a, b, p) => a + (b - a) * p;
export const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const cache = new Map();
export const mat = (color, roughness = 0.62, metalness = 0) => {
  const k = `${color}-${roughness}-${metalness}`;
  if (!cache.has(k)) cache.set(k, metalness > 0.1 || roughness < 0.5 ? new THREE.MeshStandardMaterial({ color, roughness, metalness }) : surface(new THREE.MeshStandardMaterial({ color, roughness, metalness }), roughness > 0.88 ? { scale: 2.2, tone: 0.34, bump: 0.05 } : { scale: 3, tone: 0.36, bump: 0.02, stretch: [1, 7, 7] }));
  return cache.get(k);
};
export function mesh(geometry, material, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, typeof material === 'object' ? material : mat(material));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent?.add(m);
  return m;
}
export const ball = (p, r, c, x, y, z, sx = 1, sy = 1, sz = 1) => {
  const m = mesh(new THREE.SphereGeometry(r, 40, 28), c, p, x, y, z);
  m.scale.set(sx, sy, sz);
  return m;
};
export const slab = (p, w, h, d, c, x = 0, y = 0, z = 0, r = 0.06) => mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), c, p, x, y, z);
export const cyl = (p, r1, r2, h, c, x = 0, y = 0, z = 0) => mesh(new THREE.CylinderGeometry(r1, r2, h, 40), c, p, x, y, z);
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d', { willReadFrequently: w * h > 1e6 }), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function sign(p, w, h, label, { bg = '#fff', fg = '#0b1220', size = 0.42, weight = 800, x = 0, y = 0, z = 0, lines } = {}) {
  const k = 300;
  const rows = lines ?? String(label).split('\n');
  const tex = canvasTex(w * k, h * k, (g, cw, ch) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, cw, ch);
    let px = size * k;
    g.font = `${weight} ${px}px Geist`;
    const widest = Math.max(...rows.map((r) => g.measureText(r).width));
    px *= Math.min(1, (cw * 0.88) / widest);
    g.font = `${weight} ${px}px Geist`;
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    rows.forEach((r, i) => g.fillText(r, cw / 2, ch / 2 + (i - (rows.length - 1) / 2) * px * 1.08 + px * 0.04));
  });
  const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), p, x, y, z);
  m.castShadow = false;
  return m;
}
export function extrude(p, draw, depth, c, bevel = 0.05) {
  const s = new THREE.Shape();
  draw(s);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24 });
  g.translate(0, 0, -depth / 2);
  return mesh(g, c, p);
}
export function limb(parent, material, rings = 18, sides = 12) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array((rings + 1) * (sides + 1) * 3);
  const index = [];
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) {
    const a = i * (sides + 1) + j;
    index.push(a, a + sides + 1, a + 1, a + 1, a + sides + 1, a + sides + 2);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(index);
  const uv = new Float32Array((rings + 1) * (sides + 1) * 2); for (let i = 0; i <= rings; i++) for (let j = 0; j <= sides; j++) uv.set([(j / sides) * 0.4, (i / rings) * 1.1], (i * (sides + 1) + j) * 2);
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const m = mesh(g, material, parent);
  m.frustumCulled = false;
  const v = new THREE.Vector3(), t = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3();
  m.shape = (points, r0, r1) => {
    const curve = points.length === 3 ? new THREE.QuadraticBezierCurve3(points[0], points[1].clone().multiplyScalar(2).sub(points[0].clone().add(points[2]).multiplyScalar(0.5)), points[2]) : new THREE.CatmullRomCurve3(points);
    curve.getTangent(0.01, t);
    n.set(Math.abs(t.x) < 0.6 ? 1 : 0, 0, Math.abs(t.x) < 0.6 ? 0 : 1);
    for (let i = 0; i <= rings; i++) {
      const u = i / rings;
      curve.getPoint(u, v);
      curve.getTangent(u, t);
      b.crossVectors(t, n).normalize();
      n.crossVectors(b, t).normalize();
      const cap = i === 0 || i === rings ? 0.02 : i === rings - 1 || i === 1 ? 0.8 : 1;
      const r = mix(r0, r1, u) * cap;
      for (let j = 0; j <= sides; j++) {
        const a = (j / sides) * Math.PI * 2;
        const k = (i * (sides + 1) + j) * 3;
        pos[k] = v.x + (b.x * Math.cos(a) + n.x * Math.sin(a)) * r;
        pos[k + 1] = v.y + (b.y * Math.cos(a) + n.y * Math.sin(a)) * r;
        pos[k + 2] = v.z + (b.z * Math.cos(a) + n.z * Math.sin(a)) * r;
      }
    }
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
  };
  return m;
}
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const QUAD = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export function finish(renderer, scene, w = W, h = H) {
  const hw = w >> 1, hh = h >> 1, depth = new THREE.DepthTexture(hw, hh, THREE.FloatType);
  const first = new THREE.WebGLRenderTarget(hw, hh, { depthTexture: depth }), raw = new THREE.WebGLRenderTarget(hw, hh), soft = new THREE.WebGLRenderTarget(hw, hh);
  const pass = (fragmentShader, uniforms, extra = {}) => { const sc = new THREE.Scene(), m = new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); return { sc, u: m.uniforms }; };
  const inv = new THREE.Matrix4(), proj = new THREE.Matrix4();
  const ao = pass(`varying vec2 vUv; uniform sampler2D d; uniform mat4 inv, proj; uniform vec2 px;
    vec3 at(vec2 u){ vec4 p = inv * vec4(vec3(u, texture2D(d, u).r) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ float z = texture2D(d, vUv).r; if (z > 0.99999) { gl_FragColor = vec4(1.0); return; }
      vec3 p = at(vUv), r = at(vUv + vec2(px.x, 0.0)) - p, l = p - at(vUv - vec2(px.x, 0.0)), t = at(vUv + vec2(0.0, px.y)) - p, b = p - at(vUv - vec2(0.0, px.y));
      vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b)); float turn = hash(gl_FragCoord.xy) * 6.283, sum = 0.0;
      for (int i = 0; i < 28; i++) { float k = (float(i) + 0.5) / 28.0, a = float(i) * 2.39996 + turn, R = i % 2 == 0 ? 0.2 : 0.62; float up = 1.0 - k * 0.92; vec3 q = vec3(cos(a) * sqrt(1.0 - up * up), sin(a) * sqrt(1.0 - up * up), up);
        vec3 tx = normalize(abs(n.y) < 0.9 ? cross(n, vec3(0.0, 1.0, 0.0)) : cross(n, vec3(1.0, 0.0, 0.0))), ty = cross(n, tx); vec3 s = p + n * 0.012 + (tx * q.x + ty * q.y + n * q.z) * R * (0.25 + 0.75 * hash(vec2(k, turn)));
        vec4 c = proj * vec4(s, 1.0); vec2 u = c.xy / c.w * 0.5 + 0.5; float zz = at(u).z, gap = zz - s.z; sum += step(0.012, gap) * smoothstep(0.0, 1.0, R * 1.6 / max(abs(p.z - zz), 0.001)); }
      gl_FragColor = vec4(vec3(1.0 - sum / 28.0), 1.0); }`, { d: { value: depth }, inv: { value: inv }, proj: { value: proj }, px: { value: new THREE.Vector2(1 / hw, 1 / hh) } });
  const BLUR = (last) => `varying vec2 vUv; uniform sampler2D a, d; uniform vec2 dir; uniform mat4 inv; float z(vec2 u){ vec4 p = inv * vec4(vec3(u, texture2D(d, u).r) * 2.0 - 1.0, 1.0); return p.z / p.w; }
    void main(){ float c = z(vUv), s = 0.0, w = 0.0; for (int i = -5; i <= 5; i++) { vec2 u = vUv + dir * float(i); float k = exp(-float(i * i) * 0.06) * exp(-abs(z(u) - c) * 9.0); s += texture2D(a, u).r * k; w += k; } float o = s / w; ${last ? 'o = pow(clamp(o * 1.12, 0.0, 1.0), 1.55); gl_FragColor = vec4(mix(vec3(0.2, 0.17, 0.26), vec3(1.0), o), 1.0);' : 'gl_FragColor = vec4(vec3(o), 1.0);'} }`;
  const b1 = pass(BLUR(false), { a: { value: raw.texture }, d: { value: depth }, inv: { value: inv }, dir: { value: new THREE.Vector2(1.5 / hw, 0) } });
  const b2 = pass(BLUR(true), { a: { value: soft.texture }, d: { value: depth }, inv: { value: inv }, dir: { value: new THREE.Vector2(0, 1.5 / hh) } }, { blending: THREE.MultiplyBlending, transparent: true, premultipliedAlpha: true });
  const flat = new THREE.Camera();
  return (camera) => {
    renderer.autoClear = true; renderer.setRenderTarget(null); renderer.render(scene, camera);
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(first); renderer.render(scene, camera);
    inv.copy(camera.projectionMatrixInverse); proj.copy(camera.projectionMatrix);
    renderer.setRenderTarget(raw); renderer.render(ao.sc, flat); renderer.setRenderTarget(soft); renderer.render(b1.sc, flat);
    renderer.setRenderTarget(null); renderer.autoClear = false; renderer.render(b2.sc, flat); renderer.autoClear = true;
    renderer.shadowMap.autoUpdate = true;
  };
}
export function studio() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.8;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xfff0dc, 2.6);
  key.position.set(-4, 8, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 9, bottom: -5 });
  key.shadow.radius = 7;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  const rim = new THREE.DirectionalLight(0x9be8ff, 1.3);
  rim.position.set(6, 5, -5);
  const spot = new THREE.SpotLight(0xffe2b0, 0, 30, 0.42, 0.6, 1);
  spot.position.set(0, 9, 3);
  spot.target.position.set(0, 0.5, 0);
  scene.add(key, rim, spot, spot.target);
  return { renderer, scene, key, rim, spot };
}
