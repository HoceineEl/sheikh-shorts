/* deep style: dark stone, steps, jars and honey, balances, a chest, a rope net, burning cloth, smoke, water, a pocket of air */
import * as R from '../real.js';
import * as D from './deep.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { THREE, mix, clamp } from '../base.js';
import { block, hs } from './stone.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S = R.smooth;
const N3 = 'float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}float q3(vec3 p){return n3(p)*.55+n3(p*2.17+7.)*.3+n3(p*4.6+3.)*.15;}';

// dark stone with no seams (triplanar photo, own bump) and a gold fissure that runs across it: m.u.reveal 0..1, m.u.glow
export async function blackStone({ scan = 'rock_face_03', color = '#3a4246', rep = 1.4, crack = 0, rough = 0.62, bump = 1, plane = [0.86, 0.5, 0.1], run = [-0.5, 0.86, 0], off = 0, gold = '#ffa322' } = {}) {
  const map = await R.tex(`/assets/t/${scan}_diff.jpg`, true, 1), m = new THREE.MeshPhysicalMaterial({ map, color, roughness: rough, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.35 });
  const u = { reveal: { value: 0 }, glow: { value: 0 }, wid: { value: crack }, rep: { value: rep }, off: { value: off }, gold: { value: new THREE.Color(gold) }, pn: { value: V(...plane).normalize() }, rn: { value: V(...run).normalize() }, bmp: { value: bump } };
  m.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP,vTP,vTN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;vTP=position;vTN=normal;\n#ifdef USE_INSTANCING\nvTP+=instanceMatrix[3].xyz*.37;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', `#include <map_pars_fragment>\nvarying vec3 vOP,vTP,vTN;uniform float reveal,glow,wid,rep,off,bmp;uniform vec3 gold,pn,rn;\n${N3}
vec3 tri(vec3 p){vec3 w=pow(abs(normalize(vTN)),vec3(4.));w/=w.x+w.y+w.z;return texture2D(map,p.zy).rgb*w.x+texture2D(map,p.xz).rgb*w.y+texture2D(map,p.xy).rgb*w.z;}
float gCore=0.,gEdge=0.,gH=0.;
void fissure(){if(wid<=0.)return;vec3 p=vOP;vec3 q=p+.16*(vec3(q3(p*3.1),q3(p*3.1+9.),q3(p*3.1+21.))-.5);float d=abs(dot(q,pn)-off+.07*(n3(q*9.)-.5)+.03*(n3(q*26.)-.5)+.012*(n3(q*70.)-.5));
float along=dot(p,rn);float front=mix(-.66,.66,reveal);float vis=smoothstep(front,front-.08,along)*step(.001,reveal);float w=wid*(.25+1.6*n3(q*5.5));
float b=abs(dot(q,normalize(cross(pn,rn)+pn*.35))-off*.5+.08*(n3(q*11.)-.5)+.03*(n3(q*31.)-.5));float bk=smoothstep(.48,.72,n3(p*3.7+4.))*smoothstep(.34,.05,d);
float c1=1.-smoothstep(w*.45,w,d),c2=(1.-smoothstep(w*.18,w*.42,b))*bk;float e1=1.-smoothstep(w,w*4.5,d),e2=(1.-smoothstep(w*.4,w*2.,b))*bk;
gCore=max(c1,c2)*vis;gEdge=max(e1,e2)*mix(.35,1.,vis);gH=-gEdge;}`)
      .replace('#include <map_fragment>', `fissure();vec3 tx=tri(vTP*rep),tx2=tri(vTP*rep*3.7+.31);float lum=dot(tx,vec3(.3,.6,.1)),l2=dot(tx2,vec3(.3,.6,.1));float mott=q3(vTP*rep*2.3);
diffuseColor.rgb*=(.25+1.9*lum)*(.55+.9*l2)*(.65+.75*mott);diffuseColor.rgb*=1.-.82*gEdge;diffuseColor.rgb=mix(diffuseColor.rgb,gold*.35,gCore);gH+=(lum*.9+l2*.5+q3(vTP*rep*6.)*.8+n3(vTP*rep*28.)*.25)*.55;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor*(.75+.6*n3(vTP*rep*9.)),.28,gCore);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=gCore*.85;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{float hh=gH*bmp*.011/rep;vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2));}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gold*glow*(gCore*(.5+2.2*pow(n3(vOP*90.),2.)+1.2*n3(vOP*14.))+gEdge*gEdge*.07*step(.001,reveal));');
  };
  m.customProgramCacheKey = () => 'p-stone';
  return m;
}

// a broken rock about one unit across: flat split faces, worn edges, grain; flat squashes it, base gives it a flat foot
export function boulder(seed = 1, detail = 56, { flat = 1, base = -1, jag = 1, cuts: nc = 16, strata = 0 } = {}) {
  let e = new THREE.IcosahedronGeometry(0.5, detail); e.deleteAttribute('normal'); e = mergeVertices(e);
  const p = e.attributes.position, v = V(), cuts = [...Array(nc)].map((_, i) => [V(hs(i, seed + 1) - 0.5, hs(i, seed + 5) - 0.5, hs(i, seed + 9) - 0.5).normalize(), 0.36 + 0.14 * hs(i, seed + 13)]);
  const f = (x, y, z) => (R.fbm(x + z * 0.71 + seed, y - z * 0.43, 4) + R.fbm(y * 1.1 - x * 0.37, z + x * 0.53 + seed * 2, 4)) / 2 - 0.47;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    for (const [n, l] of cuts) { const q = v.dot(n) - l; if (q > 0) v.addScaledVector(n, -q * 0.92); }
    v.multiplyScalar(1 + jag * (0.3 * f(v.x * 3.4, v.y * 3.4, v.z * 3.4) + 0.075 * f(v.x * 13, v.y * 13, v.z * 13) + 0.022 * f(v.x * 46, v.y * 46, v.z * 46)));
    if (strata) { const w = v.y * 13 + 2.5 * R.fbm(v.x * 3, v.z * 3, 3), k = 1 - strata * (S(0.8, 0.98, Math.abs(Math.sin(w))) * R.fbm(v.x * 6 + v.z * 5, w * 0.4, 3)); v.x *= k; v.z *= k; }
    v.y *= flat; if (v.y < base) v.y = base + (v.y - base) * 0.12;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  e.computeVertexNormals(); e.computeBoundingBox(); return e;
}
// a mesh of one boulder standing on y, `size` metres across; returns the mesh (its material in o.material)
export function stand(g, geo, mat, x, y, z, size, ry = 0, sink = 0.04) { const o = R.add(g, geo, mat, x, y - (geo.boundingBox.min.y + sink) * size, z); o.scale.setScalar(size); o.rotation.y = ry; return o; }

// quarry benches: walls of sawn blocks stepping back and up on both sides and across the far end
export function quarry(g, mat, { inner = 5, benches = 4, h = 1.5, z = [-34, 8], back = -34, seed = 3, sides = [-1, 1] } = {}) {
  const geo = [0, 1, 2, 3].map((k) => block(1.9, h, 2.1, seed + k, 0.07, [14, 12, 16])), put = (x, y, zz, ry, i) => { const o = R.add(g, geo[i % 4], mat, x, y, zz); o.rotation.y = ry; o.scale.set(0.9 + 0.35 * hs(i, 2), 0.7 + 0.6 * hs(i, 3) ** 2, 0.98 + 0.1 * hs(i, 4)); o.rotation.z = (hs(i, 5) - 0.5) * 0.045; };
  let i = seed * 31;
  for (let k = 0; k < benches; k++) {
    const x = inner + k * 1.9, top = h * (k + 0.5) - 0.1;
    for (let zz = z[0]; zz < z[1]; zz += 2.15) for (const s of sides) { i++; put(s * (x + 0.35 * hs(i, 7)), top + 0.06 * (hs(i, 8) - 0.5), zz + (k % 2) * 1.05, (hs(i, 9) - 0.5) * 0.1, i); }
    if (back !== null) for (let xx = -inner - benches * 1.9; xx <= inner + benches * 1.9; xx += 2.2) { i++; put(xx + (k % 2), top, back - k * 1.9 - 0.3 * hs(i, 7), Math.PI / 2, i); }
  }
}
// a flight of sawn steps climbing toward -z; returns the height under any z
export function steps(g, mat, { n = 30, w = 2.4, rise = 0.17, run = 0.46, z0 = 0, x = 0, seed = 7 } = {}) {
  const geo = [0, 1, 2].map((k) => block(w, 1, run + 0.05, seed + k, 0.022, [40, 6, 10]));
  for (let i = 0; i < n; i++) { const y = (i + 1) * rise, o = R.add(g, geo[i % 3], mat, x + 0.05 * (hs(i, seed) - 0.5), y - 0.5, z0 - (i + 0.5) * run); o.rotation.y = (hs(i, seed + 1) - 0.5) * 0.04; }
  return (z) => clamp((z0 - z) / run + 0.5, 0, n) * rise;
}

// a weight pressing into a person's upper back: a hollow under it, folds dragged toward it. set = press(m), then set(0..1) before m.pose.
// at = the contact point in m.up, n = the way out of the cloth there
export function press(m, { at = [-0.1, 0.5, -0.12], n = [0, 0.5, -0.87], depth = 0.05 } = {}) {
  let k = 0; const N = V(...n).normalize(), T = V(0, -N.z, N.y);
  for (const i of [0, 3, 4]) { const o = m.up.children[i]; if (o?.shape) o.warp = (q) => {
    const dx = q[0] - at[0], dy = q[1] - at[1], dz = q[2] - at[2], d = Math.hypot(dx, dy, dz), ang = Math.atan2(dx * T.x + dy * T.y + dz * T.z, dx);
    if (d > 0.34) return q;
    const hole = Math.exp(-((d / 0.095) ** 4)), ridge = Math.exp(-(((d - 0.13) / 0.028) ** 2)), fold = Math.pow(0.5 + 0.5 * Math.sin(ang * 13 + 4 * R.fbm(q[0] * 14, q[1] * 14, 3)), 4) * Math.exp(-(((d - 0.18) / 0.08) ** 2));
    const e = k * (-depth * hole + 0.013 * ridge + 0.017 * fold), r = [...q]; r[0] += N.x * e; r[1] += N.y * e; r[2] += N.z * e; return r; }; }
  return (v) => { k = v; };
}

// lifts a person's hem above the ankles and gives him ankles, so sandals read in a close shot
export function ankles(m, { hem = 0.17, color = '#8a5c44' } = {}) {
  m.skirt.warp = (q) => { if (q[1] >= 0.5) return q; const r = [...q]; r[1] = 0.5 - (0.5 - q[1]) * ((0.5 - hem) / 0.43); return r; };
  const sk = R.skin(color);
  for (const f of m.feet) { const a = R.add(f, new THREE.CylinderGeometry(0.05, 0.034, 0.3, 28, 8, true), sk, 0, 0.2, -0.02); a.rotation.x = 0.04; }
}

// a shuttered window set in a wall; faces +z of its group. frame(open 0..1, t): cold glare behind, slats, iron, a pool on the ground
const GLARE = () => new THREE.ShaderMaterial({ uniforms: { k: { value: 0 }, t: { value: 0 } }, toneMapped: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k,t;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=u-.5;float c=exp(-dot(p*vec2(3.4,2.6),p*vec2(3.4,2.6)));float s=.75+.35*n(u*vec2(5.,3.)+vec2(0.,t*.9))+.12*n(u*18.-t*2.);vec3 col=mix(vec3(.2,.42,.8),vec3(.82,.92,1.),c)*(.25+2.9*c)*s;gl_FragColor=vec4(col*k,1.);}' });
const POOL = () => new THREE.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'varying vec2 u;varying vec3 w;uniform float k;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float x=u.x,z=(u.y-.5)*2.;float e=exp(-z*z*(6.-3.*x))*smoothstep(0.,.18,x)*(1.-smoothstep(.45,1.,x));float wet=pow(n(w.xz*3.)*.65+n(w.xz*11.)*.35,3.)*1.3+.22;gl_FragColor=vec4(vec3(.36,.56,.95)*e*wet*k*.48,1.);}' });
const BEAM = () => new THREE.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k;void main(){float e=pow(1.-u.x,1.6)*smoothstep(0.,.3,u.y)*smoothstep(1.,.7,u.y);gl_FragColor=vec4(vec3(.36,.54,.92)*e*k*.045,1.);}' });
export function shutterWindow(g, { wood, iron, stone }, { x = 0, y = 1.1, z = 0, ry = 0, w = 0.74, h = 1.08, seed = 1, reach = 1.9, light = 0, pool = true, floor = 0 } = {}) {
  const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o);
  const gm = GLARE(), pane = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.16, h + 0.16), gm); pane.position.set(0, h / 2, -0.14); o.add(pane);
  for (let i = -1; i <= 1; i++) R.add(o, new THREE.CylinderGeometry(0.011, 0.011, h, 10), iron, i * w * 0.24, h / 2, -0.07);
  for (const [bw, bh, bd, bx, by] of [[w + 0.3, 0.1, 0.2, 0, -0.05], [w + 0.24, 0.12, 0.13, 0, h + 0.06], [0.1, h, 0.11, -w / 2 - 0.05, h / 2], [0.1, h, 0.11, w / 2 + 0.05, h / 2]]) R.add(o, block(bw, bh, bd, (seed + Math.round(bx * 9)) % 5 + 2, 0.012, [18, 6, 6]), stone, bx, by, 0.02);
  const leaves = [-1, 1].map((s) => {
    const q = new THREE.Group(); q.position.set((s * w) / 2, 0, 0.085); o.add(q); const lw = w / 2 - 0.004, c = -s * lw / 2;
    for (const px of [-s * 0.028, -s * (lw - 0.028)]) R.add(q, block(0.052, h - 0.02, 0.042, seed + 1, 0.006, [4, 20, 4]), wood, px, h / 2, 0);
    for (const py of [0.04, h * 0.52, h - 0.045]) R.add(q, block(lw - 0.09, 0.07, 0.04, seed + 2, 0.006, [12, 4, 4]), wood, c, py, 0);
    for (let i = 0; i < 13; i++) { const py = 0.11 + (i + (i > 5 ? 0.45 : 0)) * ((h - 0.2) / 13.4); const sl = R.add(q, block(lw - 0.095, 0.064, 0.012, (seed + i) % 5, 0.004, [10, 4, 2]), wood, c, py, 0); sl.rotation.x = -0.62; }
    for (const py of [0.2, h - 0.2]) { R.box(q, lw * 0.62, 0.028, 0.008, iron, -s * lw * 0.31, py, 0.025); for (let i = 0; i < 3; i++) R.add(q, new THREE.SphereGeometry(0.009, 10, 8), iron, -s * (0.035 + i * lw * 0.22), py, 0.031); }
    const ring = R.add(q, new THREE.TorusGeometry(0.03, 0.0055, 10, 24), iron, -s * (lw - 0.045), h * 0.47, 0.034); ring.rotation.x = 0.15;
    return { q, s };
  });
  const bm = BEAM(); if (pool) for (const dz of [0]) { const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute([dz, h, 0.02, dz, 0.05, 0.02, dz * 1.6, floor - y + 0.03, reach * 0.95, dz * 1.6, floor - y + 0.03, reach * 0.3], 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 1, 1], 2)); e.setIndex([0, 1, 2, 0, 2, 3]); const o2 = new THREE.Mesh(e, bm); o2.frustumCulled = false; o.add(o2); }
  const halo = R.bills(o, 1, { glow: true, color: '#8fb2ee' }); halo.P.set([0, h / 2, 0.16], 0);
  const pm = POOL(); if (pool) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(reach * 1.25, w * 2.3).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), pm); pl.position.set(0, floor - y + 0.022, reach * 0.62); o.add(pl); }
  const l = light ? R.lamp(o, 0, h * 0.5, 0.45, { color: '#b9d4ff', power: 0, far: 4.2 }) : null;
  return Object.assign((open, t = 0, gain = 1, shut = 0.045) => {
    const v = clamp(open), a = v * v * (3 - 2 * v) * 2.93, k = S(0, 0.45, v);
    leaves.forEach(({ q, s }) => { q.rotation.y = s * a; });
    gm.uniforms.k.value = shut + gain * k * (0.95 + 0.06 * Math.sin(t * 13 + seed * 5)); gm.uniforms.t.value = t + seed * 7; pm.uniforms.k.value = k * gain; bm.uniforms.k.value = k * gain; halo.D.set([w * 1.9, 0.12 * k * gain, 0, 0], 0); halo.up(); if (l) l.intensity = light * k * gain;
  }, { o });
}

// a clay-lipped glass jar with twine at the neck; frame(level 0..1, glow, t, surface bump)
const JAR = [[0.001, 0], [0.043, 0.001], [0.056, 0.006], [0.061, 0.018], [0.062, 0.1], [0.06, 0.117], [0.05, 0.132], [0.041, 0.141], [0.039, 0.152], [0.044, 0.158], [0.0445, 0.163], [0.04, 0.166]];
const inner = (y) => { let i = 0; while (i < JAR.length - 2 && y > JAR[i + 1][1]) i++; const a = JAR[i], b = JAR[i + 1]; return mix(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1] || 1))) - 0.0036; };
export const jarLevel = (k) => mix(0.0085, 0.126, clamp(k));
const honeyMat = () => {
  const m = new THREE.MeshPhysicalMaterial({ color: '#3d2200', roughness: 0.22, metalness: 0, emissive: '#ffffff', emissiveIntensity: 1, clearcoat: 0.6, clearcoatRoughness: 0.28, ior: 1.5 });
  const u = { hg: { value: 1 }, ht: { value: 0 } }; m.u = u;
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vH;uniform float hg,ht;\n${N3}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float f=abs(dot(normalize(normal),normalize(vViewPosition)));float sw=q3(vec3(vH.x*55.,vH.y*30.-ht*.12,vH.z*55.));float bub=smoothstep(.83,.9,n3(vH*420.));vec3 deep=vec3(.075,.017,.0),mid=vec3(.4,.15,.0),hi=vec3(1.0,.52,.008);vec3 c=mix(mid,deep,smoothstep(.55,1.,f)*(.45+.6*sw));c=mix(c,hi,pow(1.-f,2.2));c+=hi*.55*pow(smoothstep(.55,.95,sw),3.)+hi*bub*.18;c*=1.+max(hg-.85,0.)*1.6*exp(-pow((vH.y-.052)/.042,2.))*smoothstep(.35,1.,f);totalEmissiveRadiance=c*hg;}'); };
  m.customProgramCacheKey = () => 'p-honey'; return m;
};
const glassMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { k: { value: 1 } }, vertexShader: 'varying vec3 n,vp,op;void main(){op=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);vp=-q.xyz;gl_Position=projectionMatrix*q;}', fragmentShader: `varying vec3 n,vp,op;uniform float k;${N3}void main(){vec3 N=normalize(n),V=normalize(vp);float f=1.-abs(dot(N,V));vec3 c=vec3(.25,.55,.62)*(pow(f,3.)*.75+.012);vec3 r=reflect(-V,N);float band=smoothstep(.008,.03,op.y)*(1.-smoothstep(.085,.122,op.y))*(.7+.5*n3(op*vec3(30.,90.,30.)));c+=vec3(.75,.92,1.)*(exp(-pow((N.x+.72)/.045,2.))*.34+exp(-pow((N.x+.55)/.018,2.))*.16+exp(-pow((N.x-.8)/.025,2.))*.2)*band;c+=vec3(.4,.55,.6)*smoothstep(.75,.92,n3(op*260.))*.035;gl_FragColor=vec4(c*k,1.);}` });
export async function honeyJar(g, { x = 0, y = 0, z = 0, s = 1 } = {}) {
  const o = new THREE.Group(); o.position.set(x, y, z); o.scale.setScalar(s); g.add(o);
  const hm = honeyMat(), sm = honeyMat(), body = R.loft(o, 60, 90, hm, { shadow: true }), surf = R.loft(o, 24, 90, sm, { open: true, shadow: false });
  const glass = R.add(o, new THREE.LatheGeometry(JAR.map((p) => new THREE.Vector2(...p)), 128), glassMat()); glass.renderOrder = 3; glass.castShadow = false;
  const rim = new THREE.MeshPhysicalMaterial({ color: '#9fc8cc', roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.55 });
  for (const [r, t, yy] of [[0.0425, 0.0033, 0.164], [0.0575, 0.0022, 0.006]]) R.add(o, new THREE.TorusGeometry(r, t, 14, 96).rotateX(Math.PI / 2), rim, 0, yy, 0).castShadow = false;
  const twine = await R.fabric('#a88a58', 'rough_linen', 30);
  for (let i = 0; i < 5; i++) { const t = R.add(o, new THREE.TorusGeometry(0.0408 + 0.0005 * (i % 2), 0.0017, 10, 96).rotateX(Math.PI / 2), twine, 0, 0.1435 + i * 0.0032, 0); t.rotation.z = 0.02 * Math.sin(i * 7); }
  for (const s1 of [-1, 1]) { const c = new THREE.CatmullRomCurve3([V(0.01, 0.15, 0.041), V(0.01 + s1 * 0.012, 0.135, 0.052), V(0.008 + s1 * 0.017, 0.112, 0.064), V(0.01 + s1 * 0.02, 0.094, 0.065)]); R.add(o, new THREE.TubeGeometry(c, 24, 0.0013, 7), twine); }
  const light = R.lamp(o, 0, 0.05, -0.1, { color: '#ffa024', power: 0, far: 0.9 });
  const pane = D.pool(o, { at: [0, 0.07, -0.09], size: 0.34, color: '#ff9a1c', power: 0.16 });
  return Object.assign((k, glow = 1, t = 0, bump = 0) => {
    const top = jarLevel(k), R1 = inner(top);
    body.shape((u, v) => { const yy = mix(0.0045, top, u), a = v * Math.PI * 2, r = inner(yy) * (u === 0 ? 0.9 : 1); return [Math.cos(a) * r, yy, Math.sin(a) * r]; });
    surf.shape((u, v) => { const a = -v * Math.PI * 2, r = R1 * u; return [Math.cos(a) * r, top + 0.0022 * u ** 10 + bump * (0.009 * Math.exp(-((u / 0.22) ** 2)) + 0.0016 * Math.sin(u * 34 - t * 9) * (1 - u)) + 0.0005 * Math.sin(a * 3 + t) * u * (1 - u), Math.sin(a) * r]; });
    hm.u.hg.value = glow; hm.u.ht.value = t; sm.u.hg.value = glow * 0.78; sm.u.ht.value = t; light.intensity = 0.09 * glow * (0.35 + k); pane.material.uniforms.k.value = glow * (0.15 + k);
  }, { o, light, pane });
}
// honey on its way down: a heavy drop on a thinning thread, or a folding stream. frame({ drop: y of the drop's foot | null, thread, stream, from, to, t })
export function honeyFall(g, { x = 0, z = 0, from = 0.46 } = {}) {
  const hm = honeyMat(), drop = R.loft(g, 60, 40, hm), thread = R.loft(g, 160, 16, hm), coil = R.loft(g, 260, 10, hm);
  return ({ at = null, thin = 1, stream = 0, to = 0.02, t = 0, glow = 1.15 }) => {
    hm.u.hg.value = glow; hm.u.ht.value = t;
    drop.visible = at !== null; coil.visible = stream > 0.02; thread.visible = stream > 0.02 || (at !== null && thin > 0.02);
    if (at !== null) drop.shape((u, v) => { const a = v * Math.PI * 2, r = u < 0.34 ? 0.0105 * Math.sqrt(Math.max(0, 1 - ((0.34 - u) / 0.34) ** 2)) : 0.0012 + 0.0093 * (1 - (u - 0.34) / 0.66) ** 2.1; return [x + Math.cos(a) * r, at + u * 0.04, z + Math.sin(a) * r]; });
    const lo = stream > 0.02 ? to + 0.012 * stream : at === null ? from : at + 0.032, hi = from;
    if (thread.visible) thread.shape((u, v) => { const a = v * Math.PI * 2, y = mix(hi, Math.min(lo, hi), u), w = stream > 0.02 ? (0.0042 - 0.0018 * S(0, 1, u) + 0.0005 * Math.sin(y * 210 + t * 22)) * Math.min(1, stream * 1.5) : (0.0011 + 0.003 * u ** 6 + 0.002 * (1 - u) ** 3) * thin * (1 - 0.6 * Math.sin(u * Math.PI)), dx = 0.0022 * Math.sin(y * 31 - t * 2.4) * Math.sin(u * Math.PI) * (stream > 0.02 ? 1.4 : 0.4); return [x + dx + Math.cos(a) * w, y, z + Math.sin(a) * w]; });
    if (coil.visible) coil.shape((u, v) => { const a = v * Math.PI * 2, turn = u * 6.5 * Math.PI * 2 - t * 11, rr = 0.011 * u ** 0.6 * stream, w = 0.0024 * stream * (1 - 0.45 * u), cx = Math.cos(turn) * rr, cz = Math.sin(turn) * rr, cy = to + 0.005 * (1 - u) ** 1.5 * stream + 0.001; return [x + cx + Math.cos(a) * w * Math.cos(turn), cy + Math.sin(a) * w, z + cz + Math.cos(a) * w * Math.sin(turn)]; });
  };
}

// a bronze balance on a post (or hung from a chain with post = 0); set(tilt, t) keeps both pans level
export function balance(g, mat, { x = 0, y = 0, z = 0, ry = 0, h = 1.3, arm = 0.34, drop = 0.42, post = true, chain = 2.5 } = {}) {
  const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o);
  const add = (p, geo, px = 0, py = 0, pz = 0) => R.add(p, geo, mat, px, py, pz);
  if (post) { R.lathe(o, [[0.001, 0], [0.16, 0], [0.16, 0.025], [0.07, 0.05], [0.028, 0.1], [0.02, h * 0.5], [0.032, h * 0.52], [0.018, h * 0.56], [0.015, h], [0.028, h + 0.02], [0.012, h + 0.07], [0.001, h + 0.075]], mat, 0, 0, 0, 24); }
  else add(o, new THREE.CylinderGeometry(0.004, 0.004, chain, 6), 0, h + chain / 2, 0);
  const beam = new THREE.Group(); beam.position.y = h; o.add(beam);
  add(beam, new THREE.CylinderGeometry(0.009, 0.009, arm * 2, 10).rotateZ(Math.PI / 2)); add(beam, new THREE.SphereGeometry(0.025, 16, 10));
  const pans = [-1, 1].map((s) => { add(beam, new THREE.TorusGeometry(0.016, 0.005, 8, 18), s * arm, 0, 0); const p = new THREE.Group(); o.add(p);
    for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + 0.4, c = add(p, new THREE.CylinderGeometry(0.0028, 0.0028, Math.hypot(drop, 0.13), 5), Math.cos(a) * 0.065, -drop / 2, Math.sin(a) * 0.065); c.quaternion.setFromUnitVectors(V(0, 1, 0), V(-Math.cos(a) * 0.13, drop, -Math.sin(a) * 0.13).normalize()); }
    R.lathe(p, [[0.001, -0.012], [0.07, -0.006], [0.125, 0.018], [0.14, 0.032], [0.134, 0.036], [0.11, 0.02], [0.001, 0.004]], mat, 0, -drop - 0.02, 0, 36); return { p, s }; });
  const set = (tilt = 0, t = 0) => { beam.rotation.z = tilt; pans.forEach(({ p, s }) => { p.position.set(s * arm * Math.cos(tilt), h + s * arm * Math.sin(tilt), 0); p.rotation.z = 0.025 * Math.sin(t * 1.7 + s + x * 3) ; p.rotation.x = 0.02 * Math.sin(t * 1.3 + z * 2); }); };
  set(0); return Object.assign(set, { o, pans });
}

// a plain iron-bound chest, lid hinged at the back; set(open 0..1)
export async function treasure(g, { x = 0, y = 0, z = 0, w = 0.72, d = 0.46, h = 0.34 } = {}) {
  const o = new THREE.Group(); o.position.set(x, y, z); g.add(o);
  const wood = await R.scan('dark_wood', 2.2, { color: '#574234', metalness: 0 }), iron = await R.scan('rusty_metal_02', 2.5, { color: '#6b6d6e' }), T = 0.028;
  const plank = (p, bw, bh, bd, px, py, pz, i = 1) => R.add(p, block(bw, bh, bd, (i % 5) + 1, 0.007, [16, 6, 6]), wood, px, py, pz);
  plank(o, w, T, d, 0, T / 2, 0, 1);
  for (let i = 0; i < 3; i++) { const ph = (h - T) / 3, py = T + ph * (i + 0.5); plank(o, w, ph - 0.004, T, 0, py, d / 2 - T / 2, i); plank(o, w, ph - 0.004, T, 0, py, -d / 2 + T / 2, i + 1); for (const s of [-1, 1]) plank(o, T, ph - 0.004, d - T * 2, s * (w / 2 - T / 2), py, 0, i + 2); }
  const band = (p, px) => { for (const s of [-1, 1]) R.box(p, 0.035, h, 0.008, iron, px, h / 2, s * (d / 2 + 0.003)); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) R.add(p, new THREE.SphereGeometry(0.0075, 10, 8), iron, px, 0.04 + i * (h - 0.08) / 3, s * (d / 2 + 0.008)); };
  band(o, -w * 0.33); band(o, w * 0.33);
  for (const s of [-1, 1]) for (const s2 of [-1, 1]) R.box(o, 0.04, h + 0.006, 0.04, iron, s * (w / 2 - 0.012), h / 2, s2 * (d / 2 - 0.012));
  for (const s of [-1, 1]) R.box(o, w + 0.012, 0.022, 0.012, iron, 0, h - 0.008, s * (d / 2));
  R.box(o, 0.085, 0.1, 0.012, iron, 0, h - 0.06, d / 2 + 0.008);
  const lid = new THREE.Group(); lid.position.set(0, h, -d / 2); o.add(lid);
  for (let i = 0; i < 7; i++) { const a = (i + 0.5) / 7 * Math.PI, p = plank(lid, w, T * 0.8, d * 0.235, 0, Math.sin(a) * d * 0.27, d / 2 - Math.cos(a) * d / 2, i); p.rotation.x = -Math.atan2(Math.cos(a) * 0.27, Math.sin(a) * 0.5); }
  for (const px of [-w * 0.33, w * 0.33, -w / 2 + 0.012, w / 2 - 0.012]) { const e = new THREE.TorusGeometry(d / 2 + 0.012, 0.011, 8, 40, Math.PI).rotateY(Math.PI / 2); const m = R.add(lid, e, iron, px, 0, d / 2); m.scale.set(1.6, 0.56, 1); }
  for (const s of [-1, 1]) { const e = new THREE.CircleGeometry(d / 2, 30, 0, Math.PI); const m = R.add(lid, e, wood, s * (w / 2 - 0.004), 0, d / 2); m.rotation.y = s * Math.PI / 2; m.scale.y = 0.55; m.material.side = THREE.DoubleSide; }
  return Object.assign((k) => { lid.rotation.x = -clamp(k) * 1.95; }, { o, w, d, h });
}

// small grains of gold light; where(i, t) returns [x, y, z] or null to hide
export const grainMat = (glow = 0.75) => new THREE.MeshPhysicalMaterial({ color: '#d99a2a', metalness: 0.85, roughness: 0.28, emissive: '#c06a08', emissiveIntensity: glow });
export function grains(g, n, { r = 0.012, mat = grainMat(), seed = 5 } = {}) {
  const e = new THREE.IcosahedronGeometry(r, 1); e.scale(1, 0.72, 1.35); const o = new THREE.InstancedMesh(e, mat, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), one = V(1, 1, 1), zero = V(0, 0, 0); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; g.add(o);
  return Object.assign((where, spin = 0) => { for (let i = 0; i < n; i++) { const q = where(i); M.compose(q ? P.set(...q) : P.set(0, -9, 0), Q.setFromEuler(E.set(hs(i, seed) * 6 + spin * hs(i, 2), hs(i, seed + 1) * 6, hs(i, seed + 2) * 6 + spin)), q ? one : zero); o.setMatrixAt(i, M); } o.instanceMatrix.needsUpdate = true; }, { o });
}
// where grain i of n rests in a heap filling a box of w x d, `level` metres deep
export const heapAt = (i, n, w, d, level, seed = 9) => { if (i / n > level / 0.3) return null; const u = (i / n) / Math.max(0.001, level / 0.3), x = (hs(i, seed) - 0.5) * w, z = (hs(i, seed + 1) - 0.5) * d, dome = 1 - 0.35 * ((x / w * 2) ** 2 + (z / d * 2) ** 2) / 2; return [x, 0.035 + u * level * dome + 0.004 * hs(i, seed + 2), z]; };

// a net of three-strand rope with knots, hung flat facing +z. frame(t, { pull(i, t) → [dx,dy,dz], glow(x, y, t) → 0..n, cut: seconds since a strand parted })
export async function ropeNet(g, { cols = 7, rows = 11, gap = 0.5, y = 0.5, r = 0.022, cutAt = null, seed = 4 } = {}) {
  const base = await R.fabric('#9c855e', 'rough_linen', 9), N = [], E = [];
  const id = (i, j) => j * cols + i;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = (i - (cols - 1) / 2 + (j % 2 ? 0.25 : -0.25)) * gap + 0.15 * (hs(id(i, j), seed) - 0.5), yy = y + j * gap * 0.86 + 0.14 * (hs(id(i, j), seed + 1) - 0.5); N.push([x, yy, 0.12 * Math.sin(x * 1.3) * Math.cos(yy * 0.9) + 0.03 * (hs(id(i, j), seed + 2) - 0.5)]); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { if (i < cols - 1) E.push([id(i, j), id(i + 1, j)]); if (j < rows - 1) { E.push([id(i, j), id(i, j + 1)]); const k = i + (j % 2 ? 1 : -1); if (k >= 0 && k < cols) E.push([id(i, j), id(k, j + 1)]); } }
  const mk = () => { const m = base.clone(); m.onBeforeCompile = (q, r) => { base.onBeforeCompile(q, r); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vRp;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvRp=uv;'); q.fragmentShader = q.fragmentShader.replace('#include <map_pars_fragment>', `#include <map_pars_fragment>\nvarying vec2 vRp;\n${N3}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float st=abs(cos(vRp.x*9.42478+vRp.y*9.5)),fb=n3(vec3(vRp.x*46.,vRp.y*14.,2.));totalEmissiveRadiance*=(.06+1.15*smoothstep(.25,1.,st))*(.35+1.3*fb);}'); }; m.customProgramCacheKey = () => 'p-rope'; m.emissive.set('#ff8c14'); m.emissiveIntensity = 0; return m; };
  const S1 = E.map(() => R.loft(g, 22, 15, mk())), half = [0, 1].map(() => R.loft(g, 24, 15, mk()));
  const knotGeo = new THREE.TorusKnotGeometry(r * 1.35, r * 0.82, 90, 10, 2, 3), K = N.map((_, i) => { const m = R.add(g, knotGeo, mk()); m.rotation.set(hs(i, 3) * 6, hs(i, 4) * 6, hs(i, 5) * 6); return m; });
  const dir = V(), A = V(), B = V(), X1 = V(), Y1 = V(), P = V();
  const tube = (o, a, b, sag, rr, fray = 0) => { dir.subVectors(b, a); const len = dir.length(); dir.normalize(); X1.crossVectors(dir, Math.abs(dir.z) > 0.9 ? V(1, 0, 0) : V(0, 0, 1)).normalize(); Y1.crossVectors(dir, X1); o.shape((u, v) => { P.lerpVectors(a, b, u); P.y -= sag * Math.sin(Math.PI * u); const ang = v * Math.PI * 2, k = rr * (0.74 + 0.34 * Math.abs(Math.cos(ang * 1.5 + u * len * 38))) * (1 - fray * S(0.75, 1, u) * 0.7) * (1 + fray * S(0.8, 1, u) * 0.9 * Math.abs(Math.sin(ang * 7))); return [P.x + (X1.x * Math.cos(ang) + Y1.x * Math.sin(ang)) * k, P.y + (X1.y * Math.cos(ang) + Y1.y * Math.sin(ang)) * k, P.z + (X1.z * Math.cos(ang) + Y1.z * Math.sin(ang)) * k, v, u * len * 4]; }); };
  const Q = N.map(() => V());
  return { N, E, frame(t, { pull = () => null, glow = () => 0, cut = 0 } = {}) {
    N.forEach((n, i) => { const d = pull(i, t, n) ?? [0, 0, 0]; Q[i].set(n[0] + d[0] + 0.006 * Math.sin(t * 0.9 + n[1] * 2), n[1] + d[1], n[2] + d[2] + 0.014 * Math.sin(t * 0.7 + n[0] * 2 + n[1])); K[i].position.copy(Q[i]); K[i].material.emissiveIntensity = glow(Q[i].x, Q[i].y, t); });
    E.forEach(([a, b], e) => { const o = S1[e], gone = e === cutAt && cut > 0; o.visible = !gone; if (gone) return; const mx = (Q[a].x + Q[b].x) / 2, my = (Q[a].y + Q[b].y) / 2; o.material.emissiveIntensity = glow(mx, my, t); tube(o, Q[a], Q[b], 0.022 + 0.04 * hs(e, 7), r * 0.62); });
    half.forEach((o, s) => { o.visible = cutAt !== null && cut > 0; if (!o.visible) return; const [a, b] = E[cutAt], p = Q[s ? b : a], q = Q[s ? a : b], k = 1 - Math.exp(-cut * 5), sw = Math.sin(cut * 11) * Math.exp(-cut * 2.2); A.copy(p); B.lerpVectors(p, q, 0.46 - 0.04 * k); B.y -= 0.17 * k; B.x += 0.06 * sw; B.z += 0.05 * sw; o.material.emissiveIntensity = glow(B.x, B.y, t) * 1.6; tube(o, A, B, -0.01, r * 0.62, 1); });
  }, at: (i) => Q[i] };
}

// turns a woven material into cloth that is burning from the far end of uv.y. m.u: burn 0..1 (how far), heat (ember glow), wet 0..1
export function burnable(base, { end = 0.62, reach = 0.3 } = {}) {
  const m = base.clone(), u = { burn: { value: 0 }, heat: { value: 1 }, wet: { value: 0 }, bt: { value: 0 } }, prev = base.onBeforeCompile; m.u = u;
  m.onBeforeCompile = (s, r) => { prev?.(s, r); Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vBU;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvBU=uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', `#include <map_pars_fragment>\nvarying vec2 vBU;uniform float burn,heat,wet,bt;\n${N3}float bf=0.;vec2 wq=vec2(0.);`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nfloat bd=vBU.y-(${end.toFixed(3)}-burn*${reach.toFixed(3)})+.085*(q3(vec3(vBU*vec2(26.,30.),1.))-.5)+.03*(n3(vec3(vBU*90.,3.))-.5);bf=bd;wq=vBU+.022*(vec2(q3(vec3(vBU*38.,2.)),q3(vec3(vBU*38.,9.)))-.5);if(burn>.001&&bd>.03&&q3(vec3(wq*vec2(44.,52.),7.))>.73-min(bd,.12)*.5)discard;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(burn>.001){diffuseColor.rgb*=mix(1.,.16,smoothstep(-.03,.012,bf))*(1.+.7*n3(vec3(vBU*160.,5.))*smoothstep(.0,.03,bf));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.75,.5,.32),smoothstep(-.085,-.03,bf)*(1.-smoothstep(-.03,.0,bf)));}diffuseColor.rgb*=1.-.45*wet*smoothstep(-.16,-.04,bf);roughnessFactor=mix(roughnessFactor,.22,wet*smoothstep(-.14,-.02,bf));')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(burn>.001){float fl=q3(vec3(wq*48.,bt*2.4));float rim=exp(-pow(bf/.011,2.))+.55*exp(-pow((bf-.04)/.02,2.))*smoothstep(.55,.85,q3(vec3(wq*110.,bt*1.3)));totalEmissiveRadiance+=mix(vec3(1.4,.16,.0),vec3(3.2,1.25,.18),fl*fl)*rim*(.15+1.7*fl*fl)*heat;}'); };
  m.customProgramCacheKey = () => 'p-burn' + end + reach; return m;
}
// sparks lifting off a line of embers: frame(t, [x,y,z], [x2,y2,z2], power)
export function sparks(g, n = 60, { size = 0.004, rise = 0.28, seed = 2 } = {}) {
  const b = R.bills(g, n, { glow: true, color: '#ffa034' }), fr = (v) => v - Math.floor(v);
  return (t, a, c, k = 1) => { for (let i = 0; i < n; i++) { const life = fr(hs(i, seed) + t * (0.6 + 0.7 * hs(i, seed + 1))), u = hs(i, seed + 2); b.P.set([mix(a[0], c[0], u) + 0.05 * Math.sin(t * 3 + i) * life, mix(a[1], c[1], u) + life * rise * (0.5 + hs(i, 4)), mix(a[2], c[2], u) + 0.04 * Math.sin(t * 2.3 + i * 2) * life], i * 3); b.D.set([size * (0.4 + hs(i, 6)) * (1 - life * 0.6), k * (1 - life) * (hs(i, 7) < k ? 1 : 0.15), 0, 0], i * 4); } b.up(); };
}
// soft smoke or steam rising from a point: frame(t, [x,y,z], amount)
export function smoke(g, n = 40, { color = '#6f8088', size = 0.07, rise = 0.7, spread = 0.12, seed = 3 } = {}) {
  const b = R.bills(g, n, { map: R.puffMap(4), color }), fr = (v) => v - Math.floor(v);
  return (t, p, k = 1) => { for (let i = 0; i < n; i++) { const life = fr(hs(i, seed) + t * (0.22 + 0.18 * hs(i, seed + 1))); b.P.set([p[0] + (hs(i, 3) - 0.5) * spread * (1 + 3 * life) + 0.06 * Math.sin(t + i) * life, p[1] + life * rise, p[2] + (hs(i, 4) - 0.5) * spread], i * 3); b.D.set([size * (0.4 + 2.4 * life), 0.2 * k * Math.sin(Math.PI * life), i + t * 0.3 * (hs(i, 5) - 0.5), 0], i * 4); } b.up(); };
}
// a thread of clear water from `from` to `to`, with drops thrown where it lands; frame(t, from, to, power)
export function pour(g, { r = 0.006 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#bfe4ec', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.5, clearcoat: 1, emissive: '#2a5560', emissiveIntensity: 0.5 }), s = R.loft(g, 90, 14, m), b = R.bills(g, 70, { glow: true, color: '#cfeef5' }), fr = (v) => v - Math.floor(v);
  return (t, a, c, k = 1) => { s.visible = k > 0.02; if (s.visible) s.shape((u, v) => { const ang = v * Math.PI * 2, w = r * Math.min(1, k * 1.4) * (1 - 0.35 * u) * (1 + 0.22 * Math.sin(u * 34 - t * 21) * u + 0.12 * Math.sin(u * 71 - t * 33 + ang * 2) * u), x = mix(a[0], c[0], u), y = mix(a[1], c[1], u * u), z = mix(a[2], c[2], u); return [x + Math.cos(ang) * w, y, z + Math.sin(ang) * w]; });
    for (let i = 0; i < 70; i++) { const life = fr(hs(i, 1) + t * (2 + hs(i, 2))), a1 = hs(i, 3) * 6.283, sp = 0.03 + 0.09 * hs(i, 4); b.P.set([c[0] + Math.cos(a1) * sp * life, c[1] + 0.07 * Math.sin(Math.PI * life) * hs(i, 5) - 0.16 * life * life, c[2] + Math.sin(a1) * sp * life], i * 3); b.D.set([0.0022 * (0.5 + hs(i, 6)), k > 0.02 ? 0.75 * (1 - life) : 0, 0, 0], i * 4); } b.up(); };
}
// a pocket of air under water: a thin wobbling skin with a bright rim. frame(t, [x,y,z], radius, k)
export function airBubble(g, { color = '#bff2ff' } = {}) {
  const u = { t: { value: 0 }, k: { value: 1 }, c: { value: new THREE.Color(color) } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, vertexShader: 'uniform float t;varying vec3 n,vp;void main(){vec3 p=position*(1.+.028*sin(position.y*7.+t*3.1)+.022*sin(position.x*9.-t*2.3)+.018*sin(position.z*11.+t*4.));n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(p,1.);vp=-q.xyz;gl_Position=projectionMatrix*q;}', fragmentShader: 'uniform float k;uniform vec3 c;varying vec3 n,vp;void main(){vec3 N=normalize(n),V=normalize(vp);float f=1.-abs(dot(N,V));vec3 r=reflect(-V,N);float hi=pow(max(dot(r,normalize(vec3(-.4,.8,.4))),0.),45.)*.5+pow(max(dot(r,normalize(vec3(.6,.5,.6))),0.),120.)*.8;gl_FragColor=vec4(c*(pow(f,2.6)*.7+pow(f,9.)*.8+hi+.015)*k,1.);}' });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 54), m); o.frustumCulled = false; o.renderOrder = 4; g.add(o);
  return (t, p, r, k = 1) => { u.t.value = t; u.k.value = k; o.position.set(...p); o.scale.setScalar(r); o.visible = r > 0.005; };
}
