/* props of the silhouette style: flat cut-outs, people's hands, animals, doors, books, roads */
import * as R from '../real.js';
import { THREE, mix, ramp, clamp } from '../base.js';
import { SKY, LOOK, shade, spark, hs } from './shadow.js';
import { arm, grip, aim } from './a6.js';

const C = new Map();
// flat unlit colour, the only material of the theatre
export const ink = (color = '#050306', fog = false) => { const k = color + fog; if (!C.has(k)) C.set(k, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false, fog })); return C.get(k); };
// a cut-out in the x-y plane from [x, y] points, holes optional
export function cut(g, pts, { color, x = 0, y = 0, z = 0, holes = [], fog } = {}) {
  const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(...p))));
  const o = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), ink(color, fog)); o.position.set(x, y, z); g.add(o); return o;
}
// points of an ellipse, roughened by `wob`
export const oval = (cx, cy, rx, ry, { n = 40, wob = 0, seed = 1, rot = 0 } = {}) => [...Array(n)].map((_, i) => { const a = (i / n) * 6.2832, k = 1 + wob * (R.fbm(Math.cos(a) * 2 + seed * 5, Math.sin(a) * 2 + seed, 3) - 0.5) * 2, x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k; return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; });
// tapered round-ended limb between two points
export function limb(g, a, b, ra, rb, o = {}) {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]), pts = [];
  for (let i = 0; i <= 10; i++) { const q = t + Math.PI / 2 + (i / 10) * Math.PI; pts.push([a[0] + Math.cos(q) * ra, a[1] + Math.sin(q) * ra]); }
  for (let i = 0; i <= 10; i++) { const q = t - Math.PI / 2 + (i / 10) * Math.PI; pts.push([b[0] + Math.cos(q) * rb, b[1] + Math.sin(q) * rb]); }
  return cut(g, pts, o);
}
// one clean land layer: everything under top(x), at depth z
export function band(g, top, { z = 0, x0 = -40, x1 = 40, bottom = -30, color, n = 500 } = {}) {
  const pts = [[x0, bottom]]; for (let i = 0; i <= n; i++) { const x = mix(x0, x1, i / n); pts.push([x, top(x)]); } pts.push([x1, bottom]);
  return cut(g, pts, { z, color });
}
// rolling crest line for band(): height y, amplitude a
export const roll = (y, a, seed, f = 0.12) => (x) => y + a * (R.fbm(x * f + seed * 7, seed * 3, 4) - 0.5) * 2;

// wheat with real ears: paired grains and awns on thin curved stalks. list = [{x,y,z,s}]; frame(t, grow, wind)
export function ears(g, list, { color, h = 1 } = {}) {
  const grain = new THREE.SphereGeometry(1, 10, 8), awn = new THREE.CylinderGeometry(0.0016, 0.0028, 1, 4).translate(0, 0.5, 0), m = ink(color, false);
  const stalks = list.map((p, i) => {
    const o = new THREE.Group(), lean = (hs(i, 3) - 0.5) * 0.35, H = h * (p.s ?? 1);
    o.position.set(p.x, p.y ?? 0, p.z); g.add(o);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, H * 0.6, 0), new THREE.Vector3(lean * H, H, 0));
    o.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.0055, 5), m));
    const dir = curve.getTangent(1), ang = Math.atan2(-dir.x, dir.y), ear = new THREE.Group(); ear.position.copy(curve.getPoint(1)); ear.rotation.z = ang; o.add(ear);
    for (let k = 0; k < 13; k++) {
      const sd = k % 2 ? 1 : -1, y = k * 0.0145, tip = k > 11 ? 0 : sd;
      const q = new THREE.Mesh(grain, m); q.scale.set(0.0095, 0.022, 0.009); q.position.set(tip * 0.0125, y + 0.012, 0); q.rotation.z = -tip * 0.38; ear.add(q);
      const a = new THREE.Mesh(awn, m); a.scale.y = 0.09 + 0.03 * hs(i + k, 5); a.position.set(tip * 0.018, y + 0.025, 0); a.rotation.z = -tip * 0.3; ear.add(a);
    }
    for (const sd of [-1, 1]) {
      const l = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, H * (0.15 + 0.2 * hs(i, 7 + sd)), 0), new THREE.Vector3(sd * 0.07, H * 0.55, 0), new THREE.Vector3(sd * 0.17, H * (0.45 + 0.15 * hs(i, 9)), 0));
      o.add(new THREE.Mesh(new THREE.TubeGeometry(l, 12, 0.0045, 4), m));
    }
    return o;
  });
  return (t, grow = 1, wind = 1) => stalks.forEach((o, i) => { const k = clamp(grow * 1.5 - hs(i, 11) * 0.5); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.001, k * k * (3 - 2 * k))); o.rotation.z = wind * (0.05 * Math.sin(t * 1.7 + i * 1.3 + o.position.x * 2) + 0.025 * Math.sin(t * 3.1 + i)); });
}

// his two forearms and open hands, cut black; set(i, pos, dir, palm, curl, fan): i 0 = left, 1 = right
export async function pair(g, { len = 0.9 } = {}) {
  const h = [await arm(g, 'left', { len }), await arm(g, 'right', { len })]; h.forEach((x) => shade(x));
  return Object.assign(h, { set(i, pos, dir, palm, curl = 0.1, fan = 0.35) { aim(h[i], pos, dir, palm); h[i].curl([curl * 0.6, curl, curl, curl * 1.1, curl * 1.2], fan); } });
}

// a path lying on the land through [x, z] points; frame(reveal 0..1, opacity)
export function ribbon(g, pts, { w = 0.3, h = () => 0, color = '#8d8aa0', taper = 0.6, lift = 0.015 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))), N = 160, P = [], I = [];
  for (let i = 0; i <= N; i++) { const u = i / N, p = c.getPoint(u), t = c.getTangent(u), n = new THREE.Vector3(-t.z, 0, t.x).normalize(), k = (w / 2) * (1 - taper * u * u) * (1 + 0.12 * Math.sin(u * 23)); for (const s of [-1, 1]) { const x = p.x + n.x * k * s, z = p.z + n.z * k * s; P.push(x, h(x, z) + lift, z); } if (i < N) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); e.setIndex(I);
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false, transparent: true, depthWrite: false, fog: false }), o = new THREE.Mesh(e, m); o.renderOrder = 2; o.frustumCulled = false; g.add(o);
  return Object.assign((k = 1, a = 1) => { e.setDrawRange(0, Math.round(N * clamp(k)) * 6); m.opacity = a; o.visible = a > 0.01 && k > 0.005; }, { curve: c, mesh: o });
}
// a terrain with its own height, in one flat colour
export function plainOf(g, h, { color = '#08060c', x = [-60, 60], z = [-80, 20], seg = 400 } = {}) {
  const e = new THREE.PlaneGeometry(x[1] - x[0], z[1] - z[0], seg, seg).rotateX(-Math.PI / 2), p = e.attributes.position;
  for (let i = 0; i < p.count; i++) { const X = p.getX(i) + (x[0] + x[1]) / 2, Z = p.getZ(i) + (z[0] + z[1]) / 2; p.setXYZ(i, X, h(X, Z), Z); }
  const o = new THREE.Mesh(e, ink(color)); o.frustumCulled = false; g.add(o); return o;
}
// rain drawn as thin slanted strokes that read against a sky; frame(t, amount)
export function strokes(g, n, [w, h, d], [ax, ay, az], { color = '#cfe6dd', len = 0.16, thick = 0.007, speed = 6, slant = 0.14, alpha = 0.6 } = {}) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: alpha, depthWrite: false, toneMapped: false, fog: false }), o = new THREE.InstancedMesh(new THREE.PlaneGeometry(thick, len), m, n), M = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), slant), one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(); o.frustumCulled = false; g.add(o);
  return (t, k = 1) => { for (let i = 0; i < n; i++) { const v = speed * (0.8 + 0.4 * hs(i, 4)), f = hs(i, 2) - (t * v) / h, u = f - Math.floor(f); p.set(ax + (hs(i, 1) - 0.5) * w - (u - 0.5) * h * Math.sin(slant), ay + (u - 0.5) * h, az + (hs(i, 3) - 0.5) * d); M.compose(p, q, one); o.setMatrixAt(i, M); } o.count = Math.round(n * clamp(k)); o.instanceMatrix.needsUpdate = true; };
}
// open water as rows of moving crests, each nearer row darker; frame(t)
export function swell(g, rows) {
  const all = rows.map(({ z, y, a, color, f = 1, v = 1 }, i) => band(g, (x) => y + a * (Math.pow(0.5 + 0.5 * Math.sin(x * f + i * 2.4), 2) - 0.35) + a * 0.5 * Math.sin(x * f * 2.3 + i * 5) + a * 0.25 * Math.sin(x * f * 5.1 + i), { z, color, x0: -34, x1: 34, n: 900 }));
  return (t) => all.forEach((m, i) => { m.position.x = Math.sin(t * 0.35 * (rows[i].v ?? 1) + i) * 0.5 + (t % 40) * 0.09 * (i % 2 ? 1 : -1); m.position.y = 0.025 * Math.sin(t * 1.3 + i * 1.7); });
}

// his lantern; origin at the top of the handle ring, about 0.36 m tall at s = 1; frame(t, light 0..1)
export function lantern(g, { s = 1, halo = 1, color, turn = 0 } = {}) {
  const o = new THREE.Group(); g.add(o); const q = new THREE.Group(); q.scale.setScalar(s); o.add(q); const m = ink(color, false);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0065, 8, 32), m); ring.position.y = -0.032; ring.rotation.y = turn; q.add(ring);
  cut(q, [[-0.03, -0.062], [0.03, -0.062], [0.094, -0.122], [-0.094, -0.122]], { color });
  cut(q, [[-0.08, -0.118], [0.08, -0.118], [0.1, -0.21], [0.076, -0.31], [-0.076, -0.31], [-0.1, -0.21]], { color, z: -0.006 });
  const pane = new THREE.MeshBasicMaterial({ color: '#000', side: THREE.DoubleSide, toneMapped: false, fog: false });
  const gl = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-0.064, -0.134], [0.064, -0.134], [0.081, -0.21], [0.061, -0.294], [-0.061, -0.294], [-0.081, -0.21]].map((p) => new THREE.Vector2(...p))), 4), pane); q.add(gl);
  for (const x of [-0.028, 0.028]) cut(q, [[x - 0.004, -0.134], [x + 0.004, -0.134], [x + 0.004, -0.294], [x - 0.004, -0.294]], { color, z: 0.004 });
  cut(q, [[-0.092, -0.305], [0.092, -0.305], [0.082, -0.348], [-0.082, -0.348]], { color, z: 0.002 });
  const sp = spark(o, 0, -0.215 * s, 0.01, { size: 0.1 * s, power: 1.3 }), dark = new THREE.Color('#0d0806'), lit = new THREE.Color(5.5, 3.1, 1.1);
  return Object.assign(o, { frame(t, k = 1) { pane.color.copy(dark).lerp(lit, k * (0.93 + 0.07 * Math.sin(t * 11) * Math.sin(t * 5.3))); sp.b.visible = k > 0.01; const w = o.getWorldPosition(new THREE.Vector3()); o.updateMatrixWorld(); sp(t, k * halo, [0, -0.215 * s, 0.01]); }, s });
}
// hang something from a person's hand after posing (1 = right)
export function carry(m, g, o, i = 1) { m.root.updateMatrixWorld(true); const v = m.hands[i].localToWorld(new THREE.Vector3(0, 0.08, 0.028)); g.updateMatrixWorld(); g.worldToLocal(v); o.position.copy(v); return v; }

// a robed man in sujud from the side, facing +x: forehead down under a turban, palm flat, elbow up, robe to the ground, only the bent toes behind
export function sujud(g, { x = 0, y = 0, z = 0, color } = {}) {
  const o = new THREE.Group(); o.position.set(x, y, z); g.add(o); const c = { color };
  const shape = (pts) => cut(o, new THREE.CatmullRomCurve3(pts.map(([a, b]) => new THREE.Vector3(a, b, 0)), true, 'centripetal').getPoints(240).map((v) => [v.x, Math.max(0, v.y)]), c);
  // toes bent under, the sole upright behind the hem
  limb(o, [-0.6, 0.016], [-0.665, 0.02], 0.016, 0.02, c);
  limb(o, [-0.655, 0.03], [-0.59, 0.11], 0.026, 0.036, c);
  // one robe: straight back, hips above the knees, cloth falling to the ground over thighs and shins
  shape([[-0.6, 0.012], [-0.585, 0.1], [-0.51, 0.16], [-0.455, 0.29], [-0.44, 0.43], [-0.385, 0.525], [-0.27, 0.552], [-0.13, 0.515], [0.02, 0.455], [0.16, 0.385], [0.235, 0.3], [0.22, 0.225], [0.12, 0.21], [0.0, 0.265], [-0.11, 0.285], [-0.14, 0.2], [-0.11, 0.09], [-0.085, 0.03], [-0.11, 0.0], [-0.35, 0.0], [-0.56, 0.0]]);
  // head a smooth oval, forehead on the ground, its cloth falling to the shoulder
  cut(o, oval(0.375, 0.094, 0.088, 0.093), c);
  shape([[0.17, 0.355], [0.27, 0.29], [0.39, 0.22], [0.44, 0.15], [0.33, 0.07], [0.24, 0.13], [0.17, 0.22]]);
  // wide sleeve, elbow off the ground and clear of the knee, palm flat beside the head
  limb(o, [0.14, 0.3], [0.025, 0.165], 0.07, 0.062, c);
  limb(o, [0.025, 0.165], [0.15, 0.066], 0.062, 0.043, c);
  limb(o, [0.155, 0.042], [0.205, 0.024], 0.024, 0.022, c);
  limb(o, [0.2, 0.019], [0.27, 0.015], 0.02, 0.015, c);
  limb(o, [0.26, 0.012], [0.335, 0.011], 0.012, 0.009, c);
  // turban of wound cloth and the sleeve hem picked out a shade lighter, so he reads as clothed
  const wrap = { color: '#163a32', z: 0.006 };
  shape2(o, [[0.32, 0.2], [0.365, 0.222], [0.425, 0.215], [0.47, 0.18], [0.49, 0.13], [0.478, 0.09], [0.445, 0.068], [0.41, 0.092], [0.36, 0.13], [0.325, 0.165]], wrap);
  for (const d of [0, 0.032, 0.064]) { const pts = [[0.328 + d * 0.55, 0.162 + d * 0.9], [0.385 + d * 0.65, 0.128 + d * 0.85], [0.425 + d * 0.7, 0.092 + d * 0.7]]; for (let i = 0; i < 2; i++) limb(o, pts[i], pts[i + 1], 0.0028, 0.0028, { ...c, z: 0.009 }); }
  limb(o, [0.125, 0.112], [0.17, 0.062], 0.005, 0.005, wrap);
  return o;
}
// a smooth cut-out through points without the overshoot of soft()
function shape2(g, pts, o) { return cut(g, new THREE.CatmullRomCurve3(pts.map(([a, b]) => new THREE.Vector3(a, b, 0)), true, 'centripetal').getPoints(120).map((v) => [v.x, v.y]), o); }

// a tall careful pile of stones with slivers of sky between them
export function cairn(g, { x = 0, y = 0, z = 0, n = 11, w = 0.42, color, seed = 2 } = {}) {
  let h = 0; const all = [];
  for (let i = 0; i < n; i++) { const k = 1 - (i / n) * 0.72, rx = w * k * (0.75 + 0.45 * hs(i, seed)), ry = 0.085 * (0.55 + 0.45 * k) * (0.7 + 0.65 * hs(i, seed + 1)); all.push(cut(g, oval(0, 0, rx, ry, { wob: 0.3, seed: i + seed, rot: (hs(i, seed + 3) - 0.5) * 0.14 }), { color, x: x + (hs(i, seed + 2) - 0.5) * 0.12, y: y + h + ry * 0.92, z })); h += ry * 1.8; }
  return Object.assign(all, { top: h });
}
// pointed arch outline from the ground: width, spring height, extra rise
export const arch = (w, h, rise) => { const p = [[-w / 2, 0]]; for (let i = 0; i <= 16; i++) { const u = i / 16; p.push([-w / 2 + (w / 2) * u, h + rise * Math.sin((u * Math.PI) / 2) ** 0.85]); } for (let i = 15; i >= 0; i--) { const u = i / 16; p.push([w / 2 - (w / 2) * u, h + rise * Math.sin((u * Math.PI) / 2) ** 0.85]); } p.push([w / 2, 0]); return p; };
// a tall shut gate in a wall: two leaves in a mid tone so a black man reads against them
export function gate(g, { x = 0, z = 0, w = 2.1, h = 2.5, rise = 1.0, leaf = '#4a3266', wall, seam = '#ffb98a' } = {}) {
  const o = new THREE.Group(); o.position.set(x, 0, z); g.add(o);
  const W = w / 2 + 0.55, top = h + rise + 0.45, hole = arch(w, h, rise);
  cut(o, [[-W, 0], ...hole, [W, 0], [W, top], [-W, top]], { color: wall });
  for (let i = -3; i <= 3; i++) cut(o, [[i * (W / 3.5) - 0.11, top - 0.01], [i * (W / 3.5) + 0.11, top - 0.01], [i * (W / 3.5) + 0.11, top + 0.17], [i * (W / 3.5), top + 0.3], [i * (W / 3.5) - 0.11, top + 0.17]], { color: wall });
  cut(o, hole, { color: leaf, z: -0.03 });
  cut(o, [[-0.009, 0.05], [0.009, 0.05], [0.009, h + rise - 0.05], [-0.009, h + rise - 0.05]], { color: seam, z: -0.02 });
  for (const sd of [-1, 1]) {
    for (const y of [0.45, 1.25, 2.05]) for (let i = 1; i < 6; i++) cut(o, oval(sd * i * (w / 12), y, 0.022, 0.022, { n: 14 }), { color: wall, z: -0.015 });
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 8, 40), ink(wall)); r.position.set(sd * 0.17, 1.62, -0.012); o.add(r);
    cut(o, oval(sd * 0.17, 1.72, 0.035, 0.035, { n: 14 }), { color: wall, z: -0.01 });
  }
  return o;
}
// an open book lying in a low wooden stand, seen from the front, with plain page edges
export function bookStand(g, { x = 0, y = 0, z = 0, s = 1, color, page = '#1d5a52' } = {}) {
  const o = new THREE.Group(); o.position.set(x, y, z); o.scale.setScalar(s); g.add(o); const c = { color };
  for (const sd of [-1, 1]) {
    limb(o, [sd * 0.25, 0.03], [-sd * 0.23, 0.505], 0.05, 0.04, { ...c, z: sd * 0.002 });
    cut(o, [[sd * 0.17, 0], [sd * 0.34, 0], [sd * 0.33, 0.045], [sd * 0.22, 0.07]], c);
    const leafPts = (lift, drop) => { const p = []; for (let i = 0; i <= 20; i++) { const u = i / 20; p.push([sd * (0.006 + u * 0.42), 0.43 + lift + 0.13 * u + 0.075 * Math.sin(Math.min(1, u * 1.3) * Math.PI) - drop * u]); } return p; };
    const band2 = (a, b, col, zz) => cut(o, [...a, ...b.reverse()], { color: col, z: zz });
    band2(leafPts(0.115, 0), leafPts(0.0, 0), page, 0.012);
    band2(leafPts(0.12, 0), leafPts(0.104, 0), color, 0.016);
    band2(leafPts(0.083, 0), leafPts(0.074, 0), color, 0.016);
    band2(leafPts(0.054, 0), leafPts(0.045, 0), color, 0.016);
    band2(leafPts(0.012, 0), leafPts(-0.028, 0), color, 0.018);
  }
  // carved panel between the legs, so the stand reads as furniture
  cut(o, [[-0.2, 0.03], [-0.13, 0.03], ...[...Array(13)].map((_, i) => { const u = i / 12; return [-0.13 + 0.26 * u, 0.03 + 0.1 * Math.sin(u * Math.PI) ** 0.6]; }), [0.2, 0.03], [0.02, 0.23], [-0.02, 0.23]], { ...c, z: 0.005 });
  limb(o, [0, 0.43], [0, 0.56], 0.012, 0.007, { ...c, z: 0.02 });
  return o;
}

// a shot look with little blur and thin haze; extra settings win
export const look = (k, o = {}) => ({ ...LOOK(k), lens: 0.0015, fog: [SKY[k][3], 0.004], ...o });
export const BLACK = '#050306';
// a smooth closed cut-out through [x, y] points
export const soft = (g, pts, o = {}) => cut(g, new THREE.CatmullRomCurve3(pts.map(([a, b]) => new THREE.Vector3(a, b, 0)), true, 'catmullrom', 0.5).getPoints(pts.length * 12).map((v) => [v.x, v.y]), o);
const node = (g, x = 0, y = 0, z = 0) => { const o = new THREE.Group(); o.position.set(x, y, z); g.add(o); return o; };
export { node };

// a leg of joints [[x, y, radius], …] swinging from its first joint; returns set(swing, bend)
function leg(g, J, o) {
  const [hx, hy] = J[0], a = node(g, hx, hy), b = node(a, J[2][0] - hx, J[2][1] - hy);
  limb(a, [0, 0], [J[1][0] - hx, J[1][1] - hy], J[0][2], J[1][2], o); limb(a, [J[1][0] - hx, J[1][1] - hy], [J[2][0] - hx, J[2][1] - hy], J[1][2], J[2][2], o);
  const p = J[3]; limb(b, [0, 0], [p[0] - J[2][0], p[1] - J[2][1]], J[2][2], p[2], o); limb(b, [p[0] - J[2][0], p[1] - J[2][1]], [p[0] - J[2][0] + 0.045, p[1] - J[2][1] - 0.004], p[2], p[2] * 0.8, o);
  return (s, k) => { a.rotation.z = s; b.rotation.z = k; };
}
// a wolf in profile facing +x, about 0.8 m at the shoulder, no eyes; pose(t, { walk, run, head (up is +), jaw })
export function wolf(g, { x = 0, y = 0, z = 0, s = 1, color, flip = false, seed = 1 } = {}) {
  const o = node(g, x, y, z), b = node(o), c = { color }; o.scale.set(flip ? -s : s, s, s);
  const legs = [
    leg(b, [[-0.34, 0.56, 0.085], [-0.26, 0.37, 0.048], [-0.46, 0.22, 0.026], [-0.4, 0.025, 0.026]], { ...c, z: -0.004 }),
    leg(b, [[0.25, 0.52, 0.07], [0.21, 0.34, 0.038], [0.24, 0.15, 0.027], [0.27, 0.025, 0.025]], { ...c, z: -0.004 }),
    leg(b, [[-0.4, 0.56, 0.095], [-0.34, 0.36, 0.052], [-0.55, 0.21, 0.028], [-0.52, 0.025, 0.028]], { ...c, z: 0.004 }),
    leg(b, [[0.33, 0.52, 0.078], [0.31, 0.34, 0.04], [0.34, 0.15, 0.028], [0.37, 0.025, 0.027]], { ...c, z: 0.004 }),
  ];
  soft(b, [[-0.52, 0.62], [-0.4, 0.74], [-0.16, 0.72], [0.1, 0.76], [0.3, 0.8], [0.44, 0.68], [0.42, 0.5], [0.3, 0.41], [0.08, 0.43], [-0.18, 0.53], [-0.34, 0.47], [-0.5, 0.48]], c);
  const tail = node(b, -0.48, 0.66); soft(tail, [[0.03, 0.04], [-0.14, 0.02], [-0.32, -0.12], [-0.42, -0.3], [-0.41, -0.4], [-0.31, -0.33], [-0.2, -0.22], [-0.06, -0.12], [0.04, -0.06]], c);
  const neck = node(b, 0.28, 0.66);
  soft(neck, [[-0.08, 0.12], [0.08, 0.2], [0.2, 0.27], [0.28, 0.23], [0.24, 0.1], [0.18, -0.04], [0.06, -0.16], [-0.06, -0.06]], c);
  const head = node(neck, 0.2, 0.21);
  soft(head, [[-0.06, 0.05], [0.03, 0.09], [0.1, 0.06], [0.16, 0.025], [0.29, -0.005], [0.305, -0.035], [0.27, -0.045], [0.15, -0.045], [0.06, -0.07], [-0.04, -0.05]], c);
  cut(head, [[-0.055, 0.04], [-0.06, 0.18], [0.02, 0.07]], { ...c, z: -0.002 }); cut(head, [[0.005, 0.065], [0.025, 0.19], [0.09, 0.055]], c);
  const jaw = node(head, 0.1, -0.045); cut(jaw, [[-0.06, 0.01], [0.17, 0.0], [0.15, -0.022], [-0.05, -0.035]], c);
  o.pose = (t, { walk = 0, run = 0, head: up = 0, jaw: open = 0 } = {}) => {
    const ph = t * (run ? 11 : 5.4) + seed * 1.7, A = run ? 0.75 : 0.32 * walk;
    legs.forEach((set, i) => { const front = i % 2, a = ph + (run ? (front ? 2.5 : 0) + (i > 1 ? 0.4 : 0) : [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5][i]); set(A * Math.sin(a), (front ? -1 : 1) * Math.max(0, Math.cos(a)) * A * 1.1); });
    b.position.y = run ? 0.07 * Math.max(0, Math.sin(ph)) : 0.008 * walk * Math.sin(ph * 2); b.rotation.z = run ? 0.07 * Math.sin(ph + 1) : 0;
    neck.rotation.z = up - run * 0.28 + 0.02 * Math.sin(t * 1.3 + seed); head.rotation.z = -up * 0.35; jaw.rotation.z = -open * 0.4; tail.rotation.z = -run * 0.9 - 0.12 * Math.sin(t * 2.1 + seed) * (0.3 + walk);
  };
  o.pose(0); return o;
}
// a woolly sheep in profile facing +x; pose(t, { walk, run, graze })
export function sheep(g, { x = 0, y = 0, z = 0, s = 1, color, flip = false, seed = 1 } = {}) {
  const o = node(g, x, y, z), b = node(o), c = { color }; o.scale.set(flip ? -s : s, s, s);
  const legs = [[-0.2, -0.004], [0.17, -0.004], [-0.27, 0.004], [0.24, 0.004]].map(([lx, lz]) => { const p = node(b, lx, 0.34, lz); limb(p, [0, 0], [0.012, -0.17], 0.04, 0.022, c); limb(p, [0.012, -0.17], [0, -0.32], 0.022, 0.018, c); return p; });
  cut(b, [...Array(90)].map((_, i) => { const a = (i / 90) * 6.2832, k = 1 + 0.075 * Math.abs(Math.sin(a * 9 + seed)); return [Math.cos(a) * 0.35 * k - 0.02, 0.47 + Math.sin(a) * 0.215 * k]; }), c);
  limb(b, [-0.35, 0.5], [-0.41, 0.38], 0.04, 0.025, c);
  const neck = node(b, 0.26, 0.54);
  limb(neck, [0, 0], [0.14, 0.09], 0.095, 0.06, c); soft(neck, [[0.09, 0.13], [0.17, 0.17], [0.23, 0.11], [0.3, 0.03], [0.285, -0.005], [0.22, 0.005], [0.15, 0.04]], c); limb(neck, [0.12, 0.13], [0.04, 0.09], 0.022, 0.012, c);
  o.pose = (t, { walk = 0, run = 0, graze = 0 } = {}) => { const ph = t * (run ? 12 : 5) + seed * 2.3, A = run ? 0.65 : 0.3 * walk; legs.forEach((p, i) => (p.rotation.z = A * Math.sin(ph + (run ? (i % 2 ? 2.4 : 0) : i * 1.57)))); b.position.y = run ? 0.06 * Math.abs(Math.sin(ph)) : 0; neck.rotation.z = -graze * 1.15 + 0.05 * Math.sin(t * 1.7 + seed) + run * 0.15; };
  o.pose(0); return o;
}
// posts and two rails of a fold from x0 to x1; returns the spans so one can be broken: fall(i, 0..1, side)
export function fence(g, x0, x1, { y = () => 0, n = 6, h = 0.62, z = 0, color, seed = 1 } = {}) {
  const o = node(g, 0, 0, z), step = (x1 - x0) / n, c = { color }, spans = [], posts = [];
  for (let i = 0; i <= n; i++) { const x = x0 + i * step, p = node(o, x, y(x) - 0.04); limb(p, [0, 0], [(hs(i, seed) - 0.5) * 0.06, h + 0.04 + 0.08 * hs(i, seed + 2)], 0.032, 0.022, c); posts.push(p); }
  for (let i = 0; i < n; i++) { const x = x0 + i * step, s = node(o, x, y(x)); for (const [k, r] of [[0.78, 0.018], [0.42, 0.016]]) limb(s, [0, h * k + (hs(i, 5) - 0.5) * 0.04], [step, h * k + y(x + step) - y(x) + (hs(i, 6) - 0.5) * 0.04], r, r, c); spans.push(s); }
  return Object.assign(o, { spans, posts, fall(i, k, side = 1) { const s = spans[i]; s.rotation.z = -side * 0.75 * k; s.position.y = y(s.position.x) - 0.12 * k * k; if (posts[i + 1]) posts[i + 1].rotation.z = -side * 0.5 * k; } });
}
// a small low tent, its ridge pole and ropes; set(k) folds it down
export function tent(g, { x = 0, y = 0, z = 0, s = 1, color, door = '#6a3f6a' } = {}) {
  const o = node(g, x, y, z), c = { color }; o.scale.setScalar(s); const b = node(o);
  cut(b, [[-0.9, 0], [-0.52, 0.52], [-0.25, 0.64], [0, 0.94], [0.25, 0.64], [0.52, 0.52], [0.9, 0]], c);
  const d = cut(b, [[-0.2, 0], [-0.015, 0.6], [0.015, 0.6], [0.14, 0]], { color: door, z: 0.004 });
  limb(b, [0, 0.9], [0, 1.08], 0.012, 0.009, c);
  for (const sd of [-1, 1]) { limb(o, [sd * 0.52, 0.5], [sd * 1.2, 0.01], 0.006, 0.006, c); limb(o, [sd * 1.2, 0], [sd * 1.24, 0.09], 0.016, 0.012, c); }
  return Object.assign(o, { door: d, set(k) { b.scale.y = 1 - 0.82 * k; b.scale.x = 1 + 0.12 * k; } });
}
// a traveller's tied bundle, knot on top, base at the origin
export function bundle(g, { x = 0, y = 0, z = 0, s = 1, color, band = '#4a3668' } = {}) {
  const o = node(g, x, y, z), c = { color }; o.scale.setScalar(s);
  soft(o, [[-0.2, 0.03], [-0.23, 0.13], [-0.14, 0.23], [-0.03, 0.26], [0.03, 0.26], [0.15, 0.22], [0.23, 0.11], [0.19, 0.01], [0, -0.005], [-0.12, 0.0]], c);
  for (const [a, b] of [[[-0.02, 0.26], [-0.12, 0.36]], [[0.02, 0.26], [0.11, 0.34]]]) limb(o, a, b, 0.035, 0.012, c);
  limb(o, [-0.02, 0.22], [-0.12, 0.03], 0.009, 0.009, { color: band, z: 0.004 }); limb(o, [0.02, 0.22], [0.11, 0.02], 0.009, 0.009, { color: band, z: 0.004 });
  return o;
}
// three charred sticks, a ring of stones and a thin thread of smoke; frame(t, ember 0..1)
export function deadFire(g, { x = 0, y = 0, z = 0, color } = {}) {
  const o = node(g, x, y, z), c = { color };
  limb(o, [-0.22, 0.02], [0.14, 0.1], 0.022, 0.014, c); limb(o, [0.22, 0.02], [-0.12, 0.12], 0.02, 0.012, c); limb(o, [-0.05, 0.01], [0.2, 0.05], 0.018, 0.014, c);
  for (let i = 0; i < 6; i++) cut(o, oval(-0.28 + i * 0.112, 0.025, 0.05, 0.032, { n: 14, wob: 0.25, seed: i }), { ...c, z: 0.005 });
  const em = cut(o, oval(0.01, 0.07, 0.05, 0.018, { n: 14 }), { color: '#ff7a24', z: 0.003 });
  const sm = R.bills(o, 26, { map: R.puffMap(6), color: '#8c8a98' });
  return Object.assign(o, { frame(t, k = 0) { em.visible = k > 0.02; em.scale.set(k, k, 1); for (let i = 0; i < 26; i++) { const u = (i / 26 + t * 0.16) % 1; sm.P.set([0.01 + 0.16 * u * u + 0.035 * Math.sin(u * 9 - t * 1.4), 0.1 + u * 1.05, 0.01], i * 3); sm.D.set([0.02 + 0.09 * u, 0.42 * Math.sin(Math.PI * u) * (0.4 + 0.6 * (1 - u)), i + t * 0.2, 0], i * 4); } sm.up(); } });
}
// footprints as small lit marks along [x, z] points on the ground; set(t, t0, dt) shows them one by one
export function prints(g, pts, { n = 30, h = () => 0, color = '#a48fb8', size = 0.07 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))), m = ink(color), part = (P) => new THREE.Shape(new THREE.CatmullRomCurve3(P.map(([a, b]) => new THREE.Vector3(a, b, 0)), true).getPoints(40).map((q) => new THREE.Vector2(q.x, q.y))), e = new THREE.ShapeGeometry([part([[-0.55, 0.1], [-0.72, 0.75], [-0.5, 1.45], [0.1, 1.8], [0.62, 1.4], [0.68, 0.75], [0.42, 0.1], [0, -0.05]]), part([[-0.46, -0.45], [-0.5, -1.1], [0, -1.5], [0.46, -1.1], [0.4, -0.45], [0, -0.32]])]).rotateX(Math.PI / 2);
  const all = [...Array(n)].map((_, i) => { const u = i / (n - 1), p = c.getPointAt(u), d = c.getTangentAt(u), sd = i % 2 ? 1 : -1, o = new THREE.Mesh(e, m); o.position.set(p.x - d.z * sd * size * 1.2, h(p.x, p.z) + 0.02, p.z + d.x * sd * size * 1.2); o.scale.set(-sd * size * 0.72, 1, size); o.rotation.y = Math.atan2(d.x, d.z); g.add(o); return o; });
  return (t, t0 = 0, dt = 0.1) => all.forEach((o, i) => (o.visible = t >= t0 + i * dt));
}
// a low heap of coins seen from the side; set(k) builds it up
export function coinPile(g, { x = 0, y = 0, z = 0, w = 0.5, n = 150, color = '#d9a445', edge = '#6a4414' } = {}) {
  const o = node(g, x, y, z), all = [];
  for (let i = 0; i < n; i++) { const u = i / n, row = Math.floor(Math.sqrt(u) * 11), half = w * (1 - row / 12), px = (hs(i, 3) - 0.5) * 2 * half, q = node(o, px, row * 0.03 + 0.02 + (hs(i, 4) - 0.5) * 0.012, i * 0.00004); q.rotation.z = (hs(i, 5) - 0.5) * 0.5; cut(q, oval(0, 0, 0.062, 0.021, { n: 18 }), { color: edge }); cut(q, oval(0, 0.005, 0.056, 0.014, { n: 18 }), { color, z: 0.00002 }); all.push(q); }
  return Object.assign(o, { set(k) { all.forEach((q, i) => (q.visible = i < n * k)); } });
}
// an empty high-backed seat on two steps, seen from the side, facing +x
export function highSeat(g, { x = 0, y = 0, z = 0, s = 1, color } = {}) {
  const o = node(g, x, y, z), c = { color }; o.scale.setScalar(s);
  cut(o, [[-0.72, 0], [-0.72, 0.18], [-0.55, 0.18], [-0.55, 0.36], [0.5, 0.36], [0.5, 0.18], [0.72, 0.18], [0.72, 0]], c);
  limb(o, [-0.3, 0.36], [-0.36, 1.75], 0.045, 0.04, c); limb(o, [0.28, 0.36], [0.28, 0.98], 0.034, 0.03, c);
  cut(o, [[-0.33, 0.72], [0.33, 0.72], [0.33, 0.82], [-0.33, 0.82]], c);
  limb(o, [-0.34, 1.12], [0.3, 1.0], 0.03, 0.028, c);
  cut(o, [[-0.44, 1.7], [-0.36, 1.98], [-0.28, 1.7]], c);
  limb(o, [-0.18, 0.75], [-0.22, 1.62], 0.022, 0.02, c); limb(o, [-0.38, 1.62], [-0.16, 1.6], 0.035, 0.03, c);
  return o;
}
// a sack on a man's back, tied at the neck
export function sack(g, { x = 0, y = 0, z = 0, s = 1, color } = {}) {
  const o = node(g, x, y, z), c = { color }; o.scale.setScalar(s);
  soft(o, [[-0.34, -0.32], [-0.38, -0.05], [-0.22, 0.18], [-0.02, 0.24], [0.06, 0.27], [0.14, 0.38], [0.08, 0.2], [0.14, 0.06], [0.1, -0.2], [-0.08, -0.36]], c);
  return o;
}
// a young tree cut from limbs: sway(t, k) shakes it, snap(i, k) breaks a dead branch, bud(k) opens one, leaves(k) clothes it
export function sapling(g, { x = 0, y = 0, z = 0, s = 1, color, leaf = color, dead = true } = {}) {
  const o = node(g, x, y, z), c = { color }; o.scale.setScalar(s);
  const joints = [], limbNode = (p, px, py, ang, len, r0, r1) => { const q = node(p, px, py); q.rotation.z = ang; limb(q, [0, 0], [0, len], r0, r1, c); q.a = ang; q.len = len; joints.push(q); return q; };
  const t1 = limbNode(o, 0, -0.05, 0.02, 0.6, 0.06, 0.044), t2 = limbNode(t1, 0, 0.58, -0.07, 0.5, 0.044, 0.032), t3 = limbNode(t2, 0, 0.48, 0.09, 0.42, 0.032, 0.018);
  const live = [limbNode(t1, 0, 0.5, 0.8, 0.5, 0.026, 0.01), limbNode(t2, 0, 0.18, -0.85, 0.5, 0.022, 0.009), limbNode(t2, 0, 0.42, 0.72, 0.42, 0.018, 0.008), limbNode(t3, 0, 0.14, -0.7, 0.36, 0.016, 0.007), t3];
  const deads = dead ? [limbNode(t1, 0, 0.34, -1.25, 0.6, 0.032, 0.012), limbNode(t2, 0, 0.3, 1.35, 0.56, 0.028, 0.01), limbNode(t3, 0, 0.26, 1.0, 0.34, 0.014, 0.007)] : [];
  for (const d of deads) { const q = node(d, 0, d.len * 0.55); q.rotation.z = -0.75; limb(q, [0, 0], [0, 0.22], 0.012, 0.005, c); }
  const shards = deads.map((d) => { const q = node(d.parent, 0, d.position.y); q.visible = false; for (let i = 0; i < 9; i++) { const m = node(q, 0, 0); cut(m, [[-0.007, -0.022], [0.009, -0.004], [-0.002, 0.03]], c); } return q; });
  const tips = [], leafShape = [[0, 0], [0.025, 0.035], [0.012, 0.085], [0, 0.11], [-0.012, 0.085], [-0.025, 0.035]];
  live.forEach((b, i) => { for (let k = 0; k < 16; k++) { const q = node(b, 0, b.len * (0.35 + 0.65 * hs(i * 20 + k, 2))); q.rotation.z = (hs(i * 20 + k, 3) - 0.5) * 3.4; q.position.x = (hs(i * 20 + k, 4) - 0.5) * 0.05; const m = cut(q, leafShape, { color: leaf }); m.position.y = 0.01; tips.push(q); } });
  const budAt = node(t1, 0, 0.34, 0.01); budAt.rotation.z = -1.25; limb(budAt, [0, 0], [0, 0.1], 0.022, 0.014, c);
  const stem = node(budAt, 0, 0.09); limb(stem, [0, 0], [0, 0.07], 0.012, 0.008, c);
  const petals = [-1.3, -0.65, 0, 0.65, 1.3].map((a) => { const q = node(stem, 0, 0.065); cut(q, leafShape.map(([u, v]) => [u * 1.1, v * 0.9]), { color: leaf, z: 0.004 }); q.a = a; return q; });
  const api = {
    sway(t, k = 0.3, lean = 0) { joints.forEach((q, i) => { const d = deads.indexOf(q); if (d >= 0 && q.broken) return; q.rotation.z = q.a + k * (0.02 + 0.018 * (i % 4)) * (Math.sin(t * 5.1 + i) + 0.6 * Math.sin(t * 8.3 + i * 2.1)) - (i < 3 ? lean * (0.06 + i * 0.05) : 0); }); tips.forEach((q, i) => (q.rotation.z += k * 0.02 * Math.sin(t * 9 + i))); },
    snap(i, k) { const d = deads[i]; if (!d) return; d.broken = k > 0; if (k <= 0) { d.visible = true; return; } d.rotation.z = d.a - 3.4 * k * Math.sign(-d.a); d.position.x = -Math.sign(d.a) * 0.45 * k; d.position.y = (i === 0 ? 0.34 : i === 1 ? 0.3 : 0.26) - 0.95 * k * k; d.visible = k < 0.98;
      const f = shards[i]; f.visible = k < 0.7; f.children.forEach((m, j) => { const a = j * 2.4 + i, r = (0.05 + 0.17 * hs(j, 5 + i)) * Math.sqrt(k / 0.7); m.position.set(Math.cos(a) * r - Math.sign(d.a) * 0.06, Math.sin(a) * r - 0.2 * k * k, 0.01); m.rotation.z = a + 7 * k; m.scale.setScalar(1.3 - k); }); },
    leaves(k) { tips.forEach((q, i) => { const u = clamp(k * 1.6 - hs(i, 9) * 0.6); q.visible = u > 0.02; q.scale.setScalar(Math.max(0.001, u)); }); },
    bud(k) { stem.visible = k > 0.01; stem.scale.setScalar(Math.max(0.001, clamp(k * 2))); petals.forEach((q) => { q.rotation.z = q.a * clamp(k * 1.6 - 0.5); q.scale.setScalar(0.4 + 0.6 * clamp(k * 1.4 - 0.4)); }); },
  };
  api.leaves(0); api.bud(0); return Object.assign(o, api);
}
// a standing bank of fog from x = edge to the right; frame(t, density)
export function fogWall(g, { edge = 0.4, z = -1.5, color = '#d5d3da', w = 14, h = 10, alpha = 1 } = {}) {
  const u = { t: { value: 0 }, e: { value: edge }, k: { value: alpha }, col: { value: new THREE.Color(color) } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec3 w;uniform float t,e,k;uniform vec3 col;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float fb(vec2 p){return .55*n(p)+.3*n(p*2.1+7.)+.15*n(p*4.7+3.);}
    void main(){float a=fb(vec2(w.x*.9-t*.16,w.y*.75+t*.05)),b=fb(vec2(w.x*2.-t*.3,w.y*1.8));float d=smoothstep(-.25,.75,w.x-e+(a-.5)*1.5+(b-.5)*.4);float top=1.-smoothstep(3.2,5.5,w.y+(a-.5)*2.);gl_FragColor=vec4(col*(.78+.34*a),d*top*k*(.82+.18*b)*smoothstep(.0,.3,w.y+(b-.5)*.15));}` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(0, h / 2, z); o.renderOrder = 1; g.add(o);
  return Object.assign(o, { frame(t, k = alpha, x = edge) { u.t.value = t; u.k.value = k; u.e.value = x; } });
}
// a skin of water hanging from a forked post; fill(k)
export function waterSkin(g, { x = 0, y = 0, z = 0, color } = {}) {
  const o = node(g, x, y, z), c = { color }; limb(o, [-0.3, 0], [-0.3, 1.05], 0.03, 0.022, c); limb(o, [-0.3, 1.02], [0.05, 1.1], 0.018, 0.012, c);
  const s = node(o, 0.02, 1.08); limb(s, [0, 0], [0, -0.16], 0.005, 0.005, c);
  const bag = node(s, 0, -0.16); soft(bag, [[-0.03, 0.02], [0.03, 0.02], [0.05, -0.08], [0.15, -0.22], [0.14, -0.38], [0, -0.45], [-0.14, -0.38], [-0.15, -0.22], [-0.05, -0.08]], c);
  return Object.assign(o, { fill(k) { bag.scale.x = 0.45 + 0.6 * k; s.rotation.z = 0.03 * Math.sin(k * 14); } });
}
// a doorway in a wall with one plank leaf that swings open and a heavy bolt that slides; set(open 0..1, drawn 0..1)
export function door(g, { x = 0, z = 0, w = 1.15, h = 1.75, rise = 0.5, leaf = '#4a2418', through = '#000000', metal = '#0d0608', grooves = metal, shut = true } = {}) {
  const o = node(g, x, 0, z);
  const back = cut(o, arch(w, h, rise), { color: through, z: -0.02 }); back.visible = through !== '#000000';
  const hinge = node(o, -w / 2, 0), d = node(hinge, w / 2, 0);
  cut(d, arch(w, h, rise), { color: leaf });
  for (const px of [-0.33, -0.11, 0.11, 0.33]) cut(d, [[px * w - 0.006, 0.02], [px * w + 0.006, 0.02], [px * w + 0.006, h], [px * w - 0.006, h]], { color: grooves, z: 0.002 });
  for (const py of [0.35, 1.45]) cut(d, [[-w / 2 + 0.02, py], [w * 0.2, py + 0.015], [w * 0.2, py + 0.055], [-w / 2 + 0.02, py + 0.07]], { color: metal, z: 0.004 });
  for (const bx of [0.02, 0.27]) cut(d, [[w * bx, 0.93], [w * bx + 0.05, 0.93], [w * bx + 0.05, 1.07], [w * bx, 1.07]], { color: metal, z: 0.008 });
  const bolt = node(d, 0, 1.0, 0.012); cut(bolt, [[-0.02, -0.032], [w * 0.47, -0.032], [w * 0.47, 0.032], [-0.02, 0.032]], { color: metal }); limb(bolt, [0.08, 0], [0.08, 0.13], 0.022, 0.03, { color: metal });
  return Object.assign(o, { bolt, set(open = 0, drawn = 0) { hinge.scale.x = Math.max(0.12, 1 - 0.88 * open); bolt.position.x = w * 0.14 * (1 - drawn) - w * 0.16 * drawn + (shut ? 0 : 0); back.visible = open > 0.01 && through !== '#000000'; } });
}
// a shut thick book lying on a low stand, its cover lifting a little in wind: frame(t, wind)
export function shutBook(g, { x = 0, y = 0, z = 0, s = 1, color, page = '#b99a8a' } = {}) {
  const o = node(g, x, y, z), c = { color }; o.scale.setScalar(s);
  for (const sd of [-1, 1]) { limb(o, [sd * 0.3, 0.02], [-sd * 0.22, 0.34], 0.045, 0.036, c); cut(o, [[sd * 0.22, 0], [sd * 0.38, 0], [sd * 0.36, 0.04], [sd * 0.27, 0.06]], c); }
  cut(o, [[-0.4, 0.35], [0.4, 0.35], [0.4, 0.39], [-0.4, 0.39]], c);
  cut(o, [[-0.36, 0.39], [0.36, 0.39], [0.36, 0.5], [-0.36, 0.5]], { color: page });
  for (const py of [0.415, 0.44, 0.465]) cut(o, [[-0.36, py], [0.36, py], [0.36, py + 0.006], [-0.36, py + 0.006]], { ...c, z: 0.002 });
  limb(o, [-0.37, 0.39], [-0.37, 0.52], 0.025, 0.025, c);
  const lid = node(o, -0.37, 0.505); cut(lid, [[0, 0], [0.76, 0], [0.76, 0.035], [0, 0.035]], c);
  return Object.assign(o, { frame(t, k = 1) { lid.rotation.z = k * 0.07 * Math.max(0, Math.sin(t * 7) * Math.sin(t * 2.3)); } });
}
// a small plump bird in profile, no eye; pose(t, peck)
export function bird(g, { x = 0, y = 0, z = 0, s = 1, color, flip = false } = {}) {
  const o = node(g, x, y, z), c = { color }; o.scale.set(flip ? -s : s, s, s); for (const dx of [-0.01, 0.025]) limb(o, [dx, 0.05], [dx + 0.008, 0], 0.004, 0.004, c);
  const b = node(o, 0, 0.075); soft(b, [[-0.14, 0.045], [-0.05, 0.035], [0.02, 0.055], [0.065, 0.03], [0.06, -0.02], [0, -0.04], [-0.07, -0.015]], c);
  const h = node(b, 0.045, 0.035); cut(h, oval(0.012, 0.022, 0.034, 0.03, { n: 20 }), c); cut(h, [[0.04, 0.034], [0.075, 0.018], [0.04, 0.01]], c);
  return Object.assign(o, { pose(t, k = 0) { b.rotation.z = -0.75 * k; h.rotation.z = -0.4 * k; } });
}

// distant ranges: each [z, height, roughness, seed, frequency, colour]
export const ranges = (g, ...L) => L.map(([z, y, a, seed, f, color]) => band(g, roll(y, a, seed, f), { z, color, x0: -70, x1: 70 }));
// film file head: the original's own lines, kept word for word

// still stars high in the sky; frame(t) makes them breathe
export function stars(g, n = 90, { z = -80, y = [6, 48], x = 30, color = '#e8ecff' } = {}) { const q = [...Array(n)].map((_, i) => cut(g, oval(0, 0, 1, 1, { n: 8 }), { color, x: (hs(i, 41) - 0.5) * 2 * x, y: mix(y[0], y[1], hs(i, 42)), z })); return (t) => q.forEach((m, i) => m.scale.setScalar((0.04 + 0.08 * hs(i, 43) ** 3) * (0.8 + 0.2 * Math.sin(t * 2 + i)))); }
// a flat-roofed house with a shut door and one warm window; lit(k)
export function house(g, { x = 0, y = 0, z = 0, s = 1, color, glow = '#ffcf7a', door = '#241832' } = {}) {
  const o = node(g, x, y, z), c = { color }; o.scale.setScalar(s);
  cut(o, [[-1.1, 0], [-1.1, 1.75], [-1.2, 1.75], [-1.2, 1.9], [0.45, 1.9], [0.45, 2.35], [0.35, 2.35], [0.35, 2.48], [1.2, 2.48], [1.2, 2.35], [1.1, 2.35], [1.1, 0]], c);
  cut(o, arch(0.52, 0.95, 0.3), { color: door, x: 0.55, z: 0.004 });
  const w = cut(o, arch(0.42, 0.3, 0.2), { color: glow, x: -0.45, y: 0.9, z: 0.004 }); limb(o, [-0.45, 0.9], [-0.45, 1.4], 0.012, 0.012, { ...c, z: 0.006 });
  return Object.assign(o, { lit(k) { w.visible = k > 0.01; w.scale.y = Math.max(0.01, k); } });
}

// a banded chest; origin at its foot; set(open 0..1) lifts the domed lid
export function chest(g, { x = 0, y = 0, z = 0, s = 1, color, band: strap = '#5a3a18', inside = '#ffc86a' } = {}) {
  const o = node(g, x, y, z), c = { color }; o.scale.setScalar(s);
  const gold = cut(o, [[-0.32, 0.3], [0.32, 0.3], [0.24, 0.4], [-0.24, 0.4]], { color: inside });
  cut(o, [[-0.38, 0], [0.38, 0], [0.38, 0.32], [-0.38, 0.32]], { ...c, z: 0.002 });
  const lid = node(o, -0.38, 0.32, 0.004), dome = [[0, 0], [0.76, 0], [0.75, 0.08], [0.66, 0.17], [0.5, 0.21], [0.26, 0.21], [0.1, 0.17], [0.01, 0.08]]; cut(lid, dome, c);
  for (const px of [-0.22, 0.22]) { cut(o, [[px - 0.025, 0], [px + 0.025, 0], [px + 0.025, 0.32], [px - 0.025, 0.32]], { color: strap, z: 0.006 }); cut(lid, [[px + 0.355, 0], [px + 0.405, 0], [px + 0.405, 0.2], [px + 0.355, 0.2]], { color: strap, z: 0.002 }); }
  cut(o, oval(0, 0.27, 0.035, 0.045, { n: 14 }), { color: strap, z: 0.008 });
  return Object.assign(o, { set(k) { lid.rotation.z = k * 1.35; gold.visible = k > 0.03; } });
}

// a house wall facing us with arched openings at xs; put door() groups at z -0.05 behind it
export function facade(g, xs, { color, w = 1.15, h = 1.75, rise = 0.5, half = 5, top = 3.0, z = 0 } = {}) {
  const holes = xs.map((x) => arch(w, h, rise).map(([a, b]) => [a + x, b + 0.001]));
  const o = node(g, 0, 0, z); cut(o, [[-half, 0], [half, 0], [half, top], [-half, top]], { color, holes });
  cut(o, [[-half, top], [half, top], [half, top + 0.12], [-half, top + 0.12]]);
  for (let x = -half + 0.25; x < half; x += 0.62) cut(o, oval(x, top - 0.17, 0.05, 0.05, { n: 12 }));
  return o;
}
// a clay bowl seen from the side with a strip of water
export function bowl(g, { x = 0, y = 0, z = 0, s = 1, color, water = '#9fd8c8' } = {}) { const o = node(g, x, y, z); o.scale.setScalar(s); cut(o, [[-0.24, 0.15], [0.24, 0.15], [0.19, 0.06], [0.1, 0.012], [0.09, 0], [-0.09, 0], [-0.1, 0.012], [-0.19, 0.06]], { color }); cut(o, [[-0.215, 0.15], [0.215, 0.15], [0.2, 0.168], [-0.2, 0.168]], { color: water, z: -0.002 }); return o; }
// a folded coat laid down
export function coat(g, { x = 0, y = 0, z = 0, s = 1, color, trim = '#3a6a5a' } = {}) { const o = node(g, x, y, z); o.scale.setScalar(s); soft(o, [[-0.36, 0.02], [-0.34, 0.14], [-0.18, 0.2], [0.05, 0.17], [0.26, 0.21], [0.37, 0.12], [0.39, 0.02], [0.1, 0.005], [-0.2, 0.005]], { color }); for (const dy of [0.075, 0.125]) limb(o, [-0.3, dy], [0.3, dy - 0.012], 0.004, 0.004, { color: trim, z: 0.003 }); limb(o, [-0.02, 0.18], [0.04, 0.03], 0.006, 0.006, { color: trim, z: 0.004 }); return o; }
