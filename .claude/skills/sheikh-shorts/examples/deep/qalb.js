import * as R from '../engine/real.js';
import * as D from '../engine/x/deep.js';
import * as X from '../engine/x/a10.js';
import * as A from '../engine/x/a6.js';
import * as P from '../engine/x/p-deep-b.js';
import { FILM, css, man, V, ease, S, hs } from '../engine/x/look.js';
import { lane } from '../engine/x/a9.js';
import { splashes } from '../engine/x/a2.js';
import { sack, jar } from '../engine/x/a8.js';
import { THREE, mix, ramp, clamp } from '../engine/base.js';

// the heart as a bowl of water: shaken on a cart through a loud dark street, then set down in a mosque and going still. Gold is only the lamp mirrored in the water
const HALL = { sky: 'kloofendal_overcast_puresky', skyPower: 0.06, env: 0.22, exp: 1.2, tint: [0.8, 0.98, 1.14], lens: 0.005, con: 1.26, sat: 0.9, vignette: 0.52, bloom: 0.14, ao: 0.45, hand: 0.35, fog: ['#0a1b23', 0.018], sun: { az: -62, el: 30, power: 3.4, color: '#6fb4d4', area: 5, at: [0, 0.3, 0], soft: 0.025 } };
const STREET = { ...HALL, env: 0.4, exp: 1.65, sat: 1.04, tint: [1, 1, 1], hand: 0.8, fog: ['#0a1c26', 0.06], sun: { az: -20, el: 55, power: 2.6, color: '#86bcd4', area: 6, at: [0, 0, -2] } };
const R0 = 0.2, DECK = 0.617;
// the bowl of water; aim(t, k, camera, power) keeps the lamp's image lying on the surface
async function heart(g, { r = R0, x = 0, y = 0, z = 0 } = {}) {
  const o = new THREE.Group(); o.position.set(x, y, z); g.add(o); await P.basin(o, r);
  const w = P.mirrorWater(o, r * 0.935, { size: [r * 0.3, r * 0.46], color: '#03151b', sky: '#16424e' }); w.position.y = r * 0.42;
  const p = V(), d = V();
  return { o, w, aim(t, k, c, power = 1, shift = 0.14) { o.updateMatrixWorld(true); w.getWorldPosition(p); d.set(p.x - c[0], 0, p.z - c[2]).normalize(); p.addScaledVector(d, r * shift); d.set(p.x - c[0], c[1] - p.y, p.z - c[2]).normalize(); w.U.L.value.copy(p).addScaledVector(d, 0.8); w.U.t.value = t; w.U.k.value = k; w.U.pw.value = power * 0.68; } };
}
// drops thrown over the rim
const spill = (g, [x, y, z], n = 90) => { const s = splashes(g, n, [R0 * 1.9, R0 * 1.9], [x, y, z], { size: 0.005, up: 0.22, color: '#cfeaf2', rate: 2.6 }); return s; };
// the dark market street, running away along -z
async function street(g) {
  await lane(g, { w: 3.6, z0: 8, z1: -30, seed: 4, color: '#93a4a6', bright: 0.75, arches: [-13], ground: false });
  await R.ground(g, 'cobblestone_floor_08', (x, z) => 0.012 * (R.fbm(x * 3, z * 3, 3) - 0.5), { size: 60, seg: 220, rep: 0.7, color: '#6f7a7c' });
  for (const [x, z] of [[-1.3, -4], [1.2, -10], [-0.8, -17], [1.3, 2.5]]) R.lamp(g, x, 2.7, z, { color: '#8cc2da', power: 7, far: 8 });
  const W = []; for (const [x, z, v, s] of [[-1.15, -4.5, 0.7, 3], [1.1, -7, -0.9, 7], [-0.9, -11, -0.6, 11], [0.95, -2.2, 0.8, 13]]) { const m = await man(g, { robe: ['#5c666a', '#6d6a60', '#4c585c'][s % 3], headColor: '#a9a79c', seed: s }); W.push([m, x, z, v, s]); }
  const walk = (t, z0 = 0) => W.forEach(([m, x, z, v, s]) => { m.root.position.set(x, 0, z0 + z - v * ((t % 40) - 8) * 0.35); m.root.rotation.y = v > 0 ? Math.PI : 0.25 * Math.sin(s); m.pose(t + s, { walk: 0.9, pace: 1.6, wind: 0.3 }); });
  walk(8); return walk;
}
// the cart with the bowl on it, rolling towards -z; returns place(t, z, shake)
async function load(g, { goods = true, pusher = true } = {}) {
  const c = await P.cart(g); c.rotation.y = Math.PI / 2;
  const h = await heart(g, { y: DECK });
  const extra = new THREE.Group(); g.add(extra);
  if (goods) { await sack(extra, { x: -0.22, y: DECK, z: -0.4, r: 0.15, h: 0.32, color: '#7d6c50' }); await sack(extra, { x: 0.2, y: DECK, z: -0.46, r: 0.17, h: 0.4, color: '#6f6248' }); await R.put(extra, 'wicker_basket_01', { x: 0.2, y: DECK, z: 0.36, size: 0.26 }); await R.put(extra, 'brass_pot_01', { x: -0.22, y: DECK, z: 0.4, size: 0.24 }); }
  const m = pusher ? await man(g, { robe: '#8f968f', headColor: '#c9c5b6', sash: '#3a4144', seed: 5 }) : null;
  return { h, m, c, place(t, z, shake = 1, pace = 1.5) {
    const jolt = shake * (0.006 * Math.sin(t * 21) + 0.004 * Math.sin(t * 34 + 1)), roll = shake * 0.03 * Math.sin(t * 5.6);
    c.position.set(0, Math.max(0, jolt), z); c.roll(-z); c.rotation.z = 0;
    h.o.position.set(jolt * 0.8, DECK + Math.max(0, jolt), z); h.o.rotation.set(roll * 0.6, 0, roll);
    extra.position.set(0, Math.max(0, jolt), z); extra.rotation.z = jolt * 0.6;
    if (m) { m.root.position.set(0, 0, z + 1.72); m.root.rotation.y = Math.PI; m.pose(t, { walk: 0.75, pace, lean: 0.16, nod: 0.1, wind: 0.2, L: [0.24, 0.97 + jolt, 0.27], R: [-0.24, 0.97 + jolt, 0.27], palmL: [0, -1, 0], palmR: [0, -1, 0], curlL: 0.9, curlR: 0.9 }); }
  } };
}
// the mosque floor at night: arches, carpet and cool window light
async function mosque(g, o = {}) {
  await A.hall(g, { len: 24, half: 5.2, tone: '#a9b2ac', lamps: false, ...o });
  R.lamp(g, -3.6, 2.6, -3, { color: '#8cc6da', power: 12, far: 9 }); R.lamp(g, 3.4, 2.4, -6, { color: '#8cc6da', power: 10, far: 9 });
  return D.snow(g, { at: [0, 1.4, -1], area: [6, 2.6, 7], n: 260, size: 0.005, rise: 0.02, color: '#a9c8d0' });
}
const LAP = { L: [0.15, 0.87, 0.28], R: [-0.15, 0.87, 0.28], palmL: [0, -1, 0], palmR: [0, -1, 0], curlL: 0.25, curlR: 0.25 };
// men of a study circle kneeling round the middle, seen from behind; no one teaches
async function circle(g, [cx, cz], { n = 7, r = 1.25, gap = 0, arc = 6.283 } = {}) {
  const L = []; for (let i = 0; i < n; i++) { const a = gap + ((i + 0.5) / n - 0.5) * arc, x = cx + Math.sin(a) * r * (1 + 0.06 * hs(i, 2)), z = cz + Math.cos(a) * r * (1 + 0.06 * hs(i, 3)); const m = P.kneel(await man(g, { robe: ['#8d938e', '#6f7878', '#a7a395', '#59656a'][i % 4], headColor: i % 3 ? '#c9c5b6' : '#8c8f86', barefoot: true, seed: i + 2 }), { y: 0 }); m.root.position.set(x, -0.6, z); m.root.rotation.y = Math.atan2(cx - x, cz - z); L.push(m); }
  return (t) => L.forEach((m, i) => m.pose(t + i * 1.7, { ...LAP, nod: 0.2 + 0.03 * Math.sin(t * 0.7 + i), lean: 0.06, wind: 0, still: 0.3 }));
}
const handsRound = async (g, y = 0) => { const a = await P.clothedHand(g, 'right', { color: '#8f968f', len: 0.6, seed: 5 }), b = await P.clothedHand(g, 'left', { color: '#8f968f', len: 0.6, seed: 7 }); return (lift, away = 0) => { for (const [h, s] of [[a, 1], [b, -1]]) { X.orient(h, [-0.28 * s, -0.22, -0.93], [-0.9 * s, 0.42, 0.1]); h.position.set(s * (0.238 + away * 0.14), y + 0.075 + lift + away * 0.1, 0.105 + away * 0.18); h.curl([0.2, 0.35, 0.4, 0.45, 0.5], -0.25); } }; };
// the book they study, open on its stand
const lesson = async (g) => { await A.rahle(g, { x: 0, y: 0, z: -0.1, s: 1.15 }); await A.openBook(g, { y: 0.35, z: -0.1, tilt: 0.28, s: 1.1, seed: 4 }); };
// the shots that share a camera move are written as a function so the reflection can follow it
const shot = (at, look, cam, build) => ({ at, ...look, cam, async build(g) { const f = await build(g, cam); return { frame: f }; } });

const film = {
  real: true, ...FILM, spp: 12, css: css(88, 84),
  source: 'LnbPeFD0Rxk', voice: [1.15, 59.0], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: 0.55, to: 62, hookTo: 4.25, endAt: 58.85,
  hook: 'لماذا<br><em>يضطرب القلب؟</em>', end: '<b>«مدار السعادة<br>على قرار القلب»</b><p>الشيخ عبد الرزاق البدر</p>',
  caps: ['القلب@1.32 سبحان@3.76 الله@4.2', 'إذا@4.42 انهمك@5.33 في@5.84 الدنيا@6.06 والمشاغل@6.86', 'يطلب@8.5 ويصبح@11.07 فيه@11.76 أمور@12.16', 'من@13.28 الاضطراب@13.46 والقلق@14.18', 'بينما@16.48 إذا@17 جلس@17.36 في@18.12 بيت@18.6 الله@18.92', 'سكن@19.16 واطمأن@20.84 وقرّ@22.94', 'وهذه@25.2 فضيلة@25.48', 'وهذه@28.05 فضيلة@28.42 عظيمة@29.04 جدًا@29.56', 'وهذا@31.48 القرار@31.74 والسكون@33.49', 'الذي@34.1 يناله@34.82 في@35.48 مجلس@35.76 العلم@36.66', 'هو@38.59 حقيقة@38.72 السعادة@39.32', 'لأن@40.02 العلماء@40.38 لما@41.02 عرّفوا@42.67 السعادة@43.3', 'قالوا@45.42 مدار@45.7 السعادة@46.22', 'على@47.68 قرار@47.88 القلب@48.4', 'لأن@50.14 القلب@50.4 إذا@50.78 اضطرب@50.96', 'قلق@51.36 الإنسان@51.78 وجانبته@52.32 السعادة@53.14', 'فإذا@53.8 اطمأن@54.36 القلب@55.1 وقرّ@55.84', 'فهذه@57.67 حقيقة@57.82 السعادة@58.28'],
  sfx: [[0.5, 'market', -33, 15], [0.6, 'drip', -27], [4.4, 'gravel', -31, 3], [8.5, 'gravel', -28, 4], [13.3, 'pour', -27, 1.4], [13.5, 'thunder', -32, 3], [16.5, 'dooropen', -31], [18, 'room', -36, 31], [19.3, 'drip', -25], [34.1, 'cloth', -33], [36.9, 'page', -26], [45.7, 'drip', -22], [50.1, 'gravel', -28, 3], [51.4, 'pour', -28, 1.2], [54, 'cloth', -31], [55, 'drip', -27], [57.7, 'birds', -36, 4.3]],
  shots: [
    // the heart: the bowl trembles on the cart and the lamp in it breaks into pieces
    shot(-9, STREET, (t, l, p) => [mix(0.34, 0.24, ease(clamp((t - 0.5) / 3.9))), 1.12, mix(0.62, 0.5, clamp((t - 0.5) / 3.9)) - Math.max(0, t - 0.5) * 0.28, 0, 0.7, -0.05 - Math.max(0, t - 0.5) * 0.28, 40], async (g, cam) => {
      const walk = await street(g), c = await load(g, { pusher: false });
      return (t, l, p) => { const z = -Math.max(0, t - 0.5) * 0.28; c.place(t, z, 0.8); walk(t, -1); c.h.aim(t, 0.65, cam(t, l, p), 1.2); };
    }),
    // when it is taken up with the world and its business: the man pushes his load through the crowded dark street
    shot(4.35, STREET, (t, l) => [1.6, 2.35, 3.9 - l * 0.75, 0, 0.75, -0.2 - l * 0.75, 44], async (g, cam) => {
      const walk = await street(g), c = await load(g);
      return (t, l, p) => { c.place(t, -l * 0.75, 0.9, 1.9); walk(t); c.h.aim(t, 0.8, cam(t, l, p), 1.2); };
    }),
    // it wants this and wants that: the wheel bangs over the cobbles
    shot(8.45, STREET, (t, l) => [1.25, 0.5, 0.35 - l * 0.6, 0.1, 0.42, -0.1 - l * 0.6, 40, 0.04 * Math.sin(l * 3)], async (g) => {
      await street(g); const c = await load(g); R.lamp(g, 1.4, 0.8, 0.4, { color: '#9fd0e2', power: 2.4, far: 3 });
      const grit = D.snow(g, { at: [0.45, 0.12, -0.8], area: [0.4, 0.25, 2], n: 120, size: 0.006, rise: 0.25, color: '#8d9ea0' });
      return (t, l) => { c.place(t, -l * 0.6, 1.6, 2); grit(t * 6); };
    }),
    // and many matters pile up in it: the bowl crowded among the goods, knocking
    shot(10.95, STREET, (t, l) => [mix(-0.5, -0.38, ease(clamp(l / 2.4))), 1.45, 0.75 - l * 0.3, 0, 0.68, -0.08 - l * 0.3, 40], async (g, cam) => {
      await street(g); const c = await load(g, { pusher: false }), sp = spill(g, [0, DECK + 0.1, 0], 30);
      return (t, l, p) => { c.place(t, -l * 0.3, 1.2); sp(t, 0.4); c.h.aim(t, 1, cam(t, l, p), 1.1); };
    }),
    // from the turmoil and the worry: a hard jolt, the water leaps out over the rim
    shot(13.2, STREET, (t, l) => [mix(0.5, 0.38, ease(clamp(l / 3.2))), mix(1.02, 0.96, l / 3.2), 0.42, 0, 0.73, 0, 37, 0.09 * Math.sin(l * 2.3)], async (g, cam) => {
      await street(g); const c = await load(g, { goods: false, pusher: false }), sp = spill(g, [0, DECK + 0.1, 0], 220), sp2 = splashes(g, 120, [0.7, 0.7], [0, DECK + 0.01, 0], { size: 0.006, up: 0.1, color: '#bfe2ec', rate: 2 });
      R.lamp(g, -0.6, 1.2, -0.5, { color: '#a8dcee', power: 2.4, far: 2.5 });
      return (t, l, p) => { c.place(t * 1.2, 0, 2.6); const j = Math.abs(Math.sin(t * 3.7)) ** 4; sp(t, 0.5 + j); sp2(t, ramp(t, 13.6, 0.6)); c.h.o.position.y += 0.02 * j; c.h.aim(t * 1.6, 2.3, cam(t, l, p), 1.2); };
    }),
    // whereas when he sits in the house of God: two hands set the bowl down on the carpet
    shot(16.4, HALL, (t, l) => [mix(0.95, 0.8, ease(clamp(l / 2.7))), mix(0.98, 0.86, l / 2.7), mix(0.72, 0.66, l / 2.7), 0, 0.14, -0.02, 40], async (g, cam) => {
      const dust = await mosque(g), h = await heart(g), hands = await handsRound(g); R.lamp(g, 0.7, 0.9, 0.5, { color: '#a8d8e8', power: 1.5, far: 2.6 });
      return (t, l, p) => { dust(t); const k = ease(ramp(t, 16.5, 1.5)), y = 0.18 * (1 - k), away = ease(ramp(t, 18.25, 0.75)); h.o.position.y = y; hands(y, away); h.aim(t, mix(1.1, 0.75, ramp(t, 18, 1)), cam(t, l, p), 1); };
    }),
    // it grows quiet and at ease: close on the water as the broken light gathers into one lamp
    shot(19.1, HALL, (t, l) => [0.02, mix(0.62, 0.56, ease(clamp(l / 3.8))), mix(0.42, 0.36, l / 3.8), 0, 0.08, -0.02, 38], async (g, cam) => {
      await mosque(g); const h = await heart(g); R.lamp(g, -0.6, 0.6, -0.3, { color: '#8fd0e2', power: 1.6, far: 2.2 });
      return (t, l, p) => h.aim(t, mix(0.85, 0.06, ease(ramp(t, 19.2, 3.4))), cam(t, l, p), 1.15, 0.1);
    }),
    // and settles: the surface is a mirror, the lamp stands in it unmoving
    shot(22.85, HALL, (t, l) => [mix(0.3, 0.22, l / 2.3), mix(0.46, 0.4, ease(clamp(l / 2.3))), 0.4, 0, 0.075, 0, 36], async (g, cam) => {
      const dust = await mosque(g), h = await heart(g); R.lamp(g, 0.6, 0.7, -0.4, { color: '#8fd0e2', power: 1.8, far: 2.4 });
      return (t, l, p) => { dust(t); h.aim(t, 0.025, cam(t, l, p), 1.2, 0.1); };
    }),
    // this is a virtue: the still bowl alone between the arches of the hall
    shot(25.1, HALL, (t, l) => [mix(0.75, 0.45, ease(clamp(l / 2.9))), mix(1.3, 1.1, l / 2.9), mix(2.4, 1.95, ease(clamp(l / 2.9))), -0.3, 0.3, -0.7, 44], async (g, cam) => {
      const dust = await mosque(g), h = await heart(g); R.lamp(g, 0.5, 0.9, 0.3, { color: '#a8d8e8', power: 1.8, far: 2.4 });
      return (t, l, p) => { dust(t); h.aim(t, 0.03, cam(t, l, p), 1.6); };
    }),
    // a very great virtue: men sit knee to knee in a circle, seen from behind, no teacher shown
    shot(28.0, HALL, (t, l) => [mix(-0.9, -0.2, ease(clamp(l / 3.4))), mix(3.0, 2.8, l / 3.4), mix(4.1, 3.7, l / 3.4), 0, 0.3, 0.1, 46], async (g, cam) => {
      const dust = await mosque(g), sit = await circle(g, [0, 0], { n: 5, r: 1.0, arc: 3.5 }); await lesson(g); R.lamp(g, 0, 1.5, 0, { color: '#a8d8e8', power: 3, far: 3 });
      return (t, l, p) => { dust(t); sit(t); };
    }),
    // and this stillness and quiet: from high above, men round an open book, all still
    shot(31.4, HALL, (t, l) => [0.5 * Math.sin(l * 0.16), mix(4.6, 4.1, ease(clamp(l / 2.6))), 0.95, 0, 0, 0.02, 42, mix(-0.05, 0.08, l / 2.6)], async (g, cam) => {
      await mosque(g); const sit = await circle(g, [0, 0], { n: 7, r: 1.2, arc: 4.9 }); await lesson(g); R.lamp(g, 0, 1.6, 0, { color: '#a8d8e8', power: 3.4, far: 3 });
      return (t, l, p) => { sit(t); };
    }),
    // that a man finds in the sitting of knowledge: his hands lie at rest on his knees
    shot(34.0, HALL, (t, l) => [mix(0.62, 0.45, ease(clamp(l / 2.4))), mix(1.25, 1.15, l / 2.4), mix(1.6, 1.45, l / 2.4), 0, 0.22, 0.12, 36], async (g) => {
      await mosque(g); const m = P.kneel(await man(g, { robe: '#8f968f', headColor: '#c9c5b6', barefoot: true, seed: 5 }), { y: 0 }); m.root.position.set(0, -0.6, 0); R.lamp(g, 0.8, 1, 0.8, { color: '#bfe2ee', power: 1.8, far: 3 });
      return (t, l) => { const k = ease(ramp(t, 34.1, 1.6)); m.pose(t, { ...LAP, nod: 0.24, lean: mix(0.12, 0.04, k), wind: 0, curlL: mix(0.6, 0.18, k), curlR: mix(0.6, 0.18, k) }); };
    }),
    // knowledge: a book open on its stand, one page turning over
    shot(36.4, HALL, (t, l) => [mix(0.28, 0.16, ease(clamp(l / 2.1))), mix(0.92, 0.84, l / 2.1), 0.6, 0, 0.3, -0.04, 38], async (g) => {
      await mosque(g); await A.rahle(g, { x: 0, y: 0, z: 0, s: 1.15 }); const b = await A.openBook(g, { y: 0.35, z: 0, tilt: 0.28, s: 1.1, seed: 4 }); R.lamp(g, -0.5, 0.9, 0.2, { color: '#cfeaf2', power: 1.3, far: 2.2 }); R.lamp(g, 0.6, 0.6, -0.5, { color: '#8fd0e2', power: 2, far: 2.4 });
      return (t) => b.turn(ease(ramp(t, 36.75, 1.25)));
    }),
    // that is true happiness: close over the quiet water, the lamp whole in it
    shot(38.5, HALL, (t, l) => [mix(-0.16, -0.05, l / 1.3), mix(0.52, 0.48, ease(clamp(l / 1.3))), 0.34, 0, 0.08, -0.01, 34], async (g, cam) => {
      await mosque(g); const h = await heart(g); R.lamp(g, 0.6, 0.6, -0.3, { color: '#8fd0e2', power: 1.6, far: 2.2 });
      return (t, l, p) => h.aim(t, 0.015, cam(t, l, p), 1.4, 0.08);
    }),
    // because the scholars: shelves of their closed books. Nobody
    shot(39.8, HALL, (t, l) => [mix(-0.75, 0.15, ease(clamp(l / 3.2))), mix(0.95, 1.2, l / 3.2), mix(2.3, 2.05, l / 3.2), mix(-0.15, 0.1, l / 3.2), 1.0, 0, 40], async (g) => {
      const dust = await mosque(g), wd = await R.scan('dark_wood', 1.2, { color: '#8d735a', metalness: 0 }), skins = await Promise.all(['#6a3a2a', '#2c4a40', '#7a6038', '#3c3148', '#54281f'].map((c) => R.scan('dark_wood', 4, { color: c, metalness: 0 }))), band = new THREE.MeshStandardMaterial({ color: '#b9a57c', roughness: 0.6 });
      for (const x of [-0.86, 0.86]) R.box(g, 0.07, 2.1, 0.34, wd, x, 1.05, 0); R.box(g, 1.72, 2.1, 0.02, wd, 0, 1.05, -0.17);
      for (let s = 0; s < 5; s++) { const y = 0.16 + s * 0.42; R.box(g, 1.72, 0.045, 0.34, wd, 0, y, 0); let x = -0.8, i = 0; while (x < 0.76) { const j = s * 40 + i++, w = 0.035 + 0.03 * hs(j, 1), h = 0.26 + 0.09 * hs(j, 2), lean = hs(j, 3) > 0.93 ? 0.16 : 0; const book = R.box(g, w - 0.004, h, 0.23, skins[Math.floor(hs(j, 4) * 5)], x + w / 2 + lean * 0.12, y + 0.022 + h / 2, 0.01 + 0.03 * hs(j, 5)); book.rotation.z = lean; for (const k of [0.16, 0.84]) if (!lean) R.box(g, w - 0.006, 0.008, 0.003, band, x + w / 2, y + 0.022 + h * k, 0.128 + 0.03 * hs(j, 5)); x += w + (lean ? 0.05 : 0); } }
      R.lamp(g, -1.4, 1.8, 1.2, { color: '#b8dce8', power: 4, far: 4 }); R.lamp(g, 1.5, 0.8, 1, { color: '#7fb8cc', power: 2, far: 3 });
      return (t) => dust(t);
    }),
    // when they set out to define happiness: their books shut and stacked beside the still bowl. Nobody
    shot(43.0, HALL, (t, l) => [mix(0.75, 0.55, ease(clamp(l / 2.4))), mix(0.68, 0.6, l / 2.4), mix(0.85, 0.72, l / 2.4), -0.06, 0.1, -0.1, 40], async (g, cam) => {
      const dust = await mosque(g), h = await heart(g);
      for (const [i, c] of ['#5a2f22', '#263c34', '#6a5230', '#33283a'].entries()) { const b = new THREE.Group(); b.position.set(-0.36, i * 0.052, -0.22); b.rotation.y = 0.5 + 0.16 * Math.sin(i * 3); g.add(b); const lea = await R.scan('dark_wood', 3, { color: c, metalness: 0 }); R.box(b, 0.26 - i * 0.012, 0.008, 0.34 - i * 0.015, lea, 0, 0.004, 0); R.box(b, 0.245 - i * 0.012, 0.036, 0.325 - i * 0.015, new THREE.MeshStandardMaterial({ color: '#c9b78c', roughness: 0.9 }), 0.006, 0.026, 0); R.box(b, 0.26 - i * 0.012, 0.008, 0.34 - i * 0.015, lea, 0, 0.048, 0); R.box(b, 0.012, 0.05, 0.34 - i * 0.015, lea, -0.127 + i * 0.006, 0.026, 0); }
      R.lamp(g, -0.7, 0.8, 0.3, { color: '#b8dce8', power: 1.8, far: 2.4 }); R.lamp(g, 0.5, 0.6, -0.6, { color: '#8fd0e2', power: 1.8, far: 2.4 });
      return (t, l, p) => { dust(t); h.aim(t, 0.02, cam(t, l, p), 1.4); };
    }),
    // they said: the pivot of happiness. One drop falls and rings run out around the centre. Nobody
    shot(45.4, HALL, (t, l) => [0, mix(0.68, 0.54, ease(clamp(l / 2.2))), 0.36, 0, 0.08, 0, 36, mix(-0.06, 0.1, l / 2.2)], async (g, cam) => {
      await mosque(g); const h = await heart(g), drop = R.add(g, new THREE.SphereGeometry(0.0065, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#d8f0f6', roughness: 0.05, transparent: true, opacity: 0.85, envMapIntensity: 3 })), sp = splashes(g, 40, [0.02, 0.02], [0, 0.086, 0], { size: 0.0022, up: 0.06, color: '#d6eef2', rate: 2.5 });
      R.lamp(g, -0.6, 0.8, -0.3, { color: '#8fd0e2', power: 1.6, far: 2.2 });
      return (t, l, p) => { const q = t - 45.72; drop.visible = q < 0 && q > -0.4; drop.position.set(0, 0.084 - q * 1.1 + 0.6 * q * q, 0); sp(t, q > 0 ? 1 - S(0.1, 0.5, q) : 0); h.w.U.drop.value.set(0, 0, 45.72, 0.16); h.aim(t, 0.02, cam(t, l, p), 1.1, 0.3); };
    }),
    // is the settling of the heart: the last rings die at the rim and the lamp comes to rest. Nobody
    shot(47.6, HALL, (t, l) => [mix(-0.42, -0.3, ease(clamp(l / 2.5))), mix(0.56, 0.48, l / 2.5), mix(0.46, 0.42, l / 2.5), 0, 0.08, 0, 36], async (g, cam) => {
      const dust = await mosque(g), h = await heart(g); R.lamp(g, 0.7, 0.6, -0.4, { color: '#8fd0e2', power: 1.8, far: 2.4 });
      return (t, l, p) => { dust(t); h.w.U.drop.value.set(0, 0, 45.72, 0.16); h.aim(t, mix(0.05, 0.008, ramp(t, 47.7, 1.4)), cam(t, l, p), 1.3); };
    }),
    // because if the heart is shaken: back in the street, the cart lurches and the lamp is gone
    shot(50.1, STREET, (t, l) => [-1.7, 1.55, 1.6 - l * 0.9, 0, 0.85, 0.3 - l * 0.9, 42, 0.05 * Math.sin(l * 4)], async (g, cam) => {
      const walk = await street(g), c = await load(g), sp = spill(g, [0, DECK + 0.1, 0], 90);
      return (t, l, p) => { c.place(t, -l * 0.9, 2, 2.1); walk(t); sp.position?.set(0, 0, -l * 0.9); sp(t, 0.5); c.h.aim(t * 1.4, 1.6, cam(t, l, p), 1.2); };
    }),
    // a man is anxious and happiness turns away from him: the light torn apart in the slopping water
    shot(51.35, STREET, (t, l) => [0.04 * Math.sin(l * 2), mix(1.08, 1.0, l / 2.5), 0.34, 0, 0.69, -0.02, 38, 0.07 * Math.sin(l * 2.7)], async (g, cam) => {
      await street(g); const c = await load(g, { goods: false, pusher: false }), sp = spill(g, [0, DECK + 0.1, 0], 140);
      R.lamp(g, -0.6, 1.2, -0.3, { color: '#a8dcee', power: 2, far: 2.4 });
      return (t, l, p) => { c.place(t * 1.15, 0, 2.2); sp(t, 0.8); c.h.aim(t * 1.5, 2.1, cam(t, l, p), mix(1.1, 0.35, ramp(t, 52.2, 1.4))); };
    }),
    // when the heart is at peace and settles: he holds the bowl, lays it down, takes his hands away and it grows still
    shot(53.8, HALL, (t, l) => [mix(-0.55, -0.42, ease(clamp(l / 3.8))), mix(0.75, 0.62, l / 3.8), mix(0.9, 0.75, l / 3.8), 0, 0.12, -0.04, 40], async (g, cam) => {
      const dust = await mosque(g), h = await heart(g), hands = await handsRound(g); R.lamp(g, -0.7, 0.9, 0.5, { color: '#a8d8e8', power: 1.5, far: 2.6 }); R.lamp(g, 0.6, 0.6, -0.5, { color: '#8fd0e2', power: 1.6, far: 2.2 });
      return (t, l, p) => { dust(t); const k = ease(ramp(t, 53.8, 1.1)), y = 0.16 * (1 - k), away = ease(ramp(t, 55.2, 0.9)); h.o.position.y = y; hands(y, away); h.aim(t, mix(1, 0.015, ease(ramp(t, 54.4, 2.6))), cam(t, l, p), 1.25); };
    }),
    // that is true happiness: he sits quietly before the still water and the hall opens behind him
    shot(57.6, HALL, (t, l) => [mix(1.5, 2.2, ease(clamp(l / 4.6))), mix(1.9, 2.6, ease(clamp(l / 4.6))), mix(1.8, 2.7, l / 4.6), -0.05, mix(0.3, 0.4, clamp(l / 4.6)), 0.05, 42], async (g, cam) => {
      const dust = await mosque(g), m = P.kneel(await man(g, { robe: '#8f968f', headColor: '#c9c5b6', barefoot: true, seed: 5 }), { y: 0 }), h = await heart(g, { r: 0.24, z: -0.12 }); m.root.position.set(0, -0.6, 0.62); m.root.rotation.y = Math.PI; R.lamp(g, 0.1, 1.2, -0.4, { color: '#a8d8e8', power: 2.6, far: 3 });
      return (t, l, p) => { dust(t); m.pose(t, { ...LAP, nod: 0.3, lean: 0.06, wind: 0 }); h.aim(t, 0.012, cam(t, l, p), 1.7); };
    }),
  ],
};
export default film;
