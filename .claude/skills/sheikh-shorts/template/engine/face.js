import { THREE, clamp } from './base.js';
const NOISE = 'float fh3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float fn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(fh3(i),fh3(i+vec3(1,0,0)),f.x),mix(fh3(i+vec3(0,1,0)),fh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh3(i+vec3(0,0,1)),fh3(i+vec3(1,0,1)),f.x),mix(fh3(i+vec3(0,1,1)),fh3(i+vec3(1,1,1)),f.x),f.y),f.z);}';
// light bleeds past the shadow edge and turns red there, as it does in real skin
export const bleed = (s, w = 'vec3(.34,.11,.055)') => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace(/vec3 irradiance = dotNL \* directLight\.color;/, `vec3 sw=${w};float sd=dot(geometryNormal,directLight.direction);vec3 irradiance=dotNL*directLight.color;vec3 softI=pow(clamp((vec3(sd)+sw)/(1.+sw),0.,1.),vec3(1.25))*directLight.color;`).replace(/(reflectedLight\.directDiffuse \+= )irradiance/, '$1softI')); };
/* Plain smooth head with no face at all: no eyes, brows, nose, mouth or beard (the user's rule).
   Origin: middle of the head front, facing +Z, metres. All face options are accepted and ignored. */
const TONE = { young: '#b98a6c', man: '#b08265', lean: '#a67a5c', broad: '#bd9274', old: '#b08565', dark: '#5d3a28' };
export async function face(g, { who = 'man', cover } = {}) {
  const o = new THREE.Group(), e = new THREE.SphereGeometry(1, 80, 60), p = e.attributes.position; g.add(o);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), jaw = clamp(-y) ** 1.6; p.setXYZ(i, x * 0.0775 * (1 - 0.2 * jaw), y * (y > 0 ? 0.116 : 0.118) - 0.004, 0.048 + z * (z > 0 ? 0.086 : 0.1) * (1 - 0.1 * jaw) + (z > 0 ? 0.006 * jaw : 0.012 * jaw)); } e.computeVertexNormals();
  const m = new THREE.MeshPhysicalMaterial({ color: cover ?? TONE[who] ?? TONE.man, roughness: cover ? 0.95 : 0.62, sheen: 0.3, sheenColor: new THREE.Color('#e8a890'), sheenRoughness: 0.5 });
  m.onBeforeCompile = (s) => { bleed(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vF;' + NOISE).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=1.+(fn3(vF*48.)-.5)*vec3(.05,.08,.09)+(fn3(vF*900.)-.5)*.05;'); }; m.customProgramCacheKey = () => 'plainHead';
  const h = new THREE.Mesh(e, m); h.castShadow = h.receiveShadow = true; o.add(h); const none = [0, 1].map(() => new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshPhysicalMaterial()));
  return Object.assign(o, { skin: h, eyes: none, live() {} });
}
