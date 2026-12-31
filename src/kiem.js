// Kiembakje: hangt met een doorlopend schort over de rand van het groeibed of over het glas van de bak. Er past een derde schuurspons in (70 x 36 mm).
// Bodem en schort staan allebei op de printplaat, zodat er niets in de lucht begint. Voor- en zijwanden en het schort lopen schuin: zo passen de bakjes in elkaar.
// Getekend in het stelsel van de wand: x = naar buiten (dus -d), y = langs de wand, z = hoogte in het bed.
import { BED, CREST, GLASRAND_Z, KIEM } from './params.js';
import { union, diff, hull, poly2, prism, fin, text2, rad } from './lib.js';

const { lang, diep, hoek, wand, vloer, gleuf, schort, spel } = KIEM;
const D1 = gleuf.binnen + wand, L1 = lang / 2 + hoek;         // binnenkant van de achterwand; halve lengte van de binnenruimte op de bodem
const TOP = gleuf.dak + KIEM.dak;
/** Bovenkant van de bodem: het water komt bij elke vloed `nat` hoog in de spons. */
export const kiemVloer = (maat) => CREST[maat] - KIEM.nat;
const onder = (maat) => kiemVloer(maat) - vloer;
/** Bij stapelen komt de bovenrand van het volgende bakje `stap` hoger en zoveel naar binnen: dan mag de achterwand recht blijven en vlak tegen de wand hangen. */
export const STAP = { in: wand + spel, op: KIEM.stap };
/** Hoeveel hoger de bodem van bakje `boven` ligt dan die van `onder` als ze in elkaar staan. */
export const stapHoogte = (onder, boven) => STAP.op + CREST[boven] - CREST[onder];
/** Helling (mm per mm hoogte) waarbij het volgende bakje na een stap net `spel` vrij blijft. */
const HELLING = (() => { const r = (d, t) => (d + 1.03 * t + spel) / STAP.op; return { voor: r(STAP.in, wand), eind: r(0, wand), schort: r(STAP.in, schort) }; })();
const DIEPST = Math.min(...Object.keys(CREST).map(kiemVloer));   // de binnenmaat geldt op de bodem van het diepste bakje
/** Vorm tussen twee veelhoeken op hoogte z0 en z1. */
const loft = (p, z0, z1) => hull(prism(p(z0), z0, z0 + 0.001), prism(p(z1), z1 - 0.001, z1));

/** Bakvorm in bovenaanzicht op hoogte z: rechte achterwand, twee schuine voorhoeken. extra = naar buiten. */
function plan(z, extra = 0) {
  const h = z - DIEPST, v = D1 + diep + HELLING.voor * h + extra, e = L1 + HELLING.eind * h + extra, k = hoek + extra * (2 - Math.SQRT2);
  return [[-D1 + extra, -e], [-D1 + extra, e], [-v + k, e], [-v, e - k], [-v, -e + k], [-v + k, -e]];
}
/** Schort in bovenaanzicht op hoogte z: twee vouwen maken hem stijf. extra = naar buiten; ver = zoveel voorbij de einden. */
function schortPlan(z, extra = 0, ver = 0) {
  const { half, midden, uit } = KIEM.vouw, s = -gleuf.buiten + HELLING.schort * (gleuf.dak - z) + extra, k = uit / (half - midden), e = extra * (Math.hypot(1, k) - 1);
  const q = half + ver, o = s + e - k * ver, m = midden + extra * (Math.hypot(1, k) - 1) / k;
  return [[-D1, -q], [o, -q], [s + uit, -m], [s + uit, m], [o, q], [-D1, q]];
}

export function kiembakje(maat = 'L') {
  const z = kiemVloer(maat), z0 = onder(maat), { top, sleuf, richel } = KIEM;
  const bak = diff(loft((q) => plan(q, wand), z0, TOP), loft(plan, z, TOP + 0.01));
  const laag = fin([[-D1, TOP + 1], [-D1, TOP], [-D1 - (TOP - top), top], [-200, top], [-200, TOP + 1]], 300);   // rand voor en opzij lager: meer licht
  // achterkant: dak en schort uit een stuk, met de gleuf voor de rand erin
  const kap = diff(loft((q) => schortPlan(q, schort), z0, TOP),
    loft((q) => schortPlan(q, 0, 5), z0 - 1, gleuf.dak).intersect(prism([[-gleuf.binnen, -99], [99, -99], [99, 99], [-gleuf.binnen, 99]], z0 - 2, TOP)),
    loft(plan, z0 - 1, TOP + 1));
  const rand = fin([[-gleuf.buiten + schort - 1.2, TOP + 0.01], [50, TOP + 0.01], [50, TOP - 50]], 300);         // afgeschuinde buitenrand
  // richel rondom, onder 45 gr (de schuine wand meegerekend): daarmee rust het bakje op de rand van het vorige, zodat ze niet in elkaar klemmen. Niet achteraan: daar is de rand hoger
  const zr = top - STAP.op - spel, hr = richel / (1 - HELLING.voor), vrij = -D1 - (TOP - top) - 1.5, ring = (q0, q1, p, r) => hull(prism(plan(q0, wand + p), q0, q0 + 0.001), prism(plan(q1, wand + r), q1 - 0.001, q1));
  const lijst = diff(union(ring(zr, zr + hr, 0, richel), ring(zr + hr, zr + hr + richel, richel, 0)), loft((q) => plan(q, wand / 2), z0, TOP), prism([[vrij, -99], [99, -99], [99, 99], [vrij, 99]], z0, TOP));
  // sleuven in de bodem voor water en wortels: smaller dan een korrel
  const { n, b, rij, dam } = sleuf, stap = lang / rij, lg = (stap - dam) / 2, sleuven = Array.from({ length: n }, (_, i) => -D1 - diep * (i + 0.5) / n).flatMap((x) => Array.from({ length: rij }, (_, j) => {
    const y = -lang / 2 + (j + 0.5) * stap, c = b / 2; return prism([[x, y - lg], [x + c, y - lg + c], [x + c, y + lg - c], [x, y + lg], [x - c, y + lg - c], [x - c, y - lg + c]], z0 - 1, z + 1);
  }));
  return diff(union(diff(union(bak, lijst), laag), kap), rand, sleuven, opschrift(maat));
}
/** Letters op het schort, dat iets achterover helt. */
function opschrift(maat) {
  const k = HELLING.schort, a = Math.atan(k) * 180 / Math.PI, { tekst, diepte } = KIEM.opschrift;
  return tekst.map(([t, h, dz]) => {
    const z = gleuf.dak + dz, x = -gleuf.buiten + k * (gleuf.dak - z) + KIEM.vouw.uit + schort;
    return text2(t.replace('*', maat), h).extrude(diepte + 1).translate([0, 0, -diepte]).rotate([90, 0, 0]).rotate([0, 0, 90]).rotate([0, -a, 0]).translate([x, 0, z]);
  });
}

/** Ruimte van de spons en van alles binnen de buitenkant van het bakje (daar komen geen korrels). */
export const kiemSpons = (maat) => prism([[-D1 - 0.7, -35], [-D1 - 36.7, -35], [-D1 - 36.7, 35], [-D1 - 0.7, 35]], kiemVloer(maat), kiemVloer(maat) + 28);
export const kiemVrij = (maat) => loft((q) => plan(q, wand), onder(maat), 110);
/** Van het stelsel van de wand naar de zijwand van het bed (x = 0), met het midden op hoogte y. */
export const inBed = (s, y = KIEM.plek) => s.translate([0, -y, 0]).rotate([0, 0, 180]);
/** Idem naar het glas van de bak, met de buitenkant van de ruit op x = glasX. Het bakje zakt mee: de glasrand ligt lager dan de rand van het bed. */
export const opGlas = (s, glasX, y) => s.translate([glasX + gleuf.buiten + 0.75, y, GLASRAND_Z - BED.h]);

export const delen = () => Object.fromEntries(Object.keys(CREST).map((m) => ['Kiembakje' + m, { s: kiembakje(m), om: false }]));
