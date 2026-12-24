// Pico 2: alle gedeelde maten (mm). Assen: x en y vanaf de binnenhoek van het glas, z = 0 is de bovenkant van de bedbodem.
// Sifondelen worden rond hun eigen as (0,0) gemodelleerd en met SIFON verplaatst; de geiser idem met GEISER.

export const SEG = 96;                 // segmenten per cirkel

// ---------------------------------------------------------------- bak (Dennerle Nano-Cube, 5 mm glas)
export const GLAS = 5.0;
export const HOEK_R = 25.0;             // aangenomen binnenstraal van de ronde voorhoeken; het bed blijft vrij tot 26 mm
export const GLASRAND_Z = 14.0;        // bovenrand glas; het bed hangt 14 mm in de bak
export const KUBUS = { 10: 250, 20: 300, 30: 350 };   // buitenhoogte per inhoud
export const bodemZ = (l) => GLASRAND_Z - (KUBUS[l] - GLAS);   // -231 / -281 / -331
export const PEIL_VOL = -30;           // hoogste kompeil: gelijk met het einde van de standpijp
export const PEIL_LAAG = -52;          // bed vol en wat verdamping

// ---------------------------------------------------------------- sifon (rond de eigen as)
export const SIFON = [118.0, 29.6];
export const VLOER = 2.4;              // bodemdikte bed

// standpijp: een buis van overlooprand tot uitloop, met conus (6 %, Luer-hoek) geklemd in de zitting van het bed
export const BORING_R = 3.0;           // 6 mm: loopt al bij ca. 0,13 L/min als prop vol (berekend), ruim genoeg voor 0,85 tot 1,25 L/min
export const KEEL = { r: 2.4, len: 10.0 };   // keel onder de trechter: trekt al vanaf ca. 0,07 L/min dicht (berekend); onder 5 mm kan een luchtbel niet meer omhoog
export const CREST = { S: 40, M: 50, L: 60 };          // hoogte overlooprand
export const PIJP_R = 5.3;             // buitenstraal schacht
export const UITLOOP_Z = -30.0;
export const CONUS = { r0: 7.0, helling: 0.03, z0: -VLOER, z1: 14.0 };   // straal pijp r(z) = r0 + helling*z
export const CONUS_SPEL = 0.06;        // gat is zoveel ruimer (straal): zakt de pijp nominaal op zijn plaats
export const RAND_R = 6.4;             // buitenstraal bij de overlooprand
export const TRECHTER_R = 5.5;         // boring loopt onder 45 gr uit tot hier op de rand

// kapje: kleine klok op de standpijp; smalle spleet sluit de buis af zodra water de rand bereikt
export const KAPJE = { spleet: 2.2, ri: 8.6, wand: 1.2, dak: 1.4, rok: 10.0 };   // rok: zover onder de rand
// zitting (deel van het bed): huls met conisch gat en drie bajonetlippen
export const ZIT_R = 9.7;
export const BAJ = { n: 3, r: 11.7, span: 24, zTop: 12.0, zOnder: 8.5, stop: 6, draai: 30, speling: 0.5 };
// klok
export const KLOK = { ri: 13.5, wand: 1.6, zDak: 70.0, dak: 2.0, haakRi: 10.5, haakZ0: 4.0, sleufH: 4.5 };
// snorkel aan de klok hangt in een gootje op de bedbodem: valt het gootje droog, dan slaat de sifon in een keer af
export const SNORKEL = { rc: 20.0, ri: 1.6, wand: 1.2, zPunt: 10.5, zLos: 19.5 };   // onder zLos hangt de buis vrij van de klokwand
export const GOOT = { r0: 15.5, r1: 16.7, r2: 23.4, r3: 24.6, h: 17.5, a0: -14, a1: 44 };   // binnenwand r0..r1, buitenwand r2..r3
export const KORF = { ri: 27.0, wand: 1.4, h: 78.0, sleuf: 2.4, n: 16 };           // houdt hydrokorrels weg

// ---------------------------------------------------------------- bed
export const BED = { w: 182.0, wand: 1.75, h: 88.0, achter: 22.0, voor: 116.0 };   // h = bovenrand (z); voor 116: zwaartepunt ruim binnen de zadels
export const ZADEL = { gleuf: 5.8, lip: 3.2, van: 24.0, tot: 168.0, n: 3, tab: 30.0 };
export const NOOD_Z = 70.0;            // drempel noodoverloop in de voorwand

// ---------------------------------------------------------------- geiser (rond de eigen as; zt = hoogte boven kombodem)
export const GEISER = [32.0, 32.0];
export const HULS = { ri: 6.9, ro: 8.7, z: 73.0 };       // huls in het bed waar de stijgbuis doorheen gaat
export const STIJG = { af: 12.0, boring: 4.0, zTop: 80.0, deel: 50.0 };   // achtkant, sleutelwijdte 12; boring = straal
export const G = (() => {
  const ch = 18.0, wand = 1.8;         // kamer: binnenstraal, wand
  const been = 3.5, kern = STIJG.boring, H = 8.0;        // valbeen straal, valhoogte: lager geeft kortere stoten met minder lucht
  const K = 1 + (been / kern) ** 2;    // 1,77: kamerpeil zakt zoveel sneller dan het beenpeil
  const voet = 3.0, rand = 11.0;       // onderkant voet en kamerrand boven de kombodem
  const trip = rand + 18.33;           // kamerpeil bij ontsteken; het zakt daarna nog 4 tot 15 mm door en mag de rand niet halen
  const drempel = trip + K * H;        // onderkant vensters valbeen
  const kruin = drempel - H;           // bovenkant U-doorgang
  const plafond = drempel + 15.0;      // luchtbuffer: houdt het pulseren in stand tot ca. 1 L/min lucht
  const dak = 7.5;
  return { ch, wand, been, kern, H, K, voet, rand, trip, drempel, kruin, plafond, dak, top: plafond + dak,
           doorH: 6.0, doorB: 6.2, tussen: 1.5, jwand: 1.4, sok: 10.0 };
})();
// bovenste stuk is voor elke kubus gelijk; per 50 mm bakhoogte komt er een verlengstuk bij (10 L: 1, 20 L: 2, 30 L: 3)
export const STIJG_LEN = STIJG.zTop - (bodemZ(10) + G.top - G.sok + 0.3) - STIJG.deel;
export const SLANG = { r: 2.35, weerhaak: 2.75, len: 10.0, kanaal: 1.2 };   // pilaar voor luchtslang 4/6

// ---------------------------------------------------------------- printen (PLA, P2S)
export const PERS = 0.05;              // klemmend
export const SCHUIF = 0.20;            // schuivend (straal)
export const BEDPLAAT = 256;
