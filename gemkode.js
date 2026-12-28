// Et gemt spil som tekst, så det kan flyttes til en anden adresse eller enhed ved at kopiere og indsætte.
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const u8 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const gennem = async (u, s) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
export async function pak(o) { const u = new TextEncoder().encode(JSON.stringify(o)); return globalThis.CompressionStream ? 'HTE1.' + b64(await gennem(u, new CompressionStream('gzip'))) : 'HTE0.' + b64(u); }
export async function pakUd(t) {
  const m = /^HTE([01])\.([\w-]+)$/.exec(String(t).replace(/\s+/g, '')); if (!m || m[2].length > 2e6) throw new Error('That is not a Hold the Ember save');
  try { let u = u8(m[2]); if (m[1] === '1') u = await gennem(u, new DecompressionStream('gzip')); return JSON.parse(new TextDecoder().decode(u)); } catch { throw new Error('The save text is incomplete. Copy all of it and try again.'); }
}
