// Byggeri: hvor den næste bygning havner. Gitter, greb i hegn og kollision afgøres af motoren i M.byggeplads(), så værten og visningen altid er enige.
// Man bygger dér, hvor man kigger på jorden. Et hegn griber fat i den nærmeste frie ende. Når det er sat, drejer blikket hen til den næste plads, så en række bygges ved at trykke Place flere gange.
const OEJE = 1.62, NAER = 2, FJERN = 6, RAEKKE = 7.6, HALV = Math.PI / 2; // øjenhøjde, nærmeste og fjerneste sigte og hvor langt væk man kan bygge (m), kvart omgang
const HEGN = ['mur', 'port']; // fylder samme plads i en række. Efter en port flytter blikket sig ikke, for man skal sjældent bruge to.
const diff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export function lavByg({ D, lyd }) {
  let b = null;
  const laengde = M => M.gitter * 2; // et hegn dækker to felter
  const naeste = (M, ende, r) => ({ x: ende.x + Math.cos(r) * laengde(M) / 2, z: ende.z - Math.sin(r) * laengde(M) / 2, a: r });
  const antal = (M, k) => M.S.p.taske['byg:' + k] || 0;

  // Find den ende, der skal bygges videre fra, og den første retning med plads: ligeud, så hjørnerne.
  function kaed(M, s, foer) {
    // Retningen r peger mod (cos r, -sin r), altså kompasretning r + 90 grader. En ende uden nabohegn går først, så den ende, man kigger mod.
    const l = laengde(M) / 2, optaget = r => M.S.bygget.some(q => HEGN.includes(q.k) && Math.hypot(q.x - s.x, q.z - s.z) > .3 && [0, Math.PI].some(v => Math.hypot(q.x + Math.cos(q.a + v) * l - s.x - Math.cos(r) * l, q.z - Math.sin(q.a + v) * l - s.z + Math.sin(r) * l) < .4));
    const point = r => (optaget(r) ? 10 : 0) + Math.abs(diff(r + HALV, b.yaw)), ender = foer ? [foer.r] : [s.a, s.a + Math.PI].sort((p, q) => point(p) - point(q));
    for (const r of ender) { const ende = { x: s.x + Math.cos(r) * l, z: s.z - Math.sin(r) * l }; for (const sving of [0, 1, -1]) { const n = naeste(M, ende, r + sving * HALV); if (M.byggeplads('mur', n.x, n.z, n.a).ok) return { ende, fra: r, sving, r: r + sving * HALV }; } }
    return null;
  }

  // Den plads for enden af et hegn, der ligger nærmest det, man kigger på. tvang: kun den retning, Turn har valgt.
  function magnet(M, x, z, r, tvang) {
    let v = null, vd = r; const l = laengde(M) / 2;
    for (const s of M.S.bygget) if (HEGN.includes(s.k) && Math.hypot(s.x - x, s.z - z) < 7) for (const e of [s.a, s.a + Math.PI]) {
      const ende = { x: s.x + Math.cos(e) * l, z: s.z - Math.sin(e) * l };
      for (const sving of [0, 1, -1]) { const n = naeste(M, ende, e + sving * HALV); if (tvang !== null && Math.abs(Math.sin(n.a - tvang)) > .1) continue; let d = Math.hypot(n.x - x, n.z - z); if (Math.hypot(n.x - b.x, n.z - b.z) < .1) d -= .3; if (d < vd && (n.p = M.byggeplads(b.k, n.x, n.z, n.a)).ok && Math.hypot(n.p.x - n.x, n.p.z - n.z) < .4) { v = n; vd = d; } } // den, der allerede er valgt, holder lidt fast
    }
    return v;
  }

  return {
    get nu() { return b; },
    start(k) { b = { k, a: 0, x: 0, z: 0, ok: false, grund: '', drej: 0, tvang: null, sidstA: null, r: null, hen: null, vis: false, vent: null }; },
    stop() { b = null; },
    drej() { if (!b) return; if (HEGN.includes(b.k)) { b.tvang = b.a + HALV; b.vis = true; } else b.drej += HALV / 2; },
    kiggede() { if (b) b.hen = null; },
    // Så meget skal blikket flyttes for at vise den næste plads i et hegn (rad), eller null når spilleren selv styrer
    sigt(P) { if (!b?.hen) return null; const dx = b.hen.x - P.x, dz = b.hen.z - P.z, a = diff(Math.atan2(dx, dz), b.yaw), p = Math.atan2(OEJE, Math.max(2, Math.hypot(dx, dz))) - b.pitch; if (Math.abs(a) < .04 && Math.abs(p) < .04) b.hen = null; return { a, p }; },
    opdater(M, yaw, pitch) {
      const P = M.S.p, k = b.k, hegn = HEGN.includes(k); if (P.nede || P.ude || P.zone === 'dyb') return this.stop(); b.yaw = yaw; b.pitch = pitch;
      if (b.vent) { // værten har sat den, når den står i S.bygget
        const s = M.S.bygget.find(q => q.k === k && Math.hypot(q.x - b.vent.x, q.z - b.vent.z) < .3);
        if (s) { const r = b.vent.r; b.vent = null; if (!antal(M, k)) return this.stop(); if (hegn) { b.sidstA = s.a; b.tvang = null; } if (k === 'mur') { const n = kaed(M, s, r === null ? null : { r }); b.hen = n && naeste(M, n.ende, n.r); } } else if (performance.now() > b.vent.til) b.vent = null;
      }
      if (!antal(M, k) && !b.vent) return this.stop();
      const d = pitch > .05 ? Math.max(NAER, Math.min(FJERN, OEJE / Math.tan(pitch))) : FJERN, x = P.x + Math.sin(yaw) * d, z = P.z + Math.cos(yaw) * d;
      const a = hegn ? b.tvang ?? b.sidstA ?? yaw : yaw + b.drej; let p = M.byggeplads(k, x, z, a), m = null;
      if (hegn && !p.bytter) { m = magnet(M, x, z, b.tvang === null ? 1.7 : 3.4, b.tvang) || !p.ok && magnet(M, x, z, 2.6, b.tvang) || null; if (m) p = m.p; }
      b.r = m ? m.a : null; b.x = p.x; b.z = p.z; b.a = p.a; b.ok = p.ok; b.bytter = !!p.bytter; b.grund = p.grund || ''; if (b.vis) { b.vis = false; b.hen = { x: p.x, z: p.z }; }
      if (Math.hypot(p.x - P.x, p.z - P.z) > RAEKKE) { b.ok = false; b.grund = 'Walk closer'; }
    },
    // Giver det, der skal sendes til motoren, eller null når pladsen ikke er fri.
    saet() { if (!b || b.vent) return null; if (!b.ok) { lyd('fejl'); return null; } b.vent = { x: b.x, z: b.z, r: b.r, til: performance.now() + 1500 }; return [b.k, b.x, b.z, b.a]; },
    tekst(M) { return b ? { n: D.BYG[b.k].n, antal: antal(M, b.k), grund: b.ok ? '' : b.grund || 'No room here', tip: b.ok && b.bytter ? 'Replaces the fence' : '' } : null; },
  };
}
