// Realistiske hænder til figurens egne øjne. Formen er WebXR's håndmodel (MIT, se assets/LICENS.md), bøjet om spillets våben; huden er malet til spillet.
// Højre hånd: grebet er i (0,0,0) langs +z, håndryggen vender mod -x, og håndleddet ligger mod +y. Venstre hånd er spejlet.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
const vej = n => new URL('./assets/' + n, import.meta.url).href, vent = ms => new Promise(r => setTimeout(r, ms));
const D = await (async () => { for (let i = 0; ; i++) try { const r = await fetch(vej('haender.json')); if (!r.ok) throw Error('haender.json ' + r.status); return await r.json(); } catch (e) { if (i > 2) throw e; await vent(500 << i); } })();
const bin = (s, K) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new K(u.buffer); };
const I = bin(D.i, Uint16Array), U = bin(D.u, Uint16Array), gemt = new Map();

// greb: 'greb' om et skaft på 2 cm i radius, 'tynd' om en hank, 'tyk' om et skæfte, 'traek' om en buestreng, 'fri' er en løs hånd
export const haandled = (greb, side) => { const w = D.greb[greb].w; return [side < 0 ? w[0] : -w[0], w[1], w[2]]; };
export function haandGeo(greb, side) { // side: -1 højre, 1 venstre
  const key = greb + side; let g = gemt.get(key); if (g) return g; const a = D.greb[greb], P = bin(a.p, Int16Array), Q = bin(a.n, Int8Array), sx = side < 0 ? 1 : -1, p = [], n = [], u = [], ix = [], kant = new Map();
  for (let i = 0; i < D.n; i++) { p.push(P[i * 3] * D.s * sx, P[i * 3 + 1] * D.s, P[i * 3 + 2] * D.s); const l = Math.hypot(Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2]) || 1; n.push(Q[i * 3] / l * sx, Q[i * 3 + 1] / l, Q[i * 3 + 2] / l); u.push(U[i * 2] / 65535, U[i * 2 + 1] / 65535); }
  // hver trekant deles i fire, og de nye punkter buer ud efter normalerne, så fingrene bliver runde
  const midt = (i, j) => { const k = i < j ? i * 65536 + j : j * 65536 + i; let m = kant.get(k); if (m !== undefined) return m; m = p.length / 3; kant.set(k, m); const e = [0, 1, 2].map(c => p[j * 3 + c] - p[i * 3 + c]), di = e[0] * n[i * 3] + e[1] * n[i * 3 + 1] + e[2] * n[i * 3 + 2], dj = e[0] * n[j * 3] + e[1] * n[j * 3 + 1] + e[2] * n[j * 3 + 2], v = []; for (let c = 0; c < 3; c++) { p.push((p[i * 3 + c] + p[j * 3 + c]) / 2 + (n[j * 3 + c] * dj - n[i * 3 + c] * di) / 8); v.push(n[i * 3 + c] + n[j * 3 + c]); } const l = Math.hypot(...v) || 1; n.push(v[0] / l, v[1] / l, v[2] / l); u.push((u[i * 2] + u[j * 2]) / 2, (u[i * 2 + 1] + u[j * 2 + 1]) / 2); return m; };
  for (let t = 0; t < I.length; t += 3) { const A = I[t], B = I[t + (sx > 0 ? 1 : 2)], C = I[t + (sx > 0 ? 2 : 1)], x = midt(A, B), y = midt(B, C), z = midt(C, A); ix.push(A, x, z, x, B, y, z, y, C, x, y, z); }
  g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); gemt.set(key, g); return g;
}

// Huden. Billedet er delt med middelfarven, så figurens egen hudfarve ganges på. Handsker får samme form uden negle og årer.
const billede = (n, cs) => { const t = new T.TextureLoader().load(vej(n)); t.flipY = false; t.colorSpace = cs; t.anisotropy = 4; return t; };
export function hudMat() {
  const m = new T.MeshStandardMaterial({ roughness: .58, map: billede('haand.webp', T.SRGBColorSpace), normalMap: billede('haandn.webp', T.NoColorSpace) }), hud = m.map, relief = m.normalMap;
  m.userData.saet = (farve, handske) => { m.color.set(farve); if (!handske) m.color.multiplyScalar(1 / .477); const k = handske ? null : hud; if (m.map !== k) { m.map = k; m.normalMap = handske ? null : relief; m.roughness = handske ? .85 : .58; m.needsUpdate = true; } };
  return m;
}
