// Geiserpomp van de Pico 2: kamer met J-buis, voet, stijgbuis, verlengstuk, sproeikap en klem.
// Alles rond de geiseras (0,0). Kamer en voet zijn in zt (hoogte boven de kombodem) getekend en gaan pas op het eind naar z.
import { G, STIJG, STIJG_LEN, HULS, SLANG, PERS, KUBUS, VLOER, bodemZ } from './params.js';
import { cyl, cone, box, union, diff, common, hull, poly2, prism, revolve, fin, ngon, ngonBlock, polar, textTop, textSide, printstand, SQ2 } from './lib.js';

// ---------------------------------------------------------------- maten die alleen hier gelden
const BX = -(G.kern + G.tussen + G.been);                 // hart valbeen
const ZS = G.top - G.sok;                                 // diepte stijgbuissok in de kamer (zt)
const AF = STIJG.af, HA = AF / 2;
const SOKW = 1.6;                                         // wand rond de sok
const PUNT = { r: 4.6, lucht: 0.3 };                      // insteekeind: 45 gr-kegel vanaf r 4,6; hangt 0,3 boven de schouder
const TROM = { af: 40.4, cb: 1.2, ct: 0.8 };              // zeskant dak
const ZL = G.top - SLANG.r;                               // hart luchtkanaal en slangpilaar
const LX = 12.0;                                          // gat door het plafond
const PX = { voet: TROM.af / 2, stop: 22.8 };             // slangpilaar: dakvlak, aanslag voor de slang
const VENSTER = { x0: -3.1, x1: -(HA + SOKW) - BX, hy: 1.95, plat: 1.2 };   // t.o.v. hart valbeen; plat = recht stukje op de drempel
const VOET = { klem: 8.0, ri: G.ch, ro: G.ch + 1.6, ring: G.ch + G.wand + 1.7, vloer: 1.6, vin: 24.0, sleuf: 2.4, n: 24, zSleuf: G.rand - 2.6 };
const V_SOK = 12.0, V_AF = 15.6;                          // verlengstuk: sokdiepte, sleutelwijdte buiten (17 over de hoeken)
const KAP = { ri: 14.0, wand: 1.5, zRok: 74.0, zDak: 89.8, dak: 2.0, schuin: 4.0, vin: 1.6 };
const KRAAG = { r0: HULS.ro + 0.25, r1: HULS.ro + 1.35, lip: 1.5, spleet: 0.1 };   // druipkraag in de sproeikap, valt over de huls
const Z_STIJG = STIJG.zTop - STIJG_LEN;                   // onderkant stijgbuis
const VINHOEK = 30;                                       // 6 vinnen op 30 + 60k: hoeken van het zeskant

// ---------------------------------------------------------------- hulpvormen
/** Cirkel met aan de +y-kant een 45 gr-dakje, afgeplat op hoogte kap: print liggend zonder support. */
const druppel = (r, kap = r, n = 48) => {
  const p = Array.from({ length: n + 1 }, (_, i) => (135 + 270 * i / n) * Math.PI / 180).map((a) => [r * Math.cos(a), r * Math.sin(a)]);
  return [...p, [r * SQ2 - kap, kap], [kap - r * SQ2, kap]];
};
/** Doorsnede [[y,z],...] langs de x-as van x0 naar x1. */
const langsX = (pts, x0, x1) => prism(pts, x0, x1).rotate([90, 0, 90]);
const plak = (af, z, n = 8) => prism(ngon(n, af), z, z + 0.001);
/** 45 gr-kegel die naar boven opengaat; begrenst insteekeind en schouder. */
const kegel = (r, z, l) => cone(r, r + l, l, z);
/** Holte van een stijgbuissok: achtkant 12,3 aan de mond naar 12,0 op de bodem, schouder onder 45 gr. ze = onderkant van de ingestoken buis. */
const sokgat = (ze, zMond) => common(
  union(prism(ngon(8, AF), ze - 2, ze - PUNT.lucht + 0.002), hull(plak(AF, ze - PUNT.lucht), plak(AF + 0.3, zMond - 0.501)),
        hull(plak(AF + 0.3, zMond - 0.501), plak(AF + 1.3, zMond)), prism(ngon(8, AF + 1.3), zMond, zMond + 1)),
  kegel(G.kern, ze - PUNT.lucht - (PUNT.r - G.kern), zMond - ze + 6));
/** Achtkant buisdeel met insteekpunt onderaan. */
const insteek = (z0, z1, ct = 0) => common(ngonBlock(8, AF, z0, z1, 0, ct), kegel(PUNT.r, z0, z1 - z0 + 1));

// ---------------------------------------------------------------- kamer
/** Buitenvorm of holte (d = 0) van kern en valbeen; onderkanten spits. */
const tweeling = (d, zTop) => [[G.kern, 0], [G.been, BX]].map(([r, x]) =>
  union(cyl(r + d, zTop - (G.kruin - G.doorH) + d * (SQ2 - 1), G.kruin - G.doorH - d * (SQ2 - 1), x), cone(0, r + d, r + d, G.kruin - G.doorH - r - d * SQ2, x)));

function jbuis() {
  const kraag = union(ngonBlock(8, AF + 2 * SOKW, ZS - 1.5, G.plafond + 1),
                      common(cone(G.kern + G.jwand, HA + SOKW + 1, HA + SOKW + 1 - G.kern - G.jwand, ZS - 1.5 - (HA + SOKW - G.kern - G.jwand)), ngonBlock(8, AF + 2 * SOKW, 40, ZS - 1)));
  // twee vinnen op de hoeken van het valbeen: dragen (op zijn kop) de beenwand boven de vensters
  const stijl = [135, 225].map((a) => fin([[G.been + 0.2, G.plafond + 1], [G.been + 3.2, G.plafond + 1], [G.been + 3.2, G.drempel - 1], [G.been + 1, G.drempel - 7], [G.been + 0.2, G.drempel - 7]], 1.6, a).translate([BX, 0, 0]));
  return union(hull(...tweeling(G.jwand, G.plafond + 1)), kraag, stijl);
}

function jholte() {
  const [kern, been] = tweeling(0, G.plafond), zd = G.kruin - G.doorH, hw = G.doorB / 2, { x0, x1, hy, plat } = VENSTER;
  const raam = (a, b) => { const m = (b - a - plat) / 2; return [[a, G.plafond], [b, G.plafond], [b, G.drempel + m], [b - m, G.drempel], [a + m, G.drempel], [a, G.drempel + m]]; };
  const opz = prism(raam(x0, x1), -8, 8).rotate([90, 0, 0]).translate([BX, 0, 0]);                 // +y en -y
  const vensters = union(opz, langsX(raam(-hy, hy), BX - 9, BX - 2.2));
  return union(
    common(kern, box(-9, -9, 0, 9, 9, ZS)),
    diff(been, box(BX + x1, -9, ZS - 1.5, 0, 9, 99)),                                              // boven de drempel blijft 1,6 wand rond de sok staan
    langsX([[-hw, G.kruin], [hw, G.kruin], [hw, zd], [0, zd - hw], [-hw, zd]], BX, 0),              // U-doorgang
    vensters, sokgat(ZS + PUNT.lucht, G.top));
}

const kanaal = () => union(langsX(druppel(SLANG.kanaal).map(([y, z]) => [y, -z]), LX, PX.stop + SLANG.len + 1).translate([0, 0, ZL]),
                           cyl(SLANG.kanaal, ZL - G.plafond + 1, G.plafond - 1, LX));

function pilaar() {
  const s = (r, x, dx = 0.01) => langsX(druppel(r, SLANG.r), x, x + dx), eind = PX.stop + SLANG.len, w = SLANG.weerhaak;
  const kraag = hull(langsX([[-7, SLANG.r], [7, SLANG.r], [7, -1], [3.6, -4.4], [-3.6, -4.4], [-7, -1]], PX.voet - 1, PX.voet),
                     langsX([[-4.2, SLANG.r], [4.2, SLANG.r], [4.2, -1.8], [1.8, -4.2], [-1.8, -4.2], [-4.2, -1.8]], PX.stop - 1, PX.stop));
  const haak = (x) => hull(s(w, x), s(SLANG.r, x + 2.2));
  return union(kraag, s(SLANG.r, PX.voet, eind - PX.voet - 0.5), haak(eind - 6.2), haak(eind - 3), hull(s(SLANG.r, eind - 0.8), s(SLANG.r - 0.4, eind - 0.01))).translate([0, 0, ZL]);
}

export function kamer() {
  const ro = G.ch + G.wand, zv = G.rand + VOET.klem + 2.5;
  const huid = revolve([[0, G.rand], [ro - 0.6, G.rand], [ro, G.rand + 0.8], [ro, G.plafond + 1], [0, G.plafond + 1]]);
  // vinnen uit de hoeken van het dak, uitlopend in de kamerwand: stijf, en houvast om de voet los te trekken
  const boog = Array.from({ length: 9 }, (_, i) => i / 8).map((t) => [ro + 2.6 * t ** 1.7, zv + (G.plafond + TROM.cb - zv) * t]);
  const vinnen = polar(fin([[ro - 1, zv], ...boog, [ro - 1, G.plafond + TROM.cb]], 1.6), 6, VINHOEK);
  const lijf = union(diff(union(huid, vinnen), cyl(G.ch, G.plafond - G.rand + 1, G.rand - 1)),
                     ngonBlock(6, TROM.af, G.plafond, G.top, TROM.cb, TROM.ct), pilaar(), jbuis());
  const zt = (G.plafond + TROM.cb + G.top - TROM.ct) / 2, r = TROM.af / 2;
  return diff(lijf, jholte(), kanaal(), textSide('KETTEN', 4, r, zt, 60, 0.5), textSide('PICO', 4, r, zt, 120, 0.5), textSide('AIR>', 4, r, zt, 300, 0.5))
    .translate([0, 0, bodemZ(10)]);
}

// ---------------------------------------------------------------- voet
export function voet() {
  const { ri, ro, ring, vloer, vin, sleuf, n, zSleuf } = VOET, z0 = G.voet, z1 = G.rand + VOET.klem, kr = G.ch + G.wand, d = ring - ro;
  const kom = revolve([[0, z0], [ro - 0.6, z0], [ro, z0 + 0.6], [ro, G.rand - 0.6 - d], [ring, G.rand - 0.6], [ring, z1 - 0.5], [ring - 0.5, z1],
    [kr + 0.75, z1], [kr + 0.15, z1 - 0.8], [kr - PERS, G.rand], [ri, G.rand], [ri, z0 + vloer], [0, z0 + vloer]]);
  // bumpers: houden de kamer van het glas en zijn de grip om de voet los te trekken
  const vinnen = polar(fin([[ro - 0.8, z0], [ro + 0.3, z0], [vin, z0 + vin - ro - 0.3], [vin, G.rand - 3], [ring - 0.3, z1 - 0.5], [ring - 0.8, z1 - 0.5], [ring - 0.8, G.rand - 0.6], [ro - 0.8, G.rand - 0.6 - d]], 1.6), 6, VINHOEK);
  // sleuven lopen door van de bodem in de zijkant; om en om lang en kort, zodat de spijlen naar binnen toe breed genoeg blijven
  const h = sleuf / 2, gat = (r) => common(langsX([[-h, 0], [h, 0], [h, zSleuf - h], [0, zSleuf], [-h, zSleuf - h]], r, 30),
                                           prism([[r, 0], [r + h, -h], [30, -h], [30, h], [r + h, h]], 0, 30));
  return diff(union(kom, vinnen), polar(gat(7.4), n / 2, 180 / n), polar(gat(14.2), n / 2, 540 / n)).translate([0, 0, bodemZ(10)]);
}

// ---------------------------------------------------------------- stijgbuis en verlengstuk
export function stijgbuis() {
  const boring = prism(druppel(STIJG.boring, STIJG.boring + 0.2, 72), Z_STIJG - 1, STIJG.zTop + 1).rotate([0, 0, -90]);   // dakje naar +x
  return insteek(Z_STIJG, STIJG.zTop, 0.6).subtract(boring);
}

/** Bovenste verlengstuk (direct onder de stijgbuis). */
export function verlengstuk() {
  const z0 = Z_STIJG - STIJG.deel, z1 = Z_STIJG - PUNT.lucht + V_SOK;
  const sok = common(ngonBlock(8, V_AF, Z_STIJG - 3.5, z1), union(hull(plak(AF, Z_STIJG - 1.3), plak(V_AF + 1, Z_STIJG - 1.3 + (V_AF + 1 - AF) / 2)), prism(ngon(8, V_AF + 1), Z_STIJG + 0.9, z1 + 1)));
  return diff(union(insteek(z0, Z_STIJG + 1), sok), cyl(G.kern, STIJG.deel + 1, z0 - 1), sokgat(Z_STIJG, z1));
}

// ---------------------------------------------------------------- sproeikap
/** Druipkraag: dekt de spleet tussen stijgbuis en huls af, zodat er geen opgepompt water langs de buis terugloopt in de bak. Loopt vanaf de vier vinnen onder 45 gr af en is zo zonder support te printen. */
function druipkraag() {
  const { r0, r1, lip, spleet } = KRAAG, zt = STIJG.zTop, zo = HULS.z - lip, v = KAP.vin / 2, b = v + zt - zo + 1;
  const vorm = revolve([[0, HULS.z], [r0, HULS.z], [r0, zo], [r1, zo], [r1, zt - (r1 - HA - 0.5)], [HA + 0.5, zt], [0, zt]]);
  const dak = langsX([[-b, zo - 1], [b, zo - 1], [v, zt], [-v, zt]], -20, 20);
  return diff(common(vorm, union(dak, dak.rotate([0, 0, 90]))), prism(ngon(8, AF + 2 * spleet), zo - 1, zt + 1));
}
export function sproeikap() {
  const { ri, wand, zRok, zDak, dak, schuin, vin } = KAP, z1 = zDak + dak, a = 2 * ri, b = a + 2 * wand, k = wand * (SQ2 - 1);
  const buiten = union(prism(ngon(8, b), zRok, zDak - schuin + k + 0.001), hull(plak(b, zDak - schuin + k), plak(b - 2 * (z1 - zDak + schuin - k), z1 - 0.001)));
  const binnen = union(prism(ngon(8, a), zRok - 1, zDak - schuin + 0.001), hull(plak(a, zDak - schuin), plak(a - 2 * schuin, zDak - 0.001)));
  // kroon van V-inkepingen: het water valt in losse stralen en neemt lucht mee
  const kroon = polar(prism([[-2.6, zRok - 1], [2.6, zRok - 1], [0, zRok + 1.6]], 0, 20).rotate([90, 0, 0]), 16, 11.25);
  const blad = fin([[HA - PERS + 0.8, HULS.z], [ri + 0.7, HULS.z], [ri + 0.7, zDak - schuin], [ri - schuin + 0.7, zDak + 0.5], [PUNT.r, zDak + 0.5], [PUNT.r, STIJG.zTop], [HA - PERS, STIJG.zTop], [HA - PERS, HULS.z + 0.8]], vin);
  return union(diff(buiten, binnen, kroon), polar(blad, 4), druipkraag()).subtract(textTop('PICO', 5, z1));
}

// ---------------------------------------------------------------- klem
export function klem() {
  const z1 = -VLOER - 0.2, w = 1.8, h = 8, ha = HA - PERS, ro = ha + w, tip = 5.0, xt = ha + ha * Math.tan(Math.PI / 8) - tip;
  const oog = { r: 3.05, w: 1.6 }, xo = -(ro + oog.r + 0.2);
  const ring = poly2(ngon(8, 2 * ro)).subtract(poly2(ngon(8, 2 * ha))).subtract(poly2([[0, -tip], [xt, -tip], [xt + 9, -tip - 9], [xt + 9, tip + 9], [xt, tip], [0, tip]]));
  const lip = [1, -1].map((m) => poly2([[xt + 0.6, tip + 0.6], [xt + 3, tip + 3], [xt + 1.5, tip + 4.5], [xt - 0.9, tip + 2.1]].map(([x, y]) => [x, m * y])));   // invoer en duimgreep
  const slang = poly2(ngon(8, 2 * (oog.r + oog.w))).subtract(poly2(ngon(24, 2 * oog.r))).translate([xo, 0]).subtract(poly2([[xo - 20, -2.2], [xo, -2.2], [xo, 2.2], [xo - 20, 2.2]]));
  const brug = poly2([[xo + oog.r + 0.1, -3], [-ha - 0.3, -3], [-ha - 0.3, 3], [xo + oog.r + 0.1, 3]]);
  return ring.add(lip[0]).add(lip[1]).add(slang).add(brug).extrude(h).translate([0, 0, z1 - h]);
}

// ---------------------------------------------------------------- overzicht
/** 10/20/30 L: 1/2/3 verlengstukken. */
export const nVerleng = (l) => (KUBUS[l] - 200) / STIJG.deel;

export function delen() {
  const k = kamer(), v = voet(), s = stijgbuis(), e = verlengstuk(), p = sproeikap(), c = klem();
  const diep = (x) => (l) => [x.translate([0, 0, bodemZ(l) - bodemZ(10)])];
  return {
    Kamer: { s: k, om: true, mont: diep(k) },
    Voet: { s: v, om: false, mont: diep(v) },
    Stijgbuis: { s, om: (x) => printstand(x.rotate([0, -90, 0])), mont: () => [s] },          // liggend, dakje van de boring boven
    Verlengstuk: { s: e, om: true, mont: (l) => Array.from({ length: nVerleng(l) }, (_, i) => e.translate([0, 0, -i * STIJG.deel])) },
    Sproeikap: { s: p, om: true, mont: () => [p] },
    Klem: { s: c, om: false, mont: () => [c.rotate([0, 0, 45])] },                             // slangoog naar de hoek van de bak
  };
}
