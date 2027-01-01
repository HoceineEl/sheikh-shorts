import * as R from '../real.js';
import { THREE, mix, clamp, ramp } from '../base.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), fr = (v) => v - Math.floor(v), hs = (i, k) => fr(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
const NO = 'float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float f2(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+17.;a*=.5;}return s;}';
const shader = (frag, un, o = {}) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vu;varying vec3 vw;void main(){vu=uv;vec4 w=modelMatrix*vec4(position,1.);vw=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying vec2 vu;varying vec3 vw;uniform float t,k;uniform vec3 c0,c1;${NO}${frag}`, uniforms: { t: { value: 0 }, k: { value: 1 }, ...un }, depthWrite: false, toneMapped: false, ...o });
const mesh = (g, e, m) => { const o = new THREE.Mesh(e, m); o.frustumCulled = false; g.add(o); return o; };
const C = (c, p = 1) => new THREE.Color(c).multiplyScalar(p);

// the body of water: glow above, black below, drifting murk
export function water(g, { top = '#0b4f5c', low = '#010507', power = 0.5, lift = 0, murk = 1 } = {}) {
  const m = shader(`void main(){vec3 d=normalize(vw-cameraPosition);float y=d.y+${lift.toFixed(3)};float a=smoothstep(-.35,.95,y);a=a*a*(3.-2.*a);float n=f2(d.xy*2.4+vec2(t*.02,-t*.015))*f2(d.zy*3.1-t*.01);vec3 c=mix(c1,c0,a*(1.-${(0.45 * murk).toFixed(2)}+n*${(1.5 * murk).toFixed(2)}));c+=(h2(gl_FragCoord.xy+t)-.5)*.0016;gl_FragColor=vec4(max(c,0.),1.);}`, { c0: { value: C(top, power) }, c1: { value: C(low) } }, { side: THREE.BackSide });
  const o = mesh(g, new THREE.SphereGeometry(180, 48, 32), m); o.renderOrder = -10; return (t) => { m.uniforms.t.value = t; };
}

// light falling through water: a fan of moving streaks on a plane that faces the camera
export function rays(g, { x = 0, y = 0, z = -6, w = 14, h = 22, color = '#5fd0dc', power = 0.5, spread = 0.22, neck = 0.1 } = {}) {
  const m = shader(`void main(){float v=1.-vu.y,x=(vu.x-.5)/(${neck.toFixed(3)}+v*${spread.toFixed(3)});float e=exp(-x*x*2.2);float s=.35+.95*n2(vec2(x*5.+t*.07,t*.12))*n2(vec2(x*13.-t*.1,3.))+.5*n2(vec2(x*2.2,t*.09+8.));float f=exp(-v*2.1)*smoothstep(0.,.05,v)*(1.-smoothstep(.8,1.,v));gl_FragColor=vec4(c0*e*s*f*k,1.);}`, { c0: { value: C(color, power) } }, { transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const o = mesh(g, new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); return Object.assign((t, k = 1) => { m.uniforms.t.value = t; m.uniforms.k.value = k; }, { o });
}

// the surface seen from below, bright where the moon stands
export function ceiling(g, { y = 9, at = [0, -6], color = '#8fe4ea', power = 0.9, scale = 0.42, reach = 9 } = {}) {
  const m = shader(`float ca(vec2 p,float q){vec2 i=p;float c=1.;for(int n=0;n<5;n++){float tt=q*(1.-3.5/float(n+1));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1./length(vec2(p.x/(sin(i.x+tt)/.005),p.y/(cos(i.y+tt)/.005)));}c/=5.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
  void main(){vec2 p=vw.xz*${scale.toFixed(3)};p+=.5*vec2(f2(p*.6+t*.05),f2(p*.6+9.-t*.04));float a=ca(mod(p*2.2,6.28318)-250.,t*.42+20.),b=ca(mod(p.yx*1.3+2.,6.28318)-250.,t*.3+5.);float d=length(vw.xz-vec2(${at.map((v) => v.toFixed(2)).join(',')}))/${reach.toFixed(2)};float f=exp(-d*d);gl_FragColor=vec4(c0*(min(a,1.6)*.7+min(b,1.6)*.5+.12)*f*k,1.);}`, { c0: { value: C(color, power) } }, { transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const o = mesh(g, new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), m); o.position.y = y; return (t, k = 1) => { m.uniforms.t.value = t; m.uniforms.k.value = k; };
}

const disc = (ring) => { const c = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d'), l = q.createRadialGradient(48, 48, 0, 48, 48, 47); (ring ? [[0, 0.05], [0.7, 0.12], [0.88, 0.9], [0.95, 0.5], [1, 0]] : [[0, 0.5], [0.78, 0.55], [0.9, 0.75], [1, 0]]).forEach(([a, b]) => l.addColorStop(a, `rgba(255,255,255,${b})`)); q.fillStyle = l; q.fillRect(0, 0, 96, 96); if (ring) { q.fillStyle = '#fff'; q.beginPath(); q.ellipse(34, 30, 8, 5, -0.7, 0, 7); q.fill(); } return new THREE.CanvasTexture(c); };

// marine snow: fine specks far, soft out-of-focus discs near the lens
export function snow(g, { at = [0, 0, 0], area = [6, 9, 6], n = 420, size = 0.012, near = 26, nearAt, nearSize = 0.05, color = '#bfeef2', alpha = 0.5, rise = 0.12, nearAlpha = 0.1 } = {}) {
  const a = R.bills(g, n, { glow: true, color }), b = R.bills(g, near, { glow: true, color, map: disc(false) }), q = nearAt ?? [at[0], at[1], at[2] + area[2] * 0.42];
  return (t) => {
    for (let i = 0; i < n; i++) { const y = fr(hs(i, 2) + (t * rise * (0.6 + hs(i, 5) * 0.8)) / area[1]); a.P.set([at[0] + (hs(i, 1) - 0.5) * area[0] + 0.07 * Math.sin(t * 0.5 + i), at[1] + (y - 0.5) * area[1], at[2] + (hs(i, 3) - 0.5) * area[2]], i * 3); a.D.set([size * (0.35 + hs(i, 6) ** 3 * 2.2), alpha * Math.sin(y * Math.PI) * (0.35 + 0.65 * Math.sin(t * 0.8 + i * 1.7) ** 2), 0, 0], i * 4); }
    for (let i = 0; i < near; i++) { const y = fr(hs(i, 12) + (t * rise * 1.4) / (area[1] * 0.3)); b.P.set([q[0] + (hs(i, 11) - 0.5) * area[0] * 0.4, q[1] + (y - 0.5) * area[1] * 0.3, q[2] + (hs(i, 13) - 0.5) * 0.8], i * 3); b.D.set([nearSize * (0.35 + hs(i, 16) * 1.1), nearAlpha * Math.sin(y * Math.PI) * (0.4 + hs(i, 14)), 0, 0], i * 4); }
    a.up(); b.up();
  };
}

// a column of air bubbles that wobble and spread as they rise
export function bubbles(g, { at = [0, 0, 0], n = 60, h = 3, r = 0.022, wide = 0.12, speed = 0.55, color = '#c9fbff', alpha = 0.55 } = {}) {
  const b = R.bills(g, n, { glow: true, color, map: disc(true) });
  return (t, k = 1, p = at) => { for (let i = 0; i < n; i++) { const u = fr(hs(i, 1) + (t * speed * (0.7 + hs(i, 2) * 0.6)) / h), w = wide * (0.15 + u); b.P.set([p[0] + (hs(i, 3) - 0.5) * 2 * w + 0.05 * u * Math.sin(t * 5 + i * 2), p[1] + u * h, p[2] + (hs(i, 4) - 0.5) * 2 * w], i * 3); b.D.set([r * (0.3 + hs(i, 5) ** 2 * 1.5) * (0.6 + 0.6 * u), alpha * k * smoothEnds(u), 0, 0], i * 4); } b.up(); };
}
// the burst of air around the lens as it breaks the surface; frame(t, camera position)
export function plunge(g, { t0 = 0, n = 900, life = 2.6, color = '#d6fbff' } = {}) {
  const b = R.bills(g, n, { glow: true, color, map: disc(true) }), m = R.bills(g, 40, { glow: true, color: '#7fd0d8', map: R.puffMap(4) });
  return (t, c) => { const q = t - t0; for (let i = 0; i < n; i++) { const d = 0.35 + 3.2 * hs(i, 3) ** 1.4, l = life * (0.35 + 0.65 * hs(i, 4)), u = q / l, r = 0.004 + 0.03 * hs(i, 5) ** 4; b.P.set([c[0] + (hs(i, 1) - 0.5) * 1.5 * d + 0.05 * d * Math.sin(q * 6 + i) + q * 0.1 * (hs(i, 7) - 0.5), c[1] + (hs(i, 2) - 0.62) * 2 * d + 0.4 + q * (0.9 + 14 * r), c[2] - d], i * 3); b.D.set([r * d ** 0.5, clamp(1 - u) * 0.8 * Math.min(1, q * 8), 0, 0], i * 4); }
    for (let i = 0; i < 40; i++) { const d = 0.6 + 2.6 * hs(i, 13), u = q / 1.5; m.P.set([c[0] + (hs(i, 11) - 0.5) * 1.6 * d, c[1] + (hs(i, 12) - 0.3) * 1.6 * d + q * 1.1, c[2] - d], i * 3); m.D.set([0.9 * d ** 0.6, 0.16 * clamp(1 - u) ** 1.5, i + q * 0.5, 0], i * 4); } b.up(); m.up(); };
}
const smoothEnds = (u) => Math.min(1, u * 12) * Math.min(1, (1 - u) * 3);

// eddies of two sizes, so folds form and travel
const swirl = (w, x, y, z, t) => { const a = 0.34, b = 0.1; w[0] += a * Math.sin(y * 5.1 - t * 1.6 + z * 3) + b * Math.sin(y * 11 - t * 2.3 + x * 7); w[1] += a * 0.5 * Math.sin(x * 6.3 + t * 1.1) + b * 0.6 * Math.sin(z * 12 + x * 9 - t * 1.9); w[2] += a * Math.sin(x * 5.7 + y * 3.1 - t * 1.5) + b * Math.sin(x * 12.4 - y * 6 + t * 2.1); return w; };

/* real cloth, solved ahead of time: a grid of points joined by links, pushed by moving water, kept outside the body.
   place(u, v) gives the start, pin(u, v, t) a fixed point or null, caps = [[a, b, radius]], flow(p, t) the water speed. */
export function cloth(g, mat, { nx = 44, ny = 56, place, pin = () => null, caps = [], flow, from, to, pre = 2.4, drag = 9, weight = 0.1, iters = 9, uv = 1.5, fine = 1, size, fringe = 0, fringeColor = '#cfc8b4' }) {
  const W = nx + 1, n = W * (ny + 1), X = new Float32Array(n * 3), O = new Float32Array(n * 3), F = new Float32Array(n * 3), N = new Float32Array(n * 3), dt = 1 / 90, id = (i, j) => j * W + i, held = [], L = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) X.set(place(i / nx, j / ny), id(i, j) * 3); O.set(X);
  const link = (a, b, k) => L.push(a, b, Math.hypot(X[a * 3] - X[b * 3], X[a * 3 + 1] - X[b * 3 + 1], X[a * 3 + 2] - X[b * 3 + 2]), k);
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = id(i, j); if (i < nx) link(a, id(i + 1, j), 1); if (j < ny) link(a, id(i, j + 1), 1); if (i < nx && j < ny) { link(a, id(i + 1, j + 1), 0.5); link(id(i + 1, j), id(i, j + 1), 0.5); } if (i < nx - 1) link(a, id(i + 2, j), 0.5); if (j < ny - 1) link(a, id(i, j + 2), 0.5); if (pin(i / nx, j / ny, from)) held.push([a, i / nx, j / ny]); }
  const free = new Uint8Array(n).fill(1); held.forEach(([a]) => (free[a] = 0));
  const steps = Math.ceil((to - from + pre) / dt), keep = [], D = caps.map(([a, b, r]) => [a.x, a.y, a.z, b.x - a.x, b.y - a.y, b.z - a.z, r, b.distanceToSquared(a) || 1e-6]);
  for (let s = 0; s <= steps; s++) {
    const t = from - pre + s * dt; N.fill(0); F.fill(0);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = id(i, j) * 3, b = a + 3, c = a + W * 3, d = c + 3, ax = X[d] - X[a], ay = X[d + 1] - X[a + 1], az = X[d + 2] - X[a + 2], bx = X[c] - X[b], by = X[c + 1] - X[b + 1], bz = X[c + 2] - X[b + 2], q = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx]; for (const e of [a, b, c, d]) { N[e] += q[0]; N[e + 1] += q[1]; N[e + 2] += q[2]; } }
    for (let a = 0; a < n; a++) { if (!free[a]) continue; const k = a * 3, l = Math.hypot(N[k], N[k + 1], N[k + 2]) || 1, nx1 = N[k] / l, ny1 = N[k + 1] / l, nz1 = N[k + 2] / l, w = swirl(flow(X[k], X[k + 1], X[k + 2], t), X[k], X[k + 1], X[k + 2], t), vx = (X[k] - O[k]) / dt, vy = (X[k + 1] - O[k + 1]) / dt, vz = (X[k + 2] - O[k + 2]) / dt, rx = w[0] - vx, ry = w[1] - vy, rz = w[2] - vz, p = (rx * nx1 + ry * ny1 + rz * nz1) * drag, s1 = 0.9;
      F[k] = p * nx1 + rx * s1; F[k + 1] = p * ny1 + ry * s1 - weight; F[k + 2] = p * nz1 + rz * s1; }
    for (let a = 0; a < n; a++) { if (!free[a]) continue; for (let c = 0; c < 3; c++) { const k = a * 3 + c, x = X[k]; X[k] += (x - O[k]) * 0.994 + F[k] * dt * dt; O[k] = x; } }
    for (const [a, u, v] of held) { const p = pin(u, v, t); if (p) { X.set(p, a * 3); O.set(p, a * 3); } }
    for (let q = 0; q < iters; q++) for (let e = 0; e < L.length; e += 4) { const a = L[e], b = L[e + 1], fa = free[a], fb = free[b]; if (!fa && !fb) continue; const A = a * 3, B = b * 3, dx = X[B] - X[A], dy = X[B + 1] - X[A + 1], dz = X[B + 2] - X[A + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, m = ((l - L[e + 2]) / l) * L[e + 3] / (fa + fb); if (fa) { X[A] += dx * m; X[A + 1] += dy * m; X[A + 2] += dz * m; } if (fb) { X[B] -= dx * m; X[B + 1] -= dy * m; X[B + 2] -= dz * m; } }
    for (const [ax, ay, az, bx, by, bz, r, ll] of D) for (let a = 0; a < n; a++) { if (!free[a]) continue; const k = a * 3, px = X[k] - ax, py = X[k + 1] - ay, pz = X[k + 2] - az, u = clamp((px * bx + py * by + pz * bz) / ll), qx = px - bx * u, qy = py - by * u, qz = pz - bz * u, d = Math.sqrt(qx * qx + qy * qy + qz * qz) || 1e-6; if (d < r) { const m = r / d; X[k] = ax + bx * u + qx * m; X[k + 1] = ay + by * u + qy * m; X[k + 2] = az + bz * u + qz * m; } }
    if (s % 3 === 0) keep.push(X.slice());
  }
  const o = R.loft(g, ny * fine, nx * fine, mat, { open: true }), now = new Float32Array(n * 3), [us, vs] = size ?? [uv, uv];
  const w4 = (f) => { const f2 = f * f, f3 = f2 * f; return [-0.5 * f3 + f2 - 0.5 * f, 1.5 * f3 - 2.5 * f2 + 1, -1.5 * f3 + 2 * f2 + 0.5 * f, 0.5 * f3 - 0.5 * f2]; }, lim = (v, hi) => (v < 0 ? 0 : v > hi ? hi : v);
  const smoothAt = (u, v) => { const x = u * nx, y = v * ny, i = Math.min(nx - 1, Math.floor(x)), j = Math.min(ny - 1, Math.floor(y)), a = w4(x - i), b = w4(y - j), q = [0, 0, 0]; for (let c = 0; c < 4; c++) for (let d = 0; d < 4; d++) { const w = a[c] * b[d], k = id(lim(i + c - 1, nx), lim(j + d - 1, ny)) * 3; q[0] += w * now[k]; q[1] += w * now[k + 1]; q[2] += w * now[k + 2]; } return q; };
  let tass; if (fringe) { const M = 8, e = new THREE.BufferGeometry(), P = new Float32Array(fringe * M * 4 * 3), I = []; for (let i = 0; i < fringe; i++) for (let k = 0; k < M - 1; k++) for (let c = 0; c < 4; c++) { const p = (i * M + k) * 4 + c, q = (i * M + k) * 4 + ((c + 1) % 4); I.push(p, q, p + 4, q, q + 4, p + 4); } e.setAttribute('position', new THREE.BufferAttribute(P, 3)); e.setIndex(I); const t1 = mesh(g, e, new THREE.MeshPhysicalMaterial({ color: fringeColor, roughness: 0.85, sheen: 0.6, side: THREE.DoubleSide })); t1.castShadow = t1.receiveShadow = true;
    tass = (t) => { for (let i = 0; i < fringe; i++) { const u = (i + 0.5) / fringe, p = smoothAt(u, 1), q = smoothAt(u, 0.965), d = V(p[0] - q[0], p[1] - q[1], p[2] - q[2]).normalize(), len = 0.075 * (0.8 + 0.4 * hs(i, 3)); for (let k = 0; k < M; k++) { const s1 = k / (M - 1), z = s1 * len, a = 0.02 * s1 * s1, r = 0.0026 * (k === 2 ? 1.6 : k === M - 1 ? 1.9 : 1), cx = p[0] + d.x * z + a * Math.sin(t * 2 + i * 0.7), cy = p[1] + d.y * z + a * 0.6 * Math.cos(t * 1.7 + i), cz = p[2] + d.z * z + a * Math.sin(t * 1.6 + i * 0.4); for (let c = 0; c < 4; c++) P.set([cx + r * Math.cos(c * 1.5708), cy + r * 0.3 * Math.sin(c * 3.14), cz + r * Math.sin(c * 1.5708)], ((i * M + k) * 4 + c) * 3); } } e.attributes.position.needsUpdate = true; e.computeVertexNormals(); }; }
  return Object.assign(o, { at(t) { const f = clamp((t - from + pre) * 30, 0, keep.length - 1.001), a = keep[Math.floor(f)], b = keep[Math.floor(f) + 1], p = f - Math.floor(f); for (let k = 0; k < now.length; k++) now[k] = a[k] + (b[k] - a[k]) * p; o.shape((v, u) => { if (fine === 1) { const k = id(Math.round(u * nx), Math.round(v * ny)) * 3; return [now[k], now[k + 1], now[k + 2], u * us, v * vs]; } const q = smoothAt(u, v); q.push(u * us, v * vs); return q; }); tass?.(t); } });
}

// golden cord of three twisted strands along path(u) → [x, y, z]
export function cord(g, { r = 0.016, color = '#d8922c', glow = 0.5, seg: s0 = 220, turns = 40, hairs = 0 } = {}) {
  const seg = Math.max(s0, Math.ceil(turns * 9)), tw = turns * 6.2832, m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, metalness: 0.45, sheen: 1, sheenColor: C('#ffd98a'), sheenRoughness: 0.4, emissive: '#ff8a1c', emissiveIntensity: glow }), o = R.loft(g, seg, 30, m), p = V(), q = V(), T = V(), A = V(), B = V();
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vRp;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvRp=uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRp;\n' + NO).replace('#include <color_fragment>', `#include <color_fragment>\nfloat ph=vRp.x*6.28318*1.5+vRp.y*${(tw / 60).toFixed(4)},st=abs(cos(ph)),fb=n2(vec2(vRp.x*46.-vRp.y*${(tw / 5).toFixed(3)},vRp.y*2.))*.65+.35*n2(vec2(vRp.x*120.-vRp.y*${(tw / 2).toFixed(3)},vRp.y*5.));diffuseColor.rgb*=mix(.3,1.,smoothstep(.02,.45,st))*(.55+.8*fb);`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=mix(.12,1.,smoothstep(.05,.6,st))*(.35+1.2*fb);').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{float hq=fb*${(r * 0.09).toFixed(6)};vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hq)*r1+dFdy(hq)*r2));}`); }; m.customProgramCacheKey = () => `rope${r}${turns}`;
  const hg = hairs && new THREE.BufferGeometry(), hp = hairs && new Float32Array(hairs * 18); if (hairs) { hg.setAttribute('position', new THREE.BufferAttribute(hp, 3)); const l = new THREE.LineSegments(hg, new THREE.LineBasicMaterial({ color: '#ffb861', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })); l.frustumCulled = false; g.add(l); }
  o.mat = m; o.path = (fn, roll = 0) => { const pts = [...Array(seg + 1)].map((_, i) => fn(i / seg)); o.shape((u, v) => { const i = Math.round(u * seg); p.set(...pts[i]); q.set(...pts[Math.min(seg, i + 1)]); T.set(...pts[Math.max(0, i - 1)]); q.sub(T).normalize(); A.crossVectors(q, Math.abs(q.z) > 0.9 ? V(1, 0, 0) : V(0, 0, 1)).normalize(); B.crossVectors(q, A); const a = v * Math.PI * 2, k = r * (0.5 + 0.56 * Math.sqrt(Math.abs(Math.cos((a * 3) / 2 + (u * tw) / 2 + roll))) + 0.025 * Math.sin(a * 12 - u * tw * 2)); return [p.x + (A.x * Math.cos(a) + B.x * Math.sin(a)) * k, p.y + (A.y * Math.cos(a) + B.y * Math.sin(a)) * k, p.z + (A.z * Math.cos(a) + B.z * Math.sin(a)) * k, v, u * 30]; });
    for (let i = 0; i < hairs; i++) { const k = 1 + Math.floor(hs(i, 1) * (seg - 2)), a = hs(i, 2) * 6.283, l = r * (0.25 + 0.9 * hs(i, 3) ** 2); p.set(...pts[k]); q.set(...pts[k + 1]).sub(p).normalize(); A.crossVectors(q, Math.abs(q.z) > 0.9 ? V(1, 0, 0) : V(0, 0, 1)).normalize(); B.crossVectors(q, A); let x0 = r * 0.9, y0 = 0; for (let s = 0; s < 3; s++) { const s1 = (s + 1) / 3, x1 = r * 0.9 + l * s1 ** 0.8, y1 = l * 1.1 * s1 * s1 * (hs(i, 4) - 0.4) * 2; [[x0, y0], [x1, y1]].forEach(([x, y], e) => { const b = a + (y / r) * 0.35; hp.set([p.x + (A.x * Math.cos(b) + B.x * Math.sin(b)) * x + q.x * y, p.y + (A.y * Math.cos(b) + B.y * Math.sin(b)) * x + q.y * y, p.z + (A.z * Math.cos(b) + B.z * Math.sin(b)) * x + q.z * y], (i * 6 + s * 2 + e) * 3); }); x0 = x1; y0 = y1; } } if (hairs) hg.attributes.position.needsUpdate = true; };
  return o;
}

const FLAME = () => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 128, 256); q.globalCompositeOperation = 'lighter'; for (const [y, rx, ry, k] of [[150, 90, 150, 'rgba(255,120,30,.55)'], [165, 40, 80, 'rgba(255,170,70,.8)'], [172, 18, 46, 'rgba(255,240,200,1)']]) { q.save(); q.translate(64, y); q.scale(rx, ry); const l = q.createRadialGradient(0, 0, 0, 0, 0, 1); l.addColorStop(0, k); l.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = l; q.fillRect(-2, -2, 4, 4); q.restore(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
let flameMap;

// lantern with a flame inside and a halo in the water; frame(t, power)
export async function lantern(g, { x = 0, y = 0, z = 0, size = 0.5, power = 5, far = 7, shadow = false, light = true, halo = 1, view = 1, color = '#ffa64a' } = {}) {
  const o = new THREE.Group(); o.position.set(x, y, z); g.add(o); await R.put(o, 'wooden_lantern_01', { size });
  const l = light && R.lamp(o, 0, size * 0.42, 0, { color, power, far, shadow }), f = R.bills(o, 3, { glow: true }), pm = new THREE.MeshBasicMaterial({ map: (flameMap ??= FLAME()), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, color: 0 }), K = size / 0.4;
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.105 * K, 0.19 * K), pm); p.position.set(0.079 * K * Math.sin((i * Math.PI) / 2), 0.165 * K, 0.079 * K * Math.cos((i * Math.PI) / 2)); p.rotation.y = (i * Math.PI) / 2; o.add(p); }
  return Object.assign((t, k = 1) => { const w = 0.9 + 0.06 * Math.sin(t * 9 + x * 3) + 0.05 * Math.sin(t * 15 + x); if (l) l.intensity = power * k * w; pm.color.setRGB(4.6 * k * w, 3.6 * k * w, 2.9 * k * w); [[0.2, 1, [9, 4.6, 1.5]], [0.8, 0.22 * halo, [2.6, 1.15, 0.3]], [3.2, 0.055 * halo, [1.6, 0.62, 0.14]]].forEach(([s, a, c], i) => { f.P.set([0, size * 0.42, i ? 0 : 0], i * 3); f.D.set([size * s * view, a * k * w, 0, 0], i * 4); f.K.set(c, i * 3); }); f.up(); }, { o, l });
}

export const stoneChunk = (k) => { const e = new THREE.IcosahedronGeometry(0.078, 9), p = e.attributes.position, u = e.attributes.uv, d = [...Array(11)].map((_, i) => [V(hs(i, k + 1) - 0.5, hs(i, k + 5) - 0.5, hs(i, k + 9) - 0.5).normalize(), 0.052 + 0.02 * hs(i, k + 13)]), v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [n, l] of d) { const q = v.dot(n) - l; if (q > 0) v.addScaledVector(n, -q * 0.94); } v.multiplyScalar(1 + 0.09 * (R.fbm(v.x * 60 + v.z * 40 + k * 9, v.y * 60 - v.z * 30, 4) - 0.5)); p.setXYZ(i, v.x, v.y, v.z); u.setXY(i, v.x + v.z * 0.6, v.y + v.z * 0.3); } e.computeVertexNormals(); return e; };

// a smooth pool of light standing far off, free of steps; at = [x, y, z], size in metres
export function pool(g, { at = [0, 0, -8], size = 10, color = '#ffa844', power = 0.8 } = {}) { const m = shader(`void main(){float d=length(vu-.5)*2.;float e=exp(-d*d*5.)*smoothstep(1.,.7,d)+.35*exp(-d*d*26.);gl_FragColor=vec4(c0*e+(h2(gl_FragCoord.xy)-.5)*.004*e,1.);}`, { c0: { value: C(color, power) } }, { transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), o = mesh(g, new THREE.PlaneGeometry(size, size), m); o.position.set(...at); return o; }

// a great iron wheel hung with n lanterns; frame(t, how many are alight)
export async function wheel(g, { r = 5, n = 24, view = 1, size = 1.15, lights = 4, power = 13 } = {}) {
  const o = new THREE.Group(), K = r / 5; g.add(o); const metal = await R.scan('rusty_metal_02', 0.6, { color: '#4a5558' }), T = (q, k) => R.add(o, new THREE.TorusGeometry(q * K, k * K, 20, 260), metal); T(5, 0.13); T(5.42, 0.05); T(4.3, 0.045);
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * 6.2832, b = R.add(o, new THREE.BoxGeometry((i % 2 ? 0.05 : 0.1) * K, (i % 2 ? 0.34 : 1.1) * K, 0.08 * K), metal, 4.86 * K * Math.cos(a), 4.86 * K * Math.sin(a), 0); b.rotation.z = a - Math.PI / 2; }
  const L = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI * 2; L.push([a, await lantern(o, { x: r * Math.cos(a), y: r * Math.sin(a) - 0.6 * K, z: 0.3 * K, size: size * K, light: false, halo: 1.3, view })]); }
  const G = [...Array(lights)].map((_, i) => { const a = (i / lights) * 6.283 + 0.6; return R.lamp(o, 0.92 * r * Math.cos(a), 0.92 * r * Math.sin(a), 1.2 * K, { color: '#ffa850', power: 0, far: 6 * Math.max(1, K) }); });
  return Object.assign((t, k = n, tilt) => { L.forEach(([, f], i) => { f(t, clamp((k - i) * 0.7)); if (tilt !== undefined) f.o.rotation.x = tilt; }); G.forEach((l) => (l.intensity = power * clamp(k / n))); }, { o });
}
