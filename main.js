// Samler motor, grafik, lyd, menuer og co-op. Ingen spilregler her.
import { bygVerden, nytSpil, motor, nyMeta, dagensOpgaver, anvendMeta, klasseNiveau } from './sim.js';
import * as D from './data.js';
import { lavView } from './grafik/view.js';
import { lavLyd } from './lyd/lyd.js';
import { lavUI } from './ui/ui.js';
import { missioner } from './design/missioner.js';
import { vaert, deltag as netDeltag, nyKode } from './net.js';
import { platform } from './platform.js';
import { pak, pakUd } from './gemkode.js';

const lager = { hent(k) { try { return JSON.parse(localStorage.getItem('gv.' + k)); } catch { return null; } }, gem(k, v) { try { localStorage.setItem('gv.' + k, JSON.stringify(v)); } catch { /* privat browsing */ } }, slet(k) { try { localStorage.removeItem('gv.' + k); } catch { /* */ } } };
const iDag = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const meta = Object.assign(nyMeta(), lager.hent('meta')); meta.t = meta.t || 0; dagensOpgaver(meta, iDag());
let nk = lager.hent('nk'); if (!/^[a-z0-9]{10}$/.test(nk || '')) { nk = Array.from({ length: 10 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]).join(''); lager.gem('nk', nk); }
const opt = Object.assign({ flot: true, lyd: true, navn: '' }, lager.hent('opt'));

const cv = document.getElementById('spil'), rod = document.getElementById('ui'), kerne = { M: null, v: null, net: null, gaest: false, W: null };
const lyd = lavLyd(); let sidste = 0, gemT = 0, gemt = lager.hent('spil'), skyDoc = null, skyT = 0;
if (gemt && gemt.S?.v !== 3) gemt = null;

// ---------- gem ----------
const gemMeta = () => { meta.t = Date.now(); lager.gem('meta', meta); };
function gemSpil(nu) {
  const M = kerne.M; if (!M || kerne.gaest) return; if (M.S.slut) { gemt = null; lager.slet('spil'); } else { gemt = { t: Date.now(), S: { ...M.S, dyr: M.S.dyr.filter(m => m.tam), togtNu: false, gaester: null, met: [] } }; gemt = JSON.parse(JSON.stringify(gemt)); lager.gem('spil', gemt); }
  gemMeta(); if (nu || Date.now() - skyT > 60000) gemSky();
}
function gemSky() { if (!skyDoc) return; skyT = Date.now(); skyDoc.gem({ meta: JSON.stringify(meta), spil: gemt ? JSON.stringify(gemt) : '', t: Date.now() }).catch(() => {}); }
async function hentSky() {
  try {
    const sky = await platform.sky(); if (!sky) return; const { data: d, usikker } = await sky.hent(); if (usikker) return;
    if (d) { const m = JSON.parse(d.meta || 'null'), g = d.spil ? JSON.parse(d.spil) : null; if (m && (m.t || 0) > meta.t) { Object.assign(meta, m); dagensOpgaver(meta, iDag()); lager.gem('meta', meta); } if (!kerne.M && (d.t || 0) > (gemt?.t || 0)) { gemt = g?.S?.v === 3 ? g : null; if (gemt) lager.gem('spil', gemt); else lager.slet('spil'); } ui.menuOpdater?.(); }
    skyDoc = sky;
  } catch { /* spillet virker uden */ }
}
// Flyt et gemt spil til en anden adresse som tekst. Det, der lå her før, gemmes i 'spilFoer'.
async function eksporterGem() { if (!kerne.gaest) gemSpil(true); return pak({ v: 1, meta, gemt }); }
async function importerGem(tekst) {
  const d = await pakUd(tekst), m = d?.meta, g = d?.gemt; if (d?.v !== 1 || !m || typeof m !== 'object' || !Array.isArray(m.ejet)) throw new Error('That is not a Hold the Ember save');
  if (g && (g.S?.v !== 3 || !Array.isArray(g.S.spillere) || !Object.hasOwn(D.KLASSER, g.S.spillere[0]?.klasse))) throw new Error('This save is from another version of the game');
  if (kerne.M) afslut(); lager.gem('spilFoer', { gemt, meta }); for (const k in meta) delete meta[k]; Object.assign(meta, nyMeta(), m); meta.ejet = [...new Set(['vandrer', ...m.ejet.filter(k => Object.hasOwn(D.KLASSER, k))])]; dagensOpgaver(meta, iDag());
  gemt = g ? { ...g, t: Date.now() } : null; if (gemt) lager.gem('spil', gemt); else lager.slet('spil'); gemMeta(); gemSky(); ui.menuOpdater?.(); return start.harGemt();
}

// ---------- start og stop ----------
// Missionerne regnes ud på hver enhed ud fra den fælles tilstand. Listen gemmes et halvt sekund, og en ny færdig mission bliver til en hændelse.
let mis = [], misT = 0, misFoer = null;
function misTrin(M, dt) { if ((misT -= dt) > 0) return; misT = .5; mis = missioner(M) || []; const nu = new Set(mis.filter(q => q.faerdig).map(q => q.id)); if (misFoer) for (const q of mis) if (q.faerdig && !misFoer.has(q.id)) M.ev.push({ t: 'mission', id: q.id, n: q.navn }); misFoer = nu; }
function tag(M, gaest) { mis = []; misT = 0; misFoer = null; M.missioner = () => mis; kerne.M = M; kerne.gaest = gaest; if (!kerne.v || kerne.W.seed !== M.W.seed) { if (kerne.v) { location.reload(); return; } kerne.W = M.W; kerne.v = lavView(cv, M.W, { grafik: opt.grafik || 'auto' }); } kerne.v.rystelser = opt.rystelser !== false; kerne.v.nulstil?.(); kerne.v.synk(M.S); const p = M.S.p; kerne.v.st.yaw = p.zone === 'over' && Math.hypot(p.x, p.z) < 12 ? Math.atan2(-p.x, -p.z) : p.a; kerne.v.st.pitch = 0; /* start med blikket på bålet */ document.body.classList.add('i-spil'); }
const FROE = 20261227; // samme kort hver gang, så skoven kan læres udenad
function husk(navn) { if (navn) { opt.navn = navn; lager.gem('opt', opt); } }
function begynd({ klasse = 'vandrer', navn = '' } = {}, gammel, lobby) {
  lyd.start(); husk(navn); if (kerne.net) forladRum(); if (!meta.ejet.includes(klasse)) klasse = 'vandrer';
  const S = gammel && gemt ? JSON.parse(JSON.stringify(gemt.S)) : nytSpil(klasse, meta, FROE, navn || 'Warden', 'v'); S.spillere.forEach((p, i) => { p.vaek = i > 0; if (!i && navn) p.navn = navn; p.flyv = 0; }); if (!S.spillere.some(p => !p.vaek && !p.ude)) S.spillere[0].ude = false;
  tag(motor(S, kerne.W || bygVerden(S.seed)), false); if (!gammel) gemSpil(true); kerne.lobby = !!lobby; if (!lobby) ui.vis('spil');
}
// Værten venter på forsiden med koden. Skoven står stille, til bålet tændes, eller vennen er kommet ind.
function taend() { if (!kerne.lobby) return; kerne.lobby = false; if (kerne.M) ui.vis('spil'); }
async function rum(kode, vaert) { try { return await platform.rum(kode, { vaert }); } catch (e) { if (e?.code === 'utilgaengelig') ui.netstatus?.({ tilstand: 'utilgaengelig' }); throw e; } }
async function nytRum() { for (let i = 0; ; i++) { const kode = nyKode(); try { return [kode, await rum(kode, true)]; } catch (e) { if (e?.code !== 'optaget' || i > 3) throw e; } } }
async function opretRum(o = {}) {
  lyd.start(); husk(o.navn); if (kerne.net?.kode && !kerne.gaest) return kerne.net.kode; const [kode, r] = await nytRum(); if (o.slags !== 'nu' || !kerne.M || kerne.gaest) begynd(o, o.slags === 'gemt', true);
  const n = vaert(r, kerne.M, { onVenner: venner => { if (venner.length && kerne.lobby) setTimeout(taend, 1500); ui.netstatus?.({ tilstand: venner.length ? 'forbundet' : 'venter', kode, vaert: true, venner }); } }); kerne.net = { ...n, kode }; ui.netstatus?.({ tilstand: 'venter', kode, vaert: true, venner: [] }); return kode;
}
async function deltag(kode, { navn = opt.navn, klasse = 'vandrer' } = {}) {
  lyd.start(); if (!/^[a-z0-9]{5}$/i.test(String(kode).trim())) throw new Error('The code has 5 characters'); kode = String(kode).trim().toUpperCase(); if (navn) { opt.navn = navn; lager.gem('opt', opt); } gemSpil(true); ui.netstatus?.({ tilstand: 'venter', kode, vaert: false, venner: [] });
  const r = await rum(kode, false), g = await netDeltag(r, { nk, navn: navn || 'Guest', klasse, lv: klasseNiveau(meta, klasse) }, { onSlut: fejl => { kerne.net = null; kerne.M = null; document.body.classList.remove('i-spil'); ui.netstatus?.({ tilstand: 'afbrudt', fejl }); ui.vis('start'); }, onStille: s => { if (s !== kerne.stille) { kerne.stille = s; ui.netstatus?.({ tilstand: s ? 'venter' : 'forbundet', kode, vaert: false, venner: [{ id: 'v', navn: g?.vaert?.() }], fejl: s ? 'Waiting for the host …' : undefined }); } } });
  kerne.net = { ...g, kode }; tag(g.M, true); ui.vis('spil'); ui.netstatus?.({ tilstand: 'forbundet', kode, vaert: false, venner: [{ id: 'v', navn: g.vaert() }] }); return true;
}
function forladRum() { const n = kerne.net; kerne.net = null; n?.stop(); if (kerne.lobby) { kerne.lobby = false; kerne.M = null; document.body.classList.remove('i-spil'); } if (kerne.gaest) { kerne.M = null; kerne.gaest = false; document.body.classList.remove('i-spil'); } ui.netstatus?.({ tilstand: 'alene' }); }
function afslut() { if (kerne.net) forladRum(); gemSpil(true); kerne.M = null; document.body.classList.remove('i-spil'); lyd.tavs?.(); ui.vis('start'); }
const start = { harGemt: () => gemt ? { dag: gemt.S.dag, naetter: gemt.S.naetter, klasse: gemt.S.spillere[0].klasse } : null, nyt: o => begynd(o, false), fortsaet: o => begynd(o, true), sammen: o => { if (!kerne.M) begynd(o, o?.slags === 'gemt'); else if (kerne.lobby) taend(); else ui.vis('spil'); }, opretRum, deltag, forladRum, afslut, eksporterGem, importerGem, laasOp: async kode => { if (snyd) return true; if (await platform.laasOp(kode) !== true) return false; await hentSnyd(); return true; }, gemMeta: m => { if (m && m !== meta) Object.assign(meta, m); gemMeta(); gemSky(); } };

function handling(navn, ...a) {
  const M = kerne.M; if (!M || !Object.hasOwn(M.gor, navn)) return; const P = M.S.p;
  if (navn === 'angrib' && a[0] === undefined) a[0] = kerne.v.st.yaw;
  if (navn === 'rul') { const i = ui.ind, y = kerne.v.st.yaw, fx = Math.sin(y), fz = Math.cos(y), m = ui.laas != null && M.S.dyr.find(q => q.id === ui.laas); a = [a[0] ?? (Math.hypot(i.x, i.y) > .15 ? Math.atan2(-i.y * fx - i.x * fz, -i.y * fz + i.x * fx) : m ? Math.atan2(P.x - m.x, P.z - m.z) : P.a)]; }
  return M.gor[navn](...a);
}
function koeb(klasse) { const k = D.KLASSER[klasse]; if (!k || meta.ejet.includes(klasse) || meta.rav < k.pris) return false; meta.rav -= k.pris; meta.ejet.push(klasse); gemMeta(); gemSky(); return true; }
function indstil(o) { const foerG = opt.grafik || 'auto'; Object.assign(opt, o); lager.gem('opt', opt); const g = opt.grafik || 'auto'; if (g !== foerG) kerne.v?.grafik?.(g); if (kerne.v) kerne.v.rystelser = opt.rystelser !== false; } // hvert kald starter målingen af farten forfra

const ui = lavUI({ rod, meta, opt, platform: platform.navn, handling, start, lyd, koeb, indstil, klasseNiveau: k => klasseNiveau(meta, k), D });
lyd.forbered?.(() => {});

// ---------- testmenu, kun for spillets ejer ----------
let snyd = null;
const foer = {
  har: () => !!lager.hent('foer'), meta: () => { gemMeta(); gemSky(); },
  gem() { if (!lager.hent('foer')) { gemSpil(true); lager.gem('foer', { gemt, meta }); } },
  hent() { const f = lager.hent('foer'); if (!f) return; if (kerne.net) forladRum(); kerne.M = null; document.body.classList.remove('i-spil'); lyd.tavs?.(); for (const k in meta) delete meta[k]; Object.assign(meta, nyMeta(), f.meta); dagensOpgaver(meta, iDag()); gemt = f.gemt; if (gemt) lager.gem('spil', gemt); else lager.slet('spil'); lager.slet('foer'); gemMeta(); gemSky(); ui.vis('start'); ui.menuOpdater?.(); },
};
const hentSnyd = async () => { snyd ||= (await import('./snyd.js')).lavSnyd({ kerne, meta, ui, foer }); };
(async () => { try { if (await platform.ejer() === true) await hentSnyd(); } catch (e) { console.warn('testmenu', e); } })();

// en fejl i en enkelt figur eller lyd må ikke stoppe spillet; hver fejl skrives én gang
const set = new Set(), forsoeg = (navn, f) => { try { f(); } catch (e) { const n = navn + ': ' + e.message; if (!set.has(n)) { set.add(n); console.error(n, e.stack); } } };
function ramme(t) {
  requestAnimationFrame(ramme); let dt = Math.min(.1, (t - sidste) / 1000 || 0); sidste = t; const M = kerne.M, v = kerne.v; document.body.classList.toggle('paa-forside', (!M || !!kerne.lobby) && !ui.aaben); if (kerne.lobby && M) kerne.net?.trin(dt); if (!M || !v || kerne.lobby) { lyd.opdater?.(dt, {}); ui.tegn?.(null, dt, {}); snyd?.tegn(); return; }
  const S = M.S, k = ui.kig(), st = v.st, i = ui.ind; st.yaw -= k.dx * .0052; st.pitch = Math.max(-1.3, Math.min(1.3, st.pitch + k.dy * .0052));
  const fx = Math.sin(st.yaw), fz = Math.cos(st.yaw), ind = { x: -i.y * fx - i.x * fz, z: -i.y * fz + i.x * fx, loeb: i.loeb, a: st.yaw, se: true, maal: ui.laas ?? null }, still = ui.pause && !(kerne.net && (kerne.gaest || M.S.spillere.filter(p => !p.vaek).length > 1));
  if (!still) { if (kerne.gaest) M_gaest(dt, ind); else for (let r = dt; r > 0; r -= .05) M.trin(Math.min(r, .05), ind); }
  if (!kerne.gaest) kerne.net?.trin(dt); // også på pause, så vennen kan komme ind, mens værten kigger på koden
  if (!kerne.M) return; forsoeg('missioner', () => misTrin(M, dt)); let e = M.ev.splice(0).filter(e => !e.kun || e.kun === M.mig); for (const x of [...e]) if (x.t === 'meta') { e.push(...anvendMeta(meta, x, M.mig)); gemT = Math.min(gemT, 3); } e = e.filter(x => x.t !== 'meta');
  for (const x of e) { forsoeg('grafik', () => v.ev(x)); if (x.t === 'daggry' || x.t === 'doed' || x.t === 'sejr') gemT = 0; if (x.t === 'zone' && S.p.zone === 'dyb') { st.yaw = 0; st.pitch = 0; } } forsoeg('lyd', () => lyd.haendelser?.(e)); ui.haendelser(e);
  const b = ui.byg; if (b) v.visSpoegelse(b.k, b.x, b.z, b.a, b.ok, M.gitter); else v.visSpoegelse(null);
  // under .09, så grafikken også skruer ned for sig selv på en meget langsom telefon
  forsoeg('grafik', () => v.tegn(S, M, still ? 0 : Math.min(dt, .089))); forsoeg('lyd', () => lyd.opdater?.(dt, { S, M, yaw: st.yaw })); ui.tegn(M, dt, { yaw: st.yaw, pitch: st.pitch, skaerm: v.skaerm, venner: S.spillere.filter(p => p.id !== M.mig && !p.vaek).map(({ id, navn, x, z, hp, maks, nede }) => ({ id, navn, x, z, hp, maks, nede })) });
  forsoeg('testmenu', () => snyd?.tegn());
  if ((gemT -= dt) <= 0) { gemT = 20; gemSpil(); }
}
const M_gaest = (dt, ind) => kerne.net?.trin(dt, ind);
addEventListener('pagehide', () => gemSpil(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) { gemSpil(true); lyd.stop?.(); } else lyd.start(); });
addEventListener('webglcontextlost', e => e.preventDefault(), true);
hentSky(); requestAnimationFrame(ramme); globalThis.__gv = { kerne, meta, handling, ui, D, start };
document.getElementById('indlaes')?.remove();
