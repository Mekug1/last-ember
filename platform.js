// Alt, der afhænger af, hvor spillet ligger: rum til co-op, sky-gem og låsen til testmenuen. Resten af spillet er ens alle steder.
// index.html vælger udgaven med <meta name="gv-platform" content="web">. Uden den er det Claude-siden. Grænsefladen står i README.md.
const navn = document.querySelector('meta[name="gv-platform"]')?.content === 'web' ? 'web' : 'claude';
export const platform = { navn, ...await import('./platform/' + navn + '.js') };
