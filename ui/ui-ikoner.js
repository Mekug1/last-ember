// Ikoner tegnet til spillet. 24x24, farven kommer fra currentColor, M = mørk detaljestreg.
const M = 'fill="none" stroke="#10211f" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
const L = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const T = 'fill="none" stroke="#b98a56" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
const S = {
  log: `<path d="M5 8.5 17 4a4 4 0 0 1 2.6 7.4L8 16.5z"/><ellipse cx="6.4" cy="12.6" rx="3.3" ry="4.2" transform="rotate(-20 6.4 12.6)" fill="#e8cf9c"/><path ${M} d="M6.4 11a1.7 1.7 0 1 1-.5 3M11 9l5-2M12 12.4l4-1.6"/><path d="M8 18.4l11-4.6a2.6 2.6 0 0 1 1.4 4.6L11 21.4a2 2 0 0 1-3-3z" opacity=".65"/>`,
  klump: `<path d="M4 15 7 7l6-3 6 4 2 7-5 5H8z"/><path ${M} d="m7 7 5 4 7-3M12 11l-1 9M12 11l9 4"/>`,
  dunk: `<path d="M6 9h12v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM8 4h4v4H8zM14 5h4v3h-1.6V6.6H14z"/><path fill="#10211f" d="M12 11.5c2 2.4 2.6 3.3 2.6 4.6a2.6 2.6 0 0 1-5.2 0c0-1.300.6-2.200 2.600-4.600z"/>`,
  toende: `<path d="M7 3h10c2 5 2 13 0 18H7C5 16 5 8 7 3z"/><path ${M} d="M6 8h12M6 16h12M12 3v18"/>`,
  tandhjul: `<path d="m10.300 2-.5 2.700-1.900.8L5.600 4 3.900 5.700l1.600 2.300-.8 1.900L2 10.400v2.800l2.700.5.8 1.900-1.600 2.300 1.700 1.700 2.300-1.600 1.900.8.5 2.700h2.800l.5-2.700 1.900-.8 2.300 1.600 1.700-1.700-1.600-2.300.8-1.900 2.700-.5v-2.800l-2.700-.5-.8-1.900 1.600-2.300L17.800 4l-2.300 1.500-1.900-.8-.5-2.700z"/><circle cx="11.800" cy="11.800" r="3.300" fill="#10211f"/>`,
  skind: `<path d="M8 3c1 2 7 2 8 0l3 1-1 4 3 3-3 2 1 6-4 2-3-3-3 3-4-2 1-6-3-2 3-3-1-4z"/><path ${M} d="M12 8v6M9.500 10l1 2M14.500 10l-1 2"/>`,
  klaede: `<path d="M4 6c4-3 6 2 10 0s6-1 6-1v12c-3 1-3 3-7 2s-6 2-9 0z"/><path ${M} d="M4 10c4-2 6 2 10 0s6-1 6-1M9 6.500v13M15 5.500v13.500"/>`,
  krystal: `<path d="m12 2 5 6-2 13H9L7 8z"/><path d="m5 11 2.500 3L8 21H5l-2-5zM19 12l2 4-2 5h-2.500l.6-6z" opacity=".7"/><path ${M} d="M7 8h10M12 8v13"/>`,
  koed: `<path d="M13 4c5-1 8 3 7 7-1 5-6 7-10 6l-4 3-2-2 3-4c-1-4 1-9 6-10z"/><circle cx="14.500" cy="9.500" r="2.300" fill="#f3e6cf"/><path d="M3 18.500a1.700 1.700 0 1 0 1.500 2.500 1.700 1.700 0 1 0 1.500-2z" fill="#f3e6cf"/>`,
  fisk: `<path d="M3 12c4-6 10-6 14-1l4-4c-.6 3-.6 7 0 10l-4-4c-4 5-10 5-14-1z"/><circle cx="7" cy="11" r="1.100" fill="#10211f"/><path ${M} d="M10.500 9c1 2 1 4 0 6"/>`,
  baer: `<circle cx="8" cy="15" r="4.500" fill="#d5394c"/><circle cx="16" cy="16" r="4.500" fill="#b62a3e"/><circle cx="13" cy="10" r="4" fill="#e2586a"/><path d="M13 6c0-3 3-4 6-4 0 3-2 5-6 4z" fill="#8fae4b"/>`,
  svamp: `<path d="M9 12h6l-1 8c0 1-4 1-4 0z" fill="#f3dca6"/><path d="M2 10c2-4 5-3 7-6 3 2 5-1 8 1 1 3 5 3 5 6-5 3-15 3-20-1z" fill="#eda534"/><path ${M} d="M10 13.500l.5 5M13.500 13.500l-.4 5"/>`,
  roe: `<path d="M12 8c6 0 8 3 7 7-1 3-5 4-7 7-2-3-6-4-7-7-1-4 1-7 7-7z"/><path d="M12 8C8 8 7 4 8 2c3 0 4 3 4 6zm0 0c4 0 5-3 5-6-4 0-5 3-5 6z" fill="#8fae4b"/>`,
  froe: `<path d="M8 4c4 3 4 7 0 9-4-2-4-6 0-9zM17 8c3 3 3 6-1 8-3-3-3-6 1-8zM9 15c3 1 4 4 2 7-4-1-5-4-2-7z"/>`,
  skaal: `<path d="M2 11h20c0 5-3 9-7 9H9c-4 0-7-4-7-9z"/><path d="M4 11c2-3 5-2 7-3s6-1 9 3z" fill="#e8cf9c"/><path ${L} stroke-width="1.500" d="M9 5c-1-1 1-2 0-3M14 5c-1-1 1-2 0-3"/>`,
  forbinding: `<path d="M4 9a5 5 0 0 1 5-5h8a4 4 0 0 1 4 4v9a3 3 0 0 1-3 3H9a5 5 0 0 1-5-5z" fill="#f3ead6"/><path fill="#c73a4b" d="M11.500 8h3v2.500H17v3h-2.500V16h-3v-2.500H9v-3h2.500z"/>`,
  krukke: `<path d="M7 3h10v3H7zM6 7h12c2 3 2 14-2 14H8C4 21 4 10 6 7z" fill="#7fa36a"/><path fill="#f3ead6" d="M10.700 10h2.600v2.700H16v2.600h-2.700V18h-2.600v-2.700H8v-2.600h2.700z"/>`,
  pil: `<path ${T} d="M5 19 17 7"/><path d="m14 5 7-2-2 7z" fill="#d8d6cc"/><path d="m3 17 3-1 2 2-1 3-2-1z"/>`,
  noegle: `<circle cx="7.500" cy="8" r="4.500" ${L}/><path ${L} d="m11 11 9 9M16 16l2.500-2.500M19 19l2-2"/>`,
  ring: `<circle cx="12" cy="15" r="6" fill="none" stroke="#f2c14e" stroke-width="2.600"/><path d="m12 2 4 3.500L12 10 8 5.500z" fill="#5ab8c8"/>`,
  oekse: `<path ${T} d="M6 21 16 6"/><path d="M11 3c4-1 8 1 10 5-2 3-5 4-7 3l-1-3-4-1c-1-2 0-3 2-4z" fill="#d3d8d2"/><path ${M} d="M19.500 6.500c-.5 2-2 3.500-4 4"/>`,
  spyd: `<path ${T} d="M4 21 16 8"/><path d="M14 9c0-3 3-6 7-7-1 4-3 7-6 8z" fill="#d3d8d2"/>`,
  svaerd: `<path d="M20 3 9 12l3 3z" fill="currentColor"/><path d="M20 3 12 15l-1.500-1.500z" fill="#10211f" opacity=".3"/><path ${T} d="m7 11 6 6M8.500 15.500 4 20"/>`,
  segl: `<path d="M8 15C5 7 12 1 21 5c-7-1-11 3-10 9z" fill="#b9c79a"/><path ${T} d="M9.500 14 6 21"/>`,
  bue: `<path ${T} d="M6 3c12 1 15 8 15 15"/><path fill="none" stroke="#e9dfc8" stroke-width="1.200" d="M6 3l15 15"/><path fill="none" stroke="#e9dfc8" stroke-width="1.800" stroke-linecap="round" d="M5 19 18 6M5 19v-3M5 19h3"/>`,
  armbroest: `<path ${T} d="M4 20 17 7"/><path d="M8 4c5-1 11 5 12 12-3-5-7-9-12-12z"/><path fill="none" stroke="#e9dfc8" stroke-width="1.200" d="m8 4 1 10 11 2"/>`,
  kaster: `<path ${T} d="m5 20 7-7"/><path d="m16 2 1.500 4.500L22 8l-4.500 1.500L16 14l-1.500-4.500L10 8l4.500-1.500z" fill="#7ff0e0"/>`,
  stang: `<path ${T} d="M3 21 17 3"/><path fill="none" stroke="#e9dfc8" stroke-width="1.300" d="M17 3c4 4 3 9 2 13"/><path d="M17 16h4l-2 4z" fill="#c73a4b"/>`,
  horn: `<path d="M21 4c0 9-6 14-14 14-1 0-3-1-3-2s1-2 3-2c5 0 8-4 8-9z" fill="#e8cf9c"/><path ${M} d="m14 5 7-1M12 10l5 4M7 14v4"/>`,
  brynje: `<path d="m8 3 4 2 4-2 5 4-2 5-2-1v10H7V11l-2 1-2-5z"/><path ${M} d="M12 6v14M8 11h8M8 15h8"/>`,
  kappe: `<path d="M12 2c4 0 4 4 4 5 4 3 5 9 5 14-5 1-13 1-18 0 0-5 1-11 5-14 0-1 0-5 4-5z"/><path ${M} d="M12 9v12M8 8c2 2 6 2 8 0"/><circle cx="12" cy="9.500" r="1.500" fill="#f2c14e"/>`,
  saek: `<path d="M8 3h8l-1.500 4C20 10 21 14 20 18c-.7 3-3 3-8 3s-7.300 0-8-3c-1-4 0-8 5.500-11z"/><path fill="none" stroke="#e8cf9c" stroke-width="1.800" stroke-linecap="round" d="M8.500 7.500h7M15 8l2 4"/>`,
  port: `<path d="M2 6l2-4 2 4v15H2zM18 6l2-4 2 4v15h-4z"/><path d="M7 8.500l5-1.500 5 1.500V20H7z" fill="#d09a5c"/><path ${M} d="M12 7v13M7 11.500h10M7 17l5-5.500M17 17l-5-5.500"/>`,
  laas_paa: `<path ${L} d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle ${L} cx="12" cy="12" r="6.500"/><circle cx="12" cy="12" r="2"/>`,
  rul: `<path ${L} d="M19.500 12a7.500 7.500 0 1 1-3-6"/><path d="M20.500 2.500v7h-7z"/><circle cx="12" cy="12" r="2.600"/>`,
  mur: `<path d="M3 7l2-4 2 4v14H3zM8 7l2-4 2 4v14H8zM13 7l2-4 2 4v14h-4zM18 7l1.700-4L21.500 7v14H18z"/><path ${M} d="M2 11h20M2 17h20"/>`,
  pigge: `<path d="m2 20 6-16 1 16zM9.500 20 13 3l2 17zM16 20l6-14-1 14z"/><path d="M2 19h20v2.500H2z" opacity=".7"/>`,
  saks: `<path d="M3 14c2-9 16-9 18 0l-2.500-1L17 16l-2-3-1.500 3-1.500-3-1.500 3L9 13l-2 3-1.500-3z" fill="#cfd3cd"/><path d="M3 17h18l-2 4H5z" fill="#8f948f"/>`,
  torn: `<path ${L} d="M2 16c4-8 7 2 11-6s6 0 9-4"/><path ${L} stroke-width="1.700" d="M5 9l2 4M9 16l1-4M14 6l0 4M18 11l0-4"/>`,
  taarn: `<path d="M5 8h14v5H5zM12 1l8 6H4z"/><path ${L} d="M7 13 5 22M17 13l2 9M7 18h10"/>`,
  lynstang: `<path ${L} d="M8 22V5M4 22h8"/><circle cx="8" cy="4" r="2"/><path d="m18 3-5 8h3l-2 7 7-9h-4z" fill="#f2c14e"/>`,
  bed: `<path d="M2 14h20l-2 7H4z" fill="#8a5f3c"/><path d="M12 14V8M12 9C8 9 7 6 7 4c4 0 5 2 5 5zm0 1c4 0 5-3 5-5-4 0-5 2-5 5z" stroke="#8fae4b" fill="#8fae4b"/>`,
  lygtepael: `<path ${T} d="M7 22V4h8"/><path d="M12 7h7l-1 8h-5z" fill="#f2c14e"/><path ${L} stroke-width="1.500" d="M15.500 4v3"/>`,
  gryde: `<path d="M3 9h18c0 8-2 11-5 11H8c-3 0-5-3-5-11z"/><path d="M2 7h20v2.500H2z" opacity=".75"/><path ${L} d="M7 20l-1 2M17 20l1 2"/>`,
  hus: `<path d="M12 3 2 11h3v10h14V11h3z"/><path fill="#10211f" d="M9.500 13h5v8h-5z"/>`,
  seng: `<path d="M2 5h2.500v7H22v8h-2.500v-3h-15v3H2z"/><path d="M6 8h5v3H6z" fill="#f3ead6"/>`,
  varde: `<path d="M7 17h10l2 4H5zM8 12h8l1 4H7zM9.500 8h5l1 3h-7z"/><path d="M12 1c3 3 2 6 0 6s-3-3 0-6z" fill="#ff7a2f"/>`,
  flamme: `<path d="M13 1c1 5 7 7 7 14 0 4-4 7-8 7s-8-3-8-7c0-4 3-5 3-9 2 1 3 3 3 5 2-2 4-5 3-10z"/><path d="M12 12c2 2 3.500 3.500 3.500 5.500a3.500 3.500 0 0 1-7 0c0-2 2-3 3.500-5.500z" fill="#ffe08a"/>`,
  hjerte: `<path d="M12 21C5 16 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 8-10 13z"/>`,
  vind: `<path ${L} d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7"/>`,
  frost: `<path ${L} stroke-width="2" d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M9.500 3.500 12 6l2.500-2.500M9.500 20.500 12 18l2.500 2.500"/>`,
  lygte: `<path d="M8 8h8l2 11H6z"/><path d="M6 19h12v3H6zM8 5h8v3H8z" opacity=".75"/><path ${L} stroke-width="1.600" d="M9 5a3 3 0 0 1 6 0"/><path d="M12 10c2 2 2.500 3 2.500 4.500a2.500 2.500 0 0 1-5 0C9.500 13 10 12 12 10z" fill="#ff7a2f"/>`,
  haand: `<path d="M7 11V5a1.500 1.500 0 0 1 3 0v5V3.500a1.500 1.500 0 0 1 3 0V10V5a1.500 1.500 0 0 1 3 0v6V8a1.500 1.500 0 0 1 3 0v7c0 4-3 7-7 7s-6-2-9-8c-.7-1.700 1.300-2.700 2.300-1.300z"/>`,
  kort: `<path d="m2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2z"/><path ${M} d="M8 3v15M16 6v15M4.500 12l2-2m0 2-2-2"/>`,
  hammer: `<path ${T} d="M5 21 14 10"/><path d="m9 6 5-4 7 6-3 4-3-2-2 2-3-3 1-2z" fill="#cfd3cd"/>`,
  pauseikon: `<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>`,
  kryds: `<path ${L} stroke-width="3" d="M5 5l14 14M19 5 5 19"/>`,
  drej: `<path ${L} d="M20 12a8 8 0 1 1-3-6.200M20 2v5h-5"/>`,
  flueben: `<path ${L} stroke-width="3" d="m4 13 5 5L20 6"/>`,
  laas: `<path d="M4 10h16v11H4z"/><path ${L} d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1.800" fill="#10211f"/>`,
  rav: `<path d="M7 4c4-3 10-1 12 4s1 11-4 13-11-1-12-7c0-4 1-8 4-10z" fill="#eda534"/><path d="M9 6c3-1.500 6-.5 7 1" fill="none" stroke="#ffe9ae" stroke-width="1.800" stroke-linecap="round"/>`,
  gnist: `<path d="m12 1 2.500 8.500L23 12l-8.500 2.500L12 23l-2.500-8.500L1 12l8.500-2.500z"/>`,
  venner: `<circle cx="8" cy="8" r="4"/><path d="M1 21c0-6 3-8 7-8s7 2 7 8z"/><circle cx="17" cy="9" r="3" opacity=".7"/><path d="M17 21h6c0-5-2-7-6-7-.700 0-1 0-1.500.2 1.200 1.600 1.500 3.800 1.500 6.800z" opacity=".7"/>`,
  oere: `<path ${L} d="M7 10a5 5 0 0 1 10 0c0 4-4 4-4 8a3 3 0 0 1-5 2M10 10a2 2 0 0 1 4 0c0 2-2 2-2 4"/>`,
  sol: `<circle cx="12" cy="12" r="5"/><path ${L} d="M12 1.500v2M12 20.500v2M1.500 12h2M20.500 12h2M4.600 4.600 6 6M18 18l1.400 1.400M4.600 19.400 6 18M18 6l1.400-1.400"/>`,
  maane: `<path d="M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z"/>`,
  kasse: `<path d="M3 8c0-3 2-4 4-4h10c2 0 4 1 4 4v3H3zM3 12h18v8H3z"/><path fill="#f2c14e" d="M10 10h4v5h-4z"/>`,
  pil_op: `<path d="M12 2 21 20l-9-4-9 4z"/>`,
  rune: `<path d="M7 2h10l2 6-1 13H6L5 8z"/><path ${M} d="M10 18V6l5 4-5 3"/>`,
  tal: `<path d="M3 4h18v12h-9l-5 5v-5H3z"/>`,
  neg: `<path d="M9 14h6l2 8H7z"/><path ${L} stroke-width="1.800" d="M12 14V3M10 14 6 5M14 14l4-9M11 14 8.500 3M13 14l2.500-11"/><path d="M8.500 13h7v2.500h-7z" fill="#8a5f3c"/>`,
  klokke: `<path d="M12 3c5 0 6 4 6 8 0 3 1 4 3 6H3c2-2 3-3 3-6 0-4 1-8 6-8z"/><circle cx="12" cy="20" r="2.300"/>`,
  lur: `<path fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" d="M3 20c7 1 8-4 8-9 0-6 4-8 8-6"/><circle cx="19" cy="6" r="3.600"/><circle cx="19" cy="6" r="1.500" fill="#10211f"/>`,
  evne: `<path d="M12 1 21 7v10l-9 6-9-6V7z"/><path fill="#10211f" d="m13 5-6 8h4l-1 6 7-9h-4z"/>`,
  bog: `<path d="M12 5C9 3 5 3 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1z"/><path ${M} d="M12 5v15M5 8h4M5 12h4M15 8h4M15 12h4"/>`,
  pote: `<ellipse cx="12" cy="16" rx="5" ry="4.500"/><ellipse cx="5" cy="11" rx="2" ry="2.700"/><ellipse cx="9.500" cy="6.500" rx="2" ry="2.800"/><ellipse cx="14.500" cy="6.500" rx="2" ry="2.800"/><ellipse cx="19" cy="11" rx="2" ry="2.700"/>`,
};
const REDSK = { spyd: 'spyd', stjernelanse: 'spyd', tordenlanse: 'spyd', segl: 'segl', gloedesvaerd: 'svaerd', bue: 'bue', giftbue: 'bue', armbroest: 'armbroest', stjernekaster: 'kaster' };
const FARVE = { log: '#a8713f', dunk: '#c9a24a', toende: '#7d5a3a', tandhjul: '#aab2ae', skind: '#b98a56', klaede: '#c9bfa6', krystal: '#a04cc4', klump: '#6b6a78', froe: '#d9c58f', koed: '#c4504c', fisk: '#7fa0a8', roe: '#c9739b', skaal: '#9a5230', pil: '#c73a4b', noegle: '#cfd3cd', brynje: '#a88a62', kappe: '#5c7f8f', saek: '#a8804f', armbroest: '#aab2ae', svaerd: '#ff9a4a', mur: '#a8713f', port: '#a8713f', pigge: '#b98a56', torn: '#93a36a', taarn: '#a8713f', lynstang: '#cfd3cd', gryde: '#7b8486', hus: '#b98a56', seng: '#a8713f', varde: '#98a09a', rune: '#a9b3ad', lur: '#d99a4a', klokke: '#d99a4a' };
export const svg = (i, f) => `<svg class="ik" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"${f || FARVE[i] ? ` style="color:${f || FARVE[i]}"` : ''}>${S[i] || S.kasse}</svg>`;
export const findes = i => !!S[i];
// Ikon for en ting, et redskab, et byggeri, en seng eller et bålsalt ud fra dens id.
export function ikon(D, k) {
  if (k.startsWith('byg:')) k = k.slice(4);
  if (k.startsWith('salt:')) return svg('flamme', '#' + (D.SALT[k.slice(5)]?.f ?? 0xff7a2f).toString(16).padStart(6, '0'));
  const t = D.TING[k]; if (t) return svg(S[t.i] ? t.i : 'kasse', t.f && parseInt(t.f.slice(1, 3), 16) < 80 && parseInt(t.f.slice(3, 5), 16) < 80 ? '#77758a' : t.f); // meget mørke farver kan ikke ses på tavlen
  const r = D.REDSKAB[k]; if (r) { const i = REDSK[k] || (r.slags === 'naer' ? 'svaerd' : r.slags === 'fjern' ? 'bue' : r.slags); return svg(i, ['', '#a8804f', '#a9b4b8', '#b06ad0'][i === 'brynje' ? r.trin : 0]); }
  if (D.SENGE?.[k]) return svg('seng'); if (S[k]) return svg(k); return svg('hus');
}
