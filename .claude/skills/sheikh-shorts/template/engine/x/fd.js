// Writer D: rough stone slabs, book shelves, a phone page without readable text, spray at a sea rock.
import * as R from '../real.js';
import { THREE, rng, mix, clamp } from '../base.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// hand-laid stone block with broken edges; UVs in metres so the scan stays sharp. y = centre
export function slab(g, w, h, d, m, x, y, z, { seed = 1, amp = 0.018, ry = 0 } = {}) {
  const e = new THREE.BoxGeometry(w, h, d, Math.max(6, Math.round(w * 30)), Math.max(4, Math.round(h * 30)), Math.max(6, Math.round(d * 30)));
  const p = e.attributes.position, u = e.attributes.uv, n = e.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i), b = p.getY(i), c = p.getZ(i);
    if (Math.abs(n.getY(i)) > 0.5) u.setXY(i, a + seed * 0.37, c + seed * 0.71); else if (Math.abs(n.getX(i)) > 0.5) u.setXY(i, c + seed, b); else u.setXY(i, a + seed, b);
    const q = [a, b, c], half = [w / 2, h / 2, d / 2], near = q.map((v, k) => R.smooth(half[k] - 0.07, half[k], Math.abs(v)));
    const edge = clamp(near[0] + near[1] + near[2] - 1);
    const nz = (k) => R.fbm(a * 7 + seed * 3.1 + k * 11, c * 7 + b * 9 + k * 5, 4) - 0.5;
    p.setXYZ(i, a * (1 - edge * 0.05) + nz(0) * amp * 2, b - Math.sign(b) * edge * 0.022 + nz(1) * amp * 1.6, c * (1 - edge * 0.05) + nz(2) * amp * 2);
  }
  e.computeVertexNormals();
  const o = R.add(g, e, m, x, y, z); o.rotation.y = ry; return o;
}

const cvs = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };

// many old bound books on plank shelves. face = +1: spines look toward +X, -1: toward -X
export async function library(g) {
  const wood = await R.scan('dark_wood', 0.9, { color: '#8d6a4a', metalness: 0 });
  const [ln, la] = await Promise.all([R.tex('/assets/t/brown_leather_nor.jpg', false, 3), R.tex('/assets/t/brown_leather_arm.jpg', false, 3)]);
  const spine = cvs(128, 512, (q) => {
    const r = rng(7); q.fillStyle = '#c9bfb2'; q.fillRect(0, 0, 128, 512);
    for (let i = 0; i < 9000; i++) { q.fillStyle = r() < 0.5 ? 'rgba(40,20,8,.14)' : 'rgba(255,240,215,.12)'; q.fillRect(r() * 128, r() * 512, 1 + r() * 3, 1 + r() * 5); }
    for (const y of [34, 50, 128, 222, 380, 450, 468]) { q.fillStyle = '#3a2414'; q.fillRect(0, y - 5, 128, 4); q.fillStyle = '#ffdf9a'; q.fillRect(0, y, 128, 6); }
    q.fillStyle = '#4a2a1c'; q.fillRect(14, 140, 100, 72); q.strokeStyle = '#f2cf86'; q.lineWidth = 4; q.strokeRect(20, 146, 88, 60);
    const g2 = q.createLinearGradient(0, 0, 128, 0); g2.addColorStop(0, 'rgba(0,0,0,.55)'); g2.addColorStop(0.25, 'rgba(0,0,0,0)'); g2.addColorStop(0.75, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.55)'); q.fillStyle = g2; q.fillRect(0, 0, 128, 512);
  });
  const pages = cvs(128, 128, (q) => { q.fillStyle = '#d9c8a4'; q.fillRect(0, 0, 128, 128); const r = rng(3); for (let x = 0; x < 128; x += 2) { q.fillStyle = `rgba(90,62,30,${0.15 + r() * 0.35})`; q.fillRect(x, 0, 1, 128); } });
  const leather = (map) => new THREE.MeshPhysicalMaterial({ map, normalMap: ln, roughnessMap: la, roughness: 0.85, sheen: 0.15, color: '#ffffff' });
  const geo = new THREE.BoxGeometry(1, 1, 1, 8, 1, 8), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getX(i) > 0.49) p.setX(i, 0.5 + 0.09 * Math.cos(p.getZ(i) * Math.PI) - 0.02);
  geo.computeVertexNormals();
  const books = [], leaves = [], TONES = ['#6e2f1f', '#4a2a17', '#7a5328', '#2f3a2b', '#24303f', '#8b6a43', '#5a1d1a', '#3b2b20'];
  let seed = 11;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  const one = (x, y, z, th, h, d, face, tilt, r) => {
    Q.setFromEuler(E.set(tilt, face > 0 ? 0 : Math.PI, 0));
    const up = V(0, h / 2, 0).applyQuaternion(Q), pos = V(x, y, z).add(up);
    books.push({ m: new THREE.Matrix4().compose(pos, Q, V(d, h, th)), c: new THREE.Color(TONES[Math.floor(r() * TONES.length)]).multiplyScalar(0.8 + r() * 0.6) });
    leaves.push(new THREE.Matrix4().compose(pos.clone().add(V(-face * 0.008, 0.006, 0).applyQuaternion(new THREE.Quaternion())), Q, V(d * 0.86, h * 0.985, th * 0.78)));
  };
  return {
    one,
    // a case of shelves: front face at x, running z0 (near) to z1 (far)
    shelves(x, z0, z1, { face = 1, y = 0, rows = 6, rowH = 0.38, depth = 0.24, fill = 1, maxH = 0.33, frame = true } = {}) {
      const r = rng(seed++ * 97 + 3), len = z0 - z1, cx = x - face * depth / 2;
      if (frame) {
        for (let k = 0; k <= rows; k++) R.box(g, depth + 0.03, 0.035, len, wood, cx, y + 0.08 + k * rowH, (z0 + z1) / 2);
        for (let z = z0; z >= z1 - 0.01; z -= len / Math.max(1, Math.round(len / 1.1))) R.box(g, depth + 0.05, rows * rowH + 0.12, 0.05, wood, cx, y + (rows * rowH + 0.12) / 2, z);
        R.box(g, 0.03, rows * rowH + 0.1, len, wood, x - face * (depth + 0.01), y + (rows * rowH) / 2 + 0.05, (z0 + z1) / 2);
      }
      for (let k = 0; k < rows; k++) {
        let z = z0 - 0.05;
        while (z > z1 + 0.07) {
          const th = 0.028 + r() * r() * 0.05;
          if (r() > fill) { z -= th + 0.05 + r() * 0.12; continue; }
          const lean = r() < 0.04 ? 0.22 : 0, h = maxH * (0.68 + r() * 0.32);
          one(x - face * (0.09 + r() * 0.03), y + 0.098 + k * rowH, z - th / 2 - (lean ? 0.04 : 0), th, h, 0.15, face, lean, r);
          z -= th + 0.002 + (lean ? 0.09 : 0);
        }
      }
    },
    // flat stack of books on the floor
    stack(x, y, z, n, s = 7) {
      const r = rng(s * 131 + 1); let top = y;
      for (let i = 0; i < n; i++) {
        const th = 0.035 + r() * 0.04, w = 0.2 + r() * 0.07, d = 0.15 + r() * 0.04, a = (r() - 0.5) * 0.5;
        Q.setFromEuler(E.set(0, a, Math.PI / 2, 'YXZ'));
        books.push({ m: new THREE.Matrix4().compose(V(x, top + th / 2, z), Q, V(th, w, d)), c: new THREE.Color(TONES[Math.floor(r() * TONES.length)]) });
        leaves.push(new THREE.Matrix4().compose(V(x - 0.008 * Math.cos(a), top + th / 2, z), Q, V(th * 0.76, w * 0.985, d * 0.9)));
        top += th + 0.001;
      }
    },
    done() {
      const B = new THREE.InstancedMesh(geo, leather(spine), books.length), P = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshPhysicalMaterial({ map: pages, roughness: 0.9 }), leaves.length);
      books.forEach((b, i) => { B.setMatrixAt(i, b.m); B.setColorAt(i, b.c); }); leaves.forEach((m, i) => P.setMatrixAt(i, m));
      for (const o of [B, P]) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); }
    },
  };
}

// a phone showing a page of grey bars (no letters). frame(scroll 0..1)
export function phonePage(g) {
  const o = new THREE.Group(); g.add(o);
  const t = cvs(512, 2048, (q) => {
    const r = rng(5); q.fillStyle = '#d9dcd8'; q.fillRect(0, 0, 512, 2048);
    for (let y = 40; y < 2048;) {
      q.fillStyle = '#2f6b55'; q.beginPath(); q.arc(440, y + 30, 28, 0, 7); q.fill(); q.fillStyle = '#56605c'; q.fillRect(200, y + 14, 190, 16); q.fillStyle = '#9aa29e'; q.fillRect(280, y + 42, 110, 11); y += 90;
      const n = 4 + Math.floor(r() * 6);
      for (let i = 0; i < n; i++, y += 34) { let x = 476; while (x > 40) { const w = 20 + r() * 70; q.fillStyle = '#39403d'; q.fillRect(Math.max(40, x - w), y, Math.min(w, x - 40), 12); x -= w + 12; if (i === n - 1 && x < 250) break; } }
      y += 40; q.fillStyle = '#b4bab5'; q.fillRect(30, y, 452, 3); y += 36;
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 0.5);
  const shape = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; };
  R.add(o, new THREE.ExtrudeGeometry(shape(0.074, 0.152, 0.012), { depth: 0.006, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 3 }), new THREE.MeshPhysicalMaterial({ color: '#101114', roughness: 0.28, metalness: 0.6, clearcoat: 1 }), 0, 0, -0.006);
  const scr = R.add(o, new THREE.PlaneGeometry(0.067, 0.142), new THREE.MeshStandardMaterial({ color: 0, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.55, roughness: 0.15 }), 0, 0, 0.0018);
  scr.castShadow = false;
  o.scroll = (v) => { t.offset.y = -v; };
  return o;
}

// bursts of white water where waves hit a rock. points = [[x, z, phase]]
export function spray(g, points, { n = 70, h = 1.6 } = {}) {
  const b = R.bills(g, n * points.length, { map: R.puffMap(9), color: '#eef3f5' }), fr = (v) => v - Math.floor(v), r = rng(41), S = [...Array(n * points.length)].map(() => [r(), r(), r(), r()]);
  return (t, power = 1) => {
    points.forEach(([x, z, ph], k) => {
      for (let i = 0; i < n; i++) {
        const j = k * n + i, s = S[j], u = fr(t / 2.7 + ph + s[3] * 0.12), live = u < 0.55 ? u / 0.55 : 1, up = h * power * (0.35 + 0.65 * s[0]);
        b.P.set([x + (s[1] - 0.5) * (0.5 + 1.6 * live), up * 3.2 * live * (1 - live) + 0.05, z + (s[2] - 0.5) * (0.4 + 1.1 * live)], j * 3);
        b.D.set([0.09 + 0.42 * live * s[2], u < 0.55 ? 0.42 * Math.sin(live * Math.PI) * clamp(power) : 0, s[3] * 6.28, s[0]], j * 4);
      }
    });
    b.up();
  };
}
