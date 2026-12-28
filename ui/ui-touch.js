// Touch, mus og tastatur. Venstre tommel går, højre tommel ser sig om. Hver finger følges for sig.
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
const VENT = 500, RAD = .0052, TOUCH = 1.1, MUS = .42, STROEG = 42; // ms efter eget kig, main.js' rad pr. pixel, fart for finger og mus, px før et strøg skifter mål

export function lavTouch({ felt, pind, knop, angreb, kan, venstre, skala, foelsom, musFart, vendY, autoLoeb, sigt, vedKig, vedTast, vedMus, vedHjul, vedFang, vedTabt, maal, vedStroeg, vedTryk }) {
  const ind = { x: 0, y: 0, loeb: false, angrib: false }, k = { dx: 0, dy: 0 }, fingre = new Map(), taster = new Set();
  let gaa = null, laast = false, hvil = 0, hvilY = 0, sidstKig = 0, latch = 0;
  const R = () => 54 * skala();

  function placer(x, y) { pind.style.transform = `translate(${x}px,${y}px)`; }
  function hvile() { gaa = null; ind.x = ind.y = 0; laast = false; pind.classList.remove('aktiv', 'loeb'); pind.style.transform = ''; knop.style.transform = ''; }
  function stik(f) {
    let dx = f.x - f.ox, dy = f.y - f.oy, d = Math.hypot(dx, dy); const r = R();
    // Foden følger med, hvis tommelen glider langt væk, så man aldrig mister grebet.
    if (d > r * 1.75) { const m = d - r * 1.75; f.ox += dx / d * m; f.oy += dy / d * m; dx = f.x - f.ox; dy = f.y - f.oy; d = r * 1.75; placer(f.ox, f.oy); }
    const n = Math.min(1, d / r), doed = .14;
    if (n < doed) { ind.x = ind.y = 0; } else { const s = (n - doed) / (1 - doed) / d; ind.x = dx * s; ind.y = dy * s; }
    // Løb ved at skubbe ud over kanten. Slippes først et stykke inde igen, så det ikke flimrer.
    laast = laast ? d > r * 1.02 : d > r * 1.28;
    const q = Math.min(d, r * 1.15) / (d || 1); knop.style.transform = `translate(${dx * q}px,${dy * q}px)`; pind.classList.toggle('loeb', laast);
  }
  function ned(e, rolle) {
    if (!kan()) return; const f = { id: e.pointerId, rolle, x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), mus: e.pointerType === 'mouse' };
    if (rolle === 'gaa') { if (gaa) return; gaa = f; pind.classList.add('aktiv'); placer(f.x, f.y); }
    fingre.set(e.pointerId, f); if (rolle === 'angrib') { latch = performance.now(); hug(); } try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
  }
  felt.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') { if (fanget() || e.button) return; if (kan()) fang(); return ned(e, 'kig'); }
    const b = felt.clientWidth, h = felt.clientHeight, halv = b * (b > h ? .46 : .5), side = venstre() ? e.clientX > b - halv : e.clientX < halv;
    ned(e, side && !gaa && e.clientY > h * .24 ? 'gaa' : 'kig');
  });
  angreb.addEventListener('pointerdown', e => ned(e, 'angrib'));
  // Når et mål er låst, skifter et strøg til næste mål i den retning. Er der ikke et, slipper låsen, så man kan kigge væk.
  let strog = 0, strogT = 0, strogHvil = 0;
  function kigge(dx, dy, graense, skifter) {
    const nu = performance.now(); k.dy += dy; if (dy) hvilY = nu + 500;
    if (maal() === null) { k.dx += dx; return; } if (!skifter) return;
    if (nu < strogHvil) { strogHvil = Math.max(strogHvil, nu + 90); return; } if (nu - strogT > 260 || strog * dx < 0) strog = 0; strogT = nu; strog += dx; // ét skift pr. strøg
    if (Math.abs(strog) > graense) { strog = 0; strogHvil = nu + 260; vedStroeg(dx > 0); }
  }
  const flyt = e => {
    const f = fingre.get(e.pointerId); if (!f || fanget()) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY;
    if (f.rolle === 'gaa') stik(f); else { const g = foelsom() * TOUCH; kigge(dx * g, dy * g, STROEG, f.rolle === 'kig'); }
  };
  const op = e => {
    const f = fingre.get(e.pointerId); if (!f) return; fingre.delete(e.pointerId); if (f === gaa) hvile();
    if (e.type === 'pointerup' && f.rolle !== 'angrib' && performance.now() - f.t < 260 && Math.hypot(e.clientX - f.sx, e.clientY - f.sy) < 12) { if (!f.mus) vedTryk(e.clientX, e.clientY); else if (naegtet && !fanget()) musKnap(0, true), musKnap(0, false); }
    if (f.rolle === 'angrib') hug();
  };
  for (const el of [felt, angreb]) { el.addEventListener('pointermove', flyt); el.addEventListener('pointerup', op); el.addEventListener('pointercancel', op); el.addEventListener('lostpointercapture', op); }

  // ---------- mus ----------
  // Et klik i verden fanger musen. I en ramme, der ikke må fange den, trækker man i stedet, og et kort klik slår.
  let musNed = false, naegtet = false, egen = false, tabt = 0;
  const fanget = () => document.pointerLockElement === felt;
  function fang() {
    if (!felt.requestPointerLock) { naegtet = true; return; }
    try { const r = felt.requestPointerLock(); r?.then?.(() => { naegtet = false; }, e => { if (e?.name !== 'AbortError' && performance.now() - tabt > 1600) naegtet = true; }); } catch { naegtet = true; }
  }
  function frigiv() { musNed = false; hug(); if (fanget()) { egen = true; document.exitPointerLock(); } }
  function musKnap(b, ned) { if (vedMus(b, ned)) return; if (b === 0) { musNed = ned; if (ned) latch = performance.now(); hug(); } }
  const laasSkift = () => { if (fanget()) { egen = false; naegtet = false; k.dx = k.dy = 0; fingre.clear(); hvile(); } else { musNed = false; hug(); const selv = egen; egen = false; tabt = performance.now(); if (!selv) vedTabt(); } vedFang(fanget()); };
  const laasFejl = () => { if (performance.now() - tabt > 1600) naegtet = true; };
  const musFlyt = e => { if (!fanget() || !kan()) return; const dx = e.movementX || 0, dy = e.movementY || 0; if (Math.abs(dx) > 400 || Math.abs(dy) > 400) return; const g = MUS * musFart(); kigge(dx * g, dy * g, STROEG * 1.6, true); }; // Chrome kan sende et enkelt stort hop
  const musTryk = e => { if (!fanget()) { if (e.button === 2 && e.target === felt && kan()) vedMus(2, true); return; } if (!kan()) return; e.preventDefault(); musKnap(e.button, true); };
  const musSlip = e => { if (e.button === 0 && musNed) musKnap(0, false); };
  document.addEventListener('pointerlockchange', laasSkift); document.addEventListener('pointerlockerror', laasFejl); document.addEventListener('mousemove', musFlyt); document.addEventListener('mousedown', musTryk); document.addEventListener('mouseup', musSlip);
  let hjulT = 0; felt.addEventListener('wheel', e => { e.preventDefault(); if (!kan() || Math.abs(e.deltaY) < 4 || performance.now() - hjulT < 220) return; hjulT = performance.now(); vedHjul(e.deltaY > 0); }, { passive: false });

  // Et kort tryk skal altid give et slag, også når fingeren er væk igen, før næste billede tegnes.
  function hug() { const f = [...fingre.values()].some(q => q.rolle === 'angrib'); ind.angrib = f || musNed || taster.has('Space'); angreb.classList.toggle('nede', f || musNed); }

  function slipAlt() { fingre.clear(); taster.clear(); hvile(); musNed = false; latch = 0; hug(); ind.loeb = false; }
  const skriver = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '');
  const tast = e => { if (skriver(e) || e.metaKey || e.ctrlKey || e.altKey) return; if (!e.repeat && vedTast(e.code, e)) { e.preventDefault(); return; } if (!kan()) return; if (/^(Arrow|Space|Shift|Key[WASD])/.test(e.code)) { taster.add(e.code); if (e.code === 'Space') { latch = performance.now(); hug(); e.preventDefault(); } } };
  const slip = e => { taster.delete(e.code); if (e.code === 'Space') hug(); };
  addEventListener('keydown', tast); addEventListener('keyup', slip); addEventListener('blur', slipAlt);
  const skjult = () => document.hidden && slipAlt(); document.addEventListener('visibilitychange', skjult);

  return {
    ind, slipAlt, fang, frigiv, get fanget() { return fanget(); }, get naegtet() { return naegtet; },
    // Vil spilleren slå nu? Et kort tryk huskes i 0,4 sekund, så det ikke går tabt mellem to slag.
    vilSlaa() { return ind.angrib || latch > 0 && performance.now() - latch < 400; }, slog() { latch = 0; },
    opdater() {
      const t = (...n) => n.some(q => taster.has(q)) ? 1 : 0;
      if (!gaa) { let x = t('KeyD', 'ArrowRight') - t('KeyA', 'ArrowLeft'), y = t('KeyS', 'ArrowDown') - t('KeyW', 'ArrowUp'); const d = Math.hypot(x, y) || 1; ind.x = x / d; ind.y = y / d; }
      const vil = Math.hypot(ind.x, ind.y); ind.loeb = vil > .1 && (laast || !!t('ShiftLeft', 'ShiftRight') || autoLoeb() && vil > .95);
    },
    // Hvor meget blikket skal flyttes, i pixels. Kun en lås eller den næste plads i et hegn drejer det af sig selv.
    kig() {
      const nu = performance.now(), dt = Math.min(.1, (nu - sidstKig) / 1000); sidstKig = nu; const r = { dx: k.dx, dy: k.dy * (vendY() ? -1 : 1) }; if (k.dx || k.dy) { hvil = nu + VENT; vedKig(); } k.dx = k.dy = 0;
      const m = maal(), h = m || (nu > hvil ? sigt() : null); if (!h || !kan()) return r; const trin = (v, f, mx) => cl(v * f, -mx, mx) * dt / RAD; // h.a: rad til venstre, h.p: rad nedad
      if (Math.abs(h.a) > .003) r.dx -= trin(h.a, m ? 8 : 5, m ? 5 : 2.6); if (h.p !== null && nu > hvilY && Math.abs(h.p) > .004) r.dy += trin(h.p, m ? 6 : 4, 2.4); return r;
    },
    fjern() { removeEventListener('keydown', tast); removeEventListener('keyup', slip); removeEventListener('blur', slipAlt); document.removeEventListener('visibilitychange', skjult); document.removeEventListener('pointerlockchange', laasSkift); document.removeEventListener('pointerlockerror', laasFejl); document.removeEventListener('mousemove', musFlyt); document.removeEventListener('mousedown', musTryk); document.removeEventListener('mouseup', musSlip); },
  };
}
