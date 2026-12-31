# Tidey

**Eb-en-vloedbed van Ketten, om zelf te 3D-printen.** De naam is een samentrekking van *tide* (getij) en *tidy* (netjes). Tot 27 december 2026 heette dit ontwerp Pico 2.

Groeibed voor één plant op de hoek van een Dennerle Nano-Cube, met een zelfstartende sifon en een geiserpomp op lucht. Alles is geprint. Je hebt alleen een luchtpompje, luchtslang 4/6 en wat aquariumsiliconen of zuurvrije vaseline nodig.

![Tidey op een 10 L-kubus](renders/overzicht.png)

**Status: de eerste versie is geprint en werkt.** Sifon en geiser geven samen een bed dat vanzelf vol- en leegloopt. De versie die hier staat moet de problemen oplossen die daarbij bovenkwamen: loslatende haken bij het printen, een lawaaiige geiser, een pomp die omhoog dreef en lucht die onder de kamer uit liep. Deze versie is met de computer gecontroleerd en slicet zonder fouten, maar is **nog niet geprint**. De debieten hieronder zijn berekend (geiser ±40 %), en hoeveel stiller hij is weten we pas als hij draait.

**Nieuw en in test: een [stille geiser](#proef-de-stille-geiser) en een [demperkap](#proef-de-demperkap).** Allebei zijn ze geprint en ze werken. De maker gebruikt de stille geiser nu op een bak van 20 L: helemaal stil, en er komt nog redelijk wat water boven. De eerdere [ringkamer](#proef-de-ringkamer) werkt ook. De demperkap klinkt heel goed. Printplaat B bevat nog de gewone kamer en sproeikap. Er is ook een [kiembakje](#proef-het-kiembakje) voor aan de rand van het groeibed of het glas, in drie maten die in elkaar passen. Het eerste model past goed, het tweede is nog niet geprint.

## Wil je zelf zoiets ontwerpen?

Lees dan eerst [CHANGELOG.md](CHANGELOG.md). Daarin staan alle versies tot nu toe, met per fout de oorzaak, wat wel werkt en of dat gezien of alleen berekend is.

## Waarom een startsifon?

Een hevel begint pas te zuigen als zijn pijp helemaal vol water staat. Het luchtpompje brengt maar 0,14 tot 0,25 liter water per minuut omhoog. In een gewone standpijp van 16 mm loopt zo'n straaltje langs de wand naar beneden: er blijft lucht in de pijp, de hevel start niet en het bed blijft vol. Daarvoor is vijf tot tien keer zoveel water nodig.

Daarom zitten er drie dingen in Tidey:

- **De smalle keel** (4,8 mm) in de standpijp. Daarin vormt zelfs een straaltje een prop, en die neemt de lucht mee naar beneden. Dit is het belangrijkste deel.
- **Het kapje** over de pijp houdt de ruimte erboven klein. Er hoeft nog maar ongeveer 0,1 ml lucht weg in plaats van 2,5 tot 3 ml.
- **De klok met snorkel** laat het bed tot onderin leeglopen en stopt de hevel daarna. Met alleen het kapje zou het water maar 1 cm zakken.

De grens ligt volgens de berekening rond 0,07 L/min (tussen 0,04 en 0,15). Een bak van 10 L krijgt ongeveer het dubbele. In de eerste geprinte versie start de sifon op de geiser.

## In 3D bekijken

Kijk op [ketten.nl/tidey](https://ketten.nl/tidey), of download [Tidey_3D.html](Tidey_3D.html) en dubbelklik erop. Je ziet het groeibed of het minibed in de bak en de vier printplaten, met doorsnede en uit elkaar. Met **Afspelen** zie je een hele ronde: vullen, starten, leeglopen en stoppen. **Sifon dichtbij**, **Geiser dichtbij** en **Kap dichtbij** laten zien welke weg het water en de lucht nemen; geiser en kap spelen dan vertraagd. Een hele ronde duurt in het echt één tot vijf minuten. In beeld gaat het vullen twee tot tien keer zo snel, tenzij je op **Ware snelheid** klikt. Dat waterverloop is berekend (`src/water.js`), niet gemeten. Het gedownloade bestand werkt zonder internet.

## Printen

Open de 3MF's in OrcaSlicer. Printer (P2S, 0,4), PLA en de instellingen per onderdeel zitten erin. Print zonder support en met de deur open of de kap eraf.

| Plaat | Inhoud | Tijd | PLA |
|---|---|---|---|
| `3mf/Tidey_plaat_A_minibed.3mf` | minibed | 5u01 | 152 g |
| `3mf/Tidey_plaat_B_geiser.3mf` | geiser met sproeikap en drie verlengstukken | 3u57 | 84 g |
| `3mf/Tidey_plaat_C_groeibed.3mf` | groeibed | 7u27 | 256 g |
| `3mf/Tidey_plaat_D_sifon.3mf` | klok, kapje, drie standpijpen | 2u02 | 39 g |

Met A, B en D heb je een compleet klein systeem om alles te testen. Print het groeibed daarna; geiser en sifon passen op allebei. Losse onderdelen staan in `3mf/los`.

De bedden hebben een brim. Die verbindt in de eerste laag de haken met de rest van het bed en vult ook de gleuf waar straks het glas in valt. Snijd de brim daar na het printen helemaal weg, anders zakt het bed niet over het glas.

**Heb je de eerste versie al geprint?** De klok, het kapje, de voet, de verlengstukken en de klem zijn hetzelfde gebleven. De oude standpijpen passen ook nog, ze steken alleen verder uit. Nieuw zijn het bed, de kamer, de stijgbuis en de sproeikap. Die vier horen bij elkaar en passen niet op de oude.

## Eerst meten

- **Ronde voorhoek.** Het bed past zolang de binnenstraal van de ronde glashoeken hoogstens 26 mm is. Dennerle geeft die maat niet op. Meet bij de 10 L vanaf de zijruit tot waar de bocht begint. Bij de 20 en 30 L komt het bed niet in de buurt van die hoeken.
- **Glasdikte.** De haken zijn gemaakt voor 5 mm glas (gleuf 5,8).
- **Een andere bak of pot.** Het minibed past in elke rechte binnenhoek met een vlakke rand van minstens 11 cm aan beide kanten en een wand tot 5,5 mm. Met de geiser moet de bak van binnen 24,5 cm diep zijn, of 5 cm minder zonder verlengstuk. Elk verlengstuk erbij is 5 cm.

## Stap 1: geiser in elkaar zetten

![Doorsnede van de geiser](renders/geiser.png)

1. Druk de voet onder de kamer en de luchtslang op de tuit.
2. Steek de verlengstukken in de kamer: **10 L één, 20 L twee, 30 L drie**. Ligt er een dikke bodemlaag in de bak, laat er dan één weg. Een dun laagje siliconen maakt de naden dicht.
3. Steek de stijgbuis in het bovenste verlengstuk. Beide uiteinden zijn gelijk.
4. Druk de stijgbuis van onderaf in de achtkantige sok in de bodem van het bed, tot hij stuit. De sok werkt net als die van de verlengstukken. Een volle kamer drijft omhoog, en dankzij de schouder in de sok houdt het gewicht van het bed hem nu tegen. Is de passing wat los, smeer dan een dun laagje siliconen rond het uiteinde.
5. Druk de sproeikap op de buis in het bed, tot hij op de buis stuit. De vier vinnen klemmen op de platte kanten van de buis. Hij past in acht standen; met TIDEY naar de voorhoek leest het het best. De buitenste rand valt over de schotel.
6. Klik de klem om de stijgbuis en leg de luchtslang in het oog.

![Doorsnede van de sproeikap](renders/sproeikap.png)

**Waarom de sproeikap zo groot is.** Bij elke stoot schiet er eerst water en dan een bel lucht uit de buis. In de oude kap klapte die lucht zo naar buiten. Nu valt het water in een schotel en zakt het door vier gaatjes van 3 mm langs de buis in de korrels. De lucht moet eerst onder de binnenste rand door, dan door een smalle spleet over de schotelrand en pas daarna naar beneden. Dat vlakt de plof af en dempt vooral het hoge gespetter. Lage tonen dempt een kap van dit formaat nauwelijks. Leg de korrels tot tegen de mantel, dat scheelt ook.

## Stap 2: testen met het minibed

![Minibed met sifon](renders/minibed.png)

1. Smeer de conus van standpijp L (cijfer 6) dun in met vaseline en druk hem met een draai in het bed. De pijp steekt 8 mm onder het bed uit.
2. Klik het kapje op de pijp. Zet de klok erop met de snorkel iets linksom van het gootje en draai hem rechtsom vast (pijl DICHT).
3. Hang het minibed in de hoek van de bak en vul de bak tot 40 mm onder de rand. Zet de lucht aan op ongeveer 1 L/min.
4. Kijk of het bed vijf keer achter elkaar vol- en leegloopt. Volgens de berekening duurt een ronde bij 10 L ongeveer twee minuten.
5. Wil je alleen de sifon testen, hang het bed dan over een lege bak en laat gelijkmatig 90 ml water per minuut inlopen (120 ml voor 20 en 30 L).

Werkt alles, dan is het minibed zelf ook een groeibedje: er past 0,5 liter hydrokorrels in, genoeg voor een stekje.

Goed is: hij start nadat het water de rand van de pijp bereikt, loopt in één keer leeg tot ongeveer 1 cm en slaat dan met een slurp af. Voordat hij start, kan het een tijdje langs de wand sijpelen.

| Wat je ziet | Wat je doet |
|---|---|
| Water druppelt over de rand, geen start | Kijk of het kapje recht zit en of de keel (4,8 mm) schoon is. Probeer meer water per minuut. |
| Peil blijft onder de rand hangen, water langs de conus | De conus lekt: siliconen in plaats van vaseline. |
| Peil blijft ongeveer 1 cm onder de rand hangen, water uit de pijp | Alleen de keel zuigt en de pijp eronder blijft leeg. Houd de uitloop even dicht of in water. |
| Hij blijft slurpen en slaat niet af | Maak de snorkel vrij van draadjes en kijk of het gootje leegloopt. |
| Er komt lucht onder de kamer uit | Zet de lucht iets lager en maak de sleuven in de voet schoon. Kijk of de pijp van kamer tot bed recht zit en de naden dicht zijn. |
| De pijp zakt tot de kraag of klemt te hoog | Pas `CONUS_SPEL` aan in `src/params.js`, vóór je het bed print. 0,1 mm scheelt ruim 3 mm hoogte. |

## Lucht instellen

Stel de lucht in op ongeveer 1 L/min. Meten gaat met een omgekeerde fles van 0,5 L onder water: die moet in 30 seconden vol zijn. Bij een bak van 10 L is 0,5 L/min lucht waarschijnlijk te weinig om de sifon te starten. Een grotere pomp heeft een T-stuk met kraantje nodig om lucht af te blazen.

| Berekende opbrengst | 0,5 L/min lucht | 1 L/min | 1,25 L/min | 1,5 L/min |
|---|---|---|---|---|
| 10 L | 0,07 L/min | 0,15 | 0,17 | 0,20 |
| 20 L | 0,10 | 0,20 | 0,22 | 0,71, doorlopend |
| 30 L | 0,13 | 0,25 | 0,28 | 0,86, doorlopend |

Tot 1,25 à 1,5 L/min spuit hij in stoten: bij 0,5 L/min elke vijf seconden, bij 1 L/min elke tweeënhalve seconde. Daarboven wordt het een doorlopende stroom, met drie tot vier keer zoveel water. Start de sifon niet betrouwbaar, zet de lucht dan iets hoger. Blijf bij 20 en 30 L onder 1,25 L/min: een doorlopende stroom voert meer water aan dan de sifon onderin kan afvoeren (0,55 L/min), en dan slaat hij niet meer af. Meer lucht maakt ook meer geluid. Wordt de geiser na een tijd zwakker, maak dan de sleuven in de voet schoon.

## Proef: de stille geiser

![Links de gewone kamer, rechts de stille kamer met een open stijgbuis en een smal valbeen](renders/geschiedenis/tidey22_stille_kamer.jpg)

Een smallere kamer met buizen die naar boven toe wijder worden: 7,2 mm in de kamer en 8,0 mm in het bed. Ze passen op de voet, de slang en het bed van versie 2.1.

| Bestand | Aantal | In plaats van | Printen |
|---|---|---|---|
| `3mf/los/StilleKamer.3mf` | 1 | kamer | 1u21, 25 g |
| `3mf/los/VerlengstukSmal.3mf` | 10 L één, 20 L twee, 30 L drie | verlengstuk | 58 min, 6 g per stuk |
| `3mf/los/StijgbuisOnder.3mf` | 1 | onderste helft van de stijgbuis | 1u05, 7 g |
| `3mf/los/StijgbuisBoven.3mf` | 1 | bovenste helft van de stijgbuis | 1u01, 5 g |

Print alles zoals het in het bestand staat, zonder support en met de deur open. De buizen staan rechtop en hebben een brim. Zet ze samen op één plaat, dan gaat het sneller. Steek van onder naar boven in elkaar: kamer, smalle verlengstukken, stijgbuis onder, stijgbuis boven. **De pijl op het bovenste stuk wijst omhoog.** De uiteinden daarvan zien er hetzelfde uit, maar de wijde kant hoort in het bed.

| Berekende opbrengst | 0,35 L/min lucht | 0,5 L/min | 1 L/min | 1,25 L/min | 1,5 L/min |
|---|---|---|---|---|---|
| 10 L | 0,14 L/min | 0,18 | 0,26 | 0,44 | 0,46 |
| 20 L | 0,20 | 0,28 | 0,48 | 0,47 | 0,51 |
| 30 L | 0,20 | 0,32 | 0,50 | 0,53 | 0,55 |

De stoten zijn klein en volgen elkaar snel op: bij 20 L en 0,35 L/min lucht elke 4 seconden ongeveer 12 ml water. Er gaat dan ongeveer 21 ml lucht mee, tegen 35 ml bij de gewone kamer en 39 ml bij de ringkamer. **Deze getallen zijn berekend en niet nagemeten** (±40 %).

De maker gebruikt deze geiser op een bak van 20 L en krijgt hem helemaal stil, met nog redelijk wat water (31 december 2026). Het geluid en de opbrengst zijn niet gemeten. Bij 10 en 30 L is hij nog niet geprobeerd.

## Proef: de ringkamer

![Links de gewone kamer, rechts de ringkamer](renders/geschiedenis/tidey22_ringkamer.png)

`3mf/los/Ringkamer.3mf` past in plaats van de gewone kamer (1u22, 30 g, zonder support, deur open). Voet, verlengstukken, stijgbuis en slang blijven gelijk. De lucht zakt in een ring rondom de stijgbuis, en die buis is onderaan open. Zo stroomt er tijdens een stoot bakwater na.

| Berekende opbrengst | 0,35 L/min lucht | 0,5 L/min | 1 L/min | 1,25 L/min | 1,5 L/min |
|---|---|---|---|---|---|
| 10 L | 0,14 L/min | 0,20 | 0,30 | 0,38 | 0,40 |
| 20 L | 0,18 | 0,21 | 0,37 | 0,42 | 0,45 |
| 30 L | 0,18 | 0,25 | 0,47 | 0,45 | 0,47 |

Hij heeft dus minder lucht nodig. Begin met het kraantje bijna dicht en draai open tot er elke 5 tot 10 seconden een stoot komt. Stuur de rest van de lucht met een T-stuk naar een bruissteen. Start de sifon niet, geef dan iets meer lucht; slaat hij niet meer af, geef dan minder. **Deze getallen zijn berekend en nog niet nagemeten** (±40 %).

De ringkamer is op 31 december 2026 geprint en werkt goed. De maker ziet geen duidelijk verschil met de vorige kamer. Wil je het zeker weten, vang dan met allebei de kamers een minuut lang het water op, met dezelfde stand van het kraantje.

## Proef: de demperkap

![Doorsnede van de demperkap](renders/geschiedenis/tidey22_demperkap.jpg)

`3mf/los/Demperkap.3mf` (1u24, 32 g) en `3mf/los/Demperdeksel.3mf` (45 min, 12 g) passen samen in plaats van de sproeikap. Print ze zoals ze in het bestand staan, zonder support en met de deur open. Schuif de kap over de buis tot hij niet verder kan: de rand valt dan om de schotel. Druk het deksel erbovenop. Het geheel is 3,7 cm hoger dan de gewone sproeikap. Komt er water uit de gaatjes bovenin, geef dan minder lucht en kijk of de vier gaatjes in de schotel open zijn.

De kap is geprint en klinkt volgens de maker heel goed. Het geluid is niet gemeten.

## Proef: het kiembakje

![Links een kiembakje aan de rand van het groeibed en een aan het glas van de bak, rechts de maten L, M en S in elkaar](renders/geschiedenis/tidey22_kiembakje_v2.jpg)

Een bakje voor zaadjes. Het hangt binnen over de rand van het groeibed, aan de kant van het glas, of over het glas van de bak zelf.

| Bestand | In het groeibed | Aan het glas | Hoogte | Printen |
|---|---|---|---|---|
| `3mf/los/KiembakjeS.3mf` | bij standpijp S, 4 cm | altijd nat | 60 mm | 1u16, 35 g |
| `3mf/los/KiembakjeM.3mf` | bij standpijp M, 5 cm | om en om nat en droog | 50 mm | 1u08, 31 g |
| `3mf/los/KiembakjeL.3mf` | bij standpijp L, 6 cm | hangt te hoog | 40 mm | 1u01, 26 g |

**Opbergen.** De drie maten passen in elkaar: zet L neer, zet M erin en dan S. Samen zijn ze 76 mm hoog. Elk bakje rust met een richel op de rand van het vorige, zodat ze niet vastklemmen. Twee bakjes van dezelfde maat passen ook in elkaar.

**Printen.** Print het zoals het in het bestand staat: met de bodem op de plaat, zonder support en met de deur open. Het schort met de letters staat ook op de plaat. Alleen het dak van de gleuf is een brug, van 8,5 mm.

**In het groeibed.** Hang het bakje erin vóór je de korrels erbij doet, en houd het vrij van de kap van de geiser. Bij elke vloed komt het water volgens de berekening 8 mm hoog in de spons. In het minibed past het bakje niet.

**Aan het glas.** Neem maat S. Vul de bak zoals in stap 3, tot 40 mm onder de glasrand. In een bak van 20 L staat het water dan volgens de berekening 6 tot 16 mm hoog in de spons. Hang het op een recht stuk glas, niet op een ronde hoek. Naast het groeibed is daar ruimte voor vanaf 20 L; in een bak van 10 L past het alleen naast het minibed. De gleuf is 6,5 mm breed, voor glas van 5 mm.

**Spons.** Er past een stuk van 70 × 36 mm in: een schuurspons van 110 × 70 mm in drieën. Twee steenwolpluggen van 36 mm passen ook.

**Let op de vissen.** Het water uit het bakje loopt terug in de bak. Neem een kale spons zonder schuurlaag, zeep of antibacterieel middel, of liever een stuk filterspons voor aquaria. Spoel hem eerst goed uit.

Het eerste model is geprint en past goed op de rand van het groeibed. Dit tweede model is nog niet geprint.

## Stap 3: groeibed plaatsen

![Doorsnede van het geheel](renders/doorsnede.png)

1. Zet de geiser in het bed zoals in stap 1. Hang het lege bed met de haken over de achterhoek van de bak. De luchtslang loopt achter de schuine hoek langs.
2. Plaats de standpijp, het kapje en de klok zoals bij het minibed. De korf eromheen houdt de korrels weg.
3. Vul de bak met leeg bed tot 40 mm onder de glasrand. Zit het bed vol, dan zakt het peil in een 10 L-bak ongeveer 15 mm.
4. Vul het bed met gespoelde hydrokorrels (1,7 L), tot tegen de mantel van de sproeikap. Leg zwaardere stenen in de achterhoek: dat maakt het bed stabieler.

Standpijp S/M/L laat het bed vollopen tot 4, 5 of 6 cm. Per ronde gaat er bij L ongeveer 0,6 L doorheen.

**Veiligheid**
- Zet de luchtpomp hoger dan het water of gebruik een terugslagklep. Anders kan water door de slang in de pomp lopen.
- Leun niet op de voorrand. Een kracht van ongeveer 2 N (200 gram) kan het bed al laten kantelen; de haken vangen dat op.
- De sleuven in de voorwand voeren water terug naar de bak als de sifon verstopt raakt. Houd ze vrij.
- PLA wordt zacht vanaf ongeveer 50 °C: niet in de volle zon of heet afspoelen. Laat siliconen helemaal uitharden voordat er dieren bij komen.

De onderdelen passen niet op Tidey 1 (toen Pico 1), ook de klok niet.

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
maakt `Tidey_3D.html` opnieuw. Doe dit na `build.js`, want de platen komen uit de 3MF's.

```powershell
node src/site.js <pad-naar-de-site>/public/tidey
```
zet de kijker en de changelog met beelden klaar voor ketten.nl.

## Van anderen

- [Manifold](https://github.com/elalish/manifold) rekent de vormen uit (Apache 2.0, zie `vendor/manifold/LICENSE`).
- `src/orca_basis.json` en de instellingen in de 3MF's zijn door OrcaSlicer 2.4.2 weggeschreven uit zijn eigen profielen voor de Bambu Lab P2S.

## Licentie

[CC BY-NC-SA 4.0](LICENSE.md): je mag Tidey printen, aanpassen en delen met naamsvermelding, maar niet commercieel gebruiken.
