# Changelog: hoe Tidey is ontstaan

Tidey is een 3D-geprint groeibed dat vanzelf vol- en leegloopt: een sifon leegt het bed en een geiserpomp op lucht vult het weer. Tussen 31 oktober en 31 december 2026 zijn er tien versies gemaakt. Dit document legt uit wat er per versie misging en waarom de volgende anders is. Het is bedoeld voor iedereen die iets vergelijkbaars wil bouwen, en voor AI-assistenten die daarbij helpen.

Bij elke les staat hoe zeker hij is:

- **Gezien**: gebeurd bij het printen of met water.
- **Berekend**: volgt uit een rekenmodel, niet nagemeten.
- **Geschat**: grove schatting.

**Stand op 31 december 2026.** Tidey 2.0 is geprint en werkt. Tidey 2.1 moest de problemen van 2.0 oplossen; daar is geen testuitslag van vastgelegd. Tidey 2.2 heeft een stille geiser en een kap met twee dempkamers. Die zijn allebei geprint en in gebruik op een bak van 20 L: volgens de maker helemaal stil, met nog redelijk wat water. Bij 2.2 horen ook kiembakjes. Het eerste model daarvan is geprint en past goed op de rand; het tweede model is nog niet geprint. Van de versies vóór 2.0 is geen watertest vastgelegd.

**Naam.** Tidey heette tot 27 december 2026 Pico 2. De versienummers zijn gelijk gebleven: Tidey 1 heette toen Pico 1 en Tidey 2.0 heette Pico 2. Op de eerste print staat dus nog PICO 2.

## Lessen: maak deze fouten niet opnieuw

### 1. Een gewone standpijp start niet op het straaltje van een luchtpompje

- **Fout:** een standpijp van 11 tot 27 mm binnenmaat (alle versies vóór 2.0).
- **Oorzaak:** een klein straaltje loopt als een film langs de wand naar beneden. Er blijft lucht in de pijp, de hevel start niet en het bed blijft vol. Een pijp van 11 mm heeft minstens 0,47 L/min nodig, terwijl de geiser 0,07 tot 0,28 L/min geeft.
- **Wat wel werkt:** een boring van 6 mm met vlak onder de rand een keel van 4,8 mm. Daarin vormt zelfs een straaltje een prop die de lucht meeneemt. De grens ligt rond 0,07 L/min (tussen 0,04 en 0,15).
- **Zekerheid:** dat de sifon op de geiser start is gezien; de getallen zijn berekend.

### 2. Een primerbakje met mini-sifon is niet de oplossing

- **Fout:** een bakje boven op de standpijp dat in één keer leegloopt en zo de grote sifon moet starten, zoals bij de spoeling van een urinoir (versie 2 tot en met 4).
- **Oorzaak:** het water dat uit het bakje valt, wordt meteen aangevuld uit de klok. Netto verdwijnt er geen lucht. Alleen de belletjes die de straal meesleurt helpen, en dat is weinig. Het bakje maakte het ontwerp ook groot en lastig te printen.
- **Wat wel werkt:** de smalle keel uit les 1.
- **Zekerheid:** berekend.

### 3. Houd de luchtruimte boven de standpijp klein

- **Fout:** alleen een grote klok over de standpijp.
- **Oorzaak:** dan moet er 2,5 tot 3 ml lucht weg voordat de hevel start.
- **Wat wel werkt:** een klein kapje over de pijp met 2,2 mm spleet, onder de klok. Dan hoeft er nog maar 0,1 ml weg. De klok eromheen blijft nodig om het bed tot onderin leeg te trekken, en de snorkel aan de klok laat de hevel weer stoppen.
- **Zekerheid:** de combinatie werkt (gezien); de volumes zijn berekend. Of het ook zonder kapje gaat, is niet getest.

### 4. Een waterslot onder de pijp is niet nodig als de pijp smal genoeg is

- **Fout:** een beker met water onder de standpijp om lucht buiten te houden (versie 1 tot en met 6 en Tidey 1). Dat is een extra onderdeel dat ruimte onder het bed kost.
- **Wat wel werkt:** in een pijp van 6 mm komt een luchtbel nauwelijks tegen het water in omhoog. De prop houdt de lucht zelf tegen.
- **Zekerheid:** Tidey 2.0 werkt zonder waterslot (gezien).

### 5. Vermijd schroefdraad, moeren en O-ringen als het bed boven de bak hangt

- **Fout:** een doorvoer met geprinte draad, moer en O-ringen (versie 1 tot en met 6 en Tidey 1).
- **Oorzaak:** bij versie 4 kon de moer er niet op, omdat een luchtaansluiting in de weg zat. De draad zelf greep maar 0,3 tot 0,5 mm in elkaar in plaats van 0,95. FreeCAD maakt met `makeLongHelix` namelijk een licht conische draad als je de hoek niet zelf op 0 zet.
- **Wat wel werkt:** een conus van 6 % en klemmende achtkantige sokken. Lekt er iets, dan valt het water gewoon terug in de bak.
- **Zekerheid:** gezien in het model (draad en moer) en in de print (klemverbindingen).

### 6. Leid de lucht niet door de doorvoer

- **Fout:** een luchtkanaal in de wand van de doorvoer, om met één gat in de bodem toe te kunnen (versie 4).
- **Oorzaak:** de aansluitingen waren verwarrend, blokkeerden de moer en vroegen uiteindelijk toch een tweede gat. Het is op één dag drie keer omgebouwd en toen geschrapt.
- **Wat wel werkt:** de slang langs de buitenkant, rechtstreeks naar de pomp.
- **Zekerheid:** gezien in het model en in de print.

### 7. Zet de geiserkamer zo diep mogelijk

- **Fout:** bij Tidey 1 hing de luchtkamer 8 tot 18 cm boven de bodem van de bak.
- **Oorzaak:** een geiserpomp duwt water omhoog met de waterdruk rond de kamer. Hoe ondieper hij hangt, hoe minder hij kan. In het patent van [Kondo (US6162020A)](https://patents.google.com/patent/US6162020A/en) geeft de pomp niets meer bij 29 % onderdompeling en is het rendement het best bij ongeveer 52 %. Dat is daar met een stijgbuis van 25 mm gemeten. Onderdompeling is de diepte gedeeld door diepte plus opvoerhoogte.
- **Wat wel werkt:** de kamer vlak boven de bodem, met verlengstukken voor hogere bakken.
- **Zekerheid:** bron plus berekening. Tidey 2.0 pompt (gezien).

### 8. Neem de stijgbuis niet te wijd

- **Fout:** het eerste idee was een buis van 13,6 mm binnenmaat.
- **Oorzaak:** één luchtbel moet de hele buis afsluiten. Een wijde buis vraagt ongeveer 100 ml lucht per stoot, een buis van 8 mm ongeveer 25 ml. Onder 6 mm wordt het onbetrouwbaar door de oppervlaktespanning. Een bruissteentje is niet nodig, een open slangetje werkt.
- **Wat wel werkt:** 8 mm.
- **Zekerheid:** geschat; de 8 mm van Tidey 2.0 werkt (gezien).

### 9. Zet de geiserkamer vast tegen het gewicht van het bed

- **Fout:** de kamer hing in Tidey 2.0 aan een stijgbuis die los door een gat in het bed stak, met een klem eronder.
- **Oorzaak:** een kamer vol lucht drijft met 0,2 tot 0,3 N omhoog. Hij duwde de buis door het gat.
- **Wat nu is gedaan:** de stijgbuis stuit van onderen op een schouder in een achtkantige sok in de bedbodem.
- **Zekerheid:** het probleem is gezien, de oplossing is nog niet geprint.

### 10. Geef de luchtkamer ruimte onder het punt waar hij afgaat

- **Fout:** er liep in Tidey 2.0 af en toe lucht onder de kamer uit.
- **Oorzaak:** na het afgaan zakt het water in de kamer nog door. Met ruwe geprinte wanden en deels dichte sleuven kwam het tot de onderrand. De stijgbuis had ook weinig tijd om weer te vullen: 0,55 van de 0,77 seconde.
- **Wat nu is gedaan:** de kamer is 12 mm langer. In het slechtste berekende geval blijft er 11 mm over. Het kost 6 tot 9 % opbrengst.
- **Zekerheid:** het lekken is gezien, de oorzaak is berekend, de oplossing is nog niet geprint.

### 11. Een geiserpomp is luid als de lucht vrij uit de buis klapt

- **Fout:** een open sproeikap met één dunne wand (Tidey 2.0).
- **Oorzaak:** na elke prop water komt er een bel lucht in één klap vrij.
- **Wat nu is gedaan:** water en lucht gaan apart. Het water zakt via een schotel met vier gaatjes in de korrels. De lucht gaat onder een binnenrand door, door een spleet van 0,9 mm en dan omlaag. De mantel is 2,4 mm dik.
- **Zekerheid:** het lawaai is gezien (gehoord). De demping is geschat: 9 tot 35 dB tussen 2 en 6 kHz, en bijna niets onder 1,5 kHz.

### 12. Sluit de spleet rond de stijgbuis

- **Fout:** de buis stak met speling door een huls in het bed. Naar schatting liep 10 tot 40 % van het opgepompte water daar terug.
- **Wat is gedaan:** eerst een kraag in de sproeikap (2.0), daarna een dichte sok in het bed (2.1), waardoor de spleet niet meer bestaat.
- **Zekerheid:** geschat.

### 13. Kleine losse eilandjes op de eerste laag laten los

- **Fout:** twee keer dezelfde. In versie 3 kwam de ring van het primerbakje los, die op een smalle rand support rustte (ASA). In Tidey 2.0 kwamen de haken van het bed los na ongeveer laag 5. Dat waren zes losse stukjes van 60 mm² (PLA).
- **Oorzaak:** te weinig hechting voor een deel dat pas veel hoger aan de rest vastgroeit.
- **Wat nu is gedaan:** elke haak is één doorlopende strook van 351 tot 617 mm², met een brim die hem in de eerste laag aan het bed vastmaakt. Het controlescript keurt kleinere eilandjes af.
- **Zekerheid:** beide mislukkingen zijn gezien, de oplossing is nog niet geprint.

### 14. Zet niet alles op één printplaat

- **Fout:** alle ASA-delen van versie 3 op één plaat. Eén deel mislukte en de hele print duurde te lang.
- **Wat wel werkt:** platen per functie, met het kleinste testbare geheel eerst.
- **Zekerheid:** gezien.

### 15. Reken het zwaartepunt van een hangend bed na

- **Fout:** bij Tidey 1 lag het zwaartepunt voorbij de steunlijn op het glas. Het bed zou de bak in kantelen.
- **Wat wel werkt:** een driehoekig grondvlak, met de massa in de hoek. Het controlescript rekent dit na.
- **Zekerheid:** berekend. Bij Tidey 2.0 is in gebruik geen kantelen gemeld.

### 16. Maak de uitloop van de standpijp kort, maar niet nul

- **Vraag:** waarom moet de pijp onder het bed uitsteken als hij al in de bodem klemt?
- **Antwoord:** voor de afdichting hoeft het niet, voor het leegzuigen helpt het. Bij 28 mm duurt leeglopen 40 seconden, bij 8 mm 50 en bij 0 mm 58. Met weinig zuigkracht onderin slaat de sifon ook minder zeker af.
- **Wat nu is gedaan:** 8 mm.
- **Zekerheid:** berekend.

### 17. Wat in CAD past, is nog niet bewezen

- **Fout:** versie 4 tot en met 6 en Tidey 1 zijn uitgebreid op botsingen gecontroleerd en verder uitgewerkt, zonder een vastgelegde watertest. Tidey 1 nam zo een sifon over die later op papier niet bleek te kunnen starten.
- **Wat wel werkt:** goedkoop printen in PLA, vroeg met water testen, en de stroming door een tweede, onafhankelijke berekening laten narekenen. Die vond bijvoorbeeld dat een prop water 0,8 seconde over de stijgbuis doet in plaats van 0,3.
- **Zekerheid:** gezien in het verloop van dit project.

### 18. Zoek je naam op voordat je hem in het ontwerp graveert

- **Fout:** het ontwerp heette Pico 2, met het nummer erbij in de gravure.
- **Oorzaak:** de Raspberry Pi Pico 2 is een bekend microcontrollerbord, en met borden uit die reeks worden ook plantenbakken en kweeksystemen aangestuurd. Mensen, zoekmachines en AI-assistenten halen die twee door elkaar.
- **Wat nu is gedaan:** de naam is Tidey, van *tide* (getij) en *tidy* (netjes). Het versienummer staat niet meer in de gravure, zodat een nieuwe versie daar niet opnieuw voor geprint hoeft te worden.
- **Zekerheid:** gezien in zoekresultaten.

### 19. Laat de stijgbuis onderaan open

- **Fout:** in Tidey 2.0 en 2.1 is de stijgbuis onderaan dicht. Hij vult zich alleen via het valbeen.
- **Oorzaak:** na de eerste prop water komt er geen water meer bij, dus daarna gaat er alleen nog lucht omhoog.
- **Wat nu is gedaan:** in 2.2 loopt de buis door tot onder in de kamer en is hij daar open. Eerst is dat geprobeerd in de ringkamer. Tijdens een stoot stroomt er bakwater na. Bij 20 L en 0,35 L/min lucht komt er zo ongeveer 0,18 L/min water boven, tegen 0,09 bij 2.1.
- **Extra voordeel:** in een open buis blijft het water op de hoogte van het bakpeil staan. De pomp gaat dus af zodra het water in de kamer tot de bovenkant van de doorgangen is gezakt, hoe wijd het valbeen ook is.
- **Zekerheid:** dat de ringkamer werkt is gezien (31 december 2026). De stille kamer, ook met een open buis, werkt ook. Dat er meer water komt is alleen berekend. De maker zag bij de ringkamer geen duidelijk verschil met de vorige kamer, en de opbrengst is niet gemeten.

### 20. Maak het valbeen niet wijd als de stijgbuis onderaan dicht is

- **Fout:** een tussenversie met een ring van 135 mm² als valbeen rond een dichte stijgbuis van 50 mm².
- **Oorzaak:** elke millimeter die het water in de ring zakt, stijgt het in de buis 2,7 mm. Daardoor moet de kamer bijna leeg voordat de pomp afgaat: tot 18 mm boven de bakbodem, terwijl de kamerrand op 15 mm zit. In de berekening ontsnapt dan 77 tot 92 % van de lucht onder de rand.
- **Wat nu is gedaan:** dezelfde ring, maar met een open buis (les 19). Er blijft 21 mm water boven de kamerrand staan bij het afgaan.
- **Zekerheid:** berekend. Deze tussenversie is niet getest.

### 21. Laat geen dode lucht boven de rand van het valbeen staan

- **Fout:** in het eerste ontwerp van de ringkamer lag de rand 26 mm onder het dak.
- **Oorzaak:** na een stoot klimt het water maar 7 tot 9 mm boven de rand uit. De lucht daarboven blijft altijd staan en doet niet mee.
- **Wat nu is gedaan:** de rand ligt 16 mm hoger, 10,5 mm onder het dak. Bij weinig lucht zijn de stoten daardoor groter en komen ze minder vaak: bij 0,35 L/min elke 7 in plaats van elke 5 seconden. Nog hoger kan niet, want 6 mm onder het dak slaat het water ertegenaan. De prijs: bij 0,8 L/min lucht pompt hij 0,25 in plaats van 0,35 L/min.
- **Zekerheid:** berekend.

### 22. Geef de geiser alleen de lucht die hij nodig heeft

- **Fout:** alle lucht van de pomp door de kamer sturen. Dan volgen de stoten elkaar snel op en wordt het onrustig.
- **Wat nu is gedaan:** een T-stuk met twee kraantjes. Eén deel gaat naar de kamer, de rest naar een losse bruissteen in de bak.
- **Zekerheid:** in gebruik genomen; het effect is nog niet gemeten.

### 23. Laat de lucht door twee kamers met kleine gaatjes ontsnappen

- **Fout:** in de sproeikap van 2.1 (les 11) gaat de lucht door een open spleet omlaag, dus er is maar één keer demping.
- **Wat nu is gedaan:** de demperkap (2.2) sluit met 0,2 mm speling om de schotel. Water en lucht komen door vier schuine sleuven draaiend tegen een kegel, in plaats van recht tegen het dak. Het water zakt in de schotel. De lucht moet eerst door 16 gaatjes van 1,6 mm (samen 32 mm²) naar een tweede kamer, en dan door 28 gaatjes (56 mm²) naar buiten.
- **Zekerheid:** geprint en in gebruik. Volgens de maker klinkt hij heel goed (gehoord). Het geluid is niet gemeten, dus welk deel van het ontwerp het meeste helpt is niet bekend.

### 24. Hang een nat bakje boven het glas, niet aan de voorkant

- **Fout:** het eerste ontwerp van het kiembakje hing aan de schuine voorwand, met een halve schuurspons erin. Zonder korrels in het bed kwam het zwaartepunt daardoor 3 tot 4 mm buiten de steunlijn. Het bed kan dan van het glas kantelen.
- **Wat nu is gedaan:** het bakje hangt aan de zijwand boven het glas, met een derde spons. Het zwaartepunt blijft met korrels bijna 8 mm binnen de steunlijn, en zonder korrels bijna 16 mm. Dat is iets beter dan zonder bakje. `check.js` rekent dit na.
- **Zekerheid:** berekend. Het bakje is geprint en past, maar het kantelen is niet nagemeten.

### 25. Laat een haak op de printplaat beginnen

- **Fout:** een haak die over een rand valt, heeft altijd een lip die aan de onderkant los begint. Met de bodem op de plaat zou die lip in de lucht starten. Het eerste kiembakje moest daarom op zijn zijkant geprint worden, en toen hing de andere zijkant boven een brug van 25,5 mm.
- **Wat nu is gedaan:** de lip loopt als een schort door tot op de printplaat, naast de bodem. Er begint niets meer in de lucht en de langste brug is 8,5 mm, het dak van de gleuf. Dezelfde oplossing als bij de haken van het bed (les 13).
- **Zekerheid:** de brug van het eerste model is gezien. Het nieuwe model is geslicet, nog niet geprint.

### 26. Maak van drie maten één stapel

- **Probleem:** bakjes passen alleen in elkaar als alle wanden schuin lopen. Een schuine achterwand hangt niet vlak tegen het glas, en dan hangt het bakje scheef. Een stapel van gelijke bakjes is ook niet zo nuttig: van elke hoogte heb je er meestal maar één nodig.
- **Wat nu is gedaan:** S, M en L zijn vanaf de bovenrand precies gelijk en verschillen alleen in diepte. Daardoor past M in L, en S in M. Elk volgend bakje komt 18 mm hoger en 1,5 mm naar binnen, dus de achterwand mag recht blijven. De voorkant, de zijkanten en het schort vangen dat op met een helling van 5 tot 11 graden. Een richel rondom rust op de rand van het vorige bakje, zodat de wanden 0,3 mm vrij blijven en niet klemmen.
- **Zekerheid:** berekend.

### 27. Geef elke stoot weinig lucht als de geiser stil moet zijn

- **Fout:** een ruime kamer. Bij 20 L en 0,35 L/min lucht gaat er in 2.1 per stoot ongeveer 35 ml lucht mee en bij de ringkamer 39 ml. Die lucht komt boven in één keer vrij.
- **Wat wel werkt:** de stille kamer (2.2) is smaller en heeft een klein valbeen naast een open stijgbuis. Er gaat ongeveer 21 ml lucht per stoot mee. De stoten komen elke 4 in plaats van elke 6 tot 7 seconden. Daardoor is de opbrengst toch ongeveer 0,20 L/min, tegen 0,09 bij 2.1 en 0,18 bij de ringkamer. De buizen worden naar boven toe wijder, van 7,2 naar 8,0 mm.
- **Zekerheid:** dat hij stil is en redelijk wat water geeft, is gehoord en gezien door de maker op een bak van 20 L. De getallen zijn berekend. Dat de kleinere luchtstoot de reden is, is een vermoeden. Wat de wijder wordende buizen bijdragen is niet bekend: volgens de berekening geven ze niet meer water dan een rechte buis van 8 mm.

## Versies, oudste eerst

### Versie 1: klok-sifon met waterslot (31 oktober 2026)

Gemaakt in FreeCAD, voor een bak van 20 × 60 cm. Een standpijp die in hoogte verstelbaar is van 4 tot 10 cm, een klok eroverheen en een beker met water eronder.

**Waarom vervangen:** er zat geen echte starter in. De sifon moest starten op water dat over de rand druppelt.

### Versie 2: primerbakje boven op de standpijp (31 oktober 2026)

Een bakje met een mini-sifon van 8 mm loopt vol en stort 40 tot 75 ml in één keer in de standpijp. Het bakje zit aan de pijp vast, zodat de starthoogte meebeweegt (4 tot 14 cm, met twee pijplengtes).

**Waarom vervangen:** te groot voor één printplaat, en de klok zat met schroeven vast.

### Versie 3: kleiner, met bajonet (1 november 2026)

Diameters 20 % kleiner en een klok met bajonetsluiting, zoals bij een drinktoren voor kippen. Geprint in ASA.

**Wat er gebeurde:** de ring van het primerbakje kwam los van de support en de print duurde te lang (les 13 en 14). Bij het narekenen van een animatie bleek ook dat het leegstorten van het bakje zelf geen lucht afvoert (les 2).

![Doorsnede van versie 3: standpijp met primerbakje onder een klok, met een waterslot eronder](renders/geschiedenis/v3_doorsnede.jpg)

### Versie 4: geiserpomp erbij, in één doorvoer (1 en 2 november 2026)

De sifon kreeg een geiserpomp: een omgekeerde klok onder water die lucht verzamelt en in één stoot loslaat. De stijgbuis liep door het hart van de sifon, zodat er maar één gat in het bed nodig was. Tien geprinte delen, met PVC-buis van 12, 40 en 75 mm ertussen.

**Wat er gebeurde:** de luchtaansluiting door de doorvoer werd drie keer omgebouwd en daarna geschrapt (les 6). De moer kon er niet op en de schroefdraad bleek conisch (les 5).

![Versie 4 en een doorsnede: sifon en geiserpomp op één as, met PVC-buizen ertussen](renders/geschiedenis/v4_overzicht.jpg)

### Versie 5: zonder primerbakje (14 november 2026)

Het primerbakje en de mini-sifon vervielen. In plaats daarvan een smallere standpijp (19 mm, met een keel van 16,5 mm) met wervelribben. Het waterslot ging van 15 naar 10 mm.

**Waarom niet genoeg:** de pijp was gemaakt voor 0,4 tot 1,0 L/min. De geiser van Tidey 1 kwam later op naar schatting 0,08 tot 0,12 L/min (les 1).

### Versie 6: instelbare luchtstoot (14 november 2026)

Een voet die je met de hand losmaakt en twee vulstukken waarmee je de lucht per stoot kiest: 64, 48 of 36 ml. Dertien geprinte delen.

**Waarom vervangen:** het systeem bleef groot, met lijm, draad en O-ringen.

### Tidey 1, toen Pico 1: één plant op een nano-aquarium (27 en 28 november 2026)

De techniek van versie 6 verkleind voor een Dennerle Nano-Cube van 10 tot 30 liter. Sifon en geiser staan naast elkaar in plaats van op één as. Nog steeds dertien delen, met draad, moer en waterslot.

**Waarom vervangen:** bij het narekenen op 24 december bleek dat de sifon niet zou starten (les 1), de geiser te hoog hing (les 7) en het bed zou kantelen (les 15).

![Doorsnede van Tidey 1: standpijp van 11 mm met doorvoer, moer en waterslot onder het bed](renders/geschiedenis/pico1_doorsnede.jpg)

### Tidey 2.0, toen Pico 2: opnieuw begonnen (24 december 2026)

Een nieuw ontwerp, volledig in code (Node.js met Manifold) in plaats van FreeCAD. Alles is geprint, zonder draad, moer, O-ringen, PVC of waterslot. Nieuw zijn de smalle standpijp met keel, het kapje, de snorkel die de sifon laat stoppen en verlengstukken voor de bakhoogte.

Dezelfde dag nog verbeterd na een onafhankelijke narekening:

- keel van 5,2 naar 4,8 mm en boring van 7 naar 6 mm, zodat de sifon met minder water start;
- valhoogte in de geiser van 13 naar 8 mm, wat 17 tot 26 % meer water per minuut geeft;
- een kraag in de sproeikap tegen water dat langs de stijgbuis terugloopt (les 12).

**Wat er gebeurde:** geprint in PLA en **het werkt**. Het bed loopt vanzelf vol en leeg. Vier dingen moesten beter: haken die loslieten bij het printen (les 13), lawaai (les 11), een pomp die omhoog drijft (les 9) en lucht die onder de kamer uit loopt (les 10).

### Tidey 2.1: verbeterd na de eerste print (27 december 2026)

| Onderdeel | Was (2.0) | Is (2.1) | Waarom |
|---|---|---|---|
| Haken van het bed | zes losse lippen | één doorlopende haak per glaszijde, met brim | les 13 |
| Aansluiting stijgbuis | los door een huls, met klem | sok met schouder in het bed | les 9 en 12 |
| Geiserkamer | 55 mm hoog | 67 mm hoog | les 10 |
| Sproeikap | open, enkele wand | schotel en dubbele mantel | les 11 |
| Uitloop standpijp | 28 mm | 8 mm | les 16 |
| Waterpeil in de bak | 45 tot 50 mm onder de rand | 40 mm onder de rand | meer opbrengst |
| Naam in de gravure | PICO 2 | TIDEY | les 18 |
| Testpot | ronde pot, alleen voor de sifon | minibed met twee haken, sifon en geiser | les 14 en 17 |

De klok, het kapje, de voet, de verlengstukken en de klem zijn gelijk gebleven.

**Past de sproeikap wel op de buis?** Ja. In het model drukken de vier vinnen 0,05 mm in de buitenkant van de buis. Dat is een klempassing, geen fout: de kap van 2.0 klemde met dezelfde maat en paste (gezien), en de nieuwe klemt ruim twee keer zo soepel (berekend). De 3D-kijker liet eerst wel iets anders zien. Hij tekende in een doorsnede geen dicht snijvlak, waardoor de vinnen door de buiswand heen schenen. Dat is op 27 december 2026 hersteld; aan de printbestanden is niets veranderd.

![Doorsnede van Tidey 2.1 in een bak van 10 liter](renders/geschiedenis/tidey21_doorsnede.jpg)

### Tidey 2.2: stille geiser, demperkap en kiembakjes (31 december 2026)

| Onderdeel | Was (2.1) | Is (2.2) | Waarom |
|---|---|---|---|
| Geiserkamer | ruim, stijgbuis onderaan dicht | smal, stijgbuis onderaan open | les 19 en 27 |
| Buizen | 8 mm, stijgbuis in één stuk | 7,2 mm onderin tot 8,0 mm bovenin, stijgbuis in twee delen | naar boven toe wijder |
| Lucht | ongeveer 1 L/min | 0,35 tot 0,5 L/min, de rest naar een bruissteen | les 22 |
| Kap | sproeikap, lucht door een spleet omlaag | demperkap met deksel, lucht door twee rijen gaatjes omhoog | les 23 |
| Kiembakjes | geen | S, M en L op een eigen printplaat | les 24, 25 en 26 |

Het bed, de sifon, de voet en de klem zijn gelijk gebleven. Hieronder staat hoe het zo gekomen is. Er waren eerst drie geisers naast elkaar. Alleen de stille is gebleven. De kamer en de sproeikap van 2.1 en de ringkamer staan nog in de [versie van 31 december 2026](https://github.com/ketten-dev/tidey-aquaponics/tree/511c5d8/3mf).

**Ringkamer, vervallen.** Een geiserkamer die paste in plaats van die van 2.1, op dezelfde voet, verlengstukken, stijgbuis en slang. Hij is geprint en werkte goed, maar met het oog was er geen duidelijk verschil met de vorige kamer. De stille kamer geeft volgens de berekening evenveel water met half zoveel lucht per stoot, en is volgens de maker stil.

| Onderdeel | Was (2.1) | Is (ringkamer) | Waarom |
|---|---|---|---|
| Valbeen | ronde buis naast de stijgbuis | ring rondom de stijgbuis, met zes doorgangen | lucht en water van alle kanten |
| Onderkant stijgbuis | dicht | open | les 19 |
| Boring in de kamer | 8 mm | 7,2 mm | minder lucht die langs het water glipt |
| Lucht boven de rand | 15 mm | 10,5 mm | les 21 |
| Valhoogte | 8 mm | 28 mm | grotere stoten, minder vaak |

De ringvorm zelf voegt volgens de berekening weinig toe. De winst komt van de open onderkant, en die heeft de stille kamer ook.

![Doorsnede op het moment van afgaan: links de kamer van 2.1 met een dichte stijgbuis, rechts de ringkamer met een open stijgbuis](renders/geschiedenis/tidey22_ringkamer.png)

**Stille kamer met conische buizen.** Door de maker geprint en getest, en daarna nagebouwd in de code van dit project. Hij past op dezelfde voet en slang en in hetzelfde bed.

| Onderdeel | Was (2.1) | Is (stille kamer) | Waarom |
|---|---|---|---|
| Binnenmaat kamer | 36 mm | 30 mm, onderaan 36 mm voor de voet | minder lucht per stoot (les 27) |
| Onderkant stijgbuis | dicht | open | les 19 |
| Valbeen | 7 mm | 6 mm | minder lucht per stoot (les 27) |
| Boring van de buizen | 8 mm | 7,2 mm onderin, 8,0 mm bovenin | wordt naar boven toe wijder |
| Stijgbuis | één stuk, liggend geprint | twee stukken, staand geprint | ronde boring, zonder dakje |

![Doorsnede: links de kamer van 2.1, rechts de stille kamer met een open stijgbuis en een smal valbeen](renders/geschiedenis/tidey22_stille_kamer.jpg)

In gebruik op een bak van 20 L: helemaal stil en toch redelijk wat water (gehoord en gezien, niet gemeten).

**Demperkap.** Een kap in twee delen op dezelfde buis en schotel. Hij vervangt de sproeikap.

| Onderdeel | Was (2.1) | Is (demperkap) | Waarom |
|---|---|---|---|
| Uitstroom | recht omhoog tegen een kegel | vier schuine sleuven, draaiend | water en lucht komen rustiger aan |
| Weg van de lucht | spleet van 0,9 mm, omlaag | 16 gaatjes, tweede kamer, 28 gaatjes, omhoog | les 23 |
| Hoogte boven de bedbodem | 9,7 cm | 13,4 cm | ruimte voor twee kamers |

![Doorsnede van de demperkap op de buis en de schotel, met het deksel als tweede kamer erbovenop](renders/geschiedenis/tidey22_demperkap.jpg)

**Kiembakje, eerste model.** Een bakje voor zaadjes dat binnen over de rand van het groeibed hangt. Er past een stuk spons van 70 × 36 mm in (een schuurspons van 110 × 70 mm in drieën) of twee steenwolpluggen van 36 mm. Er zijn drie hoogtes, een per standpijp. De bodem ligt 8 mm onder de overlooprand, dus elke vloed maakt de onderkant van de spons nat en de bovenkant blijft boven water. Het hangt boven het glas en niet aan de voorkant (les 24).

![Het eerste kiembakje met spons aan de zijwand van het groeibed](renders/geschiedenis/tidey22_kiembakje.jpg)

Geprint: het past netjes op de rand van het groeibed. Bij het printen hing een korte zijkant in de lucht.

**Kiembakje, tweede model.** Zelfde binnenmaat en dezelfde drie hoogtes, maar anders opgebouwd.

| Onderdeel | Was (eerste model) | Is (tweede model) | Waarom |
|---|---|---|---|
| Printstand | op zijn zijkant, brug van 25,5 mm | bodem op de plaat, brug van 8,5 mm | les 25 |
| Haak | volgt de schuine rand van het bed | rechte gleuf van 6,5 mm met een schort | past op het bed (5,95 mm breed) en op glas van 5 mm |
| Wanden | recht, 1,6 mm | schuin, 1,2 mm, met een richel | L, M en S passen in elkaar: samen 76 mm hoog (les 26) |
| Printtijd | 1u31 tot 1u38 | 1u01 tot 1u16 | |

Aan het glas hangt de bodem 56 mm (S), 46 mm (M) of 36 mm (L) onder de glasrand. In een bak van 20 L die tot 40 mm onder de rand gevuld is, staat er bij S altijd 6 tot 16 mm water in de spons. M wordt om en om nat en droog, en L hangt te hoog. Dit is berekend.

![Links een kiembakje aan het groeibed en een aan het glas van de bak, rechts de maten L, M en S in elkaar](renders/geschiedenis/tidey22_kiembakje_v2.jpg)

Plaat B bevat nu de stille geiser met de demperkap, en plaat E de drie kiembakjes. In de [3D-kijker](https://ketten.nl/tidey) hang je een kiembakje in het bed of aan het glas, en zie je het waterverloop van de nieuwe geiser.

## Wat we nog niet weten

- Hoeveel water de stille geiser echt geeft, en hoeveel tijd er tussen de stoten zit. Allebei zijn alleen berekend.
- Hoeveel stiller de demperkap en de stille kamer echt zijn, in decibel, en welke van de twee het meeste doet.
- Of de stille kamer ook in een bak van 10 of 30 L stil is, en wat de conische buizen daaraan bijdragen.
- Of er bij de stille kamer nog lucht onder de rand uit kan lopen. Volgens de berekening zakt het water tot 12 mm boven die rand.
- De werkelijke opbrengst en de start- en stopgrens van de sifon. Alle debieten zijn berekend, met een onzekerheid van ongeveer 40 % voor de geiser.
- Hoe goed zaadjes in het kiembakje kiemen, en of een gewone schuurspons veilig is voor de vissen. Sommige sponzen bevatten een antibacterieel middel.
- Hoe het systeem zich na maanden houdt, met algen en aanslag in de smalle keel.

## Summary in English

Tidey, called Pico 2 until 27 December 2026, is a 3D-printed ebb-and-flow grow bed for one plant on a nano aquarium, with a self-starting siphon and an air-driven geyser pump. Version 2.0 has been printed and works. Version 2.1 was meant to fix its problems; no test result has been recorded. Version 2.2 has a narrower geyser chamber with a riser that is open at the bottom and widens towards the top, and a two-stage silencer cap. Both have been printed and are in use on a 20 L tank: completely silent according to its maker, with a reasonable amount of water (not measured). A ring-shaped chamber was tried first and also worked, but showed no clear difference from the previous one and has been dropped. Version 2.2 also adds seed trays in three depths that nest into each other; the current model has not been printed yet. Main lessons so far:

1. A standpipe with an 11 mm bore or wider does not start on the trickle from a small air pump. Use a 6 mm bore with a 4.8 mm throat just below the rim.
2. A primer cup with a mini siphon does not remove air from the bell. With a narrow bore you do not need a water trap either.
3. Place the geyser chamber at the bottom of the tank and lock it against the weight of the bed, because a chamber full of air floats up.
4. Leave spare height below the trigger level of the chamber, or air escapes underneath.
5. Separate water and air at the outlet. An open cap is loud.
6. Avoid printed threads, nuts and O-rings. If the bed hangs above the tank, small leaks fall back into it.
7. Small isolated islands on the first layer come loose. Make them continuous and add a brim.
8. A CAD model without collisions is not proof. Print cheaply and test with water early.
9. Search for your product name before engraving it. Pico 2 is also a Raspberry Pi board that is used in plant projects.
10. Leave the riser of the geyser pump open at the bottom, so tank water keeps flowing in behind the first slug. Calculated to give about twice the water at a low air flow. The printed chamber works, but no clear difference was visible and the output has not been measured.
11. Keep the rim of the down leg close to the roof of the chamber. Air above the highest water level never takes part (calculated).
12. Silence the outlet in two stages: let the air escape through small holes into a second chamber and through small holes again (heard, not measured).
13. Hang a wet seed tray over the glass, not on the front wall of the bed. On the front wall it can tip an empty bed off the glass (calculated).
14. Let the lip of a hook start on the print bed. A lip that starts in mid-air needs support or forces you to print the part on its side with a long bridge.
15. To nest trays that hang from a flat back wall, offset each tray slightly forward as well as up. The back wall can then stay vertical while the front and the lip are tapered. Make the sizes identical from the rim down, so that different depths fit into each other (calculated).
16. For a silent geyser pump, use less air per burst: a narrow chamber with a small down leg next to a riser that is open at the bottom. Calculated at about 21 ml of air per burst instead of 35 to 39 ml, with about as much water per minute as the ring chamber. The riser widens from 7.2 mm at the bottom to 8.0 mm at the top; how much that adds is unknown (silence heard, not measured).

## Bronnen

- Ontwerp, code en printbestanden: [github.com/ketten-dev/tidey-aquaponics](https://github.com/ketten-dev/tidey-aquaponics)
- Technische specificatie met alle maten: [ONTWERP.md](https://github.com/ketten-dev/tidey-aquaponics/blob/main/ONTWERP.md)
- 3D-kijker met waterverloop: [ketten.nl/tidey](https://ketten.nl/tidey)
- Dit document als webpagina: [ketten.nl/tidey/ontwikkeling](https://ketten.nl/tidey/ontwikkeling)
- Geiserpomp: patent [US6162020A, Masao Kondo, 2000](https://patents.google.com/patent/US6162020A/en)

Licentie: [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.nl), Ketten.
