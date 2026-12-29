# Hold the Ember i Unreal

Planen for spillet, som den så ud 28. december 2026. Testudgaven i dette projekt er trin 0.

## Kort fortalt

Hold the Ember bliver et overlevelsesspil for 6 spillere, hvor den sidste overlevende vinder. Alle vågner i en mørk skov med en døende glød i hænderne og bygger resten selv: bål, værktøj og base.

Dit bål er din livline. Så længe det brænder, kommer du tilbage, når du dør. Når det er gået ud, er næste død den sidste.

- **Med venner:** en runde på 60 minutter. Computeren fylder de tomme pladser.
- **Alene:** samme regler med længere dage, og man kan gemme og spille videre.
- **Stemning:** primitive våben, mørke, ild og tåge. Ingen skydevåben.
- **Platform:** Unreal Engine 5.9 på Windows.

## En runde på 60 minutter

En runde varer tre døgn. Hvert døgn har 13 minutters dag og 7 minutters nat.

| Døgn | Minutter | Dagen | Natten |
| --- | --- | --- | --- |
| 1 | 0–20 | Få ild i gløden, byg et skur, lav stenøkse og værkbænk | Overlev. De andres bål kan ses i mørket |
| 2 | 20–40 | Bedre våben og stærkere base | Nu kan det betale sig at stjæle gløder |
| 3 | 40–60 | Mulmet lukker ind og presser alle sammen | Den sidste nat afgør, hvem der vinder |

Man skal hurtigt kunne lave en base og starte for sig selv, også når det er mørkt. Et lille skur skal kunne stå på et par minutter.

## Bål, død og Skygger

Man er først ude, når ens bål er slukket, og man dør bagefter. Derfor er basen vigtigere end den enkelte kamp.

```mermaid
flowchart LR
  A[Du spiller] --> B[Du dør] --> C{Brænder dit bål?}
  C -- ja --> D[Du vågner ved bålet] --> A
  C -- nej --> E[Du bliver en Skygge: kan drille, ikke vinde]
```

### Bålet

- Det skal have brænde. Bliver det glemt, går det ud.
- Det kan ses langt væk om natten. Lys giver tryghed og afslører dig på samme tid.
- Man kan stjæle en glød fra en andens bål og bære den hjem. Det gør ens eget bål stærkere.

### Skyggerne

Skyggerne er ikke monstre, som computeren styrer. En Skygge er en spiller, der er helt ude, så ingen skal sidde og vente på næste runde.

En Skygge kan ikke dræbe nogen eller vinde, men den kan:

- puste lygter ud
- lave hovslag og hvisken lige bag de levende
- skræmme dyr op, så de afslører, hvor nogen gemmer sig

Jo færre der er tilbage, jo mere uhyggelig bliver skoven.

## Base, værktøj og våben

Man får intet foræret ud over gløden. Alt laves i denne rækkefølge:

1. Kviste og sten samles med hænderne
2. Bål
3. Stenøkse og hakke. Hakken laver klipper om til sten
4. Værkbænk
5. Skur, dør og hegn
6. Våben og bedre værktøj

Basen bygges af færdige dele, der klikker sammen: gulv, væg, dør og tag. Man vælger selv, hvor bålet og basen skal ligge.

Våbnene er primitive. Tallene er fra browserspillet, hvor en spiller har 100 i helbred. De er lavet til kamp mod dyr og røvere og skal justeres til kamp mellem spillere.

| Våben | Skade | Slag, der dræber | Rækkevidde | Pris |
| --- | --- | --- | --- | --- |
| Askespyd | 20 | 5 | 3,4 m | 6 træ, 2 skrot |
| Moseklinge | 26 | 4 | 2,6 m | 4 træ, 18 skrot |
| Langbue | 26 | 4 | 30 m | 12 træ, 2 stof |
| Armbrøst | 55 | 2 | 36 m | 15 træ, 28 skrot |

## Kortet og Mulmet

Kortet er cirka 1 km på tværs. De 6 spillere starter i en ring 350 meter fra midten, så der også er 350 meter til hver nabo. Det er godt et minuts gang: tid nok til at bygge i fred, men tæt nok på til at se røg og lys.

Mulmet er mørket omkring kortet. Det lukker langsomt ind i det sidste døgn, så to spillere ikke bare kan sidde i hver sin base til tiden er gået.

De fire landskaber fra browserspillet kan give hver sin grund til at tage på tur:

| Landskab | Det finder man | Det er farligt |
| --- | --- | --- |
| Duskpines | Skrot, bær, svampe, havre | Ulve og vildsvin |
| Frostfen | Skrot, stof, bær | Kulde, los og moskusokse |
| Cinderlands | Kul, olie, skrot | Hugorme og vildsvin |
| Fiddler’s Mire | Svampe, frø, stof | Hugorme og vildsvin |

## Computerspillere og singleplayer

### Computerspillere

Computeren fylder op, så der altid er 6 på kortet. En computerspiller skal kunne:

- holde sit bål i live
- bygge en færdigtegnet base trin for trin
- slås, flygte og stjæle gløder

At samle og bygge frit som et menneske er meget sværere at lave. Derfor får de færdige baser.

### Singleplayer

- Dagene er længere, for eksempel 30 minutter, og Mulmet rykker langsommere.
- Spillet gemmer automatisk, og der er kun én gemt udgave pr. verden. Ellers kan man hente et gammelt spil, hver gang bålet går ud.
- De fire vagter kan måske komme tilbage som hjælpere, man kan finde og vække.

## Det tager vi med fra browserspillet

[Browserudgaven](https://github.com/Mekug1/hold-the-ember) har allerede regler, tal, lyde og modeller, der kan genbruges. Koden er JavaScript og skal skrives om til Unreal, men tallene og idéerne kan flyttes direkte.

| Del | Hvor den ligger | Brug i Unreal |
| --- | --- | --- |
| Tal for ting, våben, dyr og opskrifter | design/indhold.js | Tabeller, der er lette at justere |
| Regler for bål, sult, kulde og kamp | sim.js | Forbillede for den nye kode |
| Røvere, der stjæler gløder | sim.js | Udgangspunkt for computerspillerne |
| 33 modeller af træer, sten og kister | grafik/assets/modeller.json | Skal konverteres. Gode som pladsholdere |
| Lyde | lyd/ | Kan bruges, som de er |

Lydene og det meste af grafikken er CC0, altså fri brug. Træer og buske er lavet med ez-tree under MIT-licens, så licensteksten skal følge med spillet.

Vinterhjulet, sagnene og de gamle Skygger bliver i browserudgaven, som stadig er god til samarbejde på telefonen.

## Byggeplan

### Trin 0: testudgaven i browseren

Reglerne prøves af i [Last Ember](https://mekug1.github.io/last-ember/), før noget bygges i Unreal. Det er dig mod fem computerspillere med døgn på 4 minutter i stedet for 20.

Testudgaven har ingen sidste dag. Man vinder kun ved at være den sidste, der er tilbage, og Mulmet står stille om kortet. Efter 8 minutter begynder computerspillerne at lede efter kamp, så en runde altid får en vinder. Planen ovenfor med 60 minutter og et Mulm, der lukker ind, er ikke ændret endnu.

Reglerne ligger i `kamp.js`, og alle tal ligger i `design/kamp.js`. Begge filer kan gives videre til Claude Code som forbillede.

Kortet er 740 meter på tværs, og der er 250 meter til hver nabo. Man finder de andre ved røgen om dagen og ildskæret om natten. Ved hver startplads står der altid klipper og træer, og hegn og port koster både træ og sten.

32 runder med seks computerspillere gav disse tal:

| Målt | Resultat |
| --- | --- |
| Rundens længde | typisk 17 minutter, fra 10 til 50 |
| Første spiller er ude | efter cirka 8 minutter |
| Tyverier pr. runde | 8 |
| Fire spillestile | jægeren vinder oftest (28 %), den forsigtige næsten aldrig (3 %) |
| Spyddet | står for de fleste drab og er måske for billigt |

Det kan kun mennesker svare på:

- [ ] Er starten med gløden spændende?
- [ ] Tør man stjæle en glød, og føles det godt at få den hjem?
- [ ] Er det sjovt at være Skygge?
- [ ] Er der for lidt eller for meget at lave om dagen?

### Trin 1 til 9: Unreal

Vi begynder med dig mod én computerspiller på et lille kort. Koden laves til flere spillere fra dag ét, for det er svært at tilføje bagefter.

| Trin | Vi laver | Færdigt, når |
| --- | --- | --- |
| 1 | Tæt skov, nat, tåge og ét bål | Det kører cirka 60 billeder i sekundet i 1440p på din pc |
| 2 | Starten med den døende glød | Man kan både nå det og fejle |
| 3 | Stenøkse, værkbænk og bygning | Et skur står på et par minutter |
| 4 | Dag, nat og Mulmet | En runde på 60 minutter kører fra start til slut |
| 5 | Én computerspiller | Den kan slå dig |
| 6 | Gem og spil videre | Verden er den samme, når man åbner spillet igen |
| 7 | En ven over nettet | To pc’er kan spille en hel runde |
| 8 | 6 spillere og Skygger | En hel aften med venner fungerer |
| 9 | Lyd, menuer og grafik i lav, mellem og høj | Venner med svagere pc’er kan være med |

## Åbne valg

Disse ting er ikke afgjort. Forslagene er et udgangspunkt, indtil du vælger noget andet.

| Spørgsmål | Forslag |
| --- | --- |
| Hvad koster det at komme tilbage? | 30 sekunders ventetid og noget af bålets brænde |
| Mister man sine ting, når man dør? | Ja, de ligger på stedet, og andre kan tage dem |
| Kan et slukket bål tændes igen? | Ja, men kun med en glød, man har stjålet |
| Hvad hvis flere lever efter 60 minutter? | Mulmet dækker hele kortet, og den, der holder længst, vinder. Testudgaven prøver i stedet uden tidsgrænse |
| Første- eller tredjeperson? | Førsteperson, som i browserspillet |
| Kan man spille på hold? | Alle er for sig selv. Hold kan komme senere |
| Hvordan finder man hinanden over nettet? | En af jer er vært. Løsningen vælges før trin 7 |

En browserudgave venter til senere. Unreal 5.9 kan lave spil til browseren på forsøgsbasis, men [uden Nanite og de bedste skygger](https://www.3dart.it/en/unreal-engine-5-9-ai-agents-canvas-web-new-eula/).

## Sådan kommer du i gang på pc’en

Pc’en har et RTX 3080 og 32 GB RAM, og det er nok til projektet. Sæt mindst 150 GB af på en SSD.

1. Installer Unreal Engine 5.9 fra Epic Games Launcher. Den [udkom 10. december 2026](https://patchbot.io/games/unreal-engine/articles/2638-59-released).
2. Installer Visual Studio 2026, og vælg de pakker, der står på [Epics side om Visual Studio](https://dev.epicgames.com/documentation/en-us/unreal-engine/setting-up-visual-studio-development-environment-for-cplusplus-projects-in-unreal-engine).
3. Installer Claude Code.
4. Lav et nyt projekt i Unreal: First Person, C++, med navnet HoldTheEmber.
5. Gå til Edit > Plugins, og slå All Toolsets til. Tjek, at Unreal MCP også er slået til. Genstart editoren.
6. Gå til Edit > Editor Preferences > Model Context Protocol, og tryk Generate Client Config.
7. Åbn Claude Code i projektmappen, mens Unreal kører. Skriv `/mcp`, og se, at unreal-mcp er forbundet.
8. Kopiér hele dette dokument ind sammen med teksten herunder.

```
Her er designet til mit spil Hold the Ember. Læs det hele først.
Vi begynder kun med trin 1 i byggeplanen: tæt skov, nat, tåge og ét bål.
Læg reglerne i C++, og lav koden til flere spillere fra starten.
Sæt versionsstyring op, og gem en version, før du ændrer noget stort.
Stil mig de spørgsmål, du mangler svar på, før du går i gang.
```

Forbindelsen mellem Claude Code og Unreal er [stadig på forsøgsstadiet](https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor), så gem ofte.

Bliv på Unreal 5 hele vejen. Unreal Engine 6 [kommer uden Blueprints](https://www.3dart.it/en/unreal-engine-5-9-ai-agents-canvas-web-new-eula/) og bruger et andet system, så et skift midt i projektet vil koste meget arbejde.
