import * as R from '../engine/real.js';
import { FILM, SKY, sky, man, glide } from '../engine/x/shadow.js';
import { cut, ink, oval, limb, band, roll, ranges, look, node, plainOf, ribbon, prints, tent, bundle, deadFire, bookStand, waterSkin, stars, house, carry, cairn } from '../engine/x/p-shadow.js';
import { palms } from '../engine/x/a7.js';
import { THREE, mix, ramp, inOut, clamp } from '../engine/base.js';

// one long road over the ridges; a tied bundle, a staff and a dead fire: whoever camps here is only passing
const T = { fine: true, detail: 1 };
const floor = (g, top = () => 0, o = {}) => band(g, top, { x0: -18, x1: 18, bottom: -9, color: '#050306', ...o });
// the staff planted upright in the ground
const staff = (g, x, { h = 1.35, lean = 0.08, z = 0.02 } = {}) => { const o = node(g, x, 0, z); limb(o, [0, -0.05], [lean, h], 0.026, 0.02); limb(o, [lean, h], [lean + 0.07, h + 0.05], 0.022, 0.018); limb(o, [lean + 0.07, h + 0.05], [lean + 0.1, h - 0.04], 0.018, 0.015); return o; };
// the road itself, seen along its length, climbing over one ridge after another
const HILL = (x, z) => 2.6 * Math.exp(-(((z + 24) / 7) ** 2)) * (0.55 + 0.45 * Math.exp(-(((x + 6) / 9) ** 2))) + 0.1 * (R.fbm(x * 0.2, z * 0.2, 3) - 0.5);
const ROAD = [[0, 6], [0.1, 0], [-0.8, -7], [0.9, -14], [-0.4, -20], [0.5, -26], [-1.0, -34], [0.2, -46]];
function country(g, pal, { power = 0.75, road = '#9a8098', w = 0.8, far = '#33285a', disc = null } = {}) {
  const s = sky(g, pal, { disc, power });
  ranges(g, [-78, 5.5, 3, 6, 0.05, far]);
  plainOf(g, HILL, { color: '#09070f' });
  const r = ribbon(g, ROAD, { w, h: HILL, color: road, taper: 0.35 }); r(1);
  return { s, r };
}
// a man walking with his bundle on a staff over his shoulder; at(t, x, y, speed)
async function traveller(g) {
  const m = await man(g, T), o = node(g, 0, 0, 0.35), hang = node(o, -0.62, 0.34);
  limb(o, [0.06, -0.03], [-0.68, 0.38], 0.022, 0.018); bundle(hang, { s: 0.92, y: -0.2, x: -0.05 });
  return { m, at(t, x, y = 0, v = 1) { m.root.position.set(x, y, 0); m.root.rotation.y = Math.PI / 2; m.pose(t, { walk: 0.85 * v, pace: 1.35, wind: 0.4, lean: 0.1, nod: 0.04, R: [-0.22, 1.24, 0.3], palmR: [1, 0, 0], curlR: 0.9 }); carry(m, g, o); o.position.z = 0.35; hang.rotation.z = 0.06 * Math.sin(t * 5.2); } };
}

export default {
  ...FILM, fine: true, crisp: true, spp: 12,
  real: true,
  source: 'gharib-cut', voice: [0, 48.42], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, to: 51.8, hookTo: 3.4, endAt: 48.5,
  hook: 'كن في الدنيا<br><em>كأنك غريب</em>', end: '<b>«كأنك غريب<br>أو عابر سبيل»</b><p>رواه البخاري<br><span style="font-size:42px">من دروس الشيخ عبد الرزاق البدر</span></p>', ref: 'رواه البخاري',
  caps: ['حديث@0 ابن@.4 عمر@.64 رضي@1 الله@1.44 عنهما@2.7', 'قال@3.22 أخذ@3.64 رسول@4.16 الله@4.62 ﷺ@4.98', 'بمنكبي@6.74 فقال@8.29', 'كن@8.62 في@9.12 الدنيا@9.52 كأنك@10.08 غريب@10.72', 'أو@11.48 عابر@11.62 سبيل@12.14', 'وكان@13.51 ابن@13.82 عمر@14.3', 'رضي@15.15 الله@15.34 عنهما@15.58 يقول@16.28', 'إذا@17.44 أمسيت@17.62', 'فلا@18.18 تنتظر@18.78 الصباح@19.46', 'وإذا@20.8 أصبحت@21.04', 'فلا@21.52 تنتظر@21.94 المساء@22.92', 'وخذ@24.17 من@24.46 صحتك@24.62 لمرضك@25.4', 'ومن@26.28 حياتك@26.64 لموتك@27.3', 'رواه@28.67 البخاري@29.79', 'قال@31.22 النووي@31.42 رحمه@32.06 الله@32.48 تعالى@32.68', 'قالوا@33.32 في@34.02 شرح@34.16 هذا@35.28 ما@35.6 معناه@36.06', 'لا@37.14 تركن@37.26 إلى@37.6 الدنيا@37.9', 'ولا@39.1 تتخذها@39.38 وطنًا@40.28', 'ولا@41.6 تشتغل@41.8 فيها@42.48', 'بما@43 لا@43.38 يشتغل@43.62 به@44.28 الغريب@44.52', 'الذي@45.1 يريد@45.72 الذهاب@46.2 إلى@47 أهله@48.03'],
  sfx: [[-0.6, 'wind', -34, 7], [6.6, 'wind', -37, 2], [8.6, 'fire', -38, 2.4], [13.4, 'wind', -35, 4], [17.4, 'night', -34, 3.4], [20.8, 'birds', -34, 3.4], [22.0, 'cloth', -27], [24.2, 'river', -31, 2], [26.2, 'wind', -33, 2.4], [28.6, 'night', -34, 2.6], [31.2, 'fire', -39, 2], [33.4, 'page', -28], [35.2, 'page', -30], [37, 'wind', -31, 4.6], [41.5, 'wind', -34, 3], [44.6, 'wind', -33, 7.2]],
  shots: [
    // «حديث ابن عمر»: the long road running over the ridges at evening
    { at: -9, ...look('dusk'),
      async build(g) { country(g, 'dusk'); return { frame() {} }; },
      cam: (t) => glide(t, -0.6, 3.8, [0.2, 3.4, 10, 0, 1.6, -14, 42], [0.1, 2.9, 7.4, 0, 1.6, -15, 42]) },
    // «قال أخذ رسول الله ﷺ بمنكبي فقال»: only the evening land and a few far birds going home
    { at: 3.18, ...look('dusk'),
      async build(g) {
        sky(g, 'dusk', { disc: null, power: 0.8 }); ranges(g, [-60, 3.6, 2.6, 3, 0.06, '#5a4888'], [-40, 2.2, 2, 8, 0.08, '#4a3c74'], [-20, 0.9, 1.2, 5, 0.13, '#2c2350']); band(g, roll(0.1, 0.4, 4, 0.2), { x0: -18, x1: 18, bottom: -9, color: '#050306' });
        const flock = [...Array(7)].map((_, i) => { const o = node(g, 0, 0, -18); for (const k of [-1, 1]) { const w = node(o); w.name = k; limb(w, [0, 0], [k * 0.17, 0.05], 0.022, 0.016); limb(w, [k * 0.17, 0.05], [k * 0.4, -0.02], 0.016, 0.004); } return o; });
        return { frame(t) { flock.forEach((o, i) => { const q = (i + 1) >> 1, sd = i % 2 ? 1 : -1; o.position.set(-3.4 + (t - 3.18) * 0.95 - q * 0.62, 5.5 + q * sd * 0.3 + 0.1 * Math.sin(t * 1.3 + i), -18); o.children.forEach((w) => (w.rotation.z = Number(w.name) * 0.5 * Math.sin(t * 7 + i * 1.1))); }); } };
      },
      cam: (t) => glide(t, 3.18, 5.5, [-0.5, 1.0, 9, -0.3, 1.9, 0, 36], [0.5, 1.05, 7.8, 0.2, 2.0, 0, 36]) },
    // «كن في الدنيا كأنك غريب»: bundle, staff and a dying fire alone on a wide plain
    { at: 8.6, ...look('night'),
      async build(g) {
        sky(g, 'night', { disc: null, power: 1 }); const st = stars(g, 110, { y: [4, 40] }); ranges(g, [-45, 2.2, 1.8, 11, 0.07, '#14213f']); floor(g);
        const f = deadFire(g, { x: 0.1 }); bundle(g, { x: -0.65, s: 1.05 }); staff(g, -1.02, { h: 1.2, lean: 0.14 });
        return { frame(t) { st(t); f.frame(t, 1 - ramp(t, 10.7, 0.6)); } };
      },
      cam: (t) => glide(t, 8.6, 2.85, [-0.2, 0.35, 5.6, -0.2, 0.7, 0, 34], [-0.15, 0.4, 7.4, -0.15, 1.05, 0, 34]) },
    // «أو عابر سبيل»: footprints appear along the road and go on over the ridge
    { at: 11.4, ...look('dusk'),
      async build(g) {
        const c = country(g, 'dusk', { road: '#6a5478', w: 1.3 }); const p = prints(g, ROAD.slice(0, 6), { n: 46, h: (x, z) => HILL(x, z) + 0.03, color: '#0a0612', size: 0.17 });
        return { frame(t) { p(t, 11.0, 0.052); } };
      },
      cam: (t) => glide(t, 11.4, 2.1, [0.1, 3.0, 6.5, 0, 0.9, -8, 42], [0.05, 3.5, 6, 0, 1.2, -10, 42]) },
    // «وكان ابن عمر يقول»: the tent small on a ridge, wind in the evening
    { at: 13.45, ...look('dusk'),
      async build(g) {
        sky(g, 'dusk', { disc: null, power: 0.78 }); ranges(g, [-40, 4.2, 2.6, 17, 0.07, '#4a3c74'], [-22, 1.4, 1.2, 2, 0.11, '#2c2350']);
        const top = (x) => 0.55 * Math.exp(-((x / 2.2) ** 2)); floor(g, top); const q = tent(g, { x: 0.15, y: top(0.15) - 0.04, s: 0.75 }), s = staff(g, -0.85, { h: 1.0 }); s.position.y = top(-0.85) - 0.03;
        const dust = R.dust(g, 90, 0.012, [6, 1.4, 2], [0, 0.9, 0.5]);
        return { frame(t) { q.door.scale.x = 1 + 0.35 * Math.sin(t * 3.4); dust(t * 3); } };
      },
      cam: (t) => glide(t, 13.45, 4, [0, 0.35, 8.6, 0, 1.15, 0, 34], [0.1, 0.45, 10.6, 0.05, 1.6, 0, 34]) },
    // «إذا أمسيت فلا تنتظر الصباح»: the sun goes down behind the ridge and the stars come
    { at: 17.4, ...look('ember'), hand: 0.2,
      async build(g) {
        const s = sky(g, 'ember', { disc: [0, 13, 6], power: 0.75 }), st = stars(g, 120, { y: [16, 46] }); ranges(g, [-40, 2.6, 1.6, 3, 0.09, '#3a1420']); floor(g);
        tent(g, { x: -0.75, s: 0.8 }); staff(g, 0.15, { h: 1.0 }); bundle(g, { x: 0.65, s: 0.9 });
        return { frame(t) { const k = inOut(ramp(t, 17.5, 2.6)); s.U.D.value.y = mix(15, -6, k); s.U.uK.value = mix(0.78, 0.34, k); st(t); } };
      },
      cam: (t) => glide(t, 17.4, 3.35, [0, 0.35, 8.4, 0, 1.25, 0, 34], [0, 0.35, 7.8, 0, 1.2, 0, 34]) },
    // «وإذا أصبحت فلا تنتظر المساء»: the sun comes up and the tent is already struck
    { at: 20.75, ...look('jade'), hand: 0.2,
      async build(g) {
        const s = sky(g, 'jade', { disc: [1.5, -4, 6], power: 0.72 }); ranges(g, [-40, 2.6, 1.6, 3, 0.09, '#0b3a34']); floor(g);
        const q = tent(g, { x: -0.75, s: 0.8, door: '#1d5a52' }); staff(g, 0.15, { h: 1.0 }); bundle(g, { x: 0.65, s: 0.9, band: '#1d5a52' });
        return { frame(t) { s.U.D.value.y = mix(-3, 17, inOut(ramp(t, 20.8, 2.4))); q.set(inOut(ramp(t, 21.9, 0.9))); q.door.visible = t < 22.2; } };
      },
      cam: (t) => glide(t, 20.75, 3.35, [0, 0.35, 7.8, 0, 1.2, 0, 34], [0, 0.35, 8.4, 0, 1.25, 0, 34]) },
    // «وخذ من صحتك لمرضك»: a water skin is filled before the dry road
    { at: 24.1, ...look('jade'),
      async build(g) {
        sky(g, 'jade', { disc: null, power: 0.78 }); ranges(g, [-30, 0.2, 1.0, 13, 0.12, '#0b3a34']); floor(g);
        const w = waterSkin(g, { x: 0.05 }); cut(g, [[-0.9, 1.34], [-0.9, 1.43], [-0.1, 1.26], [0.06, 1.14], [0.02, 1.12], [-0.14, 1.2]], { color: '#06140f', z: 0.02 });
        const drops = [...Array(16)].map(() => cut(g, oval(0, 0, 0.012, 0.035, { n: 10 }), { color: '#bfe8d8', z: 0.03 }));
        for (let i = 0; i < 5; i++) cut(g, oval(-0.55 + i * 0.27, 0.05, 0.16, 0.08, { n: 20, wob: 0.25, seed: i }), { z: 0.04 });
        return { frame(t) { w.fill(inOut(ramp(t, 24.2, 1.8))); drops.forEach((d, i) => { const u = (t * 2.4 + i / 16) % 1; d.position.set(-0.02 + 0.09 * u, 1.18 - 0.1 * u * u * 2, 0.03); d.visible = t < 25.9; }); } };
      },
      cam: (t) => glide(t, 24.1, 2.1, [-0.1, 0.4, 4.6, -0.08, 0.68, 0, 32], [-0.05, 0.4, 4.0, -0.05, 0.68, 0, 32]) },
    // «ومن حياتك لموتك»: provision tied and ready where the road goes over the last ridge into the night
    { at: 26.2, ...look('night'),
      async build(g) {
        const c = country(g, 'night', { road: '#5a6890', far: '#14213f', w: 1.1 }); const st = stars(g, 60, { y: [8, 40] });
        const q = node(g, -0.75, 0, -0.4); bundle(q, { s: 1.5 }); limb(q, [0.55, -0.02], [0.1, 1.4], 0.03, 0.022);
        return { frame(t) { st(t); } };
      },
      cam: (t) => glide(t, 26.2, 2.45, [0, 1.25, 6.4, 0, 0.9, -8, 42], [-0.1, 1.15, 5.6, -0.1, 1.0, -8, 42]) },
    // «رواه البخاري»: the road empty under the stars
    { at: 28.62, ...look('night'),
      async build(g) { country(g, 'night', { road: '#7484ac', far: '#14213f' }); const st = stars(g, 160, { y: [5, 46] }); return { frame(t) { st(t); } }; },
      cam: (t) => glide(t, 28.62, 2.6, [0, 2.6, 8, 0, 3.2, -16, 42], [0, 2.9, 7.2, 0, 4.0, -16, 42]) },
    // «قال النووي»: an open book on its stand by the camp at first light
    { at: 31.18, ...look('ash'),
      async build(g) {
        sky(g, 'ash', { disc: null, power: 0.76 }); ranges(g, [-30, 0.4, 1.0, 19, 0.11, '#4b515c']); floor(g);
        bookStand(g, { x: -0.25, z: 0.02, page: '#d8d2c4' }); const f = deadFire(g, { x: 0.65 }); tent(g, { x: 2.1, z: -6, s: 0.9, color: '#14151c', door: '#4b515c' });
        return { frame(t) { f.frame(t, 0); } };
      },
      cam: (t) => glide(t, 31.18, 2.15, [0.1, 0.3, 5.6, 0.05, 0.62, 0, 32], [0.05, 0.3, 5.0, 0.03, 0.6, 0, 32]) },
    // «قالوا في شرح هذا»: its plain pages turn, one after another
    { at: 33.3, ...look('ash'),
      async build(g) {
        sky(g, 'ash', { disc: null, power: 0.8 }); ranges(g, [-30, -0.2, 0.7, 23, 0.13, '#4b515c']); floor(g);
        bookStand(g, { x: 0, z: 0.02, page: '#d8d2c4' });
        const leaf = node(g, 0, 0.5, 0.05); cut(leaf, [[0, 0.05], [0.1, 0.13], [0.24, 0.17], [0.38, 0.15], [0.37, 0.115], [0.23, 0.135], [0.1, 0.095], [0.0, 0.01]], { color: '#efe9da' });
        return { frame(t) { const u = t < 33.5 ? 0 : ((t - 33.5) / 1.5) % 1, k = inOut(ramp(u, 0, 0.6)); leaf.visible = u > 0.001 && u < 0.6; leaf.scale.x = Math.cos(Math.PI * k); leaf.scale.y = 1 + 0.5 * Math.sin(Math.PI * k); } };
      },
      cam: (t) => glide(t, 33.3, 3.75, [-0.05, 0.4, 3.9, 0, 0.5, 0, 32], [0.05, 0.4, 3.2, 0, 0.5, 0, 32]) },
    // «لا تركن إلى الدنيا»: the traveller passes a house with a warm window and does not turn in
    { at: 37.08, ...look('dusk'),
      async build(g) {
        sky(g, 'dusk', { disc: null, power: 0.85 }); ranges(g, [-30, 0.9, 1.2, 4, 0.1, '#33285a']); floor(g);
        house(g, { x: 0.5, z: -1.6, s: 1.15, color: '#120b1e', door: '#33285a' }); const w = await traveller(g);
        return { frame(t) { w.at(t, -1.35 + 0.66 * (t - 37.08)); } };
      },
      cam: (t) => glide(t, 37.08, 2.0, [0, 0.4, 7.8, -0.05, 1.15, 0, 34], [0.15, 0.4, 7.6, 0.1, 1.15, 0, 34]) },
    // «ولا تتخذها وطنا»: he goes by the shade of palms without laying his bundle down
    { at: 39.07, ...look('dusk'),
      async build(g) {
        sky(g, 'dusk', { disc: null, power: 0.85 }); ranges(g, [-30, 0.9, 1.2, 9, 0.1, '#33285a']); floor(g);
        const q = new THREE.Group(); g.add(q); const sway = await palms(q, [{ x: 0.55, z: -2.2, y: -0.1, h: 3.3 }, { x: 1.7, z: -3, y: -0.1, h: 3.9 }]); const { shade } = await import('../engine/x/shadow.js'); shade(q);
        cut(g, [[0.2, 0], [0.35, 0.13], [1.35, 0.13], [1.5, 0]], { z: -0.6, color: '#1c1230' }); for (const x of [0.5, 0.85, 1.2]) cut(g, oval(x, 0.2, 0.15, 0.09, { n: 20 }), { z: -0.59, color: '#1c1230' });
        const w = await traveller(g);
        return { frame(t) { typeof sway === 'function' && sway(t, 0.5); w.at(t, -1.35 + 0.66 * (t - 39.07)); } };
      },
      cam: (t) => glide(t, 39.07, 2.5, [0, 0.4, 7.8, 0, 1.25, 0, 34], [0.2, 0.4, 7.6, 0.15, 1.25, 0, 34]) },
    // «ولا تشتغل فيها»: he walks past a wall left half built
    { at: 41.55, ...look('dusk'),
      async build(g) {
        sky(g, 'dusk', { disc: null, power: 0.8 }); ranges(g, [-30, 0.7, 1.0, 14, 0.12, '#33285a']); floor(g);
        const heights = [6, 6, 5, 4, 3, 2]; heights.forEach((n, i) => { for (let k = 0; k < n; k++) { const x = 0.05 + i * 0.34 + (k % 2) * 0.15; cut(g, [[x, k * 0.17 + 0.006], [x + 0.31, k * 0.17 + 0.006], [x + 0.31, k * 0.17 + 0.16], [x, k * 0.17 + 0.16]], { color: '#1c1230', z: -0.9 }); } });
        limb(g, [1.75, 0], [1.3, 1.5], 0.02, 0.018, { color: '#1c1230', z: -0.8 }); limb(g, [2.0, 0], [1.55, 1.5], 0.02, 0.018, { color: '#1c1230', z: -0.8 }); for (let k = 1; k < 6; k++) limb(g, [1.75 - k * 0.075, k * 0.25], [2.0 - k * 0.075, k * 0.25], 0.012, 0.012, { color: '#1c1230', z: -0.8 });
        cairn(g, { x: -0.35, z: -0.7, n: 4, w: 0.2, color: '#1c1230', seed: 9 });
        const w = await traveller(g);
        return { frame(t) { w.at(t, -1.4 + 0.66 * (t - 41.55)); } };
      },
      cam: (t) => glide(t, 41.55, 3, [0, 0.4, 7.8, 0, 1.15, 0, 34], [0.25, 0.4, 7.6, 0.2, 1.15, 0, 34]) },
    // «الغريب الذي يريد الذهاب»: seen from behind, he takes the road up toward the ridge
    { at: 44.55, ...look('dusk'),
      async build(g) {
        const c = country(g, 'dusk', { road: '#bc96ae', w: 2.4, power: 0.85 }); const m = await man(g, T), o = node(g, 0, 0, 0.3); limb(o, [0, 0], [0.04, 0.5], 0.022, 0.018); bundle(o, { y: 0.3, x: 0.05, s: 0.9 });
        return { frame(t) { const u = 0.165 + 0.016 * (t - 44.55), p = c.r.curve.getPoint(u); m.root.position.set(p.x, HILL(p.x, p.z), p.z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.85, pace: 1.35, wind: 0.5, lean: 0.08, R: [-0.24, 1.25, 0.24], curlR: 0.9 }); carry(m, g, o); o.position.y -= 0.12; o.position.z -= 0.25; } };
      },
      cam: (t) => glide(t, 44.55, 2.4, [0.1, 1.9, 4.6, 0, 1.35, -9, 40], [0.1, 2.2, 4.4, 0, 1.5, -10, 40]) },
    // «إلى أهله»: far off a window lights, and the small figure on the road goes on toward it
    { at: 46.9, ...look('night'),
      async build(g) {
        const c = country(g, 'night', { road: '#a4acd4', far: '#14213f', w: 2.0 }); const st = stars(g, 120, { y: [10, 46] });
        const q = house(g, { x: 1.5, y: HILL(1.5, -24) - 0.15, z: -23.6, s: 1.25 }); const m = await man(g, T), o = node(g, 0, 0, 0); bundle(o, { s: 0.9 });
        return { frame(t) { st(t); q.lit(inOut(ramp(t, 47.6, 0.45))); const u = 0.45 + 0.012 * (t - 46.9), p = c.r.curve.getPoint(u); const x = p.x - 0.75; m.root.position.set(x, HILL(x, p.z) + 0.02, p.z); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.85, pace: 1.35, wind: 0.4 }); o.position.set(x + 0.12, HILL(x, p.z) + 1.38, p.z + 0.25); } };
      },
      cam: (t) => glide(t, 46.9, 4.9, [0, 3.3, -5, 0.4, 2.3, -23, 40], [0.05, 3.1, -6.6, 0.45, 2.5, -23, 40]) },
  ],
};
