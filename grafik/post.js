// Efterbehandling: billedet tegnes i lineært lys med plads til meget stærke farver. Derefter glød (bloom), solstriber, filmisk tone (ACES) og korn.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
const V = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mat = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: 'varying vec2 v;\n' + f, depthTest: false, depthWrite: false, toneMapped: false });
export function lavPost(rd) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const m = new T.Mesh(g), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), rt = (o = {}) => new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, depthBuffer: false, ...o }); m.frustumCulled = false;
  const N = 4, B = [...Array(N)].map(() => rt()), U = [...Array(N - 1)].map(() => rt()); let hoved = null, ms = -1, glod = true, W = 0, H = 0;
  const uL = { t: { value: null }, px: { value: new T.Vector2() } }, uO = { t: { value: null }, b: { value: null }, px: { value: new T.Vector2() }, k: { value: .8 } };
  // lyse punkter ud, sat ned til kvart størrelse. Karis-vægt, så enkelte prikker ikke flimrer
  const lys = mat(uL, 'uniform sampler2D t;uniform vec2 px;vec4 s(vec2 o){vec3 c=min(texture2D(t,v+o*px).rgb,vec3(24.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(.75,1.7,l)*.9+.035;return vec4(c,1.)/(1.+l);}void main(){vec4 c=s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.));gl_FragColor=vec4(c.rgb/c.a,1.);}');
  const ned = mat(uL, 'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i%2==0?-1.:1.);c+=texture2D(t,v+o*px).rgb;}gl_FragColor=vec4(c/8.,1.);}');
  const op = mat(uO, 'uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);c+=texture2D(t,v+px*vec2(-1.,0.)).rgb+texture2D(t,v+px*vec2(1.,0.)).rgb+texture2D(t,v+px*vec2(0.,1.)).rgb+texture2D(t,v+px*vec2(0.,-1.)).rgb;c+=2.*(texture2D(t,v+px*vec2(-.5,.5)).rgb+texture2D(t,v+px*vec2(.5,.5)).rgb+texture2D(t,v+px*vec2(-.5,-.5)).rgb+texture2D(t,v+px*vec2(.5,-.5)).rgb);gl_FragColor=vec4(c/12.*k+texture2D(b,v).rgb,1.);}');
  const u = { t: { value: null }, b: { value: null }, s: { value: null }, uB: { value: .5 }, uEx: { value: 1 }, uSol: { value: new T.Vector3() }, uStr: { value: new T.Color(0, 0, 0) }, uTid: { value: 0 }, uMaet: { value: 1 }, uKold: { value: 0 }, uFare: { value: 0 }, px: { value: new T.Vector2() } };
  const slut = mat(u, `uniform sampler2D t,b,s;uniform vec2 px;uniform float uB,uEx,uTid,uMaet,uKold,uFare;uniform vec3 uSol,uStr;
    float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
    vec3 aces(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,d=c*(.983729*c+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/d),0.,1.);}
    vec3 k(vec2 p){vec3 c=max(texture2D(t,p).rgb,vec3(0.));return c/(1.+max(c.r,max(c.g,c.b)));}
    void main(){vec3 c=k(v),a1=k(v+vec2(px.x,0.)),a2=k(v-vec2(px.x,0.)),a3=k(v+vec2(0.,px.y)),a4=k(v-vec2(0.,px.y));vec3 lo=min(c,min(min(a1,a2),min(a3,a4))),hi=max(c,max(max(a1,a2),max(a3,a4)));
      c=clamp(c+(c*4.-a1-a2-a3-a4)*.13,lo,hi);c=c/max(1.-max(c.r,max(c.g,c.b)),.012);float n=h(gl_FragCoord.xy);
      if(uB>0.){c+=texture2D(b,v).rgb*uB;if(uSol.z*uStr.r>0.){vec2 d=(uSol.xy-v)*.16;vec2 q=v+d*n;vec3 r=vec3(0.);float w=1.;for(int i=0;i<6;i++){r+=texture2D(s,q).rgb*w;w*=.86;q+=d;}c+=r*uStr*uSol.z;}}
      vec2 e=v-.5;c*=1.-dot(e,e)*.95;c=aces(c*uEx/.6);
      float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uMaet);c=mix(c,c*vec3(.88,.98,1.13),uKold*(1.-l));c=mix(c,vec3(l)*vec3(1.05,.8,.78),uFare*dot(e,e)*2.);
      c=mix(c*12.92,1.055*pow(max(c,vec3(1e-4)),vec3(1./2.4))-.055,step(.0031308,c));c+=(n-.5)/255.;gl_FragColor=vec4(c,1.);}`);
  const koer = (ma, maal) => { m.material = ma; rd.setRenderTarget(maal); rd.render(m, cam); };
  return {
    u,
    // w, h: verdenens opløsning i punkter. Billedet lægges bagefter på hele lærredet og skærpes let
    maal(w, h, m, g) { w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); glod = g; if (hoved && ms === m && W === w && H === h) return; if (!hoved || ms !== m) { hoved?.dispose(); hoved = rt({ depthBuffer: true, samples: m }); ms = m; } W = w; H = h; hoved.setSize(w, h); u.px.value.set(1 / w, 1 / h); for (let i = 0; i < N; i++) { const a = Math.max(2, w >> i + 2), b = Math.max(2, h >> i + 2); B[i].setSize(a, b); if (i < N - 1) U[i].setSize(a, b); } },
    tegn(sc, kamera) {
      const a = rd.autoClear; rd.setRenderTarget(hoved); rd.clear(); rd.render(sc, kamera); const info = { calls: rd.info.render.calls, triangles: rd.info.render.triangles };
      if (glod) {
        uL.t.value = hoved.texture; uL.px.value.set(1 / W, 1 / H); koer(lys, B[0]); for (let i = 1; i < N; i++) { uL.t.value = B[i - 1].texture; uL.px.value.set(1 / B[i - 1].width, 1 / B[i - 1].height); koer(ned, B[i]); }
        let q = B[N - 1]; for (let i = N - 2; i >= 0; i--) { uO.t.value = q.texture; uO.b.value = B[i].texture; uO.px.value.set(1 / q.width, 1 / q.height); koer(op, U[i]); q = U[i]; } u.b.value = q.texture; u.s.value = B[1].texture;
      }
      u.t.value = hoved.texture; koer(slut, null); rd.autoClear = a; return info;
    },
  };
}
