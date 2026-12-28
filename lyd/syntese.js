// GLØDEVAGTEN, lydafdelingen: alle lyde skabes her af ren matematik. Ingen lydfiler, ingen samples udefra.
// Filen bruger ikke browseren, så den kan også køre i Node (test og eksport til .wav).
export const SR = 24000;
const TAU = Math.PI * 2, { sin, exp, tanh, abs, max, min, floor, ceil, tan, PI } = Math;

// ---------- værktøj ----------
let frø = 1;
const R = () => { frø = frø + 0x6D2B79F5 | 0; let t = Math.imul(frø ^ frø >>> 15, 1 | frø); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rnd = (a, b) => a + R() * (b - a), hvid = () => R() * 2 - 1;
const lav = (sek, f) => { const n = ceil(sek * SR), b = new Float32Array(n); for (let i = 0; i < n; i++) b[i] = f(i / SR, i); return b; };
const tom = sek => new Float32Array(ceil(sek * SR));
/** Hurtigt anslag, eksponentielt fald. */
const slag = (t, a, d) => t < 0 ? 0 : t < a ? t / a : exp(-(t - a) / d);
/** Kurve gennem punkter [[tid, værdi], ...]. */
const kurve = (t, p) => { if (t <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (t < p[i][0]) { const [a, x] = p[i - 1], [b, y] = p[i], u = (t - a) / (b - a); return x + (y - x) * u * u * (3 - 2 * u); } return p[p.length - 1][1]; };
/** Tilstandsfilter: giver lavpas, båndpas og højpas på én gang. */
function filter() {
  let a = 0, b = 0, lf = -1, g = 0; const o = { lp: 0, bp: 0, hp: 0 };
  o.f = (x, f, q = .7) => { if (f !== lf) { lf = f; g = tan(PI * min(f, SR * .47) / SR); } const k = 1 / q, h = 1 / (1 + g * (g + k)), v3 = x - b, v1 = h * a + g * h * v3, v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; o.lp = v2; o.bp = v1 * k; o.hp = x - k * v1 - v2; return o; };
  return o;
}
const sinus = (p = 0) => f => sin(TAU * (p = (p + f / SR) % 1));
const polyB = (p, d) => p < d ? (p /= d, p + p - p * p - 1) : p > 1 - d ? (p = (p - 1) / d, p * p + p + p + 1) : 0;
const savtak = (p = 0) => f => { const d = f / SR; p = (p + d) % 1; return 2 * p - 1 - polyB(p, d); };
/** Langsom tilfældig bevægelse mellem -1 og 1. */
const vandring = hz => { let a = hvid(), b = hvid(), p = 0; return () => { p += hz / SR; if (p >= 1) { p -= 1; a = b; b = hvid(); } const u = p * p * (3 - 2 * p); return a + (b - a) * u; }; };
/** Læg lyden s ind i b fra tiden t. */
const ind = (b, s, t, g = 1) => { const o = floor(t * SR); for (let i = 0; i < s.length; i++) { const j = i + o; if (j >= 0 && j < b.length) b[j] += s[i] * g; } return b; };
/** Samme, men folder enden om til starten (til løkker). */
const indRundt = (b, s, t, g = 1) => { const o = floor(t * SR); for (let i = 0; i < s.length; i++) b[(i + o) % b.length] += s[i] * g; return b; };
const fade = (b, ud = .01, fra = .001) => { const n = min(b.length, floor(ud * SR)), m = min(b.length, floor(fra * SR)); for (let i = 0; i < n; i++) b[b.length - 1 - i] *= i / n; for (let i = 0; i < m; i++) b[i] *= i / m; return b; };
const top = (b, p) => { let s = 0, m = 0; for (const v of b) s += v; s /= b.length; for (let i = 0; i < b.length; i++) { b[i] -= s; m = max(m, abs(b[i])); } if (m > 0) for (let i = 0; i < b.length; i++) b[i] *= p / m; return b; };
/** Sømløs løkke. f(t) skal være støj eller have hele perioder på L sekunder. */
function loekke(L, f, xf = .5, stoej = true) {
  const b = lav(.3 + xf + L, f), s = floor(.3 * SR), x = floor(xf * SR), n = floor(L * SR), u = new Float32Array(n);
  for (let i = 0; i < n; i++) u[i] = b[s + x + i];
  for (let i = 0; i < x; i++) { const k = i / x, a = stoej ? Math.sqrt(1 - k) : 1 - k, c = stoej ? Math.sqrt(k) : k, j = n - x + i; u[j] = u[j] * a + b[s + i] * c; }
  return u;
}
/** Klang af flere dæmpede toner: [[frekvens, styrke, fald], ...]. */
const klang = (sek, t, a = .001) => { const o = t.map(() => sinus(R())); return lav(sek, x => { let s = 0; for (let i = 0; i < t.length; i++) s += o[i](t[i][0]) * t[i][1] * exp(-x / t[i][2]); return s * min(1, x / a); }); };
/** Kort knæk af filtreret støj. */
const knaek = (f, q, d, g = 1) => { const F = filter(); return lav(d * 6, t => F.f(hvid(), f, q).bp * exp(-t / d) * g); };
const dunk = (f0, f1, fald, d) => { const o = sinus(); return lav(d * 6, t => o(f1 + (f0 - f1) * exp(-t / fald)) * slag(t, .002, d)); };
/** Strengeklang (Karplus-Strong). lys 0..1 */
function streng(f, sek, lys = .5, fald = .996) {
  const n = SR / f, N = floor(n), fr = n - N, d = new Float32Array(N + 2), F = filter(); for (let i = 0; i < d.length; i++) d[i] = F.f(hvid(), 700 + lys * 7000, .6).lp;
  let p = 0, y = 0; const len = d.length;
  return fade(lav(sek, () => { const a = d[p], b = d[(p + 1) % len], v = a * (1 - fr) + b * fr; y = v * (.5 + lys * .4) + y * (.5 - lys * .4); d[p] = y * fald; p = (p + 1) % len; return v; }), sek * .2);
}
/** Strube: dyr og mennesker. tone(t) = grundtone, form = [[frekvens, q, styrke]] eller t => liste. ru = knurren, luft = ånde. */
function strube(sek, tone, form, { ru = 0, ruHz = 28, luft = .1, styrke, dyb = 0, skaev = .015, driv = 1.6 } = {}) {
  const o = savtak(), u = sinus(), r = sinus(), w = vandring(14), w2 = vandring(ruHz * 1.3), F = (typeof form === 'function' ? form(0) : form).map(filter), L = filter();
  return fade(lav(sek, t => {
    const f = tone(t) * (1 + w() * skaev), am = 1 - ru * (.5 + .5 * r(ruHz * (1 + .3 * w2()))) * (.75 + .25 * w2());
    const x = (L.f(o(f), 2600, .6).lp + u(f / 2) * dyb) * am + hvid() * luft, l = typeof form === 'function' ? form(t) : form; let s = 0;
    for (let i = 0; i < l.length; i++) s += F[i].f(x, l[i][0], l[i][1]).bp * l[i][2];
    return tanh(s * driv) * (styrke ? styrke(t) : 1);
  }), .03, .004);
}
/** Overtoner til dybe lyde, så de også kan høres i telefonens lille højttaler. */
const telefon = (b, m, f = 420) => { let p = 1e-6; for (const v of b) p = max(p, abs(v)); const F = filter(), L = filter(); for (let i = 0; i < b.length; i++) b[i] += L.f(F.f(tanh(b[i] / p * 6) * (1 + .4 * b[i] / p), f, .7).hp, f * 4, .7).lp * m * p * min(1, abs(b[i]) / p * 5); return b; };
const af = (...p) => t => kurve(t, p);

// ---------- opskrifter ----------
// navn: [styrke 0..1, antal varianter, (variant) => Float32Array, løkke?]
const O = {};
const ny = (navn, styrke, antal, f, loop = false) => { O[navn] = { styrke, antal, f, loop }; };

// --- redskaber og kamp ---
ny('hug', .85, 4, v => { // økse i træ: skarpt bid, hul stamme, spåner
  const b = tom(.42), f = [186, 205, 172, 220][v];
  ind(b, dunk(f * 1.5, f, .012, .05), 0, 1); ind(b, klang(.3, [[f * 2.31, .5, .035], [f * 4.1, .35, .02], [f * 6.7, .2, .012]]), .002);
  ind(b, knaek(2600, 1.2, .012), 0, 1.3); for (let i = 0; i < 5; i++) ind(b, knaek(rnd(1800, 5200), 3, .004), .05 + R() * .22, rnd(.1, .3)); return b; });
ny('fald', 1, 2, v => { // træ knager, suser og rammer jorden
  const b = tom(2.6), S = filter(), T = 1.45 + v * .15;
  for (let t = 0, d = .13; t < T; t += d, d *= .93) ind(b, klang(.2, [[rnd(280, 420), .6, .03], [rnd(700, 1100), .4, .018]]), t, .25 + t * .2), ind(b, knaek(rnd(1200, 3000), 2, .01), t, .35);
  ind(b, lav(T + .1, t => S.f(hvid(), 500 + 2200 * (t / T) ** 2, .8).bp * (t / T) ** 2 * .55), 0);
  ind(b, dunk(110, 42, .05, .2), T, 1.5); const J = filter(); ind(b, lav(.8, t => J.f(hvid(), 900 * exp(-t * 3) + 150, .6).lp * exp(-t / .16) * 1.6), T);
  for (let i = 0; i < 16; i++) ind(b, knaek(rnd(1500, 5000), 2.5, .006), T + R() * .6, rnd(.1, .35)); return fade(b, .2); });
const svup = (sek, f, q, g = 1) => { const F = filter(); return lav(sek, t => { const u = t / sek; return F.f(hvid(), f * (.5 + 1.4 * sin(PI * u) ** 2), q).bp * sin(PI * u) ** 2 * g; }); };
ny('sving', .4, 3, v => svup([.24, .27, .22][v], [900, 780, 1050][v], 1.6));
ny('sving_glod', .55, 2, () => { const b = svup(.4, 700, 1.3), F = filter(); return ind(b, lav(.4, t => F.f(hvid() * (R() < .1 ? 4 : .4), 2400, .8).bp * sin(PI * t / .4) * .5), 0); });
ny('ram', .8, 3, v => { const b = tom(.3), F = filter(); ind(b, dunk(190 - v * 20, 70, .02, .05), 0, 1.1); return ind(b, lav(.16, t => F.f(hvid(), 1300 - v * 200, .8).lp * exp(-t / .03)), 0, 1); });
ny('ping', .5, 2, v => { const f = 1150 + v * 130; return klang(1.1, [[f, .5, .3], [f * 1.52, .35, .22], [f * 2.63, .25, .12], [f * 3.9, .15, .06]]); });
ny('skud', .6, 2, v => { const b = tom(.45); ind(b, streng(150 + v * 18, .3, .7, .975), 0, 1.4); return ind(b, svup(.28, 2100, 2), .02, .7); });
ny('traef_pil', .6, 2, () => { const b = tom(.25); ind(b, dunk(300, 140, .01, .03), 0); return ind(b, knaek(1900, 2, .01), 0, .8); });
ny('av', .75, 3, v => { // stød og et kort gisp
  const b = tom(.5); ind(b, dunk(130, 60, .02, .07), 0, .9); return ind(b, strube(.3, af([0, 210 + v * 25], [.08, 250 + v * 20], [.3, 130]), [[720, 5, 1], [1250, 6, .6], [2700, 7, .25]], { luft: .5, styrke: t => slag(t, .02, .09) }), .02, .7); });
ny('puf', .5, 1, () => { const F = filter(); return lav(.9, t => F.f(hvid(), 1500 * exp(-t * 4) + 200, .7).lp * slag(t, .02, .2)); });
ny('hak', .7, 3, v => { const b = tom(.35), f = 130 + v * 17; ind(b, dunk(f * 1.6, f, .015, .06), 0, 1); ind(b, klang(.25, [[f * 3.2, .3, .03]]), 0); return ind(b, knaek(1700, 1.4, .015), 0, .9); });
ny('braek', .9, 2, () => { const b = tom(1.1); ind(b, dunk(150, 55, .03, .1), 0, 1.2); for (let i = 0; i < 26; i++) { const t = R() ** 2 * .75; ind(b, klang(.15, [[rnd(250, 900), 1, .025]]), t, rnd(.15, .4)); ind(b, knaek(rnd(900, 4200), 2, rnd(.006, .02)), t, rnd(.3, .9) * (1 - t)); } return b; });
ny('klap', .75, 1, () => { const b = tom(.6); ind(b, klang(.5, [[820, .4, .08], [1710, .4, .06], [2930, .3, .04], [4400, .2, .02]]), .01); ind(b, knaek(3000, 1, .008), 0, 1.5); return ind(b, klang(.3, [[1330, .3, .03]]), .07); });
ny('lygte', .35, 2, v => { const b = tom(.1); ind(b, knaek(2400 + v * 700, 4, .004), 0, 1); return ind(b, knaek(1300, 4, .006), .035, .6); });

// --- ting, bål, menu ---
ny('faa', .42, 3, v => { const f = [523.3, 587.3, 659.3][v], b = tom(.3); ind(b, klang(.28, [[f, .7, .06], [f * 2.76, .2, .025]]), 0); return ind(b, knaek(1100, 1.5, .012), 0, .35); });
ny('spis', .5, 3, () => { const b = tom(.65); for (let i = 0; i < 3; i++) { const t = i * .19 + rnd(0, .03); for (let j = 0; j < 7; j++) ind(b, knaek(rnd(700, 2600), 2, rnd(.004, .012)), t + R() * .07, rnd(.3, 1)); } return b; });
ny('drik', .45, 1, () => { const b = tom(.9); for (let i = 0; i < 3; i++) { const o = sinus(); ind(b, lav(.16, t => o(260 + 900 * t) * slag(t, .02, .04)), i * .25, 1); } return b; });
ny('forbind', .4, 1, () => { const b = tom(.7), F = filter(); return ind(ind(b, lav(.3, t => F.f(hvid(), 2600, 1.2).bp * abs(sin(t * 60)) * sin(PI * t / .3)), 0), svup(.3, 1600, 1), .32, .8); });
ny('kiste', .75, 2, v => { // hængsel, låg og et lille glimt
  const b = tom(1.7), o = savtak(), F = filter(); ind(b, dunk(170, 80, .02, .06), 0, .8); ind(b, lav(.6, t => F.f(o(70 + 50 * sin(t * 5) + 25 * t) > .7 ? 1 : 0, 900 + 500 * t, 4).bp * sin(PI * t / .6)), .08, .7);
  [587.3, 880, 1174.7, 1318.5].forEach((f, i) => ind(b, klang(.8, [[f, .5, .2], [f * 2.76, .1, .06]]), .62 + i * .075 + v * .01, .4)); return b; });
ny('lav', .75, 2, v => { const b = tom(1); [0, .2, .4].forEach((t, i) => { ind(b, klang(.4, [[640 + v * 60 + i * 25, .5, .07], [1720, .35, .05], [3100, .2, .03]]), t, .7 + i * .15); ind(b, knaek(2500, 1, .006), t, .8); }); return b; });
ny('byg', .8, 2, v => { const b = tom(.9); [0, .17, .36].forEach((t, i) => { ind(b, dunk(240 + v * 25, 120 + i * 12, .012, .04), t, 1); ind(b, knaek(1500, 1.2, .01), t, .8); }); return b; });
ny('klik', .35, 2, v => ind(klang(.09, [[740 + v * 90, .7, .014], [1900, .3, .006]]), knaek(2000, 1.5, .003), 0, .5));
ny('aabn', .32, 1, () => { const b = svup(.22, 1300, 1); return ind(b, klang(.2, [[440, .5, .04]]), .1, .5); });
ny('luk', .32, 1, () => { const b = svup(.2, 850, 1); return ind(b, klang(.2, [[330, .5, .04]]), .07, .5); });
ny('fejl', .42, 1, () => { const b = tom(.4); ind(b, klang(.2, [[196, .7, .05], [392, .3, .03]]), 0); return ind(b, klang(.25, [[174.6, .7, .06], [349, .3, .03]]), .12); });
ny('besked', .3, 1, () => klang(.6, [[784, .5, .12], [1568, .15, .05]], .005));
ny('advarsel', .5, 1, () => { const b = tom(1.3); [0, .26].forEach(t => ind(b, klang(1, [[233.1, .6, .22], [247, .45, .2], [699, .12, .06]], .008), t)); return b; });
ny('ild', .8, 2, () => { // brænde på bålet: sus og gnister
  const b = tom(1.7), F = filter(), G = filter(); ind(b, dunk(120, 60, .03, .08), 0, .5); ind(b, lav(1.6, t => (F.f(hvid(), 350 + 900 * slag(t, .12, .25), .7).lp * 1.4 + G.f(hvid(), 2500, .5).bp * .2) * slag(t, .1, .33)), .03, 1);
  for (let i = 0; i < 22; i++) ind(b, knaek(rnd(1500, 6000), 3, rnd(.002, .007)), .05 + R() ** 1.6 * 1.4, rnd(.2, .9)); return b; });
ny('ildud', .9, 1, () => { const b = tom(3.2), F = filter(), o = sinus(); ind(b, lav(2.4, t => F.f(hvid(), 5200 * exp(-t * 1.6) + 300, .7).bp * slag(t, .02, .6)), 0, .9); return ind(b, lav(3, t => o(110 - 22 * t) * slag(t, .15, .9)), .15, .7); });

// --- dyr ---
ny('ulv_hyl', .8, 3, v => { const h = [410, 365, 450][v], o = sinus(), o2 = sinus(), F = filter(), w = vandring(5); // hyl stiger, holder og falder
  return fade(lav(3.6, t => { const f = kurve(t, [[0, h * .62], [.5, h], [1.4, h * (1.04 - v * .03)], [2.6, h * .97], [3.5, h * .7]]) * (1 + .006 * w() + .005 * sin(t * 31)); const p = o(f), q = o2(f * 2); return (p + q * .3 + p * p * .22 + F.f(hvid(), f * 2, 3).bp * .12) * kurve(t, [[0, 0], [.35, .7], [1.2, 1], [2.6, .8], [3.6, 0]]); }), .1); });
ny('ulv_knur', .65, 2, v => strube(1.2, af([0, 74 + v * 8], [.6, 92 + v * 8], [1.2, 68]), [[420, 3, 1], [900, 4, .7], [2300, 4, .25]], { ru: .8, ruHz: 31, luft: .25, styrke: af([0, 0], [.2, 1], [.9, .8], [1.2, 0]) }));
ny('ulv_bid', .8, 3, v => { const b = strube(.34, af([0, 190 + v * 25], [.06, 260], [.34, 120]), [[620, 3, 1], [1400, 4, .8], [2600, 4, .4]], { ru: .7, ruHz: 45, luft: .35, styrke: t => slag(t, .02, .1) }); return ind(b, knaek(2600, 2, .006), .13, 1); });
ny('hare_pib', .45, 2, v => { const o = sinus(); return lav(.2, t => o(1900 + v * 250 + 700 * sin(PI * t / .2)) * sin(PI * t / .2) ** 2); });
ny('raev', .5, 2, v => strube(.38, af([0, 620], [.1, 900 + v * 80], [.38, 520]), [[1300, 3, 1], [2700, 4, .6]], { ru: .4, ruHz: 60, luft: .3, styrke: t => slag(t, .03, .11) }));
ny('okse', .95, 2, v => strube(2.2, af([0, 62], [.6, 84 + v * 6], [2.2, 52]), t => [[260 + 130 * sin(PI * t / 2.2), 3, 1.3], [640, 3, .6]], { ru: .35, ruHz: 19, luft: .18, dyb: .9, styrke: af([0, 0], [.3, 1], [1.5, .8], [2.2, 0]) }));
const raab = (h, a, b2, sek = .6) => strube(sek, af([0, h * .85], [.1, h * 1.2], [sek * .6, h * 1.05], [sek, h * .7]), t => [[a[0] + (b2[0] - a[0]) * min(1, t / .25), 5, 1.2], [a[1] + (b2[1] - a[1]) * min(1, t / .25), 6, .8], [2500, 7, .35]], { ru: .3, ruHz: 40, luft: .2, styrke: af([0, 0], [.05, 1], [sek * .6, .85], [sek, 0]) });
ny('roever', .7, 3, v => raab([135, 160, 120][v], [[420, 900], [650, 1700], [500, 1000]][v], [[750, 1200], [400, 2100], [330, 780]][v]));
ny('hoevding', .9, 2, v => raab(88 + v * 10, [380, 800], [700, 1100], 1.1));
ny('tam', .5, 2, v => strube(.45, af([0, 330 + v * 40], [.18, 480], [.45, 400]), [[800, 4, 1], [1900, 5, .4]], { luft: .12, styrke: af([0, 0], [.08, 1], [.45, 0]) }));

// --- skyggerne ---
ny('hest', .95, 2, v => { // Helhesten har tre ben: tre slag og et tomrum, hvor det fjerde skulle være
  const b = tom(2.5); for (let g = 0; g < 3; g++) [0, .15, .31].forEach((t, i) => { const T = g * .74 + t; ind(b, dunk(150 - i * 18, 52, .02, .085), T, 1 - i * .12 + g * .1); ind(b, klang(.2, [[610 + v * 30 + i * 70, .75, .035], [1390 + i * 90, .35, .016]]), T); ind(b, knaek(1300, 1, .012), T, 1.3); }); return b; });
ny('hest_hov', .6, 3, v => { const b = tom(.4); ind(b, dunk(140 - v * 18, 50, .02, .08), 0, 1); ind(b, klang(.2, [[600 + v * 75, .75, .035], [1380 + v * 90, .35, .016]]), 0); return ind(b, knaek(1300, 1, .012), 0, 1.3); });
ny('hest_hvin', 1, 2, v => { const a = strube(1.8, t => kurve(t, [[0, 520], [.25, 1050 + v * 90], [.9, 760], [1.8, 260]]) * (1 + .09 * sin(TAU * 13 * t)), t => [[1100, 2, 1], [2300 - 500 * t, 3, .9], [3600, 4, .4]], { ru: .5, ruHz: 52, luft: .4, styrke: af([0, 0], [.1, 1], [1, .8], [1.8, 0]) }); return ind(a, strube(1.8, af([0, 65], [.3, 82], [1.8, 41]), [[300, 2, 1], [700, 3, .5]], { ru: .8, luft: .3, styrke: af([0, 0], [.2, 1], [1.8, 0]) }), 0, .9); });
ny('ravn', .95, 2, v => { // Natravnen: hæst kald, der knækker ned under det hørbare
  const b = tom(2.4); [0, .62].forEach((T, i) => ind(b, strube(.75, af([0, 300 - i * 50], [.1, 390 - i * 60 + v * 20], [.75, 140]), [[950, 3, 1.1], [1750, 3, .9], [3100, 4, .4]], { ru: .95, ruHz: 38, luft: .6, dyb: .5, styrke: af([0, 0], [.04, 1], [.45, .8], [.75, 0]) }), T, 1 - i * .15)); const o = sinus(); return ind(b, lav(1.6, t => o(72 - 20 * t) * slag(t, .1, .5)), .7, .7); });
ny('vinge', .55, 2, v => { const F = filter(); return lav(.42, t => F.f(hvid(), 260 + 380 * sin(PI * t / .42) + v * 40, .9).lp * max(0, sin(PI * t / .42)) ** 1.5); });
ny('brum', 1, 1, () => { // Lindormen under jorden
  const F = filter(), G = filter(), o = sinus(), w = vandring(7), b = lav(3.4, t => (F.f(hvid(), 95, .9).lp * 3.2 + o(38 + 6 * w()) * .7 + G.f(hvid(), 420, .8).bp * .25 * (.5 + .5 * w())) * (.75 + .25 * w()) * kurve(t, [[0, 0], [.7, 1], [2.3, .9], [3.4, 0]])); for (let i = 0; i < 18; i++) ind(b, knaek(rnd(300, 1400), 2, .012), rnd(.3, 3), rnd(.3, 1)); return telefon(b, .35, 300); });
ny('orm_hvaes', 1, 2, v => { const F = filter(), G = filter(), w = vandring(24), b = lav(1.5, t => (F.f(hvid(), 2600 - 900 * t + v * 200, 1.4).bp + G.f(hvid(), 5200, 1).bp * .5) * (.6 + .4 * w()) * kurve(t, [[0, 0], [.12, 1], [.8, .7], [1.5, 0]])); return ind(b, strube(1.4, af([0, 48], [.3, 66], [1.4, 38]), [[240, 2, 1.2], [560, 3, .6]], { ru: .7, ruHz: 21, luft: .2, dyb: .8, styrke: af([0, 0], [.1, 1], [1.4, 0]) }), 0, 1); });
ny('violin', .6, 1, () => { // Nøkkens lokkemelodi: smuk, langsom og med medklingende strenge. Kører som løkke fra vandet.
  const m = [[0, 69, 1.4], [1.4, 74, .7], [2.1, 77, 1.5], [3.6, 76, .5], [4.1, 74, .5], [4.6, 73, 1.6], [6.4, 69, .6], [7, 70, .6], [7.6, 74, 1.3], [8.9, 72, .5], [9.4, 70, .5], [9.9, 69, 1.7], [11.8, 65, .7], [12.5, 64, .7], [13.2, 62, 2.3]], b = tom(16), hz = n => 440 * 2 ** ((n - 69) / 12);
  for (const [T, n, d] of m) { const o = savtak(R()), A = filter(), B = filter(), C = filter(), f = hz(n), L = d + .35, w = vandring(3);
    indRundt(b, lav(L, t => { const h = f * (1 - .035 * exp(-t / .05)) * (1 + .0065 * min(1, t / .4) * sin(TAU * 5.4 * t) + .002 * w()), x = o(h) + hvid() * .07; return (A.f(x, 520, 1.6).bp + B.f(x, 1250, 2.2).bp * .75 + C.f(x, 2900, 2.5).bp * .28) * min(1, t / .11) * min(1, (L - t) / .35) * (.75 + .25 * sin(PI * t / L)); }), T);
    indRundt(b, streng(f, 2.6, .25, .996), T, .16); indRundt(b, streng(f * 1.5, 2.2, .2, .995), T + .02, .07); }
  return b; }, true);
ny('plask', .75, 2, v => { const b = tom(1.3), F = filter(); ind(b, dunk(170, 65, .04, .09), 0, .8); ind(b, lav(1, t => F.f(hvid(), 2800 * exp(-t * 3) + 500, .7).lp * slag(t, .015, .17)), 0, 1); for (let i = 0; i < 11 + v * 4; i++) { const o = sinus(), f = rnd(420, 1300); ind(b, lav(.07, t => o(f + f * 5 * t) * slag(t, .004, .015)), .1 + R() * .9, rnd(.08, .3)); } return b; });
ny('gravso', .9, 2, v => { const b = tom(1.4); [0, .33, .62].forEach((T, i) => ind(b, strube(.34, af([0, 72 + v * 9], [.08, 105], [.34, 60]), [[330, 3, 1.2], [820, 4, .7], [1700, 4, .3]], { ru: .85, ruHz: 27, luft: .5, dyb: .5, styrke: t => slag(t, .03, .12) }), T, 1 - i * .12)); return b; });
ny('gravso_hvin', 1, 1, () => { const s = strube(1.7, t => kurve(t, [[0, 300], [.2, 980], [.8, 820], [1.7, 300]]) * (1 + .05 * sin(t * 97)), [[1250, 2, 1], [2450, 3, .9], [3900, 4, .4]], { ru: .75, ruHz: 58, luft: .5, dyb: .4, styrke: af([0, 0], [.07, 1], [1, .85], [1.7, 0]) }); const o = sinus(); return ind(s, lav(1.6, t => o(55) * slag(t, .05, .5)), 0, .7); });
ny('hvisken', .5, 3, v => { const F = [filter(), filter(), filter()], g = [3.1, 4.2, 3.6][v]; return fade(lav(1.7, t => { const s = .5 + .5 * sin(t * g * 2.7 + sin(t * 7) * 1.4), x = hvid(); return (F[0].f(x, 500 + 500 * s, 5).bp + F[1].f(x, 1400 + 900 * (1 - s), 6).bp * .8 + F[2].f(x, 3600, 3).bp * .3 * s) * max(0, sin(t * g * PI)) ** .6 * sin(PI * t / 1.7); }), .1); });
ny('hjerte', .8, 1, () => { const b = tom(.6); ind(b, dunk(82, 44, .03, .07), 0, 1); return telefon(ind(b, dunk(70, 40, .03, .06), .2, .7), .5, 260); });

// Regler man kan høre (fra Spildesign)
ny('snus', .6, 3, v => { const b = tom(1.15); for (let i = 0; i < 3 + v % 2; i++) { const F = filter(), G = filter(); ind(b, lav(.15, t => (F.f(hvid(), 900 + 3200 * t, 2).bp + G.f(hvid(), 2600, 1.2).bp * .4) * sin(PI * t / .15) ** 2), i * .23 + (i > 1 ? .12 : 0), .7 + i * .1); } return b; });
ny('gumle', .6, 2, () => { const b = tom(1.7); for (let i = 0; i < 4; i++) { const T = i * .4; for (let j = 0; j < 16; j++) ind(b, knaek(rnd(600, 2300), 2.2, rnd(.005, .014)), T + R() * .19, rnd(.25, .9)); ind(b, dunk(130, 90, .02, .025), T + .2, .5); } return b; });
ny('vinge_toer', .7, 3, v => { const b = tom(.4), F = filter(); ind(b, lav(.3, t => F.f(hvid(), 480 + 900 * sin(PI * t / .3), 1.3).bp * sin(PI * t / .3) ** 2), 0, .8); for (let i = 0; i < 9; i++) ind(b, knaek(rnd(1300, 3300), 3.5, .005), .06 + i * .017 + v * .004, .9 - i * .07); return b; });
ny('sug', .9, 1, () => { const F = filter(), G = filter(), o = sinus(), b = lav(2.4, t => { const u = t / 2.4; return (F.f(hvid(), 3800 * (1 - u) ** 2 + 180, 2.4).bp + G.f(hvid(), 900 * (1 - u) + 90, 3).bp + o(150 - 95 * u) * .22) * u ** 1.4 * (u > .97 ? (1 - u) / .03 : 1); }); return b; });
ny('rumlen', .8, 1, () => { const F = filter(), G = filter(), w = vandring(5), o = sinus(), L = 6, b = loekke(L, t => F.f(hvid(), 90, 1).lp * 3 + G.f(hvid(), 330, .9).bp * .5 * (.6 + .4 * w()) + o(41) * .4 * (.7 + .3 * sin(TAU * t / 3)), .8, false); for (let i = 0; i < 22; i++) indRundt(b, knaek(rnd(500, 1900), 2, .01), R() * L, rnd(.4, 1.3)); return telefon(b, .35, 300); }, true);
ny('skael', .7, 1, () => { const F = filter(), G = filter(), L = 5; return loekke(L, t => { const p = (t * 9) % 1; return (F.f(hvid(), 1900 + 700 * sin(TAU * t / 2.5), 2).bp + G.f(hvid(), 4300, 1.5).bp * .5) * (.25 + .75 * exp(-p * 5)) * (.7 + .3 * sin(TAU * t / 1.25)); }, .3); }, true);
ny('gravso_aande', .75, 2, v => { const b = tom(1.9), F = filter(), G = filter(); ind(b, lav(.7, t => F.f(hvid(), 520 + v * 60, 1.8).bp * sin(PI * t / .7) ** 1.0), 0, .7); ind(b, strube(.95, af([0, 58], [.3, 66 + v * 5], [.95, 46]), [[300, 2.5, 1], [760, 3, .6]], { ru: .9, ruHz: 23, luft: 1.1, styrke: af([0, 0], [.15, 1], [.95, 0]) }), .82, .9); return b; });
ny('klov', .55, 3, v => { const b = tom(.6); ind(b, dunk(230 + v * 20, 120, .01, .025), 0, .7); ind(b, klang(.15, [[980 + v * 90, .8, .014], [2150, .4, .008]]), 0); ind(b, knaek(1900 + v * 200, 2, .007), 0, 1.4); return ind(b, knaek(1600, 2, .007), .13, .6); });
ny('lur', .95, 1, () => { const T = [[0, 110, .5], [.5, 165, .5], [1, 220, 1.7]], b = tom(3.6), o = savtak(), o2 = savtak(.5), F = filter(), E = kurve; let f = 110; const s = lav(3, t => { let g = 110; for (const [a, h] of T) if (t >= a) g = h; f += (g - f) * .0016; const e = E(t, [[0, 0], [.12, 1], [.46, .75], [.56, 1], [.96, .75], [1.08, 1], [2.3, .85], [2.9, 0]]), v = 1 + .004 * sin(t * 30) * min(1, t); return tanh(F.f(o(f * v) + o2(f * v * 1.0025) * .6, 500 + 1500 * e, 1.2).lp * 1.5) * e; }); ind(b, s, 0); ind(b, s, .28, .2); return ind(b, s, .52, .1); });
ny('benfloejte', .7, 3, v => { const m = [[[2100, .16], [2480, .3]], [[2480, .13], [2100, .13], [2480, .34]], [[1870, .4]]][v], b = tom(1.1); let T = 0; for (const [f, d] of m) { const o = sinus(), p = sinus(), F = filter(); ind(b, lav(d, t => (o(f * (1 + .012 * sin(t * 90) - .05 * exp(-t / .02))) + p(f * 2.01) * .18 + F.f(hvid(), f, 5).bp * .5) * min(1, t / .015) * min(1, (d - t) / .03)), T); T += d + .05; } return b; });
ny('sten1', .8, 1, () => klang(2.6, [[196, .7, .7], [392, .5, .6], [588, .32, .45], [394, .3, .6], [784, .14, .3]], .02));                       // dyb og rund
ny('sten2', .75, 1, () => { const o = sinus(), p = sinus(); return lav(2.4, t => (o(293.66) + p(880.9) * .35) * (.65 + .35 * sin(TAU * 7 * t)) * slag(t, .03, .6)); }); // bævende
ny('sten3', .7, 1, () => streng(440, 2.4, .8, .998));                                                                          // strengeagtig
ny('sten4', .65, 1, () => klang(2.6, [[783.99, .6, .7], [2163, .25, .4], [4240, .12, .2]], .002));                              // lys klokke
ny('vildsvin', .85, 3, v => { const b = tom(.9); for (let i = 0; i < 2 + v % 2; i++) ind(b, strube(.24, af([0, 92 + v * 10], [.05, 150], [.24, 80]), [[480, 3, 1.1], [1150, 4, .8], [2300, 4, .4]], { ru: .7, ruHz: 40, luft: .35, styrke: t => slag(t, .015, .08) }), i * .26, 1 - i * .15); return b; });
ny('los', .8, 2, v => { const h = strube(1.3, af([0, 300], [.25, 540 + v * 50], [.7, 470], [1.3, 250]), t => [[700 + 700 * sin(PI * t / 1.3), 3, 1.1], [2100, 4, .7]], { ru: .55, ruHz: 47, luft: .3, styrke: af([0, 0], [.12, 1], [.8, .8], [1.3, 0]) }); return h; });
ny('hugorm', .6, 2, () => { const F = filter(); return lav(1.1, t => F.f(hvid(), 6400 - 1400 * t, 1.1).bp * kurve(t, [[0, 0], [.07, 1], [.6, .75], [1.1, 0]])); });
ny('krage', .55, 3, v => { const b = tom(1.3); for (let i = 0; i < 2 + v % 2; i++) ind(b, strube(.27, af([0, 430 + v * 25], [.05, 520 + v * 25], [.27, 400]), [[1150, 3, 1.1], [1900, 4, .8], [3300, 4, .4]], { ru: .75, ruHz: 72, luft: .4, styrke: af([0, 0], [.02, 1], [.18, .9], [.27, 0]) }), i * .4, 1); return b; });
ny('ged', .6, 2, v => strube(.8, t => (380 + v * 60) * (1 + .07 * sin(TAU * 9 * t)), [[780, 4, 1.1], [1800, 5, .7], [2800, 5, .3]], { ru: .35, ruHz: 18, luft: .12, styrke: af([0, 0], [.05, 1], [.55, .8], [.8, 0]) }));
ny('lygtemaend', .4, 3, v => { const b = tom(2.6); [[86, 90, 93], [93, 89, 86], [84, 91, 88]][v].forEach((n, i) => { const o = sinus(), f = 440 * 2 ** ((n - 69) / 12); ind(b, lav(1.8, t => o(f * (1 + .012 * sin(t * 11))) * slag(t, .12, .4)), i * .3); }); return b; });
ny('doedemarch', .6, 1, () => { const L = 8, b = tom(L); for (let i = 0; i < 8; i++) { indRundt(b, telefon(dunk(88, 48, .03, .12), .5, 260), i, i % 2 ? .6 : 1); const F = filter(); indRundt(b, lav(.4, t => F.f(hvid(), 800, .8).lp * sin(PI * t / .4) ** 2), i + .08, .3); } const o = savtak(), p = savtak(.4), F = filter(), G = filter(), l = loekke(L, t => { const x = o(73.5) + p(87.25) * .7; return (F.f(x, 420, 5).bp + G.f(x, 900, 6).bp * .4) * (.6 + .4 * sin(TAU * t / 4)); }, .4, false); return ind(b, l, 0, .5); }, true);

// --- skridt ---
ny('skridt_skov', .3, 4, () => { const b = tom(.22), F = filter(); ind(b, lav(.18, t => F.f(hvid(), 520, .8).lp * slag(t, .01, .035)), 0, 1.2); for (let i = 0; i < 4; i++) ind(b, knaek(rnd(1500, 4500), 2, .004), R() * .1, rnd(.1, .35)); return b; });
ny('skridt_sne', .32, 4, () => { const b = tom(.28), F = filter(); return ind(b, lav(.24, t => F.f(R() < .3 ? hvid() * 2 : 0, 1500 + 900 * t * 4, 1).bp * sin(PI * t / .24)), 0); });
ny('skridt_aske', .28, 4, () => { const F = filter(); return lav(.2, t => F.f(R() < .5 ? hvid() : 0, 2300 - 5000 * t, .7).lp * slag(t, .015, .045)); });
ny('skridt_sump', .34, 4, () => { const b = tom(.32), F = filter(), o = sinus(), f = rnd(180, 260); ind(b, lav(.2, t => F.f(hvid(), 900, 1).lp * slag(t, .02, .04)), 0, .8); return ind(b, lav(.12, t => o(f + 1500 * t) * slag(t, .02, .025)), .08, .5); });
ny('skridt_sten', .32, 4, () => { const b = tom(.25); ind(b, dunk(210, 110, .01, .025), 0, .8); return ind(b, knaek(rnd(1800, 2600), 1.5, .008), 0, .6); });

// --- vejr og verden ---
ny('lyn', 1, 2, v => { const b = tom(4.5), F = filter(), G = filter(), w = vandring(6), w2 = vandring(2.2); ind(b, lav(.5, t => G.f(hvid(), 3800 * exp(-t * 6) + 300, .6).lp * exp(-t / .09)), v * .12, 1.6); return fade(ind(b, lav(4.3, t => F.f(hvid(), 170 + 260 * exp(-t * 1.4), .7).lp * 2.8 * (.55 + .45 * w()) * (.7 + .3 * w2()) * slag(t, .06, 1.2)), .1 + v * .1), .4); });
ny('meteor', 1, 1, () => { const b = tom(3.2), F = filter(), o = sinus(), G = filter(); ind(b, lav(1.2, t => F.f(hvid(), 3200 - 2100 * t, 1.6).bp * (t / 1.2) ** 2 + o(1500 - 900 * t) * .12 * t), 0, 1); ind(b, dunk(95, 34, .08, .4), 1.2, 1.7); ind(b, lav(1.9, t => G.f(hvid(), 1500 * exp(-t * 4) + 160, .6).lp * slag(t, .005, .4)), 1.2, 1.6); return fade(b, .2); });
ny('fugl', .32, 6, v => { // seks forskellige små fraser
  const o = sinus(), fr = [[[3100, 3700, .09], [3500, 3000, .12], [3100, 3700, .09]], [[2500, 2450, .22], [2100, 2050, .3]], [[4200, 3600, .05], [4200, 3600, .05], [4200, 3600, .05], [4600, 3900, .07]], [[1900, 2600, .16], [2600, 2200, .2], [2900, 2850, .28]], [[3300, 3900, .06], [3900, 3300, .06], [3300, 3900, .06], [3900, 3300, .06], [2800, 2600, .16]], [[1500, 1480, .13], [1500, 1480, .13], [1200, 1180, .34]]][v];
  const b = tom(1.5); let t0 = 0; for (const [a, c, d] of fr) { ind(b, lav(d, t => o(a + (c - a) * t / d + 60 * sin(t * 170)) * max(0, sin(PI * t / d)) ** .8), t0, 1); t0 += d + .07; } return b; });
ny('ugle', .5, 2, v => { const b = tom(2.4); (v ? [[0, .22], [.4, .2], [.72, .75]] : [[0, .5], [.95, .18], [1.2, .8]]).forEach(([T, d]) => { const o = sinus(), F = filter(); ind(b, lav(d, t => (o((v ? 335 : 372) * (1 + .05 * sin(PI * t / d))) + F.f(hvid(), 500, 4).bp * .15) * max(0, sin(PI * t / d)) ** .7), T); }); return b; });
ny('gren', .5, 3, () => { const b = tom(.5); for (let i = 0; i < 3; i++) { const t = i ? R() * .3 : 0; ind(b, knaek(rnd(1300, 2800), 2, .008), t, 1 - i * .3); ind(b, klang(.1, [[rnd(400, 800), 1, .015]]), t, .5); } return b; });
ny('knirk', .4, 3, v => { const F = filter(), G = filter(), w = vandring(4); let p = 0; return fade(lav(1.5, t => { p += (28 + 26 * sin(t * 2.4 + v) + 12 * w()) / SR; let x = 0; if (p >= 1) { p -= 1; x = 9; } return (F.f(x, 620 + v * 130, 9).bp + G.f(x, 1450, 8).bp * .6) * sin(PI * t / 1.5); }), .1); });
ny('dryp', .4, 3, v => { const o = sinus(); return lav(.35, t => o(900 + v * 170 + 2600 * t) * slag(t, .003, .035)); });
ny('kast', .5, 1, () => { const b = svup(.4, 1500, 2), o = sinus(); const c = tom(1); ind(c, b, 0, .8); return ind(c, lav(.2, t => o(480 + 1400 * t) * slag(t, .004, .04)), .7, .6); });
ny('bid', .55, 1, () => { const b = tom(.7); [0, .16, .3].forEach((T, i) => { const o = sinus(); ind(b, lav(.15, t => o(420 + i * 90 + 1500 * t) * slag(t, .004, .03)), T); }); return b; });
ny('skrig', .5, 2, v => { const o = sinus(), F = filter(), w = vandring(6); return fade(lav(2.3, t => { const f = kurve(t, [[0, 480], [.4, 860 + v * 60], [1.1, 790], [2.3, 420]]) * (1 + .015 * w()); return (o(f) * .5 + F.f(hvid(), f * 1.5, 6).bp) * kurve(t, [[0, 0], [.3, 1], [2.3, 0]]); }), .1); });

// --- løkker ---
ny('vind', .5, 1, () => { const F = filter(), G = filter(), a = vandring(.5), c = vandring(.23); return loekke(12, () => { const s = .5 + .5 * c(), n = hvid(); return F.f(n, 260 + 260 * s + 90 * a(), 1.1).bp * (.45 + .75 * s) + G.f(n, 900 + 500 * a(), 2.5).bp * .12 * s; }, 1); }, true);
ny('loev', .4, 1, () => { const F = filter(), a = vandring(.7), c = vandring(3); return loekke(9, () => F.f(hvid(), 3400, .6).bp * max(.08, .4 + .5 * a() + .15 * c()), 1); }, true);
ny('insekter', .28, 1, () => { const o = sinus(), p = sinus(), L = 8; return loekke(L, t => { const a = max(0, sin(TAU * 21 * t)) ** 2 * (sin(TAU * t / 2) > .1 ? 1 : .05), b = max(0, sin(TAU * 34 * t + 1)) ** 3 * (sin(TAU * t / 1.6 + 2) > .35 ? 1 : 0); return o(4300) * a * .7 + p(5150) * b * .4; }, .3, false); }, true);
ny('regn', .5, 1, () => { const F = filter(), G = filter(), L = 8, b = loekke(L, () => F.f(hvid(), 4200, .5).lp * .28 + G.f(hvid(), 1100, .7).bp * .12, 1); for (let i = 0; i < 520; i++) indRundt(b, knaek(rnd(1400, 6500), 4, rnd(.002, .006)), R() * L, rnd(.1, .55)); return b; }, true);
ny('snestorm', .6, 1, () => { const F = filter(), G = filter(), a = vandring(.6), c = vandring(1.7); return loekke(11, () => { const n = hvid(), s = .5 + .5 * a(); return F.f(n, 480 + 500 * s, 3.2).bp * (.35 + .8 * s) + G.f(n, 1450 + 700 * s + 160 * c(), 6).bp * .3 * s; }, 1); }, true);
ny('baal', .55, 1, () => { const F = filter(), G = filter(), a = vandring(4), L = 9, b = loekke(L, () => F.f(hvid(), 190, .8).lp * (.9 + .4 * a()) + G.f(hvid(), 900, .6).bp * .1, 1); for (let i = 0; i < 75; i++) indRundt(b, knaek(rnd(1100, 5500), rnd(2, 5), rnd(.002, .009)), R() * L, R() ** 2.5 * 1.7 + .08); for (let i = 0; i < 6; i++) { const t = R() * L; for (let j = 0; j < 9; j++) indRundt(b, knaek(rnd(1800, 5000), 3, .003), t + R() * .16, rnd(.15, .6)); } return b; }, true);
ny('sump', .4, 1, () => { const L = 10, F = filter(), b = loekke(L, () => F.f(hvid(), 300, .7).lp * .1, 1); for (let i = 0; i < 34; i++) { const o = sinus(), f = rnd(130, 420), d = rnd(.04, .12); indRundt(b, lav(d * 3, t => o(f + f * 3 * t) * slag(t, .01, d * .5)), R() * L, rnd(.15, .6)); } for (let i = 0; i < 9; i++) indRundt(b, strube(.4, af([0, rnd(120, 170)], [.4, 130]), [[700, 5, 1], [1600, 6, .4]], { ru: .95, ruHz: 42, luft: .05, styrke: t => sin(PI * t / .4) }), R() * L, rnd(.06, .16)); return b; }, true);
ny('aske', .45, 1, () => { const F = filter(), G = filter(), a = vandring(1.2), L = 10, b = loekke(L, () => F.f(hvid(), 82, 1).lp * (1.4 + .8 * a()) + G.f(hvid(), 5200, .7).bp * .035, 1); for (let i = 0; i < 26; i++) indRundt(b, knaek(rnd(2200, 6500), 4, .003), R() * L, rnd(.05, .3)); return b; }, true);
ny('soe', .35, 1, () => { const F = filter(), L = 8; return loekke(L, t => F.f(hvid(), 700 + 350 * sin(TAU * t / 4), .8).lp * (.25 + .75 * max(0, sin(TAU * t / 4)) ** 2 + .3 * max(0, sin(TAU * t / 2.667 + 1)) ** 2), .8); }, true);
ny('dyb', .55, 1, () => { const F = filter(), o = sinus(), p = sinus(), q = sinus(), a = vandring(.4), L = 12, b = loekke(L, t => F.f(hvid(), 140 + 60 * a(), 2).bp * 1.1 + o(49) * .35 * (.7 + .3 * sin(TAU * t / 6)) + p(52) * .22 + q(73.5) * .1 * (.5 + .5 * sin(TAU * t / 4)), 1, false); for (let i = 0; i < 7; i++) { const s = sinus(), f = rnd(800, 1500), T = R() * L; for (let e = 0; e < 4; e++) indRundt(b, lav(.12, t => s(f + 2400 * t) * slag(t, .003, .02)), T + e * .23, .35 * .5 ** e); } return b; }, true);

// --- instrumenter til musikken (grundtone står i musik.js) ---
ny('i_lyre', .8, 1, () => { const b = streng(146.83, 3.2, .42, .9965); return ind(b, streng(293.9, 2.2, .3, .994), .002, .3); });          // D3
ny('i_lyre_h', .7, 1, () => streng(440, 2.2, .4, .9975));                                                                                  // A4
ny('i_stryger', .6, 1, () => { const L = 4, o = savtak(), o2 = savtak(.4), A = filter(), B = filter(), C = filter(); return loekke(L, t => { const v = 1 + .0045 * sin(TAU * 5 * t), x = o(147 * v) + .7 * o2(147.25 * v) + hvid() * .05; return A.f(x, 380, 1.6).bp + B.f(x, 820, 2.4).bp * .6 + C.f(x, 2100, 2.5).bp * .18; }, .5, false); }, true); // D3
ny('i_bas', .8, 1, () => { const L = 4, o = savtak(), s = sinus(), F = filter(); return loekke(L, t => F.f(o(36.75), 330 + 110 * sin(TAU * t / 4), 1).lp + s(36.75) * .25, .5, false); }, true); // D1
ny('i_floejte', .55, 1, () => { const L = 4, o = sinus(), p = sinus(), q = sinus(), F = filter(); return loekke(L, t => { const v = 1 + .005 * sin(TAU * 4.75 * t); return (o(587.25 * v) + p(1174.5 * v) * .16 + q(1761.75 * v) * .07) * (1 + .08 * sin(TAU * 4.75 * t)) + F.f(hvid(), 1200, 1.4).bp * .16; }, .4, false); }, true); // D5
ny('i_kor', .6, 1, () => { const L = 4, st = [146.75, 147, 147.5, 293.5].map((f, i) => ({ f, o: savtak(i * .27), r: [4.5, 5.25, 5.75, 5][i] })), F = [filter(), filter(), filter()]; return loekke(L, t => { let x = hvid() * .08; for (const s of st) x += s.o(s.f * (1 + .006 * sin(TAU * s.r * t))); return F[0].f(x, 460, 4).bp + F[1].f(x, 800, 5).bp * .6 + F[2].f(x, 2500, 6).bp * .1; }, .5, false); }, true); // D3
ny('i_horn', .75, 1, () => { const L = 3, o = savtak(), o2 = savtak(.5), F = filter(), G = filter(); return loekke(L, t => { const v = 1 + .004 * sin(TAU * 5 * t); return tanh(F.f(o(110 * v) + o2(110.333 * v) * .8, 900, 1.4).lp * 1.4 + G.f(hvid(), 500, 1).bp * .06); }, .4, false); }, true); // A2
ny('i_klokke', .5, 1, () => klang(3.2, [[587.33, .6, .9], [1187, .25, .6], [1621, .18, .35], [2790, .1, .18], [589.5, .3, .8]], .002)); // D5
ny('i_stor', .95, 2, v => { const b = tom(1.3), F = filter(); ind(b, dunk(118 - v * 8, 47, .035, .26), 0, 1.3); return telefon(ind(b, lav(.2, t => F.f(hvid(), 900, .7).lp * exp(-t / .02)), 0, 1.1), .3, 260); });
ny('i_ramme', .6, 3, v => { const b = tom(.5), F = filter(); ind(b, dunk(240 + v * 12, 165, .015, .09), 0, .9); return ind(b, lav(.15, t => F.f(hvid(), 2300, .9).bp * exp(-t / .018)), 0, .7); });
ny('i_rasle', .35, 2, () => { const F = filter(); return lav(.16, t => F.f(hvid(), 5200, 1).bp * slag(t, .02, .03)); });

// --- signaler: korte musikstykker i ét ---
const spil = (sek, toner, f) => { const b = tom(sek); for (const [t, m, g = 1] of toner) ind(b, f(440 * 2 ** ((m - 69) / 12)), t, g); return b; };
const lyre = d => f => streng(f, d, .45, .9965), glas = d => f => klang(d, [[f, .6, d * .28], [f * 2.02, .2, d * .15], [f * 2.76, .12, d * .07]], .002);
const hornT = (sek, f0) => strube(sek, t => f0 * (kurve(t, [[0, .94], [.18, 1], [sek, .985]])), [[f0 * 2.2, 1.6, 1], [f0 * 5, 2, .7], [f0 * 10, 2, .3]], { luft: .06, skaev: .005, driv: 2.2, styrke: af([0, 0], [.14, 1], [sek * .7, .85], [sek, 0]) });
ny('horn', 1, 1, () => { const b = tom(4.4); ind(b, hornT(1.1, 98), 0); ind(b, hornT(2.7, 92.5), 1.15); ind(b, hornT(2.6, 130.8), 1.2, .45); return ind(b, dunk(100, 45, .04, .4), 1.15, .8); });
ny('fanfare', .7, 1, () => ind(spil(2.4, [[0, 62], [.11, 66], [.22, 69], [.36, 74], [.36, 62, .6]], lyre(1.9)), spil(2.4, [[.38, 86, .5], [.52, 90, .35]], glas(1.6)), 0));
ny('niveau', .85, 1, () => { const b = spil(3.2, [[0, 50], [.16, 57], [.32, 62], [.48, 66], [.64, 69], [.8, 74], [.8, 50, .8]], lyre(2.2)); ind(b, spil(3.2, [[.82, 81, .45], [1, 86, .4]], glas(2)), 0); const F = filter(); return ind(b, lav(1.6, t => F.f(hvid(), 300 + 1300 * t, .7).lp * slag(t, .6, .3)), .1, .5); });
ny('daggry', .75, 1, () => ind(spil(5, [[0, 50, .8], [.35, 57], [.7, 64], [1.05, 66], [1.5, 69], [2, 71], [2.6, 74, .8]], lyre(2.8)), spil(5, [[1.05, 78, .3], [2, 83, .25], [2.7, 86, .3]], glas(2.2)), 0));
ny('nat', .85, 1, () => { const b = spil(5, [[0, 38], [0, 45, .7], [.9, 50, .7], [1.7, 51, .8], [2.5, 45, .7]], lyre(3)), o = sinus(), p = sinus(); return fade(ind(b, lav(4.8, t => (o(73.4) + p(77.8) * .6) * kurve(t, [[0, 0], [1.8, .3], [4.8, 0]])), 0), .3); });
ny('sejr', 1, 1, () => { const b = spil(6, [[0, 50], [.25, 57], [.5, 62], [.75, 66], [1, 69], [1.25, 74], [1.75, 71], [2, 73], [2.25, 74], [2.25, 50, .9], [2.25, 57, .7], [2.25, 66, .7]], lyre(3)); return ind(b, spil(6, [[2.3, 86, .5], [2.5, 90, .4], [2.7, 93, .4], [2.9, 98, .3]], glas(2.6)), 0); });
ny('doed', .95, 1, () => { const b = spil(5.5, [[0, 57], [.6, 53], [1.2, 51], [1.9, 50], [1.9, 38, .9]], lyre(3)); ind(b, dunk(80, 36, .06, .5), 1.9, 1); const o = sinus(); return fade(ind(b, lav(3.4, t => o(73.4 - 6 * t) * slag(t, .3, 1)), 1.9, .4), .3); });
ny('gnist', .8, 1, () => { const F = filter(), b = lav(2.4, t => F.f(hvid(), 300 + 2600 * min(1, t / .8), .8).bp * kurve(t, [[0, 0], [.75, .5], [1.2, .15], [2.4, 0]])); return ind(ind(b, dunk(82, 44, .03, .1), 0, .9), spil(2.4, [[.75, 62], [.85, 69], [.95, 74], [1.1, 81, .6]], lyre(1.3)), 0); });
ny('zone', .7, 1, () => { const F = filter(), o = sinus(); return lav(1.8, t => F.f(hvid(), 1100 - 520 * t, 1).lp * sin(PI * t / 1.8) ** 2 + o(65) * .4 * sin(PI * t / 1.8)); });
ny('opgaande', .6, 1, () => ind(spil(1.6, [[0, 69], [.1, 74], [.2, 78]], glas(1.3)), knaek(1500, 1, .01), 0, .2));

export const OPSKRIFTER = O;
/** Skab én variant af en lyd. Samme navn og nummer giver altid samme lyd. */
export function skabLyd(navn, v = 0) {
  const o = O[navn]; if (!o) throw new Error('Ukendt lyd: ' + navn);
  frø = 7919 * (v + 1); for (const c of navn) frø = Math.imul(frø ^ c.charCodeAt(0), 16777619);
  const b = top(o.f(v), o.styrke); return o.loop ? b : fade(b, .008, .0005);
}
