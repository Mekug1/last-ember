// Spillets motor: regler og verden uden grafik og uden browser. Alt sker i 2D (x, z) i meter.
import * as D from './data.js';

export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hyp = Math.hypot, R = Math.random, cl = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + R() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(R() * a.length)];
export const dist = (a, b) => hyp(a.x - b.x, a.z - b.z);
const angd = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
// Kan overstyres af SPILLER.bevaeg i design/indhold.js. op og brems er m/s2, drej er blødhed, drejMaks er rad/s.
const BEV = { op: 32, brems: 34, drej: 16, drejMaks: 10, drejLoeb: 8 };
export const DYB = { x: 1000, z: 0, b: 9, l: 95, niche: [16, 32, 48, 64, 80] };

export function land(x, z) {
  const r = hyp(x, z), a = Math.atan2(z, x), w = Math.sin(a * 5) * 8 + Math.sin(a * 11) * 4;
  if (r < 125 + w) return 'skov';
  if (a > -2.45 && a < -.85) return 'frost';
  if (a >= -.85 && a < .7) return 'aske';
  if (a >= .7 && a < 2.4) return 'sump';
  return 'skov';
}
export const VERDEN = { r: 378 }; // så langt når skoven, før jorden rejser sig i en kant
export const BORG = { x: -196, z: 8 };
export const SOEER = [{ x: 38, z: 34, r: 11 }, { x: -58, z: -78, r: 13 }, { x: 40, z: 196, r: 22 }, { x: 118, z: 150, r: 16 }, { x: -2, z: 128, r: 13 }, { x: 30, z: -190, r: 18 }];
export const DYBPORT = [{ x: 112, z: -92 }, { x: -120, z: 128 }];

// Den faste verden bygges af et frø, så et gemt spil kun skal huske ændringerne.
export function bygVerden(seed) {
  const r = rng(seed), W = { seed, traeer: [], klipper: [], kister: [], ting: [], hytter: [], hash: new Map() }, ud = VERDEN.r - 8, tal = ud * ud / 94864; // tal: der er lige så tæt med træer og klipper, uanset hvor stor verden er
  const fri = (x, z, m) => {
    if (hyp(x, z) < 15 + m) return false;
    for (const s of SOEER) if (hyp(x - s.x, z - s.z) < s.r + 1.5 + m) return false;
    for (const s of [...D.VAGTER, ...DYBPORT, ...D.HANDEL.maren.steder, D.ROEVERE.toldsten]) if (hyp(x - s.x, z - s.z) < 8 + m) return false;
    for (const s of W.hytter) if (hyp(x - s.x, z - s.z) < 7 + m) return false;
    return hyp(x - BORG.x, z - BORG.z) > 21 + m;
  };
  const sted = (ind, ud, m = 0) => { for (let i = 0; i < 60; i++) { const a = r() * 6.283, q = Math.sqrt(ind * ind + r() * (ud * ud - ind * ind)), x = Math.cos(a) * q, z = Math.sin(a) * q; if (fri(x, z, m)) return { x, z, r: r() }; } return null; };
  for (let i = 0; i < 26 + (VERDEN.r - 316) / 9.8; i++) { const p = sted(26 + i * 9.5, 52 + i * 9.8, 4); if (p) W.hytter.push({ ...p, a: Math.floor(p.r * 4) * Math.PI / 2 + .3, slags: i % 3 }); }
  const kiste = (x, z, t, laast) => W.kister.push({ i: W.kister.length, x, z, t, laast, a: r() * 6.283 });
  W.hytter.forEach((h, i) => { const t = cl(1 + Math.floor(hyp(h.x, h.z) / 85), 1, 4); kiste(h.x, h.z, t, i % 6 === 5); });
  for (let i = 0; i < 22 * tal; i++) { const p = sted(35, ud - 8, 1); if (p) kiste(p.x, p.z, cl(1 + Math.floor(hyp(p.x, p.z) / 90), 1, 4), i % 7 === 6); }
  for (const [dx, dz] of [[-6, -6], [6, -6], [0, 8]]) kiste(BORG.x + dx, BORG.z + dz, 5, false);
  for (let i = 0; i < 1380 * tal; i++) {
    const p = sted(17, i < 260 ? 90 : ud); if (!p) continue;
    if (W.traeer.some(t => Math.abs(t.x - p.x) < 2.2 && Math.abs(t.z - p.z) < 2.2)) continue;
    const l = land(p.x, p.z), k = l === 'skov' ? (p.r < .62 ? 'fyr' : 'birk') : l === 'frost' ? 'gran' : l === 'aske' ? 'kulsort' : 'pil';
    W.traeer.push({ i: W.traeer.length, x: p.x, z: p.z, k, s: .8 + r() * .55, a: r() * 6.283 });
  }
  for (let i = 0; i < 130 * tal; i++) { const p = sted(20, ud - 2, .5); if (p) W.klipper.push({ x: p.x, z: p.z, s: .6 + r() * 1.7, a: r() * 6.283 }); }
  for (let i = 0; i < 330 * tal; i++) { const p = sted(16, i < 70 ? 72 : ud - 3); if (p) { const n = D.LAND[land(p.x, p.z)].natur; W.ting.push({ i: W.ting.length, x: p.x, z: p.z, k: n[Math.floor(p.r * n.length)] }); } }
  W.hytter.forEach(h => { for (const [dx, dz, k] of [[2.6, 1.8, 'skrot'], [-2.4, 2.2, 'klaede'], [1.6, -2.4, h.slags === 1 ? 'olie' : 'skrot']]) W.ting.push({ i: W.ting.length, x: h.x + dx, z: h.z + dz, k }); });
  for (const [dx, dz] of [[5, 5], [-5, 6]]) W.ting.push({ i: W.ting.length, x: D.VAGTER[0].x + dx, z: D.VAGTER[0].z + dz, k: 'kul' });
  const ind = o => { const k = Math.floor(o.x / 8) + ',' + Math.floor(o.z / 8); (W.hash.get(k) || W.hash.set(k, []).get(k)).push(o); };
  W.traeer.forEach(t => ind({ x: t.x, z: t.z, r: .45, t: t.i })); W.klipper.forEach((k, i) => { if (k.s > .9) ind({ x: k.x, z: k.z, r: k.s * .8, k: i }); });
  // mure, man ikke kan gå igennem. Følger modellerne hytte0-2 og borg i grafik/bygninger.js
  for (const h of W.hytter) { const c = Math.cos(h.a), n = Math.sin(h.a), mur = (x, z, r) => ind({ x: h.x + x * c + z * n, z: h.z - x * n + z * c, r }); if (h.slags === 0) { for (let i = 0; i < 8; i++) mur(-2.6 + i * .74, -2.6, .35); for (let i = 1; i < 6; i++) mur(-2.6, -2.6 + i * .8, .35); } else if (h.slags === 1) for (const x of [-1, 0, 1]) mur(x, -1.6, .7); else mur(0, -2.6, 2.1); }
  for (let i = 0; i < 64; i++) { const w = i / 32 * Math.PI; if (Math.abs(Math.sin(w)) >= .24 || Math.cos(w) < 0) ind({ x: BORG.x + Math.cos(w) * 19, z: BORG.z + Math.sin(w) * 19, r: 1 }); }
  for (const x of [-12, -9.5, -7]) ind({ x: BORG.x + x, z: BORG.z, r: 2.6 });
  D.VAGTER.forEach(v => { for (const s of [-1, 1]) ind({ x: v.x + s * 3.4, z: v.z - 1, r: 1.8 }); ind({ x: v.x, z: v.z - 4, r: 3 }); });
  return W;
}


// Steder til vagternes prøver (samme for alle enheder).
const omkring = (i, n, r, a0, bue = 6.283) => Array.from({ length: n }, (_, j) => { const a = a0 + j / n * bue, q = r[j % r.length]; return { x: D.VAGTER[i].x + Math.cos(a) * q, z: D.VAGTER[i].z + Math.sin(a) * q }; });
export const PROVE = { lyng: omkring(1, 3, [17, 27, 31], .4), klokker: omkring(2, 5, [14, 20, 16, 22, 18], .3, 3.6), sten: [0, 1, 2, 3].map(i => ({ x: D.VAGTER[3].x + Math.cos(i * 1.571 + .785) * 5, z: D.VAGTER[3].z + 9 + Math.sin(i * 1.571 + .785) * 5 })) };
export const vanddybde = (x, z) => { for (const s of SOEER) { const d = hyp(x - s.x, z - s.z); if (d < s.r) return d > s.r - 2.5 ? 1 : 2; } return 0; };

export const klasseNiveau = (meta, k) => { const x = meta.kl?.[k] || 0, q = D.KLASSER[k].krav; return x >= q[1] ? 3 : x >= q[0] ? 2 : 1; };
export function nySpiller(id, navn, klasse, lv = 1, o = {}) {
  const K = D.KLASSER[klasse], hp = D.SPILLER.hp;
  const p = { id, navn, x: 2, z: 5, a: 0, hp, maks: hp, mod: 0, sult: 100, ud: 100, varme: 100, lygte: 100, lys: false, cd: 0, evneCd: 0, lurCd: 0, red: ['oekse1', 'saek1'], vaaben: 'oekse1', taske: {}, gloed: 0, klasse, lv, buff: 0, zone: 'over', ramt: 0, saar: 0, usaar: 0, gift: 0, nede: 0, ude: false, vaek: false, tp: 0, fart: 0, vx: 0, vz: 0, goer: null, morgen: null, ...o };
  for (const k in K.start) p.taske[k] = K.start[k] * lv; for (const k of K.red || []) p.red.push(k); if (p.red.includes('bue')) p.vaaben = 'bue'; for (const k in K.byg || {}) p.taske['byg:' + k] = K.byg[k] * lv;
  return p;
}
export function nytSpil(klasse, meta, seed = Math.floor(R() * 1e9), navn = 'Warden', id = 'v') {
  return {
    v: 3, seed, dag: 0, naetter: 0, tid: 0, nat: false, sek: 0, slut: null, vundet: false, uid: 1, gnister: D.SPILLER.gnister, hold: 1,
    baal: { niveau: 1, b: D.BAAL.start, xp: 0 }, baenk: 1, senge: [], runer: {}, lager: {}, bygget: [], dyr: [], tabt: [], nedfald: [], mad: [],
    traeNede: {}, traeHp: {}, kisteTom: {}, tingTom: {}, vejr: 'klart', haend: null, togt: D.ROEVERE.foersteNat, togtNu: false, told: false, borgRyddet: 0, dybKlar: 0, dyb: null,
    tal: {}, sagn: { har: [], fortalt: [], iNat: false }, hak: 0, offer: null, uro: 0, maren: null, kridt: null, lygter: [], finale: null,
    vagter: D.VAGTER.map(v => ({ x: v.x, z: v.z - 1, st: 0, tillid: 0, job: v.job, ryddet: false, p: {} })), spillere: [nySpiller(id, navn, klasse, klasseNiveau(meta, klasse))],
  };
}
// Alt, der hører til den enkelte persons konto (rav, opgaver, klasse-xp), sendes som hændelser og skrives på personens egen enhed.
export function anvendMeta(meta, e, mig) {
  if (e.t !== 'meta' || e.kun && e.kun !== mig) return []; const ud = [], { f, k, n } = e;
  if (f === 'xp') meta.kl[k] = (meta.kl[k] || 0) + n; if (f === 'rav') meta.rav += n; if (f === 'best') meta.best = Math.max(meta.best || 0, n);
  if (f === 'opg') for (const o of meta.opg?.l || []) if (o.k === k && !o.f) { o.n += n; if (o.n >= o.m) { o.f = true; meta.rav += o.r; ud.push({ t: 'besked', m: 'Daily task done: +' + o.r + ' amber' }, { t: 'fanfare' }); } }
  if (f === 'bed' && D.BEDRIFTER[k] && !meta.bed[k]) { meta.bed[k] = 1; const b = D.BEDRIFTER[k]; meta.rav += b[2]; ud.push({ t: 'besked', m: 'Feat: ' + b[0] + ' (+' + b[2] + ' amber)' }, { t: 'fanfare' }); }
  return ud;
}
const vaegtet = l => { let q = R() * l.reduce((a, b) => a + b[1], 0); for (const [k, v] of l) if ((q -= v) <= 0) return k; return l[0]?.[0]; };

// mig: den lokale spillers id. Inde i motoren er P altid den spiller, reglen gælder for lige nu.
// Byggegitteret i lejren: feltets side, et hegns halve længde og bygningernes halve grundflade (efter modellerne)
const GITTER = 1.75, HEGN = 1.75, FOD = { mur: [1.75, .2], port: [1.75, .2], pigge: [.87, .8], saks: [.55, .5], klokke: [1.5, .2], taarn: [1.15, 1.15], lynstang: [.55, .5], bed: [1, .7], gryde: [.7, .7], savbuk: [1.05, .9], kvaern: [.8, .7], toerre: [1, .45], varde: [.7, .65], lygtepael: [.15, .15], taeppe: [1.35, .7], bord: [1.3, 1.1], krans: [.75, .15] };
export function motor(S, W, mig = S.spillere[0].id) {
  const find = id => S.spillere.find(p => p.id === id), lokal = () => find(mig) || S.spillere[0], T = D.TEKST, SK = D.SKYGGER;
  let P = lokal(); for (const [k, g] of [['p', lokal], ['taske', () => lokal().taske]]) Object.defineProperty(S, k, { get: g, configurable: true, enumerable: false });
  const spor = []; Object.defineProperty(S, 'spor', { value: spor, configurable: true, enumerable: false }); // fodspor regnes ud på hver enhed
  const ev = [], sig = (t, o) => ev.push({ t, ...o }), priv = (t, o) => ev.push({ t, ...o, kun: P.id }), besked = (m, slem) => priv('besked', { m, slem }), raab = (m, slem) => sig('besked', { m, slem });
  const aktive = () => S.spillere.filter(p => !p.vaek && !p.ude), oppe = () => aktive().filter(p => !p.nede), som = (p, f) => { const q = P; P = p; try { return f(); } finally { P = q; } };
  let spawnT = 3, skyT = {}, lynT = 9, tidl = {};
  const kl = k => P.klasse === k ? P.lv : 0, rune = k => S.runer[k] || 0, H = () => D.HOLD[S.hold] || D.HOLD[1], of = () => S.offer ? D.OFRE[S.offer].virk : {};
  const N = () => D.BAAL.niveau[S.baal.niveau], sikker = () => S.baal.b > 0 ? N().sikker : 0, raekke = () => N().raekke, baalKrav = () => N().xp * H().baalXp;
  const iSikker = o => (o.zone || 'over') === 'over' && hyp(o.x, o.z) < sikker(), vakt = i => S.vagter[i].st === 2, iLejr = () => P.zone === 'over' && hyp(P.x, P.z) < Math.max(12, sikker());
  const antal = k => (P.taske[k] || 0) + (iLejr() ? S.lager[k] || 0 : 0), bedst = s => P.red.map(k => ({ k, ...D.REDSKAB[k] })).filter(r => r.slags === s).sort((a, b) => b.trin - a.trin)[0];
  const plads = () => (bedst('saek')?.plads || 30) + S.dyr.filter(m => m.tam && m.ejer === P.id).reduce((a, m) => a + (D.DYR[m.k].ven.plads || 0), 0), fyldt = () => Object.entries(P.taske).reduce((a, [k, n]) => a + (D.TING[k]?.let || k.startsWith('byg:') ? 0 : n), 0);
  const navn = k => k.startsWith('byg:') ? D.BYG[k.slice(4)].n : (D.TING[k] || D.REDSKAB[k] || D.BYG[k] || D.SENGE[k])?.n || k;
  const ven = (r) => S.spillere.some(p => p !== P && !p.vaek && !p.ude && !p.nede && p.zone === P.zone && dist(p, P) < r), tusmoerke = () => S.nat || S.tid > D.TID.dag - 30;
  const bedrift = k => sig('meta', { f: 'bed', k }), rav = (n, alle) => (alle ? sig : priv)('meta', { f: 'rav', n });
  // Alt, der sker, tælles ét sted: kald, dagens opgaver og holdets sagn lytter med.
  function skete(k, n = 1, naaet) {
    if (!naaet) { if (D.KLASSER[P.klasse].taeller === k) priv('meta', { f: 'xp', k: P.klasse, n }); priv('meta', { f: 'opg', k, n }); }
    S.tal[k] = naaet ? Math.max(S.tal[k] || 0, n) : (S.tal[k] || 0) + n;
    for (const s of D.SAGN) if (s.naar[0] === k && !S.sagn.har.includes(s.id) && S.tal[k] >= s.naar[1]) { S.sagn.har.push(s.id); raab('New tale: ' + s.n + '. Tell it by the fire tonight.'); sig('sagn', { id: s.id }); }
  }
  const klarSagn = id => S.sagn.har.includes(id) && !S.sagn.fortalt.includes(id);
  function faa(k, n, stille) {
    if (n <= 0) return 0;
    if (!D.TING[k]?.let && !k.startsWith('byg:')) { const fri = plads() - fyldt(); if (iLejr() && fri < n) { S.lager[k] = (S.lager[k] || 0) + n; if (!stille) priv('faa', { k, n, navn: navn(k) }); return n; } if (fri <= 0) { if ((tidl.saek || 0) < S.sek) { tidl.saek = S.sek + 2; besked(T.fuldSaek, 1); } return 0; } n = Math.min(n, fri); }
    P.taske[k] = (P.taske[k] || 0) + n; if (!stille) priv('faa', { k, n, navn: navn(k) }); return n;
  }
  const iLager = (k, n) => { S.lager[k] = (S.lager[k] || 0) + n; };
  function tag(k, n = 1) { const t = Math.min(n, P.taske[k] || 0); if (t) { P.taske[k] -= t; if (!P.taske[k]) delete P.taske[k]; } n -= t; if (n && S.lager[k]) { S.lager[k] -= n; if (S.lager[k] <= 0) delete S.lager[k]; } }
  const pris = p => { const u = { ...p }; let f = vakt(0) ? .85 : 1; if (kl('smed')) f *= 1 - .15 * trinF(); if (u.skrot) u.skrot = Math.max(1, Math.ceil(u.skrot * f)); return u; };
  const trinF = () => 1 + .2 * (P.lv - 1), raad = p => Object.entries(pris(p)).every(([k, n]) => antal(k) >= n), betal = p => { for (const [k, n] of Object.entries(pris(p))) tag(k, n); }, harAlt = p => Object.entries(p).every(([k, n]) => antal(k) >= n);
  function giv(k, n = 1) {
    if (D.REDSKAB[k]) { if (!P.red.includes(k)) P.red.push(k); const s = D.REDSKAB[k].slags; if (s === 'naer' || s === 'fjern' || s === 'oekse' && D.REDSKAB[P.vaaben].slags === 'oekse') P.vaaben = k; priv('faa', { k, n: 1, navn: navn(k) }); return; }
    if (D.BYG[k]) k = 'byg:' + k; faa(k, n);
  }

  // ---------- bevægelse ----------
  function spaerret(x, z, r) {
    const cx = Math.floor(x / 8), cz = Math.floor(z / 8);
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of W.hash.get((cx + i) + ',' + (cz + j)) || []) if ((o.t === undefined || !(o.t in S.traeNede)) && (x - o.x) ** 2 + (z - o.z) ** 2 < (o.r + r) ** 2) return o;
    
    return hyp(x, z) < 1.5 + r ? { x: 0, z: 0, r: 1.5 } : null;
  }
  function flyt(o, dx, dz, r, fri) {
    let x = o.x + dx, z = o.z + dz;
    if (!fri) { const s = spaerret(x, z, r); if (s) { const R2 = (s.r + r) + .01, d = hyp(x - s.x, z - s.z) || .01; x = s.x + (x - s.x) / d * R2; z = s.z + (z - s.z) / d * R2; } }
    if (!fri && S.haend !== 'rimfrost') for (const s of SOEER) { const m = s.r - (o.id && o.navn && o.taske ? 2.5 : .3), d = hyp(x - s.x, z - s.z); if (d < m && d < hyp(o.x - s.x, o.z - s.z)) { const q = Math.min(m, Math.max(d, hyp(o.x - s.x, o.z - s.z))); x = s.x + (x - s.x) / (d || 1) * q; z = s.z + (z - s.z) / (d || 1) * q; } }
    o.x = x; o.z = z;
  }
  const murAfst = (b, x, z) => { const c = Math.cos(b.a), s = Math.sin(b.a), lx = (x - b.x) * c - (z - b.z) * s, lz = (x - b.x) * s + (z - b.z) * c; return hyp(Math.max(0, Math.abs(lx) - D.BYG.mur.mur), lz); };
  const erHegn = k => k === 'mur' || k === 'port', PORT_R = 2.4, KROP = .35;
  // Porten åbner for spillere, der er tæt på. Hver enhed regner det selv ud, så intet skal sendes. En åben port slipper også fjender ind.
  const portAaben = b => b.k === 'port' && S.spillere.some(p => !p.vaek && !p.nede && !p.ude && p.zone === 'over' && hyp(p.x - b.x, p.z - b.z) < PORT_R);
  const murVed = (x, z) => S.bygget.find(b => erHegn(b.k) && murAfst(b, x, z) < .75 && !portAaben(b));
  // Med en port i lejren holder hegnene også spillerne ude. Uden port kan man gå igennem dem, så ingen bliver lukket ude af en gammel lejr.
  function hegnStop(o, x0, z0) {
    if (!S.bygget.some(b => b.k === 'port')) return;
    for (let i = 0; i < 2; i++) for (const b of S.bygget) if (erHegn(b.k) && Math.abs(b.x - o.x) < 4 && Math.abs(b.z - o.z) < 4) {
      const c = Math.cos(b.a), s = Math.sin(b.a), dx = o.x - b.x, dz = o.z - b.z, lx = dx * c - dz * s, lz = dx * s + dz * c, l0 = (x0 - b.x) * s + (z0 - b.z) * c;
      if (Math.abs(lx) > HEGN || b.k === 'port' && Math.abs(lx) < HEGN - .45) continue; const side = (l0 || lz) < 0 ? -1 : 1; if (lz * side >= KROP || Math.abs(l0) > 3) continue;
      const d = KROP * side - lz; o.x += d * s; o.z += d * c;
    }
  }
  // Lejrens ting er faste for spillerne, så man ikke ser ind i dem i first person: [x, z, vinkel, halv bredde, halv dybde] eller [x, z, radius]. Målene følger modellerne i grafik/bygninger.js.
  // Den, der allerede står inde i en ting (gammelt gemt spil, noget bygget oven i en), kan altid gå ud.
  const FAST = { taarn: 1, lynstang: 1, gryde: 1, savbuk: 1, kvaern: 1, varde: 1, lygtepael: 1, bord: 1 }, BRED = .33;
  function faste() {
    const n = S.baal.niveau, R = 1.05 + n * .07, l = [[0, 0, R + .1], [-4.6, 1.5, Math.atan2(4.6, -1.5), 1.05, .47], [4.4, -2, Math.atan2(-4.4, 2), 1.02, .65]];
    for (let i = 0; i < 4; i++) { const w = i * Math.PI / 2; if (n > 1) l.push([Math.cos(w + .785) * (R + .75), Math.sin(w + .785) * (R + .75), .22]); if (n > 3) l.push([Math.cos(w) * 3.1, Math.sin(w) * 3.1, .32]); }
    for (const s of S.senge) { const a = 3.6 + ((+s.at(-1) || 1) - 1) * .46, x = Math.cos(a) * 8.6, z = Math.sin(a) * 8.6; l.push([x, z, Math.atan2(-x, -z), .7, 1.1]); }
    for (const b of S.bygget) if (FAST[b.k] && Math.abs(b.x - P.x) < 4 && Math.abs(b.z - P.z) < 4) l.push([b.x, b.z, b.a, ...fod(b.k)]);
    return l;
  }
  function tingStop(o, x0, z0) {
    if (hyp(o.x, o.z) > 14 && !S.bygget.length) return; const l = faste();
    const lok = (q, x, z) => { const dx = x - q[0], dz = z - q[1], c = Math.cos(q[2]), s = Math.sin(q[2]); return [dx * c - dz * s, dx * s + dz * c]; };
    const inde = (q, x, z) => { if (q.length === 3) return hyp(x - q[0], z - q[1]) < q[2] + BRED - 1e-6; const [a, b] = lok(q, x, z); return Math.abs(a) < q[3] + BRED - 1e-6 && Math.abs(b) < q[4] + BRED - 1e-6; };
    const nye = l.filter(q => !inde(q, x0, z0)); let ramt = 0;
    for (const q of nye) if (inde(q, o.x, o.z)) { ramt = 1;
      if (q.length === 3) { const d = hyp(o.x - q[0], o.z - q[1]) || .01, m = q[2] + BRED; o.x = q[0] + (o.x - q[0]) / d * m; o.z = q[1] + (o.z - q[1]) / d * m; continue; }
      let [a, b] = lok(q, o.x, o.z); const [a0, b0] = lok(q, x0, z0), A = q[3] + BRED, B = q[4] + BRED, c = Math.cos(q[2]), s = Math.sin(q[2]); if (Math.abs(a0) / A > Math.abs(b0) / B) a = a0 < 0 ? -A : A; else b = b0 < 0 ? -B : B;
      o.x = q[0] + a * c + b * s; o.z = q[1] - a * s + b * c; }
    if (ramt && nye.some(q => inde(q, o.x, o.z))) { o.x = x0; o.z = z0; }
  }
  // ---------- byggegitter ----------
  // Bålet står i et gitterpunkt. Et hegn er to felter langt, så dets ender altid rammer gitterpunkter.
  const KV = Math.PI / 2, fod = k => FOD[k] || [.7, .7], ens = (a, b, d) => Math.abs(Math.sin((a - b) * d / 2)) < .01; // ens: samme vinkel, når der er d ens drejninger på en omgang
  function overlap(a, b) { // to drejede rektangler, a og b = { x, z, a, k }
    const fa = fod(a.k), fb = fod(b.k), dx = b.x - a.x, dz = b.z - a.z;
    for (const v of [a.a, a.a + KV, b.a, b.a + KV]) { const c = Math.cos(v), s = -Math.sin(v), r = (q, f) => f[0] * Math.abs(Math.cos(q.a) * c - Math.sin(q.a) * s) + f[1] * Math.abs(Math.sin(q.a) * c + Math.cos(q.a) * s); if (Math.abs(dx * c + dz * s) >= r(a, fa) + r(b, fb) - .06) return false; }
    return true;
  }
  function stoeder(a, b) {
    if (a.k === 'taeppe' || b.k === 'taeppe') return a.k === b.k && overlap(a, b); // et tæppe må ligge under alt andet
    if (!erHegn(a.k) || !erHegn(b.k)) return overlap(a, b);
    const dx = b.x - a.x, dz = b.z - a.z; if (hyp(dx, dz) < .9) return true; if (Math.abs(Math.sin(a.a - b.a)) > .3) return false; // hjørner og T-led er i orden
    const c = Math.cos(a.a), s = -Math.sin(a.a); return Math.abs(dx * -s + dz * c) < .6 && Math.abs(dx * c + dz * s) < HEGN * 2 - .3;
  }
  const paaGitter = b => ens(b.a, 0, 4) && [b.x, b.z].every(v => Math.abs(v / GITTER - Math.round(v / GITTER)) < .01);
  const bytter = (q, b) => q.k === 'port' && b.k === 'mur' && hyp(q.x - b.x, q.z - b.z) < .05 && ens(q.a, b.a, 2); // en port kan sættes i stedet for et hegn
  function hvorforIkke(q) {
    const d = hyp(q.x, q.z), hegn = erHegn(q.k), c = Math.cos(q.a) * 1.5, s = -Math.sin(q.a) * 1.5;
    if (d < 3 || hegn && [-1, 1].some(i => hyp(q.x + c * i, q.z + s * i) < 2)) return 'Too close to the fire';
    if (q.k !== 'varde' && q.k !== 'lygtepael' && d > 45) return 'Too far from the fire';
    if (vanddybde(q.x, q.z)) return 'You cannot build in water';
    if (hegn ? [-1, 0, 1].some(i => { const o = spaerret(q.x + c * i, q.z + s * i, .2); return o && o.t === undefined; }) : spaerret(q.x, q.z, .3)) return 'Something is in the way'; // et hegn må gå forbi et træ
    if (S.bygget.some(b => stoeder(q, b) && !bytter(q, b))) return 'Something is in the way';
    return '';
  }
  function byggeplads(k, x, z, a) { // samme svar til forhåndsvisning og regler; et svar, der sendes ind igen, giver sig selv
    x = +x || 0; z = +z || 0; a = +a || 0; const ud = (q, grund = hvorforIkke(q)) => ({ x: q.x, z: q.z, a: q.a, ok: !grund, grund, bytter: !grund && S.bygget.some(b => bytter({ ...q, k }, b)) }), trin = erHegn(k) ? KV : KV / 2, g = { k, x: Math.round(x / GITTER) * GITTER, z: Math.round(z / GITTER) * GITTER, a: Math.round(a / trin) * trin };
    // et hegn tæt på sigtet bliver til porten
    const byt = k !== 'port' ? null : S.bygget.filter(b => b.k === 'mur').map(b => ({ b, d: hyp(b.x - x, b.z - z) })).filter(q => q.d < 1.9).sort((p, q) => p.d - q.d).map(({ b }) => ({ k, x: b.x, z: b.z, a: b.a + Math.round((a - b.a) / Math.PI) * Math.PI })).find(q => !hvorforIkke(q));
    if (byt && hyp(byt.x - x, byt.z - z) < .001 && ens(byt.a, a, 2)) return ud(byt);
    if (!erHegn(k) || hyp(g.x - x, g.z - z) < .001 && ens(g.a, a, 4)) return ud(g);
    const kand = []; for (const b of S.bygget) if (erHegn(b.k) && !paaGitter(b) && hyp(b.x - x, b.z - z) < 7) { // gamle hegn uden for gitteret: byg videre fra enden
      const v = b.a + Math.round((a - b.a) / KV) * KV, lige = Math.abs(Math.sin(v - b.a)) < .1; for (const e of [-1, 1]) { const ex = b.x + Math.cos(b.a) * HEGN * e, ez = b.z - Math.sin(b.a) * HEGN * e; for (const i of [-1, 1]) { const q = { k, x: ex + Math.cos(v) * HEGN * i, z: ez - Math.sin(v) * HEGN * i, a: v }; if (lige && hyp(q.x - b.x, q.z - b.z) < 1) continue; q.d = hyp(q.x - x, q.z - z); if (q.d < 1.9) kand.push(q); } } }
    kand.sort((p, q) => p.d - q.d); const n = kand[0]; if (n?.d < .001) return ud(n); if (byt) return ud(byt); if (!n) return ud(g);
    return ud(kand.find(q => !hvorforIkke(q)) || n);
  }
  function skadByg(b, d) { b.hp -= d; sig('hak', { x: b.x, z: b.z }); if (b.hp <= 0) { S.bygget.splice(S.bygget.indexOf(b), 1); sig('braek', { x: b.x, z: b.z }); raab(D.BYG[b.k].n + ' was destroyed', 1); } }

  // ---------- rul ----------
  // P.rul er sekunder tilbage af rullet, P.rulA retningen. Hver enhed ruller sin egen spiller i bevaeg; værten tæller med for gæsterne, så den ved, hvornår de ikke kan rammes.
  const RUL = { tid: .62, laengde: 4.4, fri: [.03, .4], ud: 20, pause: .2, ...D.SPILLER.rul }, VARSEL = D.KAMP?.varsel ?? .4, EFTER = .15;
  const urort = p => { if (!(p.rul > 0)) return false; const t = RUL.tid - p.rul; return t >= (p === lokal() ? RUL.fri[0] : 0) && t <= RUL.fri[1] + (p === lokal() ? 0 : EFTER); }; // en gæsts rul når frem lidt for sent, så vinduet er lidt længere hos værten
  function rulTik(dt) { if (P.rul > 0) { P.rul -= dt; if (P.rul <= 0) { P.rul = 0; P.rulCd = RUL.pause; } } else P.rulCd = Math.max(0, (P.rulCd || 0) - dt); }
  function rul(a) {
    const egen = P === lokal(); if (S.slut || P.nede || P.ude || P.rul > (egen ? 0 : .2) || egen && (P.rulCd > 0 || P.stoed > 0)) return false; if (P.zone === 'over' && S.haend !== 'rimfrost' && vanddybde(P.x, P.z) > 1) return false;
    if (egen) { if (P.ud < RUL.ud) { priv('klik'); return false; } P.ud -= RUL.ud; } P.rul = RUL.tid; P.rulCd = 0; P.rulA = P.a = isFinite(a) && typeof a === 'number' ? a : P.a; P.goer = null; P.laas = 0; sig('rul', { id: P.id, x: P.x, z: P.z }); return true;
  }
  function skad(d, kilde) {
    if (S.slut || P.usaar > 0 || P.nede || P.ude) return; if (urort(P) && kilde !== 'lindorm') { priv('undveg', { kilde }); return true; } d *= 1 - (bedst('brynje')?.vaern || 0); if (P.fast > 0) d *= .5; P.goer = P.goer?.k === 'sagn' ? null : P.goer; P.ramt = 1; P.saar = 5; priv('av', { d, kilde }); tab(d, kilde);
  }
  function tab(d, kilde) { const m = Math.min(P.mod, d); P.mod -= m; P.hp -= d - m; if (P.hp <= 0 && !P.nede) slaaet(kilde); }
  const skadRo = (d, k) => { if (P.usaar > 0 || P.nede || P.ude) return; P.saar = 1; tab(d, k); };
  function slaaet(kilde) {
    P.hp = 0; P.kilde = kilde; P.goer = null;
    if (oppe().length > 1) { P.nede = D.MAKKER.nede; P.gloed = 0; P.lys = false; sig('nede', { id: P.id, navn: P.navn, x: P.x, z: P.z }); raab(P.navn + ' is down. Lift them up!', 1); } else hjem(kilde);
  }
  function hjem(kilde) {
    P.nede = 0;
    if (S.gnister > 0) {
      S.gnister--; const s = {}; for (const k in P.taske) { const n = Math.floor(P.taske[k] / 2); if (n && !k.startsWith('byg:')) { s[k] = n; P.taske[k] -= n; } }
      if (Object.keys(s).length && P.zone === 'over') S.tabt.push({ id: S.uid++, x: P.x, z: P.z, s }); tilLejr(50); skete('gnist'); priv('gnist', { kilde, tekst: T.gnist.replace('{}', S.gnister), tilbage: S.gnister }); S.baal.b = Math.max(S.baal.b, 25); return;
    }
    P.hp = 0; P.ude = true; if (oppe().length) { priv('ude', {}); raab(P.navn + ' is out until dawn', 1); return; }
    const n = S.spillere.find(p => p.nede > 0 && !p.vaek); if (n) for (const p of S.spillere) { p.nede = 0; }
    S.slut = T.doed[kilde] || T.doed.andet; const r = 2 + Math.floor(S.dag / 3); sig('meta', { f: 'best', n: S.dag }); rav(r, true); sig('doed', { kilde: S.slut, rav: r });
  }
  function tilLejr(hp) { P.zone = 'over'; P.tp++; P.x = 2; P.z = 4; P.hp = hp; P.sult = Math.max(P.sult, 35); P.varme = 100; P.gloed = 0; P.gift = 0; P.usaar = 6; if (!S.spillere.some(p => p.zone === 'dyb')) lukDyb(); }

  // ---------- dyr og fjender ----------
  function skab(k, x, z, o = {}) { const d = D.DYR[k], sv = d.skygge ? 1 : (1 + Math.min(1, S.naetter * .012)) * (d.ai === 'roever' ? H().fjendeHp : 1) * (S.vundet ? 1.05 ** Math.min(40, S.naetter - (S.vundetNat || 0)) : 1), m = { id: S.uid++, k, x, z, a: R() * 6, hp: (d.hp || 1) * sv, maks: (d.hp || 1) * sv, cd: 1, t: 0, st: '', sl: 0, gift: 0, brand: 0, fast: 0, ...o }; S.dyr.push(m); return m; }
  function ramDyr(m, d, o = {}) {
    if (D.DYR[m.k].skygge) { sig('ping', { x: m.x, z: m.z }); if (!m.sagt) { m.sagt = 1; besked('The ' + D.DYR[m.k].n + ' cannot be killed. ' + (SK[m.k]?.raad || 'Get out of the way.'), 1); } return; }
    if (m.tam) return; m.hp -= d; m.vred = 14; if (o.gift) m.gift = o.gift; if (o.brand) m.brand = o.brand; if (o.lam) m.fast = Math.max(m.fast, o.lam); sig('ram', { x: m.x, z: m.z, d: Math.round(d), id: m.id }); if (m.hp <= 0) doedDyr(m, o.af);
  }
  function doedDyr(m, af) {
    const i = S.dyr.indexOf(m); if (i < 0) return; S.dyr.splice(i, 1); const d = D.DYR[m.k], r = d.ai === 'roever', by = {}; sig('dyrdoed', { x: m.x, z: m.z, k: m.k });
    for (const k in d.faar) { let n = Array.isArray(d.faar[k]) ? ri(...d.faar[k]) : d.faar[k]; if (k === 'skind' && n) n = n * (of().skind || 1) * (S.haend === 'ulvevinter' && m.k === 'ulv' ? 2 : 1) + (kl('jaeger') && af !== 'andre' ? 1 : 0); if (n) by[k] = n; }
    if (Object.keys(by).length) S.nedfald.push({ id: S.uid++, x: m.x, z: m.z, s: by }); if (m.stjal && D.ROEVERE.taberVedSlag) { S.baal.b = Math.min(D.BAAL.maks(S.baal.niveau), S.baal.b + D.ROEVERE.stjaeler); raab('The embers are back in the fire'); sig('ild'); }
    if (af !== 'andre') skete(r ? 'roever' : 'dyr'); if (m.borg && !S.dyr.some(q => q.borg)) { S.borgRyddet = S.naetter + D.BORG.tilbageEfter; skete('borg'); bedrift('borg'); raab('Raiders\u2019 Hold is cleared. The chests are yours.'); sig('fanfare'); }
  }
  function gaaMod(m, x, z, v, dt) {
    const a = Math.atan2(x - m.x, z - m.z); m.a += cl(angd(a, m.a), -7 * dt, 7 * dt); if (m.fast > 0) return false; if (m.sl > 0) v *= .45; const dx = Math.sin(a) * v * dt, dz = Math.cos(a) * v * dt, d = D.DYR[m.k];
    if (!m.tam && hyp(m.x, m.z) < 60 && !d.skygge) { const w = murVed(m.x + dx * 3, m.z + dz * 3); if (w) { if (m.cd <= 0) { m.cd = 1.2; m.hug = 1; skadByg(w, d.dmg || 5); } return false; } } flyt(m, dx, dz, .5, d.skygge); m.g = 1; return true;
  }
  const vend = (m, dt) => { m.a += cl(angd(Math.atan2(P.x - m.x, P.z - m.z), m.a), -5 * dt, 5 * dt); };
  // Et angreb uden for det, spilleren kan se, varsles længere, og spilleren får retningen at vide. Højst KAMP.samtidig slår på den samme spiller ad gangen.
  const varsel = (m, d) => { const v = d.varsel ?? VARSEL, K = D.KAMP || {}; if (Math.abs(angd(Math.atan2(m.x - P.x, m.z - P.z), P.a)) <= (K.udsyn ?? 9)) return v; const tid = v * (K.bagfra || 1); priv('bagfra', { id: m.id, k: m.k, x: m.x, z: m.z, tid }); return tid; };
  const bid = (m, d) => { if (m.cd <= 0) { if (S.dyr.filter(q => q !== m && !q.tam && q.bider?.p === P.id && S.sek < q.bider.til).length >= (D.KAMP?.samtidig || 99)) return; const t = varsel(m, d); m.cd = d.cd; m.hug = 1; m.slaa = { t, p: P.id }; m.bider = { p: P.id, til: S.sek + t + .5 }; } };
  // Et angreb varsles af dyrets bevægelse og rammer lidt senere (varsel), så man kan nå at rulle. Går man bare væk, følger det med.
  function ramNu(m, d) { const h = m.slaa; m.slaa = null; const p = find(h.p); if (!p || p.vaek || p.nede || p.ude || p.zone !== (m.k === 'gravso' ? 'dyb' : 'over') || !h.pil && (dist(m, p) > 2.9 + (m.k === 'moskus' ? .8 : 0) || iSikker(p) && d.ai !== 'roever')) return; som(p, () => { if (h.pil && R() >= (P.fart > 6 && !(P.rul > 0) ? .4 : .75)) return; if (!skad(d.dmg, d.ai === 'roever' ? 'roever' : m.k) && d.gift && !(P.usaar > 0)) P.gift = d.gift; }); }
  function tikDyr(m, dt) {
    const d = D.DYR[m.k], l = oppe().filter(p => p.zone === (m.k === 'gravso' ? 'dyb' : 'over')); P = (m.tam && find(m.ejer)) || l.find(p => p.fast > 0 && dist(p, m) < 14) || l.reduce((b, p) => !b || dist(p, m) < dist(b, m) ? p : b, null) || oppe()[0] || S.spillere[0];
    const dp = dist(m, P), o = P.zone === 'over'; m.cd -= dt; m.t -= dt; m.g = 0; m.hug = Math.max(0, (m.hug || 0) - dt * 3); m.sl = Math.max(0, m.sl - dt); m.fast = Math.max(0, m.fast - dt); m.vred = Math.max(0, (m.vred || 0) - dt); if (m.slaa && (m.slaa.t -= dt) <= 0) ramNu(m, d);
    if (m.gift > 0 || m.brand > 0) { m.hp -= ((m.gift > 0 ? 5 : 0) + (m.brand > 0 ? 7 : 0)) * dt; m.gift -= dt; m.brand -= dt; if (m.hp <= 0) return doedDyr(m); }
    if (d.skygge) return SKYGGE[m.k](m, dt, dp, d); if (m.tam) return tikTam(m, dt, dp, d); if (d.ai === 'roever') return tikRoever(m, dt, dp, d); if (d.ven && spiser(m, dt, d)) return;
    const s = sikker(), v = d.v * (S.nat ? 1.04 : 1); if (hyp(m.x, m.z) < s + 1) { const a = Math.atan2(m.x, m.z); flyt(m, Math.sin(a) * v * dt, Math.cos(a) * v * dt, .5); m.a = a; m.g = 1; return; }
    const fri = o && !iSikker(P), graa = m.k === 'ulv' && S.dyr.some(q => q.tam && q.k === 'graaben' && dist(q, m) < 25), vk = () => void gaaMod(m, m.x * 2 - P.x, m.z * 2 - P.z, v, dt);
    if (d.flygt && m.hp < m.maks * d.flygt && dp < 40) return vk();
    if (d.ai === 'flugt') { if (o && dp < 9 && !m.rolig || m.vred > 0) return vk(); }
    else if (fri && !graa) {
      if (d.ai === 'jag' && dp < d.syn * (S.nat ? 1.3 : 1) * (m.vred > 0 ? 3 : 1) || d.ai === 'fredelig' && m.vred > 0) { if (dp < 2 + (m.k === 'moskus' ? .8 : 0)) { vend(m, dt); return bid(m, d); } return void gaaMod(m, P.x, P.z, v, dt); }
      if (d.ai === 'snig' && dp < d.syn) { if (dp < 1.9) { vend(m, dt); return bid(m, d); } vend(m, dt); if (Math.abs(angd(Math.atan2(m.x - P.x, m.z - P.z), P.a)) > 1.2 || m.vred > 0) gaaMod(m, P.x, P.z, dp < 7 ? d.v : 3.6, dt); return; }
      if (d.ai === 'vagtsom' && dp < d.syn) { vend(m, dt); m.hvaes = (m.hvaes || 0) + dt; if (m.hvaes < .1) sig('hvaes', { x: m.x, z: m.z }); m.st = 'hvaes'; if (m.hvaes > 2) { if (dp < 2) { bid(m, d); m.hvaes = .5; } else gaaMod(m, P.x, P.z, d.v, dt); } return; } m.hvaes = 0; if (m.st === 'hvaes') m.st = '';
    }
    if (m.t <= 0) { m.t = rnd(2, 6); m.mx = m.x + rnd(-9, 9); m.mz = m.z + rnd(-9, 9); m.ro = R() < .4; } if (!m.ro && hyp(m.mx - m.x, m.mz - m.z) > 1) gaaMod(m, m.mx, m.mz, d.v * .3, dt);
  }
  function spiser(m, dt, d) { // venskab: mad på jorden, og ro omkring den
    if ((m.maet || 0) > S.sek) return false; const f = S.mad.find(f => f.k === d.ven.mad && dist(f, m) < 24); if (!f) { m.rolig = false; return false; } const n = Math.min(...oppe().map(p => p.zone === 'over' ? dist(p, f) : 99)), loeb = oppe().some(p => p.fart > 6 && dist(p, m) < 16);
    if (n < d.ven.ro || loeb) { if (m.aeder) { m.aeder = 0; m.vred = 4; } m.rolig = false; return false; } m.rolig = true; if ((f.alder || 0) < 4) return true;
    if (dist(m, f) > 1) { gaaMod(m, f.x, f.z, d.v * .5, dt); return true; } m.aeder = (m.aeder || 0) + dt; if (m.aeder < 5) return true;
    m.aeder = 0; m.maet = S.sek + 60; m.gang = (m.gang || 0) + 1; S.mad.splice(S.mad.indexOf(f), 1); P = find(f.p) || P; sig('gumle', { x: m.x, z: m.z }); const maal = Math.max(1, d.ven.gange - (kl('dyreven') ? 1 : 0));
    if (m.gang >= maal) { if (S.dyr.filter(q => q.tam && q.ejer === P.id).length >= tamMaks()) { besked('You cannot keep any more animals', 1); return true; } Object.assign(m, { tam: true, ejer: P.id, navn: pick(D.VENNER.navne), ordre: 'foelg', hp: m.maks }); raab(d.n + ' trusts you now. Its name is ' + m.navn + '.'); skete('ven'); bedrift('ven1'); sig('fanfare'); } else besked(d.n + ' ate in peace. ' + (maal - m.gang) + ' more to go.'); return true;
  }
  const tamMaks = () => kl('dyreven') ? D.VENNER.maksDyreven : D.VENNER.maks;
  function tikTam(m, dt, dp, d) {
    if (P.zone !== 'over' || m.ordre === 'sid') return; m.hp = Math.min(m.maks, m.hp + dt); const kaemp = d.ven.kaemp;
    const f = kaemp && m.ordre !== 'ro' ? S.dyr.filter(q => !q.tam && !D.DYR[q.k].skygge && (q.vred > 0 || ['jag', 'roever'].includes(D.DYR[q.k].ai) && dist(q, P) < (m.ordre === 'angrib' ? 20 : 9))).sort((a, b) => dist(a, m) - dist(b, m))[0] : null;
    if (f) { if (dist(f, m) < 2) { if (m.cd <= 0) { m.cd = 1.1; m.hug = 1; ramDyr(f, kaemp, { af: 'andre' }); } } else gaaMod(m, f.x, f.z, d.v, dt); return; }
    if (dp > 45) { m.x = P.x + 3; m.z = P.z + 3; } else if (dp > 4) gaaMod(m, P.x, P.z, dp > 9 ? 8.2 : Math.max(3, d.v * .8), dt);
  }
  function tikRoever(m, dt, dp, d) {
    if (m.stjal) { const a = Math.atan2(m.x, m.z); gaaMod(m, m.x + Math.sin(a) * 9, m.z + Math.cos(a) * 9, d.v * 1.2, dt); if (hyp(m.x, m.z) > 60) S.dyr.splice(S.dyr.indexOf(m), 1); return; }
    if (P.zone === 'over' && (dp < d.syn || m.vred > 0)) {
      if (d.fjern && dp < d.fjern) { vend(m, dt); if (m.cd <= 0) { m.cd = d.cd; m.hug = 1; sig('skud', { x: m.x, z: m.z, tx: P.x, tz: P.z, f: 0xd8c8a0 }); m.slaa = { t: varsel(m, d), p: P.id, pil: 1 }; } return; }
      if (dp < 2.1) { vend(m, dt); return bid(m, d); } return void gaaMod(m, P.x, P.z, d.v, dt);
    }
    if (m.togt) { if (hyp(m.x, m.z) < 2.8) { if (m.cd <= 0) { S.baal.b = Math.max(0, S.baal.b - D.ROEVERE.stjaeler); m.stjal = 1; raab('A raider stole embers. Strike before they get away!', 1); sig('ild'); } } else gaaMod(m, 0, 0, d.v, dt); return; }
    if (m.t <= 0) { m.t = rnd(3, 7); const h = m.hjem || m; m.mx = h.x + rnd(-7, 7); m.mz = h.z + rnd(-7, 7); } if (hyp(m.mx - m.x, m.mz - m.z) > 1) gaaMod(m, m.mx, m.mz, d.v * .35, dt);
  }

  // ---------- skyggerne: hver har én regel, og ingen af dem kan slås ihjel ----------
  const fjern = m => { const i = S.dyr.indexOf(m); if (i >= 0) S.dyr.splice(i, 1); sig('puf', { x: m.x, z: m.z, k: m.k }); }, undslap = m => { raab('The ' + D.DYR[m.k].n + ' is gone. You got away.'); skete('undslap:' + m.k); };
  let sporN = 0; const sporAlder = p => SK.helhest.sporLevetid * (D.VEJR[S.vejr].spor || 1) * (p.klasse === 'spejder' ? .5 : 1) * .75 ** rune('stilhed');
  function laegSpor() { for (const p of S.spillere) { if (p.vaek || p.ude || p.zone !== 'over' || iSikker(p) || p.stoed > 0 || vanddybde(p.x, p.z) && S.haend !== 'rimfrost') continue; const f = p._sp; if (!f || hyp(f.x - p.x, f.z - p.z) >= 1.5) { const q = { n: ++sporN, p: p.id, x: p.x, z: p.z, a: p.a, t: S.sek }; Object.defineProperty(p, '_sp', { value: q, writable: true, configurable: true, enumerable: false }); spor.push(q); } } while (spor.length && S.sek - spor[0].t > 95 || spor.length > 500) spor.shift(); }
  const friskeSpor = id => { const p = find(id); return p ? spor.filter(q => q.p === id && S.sek - q.t < sporAlder(p)) : []; };
  const SKYGGE = {
    helhest(m, dt) {
      if (!S.nat) return fjern(m); const s = SK.helhest, off = find(m.maal), fart = off?.lys && dist(off, m) < s.lygteAfstand ? s.vLygte : D.DYR.helhest.v;
      for (const p of oppe()) if (p.zone === 'over' && dist(p, m) < 2.2 && !iSikker(p) && m.st !== 'spiser' && m.cd <= 0) { m.cd = 1.5; m.hug = 1; som(p, () => skad(D.DYR.helhest.dmg, 'helhest')); }
      if (m.st === 'spiser') { if (m.t <= 0) { m.st = ''; m.sidst = spor.length ? spor[spor.length - 1].n : 0; } return; } const h = S.mad.find(f => f.k === 'havre' && dist(f, m) < 12); if (h && m.st !== 'bort') { if (dist(h, m) < 1) { S.mad.splice(S.mad.indexOf(h), 1); m.st = 'spiser'; m.t = s.havre; P = find(h.p) || P; skete('havre:helhest'); raab('The Hollow Mare is eating the sheaf. Get away while it is busy.'); } else gaaMod(m, h.x, h.z, fart, dt); return; }
      if (m.st === 'bort') { const a = Math.atan2(m.x, m.z); gaaMod(m, m.x + Math.sin(a) * 9, m.z + Math.cos(a) * 9, 5, dt); if (m.t <= 0) fjern(m); return; }
      const l = friskeSpor(m.maal), n = l.find(q => q.n > (m.sidst || 0));
      if (m.st === 'snuser') { const f = l.find(q => q.n > (m.sidst || 0) && dist(q, m) < 6); if (f) m.st = ''; else { m.a += Math.sin(S.sek * 3) * dt; if (m.t <= 0) { m.st = 'bort'; m.t = 6; if ((m.fulgt || 0) >= 8) { P = off || P; undslap(m); } } return; } }
      if (n && (dist(n, m) < 6 || !m.sidst)) { const nk = S.baal.b > 0 && hyp(n.x, n.z) < sikker() + 1; if (!nk) { if (dist(n, m) < .6) m.sidst = n.n; else gaaMod(m, n.x, n.z, fart, dt); m.fulgt = (m.fulgt || 0) + dt; m.kant = 0; return; } }
      if (off && off.zone === 'over' && !n && !iSikker(off) && !vanddybde(off.x, off.z) && dist(off, m) < 3) { gaaMod(m, off.x, off.z, fart, dt); return; } // sporet ender, hvor du står
      if (off && iSikker(off) && hyp(m.x, m.z) < sikker() + 14) { const a = Math.atan2(m.z, m.x) + .15, q = sikker() + 4; gaaMod(m, Math.cos(a) * q, Math.sin(a) * q, 2.4, dt); m.kant = (m.kant || 0) + dt; if (l.length) m.sidst = l[l.length - 1].n; if (m.kant > 40) { m.st = 'bort'; m.t = 6; } return; }
      m.st = 'snuser'; m.t = s.sniffer; sig('snus', { x: m.x, z: m.z });
    },
    natravn(m, dt) {
      const s = SK.natravn; if (!S.nat) return fjern(m); if (m.st === 'bort') { m.h = (m.h || 0) + 5 * dt; m.x += Math.sin(m.a) * 9 * dt; m.z += Math.cos(m.a) * 9 * dt; m.g = 1; if (m.t <= 0) fjern(m); return; }
      const lys = oppe().some(p => p.lys && p.lygte > 0 && dist(p, m) < s.skraem.afstand && Math.abs(angd(Math.atan2(m.x - p.x, m.z - p.z), p.a)) < .5 && (P = p)); m.op = cl((m.op || 0) + (lys ? 100 / s.skraem.lygte : -40) * dt, 0, 100); if (m.op >= 100) return skraem(m);
      let b = S.bygget.find(q => q.id === m.lampe && !q.slukket); if (!b) { b = S.bygget.filter(q => q.k === 'lygtepael' && !q.slukket).sort((a, c) => hyp(c.x, c.z) - hyp(a.x, a.z))[0]; m.lampe = b?.id; m.sl2 = 0; }
      const q = b ? { x: b.x + .1, z: b.z + 1.4 } : { x: 0, z: -6 }, d = dist(q, m); if (d > .5) { m.a = Math.atan2(q.x - m.x, q.z - m.z); const v = Math.min(9 * dt, d); m.x += Math.sin(m.a) * v; m.z += Math.cos(m.a) * v; m.g = 1; m.h = Math.min(3, d * .4); m.st = 'fly'; return; } m.h = 0; m.st = 'sluger'; m.a = Math.atan2((b?.x || 0) - m.x, (b?.z || 0) - m.z);
      if (b) { m.sl2 = (m.sl2 || 0) + dt; if (m.sl2 > s.slugLampe) { b.slukket = true; m.lampe = null; sig('sluk', { x: b.x, z: b.z }); raab('The Gloamwing swallowed a lamp', 1); } } else { S.baal.b = Math.max(0, S.baal.b - s.slugBaalPrSek * dt); m.tid = (m.tid || 0) + dt; if (m.tid > s.bliver) { m.st = 'bort'; m.t = 4; } }
    },
    lindorm(m, dt) { // ringen: op = radius, h = hullets retning, x/z = centrum
      const r = SK.lindorm.ring; m.tid = (m.tid || 0) + dt; m.op = Math.max(r.til, r.fra + (r.til - r.fra) * m.tid / r.tid); m.h += r.drejer * m.dr * dt; m.g = 1; m.st = 'ring'; if (m.tid < r.tid) return; let slap = false;
      for (const p of oppe()) { if (p.zone !== 'over') continue; const d = dist(p, m); if (d < r.til + .8) som(p, () => skad(D.DYR.lindorm.dmg, 'lindorm')); else if (d < 70 && m.inde.includes(p.id)) { P = p; slap = true; } } if (slap) undslap(m); S.uro = 0; S.uroRo = S.sek + 60; fjern(m);
    },
    noekken(m, dt) {
      const s = SK.noekken, p = find(m.maal); m.tid = (m.tid || 0) + dt; m.st = 'spiller'; if (!p || p.vaek || p.nede || p.ude || p.zone !== 'over' || !S.finale && (dist(p, m) > s.r + 14 || iSikker(p))) return fjern(m); P = p; m.a = Math.atan2(p.x - m.x, p.z - m.z); m.op = cl(m.tid / s.stiger, 0, 1) * 100;
      if (vanddybde(p.x, p.z) === 2) skadRo(s.drukner * dt, 'noekken'); if (S.spillere.some(q => q !== p && !q.vaek && !q.nede && !q.ude && dist(q, p) < s.bryd.makker)) return bryd(m, 'Your partner held on to you'); if (m.tid > s.slutter) bryd(m, 'The melody stopped');
    },
    gravso(m, dt, dp) {
      const s = SK.gravso, dy = S.dyb; if (!dy) return fjern(m); const niche = Math.abs(P.x - DYB.x) > DYB.b, d = D.DYR.gravso, v = d.v + s.fartPrRune * dy.laest;
      if (P.zone === 'dyb' && !niche && m.st === 'jag') { if (dp > 14) m.st = ''; else { if (dp < 2.4) { vend(m, dt); return bid(m, d); } m.a = Math.atan2(P.x - m.x, P.z - m.z); m.x += Math.sin(m.a) * 6.9 * dt; m.z += Math.cos(m.a) * 6.9 * dt; m.g = 1; return; } }
      if (m.st === 'snoefter') { vend(m, dt); if (m.t <= 0) m.st = P.zone === 'dyb' && !niche && dp < s.forTaet + 2 ? 'jag' : ''; return; } m.st = ''; if (P.zone === 'dyb' && !niche && dp < s.forTaet) { m.st = 'snoefter'; m.t = s.varsel; sig('snus', { x: m.x, z: m.z }); return; }
      m.r = m.r || 1; if (m.z > DYB.l - 8) m.r = -1; if (m.z < 12) m.r = 1; m.z += m.r * v * dt; m.x += cl(DYB.x - m.x, -1, 1) * dt * 2; m.a += cl(angd(m.r > 0 ? 0 : Math.PI, m.a), -3 * dt, 3 * dt); m.g = 1;
    },
    doed(m, dt) { m.a = m.ret; m.x += Math.sin(m.a) * D.DYR.doed.v * dt; m.z += Math.cos(m.a) * D.DYR.doed.v * dt; m.g = 1; for (const p of oppe()) if (p.zone === 'over' && dist(p, m) < 1.2 && m.cd <= 0 && (p.fart > .3 || p.lys)) { m.cd = 2; som(p, () => skad(D.DYR.doed.dmg, 'andet')); } if (oppe().some(p => dist(p, m) < 25)) S.marchSet = true; if (hyp(m.x, m.z) > 75 && m.cd < -5) { fjern(m); if (!S.dyr.some(q => q.k === 'doed') && S.marchSet) skete('set:march'); } },
  };
  function skraem(m) { m.st = 'bort'; m.t = 4; m.a += Math.PI; m.op = 0; skete('skraemt:natravn'); raab('The Gloamwing takes off and flies away'); sig('ravn', { x: m.x, z: m.z }); }
  function bryd(m, t) { S.noekRo = S.sek + 40; besked(t); undslap(m); fjern(m); }
  const rundt = (r, ud) => { for (let i = 0; i < 30; i++) { const a = R() * 6.283, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; if (hyp(x, z) > sikker() + (ud ?? 6) && hyp(x, z) < 315 && !spaerret(x, z, 1) && !vanddybde(x, z)) return { x, z }; } return null; };
  const naerSoe = p => SOEER.map(s => ({ s, d: hyp(s.x - p.x, s.z - p.z) - s.r })).sort((a, b) => a.d - b.d)[0];
  function kald(k) { // sætter en skygge i verden ved en tilfældig spiller
    P = pick(oppe().filter(p => p.zone === 'over')) || P; let m = null; if (P.zone !== 'over') return null;
    if (k === 'helhest') { const l = friskeSpor(P.id), g = l.find(q => dist(q, P) > 14 && dist(q, P) < 42 && hyp(q.x, q.z) > sikker() + 4), p = g || rundt(38, 8); if (!p) return null; m = skab(k, p.x, p.z, { maal: P.id, sidst: g ? g.n : 0 }); sig('hest', { x: p.x, z: p.z }); }
    if (k === 'natravn') { const a = R() * 6.283; m = skab(k, Math.cos(a) * 55, Math.sin(a) * 55, { h: 5 }); sig('ravn', { x: m.x, z: m.z }); }
    if (k === 'lindorm') { m = skab(k, P.x, P.z, { h: R() * 6.283, dr: R() < .5 ? 1 : -1, op: SK.lindorm.ring.fra, inde: oppe().filter(p => dist(p, P) < SK.lindorm.ring.fra).map(p => p.id) }); sig('hvin', { k, x: P.x, z: P.z }); }
    if (k === 'noekken') { const q = naerSoe(P).s, d = hyp(P.x - q.x, P.z - q.z) || 1, r = Math.max(1, q.r - 5); m = skab(k, q.x + (P.x - q.x) / d * r, q.z + (P.z - q.z) / d * r, { maal: P.id }); sig('violin', { x: m.x, z: m.z }); }
    if (m) { raab(T.skygge[k], 1); for (const h of S.dyr) if (h.tam && D.DYR[h.k].ven.nytte === 'varsel') { raab(h.navn + ' stamps the ground: the ' + D.DYR[k].n + ' is coming', 1); break; } } return m;
  }
  function skygger(dt) {
    if (S.finale) return finale(dt); const optaget = S.dyr.some(m => D.DYR[m.k].skygge && m.k !== 'gravso'), sj = (vakt(3) ? .67 : 1) * (of().skygge || 1), ro = S.haend === 'stille';
    // Lindormens uro
    const iAske = oppe().filter(p => p.zone === 'over' && !iSikker(p) && land(p.x, p.z) === 'aske'), loeb = iAske.filter(p => p.sp && p.fart > 1).length; if (loeb) S.uro += SK.lindorm.uro.loeb * loeb * dt; else if ((S.larm || 0) < S.sek) S.uro = Math.max(0, S.uro - SK.lindorm.falder * dt); if (!iAske.length) S.uro = Math.min(S.uro, 95);
    if (S.uro >= 60 && !S.brum) { S.brum = true; for (const p of iAske) som(p, () => besked(T.skygge.lindorm, 1)); sig('brum', iAske[0] ? { x: iAske[0].x, z: iAske[0].z } : {}); } if (S.uro < 40) S.brum = false; if (S.uro >= 100 && !optaget && iAske.length && (S.uroRo || 0) < S.sek && !ro) { S.uro = 99; S.uroRo = S.sek + 20; kaldVed(pick(iAske), 'lindorm'); }
    if (optaget || ro) return; const prov = (k, kan) => { const s = SK[k]; skyT[k] = (skyT[k] ?? s.hvert) - dt; if (skyT[k] > 0) return false; skyT[k] = s.hvert; return S.dag >= s.fraHak && kan() && R() < s.chance * sj; };
    if (S.nat && !S.hestSet && S.tid > 12 && prov('helhest', () => oppe().some(p => p.zone === 'over')) && kald('helhest')) { S.hestSet = true; return; } if (S.nat && !S.ravnSet && prov('natravn', () => S.tid > 15) && kald('natravn')) { S.ravnSet = true; return; }
    if (S.haend !== 'rimfrost' && (S.noekRo || 0) < S.sek) { const v = oppe().filter(p => p.zone === 'over' && land(p.x, p.z) === 'sump' && naerSoe(p).d < SK.noekken.r && !iSikker(p)); if (v.length && prov('noekken', () => true)) kaldVed(pick(v), 'noekken'); }
  }
  function kaldVed(p, k) { const gem = S.spillere.map(q => q.ude); S.spillere.forEach(q => { if (q !== p) q.ude = true; }); try { return kald(k); } finally { S.spillere.forEach((q, i) => { q.ude = gem[i]; }); } }
  function finale(dt) {
    const f = S.finale, V = D.SOLHVERV; f.t += dt; const holdt = k => V.faser.some(q => q.skygge === k && q.vagt && vakt(D.VAGTER.findIndex(v => v.id === q.vagt)));
    while (f.n < V.faser.length && f.t >= V.faser[f.n].t) { const q = V.faser[f.n++], vi = D.VAGTER.findIndex(v => v.id === q.vagt); if (q.skygge === 'alle') { for (const k of ['helhest', 'natravn', 'noekken', 'lindorm']) if (!holdt(k) && !S.dyr.some(m => m.k === k)) kald(k); } else { for (const m of S.dyr.filter(m => ['helhest', 'natravn', 'noekken', 'lindorm'].includes(m.k))) fjern(m); if (vi >= 0 && vakt(vi)) raab(T.finaleVagt.replace('{}', D.VAGTER[vi].n)); else kald(q.skygge); } if (q.roevere) roevertogt(Math.round(q.roevere * H().fjendeAntal)); }
    if (S.baal.b <= 0) { S.finale = null; S.dag = Math.max(0, S.dag - V.tilbage); raab(V.tab, 1); S.tid = D.TID.nat + 1; f.tabt = true; daggry(true); } else if (f.t >= V.laengde) { S.finale = null; S.vundet = true; S.vundetNat = S.naetter; bedrift('solhverv'); daggry(true); sig('sejr', { tekst: T.sejr }); }
  }
  function roevertogt(n) { const a0 = R() * 6.28; for (let i = 0; i < n; i++) { const a = a0 + i * .16; skab(S.naetter >= D.ROEVERE.hoevdingFraNat && i === 0 && !S.finale ? 'hoevding' : i % D.ROEVERE.skytteHver === 2 ? 'skytte' : 'roever', Math.cos(a) * 42, Math.sin(a) * 42, { togt: 1 }); } sig('benfloejte', { x: Math.cos(a0) * 42, z: Math.sin(a0) * 42 }); }

  function spawn(dt) {
    spawnT -= dt; if (spawnT > 0) return; spawnT = 2.5; P = pick(oppe().filter(p => p.zone === 'over')) || P; if (P.zone !== 'over') return;
    S.dyr = S.dyr.filter(m => m.tam || m.togt || m.borg || D.DYR[m.k].skygge || oppe().some(p => dist(m, p) < 95)); const vilde = S.dyr.filter(m => !m.tam && !m.togt && !m.borg && !D.DYR[m.k].skygge).length;
    if (vilde < (8 + (S.nat ? 3 : 0)) * H().dyrAntal * (of().dyr || 1)) { const p = rundt(rnd(34, 62), 10); if (p) { let k = pick(D.LAND[land(p.x, p.z)].dyr); const r = hyp(p.x, p.z); if (S.haend === 'ulvevinter' && R() < .4) k = 'ulv'; if (r < 58 && !['hare', 'ged', 'krage'].includes(k) && (k !== 'ulv' || !S.nat || S.naetter < 1)) k = 'hare'; if (S.naetter < 4 && k === 'graaben') k = 'ulv'; skab(k, p.x, p.z); } }
    if (dist(BORG, P) < 55 && S.naetter >= S.borgRyddet && !S.dyr.some(m => m.borg)) { S.borgRyddet = 0; let i = 0; for (const k in D.BORG.fjender) for (let n = Math.round(D.BORG.fjender[k] * (k === 'hoevding' ? 1 : H().fjendeAntal)); n-- > 0; i++) skab(k, BORG.x + Math.cos(i * .8) * 9, BORG.z + Math.sin(i * .8) * 9, { borg: 1, hjem: { ...BORG } }); }
  }

  // ---------- dag og nat ----------
  const nytVejr = () => { const l = Object.entries(D.VEJR).map(([k, v]) => [k, v.vaegt * (land(P.x, P.z) === 'frost' && k[0] === 's' ? 3 : 1)]), f = S.vejr; S.vejr = S.naetter < 1 && !S.nat ? 'klart' : vaegtet(l); if (S.vejr !== 'klart' && S.vejr !== f) raab(D.VEJR[S.vejr].n + '. ' + (D.VEJR[S.vejr].d || 'Keep an eye on the fire.')); S.lynN = 0; };
  function haendelse(tvang) {
    const l = Object.entries(D.HAENDELSE).filter(([, h]) => h.naar === (S.nat ? 'nat' : 'dag') && S.naetter >= h.fraNat).map(([k, h]) => [k, h.vaegt]); S.haend = tvang || (l.length && !S.togtNu && !S.finale && R() < D.HAENDELSE_CHANCE ? vaegtet(l) : null); S.lygter = []; if (!S.haend) return; raab(D.HAENDELSE[S.haend].n + '. ' + D.HAENDELSE[S.haend].d); sig('haendelse', { k: S.haend });
    if (S.haend === 'march') { const a = R() * 6.283, sx = Math.sin(a), cx = Math.cos(a); S.marchSet = false; for (let i = 0; i < D.HAENDELSE.march.antal; i++) { const s = (i % 2 ? 1.1 : -1.1) + 3.2, b = 48 + Math.floor(i / 2) * 2.4; skab('doed', -sx * b + cx * s, -cx * b - sx * s, { ret: a, a, cd: 0 }); } }
    if (S.haend === 'lygtemaend') { const e = Math.floor(R() * 3); for (let i = 0; i < 3; i++) { const a = R() * 6.283, r = Math.min(raekke() - 8, rnd(45, 70)), s = SOEER[i % 2]; S.lygter.push({ i, x: Math.cos(a) * 17, z: Math.sin(a) * 17, tx: i === e ? s.x : Math.cos(a) * r, tz: i === e ? s.z : Math.sin(a) * r, god: i !== e, foelg: 0 }); } }
  }
  function nat() {
    S.nat = true; S.tid = 0; S.hestSet = S.ravnSet = S.sagn.iNat = false; S.hak = 0; S.offer = null; S.maren = null; sig('nat'); if (S.dag >= D.MAAL && !S.vundet) { S.finale = { t: D.SOLHVERV.start, n: 0 }; S.haend = null; S.vejr = 'klart'; raab(T.finaleStart, 1); sig('finale'); return; }
    raab('Darkness falls. Stay by the fire.', 1); nytVejr(); if (S.naetter + 1 >= S.togt) { if (S.told) { raab('The raiders take the food from the Toll Stone and pass by tonight.'); naesteTogt(); } else { S.togtNu = true; S.togtT = D.ROEVERE.varsel; raab(T.togt, 1); sig('benfloejte', {}); } } S.told = false; haendelse();
  }
  const naesteTogt = () => { S.togt = S.naetter + 1 + ri(...D.ROEVERE.imellem); };
  function daggry(efterFinale) {
    const hak = efterFinale ? 0 : D.HJUL.prNat + S.hak; S.nat = false; S.tid = 0; S.naetter++; S.dag += hak; S.haend = null; S.lygter = []; S.dyr = S.dyr.filter(m => !m.togt && (!D.DYR[m.k].skygge || m.k === 'gravso')); if (S.togtNu) { S.togtNu = false; naesteTogt(); raab(T.togtSlut); skete('togt'); }
    const res = {}, l = (k, n) => { n = Math.round(n); if (n > 0) { iLager(k, n); res[k] = (res[k] || 0) + n; } };
    S.vagter.forEach((v, i) => { if (v.st !== 2) return; const g = D.JOBGIVER[v.job]; for (const k in g) l(k, g[k] * (1 + .25 * (tillid(v) - 1))); if (i === 1 && S.naetter % 3 === 0) l('salve', 1); if (i === 0) for (const b of S.bygget) b.hp = b.maks; });
    for (const b of S.bygget) { const B = D.BYG[b.k]; for (const k in B.giver) l(k, B.giver[k]); if (b.k === 'saks') b.brugt = 0; if (b.k === 'bed' && b.saaet) b.klar = true; b.slukket = false; if (B.steger) for (let i = 0; i < B.steger; i++) { const r = S.lager.raakoed ? 'raakoed' : S.lager.raafisk ? 'raafisk' : null; if (r) { if (!--S.lager[r]) delete S.lager[r]; l(r.slice(3), 1); } } }
    for (const m of S.dyr) if (m.tam) { const v = D.DYR[m.k].ven; for (const k in v.giver) l(k, v.giver[k]); if (v.nytte === 'finder') { const p = find(m.ejer), q = p && W.kister.filter(q => !(q.i in S.kisteTom) && !q.laast && hyp(q.x, q.z) < raekke()).sort((a, b) => dist(a, p) - dist(b, p))[0]; if (q) { m.fundet = { x: q.x, z: q.z }; som(p, () => besked(m.navn + ' found a chest ' + retning(q))); } } }
    for (const k in S.traeNede) if (S.naetter - S.traeNede[k] >= 4) { delete S.traeNede[k]; sig('trae', { i: +k }); } for (const [t, n] of [[S.kisteTom, 5], [S.tingTom, 2]]) for (const k in t) if (S.naetter - t[k] >= n) delete t[k]; S.mad = [];
    const n = Math.max(1, Math.min(4, S.spillere.filter(p => !p.vaek).length)); if (n > S.hold) S.gnister += (D.MAKKER.gnisterFaelles[n] || 3) - (D.MAKKER.gnisterFaelles[S.hold] || 3); S.hold = n;
    const seng = S.senge[0] && D.SENGE[S.senge[0]].morgen; for (const p of S.spillere) if (!p.vaek) som(p, () => { priv('meta', { f: 'xp', k: P.klasse, n: P.klasse === 'vandrer' ? 1 : 0 }); priv('meta', { f: 'opg', k: 'nat', n: 1 }); P.mod = 0; P.morgen = null; if (P.ude || P.nede) { P.ude = false; P.nede = 0; tilLejr(50); } if (seng && iSikker(P)) { P.morgen = seng; P.hp = Math.min(P.maks, P.hp + seng.hp); } }); P = lokal(); skete('nat', S.naetter, true);
    if (S.kridt && --S.kridt.frist <= 0 && !S.kridt.sent) { S.kridt.sent = true; for (const k in S.kridt.pris) S.kridt.pris[k] = Math.ceil(S.kridt.pris[k] * D.HANDEL.maren.kridt.rente); raab('You still owe Maren. The price has gone up, and she has sent someone.', 1); }
    rav(1, true); nytVejr(); haendelse(); const M = D.HANDEL.maren, st = M.steder.filter(q => hyp(q.x, q.z) < raekke()), mk = S.haend === 'marked'; S.maren = { ...(mk ? { x: 9, z: 8 } : pick(st)), varer: M.v.map((_, i) => i).sort(() => R() - .5).slice(0, mk ? 99 : M.udvalg) };
    sig('daggry', { sp: hak, hak, dag: S.dag, res }); for (const [k, n] of [['hak15', 15], ['hak30', 30]]) if (S.dag >= n) bedrift(k); sig('meta', { f: 'best', n: S.dag }); if (S.dag >= D.MAAL && !S.vundet) raab('The Winter Wheel is full. Tonight is Solstice Night. Get the fire ready!', 1);
  }
  const retning = q => 'to the ' + ['east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'north', 'northeast'][Math.round(Math.atan2(q.z, q.x) / .7854 + 8) % 8], tillid = v => D.TILLID.filter(t => v.tillid >= t).length;
  function faeld(t, stille) { S.traeNede[t.i] = S.naetter; delete S.traeHp[t.i]; sig('fald', { i: t.i, x: t.x, z: t.z }); if (stille) return; faa('trae', 3 + (kl('skovhugger') ? Math.round(trinF()) : 0)); skete('trae'); }
  const larm = k => { if (P.zone === 'over' && land(P.x, P.z) === 'aske' && !iSikker(P) && (S.uroRo || 0) < S.sek) { S.uro += SK.lindorm.uro[k]; S.larm = S.sek + 1; } };

  // ---------- hovedtrin ----------
  // Kører på hver enhed for dens egen spiller, så styringen er hurtig også for en gæst.
  function bevaeg(ind, dt, p = lokal()) { som(p, () => {
    const over = P.zone === 'over'; if (P.nede || P.ude || S.slut) { P.fart = P.vx = P.vz = P.drej = P.rul = 0; return; } rulTik(dt); const sm = { bevaeg: BEV, ...D.SPILLER }, u = P.morgen?.udhold || 1, vand = over && S.haend !== 'rimfrost' ? vanddybde(P.x, P.z) : 0;
    let v = sm.gaa * (1 + .05 * rune('vind')) * (P.sult <= 0 ? .8 : 1) * (vand ? .6 : 1); const vil = hyp(ind.x, ind.z) > .1, sp = ind.loeb && vil && P.ud > 0 && !P.pust; P.sp = !!sp;
    if (sp) { v *= sm.loeb / sm.gaa; P.ud -= sm.udholdTab * dt / u; if (P.ud <= 0) { P.ud = 0; P.pust = true; } } else { P.ud = Math.min(100, P.ud + sm.udholdVind * dt * (vil ? .7 : 1.4) * (ven(D.MAKKER.naer) ? 1 + D.MAKKER.udholdBonus : 1)); if (P.ud > 22) P.pust = false; }
    P.laas = Math.max(0, (P.laas || 0) - dt); if (sn.flyv && p === lokal()) { v = sp ? 48 : 20; P.ud = 100; } if (P.stoed > 0) { P.stoed -= dt; ind = { ...ind, x: Math.sin(P.a), z: Math.cos(P.a) }; v = 19; } const ruller = P.rul > 0; if (ruller) { ind = { x: Math.sin(P.rulA), z: Math.cos(P.rulA) }; v = RUL.laengde / RUL.tid * (.4 + 1.2 * P.rul / RUL.tid) * (vand ? .6 : 1); } const ser = !ruller && ind.se && ind.a !== undefined, maal = !ruller && !ser && ind.maal != null && S.dyr.find(m => m.id === ind.maal && !m.tam && m.hp > 0), k = P.stoed > 0 || ruller || vil, sx = P.x, sz = P.z, a0 = P.a, B = sm.bevaeg;
    // P.fart er reglernes fart og skifter straks. P.vx og P.vz er den virkelige fart, der bygges op og bremses.
    let tx = 0, tz = 0; if (k) { const q = hyp(ind.x, ind.z) || 1, l = Math.min(1, q); tx = ind.x / q * v * l; tz = ind.z / q * v * l; P.fart = v * l; } else P.fart = 0;
    const ex = tx - (P.vx || 0), ez = tz - (P.vz || 0), ed = hyp(ex, ez), acc = (P.stoed > 0 || ruller ? 400 : !k ? B.brems : B.op) * (v > 10 ? 3 : 1) * (vand ? .6 : 1) * dt, f = ed > acc ? acc / ed : 1, vx0 = P.vx || 0, vz0 = P.vz || 0; P.vx = vx0 + ex * f; P.vz = vz0 + ez * f;
    if (P.vx || P.vz) { const mx = (vx0 + P.vx) / 2 * dt, mz = (vz0 + P.vz) / 2 * dt; if (over) { const x0 = P.x, z0 = P.z, fl = sn.flyv && p === lokal(); flyt(P, mx, mz, .4, fl); if (!fl) { tingStop(P, x0, z0); hegnStop(P, x0, z0); } } else gaaDyb(mx, mz); }
    if (ruller) P.a = P.rulA; else if (ser) P.a = Math.atan2(Math.sin(ind.a), Math.cos(ind.a)); /* first person: kroppen vender, hvor man kigger, og benene går til siden */ else if ((k || maal) && !P.laas) { const d = angd(maal ? Math.atan2(maal.x - P.x, maal.z - P.z) : Math.atan2(tx, tz), P.a); P.a += cl(d * (1 - Math.exp(-B.drej * dt)), -(sp ? B.drejLoeb : B.drejMaks) * dt, (sp ? B.drejLoeb : B.drejMaks) * dt); }
    if (over) for (const m of S.dyr) {
      if (m.k === 'noekken' && m.maal === P.id) { const s = naerSoe(m).s, d = hyp(s.x - P.x, s.z - P.z), [a, b] = SK.noekken.traek, t = (a + (b - a) * (m.op || 0) / 100) * dt; if (d > 1) flyt(P, (s.x - P.x) / d * t, (s.z - P.z) / d * t, .4, d < s.r + 1); }
      if (m.k === 'lindorm' && m.op) { const d0 = hyp(sx - m.x, sz - m.z), d = dist(P, m), a = Math.atan2(P.z - m.z, P.x - m.x), inde = d0 < m.op; if (Math.abs(angd(a, m.h)) > SK.lindorm.ring.hul / 2 && Math.abs(d - m.op) < 1) { const q = inde ? Math.max(.1, m.op - 1) : m.op + 1; P.x = m.x + Math.cos(a) * q; P.z = m.z + Math.sin(a) * q; } }
    }
    const r = hyp(P.x, P.z); if (over && r > 318) { P.x *= 318 / r; P.z *= 318 / r; } if (P.lys && !maal && !ser && ind.a !== undefined && P.fart < .1 && !P.laas) P.a += cl(angd(ind.a, P.a) * (1 - Math.exp(-B.drej * dt)), -9 * dt, 9 * dt);
    if (dt > 0) P.drej = (P.drej || 0) + (angd(P.a, a0) / dt - (P.drej || 0)) * (1 - Math.exp(-12 * dt));
  }); }
  function behov(dt) {
    if (P !== lokal()) rulTik(dt);
    for (const k of ['usaar', 'buff', 'saar', 'evneCd', 'lurCd', 'fast', 'faert']) P[k] = Math.max(0, (P[k] || 0) - dt); P.cd -= dt; P.ramt = Math.max(0, P.ramt - dt * 2.5); if (P.nede) { P.nede -= dt; if (P.nede <= 0) hjem(P.kilde); return; }
    const over = P.zone === 'over', s = iSikker(P); P.sult = Math.max(0, P.sult - D.SPILLER.sultPrMin / 60 * dt * (P.sp ? 1.5 : 1) * (kl('vandrer') ? .85 : 1) * (P.morgen?.sult || 1)); if (P.sult <= 0) skadRo(1.4 * dt, 'sult');
    const l = over ? land(P.x, P.z) : 'dyb', varm = S.dyr.some(m => m.tam && D.DYR[m.k].ven.nytte === 'varme' && dist(m, P) < D.DYR[m.k].ven.r), kulde = varm ? 0 : (D.LAND[l]?.kulde || 0) + (over ? D.VEJR[S.vejr].kulde || 0 : 0);
    if (s) P.varme = Math.min(100, P.varme + 22 * dt); else if (kulde) { P.varme = Math.max(0, P.varme - kulde * dt * (bedst('kappe') ? .4 : 1)); if (P.varme <= 0) skadRo(2.2 * dt, 'kulde'); } else P.varme = Math.min(100, P.varme + 4 * dt);
    if (s && P.sult > 5 && P.saar <= 0) P.hp = Math.min(P.maks, P.hp + (vakt(1) ? 5 : 2.8) * dt); if (P.gift > 0) { P.gift -= dt; skadRo(3 * dt, 'andet'); } if (!over) P.lys = false;
    if (P.lys) { P.lygte -= dt * D.SPILLER.lygteTabPrSek; if (P.lygte <= 0) { P.lygte = 0; P.lys = false; besked('Your lantern ran dry. Fill it at the fire.', 1); } } if (s && !P.lys) P.lygte = Math.min(100, P.lygte + 9 * dt);
    if (P.gloed > 0) { P.gloed -= dt * (['regn', 'torden'].includes(S.vejr) ? 1.25 : .9) / (ven(5) ? D.MAKKER.gloedTo : 1); if (P.gloed <= 0) { P.gloed = 0; besked('The ember died. Get a new one from the fire.', 1); } }
    if (over) { const r = hyp(P.x, P.z); if (r > raekke()) { P.hov = (P.hov || 0) - dt; skadRo(7 * dt, 'mulmet'); if (P.hov <= 0) { P.hov = 5; besked(T.mulm, 1); } } if (r > 200 && r > (S.tal.afstand || 0) + 1) skete('afstand', Math.floor(r), true); }
    if (over) for (const l of ['nedfald', 'tabt']) S[l] = S[l].filter(n => { if (dist(n, P) > 1.7) return true; for (const k in n.s) { const f = faa(k, n.s[k]); if (k === 'tordensten' && f) skete('tordensten', f); n.s[k] -= f; if (n.s[k] <= 0) delete n.s[k]; } return Object.keys(n.s).length > 0; });
    if (!over && S.dyb) { const g = S.dyr.find(m => m.k === 'gravso'), lyst = g && dist(g, P) < SK.gravso.lysR || P.z < 7; P.moerke = lyst ? 0 : (P.moerke || 0) + dt; if (P.moerke > SK.gravso.moerkeEfter) skadRo(SK.gravso.moerkeSkade * dt, 'gravso'); }
    if (P.goer) gaaIGang(dt); P.loefter = P.goer?.k === 'loeft' ? P.goer.t / P.goer.maks : 0; P.fortaeller = P.goer?.k === 'sagn' ? { id: P.goer.id, t: P.goer.t } : null; P.uro = over && l === 'aske' ? S.uro : 0;
  }
  function gaaIGang(dt) { // ting, der tager tid: løfte, fortælle, læse
    const g = P.goer; if (P.fart > 1) { P.goer = null; return; }
    if (g.k === 'loeft') { const v = find(g.id); if (!v?.nede || dist(v, P) > 2.6) { P.goer = null; return; } } if (g.k === 'rune') { const s = S.dyr.find(m => m.k === 'gravso'); if (!s || dist(s, P) > SK.gravso.lysR) { if (!g.sagt) { g.sagt = 1; besked('The rune can only be read in the Sow\u2019s glow'); } return; } } if (g.k === 'sagn' && (S.sagn.iNat || !S.nat)) { P.goer = null; return; }
    g.t += dt; if (g.t < g.maks) return; P.goer = null;
    if (g.k === 'loeft') { const v = find(g.id), f = P.taske.forbinding ? 'forbinding' : null; if (f) tag(f); v.nede = 0; v.hp = Math.min(v.maks, (f ? D.MAKKER.forbindingHp : D.MAKKER.loeftHp) * (kl('helbreder') ? 1.3 : 1)); v.usaar = 2.5; skete('medicin'); sig('oppe', { id: v.id, navn: v.navn, x: v.x, z: v.z }); }
    if (g.k === 'sagn') { const s = D.SAGN.find(s => s.id === g.id); if (!s || !klarSagn(g.id)) return; S.sagn.fortalt.push(g.id); S.sagn.iNat = true; S.hak = s.hak + (S.haend === 'stille' ? 1 : 0) + (of().sagn || 0); skete('sagn'); raab(T.sagnFortalt.replace('{}', S.hak)); sig('fortael', { id: g.id, navn: P.navn, tekst: s.t, hak: S.hak }); for (const p of oppe()) if (hyp(p.x, p.z) < 6) p.mod = D.HJUL.lytterMod; if (S.sagn.fortalt.length >= 15) bedrift('sagn15'); }
    if (g.k === 'rune' && S.dyb) { const q = S.dyb.runer.find(q => q.i === g.i && !q.laest); if (!q || S.dyb.laest >= SK.gravso.runerPrTur) return; q.laest = true; S.dyb.laest++; S.runer[q.k] = rune(q.k) + 1; if (q.k === 'liv') for (const p of S.spillere) { p.maks += 15; p.hp += 15; } raab(D.RUNER[q.k].n + ': ' + D.RUNER[q.k].d); skete('rune'); skete('runerPrTur', S.dyb.laest, true); bedrift('dyb'); sig('rune', { k: q.k }); }
  }
  function trin(dt, ind) { // kører kun hos værten. ind er værtens eget input
    if (S.slut) return; if (sn.paa) snydTrin(dt); if (ind) bevaeg(ind, dt); S.sek += dt; if (!sn.flyv) laegSpor(); const nu = S.spillere.filter(p => !p.vaek).length; if (S.naetter === 0 && nu > S.hold) { S.gnister += (D.MAKKER.gnisterFaelles[Math.min(4, nu)] || 3) - (D.MAKKER.gnisterFaelles[S.hold] || 3); S.hold = Math.min(4, nu); }
    for (const p of aktive()) { som(p, () => behov(dt)); if (S.slut) return; } for (const v of D.VAGTER) if (!S.tal['fundet:' + v.id] && oppe().some(p => p.zone === 'over' && dist(p, v) < 12)) skete('fundet:' + v.id); if (!oppe().length) { P = lokal(); return; }
    const f = S.baal.b, br = D.BAAL.brand * H().brand * D.VEJR[S.vejr].brand ** (1 - .12 * (S.baal.niveau - 1)) * (1 - D.BAAL.sejhed * (S.baal.niveau - 1)) * (of().brand || 1) * .92 ** rune('gloed') * (S.finale ? D.SOLHVERV.brand : 1); S.baal.b = Math.max(0, f - br * dt); if (f > 0 && S.baal.b <= 0) { raab(T.baalUd, 1); sig('ildud'); } if (f >= 20 && S.baal.b < 20) raab(T.baalLavt, 1);
    S.tid += dt * sn.tempo; if (!S.nat && S.tid > D.TID.dag) nat(); else if (S.nat && !S.finale && S.tid > D.TID.nat) daggry();
    if (S.togtNu && S.togtT > 0) { S.togtT -= dt; if (of().togtUdskyd) { S.togtNu = false; S.togt = S.naetter + 2; raab('The raiders see the red smoke and turn back.'); } else if (S.togtT <= 0) { roevertogt(Math.max(1, Math.round((D.ROEVERE.antal(S.naetter + 1) + (S.kridt?.sent && !S.kridt.hentet ? D.HANDEL.maren.kridt.roevere : 0)) * H().fjendeAntal))); if (S.kridt) S.kridt.hentet = true; } }
    spawn(dt); skygger(dt); for (const m of [...S.dyr]) if (S.dyr.includes(m)) tikDyr(m, dt); for (const f of S.mad) f.alder = (f.alder || 0) + dt; P = lokal(); if (S.slut) return;
    for (const b of [...S.bygget]) { const B = D.BYG[b.k];
      if (b.k === 'pigge' || b.k === 'saks') for (const m of [...S.dyr]) { if (m.tam || D.DYR[m.k].skygge || dist(m, b) > 1.5) continue; if (b.k === 'saks') { if (!b.brugt) { b.brugt = 1; m.fast = B.fast; ramDyr(m, B.dmg, { af: 'andre' }); sig('klap', { x: b.x, z: b.z }); } } else { m.sl = .4; const d = B.dmg * dt; m.hp -= d; if (m.hp <= 0) doedDyr(m, 'andre'); b.hp -= d * .35; if (b.hp <= 0) { skadByg(b, 1); break; } } }
      if (b.k === 'taarn' && (b.t = (b.t || 0) - dt) <= 0) { b.t = B.cd; const m = maal(b, B.r); if (m) { sig('skud', { x: b.x, z: b.z, h: 3.4, tx: m.x, tz: m.z, f: 0xe9dfc8 }); ramDyr(m, B.dmg, { af: 'andre' }); } }
      if (b.k === 'klokke' && (b.t = (b.t || 0) - dt) <= 0 && maal(b, B.r)) { b.t = 12; raab('The bell line rings ' + retning(b), 1); sig('klokke', { x: b.x, z: b.z }); }
    }
    S.vagter.forEach((g, i) => {
      if (g.st === 1) { const p = find(g.foelger) || P, d = dist(g, p); g.g = 0; if (d > 2.6 && d < 45 && p.zone === 'over') { const a = Math.atan2(p.x - g.x, p.z - g.z), q = d > 7 ? 7.8 : 5; g.a = a; flyt(g, Math.sin(a) * q * dt, Math.cos(a) * q * dt, .35); g.g = 1; } if (hyp(g.x, g.z) < Math.max(9, sikker() - 1)) { g.st = 2; P = p; S.gnister++; raab(D.VAGTER[i].n + ' is home. ' + D.VAGTER[i].gave); sig('fanfare'); skete('vagt:' + D.VAGTER[i].id); bedrift('vagt1'); if (S.vagter.every(q => q.st === 2)) bedrift('vagt4'); } }
      if (g.st === 2) { const a = i * 1.57 + .8, tx = Math.cos(a) * 6.2, tz = Math.sin(a) * 6.2, d = hyp(tx - g.x, tz - g.z); g.g = 0; if (d > .3) { const q = Math.min(d, 3 * dt); g.x += (tx - g.x) / d * q; g.z += (tz - g.z) / d * q; g.a = Math.atan2(tx - g.x, tz - g.z); g.g = 1; } else g.a = Math.atan2(-g.x, -g.z); if ((g.job === 'vagt' || i === 2) && (g.t = (g.t || 0) - dt) <= 0) { g.t = 1.8; const m = maal(g, 20); if (m) { sig('skud', { x: g.x, z: g.z, tx: m.x, tz: m.z, f: 0xffa040 }); ramDyr(m, 10 + 5 * tillid(g), { af: 'andre' }); } } }
      if (g.p.tid > 0 && (g.p.tid -= dt) <= 0 && !g.ryddet) { g.p = {}; raab('The sand ran out. The bells hang there again.', 1); } if (g.p.spil?.length && (g.p.st = (g.p.st || 0) - dt) <= 0) { g.p.st = .7; const t = g.p.spil.shift(), q = PROVE.sten[t]; sig('sten', { n: t, x: q.x, z: q.z }); }
    });
    for (const l of [...S.lygter]) { const d = hyp(l.tx - l.x, l.tz - l.z), p = oppe().find(p => p.zone === 'over' && dist(p, l) < 7); if (p) { l.foelg += dt; l.p = p.id; } if (S.tid < 8) continue; if (d < 1.5) { S.lygter.splice(S.lygter.indexOf(l), 1); if (p && l.foelg > 5) { P = p; if (l.god) S.nedfald.push({ id: S.uid++, x: l.x, z: l.z, s: Object.fromEntries(D.KISTE[2].l.slice().sort(() => R() - .5).slice(0, 3).map(([k, a, b]) => [k, ri(a, b)])) }); else besked('The light went out over the water', 1); skete('fulgt:lygtemaend'); } } else if (p || d > 1.5 && l.foelg < 1) { const v = p ? 4.4 : .6; l.x += (l.tx - l.x) / d * v * dt; l.z += (l.tz - l.z) / d * v * dt; } }
    P = pick(oppe()) || lokal();
    if (S.vejr === 'torden' && P.zone === 'over' && (lynT -= dt) <= 0) { lynT = rnd(9, 18); const st = S.bygget.find(b => b.k === 'lynstang'), a = R() * 6.28, r = rnd(4, 26), p = st && dist(st, P) < 40 ? st : { x: P.x + Math.cos(a) * r, z: P.z + Math.sin(a) * r }; sig('lyn', { x: p.x, z: p.z }); if (p !== st) { for (const q of oppe()) if (dist(p, q) < 3) som(q, () => skad(28, 'andet')); const b = S.bygget.find(b => dist(b, p) < 5); if (b) skadByg(b, 60); } if (S.lynN++ < 2 && !vanddybde(p.x, p.z)) S.nedfald.push({ id: S.uid++, x: p.x + 1.2, z: p.z + 1.2, s: { tordensten: 1 } }); }
    if (S.nedfald.length > 40) S.nedfald.splice(0, 5); P = lokal();
  }
  const maal = (o, r) => S.dyr.filter(m => !m.tam && !D.DYR[m.k].skygge && ['jag', 'roever', 'snig'].includes(D.DYR[m.k].ai) && dist(m, o) < r).sort((a, b) => dist(a, o) - dist(b, o))[0];
  function gaaDyb(dx, dz) { const ok = (x, z) => { const lx = Math.abs(x - DYB.x); if (z < 1 || z > DYB.l) return false; if (lx < DYB.b) return true; return lx < DYB.b + 3.4 && DYB.niche.some(n => Math.abs(z - n) < 2.2); }; if (ok(P.x + dx, P.z)) P.x += dx; if (ok(P.x, P.z + dz)) P.z += dz; }
  function nedIDyb() { P.dybInd = { x: P.x, z: P.z }; P.zone = 'dyb'; P.x = DYB.x; P.z = 3; P.a = 0; P.tp++; P.lys = false; P.moerke = 0; if (!S.dyb) { const l = [...Array(10).keys()].sort(() => R() - .5).slice(0, 4); S.dyb = { laest: 0, runer: l.map(i => ({ i, k: pick(Object.keys(D.RUNER)) })) }; skab('gravso', DYB.x, 20, { a: 0 }); } priv('zone'); besked(T.skygge.gravso + ' ' + SK.gravso.raad, 1); }
  function lukDyb() { if (!S.dyb) return; if (S.dyb.laest) S.dybKlar = S.naetter + D.DYBET.sover; S.dyb = null; S.dyr = S.dyr.filter(m => m.k !== 'gravso'); }
  function opAfDyb() { const d = P.dybInd || { x: 0, z: 5 }; P.zone = 'over'; P.x = d.x; P.z = d.z; P.tp++; priv('zone'); if (!S.spillere.some(p => p.zone === 'dyb' && !p.vaek)) lukDyb(); }
  const nichePos = i => ({ x: DYB.x + (i % 2 ? 1 : -1) * (DYB.b + 2.4), z: DYB.niche[i >> 1] });

  // ---------- det nærmeste, man kan bruge ----------
  // Hvem et slag eller skud i retningen a rammer. Bruges både af angrib og af sigtekornet, så de altid er enige.
  const SI = { naer: .8, fjern: .1, bredde: 1.2, ...D.SPILLER.sigte }, fra = (q, a) => Math.abs(angd(Math.atan2(q.x - P.x, q.z - P.z), a));
  const ramt = (r, a, fjernt) => S.dyr.filter(m => !m.tam && !['noekken', 'lindorm', 'doed'].includes(m.k) && dist(m, P) < r + (m.k === 'moskus' ? 1 : 0)).map(m => ({ m, d: dist(m, P), v: fra(m, a) })).filter(q => q.v < (fjernt ? SI.fjern + SI.bredde / Math.max(1, q.d) : q.d < 1.6 ? SI.naer * 1.5 : SI.naer)).sort((x, y) => fjernt ? x.v * 20 + x.d * .3 - y.v * 20 - y.d * .3 : x.d + x.v * 3 - y.d - y.v * 3)[0]?.m;
  function traeForan(a) { let t = null, bd = 9; if (P.zone === 'over') for (const q of W.traeer) { if (q.i in S.traeNede) continue; const d = dist(q, P); if (d >= 2.7) continue; const v = fra(q, a), w = d + v; if ((v < .9 || d < 1.2) && w < bd) { bd = w; t = q; } } return t; }
  function sigter(a = P.a) { if (P.nede || P.ude || S.slut) return { t: null }; const V = D.REDSKAB[P.vaaben], f = V.slags === 'fjern', m = ramt(V.r || D.SPILLER.armLaengde, a, f); if (m && !(f && dist(m, P) <= 1)) return { t: 'fjende', id: m.id }; const q = traeForan(a); return q ? { t: 'trae', i: q.i } : { t: null }; }
  function naer() { // det nærmeste, man kan bruge. Det, man kigger på, vinder over det, der ligger ved siden af.
    if (P.nede || P.ude || P.goer) return null; for (const p of aktive()) if (p !== P && p.nede && p.zone === P.zone && dist(p, P) < 2.4) return { t: 'hjaelp', id: p.id, m: 'Lift up ' + p.navn, hold: D.MAKKER.loeft / (kl('helbreder') ? 2 : 1) };
    if (P.zone === 'dyb') { if (P.z < 6) return { t: 'ud', m: 'Climb out' }; const q = S.dyb?.runer.find(q => !q.laest && hyp(nichePos(q.i).x - P.x, nichePos(q.i).z - P.z) < 3); return q ? { t: 'rune', i: q.i, m: 'Read the rune' } : null; }
    const c = [], ad = (o, r, x) => { const d = hyp(o.x - P.x, o.z - P.z); if (d < r) c.push({ d: d - (x.pri || 0) + (d > .5 ? .7 * Math.abs(angd(Math.atan2(o.x - P.x, o.z - P.z), P.a)) : 0), ...x }); };
    ad({ x: 0, z: 0 }, 3.6, { t: 'baal', m: 'Fire' }); ad({ x: -4.6, z: 1.5 }, 2.6, { t: 'baenk', m: 'Workbench' }); ad({ x: 4.4, z: -2 }, 2.4, { t: 'lager', m: 'Stores' });
    if (S.maren && !S.nat) ad(S.maren, 3.6, { t: 'handel', k: 'maren', m: 'Maren Chalk' }); if (!S.nat && !S.told) ad(D.ROEVERE.toldsten, 2.6, { t: 'told', m: harAlt(D.ROEVERE.toldsten.pris) ? 'Pay toll: ' + pt(D.ROEVERE.toldsten.pris) : 'Toll Stone: ' + pt(D.ROEVERE.toldsten.pris) });
    for (const q of W.kister) if (!(q.i in S.kisteTom)) ad(q, 2.4, { t: 'kiste', q, m: q.laast ? 'Pick the lock' : 'Open chest', pri: 1 }); for (const q of W.ting) if (!(q.i in S.tingTom)) ad(q, 2.2, { t: 'saml', q, m: 'Take ' + navn(q.k).toLowerCase(), pri: .5 }); DYBPORT.forEach(q => ad(q, 4, { t: 'dyb', m: 'Into the Underbarrow' }));
    S.vagter.forEach((g, i) => { const v = D.VAGTER[i]; if (g.st === 2) ad(g, 2.2, { t: 'vagt', i, m: 'Talk to ' + v.n }); if (g.st) return; if (g.ryddet) return ad(v, 5, { t: 'vaek', i, m: P.gloed > 0 ? 'Wake ' + v.n : 'Needs an ember from the fire' }); const p = v.prove;
      if (p.t === 'bring') ad(v, 5, { t: 'proeve', i, m: 'Put in the forge: ' + Object.entries(p.ting).map(([k, n]) => (g.p[k] || 0) + '/' + n + ' ' + navn(k).toLowerCase()).join(', ') }); else ad(v, 4, { t: 'proeve', i, m: p.t === 'melodi' ? 'Hear the melody' : 'Read the inscription' });
      if (p.t === 'find' && tusmoerke() && !P.lys) PROVE.lyng.forEach((q, j) => { if (!g.p['l' + j]) ad(q, 2.2, { t: 'lyng', i, j, m: 'Pick moonheather', pri: 2 }); }); if (p.t === 'melodi' && g.p.rk) PROVE.sten.forEach((q, j) => ad(q, 2, { t: 'sten', i, j, m: 'Strike the stone', pri: 1 })); });
    for (const b of S.bygget) { if (b.k === 'bed') ad(b, 2, { t: 'bed', b, m: b.klar ? 'Harvest' : b.saaet ? 'Ready tomorrow' : 'Sow seeds' }); if (b.k === 'varde') ad(b, 2.4, { t: 'varde', b, m: 'Travel' }); if (b.k === 'gryde') ad(b, 2, { t: 'gryde', m: 'Cook' }); } for (const m of S.dyr) if (m.tam) ad(m, 2.4, { t: 'kaeledyr', id: m.id, m: m.navn, pri: -1 });
    c.sort((a, b) => a.d - b.d); if (c[0]) return c[0]; if (naerSoe(P).d < 2.2 && bedst('stang')) return { t: 'fisk', m: 'Fish' }; return null;
  }
  const pt = p => Object.entries(p).map(([k, n]) => n + ' ' + navn(k).toLowerCase()).join(' and ');
  function aabn(t, l) { const K = D.KISTE[t]; for (let i = 0; i < K.a; i++) { const [k, a, b] = pick(K.l); faa(k, ri(a, b)); } if (t > 1 && R() < .05 * t) { const v = pick(t > 3 ? ['armbroest', 'brynje2', 'segl'] : ['spyd', 'segl', 'oekse2', 'bue']); if (!P.red.includes(v)) giv(v); } if (R() < .12) { rav(2); besked('You found 2 amber'); } if (R() < .22) priv('brev', { tekst: pick(T.breve) }); skete('kiste'); skete('kiste:' + l); priv('kiste'); larm('kiste'); }

  const G = { // alle handlinger spilleren kan udføre
    rul,
    angrib(ret, id) { // id er et låst mål: skuddet går til det og ikke til den nærmeste
      if (P.cd > 0 || P.rul > 0 || S.slut || P.nede || P.ude) return; P.goer = null; let V = D.REDSKAB[P.vaaben]; const a = ret ?? P.a, mult = P.buff > 0 ? 1.3 : 1, vin = q => Math.abs(angd(Math.atan2(q.x - P.x, q.z - P.z), a));
      const fjernt = V.slags === 'fjern', kan = r => ramt(r, a, fjernt);
      const slaa = m => { P.a = Math.atan2(m.x - P.x, m.z - P.z); P.laas = .3; let d = V.dmg * mult; if (kl('jaeger') && D.DYR[m.k].ai !== 'roever') d *= 1 + .25 * trinF(); ramDyr(m, d, { gift: V.gift, brand: V.brand, lam: V.lam }); };
      if (V.slags === 'fjern') { const g = S.vagter[2], kl0 = !g.st && !g.ryddet && P.zone === 'over' ? PROVE.klokker.map((q, j) => ({ q, j })).filter(({ q, j }) => !g.p['k' + j] && dist(q, P) < V.r && vin(q) < .3).sort((x, y) => vin(x.q) - vin(y.q))[0] : null, laast = id != null, m = laast ? S.dyr.find(m => m.id === id && !m.tam && m.hp > 0 && !['noekken', 'lindorm', 'doed'].includes(m.k) && dist(m, P) < V.r + (m.k === 'moskus' ? 1 : 0)) : kan(V.r);
        if (laast && !m) return; if (kl0 && !laast || m && (laast || dist(m, P) > 1)) { if (!P.taske[V.am]) { if (S.lager[V.am] && iLejr()) { const n = Math.min(20, S.lager[V.am]); S.lager[V.am] -= n; if (!S.lager[V.am]) delete S.lager[V.am]; P.taske[V.am] = n; } else { besked('You need ' + navn(V.am).toLowerCase(), 1); P.cd = .5; V = null; } } if (V) { if (!--P.taske[V.am]) delete P.taske[V.am]; P.cd = V.cd; const t = m && (laast || dist(m, P) > 1) ? m : kl0.q; sig('skud', { x: P.x, z: P.z, tx: t.x, tz: t.z, f: V.gift ? 0x9fd84a : 0xe9dfc8, af: P.id }); if (t === m) return slaa(m); P.a = Math.atan2(t.x - P.x, t.z - P.z); g.p['k' + kl0.j] = 1; if (!g.p.tid) g.p.tid = D.VAGTER[2].prove.tid; sig('klokke', { x: t.x, z: t.z }); if (PROVE.klokker.every((_, j) => g.p['k' + j])) klaret(2); return; } } }
      else { const m = kan(V.r || D.SPILLER.armLaengde); if (m) { P.cd = V.cd; sig('sving', { id: P.id }); larm('slag'); return slaa(m); } }
      const O = bedst('oekse'); let t = traeForan(a);
      if (fjernt && V && !t && P.taske[V.am] && !S.dyr.some(m => m.k === 'noekken' && m.maal === P.id)) { if (!--P.taske[V.am]) delete P.taske[V.am]; P.cd = V.cd; sig('skud', { x: P.x, z: P.z, tx: P.x + Math.sin(a) * 26, tz: P.z + Math.cos(a) * 26, f: V.gift ? 0x9fd84a : 0xe9dfc8, af: P.id, forbi: 1 }); return; }
      P.cd = O.cd; P.laas = .25; sig('sving', { id: P.id, oekse: O.k }); const n = S.dyr.find(m => m.k === 'noekken' && m.maal === P.id); if (n) { P.slag = (P.slag || []).filter(q => S.sek - q < 3).concat(S.sek); sig('hak', { x: P.x, z: P.z }); if (P.slag.length >= SK.noekken.bryd.slag) { P.slag = []; bryd(n, 'The melody snapped like ice'); } return; }
      if (!t) { if (ret !== undefined) P.a = a; return; } P.a = Math.atan2(t.x - P.x, t.z - P.z); larm('hug'); if (P.rodhug) { P.rodhug = false; for (const q of W.traeer) if (!(q.i in S.traeNede) && dist(q, P) < 4) faeld(q); return; } const hp = (S.traeHp[t.i] ?? 40) - O.hug; sig('hug', { i: t.i, x: t.x, z: t.z }); if (hp <= 0) faeld(t); else S.traeHp[t.i] = hp;
    },
    lys() { if (P.zone === 'dyb') return besked('The lantern does not work down here', 1); if (!P.lys && P.lygte < 3) return besked('The lantern is empty', 1); P.lys = !P.lys; priv('klik'); }, vaaben(k) { if (P.red.includes(k)) P.vaaben = k; },
    loeft(paa) { if (paa) { if (P.goer?.k !== 'loeft' && naer()?.t === 'hjaelp') G.brug(); } else if (P.goer?.k === 'loeft') P.goer = null; },
    lur() { const l = bedst('lur'); if (!l || P.lurCd > 0) return; P.lurCd = l.cd; sig('lur', { x: P.x, z: P.z, id: P.id }); for (const m of [...S.dyr]) { if (m.k === 'noekken') bryd(m, 'The Bronze Horn drowns out the fiddle'); if (m.k === 'natravn' && dist(m, P) < 20 && m.st !== 'bort') skraem(m); if (m.tam && m.ejer === P.id) { m.ordre = 'foelg'; if (dist(m, P) > 12) { m.x = P.x - 3; m.z = P.z; } } } },
    evne() {
      const e = D.KLASSER[P.klasse].evne, f = trinF(); if (!e || P.evneCd > 0 || P.nede) return; P.evneCd = e.cd; sig('evne', { id: P.id, k: P.klasse, x: P.x, z: P.z });
      ({ vandrer() { P.ud = 100; P.pust = false; }, skovhugger() { P.rodhug = true; }, smed() { for (const b of S.bygget) if (dist(b, P) < e.r) b.hp = b.maks; }, vogter() { P.fast = e.tid * f; }, helbreder() { for (const p of oppe()) if (dist(p, P) < e.r) p.hp = Math.min(p.maks, p.hp + e.hp * f); }, jaeger() { P.faert = e.tid * f; }, kok() { P.gaest = true; }, dyreven() { for (const m of S.dyr) if (m.tam && m.ejer === P.id) { m.x = P.x + 2; m.z = P.z + 1; m.ordre = 'angrib'; } }, spejder() { P.stoed = .32; } })[P.klasse]?.();
    },
    brug() {
      const n = naer(); if (!n) return null; const i = n.i, g = S.vagter[i];
      if (n.t === 'hjaelp') P.goer = { k: 'loeft', id: n.id, t: 0, maks: D.MAKKER.loeft / (kl('helbreder') ? 2 : 1), m: 'Lifting' }; if (n.t === 'rune') { if (S.dyb.laest >= SK.gravso.runerPrTur) besked('The other runes stay silent'); else P.goer = { k: 'rune', i, t: 0, maks: SK.gravso.laes, m: 'Reading the rune' }; }
      if (n.t === 'saml') { const q = n.q, m = { skrot: ri(2, 4), baer: 3, kul: 3, olie: 1, havre: 1 }[q.k] || 2; if (faa(q.k, m)) S.tingTom[q.i] = S.naetter; } if (n.t === 'ud') opAfDyb();
      if (n.t === 'kiste') { if (n.q.t === 5 && S.dyr.some(m => m.borg)) { besked('Clear the hold first', 1); return null; } if (n.q.laast) { if (!antal('dirk')) { besked('You need a lockpick', 1); return null; } tag('dirk'); } S.kisteTom[n.q.i] = S.naetter; aabn(cl(n.q.t + (n.q.laast ? 1 : 0), 1, 5), land(n.q.x, n.q.z)); }
      if (n.t === 'dyb') { if (S.baal.niveau < D.DYBET.baalNiveau) besked('The fire must be level ' + D.DYBET.baalNiveau + ' before the Underbarrow opens', 1); else if (S.naetter < S.dybKlar) besked('The Underbarrow sleeps. Nights until it wakes: ' + (S.dybKlar - S.naetter), 1); else { nedIDyb(); } }
      if (n.t === 'told') { const p = D.ROEVERE.toldsten.pris; if (!harAlt(p)) besked(D.ROEVERE.toldsten.d); else { for (const k in p) tag(k, p[k]); S.told = true; skete('told'); besked('The toll is paid. If they come for the embers tonight, they will pass by.'); } }
      if (n.t === 'vaek') { if (P.gloed <= 0) besked('Take an ember from the fire and carry it here before it dies', 1); else { P.gloed = 0; g.st = 1; g.foelger = P.id; const v = D.VAGTER[i]; raab(v.n + ' wakes: "' + T.vagter[v.id][0] + '" Walk home to the fire together.'); sig('fanfare'); } }
      if (n.t === 'proeve') { const p = D.VAGTER[i].prove; if (p.t === 'bring') { let lagt = 0; for (const k in p.ting) { const m = Math.min(p.ting[k] - (g.p[k] || 0), P.taske[k] || 0); if (m > 0) { tag(k, m); g.p[k] = (g.p[k] || 0) + m; lagt += m; } } if (Object.entries(p.ting).every(([k, n]) => (g.p[k] || 0) >= n)) klaret(i); else besked(lagt ? 'The forge glows faintly. It wants more.' : p.m + '. It needs ' + pt(p.ting) + '.'); } else if (p.t === 'melodi') { if (!g.p.rk) { g.p.runde = g.p.runde || 0; g.p.rk = Array.from({ length: p.laengde[g.p.runde] }, () => ri(0, 3)); } g.p.naaet = 0; g.p.spil = [...g.p.rk]; g.p.st = .3; besked('Listen, then strike the stones in the same order'); } else besked(p.m); }
      if (n.t === 'lyng') { g.p['l' + n.j] = 1; const c = PROVE.lyng.filter((_, j) => g.p['l' + j]).length; besked('Moonheather ' + c + ' of 3'); priv('kiste'); if (c === 3) klaret(i); }
      if (n.t === 'sten') { sig('sten', { n: n.j, x: PROVE.sten[n.j].x, z: PROVE.sten[n.j].z }); g.p.spil = []; const l = D.VAGTER[i].prove.laengde; if (g.p.rk[g.p.naaet] === n.j) { if (++g.p.naaet >= g.p.rk.length) { g.p.runde++; g.p.rk = null; if (g.p.runde >= l.length) klaret(i); else besked('Right! Hear the next verse at the barrow.'); } } else { g.p.naaet = 0; besked('Wrong. Hear the verse again at the barrow.', 1); } }
      if (n.t === 'bed') { const b = n.b; if (b.klar) { const f = D.AFGROEDE[b.saaet]; faa(b.saaet, f.giver); faa(f.froe, 1); b.saaet = null; b.klar = false; skete('hoest'); } else if (!b.saaet) { const f = Object.keys(D.AFGROEDE).reverse().find(k => antal(D.AFGROEDE[k].froe)); if (!f) besked('You need seeds', 1); else { tag(D.AFGROEDE[f].froe); b.saaet = f; } } }
      return PANEL.includes(n.t) ? n : null;
    },
    braend(k, alle) { const br = D.TING[k]?.br; if (!br || !iLejr() || !antal(k)) return; let n = alle ? antal(k) : 1; const mx = D.BAAL.maks(S.baal.niveau), top = D.BAAL.niveau.length - 1; while (n-- > 0 && S.baal.b < mx - 2) { tag(k); skete('braend'); S.baal.b = Math.min(mx, S.baal.b + br); S.baal.xp += br; while (S.baal.niveau < top && S.baal.xp >= baalKrav()) { S.baal.xp -= baalKrav(); S.baal.niveau++; raab('The fire grew: ' + N().n + '. The Murk draws back.'); sig('fanfare'); sig('niveau'); skete('baal', S.baal.niveau, true); if (S.baal.niveau === 3) bedrift('ild3'); if (S.baal.niveau === 5) bedrift('ild5'); } } sig('ild'); },
    fortael(id) { if (!klarSagn(id)) return; if (!S.nat || S.finale) return besked('Tales are told after dark'); if (S.sagn.iNat) return besked('A tale has already been told tonight'); if (S.baal.b <= 0 || hyp(P.x, P.z) > 5) return besked('Sit by a burning fire'); P.goer = { k: 'sagn', id, t: 0, maks: 6, m: 'Telling' }; },
    told() { if (naer()?.t === 'told') G.brug(); },
    ofre(id) { const o = D.OFRE[id]; if (!o || S.offer || !S.nat || S.tid > 20 || S.finale || !iLejr() || !harAlt(o.pris)) return besked('Offerings go on the fire in the first 20 seconds of the night'); for (const k in o.pris) tag(k, o.pris[k]); S.offer = id; raab(o.n + '. ' + o.d); sig('ild'); },
    gloed() { if (!iLejr()) return; if (S.baal.b < 15) return besked('The fire is too weak to take an ember from', 1); S.baal.b -= 6; P.gloed = 100; besked('You carry an ember. It lasts a little under two minutes.'); sig('ild'); },
    steg() { if (S.baal.b <= 0) return besked('The fire is cold', 1); if (!iLejr()) return; let n = 0; for (const k of ['raakoed', 'raafisk']) { const m = antal(k); if (m) { tag(k, m); P.taske[k.slice(3)] = (P.taske[k.slice(3)] || 0) + m; n += m; } } if (n) { besked('Cooked: ' + n); skete('mad', n); sig('ild'); } else besked('You have nothing raw to cook'); },
    kog(id) { const g = D.GRYDE.find(g => g.id === id); if (!g || !iLejr() || !harAlt(g.pris) || !S.bygget.some(b => b.k === 'gryde')) return; for (const k in g.pris) tag(k, g.pris[k]); faa(id, P.gaest ? 3 : 1); P.gaest = false; skete('mad'); skete('gryde'); },
    spis(k) { const t = D.TING[k]; if (!t || !antal(k) || !(t.sult || t.hp)) return; if (!t.sult && P.hp >= P.maks) return besked('You are not hurt'); tag(k); if (t.sult) { let f = 1 + (kl('kok') ? .2 * trinF() : 0); const v = S.maaltid; if (iSikker(P)) { if (v && v.p !== P.id && S.sek - v.t < 10 || S.bygget.some(b => b.k === 'bord' && dist(b, P) < 4)) { f *= D.MAKKER.maaltid; besked('Food fills more when you eat together'); } S.maaltid = { p: P.id, t: S.sek }; } P.sult = Math.min(100, P.sult + t.sult * f); } if (t.hp) { P.hp = cl(P.hp + t.hp * (t.sult ? 1 : kl('helbreder') ? 1 + .3 * trinF() : 1), 1, P.maks); if (!t.sult) skete('medicin'); } if (t.buff) P.buff = 90; priv('spis'); },
    hurtigHel() { G.spis(P.taske.forbinding || !P.taske.salve ? 'forbinding' : 'salve'); },
    laegNed(k) { if (P.zone !== 'over' || !P.taske[k] || !(D.TING[k]?.sult || k === 'havre')) return; if (!--P.taske[k]) delete P.taske[k]; S.mad.push({ id: S.uid++, k, x: P.x + Math.sin(P.a) * 1.2, z: P.z + Math.cos(P.a) * 1.2, p: P.id, alder: 0 }); if (S.mad.length > 12) S.mad.shift(); const v = Object.values(D.DYR).find(d => d.ven?.mad === k); besked(navn(k) + ' is on the ground. ' + (v ? 'Walk away quietly, and an animal may dare to come.' : '')); },
    lav(id) {
      const o = D.OPSKRIFT.find(o => o.id === id); if (!o || !iLejr() || o.lv > S.baenk || !raad(o.pris) || o.faar === 'redskab' && P.red.includes(id) || o.faar === 'seng' && S.senge[0] && D.SENGE[S.senge[0]].trin >= D.SENGE[id].trin) return; betal(o.pris);
      if (o.faar === 'seng') { S.senge = [id]; raab(D.SENGE[id].n + ' is ready. ' + D.SENGE[id].d); sig('fanfare'); } else giv(id, o.antal); skete('lav'); skete('lav:' + id); sig('lav', { x: P.x, z: P.z });
    },
    baenk() { const p = D.BAENK[S.baenk + 1]; if (!p || !iLejr() || !raad(p)) return; betal(p); S.baenk++; raab('The workbench is now level ' + S.baenk); sig('fanfare'); if (S.baenk === 3) bedrift('baenk3'); },
    saet(k, x, z, a) {
      if (!Object.hasOwn(D.BYG, k) || !P.taske['byg:' + k] || P.zone !== 'over' || !(hyp(x - P.x, z - P.z) <= 8)) return false;
      const q = byggeplads(k, x, z, a); if (!q.ok) { besked(q.grund, 1); return false; } const gl = q.bytter ? S.bygget.find(b => bytter({ ...q, k }, b)) : null; if (!gl && S.bygget.length >= 120) { besked('The camp cannot hold any more', 1); return false; }
      if (gl) { S.bygget.splice(S.bygget.indexOf(gl), 1); P.taske['byg:mur'] = (P.taske['byg:mur'] || 0) + 1; }
      if (!--P.taske['byg:' + k]) delete P.taske['byg:' + k]; const hp = D.BYG[k].hp * (kl('vogter') ? 1 + .3 * trinF() : 1); S.bygget.push({ id: S.uid++, k, x: q.x, z: q.z, a: q.a, hp, maks: hp }); skete('byg'); sig('lav', { byg: 1, x: q.x, z: q.z }); return true;
    },
    riv() { const b = S.bygget.map(b => ({ b, d: dist(b, P) })).filter(q => q.d < 3.5).sort((a, b) => a.d - b.d)[0]?.b; if (!b) return besked('Stand close to what you want to take down'); S.bygget.splice(S.bygget.indexOf(b), 1); P.taske['byg:' + b.k] = (P.taske['byg:' + b.k] || 0) + 1; besked(D.BYG[b.k].n + ' was taken down'); },
    reparer() { let n = 0; for (const b of S.bygget) if (b.hp < b.maks && antal('trae')) { tag('trae'); b.hp = b.maks; n++; } besked(n ? 'Repaired: ' + n : 'Nothing to repair, or you need wood'); },
    laeg() { if (!iLejr()) return; for (const k in P.taske) if (!k.startsWith('byg:') && !['forbinding', 'salve', 'pile', 'bolte', 'koed', 'fisk', 'dirk', 'havre'].includes(k)) { iLager(k, P.taske[k]); delete P.taske[k]; } priv('klik'); },
// m er det ønskede antal; uden m flyttes alt. Værten udfører én handling ad gangen, så to spillere aldrig kan tage det samme.
    flytTing(k, ud, m) {
      if (!iLejr() || typeof k !== 'string' || k.startsWith('byg:')) return 0; const f = ud ? S.lager : P.taske, t = ud ? P.taske : S.lager; if (!Object.hasOwn(f, k)) return 0;
      const vil = m == null ? f[k] : Math.min(f[k], Math.floor(m)); let n = vil; if (ud && !D.TING[k]?.let) n = Math.min(n, plads() - fyldt()); if (ud && n < vil) besked(T.fuldSaek, 1); if (!(n > 0)) return 0;
      t[k] = (t[k] || 0) + n; f[k] -= n; if (!(f[k] > 0)) delete f[k]; return n;
    },
    kridt(i) { G.handl('maren', i, true); },
    handl(k, i, kridt) { const M = D.HANDEL[k]; if (!M || !S.maren || dist(S.maren, P) > 5 || !S.maren.varer.includes(i)) return; const [p, f, n] = M.v[i]; if (P.red.includes(f)) return; if (kridt) { if (S.kridt) return besked(T.maren[2], 1); S.kridt = { pris: { ...p }, frist: M.kridt.frist }; raab('On chalk: ' + pt(p) + ' within three nights'); } else { if (!harAlt(p)) return besked(T.maren[1], 1); for (const q in p) tag(q, p[q]); } giv(f, n); priv('kiste'); },
    betalKridt() { if (!S.kridt || !S.maren || dist(S.maren, P) > 5) return; if (!harAlt(S.kridt.pris)) return besked('You need ' + pt(S.kridt.pris), 1); for (const k in S.kridt.pris) tag(k, S.kridt.pris[k]); S.kridt = null; skete('gaeldBetalt'); besked(T.maren[0]); priv('kiste'); },
    fisk(ok) { if (!bedst('stang') || naerSoe(P).d > 3 || (P.fiskT || 0) > S.sek) return; P.fiskT = S.sek + 2; if (!ok) return besked('It got away'); faa('raafisk', bedst('stang').trin); if (R() < .1) faa('smykke', 1); skete('fisk', 1); },
    ordre(id, o) { const m = S.dyr.find(m => m.id === id && m.tam && m.ejer === P.id); if (!m) return; if (o === 'fri') S.dyr.splice(S.dyr.indexOf(m), 1); else if (o === 'navn') m.navn = D.VENNER.navne[(D.VENNER.navne.indexOf(m.navn) + 1) % D.VENNER.navne.length]; else if (['foelg', 'sid', 'angrib', 'ro'].includes(o)) m.ordre = o; },
    job(i, j) { if (S.vagter[i]?.st === 2 && Object.hasOwn(D.JOB, j)) S.vagter[i].job = j; }, gave(i, k) { const g = S.vagter[i]; if (g?.st !== 2 || !antal(k) || !(D.TING[k]?.sult || k === 'smykke')) return; const f = tillid(g); tag(k); g.tillid += k === 'smykke' ? 4 : D.TING[k].sult > 40 ? 3 : 1; priv('spis'); if (tillid(g) > f) { raab(D.VAGTER[i].n + ' trusts you more'); sig('fanfare'); } },
    rejs(i) { const v = S.bygget.filter(b => b.k === 'varde'), m = i < 0 ? { x: 2, z: 5 } : v[i]; if (!m || P.zone !== 'over' || !v.some(b => dist(b, P) < 4) && hyp(P.x, P.z) > 5) return; P.tp++; P.x = m.x + 1.6; P.z = m.z + 1.6; for (const q of S.dyr) if (q.tam && q.ejer === P.id) { q.x = P.x + 2; q.z = P.z; } for (const q of S.vagter) if (q.st === 1 && q.foelger === P.id) { q.x = P.x; q.z = P.z + 2; } priv('zone'); },
  };
  // ---------- snyd til test ----------
  // Ligger med vilje uden for G: en gæst kan kun kalde det, der står i G. Menuen i snyd.js vises kun for spillets ejer.
  const sn = { paa: false, flyv: false, op: 0, gud: false, ild: false, tempo: 1 };
  function snydTrin(dt) {
    const p = lokal(); if (sn.gud) { p.usaar = Math.max(p.usaar, .5); p.hp = p.maks; p.sult = p.varme = p.ud = p.lygte = 100; p.gift = 0; p.nede = 0; p.ude = false; }
    if (sn.ild) S.baal.b = D.BAAL.maks(S.baal.niveau); p.flyv = sn.flyv && p.zone === 'over' ? cl((p.flyv || 0) + sn.op * 14 * dt, 0, 45) : 0;
  }
  const somMig = f => (...a) => { if (S.slut) return; sn.paa = true; return som(lokal(), () => f(...a)); };
  const snyd = {
    stil: sn,
    saet: somMig((k, v) => { sn[k] = v; if (k === 'flyv') P.flyv = v ? Math.max(P.flyv || 0, 6) : 0; }),
    til: somMig((x, z) => { let q = { x, z }; for (let i = 0; i < 80 && (spaerret(q.x, q.z, .6) || vanddybde(q.x, q.z) > 1); i++) q = { x: x + Math.cos(i * 2.4) * i * .3, z: z + Math.sin(i * 2.4) * i * .3 }; const dyb = P.zone === 'dyb'; P.zone = 'over'; P.x = q.x; P.z = q.z; P.tp++; if (dyb && !S.spillere.some(p => p.zone === 'dyb' && !p.vaek)) lukDyb(); priv('zone'); }),
    dyb: somMig(() => { if (P.zone !== 'dyb') nedIDyb(); }),
    steder() {
      const l = [['The fire', 2, 5], ...D.VAGTER.map(v => [v.n + ' the ' + v.h, v.x, v.z + 9]), ['Frostfen', 0, -165], ['Cinderlands', 165, 0], ['Fiddler’s Mire', 0, 165], ['Raiders’ Hold', BORG.x + 26, BORG.z], ['Toll Stone', D.ROEVERE.toldsten.x + 3, D.ROEVERE.toldsten.z], ...DYBPORT.map((q, i) => ['Barrow door ' + (i + 1), q.x + 4, q.z + 4]), ['Big lake', SOEER[2].x, SOEER[2].z - SOEER[2].r - 2]];
      if (S.maren) l.push(['Maren Chalk', S.maren.x + 3, S.maren.z + 1]); const p = lokal(), k = W.kister.filter(q => !(q.i in S.kisteTom)).sort((a, b) => dist(a, p) - dist(b, p))[0]; if (k) l.push(['Nearest chest', k.x + 1.5, k.z + 1.5]); for (const q of aktive()) if (q !== p && q.zone === 'over') l.push([q.navn, q.x + 2, q.z]); return l;
    },
    giv: somMig((k, n = 10) => { if (D.REDSKAB[k]) return giv(k); if (D.SENGE[k]) { S.senge = [k]; return; } if (D.BYG[k]) k = 'byg:' + k; P.taske[k] = (P.taske[k] || 0) + n; priv('faa', { k, n, navn: navn(k) }); }),
    altTing: somMig(() => { for (const k in D.TING) iLager(k, 99); for (const k of ['forbinding', 'salve', 'pile', 'bolte', 'dirk']) P.taske[k] = (P.taske[k] || 0) + 50; besked('99 of every item is in the camp store'); }),
    altRed: somMig(() => { for (const k in D.REDSKAB) if (!P.red.includes(k)) P.red.push(k); besked('You have every tool, weapon and armour'); }),
    altByg: somMig(() => { for (const k in D.BYG) P.taske['byg:' + k] = (P.taske['byg:' + k] || 0) + 10; S.senge = ['seng3']; S.baenk = D.BAENK.length - 1; besked('10 of every structure is in your pack'); }),
    tomSaek: somMig(() => { P.taske = {}; S.lager = {}; }),
    fyld: somMig(() => { S.baal.b = D.BAAL.maks(S.baal.niveau); sig('fanfare'); }),
    sluk: somMig(() => { sn.ild = false; S.baal.b = Math.min(S.baal.b, .01); }),
    niveau: somMig(n => { S.baal.niveau = n; S.baal.xp = 0; S.baal.b = D.BAAL.maks(n); sig('fanfare'); }),
    offer: somMig(k => { S.offer = S.offer === k ? null : k; }),
    baenk: somMig(n => { S.baenk = n; }), gnister: somMig(() => { S.gnister += 3; }),
    nat: somMig(() => { if (!S.nat) nat(); }), dag: somMig(() => { if (S.nat && !S.finale) daggry(); }), frem: somMig(() => { if (!S.finale) S.tid = Math.max(S.tid, (S.nat ? D.TID.nat : D.TID.dag) - 8); }),
    vejr: somMig(k => { S.vejr = k; S.lynN = 0; }), haendelse: somMig(k => { if (S.haend === k) { S.haend = null; S.lygter = []; return; } if (k === 'marked') S.maren = { x: 9, z: 8, varer: D.HANDEL.maren.v.map((_, i) => i) }; haendelse(k); }),
    hak: somMig(n => { S.dag = cl(S.dag + n, 0, D.MAAL); }), solhverv: somMig(() => { if (S.finale) return; S.vundet = false; if (S.nat) daggry(); S.dag = D.MAAL; nat(); }),
    sagn: somMig(() => { S.sagn.har = D.SAGN.map(q => q.id); besked('You know every tale'); }),
    vagt: somMig(i => { const v = S.vagter[i]; if (v.st === 2) { Object.assign(v, { st: 0, ryddet: false, p: {}, x: D.VAGTER[i].x, z: D.VAGTER[i].z - 1 }); return; } Object.assign(v, { st: 2, ryddet: true, p: {}, x: 6, z: 6 }); raab(D.VAGTER[i].n + ' is home. ' + D.VAGTER[i].gave); sig('fanfare'); skete('vagt:' + D.VAGTER[i].id); }),
    dyr: somMig((k, tam) => { const a = P.a, m = skab(k, P.x + Math.sin(a) * 7, P.z + Math.cos(a) * 7); if (tam) Object.assign(m, { tam: true, ejer: P.id, ordre: 'foelg', navn: pick(D.VENNER.navne) }); return m; }),
    skygge: somMig(k => { if (k === 'gravso') return P.zone !== 'dyb' && nedIDyb(); if (!S.nat) nat(); if (S.finale) return; S.dyr = S.dyr.filter(m => !D.DYR[m.k].skygge); if (P.zone === 'dyb') snyd.til(2, 5); if (k === 'lindorm' && land(P.x, P.z) !== 'aske') snyd.til(165, 0); if (k === 'noekken') { const s = SOEER[2]; if (hyp(P.x - s.x, P.z - s.z) > s.r + 12) snyd.til(s.x, s.z - s.r - 5); } if (S.haend === 'rimfrost' || S.haend === 'stille') S.haend = null; if (k === 'doed') haendelse('march'); else kaldVed(P, k); }),
    togt: somMig(() => { S.togtNu = true; S.togtT = 2; raab(T.togt, 1); sig('benfloejte', {}); }),
    ryd: somMig(() => { S.dyr = S.dyr.filter(m => m.tam || m.k === 'gravso'); }),
    kald: somMig(k => { P.klasse = k; P.lv = 3; P.evneCd = 0; }), klar: somMig(() => { P.evneCd = P.lurCd = 0; }),
  };
  function klaret(i) { S.vagter[i].ryddet = true; S.vagter[i].p = {}; raab('The trial is passed. Carry an ember from the fire to ' + D.VAGTER[i].n + '.'); sig('fanfare'); }
  // En gæsts enhed må kun lave handlinger på sin egen spiller, og kun med enkle værdier.
  function udfoer(id, navn, args = []) { const p = find(id); if (!p || p.vaek || p.ude || p.nede || !Object.hasOwn(G, navn) || !Array.isArray(args) || args.length > 5) return; if (args.some(a => !(a == null || typeof a === 'boolean' || typeof a === 'number' && isFinite(a) || typeof a === 'string' && /^[a-z0-9:_]{1,24}$/i.test(a) && !(a in {})))) return; try { return som(p, () => G[navn](...args)); } catch (e) { console.warn('handling', navn, e); } }
  const PANEL = ['baal', 'baenk', 'lager', 'handel', 'varde', 'gryde', 'vagt', 'kaeledyr', 'fisk'];
  return { S, W, trin, bevaeg, laegSpor, udfoer, find, oppe, aktive, get mig() { return mig; }, PANEL, gor: G, naer, ev, sikker, raekke, baalKrav, iSikker, iLejr, antal, raad, harAlt, pris, pt, navn, plads, fyldt, bedst, tillid, tusmoerke, tamMaks, gitter: GITTER, byggeplads, portAaben, sigter, spaerret: (x, z, r) => spaerret(x, z, r) || (vanddybde(x, z) ? {} : null), snyd, skab, kald: k => kaldVed(lokal(), k), haendelse, lokbar: () => null, spring: () => D.HJUL.prNat + S.hak, baenkLv: () => S.baenk, sagnKlar: () => D.SAGN.filter(s => klarSagn(s.id)), nichePos };
}
export function nyMeta() { return { rav: 20, kl: {}, ejet: ['vandrer', 'skovhugger'], bed: {}, best: 0, opg: null }; }
export function dagensOpgaver(meta, dato) {
  if (meta.opg?.d === dato) { for (const o of meta.opg.l) { const d = D.OPGAVER.find(d => d[0] === o.k && d[2] === o.m); if (d) o.t = d[1].replace('{}', o.m); } return; } let h = 7; for (const c of dato) h = h * 31 + c.charCodeAt(0) | 0; const r = rng(h), l = [...D.OPGAVER], u = [];
  while (u.length < 3) { const [k, m, n, rav] = l.splice(Math.floor(r() * l.length), 1)[0]; u.push({ k, t: m.replace('{}', n), m: n, r: rav, n: 0, f: false }); } meta.opg = { d: dato, l: u };
}
