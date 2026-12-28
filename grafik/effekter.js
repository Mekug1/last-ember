// Ild, partikler, fodspor, lyskreds og korte effekter.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
import { TID } from './form.js';
const R = Math.random, C = new THREE.Color();

export function lavFlamme() { // én plade, der altid vender mod kameraet
  const u = { uTid: TID, uK: { value: 1 }, uF: { value: new THREE.Color('#ff7a1e') }, uI: { value: new THREE.Color('#ffc050') }, uO: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4).translate(0, 1.55, 0), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform float uTid,uK,uO;uniform vec3 uF,uI;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){vec2 p=vec2((v.x-.5)*2.,v.y);float t=uTid*1.7+uO;float a=n(vec2(p.x*2.6,p.y*2.6-t*1.5))*.6+n(vec2(p.x*5.5+3.,p.y*5.-t*2.6))*.4;p.x+=(a-.5)*p.y*1.1;
      float b=(.8-.62*p.y)*(.55+.45*smoothstep(0.,.18,p.y));float f=1.-abs(p.x)/max(b,.02);f=f*1.25-p.y*1.05+(a-.42)*1.35;float al=smoothstep(.02,.32,f)*smoothstep(0.,.07,v.y)*smoothstep(1.,.8,v.y);float k=smoothstep(.35,1.05,f);
      vec3 c=mix(uF*vec3(1.,.55,.5),uF,smoothstep(.08,.4,f));c=mix(c,uI,k);c*=1.5+k*2.4;gl_FragColor=vec4(c*al,al*.6);\n#include <colorspace_fragment>\n}` })); m.renderOrder = 3; m.u = u; return m;
}

export class Partikler { // alt støv, gnister, røg og lysglorier i ét tegnekald
  constructor(n = 420, h = 48) { // uFjern: røg og ildskær længere væk end det tegnes i samme retning, så de kan ses over hele kortet
    this.n = n; this.N = n + h; this.l = []; this.h = h; const g = this.g = new THREE.BufferGeometry(), A = (k, s) => { const a = new THREE.BufferAttribute(new Float32Array(this.N * s), s).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a.array; }; this.p = A('position', 3); this.c = A('farve', 4); this.s = A('str', 2);
    this.u = { uPx: { value: 800 }, uFjern: { value: 100 }, uLys: { value: new THREE.Color(1, 1, 1) } }; this.m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 farve;attribute vec2 str;varying vec4 f;varying float a;uniform float uPx,uFjern;uniform vec3 uLys;void main(){vec4 v=viewMatrix*vec4(position,1.);f=farve;a=str.y*smoothstep(.3,1.3,-v.z);if(a<.5)f.rgb*=uLys;f.a*=str.x>.4?smoothstep(.6,3.,-v.z):smoothstep(.7,2.4,-v.z);float px=uPx*str.x/max(.3,-v.z);if(a>1.5)v.xyz*=1.-min(.6,str.x*.28/length(v.xyz));gl_PointSize=min(900.,px);float L=length(v.xyz);if(L>uFjern)v.xyz*=uFjern/L;gl_Position=projectionMatrix*v;}', fragmentShader: 'varying vec4 f;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float k=a>1.5?pow(max(0.,1.-d),2.2):smoothstep(1.,.35,d);k*=f.a;gl_FragColor=vec4(f.rgb*k*(a>1.5?.55:a>.5?3.2:1.),a>.5?0.:k);\n#include <colorspace_fragment>\n}' })); this.m.frustumCulled = false; this.m.renderOrder = 5;
  }
  ny(o) { if (this.l.length >= this.n) this.l.shift(); this.l.push({ vx: 0, vy: 0, vz: 0, g: 0, s: .1, s2: o.s ?? .1, a: 1, add: 0, mod: 0, ...o, t0: o.t }); }
  spr(x, y, z, n, f, k = 3, op = 2, o = {}) { for (let i = 0; i < n; i++) this.ny({ x, y, z, vx: (R() - .5) * k, vy: R() * op + op * .25, vz: (R() - .5) * k, t: .4 + R() * .7, f, g: -4.5, s: .07 + R() * .08, s2: .02, add: 1, ...o }); }
  roeg(x, y, z, o = {}) { this.ny({ x: x + (R() - .5) * .3, y, z: z + (R() - .5) * .3, vx: .25 + R() * .2, vy: .8 + R() * .6, vz: .1, t: 2.6 + R(), f: '#4a4450', s: .3, s2: 1.5, a: .28, ...o }); }
  opdater(dt, glorier) {
    const { p, c, s } = this; let j = 0; for (let i = this.l.length - 1; i >= 0; i--) { const q = this.l[i]; q.t -= dt; if (q.t <= 0) { this.l.splice(i, 1); continue; } q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.sv) { q.x += Math.sin(q.t * 2.3 + q.sv) * dt * .5; } }
    for (const q of this.l) { const u = q.t / q.t0, a = q.a * Math.min(1, u * 3) * Math.min(1, (1 - u) * 8 + (q.add ? 1 : 0)); C.set(q.f); p[j * 3] = q.x; p[j * 3 + 1] = q.y; p[j * 3 + 2] = q.z; c[j * 4] = C.r; c[j * 4 + 1] = C.g; c[j * 4 + 2] = C.b; c[j * 4 + 3] = a; s[j * 2] = q.s2 + (q.s - q.s2) * u; s[j * 2 + 1] = q.add; j++; }
    for (const q of glorier) { if (j >= this.N) break; C.set(q.f); p[j * 3] = q.x; p[j * 3 + 1] = q.y; p[j * 3 + 2] = q.z; c[j * 4] = C.r; c[j * 4 + 1] = C.g; c[j * 4 + 2] = C.b; c[j * 4 + 3] = q.a; s[j * 2] = q.s; s[j * 2 + 1] = 2; j++; }
    this.g.setDrawRange(0, j); for (const k of ['position', 'farve', 'str']) { const a = this.g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, j * a.itemSize); a.needsUpdate = true; }
  }
}

export class Fodspor { // multipliceres ned i jorden og bleger ud mod hvid, når de forsvinder
  constructor(hoejde, n = 220) {
    this.n = n; this.i = 0; this.h = hoejde; this.l = Array(n).fill(null); const P = [], oval = (z, rx, rz) => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, b = (i + 1) / 8 * 6.2832; P.push(0, 0, z, Math.sin(a) * rx, 0, z + Math.cos(a) * rz, Math.sin(b) * rx, 0, z + Math.cos(b) * rz); } }; oval(.07, .075, .12); oval(-.11, .055, .065);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); this.m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.MultiplyBlending, premultipliedAlpha: true, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide }), n); this.m.frustumCulled = false; this.m.renderOrder = 1; this.O = new THREE.Object3D(); for (let i = 0; i < n; i++) { this.m.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); this.m.setColorAt(i, C.set(1, 1, 1)); } this.t = 0;
  }
  trin(x, z, a, side, liv, s = 1, hov = 0) { const X = x + Math.cos(a) * side * .13 * s, Z = z - Math.sin(a) * side * .13 * s, O = this.O, e = .3, h = this.h, y = h(X, Z); O.position.set(X, y + .035, Z); O.rotation.set(-Math.atan2(h(X + Math.sin(a) * e, Z + Math.cos(a) * e) - y, e), a, Math.atan2(h(X + Math.cos(a) * e, Z - Math.sin(a) * e) - y, e), 'YXZ'); O.scale.set(s * (hov ? 1.3 : 1), 1, s * (hov ? .8 : 1)); O.updateMatrix(); this.m.setMatrixAt(this.i, O.matrix); this.m.instanceMatrix.needsUpdate = true; this.l[this.i] = { t: liv, t0: liv, hov }; this.i = (this.i + 1) % this.n; }
  opdater(dt, sne) { this.t += dt; if (this.t < .25) return; const d = this.t; this.t = 0; this.l.forEach((q, i) => { if (!q) return; q.t -= d; const u = Math.max(0, Math.min(1, q.t / q.t0 * 2)), m = 1 - (sne ? .42 : .55) * u; this.m.setColorAt(i, C.setRGB(m, m, Math.min(1, m + (sne ? .1 * u : 0)))); if (q.t <= 0) this.l[i] = null; }); this.m.instanceColor.needsUpdate = true; }
}

export function lavKreds(hoejde) { // lyskredsens kant, så man kan se, hvor man er tryg
  const N = 128, g = new THREE.BufferGeometry(), p = new Float32Array(N * 2 * 3 + 6), k = new Float32Array(N * 2 + 2), I = []; for (let i = 0; i <= N; i++) { k[i * 2 + 1] = 1; if (i < N) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('k', new THREE.BufferAttribute(k, 1)); g.setIndex(I);
  const u = { uTid: TID, uA: { value: 0 }, uF: { value: new THREE.Color('#ff9a3c') } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'attribute float k;varying float v;varying vec3 w;void main(){v=k;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;varying vec3 w;uniform float uTid,uA;uniform vec3 uF;void main(){float a=atan(w.x,w.z);float s=.55+.45*sin(a*40.+sin(uTid*.8+a*7.)*2.);float d=pow(1.-abs(v-.75)*1.33,6.)+.22*v;gl_FragColor=vec4(uF*max(0.,d)*s*uA,1.);\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 2; m.u = u; let r0 = -1;
  let cx = 0, cz = 0; m.radius = (r, ox = 0, oz = 0) => { if (Math.abs(r - r0) < .02 && ox === cx && oz === cz) return; r0 = r; cx = ox; cz = oz; m.position.set(ox, 0, oz); for (let i = 0; i <= N; i++) for (let j = 0; j < 2; j++) { const w = i / N * 6.28319, q = r - 1.6 + j * 1.8, x = Math.sin(w) * q, z = Math.cos(w) * q; p.set([x, hoejde(x + ox, z + oz) + .1, z], (i * 2 + j) * 3); } g.attributes.position.needsUpdate = true; }; return m;
}

// ---------- flok: mange ens ting nær spilleren i få tegnekald ----------
export class Flok {
  constructor(far, geo, mat, { skygge = false, modtag = false, dybde } = {}) { Object.assign(this, { far, geo, mat, skygge, modtag, dybde, m: new Map(), plads: new Map() }); }
  skift(mat) { this.mat = mat; for (const m of this.m.values()) m.material = mat; }
  // l: Map<nøgle, [{mx: Matrix4, id}]>
  saet(l) {
    this.plads.clear(); for (const [k, m] of this.m) if (!l.has(k)) m.visible = false;
    for (const [k, a] of l) { let m = this.m.get(k); if (!m || m.kap < a.length) { if (m) { this.far.remove(m); m.dispose(); } const n = Math.ceil(a.length * 1.4) + 4; m = new THREE.InstancedMesh(this.geo(k), this.mat, n); m.kap = n; m.frustumCulled = false; m.castShadow = this.skygge; m.receiveShadow = this.modtag; if (this.dybde) m.customDepthMaterial = this.dybde; this.far.add(m); this.m.set(k, m); } m.count = a.length; m.visible = a.length > 0; a.forEach((q, i) => { m.setMatrixAt(i, q.mx); if (q.id !== undefined) this.plads.set(q.id, [m, i, q.mx]); }); m.instanceMatrix.needsUpdate = true; }
  }
}
