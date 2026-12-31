// Waterverloop voor de 3D-kijker: de ruimtes waar water in kan staan, de berekende tijden en de peilen op elk moment.
// Dit is een rekenmodel met peilen en debieten, geen stromingssimulatie. Er is nog niets met water gemeten.
import * as bed from './bed.js';
import { samenstelling } from './samenstelling.js';
import { schotelRuimte, kamerRuimtes } from './geiser.js';
import { box, cyl, union, diff, revolve, at } from './lib.js';
import { G, BED, BORING_R, CREST, GOOT, HULS, KAPJE, KLOK, KORF, KUBUS, PEIL_VOL, SCHOTEL, SLANG, SNORKEL, STIJG, UITLOOP_Z, bodemZ } from './params.js';

// ---------------------------------------------------------------- aannames, allemaal bij 0,35 L/min lucht
export const LUCHT = 0.35;                                    // L/min naar de kamer; de rest gaat via een kraantje naar een bruissteen
export const PORIE = 0.42;                                    // deel van de korrelruimte dat water is
export const POMP = { 10: 0.15, 20: 0.21, 30: 0.22 };         // L/min, gemiddeld over een ronde, uit een tijdsafhankelijke 1D-berekening (zie README)
export const SLAG = 3.8;                                      // s per stoot van de geiser, idem (10 L 4,2 en 30 L 4,1)
/**
 * Momenten in een stoot, als deel van SLAG: lucht bereikt de stijgbuis, prop is boven, prop is eruit, kamer staat weer tot de drempel,
 * stijgbuis is van onderen weer vol. Alles uit die berekening voor 20 L: kamer, been en een stijgbuis die onderaan open is.
 */
export const MOMENT = [0.668, 0.805, 0.85, 0.875, 0.947];
/** Zoveel van het water komt boven met de prop, met de lucht erachteraan en met het golfje bakwater dat door de open onderkant naschiet. */
export const VERDEEL = [0.45, 0.38, 0.17];
/** Kamerpeil (zt) aan het begin, bij het afgaan, als de prop boven is en als hij eruit is; piek na het hervullen; naschommelen van de stijgbuis (mm); en de prop die traag begint: plek ~ tijd^macht. */
const STOOT = { hoog: 52, laag: 28.3, boven: 33.9, eruit: 40, piek: 3, zwiep: 16, macht: 2.1 };
const Q90 = 1.28;                                             // L/min door de standpijp bij 90 mm verval (1,15 tot 1,4, naar gelang de ruwheid); loopt met de wortel van het verval
export const sifonDebiet = (h) => Q90 * Math.sqrt((h - UITLOOP_Z) / 90);
export const LAAG = SNORKEL.zPunt - 2;                        // laagste bedpeil: de waterhuid houdt de punt van de snorkel nog even dicht (berekend 6 tot 10)
export const BAK_VOL = PEIL_VOL - 6;                          // bakpeil met leeg bed: 40 mm onder de glasrand
const bakZij = (liter) => KUBUS[liter] - 50 - 10.6;

// ---------------------------------------------------------------- ruimtes: alles wat vrij is, verdeeld naar peil
/** { bak, bed, goot, snorkel, klok, kap, pijp, straal, kamer, been, stijg, schotel } als solids op hun plek. */
export function ruimtes(liter, maat, welk = 'groot') {
  const C = CREST[maat], vast = union(samenstelling(liter, maat, false, welk).map((d) => d.s)), z = (zt) => zt + bodemZ(liter), { sifon: SIFON, geiser: GEISER } = bed.BEDDEN[welk];
  const S = (s) => at(s, SIFON), P = (s) => at(s, GEISER);
  // de grenzen tussen twee ruimtes liggen steeds midden in een wand; de wand zelf valt weg bij het aftrekken van `vast`
  const rk = KLOK.ri + KLOK.wand / 2, rp = KAPJE.ri + KAPJE.wand / 2;
  const pijp = S(union(cyl(4.4, C - 3.2 - UITLOOP_Z, UITLOOP_Z), cyl(6.0, 3.2, C - 3.2)));
  const kap = S(cyl(rp, KAPJE.rok + KAPJE.spleet + 0.7, C - KAPJE.rok));
  const klok = S(cyl(rk, KLOK.zDak + 0.5));
  const snorkel = S(union(cyl(SNORKEL.ri + 0.6, KLOK.zDak + 0.1 - LAAG, LAAG, SNORKEL.rc), box(rk, -2.2, SNORKEL.zLos - 0.4, SNORKEL.rc, 2.2, KLOK.zDak + 0.1)));
  const g = GOOT, r0 = (g.r0 + g.r1) / 2, r1 = (g.r2 + g.r3) / 2;
  const goot = S(revolve([[r0, 0], [r1, 0], [r1, g.h], [r0, g.h]], g.a0 + 2, g.a1 - g.a0 - 4));
  const K = kamerRuimtes(), kamer = P(K.kamer.translate([0, 0, z(0)])), stijg = union(P(K.stijg.translate([0, 0, z(0)])), P(cyl(4.8, STIJG.zTop - z(G.plafond), z(G.plafond))));
  const grootst = (s) => s.decompose().sort((a, b) => b.volume() - a.volume())[0];
  const been = grootst(diff(P(K.been.translate([0, 0, z(0)])), vast)), buis = grootst(diff(stijg, vast));
  const k = bakZij(liter), bak = box(-0.2, -0.2, bodemZ(liter) + 0.2, k, k, BAK_VOL + 2).intersect(bed.glas(liter).hull());
  return {
    bak: diff(bak, vast, kamer, P(K.been.translate([0, 0, z(0)])), stijg),
    bed: diff(bed.binnenruimte(0, BED.h - 10, welk), vast, klok, snorkel, goot, P(cyl(4.8, BED.h)), P(schotelRuimte())),
    schotel: grootst(diff(P(schotelRuimte()), vast, P(cyl(4.8, BED.h)))),
    goot: diff(goot, vast, snorkel), snorkel: diff(snorkel, vast), klok: diff(klok, vast, kap, pijp), kap: diff(kap, vast, pijp), pijp: diff(pijp, vast),
    straal: S(cyl(BORING_R - 0.4, 60, UITLOOP_Z - 60)),
    kamer: diff(kamer, vast), been, stijg: buis,
  };
}

// ---------------------------------------------------------------- weg van het water door de sifon
/**
 * Punten van bed tot bak: door een sleuf onderin de klok, langs de pijp omhoog, onder de rok van het kapje door, over de rand en
 * door de pijp naar beneden. Per punt [r, r', z, z', v]: spreiding over de deeltjes, en de snelheid ernaartoe in mm/s. In het echt
 * lopen de snelheden uiteen van 60 mm/s in de klok tot ruim 1 m/s in de keel; hier is dat verschil ingedrukt, anders zie je niets.
 * De eerste vier punten liggen op de hoek van een sleuf, daarna draait het water naar zijn plek rond de pijp.
 */
export function stroompad(maat) {
  const C = CREST[maat], rok = C - KAPJE.rok, buiten = KLOK.ri + KLOK.wand + 0.6;
  return [[23, 26, 1.2, 6, 0], [buiten, buiten, 1, 3.4, 45], [12.6, 12.8, 1.4, 3.6, 45], [12.4, 12.8, 14.5, 16, 40],
    [10.6, 12.6, Math.min(27, rok - 5), Math.min(29, rok - 4), 40], [10.4, 11.8, rok - 2.6, rok - 2, 45], [8.3, 8.7, rok - 1.6, rok - 1.2, 60],
    [7.1, 7.9, rok + 1.5, rok + 2.5, 80], [7.1, 7.9, C - 0.6, C - 0.2, 90], [6.1, 6.7, C + 1, C + 1.3, 90], [4.7, 5.2, C + 0.3, C + 0.6, 90], [1, 1.7, C - 2.9, C - 2.7, 110],
    [0.4, 1.8, C - 13.4, C - 13.4, 150], [0.4, 2.2, UITLOOP_Z, UITLOOP_Z, 160], [0.4, 2.1, BAK_VOL - 24, BAK_VOL - 24, 160]];
}
export const SLEUVEN = [205, 275];                            // hoeken (graden) van de sleuf die je in de doorsnede van voren ziet
export const ROND = [[184, 197], [343, 356], [223, 317]];     // plekken rond de pijp, tussen de drie ribben van het kapje door

// ---------------------------------------------------------------- tijden en peilen van een ronde
const mlTussen = (s, a, b) => (b > a ? s.trimByPlane([0, 0, 1], a).trimByPlane([0, 0, -1], -b).volume() / 1000 : 0);
const inhoudstabel = {};
/** Water in het bed (ml) bij elk peil vanaf LAAG. De klok loopt mee tot de rok; daarboven blijft de luchtbel staan. */
function tabel(maat, R, welk) {
  if (inhoudstabel[welk + maat]) return inhoudstabel[welk + maat];
  const C = CREST[maat], rok = C - KAPJE.rok, hs = [], v = [], n = Math.round((C - LAAG) / 1.5), stap = (C - LAAG) / n;   // stappen van ca. 1,5 mm, precies tot de rand
  const leca = bed.lecaRuimte(0, BED.h - 10, welk), open = R.bed.intersect(at(cyl(KORF.ri, 100, -1), bed.BEDDEN[welk].sifon));
  for (let i = 0, som = 0; i <= n; i++) {
    const h = LAAG + i * stap;
    if (i) som += mlTussen(leca, h - stap, h) * PORIE + mlTussen(open, h - stap, h) + mlTussen(R.klok, h - stap, Math.min(h, rok)) + mlTussen(R.kap, h - stap, h);
    hs.push(h); v.push(som);
  }
  return (inhoudstabel[welk + maat] = { hs, v, som: v.at(-1), klok: mlTussen(R.klok, LAAG, rok) + mlTussen(R.kap, rok, C) });
}
/**
 * Weg door de demperkap, punten [x, y, z] rond de geiseras: door de sleuf links en door die aan de achterkant. Water: tegen de kegel, langs de wand in de schotel.
 * Lucht: om de kegel heen omhoog, door een gaatje naar het deksel en daar door een gaatje naar buiten. onder = [afstand tot de as, z]: uit een gaatje in de schotel langs de huls naar het bed.
 */
const KAPPAD = (() => {
  const H = HULS.z, gat = (r, a) => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)], L1 = gat(15.5, 190), L2 = gat(16, 199.3), R1 = gat(15.5, 334), R2 = gat(16, 327.9);
  const links = [[-0.4, -1.2, H], [-1.6, -1.8, H + 5], [-9, -2, H + 4.6]], achter = [[0.8, -1.2, H], [1.8, -2.2, H + 5], [2, -9, H + 4.6]];
  return {
    water: [[...links, [-14, -3.4, H + 3], [-17.6, -4, H - 5], [-16.4, -4, H - 9], [-9.6, -4, H - 17]], [...achter, [8, -13, H + 3], [14.6, -9.4, H - 4], [15.6, -5, H - 9], [9.6, -4.6, H - 17]]],
    lucht: [[...links, [-14.5, -3, H + 4.2], [-18.7, -3.6, H + 7], [-18.7, -3.6, H + 17], [...L1, H + 31], [...L1, H + 39], [...L2, H + 48], [...L2, H + 72]],
      [...achter, [9, -12, H + 4.2], [15.8, -10, H + 7], [15.8, -10, H + 17], [...R1, H + 31], [...R1, H + 39], [...R2, H + 48], [...R2, H + 72]]],
    onder: [[SCHOTEL.rGat, 55.5], [SCHOTEL.rGat, 52.2], [6.9, 50.4], [6.9, 20], [9.6, 16.4], [9.6, 0]],
  };
})();
/** Rekent een ronde door. Tijden in s, peilen in mm (z), inhoud in ml. */
export function cyclus(liter, maat, welk = 'groot', R = ruimtes(liter, maat, welk)) {
  const C = CREST[maat], rok = C - KAPJE.rok, qp = POMP[liter] * 1000 / 60, qs = (h) => sifonDebiet(h) * 1000 / 60;
  const { hs, v, som, klok } = tabel(maat, R, welk);               // klok: valt bij het stoppen terug in het bed
  const lees = (xs, ys, x) => { let i = 1; while (i < xs.length - 1 && xs[i] < x) i++; const f = (x - xs[i - 1]) / (xs[i] - xs[i - 1] || 1); return ys[i - 1] + (ys[i] - ys[i - 1]) * Math.min(1, Math.max(0, f)); };
  const start = lees(v, hs, klok), inhoud = som - klok, n = 24, rond = (w) => +w.toFixed(2);
  const vul = inhoud / qp, stap = Array.from({ length: n + 1 }, (_, i) => i / n);
  // leeglopen: van boven naar beneden, pomp loopt door
  const tl = [0], hl = [C];
  for (let i = hs.length - 1; i > 0; i--) { const h = (hs[i] + hs[i - 1]) / 2; tl.push(tl.at(-1) + (v[i] - v[i - 1]) / (qs(h) - qp)); hl.push(hs[i - 1]); }
  const leeg = tl.at(-1), opp = (bakZij(liter) + 0.2) ** 2 / 1000;              // ml per mm bakpeil
  const hv = stap.map((u) => lees(v, hs, klok + u * inhoud)), hz = stap.map((u) => lees(tl, hl, u * leeg));
  // geiser: lucht die per stoot in kamer en been komt, en de lengte van de waterprop en van het golfje dat boven aankomt
  const kz = R.kamer.boundingBox().min[2] - G.rand, ml = (a, b) => mlTussen(R.kamer, kz + a, kz + b) + mlTussen(R.been, kz + a, kz + b), lucht = ml(STOOT.laag, STOOT.hoog);
  const stootMl = qp * SLAG, lengte = (deel) => deel * stootMl * 1000 / (Math.PI * STIJG.boring ** 2);
  // schotel onder de kap: het peil bij elke 1/12 van de inhoud
  const so = SCHOTEL.z1 - (SCHOTEL.af - STIJG.af) / 2 * SCHOTEL.steil + 2.4, sv = Array.from({ length: 37 }, (_, i) => so + i * 0.5), sm = sv.map((h) => mlTussen(R.schotel, so - 1, h));
  const schotel = Array.from({ length: 13 }, (_, i) => rond(lees(sm, sv, i / 12 * sm.at(-1))));
  const zak = (h) => rond(BAK_VOL - (lees(hs, v, h) - klok) / opp);
  return {
    C, rok, pad: stroompad(maat).map((q) => q.map(rond)), laag: LAAG, start: rond(start), goot: GOOT.h, spleet: KAPJE.spleet, uit: UITLOOP_Z, dak: KLOK.zDak, vul: rond(vul), leeg: rond(leeg), inhoud: Math.round(inhoud),
    pomp: POMP[liter], sifon: [C, LAAG].map((h) => rond(sifonDebiet(h))),
    hv: hv.map(rond), bv: hv.map(zak), hl: hz.map(rond), bl: hz.map((h) => rond(BAK_VOL - Math.max(0, lees(hs, v, h) - klok) / opp)),
    stoten: Math.round(vul / SLAG), stootMl: +stootMl.toFixed(1), schotel, schotelMl: rond(sm.at(-1)), kap: KAPPAD,
    geiser: { lucht: rond(lucht), rest: rond(ml(STOOT.hoog, G.plafond)), mm: +(lucht / opp).toFixed(3), prop: rond(lengte(VERDEEL[0])), golf: rond(lengte(VERDEEL[2])), bz: bodemZ(liter), ...STOOT, tijd: MOMENT, deel: VERDEEL,
      plafond: G.plafond, rand: G.rand, x: G.x, zl: G.top - SLANG.r, drempel: G.drempel, kruin: G.kruin, top: STIJG.zTop },
  };
}

/** Alles voor de kijker: per bak en standpijp de ruimtes en de ronde. Wat gelijk is, wordt maar een keer uitgerekend. */
/** Sleutel van een ronde: bak, standpijp en eventueel m voor het minibed, dus 10L of 10Lm. */
export function alleRondes() {
  const fijn = (r) => Object.fromEntries(Object.entries(r).map(([k, s]) => [k, s.simplify(0.03)]));   // scheelt driehoeken, je ziet er niets van
  const uit = {};
  for (const [welk, staart] of [['groot', ''], ['mini', 'm']]) {
    const R = Object.fromEntries(Object.keys(CREST).map((m) => [m, ruimtes(10, m, welk)])), F = Object.fromEntries(Object.entries(R).map(([m, r]) => [m, fijn(r)]));
    const { bed: b, goot, snorkel, straal, kamer, been, schotel } = F.L;         // hangen niet van de standpijp af
    for (const l of Object.keys(KUBUS).map(Number)) {
      const { bak, stijg } = l === 10 ? F.L : fijn(ruimtes(l, 'L', welk)), dz = [0, 0, bodemZ(l) - bodemZ(10)];
      const vast = { bak, bed: b, goot, snorkel, straal, kamer: kamer.translate(dz), been: been.translate(dz), stijg, schotel };
      for (const m of Object.keys(CREST)) uit[l + m + staart] = { ruimtes: { ...vast, klok: F[m].klok, kap: F[m].kap, pijp: F[m].pijp }, cyclus: cyclus(l, m, welk, R[m]) };
    }
  }
  return uit;
}

// ---------------------------------------------------------------- toestand op een moment
/** Fasen met hun duur in de animatie (s). Vullen is precies zes stoten van de geiser, de hele lus tien: zo loopt hij naadloos rond. */
export const FASEN = [['vul', 22.8], ['start', 4], ['leeg', 8.2], ['stop', 3]];
/**
 * Peilen op tijdstip t (s, animatietijd). Per ruimte [onderkant, bovenkant] van het water, of null als er geen water in staat.
 * Deze functie gaat letterlijk mee naar de kijker en mag dus niets van buiten gebruiken behalve de argumenten.
 */
export function toestand(c, t, fasen, slag) {
  const NUL = -1e4, klem = (w) => Math.min(1, Math.max(0, w)), van = (u, a, b) => klem((u - a) / (b - a)), mix = (a, b, u) => a + (b - a) * u;
  const rij = (l, u) => { const x = klem(u) * (l.length - 1), i = Math.min(l.length - 2, Math.floor(x)); return mix(l[i], l[i + 1], x - i); };
  const duur = fasen.reduce((s, f) => s + f[1], 0); let u = ((t % duur) + duur) % duur, i = 0;
  const tg = u; while (i < fasen.length - 1 && u >= fasen[i][1] - 1e-6) u = Math.max(0, u - fasen[i++][1]);   // 1e-6: 22,4 + 3,4 is in de computer net geen 25,8
  const fase = fasen[i][0]; u /= fasen[i][1];
  const vol = c.C + c.spleet, w = {}, tot = (h) => [NUL, h];

  // geiser, p = deel van de stoot. Laden: lucht duwt het water uit kamer en been; de stijgbuis is onderaan open en blijft op bakpeil. Stoot: de
  // lucht gaat door het been de stijgbuis in en duwt het water eruit. Daarna loopt de kamer via de voet weer vol. Zodra het water over de
  // drempel staat, sluit het been de lucht af en schiet er van onderen bakwater na, tot net over de rand.
  const q = c.geiser, k = Math.floor(tg / slag), p = tg / slag - k, [t0, t1, t2, t3, t4] = q.tijd, plas = q.bz + q.kruin - 6, na = van(p, t3, 1);
  const zk = p < t0 ? mix(q.hoog, q.laag, p / t0) : p < t1 ? mix(q.laag, q.boven, van(p, t0, t1) ** 2) : p < t2 ? mix(q.boven, q.eruit, van(p, t1, t2))
    : p < t3 ? mix(q.eruit, q.drempel, van(p, t2, t3)) : na < 0.33 ? mix(q.drempel, q.hoog + q.piek, na / 0.33) : mix(q.hoog + q.piek, q.hoog, van(na, 0.33, 1));
  const vulling = (q.hoog - zk) / (q.hoog - q.laag), op = q.mm * vulling;   // lucht in de kamer duwt water de bak in: het bakpeil stijgt mee
  const buiten = [[t1, t2], [t2, t4], [t4, 1]].map((w, n) => [...w, q.deel[n]]), boven = buiten.reduce((s, [a, z, d]) => s + d * van(p, a, z), 0);   // deel van de stoot dat al boven is

  let h, b, stroom = 0, echt;                                 // bedpeil, bakpeil, sifondebiet in L/min, tijd in s
  const ts = fasen[1][1];
  if (fase === 'vul') {
    const n = Math.round(fasen[0][1] / slag);                  // het bed stijgt alleen als er water uit de geiser komt
    h = rij(c.hv, (k + boven) / n); b = rij(c.bv, (k + boven) / n) + op; echt = u * c.vul;
    const g = van(h, c.goot, c.goot + 1);                     // het gootje loopt pas vol als het water over de rand komt
    w.goot = tot(mix(c.laag, h, g)); w.snorkel = g ? tot(mix(c.laag, Math.min(h, c.rok), g)) : null;
    w.klok = tot(Math.min(h, c.rok)); w.kap = h > c.rok ? tot(h) : null; w.pijp = null;
  } else if (fase === 'start') {
    // eerst sijpelt het langs de wand; dan sluit een prop de keel (13 mm onder de rand) en die valt met de lucht de pijp uit
    h = c.C; b = c.bv.at(-1) + op; echt = c.vul + ts * u;
    const voor = mix(c.C - 13 * van(u, 0.35, 0.47), b, van(u, 0.47, 0.85) ** 2), top = mix(c.C, vol, van(u, 0.35, 0.55));
    w.goot = tot(h); w.snorkel = w.klok = tot(c.rok); w.kap = tot(top);
    w.pijp = u > 0.35 ? [voor, top] : null; stroom = c.sifon[0] * van(u, 0.55, 0.9);
  } else if (fase === 'leeg') {
    h = rij(c.hl, u); b = rij(c.bl, u) + op; echt = c.vul + ts + u * c.leeg; stroom = c.sifon[0] * Math.sqrt((h - c.uit) / (c.C - c.uit));
    w.goot = tot(h); w.snorkel = w.klok = tot(c.rok); w.kap = w.pijp = tot(vol);
  } else {
    // lucht via de snorkel: de zuiging valt meteen weg, de kolom valt in een keer uit de pijp en de klok zakt terug in het bed
    const val = van(u, 0.1, 0.42), los = van(u, 0.05, 0.19); b = c.bl.at(-1) + op;
    h = mix(c.laag, c.start, val); echt = c.vul + ts + c.leeg + fasen[3][1] * u; stroom = c.sifon[1] * (1 - los);
    w.goot = tot(c.laag); w.snorkel = u < 0.06 ? tot(mix(c.rok, c.laag, van(u, 0, 0.06))) : null; w.klok = tot(mix(c.rok, h, val));
    w.kap = u < 0.16 ? tot(mix(vol, c.rok, van(u, 0.06, 0.16))) : null; w.pijp = los < 1 ? tot(mix(vol, b, los * los)) : null;
  }
  w.bak = tot(b); w.bed = tot(h); w.straal = w.pijp && w.pijp[0] < c.uit ? [Math.max(b, w.pijp[0]), Math.min(c.uit, w.pijp[1])] : null;

  // stijgbuis: na het golfje zakt het water terug naar het bakpeil en schommelt nog even na. De prop begint als de hele waterkolom en verliest onderweg water
  const ts2 = p * slag, wieg = Math.max(0, ts2 - 0.55), s1 = van(p, t0, t1) ** q.macht;
  const rust = b + (q.top - b) * Math.exp(-((ts2 / 0.3) ** 2)) + q.zwiep * (1 - Math.cos(2 * Math.PI * wieg)) * Math.exp(-wieg / 1.2) * (1 - van(p, t0 - 0.12, t0));
  const deel = p < t0 ? 'laden' : p < t2 ? 'stoot' : p < t3 ? 'kamer' : p < t4 ? 'vullen' : 'golf';
  // kop en staart: boven- en onderkant van de prop, ook als die al boven de rand zijn; bij het vullen is kop het stijgende water
  let kop = deel === 'laden' ? rust : deel === 'vullen' ? mix(plas, q.top, van(p, t3, t4)) : q.top + q.golf * van(p, t4, 1), staart = null;
  if (deel === 'stoot' || deel === 'kamer') { kop = mix(b, q.top, s1) + q.prop * van(p, t1, t2); staart = p < t2 ? kop - mix(b - plas, q.prop, s1) : q.top + 900 * (p - t2) * slag; }
  // schotel onder de kap: loopt vol met elk deel van de stoot en door de gaatjes weer leeg; staat het bed hoger, dan staat het water er even hoog
  let vs = 0; while (vs < 12 && c.schotel[vs] < h) vs += 0.25;
  const erin = c.stootMl / c.schotelMl * [p, p + 1].reduce((s, w) => s + buiten.reduce((n, [a, z, d]) => n + d * (van(w, a, z) - van(w, z, z + 0.8 / slag)), 0), 0);
  const sch = rij(c.schotel, Math.min(0.97, vs / 12 + erin)); w.schotel = sch > c.schotel[0] + 0.3 ? tot(Math.max(sch, Math.min(h, c.schotel[12]))) : null;
  w.kamer = tot(q.bz + zk);
  if (staart === null) { w.stijg = tot(Math.min(kop, q.top)); w.been = tot(deel === 'laden' ? q.bz + zk : mix(plas, q.bz + zk, van(p, t3, t4))); }
  else { w.stijg = staart < q.top ? [staart, Math.min(kop, q.top)] : null; w.stijg2 = tot(plas); w.been = tot(mix(q.bz + zk, plas, van(p, t0, t0 + 0.02))); }   // onder de doorgang blijft bakwater staan
  return { fase, u, h, b, stroom, echt, slag, water: w, lucht: q.rest + q.lucht * vulling, geiser: { p, deel, zk, kop, staart, plas } };
}

/**
 * Stippen die laten zien hoe water en lucht door de geiser gaan: lijst van [x, y, z, rek, soort, grootte] rond de geiseras.
 * Het water schuift precies zoveel op als de peilen in kamer en stijgbuis veranderen. Gaat ook letterlijk mee naar de kijker.
 */
export function geiserstippen(c, nu, t) {
  const q = c.geiser, g = nu.geiser, W = nu.water, uit = [], Z = (zt) => q.bz + zt, spreid = (i) => (i * 0.618034) % 1, [, t1, t2, t3, t4] = q.tijd, slag = nu.slag;
  const toeval = (i, k) => { const w = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return w - Math.floor(w); };
  /** Punt op afstand s langs een lijn van punten, of null als s daarbuiten valt. */
  const langs = (pad, s) => { if (s < 0) return null; for (let k = 1; k < pad.length; k++) { const l = Math.hypot(...pad[k].map((w, n) => w - pad[k - 1][n])); if (s <= l) { const f = s / l; return pad[k - 1].map((w, n) => w + (pad[k][n] - w) * f); } s -= l; } return null; };
  /** Van onder de kamer door een sleuf in de voet naar buiten. */
  const voet = (i) => { const a = (i % 2 ? -22.5 : -172.5) * Math.PI / 180, [x, y] = [Math.cos(a), Math.sin(a)]; return [[17 * x, 17 * y, Z(11)], [28 * x, 28 * y, Z(10.2)]]; };

  // water in de kamer: zakt bij het laden door de voet naar buiten en komt na de stoot langs dezelfde weg terug
  const hoeken = [-22.5, -7.5, -37.5, -22.5, -172.5];
  for (let i = 0; i < 60; i++) {
    const a = hoeken[i % 5] * Math.PI / 180, r0 = i % 5 === 4 ? 13.1 + 1.1 * toeval(i, 1) : 6.2 + 7.8 * toeval(i, 1);
    let z = g.zk - 1.2 - 70 * spreid(i), r = r0;
    if (z < q.rand) {                                         // onder de rand: naar een sleuf in de voet en dan naar buiten
      const e = (q.rand - z) * 2.2, dr = 17 - r0, dz = 5, l = Math.hypot(dr, dz); r = e < l ? r0 + dr * e / l : 17 + e - l; z = e < l ? q.rand - dz * e / l : q.rand - dz;
      if (r > 30) continue;
    }
    uit.push([r * Math.cos(a), r * Math.sin(a), Z(z), g.deel === 'laden' || z < q.rand ? 1 : 1.6, 'water']);
  }
  // water in de stijgbuis: gaat met de kop mee, en van onderen stroomt er bakwater na door de voet en de open onderkant
  const snel = g.deel !== 'laden' || g.p * slag < 0.5, bereik = q.top - Z(q.rand) + 40;
  for (let i = 0; i < 90; i++) {
    const dx = 2.6 * toeval(i, 2) - 1.3, y = -1.7 - 0.7 * toeval(i, 3), x = langs([[dx, y, q.top], [dx, y, Z(13)], ...voet(i)], q.top - (g.kop - 1.2 - bereik * spreid(i))); if (!x) continue;
    const z = x[2], buis = z > Z(q.rand);
    if (buis ? [W.stijg, W.stijg2].some((w) => w && z > w[0] + 0.6 && z < w[1] - 0.6) : snel) uit.push([...x, buis && snel ? 1.8 : 1, 'water']);
  }
  // water in het been: zakt bij het laden met de kamer mee, door de doorgang en de stijgbuis naar buiten; na de stoot valt het over de drempel terug
  const op = g.p < t3 ? q.hoog - g.zk : -24 * (1 - (g.p - t3) / (1 - t3));
  if (g.staart === null) for (let i = 0; i < 40; i++) {
    const dx = q.x + 1.6 * toeval(i, 2) - 0.8, y = -1.2 - 0.5 * toeval(i, 3), zd = Z(q.drempel + 2.4), x = langs([[dx, -6.8, zd], [dx, y, zd], [dx, y, Z(32.9 + dx)], [-1.6, y, Z(31.3)], [-1.6, y, Z(13)], ...voet(i)], op - 24 + 96 * spreid(i)); if (!x) continue;
    const z = x[2], valt = g.deel !== 'laden', nat = x[0] > -4.5 ? z < W.stijg[1] - 0.6 : z < W.been[1] - 0.6;
    if (nat || valt && z > Z(q.kruin)) uit.push([...x, valt ? 1.8 : 1, 'water']);
  }
  // lucht uit de slang: door het kanaal in het dak de kamer in, tot op het water
  for (let i = 0; i < 26; i++) {                              // kleiner, want het kanaal is maar 2,4 mm wijd
    const e = 66 * ((t / 1.4 + spreid(i)) % 1), l1 = 20, l2 = q.zl - q.plafond + 1.5, d = e - l1 - l2, f = Math.min(1, Math.max(0, d) / 12), z = q.plafond - 1.5 - d;
    if (e < l1) uit.push([12.4 + l1 - e, -0.5, Z(q.zl), 1, 'lucht', 0.7]);
    else if (d < 0) uit.push([12.4, -0.5, Z(q.zl - (e - l1)), 1, 'lucht', 0.7]);
    else if (z > g.zk + 1) uit.push([12.4 - (1 + 4 * toeval(i, 4)) * f, -0.5 - 6 * toeval(i, 5) * f, Z(z), 1, 'lucht', 0.7 + 0.3 * f]);
  }
  // door de kap: het water van prop en golfje, de lucht erachteraan, en onderlangs het water dat uit de schotel loopt
  const vol = W.schotel ? W.schotel[1] : -1e4, sinds = (p0) => ((g.p - p0 + 1) % 1) * slag;
  for (let i = 0; i < 70; i++) {
    const x = langs(c.kap.water[i % 2], 190 * sinds(t1 + (1 - t1) * spreid(i) ** 1.7)); if (x && x[2] > vol) uit.push([x[0], x[1] - 0.3 * toeval(i, 9), x[2], 1.3, 'druppel']);
    const u = langs(c.kap.lucht[i % 2], 330 * sinds(t2 + 0.06 * spreid(i))); if (u) uit.push([...u, 1, 'lucht', 0.6]);
  }
  for (let i = 0; i < 24; i++) {                              // de vier gaatjes staan op 45 graden; je ziet de achterste twee
    const x = langs(c.kap.onder, 60 * (sinds(t1) - 0.9 * spreid(i))), hk = (i % 2 ? -45 : -135) * Math.PI / 180;
    if (x && x[1] > nu.h) uit.push([x[0] * Math.cos(hk), x[0] * Math.sin(hk), x[1], 1.6, 'druppel']);
  }
  // achter de prop aan komt schuim: druppels die met de lucht omhoog gaan, tot het water van onderen weer boven is
  if (g.p > t2 && g.p < t4) for (let i = 0; i < 26; i++) {
    const z = Z(q.kruin + 6) + (520 * sinds(t2) + 330 * spreid(i)) % 330; if (z < q.top - 1 && (!W.stijg || g.staart !== null || z > W.stijg[1] + 1)) uit.push([(i % 2 ? 1 : -1) * (1.2 + 1.2 * toeval(i, 8)), -1 - 0.6 * toeval(i, 11), z, 1.8, 'druppel']);
  }
  if (g.staart === null) return uit;
  // lucht achter de prop aan: uit de kamer door het venster, het been af, schuin door de doorgang en omhoog
  for (let i = 0; i < 70; i++) {
    const dx = 2.2 * toeval(i, 6) - 1.1, y = -1.2 - 0.5 * toeval(i, 7), xb = q.x + 0.7 * dx, zd = Z(q.drempel + 9), s = q.top - (g.staart - 2 - 6 * i); if (s < 1) continue;
    const x = langs([[dx, y, q.top], [dx, y, Z(34.9 + dx)], [xb, y, Z(34.9 + xb)], [xb, y, zd], [xb, -6.8, zd]], s);
    if (x) uit.push([...x, x[0] > -3 ? 1.8 : 1, 'lucht']);
  }
  return uit;
}
