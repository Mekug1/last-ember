// Hvor svært er det? En klodset testspiller (langsomme fingre, dårligt sigte) mod fem computerspillere på hver sværhed.
// Brug: node test/svaer.mjs [antal]
import { kampVerden, nyRunde, kampmotor } from '../kamp.js';
import { VANER } from '../design/kamp.js';
const n = +process.argv[2] || 30, W = kampVerden(20261227), snit = l => l.reduce((a, b) => a + b, 0) / (l.length || 1), f = v => Math.round(v * 10) / 10;
for (const svaer of process.argv[3] ? [process.argv[3]] : ['let', 'normal', 'svaer']) {
  const r = { plads: [], ild: [], tid: [], doede: [], foerste: [], taget: [] };
  for (let i = 0; i < n; i++) {
    const S = nyRunde({ navn: null, seed: 1, svaer }, W), M = kampmotor(S, W, 'p0'), p = S.p; Object.assign(p.bot, { ...VANER.forsigtig, type: 'klodset', klodset: true, liste: [...VANER.forsigtig.liste] }); let ud = null, d1 = null;
    while (!S.slut && S.sek < 7200) { M.trin(.05); M.ev.length = 0; if (p.ude && ud === null) ud = S.sek; if (p.doede && d1 === null) d1 = S.sek; }
    if (!S.slut) r.uafgjort = (r.uafgjort || 0) + 1; r.plads.push(p.plads); r.tid.push(ud ?? S.sek); r.doede.push(p.doede); r.foerste.push(d1 ?? S.sek); if (p.taendt) r.ild.push(p.taendt);
  }
  console.log(svaer.padEnd(7), 'plads', f(snit(r.plads)), ' vinder', Math.round(100 * r.plads.filter(p => p === 1).length / n) + '%', ' top 3', Math.round(100 * r.plads.filter(p => p < 4).length / n) + '%', ' overlever', f(snit(r.tid) / 60), 'min', ' første død', f(snit(r.foerste) / 60), 'min', ' dør', f(snit(r.doede)), 'gange', ' ild efter', f(snit(r.ild)), 's', ' uden ild', n - r.ild.length, ' uden vinder', r.uafgjort || 0);
}
