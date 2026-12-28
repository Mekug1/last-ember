// Henter teksturer og modeller. Formerne ventes der på, så siden starter samlet; billederne glider ind bagefter.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
const vej = n => new URL('./assets/' + n, import.meta.url).href, N = 512, vent = ms => new Promise(r => setTimeout(r, ms));
async function hent(n) { for (let i = 0; ; i++) try { const r = await fetch(vej(n)); if (!r.ok) throw Error(n + ' ' + r.status); return await r.json(); } catch (e) { if (i > 2) throw e; await vent(500 << i); } }
const MOD = await hent('modeller.json');

// Overflader (lag 0-21). Farven i billederne er delt med middelfarven, så figurens egen farve ganges på.
export const LAG = { glat: 0, planker: 1, bark: 2, sten: 3, metal: 4, straa: 5, laeder: 6, uld: 7, pels: 8, hud: 9, mossten: 10, birk: 11, pil: 12, fyr: 13, blade: 14, mos: 15, sne: 16, aske: 17, mudder: 18, jord: 19, graes: 20, grus: 21 };
const tex = (lag, farve, start) => { const t = new T.DataArrayTexture(new Uint8Array(4 * lag).fill(start), 1, 1, lag); t.colorSpace = farve ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return { value: t }; };
export const TEX = { uFlade: tex(22, 1, 137), uRelief: tex(22, 0, 128), uLoev: tex(10, 1, 120), uTing: tex(9, 1, 110), uTingR: tex(9, 0, 128) };
export const ANISO = { v: 4 };
const billede = async n => { for (let i = 0; ; i++) try { const b = new Image(); b.src = vej(n) + (i ? '?' + i : ''); await b.decode(); return b; } catch (e) { if (i > 2) throw e; await vent(700 << i); } };
async function fyld(u, filer, alfa) {
  const l = u.value.image.depth, D = new Uint8Array(N * N * 4 * l), c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); let k = 0;
  const lag = (b, fn) => { for (let i = 0; i < b.height / N; i++) { g.drawImage(b, 0, -i * N); fn(g.getImageData(0, 0, N, N).data, i); } };
  for (const f of filer) { const b = await billede(f); const k0 = k; lag(b, (d, i) => D.set(d, (k0 + i) * N * N * 4)); k += b.height / N; await vent(0); }
  if (alfa) lag(await billede(alfa), (d, i) => { const o = i * N * N * 4; for (let j = 0; j < N * N * 4; j += 4) D[o + j + 3] = d[j]; });
  const t = u.value; t.dispose(); t.image = { data: D, width: N, height: N, depth: l }; t.anisotropy = ANISO.v; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; // billedet ligger nu på grafikkortet
}
// Kaldes igen, hvis telefonen har smidt grafikkortets hukommelse væk, mens spillet lå i baggrunden.
export const hentTeksturer = () => Promise.all([fyld(TEX.uFlade, ['flade0.webp', 'flade1.webp']), fyld(TEX.uRelief, ['relief0.jpg', 'relief1.jpg']), fyld(TEX.uLoev, ['loev.webp'], 'loeva.webp'), fyld(TEX.uTing, ['ting.webp']), fyld(TEX.uTingR, ['tingr.jpg'])]).catch(e => console.warn('Teksturer mangler', e));
export const klar = hentTeksturer();

// En hentet model som geometri. f(lag, y, skygge) giver farven, o: { s, x, y, z, ry, rx, rz }
const bin = (s, K) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new K(u.buffer); };
export const harModel = k => k in MOD;
export function model(k) { const m = MOD[k]; if (!m.P) Object.assign(m, { P: bin(m.p, Int16Array), Q: bin(m.n, Int8Array), U: bin(m.u, Int16Array), L: bin(m.l, Uint8Array), A: bin(m.a, Uint8Array), W: bin(m.v, Uint8Array), I: bin(m.i, Uint16Array) }), m.p = m.n = m.u = m.i = null; return m; }
const c1 = new T.Color();
export function modelGeo(k, farve = () => '#ffffff', skala = 1, boks = 0) {
  const m = model(k), n = m.N, p = new Float32Array(n * 3), q = new Float32Array(n * 3), u = new Float32Array(n * 2), c = new Float32Array(n * 3), l = new Float32Array(n), v = new Float32Array(n);
  for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { p[i * 3 + j] = m.P[i * 3 + j] * m.s * skala; q[i * 3 + j] = m.Q[i * 3 + j] / 127; } u[i * 2] = m.U[i * 2] * m.us; u[i * 2 + 1] = m.U[i * 2 + 1] * m.us; l[i] = m.L[i]; v[i] = m.W[i] / 255; c1.set(farve(m.L[i], p[i * 3 + 1])); const a = m.A[i] / 255; c[i * 3] = c1.r * a; c[i * 3 + 1] = c1.g * a; c[i * 3 + 2] = c1.b * a; }
  const g = new T.BufferGeometry(), S = (n, a, s) => g.setAttribute(n, new T.BufferAttribute(a, s)); S('position', p, 3); S('normal', q, 3); S('uv', u, 2); S('color', c, 3); S('lag', l, 1); S('vind', v, 1); S('glow', new Float32Array(n), 1); g.setIndex(new T.BufferAttribute(m.I, 1)); g.computeBoundingSphere(); return boks ? kasseUv(g, boks) : g;
}
// sten: hver flade får teksturen lige forfra, så mønsteret ikke trækkes skævt
function kasseUv(g, s) { const h = g.toNonIndexed(), p = h.attributes.position.array, n = h.attributes.normal.array, u = h.attributes.uv.array; for (let i = 0; i < p.length; i += 9) { const a = Math.abs(n[i] + n[i + 3] + n[i + 6]), b = Math.abs(n[i + 1] + n[i + 4] + n[i + 7]), c = Math.abs(n[i + 2] + n[i + 5] + n[i + 8]), [x, y] = b > a && b > c ? [0, 2] : a > c ? [2, 1] : [0, 1]; for (let k = 0; k < 3; k++) { u[(i / 3 + k) * 2] = p[i + k * 3 + x] * s; u[(i / 3 + k) * 2 + 1] = p[i + k * 3 + y] * s; } } h.attributes.lag.array.fill(LAG.mossten); return h; }
