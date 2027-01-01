import * as R from '../real.js';
import { THREE, mix, clamp } from '../base.js';
import { face } from '../face.js';
import { foot, loadFoot } from './crisp.js';

/* finer robed man, same call and same pose() as R.person; used when a film sets `fine: true`.
   Plain head by rule. Hip at 0.93, shoulders at 1.40, crown at 1.78 m. */
const { V3, loft, add, fabric, hand, skin } = R;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2, bell = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
const drift = (t, f, s) => (R.vn(t * f + s * 13.7, s * 3.1) - 0.5) * 2;
const ridge = (x) => 1 - 2 * Math.abs(Math.sin(x)) ** 0.75;
// cloth folds: few deep, some middling, many small, wandering as they run
const drape = (a, y, s, t) => { const w = a + 0.28 * Math.sin(y * 2.7 + s) + 0.09 * Math.sin(y * 8 + s * 2 + a * 3); return 0.5 * ridge(w * 3.5 + s) * (0.6 + 0.4 * Math.sin(a * 2 + s * 5)) + 0.34 * ridge(w * 6.5 + s * 1.7 + t * 0.35) + 0.15 * Math.sin(w * 17 + s * 3 + y * 5) + 0.07 * Math.sin(w * 31 + y * 11 + s); };

// height above the hip, half width, half depth, how far the spine pushes it back
const TOR = [[-0.05, 0.184, 0.148, 0], [0.04, 0.188, 0.148, 0.004], [0.14, 0.189, 0.144, 0.004], [0.28, 0.207, 0.148, -0.008], [0.38, 0.221, 0.148, -0.02], [0.44, 0.224, 0.138, -0.026], [0.485, 0.204, 0.12, -0.026], [0.53, 0.142, 0.098, -0.02], [0.562, 0.086, 0.08, -0.012], [0.59, 0.07, 0.074, -0.008], [0.612, 0.067, 0.071, -0.006]];
const torAt = (s) => { let i = 0; while (i < TOR.length - 2 && s > TOR[i + 1][0]) i++; const a = TOR[i], b = TOR[i + 1], p = clamp((s - a[0]) / (b[0] - a[0])); return [1, 2, 3].map((k) => mix(a[k], b[k], p)); };

// one leg over a stride: planted and sliding straight back, then lifted and swung through
const gait = (ph) => { const c = (((ph / TAU) % 1) + 1) % 1, st = 0.6; if (c < st) { const u = c / st; return { z: 1 - 2 * u, lift: 0, roll: 0.3 * smooth(0.16, 0, u) * -1 + 0.62 * smooth(0.68, 1, u) }; } const u = (c - st) / (1 - st); return { z: -Math.cos(u * Math.PI), lift: Math.sin(u * Math.PI) ** 1.2, roll: mix(0.62, -0.3, smooth(0, 0.85, u)) }; };

function footOn(body, sk, bare, i) {
  const f = new THREE.Group(), e = new THREE.SphereGeometry(1, 36, 22), p = e.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), toe = smooth(0.62, 0.98, z); p.setXYZ(i, x * mix(0.034, 0.047, smooth(-0.6, 0.45, z)) * (1 + 0.05 * toe * Math.sin(x * 14)), y < 0 ? y * 0.02 : y * mix(0.082, 0.024, smooth(-0.45, 0.62, z)), z * 0.132 + 0.05); }
  if (R.isCrisp()) f.add(foot(sk, i ? -1 : 1)); else { e.computeVertexNormals(); add(f, e, sk, 0, 0.045, 0); }
  if (!bare) { const m = new THREE.MeshStandardMaterial({ color: 0x3a2415, roughness: 0.8 }), sole = add(f, new THREE.CylinderGeometry(1, 1, 0.018, 36), m, 0, 0.017, 0.05), strap = add(f, new THREE.TorusGeometry(0.044, 0.008, 10, 26, Math.PI), m, 0, 0.04, 0.09); sole.scale.set(0.05, 1, 0.14); strap.scale.y = 0.85; }
  add(f, new THREE.CylinderGeometry(0.041, 0.034, 0.26, 18), sk, 0, 0.17, -0.012);
  body.add(f); return f;
}

function headOn(hd, fc, { sk, hairColor, hair }) {
  if (hair) for (const s of [-1, 1]) {
    const ear = new THREE.Group(); hd.add(ear); ear.position.set(s * 0.0765, 0.13, -0.012); ear.rotation.set(0.12, s * 0.42, 0);
    const shell = add(ear, new THREE.SphereGeometry(1, 20, 16), sk); shell.scale.set(0.008, 0.032, 0.019);
    const rim = add(ear, new THREE.TorusGeometry(0.0225, 0.0045, 10, 26, Math.PI * 1.45), sk); rim.rotation.set(0, Math.PI / 2, 0.9); rim.scale.set(0.76, 1.32, 1);
    const lobe = add(ear, new THREE.SphereGeometry(0.0085, 12, 10), sk, 0, -0.028, 0.002); lobe.scale.set(0.7, 1, 1);
  }
  if (!hair) return;
  const e = new THREE.SphereGeometry(1, 72, 52), p = e.attributes.position, keep = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); keep.push(y > mix(-0.5, 0.36, smooth(-0.75, 0.6, z)) - 0.16 * bell(x, 0, 0.45) * smooth(0, -0.6, z) + 0.03 * Math.sin(x * 60 + z * 40)); const n = 1.035 + 0.02 * R.fbm(x * 9 + 4, y * 9 + z * 7, 3); p.setXYZ(i, x * 0.0775 * n, y * 0.117 * n, z * (z > 0 ? 0.086 : 0.1) * n); }
  const ix = e.index.array, out = []; for (let i = 0; i < ix.length; i += 3) if (keep[ix[i]] && keep[ix[i + 1]] && keep[ix[i + 2]]) out.push(ix[i], ix[i + 1], ix[i + 2]);
  e.setIndex(out); e.computeVertexNormals();
  add(hd, e, new THREE.MeshPhysicalMaterial({ color: hairColor, roughness: 0.92, sheen: 0.25, sheenColor: '#6a5a50' }), 0, 0.134, -0.004);
}

export async function person(g, opt = {}) {
  const { robe = '#d8c7a4', cloth = 'rough_linen', head = 'hood', headColor, who = 'man', height = 1.78, seed = 1, detail = 0.35, band = '#15110e', sash, cover, barefoot = false, skinColor = { young: '#a97b5e', man: '#a0745a', lean: '#96694e', broad: '#ab8064', old: '#9e755a', dark: '#5d3a28' }[who] ?? '#a0745a' } = opt;
  if (R.isCrisp()) await loadFoot(); const hi = detail >= 0.6, S = seed * 1.7, wide = { broad: 1.07, lean: 0.95, young: 0.97 }[who] ?? 1;
  const root = new THREE.Group(), body = new THREE.Group(), up = new THREE.Group(), hd = new THREE.Group();
  g.add(root); root.add(body); body.scale.setScalar(height / 1.78); body.add(up);
  const cm = await fabric(robe, cloth), hm = headColor ? await fabric(head === 'hood' ? '#' + new THREE.Color(headColor).lerp(new THREE.Color('#c4b698'), 0.65).getHexString() : headColor, cloth === 'rough_linen' ? 'cotton_jersey' : cloth, 1.2, head === 'bare' ? 0.3 : 0.8) : cm, sk = skin(skinColor);
  const skirt = loft(body, hi ? 52 : 34, hi ? 168 : 112, cm), torso = loft(up, hi ? 44 : 28, hi ? 144 : 104, cm), hands = [await hand(up, 'left', sk), await hand(up, 'right', sk)], arms = [0, 1].map(() => loft(up, hi ? 40 : 28, hi ? 44 : 32, cm));
  up.add(hd); hd.position.set(0, 0.592, -0.004);
  const belt = sash && loft(up, 18, 112, await fabric(sash, 'cotton_jersey', 2)), feet = [0, 1].map((i) => footOn(body, sk, barefoot, i));
  const neck = loft(hd, 14, 40, sk); neck.shape((u, v) => { const a = v * TAU, y = mix(-0.075, 0.085, u), r = mix(0.066, 0.053, smooth(0, 0.6, u)); return [Math.cos(a) * r * (1 + 0.1 * smooth(0.4, 0, u)), y, Math.sin(a) * r * 1.06 - 0.012 - 0.01 * u, v, u]; });
  const collar = loft(up, 8, 72, cm);
  collar.shape((u, v) => { const a = v * TAU, q = Math.sin(a), c = Math.cos(u * TAU), n = Math.sin(u * TAU); return [Math.cos(a) * (0.07 + 0.006 * c), 0.6 + 0.017 * n - 0.014 * q, q * (0.074 + 0.006 * c) - 0.008, v, u * 0.05]; });
  const fc = await face(hd, { who, cover }); fc.position.set(0, 0.138, -0.052); if (fc.skin && !cover) fc.skin.material.color.set(skinColor);
  const bareHead = head === 'bare';
  headOn(hd, fc, { sk, hair: bareHead || head === 'turban', hairColor: who === 'old' ? '#8a8480' : '#1a1512' });

  let cape;
  if (head === 'ghutra' || head === 'hood') {
    cape = loft(up, hi ? 58 : 40, hi ? 150 : 104, hm, { open: true });
    const M = new THREE.Matrix4(), E = new THREE.Euler(), P = V3(), Q = V3(), shawl = head === 'hood', gap = shawl ? 0.5 : 0.6;
    cape.fit = (t, w, o) => { M.makeRotationFromEuler(E.set(o.nod, o.look, o.tilt)); const sL = Math.sin(o.lean), cL = Math.cos(o.lean); cape.shape((u, v) => {
      const gp = gap * smooth(0.16, 0.3, u), a = mix(gp, TAU - gp, v) + Math.PI / 2, s = Math.sin(a), c = Math.cos(a), edge = Math.min(v, 1 - v), back = Math.max(0, -s);
      const top = 0.3, k = Math.max(0, (u - top) / (1 - top));
      if (u <= top) { const e = (u / top) * Math.PI * 0.5, dent = 0.004 * drape(a, 0, S, 0) * Math.sin(e); P.set(c * (0.091 * Math.sin(e) ** 0.86 + dent), 0.135 + 0.129 * Math.cos(e) ** 0.86, s * (0.112 * Math.sin(e) ** 0.86 + dent) - 0.004); }
      const f = drape(a, k * 0.8, S, t * 0.4);
      if (k > 0) {
        const len = 0.42 + 0.12 * back ** 3 - 0.05 * smooth(0.3, 0, edge) * (1 - back) + 0.012 * Math.sin(a * 5 + S), drop = k * len, y = 0.135 - drop;
        const rx = mix(0.091, 0.252, smooth(0, 1, clamp(drop / 0.29) ** 0.86)), rz = mix(0.112, 0.194, smooth(0, 1, clamp(drop / 0.27))), nape = -0.02 * bell(drop, 0.13, 0.06) * back;
        const deep = 0.024 * smooth(0.02, 0.5, k) * Math.max(-0.35, f), flutter = w * k * k * (0.05 * drift(t, 1.5, v * 7 + S) + 0.02 * Math.sin(t * 3.1 + v * 9 + k * 4));
        P.set(c * (rx + deep) + flutter * 0.7, y + 0.022 * Math.abs(c) * smooth(0.18, 0.28, drop), s * (rz + deep + nape) - 0.004 - 0.018 * back * smooth(0.1, 0.35, drop) - Math.abs(flutter) * back);
        const hang = Math.max(0, drop - mix(0.2, 0.1, o.bow)) * smooth(mix(-0.15, -0.6, o.bow), 0.55, s); P.z += hang * sL * 1.1; P.y += hang * (1 - cL);
      }
      const loose = smooth(0.03, 0.42, k); Q.copy(P).applyMatrix4(M); P.lerpVectors(Q, P, loose);
      // the scarf hangs outside a raised upper arm instead of being cut by it
      if (k > 0) {
        const sd = P.x > 0 ? 1 : -1, [A, B, r] = o.arms[sd > 0 ? 0 : 1], px = P.x, py = P.y + hd.position.y, pz = P.z + hd.position.z, dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, x = Math.abs(px), high = Math.max(smooth(0.17, 0.05, -dy), smooth(0.06, 0.13, dx * sd) * smooth(0.27, 0.2, -dy));
        const q = clamp(((py - A.y) * dy + (pz - A.z) * dz) / (dy * dy + dz * dz + 1e-5), 0, 0.9), d = Math.hypot(py - A.y - dy * q, pz - A.z - dz * q), want = Math.min(0.33, mix(A.x, B.x, q) * sd + r + 0.0096 * f);
        if (want > x) P.x = sd * mix(x, want, (1 - high) * smooth(2 * r, 1.05 * r, d) * smooth(0.07, 0.14, x));
        const e = clamp(((px - A.x) * dx + (pz - A.z) * dz) / (dx * dx + dz * dz + 1e-5), 0, 1), w = Math.hypot(px - A.x - dx * e, pz - A.z - dz * e), over = A.y + dy * e + r + 0.012 - hd.position.y;
        if (over > P.y) P.y = mix(P.y, over - 0.1 * smooth(0.5 * r, 1.9 * r, w), high * smooth(2.1 * r, 1.5 * r, w) * smooth(0.1, 0.17, x));
      }
      return [P.x + hd.position.x, P.y + hd.position.y, P.z + hd.position.z, v * 1.15, u * 0.75];
    }); };
    const bm = new THREE.MeshStandardMaterial({ color: band, roughness: 0.85 });
    if (shawl) { // a turban wound over the shawl, so he always reads as a man
      const wm = await fabric('#d6cbb4', 'cotton_jersey', 1.4), top = add(hd, new THREE.SphereGeometry(0.1, 48, 24, 0, 7, 0, 1.5), wm, 0, 0.165, 0); top.scale.set(0.98, 0.98, 1.2);
      for (let i = 0; i < 7; i++) { const b = loft(hd, 110, 16, wm), r0 = 0.1 - 0.003 * Math.abs(i - 2), lean2 = 0.34 * Math.sin(i * 2.1 + S), y0 = 0.176 + i * 0.0092; b.shape((u, v) => { const a = u * TAU, c = v * TAU, th = 0.014 + 0.004 * Math.sin(a * 2 + i), hh = 0.0165 + 0.003 * Math.sin(a * 3 + i * 2), r = r0 + 0.01 + Math.cos(c) * th + 0.0018 * Math.sin(c * 5 + a * 4); return [Math.cos(a) * r * 0.97, y0 + Math.sin(c) * hh + lean2 * 0.06 * Math.sin(a + i) + 0.012 * Math.sin(a), Math.sin(a) * r * 1.2 - 0.002, u * 0.8, v * 0.09]; }); }
    } else for (const [y, r] of [[0.198, 1], [0.215, 0.955]]) { const e = new THREE.TorusGeometry(1, 0.085, 14, 120), p = e.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (1 + 0.1 * Math.sin(Math.atan2(p.getY(i), p.getX(i)) * 46))); const b = add(hd, e, bm, 0, y, -0.004); b.rotation.x = Math.PI / 2 + 0.13; b.scale.set(0.0935 * r, 0.115 * r, 0.1); }
  } else if (head === 'turban') {
    const dome = add(hd, new THREE.SphereGeometry(0.096, 48, 28, 0, 7, 0, 1.5), hm, 0, 0.17, 0); dome.scale.set(0.98, 0.98, 1.2);
    for (let i = 0; i < 11; i++) { const b = loft(hd, 110, 16, hm), r0 = 0.089 - 0.0032 * Math.abs(i - 3), tilt = 0.36 * Math.sin(i * 2.1 + S), y0 = 0.16 + i * 0.0068; b.shape((u, v) => { const a = u * TAU, c = v * TAU, th = 0.0125 + 0.004 * Math.sin(a * 2 + i), hh = 0.015 + 0.003 * Math.sin(a * 3 + i * 2), r = r0 + 0.012 + Math.cos(c) * th + 0.0018 * Math.sin(c * 5 + a * 4) + 0.001 * Math.sin(a * 23 + i); return [Math.cos(a) * r, y0 + Math.sin(c) * hh + tilt * 0.06 * Math.sin(a + i) + 0.012 * Math.sin(a), Math.sin(a) * r * 1.2 + 0.002, u * 0.8, v * 0.09]; }); }
  } else {
    const kufi = loft(hd, 22, 84, headColor ? hm : await fabric('#ece6d8', 'waffle_pique_cotton', 9, 0.3));
    kufi.shape((u, v) => { const a = v * TAU, y = u < 0.62 ? mix(0, 0.058, u / 0.62) : 0.058 + 0.022 * Math.sin(((u - 0.62) / 0.38) * 1.57), r = u < 0.62 ? mix(0.0875, 0.083, u / 0.62) : 0.083 * Math.max(0, Math.cos(((u - 0.62) / 0.38) * Math.PI * 0.5)) ** 0.7, w = 0.0008 * Math.sin(a * 40); return [Math.cos(a) * (r + w) * 0.97, 0.178 + y + 0.08 * r * Math.sin(a), Math.sin(a) * (r + w) * 1.2 - 0.006, v * 0.55, u * 0.12]; });
    const top = add(hd, new THREE.SphereGeometry(0.012, 20, 10), kufi.material, 0, 0.2572, -0.006); top.scale.set(1, 0.12, 1.2);
  }

  const Mx = new THREE.Matrix4(), c1 = V3();
  function pose(t, { walk = 0, pace = 1.75, sit = 0, lean = 0, nod = 0, look = 0, turn = 0, wind = 0.25, L, R: Rt, palmL, palmR, curlL = 0.36, curlR = 0.36, phase, still = 0, cuff = 1, face: fx } = {}) {
    const ph = phase ?? t * pace * Math.PI, life = 1 - still, W = Math.min(1, walk), G = [gait(ph), gait(ph + Math.PI)];
    const breath = Math.sin(t * 1.55 + S) * 0.5 + 0.5, shift = life * (1 - W) * (1 - sit) * 0.016 * drift(t, 0.22, S), sway = W * 0.02 * Math.sin(ph + 0.35);
    const hy = mix(0.93, 0.17, sit) + W * 0.017 * Math.cos(ph * 2 - 0.5), hx = shift + sway, yaw = W * 0.1 * Math.sin(ph + 1.57);
    const leg = [0, 1].map((i) => ({ x: (i ? -1 : 1) * mix(0.098, 0.072, W), z: 0.38 * walk * G[i].z, y: walk * 0.085 * G[i].lift, k: walk * 0.15 * G[i].lift }));
    feet.forEach((f, i) => { f.position.set(leg[i].x, leg[i].y + W * 0.05 * Math.max(0, G[i].roll), leg[i].z - 0.02); f.rotation.x = W * G[i].roll; f.rotation.y = (i ? -1 : 1) * 0.12; f.visible = sit < 0.4; });
    const L2 = lean + life * 0.008 * drift(t, 0.3, S + 1) + W * 0.035, bow = smooth(0.35, 1.3, L2), hz = -0.16 * bow;
    const blow = wind * (0.6 + 0.4 * drift(t, 0.5, S + 3));
    skirt.shape((u, v) => {
      const a = v * TAU, c = Math.cos(a), s = Math.sin(a), hang = smooth(0, 1, u);
      if (sit > 0.5) { const knee = bell(Math.abs(c), 0.8, 0.3) * smooth(-0.15, 0.5, s), r = smooth(0, 0.86, u), q = u ** mix(0.95, 2.7, knee), f = drape(a, u, S, 0) * smooth(0.05, 0.4, u) * 0.024; return [c * (mix(0.2, 0.36 + 0.09 * knee, r) + f) + hx * (1 - u), mix(hy, 0.012, q) + 0.022 * drape(a * 1.3, u * 1.4, S + 4, 0) * smooth(0.1, 0.4, u) * (1 - u) + 0.05 * knee * Math.sin(u * Math.PI), s * (mix(0.16, 0.3 + 0.1 * knee, r) + f) + 0.05 * u, v * 1.5, u * 0.95 + 0.6]; }
      const y = mix(hy + 0.03, 0.07, u), rx = mix(0.19, 0.208, hang), rz = mix(0.151, 0.172, hang) + 0.014 * bell(u, 0.12, 0.14) * Math.max(0, -s);
      const sup = (q) => { const C = Math.cos(q), Z = Math.sin(q); let acc = Math.exp(Math.sqrt((rx * C) ** 2 + (rz * Z) ** 2) * (1 - 0.12 * hang * W) * 40); for (const l of leg) { const lz = l.z * hang ** 1.15 + l.k * Math.sin(hang * 3.14), lx = l.x * (0.8 + 0.25 * hang); acc += Math.exp((lx * C + lz * Z + 0.108) * 40); } return Math.log(acc) / 40 - 0.0035 * (1 - hang) - 0.012 * smooth(0.05, 0, u); };
      const h = sup(a), d = (sup(a + 0.02) - sup(a - 0.02)) / 0.04, f = drape(a, u * 0.86, S, t * W * smooth(0.2, 0.7, u)) * mix(belt ? 0.004 : 0.009, 0.027, hang), lag = -W * 0.03 * hang * hang, wv = 0.02 * blow * hang * hang;
      const Z = (h + f) * s + d * c, top = 1 - smooth(0, 0.32, u);
      return [(h + f) * c - d * s + hx * (1 - hang) + wv * Math.sin(t * 1.9 + a * 2) * 1.6, y - Z * Math.sin(Math.min(1.2, L2) * 0.75) * top * bow + 0.008 * hang * Math.sin(a * 3 + S) + W * 0.02 * hang * Math.max(0, s) * G[0].lift, Z + hz * (1 - hang) + lag - wv * (1.3 + Math.sin(t * 2.4 + a * 3)), v * 1.5, u * 0.95 + 0.6]; });
    const nd = nod - 0.35 * W * 0.035 + life * 0.022 * drift(t, 0.42, S + 5), lk = look + life * 0.035 * drift(t, 0.27, S + 8) - yaw * 0.7, tilt = life * 0.02 * drift(t, 0.31, S + 2) - sway * 0.6;
    up.position.set(hx, hy, hz); up.rotation.set(L2, turn + yaw, -hx * 0.9);
    const strain = [L, Rt].map((q) => (q ? smooth(1.05, 1.5, q[1]) : 0));
    torso.shape((u, v) => { const a = v * TAU, s = mix(-0.05, 0.612, u), [w0, d0, zo] = torAt(s), c = Math.cos(a), q = Math.sin(a), side = c > 0 ? 0 : 1, lift = strain[side] * 0.022 * smooth(0.36, 0.5, s) * Math.abs(c); const cinch = belt ? bell(s, 0.02, 0.07) * 0.008 : 0, f = drape(a, -s, S, 0) * (0.009 + (belt ? 0.011 * bell(s, 0.09, 0.09) : 0) + 0.008 * Math.max(0, L2)) * smooth(0.6, 0.46, s) * (belt ? smooth(-0.02, 0.06, s) * 0.75 + 0.25 : 1), pull = 0.006 * ridge(c * 6 + s * 16 + S) * smooth(0.25, 0.42, s) * smooth(0.52, 0.44, s), swell = 0.005 * breath * bell(s, 0.34, 0.14) * Math.max(0, q), blade = 0.011 * bell(s, 0.36, 0.09) * bell(Math.abs(c), 0.45, 0.25) * Math.max(0, -q); const tuck = 0.012 * smooth(-0.015, -0.05, s); return [c * (w0 * wide + f - cinch - tuck + pull), s + lift + 0.003 * breath * smooth(0.3, 0.5, s) - 0.034 * Math.abs(c) * smooth(0.42, 0.55, s), q * (d0 + f - cinch - tuck + swell + blade) + zo, v * 1.35, u * 0.62 + 1.55]; });
    hd.rotation.set(nd, lk, tilt); hd.position.z = -0.004 + 0.05 * Math.max(0, nd); fc.live(t, fx); const segs = [];
    [[L, palmL, curlL, 1], [Rt, palmR, curlR, -1]].forEach(([tg, palm, curl, sd], i) => {
      const sw = W * 0.2 * Math.sin(ph + (i ? 1.57 : -1.57)), j = life * (tg ? 0.007 : 0.01), T = tg ? V3(tg[0] + j * drift(t, 0.9, S + i * 4), tg[1] - 0.93 + j * drift(t, 0.8, S + 20 + i), tg[2] + j * drift(t, 0.7, S + 30 + i)) : V3(sd * (0.255 + 0.01 * drift(t, 0.3, S + i)), -0.075 + 0.05 * Math.max(0, sw), 0.045 + sw);
      const Sh = V3(sd * 0.166 * wide, 0.428 + strain[i] * 0.022 + 0.003 * breath, -0.018), d = T.clone().sub(Sh), l = Math.min(d.length(), 0.548); d.normalize(); T.copy(Sh).addScaledVector(d, l);
      const A1 = 0.29, B1 = 0.27, x = (A1 * A1 - B1 * B1 + l * l) / (2 * l), hh = Math.sqrt(Math.max(0.0004, A1 * A1 - x * x)), pole = V3(sd * 0.5, -0.7, -0.6); pole.addScaledVector(d, -pole.dot(d)).normalize(); const El = Sh.clone().addScaledVector(d, x).addScaledVector(pole, hh), fw = T.clone().sub(El).normalize();
      segs[i] = [Sh, El, mix(0.086, 0.104, smooth(0.285, 0.23, Sh.y - El.y))]; const H = hands[i]; H.position.copy(T).addScaledVector(fw, -0.015); const pn = V3(...(palm ?? [-sd * 0.95, 0, 0.1])); pn.addScaledVector(fw, -pn.dot(fw)).normalize(); c1.crossVectors(fw, pn); Mx.makeBasis(c1, fw, pn); H.quaternion.setFromRotationMatrix(Mx);
      const cu = Array.isArray(curl) ? curl : [curl * 0.9 + 0.06, curl * 0.86, curl, curl * 1.08 + 0.02, curl * 1.16 + 0.04]; H.curl(cu.map((q, k) => clamp(q + life * 0.03 * drift(t, 0.8, S + k * 5 + i * 9))));
      const curve = new THREE.CatmullRomCurve3([Sh.clone().add(V3(-sd * 0.075, 0.016, 0.004)), Sh.clone().add(V3(sd * 0.002, 0, 0.002)), Sh.clone().lerp(El, 0.5), El, El.clone().lerp(T, 0.5), El.clone().lerp(T, 0.93)], false, 'centripetal'), n = V3(0, 0, 1), p = V3(), tn = V3(), bn = V3(), fr = [], K = hi ? 40 : 28; for (let k = 0; k <= K; k++) { curve.getPoint(k / K, p); curve.getTangent(k / K, tn); bn.crossVectors(tn, n).normalize(); n.crossVectors(bn, tn).normalize(); fr.push([p.clone(), bn.clone(), n.clone()]); }
      const bent = clamp(1 - l / 0.56) * 2;
      arms[i].shape((u, v) => { const [p0, b, m] = fr[Math.round(u * K)], a = v * TAU, r = (u < 0.17 ? mix(0.03, 0.066, smooth(0, 1, u / 0.17)) : mix(0.066, 0.06, smooth(0.17, 0.62, u))) + mix(-0.022, 0.026, cuff) * smooth(0.62, 1, u), crush = 0.009 * (0.35 + bent) * ridge(u * 21 + 1.6 * Math.sin(a + S) + i) * bell(u, 0.58, 0.17), wr = crush + 0.007 * drape(a, u * 1.2, S + i, 0) * smooth(0.06, 0.25, u), cx = Math.cos(a) * (r + wr), cy = Math.sin(a) * (r + wr), wy = b.y * Math.cos(a) + m.y * Math.sin(a), sag = (0.018 + 0.03 * smooth(0.55, 1, u)) * mix(1, cuff, smooth(0.5, 0.9, u)) * smooth(0.12, 0.4, u) * Math.max(0, -wy) * (1 - Math.abs(fw.y) * 0.8); return [p0.x + b.x * cx + m.x * cy, p0.y + b.y * cx + m.y * cy - sag, p0.z + b.z * cx + m.z * cy, v * 0.5, u * 0.62]; });
    });
    cape?.fit?.(t, wind, { nod: nd, look: lk, tilt, lean: L2 + nd * 0.3, bow, arms: segs });
  }
  belt?.shape((u, v) => { const a = v * TAU, y = mix(-0.042, 0.052, u), lay = 0.5 + 0.5 * Math.sin(u * 15 + Math.sin(a * 2 + S) * 1.3 + 0.5 * Math.sin(a * 5 + S)), b = Math.sin(u * Math.PI) ** 0.35 * 0.011 + 0.0022 * lay + 0.002 * Math.sin(a * 23 + u * 9) + 0.013; const [w0, d0, zo] = torAt(y + 0.02); return [Math.cos(a) * (w0 * wide + b), y + 0.016 * Math.sin(a + S), Math.sin(a) * (d0 + b) + zo, v * 1.4, u * 0.1]; });
  pose(0); return { root, body, up, head: hd, hands, feet, skirt, pose, height };
}
