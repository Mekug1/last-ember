// Sidste glød: regelmotoren til en runde, hvor 6 spillere hver har deres eget bål, og den sidste vinder.
// Ingen grafik og ingen browser, så runder kan køres af sig selv i test/. Alle spillere, også computerens, følger de samme regler
// og styres gennem de samme handlinger. Derfor kan en computerspiller senere byttes ud med en ven over nettet.
import { rng, vanddybde, bygVerden, SOEER, DYBPORT, BORG, dist, land } from './sim.js';
import * as D from './data.js';
import { REGEL as K, LAV, BYGPRIS, BYGHP, BRYD, TAARN, PIGGE, NAVNE, UDSEENDE, VANER, SVAERHED } from './design/kamp.js';

const hyp = Math.hypot, R = Math.random, cl = (v, a, b) => v < a ? a : v > b ? b : v, PI = Math.PI;
const rnd = (a, b) => a + R() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(R() * a.length)];
const bland = a => a.map(v => [R(), v]).sort((p, q) => p[0] - q[0]).map(q => q[1]);
const angd = (a, b) => { let d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
const DT = D.TID.dag + D.TID.nat, KROP = .35, HEGN = 1.75, SIDE = 3.5; // et hegn er 3,5 m langt, og en base er 7 x 7 m

// ---------- verden ----------
export function kampVerden(seed) {
  const W = bygVerden(seed), r = rng(seed ^ 0x5eed), brug = new Set(Object.keys(K.ting));
  const fri = (x, z, m) => !vanddybde(x, z) && !SOEER.some(s => hyp(x - s.x, z - s.z) < s.r + m) && ![...D.VAGTER, ...DYBPORT].some(s => hyp(x - s.x, z - s.z) < 7 + m) && !W.hytter.some(h => hyp(x - h.x, z - h.z) < 5 + m) && hyp(x - BORG.x, z - BORG.z) > 22 + m;
  // Startpladser: seks pladser i en ring. Ligger en i en sø, en ruin eller et krat, rykkes den lidt langs ringen.
  W.start = [];
  for (let i = 0; i < K.spillere; i++) {
    let b = null; for (let j = 0; j < 60 && !b; j++) { const a = i / K.spillere * 2 * PI + .25 + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * .025, q = K.ring + (j % 5) * 1.5, x = Math.cos(a) * q, z = Math.sin(a) * q; if (fri(x, z, 9) && ![...W.traeer, ...W.klipper].some(o => hyp(o.x - x, o.z - z) < 5.5)) b = { x, z }; }
    W.start.push(b || { x: Math.cos(i) * K.ring, z: Math.sin(i) * K.ring });
  }
  const T = W.ting.filter(t => brug.has(t.k) && hyp(t.x, t.z) < K.kant), laeg = (x, z, k) => { if (fri(x, z, .5)) T.push({ x, z, k }); };
  // Ved hver startplads står der altid klipper og træer, så man hurtigt får gang i bålet.
  const hash = o => { const k = Math.floor(o.x / 8) + ',' + Math.floor(o.z / 8); (W.hash.get(k) || W.hash.set(k, []).get(k)).push(o); }, O = K.omStart, ART = { frost: 'gran', aske: 'kulsort', sump: 'pil' };
  for (const s of W.start) {
    const taet = (l, x, z, m) => l.some(o => hyp(o.x - x, o.z - z) < m), her = l => l.filter(o => hyp(o.x - s.x, o.z - s.z) < O.til).length;
    const plads = (l, n, m, f) => { for (let i = 0; i < 400 && her(l) < n; i++) { const a = r() * 6.283, q = O.fra + r() * (O.til - O.fra), x = s.x + Math.cos(a) * q, z = s.z + Math.sin(a) * q; if (fri(x, z, 1) && !taet(W.traeer, x, z, m) && !taet(W.klipper, x, z, m + 2.4)) f(x, z); } };
    plads(W.klipper, O.klipper, 2.6, (x, z) => { const k = { x, z, s: 1 + r() * .7, a: r() * 6.283 }; hash({ x, z, r: k.s * .8, k: W.klipper.length }); W.klipper.push(k); });
    plads(W.traeer, O.traeer, 2.4, (x, z) => { const i = W.traeer.length; W.traeer.push({ i, x, z, k: ART[land(x, z)] || (r() < .62 ? 'fyr' : 'birk'), s: .8 + r() * .55, a: r() * 6.283 }); hash({ x, z, r: .45, t: i }); });
  }
  for (const s of W.start) for (const [k, n, ind, ud] of K.loest.start) for (let i = 0; i < n; i++) { const a = r() * 6.283, q = ind + r() * (ud - ind); laeg(s.x + Math.cos(a) * q, s.z + Math.sin(a) * q, k); }
  for (const [k, n] of K.loest.spredt) for (let i = 0; i < n; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * (K.kant - 6); laeg(Math.cos(a) * q, Math.sin(a) * q, k); }
  W.ting = T.filter(t => !W.klipper.some(k => hyp(k.x - t.x, k.z - t.z) < k.s * .8 + .5)).map((t, i) => ({ ...t, i })); // intet ligger inde i en klippe
  // Den store kiste midt på kortet er værd at slås om. Kister uden for kanten bliver stående, men ingen når dem.
  W.kister.push({ i: W.kister.length, x: 0, z: 0, t: 4, a: .6, laast: false }); for (const q of W.kister) q.laast = false;
  return W;
}

export function nyRunde({ navn = 'You', seed, vaner, svaer = 'svaer' } = {}, W) {
  const pladser = bland([0, 1, 2, 3, 4, 5]), navne = bland(NAVNE.filter(n => n !== navn)), typer = vaner || bland(['bygger', 'roever', 'jaeger', 'forsigtig', 'roever', 'bygger']);
  const S = {
    v: 1, seed, sek: 0, tid: 0, nat: false, naetter: 0, uid: 1, slut: null, vejr: 'klart', haend: null, offer: null,
    traeNede: {}, traeHp: {}, klippeTom: {}, klippeHp: {}, tingTom: {}, kisteTom: {}, nedfald: [], tabt: [], mad: [], bygget: [], dyr: [], senge: [], lygter: [], runer: {}, maren: null, dyb: null, finale: null, baenk: 1, svaer,
    vagter: D.VAGTER.map(v => ({ x: v.x, z: v.z - 1, st: 0, p: {}, ryddet: false })), baal: { niveau: 1, b: 0, xp: 0 }, tal: {}, spillere: [], raekke: K.kant,
  };
  for (let i = 0; i < K.spillere; i++) {
    const s = W.start[pladser[i]], bot = i > 0 || navn === null;
    S.spillere.push({
      id: 'p' + i, nr: i, navn: bot ? navne[i] : navn, x: s.x, z: s.z, a: Math.atan2(-s.x, -s.z), hp: 100, maks: 100, ud: 100, lygte: 100, lys: false, sult: 100, varme: 100, mod: 0,
      cd: 0, red: [], vaaben: null, taske: {}, gloed: K.gloed.start, gloedFra: 'p' + i, klasse: UDSEENDE[i % 6], lv: 1, buff: 0, zone: 'over', ramt: 0, saar: 0, usaar: 0, gift: 0, nede: 0, ude: false, vaek: false, tp: 0, fart: 0, vx: 0, vz: 0, goer: null, rul: 0,
      baal: null, kendt: {}, drab: 0, stjaalet: 0, doede: 0, plads: 0, afsloeret: 0, sk: {},
      bot: bot ? { type: typer[i], ...VANER[typer[i]], liste: [...VANER[typer[i]].liste], t: rnd(0, .4), plan: null, side: R() < .5 ? 1 : -1, hast: rnd(.85, 1.15) } : null,
    });
  }
  return S;
}

export function kampmotor(S, W, mig = S.spillere[0].id) {
  const SV = SVAERHED[S.svaer] || SVAERHED.svaer, mske = p => !p.bot || !!p.bot.klodset; // klodset: en testspiller, der skal ligne et menneske
  const find = id => S.spillere.find(p => p.id === id), lokal = () => find(mig);
  for (const [k, g] of [['p', lokal], ['taske', () => lokal().taske]]) Object.defineProperty(S, k, { get: g, configurable: true, enumerable: false });
  const ev = [], sig = (t, o) => ev.push({ t, ...o }), til = (p, t, o) => { if (!p.bot) ev.push({ t, ...o, kun: p.id }); }, besked = (p, m, slem) => til(p, 'besked', { m, slem }), raab = (m, slem) => sig('besked', { m, slem });
  const stat = { vaaben: {}, drab: { spiller: 0, mulmet: 0, dyr: 0, bygning: 0 }, tyverier: 0, leveret: 0, flyttet: 0, udTid: [], foersteTyveri: null, foersteBaal: [], ingenIld: 0 };
  const inde = () => S.spillere.filter(p => !p.ude), staar = () => S.spillere.filter(p => !p.ude && !p.nede);
  const KH = new Map(); W.klipper.forEach((k, i) => { const n = Math.floor(k.x / 8) + ',' + Math.floor(k.z / 8); (KH.get(n) || KH.set(n, []).get(n)).push(i); }); // også de små klipper, man kan gå over
  const slagI = i => K.klippe.slag(W.klipper[i].s), klippeRest = i => i in S.klippeHp ? .55 + .45 * S.klippeHp[i] / slagI(i) : 1, vaek = o => o.t !== undefined && o.t in S.traeNede || o.k !== undefined && o.k in S.klippeTom;
  const N = p => p.baal ? K.baal.maks + K.baal.prNiveau * (p.baal.niveau - 1) : 0, lys = p => p.baal && p.baal.b > 0 ? K.baal.lys[p.baal.niveau] : 0;
  const hjemme = (o, p = o) => lys(p) > 0 && dist(o, p.baal) < lys(p), vedIld = p => S.spillere.some(q => lys(q) && dist(p, q.baal) < lys(q));
  const fyldt = p => Object.entries(p.taske).reduce((a, [k, n]) => a + (D.TING[k]?.let ? 0 : n), 0), antal = (p, k) => p.taske[k] || 0, raad = (p, pris) => Object.entries(pris).every(([k, n]) => antal(p, k) >= n), betal = (p, pris) => { for (const k in pris) tag(p, k, pris[k]); };
  const navn = k => (D.TING[k] || D.REDSKAB[k] || D.BYG[k])?.n || k, vaern = p => p.red.includes('brynje1') ? .15 : 0;
  function faa(p, k, n, stille) { if (!D.TING[k]?.let) { const f = K.plads - fyldt(p); if (f <= 0) { if ((p.fuldT || 0) < S.sek) { p.fuldT = S.sek + 2; besked(p, 'Your pack is full', 1); } return 0; } n = Math.min(n, f); } p.taske[k] = antal(p, k) + n; if (!stille) til(p, 'faa', { k, n, navn: navn(k) }); return n; }
  function tag(p, k, n = 1) { p.taske[k] = antal(p, k) - n; if (p.taske[k] <= 0) delete p.taske[k]; }

  // ---------- Mulmet ----------
  function mulm(t = S.sek) { const m = K.mulm; if (t < m.fra) return K.kant; if (t < m.til) return K.kant + (m.mindst - K.kant) * (t - m.fra) / (m.til - m.fra); return Math.max(0, m.mindst * (1 - (t - m.til) / (m.slut - m.til))); }

  // ---------- bevægelse ----------
  function spaerret(x, z, r) {
    const cx = Math.floor(x / 8), cz = Math.floor(z / 8);
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of W.hash.get((cx + i) + ',' + (cz + j)) || []) if (!vaek(o) && (x - o.x) ** 2 + (z - o.z) ** 2 < (o.r + r) ** 2) return o;
    for (const p of S.spillere) if (p.baal && (x - p.baal.x) ** 2 + (z - p.baal.z) ** 2 < (1.05 + r) ** 2) return { x: p.baal.x, z: p.baal.z, r: 1.05 };
    for (const b of S.bygget) if ((b.k === 'baenk' || b.k === 'taarn') && (x - b.x) ** 2 + (z - b.z) ** 2 < (.8 + r) ** 2) return { x: b.x, z: b.z, r: .8 };
    return null;
  }
  const erHegn = b => b.k === 'mur' || b.k === 'port', ejer = b => find(b.ejer);
  const portAaben = b => { if (b.k !== 'port') return false; const p = ejer(b); return !!p && !p.nede && !p.ude && hyp(p.x - b.x, p.z - b.z) < 2.6; };
  const lokalt = (b, x, z) => { const c = Math.cos(b.a), s = Math.sin(b.a), dx = x - b.x, dz = z - b.z; return [dx * c - dz * s, dx * s + dz * c]; };
  function hegnVed(x, z, m = .5) { for (const b of S.bygget) if (erHegn(b) && Math.abs(b.x - x) < 4 && Math.abs(b.z - z) < 4) { const [a, d] = lokalt(b, x, z); if (Math.abs(a) < HEGN + .1 && Math.abs(d) < m && !portAaben(b)) return b; } return null; }
  function hegnMellem(p, q) { const d = dist(p, q), n = Math.ceil(d / .4); for (let i = 1; i < n; i++) { const u = i / n, b = hegnVed(p.x + (q.x - p.x) * u, p.z + (q.z - p.z) * u, .25); if (b) return b; } return null; }
  function flyt(o, dx, dz, r = .4) {
    const x0 = o.x, z0 = o.z; let x = o.x + dx, z = o.z + dz;
    for (let i = 0; i < 2; i++) { const s = spaerret(x, z, r); if (!s) break; const m = s.r + r + .01, d = hyp(x - s.x, z - s.z) || .01; x = s.x + (x - s.x) / d * m; z = s.z + (z - s.z) / d * m; }
    for (const s of SOEER) { const m = s.r - 2.5, d = hyp(x - s.x, z - s.z); if (d < m && d > .01) { x = s.x + (x - s.x) / d * m; z = s.z + (z - s.z) / d * m; } }
    for (const b of S.bygget) if (erHegn(b) && Math.abs(b.x - x) < 4 && Math.abs(b.z - z) < 4) {
      const [a, d] = lokalt(b, x, z), [, d0] = lokalt(b, x0, z0); if (Math.abs(a) > HEGN + .05 || portAaben(b) && Math.abs(a) < HEGN - .45) continue; const side = (d0 || d) < 0 ? -1 : 1; if (d * side >= KROP || Math.abs(d0) > 3) continue;
      const q = KROP * side - d; x += q * Math.sin(b.a); z += q * Math.cos(b.a);
    }
    o.x = x; o.z = z; return hyp(x - x0, z - z0);
  }
  const RUL = D.SPILLER.rul, SM = D.SPILLER, BEV = { op: 32, brems: 34 };
  function bevaeg(ind, dt, p = lokal()) {
    if (p.ude) { // en Skygge svæver gennem alt
      const l = Math.min(1, hyp(ind.x, ind.z)), q = hyp(ind.x, ind.z) || 1, v = K.skygge.fart * (ind.loeb ? 1.5 : 1); p.x += ind.x / q * l * v * dt; p.z += ind.z / q * l * v * dt; const r = hyp(p.x, p.z), m = K.kant + 8; if (r > m) { p.x *= m / r; p.z *= m / r; } p.fart = l * v; if (ind.a !== undefined) p.a = ind.a; return;
    }
    if (p.nede || S.slut) { p.fart = p.vx = p.vz = 0; return; }
    if (p.rul > 0) { p.rul -= dt; if (p.rul <= 0) { p.rul = 0; p.rulCd = RUL.pause; } } else p.rulCd = Math.max(0, (p.rulCd || 0) - dt);
    const vand = vanddybde(p.x, p.z), vil = hyp(ind.x, ind.z) > .1, sp = ind.loeb && vil && p.ud > 0 && !p.pust; p.sp = !!sp; let v = SM.gaa * (vand ? .6 : 1);
    if (sp) { v *= SM.loeb / SM.gaa; p.ud -= SM.udholdTab * dt; if (p.ud <= 0) { p.ud = 0; p.pust = true; } } else { p.ud = Math.min(100, p.ud + SM.udholdVind * dt * (vil ? .7 : 1.4)); if (p.ud > 22) p.pust = false; }
    if (p.fast > 0) v *= .35; const rul = p.rul > 0; if (rul) { ind = { ...ind, x: Math.sin(p.rulA), z: Math.cos(p.rulA) }; v = RUL.laengde / RUL.tid * (.4 + 1.2 * p.rul / RUL.tid) * (vand ? .6 : 1); }
    let tx = 0, tz = 0; if (rul || vil) { const q = hyp(ind.x, ind.z) || 1, l = Math.min(1, q); tx = ind.x / q * v * l; tz = ind.z / q * v * l; p.fart = v * l; } else p.fart = 0;
    const ex = tx - p.vx, ez = tz - p.vz, ed = hyp(ex, ez), acc = (rul ? 400 : vil ? BEV.op : BEV.brems) * dt, f = ed > acc ? acc / ed : 1; p.vx += ex * f; p.vz += ez * f;
    if (p.vx || p.vz) flyt(p, p.vx * dt, p.vz * dt); if (rul) p.a = p.rulA; else if (ind.a !== undefined) p.a = Math.atan2(Math.sin(ind.a), Math.cos(ind.a));
  }
  const urort = p => { if (!(p.rul > 0)) return false; const t = RUL.tid - p.rul; return t >= RUL.fri[0] && t <= RUL.fri[1]; };

  // ---------- skade og død ----------
  function saar(p, d, af, slags = 'spiller') {
    if (S.slut || p.nede || p.ude) return false; if (slags !== 'mulmet') { if (p.usaar > 0) return false; if (urort(p)) { til(p, 'undveg', {}); return false; } d *= 1 - vaern(p); p.ramt = 1; p.saar = 5; p.goer = null; til(p, 'av', { d, kilde: slags }); } else p.saar = Math.max(p.saar, 1);
    p.hp -= d; if (af && af !== p.id) { p.ramtAf = af; p.ramtT = S.sek; } if (p.hp <= 0) doe(p, slags); return true;
  }
  function doe(p, slags) {
    p.hp = 0; p.goer = null; p.doede++; const s = {}; for (const k in p.taske) s[k] = p.taske[k]; p.taske = {}; if (Object.keys(s).length) S.tabt.push({ id: S.uid++, x: p.x, z: p.z, s }); if (p.gloed > 0) p.gloed = 0; p.lys = false; p.rul = 0;
    const m = p.ramtAf && S.sek - p.ramtT < 12 ? find(p.ramtAf) : null; stat.drab[slags]++; if (m) { m.drab++; sig('drab', { af: m.navn, offer: p.navn, m: m.id, o: p.id }); } else sig('drab', { offer: p.navn, o: p.id, slags });
    sig('nede', { id: p.id, navn: p.navn, x: p.x, z: p.z }); if (p.baal && p.baal.b > 0) { p.nede = K.doed.vent; besked(p, 'Your fire still burns. You wake in ' + K.doed.vent + ' seconds.'); } else helt(p);
  }
  function vaagn(p) {
    p.nede = 0; if (!p.baal || p.baal.b <= 0) return helt(p); const b = p.baal; b.b = Math.max(1, b.b - (mske(p) ? SV.koster : K.doed.koster)); p.hp = 70; p.ud = 100; p.usaar = 3; p.tp++; p.vx = p.vz = 0; const a = rnd(0, 6.28); p.x = b.x + Math.cos(a) * 2; p.z = b.z + Math.sin(a) * 2; flyt(p, 0, 0);
    sig('oppe', { id: p.id, navn: p.navn, x: p.x, z: p.z }); til(p, 'zone', {}); if (p.bot) p.bot.plan = null;
  }
  function helt(p) {
    p.nede = 0; p.ude = true; p.hp = 0; p.plads = inde().length + 1; p.usaar = 0; stat.udTid.push(S.sek); sig('ude', { id: p.id, navn: p.navn, plads: p.plads }); raab(p.navn + ' is out. ' + inde().length + ' left.', 1); if (!p.bot) besked(p, 'You are a Shade now. Haunt the ones still living.'); slutTjek();
  }
  function slutTjek() { const l = inde(); if (l.length > 1 || S.slut) return; const v = l[0] || S.spillere.find(p => p.plads === 1); if (v) v.plads = 1; S.slut = { id: v?.id, navn: v?.navn || 'Nobody', sek: S.sek }; sig(v?.id === mig ? 'sejr' : 'doed', { kilde: '' }); }

  // ---------- slag og skud ----------
  const V = p => p.vaaben && p.red.includes(p.vaaben) ? { k: p.vaaben, r: SM.armLaengde, ...D.REDSKAB[p.vaaben], ...(p.vaaben === 'oekse1' ? { dmg: 12 } : 0) } : { k: null, ...K.haand };
  const maalbar = (p, q) => q !== p && !q.nede && !q.ude, fra = (p, q, a) => Math.abs(angd(Math.atan2(q.x - p.x, q.z - p.z), a));
  function ramt(p, r, a, fjern) {
    let b = null, bd = 1e9; for (const q of [...S.spillere.filter(q => maalbar(p, q)), ...S.dyr]) { const d = dist(p, q); if (d > r) continue; const v = fra(p, q, a); if (v > (fjern ? .035 + .75 / Math.max(1, d) : d < 1.6 ? 1.2 : .8)) continue; const w = fjern ? v * 20 + d * .3 : d + v * 3; if (w < bd) { bd = w; b = q; } } return b;
  }
  function traeForan(p, a) { let t = null, bd = 9; const cx = Math.floor(p.x / 8), cz = Math.floor(p.z / 8); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of W.hash.get((cx + i) + ',' + (cz + j)) || []) { if (o.t === undefined || o.t in S.traeNede) continue; const d = dist(o, p); if (d >= 2.7) continue; const v = fra(p, o, a), w = d + v; if ((v < .9 || d < 1.2) && w < bd) { bd = w; t = W.traeer[o.t]; } } return t && { t, w: bd }; }
  function klippeForan(p, a) { let k = null, bd = 9; const cx = Math.floor(p.x / 8), cz = Math.floor(p.z / 8); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const n of KH.get((cx + i) + ',' + (cz + j)) || []) { if (n in S.klippeTom) continue; const o = W.klipper[n], d = Math.max(0, dist(o, p) - o.s * .8); if (d >= K.klippe.naer) continue; const v = fra(p, o, a), w = d + v; if (v < .9 && w < bd) { bd = w; k = { i: n, x: o.x, z: o.z }; } } return k && { k, w: bd }; }
  function hugMaal(p, a) { const t = p.red.includes('oekse1') && traeForan(p, a) || null, k = p.red.includes('hakke1') && klippeForan(p, a) || null; return t && k ? t.w < k.w ? t : k : t || k; } // det rigtige redskab kommer selv frem
  function hegnForan(p, a, r) { for (let d = .3; d <= r; d += .3) { const x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, b = hegnVed(x, z, .3); if (b) return b; const t = S.bygget.find(b => !erHegn(b) && b.ejer !== p.id && hyp(b.x - x, b.z - z) < 1); if (t) return t; } return null; }
  function skadByg(b, d, af) { b.hp -= d; sig('hak', { x: b.x, z: b.z }); const p = ejer(b); if (p && af && af !== p.id && (p.alarmT || 0) < S.sek) { p.alarmT = S.sek + 9; besked(p, 'Someone is breaking into your base ' + retning(p, b), 1); p.alarm = { t: S.sek, af }; } if (b.hp <= 0) { S.bygget.splice(S.bygget.indexOf(b), 1); sig('braek', { x: b.x, z: b.z }); } }
  const retning = (p, q) => { const d = dist(p, q); if (d < 9) return 'right here'; return 'to the ' + ['east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'north', 'northeast'][Math.round(Math.atan2(q.z - p.z, q.x - p.x) / .7854 + 8) % 8]; };
  function traef(p, q, d, k) { if (q.taske) { const s = stat.vaaben[k] ||= { slag: 0, drab: 0, skade: 0 }; s.slag++; s.skade += d; } if (q.taske && mske(q) && !mske(p)) d *= SV.skade; const foer = q.doede; sig('ram', { x: q.x, z: q.z, d: Math.round(d), id: q.id, af: p.id }); if (q.taske) saar(q, d, p.id); else ramDyr(q, d, p); if (q.taske && q.doede > foer) stat.vaaben[k].drab++; }
  // Mennesker rammer med det samme. En computerspiller trækker våbnet tilbage først, så man kan nå at rulle.
  function angrib(p, a = p.a) {
    if (p.cd > 0 || p.rul > 0 || S.slut || p.nede || p.ude) return false; p.goer = null; const v = V(p); p.a = a;
    if (v.slags === 'fjern') {
      if (!antal(p, v.am)) { p.cd = .5; besked(p, 'You need ' + navn(v.am).toLowerCase(), 1); return false; } tag(p, v.am); p.cd = v.cd; let q = ramt(p, v.r, a, true), L = q ? dist(p, q) : 26; // et træ i vejen stopper pilen
      for (let d = 1.2; d < L - .6; d += .8) { const x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, cx = Math.floor(x / 8), cz = Math.floor(z / 8); if ((W.hash.get(cx + ',' + cz) || []).some(o => !vaek(o) && hyp(o.x - x, o.z - z) < o.r * .85)) { q = null; L = d; break; } }
      const x = q ? q.x : p.x + Math.sin(a) * L, z = q ? q.z : p.z + Math.cos(a) * L; sig('skud', { x: p.x, z: p.z, tx: x, tz: z, f: 0xe9dfc8, af: p.id, forbi: q ? 0 : 1 }); if (q) { const hen = L / 46; S.pile ||= []; S.pile.push({ t: hen, p: p.id, q: q.id, d: v.dmg, k: v.k, x: q.x, z: q.z }); } return true;
    }
    const paaM = p.bot && !mske(p) && find(p.bot.fjende) && mske(find(p.bot.fjende)); p.cd = v.cd * (paaM ? SV.cd : 1); const hm = ramt(p, v.r, a, false) ? null : hugMaal(p, a); sig('sving', { id: p.id, oekse: hm ? hm.t ? 'oekse1' : 'hakke1' : /oekse|hakke/.test(v.k) ? v.k : null }); if (p.bot) p.slaa = { t: paaM ? SV.varsel : .34, a, v }; else hug(p, a, v); return true;
  }
  function hug(p, a, v) {
    const q = ramt(p, v.r, a, false); if (q && !hegnMellem(p, q)) return traef(p, q, v.dmg, v.k || 'næver'); const b = hegnForan(p, a, Math.min(2.6, v.r)); if (b && b.ejer !== p.id) return skadByg(b, BRYD[v.k] ?? 4, p.id);
    const m = hugMaal(p, a); if (m?.k) return hugSten(p, m.k); const t = m?.t; if (!t) { if (!p.red.includes('hakke1') && klippeForan(p, a) && !((p.hakT || 0) > S.sek)) { p.hakT = S.sek + 8; besked(p, 'You need a pickaxe to break boulders'); } return; } sig('hug', { i: t.i, x: t.x, z: t.z }); const hp = (S.traeHp[t.i] ?? 40) - 10; if (hp > 0) { S.traeHp[t.i] = hp; return; } S.traeNede[t.i] = S.sek; delete S.traeHp[t.i]; sig('fald', { i: t.i, x: t.x, z: t.z }); faa(p, 'trae', mske(p) ? SV.trae : 5);
  }

  function hugSten(p, k) {
    const hp = (S.klippeHp[k.i] ?? slagI(k.i)) - 1, n = K.klippe.giver * (mske(p) ? SV.samler : 1); if (!faa(p, 'sten', n)) return; if (hp > 0) { S.klippeHp[k.i] = hp; sig('stenhug', { i: k.i, x: k.x, z: k.z }); return; }
    S.klippeTom[k.i] = S.sek; delete S.klippeHp[k.i]; sig('stenhug', { i: k.i, x: k.x, z: k.z }); sig('stenknust', { i: k.i, x: k.x, z: k.z });
  }

  // ---------- dyr: nogle få ulve og vildsvin, så skoven også er farlig ----------
  function skab(k, x, z) { const d = D.DYR[k]; S.dyr.push({ id: S.uid++, k, x, z, a: R() * 6, hp: d.hp, maks: d.hp, cd: 1, t: 0, st: '', vred: 0 }); }
  function ramDyr(m, d, p) { m.hp -= d; m.vred = 12; m.maal = p.id; if (m.hp > 0) return; S.dyr.splice(S.dyr.indexOf(m), 1); sig('dyrdoed', { x: m.x, z: m.z, k: m.k }); S.nedfald.push({ id: S.uid++, x: m.x, z: m.z, s: { raakoed: m.k === 'ulv' ? 2 : 3, klaede: 2 } }); }
  function tikDyr(m, dt) {
    const d = D.DYR[m.k]; m.cd -= dt; m.t -= dt; m.g = 0; m.hug = Math.max(0, (m.hug || 0) - dt * 3); m.vred = Math.max(0, m.vred - dt); let p = null, dp = 1e9; for (const q of staar()) { if (mske(q) && S.sek < SV.dyrFred && !(m.vred > 0)) continue; const l = dist(m, q); if (l < dp) { dp = l; p = q; } }
    if (m.slaa && (m.slaa.t -= dt) <= 0) { const q = find(m.slaa.p); m.slaa = null; if (q && dist(m, q) < 2.9 && !vedIld(q)) saar(q, d.dmg * (mske(q) ? SV.dyr : 1), null, 'dyr'); }
    const gaa = (x, z, v) => { const a = Math.atan2(x - m.x, z - m.z); m.a += cl(angd(a, m.a), -7 * dt, 7 * dt); flyt(m, Math.sin(a) * v * dt, Math.cos(a) * v * dt, .5); m.g = 1; };
    for (const q of S.spillere) if (lys(q) && dist(m, q.baal) < lys(q) + 1) { gaa(m.x * 2 - q.baal.x, m.z * 2 - q.baal.z, d.v); return; } if (hyp(m.x, m.z) > S.raekke - 3) return void gaa(0, 0, d.v); if (m.raed > 0) { m.raed -= dt; return void gaa(m.x * 2 - m.rx, m.z * 2 - m.rz, d.v); }
    if (p && !vedIld(p) && dp < d.syn * .75 * (S.nat ? 1.25 : 1) * (m.vred > 0 ? 2.5 : 1)) { if (dp < 2) { m.a += cl(angd(Math.atan2(p.x - m.x, p.z - m.z), m.a), -5 * dt, 5 * dt); if (m.cd <= 0) { m.cd = d.cd; m.hug = 1; m.slaa = { t: d.varsel ?? .45, p: p.id }; } } else gaa(p.x, p.z, d.v * .94); return; }
    if (m.t <= 0) { m.t = rnd(2, 6); m.mx = m.x + rnd(-9, 9); m.mz = m.z + rnd(-9, 9); m.ro = R() < .4; } if (!m.ro && hyp(m.mx - m.x, m.mz - m.z) > 1) gaa(m.mx, m.mz, d.v * .3);
  }

  // ---------- basen ----------
  // Basen er en firkant på 7 x 7 m om bålet. Delene sættes i en fast rækkefølge, så ét tryk altid giver næste del. Hullet, hvor porten kommer, er døren indtil da.
  function plan(p) {
    const b = p.baal, ud = Math.abs(b.x) > Math.abs(b.z) ? (b.x > 0 ? 3 : 1) : b.z > 0 ? 2 : 0, l = [], sider = [2, 1, 3, 0].map(i => (ud + i) % 4); // porten vender mod midten af kortet
    const n = i => [[0, 1], [1, 0], [0, -1], [-1, 0]][i]; for (const s of sider) { const [nx, nz] = n(s); for (const q of [-1, 1]) l.push({ k: s === ud && q === 1 ? 'port' : 'mur', x: b.x + nx * SIDE + (nz ? q * HEGN : 0), z: b.z + nz * SIDE + (nx ? q * HEGN : 0), a: nx ? PI / 2 : 0 }); }
    const [nx, nz] = n(ud); for (const q of [-1, 1]) l.push({ k: 'pigge', x: b.x + nx * (SIDE + 1.6) + (nz ? q * 3.2 : 0), z: b.z + nz * (SIDE + 1.6) + (nx ? q * 3.2 : 0), a: nx ? PI / 2 : 0 }); l.push({ k: 'taarn', x: b.x - nx * 2.2 + (nz ? 2.2 : 0), z: b.z - nz * 2.2 + (nx ? 2.2 : 0), a: 0 });
    return Object.assign(l, { ud: { x: b.x + nx * (SIDE + 2.2) + (nz ? HEGN : 0), z: b.z + nz * (SIDE + 2.2) + (nx ? HEGN : 0) }, ind: { x: b.x + nx * (SIDE - 1.3) + (nz ? HEGN : 0), z: b.z + nz * (SIDE - 1.3) + (nx ? HEGN : 0) } });
  }
  const bygOk = q => !vanddybde(q.x, q.z) && !(W.hash.get(Math.floor(q.x / 8) + ',' + Math.floor(q.z / 8)) || []).some(o => o.t === undefined && !vaek(o) && hyp(o.x - q.x, o.z - q.z) < o.r + .6);
  function naesteDel(p, slags) { if (!p.baal) return null; return plan(p).find(q => (!slags || q.k === slags) && bygOk(q) && !S.bygget.some(b => b.k === q.k && hyp(b.x - q.x, b.z - q.z) < .5)) || null; }
  function rejs(p, q) { const hp = BYGHP[q.k]; S.bygget.push({ id: S.uid++, k: q.k, x: q.x, z: q.z, a: q.a, hp, maks: hp, ejer: p.id }); sig('lav', { byg: 1, x: q.x, z: q.z }); for (const o of staar()) flyt(o, 0, 0); }
  const minBaenk = p => S.bygget.find(b => b.k === 'baenk' && b.ejer === p.id), vedBaenk = p => { const b = minBaenk(p); return !!b && dist(p, b) < 7; };
  function baalPlads(x, z) { return !vanddybde(x, z) && hyp(x, z) < S.raekke - 4 && !spaerret(x, z, 1.1) && !S.bygget.some(b => hyp(b.x - x, b.z - z) < 3) && !S.spillere.some(q => q.baal && q.baal.b > 0 && hyp(q.baal.x - x, q.baal.z - z) < 14); }

  // ---------- det nærmeste, man kan bruge ----------
  function naer(p = lokal()) {
    if (p.nede || p.ude || p.goer) return null; const c = [], ad = (o, r, x) => { const d = dist(o, p); if (d < r) c.push({ d: d - (x.pri || 0) + (d > .5 ? .7 * fra(p, o, p.a) : 0), q: o, ...x }); };
    for (const q of S.spillere) if (q.baal && !q.ude) { if (q === p) ad(q.baal, 3.4, { t: 'baal', m: q.baal.b > 0 ? 'Add wood' : 'Cold ashes' }); else if (q.baal.b > K.tyveri.mindst && !(p.gloed > 0)) ad(q.baal, 2.9, { t: 'tyv', id: q.id, m: 'Steal ' + q.navn + '’s ember', pri: 1.5 }); }
    for (const q of W.kister) if (!(q.i in S.kisteTom)) ad(q, 2.4, { t: 'kiste', m: 'Open chest', pri: 1 }); const cx = p.x, cz = p.z; for (const q of W.ting) if (Math.abs(q.x - cx) < 2.3 && Math.abs(q.z - cz) < 2.3 && !(q.i in S.tingTom)) ad(q, 2.3, { t: 'saml', m: 'Take ' + (q.k === 'kvist' ? 'sticks' : navn(q.k).toLowerCase()), pri: .5 });
    c.sort((a, b) => a.d - b.d); return c[0] || null;
  }
  function brug(p) {
    const n = naer(p); if (!n) return null;
    if (n.t === 'saml') { const [k, m] = K.ting[n.q.k]; if (faa(p, k, m * (mske(p) ? SV.samler : 1))) S.tingTom[n.q.i] = S.sek; }
    if (n.t === 'kiste') { S.kisteTom[n.q.i] = S.sek; til(p, 'kiste', {}); const stor = n.q.t > 3; for (const [k, a, b] of stor ? [['skrot', 10, 14], ['klaede', 4, 6], ['forbinding', 2, 2], ['bolte', 6, 6]] : bland([['skrot', 4, 8], ['klaede', 2, 4], ['forbinding', 1, 1], ['pile', 5, 8], ['trae', 4, 8], ['olie', 1, 1]]).slice(0, 3)) faa(p, k, ri(a, b)); if (stor && !p.red.includes('armbroest')) { p.red.push('armbroest'); p.vaaben = 'armbroest'; til(p, 'faa', { k: 'armbroest', n: 1, navn: navn('armbroest') }); } }
    if (n.t === 'baal') braend(p); if (n.t === 'tyv') { const o = find(n.id); p.goer = { k: 'tyv', id: n.id, t: 0, maks: K.tyveri.tid, m: 'Stealing the ember' }; besked(o, 'Someone is stealing your ember ' + retning(o, o.baal) + '!', 1); o.alarm = { t: S.sek, af: p.id }; }
    return n;
  }
  function braend(p) { const b = p.baal; if (!b || dist(p, b) > 4) return false; if (b.b <= 0) { besked(p, 'Only an ember can light it again', 1); return false; } let n = 0; for (const k of ['trae', 'kul', 'olie']) while (n < 5 && antal(p, k) && b.b < N(p) - 3) { tag(p, k); b.b = Math.min(N(p), b.b + K.braendsel[k]); n++; } if (n) sig('ild', { x: b.x, z: b.z }); else besked(p, b.b >= N(p) - 3 ? 'The fire is full' : 'You have no wood'); return n > 0; }
  function taend(p, x = p.x + Math.sin(p.a) * 2.9, z = p.z + Math.cos(p.a) * 2.9) {
    if (p.nede || p.ude) return false; if (!(p.gloed > 0)) { besked(p, 'You need an ember. Steal one.', 1); return false; } if (!raad(p, BYGPRIS.baal)) { besked(p, 'A fire takes 5 wood and 3 stone', 1); return false; } if (!baalPlads(x, z)) { besked(p, 'Not here. Find open ground.', 1); return false; }
    betal(p, BYGPRIS.baal); const f = p.baal, egen = p.gloedFra === p.id, niv = f && f.b > 0 && egen ? f.niveau : f && egen ? 1 : f ? f.niveau : 1, b = f && f.b > 0 ? Math.max(K.baal.start, f.b * .8) : K.baal.start; if (f && f.b > 0) { sig('ildud', { x: f.x, z: f.z }); stat.flyttet++; }
    p.baal = { x, z, b, niveau: niv, id: S.uid++ }; if (!p.taendt) { p.taendt = S.sek; stat.foersteBaal.push(S.sek); } p.gloed = 0; sig('niveau', { x, z, lille: 1 }); sig('ild', { x, z }); besked(p, 'Your fire burns. As long as it does, you come back.'); return true;
  }
  function tagGloed(p) { const b = p.baal; if (!b || b.b < 15 || dist(p, b) > 4 || p.gloed > 0) return false; p.gloed = 100; p.gloedFra = p.id; besked(p, 'You carry your ember. Light a new fire before it dies.'); sig('ild', { x: b.x, z: b.z }); return true; }
  function lavTing(p, id) {
    const o = LAV.find(q => q.id === id); if (!o || p.nede || p.ude) return false; if (o.sted === 'baenk' && !vedBaenk(p)) { besked(p, 'Stand by your workbench', 1); return false; } if (o.giv.red && p.red.includes(o.giv.red) || !raad(p, o.pris)) return false; betal(p, o.pris);
    if (o.giv.red) { p.red.push(o.giv.red); if (D.REDSKAB[o.giv.red].slags !== 'brynje') p.vaaben = o.giv.red; til(p, 'faa', { k: o.giv.red, n: 1, navn: o.n }); } if (o.giv.ting) faa(p, ...o.giv.ting); til(p, 'lav', { x: p.x, z: p.z }); return true;
  }
  function byg(p, k) { // 'baenk', eller næste del af basen
    if (p.nede || p.ude) return false; if (!lys(p) || dist(p, p.baal) > 11) { besked(p, 'Build close to your own fire', 1); return false; }
    if (k === 'baenk') { if (minBaenk(p) && dist(minBaenk(p), p.baal) < 9) return false; if (!raad(p, BYGPRIS.baenk)) { besked(p, 'A workbench takes 10 wood and 4 stone', 1); return false; } const b = p.baal, d = plan(p).ud, w = Math.atan2(b.z - d.z, b.x - d.x); for (const j of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4]) { const q = { k, x: b.x + Math.cos(w + j) * 2.35, z: b.z + Math.sin(w + j) * 2.35 }; if (spaerret(q.x, q.z, .3)) continue; q.a = Math.atan2(b.x - q.x, b.z - q.z); betal(p, BYGPRIS.baenk); const g = minBaenk(p); if (g) S.bygget.splice(S.bygget.indexOf(g), 1); rejs(p, q); return true; } return false; }
    const q = naesteDel(p, k === 'taarn' ? 'taarn' : null); if (!q) return false; if (!raad(p, BYGPRIS[q.k])) { besked(p, D.BYG[q.k].n + ' takes ' + Object.entries(BYGPRIS[q.k]).map(([k, n]) => n + ' ' + navn(k).toLowerCase()).join(' and '), 1); return false; } betal(p, BYGPRIS[q.k]); rejs(p, q); return true;
  }
  function hel(p) { if (p.hp >= p.maks || p.nede || p.ude) return false; for (const [k, n] of [['forbinding', 35], ['koed', 30], ['svamp', 12], ['baer', 10]]) if (antal(p, k)) { tag(p, k); p.hp = Math.min(p.maks, p.hp + n); til(p, 'spis', { x: p.x, z: p.z }); return true; } besked(p, 'Nothing to heal with. Rest by your fire.', 1); return false; }

  // ---------- Skyggerne: spillere, der er helt ude ----------
  function skygge(p, k) {
    const e = K.skygge[k]; if (!p.ude || !e || (p.sk[k] || 0) > S.sek || S.slut) return false; const q = staar().filter(q => dist(p, q) < e.r && (k !== 'pust' || q.lys)).sort((a, b) => dist(a, p) - dist(b, p))[0]; if (!q) { besked(p, k === 'pust' ? 'No lantern close enough' : 'Nobody close enough', 1); return false; } p.sk[k] = S.sek + e.cd;
    if (k === 'pust') { q.lys = false; q.lygte = Math.max(0, q.lygte - 35); sig('sluk', { x: q.x, z: q.z }); besked(q, 'Something breathed on your lantern', 1); }
    if (k === 'hov') { const x = q.x - Math.sin(q.a) * 4, z = q.z - Math.cos(q.a) * 4; sig('hove', { x, z, o: q.id }); besked(q, 'Hooves. Right behind you.', 1); if (q.bot) { q.bot.forskraekket = S.sek + 2.2; } }
    if (k === 'krager') { q.afsloeret = S.sek + e.tid; sig('krage', { x: q.x, z: q.z }); raab('Crows rise over ' + q.navn); for (const m of S.dyr) if (dist(m, q) < 30) { m.raed = 3; m.rx = q.x; m.rz = q.z; } }
    besked(p, { pust: 'You blew out ' + q.navn + '’s lantern', hov: q.navn + ' heard you', krager: 'Everyone can see ' + q.navn + ' now' }[k]); return true;
  }

  // ---------- computerspillere ----------
  const mangler = (p, pris) => Object.entries(pris).filter(([k, n]) => antal(p, k) < n).map(([k]) => k)[0], VK = { oekse1: 1.05, spyd: 2, segl: 2.2, bue: 1.9, armbroest: 2.3 };
  const styrke = p => Math.max(.5, ...p.red.map(k => (k === 'bue' && !antal(p, 'pile') || k === 'armbroest' && !antal(p, 'bolte') ? 0 : VK[k] || 0))) * (p.hp / 100) * (1 + vaern(p));
  const provokeret = (p, q) => p.ramtAf === q.id && S.sek - p.ramtT < 25 || p.alarm?.af === q.id && S.sek - p.alarm.t < 25;
  function ser(p, q) { let d = dist(p, q); if (mske(q) && !mske(p) && !provokeret(p, q)) { if (S.sek < SV.fred) return false; d /= SV.syn; } if (q.afsloeret > S.sek) return d < 70; const oplyst = q.lys || q.gloed > 0 || vedIld(q); return d < (S.nat ? oplyst ? K.syn.lys : K.syn.nat : K.syn.dag); }
  function resurse(p, k) { // nærmeste sted at hente k
    let b = null, bd = 1e9; const sikker = Math.min(mulm(S.sek + 25), S.raekke) - 5, proev = (x, z, w, o) => { if (hyp(x, z) > sikker) return; let d = hyp(x - p.x, z - p.z) + w; if (d >= bd) return; for (const q of S.spillere) if (q !== p && lys(q) && hyp(x - q.baal.x, z - q.baal.z) < 16) d += 30; if (p.bot.undgaa?.i === o.i && p.bot.undgaa.k === o.k && p.bot.undgaa.t > S.sek) return; if (d < bd) { bd = d; b = { ...o, x, z }; } };
    for (const t of W.ting) if (K.ting[t.k][0] === k && !(t.i in S.tingTom)) proev(t.x, t.z, 0, { k: 'saml', i: t.i }); if (k === 'trae' && p.red.includes('oekse1')) for (const t of W.traeer) if (!(t.i in S.traeNede)) proev(t.x, t.z, 3, { k: 'fael', i: t.i }); if (k === 'sten' && p.red.includes('hakke1')) W.klipper.forEach((o, i) => { if (!(i in S.klippeTom)) proev(o.x, o.z, -6, { k: 'hak', i, r: o.s * .8 }); }); if (k === 'skrot' || k === 'klaede') for (const q of W.kister) if (!(q.i in S.kisteTom)) proev(q.x, q.z, q.t > 3 ? 5 : -12, { k: 'kiste', i: q.i }); return b;
  }
  const hent = (p, k) => resurse(p, k) || { k: 'gaa', x: p.x * .8 + rnd(-10, 10), z: p.z * .8 + rnd(-10, 10) };
  function nytSted(p) { const maal = Math.max(6, mulm(S.sek + 110) * .55), a0 = Math.atan2(p.z, p.x); for (let i = 0; i < 40; i++) { const a = a0 + rnd(-.9, .9) * (1 + i / 12), q = rnd(maal * .4, maal), x = Math.cos(a) * q, z = Math.sin(a) * q; if (baalPlads(x, z)) return { x, z }; } return { x: rnd(-8, 8), z: rnd(-8, 8) }; }
  const maaRoeve = (p, q) => mske(p) || !mske(q) || S.sek > SV.fred + 30 || provokeret(p, q), omvej = (p, q) => mske(q) && !mske(p) ? SV.omvej : 0;
  function taenk(p) {
    const B = p.bot, hjem = p.baal && p.baal.b > 0 ? p.baal : null, r = hyp(p.x, p.z), ram = p.ramtAf && S.sek - p.ramtT < 4 ? find(p.ramtAf) : null; let f = null, fd = 1e9;
    for (const q of staar()) if (q !== p && ser(p, q)) { const d = dist(p, q) - (q === ram ? 8 : 0); if (mske(q) && !mske(p) && S.spillere.filter(o => o !== p && o.bot?.plan?.k === 'kamp' && o.bot.plan.id === q.id && !o.ude).length >= SV.maksPaa) continue; if (d < fd) { fd = d; f = q; } } if (!f && ram && !ram.nede && !ram.ude && dist(ram, p) < 40) { f = ram; fd = dist(p, f); } B.fjende = f?.id;
    if (r > S.raekke - 4) return { k: 'gaa', x: p.x * .6, z: p.z * .6, loeb: 1, hvorfor: 'mulm' };
    if (f) { // slås eller flygt
      let vil = B.mod + (styrke(p) - styrke(f)) * .45 + (hjem && dist(p, hjem) < 14 ? .45 : 0) + (f === ram ? .25 : 0) - (p.gloed > 0 ? .5 : 0) - (hjem ? 0 : .25) + (inde().length <= 3 ? .3 : 0) + (S.sek > K.mulm.til - 60 ? .5 : 0); if (B.plan?.k === 'kamp') vil += .15;
      if (p.hp < 32 && f === ram && antal(p, 'forbinding') && fd > 9) hel(p); if (vil > .55 && (fd < 13 || f === ram || vil > 1 && fd < 26)) return { k: 'kamp', id: f.id }; if (fd < 11 && (f === ram || styrke(f) > styrke(p) * 1.15) && vil < .4) return { k: 'flygt', id: f.id, loeb: 1 };
    }
    const ulv = !vedIld(p) && S.dyr.filter(m => dist(m, p) < (m.maal === p.id || m.vred > 0 ? 12 : 8)).sort((a, b) => dist(a, p) - dist(b, p))[0]; if (ulv && p.hp > 30) return { k: 'kamp', id: ulv.id };
    const angreb = p.alarm && S.sek - p.alarm.t < 9 && hjem ? find(p.alarm.af) : null; if (angreb && !angreb.nede && !angreb.ude && dist(p, hjem) < 70 && p.hp > 35) return { k: 'gaa', x: hjem.x, z: hjem.z, loeb: 1, naer: 5, hvorfor: 'forsvar' };
    if (p.hp < 48) { if (antal(p, 'forbinding') || antal(p, 'baer') || antal(p, 'svamp') || antal(p, 'koed')) hel(p); else if (hjem && !(f && fd < 12)) return { k: 'hvil', x: hjem.x, z: hjem.z, naer: 3 }; } if (B.plan?.k === 'hvil' && p.hp < 85 && hjem && !(f && fd < 14)) return B.plan;
    if (p.gloed > 0 && p.gloedFra !== p.id && hjem) return { k: 'aflever', x: hjem.x, z: hjem.z, naer: 2.6, loeb: 1 };
    const flyt = hjem && hyp(hjem.x, hjem.z) > mulm(S.sek + 40) - 3; // Mulmet når snart bålet
    if (p.gloed > 0 && (!hjem || flyt || p.gloedFra === p.id && p.baal && S.sek > K.mulm.fra)) { const m = mangler(p, BYGPRIS.baal); if (m) { const q = resurse(p, m); return q ? { ...q, loeb: p.gloed < 60 ? 1 : 0 } : { k: 'gaa', x: p.x * .7, z: p.z * .7, loeb: 1 }; } B.sted = B.sted && baalPlads(B.sted.x, B.sted.z) && hyp(B.sted.x, B.sted.z) < mulm(S.sek + 60) ? B.sted : flyt || p.baal ? nytSted(p) : findPlads(p); return { k: 'taend', ...B.sted, naer: 2.6, loeb: 1 }; }
    if (flyt) { const m = mangler(p, BYGPRIS.baal); if (m && hyp(hjem.x, hjem.z) < S.raekke - 10) return hent(p, m); if (!m) return { k: 'hentglod', x: hjem.x, z: hjem.z, naer: 3, loeb: 1 }; }
    if (!hjem) { const o = S.spillere.filter(q => q !== p && !q.ude && lys(q) && q.baal.b > K.tyveri.mindst && maaRoeve(p, q)).sort((a, b) => dist(p, a.baal) + omvej(p, a) - dist(p, b.baal) - omvej(p, b))[0]; if (!raad(p, BYGPRIS.baal)) { const q = resurse(p, mangler(p, BYGPRIS.baal)); if (q && S.sek < K.mulm.til - 60) return q; } if (o && S.sek < K.mulm.til) return { k: 'tyv', id: o.id, x: o.baal.x, z: o.baal.z, naer: 2.5, loeb: 1 }; }
    if (hjem) {
      const lavt = p.baal.b < 38 + (S.nat ? 10 : 0); if (lavt || B.plan?.k === 'braend' && p.baal.b < N(p) - 20 && antal(p, 'trae') > 3) { if (antal(p, 'trae') >= 6 || antal(p, 'trae') && p.baal.b < 14 || B.plan?.k === 'braend' && antal(p, 'trae') > 3) return { k: 'braend', x: hjem.x, z: hjem.z, naer: 3, loeb: p.baal.b < 15 ? 1 : 0 }; return hent(p, 'trae'); }
      if ((S.sek > B.togt * B.hast || !B.liste.length || inde().length <= 3 && S.sek > 360) && p.hp > 70 && styrke(p) > 1.2 && S.sek < K.mulm.til - 40) { let o = B.offer && find(B.offer); if (!o || o.ude || !lys(o) || o.baal.b <= K.tyveri.mindst) { o = S.spillere.filter(q => q !== p && !q.ude && lys(q) && q.baal.b > K.tyveri.mindst && hyp(q.baal.x, q.baal.z) < mulm(S.sek + 45) && maaRoeve(p, q)).sort((a, b) => omvej(p, a) - omvej(p, b) + dist(p, a.baal) + S.bygget.filter(q => q.ejer === a.id).length * 3 - dist(p, b.baal) - S.bygget.filter(q => q.ejer === b.id).length * 3)[0]; B.offer = o?.id; } if (o) return { k: 'tyv', id: o.id, x: o.baal.x, z: o.baal.z, naer: 2.5, loeb: dist(p, o.baal) < 40 ? 1 : 0 }; }
      while (B.liste.length) { const n = B.liste[0]; if (n === 'baenk') { if (minBaenk(p) && dist(minBaenk(p), hjem) < 9) { B.liste.shift(); continue; } const m = mangler(p, BYGPRIS.baenk); return m ? hent(p, m) : { k: 'byg', b: 'baenk', x: hjem.x, z: hjem.z, naer: 3.2 }; }
        if (n === 'byg' || n === 'taarn') { const q = naesteDel(p, n === 'taarn' ? 'taarn' : null); if (!q || n === 'byg' && q.k === 'taarn') { B.liste.shift(); continue; } const m = mangler(p, BYGPRIS[q.k]); return m ? hent(p, m) : { k: 'byg', b: n, x: hjem.x, z: hjem.z, naer: 3.2 }; }
        const o = LAV.find(q => q.id === n); if (o.giv.red && p.red.includes(o.giv.red)) { B.liste.shift(); continue; } const m = mangler(p, o.pris); if (m) return hent(p, m); if (o.sted === 'baenk') { const b = minBaenk(p); if (!b) { B.liste.unshift('baenk'); continue; } return { k: 'lav', id: n, x: b.x, z: b.z, naer: 3 }; } return { k: 'lav', id: n, x: p.x, z: p.z, naer: 9 }; }
    }
    if (S.sek > K.mulm.til - 50) return f ? { k: 'kamp', id: f.id } : { k: 'gaa', x: rnd(-6, 6), z: rnd(-6, 6), naer: 3 }; if (antal(p, 'trae') < 20 && hjem) return hent(p, 'trae'); return { k: 'gaa', x: p.x * .8 + rnd(-14, 14), z: p.z * .8 + rnd(-14, 14), naer: 3 };
  }
  function findPlads(p) { for (let i = 0; i < 40; i++) { const a = i * 2.4, q = 1.5 + i * .35, x = p.x + Math.cos(a) * q, z = p.z + Math.sin(a) * q; if (baalPlads(x, z)) return { x, z }; } return { x: p.x, z: p.z }; }
  // Gå mod et punkt uden at sidde fast: prøv lige ud, og drej lidt efter lidt, til vejen er fri.
  function styr(p, x, z, dt, loeb, tilHegn) {
    const B = p.bot; let mx = x, mz = z; const b = p.baal; // gennem ens egen port
    if (b && S.bygget.some(q => q.k === 'port' && q.ejer === p.id)) { const ind = q => Math.abs(q.x - b.x) < SIDE + .1 && Math.abs(q.z - b.z) < SIDE + .1, a = ind(p), c = ind({ x, z }); if (a !== c) { const pl = plan(p); const [n1, n2] = a ? [pl.ind, pl.ud] : [pl.ud, pl.ind], vedN1 = hyp(p.x - n1.x, p.z - n1.z) < 1.1 || B.port === (a ? 'ud' : 'ind'); if (vedN1) { B.port = a ? 'ud' : 'ind'; mx = n2.x; mz = n2.z; } else { mx = n1.x; mz = n1.z; } } else B.port = null; }
    const a0 = Math.atan2(mx - p.x, mz - p.z), fri = (a, d) => { const u = p.x + Math.sin(a) * d, v = p.z + Math.cos(a) * d; if (spaerret(u, v, .42) || vanddybde(u, v) > 1) return false; const h = hegnVed(u, v, .45); return !h || tilHegn && h.ejer !== p.id; };
    let a = a0; const tet = hyp(mx - p.x, mz - p.z) < 1.4; if (!tet && !(fri(a0, .9) && fri(a0, 1.8))) for (const o of [.45, .9, 1.35, 1.8, 2.3]) { if (fri(a0 + o * B.side, .9) && (o > 1.3 || fri(a0 + o * B.side, 1.8))) { a = a0 + o * B.side; break; } if (fri(a0 - o * B.side, .9) && (o > 1.3 || fri(a0 - o * B.side, 1.8))) { a = a0 - o * B.side; B.side *= -1; break; } }
    if (B.omvej > 0) { B.omvej -= dt; a = B.omA; } B.sx ??= p.x; B.sz ??= p.z; if ((B.stT = (B.stT || 0) + dt) > 1.1) { if (hyp(p.x - B.sx, p.z - B.sz) < .7 && !(B.omvej > 0)) { B.omvej = rnd(.5, 1.1); B.omA = a0 + B.side * rnd(1.2, 2.4); B.side *= -1; B.fast = (B.fast || 0) + 1; } else B.fast = 0; B.stT = 0; B.sx = p.x; B.sz = p.z; }
    bevaeg({ x: Math.sin(a), z: Math.cos(a), loeb: loeb && p.ud > 5, a }, dt, p);
  }
  const staa = (p, a, dt) => bevaeg({ x: 0, z: 0, a }, dt, p);
  function tikBot(p, dt) {
    const B = p.bot; if (p.nede) return; if (p.ude) return tikSkygge(p, dt); if (p.slaa && (p.slaa.t -= dt) <= 0) { const s = p.slaa; p.slaa = null; const f = B.plan?.k === 'kamp' && S.dyr.find(m => m.id === B.plan.id) || find(B.fjende), a = f && dist(f, p) < 5 ? s.a + cl(angd(Math.atan2(f.x - p.x, f.z - p.z), s.a), -.45, .45) : s.a; hug(p, a, s.v); }
    if (B.forskraekket > S.sek) return staa(p, p.a + dt * 5, dt); if ((B.t -= dt) <= 0) { B.t = B.klodset ? rnd(.8, 1.5) : rnd(.3, .5); if (!p.goer || p.ramtAf && S.sek - p.ramtT < 1) { const n = taenk(p); if (!B.plan || n.k !== B.plan.k || n.id !== B.plan.id || n.i !== B.plan.i) B.planT = S.sek; B.plan = n; } if (!p.lys && S.nat && p.lygte > 20 && B.plan?.k !== 'tyv' && B.plan?.k !== 'kamp') p.lys = true; else if (p.lys && (!S.nat || B.plan?.k === 'tyv')) p.lys = false; }
    if (p.goer) return staa(p, p.a, dt); const q = B.plan; if (!q) return staa(p, p.a, dt); if (S.sek - B.planT > 28 && ['saml', 'fael', 'hak', 'kiste'].includes(q.k)) { B.undgaa = { i: q.i, k: q.k, t: S.sek + 40 }; B.plan = null; return; }
    if (q.k === 'kamp') return kaemp(p, find(q.id) || S.dyr.find(m => m.id === q.id), dt); if (q.k === 'flygt') { const f = find(q.id), h = p.baal && p.baal.b > 0 && dist(p, p.baal) > 5 && Math.abs(angd(Math.atan2(p.baal.x - p.x, p.baal.z - p.z), Math.atan2(f.x - p.x, f.z - p.z))) > .9 ? p.baal : null; let x = h ? h.x : p.x * 2 - f.x, z = h ? h.z : p.z * 2 - f.z; if (hyp(x, z) > S.raekke - 6) { x *= .5; z *= .5; } if (dist(p, f) < 3 && R() < dt * 1.2 && p.ud > 25) rul(p, Math.atan2(x - p.x, z - p.z)); return styr(p, x, z, dt, 1); }
    const d = hyp(q.x - p.x, q.z - p.z), a = Math.atan2(q.x - p.x, q.z - p.z);
    if (q.k === 'fael') { if (q.i in S.traeNede) { B.t = 0; return staa(p, a, dt); } if (d > 2) return styr(p, q.x, q.z, dt, q.loeb); staa(p, a, dt); if (p.cd <= 0) { p.vaaben = 'oekse1'; angrib(p, a); } return; }
    if (q.k === 'hak') { if (q.i in S.klippeTom) { B.t = 0; return staa(p, a, dt); } if (d > q.r + K.klippe.naer - .3) return styr(p, q.x, q.z, dt, q.loeb); staa(p, a, dt); if (p.cd <= 0) { p.vaaben = 'hakke1'; angrib(p, a); } return; }
    if (q.k === 'saml' || q.k === 'kiste') { if (d > 1.6) return styr(p, q.x, q.z, dt, q.loeb); staa(p, a, dt); p.a = a; const n = naer(p); if (n && (n.t === 'saml' || n.t === 'kiste') && p.cd <= 0) { brug(p); p.cd = B.klodset ? rnd(1.6, 3) : rnd(.5, .9); B.t = 0; } return; }
    if (d > (q.naer || 1.5)) { const h = q.k === 'tyv' && hegnVed(p.x + Math.sin(a) * 1.1, p.z + Math.cos(a) * 1.1, .7); if (h && h.ejer !== p.id) { staa(p, a, dt); if (p.cd <= 0) { p.vaaben = p.red.includes('oekse1') ? 'oekse1' : p.vaaben; angrib(p, a); } return; } return styr(p, q.x, q.z, dt, q.loeb, q.k === 'tyv'); } staa(p, a, dt); if (p.cd > 0) return;
    if (q.k === 'taend') { if (taend(p, q.x, q.z)) B.plan = null; else { B.sted = null; B.t = 0; } } if (q.k === 'braend') { if (!braend(p)) B.plan = null; p.cd = .4; } if (q.k === 'byg') { if (byg(p, q.b)) B.liste.shift(); else B.liste.push(B.liste.shift()); B.t = 0; p.cd = .5; } if (q.k === 'lav') { if (lavTing(p, q.id)) B.liste.shift(); else B.liste.push(B.liste.shift()); B.t = 0; p.cd = .5; } if (q.k === 'hentglod') tagGloed(p); if (q.k === 'tyv') { p.a = a; const n = naer(p); if (n?.t === 'tyv') brug(p); else B.t = 0; }
  }
  function kaemp(p, f, dt) {
    const B = p.bot; if (!f || f.nede || f.ude) { B.t = 0; return staa(p, p.a, dt); } const d = dist(p, f), a = Math.atan2(f.x - p.x, f.z - p.z), skyd = p.red.includes('armbroest') && antal(p, 'bolte') ? 'armbroest' : p.red.includes('bue') && antal(p, 'pile') ? 'bue' : null, naerV = ['segl', 'spyd', 'oekse1', 'hakke1'].find(k => p.red.includes(k)) || null;
    if (skyd && d > 5 && d < 26 && (d < 20 || !hegnMellem(p, f))) { p.vaaben = skyd; B.vip = (B.vip || 0) - dt; if (B.vip <= 0) { B.vip = rnd(.6, 1.6); B.vipS = R() < .5 ? 1 : -1; } const s = a + PI / 2 * B.vipS; bevaeg({ x: Math.sin(s) * .7, z: Math.cos(s) * .7, a }, dt, p); if (p.cd <= 0 && (B.sigt = (B.sigt || 0) + dt) > .45) { B.sigt = 0; angrib(p, a + rnd(-1, 1) * (mske(f) && !mske(p) ? SV.sigt : 1) * (.05 + (f.fart || 0) * .012 + d * .0022)); } return; }
    p.vaaben = naerV; const r = V(p).r; if (d > r * .82) { const h = hegnVed(p.x + Math.sin(a) * 1.1, p.z + Math.cos(a) * 1.1, .7); if (h && h.ejer !== p.id) { staa(p, a, dt); if (p.red.includes('oekse1')) p.vaaben = 'oekse1'; if (p.cd <= 0) angrib(p, a); return; } return styr(p, f.x, f.z, dt, d > 4 ? 1 : 0, true); }
    if (f.slaa && R() < dt * 5 * B.mod && p.ud > 30) return rul(p, a + PI / 2 * (R() < .5 ? 1 : -1)); staa(p, a, dt); if (p.cd <= 0) { angrib(p, a + (B.klodset ? rnd(-1.1, 1.1) : 0)); if (B.klodset) p.cd += rnd(.2, .7); }
  }
  function tikSkygge(p, dt) { const B = p.bot, l = staar(); if (!l.length) return; B.t -= dt; if (B.t <= 0 || !B.off) { B.t = rnd(12, 25); B.off = pick(l).id; } const q = find(B.off); if (!q || q.nede || q.ude) { B.off = null; return; } const d = dist(p, q), a = Math.atan2(q.x - p.x, q.z - p.z); bevaeg({ x: d > 5 ? Math.sin(a) : 0, z: d > 5 ? Math.cos(a) : 0, a }, dt, p); if (d < 9 && (B.drilT || 0) < S.sek) { B.drilT = S.sek + rnd(14, 26); skygge(p, pick(q.lys ? ['pust', 'hov', 'pust'] : ['hov', 'hov', 'krager'])); } }
  function rul(p, a) { if (S.slut || p.nede || p.ude || p.rul > 0 || p.rulCd > 0 || vanddybde(p.x, p.z) > 1) return false; if (p.ud < RUL.ud) { til(p, 'klik', {}); return false; } p.ud -= RUL.ud; p.rul = RUL.tid; p.rulCd = 0; p.rulA = p.a = isFinite(a) ? a : p.a; p.goer = null; p.slaa = null; sig('rul', { id: p.id, x: p.x, z: p.z }); return true; }

  // ---------- hovedtrin ----------
  function behov(p, dt) {
    for (const k of ['usaar', 'saar', 'fast']) p[k] = Math.max(0, (p[k] || 0) - dt); p.cd -= dt; p.ramt = Math.max(0, p.ramt - dt * 2.5); if (p.nede > 0) { p.nede -= dt; if (p.baal?.b <= 0) return helt(p); if (p.nede <= 0) vaagn(p); return; }
    const h = hjemme(p); if (h && p.saar <= 0) p.hp = Math.min(p.maks, p.hp + (K.baal.hel + p.baal.niveau * .6) * (mske(p) ? SV.hel : 1) * dt); else if (mske(p) && p.saar <= 0) p.hp = Math.min(p.maks, p.hp + SV.hviler * dt); if (p.lys) { p.lygte -= dt * SM.lygteTabPrSek; if (p.lygte <= 0) { p.lygte = 0; p.lys = false; besked(p, 'Your lantern ran dry. It fills at your fire.', 1); } } else if (h) p.lygte = Math.min(100, p.lygte + 9 * dt);
    if (p.gloed > 0) { const g = p.gloed; p.gloed -= dt * (p.gloedFra === p.id && !p.baal ? K.gloed.tab : K.gloed.baaret) * (mske(p) ? SV.gloed : 1); if (g >= 30 && p.gloed < 30) besked(p, 'Your ember is dying', 1); if (p.gloed <= 0) { p.gloed = 0; if (!p.baal) stat.ingenIld++; besked(p, p.baal ? 'The ember died in your hands' : 'Your ember died. Steal one, or live with one life.', 1); } }
    if (p.gloed > 0 && p.gloedFra !== p.id && p.baal && p.baal.b > 0 && dist(p, p.baal) < 3.2) { p.gloed = 0; p.stjaalet++; stat.leveret++; const b = p.baal; b.niveau = Math.min(K.baal.topNiveau, b.niveau + 1); b.b = Math.min(N(p), b.b + K.tyveri.giver); sig('niveau', { x: b.x, z: b.z }); besked(p, 'The stolen ember feeds your fire. It burns stronger.'); }
    if (!p.bot) for (const q of S.spillere) if (q !== p && lys(q) && p.kendt[q.id] !== q.baal.id && dist(p, q.baal) < (S.nat ? K.syn.baalNat : K.syn.baalDag)) { p.kendt[q.id] = q.baal.id; besked(p, 'You found ' + q.navn + '’s fire'); }
    if (hyp(p.x, p.z) > S.raekke) { p.hov = (p.hov || 0) - dt; if (p.hov <= 0) { p.hov = 4; besked(p, 'The Murk is eating you. Run for the middle.', 1); } saar(p, K.mulm.skade * (mske(p) ? SV.mulm : 1) * dt, null, 'mulmet'); if (p.nede || p.ude) return; }
    for (const l of ['nedfald', 'tabt']) for (const n of S[l]) if (dist(n, p) < 1.7) { for (const k in n.s) { const f = faa(p, k, n.s[k]); n.s[k] -= f; if (n.s[k] <= 0) delete n.s[k]; } if (!Object.keys(n.s).length) n.vaek = 1; } if (p.goer) { const g = p.goer, o = find(g.id); if (p.fart > 1 || !o.baal || o.baal.b <= K.tyveri.mindst || dist(p, o.baal) > 3.2) { p.goer = null; return; } g.t += dt; if (g.t >= g.maks) { p.goer = null; o.baal.b = Math.max(0, o.baal.b - K.tyveri.tager); p.gloed = 100; p.gloedFra = o.id; stat.tyverier++; stat.foersteTyveri ??= S.sek; sig('ild', { x: o.baal.x, z: o.baal.z }); besked(p, 'You have ' + o.navn + '’s ember. Get it home!'); besked(o, p.navn + ' stole an ember from your fire', 1); sig('tyveri', { af: p.navn, fra: o.navn, m: p.id, o: o.id }); if (o.baal.b <= 0) slukket(o); } }
  }
  function slukket(p) { if (p.baal.ud) return; p.baal.ud = 1; p.baal.b = 0; sig('ildud', { x: p.baal.x, z: p.baal.z }); besked(p, 'Your fire is out. Your next death is the last.', 1); raab(p.navn + '’s fire went out', 1); }
  function trin(dt, ind) {
    if (S.slut) return; S.sek += dt; const c = S.sek % DT, nat = c >= D.TID.dag; if (nat !== S.nat) { S.nat = nat; if (!nat) S.naetter++; sig(nat ? 'nat' : 'daggry', { sp: 0 }); raab(nat ? ['Night falls. Every fire can be seen from far away.', 'The second night.', 'The last night.'][S.naetter] || 'Night falls.' : 'Dawn.'); } S.tid = nat ? c - D.TID.dag : c;
    const r0 = S.raekke; S.raekke = mulm(); if (r0 === K.kant && S.raekke < K.kant) raab('The Murk is closing in. Fires outside it die.', 1);
    if (ind) bevaeg(ind, dt); for (const p of S.spillere) { if (p.bot) tikBot(p, dt); if (!p.ude) behov(p, dt); if (S.slut) return; }
    for (const q of S.pile ? [...S.pile] : []) if ((q.t -= dt) <= 0) { S.pile.splice(S.pile.indexOf(q), 1); const o = find(q.q) || S.dyr.find(m => m.id === q.q), p = find(q.p); if (o && hyp(o.x - q.x, o.z - q.z) < 1.5) traef(p, o, q.d, q.k); if (S.slut) return; }
    for (const p of S.spillere) { const b = p.baal; if (!b || b.ud || p.ude) continue; const f = b.b; b.b -= dt * (hyp(b.x, b.z) > S.raekke ? K.mulm.slukker : K.baal.brand * (mske(p) ? SV.brand : 1)); if (b.b <= 0) slukket(p); else if (f >= 18 && b.b < 18) besked(p, 'Your fire is about to go out', 1); }
    for (const m of [...S.dyr]) if (S.dyr.includes(m)) tikDyr(m, dt); if ((S.dyrT = (S.dyrT ?? 25) - dt) <= 0) { S.dyrT = rnd(...K.dyr.hver); if (S.dyr.length < K.dyr.maks) { const a = rnd(0, 6.28), q = rnd(20, S.raekke - 12), x = Math.cos(a) * q, z = Math.sin(a) * q; if (q > 0 && !vanddybde(x, z) && !staar().some(p => hyp(p.x - x, p.z - z) < 30) && !S.spillere.some(p => lys(p) && hyp(p.baal.x - x, p.baal.z - z) < 24)) skab(R() < .7 ? 'ulv' : 'vildsvin', x, z); } }
    for (const b of [...S.bygget]) { if (b.k === 'pigge') for (const p of staar()) if (p.id !== b.ejer && dist(p, b) < 1.3) { p.fast = .3; saar(p, PIGGE * dt, b.ejer, 'bygning'); if (S.slut) return; } if (b.k === 'taarn' && lys(ejer(b)) && (b.t = (b.t || 0) - dt) <= 0) { const o = staar().filter(p => p.id !== b.ejer && dist(p, b) < TAARN.r).sort((p, q) => dist(p, b) - dist(q, b))[0]; b.t = o ? TAARN.cd : .4; if (o) { sig('skud', { x: b.x, z: b.z, h: 3.4, tx: o.x, tz: o.z, f: 0xe9dfc8 }); if (R() < (o.fart > 6 ? .55 : .85)) saar(o, TAARN.dmg, b.ejer, 'bygning'); if (S.slut) return; } } }
    for (const l of ['nedfald', 'tabt']) S[l] = S[l].filter(n => !n.vaek); if ((S.voksT = (S.voksT || 0) - dt) <= 0) { S.voksT = 5; for (const k in S.tingTom) if (S.sek - S.tingTom[k] > K.vokserUd) delete S.tingTom[k]; }
    const l = staar(); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const d = dist(l[i], l[j]); if (d < .7 && d > .001) { const q = (.7 - d) / 2 / d, x = (l[i].x - l[j].x) * q, z = (l[i].z - l[j].z) * q; flyt(l[i], x, z); flyt(l[j], -x, -z); } }
  }

  // Hvad er det næste, der giver mening? Vises som en linje på skærmen og en pil på kompasset, så man aldrig står og leder.
  const naermest = (p, f) => { let b = null, bd = 1e9; for (const t of W.ting) if (f(t) && !(t.i in S.tingTom) && hyp(t.x, t.z) < S.raekke - 2) { const d = dist(p, t); if (d < bd) { bd = d; b = t; } } return b; };
  function findTing(p, k) { const o = k === 'trae' && p.red.includes('oekse1') && W.traeer.reduce((b, t) => t.i in S.traeNede ? b : !b || dist(t, p) < dist(b, p) ? t : b, null), q = naermest(p, t => K.ting[t.k][0] === k); if (o && (!q || dist(o, p) < dist(q, p) + 4)) return o; if (k === 'skrot' || k === 'klaede') { const c = W.kister.filter(c => !(c.i in S.kisteTom) && hyp(c.x, c.z) < S.raekke - 2).sort((a, b) => dist(a, p) - dist(b, p))[0]; if (c && (!q || dist(c, p) < dist(q, p) + 12)) return c; } if (k === 'sten' && p.red.includes('hakke1')) { let b = null, bd = q ? dist(q, p) + 6 : 1e9; W.klipper.forEach((o, i) => { const d = dist(o, p); if (!(i in S.klippeTom) && d < bd && hyp(o.x, o.z) < S.raekke - 2) { bd = d; b = o; } }); if (b) return b; } return q; }
  function naesteMaal(p = lokal()) {
    if (p.nede || p.ude || S.slut) return null; const b = p.baal, ild = lys(p) > 0, T = p.taske, skal = (pris, naar, m) => { const k = mangler(p, pris); if (!k) return { m, ...naar }; const q = findTing(p, k), n = k === 'trae' ? (p.red.includes('oekse1') ? 'Chop wood' : 'Pick up sticks') : k === 'sten' ? (p.red.includes('hakke1') ? 'Break boulders for stone' : 'Pick up stones') : 'Find ' + navn(k).toLowerCase(); return { m: `${n} ${antal(p, k)}/${pris[k]}`, k, x: q?.x, z: q?.z }; };
    if (hyp(p.x, p.z) > S.raekke - 3) return { m: 'Run for the middle!', x: 0, z: 0 }; if (p.gloed > 0 && ild && p.gloedFra !== p.id) return { m: 'Carry the ember home', x: b.x, z: b.z };
    if (p.gloed > 0) return skal(BYGPRIS.baal, { knap: 'taend' }, 'Light your fire'); const andres = (f = () => true) => S.spillere.filter(q => q !== p && f(q) && !q.ude && lys(q) && q.baal.b > K.tyveri.mindst).sort((x, y) => dist(p, x.baal) - dist(p, y.baal))[0];
    if (!ild) { const o = andres(); return o ? { m: 'Steal an ember from ' + o.navn, x: o.baal.x, z: o.baal.z } : null; } if (hyp(b.x, b.z) > mulm(S.sek + 75) - 3) { const k = mangler(p, BYGPRIS.baal); return k ? skal(BYGPRIS.baal, {}, '') : { m: 'The Murk is coming. Take your ember and light a new fire near the middle', x: b.x, z: b.z }; }
    if (b.b < N(p) * .3) return antal(p, 'trae') >= 3 ? { m: 'Put wood on your fire', x: b.x, z: b.z } : { ...skal({ trae: 5 }, {}, ''), m: 'Your fire is low. Get wood' }; if (!p.red.includes('oekse1')) return skal(LAV[0].pris, { knap: 'lav' }, 'Tap Make: stone axe'); if (!p.red.includes('hakke1')) return skal(LAV.find(o => o.id === 'hakke1').pris, { knap: 'lav' }, 'Tap Make: pickaxe');
    const bk = minBaenk(p); if (!bk || dist(bk, b) > 9) return skal(BYGPRIS.baenk, { knap: 'lav', x: b.x, z: b.z }, 'Tap Make at your fire: workbench'); if (!['spyd', 'segl', 'bue', 'armbroest'].some(k => p.red.includes(k))) return skal(LAV.find(o => o.id === 'spyd').pris, { knap: 'lav', x: bk.x, z: bk.z }, 'Tap Make at your workbench: spear');
    const nd = naesteDel(p); if (nd && nd.k !== 'taarn') { const n = plan(p).filter(q => q.k === 'mur' || q.k === 'port').length, har = S.bygget.filter(q => q.ejer === p.id && erHegn(q)).length; return skal(BYGPRIS[nd.k], { knap: 'lav', x: b.x, z: b.z }, nd.k === 'pigge' ? 'Tap Make at your fire: stakes' : `Tap Make at your fire: walls ${har}/${n}`); }
    const o = andres(q => p.kendt[q.id] === q.baal.id); if (o) return { m: 'Steal ' + o.navn + '’s ember when you dare', x: o.baal.x, z: o.baal.z }; const u = andres(); return u ? { m: `Go hunting. ${S.nat ? 'Firelight' : 'Smoke'} ${retning(p, u.baal)}` } : null; // man får kun retningen, til man selv har fundet bålet
  }

  // Handlinger. En vens telefon må senere kun kalde disse, og kun for sin egen spiller.
  const G = {
    angrib: (p, a) => angrib(p, a), rul: (p, a) => rul(p, a), brug: p => brug(p), lys(p) { if (p.nede || p.ude) return; if (!p.lys && p.lygte < 3) return besked(p, 'The lantern is empty', 1); p.lys = !p.lys; til(p, 'klik', {}); }, vaaben(p, k) { if (p.red.includes(k)) p.vaaben = k; },
    taend: p => taend(p), tagGloed: p => tagGloed(p), lav: (p, id) => lavTing(p, id), byg: (p, k) => byg(p, k), hel: p => hel(p), skygge: (p, k) => skygge(p, k),
  };
  const gor = Object.fromEntries(Object.entries(G).map(([k, f]) => [k, (...a) => f(lokal(), ...a)]));
  function sigter(a) { const p = lokal(); if (p.nede || p.ude || S.slut) return { t: null }; const v = V(p), f = v.slags === 'fjern', q = ramt(p, v.r, a, f); if (q) return { t: 'fjende', id: q.id }; const h = !f && hegnForan(p, a, 2.6); if (h && h.ejer !== p.id) return { t: 'hegn' }; const m = f ? null : hugMaal(p, a); return m ? m.t ? { t: 'trae', i: m.t.i } : { t: 'klippe', i: m.k.i } : { t: null }; }
  return { S, W, ev, trin, SV, klippeRest, kender: q => !!q.baal && lokal().kendt[q.id] === q.baal.id, naesteMaal: () => naesteMaal(), glimt: () => { const p = lokal(), g = naesteMaal(); if (!g?.k || p.ude) return []; const l = []; for (const t of W.ting) if (K.ting[t.k][0] === g.k && !(t.i in S.tingTom) && Math.abs(t.x - p.x) < 30 && Math.abs(t.z - p.z) < 30) l.push(t); return l.sort((a, b) => dist(a, p) - dist(b, p)).slice(0, 10); }, bevaeg, gor, G, find, get mig() { return mig; }, stat, raekke: () => S.raekke, mulm, sikker: () => lys(lokal()), lys, maks: N, naer: () => naer(), naesteDel: () => naesteDel(lokal()), raad: pris => raad(lokal(), pris), vedBaenk: () => vedBaenk(lokal()), harBaenk: () => { const p = lokal(), b = minBaenk(p); return !!b && !!p.baal && dist(b, p.baal) < 9; }, vedEgetBaal: () => { const p = lokal(); return !!p.baal && dist(p, p.baal) < 4; }, kanBygge: () => { const p = lokal(); return lys(p) > 0 && dist(p, p.baal) < 11; }, baalPlads: () => { const p = lokal(); return baalPlads(p.x + Math.sin(p.a) * 2.9, p.z + Math.cos(p.a) * 2.9); }, portAaben, sigter, inde, staar, ser: q => ser(lokal(), q), navn, fyldt: () => fyldt(lokal()), gitter: HEGN };
}
