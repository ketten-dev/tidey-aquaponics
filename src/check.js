// Controle van alle delen: geldige solids, printbaarheid en passing in elke bak- en standpijpvariant.
import * as sifon from './sifon.js';
import * as geiser from './geiser.js';
import * as bed from './bed.js';
import * as kiem from './kiem.js';
import { samenstelling } from './samenstelling.js';
import { printstand, overhang, maat, meshOf } from './lib.js';
import { BEDPLAAT, KUBUS, bodemZ, RING, STIL, DEMPER, CREST, NOOD_Z, KLOK, UITLOOP_Z, SIFON, STIJG, GEISER, VLOER, ZADEL, SCHOTEL, KIEM, BED, GLASRAND_Z, G } from './params.js';
import { alleRondes, toestand, geiserstippen, stroompad, MOMENT, FASEN, SLAG, SLEUVEN, ROND, sifonDebiet, LAAG } from './water.js';
import { box, cyl, union, at, rad } from './lib.js';

// paren die elkaar licht mogen raken (klempassing), met het maximale overlapvolume in mm3
const KLEM = [['Kapje', 'Standpijp', 25], ['Sproeikap', 'Groeibed', 40], ['Sproeikap', 'Minibed', 40], ['Stijgbuis', 'Groeibed', 60], ['Stijgbuis', 'Minibed', 60], ['Voet', 'Kamer', 80], ['Klem', 'Stijgbuis', 40], ['Verlengstuk', 'Kamer', 40],
  ['Verlengstuk', 'Stijgbuis', 40], ['Verlengstuk', 'Verlengstuk', 40], ['Stijgbuis', 'Kamer', 40],
  ['Demperkap', 'Groeibed', 2], ['Demperkap', 'Minibed', 2], ['Ringkamer', 'Voet', 80], ['Ringkamer', 'Verlengstuk', 40], ['Ringkamer', 'Stijgbuis', 40],
  ['StilleKamer', 'Voet', 80], ['StilleKamer', 'Verlengstuk', 40], ['StilleKamer', 'Stijgbuis', 40], ['StijgbuisOnder', 'StijgbuisBoven', 40]];
const mag = (A, B, a = A.replace(/^geiser/i, '').toLowerCase(), b = B.replace(/^geiser/i, '').toLowerCase()) => KLEM.map(([p, q, v]) => [p.toLowerCase(), q.toLowerCase(), v]).find(([p, q]) => (a.startsWith(p) && b.startsWith(q)) || (a.startsWith(q) && b.startsWith(p)))?.[2] ?? 0.5;
let fout = 0;
const meld = (ok, t) => { if (!ok) fout++; console.log((ok ? '  ok   ' : '  FOUT ') + t); };

console.log('Delen');
for (const [naam, d] of Object.entries({ ...sifon.delen(), ...geiser.delen(), ...bed.delen(), ...kiem.delen() })) {
  const p = typeof d.om === 'function' ? d.om(d.s) : printstand(d.s, d.om), m = maat(p), n = d.s.decompose().length, o = overhang(p);
  meld(d.s.status() === 'NoError' && n === 1 && Math.max(m[0], m[1]) < BEDPLAAT - 6 && m[2] < 250,
    `${naam.padEnd(13)} ${m.map((q) => q.toFixed(1)).join(' x ').padEnd(22)} ${(d.s.volume() / 1000).toFixed(1).padStart(6)} cm3  overhang ${o.mm2.toFixed(0)} mm2`);
}
const raakt = (A, B) => { const a = A.boundingBox(), b = B.boundingBox(); return [0, 1, 2].every((k) => a.min[k] < b.max[k] && b.min[k] < a.max[k]); };
for (const welk of ['groot', 'mini']) for (const liter of Object.keys(KUBUS).map(Number)) for (const st of Object.keys(CREST)) {
  if (liter !== 10 && st !== 'L') continue;
  console.log(`Passing ${welk === 'mini' ? 'minibed' : 'groeibed'} ${liter} L, standpijp ${st}`);
  const L = samenstelling(liter, st, true, welk);
  let n = 0;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    if (!raakt(L[i].s, L[j].s)) continue;
    const v = L[i].s.intersect(L[j].s).volume(); n++;
    if (v > 0.5) meld(v <= mag(L[i].naam, L[j].naam), `${L[i].naam} x ${L[j].naam}: ${v.toFixed(1)} mm3`);
  }
  console.log(`  ${n} paren vergeleken`);
}
for (const welk of ['groot', 'mini']) {
  const naam = welk === 'mini' ? 'Minibed' : 'Groeibed', b = bed.bed(welk), { geiser: g, van, tot } = bed.BEDDEN[welk], L = samenstelling(10, 'L', false, welk), S = (n) => L.find((d) => d.naam === n).s;
  // eerste laag: geen losse stukjes die van de printplaat komen
  const eilanden = b.slice(-VLOER + 0.1).decompose().map((d) => d.area()); meld(eilanden.length === 3 && Math.min(...eilanden) > 250, `${naam}: eerste laag ${eilanden.map((a) => a.toFixed(0)).join(', ')} mm2`);
  // de opwaartse kracht van de kamer moet op de schouder in het bed komen: 1 mm omhoog en de buis zit vast
  const klem = S('Stijgbuis').translate([0, 0, 1]).intersect(b).volume(); meld(klem > 20, `${naam}: stijgbuis stuit in de sok (${klem.toFixed(0)} mm3 bij 1 mm omhoog)`);
  // zwaartepunt met vol bed en natte korrels moet binnen de steunpunten op het glas vallen, anders wipt het bed naar binnen
  const mp = (s) => { const { v, t } = meshOf(s); let V = 0, X = 0, Y = 0; for (let i = 0; i < t.length; i += 3) { const [p, q, r] = [0, 1, 2].map((k) => [0, 1, 2].map((n) => v[3 * t[i + k] + n])), d = (p[0] * (q[1] * r[2] - q[2] * r[1]) + p[1] * (q[2] * r[0] - q[0] * r[2]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6; V += d; X += d * (p[0] + q[0] + r[0]) / 4; Y += d * (p[1] + q[1] + r[1]) / 4; } return [V, X / V, Y / V]; };
  const [v0, x0, y0] = mp(b), [v1, x1, y1] = mp(bed.lecaRuimte(0, 60, welk)), som = (v0 * 1.1 * (x0 + y0) + v1 * 0.8 * (x1 + y1)) / (v0 * 1.1 + v1 * 0.8), grens = tot - ZADEL.gleuf / 2;
  meld(som < grens, `${naam}: zwaartepunt ${((grens - som) / Math.SQRT2).toFixed(0)} mm binnen de steunlijn`);
  // sproeikap: lucht heeft een nauwe spleet over de schotelrand, het water eigen gaatjes eronder
  const kap = S('Sproeikap'), rond = (r, z) => cyl(r, 0.1, z, ...g), spleet = (rond(23, SCHOTEL.rand - 1).subtract(kap).subtract(b).decompose().sort((p, q) => p.volume() - q.volume()));
  const lucht = spleet.filter((d) => { const q = d.boundingBox(); return q.max[0] - q.min[0] > 41; }).reduce((q, d) => q + d.volume() / 0.1, 0);
  meld(lucht > 100 && lucht < 160, `${naam}: luchtspleet van de sproeikap ${lucht.toFixed(0)} mm2`);
}
meld(G.trip - G.rand > 28 && G.voet > 5, `kamer: ${(G.trip - G.rand).toFixed(0)} mm water onder het ontsteekpeil, voet ${G.voet.toFixed(0)} mm boven de bodem`);
{
  // ringkamer: moet overal passen waar de kamer past, en de lucht moet een vrije weg hebben
  const { Ringkamer, Kamer } = geiser.delen(), r = Ringkamer.s, z0 = bodemZ(10), mm = (s) => maat(s).map((q) => q.toFixed(2)).join(' x ');
  meld(mm(r) === mm(Kamer.s), `ringkamer: buitenmaten gelijk aan de kamer (${mm(r)})`);
  for (const l of Object.keys(KUBUS).map(Number)) {
    const s = at(r.translate([0, 0, bodemZ(l) - z0]), GEISER), raak = samenstelling(l, 'L').filter((d) => d.naam !== 'Kamer' && raakt(s, d.s)).map((d) => [d.naam, s.intersect(d.s).volume()]).filter(([, v]) => v > 0.5);
    meld(raak.some(([n]) => n === 'Voet') && raak.every(([n, v]) => v <= mag('Kamer', n)), `ringkamer ${l} L: klemt net als de kamer (${raak.map(([n, v]) => `${n} ${v.toFixed(1)} mm3`).join(', ')})`);
  }
  // open oppervlak op een cilinder met straal q tussen twee hoogtes boven de kombodem
  const open = (q, a, b) => cyl(q + 0.02, b - a, z0 + a).subtract(cyl(q, b - a + 2, z0 + a - 1)).subtract(r).volume() / 0.02, rand = RING.kruin + RING.H;
  const door = open(RING.boring + RING.wand / 2, RING.kruin - 8, RING.kruin), boven = open(RING.ri + RING.beker / 2, rand, rand + 8);
  meld(door > 50 && boven > 150, `ringkamer: doorgangen ${door.toFixed(0)} mm2, over de rand ${boven.toFixed(0)} mm2`);
  meld(RING.kruin - G.rand > 18 && G.plafond - rand > 9 && G.plafond - rand < 12, `ringkamer: ${(RING.kruin - G.rand).toFixed(0)} mm water onder het ontsteekpeil, ${(G.plafond - rand).toFixed(1)} mm tussen rand en dak`);
}
{
  // stille kamer met de conische buizen: past met dezelfde voet, klem en kap in elke bak, en de boring loopt nergens smaller toe
  const { StilleKamer, Kamer, StijgbuisOnder, StijgbuisBoven, VerlengstukSmal } = geiser.delen(), mm = (s) => maat(s).map((q) => q.toFixed(2)).join(' x ');
  meld(mm(StilleKamer.s) === mm(Kamer.s), `stille kamer: buitenmaten gelijk aan de kamer (${mm(StilleKamer.s)})`);
  for (const l of Object.keys(KUBUS).map(Number)) for (const welk of ['groot', 'mini']) {
    const L = samenstelling(l, 'L', true, welk, true), paren = L.flatMap((A, i) => L.slice(i + 1).filter((B) => raakt(A.s, B.s)).map((B) => [A.naam, B.naam, A.s.intersect(B.s).volume()])).filter(([, , v]) => v > 0.5);
    const mis = paren.filter(([a, b, v]) => v > mag(a, b));
    meld(!mis.length && paren.some(([a, b]) => /Stille/.test(a + b) && /Voet/.test(a + b)), `stille opstelling ${l} L, ${welk === 'mini' ? 'minibed' : 'groeibed'}: past${mis.map(([a, b, v]) => `, ${a} x ${b} ${v.toFixed(1)} mm3`).join('')}`);
  }
  // boring op een aantal hoogtes, van de kamer tot de uitstroom boven het bed
  const G20 = [StilleKamer.s, StijgbuisOnder.s, StijgbuisBoven.s, VerlengstukSmal.s, bed.groeibed().translate([-GEISER[0], -GEISER[1], 0])], buis = (z) => 2 * Math.sqrt((Math.PI * 25 - cyl(5, 0.02, z).intersect(union(G20)).volume() / 0.02) / Math.PI);
  const d = [bodemZ(10) + 50, -120, -100, -70, -50, -30, 5, 40, 75].map(buis);
  meld(d.every((q, i) => !i || q > d[i - 1] - 0.03) && Math.abs(d[0] - 2 * STIL.boring) < 0.05 && Math.abs(d.at(-1) - 2 * STIJG.boring) < 0.05, `stille opstelling: boring van onder naar boven ${d.map((q) => q.toFixed(1)).join(', ')} mm`);
  meld(STIL.kruin - G.rand > 14 && STIL.drempel > STIL.kruin + 10, `stille kamer: ${(STIL.kruin - G.rand).toFixed(0)} mm water onder het ontsteekpeil`);
}
for (const welk of ['groot', 'mini']) {
  // demperkap: rust op de buis, sluit om de schotel, en de lucht krijgt per trap een vrije weg
  const L = samenstelling(20, 'L', false, welk, true), S = (n) => L.find((d) => d.naam === n).s, kap = S('Demperkap'), rest = L.filter((d) => d.naam !== 'Demperkap' && raakt(kap, d.s)).map((d) => [d.naam, kap.intersect(d.s).volume()]);
  const zak = kap.translate([0, 0, -1]).intersect(S(welk === 'mini' ? 'Minibed' : 'Groeibed')).volume(), om = SCHOTEL.rand - (DEMPER.zit - DEMPER.H), los = (DEMPER.rand.af - SCHOTEL.af) / 2;
  meld(rest.every(([n, v]) => v <= mag('Demperkap', n)) && zak > 15 && om > 5 && los > 0.15 && los < 0.4, `demperkap op ${welk === 'mini' ? 'minibed' : 'groeibed'}: rust op de buis, ${om.toFixed(1)} mm om de schotel met ${los.toFixed(1)} mm speling`);
}
{
  const opp = (l) => l.reduce((s, [n]) => s + n * Math.PI * DEMPER.gat ** 2, 0), { z, b } = DEMPER.sleuf, sleuf = 4 * (b[1] * (z[1] - z[0]) + (b[1] + b[2]) * (z[2] - z[1])), buis = Math.PI * G.kern ** 2;
  meld(sleuf > 1.2 * buis && opp(DEMPER.gaten) > 25 && opp(DEMPER.deksel.gaten) > opp(DEMPER.gaten), `demperkap: sleuven ${sleuf.toFixed(0)} mm2 (buis ${buis.toFixed(0)}), gaatjes ${opp(DEMPER.gaten).toFixed(0)} en ${opp(DEMPER.deksel.gaten).toFixed(0)} mm2`);
}
{
  // kiembakje: hangt vrij van alles, ook als je het verschuift, en maakt het bed niet topzwaar
  const { tot } = bed.BEDDEN.groot, b = bed.groeibed(), grens = tot - ZADEL.gleuf / 2, leca = bed.lecaRuimte(0, 60), L = [false, true].flatMap((nieuw) => samenstelling(10, 'L', false, 'groot', nieuw)).filter((d) => !/Kiem|Spons/.test(d.naam));
  const mp = (s, dicht) => {                                  // [gram-maat, x + y van het zwaartepunt]
    const { v, t } = meshOf(s); let V = 0, X = 0;
    for (let i = 0; i < t.length; i += 3) { const [p, u, r] = [0, 1, 2].map((n) => [0, 1, 2].map((m) => v[3 * t[i + n] + m])), w = (p[0] * (u[1] * r[2] - u[2] * r[1]) + p[1] * (u[2] * r[0] - u[0] * r[2]) + p[2] * (u[0] * r[1] - u[1] * r[0])) / 6; V += w; X += w * (p[0] + u[0] + r[0] + p[1] + u[1] + r[1]) / 4; }
    return [V * dicht, X / V];
  };
  const marge = (l) => (grens - l.reduce((s, [m, q]) => s + m * q, 0) / l.reduce((s, [m]) => s + m, 0)) / Math.SQRT2, kaal = mp(b, 1.1), zonder = marge([kaal, mp(leca, 0.8)]), leeg0 = marge([kaal]);
  for (const m of Object.keys(CREST)) {
    const s = kiem.kiembakje(m), los = [103, 115, 120].every((y) => { const q = kiem.inBed(s, y); return L.every((d) => !raakt(q, d.s) || q.intersect(d.s).volume() < 0.01); });
    const spons = kiem.kiemSpons(m), past = s.intersect(spons).volume() < 0.01, rust = kiem.inBed(s).translate([0, 0, -1.5]).intersect(b).volume() > 15;
    const zwaar = [kaal, mp(kiem.inBed(s), 1.24), mp(kiem.inBed(spons), 1.05)], vol = marge([...zwaar, mp(leca.subtract(kiem.inBed(kiem.kiemVrij(m))), 0.8)]), leeg = marge(zwaar);
    meld(los && past && rust && vol > zonder - 1 && leeg > leeg0, `kiembakje ${m}: hangt vrij, spons past; zwaartepunt ${vol.toFixed(1)} mm binnen de steunlijn (zonder bakje ${zonder.toFixed(1)}), leeg bed ${leeg.toFixed(1)} (zonder ${leeg0.toFixed(1)})`);
    // printen: bodem en schort staan allebei op de plaat. Alleen het dak van de gleuf is een (korte) brug; de letters zijn maar 0,5 mm diep
    const p = printstand(s), eilanden = p.slice(0.1).decompose().map((d) => d.area()).sort((q, w) => q - w), brug = KIEM.vouw.uit - KIEM.gleuf.buiten + KIEM.gleuf.binnen, o = overhang(p), hoog = maat(p)[2];
    meld(eilanden.length === 2 && eilanden[0] > 120 && brug < 9 && o.mm2 < 2.05 * KIEM.vouw.half * brug + 5 && o.plekken.every((q) => q[0] < 3 || Math.abs(q[3] - (hoog - KIEM.dak)) < 0.2), `kiembakje ${m}: eerste laag ${eilanden.map((q) => q.toFixed(0)).join(' en ')} mm2, verder alleen een brug van ${brug.toFixed(1)} mm`);
  }
  // stapelen: L onder, dan M, dan S, en ook twee gelijke. Overal vrij, en het volgende bakje rust met zijn richel op de rand
  const bak = Object.fromEntries(Object.keys(CREST).map((m) => [m, kiem.kiembakje(m)])), { in: naar, op } = kiem.STAP, hoogte = (m) => maat(bak[m])[2];
  const raak = (o, v, n = 1, dx = 0, dy = 0, dz = 0) => bak[o].intersect(bak[v].translate([-n * naar + dx, dy, n * op + dz])).volume();
  for (const [o, v] of [['L', 'M'], ['M', 'S'], ['S', 'S'], ['M', 'M'], ['L', 'L']]) {
    const richel = raak(o, v, 1, 0, 0, -0.4), bodem = kiem.stapHoogte(o, v);
    meld(raak(o, v) < 0.01 && [[-0.2, 0], [0.2, 0], [0, 0.2]].every(([dx, dy]) => raak(o, v, 1, dx, dy, 0.2) < 0.01) && richel > 3 && richel < 60 && bodem > KIEM.vloer + 1, `kiembakje ${v} past in ${o}: de bodem komt ${bodem} mm hoger, de stapel wordt ${(bodem + hoogte(v)).toFixed(0)} mm`);
  }
  meld(raak('L', 'S', 2) < 0.01, `kiembakjes L, M en S in elkaar: ${(kiem.stapHoogte('L', 'M') + kiem.stapHoogte('M', 'S') + hoogte('S')).toFixed(0)} mm hoog, naast elkaar samen ${(hoogte('L') + hoogte('M') + hoogte('S')).toFixed(0)} mm`);
  // aan het glas, naast het groeibed: vanaf 20 L is daar ruimte voor
  const g = bed.glas(20), rechts = g.boundingBox().max[0];
  for (const m of Object.keys(CREST)) {
    const s = kiem.kiembakje(m), vrij = [50, 110, 170].every((y) => { const q = kiem.opGlas(s, rechts, y); return q.intersect(union(g, b)).volume() < 0.01; }), rust = kiem.opGlas(s, rechts, 110).translate([0, 0, -0.6]).intersect(g).volume() > 15;
    meld(vrij && rust, `kiembakje ${m}: hangt ook over het glas van een bak van 20 L, bodem ${(BED.h - kiem.kiemVloer(m)).toFixed(0)} mm onder de glasrand`);
  }
}
console.log('Waterverloop (berekend, 1 L/min lucht)');
const DUUR = FASEN.reduce((s, f) => s + f[1], 0);
meld(Math.abs(DUUR / SLAG - Math.round(DUUR / SLAG)) < 1e-9, `lus van ${DUUR.toFixed(1)} s is een heel aantal stoten van de geiser`);
const alle = alleRondes();
for (const m of Object.keys(CREST)) {
  const c = alle['10' + m].cyclus, z0 = kiem.kiemVloer(m), hoogst = Math.max(...Array.from({ length: 200 }, (_, i) => toestand(c, i / 200 * DUUR, FASEN, SLAG).h));
  meld(hoogst - z0 > 5 && z0 + 20 > hoogst + 3 && z0 > 25, `kiembakje ${m}: vloed komt ${(hoogst - z0).toFixed(1)} mm hoog in de spons; bij 22 mm dikte blijft er ${(z0 + 22 - hoogst).toFixed(1)} mm boven water`);
}
{
  // aan het glas: maat S blijft nat, ook als het groeibed vol staat en het bakpeil het laagst is
  const bv = alle['20L'].cyclus.bv, diep = (m, peil) => peil - (kiem.kiemVloer(m) + GLASRAND_Z - BED.h);
  meld(diep('S', Math.min(...bv)) > 5 && diep('S', Math.max(...bv)) < 19, `kiembakje S aan het glas: water staat ${diep('S', Math.min(...bv)).toFixed(1)} tot ${diep('S', Math.max(...bv)).toFixed(1)} mm hoog in de spons; M ${diep('M', Math.min(...bv)).toFixed(1)} tot ${diep('M', Math.max(...bv)).toFixed(1)}, L ${diep('L', Math.min(...bv)).toFixed(1)} tot ${diep('L', Math.max(...bv)).toFixed(1)}`);
}
for (const [naam, { ruimtes, cyclus: c }] of Object.entries(alle)) {
  const stuk = Object.entries(ruimtes).filter(([, s]) => s.status() !== 'NoError' || s.volume() < 1).map(([k]) => k);
  // peilen mogen nergens verspringen, ook niet van de ene fase naar de andere of aan het eind van de lus
  let sprong = 0, top = -Infinity, vorig = toestand(c, DUUR - 0.01, FASEN, SLAG);
  for (let t = 0; t < DUUR; t += 0.01) { const nu = toestand(c, t, FASEN, SLAG); sprong = Math.max(sprong, Math.abs(nu.h - vorig.h), Math.abs(nu.b - vorig.b)); top = Math.max(top, nu.h); vorig = nu; }
  meld(!stuk.length && sprong < 0.3 && sifonDebiet(LAAG) > 2 * c.pomp && top < NOOD_Z && c.rok < KLOK.zDak - 5 && c.bv[0] < UITLOOP_Z,
    `${naam.padEnd(3)} ${c.inhoud} ml, vullen ${(c.vul / 60).toFixed(1)} min, leeglopen ${c.leeg.toFixed(0)} s, bak zakt ${(c.bv[0] - c.bv.at(-1)).toFixed(0)} mm${stuk.length ? ', kapot: ' + stuk : ''}`);
}
{
  const [vul, start, leeg, stop] = FASEN.map((f) => f[1]), n = Math.round(vul / SLAG), uit = [], T = (c, t) => toestand(c, t, FASEN, SLAG);
  meld(Math.abs(vul / SLAG - n) < 1e-9, `vullen duurt precies ${n} stoten in beeld`);
  for (const l of Object.keys(KUBUS)) {
    const c = alle[l + 'L'].cyclus, g = c.geiser, laag = c.bv[0];
    // het bed staat stil zolang er niets valt, en krijgt per stoot evenveel water; de prop is het volume dat boven aankomt
    const stil = Array.from({ length: n }, (_, k) => Math.abs(T(c, (k + MOMENT[1]) * SLAG).h - T(c, k * SLAG + 1e-6).h) < 1e-6 && T(c, (k + 1) * SLAG - 1e-6).h - T(c, k * SLAG + 1e-6).h > 1).every(Boolean);
    const propMl = g.prop * Math.PI * STIJG.boring ** 2 / 1000, aan = T(c, MOMENT[1] * SLAG).water.stijg;
    // de kamer duwt net zoveel water weg als er lucht in gaat
    const op = T(c, MOMENT[0] * SLAG).b - laag, net = Math.abs(op * g.lucht / g.mm - g.lucht) < 0.1;
    if (!stil) uit.push('bed'); if (Math.abs(propMl - c.stootMl) > 0.1 || Math.abs(aan[1] - aan[0] - g.prop) > 0.01 || g.prop > laag - (g.bz + g.kruin)) uit.push('prop'); if (!net || op < 0.1 || op > 1) uit.push('bakpeil');
    meld(!uit.length, `${l} L: ${c.stoten} echte stoten van ${c.stootMl} ml, bakpeil gaat ${op.toFixed(1)} mm op en neer met ${g.lucht.toFixed(0)} ml lucht${uit.length ? ', fout: ' + uit : ''}`);
  }
  // het laden moet passen bij de luchtpomp, en de stijgbuis mag pas water krijgen als de kamer tot de drempel staat
  const g = alle['10L'].cyclus.geiser, pompMl = 1000 / 60 * MOMENT[0] * SLAG;
  meld(Math.abs(g.lucht / pompMl - 1) < 0.1, `laden: ${g.lucht.toFixed(1)} ml in de kamer, de pomp geeft in die tijd ${pompMl.toFixed(1)} ml`);
  const P = Array.from({ length: 280 }, (_, i) => T(alle['10L'].cyclus, (3 + i / 280) * SLAG));
  meld(P.every((nu) => nu.geiser.p < MOMENT[2] || nu.water.stijg2 || nu.geiser.zk >= g.drempel - 1e-6 && nu.water.been[1] >= nu.geiser.plas), 'stijgbuis loopt pas vol als het water in de kamer over de drempel staat');
  meld(P.every((nu) => !['vullen', 'rust'].includes(nu.geiser.deel) || nu.water.been[1] <= nu.water.kamer[1] + 1e-6), 'water in het been komt bij het vullen nooit hoger dan in de kamer');
  for (const l of [10, 30]) {                               // alle stippen moeten door de openingen gaan; die van het water ook echt in het water
    const { cyclus: c, ruimtes: R } = alle[l + 'L'], stip = { water: [], lucht: [], druppel: [] };
    for (let i = 0; i < 30; i++) {
      const t = (3 + (i + 0.5) / 30) * SLAG; for (const [x, y, z, , soort] of geiserstippen(c, T(c, t), t)) stip[soort].push(box(x - 0.25, y - 0.25, z - 0.25, x + 0.25, y + 0.25, z + 0.25));
    }
    const vast = union(samenstelling(l, 'L').map((d) => d.s)), al = Object.fromEntries(Object.entries(stip).map(([k, b]) => [k, at(union(b), GEISER)]));
    const raak = Object.entries(al).map(([k, s]) => [k, s.intersect(vast)]).filter(([, s]) => s.volume() > 1e-3), los = al.water.subtract(union([R.bak, R.kamer, R.been, R.stijg])).volume();
    meld(!raak.length && los < 1, `${l} L: ${Object.values(stip).flat().length} stippen gaan vrij door de geiser${raak.map(([k, s]) => `, ${k} raakt bij ` + s.decompose().slice(0, 5).map((d) => { const b = d.boundingBox(); return [b.min[0] - GEISER[0], b.min[1] - GEISER[1], b.min[2] - c.geiser.bz].map((w) => w.toFixed(1)).join('/'); }).join(' ')).join('')}${los < 1 ? '' : `, ${los.toFixed(1)} mm3 buiten het water`}`);
  }
  meld(FASEN.every(([naam], i) => T(alle['10L'].cyclus, FASEN.slice(0, i).reduce((s, f) => s + f[1], 0)).fase === naam), 'elke faseknop komt in de goede fase uit');
  // geen naloop: binnen een seconde na de eerste lucht is de pijp leeg, de straal weg en het debiet nul
  const c = alle['10L'].cyclus, t0 = vul + start + leeg, los = T(c, t0 + 0.7), voor = T(c, t0 - 0.01);
  meld(voor.stroom > 2 * c.pomp && !los.water.pijp && !los.water.straal && !los.water.kap && los.stroom === 0, 'de sifon stopt zonder naloop');
}
for (const m of Object.keys(CREST)) {                         // de getekende stroming moet door de openingen gaan, niet door een wand
  const pad = stroompad(m), stip = [], vast = union(samenstelling(10, m).map((d) => d.s));
  for (const j of [0, 0.5, 1]) for (const a0 of SLEUVEN) for (const a1 of ROND.flat()) {
    const punt = pad.map(([r, R, z, Z], i) => [r + (R - r) * j, i < 4 ? a0 : a1, z + (Z - z) * j]);
    for (let i = 1; i < punt.length; i++) for (let f = 0; f < 1; f += 0.125) {
      const [r, a, z] = punt[i].map((w, k) => punt[i - 1][k] + (w - punt[i - 1][k]) * f), x = r * Math.cos(rad(a)), y = r * Math.sin(rad(a));
      stip.push(box(x - 0.1, y - 0.1, z - 0.1, x + 0.1, y + 0.1, z + 0.1));
    }
  }
  const top = pad.reduce((b, q, i) => (q[2] > pad[b][2] ? i : b), 0);
  meld([2, 3].every((k) => pad[top][k] > CREST[m] && pad.every((q, i) => i < 2 || (i <= top ? q[k] >= pad[i - 1][k] : q[k] < pad[i - 1][k]))), `stroompad ${m} stijgt door de klok tot over de rand en daalt pas in de pijp`);
  const s = at(union(stip), SIFON), mis = s.intersect(vast);
  meld(mis.volume() < 1e-3, `stroompad ${m} loopt vrij door klok en kapje${mis.volume() < 1e-3 ? '' : ': raakt bij ' + mis.decompose().slice(0, 6).map((d) => { const b = d.boundingBox(); return b.min.map((w, k) => (w - (SIFON[k] ?? 0)).toFixed(1)).join('/'); }).join('  ')}`);
}
console.log(fout ? `${fout} fout(en)` : 'Alles in orde');
process.exitCode = fout ? 1 : 0;
