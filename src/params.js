// Tidey: alle gedeelde maten (mm). Assen: x en y vanaf de binnenhoek van het glas, z = 0 is de bovenkant van de bedbodem.
// Sifondelen worden rond hun eigen as (0,0) gemodelleerd en met SIFON verplaatst; de geiser idem met GEISER.

export const SEG = 96;                 // segmenten per cirkel

// ---------------------------------------------------------------- bak (Dennerle Nano-Cube, 5 mm glas)
export const GLAS = 5.0;
export const HOEK_R = 25.0;             // aangenomen binnenstraal van de ronde voorhoeken; het bed blijft vrij tot 26 mm
export const GLASRAND_Z = 14.0;        // bovenrand glas; het bed hangt 14 mm in de bak
export const KUBUS = { 10: 250, 20: 300, 30: 350 };   // buitenhoogte per inhoud
export const bodemZ = (l) => GLASRAND_Z - (KUBUS[l] - GLAS);   // -231 / -281 / -331
export const PEIL_VOL = -20;           // hoogste bakpeil: ruim onder de uitloop van de standpijp
export const PEIL_LAAG = -42;          // bed vol en wat verdamping

// ---------------------------------------------------------------- sifon (rond de eigen as)
export const SIFON = [118.0, 29.6];
export const VLOER = 2.4;              // bodemdikte bed

// standpijp: een buis van overlooprand tot uitloop, met conus (6 %, Luer-hoek) geklemd in de zitting van het bed
export const BORING_R = 3.0;           // 6 mm: loopt al bij ca. 0,13 L/min als prop vol (berekend), ruim genoeg voor 0,85 tot 1,25 L/min
export const KEEL = { r: 2.4, len: 10.0 };   // keel onder de trechter: trekt al vanaf ca. 0,07 L/min dicht (berekend); onder 5 mm kan een luchtbel niet meer omhoog
export const CREST = { S: 40, M: 50, L: 60 };          // hoogte overlooprand
export const PIJP_R = 5.3;             // buitenstraal schacht
export const UITLOOP_Z = -VLOER - 8.0;   // steekt 8 mm onder het bed uit. Gelijk met de bodem trekt hij onderin nog maar half zo hard, en dan slaat hij bij een ruime pomp niet meer af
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
/** Haken over het glas: een doorlopende lip per glaszijde, met ribben aan de buitenkant. Losse haakjes lieten los van de printplaat. */
export const ZADEL = { gleuf: 5.8, lip: 4.0, rib: 2.4, steek: 18.0, van: 24.0, tot: 168.0 };
export const NOOD_Z = 70.0;            // drempel noodoverloop in de voorwand
/**
 * Kiembakje voor een derde schuurspons (hele: 110 x 70 mm, dus 70 x 36) of twee steenwolpluggen van 36 mm. d = diepte naar binnen vanaf het buitenvlak van de wand.
 * De plek is de zijwand boven het glas: daar valt het gewicht binnen de steunpunten van het bed. Aan de schuine voorwand zou een nat bakje het bed naar binnen laten kantelen.
 * S, M en L zijn vanaf de bovenrand gelijk en alleen verschillend van diepte; de binnenmaat hier geldt op de bodem van S. Daardoor passen ze in elkaar: L onder, dan M, dan S.
 * De bovenrand van het bed is van opzij 5,95 breed en het glas 5,0: een rechte gleuf van 6,5 past dus op allebei.
 */
export const KIEM = {
  lang: 72.0, diep: 37.5, hoek: 6.0, wand: 1.2, vloer: 1.6, top: 84.0, nat: 8.0, plek: 115.0,   // nat: zo hoog komt de vloed in de spons; plek: y in het bed
  gleuf: { buiten: -4.5, binnen: 2.0, dak: 88.3 }, dak: 2.4, schort: 1.6,
  vouw: { half: 43.0, midden: 30.0, uit: 2.0 },                           // het schort staat in het midden 2 mm verder naar buiten; het raakt de rand dus alleen aan de einden
  stap: 18.0, spel: 0.3,                                                  // stapelen: de rand van elk volgend bakje komt zoveel hoger, met zoveel lucht tussen de wanden
  richel: 1.4,                                                            // rondom de buitenkant: hiermee rust het bakje op de rand van het vorige
  sleuf: { n: 3, b: 7.0, rij: 3, dam: 4.0 },
  opschrift: { diepte: 0.5, tekst: [['KETTEN', 9, -12], ['TIDEY KIEM *', 5, -24]] },
};
/** Minibed: dezelfde sifon en geiser in een bakje voor in de hoek. De sifon staat op de diagonaal, net vrij van de sproeikap. */
export const MINI = { w: 106.0, achter: 18.0, voor: 28.0, van: 20.0, tot: 103.0, sifon: [67.5, 67.5], geiser: [30.0, 30.0] };

// ---------------------------------------------------------------- geiser (rond de eigen as; zt = hoogte boven kombodem)
export const GEISER = [32.0, 32.0];
export const STIJG = { af: 12.0, boring: 4.0, zTop: 80.0, deel: 50.0 };   // achtkant, sleutelwijdte 12; boring = straal; zTop = uitstroom boven het bed
/** Het bed is zelf het bovenste stuk van de stijgbuis: van onderen een sok zoals in de verlengstukken, daarboven een achtkante pijp. De pomp kan dus niet omhoog. */
export const HULS = { ro: 8.9, sok: 16.0, hals: 16.0, z: STIJG.zTop };   // ro tot hoogte hals, daarboven sleutelwijdte STIJG.af
/** Schotel op de huls: vangt het water onder de sproeikap op en laat het door vier gaatjes langs de huls weglopen. */
export const SCHOTEL = { af: 40.0, wand: 1.6, z1: 67.0, rand: 72.0, steil: 1.1, gat: 1.5, rGat: 8.4 };
/**
 * Demperkap (proef voor 2.2): past in plaats van de sproeikap op dezelfde buis en schotel. Maten in printstand, dus ondersteboven.
 * Water en lucht komen door vier schuine sleuven draaiend tegen een kegel. De lucht gaat daarna door gaatjes naar een tweede kamer, het deksel, en pas dan naar buiten.
 */
export const DEMPER = {
  af: 46.6, wand: 2.3, vloer: 2.8, H: 51.8,
  rand: { af: 40.4, z: 43.3, schuin: 1.5 },                                            // onderrand om de schotel: 0,2 mm speling, dus de lucht moet naar boven
  kegel: { steel: 4.6, r: 16.5, z: 30.8, dik: 3.6 }, kop: { af: 15.2, sok: 12.1, z: 46.8, bodem: 27.6, top: 35.6 },
  sleuf: { uit: 2.0, z: [26.6, 27.8, 37.3], b: [0, 1.2, 0.5] },            // uit = naast de as; b = halve breedte op die hoogtes
  gat: 0.8, gaten: [[10, 15.5, 18], [6, 9.5, 0]],                         // [aantal, straal, eerste hoek]
  zit: 117.15,                                                            // bovenkant van de kap boven het bed als hij op de buis rust
  deksel: { H: 19.8, af: 43.7, hals: 3.0, z: 15.5, schuin: 1.2, gaten: [[14, 16.0, 90], [10, 11.0, 0], [4, 5.5, 45]] },   // hals = pasrand boven op de kap, sleutelwijdte 0,1 kleiner
};
export const G = (() => {
  const ch = 18.0, wand = 1.8;         // kamer: binnenstraal, wand
  const been = 3.5, kern = STIJG.boring, H = 8.0;        // valbeen straal, valhoogte: lager geeft kortere stoten met minder lucht
  const K = 1 + (been / kern) ** 2;    // 1,77: kamerpeil zakt zoveel sneller dan het beenpeil
  const voet = 7.0, rand = 15.0;       // onderkant voet en kamerrand boven de kombodem; 7 mm: de buisdelen mogen elk een paar mm minder ver in elkaar gaan
  const trip = rand + 30.33;           // kamerpeil bij ontsteken. Het zakt daarna nog door: bij ruwe wanden en halfdichte sleuven tot 19 mm, dus er blijft 11 mm over
  const drempel = trip + K * H;        // onderkant vensters valbeen
  const kruin = drempel - H;           // bovenkant U-doorgang
  const plafond = drempel + 15.0;      // luchtbuffer: houdt het pulseren in stand tot ca. 1 L/min lucht
  const dak = 7.5;
  return { ch, wand, been, kern, H, K, voet, rand, trip, drempel, kruin, plafond, dak, top: plafond + dak,
           doorH: 6.0, doorB: 6.2, tussen: 1.5, jwand: 1.4, sok: 10.0 };
})();
/** Ringkamer (proef voor 2.2): valbeen als ring om een stijgbuis die onderaan open is. Hij past in plaats van de kamer; dak, sok en slang zijn gelijk. */
export const RING = {
  boring: 3.6, wand: 1.6,              // stijgbuis in de kamer
  onder: 16.0,                         // open onderkant, 1 mm boven de kamerrand: tijdens een stoot stroomt hier bakwater na
  ri: 8.5, beker: 1.6,                 // binnenstraal en wand van de ring
  kruin: 36.0,                         // bovenkant doorgangen = kamerpeil bij ontsteken, want in een open buis blijft het peil gelijk aan dat van de bak
  H: 28.0,                             // valhoogte. De rand komt zo 10,5 mm onder het plafond; het water klimt er 7 tot 9 mm bovenuit, dus er blijft bijna geen dode lucht staan
  doorN: 6, doorB: 2.4, doorH: 4.4, spijl: 2.0, plat: 1.2,
};
/**
 * Stille kamer (proef voor 2.2, door de maker getest op 20 L). Zelfde buitenmaten, dak, sok en slang als de kamer; van binnen smaller, met een klein valbeen naast een stijgbuis die onderaan open is.
 * Daardoor zit er per stoot weinig lucht in. De buizen erboven lopen van 7,2 naar 8,0 mm boring en worden dus naar boven toe wijder.
 */
export const STIL = {
  ch: 15.0, trap: [23.0, 26.0],        // binnenstraal; tussen deze hoogtes gaat de wand onder 45 gr van de voetmaat naar deze maat
  boring: 3.6, wand: 1.4,              // stijgbuis, open op de kamerrand
  been: 3.0, x: -8.2,                  // valbeen: straal en hart
  kruin: 31.1, door: { b: 5.0, h: 8.7 },   // doorgang aan de kant van het been; hij loopt onder 45 gr omhoog naar de buis toe
  drempel: 47.5, raam: { x0: -2.5, x1: 2.0, hy: 1.8, plat: 1.2 },
  buis: { onder: 3.6, midden: 3.8, boven: 4.0 },   // boring (straal) van de buizen: onder en boven in de stijgbuis, en waar die in tweeën gaat
};
// bovenste stuk is voor elke kubus gelijk; per 50 mm bakhoogte komt er een verlengstuk bij (10 L: 1, 20 L: 2, 30 L: 3)
export const Z_SOK = HULS.sok - VLOER;                    // bovenkant van de stijgbuis in de sok van het bed
export const STIJG_LEN = Z_SOK - (bodemZ(10) + G.top - G.sok + 0.3) - STIJG.deel;
export const SLANG = { r: 2.35, weerhaak: 2.75, len: 10.0, kanaal: 1.2 };   // pilaar voor luchtslang 4/6

// ---------------------------------------------------------------- printen (PLA, P2S)
export const PERS = 0.05;              // klemmend
export const SCHUIF = 0.20;            // schuivend (straal)
export const BEDPLAAT = 256;
