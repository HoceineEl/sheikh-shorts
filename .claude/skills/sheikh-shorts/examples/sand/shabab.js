import * as R from '../engine/real.js';
import { FILM, man, shade, black, css } from '../engine/x/sand.js';
import { LOOK } from '../engine/x/sand.js';
import * as M from '../engine/x/p-mixed.js';
import { bundle } from '../engine/x/a3.js';
import { palms } from '../engine/x/a7.js';
import { arm, orient } from '../engine/x/a10.js';
import { THREE, mix, ramp, inOut, clamp } from '../engine/base.js';

// one man's outline that the wind keeps rewriting: young, rich, strong, idle, and at last only his prints
const move = (t, a, d, from, to) => { const k = inOut(ramp(t, a, d)); return M.lens(...[0, 1, 2, 3, 4].map((i) => mix(from[i], to[i], k))); };
const person = async (g, o = {}) => { const m = await man(g, o); m.root.rotation.y = Math.PI / 2; return m; };
const burst = (g, seed, n = 420) => M.grainFlow(g, { n, spread: 0.3, arc: 0.35, size: 0.02, seed });

export default {
  real: true, ...FILM, glsl: M.quickSand(FILM.glsl), source: 'AAVlEq6cxNs', voice: [0, 28.95], from: -0.6, to: 32.4, hookTo: 3.5, endAt: 29.1, css: css(104, 82),
  hook: 'الحياة<br><em>لا تدوم</em>', end: '<b>«فلا يغتر عبدٌ<br>بصحته»</b><p>الشيخ عبد الرزاق البدر</p>',
  sfx: [[-0.6, 'wind', -33, 4], [1.24, 'sand', -29, 1.6], [3.75, 'sand', -28, 0.8], [6.45, 'wind', -31, 1], [8.75, 'coins', -27], [9.2, 'coins', -29], [11.5, 'wind', -35, 2], [13.05, 'thud', -26], [16.2, 'sand', -29, 2.4], [20.6, 'coins', -26], [21.9, 'sand', -29, 0.9], [23.25, 'thud', -27], [24.0, 'sand', -33, 1.4], [26.3, 'wind', -28, 2.6]],
  caps: ['أيها@0 المؤمنون@.6', 'الشباب@1.24 يذهب@3.74', 'والحياة@4.36 لا@6.58 تدوم@6.76', 'والغنى@7.38 لا@9.14 يستقر@9.34', 'والصحة@11.72 لا@13.04 تستمر@13.3', 'فلا@14.1 يغتر@15.38', 'فلا@16.04 يغتر@17.42 عبدٌ@18.08 بصحته@18.66', 'أو@19.72 غناه@20.6 أو@21.12 شبابه@22.02', 'أو@22.86 قوته@23.3 أو@24.1 فراغه@24.8', 'فإنه@25.5 لا@26.5 يبقى@26.78 له@27.44', 'شيءٌ@27.68 من@28.12 ذلك@28.26'],
  shots: [
    // youth walks tall; his youth streams off him in grains, and the wind rewrites him old, bent on a staff; life does not last
    { at: -0.6, ...LOOK,
      async build(g) {
        M.stage(g);
        const y = await person(g, { who: 'young' }), o = await person(g, { who: 'old', staff: true }), out = burst(g, 3), back = burst(g, 7), last = M.gust(g, { y: 1.0, z: 0.25, len: 2.2, height: 1.3, n: 520, seed: 12 });
        return { frame(t) {
          const swap = t > 3.74, x = -0.75 + 0.2 * Math.min(t + 0.6, 4.34) + (swap ? 0.09 * (t - 3.74) : 0);
          y.root.visible = !swap; o.root.visible = swap; g.traverse((q) => { if (q.geometry?.type === 'CylinderGeometry' && q.geometry.parameters.height === 1.5) q.visible = swap; });
          y.root.position.set(x, 0.01, 0); y.pose(t, { walk: 0.75, pace: 1.5, wind: 0.6, nod: -0.06, lean: 0.14 * ramp(t, 1.3, 2.4) });
          o.root.position.set(x, 0.01, 0); o.pose(t, { walk: 0.4, pace: 0.9, lean: 0.46, nod: 0.24, wind: 0.6 });
          out(t, 1.2, 1.4, t < 3.5 ? 1 : 0, [x - 0.1, 1.3, 0.05], [x - 1.9, 2.1, 0.05]);
          back(t, 3.45, 0.75, 0, [x - 1.5, 1.8, 0.05], [x, 1.0, 0.05]);
          last(t, -2.6 + 4 * (t - 6.3), t > 6.3 && t < 7 ? 1 : 0);
        } };
      },
      cam: (t) => move(t, -0.6, 7.5, [0, 0.4, 8.6, 0, 1.0], [0.1, 0.38, 7.6, 0.08, 0.95]) },
    // wealth does not stay: coins heaped in an open palm slide off his fingers
    { at: 6.95, ...LOOK, lens: 0.002,
      async build(g) {
        M.stage(g, [0, 10, 8]);
        const o = { robe: '#111111', skin: '#111111', len: 0.7 }, h = await arm(g, 'right', o); shade(h);
        orient(h, [1, 0.1, 0.05], [0, 0.8, 0.6]); h.position.set(-0.32, 0.99, 0); h.curl([0.05, 0.16, 0.22, 0.28, 0.34], 0.3);
        const N = 22, coins = [...Array(N)].map((_, i) => M.coin(g, 0.04)), pile = M.heap(g, { x: 0.18, y: 0.0, w: 0.75 });
        return { frame(t) {
          const tip = inOut(ramp(t, 9.14, 0.8));
          orient(h, [1, mix(0.1, -0.24, tip), 0.05], [mix(0, 0.24, tip), 0.8, 0.6]);
          coins.forEach((c, i) => {
            const row = Math.floor(i / 7), k = i % 7, x0 = -0.265 + 0.02 * k * 1.3 + 0.012 * row, y0 = 1.034 + 0.014 * row + 0.01 * (k / 6), go = 9.1 + (6 - k) * 0.08 + row * -0.03 + 0.25 * M.hs(i, 3), u = Math.max(0, t - go), slide = Math.min(1, u / 0.25), fall = Math.max(0, u - 0.25), drop = clamp((t - 7.3 - i * 0.045) / 0.28);
            let x = mix(x0, -0.1 + 0.02 * k, slide * slide) + fall * (0.22 + 0.14 * M.hs(i)), y = mix(y0 + 0.5 * (1 - drop), 1.012, slide) - 2.6 * fall * fall;
            if (y < 0.06 + 0.03 * M.hs(i, 6)) y = 0.06 + 0.03 * M.hs(i, 6);
            c.position.set(x, y, 0.03 * (M.hs(i, 2) - 0.5)); c.rotation.set(0.5 + fall * 9 * (M.hs(i, 4) - 0.5), 0, 0.2 * (M.hs(i, 5) - 0.5) + fall * 5); c.visible = drop > 0;
          });
          pile.set(0.001 + 0.16 * ramp(t, 9.5, 1.3));
        } };
      },
      cam: (t) => move(t, 6.95, 4.4, [-0.14, 1.02, 2.15, -0.12, 0.98], [-0.06, 0.88, 2.5, -0.04, 0.84]) },
    // health does not last: a strong man strides under a heavy sack, then his knees give way
    { at: 11.35, ...LOOK,
      async build(g) {
        M.stage(g);
        const m = await person(g, { who: 'broad' }), load = new THREE.Group(); g.add(load); await bundle(load, { r: 0.28 }); shade(load);
        return { frame(t) {
          const fold = inOut(ramp(t, 13.02, 0.4)), d = 0.55 * Math.max(0, Math.min(t, 13.0) - 11.35), x = -0.9 + d, sit = 0.62 * fold;
          m.root.position.set(x, 0.01 - 0.02 * fold, 0); m.pose(t, { walk: 0.8 * (1 - fold), pace: 1.35, phase: (d * 4.96) / 0.8, sit, lean: 0.06 + 0.5 * fold, nod: -0.08 + 0.4 * fold, wind: 0.3, R: [-0.18, mix(1.52, 0.5, fold), mix(-0.02, 0.4, fold)], L: [0.24, mix(0.86, 0.4, fold), mix(0.1, 0.5, fold)] });
          const drop = ramp(t, 13.08, 0.38); load.position.set(x - 0.22 - 0.35 * drop, mix(1.38, 0.0, drop * drop), 0.05); load.rotation.z = 0.35 - 1.1 * drop;
        } };
      },
      cam: (t) => move(t, 11.35, 2.6, [0, 0.4, 7.8, 0, 0.95], [0.1, 0.36, 7.2, 0.1, 0.9]) },
    // let no servant be fooled by his health: he stands proud on a high mound while it runs out from under him
    { at: 13.9, ...LOOK,
      async build(g) {
        M.stage(g);
        const pile = M.heap(g, { x: 0, w: 2.3 }), m = await person(g), flows = [[-1, 5], [1, 9]].map(([s, seed]) => [s, M.grainFlow(g, { n: 180, spread: 0.12, arc: 0.04, size: 0.016, seed })]);
        return { frame(t) {
          const H = mix(1.05, 0.28, inOut(ramp(t, 15.4, 3.2))), top = pile.set(H)(0.5), bent = inOut(ramp(t, 18.5, 0.45));
          m.root.position.set(0, top - 0.09, 0.02); m.pose(t, { wind: 0.5, lean: mix(-0.07, 0.4, bent), nod: mix(-0.16, 0.36, bent), L: [0.24, mix(1.02, 0.7, bent), 0.06], R: [-0.24, mix(1.02, 0.7, bent), 0.06] });
          for (const [s, f] of flows) f(t, 15.3, 0.8, t < 18.7 ? 1 : 0, [s * 0.16, H * 0.92, 0.05], [s * 1.35, 0.04, 0.05]);
        } };
      },
      cam: (t) => move(t, 13.9, 5.4, [0, 0.45, 8.0, 0, 1.3], [0, 0.35, 7.4, 0, 0.95]) },
    // nor by his riches, nor his youth: the towers of coins fall, then the young man himself breaks into grains
    { at: 19.35, ...LOOK,
      async build(g) {
        M.stage(g);
        const m = await person(g, { who: 'young' }); m.root.position.set(-0.75, 0.01, 0);
        const towers = [[0.22, 9, 1], [0.58, 15, 2], [0.94, 11, 3]].map(([x, n, s]) => M.coinTower(g, x, 0, n, 0.13, s)), go = burst(g, 15, 700);
        return { frame(t) {
          towers.forEach((w, j) => w.list.forEach((c, i) => { const u = Math.max(0, t - (20.55 + j * 0.16 + (w.list.length - i) * 0.018)), dir = j === 0 ? -0.35 : 1, H = 0.022 + i * 0.043; c.position.x = (M.hs(i, j + 1) - 0.5) * 0.03 + dir * u * (0.5 + i * 0.07); c.position.y = Math.max(0.03 + 0.05 * M.hs(i, j + 4), H - 2.4 * u * u); c.rotation.z = Math.min(1.4, u * 5) * (M.hs(i, 5) - 0.3) * 2; }));
          const fade = ramp(t, 22.0, 0.35); m.root.visible = fade < 0.5; m.pose(t, { wind: 0.4, nod: 0.18 * ramp(t, 20.7, 0.5), look: 0, L: [0.2, 0.86, 0.12], R: [-0.2, 0.86, 0.12] });
          go(t, 22.0, 0.55, 0, [-0.75, 1.0, 0.05], [-2.0, 1.7, 0.05]);
        } };
      },
      cam: (t) => move(t, 19.35, 3.1, [0, 0.4, 7.6, 0, 0.9], [-0.05, 0.38, 7.2, -0.05, 0.86]) },
    // nor his strength: he heaves a rock up the slope and it rolls back over his hands
    { at: 22.45, ...LOOK,
      async build(g) {
        const h = (x, z) => clamp(0.3 * (x + 0.4), -0.3, 1.2) - R.smooth(1.2, 4, -z) * 3;
        M.stage(g, [0.3, 12, 8], h);
        const m = await person(g, { who: 'broad' }), rock = new THREE.Group(); g.add(rock);
        M.cutShape(rock, [...Array(11)].map((_, i) => { const a = (i / 11) * 6.283, r = 0.34 * (0.86 + 0.24 * M.hs(i, 7)); return [Math.cos(a) * r, Math.sin(a) * r]; }));
        return { frame(t) {
          const up = inOut(ramp(t, 22.5, 0.75)), back = inOut(ramp(t, 23.28, 0.35)), x = -0.55 + 0.22 * up - 0.3 * back, rx = x + 0.66 - 0.28 * back;
          m.root.position.set(x, h(x, 0) - 0.04, 0); m.pose(t, { walk: 0.5 * (1 - back), pace: 1.2, lean: mix(0.52, 0.1, back), nod: 0.15, wind: 0.3, L: [0.16, mix(1.0, 1.2, back), 0.52], R: [-0.16, mix(1.0, 1.2, back), 0.52] });
          rock.position.set(rx, h(rx, 0) + 0.34 + 0.02 * Math.sin(t * 13) * (1 - back), 0.05); rock.rotation.z = -up * 0.7 + back * 2.4;
        } };
      },
      cam: () => M.lens(0, 0.4, 7.4, 0, 0.95) },
    // nor his spare time: he sits idle under a palm while the glass beside him runs out
    { at: 23.75, ...LOOK,
      async build(g) {
        M.stage(g);
        const p = new THREE.Group(); g.add(p); await palms(p, [{ x: -1.45, z: -0.3, y: -0.05, h: 2.4 }]); shade(p);
        const m = await person(g); m.root.position.set(-0.36, 0.01, 0.05);
        const glass = M.hourglass(g, { x: 0.62, y: 0.02, h: 1.25 });
        return { frame(t) { m.pose(t, { sit: 1, lean: -0.22, nod: -0.04, wind: 0.2, L: [0.22, 0.6, 0.24], R: [-0.2, 0.62, 0.3] }); glass(0.25 + 0.75 * ramp(t, 23.7, 1.7), t); } };
      },
      cam: (t) => move(t, 23.75, 1.65, [0, 0.4, 7.4, 0, 0.95], [0.08, 0.4, 6.9, 0.08, 0.9]) },
    // none of it remains: only his prints on the glass, and the wind takes them one by one
    { at: 25.4, ...LOOK,
      async build(g) {
        M.stage(g, null, () => -30);
        const prints = [...Array(11)].map((_, i) => { const y = -0.7 + i * 0.215, s = 1.75 - i * 0.075, x = 0.16 * Math.sin(i * 0.55) + (i % 2 ? 0.13 : -0.13) * (1 - i * 0.04); return M.footprint(g, x, y, s, -0.09 * Math.cos(i * 0.55) + (i % 2 ? -0.08 : 0.08), i % 2 ? 1 : -1); });
        const wipes = prints.map((p, i) => M.grainFlow(g, { n: 70, spread: 0.06, arc: 0.06, size: 0.014, seed: 20 + i }));
        const sweep = [0, 1, 2, 3, 4, 5].map((i) => M.gust(g, { y: [-0.6, 0.15, 0.9, -1.3, 1.75, -1.15][i], z: 0.1, len: 1.8, height: 0.35, n: 220, seed: 41 + i * 5, floor: -9 }));
        return { frame(t) {
          prints.forEach((p, i) => { const go = 26.35 + i * 0.185; p.visible = t < go + 0.08; wipes[i](t, go, 0.55, 0, [p.position.x, p.position.y, 0.03], [p.position.x + 1.4, p.position.y + 0.25, 0.03]); });
          sweep.forEach((f, i) => { const at = 26.3 + i * 0.95; f(t, -2.2 + 3.6 * (t - at), t > at && t < at + 1.5 ? 1 : 0); });
        } };
      },
      cam: (t) => move(t, 25.4, 6.5, [0, 0.18, 5.6, 0, 0.18], [0, 0.34, 6.4, 0, 0.34]) },
  ],
};
