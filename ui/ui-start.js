// Startskærm, kald (klasser), spil med en ven, indstillinger, hjælp, pause og slutskærme.
import { svg } from './ui-ikoner.js';
import { esc, kp } from './ui-tavler.js';

export const STD = { navn: '', klasse: 'vandrer', foelsom: 1, vendY: false, venstre: false, knap: 1, autoLoeb: false, mus: 1, musik: .7, effekter: 1, grafik: 'auto', rystelser: true, setIntro: false };
export const GRAFIK = ['auto', 'telefon', 'ipad', 'pc'];
export function hentInd() { try { const i = { ...STD, ...JSON.parse(localStorage.getItem('gv-ind') || '{}') }; if (!GRAFIK.includes(i.grafik)) i.grafik = 'auto'; return i; } catch { return { ...STD }; } }
export function gemInd(o) { try { localStorage.setItem('gv-ind', JSON.stringify(o)); } catch {} }

// Vinterhjulet som SVG. hak = hvor langt vinteren er drejet.
export function hjul(maal, hak, tyk = 22, mk = 1) {
  let s = `<circle r="${98 - tyk / 2}" fill="none" stroke="#9a6d42" stroke-width="${tyk}"/><circle r="98" fill="none" stroke="#5a3b22" stroke-width="2.500"/><circle r="${98 - tyk}" fill="none" stroke="#5a3b22" stroke-width="2.500"/>`;
  for (let i = 1; i <= maal; i++) { const st = i % 15 === 0, l = st ? .86 : i % 5 === 0 ? .66 : .4; s += `<path transform="rotate(${(180 + i * 360 / maal).toFixed(2)})" d="M0 ${-96}V${(-96 + tyk * l * mk).toFixed(1)}" stroke="${i <= hak ? '#ffd873' : '#3a2517'}" stroke-width="${st ? 4 : 2.600}" stroke-linecap="round"/>`; }
  return `<svg viewBox="-100 -100 200 200" aria-hidden="true">${s}</svg>`;
}
export const hjulVinkel = (maal, hak) => -hak * 360 / maal;

function skov() { // silhuet til forsiden: tre lag graner, fire stenvagter og ét bål
  let r = 11; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const lag = (y, n, h, f) => { let d = `M-20 720V${y}`; for (let i = 0; i <= n; i++) { const x = -20 + i * 1040 / n + (R() - .5) * 22, q = h * (.6 + R() * .7), b = q * .2; d += `L${(x - b).toFixed(0)} ${y}L${(x - b * .55).toFixed(0)} ${(y - q * .36).toFixed(0)}L${(x - b * .72).toFixed(0)} ${(y - q * .34).toFixed(0)}L${x.toFixed(0)} ${(y - q).toFixed(0)}L${(x + b * .72).toFixed(0)} ${(y - q * .34).toFixed(0)}L${(x + b * .55).toFixed(0)} ${(y - q * .36).toFixed(0)}L${(x + b).toFixed(0)} ${y}`; } return `<path d="${d}V720Z" fill="${f}"/>`; };
  const gran = (x, y, h) => { let d = `M${x - 9} ${y}V${y - h * .1}`; const n = 5; for (let i = 0; i < n; i++) { const yy = y - h * (.1 + i * .17), b = h * .2 * (1 - i / (n + .6)); d += `L${(x - b).toFixed(0)} ${yy.toFixed(0)}L${(x - b * .45).toFixed(0)} ${(yy - h * .17).toFixed(0)}`; } d += `L${x} ${y - h}`; for (let i = n - 1; i >= 0; i--) { const yy = y - h * (.1 + i * .17), b = h * .2 * (1 - i / (n + .6)); d += `L${(x + b * .45).toFixed(0)} ${(yy - h * .17).toFixed(0)}L${(x + b).toFixed(0)} ${yy.toFixed(0)}`; } return `<path d="${d}L${x + 9} ${y - h * .1}V${y}Z" fill="#081214"/>`; };
  const sten = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-17 0-14-52-7-66-6-82 0-90 7-82 8-66 15-50 17 0z" fill="#0b1719"/>`;
  return `<svg class="sk" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="gvh" x2="0" y2="1"><stop stop-color="#0c1c24"/><stop offset=".62" stop-color="#2b5a5a"/><stop offset="1" stop-color="#7f6a4a"/></linearGradient><radialGradient id="gvg"><stop stop-color="#ffc062"/><stop offset=".22" stop-color="#ff8a36" stop-opacity=".75"/><stop offset="1" stop-color="#ff7a2f" stop-opacity="0"/></radialGradient></defs>
  <rect width="1000" height="700" fill="url(#gvh)"/>${lag(400, 34, 170, '#1f4646')}${lag(452, 25, 230, '#16333a')}<ellipse cx="500" cy="478" rx="300" ry="170" fill="url(#gvg)"/>${sten(400, 498, .95)}${sten(446, 484, .78)}${sten(554, 484, .78)}${sten(600, 498, .95)}<path d="M-20 720V500Q300 470 500 490T1020 482V720Z" fill="#0d1b1d"/><g transform="translate(-60 -124)"><path d="M560 566c4 18 24 26 24 46 0 10-10 16-24 16s-24-6-24-16c0-14 12-18 12-32 6 4 10 10 10 16 4-6 6-18 2-30z" fill="#ff9a3c"/><path d="M561 594c6 8 11 13 11 21 0 6-5 9-11 9s-11-3-11-9c0-7 7-11 11-21z" fill="#ffe39a"/></g>${gran(70, 700, 430)}${gran(215, 720, 330)}${gran(845, 720, 360)}${gran(965, 700, 460)}</svg>`;
}

export function lavStart(C) {
  const { D } = C, T = C.tilstand, S = C.start, ind = C.ind;
  const web = C.platform === 'web', G = () => T.gem ||= { ind: '', kode: '' };
  const niveau = k => { const x = C.meta.kl?.[k] || 0, q = D.KLASSER[k].krav; return x >= q[1] ? 3 : x >= q[0] ? 2 : 1; };
  const gemt = () => { try { return S.harGemt?.() || null; } catch { return null; } };
  const sted = g => D.HJUL ? `Notch ${g.dag} of ${D.MAAL}` : `Day ${g.dag}`;

  function forside() {
    const g = gemt(); return `${C.eget ? skov() : ''}<div class="gv-forside"><div><h1>Hold the Ember</h1><p class="und">${esc(D.TEKST?.undertitel || 'Keep the fire. Tell the night away.')}</p></div>
      <div class="val">${g ? kp(`Continue <small>${esc(sted(g))}</small>`, 'fortsaet', [], { i: 'flamme' }) : ''}${kp('New game', 'aabn', ['kald', { til: 'nyt' }], { i: g ? 'gnist' : 'flamme', k: g ? 'to' : '' })}${kp('Play with a friend', 'aabn', ['ven'], { i: 'venner', k: 'to' })}
      <div class="sm">${kp('Quests', 'aabn', ['opgaver'], { k: 'to' })}${kp('Help', 'aabn', ['hjaelp'], { k: 'to' })}${kp('Settings', 'aabn', ['valg'], { k: 'to' })}</div></div></div>`;
  }
  const navnefelt = () => `<label><b>Your name</b><input class="gv-ind" data-s="navn" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Type a name" value="${esc(ind.navn)}"></label>`;
  const skyder = (n, k, a, b, t) => `<label class="gv-stil"><span>${n}</span><input type="range" min="${a}" max="${b}" step="${t}" value="${ind[k]}" data-s="${k}"></label>`;
  const valg = (n, k, l) => `<div class="gv-stil"><span>${n}</span><div class="gv-valg" role="group" aria-label="${n}">${l.map(([v, t]) => `<button class="${ind[k] === v ? 'til' : ''}" data-h="indstil" data-a="${esc(JSON.stringify([k, v]))}" aria-pressed="${ind[k] === v}">${t}</button>`).join('')}</div></div>`;
  const janej = [[false, 'Off'], [true, 'On']];

  // Flyt et gemt spil: Claude-siden kopierer, spillets egen adresse henter ind. Gruppen vises kun, når main.js kan det.
  function flytGem() {
    const g = G(), fejl = t => t ? `<p class="gv-fejl" role="alert">${esc(t)}</p>` : '', ok = t => t ? `<p class="gv-note" role="status"><b>${esc(t)}</b></p>` : ''; let r = '';
    if (!web && S.eksporterGem) r += `<h3 class="gv-h3">Your save</h3><p class="gv-note">Copy your progress to move it to another address.</p><div class="gv-kn">${kp(g.kopi ? 'Copied' : 'Copy save', 'kopiGem', [], { k: 'to' })}</div>${fejl(g.fejl)}`
      + (g.ud ? `<p class="gv-note">Tap Copy save once more. If that doesn’t work, select all the text here and copy it.</p><textarea class="gv-ind gem" data-s="gemUd" readonly aria-label="Your save as text">${esc(g.ud)}</textarea>` : '');
    if (web && S.importerGem && !C.iSpil) { const n = gemt(); r += `<h3 class="gv-h3">Your save</h3><p class="gv-note">Paste a save you copied from the game on Claude.</p><div class="gv-indsaet"><input class="gv-ind" data-s="gem" aria-label="Paste your save" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Paste your save" value="${esc(g.ind)}">${T.sikker === 'hentGem' ? '' : kp(g.vent ? 'Loading' : 'Load', 'hentGem', [], { fra: g.vent })}</div>`
      + (T.sikker === 'hentGem' ? `<p class="gv-note">This replaces ${n ? `your saved game (${sted(n).toLowerCase()}), callings and amber` : 'your callings and amber'} on this device.</p><div class="gv-kn">${kp('Replace', 'hentGemJa', [], { k: 'fare' })}${kp('Cancel', 'spoerg', [null], { k: 'to' })}</div>` : '') + fejl(g.fejl) + ok(g.ok); }
    if (web && S.laasOp) r += `<h3 class="gv-h3">Test menu</h3>` + (C.oplaast ? ok('The test menu is on.') : `<div class="gv-indsaet"><input class="gv-ind" data-s="laas" aria-label="Test menu code" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Code" value="${esc(g.kode)}">${kp('Unlock', 'laasOp', [], { k: 'to', fra: g.venter })}</div>${fejl(g.laasFejl)}`);
    return r;
  }
  // Skal kaldes direkte fra trykket. Safari kræver, at udklipsholderen får løftet om teksten med det samme.
  async function kopier(tekst) {
    if (window.ClipboardItem && navigator.clipboard?.write) { const b = tekst.then(t => new Blob([t], { type: 'text/plain' })); b.catch(() => {}); return navigator.clipboard.write([new ClipboardItem({ 'text/plain': b })]); }
    return navigator.clipboard.writeText(await tekst);
  }

  const TAVLE = {
    kald() {
      const v = T.kald || ind.klasse, K = D.KLASSER[v] || Object.values(D.KLASSER)[0], ejer = C.meta.ejet.includes(v), til = T.arg.til, g = til === 'nyt' && gemt(), lv = niveau(v), x = C.meta.kl?.[v] || 0;
      return { titel: 'Choose your calling', rav: 1, krop: `<h3 class="gv-h3">${esc(K.n)}</h3><p>${esc(K.d)}</p>${K.evne ? `<p style="margin-top:.4em!important"><b>${esc(K.evne.n)}:</b> ${esc(K.evne.d)}</p>` : ''}<p style="margin-top:.4em!important;color:#c5cfc0">${lv < 3 ? `${esc(K.maal)} to reach rank ${lv + 1}: ${x} of ${K.krav[lv - 1]}.` : 'Highest rank reached.'}</p>
        <h3 class="gv-h3">All callings</h3><div class="gv-klasser">${Object.entries(D.KLASSER).map(([k, q]) => { const e = C.meta.ejet.includes(k); return `<button class="gv-klasse ${k === v ? 'til' : ''}" data-h="kald" data-a='["${k}"]' aria-pressed="${k === v}"><b>${esc(q.n)}</b><span>${e ? 'Rank ' + niveau(k) : svg('laas') + q.pris + ' amber'}</span></button>`; }).join('')}</div>`,
        bund: `<div class="om"><span>${g ? `This replaces your saved game (${sted(g).toLowerCase()}).` : ''}</span></div><div class="kn">${!ejer ? kp(`Buy for ${K.pris} amber`, 'koeb', [v], { fra: C.meta.rav < K.pris }) : til === 'nyt' ? kp('Light the fire', 'nyt', [v], { i: 'flamme' }) : kp('Choose ' + esc(K.n), 'tagKald', [v])}</div>` };
    },
    ven() {
      const n = C.net, t = n.tilstand, K = D.KLASSER[ind.klasse] || D.KLASSER.vandrer, fejl = T.fejl || n.fejl ? `<p class="gv-fejl" role="alert" style="margin-top:.7em!important">${esc(T.fejl || n.fejl)}</p>` : '';
      if (t === 'utilgaengelig') return { titel: 'Play with a friend', lav: 1, krop: `<p>${esc(n.fejl || 'You can’t play together right now.')}</p><p style="margin-top:.6em!important;color:#c5cfc0">${web ? 'Check that you are online, then try again.' : 'You both need to be signed in and have access to this page.'} You can still play alone.</p>`, bund: `<div class="om"></div>${kp('Play alone', 'aabn', ['kald', { til: 'nyt' }])}` };
      if (T.vent) return { titel: 'Play with a friend', lav: 1, krop: `<p class="gv-tom">${T.vent}</p>`, bund: `<div class="om"></div>${kp('Cancel', 'forlad', [], { k: 'to' })}` };
      if (n.kode && n.vaert !== false && ['venter', 'forbundet'].includes(t)) return { titel: 'Play with a friend', lav: 1, krop: `<div class="gv-spil" style="min-height:0"><p>Ask your friend to open the game, tap Play with a friend and type this code.</p><div class="gv-kode" aria-label="Code ${esc([...n.kode].join(' '))}">${esc(n.kode)}</div><div class="gv-kn">${kp(T.kopi ? 'Copied' : 'Share code', 'delKode', [], { k: 'to' })}</div>
        <p role="status"><b>${n.venner?.length ? esc(n.venner.map(v => v.navn).join(' and ')) + (n.venner.length > 1 ? ' have joined' : ' has joined') : 'Waiting for your friend'}</b></p></div>`, bund: `<div class="om"><span>${C.iSpil ? 'The code works for as long as you play.' : 'Your friend can also join later.'}</span></div><div class="kn">${kp('Close room', 'forlad', [], { k: 'to' })}${C.iSpil ? kp('Back to game', 'luk') : kp('Light the fire', 'sammen', [], { i: 'flamme' })}</div>` };
      if (n.vaert === false && t === 'forbundet') return { titel: 'Play with a friend', lav: 1, krop: `<p class="gv-tom">${C.iSpil ? 'You are playing with ' + esc(n.venner?.map(v => v.navn).join(' and ') || 'your friend') + '.' : 'You’re in. The game starts when your friend lights the fire.'}</p>`, bund: `<div class="om"></div>${kp('Leave game', 'forlad', [], { k: 'fare' })}` };
      const g = gemt(); return { titel: 'Play with a friend', lav: 1, krop: (C.iSpil ? '' : navnefelt()) + `<div class="gv-raek" ${C.iSpil ? 'hidden' : ''}>${svg('evne')}<div class="m"><b>${esc(K.n)}</b><p>${esc(K.d)}</p></div>${kp('Change', 'aabn', ['kald', { til: 'ven' }], { k: 'to' })}</div>${fejl}
        <h3 class="gv-h3">Invite a friend</h3><div class="gv-kn">${C.iSpil ? kp('Get a code', 'opret', ['nu']) : kp('New game together', 'opret', ['nyt']) + (g ? kp(`Continue together (${sted(g).toLowerCase()})`, 'opret', ['gemt'], { k: 'to' }) : '')}</div>`
        + (C.iSpil ? '' : `<h3 class="gv-h3">Got a code?</h3><div style="display:grid;gap:.6em"><input class="gv-ind kode" data-s="kode" maxlength="5" aria-label="Code" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="CODE" value="${esc(T.kode || '')}">${kp('Join', 'deltag')}</div>`) };
    },
    opgaver() {
      const o = C.meta.opg?.l || []; return { titel: 'Quests', rav: 1, krop: `<h3 class="gv-h3">Today’s quests</h3>` + (o.length ? o.map(q => `<div class="gv-raek">${svg(q.f ? 'flueben' : 'rav', q.f ? '#9cc05a' : '')}<div class="m"><b>${esc(q.t)}</b><p>${q.f ? 'Done' : Math.min(q.n, q.m) + ' of ' + q.m}</p></div><b>${q.r} amber</b></div>`).join('') : '<p class="gv-tom">There are no quests today.</p>')
        + `<h3 class="gv-h3">Feats</h3>` + Object.entries(D.BEDRIFTER).map(([k, [n, d, r]]) => `<div class="gv-raek ${C.meta.bed[k] ? '' : 'svag'}">${svg(C.meta.bed[k] ? 'gnist' : 'laas', C.meta.bed[k] ? '#f2c14e' : '')}<div class="m"><b>${esc(n)}</b><p>${esc(d)}</p></div><b>${C.meta.bed[k] ? 'Done' : r + ' amber'}</b></div>`).join('') };
    },
    valg() {
      return { titel: 'Settings', krop: `<h3 class="gv-h3">Controls</h3>${skyder('Look speed', 'foelsom', .4, 2.2, .1)}${matchMedia('(any-pointer: fine)').matches ? skyder('Mouse speed', 'mus', .3, 2.5, .1) : ''}${valg('Invert up and down', 'vendY', janej)}${valg('Move with', 'venstre', [[false, 'Left thumb'], [true, 'Right thumb']])}${valg('Buttons', 'knap', [[.86, 'Small'], [1, 'Medium'], [1.16, 'Large']])}${valg('Always run', 'autoLoeb', janej)}
        <h3 class="gv-h3">Sound</h3>${skyder('Music', 'musik', 0, 1, .05)}${skyder('Effects', 'effekter', 0, 1, .05)}<h3 class="gv-h3">Picture</h3>${valg('Graphics', 'grafik', [['auto', 'Auto'], ['telefon', 'Phone'], ['ipad', 'iPad'], ['pc', 'PC']])}<p class="gv-note">Auto picks what suits your device. Phone runs smoothest and saves battery. PC looks best and needs the most power.</p>${valg('Screen shake', 'rystelser', janej)}${flytGem()}` };
    },
    hjaelp() {
      const r = (i, n, t) => `<div class="gv-raek">${svg(i)}<div class="m"><b>${n}</b><p>${t}</p></div></div>`, v = ind.venstre;
      return { titel: 'Help', krop: r('vind', 'Walk and run', `Put your ${v ? 'right' : 'left'} thumb on the screen and drag. Push past the edge of the ring to run.`) + r('haand', 'Look around', `Drag with your ${v ? 'left' : 'right'} thumb. It also works while you hold the big button.`) + r('oekse', 'Chop and fight', 'Look at what you want to hit and hold the big button. The mark in the middle turns gold at a tree and red at an enemy.') + r('oere', 'Attacks from behind', 'A red wedge shows where an attack comes from when you can’t see it. Turn around or roll.') + r('rul', 'Dodge roll', 'Tap the round arrow while you steer to roll that way. Time it right and the blow misses you. It costs stamina.') + r('laas_paa', 'Lock on', 'With a bow or crossbow, tap the sight button or the enemy. Swipe to switch target, or to look away if there is no other. Tap the button again to let go.') + r('flamme', 'Keep the fire alive', 'Feed it wood. You heal inside the firelight, and most dangers stay out.') + r('lygte', 'Lantern', 'Lights your way and runs down as you use it. It refills by the fire.') + r('saek', 'Pack', 'Eat, switch weapons, and place walls and traps from here.') + r('hammer', 'Track materials', 'Tap Track on anything at the workbench. Blue markers then lead you to what you still need. Tap the blue tag to see the list.') + r('kort', 'Map', 'Tap the round map to see all of it.') + `<h3 class="gv-h3">Mouse and keyboard</h3>` + [['Walk', 'W A S D, Shift to run'], ['Look', 'Click in the forest, then move the mouse'], ['Strike or shoot', 'Left button'], ['Lock on', 'Right button or X'], ['Switch weapon', 'Wheel or Q'], ['Dodge roll', 'C'], ['Use', 'E'], ['Lantern', 'F'], ['Pack, map, missions', 'I, M, J'], ['Eat, bandage', '1, 2'], ['Ability, horn', 'R, B'], ['While you build', 'Left places, right turns'], ['Free the mouse, pause', 'Esc']].map(([n, t]) => `<div class="gv-stil"><span>${n}</span><span class="tast">${t}</span></div>`).join('') + (D.TEKST?.raad?.length ? `<h3 class="gv-h3">Tips</h3>` + D.TEKST.raad.map(t => `<p style="padding:.35em 0!important">${esc(t)}</p>`).join('') : '') };
    },
    pause() {
      return { titel: C.sammen ? 'Menu' : 'Pause', lav: 1, krop: `<div style="display:grid;gap:.6em">${kp('Resume', 'luk', [], { i: 'flamme' })}${kp(C.net.kode || C.sammen ? 'Your friend' : 'Invite a friend', 'aabn', ['ven'], { k: 'to', i: 'venner' })}${kp('Settings', 'aabn', ['valg'], { k: 'to', i: 'tandhjul' })}${kp('Help', 'aabn', ['hjaelp'], { k: 'to', i: 'bog' })}${T.sikker === 'afslut' ? kp('Yes, quit to the start screen', 'afslut', [], { k: 'fare' }) : kp('Save and quit', 'spoerg', ['afslut'], { k: 'to', i: 'hus' })}</div>${C.sammen ? '<p style="margin-top:.8em!important;color:#c5cfc0">The forest doesn’t stop while you play together.</p>' : ''}` };
    },
  };
  // Kald, der kan fejle eller tage tid (netværket)
  async function vent(tekst, f, efter) { const nr = T.nr = (T.nr || 0) + 1; T.fejl = ''; T.vent = tekst; C.tegnTavle(); try { const r = await f(); if (nr !== T.nr) return; T.vent = ''; efter?.(r); } catch (e) { if (nr !== T.nr) return; T.vent = ''; T.fejl = typeof e === 'string' ? e : e?.message || 'That didn’t work. Try again.'; } C.tegnTavle(); C.tegnForside(); }
  const hvem = () => ({ navn: ind.navn.trim() || 'Keeper', klasse: C.meta.ejet.includes(ind.klasse) ? ind.klasse : 'vandrer' });
  const navnOk = () => { if (ind.navn.trim()) return true; T.fejl = 'Type your name first, so your friend can see who you are.'; return false; };
  const GOER = {
    aabn: (n, a) => C.aabn(n, a), luk: () => C.luk(), kald: k => { T.kald = k; }, spoerg: q => { T.sikker = q; },
    koeb(k) { const p = D.KLASSER[k].pris; if (C.meta.rav < p || C.meta.ejet.includes(k)) return; if (S.koeb) { if (!S.koeb(k)) return; } else { C.meta.rav -= p; C.meta.ejet.push(k); S.gemMeta?.(C.meta); } C.indstil('klasse', k); },
    tagKald(k) { C.indstil('klasse', k); C.aabn('ven'); },
    nyt(k) { C.indstil('klasse', k); C.luk(); C.intro(D.TEKST?.indledning, () => S.nyt?.(hvem())); },
    fortsaet() { C.luk(); S.fortsaet?.(hvem()); },
    opret(slags) { if (!C.iSpil && !navnOk()) return; T.slags = slags; vent('Making a code', () => S.opretRum({ ...hvem(), slags }), k => { if (typeof k === 'string') C.net = { ...C.net, tilstand: C.net.tilstand === 'forbundet' ? 'forbundet' : 'venter', kode: k, vaert: true }; }); },
    deltag() { const k = (T.kode || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!navnOk()) return; if (k.length < 5) { T.fejl = 'The code has five characters.'; return; } vent('Finding your friend', () => S.deltag(k, hvem()), () => { C.net = { ...C.net, vaert: false, tilstand: 'forbundet' }; }); },
    sammen() { C.luk(); C.intro(T.slags === 'nyt' ? D.TEKST?.indledningTo : null, () => S.sammen ? S.sammen({ ...hvem(), slags: T.slags }) : T.slags === 'gemt' ? S.fortsaet?.(hvem()) : S.nyt?.(hvem())); },
    forlad() { T.nr = (T.nr || 0) + 1; T.vent = T.fejl = ''; const gaest = C.net.vaert === false; C.net = { tilstand: 'alene' }; S.forladRum?.(); if (gaest && C.iSpil) { C.luk(); C.vis('start'); } },
    async delKode() { const t = `Come and keep the fire alive with me in Hold the Ember. The code is ${C.net.kode}`; try { if (navigator.share) { await navigator.share(web ? { text: t, url: location.origin + location.pathname } : { text: t }); return; } } catch (e) { if (e?.name === 'AbortError') return; } try { await navigator.clipboard.writeText(C.net.kode); T.kopi = true; } catch { T.fejl = ''; } C.tegnTavle(); },
    async kopiGem() {
      const g = G(), felt = document.querySelector('.gv textarea.gem'); g.fejl = ''; if (felt) { felt.focus(); felt.setSelectionRange(0, felt.value.length); let k = false; try { k = document.execCommand('copy'); } catch {} if (k) { g.kopi = true; return; } }
      const tekst = Promise.resolve().then(() => S.eksporterGem()); tekst.catch(() => {});
      try { await kopier(tekst); g.kopi = true; } catch { try { g.ud = await tekst; } catch { g.fejl = 'Your save could not be read. Try again.'; } } C.tegnTavle();
    },
    hentGem() { const g = G(); g.ok = ''; g.fejl = g.ind.trim() ? '' : 'Paste your save first.'; if (!g.fejl) T.sikker = 'hentGem'; },
    async hentGemJa() {
      const g = G(); if (g.vent) return; g.vent = true;
      try { const r = await S.importerGem(g.ind.trim()); g.ind = ''; g.ok = r ? `Save loaded: ${sted(r).toLowerCase()}.` : 'Callings and amber loaded. There was no saved game in it.'; } catch (e) { g.fejl = e?.message || 'That save could not be loaded.'; } g.vent = false; C.tegnTavle(); C.tegnForside();
    },
    async laasOp() {
      const g = G(), kode = g.kode.trim(); if (!kode || g.venter) return; g.venter = true; g.laasFejl = '';
      try { if (await S.laasOp(kode) === true) { C.oplaast = true; g.kode = ''; } else g.laasFejl = 'That code is not right.'; } catch { g.laasFejl = 'The code could not be checked. Try again.'; } g.venter = false; C.tegnTavle();
    },
    indstil: (k, v) => C.indstil(k, v), afslut() { C.luk(); S.afslut?.(); C.vis('start'); }, igen() { S.afslut?.(); C.vis('start'); C.aabn('kald', { til: 'nyt' }); }, hjem() { S.afslut?.(); C.vis('start'); }, videre() { C.slut(null); },
  };
  return { forside, TAVLE, GOER };
}
