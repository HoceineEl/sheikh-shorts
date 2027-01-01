import * as R from '../engine/real.js';
import * as D from '../engine/x/deep.js';
import { FILM, NIGHT, MACRO, SUN, man, dusk, air, specks, glide, ease, css } from '../engine/x/look.js';
import { hs, block } from '../engine/x/stone.js';
import { blackStone, burnable, sparks, smoke, pour } from '../engine/x/p-deep-a.js';
import { THREE, mix, ramp, clamp } from '../engine/base.js';

// a dark lane where the hem of a brother's sleeve has caught. Gold is danger here: only the embers
const S = R.smooth, V = (x, y, z) => new THREE.Vector3(x, y, z);
const LANE = { ...NIGHT, env: 0.1, exp: 1.5, fog: ['#04161d', 0.04], sun: { ...SUN, az: -100, el: 52, power: 3.6, area: 4, at: [0, 1, -1] }, lens: 0.008, bloom: 0.17 };
const CLOSE = { ...LANE, env: 0.14, lens: 0.0045, hand: 0.35, sun: { ...LANE.sun, az: -140, el: 44, power: 4.5, area: 0.9, at: [0, 1.1, 0] } };

// the lane: two old walls, worn cobbles, a few stones and a cold glow far off
async function alley(g, { x = 1.8 } = {}) {
  await R.ground(g, 'cobblestone_floor_08', (a, b) => 0.015 * (R.fbm(a * 2, b * 2, 3) - 0.5), { size: 90, seg: 320, rep: 0.6, color: '#5d6468', normal: 2 });
  const wm = await R.scan('medieval_wall_01', 0.42, { color: '#5b6366', metalness: 0, normalScale: new THREE.Vector2(1.8, 1.8) }), sm = await blackStone({ color: '#6a7478', rep: 0.9, rough: 0.8 });
  for (const s of [-1, 1]) { R.wall(g, 34, 6, 0.5, wm, [0, 1, 2, 3].map((i) => ({ x: -10 + i * 6.3 + s * 1.3, y: 1.9, w: 0.5, h: 0.65 })), { x: s * (x + 0.25), z: -11, ry: (-s * Math.PI) / 2, y: -0.05 }); for (let i = 0; i < 22; i++) { const h = 0.14 + 0.14 * hs(i, s + 3), b = R.add(g, block(0.14, h, 0.4 + 0.45 * hs(i, s + 5), (i % 5) + 2, 0.025, [6, 6, 14]), sm, s * (x - 0.02), h / 2 - 0.02, 3 - i * 1.05); b.rotation.y = 0.04 * (hs(i, 2) - 0.5); } }
  dusk(g, 0.4, { at: [0, 3, -36], size: 30 }); const a = air(g, { at: [0, 1.6, -2], area: [3.2, 3, 8], n: 240 }); R.lamp(g, -1.1, 3.2, -4.5, { color: '#8fd6e4', power: 6, far: 6 }); R.lamp(g, 1.2, 3.4, -10, { color: '#8fd6e4', power: 7, far: 7 });
  return (t) => a(t);
}
// the brother, whose right sleeve can burn; returns the man, the burning cloth and points along that arm
async function brother(g) {
  const m = await man(g, { sash: '#3a4144' }), arm = m.up.children[4], bm = burnable(arm.material); arm.material = bm;
  const pos = arm.geometry.attributes.position, p = V(), ring = (u, out = V()) => { const n = 40, k = 44, i = Math.round(clamp(u) * n); out.set(0, 0, 0); for (let j = 0; j < k; j++) out.add(p.fromBufferAttribute(pos, i * (k + 1) + j)); out.divideScalar(k); g.updateMatrixWorld(true); arm.localToWorld(out); return g.worldToLocal(out); };
  return { m, bm, ring, burn(burn, heat, wet, t) { bm.u.burn.value = burn; bm.u.heat.value = heat; bm.u.wet.value = wet; bm.u.bt.value = t; } };
}
// the other man, who helps
const helper = (g) => man(g, { robe: '#5f6a70', headColor: '#a9a392', seed: 9, sash: '#2c3236' });
// embers, smoke and their light along the burning cuff
function blaze(g, b, { n = 70 } = {}) {
  const sp = sparks(g, n, { size: 0.0035, rise: 0.3 }), sm = smoke(g, 34, { size: 0.04, rise: 0.55, spread: 0.06 }), l = R.lamp(g, 0, 1, 0, { color: '#ff8a20', power: 0, far: 1.6 }), a = V(), c = V();
  return (t, heat, smk = heat, u = 0.86) => { b.ring(u, a); b.ring(1, c); sp(t, [a.x, a.y + 0.03, a.z], [c.x, c.y + 0.03, c.z], heat); sm(t, [(a.x + c.x) / 2, (a.y + c.y) / 2 + 0.06, (a.z + c.z) / 2], smk); l.position.set((a.x + c.x) / 2, (a.y + c.y) / 2 + 0.12, (a.z + c.z) / 2 + 0.06); l.intensity = 0.26 * heat * (0.8 + 0.2 * Math.sin(t * 23) * Math.sin(t * 7)); };
}
// the brother standing with the burning arm held out before him
const OUT = { L: [0.27, 0.9, 0.06], R: [-0.33, 1.12, 0.36], palmR: [0.3, -1, 0], curlR: 0.3, wind: 0.15, cuff: 0.35 };
// a close camera that looks at a point of the arm
const onArm = (self, t, t0, dur, from, to) => { const c = self.c ?? [0.3, 1.1, -0.35], p = ease(ramp(t, t0, dur)); return [c[0] + mix(from[0], to[0], p), c[1] + mix(from[1], to[1], p), c[2] + mix(from[2], to[2], p), c[0], c[1] + mix(from[3], to[3], p), c[2], mix(from[4], to[4], p)]; };
const stand = (m, x = 0, z = 0) => { m.root.position.set(x, 0, z); m.root.rotation.y = Math.PI; };

export default {
  real: true, ...FILM, css: css(86, 82),
  source: 'WD7h_x_kk4A', voice: [0, 24.62], af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, to: 27.9, hookTo: 2.7, endAt: 25, hook: 'هذا أخوك…<br><em>لو احترق ثوبه؟</em>', end: '<b>«باللطف واللين»</b><p>الشيخ ابن عثيمين رحمه الله</p>', ref: '',
  caps: ['يا@0.22 أخي@0.5 هذا@1.3 أخوك@1.62', 'هذا@2.77 أخوك@3.1 وقع@3.6 في@4.2 منكر@4.4', 'أرأيت@5.35 لو@5.88 أن@6.14 حريقًا@7.14', 'أصاب@7.66 ثوبه@8.18', 'أو@9.14 أصاب@9.45 جسده@9.82', 'ألست@10.74 تساعده@11.1 على@11.92 إطفائه؟@12.18', 'إذًا@13.37 فساعده@14.13 على@14.82 أن@15.12', 'يزول@15.42 هذا@15.86 المنكر@16.16', 'ولكني@17.2 أكرر@17.9', 'أن@19.04 يكون@19.16 ذلك@19.72', 'باللطف@20.3 واللين@20.98', 'فإنه@21.97 أجدى@22.5', 'وأقرب@23.2 إلى@23.84 القبول@24.1'],
  sfx: [[-0.6, 'wind', -36, 6], [4.3, 'fire', -34, 1], [5.2, 'fire', -27, 5.8], [9.4, 'whoosh', -32], [11.1, 'cloth', -19], [12.3, 'cloth', -23], [13.5, 'thud', -34], [15.4, 'cloth', -27], [17.3, 'pour', -30, 3.2], [20.9, 'pour', -34, 1.4], [22.4, 'drip', -27], [23.0, 'wind', -37, 5]],
  shots: [
    // O my brother, this is your brother: two men walk side by side up a dark lane
    { at: -9, ...LANE,
      async build(g) { const air0 = await alley(g), b = await brother(g), h = await helper(g), rim = R.lamp(g, 0, 2.5, -2.5, { color: '#cfe0ff', power: 7, far: 4 }); R.lamp(g, -0.8, 2.6, 2.6, { color: '#9fdcea', power: 5, far: 5 });
        return { frame(t) { air0(t); const z = 1.4 - 0.62 * (t + 0.6); b.m.root.position.set(0.36, 0, z); h.root.position.set(-0.36, 0, z + 0.06); b.m.root.rotation.y = h.root.rotation.y = Math.PI; b.m.pose(t, { walk: 0.65, pace: 1.3, wind: 0.2 }); h.pose(t + 0.4, { walk: 0.65, pace: 1.3, wind: 0.2, look: -0.35 * ease(ramp(t, 0.5, 0.8)) }); b.burn(0, 0, 0, t); rim.position.set(0, 2.5, z - 1.4); } }; },
      cam: (t) => glide(t, -0.6, 3.4, [-0.6, 2.0, 7.0, 0, 1.0, -2, 40], [0.3, 2.2, 5.0, 0, 1.0, -3, 40]) },
    // your brother has fallen into a wrong: he stops, and one ember drifts down onto the hem of his sleeve
    { at: 2.68, ...LANE, env: 0.09,
      async build(g) { const air0 = await alley(g), b = await brother(g), h = await helper(g), spk = R.bills(g, 2, { glow: true, color: '#ffa034' }), l = R.lamp(g, 0, 2, 0, { color: '#ff8a20', power: 0, far: 1.4 }), fx = blaze(g, b), a = V(); R.lamp(g, 1.4, 2.2, 0.8, { color: '#9fdcea', power: 3, far: 3.5 });
        return { frame(t) { air0(t); stand(b.m, 0.15, -0.2); stand(h, -0.75, 0.35); b.m.pose(t, { ...OUT, R: [-0.34, 1.0, 0.22], nod: 0.1 + 0.2 * ease(ramp(t, 3.6, 0.6)), lean: 0.06 * ease(ramp(t, 3.6, 0.6)) }); h.pose(t, { wind: 0.2, look: -0.5 }); const u = ramp(t, 3.35, 1.05); b.ring(0.96, a); const x = a.x + 0.16 * Math.sin(u * 7) * (1 - u), y = a.y + 0.05 + 0.85 * (1 - u), z = a.z + 0.1 * (1 - u);
          spk.P.set([x, y, z], 0); spk.D.set([0.012, t > 3.2 && t < 4.4 ? 1 : 0, 0, 0], 0); spk.P.set([x, y, z], 3); spk.D.set([0.06, t > 3.2 && t < 4.4 ? 0.3 : 0, 0, 0], 4); spk.up(); l.position.set(x, y, z + 0.08); l.intensity = t > 3.2 && t < 4.4 ? 0.25 : 0; const on = S(4.38, 5.0, t); b.burn(0.28 * on, on, 0, t); fx(t, 0.5 * on); } }; },
      cam: (t) => glide(t, 2.68, 2.6, [1.5, 1.6, 2.0, 0.22, 1.2, -0.35, 36], [1.15, 1.35, 1.25, 0.34, 1.07, -0.4, 36]) },
    // have you seen, if a fire caught his garment: close on the cuff as the embers eat into the weave
    { at: 5.25, ...CLOSE,
      async build(g) { const air0 = await alley(g), b = await brother(g), fx = blaze(g, b, { n: 90 }); stand(b.m); b.m.pose(5.3, OUT); this.c = b.ring(0.93).toArray(); R.lamp(g, 0.9, 1.6, 0.1, { color: '#9fdcea', power: 0.8, far: 2 });
        return { frame(t) { air0(t); b.m.pose(t, OUT); const k = ramp(t, 5.4, 3.6); b.burn(0.25 + 0.3 * k, 0.7 + 0.5 * S(6.9, 7.4, t), 0, t); fx(t, 0.45 + 0.45 * S(6.9, 7.5, t)); } }; },
      cam(t) { return onArm(this, t, 5.25, 3.8, [0.72, 0.26, 0.48, -0.02, 32], [0.52, 0.18, 0.32, 0, 32]); } },
    // or reached his body: the embers climb toward the elbow and he holds the arm out from himself
    { at: 9.08, ...LANE, env: 0.07, hand: 0.8,
      async build(g) { const air0 = await alley(g), b = await brother(g), fx = blaze(g, b, { n: 110 }); R.lamp(g, -1.2, 2.2, 0.8, { color: '#9fdcea', power: 2, far: 3.5 });
        return { frame(t) { air0(t); stand(b.m); const k = ease(ramp(t, 9.2, 0.7)), j = Math.sin(t * 13) * 0.012 * k; b.m.pose(t, { ...OUT, R: [-0.33 - 0.17 * k, 1.12 + 0.1 * k + j, 0.36], lean: -0.04 * k, turn: 0.12 * k, look: -0.5 * k, nod: 0.25 * k, curlR: 0.3 + 0.35 * k }); b.burn(0.55 + 0.25 * k, 1.2, 0, t); fx(t, 1, 1, 0.7); } }; },
      cam: (t) => glide(t, 9.08, 1.7, [1.35, 1.7, 1.25, 0.3, 1.15, -0.25, 38], [1.15, 1.55, 1.05, 0.34, 1.17, -0.3, 38]) },
    // would you not help him put it out: the other man throws his cloak over the burning arm
    { at: 10.72, ...LANE, env: 0.09,
      async build(g) { const air0 = await alley(g), b = await brother(g), h = await helper(g), fx = blaze(g, b), ck = await cloak(g, b); R.lamp(g, 1.5, 2.3, 0.7, { color: '#9fdcea', power: 2.4, far: 3.5 });
        return { frame(t) { air0(t); stand(b.m); b.m.pose(t, { ...OUT, R: [-0.44, 1.16, 0.36], nod: 0.2 }); const k = ease(ramp(t, 11.05, 0.85)), step = ease(ramp(t, 10.75, 0.9));
          h.root.position.set(mix(1.5, 0.98, step), 0, mix(0.4, -0.05, step)); h.root.rotation.y = Math.PI + 0.75; h.pose(t, { walk: 0.6 * S(10.75, 10.9, t) * (1 - S(11.4, 11.65, t)), pace: 1.4, lean: 0.06 + 0.16 * k, nod: 0.2 * k, L: [mix(0.25, 0.14, k), mix(0.9, 1.18, k), mix(0.1, 0.46, k)], R: [mix(-0.25, -0.1, k), mix(0.9, 1.15, k), mix(0.1, 0.5, k)], palmL: [0, -1, 0], palmR: [0, -1, 0], curlL: 0.35, curlR: 0.35 });
          b.burn(0.8, 1.1, 0, t); ck(k, 0); fx(t, 1 - 0.9 * S(11.6, 12.3, t), 1); } }; },
      cam: (t) => glide(t, 10.72, 2.6, [0.25, 1.75, 2.5, 0.35, 1.1, -0.3, 40], [0.65, 1.65, 1.9, 0.38, 1.08, -0.3, 40]) },
    // then help him be rid of it: under the cloak the glow dies, smoke slips from its edges, and it is drawn away
    { at: 13.3, ...CLOSE, env: 0.12,
      async build(g) { const air0 = await alley(g), b = await brother(g), fx = blaze(g, b), ck = await cloak(g, b); stand(b.m); b.m.pose(13.3, OUT); this.c = b.ring(0.8).toArray(); R.lamp(g, 0.9, 1.7, 0.1, { color: '#9fdcea', power: 1.3, far: 2.2 });
        return { frame(t) { air0(t); const press = Math.exp(-(((t - 14.15) / 0.22) ** 2)) + Math.exp(-(((t - 14.85) / 0.22) ** 2)); b.m.pose(t, { ...OUT, R: [OUT.R[0], OUT.R[1] - 0.025 * press, OUT.R[2]] }); const off = ease(ramp(t, 15.35, 0.65)); b.burn(0.8, 0.5 * (1 - S(13.4, 15.0, t)), 0, t); ck(1 - 0.06 * press, off); fx(t, 0.18 * (1 - S(13.3, 14.6, t)), 0.9 - 0.3 * off); } }; },
      cam(t) { return onArm(this, t, 13.3, 3.6, [1.15, 0.62, 0.9, -0.02, 36], [0.95, 0.46, 0.72, -0.02, 34]); } },
    // but let it be gentle and soft: clear water comes down in a thin stream, slowly, over the scorched cloth
    { at: 16.95, ...CLOSE, env: 0.16, lens: 0.0035, hand: 0.25,
      async build(g) { const air0 = await alley(g), b = await brother(g), w = pour(g, { r: 0.0065 }), st = smoke(g, 30, { color: '#b9d6dc', size: 0.035, rise: 0.4, spread: 0.07 }), fx = blaze(g, b); stand(b.m); b.m.pose(17, OUT); const c = b.ring(0.84); this.c = c.toArray(); R.lamp(g, c.x + 0.4, c.y + 0.5, c.z + 0.4, { color: '#bfeaf2', power: 1.3, far: 1.6 });
        return { frame(t) { air0(t); b.m.pose(t, { ...OUT, still: 0.8 }); b.burn(0.8, 0, S(17.4, 20.5, t), t); fx(t, 0, 0.35 * (1 - S(19, 21, t)));
          const k = S(17.3, 17.9, t) * (1 - S(21.8, 22.4, t)); w(t, [c.x + 0.05, c.y + 0.5, c.z], [c.x + 0.005 * Math.sin(t * 2), c.y + 0.055, c.z + 0.02 * Math.sin(t * 1.3)], k); st(t, [c.x, c.y + 0.07, c.z], 0.9 * S(17.6, 18.6, t) * (1 - S(21.5, 22.8, t))); } }; },
      cam(t) { return onArm(this, t, 16.95, 6, [1.0, 0.34, 0.72, 0.08, 36], [0.82, 0.26, 0.56, 0.05, 36]); } },
    // for it serves better and is nearer to being accepted: they go on up the lane together, the sleeve dark and wet
    { at: 22.95, ...LANE, bloom: 0.14,
      async build(g) { const air0 = await alley(g), b = await brother(g), h = await helper(g), rim = R.lamp(g, 0, 2.5, -2.5, { color: '#cfe0ff', power: 7, far: 4 }); R.lamp(g, -0.8, 2.6, 0.8, { color: '#9fdcea', power: 5, far: 5 });
        return { frame(t) { air0(t); const z = 0.4 - 0.55 * (t - 22.95); b.m.root.position.set(0.3, 0, z); h.root.position.set(-0.3, 0, z + 0.03); b.m.root.rotation.y = h.root.rotation.y = Math.PI; b.m.pose(t, { walk: 0.6, pace: 1.2, wind: 0.15, look: 0.35 * ease(ramp(t, 23.4, 1)) }); h.pose(t + 0.4, { walk: 0.6, pace: 1.2, wind: 0.15, look: -0.35 * ease(ramp(t, 23.2, 1)) }); b.burn(0.8, 0, 1, t); rim.position.set(0, 2.5, z - 1.4); } }; },
      cam: (t) => glide(t, 22.95, 4.9, [0.5, 1.9, 4.6, 0, 1.0, -3, 40], [-0.2, 2.8, 6.4, 0, 0.9, -4, 40]) },
  ],
};
// a heavy cloak thrown over the arm; set(down 0..1, away 0..1)
async function cloak(g, b) {
  const m = await R.fabric('#4d5a60', 'rough_linen', 7), o = R.loft(g, 70, 80, m, { open: true }), hem = R.loft(g, 70, 6, await R.fabric('#2c3438', 'rough_linen', 9), { open: true }), e = V(), w = V(), d = V(), side = V(), up = V(0, 1, 0), p = V();
  return (down, away = 0) => {
    b.ring(0.5, e); b.ring(1, w); d.subVectors(w, e).normalize(); side.crossVectors(d, up).normalize(); const len = e.distanceTo(w) + 0.14;
    const at = (u, v) => { const s = -0.04 + u * len, a = (v - 0.5) * 2, top = 0.105, x = Math.abs(a), sg = Math.sign(a); let out, y; if (x < 0.42) { const q = (x / 0.42) * 1.5; out = Math.sin(q) * top * 1.08; y = Math.cos(q) * top; } else { const h = (x - 0.42) / 0.58; out = top * 1.08 + 0.05 * h; y = 0.007 - h * (0.24 + 0.13 * R.fbm(u * 4, sg * 2 + 3, 3) + 0.05 * Math.sin(u * 13)); out += 0.035 * h * Math.sin(u * 21 + sg); }
      const f = (0.045 * (R.fbm(u * 6 + 2, a * 5, 3) - 0.5) + 0.034 * Math.sin(u * 17 + 2.5 * R.fbm(a * 3, u * 2, 3)) * Math.min(1, x * 1.6)) * down; p.copy(e).addScaledVector(d, s).addScaledVector(side, sg * out + f * sg); p.y += y + f * 0.4;
      p.y += (1 - down) * (0.5 + 0.12 * a * a); p.addScaledVector(side, (1 - down) * 0.35 + away * (0.75 + 0.2 * u)); p.y += away * (0.22 - 0.5 * away) + away * 0.05 * Math.sin(u * 9 + a * 4); return [p.x, p.y, p.z, u * 1.2, v * 1.6]; };
    o.shape(at); hem.shape((u, v) => { const q = at(u, v * 0.035); q[1] -= 0.002; return q; });
    o.visible = hem.visible = down > 0.01 && away < 0.98;
  };
}
