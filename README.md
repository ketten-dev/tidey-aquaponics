# Pico 2

Groeibed voor één plant op de hoek van een Dennerle Nano-Cube, met een zelfstartende sifon en een geiserpomp op lucht. Alles is geprint. Je hebt alleen een luchtpompje, luchtslang 4/6 en wat aquariumsiliconen of zuurvrije vaseline nodig.

![Pico 2 op een 10 L-kubus](renders/overzicht.png)

**Status: proefmodel.** De passing is met de computer gecontroleerd en de platen slicen zonder fouten. Er is nog niets geprint of met water getest. Alle debieten hieronder zijn berekend (geiser ±40 %). De stoot van de geiser is met twee losse berekeningen nagelopen, maar dat is geen meting.

## Waarom een startsifon?

Een hevel begint pas te zuigen als zijn pijp helemaal vol water staat. Het luchtpompje brengt maar 0,14 tot 0,26 liter water per minuut omhoog. In een gewone standpijp van 16 mm loopt zo'n straaltje langs de wand naar beneden: er blijft lucht in de pijp, de hevel start niet en het bed blijft vol. Daarvoor is vijf tot tien keer zoveel water nodig.

Daarom zitten er drie dingen in Pico 2:

- **De smalle keel** (4,8 mm) in de standpijp. Daarin vormt zelfs een straaltje een prop, en die neemt de lucht mee naar beneden. Dit is het belangrijkste deel.
- **Het kapje** over de pijp houdt de ruimte erboven klein. Er hoeft nog maar ongeveer 0,1 ml lucht weg in plaats van 2,5 tot 3 ml.
- **De klok met snorkel** laat het bed tot onderin leeglopen en stopt de hevel daarna. Met alleen het kapje zou het water maar 1 cm zakken.

De grens ligt volgens de berekening rond 0,07 L/min (tussen 0,04 en 0,15). Een bak van 10 L krijgt ongeveer het dubbele. Of de keel in het echt op tijd dichtslaat, weet je pas na stap 1.

## In 3D bekijken

Kijk op [ketten.nl/pico-2](https://ketten.nl/pico-2), of download [Pico2_3D.html](Pico2_3D.html) en dubbelklik erop. Je ziet het geheel in de bak en de drie printplaten, met doorsnede en uit elkaar. Met **Afspelen** zie je een hele ronde: vullen, starten, leeglopen en stoppen. **Sifon dichtbij** en **Geiser dichtbij** laten zien welke weg het water en de lucht nemen; de geiser speelt dan vertraagd. Een hele ronde duurt in het echt twee tot vijf minuten. In beeld gaat het vullen drie tot tien keer zo snel, tenzij je op **Ware snelheid** klikt. Dat waterverloop is berekend (`src/water.js`), niet gemeten. Het gedownloade bestand werkt zonder internet.

## Printen

Open de 3MF's in OrcaSlicer. Printer (P2S, 0,4), PLA en de instellingen per onderdeel zitten erin. Print zonder support en met de deur open of de kap eraf.

| Plaat | Inhoud | Tijd | PLA |
|---|---|---|---|
| `3mf/Pico2_plaat_A_sifontest.3mf` | testpot, klok, kapje, drie standpijpen | 3u39 | 102 g |
| `3mf/Pico2_plaat_B_geiser.3mf` | geiser met drie verlengstukken | 3u23 | 67 g |
| `3mf/Pico2_plaat_C_groeibed.3mf` | groeibed | 6u51 | 240 g |

Print in deze volgorde. Plaat A laat zien of de sifon werkt voordat je bijna zeven uur aan het bed besteedt. Losse onderdelen staan in `3mf/los`.

## Eerst meten

- **Ronde voorhoek.** Het bed past zolang de binnenstraal van de ronde glashoeken hoogstens 26 mm is. Dennerle geeft die maat niet op. Meet bij de 10 L vanaf de zijruit tot waar de bocht begint. Bij de 20 en 30 L komt het bed niet in de buurt van die hoeken.
- **Glasdikte.** De haken zijn gemaakt voor 5 mm glas (gleuf 5,8).

## Stap 1: sifon testen in de testpot

1. Smeer de conus van standpijp L (cijfer 6) dun in met vaseline en druk hem met een draai in de pot.
2. Klik het kapje op de pijp. Zet de klok erop met de snorkel iets linksom van het gootje en draai hem rechtsom vast (pijl DICHT).
3. Zet de pot op een glas of maatbeker. De pijp steekt 30 mm uit.
4. Laat gelijkmatig 200 ml water per minuut inlopen, bijvoorbeeld uit een fles met een klein gaatje. Meet het met een maatbeker en een stopwatch.
5. Werkt dat, ga dan naar 120, 90 en 60 ml per minuut. Doe bij elke stand vijf rondes.
6. Doe het nog eens zonder kapje. Start hij dan net zo goed, dan kan het kapje weg.

Goed is: hij start nadat het water de rand van de pijp bereikt, loopt in één keer leeg tot ongeveer 1 cm en slaat dan met een slurp af. Voordat hij start, kan het een tijdje langs de wand sijpelen. Voor een bak van 10 L moet hij bij 90 ml per minuut vijf van de vijf keer starten, voor 20 en 30 L bij 120 ml.

| Wat je ziet | Wat je doet |
|---|---|
| Water druppelt over de rand, geen start | Kijk of het kapje recht zit en of de keel (4,8 mm) schoon is. Probeer meer water per minuut. |
| Peil blijft onder de rand hangen, water langs de conus | De conus lekt: siliconen in plaats van vaseline. |
| Peil blijft ongeveer 1 cm onder de rand hangen, water uit de pijp | Alleen de keel zuigt en de pijp eronder blijft leeg. Houd de uitloop even dicht of in water. |
| Hij blijft slurpen en slaat niet af | Maak de snorkel vrij van draadjes en kijk of het gootje leegloopt. |
| De pijp zakt tot de kraag of klemt te hoog | Pas `CONUS_SPEL` aan in `src/params.js`, vóór je het bed print. 0,1 mm scheelt ruim 3 mm hoogte. |

## Stap 2: geiser

![Doorsnede van de geiser](renders/geiser.png)

1. Druk de voet onder de kamer en de luchtslang op de tuit.
2. Steek de verlengstukken in de kamer: **10 L één, 20 L twee, 30 L drie**. Ligt er een dikke bodemlaag in de bak, laat er dan één weg. Een dun laagje siliconen maakt de naden dicht.
3. Steek de stijgbuis in het bovenste verlengstuk, met de spitse kant onder.
4. Schuif de buis van onderaf door de huls van het bed. Druk de sproeikap erop tot de kraag binnenin over de huls valt; die houdt het water tegen dat anders langs de buis terugloopt in de bak. Klik de klem direct onder het bed om de buis en leg de luchtslang in het oog.

Stel de lucht in op ongeveer 1 L/min. Meten gaat met een omgekeerde fles van 0,5 L onder water: die moet in 30 seconden vol zijn. Bij een bak van 10 L is 0,5 L/min lucht waarschijnlijk te weinig om de sifon te starten. Een grotere pomp heeft een T-stuk met kraantje nodig om lucht af te blazen.

| Berekende opbrengst | 0,5 L/min lucht | 1 L/min | 1,25 L/min | 1,5 L/min |
|---|---|---|---|---|
| 10 L | 0,08 L/min | 0,14 | 0,17 | 0,20 |
| 20 L | 0,10 | 0,21 | 0,23 | 0,66, doorlopend |
| 30 L | 0,13 | 0,26 | 0,27 | 0,85, doorlopend |

Tot 1,25 à 1,5 L/min spuit hij in stoten: bij 0,5 L/min elke vijf seconden, bij 1 L/min elke tweeënhalve seconde. Daarboven wordt het een doorlopende stroom, met drie tot vier keer zoveel water. Start de sifon niet betrouwbaar, zet de lucht dan iets hoger. Blijf bij 20 en 30 L onder 1,25 L/min: een doorlopende stroom voert bijna evenveel water aan als de sifon onderin kan afvoeren (0,85 L/min), en dan slaat hij niet meer af. Wordt de geiser na een tijd zwakker, maak dan de sleuven in de voet schoon.

## Stap 3: plaatsen

![Doorsnede van het geheel](renders/doorsnede.png)

1. Hang het lege bed met de haken over de achterhoek van de bak. De luchtslang loopt achter de schuine hoek langs.
2. Plaats de standpijp, het kapje en de klok zoals in de testpot. De korf eromheen houdt de korrels weg.
3. Vul de bak met leeg bed tot 45 à 50 mm onder de glasrand. Zit het bed vol, dan zakt het peil in een 10 L-bak ongeveer 15 mm.
4. Vul het bed met gespoelde hydrokorrels (1,7 L). Leg zwaardere stenen in de achterhoek: dat maakt het bed stabieler.

Standpijp S/M/L laat het bed vollopen tot 4, 5 of 6 cm. Per ronde gaat er bij L ongeveer 0,6 L doorheen.

**Veiligheid**
- Zet de luchtpomp hoger dan het water of gebruik een terugslagklep. Anders kan water door de slang in de pomp lopen.
- Leun niet op de voorrand. Een kracht van ongeveer 2 N (200 gram) kan het bed al laten kantelen; de haken vangen dat op.
- De sleuven in de voorwand voeren water terug naar de bak als de sifon verstopt raakt. Houd ze vrij.
- PLA wordt zacht vanaf ongeveer 50 °C: niet in de volle zon of heet afspoelen. Laat siliconen helemaal uitharden voordat er dieren bij komen.

De onderdelen passen niet op de eerdere versie (`pico_1plant`), ook de klok niet.

## Aanpassen

Alle maten staan in `src/params.js`. Je hebt alleen Node 22 of nieuwer nodig, geen FreeCAD.

```powershell
node src/check.js
```
controleert alle onderdelen en de passing in elke bak.

```powershell
node src/build.js --slice
```
schrijft de 3MF's en meet printtijd en gewicht. Zonder `--slice` is OrcaSlicer niet nodig. Staat OrcaSlicer ergens anders, zet het pad dan in de omgevingsvariabele `ORCA_EXE`.

```powershell
node src/kijker.js
```
maakt `Pico2_3D.html` opnieuw. Doe dit na `build.js`, want de platen komen uit de 3MF's.

## Van anderen

- [Manifold](https://github.com/elalish/manifold) rekent de vormen uit (Apache 2.0, zie `vendor/manifold/LICENSE`).
- `src/orca_basis.json` en de instellingen in de 3MF's zijn door OrcaSlicer 2.4.2 weggeschreven uit zijn eigen profielen voor de Bambu Lab P2S.

## Licentie

[CC BY-NC-SA 4.0](LICENSE.md): je mag Pico 2 printen, aanpassen en delen met naamsvermelding, maar niet commercieel gebruiken.
