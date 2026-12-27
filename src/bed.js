// Bedden: het groeibed en het minibed. Beide hangen met twee doorlopende haken over de glasranden in de hoek van de bak en hebben
// een sifonzitting, een korf, een geiserhuls en een noodoverloop. Wat verschilt staat in BEDDEN.
import { CrossSection, SQ2, cyl, cone, box, union, diff, hull, poly2, prism, fin, text2, at } from './lib.js';
import { BED, MINI, ZADEL, VLOER, NOOD_Z, SIFON, GEISER, HULS, KORF, GLAS, GLASRAND_Z, HOEK_R, bodemZ } from './params.js';
import { zitting, korf } from './sifon.js';
import { geiserhuls, geiservrij } from './geiser.js';

// ---------------------------------------------------------------- maten die alleen het bed gebruikt
const PLOOI = { diep: 2.4, steek: 18, bodem: 6.6 };           // naar binnen, flanken 45 gr; groef en rug even breed
const RAND = { uit: 4.2, z0: 79.4, recht: 2.0 };              // omgezette bovenrand vlak boven de sleuven: 45 gr naar buiten, dan 2 mm recht
const RIB = { t: 1.6, h: 5.0, op: 14.0 };                     // vloernerven, onder het restwaterpeil (8); lopen als schoor tegen de wand op
const PLAAT_UIT = 0.6;                                        // naamplaat: zoveel naar buiten als de gravure diep is
const SLEUF = { b: 5, h: 9 };                                 // noodoverloop
const DAK_Z = GLASRAND_Z + 0.2;                               // dak van de zadelgleuf
const SPEL = (ZADEL.gleuf - GLAS) / 2;                        // 0,4 aan weerskanten van het glas

// ---------------------------------------------------------------- hulpvormen
const T = BED.wand, H = BED.h;
const naar = ([x, y], [p, q], d) => { const l = Math.hypot(p - x, q - y); return [x + (p - x) * d / l, y + (q - y) * d / l]; };
/** Verticale groeven in een vlak van p naar q, om het midden verdeeld. */
function groeven(p, q) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.floor((l + PLOOI.bodem - 1) / PLOOI.steek), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], b = PLOOI.bodem / 2, d = PLOOI.diep;
  const punt = (s, in_) => [(p[0] + q[0]) / 2 + u[0] * s - u[1] * in_, (p[1] + q[1]) / 2 + u[1] * s + u[0] * in_];
  return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * PLOOI.steek)
    .flatMap((c) => [punt(c - b - d, 0), punt(c - b, d), punt(c + b, d), punt(c + b + d, 0)]);
}
/** Maten van een bed: omtrek linksom met hoekfacetten (punt 2i en 2i+1 van `bol` horen bij hoek i), en dezelfde omtrek met groeven. */
function maten({ w: W, achter: A, voor: V, van, tot, sifon, geiser, nerven, plaat, sleuven }) {
  const f = { rug: 2, zij: W - tot, voor: 5 };                // zij: bij het groeibed vrij van de ronde voorhoeken van de kubus
  const hoeken = [[A, 0, f.rug], [W, 0, f.zij], [W, W - V, f.voor], [W - V, W, f.voor], [0, W, f.zij], [0, A, f.rug]];
  const bol = hoeken.flatMap((h, i) => [naar(h, hoeken[(i + 5) % 6], h[2]), naar(h, hoeken[(i + 1) % 6], h[2])]);
  const omtrek = [...bol.slice(0, 4), ...groeven(bol[3], bol[4]), ...bol.slice(4, 6), ...groeven(bol[5], bol[6]), ...bol.slice(6, 8), ...groeven(bol[7], bol[8]), ...bol.slice(8)];
  return { W, A, V, zij: f.zij, van, tot, sifon, geiser, nerven, plaat, sleuven, bol, omtrek };
}
const bolVan = (m, d, z0, z1) => poly2(m.bol).offset(d, 'Miter', 3).extrude(z1 - z0).translate([0, 0, z0]);
const holteVan = (m, d, z0, z1) => poly2(m.omtrek).offset(-d, 'Miter', 3).extrude(z1 - z0).translate([0, 0, z0]);

// ---------------------------------------------------------------- schuine voorwand: x langs de wand, y = z, diepte langs de normaal
const opVoor = (m, cs, d0, d1) => cs.extrude(d1 - d0).rotate([90, 0, 0]).rotate([0, 0, 90]).translate([(2 * m.W - m.V) / SQ2 + d0, 0, 0]).rotate([0, 0, 45]);

function naamplaat(m) {
  const p = m.plaat, vorm = (g) => {
    const x = p.b / 2 + g, y = p.h / 2 + g, c = p.hoek + g * (2 - SQ2);
    return poly2([[-x, -y + c], [-x + c, -y], [x - c, -y], [x, -y + c], [x, y - c], [x - c, y], [-x + c, y], [-x, y - c]]).translate([0, p.z]);
  };
  return {
    plus: hull(opVoor(m, vorm(PLOOI.diep + PLAAT_UIT), -PLOOI.diep - 0.5, -PLOOI.diep), opVoor(m, vorm(0), PLAAT_UIT - 0.01, PLAAT_UIT)),
    min: opVoor(m, CrossSection.union(p.tekst.map(([t, h, dz]) => text2(t, h).translate([0, p.z + dz]))), 0, PLAAT_UIT + 1),
  };
}

function noodoverloop(m) {
  const b = SLEUF.b / 2, z = NOOD_Z, t = z + SLEUF.h, { n, steek } = m.sleuven;
  const s = poly2([[-b, z], [b, z], [b, t - b], [0, t], [-b, t - b]]);
  return Array.from({ length: n }, (_, i) => opVoor(m, s.translate([(i - (n - 1) / 2) * steek, 0]), -9, 3));
}

// ---------------------------------------------------------------- haken
const spiegel = (s) => s.mirror([1, -1, 0]);                  // de bedden zijn symmetrisch om x = y
/** Per glaszijde een doorlopende lip met ribben. Hij staat over de hele lengte op de printplaat en hangt boven aan de wand. */
function haken({ van, tot }) {
  const { gleuf, lip, rib, steek } = ZADEL, x1 = -(gleuf + lip), uit = x1 - rib, z1 = DAK_Z + 2.4, z2 = DAK_Z + 7.0, c = 3.0, k = 0.8;
  const profiel = [[1, DAK_Z], [-gleuf, DAK_Z], [-gleuf, k - VLOER], [-gleuf - k, -VLOER], [uit, -VLOER], [uit, z1], [0, z2], [1, z2]];
  const l = tot - van, n = Math.floor((l - 8) / steek), b = PLOOI.bodem / 2;   // ribben even breed als de groeven in de voorkant
  const ribben = Array.from({ length: n }, (_, i) => (van + tot) / 2 + (i - (n - 1) / 2) * steek).flatMap((y) => [[x1, y + b + rib], [uit, y + b], [uit, y - b], [x1, y - b - rib]].reverse());
  const plan = [[1, van], [x1 + c, van], [x1, van + c], ...ribben.map(([x, y]) => [x, y]), [x1, tot - c], [x1 + c, tot], [1, tot]];
  const h = fin(profiel, l).translate([0, (van + tot) / 2, 0]).intersect(prism(plan, -VLOER - 1, z2 + 1));
  return [h, spiegel(h)];
}

// ---------------------------------------------------------------- vloernerven: vertakt van huls en korf naar de wanden
const K1 = [78, 92], K2 = [112, 108];                         // knopen: waar de kale vloer het verst doorbuigt
const W0 = BED.w, voorwand = (t) => [(2 * W0 - BED.voor) / 2 + t / SQ2, (2 * W0 - BED.voor) / 2 - t / SQ2];   // punt op de schuine voorwand
const uitHuls = (g, q) => [naar(g, q, HULS.ro - 1), q], uitKorf = (q) => [naar(SIFON, q, KORF.ri), q];
/** Per bed de hartlijnen van de nerven: [van, tot, oploop bij van, oploop bij tot]. */
export const BEDDEN = {
  groot: maten({ ...BED, van: ZADEL.van, tot: ZADEL.tot, sifon: SIFON, geiser: GEISER, sleuven: { n: 5, steek: PLOOI.steek },
    plaat: { b: 92, h: 36, hoek: 7, z: 40, tekst: [['KETTEN', 14, 6], ['PICO 2', 7, -10.5]] },
    nerven: [
      [...uitHuls(GEISER, K1), 16, 0], [K1, K2, 0, 0], [...uitKorf(K1), 0, 0], [...uitKorf(K2), 0, 0],
      [K1, [0, 124], 0, RIB.op], [K1, [50, W0], 0, RIB.op], [K2, voorwand(-36), 0, RIB.op], [K2, voorwand(18), 0, RIB.op],
      [...uitKorf([W0, 60]), 0, RIB.op], [...uitHuls(GEISER, [0, 48]), 16, RIB.op], [...uitHuls(GEISER, [48, 0]), 16, RIB.op],
    ] }),
  mini: maten({ ...MINI, sleuven: { n: 3, steek: 10 }, plaat: { b: 35, h: 24, hoek: 5, z: 38, tekst: [['KETTEN', 6, 4], ['MINI', 6, -5]] },
    nerven: [[MINI.w, 24], [24, MINI.w]].map((q) => [...uitHuls(MINI.geiser, q), 16, RIB.op]) }),
};
function nerf([p, q, opP, opQ]) {                             // opP/opQ: hoogte waarmee de nerf aan dat eind onder 45 gr oploopt
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), h = RIB.h;
  const top = [...(opQ > h ? [[l, opQ], [l - (opQ - h), h]] : [[l, h]]), ...(opP > h ? [[opP - h, h], [0, opP]] : [[0, h]])];
  return fin([[0, -0.5], [l, -0.5], ...top], RIB.t, Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI).translate([p[0], p[1], 0]);
}

// ---------------------------------------------------------------- een heel bed
const klaar = {};
/** Binnenruimte tussen de wanden, zonder rekening te houden met wat erin staat. */
export const binnenruimte = (z0 = 0, z1 = H, welk = 'groot') => holteVan(BEDDEN[welk], T, z0, z1);
export function bed(welk = 'groot') {
  if (klaar[welk]) return klaar[welk];
  const m = BEDDEN[welk], dik = T * SQ2, zr = H - RAND.recht;  // zr: hier gaat de rand van 45 gr naar recht
  const naam = naamplaat(m), zit = zitting(), huls = geiserhuls();
  if (Math.abs(RAND.z0 + PLOOI.diep + RAND.uit - zr) > 1e-6) throw new Error('bovenrand is geen 45 graden');
  const schil = union(
    prism(m.omtrek, -VLOER, H),
    hull(bolVan(m, -PLOOI.diep, RAND.z0, RAND.z0 + 0.001), bolVan(m, RAND.uit, zr - 0.001, H)),
    naam.plus,
  );
  const knik = zr + dik - T;                                  // de binnenkant buigt iets hoger af, zodat de wand overal T dik blijft
  const kuip = diff(schil,
    holteVan(m, T, 0, H + 1),
    hull(bolVan(m, -PLOOI.diep - dik, RAND.z0, RAND.z0 + 0.001), bolVan(m, RAND.uit - T, knik, H + 1)),
    naam.min, ...noodoverloop(m),
  );
  const inzet = union(
    diff(union(m.nerven.map(nerf)).intersect(holteVan(m, T / 2, -1, H)), cyl(KORF.ri + KORF.wand / 2, 40, -1, ...m.sifon)),
    at(huls.plus, m.geiser), at(korf(), m.sifon), at(zit.plus, m.sifon),
  );
  const zoeker = fin([[-1, -VLOER - 0.3], [1.1, -VLOER - 0.3], [-1, -VLOER + 1.8]], m.W - m.A - m.zij - 4).translate([0, (m.W - m.zij + m.A) / 2, 0]);   // 0,8 mm zoekrand langs het glas
  return (klaar[welk] = diff(union(kuip, inzet, ...haken(m)), at(zit.min, m.sifon), at(huls.min, m.geiser), zoeker, spiegel(zoeker)));
}
export const groeibed = () => bed('groot'), minibed = () => bed('mini');

// ---------------------------------------------------------------- referenties
const KUBUS_ZIJ = { 10: 200, 20: 250, 30: 300 };              // buitenmaat grondvlak (staat niet in params.js)
/** De kubus als bak: achterwand langs y = 0 met siliconennaden, voorhoeken (y-max) rond. Binnenvlak op -0,4: midden in de zadelgleuf. */
export function glas(liter = 10) {
  const u = -SPEL - GLAS, zij = KUBUS_ZIJ[liter] + u, z0 = bodemZ(liter);
  const vorm = (d) => {
    const a = u + d, b = zij - d, r = HOEK_R + GLAS - d, boog = (x, a0) => Array.from({ length: 13 }, (_, i) => (a0 + i * 7.5) * Math.PI / 180).map((h) => [x + r * Math.cos(h), b - r + r * Math.sin(h)]);
    return poly2([[a, a], [b, a], ...boog(b - r, 0), ...boog(a + r, 90)]);
  };
  const blok = (d, z, h) => vorm(d).extrude(h).translate([0, 0, z]);
  return diff(blok(0, z0 - GLAS, GLASRAND_Z - z0 + GLAS), blok(GLAS, z0, GLASRAND_Z - z0 + 1));
}

/** Vrije ruimte voor hydrokorrels tussen twee hoogtes: buiten korf, huls, schotel en sproeikap. */
export const lecaRuimte = (z0, z1, welk = 'groot') => diff(binnenruimte(z0, z1, welk), bed(welk), cyl(KORF.ri + KORF.wand, z1 - z0 + 2, z0 - 1, ...BEDDEN[welk].sifon), at(geiservrij(), BEDDEN[welk].geiser));
export const lecaVolume = (z = 78, welk = 'groot') => lecaRuimte(0, z, welk).volume() / 1000;

export const delen = () => ({ Minibed: { s: minibed(), om: false, z: 0 }, Groeibed: { s: groeibed(), om: false, z: 0 } });
