// Følg materialer: spilleren vælger "Track" ved værkbænken, og blå ruder viser vej til det, der mangler. Læser kun M.S og M.W, ændrer intet.
// Ét valg ad gangen, husket på enheden sammen med verdenens frø. Guld er altid missionen, blå er altid materialer.
import { ikon, svg } from './ui-ikoner.js';
import { esc, kp } from './ui-tavler.js';

const NAER = 3, VIS_NYT = 4000, VIS_UD = 6000, NOEGLE = 'gv-spor', BAENK = { x: -4.6, z: 1.5 };
const VILDT = 70, STAERK = 100; // m: så langt væk vises et dyr. Dyr med mere liv end STAERK vises kun, når intet andet er i nærheden
const HJAELP = { skind: 'Hunt wild animals', sodsten: 'Look in the Underbarrow', tordensten: 'Lies where lightning strikes in a storm' };

export function lavSpor(C, { el, lag, lyd, port }) {
  const { D } = C; let id = null, loft = 0, start = 0, spil = null, t = 0, mgl = [], klar = false, lv = 0, linjeTil = 0, udTil = 0, vist = '', valgt = {};
  const samlet = (S, k) => (S.p.taske[k] || 0) + (S.lager[k] || 0), info = i => D.TING[i] || D.REDSKAB[i] || D.BYG[i] || D.SENGE?.[i] || { n: i };
  const navn = i => i === 'baenk' ? `Workbench level ${(C.M?.S.baenk || 1) + 1}` : info(i).n, opskrift = i => D.OPSKRIFT.find(o => o.id === i);
  const raa = (S, i) => i === 'baenk' ? D.BAENK[S.baenk + 1] : opskrift(i)?.pris, taeller = S => id === 'baenk' ? S.baenk : S.tal?.['lav:' + id] || 0;
  const billede = i => i === 'baenk' ? svg('hammer') : ikon(D, i);
  const gem = S => { try { id ? localStorage.setItem(NOEGLE, JSON.stringify({ id, start, seed: C.M.W.seed })) : localStorage.removeItem(NOEGLE); } catch {} };
  function hent(M) { id = null; try { const g = JSON.parse(localStorage.getItem(NOEGLE)); if (g && g.seed === M.W.seed && raa(M.S, g.id) && taellerFor(M.S, g.id) === g.start) { id = g.id; start = g.start; } } catch {} }
  const taellerFor = (S, i) => { const g = id; id = i; const n = taeller(S); id = g; return n; };

  // Alle steder, hvor k kan ligge: {n: nøgle, q: noget med x og z, navn, v: vægt på afstanden}. Kister er kun måske, så de tæller som dobbelt så langt væk.
  function kilder(M, k) {
    const { S, W } = M, u = [], r = M.raekke() - 3, ad = (n, q, navn, v = 1) => { if (Math.hypot(q.x, q.z) < r) u.push({ n, q, navn, v }); };
    for (const l of ['nedfald', 'tabt']) for (const q of S[l] || []) if (q.s?.[k] > 0) ad(l + q.id, q, info(k).n, .5);
    for (const q of W.ting) if (q.k === k && !(q.i in S.tingTom)) ad('t' + q.i, q, info(k).n);
    if (k === 'trae') for (const q of W.traeer) if (!(q.i in S.traeNede)) ad('w' + q.i, q, 'Tree');
    if (k !== 'trae') { const dirk = samlet(S, 'dirk') > 0; for (const q of W.kister) if (!(q.i in S.kisteTom) && q.t < 5 && (!q.laast || dirk) && D.KISTE[Math.min(5, q.t + (q.laast ? 1 : 0))].l.some(x => x[0] === k)) ad('k' + q.i, q, 'Chest', 2); }
    if (k === 'sodsten') port.forEach((q, i) => ad('d' + i, q, 'The Underbarrow'));
    const dyr = S.dyr.filter(m => !m.tam && D.DYR[m.k]?.faar?.[k] && Math.hypot(m.x - S.p.x, m.z - S.p.z) < VILDT), rolige = dyr.filter(m => D.DYR[m.k].hp <= STAERK);
    for (const m of rolige.length ? rolige : dyr) ad('m' + m.id, m, D.DYR[m.k].n);
    return u;
  }
  // Nærmeste sted. Det forrige valg holdes, til et andet er klart tættere på, så ruden ikke hopper frem og tilbage.
  function find(M, k) {
    const P = M.S.p, l = kilder(M, k); let b = null, bd = Infinity, g = null, gd = 0;
    for (const x of l) { const d = Math.hypot(x.q.x - P.x, x.q.z - P.z) * x.v; if (d < bd) { bd = d; b = x; } if (x.n === valgt[k]) { g = x; gd = d; } }
    if (g && gd < bd * 1.25 + 1) b = g; valgt[k] = b?.n; return b;
  }
  function opdater(M) {
    const S = M.S; if (!id) { mgl = []; klar = false; return; } const p = raa(S, id), o = opskrift(id);
    if (!p || taeller(S) !== start || o?.faar === 'redskab' && S.p.red.includes(id)) { id = null; gem(); mgl = []; klar = false; return; }
    lv = id === 'baenk' ? 0 : o.lv > S.baenk ? o.lv : 0; const over = S.p.zone !== 'dyb';
    mgl = Object.entries(M.pris(p)).map(([k, n]) => { const h = samlet(S, k), f = h < n && over ? find(M, k) : null; return { k, n, h, q: f?.q, navn: f?.navn, tip: h >= n ? '' : f ? '' : HJAELP[k] || 'None in reach. Grow the fire' }; });
    const k = mgl.every(m => m.h >= m.n); if (k && !klar) linjeTil = performance.now() + VIS_NYT; klar = k;
  }
  const maal = () => !id ? [] : klar ? lv ? [] : [{ k: null, q: BAENK, navn: 'Workbench' }] : mgl.filter(m => m.h < m.n && m.q);
  const afstand = (q, P) => Math.hypot(q.x - P.x, q.z - P.z), meter = d => (d > 50 ? Math.round(d / 5) * 5 : Math.round(d)) + ' m';
  const mangler = () => mgl.filter(m => m.h < m.n), besked = () => lv ? `Needs workbench level ${lv}` : 'Ready to make at the workbench';

  return {
    get id() { return id; },
    get steder() { return C.M?.S.p.zone === 'dyb' ? [] : maal().map(m => ({ x: m.q.x, z: m.q.z, navn: m.k ? info(m.k).n : m.navn })); },
    skift(i) { const M = C.M; if (!M) return; if (id === i) id = null; else { id = i; start = taeller(M.S); linjeTil = performance.now() + VIS_NYT; } udTil = 0; valgt = {}; klar = false; gem(); opdater(M); vist = ''; },
    tryk() { const n = performance.now(); if (n < udTil) { udTil = 0; return true; } udTil = n + VIS_UD; lyd('klik'); return false; },
    knap: i => kp(id === i ? 'Tracking' : 'Track', 'spor', [i], { k: 'blaa' + (id === i ? ' til' : ''), i: id === i ? 'flueben' : '', al: (id === i ? 'Stop tracking ' : 'Track ') + esc(navn(i)) }),
    // Kaldes hver frame. Kilderne findes to gange i sekundet, men ruderne følger kameraet glat.
    tegn(M, dt, yaw, skaerm, skjul, guld) {
      if (M !== spil) { spil = M; valgt = {}; klar = false; hent(M); t = 0; } if ((t -= dt) <= 0) { t = .5; opdater(M); loft = (el.closest('.gv-hud')?.querySelector('.gv-ild')?.getBoundingClientRect().bottom || 0) + 28; }
      const sk = skjul || !id; if (el.hidden !== sk) el.hidden = sk; if (lag.hidden !== sk) lag.hidden = sk; if (sk) return;
      const P = M.S.p, nt = performance.now(), form = nt < udTil ? 'ud' : nt < linjeTil ? 'linje' : 'lille', ms = P.zone === 'dyb' ? [] : maal();
      const pil = q => Math.round((yaw - Math.atan2(q.x - P.x, q.z - P.z)) * 57.2958 / 6) * 6;
      const n = form + '|' + id + '|' + lv + klar + mgl.map(m => [m.k, m.h, m.n, form === 'ud' ? [m.navn, m.tip, m.q && meter(afstand(m.q, P)), m.q && pil(m.q)] : '']).join(';');
      if (n !== vist) {
        vist = n; el.className = 'gv-spor ' + form + (klar ? ' klar' : ''); const l = mangler();
        el.innerHTML = `<span class="kort"><span class="hvad">${klar ? svg('flueben', 'inherit') : billede(id)}</span><span class="ind">${form !== 'lille' ? `<b class="nv">${esc(navn(id))}</b>` : ''}` + (form === 'ud'
          ? mgl.map(m => `<span class="lin ${m.h >= m.n ? 'ok' : ''}">${ikon(D, m.k)}<b class="tal">${Math.min(m.h, m.n)}/${m.n}</b><span>${m.h >= m.n ? 'Done' : esc(m.navn || m.tip)}</span>${m.q ? `<i class="pil" style="transform:rotate(${pil(m.q)}deg)">${svg('pil_op', 'inherit')}</i><span class="tal">${meter(afstand(m.q, P))}</span>` : ''}</span>`).join('') + (klar || lv ? `<span class="slut">${besked()}</span>` : '')
          : klar ? `<span class="slut">${lv ? `Needs level ${lv}` : 'Ready to make'}</span>` : `<span class="rk">${l.map(m => `<span class="tal">${ikon(D, m.k)}${m.h}/${m.n}</span>`).join('')}</span>`) + '</span></span>';
        el.setAttribute('aria-expanded', form === 'ud'); el.setAttribute('aria-label', `Tracking ${navn(id)}. ` + (klar ? besked() : l.map(m => `${info(m.k).n} ${m.h} of ${m.n}`).join(', ')));
      }
      // Ruderne i verden. Ligger flere næsten samme sted på skærmen, stables de opad (eller ved siden af, når der ikke er plads under hjulet), og missionens guldrude har altid pladsen.
      while (lag.children.length < ms.length) { const d = lag.ownerDocument.createElement('div'); d.className = 'gv-maerke blaa'; d.innerHTML = '<div></div><span class="tal skygge"></span>'; lag.append(d); }
      const b = innerWidth, h = innerHeight, optaget = guld ? [guld] : [];
      [...lag.children].forEach((e, i) => {
        const m = ms[i], d = m && afstand(m.q, P), q = m && d > NAER && skaerm ? skaerm(m.q.x, m.q.z, m.navn === 'Tree' ? 2.4 : 1.2) : null, ses = !!q && !q.bag && q.x > 20 && q.x < b - 20 && q.y > h * .2 && q.y < h * .85;
        if (e.hidden === ses) e.hidden = !ses; if (!ses) return;
        const top = Math.abs(q.x - b / 2) < 110 ? Math.max(loft, h * .2) : h * .2, y0 = Math.max(q.y, top); let x = q.x, y = y0; for (let j = 0; j < 6; j++) { const o = optaget.find(o => Math.abs(o.x - x) < 34 && Math.abs(o.y - y) < 42); if (!o) break; if (o.y - 43 >= top) y = o.y - 43; else { x = o.x + (o.x > b / 2 ? -36 : 36); y = y0; } } optaget.push({ x, y });
        e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; const k = m.k || 'baenk'; if (e.dataset.k !== k) { e.dataset.k = k; e.firstChild.innerHTML = billede(k); } const tx = meter(d); if (e.lastChild.textContent !== tx) e.lastChild.textContent = tx;
      });
    },
    // Afsnittet øverst på tavlen Missions
    afsnit() {
      if (!id || !C.M) return ''; opdater(C.M); if (!id) return ''; const P = C.M.S.p;
      return `<h3 class="gv-h3">Tracked materials</h3><div class="gv-mis sp"><div class="gv-raek">${billede(id)}<div class="m"><b>${esc(navn(id))}</b><p>${klar || lv ? besked() : 'Blue markers show the nearest place for each material.'}</p></div>${kp('Stop', 'spor', [id], { k: 'to', al: 'Stop tracking' })}</div><ul class="gv-trinl">`
        + mgl.map(m => `<li class="${m.h >= m.n ? 'ok' : 'nu'}">${ikon(D, m.k)}<span>${esc(info(m.k).n)} <b class="tal">${m.h}/${m.n}</b>${m.h >= m.n ? '' : `<small>${m.q ? esc(m.navn) + ', ' + meter(afstand(m.q, P)) : esc(m.tip)}</small>`}</span></li>`).join('') + `</ul>${this.steder.length ? `<div class="gv-kn">${kp('Show on map', 'visSpor', [], { k: 'to', i: 'kort' })}</div>` : ''}</div>`;
    },
  };
}
