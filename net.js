// Co-op: én enhed er vært og kører motoren. Gæster flytter deres egen figur og sender handlinger.
// `rum` er et objekt med emit, on, presence, peers, onPeers, leave (platformens room, eller en attrap i test).
import * as D from './data.js';
import { nySpiller, bygVerden, motor } from './sim.js';

const UDE = new Set(['dyr', 'spillere', 'tid', 'sek', 'uid', 'traeHp', 'met', 'metT', 'togtT', 'hestSet', 'ravnSet', 'uro', 'larm', 'lynN', 'noekRo', 'uroRo', 'mad', 'lygter', 'maaltid', 'finale']);            // sendes ikke, eller sendes hurtigt
const HURTIG = ['x', 'z', 'a', 'hp', 'fart', 'nede', 'sult', 'ud', 'varme', 'lygte', 'gloed', 'energi', 'usaar', 'buff', 'cd', 'ramt', 'saar', 'mod', 'evneCd', 'lurCd', 'loefter', 'uro', 'gift', 'moerke', 'faert', 'fast', 'rul', 'rulA'];
const EGNE = ['x', 'z', 'a', 'fart', 'ud', 'rul', 'rulA'];                                                                              // styres af gæstens egen enhed
const LOKAL = new Set([...HURTIG, 'vx', 'vz', 'drej', 'flyv', 'laas', 'sp', 'pust', 'hov', 'lys', 'ude', 'vaek', 'zone', 'tp', 'dybInd', 'stoed', 'rulCd', 'goer', 'fortaeller', 'morgen', 'slag', 'kilde', 'fiskT', 'spist']);
export const DYRX = ['navn', 'ejer', 'ordre', 'tam', 'gang', 'maks', 'borg', 'togt', 'stjal', 'maal', 'fundet'];
const q = v => Math.round((+v || 0) * 100) / 100, KODE = 'ABCDEFGHJKLMNPRSTUVXYZ23456789', BID = 1300;
export const nyKode = () => Array.from({ length: 5 }, () => KODE[Math.floor(Math.random() * KODE.length)]).join('');
export const rumNavn = k => 'gv-' + String(k).toLowerCase().replace(/[^a-z0-9]/g, '');
const rens = (n, std = 'Guest') => String(n ?? '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 14) || std;
const tal = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : 0;
// Bløder positioner ud mellem to pakker: der vises et øjeblik i fortiden, så der altid er to punkter at gå imellem. Afsenderens eget ur følger med, så ujævnt net ikke bliver til ryk.
const BAGUD = .14, vinkel = d => Math.atan2(Math.sin(d), Math.cos(d));
export function lavBaner() {
  const m = new Map(); let nu = 0, off = null;
  return {
    ur(ts) { const o = nu - ts; off = off === null || o < off || o > off + .5 ? o : off + (o - off) * .004; }, glem: k => m.delete(k), behold(s) { for (const k of m.keys()) if (!s.has(k)) m.delete(k); }, frem(dt) { nu += dt; },
    punkt(k, ts, x, z, a, tp = 0) { let b = m.get(k); const s = b?.l.at(-1); if (!b || b.tp !== tp || Math.hypot(x - s.x, z - s.z) > 9 || ts < s.t - 1) m.set(k, b = { tp, l: [] }); else if (ts <= s.t) return; b.l.push({ t: ts, x, z, a }); if (b.l.length > 8) b.l.shift(); },
    saet(k, o) {
      const b = m.get(k); if (!b) return; const l = b.l, t = nu - off - BAGUD; while (l.length > 2 && l[1].t <= t) l.shift(); const p = l[0], n = l[1]; if (!n) { o.x = p.x; o.z = p.z; o.a = p.a; o.vx = o.vz = o.drej = 0; return; }
      const d = n.t - p.t, u = Math.max(0, Math.min(1 + .08 / d, (t - p.t) / d)), w = vinkel(n.a - p.a), i = t < p.t || u >= 1 + .08 / d ? 0 : 1; o.x = p.x + (n.x - p.x) * u; o.z = p.z + (n.z - p.z) * u; o.a = p.a + w * Math.min(1, u); o.vx = (n.x - p.x) / d * i; o.vz = (n.z - p.z) / d * i; o.drej = w / d * i;
    },
  };
}
const udenLokal = p => Object.fromEntries(Object.entries(p).filter(([k]) => !LOKAL.has(k)));

export function vaert(rum, M, { onVenner = () => {}, maks = 4 } = {}) {
  const S = M.S, sidst = new Map(), ver = new Map(), gaest = new Map(); const baner = new Map(); let ko = [], tD = 0, tL = 0, tM = 0, tE = 0, slut = false;
  const del = () => { const u = {}; for (const k in S) if (!UDE.has(k)) u[k] = k === 'baal' ? { ...S.baal, b: 0 } : k === 'vagter' ? S.vagter.map(({ x, z, a, g, t, ...r }) => r) : S[k]; for (const p of S.spillere) u['sp:' + p.id] = udenLokal(p); u.dyrx = Object.fromEntries(S.dyr.map(m => [m.id, Object.fromEntries(DYRX.filter(k => m[k] !== undefined).map(k => [k, m[k]]))])); return u; };
  const send = k => { const s = sidst.get(k); if (s === undefined) return; const n = Math.max(1, Math.ceil(s.length / BID)); for (let i = 0; i < n; i++) ud.push({ k, v: ver.get(k), i, n, s: s.slice(i * BID, (i + 1) * BID) }); }; const ud = [];
  const venner = () => onVenner([...gaest.values()].map(g => ({ id: g.id, navn: M.find(g.id)?.navn })));
  function peers(l) {
    if (slut) return; const her = new Set();
    for (const p of l) {
      const d = p.presence || {}; if (p.sameTab || d.r !== 'g') continue; her.add(p.peer); let g = gaest.get(p.peer);
      if (!g) {
        if (gaest.size >= maks - 1 || !/^[a-z0-9]{6,20}$/.test(d.nk || '')) continue; const id = 'g' + d.nk; if ([...gaest.values()].some(x => x.id === id)) continue;
        g = { id, n: 0, vent: new Map() }; gaest.set(p.peer, g); let sp = M.find(id); const kl = Object.hasOwn(D.KLASSER, d.klasse) ? d.klasse : 'vandrer';
        if (!sp) { sp = nySpiller(id, rens(d.navn), kl, Math.round(tal(d.lv, 1, 3)) || 1, { x: 3, z: 6 }); sp.maks += 15 * (S.runer.liv || 0); sp.hp = sp.maks; S.spillere.push(sp); } else { sp.vaek = false; sp.navn = rens(d.navn); if (sp.nede || sp.zone !== 'over') { sp.nede = 0; sp.zone = 'over'; sp.x = 3; sp.z = 6; } sp.tp++; if (sp.hp < 1) sp.hp = 40; }
        M.ev.push({ t: 'besked', m: sp.navn + ' has joined the fire' }); venner(); tL = 0; for (const k of sidst.keys()) send(k);
      }
      const sp = M.find(g.id), a = d.p; if (sp && Array.isArray(a) && a[5] === sp.tp && !sp.nede && !sp.ude) { const x = tal(a[0], -330, 1015), z = tal(a[1], -330, 330); if (Math.hypot(x - sp.x, z - sp.z) < 16) { let b = baner.get(g.id); if (!b) baner.set(g.id, b = lavBaner()); const ts = tal(a[9], 0, 1e7); b.ur(ts); b.punkt(0, ts, x, z, tal(a[2], -99, 99), sp.tp); } sp.fart = tal(a[3], 0, 20); sp.ud = tal(a[4], 0, 100); sp.sp = !!a[8]; }
    }
    for (const [peer, g] of gaest) if (!her.has(peer)) { gaest.delete(peer); baner.delete(g.id); const sp = M.find(g.id); if (sp) { sp.vaek = true; M.ev.push({ t: 'besked', m: sp.navn + ' has left the fire' }); } venner(); }
  }
  const af = [rum.onPeers(c => peers(c.peers), () => {}), rum.on('h', m => {
    const g = gaest.get(m.peer), d = m.data; if (!g || !d || typeof d.n !== 'number' || d.n <= g.n || d.n > g.n + 60) return; g.vent.set(d.n, d);
    while (g.vent.has(g.n + 1)) { const h = g.vent.get(++g.n); g.vent.delete(g.n); M.udfoer(g.id, String(h.f), h.a); }
  }), rum.on('b', m => { if (gaest.has(m.peer) && Array.isArray(m.data?.k)) for (const k of m.data.k.slice(0, 12)) if (sidst.has(k) && !ud.some(u => u.k === k)) send(k); })];
  function trin(dt) { // kaldes hver frame, efter motoren og før M.ev tømmes
    if (slut) return; for (const [id, b] of baner) { const p = M.find(id); b.frem(dt); if (p && b.tp !== p.tp) { b.tp = p.tp; b.glem(0); } else if (p && !p.nede && !p.ude) b.saet(0, p); } if (gaest.size) for (const e of M.ev) if (e.kun !== M.mig) ko.push(e);
    tD -= dt; tL -= dt; tM -= dt; tE -= dt; if (!gaest.size) { if (tD <= 0) { tD = 1; rum.presence({ r: 'v' }).catch(() => {}); } ko = []; return; }
    if (tL <= 0) { tL = .3; const u = del(); for (const k in u) { const s = JSON.stringify(u[k]); if (s !== undefined && s !== sidst.get(k)) { sidst.set(k, s); ver.set(k, (ver.get(k) || 0) + 1); if (!ud.some(x => x.k === k && x.i === 0)) { for (let i = ud.length - 1; i >= 0; i--) if (ud[i].k === k) ud.splice(i, 1); } else for (let i = ud.length - 1; i >= 0; i--) if (ud[i].k === k) ud.splice(i, 1); send(k); } } }
    if (tE <= 0) { // højst ca. 12 pakker i sekundet: hændelser først, så dele af tilstanden
      tE = .08; if (ko.length) { const p = []; let n = 0; while (ko.length && n < 2600) { const e = ko.shift(); n += JSON.stringify(e).length; p.push(e); } rum.emit('e', p).catch(() => {}); } else if (ud.length) rum.emit('d', ud.shift()).catch(() => {});
      if (ud.length > 4) rum.emit('d', ud.shift()).catch(() => {});
    }
    if (tM <= 0) { tM = 1.5; rum.emit('m', Object.fromEntries(ver)).catch(() => {}); }
    if (tD <= 0) {
      tD = 1 / 12; const naer = m => Math.min(...S.spillere.filter(p => !p.vaek).map(p => Math.hypot(p.x - m.x, p.z - m.z)));
      const dyr = S.dyr.map(m => [m.id, m.k, q(m.x), q(m.z), q(m.a), Math.ceil(m.hp), q(m.op), q(m.h), (m.g ? 1 : 0) | (m.hug > 0 ? 2 : 0) | (m.rolig ? 4 : 0), m.st || 0, naer(m)]).sort((a, b) => a[10] - b[10]).slice(0, 34).map(a => a.slice(0, 10));
      const pakke = { r: 'v', g: [q(S.tid), q(S.baal.b), q(S.sek), S.finale ? q(S.finale.t) : -1], f: S.mad.map(f => [f.id, f.k, q(f.x), q(f.z)]), l: S.lygter.map(l => [l.i, q(l.x), q(l.z)]), s: S.spillere.map(p => [p.id, p.tp, (p.lys ? 1 : 0) | (p.ude ? 2 : 0) | (p.vaek ? 4 : 0) | (p.zone === 'dyb' ? 8 : 0), p.goer ? [p.goer.k, p.goer.id ?? 0, q(p.goer.t), p.goer.maks, p.goer.m] : 0, p.morgen?.udhold || 0, ...HURTIG.map(k => q(p[k]))]), v: S.vagter.map(g => [q(g.x), q(g.z), q(g.a), g.g ? 1 : 0]), d: dyr, k: [...gaest].map(([p, g]) => [p, g.n]) };
      while (JSON.stringify(pakke).length > 3800 && pakke.d.length) pakke.d.pop(); rum.presence(pakke).catch(() => {});
    }
  }
  return { trin, stop() { if (slut) return; slut = true; af.forEach(f => f()); for (const g of gaest.values()) { const p = M.find(g.id); if (p) p.vaek = true; } rum.leave?.(); } };
}

// Lover et spil, når hele tilstanden er modtaget. onSlut kaldes, hvis værten forsvinder.
export function deltag(rum, { nk, navn, klasse, lv }, { onSlut = () => {}, onStille = () => {}, frist = 15000 } = {}) {
  const id = 'g' + nk, dele = {}, har = {}, bid = {}; let M = null, S = null, vp = null, n = 0, usendt = [], tP = 0, tS = 0, stille = 0, ev = [], slut = false, sidsteD = null, sek = 0; const bane = lavBaner();
  return new Promise((ja, nej) => {
    const luk = m => { if (slut) return; slut = true; clearTimeout(ur); af.forEach(f => f()); rum.leave?.(); if (M) onSlut(m); else nej(new Error(m)); };
    let ur = setTimeout(() => { if (!vp) return luk('No one answers that code. Is your friend in the game?'); ur = setTimeout(() => luk('Your friend is there, but their game is not answering. Ask them to open it again.'), frist * 4); }, frist); // værten kan være ude og sende koden
    const saet = (k, v) => {
      if (k.startsWith('sp:')) { let p = S.spillere.find(p => p.id === k.slice(3)); if (!p) { p = nySpiller(k.slice(3), '', 'vandrer'); S.spillere.push(p); } Object.assign(p, v); }
      else if (k === 'vagter') v.forEach((g, i) => { S.vagter[i] = Object.assign(S.vagter[i] || { x: D.VAGTER[i]?.x, z: D.VAGTER[i]?.z }, g); }); else if (k === 'baal') S.baal = { ...v, b: S.baal?.b ?? v.b }; else if (k === 'dyrx') { S._x = v; for (const m of S.dyr) Object.assign(m, v[m.id]); } else S[k] = v;
    };
    const klar = m => { if (M || !Object.keys(m).length || !Object.keys(m).every(k => har[k] === m[k]) || !dele['sp:' + id]) return; S = { spillere: [], dyr: [], vagter: [], mad: [], lygter: [], finale: null, traeHp: {}, tid: 0, sek: 0, uid: 1 }; Object.defineProperty(S, '_x', { value: {}, writable: true, enumerable: false }); for (const k in dele) saet(k, dele[k]); S.spillere.sort((a, b) => (b.id[0] !== 'g') - (a.id[0] !== 'g')); /* værten først, som hos værten selv */ const W = bygVerden(S.seed); const eng = motor(S, W, id); clearTimeout(ur); const lok = eng.gor;
      const gor = Object.fromEntries(Object.keys(lok).map(f => [f, (...a) => { if (f === 'brug') { const x = eng.naer(); if (!x) return null; if (eng.PANEL.includes(x.t)) return lok.brug(); } if (f === 'evne') { const p = S.p; if (!(p.evneCd > 0)) { if (p.klasse === 'vandrer') { p.ud = 100; p.pust = false; } if (p.klasse === 'spejder') p.stoed = .32; } } if (f === 'rul') { if (!lok.rul(a[0])) return false; a = [S.p.rulA]; } if (f === 'angrib' && a[0] !== undefined) { S.p.a = a[0]; S.p.laas = .25; } const h = { n: ++n, f, a: a.map(v => v === undefined ? null : v) }; usendt.push([h, 0]); return f === 'saet' || f === 'rul' ? true : undefined; }]));
      M = { ...eng, gor }; if (sidsteD) hurtig(sidsteD); ja({ M, trin, stop: () => { slut || (slut = true, af.forEach(f => f()), rum.leave?.()); }, vaert: () => S.spillere[0]?.navn }); };
    const hurtig = d => {
      sidsteD = d; if (!M) return; stille = 0; [S.tid, S.baal.b, S.sek] = d.g; const ts = d.g[2], set = new Set(); bane.ur(ts); S.finale = d.g[3] >= 0 ? { t: d.g[3] } : null; S.mad = (d.f || []).filter(f => Object.hasOwn(D.TING, f[1])).map(([id, k, x, z]) => ({ id, k, x, z })); S.lygter = (d.l || []).map(([i, x, z]) => ({ i, x, z }));
      for (const [pid, tp, fl, go, mo, ...v] of d.s) { const p = S.spillere.find(p => p.id === pid); if (!p) continue; const mig = pid === id, hop = p.tp !== tp; HURTIG.forEach((k, i) => { if (!mig || hop && k !== 'ud' || !EGNE.includes(k)) p[k] = v[i]; }); if (!mig) { const k = 'p' + pid; set.add(k); bane.punkt(k, ts, p.x, p.z, p.a, tp); bane.saet(k, p); } p.goer = go ? { k: go[0], id: go[1], t: go[2], maks: go[3], m: go[4] } : null; p.fortaeller = p.goer?.k === 'sagn' ? { id: p.goer.id, t: p.goer.t } : null; p.morgen = mo ? { udhold: mo } : null; p.tp = tp; p.lys = !!(fl & 1); p.ude = !!(fl & 2); p.vaek = !!(fl & 4); p.zone = fl & 8 ? 'dyb' : 'over'; }
      d.v.forEach((g, i) => { if (!S.vagter[i]) return; S.vagter[i].g = g[3]; set.add('v' + i); bane.punkt('v' + i, ts, g[0], g[1], g[2]); bane.saet('v' + i, S.vagter[i]); });
      const gl = new Map(S.dyr.map(m => [m.id, m])); S.dyr = d.d.filter(a => Object.hasOwn(D.DYR, a[1])).map(a => { const m = gl.get(a[0]) || { id: a[0], ...S._x[a[0]] }; [, m.k, m.x, m.z, m.a, m.hp, m.op, m.h] = a; m.maks ??= m.hp; m.g = a[8] & 1; if (a[8] & 2) m.hug = 1; else m.hug = 0; m.rolig = !!(a[8] & 4); m.st = a[9] || ''; const k = 'd' + m.id; set.add(k); bane.punkt(k, ts, m.x, m.z, m.a); bane.saet(k, m); return m; }); bane.behold(set);
      for (const [p, k] of d.k) if (p === mig) usendt = usendt.filter(([h]) => h.n > k);
    }; let mig = null;
    const af = [
      rum.on('d', m => { if (vp && m.peer !== vp) return; const d = m.data; if (!d || typeof d.k !== 'string' || !(d.n > 0 && d.n < 200)) return; const b = bid[d.k]?.v === d.v ? bid[d.k] : (bid[d.k] = { v: d.v, l: [] }); b.l[d.i] = d.s; if (b.l.filter(x => x !== undefined).length < d.n) return; try { dele[d.k] = JSON.parse(b.l.join('')); } catch { return; } har[d.k] = d.v; delete bid[d.k]; if (M) saet(d.k, dele[d.k]); }),
      rum.on('m', m => { if (vp && m.peer !== vp || !m.data) return; const mgl = Object.keys(m.data).filter(k => har[k] !== m.data[k]); if (mgl.length) rum.emit('b', { k: mgl.slice(0, 12) }).catch(() => {}); else klar(m.data); }),
      rum.on('e', m => { if (m.peer === vp && Array.isArray(m.data)) for (const e of m.data) if (e && typeof e.t === 'string' && (!e.kun || e.kun === id) && !(e.t === 'rul' && e.id === id)) ev.push(e); }),
      rum.onPeers(c => { for (const p of c.peers) { if (p.sameTab) mig = p.peer; else if (p.presence?.r === 'v' && (!vp || p.peer === vp)) { vp = p.peer; if (p.presence.g) hurtig(p.presence); } } if (vp && c.left.some(p => p.peer === vp)) luk('The host has left the game'); }, e => luk('The connection was lost')),
    ];
    const op = () => { const p = S?.p; rum.presence({ r: 'g', nk, navn: rens(navn), klasse, lv, p: p ? [q(p.x), q(p.z), q(p.a), q(p.fart), q(p.ud), p.tp, q(p.vx), q(p.vz), p.sp ? 1 : 0, q(sek)] : null }).catch(() => {}); }; op();
    function trin(dt, ind) {
      if (slut) return; stille += dt; onStille(stille > 4); sek += dt; bane.frem(dt); for (const p of S.spillere) if (p.id !== id) bane.saet('p' + p.id, p); S.vagter.forEach((g, i) => bane.saet('v' + i, g)); for (const m of S.dyr) bane.saet('d' + m.id, m); M.bevaeg(ind, dt); M.laegSpor(); M.ev.push(...ev.splice(0));
      tP -= dt; if (tP <= 0) { tP = 1 / 12; op(); } for (const u of usendt) if ((u[1] -= dt) <= 0) { u[1] = .6; rum.emit('h', u[0]).catch(() => {}); }
    }
  });
}
