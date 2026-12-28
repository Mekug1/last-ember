// Himmel, dagslys, vejr og mørkets kant.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
import { TID, SNE, VINDSTYRKE, KANT, TAAGE, TAAGEKODE } from './form.js';
const C = h => new THREE.Color(h), cl = (v, a, b) => v < a ? a : v > b ? b : v, bl = (a, b, t) => a + (b - a) * t;
const TEMA = { // top, horisont (= tåge), himmellys, jordlys, sol, solstyrke, himmelstyrke, tåge nær/fjern, stjerner, eksponering
  gry: { top: C('#5f7698'), hor: C('#cfb09c'), hemi: C('#c0cbe4'), jord: C('#5b5148'), sol: C('#ffcf9e'), si: 2.9, hi: 1.7, n: 16, f: 110, st: .12, ex: 1.05 },
  dag: { top: C('#6f8ca6'), hor: C('#c9beb0'), hemi: C('#d2dcea'), jord: C('#6d5a45'), sol: C('#ffe4bd'), si: 4, hi: 1.75, n: 26, f: 125, st: 0, ex: 1.05 },
  aften: { top: C('#54587c'), hor: C('#cf8f68'), hemi: C('#b9b8d4'), jord: C('#5c4337'), sol: C('#ff9a4e'), si: 2.7, hi: 1.35, n: 18, f: 105, st: .15, ex: 1.05 },
  skumring: { top: C('#262b4e'), hor: C('#6b4c62'), hemi: C('#8f8cc0'), jord: C('#33293a'), sol: C('#c98a9a'), si: .8, hi: 1.2, n: 12, f: 80, st: .6, ex: 1.05 },
  nat: { top: C('#0a1230'), hor: C('#1b2a48'), hemi: C('#7f98d4'), jord: C('#2a3042'), sol: C('#a9c0f0'), si: 1.5, hi: 1.75, n: 8, f: 62, st: 1, ex: 1.1 },
  dyb: { top: C('#060407'), hor: C('#0a070b'), hemi: C('#7a6d90'), jord: C('#2a2026'), sol: C('#000000'), si: 0, hi: 3.4, n: 6, f: 46, st: 0, ex: 1.15 },
};
export const nyStemning = () => { const o = {}; for (const k in TEMA.dag) o[k] = TEMA.dag[k].isColor ? C(0) : 0; return o; };
const bland = (u, a, b, t) => { for (const k in u) u[k].isColor ? u[k].copy(a[k]).lerp(b[k], t) : u[k] = bl(a[k], b[k], t); return u; };
export function stemning(u, S, laengde, dyb) {
  if (dyb) return bland(u, TEMA.dyb, TEMA.dyb, 0);
  const K = S.nat ? [[0, 'skumring'], [12, 'nat'], [laengde.nat - 12, 'nat'], [laengde.nat, 'gry']] : [[0, 'gry'], [22, 'dag'], [laengde.dag - 48, 'dag'], [laengde.dag - 16, 'aften'], [laengde.dag, 'skumring']]; let i = 0; while (i < K.length - 2 && S.tid > K[i + 1][0]) i++;
  return bland(u, TEMA[K[i][1]], TEMA[K[i + 1][1]], cl((S.tid - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1));
}

export function lavHimmel() {
  const u = { ...TAAGE, uTop: { value: C(0) }, uHor: { value: C(0) }, uSol: { value: new THREE.Vector3(0, 1, 0) }, uSolF: { value: C('#ffd0a0') }, uStj: { value: 0 }, uNord: { value: 0 }, uNat: { value: 0 }, uSky: { value: 0 }, uBlink: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;${TAAGEKODE}uniform float uStj,uNord,uNat,uSky,uBlink;uniform vec3 uTop,uHor,uSol,uSolF;
      float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(uHor,uTop,1.-pow(1.-y,2.6));
        float s=max(dot(v,uSol),0.);
        if(uNat<.5){c+=uSolF*(pow(s,6.)*.28+pow(s,90.)*.5)*(1.-uSky);c+=uSolF*smoothstep(.9988,.9993,s)*2.*(1.-uSky);}
        else{float mn=smoothstep(.9975,.998,s);vec2 q=v.xz*60.;c=mix(c,vec3(.86,.9,1.)*(.82+.25*n(q)),mn*(1.-uSky*.8));c+=vec3(.35,.45,.8)*pow(s,40.)*.35*(1.-uSky);}
        vec2 sp=v.xz/(1.2+v.y)*95.;vec2 ci=floor(sp);float r=h(ci);vec2 o=fract(sp)-vec2(h(ci+3.1),h(ci+7.7));
        c+=step(.84,r)*smoothstep(.05+.05*h(ci+1.7),.0,length(o))*(.55+.45*sin(uTid*2.+r*90.))*uStj*(1.-uSky)*smoothstep(.02,.25,v.y)*1.3;
        if(uNord>.01&&v.y>.04){vec2 q=normalize(v.xz);float w=n(q*3.+20.+uTid*.05)*2.-1.;float b=v.y-.28-w*.16;float g=exp(-abs(b)*9.)*step(0.,b)+exp(-abs(b)*40.)*step(b,0.);float st=.45+.55*n(q*24.+60.+vec2(w*3.,uTid*.3));c+=mix(vec3(.1,.85,.5),vec3(.45,.2,.75),clamp(b*3.5,0.,1.))*g*st*uNord*.75;}
        float sk=n(v.xz/(v.y+.22)*1.6+uTid*.012)*.6+n(v.xz/(v.y+.22)*4.+uTid*.02)*.4;c=mix(c,mix(uHor,uTop,.45)*.95,smoothstep(.5-.45*uSky,.95-.35*uSky,sk)*(.35+.6*uSky)*smoothstep(0.,.18,v.y));
        float az=atan(v.x,v.z)*30.,t=0.;for(int i=0;i<2;i++){float f=float(i);float k=az*(1.+f*.7)+f*11.;float id=floor(k),x=fract(k)-.5;float hh=.03+.05*h(vec2(id,f))+.03*n(vec2(az*.13,f*5.));t=max(t,step(v.y,hh*(1.-abs(x)*1.55))*(1.-f*.45));}
        c=mix(c,uHor*.62,t*.55);c=mix(c,uHor,smoothstep(.02,-.03,v.y));c+=uBlink*vec3(.6,.65,.9);{float sq=max(dot(v,uSolR),0.);c+=uSolT*(pow(sq,7.)*.6+pow(sq,2.)*.12)*exp(-y*5.);}c+=lystaage(v,70.);
        gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  m.frustumCulled = false; m.renderOrder = -10; m.u = u; return m;
}

// Regn og sne regnes helt på grafikkortet i en kasse, der følger kameraet.
export function lavVejr() {
  const G = new THREE.Group(), u = { uTid: TID, uC: { value: new THREE.Vector3() }, uA: { value: 0 }, uV: { value: new THREE.Vector2() }, uF: { value: C('#b8c8d8') }, uPx: { value: 800 } };
  const wrap = 'vec3 b=vec3(26.,15.,26.);vec3 p=mod(q-uC+b*.5,b)-b*.5+uC;';
  { const N = 900, p = new Float32Array(N * 6), e = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const a = [Math.random() * 26, Math.random() * 15, Math.random() * 26]; p.set([...a, ...a], i * 6); e[i * 2 + 1] = 1; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
    const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: `attribute float e;uniform float uTid;uniform vec3 uC;uniform vec2 uV;varying float a;void main(){vec3 f=vec3(uV.x,-15.,uV.y);vec3 q=position+f*uTid;${wrap}p+=f*.028*e;a=.15+.85*e;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: 'uniform vec3 uF;uniform float uA;varying float a;void main(){gl_FragColor=vec4(uF,a*uA);}' })); m.frustumCulled = false; G.add(m); G.regn = m; }
  { const N = 1100, p = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) p[i] = Math.random() * 26; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: `uniform float uTid,uPx;uniform vec3 uC;uniform vec2 uV;varying float a;void main(){float r=fract(position.x*7.3);vec3 q=position+vec3(uV.x,-1.3-r*1.2,uV.y)*uTid;q.x+=sin(uTid*.9+r*20.)*.5;q.z+=cos(uTid*.7+r*30.)*.5;${wrap}vec4 v=viewMatrix*vec4(p,1.);a=smoothstep(.4,1.6,-v.z);gl_PointSize=min(14.,uPx*(.028+.035*r)/-v.z);gl_Position=projectionMatrix*v;}`, fragmentShader: 'uniform vec3 uF;uniform float uA;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uF,smoothstep(.5,.2,d)*a*uA);}' })); m.frustumCulled = false; G.add(m); G.sne = m; }
  G.u = u; return G;
}

// Mulmet: en levende mur af mørke, der står, hvor bålets magt hører op.
export function lavMulm() {
  const u = { uTid: TID, uF: { value: C('#0c0a14') }, uK: { value: C('#4a3a78') }, uR: { value: 75 }, uH: { value: C(0) } };
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 96, 1, true), new THREE.ShaderMaterial({ uniforms: u, transparent: true, side: THREE.DoubleSide, depthWrite: false, vertexShader: 'varying vec2 v;varying vec3 w;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec2 v;varying vec3 w;uniform float uTid,uR;uniform vec3 uF,uK,uH;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){float l=v.x*uR*6.283;vec2 p=vec2(l*.16,w.y*.2-uTid*.22);float a=n(p+n(p*1.7+uTid*.1)*1.4)*.6+n(p*2.6)*.4;float y=w.y/24.;float al=smoothstep(1.05,.15,y+a*.55);al*=smoothstep(140.,70.,distance(w,cameraPosition));float k=smoothstep(.12,.0,abs(al-.45))*.55;vec3 c=mix(uF,uK,k*a);al=clamp(al*1.05,0.,.96)*smoothstep(.5,4.,distance(w,cameraPosition));c=mix(c,uH,smoothstep(20.,85.,distance(w,cameraPosition))*.8);gl_FragColor=vec4(c,al);\n#include <colorspace_fragment>\n}` }));
  m.frustumCulled = false; m.renderOrder = 4; m.u = u; return m;
}
export { SNE, VINDSTYRKE, KANT, TEMA };
