# Tidey: ontwerpspecificatie

Heette tot 27 december 2026 Pico 2.

1-plant-aquaponics op de hoek van een Dennerle Nano-Cube (10/20/30 L, 5 mm glas). Alles geprint in PLA op een P2S, zonder support, zonder O-ringen, draad, moeren of PVC. Alleen luchtslang 4/6 en wat vaseline of siliconen.
Assen: x, y vanaf de binnenhoek van het glas; z = 0 is de bovenkant van de bedbodem. Maten staan in `src/params.js`, hulpfuncties in `src/lib.js`. Geen losse getallen voor gedeelde maten.

## Principe
**Sifon.** Een standpijp met 6 mm boring en vlak onder de trechter een keel van 4,8 mm. In zo'n smalle buis kan een luchtbel nauwelijks tegen het water in omhoog, dus een prop water neemt de lucht mee naar beneden: er is geen waterslot nodig. De keel laat die prop al bij ca. 0,07 L/min ontstaan (berekend, band 0,04-0,15; de boring zelf 0,13-0,17). De geiser geeft bij 10 L 0,15 L/min; de eerste geprinte versie start daarop. Over de rand staat een **kapje** met 2,2 mm spleet. Zodra het water de rand bereikt, sluit het die spleet af. Eerst kan het nog een tijdje langs de wand sijpelen; dan sluit een prop de keel af en loopt de buis vol. Door het kapje hoeft daarvoor maar ca. 0,1 ml lucht weg, zonder kapje 2,5-3 ml. De lucht in de **klok** boven de rok van het kapje (7-19 ml) blijft gewoon staan. De klok zorgt ervoor dat het bed tot onderin leegloopt; met alleen het kapje zou het bij de rok ophouden. Een **snorkel** aan de klok hangt in een gootje op de bedbodem. Onderin de klokwand zit een opening (z 19,6-25) die altijd onder water staat; daardoor zakt het gootje met het bedpeil mee. Komt de schuin afgesneden snorkelpunt vrij (bedpeil 6-10, de waterhuid houdt hem even dicht), dan schiet er lucht in de klok en slaat de sifon in een keer af. Het gootje kan daarna niet meteen weer vollopen.
**Starthoogte.** Drie standpijpen (S/M/L, overlooprand op 40/50/60). Het kapje past op alle drie en beweegt mee, dus de start hangt niet van de hoogte af. De pijp klemt met een 6 %-conus in de bedzitting; wat daar lekt, loopt gewoon de bak in.
**Geiser.** Kamer met J-buis, onderin de bak. Lucht drukt het water uit kamer en valbeen; bereikt het peil in het been de U-doorgang, dan blaast de kamer leeg door de stijgbuis en gaat de waterprop mee. Bij het ontsteken staat het peil 30 mm boven de kamerrand. De prop komt traag op gang (bijna een seconde), dus het peil zakt daarna nog door; met ruwe wanden en half dichte voetsleuven tot 11 mm boven de rand. Een luchtbuffer van 15 mm boven de vensters houdt het pulseren in stand tot 1,25 à 1,5 L/min lucht. De stijgbuis klemt van onderen in een sok in het bed en stuit op een schouder, zodat het bed de opdrijvende kamer tegenhoudt. De huls in het bed is het laatste stuk van de buis.
**Sproeikap.** Water en lucht scheiden zich onder de kap. Het water valt in een schotel rond de huls en loopt door 4 gaatjes (r 1,5) langs de huls het bed in. De lucht gaat onder de binnenklok door, over de schotelrand (122 mm2) en dan omlaag langs de mantel. Twee kamers met een spleet ertussen werken als demper voor het hoge geluid.

De weg hiernaartoe, met alle fouten en oorzaken, staat in [CHANGELOG.md](CHANGELOG.md).

**Verbeterd na de eerste print** (27 december 2026; de eerste versie werkt, deze versie is nog niet geprint)
1. *Haken.* Zes losse lippen van elk ca. 60 mm2 kwamen na laag 5 los van de plaat. Nu per glaszijde een doorlopende lip met ribben (617 mm2 bij het groeibed, 351 bij het minibed) en een brim die de lippen aan het bed vastmaakt.
2. *Kamer drijft omhoog.* Een kamer vol lucht duwt met 0,2 tot 0,3 N, en de klem hield dat niet. De stijgbuis zit nu in een sok met schouder in het bed. De spleet langs de buis, en daarmee de druipkraag, is vervallen.
3. *Lucht onder de kamer uit.* Met ruwe geprinte wanden en deels dichte voetsleuven zakte het peil volgens het model tot 10-11 mm, precies de kamerrand (11). Het hervullen van de stijgbuis duurt dan 0,55 s, terwijl er 0,77 s is: krap, maar niet de oorzaak. De kamer is 12 mm langer. Dat kost 6-9 % opbrengst; het bakpeil mag daarom 10 mm hoger.
4. *Geluid.* Nieuwe sproeikap met schotel, zie hierboven. Een grove schatting geeft 9 tot 35 dB meer demping tussen 2 en 6 kHz, en weinig tot niets onder 1,5 kHz. Niet gemeten.
5. *Uitloop.* Van 28 naar 8 mm onder het bed. Gelijk met de bodem kan ook, de conus dicht af, maar dan zakt de afvoer onderin van 0,80 naar 0,37 L/min en duurt leeglopen 58 in plaats van 40 s; de sifon slaat dan bij een ruime geiser minder zeker af. Met 8 mm is het 0,55 L/min en 50 s.
6. *Minibed* in plaats van de testpot: twee haken, sifon en geiser, 0,5 L korrels.

**Verbeterd na narekening** (24 december 2026)
1. *Lek langs de stijgbuis.* Tussen het achtkant en de huls (`HULS.ri` 6,9) zit een spleet van 30 mm2 tot onder het bed; geschat 10-40 % van het opgepompte water liep daar terug. De sproeikap heeft nu een druipkraag die 1,5 mm over de huls valt; er blijft 3-4 mm2 open. Vervallen op 27 december, zie hierboven.
2. *Startmarge bij 10 L.* Keel van 5,2 naar 4,8 en boring van 7 naar 6. De drempel daalt van ca. 0,10 naar 0,07 L/min. Prijs: de sifon trekt 1,28 in plaats van 1,55 L/min (onderin 0,85), dus bij 20 en 30 L mag de geiser niet doorlopend stromen.
3. *Marge onder de kamerrand.* Valhoogte `H` van 13 naar 8, `trip` omhoog, drempel en plafond gelijk. De stoten zijn korter (2,5 s) en gebruiken minder lucht: 17-26 % meer water bij 1 L/min.

De modulebeschrijvingen hieronder zijn de oorspronkelijke opdracht. Waar een maat afwijkt, gelden `src/params.js` en de commentaren in de module.

## Regels voor elk deel
- Manifold-solid, 1 component, status NoError, geen ingesloten holtes. Bouwen in gemonteerde stand (sifon rond de sifonas, geiser rond de geiseras met z = gemonteerde hoogte voor de 10 L-kubus, tenzij anders vermeld).
- Printstand per deel hieronder. **Geen support**: vlakken die meer dan 45 graden overhangen alleen als korte brug (<= 6 mm vrij, tussen twee steunen). Geen verborgen print-hulpvormen.
- Wanden minimaal 1,2 mm; waterkerende wanden >= 1,6 mm. Gravures 0,5-0,6 diep, lijndikte >= 0,8 (regelt `text2`).
- Stijl: "mil-spec bionic", PLA in een kleur. Facetten, 45 graden-afschuiningen, vinnen en inkepingen die iets doen (grip, stijfheid, rooster). Korte printtijd weegt zwaar: dunwandig, geen massieve blokken.
- Alle scherpe insteekranden een afschuining van 0,5-1 mm.

## Module `src/sifon.js` (as = (0,0), z gemonteerd)
Hoeken: snorkel staat vergrendeld op 0 graden. Bajonetlippen en -haken op 60/180/300. De klok gaat er 30 graden linksom gedraaid op (snorkel op +30) en vergrendelt **rechtsom** (van boven gezien) naar 0.
- `zitting()` geeft `{ plus, min }` voor beide bedden. `plus` staat op z = 0 en steekt 0,5 mm in de vloer; `min` snijdt ook door de vloer (tot onder -VLOER).
  - huls r `ZIT_R`, z 0..`CONUS.z1`; conisch gat r = r0 + CONUS_SPEL + helling*z van onder de vloer tot boven, invoerkegel bovenaan 0,6.
  - 3 lippen, span 24 graden: r ZIT_R..11.7, bovenkant 12, onderkant 45 graden (8,5 bij r 9,7; 10,5 bij r 11,7). Aanslag: blok van 6 graden, direct aan de **min-kant** van elke lip (hoek midden-18..midden-12), r tot 11,7, van de vloer tot z 12.
  - goot volgens `GOOT`: twee gebogen wanden en twee kopwanden (4 graden dik) binnen a0..a1, hoogte 17,5, bodem = bedbodem. Vrije ruimte binnen: -10..40 graden, r 16,7..23,4.
- `korf()`: ring `KORF` van z -0,5 tot h met verticale sleuven van 2,4 (z 2 tot h-6, spitse bovenkant), stijf genoeg met een gesloten bovenring.
- `standpijp(crest)`: boring `BORING_R` van UITLOOP_Z tot de keel (`KEEL`) onder de trechter (45 graden, tot r 5,5 op crest). Buiten: schacht r 5,3; conus r0 + helling*z van z -2,4 tot 14; daarboven een kraag met gripvlakken (zeskant of ribben, max r 9,2, z ca. 17,5-25) die 3 mm boven de huls begint; dan r 5,3 tot onder de rand, uitlopend (45 graden) naar RAND_R. Hoogtecijfer (4/5/6 = cm) op de kraag. Uitloop: twee V-inkepingen van 2 mm voor een schone druppel. Print: rechtop (uitloop onder).
- `kapje()`: gemodelleerd met de overlooprand op z = 0. Dak van +2,2 tot +3,6; rok tot -10, ri 8,6; binnenkegel (punt omlaag) die de spleet langs de trechter ca. 2,2 mm houdt; 3 ribben: boven de rand naar binnen tot r 5,0 (rusten op de rand), daaronder tot r = RAND_R + PERS (klemmen licht). Print: ondersteboven.
- `klok()`: koker ri 13,5 wand 1,6, z 0,2..zDak, vlak dak 2,0 erboven, gefacetteerde bovenkant met grip om te draaien, pijl/tekst voor vergrendelen, "TIDEY". 3 haken: r 10,5..13,5, onderkant z 4,0, bovenkant een 45 graden-kegel evenwijdig aan de lip met 0,5 mm verticale speling. Twee inlaatsleuven, midden op 120 en 240 graden, elk ca. 78 graden breed, z 0..4,5. Snorkel op 0 graden: buis rc 20, ri 1,6, van zPunt 10,5 tot het dak; boven zLos 19,5 met een doorlopende brug (geen dunne spleet) aan de klokwand; bovenin een opening door de klokwand vlak onder het dak (z ca. 65..70, 3,2 breed). Onder z 19,5 hangt de buis vrij, want daar zit de binnenwand van de goot tussen. Print: ondersteboven (dak op het bed).

## Module `src/geiser.js` (as = (0,0); zt = hoogte boven de kombodem uit `G`, z = zt + bodemZ(10))
- `kamer()`: buis ri 18, wand 1,8 van zt `rand` tot `plafond`, dak tot `top`. J-buis in het hart: kern r 4 op (0,0), valbeen r 3 op (-8,5, 0), tussenschot 1,5, buitenwand 1,4. Doorgang onderin: bovenkant op `kruin`, recht deel `doorH` hoog, alle onderkanten onder 45 graden spits (print staat op zijn kop). Het been is bovenaan open naar de kamer tussen `drempel` en `plafond` (vensters, samen >= 50 mm2; onderrand scherp op `drempel`) en NIET open naar de kern. Kern loopt door in een achtkantig stijgbuissok (sleutelwijdte 12,3 aan de mond naar 12,0 op diepte `sok`), met schouder. Luchtkanaal r 1,3 horizontaal door het dak, hart 2,7 onder de dakbovenkant, naar een gat door het plafond op r 12 aan de +x-kant; slangpilaar met weerhaak (`SLANG`) naar +x, vlak met het dak, stevige kraag. Gravures: "AIR" bij de pilaar, "KETTEN", "TIDEY". Print: ondersteboven.
- `voet()`: kom die 8 mm om de kamer klemt (licht conisch), van zt `voet` tot rand+8. Zijsleuven en bodemsleuven 2,4 breed, samen >= 450 mm2. Een paar vinnen als stijl en als bumper. Schouder waar de kamer op rust. Print: rechtop.
- `geiserhuls()`: `{ plus, min }` voor beide bedden: achtkantige sok van onderen (`HULS.sok` diep, zelfde passing als het verlengstuk), achtkantige buis tot `HULS.z`, daaraan de schotel (`SCHOTEL`) met 4 gaatjes op 45 graden.
- `stijgbuis()`: achtkant sleutelwijdte 12, lengte `STIJG_LEN`, boring r 4 (bovenkant als 45 graden-dakje afgeplat, want hij wordt **liggend** geprint), beide uiteinden gelijk.
- `verlengstuk()`: netto 50 mm langer: onderaan achtkant 12 zoals de stijgbuis, bovenaan een sok 12 diep (12,3 -> 12,0) met buitenmaat max 17, inwendige overgang zonder richel. Print: rechtop of op de sok, zonder support.
- `sproeikap()`: z gemonteerd. Dak met kegel boven de boring, binnenklok, mantel over de schotelrand (spleet 0,9), 4 vinnen die op het achtkant klemmen. Print: ondersteboven.
- `klem()`: C-klem om het achtkant (klikt), 8 hoog, met een tweede oog voor de luchtslang (6 mm). Zit om de stijgbuis en houdt alleen de slang. Print: plat.

## Module `src/bed.js`
`BEDDEN` bevat de maten van het groeibed en het minibed (106 x 106, `MINI`). Alles hieronder geldt voor beide, met de getallen van het groeibed.
- `groeibed()`: grondvlak (0,22)-(22,0)-(182,0)-(182,66)-(66,182)-(0,182), hoeken bij (182,0) en (0,182) 14 mm afgeschuind voor de ronde glashoeken; verticale hoeken gefacetteerd. De afgeschuinde achterhoek laat ruimte voor de siliconennaad en de luchtslang. Vloer z -2,4..0; wand 1,75 tot z 88. De drie voorvlakken krijgen verticale plooien (diepte ~2,4, steek ~18, binnen de omtrek) voor stijfheid; bovenrand met verstijvingslip naar buiten (45 graden-onderkant), niet verder dan x of y = 188.
- Zadels: per glaszijde een doorlopende haak (24 tot 168) met ribben om de 18 mm. Gleuf 5,8, dak van de gleuf op z 14,2 (brug), lip 4,0 dik tot z -2,4, bovenkant 45 graden terug naar de wand. Moet op de printplaat beginnen als een strook van minstens 250 mm2 (`check.js`).
- `zitting()` + `korf()` op `SIFON`, `geiserhuls()` op `GEISER` (`HULS`, tot z 80).
- Noodoverloop: 5 sleuven van 5 breed in de schuine voorwand, drempel z 70, 9 hoog, spitse bovenkant. Loopt de sifon vast, dan stroomt het bed hier terug in de bak en niet over tafel.
- Naamplaat op de schuine voorwand met "KETTEN" en kleiner "TIDEY": plaat iets naar buiten verdikt, zodat onder de gravure de volle wand blijft.
- Print: rechtop, alles plat op het bed.
