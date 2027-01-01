import * as R from '../engine/real.js';
import { FILM, LOOK, man, land, plainly, gold, chalk, glide, css } from '../engine/x/ink.js';
import * as M from '../engine/x/p-mixed.js';
import { arm, orient } from '../engine/x/a10.js';
import { tree } from '../engine/x/a4.js';
import { THREE, mix, ramp, inOut, clamp } from '../engine/base.js';

const box = (g, w, h, d, tone, x, y, z) => R.add(g, new THREE.BoxGeometry(w, h, d), chalk(tone), x, y, z);
const grp = (g, x = 0, y = 0, z = 0, ry = 0) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
const sunAt = (y, area) => ({ ...LOOK.sun, area, at: [0, y, 0] });
const youth = (g, o = {}) => man(g, { who: 'young', height: 1.68, head: 'turban', seed: 5, ...o });
const flat = () => 0;
const ink = (g, pts, r, tone = '#3c3c38') => R.add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 40, r, 7), chalk(tone), 0, 0, 0);

// a low writing desk with inkwell, pens, rolled paper and stacked books
function desk(g) {
  box(g, 0.74, 0.035, 0.42, '#b8b8b2', 0, 0.36, 0); box(g, 0.76, 0.012, 0.44, '#e6e6e2', 0, 0.384, 0);
  for (const x of [-0.33, 0.33]) for (const z of [-0.17, 0.17]) box(g, 0.045, 0.34, 0.045, '#a4a49e', x, 0.17, z);
  box(g, 0.66, 0.035, 0.02, '#a4a49e', 0, 0.12, -0.17);
  R.lathe(g, [[0, 0], [0.036, 0], [0.048, 0.022], [0.046, 0.055], [0.022, 0.068], [0.026, 0.082], [0.019, 0.083], [0, 0.07]], chalk('#6c6c66'), 0.19, 0.39, -0.06, 60);
  const p1 = M.reedPen(g, 0.2, 0.0065); p1.position.set(0.186, 0.44, -0.062); p1.rotation.z = 1.18;
  const p2 = M.reedPen(g, 0.19, 0.0062); p2.position.set(-0.04, 0.397, 0.1); p2.rotation.y = 0.35;
  let y = 0.39;
  for (const [i, h] of [0.05, 0.04, 0.045].entries()) { const b = grp(g, -0.22, y, -0.05, 0.14 - i * 0.16); box(b, 0.22 - i * 0.015, h, 0.16, ['#8a8a84', '#b0b0aa', '#787872'][i], 0, h / 2, 0); box(b, 0.2 - i * 0.015, h * 0.72, 0.165, '#eeeeea', 0.014, h / 2, 0); y += h; }
  const roll = R.add(g, new THREE.CylinderGeometry(0.026, 0.026, 0.24, 24).rotateZ(Math.PI / 2), chalk('#e2e2de'), 0.06, 0.416, -0.15); roll.rotation.y = 0.2;
  const leaf = grp(g, 0.02, 0.392, 0.03, -0.12); box(leaf, 0.17, 0.002, 0.22, '#f4f4f0', 0, 0, 0); for (let i = 0; i < 4; i++) box(leaf, 0.11 - (i === 3 ? 0.04 : 0), 0.002, 0.005, '#33332f', (i === 3 ? 0.02 : 0), 0.0015, -0.07 + i * 0.028);
}
// the study wall with its window
function studyWall(g, z = -0.42) { M.bricks(g, 2.6, 2.3, { z, d: 0.2, holes: [{ x: 0, y: 0.82, w: 0.66, h: 0.86 }] }); const o = grp(g, 0, 0, z); for (const s of [-1, 1]) box(o, 0.06, 0.92, 0.3, '#b4b4ae', s * 0.35, 1.25, 0.02); box(o, 0.86, 0.06, 0.36, '#c4c4be', 0, 0.8, 0.05); box(o, 0.86, 0.09, 0.3, '#b4b4ae', 0, 1.74, 0.02); box(o, 0.018, 0.86, 0.03, '#8a8a84', 0, 1.25, -0.02); box(o, 0.66, 0.018, 0.03, '#8a8a84', 0, 1.33, -0.02); return o; }

export default {
  real: true, ...FILM, crisp: true, source: 'Bd5Yn6rSiy8', voice: [0, 24.0], from: -0.6, to: 27.6, hookTo: 3.6, endAt: 24, css: css(90, 74),
  hook: 'شابٌّ يطلب العلم؟<br><em>أبشر</em>', end: '<b>«من يرد الله به خيرا يفقهه في الدين»</b><p>متفق عليه</p><p>الشيخ عبدالسلام الشويعر</p>',
  sfx: [[-0.6, 'room', -36, 4.4], [0.1, 'paper', -31], [1.95, 'rain', -36, 1.9], [3.75, 'wind', -37, 2.6], [6.45, 'paper', -31], [7.0, 'paper', -32], [7.45, 'paper', -33], [7.75, 'room', -37, 1.2], [9.85, 'page', -24], [10.9, 'room', -37, 1.3], [12.25, 'thud', -33], [12.6, 'thud', -30], [13.4, 'wind', -36, 1.2], [14.4, 'rain', -30, 1.6], [16.0, 'wind', -34, 3], [18.55, 'sand', -31, 0.5], [21.3, 'drip', -27, 0.8], [21.7, 'snap', -31], [22.75, 'sand', -30, 0.9], [23.3, 'leaves', -31, 1.6], [24.4, 'birds', -34, 3.2]],
  caps: ['يقول@0 الشيخ@.5 محمد@.82 بن@1.22 عبد@1.34 الوهاب@1.54', 'عليه@2.02 رحمة@2.24 الله:@2.66', 'إنك@3.86 إذا@4.12 رأيت@4.38', 'الشاب@4.74 الحدث@5.16', 'يتتبع@6.49 حلق@7.12 العلم@7.5', 'ويقرأ@8.94 في@9.4 كتبهم@9.58', 'وينظر@10.94 في@11.4 دروسهم@11.56', 'وما@12.22 قالوه@12.58', 'فاعلم@13.87 أن@14.22 الله@14.42', 'أراد@14.78 به@15.18 خيرا،@15.38', 'بحديث@16.6 نبينا@17.3', 'صلى_الله@17.88 عليه_وسلم@18.36', 'من@19.2 خير@19.38 الناس:@19.66', '«من@20.74 يرد@20.9 الله@21.2 به@21.46 خيرا@21.7', 'يفقهه@22.81 في@23.24 الدين»@23.42'],
  shots: [
    // the pen draws an empty study corner: desk, inkwell, reed pens, books
    { at: -9, ...LOOK, sun: sunAt(0.8, 1.6),
      async build(g) {
        const q = grp(g), w = grp(g); desk(q); studyWall(w);
        box(g, 4, 0.04, 2.4, '#e8e8e4', 0, -0.02, 0.4); for (let i = 0; i < 9; i++) box(g, 0.012, 0.002, 2.4, '#6a6a66', -1.4 + i * 0.35, 0.001, 0.4);
        const a = M.drawnBy(w, { lo: 0, hi: 2.35 }), b = M.drawnBy(q, { lo: 0, hi: 0.66 });
        return { frame(t) { a(ramp(t, -2.4, 2.6)); b(ramp(t, -2.1, 2.5)); } };
      },
      cam: (t) => glide(t, -0.6, 2.6, [0.34, 1.36, 2.9, 0, 0.72, -0.2, 34], [0.08, 1.16, 2.35, 0, 0.66, -0.2, 34]) },
    // mercy: soft rain falls on drawn hills beyond the study window
    { at: 1.95, ...LOOK, sun: sunAt(1.2, 3),
      async build(g) {
        studyWall(g); const h = land(g, (x, z) => 0.5 + 0.7 * R.smooth(3, 14, -z) * R.fbm(x * 0.25 + 2, z * 0.25, 4));
        const q = grp(g, 0, 0, 0); await tree(q, { x: 0.55, y: h(0.55, -5) - 0.1, z: -5, h: 1.5, r: 0.06, seed: 6, leaves: 0.9 }); plainly(q.children.at(-1), '#a0a09a');
        M.inkCloud(g, { x: -0.5, y: 2.0, z: -7, s: 0.34, seed: 4 });
        const rain = M.inkRain(g, 150, [1.6, 2.2, 1.6], [0, 1.4, -1.5], { len: 0.09, thick: 0.0035, speed: 1.7 });
        return { frame(t) { rain(t, 0.25 + 0.75 * ramp(t, 2.2, 0.8)); } };
      },
      cam: (t) => glide(t, 1.95, 1.8, [0.06, 1.34, 1.75, 0, 1.25, -0.5, 34], [0, 1.3, 1.2, 0, 1.24, -0.5, 34]) },
    // a young man walks into a street whose houses are still being drawn
    { at: 3.8, ...LOOK, sun: { ...LOOK.sun, area: 9, at: [0, 1, -4] },
      async build(g) {
        land(g, flat); M.inkTufts(g, 150, [-1.1, 1.1], [-14, 2.5], { size: 0.07, keep: (x) => Math.abs(x) > 0.45 });
        const draw = [[-2.15, -1.6, 2.5, 0.9, 1], [2.15, -2.7, 2.9, 0.82, 2], [-2.25, -5.0, 3.1, 0.62, 3], [2.25, -6.0, 2.4, 0.7, 4], [-2.15, -8.4, 2.7, 0.45, 5], [2.2, -9.4, 3, 0.4, 6]].map(([x, z, h, full, s], i) => { const q = grp(g); M.inkHouse(q, { x, z, ry: x < 0 ? Math.PI / 2 : -Math.PI / 2, w: 2.5, h, seed: s, door: x < 0 ? 0.6 : -0.6 }); return [M.drawnBy(q, { lo: 0, hi: h + 0.35 }), full, 2.7 + i * 0.18]; });
        for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) box(g, 0.06, 3.1, 0.06, '#9a9a94', s * 1.02, 1.55, -8.2 - i * 0.8); box(g, 0.05, 0.05, 2.2, '#9a9a94', s * 1.02, 2.3, -9); }
        M.bricks(g, 2.4, 0.75, { z: -13, x: 0 });
        const m = await youth(g);
        return { frame(t) { for (const [d, full, a] of draw) d(full * inOut(ramp(t, a, 2.4))); const z = 1.0 - 0.66 * (t - 3.75); m.root.position.set(0.06, 0, z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.75, pace: 1.35, wind: 0.4, look: 0.25 * Math.sin((t - 4.2) * 1.6) }); } };
      },
      cam: (t) => glide(t, 3.75, 2.6, [0.55, 1.85, 4.9, 0, 1.35, -3, 42], [0.25, 2.1, 4.5, 0, 1.25, -3, 42]) },
    // doorways with lanterns are drawn one after another along his way
    { at: 6.35, ...LOOK, sun: { ...LOOK.sun, area: 8, at: [0, 1, -2] },
      async build(g) {
        land(g, flat); M.inkTufts(g, 200, [-2.4, 2.4], [-12, 2], { size: 0.08, keep: (x) => Math.abs(x) > 0.5 });
        for (let i = 0; i < 16; i++) box(g, 0.3 + 0.12 * M.hs(i), 0.015, 0.22, '#c4c4be', (M.hs(i, 2) - 0.5) * 0.35 + 0.22 * Math.sin(i * 0.9), 0.006, 0.4 - i * 0.42);
        const doors = [];
        for (const [x, z, ry, at, lamp, s] of [[-0.85, -1.5, 0.42, 6.3, 1, 2], [0.88, -3.2, -0.42, 6.95, -1, 3], [0.16, -5.9, 0, 7.2, 1, 4]]) { const q = grp(g); await M.inkDoor(q, { x, z, ry, w: 1.35, lamp: lamp, seed: s }); doors.push([M.drawnBy(q, { lo: 0, hi: 2.65 }), at]); }
        const m = await youth(g);
        return { frame(t) { for (const [d, a] of doors) d(ramp(t, a, 0.42)); const z = 1.25 - 0.55 * (t - 6.35); m.root.position.set(-0.22 - 0.04 * (t - 6.35), 0, z); m.root.rotation.y = Math.PI + 0.06; m.pose(t, { walk: 0.7, pace: 1.3, wind: 0.3, look: 0.3 * ramp(t, 6.4, 0.4) - 0.55 * ramp(t, 7.0, 0.4) + 0.4 * ramp(t, 7.45, 0.4) }); } };
      },
      cam: (t) => glide(t, 6.35, 1.4, [0.15, 2.35, 4.6, 0, 1.15, -2.2, 44], [0, 2.5, 4.0, 0, 1.05, -2.4, 44]) },
    // inside: a circle of study seen from above, and he takes his place in it
    { at: 7.75, ...LOOK, sun: { ...LOOK.sun, area: 2.5, at: [0, 0.3, 0], el: 55 },
      async build(g) {
        land(g, flat);
        const disc = (r, tone, y) => { const d = R.add(g, new THREE.CylinderGeometry(r, r, 0.006, 96), chalk(tone), 0, y, 0); d.castShadow = false; };
        disc(1.32, '#55554f', 0.002); disc(1.27, '#e8e8e4', 0.006); disc(1.15, '#8a8a84', 0.01); disc(1.12, '#f0f0ec', 0.014); disc(0.34, '#77776f', 0.018); disc(0.31, '#eeeeea', 0.022);
        for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283; const b = box(g, 0.05, 0.004, 0.05, '#66665f', Math.cos(a) * 1.21, 0.012, Math.sin(a) * 1.21); b.rotation.y = -a + 0.78; }
        const l = grp(g); await R.put(l, 'wooden_lantern_01', { size: 0.34, y: 0.024 }); plainly(l, '#9a9a94');
        const L = [];
        for (const [a, o, k] of [[-1.15, { seed: 3, head: 'hood' }, 0], [1.2, { seed: 7, head: 'turban' }, 1], [2.75, { seed: 11, who: 'old' }, 2], [-2.6, { seed: 13, head: 'turban', who: 'lean' }, 3], [0.12, { who: 'young', height: 1.68, head: 'turban' }, 4]]) {
          const m = await man(g, o); m.root.position.set(0.78 * Math.sin(a), 0.015, 0.78 * Math.cos(a)); m.root.rotation.y = a + Math.PI; L.push([m, k]);
          if (k < 4 || true) { const s = grp(g, 0.46 * Math.sin(a), 0.02, 0.46 * Math.cos(a), a); for (const sd of [-1, 1]) { const leg = box(s, 0.22, 0.14, 0.016, '#a8a8a2', 0, 0.065, 0); leg.rotation.x = sd * 0.6; } const bk = M.lineBook(s, { y: 0.15, w: 0.1, d: 0.14, seed: k + 2 }); bk.rotation.x = 0.25; }
        }
        return { frame(t) { for (const [m, k] of L) m.pose(t + k * 1.7, { sit: 1, wind: 0, nod: 0.2 + 0.07 * Math.sin(t * 1.6 + k * 2), lean: k === 4 ? 0.06 + 0.1 * (1 - ramp(t, 7.8, 0.8)) : 0.08, L: [0.14, 0.9, 0.27], R: [-0.14, 0.92, 0.29] }); } };
      },
      cam: (t) => glide(t, 7.75, 1.2, [0.5, 3.7, 2.8, 0, 0.1, -0.05, 44], [0.1, 3.95, 2.0, 0, 0.1, -0.1, 44]) },
    // he reads: the book from above, a finger under the line, then the leaf turns
    { at: 8.9, ...LOOK, sun: { ...LOOK.sun, az: 140, el: 44, area: 0.6, at: [0, 0, 0] },
      async build(g) {
        box(g, 2, 0.05, 1.6, '#d4d4ce', 0, -0.043, 0); for (let i = 0; i < 12; i++) box(g, 0.0025, 0.002, 1.6, '#55554f', -0.66 + i * 0.12, -0.017, 0);
        const bk = M.lineBook(g, { w: 0.15, d: 0.215, seed: 3 });
        const h = await arm(g, 'right', { robe: '#d8c7a4', len: 0.5, wide: 1 }); plainly(h, '#8e8e88'); h.children[0].children.at(-1).material = chalk('#62625c');
        const pen = M.reedPen(g, 0.17, 0.0048); pen.position.set(-0.215, -0.012, 0.08); pen.rotation.y = 1.2;
        const dir = [-0.3, -0.24, -0.92];
        return { frame(t) {
          const run = inOut(ramp(t, 9.0, 0.85)), off = inOut(ramp(t, 9.78, 0.3)) - inOut(ramp(t, 10.55, 0.34));
          const tip = [mix(0.105, 0.028, run) + 0.07 * off, 0.056 + 0.045 * off, mix(-0.012, -0.018, run) + 0.12 * off];
          orient(h, dir, [-0.72, -0.68, 0.12]);
          const d = new THREE.Vector3(0.022, 0.178, 0.012).applyQuaternion(h.quaternion);
          h.position.set(tip[0] - d.x, tip[1] - d.y, tip[2] - d.z); h.curl([0.6, 0.03, 0.95, 1.05, 1.1]);
          bk.turn(1 - inOut(ramp(t, 9.9, 0.7)));
        } };
      },
      cam: (t) => glide(t, 8.9, 2.0, [0.035, 0.82, 0.54, 0.012, 0.0, 0.03, 38], [0.02, 0.76, 0.48, 0.012, 0.0, 0.028, 37]) },
    // he bends over the lessons at his stand, the shelves of others behind
    { at: 10.9, ...LOOK, sun: { ...LOOK.sun, area: 2.5, at: [0, 0.6, -0.4] },
      async build(g) {
        box(g, 5, 0.04, 4, '#e6e6e2', 0, -0.02, 0); for (let i = 0; i < 14; i++) box(g, 0.01, 0.002, 4, '#66665f', -2.1 + i * 0.32, 0.001, 0);
        M.bricks(g, 3, 2.4, { z: -1.35 });
        for (const y of [1.05, 1.45]) { box(g, 1.5, 0.035, 0.2, '#a8a8a2', 0.1, y, -1.17); let x = -0.6; for (let i = 0; x < 0.72; i++) { const w = 0.05 + 0.05 * M.hs(i, y * 7), h = 0.2 + 0.12 * M.hs(i, y * 13); M.inkBook(g, { x: x + w / 2, y: y + 0.018, z: -1.17, w: w - 0.008, h, d: 0.15, tone: ['#8a8a84', '#b8b8b2', '#6e6e68', '#d0d0ca'][i % 4] }); x += w; } }
        const s = grp(g, 0, 0, -0.52); for (const sd of [-1, 1]) { const leg = box(s, 0.34, 0.4, 0.025, '#a8a8a2', 0, 0.17, 0); leg.rotation.x = sd * 0.5; }
        const bk = M.lineBook(s, { y: 0.38, w: 0.17, d: 0.24, seed: 8 }); bk.rotation.x = 0.5;
        let y = 0; for (const [i, h] of [0.07, 0.06, 0.055, 0.05].entries()) { const b = grp(g, 0.56, y, -0.35, -0.2 + i * 0.17); box(b, 0.3 - i * 0.02, h, 0.22, ['#8a8a84', '#b0b0aa', '#787872', '#c0c0ba'][i], 0, h / 2, 0); box(b, 0.27 - i * 0.02, h * 0.7, 0.225, '#eeeeea', 0.02, h / 2, 0); y += h; }
        const l = grp(g); await R.put(l, 'wooden_lantern_01', { x: -0.62, z: -0.55, size: 0.42 }); plainly(l, '#9a9a94');
        const m = await youth(g);
        return { frame(t) { m.root.position.set(-0.04, 0.005, 0.06); m.root.rotation.y = Math.PI + 0.1; m.pose(t, { sit: 1, wind: 0, lean: 0.06 + 0.18 * inOut(ramp(t, 11.0, 0.9)), nod: 0.14 + 0.2 * inOut(ramp(t, 11.1, 0.8)), look: -0.1 * ramp(t, 11.5, 0.5), L: [0.17, 0.98, 0.42], R: [-0.17, 0.98, 0.42], palmL: [0, -1, 0], palmR: [0, -1, 0] }); bk.turn(1 - inOut(ramp(t, 11.5, 0.6))); } };
      },
      cam: (t) => glide(t, 10.9, 1.35, [1.35, 2.15, 2.6, 0, 0.6, -0.45, 36], [1.0, 1.9, 2.3, 0, 0.62, -0.5, 36]) },
    // what the scholars said fills the shelves, and one line of understanding is gilded
    { at: 12.2, ...LOOK, sun: { ...LOOK.sun, area: 1.4, at: [0, 1.2, 0] },
      async build(g) {
        M.bricks(g, 2.4, 2.6, { z: -0.16 });
        for (const y of [0.52, 0.9, 1.28, 1.66]) { box(g, 1.06, 0.04, 0.26, '#a4a49e', 0, y, 0); box(g, 1.06, 0.012, 0.01, '#55554f', 0, y - 0.012, 0.135); }
        for (const x of [-0.545, 0.545]) box(g, 0.05, 1.26, 0.28, '#a4a49e', x, 1.09, 0);
        const L = []; let gilt = null;
        for (const [row, y] of [0.54, 0.92, 1.3].entries()) { let x = -0.5; for (let i = 0; x < 0.48; i++) { const w = Math.min(0.5 - x, 0.045 + 0.055 * M.hs(i, row + 2)), h = 0.22 + 0.11 * M.hs(i, row + 9), special = row === 1 && !gilt && x > -0.08; const b = M.inkBook(g, { x: x + w / 2, y, z: 0.03, w: w - 0.006, h: special ? 0.34 : h, d: 0.17, tone: special ? '#d8d8d4' : ['#8a8a84', '#c0c0ba', '#66665f', '#d8d8d4', '#a0a09a'][(i * 3 + row) % 5], band: special ? gold() : null }); if (special) { gilt = b; b.children[0].material = gold(); b.position.z = 0.07; } else L.push([b, 12.08 + 0.62 * (((row * 7 + i * 5) % 22) / 22)]); x += w; } }
        return { frame(t) { for (const [b, a] of L) { const k = ramp(t, a, 0.16); b.visible = k > 0.001; b.position.z = 0.03 + 0.22 * (1 - k) * (1 - k); } const k = inOut(ramp(t, 12.45, 0.3)); gilt.visible = k > 0.001; gilt.position.z = 0.075 + 0.3 * (1 - k); } };
      },
      cam: (t) => glide(t, 12.2, 1.3, [0.12, 1.22, 2.75, 0, 1.08, 0, 34], [0.02, 1.18, 2.3, 0, 1.08, 0, 34]) },
    // open ploughed land, and the good comes down on it: rain
    { at: 13.4, ...LOOK, sun: { ...LOOK.sun, area: 10, at: [0, 0, -4] },
      async build(g) {
        const h = land(g, (x, z) => 0.055 * Math.abs(Math.sin(x * 4.6 + 0.3 * Math.sin(z * 0.7))) * R.smooth(22, 8, -z) + R.smooth(16, 45, -z) * 5 * R.fbm(x * 0.08 + 3, z * 0.08, 4));
        for (let i = -6; i <= 6; i++) { const x = (i * Math.PI) / 4.6, pts = []; for (let j = 0; j <= 20; j++) { const z = 2.6 - j * 0.9, X = x - (0.3 * Math.sin(z * 0.7)) / 4.6; pts.push([X, h(X, z) + 0.004, z]); } ink(g, pts, 0.01, '#8a8a84'); }
        M.inkTufts(g, 130, [-5, 5], [-20, 1.5], { h, size: 0.08, keep: (x) => Math.abs(x) > 1.2 });
        const q = grp(g); await tree(q, { x: 2.2, y: h(2.2, -10) - 0.1, z: -10, h: 2.6, r: 0.11, seed: 9, leaves: 0.8 }); plainly(q, '#a0a09a');
        const c = [M.inkCloud(g, { x: -2.6, y: 6.2, z: -20, s: 1.35, seed: 2 }), M.inkCloud(g, { x: 2.8, y: 7.2, z: -22, s: 1.6, seed: 5 }), M.inkCloud(g, { x: 0.4, y: 5.2, z: -16, s: 1.0, seed: 8 })];
        const rain = M.inkRain(g, 520, [7, 5, 10], [0, 2.5, -4], { len: 0.2, thick: 0.007 });
        return { frame(t) { c.forEach((o, i) => (o.position.x += 0) || (o.position.x = [-2.6, 2.8, 0.4][i] + (1 - inOut(ramp(t, 13.4, 1.6))) * [-2.4, 2.4, -1.4][i])); rain(t, 0.05 * ramp(t, 14.3, 0.3) + 0.95 * inOut(ramp(t, 14.6, 1.1))); } };
      },
      cam: (t) => glide(t, 13.4, 2.7, [0.3, 1.25, 3.4, 0, 1.15, -8, 44], [0, 2.0, 3.6, 0, 1.1, -8, 44]) },
    // the town he saw being drawn now stands, and a seed drifts down into the furrow
    { at: 16.0, ...LOOK, sun: { ...LOOK.sun, area: 8, at: [0, 0, -4] },
      async build(g) {
        const h = land(g, (x, z) => 0.045 * Math.abs(Math.sin(x * 7)) * R.smooth(6, 2, -z));
        for (const [x, z, w, hh, ry, s] of [[-2.9, -11, 2.4, 2.2, 0.35, 1], [-0.9, -14, 2.2, 3.1, 0.1, 2], [1.3, -12, 2.6, 2.4, -0.2, 3], [3.4, -15, 2.4, 2.8, -0.45, 4], [-5, -17, 2.8, 2.4, 0.5, 5], [5.6, -20, 3, 2.6, -0.5, 6]]) M.inkHouse(g, { x, z, w, h: hh, ry, seed: s, door: s % 2 ? 0.6 : -0.6 });
        const q = grp(g); await tree(q, { x: 2.9, y: -0.1, z: -9.5, h: 2.7, r: 0.1, seed: 4, leaves: 0.9 }); plainly(q, '#a0a09a');
        M.inkTufts(g, 160, [-4, 4], [-9, -1.2], { h, size: 0.07 });
        for (let i = -6; i <= 6; i++) { const x = i * 0.19 + 0.095; ink(g, [...Array(9)].map((_, j) => { const z = 1.4 - j * 0.45; return [x + 0.012 * Math.sin(j * 2 + i), h(x, z) + 0.002, z]; }), 0.0045, '#8a8a84'); }
        for (let i = 0; i < 70; i++) { const p = R.add(g, new THREE.DodecahedronGeometry(0.006 + 0.012 * M.hs(i, 3), 0), chalk('#9a9a94'), (M.hs(i, 4) - 0.5) * 1.4, 0.006, (M.hs(i, 5) - 0.6) * 1.1); p.rotation.set(i, i * 2, 0); p.scale.y = 0.6; }
        const b = R.birds(g, 7, { at: [-7, 5, -26], size: 0.45 });
        const seed = M.almond(g, 0.046);
        const bed = R.add(g, new THREE.CylinderGeometry(0.075, 0.085, 0.004, 40), chalk('#77776f'), 0.01, 0.002, 0.005); bed.castShadow = false;
        const dust = [...Array(9)].map((_, i) => R.add(g, new THREE.DodecahedronGeometry(0.0045, 0), chalk('#4a4a45'), 0, -1, 0));
        return { frame(t) {
          const k = clamp((t - 16.2) / 2.35), e = 1 - (1 - k) * (1 - k);
          seed.position.set(mix(-0.32, 0.01, e) + 0.06 * Math.sin(k * 9) * (1 - k), mix(1.2, 0.045, e), mix(-0.2, 0, e)); seed.rotation.z = 2.6 * (1 - e) + 1.25 * e;
          const d = clamp((t - 18.55) / 0.45); dust.forEach((p, i) => { p.visible = d > 0 && d < 1; p.position.set(Math.cos(i * 2.4) * 0.11 * d, 0.05 + 0.08 * Math.sin(Math.PI * d) * (0.5 + M.hs(i)), Math.sin(i * 2.4) * 0.09 * d); });
          b(t - 16);
        } };
      },
      cam: (t) => glide(t, 16.0, 2.9, [0, 1.0, 2.5, 0, 0.72, -3, 40], [0.02, 0.44, 1.15, 0, 0.13, -0.6, 40]) },
    // the earth cut open: one seed among the stones; water reaches it, it splits, its root goes deep
    { at: 19.1, ...LOOK, sun: { az: 118, el: 48, power: 4.2, color: '#ffffff', area: 3, at: [0, -0.5, 0], soft: 0.01 },
      async build(g) {
        M.cutEarth(g, { w: 5, depth: 2.2 }); M.inkTufts(g, 60, [-1.4, 1.4], [-0.5, -0.04], { size: 0.09 });
        for (const [x, w, hh, s] of [[-2.6, 2.2, 1.9, 1], [2.5, 2.4, 2.3, 3]]) M.inkHouse(g, { x, z: -11, w, h: hh, seed: s });
        const hole = R.add(g, new THREE.SphereGeometry(0.115, 40, 30), chalk('#bdbdb7'), 0, -0.48, 0.006); hole.scale.set(1, 1.18, 0.12); hole.castShadow = false;
        const half = [-1, 1].map((s) => { const p = grp(g, 0, -0.565, 0.065), m = M.almond(p, 0.084, s); m.position.y = 0.084; return [p, s]; });
        const germ = R.add(g, new THREE.SphereGeometry(0.026, 24, 18), chalk('#f4f4f0'), 0, -0.48, 0.07);
        const root = M.inkRoots(g, { x: 0, y: -0.55, z: 0.055, len: 1.2, thick: 0.022, spread: 1.1 });
        const drop = grp(g); const d0 = R.add(drop, new THREE.SphereGeometry(0.028, 24, 18), chalk('#2f2f2b'), 0, 0, 0); d0.scale.set(0.85, 1.15, 0.85); R.add(drop, new THREE.ConeGeometry(0.023, 0.05, 16), chalk('#2f2f2b'), 0, 0.045, 0); R.add(drop, new THREE.SphereGeometry(0.008, 12, 8), chalk('#f8f8f4'), -0.008, 0.004, 0.026);
        const stem = ink(g, [[0, -0.47, 0.07], [0.012, -0.3, 0.07], [-0.006, -0.14, 0.06], [0.004, 0.05, 0.03], [0.0, 0.2, 0.0]], 0.014, '#f4f4f0'), st = stem.geometry;
        return { frame(t) {
          const fall = clamp((t - 20.75) / 0.75); drop.visible = t > 20.5 && t < 21.5; drop.position.set(0, mix(0.42, -0.4, fall * fall), 0.07);
          hole.material = chalk(t > 21.45 ? '#90908a' : '#bdbdb7');
          const open = inOut(ramp(t, 21.68, 0.55)); for (const [p, s] of half) { p.rotation.z = -s * 0.75 * open; p.position.x = s * 0.018 * open; }
          germ.visible = open > 0.05; germ.scale.setScalar(Math.max(0.01, open));
          root(0.94 * inOut(ramp(t, 21.95, 1.05)));
          const up = ramp(t, 22.6, 0.4); stem.visible = up > 0.01; st.setDrawRange(0, Math.ceil(up * 40) * 7 * 6);
        } };
      },
      cam: (t) => { const k = inOut(ramp(t, 22.1, 0.85)), n = inOut(ramp(t, 19.1, 2.4)); return [0, mix(mix(-0.2, -0.38, n), -0.78, k), mix(mix(2.75, 2.15, n), 2.9, k), 0, mix(mix(-0.28, -0.42, n), -0.82, k), 0, 36]; } },
    // the tree stands over its deep roots and its fruit turns to gold
    { at: 22.98, ...LOOK, sun: { az: 130, el: 45, power: 4.2, color: '#ffffff', area: 4, at: [0, 0.6, 0], soft: 0.01 },
      async build(g) {
        M.cutEarth(g, { w: 7, depth: 2.2, z: 0 }); M.inkTufts(g, 130, [-2.4, 2.4], [-1.6, -0.04], { size: 0.11, keep: (x, z) => Math.abs(x) > 0.25 || z < -0.5 });
        for (const [x, z, w, hh, s] of [[-3.4, -12, 2.2, 1.9, 1], [3.2, -12, 2.4, 2.3, 3], [-6, -15, 2.4, 2.2, 5], [6, -16, 2.6, 2, 2]]) M.inkHouse(g, { x, z, w, h: hh, seed: s });
        const root = M.inkRoots(g, { x: 0, y: -0.04, z: 0.06, len: 1.55, thick: 0.07, spread: 1.5, seed: 11 });
        const q = grp(g); await tree(q, { x: 0, y: -0.06, z: -0.12, h: 2.35, r: 0.11, seed: 3, leaves: 0.75 }); plainly(q, '#a6a6a0'); const grow = M.drawnBy(q, { lo: 0, hi: 3 });
        const fruit = [...Array(30)].map((_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.6) / 30), f = grp(g, -0.02 + 0.68 * r * Math.cos(a), 1.56 + 0.46 * r * Math.sin(a), 0.42 - 0.2 * r + 0.12 * M.hs(i)); const s = R.add(f, new THREE.SphereGeometry(0.066, 28, 20), chalk('#dcdcd8'), 0, 0, 0); s.scale.y = 1.08; ink(f, [[0, 0.06, 0], [0.012, 0.09, 0], [0.03, 0.105, 0]], 0.005, '#33332f'); const lf = R.add(f, new THREE.SphereGeometry(0.03, 12, 8), chalk('#8a8a84'), 0.045, 0.108, 0); lf.scale.set(1.2, 0.45, 0.2); lf.rotation.z = 0.5; return [f, s, 23.38 + 0.42 * M.hs(i, 7)]; });
        return { frame(t) { root(0.88 + 0.12 * ramp(t, 22.98, 0.5)); grow(0.42 + 0.58 * inOut(ramp(t, 22.9, 0.5))); for (const [f, s, a] of fruit) { const k = ramp(t, a - 0.18, 0.18); f.visible = k > 0.001; f.scale.setScalar(Math.max(0.001, k * (1 + 0.25 * Math.sin(Math.PI * k)))); s.material = t > a + 0.05 ? gold() : chalk('#dcdcd8'); } } };
      },
      cam: (t) => glide(t, 22.98, 3.9, [0, 0.35, 6.4, 0, 0.35, 0, 38], [0.15, 0.55, 7.3, 0, 0.5, 0, 38]) },
  ],
};
