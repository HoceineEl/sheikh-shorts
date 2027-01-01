import * as R from '../engine/real.js';
import * as D from '../engine/x/deep.js';
import * as X from '../engine/x/a6.js';
import * as P8 from '../engine/x/a8.js';
import { thornBranch } from '../engine/x/a4.js';
import { FILM, NIGHT, MACRO, SUN, man, dusk, air, specks, glide, ease, css } from '../engine/x/look.js';
import { hs } from '../engine/x/stone.js';
import { ropeNet } from '../engine/x/p-deep-a.js';
import { THREE, mix, ramp, clamp } from '../engine/base.js';

// one great net of knotted rope: a single cut makes the whole of it shiver. Gold is only the ache, and every knot shares it
const S = R.smooth, V = (x, y, z) => new THREE.Vector3(x, y, z);
const NETL = { ...NIGHT, env: 0.1, exp: 1.5, fog: ['#04161d', 0.03], sun: { ...SUN, az: -130, el: 34, power: 5.5, area: 4.5, at: [0, 3, 0] }, lens: 0.008, bloom: 0.17 };
const COLS = 7, ROWS = 11, MID = 5 * COLS + 3;
const hurtEdge = (E) => E.findIndex(([a, b]) => a === MID && b === MID + 1);

// the net hung in the dark over bare ground; returns the net and a frame for the air around it
async function hung(g, { cutAt = true, floor = true } = {}) {
  const probe = new THREE.Group(), e = hurtEdge((await ropeNet(probe, { cols: COLS, rows: ROWS })).E), n2 = await ropeNet(g, { cols: COLS, rows: ROWS, cutAt: cutAt ? e : null });
  if (floor) await R.ground(g, 'rock_ground_02', (x, z) => 0.05 * (R.fbm(x * 0.8, z * 0.8, 4) - 0.5), { size: 70, seg: 160, rep: 0.5, color: '#4a5154' });
  const a = air(g, { at: [0, 2.6, 0], area: [6, 6, 5] }); dusk(g, 0.42, { at: [0, 3, -30], size: 30 }); R.lamp(g, -2.4, 4.4, 2.2, { color: '#8fd6e4', power: 9, far: 7 }); R.lamp(g, 2.2, 1.4, 1.6, { color: '#6fb6c9', power: 4, far: 5 });
  return { net: n2, air: a };
}
// everyone leans toward a centre by k
const toward = (c, k, reach = 0.9) => (i, t, n) => { const dx = c[0] - n[0], dy = c[1] - n[1], d = Math.hypot(dx, dy); if (d > reach || d < 1e-3) return null; const w = k * (1 - d / reach); return [dx * w, dy * w, 0.18 * w]; };
// the shiver running out from the hurt knot, `since` seconds after the cut
const shiver = (c, since, amp = 0.075) => (i, t, n) => { const d = Math.hypot(n[0] - c[0], n[1] - c[1]), q = since - d / 1.6; if (q <= 0) return null; const a = amp * Math.exp(-q * 0.55) * Math.min(1, q * 7); return [a * 0.7 * Math.sin(q * 23 + i), a * 0.5 * Math.sin(q * 27 + i * 2), a * 1.6 * Math.sin(q * 19 - d * 2)]; };
const ache = (c, since, hold = 0.75) => (x, y) => { const d = Math.hypot(x - c[0], y - c[1]), q = since - d / 1.6; return q <= 0 ? 0 : hold * 0.7 * Math.min(1, q * 4) + 1.8 * Math.exp(-(((q - 0.22) / 0.2) ** 2)); };
const EYE = [0.07, 0.115, 0.165];
// a mat under the net with a man on it who cannot lie still
async function bed(g, x, z, ry) {
  const o = new THREE.Group(); o.position.set(x, 0.01, z); o.rotation.y = ry; g.add(o);
  await P8.pillow(o, { w: 1.0, h: 0.13, d: 2.15, z: 0, color: '#6d6a5e', soft: 0.25, seed: 3 }); await P8.pillow(o, { w: 0.52, h: 0.13, d: 0.34, y: 0.11, z: -0.84, color: '#b9b29c', seed: 5, dent: 0.05 });
  return o;
}

export default {
  real: true, ...FILM, css: css(82, 76),
  source: 'jasad-cut', voice: [0, 43.2], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, to: 46.5, hookTo: 4.2, endAt: 43.3, hook: 'مثل المؤمنين<br><em>مثل الجسد</em>', end: '<b>«تداعى له سائر الجسد»</b><p>متفق عليه<br><span style="font-size:42px">من دروس الشيخ عبد الرزاق البدر</span></p>', ref: 'متفق عليه',
  caps: ['حديث@0 النعمان@.54 بن@1.42 بشير@1.76', 'رضي@2.28 الله@2.68 عنهما@3.82', 'قال@4.34 رسول@4.96 الله@5.48 ﷺ@5.78', 'مثل@7.96 المؤمنين@9.11 في@9.76 توادّهم@9.98', 'وتراحمهم@11.64 وتعاطفهم@13.05', 'مثل@14.58 الجسد@15.02', 'إذا@15.92 اشتكى@16.3 منه@16.78 عضو@17.1', 'تداعى@17.62 له@18.5 سائر@18.68 الجسد@19.32', 'بالسهر@20.85 والحمّى@21.34', 'متفق@22.02 عليه@22.7', 'ومعلوم@24.92 أن@25.54', 'الجسد@26.06 الواحد@27.08', 'يألم@28.78 كله@29.24 لألم@29.92 بعضه@30.54', 'إذا@31.88 كان@32.02 الضرس@32.34', 'الإنسان@33.3 مثلًا@34.08 يؤلمه@34.4', 'أو@34.98 إصبعه@35.2 يؤلمه@35.86', 'أو@36.82 عينه@37 تؤلمه@37.42', 'لا@38.99 يكون@39.14 الألم@39.5', 'مختصًّا@39.88 بها@40.42', 'بل@40.72 الجسم@41.12 كله@41.66 يتداعى@42.14'],
  sfx: [[-0.6, 'night', -34, 8.2], [4.3, 'wind', -34, 3.4], [7.8, 'cloth', -30], [11.6, 'cloth', -31], [14.5, 'night', -36, 3], [17.12, 'snap', -16], [17.62, 'wind', -26, 3], [20.85, 'fire', -36, 3], [24.9, 'night', -36, 7], [26.4, 'cloth', -28], [28.8, 'drip', -24], [31.6, 'night', -37, 9], [40.6, 'wind', -30, 5]],
  shots: [
    // the hadith of Numan: out of the dark, a great net of rope hangs, barely stirring. Nobody
    { at: -9, ...NETL,
      async build(g) { const h = await hung(g); return { frame(t) { h.air(t); h.net.frame(t); } }; },
      cam: (t) => glide(t, -0.6, 4.9, [1.6, 1.2, 6.6, 0, 2.7, 0, 48], [-0.5, 2.2, 5.4, 0, 2.7, 0, 46]) },
    // said the Messenger: one knot close, its three strands and loose fibres. Nobody
    { at: 4.2, ...NETL, env: 0.2, lens: 0.0035, hand: 0.25, sun: { ...SUN, az: -125, el: 38, power: 5, area: 0.8, at: [0, 2.6, 0] },
      async build(g) { const h = await hung(g, { floor: false }), c = h.net.N[MID]; R.lamp(g, c[0] - 0.35, c[1] + 0.2, c[2] + 0.4, { color: '#9fdcea', power: 0.9, far: 1.6 }); this.c = c; return { frame(t) { h.air(t); h.net.frame(t); } }; },
      cam(t) { const c = this.c ?? [0, 2.6, 0], p = ease(ramp(t, 4.2, 3.5)); return [c[0] + mix(0.26, -0.06, p), c[1] + mix(-0.08, 0.06, p), c[2] + mix(0.62, 0.85, p), c[0], c[1], c[2], 34]; } },
    // the believers in their love for one another: the knots draw in toward one, as arms close
    { at: 7.65, ...NETL,
      async build(g) { const h = await hung(g, { floor: false }), c = h.net.N[MID]; this.c = c; return { frame(t) { h.air(t); const k = ease(ramp(t, 9.2, 1.4)) * 0.42; h.net.frame(t, { pull: toward(c, k, 1.5) }); } }; },
      cam: (t) => glide(t, 7.65, 3.9, [-0.9, 2.6, 3.2, 0, 2.75, 0, 40], [0.2, 2.75, 2.7, 0, 2.75, 0, 40]) },
    // their mercy and their care: where one knot sags the others take up the weight, and they move as one breath
    { at: 11.5, ...NETL,
      async build(g) { const h = await hung(g, { floor: false }), c = h.net.N[MID - COLS * 2]; return { frame(t) { h.air(t); const down = ease(ramp(t, 11.5, 0.5)), up = ease(ramp(t, 12.2, 1.1)), br = Math.sin((t - 13.05) * 3.6) * S(13.0, 13.5, t);
        h.net.frame(t, { pull: (i, tt, n) => { const d = Math.hypot(n[0] - c[0], n[1] - c[1]), w = Math.max(0, 1 - d / 1.4); const sag = down * (1 - up * 0.85) * w * w; return [(c[0] - n[0]) * 0.1 * up * w, -0.5 * sag + 0.03 * br, 0.05 * br * Math.cos(n[1])]; } }); } }; },
      cam: (t) => glide(t, 11.5, 3.1, [0.9, 2.1, 3.4, 0, 1.75, 0, 42], [-0.4, 2.2, 3.9, 0, 1.9, 0, 42]) },
    // like one body: the whole net in one frame, until one strand parts at the middle
    { at: 14.5, ...NETL,
      async build(g) { const h = await hung(g); const c = h.net.N[MID], d = h.net.N[MID + 1], m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2, c[2]]; this.m = m; return { frame(t) { h.air(t); const cut = t - 17.1; h.net.frame(t, { cut: Math.max(0, cut), glow: cut > 0 ? (x, y) => 2.6 * Math.exp(-((Math.hypot(x - m[0], y - m[1]) / 0.38) ** 2)) : () => 0, pull: cut > 0 ? shiver(m, cut * 0.35, 0.05) : () => null }); } }; },
      cam(t) { const m = this.m ?? [0.1, 2.65, 0], p = ease(ramp(t, 15.5, 1.5)); return [mix(0.3, m[0] - 0.25, p), mix(2.5, m[1] - 0.05, p), mix(6.4, 2.1, p), mix(0, m[0], p), mix(2.75, m[1], p), 0, mix(46, 38, p)]; } },
    // and all the rest of the body answers it: the shiver and the ache run out knot by knot to the edges
    { at: 17.55, ...NETL, env: 0.08,
      async build(g) { const h = await hung(g); const c = h.net.N[MID], m = [c[0] + 0.25, c[1], c[2]]; return { frame(t) { h.air(t); const s = t - 17.6; h.net.frame(t, { cut: t - 17.1, glow: ache(m, s, 0.65), pull: shiver(m, s, 0.1) }); } }; },
      cam: (t) => glide(t, 17.55, 3.3, [0.15, 2.65, 2.4, 0.1, 2.65, 0, 40], [-0.5, 2.5, 7.0, 0, 2.75, 0, 46]) },
    // with sleeplessness and fever: all night it stays lit and trembling, hot and dim by turns
    { at: 20.75, ...NETL, env: 0.07,
      async build(g) { const h = await hung(g); const m = [0.2, h.net.N[MID][1]]; return { frame(t) { h.air(t); const f = S(21.2, 21.6, t), beat = 0.75 + 0.35 * Math.sin(t * 7.5) * f; h.net.frame(t, { cut: 9, glow: (x, y) => (0.3 + 0.6 * f) * beat * (0.7 + 0.6 * Math.sin(x * 3 + y * 2 - t * 5)), pull: (i) => [0.012 * Math.sin(t * 31 + i), 0.01 * Math.sin(t * 27 + i * 2), 0.02 * Math.sin(t * 23 + i * 3) * (0.4 + f)] }); } }; },
      cam: (t) => glide(t, 20.75, 3.9, [-1.9, 1.5, 4.2, 0, 2.8, -0.2, 46], [-0.8, 3.2, 4.4, 0.1, 2.5, 0, 46]) },
    // it is known that one body hurts all over: under the net a man turns on his mat and at last sits up, unable to sleep
    { at: 24.65, ...NETL, env: 0.14, sun: { ...SUN, az: -115, el: 48, power: 4.5, area: 3, at: [0, 0.4, 1.4] },
      async build(g) { const h = await hung(g, { cutAt: false }), b = await bed(g, 0, 1.35, 0.55), m = await man(b, { sash: null }), q = await P8.lying(b, m, { y: 0.12, z: 0.86, color: '#4f5b60' }), m2 = await man(g, { sash: null }); m.feet.forEach((f) => { f.visible = false; }); const l = R.lamp(g, 1.25, 0.45, 2.0, { color: '#9fdcea', power: 1.4, far: 2.8 });
        return { frame(t) { h.air(t); h.net.frame(t, { glow: (x, y) => 0.25 * S(25, 27, t) * (0.7 + 0.3 * Math.sin(t * 4 + x * 2)) }); const up = t > 26.5; m.root.visible = !up; q.visible = !up; q.breathe?.(t * 3);
          const toss = Math.sin(t * 5.5) * Math.exp(-(((t - 25.7) / 0.4) ** 2)); m.root.rotation.z = 0.28 * toss; q.rotation.z = 0.2 * toss;
          m2.root.visible = up; const k = ease(ramp(t, 26.5, 0.8)); m2.root.position.set(0.05, 0.12, 1.4); m2.root.rotation.y = Math.PI - 0.55; m2.pose(t, { sit: 1, lean: mix(0.55, 0.22, k), nod: mix(0.5, 0.35, k), L: [0.18, 0.93, 0.36], R: [-0.18, 0.93, 0.36], palmL: [0, -1, 0.1], palmR: [0, -1, 0.1] }); } }; },
      cam: (t) => glide(t, 24.65, 4, [0.7, 3.1, 5.0, 0, 0.45, 1.25, 38], [0.25, 1.7, 4.4, 0, 0.75, 1.1, 38]) },
    // all of it aches for the ache of one part: a thorn goes into one fingertip and the whole hand draws up
    { at: 28.6, ...MACRO, env: 0.3, lens: 0.0035, hand: 0.25, sun: { ...SUN, az: -130, el: 46, power: 6, area: 0.6, at: [0, 0.05, 0] }, focus: 0.36,
      async build(g) { const h = await X.arm(g, 'right', { robe: '#8b8d86', skin: '#94664e', len: 0.6, seed: 2 }), b = new THREE.Group(); g.add(b); const a = await thornBranch(b, { seed: 3, len: 0.95, r: 0.011, leaves: 0, thorn: 0.05, depth: 2, dry: true }); a.position.set(-0.42, 0.14, -0.1); a.rotation.set(0.3, 0.12, -0.08);
        const th = new THREE.Mesh(new THREE.ConeGeometry(0.0026, 0.05, 18).translate(0, 0.025, 0), new THREE.MeshPhysicalMaterial({ color: '#cdb694', roughness: 0.35 })); th.castShadow = true; g.add(th); th.position.set(0.0, 0.085, 0.004); th.rotation.z = Math.PI + 0.25;
        const stem = R.add(g, new THREE.CylinderGeometry(0.0062, 0.0075, 0.9, 20, 30), await R.scan('bark_brown_02', 5, { color: '#a5927a', metalness: 0 }), 0, 0.09, 0); stem.rotation.z = Math.PI / 2 - 0.1; R.lamp(g, -0.25, 0.1, 0.3, { color: '#8fdbe8', power: 0.22, far: 1.3 }); const st = specks(g, { color: '#cfe9ec' }), pain = R.bills(g, 1, { glow: true, color: '#ff9a20' }), pl = R.lamp(g, 0.01, 0.02, 0.05, { color: '#ff9a20', power: 0, far: 0.4 }), at = new THREE.Vector3(); let tip = null;
        return { frame(t) { st(t); const k = ease(ramp(t, 28.6, 0.75)), q = S(29.3, 29.55, t); X.aim(h, [0.081 + 0.012 * q, mix(-0.2, -0.126, k) - 0.03 * q, 0.012 + 0.012 * q], [-0.12, 1, 0], [-0.2, 0.0, -1]); h.curl([0.35 + 0.3 * q, 0.06 + 0.3 * q, 0.42 + 0.35 * q, 0.55 + 0.3 * q, 0.6 + 0.3 * q], -0.2); g.updateMatrixWorld(true); if (!tip) h.traverse((o) => { if (!tip && o.name === 'index-finger-tip') tip = o; }); tip.getWorldPosition(at); g.worldToLocal(at);
          const a1 = S(29.35, 29.45, t) * (0.7 + 0.3 * Math.sin(t * 9)); pain.P.set([at.x, at.y + 0.006, at.z + 0.004], 0); pain.D.set([0.016 + 0.008 * S(29.4, 30.6, t), 0.45 * a1, 0, 0], 0); pl.position.set(at.x - 0.01, at.y + 0.02, at.z + 0.03); pain.up(); pl.intensity = 0.06 * a1; } }; },
      cam: (t) => glide(t, 28.6, 3.1, [-0.16, 0.06, 0.34, 0.01, 0.01, 0, 36], [-0.06, 0.08, 0.46, 0.02, -0.02, 0, 36]) },
    // if a man's tooth aches: from behind, sitting on his mat, his hand goes to his jaw and he bows over it
    { at: 31.75, ...NETL, env: 0.14, sun: { ...SUN, az: -118, el: 44, power: 5, area: 2, at: [0, 0.6, 1.4] }, lens: 0.006,
      async build(g) { const h = await hung(g, { cutAt: false }); await bed(g, 0, 1.4, 0.35); const m = await man(g, { sash: null }); m.root.position.set(0, 0.12, 1.4); m.root.rotation.y = Math.PI + 0.35; R.lamp(g, -1.0, 1.3, 2.3, { color: '#9fdcea', power: 2.2, far: 3 });
        return { frame(t) { h.air(t); h.net.frame(t, { glow: (x, y) => 0.18 + 0.45 * Math.exp(-(((t - 32.7) / 0.35) ** 2)) }); const k = ease(ramp(t, 31.9, 0.65)), rock = Math.sin(t * 2.6) * S(33.4, 34.2, t);
          m.pose(t, { sit: 1, wind: 0.05, lean: 0.14 + 0.12 * k + 0.05 * rock, nod: 0.1 + 0.25 * k, look: 0.2 * k, L: [0.18, 0.93, 0.36], R: [mix(-0.18, -0.062, k), mix(0.93, 1.54, k), mix(0.36, 0.175, k)], palmL: [0, -1, 0.1], palmR: [mix(0, 1, k), mix(-1, 0, k), 0.1], curlR: 0.22 }); } }; },
      cam: (t) => glide(t, 31.75, 3.1, [2.05, 1.2, 2.5, 0.02, 0.72, 1.35, 35], [1.7, 1.12, 2.2, 0.02, 0.76, 1.35, 35]) },
    // or his finger: the hand lies palm up in his lap with the thorn still in it, and the finger throbs and draws in
    { at: 34.85, ...MACRO, env: 0.16, lens: 0.0045, hand: 0.25, sun: { ...SUN, az: -130, el: 45, power: 3.6, area: 0.6, at: [0, 0, 0] },
      async build(g) { const cl = R.loft(g, 90, 90, await R.fabric('#384144', 'rough_linen', 6), { open: true }); cl.shape((u, v) => { const x = (v - 0.5) * 0.9, z = (u - 0.5) * 0.9; return [x, -0.05 + 0.02 * Math.sin(x * 22 + 5 * R.fbm(z * 4, x * 4, 3)) * Math.exp(-x * x * 9) + 0.035 * (R.fbm(x * 5 + 3, z * 5, 4) - 0.5) - 0.9 * x * x, z, v * 1.2, u * 1.2]; });
        const a = await X.arm(g, 'right', { robe: '#8b8d86', skin: '#94664e', len: 0.6, seed: 2 }), st = specks(g, { color: '#cfe9ec' }), pain = R.bills(g, 1, { glow: true, color: '#ff9a20' }); R.lamp(g, -0.3, 0.25, 0.25, { color: '#8fdbe8', power: 0.25, far: 1.3 }); const pl = R.lamp(g, 0, 0.06, -0.06, { color: '#ff9a20', power: 0, far: 0.4 });
        const th = new THREE.Mesh(new THREE.ConeGeometry(0.0022, 0.035, 14).translate(0, 0.0175, 0), new THREE.MeshPhysicalMaterial({ color: '#e0c9a4', roughness: 0.35 })); th.castShadow = true; g.add(th); const p = new THREE.Vector3();
        return { frame(t) { st(t); const k = ease(ramp(t, 35.25, 0.8)), j = Math.sin(t * 17) * 0.04 * S(35.4, 35.6, t); X.aim(a, [0.035, -0.012, 0.085], [-0.12, 0.05, -1], [0, 1, 0.05]); a.curl([0.2, 0.08 + 0.38 * k + j, 0.34 + 0.25 * k, 0.45 + 0.25 * k, 0.55 + 0.2 * k], -0.15);
          g.updateMatrixWorld(true); let tip = null; a.traverse((o) => { if (!tip && o.name === 'index-finger-tip') tip = o; }); if (tip) { tip.getWorldPosition(p); g.worldToLocal(p); } else p.set(0.0, 0.02, -0.09);
          th.position.set(p.x, p.y + 0.004, p.z + 0.004); th.rotation.set(-0.55, 0, 0.35);
          const q = 0.65 + 0.35 * Math.sin(t * 9), on = S(35.1, 35.4, t); pain.P.set([p.x, p.y + 0.008, p.z], 0); pain.D.set([0.032 + 0.012 * q, 0.5 * q * on, 0, 0], 0); pain.up(); pl.position.set(p.x, p.y + 0.03, p.z); pl.intensity = 0.06 * q * on; } }; },
      cam: (t) => glide(t, 34.85, 1.9, [0.1, 0.46, 0.34, 0, 0, -0.02, 36], [0.03, 0.4, 0.27, 0, 0, -0.03, 36]) },
    // or his eye: from the side and a little behind, his palm presses over it, elbow out, head bowed, and one thread draws tight
    { at: 36.75, ...NETL, env: 0.16, sun: { ...SUN, az: -70, el: 44, power: 5, area: 2, at: [0, 0.6, 1.4] }, lens: 0.005,
      async build(g) { const h = await hung(g, { cutAt: false }); await bed(g, 0, 1.4, -0.35); const m = await man(g, { sash: null }); m.root.position.set(0, 0.12, 1.4); m.root.rotation.y = Math.PI + 0.7; R.lamp(g, -1.3, 1.5, 1.2, { color: '#bfeaf2', power: 2.2, far: 3 });
        const N = h.net.N, near = N.reduce((q, n, i) => (Math.hypot(n[0] - 0.22, n[1] - 1.25) < Math.hypot(N[q][0] - 0.22, N[q][1] - 1.25) ? i : q), 0), c = N[near], V3 = () => m.up.position.clone(), w = V3();
        return { frame(t) { h.air(t); const pull = ease(ramp(t, 37.15, 0.35)); h.net.frame(t, { pull: (i) => (i === near ? [-0.15 * pull, 0.13 * pull, 0] : null), glow: (x, y) => 0.2 + 1.5 * pull * Math.exp(-((Math.hypot(x - c[0] + 0.07, y - c[1] - 0.06) / 0.25) ** 2)) }); const k = ease(ramp(t, 36.75, 0.4));
          const pose = (L) => m.pose(t, { sit: 1, wind: 0.05, lean: 0.14 + 0.12 * k, nod: 0.1 + 0.24 * k, L, R: [-0.18, 0.93, 0.36], palmL: [-0.15, -0.1, -1], palmR: [0, -1, 0.1], curlL: 0.08, cuff: 0.2 });
          pose([0.18, 0.93, 0.36]); g.updateMatrixWorld(true); w.set(...EYE); m.head.localToWorld(w); m.up.worldToLocal(w); pose([mix(0.18, w.x, k), mix(0.93, w.y + 0.93, k), mix(0.36, w.z, k)]); } }; },
      cam: (t) => glide(t, 36.75, 2.1, [-1.14, 1.18, 2.73, -0.2, 0.93, 1.21, 33], [-1.1, 1.14, 2.48, -0.28, 0.93, 1.16, 33]) },
    // the pain is not kept to that part: the whole body rises to it, and the net over him burns knot after knot
    { at: 38.85, ...NETL, env: 0.1, sun: { ...SUN, az: -125, el: 40, power: 5, area: 4.5, at: [0, 2, 0.5] }, bloom: 0.2,
      async build(g) { const h = await hung(g, { cutAt: false }); await bed(g, 0, 1.4, 0.15); const m = await man(g, { sash: null }); m.root.position.set(0, 0.12, 1.4); m.root.rotation.y = Math.PI + 0.12; R.lamp(g, -1.2, 1.0, 2.2, { color: '#9fdcea', power: 2, far: 3 }); const warm = R.lamp(g, 0, 2.2, 0.8, { color: '#ffa030', power: 0, far: 4 }); const c = [0.05, 1.2];
        return { frame(t) { h.air(t); const s = t - 40.7; h.net.frame(t, { glow: (x, y) => 0.12 + ache(c, s, 0.7)(x, y), pull: shiver(c, s, 0.08) }); warm.intensity = 5 * S(41, 43, t);
          m.pose(t, { sit: 1, wind: 0.08, lean: 0.3 + 0.06 * Math.sin(t * 2.2), nod: 0.45, L: [0.08, 1.14, 0.24], R: [-0.08, 1.1, 0.26], palmL: [-0.2, 0, -1], palmR: [0.2, 0, -1], curlL: 0.4, curlR: 0.4 }); } }; },
      cam: (t) => glide(t, 38.85, 7.5, [0.45, 1.15, 3.6, 0, 0.95, 1.0, 38], [-0.5, 2.2, 7.6, 0, 2.1, 0, 46]) },
  ],
};
