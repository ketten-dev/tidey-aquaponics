// Pico 2: sifon rond de eigen as (0,0). zitting() en korf() horen bij het bed; de rest zijn losse delen.
import { SEG, VLOER, BORING_R, KEEL, CREST, PIJP_R, UITLOOP_Z, CONUS, CONUS_SPEL, RAND_R, TRECHTER_R, KAPJE, ZIT_R, BAJ, KLOK,
         SNORKEL, GOOT, KORF, PERS } from './params.js';
import { SQ2, cyl, box, union, diff, hull, poly2, revolve, fin, ngonBlock, prism, polar, rad,
         textTop, textSide } from './lib.js';

// ---------------------------------------------------------------- lokale maten en hulpjes
const MIDDEN = [60, 180, 300];                               // bajonetlippen en -haken
const rc = (z) => CONUS.r0 + CONUS.helling * z;              // conusstraal van de pijp
/** Profiel [[r,z],...] over een sector a0..a1, even fijn verdeeld als een hele cirkel. */
const sector = (rz, a0, a1) => revolve(rz, a0, a1 - a0, Math.max(3, Math.ceil(SEG * (a1 - a0) / 360)));
const rh = (r0, r1, z0, z1) => [[r0, z0], [r1, z0], [r1, z1], [r0, z1]];

// ---------------------------------------------------------------- vast deel in het bed
/** Huls met conisch gat, bajonetlippen met aanslag en het gootje voor de snorkel. Bed: vloer + plus - min. */
export function zitting() {
  const h = CONUS.z1, ri = ZIT_R - 0.5, b = BAJ, u = b.r - ZIT_R;
  const lip = [[ri, b.zOnder - 0.5], [b.r, b.zOnder + u], [b.r, b.zTop - 0.5], [b.r - 0.5, b.zTop], [ri, b.zTop]];
  const stop = [[ri, -0.5], [b.r, -0.5], [b.r, b.zTop - 0.5], [b.r - 0.5, b.zTop], [ri, b.zTop]];
  const g = GOOT, i0 = g.a0 + 4, i1 = g.a1 - 4;
  const goot = diff(sector(rh(g.r0, g.r3, -0.5, g.h), g.a0, g.a1),
    // vrije ruimte met invoerschuinte bovenaan
    sector([[g.r1, -1], [g.r2, -1], [g.r2, g.h - 0.5], [g.r2 + 1, g.h + 0.5], [g.r1 - 1, g.h + 0.5], [g.r1, g.h - 0.5]], i0, i1));
  const plus = union(cyl(ZIT_R, h + 0.5, -0.5), goot, MIDDEN.flatMap((m) => [
    sector(lip, m - b.span / 2 - b.stop, m + b.span / 2),    // lip loopt door tot boven de aanslag
    sector(stop, m - b.span / 2 - b.stop, m - b.span / 2)]));
  // gat: pijpconus + speling, invoer 0,6 boven, 0,5 onder (olifantenpoot van de eerste laag)
  const r = (z) => rc(z) + CONUS_SPEL, v = -VLOER;
  const min = revolve([[0, v - 1], [r(v) + 1.5, v - 1], [r(v + 0.5), v + 0.5], [r(h - 0.6), h - 0.6], [r(h) + 1.6, h + 1], [0, h + 1]]);
  return { plus, min };
}

/** Korf tegen hydrokorrels: twee rijen sleuven, half versprongen, met een doorlopende band halverwege. */
export function korf() {
  const k = KORF, ro = k.ri + k.wand, b = k.sleuf / 2, zm = 38;
  const mantel = revolve([[k.ri, -0.5], [ro, -0.5], [ro, k.h - 0.5], [ro - 0.5, k.h], [k.ri + 0.5, k.h], [k.ri, k.h - 0.5]]);
  const sleuf = (z0, z1) => fin([[-b, z0], [b, z0], [b, z1 - b], [0, z1], [-b, z1 - b]], 6).translate([0, k.ri + k.wand / 2, 0]);
  return diff(mantel, polar(sleuf(2, zm - 1.6), k.n), polar(sleuf(zm + 1.6, k.h - 6), k.n, 180 / k.n));
}

// ---------------------------------------------------------------- standpijp en kapje
const RAND_H = 5;                                            // hoogte van de rechte rand waar het kapje op klemt
const KRAAG = { af: 9.2 * 2 * Math.cos(Math.PI / 6), z0: CONUS.z1 + 6, z1: 27 };   // zeskant 15,9 (sleutel 16); 6 mm boven de huls: zoveel mag de pijp dieper zakken voor hij klemt
export function standpijp(crest) {
  const uz = UITLOOP_Z, v = -VLOER, k = KRAAG, u = RAND_R - PIJP_R;
  const buiten = revolve([[0, uz], [PIJP_R, uz], [PIJP_R, v - (rc(v) - PIJP_R)], [rc(v), v], [rc(k.z0 + 1.6), k.z0 + 1.6], [PIJP_R, k.z0 + 4],
    [PIJP_R, crest - RAND_H - u], [RAND_R, crest - RAND_H], [RAND_R, crest], [0, crest]]);
  const zk = crest - (TRECHTER_R - KEEL.r), zo = zk - KEEL.len;                       // keel: boven- en onderkant
  const boring = revolve([[0, uz - 1], [BORING_R, uz - 1], [BORING_R, zo - (BORING_R - KEEL.r)], [KEEL.r, zo], [KEEL.r, zk], [TRECHTER_R + 1, crest + 1], [0, crest + 1]]);
  const v2 = fin([[-1.8, uz - 1], [1.8, uz - 1], [0, uz + 2]], 14);                 // twee V-inkepingen: schone druppel
  const cijfer = [0, 180].map((a) => textSide(String(crest / 10), 4, k.af / 2, (k.z0 + k.z1) / 2 + 0.4, a, 0.5));
  return diff(union(buiten, ngonBlock(6, k.af, k.z0, k.z1, 2.0, 1.2)), boring, v2, cijfer);
}

/** Kapje, gemodelleerd met de overlooprand op z = 0. */
export function kapje() {
  const k = KAPJE, ro = k.ri + k.wand, zt = k.spleet + k.dak, n = 24, f = 1 / Math.cos(Math.PI / n);
  const mantel = revolve([[0, -k.rok], [ro * f, -k.rok], [ro * f, zt - 0.9], [(ro - 0.9) * f, zt], [0, zt]], 0, 360, n);
  const hol = revolve([[0, -k.rok - 1], [k.ri + 1.5, -k.rok - 1], [k.ri, -k.rok + 0.5], [k.ri, k.spleet], [0, k.spleet]]);
  // kegel evenwijdig aan de trechter op afstand `spleet` (kegelvlak r = z + c); punt zo ver afgeplat dat de doorgang
  // naar de boring overal minstens 1,3x de boring blijft (een volle punt zou hem nauwer maken dan de boring zelf)
  const c = TRECHTER_R - k.spleet * SQ2, rp = BORING_R * Math.sqrt(1.3 ** 2 - 1) - (TRECHTER_R - BORING_R) + 0.01 + c;
  const kegel = revolve([[0, rp - c], [rp, rp - c], [k.spleet + 0.2 + c, k.spleet + 0.2], [0, k.spleet + 0.2]]);
  const rk = RAND_R + PERS;
  const rib = fin([[4.5, k.spleet + 0.2], [5.0, 0], [rk, 0], [rk, -6.5], [k.ri + 0.4, -6.5 - (k.ri + 0.4 - rk)], [k.ri + 0.4, k.spleet + 0.2]], 1.6);
  return union(diff(mantel, hol), kegel, polar(rib, 3, 90));
}

// ---------------------------------------------------------------- klok
export function klok() {
  const k = KLOK, ro = k.ri + k.wand, z0 = 0.2, zt = k.zDak + k.dak, s = SNORKEL, b = BAJ, so = s.ri + s.wand;
  // koker: onderin rond (past in de goot), boven zLos een twaalfkant voor de grip
  const rond = revolve([[0, z0], [ro - 0.5, z0], [ro, z0 + 0.5], [ro, s.zLos + 3], [0, s.zLos + 3]]);
  const kant = ngonBlock(12, 2 * ro, s.zLos + 1, zt, 1.0, 1.0);
  const hol = revolve([[0, z0 - 1], [k.ri + 1.5, z0 - 1], [k.ri, z0 + 0.5], [k.ri, k.zDak], [0, k.zDak]]);
  // snorkel: achtkante buis; boven zLos met een volle brug aan de koker
  const buis = ngonBlock(8, 2 * so, s.zPunt, zt, 0.5, 1.0).translate([s.rc, 0, 0]);
  const brug = hull(box(ro - 0.8, -so, s.zLos, s.rc, so, zt - 1.0), box(ro - 1.8, 1 - so, zt - 1.0, s.rc, so - 1, zt));
  // schuine punt: in een buisje van 3,2 houdt de waterhuid 6-9 mm kolom tegen; hoe hoger de mond, hoe eerder er lucht in komt
  const xi = s.rc - so, punt = fin([[xi + 0.7, s.zPunt], [s.rc + so + 1, s.zPunt + 7.22], [s.rc + so + 1, 0], [xi + 0.7, 0]], 8);
  const kanaal = cyl(s.ri, k.zDak - s.zPunt + 1, s.zPunt - 1, s.rc, 0, 32);
  // openingen door de wand, spits naar onder (in printstand naar boven). Boven: lucht recht in de luchtbel onder het dak.
  // Onder: ligt bij elke starthoogte onder de rok van het kapje, dus onder water. Alleen daardoor kan het gootje leeglopen:
  // boven de rok blijft een luchtbel staan, en de zuiging tilt het water nooit tot de bovenste opening.
  const poort = (z1, h) => poly2([[-s.ri, z1], [s.ri, z1], [s.ri, z1 - h], [0, z1 - h - s.ri], [-s.ri, z1 - h]]).extrude(s.rc - k.ri + 1.5)
    .rotate([90, 0, 0]).rotate([0, 0, 90]).translate([k.ri - 1.5, 0, 0]);
  const opening = [poort(k.zDak, 5), poort(CREST.S - KAPJE.rok - 5, 3.8)];
  // vleugels tegenover de snorkel: samen een driearmige draaigreep
  const vleugel = fin([[ro - 0.8, zt - 1], [ro + 0.4, zt], [21.2, zt], [22, zt - 0.8], [22, zt - 6], [ro - 0.8, zt - 6 - (22 - ro + 0.8)]], 2.4);
  // haken: bovenkant evenwijdig aan de lip, `speling` eronder
  const zh = (r) => b.zOnder - b.speling + (r - ZIT_R), hs = b.span / 2 - 0.5, q = k.ri + 0.4;
  const haak = [[k.haakRi, k.haakZ0 + 0.5], [k.haakRi + 0.5, k.haakZ0], [q, k.haakZ0], [q, zh(q)], [k.haakRi, zh(k.haakRi)]];
  const sleuf = [120, 240].map((a) => sector(rh(k.ri - 1, ro + 1, z0 - 1, k.sleufH), a - 39, a + 39));
  // opschrift leesbaar vanaf de voorkant van het bed (richting +x+y); pijl = rechtsom vergrendelen
  const rp = 11.4, pt = (r, a) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))];
  const tekst = union(textTop('PICO', 5.5, zt, 0, 0.6, 0, 0.5), textTop('DICHT', 3.4, zt, 0, -6.6, 0, 0.5),
    sector(rh(rp - 0.6, rp + 0.6, zt - 0.5, zt + 1), 44, 145),
    prism([pt(rp - 1.8, 45), pt(rp + 1.8, 45), pt(rp, 30)], zt - 0.5, zt + 1)).rotate([0, 0, 135]);
  return union(diff(union(rond, kant, buis, brug, vleugel.rotate([0, 0, 120]), vleugel.rotate([0, 0, 240])), hol, punt, kanaal, ...opening, ...sleuf, tekst),
    MIDDEN.map((m) => sector(haak, m - hs, m + hs)));
}

// ---------------------------------------------------------------- testpot
export const POT = { ri: 41, wand: 1.6, h: 78 };
/** Losse pot met dezelfde zitting: sifon testen voordat het bed geprint wordt (op een maatbeker zetten). */
export function testpot() {
  const p = POT, ro = p.ri + p.wand, v = -VLOER, a = 90, z = zitting();
  const rug = sector(rh(ro - 0.5, ro + 0.7, v, p.h), a - 16, a + 16);      // dikkere rug, want hier staan de maatstrepen in
  const pot = union(cyl(ro, p.h - v, v), rug);
  const streep = (h) => [sector([[p.ri - 0.5, h - 1], [p.ri + 0.5, h], [p.ri - 0.5, h + 1]], a + 0.5, a + 12),
    textSide(String(h), 5, -p.ri, h, a + 180 - 6, 0.5)];
  return diff(union(diff(pot, cyl(p.ri, p.h + 1, 0)), z.plus), z.min, Object.values(CREST).flatMap(streep));
}

// ---------------------------------------------------------------- lijst voor export en controle
export const delen = () => ({
  StandpijpS: { s: standpijp(CREST.S), om: false, z: 0 },
  StandpijpM: { s: standpijp(CREST.M), om: false, z: 0 },
  StandpijpL: { s: standpijp(CREST.L), om: false, z: 0 },
  Kapje: { s: kapje(), om: true, z: CREST.L },
  Klok: { s: klok(), om: true, z: 0 },
  Testpot: { s: testpot(), om: false, z: 0 },
});
