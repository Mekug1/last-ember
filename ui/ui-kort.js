// Minikort og stort kort. Landet tegnes én gang på et lille laerred og genbruges.
const RAD = 320, N = 256;
const JORD = { skov: [52, 84, 64], frost: [186, 208, 214], aske: [92, 70, 72], sump: [88, 100, 58] };

export function lavKort({ D, V }) {
  let bund = null, froe_ = null;
  function lav(W) {
    const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + .5) / N * 2 * RAD - RAD, z = (j + .5) / N * 2 * RAD - RAD, r = Math.hypot(x, z), o = (j * N + i) * 4; if (r > RAD - 2) continue;
      const q = JORD[V.land(x, z)] || JORD.skov, l = 1 + (((i * 7 + j * 13) % 5) - 2) * .018; im.data[o] = q[0] * l; im.data[o + 1] = q[1] * l; im.data[o + 2] = q[2] * l; im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0); const m = N / 2 / RAD, p = v => (v + RAD) * m;
    g.fillStyle = 'rgba(16,33,31,.34)'; for (const t of W.traeer) { g.beginPath(); g.arc(p(t.x), p(t.z), 1.1, 0, 7); g.fill(); }
    for (const s of V.SOEER) { g.fillStyle = '#2f6d80'; g.beginPath(); g.arc(p(s.x), p(s.z), s.r * m, 0, 7); g.fill(); g.strokeStyle = 'rgba(230,240,236,.45)'; g.lineWidth = .7; g.stroke(); }
    return c;
  }
  const hent = W => { if (froe_ !== W) { bund = lav(W); froe_ = W; } return bund; };

  // Alle mærker, der må vises. Fjender er aldrig med: mørket skal være utrygt.
  function maerker(M) {
    const S = M.S, r = M.raekke(), u = [], ad = (x, z, i, n, f, altid) => { if (altid || Math.hypot(x, z) < r) u.push({ x, z, i, n, f }); };
    D.VAGTER.forEach((v, i) => { const g = S.vagter[i]; if (g.st === 0) ad(v.x, v.z, 'rune', g.ryddet ? v.n + '’s barrow is clear' : 'Barrow', '#d9ddd2'); else if (g.st === 1) ad(g.x, g.z, 'rune', v.n, '#ff9a4a', 1); });
    for (const k in D.HANDEL) if (k !== 'natmand' && D.HANDEL[k].x !== undefined) ad(D.HANDEL[k].x, D.HANDEL[k].z, 'kasse', D.HANDEL[k].n, '#f2c14e'); if (S.maren) ad(S.maren.x, S.maren.z, 'kasse', D.HANDEL.maren?.n, '#f2c14e');
    const told = D.ROEVERE?.toldsten; if (told && 'told' in S) ad(told.x, told.z, 'rune', 'Toll Stone', '#c9bfa6');
    V.DYBPORT.forEach(p => ad(p.x, p.z, 'pil_op', 'The Underbarrow', '#a9a0c8')); ad(V.BORG.x, V.BORG.z, 'taarn', 'Raiders’ Hold', '#e2586a');
    M.W.hytter.forEach(h => ad(h.x, h.z, 'hus', '', '#cdb48c')); for (const b of S.bygget) if (b.k === 'varde') ad(b.x, b.z, 'varde', 'Waystone', '#ffb469', 1);
    if (S.gaester && !S.gaester.tom) ad(S.gaester.x, S.gaester.z, 'gnist', 'Starship', '#7ff0e0', 1);
    for (const t of S.tabt) u.push({ x: t.x, z: t.z, i: 'saek', n: 'Your lost pack', f: '#ffd98a' });
    return u;
  }
  function pilePaa(g, x, y, a, s, f) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = f; g.strokeStyle = '#10211f'; g.lineWidth = s * .22; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * .75, s * .8); g.lineTo(0, s * .4); g.lineTo(-s * .75, s * .8); g.closePath(); g.stroke(); g.fill(); g.restore(); }
  // Missionens mål: en guldrude, som intet andet på kortet ligner.
  function rude(g, x, y, s, f = '#ffd34d', kerne = '#7a3a10') { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = f; g.strokeStyle = '#10211f'; g.lineWidth = 2.5; g.beginPath(); g.rect(-s * .72, -s * .72, s * 1.44, s * 1.44); g.stroke(); g.fill(); g.fillStyle = kerne; g.fillRect(-s * .24, -s * .24, s * .48, s * .48); g.restore(); }
  function laerred(c, b, h) { const d = Math.min(devicePixelRatio || 1, 2.5), w = Math.round(b * d), q = Math.round(h * d); if (c.width !== w || c.height !== q) { c.width = w; c.height = q; } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, b, h); return g; }
  // Mulmet: alt uden for bålets rækkevidde er sort.
  function mulm(g, r, m) { g.beginPath(); g.rect(-9999, -9999, 19998, 19998); const n = 72; for (let i = 0; i <= n; i++) { const a = -i / n * Math.PI * 2, q = (r + Math.sin(a * 9) * 4 + Math.sin(a * 17) * 2) * m; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } g.fillStyle = 'rgba(9,18,20,.86)'; g.fill('evenodd'); }

  return {
    lille(c, b, M, yaw, venner, maal, blaa = []) {
      const g = laerred(c, b, b), P = M.S.p, ra = b / 2, m = ra / 46, co = Math.cos(yaw), si = Math.sin(yaw), til = (x, z) => { const dx = x - P.x, dz = z - P.z; return [ra + (-dx * co + dz * si) * m, ra - (dx * si + dz * co) * m]; };
      g.save(); g.beginPath(); g.arc(ra, ra, ra - 1, 0, 7); g.clip(); g.fillStyle = '#0d1b1c'; g.fillRect(0, 0, b, b);
      if (P.zone === 'dyb') { g.restore(); g.fillStyle = '#a9a0c8'; g.font = '700 13px GVsans'; g.textAlign = 'center'; g.fillText('The Underbarrow', ra, ra + 4); return; }
      const v = hent(M.W); g.save(); g.translate(ra, ra); g.transform(-co, -si, si, -co, 0, 0); g.translate(-P.x * m, -P.z * m); g.drawImage(v, -RAD * m, -RAD * m, RAD * 2 * m, RAD * 2 * m); mulm(g, M.raekke(), m);
      if (M.sikker() > 0) { g.beginPath(); g.arc(0, 0, M.sikker() * m, 0, 7); g.strokeStyle = 'rgba(255,190,90,.8)'; g.lineWidth = 1.500; g.stroke(); g.fillStyle = 'rgba(255,170,70,.16)'; g.fill(); } g.restore();
      const prik = (x, z, f, r = 3) => { const [a, c2] = til(x, z); g.fillStyle = f; g.strokeStyle = '#10211f'; g.lineWidth = 1.2; g.beginPath(); g.arc(a, c2, r, 0, 7); g.fill(); g.stroke(); };
      for (const q of maerker(M)) prik(q.x, q.z, q.f, 2.8); for (const d of M.S.dyr) if (d.tam) prik(d.x, d.z, '#8fd07a', 2.4);
      // Bål og venner klæber til kanten, når de er uden for udsnittet.
      const kant = (x, z) => { let [a, e] = til(x, z); const dx = a - ra, dy = e - ra, d = Math.hypot(dx, dy), mx = ra - 7; if (d > mx) { a = ra + dx / d * mx; e = ra + dy / d * mx; } return [a, e]; };
      const [bx, by] = kant(0, 0); g.fillStyle = M.S.baal.b > 0 ? '#ff7a2f' : '#8b9490'; g.strokeStyle = '#10211f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx, by - 6); g.quadraticCurveTo(bx + 7, by + 3, bx, by + 5); g.quadraticCurveTo(bx - 7, by + 3, bx, by - 6); g.stroke(); g.fill();
      for (const q of venner) if (q.zone !== 'dyb') { const [a, e] = kant(q.x, q.z); g.fillStyle = q.nede > 0 ? '#e2586a' : '#6cc6e0'; g.beginPath(); g.arc(a, e, 4.200, 0, 7); g.stroke(); g.fill(); }
      for (const q of blaa) { const [a, e] = kant(q.x, q.z); rude(g, a, e, 4.8, '#4d8dff', '#eaf2ff'); }
      if (maal) { const [a, e] = kant(maal.x, maal.z); rude(g, a, e, 6); }
      pilePaa(g, ra, ra, yaw - P.a, 6.5, '#fff6df'); g.restore();
    },
    // Det store kort har nord opad og kan trækkes og zoomes. se = {x,z,m}
    stort(c, b, h, M, se, venner, maal, blaa = []) {
      const g = laerred(c, b, h), P = M.S.p, m = se.m, X = x => b / 2 + (x - se.x) * m, Y = z => h / 2 + (z - se.z) * m; g.fillStyle = '#0a1517'; g.fillRect(0, 0, b, h);
      g.save(); g.translate(X(0), Y(0)); g.drawImage(hent(M.W), -RAD * m, -RAD * m, RAD * 2 * m, RAD * 2 * m); mulm(g, M.raekke(), m);
      if (M.sikker() > 0) { g.beginPath(); g.arc(0, 0, M.sikker() * m, 0, 7); g.strokeStyle = 'rgba(255,190,90,.9)'; g.lineWidth = 2; g.stroke(); } g.restore();
      const navn = (t, x, y, f = '#f3ead6') => { g.font = '800 13px GVsans, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3.500; g.strokeStyle = 'rgba(10,21,23,.9)'; g.lineJoin = 'round'; g.strokeText(t, x, y); g.fillStyle = f; g.fillText(t, x, y); };
      for (const q of maerker(M)) { const x = X(q.x), y = Y(q.z); g.fillStyle = q.f; g.strokeStyle = '#10211f'; g.lineWidth = 2; g.beginPath(); if (q.i === 'hus') g.rect(x - 3.500, y - 3.500, 7, 7); else if (q.i === 'rune') { g.moveTo(x - 6, y + 6); g.lineTo(x - 4, y - 6); g.lineTo(x + 4, y - 7); g.lineTo(x + 6, y + 6); g.closePath(); } else g.arc(x, y, 5.500, 0, 7); g.stroke(); g.fill(); if (q.n && (m > 2 || Math.hypot(q.x, q.z) > 34)) navn(q.n, x, y + 21); }
      g.fillStyle = M.S.baal.b > 0 ? '#ff7a2f' : '#8b9490'; g.strokeStyle = '#10211f'; g.lineWidth = 2; const x = X(0), y = Y(0); g.beginPath(); g.moveTo(x, y - 11); g.quadraticCurveTo(x + 12, y + 5, x, y + 8); g.quadraticCurveTo(x - 12, y + 5, x, y - 11); g.stroke(); g.fill(); navn('The fire', x, y + 23);
      for (const q of venner) if (q.zone !== 'dyb') { g.fillStyle = q.nede > 0 ? '#e2586a' : '#6cc6e0'; g.strokeStyle = '#10211f'; g.beginPath(); g.arc(X(q.x), Y(q.z), 7, 0, 7); g.stroke(); g.fill(); navn(q.navn, X(q.x), Y(q.z) - 12, '#bfe9f5'); }
      for (const q of blaa) { rude(g, X(q.x), Y(q.z), 8, '#4d8dff', '#eaf2ff'); navn(q.navn, X(q.x), Y(q.z) - 14, '#b9d2ff'); }
      if (maal) { rude(g, X(maal.x), Y(maal.z), 10 + Math.sin(performance.now() / 260) * 1.5); navn(maal.navn || 'Mission', X(maal.x), Y(maal.z) - 17, '#ffd873'); }
      if (P.zone !== 'dyb') pilePaa(g, X(P.x), Y(P.z), Math.PI - P.a, 10, '#fff6df');
    },
  };
}
