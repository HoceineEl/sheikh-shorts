import * as R from '../real.js';
import { THREE, mix, ramp, clamp } from '../base.js';
import { hs, glide, ease, S, near, sky, land, crest, man, shade, black, spark, LOOK as SHADOW } from './shadow.js';

/* sand on a lit glass table: a silhouette scene poured in grains. Each shot is drawn by the hand of the wind in its first second. Build it with the pieces of shadow.js */
export { hs, glide, ease, S, near, sky, land, crest, man, shade, black, spark };
export const css = (hook = 90, end = 84) => `.shade{background:linear-gradient(180deg,transparent 66%,rgba(40,16,2,.3) 86%,rgba(40,16,2,.5))}.cap{top:1440px;font-size:60px;font-weight:900;line-height:1.5;text-shadow:0 2px 12px rgba(46,18,2,.95),0 0 26px rgba(46,18,2,.7)}.hook{font-size:${hook}px;top:220px;text-shadow:0 2px 18px rgba(60,24,2,.85)}.end{background:rgba(46,20,4,.62)}.end b{font-size:${end}px}.end p{font-size:45px;color:#ffe9c8}`;
const GLSL = `float sh1(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p+19.19);return fract((p.x+p.y)*p.x);}float sv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh1(i),sh1(i+vec2(1.,0.)),f.x),mix(sh1(i+vec2(0.,1.)),sh1(i+1.),f.x),f.y);}float sf(vec2 p){return .5*sv(p)+.25*sv(p*2.1+3.)+.15*sv(p*4.3+7.)+.1*sv(p*9.1+1.);}
  vec3 look(vec3 c,vec2 u){vec2 P=u*vec2(1080.,1920.);float L=dot(c,vec3(.2126,.7152,.0722)),D=1.-smoothstep(.03,.86,L);float st=sf(vec2(P.x*.004+.5*sf(P*.003),P.y*.022)),n=sf(P*.006);D=clamp(D*1.12+(st-.47)*.34*(1.-abs(2.*D-1.)*.6),0.,1.);
  float q=sf(P*.0042+2.),r=smoothstep(q*.75,q*.75+.32,lt*2.5);float veil=.5+.45*(n-.4)+.3*(st-.45);D=mix(veil,D,r);float rim=smoothstep(0.,.5,r)*smoothstep(1.,.5,r);D=clamp(D+.3*rim,0.,1.);
  float g=sh1(floor(P/2.)+3.),g2=sh1(floor(P/3.)+11.),k=smoothstep(g*.9-.06,g*.9+.14,D*D*1.02+.015)*.72+D*.28;k=clamp(k+.1*(g2-.5)*D,0.,1.);
  vec3 lit=mix(vec3(1.,.9,.66),vec3(.98,.68,.3),smoothstep(.05,.75,length((u-vec2(.5,.56))*vec2(.8,1.))));vec3 sa=mix(vec3(.52,.29,.11),vec3(.11,.05,.025),smoothstep(.35,1.,D));sa*=.8+.5*g2;return mix(lit,sa,k);}`;
export const FILM = { step: 12, fine: true, crisp: true, glsl: GLSL, capOn: '#ffd877', sharp: 0, grain: 0, spp: 6, af: 'highpass=f=80,afftdn=nr=6:nf=-45', from: -0.6, ref: '', css: css() };
export const LOOK = { ...SHADOW('ash'), exp: 1.5, sat: 1, con: 1.1, vignette: 0, bloom: 0.05, lens: 0.012, hand: 0 };
