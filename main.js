// Samler regler, grafik, lyd og skærm. Ingen spilregler her.
import * as D from './data.js';
import { kampVerden, nyRunde, kampmotor } from './kamp.js';
import { lavView } from './grafik/view.js';
import { lavLyd } from './lyd/lyd.js';
import { SVAERHED } from './design/kamp.js';
import { lavKampUI } from './ui/ui-kamp.js';

const FROE = 20261227, cv = document.getElementById('spil'), rod = document.getElementById('ui');
const hent = () => { try { return JSON.parse(localStorage.getItem('sidstegloed.opt')) || {}; } catch { return {}; } }, opt = { lyd: true, grafik: 'auto', ...hent() }; if (!SVAERHED[opt.svaer]) opt.svaer = 'let'; // før stod der et tal
const gemOpt = () => { try { localStorage.setItem('sidstegloed.opt', JSON.stringify(opt)); } catch { /* privat browsing */ } };
const lyd = lavLyd(); let W = null, v = null, M = null, sidste = 0;

function handling(navn, ...a) {
  if (!M || !Object.hasOwn(M.gor, navn)) return; const yaw = v.st.yaw;
  if (navn === 'angrib') a = [yaw]; if (navn === 'rul') { const i = ui.ind, fx = Math.sin(yaw), fz = Math.cos(yaw); a = [Math.hypot(i.x, i.y) > .15 ? Math.atan2(-i.y * fx - i.x * fz, -i.y * fz + i.x * fx) : yaw + Math.PI]; } return M.gor[navn](...a);
}
const start = {
  nyt() {
    lyd.start(); lyd.saet?.(opt.lyd !== false); W ||= kampVerden(FROE); const S = nyRunde({ navn: opt.navn || 'Warden', seed: FROE, svaer: opt.svaer }, W); M = kampmotor(S, W, 'p0'); try { v ||= lavView(cv, W, { grafik: opt.grafik || 'auto' }); } catch (e) { M = null; throw e; }
    v.nulstil(); v.synk(S); v.st.yaw = S.p.a; v.st.pitch = 0; document.body.classList.add('i-spil'); ui.begynd(M);
  },
  afslut() { M = null; lyd.tavs?.(); document.body.classList.remove('i-spil'); ui.visStart(); },
  spolFrem() { if (!M || !M.S.p.ude) return; for (let i = 0; i < 400000 && !M.S.slut; i++) { M.trin(.05); M.ev.length = 0; } },
  grafik: g => v?.grafik?.(g),
};
const ui = lavKampUI({ rod, opt, gemOpt, start, handling, lyd, D }); lyd.forbered?.(() => {}); ui.visStart();

const set = new Set(), forsoeg = (navn, f) => { try { f(); } catch (e) { const n = navn + ': ' + e.message; if (!set.has(n)) { set.add(n); console.error(n, e.stack); } } }; // en fejl i en figur eller lyd må ikke stoppe spillet
function lydTilstand(S, p) { // lyden kender ét bål og én trussel: det nærmeste bål og den nærmeste modstander, man kan se
  let n = null, nd = 1e9; for (const q of S.spillere) if (q.baal && q.baal.b > 0) { const d = Math.hypot(q.baal.x - p.x, q.baal.z - p.z); if (d < nd) { nd = d; n = q.baal; } } S.baal = n || { b: 0, niveau: 1, x: 0, z: 0 };
  S.trussel = 0; if (!p.ude && !p.nede) for (const q of M.staar()) if (q !== p && M.ser(q)) S.trussel = Math.max(S.trussel, .95 - Math.hypot(q.x - p.x, q.z - p.z) / 24);
}
function ramme(t) {
  requestAnimationFrame(ramme); const dt = Math.min(.1, (t - sidste) / 1000 || 0); sidste = t; ui.opdater(); if (!M || !v) { lyd.opdater?.(dt, {}); return; }
  const S = M.S, k = ui.kig(), st = v.st, i = ui.ind; st.yaw -= k.dx * .0052; st.pitch = Math.max(-1.3, Math.min(1.3, st.pitch + k.dy * .0052));
  const fx = Math.sin(st.yaw), fz = Math.cos(st.yaw), ind = { x: -i.y * fx - i.x * fz, z: -i.y * fz + i.x * fx, loeb: i.loeb, a: st.yaw }, stille = ui.pause || S.slut || ui.laver && M.SV.pause; // på Easy står tiden stille, mens man vælger, hvad man vil lave
  if (!stille) for (let r = dt; r > 0; r -= .05) M.trin(Math.min(r, .05), ind); const e = M.ev.splice(0).filter(e => !e.kun || e.kun === M.mig), p = S.p; for (const x of e) if (x.t === 'zone') st.yaw = p.baal ? Math.atan2(p.x - p.baal.x, p.z - p.baal.z) : st.yaw;
  lydTilstand(S, p); for (const x of e) forsoeg('grafik', () => v.ev(x)); forsoeg('lyd', () => lyd.haendelser?.(e)); ui.haendelser(e); forsoeg('grafik', () => v.tegn(S, M, stille ? 0 : Math.min(dt, .089))); forsoeg('lyd', () => lyd.opdater?.(dt, { S, M, yaw: st.yaw })); forsoeg('skærm', () => ui.tegn(M, dt, { yaw: st.yaw, v }));
}
document.addEventListener('visibilitychange', () => { if (document.hidden) lyd.stop?.(); else if (M) lyd.start(); }); addEventListener('webglcontextlost', e => e.preventDefault(), true);
requestAnimationFrame(ramme); globalThis.__sg = { get M() { return M; }, get v() { return v; }, handling, start, ui, opt, ramme }; document.getElementById('indlaes')?.remove();
