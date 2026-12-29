// Kører runder med seks computerspillere uden grafik og skriver, hvordan de gik.
// Brug: node test/runder.mjs [antal] [detaljer]
import { kampVerden, nyRunde, kampmotor } from '../kamp.js';
import { VANER } from '../design/kamp.js';
const n = +process.argv[2] || 40, vis = process.argv[3], FROE = 20261227, W = kampVerden(FROE), t0 = Date.now();
const vaaben = {}, sum = {}, laeg = (k, v) => (sum[k] ||= []).push(v), vundet = {}, spillet = {}, snit = l => l.reduce((a, b) => a + b, 0) / (l.length || 1), f = v => Math.round(v * 10) / 10;
for (let i = 0; i < n; i++) {
  const S = nyRunde({ navn: null, seed: FROE, svaer: 'svaer' }, W), M = kampmotor(S, W, 'p0'), log = [], fast = {};
  while (!S.slut && S.sek < 7200) {
    M.trin(.05); for (const e of M.ev.splice(0)) if (vis && ['drab', 'tyveri', 'ude', 'nat', 'daggry'].includes(e.t)) log.push(Math.round(S.sek) + ' ' + JSON.stringify(e));
    if (Math.abs(S.sek % 10) < .05) for (const p of S.spillere) if (p.bot && !p.ude && (p.bot.fast || 0) > 3) fast[p.id] = (fast[p.id] || 0) + 1;
  }
  for (const p of S.spillere) { const t = p.bot.type; spillet[t] = (spillet[t] || 0) + 1; if (p.plads === 1) vundet[t] = (vundet[t] || 0) + 1; }
  laeg('længde', S.sek); laeg('døde (spiller)', M.stat.drab.spiller); laeg('døde (Mulmet)', M.stat.drab.mulmet); laeg('døde (dyr)', M.stat.drab.dyr); laeg('døde (tårn/pigge)', M.stat.drab.bygning); laeg('tyverier', M.stat.tyverier); laeg('gløder båret hjem', M.stat.leveret); laeg('bål flyttet', M.stat.flyttet);
  laeg('første tyveri', M.stat.foersteTyveri ?? S.sek); laeg('fik aldrig ild', M.stat.ingenIld); laeg('ild tændt efter', snit(M.stat.foersteBaal)); laeg('første ude', M.stat.udTid[0] ?? S.sek); laeg('bygninger', S.bygget.length); laeg('våben', snit(S.spillere.map(p => p.red.length))); laeg('sad fast (10-sek-prøver)', Object.values(fast).reduce((a, b) => a + b, 0)); if (S.sek >= 7200) laeg('hang', 1);
  for (const k in M.stat.vaaben) { const a = vaaben[k] ||= { slag: 0, drab: 0, skade: 0 }, b = M.stat.vaaben[k]; for (const q in a) a[q] += b[q]; }
  if (vis) { console.log(log.join('\n')); for (const p of S.spillere) console.log(p.navn, p.bot.type, 'plads', p.plads, 'drab', p.drab, 'stjålet', p.stjaalet, 'døde', p.doede, p.red.join(','), 'mangler', p.bot.liste.length, 'bål', p.baal && [Math.round(p.baal.b), p.baal.niveau]); }
}
const med = l => [...l].sort((a, b) => a - b)[l.length >> 1], min = l => Math.min(...l), max = l => Math.max(...l);
console.log(n + ' runder på ' + (Date.now() - t0) / 1000 + ' s'); for (const k in sum) console.log(k.padEnd(28), 'snit', f(snit(sum[k])), ' median', f(med(sum[k])), ' fra', f(min(sum[k])), 'til', f(max(sum[k])));
for (const t in VANER) console.log('vundet af', t.padEnd(10), Math.round(100 * (vundet[t] || 0) / (spillet[t] || 1)) + '% af gangene');
for (const k in vaaben) console.log('våben', k.padEnd(10), 'drab pr. runde', f(vaaben[k].drab / n), ' træffere pr. runde', f(vaaben[k].slag / n));
