// Landskabet: terræn, træer, klipper, bundplanter og ting, der ligger i skovbunden.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
import { land, SOEER, BORG, DYBPORT, VERDEN } from '../sim.js';
import * as D from '../data.js';
import { Form, lager, TID, SNE, LAG, TEX, TAAGE, TAAGEKODE, STOEJ } from './form.js';
import { modelGeo, harModel } from './assets.js';
const { sin: S, cos: K, hypot, max, min, floor, abs, PI } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v, bl = (a, b, t) => a + (b - a) * t, gl = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, par = fn => { fn(1); fn(-1); };

// ---------- højde ----------
export const VAND = -.35;
const steder = [...D.VAGTER, ...DYBPORT, ...Object.values(D.HANDEL).flatMap(h => h.steder || [h])];
const raa = (x, z) => {
  let y = S(x * .031 + 2) * K(z * .027) * 2.3 + S(x * .083 + z * .05) * .8 + K(z * .11 - x * .04) * .45; const f = (px, pz, r, b) => { const d = hypot(x - px, z - pz); if (d < r + b) y *= gl(r, r + b, d); };
  f(0, 0, 16, 24); f(BORG.x, BORG.z, 21, 14); for (const v of steder) f(v.x, v.z, 7, 10);
  for (const s of SOEER) { f(s.x, s.z, s.r + 2, 11); const d = s.r - hypot(x - s.x, z - s.z); if (d > -1.5) y = min(y, -.05 - max(0, d + .6) * .27); }
  return max(-3, y) + max(0, hypot(x, z) - VERDEN.r) * .45;
};
const GR = 2.6, DEL = 26, GN = Math.ceil((VERDEN.r + 22) * 2 / GR / DEL) * DEL, H = new Float32Array((GN + 1) ** 2); for (let i = 0; i <= GN; i++) for (let j = 0; j <= GN; j++) H[i * (GN + 1) + j] = raa((j - GN / 2) * GR, (i - GN / 2) * GR);
export function hoejde(x, z) { if (x > 800) return 0; const u = cl(x / GR + GN / 2, 0, GN - .01), v = cl(z / GR + GN / 2, 0, GN - .01), j = floor(u), i = floor(v), a = u - j, b = v - i, n = GN + 1, p = i * n + j; return max(-1.05, a > b ? H[p] + (H[p + 1] - H[p]) * a + (H[p + n + 1] - H[p + 1]) * b : H[p] + (H[p + n] - H[p]) * b + (H[p + n + 1] - H[p + n]) * a); }

// ---------- jord ----------
const stoej = (x, z) => S(x * .21 + S(z * .13) * 2) * K(z * .19 + S(x * .11) * 2), C = h => new THREE.Color(h);
// stier fra bålet til de faste steder
const stier = [...D.VAGTER, { x: BORG.x + 20, z: BORG.z }, ...DYBPORT].map(q => { const l = hypot(q.x, q.z), n = max(3, floor(l / 14)), P = []; for (let i = 0; i <= n; i++) { const u = i / n, w = S(u * PI) * S(u * 7 + q.x) * min(16, l * .09); P.push([q.x * u - q.z / l * w, q.z * u + q.x / l * w]); } return P; });
export function stiAfst(x, z) { let b = 99; for (const P of stier) for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], ex = P[i + 1][0] - ax, ez = P[i + 1][1] - az, t = cl(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez), 0, 1), d = (x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2; if (d < b * b) b = Math.sqrt(d); } return b; }
// Hver bund er to af ti overflader blandet efter højden i dem, så sten stikker op gennem løv og sne lægger sig i lavninger.
const BL = [['blade', .175, .098, .046], ['mos', .1, .098, .04], ['graes', .15, .125, .055], ['jord', .115, .082, .05], ['sne', .5, .57, .66], ['aske', .085, .074, .072], ['mudder', .05, .04, .026], ['grus', .15, .128, .1], ['sten', .13, .125, .13]];
export function lavJord() {
  const G = new THREE.Group(), n = GN + 1, h = (i, j) => H[cl(i, 0, GN) * n + cl(j, 0, GN)];
  const mat = new THREE.MeshStandardMaterial({ roughness: 1 });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, TAAGE, { uSne: SNE, uFlade: TEX.uFlade, uRelief: TEX.uRelief, uVaad: VAADJ, uKaus: KAUS });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 biom;attribute vec3 plet;varying vec3 vW,vNW,vPl;varying vec4 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vNW=normal;vB=biom;vPl=plet;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW,vNW,vPl;varying vec4 vB;uniform float uSne,uVaad;uniform vec4 uKaus;uniform mediump sampler2DArray uFlade,uRelief;${STOEJ}
      const float LA[9]=float[9](${BL.map(b => LAG[b[0]] + '.').join()});const vec3 FA[9]=vec3[9](${BL.map(b => `vec3(${b.slice(1).join()})`).join()});
      float kau(vec2 p,float t){vec2 i=p;float c=1.;for(int n=0;n<3;n++){float q=t*(1.-3.2/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.006),p.y/(cos(i.y+q)/.006)));}c/=3.;c=1.17-pow(c,1.4);return pow(abs(c),7.);}
      vec3 jr;float jv;`)
      .replace('#include <color_fragment>', `
      float m1=vn(vW.xz*.16),m2=vn(vW.xz*.55+9.),m3=vn(vW.xz*2.3+4.),m=m1*.5+m2*.35+m3*.15,sk=smoothstep(.86,.62,vNW.y),sti=smoothstep(.25,.75,vPl.x+(m3-.5)*.5),lj=smoothstep(.2,.8,vPl.y+(m2-.5)*.5),br=smoothstep(.2,.9,vPl.z+(m3-.5)*.4);
      float w[9];float fri=(1.-sti)*(1.-lj)*(1.-br);
      w[0]=vB.x*fri*smoothstep(.36,.6,m);w[1]=(vB.x*smoothstep(.56,.4,m)*.9+vB.w*smoothstep(.5,.35,m2)*.7)*fri;w[2]=(vB.x*(1.-abs(m2-.5)*3.)*.75+vB.w*.35)*fri;
      w[3]=vB.x*.18+sti*.8*(1.-vB.y)+lj*.75+vB.y*.12;w[4]=vB.y*(1.-sti*.6);w[5]=vB.z*(1.-sti*.5)+lj*.35*m3;w[6]=vB.w*.6*(1.-sti)+br*1.2;w[7]=sti*.5+lj*.45*m2+vB.z*.25*m3;w[8]=sk*1.4;
      int a=0,b=1;if(w[1]>w[0]){a=1;b=0;}for(int i=2;i<9;i++){if(w[i]>w[a]){b=a;a=i;}else if(w[i]>w[b])b=i;}
      vec2 u=vW.xz*.42,u2=vec2(u.y,-u.x)*.93+.37;vec3 c1=texture(uFlade,vec3(u,LA[a])).rgb*4.,c2=texture(uFlade,vec3(u2,LA[b])).rgb*4.;vec3 r1=texture(uRelief,vec3(u,LA[a])).rgb,r2=texture(uRelief,vec3(u2,LA[b])).rgb;
      r2.xy=vec2(.5+(.5-r2.y),r2.x);
      float h1=w[a]+dot(c1,vec3(.12)),h2=w[b]+dot(c2,vec3(.12)),k=clamp((h1-h2)/.3*.5+.5,0.,1.);
      vec3 c=mix(FA[b]*c2,FA[a]*c1,k);jr=mix(r2,r1,k);c*=.62+.76*m;
      float sn=uSne*(1.-vB.y*.4);sn=smoothstep(.98-sn*.95,1.12-sn*.85,m*.8+jr.y*.25+.1)*step(.01,uSne)*smoothstep(-.35,-.1,vW.y)*(1.-lj*.75)*smoothstep(.6,.8,vNW.y);c=mix(c,vec3(.55,.62,.72)*(.86+.28*m3),sn);jr=mix(jr,vec3(.5,.5,.62),sn*.75);
      float dy=max(0.,${VAND.toFixed(2)}-vW.y),vd=max(smoothstep(.5,-.05,vW.y+.35)*step(.01,vPl.z),uVaad*(1.-sn)*(.45+.55*smoothstep(.62,.4,m2)));c*=1.-.42*vd;jr.z=mix(jr.z,.22,vd*.8);
      if(dy>0.){c*=exp(-dy*vec3(1.5,.75,.85));c+=c*kau(mod(vW.xz*1.5,6.2831)-250.,uKaus.w*.55)*uKaus.rgb*smoothstep(0.,.18,dy);}
      jv=dy;diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(jr.z,.15,1.);')
      .replace('#include <normal_fragment_maps>', 'vec2 nq=(jr.xy*2.-1.)*mix(.95,.2,smoothstep(5.,30.,vViewPosition.z));normal=normalize(mat3(viewMatrix)*normalize(vNW+vec3(nq.x,0.,-nq.y)));vec3 nd=max(abs(dFdx(normal)),abs(dFdy(normal)));roughnessFactor=min(1.,roughnessFactor+min(.4,max(nd.x,max(nd.y,nd.z))*.7));');
  };
  for (let bi = 0; bi < GN / DEL; bi++) for (let bj = 0; bj < GN / DEL; bj++) {
    const g = new THREE.BufferGeometry(), m = DEL + 1, P = new Float32Array(m * m * 3), N = new Float32Array(m * m * 3), B = new Float32Array(m * m * 4), L = new Float32Array(m * m * 3), I = [];
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
      const gi = bi * DEL + i, gj = bj * DEL + j, x = (gj - GN / 2) * GR, z = (gi - GN / 2) * GR, k = i * m + j, o = k * 3; P[o] = x; P[o + 1] = H[gi * n + gj]; P[o + 2] = z;
      const nx = h(gi, gj - 1) - h(gi, gj + 1), nz = h(gi - 1, gj) - h(gi + 1, gj), l = hypot(nx, 2 * GR, nz); N[o] = nx / l; N[o + 1] = 2 * GR / l; N[o + 2] = nz / l;
      for (const [a, b] of [[0, 0], [4, 1], [-4, 2], [1, -4], [-2, 4]]) B[k * 4 + max(0, ['skov', 'frost', 'aske', 'sump'].indexOf(land(x + a + stoej(x, z) * 5, z + b + stoej(z, x) * 5)))] += .2;
      const s = stiAfst(x, z), r = hypot(x, z); L[o] = r < VERDEN.r + 9 ? 1 - gl(.6, 3.6, s) : 0; L[o + 1] = 1 - gl(6, 13, r); for (const s of SOEER) L[o + 2] = max(L[o + 2], 1 - gl(-1, 3.6, hypot(x - s.x, z - s.z) - s.r));
      if (i < DEL && j < DEL) I.push(k, k + m + 1, k + 1, k, k + m, k + m + 1);
    }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('biom', new THREE.BufferAttribute(B, 4)); g.setAttribute('plet', new THREE.BufferAttribute(L, 3)); g.setIndex(I); g.computeBoundingSphere(); const k = new THREE.Mesh(g, mat); k.receiveShadow = true; G.add(k);
  }
  return G;
}
export const VAADJ = { value: 0 }, KAUS = { value: new THREE.Vector4(1, 1, 1, 0) }; // våd jord i regn, og lysmønstre på søbunden (farve, tid)
export function lavVand() {
  const u = { uDyb: { value: C('#122a30') }, uTop: { value: C('#5a7f88') }, uHor: { value: C('#5a7f88') }, uIs: { value: 0 }, uSpejl: { value: null }, uSpM: { value: new THREE.Matrix4() }, uSpA: { value: 0 }, uIld: { value: new THREE.Color() }, uSoelv: { value: new THREE.Color() } };
  const mat = new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...TAAGE, ...u }, fog: true, transparent: true, vertexShader: `varying vec3 vW;varying float vD;varying vec4 vS;uniform mat4 uSpM;attribute float rand;\n#include <fog_pars_vertex>\nvoid main(){vD=rand;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vS=uSpM*w;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
    fragmentShader: `uniform float uIs,uSpA;uniform vec3 uDyb,uTop,uHor,uIld,uSoelv;uniform sampler2D uSpejl;varying vec3 vW;varying float vD;varying vec4 vS;\n#include <fog_pars_fragment>\n
      float bo(vec2 p){float t=uTid;return tn(p*.9+vec2(t*.22,t*.13))*.55+tn(p*2.1-vec2(t*.31,-t*.2))*.3+tn(p*4.7+vec2(-t*.5,t*.44))*.15;}
      void main(){vec2 p=vW.xz;float d=max(0.,vD),L=distance(cameraPosition,vW),st=(1.-uIs*.93)*(.55+.45*smoothstep(0.,.4,d));float e=.07,b0=bo(p);vec3 N=normalize(vec3((b0-bo(p+vec2(e,0.)))/e*.2*st,1.,(b0-bo(p+vec2(0.,e)))/e*.2*st));
      vec3 V=(cameraPosition-vW)/L;float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);F=mix(F,.05+.5*F,uIs);vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 himmel=mix(uHor,uTop,1.-pow(1.-R.y,2.6));
      vec3 spj=himmel;if(uSpA>.01){vec2 q=vS.xy/vS.w+N.xz*vec2(.12,.2)*min(1.,9./L);vec4 r=texture2D(uSpejl,clamp(q,.002,.998));spj=mix(himmel,r.rgb,uSpA*r.a);}
      float al=1.-exp(-d*3.2);vec3 c=uDyb*(.8+.4*b0);
      vec3 H1=normalize(V+uSolR);c+=uSoelv*pow(max(dot(N,H1),0.),420.)*3.;vec3 l=uL1-vW;float ll=length(l);c+=uIld*pow(max(dot(N,normalize(V+l/ll)),0.),160.)*8./(1.+ll*ll*.02);
      float is0=tn(p*.7)*.6+tn(p*3.)*.4,rv=abs(tn(p*.55+tn(p*1.3))-.5);vec3 isf=mix(uHor*.55+.04,uTop*.6+.08,is0)+uHor*.35*smoothstep(.02,.0,rv);c=mix(c,isf,uIs*.85);al=mix(al,1.,uIs);
      float skum=smoothstep(.1,.0,d+.05*sin(uTid*.9+b0*9.))*.35*(1.-uIs);float A=clamp(max(al*.93,F)+skum,0.,1.);
      c=mix(c*al,spj,F)/max(max(al*.93,F),.02);c=mix(c,uHor*.8,skum);gl_FragColor=vec4(c,A*smoothstep(-.02,.03,vD));\n#include <fog_fragment>\n}` });
  const G = new THREE.Group();
  for (const s of SOEER) { const R = s.r + 1.6, g = new THREE.RingGeometry(.01, R, 40, 8).rotateX(-PI / 2), p = g.attributes.position, r = new Float32Array(p.count); for (let i = 0; i < r.length; i++) r[i] = max(0, s.r - hypot(p.getX(i), p.getZ(i)) + .6) * .27 + .05 + VAND; g.setAttribute('rand', new THREE.BufferAttribute(r, 1)); const m = new THREE.Mesh(g, mat); m.position.set(s.x, VAND, s.z); m.renderOrder = 1; G.add(m); }
  G.u = u; return G;
}

// ---------- træer ----------
const gren = (F, y, w, l, op, r, f, o) => F.roer([0, y, 0], [K(w) * l, y + op, S(w) * l], r, r * .3, f, { seg: 4, ...o }), blad = (x, y) => max(0, y - 2) * .012;
const TRAE = {
  fyr: v => F => { // høj, skaldet stamme med skæve skyer af nåle øverst
    const b = v ? .35 : -.25; F.loft([[0, -.3, 0, .42], [0, .4, 0, .29], [b * .4, 2.6, 0, .22], [b, 4.8, .1, .17], [b * .7, 6.9, 0, .07]], 7, '#5d4334', { ru: .06, jit: .14 }); F.loft([[b * .72, 3.9, .06, .2], [b, 5, .1, .165]], 7, '#a0623a', { aaben: 1, ru: .05 });
    gren(F, 2.9, v ? 1 : 4, .9, .25, .06, '#4a372c'); gren(F, 3.5, v ? 3.6 : .6, .7, .1, .05, '#4a372c');
    for (const [x, y, z, r, h] of v ? [[1.2, 4.7, .3, 1.25, .42], [-.8, 5.4, .5, 1.35, .48], [.5, 6.2, -.6, 1.4, .52], [.2, 7.1, .1, 1.05, .6]] : [[-1.3, 5, -.4, 1.3, .45], [.7, 5.6, .6, 1.4, .5], [-.4, 6.4, .3, 1.5, .55], [-.1, 7.2, -.2, .95, .62]]) { F.roer([b, y - .6, 0], [x * .7, y - .05, z * .7], .07, .04, '#5d4334', { seg: 4 }); F.kugle(x, y, z, r, h, r * .85, '#33493a', { seg: 7, ra: 3, ru: .17, top: '#4f6a48', tg: .45, bund: '#22332c', vind: blad, jit: .1 }); }
  },
  birk: v => F => {
    const b = v ? .5 : -.35; F.loft([[0, -.2, 0, .24], [b * .15, 1.4, 0, .17], [b * .5, 3.4, .05, .125], [b, 5.4, 0, .05]], 6, '#d9d2c4', { jit: .05 }); const r = F.r; for (let i = 0; i < 9; i++) { const y = .35 + i * .46, x = b * (y / 5.4) ** 1.25, w = r() * 6.28, R = .2 - y * .022; F.flade([[x + K(w) * R, y, S(w) * R], [x + K(w + .9) * R, y + .03, S(w + .9) * R], [x + K(w + .8) * R, y + .11, S(w + .8) * R], [x + K(w + .1) * R, y + .07, S(w + .1) * R]], '#3b3438'); }
    if (v) F.i(.42, 0, .25, 1, G => G.loft([[0, -.2, 0, .13], [.25, 2, 0, .08], [.5, 3.6, 0, .03]], 5, '#cfc7b8'));
    for (const [x, y, z, R, f, t] of [[b + .5, 4.3, .4, .95, '#b8662c', '#d58a36'], [b - .8, 4.8, -.2, 1.05, '#c57a2e', '#e3a03e'], [b + .1, 5.6, -.5, 1.1, '#a9532a', '#cf7c33'], [b + .2, 6.3, .3, .75, '#d08a34', '#edb550'], ...(v ? [[.9, 3.6, .6, .7, '#b8662c', '#d58a36']] : [])]) F.kugle(x, y, z, R, R * .72, R, f, { seg: 7, ra: 4, ru: .2, top: t, bund: '#7d3d24', vind: blad, jit: .13 });
  },
  gran: v => F => { // sneklædt gran med tunge, hængende etager
    F.loft([[0, -.3, 0, .33], [0, 1.6, 0, .2]], 6, '#4b3b38'); const N = v ? 5 : 6, h = v ? 5.4 : 6.8; for (let i = 0; i < N; i++) { const u = i / N, y = 1 + u * h, R = (1 - u) * 1.75 + .28; F.loft([[0, y - .28, 0, R * .7], [0, y - .12, 0, R], [0, y + .5, 0, R * .5], [0, y + h / N + .25, 0, .06]], 8, '#3f5b5c', { ru: .13, drej: i * .37, top: '#dce8ee', tg: .28 + u * .1, bund: '#22363a', vind: blad, jit: .08 }); }
  },
  kulsort: v => F => { // forkullet og flækket, med gløder dybt i revnerne
    const b = v ? .7 : -.4; F.loft([[0, -.3, 0, .46], [.05, .5, 0, .3], [b * .4, 2.3, .1, .21], [b, 4, 0, .12], [b * 1.15, v ? 4.8 : 5.4, 0, .015]], 6, '#2c2628', { ru: .16, jit: .2 }); for (const [y, w, l, o] of v ? [[2, .4, 1.4, .8], [2.9, 3.2, 1.1, .7], [3.5, 1.8, .8, .8]] : [[1.7, 2.6, 1.2, .5], [2.8, .2, 1.5, 1], [3.6, 4, .9, .7]]) { const x = b * (y / 4) ** 1.3; F.i(x, 0, 0, 0, G => { gren(G, y, w, l, o, .08, '#2c2628'); G.roer([K(w) * l * .6, y + o * .6, S(w) * l * .6], [K(w + .7) * l * 1.1, y + o * 1.1 + .3, S(w + .7) * l * 1.1], .035, .008, '#373032', { seg: 3 }); }); }
    for (let i = 0; i < 3; i++) { const y = .3 + i * .42, w = i * 1.7 + (v ? 1 : 0), R = .37 - y * .1; F.flade([[K(w) * R, y - .2, S(w) * R], [K(w + .2) * R, y, S(w + .2) * R], [K(w) * R * .97, y + .28, S(w) * R * .97], [K(w - .14) * R, y, S(w - .14) * R]], '#ff6420', { glow: .9 }); }
  },
  pil: v => F => { // stynet pil: tyk, krum og med slør af hængende grene
    const b = v ? .45 : -.5; F.loft([[0, -.3, 0, .62], [.05, .5, 0, .42], [b * .6, 1.7, .1, .36], [b, 2.7, 0, .5], [b, 3.1, 0, .2]], 7, '#55493a', { ru: .12, jit: .13, top: '#69703c' }); F.kugle(b, 3.75, 0, 1.75, .8, 1.6, '#59683a', { seg: 8, ra: 4, ru: .2, top: '#7c8a48', bund: '#35412a', vind: blad }); F.kugle(b * 2.2, 3.3, .5, 1, .6, .95, '#4e5d36', { seg: 7, ra: 3, ru: .2, top: '#74823f', vind: blad });
    for (let i = 0; i < 17; i++) { const w = i / 17 * 6.283, r = 1.35 + F.r() * .4, x = b + K(w) * r, z = S(w) * r * .92, l = 1.3 + F.r() * 1.3, d = .16; F.flade([[x - S(w) * d, 3.6, z + K(w) * d], [x + S(w) * d, 3.6, z - K(w) * d], [x + K(w) * .3 + S(w) * .05, 3.6 - l * .6, z + S(w) * .3], [x + K(w) * .26, 3.6 - l, z + S(w) * .26]], i % 3 ? '#6d7c42' : '#8a9450', { vind: (X, y) => (3.7 - y) * .05 }); }
  },
};
// Hentede træer (bark og blade fra Poly Haven og ez-tree). Farven her ganges på teksturen, så hver art får sin egen tone.
const BARK = { fyr: [.17, .098, .062], birk: [.4, .39, .37], gran: [.1, .082, .066], kulsort: [.03, .027, .027], pil: [.15, .125, .085] }, LOEV = { fyr: [.62, .74, .5], birk: [.95, .78, .5], gran: [.42, .6, .56], pil: [.85, .95, .6], kulsort: [.3, .3, .3] };
const lin = a => new THREE.Color().setRGB(...a, THREE.LinearSRGBColorSpace), BF = {}, LF = {}; for (const k in BARK) { BF[k] = lin(BARK[k]); LF[k] = lin(LOEV[k]); }
export const traeGeo = lager(k => { const art = k.replace(/\dF?$/, ''); if (harModel(k)) return modelGeo(k, l => l > 99 ? LF[art] : BF[art]); k = k.replace(/F$/, ''); const F = new Form(k.length * 7 + (+k.at(-1) || 0)); TRAE[k.slice(0, -1)](+k.at(-1))(F); return F.geo(); }, 'natur');
export const TRAEARTER = Object.keys(TRAE);
const STUB = { fyr: '#5d4334', birk: '#d9d2c4', gran: '#4b3b38', kulsort: '#2c2628', pil: '#55493a' };

// ---------- bund ----------
const straa = (F, n, h, f, o = {}) => { for (let i = 0; i < n; i++) { const w = F.r() * 6.283, r = F.r() * (o.r || .16), x = K(w) * r, z = S(w) * r, l = h * (.6 + F.r() * .6), b = (F.r() - .5) * .5 * l, v = F.r() * 3.14, e = o.b || .02; F.flade([[x - K(v) * e, 0, z - S(v) * e], [x + K(v) * e, 0, z + S(v) * e], [x + b, l, z + b * .6]], f[i % f.length], { vind: (X, y) => y * y * .3, jit: .15 }); } };
// Et kort er en flad firkant med et billede af en plante. Flere kort på kryds ligner en rigtig busk.
const kort = (F, x, z, w, h, rot, lag, f, o = {}) => { const c = K(rot) * w / 2, s = S(rot) * w / 2, t = o.tilt || 0, X = -S(rot) * t * h, Z = K(rot) * t * h, y = (o.y || 0) - .1 * h, a = [x - c, y, z - s], b = [x + c, y, z + s], d = [x + c + X, y + h, z + s + Z], e = [x - c + X, y + h, z - s + Z], q = { m: 100 + lag, vind: (X, Y) => (o.v ?? .16) * max(0, Y) ** 1.5, jit: .12 }; F.tri(a, b, d, f, q, [[0, 0], [1, 0], [1, 1]]); F.tri(a, d, e, f, q, [[0, 0], [1, 1], [0, 1]]); };
const tot = (F, n, w, h, lag, f, o = {}) => { for (let i = 0; i < n; i++) { const a = i / n * PI + F.r() * .5, r = F.r() * (o.r ?? .12), q = F.r() * 6.28; kort(F, K(q) * r, S(q) * r, w * (.8 + F.r() * .4), h * (.75 + F.r() * .45), a, lag, f[i % f.length], { tilt: (F.r() - .5) * .5, ...o }); } };
const NYE = {
  graes: F => tot(F, 5, .7, .36, 4, ['#d6d8a0', '#c4cf96', '#dccf9c'], { r: .42 }), graes2: F => tot(F, 4, .6, .5, 5, ['#c2b590', '#b5a67e'], { r: .34 }), siv: F => tot(F, 6, .8, 1.7, 9, ['#a9b87c', '#93a56e', '#b9b07c'], { r: .4, v: .06 }),
  bregne: F => { for (let i = 0; i < 7; i++) { const w = i / 7 * 6.283 + F.r() * .4, l = .75 + F.r() * .3, W = .2, h = [0, .34, .42, .24], f = ['#d0c07a', '#d8ac68', '#b4c47c'][i % 3], o = { m: 106, vind: (x, y) => y * .06 }, P = (j, s) => [K(w) * l * j / 3 - S(w) * s * W, h[j], S(w) * l * j / 3 + K(w) * s * W]; for (let j = 0; j < 3; j++) { const a = P(j, -1), b = P(j, 1), c = P(j + 1, 1), d = P(j + 1, -1), v = j / 3, V = (j + 1) / 3; F.tri(a, b, c, f, o, [[0, v], [1, v], [1, V]]); F.tri(a, c, d, f, o, [[0, v], [1, V], [0, V]]); } } },
  lyng: F => tot(F, 5, .6, .42, 7, ['#a8808e', '#987483', '#b0929a'], { r: .22, v: .05 }),
};
const BUNDT = {
  graes: F => straa(F, 9, .42, ['#8d8246', '#75753e', '#a08a4a']), graes2: F => straa(F, 7, .6, ['#a0824a', '#87713e'], { r: .1 }), siv: F => { straa(F, 11, 1.5, ['#6f7d45', '#5b6a3a', '#8a8a50'], { r: .32, b: .03 }); for (let i = 0; i < 3; i++) { const x = (F.r() - .5) * .4, z = (F.r() - .5) * .4; F.roer([x, 0, z], [x, 1.25, z], .012, .012, '#6f7d45', { seg: 3, vind: (X, y) => y * y * .08 }); F.roer([x, 1.2, z], [x, 1.5, z], .045, .04, '#5a3a28', { seg: 5, vind: .13 }); } },
  bregne: F => { for (let i = 0; i < 7; i++) { const w = i / 7 * 6.283 + F.r() * .4, l = .5 + F.r() * .25, P = (u, s) => [K(w) * l * u - S(w) * s, .42 * S(min(1, u * 1.25) * 2.4) + .02, S(w) * l * u + K(w) * s], f = ['#7a6a34', '#8f6a32', '#5f6a38'][i % 3]; F.flade([P(0, 0), P(.35, .1), P(.7, .085), P(1.1, 0), P(.7, -.085), P(.35, -.1)], f, { vind: (x, y) => y * .06 }); } },
  lyng: F => { for (let i = 0; i < 11; i++) { const w = F.r() * 6.283, r = F.r() * .28, l = .2 + F.r() * .18, x = K(w) * r, z = S(w) * r; F.loft([[x * .6, 0, z * .6, .012], [x, l * .6, z, .035], [x * 1.25, l, z * 1.25, .004]], 4, i % 3 ? '#8d4f6e' : '#5b5a38', { jit: .2, vind: .008 }); } },
  busk: F => { for (const [x, z, r] of [[0, 0, .5], [.42, .2, .36], [-.36, .26, .4]]) F.kugle(x, r * .75, z, r, r * .75, r, '#5a5a32', { seg: 6, ra: 4, ru: .24, top: '#86763a', bund: '#33351f', jit: .16, vind: (X, y) => y * .015 }); },
  ungtrae: F => { F.roer([0, 0, 0], [.1, 2, 0], .035, .012, '#6b5a48', { seg: 4 }); for (let i = 0; i < 13; i++) { const y = .6 + i * .115, w = i * 2.4, l = .42 - i * .022; F.roer([.04, y, 0], [K(w) * l, y + .25, S(w) * l], .012, .004, '#6b5a48', { seg: 3 }); F.kugle(K(w) * l, y + .28, S(w) * l, .1, .055, .1, i % 3 ? '#b5702e' : '#9a4a26', { seg: 4, ra: 2, ru: .3, top: '#d3923a', vind: .025 }); } },
  sneknold: F => F.kugle(0, 0, 0, .75, .26, .6, '#dfe8ee', { seg: 8, ra: 4, ru: .1, jit: .03 }), pinde: F => { for (let i = 0; i < 4; i++) { const w = F.r() * 6.283, l = .5 + F.r() * .5, x = (F.r() - .5) * .4; F.roer([x - K(w) * l / 2, .04, -S(w) * l / 2], [x + K(w) * l / 2, .07 + F.r() * .1, S(w) * l / 2], .025, .012, '#5d4a3a', { seg: 4 }); } },
  forkullet: F => { F.loft([[-.9, .12, 0, .15], [0, .15, .1, .13], [.9, .1, -.05, .05]], 6, '#2b2628', { ru: .15, jit: .2 }); F.flade([[-.5, .27, .02], [-.2, .29, .08], [.1, .27, .1], [-.2, .26, .12]], '#ff6420', { glow: .8 }); }, smaasten: F => { for (let i = 0; i < 4; i++) F.sten((F.r() - .5) * .6, .05, (F.r() - .5) * .6, .09 + F.r() * .1, .07 + F.r() * .05, .09 + F.r() * .1, '#7c7a80'); },
  paddehat: F => { for (let i = 0; i < 4; i++) { const x = (F.r() - .5) * .3, z = (F.r() - .5) * .3, h = .08 + F.r() * .1; F.roer([x, 0, z], [x, h, z], .018, .014, '#d8ccb4', { seg: 4 }); F.loft([[x, h - .02, z, .06], [x, h + .03, z, .045], [x, h + .05, z, .01]], 6, '#a3472e'); } },
  aakande: F => { for (const [x, z, r] of [[0, 0, .32], [.5, .3, .24], [-.3, .5, .27]]) { for (let i = 0; i < 8; i++) { if (i === 3) continue; const w = i / 8 * 6.283; F.tri([x, .012, z], [x + K(w + .785) * r, .02, z + S(w + .785) * r], [x + K(w) * r, .02, z + S(w) * r], '#5f7d42', { jit: .1 }); } } for (let i = 0; i < 6; i++) { const w = i * 1.047; F.flade([[0, .03, 0], [K(w - .3) * .1, .09, S(w - .3) * .1], [K(w) * .17, .13, S(w) * .17], [K(w + .3) * .1, .09, S(w + .3) * .1]], '#eedbe6', { glow: .1 }); } },
};
const KRAT = [.62, .6, .34], UNG = [.95, .72, .42], GRENF = [.95, .9, .85];
export const bundGeo = lager(k => { const v = k.charCodeAt(k.length - 1) % 2; if (k === 'busk' && harModel('busk' + v)) return modelGeo('busk' + v, l => lin(l > 99 ? KRAT : BARK.pil)); if (k === 'ungtrae' && harModel('ungtrae0')) return modelGeo('ungtrae0', l => lin(l > 99 ? UNG : BARK.birk)); if (k === 'pinde' && harModel('gren0')) return modelGeo('gren0', () => lin(GRENF)); if (k === 'forkullet' && harModel('stamme')) return modelGeo('stamme', () => lin([.22, .2, .21]), .62);
  const F = new Form(k.length + k.charCodeAt(0)); (NYE[k] || BUNDT[k])(F); return F.geo(); }, 'natur');
// hvad der gror hvor: [art, vægt, skala]
export const FLORA = { skov: [['graes', 5, 1], ['graes2', 2, 1], ['bregne', 3.4, .95], ['lyng', 2, 1.2], ['busk', 1.1, 1.3], ['ungtrae', .6, 1.3], ['pinde', 1, 1], ['smaasten', .6, 1], ['paddehat', .5, 1.2]], frost: [['graes2', 1.4, .8], ['sneknold', 2, 1], ['smaasten', .7, 1.3], ['pinde', .7, 1], ['lyng', .7, 1]], aske: [['forkullet', .9, 1], ['smaasten', 1.4, 1.2], ['graes2', .7, .7], ['pinde', 1.2, 1.2]], sump: [['graes', 3, 1.3], ['siv', 2.2, 1], ['bregne', 2, 1.4], ['busk', 1, 1.4], ['paddehat', .8, 1.6]] };

// ---------- klipper og ting ----------
const TING = {
  klippe0: F => { F.sten(0, .35, 0, .95, .75, .8, '#77747a', { ra: 5, seg: 7, top: '#7f8358', tg: .75, bund: '#4a484e' }); F.sten(.75, .15, .45, .45, .38, .4, '#85828a'); }, klippe1: F => { F.sten(-.15, .5, 0, .62, 1.05, .6, '#6f6c74', { ra: 5, seg: 7, top: '#7f8358', tg: .7 }); F.sten(.6, .12, -.3, .5, .42, .5, '#7d7a82'); F.sten(-.7, .1, .35, .35, .28, .35, '#8a878e'); },
  skrot: F => { F.kasse(0, .1, 0, .5, .05, .34, '#8b8792', { ry: .4, rz: .15 }); F.loft([[-.25, .1, .12, .06], [.18, .26, .2, .06]], 7, '#6d6a78'); F.i(.2, .2, -.12, .4, G => { for (let i = 0; i < 8; i++) { const w = i / 8 * 6.283, v = w + .5; G.kasse(K(w) * .17, S(w) * .17, 0, .07, .07, .06, '#b07848', { rz: w }); G.flade([[K(w) * .15, S(w) * .15, .02], [K(v) * .15, S(v) * .15, .02], [K(v) * .09, S(v) * .09, .02], [K(w) * .09, S(w) * .09, .02]], '#9a6238'); } }, 1, -.9); F.roer([-.3, .03, -.2], [.05, .03, -.32], .018, .018, '#a9a5b0', { seg: 4 }); },
  baer: F => { F.kugle(0, .24, 0, .42, .27, .42, '#435a34', { seg: 7, ra: 4, ru: .2, top: '#62763c' }); for (let i = 0; i < 13; i++) { const w = i * 2.4, u = .25 + i / 13 * .75; F.kugle(K(w) * .43 * u, .53 - u * u * .3, S(w) * .43 * u, .05, .05, .05, '#d8303c', { seg: 5, ra: 3, glow: .18 }); } }, svamp: F => { for (const [x, z, s] of [[0, 0, 1], [.22, .12, .7], [-.14, .2, .55]]) { F.loft([[x, 0, z, .035 * s], [x, .16 * s, z, .045 * s], [x, .25 * s, z, .15 * s], [x, .24 * s, z, .1 * s], [x, .19 * s, z, .02]], 8, '#e8a02f', { ru: .08, glow: .1 }); } },
  kul: F => { for (const [x, y, z, r] of [[0, .13, 0, .22], [.26, .1, .12, .16], [-.2, .09, .16, .15], [.05, .3, .06, .14]]) F.sten(x, y, z, r, r * .8, r, '#29262e', { jit: .25, ru: .2 }); F.flade([[-.05, .34, .12], [.06, .36, .14], [.03, .24, .22]], '#ff6a24', { glow: .8 }); }, klaede: F => { F.kasse(0, .07, 0, .6, .1, .42, '#9a4a62', { ry: .3 }); F.kasse(.03, .16, 0, .48, .08, .36, '#c9a27c', { ry: -.15 }); F.flade([[-.25, .21, .1], [.1, .22, .22], [.3, .05, .42], [-.1, .02, .4]], '#b55f76'); },
  olie: F => { F.loft([[0, .02, 0, .2], [0, .3, 0, .235], [0, .58, 0, .2]], 9, '#5f4636', { jit: .13 }); for (const y of [.12, .46]) F.loft([[0, y, 0, .235], [0, y + .05, 0, .24]], 9, '#8b8792'); F.kugle(.24, .32, 0, .035, .045, .035, '#ffb040', { glow: .4, seg: 5, ra: 3 }); }, tjaere: F => { F.loft([[0, .02, 0, .28], [0, .4, 0, .34], [0, .78, 0, .28]], 9, '#2b2426'); for (const y of [.15, .58]) F.loft([[0, y, 0, .335], [0, y + .06, 0, .34]], 9, '#6d6a78'); },
  roefroe: F => { straa(F, 8, .5, ['#7f9646', '#93a850'], { r: .08, b: .035 }); F.kugle(0, .03, 0, .13, .11, .13, '#c06a90', { seg: 7, ra: 4 }); }, graeskarfroe: F => { F.loft([[0, .01, 0, .1], [0, .08, 0, .24], [0, .2, 0, .26], [0, .3, 0, .16], [0, .29, 0, .03]], 10, '#de7a2a', { ru: .04, jit: .12 }); F.roer([0, .28, 0], [.05, .42, .02], .03, .018, '#5d6b34', { seg: 4 }); }, havrefroe: F => { straa(F, 10, .75, ['#c9a850', '#dcb95e'], { r: .1 }); },
  havre: F => { F.loft([[0, 0, 0, .2], [0, .32, 0, .07], [0, .62, 0, .2]], 8, '#d2ab52', { jit: .2, ru: .12 }); F.loft([[0, .29, 0, .085], [0, .36, 0, .085]], 7, '#9a3b2c'); for (let i = 0; i < 16; i++) { const w = i * 2.4, r = .05 + i * .012; F.loft([[K(w) * r, .6, S(w) * r, .02], [K(w) * r * 1.6, .85, S(w) * r * 1.6, .03], [K(w) * r * 2, .95, S(w) * r * 2, .004]], 4, i % 2 ? '#e6c56c' : '#cfa348', { vind: .012 }); } },
  tordensten: F => { F.sten(0, .16, 0, .2, .2, .18, '#2f6f74', { ru: .25 }); F.loft([[-.02, .1, .1, .05], [.04, .3, .14, .03], [.02, .45, .1, .004]], 4, '#7ff0e0', { glow: 1 }); F.loft([[.1, .1, 0, .04], [.17, .34, -.03, .004]], 4, '#7ff0e0', { glow: 1 }); }, sodsten: F => { for (const [x, z, h] of [[0, 0, .5], [.14, .06, .32], [-.12, .08, .28]]) F.loft([[x, 0, z, .07], [x * 1.2, h * .7, z, .075], [x * 1.3, h, z, .004]], 5, '#a04cc4', { glow: .45 }); },
  maanelyng: F => { for (let i = 0; i < 9; i++) { const w = i * 2.4, r = .05 + i * .02; F.roer([K(w) * r * .5, 0, S(w) * r * .5], [K(w) * r, .35 + i * .02, S(w) * r], .012, .006, '#4c6a5c', { seg: 3 }); F.kugle(K(w) * r, .38 + i * .02, S(w) * r, .035, .05, .035, '#c8e8ff', { glow: 1.3, seg: 5, ra: 3 }); } },
  saek: F => { F.loft([[0, .02, 0, .2], [0, .18, 0, .27], [0, .38, 0, .2], [0, .46, 0, .06], [0, .56, 0, .13]], 8, '#b08a58', { ru: .06 }); F.loft([[0, .44, 0, .08], [0, .49, 0, .08]], 7, '#8c3b34'); }, saekTabt: F => { F.loft([[0, .02, 0, .22], [0, .2, 0, .3], [0, .42, 0, .22], [0, .5, 0, .07], [0, .62, 0, .15]], 8, '#7a4a3c', { ru: .06 }); F.loft([[0, .48, 0, .09], [0, .53, 0, .09]], 7, '#ffb040', { glow: 1 }); },
  frisk: F => { F.kugle(0, .15, 0, .14, .14, .14, '#8d8a94'); },
};
const HENTET = { klippe0: ['kampesten', () => [.13, .125, .11], 1.05, .5], klippe1: ['klippe', () => [.12, .115, .105], 1.05, .5], olie: ['toende', () => [1, .95, .85], .82], tjaere: ['toende', () => [.3, .27, .27], 1], stubfyr: ['stub', () => [1, .85, .72], .62], stubbirk: ['stub', () => [1.35, 1.3, 1.2], .52], stubgran: ['stub', () => [.85, .8, .75], .6], stubkulsort: ['stub', () => [.2, .19, .19], .62], stubpil: ['stub', () => [1, .95, .7], .8] };
export const tingGeo = lager(k => { const m = HENTET[k]; if (m && harModel(m[0])) return modelGeo(m[0], l => lin(m[1]()), m[2], m[3]); const F = new Form(k.length + 3); if (k.startsWith('stub')) { F.loft([[0, -.2, 0, .36], [0, .1, 0, .27], [0, .42, 0, .24]], 8, STUB[k.slice(4)], { ru: .07 }); F.loft([[0, .42, 0, .22], [0, .435, 0, .21]], 8, k === 'stubkulsort' ? '#4a4144' : '#c9a06a', { ru: .07 }); } else (TING[k] || TING.saek)(F); return F.geo(); }, 'natur');
export const harTing = k => k in TING;
