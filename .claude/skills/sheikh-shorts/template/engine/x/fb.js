// helpers for the films zawja, ghadd, qiyam
import * as R from '../real.js';
import { THREE, mix, ramp } from '../base.js';

// one smooth camera path through timed keys [t, x, y, z, lookX, lookY, lookZ, fov]; no overshoot between keys
export function path(keys) {
  const n = keys.length, C = keys[0].length;
  const M = keys.map((k, i) => Array.from({ length: C }, (_, c) => {
    if (c === 0 || i === 0 || i === n - 1) return 0;
    const a = (k[c] - keys[i - 1][c]) / (k[0] - keys[i - 1][0]), b = (keys[i + 1][c] - k[c]) / (keys[i + 1][0] - k[0]);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  }));
  return (t) => {
    let i = 0; while (i < n - 2 && t >= keys[i + 1][0]) i++;
    const A = keys[i], B = keys[i + 1], h = B[0] - A[0], u = Math.min(1, Math.max(0, (t - A[0]) / h)), u2 = u * u, u3 = u2 * u;
    return A.slice(1).map((_, j) => { const c = j + 1; return (2 * u3 - 3 * u2 + 1) * A[c] + (u3 - 2 * u2 + u) * h * M[i][c] + (-2 * u3 + 3 * u2) * B[c] + (u3 - u2) * h * M[i + 1][c]; });
  };
}
// soft dawn light rising from the horizon over a night sky. set(k) 0..1
export function dawnDome(g, { r = 190, low = [1.1, 0.5, 0.24], high = [0.1, 0.16, 0.34] } = {}) {
  const u = { k: { value: 0 }, lo: { value: new THREE.Vector3(...low) }, hi: { value: new THREE.Vector3(...high) } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform float k;uniform vec3 lo,hi;void main(){float h=max(0.,normalize(p).y);float a=k*(1.-smoothstep(.02,.75,h));gl_FragColor=vec4(mix(lo*k,hi,smoothstep(0.,.3,h)),a);}' });
  const o = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), m); o.frustumCulled = false; o.renderOrder = -1; g.add(o);
  return (k) => { u.k.value = k; };
}
// thread of honey from a tipped wooden spoon into a clay bowl. frame(t)
export async function honeyBowl(g, x, y, z) {
  const clay = await R.scan('clay_plaster', 6, { color: '#c98a5e', metalness: 0, side: THREE.DoubleSide });
  R.lathe(g, [[0, 0], [0.055, 0], [0.062, 0.006], [0.098, 0.04], [0.112, 0.07], [0.106, 0.074], [0.098, 0.068], [0.084, 0.04], [0.05, 0.016], [0, 0.014]], clay, x, y, z, 80);
  const honey = new THREE.MeshPhysicalMaterial({ color: '#b8660a', roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, emissive: '#5a2a00', emissiveIntensity: 0.45, ior: 1.5 });
  const top = y + 0.052;
  const e = new THREE.CircleGeometry(0.0925, 90, 0).rotateX(-Math.PI / 2), p = e.attributes.position, base = p.array.slice();
  const pool = R.add(g, e, honey, x, top, z);
  const thread = new THREE.Mesh(new THREE.BufferGeometry(), honey); thread.castShadow = true; thread.frustumCulled = false; g.add(thread);
  const spoon = await R.put(g, 'wooden_spoon', { x: 0, y: 0, z: 0 });
  const bx = new THREE.Box3().setFromObject(spoon), size = bx.getSize(new THREE.Vector3()), cen = bx.getCenter(new THREE.Vector3());
  const holder = new THREE.Group(), inner = new THREE.Group(); g.add(holder); holder.add(inner); inner.add(spoon); spoon.position.sub(cen);
  const long = size.x > size.z ? 'x' : 'z', len = Math.max(size.x, size.z);
  if (long === 'z') inner.rotation.y = Math.PI / 2;
  // bowl of the spoon sits over the honey, handle rises to the right
  holder.position.set(x + len * 0.42, y + 0.235, z); holder.rotation.z = 0.36;
  const drop = new THREE.Vector3(x + 0.006, y + 0.2, z);
  R.add(g, new THREE.SphereGeometry(0.017, 32, 20).scale(1.3, 0.55, 1), honey, drop.x, drop.y + 0.004, drop.z);
  return (t) => {
    const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, yy = mix(drop.y, top, u), w = 0.0035 * u * Math.sin(t * 2.3 + u * 7); pts.push(new THREE.Vector3(drop.x + w, yy, z + 0.6 * w * Math.cos(t * 1.7 + u * 5))); }
    const c = new THREE.CatmullRomCurve3(pts), tube = new THREE.TubeGeometry(c, 80, 1, 14, false), q = tube.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i <= 80; i++) { const u = i / 80, cp = c.getPointAt(u), rr = mix(0.0062, 0.0026, Math.min(1, u * 1.5)) + 0.0045 * Math.max(0, u - 0.9) * 10 * 0.6 + 0.0007 * Math.sin(u * 30 - t * 9); for (let j = 0; j <= 14; j++) { const k = i * 15 + j; v.fromBufferAttribute(q, k).sub(cp).multiplyScalar(rr).add(cp); q.setXYZ(k, v.x, v.y, v.z); } }
    tube.computeVertexNormals(); thread.geometry.dispose(); thread.geometry = tube;
    for (let i = 0; i < p.count; i++) { const a = base[i * 3], b = base[i * 3 + 2], d = Math.hypot(a - 0.006, b); p.setY(i, 0.0045 * Math.exp(-d * 45) * (1 + Math.sin(d * 420 - t * 7) * 0.5) + 0.0012 * Math.sin(d * 260 - t * 5) * Math.exp(-d * 22)); }
    p.needsUpdate = true; e.computeVertexNormals();
  };
}
// a clay jar with a jagged crack and a slow dark drip is not needed: broken pieces and a wet stain
export function stain(g, x, y, z, r, color = '#1c120a', alpha = 0.6) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'), im = q.createImageData(512, 512);
  for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const u = i / 256 - 1, v = j / 256 - 1, d = Math.hypot(u, v) + 0.55 * (R.fbm(i / 60 + 3, j / 60, 5) - 0.5); const a = 255 * (1 - R.smooth(0.6, 0.78, d)); im.data.set([255, 255, 255, a], (j * 512 + i) * 4); }
  q.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c);
  const m = new THREE.MeshPhysicalMaterial({ color, alphaMap: null, map: t, transparent: true, opacity: alpha, roughness: 0.08, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), m); o.position.set(x, y, z); o.receiveShadow = true; g.add(o); return o;
}
export { ramp };
