// Webudgavens platform: co-op over PeerJS, ingen konto, snydemenu låst med en kode.
// Stjerne: værten har et PeerJS-id lavet af koden, og gæster taler kun med værten.
const PRE = 'hold-the-ember-1-', PULS = 2000, TAVS = 12000, VENT = 12000, MAKS = 6, STOR = 24000;
const id = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), b => (b % 36).toString(36)).join('');
const fejl = (m, code) => Object.assign(new Error(m), code ? { code } : {});
const NET = 'Could not connect. Check your internet and try again.';

let hentet = null;
const hentPeer = () => globalThis.Peer ? Promise.resolve(globalThis.Peer) : hentet ||= new Promise((ja, nej) => {
  const s = document.createElement('script'); s.src = new URL('../peerjs/peerjs.min.js', import.meta.url).href;
  s.onload = () => ja(globalThis.Peer); s.onerror = () => { hentet = null; s.remove(); nej(fejl(NET)); }; document.head.append(s);
});

// Det fælles for vært og gæst: hvem er her, og hvem lytter
function kerne(mig, sendUd, luk) {
  const P = new Map([[mig, {}]]), emner = new Map(), ser = new Set(); let slut = false;
  const liste = () => [...P].map(([peer, presence]) => ({ peer, presence, sameTab: peer === mig }));
  const kald = (f, a) => { try { f(a); } catch (e) { console.error('rum', e); } };
  const nyt = (left = []) => { if (!slut) for (const f of [...ser]) kald(f, { peers: liste(), left: left.map(peer => ({ peer })) }); };
  return {
    P, nyt, slut: () => slut,
    ind(peer, topic, data) { if (!slut) for (const f of [...(emner.get(topic) || [])]) kald(f, { peer, topic, data }); },
    vaek(peer) { if (P.delete(peer)) nyt([peer]); },
    rum: {
      async presence(d) { if (slut) return; P.set(mig, { ...P.get(mig), ...d }); sendUd({ t: 'p', d: P.get(mig) }, true); nyt(); },
      async emit(topic, data) { if (!slut) sendUd({ t: 'e', n: topic, d: data }, false); },
      on(topic, f) { if (!emner.has(topic)) emner.set(topic, new Set()); emner.get(topic).add(f); return () => emner.get(topic).delete(f); },
      onPeers(f) { ser.add(f); queueMicrotask(() => { if (ser.has(f) && !slut) kald(f, { peers: liste(), left: [] }); }); return () => ser.delete(f); },
      leave() { if (slut) return; slut = true; luk(); },
    },
  };
}
const send = (c, m, kanTabes) => { try { if (c.open && !(kanTabes && (c.dataChannel?.bufferedAmount || 0) > STOR)) c.send(m); } catch { /* lukkes af pulsen */ } };
const obj = d => d && typeof d === 'object' && !Array.isArray(d);
// PeerJS mister sin server, når telefonen skifter app. Forbindelser mellem spillerne kan leve videre imens.
const holdServer = (peer, k) => { const t = () => { if (!k.slut() && peer.disconnected && !peer.destroyed) try { peer.reconnect(); } catch { /* prøver igen */ } }; const u = setInterval(t, 3000), v = () => { if (!document.hidden) t(); }; document.addEventListener('visibilitychange', v); return () => { clearInterval(u); document.removeEventListener('visibilitychange', v); }; };

function aabn(Peer, navn) {
  return new Promise((ja, nej) => {
    const peer = navn ? new Peer(navn, { debug: 0 }) : new Peer({ debug: 0 }); const ur = setTimeout(() => stop(fejl(NET)), VENT);
    const stop = e => { clearTimeout(ur); peer.destroy(); nej(e); };
    const f = e => stop(e.type === 'unavailable-id' ? fejl('That code is taken', 'optaget') : fejl(NET));
    peer.on('error', f); peer.on('open', () => { clearTimeout(ur); peer.off('error', f); peer.on('error', () => {}); ja(peer); });
  });
}

async function vaert(Peer, navn) {
  const peer = await aabn(Peer, navn), mig = 'v', G = new Map(); // gæst -> { c, set }
  const k = kerne(mig, (m, tab) => { for (const g of G.values()) send(g.c, m, tab); }, () => { clearInterval(puls); fri(); for (const g of G.values()) send(g.c, { t: 'farvel' }); setTimeout(() => peer.destroy(), 300); });
  const fri = holdServer(peer, k);
  const smid = (id, c) => { const g = G.get(id); if (g && g.c === c) { G.delete(id); c.close(); k.vaek(id); } };
  let tik = Date.now();
  const puls = setInterval(() => { const nu = Date.now(); if (nu - tik > PULS * 2) for (const g of G.values()) g.set = nu; /* telefonen selv stod stille */ tik = nu; for (const [id, g] of G) if (nu - g.set > TAVS) smid(id, g.c); else send(g.c, { t: 'puls' }); }, PULS);
  peer.on('connection', c => {
    let gid = null; const ur = setTimeout(() => { if (!gid) c.close(); }, 10000);
    c.on('data', m => {
      if (k.slut() || !obj(m)) return;
      if (!gid) { // første besked fortæller, hvem gæsten er; samme gæst kan komme igen på en ny forbindelse
        if (m.t !== 'hej' || !/^g[a-z0-9]{9}$/.test(m.id) || !G.has(m.id) && G.size >= MAKS) return c.close();
        gid = m.id; clearTimeout(ur); const gl = G.get(gid); G.set(gid, { c, set: Date.now() }); gl?.c.close(); if (!k.P.has(gid)) k.P.set(gid, {});
        send(c, { t: 'p', d: k.P.get(mig) }); return k.nyt();
      }
      const g = G.get(gid); if (!g || g.c !== c) return; g.set = Date.now();
      if (m.t === 'p' && obj(m.d)) { k.P.set(gid, m.d); k.nyt(); } else if (m.t === 'e' && typeof m.n === 'string') k.ind(gid, m.n, m.d); else if (m.t === 'farvel') smid(gid, c);
    });
    c.on('error', () => {});
  });
  return k.rum;
}

async function gaest(Peer, navn) {
  const peer = await aabn(Peer), mig = 'g' + id(); let c = null, set = Date.now(), tik = set, sidst = 0;
  const k = kerne(mig, (m, tab) => { if (c) send(c, m, tab); }, () => { clearInterval(puls); fri(); if (c) send(c, { t: 'farvel' }); setTimeout(() => peer.destroy(), 300); });
  const fri = holdServer(peer, k);
  function ring() {
    if (peer.disconnected || peer.destroyed) return; sidst = Date.now(); const ny = peer.connect(navn, { reliable: true, serialization: 'json' }); if (!ny) return;
    ny.on('open', () => { if (k.slut()) return ny.close(); const gl = c; c = ny; if (gl && gl !== ny) gl.close(); send(ny, { t: 'hej', id: mig }); send(ny, { t: 'p', d: k.P.get(mig) }); });
    ny.on('data', m => { if (c !== ny || !obj(m)) return; set = Date.now(); if (m.t === 'p' && obj(m.d)) { k.P.set('v', m.d); k.nyt(); } else if (m.t === 'e' && typeof m.n === 'string') k.ind('v', m.n, m.d); else if (m.t === 'farvel') { c = null; k.vaek('v'); } });
    ny.on('error', () => {});
  }
  const puls = setInterval(() => { // forsvinder værten kort (skifter app, dårligt net), ringes der op igen, før spillet opgives
    const nu = Date.now(); if (nu - tik > PULS * 2) set = Math.max(set, nu - 4000); /* telefonen selv stod stille */ tik = nu; const stille = nu - set; if (c) send(c, { t: 'puls' });
    if (stille > 5000 && nu - sidst > 4000) ring(); if (stille > 45000 && k.P.has('v')) { c?.close(); c = null; k.vaek('v'); }
  }, PULS);
  ring(); return k.rum;
}

export async function rum(kode, { vaert: v } = {}) { const Peer = await hentPeer(), n = PRE + String(kode).toLowerCase().replace(/[^a-z0-9]/g, ''); return v ? vaert(Peer, n) : gaest(Peer, n); }
export const sky = () => null;

// ---------- snydemenu: filen ligger krypteret på siden, og kun den rigtige kode kan åbne den ----------
const NOEGLE = 'gv.laas', b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
let modul = null;
const til = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
async function dekrypter(kode) {
  const r = await fetch(new URL('../snyd.lukket.json', import.meta.url)); if (!r.ok) throw fejl('mangler'); const l = await r.json();
  const raa = await crypto.subtle.importKey('raw', new TextEncoder().encode(til(kode)), 'PBKDF2', false, ['deriveKey']);
  const n = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: b64(l.salt), iterations: l.n }, raa, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const kilde = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(l.iv) }, n, b64(l.d)));
  const url = URL.createObjectURL(new Blob([kilde.replaceAll("'./", "'" + new URL('../', import.meta.url).href)], { type: 'text/javascript' }));
  try { return await import(url); } finally { URL.revokeObjectURL(url); }
}
export async function laasOp(kode) { if (til(kode).length < 8) return false; try { modul = await dekrypter(kode); } catch { return false; } try { localStorage.setItem(NOEGLE, til(kode)); } catch { /* huskes ikke */ } return true; }
export async function ejer() { let k = null; try { k = localStorage.getItem(NOEGLE); } catch { /* */ } return k ? laasOp(k) : false; }
export const snydModul = () => modul;
