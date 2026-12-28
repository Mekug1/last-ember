// Grafikprofiler. Reglen: et skarpt billede går forud for effekter. Bliver telefonen for langsom, ryger effekterne først, og opløsningen har en bund.
export const PROFILER = {
  //          ud: skærmens skarphed højst, sc: verdenens, bund: mindste andel af sc, ms: kantudjævning, sk: skyggekort, kasse: skyggens rækkevidde
  telefon: { navn: 'Phone', ud: 2.5, sc: 1.75, bund: .77, ms: 4, sk: 1024, kasse: 21, lygte: 0, spejl: 0, glod: 1, striber: 0, lys: 1, bladlys: 0, naer: 21, traeer: 76, bund2: 28, graes: 13, aniso: 4 },
  ipad:    { navn: 'iPad', ud: 2, sc: 1.5, bund: .8, ms: 4, sk: 2048, kasse: 25, lygte: 1, spejl: .33, glod: 1, striber: 1, lys: 1, bladlys: 0, naer: 26, traeer: 88, bund2: 34, graes: 16, aniso: 8 },
  pc:      { navn: 'PC', ud: 2, sc: 2, bund: .6, ms: 4, sk: 2048, kasse: 27, lygte: 1, spejl: .5, glod: 1, striber: 1, lys: 2, bladlys: 1, naer: 33, traeer: 100, bund2: 40, graes: 20, aniso: 8 },
};
export function enhed() { // iPad kalder sig Mac, men har berøringsskærm
  const n = navigator, u = n.userAgent || '', kort = Math.min(screen.width, screen.height); if (/iPhone|iPod/.test(u)) return 'telefon'; if (/iPad/.test(u) || /Mac/.test(u) && n.maxTouchPoints > 1) return 'ipad';
  if (/Android/.test(u)) return kort < 600 ? 'telefon' : 'ipad'; return matchMedia('(pointer: coarse)').matches && kort < 600 ? 'telefon' : 'pc';
}
// Holder farten. Et trin ned skal kunne mærkes; ellers er det skærmen eller strømsparing, der sætter grænsen (30 billeder i sekundet), og trinet tages tilbage.
export class Fart {
  constructor(skift) { this.skift = skift; this.nul(); }
  nul() { this.trin = 0; this.ro = 5; this.d = 1 / 60; this.t = 0; this.foer = 0; this.stop = false; }
  tag(dt, maks) {
    if (!(dt > 0 && dt <= .1)) return; if (this.ro > 0) { this.ro -= dt; this.d = this.d * .9 + dt * .1; return; } // ro, mens siden henter og gør klar
    this.d += (dt - this.d) * .04; this.t += dt; if (this.t < 2.5) return; this.t = 0;
    if (this.foer) { const f = this.foer; this.foer = 0; if (this.d > f * .94 && this.d < .04) { this.trin--; this.stop = true; this.skift(this.trin); return; } }
    if (this.stop && this.d < .04 || this.d < .0215 || this.trin >= maks) return; this.foer = this.d; this.trin = Math.min(maks, this.trin + (this.d > .045 ? 2 : 1)); this.ro = 1; this.skift(this.trin);
  }
}
