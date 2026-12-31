// Geiserpomp van de Tidey: kamer met J-buis, voet, stijgbuis, verlengstuk, huls met schotel (in het bed), sproeikap en klem.
// Proef voor 2.2: ringkamer (in plaats van de kamer) en demperkap met deksel (in plaats van de sproeikap).
// Alles rond de geiseras (0,0). Kamer en voet zijn in zt (hoogte boven de kombodem) getekend en gaan pas op het eind naar z.
import { G, RING, STIL, DEMPER, STIJG, STIJG_LEN, HULS, SCHOTEL, SLANG, PERS, KUBUS, VLOER, Z_SOK, bodemZ } from './params.js';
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
/** Sproeikap als geluiddemper. bel = binnenklok (vangt de stoot en laat het water in de schotel zakken), mantel = over de schotelrand heen. */
const KAP = { bel: { af: 30.0, wand: 1.6, z0: 68.5 }, mantel: { spleet: 0.9, wand: 2.4, z0: 64.0 }, zDak: 95.0, dak: 2.4, schuin: 4.0, vin: 1.6, kegel: { z: 85.0, r: 8.5 } };
const Z_STIJG = Z_SOK - STIJG_LEN;                        // onderkant stijgbuis
/** Stand van de kap in de bak: tekst leesbaar vanaf de voorhoek, vinnen op de diagonalen en dus buiten de doorsnedes. Hij past in acht standen. */
export const KAPSTAND = 135;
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
/** Holte van een stijgbuissok: achtkant 12,3 aan de mond naar 12,0 op de bodem, schouder onder 45 gr tot boring r. ze = onderkant van de ingestoken buis. */
const sokgat = (ze, zMond, r = G.kern) => common(
  union(prism(ngon(8, AF), ze - 2, ze - PUNT.lucht + 0.002), hull(plak(AF, ze - PUNT.lucht), plak(AF + 0.3, zMond - 0.501)),
        hull(plak(AF + 0.3, zMond - 0.501), plak(AF + 1.3, zMond)), prism(ngon(8, AF + 1.3), zMond, zMond + 1)),
  kegel(r, ze - PUNT.lucht - (PUNT.r - r), zMond - ze + 6));
/** Achtkant buisdeel met insteekpunt onderaan. */
const insteek = (z0, z1, ct = 0) => common(ngonBlock(8, AF, z0, z1, 0, ct), kegel(PUNT.r, z0, z1 - z0 + 1));

// ---------------------------------------------------------------- kamer
/** Buitenvorm of holte (d = 0) van kern en valbeen; onderkanten spits. */
const tweeling = (d, zTop) => [[G.kern, 0], [G.been, BX]].map(([r, x]) =>
  union(cyl(r + d, zTop - (G.kruin - G.doorH) + d * (SQ2 - 1), G.kruin - G.doorH - d * (SQ2 - 1), x), cone(0, r + d, r + d, G.kruin - G.doorH - r - d * SQ2, x)));

/** Wand rond de sok, onder 45 gr uitlopend uit een buis met buitenstraal r. */
const kraag = (r) => union(ngonBlock(8, AF + 2 * SOKW, ZS - 1.5, G.plafond + 1),
                           common(cone(r, HA + SOKW + 1, HA + SOKW + 1 - r, ZS - 1.5 - (HA + SOKW - r)), ngonBlock(8, AF + 2 * SOKW, 40, ZS - 1)));

function jbuis() {
  // twee vinnen op de hoeken van het valbeen: dragen (op zijn kop) de beenwand boven de vensters
  const stijl = [135, 225].map((a) => fin([[G.been + 0.2, G.plafond + 1], [G.been + 3.2, G.plafond + 1], [G.been + 3.2, G.drempel - 1], [G.been + 1, G.drempel - 7], [G.been + 0.2, G.drempel - 7]], 1.6, a).translate([BX, 0, 0]));
  return union(hull(...tweeling(G.jwand, G.plafond + 1)), kraag(G.kern + G.jwand), stijl);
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

/** Losse delen zonder het binnenwerk: wand met vinnen, dak en slangpilaar. smal = { ch, trap }: boven de voet een kleinere binnenstraal. */
function schil(smal) {
  const rv = G.ch + G.wand, ro = (smal?.ch ?? G.ch) + G.wand, zv = G.rand + VOET.klem + 2.5, [za, zb] = smal?.trap ?? [0, 0];
  const huid = revolve([[0, G.rand], [rv - 0.6, G.rand], [rv, G.rand + 0.8], ...(smal ? [[rv, za], [ro, zb]] : []), [ro, G.plafond + 1], [0, G.plafond + 1]]);
  const hol = smal ? revolve([[0, G.rand - 1], [G.ch, G.rand - 1], [G.ch, za], [smal.ch, zb], [smal.ch, G.plafond], [0, G.plafond]]) : cyl(G.ch, G.plafond - G.rand + 1, G.rand - 1);
  // vinnen uit de hoeken van het dak, uitlopend in de kamerwand: stijf, en houvast om de voet los te trekken
  const boog = Array.from({ length: 9 }, (_, i) => i / 8).map((t) => [ro + (smal ? 4.2 * t ** 1.45 : 2.6 * t ** 1.7), zv + (G.plafond + TROM.cb - zv) * t]);
  const vinnen = polar(fin([[ro - 1, zv], ...boog, [ro - 1, G.plafond + TROM.cb]], 1.6), 6, VINHOEK);
  return [diff(union(huid, vinnen), hol), ngonBlock(6, TROM.af, G.plafond, G.top, TROM.cb, TROM.ct), pilaar()];
}
/** Gravures op de vlakken van het dak, met de hoek waar ze staan. */
const dakTekst = (...paren) => {
  const zt = (G.plafond + TROM.cb + G.top - TROM.ct) / 2, r = TROM.af / 2;
  return paren.map(([t, a]) => textSide(t, 4, r, zt, a, 0.5));
};
const DAKTEKST = [['KETTEN', 60], ['TIDEY', 120], ['AIR>', 300]];

export const kamer = () => diff(union(...schil(), jbuis()), jholte(), kanaal(), dakTekst(...DAKTEKST)).translate([0, 0, bodemZ(10)]);

// ---------------------------------------------------------------- ringkamer (proef voor 2.2)
/**
 * Zelfde kamer met een ander binnenwerk. De lucht zakt in een ring rondom de stijgbuis en gaat door zes doorgangen naar binnen.
 * De stijgbuis loopt door naar beneden en is daar open, zodat er tijdens een stoot bakwater nastroomt.
 */
export function ringkamer() {
  const { boring, wand, onder, ri, beker, kruin, H, doorN, doorB, doorH, spijl, plat } = RING;
  const rb = boring + wand, ro = ri + beker, rand = kruin + H, hb = doorB / 2, zd = kruin - doorH, zb = zd - hb, zo = zb - beker * SQ2;   // zb, zo: laagste punt van de bodem, binnen en buiten
  // bekerbodem onder 45 gr naar de buis toe: op zijn kop zonder support te printen
  const kom = revolve([[rb - 0.5, zo - 0.5], [rb, zo], [ro, zo + ro - rb], [ro, G.plafond], [ri, G.plafond], [ri, zb + ri - rb], [rb, zb], [rb - 0.5, zb]]);
  // boven de rand open tot het plafond, op zes spijlen na; onderaan een V van 45 gr met een vlak stukje op de rand
  const w = ro / 2 + 1, h = w - plat / 2;
  const spijlen = polar(fin([[rb - 0.4, rand + 1], [ro, rand + 1], [ro, G.plafond + 0.5], [rb - 0.4, G.plafond + 0.5]], spijl), 6, VINHOEK);
  const vensters = diff(union(polar(langsX([[-w, G.plafond], [w, G.plafond], [w, rand + h], [plat / 2, rand], [-plat / 2, rand], [-w, rand + h]], 6, 14), 6)), spijlen);
  const doorgang = langsX([[-hb, kruin], [hb, kruin], [hb, zd], [0, zb], [-hb, zd]], 0, rb + 0.05);
  return diff(union(...schil(), kraag(rb), cyl(rb, G.plafond - onder, onder), diff(kom, vensters), spijlen),
    cyl(boring, ZS - onder + 1, onder - 1), polar(doorgang, doorN), sokgat(ZS + PUNT.lucht, G.top, boring), kanaal(), dakTekst(...DAKTEKST, ['RING', 240])).translate([0, 0, bodemZ(10)]);
}

// ---------------------------------------------------------------- stille kamer (proef voor 2.2)
/** Smalle kamer met een klein valbeen naast een open stijgbuis. De doorgang daartussen loopt onder 45 gr op, zodat hij op zijn kop zonder support print en de lucht vanzelf naar de buis stijgt. */
export function stilleKamer() {
  const { boring, wand, been, x, kruin, door, drempel, raam } = STIL, rb = boring + wand, rl = been + wand, xl = x + been, hb = door.b / 2, onder = kruin - door.h;   // xl: wand tussen been en buis
  const spits = (r, z) => union(cyl(r, G.plafond + 1 - z - r, z + r, x), cone(0, r, r, z, x));             // punt van 45 gr onderaan
  // doorsnede [y, z] die vanaf xl onder 45 gr oploopt naar de buis
  const schuif = (pts, x0, x1) => hull(...[x0, x1].map((q) => langsX(pts, q, q + 0.001).translate([0, 0, q - xl])));
  const gat = schuif([[-hb, kruin], [hb, kruin], [hb, onder + hb], [0, onder], [-hb, onder + hb]], xl - 0.6, 0);
  const wang = schuif([[-hb - wand, kruin + wand], [hb + wand, kruin + wand], [hb + wand, onder + 1.2], [-hb - wand, onder + 1.2]], xl - 1, -boring);
  const z0 = onder - been - 0.4, stijl = [135, 225].map((a) => fin([[been + 0.2, G.plafond + 1], [been + 2.35, G.plafond + 1], [been + 2.35, drempel - 1], [been + 1, drempel - 2.35], [been + 0.2, drempel - 2.35]], 1.6, a).translate([x, 0, 0]));
  const vorm = (a, b) => { const m = (b - a - raam.plat) / 2; return [[a, G.plafond], [b, G.plafond], [b, drempel + m], [b - m, drempel], [a + m, drempel], [a, drempel + m]]; };
  const ramen = union(prism(vorm(raam.x0, raam.x1), -8, 8).rotate([90, 0, 0]).translate([x, 0, 0]), langsX(vorm(-raam.hy, raam.hy), 0.6 - STIL.ch, x - 1));   // tot vlak voor de buitenwand
  const buis = cyl(rb, G.plafond - G.rand + 0.5, G.rand), holBeen = diff(union(spits(been, z0), ramen), box(xl, -9, 0, 9, 9, 99));
  return diff(union(...schil(STIL), kraag(rb), buis, common(union(spits(rl, z0 - wand), wang), box(-20, -9, 0, 0, 9, G.plafond + 1)), stijl),
    holBeen, common(gat, box(xl - 0.6, -9, 0, 0, 9, 99)), cyl(boring, ZS - G.rand + 1, G.rand - 1), sokgat(ZS + PUNT.lucht, G.top, boring), kanaal(), dakTekst(...DAKTEKST, ['STIL', 240])).translate([0, 0, bodemZ(10)]);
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
  const boring = prism(druppel(STIJG.boring, STIJG.boring + 0.2, 72), Z_STIJG - 1, Z_SOK + 1).rotate([0, 0, -90]);   // dakje naar +x
  return common(insteek(Z_STIJG, Z_SOK), insteek(-Z_SOK, -Z_STIJG).mirror([0, 0, 1])).subtract(boring);              // beide einden gelijk: hij kan niet verkeerd om
}

/** Buisdeel van z0 tot zs met bovenop een sok voor het volgende deel. Boring (straal) r0 onderaan, r1 bij de sok. */
function buisdeel(z0, zs, r0, r1 = r0) {
  const z1 = zs - PUNT.lucht + V_SOK;
  const sok = common(ngonBlock(8, V_AF, zs - 3.5, z1), union(hull(plak(AF, zs - 1.3), plak(V_AF + 1, zs - 1.3 + (V_AF + 1 - AF) / 2)), prism(ngon(8, V_AF + 1), zs + 0.9, z1 + 1)));
  return diff(union(insteek(z0, zs + 1), sok), cone(r0, r1, zs - z0, z0), cyl(r0, 1.01, z0 - 1), cyl(r1, 1, zs - 0.01), sokgat(zs, z1, r1));
}
/** Bovenste verlengstuk (direct onder de stijgbuis). */
export const verlengstuk = (r = G.kern) => buisdeel(Z_STIJG - STIJG.deel, Z_STIJG, r);

/** Stijgbuis in twee delen die rechtop geprint worden, met een boring die naar boven toe wijder wordt (proef voor 2.2). */
const Z_MIDDEN = Z_SOK - STIJG_LEN / 2;
export const stijgOnder = () => buisdeel(Z_STIJG, Z_MIDDEN, STIL.buis.onder, STIL.buis.midden);
export function stijgBoven() {
  const { midden, boven } = STIL.buis, l = Z_SOK - Z_MIDDEN;
  return diff(common(insteek(Z_MIDDEN, Z_SOK), insteek(-Z_SOK, -Z_MIDDEN).mirror([0, 0, 1])), cone(midden, boven, l, Z_MIDDEN), cyl(midden, 1.01, Z_MIDDEN - 1), cyl(boven, 1.01, Z_SOK - 0.01),
    textSide('TIDEY >', 4, HA, (Z_MIDDEN + Z_SOK) / 2, 0, 0.4, true));   // de pijl wijst omhoog: de wijde kant hoort boven
}

// ---------------------------------------------------------------- huls en schotel: vast deel in het bed
const S = SCHOTEL, trechter = (af, z) => hull(plak(AF, z - (af - AF) / 2 * S.steil), plak(af, z));
const S_BINNEN = { af: S.af - 2 * S.wand, z: S.z1 - S.wand * S.steil + S.wand * Math.hypot(1, S.steil) };   // binnenkegel ligt haaks gemeten `wand` hoger
/** Huls waar de stijgbuis van onderen in klemt, met een schotel onder de sproeikap. Bed: vloer + plus - min. */
export function geiserhuls() {
  const zh = HULS.hals, rAf = AF / 2 - 0.2;
  const huls = union(cyl(HULS.ro, zh + 0.5, -0.5), cone(HULS.ro, rAf, HULS.ro - rAf, zh), ngonBlock(8, AF, zh, HULS.z, 0, 0.6));
  const schotel = diff(union(trechter(S.af, S.z1), prism(ngon(8, S.af), S.z1 - 0.002, S.rand)), union(trechter(S_BINNEN.af, S_BINNEN.z), prism(ngon(8, S_BINNEN.af), S_BINNEN.z - 0.002, S.rand + 1)));
  const gat = cyl(S.gat, 14, HULS.z - 30, S.rGat, 0, 32);     // door de kegel, vlak langs de huls
  const sok = sokgat(0, HULS.sok).mirror([0, 0, 1]).translate([0, 0, Z_SOK]);
  // de gaatjes gaan alleen door de schotel, niet door de huls: rGat - gat is groter dan de halve hoekmaat van het achtkant
  return { plus: union(diff(schotel, polar(gat, 4, 45)), huls), min: union(sok, cyl(STIJG.boring, HULS.z - Z_SOK + 2, Z_SOK - 1)) };
}
/** Alles binnen de buitenkant van huls, schotel en sproeikap: daar komen geen korrels. */
export const geiservrij = () => union(cyl(HULS.ro, HULS.z + 1, -1), trechter(S.af, S.z1), prism(ngon(8, S.af + 2 * (KAP.mantel.spleet + KAP.mantel.wand)), S.z1 - 0.01, 110));
/** Binnenkant van de schotel tot de rand, gemeten tot halverwege de wand. */
export const schotelRuimte = () => union(trechter(S.af - S.wand, S.z1 + 0.6), prism(ngon(8, S.af - S.wand), S.z1 + 0.59, S.rand));

// ---------------------------------------------------------------- sproeikap
/**
 * De stoot lucht komt in de binnenklok, keert om, gaat onder de rand door, over de rand van de schotel en door een nauwe spleet omlaag
 * tussen de korrels. Twee holtes met daartussen een vernauwing laten vooral het hoge geluid niet door. Het water loopt langs de
 * binnenklok in de schotel, dus het komt niet in de luchtspleet en valt nergens vrij naar beneden.
 */
export function sproeikap() {
  const { bel, mantel, zDak, dak, schuin, vin, kegel: k } = KAP, z1 = zDak + dak, mi = S.af + 2 * mantel.spleet, mo = mi + 2 * mantel.wand;
  const koker = (ai, ao, z0) => diff(prism(ngon(8, ao), z0, zDak + 0.5), prism(ngon(8, ai), z0 - 1, zDak + 1));
  const kroon = polar(prism([[-2.6, mantel.z0 - 1], [2.6, mantel.z0 - 1], [0, mantel.z0 + 1.6]], 0, 40).rotate([90, 0, 0]), 16, 11.25);
  const buiten = diff(union(koker(mi, mo, mantel.z0), hull(plak(mo, zDak - 0.001), plak(mo, z1 - 1.6), plak(mo - 3.2, z1 - 0.001))), kroon);
  // binnenin: schuine hoek onder het dak en een kegel boven de buis, zodat de prop omgebogen wordt in plaats van tegen het dak te slaan
  const hoek = diff(prism(ngon(8, bel.af + 1), zDak - schuin, zDak + 0.5), hull(plak(bel.af, zDak - schuin - 0.001), plak(bel.af - 2 * schuin, zDak - 0.001)));
  const splitser = cone(0.4, k.r, zDak - k.z + 0.01, k.z), ri = bel.af / 2, ro = ri + bel.wand;
  const blad = fin([[HA - PERS + 0.8, 66], [ri + 0.5, 70], [ri + 0.5, zDak + 0.5], [PUNT.r, zDak + 0.5], [PUNT.r, HULS.z], [HA - PERS, HULS.z], [HA - PERS, 66.8]], vin);
  const web = fin([[ro - 0.5, S.rand + 2], [mi / 2 + 0.5, S.rand + 2], [mi / 2 + 0.5, zDak + 0.5], [ro - 0.5, zDak + 0.5]], vin);
  return union(buiten, koker(bel.af, 2 * ro, bel.z0), hoek, splitser, polar(blad, 4), polar(web, 4)).subtract(textTop('TIDEY', 7, z1));
}

// ---------------------------------------------------------------- demperkap met deksel (proef voor 2.2)
const gaten = (lijst) => lijst.flatMap(([n, r, a]) => polar(cyl(DEMPER.gat, DEMPER.vloer + 2, -1, r), n, a));
/** Van printstand naar gebruik: omgedraaid, met de bovenkant op hoogte z. */
const opKop = (s, z) => s.rotate([180, 0, 0]).translate([0, 0, z]);

/** Eerste kamer: past om de buis en de schotel. Het water draait langs de kegel naar beneden, de lucht gaat door de gaatjes omhoog. */
export function demperkap() {
  const { af, wand, vloer, H, rand, kegel: k, kop, sleuf: q, deksel } = DEMPER, binnen = af - 2 * wand, hals = deksel.af - 0.1, zr = rand.z + rand.schuin;
  const huid = union(prism(ngon(8, hals), 0, deksel.hals + 0.001), hull(plak(hals, deksel.hals), plak(af, deksel.hals + (af - hals) / 2)), prism(ngon(8, af), deksel.hals + (af - hals) / 2, H));
  const holte = union(prism(ngon(8, binnen), vloer, rand.z), hull(plak(binnen, rand.z - 0.001), plak(rand.af, zr)), prism(ngon(8, rand.af), zr, H + 1));
  // de kegel heeft een kom rondom de kop; onder de kop is hij massief
  const zk = k.z - (k.r - k.steel), rk = kop.af / 2, zKom = k.z - (k.r - k.dik) + rk, schotel = cone(k.steel, k.r, k.r - k.steel, zk).subtract(cone(rk, k.r - k.dik + 1, k.r - k.dik - rk + 1, zKom));
  const boring = union(cone(0.4, G.kern - 0.2, G.kern - 0.6, kop.bodem - G.kern + 0.6), cyl(G.kern, kop.top - kop.bodem + 0.01, kop.bodem),
    hull(cyl(G.kern, 0.001, kop.top), plak(kop.sok, kop.top + 2.2)), prism(ngon(8, kop.sok), kop.top + 2.2, kop.z + 1));
  const [z0, z1, z2] = q.z, [, b1, b2] = q.b, ruit = [[-q.uit, z0], [-q.uit + b1, z1], [-q.uit + b2, z2], [-q.uit - b2, z2], [-q.uit - b1, z1]];
  const kern = diff(union(schotel, prism(ngon(8, kop.af), zKom - 0.01, kop.z)), boring);
  const sleuven = common(union(polar(langsX(ruit, 0, kop.af), 4, 45)), prism(ngon(8, kop.af + 0.01), z0 - 1, kop.z));
  return opKop(union(diff(huid, holte, gaten(DEMPER.gaten)), cyl(k.steel, zk - vloer + 0.6, vloer - 0.1), diff(kern, sleuven)), DEMPER.zit);
}

/** Tweede kamer: klemt om de hals boven op de kap. */
export function demperdeksel() {
  const { af, wand, vloer, deksel: d } = DEMPER, binnen = af - 2 * wand, z1 = d.z + d.schuin, top = DEMPER.zit - d.hals - 0.05 + d.H;
  const holte = union(prism(ngon(8, binnen), vloer, d.z), hull(plak(binnen, d.z - 0.001), plak(d.af, z1)), prism(ngon(8, d.af), z1, d.H + 1));
  return opKop(diff(ngonBlock(8, af, 0, d.H, 1.4), holte, gaten(d.gaten)), top).subtract(textTop('TIDEY', 5, top, 0, 0, 0, 0.5));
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

/** mont = plek in de bak bij 10/20/30 L. nieuw = plek in de proefopstelling voor 2.2; wat `oud` is, valt daar weg. */
export function delen() {
  const k = kamer(), r = ringkamer(), sk = stilleKamer(), so = stijgOnder(), sb = stijgBoven(), es = verlengstuk(STIL.boring), dk = demperkap(), dd = demperdeksel(), geen = () => [], v = voet(), s = stijgbuis(), e = verlengstuk(), p = sproeikap(), c = klem();
  const diep = (x) => (l) => [x.translate([0, 0, bodemZ(l) - bodemZ(10)])];
  const onderaan = (x) => (l) => Array.from({ length: nVerleng(l) }, (_, i) => x.translate([0, 0, -i * STIJG.deel]));
  return {
    Kamer: { s: k, om: true, mont: diep(k), oud: true },
    Ringkamer: { s: r, om: true, mont: geen },
    StilleKamer: { s: sk, om: true, mont: geen, nieuw: diep(sk) },
    Voet: { s: v, om: false, mont: diep(v) },
    Stijgbuis: { s, om: (x) => printstand(x.rotate([0, -90, 0])), mont: () => [s], oud: true },          // liggend, dakje van de boring boven
    StijgbuisOnder: { s: so, om: true, mont: geen, nieuw: () => [so] },
    StijgbuisBoven: { s: sb, om: false, mont: geen, nieuw: () => [sb] },
    Verlengstuk: { s: e, om: true, mont: onderaan(e), oud: true },
    VerlengstukSmal: { s: es, om: true, mont: geen, nieuw: onderaan(es) },
    Sproeikap: { s: p, om: true, mont: () => [p.rotate([0, 0, KAPSTAND])], oud: true },
    Demperkap: { s: dk, om: true, mont: geen, nieuw: () => [dk.rotate([0, 0, KAPSTAND])] },
    Demperdeksel: { s: dd, om: true, mont: geen, nieuw: () => [dd.rotate([0, 0, KAPSTAND])] },
    Klem: { s: c, om: false, mont: () => [c.rotate([0, 0, 45])] },                             // slangoog naar de hoek van de bak
  };
}
