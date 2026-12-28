// Missioner: et lille mærke for den aktuelle mission under målerne, pil og mærke i verden, og tavlen med hele listen.
// Data kommer fra M.missioner() (design/missioner.js): [{id, navn, hvorfor, side, faerdig, laast, aktivt, trin: [{tekst, nu, maal, ok, tip, sted}]}]
import { ikon, svg } from './ui-ikoner.js';
import { esc, kp } from './ui-tavler.js';

const NAER = 4; // m: så tæt på målet, at pil og mærke ikke længere hjælper
const VIS_KLARET = 2600, VIS_NYT = 4000, VIS_UD = 6000; // ms: klaret mission, nyt skridt på én linje, udfoldet efter et tryk

export function lavMission(C, { el, maerke, lyd }) {
  const T = C.tilstand; let liste = [], nu = null, t = 0, klaret = null, foer = null, vist = '', forrigeM = null, linjeTil = 0, udTil = 0, pilV = null;
  const billede = m => m.i === 'sagn' ? svg('bog') : !m.i || m.i === 'baal' ? svg('flamme') : ikon(C.D, m.i);
  el.innerHTML = `<span class="kort"><span class="pil"></span><span class="m"><b></b><span class="hv"></span><span class="tip"></span></span><b class="antal"></b><span class="tal"></span></span>`;
  const [pil, midt, antal, tal] = el.firstElementChild.children, [navn, hvad, tipE] = midt.children, mt = maerke.lastElementChild;

  const aaben = m => !m.faerdig && !m.laast;
  const trinAf = m => m && m.trin[Math.min(m.aktivt ?? 0, m.trin.length - 1)];
  const talt = s => s.maal > 1 ? `${Math.min(Math.floor(s.nu || 0), s.maal)}/${s.maal}` : '';
  function opdater(M) {
    liste = M.missioner?.() || []; const v = T.foelger && liste.find(m => m.id === T.foelger); if (T.foelger && (!v || v.faerdig)) T.foelger = null;
    nu = v && aaben(v) ? v : liste.find(m => aaben(m) && !m.side) || liste.find(aaben) || null;
    const s = trinAf(nu), n = nu && nu.id + ':' + nu.aktivt; if (n && n !== foer) linjeTil = performance.now() + VIS_NYT; foer = n; return s;
  }

  let pkt = null; // hvor guldruden står på skærmen lige nu
  return {
    get punkt() { return pkt; },
    get sted() { return klaret ? null : trinAf(nu)?.sted || null; },
    nulstil() { liste = []; nu = klaret = foer = null; t = linjeTil = udTil = 0; vist = ''; T.foelger = null; },
    faerdig(e) { klaret = { n: e.n || 'Mission', til: performance.now() + VIS_KLARET }; vist = ''; lyd('aabn'); },
    // Første tryk folder ud, næste tryk åbner hele listen.
    tryk() { const nt = performance.now(); if (klaret || nt < udTil) { udTil = 0; return true; } udTil = nt + VIS_UD; lyd('klik'); return false; },
    // Kaldes hver frame. Listen hentes fire gange i sekundet, men pilen drejer glat.
    tegn(M, dt, yaw, skaerm, skjul) {
      if (M !== forrigeM) { forrigeM = M; this.nulstil(); } if ((t -= dt) <= 0) { t = .25; opdater(M); }
      if (klaret && performance.now() > klaret.til) { klaret = null; vist = ''; }
      const s = trinAf(nu), P = M.S.p, sk = skjul || !s && !klaret; pkt = null; if (el.hidden !== sk) el.hidden = sk; if (sk) { if (!maerke.hidden) maerke.hidden = true; return; }
      const st = klaret || P.zone === 'dyb' ? null : s?.sted, af = st ? Math.hypot(st.x - P.x, st.z - P.z) : 0, peg = st && af > NAER, m = peg ? Math.round(af / (af > 50 ? 5 : 1)) * (af > 50 ? 5 : 1) + ' m' : '';
      // Lille mærke det meste af tiden, én linje når der er noget nyt, og hele kortet kun når spilleren trykker.
      const nt = performance.now(), form = klaret ? 'linje' : nt < udTil ? 'ud' : nt < linjeTil ? 'linje' : 'lille', tl = klaret ? '' : talt(s);
      const n = JSON.stringify([form, klaret?.n, nu?.id, nu?.navn, s?.tekst, s?.tip, tl, m, !!peg]);
      if (n !== vist) {
        vist = n; el.className = 'gv-trin ' + form + (klaret ? ' klaret' : ''); navn.textContent = klaret ? '' : nu.navn; hvad.textContent = klaret ? klaret.n : s.tekst; tipE.textContent = s?.tip || ''; antal.textContent = tl; tal.textContent = m;
        pil.innerHTML = svg(klaret ? 'flueben' : peg ? 'pil_op' : 'flamme', 'inherit'); el.setAttribute('aria-expanded', form === 'ud'); el.setAttribute('aria-label', klaret ? 'Mission complete: ' + klaret.n : `Mission: ${nu.navn}. ${s.tekst}. ${tl} ${m}`);
      }
      const v = peg ? `rotate(${((yaw - Math.atan2(st.x - P.x, st.z - P.z)) * 57.2958).toFixed(0)}deg)` : ''; if (v !== pilV) pil.style.transform = pilV = v;
      // Mærket i verden holder sig fri af skærmens kanter og vises kun, når målet er foran kameraet.
      const q = peg && skaerm ? skaerm(st.x, st.z, 3) : null, b = innerWidth, h = innerHeight, ses = q && !q.bag && q.x > 20 && q.x < b - 20 && q.y > h * .2 && q.y < h * .85;
      if (maerke.hidden === !!ses) maerke.hidden = !ses; if (ses) { pkt = q; maerke.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; if (mt.textContent !== m) mt.textContent = m; }
    },
    tavle() {
      if (C.M) opdater(C.M); const raek = m => {
        const er = nu?.id === m.id, s = trinAf(m); return `<div class="gv-mis ${er ? 'til' : ''} ${m.laast ? 'svag' : ''}"><div class="gv-raek">${m.laast ? svg('laas') : billede(m)}<div class="m"><b>${esc(m.navn)}</b><p>${esc(m.laast ? (typeof m.laast === 'string' ? m.laast : 'Not open yet') : er ? m.hvorfor : s.tekst + (talt(s) ? ` (${talt(s)})` : ''))}</p></div>${m.laast || m.faerdig ? '' : er ? '<b>Following</b>' : kp('Follow', 'foelg', [m.id], { k: 'to' })}</div>`
          + (er ? `<ol class="gv-trinl">${m.trin.map((x, i) => `<li class="${x.ok || i < m.aktivt ? 'ok' : i === m.aktivt ? 'nu' : ''}">${x.ok || i < m.aktivt ? svg('flueben', '#9cc05a') : '<i></i>'}<span>${esc(x.tekst)}${talt(x) ? ` <b class="tal">${talt(x)}</b>` : ''}${i === m.aktivt && x.tip ? `<small>${esc(x.tip)}</small>` : ''}${i === m.aktivt && x.sted?.navn ? `<small>Where: ${esc(x.sted.navn)}</small>` : ''}</span></li>`).join('')}</ol>${m.trin.some(x => x.sted) && trinAf(m).sted ? `<div class="gv-kn">${kp('Show on map', 'visKort', [], { k: 'to', i: 'kort' })}</div>` : ''}` : '') + '</div>'; };
      const g = (n, l) => l.length ? `<h3 class="gv-h3">${n}</h3>` + l.map(raek).join('') : '', andre = liste.filter(m => m !== nu && !m.faerdig), klar = liste.filter(m => m.faerdig), dag = C.meta.opg?.l || [];
      return { titel: 'Missions', krop: (C.spor?.id ? C.spor.afsnit() + '<h3 class="gv-h3">Current mission</h3>' : '') + (nu ? raek(nu) : '<p class="gv-tom">No missions right now. Keep the fire burning.</p>') + g('Main missions', andre.filter(m => !m.side)) + g('Side missions', andre.filter(m => m.side))
        + (dag.length ? `<h3 class="gv-h3">Today’s quests</h3>` + dag.map(o => `<div class="gv-raek">${svg(o.f ? 'flueben' : 'rav', o.f ? '#9cc05a' : '')}<div class="m"><b>${esc(o.t)}</b><p>${o.f ? 'Done' : Math.min(o.n, o.m) + ' of ' + o.m}</p></div><b>${o.r} amber</b></div>`).join('') : '')
        + (klar.length ? `<h3 class="gv-h3">Completed (${klar.length} of ${liste.length})</h3>` + klar.map(m => `<div class="gv-raek svag">${svg('flueben', '#9cc05a')}<div class="m"><b>${esc(m.navn)}</b></div></div>`).join('') : '') };
    },
    foelg(id) { T.foelger = id; t = 0; if (C.M) opdater(C.M); },
  };
}
