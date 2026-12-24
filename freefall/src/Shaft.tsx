import React, {useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {cancelRender} from 'remotion';
import {W, H} from './lib';

/** The one set of the series: a camera looking straight down a shaft. Lengths are in shaft radii, z grows downward, ground at z = 0. */
export type ShaftState = {
  t: number; cam: number; vel: number;            // camera z, speed in radii per frame (drives the streaks)
  torch: [number, number, number]; spin: number; lit: number; // flashlight position, tumble angle, brightness
  floor: number; heat: number; wet: number; deep: number; squeeze: number; rings: number[];
  lid: number; weld: number; glow?: number; shake: [number, number]; flash: number; ambient: number;
};
const frag = `
precision highp float; varying vec2 vUv;
uniform float t,cam,vel,spin,lit,flo,heat,wet,deep,sq,lid,weld,glow,flash,amb; uniform vec3 torch; uniform vec2 shk; uniform float rings[8];
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+17.1;a*=.5;}return s;}
float hgt(vec3 p){ float a=fbm(p*vec3(3.2,3.2,1.5)); float r=abs(fbm(p*vec3(1.7,1.7,.9)+40.)-.5); return a*.8+smoothstep(.0,.09,r)*.35; }
vec3 rockCol(vec3 w){ float s=fbm(vec3(w.xy*.7,w.z*.45)); float b=n3(vec3(w.xy*.25,w.z*1.6+3.));
 vec3 up=mix(vec3(.23,.20,.17),vec3(.56,.47,.36),s); up=mix(up,vec3(.30,.36,.31),smoothstep(.55,.8,b)*.7);
 vec3 dn=mix(vec3(.30,.22,.21),vec3(.78,.60,.54),s); dn=mix(dn,vec3(.16,.14,.16),smoothstep(.62,.75,b));
 vec3 c=mix(up,dn,deep); c=mix(c,c*vec3(.45,.62,.80),wet); return c; }
vec3 light(vec3 w,vec3 n,vec3 view,float gloss){ vec3 L=torch-w; float d2=dot(L,L); vec3 l=L/sqrt(d2);
 vec3 dir=normalize(vec3(cos(spin)*.92,sin(spin*.37)*.6,sin(spin))); float beam=pow(max(dot(-l,dir),0.),5.);
 float nl=max(dot(n,l),0.)*.75+.25; float I=lit*(.62/(1.+d2*.30)+beam*6.5/(1.+d2*.34))*nl;
 float sp=pow(max(dot(reflect(-l,n),view),0.),18.)*gloss*lit*(beam*7.+.8)/(1.+d2*.1);
 return vec3(1.,.90,.70)*I+vec3(.8,.92,1.)*sp; }
vec3 wall(vec2 p,float jz){ float th=length(p); vec2 u=p/th; float R=1.-sq*(.62+.5*n3(vec3(u*1.6,t*.15+2.)))*smoothstep(-.2,1.8,1./th*.9);
 float z=max(R,.05)/th; vec3 w=vec3(u*R,cam+z+jz); vec3 q=vec3(u,w.z);
 float e=.035; vec3 tg=vec3(-u.y,u.x,0.); float h0=hgt(q),hz=hgt(q+vec3(0,0,e)),ht=hgt(q+tg*e);
 float rel=1./(1.+vel*2.5); vec3 n=normalize(vec3(-u,0.)+tg*(ht-h0)/e*.35*rel+vec3(0,0,1)*(hz-h0)/e*.35*rel);
 float dt=fbm(vec3(u*13.,q.z*mix(9.,.35,clamp(vel*1.6,0.,1.)))),gr=n3(vec3(u*34.,q.z*mix(22.,.22,clamp(vel*1.6,0.,1.)))); vec3 c=rockCol(q)*(.25+.95*h0)*(.30+1.05*smoothstep(.22,.72,dt)+.45*(gr-.5)); c*=.72; vec3 v=normalize(vec3(-p,-1.));
 vec3 o=c*(light(w,n,v,.25+wet*2.2)+amb*vec3(.55,.62,.75)*(.35+.65*max(dot(n,normalize(vec3(-u*.6,-.8))),0.))/(1.+z*z*.10));
 float day=smoothstep(26.,0.,w.z)*max(0.,1.-cam*.05); o+=c*day*vec3(.85,.95,1.1)*exp(-max(w.z,0.)*.62)*.72;
 float cr=smoothstep(.035,.0,abs(fbm(q*vec3(2.2,2.2,1.2)+9.)-.5)); o+=heat*(vec3(1.,.13,.02)*cr*.35+vec3(1.,.13,.03)*c*1.5)*(.75+.25*sin(t*2.+z))*exp(-z*.10);
 o*=exp(-z*.045);
 for(int i=0;i<8;i++){ float d=abs(w.z-rings[i]); o+=vec3(1.,.82,.12)*(smoothstep(.10+vel*.12,.0,d)*2.6+exp(-d*2.2)*.22)*exp(-z*.02); }
 return o; }
vec3 floorC(vec2 p){ vec2 q=p*(flo-cam); float r=length(q); float g=fbm(vec3(q*4.,1.)); float rg=.5+.5*sin(r*30.+g*7.); vec3 w=vec3(q,flo);
 float e=.03; float gx=fbm(vec3((q+vec2(e,0))*4.,1.))-g, gy=fbm(vec3((q+vec2(0,e))*4.,1.))-g; vec3 n=normalize(vec3(-gx/e*.25,-gy/e*.25,-1.));
 vec3 c=mix(vec3(.30,.20,.18),vec3(.70,.52,.46),g)*(.75+.25*rg); vec3 o=c*(light(w,n,vec3(0,0,-1),.4)*1.1+amb*.4);
 float cr=smoothstep(.03,.0,abs(fbm(vec3(q*3.2,5.))-.5)); return o*.8+heat*(vec3(1.,.13,.02)*cr*.4+c*vec3(.7,.09,.02)); }
vec3 ground(vec2 q){ float g=fbm(vec3(q*1.3,3.)),f=fbm(vec3(q*7.,7.)); float e=.02; float gx=fbm(vec3((q+vec2(e,0))*5.,7.))-fbm(vec3(q*5.,7.)),gy=fbm(vec3((q+vec2(0,e))*5.,7.))-fbm(vec3(q*5.,7.));
 float s=clamp(.62+(gx*.7+gy*.7)/e*.30,.15,1.4); vec3 dirt=mix(vec3(.20,.17,.15),vec3(.42,.37,.32),f); dirt*=.8; float sn=smoothstep(.40,.62,g*.9+f*.10); vec3 c=mix(dirt,vec3(.62,.70,.80),sn*.9); c*=mix(1.,s,.55)*(.8+.4*n3(vec3(q*30.,2.)));
 float r=length(q); float slab=smoothstep(1.92,1.88,r+.02*f); vec3 con=mix(vec3(.36,.35,.34),vec3(.55,.53,.50),f)*(.75+.4*s*.6); con=mix(con,vec3(.36,.18,.09),smoothstep(.4,.75,fbm(vec3(q*2.,1.)))*.7); c=mix(c,con,slab); c*=mix(1.,.55,smoothstep(.12,0.,abs(r-1.92)));
 float col=smoothstep(1.17,1.15,r); vec3 st=mix(vec3(.23,.11,.07),vec3(.50,.27,.15),f)*(1.05-.5*smoothstep(1.0,1.17,r)); c=mix(c,st,col); return c*mix(.55,1.,smoothstep(1.1,2.6,r)*.5+.5); }
vec4 lidC(vec2 q){ float r=length(q); float a=smoothstep(1.145,1.13,r); float f=fbm(vec3(q*4.5,21.)),g=fbm(vec3(q*1.7,31.)),k=fbm(vec3(q*16.,41.));
 vec3 c=mix(vec3(.10,.035,.02),vec3(.50,.19,.06),smoothstep(.25,.7,f)); c=mix(c,vec3(.62,.30,.10),smoothstep(.55,.75,g)*.5); c=mix(c,vec3(.33,.33,.35),smoothstep(.56,.70,fbm(vec3(q*2.6,51.)))*.65); c*=.72+.6*k;
 c*=1.+.35*dot(q,normalize(vec2(-.7,.7))); c*=1.-.6*smoothstep(1.02,1.14,r);
 float ang=atan(q.y,q.x); float ph=(fract(ang/6.28318*12.)-.5)*6.28318/12.; vec2 b=vec2(cos(ph),sin(ph))*r-vec2(.88,0.); float bd=max(abs(b.x)*.866+abs(b.y)*.5,abs(b.y)); 
 c*=1.-.6*smoothstep(.115,.075,length(b+vec2(.012,.02))); vec3 bc=mix(vec3(.36,.18,.10),vec3(.72,.45,.28),k)*(1.+2.2*(b.y-b.x)); c=mix(c,bc,smoothstep(.072,.066,bd)); 
 float wd=smoothstep(.05,.0,abs(r-1.10)); float wa=step(mod(1.5708-ang,6.28318)/6.28318,weld); c+=wd*wa*step(.001,weld)*vec3(1.,.42,.08)*1.6*(.6+k)*glow; return vec4(c,a); }
void main(){ vec2 px=vec2(vUv.x*1080.-540.,(vUv.y-1.)*1920.+760.)+shk; vec2 p=px/900.; vec3 o=vec3(0.); float th=max(length(p),1e-4);
 float j=h3(vec3(gl_FragCoord.xy,fract(t)*61.)); float N=vel>.03?14.:1.;
 bool above=cam<0.; float gz=-cam; vec2 q=p*gz;
 if(above&&length(q)>1.02) o=ground(q);
 else { float zf=flo-cam; if(zf>0.&&1./th>zf&&th*zf<1.-sq*.5) o=floorC(p); else { for(float i=0.;i<14.;i++){ if(i>=N)break; o+=wall(p,(N>1.?(i+j)/N-.5:0.)*vel*.75); } o/=N; } }
 if(above){ float hh=smoothstep(0.,1.,lid); vec2 c=vec2(2.75,.55)*hh; float lift=.35*sin(3.1416*hh); vec2 pl=p*(gz-lift)-c; vec2 sh=q-c-vec2(.10,-.14)*(1.+lift*5.)*step(.001,hh)-vec2(.03,-.05);
  o*=1.-.6*smoothstep(1.3,1.02,length(sh)); float a=hh*2.2; pl=mat2(cos(a),-sin(a),sin(a),cos(a))*pl; vec4 l=lidC(pl); o=mix(o,l.rgb,l.a); }
 o+=flash*vec3(1.,.95,.85); o=o*1.25; o=(o*(2.51*o+.03))/(o*(2.43*o+.59)+.14); o=pow(clamp(o,0.,1.),vec3(1./1.75));
 float vg=length((vUv-.5)*vec2(.9,1.15)); o*=1.-.45*smoothstep(.35,.85,vg); o+=(j-.5)*.018; gl_FragColor=vec4(o,1.); }`;

const make = () => { const r = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); r.setPixelRatio(1); r.setSize(W, H, false); r.autoClear = false; r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
  const u: Record<string, {value: any}> = {}; for (const k of ['t', 'cam', 'vel', 'spin', 'lit', 'flo', 'heat', 'wet', 'deep', 'sq', 'lid', 'weld', 'glow', 'flash', 'amb']) u[k] = {value: 0}; u.torch = {value: new THREE.Vector3()}; u.shk = {value: new THREE.Vector2()}; u.rings = {value: new Array(8).fill(-99)};
  const bg = new THREE.Scene(); bg.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: frag})));
  // the flashlight, in the camera's frame: x right, y up, looking down −z
  const sc = new THREE.Scene(), g = new THREE.Group(); const M = (c: number, m: number, ro: number, e = 0) => new THREE.MeshStandardMaterial({color: c, metalness: m, roughness: ro, emissive: e});
  const cyl = (a: number, b: number, h: number, y: number, m: THREE.Material) => { const x = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 48), m); x.position.y = y; g.add(x); };
  const red = M(0xd8261c, 0.25, 0.38), blk = M(0x15161a, 0.5, 0.4), stl = M(0xc9ccd2, 0.9, 0.25); cyl(0.115, 0.115, 0.62, -0.1, red); for (let i = 0; i < 6; i++) cyl(0.122, 0.122, 0.022, -0.32 + i * 0.075, blk); cyl(0.12, 0.12, 0.07, -0.44, stl); cyl(0.2, 0.118, 0.18, 0.29, red); cyl(0.21, 0.21, 0.09, 0.42, stl);
  const sw = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.13, 0.05), blk); sw.position.set(0, 0.1, 0.12); g.add(sw); const lens = new THREE.MeshBasicMaterial({color: 0xfff3c4}); cyl(0.18, 0.18, 0.02, 0.468, lens); sc.add(g);
  const key = new THREE.DirectionalLight(0xfff1dd, 2.6), rim = new THREE.DirectionalLight(0x9fc4ff, 1.6), am = new THREE.AmbientLight(0xffffff, 0.8); key.position.set(-2, 3, 4); rim.position.set(3, -2, 1); sc.add(key, rim, am);
  // principal point at y = 760 of 1920, focal length 900 px, to match the shader
  const cam = new THREE.PerspectiveCamera(); const n = 0.05, k = n / 900; cam.projectionMatrix.makePerspective(-540 * k, 540 * k, 760 * k, -1160 * k, n, 100); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  return {r, u, bg, sc, g, key, rim, am, cam, lens}; };

export const Shaft: React.FC<{s: ShaftState; torchOn?: boolean}> = ({s, torchOn = true}) => {
  const box = useRef<HTMLDivElement>(null), k = useRef<ReturnType<typeof make> | null>(null);
  useLayoutEffect(() => { if (!k.current) { k.current = make(); k.current.r.domElement.addEventListener('webglcontextlost', () => cancelRender(new Error('WebGL context lost'))); k.current.r.domElement.style.cssText = 'width:1080px;height:1920px;display:block'; box.current!.appendChild(k.current.r.domElement); }
    const {r, u, bg, sc, g, key, rim, am, cam, lens} = k.current; const z = s.torch[2] - s.cam;
    Object.entries({t: s.t, cam: s.cam, vel: s.vel, spin: s.spin, lit: s.lit, flo: s.floor, heat: s.heat, wet: s.wet, deep: s.deep, sq: s.squeeze, lid: s.lid, weld: s.weld, glow: s.glow ?? 1, flash: s.flash, amb: s.ambient}).forEach(([a, v]) => { u[a].value = v; });
    u.torch.value.set(...s.torch); u.shk.value.set(...s.shake); u.rings.value = [...s.rings, ...new Array(8).fill(-99)].slice(0, 8);
    if (r.getContext().isContextLost()) cancelRender(new Error('WebGL context lost')); r.clear(); r.render(bg, cam);
    if (torchOn && z > 0.3) { const d = new THREE.Vector3(Math.cos(s.spin) * 0.92, Math.sin(s.spin * 0.37) * 0.6, -Math.sin(s.spin)).normalize(); g.position.set(s.torch[0] - s.shake[0] / 900 * z, s.torch[1] - s.shake[1] / 900 * z, -z); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      const day = s.cam < 0 ? 1 : 0.6; key.intensity = 2.6 * day; rim.intensity = s.heat > 0.2 ? 3 : 1.6; rim.color.set(s.heat > 0.2 ? 0xff5a1f : 0x9fc4ff); am.intensity = 0.8 * day; lens.color.setScalar(0.25 + 0.75 * Math.min(1, s.lit)); r.clearDepth(); r.render(sc, cam); } });
  return <div ref={box} style={{position: 'absolute', inset: 0}} />; };
