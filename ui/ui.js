// Glødevagten: styring, spilskærm og menuer. Indgang: lavUI(). Se LAESMIG.md for stikket til main.js.
import * as DATA from '../data.js';
import * as SIM from '../sim.js';
import { SKRIFT } from './ui-skrift.js';
import { CSS } from './ui-css.js';
import { ikon, svg } from './ui-ikoner.js';
import { lavTouch } from './ui-touch.js';
import { lavKort } from './ui-kort.js';
import { lavTavler, esc } from './ui-tavler.js';
import { lavByg } from './ui-byg.js';
import { lavLaas } from './ui-laas.js';
import { lavVarsel } from './ui-varsel.js';
import { lavMission } from './ui-mission.js';
import { lavSpor } from './ui-spor.js';
import { lavStart, hentInd, gemInd, hjul, hjulVinkel } from './ui-start.js';

const cl = (v, a, b) => v < a ? a : v > b ? b : v;
const KONTEKST = { baal: 'flamme', baenk: 'hammer', lager: 'kasse', handel: 'kasse', told: 'rune', rune: 'rune', proeve: 'rune', lyng: 'gnist', sten: 'tal', kiste: 'kasse', dybkiste: 'kasse', saml: 'haand', dyb: 'pil_op', ud: 'pil_op', alter: 'rune', vaek: 'flamme', vagt: 'tal', bed: 'bed', varde: 'varde', gryde: 'gryde', kaeledyr: 'pote', fisk: 'fisk', hjaelp: 'hjerte', skib: 'gnist', hjul: 'gnist' };
const TIL_TAVLE = { baal: 'baal', baenk: 'vaerk', handel: 'handel', varde: 'rejs', gryde: 'gryde', kaeledyr: 'kaeledyr', vagt: 'vagt', fisk: 'fisk' };

// main.js kan give enten et start-objekt eller løse funktioner (start, tilMenu, koeb, indstil ...). Her samles det til ét objekt.
function lavStik(o, ui) {
  if (o.start && typeof o.start !== 'function') return o.start; let gemt = o.gemt || null;
  const koer = (hvem, fortsaet) => { o.start?.({ ...hvem, fortsaet }); ui().vis('spil'); };
  return {
    saetGemt(g) { gemt = g; }, harGemt: () => gemt, nyt: h => koer(h, false), fortsaet: h => koer({ navn: h.navn }, true), afslut: () => o.tilMenu?.(), gemMeta() {}, koeb: o.koeb, forladRum: () => o.forladRum?.(),
    // Værten skal være i gang med et spil, før rummet kan åbnes. Koden vises derfor oven på det nye spil.
    async opretRum({ slags, ...h }) { if (slags !== 'nu') { koer(h, slags === 'gemt'); ui().aabn('ven'); } return o.opretRum(); },
    async deltag(kode, h) { await o.deltag(kode, h); ui().vis('spil'); return true; },
  };
}

export function lavUI(opt = {}) {
  const { rod = document.body, meta, handling, lyd, forsidebillede = true } = opt; let ud = null; const start = lavStik(opt, () => ud);
  const tilOpt = () => { const i = C.ind; for (const k of ['musik', 'effekter']) lyd?.saet?.(k, i[k]); lyd?.saet?.('stemning', i.effekter); opt.indstillinger?.({ ...i }); opt.indstil?.({ ...i, flot: i.grafik !== 'telefon', lyd: i.musik > 0 || i.effekter > 0 }); };
  const D = DATA, V = SIM, doc = document;
  if (!doc.getElementById('gv-stil')) { const st = doc.createElement('style'); st.id = 'gv-stil'; st.textContent = SKRIFT + CSS; doc.head.append(st); }
  const R = doc.createElement('div'); R.className = 'gv'; R.lang = 'en';
  R.innerHTML = `<div class="gv-hud" hidden><div class="gv-vig"></div><div class="gv-kold"></div><div class="gv-felt"></div><div class="gv-varsel" aria-hidden="true"></div><div class="gv-kors" aria-hidden="true" hidden></div>
    <div class="gv-pind"><div class="fod"></div><div class="knop"></div></div>
    <div class="gv-stav skygge"><div class="gv-hjulh"></div><div class="dag tal"></div><div class="gv-doegn"><i></i></div><div class="gv-ild">${svg('flamme', 'inherit')}<span class="nv"></span><div class="spor"><i></i></div><span class="vej tal"></span></div></div>
    <div class="gv-liv skygge"><div class="gv-hp">${svg('hjerte')}<div class="spor"><i class="efter"></i><i class="nu"></i><b class="tal"></b></div></div>
      <div class="gv-sm"><div class="sult" style="color:#eda534">${svg('koed', 'inherit')}<div class="spor"><i></i></div></div><div class="ud" style="color:#9cc05a">${svg('vind')}<div class="spor"><i></i></div></div><div class="varme" style="color:#7cc4d8">${svg('frost')}<div class="spor"><i></i></div></div></div>
      <div class="gv-gn"></div><button class="gv-trin" hidden></button><button class="gv-spor" hidden></button><div class="gv-ven"></div></div>
    <div class="gv-hj"><div class="gv-lodret"><button class="gv-lille pa" aria-label="Pause">${svg('pauseikon')}</button><button class="gv-lille sk" aria-label="Pack">${svg('saek')}<div class="fuld"><i></i></div></button></div><button class="gv-mini" aria-label="Map"><canvas></canvas></button></div>
    <button class="gv-knap gv-angrib" aria-label="Chop and strike"><span></span><b class="n tal" hidden></b></button>
    <button class="gv-knap gv-lys" data-t="F" aria-label="Lantern">${svg('lygte', 'inherit')}<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100"/></svg></button>
    <button class="gv-knap gv-vaaben" data-t="Q" aria-label="Switch weapon"><span></span></button><button class="gv-knap gv-hel" data-t="2" aria-label="Use bandage"><span></span><b class="n tal"></b></button>
    <button class="gv-knap gv-spis" data-t="1" aria-label="Eat"><span></span><b class="n tal"></b></button><button class="gv-knap gv-evne" data-t="R" aria-label="Ability">${svg('evne')}<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100"/></svg></button>
    <button class="gv-knap gv-lur" data-t="B" aria-label="Blow the Bronze Horn">${svg('lur')}<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100"/></svg></button>
    <button class="gv-knap gv-laas" data-t="X" aria-label="Lock on">${svg('laas_paa')}</button><button class="gv-knap gv-rul" data-t="C" aria-label="Dodge roll">${svg('rul')}<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100"/></svg></button><div class="gv-sigte" hidden><b></b><div class="spor"><i></i></div></div>
    <div class="gv-brug"><button class="br"></button></div><div class="gv-faa"></div>
    <div class="gv-spormaerker" hidden></div><div class="gv-maerke" hidden><div>${svg('flamme')}</div><span class="tal skygge"></span></div><div class="gv-lyt" hidden>${svg('oere')}<div class="t"></div><div class="spor"><i></i></div></div><div class="gv-sagn" hidden><p></p><div class="spor"><i></i></div></div>
    <div class="gv-byg" hidden><p class="gv-bygt" role="status"></p><button data-b="nej">${svg('kryds')}Cancel</button><button data-b="drej">${svg('drej')}Turn</button><button data-b="ja" class="ja">${svg('flueben')}Place</button></div>
    <div class="gv-nede" hidden><h2></h2><div class="tid tal"></div><p></p></div></div>
    <div class="gv-start" hidden></div><div class="gv-slor" hidden></div><div class="gv-beskeder" role="status"></div>`;
  rod.append(R);
  const q = s => R.querySelector(s), E = { hud: q('.gv-hud'), felt: q('.gv-felt'), pind: q('.gv-pind'), knop: q('.knop'), vig: q('.gv-vig'), kold: q('.gv-kold'), hjul: q('.gv-hjulh'), dag: q('.gv-stav .dag'), doegn: q('.gv-doegn i'), ild: q('.gv-ild'), nv: q('.gv-ild .nv'), ildb: q('.gv-ild .spor i'), vej: q('.gv-ild .vej'), hp: q('.gv-hp'), hpn: q('.gv-hp .nu'), hpe: q('.gv-hp .efter'), hpt: q('.gv-hp b'), gn: q('.gv-gn'), ven: q('.gv-ven'), mini: q('.gv-mini canvas'), fuld: q('.gv-lille .fuld i'), angrib: q('.gv-angrib'), lys: q('.gv-lys'), vaaben: q('.gv-vaaben'), hel: q('.gv-hel'), spis: q('.gv-spis'), evne: q('.gv-evne'), lur: q('.gv-lur'), laas: q('.gv-laas'), rul: q('.gv-rul'), maal: q('.gv-sigte'), kors: q('.gv-kors'), varsel: q('.gv-varsel'), brug: q('.gv-brug'), br: q('.br'), faa: q('.gv-faa'), lyt: q('.gv-lyt'), sagn: q('.gv-sagn'), byg: q('.gv-byg'), bygt: q('.gv-bygt'), nede: q('.gv-nede'), start: q('.gv-start'), slor: q('.gv-slor'), besk: q('.gv-beskeder'), trin: q('.gv-trin') };

  // Skriver kun til siden, når noget er ændret. Det holder spillet glat på telefonen.
  const sidst = new WeakMap(), gl = (el, k, v) => { let m = sidst.get(el); if (!m) sidst.set(el, m = {}); if (m[k] === v) return false; m[k] = v; return true; };
  const html = (el, v) => gl(el, 'h', v) && (el.innerHTML = v), tekst = (el, v) => gl(el, 't', v) && (el.textContent = v), vis_ = (el, v) => gl(el, 'v', !!v) && (el.hidden = !v), kl = (el, k, v) => gl(el, 'c' + k, !!v) && el.classList.toggle(k, !!v);
  const bred = (el, v) => { v = cl(v, 0, 1).toFixed(3); gl(el, 'b', v) && (el.style.transform = `scaleX(${v})`); }, klar = (el, v) => { v = v.toFixed(2); gl(el, 'o', v) && (el.style.opacity = v); }, ring = (el, v) => { v = Math.round(cl(v, 0, 1) * 100); gl(el, 'r', v) && (el.querySelector('.ring circle').style.strokeDashoffset = 100 - v); };

  const C = { D, V, M: null, ind: hentInd(), meta: meta || { rav: 0, kl: {}, ejet: Object.keys(D.KLASSER).filter(k => !D.KLASSER[k].pris), bed: {}, opg: null }, start, net: { tilstand: 'alene' }, tilstand: { arg: {} }, eget: forsidebillede, platform: opt.platform || 'claude', iSpil: false, sammen: false };
  let tavle = null, ts = 1, ks = 1, yaw = 0, pitch = 0, vedSlut = null, peger = false, tegnT = 0, hudT = 1, kortSe = null, hpFoer = null, holder = false, introF = null, slutVist = false, venteTegn = false;
  const T = C.tilstand, touch = lavTouch({ felt: E.felt, pind: E.pind, knop: E.knop, angreb: E.angrib, kan: () => C.iSpil && !tavle && !introF, venstre: () => C.ind.venstre, skala: () => ks, foelsom: () => C.ind.foelsom, vendY: () => C.ind.vendY, autoLoeb: () => C.ind.autoLoeb, musFart: () => C.ind.mus, vedMus, vedHjul, vedTabt, vedFang: f => { R.classList.toggle('fanget', f); }, sigt: () => C.M ? bygger.sigt(C.M.S.p) : null, vedKig: () => bygger.kiggede(), vedTast, maal: () => laas.sigt(), vedStroeg: h => laas.skift(h), vedTryk: (x, y) => { if (C.M && !bygger.nu) laas.tryk(x, y); } });
  const lydNu = n => { try { typeof lyd === 'function' ? lyd(n) : lyd?.spil?.(n); } catch {} }, klik = () => lydNu('klik'), bygger = lavByg({ D, lyd: n => lydNu(n) }), laas = lavLaas({ D, el: E.maal, lyd: n => lydNu(n), besked: m => besked(m) }), varsel = lavVarsel({ kors: E.kors, felt: E.varsel });

  // ---------- handlinger ----------
  C.kald = (navn, ...a) => { if (!C.M && !handling) return; try { return handling ? handling(navn, ...a) : C.M.gor[navn]?.(...a); } catch (e) { console.warn('handling', navn, e); } };
  C.indstil = (k, v) => { C.ind[k] = v; gemInd(C.ind); if (['knap', 'venstre'].includes(k)) placer(); tilOpt(); };
  C.vis = vis; C.aabn = aabn; C.luk = luk; C.intro = intro; C.slut = slut; C.startByg = startByg;
  const spor = C.spor = lavSpor(C, { el: q('.gv-spor'), lag: q('.gv-spormaerker'), lyd: lydNu, port: V.DYBPORT });
  const tav = lavTavler(C), sta = lavStart(C), mis = lavMission(C, { el: E.trin, maerke: q('.gv-maerke'), lyd: lydNu }), TAVLE = { ...tav.TAVLE, ...sta.TAVLE, mission: mis.tavle }, GOER = { ...tav.GOER, ...sta.GOER };

  function brug() {
    const M = C.M, n = M?.naer(); if (!n) return; klik();
    if (n.t === 'lager') return aabn('saek', { fane: 'lager' });
    if (TIL_TAVLE[n.t]) return aabn(TIL_TAVLE[n.t], n);
    Promise.resolve(C.kald('brug')).then(r => { if (r?.t === 'alter' && r.valg) aabn('alter', r); else if (r && TIL_TAVLE[r.t]) aabn(TIL_TAVLE[r.t], r); });
  }
  function hold(til) { if (til === holder) return; holder = til; C.kald('loeft', til); }
  const vaabenListe = p => { const D0 = D.REDSKAB, o = p.red.filter(k => D0[k]?.slags === 'oekse').sort((a, b) => D0[b].trin - D0[a].trin)[0]; return p.red.filter(k => ['naer', 'fjern'].includes(D0[k]?.slags) || k === o); };
  function skiftVaaben() { const p = C.M.S.p, l = vaabenListe(p); if (l.length > 1) { klik(); C.kald('vaaben', l[(l.indexOf(p.vaaben) + 1) % l.length]); } }
  // Spiser det mindste, der dækker sulten, så de gode retter ikke går til spilde. Rå mad tages aldrig af sig selv.
  function bedsteMad() { const p = C.M.S.p, mgl = 100 - p.sult; return Object.keys(p.taske).filter(k => D.TING[k]?.sult && !(D.TING[k].hp < 0)).sort((a, b) => Math.abs(D.TING[a].sult - mgl) - Math.abs(D.TING[b].sult - mgl))[0]; }
  // Rullet følger stikket. Uden stik bestemmer motoren retningen.
  function rul() { const i = touch.ind; C.kald('rul', Math.hypot(i.x, i.y) > .1 ? yaw + Math.atan2(-i.x, -i.y) : undefined); hudT = 1; }
  const knapper = {
    '.gv-trin': () => { if (mis.tryk()) aabn('mission'); }, '.gv-spor': () => { if (spor.tryk()) aabn('mission'); }, '.pa': () => aabn('pause'), '.sk': () => aabn('saek'), '.gv-mini': () => aabn('kort'), '.gv-lys': () => C.kald('lys'), '.gv-vaaben': skiftVaaben, '.gv-hel': () => C.kald('hurtigHel'),
    '.gv-spis': () => { const k = bedsteMad(); if (k) C.kald('spis', k); }, '.gv-evne': () => C.kald('evne'), '.gv-lur': () => C.kald('lur'), '.gv-laas': () => { laas.knap(); hudT = 1; }, '.gv-rul': rul,
    '.br': () => { const n = C.M?.naer(); if (n?.hold) hold(true); else brug(); }, '[data-b=nej]': () => { bygger.stop(); hudT = 1; }, '[data-b=drej]': drejByg, '[data-b=ja]': saetNed,
  };
  for (const s in knapper) { const el = q(s); el.addEventListener('pointerdown', e => { e.preventDefault(); if (e.button) return; el.classList.add('nede'); if (C.iSpil && !tavle) knapper[s](); }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, () => { el.classList.remove('nede'); if (s === '.br') hold(false); }); el.addEventListener('click', e => { if (e.detail === 0 && C.iSpil && !tavle) { knapper[s](); if (s === '.br' && holder) setTimeout(() => hold(false), 4200); } }); }
  // Mus: venstre slår (sætter, når man bygger), højre låser på en fjende (drejer, når man bygger), hjulet skifter våben. Giver true, når knappen er brugt.
  function vedMus(b, ned) {
    if (!C.iSpil || tavle || introF) return true; if (bygger.nu) { if (ned && b === 0) saetNed(); if (ned && b === 2) drejByg(); return true; }
    if (b === 2) { if (ned && D.REDSKAB[C.M.S.p.vaaben]?.slags === 'fjern') { laas.knap(); hudT = 1; } return true; } return b !== 0;
  }
  function vedHjul() { if (C.iSpil && !tavle && !introF) bygger.nu ? drejByg() : skiftVaaben(); }
  // Escape slipper musen, før siden selv får tasten. Så åbner pausen her, og tasten bagefter må ikke lukke den igen.
  let tabtT = -1e9; function vedTabt() { tabtT = performance.now(); if (!C.iSpil || tavle || introF || slutVist) return; if (bygger.nu) bygger.stop(); else aabn('pause'); }
  // Kun den, der spiller med mus, får musen fanget igen, når en tavle lukkes.
  let medMus = false; addEventListener('pointerdown', e => { if (medMus !== (e.pointerType === 'mouse')) R.classList.toggle('mus', medMus = !medMus); }, true);
  function fangIgen() { if (medMus && C.iSpil && !tavle && !introF && !slutVist && !touch.naegtet) touch.fang(); }
  function vedTast(kode) {
    if (kode === 'Escape' && performance.now() - tabtT < 300) return true;
    if (introF) { if (['Escape', 'Enter', 'Space'].includes(kode)) introSlut(); return true; }
    if (tavle) { if (kode === 'Escape') { luk(); return true; } return false; } if (!C.iSpil) return false;
    const f = { KeyE: () => brug(), KeyF: () => C.kald('lys'), KeyQ: skiftVaaben, KeyH: () => C.kald('hurtigHel'), KeyI: () => aabn('saek'), KeyM: () => aabn('kort'), KeyX: () => { if (D.REDSKAB[C.M.S.p.vaaben]?.slags === 'fjern') laas.knap(); }, KeyC: () => C.M.gor.rul && rul(), KeyJ: () => aabn('mission'), Escape: () => bygger.nu ? bygger.stop() : aabn('pause'), KeyR: () => bygger.nu ? drejByg() : C.kald('evne'), KeyB: () => C.M.S.p.red.includes('lur') && C.kald('lur'), Digit1: knapper['.gv-spis'], Digit2: () => C.kald('hurtigHel'), Enter: () => bygger.nu && saetNed() }[kode]; if (f) { f(); return true; } return false;
  }

  // ---------- byggeri ----------
  function startByg(k) { luk(); hudT = 1; bygger.start(k); }
  function saetNed() { const a = bygger.saet(); hudT = 1; if (a) C.kald('saet', ...a); }
  function drejByg() { bygger.drej(); hudT = 1; klik(); }

  // ---------- tavler ----------
  function aabn(n, arg = {}) { hold(false); touch.slipAlt(); touch.frigiv(); bygger.stop(); klik(); const foer = tavle; tavle = n; Object.assign(T, { arg, fane: arg.fane || null, valgt: null, antal: null, sikker: null, gem: null, kopi: false, orden: null }); if (n !== foer && !(foer === 'kald' && n === 'ven')) T.fejl = ''; if (n === 'fisk') GOER.kast(); if (n === 'kort') kortSe = null; tegnTavle(true); if (foer !== n) { sidst.delete(E.slor); const k = E.slor.querySelector('.gv-krop'); if (k) k.scrollTop = 0; } }
  function luk() { if (!tavle) return; tavle = null; vis_(E.slor, false); E.slor.innerHTML = ''; tegnForside(); fangIgen(); }
  C.tegnTavle = tegnTavle; C.tegnForside = tegnForside;
  function tegnTavle(ny) {
    if (!tavle) return; if (peger && !ny) { venteTegn = true; return; } const t = TAVLE[tavle]?.(); if (!t) return luk(); vis_(E.slor, true);
    let b = E.slor.firstElementChild; if (!b || b.dataset.n !== tavle) { E.slor.innerHTML = `<section class="gv-tavle" role="dialog" aria-modal="true" data-n="${tavle}" tabindex="-1"><header class="gv-top"><h2></h2><span class="rv"></span><button class="x" data-h="luk" data-a="[]" aria-label="Close">${svg('kryds')}</button></header><nav class="gv-faner" hidden></nav><div class="${t.kort ? 'gv-kortflade' : 'gv-krop'}">${t.kort ? '<canvas></canvas><div class="zz"><button data-h="zoom" data-a="[1.5]" aria-label="Zoom in">+</button><button data-h="zoom" data-a="[0.667]" aria-label="Zoom out">−</button></div>' : ''}</div><footer class="gv-bund" hidden></footer></section>`; b = E.slor.firstElementChild; b.classList.toggle('lav', !!t.lav); if (t.kort) kortTouch(b.children[2]); b.focus({ preventScroll: true }); }
    const [top, faner, krop, bund] = b.children; html(top.children[0], t.titel); html(top.children[1], t.rav ? svg('rav') + `<span class="tal">${C.meta.rav}</span>` : '');
    vis_(faner, t.faner?.length > 1); if (t.faner) html(faner, t.faner.map(([k, n]) => `<button class="${k === t.fane ? 'til' : ''}" data-h="fane" data-a='["${k}"]' aria-pressed="${k === t.fane}">${n}</button>`).join(''));
    if (!t.kort) { const f = doc.activeElement, sf = krop.contains(f) ? f.dataset.s || f.dataset.h + f.dataset.a : null, skriv = f?.tagName === 'INPUT' && krop.contains(f); const sel = skriv && f.type === 'text' ? [f.selectionStart, f.selectionEnd] : null; if (html(krop, t.krop) && sf) { const n = [...krop.querySelectorAll('[data-s],[data-h]')].find(e => (e.dataset.s || e.dataset.h + e.dataset.a) === sf); n?.focus({ preventScroll: true }); if (sel) try { n.setSelectionRange(...sel); } catch {} } }
    vis_(bund, !!t.bund); { const s = bund.contains(doc.activeElement) && doc.activeElement.dataset.s; if (html(bund, t.bund || '') && s) bund.querySelector(`[data-s=${s}]`)?.focus({ preventScroll: true }); }
  }
  Object.assign(GOER, { luk, foelg: id => { mis.foelg(id); luk(); }, spor: i => spor.skift(i), visSpor() { const s = spor.steder[0]; aabn('kort'); if (s) kortSe = { x: s.x, z: s.z, m: 2.2 }; }, visKort() { const s = mis.sted; aabn('kort'); if (s) kortSe = { x: s.x, z: s.z, m: 2.2 }; }, fane: f => { T.fane = f; T.valgt = T.antal = null; E.slor.querySelector('.gv-krop').scrollTop = 0; }, zoom: z => { if (kortSe) kortSe.m = cl(kortSe.m * z, .35, 6); } });
  R.addEventListener('click', e => { const b = e.target.closest?.('[data-h]'); if (!b || b.disabled || !R.contains(b)) { if (e.target === E.slor && tavle !== 'alter') luk(); return; } const f = GOER[b.dataset.h]; if (!f) return; if (b.dataset.h !== 'luk') klik(); T.sikker = null; peger = false; f(...JSON.parse(b.dataset.a || '[]')); tegnTavle(); });
  R.addEventListener('input', e => { const k = e.target.dataset?.s; if (!k) return; const v = e.target.type === 'range' ? +e.target.value : e.target.value; if (k === 'antal') { T.antal = v; const b = e.target.parentElement; b.querySelector('.vn').textContent = v; b.children[0].disabled = v <= 1; b.children[2].disabled = v >= +e.target.max; return; } if (k === 'kode') { T.kode = e.target.value = v.toUpperCase().replace(/[^A-Z0-9]/g, ''); return; } if (k === 'gemUd') return; if (k === 'gem' || k === 'laas') { (T.gem ||= { ind: '', kode: '' })[k === 'gem' ? 'ind' : 'kode'] = v; return; } C.indstil(k, v); });
  R.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.s) { e.target.blur(); if (e.target.dataset.s === 'kode') { GOER.deltag(); tegnTavle(true); } const g = { gem: 'hentGem', laas: 'laasOp' }[e.target.dataset.s]; if (g) { T.sikker = null; GOER[g](); tegnTavle(true); } } });
  E.slor.addEventListener('pointerdown', () => { peger = true; }); const slipP = () => setTimeout(() => { peger = false; if (venteTegn) { venteTegn = false; tegnTavle(); } }, 60); addEventListener('pointerup', slipP); addEventListener('pointercancel', slipP);

  function kortTouch(fl) {
    const f = new Map(); fl.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; f.set(e.pointerId, [e.clientX, e.clientY]); fl.setPointerCapture(e.pointerId); });
    fl.addEventListener('pointermove', e => { const p = f.get(e.pointerId); if (!p || !kortSe) return; const n = [e.clientX, e.clientY]; if (f.size === 1) { kortSe.x -= (n[0] - p[0]) / kortSe.m; kortSe.z -= (n[1] - p[1]) / kortSe.m; } else { const a = [...f.entries()].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(p[0] - a[0], p[1] - a[1]), d1 = Math.hypot(n[0] - a[0], n[1] - a[1]); if (d0 > 10) kortSe.m = cl(kortSe.m * d1 / d0, .35, 6); } kortSe.x = cl(kortSe.x, -320, 320); kortSe.z = cl(kortSe.z, -320, 320); f.set(e.pointerId, n); });
    for (const t of ['pointerup', 'pointercancel']) fl.addEventListener(t, e => f.delete(e.pointerId));
  }
  const kort = lavKort({ D, V });

  // ---------- størrelse og placering ----------
  function placer() {
    const b = R.clientWidth || innerWidth, h = R.clientHeight || innerHeight, m = Math.min(b, h); ts = m < 500 ? cl(m / 390, .84, 1.08) : m < 900 ? 1.2 : 1.3; ks = (m < 500 ? cl(m / 390, .84, 1.06) : 1.22) * C.ind.knap; if (b > h && h < 500) ks = Math.min(ks, Math.max(.8, (h - 122) / 250)); // lave skærme: hold handlingsknappen fri af målerne
    R.style.setProperty('--s', ts); R.style.setProperty('--k', ks); R.style.setProperty('--H', h + 'px'); R.style.setProperty('--W', b + 'px'); R.classList.toggle('venstre', C.ind.venstre);
    const side = C.ind.venstre ? 'left' : 'right', ind = C.ind.venstre ? 'var(--v)' : 'var(--h)', st = (el, x, y, d) => { el.style.left = el.style.right = ''; el.style[side] = `calc(${ind} + ${x * ks}px)`; el.style.bottom = `calc(var(--b) + ${y * ks}px)`; el.style.width = el.style.height = d * ks + 'px'; el.style.translate = `${C.ind.venstre ? -50 : 50}% 50%`; };
    st(E.angrib, 50, 50, 92); st(E.lys, 30, 138, 54); st(E.vaaben, 114, 112, 58); st(E.rul, 134, 34, 58); st(E.hel, 190, 30, 50); st(E.laas, 64, 186, 50); st(E.spis, 120, 180, 52); st(E.evne, 184, 86, 56); st(E.lur, 168, 150, 50);
    E.brug.style.left = E.brug.style.right = ''; E.brug.style[side] = ind; E.brug.style.bottom = `calc(var(--b) + ${214 * ks}px)`;
  }
  const ro = new ResizeObserver(placer); ro.observe(R); placer();
  // iOS: ingen lup, ingen zoom, ingen sidevis rulning, mens man spiller
  const stop = e => e.preventDefault(); for (const t of ['touchstart', 'touchmove']) E.hud.addEventListener(t, stop, { passive: false }); for (const t of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu']) R.addEventListener(t, e => { if (!e.target.closest?.('input,textarea')) stop(e); }, { passive: false });

  // ---------- beskeder ----------
  const BLIV = 3200;
  function besked(m, slem) { m = String(m ?? ''); if (!m) return; for (const p of E.besk.children) if (p.textContent === m && !p.classList.contains('ud')) { p.dataset.til = performance.now() + BLIV; return; } const p = doc.createElement('p'); p.textContent = m; if (slem) p.className = 'slem'; p.dataset.til = performance.now() + BLIV + m.length * 18; E.besk.append(p); const l = [...E.besk.children]; if (l.length > 3) l[0].remove(); }
  function faa(k, n) { let d = [...E.faa.children].find(x => x.dataset.k === k && !x.classList.contains('ud')); if (d) d.dataset.n = +d.dataset.n + n; else { d = doc.createElement('div'); d.className = 'skygge'; d.dataset.k = k; d.dataset.n = n; E.faa.append(d); if (E.faa.children.length > 4) E.faa.firstChild.remove(); } d.innerHTML = `${ikon(D, k)}<span>+${d.dataset.n} ${tav.navn(k)}</span>`; d.dataset.til = performance.now() + 2200; }
  setInterval(() => { const t = performance.now(); for (const l of [E.besk, E.faa]) for (const p of [...l.children]) { if (t > +p.dataset.til + 450) p.remove(); else if (t > +p.dataset.til) p.classList.add('ud'); } }, 150);

  const DAG = D.HJUL ? 'hak' : 'dag';
  function daggry(e) {
    const S = C.M.S, d = doc.createElement('div'); d.className = 'gv-dag'; const til = S.dag, fra = til - (e.sp || 1), sidste = D.MAAL - til;
    d.innerHTML = `<div class="hj" style="--fra:${hjulVinkel(D.MAAL, fra) + 180}deg;--til:${hjulVinkel(D.MAAL, til) + 180}deg">${hjul(D.MAAL, til, 12)}</div><h2>${D.HJUL ? `${til} of ${D.MAAL}` : `Day ${til}`}</h2><p>${D.HJUL ? `The night is over. The Winter Wheel turned ${e.sp || 1} ${(e.sp || 1) === 1 ? 'notch' : 'notches'}.` : `${e.sp > 1 ? e.sp + ' days have passed. ' : ''}${sidste > 0 ? sidste + ' days left.' : ''}`}</p>${Object.keys(e.res || {}).length ? `<div class="r">${Object.entries(e.res).map(([k, n]) => `<span>${ikon(D, k)}+${n}</span>`).join('')}</div>` : ''}`;
    E.hud.append(d); setTimeout(() => d.remove(), 5100);
  }
  function intro(linjer, efter) {
    if (!linjer?.length || C.ind.setIntro) return efter?.(); C.indstil('setIntro', true); const d = doc.createElement('div'); d.className = 'gv-intro'; d.innerHTML = linjer.map((l, i) => `<p style="animation-delay:${.2 + i * 1.7}s">${esc(l)}</p>`).join('') + '<button class="kp to videre">Light the fire</button>'; R.append(d);
    introF = () => { d.remove(); introF = null; efter?.(); fangIgen(); }; d.addEventListener('click', introSlut); d.querySelector('button').focus();
  }
  function introSlut() { introF?.(); }
  function slut(o) {
    R.querySelectorAll('.gv-slut').forEach(e => e.remove()); slutVist = !!o; if (!o) return; R.querySelector('.gv-dag')?.remove(); E.trin.hidden = true; for (const p of [...E.besk.children]) p.remove(); luk(); touch.slipAlt(); touch.frigiv(); bygger.stop(); const d = doc.createElement('div'); d.className = 'gv-slut' + (o.sejr ? ' sejr' : ''); const kn = (t, h, k = '') => `<button class="kp ${k}" data-h="${h}" data-a="[]">${t}</button>`, S = C.M?.S, sted = S ? D.HJUL ? `The wheel reached ${S.dag} of ${D.MAAL}. You survived ${S.naetter} ${S.naetter === 1 ? 'night' : 'nights'}.` : `You reached day ${S.dag}.` : '';
    const TX = D.TEKST?.doed, nk = String(o.kilde || '').toLowerCase(), noegle = TX && (Object.keys(TX).find(k => k === nk || nk.startsWith(k) || (D.DYR[k]?.n || '').toLowerCase() === nk) || (/raider|captain|røver/.test(nk) ? 'roever' : 'andet'));
    d.innerHTML = o.sejr ? `<h2>The sun turns</h2>${(D.TEKST?.sejr || ['You kept the fire alive all winter.']).map(l => `<p>${esc(l)}</p>`).join('')}<p><b>${sted}</b></p><div class="gv-kn" style="justify-content:center">${kn('Stay by the fire', 'videre')}${kn('Start screen', 'hjem', 'to')}</div>`
      : `<h2>The fire went out</h2><p>${esc(TX ? TX[noegle] : `You were taken by ${o.kilde || 'the dark'}.`)}</p><p><b>${sted}</b></p>${o.rav ? `<p style="display:flex;gap:6px;align-items:center">${svg('rav')}<b>+${o.rav} amber</b></p>` : ''}<div class="gv-kn" style="justify-content:center">${C.net.vaert === false ? '' : kn('Try again', 'igen')}${kn('Start screen', 'hjem', 'to')}</div>`; R.append(d);
  }

  // ---------- hver frame ----------
  function tegn(M, dt, o = {}) {
    if (!M) return;
    C.M = M; if (o.yaw !== undefined) yaw = o.yaw; if (o.pitch !== undefined) pitch = o.pitch; const S = M.S, P = S.p, ande = (S.spillere || o.venner || []).filter(p => p.id !== M.mig && !p.vaek); C.sammen = !!ande.length || C.net.vaert === false; touch.opdater(); if (!C.iSpil) return; const nede = P.nede > 0, ude = !!P.ude;
    if (touch.vilSlaa() && P.cd <= 0 && !tavle && !bygger.nu && !nede && !ude) { touch.slog(); const s = laas.skud(); if (s) C.kald('angrib', ...s); }
    laas.opdater(M, dt, yaw, o.skaerm, !bygger.nu && !S.slut);
    varsel.opdater(M, dt, yaw, !tavle && !nede && !ude && !S.slut);
    if (bygger.nu) bygger.opdater(M, yaw, pitch); const byg = bygger.nu;
    const roligt = !!tavle || nede || ude || !!S.slut || slutVist || !!byg || !!R.querySelector('.gv-dag'); mis.tegn(M, dt, yaw, o.skaerm, roligt); spor.tegn(M, dt, yaw, o.skaerm, roligt, mis.punkt);
    // Målere, knapper og kort følger med ti gange i sekundet. Kun stik, hug, byggeri og missionens pil skal med i hver frame.
    hudT += dt; if (hudT < .1 && tavle !== 'fisk' && tavle !== 'kort') return; dt = hudT; hudT = 0;
    // midten: hjul, døgn og bål
    if (gl(E.hjul, 'hak', S.dag)) { E.hjul.innerHTML ||= ''; const foer = E.hjul.firstElementChild, a = hjulVinkel(D.MAAL, S.dag), g = foer?.style.transform || `rotate(${a}deg)`; E.hjul.innerHTML = hjul(D.MAAL, S.dag, 34, .58); const n = E.hjul.firstElementChild; n.style.transform = g; n.getBoundingClientRect(); n.style.transform = `rotate(${a}deg)`; tekst(E.dag, String(S.dag)); E.dag.setAttribute('aria-label', D.HJUL ? `Notch ${S.dag} of ${D.MAAL}` : 'Day ' + S.dag); }
    kl(R, 'nat', S.nat); bred(E.doegn, S.finale && D.SOLHVERV ? 1 - S.finale.t / D.SOLHVERV.laengde : 1 - S.tid / (S.nat ? D.TID.nat : D.TID.dag)); const mx = D.BAAL.maks(S.baal.niveau), ir = S.baal.b / mx; bred(E.ildb, ir); tekst(E.nv, S.baal.b > 0 ? String(S.baal.niveau) : 'Out'); kl(E.ild, 'lav', S.baal.b < 20); kl(E.ild, 'ude', S.baal.b <= 0);
    const af = Math.hypot(P.x, P.z); if (P.zone !== 'dyb' && af > 16) { const v = Math.round((yaw - Math.atan2(-P.x, -P.z)) * 57.3 / 6) * 6; html(E.vej, `<span style="display:inline-block;transform:rotate(${v}deg)">${svg('pil_op', 'inherit')}</span> ${Math.round(af / 5) * 5} m`); } else html(E.vej, '');
    // venstre: liv og behov
    const h = P.hp / P.maks; bred(E.hpn, h); bred(E.hpe, h); tekst(E.hpt, Math.ceil(P.hp) + (P.mod > 0 ? ' +' + Math.ceil(P.mod) : '')); kl(E.hp, 'lavt', h < .3 && !nede); for (const k of ['sult', 'ud', 'varme']) { const el = E[k + '_'] ||= q('.gv-sm .' + k); bred(E[k + 'b'] ||= el.querySelector('i'), P[k] / 100); kl(el, 'lavt', P[k] < 22); }
    const gn = S.gnister ?? P.gnist, br = []; if (gn !== undefined) br.push(`<span aria-label="${gn} sparks">${svg('gnist', '#f2c14e')}${gn}</span>`); if (P.gloed > 0) br.push(`<span class="tal" style="color:#ffb469">${svg('flamme')}Ember ${Math.ceil(P.gloed)}</span>`); if (S.vejr !== 'klart' && D.VEJR[S.vejr]) br.push(`<span>${D.VEJR[S.vejr].n}</span>`); if (P.buff > 0) br.push('<span>Strong</span>'); html(E.gn, br.join(''));
    html(E.ven, ande.slice(0, 3).map(p => `<div class="${p.nede > 0 ? 'nede' : ''}"><span>${esc(p.navn)}</span>${p.nede > 0 ? `<b class="tal">${Math.ceil(p.nede)} s</b>` : p.ude ? '<b>Out</b>' : `<div class="spor"><i style="transform:scaleX(${cl(p.hp / p.maks, 0, 1).toFixed(2)})"></i></div>`}</div>`).join(''));
    klar(E.vig, cl(Math.max(P.ramt || 0, h < .25 ? .35 + Math.sin(performance.now() / 260) * .12 : 0), 0, 1)); klar(E.kold, P.varme < 55 ? (55 - P.varme) / 55 : 0);
    // højre: knapper
    const kamp = !byg && !nede && !ude; for (const e of [E.angrib, E.lys]) vis_(e, kamp); const vb = vaabenListe(P), nx = vb[(vb.indexOf(P.vaaben) + 1) % vb.length], W = D.REDSKAB[P.vaaben]; html(E.angrib.firstElementChild, ikon(D, P.vaaben)); E.angrib.firstElementChild.style.cssText ||= 'display:contents'; const am = W?.am; vis_(E.angrib.lastElementChild, !!am); if (am) tekst(E.angrib.lastElementChild, String(P.taske[am] || 0));
    vis_(E.vaaben, kamp && vb.length > 1); if (vb.length > 1) html(E.vaaben.firstElementChild, ikon(D, nx)); E.vaaben.firstElementChild.style.cssText ||= 'display:contents'; kl(E.lys, 'til', P.lys); ring(E.lys, P.lygte / 100);
    const med = P.taske.forbinding ? 'forbinding' : P.taske.salve ? 'salve' : null; vis_(E.hel, kamp && !!med && h < .8); if (med) { html(E.hel.firstElementChild, ikon(D, med)); E.hel.firstElementChild.style.cssText ||= 'display:contents'; tekst(E.hel.lastElementChild, String(P.taske[med])); }
    const mad = P.sult < 60 ? bedsteMad() : null; vis_(E.spis, kamp && !!mad); if (mad) { html(E.spis.firstElementChild, ikon(D, mad)); E.spis.firstElementChild.style.cssText ||= 'display:contents'; tekst(E.spis.lastElementChild, String(P.taske[mad])); }
    const ev = D.KLASSER[P.klasse]?.evne; vis_(E.evne, kamp && !!ev && !!M.gor.evne); if (ev) { ring(E.evne, 1 - (P.evneCd || 0) / ev.cd); kl(E.evne, 'fast', P.evneCd > 0); if (gl(E.evne, 'al', ev.n)) E.evne.setAttribute('aria-label', ev.n); } const lur = P.red.includes('lur') && M.gor.lur; vis_(E.lur, kamp && !!lur); if (lur) ring(E.lur, 1 - (P.lurCd || 0) / D.REDSKAB.lur.cd);
    const fj = W?.slags === 'fjern'; vis_(E.laas, kamp && fj); if (fj) { const til = laas.id !== null; kl(E.laas, 'til', til); kl(E.laas, 'fast', !til && !laas.klar()); if (gl(E.laas, 'al', til)) E.laas.setAttribute('aria-label', til ? 'Let go of target' : 'Lock on'); }
    vis_(E.rul, kamp && !!M.gor.rul); if (M.gor.rul) { const r = D.SPILLER.rul || {}; ring(E.rul, 1 - (P.rulCd || 0) / (r.pause || 1)); kl(E.rul, 'fast', P.ud < (r.ud || 0)); }
    const n = kamp && !tavle ? M.naer() : null; vis_(E.br, !!n); if (n) { const ik = n.t === 'saml' && D.TING[n.q?.k] ? ikon(D, n.q.k) : svg(KONTEKST[n.t] || 'haand'); const ho = n.hold && P.loefter > 0 ? `background:linear-gradient(90deg,#9cc05a ${Math.round(P.loefter * 100)}%,#f2c14e 0)` : ''; html(E.br, `${ik}<span>${esc(n.hold ? 'Hold: ' + n.m : n.m)}</span>`); if (gl(E.br, 'ho', ho)) E.br.style.cssText = ho; } else if (holder) hold(false);
    kl(R, 'traek', touch.naegtet);
    varsel.kors(M, kamp && !tavle && !slutVist && !introF && laas.id === null, !!n);
    // farer, der skal mærkes i fingrene
    let lyt = null; const nok = S.dyr.find(m => m.k === 'noekken' && (!m.maal || m.maal === P.id) && Math.hypot(m.x - P.x, m.z - P.z) < (D.SKYGGER?.noekken?.r || 26)); const ravn = !D.SKYGGER && S.dyr.find(m => m.k === 'natravn' && m.st !== 'jag' && m.op !== undefined);
    if (ravn) lyt = ['Stand still', ravn.op / 100]; else if (P.goer && P.goer.k !== 'sagn' && !holder) lyt = [P.goer.m + '. Stand still.', P.goer.t / P.goer.maks]; else if (P.uro > 12) lyt = [P.uro > 60 ? 'The ground rumbles. Tread softly.' : 'Tread softly', P.uro / 100]; else if (nok && D.SKYGGER) { const v = yaw - Math.atan2(nok.x - P.x, nok.z - P.z), rel = Math.atan2(Math.sin(v), Math.cos(v)); lyt = [`The music pulls you ${Math.abs(rel) < .8 ? 'forward' : Math.abs(rel) > 2.3 ? 'backward' : rel > 0 ? 'to the right' : 'to the left'}`, null]; }
    vis_(E.lyt, !!lyt && !tavle && !nede); if (lyt) { tekst(E.lyt.children[1], lyt[0]); vis_(E.lyt.children[2], lyt[1] !== null); if (lyt[1] !== null) { bred(E.lyt.children[2].firstChild, lyt[1]); kl(E.lyt, 'fare', !P.goer && lyt[1] > .6); } }
    const f = (S.spillere || []).map(p => p.goer).find(g => g?.k === 'sagn'), sg = f && D.SAGN?.find(s => s.id === f.id); vis_(E.sagn, !!sg); if (sg) { tekst(E.sagn.firstChild, sg.t); bred(E.sagn.lastChild.firstChild, f.t / f.maks); }
    vis_(E.byg, !!byg); kl(R, 'bygger', !!byg); if (byg) { const t = bygger.tekst(M); kl(q('.gv-byg .ja'), 'nej', !byg.ok); html(E.bygt, `<b>${esc(t.n)} <span class="tal">${t.antal}</span></b>${t.grund ? `<span class="gr">${esc(t.grund)}</span>` : t.tip ? `<span>${esc(t.tip)}</span>` : ''}`); }
    vis_(E.nede, (nede || ude) && !S.slut && !slutVist); if (nede || ude) { if (tavle && tavle !== 'pause' && tavle !== 'valg') luk(); R.querySelector('.gv-dag')?.remove(); tekst(E.nede.children[0], ude ? 'You’re out until dawn' : 'You’re down'); tekst(E.nede.children[1], nede ? String(Math.ceil(P.nede)) : ''); tekst(E.nede.children[2], ude ? 'Your friend is keeping the fire. You wake when the sun comes up.' : ande.some(p => p.goer?.k === 'loeft' && p.goer.id === P.id) ? 'Hang on. Your friend is helping you up.' : ande.length ? 'Your friend can help you up. Shout!' : 'Hang on.'); }
    bred(E.fuld, M.fyldt() / M.plads()); 
    // tavler og kort tegnes sjældnere
    if (tavle) { if (tavle === 'fisk') { const s = T.sp, foer = s.trin; s.t -= dt; if (s.trin === 'vent' && s.t <= 0) { s.trin = 'bid'; s.t = .75 + .22 * ((M.bedst('stang')?.trin || 1) - 1); lydNu('klik'); } else if (s.trin === 'bid' && s.t <= 0) { s.trin = 'nej'; C.kald('fisk', false); } if (foer !== s.trin) { peger = false; tegnTavle(); } }
      if (tavle === 'kort') { const fl = E.slor.querySelector('.gv-kortflade'), b = fl.clientWidth, hh = fl.clientHeight; if (b) { kortSe ||= { x: P.zone === 'dyb' ? 0 : P.x * .5, z: P.zone === 'dyb' ? 0 : P.z * .5, m: cl(Math.min(b, hh) / (M.raekke() * 2.15), .35, 6) }; kort.stort(fl.firstChild, b, hh, M, kortSe, ande, mis.sted, spor.steder); } }
      else if ((tegnT -= dt) <= 0) { tegnT = .25; if (!doc.activeElement?.matches('.gv-indsaet input')) tegnTavle(); }
      if (hpFoer !== null && P.hp < hpFoer - 2) { const b = E.slor.firstElementChild; if (b) { b.classList.remove('ramt'); void b.offsetWidth; b.classList.add('ramt'); } }
    } else { const b = E.mini.clientWidth; if (b) kort.lille(E.mini, b, M, yaw, ande, mis.sted, spor.steder); } hpFoer = P.hp;
    if (S.slut && !slutVist) slut({ kilde: S.slut, rav: vedSlut?.rav });
  }
  function haendelser(ev) {
    for (const e of ev || []) { if (e.kun && C.M && e.kun !== C.M.mig) continue;
      if (e.t === 'mission') mis.faerdig(e); else if (e.t === 'besked') besked(e.m, e.slem); else if (e.t === 'faa') faa(e.k, e.n); else if (e.t === 'daggry') { if (C.M && C.iSpil) daggry(e); } else if (e.t === 'doed') { vedSlut = e; slut(e); } else if (e.t === 'brev') besked('An old letter: ' + e.tekst); else if (e.t === 'sejr') slut({ sejr: 1 });
      else if (e.t === 'bagfra') varsel.bagfra(e);
      else if (e.t === 'undveg') { E.rul.querySelector('.undv')?.remove(); const u = doc.createElement('span'); u.className = 'undv'; u.textContent = 'Dodged'; u.addEventListener('animationend', () => u.remove()); E.rul.append(u); }
      else if (e.t === 'gnist') besked(D.TEKST?.gnist ? D.TEKST.gnist.replace('{}', e.tilbage ?? C.M?.S.gnister ?? 0) : `You wake by the fire. Sparks left: ${e.tilbage}`); }
  }

  // ---------- skærme ----------
  function tegnForside() { if (!C.iSpil) html(E.start, sta.forside()); }
  function vis(s) {
    C.iSpil = s === 'spil'; hudT = 1; if (C.iSpil) { slutVist = false; vedSlut = null; hpFoer = null; sidst.delete(E.hjul); E.hjul.innerHTML = ''; } else { bygger.stop(); laas.slip(); varsel.ryd(); hold(false); touch.frigiv(); }
    R.querySelectorAll('.gv-slut,.gv-dag').forEach(e => e.remove()); slutVist = false; luk(); touch.slipAlt(); E.hud.hidden = !C.iSpil; sidst.delete(E.hud); E.start.hidden = C.iSpil; E.start.classList.toggle('klar', !forsidebillede); E.trin.hidden = true; sidst.delete(E.start); tegnForside(); placer();
  }
  if (!C.ind.navn && opt.opt?.navn) C.ind.navn = opt.opt.navn;
  vis('start'); queueMicrotask(tilOpt);

  return ud = {
    ind: touch.ind, kig: touch.kig, tegn, haendelser, vis, aabn, luk, besked, rod: R,
    // Stikket omsat til verdensretning: giv det direkte til M.bevaeg / M.trin
    retning(y = yaw) { touch.opdater(); const { x, y: ned, loeb } = touch.ind, f = -ned; if (tavle || introF) return { x: 0, z: 0, loeb: false, a: y }; const s = Math.sin(y), c = Math.cos(y); return { x: s * f - c * x, z: c * f + s * x, loeb, a: y }; },
    netstatus(n) { const foer = C.net.tilstand; C.net = { ...C.net, ...n, fejl: n.fejl || '' }; if (n.tilstand === 'alene') { C.net.kode = null; C.net.vaert = undefined; } if (n.tilstand === 'afbrudt' && foer !== 'afbrudt') besked(n.fejl || 'You lost the connection to your friend', 1); tegnTavle(); },
    spor, get byg() { return bygger.nu; }, get laas() { return laas.id; }, frigivMus: () => touch.frigiv(), get pause() { return !C.sammen && (tavle === 'pause' || tavle === 'valg' || tavle === 'hjaelp' || tavle === 'ven' || !!introF); }, get aaben() { return tavle; }, get indstillinger() { return { ...C.ind }; },
    tilMenu() { vis('start'); }, menuOpdater(o) { if (o && 'gemt' in o) start.saetGemt?.(o.gemt); tegnForside(); if (!C.iSpil) tegnTavle(); },
    saetMeta(m) { C.meta = m; tegnForside(); tegnTavle(); },
    fjern() { touch.fjern(); ro.disconnect(); removeEventListener('pointerup', slipP); removeEventListener('pointercancel', slipP); R.remove(); },
  };
}
