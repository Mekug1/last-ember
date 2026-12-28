// Trådkorset midt på skærmen og varsler om angreb, man ikke kan se.
const diff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const EFTER = .3, ANTAL = 4; // sekunder varslet bliver stående efter slaget, og hvor mange der kan stå på én gang

export function lavVarsel({ kors, felt }) {
  const l = Array.from({ length: ANTAL }, () => { const el = document.createElement('i'); el.hidden = true; felt.append(el); return { el, t: 0, id: null, a: 0 }; });
  let stil = '';

  return {
    // Ti gange i sekundet. M.sigter() er motorens egen regel for, hvad et slag rammer.
    kors(M, vis, brug) { const s = !vis ? 'v' : M.sigter().t || (brug ? 'brug' : 'tom'); if (s === stil) return; stil = s; kors.hidden = s === 'v'; kors.dataset.m = s; },
    // Hændelsen 'bagfra': et angreb er begyndt uden for synsfeltet og rammer om e.tid sekunder
    bagfra(e) { const v = l.find(q => q.id === e.id && q.t > 0) || l.find(q => q.t <= 0) || l.reduce((p, q) => q.t < p.t ? q : p); Object.assign(v, { id: e.id, t: (e.tid || .6) + EFTER, x: e.x, z: e.z }); },
    // Hver frame
    opdater(M, dt, y, vis) {
      const P = M.S.p;
      for (const v of l) {
        if (v.t <= 0) continue; v.t -= dt; const m = M.S.dyr.find(q => q.id === v.id); if (m) { v.x = m.x; v.z = m.z; } if (v.t <= 0 || !vis) { v.t = 0; v.el.hidden = true; continue; }
        const a = -diff(Math.atan2(v.x - P.x, v.z - P.z), y), b = innerWidth, h = innerHeight, rx = Math.min(b * .36, 300), ry = Math.min(h * .29, 230); // a: 0 er ligeud, positiv er til højre
        v.el.hidden = false; v.el.style.opacity = Math.min(1, v.t * 2.5).toFixed(2); v.el.style.transform = `translate(${(b / 2 + Math.sin(a) * rx).toFixed(1)}px,${(h / 2 - Math.cos(a) * ry).toFixed(1)}px) rotate(${Math.atan2(Math.sin(a) * rx, Math.cos(a) * ry).toFixed(3)}rad)`;
      }
    },
    ryd() { for (const v of l) { v.t = 0; v.el.hidden = true; } },
  };
}
