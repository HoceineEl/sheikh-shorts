import { FILM, LOOK, css, glide, pop, hs, sheet, disc, palm } from '../engine/x/paper.js';
import { lay, book, stand, scent, sapling, citron, date, colocynth, tornLeaf, oval, gust } from '../engine/x/p-paper.js';
import { key } from '../engine/kit.js';
import { THREE, mix, ramp, clamp, inOut } from '../engine/base.js';

// paper theatre: one orchard stall with four places. The object is the fruit; curled paper is its scent, the cut face its taste. Gold is the book and what is good

const N = LOOK('night'), V = (x, y) => [x, y], straight = { smooth: false };
const SUN = { az: 118, el: 44, power: 3.6, color: '#fff0d4', area: 2.2, at: [0, 0.9, 0], soft: 0.014 };
const DAY = { ...N, bg: '#5f938c', exp: 1.42, sat: 1.2, sun: SUN, lens: 0.008 };
const UP = 1.2, LOW = 0.44;
// the four places: believer who recites, believer who does not, hypocrite who recites, hypocrite who does not
const AT = [[0.33, UP], [-0.33, UP], [0.33, LOW], [-0.33, LOW]];

function garden(g) {
  sheet(g, [V(-6, -2), V(6, -2), V(6, 7), V(-6, 7)], '#5f938c', { z: -1.6, ...straight });
  disc(g, 0.22, '#f6e3b0', { x: 0.75, y: 2.75, z: -1.5 });
  const hill = (top, c, z) => { const P = []; for (let i = 0; i <= 50; i++) { const x = mix(-5, 5, i / 50); P.push(V(x, top(x))); } sheet(g, [...P, V(5, -3), V(-5, -3)], c, { z, cut: 0.004, ...straight }); };
  hill((x) => 1.5 + 0.22 * Math.sin(x * 1.3 + 1), '#467a6e', -1.25); hill((x) => 0.9 + 0.16 * Math.sin(x * 2 + 3), '#2f6454', -0.9);
  const P = [palm(g, -1.05, 0.5, -1.0, 0.85, '#6a4a2c', '#2f6a48', 2), palm(g, 1.1, 0.4, -1.05, 0.95, '#6a4a2c', '#3a7a50', 5)];
  lay(g, [[-4, -1.2], [4, -1.2], [4, 2], [-4, 2]], '#8a5a3a', { y: -0.25 });
  return (t) => P.forEach((p) => p.frame(t));
}
function stall(g) {
  const wood = '#8a5634', dark = '#5a3424';
  for (const x of [-0.72, 0.72]) sheet(g, [V(x - 0.028, -0.25), V(x + 0.028, -0.25), V(x + 0.022, 2.0), V(x - 0.022, 2.0)], dark, { z: -0.12, thick: 0.05, ...straight });
  sheet(g, [V(-0.7, 0.4), V(0.7, 0.4), V(0.7, 1.86), V(-0.7, 1.86)], '#c9a878', { z: -0.28, ...straight });
  for (let i = 0; i < 9; i++) sheet(g, [V(-0.7 + i * 0.156, 0.4), V(-0.69 + i * 0.156, 0.4), V(-0.69 + i * 0.156, 1.86), V(-0.7 + i * 0.156, 1.86)], '#a8855a', { z: -0.262, thick: 0.004, cut: 0.001, ...straight });
  for (const y of [UP, LOW]) { sheet(g, [V(-0.76, y - 0.05), V(0.76, y - 0.05), V(0.76, y), V(-0.76, y)], wood, { z: -0.16, thick: 0.24, ...straight }); sheet(g, [V(-0.76, y - 0.085), V(0.76, y - 0.085), V(0.76, y - 0.05), V(-0.76, y - 0.05)], dark, { z: 0.04, ...straight }); }
  sheet(g, [V(-0.76, -0.25), V(0.76, -0.25), V(0.76, 0.355), V(-0.76, 0.355)], '#6e4028', { z: -0.06, thick: 0.06, ...straight });
  for (let i = -4; i <= 4; i++) sheet(g, [V(i * 0.16 - 0.006, -0.25), V(i * 0.16 + 0.006, -0.25), V(i * 0.16 + 0.006, 0.355), V(i * 0.16 - 0.006, 0.355)], '#4a2a1a', { z: 0.002, thick: 0.004, cut: 0.001, ...straight });
  sheet(g, [V(-0.012, LOW), V(0.012, LOW), V(0.012, 1.86), V(-0.012, 1.86)], dark, { z: -0.24, thick: 0.05, ...straight });
  const roof = new THREE.Group(); roof.position.set(0, 2.12, 0); g.add(roof);
  for (let i = 0; i < 11; i++) { const x = -0.84 + i * 0.153, w = 0.1535; sheet(roof, [V(x, -0.22), V(x + w * 0.16, -0.275), V(x + w * 0.5, -0.3), V(x + w * 0.84, -0.275), V(x + w, -0.22), V(x + w * 0.9 - x * 0.1, 0.1), V(x + w * 0.1 - x * 0.1, 0.1)], i % 2 ? '#f0e2c0' : '#c4593a', { z: 0.08 + 0.002 * (i % 2), ...straight }); }
  sheet(roof, [V(-0.82, 0.07), V(0.82, 0.07), V(0.82, 0.13), V(-0.82, 0.13)], dark, { z: 0.11, ...straight });
  return roof;
}
const tray = (g, x, y) => { const q = new THREE.Group(); q.position.set(x, y, 0); g.add(q); sheet(q, [V(-0.115, 0), V(0.115, 0), V(0.14, 0.055), V(-0.14, 0.055)], '#c4743a', { z: 0.05, ...straight }); for (let i = -3; i <= 3; i++) sheet(q, [V(i * 0.036 - 0.004, 0.004), V(i * 0.036 + 0.004, 0.004), V(i * 0.042 + 0.004, 0.05), V(i * 0.042 - 0.004, 0.05)], '#8a4a24', { z: 0.067, thick: 0.004, cut: 0.001, ...straight }); return q; };
const lectern = (g, x, y) => { const q = new THREE.Group(); q.position.set(x, y, -0.02); g.add(q); stand(q, { w: 0.2 }); return q; };
const holy = (g, x, y) => { const q = new THREE.Group(); q.position.set(x, y, 0.0); g.add(q); const b = book(q, { w: 0.34, h: 0.21 }); b.position.x = -0.087; b.open(0); return q; };
const drop = (g, c) => { const d = disc(g, 0.012, c, { thick: 0.01, cut: 0 }); d.scale.y = 1.4; return d; };

// the whole stall with its clock: everything happens at the second it is said, whichever shot looks
function world(g) {
  const sway = garden(g), roof = stall(g);
  const fx = (i) => AT[i][0] - 0.085, bx = (i) => AT[i][0] + 0.165, y = (i) => AT[i][1];
  const T = AT.map((_, i) => tray(g, fx(i), y(i)));
  const S = AT.map((_, i) => lectern(g, bx(i), y(i)));
  const B = [holy(g, bx(0), y(0) + 0.13), holy(g, bx(2), y(2) + 0.13)];
  const F = [citron(g), date(g), null, colocynth(g)];
  const extra = [0, 1].map((k) => { const d = date(g); d.scale.setScalar(0.62); return d; });
  const bush = new THREE.Group(); bush.position.set(fx(2), y(2) + 0.04, 0); g.add(bush);
  sheet(bush, [V(-0.07, 0), V(0.07, 0), V(0.085, 0.07), V(-0.085, 0.07)], '#b5643c', { z: 0.075, ...straight });
  const stems = [[-0.04, 0.24, 3], [0.005, 0.28, 8], [0.045, 0.22, 12], [-0.015, 0.2, 17]].map(([x, h, s], i) => sapling(bush, x, 0.05, -0.03 + i * 0.02, { h, leaf: i % 2 ? '#4f9a52' : '#3f8446', trunk: '#5a6a32', seed: s }));
  const torn = tornLeaf(g); torn.position.set(fx(2) + 0.02, y(2) + 0.2, 0.17);
  const sm = [0, 1, 2, 3].map((i) => scent(g, fx(i), y(i) + [0.27, 0.23, 0.34, 0.22][i], 0.06, { n: 3, h: 0.2, spread: 0.07, w: 0.019, color: i === 2 || i === 0 ? '#fbf3dc' : '#e4ddd0' }));
  const dr = [drop(g, '#f2b236'), drop(g, '#d98a22'), drop(g, '#7a4a8a')];
  const drip = (d, t, a, x0, y0, shelf) => { const u = clamp((t - a) / 0.7); d.visible = u > 0 && t < a + 2.4; d.position.set(x0, Math.max(shelf + 0.07, y0 - 0.5 * u * u), 0.13); };
  const slide = (q, t, a, from) => { const u = 1 - (1 - clamp((t - a + 0.18) / 0.34)) ** 3; q.visible = t >= a - 0.18; q.position.x = from[0] + from[1] * (1 - u); };
  return (t) => {
    sway(t); roof.scale.y = 0.15 + 0.85 * inOut(ramp(t, 0, 1.1));
    T.forEach((q, i) => { const a = [3.26, 3.78, 4.3, 4.82][i]; q.scale.setScalar(t < a ? 1e-4 : pop(t, a, 0.3)); });
    [8.4, 17.6, 27.36, 35.24].forEach((a, i) => slide(S[i], t, a, [bx(i), (i % 2 ? -1 : 1) * 0.55]));
    [8.64, 27.56].forEach((a, i) => { const u = clamp((t - a + 0.22) / 0.34); B[i].visible = u > 0; B[i].position.y = y(i * 2) + 0.13 + 0.25 * (1 - u) ** 2; B[i].rotation.z = 0.25 * (1 - u); });
    [[0, 10.56, 0.178], [1, 21.16, 0.155], [3, 37.3, 0.152]].forEach(([i, a, h]) => { const u = clamp((t - a + 0.26) / 0.34), bounce = t > a + 0.08 && t < a + 0.34 ? 0.028 * Math.sin(((t - a - 0.08) / 0.26) * Math.PI) : 0; F[i].visible = u > 0; F[i].position.set(fx(i), y(i) + h + 0.5 * (1 - u) ** 2 + bounce, 0); });
    extra.forEach((d, k) => { d.visible = t >= 21.35; d.position.set(fx(1) + (k ? 0.07 : -0.07), y(1) + 0.11, -0.05); d.rotation.z = k ? -0.7 : 0.7; d.split(0); });
    F[0].split(inOut(ramp(t, 14.04, 0.35))); F[1].split(inOut(ramp(t, 24.66, 0.35))); F[3].split(inOut(ramp(t, 40.98, 0.35)));
    extra.forEach((d) => (d.visible = d.visible && t < 24.6));
    const g2 = t < 29.0 ? 1e-4 : pop(t, 29.0, 0.5); bush.scale.setScalar(g2); const bit = inOut(ramp(t, 32.42, 0.5)); stems.forEach((s, i) => s.frame((i - 1.5) * 0.14 + 0.03 * Math.sin(t * 2 + i) + (i - 1.5) * 0.25 * bit, t));
    torn.visible = t > 31.6; torn.scale.setScalar(t < 31.6 ? 1e-4 : pop(t, 31.6, 0.3) * 0.85); torn.split(inOut(ramp(t, 32.42, 0.3)));
    sm[0](t, ramp(t, 12.4, 0.8) * (t < 15.9 ? 1 : 0), 0);
    sm[1](t, 0.55 * ramp(t, 22.57, 0.2) * (1 - ramp(t, 22.95, 0.3)), inOut(ramp(t, 22.75, 0.4)));
    sm[2](t, ramp(t, 30.69, 0.7) * (t < 33.7 ? 1 : 0), 0);
    sm[3](t, 0.55 * ramp(t, 38.77, 0.2) * (1 - ramp(t, 39.2, 0.3)), inOut(ramp(t, 39.0, 0.4)));
    drip(dr[0], t, 14.35, fx(0) + 0.1, y(0) + 0.14, y(0)); drip(dr[1], t, 25.0, fx(1) + 0.065, y(1) + 0.12, y(1)); drip(dr[2], t, 32.75, fx(2) + 0.02, y(2) + 0.12, y(2));
  };
}
// a camera on one place: distance and height above its shelf
const on = (i, d, dy = 0.17, dx = 0, side = 0) => [AT[i][0] + dx + side, AT[i][1] + dy + 0.12 * d, d, AT[i][0] + dx, AT[i][1] + dy, 0, 34];
const shot = (at, from, to, secs, extra = {}) => ({ at, ...DAY, ...extra, sun: { ...SUN, ...(extra.sun ?? {}) }, build(g) { const f = world(g); return { frame: f }; }, cam: (t) => glide(t, Math.max(at, -0.6), secs, from, to) });
const near = (at, i) => ({ sun: { area: 0.8, at: [AT[i][0], AT[i][1] + 0.15, 0] }, lens: 0.006, hand: 0.15 });

export default {
  real: true, ...FILM, source: '7DwfCsDJ-34', voice: [0, 43.4], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, to: 46.8, hookTo: 5, endAt: 43.6,
  css: css(84, 74) + '.end{background:rgba(16,28,26,.82)}', ref: 'رواه البخاري ومسلم',
  hook: 'أيُّ ثمرةٍ أنت<br><em>مع القرآن؟</em>', end: '<b>ريحها طيب<br>وطعمها طيب</b><p>رواه البخاري ومسلم<br><small>من دروس الشيخ عبد الرزاق البدر</small></p>',
  sfx: [[-0.6, 'birds', -33, 7], [0.1, 'cloth', -30], [3.26, 'page', -29], [3.78, 'page', -30], [4.3, 'page', -30], [4.82, 'page', -30], [8.4, 'page', -28], [8.64, 'thud', -29], [10.56, 'thud', -27], [12.4, 'wind', -36, 1.6], [14.04, 'snap', -27], [14.35, 'drip', -27], [17.6, 'page', -28], [21.16, 'thud', -29], [22.9, 'page', -31], [24.66, 'snap', -28], [25.0, 'drip', -28], [27.36, 'page', -28], [27.56, 'thud', -29], [29.0, 'leaves', -29, 1], [30.69, 'wind', -36, 1.6], [32.42, 'snap', -27], [32.75, 'drip', -28], [35.24, 'page', -28], [37.3, 'thud', -27], [39.08, 'page', -31], [40.98, 'snap', -27], [42.2, 'birds', -34, 4.5]],
  caps: ['عن@0 أبي@.16 موسى@.4 الأشعري@.88', 'رضي@1.56 الله@2 عنه@2.2 قال@2.7', 'قال@3.02 رسول@3.26 الله@3.78 ﷺ@3.96', 'مثل@6.34 المؤمن@6.72', 'الذي@8.4 يقرأ@8.64 القرآن@9.1', 'مثل@9.78 الأُترجّة@10.56', 'ريحها@12.4 طيب@13.08', 'وطعمها@14.04 طيب@14.7', 'ومثل@16.02 المؤمن@16.52', 'الذي@17.6 لا@18.1 يقرأ@18.72 القرآن@19.16', 'كمثل@20.46 التمرة@21.16', 'لا@22.57 ريح@22.72 لها@23.04', 'وطعمها@23.38 حلو@24.66', 'ومثل@26.16 المنافق@26.62', 'الذي@27.36 يقرأ@27.56 القرآن@27.96', 'كمثل@28.42 الريحانة@29.1', 'ريحها@30.69 طيب@31.1', 'وطعمها@31.58 مر@32.42', 'ومثل@33.81 المنافق@34.26', 'الذي@35.24 لا@35.46 يقرأ@35.72 القرآن@36.14', 'كمثل@36.66 الحنظلة@37.3', 'ليس@38.77 لها@39.08 ريح@39.4', 'وطعمها@39.84 مر@40.98', 'متفق@42.15 عليه@42.74'],
  shots: [
    // from Abu Musa: the orchard stall at morning, its awning rolling down, nobody
    shot(-9, [0.35, 1.75, 5.9, 0, 1.15, 0, 34], [0, 1.55, 4.9, 0, 1.15, 0, 34], 3.6),
    // the Messenger of Allah said: four empty trays arrive, one for each kind
    shot(2.95, [-0.1, 1.5, 3.9, 0, 0.92, 0, 34], [0.08, 1.35, 3.5, 0, 0.9, 0, 34], 3.4),
    // the likeness of the believer who recites: a stand slides to the first place and the closed book is set on it
    shot(6.3, on(0, 2.6, 0.24, 0.02, 0.2), on(0, 2.05, 0.18, 0.02, 0.05), 3.4, near(6.3, 0)),
    // is like the citron: the great yellow fruit drops into its tray
    shot(9.7, on(0, 1.7, 0.2, -0.06, -0.22), on(0, 1.45, 0.18, -0.08, -0.05), 2.6, near(9.7, 0)),
    // its smell is sweet: curls of scent rise from it
    shot(12.3, on(0, 1.65, 0.25, -0.08), on(0, 1.85, 0.32, -0.07, 0.08), 1.65, near(12.3, 0)),
    // and its taste is sweet: it opens, golden inside
    shot(13.95, on(0, 1.5, 0.17, -0.08, 0.1), on(0, 1.2, 0.15, -0.085), 2.0, near(13.95, 0)),
    // the believer who does not recite: at the second place the stand stays empty
    shot(15.95, on(1, 2.6, 0.25, 0.02, -0.3), on(1, 1.9, 0.18, 0.04, -0.05), 4.4, near(15.95, 1)),
    // is like the date, it has no smell: the dates arrive, the curls fall flat
    shot(20.4, on(1, 1.65, 0.18, -0.06, 0.12), on(1, 1.55, 0.22, -0.07), 2.9, near(20.4, 1)),
    // and its taste is sweet: the date opens, honey inside
    shot(23.3, on(1, 1.4, 0.15, -0.085, -0.1), on(1, 1.15, 0.14, -0.085), 2.6, near(23.3, 1)),
    // the hypocrite who recites: a stand and a book again, at the third place
    shot(26.1, on(2, 2.5, 0.26, 0.02, 0.25), on(2, 1.95, 0.2, 0.03, 0.05), 2.3, near(26.1, 2)),
    // is like the basil, its smell is good: the green bush springs up and breathes scent
    shot(28.35, on(2, 1.75, 0.24, -0.06, -0.16), on(2, 1.7, 0.3, -0.07, 0.05), 3.1, near(28.35, 2)),
    // but its taste is bitter: a leaf torn open shows the dark inside
    shot(31.45, on(2, 1.4, 0.21, -0.07, 0.08), on(2, 1.15, 0.19, -0.07), 2.2, near(31.45, 2)),
    // the hypocrite who does not recite: the fourth place, its stand empty
    shot(33.75, on(3, 2.7, 0.26, 0.02, -0.28), on(3, 2.0, 0.2, 0.04, -0.05), 2.9, near(33.75, 3)),
    // is like the colocynth, it has no smell: the striped ball drops in, its air stays still
    shot(36.6, on(3, 1.65, 0.18, -0.07, 0.14), on(3, 1.6, 0.2, -0.08), 3.2, near(36.6, 3)),
    // and its taste is bitter: it opens on dark seeds
    shot(39.75, on(3, 1.45, 0.15, -0.085, -0.1), on(3, 1.2, 0.13, -0.085), 2.0, near(39.75, 3)),
    // agreed upon: all four places side by side
    shot(42.05, [-0.12, 1.25, 3.4, 0, 0.94, 0, 34], [0.06, 1.55, 4.6, 0, 1.08, 0, 34], 4.4),
  ],
};
