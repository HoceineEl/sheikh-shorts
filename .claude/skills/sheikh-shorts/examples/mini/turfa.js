import * as R from '../engine/real.js';
import { FILM, LOOK, css, base, tree, man, lantern, clay } from '../engine/x/mini.js';
import * as P from '../engine/x/p-mini.js';
import { plume } from '../engine/x/a1.js';
import { share } from '../engine/x/a8.js';
import { THREE, mix, ramp, inOut, clamp } from '../engine/base.js';
import { key } from '../engine/kit.js';

// miniature: two clay houses facing each other across a lane on one wooden base; a lamp on each sill. Gold = a good wish: it lights the friend's lamp
const HIS = 1.7, FRIEND = -1.7, TRAY = [0, 0.035, 1.62];
const S = (a, d, t) => inOut(ramp(t, a, d));

const world = share(async (g) => {
  await base(g, undefined, { r: 3.3, color: '#b88c5e' });
  const his = P.cottage(g, { z: HIS, ry: Math.PI, wall: '#dcbb8c', seed: 1 });
  const fr = P.cottage(g, { z: FRIEND, wall: '#c9ab8a', trim: '#e2d0b0', wood: '#6a4a36', shade: '#6d6f52', cloth: '#4f5368', rug: '#5a5560', dome: '#b56a45', seed: 5 });
  const lamps = [[his, HIS, -1], [fr, FRIEND, 1]].map(([c, z, k]) => { const [x, y, d] = c.lampAt; return lantern(g, k * x, y + 0.002, z + k * d, { s: 0.55, power: 1.5, far: 2.6, shadow: true }); });
  const pools = [[0.14, 0.72], [-0.14, -0.72]].map(([x, z]) => R.lamp(g, x, 0.75, z, { power: 0, far: 1.9, color: '#ffae4a' }));
  const sliver = R.add(g, new THREE.PlaneGeometry(0.024, 0.42).rotateY(Math.PI), R.glowMat('#ff8a20', 1.2), -0.012, 0.65, 1.205); sliver.castShadow = false;
  const frWarm = R.lamp(g, -0.35, 1.05, -1.6, { power: 0, far: 2.2, color: '#ffae5c' });
  const warm = R.lamp(g, 0.75, 1.3, 2.05, { power: 0.85, far: 2.4, color: '#ffb877' }), cold = R.lamp(g, -0.7, 1.3, -2.0, { power: 0.5, far: 2.4, color: '#8fa4d8' });
  for (const [x, z, s, seed] of [[-1.85, -2.25, 0.7, 4], [-2.05, 2.2, 0.62, 7], [2.15, -1.6, 0.8, 9]]) tree(g, x, 0, z, { s, seed, leaf: '#4f7a48' });
  const jars = [P.jar(g, '#a4562f', -1.2, 0, 0.93, 1.1), P.jar(g, '#b88a4e', -1.38, 0, 0.78, 0.8), P.jar(g, '#a4562f', 0.5, 0, 0.72, 0.9)]; P.jar(g, '#8a5a34', 1.18, 0, -0.9, 0.85);
  for (let i = 0; i < 90; i++) { const a = i * 2.399, r = 0.35 + 2.75 * Math.sqrt((i + 0.5) / 90), x = r * Math.cos(a), z = r * Math.sin(a); if (Math.abs(x) < 1.1 && Math.abs(z) > 0.9 && Math.abs(z) < 2.5) continue; P.blob(g, 0.022 + 0.03 * ((i * 7) % 5) / 5, i % 3 ? '#a98a6a' : '#c9ad84', x, 0.008, z, { sy: 0.45, seed: i }); }
  const shelf = P.shelf(fr.front, -0.74, 0.8, 0.455);
  const leaves = P.fallenLeaves(g, 48, [0.62, -0.76], [1.1, 0.46], 6.22, 0.019, { s: 1.35, tones: ['#c98a2c', '#a8561f', '#d6b04a'] });
  const path = P.stones(g, [-0.69, 0.92], [0.69, -0.92], 10, 24.66, 0.085);

  // his tray: two cups, hers is the red one
  const tr = P.tray(g, ...TRAY), mine = P.cup(tr, '#3f7f8a', 0.115, 0.028, 0.05, { ry: -0.6 }), hers = P.cup(tr, '#b4533a', -0.11, 0.028, 0.045, { ry: 3.5 }), kettle = P.pot(tr, '#8a5a34', -0.005, 0.028, -0.11, { s: 0.9, ry: -0.5 });
  const steam = [mine, hers].map((c) => plume(tr, { at: [c.position.x, 0.09, c.position.z], h: 0.24, s: 0.011, alpha: 0.28, n: 26 }));
  const spill = P.blob(tr, 0.095, '#5a2408', -0.09, 0.03, 0.105, { sy: 0.07, sz: 0.72, k: 0.4 }), drops = [...Array(12)].map((_, i) => P.blob(tr, 0.0045, '#8a3a0a', 0, 0, 0, { sy: 2, seed: i }));
  // the friend's tray: one cup
  const ftr = P.tray(g, 0.02, 0.035, -1.66, { r: 0.13, color: '#6a5140' }); P.cup(ftr, '#3f7f8a', 0, 0.028, 0, { ry: 2.4 });
  const fsteam = plume(ftr, { at: [0, 0.09, 0], h: 0.2, s: 0.009, alpha: 0.16, n: 20, speed: 0.12 });

  const he = await man(g, { height: 1.1, robe: '#d2b176', headColor: '#f3ead8', sash: '#8a3a22' });
  const pal = await man(g, { height: 1.1, robe: '#6f7f96', headColor: '#c9c0ae', sash: '#3a4050', seed: 9 });
  const dust = [...Array(1)].map(() => R.haze(g, 22, { at: [0, 0.14, 0.9], area: [2.4, 0.2, 0.3], size: 0.4, alpha: 0.55, color: '#c9a880', drift: 0.25 })), puffs = g.children.slice(-1);

  spill.material = clay('#2a0b01', 1, { roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05, bumpScale: 0 });
  const HIP = { lap: [[0.12, 0.98, 0.3], [-0.12, 0.98, 0.3]] };
  // the husband: where he sits and what his hands say
  const husband = (t, stand) => {
    const m = he;
    if (stand) { const back = t > 26.94 ? Math.exp(-(t - 26.94) * 3) : 0; m.root.position.set(-0.72, 0.02, 1.62 + 0.06 * S(26.94, 0.2, t)); m.root.rotation.y = Math.PI; m.pose(t, { wind: 0, cuff: 0.3, lean: 0.04 - 0.16 * back, nod: key(t, [[25.7, -0.02], [26.94, -0.04], [27.15, -0.14, 0.15], [27.8, 0.36, 0.6]]), R: key(t, [[25.7, [-0.24, 0.9, 0.1]], [26.1, [-0.14, 1.22, 0.4], 0.4], [26.94, [-0.14, 1.22, 0.4]], [27.6, [-0.25, 0.86, 0.06], 0.6]]), curlR: 0.2 }); return; }
    m.root.position.set(0.44, 0.03, 1.84); m.root.rotation.y = Math.PI + key(t, [[-0.6, -0.42], [2.4, -0.42], [3.0, 0.06, 0.6], [6, 0.06], [10.73, -0.1], [11.4, -0.7, 0.6], [12.7, -0.7], [13.1, -0.05, 0.35], [13.9, -0.1], [18.98, -0.1], [19.4, 0.1, 0.3], [23.3, -0.55, 0.7], [36, -0.4]]);
    const L = key(t, [[-0.6, HIP.lap[0]], [9.3, HIP.lap[0]], [11.2, HIP.lap[0]], [11.6, [0.2, 1.08, 0.38], 0.5], [12.6, [0.14, 0.99, 0.3], 0.5], [13.0, [0.14, 1.3, 0.52], 0.25], [13.25, [0.13, 1.18, 0.46], 0.14], [13.5, [0.15, 1.32, 0.53], 0.14], [13.85, [0.13, 0.99, 0.3], 0.3], [14.35, [0.19, 1.36, 0.36], 0.35], [18.9, [0.19, 1.37, 0.36]], [19.3, [0.28, 1.2, 0.32], 0.2], [20.4, [0.14, 0.99, 0.3], 0.7], [23.3, [0.14, 0.99, 0.3]], [23.7, [0.3, 1.14, 0.38], 0.4], [24.5, [0.14, 0.99, 0.3], 0.5], [36.22, [0.19, 1.35, 0.37]], [36.95, [0.13, 0.96, 0.28], 0.45]]);
    const Rt = key(t, [[-0.6, HIP.lap[1]], [9.3, HIP.lap[1]], [9.9, [0.0, 1.24, 0.22], 0.55], [10.7, [0.0, 1.23, 0.22]], [11.1, [-0.12, 0.98, 0.3], 0.35], [13.85, [-0.13, 0.99, 0.3]], [14.35, [-0.19, 1.36, 0.36], 0.35], [18.9, [-0.19, 1.37, 0.36]], [19.3, [-0.28, 1.2, 0.32], 0.2], [20.4, [-0.14, 0.99, 0.3], 0.7], [23.3, [-0.14, 0.99, 0.3]], [23.6, [-0.26, 1.18, 0.4], 0.3], [24.5, [-0.14, 0.99, 0.3], 0.5], [36.22, [-0.19, 1.35, 0.37]], [36.95, [-0.13, 0.96, 0.28], 0.45]]);
    const up = (t > 14 && t < 18.9) || (t > 36 && t < 36.6);
    m.pose(t, { sit: 1, wind: 0, cuff: 0.3, L, R: Rt, palmL: up ? [0, 1, -0.35] : [0, 1, 0], palmR: t > 9.4 && t < 10.9 ? [0, 0, -1] : up ? [0, 1, -0.35] : [0, 1, 0], curlL: t > 12.85 && t < 13.75 ? [0.7, 0.05, 0.95, 0.95, 0.95] : up ? 0.12 : 0.35, curlR: up ? 0.12 : 0.3,
      lean: key(t, [[-0.6, 0.08], [2.4, 0.02], [4, 0.1], [9.3, 0.04], [10.1, 0.2, 0.7], [11.4, 0.08, 0.5], [13.0, 0.14, 0.3], [14.4, -0.03, 0.5], [19.0, -0.02], [19.3, -0.2, 0.18], [20.7, 0.05, 0.6], [36.22, -0.02], [37.0, 0.2, 0.6]]),
      nod: key(t, [[-0.6, 0.2], [1.2, 0.26, 0.6], [2.4, 0.2], [2.9, -0.04, 0.4], [9.3, 0.05], [10.1, 0.34, 0.8], [11.3, 0.02, 0.4], [12.0, 0.14, 0.25], [12.4, 0.0, 0.3], [13.1, 0.12, 0.18], [14.4, -0.12, 0.6], [17.5, -0.14], [19.0, 0.1], [19.3, -0.06, 0.15], [20.6, 0.22, 0.6], [22.4, 0.32, 0.6], [23.5, 0.02, 0.4], [36.22, -0.08], [37.0, 0.38, 0.6]]),
      look: key(t, [[-0.6, 0.25], [1.3, 0.38, 0.5], [2.4, 0.3], [3.0, -0.1, 0.5], [9, 0], [11.4, 0.1, 0.5], [13.1, -0.1, 0.4], [14.5, 0, 0.5], [19.2, 0.25, 0.2]]) });
  };
  // the friend: alone, head low, until his lamp lights
  const friend = (t) => { pal.root.position.set(-0.46, 0.03, -1.84); pal.root.rotation.y = 0.12; pal.pose(t, { sit: 1, wind: 0, cuff: 0.3, lean: key(t, [[7.4, 0.2], [8.4, 0.27, 1.4], [17.6, 0.27], [18.5, 0.05, 0.8]]), nod: key(t, [[7.4, 0.28], [8.6, 0.46, 1.4], [17.6, 0.44], [18.4, -0.04, 0.7]]), look: key(t, [[7.4, 0], [8.6, -0.18, 1], [17.9, 0.1, 0.6], [23.2, -0.2], [24.4, 0.16, 0.9]]), L: [0.12, 0.96, 0.3], R: [-0.12, 0.96, 0.3], curlL: 0.3, curlR: 0.3 }); };

  const HY = his.roof.position.y, flame = []; lamps[1].traverse((m) => { if (m.isMesh && m.material.isMeshBasicMaterial) flame.push(m); });
  return { frame(t, cfg) {
    // what each shot hides so that the camera can see in
    const c = { hisRoof: false, hisBack: false, frRoof: true, frBack: true, hisSides: [true, true], frSides: [true, true], he: true, pal: false, stand: false, friendHouse: true, ...cfg };
    fr.o.visible = lamps[1].visible = c.friendHouse; jars[2].visible = t > 34.3 && t < 36.22;
    const lift = S(-0.25, 1.35, t); his.roof.visible = !!(c.hisRoof || (c.lift && t < 1.2)); his.roof.position.y = HY + (c.lift ? 2.6 * lift : 0); his.roof.rotation.z = c.lift ? -0.22 * lift : 0;
    his.back.visible = !!(c.hisBack || (c.lift && t < 0.5)); fr.roof.visible = c.frRoof; fr.back.visible = c.frBack; c.hisSides.forEach((v, i) => (his.sides[i].visible = v)); c.frSides.forEach((v, i) => (fr.sides[i].visible = v));
    he.root.visible = c.he; pal.root.visible = c.pal;
    // his window: shutters slam, the curtain is yanked, later a finger's width opens
    const slam = t < 20.85 ? 0 : clamp((t - 20.85) / 0.16) ** 2, bounce = t > 21.01 ? 0.07 * Math.exp(-(t - 21.01) * 9) * Math.abs(Math.sin((t - 21.01) * 24)) : 0, crack = 0.56 * S(37.5, 0.55, t);
    his.shut(slam, crack + bounce); his.curtain(clamp(S(21.94, 0.3, t) - S(37.3, 0.35, t)));
    his.door(t < 24.9 ? 0 : t < 26.76 ? 1 : 1 - clamp((t - 26.76) / 0.18) ** 2);
    fr.shut(0); fr.curtain(0); fr.door(0);
    // the rattle
    const q = t > 34.6 && t < 36.4 ? Math.min(1, (t - 34.6) * 8) * Math.exp(-(t - 34.6) * 1.1) : 0;
    his.o.position.set(0.035 * q * Math.sin(t * 47), 0.07 * q * Math.abs(Math.sin(t * 19)), HIS + 0.02 * q * Math.sin(t * 31)); his.o.rotation.z = 0.035 * q * Math.sin(t * 27);
    puffs.forEach((p) => (p.visible = q > 0.05)); dust[0](t);
    his.roof.position.y += 0.16 * q * Math.abs(Math.sin(t * 11.5)); his.roof.rotation.z += 0.07 * q * Math.sin(t * 17);
    jars.forEach((j, i) => (j.position.y = 0.09 * q * Math.abs(Math.sin(t * 15 + i * 2))));
    // lamps: his burns; the friend's kindles at the prayer
    const k = S(17.4, 0.25, t) * (1 + 0.5 * Math.exp(-(((t - 18.05) / 0.35) ** 2))), same = S(28.76, 0.45, t), more = S(32.72, 0.5, t), fl = 0.95 + 0.05 * Math.sin(t * 13) * Math.sin(t * 7.3);
    const lean = S(9.4, 0.7, t) * (1 - S(10.5, 0.4, t));
    lamps[0].on(0.8 * ((t < 27.8 ? 0.85 : 0.2 + 0.8 * same) + 0.15 * more) * fl); lamps[0].position.set(0.14 + 0.35 * q * 0.08 * Math.sin(t * 47), 0.422 + 0.07 * q * Math.abs(Math.sin(t * 19)), HIS - 0.715 - 0.07 * lean); lamps[0].rotation.x = -0.24 * lean;
    lamps[1].on((k + 0.15 * more) * fl); flame.forEach((m) => (m.visible = k > 0.03));
    pools[0].intensity = 1.3 * same + 1.7 * more; pools[1].intensity = t > 27.7 && t < 34.2 ? 1.3 + 1.7 * more : 0;
    sliver.visible = t > 37.75 && t < 38.9;
    cold.intensity = 0.55 * (1 - 0.6 * k); warm.intensity = 0.9 * (1 - 0.6 * q * Math.abs(Math.sin(t * 40)));
    frWarm.intensity = 1.3 * k;
    if (t > 27.7 && t < 34.2) { warm.position.set(0.35, 1.05, 1.6); warm.color.set('#ffae5c'); warm.intensity = 0.1 + 1.2 * same + 0.8 * more; frWarm.intensity = 1.3 + 0.8 * more; cold.intensity = 0; } else { warm.position.set(0.75, 1.3, 2.05); warm.color.set('#ffb877'); }
    if (t > 37.2 && t < 38.9) warm.intensity = 3.6;
    // his tray: her cup is set down, then slammed
    const u = t - 19.05, hit = u > 0.24 ? Math.exp(-(u - 0.24) * 4.5) : 0, rise = u < 0 ? 0 : u < 0.16 ? inOut(u / 0.16) : u < 0.24 ? 1 - ((u - 0.16) / 0.08) ** 2 : 0, set = 1 - S(0.55, 0.5, t);
    hers.position.set(-0.11, 0.028 + 0.22 * rise + 0.28 * set, 0.045 + 0.06 * rise); hers.rotation.z = 0.35 * rise; hers.visible = t > 0.5;
    tr.position.y = TRAY[1] + 0.06 * hit * Math.abs(Math.sin((u - 0.24) * 17)); tr.rotation.z = 0.08 * hit * Math.sin((u - 0.24) * 31);
    mine.position.y = 0.028 + 0.06 * hit * Math.abs(Math.sin((u - 0.3) * 23)); mine.rotation.z = 0.35 * hit * Math.sin((u - 0.3) * 27); kettle.position.y = 0.028 + 0.045 * hit * Math.abs(Math.sin((u - 0.27) * 19)); kettle.rotation.x = 0.12 * hit * Math.sin(u * 29);
    spill.visible = u > 0.26; spill.scale.setScalar(0.05 + 0.95 * S(19.31, 0.45, t)); spill.scale.y *= 1;
    drops.forEach((d, i) => { const v = u - 0.24, a = i * 2.4; d.visible = v > 0 && v < 0.5; d.position.set(-0.11 + Math.cos(a) * 0.34 * v, 0.1 + (0.7 + 0.3 * ((i * 3) % 4) / 4) * v - 2.6 * v * v, 0.045 + Math.sin(a) * 0.3 * v); });
    steam.forEach((f, i) => f(t, i ? (t > 1.05 && t < 19.05 ? 1 : 0) : 1)); fsteam(t);
    shelf(S(4.7, 1.35, t)); leaves(t); path(t);
    husband(t, c.stand); friend(t);
  } };
});

const MOON = { az: -128, el: 50, power: 2.3, color: '#93acf0', area: 3.6, at: [0, 0.4, 0], soft: 0.05 };
const NIGHT = { ...LOOK, bg: '#140d12', env: 0.2, exp: 1.18, sat: 1.12, lens: 0.035, hand: 0.15, bloom: 0.09, vignette: 0.55, sun: MOON };
const near = (cx, cy, cz) => ({ ...MOON, area: 1.5, at: [cx, cy, cz] });
const V = (a, b, k) => a.map((q, i) => mix(q, b[i], k));
// one shot: the shared town, what is hidden in it, and the camera
const shot = (at, o, cfg, cam) => ({ at, ...NIGHT, ...o, async build(g) { const w = await world(g); return { frame(t) { w.frame(t, cfg); } }; }, cam });

export default {
  real: true, ...FILM, css: css(90, 84), source: '4ki3iGAgYBU', voice: [0, 41.8], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, to: 45.2, hookTo: 4.2, endAt: 41.4,
  hook: 'دعا لصاحبه<br><em>فغضبت زوجته!</em>', end: '<b>«الملك يقول ولك بمثل»</b><p>رواه مسلم</p><p>الشيخ عبدالرزاق البدر</p>',
  sfx: [[-0.6, 'night', -36, 46], [-0.2, 'swish', -30], [1.08, 'knock', -32], [2.4, 'swish', -30], [4.9, 'leaves', -34, 1.2], [6.25, 'wind', -33, 1.4], [9.5, 'fire', -36, 1.2], [13.9, 'cloth', -29], [17.42, 'fire', -28, 1.6], [19.28, 'thud', -20], [19.34, 'splash', -29], [20.98, 'doorshut', -22], [21.96, 'swish', -23], [24.7, 'knock', -34], [25.1, 'knock', -36], [26.92, 'doorshut', -18], [28.76, 'fire', -34, 1.2], [32.72, 'fire', -34, 1.2], [34.6, 'thud', -21], [34.95, 'thud', -24], [35.3, 'thud', -28], [36.4, 'cloth', -30], [37.5, 'doorcreak', -29], [39.0, 'wind', -37, 6]],
  caps: ['جالس@.54 مع@.9 زوجته@1.12', 'فتذكر@2.24 صاحبا@2.78 له@3.42', 'قد@4.35 توفيت@4.5 زوجته@4.9', 'من@6.21 وقت،@6.32', 'وجالس@7.41 بلا@7.9 زوجة@8.22', 'فعطف@9.28 عليه@9.68', 'وذكر@10.73 هذا@11.14 الصديق@11.66 لزوجته@12.2', 'قال:@12.8 فلان@13.02 فلان@13.46', 'ثم@13.8 رفع@14 يديه@14.3', 'من@15.52 عطف@15.66 عليه@16.06', 'وقال:@16.84 «اللهم@17.16 ارزقه@17.46', 'زوجة@17.94 صالحة»@18.36', 'فغضبت@18.98 زوجته@19.48', 'ونهته@20.68 عن@21.12 ذلك،@21.34', 'قالت:@21.58 لا@21.94 تدعو@22.02 له@22.42', 'قال:@23.22 ما@23.3 عنده@23.46 زوجة@23.78', 'وصديقي@24.62 وكذا،@25.22', 'قالت:@25.68 لا@26.94 تدعو@27.08 له@27.5', 'الملك@28.15 يقول:@28.5 «ولك@28.76 بمثل»@29.06', 'الملك@30.86 يقول:@31.54 «ولك@32.72 بمثل»@33.04', 'فغضبت@34.56 ونهرته@35.2', 'عن@36.22 الدعاء@36.44', 'خائفة@37.2 من@37.94', 'مضمون@39.33 هذا@40.28 الحديث@40.56'],
  shots: [
    // the whole base at night; his roof lifts off and we come down to him and his tray, her cup set beside his
    shot(-9, { lens: 0.08 }, { lift: true }, (t) => { const k = S(-0.5, 2.6, t), a = V([1.4, 8.6, 11.2, 0, 0.1, 0.1, 34], [-0.25, 3.25, 4.75, 0.1, 0.3, 1.5, 36], k); return a; }),
    // he remembers: over his shoulder, out through his window, across the lane to the friend's house
    shot(2.24, { lens: 0.018 }, {}, (t) => { const k = S(2.4, 1.8, t); return k < 0.5 ? V([0.1, 1.72, 3.75, 0, 0.7, 0.6, 40], [-0.04, 1.02, 1.6, -0.05, 0.68, -0.6, 40], inOut(k * 2)) : V([-0.04, 1.02, 1.6, -0.05, 0.68, -0.6, 40], [-0.18, 1.02, 0.6, 0.12, 0.54, -1.05, 46], inOut(k * 2 - 1)); }),
    // she has died: her cup turned over on the shelf, the dry flower lets its petals go
    shot(4.35, { lens: 0.012, sun: near(-0.6, 0.6, -1.4), exp: 1.6 }, { frRoof: false, frBack: false }, (t, l, p) => V([-0.44, 1.07, -2.28, -0.74, 0.79, -1.24, 36], [-0.6, 0.96, -2.05, -0.74, 0.78, -1.24, 36], p)),
    // some time ago: moon shadows sweep his friend's doorstep and dry leaves pile up
    shot(6.21, { lens: 0.02, lookAt: (t) => ({ sun: { ...MOON, az: mix(-175, -20, ramp(t, 6.21, 1.2)), el: 36, power: 2.6 } }) }, {}, (t, l, p) => V([1.15, 2.5, 1.35, 0.32, 0.25, -0.95, 40], [0.93, 2.2, 1.05, 0.34, 0.22, -0.95, 40], p)),
    // and he sits with no wife: the friend from behind, one man, one cup, a dark lamp
    shot(7.41, { lens: 0.014, sun: near(0, 0.4, -1.7), exp: 1.6 }, { frRoof: false, frBack: false, pal: true }, (t, l, p) => V([0.05, 2.0, -3.7, -0.22, 0.42, -1.45, 38], [0.12, 2.3, -4.35, -0.2, 0.4, -1.45, 38], p)),
    // compassion: his lamp edges along the sill and leans toward the friend's dark house
    shot(9.28, { lens: 0.022, sun: near(0.1, 0.6, -0.2), exp: 1.3 }, { he: false }, (t, l, p) => V([0.42, 1.12, 2.55, 0.03, 0.4, 0.2, 38], [0.34, 1.04, 2.2, 0.05, 0.4, 0.2, 38], p)),
    // he tells his wife: turns to her cup, then points twice to the window for so-and-so
    shot(10.73, { lens: 0.018, sun: near(0.1, 0.3, 1.6) }, {}, (t, l, p) => { const k = S(12.6, 0.6, t); return V(V([-0.55, 2.05, 3.5, 0.1, 0.3, 1.55, 38], [-0.4, 1.95, 3.4, 0.12, 0.33, 1.55, 38], p), [-0.75, 1.8, 3.25, 0.25, 0.42, 1.38, 38], k); }),
    // then he raised his hands: palms up toward the friend's window
    shot(13.8, { lens: 0.016, sun: near(0.3, 0.5, 1.6), exp: 1.45 }, { hisSides: [false, true] }, (t, l, p) => V([1.75, 1.6, 3.15, 0.25, 0.42, 1.52, 35], [1.4, 1.42, 2.75, 0.28, 0.48, 1.52, 35], p)),
    // "grant him a good wife": we cross the lane and the friend's lamp kindles
    shot(16.84, { lens: 0.02, sun: near(0, 0.5, -0.8), env: 0.28 }, { he: false }, (t) => { const k = S(16.84, 0.9, t), a = V([0.3, 2.05, 0.75, -0.05, 0.4, -1.0, 40], [0.34, 0.9, 0.12, -0.12, 0.52, -0.98, 38], k); return V(a, [0.12, 0.86, -0.05, -0.16, 0.52, -0.98, 38], S(17.9, 1.1, t)); }),
    // his wife was angry: her cup is slammed down, the tray jumps, the tea spills
    shot(18.98, { lens: 0.014, sun: near(0, 0.2, 1.6), exp: 1.5 }, {}, (t, l, p) => { const j = t > 19.29 ? Math.exp(-(t - 19.29) * 6) * 0.025 * Math.sin(t * 50) : 0; return V([-0.72, 0.93, 2.42, -0.03, 0.12, 1.6, 40], [-0.62, 0.82, 2.33, -0.04, 0.12, 1.6, 40], p).map((q, i) => (i === 1 || i === 4 ? q + j : q)); }),
    // she stops him: the shutters bang shut, then the curtain is yanked across: do not pray for him
    shot(20.68, { lens: 0.01, sun: near(0, 0.7, 1.2), exp: 1.45 }, { he: false }, (t, l, p) => { const j = t > 21.01 ? Math.exp(-(t - 21.01) * 7) * 0.014 * Math.sin(t * 55) : 0; return V([0.2, 1.12, 3.05, 0, 0.7, 1.1, 38], [0.1, 1.04, 2.72, 0, 0.7, 1.1, 38], p).map((q, i) => (i === 1 || i === 4 ? q + j : q)); }),
    // he has no wife: the friend's single cup, then the man beside it under his new light
    shot(23.22, { lens: 0.014, sun: near(-0.1, 0.4, -1.7), exp: 1.45 }, { frRoof: false, frBack: false, he: false, pal: true }, (t) => { const k = S(23.22, 0.8, t); return V([0.42, 0.5, -2.3, 0.01, 0.11, -1.66, 36], [0.15, 2.0, -3.95, -0.3, 0.45, -1.4, 37], k); }),
    // my friend and so on: stepping stones drop into a path from his door to the friend's
    shot(24.62, { lens: 0.03, env: 0.42 }, { hisRoof: true, hisBack: true }, (t, l, p) => [0, mix(7.8, 7.2, p), 1.5, 0, 0, 0.0, 32, 0]),
    // do not pray for him: the door swings shut in his face
    shot(25.68, { lens: 0.014, sun: near(-0.5, 0.6, 1.4), exp: 1.45 }, { stand: true, hisSides: [true, false] }, (t, l, p) => { const j = t > 26.94 ? Math.exp(-(t - 26.94) * 7) * 0.018 * Math.sin(t * 55) : 0; return V([-1.75, 1.8, 3.15, -0.58, 0.68, 1.12, 38], [-1.55, 1.7, 2.9, -0.6, 0.68, 1.12, 38], p).map((q, i) => (i === 1 || i === 4 ? q + j : q)); }),
    // the angel says "and for you the same": high above, still night, nobody; his lamp grows to match
    shot(27.8, { lens: 0.045, env: 0.24, sun: { ...MOON, power: 1.3 } }, { hisRoof: true, hisBack: true, he: false }, (t, l, p) => [0, mix(7.2, 8.0, p), 0.32, 0, 0, 0, 32, mix(-0.62, -0.5, p)]),
    // the angel says it again: both houses seen whole from above, two equal lights
    shot(30.7, { lens: 0.06, env: 0.24, sun: { ...MOON, power: 1.3 } }, { hisRoof: true, hisBack: true, he: false }, (t, l, p) => [0, mix(11.2, 12.6, inOut(p)), 0.45, 0, 0, 0, 33, mix(0.0, 0.1, p)]),
    // she was angry and scolded him: the whole little house rattles on its base
    shot(34.3, { lens: 0.03, env: 0.2, exp: 1.12, sun: { ...MOON, power: 1.6 } }, { hisRoof: true, hisBack: true, friendHouse: false, he: false }, (t, l, p) => V([1.35, 2.15, -3.2, 0, 0.85, 1.5, 40], [1.05, 1.95, -2.85, 0, 0.85, 1.5, 40], p)),
    // off the prayer: his raised palms come down into his lap
    shot(36.22, { lens: 0.014, sun: near(0.3, 0.5, 1.6), exp: 1.45 }, { hisSides: [false, true] }, (t, l, p) => V([1.45, 1.35, 2.75, 0.22, 0.44, 1.55, 35], [1.62, 1.45, 2.95, 0.22, 0.42, 1.55, 35], p)),
    // afraid: the shutter opens a finger's width and warm light looks out toward the friend
    shot(37.2, { lens: 0.01, sun: { ...near(0, 0.6, 1), power: 1.5 }, exp: 1.02, env: 0.12 }, { hisRoof: true, hisBack: true, friendHouse: false, he: false }, (t, l, p) => V([0.06, 0.9, -0.5, 0.01, 0.61, 1.05, 40], [0.02, 0.82, -0.12, 0, 0.61, 1.05, 40], p)),
    // what this hadith carries: the lane between two houses, a lamp on each sill
    shot(38.9, { lens: 0.03, env: 0.34 }, { hisRoof: true, hisBack: true, he: false }, (t) => V([5.3, 2.5, 0.0, 0, 0.55, 0, 46], [8.2, 7.0, 0.25, 0, 0.25, 0, 46], 0.94 * S(38.9, 3.4, t) + 0.06 * clamp((t - 38.9) / 6.3))),
  ],
};
