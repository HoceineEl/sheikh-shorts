import { THREE, canvasTex, rng } from './base.js';
const TAU = Math.PI * 2;
const plainTex = (w, h, draw) => { const t = canvasTex(w, h, draw); t.colorSpace = THREE.NoColorSpace; return t; };
const wobbly = (g, x, y, rx, ry, r, fill) => { const a0 = r() * 9, k = 0.12 + r() * 0.16; g.fillStyle = fill; g.beginPath(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * TAU, q = 1 + k * Math.sin(a * 2 + a0) + k * 0.6 * Math.sin(a * 5 + a0 * 2); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q); } g.fill(); };
const layer = (g, blur, draw) => { const { width, height } = g.canvas, c = document.createElement('canvas'); c.width = width; c.height = height; draw(c.getContext('2d', { willReadFrequently: true })); g.filter = `blur(${blur}px)`; g.drawImage(c, 0, 0); g.filter = 'none'; };
const wrap = (w, x, f) => { for (const o of [-w, 0, w]) f(x + o); };
export function skinMaps(w, h, scaleAt, { spots, pale, seed = 7, keep = () => true, lines = [], shade = true }) {
  const map = canvasTex(w, h, (g) => {
    g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, w, h); const r = rng(seed);
    if (shade) { const grad = g.createLinearGradient(0, 0, 0, h); grad.addColorStop(0, 'rgba(120,160,185,.55)'); grad.addColorStop(0.45, 'rgba(200,205,210,0)'); grad.addColorStop(1, 'rgba(255,250,235,.35)'); g.fillStyle = grad; g.fillRect(0, 0, w, h); }
    const put = (n, size, fn) => { for (let i = 0; i < n; i++) { const x = r(), y = r(); if (!keep(x, y, r())) continue; const [sx, sy] = scaleAt(y), s = size(r()); wrap(w, x * w, (px) => fn(px, y * h, s * sx, s * sy)); } };
    layer(g, 7, (c) => put(pale, (q) => 0.03 + q * q * 0.085, (x, y, a, b) => wobbly(c, x, y, a, b, r, 'rgba(255,255,255,.72)')));
    layer(g, 3, (c) => put(spots * 3, (q) => 0.012 + q * 0.02, (x, y, a, b) => wobbly(c, x, y, a, b, r, 'rgba(70,120,125,.22)')));
    const dots = []; put(spots, (q) => 0.01 + q * q * q * 0.036, (x, y, a, b) => dots.push([x, y, a, b]));
    layer(g, 4, (c) => dots.forEach(([x, y, a, b]) => wobbly(c, x, y, a * 1.75, b * 1.75, r, 'rgba(235,255,250,.5)')));
    layer(g, 1.4, (c) => dots.forEach(([x, y, a, b]) => { wobbly(c, x, y, a, b, r, 'rgba(22,62,70,.8)'); wobbly(c, x - a * 0.15, y - b * 0.15, a * 0.5, b * 0.5, r, 'rgba(6,34,42,.65)'); }));
    put(spots * 26, (q) => 0.0018 + q * 0.0028, (x, y, a, b) => { g.fillStyle = r() < 0.6 ? 'rgba(20,70,78,.42)' : 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); });
  });
  const pore = (up) => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, up ? 'rgba(255,255,255,.34)' : 'rgba(0,0,0,.36)'); q.addColorStop(1, up ? 'rgba(255,255,255,0)' : 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); return c; }, pores = [pore(true), pore(false)];
  const bump = plainTex(w, h, (g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); const r = rng(seed + 3);
    for (let i = 0; i < 15000; i++) { const x = r() * w, v = r(), [sx, sy] = scaleAt(v), s = 0.004 + r() * 0.009, up = r() < 0.7, a = s * sx, b = s * sy; g.drawImage(pores[up ? 0 : 1], x - a, v * h - b, a * 2, b * 2); }
    for (const [y, a, thick] of lines) { g.strokeStyle = `rgba(0,0,0,${a})`; g.lineWidth = thick; const p = r() * 6; g.beginPath(); for (let x = -8; x <= w + 8; x += 16) g.lineTo(x, y * h + Math.sin((x / w) * TAU * 3 + p) * h * 0.004 + Math.sin((x / w) * TAU * 7 + p * 2) * h * 0.002); g.stroke(); g.strokeStyle = `rgba(255,255,255,${a * 0.7})`; g.translate(0, thick * 1.2); g.stroke(); g.setTransform(1, 0, 0, 1, 0, 0); }
  });
  return { map, bumpMap: bump };
}
const clock = { value: 0 };
export const tick = (t) => { clock.value = t; };
export function alive(material, strength = 1, wave = strength) {
  const glow = { value: new THREE.Color(0.2, 0.6, 0.55) };
  material.userData.glow = glow.value;
  material.onBeforeCompile = (s) => {
    s.uniforms.uGlow = glow; s.uniforms.uT = clock;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uGlow; uniform float uT;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 q = vViewPosition; float w = sin(q.y * 4.2 + uT * 1.5 + 1.3 * sin(q.x * 3.1 - uT * 0.7)); diffuseColor.rgb *= 1.0 + ${(0.075 * wave).toFixed(3)} * w; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n{ float e = 1.0 - abs(dot(normal, normalize(vViewPosition))); totalEmissiveRadiance += uGlow * (pow(e, 2.6) * ${(0.5 * strength).toFixed(2)} + 0.035); }`);
  };
  return material;
}
export function knit() {
  const W = 512, H = 512, bands = (y) => { const v = 1 - y / H; return v < 0.13 ? '#fff0d2' : (v > 0.24 && v < 0.33) || (v > 0.43 && v < 0.52) ? '#fff0d2' : v > 0.86 ? '#d9541a' : '#f47b20'; };
  const stitch = (g, dark) => { const n = 26, m = 34, sw = W / n, sh = H / m; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) for (const d of [-1, 1]) { const x = (i + 0.5) * sw, y = (j + 0.5) * sh, rib = 1 - y / H < 0.13; g.save(); g.translate(x + d * sw * 0.23, y); g.rotate(rib ? 0 : d * -0.5); dark(g, sw, sh, y); g.beginPath(); g.ellipse(0, 0, sw * 0.25, sh * 0.66, 0, 0, TAU); g.fill(); g.restore(); } };
  const map = canvasTex(W, H, (g) => {
    for (let y = 0; y < H; y++) { g.fillStyle = bands(y); g.globalAlpha = 1; g.fillRect(0, y, W, 1); } g.fillStyle = 'rgba(90,30,0,.34)'; g.fillRect(0, 0, W, H);
    stitch(g, (q, a, b, y) => { q.fillStyle = bands(y); });
    g.save(); g.translate(W * 0.36, H * 0.4); g.rotate(-0.12); g.fillStyle = '#2f8f9a'; g.fillRect(-40, -36, 80, 72); g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = -4; i < 5; i++) { g.fillRect(i * 10 - 1, -36, 2, 72); g.fillRect(-40, i * 9 - 1, 80, 2); } g.strokeStyle = '#fff6df'; g.lineWidth = 4; g.setLineDash([9, 7]); g.strokeRect(-34, -30, 68, 60); g.restore();
  });
  const bumpMap = plainTex(W, H, (g) => { g.fillStyle = '#303030'; g.fillRect(0, 0, W, H); stitch(g, (q, a, b) => { const l = q.createRadialGradient(0, 0, 0, 0, 0, b * 0.7); l.addColorStop(0, '#fff'); l.addColorStop(1, '#707070'); q.fillStyle = l; }); });
  for (const t of [map, bumpMap]) t.wrapS = THREE.RepeatWrapping;
  return { map, bumpMap };
}

let weaveT, hairT, poreT;
const rep = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
export function cloth(color, rough = 0.92) {
  weaveT ??= rep(plainTex(256, 256, (g) => { g.fillStyle = '#777'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const o = (x + y) % 2, l = g.createLinearGradient(x * 8, y * 8, x * 8 + (o ? 8 : 0), y * 8 + (o ? 0 : 8)); l.addColorStop(0, '#444'); l.addColorStop(0.5, '#e8e8e8'); l.addColorStop(1, '#444'); g.fillStyle = l; g.fillRect(x * 8, y * 8, 8, 8); } }), 7, 4);
  const c = new THREE.Color(color); return new THREE.MeshPhysicalMaterial({ color, roughness: rough, bumpMap: weaveT, bumpScale: 1.1, sheen: 0.9, sheenRoughness: 0.55, sheenColor: c.clone().lerp(new THREE.Color(0xffffff), 0.16) });
}
export function strands(color) {
  hairT ??= rep(plainTex(512, 256, (g) => { const r = rng(6); g.fillStyle = '#777'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 520; i++) { const x = r() * 512; g.strokeStyle = r() < 0.5 ? `rgba(255,255,255,${0.2 + r() * 0.5})` : `rgba(0,0,0,${0.2 + r() * 0.5})`; g.lineWidth = 0.8 + r() * 2.4; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 26, 90, x + (r() - 0.5) * 26, 170, x + (r() - 0.5) * 18, 256); g.stroke(); } }), 3, 1);
  const c = new THREE.Color(color); return new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, bumpMap: hairT, bumpScale: 4, sheen: 0.5, sheenColor: c.clone().lerp(new THREE.Color(0xffddaa), 0.12) });
}
export function flesh(color) {
  poreT ??= rep(plainTex(512, 512, (g) => { const r = rng(15); g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.15)'; g.beginPath(); g.arc(r() * 512, r() * 512, 0.8 + r() * 2, 0, 7); g.fill(); } }), 2, 1);
  const m = alive(new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, bumpMap: poreT, bumpScale: 0.7, sheen: 0.35, sheenColor: new THREE.Color(0xff9a7a) }), 0.55, 0);
  m.userData.glow.set(color).multiplyScalar(0.55); return m;
}
