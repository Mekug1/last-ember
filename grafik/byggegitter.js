// Gitteret på jorden, mens man bygger: tynde linjer om stedet og et felt under bygningen.
// Må man bygge, er feltet grønt med hel kant. Må man ikke, er det rødt med striber og et stort kryds, så det også ses uden farver.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
const UD = 7, N = 28, B = UD * 2 + 1.2; // meter ud fra midten, felter i nettet, nettets bredde
export function byggegitter(hoejde) {
  const geo = new THREE.PlaneGeometry(B, B, N, N).rotateX(-Math.PI / 2), pos = geo.attributes.position, X0 = Float32Array.from(pos.array);
  const u = { uM: { value: new THREE.Vector2() }, uG: { value: 0 }, uA: { value: 0 }, uH: { value: new THREE.Vector2(1, 1) }, uC: { value: new THREE.Vector2() }, uOk: { value: 1 } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec2 uM,uH,uC;uniform float uG,uA,uOk;varying vec2 vP;
float streg(float d,float b){float w=fwidth(d);return 1.-smoothstep(b,b+w*1.5,d);}
void main(){
  vec2 q=vP-uM;float ud=1.-smoothstep(${UD - 3.5},${UD}.,length(q)),a=0.;vec3 c=vec3(.95,.9,.75);
  if(uG>0.){vec2 g=vP/uG,w=fwidth(g),l=abs(fract(g-.5)-.5);vec2 s=(1.-smoothstep(.006+w*.4,.006+w*1.6,l))*min(vec2(1.),.022/w);a=max(s.x,s.y)*.3*ud;}
  float k=cos(uA),n=sin(uA);vec2 r=vec2(q.x*k-q.y*n,q.x*n+q.y*k)-uC,e=abs(r)-uH;float d=max(e.x,e.y),inde=1.-smoothstep(0.,fwidth(d)*1.5,d),kant=streg(abs(d+.05),.035);
  vec3 f=uOk>.5?vec3(.22,.85,.35):vec3(1.,.13,.06);float fa=.34;
  if(uOk<.5){float t=abs(fract((r.x+r.y)*1.6)-.5);fa=.2+.32*(1.-smoothstep(.22,.22+fwidth(r.x+r.y)*1.6,t));
    float m=min(uH.x,uH.y)*.8,x=min(abs(r.x-r.y),abs(r.x+r.y))*.7071;float kr=streg(x,.07)*step(max(abs(r.x),abs(r.y)),m);f=mix(f,vec3(1.,.93,.88),kr);fa=mix(fa,.95,kr);}
  fa=max(fa*inde,kant*.9);c=mix(c,f,clamp(fa*3.,0.,1.));a=max(a,fa);if(a<.004)discard;gl_FragColor=vec4(c,a);
}` });
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.visible = false; m.renderOrder = 2; let sx = NaN, sz = NaN;
  // boks: bygningens boundingBox. Nettet lægges kun på jorden igen, når stedet flytter sig.
  m.vis = (x, z, a, ok, gitter, boks) => {
    m.visible = true; u.uG.value = gitter || 0; u.uA.value = a; u.uOk.value = ok ? 1 : 0; u.uM.value.set(x, z); u.uH.value.set(Math.max(.8, (boks.max.x - boks.min.x) / 2 + .08), Math.max(.8, (boks.max.z - boks.min.z) / 2 + .08)); u.uC.value.set((boks.max.x + boks.min.x) / 2, (boks.max.z + boks.min.z) / 2);
    if (Math.abs(x - sx) + Math.abs(z - sz) < .01) return; sx = x; sz = z; const p = pos.array; for (let i = 0; i < p.length; i += 3) { p[i] = X0[i] + x; p[i + 2] = X0[i + 2] + z; p[i + 1] = hoejde(p[i], p[i + 2]) + .045; } pos.needsUpdate = true;
  }; return m;
}
