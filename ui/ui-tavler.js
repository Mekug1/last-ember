// Alle tavler (menuer) inde i spillet. Hver tavle er en funktion, der giver {titel, faner, krop, bund}. Alt bygges ud fra data.js.
import { ikon, svg } from './ui-ikoner.js';

export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// Knap: h = handling i GOER, a = argumenter
export const kp = (tekst, h, a = [], o = {}) => `<button class="kp ${o.k || ''}" data-h="${h}" data-a="${esc(JSON.stringify(a))}"${o.fra ? ' disabled' : ''}${o.al ? ` aria-label="${o.al}"` : ''}>${o.i ? svg(o.i) : ''}${tekst}</button>`;
const antalTekst = n => n > 1 ? ' x ' + n : '';

export function lavTavler(C) {
  const { D } = C, T = C.tilstand, I = k => ikon(D, k), M = () => C.M;
  const info = k => { const q = k.replace(/^byg:/, ''); return D.TING[k] || D.REDSKAB[k] || D.BYG[q] || (D.SENGE?.[k] ? D.SENGE[k].n ? D.SENGE[k] : { n: D.SENGE[k] } : 0) || (k.startsWith('salt:') ? D.SALT?.[k.slice(5)] : 0) || { n: k }; };
  const navn = k => esc(info(k).n);
  function om(k) { // en kort forklaring på, hvad tingen gør
    const q = k.replace(/^byg:/, ''), r = D.REDSKAB[k], t = D.TING[k]; if (D.BYG[q] && !t && !r) return esc(D.BYG[q].d || '');
    if (k.startsWith('salt:')) return esc(D.SALT[k.slice(5)]?.d || ''); if (D.SENGE?.[k]) return esc(D.SENGE[k].d || 'You skip one more day ahead each night.');
    if (r) { if (r.d) return esc(r.d); const u = []; if (r.dmg) u.push('Damage ' + r.dmg); if (r.hug) u.push('chops with strength ' + r.hug); if (r.am) u.push('uses ' + navn(r.am).toLowerCase()); if (r.vaern) u.push('Blocks ' + Math.round(r.vaern * 100) + '% of damage'); if (r.plads) u.push('Holds ' + r.plads + ' items'); if (r.gift) u.push('poisons'); if (r.brand) u.push('sets things on fire'); if (r.slags === 'kappe') u.push('You get cold more slowly'); if (r.slags === 'stang') u.push('Used at the lakes'); if (r.slags === 'horn') u.push('Draws animals to you'); return u.join(', ') + '.'; }
    if (!t) return ''; if (t.d) return esc(t.d); const u = []; if (t.sult) u.push('Fills ' + t.sult + ' hunger'); if (t.hp > 0) u.push('Restores ' + t.hp + ' health'); if (t.hp < 0) u.push('Costs you ' + -t.hp + ' health if eaten raw'); if (t.br) u.push('Feeds the fire ' + t.br); if (t.buff) u.push('Makes you stronger for a while'); return u.length ? u.join('. ') + '.' : 'Used for crafting.';
  }
  const pris = (p, raa) => `<div class="gv-pris">${Object.entries(raa ? p : M().pris(p)).map(([k, n]) => { const h = M().antal(k); return `<span class="tal ${h < n ? 'nej' : ''}" aria-label="${navn(k)}: you have ${h} of ${n}">${I(k)}${h}/${n}</span>`; }).join('')}</div>`;
  const net = (l, h, valgt) => `<div class="gv-net">${l.map(([k, n]) => `<button class="gv-ting ${valgt === k ? 'til' : ''}" data-h="${h}" data-a="${esc(JSON.stringify([k]))}" aria-label="${navn(k)}${antalTekst(n)}">${I(k)}${n > 1 ? `<b class="tal">${n}</b>` : ''}</button>`).join('')}</div>`;
  const maal = (v, m, t) => `<div class="gv-maal"><i style="transform:scaleX(${Math.max(0, Math.min(1, v / m)).toFixed(3)})"></i><b class="tal">${t}</b></div>`;
  const poster = o => Object.entries(o).filter(([, n]) => n > 0);
  const kanSpises = k => { const t = D.TING[k]; return t && (t.sult || t.hp > 0); };

  const lokker = k => k === 'havre' || Object.values(D.DYR).some(d => d.ven?.mad === k); // ting, der giver mening at lægge på jorden

  // Flyt en valgt mængde. ud = fra forråd til sæk. Ét tryk flytter 1, halvdelen eller alt; skyderen er til et præcist tal.
  const kanFlytte = (k, ud) => { const m = M(), n = (ud ? m.S.lager : m.S.p.taske)[k] || 0; return ud && !D.TING[k]?.let ? Math.max(0, Math.min(n, m.plads() - m.fyldt())) : n; };
  const valgtAntal = (k, ud) => { const mx = kanFlytte(k, ud); return Math.max(1, Math.min(mx, T.antal ?? Math.ceil(mx / 2))); };
  function flyt(k, ud) {
    const n = (ud ? M().S.lager : M().S.p.taske)[k] || 0, mx = kanFlytte(k, ud), ord = ud ? 'Take' : 'Store', halv = Math.min(mx, Math.ceil(n / 2)), knap = (t, a, o) => kp(t, 'flyt', [k, ud, a], o);
    if (!mx) return '<p class="gv-antal">Your pack is full. Store something first.</p>'; if (n === 1) return `<div class="gv-antal"><div class="hurtig">${knap(ord, 1)}</div></div>`; const v = valgtAntal(k, ud);
    return `<div class="gv-antal"><div class="hurtig">${knap(ord + ' 1', 1, { k: 'to' })}${n > 2 && halv < mx ? knap('Half <small>' + halv + '</small>', halv, { k: 'to' }) : ''}${knap((mx < n ? 'Fill pack' : 'All') + ` <small>${mx}</small>`, mx)}</div>`
      + (mx > 3 ? `<div class="praecis">${kp('−', 'antal', [k, ud, -1], { k: 'to', al: 'One less', fra: v <= 1 })}<input type="range" min="1" max="${mx}" step="1" value="${v}" data-s="antal" aria-label="Amount">${kp('+', 'antal', [k, ud, 1], { k: 'to', al: 'One more', fra: v >= mx })}${kp(`${ord} <b class="tal vn">${v}</b>`, 'flytValgt', [k, ud], { k: 'to' })}</div>` : '') + '</div>';
  }

  const TAVLE = {
    saek() {
      const m = M(), S = m.S, P = S.p, lejr = m.iLejr(), f = T.fane === 'lager' && !lejr ? 'ting' : T.fane || 'ting', faner = [['ting', 'Items'], ['udstyr', 'Gear'], ['byg', 'Build']]; if (lejr) faner.push(['lager', 'Stores']);
      let krop = '', bund = ''; const v = T.valgt;
      if (f === 'ting') {
        const l = poster(S.taske).filter(([k]) => !k.startsWith('byg:')); krop = `<div class="gv-h3"><span>${m.fyldt()} of ${m.plads()} slots used</span>${lejr && l.length ? kp('Move to stores', 'gor', ['laeg'], { k: 'to' }) : ''}</div>` + (l.length ? net(l, 'vaelg', v) : '<p class="gv-tom">Your pack is empty. Chop a tree, or pick something up from the forest floor.</p>');
        if (v && S.taske[v]) bund = `<div class="om"><b>${navn(v)}${antalTekst(S.taske[v])}</b><span>${om(v)}</span></div><div class="kn">${kanSpises(v) ? kp(D.TING[v].sult ? 'Eat' : 'Use', 'gor', ['spis', v]) : ''}${m.gor.laegNed && lokker(v) ? kp('Put down', 'laegNed', [v], { k: 'to' }) : ''}</div>${lejr ? flyt(v, false) : ''}`;
      } else if (f === 'udstyr') {
        const vb = P.red.filter(k => ['oekse', 'naer', 'fjern'].includes(D.REDSKAB[k]?.slags)), andet = P.red.filter(k => D.REDSKAB[k] && !vb.includes(k));
        krop = `<h3 class="gv-h3">Weapons</h3>` + vb.map(k => `<div class="gv-raek">${I(k)}<div class="m"><b>${navn(k)}</b><p>${om(k)}</p></div>${P.vaaben === k ? '<b>In hand</b>' : kp('Equip', 'gor', ['vaaben', k], { k: 'to' })}</div>`).join('')
          + (andet.length ? `<h3 class="gv-h3">Always in use</h3>` + andet.map(k => `<div class="gv-raek">${I(k)}<div class="m"><b>${navn(k)}</b><p>${om(k)}</p></div></div>`).join('') : '');
      } else if (f === 'byg') {
        const l = poster(S.taske).filter(([k]) => k.startsWith('byg:'));
        krop = l.length ? l.map(([k, n]) => `<div class="gv-raek">${I(k)}<div class="m"><b>${navn(k)}${antalTekst(n)}</b><p>${om(k)}</p></div>${kp('Place', 'saetOp', [k.slice(4)])}</div>`).join('') : `<p class="gv-tom">You have nothing to place. Make walls, traps and garden beds at the workbench in camp.</p>`;
        bund = `<div class="om"><span>Stand close to what you want to take down. Each repair costs 1 wood.</span></div><div class="kn">${kp('Take down', 'gor', ['riv'], { k: 'to' })}${kp('Repair', 'gor', ['reparer'], { k: 'to' })}</div>`;
      } else {
        const l = poster(S.lager); krop = `<div class="gv-h3"><span>Stores in camp</span>${kp('Store everything', 'gor', ['laeg'], { k: 'to' })}</div>` + (l.length ? net(l, 'vaelg', v) : '<p class="gv-tom">Nothing stored yet. Anything you leave here is used automatically when you craft in camp.</p>');
        if (v && S.lager[v]) bund = `<div class="om"><b>${navn(v)}${antalTekst(S.lager[v])}</b><span>${om(v)}</span></div><div class="kn">${kanSpises(v) ? kp(D.TING[v].sult ? 'Eat' : 'Use', 'gor', ['spis', v]) : ''}</div>${flyt(v, true)}`;
      }
      return { titel: f === 'lager' ? 'Stores' : 'Pack', faner, fane: f, krop, bund };
    },
    vaerk() {
      const m = M(), S = m.S, lv = m.baenkLv(), GR = { redskab: 'Tools', byg: 'Camp', ting: 'Items', seng: 'Beds' }, f = T.fane || 'redskab', op = D.BAENK[S.baenk + 1];
      const har = o => o.faar === 'redskab' && S.p.red.includes(o.id) || o.faar === 'seng' && (S.senge.includes(o.id) || D.SENGE[S.senge[0]]?.trin >= D.SENGE[o.id]?.trin);
      const rang = o => har(o) ? 3 : o.lv > lv ? 2 : m.raad(o.pris) ? 0 : 1, l = D.OPSKRIFT.filter(o => o.faar === f).map((o, i) => ({ o, i, r: rang(o) }));
      // Rækkefølgen fryses, mens fanen er åben, så knappen ikke flytter sig under fingeren.
      const nk = f + S.baenk; if (T.orden?.nk !== nk) T.orden = { nk, l: [...l].sort((a, b) => a.r - b.r || a.o.lv - b.o.lv || a.i - b.i).map(x => x.o.id) }; l.sort((a, b) => T.orden.l.indexOf(a.o.id) - T.orden.l.indexOf(b.o.id));
      const krop = (op ? `<div class="gv-raek">${svg('hammer')}<div class="m"><b>Workbench level ${S.baenk}</b><p>The next level unlocks new recipes.</p>${pris(op)}</div>${m.raad(op) ? kp('Upgrade', 'gor', ['baenk']) : C.spor.knap('baenk')}</div>` : '')
        + l.map(({ o, r }) => `<div class="gv-raek ${r > 1 ? 'svag' : ''}">${I(o.id)}<div class="m"><b>${navn(o.id)}${antalTekst(o.antal || 1)}</b><p>${om(o.id)}</p>${r < 3 ? pris(o.pris) : ''}</div>${r === 3 ? '<b>Owned</b>' : r === 2 ? `<div class="gv-sidst"><b>Needs level ${o.lv}</b>${C.spor.knap(o.id)}</div>` : r === 1 ? C.spor.knap(o.id) : kp('Make', 'gor', ['lav', o.id])}</div>`).join('');
      return { titel: 'Workbench', faner: Object.entries(GR).filter(([k]) => D.OPSKRIFT.some(o => o.faar === k)), fane: f, krop };
    },
    baal() {
      const m = M(), S = m.S, b = S.baal, mx = D.BAAL.maks(b.niveau), n = D.BAAL.niveau[b.niveau], br = Object.keys(D.TING).filter(k => D.TING[k].br && m.antal(k)), fuld = b.b >= mx - 2, raa = Object.keys(D.TING).some(k => /^raa/.test(k) && m.antal(k));
      return { titel: 'The fire', krop: `<div class="gv-to"><b>Fuel</b>${maal(b.b, mx, Math.round(b.b) + ' of ' + mx)}<b>${esc(n.n ? n.n + ', level ' + b.niveau : 'Level ' + b.niveau)}</b>${isFinite(n.xp) ? maal(b.xp, m.baalKrav?.() || n.xp, Math.round(b.xp) + ' of ' + Math.round(m.baalKrav?.() || n.xp)) : maal(1, 1, 'Highest level')}</div>
        <p style="margin-top:.6em!important;color:#c5cfc0">Everything you burn also raises the level. A higher level pushes the Murk back and reveals more of the map.</p>${b.salt && D.SALT ? `<p style="margin-top:.4em!important"><b>${esc(D.SALT[b.salt].n)}:</b> ${esc(D.SALT[b.salt].d)}</p>` : ''}
        <h3 class="gv-h3">Feed the fire</h3>` + (br.length ? br.map(k => `<div class="gv-raek">${I(k)}<div class="m"><b>${navn(k)}${antalTekst(m.antal(k))}</b><p>Gives ${D.TING[k].br} each</p></div>${kp('Add 1', 'gor', ['braend', k], { fra: fuld })}${kp('Add all', 'gor', ['braend', k, true], { k: 'to', fra: fuld })}</div>`).join('') : '<p class="gv-tom">You have nothing that burns. Chop wood, or look for coal and oil.</p>')
        + (D.SAGN && m.gor.fortael ? `<div class="gv-raek">${svg('bog')}<div class="m"><b>Tell a tale</b><p>${S.nat ? S.sagn?.iNat ? 'Tonight’s tale has been told.' : 'One tale a night turns the Winter Wheel further.' : 'Tales are told at night.'}</p></div>${kp('See tales', 'skift', ['sagn'], { k: 'to' })}</div>` : '')
        + (D.OFRE && m.gor.ofre && S.nat && !S.finale && (S.offer || S.tid <= 20) ? `<h3 class="gv-h3">Give the fire an offering</h3><p style="color:#c5cfc0">Only one each night, and only while darkness is falling.</p>` + Object.entries(D.OFRE).map(([k, o]) => `<div class="gv-raek">${svg('flamme', '#' + o.f.toString(16).padStart(6, '0'))}<div class="m"><b>${esc(o.n)}</b><p>${esc(o.d)}</p>${pris(o.pris, 1)}</div>${S.offer === k ? '<b>Burning now</b>' : kp('Offer', 'gor', ['ofre', k], { fra: !!S.offer || !Object.entries(o.pris).every(([q, x]) => m.antal(q) >= x) })}</div>`).join('') : ''),
        bund: `<div class="om"><span>${S.p.gloed > 0 ? 'You are carrying an ember. Hurry!' : 'An ember wakes a Warden in their barrow.'}</span></div><div class="kn">${kp('Cook raw meat and fish', 'gor', ['steg'], { fra: !raa || b.b <= 0 })}${kp('Take an ember', 'gor', ['gloed'], { k: 'to', fra: b.b < 15 })}</div>` };
    },
    gryde() { const m = M(); return { titel: 'Cooking pot', krop: D.GRYDE.map(g => `<div class="gv-raek">${I(g.id)}<div class="m"><b>${navn(g.id)}</b><p>${om(g.id)}</p>${pris(g.pris)}</div>${kp('Cook', 'gor', ['kog', g.id], { fra: !m.raad(g.pris) })}</div>`).join('') }; },
    handel() {
      const m = M(), id = T.arg.k || 'maren', h = D.HANDEL[id], sm = id === 'maren' ? m.S.maren : null, varer = sm?.varer || h.v.map((_, i) => i), gaeld = m.S.kridt;
      return { titel: esc(h.n), krop: `<p>${esc(h.d)}</p>` + (gaeld ? `<div class="gv-raek">${svg('bog')}<div class="m"><b>You owe on chalk</b><p>Pay within ${gaeld.frist} ${gaeld.frist === 1 ? 'night' : 'nights'}. ${esc(h.kridt?.straf)}</p>${pris(gaeld.pris, 1)}</div>${kp('Pay', 'gor', ['betalKridt'], { fra: !Object.entries(gaeld.pris).every(([k, q]) => m.antal(k) >= q) })}</div>` : '')
        + varer.map(i => { const [p, f, n] = h.v[i], har = m.S.p.red.includes(f), raad = Object.entries(p).every(([k, q]) => m.antal(k) >= q); return `<div class="gv-raek ${har ? 'svag' : ''}">${I(f)}<div class="m"><b>${navn(f)}${antalTekst(n)}</b><p>${om(f)}</p>${har ? '' : pris(p, 1)}</div>${har ? '<b>Owned</b>' : raad || !h.kridt || gaeld ? kp('Trade', 'gor', ['handl', id, i], { fra: !raad }) : kp('Put it on chalk', 'gor', m.gor.kridt ? ['kridt', i] : ['handl', id, i, true], { k: 'to' })}</div>`; }).join('')
        + (h.kridt && !gaeld ? `<p style="color:#c5cfc0;margin-top:.6em!important">Chalk: ${esc(h.kridt.d)} ${esc(h.kridt.straf)}</p>` : '') };
    },
    sagn() {
      const S = M().S, g = S.sagn || {}, har = g.har || [], brugt = g.fortalt || [], fri = D.SAGN.filter(s => har.includes(s.id) && !brugt.includes(s.id)), kan = S.nat && !g.iNat && !S.finale && S.baal.b > 0 && Math.hypot(S.p.x, S.p.z) < 5;
      return { titel: 'Tales', krop: `<p>${S.nat ? g.iNat ? 'Tonight’s tale has been told. Wait for the next night.' : S.baal.b > 0 ? 'Choose one tale and stand still for six seconds while you tell it.' : 'The fire must be burning before you can tell a tale.' : 'You can tell a tale once night falls.'}</p>`
        + (fri.length ? fri.map(s => `<div class="gv-raek">${svg('bog')}<div class="m"><b>${esc(s.n)}</b><p>Turns the wheel ${s.hak} extra ${s.hak === 1 ? 'notch' : 'notches'}.</p></div>${kp('Tell', 'fortael', [s.id], { fra: !kan })}</div>`).join('') : '<p class="gv-tom">You have no new tales. You earn them by doing things for the first time: fell ten trees, escape a Shade, or befriend an animal.</p>')
        + (brugt.length ? `<h3 class="gv-h3">Told (${brugt.length} of ${D.SAGN.length})</h3>` + D.SAGN.filter(s => brugt.includes(s.id)).map(s => `<div class="gv-raek"><div class="m"><b>${esc(s.n)}</b><p>${esc(s.t)}</p></div></div>`).join('') : '') };
    },
    vagt() {
      const m = M(), i = T.arg.i, v = D.VAGTER[i], g = m.S.vagter[i], t = m.tillid(g), nx = D.TILLID[t], gaver = Object.keys(D.TING).filter(k => (k === 'smykke' || D.TING[k].sult) && m.antal(k));
      return { titel: esc(v.n), krop: `<p>${esc(v.h)}. ${esc(v.gave.replace(/\.$/, ''))}.</p><h3 class="gv-h3">Work</h3><div class="gv-kn">${Object.entries(D.JOB).map(([k, n]) => kp(esc(n), 'gor', ['job', i, k], { k: g.job === k ? '' : 'to' })).join('')}</div>
        <h3 class="gv-h3">Trust level ${t}</h3>${nx !== undefined ? maal(g.tillid, nx, g.tillid + ' of ' + nx) : maal(1, 1, 'Full trust')}<p style="margin:.5em 0!important;color:#c5cfc0">More trust means more from their work. Give food or jewelry.</p>` + (gaver.length ? net(gaver.map(k => [k, m.antal(k)]), 'gave') : '<p class="gv-tom">You have no food or jewelry to give.</p>') };
    },
    kaeledyr() {
      const m = M(), d = m.S.dyr.find(q => q.id === T.arg.id); if (!d) return null; const o = { foelg: 'Follow me', angrib: 'Attack', sid: 'Stay here' };
      return { titel: esc(d.navn), lav: 1, krop: `<p>${esc(D.DYR[d.k].n)}</p><div style="margin:.6em 0">${maal(d.hp, d.maks, Math.round(d.hp) + ' health')}</div><div class="gv-kn">${Object.entries(o).map(([k, n]) => kp(n, 'gor', ['ordre', d.id, k], { k: d.ordre === k ? '' : 'to' })).join('')}</div>`, bund: `<div class="om"></div><div class="kn">${kp('New name', 'gor', ['ordre', d.id, 'navn'], { k: 'to' })}${T.sikker === 'fri' ? kp('Yes, set free', 'slipFri', [d.id], { k: 'fare' }) : kp('Set free', 'spoerg', ['fri'], { k: 'to' })}</div>` };
    },
    rejs() { const m = M(), l = m.S.bygget.filter(b => b.k === 'varde'); return { titel: 'Waystone', lav: 1, krop: `<div class="gv-raek">${svg('flamme')}<div class="m"><b>The fire</b></div>${kp('Travel home', 'rejs', [-1])}</div>` + l.map((b, i) => `<div class="gv-raek">${svg('varde')}<div class="m"><b>Waystone ${i + 1}</b><p>${esc(D.LAND[C.V.land(b.x, b.z)]?.n)}, ${Math.round(Math.hypot(b.x, b.z))} m from the fire</p></div>${b.id === T.arg?.b?.id ? '<b>You are here</b>' : kp('Travel here', 'rejs', [i])}</div>`).join('') }; },
    alter() { return { titel: 'Rune altar', lav: 1, krop: `<p>Choose one rune. Its power lasts for the rest of the game.</p>` + T.arg.valg.map(k => `<div class="gv-raek">${svg('rune')}<div class="m"><b>${esc(D.RUNER[k].n)}</b><p>${esc(D.RUNER[k].d)}</p></div>${kp('Choose', 'rune', [k])}</div>`).join('') }; },
    kort() { return { titel: 'Map', krop: null, kort: 1 }; },
    fisk() { const s = T.sp; return { titel: 'Fishing', lav: 1, krop: `<div class="gv-spil"><div class="gv-fiskefelt"><div class="gv-prop ${s.trin === 'bid' ? 'bid' : ''}"></div></div><b>${{ vent: 'Wait for the float to dip', bid: 'Pull now!', ja: 'You caught a fish!', nej: 'It got away' }[s.trin]}</b>${s.trin === 'ja' || s.trin === 'nej' ? kp('Cast again', 'kast') : kp('Pull', 'traek')}</div>` }; },
  };
  const GOER = {
    gor: (...a) => C.kald(...a), vaelg: k => { T.valgt = T.valgt === k ? null : k; T.antal = null; },
    flyt: (k, ud, n) => { C.kald('flytTing', k, ud, n); T.antal = null; }, flytValgt: (k, ud) => { C.kald('flytTing', k, ud, valgtAntal(k, ud)); T.antal = null; }, antal: (k, ud, d) => { T.antal = Math.max(1, Math.min(kanFlytte(k, ud), valgtAntal(k, ud) + d)); }, saetOp: k => C.startByg(k), skift: n => C.aabn(n), laegNed: k => { C.kald('laegNed', k); C.luk(); }, fortael: id => { C.kald('fortael', id); C.luk(); }, spoerg: q => { T.sikker = q; },
    gave: k => C.kald('gave', T.arg.i, k), slipFri: id => { C.kald('ordre', id, 'fri'); C.luk(); }, rejs: i => { C.kald('rejs', i); C.luk(); }, rune: k => { C.kald('rune', k); C.luk(); },
    kast() { T.sp = { trin: 'vent', t: 1.4 + Math.random() * 3 }; }, traek() { const s = T.sp; if (s.trin === 'vent') { s.trin = 'nej'; C.kald('fisk', false); } else if (s.trin === 'bid') { s.trin = 'ja'; C.kald('fisk', true); } },
  };
  return { TAVLE, GOER, navn, om };
}
