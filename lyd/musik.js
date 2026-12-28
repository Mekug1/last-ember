// GLØDEVAGTEN, lydafdelingen: al musik. Melodierne er skrevet til spillet og står som noder herunder.
// Node-skrift: tone+oktav:længde i slag. 'r' er pause, '+' er flere toner på én gang. Uden længde varer tonen 1 slag.
const T = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = s => { const m = /^([a-g])([#b]?)(\d)$/.exec(s); if (!m) throw new Error('Forkert node: ' + s); return T[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
export const N = str => { const u = []; let t = 0; for (const o of str.trim().split(/[\s|]+/)) { const [q, d = 1] = o.split(':'); if (q !== 'r') for (const x of q.split('+')) u.push([t, midi(x), +d]); t += +d; } u.l = t; return u; };
/** Gentag en rytme: 'x' hårdt, 'o' blødt, '.' pause. */
const rytme = (s, trin, n = 1) => { const u = [], r = s.replace(/[\s|]/g, ''); for (let k = 0; k < n; k++) [...r].forEach((c, i) => { if (c !== '.') u.push([(k * r.length + i) * trin, 0, trin, c === 'x' ? 1 : .5]); }); return u; };
/** Lyreakkompagnement: ét akkordnavn pr. takt. */
const AK = { D: 'd3 a3 d4 f#4', Dm: 'd3 a3 d4 f4', G: 'g3 b3 d4 g4', C: 'c3 g3 c4 e4', Am: 'a2 e3 a3 c4', Em: 'e3 b3 e4 g4', Bb: 'a#2 f3 a#3 d4', Gm: 'g2 d3 g3 a#3', F: 'f3 a3 c4 f4', Eb: 'd#3 g3 a#3 d#4' };
const lyre = (ak, moenster, takt) => { const u = []; ak.split(' ').forEach((a, k) => { const t = AK[a].split(' ').map(midi); for (const [s, i, v = .7] of moenster) u.push([k * takt + s, t[i], 2, v]); }); return u; };
const M3 = [[0, 0, .9], [1, 1, .55], [1.5, 2, .5], [2, 3, .6]], M3b = [[0, 0, .8], [1, 2, .5], [2, 1, .5]], M4 = [[0, 0, .8], [1.5, 1, .5], [2.5, 2, .55], [3, 3, .4]];

// Bålsangen: spillets hovedmelodi. Hver vækket glødevagt lægger sin egen stemme på.
const SA = N('d4:2 a4 | b4 a4 f#4 | g4:2 e4 | f#4:3 | d4:2 a4 | c5:1.5 b4:.5 a4 | g4 e4 c4 | d4:3');
const SB = N('a4:2 d5 | c5 b4 a4 | b4:2 g4 | a4:3 | f#4:2 a4 | g4 f#4 e4 | c4:1.5 e4:.5 g4 | d4:3');
const baalsang = (l, ak, mel, over, kor, bas) => ({ l, spor: [
  { i: 'lyre', v: .5, n: lyre(ak, M3, 3) }, { i: 'lyre', v: .55, n: mel, o: 0, p: .1 },
  { i: 'ramme', v: .3, n: rytme('x..o.o', .5, l / 3), vagt: 0, p: -.25 }, { i: 'bas', v: .15, n: bas, vagt: 0 },  // Gorm: hammerslag og bund
  { i: 'kor', v: .24, n: kor, vagt: 1, p: -.15 },                                                                    // Ylva: sang
  { i: 'horn', v: .13, n: bas, o: 1, vagt: 2, p: .3 },                                                               // Troels: horn
  { i: 'stryger', v: .24, n: over, vagt: 3, p: .25 },                                                                // Sif: spillekvinden
] });
const sangA = baalsang(24, 'D G C D D C G D', SA, N('f#4:3 d4:3 e4:2 c4 a4:3 | f#4:2 d5 e5:1.5 d5:.5 c5 b4 g4 e4 f#4:3'), N('a3:3 b3:3 g3:3 a3:3 a3:3 e4:3 d4:3 a3:3'), N('d2:3 g2:3 c2:3 d2:3 d2:3 c2:3 g2:3 d2:3'));
const sangB = baalsang(24, 'D C G D D Em C D', SB, N('d5:2 f#5 e5 d5 c5 d5:2 b4 d5:3 a4:2 d5 b4 a4 g4 e4:1.5 g4:.5 e4 f#4:3'), N('a3:3 e4:3 d4:3 f#4:3 a3:3 b3:3 g3:3 a3:3'), N('d2:3 c2:3 g2:3 d2:3 d2:3 e2:3 c2:3 d2:3'));

const hold = (v, s, i = 'bas', p = 0) => ({ i, v, n: N(s), p });
export const STYKKER = {
  // Forsiden: hovedmelodien i mol, langsom og alene i mørket
  tema: { bpm: 66, orden: ['A', 'B', 'A2'], pause: [3, 6], dele: {
    A: { l: 24, spor: [{ i: 'lyre', v: .5, n: lyre('Dm G C Dm Dm C Am Dm', M3, 3) }, { i: 'floejte', v: .2, n: N('d4:2 a4 | b4 a4 f4 | g4:2 e4 | f4:3 | d4:2 a4 | c5:1.5 b4:.5 a4 | g4 e4 c4 | d4:3'), p: .15 }, hold(.13, 'd2:12 d2:6 a1:3 d2:3')] },
    B: { l: 24, spor: [{ i: 'lyre', v: .45, n: lyre('F C Gm Dm Bb C Am Dm', M3, 3) }, { i: 'stryger', v: .26, n: N('a4:2 c5 | g4:2 e4 | a#4 a4 g4 | a4:3 | f4:2 d4 | e4 g4 c5 | a4:1.5 g4:.5 e4 | d4:3'), p: -.15 }, { i: 'kor', v: .18, n: N('c4:3 g3:3 a#3:3 a3:3 a#3:3 g3:3 e3:3 a3:3') }, hold(.13, 'f2:3 c2:3 g2:3 d2:3 a#1:3 c2:3 a1:3 d2:3')] },
    A2: { l: 24, spor: [{ i: 'lyre', v: .4, n: lyre('Dm G C Dm Dm C Am Dm', M3b, 3) }, { i: 'klokke', v: .16, n: N('d5:2 a5 | b5 a5 f5 | g5:2 e5 | f5:3 | d5:2 a5 | c6:1.5 b5:.5 a5 | g5 e5 c5 | d5:3'), p: .2 }, { i: 'kor', v: .15, n: N('a3:6 g3:3 a3:6 g3:3 e3:3 a3:3') }] } } },
  // Dag i skoven: få toner og god plads til fuglene
  skov: { bpm: 72, valg: 1, laengde: 4, pause: [35, 75], dele: {
    A: { l: 16, spor: [{ i: 'lyre', v: .42, n: lyre('D G C D', M4, 4) }, { i: 'floejte', v: .15, n: N('r:2 a4:1.5 b4:.5 | d5:3 b4 | g4:1.5 a4:.5 e4:2 | f#4:4'), p: .2 }] },
    B: { l: 16, spor: [{ i: 'lyre', v: .42, n: lyre('Em G D C', M4, 4) }, { i: 'floejte', v: .14, n: N('b4:3 a4 | g4:2 b4:2 | a4:1.5 f#4:.5 d4:2 | e4:4'), p: .2 }] },
    C: { l: 16, spor: [{ i: 'lyre', v: .4, n: lyre('D D C G', M4, 4) }, { i: 'stryger', v: .13, n: N('d4:4 a4:4 g4:4 b4:3 a4'), p: -.2 }] },
    D: { l: 16, spor: [{ i: 'lyre', v: .4, n: lyre('G D C D', M4, 4) }] } } },
  frost: { bpm: 54, valg: 1, laengde: 3, pause: [30, 60], dele: {
    A: { l: 16, spor: [{ i: 'klokke', v: .2, n: N('e5 b5:2 r | f#5 d5:3 | e5 g5 b5:2 | a5:4'), p: .25 }, { i: 'kor', v: .13, n: N('e3+b3:8 d3+a3:8') }] },
    B: { l: 16, spor: [{ i: 'klokke', v: .2, n: N('b5:2 a5:2 | g5 e5:3 | r c5 e5 g5 | f#5:4'), p: -.2 }, { i: 'stryger', v: .1, n: N('e4:8 c4:4 d4:4') }] },
    C: { l: 16, spor: [{ i: 'klokke', v: .16, n: N('e6 r:3 b5 r:3 g5 r a5 r b5 r:3'), p: .1 }, hold(.13, 'e2:16')] } } },
  aske: { bpm: 58, valg: 1, laengde: 3, pause: [30, 60], dele: {
    A: { l: 16, spor: [hold(.16, 'd2:8 d#2:4 d2:4'), { i: 'stor', v: .22, n: rytme('x.......o.x.....', 1) }, { i: 'horn', v: .1, n: N('r:4 a2:4 a#2:3 a2 f2:4') }] },
    B: { l: 16, spor: [hold(.16, 'd2:16'), { i: 'lyre', v: .32, n: N('d3 d#3 a3:2 r:4 d3 d#3 g3:2 f3:4') }, { i: 'ramme', v: .14, n: rytme('..o...o.', .5, 4) }] },
    C: { l: 16, spor: [hold(.14, 'a#1:8 a1:8'), { i: 'kor', v: .13, n: N('d3+f3:8 c#3+e3:8') }] } } },
  sump: { bpm: 60, valg: 1, laengde: 3, pause: [30, 60], dele: {
    A: { l: 18, spor: [{ i: 'lyre', v: .36, n: lyre('Gm Dm Eb Dm Gm Am', M3b, 3) }, { i: 'floejte', v: .12, n: N('r:3 a4:2 a#4 | g4:3 | f4:2 e4 | d4:3 e4:3'), p: -.25 }] },
    B: { l: 18, spor: [{ i: 'lyre', v: .36, n: lyre('Dm Eb Gm Am Bb Dm', M3b, 3) }, { i: 'stryger', v: .11, n: N('d4:6 a#3:3 c4:3 d4:6') }] },
    C: { l: 18, spor: [{ i: 'klokke', v: .1, n: N('a5 r:2 a#5 r:2 f5 r:2 r:3 e5 r:2 r:3'), p: .3 }, hold(.14, 'g2:9 d2:9')] } } },
  // Nat ved bålet: Bålsangen
  baal: { bpm: 63, orden: ['A', 'B'], pause: [18, 35], dele: { A: sangA, B: sangB } },
  // Den sidste nat: Bålsangen med alle fire stemmer
  solhverv: { bpm: 76, orden: ['A', 'B', 'A', 'B'], pause: [2, 4], alle: 1, dele: { A: sangA, B: sangB } },
  // Nat uden for lyset: næsten ingenting
  nat: { bpm: 46, valg: 1, laengde: 3, pause: [8, 22], dele: {
    A: { l: 12, spor: [hold(.13, 'd2:12'), { i: 'stryger', v: .09, n: N('r:4 d#4:5 d4:3'), p: .3 }] },
    B: { l: 12, spor: [hold(.12, 'd2:6 c#2:6'), { i: 'klokke', v: .1, n: N('r:3 a4 a#4:4 r:4'), p: -.3 }] },
    C: { l: 12, spor: [{ i: 'kor', v: .12, n: N('d3+d#3:7 d3:5') }, { i: 'stor', v: .09, n: rytme('x.....o.....', 1) }] },
    D: { l: 12, spor: [{ i: 'lyre', v: .28, n: N('d3:3 g#3:3 a3:6') }, hold(.09, 'd2:12')] } } },
  // En skygge er tæt på: ingen trommer, så hove, klove og rumlen altid kan høres
  jaget: { bpm: 96, orden: ['A', 'B'], pause: [0, 0], dele: {
    A: { l: 16, spor: [{ i: 'stryger', v: .15, n: N('d4:4 d#4:4 d4:4 c#4:4'), p: -.3 }, { i: 'stryger', v: .12, n: N('g#4:8 a4:4 a#4:4'), p: .3 }, { i: 'kor', v: .11, n: N('d3+d#3:8 c#3+d3:8') }, hold(.12, 'd2:16')] },
    B: { l: 16, spor: [{ i: 'stryger', v: .15, n: N('f4:4 e4:4 d#4:4 d4:4'), p: -.3 }, { i: 'stryger', v: .12, n: N('b4:4 a#4:4 a4:4 g#4:4'), p: .3 }, { i: 'klokke', v: .08, n: N('r:3 d6 r:3 d#6 r:3 d6 r:4') }, hold(.12, 'd2:8 d#2:8')] } } },
  // Dyr eller røvere er på jagt: fem slag i takten, så det aldrig falder til ro
  fare: { bpm: 152, orden: ['A', 'A', 'B', 'C'], pause: [0, 0], dele: {
    A: { l: 20, spor: [{ i: 'stor', v: .5, n: rytme('x..x.', 1, 4) }, { i: 'ramme', v: .28, n: rytme('..o.oo..oo', 1, 2), p: .2 }, { i: 'stryger', v: .2, n: N('d3 d3 d#3 d3 a3 | d3 d3 d#3 d3 g#3 | d3 d3 d#3 d3 a3 | d3 d3 f3 d#3 c#3'), k: 1 }] },
    B: { l: 20, spor: [{ i: 'stor', v: .5, n: rytme('x..x.', 1, 4) }, { i: 'ramme', v: .3, n: rytme('.oo.o', 1, 4), p: -.2 }, { i: 'stryger', v: .2, n: N('f3 f3 e3 f3 c4 | f3 f3 e3 f3 b3 | d#3 d#3 d3 d#3 a#3 | d3 d3 c#3 d3 a3'), k: 1 }, { i: 'kor', v: .16, n: N('d3+a3:10 d#3+a#3:5 d3+g#3:5') }] },
    C: { l: 20, spor: [{ i: 'stor', v: .55, n: rytme('x..xx', 1, 4) }, { i: 'bas', v: .34, n: N('d2:10 d#2:5 c#2:5') }, { i: 'stryger', v: .15, n: N('a4:5 a#4:5 b4:5 c5:5'), p: .2 }] } } },
  // Røvertogt: jagende strygere og horn, trommen er lejrens eget forsvar
  togt: { bpm: 126, orden: ['A', 'B', 'A', 'C'], pause: [0, 0], dele: {
    A: { l: 16, spor: [{ i: 'ramme', v: .36, n: rytme('x.oox.o.', .5, 4), p: .15 }, { i: 'stor', v: .34, n: rytme('x...x...', .5, 4) }, { i: 'lyre', v: .42, n: N('d3:.5 d3:.5 a3:.5 d3:.5 c4:.5 a3:.5 g3:.5 a3:.5 d3:.5 d3:.5 a3:.5 d3:.5 f3:.5 e3:.5 c3:.5 e3:.5 d3:.5 d3:.5 a3:.5 d3:.5 c4:.5 a3:.5 g3:.5 a3:.5 f3:.5 g3:.5 a3:.5 g3:.5 f3:.5 e3:.5 d3') }] },
    B: { l: 16, spor: [{ i: 'ramme', v: .36, n: rytme('x.oox.o.', .5, 4), p: .15 }, { i: 'stor', v: .36, n: rytme('x...x.x.', .5, 4) }, { i: 'horn', v: .24, n: N('d3:3 a3 | g3:2 f3:2 | d3:3 c3 | d3:4') }, hold(.14, 'd2:8 c2:4 d2:4')] },
    C: { l: 16, spor: [{ i: 'ramme', v: .38, n: rytme('xoxox.o.', .5, 4), p: .15 }, { i: 'stor', v: .36, n: rytme('x...x...', .5, 4) }, { i: 'stryger', v: .24, n: N('a4:1.5 g4:.5 f4 e4 | f4:1.5 e4:.5 d4:2 | c4 d4 e4 g4 | a4:4'), p: -.15 }, { i: 'horn', v: .15, n: N('d3:8 c3:4 a2:4') }] } } },
  dyb: { bpm: 44, valg: 1, laengde: 3, pause: [6, 16], dele: {
    A: { l: 12, spor: [hold(.15, 'c#2:12'), { i: 'klokke', v: .12, n: N('r:2 g#4 r:3 a4 r:5'), p: .35 }] },
    B: { l: 12, spor: [{ i: 'kor', v: .15, n: N('c#3+g3:6 c3+g3:6') }, { i: 'stor', v: .16, n: rytme('x..........o', 1) }] },
    C: { l: 12, spor: [hold(.14, 'c2:6 c#2:6'), { i: 'stryger', v: .08, n: N('r:3 g4:4 f#4:5'), p: -.3 }] } } },
  // Bålfortællingen: en varm, kort frase (spilles én gang)
  fortael: { bpm: 63, orden: ['A'], engang: 1, dele: { A: { l: 12, spor: [{ i: 'lyre', v: .5, n: lyre('D G C D', M3, 3) }, { i: 'floejte', v: .17, n: N('a4:2 b4 | d5:2 b4 | g4 a4 e4 | f#4:3') }, { i: 'kor', v: .13, n: N('a3:3 b3:3 g3:3 a3:3') }] } } },
};
