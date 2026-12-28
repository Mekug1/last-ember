// Spillet set gennem figurens egne øjne: kameraets små bevægelser, hænderne og det, de holder.
// Hænderne bygges i samme retning som figurerne: +z frem, +x til venstre, +y op. Højre hånd ligger derfor ved negativ x.
// Stillingen gælder grebet og våbnet: ax + wx er våbnets hældning (0 peger frem, -1,57 lige op). Næven drejer selv om grebet, og underarmen peger altid mod albuen.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
import { flik } from './form.js';
import { vaabenGeo, fpArmGeo, fpHud } from './folk.js';
import { haandGeo, haandled, hudMat } from './haand.js';
const { sin: S, cos: K, PI, min, max, exp, tan } = Math, TO = PI * 2, cl = (x, a, b) => x < a ? a : x > b ? b : x, bl = (a, b, t) => a + (b - a) * t, hen = (k, dt) => 1 - exp(-k * dt);
const gl = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, vink = a => a - TO * Math.round(a / TO);

// ---------- tal, der kan skrues på ----------
export const OEJE = { hoejde: 1.62, nede: .5, rul: .62, naer: .06, blade: .95 }; // meter. blade: så tæt på forsvinder løv foran øjnene
export const synsfelt = f => f < 1 ? 82 : cl(2 * Math.atan(tan(50 * PI / 180) / f) * 180 / PI, 52, 70); // lodret, så det vandrette holder sig på højst 100 grader

// ---------- stillinger ----------
const N = ['rx', 'ry', 'rz', 'rax', 'ray', 'raz', 'rwx', 'rwz', 'lx', 'ly', 'lz', 'lax', 'lay', 'laz', 'cp', 'cr', 'cy', 'cf'], C = Object.fromEntries(N.map((n, i) => [n, i])), M = N.length, P = new Float32Array(M), Q = new Float32Array(M);
const pose = (o, fra) => { const a = fra ? fra.slice() : new Float32Array(M); if (!fra) { a[C.lx] = .3; a[C.ly] = -.7; a[C.lz] = .35; a[C.lax] = -1.7; } for (const k in o) a[C[k]] = o[k]; return a; };
const HVILE = {
  hug: pose({ rx: -.28, ry: -.215, rz: .58, rax: -1.6, raz: -.06, rwx: .5 }),
  stik: pose({ rx: -.25, ry: -.27, rz: .2, rax: -.12, ray: .15, lz: .46 }), // spyd i to hænder: rax og ray er skaftets retning, lz er venstre hånds plads fremme på skaftet
  bue: pose({ rx: -.17, ry: -.17, rz: .62, rax: -1.52, raz: .3, rwx: 1.5, lx: -.1, ly: -.2, lz: .43, lax: -1.75, laz: -.55 }),
  skyd: pose({ rx: -.17, ry: -.23, rz: .4, rax: -1.2, raz: -.05, rwx: 1.16, lx: -.1, ly: -.3, lz: .66, lax: -1.75, laz: -.5 }),
};
const LYGTE = [.31, -.09, .6, -1.72, 0, -.12], GLOED = [.21, -.25, .42, -1.2, -.1, .1]; // venstre hånd med lygte og med glød
const h = HVILE.hug, s = HVILE.stik, b = HVILE.bue, k = HVILE.skyd;
const SLAG = { // [sekund, stilling]. Slaget rammer efter ca. 0,13 s, samme ur som figurens egen krop
  hug: [.6, [.07, pose({ rx: -.2, ry: .04, rz: .4, rax: -2.35, raz: -.2, rwx: .05, lx: -.06, ly: -.08, lz: .36, lax: -2.2, laz: .3, cp: -.025, cr: -.012 }, h)], [.14, pose({ rx: -.1, ry: -.16, rz: .7, rax: -1.2, raz: -.12, rwx: .8, lx: .02, ly: -.27, lz: .6, lax: -1.4, laz: .35, cp: .02, cr: .01 }, h)], [.22, pose({ rx: -.03, ry: -.36, rz: .64, rax: -.95, raz: .05, rwx: .95, lx: .08, ly: -.45, lz: .52, lax: -1.3, laz: .3, cp: .04, cr: .016 }, h)], [.33, pose({ rx: -.05, ry: -.38, rz: .58, rax: -1.05, rwx: .85, lx: .12, ly: -.52, lz: .48, lax: -1.4, laz: .3, cp: .022 }, h)]],
  side: [.6, [.07, pose({ rx: -.42, ry: -.1, rz: .38, rax: -1.75, raz: .75, rwx: .35, rwz: PI / 2, cy: -.02, cr: .015 }, h)], [.14, pose({ rx: -.12, ry: -.15, rz: .7, rax: -1.15, raz: 0, rwx: .85, rwz: PI / 2, cy: .012, cr: -.012 }, h)], [.22, pose({ rx: .2, ry: -.2, rz: .56, rax: -1.3, ray: .3, raz: -.95, rwx: .7, rwz: PI / 2, cy: .035, cr: -.022 }, h)], [.33, pose({ rx: .16, ry: -.32, rz: .5, rax: -1.45, raz: -.7, rwx: .6, rwz: PI / 3, cy: .015 }, h)]],
  // Spyd. Skaftet glider gennem venstre hånd, og spidsen ender ved sigtekornet. cf skubber øjnene lidt frem i udfaldet
  stik: [.56, [0, s], [.07, pose({ rx: -.27, ry: -.25, rz: -.02, rax: -.1, ray: .17, lz: .6, cp: -.01, cr: -.008, cf: -.03 }, s)], [.13, pose({ rx: -.15, ry: -.19, rz: .66, rax: -.125, ray: .125, raz: .5, lz: .2, cp: .012, cr: .008, cf: .09 }, s)], [.2, pose({ rx: -.15, ry: -.195, rz: .64, rax: -.125, ray: .125, raz: .55, lz: .21, cp: .008, cr: .006, cf: .08 }, s)], [.36, pose({ rx: -.26, ry: -.28, rz: .12, rax: -.13, ray: .16, lz: .52, cf: -.01 }, s)]],
  stik2: [.6, [0, s], [.1, pose({ rx: -.4, ry: .09, rz: -.02, rax: .09, ray: .25, lz: .5, cp: -.022, cr: .012, cf: -.03 }, s)], [.165, pose({ rx: -.19, ry: .01, rz: .62, rax: .05, ray: .15, raz: -.4, lz: .2, cp: .026, cr: -.01, cf: .1 }, s)], [.235, pose({ rx: -.19, ry: -.005, rz: .6, rax: .045, ray: .15, raz: -.4, lz: .21, cp: .02, cr: -.008, cf: .085 }, s)], [.4, pose({ rx: -.26, ry: -.2, rz: .14, rax: -.06, ray: .16, lz: .5, cf: -.01 }, s)]],
  bue: [.8, [.04, pose({ rx: -.15, ry: -.13, rz: .68, raz: .12, lx: .12, ly: -.1, lz: .2, laz: -.2, cp: -.012 }, b)], [.16, pose({ ry: -.15, rz: .64, raz: .2, lx: .2, ly: -.22, lz: .16 }, b)], [.34, pose({ ry: -.19, lx: .26, ly: -.62, lz: .22 }, b)], [.5, pose({ lx: .12, ly: -.45, lz: .3 }, b)]],
  skyd: [.6, [.05, pose({ ry: -.19, rz: .28, rax: -1.4, lz: .56, ly: -.26, cp: -.022 }, k)], [.16, pose({ ry: -.21, rz: .34, rax: -1.28, lz: .61 }, k)], [.34, pose({ ry: -.25, rz: .39 }, k)]],
};
function taster(T, t) { let a = T[1]; if (t <= a[0]) return a[1]; for (let i = 2; i < T.length; i++) { const c = T[i]; if (t < c[0]) { const u = gl(a[0], c[0], t); for (let j = 0; j < M; j++) Q[j] = bl(a[1][j], c[1][j], u); return Q; } a = c; } return a[1]; }
const lag = (w, q, fra = 0, til = M) => { for (let i = fra; i < til; i++) P[i] += (q[i] - P[i]) * w; };

export function nyeOejne(sc) {
  const u = { uFp: { value: new THREE.Vector2(1, 1) } }, mat = flik(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }), { kant: 1 }), foer = mat.onBeforeCompile;
  const oje = foer => q => { // eget synsfelt, og altid foran verden, så økse og hænder ikke går gennem et hegn
    foer(q); Object.assign(q.uniforms, u); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uFp;').replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.xy*=uFp;gl_Position.z=gl_Position.z*.02-gl_Position.w*.98;');
    q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', '{vec3 o=outgoingLight-totalEmissiveRadiance;float m=max(o.r,max(o.g,o.b));outgoingLight=totalEmissiveRadiance*.6+o/(1.+max(0.,m-.3)*1.3);}\n#include <opaque_fragment>'); // egen lygte må ikke brænde hænderne hvide
  }; mat.onBeforeCompile = oje(foer); mat.customProgramCacheKey = () => 'fp1'; const hud = hudMat(); hud.onBeforeCompile = oje(() => {}); hud.customProgramCacheKey = () => 'fphud';
  const g = new THREE.Group(), rig = new THREE.Group(); rig.rotation.y = PI; g.add(rig); sc.add(g); const ny = (mt = mat) => { const m = new THREE.Mesh(undefined, mt); m.frustumCulled = false; m.visible = false; return m; };
  const HR = new THREE.Group(), HL = new THREE.Group(), hr = ny(hud), hl = ny(hud), ar = ny(), al = ny(), vr = ny(), vl = ny(), lygte = ny(); HR.rotation.order = HL.rotation.order = 'ZXY'; HR.add(hr, vr); HL.add(hl, vl); rig.add(HR, HL, lygte, ar, al); vr.scale.setScalar(.88); lygte.scale.setScalar(.8);
  const st = { hF: new THREE.Vector3(), hQ: new THREE.Quaternion(), p: null, noegle: '', vk: null, sk: 9, oeje: OEJE.hoejde, yaw: 0, pitch: 0, dx: 0, dy: 0, sv: 0, svv: 0, ned: 0, ramt: 0, side: 1, wl: 0, wg: 0, lk: '' };
  // næven drejes om grebet, så håndleddet vender mod albuen, og underarmen lægges fra håndleddet til albuen
  const E = new THREE.Vector3(), W = new THREE.Vector3(), OP = new THREE.Vector3(0, 1, 0), qi = new THREE.Quaternion(), qb = new THREE.Quaternion(), qz = new THREE.Quaternion(), X1 = new THREE.Vector3(1, 0, 0), Z1 = new THREE.Vector3(0, 0, 1);
  // form: hvilket greb hånden har (haand.js). tvaers: hånden holder om en vandret hank i stedet for et skaft
  const TV = new THREE.Quaternion().setFromAxisAngle(OP, -PI / 2);
  const arm = (H, hm, am, sd, ix, greb, form, tvaers) => { hm.geometry = haandGeo(form, sd); if (tvaers) qb.copy(H.quaternion).invert().multiply(TV); else qb.setFromAxisAngle(X1, greb); E.set(sd * .4 * ix, -.62, .02).sub(H.position); W.copy(E).applyQuaternion(qi.copy(H.quaternion).multiply(qb).invert()); hm.quaternion.copy(qb).multiply(qz.setFromAxisAngle(Z1, Math.atan2(-W.x, W.y))); W.set(...haandled(form, sd)).applyQuaternion(hm.quaternion).applyQuaternion(H.quaternion).add(H.position); am.position.copy(W); am.quaternion.setFromUnitVectors(OP, E.add(H.position).sub(W).normalize()); };
  // d: { dt, t, an (figurens tilstand fra folkAnim), yaw, pitch, noegle (figurens), vaaben, lys, gloed, nede, ramt, rulA, ryst (må billedet bevæge sig), rystelse, aspekt, fov }
  st.tegn = (cam, x, y, z, d) => {
    const { dt, an } = d; if (st.noegle !== d.noegle) { st.noegle = d.noegle; ar.geometry = al.geometry = fpArmGeo(d.noegle); const h = fpHud(d.noegle); hud.userData.saet(h.farve, h.handske); hr.visible = hl.visible = ar.visible = al.visible = true; }
    if (d.vaaben !== st.vk) { if (st.vk === null || st.sk > .11 && st.sk < 1) { st.vk = d.vaaben; vr.geometry = vaabenGeo(st.vk); vr.visible = true; } else if (st.sk >= 1) st.sk = 0; } st.sk += dt; // skift: hånden ned, nyt våben, op igen
    const art = /bue/.test(st.vk) ? 'bue' : /broest|kaster/.test(st.vk) ? 'skyd' : /spyd|lanse/.test(st.vk) ? 'stik' : 'hug', to = art === 'bue' || art === 'skyd', hv = HVILE[art];
    P.set(hv); if (an && an.u < 1 && an.nv) { const T = SLAG[an.nv]; if (T && an.u < T[0]) lag(1 - gl(T[0] * .55, T[0], an.u), taster(T, an.u)); }
    const holder = d.gloed ? 2 : d.lys ? 1 : 0; st.wl = bl(st.wl, holder ? 1 : 0, hen(9, dt)); if (holder) st.lk = holder; if (st.wl > .002) { const q = st.lk === 2 ? GLOED : LYGTE; for (let i = 0; i < 6; i++) P[C.lx + i] = bl(P[C.lx + i], q[i], st.wl); }
    if (!st.p) st.p = P.slice(); else { const w = hen(an?.u < .3 ? (art === 'stik' ? 80 : 48) : 20, dt); for (let i = 0; i < M; i++) st.p[i] += (P[i] - st.p[i]) * w; } const p = st.p;

    // kroppens gang: to små dyk pr. dobbeltskridt, og vægten fra side til side
    const v = an ? min(9, Math.hypot(an.vx, an.vz)) : 0, ga = gl(.3, 3, v), lo = gl(5.4, 7.8, v), f = an ? TO * an.p : 0, ru = an ? an.ru / (d.rulTid || .6) : 9, R = ru < 1 ? gl(0, .22, ru) * (1 - gl(.6, 1, ru)) : 0, rel = vink((d.rulA || 0) - d.yaw);
    st.ned = bl(st.ned, d.nede ? 1 : 0, hen(6, dt)); if (d.ramt > st.ramt + .2) st.side = -st.side; st.ramt = d.ramt || 0; const rq = st.ramt * st.ramt, B = d.ryst ? 1 : 0;
    const maal = bl(OEJE.hoejde, OEJE.nede, st.ned); st.oeje = maal; const eh = bl(maal, d.ryst ? OEJE.rul : max(OEJE.rul, maal - .4), R) + (-K(2 * f) * (.016 * ga + .014 * lo) - .01 * ga) * B, sx = S(f) * (.011 * ga + .008 * lo) * B, sa = S(d.yaw), ca = K(d.yaw), ry = B * (d.rystelse || 0), r = () => Math.random() - .5;
    cam.position.set(x + ca * sx + r() * ry * .12, y + eh + r() * ry * .1, z - sa * sx + r() * ry * .12);
    cam.position.x += sa * p[C.cf] * B; cam.position.z += ca * p[C.cf] * B;
    // rulning: et kort dyk og en hældning mod den side, man ruller til. Retningen holdes, så man ikke bliver svimmel
    const cp = d.pitch + (p[C.cp] - rq * .035 + R * .16 * K(rel)) * B, cr = (p[C.cr] + S(f) * .0035 * ga + rq * .03 * st.side - R * (.2 * S(rel) + .05) + st.ned * .16) * (B || (st.ned && 0)), cy = p[C.cy] * B;
    cam.rotation.set(-cl(cp, -1.45, 1.45), d.yaw + PI + cy, cr, 'YXZ');

    // hænderne hænger lidt efter, når man drejer
    const i0 = dt ? 1 / dt : 0, vy = cl(vink(d.yaw - st.yaw) * i0, -8, 8), vp = cl((d.pitch - st.pitch) * i0, -6, 6); if (dt) { st.yaw = d.yaw; st.pitch = d.pitch; st.dx = bl(st.dx, vy * .011, hen(10, dt)); st.dy = bl(st.dy, vp * .01, hen(10, dt)); }
    g.position.copy(cam.position); g.quaternion.copy(cam.quaternion); g.visible = !d.skjul; const T1 = tan(cam.fov * PI / 360), T2 = cl(.46 / d.aspekt, .5, .8); u.uFp.value.setScalar(T1 / T2); const ix = d.aspekt < 1 ? .62 : 1;
    const bx = S(f) * (.012 * ga + .014 * lo) - st.dx, by = -Math.abs(K(f)) * (.012 * ga + .02 * lo) + S(d.t * 1.7) * .003 + st.dy, ned = R * .26 + st.ned * .24 + rq * .04 + (st.sk < .3 ? S(PI * min(1, st.sk / .3)) * .42 : 0);
    HR.position.set(p[C.rx] * ix * (ix < 1 && art === 'hug' ? .8 : 1) + bx, p[C.ry] + by - ned - (art === 'skyd' ? .04 : 0), p[C.rz] - R * .08); HR.rotation.set(p[C.rax] + p[C.rwx] - lo * .12 + R * .5, p[C.ray] * (art === 'stik' ? ix : 1), p[C.raz] + st.dx * 1.5); vr.position.set(0, art === 'skyd' ? .058 : 0, art === 'bue' ? -.115 : 0); vr.rotation.set(0, 0, /oekse\d/.test(st.vk) ? PI + p[C.rwz] : 0);
    HL.position.set(p[C.lx] * ix * (ix < 1 ? 1 - .32 * st.wl : 1) + (to && !holder ? bx : -S(f) * .012 * ga - st.dx), p[C.ly] + (to && !holder ? by : by * .8) - R * .26 - st.ned * .2, p[C.lz]); HL.rotation.set(p[C.lax] + (st.lk === 2 ? st.wl * 1.05 : 0), p[C.lay], p[C.laz]);
    if ((art === 'stik' || art === 'skyd') && st.wl < 1) { (art === 'skyd' ? st.hF.set(0, .034, .19) : st.hF.set(0, 0, p[C.lz])).applyQuaternion(HR.quaternion).add(HR.position); st.hQ.copy(HR.quaternion); HL.position.lerp(st.hF, 1 - st.wl); HL.quaternion.slerp(st.hQ, 1 - st.wl); } // venstre hånd følger skaftet
    HL.visible = p[C.ly] > -.66 || art === 'stik'; if (st.wl > .02 && st.lk) { const e = st.lk === 2; vl.visible = e; lygte.visible = !e; if (e && !vl.userData.k) { vl.geometry = vaabenGeo('gloed'); vl.userData.k = 1; } if (!e && !lygte.userData.k) { lygte.geometry = vaabenGeo('lygte'); lygte.userData.k = 1; } } else vl.visible = lygte.visible = false;
    arm(HR, hr, ar, -1, ix, art === 'bue' ? -PI / 2 : art === 'skyd' ? -1.15 : 0, to ? 'tyk' : 'greb'); { const e = st.wl > .02 && st.lk; arm(HL, hl, al, 1, ix, 0, e ? 'tynd' : art === 'stik' ? 'greb' : art === 'bue' ? 'traek' : art === 'skyd' ? 'tyk' : 'fri', e === 1); } al.visible = HL.visible;
    if (lygte.visible) { const n = Math.ceil(dt / .02), hh = n ? dt / n : 0; for (let i = 0; i < n; i++) { st.svv += (-st.sv * 60 - st.svv * 4 + vy * 1.1 + S(f) * ga * 2.2) * hh; st.sv += st.svv * hh; } lygte.position.copy(HL.position); lygte.rotation.set(d.pitch * .7, .12, cl(st.sv, -.5, .5), 'ZXY'); }
  }; st.g = g; return st;
}
