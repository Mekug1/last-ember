// Menneskers bevægelser. Fødderne står fast i verden, mens kroppen går hen over dem, så de ikke glider.
// Alt andet er lag oven på gangen: armsving, lygte, hug, stød, skud, siddende, slået ud. Lagene blandes, så intet springer.
// Vinkler: arm og ben hænger ned; negativ x løfter dem frem. Positiv x på kroppen læner frem. Positiv y fører højre skulder frem.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
const S = Math.sin, K = Math.cos, PI = Math.PI, TO = PI * 2, hyp = Math.hypot, cl = (x, a, b) => x < a ? a : x > b ? b : x, bl = (a, b, t) => a + (b - a) * t;
const gl = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mod1 = x => x - Math.floor(x), vink = a => a - TO * Math.round(a / TO), hen = (k, dt) => 1 - Math.exp(-k * dt);

// ---------- tal, der kan skrues på ----------
export const GANG = {
  skridt: v => .5 + .45 * v, // meter pr. to skridt ved farten v
  staa: v => v < 5 ? bl(.58, .33, gl(1.2, 5, v)) : bl(.33, .27, gl(5, 8, v)), // hvor stor en del af skridtet foden er i jorden
  loeft: v => .07 + .15 * gl(1.5, 5, v) + .13 * gl(5, 8, v), // hvor højt foden løftes
};
const LAAR = .38, SKINNE = .4, ANKEL = .1, TAA = .15, HAEL = .08;

// ---------- kroppens kanaler ----------
const N = ['kx', 'ky', 'kz', 'py', 'pz', 'bx', 'by', 'bz', 'hx', 'hy', 'hz', 'vx', 'vy', 'vz', 'vex', 'vey', 'vez', 'ax', 'ay', 'az', 'aex', 'aey', 'aez', 'wx', 'wz'], C = Object.fromEntries(N.map((n, i) => [n, i])), P = new Float32Array(N.length);
// k: krop (hofte), p: højde og frem, b: bryst, h: hoved, v: venstre arm, a: højre arm, e: albue, w: håndled
const pose = o => { const a = new Float32Array(N.length); for (const k in o) a[C[k]] = o[k]; return a; };
const lagPaa = (w, q, fra = 0, til = N.length) => { if (w > 0) for (let i = fra; i < til; i++) P[i] += (q[i] - P[i]) * w; };
const VARM = C.vx, HARM = C.ax;

// Hver bevægelse: [sekund, stilling]. Slaget rammer efter ca. 0,13 s, fordi spillet regner skaden med det samme.
const HUG = [ // skråt ned over skulderen, begge hænder
  [.08, pose({ kx: -.04, ky: -.2, bx: -.16, by: -.5, bz: .08, hx: .12, hy: .6, ax: -2.55, az: -.2, aex: -1.25, wx: -.2, vx: -2.1, vz: -.55, vex: -1.1, py: .015, pz: -.05 })],
  [.15, pose({ kx: .12, ky: .12, bx: .26, by: .28, hx: -.2, hy: -.35, ax: -1.25, az: .1, aex: -.25, wx: .95, vx: -1.15, vz: -.5, vex: -.5, py: -.07, pz: .09 })],
  [.24, pose({ kx: .16, ky: .2, bx: .36, by: .42, bz: -.06, hx: -.3, hy: -.5, ax: -.6, az: .28, aex: -.2, wx: .8, vx: -.55, vz: -.35, vex: -.6, py: -.09, pz: .1 })],
  [.34, pose({ kx: .12, ky: .14, bx: .28, by: .3, hx: -.25, hy: -.4, ax: -.62, az: .2, aex: -.45, wx: .5, vx: -.4, vz: -.2, vex: -.6, py: -.06, pz: .07 })]];
const SIDE = [ // vandret fra højre mod venstre, hoften trækker armen med
  [.08, pose({ kx: .02, ky: -.35, bx: .02, by: -.75, hx: 0, hy: .95, ax: -1.15, az: -1, aex: -1.1, wx: 0, wz: PI / 2, vx: -.7, vz: -.4, vex: -1.2, py: -.03, pz: -.04 })],
  [.15, pose({ kx: .08, ky: .15, bx: .14, by: .3, hx: -.1, hy: -.4, ax: -1.3, az: -.25, aex: -.2, wx: .95, wz: PI / 2, vx: -.3, vz: .2, vex: -1, py: -.06, pz: .07 })],
  [.24, pose({ kx: .1, ky: .32, bx: .16, by: .65, bz: -.05, hx: -.15, hy: -.8, ax: -1.15, az: .55, aex: -.35, wx: .8, wz: PI / 2, vx: .25, vz: .3, vex: -.9, py: -.07, pz: .08 })],
  [.34, pose({ kx: .08, ky: .2, bx: .12, by: .42, hx: -.1, hy: -.55, ax: -.85, az: .4, aex: -.7, wx: .4, wz: PI / 4, vx: .1, vz: .2, vex: -.8, py: -.04, pz: .05 })]];
// Spyd i to hænder. Kroppens stilling står her, og hænderne findes ud fra skaftet (SPYD): højre hånds plads (x, y, z i figurens rum), skaftets retning op/ned og til siden, og afstanden til venstre hånd.
const STIK = [ // lige frem fra hoften
  [.07, pose({ kx: -.03, ky: -.22, bx: .02, by: -.5, hy: .68, py: -.07, pz: -.1 })],
  [.13, pose({ kx: .17, ky: .1, bx: .16, by: -.02, hx: -.28, hy: -.06, py: -.13, pz: .2 })],
  [.2, pose({ kx: .16, ky: .1, bx: .15, by: -.02, hx: -.27, hy: -.06, py: -.13, pz: .19 })],
  [.36, pose({ kx: .06, ky: -.18, bx: .1, by: -.4, hx: -.1, hy: .55, py: -.06, pz: .01 })]];
const STIK2 = [ // over skulderen og skråt ned
  [.1, pose({ kx: -.06, ky: -.24, bx: -.1, by: -.5, hx: .1, hy: .7, py: -.02, pz: -.09 })],
  [.165, pose({ kx: .2, ky: .1, bx: .24, by: 0, hx: -.36, hy: -.08, py: -.11, pz: .2 })],
  [.235, pose({ kx: .2, ky: .1, bx: .24, by: 0, hx: -.36, hy: -.08, py: -.12, pz: .19 })],
  [.4, pose({ kx: .06, ky: -.18, bx: .1, by: -.4, hx: -.1, hy: .55, py: -.06, pz: .01 })]];
const VAGTSTIL = [-.23, 1.08, .06, -.1, .24, .42], SPYD = {
  stik: [[0, VAGTSTIL], [.07, [-.27, 1.12, -.2, -.05, .24, .55]], [.13, [-.1, 1.22, .67, -.02, .06, .17]], [.2, [-.1, 1.21, .66, -.02, .06, .17]], [.36, VAGTSTIL]],
  stik2: [[0, VAGTSTIL], [.1, [-.31, 1.58, -.12, .08, .16, .5]], [.165, [-.12, 1.4, .68, .18, .06, .17]], [.235, [-.12, 1.35, .67, .19, .06, .17]], [.4, VAGTSTIL]] };
const BUE = [ // siden til målet, højre arm holder buen, venstre trækker strengen
  [.1, pose({ ky: .35, by: .55, hy: -.88, ax: -1.52, az: -.9, wx: 1.55, vx: -1.45, vz: -.45, vez: -2.15, py: -.03 })],
  [.17, pose({ ky: .35, by: .6, bx: -.05, hy: -.92, ax: -1.56, az: -.95, wx: 1.5, vx: -1.35, vz: .35, vez: -1.7, py: -.03, pz: -.02 })],
  [.4, pose({ ky: .32, by: .5, hy: -.8, ax: -1.45, az: -.8, wx: 1.45, vx: -1.1, vz: .2, vez: -1.5, py: -.03 })]];
const SKYD = [ // armbrøst og stjernekaster: foran brystet, slår tilbage
  [.06, pose({ ky: -.1, bx: .06, by: -.1, hx: .08, hy: .15, ax: -.95, az: .3, aex: -.7, wx: 1.55, vx: -1.25, vz: -.5, vex: -.35, py: -.03 })],
  [.12, pose({ ky: -.14, bx: -.1, by: -.2, hy: .25, ax: -.75, az: .3, aex: -1.1, wx: 1.65, vx: -1.1, vz: -.5, vex: -.6, py: -.03, pz: -.05 })],
  [.36, pose({ ky: -.1, bx: .04, by: -.1, hx: .06, hy: .15, ax: -.9, az: .3, aex: -.75, wx: 1.6, vx: -1.2, vz: -.5, vex: -.4, py: -.03 })]];
const SLAG = { hug: [HUG, .64], side: [SIDE, .64], stik: [STIK, .58], stik2: [STIK2, .6], bue: [BUE, .72], skyd: [SKYD, .7] };
const NEDE = pose({ kx: 1.32, kz: .1, bx: -.12, hx: -.55, hy: .4, vx: -.35, vz: .5, vex: -1.5, ax: -2.3, az: -.1, aex: -.35 });
const SPIL = pose({ bx: .06, hx: .15, hy: .2, vx: -.9, vz: .3, vex: -1.2, vey: -.7, ax: -.6, az: -.2, aex: -1.1, aey: .6 });
const KUGLE = pose({ bx: .95, by: .35, bz: -.2, hx: .75, hy: -.2, vx: -1.35, vz: -.35, vex: -1.75, ax: -1.2, az: .3, aex: -1.9, wx: .9 });
const TASTE = new Float32Array(N.length);
function taster(T, t) { // glat gennem stillingerne
  if (t <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (t < T[i][0]) { const a = T[i - 1], b = T[i], u = gl(a[0], b[0], t); for (let j = 0; j < N.length; j++) TASTE[j] = bl(a[1][j], b[1][j], u); return TASTE; } return T[T.length - 1][1];
}

// ---------- spydets greb ----------
// Begge hænder findes ud fra skaftet, så de aldrig slipper det. Med lygte eller glød i venstre hånd stikkes der med højre alene.
const sH = new Float32Array(6), GM = new THREE.Matrix4(), GI = new THREE.Matrix4(), gS = new THREE.Vector3(), gT = new THREE.Vector3(), gE = new THREE.Vector3(), gP = new THREE.Vector3(), gU = new THREE.Vector3(), gV = new THREE.Vector3(), gR = new THREE.Vector3(), gq = new THREE.Quaternion(), gq2 = new THREE.Quaternion(), gB = new THREE.Quaternion(), gK = new THREE.Quaternion(), gX = new THREE.Vector3(), gEu = new THREE.Euler(0, 0, 0, 'YXZ');
function naa(A, A2, haand, maal, sd, w) { // skulder, albue og hånd til et punkt i brystets rum
  gS.copy(A.position); gU.copy(A2.position); gV.copy(haand); const a = gU.length(), b = gV.length(); gT.copy(maal).sub(gS); const l = cl(gT.length(), .12, (a + b) * .985), x = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(0, a * a - x * x)); gT.normalize();
  gP.set(sd * .55, -1, -.35).addScaledVector(gT, -gT.dot(gP)).normalize(); gE.copy(gT).multiplyScalar(x).addScaledVector(gP, h); gR.copy(gT).multiplyScalar(l).sub(gE); // albuen peger ned og lidt ud
  gq.setFromUnitVectors(gU.normalize(), gE.normalize()); gq2.setFromUnitVectors(gV.normalize(), gR.normalize().applyQuaternion(gK.copy(gq).invert())); A.quaternion.slerp(gq, w); A2.quaternion.slerp(gq2, w);
}
function spydGreb(m, L, st, d, dt, maks) {
  const spyd = !!SPYD[st.nv] && /spyd|lanse/.test(m.hHk || ''), slaar = st.u < st.D; st.wT = bl(st.wT || 0, spyd && (slaar || st.kamp > 0 && !st.gaa) ? 1 : 0, hen(slaar ? 40 : 9, dt)); const w = st.wT * maks; if (w < .004 || !m.hH) return;
  const T = SPYD[st.nv]; if (!T) return; let q = VAGTSTIL; if (slaar) { const u = st.u; if (u <= T[0][0]) q = T[0][1]; else for (let i = 1; i < T.length; i++) if (u < T[i][0]) { const e = gl(T[i - 1][0], T[i][0], u); for (let j = 0; j < 6; j++) sH[j] = bl(T[i - 1][1][j], T[i][1][j], e); q = sH; break; } }
  if (!st.sP) st.sP = Float32Array.from(VAGTSTIL); { const e = hen(slaar && st.u < .3 ? 60 : 16, dt); for (let j = 0; j < 6; j++) st.sP[j] += (q[j] - st.sP[j]) * e; } const s = st.sP;
  L.krop.updateMatrix(); L.bryst.updateMatrix(); GI.copy(GM.multiplyMatrices(L.krop.matrix, L.bryst.matrix)).invert(); gB.copy(L.krop.quaternion).multiply(L.bryst.quaternion).invert();
  gEu.set(s[3], s[4] * (1 - st.wV * .9), 0); const skaft = gB.multiply(gq.setFromEuler(gEu)); gX.set(s[0], s[1] + Math.min(0, P[C.py] * .5), s[2]).applyMatrix4(GI); // skaftet i brystets rum
  naa(L.armH, L.armH2, m.hH.position, gX, -1, w); m.hH.position && gX.copy(m.hH.position).applyQuaternion(L.armH2.quaternion).add(L.armH2.position).applyQuaternion(L.armH.quaternion).add(L.armH.position); // der, hvor hånden endte
  gK.copy(L.armH.quaternion).multiply(L.armH2.quaternion).invert().multiply(skaft); m.hH.quaternion.slerp(gK, w);
  L.armV.rotation.z += .5 * w * st.wV; const v = w * (1 - st.wV); if (v > .004) { gV.set(-m.hH.position.x, m.hH.position.y, m.hH.position.z); const r = (L.armV2.position.length() + gV.length()) * .97; gS.set(0, 0, 1).applyQuaternion(skaft); gT.copy(gX).sub(L.armV.position); const b = gT.dot(gS), c = gT.lengthSq() - r * r, k = b * b - c; const f = Math.max(.13, Math.min(s[5], k > 0 ? -b + Math.sqrt(k) : -b)); gX.addScaledVector(gS, f); gR.copy(gV); naa(L.armV, L.armV2, gR.clone(), gX, 1, v); } // rækker armen ikke, tager hånden fat længere tilbage
}

// ---------- hver figurs egen tilstand ----------
const nyFod = () => ({ x: 0, y: 0, z: 0, a: 0, sv: 0, s: 0, p0: 0, lx: 0, ly: 0, lz: 0, la: 0, v: 0, lv: 0 });
const stil = (F, i, st) => st.b * (i ? -1 : 1);
const q1 = new THREE.Quaternion(), e1 = new THREE.Euler(), T3 = new THREE.Vector3();

// d.rul > 0 starter en rulning på d.rulTid sekunder; den kører på sit eget ur. d.varsel: så lang tid holdes slaget tilbage, før det rammer.
// d: { t, dt, vaaben, venstre, hug (springer op, når der slås), slag: 'hug'|'stik'|'bue', nede, ramt 0..1, sid, sten, spil, svaev, jord(x,z) }
// Fart, retning og drejning måles på figurens egen plads, så den skal være sat først. Giver tilstanden tilbage: sat = 1 venstre, 2 højre fod sat i jorden nu.
export function folkAnim(m, d) {
  const L = m.userData.L, sk = m.scale.x, X = m.position.x, Z = m.position.z, Y = m.position.y, a = m.rotation.y; let st = m.userData.an; const dt = Math.min(d.dt || 0, .1);
  if (d.sten) { for (const k in L) { L[k].rotation.set(0, 0, 0); L[k].position.copy(L[k].userData.hvil); } L.hoved.rotation.x = .35; L.armV.rotation.set(-.5, 0, -.12); L.armH.rotation.set(-.5, 0, .12); L.armV2.rotation.set(-.9, -.5, 0); L.armH2.rotation.set(-.9, .5, 0); m.userData.an = null; return null; }
  const jord = d.jord, hj = (x, z) => jord ? cl(jord(x, z), Y - .45 * sk, Y + .45 * sk) : Y;
  if (!st || hyp(X - st.x, Z - st.z) > 3) { // ny eller flyttet langt: stil den op fra bunden
    const g = st; st = m.userData.an = { x: X, z: Z, a, vx: 0, vz: 0, ax: 0, dr: 0, p: 0, gaa: false, F: [nyFod(), nyFod()], P: g?.P || null, b: L.benV.userData.hvil.x, u: 9, n: 0, T: HUG, D: 1, hug: 0, kamp: 0, wV: 0, wN: 0, wS: 0, wG: 0, synk: 0, ru: 9, hd: 0, fr: 1, rul: 0, V: 0, kx: .1, kz: 0, k2: .1, ux: 0, uz: 0, u2: 0, sat: 0 };
    st.F.forEach((f, i) => { const s = stil(f, i, st) * sk; f.x = X + K(a) * s; f.z = Z - S(a) * s; f.y = hj(f.x, f.z); f.a = a; }); L.benV.rotation.order = L.benH.rotation.order = 'ZXY';
  } else if (!dt) return st;
  st.sat = 0; const F = st.F, sa = S(a), ca = K(a), i0 = dt ? 1 / dt : 0;

  // fart, acceleration og drejning ud fra den virkelige plads
  { const vx = (X - st.x) * i0, vz = (Z - st.z) * i0, f0 = st.vx * sa + st.vz * ca, u = hen(22, dt); st.vx = bl(st.vx, vx, u); st.vz = bl(st.vz, vz, u); st.ax = bl(st.ax, cl((st.vx * sa + st.vz * ca - f0) * i0, -30, 30), hen(12, dt)); st.dr = bl(st.dr, cl(vink(a - st.a) * i0, -10, 10), hen(10, dt)); st.x = X; st.z = Z; st.a = a; }
  const fart = hyp(st.vx, st.vz), v = Math.min(9, fart / sk), g = gl(.15, 1.6, v), r = gl(2.6, 5, v), l = gl(5, 7.8, v), sl = GANG.skridt(v), be = GANG.staa(v), rx = fart > .05 ? st.vx / fart : sa, rz = fart > .05 ? st.vz / fart : ca;
  // går man til siden eller baglæns, drejer hofte og fødder halvt med, mens brystet bliver mod målet
  const frem1 = rx * sa + rz * ca, side1 = rx * ca - rz * sa; st.hd = bl(st.hd, g * Math.atan2(side1, Math.abs(frem1) + .15) * (frem1 < -.25 ? -.55 : .55), hen(9, dt)); st.fr = bl(st.fr, frem1, hen(9, dt));

  // rulning: s er 0..1 gennem rulningen, wR hvor meget den styrer kroppen
  const rT = d.rulTid || .6; if ((d.rul || 0) > st.rul + .15) { st.ru = 0; st.u = 9; } else st.ru += dt; st.rul = d.rul || 0;
  const rs = Math.min(1, st.ru / rT), ruller = rs < 1, wR = ruller ? gl(0, .16, rs) * (1 - gl(.74, .98, rs)) : 0, luft = ruller && rs < .8;

  // ---------- fødder ----------
  const foer = st.gaa; st.gaa = !d.svaev && !luft && v > (foer ? .22 : .4); st.kamp = Math.max(0, st.kamp - dt);
  if (st.gaa && !foer) { const bag = f => (f.x - X) * rx + (f.z - Z) * rz, i = F[0].sv ? 0 : F[1].sv ? 1 : bag(F[0]) < bag(F[1]) ? 0 : 1; st.p = mod1((F[i].sv ? be + F[i].s * (1 - be) : be + .001) - i * .5); } // det bageste ben tager første skridt
  const dp = st.gaa ? v / sl * dt : 0; st.p = mod1(st.p + dp);
  const slip = (f, ph) => { f.sv = 1; f.s = 0; f.p0 = ph; f.lx = f.x; f.ly = f.y; f.lz = f.z; f.la = f.a; f.lv = f.v; };
  F.forEach((f, i) => {
    const sd = i ? -1 : 1, ph = mod1(st.p + i * .5), kamp = st.kamp > 0 && !st.gaa ? 1 : 0, br = st.b * bl(1.08, .6, r) + kamp * .05, frem = kamp ? (SPYD[st.nv] ? (i ? -.25 : .24) : i ? -.17 : .15) : i ? -.03 : .03;
    if (d.svaev) { f.sv = 0; f.x = X + (ca * sd * br + sa * -.1) * sk; f.z = Z + (-sa * sd * br + ca * -.1) * sk; f.y = Y - .1 * sk; f.a = a; f.v = bl(f.v, .7, hen(8, dt)); return; }
    if (luft) { f.sv = 0; const fo = ((i ? -.2 : .22) + .05 * v * gl(.4, .8, rs)) * sk; f.x = X + ca * sd * br * sk + sa * fo; f.z = Z - sa * sd * br * sk + ca * fo; f.y = hj(f.x, f.z); f.a = a; f.v = 0; return; }
    const hx = X + (ca * sd * st.b) * sk, hz = Z - (sa * sd * st.b) * sk;
    if (!f.sv) {
      const af = hyp(f.x - hx, f.z - hz) / sk; if (st.gaa) { if (ph > be && ph < .9 || af > .74) slip(f, Math.min(ph > be ? ph : be, .8)); }
      else { const tx = X + (ca * sd * br + sa * frem) * sk, tz = Z + (-sa * sd * br + ca * frem) * sk, fejl = Math.max(hyp(f.x - tx, f.z - tz) / sk / .11, Math.abs(vink(f.a - a)) / .45), o = F[1 - i]; f.fejl = fejl; if (fejl > 1 && !o.sv && (i === 0 || fejl > (o.fejl || 0))) slip(f, 0); }
    }
    if (f.sv) {
      f.s += st.gaa ? dp / (1 - f.p0) + (ph < be - .03 ? dt * 8 : 0) : dt / .26; const s = Math.min(1, f.s); let tx, tz, ta = a + st.hd;
      if (st.gaa) { const tr = Math.min((1 - s) * (1 - f.p0) * sl / Math.max(v, .4), .5), fo = be * sl * bl(.42, .3, r) * sk, a2 = a + st.dr * Math.min(tr, .2); tx = X + st.vx * tr + rx * fo + K(a2) * sd * br * sk; tz = Z + st.vz * tr + rz * fo - S(a2) * sd * br * sk; ta = a2 + st.hd; }
      else { tx = X + (ca * sd * br + sa * frem) * sk; tz = Z + (-sa * sd * br + ca * frem) * sk; }
      const e = bl(s, s * s * (3 - 2 * s), .75), ty = hj(tx, tz); f.x = bl(f.lx, tx, e); f.z = bl(f.lz, tz, e); f.a = f.la + vink(ta + sd * .12 * (1 - r) - f.la) * e;
      const op = S(PI * Math.pow(s, .8)); f.y = bl(f.ly, ty, e) + op * (st.gaa ? GANG.loeft(v) : .05) * sk; f.v = bl(f.lv, st.gaa ? -.28 * (1 - r) * g : 0, gl(0, .9, s)) + op * .55 * r;
      if (s >= 1) { f.sv = 0; f.x = tx; f.z = tz; f.y = ty; if (st.gaa) st.sat |= i ? 2 : 1; }
    } else { const re = ((f.x - hx) * sa + (f.z - hz) * ca) / sk, m2 = st.gaa ? gl(.08, .55, -re) * .95 - gl(.2, .5, re) * .28 * (1 - r) : 0; f.v = bl(f.v, m2, hen(st.gaa ? 38 : 14, dt)); }
  });

  // ---------- gang og ro ----------
  const c = K(TO * st.p), cs = K(TO * (st.p - be / 2)), c2 = K(2 * TO * (st.p - be / 2)), t = d.t, ro = 1 - g, D = cl(-st.dr * v * .03, -.2, .2), ac = cl(st.ax * .011, -.16, .2);
  P.fill(0); const w = g * (1 - r);
  P[C.kx] = (.03 * g + .06 * r + .07 * l) * st.fr + ac * .6; P[C.ky] = st.hd - c * (.1 * g + .05 * r) * st.fr; P[C.kz] = cs * .045 * g + D * .7; P[C.py] = -.018 - .012 * g - .012 * r - .01 * l + c2 * (.022 * w - .032 * r) + S(t * 1.7) * .004 * ro; P[C.pz] = 0;
  P[C.bx] = .02 + (.05 * r + .06 * l) * st.fr + ac * .5 + S(t * 1.7) * .014 * ro; P[C.by] = -st.hd * .9 + c * (.18 * g + .14 * r) * st.fr - cl(st.dr * .02, -.12, .12); P[C.bz] = -cs * .06 * g + D * .3 + S(t * .55) * .012 * ro;
  P[C.hx] = -(P[C.kx] + P[C.bx]) * .75 + c2 * .02 * r + S(t * .37) * .04 * ro; P[C.hy] = -(P[C.ky] + P[C.by]) * .9 + cl(st.dr * .07, -.45, .45) + ro * (S(t * .4) * .2 + S(t * .23 + 1) * .16); P[C.hz] = -(P[C.kz] + P[C.bz]) * .7;
  const am = .3 * g + .22 * r + .24 * l, al = .16 + .12 * g + .75 * r + .22 * l, arm = (j, f, vb) => { const q = f * (vb ? .7 : 1) * st.fr; P[j] = q * am - .03 * r + .04 - ac * .4; P[j + 2] = (j === VARM ? 1 : -1) * (.1 + .04 * r) + S(t * 1.7 + j) * .008 * ro; P[j + 3] = -(vb ? .45 + .45 * r : al) + q * (.12 * g + .2 * r); }; // armen modsat benet, albuen følger efter
  arm(VARM, K(TO * (st.p - .03)), 0); arm(HARM, -K(TO * (st.p - .03)), d.vaaben); P[C.wx] = d.vaaben ? .12 : 0;

  // ---------- lag ovenpå ----------
  st.wV = bl(st.wV, d.venstre ? 1 : 0, hen(9, dt)); if (st.wV > .001) { const q = [-.85 + c * .06 * g, 0, .16, -.75 + c2 * .06 * r, 0, 0]; for (let i = 0; i < 6; i++) P[VARM + i] = bl(P[VARM + i], q[i], st.wV); }
  st.wS = bl(st.wS, d.spil ? 1 : 0, hen(5, dt)); if (st.wS > .001) { lagPaa(st.wS, SPIL, C.bx); P[C.aex] += S(t * 9) * .15 * st.wS; }
  if (d.hug > st.hug + .15) { // nyt slag: skift mellem de to hug, så gentagne slag ikke ligner hinanden
    st.nv = d.slag === 'bue' ? /bue/.test(m.hHk || 'bue') ? 'bue' : 'skyd' : d.slag === 'stik' ? (st.n++ % 2 ? 'stik2' : 'stik') : d.venstre || st.n++ % 2 ? 'side' : 'hug'; const [T, D] = SLAG[st.nv]; st.T = T; st.V = d.varsel ? Math.max(0, d.varsel - .17) : 0; st.D = D + st.V; st.u = 0; st.kamp = 1.6;
  } st.hug = d.hug || 0;
  if (SPYD[st.nv] && st.kamp > 0 && !st.gaa && /spyd|lanse/.test(m.hHk || '')) lagPaa(Math.min(1, st.kamp * 2), STIK[3][1], 0, C.vx); // på vagt med spydet lidt endnu
  if (st.u < st.D) { st.u += dt; const u = st.V ? st.u < st.V + .08 ? .08 * Math.min(1, st.u / (st.V * .6)) : st.u - st.V : st.u, q = taster(st.T, u), D0 = st.D - st.V, ud = 1 - gl(D0 * .5, D0, u), li = ud * (1 - .55 * g); lagPaa(li, q, 0, C.bx); lagPaa(ud, q, C.bx, VARM); lagPaa(ud * (1 - st.wV), q, VARM, HARM); lagPaa(ud, q, HARM); }
  else if (st.kamp > 0 && !st.gaa) P[C.py] -= .03 * Math.min(1, st.kamp * 2); // står klar lidt endnu
  if (d.ramt > 0) { const q = d.ramt * d.ramt; P[C.bx] -= .3 * q; P[C.bz] += .16 * q; P[C.hx] += .3 * q; P[C.py] -= .05 * q; P[C.pz] -= .06 * q; P[C.vz] += .3 * q; P[C.az] -= .2 * q; }
  st.wN = cl(st.wN + (d.nede ? dt / .75 : -dt / .6), 0, 1); const nP = gl(0, .8, st.wN), nR = gl(.2, 1, st.wN); if (st.wN > 0) { lagPaa(nR, NEDE); P[C.ax] += S(t * 1.5) * .16 * nR; P[C.hx] += S(t * 1.5) * .06 * nR; P[C.py] = bl(P[C.py], -.68, nP); }
  st.wG = bl(st.wG, d.sid ? 1 : 0, hen(6, dt)); if (st.wG > .001) P[C.py] = bl(P[C.py], -.42, st.wG);
  if (wR > 0) lagPaa(wR, KUGLE, C.bx);
  if (!st.P) st.P = P.slice(); else { const u = hen(ruller ? 60 : st.u < .3 + st.V ? 46 : 26, dt); for (let i = 0; i < N.length; i++) st.P[i] += (P[i] - st.P[i]) * u; } const p = st.P;

  // hoften ned, så begge fødder kan nå jorden, også på en skråning
  let hoej = .92 + p[C.py]; const hv = L.krop.userData.hvil, fri = (1 - nP) * (1 - wR); let krav = 0;
  if (fri > 0 && !d.svaev) for (const f of F) if (!f.sv) { const vx = f.v > 0 ? TAA * (1 - K(f.v)) + ANKEL * S(f.v) : 0, dx = f.x + S(f.a) * vx * sk - X, dz = f.z + K(f.a) * vx * sk - Z, lx = (dx * ca - dz * sa) / sk - (f === F[0] ? st.b : -st.b), lz = (dx * sa + dz * ca) / sk - p[C.pz], h = (f.y - Y) / sk + ANKEL * K(f.v) + TAA * Math.max(0, S(f.v)), rk = Math.sqrt(Math.max(.05, .6 - lx * lx - lz * lz)); krav = Math.max(krav, hoej - .04 - h - rk); }
  st.synk = bl(st.synk, Math.min(.3, krav), hen(krav > st.synk ? 40 : 14, dt)); hoej -= st.synk * fri;
  L.krop.position.set(hv.x + cs * .022 * g * (1 - r * .5) * fri, hoej, hv.z + p[C.pz]); let ex = p[C.kx], ey = p[C.ky], ez = p[C.kz];
  if (ruller) { // hele kroppen går rundt om et punkt i maven, skråt over højre skulder
    const om = gl(.02, .9, rs) * .55 + cl((rs - .04) / .8, 0, 1) * .45, sk2 = S(PI * cl(rs / .9, 0, 1)), lav = gl(0, .24, rs) * (1 - gl(.66, .97, rs)); ex += TO * om; ey += .45 * sk2; ez -= .35 * sk2;
    T3.set(0, .2, .16 * wR).applyEuler(e1.set(ex, ey, ez)); L.krop.position.set(-T3.x, bl(hoej + .2, .5, lav) - T3.y, .16 * wR - T3.z);
  } L.krop.rotation.set(ex, ey, ez); L.bryst.rotation.set(p[C.bx], p[C.by], p[C.bz]); L.hoved.rotation.set(p[C.hx], p[C.hy], p[C.hz]);
  L.armV.rotation.set(p[C.vx], p[C.vy], p[C.vz]); L.armV2.rotation.set(p[C.vex], p[C.vey], p[C.vez]); L.armH.rotation.set(p[C.ax], p[C.ay], p[C.az]); L.armH2.rotation.set(p[C.aex], p[C.aey], p[C.aez]);
  if (m.hH) m.hH.rotation.set(p[C.wx], 0, /oekse\d/.test(m.hHk) ? PI + p[C.wz] : 0); // æggen vender den vej, der hugges

  spydGreb(m, L, st, d, dt, (1 - nR) * (1 - wR));

  // ---------- benene findes ud fra fødderne ----------
  q1.setFromEuler(e1.set(ex, ey, ez)).invert();
  for (let i = 0; i < 2; i++) {
    const f = F[i], n = i ? 'H' : 'V', B = L['ben' + n], B2 = L['ben' + n + '2'], Fo = L['fod' + n], h = B.userData.hvil, sv = S(f.v), cv = K(f.v), fz = f.v > 0 ? TAA * (1 - cv) + ANKEL * sv : HAEL * (cv - 1) + ANKEL * sv, fy = ANKEL * cv + (f.v > 0 ? TAA : -HAEL) * sv;
    const dx = f.x - X + S(f.a) * fz * sk, dz = f.z - Z + K(f.a) * fz * sk; T3.set((dx * ca - dz * sa) / sk, (f.y - Y) / sk + fy, (dx * sa + dz * ca) / sk).sub(L.krop.position).applyQuaternion(q1).sub(h);
    const le = cl(T3.length(), .2, .776), ho = hyp(T3.x, T3.y); let ga = Math.atan2(T3.x, -T3.y), al = Math.atan2(-T3.z, ho) - Math.acos(cl((LAAR * LAAR + le * le - SKINNE * SKINNE) / (2 * LAAR * le), -1, 1)), kn = PI - Math.acos(cl((LAAR * LAAR + SKINNE * SKINNE - le * le) / (2 * LAAR * SKINNE), -1, 1)), fv = f.v - (vink(ex) + al + kn), fr = cl(vink(f.a - a - p[C.ky]), -.7, .7);
    if (nP > 0) { ga = bl(ga, i ? -.12 : .1, nP); al = bl(al, i ? -.35 : .08, nP); kn = bl(kn, i ? .8 : .1, nP); fv = bl(fv, .7, nP); fr *= 1 - nP; } if (st.wG > .001) { al = bl(al, -1.45, st.wG); kn = bl(kn, 1.35, st.wG); fv = bl(fv, .1, st.wG); }
    if (wR > 0) { ga = bl(ga, i ? -.12 : .1, wR); al = bl(al, i ? -1.75 : -2.1, wR); kn = bl(kn, i ? 1.9 : 2.25, wR); fv = bl(fv, .35, wR); }
    B.rotation.set(al, 0, cl(ga, -.6, .6)); B2.rotation.set(kn, 0, 0); Fo.rotation.set(cl(fv, -1.1, 1.1), fr, 0);
  }

  // ---------- kappen svinger efter ----------
  if (L.kappe) { const fv = st.vx * sa + st.vz * ca, mx = cl(.04 + fv * .05 + ac * .9 - c2 * .05 * r, -.02, .75) * (1 - .8 * nR) * (1 - .9 * wR) + S(t * 2.1) * .025, mz = cl(st.dr * .07 - (st.vx * ca - st.vz * sa) * .05, -.4, .4), n = Math.ceil(dt / .02), h = dt / Math.max(1, n); for (let i = 0; i < n; i++) { st.ux += ((mx - st.kx) * 70 - st.ux * 9) * h; st.kx += st.ux * h; st.uz += ((mz - st.kz) * 55 - st.uz * 8) * h; st.kz += st.uz * h; st.u2 += ((st.kx * .55 - st.k2) * 60 - st.u2 * 6) * h; st.k2 += st.u2 * h; } L.kappe.rotation.set(Math.max(-.03, st.kx), 0, st.kz); L.kappe2.rotation.set(cl(st.k2, -.05, .7), 0, st.kz * .5); }
  return st;
}
