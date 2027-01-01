import * as R from '../engine/real.js';
import * as X from '../engine/x/a10.js';
import * as P from '../engine/x/p-deep-b.js';
import { FILM, css, man, V, ease, S, hs } from '../engine/x/look.js';
import { THREE, mix, ramp, clamp } from '../engine/base.js';

// a man lost in a black desert is walked home by the stars over a radio. Gold is only the one lamp of the camp; the stars are the true ones for 27 degrees north
const N = { sky: 'qwantani_night_puresky', bg: '#04070f', skyPower: 0.12, env: 0.34, exp: 1.95, lens: 0.005, con: 1.22, sat: 1.06, vignette: 0.48, bloom: 0.13, ao: 0.4, hand: 0.45, fog: ['#07141f', 0.011], sun: { az: -140, el: 30, power: 1.7, color: '#8cc4e8', area: 6, at: [0, 0, -2], soft: 0.03 } };
const NEAR = { ...N, env: 0.4, hand: 0.25, sun: { ...N.sun, az: -50, el: 40, area: 1.6, at: [0, 1, 0] } };
const SKY = { ...N, lens: 0, hand: 0.15 };
const LST = 3.0, LAMP = '#ffb45e', COLD = '#cfe4ff', OL = '#5d6250';
// Sirius, and the three stars of the belt
const BRIGHT = X.starDir(6.752, -16.72, LST), BELT = [[5.679, -1.94], [5.604, -1.2], [5.533, -0.3]].map(([a, d]) => X.starDir(a, d, LST));
const AIM = [0.74, 0.53, 0.42], FACE = Math.atan2(AIM[0], AIM[2]);
const EAR = { R: [-0.16, 1.53, 0.13], palmR: [1, 0.15, -0.35], curlR: [0.3, 0.5, 0.55, 0.6, 0.65] };
const DUNE = R.dunes(3.4, 7);
async function desert(g, h = DUNE, stones = 21, n = 46) {
  await R.ground(g, 'aerial_sand', h, { rep: 0.3, normal: 0.9, color: '#b6ac98' });
  await R.scatter(g, 'namaqualand_stones_01', R.spread(n, stones, [-6, 6], [-9, 4], { y: h, s: [0.5, 1.7] }));
  await R.scatter(g, 'shrub_03', R.spread(14, stones + 1, [-9, 9], [-14, 3], { y: h, s: [0.7, 1.4], keep: (x) => Math.abs(x) > 1.4 }));
  return h;
}
const heavens = (g, o = {}) => X.stars(g, { lst: LST, size: 1.12, milky: 0.4, top: '#03070f', low: '#12283a', ...o });
// soft halos on the asked-for stars; they are at infinity, so the group rides with the camera
const marks = (g) => { const q = new THREE.Group(); g.add(q); const a = P.starMarks(q, [[BRIGHT, 1.5], ...BELT.map((d) => [d, 0.8])]); return (t, cam, bright, belt) => { q.position.set(cam[0], cam[1], cam[2]); a(t, (i) => (i ? clamp(belt * 3 - (i - 1)) : bright)); }; };
const look = (p, d, fov) => [p[0], p[1], p[2], p[0] + d[0] * 10, p[1] + d[1] * 10, p[2] + d[2] * 10, fov];
const soldier = async (g, { color = OL, beret, seed = 2, radio = false } = {}) => { const m = await man(g, { head: 'bare', headColor: '#3c4030', robe: color, sash: '#2a2015', seed }); await X.uniform(m, { color, beret }); if (radio) m.radio = X.walkie(m.hands[1]); return m; };
const lost = (g) => soldier(g, { radio: true, seed: 2 });
const flash = (g, o = {}) => X.torch(g, { power: 60, alpha: 0.09, beam: 8, angle: 0.27, color: COLD, ...o });
const put = (T, t, x, y, z, ry, rx = 0.12, k = 1) => { T.position.set(x, y, z); T.rotation.set(rx, ry, 0, 'YXZ'); T.frame(t, k); };
// the camp: two dark tents, a crate, and the one lamp
async function camp(g, { lampAt = [0.05, -1.1], power = 7 } = {}) {
  const h = R.dunes(1.4, 9); await desert(g, h, 5, 40);
  await X.tent(g, { x: -2.5, z: -3.6, ry: 0.5, lit: 0, color: '#6d6a52' }); await X.tent(g, { x: 2.8, z: -4.6, ry: -0.45, lit: 0, seed: 3, color: '#66644e' });
  const [lx, lz] = lampAt; await R.put(g, 'old_military_crate', { x: lx, z: lz, y: h(lx, lz), ry: 0.4, s: 0.85 });
  const L = await X.oilLamp(g, lx, h(lx, lz) + 0.38, lz, { power });
  return { h, L };
}
const hold = (h, at, dir, palm, off = [0, 0.082, 0.024]) => { X.orient(h, dir, palm); const o = V(...off).applyQuaternion(h.quaternion); h.position.set(at.x - o.x, at.y - o.y, at.z - o.z); };
const shot = (at, o, cam, build) => ({ at, ...o, cam, async build(g) { const f = await build(g, cam); return { frame: f }; } });

const film = {
  real: true, ...FILM, spp: 12, css: css(88, 84),
  source: 'najm-cut', voice: [0, 52.55], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, to: 55.8, hookTo: 3.4, endAt: 52.6,
  hook: 'ضعت!<br><em>لا أدري أين أنا</em>', end: '<b>«يهتدون بها إلى طرقهم»</b><p>الشيخ عثمان الخميس</p>',
  caps: ['خرجنا@0.38 لمناورة@0.82 عسكرية@1.79', 'فاتصل@2.99 بنا@3.4 أحد@3.66 الجنود@3.94', 'وقال:@4.26 ضعت@4.5', 'لا@5.84 أدري@5.92 أين@6.24 أنا@6.46', 'فعندي@7.38 أحد@8.53 الأفراد@8.78', 'فقال@9.88 لي:@10.2 دعني@10.32 أكلمه@10.76', 'أنا@11.26 إن_شاء_الله@11.42 أجيبه@11.72', 'قال:@12.16 يلا@12.66 كلّمه@12.86', 'بدأ@13.56 يكلمه@14.26', 'قال:@14.58 انظر@14.72 إلى@15.06 السماء@15.22', 'قال:@16.34 هل@16.98 ترى@17.16 نجمًا@17.9 لامعًا@18.22 كذا؟@18.76', 'هل@19.04 ترى@19.34 ثلاثة@19.56 نجوم@19.94 كذا؟@20.22', 'بدأ@20.7 يسأل@21.18 عن@21.54 نجوم@21.62 السماء@21.88', 'أين@22.2 أنت@22.48 من@22.68 هذا@22.8 النجم؟@23.04', 'أين@23.4 أنت@23.6 من@23.82 هذا@23.92 النجم؟@24.12', 'أين@24.44 أنت@24.62 من@24.8 هذا@24.9 النجم؟@25.1', 'وهذا@25.99 يجيبه@26.24', 'وينظر@26.31 إلى@26.38 السماء@26.89 ويجيبه@27.39', 'قال:@27.9 طيب@28.84 إن_شاء_الله@29.34', 'عشر@29.44 دقائق@29.72 عندك@29.98', 'فالتفت@31.15 إلى@31.58 الضابط@31.84', 'وقال@32.38 له:@32.7 تراه@33.53 خلف@33.74 المعسكر@34.1', 'بس@34.97 ما@35.2 يشوف@35.88 لأنه@36.18 ظلمة@36.44', 'قال:@37.39 خمس@37.52 دقائق@38.08 كذي@38.38 تجدونه@40.01', 'ورحنا،@40.75 يقول:@41.26 وجدناه@41.44 فعلًا@41.96', 'من@42.24 خلال@42.84 معرفة@43.92 هذه@44.3 النجوم@45.05', 'علامات@46.1 بهذه@48.45 النجوم@48.72', 'وهم@49.2 يهتدون@49.46', 'أي@49.95 يهتدون@50.1 بها@50.45 إلى@50.8 طرقهم@51.99'],
  sfx: [[-0.6, 'night', -34, 24], [0.5, 'sand', -28, 2], [2.9, 'wind', -30, 5], [7.4, 'gravel', -31], [12.2, 'cloth', -30], [14.6, 'wind', -34, 8], [27.9, 'clock', -28, 3], [31.2, 'cloth', -31], [35, 'wind', -29, 2.5], [37.4, 'sand', -27, 3], [40.9, 'sand', -29, 1.5], [42.3, 'night', -34, 13], [48.5, 'wind', -30, 7.3]],
  shots: X.steady([
    // we went out on manoeuvres: soldiers file past the camp in the night, one lamp burning
    shot(-9, N, (t) => { const p = ease(clamp((t + 0.6) / 3.4)); return [mix(-0.9, -0.55, p), mix(1.75, 2.15, p), mix(4.2, 3.4, p), mix(0.1, 0.15, p), mix(1.35, 1.25, p), -3, 42]; }, async (g) => {
      const { h, L } = await camp(g, { lampAt: [1.05, -1.5], power: 6 }); heavens(g).o.rotation.y = -1.2;
      const M = []; for (let i = 0; i < 4; i++) M.push(await soldier(g, { seed: 2 + i * 3 }));
      return (t) => { L.frame(t); M.forEach((m, i) => { const x = -0.75 + (i % 2) * 0.8 + 0.1 * i, z = 0.4 - i * 1.15 - (t + 0.6) * 0.7; m.root.position.set(x, h(x, z), z); m.root.rotation.y = Math.PI - 0.06; m.pose(t + i * 0.37, { walk: 0.9, lean: 0.07, wind: 0.5 }); }); };
    }),
    // one of the soldiers called and said I am lost: alone among the dunes, the radio at his ear, turning this way and that
    shot(2.8, N, (t, l) => [mix(1.9, 1.4, ease(clamp(l / 2.8))), mix(2.1, 2.3, l / 2.8), mix(2.2, 2.9, l / 2.8), 0, mix(1.1, 1.25, l / 2.8), -4, 42], async (g) => {
      await desert(g); const S1 = heavens(g), m = await lost(g), T = flash(g, { power: 160, alpha: 0.18 });
      return (t) => { const y = DUNE(0.1, -3.4), ry = Math.PI + 0.9 * Math.sin((t - 2.8) * 1.5); m.root.position.set(0.1, y, -3.4); m.root.rotation.y = ry; m.pose(t, { ...EAR, L: [0.2, 1.05, 0.42], palmL: [-0.4, 0.2, 0], look: 0.4 * Math.sin(t * 2.1), wind: 0.8 }); put(T, t, 0.1 + Math.cos(ry) * 0.22 + Math.sin(ry) * 0.5, y + 1.08, -3.4 - Math.sin(ry) * 0.22 + Math.cos(ry) * 0.5, ry + 0.1); };
    }),
    // I do not know where I am: from above, his own footprints loop back on themselves and the dark has no edge
    shot(5.6, { ...N, lens: 0.012, sun: { ...N.sun, el: 22, power: 2.2 } }, (t, l) => [0.6 * Math.sin(l * 0.2), mix(5.6, 8.2, ease(clamp(l / 1.7))), mix(2.6, 3.4, l / 1.7), 0, 0, -0.3, 44, mix(-0.15, 0.1, l / 1.7)], async (g) => {
      const h = (x, z) => 0.16 * (R.fbm(x * 0.35 + 4, z * 0.35, 4) - 0.5); await desert(g, h, 33, 60); const m = await lost(g), T = flash(g, { power: 110, alpha: 0.14, beam: 5 });
      const at = (a) => [1.45 * Math.cos(a) + 0.35 * Math.cos(a * 2.3), 1.15 * Math.sin(a) - 0.3]; const steps = R.bills(g, 1); steps.D.set([0, 0, 0, 0]); steps.up();
      const dk = new THREE.MeshBasicMaterial({ color: '#05080b', transparent: true, opacity: 0.55, depthWrite: false }), e = new THREE.CircleGeometry(0.058, 16).rotateX(-Math.PI / 2);
      for (let i = 0; i < 70; i++) { const a = i * 0.17, [x, z] = at(a), [x2, z2] = at(a + 0.01), ry = Math.atan2(x2 - x, z2 - z), s = i % 2 ? 0.09 : -0.09, px = x + Math.cos(ry) * s, pz = z - Math.sin(ry) * s, o = R.add(g, e, dk, px, h(px, pz) + 0.012, pz); o.rotation.y = ry; o.scale.set(0.7, 1, 1.6); o.castShadow = false; }
      return (t, l) => { const a = 70 * 0.17 + l * 0.35, [x, z] = at(a), [x2, z2] = at(a + 0.02), ry = Math.atan2(x2 - x, z2 - z); m.root.position.set(x, h(x, z), z); m.root.rotation.y = ry; m.pose(t, { ...EAR, walk: 0.7, look: 0.6 * Math.sin(t * 3), wind: 0.8 }); put(T, t, x + Math.sin(ry) * 0.45, h(x, z) + 1.05, z + Math.cos(ry) * 0.45, ry, 0.42); };
    }),
    // one of my men said let me talk to him, I will answer him: by the lamp a soldier steps up to his officer
    shot(7.3, { ...N, sun: { ...N.sun, az: -150, area: 4 } }, (t, l) => [mix(0.9, 0.5, ease(clamp(l / 4.8))), mix(1.75, 1.6, l / 4.8), mix(3.4, 2.7, ease(clamp(l / 4.8))), 0, 1.22, -0.5, 36], async (g) => {
      const { L } = await camp(g, { lampAt: [0.05, -1.25], power: 9 }); heavens(g).o.rotation.y = -1.2;
      const a = await soldier(g, { seed: 4 }), b = await soldier(g, { color: '#6a6650', beret: '#5a2620', seed: 7, radio: true });
      return (t) => { L.frame(t); const u = ease(ramp(t, 7.4, 1.9)), w = 1 - ramp(t, 9, 0.4), r = ease(ramp(t, 10, 0.8)); a.root.position.set(mix(-1.5, -0.5, u), 0, mix(0.5, -0.1, u)); a.root.rotation.y = 2.65; a.pose(t, { walk: 0.7 * w, R: r > 0 ? [mix(-0.24, -0.14, r), mix(0.9, 1.22, r), mix(0.08, 0.46, r)] : undefined, palmR: [0.2, 1, 0.1], nod: 0.05 }); b.root.position.set(0.5, 0, -0.25); b.root.rotation.y = -2.75; b.pose(t, { R: EAR.R, palmR: EAR.palmR, curlR: EAR.curlR, L: [0.2, 1.0, 0.25], nod: 0.12 - 0.1 * r, look: 0.25 * r }); };
    }),
    // go on, talk to him: the radio passes from the officer's hand into the soldier's
    shot(12.1, NEAR, (t, l) => [mix(0.16, 0.02, ease(clamp(l / 2.4))), mix(1.34, 1.3, l / 2.4), mix(0.92, 0.82, l / 2.4), 0, 1.19, 0, 34], async (g) => {
      const { L } = await camp(g, { lampAt: [-0.75, -1.7], power: 6 }); heavens(g).o.rotation.y = -1.2;
      const radio = new THREE.Group(); g.add(radio); const w = X.walkie(radio); w.position.set(0, 0, 0); w.rotation.set(0, 0, 0);
      const a = await P.clothedHand(g, 'left', { color: '#6a6650', skin: '#86624c', len: 0.6, seed: 7 }), b = await P.clothedHand(g, 'right', { color: OL, skin: '#93664c', len: 0.6, seed: 4 });
      R.lamp(g, -0.6, 1.5, 0.3, { color: LAMP, power: 0.8, far: 2.4 }); R.lamp(g, 0.7, 1.7, 0.5, { color: COLD, power: 1.2, far: 2.4 });
      return (t) => { L.frame(t); const k = ease(ramp(t, 12.2, 1.1)), give = ease(ramp(t, 13.5, 0.8)), x = mix(-0.08, 0.04, k) + 0.06 * give, y = 1.19 + 0.006 * Math.sin(t * 2); radio.position.set(x, y, 0); radio.rotation.set(0, 0, mix(0.22, -0.06, k));
        hold(a, V(x - 0.012 - 0.22 * give, y - 0.05 - 0.04 * give, 0), [1, 0.1, -0.1], [0, 0, -1]); a.curl(mix(0.95, 0.35, give)); const c = ease(ramp(t, 12.6, 0.7)); hold(b, V(x + 0.012 + 0.16 * (1 - k), y + 0.035, 0), [-1, 0.16, -0.1], [0, 0, -1]); b.curl(mix(0.2, 0.95, c)); };
    }),
    // he said look at the sky: the lost man stops, and slowly lifts his head
    shot(14.5, { ...N, sun: { ...N.sun, az: -20, el: 40, area: 2.5, power: 2 } }, (t, l) => look([-1.75 + l * 0.08, 1.45, -0.72 + l * 0.04], [0.86, mix(0.07, 0.22, ease(clamp(l / 1.8))), 0.5], 38), async (g, cam) => {
      await desert(g, R.dunes(4, 6), 41); heavens(g); const m = await lost(g);
      return (t) => { const u = ease(ramp(t, 14.8, 1.1)); m.root.position.set(0, R.dunes(4, 6)(0, 0), 0); m.root.rotation.y = FACE; m.pose(t, { ...EAR, L: [0.2, 1.0, 0.26], nod: mix(0.18, -0.48, u), lean: -0.05 * u, wind: 0.7 }); };
    }),
    // do you see a very bright star: the eye climbs from his head to the brightest of all
    shot(16.3, SKY, (t, l) => { const p = ease(clamp(l / 2.4)); return look([-1.6, 1.25, -0.9], [0.79, mix(0.25, 0.36, p), 0.5], mix(54, 34, p)); }, async (g, cam) => {
      await desert(g, R.dunes(4, 6), 41); const S1 = heavens(g), m = await lost(g), M = marks(g);
      return (t, l, p) => { m.root.position.set(0, R.dunes(4, 6)(0, 0), 0); m.root.rotation.y = FACE; m.pose(t, { ...EAR, L: [0.2, 0.95, 0.2], nod: -0.48, wind: 0.6 }); M(t, cam(t, l, p), ease(ramp(t, 16.8, 0.7)), 0); };
    }),
    // do you see three stars in a row: up from the bright one to the three of the belt
    shot(19.0, SKY, (t, l) => { const p = ease(clamp(l / 2.6)); return look([-1.4, 1.2, -0.8], [0.72, mix(0.52, 0.62, p), 0.41], mix(42, 40, p)); }, async (g, cam) => {
      await desert(g, R.dunes(4, 6), 41); heavens(g); const M = marks(g);
      return (t, l, p) => M(t, cam(t, l, p), 0.7, ease(ramp(t, 19.1, 1.4)));
    }),
    // where are you from this star: he points up at it
    shot(22.1, N, (t, l) => look([-2.5 + l * 0.12, 1.15, -1.0], [0.86, 0.22, 0.46], 50), async (g, cam) => {
      await desert(g, R.dunes(4, 6), 41); heavens(g); const m = await lost(g), M = marks(g);
      return (t, l, p) => { const u = ease(ramp(t, 22.15, 0.6)); m.root.position.set(0, R.dunes(4, 6)(0, 0), 0); m.root.rotation.y = FACE - 0.1; m.pose(t, { ...EAR, L: [mix(0.25, 0.42, u), mix(1.0, 1.9, u), mix(0.15, 0.36, u)], palmL: [0, -1, 0.2], curlL: [0.5, 0.02, 0.75, 0.82, 0.88], nod: -0.4, wind: 0.6 }); M(t, cam(t, l, p), 1, 0.3); };
    }),
    // where are you from it: he turns on the spot to set the star at his shoulder
    shot(23.35, { ...N, sun: { ...N.sun, az: 30, el: 45, area: 3, power: 2 } }, (t, l) => [mix(-0.5, -0.9, l / 1.1), 3.1, mix(2.7, 2.5, l / 1.1), 0.1, 0.9, -0.1, 40], async (g) => {
      await desert(g, R.dunes(4, 6), 41); heavens(g); const m = await lost(g), T = flash(g, { power: 120, alpha: 0.12, beam: 5 });
      return (t) => { const y = R.dunes(4, 6)(0, 0), ry = mix(FACE + 1.4, FACE, ease(ramp(t, 23.35, 1))) ; m.root.position.set(0, y, 0); m.root.rotation.y = ry; m.pose(t, { ...EAR, walk: 0.35, L: [0.24, 1.1, 0.35], nod: -0.25, wind: 0.6 }); put(T, t, Math.sin(ry) * 0.45 + Math.cos(ry) * 0.24, y + 1.06, Math.cos(ry) * 0.45 - Math.sin(ry) * 0.24, ry, 0.2); };
    }),
    // and again where: past his shoulder, the star and the three above it
    shot(24.4, SKY, (t, l) => look([-1.5 + l * 0.08, 1.35, -0.72 + l * 0.02], [0.8, mix(0.37, 0.42, l / 1.5), 0.45], 54), async (g, cam) => {
      await desert(g, R.dunes(4, 6), 41); heavens(g); const m = await lost(g), M = marks(g);
      return (t, l, p) => { m.root.position.set(0, R.dunes(4, 6)(0, 0), 0); m.root.rotation.y = FACE; m.pose(t, { ...EAR, L: [0.22, 0.95, 0.2], nod: -0.42, look: 0.14 * Math.sin(t * 3), wind: 0.6 }); M(t, cam(t, l, p), 1, 1); };
    }),
    // and he answers, looking at the sky: close behind, the radio to his ear against the stars
    shot(25.9, { ...SKY, sun: { ...N.sun, az: -10, el: 35, area: 1.5, power: 2.2 }, env: 0.44 }, (t, l) => look([mix(-1.0, -0.9, l / 1.9), 1.5, mix(-0.86, -0.8, l / 1.9)], [0.72, 0.22, 0.62], 48), async (g, cam) => {
      await desert(g, R.dunes(4, 6), 41); heavens(g); const m = await lost(g), M = marks(g);
      return (t, l, p) => { m.root.position.set(0, R.dunes(4, 6)(0, 0), 0); m.root.rotation.y = FACE; m.pose(t, { ...EAR, nod: -0.3 + 0.05 * Math.sin(t * 6) * ramp(t, 26, 0.3), look: -0.12, wind: 0.5 }); M(t, cam(t, l, p), 1, 1); };
    }),
    // he said good, give me ten minutes: the watch lies in his palm beside the lamp
    shot(27.8, { ...NEAR, sun: { ...NEAR.sun, power: 1.2 } }, (t, l) => [mix(0.1, 0.02, ease(clamp(l / 3.3))), mix(1.42, 1.34, l / 3.3), mix(0.52, 0.44, l / 3.3), 0, 1.02, 0, 32], async (g) => {
      const { L } = await camp(g, { lampAt: [-0.6, -0.9], power: 8 }); heavens(g).o.rotation.y = -1.2;
      const h = await P.clothedHand(g, 'left', { color: OL, len: 0.6, seed: 4 }), w = await R.put(g, 'vintage_pocket_watch', { size: 0.062 }), hand = R.add(g, new THREE.BoxGeometry(0.0012, 0.0008, 0.015).translate(0, 0, -0.006), new THREE.MeshStandardMaterial({ color: '#0a0a0a' }));
      R.lamp(g, -0.35, 1.35, -0.05, { color: LAMP, power: 0.55, far: 1.6 }); R.lamp(g, 0.5, 1.5, 0.5, { color: COLD, power: 0.6, far: 1.8 });
      return (t) => { L.frame(t); const y = 1.0 + 0.005 * Math.sin(t * 1.7); hold(h, V(0.005, y - 0.006, 0.0), [-0.35, 0.05, -0.94], [0, 1, 0.12], [0, 0.075, 0.016]); h.curl([0.05, 0.06, 0.08, 0.1, 0.14], -0.4); w.position.set(0, y + 0.004, 0.016); w.rotation.set(-Math.PI / 2 + 0.1, 0, 0.35); w.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(w); w.position.y += y - 0.004 - b.min.y; hand.position.set((b.min.x + b.max.x) / 2, y - 0.004 + (b.max.y - b.min.y) + 0.002, (b.min.z + b.max.z) / 2 + 0.004); hand.rotation.y = -Math.floor((t - 27.8) * 2) * 0.105; };
    }),
    // he turned to the officer and said you will find him behind the camp: the soldier points out into the dark
    shot(31.1, { ...N, sun: { ...N.sun, area: 4 } }, (t, l) => [mix(1.15, 0.8, ease(clamp(l / 3.8))), mix(1.8, 1.7, l / 3.8), mix(2.9, 2.6, l / 3.8), 0, 1.35, -0.8, 36], async (g) => {
      const { L } = await camp(g, { lampAt: [-0.95, -0.9], power: 9 }); heavens(g).o.rotation.y = -1.2;
      const a = await soldier(g, { seed: 4, radio: true }), b = await soldier(g, { color: '#6a6650', beret: '#5a2620', seed: 7 });
      return (t) => { L.frame(t); const u = ease(ramp(t, 31.2, 0.9)), p = ease(ramp(t, 32.3, 0.7)), f = ease(ramp(t, 32.9, 0.9)); a.root.position.set(-0.34, 0, -0.35); a.root.rotation.y = mix(1.9, 2.95, p); a.pose(t, { ...EAR, L: [mix(0.24, 0.2, p), mix(0.95, 1.55, p), mix(0.15, 0.52, p)], palmL: [0, -1, 0], curlL: [0.5, 0.04, 0.75, 0.82, 0.88], look: 0.45 * u * (1 - p) }); b.root.position.set(0.44, 0, -0.5); b.root.rotation.y = mix(-2.5, 2.9, f); b.pose(t, { walk: 0.2 * f * (1 - f) * 4, nod: -0.04 }); };
    }),
    // but he cannot see it because it is dark: beyond the last tent there is nothing, and out in it one small searching beam
    shot(34.9, { ...N, lens: 0.012, sun: { ...N.sun, power: 0.9, area: 12 }, fog: ['#07141f', 0.018] }, (t, l) => [mix(0.6, 0.3, l / 2.4), mix(1.9, 2.7, ease(clamp(l / 2.4))), mix(3.4, 3.0, l / 2.4), 0, mix(1.7, 1.5, l / 2.4), -8, 42], async (g) => {
      const h = (x, z) => R.dunes(2.6, 9)(x, z) * R.smooth(3, 8, -z) + 2.0 * Math.exp(-(((z + 13 + 1.4 * Math.sin(x * 0.18)) / 3.4) ** 2)); await desert(g, h, 61, 60); heavens(g).o.rotation.y = -1.2;
      await X.tent(g, { x: -2.6, z: -3.4, ry: 0.4, lit: 0, color: '#6d6a52' }); await X.tent(g, { x: 2.7, z: -4.4, ry: -0.35, lit: 0, seed: 5, color: '#66644e' }); const L = await X.oilLamp(g, -1.1, h(-1.1, -0.8), -0.8, { power: 5, far: 5 });
      const m = await lost(g), T = flash(g, { power: 140, alpha: 0.32, beam: 5, angle: 0.36 });
      return (t) => { L.frame(t); const x = 0.5, z = -11.5, y = h(x, z), ry = -0.4 + 1.1 * Math.sin(t * 1.9); m.root.position.set(x, y, z); m.root.rotation.y = ry; m.pose(t, { ...EAR, L: [0.2, 1.05, 0.42] }); put(T, t, x + Math.sin(ry) * 0.5, y + 1.05, z + Math.cos(ry) * 0.5, ry); };
    }),
    // he said in five minutes you will have him: two men set out over the sand with their lights
    shot(37.3, { ...N, sun: { ...N.sun, az: -100, el: 25, power: 2 } }, (t, l) => [mix(-0.9, -0.5, l / 3.4), mix(1.25, 1.7, ease(clamp(l / 3.4))), 3.5 - l * 0.85, 0, 1.15, -2.5 - l * 0.85, 40], async (g) => {
      const h = (x, z) => R.dunes(2, 8)(x, z) + 1.5 * R.smooth(3, 12, -z); await desert(g, h, 71); heavens(g);
      const a = await soldier(g, { seed: 4 }), b = await soldier(g, { color: '#6a6650', beret: '#5a2620', seed: 7 }), T = flash(g), U = flash(g);
      return (t, l) => [[a, T, -0.42, 0], [b, U, 0.46, 0.6]].forEach(([m, q, x, dz], i) => { const z = 0.2 - dz - l * 0.95, y = h(x, z), sw = 0.14 * Math.sin(t * 1.9 + i * 2); m.root.position.set(x, y, z); m.root.rotation.y = Math.PI + sw * 0.3; m.pose(t + i * 0.3, { walk: 0.92, lean: 0.13, R: [-0.22, 1.05, 0.4], palmR: [0.4, 0.2, 0], curlR: 0.75, wind: 0.5 }); put(q, t, x + 0.22, y + 1.06, z - 0.5, Math.PI + sw, 0.14); });
    }),
    // we went and we really found him: the beam lands on his back, he turns and the other man's hand takes his shoulder
    shot(40.7, { ...N, sun: { ...N.sun, az: -60, el: 40, power: 1.6 } }, (t, l) => [mix(-1.05, -0.85, ease(clamp(l / 1.5))), mix(2.35, 2.2, l / 1.5), mix(0.95, 0.7, l / 1.5), 0, 1.25, -1.25, 38], async (g) => {
      const h = R.dunes(3, 8); await desert(g, h, 81); heavens(g); const m = await lost(g), a = await soldier(g, { color: '#6a6650', seed: 7 }), T = flash(g, { power: 90, alpha: 0.08, beam: 6 });
      return (t) => { const w = ease(ramp(t, 40.7, 0.9)), z = -1.5, za = mix(0.15, -0.88, w); m.root.position.set(-0.14, h(-0.14, z), z); m.root.rotation.y = Math.PI + 0.1; m.pose(t, { ...EAR, L: [0.22, 0.95, 0.15], nod: mix(0.25, 0.08, w), look: 0.08 * ease(ramp(t, 41.2, 0.4)), wind: 0.5 }); a.root.position.set(0.18, h(0.18, za), za); a.root.rotation.y = Math.PI + 0.15; a.pose(t, { walk: 0.8 * (1 - w), lean: 0.08, L: [0.2, mix(1.0, 1.43, w), mix(0.2, 0.52, w)], palmL: [0, -1, 0], curlL: 0.3, R: [-0.24, 1.0, 0.3], curlR: 0.75 }); put(T, t, 0.42, h(0.18, za) + 1.02, za - 0.35, Math.PI + 0.35, 0.1); };
    }),
    // by knowing these stars, signs by these stars: the three men stand with their backs to us and look where the stars are
    shot(42.2, SKY, (t, l) => { const p = ease(clamp(l / 6.2)); return look([mix(-2.7, -2.2, p), mix(1.15, 0.95, p), mix(-1.55, -1.25, p)], [0.75, mix(0.34, 0.47, ease(clamp((l - 1.4) / 3.4))), 0.43], mix(54, 50, p)); }, async (g, cam) => {
      const h = R.dunes(4, 6); await desert(g, h, 41); heavens(g, { size: 1.18, milky: 0.55 }); const M = marks(g), L = [];
      for (const [i, [off, o]] of [[-0.75, { seed: 7, color: '#6a6650' }], [0, { seed: 2 }], [0.75, { seed: 4 }]].entries()) { const m = await soldier(g, o), x = -0.49 * off - 0.12 * (i === 1 ? -1 : 0), z = 0.87 * off; m.root.position.set(x, h(x, z), z); m.root.rotation.y = FACE + 0.08 * (i - 1); L.push(m); }
      return (t, l, p) => { L.forEach((m, i) => m.pose(t + i, { nod: -0.42, wind: 0.6, L: i === 1 && t > 43.4 ? [0.34, mix(1.0, 1.82, ease(ramp(t, 43.4, 0.8))), 0.44] : undefined, curlL: i === 1 && t > 43.4 ? [0.5, 0.02, 0.75, 0.82, 0.88] : undefined, palmL: i === 1 && t > 43.4 ? [0, -1, 0.2] : undefined })); M(t, cam(t, l, p), ease(ramp(t, 43, 1)), ease(ramp(t, 45.9, 1.4))); };
    }),
    // and they are guided: an old track of prints runs on across the sand toward the bright star. Nobody
    shot(48.4, { ...N, lens: 0.006, sun: { ...N.sun, az: -50, el: 16, power: 2.4, area: 4 } }, (t, l) => look([-2.6 + l * 0.42, 1.5, -1.65 + l * 0.27], [0.84, mix(0.02, 0.14, ease(clamp(l / 3.2))), 0.53], 48), async (g, cam) => {
      const h = (x, z) => 0.14 * (R.fbm(x * 0.3 + 4, z * 0.3, 4) - 0.5); await desert(g, h, 91, 70); heavens(g); const M = marks(g);
      const dk = new THREE.MeshBasicMaterial({ color: '#04070a', transparent: true, opacity: 0.6, depthWrite: false }), e = new THREE.CircleGeometry(0.075, 16).rotateX(-Math.PI / 2);
      for (let i = 0; i < 80; i++) { const d = -1 + i * 0.34, s = i % 2 ? 0.1 : -0.1, x = d * 0.84 - 0.53 * s + 0.08 * Math.sin(i * 0.7), z = d * 0.53 + 0.84 * s, o = R.add(g, e, dk, x, h(x, z) + 0.012, z); o.rotation.y = Math.atan2(0.84, 0.53); o.scale.set(0.7, 1, 1.6); o.castShadow = false; }
      return (t, l, p) => M(t, cam(t, l, p), 1, 0.4);
    }),
    // they are guided by them to their ways: the sky wheels slowly over the empty dunes, the three stars climbing. Nobody
    shot(51.6, SKY, (t, l) => look([-1 + l * 0.12, 1.4, -0.5 + l * 0.06], [0.74, mix(0.34, 0.5, clamp(l / 4.2)), 0.44], mix(54, 60, clamp(l / 4.2))), async (g, cam) => {
      const h = R.dunes(5, 3); await desert(g, h, 91); await R.put(g, 'namaqualand_boulder_04', { x: 7, z: 2.2, y: h(7, 2.2) - 0.3, ry: 0.7 }); const S1 = heavens(g, { size: 1.18, milky: 0.6 });
      return (t, l) => S1.frame(t, LST + l * 0.09);
    }),
  ]),
};
export default film;
