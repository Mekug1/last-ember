// HOLD THE EMBER (Glødevagten): indhold, tal og tekster. Ejes af Spildesign. Ren data: ingen browser, ingen 3D, ingen regler i kode.
// Afstande er i meter, tider i sekunder, "nat" = en overlevet nat, "hak" = et hak på Vinterhjulet (målet er 60).

// ---------- MÅL OG TID ----------
export const TID = { dag: 150, nat: 90 };
export const MAAL = 60; // hak på Vinterhjulet, før Solhvervsnatten begynder
export const HJUL = { prNat: 1, sagnPrNat: 1, lytterMod: 20 }; // ét sagn pr. nat for hele holdet. Alle, der sidder ved bålet og lytter, får 20 ekstra helbred til næste daggry
export const SPILLER = { hp: 100, gaa: 5, loeb: 7.8, udholdTab: 15, udholdVind: 12, sultPrMin: 11, armLaengde: 2.6, gnister: 3, lygteTabPrSek: .95,
  rul: { tid: .62, laengde: 4.4, fri: [.03, .4], ud: 20, pause: .2 },
  sigte: { naer: .8, fjern: .1, bredde: 1.2 } }; // rul: varighed, meter, usårlig fra-til, udholdenhed, pause før næste
// varsel: fra et angreb begynder, til det rammer. DYR[k].varsel går forud, så store dyr er lettere at læse.
// bagfra: varslet ganges med dette, når angriberen er uden for synet (mere end udsyn radianer fra blikket).
// samtidig: så mange må slå på den samme spiller på én gang. Resten holder afstand, til der bliver plads. Skytter tæller ikke med.
export const KAMP = { varsel: .45, bagfra: 1.5, udsyn: .9, samtidig: 2 };

// Hvert sted i koden, der spørger "hvor mange spillere", skal bruge disse faktorer.
export const HOLD = {
  1: { brand: 1, baalXp: 1, fjendeAntal: 1, fjendeHp: 1, dyrAntal: 1 },
  2: { brand: 1.5, baalXp: 1.7, fjendeAntal: 1.6, fjendeHp: 1.2, dyrAntal: 1.4 },
  3: { brand: 1.9, baalXp: 2.3, fjendeAntal: 2.2, fjendeHp: 1.3, dyrAntal: 1.7 },
  4: { brand: 2.2, baalXp: 2.8, fjendeAntal: 2.8, fjendeHp: 1.4, dyrAntal: 2 },
};
export const MAKKER = {
  naer: 12, udholdBonus: .2,             // bedre åndedræt, når I er tæt på hinanden
  maaltid: 1.5,                          // spiser begge ved bålet inden for 10 s, mætter maden mere
  gloedTo: 2,                            // går makkeren ved siden af, holder den bårne glød dobbelt så længe
  nede: 45, loeft: 4, loeftHp: 30, forbindingHp: 55, // slået ud: tid før gnisten bruges, tid at løfte, helbred efter løft
  gnisterFaelles: { 2: 4, 3: 5, 4: 6 },                     // holdet deler gnisterne
};

export const BAAL = {
  // xp = brændsel for at nå næste niveau, sikker = lyskredsens radius, raekke = hvor langt Mulmet er trængt tilbage
  niveau: [null,
    { n: 'Ember', xp: 120, sikker: 11, raekke: 75 }, { n: 'Flame', xp: 320, sikker: 14, raekke: 130 },
    { n: 'Campfire', xp: 720, sikker: 18, raekke: 195 }, { n: 'Blaze', xp: 1250, sikker: 22, raekke: 260 },
    { n: 'Beacon', xp: Infinity, sikker: 27, raekke: 320 }],
  start: 70, maks: n => 100 + 50 * n, brand: .37, sejhed: .07,
};

// ---------- TING ----------
// br: brændværdi, sult/hp: hvad det giver, i: ikon, let: fylder ikke i sækken
export const TING = {
  trae: { n: 'Wood', br: 5, i: 'log' }, kul: { n: 'Coal', br: 16, i: 'klump', f: '#3b3a44' }, olie: { n: 'Lamp oil', br: 35, i: 'dunk' }, tjaere: { n: 'Tar barrel', br: 75, i: 'toende' },
  skrot: { n: 'Scrap', i: 'tandhjul' }, skind: { n: 'Hide', i: 'skind' }, klaede: { n: 'Cloth', i: 'klaede' },
  sodsten: { n: 'Sootstone', i: 'krystal', f: '#a04cc4', d: 'Found in the Underbarrow and on raider captains.' },
  tordensten: { n: 'Thunderstone', i: 'krystal', f: '#3fb8b0', d: 'Lies where lightning has struck.' },
  raakoed: { n: 'Raw meat', sult: 8, hp: -8, i: 'koed', f: '#c4504c' }, koed: { n: 'Roast meat', sult: 32, hp: 4, i: 'koed', f: '#8a4b2a' },
  raafisk: { n: 'Raw fish', sult: 6, hp: -5, i: 'fisk', f: '#7fa0a8' }, fisk: { n: 'Roast fish', sult: 26, hp: 6, i: 'fisk', f: '#c08a45' },
  baer: { n: 'Lingonberries', sult: 7, hp: 1, i: 'baer' }, svamp: { n: 'Chanterelle', sult: 9, i: 'svamp' }, maelk: { n: 'Goat milk', sult: 18, hp: 8, i: 'krukke', f: '#f2ead8' },
  roe: { n: 'Turnip', sult: 14, hp: 2, i: 'roe', f: '#c9739b' }, graeskar: { n: 'Pumpkin', sult: 24, hp: 3, i: 'roe', f: '#e0792c' },
  havre: { n: 'Sheaf of oats', i: 'neg', f: '#d9b45a', d: 'The Hollow Mare cannot walk past a sheaf of oats.' },
  roefroe: { n: 'Turnip seeds', i: 'froe' }, graeskarfroe: { n: 'Pumpkin seeds', i: 'froe', f: '#e0792c' }, havrefroe: { n: 'Seed oats', i: 'froe', f: '#d9b45a' },
  gryde1: { n: 'Bog stew', sult: 55, hp: 20, i: 'skaal', f: '#7c8c3f' }, gryde2: { n: 'Hunter’s stew', sult: 75, hp: 35, i: 'skaal', f: '#9a5230' },
  gryde3: { n: 'Solstice soup', sult: 100, hp: 100, buff: 'styrke', i: 'skaal', f: '#e2a02f' },
  forbinding: { n: 'Bandage', hp: 35, i: 'forbinding' }, salve: { n: 'Herbal salve', hp: 90, i: 'krukke' },
  pile: { n: 'Arrows', i: 'pil', let: true }, bolte: { n: 'Bolts', i: 'pil', f: '#8c93a0', let: true }, dirk: { n: 'Lockpick', i: 'noegle' }, smykke: { n: 'Trinket', i: 'ring' },
};

// Redskaber fylder ikke i sækken og går ikke i stykker.
export const REDSKAB = {
  oekse1: { n: 'Blunt axe', slags: 'oekse', trin: 1, dmg: 9, hug: 9, cd: .55 }, oekse2: { n: 'Forest axe', slags: 'oekse', trin: 2, dmg: 15, hug: 14, cd: .5 }, oekse3: { n: 'Thunder axe', slags: 'oekse', trin: 3, dmg: 26, hug: 40, cd: .5 },
  spyd: { n: 'Ash spear', slags: 'naer', dmg: 20, cd: .6, r: 3.4 }, segl: { n: 'Bog blade', slags: 'naer', dmg: 26, cd: .45, r: 2.6 },
  gloedesvaerd: { n: 'Ember sword', slags: 'naer', dmg: 38, cd: .55, r: 2.9, brand: 4 }, tordenlanse: { n: 'Thunder lance', slags: 'naer', dmg: 56, cd: .7, r: 3.8, lam: .6 },
  bue: { n: 'Longbow', slags: 'fjern', dmg: 26, cd: .9, r: 30, am: 'pile' }, armbroest: { n: 'Crossbow', slags: 'fjern', dmg: 55, cd: 1.6, r: 36, am: 'bolte' }, giftbue: { n: 'Adder bow', slags: 'fjern', dmg: 24, cd: .8, r: 30, am: 'pile', gift: 6 },
  stang1: { n: 'Hazel rod', slags: 'stang', trin: 1 }, stang2: { n: 'Lake rod', slags: 'stang', trin: 2 },
  lur: { n: 'Bronze Horn', slags: 'lur', trin: 1, cd: 20, r: 60, d: 'Breaks the Fiddler’s tune, calls your animals and shows your partner where you are.' },
  brynje1: { n: 'Leather coat', slags: 'brynje', trin: 1, vaern: .15 }, brynje2: { n: 'Iron mail', slags: 'brynje', trin: 2, vaern: .32 }, brynje3: { n: 'Soot plate', slags: 'brynje', trin: 3, vaern: .48 },
  kappe: { n: 'Wool cloak', slags: 'kappe', trin: 1 },
  saek1: { n: 'Canvas pack', slags: 'saek', trin: 1, plads: 30 }, saek2: { n: 'Leather pack', slags: 'saek', trin: 2, plads: 55 }, saek3: { n: 'Pack frame', slags: 'saek', trin: 3, plads: 90 },
};

export const BYG = {
  mur: { n: 'Log fence', hp: 160, mur: 1.7, d: 'Keeps enemies out. You can slip through until the camp has a gate.' },
  port: { n: 'Log gate', hp: 200, mur: 1.7, port: true, d: 'Opens when you come close and shuts behind you. Enemies can slip in while it is open.' },
  pigge: { n: 'Stakes', hp: 90, dmg: 16, d: 'Hurts anything that walks into them.' },
  saks: { n: 'Fox trap', hp: 60, dmg: 30, fast: 5, d: 'Holds one enemy fast. Resets at dawn.' },
  klokke: { n: 'Bell line', hp: 40, r: 14, d: 'Rings when something nears the camp.' },
  taarn: { n: 'Watchtower', hp: 150, dmg: 14, cd: 1.5, r: 19, d: 'Shoots at enemies on its own.' },
  lynstang: { n: 'Lightning rod', hp: 100, d: 'Draws the lightning and gathers thunderstones.' },
  bed: { n: 'Garden bed', hp: 60, d: 'Plant seeds and harvest the next day.' }, gryde: { n: 'Clay pot', hp: 80, d: 'Lets you cook stews.' },
  savbuk: { n: 'Water saw', hp: 90, giver: { trae: 8 }, d: 'Gives 8 wood every morning.' }, kvaern: { n: 'Scrap mill', hp: 90, giver: { skrot: 4 }, d: 'Gives 4 scrap every morning.' }, toerre: { n: 'Drying rack', hp: 60, steger: 4, d: 'Cooks 4 raw foods every night.' },
  varde: { n: 'Waystone', hp: 200, d: 'Travel between your waystones and the fire.' },
  lygtepael: { n: 'Lamp post', hp: 60, lys: 9, d: 'Lights the dark and lures the Gloamwing away from the fire.' },
  taeppe: { n: 'Woven rug', hp: 40, d: 'Decoration for the camp.' }, bord: { n: 'Long table', hp: 60, d: 'Eat together here and food fills you more.' }, krans: { n: 'Pine wreath', hp: 40, d: 'Decoration for the camp.' },
};

// En ny seng afløser den gamle. Fordelen gælder hele dagen, hvis du er i lyskredsen ved daggry.
export const SENGE = {
  seng1: { n: 'Straw bed', trin: 1, morgen: { hp: 25 }, d: 'You wake with 25 more health.' },
  seng2: { n: 'Box bed', trin: 2, morgen: { hp: 50, udhold: 1.25 }, d: 'You wake with 50 more health and can run longer all day.' },
  seng3: { n: 'Canopy bed', trin: 3, morgen: { hp: 100, udhold: 1.25, sult: .8 }, d: 'You wake fully healed, run longer and get hungry more slowly.' },
};

// lv: værkbænkens niveau (1-3). faar: ting/redskab/byg/seng
const o = (id, lv, pris, faar, antal = 1) => ({ id, lv, pris, faar, antal });
export const OPSKRIFT = [
  o('forbinding', 1, { klaede: 2 }, 'ting'), o('spyd', 1, { trae: 6, skrot: 2 }, 'redskab'), o('bue', 1, { trae: 12, klaede: 2 }, 'redskab'), o('pile', 1, { trae: 2, skrot: 1 }, 'ting', 12),
  o('mur', 1, { trae: 5 }, 'byg'), o('port', 1, { trae: 8, skrot: 2 }, 'byg'), o('pigge', 1, { trae: 6 }, 'byg'), o('lygtepael', 1, { trae: 5, skrot: 2 }, 'byg'), o('bed', 1, { trae: 6 }, 'byg'), o('seng1', 1, { trae: 12, klaede: 3 }, 'seng'), o('stang1', 1, { trae: 5, klaede: 1 }, 'redskab'), o('krans', 1, { trae: 4, baer: 2 }, 'byg'),
  o('oekse2', 2, { trae: 8, skrot: 12 }, 'redskab'), o('saek2', 2, { skind: 5, klaede: 3 }, 'redskab'), o('brynje1', 2, { skind: 6 }, 'redskab'), o('kappe', 2, { skind: 5, klaede: 4 }, 'redskab'), o('segl', 2, { trae: 4, skrot: 18 }, 'redskab'), o('lur', 2, { skrot: 10, skind: 1 }, 'redskab'),
  o('klokke', 2, { skrot: 5, klaede: 1 }, 'byg'), o('saks', 2, { skrot: 6 }, 'byg'), o('taarn', 2, { trae: 25, skrot: 18 }, 'byg'), o('lynstang', 2, { skrot: 14 }, 'byg'), o('gryde', 2, { skrot: 12 }, 'byg'), o('toerre', 2, { trae: 14, klaede: 1 }, 'byg'), o('savbuk', 2, { trae: 20, skrot: 12 }, 'byg'),
  o('salve', 2, { svamp: 3, klaede: 2, baer: 3 }, 'ting'), o('dirk', 2, { skrot: 5 }, 'ting'), o('tjaere', 2, { trae: 10, olie: 1 }, 'ting'), o('seng2', 2, { trae: 24, klaede: 6, skrot: 8 }, 'seng'), o('bord', 2, { trae: 14 }, 'byg'), o('taeppe', 2, { klaede: 5 }, 'byg'),
  o('oekse3', 3, { trae: 15, skrot: 20, tordensten: 2 }, 'redskab'), o('armbroest', 3, { trae: 15, skrot: 28 }, 'redskab'), o('bolte', 3, { trae: 2, skrot: 3 }, 'ting', 10), o('giftbue', 3, { trae: 20, svamp: 8, sodsten: 1 }, 'redskab'), o('gloedesvaerd', 3, { skrot: 30, kul: 10, sodsten: 2 }, 'redskab'), o('tordenlanse', 3, { trae: 12, skrot: 24, tordensten: 4 }, 'redskab'),
  o('brynje2', 3, { skrot: 30, skind: 6 }, 'redskab'), o('brynje3', 3, { skrot: 40, sodsten: 3 }, 'redskab'), o('saek3', 3, { skind: 12, klaede: 8, trae: 10 }, 'redskab'), o('stang2', 3, { trae: 10, skrot: 12 }, 'redskab'),
  o('varde', 3, { trae: 10, skrot: 10, sodsten: 1 }, 'byg'), o('kvaern', 3, { trae: 12, skrot: 25 }, 'byg'), o('seng3', 3, { trae: 40, klaede: 12, sodsten: 1 }, 'seng'),
];
export const BAENK = [null, null, { trae: 20, skrot: 12 }, { trae: 40, skrot: 40, skind: 3 }];
export const GRYDE = [{ id: 'gryde1', pris: { svamp: 2, roe: 1 } }, { id: 'gryde2', pris: { raakoed: 2, roe: 1, svamp: 1 } }, { id: 'gryde3', pris: { raafisk: 2, graeskar: 1, baer: 4 } }];
export const AFGROEDE = { roe: { froe: 'roefroe', giver: 3 }, graeskar: { froe: 'graeskarfroe', giver: 2 }, havre: { froe: 'havrefroe', giver: 2 } };

// ---------- LANDSKABER ----------
// dyr og natur er lodtrækninger: står noget to gange, er det dobbelt så almindeligt.
export const LAND = {
  skov: { n: 'Duskpines', dyr: ['hare', 'hare', 'ged', 'krage', 'ulv', 'ulv', 'vildsvin', 'graaben'], natur: ['skrot', 'baer', 'svamp', 'havre', 'skrot', 'roefroe'], d: 'Pine and birch. Everything begins here.' },
  frost: { n: 'Frostfen', kulde: 1.4, dyr: ['hare', 'ulv', 'los', 'moskus'], natur: ['skrot', 'baer', 'klaede', 'skrot'], d: 'The cold takes you if you stay too long.' },
  aske: { n: 'Cinderlands', dyr: ['krage', 'hugorm', 'vildsvin', 'graaben'], natur: ['kul', 'kul', 'skrot', 'olie'], d: 'A burnt forest where charcoal mounds still smolder.' },
  sump: { n: 'Fiddler’s Mire', dyr: ['hugorm', 'hugorm', 'hare', 'vildsvin', 'krage'], natur: ['svamp', 'svamp', 'graeskarfroe', 'havrefroe', 'klaede'], d: 'Soft water, and a fiddle in the night.' },
};
export const KISTE = [null,
  { a: 3, l: [['trae', 3, 6], ['skrot', 2, 4], ['forbinding', 1, 1], ['baer', 2, 4], ['klaede', 1, 3], ['pile', 3, 6]] },
  { a: 3, l: [['skrot', 3, 7], ['klaede', 2, 4], ['forbinding', 1, 2], ['pile', 5, 10], ['olie', 1, 1], ['graeskarfroe', 1, 3], ['dirk', 1, 1]] },
  { a: 4, l: [['skrot', 5, 10], ['olie', 1, 2], ['salve', 1, 1], ['bolte', 4, 8], ['smykke', 1, 1], ['kul', 2, 5], ['sodsten', 1, 1]] },
  { a: 4, l: [['skrot', 8, 14], ['salve', 1, 1], ['bolte', 6, 12], ['sodsten', 1, 2], ['tjaere', 1, 1], ['smykke', 1, 2]] },
  { a: 5, l: [['skrot', 10, 18], ['sodsten', 1, 3], ['salve', 1, 2], ['smykke', 1, 2], ['tjaere', 1, 2]] }];

// ---------- DYR OG FJENDER ----------
// ven: læg maden, gå mindst "ro" meter væk, og lad dyret spise i fred så mange gange. nytte: det dyret kan, når det er din ven.
export const DYR = {
  hare: { n: 'Hare', hp: 12, v: 6.6, ai: 'flugt', faar: { raakoed: 1, skind: 1 }, ven: { mad: 'roe', gange: 1, ro: 5, nytte: 'varsel', d: 'Thumps the ground when a Shade is coming.' } },
  krage: { n: 'Crow', hp: 8, v: 8, ai: 'flugt', faar: { raakoed: [0, 1] }, ven: { mad: 'baer', gange: 2, ro: 6, nytte: 'finder', d: 'Finds an unlocked chest each day and points the way.' } },
  ged: { n: 'Wild goat', hp: 35, v: 5.8, ai: 'flugt', faar: { raakoed: 2, skind: 1 }, ven: { mad: 'havre', gange: 2, ro: 6, nytte: 'baerer', plads: 25, giver: { maelk: 1 }, d: 'Carries 25 items and gives milk every morning.' } },
  ulv: { n: 'Wolf', hp: 45, v: 6.3, dmg: 10, cd: 1.3, syn: 17, ai: 'jag', flygt: .3, faar: { raakoed: [1, 2], skind: 1 }, ven: { mad: 'koed', gange: 2, ro: 8, nytte: 'kaemper', kaemp: 9, d: 'Fights at your side.' } },
  graaben: { n: 'Old Graypelt', hp: 110, v: 6.7, dmg: 16, cd: 1.2, syn: 20, ai: 'jag', flygt: .15, faar: { raakoed: 3, skind: 3 }, ven: { mad: 'koed', gange: 4, ro: 9, nytte: 'kaemper', kaemp: 18, d: 'An old pack leader. Other wolves leave you alone.' } },
  vildsvin: { n: 'Wild boar', hp: 80, v: 5.9, dmg: 18, cd: 1.7, varsel: .6, syn: 10, ai: 'jag', faar: { raakoed: 4, skind: 2 }, ven: { mad: 'graeskar', gange: 3, ro: 7, nytte: 'graver', giver: { svamp: 2, roefroe: 1 }, d: 'Digs up mushrooms and seeds every morning.' } },
  los: { n: 'Lynx', hp: 70, v: 7.2, dmg: 22, cd: 1.6, syn: 22, ai: 'snig', faar: { raakoed: 2, skind: 3 }, ven: { mad: 'raafisk', gange: 3, ro: 10, nytte: 'jaeger', giver: { raakoed: 2 }, d: 'Leaves its catch by the fire every morning.' }, d: 'Creeps closer only when your back is turned. Look at it and it freezes.' },
  hugorm: { n: 'Adder', hp: 30, v: 3.5, dmg: 9, gift: 5, cd: 1.5, syn: 5, ai: 'vagtsom', faar: { raakoed: 1, svamp: [0, 1] }, d: 'Hisses for two seconds before it bites. Back away.' },
  moskus: { n: 'Musk ox', hp: 380, v: 4.6, dmg: 34, cd: 2, varsel: .75, syn: 9, ai: 'fredelig', faar: { raakoed: 8, skind: 7 }, ven: { mad: 'havre', gange: 5, ro: 8, nytte: 'varme', r: 8, d: 'Keeps you warm while you walk beside it.' }, d: 'Leaves you alone until you strike it.' },
  roever: { n: 'Ember Raider', hp: 55, v: 4.6, dmg: 8, cd: 1.4, syn: 9, ai: 'roever', faar: { klaede: [0, 2], skrot: [0, 2] } }, skytte: { n: 'Raider Archer', hp: 40, v: 4.3, dmg: 8, cd: 2.6, syn: 18, ai: 'roever', fjern: 15, faar: { pile: [1, 4], klaede: [0, 1] } },
  hoevding: { n: 'Raider Captain', hp: 220, v: 4.4, dmg: 20, cd: 1.8, varsel: .65, syn: 14, ai: 'roever', faar: { sodsten: 1, skrot: 5, smykke: 1 } },
  doed: { n: 'Marching Dead', skygge: 1, v: 2.4, dmg: 25, cd: 2, ai: 'march', d: 'Walks straight ahead and touches only those in its way.' },
  helhest: { n: 'Hollow Mare', skygge: 1, v: 4.8, dmg: 26, cd: 1.5, ai: 'helhest' }, natravn: { n: 'Gloamwing', skygge: 1, v: 9, dmg: 0, cd: 1, ai: 'natravn' },
  lindorm: { n: 'Ashwyrm', skygge: 1, v: 12, dmg: 45, cd: 1, ai: 'lindorm' }, noekken: { n: 'Drowned Fiddler', skygge: 1, v: 0, dmg: 14, cd: 1, ai: 'noekken' }, gravso: { n: 'Barrow Sow', skygge: 1, v: 3.4, dmg: 40, cd: 1.4, ai: 'gravso' },
};
export const VENNER = { maks: 2, maksDyreven: 3, navne: ['Tuft', 'Spark', 'Moss', 'Scruff', 'Freya', 'Balder', 'Heather', 'Hazel', 'Rune', 'Soot', 'Shadow', 'Troll'] };

// ---------- SKYGGERNE ----------
// Kan ikke dræbes. Hver har én regel, som spilleren kan lære og udnytte. fraHak: tidligst på Vinterhjulet.
export const SKYGGER = {
  helhest: { hvor: 'everywhere at night', fraHak: 2, chance: .3, hvert: 7,
    regel: 'Blind. Follows the exact footprints you left, not you.',
    sporLevetid: 60, vLygte: 7, // farten stiger fra 4,8 til 7, når din lygte er tændt inden for 30 m
    lygteAfstand: 30, taber: 'vand', sniffer: 6, // går du gennem lavt vand, står den og snuser i 6 s og går så væk, hvis sporet er brudt
    havre: 25, // et havreneg på jorden holder den fast i 25 s
    lyskreds: 'waits at the edge; if the fire dies, it walks right in', raad: 'Put out your lantern, walk through water, or lay down a sheaf of oats.' },
  natravn: { hvor: 'the camp at night', fraHak: 8, chance: .22, hvert: 9,
    regel: 'Swallows light. Always takes the lamp post farthest from the fire, and the fire last.',
    slugLampe: 12, slugBaalPrSek: 1.6, bliver: 40, // en slugt lampe er slukket til daggry
    skraem: { lygte: 2, afstand: 7, lur: true }, raad: 'Put lamp posts out in the dark, and shine your lantern in its eyes for two seconds.' },
  lindorm: { hvor: 'aske', fraHak: 0, regel: 'Sleeps under the ash. Noise wakes it, and then it coils a ring around you.',
    uro: { hug: 6, loeb: 3, kiste: 12, slag: 4 }, falder: 2.5, vaagner: 100, // løb regnes pr. sekund, resten pr. gang
    ring: { fra: 14, til: 3, tid: 8, hul: 1.1, drejer: .35 }, // radius i meter, hullets bredde og drejning i radianer
    raad: 'Find the gap in the ring and run out before it closes. Walk instead of running when the ground rumbles.' },
  noekken: { hvor: 'sump', fraHak: 0, chance: .2, hvert: 7, regel: 'Plays you down into the water. The pull grows stronger the longer you listen.',
    r: 26, traek: [1, 5.4], stiger: 9, drukner: 14, slutter: 22, bryd: { lur: true, makker: 2.5, slag: 3 }, // makker: en ven inden for 2,5 m holder dig fast. slag: tre slag i luften bryder også spillet
    raad: 'Blow the horn, swing your weapon three times, or let your partner hold on to you.' },
  gravso: { hvor: 'dyb', fraHak: 0, regel: 'The only light in the Underbarrow. You can read the runes only in the glow of its bristles.',
    lysR: 16, forTaet: 6, varsel: 1.2, moerkeSkade: 3, moerkeEfter: 8, fartPrRune: .5, runerPrTur: 3, laes: 3, // efter 8 s i mørke koster det 3 helbred pr. sekund
    raad: 'Follow six to sixteen meters behind. Hide in an alcove when it turns.' },
};
export const DYBET = { baalNiveau: 3, sover: 3 }; // hviler tre nætter efter et besøg, hvor en rune er læst
export const RUNER = { liv: { n: 'Rune of Life', d: '+15 health' }, vind: { n: 'Rune of Wind', d: '+5% speed' }, gloed: { n: 'Rune of Embers', d: 'The fire burns 8% slower' }, stilhed: { n: 'Rune of Silence', d: 'Your footprints fade 25% faster' } };

// ---------- GLØDERØVERNE ----------
export const ROEVERE = { foersteNat: 3, imellem: [3, 4], varsel: 12, antal: n => Math.min(7, 2 + Math.floor(n / 5)), skytteHver: 3, hoevdingFraNat: 10, stjaeler: 14, taberVedSlag: true, // slår du en røver, der flygter med gløder, får bålet dem igen
  toldsten: { x: 20, z: -16, pris: { koed: 4, klaede: 4 }, d: 'Leave food and cloth on the Toll Stone before dark, and they will pass by tonight.' } };
export const BORG = { n: 'Raiders’ Hold', fjender: { roever: 5, skytte: 2, hoevding: 1 }, tilbageEfter: 6 };

// ---------- DE FIRE GLØDEVAGTER ----------
// De er stivnet til sten. Bestå prøven, sæt en glød fra dit bål i brystet på dem, og følg dem hjem.
export const VAGTER = [
  { id: 'gorm', n: 'Gorm', h: 'Smith', x: -78, z: 62, land: 'skov', baal: 2, prove: { t: 'bring', ting: { kul: 6, skrot: 10 }, m: 'Light the cold forge' }, skygge: 'lindorm', gave: 'Scrap costs are 15% lower, and he repairs the camp at dawn.', job: 'skrot' },
  { id: 'ylva', n: 'Ylva', h: 'Herbalist', x: 60, z: 158, land: 'sump', baal: 3, prove: { t: 'find', antal: 3, r: 35, ting: 'Moonheather', m: 'Pick three sprigs of moonheather. They glow only when your lantern is out' }, skygge: 'noekken', gave: 'You heal faster in the firelight, and she makes a salve every third night.', job: 'mad' },
  { id: 'troels', n: 'Torsten', h: 'Archer', x: 206, z: -52, land: 'aske', baal: 4, prove: { t: 'skyd', antal: 5, tid: 50, m: 'Hit five bells with arrows or bolts before the sand runs out' }, skygge: 'helhest', gave: 'He shoots alongside you when the raiders come.', job: 'vagt' },
  { id: 'sif', n: 'Sif', h: 'Singer', x: -48, z: -248, land: 'frost', baal: 4, prove: { t: 'melodi', sten: 4, laengde: [3, 4, 5], m: 'Play the melody on the singing stones' }, skygge: 'natravn', gave: 'The Shades come a third less often.', job: 'trae' },
];
export const JOB = { trae: 'Chops wood', skrot: 'Gathers scrap', mad: 'Finds food', vagt: 'Keeps watch', hvil: 'Rests' };
export const JOBGIVER = { trae: { trae: 6 }, skrot: { skrot: 4 }, mad: { raakoed: 1, baer: 2, svamp: 1 } }; // pr. morgen, +25 % pr. tillidstrin
export const TILLID = [0, 3, 8, 15];

// ---------- SAGN ----------
// Et sagn fås første gang, noget sker. Hvert sagn kan fortælles én gang ved bålet efter mørkets frembrud og drejer Vinterhjulet ekstra hak.
// naar: [hændelse, antal]. Hændelserne står i README.
const s = (id, n, naar, hak, t) => ({ id, n, naar, hak, t });
export const SAGN = [
  s('foerste', 'The first night', ['nat', 1], 1, 'I thought it was the dark that was breathing. It was me.'),
  s('oekse', 'The one who felled ten', ['trae', 10], 1, 'The tenth tree fell the wrong way. I can laugh about it now.'),
  s('spor', 'Hooves behind me', ['undslap:helhest', 1], 2, 'Three hoofbeats and a pause. I walked out into the water, and then I heard it searching.'),
  s('neg', 'Oats for the Mare', ['havre:helhest', 1], 2, 'It ate the oats like any ordinary horse. That was the worst part.'),
  s('ravn', 'The hole in the wing', ['skraemt:natravn', 1], 2, 'I saw the stars through the hole in its wing.'),
  s('orm', 'The ring in the ash', ['undslap:lindorm', 1], 3, 'The ring closed right behind my heel. I still have ash in my boot.'),
  s('noek', 'The loveliest tune', ['undslap:noekken', 1], 2, 'I miss it. Don’t tell anyone.'),
  s('dyb', 'Under the ground', ['rune', 1], 3, 'There is only one light down there, and it comes snout first.'),
  s('dyb3', 'Three runes in one trip', ['runerPrTur', 3], 3, 'I read the third rune while it was turning around.'),
  s('gorm', 'The smith’s forge', ['vagt:gorm', 1], 3, 'He asked what year it was. I said: winter.'),
  s('ylva', 'Three sprigs of moonheather', ['vagt:ylva', 1], 3, 'You have to put out your light to find them. I have thought about that a lot.'),
  s('troels', 'Five bells', ['vagt:troels', 1], 4, 'He didn’t say thank you. He said: again.'),
  s('sif', 'The singing stones', ['vagt:sif', 1], 4, 'She kept humming where the stones left off.'),
  s('togt', 'Bone whistles in the woods', ['togt', 1], 2, 'They only wanted the warmth. So did we.'),
  s('togt3', 'The one who stood firm', ['togt', 3], 2, 'The third time, they whistled a little lower.'),
  s('told', 'Peace for a night', ['told', 1], 1, 'One of them nodded to me. It was almost friendly.'),
  s('borg', 'The gate that fell', ['borg', 1], 4, 'Behind the wall stood a cradle. It was empty, and very old.'),
  s('ven', 'A friend in the dark', ['ven', 1], 2, 'It took the food and looked at me as if I were the wild one.'),
  s('ven3', 'The whole pack', ['ven', 3], 2, 'Now there are more of us listening.'),
  s('fisk', 'The big fish', ['fisk', 5], 1, 'It was this long. No, longer.'),
  s('hoest', 'Green in the snow', ['hoest', 3], 1, 'Something still grows. That is no small thing.'),
  s('gryde', 'A full pot', ['gryde', 3], 1, 'We ate until we forgot to listen.'),
  s('lyn', 'Thunderstone', ['tordensten', 1], 2, 'It was warm when I picked it up, and it hummed.'),
  s('march', 'The march of the dead', ['set:march', 1], 3, 'They walked straight through us. One of them was holding another’s hand.'),
  s('lygte', 'Will-o’-the-wisps', ['fulgt:lygtemaend', 1], 2, 'They didn’t lead me into the bog. Not this time.'),
  s('gaeld', 'Chalk on the slate', ['gaeldBetalt', 1], 1, 'Maren wiped it away with her thumb and said: good.'),
  s('frost', 'Six chests in the snow', ['kiste:frost', 6], 2, 'The cold has a way of keeping things.'),
  s('langt', 'The end of the world', ['afstand', 290], 3, 'There is an edge. I looked over it, and someone looked back.'),
  s('ild', 'The beacon burns', ['baal', 5], 4, 'They can see us now. All of them.'),
  s('lejr', 'Four walls and a sky', ['byg', 5], 1, 'It doesn’t look like much. But it is still there in the morning.'),
  s('haand', 'What hands can do', ['lav', 8], 1, 'I hit my thumb eight times. Once for each thing I made.'),
  s('laag', 'Fifteen lids', ['kiste', 15], 2, 'You should knock first. Just to be safe.'),
  s('slag', 'Ten who ran', ['roever', 10], 2, 'The tenth one dropped his whistle. I have never dared to blow it.'),
  s('glohed', 'On top of the embers', ['kiste:aske', 4], 2, 'Everything out there is burnt, except what someone locked away.'),
  s('mose', 'Dry feet', ['kiste:sump', 4], 2, 'I lost a boot and found a chest. It was a fair trade.'),
  s('baal3', 'When the fire grew tall', ['baal', 3], 2, 'The dark took a step back, and then we took one forward.'),
  s('gnist', 'Out, and lit again', ['gnist', 1], 1, 'I was gone for a moment. The fire came and got me.'),
];

// ---------- SOLHVERVSNATTEN ----------
// Begynder den første nat, hjulet står på 60 eller mere. En vækket vagt står i sit hjørne og holder sin skygge væk.
export const SOLHVERV = { laengde: 240, brand: 1.8, start: 0, faser: [
  { t: 10, skygge: 'helhest', vagt: 'troels', roevere: 0 }, { t: 60, skygge: 'natravn', vagt: 'sif', roevere: 3 }, { t: 115, skygge: 'noekken', vagt: 'ylva', roevere: 0 }, { t: 165, skygge: 'lindorm', vagt: 'gorm', roevere: 5 }, { t: 215, skygge: 'alle', vagt: null, roevere: 0 }],
  tab: 'If the fire dies, winter never ends. The Wheel turns back 8 notches, and you can try again.', tilbage: 8 }; // under finalen når Lindormen og Nøkken også helt til lejren
export const EFTER = { n: 'The Long Watch', d: 'Stay by the fire after your victory. Enemies grow 5% stronger every night.' };

// ---------- HANDEL ----------
export const HANDEL = { maren: { n: 'Maren Chalk', d: 'Drives the Winter Wagon. Follow the smoke to find her.', udvalg: 4,
  steder: [{ x: 42, z: -38 }, { x: -52, z: -30 }, { x: 58, z: 52 }, { x: -30, z: 58 }, { x: 96, z: 20 }, { x: -100, z: -52 }, { x: 88, z: 84 }], // nyt sted hver morgen inden for bålets rækkevidde, væk om natten
  kridt: { d: 'Take it now and pay within three nights.', maks: 1, frist: 3, rente: 1.5, straf: 'If you don’t pay, three more raiders join the next raid, and the price goes up.', roevere: 3 },
  v: [[{ skind: 3 }, 'forbinding', 2], [{ skind: 4 }, 'pile', 20], [{ skind: 6 }, 'salve', 1], [{ skind: 9 }, 'sodsten', 1], [{ skind: 5 }, 'klaede', 6], [{ skrot: 18 }, 'oekse2', 1], [{ skrot: 15 }, 'lur', 1], [{ skrot: 8 }, 'dirk', 2], [{ skrot: 12 }, 'olie', 2], [{ trae: 14 }, 'havre', 3], [{ trae: 12 }, 'roefroe', 4], [{ trae: 16 }, 'graeskarfroe', 3], [{ smykke: 1 }, 'tordensten', 1], [{ smykke: 2 }, 'sodsten', 2], [{ trae: 16 }, 'bord', 1]] } };

// ---------- BÅLOFRE ----------
// Kastes på bålet ved mørkets frembrud og gælder én nat. Kun ét offer pr. nat.
export const OFRE = {
  havre: { pris: { havre: 2 }, n: 'Golden smoke', f: 0xffd060, virk: { brand: .6 }, d: 'The fire burns much slower tonight.' },
  svamp: { pris: { svamp: 5 }, n: 'Blue smoke', f: 0x5ab8e8, virk: { skygge: .5 }, d: 'The Shades come half as often tonight.' },
  baer: { pris: { baer: 8 }, n: 'Red smoke', f: 0xff5533, virk: { togtUdskyd: 1 }, d: 'The raiders won’t dare come tonight.' },
  skind: { pris: { skind: 4 }, n: 'Black smoke', f: 0x554a66, virk: { dyr: 1.8, skind: 2 }, d: 'More wild animals tonight, and they give twice the hide.' },
  smykke: { pris: { smykke: 1 }, n: 'Silver smoke', f: 0xdfe8f2, virk: { sagn: 2 }, d: 'Tonight’s tale turns the Wheel two more notches.' },
};

// ---------- VEJR OG HÆNDELSER ----------
export const VEJR = { klart: { n: 'Clear', brand: 1, vaegt: 50 }, regn: { n: 'Rain', brand: 1.5, vaegt: 20, d: 'Rain washes your footprints away.', spor: .3 }, torden: { n: 'Thunderstorm', brand: 1.6, vaegt: 13, spor: .4, tordensten: 1 }, sne: { n: 'Snow', brand: 1.25, kulde: 1, vaegt: 12, spor: 1.5, d: 'Footprints last longer in snow.' }, storm: { n: 'Blizzard', brand: 1.8, kulde: 2.2, vaegt: 5, spor: .1 } };
export const HAENDELSE = {
  lygtemaend: { n: 'Will-o’-the-wisps', naar: 'nat', vaegt: 3, fraNat: 2, d: 'Small lights drift through the woods. Two out of three lead to a hidden chest, the last one to the water.' },
  march: { n: 'The march of the dead', naar: 'nat', vaegt: 2, fraNat: 5, antal: 14, d: 'An army from long ago marches straight through the camp. Stand still, put out your lantern and stay out of its way.' },
  stille: { n: 'The silent night', naar: 'nat', vaegt: 2, fraNat: 4, sagn: 1, d: 'No Shades tonight. A tale told under the stars counts one notch more.' },
  rimfrost: { n: 'Hoarfrost', naar: 'dag', vaegt: 3, fraNat: 3, d: 'Everything is covered in frost. You can walk on the lakes, and the Drowned Fiddler sleeps.' },
  ulvevinter: { n: 'Wolf winter', naar: 'dag', vaegt: 2, fraNat: 6, d: 'The pack is hungry. Twice the wolves and twice the hide.' },
  marked: { n: 'Market day', naar: 'dag', vaegt: 2, fraNat: 3, d: 'Maren has stopped by your fire with all her goods.' },
};
export const HAENDELSE_CHANCE = .28;

// ---------- KALD (klasser) ----------
// d: altid virksomt. evne: knap med ventetid (cd). pr trin: +20 % virkning.
const k = (n, pris, d, evne, maal, taeller, krav, start = {}, x = {}) => ({ n, pris, d, evne, maal, taeller, krav, start, ...x });
export const KLASSER = {
  vandrer: k('Wanderer', 0, 'Gets hungry 15% more slowly.', { n: 'Take heart', cd: 90, d: 'Refill your stamina at once.' }, 'Survive nights', 'nat', [8, 25], { forbinding: 2 }),
  skovhugger: k('Woodcutter', 0, 'Every tree gives one more piece of wood.', { n: 'Root strike', cd: 45, r: 4, d: 'Your next swing fells every tree within four meters.' }, 'Fell trees', 'trae', [60, 200], { trae: 8 }),
  smed: k('Smith', 40, 'Scrap goes 15% further when you craft.', { n: 'Hammer blow', cd: 60, r: 8, d: 'Repair everything within eight meters for free.' }, 'Craft items', 'lav', [40, 120], { skrot: 8 }),
  vogter: k('Camp Keeper', 40, 'Everything you build lasts 30% longer.', { n: 'Stand firm', cd: 75, tid: 8, d: 'Enemies turn on you, and you take half damage for eight seconds.' }, 'Build defenses', 'byg', [25, 80], { trae: 10 }, { byg: { mur: 2, pigge: 2 } }),
  helbreder: k('Healer', 50, 'Medicine works 30% better, and you lift a partner in two seconds.', { n: 'Warm hands', cd: 70, hp: 40, r: 6, d: 'Gives you and your partner 40 health.' }, 'Use medicine', 'medicin', [20, 60], { forbinding: 3, salve: 1 }),
  jaeger: k('Hunter', 50, 'More damage to animals and one extra hide.', { n: 'The scent', cd: 40, r: 70, tid: 10, d: 'See animals, enemies and footprints through the dark for ten seconds.' }, 'Bring down animals', 'dyr', [40, 130], { pile: 12 }, { red: ['bue'] }),
  kok: k('Cook', 50, 'Food fills you 20% more.', { n: 'Feast', cd: 240, d: 'Your next pot gives two extra servings.' }, 'Cook food', 'mad', [40, 120], { svamp: 4, roe: 3 }, { byg: { gryde: 1 } }),
  dyreven: k('Beast Friend', 80, 'You can keep three animals, and they need one less feeding.', { n: 'Call', cd: 60, d: 'Your animals come to you and attack what you are looking at.' }, 'Befriend animals', 'ven', [5, 18], { havre: 3, roe: 3 }),
  spejder: k('Scout', 60, 'Your footprints last only half as long.', { n: 'Gust', cd: 25, d: 'A short dash that leaves no footprints.' }, 'Open chests', 'kiste', [40, 120], { baer: 6 }),
};

// ---------- OPGAVER OG BEDRIFTER (giver rav, som køber kald) ----------
export const OPGAVER = [['trae', 'Fell {} trees', 15, 6], ['dyr', 'Bring down {} animals', 6, 6], ['kiste', 'Open {} chests', 5, 6], ['fisk', 'Catch {} fish', 3, 6], ['nat', 'Survive {} nights', 3, 8], ['byg', 'Build {} things in the camp', 5, 6], ['mad', 'Cook {} servings', 6, 5], ['roever', 'Defeat {} raiders', 5, 8], ['sagn', 'Tell {} tales', 2, 8]];
export const BEDRIFTER = {
  ild3: ['Shining', 'Fire at level 3', 10], ild5: ['The beacon burns', 'Fire at level 5', 40], baenk3: ['Master’s hand', 'Workbench at level 3', 20], vagt1: ['The Waker', 'Wake a Warden', 15], vagt4: ['Four voices', 'Wake all four', 50],
  hak15: ['Frostbound', 'Turn the Wheel to 15', 10], hak30: ['Midwinter', 'Turn the Wheel to 30', 25], solhverv: ['Solstice', 'Survive Solstice Night', 100], ven1: ['Friend in the dark', 'Earn an animal’s trust', 10], dyb: ['Under the ground', 'Read a rune in the Underbarrow', 20], borg: ['Holdbreaker', 'Clear Raiders’ Hold', 30], sagn15: ['The Storyteller', 'Tell 15 tales in one game', 30],
};

// ---------- MISSIONER ----------
// Følges i rækkefølge. Hvert trin er én handling. naar: [tæller, antal] (regnes ud i missioner.js). hvor: det sted, pilen peger på.
// kraev: bålets niveau, før missionen vises som mulig. side: frivillig, foreslås aldrig af sig selv, men kan vælges.
// Er et senere trin opfyldt, regnes de tidligere som klaret.
const t = (n, d, naar, hvor) => ({ n, d, naar, ...(hvor ? { hvor } : {}) });
const vagtMission = (id, n, kraev, i, d, trin) => ({ id, n, kraev, i, d, trin: [
  t('Find the barrow', trin[0], ['fundet:' + id, 1], 'vagt:' + id), t(trin[1], trin[2], ['del:' + id, trin[3]], trin[4] || 'vagt:' + id),
  t('Bring an ember', 'Take an ember from the fire and carry it to the barrow before it goes out.', ['vaekket:' + id, 1], 'vagt:' + id),
  t('Lead the Warden home', 'Walk back to the fire. The Warden follows you.', ['vagt:' + id, 1], 'baal')] });
export const MISSIONER = [
  { id: 'start', n: 'Keep the fire alive', i: 'trae', d: 'The fire keeps you safe. Learn to feed it.', trin: [
    t('Chop down 3 trees', 'Look at a tree up close and hold the axe button.', ['trae', 3], 'trae'),
    t('Put wood on the fire', 'Walk up to the fire, look at it and add wood.', ['braend', 1], 'baal') ] },
  { id: 'nat1', n: 'Survive the first night', i: 'spyd', d: 'Get a weapon before dark, then stay in the firelight.', trin: [
    t('Pick up scrap', 'Look for scrap on the ground and in huts. A spear needs 2.', ['saml:skrot', 2], 'skrot'),
    t('Craft an ash spear', 'Look at the workbench and use it. A spear costs 6 wood and 2 scrap.', ['lav:spyd', 1], 'baenk'),
    t('Stay by the fire until dawn', 'The night lasts a minute and a half.', ['nat', 1], 'baal') ] },
  { id: 'sagn1', n: 'Tell your first tale', i: 'sagn', d: 'New experiences give you tales. Each tale makes the winter shorter.', trin: [
    t('Open 2 chests', 'Chests stand in and around the huts.', ['kiste', 2], 'kiste'),
    t('Tell a tale at night', 'Sit by the fire after dark and choose a tale.', ['sagn', 1], 'baal') ] },
  { id: 'lejr', n: 'Build up the camp', i: 'seng1', d: 'Make the camp ready for the first raid on night three.', trin: [
    t('Raise the fire to level 2', 'Keep adding wood. A bigger fire pushes the Murk back.', ['baal', 2], 'baal'),
    t('Build 2 stakes', 'Craft them at the workbench and place them around the fire.', ['byg', 2], 'baenk'),
    t('Upgrade the workbench', 'It takes 20 wood and 12 scrap.', ['baenk', 2], 'baenk'),
    t('Drive off a raid', 'Raiders steal embers. Stop them before they get away.', ['togt', 1], 'baal') ] },
  vagtMission('gorm', 'Wake Gorm the Smith', 2, 'skrot', 'He makes scrap go further and repairs the camp.',
    ['His barrow lies in the Duskpines.', 'Fill the cold forge', 'Bring 6 coal and 10 scrap to the barrow. Some coal lies close by.', 16]),
  { id: 'baal3', n: 'Grow the fire', i: 'kul', d: 'A bigger fire opens new lands.', trin: [
    t('Raise the fire to level 3', 'Coal and lamp oil burn far better than wood.', ['baal', 3], 'baal'),
    t('Tell 4 tales', 'One tale each night. Try new things to earn more.', ['sagn', 4], 'baal') ] },
  vagtMission('ylva', 'Wake Ylva the Herbalist', 3, 'salve', 'She helps you heal faster by the fire.',
    ['Her barrow lies in Fiddler’s Mire. If you hear a fiddle, swing three times.', 'Pick 3 sprigs of moonheather', 'They show only at dusk and night, and only when your lantern is out.', 3, 'proeve:ylva']),
  { id: 'baal4', n: 'Light the far lands', i: 'olie', d: 'The last two Wardens sleep far away.', trin: [
    t('Raise the fire to level 4', 'Keep the fire well fed.', ['baal', 4], 'baal'),
    t('Craft a wool cloak', 'It costs 5 hide and 4 cloth and keeps out the cold of the Frostfen.', ['lav:kappe', 1], 'baenk') ] },
  vagtMission('sif', 'Wake Sif the Singer', 4, 'smykke', 'With her awake, the Shades come less often.',
    ['Her barrow lies in the Frostfen. Warm up by the fire first.', 'Play 3 verses on the stones', 'Listen at the barrow, then strike the stones in the same order.', 3, 'proeve:sif']),
  { id: 'bue', n: 'Prepare for the archer', i: 'bue', d: 'You need a bow or a crossbow for Torsten’s trial.', trin: [
    t('Craft a longbow', 'It costs 12 wood and 2 cloth. A crossbow works too.', ['har:fjern', 1], 'baenk'),
    t('Carry 15 arrows', 'An arrow that misses is lost. A crossbow uses bolts.', ['har:skud', 15], 'baenk') ] },
  vagtMission('troels', 'Wake Torsten the Archer', 4, 'pile', 'He shoots alongside you when raiders come.',
    ['His barrow lies in the Cinderlands. Walk softly, noise wakes the Ashwyrm.', 'Hit 5 bells in 50 seconds', 'The sand starts running when you hit the first bell.', 5, 'proeve:troels']),
  { id: 'bavn', n: 'Light the beacon', i: 'tjaere', kraev: 4, d: 'The strongest fire gives you the best chance on the last night.', trin: [
    t('Raise the fire to level 5', 'Tar barrels burn longest.', ['baal', 5], 'baal') ] },
  { id: 'hjul', n: 'Turn the Winter Wheel', i: 'sagn', d: 'When the Wheel reaches 60, Solstice Night comes.', trin: [
    t('Reach notch 60', 'Tell a tale every night to get there sooner.', ['hak', 60], 'baal') ] },
  { id: 'solhverv', n: 'Survive Solstice Night', i: 'baal', d: 'Every Shade you have no Warden against will come.', trin: [
    t('Keep the fire burning until dawn', 'Fill the fire to the top before dark, and keep wood close by.', ['solhverv', 1], 'baal') ] },
  { id: 'told', n: 'Pay the toll', side: 1, i: 'koed', d: 'Buy one night of peace from the raiders.', trin: [
    t('Leave 4 roast meat and 4 cloth', 'Lay them on the Toll Stone before dark on a raid day.', ['told', 1], 'toldsten') ] },
  { id: 'ven', n: 'Make a wild friend', side: 1, i: 'roe', d: 'A tame animal helps you every day. A hare is easiest.', trin: [
    t('Befriend an animal', 'Lay down a turnip near a hare, step back and wait.', ['ven', 1]) ] },
  { id: 'dyb', n: 'Read the runes', side: 1, kraev: 3, i: 'sodsten', d: 'Runes make you stronger for the rest of the game.', trin: [
    t('Read a rune in the Underbarrow', 'Follow the glowing Sow, but stay at least six meters behind.', ['rune', 1], 'dyb') ] },
  { id: 'borg', n: 'Clear Raiders’ Hold', side: 1, kraev: 4, i: 'dirk', d: 'The raiders keep their best chests here.', trin: [
    t('Defeat everyone in the hold', 'Bring good armor and plenty of bandages.', ['borg', 1], 'borg') ] },
];

// ---------- TEKSTER ----------
export const TEKST = {
  titel: 'Hold the Ember',
  undertitel: 'Keep the fire. Tell the night away.',
  indledning: ['The sun went down and never came back.', 'The Murk crept in over the forest, and the four Wardens turned to stone.', 'Only one fire still burns. It is yours.', 'Keep it alive for sixty winter nights. Then the sun will turn.'],
  indledningTo: ['The sun went down and never came back.', 'The Murk crept in over the forest, and the four Wardens turned to stone.', 'Only one fire still burns. It belongs to all of you.', 'Keep it alive for sixty winter nights. Then the sun will turn.'],
  begynd: [['trae', 'Look at a tree up close and hold the axe button.'], ['baal', 'Carry the wood to the fire and put it on.'], ['spyd', 'Craft an ash spear at the workbench.'], ['nat', 'It is getting dark. Stay in the firelight.'], ['sagn', 'Sit by the fire and tell your first tale.']],
  sagnFortalt: 'The winter grew {} notches shorter.', dagStart: 'The Winter Wheel stands at {} of 60', baalLavt: 'The fire is about to go out', baalUd: 'The fire has gone out!', mulm: 'The Murk is eating you. The fire does not reach this far yet.', fuldSaek: 'Your pack is full',
  skygge: { helhest: 'Three hoofbeats and a pause. Something is following your trail.', natravn: 'Everything goes quiet. Something is putting out the lights.', lindorm: 'The ground rumbles. Tread softly.', noekken: 'Someone is playing a fiddle out on the water.', gravso: 'There is a light down there. It is breathing.' },
  togt: 'Bone whistles in the woods. They are coming for the embers!', togtSlut: 'The raiders have been driven off.', nede: 'Your partner is down. Help them up!', gnist: 'A spark brought you home. You have {} left.',
  doed: { helhest: 'The Hollow Mare reached the end of your trail.', lindorm: 'The ring closed.', noekken: 'The water was warmer than you expected.', gravso: 'The light turned around.', sult: 'Hunger was more patient than you.', kulde: 'You only sat down to rest a little.', mulmet: 'The Murk knows no way back.', roever: 'They took the warmth with them.', andet: 'The fire burns down without you.' },
  finaleStart: 'Solstice Night is here. Everything the forest hides is coming to the fire.', finaleVagt: '{} sings and holds a Shade at bay.', sejr: ['A thin line shows above the trees.', 'First gray. Then gold.', 'The Murk lets go of the forest, and you feel the sun on your face.', 'The watch is over. You may sleep now.'],
  vagter: {
    gorm: ['Stop staring. Never seen a man wake up before?', 'That wall won’t hold. I’ll see to it.', 'The Ashwyrm was asleep when I was a boy. Someone should have let it be.'],
    ylva: ['You smell of smoke. That is a good sign.', 'Never listen to the fiddle alone.', 'Moonheather grows only where someone has dared to put out the light.'],
    troels: ['Again.', 'You are loud when you walk. The Mare loves it.', 'I missed only once. It is still out there.'],
    sif: ['I dreamed the whole song, except for the ending.', 'The bird isn’t evil. It just can’t bear for anything to shine.', 'When there are four of us, we can sing the sun up.'] },
  maren: ['Come closer, I don’t bite. The forest does.', 'If you can’t pay, I have chalk.', 'You owe me, and I have a good memory.'],
  breve: ['Day unknown. The Mare doesn’t follow me, it follows my steps. I walked in a circle, and so did it.', 'Put the lamp far out. Let the bird have it. Better that than the fire.', 'We paid at the Toll Stone. They took the meat and let us sleep.', 'You can read when the Sow is near. You can live when it is far away. Work out the rest yourself.', 'I struck my shield three times, and the music cracked like ice.', 'The ash is still warm. Don’t run. Whatever you do, don’t run.', 'Lightning struck by the big stone. It left something behind that hums.', 'The four sang the sun up every year. This year they only reached the second verse.'],
  raad: ['Turn toward the sound. Growls, footsteps and hisses tell you where danger is.', 'Roll through an attack to avoid it. Big animals take longer to strike.', 'Rain washes your footprints away. Snow keeps them.', 'A lit lantern shows the way. For the Hollow Mare, too.', 'Tales of new things shorten the winter. Try something new every day.', 'Stop a fleeing raider, and the fire gets its embers back.', 'Look at the lynx, and it won’t dare to pounce. Turn around now and then.', 'Eat together by the fire, and food fills you more.'],
};

// Rækkefølge for udbygning. Etape 1 skal være sjov alene, før resten kommer på.
export const ETAPER = [
  { nr: 1, n: 'Den første nat', med: ['bål', 'dag og nat', 'træ, skrot, mad', 'værkbænk 1-2', 'hare, ulv, vildsvin', 'Helhesten', 'sagn', 'Vinterhjulet', 'makker og løft'] },
  { nr: 2, n: 'Gløderne', med: ['røvertogter og toldsten', 'mure, fælder, tårn', 'Gorm', 'Natravnen og lygtepæle', 'vejr', 'Maren Kridt'] },
  { nr: 3, n: 'Ud i verden', med: ['de tre andre landskaber', 'Lindormen og Nøkken', 'Ylva, Troels, Sif', 'dyrevenner', 'bede, fiskeri, gryde', 'kald med evner'] },
  { nr: 4, n: 'Solhverv', med: ['Dybet og Gravsoen', 'Røverborgen', 'bålofre', 'hændelser', 'Solhvervsnatten', 'opgaver og bedrifter'] },
];
