# Pico 2: ontwerpspecificatie

1-plant-aquaponics op de hoek van een Dennerle Nano-Cube (10/20/30 L, 5 mm glas). Alles geprint in PLA op een P2S, zonder support, zonder O-ringen, draad, moeren of PVC. Alleen luchtslang 4/6 en wat vaseline of siliconen.
Assen: x, y vanaf de binnenhoek van het glas; z = 0 is de bovenkant van de bedbodem. Maten staan in `src/params.js`, hulpfuncties in `src/lib.js`. Geen losse getallen voor gedeelde maten.

## Principe
**Sifon.** Een standpijp met 7 mm boring en vlak onder de trechter een keel van 5,2 mm. In zo'n smalle buis kan een luchtbel nauwelijks tegen het water in omhoog, dus een prop water neemt de lucht mee naar beneden: er is geen waterslot nodig. De keel laat die prop al bij ca. 0,1 L/min ontstaan (berekend; zonder keel 0,18-0,34). Over de rand staat een **kapje** met 2,2 mm spleet. Zodra het water de rand bereikt, sluit het die spleet af en loopt de buis vol. Daarna zuigt het kapje de lucht uit de **klok** en loopt het bed tot onderin leeg. Een **snorkel** aan de klok hangt in een gootje op de bedbodem. Onderin de klokwand zit een opening (z 19,6-25) die altijd onder water staat; daardoor zakt het gootje met het bedpeil mee. Komt de schuin afgesneden snorkelpunt vrij, dan schiet er lucht onder het klokdak en slaat de sifon in een keer af. Het gootje kan daarna niet meteen weer vollopen.
**Starthoogte.** Drie standpijpen (S/M/L, overlooprand op 40/50/60). Het kapje past op alle drie en beweegt mee, dus de start hangt niet van de hoogte af. De pijp klemt met een 6 %-conus in de bedzitting; wat daar lekt, loopt gewoon de bak in.
**Geiser.** Kamer met J-buis, onderin de bak. Lucht drukt het water uit kamer en valbeen; bereikt het peil in het been de U-doorgang, dan blaast de kamer leeg door de stijgbuis en gaat de waterprop mee. Er is 9,5 mm marge voordat de lucht onder de kamerrand wegblaast, en een luchtbuffer van 15 mm boven de vensters houdt het pulseren in stand tot ca. 1 L/min lucht. De pomp hangt aan het bed: de sproeikap rust boven op de huls, een klem onder het bed houdt hem tegen opdrijven.

De modulebeschrijvingen hieronder zijn de oorspronkelijke opdracht. Waar een maat afwijkt, gelden `src/params.js` en de commentaren in de module.

## Regels voor elk deel
- Manifold-solid, 1 component, status NoError, geen ingesloten holtes. Bouwen in gemonteerde stand (sifon rond de sifonas, geiser rond de geiseras met z = gemonteerde hoogte voor de 10 L-kubus, tenzij anders vermeld).
- Printstand per deel hieronder. **Geen support**: vlakken die meer dan 45 graden overhangen alleen als korte brug (<= 6 mm vrij, tussen twee steunen). Geen verborgen print-hulpvormen.
- Wanden minimaal 1,2 mm; waterkerende wanden >= 1,6 mm. Gravures 0,5-0,6 diep, lijndikte >= 0,8 (regelt `text2`).
- Stijl: "mil-spec bionic", PLA in een kleur. Facetten, 45 graden-afschuiningen, vinnen en inkepingen die iets doen (grip, stijfheid, rooster). Korte printtijd weegt zwaar: dunwandig, geen massieve blokken.
- Alle scherpe insteekranden een afschuining van 0,5-1 mm.

## Module `src/sifon.js` (as = (0,0), z gemonteerd)
Hoeken: snorkel staat vergrendeld op 0 graden. Bajonetlippen en -haken op 60/180/300. De klok gaat er 30 graden linksom gedraaid op (snorkel op +30) en vergrendelt **rechtsom** (van boven gezien) naar 0.
- `zitting()` geeft `{ plus, min }` voor het bed en de testpot. `plus` staat op z = 0 en steekt 0,5 mm in de vloer; `min` snijdt ook door de vloer (tot onder -VLOER).
  - huls r `ZIT_R`, z 0..`CONUS.z1`; conisch gat r = r0 + CONUS_SPEL + helling*z van onder de vloer tot boven, invoerkegel bovenaan 0,6.
  - 3 lippen, span 24 graden: r ZIT_R..11.7, bovenkant 12, onderkant 45 graden (8,5 bij r 9,7; 10,5 bij r 11,7). Aanslag: blok van 6 graden, direct aan de **min-kant** van elke lip (hoek midden-18..midden-12), r tot 11,7, van de vloer tot z 12.
  - goot volgens `GOOT`: twee gebogen wanden en twee kopwanden (4 graden dik) binnen a0..a1, hoogte 16, bodem = bedbodem. Vrije ruimte binnen: -10..40 graden, r 16,7..23,4.
- `korf()`: ring `KORF` van z -0,5 tot h met verticale sleuven van 2,4 (z 2 tot h-6, spitse bovenkant), stijf genoeg met een gesloten bovenring.
- `standpijp(crest)`: boring r 3,5 van UITLOOP_Z tot de trechter (45 graden, r 3,5 -> 5,5 op crest). Buiten: schacht r 5,3; conus r0 + helling*z van z -2,4 tot 14; daarboven een kraag met gripvlakken (zeskant of ribben, max r 9,2, z ca. 17,5-25) die 3 mm boven de huls begint; dan r 5,3 tot onder de rand, uitlopend (45 graden) naar RAND_R. Hoogtecijfer (4/5/6 = cm) op de kraag. Uitloop: twee V-inkepingen van 2 mm voor een schone druppel. Print: rechtop (uitloop onder).
- `kapje()`: gemodelleerd met de overlooprand op z = 0. Dak van +2,2 tot +3,6; rok tot -10, ri 8,6; binnenkegel (punt omlaag) die de spleet langs de trechter ca. 2,2 mm houdt; 3 ribben: boven de rand naar binnen tot r 5,0 (rusten op de rand), daaronder tot r = RAND_R + PERS (klemmen licht). Print: ondersteboven.
- `klok()`: koker ri 13,5 wand 1,6, z 0,2..zDak, vlak dak 2,0 erboven, gefacetteerde bovenkant met grip om te draaien, pijl/tekst voor vergrendelen, "PICO". 3 haken: r 10,5..13,5, onderkant z 4,0, bovenkant een 45 graden-kegel evenwijdig aan de lip met 0,5 mm verticale speling. Twee inlaatsleuven, midden op 120 en 240 graden, elk ca. 78 graden breed, z 0..6. Snorkel op 0 graden: buis rc 20, ri 1,6, van zPunt 9 tot het dak; boven zLos 18 met een doorlopende brug (geen dunne spleet) aan de klokwand; bovenin een opening door de klokwand vlak onder het dak (z ca. 65..70, 3,2 breed). Onder z 18 hangt de buis vrij, want daar zit de binnenwand van de goot tussen. Print: ondersteboven (dak op het bed).
- `testpot()`: ronde pot (binnen r 41, wand 1,6, hoogte 78) met VLOER, `zitting()` en geen korf, om de sifon te testen voordat het bed geprint wordt. Maatstrepen op 40/50/60. Print: rechtop.

## Module `src/geiser.js` (as = (0,0); zt = hoogte boven de kombodem uit `G`, z = zt + bodemZ(10))
- `kamer()`: buis ri 18, wand 1,8 van zt `rand` tot `plafond`, dak tot `top`. J-buis in het hart: kern r 4 op (0,0), valbeen r 3 op (-8,5, 0), tussenschot 1,5, buitenwand 1,4. Doorgang onderin: bovenkant op `kruin`, recht deel `doorH` hoog, alle onderkanten onder 45 graden spits (print staat op zijn kop). Het been is bovenaan open naar de kamer tussen `drempel` en `plafond` (vensters, samen >= 50 mm2; onderrand scherp op `drempel`) en NIET open naar de kern. Kern loopt door in een achtkantig stijgbuissok (sleutelwijdte 12,3 aan de mond naar 12,0 op diepte `sok`), met schouder. Luchtkanaal r 1,3 horizontaal door het dak, hart 2,7 onder de dakbovenkant, naar een gat door het plafond op r 12 aan de +x-kant; slangpilaar met weerhaak (`SLANG`) naar +x, vlak met het dak, stevige kraag. Gravures: "AIR" bij de pilaar, "KETTEN", "PICO". Print: ondersteboven.
- `voet()`: kom die 8 mm om de kamer klemt (licht conisch), van zt `voet` tot rand+8. Zijsleuven en bodemsleuven 2,4 breed, samen >= 450 mm2. Een paar vinnen als stijl en als bumper. Schouder waar de kamer op rust. Print: rechtop.
- `stijgbuis()`: achtkant sleutelwijdte 12, lengte `STIJG_LEN`, boring r 4 (bovenkant als 45 graden-dakje afgeplat, want hij wordt **liggend** geprint), uiteinden afgeschuind.
- `verlengstuk()`: netto 50 mm langer: onderaan achtkant 12 zoals de stijgbuis, bovenaan een sok 12 diep (12,3 -> 12,0) met buitenmaat max 17, inwendige overgang zonder richel. Print: rechtop of op de sok, zonder support.
- `sproeikap()`: z gemonteerd. Paddenstoel op de stijgbuis: dak, rok (ri 14, tot z 74), 4 vinnen die op de vlakken van het achtkant klemmen (z 73..80), erboven tot r 4,6 naar binnen gaan en zo op de buis rusten; onderkant vinnen op z 73 = hulsbovenkant. Vrije hoogte boven de buis >= 9. Uitstroom omlaag >= 300 mm2. Print: ondersteboven.
- `klem()`: C-klem om het achtkant (klikt), 8 hoog, met een tweede oog voor de luchtslang (6 mm). Zit direct onder het bed. Print: plat.

## Module `src/bed.js`
- `groeibed()`: grondvlak (0,22)-(22,0)-(182,0)-(182,66)-(66,182)-(0,182), hoeken bij (182,0) en (0,182) 14 mm afgeschuind voor de ronde glashoeken; verticale hoeken gefacetteerd. De afgeschuinde achterhoek laat ruimte voor de siliconennaad en de luchtslang. Vloer z -2,4..0; wand 1,75 tot z 88. De drie voorvlakken krijgen verticale plooien (diepte ~2,4, steek ~18, binnen de omtrek) voor stijfheid; bovenrand met verstijvingslip naar buiten (45 graden-onderkant), niet verder dan x of y = 188.
- Zadels: per glaszijde 3 haken van 30 breed tussen 24 en 168. Gleuf 5,8, dak van de gleuf op z 14,2 (brug), lip 3,2 dik tot z -2,4, bovenkant 45 graden terug naar de wand.
- `zitting()` + `korf()` op `SIFON`, huls voor de stijgbuis op `GEISER` (`HULS`, tot z 73).
- Noodoverloop: 5 sleuven van 5 breed in de schuine voorwand, drempel z 70, 9 hoog, spitse bovenkant. Loopt de sifon vast, dan stroomt het bed hier terug in de bak en niet over tafel.
- Naamplaat op de schuine voorwand met "KETTEN" en kleiner "PICO 2": plaat iets naar buiten verdikt, zodat onder de gravure de volle wand blijft.
- Print: rechtop, alles plat op het bed.
