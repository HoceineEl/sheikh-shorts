import * as R from '../engine/real.js';
import { FILM, LOOK, css, man, clay } from '../engine/x/mini.js';
import * as P from '../engine/x/p-mini.js';
import { share } from '../engine/x/a8.js';
import { THREE, mix, ramp, inOut, clamp } from '../engine/base.js';
import { key } from '../engine/kit.js';

// miniature: one straight clay road between two walls, doorways hung with soft curtains. Object: the curtain. Gold = the straight path itself and the light kept inside
const S = (a, d, t) => inOut(ramp(t, a, d)), V = (a, b, k) => a.map((q, i) => mix(q, b[i], k));
const DOORS = [-0.8, -3.0, -5.2, -7.4], WX = 0.95, HALF = 0.36;

const world = share(async (g) => {
  const wood = await R.scan('dark_wood', 0.5, { color: '#7d5836', metalness: 0 }), table = await R.scan('wood_table_worn', 0.12, { color: '#8a6244', metalness: 0 });
  const tb = R.add(g, new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), table, 0, -0.55, -3); tb.castShadow = false;
  R.box(g, 3.6, 0.4, 13.6, wood, 0, -0.34, -3.4);
  P.slab(g, 3.46, 0.16, 13.46, '#c29660', 0, -0.08, -3.4, { r: 0.07, k: 0.012 });
  // the road: paving stones laid one by one, straight to the far end
  const road = new THREE.Group(); g.add(road);
  const stonesList = []; for (let i = 0; i < 46; i++) for (let k = 0; k < 3; k++) { const z = 2.75 - i * 0.27 - (k === 1 ? 0.13 : 0); stonesList.push([(k - 1) * 0.36, 0.012, z, 0.34, 0.045, 0.25, 0.1 + i * 0.058 + k * 0.015]); }
  const lay = P.bricks(road, stonesList, { tones: ['#e6cfa0', '#dcc08c', '#eed9ac'], dur: 0.22, drop: 0.16 });
  const roadMat = road.children[0].material = road.children[0].material.clone(); roadMat.emissive = new THREE.Color('#ffac30');
  // two walls, built course by course; the bricks in each doorway are a plug that sinks away
  const wall = [], plugs = DOORS.flatMap(() => [[], []]);
  for (const [s, side] of [[0, -1], [1, 1]]) for (let c = 0; c < 7; c++) for (let i = 0; i < 47; i++) {
    const z = 2.0 - i * 0.24 - (c % 2) * 0.12; if (z < -9.2) continue;
    // a brick that meets a doorway is cut at its edge: the inside part belongs to the plug
    const lo = z - 0.119, hi = z + 0.119, d = c < 6 ? DOORS.findIndex((q) => hi > q - HALF && lo < q + HALF) : -1;
    const add = (list, a, b) => { if (b - a > 0.03) list.push([side * WX, 0.065 + c * 0.13, (a + b) / 2, 0.2, 0.126, b - a - 0.007, 3.4 + c * 0.26 + (2 - z) * 0.035]); };
    if (d < 0) add(wall, lo, hi); else { const a = DOORS[d] - HALF, b = DOORS[d] + HALF; add(wall, lo, Math.min(hi, a)); add(wall, Math.max(lo, b), hi); add(plugs[d * 2 + s], Math.max(lo, a), Math.min(hi, b)); }
  }
  const build = P.bricks(g, wall, { drop: 0.35 });
  const plugG = plugs.map((list) => { const o = new THREE.Group(); g.add(o); return [o, P.bricks(o, list, { drop: 0.35 })]; });
  // door frames, dark rooms behind, curtains, and the rope that later closes each doorway
  const dark = clay('#170d08', 1, { roughness: 0.95, clearcoat: 0, bumpScale: 2 });
  const doors = DOORS.flatMap((z, d) => [-1, 1].map((side, s) => {
    const o = new THREE.Group(); g.add(o); const x = side * WX, fx = side * (WX - 0.115);
    const frame = P.coil(o, [[fx, 0.02, z + 0.355], [fx, 0.6, z + 0.355], [fx, 0.78, z + 0.24], [fx, 0.83, z], [fx, 0.78, z - 0.24], [fx, 0.6, z - 0.355], [fx, 0.02, z - 0.355]], 0.036, '#ecd9b4', { seg: 70 });
    for (const [w, h, dp, px, py, pz] of [[0.04, 0.86, 0.8, 0.5, 0.43, 0], [0.5, 0.86, 0.04, 0.28, 0.43, 0.39], [0.5, 0.86, 0.04, 0.28, 0.43, -0.39], [0.52, 0.04, 0.82, 0.28, 0.87, 0]]) { const m = R.add(o, new THREE.BoxGeometry(w, h, dp), dark, x + side * px, py, z + pz); }
    const cur = P.drape(o, side * (WX - 0.045), z, { w: 0.68, top: 0.8, bottom: 0.03, color: ['#8a3a2c', '#3f6a6a', '#6a4a7a', '#9a6a28'][(d + s) % 4], seed: d * 3 + s });
    const tie = P.coil(o, [[fx - side * 0.04, 0.5, z + 0.4], [fx - side * 0.07, 0.4, z], [fx - side * 0.04, 0.5, z - 0.4]], 0.028, '#c9a05a', { seg: 40 });
    return { o, cur, tie, frame, z, side, i: d * 2 + s };
  }));
  const caps = P.bricks(g, [-1, 1].flatMap((side) => [...Array(40)].map((_, i) => [side * WX, 0.965, 2.0 - i * 0.28, 0.27, 0.085, 0.272, 32.45 + i * 0.06])), { tones: ['#b9743f', '#a96636', '#c4824a'], drop: 0.5 });
  for (let i = 0; i < 60; i++) { const side = i % 2 ? 1 : -1; P.blob(g, 0.02 + 0.03 * ((i * 7) % 5) / 5, i % 3 ? '#a98a6a' : '#d8bd90', side * (0.62 + 0.14 * ((i * 13) % 7) / 7), 0.008, 2.6 - i * 0.2, { sy: 0.45, seed: i }); }
  for (const [x, z, s] of [[-1.48, 1.2, 0.8], [1.5, -1.9, 0.75], [-1.5, -4.2, 0.7], [1.48, -6.4, 0.85], [-1.48, -8.4, 0.8], [1.48, 2.6, 0.62]]) P.palm(g, x, 0, z, { s, seed: Math.round(Math.abs(z * 3)) + 1 });
  const book = P.bookStand(g, 0, -1, 2.05, { s: 0.92 });
  // the walker, and the small lamp kept where his heart is
  const m = await man(g, { height: 0.8, robe: '#e0d2b0', headColor: '#f6efdc', sash: '#7a4a2a' }); P.gentle(m.root);
  const ember = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.5, 0.3), transparent: true, depthTest: false });
  const core = R.add(m.up, new THREE.SphereGeometry(0.022, 20, 14), ember, 0, 0.34, 0); core.scale.set(1, 1.35, 1); core.renderOrder = 20; core.castShadow = false;
  const halo = R.bills(m.up, 1, { glow: true, color: '#ffa640' }); halo.material.depthTest = false;
  const inner = R.lamp(g, 0, 0.5, 0, { power: 0, far: 1.6, color: '#ffae50' });
  const dust = R.dust(g, 90, 0.004, [0.7, 0.9, 0.8], [0.9, 0.45, -0.8]), mote = g.children.at(-1);

  const walker = (t) => {
    const late = t > 45;
    const x = late ? 0 : key(t, [[15.8, 0], [16.75, 0.04], [17.25, 0.46, 0.45], [17.8, 0.02, 0.5], [21.7, 0], [22.25, 0.4, 0.5], [25.9, 0.4], [26.9, 0.56, 0.9], [28.05, 0.56], [28.6, 0.02, 0.45]]);
    const z = late ? -0.4 - 0.34 * Math.max(0, t - 46.6) : key(t, [[12.4, 2.25], [15.8, 2.25], [17.8, 0.55, 2.0], [21.7, 0.5], [22.25, -0.8, 0.55], [28.05, -0.8], [28.6, -0.6, 0.45]]);
    const face = late ? Math.PI : key(t, [[16.6, Math.PI], [17.0, Math.PI - 0.75, 0.35], [17.55, Math.PI + 0.4, 0.35], [17.95, Math.PI, 0.35], [21.75, Math.PI], [22.1, Math.PI - 0.55, 0.3], [22.45, Math.PI / 2, 0.3], [28.5, Math.PI / 2], [29.1, Math.PI * 0.95, 0.5]]);
    const walking = late ? (t > 46.6 ? 0.8 : 0) : (t > 15.8 && t < 17.9) || (t > 21.75 && t < 22.35) ? 0.85 : (t > 26 && t < 26.9) || (t > 28.05 && t < 28.65) ? 0.5 : 0;
    m.root.position.set(x, 0.035, z); m.root.rotation.y = face;
    const heart = S(19.2, 0.5, t) * (1 - S(21.6, 0.3, t)), reach = S(22.35, 0.6, t) * (1 - S(22.95, 0.25, t)) + 0, pulled = t > 23.2 && t < 28;
    const back = t > 28.05 ? Math.exp(-(t - 28.05) * 2.2) : 0;
    m.pose(t, { walk: walking, phase: late ? -z * 25 : -(z - x) * 25, wind: 0.15 + (pulled ? 0.8 : 0), cuff: 0.3,
      lean: late ? 0.02 : key(t, [[23.2, 0.02], [24.0, -0.06, 0.6], [25.9, 0.0], [26.6, 0.24, 0.6], [28.0, 0.28], [28.45, -0.14, 0.3], [29.4, 0.02, 0.6]]),
      nod: late ? -0.03 : key(t, [[12.4, 0.16], [14.6, 0.16], [15.2, -0.16, 0.4], [16, 0, 0.4], [19.2, 0], [19.9, 0.2, 0.6], [21.7, 0.08, 0.4], [23.4, -0.06], [28.2, 0.12], [29.2, 0.26, 0.6]]),
      look: late ? 0 : key(t, [[12.4, 0], [13.4, 0.4, 0.6], [14.4, -0.32, 0.7], [15.3, 0, 0.5], [16.7, 0], [18.9, 0], [19.6, -0.25, 0.5], [21.2, -0.2], [21.7, 0, 0.3], [17.0, -0.4, 0.25], [17.8, 0, 0.35]]),
      R: heart > 0 ? V([-0.25, 0.86, 0.06], [-0.19, 1.53, 0.03], heart) : reach > 0 ? V([-0.25, 0.86, 0.06], [-0.1, 1.2, 0.52], reach) : pulled && back < 0.05 ? [-0.3, 0.95, 0.2] : back > 0.05 ? [-0.34, 1.2, 0.3] : undefined,
      L: back > 0.05 ? [0.34, 1.2, 0.3] : undefined, palmR: heart > 0 ? [0.25, 0, 1] : undefined, curlR: heart > 0 ? 0.3 : 0.18, curlL: 0.2 });
  };

  return { frame(t, cfg) {
    const c = { walker: true, ...cfg };
    lay(t); build(t); caps(t);
    plugG.forEach(([o, f], i) => { f(t); const k = S(6.95 + Math.floor(i / 2) * 0.42 + (i % 2) * 0.2, 0.7, t); o.position.y = -1.05 * k; o.visible = k < 0.999; });
    doors.forEach(({ o, cur, tie, frame, z, side, i }) => {
      o.visible = t > 6.86; const pop = S(6.9 + Math.floor(i / 2) * 0.42, 0.4, t); frame.visible = pop > 0.05;
      const down = S(9.6 + Math.floor(i / 2) * 0.46 + (i % 2) * 0.2, 0.7, t);
      let blow = 0.02 * Math.sin(t * 1.7 + i);
      if (Math.abs(z + 0.8) < 0.1 && side > 0) blow += -0.44 * S(23.3, 0.7, t) * (1 - S(25.7, 0.5, t)) + 0.34 * S(25.9, 0.6, t) * (1 - S(28.05, 0.35, t)) + (t > 28.4 ? 0.1 * Math.exp(-(t - 28.4) * 2.5) * Math.sin((t - 28.4) * 11) : 0);
      const lift = Math.abs(z + 0.8) < 0.1 && side > 0 ? 0.5 * S(23.35, 0.8, t) * (1 - S(28.05, 0.3, t)) : 0;
      cur(down * (1 - lift), blow, t, t < 12);
      const shut = S(39.0 + Math.floor(i / 2) * 0.16 + (i % 2) * 0.08, 0.35, t); tie.visible = shut > 0; tie.position.y = 0.22 * (1 - shut) * (1 - shut);
    });
    const gold = S(30.3, 1.6, t); roadMat.emissiveIntensity = 0.34 * gold * (t > 45.2 ? 0.8 : 1);
    book.visible = t > 41.9 && t < 45.2; book.position.y = -0.62 + 0.655 * S(42.0, 0.75, t);
    m.root.visible = c.walker && ((t > 12.35 && t < 30.1) || t > 45.15);
    walker(t);
    const lit = S(46.2, 0.9, t), puls = 0.92 + 0.08 * Math.sin(t * 5);
    core.visible = lit > 0.01; core.scale.set(lit, 1.35 * lit, lit); halo.P.set([0, 0.34, 0]); halo.D.set([0.34 * lit * puls, 0.85 * lit, 0, 0]); halo.up();
    inner.position.set(m.root.position.x, 0.55, m.root.position.z - 0.25); inner.intensity = 1.6 * lit * puls;
    mote.visible = t > 25.9 && t < 28.1; dust(t * 9);
  } };
});

const DAY = { ...LOOK, bg: '#1c1310', env: 0.34, exp: 1.1, sat: 1.1, lens: 0.03, hand: 0.15, vignette: 0.5, sun: { az: 128, el: 44, power: 2.5, color: '#ffdfb6', area: 4.5, at: [0, 0.3, -1.5], soft: 0.06 } };
const at = (z, o = {}) => ({ sun: { ...DAY.sun, at: [0, 0.3, z], area: 2.4, ...o } });
const shot = (t0, o, cfg, cam) => ({ at: t0, ...DAY, ...o, async build(g) { const w = await world(g); return { frame(t) { w.frame(t, cfg); } }; }, cam });

export default {
  real: true, ...FILM, css: css(90, 64), source: 'sirat-cut', voice: [0, 50.75], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, to: 54.3, hookTo: 3, endAt: 50.85,
  hook: 'ضرب الله مثلًا<br><em>صراطًا مستقيمًا</em>', end: '<b>«واعظ الله في قلب كل مسلم»</b><p>رواه أحمد والترمذي<br><span style="font-size:42px">من دروس الشيخ عبد الرزاق البدر</span></p>', ref: 'رواه أحمد والترمذي',
  sfx: [[-0.6, 'wind', -36, 13], [0.15, 'knock', -33], [1.4, 'knock', -34], [3.5, 'gravel', -30, 2.4], [6.95, 'thud', -27], [7.8, 'thud', -29], [9.65, 'cloth', -27], [10.6, 'cloth', -29], [12.4, 'birds', -36, 8], [22.3, 'wind', -34, 2], [23.3, 'wind', -27, 2.6], [23.35, 'cloth', -25], [25.9, 'wind', -29, 2.2], [28.1, 'cloth', -24], [30.3, 'birds', -36, 6], [32.5, 'knock', -30], [33.3, 'knock', -31], [39.35, 'cloth', -28], [42.6, 'page', -28], [45.4, 'wind', -37, 8], [48.9, 'birds', -36, 5]],
  caps: ['إنّ@0.12 الله@.3 ضرب@.54 مثلًا@.96', 'صراطًا@1.84 مستقيمًا@2.3', 'وعلى@3.4 جنبتي@3.88 الصراط@4.7 سوران@5.94', 'وفي@6.86 السورين@7.08 أبواب@8.44', 'وعلى@9.58 الأبواب@9.95 ستور@10.53 مرخاة@11.37', 'ومنادٍ@12.44 ينادي@13 من@13.54 أول@13.68 الصراط@14', 'يا@14.85 عباد@14.98 الله@15.42', 'ادخلوا@16.13 الصراط@16.56 ولا@16.96 تعوجوا@17.2', 'ومنادٍ@18.25 ينادي@18.79 من@19.31 جوف@19.49 الصراط@19.79', 'يقول@20.63 يا@20.98 عبد@21.28 الله@21.56', 'لا@22.28 تفتح@22.41 الباب@22.85', 'فإنك@23.51 إن@24.08 فتحته@24.32 تلجه@25.1', 'إذا@26.12 فتحت@26.34 الباب@26.74 سوف@27.41 تدخل@27.56', 'فإياك@28.55 وأن@29 تفتح@29.18 الباب@29.6', 'أما@30.22 الصراط@30.44 فهو@31.26 الإسلام@31.63', 'وأما@32.71 السوران@33.17 فحدود@34.48 الله@35.06', 'وأما@35.74 الأبواب@36.1 التي@37.06', 'عليها@37.39 ستور@37.91 مرخاة@38.35 فمحارم@39.26 الله@39.98', 'والداعي@40.73 الذي@41.51 يدعو@41.75', 'من@42.8 أول@42.91 الصراط@43.27 كتاب@44.18 الله@44.56', 'والداعي@45.32 الذي@45.82 يدعو@46.02', 'من@46.44 جوف@46.6 الصراط@46.9 واعظ@47.83 الله@48.38', 'في@48.8 قلب@49.3 كل@49.64 مسلم@49.94'],
  shots: [
    // from above: paving stones drop one after another into one straight road
    shot(-9, { lens: 0.07, ...at(-2, { area: 5 }) }, {}, (t) => V([0.0, 5.6, 6.2, 0, 0, -0.9, 36], [0.0, 4.2, 5.4, 0, 0, -1.6, 36], S(-0.6, 4, t))),
    // on both sides of the road two walls rise, course by course
    shot(3.4, { ...at(-1.5, { area: 4 }) }, {}, (t, l, p) => V([1.75, 2.5, 5.1, 0, 0.35, -1.2, 36], [0.9, 2.2, 4.6, 0, 0.4, -1.4, 36], p)),
    // in the walls, doorways open
    shot(6.86, { lens: 0.022, ...at(-1.8, { az: 60 }) }, {}, (t, l, p) => V([-0.82, 1.5, 1.7, 0.9, 0.38, -1.5, 42], [-0.72, 1.3, 1.05, 0.95, 0.38, -2.0, 42], p)),
    // and on the doorways curtains come down
    shot(9.58, { lens: 0.022, ...at(-1.8, { az: 60 }) }, {}, (t, l, p) => V([-0.82, 1.15, 0.9, 0.95, 0.42, -1.35, 42], [-0.72, 1.05, 0.5, 0.98, 0.42, -1.75, 42], p)),
    // one calls from the head of the road: the walker stops there and lifts his head
    shot(12.44, { lens: 0.022, ...at(1.6) }, {}, (t, l, p) => V([0.55, 1.55, 4.45, 0, 0.45, 1.4, 36], [0.35, 1.35, 3.95, 0, 0.48, 1.4, 36], p)),
    // enter the road and do not turn aside: he drifts toward a doorway, and comes straight again
    shot(15.76, { lens: 0.02, ...at(1) }, {}, (t, l, p) => V([0.0, 3.6, 3.9, 0.08, 0, 0.8, 36], [0.0, 3.3, 2.7, 0.08, 0, 0.15, 36], p)),
    // and one calls from within the road: he halts and cups a hand to his ear
    shot(17.8, { lens: 0.016, ...at(0.3, { az: 150 }) }, {}, (t, l, p) => V([0.5, 1.15, 2.05, 0.02, 0.52, 0.45, 36], [0.38, 1.02, 1.65, 0.02, 0.55, 0.45, 36], p)),
    // "do not open the door": he turns to the curtain, his hand goes out and stops short
    shot(21.8, { lens: 0.014, ...at(-0.8, { az: 70 }) }, {}, (t, l, p) => V([-0.85, 1.15, 0.65, 0.65, 0.45, -0.85, 36], [-0.72, 1.02, 0.28, 0.72, 0.45, -0.85, 36], S(21.8, 1.4, t))),
    // if you open it you will pass through: the curtain lifts on the dark behind
    shot(23.2, { lens: 0.012, ...at(-0.8, { az: 80 }) }, {}, (t, l, p) => V([-0.6, 0.75, -0.05, 0.95, 0.34, -0.9, 40], [-0.42, 0.68, -0.2, 1.0, 0.34, -0.9, 40], p)),
    // open it and you will go in: the curtain is drawn inward and he leans after it
    shot(25.76, { lens: 0.014, ...at(-0.8, { az: 100 }) }, {}, (t, l, p) => V([-0.72, 1.35, -0.1, 0.72, 0.36, -0.85, 38], [-0.5, 1.22, -0.2, 0.8, 0.36, -0.85, 38], p)),
    // so beware of opening it: he springs back and the curtain falls flat
    shot(28.04, { lens: 0.016, ...at(-0.8) }, {}, (t, l, p) => V([-0.7, 1.5, 0.95, 0.4, 0.4, -0.85, 38], [-0.78, 1.65, 1.2, 0.34, 0.4, -0.85, 38], p)),
    // as for the road, it is Islam: nobody, only the straight road, filling with gold to its end
    shot(30.2, { lens: 0.03, ...at(-2, { area: 5 }) }, {}, (t, l, p) => V([0, 1.15, 3.1, 0, 0.3, -2.4, 40], [0, 0.95, 1.6, 0, 0.3, -4.2, 40], p)),
    // the two walls are God's limits: a coping comes down along the top of each
    shot(32.3, { lens: 0.03, ...at(-2, { area: 5 }) }, {}, (t, l, p) => V([1.9, 2.5, 3.9, -0.2, 0.5, -1.3, 38], [1.35, 2.35, 3.2, -0.2, 0.5, -1.9, 38], p)),
    // the curtained doors are what God has forbidden: a rope closes each one
    shot(35.74, { lens: 0.02, ...at(-2, { az: 60 }) }, {}, (t, l, p) => V([-0.72, 1.35, 1.75, 0.65, 0.38, -2.1, 40], [-0.5, 1.05, 0.55, 0.75, 0.38, -2.4, 40], S(35.74, 4.2, t))),
    // and the caller at the head of the road is the Book of God: it rises on its stand
    shot(40.26, { lens: 0.018, ...at(2, { area: 1.8 }) }, {}, (t) => V([0.9, 2.4, 5.0, 0, 0.35, 1.0, 38], [0.28, 1.12, 3.15, 0, 0.36, 2.05, 36], S(41.0, 2.6, t))),
    // and the caller within the road is God's admonisher in every Muslim's heart
    shot(45.2, { lens: 0.018, ...at(-0.9) }, {}, (t, l, p) => V([0.3, 1.1, 1.3, 0.0, 0.5, -0.5, 36], [0.14, 0.95, 0.75, 0.0, 0.5, -1.0, 36], p)),
    // he walks on with it down the straight road, between closed curtains
    shot(48.75, { lens: 0.04, ...at(-2.5, { area: 5 }) }, {}, (t) => { const z = -0.4 - 0.34 * Math.max(0, t - 46.6); return V([0.1, 1.5, z + 2.1, 0, 0.4, z - 0.8, 38], [0.0, 4.2, z + 4.6, 0, 0.1, z - 1.2, 38], S(48.75, 4.6, t)); }),
  ],
};
