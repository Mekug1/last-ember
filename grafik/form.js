// Byggeklods til alle modeller: samler facetterede former i én geometri med farve, glød, vind og led.
// Én figur = ét tegnekald, så mange dyr kan være på skærmen på en telefon.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
import { LAG, TEX } from './assets.js';

const farver = new Map(), V = THREE.Vector3;
const far = h => { let c = farver.get(h); if (!c) farver.set(h, c = new THREE.Color(h)); return c; };
export function frng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const _a = new V(), _b = new V(), _c = new V(), _n = new V(), { min, max, abs, round, hypot, sqrt } = Math;
// Hvilken overflade hører til en farve? Reglen afhænger af, hvad der bygges.
const HUD = new Set(['#d9a57c', '#c98f66', '#9a6a48', '#e8c0a0']), METAL = new Set(['#5a5862', '#a3a2ad', '#c9a24a', '#8b8792', '#6d6a78', '#a9a5b0', '#8d929a', '#b07848', '#9a6238']), hsl = {};
function overflade(art, f, glow) {
  if (glow > .3) return LAG.glat; if (METAL.has(f)) return LAG.metal; if (HUD.has(f)) return LAG.hud; const { h, s, l } = far(f).getHSL(hsl, THREE.SRGBColorSpace), brun = h > .03 && h < .13;
  if (art === 'pels') return LAG.pels; if (art === 'skaellet') return s < .14 && l > .6 ? LAG.hud : LAG.laeder; if (art === 'folk') return s < .1 && l > .4 ? LAG.metal : brun && l < .42 ? LAG.laeder : LAG.uld;
  if (h > .1 && h < .14 && s > .38 && l > .38) return LAG.straa; if (brun && s > .12 || h > .9 && s < .32 && l < .42) return LAG.planker; if (h > .13 && h < .3 && s > .15) return LAG.mossten; if (s < .14) return LAG.sten; return art === 'natur' ? LAG.glat : LAG.uld;
}
const SKALA = [1, .55, .8, .55, 1, .7, 1.6, 2.6, 1.9, 2.4, .7, .7, .7, .7, .5, .45, .4, .4, .35];
const KNAEK = { pels: .2, skaellet: .2, folk: .3, byg: .72, natur: .5 };

export class Form {
  constructor(fro = 1) { this.p = []; this.n = []; this.f = []; this.t = []; this.g = []; this.v = []; this.b = []; this.l = []; this.j = []; this.leds = [{ n: 'rod', far: -1, p: [0, 0, 0] }]; this.k = 0; this.r = frng(fro); this.m = null; this.art = Form.art; this.fin = this.art === 'pels' || this.art === 'folk' || this.art === 'skaellet'; }
  // led(navn, far, x, y, z): nyt led. Alt, der bygges bagefter, hænger fast i det. Koordinater er altid modellens egne.
  led(n, fa, x, y, z) { this.leds.push({ n, far: this.leds.findIndex(l => l.n === fa), p: [x, y, z] }); this.k = this.leds.length - 1; return this; }
  paa(n) { this.k = this.leds.findIndex(l => l.n === n); return this; }
  // i(x,y,z,ry,fn,s): byg i et flyttet/drejet koordinatsystem
  i(x, y, z, ry, fn, s = 1, rx = 0, rz = 0) { const f = this.m, m = new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V(s, s, s)); this.m = f ? f.clone().multiply(m) : m; fn(this); this.m = f; return this; }
  // o.m vælger overflade (LAG). uv er i meter, så teksturen har samme størrelse overalt, og årer følger den lange led.
  tri(a, b, c, f, o = {}, uv) {
    _a.fromArray(a); _b.fromArray(b); _c.fromArray(c);
    if (!uv) { _n.crossVectors(_b.clone().sub(_a), _c.clone().sub(_a)); const x = abs(_n.x), y = abs(_n.y), z = abs(_n.z), P = y > x && y > z ? q => [q[0], q[2]] : x > z ? q => [q[2], q[1]] : q => [q[0], q[1]]; uv = [P(a), P(b), P(c)]; }
    if (this.m) { _a.applyMatrix4(this.m); _b.applyMatrix4(this.m); _c.applyMatrix4(this.m); }
    const Q = [[_a.x, _a.y, _a.z], [_b.x, _b.y, _b.z], [_c.x, _c.y, _c.z]]; _n.crossVectors(_b.sub(_a), _c.sub(_a)); const l = _n.length(); if (l < 1e-9) return; _n.divideScalar(l);
    const g = o.glow || 0, lag = o.m ?? overflade(this.art, f, g), sk = SKALA[lag] ?? 1, far1 = [f, o.top, o.tg ?? .55, o.bund], j = this.fin ? 1 : 1 + (this.r() - .5) * (o.jit ?? .07);
    Q.forEach((P, i) => { this.p.push(...P); this.n.push(_n.x, _n.y, _n.z); this.t.push(uv[i][0] * sk, uv[i][1] * sk); this.f.push(far1); this.j.push(j); this.g.push(g); this.l.push(lag); this.v.push(typeof o.vind === 'function' ? o.vind(...P) : o.vind || 0); this.b.push(this.k); });
  }
  // loft: ringe [x,y,z,bredde,højde] langs en ryg. Kernen i alle kroppe. Figurer får bløde kurver mellem ringene.
  loft(R, seg, f, o = {}) {
    if (this.fin && seg > 4 && R.length > 2) { const n = R.length, Q = R.map(q => [q[0], q[1], q[2], q[3], q[4] ?? q[3]]), U = []; for (let i = 0; i < n - 1; i++) { const a = Q[max(0, i - 1)], b = Q[i], c = Q[i + 1], d = Q[min(n - 1, i + 2)]; U.push(b, b.map((_, k) => { const m = (b[k] + c[k]) / 2, w = m + (b[k] + c[k] - a[k] - d[k]) / 14; return k > 2 ? max(min(b[k], c[k]) * .96, w) : w; })); } U.push(Q[n - 1]); R = U; }
    const s0 = seg; if (seg > 4) seg = this.fin ? round(seg * 1.6) : seg < 9 ? round(seg * 1.4) : seg; const ru = (o.ru || 0) * (this.fin || seg !== s0 ? .75 : 1);
    const n = R.length, e = R[n - 1], op = o.op || (abs(e[1] - R[0][1]) > hypot(e[0] - R[0][0], e[2] - R[0][2]) ? [0, 0, 1] : [0, 1, 0]), O = new V(...op), T = new V(), S = new V(), U = new V(); let om = 0, L = 0; const len = R.map((q, i) => { om = max(om, (q[3] + (q[4] ?? q[3])) * Math.PI); return L += i ? hypot(q[0] - R[i - 1][0], q[1] - R[i - 1][1], q[2] - R[i - 1][2], (q[3] - R[i - 1][3]) * .8) : 0; });
    const rs = R.map((q, i) => {
      const a = R[max(0, i - 1)], b = R[min(n - 1, i + 1)]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); S.crossVectors(O, T); if (S.lengthSq() < 1e-4) S.set(1, 0, 0); S.normalize(); U.crossVectors(T, S);
      const rx = q[3], ry = q[4] ?? rx, pts = []; for (let j = 0; j < seg; j++) { const w = (j + (o.drej ?? .5)) / seg * 6.2832, k = 1 + (ru ? (this.r() - .5) * 2 * ru : 0), cx = Math.cos(w) * rx * k, cy = Math.sin(w) * ry * k; pts.push([q[0] + S.x * cx + U.x * cy, q[1] + S.y * cx + U.y * cy, q[2] + S.z * cx + U.z * cy]); } return pts;
    });
    const W = (i, j) => [j / seg * om, len[i]]; for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const k = (j + 1) % seg, a = rs[i][j], b = rs[i][k], c = rs[i + 1][k], d = rs[i + 1][j]; this.tri(a, b, c, f, o, [W(i, j), W(i, j + 1), W(i + 1, j + 1)]); this.tri(a, c, d, f, o, [W(i, j), W(i + 1, j + 1), W(i + 1, j)]); }
    if (!o.aaben) for (let j = 1; j < seg - 1; j++) { this.tri(rs[0][0], rs[0][j + 1], rs[0][j], f, o); this.tri(rs[n - 1][0], rs[n - 1][j], rs[n - 1][j + 1], f, o); }
    return this;
  }
  roer(a, b, r1, r2, f, o = {}) { return this.loft([[...a, r1], [...b, r2]], o.seg || 6, f, o); }
  kugle(x, y, z, rx, ry, rz, f, o = {}) { let n = o.ra || 5; if (!this.fin && n > 3) n = round(n * 1.4); const R = []; for (let i = 0; i <= n; i++) { const w = i / n * Math.PI, s = max(.02, Math.sin(w)); R.push([x, y - Math.cos(w) * ry, z, rx * s, rz * s]); } return this.loft(R, o.seg || 7, f, { ...o, op: [0, 0, 1] }); }
  sten(x, y, z, rx, ry, rz, f, o = {}) { return this.kugle(x, y, z, rx, ry, rz, f, { ru: .16, seg: 6, ra: 4, jit: .1, ...o }); }
  kasse(x, y, z, w, h, d, f, o = {}) {
    const g = () => { const P = []; for (const Y of [-h / 2, h / 2]) for (const [X, Z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const t = Y > 0 ? o.til ?? 1 : 1; P.push([X * w / 2 * t, Y, Z * d / 2 * t]); }
      const lang = w > h && w > d ? 0 : d > h ? 2 : 1, st = this.r() * 5, q = (a, b, c, e, ax) => { const v = ax === lang ? (ax + 1) % 3 : lang, u = 3 - ax - v, M = i => [P[i][u] + st, P[i][v] + st]; this.tri(P[a], P[b], P[c], f, o, [M(a), M(b), M(c)]); this.tri(P[a], P[c], P[e], f, o, [M(a), M(c), M(e)]); }; q(4, 7, 6, 5, 1); q(0, 1, 2, 3, 1); q(0, 4, 5, 1, 2); q(1, 5, 6, 2, 0); q(2, 6, 7, 3, 2); q(3, 7, 4, 0, 0); };
    return this.i(x, y, z, o.ry || 0, g, 1, o.rx || 0, o.rz || 0);
  }
  flade(P, f, o = {}) { for (let i = 1; i < P.length - 1; i++) { this.tri(P[0], P[i], P[i + 1], f, o); this.tri(P[0], P[i + 1], P[i], f, o); } return this; }
  get trekanter() { return this.p.length / 9; }
  // Skygge i kroge (ambient occlusion): formen lægges i et groft gitter, og hvert hjørne ser sig om efter naboer.
  kroge(N) {
    const p = this.p, n = p.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i++) { const a = i % 3; lo[a] = min(lo[a], p[i]); hi[a] = max(hi[a], p[i]); }
    const c = max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 34 + 1e-4, D = [0, 1, 2].map(a => Math.ceil((hi[a] - lo[a]) / c) + 3), G = new Uint8Array(D[0] * D[1] * D[2]), ix = (x, y, z) => { x = (x - lo[0]) / c + 1 | 0; y = (y - lo[1]) / c + 1 | 0; z = (z - lo[2]) / c + 1 | 0; return x < 0 || y < 0 || z < 0 || x >= D[0] || y >= D[1] || z >= D[2] ? -1 : x + D[0] * (y + D[1] * z); };
    for (let t = 0; t < n; t += 3) { if (this.g[t] > .3) continue; const o = t * 3, e1 = [0, 1, 2].map(a => p[o + 3 + a] - p[o + a]), e2 = [0, 1, 2].map(a => p[o + 6 + a] - p[o + a]), m = min(14, Math.ceil(max(hypot(...e1), hypot(...e2)) / c * 1.3) + 1); for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const q = ix(p[o] + (e1[0] * i + e2[0] * j) / m, p[o + 1] + (e1[1] * i + e2[1] * j) / m, p[o + 2] + (e1[2] * i + e2[2] * j) / m); if (q >= 0) G[q] = 1; } }
    const R = []; for (let i = 0; i < 14; i++) { const y = 1 - (i + .5) / 7, r = sqrt(1 - y * y), w = i * 2.4; R.push([Math.cos(w) * r, y, Math.sin(w) * r]); }
    return (i, nx, ny, nz) => { const x = p[i * 3] + nx * c * 1.6, y = p[i * 3 + 1] + ny * c * 1.6, z = p[i * 3 + 2] + nz * c * 1.6; let s = 0, w = 0; for (const [a, b, d] of R) { const k = a * nx + b * ny + d * nz; if (k < .12) continue; w += k; for (const l of [1.2, 2.6, 4.6]) { const q = ix(x + a * c * l, y + b * c * l, z + d * c * l); if (q >= 0 && G[q]) { s += k * (1.15 - l * .13); break; } } } return 1 - .72 * min(1, s / w * 1.25); };
  }
  geo() {
    const p = this.p, n = this.p.length / 3, K = KNAEK[this.art] ?? .72, H = new Map(), nk = i => round(p[i * 3] * 4e3) + ',' + round(p[i * 3 + 1] * 4e3) + ',' + round(p[i * 3 + 2] * 4e3) + ',' + this.b[i];
    for (let i = 0; i < n; i++) { const k = nk(i), l = H.get(k); l ? l.push(i) : H.set(k, [i]); }
    const ao = n < 45000 ? this.kroge() : () => 1, P = [], Nn = [], C = [], G = [], W = [], B = [], T = [], L = [], I = [], M = new Map(), vind = this.v.some(x => x);
    for (const l of H.values()) for (const i of l) {
      const ax = this.n[i * 3], ay = this.n[i * 3 + 1], az = this.n[i * 3 + 2]; let x = 0, y = 0, z = 0; for (const j of l) { const bx = this.n[j * 3], by = this.n[j * 3 + 1], bz = this.n[j * 3 + 2]; if (ax * bx + ay * by + az * bz > K) { x += bx; y += by; z += bz; } } const q = hypot(x, y, z) || 1; x /= q; y /= q; z /= q; if (q < .01) { x = ax; y = ay; z = az; } const kort = this.l[i] > 99 && this.l[i] < 200; if (kort) { x = p[i * 3] * .5; y = .9; z = p[i * 3 + 2] * .5; const e = hypot(x, y, z); x /= e; y /= e; z /= e; } // blade på kort lyses som en rund plante
      const key = nk(i) + '|' + round(x * 40) + ',' + round(y * 40) + ',' + round(z * 40) + '|' + round(this.t[i * 2] * 300) + ',' + round(this.t[i * 2 + 1] * 300) + '|' + this.f[i][0] + (this.f[i][1] || '') + this.g[i] + this.l[i] + round(this.j[i] * 50); let o = M.get(key);
      if (o === undefined) {
        M.set(key, o = P.length / 3); P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); Nn.push(x, y, z); T.push(this.t[i * 2], this.t[i * 2 + 1]); G.push(this.g[i]); W.push(this.v[i]); B.push(this.b[i]); L.push(this.l[i]);
        const [f, top, tg, bund] = this.f[i], c = _f.copy(far(f)), s = (a, b, v) => { v = min(1, max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }; if (top !== undefined) c.lerp(far(top), s(tg - .3, tg + .2, y)); if (bund !== undefined) c.lerp(far(bund), s(-.05, -.6, y)); if (this.art === 'folk' && !(this.g[i] > .3)) { const g = c.r * .3 + c.g * .6 + c.b * .1; c.lerp(_g.setRGB(g * 1.04, g, g * .94, THREE.LinearSRGBColorSpace), .3); } const a = this.g[i] > .3 ? 1 : kort ? min(1, .4 + p[i * 3 + 1] * 1.6) : ao(i, x, y, z) * this.j[i]; C.push(c.r * a, c.g * a, c.b * a);
      } I[i] = o;
    }
    const g = new THREE.BufferGeometry(), F = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); F('position', P, 3); F('normal', Nn, 3); F('uv', T, 2); F('color', C, 3); F('glow', G, 1); F('lag', L, 1); F('vind', W, 1); g.setIndex(I);
    if (this.leds.length > 1) { const si = new Uint8Array(B.length * 4), sw = new Float32Array(B.length * 4); B.forEach((b, i) => { si[i * 4] = b; sw[i * 4] = 1; }); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); }
    g.computeBoundingSphere(); g.userData.leds = this.leds; return g;
  }
}
Form.art = 'byg'; const _f = new THREE.Color(), _g = new THREE.Color();

// ---------- fælles værdier for hele verden ----------
export const TID = { value: 0 }, VINDSTYRKE = { value: .5 }, GLOED = { value: 1 }, SNE = { value: 0 }, VAAD = { value: 0 };
export const KANT = { value: new THREE.Color(.1, .12, .2) }; // kantlys (fresnel), så figurer kan skelnes i mørket
export const HUL = { value: 0 }; // løv nærmere kameraet end så mange meter tyndes ud, så man ikke får blade i øjnene
// Tåge med dybde: tynder ud opad, driver i skyer, og lyser op omkring sol, måne, bål og lygte.
export const TAAGE = { uTid: TID, uTaet: { value: .01 }, uSolR: { value: new V(0, 1, 0) }, uSolT: { value: new THREE.Color() }, uL1: { value: new V(0, 2, 0) }, uL1F: { value: new THREE.Color() }, uL2: { value: new V() }, uL2F: { value: new THREE.Color() } };
export const STOEJ = `float h21(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}`;
export const TAAGEKODE = `uniform float uTid,uTaet;uniform vec3 uSolR,uSolT,uL1,uL1F,uL2,uL2F;
float th(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float tn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(th(i),th(i+vec2(1,0)),f.x),mix(th(i+vec2(0,1)),th(i+1.),f.x),f.y);}
float skin1(vec3 rd,float L,vec3 p){vec3 q=cameraPosition-p;float b=dot(rd,q),s=1./sqrt(max(.35,dot(q,q)-b*b+.35));return s*(atan((L+b)*s)-atan(b*s));}
vec3 lystaage(vec3 rd,float L){return uL1F*skin1(rd,L,uL1)+uL2F*skin1(rd,L,uL2);}
vec3 taage(vec3 c,vec3 d,vec3 far,float fn){float L=length(d);vec3 rd=d/L;float k=rd.y*.17;k=abs(k)<1e-3?1e-3:k;float od=uTaet*exp(-.17*max(cameraPosition.y,-1.))*(1.-exp(-min(k*L,20.)))/k;
vec2 m=cameraPosition.xz+rd.xz*min(L,26.)*.6;od*=.35+1.3*tn(m*.09+uTid*vec2(.05,.03));float f=1.-(1.-fn)*exp(-od);float s=max(dot(rd,uSolR),0.);vec3 t=far+uSolT*(pow(s,7.)*.6+pow(s,2.)*.12);return mix(c,t,f)+lystaage(rd,L);}`;
{ const C = THREE.ShaderChunk; C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vTd;\n#endif'; C.fog_vertex = '#ifdef USE_FOG\nvTd=transpose(mat3(viewMatrix))*mvPosition.xyz;\n#endif'; C.fog_pars_fragment = `#ifdef USE_FOG\nuniform vec3 fogColor;varying vec3 vTd;uniform float fogNear,fogFar;${TAAGEKODE}\n#endif`; C.fog_fragment = '#ifdef USE_FOG\ngl_FragColor.rgb=taage(gl_FragColor.rgb,vTd,fogColor,smoothstep(fogNear,fogFar,length(vTd)));\n#endif'; }

// Hjørneprogrammet er fælles for billede og skygge, så blade kaster skygge, hvor de er.
const HJ = `attribute float glow;attribute float vind;attribute float lag;varying float vGlow,vTop;varying vec2 vUvm;flat varying float vLag;varying vec3 vTon;uniform float uTidV,uVind;`;
const HB = `vGlow=glow;vUvm=vec2(uv.x,1.-uv.y);vLag=lag;vTon=vec3(1.);
  #ifdef USE_INSTANCING
    vec3 vp=instanceMatrix[3].xyz;
  #else
    vec3 vp=modelMatrix[3].xyz;
  #endif
  {float r=fract(sin(dot(vp.xz,vec2(12.9898,78.233)))*43758.5453);if(lag>99.5&&lag<199.5)vTon=vec3(.86+.3*r,.86+.24*fract(r*7.3),.8+.3*fract(r*3.1));else if(lag>.5)vTon=vec3(.92+.16*r);
  if(vind>0.){float a=uTidV*1.15+vp.x*.21+vp.z*.17,w=sin(a)+.45*sin(uTidV*2.7+vp.x+position.y*.7)+.22*sin(uTidV*6.1+position.x*3.+position.z*2.3+r*6.);transformed.xz+=vec2(w,w*.6)*vind*uVind;transformed.y+=sin(uTidV*5.3+position.x*4.+r*9.)*vind*.05*uVind;}}`;
const hj = s => { Object.assign(s.uniforms, { uTidV: TID, uVind: VINDSTYRKE }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HJ).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + HB); };
const BLADA = `float bladA(){vec2 q=vUvm;float lod=max(0.,.5*log2(max(dot(dFdx(q),dFdx(q)),dot(dFdy(q),dFdy(q)))*262144.));return texture(uLoev,vec3(clamp(q,.004,.996),vLag-100.)).a*(1.+lod*.28);}`;
export function flik(mat, { kant, hul, blad, sten, detalje = .85 } = {}) {
  const pbr = mat.isMeshStandardMaterial; mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, TAAGE, TEX, { uGloed: GLOED, uKant: KANT, uSne: SNE, uHul: HUL, uVaad: VAAD }); hj(s);
    s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      #ifdef USE_INSTANCING
        vTop=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal).y;
      #else
        vTop=normalize(mat3(modelMatrix)*objectNormal).y;
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vGlow,vTop;varying vec2 vUvm;flat varying float vLag;varying vec3 vTon;uniform float uGloed,uSne,uHul,uVaad;uniform vec3 uKant;uniform mediump sampler2DArray uFlade,uRelief,uLoev,uTing,uTingR;vec3 rel;float erBlad;${BLADA}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float tynd=1.;${hul ? 'if(vLag>99.5&&vLag<199.5&&vViewPosition.z<uHul){tynd=smoothstep(uHul*.45,uHul,vViewPosition.z);if(tynd<.03)discard;}' : ''}
      rel=vec3(.5,.5,.8);erBlad=0.;diffuseColor.rgb*=vTon;${sten ? 'diffuseColor.rgb=vec3(.27,.26,.29)*texture(uFlade,vec3(vUvm*.6,3.)).rgb*4.;rel=texture(uRelief,vec3(vUvm*.6,3.)).rgb;if(false){}else' : ''}
      ${blad ? `if(vLag>99.5&&vLag<199.5){float al=bladA();if(vLag>103.5&&vLag<109.5&&vLag!=106.)al*=smoothstep(.06,.42,1.-vUvm.y);al=(al-.42)/max(fwidth(al),.0001)+.5;if(al<.02)discard;diffuseColor.a=min(al,1.);erBlad=1.;diffuseColor.rgb*=texture(uLoev,vec3(clamp(vUvm,.004,.996),vLag-100.)).rgb;rel.z=.62;}else` : ''}
      if(vLag>199.5){diffuseColor.rgb*=texture(uTing,vec3(vUvm,vLag-200.)).rgb;rel=texture(uTingR,vec3(vUvm,vLag-200.)).rgb;}
      else{diffuseColor.rgb*=texture(uFlade,vec3(vUvm,vLag)).rgb*4.;rel=texture(uRelief,vec3(vUvm,vLag)).rgb;}
      diffuseColor.a*=tynd;float vaad=uVaad*smoothstep(-.3,.6,vTop)*(1.-min(1.,vGlow));diffuseColor.rgb*=1.-.3*vaad;
      ${kant ? '' : 'float sneM=smoothstep(.72-uSne*.62,.98-uSne*.62,vTop+(rel.y-.5)*.5+(rel.z-.7)*.3)*step(.02,uSne)*(1.-min(1.,vGlow))*.95;if(erBlad>.5)sneM=uSne*.62*smoothstep(.0,.9,vTop+.35)*smoothstep(.0,.16,dot(diffuseColor.rgb,vec3(.33)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.84,.92),sneM);rel=mix(rel,vec3(.5,.5,.55),sneM*.8);'}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(mix(rel.z,.28,vaad*.6),.12,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=(vLag>3.5&&vLag<4.5)?.5:0.;')
      .replace('#include <normal_fragment_maps>', `if(erBlad<.5){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vUvm),s1=dFdy(vUvm);vec3 a1=cross(q1,normal),a0=cross(normal,q0);vec3 Tt=a1*s0.x+a0*s1.x,Bb=a1*s0.y+a0*s1.y;float dt=max(dot(Tt,Tt),dot(Bb,Bb));float sc=dt==0.?0.:inversesqrt(dt)*${(1.25 * detalje).toFixed(2)};vec2 nm=(rel.xy*2.-1.)*mix(1.,.3,smoothstep(5.,26.,vViewPosition.z));normal=normalize(Tt*sc*nm.x-Bb*sc*nm.y+normal*sqrt(max(.05,1.-dot(nm,nm))));}
      ${blad ? 'else{normal=normalize(vNormal);}' : ''}
      ${pbr ? 'vec3 nd=max(abs(dFdx(normal)),abs(dFdy(normal)));roughnessFactor=min(1.,roughnessFactor+min(.45,max(nd.x,max(nd.y,nd.z))*.7));' : ''}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vGlow*uGloed*2.4;' + (kant ? 'float kn=min(.86,1.-abs(dot(normalize(vNormal),normalize(vViewPosition))));totalEmissiveRadiance+=uKant*(.12+kn*kn*kn*2.6)*(.35+diffuseColor.rgb*2.);if(vLag>7.5&&vLag<9.5)totalEmissiveRadiance+=diffuseColor.rgb*uKant*vec3(1.5,.7,.45)*kn;' : ''))
      // lys gennem blade og hud (subsurface scattering): solen og bålet skinner svagt igennem bagfra
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      ${blad || kant ? `if(erBlad>.5${kant ? '||vLag>8.5&&vLag<9.5' : ''}){vec3 ig=diffuseColor.rgb*(erBlad>.5?vec3(1.25,1.2,.6):vec3(.9,.3,.16));
      #if NUM_DIR_LIGHTS>0
        float b0=saturate(dot(geometryViewDir,-directionalLights[0].direction));reflectedLight.directDiffuse+=ig*directionalLights[0].color*(b0*b0*b0*.3+.05);
      #endif
      #if NUM_POINT_LIGHTS>0
        {vec3 lv=pointLights[0].position-geometryPosition;float ld=length(lv);float b1=saturate(dot(geometryViewDir,-lv/ld));reflectedLight.directDiffuse+=ig*pointLights[0].color*getDistanceAttenuation(ld,pointLights[0].distance,pointLights[0].decay)*(b1*b1*.22+.05);}
      #endif
      }` : ''}`).replace('#include <opaque_fragment>', 'outgoingLight=min(outgoingLight,vec3(2.2)+totalEmissiveRadiance);\n#include <opaque_fragment>'); // enkelte gnistrende punkter dæmpes
  };
  mat.customProgramCacheKey = () => 'g2' + (kant ? 'k' : '') + (hul ? 'h' : '') + (blad ? 'b' : '') + (sten ? 's' : '') + (pbr ? '' : 'l') + detalje; return mat;
}
const std = (o, f) => flik(new THREE.MeshStandardMaterial({ vertexColors: true, ...o }), f);
export const MAT = std({}, {}), HMAT = std({ alphaToCoverage: true }, { hul: 1 }), FMAT = std({ side: THREE.DoubleSide }, { kant: 1 }), LMAT = std({ side: THREE.DoubleSide, alphaToCoverage: true }, { hul: 1, blad: 1 }), SMAT = std({}, { sten: 1 }), LMATF = std({ side: THREE.DoubleSide, alphaToCoverage: true }, { blad: 1 });
// det samme med enklere lys, til telefon og iPad: blade har næsten ingen glans, så forskellen ses ikke
const let1 = f => flik(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, alphaToCoverage: true }), f);
export const LLET = let1({ hul: 1, blad: 1 }), LLETF = let1({ blad: 1 });
export const SKYGGE = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
SKYGGE.onBeforeCompile = s => { Object.assign(s.uniforms, TEX); hj(s); s.vertexShader = s.vertexShader.replace('varying float vGlow,vTop;', 'varying float vGlow;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vUvm;flat varying float vLag;uniform mediump sampler2DArray uLoev;${BLADA}`).replace('#include <map_fragment>', '#include <map_fragment>\nif(vLag>99.5&&vLag<199.5&&bladA()<.42)discard;'); };

// En levende figur af en geometri med led.
export function figur(geo, mat = FMAT) {
  const L = {}, bones = geo.userData.leds.map(l => { const b = new THREE.Bone(); L[l.n] = b; return b; });
  geo.userData.leds.forEach((l, i) => { const f = geo.userData.leds[l.far]; bones[i].position.set(l.p[0] - (f ? f.p[0] : 0), l.p[1] - (f ? f.p[1] : 0), l.p[2] - (f ? f.p[2] : 0)); bones[i].userData.hvil = bones[i].position.clone(); if (f) bones[l.far].add(bones[i]); });
  const m = new THREE.SkinnedMesh(geo, mat); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); m.boundingSphere = geo.boundingSphere.clone(); m.boundingSphere.radius *= 1.6; m.castShadow = true; m.userData.L = L; return m;
}
export { LAG, TEX };
export const lager = (fn, art) => { const c = new Map(); return (k, ...a) => { if (!c.has(k)) { const f = Form.art; Form.art = typeof art === 'function' ? art(k) : art || f; c.set(k, fn(k, ...a)); Form.art = f; } return c.get(k); }; };
