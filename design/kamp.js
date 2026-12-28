// SIDSTE GLØD: tal til runden for 6 spillere. Ren data, så det er let at prøve noget andet af.
// Afstande er i meter, tider i sekunder. Testudgaven kører 12 minutter: tre døgn på 4 minutter.
import * as D from './indhold.js';

Object.assign(D.TING, { sten: { n: 'Stone', i: 'klump', f: '#8d8f94' } });
D.REDSKAB.oekse1.n = 'Stone axe'; D.REDSKAB.hakke1 = { n: 'Pickaxe', slags: 'hakke', trin: 1, dmg: 11, cd: .6 };

export const REGEL = {
  spillere: 6,
  ring: 250,            // startpladserne ligger i en ring så langt fra midten. Der er lige så langt til hver nabo
  kant: 370,            // Mulmets kant, indtil det begynder at lukke
  runde: 720,           // tre døgn à 150 s dag og 90 s nat (D.TID)
  mulm: { fra: 480, til: 690, mindst: 16, slut: 750, skade: 7, slukker: 9 }, // lukker fra 'fra' til 'til', holder 'mindst' og lukker helt ved 'slut'. slukker: brændsel pr. sekund, når et bål ligger i Mulmet
  gloed: { start: 100, tab: 1.4, baaret: 1.15 }, // gløden, man starter med, holder cirka 70 s
  baal: { start: 45, maks: 100, prNiveau: 40, topNiveau: 4, brand: .27, trae: 5, lys: [0, 9, 10.5, 12, 13.5], hel: 3.2 },
  tyveri: { tid: 2.5, tager: 35, giver: 40, mindst: 6 },
  doed: { vent: 12, koster: 22 },
  plads: 45, haand: { dmg: 5, cd: .5, r: 2.2 },
  ting: { kvist: ['trae', 1], sten: ['sten', 1], skrot: ['skrot', 3], klaede: ['klaede', 2], baer: ['baer', 2], svamp: ['svamp', 1], kul: ['kul', 2], olie: ['olie', 1] }, vokserUd: 150,
  // Løse ting på kortet. start: [ting, antal, fra, til] om hver startplads. spredt: antal på resten af kortet. Sten er der få af, så man får brug for hakken.
  loest: { start: [['kvist', 15, 5, 17], ['sten', 10, 5, 17], ['kvist', 9, 14, 30], ['sten', 4, 14, 30], ['klaede', 4, 10, 30], ['skrot', 3, 12, 30], ['baer', 2, 10, 26]], spredt: [['kvist', 560], ['sten', 190], ['klaede', 230], ['skrot', 230], ['baer', 130]] },
  omStart: { klipper: 4, traeer: 10, fra: 9, til: 21 }, // klipper og træer, der altid står tæt på en startplads
  klippe: { slag: s => 2 + Math.round(s * 2), giver: 2, naer: 1.9 }, // slag, før en klippe af størrelsen s er væk, sten pr. slag, og hvor langt hakken når
  dyr: { maks: 18, hver: [9, 18] },
  mad: { baer: 10, svamp: 12, raakoed: 6, koed: 30 }, braendsel: { trae: 5, kul: 14, olie: 30 },
  skygge: { fart: 10, pust: { cd: 15, r: 11 }, hov: { cd: 11, r: 26 }, krager: { cd: 25, r: 24, tid: 12 } },
  syn: { dag: 34, nat: 13, lys: 38, baalDag: 100, baalNat: 170 }, // hvor langt computerspillerne ser. lys: når målet har lygte, glød eller står ved et bål. baal: så tæt på skal man være, før et fremmed bål kommer på kompasset
};

// Sværhed. Tallene gælder kun mellem et menneske og computeren; computerspillerne slås altid lige hårdt med hinanden.
// skade: hvor hårdt de rammer dig. varsel og cd: hvor længe de trækker våbnet tilbage, og hvor længe de venter mellem slag. syn: hvor langt væk de opdager dig.
// fred: så mange sekunder lader de dig være, medmindre du begynder. omvej: så mange meter længere går de hellere for at stjæle fra en anden. maksPaa: så mange går efter dig på én gang.
export const SVAERHED = {
  let: { n: 'Easy', skade: .4, varsel: .75, cd: 1.9, syn: .5, sigt: 2.4, fred: 300, omvej: 150, maksPaa: 1, gloed: .55, brand: .55, koster: 10, samler: 2, trae: 8, dyr: .35, dyrFred: 240, hel: 2, hviler: 1.2, mulm: .6, pause: true },
  normal: { n: 'Normal', skade: .7, varsel: .5, cd: 1.35, syn: .75, sigt: 1.5, fred: 180, omvej: 50, maksPaa: 2, gloed: .8, brand: .8, koster: 16, samler: 1, trae: 6, dyr: .65, dyrFred: 120, hel: 1.3, hviler: .4, mulm: .8, pause: false },
  svaer: { n: 'Hard', skade: 1, varsel: .34, cd: 1, syn: 1, sigt: 1, fred: 0, omvej: 0, maksPaa: 9, gloed: 1, brand: 1, koster: 22, samler: 1, trae: 5, dyr: 1, dyrFred: 0, hel: 1, hviler: 0, mulm: 1, pause: false },
};

// Skade på hegn og andre bygninger pr. slag. En økse er hurtigst.
export const BRYD = { oekse1: 20, hakke1: 14, spyd: 9, segl: 11, bue: 0, armbroest: 0 };

// sted: 'haand' kan laves hvor som helst, 'baenk' kræver ens egen værkbænk i nærheden
const o = (id, n, sted, pris, giv, d) => ({ id, n, sted, pris, giv, d });
export const LAV = [
  o('oekse1', 'Stone axe', 'haand', { trae: 3, sten: 2 }, { red: 'oekse1' }, 'Fells trees and breaks fences.'),
  o('hakke1', 'Pickaxe', 'haand', { trae: 3, sten: 2 }, { red: 'hakke1' }, 'Breaks boulders into stone.'),
  o('forbinding', 'Bandage', 'haand', { klaede: 2 }, { ting: ['forbinding', 1] }, 'Heals 35.'),
  o('spyd', 'Ash spear', 'baenk', { trae: 6, sten: 3 }, { red: 'spyd' }, 'Long reach. Five hits kill.'),
  o('bue', 'Longbow', 'baenk', { trae: 10, klaede: 2 }, { red: 'bue', ting: ['pile', 8] }, 'Comes with 8 arrows.'),
  o('pile', '8 arrows', 'baenk', { trae: 3, sten: 1 }, { ting: ['pile', 8] }, 'For the longbow.'),
  o('segl', 'Bog blade', 'baenk', { trae: 4, skrot: 12 }, { red: 'segl' }, 'Fast. Four hits kill.'),
  o('brynje1', 'Leather coat', 'baenk', { klaede: 6 }, { red: 'brynje1' }, 'Takes 15% off every hit.'),
  o('armbroest', 'Crossbow', 'baenk', { trae: 12, skrot: 16 }, { red: 'armbroest', ting: ['bolte', 5] }, 'Two hits kill. Slow.'),
  o('bolte', '5 bolts', 'baenk', { trae: 2, skrot: 2 }, { ting: ['bolte', 5] }, 'For the crossbow.'),
];
export const BYGPRIS = {
  baal: { trae: 5, sten: 3 }, baenk: { trae: 10, sten: 4 },
  mur: { trae: 4, sten: 2 }, port: { trae: 6, sten: 2 }, pigge: { trae: 5 }, taarn: { trae: 12, sten: 6, skrot: 6 },
};
export const BYGHP = { mur: 160, port: 170, pigge: 80, taarn: 140, baenk: 90 };
export const TAARN = { dmg: 8, cd: 1.6, r: 15 }, PIGGE = 14;

export const NAVNE = ['Asta', 'Birk', 'Runa', 'Storm', 'Liv', 'Ravn', 'Embla', 'Ulf', 'Saga', 'Frode', 'Tyra', 'Skjold'];
export const UDSEENDE = ['vandrer', 'jaeger', 'smed', 'spejder', 'kok', 'skovhugger'];

// Hvad en computerspiller bygger og laver, i rækkefølge. 'byg' er næste del af basen.
export const VANER = {
  bygger: { mod: .35, togt: 260, liste: ['oekse1', 'baenk', 'hakke1', 'byg', 'byg', 'byg', 'spyd', 'byg', 'byg', 'byg', 'byg', 'byg', 'bue', 'forbinding', 'brynje1', 'byg', 'byg', 'taarn'] },
  roever: { mod: .85, togt: 125, liste: ['oekse1', 'baenk', 'hakke1', 'spyd', 'forbinding', 'bue', 'brynje1', 'byg', 'byg', 'byg', 'byg', 'segl'] },
  jaeger: { mod: .6, togt: 185, liste: ['oekse1', 'baenk', 'hakke1', 'bue', 'byg', 'byg', 'spyd', 'forbinding', 'pile', 'byg', 'byg', 'byg', 'byg', 'byg', 'byg', 'armbroest'] },
  forsigtig: { mod: .2, togt: 320, liste: ['oekse1', 'baenk', 'hakke1', 'byg', 'byg', 'byg', 'byg', 'spyd', 'forbinding', 'byg', 'byg', 'byg', 'byg', 'forbinding', 'brynje1', 'bue'] },
};
