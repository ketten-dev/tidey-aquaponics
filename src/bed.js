// Groeibed: hangt met zes zadels over twee glasranden, met sifonzitting, korf, stijgbuishuls en noodoverloop.
import { CrossSection, SQ2, cyl, cone, box, union, diff, hull, poly2, prism, fin, text2, at } from './lib.js';
import { BED, ZADEL, VLOER, NOOD_Z, SIFON, GEISER, HULS, KORF, GLAS, GLASRAND_Z, HOEK_R, bodemZ } from './params.js';
import { zitting, korf } from './sifon.js';

// ---------------------------------------------------------------- maten die alleen het bed gebruikt
const W0 = BED.w;
const FACET = { rug: 2, zij: W0 - ZADEL.tot, voor: 5 };      // beenlengte van de hoekfacetten; zij: vrij van de ronde voorhoeken van de kubus
const PLOOI = { diep: 2.4, steek: 18, bodem: 6.6 };           // naar binnen, flanken 45 gr; groef en rug even breed
const RAND = { uit: 4.2, z0: 79.4, recht: 2.0 };              // omgezette bovenrand vlak boven de sleuven: 45 gr naar buiten, dan 2 mm recht
const RIB = { t: 1.6, h: 5.0, op: 14.0 };                     // vloernerven, onder het restwaterpeil (8); lopen als schoor tegen de wand op
const PLAAT = { b: 92, h: 36, hoek: 7, z: 40, uit: 0.6 };     // naamplaat: zoveel naar buiten als de gravure diep is
const SLEUF = { n: 5, b: 5, h: 9 };                           // noodoverloop
const DAK_Z = GLASRAND_Z + 0.2;                               // dak van de zadelgleuf
const SPEL = (ZADEL.gleuf - GLAS) / 2;                        // 0,4 aan weerskanten van het glas

// ---------------------------------------------------------------- omtrek
const { w: W, wand: T, achter: A, voor: V } = BED;
const HOEKEN = [[A, 0, FACET.rug], [W, 0, FACET.zij], [W, W - V, FACET.voor], [W - V, W, FACET.voor], [0, W, FACET.zij], [0, A, FACET.rug]];
const naar = ([x, y], [p, q], d) => { const l = Math.hypot(p - x, q - y); return [x + (p - x) * d / l, y + (q - y) * d / l]; };
/** Bolle omtrek met hoekfacetten, linksom; punt 2i en 2i+1 horen bij hoek i. */
const BOL = HOEKEN.flatMap((h, i) => [naar(h, HOEKEN[(i + 5) % 6], h[2]), naar(h, HOEKEN[(i + 1) % 6], h[2])]);

/** Verticale groeven in een vlak van p naar q, om het midden verdeeld. */
function groeven(p, q) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.floor((l + PLOOI.bodem - 1) / PLOOI.steek), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], b = PLOOI.bodem / 2, d = PLOOI.diep;
  const punt = (s, in_) => [(p[0] + q[0]) / 2 + u[0] * s - u[1] * in_, (p[1] + q[1]) / 2 + u[1] * s + u[0] * in_];
  return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * PLOOI.steek)
    .flatMap((c) => [punt(c - b - d, 0), punt(c - b, d), punt(c + b, d), punt(c + b + d, 0)]);
}
const OMTREK = [...BOL.slice(0, 4), ...groeven(BOL[3], BOL[4]), ...BOL.slice(4, 6), ...groeven(BOL[5], BOL[6]), ...BOL.slice(6, 8),
  ...groeven(BOL[7], BOL[8]), ...BOL.slice(8)];
const bol = (d, z0, z1) => poly2(BOL).offset(d, 'Miter', 3).extrude(z1 - z0).translate([0, 0, z0]);
const holte = (d, z0, z1) => poly2(OMTREK).offset(-d, 'Miter', 3).extrude(z1 - z0).translate([0, 0, z0]);

/** Binnenruimte tussen de wanden, zonder rekening te houden met wat erin staat. */
export const binnenruimte = (z0 = 0, z1 = BED.h) => holte(T, z0, z1);

// ---------------------------------------------------------------- schuine voorwand: x langs de wand, y = z, diepte langs de normaal
const VOOR_R = (2 * W - V) / SQ2;
const opVoor = (cs, d0, d1) => cs.extrude(d1 - d0).rotate([90, 0, 0]).rotate([0, 0, 90]).translate([VOOR_R + d0, 0, 0]).rotate([0, 0, 45]);

function naamplaat() {
  const vorm = (g) => {
    const x = PLAAT.b / 2 + g, y = PLAAT.h / 2 + g, c = PLAAT.hoek + g * (2 - SQ2);
    return poly2([[-x, -y + c], [-x + c, -y], [x - c, -y], [x, -y + c], [x, y - c], [x - c, y], [-x + c, y], [-x, y - c]]).translate([0, PLAAT.z]);
  };
  const g = PLOOI.diep + PLAAT.uit;
  return {
    plus: hull(opVoor(vorm(g), -PLOOI.diep - 0.5, -PLOOI.diep), opVoor(vorm(0), PLAAT.uit - 0.01, PLAAT.uit)),
    min: opVoor(CrossSection.union([text2('KETTEN', 14).translate([0, PLAAT.z + 6]), text2('PICO 2', 7).translate([0, PLAAT.z - 10.5])]), 0, PLAAT.uit + 1),
  };
}

function noodoverloop() {
  const b = SLEUF.b / 2, z = NOOD_Z, t = z + SLEUF.h;
  const s = poly2([[-b, z], [b, z], [b, t - b], [0, t], [-b, t - b]]);
  return Array.from({ length: SLEUF.n }, (_, i) => opVoor(s.translate([(i - (SLEUF.n - 1) / 2) * PLOOI.steek, 0]), -9, 3));
}

// ---------------------------------------------------------------- zadels
const spiegel = (s) => s.mirror([1, -1, 0]);                  // het bed is symmetrisch om x = y
function zadels() {
  const uit = -(ZADEL.gleuf + ZADEL.lip), z1 = DAK_Z + ZADEL.lip, c = 3.0;
  const profiel = [[1, DAK_Z], [-ZADEL.gleuf, DAK_Z], [-ZADEL.gleuf, 1 - VLOER], [-ZADEL.gleuf - 1, -VLOER], [uit, -VLOER], [uit, z1], [0, z1 - uit], [1, z1 - uit]];
  const stap = (ZADEL.tot - ZADEL.van - ZADEL.tab) / (ZADEL.n - 1);
  return Array.from({ length: ZADEL.n }, (_, i) => {
    const y0 = ZADEL.van + i * stap, y1 = y0 + ZADEL.tab;
    const h = fin(profiel, ZADEL.tab).translate([0, (y0 + y1) / 2, 0])
      .intersect(prism([[1, y0], [1, y1], [uit + c, y1], [uit, y1 - c], [uit, y0 + c], [uit + c, y0]], -VLOER - 1, z1 - uit + 1));
    return [h, spiegel(h)];
  }).flat();
}

// ---------------------------------------------------------------- vloernerven: vertakt van huls en korf naar de wanden
const K1 = [78, 92], K2 = [112, 108];                         // knopen: waar de kale vloer het verst doorbuigt
const voorwand = (t) => [(2 * W - V) / 2 + t / SQ2, (2 * W - V) / 2 - t / SQ2];                 // punt op de schuine voorwand
const uitHuls = (q) => [naar(GEISER, q, HULS.ro - 1), q], uitKorf = (q) => [naar(SIFON, q, KORF.ri), q];
/** Hartlijnen [van, tot, oploop bij van, oploop bij tot]. */
export const NERVEN = [
  [...uitHuls(K1), 16, 0], [K1, K2, 0, 0], [...uitKorf(K1), 0, 0], [...uitKorf(K2), 0, 0],
  [K1, [0, 124], 0, RIB.op], [K1, [50, W], 0, RIB.op], [K2, voorwand(-36), 0, RIB.op], [K2, voorwand(18), 0, RIB.op],
  [...uitKorf([W, 60]), 0, RIB.op], [...uitHuls([0, 48]), 16, RIB.op], [...uitHuls([48, 0]), 16, RIB.op],
];
function nerf([p, q, opP, opQ]) {                             // opP/opQ: hoogte waarmee de nerf aan dat eind onder 45 gr oploopt
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), h = RIB.h;
  const top = [...(opQ > h ? [[l, opQ], [l - (opQ - h), h]] : [[l, h]]), ...(opP > h ? [[opP - h, h], [0, opP]] : [[0, h]])];
  return fin([[0, -0.5], [l, -0.5], ...top], RIB.t, Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI).translate([p[0], p[1], 0]);
}

// ---------------------------------------------------------------- groeibed
let klaar;
export function groeibed() {
  if (klaar) return klaar;
  const H = BED.h, dik = T * SQ2, zr = H - RAND.recht;        // zr: hier gaat de rand van 45 gr naar recht
  const naam = naamplaat(), zit = zitting();
  if (Math.abs(RAND.z0 + PLOOI.diep + RAND.uit - zr) > 1e-6) throw new Error('bovenrand is geen 45 graden');
  const schil = union(
    prism(OMTREK, -VLOER, H),
    hull(bol(-PLOOI.diep, RAND.z0, RAND.z0 + 0.001), bol(RAND.uit, zr - 0.001, H)),
    naam.plus,
  );
  const knik = zr + dik - T;                                  // de binnenkant buigt iets hoger af, zodat de wand overal T dik blijft
  const kuip = diff(schil,
    holte(T, 0, H + 1),
    hull(bol(-PLOOI.diep - dik, RAND.z0, RAND.z0 + 0.001), bol(RAND.uit - T, knik, H + 1)),
    naam.min, ...noodoverloop(),
  );
  const inzet = union(
    diff(union(NERVEN.map(nerf)).intersect(holte(T / 2, -1, H)), cyl(KORF.ri + KORF.wand / 2, 40, -1, ...SIFON)),
    cyl(HULS.ro, HULS.z + 0.5, -0.5, ...GEISER),
    at(korf(), SIFON), at(zit.plus, SIFON),
  );
  const zoeker = fin([[-1, -VLOER - 0.3], [1.1, -VLOER - 0.3], [-1, -VLOER + 1.8]], W - A - FACET.zij - 4).translate([0, (W + A) / 2 - 3, 0]);   // 0,8 mm zoekrand langs het glas
  const g = GEISER;
  const s = diff(union(kuip, inzet, ...zadels()),
    at(zit.min, SIFON),
    cyl(HULS.ri, HULS.z + VLOER + 2, -VLOER - 1, ...g),
    cone(HULS.ri + 0.8, HULS.ri, 0.8, -VLOER, ...g), cone(HULS.ri, HULS.ri + 0.5, 0.5, HULS.z - 0.5, ...g),
    zoeker, spiegel(zoeker),
  );
  return (klaar = s);
}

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

/** Vrije ruimte voor hydrokorrels in ml tot hoogte z: buiten korf en huls, zonder nerven. */
export const lecaVolume = (z = 80) => lecaRuimte(0, z).volume() / 1000;
export const lecaRuimte = (z0, z1) => diff(binnenruimte(z0, z1), groeibed(), cyl(KORF.ri + KORF.wand, z1 - z0 + 2, z0 - 1, ...SIFON), cyl(HULS.ro, z1 - z0 + 2, z0 - 1, ...GEISER));

export const delen = () => ({ Groeibed: { s: groeibed(), om: false, z: 0 } });
