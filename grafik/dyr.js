// Dyr og skygger. Alle modeller kigger mod +z og står på y = 0.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
import { Form, figur, lager } from './form.js';

const S = Math.sin, K = Math.cos, bl = (a, b, t) => a + (b - a) * t, cl = (x, a, b) => x < a ? a : x > b ? b : x;
const par = fn => { fn(1); fn(-1); };

// ---------- firbenet skelet ----------
// o: krop (ringe), hals [pivot], hoved [pivot], ben [[navn,x,z,yTop,yKnæ,zKnæ,zFod]], tyk [lår,skank,fod]
function firben(o, byg) {
  const F = new Form(o.fro || 3), f = o.f, op = { bund: o.bund, jit: .09, top: o.ryg, tg: .72 };
  F.led('krop', 'rod', 0, o.h, 0).loft(o.krop, o.seg || 8, f, op);
  F.led('hals', 'krop', ...o.hals).loft(o.halsR, 7, f, op);
  F.led('hoved', 'hals', ...o.hoved);
  if (o.hale) F.led('hale', 'krop', ...o.hale);
  for (const [n, x, z, yt, yk, zk, zf] of o.ben) {
    const [a, b, c] = o.tyk; F.led(n, 'krop', x, yt, z).loft([[x * .8, yt + a * .9, z, a * .7, a], [x, yt - a * .4, z, a, a * 1.25], [x, yk, zk, b, b * 1.1]], 6, f, { jit: .07 });
    F.led(n + '2', n, x, yk, zk).loft([[x, yk + b * .6, zk, b, b * 1.05], [x, .1, zf, c, c]], 5, o.ben2 || f, { jit: .07 });
    F.loft([[x, .11, zf - c * .6, c * 1.05, c * .8], [x, .05, zf + c * 1.6, c * 1.25, .05]], 6, o.fod || o.ben2 || f, { op: [0, 1, 0] });
  }
  byg(F, f, op); return F.geo();
}
const oejne = (F, x, y, z, r, f, glow = .9) => par(s => F.kugle(s * x, y, z, r, r, r * .7, f, { seg: 5, ra: 3, glow, jit: 0 }));
const oere = (F, x, y, z, b, h, f, ind, ud = .3, bag = 0) => par(s => { const t = [s * (x + h * ud), y + h, z - bag]; F.loft([[s * x, y, z, b, b * .5], [(s * x + t[0]) / 2 + s * b * .1, y + h * .5, z - bag * .5, b * .75, b * .35], [...t, .008]], 4, f); if (ind) F.tri([s * x - b * .55, y + .01, z + b * .5], [s * x + b * .55, y + .01, z + b * .5], [t[0], t[1] * .985, t[2] + .012], ind); });

const byg = {
  hare: () => firben({
    h: .3, f: '#a58763', bund: '#e6dac4', ryg: '#8b6d4c', krop: [[0, .27, -.27, .05], [0, .3, -.2, .13, .14], [0, .31, -.05, .14, .15], [0, .29, .1, .1, .11], [0, .3, .19, .06]],
    hals: [0, .33, .13], halsR: [[0, .29, .1, .08], [0, .4, .19, .06]], hoved: [0, .41, .18], hale: [0, .32, -.27], tyk: [.065, .035, .025], ben: [['bfv', .09, -.13, .27, .16, -.05, -.14], ['bfh', -.09, -.13, .27, .16, -.05, -.14], ['ffv', .06, .12, .22, .13, .11, .13], ['ffh', -.06, .12, .22, .13, .11, .13]].map(b => (b[0] = b[0].replace('bf', 'b').replace('ff', 'f'), b)),
  }, (F, f) => {
    F.paa('hoved').loft([[0, .42, .1, .05], [0, .44, .17, .075, .075], [0, .42, .26, .05, .05], [0, .4, .3, .02, .02]], 7, f, { bund: '#e6dac4' }); oejne(F, .062, .45, .2, .017, '#20150d', 0); oere(F, .028, .49, .14, .03, .23, f, '#c99b86', .22, .09); F.kugle(0, .415, .3, .014, .012, .01, '#4a2d2a', { seg: 4, ra: 3 });
    F.paa('hale').kugle(0, .34, -.29, .05, .055, .05, '#f0e8da', { jit: .1 });
  }),
  ulv: (o = {}) => { const f = o.f || '#6f7078', l = o.l || '#a9a397'; return firben({
    h: .78, f, bund: l, ryg: o.ryg || '#4b4c56', krop: [[0, .76, -.6, .08], [0, .8, -.48, .16, .18], [0, .78, -.15, .16, .19], [0, .78, .18, .2, .27], [0, .82, .42, .17, .24], [0, .86, .54, .1, .14]],
    hals: [0, .88, .42], halsR: [[0, .84, .36, .18, .23], [0, 1, .62, .13, .17], [0, 1.05, .72, .09, .1]], hoved: [0, 1.03, .68], hale: [0, .84, -.58], tyk: [.1, .052, .042], ben2: o.b2,
    ben: [['bv', .13, -.42, .74, .42, -.5, -.42], ['bh', -.13, -.42, .74, .42, -.5, -.42], ['fv', .13, .32, .7, .4, .3, .36], ['fh', -.13, .32, .7, .4, .3, .36]],
  }, F => {
    F.paa('hoved').loft([[0, 1.05, .6, .1, .1], [0, 1.08, .72, .125, .115], [0, 1.05, .84, .085, .08], [0, 1.02, .98, .05, .05], [0, 1.02, 1.05, .032, .032]], 7, f, { bund: l, top: o.ryg || '#4b4c56', tg: .7 });
    F.loft([[0, .985, .8, .045, .02], [0, .97, 1, .028, .015]], 5, l); F.kugle(0, 1.045, 1.055, .024, .02, .018, '#17151a', { seg: 5, ra: 3 }); oejne(F, .062, 1.105, .83, .017, o.oeje || '#e8b64a', .8); oere(F, .07, 1.14, .68, .045, .15, f, '#3a3034', .15, .03);
    par(s => F.loft([[s * .09, 1.03, .7, .03], [s * .15, .95, .66, .035], [s * .13, .87, .6, .006]], 4, l));  // kindhår
    if (o.gammel) { for (let i = 0; i < 7; i++) { const z = .52 - i * .13, y = 1.03 - i * .035 + (i > 2 ? .02 : 0); F.flade([[0, y, z + .06], [0, y + .13 - i * .008, z - .1], [0, y - .06, z - .1]], '#3b3c46'); } F.flade([[.07, 1.1, .885], [.02, 1.13, .84], [.05, 1.04, .93]], '#c98d84'); F.flade([[.12, .95, .2], [.21, .8, .1], [.2, .76, .22]], '#c98d84'); }
    F.paa('hale').loft([[0, .83, -.56, .045], [0, .7, -.72, .085, .09], [0, .5, -.84, .08, .085], [0, .34, -.86, .015]], 6, f, { bund: l });
  }); },
  vildsvin: () => firben({
    h: .62, f: '#4a382d', bund: '#6d5646', ryg: '#2c211c', krop: [[0, .6, -.58, .08], [0, .62, -.46, .19, .2], [0, .64, -.1, .23, .26], [0, .72, .22, .25, .32], [0, .7, .45, .19, .26]],
    hals: [0, .68, .4], halsR: [[0, .7, .34, .22, .28], [0, .62, .6, .17, .2]], hoved: [0, .62, .54], hale: [0, .7, -.58], tyk: [.11, .055, .042], ben2: '#2b211d', fod: '#17120f',
    ben: [['bv', .15, -.38, .55, .3, -.44, -.38], ['bh', -.15, -.38, .55, .3, -.44, -.38], ['fv', .15, .28, .5, .28, .27, .3], ['fh', -.15, .28, .5, .28, .27, .3]],
  }, (F, f) => {
    F.paa('krop'); for (let i = 0; i < 9; i++) { const z = .48 - i * .12, y = .94 - Math.abs(i - 2.2) * .033; F.flade([[0, y - .07, z + .08], [.012 * (i % 2 ? 1 : -1), y + .15, z - .04], [0, y - .07, z - .1]], '#1f1714'); }
    F.paa('hoved').loft([[0, .64, .5, .17, .19], [0, .61, .68, .13, .145], [0, .52, .86, .08, .085], [0, .47, .98, .062, .06]], 7, f, { bund: '#6d5646', top: '#2c211c' }); F.loft([[0, .47, .97, .062], [0, .465, 1, .066]], 7, '#a77a6c');
    oejne(F, .105, .66, .74, .016, '#f0a040', .6); oere(F, .11, .77, .56, .05, .13, '#2c211c', null, .35, .02); par(s => F.loft([[s * .06, .46, .88, .02], [s * .105, .48, .94, .018], [s * .1, .57, .96, .004]], 4, '#efe4c8'));
    F.paa('hale').roer([0, .7, -.57], [0, .48, -.64], .018, .025, '#2c211c', { seg: 4 });
  }),
  los: () => firben({
    h: .66, f: '#b48a5a', bund: '#e9dcc2', ryg: '#95693f', krop: [[0, .7, -.5, .08], [0, .72, -.4, .15, .17], [0, .66, -.1, .14, .16], [0, .66, .2, .16, .2], [0, .7, .36, .12, .15]],
    hals: [0, .72, .3], halsR: [[0, .7, .28, .14, .17], [0, .84, .46, .11, .12]], hoved: [0, .85, .45], hale: [0, .76, -.48], tyk: [.1, .055, .055], fod: '#d9c3a0',
    ben: [['bv', .11, -.35, .68, .38, -.45, -.36], ['bh', -.11, -.35, .68, .38, -.45, -.36], ['fv', .11, .25, .58, .33, .24, .27], ['fh', -.11, .25, .58, .33, .24, .27]],
  }, (F, f) => {
    F.paa('krop'); for (let i = 0; i < 22; i++) par(s => { const z = -.4 + F.r() * .7, y = .62 + F.r() * .17, x = s * (.155 + .012 * F.r()); F.flade([[x, y, z], [x, y + .035, z + .02], [x, y + .005, z + .045]], '#4e3420'); });
    F.paa('hoved').loft([[0, .86, .38, .1, .1], [0, .88, .48, .125, .115], [0, .85, .57, .09, .085], [0, .82, .64, .045, .04]], 8, f, { bund: '#f3ead8' }); oejne(F, .055, .89, .575, .02, '#c7e25a', .9); F.kugle(0, .845, .645, .018, .014, .012, '#7a4038', { seg: 4, ra: 3 });
    oere(F, .075, .96, .45, .042, .13, f, '#3a2a20', .2); par(s => F.roer([s * .1, 1.08, .45], [s * .115, 1.19, .44], .012, .003, '#17120f', { seg: 4 })); par(s => F.loft([[s * .085, .84, .5, .04], [s * .15, .76, .5, .035], [s * .14, .66, .49, .005]], 4, '#efe3cb'));
    F.paa('hale').loft([[0, .75, -.46, .045], [0, .73, -.6, .045], [0, .71, -.66, .03]], 5, f); F.kugle(0, .71, -.66, .043, .043, .04, '#17120f', { seg: 5, ra: 3 });
  }),
  ged: () => firben({
    h: .66, f: '#cfc6b4', bund: '#a79c88', ryg: '#6b5646', krop: [[0, .68, -.46, .08], [0, .68, -.36, .15, .17], [0, .64, -.05, .19, .21], [0, .68, .24, .15, .19], [0, .74, .36, .1, .13]],
    hals: [0, .74, .3], halsR: [[0, .72, .28, .12, .15], [0, .97, .47, .075, .09]], hoved: [0, .97, .45], hale: [0, .78, -.45], tyk: [.085, .042, .032], fod: '#2b2320', ben2: '#6b5646',
    ben: [['bv', .11, -.32, .6, .36, -.38, -.32], ['bh', -.11, -.32, .6, .36, -.38, -.32], ['fv', .11, .24, .56, .32, .23, .25], ['fh', -.11, .24, .56, .32, .23, .25]],
  }, (F, f) => {
    F.paa('hoved').loft([[0, 1, .4, .075, .08], [0, 1.02, .49, .085, .09], [0, .96, .62, .055, .06], [0, .91, .7, .035, .035]], 7, f, { top: '#6b5646', tg: .5 }); oejne(F, .07, 1.03, .54, .018, '#d9a53a', .3);
    par(s => { F.loft([[s * .06, 1.01, .43, .03, .02], [s * .17, .97, .42, .04, .015], [s * .21, .93, .41, .005]], 4, f); F.loft([[s * .035, 1.08, .45, .028], [s * .06, 1.24, .38, .024], [s * .1, 1.3, .24, .018], [s * .15, 1.24, .13, .004]], 5, '#574838', { ru: .1 }); });
    F.loft([[0, .9, .64, .03], [0, .8, .65, .024], [0, .72, .63, .003]], 4, '#efe9dc'); F.paa('hale').loft([[0, .77, -.43, .035], [0, .85, -.52, .035], [0, .84, -.56, .005]], 4, f);
  }),
  moskusokse: () => firben({
    h: 1, f: '#3e2e25', bund: '#2b201b', ryg: '#8d765b', krop: [[0, 1, -.95, .14], [0, 1.05, -.8, .36, .4], [0, 1.05, -.3, .44, .46], [0, 1.18, .25, .46, .56], [0, 1.1, .6, .34, .44]],
    hals: [0, 1.1, .55], halsR: [[0, 1.1, .5, .36, .42], [0, .95, .84, .24, .3]], hoved: [0, .95, .76], hale: [0, 1.2, -.95], tyk: [.16, .09, .08], ben2: '#cbb99b', fod: '#241b17',
    ben: [['bv', .24, -.62, .7, .4, -.66, -.62], ['bh', -.24, -.62, .7, .4, -.66, -.62], ['fv', .24, .38, .7, .4, .38, .4], ['fh', -.24, .38, .7, .4, .38, .4]],
  }, F => {
    F.paa('krop'); for (let i = 0; i < 13; i++) par(s => { const z = -.88 + i * .125, b = .4 + .05 * S(i * .25); F.flade([[s * b, 1.1, z - .1], [s * b, 1.1, z + .1], [s * (b + .05), .36 + F.r() * .16, z + .03 * F.r()]], i % 3 ? '#33251e' : '#4b392d'); });
    F.paa('hoved').loft([[0, 1, .72, .24, .26], [0, .96, .92, .2, .22], [0, .8, 1.12, .13, .14], [0, .73, 1.2, .1, .09]], 7, '#33261f', { top: '#6e5a46' }); F.kugle(0, .74, 1.2, .08, .06, .04, '#a89a88', { seg: 6, ra: 3 }); oejne(F, .175, .97, 1.02, .024, '#d8953a', .5);
    F.loft([[-.2, 1.2, .93, .06, .1], [0, 1.23, .95, .07, .12], [.2, 1.2, .93, .06, .1]], 6, '#d8c7a4', { op: [0, 1, 0] }); par(s => F.loft([[s * .18, 1.18, .93, .075], [s * .33, .98, .95, .062], [s * .39, .8, 1.04, .045], [s * .43, .85, 1.18, .008]], 6, '#c3b08c', {}));
  }),
  hugorm: () => {
    const F = new Form(5), N = 12; F.led('krop', 'rod', 0, .1, .5);
    for (let i = 0; i < N; i++) { const z = .62 - i * .17, r = k => .105 * Math.min(1, (N - k) / 5.5) + .012; F.led('l' + i, i ? 'l' + (i - 1) : 'krop', 0, .1, z); F.loft([[0, .1, z + .03, r(i) * 1.02], [0, .1, z - .19, r(i + 1)]], 7, '#8c8f86', { bund: '#3b3e42', op: [0, 1, 0] }); const y = .1 + r(i) * .98; F.flade([[0, y + .006, z + .02], [.055 * (i % 2 ? 1 : -1), y - .004, z - .08], [0, y - .002, z - .18], [-.03 * (i % 2 ? 1 : -1), y - .002, z - .08]], '#211d20'); }
    F.led('hals', 'krop', 0, .1, .6).loft([[0, .1, .56, .11], [0, .11, .84, .085]], 7, '#8c8f86', { bund: '#3b3e42' }); F.led('hoved', 'hals', 0, .11, .82).loft([[0, .11, .78, .08, .07], [0, .12, .9, .125, .075], [0, .115, 1.02, .085, .055], [0, .11, 1.08, .045, .035]], 7, '#767970', { bund: '#b7b29b' });
    F.flade([[0, .2, .86], [.05, .19, .8], [0, .185, .95], [-.05, .19, .8]], '#211d20'); oejne(F, .088, .15, .97, .02, '#ff5a2a', 1); F.flade([[-.006, .1, 1.06], [.006, .1, 1.06], [.03, .1, 1.2], [0, .1, 1.13], [-.03, .1, 1.2]], '#b8302c'); return F.geo();
  },
  krage: () => {
    const F = new Form(2), f = '#23252d', g = '#7d7f86'; F.led('krop', 'rod', 0, .27, 0).loft([[0, .25, -.18, .03], [0, .26, -.08, .085, .08], [0, .28, .05, .1, .1], [0, .33, .14, .06, .07]], 7, g, {}); F.flade([[-.05, .27, -.12], [.05, .27, -.12], [.07, .23, -.36], [0, .22, -.39], [-.07, .23, -.36]], f);
    F.led('hoved', 'krop', 0, .34, .12).loft([[0, .33, .09, .055], [0, .4, .15, .068], [0, .4, .22, .045]], 6, f); F.loft([[0, .4, .2, .03, .035], [0, .385, .29, .017, .022], [0, .365, .35, .003]], 5, '#14141a'); oejne(F, .053, .415, .185, .013, '#d9d3c4', .3);
    par(s => { const n = s > 0 ? 'v' : 'h'; F.led('vinge' + n, 'krop', s * .08, .33, .06).flade([[s * .08, .33, .12], [s * .3, .34, .13], [s * .34, .33, -.08], [s * .1, .31, -.12]], f); F.led('vinge' + n + '2', 'vinge' + n, s * .31, .34, .05).flade([[s * .3, .34, .13], [s * .55, .34, .06], [s * .62, .335, -.08], [s * .5, .33, -.13], [s * .33, .33, -.09]], '#191a21'); });
    par(s => { const n = 'b' + (s > 0 ? 'v' : 'h'); F.led(n, 'krop', s * .04, .2, 0).roer([s * .04, .21, 0], [s * .04, .02, .02], .016, .009, '#14141a', { seg: 4 }); F.flade([[s * .04, .02, -.03], [s * .075, .012, .07], [s * .04, .02, .03], [s * .005, .012, .07]], '#14141a'); }); return F.geo();
  },

  // ---------- SKYGGERNE ----------
  // Helhesten: tre ben, ingen øjne, næsen i sporet. Bjælder om halsen og et ligklæde over ryggen.
  helhest: () => firben({
    h: 1.5, f: '#3d3b46', bund: '#23222a', ryg: '#54525f', seg: 9, krop: [[0, 1.5, -.95, .12], [0, 1.55, -.8, .27, .3], [0, 1.42, -.45, .2, .2], [0, 1.4, 0, .25, .33], [0, 1.52, .42, .25, .38], [0, 1.62, .68, .15, .24]],
    hals: [0, 1.7, .55], halsR: [[0, 1.6, .5, .17, .3], [0, 1.72, .9, .12, .21], [0, 1.72, 1.25, .1, .16], [0, 1.66, 1.42, .09, .12]], hoved: [0, 1.7, 1.36], hale: [0, 1.62, -.92], tyk: [.17, .066, .05], ben2: '#2b2932', fod: '#8f897c',
    ben: [['bv', .2, -.72, 1.4, .8, -.88, -.76], ['bh', -.2, -.72, 1.4, .8, -.88, -.76], ['fv', 0, .46, 1.28, .72, .5, .48]],
  }, F => {
    F.paa('krop'); for (let i = 0; i < 6; i++) par(s => { const z = -.3 + i * .12, q = .235 + i * .004; F.loft([[s * .08, 1.75, z, .02], [s * q, 1.55, z + .02, .023], [s * (q + .02), 1.36, z + .04, .021], [s * .13, 1.13, z + .05, .014]], 4, '#a7a08f'); });
    F.flade([[-.03, 1.78, -.3], [.03, 1.78, -.3], [.02, 1.86, .4], [-.02, 1.86, .4]], '#a7a08f');
    for (let i = 0; i < 8; i++) par(s => { const z = -.86 + i * .11, l = .74 + F.r() * .32; F.flade([[s * .03, 1.87 - Math.abs(i - 3) * .012, z], [s * .03, 1.87 - Math.abs(i - 3) * .012, z + .12], [s * .33, 1.55, z + .12], [s * .33, 1.55, z]], i % 2 ? '#a29a92' : '#8d857f'); F.flade([[s * .33, 1.55, z], [s * .33, 1.55, z + .12], [s * .37, 1.55 - l * .6, z + .09], [s * .36, 1.55 - l, z + .04]], i % 2 ? '#8b837d' : '#756d69', { vind: (x, y) => (1.55 - y) * .04 }); });
    F.paa('hals'); for (let i = 0; i < 11; i++) { const z = .5 + i * .085, y = 1.9 - i * .004, s = i % 2 ? 1 : -1; F.flade([[0, y, z - .05], [0, y, z + .07], [s * .16, y - .25, z + .05], [s * (.17 + F.r() * .08), y - .75 - F.r() * .45, z]], i % 3 ? '#15141a' : '#26242e', { vind: (x, yy) => Math.max(0, 1.6 - yy) * .05 }); }
    for (let i = 0; i < 9; i++) { const w = i / 9 * 6.283; F.kugle(K(w) * .15, 1.6 + S(w) * .22, 1.02 + S(w) * .05, .034, .04, .034, '#b98a3c', { seg: 5, ra: 3, glow: .12 }); }
    // hestekranie: aflangt, tomme øjenhuler
    F.paa('hoved').loft([[0, 1.68, 1.28, .11, .12], [0, 1.72, 1.42, .135, .15], [0, 1.67, 1.62, .1, .12], [0, 1.58, 1.88, .066, .075], [0, 1.52, 2.05, .072, .06], [0, 1.5, 2.12, .05, .035]], 8, '#cfc6b2', { bund: '#8f8674', jit: .06 }); par(s => { F.kugle(s * .118, 1.745, 1.5, .02, .05, .066, '#0b0a0d', { seg: 7, ra: 4, jit: 0 }); F.kugle(s * .045, 1.56, 2.06, .02, .018, .04, '#0b0a0d', { seg: 5, ra: 3, jit: 0 }); F.loft([[s * .1, 1.6, 1.34, .045, .06], [s * .055, 1.5, 1.62, .03, .035], [s * .04, 1.44, 2.0, .025, .02]], 5, '#b3a992'); });
    oere(F, .08, 1.82, 1.34, .045, .2, '#26242e', null, .12, .05); F.flade([[-.07, 1.86, 1.4], [.07, 1.86, 1.4], [.03, 1.72, 1.72], [-.04, 1.68, 1.76]], '#15141a');
    F.paa('hale').loft([[0, 1.62, -.9, .06], [0, 1.4, -1.06, .09], [0, .9, -1.12, .1], [0, .35, -1.08, .01]], 6, '#15141a', { vind: (x, y) => Math.max(0, 1.4 - y) * .03 });
  }),
  // Natravnen: vingefang 7 m, hul gennem venstre vinge, struben er fuld af slugt lys.
  natravn: () => {
    const F = new Form(9), f = '#191826', f2 = '#2a2840', f3 = '#0f0e18'; F.led('krop', 'rod', 0, 1.35, 0).loft([[0, 1, -.85, .1], [0, 1.12, -.55, .3, .28], [0, 1.4, -.05, .46, .5], [0, 1.72, .32, .36, .42], [0, 1.95, .5, .2, .24]], 9, f, { top: f2, bund: f3 });
    for (let i = 0; i < 26; i++) { const z = -.4 + F.r() * .8, s = F.r() < .5 ? 1 : -1, y = 1.75 + z * .45 - F.r() * .5, x = s * (.3 + F.r() * .16); F.flade([[x, y, z + .1], [x + s * .07, y - .05, z - .08], [x + s * .04, y - .22, z - .26]], i % 2 ? f2 : f3); }
    F.led('hale', 'krop', 0, 1.05, -.75); for (let i = -3; i <= 3; i++) F.flade([[i * .06, 1.07, -.65], [i * .06 + .1, 1.07, -.65], [i * .19 + .08, .85, -1.75 + Math.abs(i) * .14], [i * .19 - .06, .84, -1.72 + Math.abs(i) * .14]], i % 2 ? f : f3);
    F.led('hals', 'krop', 0, 1.85, .4).loft([[0, 1.75, .3, .3, .3], [0, 2.1, .62, .22, .25], [0, 2.25, .82, .19, .2]], 8, f, { top: f2 }); for (let i = 0; i < 12; i++) { const w = i / 12 * 6.283; F.flade([[K(w) * .24, 1.98 + S(w) * .2, .55], [K(w + .3) * .25, 1.98 + S(w + .3) * .2, .5], [K(w + .15) * .42, 1.72 + S(w) * .3, .3]], i % 2 ? f3 : f2); }
    F.kugle(0, 1.83, .72, .13, .16, .1, '#ffb347', { glow: .9, seg: 7, ra: 4 }); // slugt lys i struben
    F.led('hoved', 'hals', 0, 2.25, .75).loft([[0, 2.2, .62, .17], [0, 2.32, .84, .235, .22], [0, 2.3, 1.08, .17, .16], [0, 2.26, 1.2, .1, .1]], 8, f, { top: f2 });
    F.loft([[0, 2.3, 1.1, .11, .12], [0, 2.3, 1.42, .075, .1], [0, 2.18, 1.78, .035, .06], [0, 2.0, 1.92, .004]], 6, '#4c4858', { op: [0, 1, 0] }); F.led('kaeb', 'hoved', 0, 2.2, 1.08).loft([[0, 2.2, 1.08, .085, .045], [0, 2.14, 1.44, .055, .035], [0, 2.08, 1.68, .008]], 5, '#353240');
    F.paa('hoved'); par(s => F.kugle(s * .165, 2.36, 1.02, .035, .045, .045, '#dfe6ff', { glow: 1, seg: 6, ra: 4, jit: 0 })); for (let i = 0; i < 5; i++) F.flade([[(i - 2) * .06, 2.5, .8], [(i - 2) * .06 + .05, 2.5, .8], [(i - 2) * .09, 2.62, .5]], f3);
    par(s => {
      const n = s > 0 ? 'v' : 'h', X = x => s * x; F.led('vinge' + n, 'krop', X(.36), 1.75, .2);
      F.loft([[X(.3), 1.72, .22, .1], [X(1), 1.86, .34, .085], [X(1.75), 1.8, .26, .06]], 5, f2);
      const hul = s > 0; // hullet: venstre vinges inderste flade har et gab
      if (hul) { const c = [1.02, -.32], r = .3, ud = [[.36, .16], [.95, .3], [1.75, .22], [1.72, -.62], [1.2, -1.02], [.62, -.98], [.36, -.62]], N = 14, rnd = i => { const w = i / N * 6.283; return [c[0] + K(w) * r * (1 + .16 * S(i * 2.7)), c[1] + S(w) * r * (1 + .16 * S(i * 3.1))]; }, kant = i => { const w = i / N * 6.283, d = [K(w), S(w)]; let b = 9; for (let j = 0; j < ud.length; j++) { const A = ud[j], B = ud[(j + 1) % ud.length], ex = B[0] - A[0], ez = B[1] - A[1], q = d[0] * ez - d[1] * ex; if (Math.abs(q) < 1e-6) continue; const t = ((A[0] - c[0]) * ez - (A[1] - c[1]) * ex) / q, u = ((A[0] - c[0]) * d[1] - (A[1] - c[1]) * d[0]) / q; if (t > 0 && u >= -.001 && u <= 1.001) b = Math.min(b, t); } return [c[0] + d[0] * b, c[1] + d[1] * b]; }; const P = ([x, z]) => [X(x), 1.76 + .04 * S(x * 3), z]; for (let i = 0; i < N; i++) { const j = (i + 1) % N; F.flade([P(rnd(i)), P(rnd(j)), P(kant(j)), P(kant(i))], i % 2 ? f : f3); const a = rnd(i), b = rnd(j), k = q => [c[0] + (q[0] - c[0]) * 1.09, c[1] + (q[1] - c[1]) * 1.09]; const h = p => [p[0], p[1] + .012, p[2]]; F.flade([h(P(a)), h(P(b)), h(P(k(b))), h(P(k(a)))], '#8e88b8', { glow: .35 }); } }
      else for (let i = 0; i < 5; i++) { const x = .36 + i * .28; F.flade([[X(x), 1.77, .2], [X(x + .3), 1.8, .24], [X(x + .3), 1.72, -.7 - S(i) * .2], [X(x + .1), 1.7, -.98 + i * .06]], i % 2 ? f : f3); }
      F.led('vinge' + n + '2', 'vinge' + n, X(1.74), 1.8, .2).loft([[X(1.7), 1.8, .26, .06], [X(2.4), 1.84, .3, .04], [X(2.9), 1.82, .16, .012]], 5, f2);
      for (let i = 0; i < 7; i++) { const u = i / 6, x = 1.72 + u * 1.12; F.flade([[X(x - .04), 1.79, .22], [X(x + .16), 1.81, .22], [X(x + .3 + u * .75), 1.76, -.78 + u * .75], [X(x + .1 + u * .7), 1.74, -.92 + u * .82]], i % 2 ? f : f3); }
      F.led('b' + n, 'krop', X(.2), 1.05, .05).loft([[X(.2), 1.1, 0, .11], [X(.22), .6, -.06, .05], [X(.22), .1, .04, .04]], 5, '#4c4858'); for (const q of [-.5, 0, .5]) F.loft([[X(.22), .09, .04, .035], [X(.22 + q * .3), .05, .3, .025], [X(.22 + q * .36), 0, .42, .003]], 4, '#4c4858'); F.roer([X(.22), .08, 0], [X(.22), .02, -.24], .03, .004, '#4c4858', { seg: 4 });
    }); return F.geo();
  },
  // Nøkken: mager spillemand af mudder og siv, åkande på hovedet, violin af drukkent træ.
  noekken: () => {
    const F = new Form(12), f = '#4c6250', m = '#2f4238', s2 = '#6f8468'; F.led('krop', 'rod', 0, 1, 0).loft([[0, .5, 0, .3, .22], [0, .85, 0, .24, .17], [0, 1.15, .02, .2, .15], [0, 1.5, .03, .33, .2], [0, 1.68, .02, .22, .14]], 8, f, { bund: m });
    for (let i = 0; i < 5; i++) par(s => F.loft([[s * .06, 1.47 - i * .085, .2 - i * .008, .012], [s * .2, 1.5 - i * .085, .16 - i * .01, .014], [s * .28, 1.52 - i * .08, .06, .008]], 4, s2));
    for (let i = 0; i < 22; i++) { const w = i / 22 * 6.283, r = .27 + F.r() * .05, l = .55 + F.r() * .35, y = .78 + F.r() * .1; F.flade([[K(w) * r, y, S(w) * r * .8], [K(w + .25) * r, y, S(w + .25) * r * .8], [K(w + .1) * r * 1.35, y - l, S(w + .1) * r * 1.2]], ['#2c4030', '#46603a', '#5a6e3c'][i % 3], { vind: (x, yy) => Math.max(0, .8 - yy) * .05 }); }
    F.led('hoved', 'krop', 0, 1.7, .05).loft([[0, 1.62, .03, .09], [0, 1.78, .08, .11, .13], [0, 1.92, .08, .155, .16], [0, 2.08, .05, .14, .15], [0, 2.16, .03, .05]], 8, '#7d917a', { bund: m });
    par(s => { F.kugle(s * .062, 1.96, .21, .04, .045, .03, '#0c1512', { seg: 6, ra: 4 }); F.kugle(s * .062, 1.96, .232, .017, .02, .014, '#c9ffe0', { glow: 1, seg: 5, ra: 3 }); }); F.flade([[-.075, 1.82, .185], [.075, 1.84, .185], [.05, 1.8, .19], [-.04, 1.785, .19]], '#0c1512'); F.loft([[0, 1.95, .2, .02], [0, 1.88, .27, .022], [0, 1.86, .22, .01]], 4, '#7d917a');
    for (let i = 0; i < 16; i++) { const w = i / 16 * 4.9 + 2.26, l = .55 + F.r() * .5; F.flade([[K(w) * .13, 2.08, .04 + S(w) * .13], [K(w + .3) * .13, 2.08, .04 + S(w + .3) * .13], [K(w + .15) * .23, 2.05 - l, .02 + S(w + .15) * .22]], i % 2 ? '#1c2b22' : '#2f4a33', { vind: (x, y) => Math.max(0, 2 - y) * .04 }); }
    for (let i = 0; i < 9; i++) { const w = i / 9 * 6.283; if (i === 4) continue; F.flade([[0, 2.17, .03], [K(w) * .25, 2.19, .03 + S(w) * .25], [K(w + .7) * .25, 2.19, .03 + S(w + .7) * .25]], '#5f8a48', { jit: .1 }); } for (let i = 0; i < 6; i++) { const w = i * 1.047; F.flade([[.06, 2.19, .05], [.06 + K(w) * .05, 2.25, .05 + S(w) * .05], [.06 + K(w + .5) * .1, 2.3, .05 + S(w + .5) * .1], [.06 + K(w + 1) * .05, 2.25, .05 + S(w + 1) * .05]], '#f3e3ec', { glow: .25 }); }
    par(s => { const n = s > 0 ? 'V' : 'H'; F.led('arm' + n, 'krop', s * .3, 1.55, .03).loft([[s * .28, 1.57, .03, .075], [s * .36, 1.3, .05, .05], [s * .38, 1.1, .05, .042]], 5, f); F.led('arm' + n + '2', 'arm' + n, s * .38, 1.1, .05).loft([[s * .38, 1.12, .05, .044], [s * .39, .7, .08, .03]], 5, s2); for (let i = -1; i < 3; i++) F.loft([[s * .39, .7, .08 + i * .02, .016], [s * .4, .56, .1 + i * .035, .012], [s * .39, .46, .13 + i * .04, .003]], 4, '#7d917a'); });
    // violin i venstre hånd, bue i højre
    F.paa('armV2'); const vio = G => { G.loft([[0, 0, 0, .02, .03], [0, 0, .06, .1, .035], [0, 0, .17, .065, .035], [0, 0, .3, .12, .038], [0, 0, .38, .03, .02]], 8, '#6b3a22', { top: '#8a4d2a', op: [0, 1, 0] }); G.roer([0, .03, .02], [0, .04, -.3], .018, .014, '#1c1512', { seg: 4 }); G.kugle(0, .04, -.32, .02, .035, .02, '#1c1512', { seg: 4, ra: 3 }); }; F.i(.39, .62, .1, 0, vio, 1.05, -1.2);
    F.paa('armH2').roer([-.39, .62, .12], [-.39, .5, .98], .011, .007, '#c8b48a', { seg: 4 }); F.flade([[-.39, .6, .16], [-.39, .48, .96], [-.39, .475, .95], [-.39, .56, .16]], '#e8f3e6', { glow: .2 });
    return F.geo();
  },
  // Gravsoen: hun har boet under gravhøjen så længe, at den er vokset fast på ryggen. Børsterne gløder.
  gravso: () => firben({
    h: 1.35, f: '#4a3b3c', bund: '#80625c', ryg: '#33292c', seg: 10, krop: [[0, 1.2, -1.75, .2], [0, 1.3, -1.45, .62, .66], [0, 1.28, -.7, .74, .78], [0, 1.4, .15, .76, .86], [0, 1.42, .85, .6, .72], [0, 1.35, 1.1, .4, .5]],
    hals: [0, 1.35, .9], halsR: [[0, 1.4, .8, .58, .68], [0, 1.2, 1.35, .44, .5]], hoved: [0, 1.2, 1.25], hale: [0, 1.6, -1.75], tyk: [.27, .16, .12], ben2: '#33292c', fod: '#141013',
    ben: [['bv', .42, -1.1, 1, .5, -1.25, -1.12], ['bh', -.42, -1.1, 1, .5, -1.25, -1.12], ['fv', .42, .65, 1, .5, .62, .7], ['fh', -.42, .65, 1, .5, .62, .7]],
  }, (F, f) => {
    F.paa('krop'); for (let i = 0; i < 90; i++) { const z = -1.5 + F.r() * 2.5, w = (F.r() - .5) * 1.5, y0 = 1.3 + K(w) * .74 + (z > 0 ? .1 : 0) * K(w), x = S(w) * .72, l = .3 + (1 - Math.abs(w)) * .38 * F.r() + .1; F.flade([[x - .018, y0 - .06, z + .03], [x + .018, y0 - .06, z + .03], [x * 1.18, y0 + l, z - .22]], ['#ff8a2e', '#ffb04a', '#ff6a1e'][i % 3], { glow: 1, jit: .15 }); }
    F.flade([[-.12, 2.02, -.9], [.12, 2.02, -.9], [.1, 2.7, -.98], [0, 2.82, -.99], [-.1, 2.68, -.98]], '#6d6b72'); F.kasse(0, 2.3, -.85, .42, .75, .12, '#77757c', { til: .8, rx: -.12, jit: .1 }); F.kasse(-.38, 2.12, -.35, .3, .55, .1, '#65636b', { til: .85, rx: -.1, rz: .28 }); F.kasse(.34, 2.12, -.2, .1, .6, .09, '#77757c', { rz: -.2 }); F.kasse(.37, 2.25, -.2, .36, .1, .09, '#77757c', { rz: -.2 });
    F.paa('hoved').loft([[0, 1.22, 1.15, .42, .46], [0, 1.15, 1.55, .34, .37], [0, .98, 1.95, .21, .22], [0, .88, 2.22, .17, .165]], 9, f, { bund: '#80625c', top: '#33292c' }); F.loft([[0, .88, 2.2, .18, .17], [0, .87, 2.28, .19, .18]], 9, '#9b6d63'); par(s => F.kugle(s * .065, .88, 2.28, .035, .05, .02, '#140c0e', { seg: 5, ra: 3 }));
    oejne(F, .27, 1.33, 1.68, .035, '#ffe2a0', 1); par(s => { F.loft([[s * .3, 1.5, 1.3, .15, .05], [s * .5, 1.55, 1.42, .16, .04], [s * .56, 1.25, 1.6, .02]], 5, '#5a4546'); F.loft([[s * .14, .82, 1.98, .05], [s * .28, .84, 2.12, .045], [s * .33, 1.1, 2.16, .035], [s * .25, 1.32, 2.06, .006]], 5, '#e8dbb8'); F.loft([[s * .15, .86, 1.8, .04], [s * .27, .92, 1.86, .035], [s * .27, 1.1, 1.86, .005]], 5, '#d2c39c'); });
    F.paa('hale').loft([[0, 1.6, -1.72, .05], [.1, 1.45, -1.9, .04], [0, 1.25, -1.86, .035], [.04, 1.05, -1.95, .06], [0, .9, -1.95, .01]], 5, f);
  }),
};
// Lindormen: 36 led, hver med overlappende kulplader. Ledene lægges i verden langs et spor eller i en ring.
export const ORM_LED = 36, ORM_TRIN = .92;
byg.lindorm = () => {
  const F = new Form(21), f = '#2a2627', f2 = '#453c39';
  for (let i = 0; i < ORM_LED; i++) {
    F.led('l' + i, 'rod', 0, 0, 0); const u = i / (ORM_LED - 1), r = i === 0 ? .5 : .78 * (u < .12 ? .72 + u * 2.3 : u > .55 ? Math.max(.1, 1 - (u - .55) * 2.05) : 1), y = r * .8;
    if (i === 0) { // hoved
      F.loft([[0, .62, -.6, .42, .36], [0, .72, -.1, .62, .46], [0, .7, .45, .5, .36], [0, .6, 1, .34, .24], [0, .55, 1.3, .2, .13]], 8, f, { top: f2, bund: '#6b5146' }); F.loft([[0, .34, -.1, .45, .12], [0, .28, .6, .34, .09], [0, .3, 1.15, .16, .05]], 6, '#5b3a30', { op: [0, 1, 0] });
      par(s => { F.kugle(s * .4, .92, .5, .07, .085, .14, '#ffcf4a', { glow: 0.5, seg: 6, ra: 4, jit: 0 }); F.loft([[s * .4, 1.02, .2, .13], [s * .62, 1.3, -.35, .1], [s * .6, 1.75, -.85, .012]], 5, '#b9ab93'); F.loft([[s * .52, .6, -.1, .09], [s * .85, .55, -.5, .07], [s * .95, .62, -.95, .008]], 5, '#8d806c'); for (let q = 0; q < 4; q++) F.loft([[s * (.3 - q * .035), .42, .55 + q * .2, .035], [s * (.31 - q * .035), .24, .57 + q * .2, .004]], 4, '#efe2c0'); F.kugle(s * .1, .68, 1.25, .03, .025, .04, '#ff7a2a', { glow: 0.45, seg: 4, ra: 3 }); });
      for (let q = 0; q < 16; q++) { const w = (q / 15 - .5) * 2.8; F.flade([[S(w) * .38, .72 + K(w) * .36, -.35], [S(w + .18) * .38, .72 + K(w + .18) * .36, -.35], [S(w) * .72, .7 + K(w) * .85, -1.15 - F.r() * .3]], q % 2 ? '#171416' : '#5d2a1c', {}); } continue;
    }
    const h = ORM_TRIN / 2; F.loft([[0, y, h * 1.05, r * .8, r * .74], [0, y, -h * 1.1, r * .86, r * .78]], 9, '#ff6a22', { glow: 0.42, aaben: 1, bund: '#7a2c12' }); // gløden mellem pladerne
    F.loft([[0, y, h * .62, r * .82, r * .78], [0, y + .02, h * .1, r, r * .93], [0, y + .05, -h * .92, r * 1.12, r * 1.04]], 9, i % 2 ? f : '#322c2c', { top: f2, bund: '#6b5146', aaben: 1, ru: .035 });
    if (r > .2) F.flade([[0, y + r * .8, h * .5], [0, y + r * 1.55 + (i % 3) * .06, -h * .9], [0, y + r * .8, -h * .8]], '#171416');
  }
  return F.geo();
};

const GEO = lager(k => k === 'graaben' ? byg.ulv({ f: '#8b8d93', l: '#c9c5bb', ryg: '#5c5f69', b2: '#777980', oeje: '#cfe8ff', gammel: 1 }) : byg[k](), k => /hugorm|lindorm|noekken/.test(k) ? 'skaellet' : 'pels');
export const DYRENAVNE = [...Object.keys(byg), 'graaben'], STOERRELSE = { graaben: 1.32, vildsvin: 1.1, moskusokse: 1.15, hugorm: 1.5, helhest: 1.08, krage: 1.25 };
export const dyrGeo = k => GEO(k === 'sneraev' ? 'hare' : k);
export function nytDyr(k) { const m = figur(dyrGeo(k)); m.userData.k = k; m.scale.setScalar(STOERRELSE[k] || 1); if (k === 'lindorm') { m.frustumCulled = false; m.userData.spor = []; } return m; }

// ---------- bevægelse ----------
// d: { fart 0..1 (gang..løb), fase (akkumuleret), hug 0..1, st (tilstand), t (sekunder), doed 0..1 }
const nul = L => { for (const k in L) { L[k].rotation.set(0, 0, 0); L[k].position.copy(L[k].userData.hvil); } };
// Et angreb: d.slaa går fra 0 til -1 (tager tilløb) og springer til 1 (rammer), før det falder tilbage til 0.
const hugH = d => d.slaa ?? S(d.hug * 3.1416);
const BENFASE = { bv: 0, fh: .12, bh: .5, fv: .62 };
function firAnim(L, d, o = {}) {
  const g = Math.min(1, d.fart * 1.6), loeb = cl(d.fart * 1.4 - .4, 0, 1), sv = (o.sv || .55) * g * (.7 + .5 * loeb), t = d.t;
  for (const n in BENFASE) { const b = L[n]; if (!b) continue; const bag = n[0] === 'b', q = d.fase * 6.283 + (loeb > .5 ? (bag ? 0 : 2.6) + (n[1] === 'h' ? .5 : 0) : BENFASE[n] * 6.283); b.rotation.x = S(q) * sv; L[n + '2'].rotation.x = (bag ? 1 : 1) * Math.max(0, K(q)) * sv * 1.35; }
  L.krop.position.y += Math.abs(S(d.fase * 6.283)) * .05 * g * (o.h || 1); L.krop.rotation.x = S(d.fase * 6.283) * .09 * loeb; L.krop.rotation.z = S(d.fase * 6.283) * .03 * g; L.krop.scale.setScalar(1 + S(t * 2.2) * .008);
  L.hals.rotation.x = S(t * .9) * .05 + S(d.fase * 6.283 + 1) * .08 * g + (o.hals || 0) * (1 - g) ; L.hoved.rotation.y = (1 - g) * S(t * .53) * S(t * .31) * .7; L.hoved.rotation.x = S(t * 1.1) * .04;
  if (L.hale) { L.hale.rotation.y = S(t * 2.3) * .2; L.hale.rotation.x = g * .45; }
  if (d.hug > 0) { const h = hugH(d); L.krop.rotation.x -= h * .2; L.hals.rotation.x += h * (h < 0 ? .75 : .55); L.krop.position.z += h * .32; L.hoved.rotation.x -= h * .5; if (h < 0) for (const n of ['bv', 'bh']) { if (!L[n]) continue; L[n].rotation.x += h * .35; L[n + '2'].rotation.x -= h * .6; } }
}
export const ANIM = {
  hare(L, d) { const g = Math.min(1, d.fart * 1.5), q = d.fase * 6.283, h = Math.max(0, S(q)) * g; L.krop.position.y += h * .22; L.krop.rotation.x = -K(q) * .35 * g; for (const n of ['bv', 'bh']) { L[n].rotation.x = K(q) * .9 * g; L[n + '2'].rotation.x = -h * .5; } for (const n of ['fv', 'fh']) L[n].rotation.x = -K(q) * .8 * g; L.hoved.rotation.y = (1 - g) * S(d.t * .8) * .5; L.hals.rotation.x = (1 - g) * Math.max(0, S(d.t * .7)) * .5; },
  ulv: (L, d) => firAnim(L, d, { hals: .18 }), graaben: (L, d) => firAnim(L, d, { hals: .3 }), vildsvin: (L, d) => { firAnim(L, d, { sv: .6, hals: .25 }); if (d.st === 'far') L.hals.rotation.x += .4; }, los: (L, d) => { firAnim(L, d, { hals: .1 }); if (d.st === 'lur') { L.krop.position.y -= .2; for (const n in BENFASE) { L[n].rotation.x -= .6; L[n + '2'].rotation.x += 1.1; } } },
  ged: (L, d) => { firAnim(L, d); if (d.fart < .05 && S(d.t * .3) > 0) L.hals.rotation.x += 1.3; }, moskusokse: (L, d) => firAnim(L, d, { sv: .42, hals: .12 }),
  hugorm(L, d) { const g = .35 + d.fart; for (let i = 0; i < 12; i++) L['l' + i].rotation.y = S(d.fase * 9 - i * .85 + d.t * .6) * .34 * Math.min(1, g); L.hals.rotation.y = -L.l0.rotation.y * .5; const rejs = d.st === 'lur' || d.hug > 0 ? 1 : .25; L.hals.rotation.x = -.6 * rejs; L.hoved.rotation.x = .55 * rejs; if (d.hug > 0) { const h = hugH(d); L.hals.rotation.x += h * .6; L.hals.position.z += h * .5; } },
  krage(L, d) { const fl = d.fart > .15 || d.st === 'flyv'; if (fl) { const w = S(d.t * 15); L.vingev.rotation.z = w * .8; L.vingeh.rotation.z = -w * .8; L.vingev2.rotation.z = S(d.t * 15 - .8) * .6; L.vingeh2.rotation.z = -S(d.t * 15 - .8) * .6; L.bv.rotation.x = L.bh.rotation.x = 1; L.krop.rotation.x = .1; } else { for (const [n, s] of [['vingev', 1], ['vingeh', -1]]) { L[n].rotation.set(.1, s * 1.15, -s * .95); L[n + '2'].rotation.set(0, s * .35, -s * .2); } L.krop.rotation.x = -.35 + Math.max(0, S(d.t * 1.7) - .6) * 2.4; L.hoved.rotation.y = Math.round(S(d.t * .9) * 2) * .4; } },
  // tilstande: '' jager, 'snuser' følger spor, 'tabt' har mistet sporet, 'aeder' havre, 'blaendet' stejler for lyset
  helhest(L, d) {
    firAnim(L, d, { sv: .5, h: 1.6 }); const q = d.fase * 6.283, g = Math.min(1, d.fart * 1.6), t = d.t;
    L.fv.rotation.x = S(q) * .75 * g; L.fv2.rotation.x = Math.max(0, K(q)) * 1.1 * g; L.krop.position.y += Math.max(0, S(q - .6)) * .2 * g; L.krop.rotation.x += S(q - .4) * .12 * g; // det haltende trin
    L.hoved.rotation.y = 0; L.hals.rotation.x = .1; L.hoved.rotation.x = .25;
    if (d.st === 'snuser') { L.hals.rotation.x = 1.05 + S(t * 5) * .03; L.hoved.rotation.x = -.25 + S(t * 9) * .05; L.hals.rotation.y = S(t * 1.6) * .32; }
    else if (d.st === 'tabt') { const s = S(t * .8); L.hals.rotation.x = -.55; L.hals.rotation.y = s * .75; L.hoved.rotation.x = .1 + S(t * 11) * .03; L.hoved.rotation.y = s * .4; L.hoved.rotation.z = s * .35; L.fv.rotation.x = -Math.max(0, S(t * 2.4)) * .5; L.fv2.rotation.x = Math.max(0, S(t * 2.4)) * .8; }
    else if (d.st === 'aeder') { L.hals.rotation.x = 1.12; L.hoved.rotation.x = -.15 + Math.abs(S(t * 5)) * .09; L.hoved.rotation.z = S(t * 5) * .06; L.krop.rotation.x = .07; }
    else if (d.st === 'blaendet') { L.krop.rotation.x = -.5; L.krop.position.y += .42; L.krop.position.z -= .1; L.bv.rotation.x = L.bh.rotation.x = .5; L.fv.rotation.x = -1 + S(t * 9) * .3; L.fv2.rotation.x = 1.3; L.hals.rotation.x = -.35 + S(t * 13) * .08; L.hoved.rotation.y = S(t * 11) * .4; }
    if (d.hug > 0) { const h = hugH(d); if (h < 0) { L.krop.rotation.x += h * .28; L.krop.position.y -= h * .22; L.fv.rotation.x += h * .9; L.fv2.rotation.x -= h * 1.2; } else { L.krop.rotation.x += h * .12; L.hals.rotation.x += h * .3; } } // stejler først
  },
  // 'sidder' på en lygtepæl, 'jag' flyver, ellers lytter den på jorden
  natravn(L, d) {
    const t = d.t, W = (a, y, b) => { L.vingev.rotation.set(0, y, a); L.vingeh.rotation.set(0, -y, -a); L.vingev2.rotation.set(0, y * .8, b); L.vingeh2.rotation.set(0, -y * .8, -b); };
    if (d.st === 'jag' || d.st === 'flyv') { const w = S(t * 5.5); W(w * .55 + .15, 0, S(t * 5.5 - .9) * .5); L.krop.rotation.x = .42; L.krop.position.y += .5 + w * -.16; L.bv.rotation.x = L.bh.rotation.x = d.st === 'jag' ? -.6 : .9; L.hals.rotation.x = -.2; L.kaeb.rotation.x = d.st === 'jag' ? .45 + S(t * 14) * .1 : 0; L.hale.rotation.x = -.2; }
    else { const o = d.op ?? .3; W(-.95 + S(t * 1.2) * .03, 1.05, -.15); L.hoved.rotation.z = Math.round(S(t * 1.1) * 1.4) * .32; L.hoved.rotation.y = Math.round(S(t * .73) * 1.6) * .35; L.hals.rotation.x = .15 - o * .3; L.krop.rotation.x = -.18; L.hale.rotation.x = .3; if (d.st === 'sluger') { L.kaeb.rotation.x = .75; L.hals.rotation.x = .7; } }
    if (d.hug > 0) { L.hals.rotation.x += hugH(d) * .7; L.kaeb.rotation.x = .6; }
  },
  // 'lur' under vandet, 'spiller' violin, 'spring' griber, 'traet'
  noekken(L, d) {
    const t = d.t; L.krop.rotation.y = S(t * .8) * .12; L.krop.rotation.z = S(t * 1.1) * .06; L.hoved.rotation.z = .12 + S(t * .9) * .12;
    if (d.st === 'lur') { L.krop.position.y -= 1.72; } else if (d.st === 'spring' || d.hug > 0) { L.krop.rotation.x = .5; L.armV.rotation.x = L.armH.rotation.x = -2; L.hoved.rotation.x = -.4; } else if (d.st === 'traet') { L.krop.rotation.x = .45; L.krop.position.y -= .25; L.hoved.rotation.x = .4; }
    else { L.armV.rotation.set(-1.25, -.15, .15); L.armV2.rotation.set(-1.1, -.6, 0); L.hoved.rotation.y = .35; const b = S(t * 2.6) + .4 * S(t * 7.3); L.armH.rotation.set(-1.15, .5, -.15 + b * .06); L.armH2.rotation.set(-.55 + b * .3, .75, 0); }
  },
  gravso(L, d) { firAnim(L, d, { sv: .45, h: 1.8 }); L.hals.rotation.x += d.st === 'jag' ? .12 : .3; if (d.st === 'snuser') { L.hals.rotation.x = .45; L.hals.rotation.y = S(d.t * 1.5) * .4; } },
};
// Lindormen lægges direkte i verden. d.ring = { x, z, r, hul (vinkel), bredde (rad), lukket 0..1 } eller følger sit eget spor.
const _p = new THREE.Vector3(), _q = new THREE.Vector3();
export function ormAnim(m, d, hoejde) {
  const L = m.userData.L, sp = m.userData.spor; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0);
  if (d.ring) { // vinkel w = atan2(x, z), som spillets retninger
    const R = d.ring, a0 = R.hul + (R.bredde || .7) / 2, bue = 6.283 - (R.bredde || .7); for (let i = 0; i < ORM_LED; i++) { const w = a0 + bue * (1 - i / (ORM_LED - 1)), r = R.r + S(d.t * 1.4 + i * .5) * .12, x = R.x + S(w) * r, z = R.z + K(w) * r, b = L['l' + i]; b.position.set(x, hoejde(x, z) - .08 + Math.max(0, S(d.t * 2 + i * .6)) * .06, z); b.rotation.set(0, w + 1.5708, 0); b.scale.set(1, 1, bue * R.r / (ORM_LED - 1) / ORM_TRIN * 1.02); } sp.length = 0; L.l0.rotation.y += S(d.t) * .15; L.l0.position.y += .25 + S(d.t * 1.6) * .1; return;
  }
  const f = sp[0]; if (!f) for (let i = 0; i < 90; i++) sp.push([d.x - S(d.a) * i * .4, d.z - K(d.a) * i * .4]); else if (Math.hypot(d.x - f[0], d.z - f[1]) > 12) { sp.length = 0; return ormAnim(m, d, hoejde); } else if (Math.hypot(d.x - f[0], d.z - f[1]) > .3) { sp.unshift([d.x, d.z]); if (sp.length > 160) sp.pop(); }
  let j = 0, px = d.x, pz = d.z, rest = 0; const pkt = [[px, pz]]; for (let i = 1; i < ORM_LED; i++) { let mangler = ORM_TRIN; while (j < sp.length) { const e = sp[j], l = Math.hypot(e[0] - px, e[1] - pz); if (l >= mangler) { px += (e[0] - px) / l * mangler; pz += (e[1] - pz) / l * mangler; mangler = 0; break; } mangler -= l; px = e[0]; pz = e[1]; j++; } if (mangler) { const a = pkt[i - 1], b = pkt[i - 2] || [a[0] + S(d.a), a[1] + K(d.a)], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; px = a[0] + (a[0] - b[0]) / l * ORM_TRIN; pz = a[1] + (a[1] - b[1]) / l * ORM_TRIN; } pkt.push([px, pz]); }
  for (let i = 0; i < ORM_LED; i++) { const p = pkt[i], a = pkt[Math.max(0, i - 1)], c = pkt[Math.min(ORM_LED - 1, i + 1)], b = L['l' + i], bugt = S(i * .55 - d.t * 7) * Math.min(1, i / 6) * .22, w = i ? Math.atan2(a[0] - c[0], a[1] - c[1]) : d.a, ned = d.st === 'grav' ? -cl(2.2 - i * .1, 0, 2.2) : 0, hump = Math.max(0, S(i * .5 - d.t * 5)) * .3 * (i > 2 ? 1 : 0), x = p[0] + K(w) * bugt, z = p[1] - S(w) * bugt; b.scale.set(1, 1, 1); b.position.set(x, hoejde(x, z) + hump + ned + (i === 0 ? .35 : 0), z); b.rotation.set(0, w, 0); }
}
export function animer(m, d, hoejde) { const k = m.userData.k; if (k === 'lindorm') return ormAnim(m, d, hoejde); const L = m.userData.L; nul(L); (ANIM[k] || ANIM.ulv)(L, d); if (d.doed) m.rotation.z = d.doed * 1.5; }
export { nul };
