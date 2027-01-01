import { THREE, mix, clamp } from '../base.js';

/* close-up detail, on when a film sets `crisp: true`: crumpled cloth, creased skin with nails, moving light under water */
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const caustic = new Float32Array(2);
const CAU = `uniform float uCau[2];float cauAt(vec2 p){float q=uCau[0]*.55+20.;p=mod(p*2.3,6.28318)-250.;vec2 i=p;float c=1.;for(int n=0;n<4;n++){float tt=q*(1.-3.5/float(n+1));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1./length(vec2(p.x/(sin(i.x+tt)/.005),p.y/(cos(i.y+tt)/.005)));}c/=4.;c=1.17-pow(c,1.4);return min(pow(abs(c),7.),2.4);}`;
export function install() {
  const C = THREE.ShaderChunk; if (C.lights_pars_begin.includes('uCau')) return;
  THREE.ShaderLib.physical.uniforms.uCau = { value: caustic };
  C.lights_pars_begin = C.lights_pars_begin.replace('void getDirectionalLightInfo', `#if defined(STANDARD)\n${CAU}\n#endif\nvoid getDirectionalLightInfo`)
    .replace('light.color = directionalLight.color;', 'light.color = directionalLight.color;\n#if defined(STANDARD)\nif(uCau[1]>.001){vec3 cw=cameraPosition-transpose(mat3(viewMatrix))*vViewPosition;light.color*=mix(1.,.38+1.5*cauAt(cw.xz*.9+cw.y*vec2(.42,.3)),uCau[1]);}\n#endif');
}

const chain = (m, key, fn) => { const a = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = function (s, r) { a.call(m, s, r); fn(s); }; const old = k === THREE.Material.prototype.customProgramCacheKey ? '' : k.call(m); m.customProgramCacheKey = () => old + key; return m; };
const BUMP = (h) => `{float hq=${h};vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hq)*r1+dFdy(hq)*r2));}`;
const N2 = 'float cz0(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float cz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(cz0(i),cz0(i+vec2(1,0)),f.x),mix(cz0(i+vec2(0,1)),cz0(i+vec2(1,1)),f.x),f.y);}float crm(vec2 p){p+=.03*vec2(cz(p*7.),cz(p*7.+5.));float s=0.,a=1.,f=9.;for(int i=0;i<4;i++){float n=1.-abs(2.*cz(p*f*vec2(1.,.62)+float(i)*7.3)-1.);s+=a*n*n;a*=.47;f*=2.15;p=mat2(.8,.6,-.6,.8)*p;}return s;}';
const uvIn = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCz;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvCz=uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vCz;\n' + N2); };

// sharp creases and a visible thread, on top of the scanned weave. uv is in metres
export const crumple = (m, deep = 1) => chain(m, 'crm' + deep, (s) => { uvIn(s); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nfloat cr0=crm(vCz);diffuseColor.rgb*=.8+.17*cr0;`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + BUMP(`cr0*${(0.0026 * deep).toFixed(5)}`)); });

// hand-woven blanket: bands, lozenges, stitched hem. w, h = size in uv units
export const woven = (m, w, h, { a = '#c9c2ae', b = '#8a3a2a' } = {}) => chain(m, 'wov' + w + h + a + b, (s) => { const c = (x) => { const q = new THREE.Color(x); return `vec3(${q.r.toFixed(3)},${q.g.toFixed(3)},${q.b.toFixed(3)})`; };
  s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  {vec2 q=vCz/vec2(${w.toFixed(3)},${h.toFixed(3)});float y=min(q.y,1.-q.y)*${h.toFixed(3)},fw=max(fwidth(y),.0006);
  #define BAND(c0,hw) (1.-smoothstep(hw-fw,hw+fw,abs(y-(c0))))
  float wv=.72+.28*sin(vCz.x*1300.)*sin(vCz.y*1300.);float iv=max(max(BAND(.1,.006),BAND(.26,.006)),max(BAND(.125,.0022),BAND(.235,.0022)));
  vec2 g=vec2(fract(vCz.x/.085)-.5,(y-.18)/.085);float dz=abs(g.x)+abs(g.y),e=max(fwidth(dz),.02);float lz=(1.-smoothstep(.05-e,.05+e,abs(dz-.42)))+(1.-smoothstep(.16-e,.16+e,dz));
  float rd=max(BAND(.075,.009),BAND(.285,.009));float side=min(q.x,1.-q.x)*${w.toFixed(3)};float st=(1.-smoothstep(.0012,.0024,abs(min(side,y)-.014)))*step(.45,fract((side<y?vCz.y:vCz.x)*90.));
  diffuseColor.rgb=mix(diffuseColor.rgb,${c(a)}*wv,clamp(iv+lz+st,0.,1.)*.85);diffuseColor.rgb=mix(diffuseColor.rgb,${c(b)}*wv,rd*.85);diffuseColor.rgb*=.7+.3*smoothstep(.0,.012,min(side,y));}`); });

// finger creases, palm lines and nails, placed from the bones of the resting hand
export function handDetail(mesh, side) {
  const S = mesh.skeleton, B = S.bones, at = (n) => new THREE.Matrix4().copy(S.boneInverses[B.findIndex((b) => b.name === n)]).invert(), ax = (M, k) => new THREE.Vector3().setFromMatrixColumn(M, k).normalize(), P = [], D = [], N = [], F = ['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'], put = (n) => { const M = at(n); P.push(new THREE.Vector3().setFromMatrixPosition(M)); D.push(ax(M, 2).negate()); N.push(ax(M, 1)); };
  for (const f of F) for (const b of f === 'thumb' ? ['proximal', 'distal'] : ['intermediate', 'distal']) put(`${f}-phalanx-${b}`); for (const f of F) put(`${f}-tip`);
  const u = { hP: { value: P }, hD: { value: D }, hN: { value: N } }, sg = side === 'left' ? 1 : -1, m = mesh.material.clone(); m.onBeforeCompile = mesh.material.onBeforeCompile; m.customProgramCacheKey = mesh.material.customProgramCacheKey;
  chain(m, 'hand' + side, (s) => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('*1.1)*.0005;', '*.6)*.00026;').replace('.16*(k2-.5)', '.07*(k2-.5)').replace('#include <common>', `#include <common>\nuniform vec3 hP[15],hD[15],hN[15];
  float ln(float x,float w){return exp(-x*x/(w*w));}
  float creases(vec3 p){float g=0.;for(int i=0;i<10;i++){vec3 d=p-hP[i];float a=dot(d,hD[i]),n=dot(d,hN[i]);vec3 q=d-a*hD[i];float b=dot(q,cross(hD[i],hN[i])),near=smoothstep(.0004,.0001,dot(q,q));a+=.0007*sin(b*620.+float(i))+.0004*sin(b*1500.);
    g+=near*(n<0.?ln(a,.00055)+.75*ln(a-.0026,.0005)+.4*ln(a+.0031,.0004):.5*(ln(a,.0006)+ln(a-.0024,.0005)+ln(a+.0024,.0005)+.7*ln(a-.0048,.0005)+.7*ln(a+.0047,.0005)));}
    float pl=(p.x${sg > 0 ? '+.024' : '*-1.+.024'});if(pl>0.){float y=.056-p.y,z=p.z,w=.0008;g+=ln(y-(.078-.32*(z+.01)+.004*sin(z*60.)),w)*smoothstep(-.012,.0,z);g+=ln(y-(.066-.42*(z+.018)),w)*smoothstep(.052,.035,z);float r=length(vec2(y-.026,z+.034))-.038;g+=ln(r,w)*step(-.034,z);g+=.4*ln(y-(.05+.5*z),.0006)*smoothstep(.05,.03,z);}return min(g,1.4);}
  vec2 nail(vec3 p){vec2 o=vec2(0.);for(int i=10;i<15;i++){vec3 d=p-hP[i];float a=dot(d,hD[i])+.0012,n=dot(d,hN[i]),b=dot(d,cross(hD[i],hN[i])),k=i==10?1.22:i==14?.82:1.;if(n<.0005)continue;float e=max(abs(b)/(.0053*k),abs(a)/(.0072*k));e=mix(e,length(vec2(b/(.0056*k),a/(.0076*k))),a<0.?.75:.45);o.x=max(o.x,1.-smoothstep(.94,1.,e));o.y=max(o.y,exp(-pow((e-1.04)/.07,2.)));o.x*=1.;if(a>.0052*k&&e<1.)o.y=max(o.y,.0);}return o;}`)
    .replace('#include <color_fragment>', '#include <color_fragment>\nfloat cR=creases(vSk);vec2 nL=nail(vSk);')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),vec3(.66,.5,.46),min(cR,1.)*.42);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.16,1.12)+.012,nL.x*.8);diffuseColor.rgb*=1.-.5*nL.y;roughnessFactor=mix(roughnessFactor,.24,nL.x);')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + BUMP('-cR*.00016+nL.x*.0002-nL.y*.0002')); });
  mesh.material = m;
}

// a bare foot from the CC0 MakeHuman body: sole at y = 0, toes toward +z. Call loadFoot() once before foot()
let FT; export const loadFoot = async () => { if (FT) return; const j = await (await fetch('/assets/x/mh-foot.json')).json(); FT = [-1, 1].map((sd) => { const e = new THREE.BufferGeometry(), p = new Float32Array(j.pos), I = [...j.idx]; if (sd > 0) { for (let i = 0; i < p.length; i += 3) p[i] *= -1; for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; } e.setAttribute('position', new THREE.BufferAttribute(p, 3)); e.setIndex(I); e.computeVertexNormals(); return e; }); };
export function foot(sk, sd) { const o = new THREE.Group(), m = new THREE.Mesh(FT[sd > 0 ? 1 : 0], sk); m.castShadow = m.receiveShadow = true; o.add(m); return o; }

/* legs that float: bends the robe and feet of a person after every pose.
   legs = () => [[hip, knee, spread], [hip, knee, spread]] in radians, left then right */
export function swim(m, legs, { wave = 0.03 } = {}) {
  const HP = 0.9, KN = 0.47; let L = legs(0), T = 0;
  const one = (x, y, z, [hip, knee, wide], sd) => {
    const k = knee * smooth(KN + 0.13, KN - 0.13, y), h = hip * smooth(HP + 0.06, HP - 0.24, y); let dy = y - KN, dz = z, c = Math.cos(k), s = Math.sin(k); const y1 = KN + dy * c - dz * s, z1 = dz * c + dy * s;
    dy = y1 - HP; c = Math.cos(h); s = Math.sin(h); return [x + sd * wide * Math.max(0, HP - y), HP + dy * c + z1 * s, z1 * c - dy * s];
  };
  m.skirt.warp = (q) => { const [x, y, z] = q, r = smooth(-0.075, 0.075, x), a = one(x, y, z, L[0], 1), b = one(x, y, z, L[1], -1), k = smooth(0.75, 0.05, y), w = wave * k * k; return [mix(b[0], a[0], r) + w * Math.sin(T * 1.7 + y * 9), mix(b[1], a[1], r), mix(b[2], a[2], r) + w * 1.4 * Math.sin(T * 1.4 + y * 8 + x * 6), q[3], q[4]]; };
  return { at: (i, y) => one((i ? -1 : 1) * 0.09, y, 0, L[i], i ? -1 : 1), set(t) { T = t; L = legs(t); }, feet() { m.feet.forEach((f, i) => { const l = L[i], sd = i ? -1 : 1, p = one(sd * 0.095, 0.1, -0.01, l, sd), a = l[1] - l[0] + 0.75, c = Math.cos(a), s = Math.sin(a); f.rotation.set(a, sd * 0.1, 0); f.position.set(p[0], p[1] - 0.1 * c, p[2] - 0.1 * s); }); } };
}
