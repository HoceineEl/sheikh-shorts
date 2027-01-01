import * as R from '../engine/real.js';
import { FILM, sky, man, glide, shade } from '../engine/x/shadow.js';
import { cut, ink, oval, limb, band, roll, ranges, look, node, pair, door, facade, bowl, coat, bird, shutBook, waterSkin, ribbon, plainOf, stars } from '../engine/x/p-shadow.js';
import { palms } from '../engine/x/a7.js';
import { THREE, mix, ramp, inOut, clamp } from '../engine/base.js';
import { key } from '../engine/kit.js';

// one wall with two doors: hard with the other at the left, soft with himself at the right; the bolt shuts for harshness, draws back for mercy
const T = { fine: true, detail: 1 };
const LX = -1.15, RX = 1.15;
const TONE = { ember: { wall: '#7a2c1c', leaf: '#33100c', far: '#4a1a1c', lit: '#e8a05a' }, jade: { wall: '#175a4a', leaf: '#08261f', far: '#0b3a34', lit: '#8fd0b0' } };
const floor = (g, top = () => 0, o = {}) => band(g, top, { x0: -14, x1: 14, bottom: -9, color: '#050306', ...o });
function house(g, pal, { power = 0.7, through = ['#000000', '#000000'] } = {}) {
  const c = TONE[pal]; sky(g, pal, { disc: null, power }); ranges(g, [-30, 2.2, 1.4, 5, 0.09, c.far]);
  const doors = [LX, RX].map((x, i) => door(g, { x, z: -0.05, leaf: c.leaf, through: through[i] }));
  facade(g, [LX, RX], { color: c.wall }); floor(g, () => 0, { z: 0.02 });
  return doors;
}
const who = (g, o = {}) => man(g, { ...T, ...o });
const put = (m, x, face) => { m.root.position.set(x, 0, 0.3); m.root.rotation.y = face > 0 ? Math.PI / 2 : -Math.PI / 2; };
// a stick held in one of his hands, following it
const stick = (g, m, i) => { const o = node(g, 0, 0, 0.5); limb(o, [0, -0.1], [0, 0.85], 0.022, 0.028); const v = new THREE.Vector3(); return (ang) => { m.root.updateMatrixWorld(true); m.hands[i].localToWorld(v.set(0, 0.08, 0.028)); o.position.set(v.x, v.y, 0.5); o.rotation.z = ang; }; };
const bowed = (t, k) => ({ wind: 0.15, lean: 0.12 + 0.3 * k, nod: 0.18 + 0.3 * k, L: [0.14, 1.0 + 0.2 * k, 0.16 + 0.12 * k], R: [-0.14, 1.0 + 0.2 * k, 0.16 + 0.12 * k], curlL: 0.4, curlR: 0.4 });

export default {
  ...FILM, fine: true, crisp: true, spp: 12,
  real: true, source: 'kamali5-cut', voice: [0, 41.7], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, to: 44.8, hookTo: 3.2, endAt: 41.75,
  hook: 'أأنت تعامل نفسك<br><em>كما تعامل غيرك؟</em>', end: '<b>«أورثك الرحمةَ في القلب»</b><p>الشيخ سعيد الكملي</p>',
  caps: ['أأنت@.02 تعامل@.48 نفسك@.98', 'بالذي@1.38 تعامل@1.84 به@2.3', 'غيرَك@2.48 من@2.92 العاصين؟@3.1', 'هذا@3.84 رجلٌ@3.99 عاصٍ@4.29', 'وأنت@4.79 تُبغض@5.31 فيه@5.75 تلك@5.93 المعصية@6.25', 'التي@6.75 تراه@7.03 عليها@7.51', 'دائمًا@7.93 لا@8.45 يرى@8.75 منك@9.15 إلا@9.41 شراسة@9.71', 'لا@10.71 يُحِسّ@10.81 منك@11.17 إلا@11.49 ببُغض@11.89', 'أنت@12.43 لا@12.87 تعصي؟@12.97', 'أأنت@13.49 تعامل@13.85 نفسك@14.37 بالذي@14.75', 'تعامل@15.21 به@15.69 غيرَك@15.87 من@16.29 العاصين؟@16.45', 'إذا@17.19 ما@17.41 لم@17.57 يُفِدك@17.77 العلم@18.19 خيرًا@18.51', 'وأورثك@19.23 الرحمةَ@19.77 في@20.31 القلب@20.47', 'لأمّة@20.87 رسولِ@21.41 الله_ﷺ@21.87', 'إذا@22.98 لم@23.17 تُفِدك@23.37 تلك@23.71 السُّنّة@24.01', 'التي@24.47 تتعلّمها@24.92', 'سَمْتَ@25.8 صاحبِها@26.21', 'ورِقّتَه@27.28 ورأفتَه@27.95', 'واعتناءَه@28.65 بالخلق@29.63 وسعيَه@30.13', 'في@30.67 قضاء@30.83 حاجات@31.23 ذوي@31.79 الحاجات@32.15', 'جميلٌ@35.73 أن@36.39 تقتديَ@36.53 بالنبيّ_ﷺ@36.99', 'في@37.59 كلّ@37.73 شأنٍ@37.97 من@38.27 شؤونه@38.47', 'لا@39.22 فقط@39.29 بما@39.65 يظهر@39.87', 'للناس@40.17 من@40.65 الشؤون@40.81'],
  sfx: [[-0.6, 'wind', -36, 4.4], [0.4, 'cloth', -30], [3.85, 'doorcreak', -28], [7.9, 'cloth', -28], [10.75, 'doorshut', -22], [12.4, 'wind', -37, 1.1], [13.6, 'doorcreak', -30], [17.2, 'wind', -35, 2], [19.25, 'doorcreak', -29], [20.4, 'birds', -33, 2.5], [22.9, 'wind', -35, 4.3], [27.2, 'birds', -29, 3.4], [30.65, 'wind', -34, 2], [32.65, 'wind', -31, 3], [33.0, 'page', -29], [35.65, 'wind', -33, 3.5], [36.0, 'birds', -34, 3], [39.1, 'birds', -31, 5.6], [39.4, 'doorcreak', -30]],
  shots: [
    // «أأنت تعامل نفسك بالذي تعامل به غيرك»: he stands between the two doors and looks from one to the other
    { at: -9, ...look('ember'),
      async build(g) {
        house(g, 'ember'); const m = await who(g);
        return { frame(t) { const turn = inOut(ramp(t, 2.2, 0.7)); m.root.position.set(0, 0, 0.3); m.root.rotation.y = mix(Math.PI / 2, -Math.PI / 2, turn); const k = inOut(ramp(t, 0.2, 0.8)); m.pose(t, { wind: 0.3, nod: 0.08, R: [-0.24, 0.9 + 0.2 * k, 0.1 + 0.25 * k], L: [0.24, 0.9, 0.06], palmR: [0, 1, 0], curlR: 0.2 }); } };
      },
      cam: (t) => glide(t, -0.6, 4.4, [-0.1, 0.45, 12.6, 0, 1.4, 0, 34], [0.1, 0.45, 11, 0, 1.3, 0, 34]) },
    // «هذا رجل عاص وأنت تبغض فيه تلك المعصية»: at the left door another man stands bowed, and he points at him
    { at: 3.84, ...look('ember'),
      async build(g) {
        const [a] = house(g, 'ember', { through: ['#c06a38', '#000000'] }); const m = await who(g), o = await who(g, { who: 'lean', seed: 11 });
        return { frame(t) { a.set(inOut(ramp(t, 3.88, 0.7))); o.root.position.set(LX - 0.02, 0, 0.12); o.root.rotation.y = Math.PI / 2; o.pose(t, bowed(t, 0.3 * inOut(ramp(t, 5.3, 0.6)))); put(m, -0.05, -1); const k = inOut(ramp(t, 4.9, 0.45)); m.pose(t, { wind: 0.3, lean: 0.03 + 0.07 * k, R: [-0.2, mix(0.9, 1.36, k), mix(0.1, 0.5, k)], L: [0.22, 0.9, 0.08], palmR: [1, 0, 0], curlR: [0.7, 0.0, 0.95, 1, 1] }); } };
      },
      cam: (t) => glide(t, 3.84, 2.9, [-0.55, 0.4, 8.2, -0.55, 1.15, 0, 34], [-0.6, 0.4, 7.2, -0.6, 1.12, 0, 34]) },
    // «لا يرى منك إلا شراسة»: up goes the stick, and the other shrinks back
    { at: 6.75, ...look('ember'),
      async build(g) {
        const [a] = house(g, 'ember', { power: 0.62, through: ['#c06a38', '#000000'] }); a.set(1); const m = await who(g), o = await who(g, { who: 'lean', seed: 11 }), s = stick(g, m, 1);
        return { frame(t) { const k = inOut(ramp(t, 7.9, 0.5)), j = 0.03 * Math.sin(t * 17) * ramp(t, 9.2, 0.4); o.root.position.set(LX - 0.05 - 0.12 * k, 0, 0.12); o.root.rotation.y = Math.PI / 2; o.pose(t, { wind: 0.15, lean: mix(0.22, -0.16, k), nod: mix(0.3, 0.45, k), L: [0.16, mix(1.0, 1.52, k), mix(0.2, 0.34, k)], R: [-0.16, mix(1.0, 1.45, k), mix(0.2, 0.36, k)], palmL: [0, 0, 1], palmR: [0, 0, 1], curlL: 0.15, curlR: 0.15 }); put(m, mix(0.05, -0.18, k), -1); m.pose(t, { wind: 0.5, lean: mix(0.04, 0.14, k), R: [-0.24, mix(1.0, 1.72, k) + j, mix(0.24, 0.46, k)], L: [0.24, 0.95, 0.12], curlR: 0.95, curlL: 0.8, palmR: [1, 0, 0] }); s(mix(-0.5, -0.55, k) + j * 2); } };
      },
      cam: (t) => glide(t, 6.75, 3.95, [-0.55, 0.4, 7.6, -0.55, 1.28, 0, 34], [-0.65, 0.4, 6.4, -0.6, 1.25, 0, 34]) },
    // «لا يحس منك إلا ببغض»: the door is shut in his face and the bolt shot home
    { at: 10.7, ...look('ember'),
      async build(g) {
        const [a] = house(g, 'ember', { power: 0.6, through: ['#c06a38', '#000000'] });
        return { frame(t) { a.set(1 - inOut(ramp(t, 10.72, 0.28)), 1 - inOut(ramp(t, 11.45, 0.22))); a.position.x = LX + 0.012 * Math.sin(t * 60) * Math.exp(-Math.max(0, t - 11.0) * 9) * (t > 11 ? 1 : 0); } };
      },
      cam: (t) => glide(t, 10.7, 1.7, [LX, 0.6, 4.6, LX, 1.05, 0, 32], [LX + 0.08, 0.7, 3.5, LX + 0.08, 1.05, 0, 32]) },
    // «أنت لا تعصي؟»: his own shadow on the wall bends just as the other man bent
    { at: 12.38, ...look('ember'),
      async build(g) {
        sky(g, 'ember', { disc: null, power: 0.6 }); ranges(g, [-30, 2.6, 1.4, 5, 0.09, '#4a1a1c']); cut(g, [[-4, 0], [4, 0], [4, 3.2], [-4, 3.2]], { color: '#a84a26', z: -0.9 }); floor(g, () => 0, { z: 0.02 });
        const sh = await who(g, { seed: 5 }), m = await who(g); sh.root.traverse((q) => { if (q.isMesh) q.material = ink('#3a1008'); });
        return { frame(t) { put(m, -0.62, 1); m.pose(t, { wind: 0.3, nod: -0.1, lean: -0.03 }); const k = inOut(ramp(t, 12.5, 0.75)); sh.root.scale.setScalar(1.22); sh.root.position.set(0.32, 0, -0.45); sh.root.rotation.y = Math.PI / 2; sh.pose(t, bowed(t, k * 1.1)); } };
      },
      cam: (t) => glide(t, 12.38, 1.2, [-0.05, 0.4, 7.2, -0.05, 1.18, 0, 34], [0, 0.4, 6.7, 0, 1.18, 0, 34]) },
    // «أأنت تعامل نفسك بالذي تعامل به غيرك»: at the right door he lets himself in, softly
    { at: 13.5, ...look('jade'),
      async build(g) {
        const [, b] = house(g, 'jade', { through: ['#000000', '#8fd0b0'] }); const m = await who(g);
        return { frame(t) { b.set(inOut(ramp(t, 14.3, 1.5)), inOut(ramp(t, 13.65, 0.6))); const u = inOut(ramp(t, 15.7, 1.4)), x = mix(0.25, 1.12, u); m.root.position.set(x, 0, 0.3); m.root.rotation.y = Math.PI / 2; const w = Math.sin(Math.PI * clamp((t - 15.7) / 1.4)); m.pose(t, { wind: 0.2, walk: 0.55 * w, pace: 1.1, lean: 0.03, nod: 0.08, R: [-0.22, mix(0.9, 1.08, ramp(t, 13.6, 0.5)), mix(0.12, 0.48, ramp(t, 13.6, 0.5))], palmR: [0, 0, 1], curlR: 0.18, L: [0.24, 0.9, 0.06] }); m.root.visible = t < 17.15; } };
      },
      cam: (t) => glide(t, 13.5, 3.7, [0.65, 0.4, 7.8, 0.65, 1.15, 0, 34], [0.85, 0.4, 7.0, 0.85, 1.12, 0, 34]) },
    // «إذا ما لم يفدك العلم خيرا»: a shut book lies by the bolted left door
    { at: 17.18, ...look('ember'),
      async build(g) {
        house(g, 'ember', { power: 0.62 }); const q = shutBook(g, { x: LX + 0.72, z: 0.12, s: 0.9 });
        return { frame(t) { q.frame(t, 0); } };
      },
      cam: (t) => glide(t, 17.18, 2.05, [-0.75, 0.35, 5.8, -0.75, 0.8, 0, 32], [-0.7, 0.35, 5.0, -0.7, 0.76, 0, 32]) },
    // «وأورثك الرحمة في القلب»: his hand draws the bolt back
    { at: 19.2, ...look('jade', { lens: 0.001 }), hand: 0.2,
      async build(g) {
        sky(g, 'jade', { disc: null, power: 0.72 }); const d = door(g, { leaf: '#2c7a62', metal: '#04100c', grooves: '#206451', through: '#000000' }); facade(g, [0], { color: '#0b342b', z: 0.04 });
        const h = await pair(g, { len: 1.5 }); h[1].visible = false;
        return { frame(t) { const k = inOut(ramp(t, 19.6, 0.75)); d.set(0, k); const x = d.bolt.position.x + 0.08; h.set(0, [x - 0.092, 1.125, 0.09], [0.97, 0.18, -0.12], [0.15, -0.93, -0.33], 0.74, 0); } };
      },
      cam: (t) => glide(t, 19.2, 1.2, [-0.02, 0.85, 3.4, -0.02, 1.05, 0, 32], [-0.07, 0.86, 2.9, -0.07, 1.06, 0, 32]) },
    // «لأمة رسول الله ﷺ»: the door swings open on a wide green land, nobody there
    { at: 20.4, ...look('jade'),
      async build(g) {
        sky(g, 'jade', { disc: null, power: 0.82 }); ranges(g, [-50, 2.4, 1.6, 7, 0.07, '#17604e'], [-25, 0.9, 0.8, 3, 0.12, '#0b3a34']); floor(g, () => 0, { z: -3 });
        const d = door(g, { x: 0, z: -0.05, leaf: '#08261f', through: '#000000' }); facade(g, [0], { color: '#175a4a' }); floor(g, () => 0, { z: 0.02 });
        return { frame(t) { d.set(inOut(ramp(t, 20.45, 1.4)), 1); } };
      },
      cam: (t) => glide(t, 20.4, 2.55, [0, 0.9, 7.4, 0, 1.2, 0, 34], [0.05, 1.0, 4.6, 0.05, 1.15, 0, 34]) },
    // «إذا لم تفدك تلك السنة»: the shut book again, on its stand by the step
    { at: 22.92, ...look('jade'),
      async build(g) {
        sky(g, 'jade', { disc: null, power: 0.75 }); ranges(g, [-30, 0.4, 0.9, 12, 0.11, '#0b3a34']); floor(g);
        const q = shutBook(g, { x: 0, s: 1.15 });
        return { frame(t) { q.frame(t, 0.3); } };
      },
      cam: (t) => glide(t, 22.92, 1.5, [0.05, 0.3, 4.4, 0, 0.55, 0, 32], [0.02, 0.3, 4.0, 0, 0.53, 0, 32]) },
    // «التي تتعلمها سمت صاحبها»: palms standing still and straight over calm land
    { at: 24.4, ...look('jade'),
      async build(g) {
        sky(g, 'jade', { disc: null, power: 0.82 }); ranges(g, [-40, 1.6, 1.2, 9, 0.08, '#17604e'], [-20, 0.5, 0.6, 2, 0.13, '#0b3a34']); floor(g);
        const q = new THREE.Group(); g.add(q); const sway = await palms(q, [{ x: -1.25, z: -5, y: -0.1, h: 3.9 }, { x: 0.25, z: -6.5, y: -0.1, h: 4.6 }, { x: 1.6, z: -5.5, y: -0.1, h: 3.4 }]); shade(q);
        return { frame(t) { typeof sway === 'function' && sway(t, 0.25); } };
      },
      cam: (t) => glide(t, 24.4, 2.8, [0, 0.45, 7.4, 0, 2.2, -5, 36], [0.15, 0.45, 6.6, 0.1, 2.2, -5, 36]) },
    // «ورقته ورأفته واعتناءه بالخلق»: small birds drink from a bowl set out on the step
    { at: 27.22, ...look('jade', { lens: 0.001 }),
      async build(g) {
        sky(g, 'jade', { disc: null, power: 0.82 }); ranges(g, [-30, 0.0, 0.8, 16, 0.12, '#0b3a34']); floor(g);
        bowl(g, { s: 1.4, z: 0.02 }); const a = bird(g, { x: -0.3, y: 0.235, s: 1.35, z: 0.04 }), b = bird(g, { x: 0.3, y: 0.235, s: 1.25, flip: true, z: 0.04 }), c = bird(g, { x: 0.62, s: 1.2, flip: true, z: 0.04 });
        return { frame(t) { a.pose(t, Math.max(0, Math.sin(t * 4.1))); b.pose(t, Math.max(0, Math.sin(t * 3.3 + 2))); const u = inOut(ramp(t, 28.65, 0.9)); c.position.set(mix(1.1, 0.5, u), 0.5 * Math.sin(Math.PI * u) * (1 - u * 0.3), 0.04); c.pose(t, u >= 1 ? Math.max(0, Math.sin(t * 5)) : 0); } };
      },
      cam: (t) => glide(t, 27.22, 3.45, [0.05, 0.2, 2.9, 0.03, 0.3, 0, 32], [0, 0.22, 2.5, 0, 0.3, 0, 32]) },
    // «في قضاء حاجات ذوي الحاجات»: a bowl, a water skin and a coat left at a doorstep
    { at: 30.62, ...look('jade'),
      async build(g) {
        sky(g, 'jade', { disc: null, power: 0.75 }); const d = door(g, { x: -0.35, z: -0.05, leaf: '#08261f' }); facade(g, [-0.35], { color: '#175a4a' }); floor(g, () => 0, { z: 0.02 }); d.set(0, 0);
        const a = node(g, 0, 0, 0.1), b = node(g, 0, 0, 0.12), c = node(g, 0, 0, 0.14); bowl(a, { x: -0.6, s: 1.15 }); waterSkin(b, { x: 0.16 }).fill(1); coat(c, { x: 0.62, s: 0.95 });
        return { frame(t) { a.visible = t > 30.7; b.visible = t > 31.2; c.visible = t > 31.75; } };
      },
      cam: (t) => glide(t, 30.62, 2.05, [0, 0.35, 7.6, -0.05, 0.62, 0, 34], [0, 0.35, 6.9, -0.02, 0.6, 0, 34]) },
    // words left uncaptioned: the shut book on its stand, the wind tugging at its cover
    { at: 32.66, ...look('ember'),
      async build(g) {
        sky(g, 'ember', { disc: null, power: 0.55 }); ranges(g, [-30, 0.7, 1.4, 21, 0.1, '#4a1a1c']); floor(g);
        const q = shutBook(g, { x: 0, s: 1.15 }); const dust = R.dust(g, 120, 0.01, [4, 1.4, 1], [0, 0.6, 0.3]);
        return { frame(t) { q.frame(t, 1.6); dust(t * 5); } };
      },
      cam: (t) => glide(t, 32.66, 3.05, [-0.08, 0.35, 5.4, 0, 0.62, 0, 32], [0.06, 0.35, 4.6, 0, 0.6, 0, 32]) },
    // «جميل أن تقتدي بالنبي ﷺ»: a clear road opens up over the green ridge. Nobody, no footprints
    { at: 35.7, ...look('jade'),
      async build(g) {
        sky(g, 'jade', { disc: null, power: 0.82 }); ranges(g, [-60, 3.6, 2, 4, 0.06, '#0b3a34']);
        const h = (x, z) => 3.6 * Math.exp(-(((z + 17) / 5) ** 2) - ((x / 14) ** 2)) + 0.08 * (R.fbm(x * 0.3, z * 0.3, 3) - 0.5); plainOf(g, h, { color: '#1c6a56' });
        const r = ribbon(g, [[0.1, 7], [-0.4, 1], [0.9, -5], [-0.9, -10], [0.4, -14], [0, -17.5]], { w: 0.75, h, color: '#a9c69a', taper: 0.4 });
        return { frame(t) { r(0.06 + 0.94 * inOut(ramp(t, 35.8, 2.6))); } };
      },
      cam: (t) => glide(t, 35.7, 3.5, [0, 1.9, 7.5, 0, 2.0, -9, 40], [0, 2.4, 6.6, 0, 2.5, -11, 40]) },
    // «لا فقط بما يظهر للناس»: the two doors together, both unbolted and open to the light
    { at: 39.2, ...look('jade'),
      async build(g) {
        const [a, b] = house(g, 'jade', { power: 0.8, through: ['#8fd0b0', '#8fd0b0'] });
        return { frame(t) { a.set(inOut(ramp(t, 39.5, 1.6)), inOut(ramp(t, 39.25, 0.4))); b.set(inOut(ramp(t, 40.1, 1.6)), inOut(ramp(t, 39.9, 0.4))); } };
      },
      cam: (t) => glide(t, 39.2, 5.6, [0, 0.45, 10.4, 0, 1.2, 0, 34], [0, 0.45, 12, 0, 1.4, 0, 34]) },
  ],
};
