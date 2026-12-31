// Kiembakje: hangt binnen over de bovenrand van het groeibed, aan de zijwand boven het glas. Er past een derde schuurspons in (70 x 36 mm).
// Getekend in het stelsel van de wand: x = naar buiten (dus -d), y = langs de wand, z = hoogte in het bed.
import { CREST, KIEM } from './params.js';
import { union, diff, poly2, prism, fin, textTop } from './lib.js';

const d = (rz) => rz.map(([q, z]) => [-q, z]);                // profiel in [diepte naar binnen, hoogte]
const B1 = KIEM.d0 + KIEM.wand, B2 = B1 + KIEM.diep;          // binnenvlakken van achter- en voorwand
/** Bovenkant van de bodem: het water komt bij elke vloed `nat` hoog in de spons. */
export const kiemVloer = (maat) => CREST[maat] - KIEM.nat;
/** Binnenvorm in bovenaanzicht: recht stuk voor de spons, met schuine hoeken aan de einden (vingerruimte, en zo print het eind bijna zonder brug). */
const plan = (extra = 0) => { const l = KIEM.lang / 2, k = KIEM.hoek; return poly2([[-B1, -l], [-B1, l], [-B1 - k, l + k], [-B2 + k, l + k], [-B2, l], [-B2, -l], [-B2 + k, -l - k], [-B1 - k, -l - k]]).offset(extra, 'Miter', 3); };
const hoog = (cs, z0, z1) => cs.extrude(z1 - z0).translate([0, 0, z0]);

export function kiembakje(maat = 'L') {
  const { d0, wand, vloer, top, haak: h, lang, hoek, diep } = KIEM, z = kiemVloer(maat), l = lang + 2 * (hoek + wand);
  const bak = diff(hoog(plan(wand), z - vloer, top), hoog(plan(), z, top + 1));
  // de haak volgt de rand van het bed: onder 45 gr naar buiten, er overheen en een stukje omlaag
  const schuin = h.z45 + h.d45, rug = schuin + h.dik * Math.SQRT2;   // d + z is constant op de schuine vlakken
  const haak = fin(d([[d0, z], [d0, schuin - d0], [h.binnen, schuin - h.binnen], [h.binnen, h.over], [h.buiten, h.over], [h.buiten, h.lip], [h.buiten - h.dik + 0.6, h.lip], [h.buiten - h.dik, h.lip + 0.6],
    [h.buiten - h.dik, h.top - 1], [h.buiten - h.dik + 1, h.top], [h.binnen + h.dik - 0.6, h.top], [h.binnen + h.dik, h.top - 0.6], [h.binnen + h.dik, rug - h.binnen - h.dik], [B1, rug - B1], [B1, z]]), l);
  const { d: ds, b: sb, h: sh, uit } = KIEM.steun, v0 = z - vloer, steun = [-uit, uit].map((y) => { const r = (q, m) => [[-q, y - sb / 2 - m], [-q, y + sb / 2 + m]]; return prism([...r(ds, 0), ...r(d0 + 0.5, d0 - ds + 0.5).reverse()], v0, v0 + sh); });
  // sleuven in de bodem voor water en wortels: smaller dan een korrel, met een punt omdat ze staand geprint worden
  const { n, b, rij, dam } = KIEM.sleuf, stap = lang / rij, lg = stap - dam, sleuven = Array.from({ length: n }, (_, i) => -B1 - diep * (i + 0.5) / n).flatMap((x) => Array.from({ length: rij }, (_, j) => {
    const y = -lang / 2 + j * stap + dam / 2; return prism([[x - b / 2, y], [x + b / 2, y], [x + b / 2, y + lg - b / 2], [x, y + lg], [x - b / 2, y + lg - b / 2]], z - vloer - 1, z + 1);
  }));
  const tekst = textTop(`TIDEY KIEM ${maat}`, 4.2, h.top, -(h.buiten - h.dik + h.binnen + h.dik) / 2, 0, -90, 0.5);
  return diff(union(bak, haak, steun), sleuven, tekst);
}
/** Ruimte van de spons en van alles binnen de buitenkant van het bakje (daar komen geen korrels). */
export const kiemSpons = (maat) => prism([[-B1 - 0.7, -35], [-B1 - 36.7, -35], [-B1 - 36.7, 35], [-B1 - 0.7, 35]], kiemVloer(maat), kiemVloer(maat) + 28);
export const kiemVrij = (maat) => hoog(plan(KIEM.wand), kiemVloer(maat) - KIEM.vloer, 110);
/** Van het stelsel van de wand naar de zijwand van het bed (x = 0), met het midden op hoogte y. */
export const inBed = (s, y = KIEM.plek) => s.translate([0, -y, 0]).rotate([0, 0, 180]);

export const delen = () => Object.fromEntries(Object.keys(CREST).map((m) => { const s = kiembakje(m); return ['Kiembakje' + m, { s, om: (x) => { const r = x.rotate([90, 0, 0]), b = r.boundingBox(); return r.translate([-(b.min[0] + b.max[0]) / 2, -(b.min[1] + b.max[1]) / 2, -b.min[2]]); } }]; }));
