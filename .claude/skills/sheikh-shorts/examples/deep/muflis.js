import * as R from '../engine/real.js';
import * as D from '../engine/x/deep.js';
import { pouch } from '../engine/x/a5.js';
import { FILM, NIGHT, MACRO, SUN, dusk, air, specks, glide, ease, css } from '../engine/x/look.js';
import { hs, block } from '../engine/x/stone.js';
import { blackStone, boulder, balance, treasure, grains, grainMat, heapAt } from '../engine/x/p-deep-a.js';
import { THREE, mix, ramp, clamp } from '../engine/base.js';

// a dark market hall of scales: a chest of gold deeds is paid out to the wronged. Gold is only the deeds, and they are grains of light
const S = R.smooth, V = (x, y, z) => new THREE.Vector3(x, y, z);
const HALL = { ...NIGHT, env: 0.1, exp: 1.45, fog: ['#04161d', 0.04], sun: { ...SUN, az: -62, el: 48, power: 3.4, area: 5, at: [0, 0.3, -0.6] }, lens: 0.007, bloom: 0.17 };
// the five he wronged: where each one's bowl stands round the chest
const P = [[-1.02, 0.42], [-1.18, -0.72], [0, -1.35], [1.18, -0.72], [1.02, 0.42]];
const path = P.map(([x, z]) => new THREE.CatmullRomCurve3([V(x * 0.12, 0.36, z > 0 ? 0.24 : -0.05), V(x * 0.34, 0.2, z * 0.34 + (z > 0 ? 0.12 : -0.08)), V(x * 0.46, 0.022, z * 0.46 + 0.08), V(x * 0.74, 0.02, z * 0.74 + 0.03), V(x * 0.86, 0.055, z * 0.86), V(x, 0.075, z)], false, 'centripetal'));

const bronze = async () => new THREE.MeshPhysicalMaterial({ color: '#8f6a43', metalness: 1, roughness: 0.4, normalMap: await R.tex('/assets/t/rusty_metal_02_nor.jpg', false, 3), normalScale: new THREE.Vector2(0.5, 0.5), clearcoat: 0.3 });
const darkBronze = async () => R.scan('rusty_metal_02', 1.4, { color: '#77808a', metalness: 0.85, roughness: 0.5 });
// the hall: worn stone floor, pillars running back, balances hanging from the dark
async function hall(g, { far = true, hang = 12 } = {}) {
  await R.ground(g, 'monastery_stone_floor', () => 0, { size: 90, seg: 60, rep: 0.62, color: '#5b6468', normal: 2 });
  const wm = await blackStone({ color: '#556066', rep: 0.7, rough: 0.8 }), bm = await darkBronze(), L = [];
  if (far) { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -2.6 - i * 3.6; R.add(g, block(0.6, 5.6, 0.6, i % 4 + 1, 0.04, [8, 40, 8]), wm, s * 3.1, 2.8, z); R.add(g, block(0.9, 0.22, 0.9, 2, 0.03), wm, s * 3.1, 0.11, z); R.add(g, block(0.86, 0.2, 0.86, 3, 0.03), wm, s * 3.1, 4.4, z); }
    R.wall(g, 16, 7, 0.5, wm, [-4.4, 0, 4.4].map((x) => ({ x, w: 2.8, h: 4.6, round: true })), { z: -22 }); dusk(g, 0.4, { at: [0, 2.5, -34], size: 26 }); }
  for (let i = 0; i < hang; i++) { const x = (i % 2 ? 1 : -1) * (0.9 + 1.5 * hs(i, 3)), z = -2.4 - i * 1.05, b = balance(g, bm, { x, z, y: 0, h: 2.35 + 0.9 * hs(i, 4), post: false, arm: 0.3, drop: 0.4, ry: (hs(i, 5) - 0.5) * 1.2 }); L.push([b, i]); }
  const a = air(g, { at: [0, 1.8, -2], area: [6, 4, 10] });
  return (t) => { a(t); L.forEach(([b, i]) => b(0.07 * Math.sin(t * 0.8 + i * 2.1), t)); };
}
// the chest and its grains; frame(t, open, level)
async function hoard(g, { glow = 0.75 } = {}) {
  const c = await treasure(g), mat = grainMat(glow), n = 2800, G = grains(g, n, { r: 0.0125, mat }), l = R.lamp(g, 0, 0.42, 0.06, { color: '#ffae3a', power: 0, far: 2.4 });
  let last = -1;
  return { c, mat, frame(t, open, level) { c(open); if (level !== last) { G((i) => heapAt(i, n, 0.62, 0.36, level)); last = level; } l.intensity = 0.9 * clamp(level / 0.26) * clamp(open * 1.6); } };
}
// the five bowls, their channels, their balances and little lamps
// a folded white cloth lying across a pan; stain 0..1 spreads a dark red through its weave
async function whiteCloth(o) {
  const u = { sk: { value: 0 } }, layer = async (w, d, dx, dz, lift, ry) => {
    const m = await R.fabric('#d9d6cc', 'cotton_jersey', 3); m.side = THREE.DoubleSide; m.normalScale?.multiplyScalar(0.22); const prev = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m);
    m.onBeforeCompile = (q, r) => { prev?.call(m, q, r); Object.assign(q.uniforms, u); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSt=position;');
      q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSt;uniform float sk;float sh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh(i),sh(i+vec2(1,0)),f.x),mix(sh(i+vec2(0,1)),sh(i+1.),f.x),f.y);}').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n{vec2 p=vSt.xz-vec2(.025,.01);vec2 w=p+.03*vec2(sn(p*31.),sn(p*31.+7.))+.012*vec2(sn(p*90.+3.),sn(p*90.+11.));float d=length(w-.021)-sk*.115+.012*sn(p*260.);float in_=(1.-smoothstep(-.006,.004,d))*step(.001,sk);float edge=exp(-pow((d+.006)/.007,2.))*step(.001,sk);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.27,.003,.002),in_);diffuseColor.rgb*=1.-.45*edge;roughnessFactor=mix(roughnessFactor,.38,in_);}'); };
    m.customProgramCacheKey = () => key() + 'stain';
    const e = new THREE.PlaneGeometry(w, d, 60, 48).rotateX(-Math.PI / 2), a = e.attributes.position, c = Math.cos(ry), n = Math.sin(ry);
    for (let i = 0; i < a.count; i++) { const u0 = (2 * a.getX(i)) / w, v0 = (2 * a.getZ(i)) / d, x0 = (w / 2) * u0 * Math.sqrt(1 - 0.22 * v0 * v0) + 0.007 * (R.fbm(v0 * 4 + 2, u0, 3) - 0.5), z0 = (d / 2) * v0 * Math.sqrt(1 - 0.22 * u0 * u0) + 0.01 * (R.fbm(u0 * 4, v0 + 5, 3) - 0.5), x = x0 * c - z0 * n + dx, z = x0 * n + z0 * c + dz, r = Math.hypot(x, z), bowl = 0.044 + 0.17 * Math.min(r, 0.18) + 0.75 * Math.max(0, r - 0.18), ridge = Math.sin(x * 34 + z * 15 + 1.3 * Math.sin(z * 22)) ** 2, roll = -0.016 * S(0.88, 1, Math.max(Math.abs(u0), Math.abs(v0))); a.setXYZ(i, x, bowl + lift + 0.005 * ridge + roll * 0.4, z); }
    e.computeVertexNormals(); const q = R.add(o, e, m); q.castShadow = q.receiveShadow = true;
  };
  await layer(0.31, 0.24, -0.012, 0.014, 0.002, 0.55); await layer(0.27, 0.19, 0.004, 0.006, 0.012, 0.36); await layer(0.22, 0.1, 0.0, -0.028, 0.022, 0.4);
  return (k) => (u.sk.value = k);
}
async function stations(g, { channels = true, lamps = true, stain = 0 } = {}) {
  const bm = await bronze(), dm = await darkBronze(), B = P.map(([x, z], i) => {
    const o = new THREE.Group(); o.position.set(x, 0, z); g.add(o);
    R.lathe(o, [[0.001, 0.012], [0.13, 0.016], [0.2, 0.05], [0.225, 0.085], [0.21, 0.09], [0.18, 0.062], [0.001, 0.034]], bm, 0, 0, 0, 56).material.side = THREE.DoubleSide;
    const s = balance(g, dm, { x: x * 1.34, z: z - 0.34, h: 0.98, arm: 0.24, drop: 0.36, ry: -x * 0.35 });
    let lamp = null; if (lamps) { const q = i === 3 ? [x - 0.24, z + 0.25] : [x * 1.14 + (x > 0 ? 0.08 : -0.08), z + 0.12]; R.lathe(g, [[0.001, 0], [0.045, 0.004], [0.062, 0.028], [0.04, 0.05], [0.012, 0.052]], dm, q[0], 0, q[1], 30); const f = R.bills(g, 2, { glow: true, color: '#bfe9ff' }), pl = R.lamp(g, q[0], 0.16, q[1], { color: '#9fd8e8', power: 0.5, far: 1.4 }); lamp = (k, t) => { const w = k * (0.9 + 0.1 * Math.sin(t * 17 + i * 3)); pl.intensity = 0.55 * w; [[0.022, 0.9], [0.11, 0.18]].forEach(([r, a], j) => { f.P.set([q[0], 0.085, q[1]], j * 3); f.D.set([r * (0.8 + 0.2 * w), a * w, 0, 0], j * 4); }); f.up(); }; }
    return { o, s, lamp, x, z };
  });
  B.cloth = await whiteCloth(B[3].o); B.cloth(stain);
  if (channels) for (const c of path) for (const s of [-1, 1]) { const pts = c.getPoints(60).slice(14, 52).map((p, k, a) => { const d = (a[Math.min(k + 1, a.length - 1)].clone().sub(a[Math.max(0, k - 1)])).normalize(); return p.clone().add(V(-d.z * s * 0.038, -0.006, d.x * s * 0.038)); }); R.add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.007, 8), dm); }
  return B;
}
// gold running from the chest to one bowl: starts at t0, each grain follows the last; returns how many have arrived, 0..1
function runner(g, i, { n = 240, seed = 3, mat } = {}) {
  const G = grains(g, n, { r: 0.012, mat: mat ?? grainMat(0.9), seed: seed + i }), c = path[i], v = V();
  return (t, t0, dur = 1.5) => { G((k) => { const u = (t - t0 - (k / n) * dur) / 0.85; if (u <= 0) return null; if (u < 1) { c.getPointAt(Math.min(1, u * u * 0.35 + u * 0.65), v); return [v.x + (hs(k, 1) - 0.5) * 0.075, v.y + 0.008 + 0.018 * hs(k, 2), v.z + (hs(k, 3) - 0.5) * 0.075]; } const r = Math.sqrt(hs(k, 4)) * 0.15, a = hs(k, 5) * 6.283, h = 0.04 + (1 - r / 0.15) * 0.06 * (k / n) + 0.012 * hs(k, 6); return [P[i][0] + Math.cos(a) * r, h, P[i][1] + Math.sin(a) * r]; }, t * 3); return clamp((t - t0 - 0.85) / dur); };
}

export default {
  real: true, ...FILM, css: css(100, 78),
  source: 'DvBIjMwlHzQ', voice: [0, 48.1], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, to: 51.6, hookTo: 7.4, endAt: 48.4, hook: 'من هو<br><em>المفلس؟</em>', end: '<b>«أتدرون<br>ما المفلس؟»</b><p>رواه مسلم<br><small>من دروس الشيخ عبد الرزاق البدر</small></p>', ref: 'رواه مسلم',
  caps: ['حديث@.34 أبي@.56 هريرة@.82', 'رضي@2.23 الله@2.44 عنه@2.6', 'أن@3.82 رسول@4.02 الله@4.8', 'صلى@5.16 الله@5.64 عليه@5.9 وسلم@6.2 قال:@6.74', 'أتدرون@8.15 ما@8.7 المفلس؟@9.12', 'قالوا:@10.74 المفلس@11.22 فينا@12.06', 'من@12.6 لا@13.08 درهم@13.34 له@14.06 ولا@14.34 متاع@14.7', 'فقال:@16.18 إن@16.5 المفلس@16.76 من@17.44 أمتي@17.6', 'من@18.51 يأتي@18.6 يوم@18.98 القيامة@19.24', 'بصلاة@20.56 وصيام@21.14 وزكاة@22.26', 'ويأتي@24.24 وقد@24.6 شتم@24.94 هذا@25.32', 'وقذف@25.74 هذا@26.58', 'وأكل@26.98 مال@27.54 هذا@27.86', 'وسفك@29.05 دم@29.48 هذا@29.78', 'وضرب@30.16 هذا@30.76', 'فيُعطى@32.08 هذا@32.74 من@33.14 حسناته@33.36', 'وهذا@34.12 من@34.96 حسناته@35.38', 'فإن@36.79 فنيت@37.2 حسناته@37.8', 'قبل@38.52 أن@39.02 يُقضى@39.3 ما@39.92 عليه@40.14', 'أُخذ@41.37 من@41.68 خطاياهم@41.96', 'فطُرحت@43.12 عليه@43.8', 'ثم@44.92 طُرح@45.18 في@45.92 النار@46.1', 'رواه@47.17 مسلم@47.62'],
  sfx: [[-0.6, 'wind', -35, 8.6], [4.0, 'chainmetal', -34, 2], [9.1, 'chainmetal', -28, 1.2], [13.34, 'cloth', -30], [14.7, 'wind', -33, 1.5], [18.7, 'doorcreak', -27], [20.56, 'coins', -24], [21.14, 'coins', -24], [22.26, 'coins', -22], [25.2, 'chainmetal', -24, 1], [26.5, 'thud', -24], [27.8, 'coins', -28], [29.5, 'plop', -30], [30.72, 'thud', -18], [32.1, 'coins', -24], [34.2, 'coins', -25], [36.9, 'coins', -31], [39.3, 'wind', -34, 2.4], [41.65, 'thud', -18], [42.25, 'thud', -17], [42.9, 'thud', -16], [43.5, 'thud', -15], [44.9, 'wind', -28, 6]],
  shots: [
    // the chain of narration: a long hall of balances in the dark, their pans hardly moving. Nobody
    { at: -9, ...HALL, sun: { ...HALL.sun, area: 9, at: [0, 0, -5] },
      async build(g) { const h = await hall(g, { hang: 16 }); R.lamp(g, 0, 3.6, -3, { color: '#8fd6e4', power: 9, far: 7 }); R.lamp(g, -1.5, 3.4, -8, { color: '#8fd6e4', power: 9, far: 7 }); return { frame(t) { h(t); } }; },
      cam: (t) => glide(t, -0.6, 4.4, [-0.5, 2.1, 3.4, 0, 2.3, -8, 50], [0.25, 1.7, 0.8, 0, 2.1, -10, 50]) },
    // he said: we come down through the balances to one closed chest in the middle of the floor
    { at: 3.7, ...HALL,
      async build(g) { const h = await hall(g, { hang: 10 }), H = await hoard(g); await stations(g); R.lamp(g, -1.2, 2.0, 0.9, { color: '#8fd6e4', power: 5, far: 4 }); R.lamp(g, 1.4, 1.6, -1.2, { color: '#8fd6e4', power: 4, far: 4 }); return { frame(t) { h(t); H.frame(t, 0, 0.24); } }; },
      cam: (t) => glide(t, 3.7, 4.3, [1.9, 2.9, 3.9, 0, 0.9, -1.5, 46], [0.45, 1.3, 2.1, 0, 0.3, 0, 40]) },
    // do you know who is bankrupt: one balance with both pans empty, and it tips with nothing in it
    { at: 7.95, ...MACRO, env: 0.25, exp: 1.5, sun: { ...SUN, az: -120, el: 40, power: 4.5, area: 1.4, at: [0, 0.8, 0] }, lens: 0.006,
      async build(g) { const bm = await bronze(), b = balance(g, bm, { h: 1.1, arm: 0.34, drop: 0.4 }), a = specks(g, { at: [0, 0.9, 0], color: '#cfe9ec' }); R.lamp(g, -0.7, 1.3, 0.7, { color: '#9fdcea', power: 1.4, far: 2.5 }); dusk(g, 0.3, { at: [0.4, 0.9, -9], size: 9 });
        return { frame(t) { a(t); const k = ease(ramp(t, 9.0, 0.6)), q = Math.max(0, t - 9.6); b(-0.24 * k + 0.05 * Math.sin(q * 7) * Math.exp(-q * 2.2), t); } }; },
      cam: (t) => glide(t, 7.95, 2.8, [-0.35, 1.08, 2.15, 0, 0.88, 0, 34], [0.1, 0.98, 1.8, 0, 0.86, 0, 34]) },
    // the bankrupt among us has no silver and no goods: a bare stall, a flat purse, an empty bowl, a limp sack
    { at: 10.65, ...MACRO, env: 0.24, exp: 1.5, sun: { ...SUN, az: -115, el: 38, power: 4.5, area: 1, at: [0, 0, 0] }, lens: 0.005,
      async build(g) { const wd = await R.scan('wood_table_worn', 1.5, { color: '#77675a', metalness: 0 }); for (let i = 0; i < 4; i++) R.add(g, block(1.7, 0.05, 0.2, i + 1, 0.008, [60, 4, 12]), wd, 0.02 * (i % 2), -0.025, -0.34 + i * 0.207);
        const pu = await pouch(g, { color: '#c09468', s: 1.5 }); pu.position.set(-0.08, 0.004, 0.08); pu.rotation.y = 0.5;
        await R.put(g, 'wooden_bowl_01', { x: 0.2, y: 0, z: -0.16, size: 0.22 });
        await R.put(g, 'wicker_basket_01', { x: -0.3, y: 0, z: -0.2, size: 0.26 });
        const a = specks(g, { color: '#cfe9ec' }), dust = R.bills(g, 50, { map: R.puffMap(4), color: '#6f858c' }); R.lamp(g, -0.6, 0.35, 0.4, { color: '#9fdcea', power: 0.6, far: 2 }); dusk(g, 0.3, { at: [0.5, -0.4, -8], size: 9 });
        return { frame(t) { a(t); const k = ease(ramp(t, 13.2, 0.5)), q = Math.max(0, t - 13.6); pu.shape?.(0.25 * (1 - k), 0); pu.scale.set(1.5 * (1 + 0.15 * k), 1.5 * (1 - 0.7 * k), 1.5 * (1 + 0.15 * k)); pu.rotation.z = 0.2 * k + 0.05 * Math.sin(q * 13) * Math.exp(-q * 4);
          const w = Math.max(0, t - 14.5); for (let i = 0; i < 50; i++) { dust.P.set([-0.9 + w * (0.9 + 0.6 * hs(i, 1)) - 0.5 * hs(i, 2), 0.02 + 0.09 * hs(i, 3), -0.25 + 0.45 * hs(i, 4)], i * 3); dust.D.set([0.03 + 0.08 * hs(i, 5), t > 14.5 ? 0.14 * Math.exp(-w * 1.4) : 0, i + w, 0], i * 4); } dust.up(); } }; },
      cam: (t) => glide(t, 10.65, 5.4, [-0.62, 0.52, 0.95, -0.2, 0.02, -0.06, 38], [0.28, 0.66, 1.05, 0.02, 0.0, -0.06, 38]) },
    // the bankrupt of my nation comes on the Day of Rising: the lid lifts, and he is not poor at all
    { at: 16.1, ...HALL, exp: 1.5,
      async build(g) { const h = await hall(g, { hang: 8 }), H = await hoard(g, { glow: 0.85 }), a = specks(g, { at: [0, 0.6, 0], area: [1.4, 1, 1], n: 200, size: 0.002 }); R.lamp(g, -1.3, 1.5, 0.8, { color: '#8fd6e4', power: 3.5, far: 4 }); R.lamp(g, 1.2, 0.9, -1.0, { color: '#8fd6e4', power: 4, far: 3 });
        return { frame(t) { h(t); a(t); H.frame(t, ease(ramp(t, 18.45, 1.1)), 0.18); } }; },
      cam: (t) => glide(t, 16.1, 4.3, [-1.1, 0.75, 2.3, 0, 0.33, 0, 38], [-0.25, 1.15, 1.4, 0, 0.27, 0, 38]) },
    // with prayer, with fasting, with alms: three falls of gold come down into the chest, one on each word
    { at: 20.4, ...MACRO, spp: 20, env: 0.16, exp: 1.4, sun: { ...SUN, az: -110, el: 45, power: 3.5, area: 1, at: [0, 0.3, 0] }, lens: 0.004, bloom: 0.2,
      async build(g) { await R.ground(g, 'monastery_stone_floor', () => 0, { size: 30, seg: 40, rep: 0.62, color: '#545c60' }); const H = await hoard(g, { glow: 0.85 }), X = [-0.2, 0.2, 0.0], F = X.map((x, j) => grains(g, 420, { r: 0.0115, mat: H.mat, seed: 20 + j })), T = [20.5, 21.1, 22.2]; dusk(g, 0.3, { at: [0, 0.4, -8], size: 8 });
        return { frame(t) { let lv = 0.09; T.forEach((t0, j) => { lv += 0.06 * clamp((t - t0 - 0.4) / 1.1); F[j]((i) => { const born = t0 - 0.25 + ((i + 14 * hs(i, 6 + j)) / 420) * 1.3, q = t - born, y = 0.86 - 0.2 * q - 0.55 * q * q, floor = 0.05 + lv * 0.9; return q > 0 && y > floor ? [X[j] + (hs(i, 1) - 0.5) * (0.05 + q * 0.13), y + (hs(i, 7) - 0.5) * 0.05, -0.02 + (j === 2 ? -0.07 : 0.02) + (hs(i, 2) - 0.5) * (0.05 + q * 0.13)] : null; }, t * 0.8); }); H.frame(t, 1, lv); } }; },
      cam: (t) => glide(t, 20.4, 3.7, [0.35, 1.02, 1.25, 0, 0.37, 0, 38], [-0.25, 0.95, 1.12, 0, 0.33, 0, 38]) },
    // but he insulted this one, slandered that one, ate that one's money: bowl after bowl is struck, fouled, drained
    { at: 24.15, ...HALL, exp: 1.5, sun: { ...HALL.sun, az: -70, power: 4 },
      async build(g) { const h = await hall(g, { hang: 8 }), H = await hoard(g), B = await stations(g);
        const mud = new THREE.MeshPhysicalMaterial({ color: '#030303', roughness: 0.9, specularIntensity: 0.25 }), gm = await bronze(), blob = R.add(g, boulder(5, 20, { flat: 0.8 }), mud), lump = boulder(12, 14, { jag: 2.4, cuts: 8 }), splat = [...Array(90)].map(() => R.add(g, lump, mud));
        const own = grains(g, 260, { r: 0.012, mat: new THREE.MeshPhysicalMaterial({ color: '#aeb8bd', metalness: 0.95, roughness: 0.25 }), seed: 41 });
        return { frame(t) { h(t); H.frame(t, 1, 0.26); B.forEach((b, i) => { b.lamp(1, t); const T = [25.3, 26.58, 27.86][i]; const q = T ? Math.max(0, t - T) : 0, on = T && t > T ? 1 : 0; b.s(on * 0.32 * Math.sin(q * 11) * Math.exp(-q * 2.2), t); if (i === 0) { b.o.rotation.z = on * 0.24 * Math.sin(q * 19) * Math.exp(-q * 2.6); b.o.position.x = b.x + on * 0.05 * Math.sin(q * 27) * Math.exp(-q * 3); } });
          const u = clamp((t - 26.25) / 0.33), q = Math.max(0, t - 26.58), [x1, z1] = P[1]; blob.visible = t > 26.25 && t < 26.58; blob.position.set(x1 + 0.25 * (1 - u), mix(0.75, 0.07, u * u), z1 + 0.2 * (1 - u)); blob.scale.setScalar(0.13);
          splat.forEach((m, i) => { m.visible = t >= 26.58; const a = hs(i, 1) * 6.283, r = (i < 14 ? 0.15 * hs(i, 2) : 0.12 + 0.26 * hs(i, 2)), s = (i < 14 ? 0.085 : 0.008 + 0.024 * hs(i, 8)) * (0.4 + hs(i, 3)), k = 1 - Math.exp(-q * 12); m.rotation.y = a; m.position.set(x1 + Math.cos(a) * r * k, i < 14 ? 0.052 : 0.012 + 0.18 * Math.sin(Math.PI * Math.min(1, q * 3)) * (i < 30 ? 1 : 0), z1 + Math.sin(a) * r * k); m.scale.set(s, s * (i < 14 ? 0.2 : 0.35), s * (i < 14 ? 0.8 : 0.6)); });
          const w = t - 27.75, [x2, z2] = P[2]; own((i) => { const a = hs(i, 4) * 6.283, r = Math.sqrt(hs(i, 5)) * 0.15, k = clamp((w - (i / 260) * 0.75) / 0.35); if (k >= 1) return null; return [mix(x2 + Math.cos(a) * r, 0, k * k), 0.048 + 0.03 * hs(i, 6) * (1 - r / 0.15) + 0.35 * k * (1 - k), mix(z2 + Math.sin(a) * r, 0, k * k)]; }, w * 4); } }; },
      cam: (t) => { const a = ease(ramp(t, 25.75, 0.75)), look = [mix(P[0][0], P[1][0], a), 0.16, mix(P[0][1], P[1][1], a)], push = ramp(t, 24.15, 3.4); return [look[0] + mix(0.62, 0.5, a), mix(0.9, 0.8, push), look[2] + mix(1.55, 1.38, push), look[0], look[1] + 0.06, look[2], 38]; } },
    // and ate that one's money: the silver in the next bowl is drawn away until it is bare
    { at: 27.5, ...HALL, exp: 1.5, sun: { ...HALL.sun, az: -70, power: 4 },
      async build(g) { const h = await hall(g, { hang: 8 }), H = await hoard(g), B = await stations(g);
        const mud = new THREE.MeshPhysicalMaterial({ color: '#030303', roughness: 0.9, specularIntensity: 0.25 }), gm = await bronze(), blob = R.add(g, boulder(5, 20, { flat: 0.8 }), mud), lump = boulder(12, 14, { jag: 2.4, cuts: 8 }), splat = [...Array(90)].map(() => R.add(g, lump, mud));
        const own = grains(g, 260, { r: 0.012, mat: new THREE.MeshPhysicalMaterial({ color: '#aeb8bd', metalness: 0.95, roughness: 0.25 }), seed: 41 });
        return { frame(t) { h(t); H.frame(t, 1, 0.26); B.forEach((b, i) => { b.lamp(1, t); const T = [25.3, 26.58, 27.86][i]; const q = T ? Math.max(0, t - T) : 0, on = T && t > T ? 1 : 0; b.s(on * 0.32 * Math.sin(q * 11) * Math.exp(-q * 2.2), t); if (i === 0) { b.o.rotation.z = on * 0.24 * Math.sin(q * 19) * Math.exp(-q * 2.6); b.o.position.x = b.x + on * 0.05 * Math.sin(q * 27) * Math.exp(-q * 3); } });
          const u = clamp((t - 26.25) / 0.33), q = Math.max(0, t - 26.58), [x1, z1] = P[1]; blob.visible = t > 26.25 && t < 26.58; blob.position.set(x1 + 0.25 * (1 - u), mix(0.75, 0.07, u * u), z1 + 0.2 * (1 - u)); blob.scale.setScalar(0.13);
          splat.forEach((m, i) => { m.visible = t >= 26.58; const a = hs(i, 1) * 6.283, r = (i < 14 ? 0.15 * hs(i, 2) : 0.12 + 0.26 * hs(i, 2)), s = (i < 14 ? 0.085 : 0.008 + 0.024 * hs(i, 8)) * (0.4 + hs(i, 3)), k = 1 - Math.exp(-q * 12); m.rotation.y = a; m.position.set(x1 + Math.cos(a) * r * k, i < 14 ? 0.052 : 0.012 + 0.18 * Math.sin(Math.PI * Math.min(1, q * 3)) * (i < 30 ? 1 : 0), z1 + Math.sin(a) * r * k); m.scale.set(s, s * (i < 14 ? 0.2 : 0.35), s * (i < 14 ? 0.8 : 0.6)); });
          const w = t - 27.75, [x2, z2] = P[2]; own((i) => { const a = hs(i, 4) * 6.283, r = Math.sqrt(hs(i, 5)) * 0.15, k = clamp((w - (i / 260) * 0.75) / 0.35); if (k >= 1) return null; return [mix(x2 + Math.cos(a) * r, 0, k * k), 0.048 + 0.03 * hs(i, 6) * (1 - r / 0.15) + 0.35 * k * (1 - k), mix(z2 + Math.sin(a) * r, 0, k * k)]; }, w * 4); } }; },
      cam: (t) => { const p = ramp(t, 27.5, 1.4); return [mix(1.15, 1.0, p), mix(1.25, 1.1, p), P[2][1] + mix(1.05, 0.9, p), P[2][0], 0.18, P[2][1], 38]; } },
    // and shed that one's blood, and struck that one: a dark red stain spreads through the white cloth on his pan, a stone falls into the next
    { at: 28.9, ...HALL, exp: 1.5, sun: { ...HALL.sun, az: -110, power: 4 },
      async build(g) { const h = await hall(g, { hang: 8 }), H = await hoard(g), B = await stations(g), st = await blackStone({ color: '#42494d', rep: 1.6, rough: 0.5 }), rock = R.add(g, boulder(9, 40, { flat: 0.75 }), st), sm = R.bills(g, 30, { map: R.puffMap(4), color: '#8aa0a6' }), wick = R.bills(g, 24, { map: R.puffMap(4), color: '#9fb0b6' });
        return { frame(t) { h(t); H.frame(t, 1, 0.26); B.forEach((b, i) => { b.lamp(i === 3 ? 1 - S(29.3, 29.4, t) : 1, t); b.s(0, t); });
          B.cloth(ease(ramp(t, 29.05, 1.05)) ** 0.8);
          const u = clamp((t - 30.42) / 0.32), w = Math.max(0, t - 30.74), [x4, z4] = P[4]; rock.visible = t > 30.42; rock.position.set(x4, mix(1.5, 0.115, u * u), z4); rock.scale.setScalar(0.2); rock.rotation.set(2 * (1 - u), u, 0.3);
          const j = t > 30.74 ? Math.exp(-w * 7) : 0; B[4].o.rotation.x = 0.13 * j * Math.sin(w * 40); B[4].o.position.y = -0.02 * (t > 30.74 ? 1 : 0); B[4].s(0.3 * (t > 30.74 ? Math.sin(w * 13) * Math.exp(-w * 2.5) : 0), t);
          for (let i = 0; i < 30; i++) { const e = 1 - Math.exp(-3 * w), a = hs(i, 1) * 6.283; sm.P.set([x4 + Math.cos(a) * e * 0.4 * hs(i, 2), 0.04 + e * 0.12 * hs(i, 3), z4 + Math.sin(a) * e * 0.4 * hs(i, 4)], i * 3); sm.D.set([0.05 + 0.2 * e, t > 30.74 ? 0.25 * Math.exp(-2.2 * w) : 0, a, 0], i * 4); } sm.up();
          const v = t - 29.35; for (let i = 0; i < 24; i++) { const l = clamp(v * 0.7 - i * 0.022); wick.P.set([P[3][0] - 0.24 + 0.035 * Math.sin(l * 9 + i * 0.4), 0.09 + l * 0.6, P[3][1] + 0.25], i * 3); wick.D.set([0.012 + 0.06 * l, v > 0 ? 0.3 * (1 - l) : 0, i, 0], i * 4); } wick.up(); } }; },
      cam: (t) => { const a = ease(ramp(t, 30.15, 0.5)), c = (v, w) => mix(v, w, a), look = [mix(P[3][0], P[4][0], a), 0.18, mix(P[3][1], P[4][1], a)]; const p = ramp(t, 28.9, 3); return [look[0] - c(0.2, 0.55), c(mix(0.66, 0.6, p), 0.75), look[2] + c(mix(0.82, 0.7, p), 1.34), look[0], c(0.09, 0.22), look[2], 38]; } },
    // so this one is given of his good deeds, and this one: seen from above, the gold runs out along the channels
    { at: 31.9, ...HALL, env: 0.14, exp: 1.5, lens: 0.005, fog: ['#04161d', 0.012], sun: { ...SUN, az: -75, el: 55, power: 3.5, area: 2.6, at: [0, 0, -0.4] }, bloom: 0.2,
      async build(g) { await hall(g, { far: false, hang: 0 }); const H = await hoard(g, { glow: 0.85 }), B = await stations(g, { stain: 1 }), F = [0, 1, 2].map((i) => runner(g, i, { mat: H.mat })); R.lamp(g, 0, 2.2, 0.6, { color: '#8fd6e4', power: 2.5, far: 4 });
        return { frame(t) { const a = F[0](t, 32.05, 1.6), b = F[1](t, 33.9, 1.6), c = F[2](t, 35.0, 1.6); H.frame(t, 1, Math.round((0.26 - 0.07 * a - 0.07 * b - 0.065 * c) * 500) / 500); B.forEach((q, i) => { q.lamp(i === 3 ? 0 : 1, t); q.s(0.16 * [a, b, c, 0, 0][i], t); }); } }; },
      cam: (t) => glide(t, 31.9, 4.8, [-1.0, 3.5, 2.5, -0.25, 0, -0.35, 42], [0.35, 4.5, 2.9, 0, 0, -0.5, 42]) },
    // but if his good deeds run out: the last grains leave the chest and the boards show bare
    { at: 36.65, ...MACRO, env: 0.2, exp: 1.45, sun: { ...SUN, az: -130, el: 58, power: 3, area: 0.8, at: [0, 0.1, 0] }, lens: 0.004,
      async build(g) { await R.ground(g, 'monastery_stone_floor', () => 0, { size: 30, seg: 40, rep: 0.62, color: '#545c60' }); const H = await hoard(g, { glow: 0.85 }); dusk(g, 0.25, { at: [0, 0.4, -8], size: 8 }); const L = grains(g, 60, { r: 0.012, mat: H.mat, seed: 61 });
        return { frame(t) { const k = ramp(t, 36.5, 1.5); H.c(1); H.frame(t, 1, Math.round(0.05 * (1 - k) ** 1.4 * 500) / 500); L((i) => { const T = 36.9 + 1.25 * hs(i, 2), q = (t - T) / 0.3; const x = (hs(i, 3) - 0.5) * 0.56, z = (hs(i, 4) - 0.5) * 0.3; return q < 0 ? [x, 0.038, z] : q < 1 ? [mix(x, 0, q), 0.038 + q * q * 0.42, mix(z, 0.22, q)] : null; }); } }; },
      cam: (t) => glide(t, 36.65, 1.8, [0.18, 1.0, 0.8, 0, 0.1, 0.0, 38], [0.08, 0.92, 0.66, 0, 0.08, 0.0, 38]) },
    // before what he owes is paid: two bowls are still waiting at the end of dry channels
    { at: 38.45, ...HALL, exp: 1.5, sun: { ...HALL.sun, az: -115, power: 4 },
      async build(g) { const h = await hall(g, { hang: 8 }), H = await hoard(g), B = await stations(g, { stain: 1 }); R.lamp(g, 1.7, 1.1, 0.9, { color: '#9fdcea', power: 2, far: 2.6 });
        return { frame(t) { h(t); H.frame(t, 1, 0); B.forEach((q, i) => { q.lamp(i === 3 ? 0 : i === 4 ? 0.8 : 0.4, t); q.s(i > 2 ? -0.2 : 0.15, t); }); } }; },
      cam: (t) => glide(t, 38.45, 2.8, [0.35, 0.42, 1.2, 0.85, 0.12, 0.1, 40], [1.35, 0.85, 1.65, 0.95, 0.16, 0.0, 40]) },
    // it is taken from their sins and thrown on him: black stones leave the bowls, roll up the channels and drop into his chest
    { at: 41.25, ...HALL, env: 0.16, exp: 1.6, fog: ['#04161d', 0.02], sun: { ...SUN, az: -66, el: 50, power: 5, area: 2.6, at: [0, 0, -0.4] }, lens: 0.006, hand: 0.6,
      async build(g) { await hall(g, { far: true, hang: 6 }); const H = await hoard(g), B = await stations(g, { stain: 1 }), st = await blackStone({ color: '#495156', rep: 1.6, rough: 0.45, bump: 1.6 }), geo = [0, 1, 2, 3].map((k) => boulder(70 + k, 26, { flat: 0.85 })), v = V();
        const W = [[0, 41.4], [1, 42.0], [2, 42.65], [3, 43.25], [4, 43.0], [0, 42.3], [2, 43.4], [4, 41.75]].map(([i, t0], k) => { const o = R.add(g, geo[k % 4], st); o.scale.setScalar(0.15 + 0.035 * hs(k, 2)); return { o, i, t0: t0 - 0.35, k }; });
        R.lamp(g, -1.4, 1.5, 0.9, { color: '#8fd6e4', power: 3.5, far: 4 }); R.lamp(g, 1.3, 1.2, -0.4, { color: '#8fd6e4', power: 3, far: 3.5 });
        return { frame(t) { H.frame(t, 1, 0); B.forEach((q, i) => { q.lamp(0.6, t); q.s(0.12 * Math.sin(t * 2 + i), t); });
          W.forEach(({ o, i, t0, k }) => { const u = (t - t0) / 0.7, e = clamp(u); o.visible = u > -0.2; if (u < 0) { o.position.set(P[i][0], 0.03 + 0.09 * clamp((u + 0.2) * 5), P[i][1]); o.rotation.set(k, k * 2, 0); return; } if (u < 1) { path[i].getPointAt(1 - e * e * 0.98, v); o.position.set(v.x, v.y + 0.075 + 0.16 * Math.sin(Math.PI * clamp((e - 0.62) / 0.38)), v.z); o.rotation.set(-e * 11 * Math.sign(P[i][1] || -1), k, e * 11 * Math.sign(P[i][0] || 1)); return; } const q = t - t0 - 0.7, x = -0.24 + 0.16 * (k % 4) + 0.03 * hs(k, 5), z = -0.08 + 0.14 * (k % 2); o.position.set(mix(v.x, x, clamp(q * 6)), mix(0.44, 0.1 + 0.05 * (k > 3 ? 1 : 0), clamp(q * q * 30)) + 0.018 * Math.abs(Math.sin(q * 22)) * Math.exp(-q * 9), mix(v.z, z, clamp(q * 6))); o.rotation.set(k, k * 1.7, 0.4 * k); }); } }; },
      cam: (t) => { const p = ease(ramp(t, 41.25, 3.4)), sh = [41.65, 42.25, 42.9, 43.5].reduce((s, T) => s + (t > T ? Math.sin((t - T) * 42) * Math.exp(-(t - T) * 10) : 0), 0) * 0.012; return [mix(0.9, -0.25, p), mix(2.5, 1.7, p) + sh, mix(2.9, 1.75, p), 0, mix(0.1, 0.22, p), mix(-0.4, -0.1, p), 40, sh * 0.4]; } },
    // then he is thrown into the fire: only the chest of black stones on an empty plain, and it goes down into the dark. No fire
    { at: 44.75, ...HALL, env: 0.14, exp: 1.5, fog: ['#03131a', 0.045], sun: { ...SUN, az: -100, el: 30, power: 4.5, area: 2.5, at: [0, 0.3, 0] }, lens: 0.008,
      async build(g) { const h = (x, z) => 0.03 * (R.fbm(x * 2, z * 2, 4) - 0.5) - 0.9 * Math.exp(-(((x / 0.62) ** 4) + ((z / 0.46) ** 4))); await R.ground(g, 'brown_mud_03', h, { size: 70, seg: 520, rep: 0.7, color: '#6f7477' });
        const box = new THREE.Group(); g.add(box); const c = await treasure(box); c(1); const st = await blackStone({ color: '#495156', rep: 1.6, rough: 0.45 }); for (let k = 0; k < 14; k++) { const o = R.add(box, boulder(70 + (k % 4), 20, { flat: 0.85 }), st, -0.24 + 0.16 * (k % 4) + 0.04 * hs(k, 5), 0.1 + 0.07 * Math.floor(k / 5), -0.1 + 0.18 * (hs(k, 6))); o.scale.setScalar(0.14 + 0.05 * hs(k, 2)); o.rotation.set(k, k * 2, 0); }
        const m = R.bills(g, 46, { map: R.puffMap(4), color: '#041218' }), a = air(g); dusk(g, 0.34, { at: [0, 1.5, -40], size: 40 });
        return { frame(t) { a(t); const k = ease(ramp(t, 45.1, 1.9)); box.position.y = -1.0 * k * k - 0.06 * k; box.rotation.set(0.14 * k, 0.1 * k, -0.18 * k); for (let i = 0; i < 46; i++) { const an = hs(i, 1) * 6.283, r = 0.28 + 0.4 * hs(i, 2); m.P.set([Math.cos(an) * r, -0.06 + 0.12 * hs(i, 3), Math.sin(an) * r * 0.75], i * 3); m.D.set([0.18 + 0.25 * hs(i, 4), 0.7 * ramp(t, 44.8, 1.2), an + t * 0.25, 0], i * 4); } m.up(); } }; },
      cam: (t) => glide(t, 44.75, 2.4, [0.75, 1.3, 2.0, 0, 0.12, 0, 38], [0.55, 1.6, 2.2, 0, 0.0, 0, 38]) },
    // narrated by Muslim: the balances again, all still
    { at: 47.1, ...HALL, sun: { ...HALL.sun, area: 9, at: [0, 0, -5] },
      async build(g) { const h = await hall(g, { hang: 16 }); R.lamp(g, 0, 3.6, -3, { color: '#8fd6e4', power: 9, far: 7 }); R.lamp(g, -1.5, 3.4, -8, { color: '#8fd6e4', power: 9, far: 7 }); return { frame(t) { h(t); } }; },
      cam: (t) => glide(t, 47.1, 4.6, [0.3, 1.6, 0.9, 0, 2.0, -10, 50], [0, 2.0, 2.8, 0, 2.2, -10, 50]) },
  ],
};
