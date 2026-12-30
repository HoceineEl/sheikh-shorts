import { THREE, W, H } from './base.js';
const QUAD = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export function cinema(renderer, scene) {
  const w = W, h = H, hw = W >> 1, hh = H >> 1, F = { type: THREE.HalfFloatType };
  const depth = new THREE.DepthTexture(w, h, THREE.FloatType), beauty = new THREE.WebGLRenderTarget(w, h, { ...F, samples: 4, depthTexture: depth });
  const raw = new THREE.WebGLRenderTarget(hw, hh), soft = new THREE.WebGLRenderTarget(hw, hh), aoT = new THREE.WebGLRenderTarget(hw, hh), g1 = new THREE.WebGLRenderTarget(w >> 2, h >> 2, F), g2 = new THREE.WebGLRenderTarget(w >> 2, h >> 2, F), dofT = new THREE.WebGLRenderTarget(w, h, F);
  const pass = (fragmentShader, uniforms, extra = {}) => { const sc = new THREE.Scene(), m = new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); return { sc, u: m.uniforms }; };
  const inv = new THREE.Matrix4(), proj = new THREE.Matrix4(), I = { value: inv }, D = { value: depth }, focus = { value: 10 }, ap = { value: 1 }, time = { value: 0 };
  const ao = pass(`varying vec2 vUv; uniform sampler2D d; uniform mat4 inv, proj; uniform vec2 px;
    vec3 at(vec2 u){ vec4 p = inv * vec4(vec3(u, texture2D(d, u).r) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ float z = texture2D(d, vUv).r; if (z > 0.99999) { gl_FragColor = vec4(1.0); return; }
      vec3 p = at(vUv), r = at(vUv + vec2(px.x, 0.0)) - p, l = p - at(vUv - vec2(px.x, 0.0)), t = at(vUv + vec2(0.0, px.y)) - p, b = p - at(vUv - vec2(0.0, px.y));
      vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b)); float turn = hash(gl_FragCoord.xy) * 6.283, sum = 0.0;
      for (int i = 0; i < 28; i++) { float k = (float(i) + 0.5) / 28.0, a = float(i) * 2.39996 + turn, R = i % 2 == 0 ? 0.2 : 0.62; float up = 1.0 - k * 0.92; vec3 q = vec3(cos(a) * sqrt(1.0 - up * up), sin(a) * sqrt(1.0 - up * up), up);
        vec3 tx = normalize(abs(n.y) < 0.9 ? cross(n, vec3(0.0, 1.0, 0.0)) : cross(n, vec3(1.0, 0.0, 0.0))), ty = cross(n, tx); vec3 s = p + n * 0.012 + (tx * q.x + ty * q.y + n * q.z) * R * (0.25 + 0.75 * hash(vec2(k, turn)));
        vec4 c = proj * vec4(s, 1.0); vec2 u = c.xy / c.w * 0.5 + 0.5; float zz = at(u).z, gap = zz - s.z; sum += step(0.012, gap) * smoothstep(0.0, 1.0, R * 1.6 / max(abs(p.z - zz), 0.001)); }
      gl_FragColor = vec4(vec3(1.0 - sum / 28.0), 1.0); }`, { d: { value: depth }, inv: { value: inv }, proj: { value: proj }, px: { value: new THREE.Vector2(1 / hw, 1 / hh) } });
const BLUR = (last) => `varying vec2 vUv; uniform sampler2D a, d; uniform vec2 dir; uniform mat4 inv; float z(vec2 u){ vec4 p = inv * vec4(vec3(u, texture2D(d, u).r) * 2.0 - 1.0, 1.0); return p.z / p.w; }
    void main(){ float c = z(vUv), s = 0.0, w = 0.0; for (int i = -5; i <= 5; i++) { vec2 u = vUv + dir * float(i); float k = exp(-float(i * i) * 0.06) * exp(-abs(z(u) - c) * 9.0); s += texture2D(a, u).r * k; w += k; } float o = s / w; ${last ? 'gl_FragColor = vec4(vec3(pow(clamp(o * 1.12, 0.0, 1.0), 1.5)), 1.0);' : 'gl_FragColor = vec4(vec3(o), 1.0);'} }`;
  const b1 = pass(BLUR(false), { a: { value: raw.texture }, d: D, inv: I, dir: { value: new THREE.Vector2(1.5 / hw, 0) } }), b2 = pass(BLUR(true), { a: { value: soft.texture }, d: D, inv: I, dir: { value: new THREE.Vector2(0, 1.5 / hh) } });
  const lit = `texture2D(c, U).rgb * mix(vec3(0.3, 0.24, 0.3), vec3(1.0), texture2D(o, U).r)`.replace(/U/g, 'u');
  const dof = pass(`varying vec2 vUv; uniform sampler2D c, d, o; uniform mat4 inv; uniform float focus, ap; const vec2 px = vec2(${(1 / W).toFixed(8)}, ${(1 / H).toFixed(8)});
    float z(vec2 u){ vec4 p = inv * vec4(vec3(u, texture2D(d, u).r) * 2.0 - 1.0, 1.0); return min(-p.z / p.w, 60.0); } float coc(float q){ return clamp((abs(q - focus) - 0.9) / q * 26.0 * ap, 0.0, 15.0); } vec3 L(vec2 u){ return min(${lit}, vec3(6.0)); }
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ float zc = z(vUv), cc = coc(zc), n = 1.0; vec3 s = L(vUv); float turn = hash(gl_FragCoord.xy) * 0.8; for (int i = 1; i < 52; i++) { float r = sqrt(float(i) / 52.0) * 15.0, a = float(i) * 2.39996 + turn; vec2 u = clamp(vUv + vec2(cos(a), sin(a)) * r * px, 0.001, 0.999); float q = z(u), k = coc(q); if (q > zc) k = min(k, cc * 2.0); float m = smoothstep(r - 0.6, r + 0.6, k); s += mix(s / n, L(u), m); n += 1.0; } gl_FragColor = vec4(s / n, 1.0); }`, { c: { value: beauty.texture }, d: D, o: { value: aoT.texture }, inv: I, focus, ap });
  const gb = (src, x, y, bright) => pass(`varying vec2 vUv; uniform sampler2D a; void main(){ vec3 s = vec3(0.0); float w = 0.0; for (int i = -9; i <= 9; i++) { float k = exp(-float(i * i) * 0.028); vec3 q = texture2D(a, vUv + vec2(${x}, ${y}) * float(i)).rgb; ${bright ? 'q = min(max(q - 0.85, 0.0), 2.5);' : ''} s += q * k; w += k; } gl_FragColor = vec4(s / w, 1.0); }`, { a: { value: src.texture } });
  const h1 = gb(dofT, (5 / W).toFixed(7), '0.0', true), h2 = gb(g1, '0.0', (5 / H).toFixed(7), false);
  const last = pass(`varying vec2 vUv; uniform sampler2D a, g; uniform float time; float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + time) * 43758.5453); }
    void main(){ vec3 c = texture2D(a, vUv).rgb + texture2D(g, vUv).rgb * 0.42; float v = length((vUv - vec2(0.5, 0.56)) * vec2(0.8, 0.9)); c *= 1.0 - smoothstep(0.35, 0.85, v) * 0.42; gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    vec3 q = gl_FragColor.rgb; float y = dot(q, vec3(0.3, 0.59, 0.11)); q = mix(vec3(y), q, 1.06); q = mix(q, q * q * (3.0 - 2.0 * q), 0.22); q += (1.0 - y) * vec3(0.010, 0.002, 0.012) + (hash(gl_FragCoord.xy) - 0.5) * 0.022; gl_FragColor.rgb = q; }`, { a: { value: dofT.texture }, g: { value: g2.texture }, time }, { toneMapped: true });
  const flat = new THREE.Camera(), go = (t, p) => { renderer.setRenderTarget(t); renderer.render(p.sc, flat); };
  return (camera, dist, aperture, t) => { focus.value = dist; ap.value = aperture; time.value = (Math.round(t * 30) % 97) * 1.37; renderer.setRenderTarget(beauty); renderer.render(scene, camera); inv.copy(camera.projectionMatrixInverse); proj.copy(camera.projectionMatrix); go(raw, ao); go(soft, b1); go(aoT, b2); go(dofT, dof); go(g1, h1); go(g2, h2); go(null, last); };
}
const NOISE = `float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb(vec3 p){ return n3(p) * 0.5 + n3(p * 2.1 + 3.0) * 0.27 + n3(p * 4.3 + 7.0) * 0.15 + n3(p * 9.1) * 0.08; }`;
export function surface(m, { scale = 3, tone = 0.3, bump = 0.03, stretch = [1, 1, 1] } = {}) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSurf;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurf = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vSurf;\n${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 sp = vSurf * ${scale.toFixed(2)} * vec3(${stretch.map((x) => x.toFixed(2)).join()}); float sn = fb(sp), sl = n3(sp * 0.23 + 5.0); diffuseColor.rgb *= 1.0 + ${tone.toFixed(3)} * ((sn - 0.5) * 1.5 + (sl - 0.5) * 0.8);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (sn - 0.5) * 0.35, 0.05, 1.0);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ float hh = (sn + n3(sp * 14.0) * 0.12) * ${bump.toFixed(4)}; vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float dt = dot(px, r1); vec3 gr = sign(dt) * (dFdx(hh) * r1 + dFdy(hh) * r2); normal = normalize(abs(dt) * normal - gr); }`);
  };
  m.customProgramCacheKey = () => `s${scale}-${tone}-${bump}-${stretch}`; return m;
}
export function motes(p, n = 70, box = [5, 5, 6], size = 0.035, color = 0xfff0cc) { const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.55, depthWrite: false })); m.frustumCulled = false; p.add(m); const s = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }; return (t) => { for (let i = 0; i < n; i++) { a[i * 3] = (((s(i, 1) + t * 0.012 * (s(i, 4) - 0.3)) % 1 + 1) % 1 - 0.5) * box[0] + Math.sin(t * 0.7 + i) * 0.1; a[i * 3 + 1] = ((s(i, 2) + t * 0.018 * (0.4 + s(i, 5))) % 1) * box[1]; a[i * 3 + 2] = (s(i, 3) - 0.5) * box[2]; } g.attributes.position.needsUpdate = true; }; }
