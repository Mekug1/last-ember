# Last Ember (Sidste glød)

En testudgave af [Hold the Ember](https://github.com/Mekug1/hold-the-ember): seks spillere, seks bål, og den sidste, der er tilbage, vinder.
Den findes for at prøve reglerne af, før spillet bygges i Unreal Engine. Hele planen står i [UNREAL.md](UNREAL.md).

- `design/kamp.js`: alle tal, man kan skrue på: runde, gløder, tyveri, priser, computerspillernes vaner
- `kamp.js`: reglerne og computerspillerne, uden grafik og uden browser
- `test/runder.mjs`: spiller runder med seks computerspillere og skriver, hvordan de gik: `node test/runder.mjs 40`
- `test/svaer.mjs`: måler sværheden med en klodset testspiller. `test/regler.mjs`: prøver reglerne én for én
- `ui/ui-kamp.js`: skærm, knapper og sider. `main.js`: samler det hele
- `sim.js`, `design/indhold.js`, `grafik/` og `lyd/`: verden, figurer og lyd fra Hold the Ember. Rettet her: flere bål på én gang, en større verden (`VERDEN` i `sim.js`) og klipper, man kan hugge i

Prøv den: `python3 -m http.server` i mappen, og åbn siden i en browser.

## Andres arbejde
three.js, MIT (`three/LICENSE`). Teksturer, modeller og hænder: `grafik/assets/LICENS.md`. Lyde, CC0: `lyd/KILDER.md`. Skrifter, SIL Open Font License 1.1: `ui/OFL.txt`.
