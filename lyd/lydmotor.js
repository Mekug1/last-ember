// HOLD THE EMBER, lydafdelingen: afspilning, rum, stemning og musikvalg. Rigtige optagelser ligger i a.mp3, b.mp3 og c.mp3 (se proever.js), noderne i musik.js.
// syntese.js er reserven: den spiller, til optagelserne er hentet, og hvis de ikke kan hentes.
import { skabLyd, OPSKRIFTER, SR } from './syntese.js';
import { STYKKER } from './musik.js';
import { PAKKER, LOEKKER, TONER } from './proever.js';

const { min, max, hypot, random, floor, abs, sin, cos, PI } = Math;
const kl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, vaelg = a => a[floor(random() * a.length)];

// Lyde i verden: r = afstand hvor lyden er halveret, rum = efterklang, kun = mindste tid mellem to (sek.), ton = tilfældig tonehøjde.
const V = {
  rul_a: { r: 8 }, rul_b: { r: 8 }, undveg: { v: .9 }, hug: { r: 14 }, fald: { r: 26, rum: .3 }, sving: { r: 8, ton: .06 }, sving_let: { r: 7, ton: .06 }, sving_klinge: { r: 7, ton: .05 }, sving_glod: { r: 9, ton: .05 }, ram: { r: 12 }, ping: { r: 14, rum: .2 }, skud: { r: 16, rum: .15 }, traef_pil: { r: 14 }, puf: { r: 12, rum: .3 }, hak: { r: 18, rum: .15, kun: .09 }, braek: { r: 20, rum: .25 }, klap: { r: 18 },
  ild: { r: 14 }, ildud: { r: 40, ton: 0 }, lyn: { v: .95, r: 120, ton: .1 }, meteor: { r: 80, rum: .3 }, plask: { r: 14, rum: .1 }, horn: { v: .8, r: 200, rum: .5, ton: 0 }, lur: { v: .55, r: 70, rum: .5, ton: 0 }, benfloejte: { v: .8, r: 30, rum: .4 },
  hest: { r: 26, rum: .35, ton: .02, bus: 'skygge' }, hest_hov: { v: 1.25, r: 15, rum: .3, bus: 'skygge' }, hest_hvin: { r: 30, rum: .4, bus: 'skygge' }, snus: { v: 1.2, r: 11, bus: 'skygge' }, gumle: { v: 1.1, r: 11, bus: 'skygge' },
  ravn: { r: 28, rum: .45, bus: 'skygge' }, vinge: { r: 10, bus: 'skygge' }, vinge_toer: { v: 1.2, r: 13, rum: .15, bus: 'skygge' }, sug: { v: 1, r: 16, ton: 0, bus: 'skygge' }, brum: { r: 40, bus: 'skygge' }, orm_hvaes: { r: 24, rum: .2, bus: 'skygge' },
  gravso: { r: 14, rum: .5, bus: 'skygge' }, gravso_hvin: { r: 26, rum: .6, bus: 'skygge' }, gravso_aande: { v: 1.1, r: 12, rum: .4, bus: 'skygge' }, klov: { r: 13, rum: .5, bus: 'skygge' },
  ulv_hyl: { v: .75, r: 45, rum: .55 }, fugl: { v: .7, r: 18, rum: .25 }, ugle: { v: .75, r: 26, rum: .5 }, gren: { r: 13, rum: .2 }, skrig: { v: .55, r: 30, rum: .6 }, hvisken: { v: .8, r: 9 }, lygtemaend: { r: 16, rum: .4 }, dryp: { v: .6, r: 14, rum: .7 },
  av: { v: .9 }, doed: { ton: 0 }, sejr: { ton: 0 }, fanfare: { v: .75, ton: 0 }, niveau: { v: .85, ton: 0 }, daggry: { v: .8, ton: 0 }, nat: { v: .85, ton: 0 }, gnist: { ton: 0 }, opgaande: { ton: 0 }, hjerte: { v: .8, ton: 0 },
  klik: { bus: 'ui', ton: .02, kun: .03 }, aabn: { bus: 'ui' }, luk: { bus: 'ui' }, fejl: { bus: 'ui', ton: 0, kun: .3 }, besked: { bus: 'ui', ton: 0, kun: .5 }, advarsel: { bus: 'ui', ton: 0, kun: 2.5 }, faa: { v: .8, bus: 'ui', ton: 0, kun: .06 },
  sten1: { ton: 0, r: 20, rum: .4 }, sten2: { ton: 0, r: 20, rum: .4 }, sten3: { ton: 0, r: 20, rum: .4 }, sten4: { ton: 0, r: 20, rum: .4 },
};
// Dyrenes stemmer: ro = af og til, jag = når det jager dig, hug = angreb, ton = tonehøjde (størrelse)
const D = {
  hare: { ro: 0, hug: 'hare_pib', doed: 'hare_pib' }, ulv: { ro: 'ulv_knur', jag: 'ulv_knur', hug: 'ulv_bid', doed: 'raev' }, graaben: { ro: 'ulv_knur', jag: 'ulv_knur', hug: 'ulv_bid', ton: .76 }, los: { ro: 'los', jag: 'los', hug: 'raev' }, vildsvin: { ro: 'vildsvin', jag: 'vildsvin', hug: 'vildsvin' },
  hugorm: { ro: 'hugorm', jag: 'hugorm', hug: 'hugorm' }, krage: { ro: 'krage', jag: 'krage', hug: 'krage' }, ged: { ro: 'ged', hug: 'ged' }, moskus: { ro: 'okse', jag: 'okse', hug: 'okse' }, roever: { ro: 'roever', jag: 'roever', hug: 'sving', doed: 'roever' }, skytte: { ro: 'roever', jag: 'roever', doed: 'roever', ton: 1.12 }, hoevding: { ro: 'hoevding', jag: 'hoevding', hug: 'sving', doed: 'hoevding' },
};
// Lyden, når et angreb begynder. Den skal kunne høres fra alle sider, for angriberen kan stå bag spilleren.
const VARSEL = { helhest: 'hest_hvin', natravn: 'ravn', lindorm: 'orm_hvaes', noekken: 'plask', gravso: 'gravso', roever: 'roever', skytte: 'roever', hoevding: 'hoevding' };
const SKYGGER = new Set(['helhest', 'natravn', 'lindorm', 'noekken', 'gravso']);
// Instrumenter: [lyd, grundtone (midi), holder tonen, anslag, udklang]
const INS = { lyre: ['i_lyre', 50], lyre_h: ['i_lyre_h', 69], klokke: ['i_klokke', 74], stor: ['i_stor', 0], ramme: ['i_ramme', 0], rasle: ['i_rasle', 0], stryger: ['i_stryger', 50.01, 1, .16, .3], bas: ['i_bas', 26, 1, .25, .6], floejte: ['i_floejte', 74, 1, .07, .16], kor: ['i_kor', 50, 1, .5, .8], horn: ['i_horn', 45, 1, .12, .3] };
// De optagne instrumenter: [optagelse, styrke, anslag, udklang]. Dybe strygertoner tages på cello.
const REC = { lyre: ['i_lyre', 1], lyre_h: ['i_lyre', .8], klokke: ['i_klokke', .9], stryger: ['i_stryger', .75, .06, .35], cello: ['i_cello', .85, .08, .45], bas: ['i_bas', 1.5, .12, .8], floejte: ['i_floejte', 1.5, .03, .2], kor: ['i_kor', .85, .35, .9], horn: ['i_horn', 2, .04, .35] };
// Lyde sat sammen af flere lag, der trækkes hver for sig: [optagelse, styrke, chance]
const SVING = { spyd: 'sving_let', segl: 'sving_klinge', gloedesvaerd: 'sving_glod', tordenlanse: 'sving' };
const LAG = { rul: [['rul_a', 1, 1]], hug: [['hug_a', 1, 1], ['hug_b', 1, 1], ['hug_c', 1, .6]], ram: [['ram_a', .8, 1], ['ram_b', .7, 1]] };
const RESERVE = { vind2: 'vind', regn2: 'regn' }; // løkker, der kun findes som optagelse
const FOERST = ['klik', 'aabn', 'luk', 'fejl', 'besked', 'advarsel', 'i_lyre', 'i_lyre_h', 'i_floejte', 'i_bas', 'i_stryger', 'i_kor', 'i_klokke', 'baal', 'vind', 'loev', 'hug', 'fald', 'sving', 'ram', 'av', 'faa', 'skridt_skov', 'fugl', 'lav', 'byg', 'kiste', 'spis', 'ild'];
const SIDST = ['tam', 'drik', 'vinge', 'i_rasle'];
const STD = { alt: .9, musik: .7, stemning: .8, effekter: .9 };

export function skabLydmotor({ land = () => 'skov', ctx: fast = null } = {}) {
  let A = null, G = null, S = null, M = null, taendt = true, skjult = false, zone = 'over', sidstOpd = -1e9, kvael = 0, uret = 0, hvil = 0;
  const lager = new Map(), koe = [], sidst = {}, stemmer = new Set(), loekker = new Map(), dyr = new Map(), vol = { ...STD };
  try { const g = JSON.parse(localStorage.getItem('gv_lyd') || 'null'); if (g) { for (const k in STD) if (typeof g[k] === 'number') vol[k] = kl(g[k]); taendt = g.taendt !== false; } } catch { /* privat browsing */ }
  const gem = () => { try { localStorage.setItem('gv_lyd', JSON.stringify({ ...vol, taendt })); } catch { /* fuldt eller spærret */ } };
  const loft = f => min(f, A.sampleRate * .49); // Bluetooth-høretelefoner kan tvinge iPhone ned i en lav samplerate
  const nu = () => A ? A.currentTime : 0, klar = () => A && G && (fast || A.state === 'running') && !skjult;

  // ---------- rigtige optagelser: tre pakker, hentet én ad gangen ----------
  const opt = new Map(); // navn -> {b: hele pakken, l: [[start, længde], ...], pose}
  async function hentPakke(g) {
    const svar = await fetch(new URL('./' + g + '.mp3', import.meta.url)); if (!svar.ok) throw new Error('HTTP ' + svar.status); const raa = await svar.arrayBuffer();
    const K = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext; let k; try { k = new K(1, 1, g === 'a' ? 32000 : 24000); } catch { k = new K(1, 1, 44100); } // lav samplerate sparer hukommelse
    const b = await new Promise((ja, nej) => { const p = k.decodeAudioData(raa, ja, nej); p?.catch?.(nej); }), x = b.getChannelData(0), n = min(x.length, floor(.3 * b.sampleRate)); let top = 0, ved = 0; for (let i = 0; i < n; i++) if (abs(x[i]) > top) { top = abs(x[i]); ved = i; }
    const skub = top > .1 ? ved / b.sampleRate - .1 : 0; // et klik 0,1 s inde viser, hvor meget denne browser forskyder mp3
    for (const [navn, l] of Object.entries(PAKKER[g.toUpperCase()])) opt.set(navn, { b, l: l.map(([s, d]) => [s + skub, d]), pose: [], sidst: -1 });
  }
  let henter = null; const hentAlt = () => henter ||= (async () => { for (const g of ['a', 'c', 'b']) for (let i = 0; i < 3; i++) { try { await hentPakke(g); break; } catch (e) { if (i === 2) console.warn('Lydpakke', g, e); else await new Promise(r => setTimeout(r, 1500 * (i + 1))); } } })();
  /** Træk næste udgave af posen: alle bliver brugt, før en kommer igen, og aldrig den samme to gange i træk. */
  function traek(o) { if (!o.pose.length) { o.pose = o.l.map((_, i) => i); for (let i = o.pose.length - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [o.pose[i], o.pose[j]] = [o.pose[j], o.pose[i]]; } if (o.pose.length > 1 && o.pose.at(-1) === o.sidst) o.pose.unshift(o.pose.pop()); } return o.l[o.sidst = o.pose.pop()]; }
  const findes = n => opt.has(n) || !!LAG[n] || !!OPSKRIFTER[n];

  // ---------- reserven skabes én lyd ad gangen, så skærmen ikke hakker ----------
  const byg = (navn, v) => { const id = navn + v; let b = lager.get(id); if (!b) { const d = skabLyd(navn, v); b = new AudioBuffer({ length: d.length, sampleRate: SR, numberOfChannels: 1 }); b.copyToChannel(d, 0); lager.set(id, b); } return b; };
  const alleVar = n => Array.from({ length: OPSKRIFTER[n].antal }, (_, i) => [n, i]);
  let malerI = false;
  function mal() { if (malerI) return; malerI = true; const t = () => { let k; while ((k = koe.shift()) && lager.has(k[0] + k[1])); if (!k) { malerI = false; return; } if (opt.has(k[0]) || LAG[k[0]] && opt.has(LAG[k[0]][0][0])) return t(); try { byg(...k); } catch (e) { console.warn('Lyd', k[0], e); } setTimeout(t, 35); }; setTimeout(t, 35); }
  async function forbered(cb) {
    const l = FOERST.flatMap(alleVar); let t = performance.now();
    for (let i = 0; i < l.length; i++) { try { byg(...l[i]); } catch (e) { console.warn('Lyd', l[i][0], e); } if (performance.now() - t > 24) { cb?.((i + 1) / l.length); await new Promise(r => setTimeout(r)); t = performance.now(); } }
    cb?.(1); hentAlt().then(() => { for (const id of [...lager.keys()]) { const n = id.replace(/\d+$/, ''); if (opt.has(n) || LAG[n]) lager.delete(id); } koe.push(...Object.keys(OPSKRIFTER).filter(n => !FOERST.includes(n) && !SIDST.includes(n)).flatMap(alleVar)); mal(); });
  }

  // ---------- iPhone: lyd kræver et tryk, og kan blive afbrudt af opkald, Siri og skærmlås ----------
  function graf() {
    const g = (v, til) => { const n = A.createGain(); n.gain.value = v; if (til) n.connect(til); return n; };
    const kom = A.createDynamicsCompressor(); kom.threshold.value = -14; kom.ratio.value = 5; kom.attack.value = .004; kom.release.value = .2; kom.knee.value = 10; const ud = g(taendt ? vol.alt : 0), bund = A.createBiquadFilter(), top = A.createBiquadFilter(); bund.type = 'lowshelf'; bund.frequency.value = 150; bund.gain.value = 3.5; top.type = 'highshelf'; top.frequency.value = loft(6500); top.gain.value = -2; ud.connect(bund).connect(top).connect(kom); kom.connect(A.destination);
    const daemp = A.createBiquadFilter(); daemp.type = 'lowpass'; daemp.frequency.value = loft(18000); daemp.Q.value = .4; const stille = g(1, ud); daemp.connect(stille);
    const eff = g(vol.effekter, daemp), stem = g(vol.stemning, daemp), mus = g(vol.musik, daemp), duk = g(1, mus), sky = g(vol.effekter, ud), ui = g(vol.effekter * .8, ud);
    const rum = A.createConvolver(); rum.normalize = true; const rumUd = g(.9, stille); rum.connect(rumUd);
    G = { ud, daemp, stille, eff, stem, mus, duk, rum, ui, bus: { effekt: eff, stemning: stem, skygge: sky, ui } }; saetRum(zone);
  }
  function saetRum(z) { // skovens korte svar eller Dybets lange haller
    if (!G) return; const d = z === 'dyb' ? 3.4 : 2.2, n = floor(d * A.sampleRate), b = A.createBuffer(2, n, A.sampleRate); for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / n, a = (z === 'dyb' ? .42 : .3) * (1 - t * .6); y += (random() * 2 - 1 - y) * a; x[i] = y * (1 - t) ** (z === 'dyb' ? 2.2 : 3.6) * min(1, i / (A.sampleRate * .012)); } } G.rum.buffer = b;
  }
  function nyA() {
    const K = globalThis.AudioContext || globalThis.webkitAudioContext; if (!fast && !K) return; try { if (!fast && navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* ældre iOS */ }
    if (A && !fast) { try { A.close(); } catch { /* allerede lukket */ } } stemmer.clear(); loekker.clear(); band.nulstil(); A = fast || new K({ latencyHint: 'interactive' }); graf();
  }
  let vagt = 0;
  function start() {
    if (skjult && !document.hidden) skjult = false; if (!A) nyA(); if (!A || fast) return; if (A.state !== 'running') { const p = A.resume(); p?.catch?.(() => {}); }
    const s = A.createBufferSource(); s.buffer = A.createBuffer(1, 1, 22050); s.connect(A.destination); s.start();
    // Safari kan sige "kører" uden at uret går. Så bygges lyden forfra ved næste tryk.
    clearTimeout(vagt); const B = A, t0 = A.currentTime; vagt = setTimeout(() => { if (A === B && !skjult && B.currentTime === t0) { B.doed = true; } }, 900);
  }
  if (!fast && typeof document !== 'undefined') {
    const roer = () => { if (!A || skjult) return; if (A.doed) { nyA(); A.resume?.(); } else if (A.state !== 'running') start(); };
    for (const e of ['touchend', 'pointerup', 'click', 'keydown']) document.addEventListener(e, roer, { passive: true, capture: true });
    document.addEventListener('visibilitychange', () => { skjult = document.hidden; if (!A) return; if (skjult) A.suspend?.().catch(() => {}); else A.resume?.().catch(() => {}); });
    setInterval(() => { if (klar()) band.tik(); }, 110);
  }

  // ---------- afspilning ----------
  const hoerer = () => S?.p || { x: 0, z: 0, a: 0 };
  let blik = null; // kameraets retning, hvis programmet sender den
  /** Hvor en lyd høres fra. g styrke, pan -1 venstre til 1 højre, f diskant, bag 0 foran til 1 lige bagved. */
  function sted(x, z, r = 12) {
    const p = hoerer(), dx = x - p.x, dz = z - p.z, d = hypot(dx, dz), a = blik ?? p.a ?? 0, naer = min(1, d / 2.5);
    const bag = d < .5 ? 0 : kl(-(dx * sin(a) + dz * cos(a)) / d) ** .7 * naer; // bagfra mangler diskanten, som når ørets musling skygger
    return { d, bag, g: (1 - .18 * bag) / (1 + (d / r) ** 2), pan: d < .5 ? 0 : kl((-dx * cos(a) + dz * sin(a)) / d, -1, 1) * min(.88, d / 4), f: 17000 / (1 + (d / 22) ** 1.6) * (1 - bag + bag * .13) };
  }
  /** Spil en lyd. o: {x, z, v styrke, ton, pan, om sekunder} */
  function spil(navn, o = {}) {
    if (!klar() || !findes(navn)) return null; const c = V[navn] || {}, t = nu(); if (t - (sidst[navn] ?? -9) < (c.kun ?? .04) && !o.om && !o.varsel) return null;
    const lag = LAG[navn]; if (lag && opt.has(lag[0][0])) { sidst[navn] = t; let e = null; for (const [k, v, ch] of lag) if (random() < ch) e = afspil(k, c, { ...o, v: (o.v ?? 1) * v * (.8 + random() * .35) }, t) || e; return e; }
    return afspil(navn, c, o, t);
  }
  function afspil(navn, c, o, t) {
    const R = opt.get(navn);
    const iVerden = o.x !== undefined, raekke = max(c.r || 12, o.r || 0); let g = (c.v ?? 1) * (o.v ?? 1) * (R && c.bus !== 'ui' ? .82 + random() * .32 : 1), pan = o.pan || 0, f = 0, bag = 0; const g0 = g; if (iVerden) { const s = sted(o.x, o.z, raekke); g *= s.g; pan = s.pan; f = max(s.f, o.klar || 0); bag = s.bag; } if (g < .012) return null;
    if (stemmer.size >= 26) { let l = null; for (const s of stemmer) if (!l || s.g < l.g) l = s; if (!l || l.g > g) return null; try { l.s.stop(); } catch { /* allerede slut */ } stemmer.delete(l); }
    sidst[navn] = t; const s = A.createBufferSource(), u0 = R ? traek(R) : null; s.buffer = R ? R.b : byg(navn, floor(random() * OPSKRIFTER[navn].antal)); s.playbackRate.value = (o.ton || 1) * (1 + (random() * 2 - 1) * (c.ton ?? (R ? .07 : .05)));
    const n = A.createGain(); n.gain.value = g; let u = s, lp = null, pn = null; if (f) { lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .5; lp.frequency.value = loft(f); u.connect(lp); u = lp; }
    if (iVerden || pan || o.fra) { pn = A.createStereoPanner(); pn.pan.value = pan; if (o.fra) { pn.pan.setValueAtTime(o.fra, t); pn.pan.linearRampToValueAtTime(o.til, t + .22); } u.connect(pn); u = pn; } u.connect(n); n.connect(G.bus[o.bus || c.bus || 'effekt']);
    const ekko = max(c.rum || 0, zone === 'dyb' && c.bus !== 'ui' ? .5 : 0) + bag * .12; if (ekko) { const q = A.createGain(); q.gain.value = ekko; n.connect(q); q.connect(G.rum); }
    const e = { s, g }; if (iVerden) Object.assign(e, { m: o.m, x: o.x, z: o.z, r: raekke, g0, klar: o.klar || 0, n, lp, pn }); stemmer.add(e); s.onended = () => { stemmer.delete(e); n.disconnect(); }; if (R) s.start(t + (o.om || 0), max(0, u0[0]), u0[1]); else s.start(t + (o.om || 0)); return e;
  }
  /** Når spilleren drejer hovedet, flytter de lyde, der allerede spiller, sig med. */
  function drej() { const t = nu(); for (const e of stemmer) if (e.pn && e.x !== undefined) { const h = e.m || e, s = sted(h.x, h.z, e.r); e.pn.pan.setTargetAtTime(s.pan, t, .03); e.lp.frequency.setTargetAtTime(loft(max(s.f, e.klar)), t, .04); e.n.gain.setTargetAtTime(e.g0 * s.g, t, .05); } }
  /** Løkke der glider mod en styrke. Stopper sig selv, når den har været tavs lidt. */
  function loekke(id, navn, v, { pan = 0, ton = 1, f = 18000, bus = 'stemning', tr = .5 } = {}) {
    if (!klar()) return; let l = loekker.get(id); if (!l) { const R = opt.get(navn), n2 = R ? navn : RESERVE[navn] || navn; if (v < .004 || !R && !OPSKRIFTER[n2]) return; const s = A.createBufferSource(); s.buffer = R ? R.b : byg(n2, 0); s.loop = true; const [ls, ld] = R ? R.l[0] : [0, s.buffer.duration]; if (R) { s.loopStart = ls; s.loopEnd = ls + ld; } const q = A.createBiquadFilter(), p = A.createStereoPanner(), g = A.createGain(); q.type = 'lowpass'; q.frequency.value = loft(f); p.pan.value = pan; g.gain.value = 0; s.playbackRate.value = ton; s.connect(q).connect(p).connect(g).connect(G.bus[bus]); s.start(nu(), ls + random() * ld * .98); l = { s, q, p, g, tavs: 0, navn, rec: !!R, fase: random() * 99, fart: .05 + random() * .06 }; loekker.set(id, l); }
    const t = nu(); l.brugt = uret; if (!l.rec && navn && opt.has(navn)) { l.s.stop(t + .6); l.g.gain.setTargetAtTime(0, t, .15); loekker.delete(id); return; } // optagelsen er kommet: skift fra reserven
    if (bus === 'stemning') { const b = sin(t * l.fart * 6.28 + l.fase) * .6 + sin(t * l.fart * 2.63 * 6.28 + l.fase * 2) * .4; v *= 1 + b * .28; ton *= 1 + b * .025; } // vind og ild ånder, så løkken ikke høres
    l.g.gain.setTargetAtTime(v, t, tr); l.p.pan.setTargetAtTime(pan, t, .06); l.s.playbackRate.setTargetAtTime(ton, t, .3); l.q.frequency.setTargetAtTime(loft(f), t, .15);
    l.tavs = v < .004 ? l.tavs + 1 : 0; if (l.tavs > 40) { l.s.stop(); l.g.disconnect(); loekker.delete(id); }
  }
  const duk = (ned, sek) => { if (!klar()) return; const g = G.duk.gain, t = nu(); g.cancelScheduledValues(t); g.setTargetAtTime(ned, t, .08); g.setTargetAtTime(1, t + sek, .9); };

  // ---------- musikken: et lille orkester, der læser noderne ----------
  const band = (() => {
    let nav = null, st = null, t0 = 0, plan = [], i = 0, ind = null, del = 0, tilbage = 0, efter = null;
    const ny = () => { const g = A.createGain(); g.gain.value = 1; g.connect(G.duk); const r = A.createGain(); r.gain.value = .35; g.connect(r); r.connect(G.rum); return g; };
    function node(sp, [, m, d, v = .8], t, slg) {
      const tone = m + 12 * (sp.o || 0), s = A.createBufferSource(), g = A.createGain(), L0 = sp.v * (.82 + random() * .26) * v / .8; let slut;
      const r = REC[sp.i === 'stryger' && tone < 55 ? 'cello' : sp.i], R = opt.get(r ? r[0] : 'i_' + sp.i);
      if (R && r) { // den optagelse, der ligger tættest på tonen, bøjes på plads
        const T = TONER[r[0].slice(2)]; let j = 0; T.forEach((x, k) => { if (abs(x[0] - tone) < abs(T[j][0] - tone)) j = k; }); const [o, d0] = R.l[j], L = L0 * r[1], f = 2 ** ((tone - T[j][0]) / 12) * (1 + (random() - .5) * .003); s.buffer = R.b; s.playbackRate.value = f;
        if (r[2]) { s.loop = true; s.loopStart = o + T[j][1]; s.loopEnd = o + T[j][2]; const e = t + max(d * slg, r[2] + .05); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(L, t + r[2]); g.gain.setValueAtTime(L, e); g.gain.linearRampToValueAtTime(0, e + r[3]); slut = e + r[3] + .02; s.start(t, max(0, o)); } else { g.gain.value = L; s.start(t, max(0, o), d0); slut = t + d0 / f; }
      } else if (R) { const [o, d0] = traek(R); s.buffer = R.b; s.playbackRate.value = 1 + (random() - .5) * .05; g.gain.value = L0; s.start(t, max(0, o), d0); slut = t + d0 * 1.1; }
      else {
        const I = INS[sp.i], L = L0; s.buffer = byg(I[0], I[1] ? 0 : floor(random() * OPSKRIFTER[I[0]].antal)); if (I[1]) s.playbackRate.value = 2 ** ((tone - I[1]) / 12);
        if (I[2]) { s.loop = true; const e = t + max(d * slg, I[3] + .05); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(L, t + I[3]); g.gain.setValueAtTime(L, e); g.gain.linearRampToValueAtTime(0, e + I[4]); slut = e + I[4] + .02; s.start(t, random() * 2); } else { g.gain.value = L; s.start(t); slut = t + s.buffer.duration / s.playbackRate.value; }
      }
      s.stop(slut);
      let u = s; if (sp.p) { const q = A.createStereoPanner(); q.pan.value = sp.p; u.connect(q); u = q; } u.connect(g); g.connect(ind); s.onended = () => g.disconnect();
    }
    function naesteDel() { // læg næste del i planen
      const n = st.valg ? st.laengde : st.orden.length; if (del >= n) { if (st.engang) { const e = efter; efter = null; nav = null; st = null; if (e) skift(e, 0); return; } del = 0; const [a, b] = st.pause; t0 += a + random() * (b - a); }
      const navne = Object.keys(st.dele); let k = st.valg ? vaelg(navne.filter(x => x !== tilbage || navne.length === 1)) : st.orden[del]; tilbage = k; del++; const q = st.dele[k], slg = 60 / st.bpm;
      const fri = q.spor.filter((x, j) => j && x.vagt === undefined), hviler = fri.length > 1 && !st.engang && !st.alle && random() < .4 ? vaelg(fri) : null; // en stemme holder pause ind imellem, så stykket ikke er ens hver gang
      plan = []; for (const sp of q.spor) { if (sp === hviler) continue; if (sp.vagt !== undefined && !st.alle && S && S.vagter?.[sp.vagt]?.st !== 2) continue; for (const x of sp.n) plan.push([t0 + x[0] * slg + (random() - .5) * .012, sp, sp.k ? [x[0], x[1], x[2] * .55, x[3]] : x, slg]); } plan.sort((a, b) => a[0] - b[0]); i = 0; t0 += q.l * slg;
    }
    function skift(n, ud = 1.6) { if (n === nav) return; const t = nu(); if (ind) { const g = ind; g.gain.setTargetAtTime(0, t, ud / 3); setTimeout(() => g.disconnect(), 9000); } nav = n; st = STYKKER[n] || null; plan = []; i = 0; del = 0; if (!st) { ind = null; return; } ind = ny(); t0 = t + (ud ? .25 + (st.bpm < 100 ? ud * .7 : 0) : .1); }
    function tik(frem = .45) { if (!st) return; const t = nu(); let vagt = 0; while (st && vagt++ < 400) { if (i >= plan.length) { if (t0 > t + frem) return; if (t0 < t - 1) t0 = t + .1; naesteDel(); continue; } const q = plan[i]; if (q[0] > t + frem) return; i++; if (q[0] > t - .15) node(q[1], q[2], max(t, q[0]), q[3]); } }
    return { skift: n => { if (st?.engang) { if (n === 'fare' || n === 'jaget' || n === 'togt') { efter = null; skift(n, .4); } else efter = n; return; } skift(n, n === 'fare' || n === 'jaget' ? .5 : 1.8); }, engang: n => { if (st?.engang) return; efter = nav; skift(n, .8); }, tik, nulstil: () => { nav = null; st = null; ind = null; plan = []; i = 0; efter = null; }, nu: () => nav };
  })();

  // ---------- hændelser fra motoren ----------
  let side = 1, traf = false;
  const H = {
    besked: e => spil(e.slem ? 'advarsel' : 'besked', { v: e.slem ? .6 : .5 }), faa: () => spil('faa'), sving: e => { // våbnet afgør lyden. Rammer slaget, holder suset sig bag træfferen
      const mig = e.id === undefined || e.id === S?.p.id, q = mig ? S?.p : S?.spillere?.find(x => x.id === e.id); if (!mig && (!q || q.zone !== S.p.zone)) return; const w = e.oekse || q?.vaaben || '';
      const n = SVING[w] || (/oekse/.test(w) ? 'sving' : 'sving_let'), k = side = -side; spil(opt.has(n) ? n : w === 'gloedesvaerd' ? 'sving_glod' : 'sving', mig ? { v: traf ? .55 : 1, fra: .55 * k, til: -.55 * k } : { x: q.x, z: q.z, v: traf ? .4 : .7 });
    }, hug: e => spil('hug', e), stenhug: e => { spil('ping', { ...e, ton: .62, v: .8 }); spil('hak', { ...e, v: .7 }); }, stenknust: e => spil('braek', { ...e, ton: .7 }), fald: e => spil('fald', e), ram: e => { spil('ram', e); const m = S?.dyr.find(q => q.id === e.id); if (m && random() < .4) dyrLyd(m, 'hug', .7); },
    av: () => { spil('av'); duk(.6, .5); }, ping: e => spil('ping', e), skud: e => spil('skud', e.mig || e.af !== undefined && e.af === S?.p.id ? {} : e),
    bagfra: e => { // et angreb uden for synsfeltet: først stemme og hurtige skridt fra den side, så selve udfaldet
      const m = S?.dyr.find(q => q.id === e.id), d = D[e.k], tid = e.tid || .7, o = { x: e.x, z: e.z, m, r: 26, klar: 2600, bus: 'skygge', varsel: 1, ton: d?.ton || 1 }, hug = VARSEL[e.k] || d?.hug; fraBag.set(e.id, nu() + tid + .3);
      const foerst = VARSEL[e.k] || d?.jag || hug; if (foerst) spil(foerst, { ...o, v: 1.5 }); duk(.45, tid + .4);
      const fod = 'skridt_' + bund({ x: e.x, z: e.z, zone: S?.p.zone }); if (!/^(skytte|hugorm|krage)$/.test(e.k)) for (let t = .08; t < tid - .2; t += .17) spil(fod, { ...o, v: 1.1, ton: .85, om: t });
      if (/^(roever|hoevding)$/.test(e.k)) spil('sving', { ...o, v: 1, ton: 1, om: tid - .1 }); else if (hug && hug !== foerst) spil(hug, { ...o, v: 1.2, om: max(.3, tid - .28) });
    }, dyrdoed: e => dyrLyd(e, 'doed', 1), puf: e => spil('puf', e),
    hvin: e => { spil({ gravso: 'gravso_hvin', lindorm: 'orm_hvaes', natravn: 'ravn', noekken: 'plask' }[e.k] || (zone === 'dyb' ? 'gravso_hvin' : 'hest_hvin'), e); duk(.35, 1.6); }, ravn: e => { spil('ravn', e); duk(.35, 2); }, hest: e => { spil('hest', { ...e, v: 1.3 }); duk(.25, 3.2); }, brum: e => { spil('brum', e); duk(.4, 3); }, plask: e => spil('plask', e),
    hove: e => { duk(.4, 1.2); [0, .15, .31].forEach((o, i) => spil('hest_hov', { x: e.x, z: e.z, om: o + .001, v: 1.2 - i * .1 })); }, krage: e => { for (let i = 0; i < 4; i++) spil('krage', { x: e.x, z: e.z, om: .01 + i * .22, v: 1 }); }, tyveri: () => spil('benfloejte', { v: .6 }),
    horn: () => { duk(.3, 2.5); spil('benfloejte', { pan: -.7, v: .8 }); spil('benfloejte', { pan: .6, v: .6, om: .9 }); spil('benfloejte', { pan: -.1, v: .5, om: 1.7 }); }, nat: () => { duk(.1, 5); spil('nat'); }, daggry: () => { duk(.1, 5); spil('daggry'); }, ild: e => spil('ild', e.x === undefined && S?.p.zone !== 'dyb' ? { x: 0, z: 0 } : e), ildud: () => { spil('ildud', { x: 0, z: 0 }); duk(.2, 4); },
    niveau: () => { duk(.3, 3); spil('niveau'); }, lav: e => spil(e.byg ? 'byg' : 'lav', e.x === undefined ? {} : e), saet: e => spil('byg', e), kiste: e => spil('kiste', e), spis: () => spil('spis'), drik: () => spil('drik'), forbind: () => spil('forbind'), klik: () => spil('lygte'), klap: e => spil('klap', e), hak: e => spil('hak', e), braek: e => spil('braek', e),
    lyn: e => { const d = e.x === undefined ? 60 : sted(e.x, e.z).d; spil('lyn', { ...e, om: min(2.5, d / 60) }); }, meteor: e => spil('meteor', e), gnist: () => { duk(.2, 2.5); spil('gnist'); }, nede: () => { duk(.3, 2); spil('av', { ton: .7 }); spil('hjerte', { om: .5 }); }, oppe: () => spil('opgaande'), doed: () => { band.skift(null); spil('doed'); }, sejr: () => { band.skift(null); spil('sejr'); }, fanfare: () => { duk(.4, 2); spil('fanfare'); }, zone: () => spil('zone'),
    // klar til Spildesigns nye regler
    lur: e => { spil('lur', e.mig ? {} : e); duk(.4, 2.5); }, benfloejte: e => spil('benfloejte', e), snus: e => spil('snus', e), gumle: e => spil('gumle', e), sug: e => { spil('sug', e); duk(.2, 2.4); }, sten: e => spil('sten' + (1 + (e.n || 0) % 4), e), fortael: () => band.engang('fortael'), kast: () => spil('kast'),
    rul: e => { const mig = e.id === undefined || e.id === S?.p.id, o = mig ? {} : { x: e.x, z: e.z }, v = mig ? 1 : .6, b = bund(S && !mig ? { x: e.x, z: e.z, zone: S.p.zone } : S?.p); spil('rul', { ...o, v }); if (b === 'skov') spil('rul_b', { ...o, v }); else { spil('skridt_' + b, { ...o, v: v * 1.3, om: .1 }); spil('skridt_' + b, { ...o, v: v * .9, om: .3 }); } },
    undveg: () => { spil('undveg', { pan: random() < .5 ? -.75 : .75 }); duk(.6, .5); }, bid: () => spil('bid'), tam: e => spil('tam', e), fejl: () => spil('fejl'), hvaes: e => spil(e.k === 'lindorm' ? 'orm_hvaes' : 'hugorm', e), violin: () => duk(.4, 2), klokke: e => { spil('sten4', { ...e, ton: .5 }); duk(.4, 2.5); }, sluk: e => spil('puf', { ...e, v: .7 }), rune: e => spil('sten1', e), sagn: () => { duk(.4, 2); spil('sten3'); }, brev: () => spil('aabn'), evne: () => spil('opgaande', { v: .7 }), haendelse: () => { duk(.4, 2); spil('zone'); }, finale: () => { duk(.2, 4); spil('nat'); }, aabn: () => spil('aabn'), luk: () => spil('luk'),
  };
  function dyrLyd(m, slags, v = 1) { const d = D[m.k]; if (!d) return; const n = d[slags] ?? (slags === 'doed' ? d.hug : null); if (n) spil(n, { x: m.x, z: m.z, v, ton: (d.ton || 1) * (slags === 'doed' ? .8 : 1) }); }
  function haendelser(ev) { if (!klar()) return; traf = ev.some(e => e.t === 'ram' || e.t === 'hug' || e.t === 'ping' || e.t === 'hak'); for (const e of ev) { try { H[e.t]?.(e); } catch (f) { console.warn('Lyd', e.t, f); } } }

  // ---------- stemning: 10 gange i sekundet ----------
  const tid = {}; const hver = (k, dt, a, b) => { if ((tid[k] = (tid[k] ?? a + random() * (b - a)) - dt) > 0) return false; tid[k] = a + random() * (b - a); return true; };
  const om = (r1, r2) => { const p = hoerer(), a = random() * 6.283, r = r1 + random() * (r2 - r1); return { x: p.x + sin(a) * r, z: p.z + cos(a) * r }; };
  function stemning(dt) {
    const p = S.p, dyb = p.zone === 'dyb', l = dyb ? 'dyb' : land(p.x, p.z), nat = !!S.nat, vj = dyb ? '' : S.vejr, sne = vj === 'sne', storm = vj === 'storm', regn = vj === 'regn' || vj === 'torden', roligt = !regn && !storm, ild = S.baal.b > 0 && !dyb;
    if (p.zone !== zone) { zone = p.zone; saetRum(zone); }
    const f = l === 'frost' ? 1 : 0, ro = S.haend === 'stille' && nat ? .3 : 1, vind = ro * (dyb ? 0 : (nat ? .19 : .16) + f * .22 + (l === 'aske' ? .12 : 0) + (regn ? .15 : 0) + (sne ? .1 : 0) + (S.haend === 'rimfrost' ? .1 : 0));
    loekke('vind1', 'vind', vind, { pan: -.6, tr: 1.5 }); loekke('vind2', 'vind2', vind * .85, { pan: .6, ton: .92, tr: 1.5 }); loekke('fugle', 'fugle', !nat && roligt && l === 'skov' ? .5 : 0, { pan: -.3, tr: 3 }); loekke('loev', 'loev', l === 'skov' || l === 'sump' ? (nat ? .13 : .26) + (regn || storm ? .2 : 0) : 0, { pan: .2, tr: 1.5 });
    loekke('insekt', 'insekter', nat && roligt && !sne && ro === 1 ? (l === 'skov' ? .3 : l === 'sump' ? .45 : 0) : 0, { pan: -.35, tr: 2 }); loekke('regn1', 'regn', regn ? .6 : 0, { pan: -.5, tr: 1.5 }); loekke('regn2', 'regn2', regn ? .5 : 0, { pan: .5, ton: .95, tr: 1.5 }); loekke('storm', 'snestorm', storm ? .8 : sne && f ? .18 : 0, { tr: 1.5 });
    loekke('sump', 'sump', l === 'sump' ? .7 : 0, { pan: .25, tr: 1.5 }); loekke('aske', 'aske', l === 'aske' ? .75 : 0, { tr: 1.5 }); loekke('uro', 'rumlen', !dyb && p.uro > 25 ? (p.uro - 25) / 75 * .7 : 0, { ton: .7 + (p.uro || 0) / 220, bus: 'effekt', tr: .3 }); loekke('dyb', 'dyb', dyb ? .8 : 0, { tr: 1 }); loekke('march', 'doedemarch', S.haend === 'march' ? .5 : 0, { tr: 3 });
    const b = sted(S.baal.x || 0, S.baal.z || 0, 7); loekke('baal', 'baal', ild ? b.g * (.55 + .09 * (S.baal.niveau || 1)) : 0, { pan: b.pan * .9, f: b.f, tr: .25 });
    if (!nat && !dyb && roligt && hver('fugl', dt, l === 'skov' ? 2.5 : 7, l === 'skov' ? 8 : 18) && l !== 'aske') spil(l === 'frost' ? 'krage' : 'fugl', { ...om(10, 32), v: l === 'frost' ? .5 : 1 });
    if (nat && !dyb) { if (hver('ugle', dt, 16, 38) && l !== 'aske') spil('ugle', om(18, 45)); if (hver('hyl', dt, 35, 80) && l !== 'aske') spil('ulv_hyl', om(60, 100)); if (hver('gren', dt, 9, 26)) spil(random() < .6 ? 'gren' : 'knirk', om(7, 20)); const ude = hypot(p.x - (S.baal.x || 0), p.z - (S.baal.z || 0)) > 12 && ro === 1; if (ude && hver('hvisk', dt, 22, 55)) spil('hvisken', { ...om(3, 6), v: .7 }); if (ude && hver('skrig', dt, 70, 160)) spil('skrig', om(40, 70)); }
    if (dyb && hver('dryp', dt, 1.5, 6)) spil('dryp', om(3, 16)); if (l === 'frost' && !nat && hver('knirk', dt, 14, 34)) spil('knirk', om(8, 22)); if (S.haend === 'lygtemaend' && nat && hver('lm', dt, 3, 8)) spil('lygtemaend', om(8, 20));
    if (p.hp > 0 && p.hp < (p.maks || 100) * .3 && !p.nede && hver('hjerte', dt, .85, .95)) spil('hjerte', { v: 1.1 - p.hp / (p.maks || 100) * 2 });
  }
  let fare = 0, jaget = false;
  function vaesner(dt) {
    let trussel = 0, vild = 0, hush = 0; const set = new Set();
    for (const m of S.dyr) {
      const s = sted(m.x, m.z, 14); if (s.d > 75) continue; const q = dyr.get(m.id) || dyr.set(m.id, { t: 1 + random() * 4, hug: 0, n: 0 }).get(m.id); q.brugt = uret; q.t -= dt; const st = String(m.st || '');
      if (m.k === 'helhest') { // tre hovslag og en pause; tættere på er højere
        trussel = max(trussel, /flygt|bort/.test(st) || /spis|havre|gumle/.test(st) ? 0 : 1 - s.d / 34);
        if (/spis|havre|gumle/.test(st)) { if (q.t <= 0) { q.t = 1.7; spil('gumle', m); } } else if (/snus|tabt|leder/.test(st) || !m.g && !m.hug) { if (q.t <= 0) { q.t = 2.2 + random(); spil('snus', m); } }
        else if (q.t <= 0) { q.t = .78; [0, .15, .31].forEach((o, i) => spil('hest_hov', { x: m.x, z: m.z, om: o + .001, v: 1 - i * .12 })); }
      } else if (m.k === 'natravn') { // jo tættere, jo mere stille bliver alt andet
        trussel = max(trussel, .5 * (1 - s.d / 30)); hush = max(hush, kl(1.15 - s.d / 22)); const sluger = /sug|slug|lygte|sidder/.test(st); if (sluger && !q.sug) spil('sug', m); q.sug = sluger; if (!sluger && q.t <= 0) { q.t = m.g ? .8 : 1.9; spil('vinge_toer', m); }
      } else if (m.k === 'lindorm') { // rumlen stiger, når den vågner; skæl, når ringen lukker
        set.add(m.id); const ring = /ring|kreds|luk/.test(st), vaagen = ring || /sigt|fremad|jag|vaag|angreb|stoed/.test(st) || m.g; q.ton = (q.ton || .75) + ((vaagen ? 1.25 : .8) - (q.ton || .75)) * dt * .8; trussel = max(trussel, (vaagen ? 1 : .4) * (1 - s.d / 40));
        const r = sted(m.x, m.z, 26); loekke('orm' + m.id, 'rumlen', r.g * (vaagen ? 1 : .7), { pan: s.pan * .8, ton: q.ton, bus: 'skygge', tr: .2 }); loekke('skael' + m.id, 'skael', ring ? s.g : 0, { pan: s.pan, f: s.f, bus: 'skygge', tr: .15 });
      } else if (m.k === 'noekken') { set.add(m.id); trussel = max(trussel, .3 * (1 - s.d / 14)); const r = sted(m.x, m.z, 18); hush = max(hush, .25 * r.g); loekke('violin' + m.id, 'violin', /flygt|traet|brudt|bort|lur$/.test(st) ? 0 : r.g * 1.1, { pan: s.pan, f: r.f, bus: 'skygge', tr: .5 }); }
      else if (m.k === 'gravso') { trussel = max(trussel, st === 'jag' ? 1 : .35 * (1 - s.d / 30)); if (m.g && (q.n -= dt) <= 0) { q.n = st === 'jag' ? .24 : .52; spil('klov', m); } const sn = /snoeft|vred/.test(st) || s.d < 7 && st !== 'jag'; if (sn && !q.sn) { spil('gravso', m); q.t = 1.2; } q.sn = sn; if (q.t <= 0) { q.t = st === 'jag' ? 1.1 : 2.4; spil('gravso_aande', m); } }
      else { const d = D[m.k]; if (!d) continue; const jager = !m.tam && d.jag && s.d < 13 && m.g; if (jager) vild = max(vild, (m.k === 'hugorm' || m.k === 'krage' ? .3 : .66) * (1 - s.d / 26)); if (q.t <= 0) { q.t = jager ? 2 + random() * 2.5 : 8 + random() * 16; if (m.tam) { if (random() < .3) spil('tam', { x: m.x, z: m.z, ton: d.ton || 1 }); } else if (s.d < 32) dyrLyd(m, jager ? 'jag' : 'ro', jager ? .9 : .5); } }
    }
    for (const [id, l] of loekker) if (/^(orm|skael|violin)/.test(id) && !set.has(+id.replace(/\D+/, '')) && l.brugt !== uret) loekke(id, '', 0, { bus: 'skygge', tr: .4 });
    for (const [id, q] of dyr) if (q.brugt < uret - 60) dyr.delete(id);
    vild = max(vild, S.trussel || 0); if (max(trussel, vild) > .3) jaget = trussel >= vild; trussel = max(trussel, vild); fare = trussel > fare ? trussel : max(trussel, fare - dt * .09); kvael += (hush - kvael) * min(1, dt * 2.5); const t = nu(); G.daemp.frequency.setTargetAtTime(loft(18000 * .035 ** kvael), t, .15); G.stille.gain.setTargetAtTime(1 - .72 * kvael, t, .15);
  }
  const slagFoer = new Map(), fraBag = new Map();
  /** Hver frame: hug hopper op, når et angreb begynder. Varslet må ikke vente på næste tiendedel. */
  function varsler() {
    for (const m of S.dyr) {
      const h = m.hug || 0, f = slagFoer.get(m.id) ?? h; slagFoer.set(m.id, h); if (h < .3 || h < f + .25) continue; if (fraBag.get(m.id) > nu()) continue; const d = D[m.k], navn = VARSEL[m.k] || d?.hug; if (!navn) continue;
      const s = sted(m.x, m.z); if (s.d > 60) continue; const paaMig = !m.tam && s.d < 20 && (!m.slaa || m.slaa.p === S.p.id), ton = d?.ton || 1;
      spil(navn, paaMig ? { x: m.x, z: m.z, v: 1.35, r: 22, klar: 3000, bus: 'skygge', ton, varsel: 1, m } : { x: m.x, z: m.z, v: .8, ton, m }); if (paaMig) duk(.55, .7);
      if (/^(roever|hoevding)$/.test(m.k)) spil('sving', { x: m.x, z: m.z, om: max(.05, (m.slaa?.t ?? .45) - .1) });
      const q = dyr.get(m.id); if (q) q.t = max(q.t, 1.4); // dyret siger ikke andet lige oven i
    }
    if (slagFoer.size > 200) { const id = new Set(S.dyr.map(m => m.id)); for (const k of slagFoer.keys()) if (!id.has(k)) slagFoer.delete(k); }
  }
  function musikValg() {
    const p = S.p; if (S.slut) return null; const iFare = band.nu() === 'fare' || band.nu() === 'jaget'; if (fare > .55 || iFare && fare > .22) return jaget ? 'jaget' : 'fare'; if (p.zone === 'dyb') return 'dyb'; if (S.togtNu) return 'togt';
    if (S.nat) { if (S.solhverv || S.finale) return 'solhverv'; return hypot(p.x - (S.baal.x || 0), p.z - (S.baal.z || 0)) < 11 && S.baal.b > 0 ? 'baal' : 'nat'; } const l = land(p.x, p.z); return STYKKER[l] ? l : 'skov';
  }
  let ens = null, ensT = 0;
  let fod = 1; const gang = new Map();
  const bund = q => { const l = !q ? 'skov' : q.zone === 'dyb' ? 'sten' : { skov: 'skov', frost: 'sne', aske: 'aske', sump: 'sump' }[land(q.x, q.z)] || 'skov'; return l === 'skov' && S?.vejr === 'sne' ? 'sne' : l; }; // underlaget under en spiller
  function skridt(q, dt, v) { let x = gang.get(q.id ?? 0); if (!x) gang.set(q.id ?? 0, x = { x: q.x, z: q.z, d: 0 }); const d = hypot(q.x - x.x, q.z - x.z); x.x = q.x; x.z = q.z; if (d > 3) return; x.d += d; const fart = d / max(dt, .001); if (fart < .4) return; if (x.d > (fart > 6.4 ? 2.5 : 1.75)) { x.d = 0; const loeb = fart > 6.4; if (q === S.p) { fod = -fod; spil('skridt_' + bund(q), { pan: .14 * fod, v: loeb ? .85 : .55 }); if (loeb || random() < .35) spil('toej', { pan: -.1 * fod, v: loeb ? .3 : .16, om: .05 }); } else spil('skridt_' + bund(q), { x: q.x, z: q.z, v: v * (loeb ? 1.2 : .85) }); } }

  /** Kaldes hver frame. tilstand = {S, M, yaw?}. Uden S spilles forsidens musik. */
  function opdater(dt, t = {}) {
    S = t.S || null; M = t.M || null; blik = t.yaw ?? null; if (!klar()) return; sidstOpd = nu();
    drej(); if (S) { varsler(); skridt(S.p, dt, 1); for (const q of S.spillere || []) if (q !== S.p && q.id !== S.p.id && q.zone === S.p.zone) skridt(q, dt, .7); }
    if ((hvil += dt) < .1) return; dt = min(hvil, .5); hvil = 0; uret++;
    if (S) { stemning(dt); vaesner(dt); } else { loekke('vind1', 'vind', .3, { pan: -.6, tr: 1 }); loekke('baal', 'baal', .45, { tr: 1 }); for (const k of loekker.keys()) if (k !== 'vind1' && k !== 'baal') loekke(k, '', 0); }
    const v = S ? musikValg() : 'tema'; if (v !== ens) { ens = v; ensT = v === 'fare' || v === 'jaget' || !band.nu() ? 0 : 1.2; } if ((ensT -= dt) <= 0 && v !== band.nu()) band.skift(v);
  }
  const saet = (k, v) => { if (typeof k === 'boolean') taendt = k; else if (k in vol) vol[k] = kl(+v); gem(); if (!G) return; const t = nu(), g = (n, x) => n.gain.setTargetAtTime(x, t, .05); g(G.ud, taendt ? vol.alt : 0); g(G.eff, vol.effekter); g(G.bus.skygge, vol.effekter); g(G.ui, vol.effekter * .8); g(G.stem, vol.stemning); g(G.mus, vol.musik); };
  /** Stop alt nu (nyt spil, tilbage til forsiden). */
  function tavs() { if (!A) return; band.skift(null); for (const l of loekker.values()) { l.s.stop(); l.g.disconnect(); } loekker.clear(); for (const e of stemmer) { try { e.s.stop(); } catch { /* allerede slut */ } } stemmer.clear(); dyr.clear(); slagFoer.clear(); fraBag.clear(); fare = 0; kvael = 0; ens = null; }
  return {
    tavs, forbered, start, haendelser, opdater, spil, saet, /** {alt, musik, stemning, effekter} fra 0 til 1 */ styrker: () => ({ ...vol, taendt }), stop: () => A?.suspend?.(), musik: n => band.skift(n), taleGreb: () => band.engang('fortael'),
    // til lyttesiden og test
    _: { band, loekke, aaben: () => { if (!A) nyA(); }, status: () => ({ tilstand: A?.state, ur: nu(), stemmer: stemmer.size, loekker: [...loekker.keys()], musik: band.nu(), fare, kvael, lager: lager.size, optagelser: opt.size }), hentAlt },
  };
}
