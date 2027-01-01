import * as R from '../real.js';
import { THREE, mix, clamp } from '../base.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const bulge = (d, c, k, w) => k * Math.exp(-d.distanceToSquared(c) / w);

// point of the muscle for a unit direction: broad base, pointed apex leaning left, two atria on top
function surface(d) {
  const low = Math.max(0, -d.y);
  let r = 1 + bulge(d, V(0.75, 0.6, 0.1).normalize(), 0.16, 0.22) + bulge(d, V(-0.7, 0.62, 0.15).normalize(), 0.2, 0.2);
  r -= 0.075 * Math.exp(-(((d.x + 0.35 * d.y - 0.12) / 0.09) ** 2)) * Math.max(0, d.z);
  r -= 0.06 * Math.exp(-(((d.y - 0.34 - 0.15 * d.x) / 0.08) ** 2));
  r += 0.06 * (R.fbm(d.x * 3 + 4, d.y * 3 + d.z * 2, 4) - 0.5) + 0.018 * (R.fbm(d.x * 14 + 1, d.y * 14 + d.z * 11, 3) - 0.5);
  return V(d.x * r * (1 - 0.62 * low ** 1.7) + 0.55 * low ** 2.1, d.y * r * (1 + 0.28 * low ** 2), d.z * r * 0.78 * (1 - 0.5 * low ** 1.6));
}

/* a real heart. frame(t, { spots: 0..1 black stain, light: 0..1 glow from within, beat: strength }) */
export function heart(g, { x = 0, y = 0, z = 0, s = 0.12, tone = '#ded2c6', seed = 3 } = {}) {
  const o = new THREE.Group(), body = new THREE.Group(); o.position.set(x, y, z); o.scale.setScalar(s); o.add(body); g.add(o);
  const geo = new THREE.SphereGeometry(1, 180, 140), p = geo.attributes.position, stain = new Float32Array(p.count), shade = new Float32Array(p.count), fibre = new Float32Array(p.count), col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const d = V(p.getX(i), p.getY(i), p.getZ(i)).normalize(), q = surface(d);
    p.setXYZ(i, q.x, q.y, q.z);
    const n = R.fbm(d.x * 2.6 + seed, d.y * 2.6 + d.z * 2.1, 5);
    stain[i] = n + 0.22 * (R.fbm(d.x * 9 + 7, d.z * 9 + d.y * 5, 3) - 0.5);
    shade[i] = R.fbm(d.x * 11 + 2, d.y * 4 + d.z * 11, 4);
    fibre[i] = Math.sin((d.x * 1.1 + d.y * 0.7) * 46 + 5 * R.fbm(d.x * 4, d.y * 4 + d.z * 3, 3)) * 0.5 + 0.1;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const grain = new THREE.CanvasTexture((() => { const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n; const q = cv.getContext('2d'), im = q.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = 255 * R.fbm(i / 9 + 3, j / 9 + i / 40, 4); im.data.set([v, v, v, 255], (j * n + i) * 4); } q.putImageData(im, 0, 0); return cv; })());
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.repeat.set(5, 4);
  const flesh = new THREE.MeshPhysicalMaterial({ bumpMap: grain, bumpScale: 3, vertexColors: true, roughness: 0.3, clearcoat: 0.55, clearcoatRoughness: 0.32, sheen: 0.4, sheenColor: '#ffd8c8', emissive: '#ffc890', emissiveIntensity: 0 });
  const muscle = new THREE.Mesh(geo, flesh); muscle.castShadow = muscle.receiveShadow = true; body.add(muscle);
  const pipe = new THREE.MeshPhysicalMaterial({ color: '#c79a8c', bumpMap: grain, bumpScale: 2.6, roughness: 0.46, clearcoat: 0.4, clearcoatRoughness: 0.35, side: THREE.DoubleSide });
  const tube = (pts, radius, m = pipe, seg = 80) => { const c = new THREE.CatmullRomCurve3(pts), t = new THREE.Mesh(new THREE.TubeGeometry(c, seg, radius, 20), m); t.castShadow = true; body.add(t); return t; };
  const mouth = (at, radius, dir) => { const r = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.14, 12, 32), pipe); r.position.copy(at); r.lookAt(at.clone().add(dir)); body.add(r); };
  tube([V(0.05, 0.75, 0), V(0.12, 1.3, 0.05), V(-0.05, 1.62, 0), V(-0.45, 1.6, -0.15), V(-0.62, 1.15, -0.3)], 0.23);
  for (const [a, b] of [[V(0.1, 1.58, 0.02), V(0.2, 2.0, 0.04)], [V(-0.16, 1.68, -0.02), V(-0.17, 2.08, -0.02)], [V(-0.4, 1.68, -0.1), V(-0.56, 2.0, -0.12)]]) { tube([a, a.clone().lerp(b, 0.5), b], 0.085); mouth(b, 0.085, b.clone().sub(a)); }
  tube([V(-0.12, 0.62, 0.42), V(0.0, 1.05, 0.42), V(0.35, 1.3, 0.2), V(0.72, 1.32, 0)], 0.19); mouth(V(0.72, 1.32, 0), 0.19, V(1, 0, -0.4));
  tube([V(-0.68, 0.5, -0.05), V(-0.78, 1.05, -0.08), V(-0.8, 1.55, -0.1)], 0.15); mouth(V(-0.8, 1.55, -0.1), 0.15, V(0, 1, 0));
  const vein = new THREE.MeshPhysicalMaterial({ color: '#7d4a48', roughness: 0.35, clearcoat: 0.6 });
  const skinPoint = (dx, dy) => { const d = V(dx, dy, Math.sqrt(Math.max(0.05, 1 - dx * dx - dy * dy))).normalize(); return surface(d).multiplyScalar(1.008); };
  const path = (list, radius) => tube(list.map(([a, b]) => skinPoint(a, b)), radius, vein, 120);
  path([[-0.02, 0.5], [0.02, 0.28], [0.1, 0.02], [0.08, -0.3], [0.16, -0.58], [0.14, -0.8]], 0.028);
  path([[0.02, 0.26], [0.25, 0.14], [0.42, -0.08], [0.5, -0.32]], 0.017);
  path([[0.09, -0.06], [-0.12, -0.2], [-0.24, -0.42]], 0.013);
  path([[0.1, -0.34], [0.34, -0.45], [0.4, -0.62]], 0.011);
  path([[-0.1, 0.45], [-0.45, 0.3], [-0.68, 0.06], [-0.72, -0.2]], 0.022);
  path([[-0.45, 0.3], [-0.42, 0.02], [-0.45, -0.26]], 0.013);
  for (let k = 0; k < 34; k++) { let a = 1.3 * (R.vn(k, 2) - 0.5), b = 1.1 * (R.vn(k, 7) - 0.55); path([0, 1, 2, 3].map((j) => [a + j * 0.055 * Math.sin(k) + 0.02 * Math.sin(j * 3 + k), b - j * 0.06]), 0.0045); }
  const clean = new THREE.Color(tone), rose = new THREE.Color('#a8584c'), dark = new THREE.Color('#020102'), c = new THREE.Color();
  let last = -1;
  const paint = (k) => {
    if (Math.abs(k - last) < 0.002) return;
    last = k;
    for (let i = 0; i < p.count; i++) {
      const b = clamp((stain[i] - mix(0.74, 0.28, k)) * 14);
      c.copy(clean).lerp(rose, clamp(0.25 + 1.5 * (shade[i] - 0.42) + 0.1 * fibre[i])).multiplyScalar(0.5 + 0.75 * shade[i]).lerp(dark, k <= 0 ? 0 : b);
      col.set([c.r, c.g, c.b], i * 3);
    }
    geo.attributes.color.needsUpdate = true;
    pipe.color.set('#c79a8c').lerp(dark, Math.max(0, k - 0.6) * 1.8);
  };
  paint(0);
  return { group: o, frame(t, { spots = 0, light = 0, beat = 1 } = {}) {
    const u = (t * 1.15) % 1, pulse = Math.exp(-(((u - 0.1) / 0.07) ** 2)) + 0.6 * Math.exp(-(((u - 0.36) / 0.07) ** 2));
    body.scale.setScalar(1 + 0.045 * beat * pulse);
    paint(spots);
    flesh.emissiveIntensity = 0.55 * light;
  } };
}

const ramped = (v, t) => (typeof v === 'function' ? v(t) : v);
// close study of the heart on black; spots, light, smoke and beat may be values or (t) => value
export function heartShot(at, { spots = 0, light = 0, smoke = 0, beat = 1 } = {}) {
  return { at, sky: 'kloofendal_43d_clear_puresky', bg: '#0c0807', env: 0.25, exp: 1.2, lens: 0.004, bloom: 0.08, fog: null, sun: { az: -140, el: 30, power: 4, color: '#ffd0a0', area: 1 },
    async build(g) {
      const h = heart(g, { y: 0.02 });
      R.lamp(g, 0.4, 0.2, 0.4, { power: 1.2, far: 3, color: '#ffc090' }); R.lamp(g, -0.5, 0.1, 0.2, { power: 0.6, far: 3, color: '#a0b8ff' });
      const dust = R.dust(g, 80, 0.003, [0.8, 0.8, 0.5], [0, 0, 0]), n = 60, b = R.bills(g, n, { map: R.puffMap(4), color: '#171012' });
      return { frame(t) {
        h.frame(t, { spots: ramped(spots, t), light: ramped(light, t), beat: ramped(beat, t) });
        const k = ramped(smoke, t);
        for (let i = 0; i < n; i++) { const a = i * 2.4 + t * 0.5, u = (t * 0.22 + i / n) % 1, r = 0.19 - 0.06 * k + 0.05 * R.vn(i, 3); b.P.set([r * Math.sin(a), -0.2 + 0.4 * u, 0.09 * Math.cos(a) - 0.02], i * 3); b.D.set([0.11, 0.75 * k * Math.sin(Math.PI * u), a, 0], i * 4); }
        b.up(); dust(t);
      } };
    },
    cam: (t, l, p) => [mix(0.14, -0.02, p), 0.08, mix(1.42, 1.18, p), 0, -0.02, 0, 34] };
}
