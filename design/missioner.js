// Missionerne, regnet ud fra spillets tilstand. Læser kun og ændrer intet. Teksterne ligger i indhold.js (MISSIONER).
// missioner(M) -> [{id, navn, hvorfor, i, side, faerdig, laast, aktivt, trin:[{tekst, nu, maal, ok, tip, sted}]}]
// aktuel(M, valgtId) -> den mission, der skal vises: den valgte, ellers den første uafsluttede hovedmission.
import * as D from '../data.js';
import { DYBPORT, BORG, PROVE } from '../sim.js';

const BAALSTED = { x: 0, z: 0, navn: 'Fire' }, BAENKSTED = { x: -4.6, z: 1.5, navn: 'Workbench' };

export function missioner(M) {
  const { S, W } = M, P = S.p, T = S.tal || {}, afst = q => Math.hypot(q.x - P.x, q.z - P.z), naerest = l => l.reduce((b, q) => { const d = afst(q); return d < b.d ? { q, d } : b; }, { d: Infinity }).q;
  const inde = q => Math.hypot(q.x, q.z) < M.raekke() - 3, samlet = k => (P.taske[k] || 0) + (S.lager[k] || 0), slags = s => P.red.some(k => D.REDSKAB[k]?.slags === s);
  const over = P.zone !== 'dyb', dirk = samlet('dirk') > 0, tom = (q, l) => q.i in (l || {});

  const del = i => { const g = S.vagter[i].p || {}, p = D.VAGTER[i].prove; return p.t === 'bring' ? Object.keys(p.ting).reduce((a, k) => a + (g[k] || 0), 0) : p.t === 'melodi' ? g.runde || 0 : Object.keys(g).filter(k => /^[lk]\d$/.test(k)).length; };
  function tael(n) {
    const [k, id] = n.split(':'), i = D.VAGTER.findIndex(v => v.id === id), g = S.vagter[i];
    switch (k) {
      case 'braend': return S.baal.niveau > 1 || S.baal.xp > 0 ? 1 : 0;
      case 'baal': return S.baal.niveau; case 'baenk': return S.baenk; case 'hak': return S.dag; case 'nat': return S.naetter;
      case 'sagn': return S.sagn.fortalt.length; case 'solhverv': return S.vundet ? 1 : 0;
      case 'saml': return samlet(id); case 'lav': return T[n] || P.red.includes(id) || id === 'spyd' && slags('naer') ? 1 : 0;
      case 'har': return id === 'fjern' ? +slags('fjern') : samlet('pile') + samlet('bolte');
      case 'fundet': return T[n] || over && afst(D.VAGTER[i]) < 12 || g.st || g.ryddet || del(i) ? 1 : 0; case 'del': return g.ryddet || g.st ? 99 : del(i);
      case 'vaekket': return g.st >= 1 ? 1 : 0; case 'vagt': return g.st === 2 ? 1 : 0;
      default: return T[n] || 0;
    }
  }
  // Hvad mangler der, hvis trinnet er noget, man laver ved værkbænken?
  const pris = n => { const [k, id] = n.split(':'); const p = n === 'baenk' ? D.BAENK[S.baenk + 1] : n === 'byg' ? D.OPSKRIFT.find(o => o.id === 'pigge').pris : k === 'lav' ? D.OPSKRIFT.find(o => o.id === id)?.pris : n === 'har:fjern' ? D.OPSKRIFT.find(o => o.id === 'bue').pris : n === 'har:skud' ? D.OPSKRIFT.find(o => o.id === 'pile').pris : null; return p && M.pris(p); };
  const ting = k => naerest(W.ting.filter(q => q.k === k && !tom(q, S.tingTom) && inde(q)));
  const sted = (q, navn) => q ? { x: q.x, z: q.z, navn } : null;
  function find(h, naar) {
    if (!h || !over) return null; const [k, id] = h.split(':'), i = D.VAGTER.findIndex(v => v.id === id), v = D.VAGTER[i];
    if (k === 'baal') return BAALSTED; if (k === 'baenk') return BAENKSTED;
    if (k === 'trae') return sted(naerest(W.traeer.filter(q => !tom(q, S.traeNede) && inde(q))), 'Tree');
    if (k === 'kiste') return sted(naerest(W.kister.filter(q => !tom(q, S.kisteTom) && (!q.laast || dirk) && q.t < 5 && inde(q))), 'Chest');
    if (k === 'toldsten') return sted(D.ROEVERE.toldsten, 'Toll Stone'); if (k === 'borg') return sted(BORG, D.BORG.n);
    if (k === 'dyb') return sted(naerest(DYBPORT.filter(inde)), 'Underbarrow');
    if (k === 'vagt') return naar.startsWith('vaekket') && !(P.gloed > 0) ? BAALSTED : sted(v, v.n + '’s barrow');
    if (k === 'proeve') { const g = S.vagter[i].p || {}, lang = afst(v) > 45; if (!lang && id === 'ylva' && M.tusmoerke()) return sted(naerest(PROVE.lyng.filter((_, j) => !g['l' + j])), 'Moonheather'); if (!lang && id === 'troels') return sted(naerest(PROVE.klokker.filter((_, j) => !g['k' + j])), 'Bell'); return sted(v, v.n + '’s barrow'); }
    return D.TING[k] ? sted(ting(k), D.TING[k].n) : null;
  }
  const navn = k => D.TING[k].n.toLowerCase();

  return D.MISSIONER.map(m => {
    const trin = m.trin.map(t => { const [k, maal] = t.naar, nu = Math.min(maal, tael(k)); return { t, nu, maal, ok: nu >= maal }; });
    for (let i = trin.length - 2; i >= 0; i--) if (trin[i + 1].ok && !trin[i].ok) { trin[i].ok = true; trin[i].nu = trin[i].maal; }
    const a = trin.findIndex(t => !t.ok), faerdig = a < 0, laast = !faerdig && m.kraev > S.baal.niveau ? 'Needs fire level ' + m.kraev : false;
    return { id: m.id, navn: m.n, hvorfor: m.d, i: m.i, side: !!m.side, faerdig, laast, aktivt: faerdig ? trin.length : a, trin: trin.map(({ t, nu, maal, ok }, i) => {
      let tip = t.d, s = null;
      if (i === a && !laast) {
        s = find(t.hvor, t.naar[0]);
        const p = t.hvor === 'baenk' && !(t.naar[0] === 'byg' && Object.keys(P.taske).some(k => k.startsWith('byg:'))) && pris(t.naar[0]), mg = p ? Object.entries(p).map(([k, n]) => [k, n - samlet(k)]).filter(([, n]) => n > 0) : [];
        if (mg.length) { tip = 'You still need ' + mg.map(([k, n]) => n + ' ' + navn(k)).join(' and ') + '.'; const [k] = mg[0]; s = !over ? null : k === 'trae' ? find('trae') : sted(ting(k), D.TING[k].n) || (k === 'skind' ? null : find('kiste')); }
        const g = t.naar[0] === 'del:gorm' && D.VAGTER[0].prove.ting; if (g) { const q = S.vagter[0].p || {}, r = Object.entries(g).map(([k, n]) => [k, n - (q[k] || 0)]).filter(([, n]) => n > 0); tip = 'Still needed: ' + r.map(([k, n]) => n + ' ' + navn(k)).join(' and ') + '. Some coal lies by the barrow.'; }
      }
      return { tekst: t.n, nu, maal, ok, tip, sted: s };
    }) };
  });
}

export function aktuel(M, valgtId, liste = missioner(M)) {
  const aaben = m => !m.faerdig && !m.laast; return liste.find(m => m.id === valgtId && aaben(m)) || liste.find(m => !m.side && aaben(m)) || null;
}
