// Controle van alle delen: geldige solids, printbaarheid en passing in elke bak- en standpijpvariant.
import * as sifon from './sifon.js';
import * as geiser from './geiser.js';
import * as bed from './bed.js';
import { samenstelling } from './samenstelling.js';
import { printstand, overhang, maat } from './lib.js';
import { BEDPLAAT, KUBUS, CREST, NOOD_Z, KLOK, UITLOOP_Z, SIFON } from './params.js';
import { alleRondes, toestand, stroompad, FASEN, SLAG, SLEUVEN, ROND, sifonDebiet, LAAG } from './water.js';
import { box, union, at, rad } from './lib.js';

// paren die elkaar licht mogen raken (klempassing), met het maximale overlapvolume in mm3
const KLEM = [['Kapje', 'Standpijp', 25], ['Sproeikap', 'Stijgbuis', 40], ['Voet', 'Kamer', 80], ['Klem', 'Stijgbuis', 40], ['Verlengstuk', 'Kamer', 40],
  ['Verlengstuk', 'Stijgbuis', 40], ['Verlengstuk', 'Verlengstuk', 40], ['Stijgbuis', 'Kamer', 40]];
const mag = (A, B, a = A.replace(/^geiser/i, '').toLowerCase(), b = B.replace(/^geiser/i, '').toLowerCase()) => KLEM.map(([p, q, v]) => [p.toLowerCase(), q.toLowerCase(), v]).find(([p, q]) => (a.startsWith(p) && b.startsWith(q)) || (a.startsWith(q) && b.startsWith(p)))?.[2] ?? 0.5;
let fout = 0;
const meld = (ok, t) => { if (!ok) fout++; console.log((ok ? '  ok   ' : '  FOUT ') + t); };

console.log('Delen');
for (const [naam, d] of Object.entries({ ...sifon.delen(), ...geiser.delen(), ...bed.delen() })) {
  const p = typeof d.om === 'function' ? d.om(d.s) : printstand(d.s, d.om), m = maat(p), n = d.s.decompose().length, o = overhang(p);
  meld(d.s.status() === 'NoError' && n === 1 && Math.max(m[0], m[1]) < BEDPLAAT - 6 && m[2] < 250,
    `${naam.padEnd(13)} ${m.map((q) => q.toFixed(1)).join(' x ').padEnd(22)} ${(d.s.volume() / 1000).toFixed(1).padStart(6)} cm3  overhang ${o.mm2.toFixed(0)} mm2`);
}
const raakt = (A, B) => { const a = A.boundingBox(), b = B.boundingBox(); return [0, 1, 2].every((k) => a.min[k] < b.max[k] && b.min[k] < a.max[k]); };
for (const liter of Object.keys(KUBUS).map(Number)) for (const st of Object.keys(CREST)) {
  if (liter !== 10 && st !== 'L') continue;
  console.log(`Passing ${liter} L, standpijp ${st}`);
  const L = samenstelling(liter, st, true);
  let n = 0;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    if (!raakt(L[i].s, L[j].s)) continue;
    const v = L[i].s.intersect(L[j].s).volume(); n++;
    if (v > 0.5) meld(v <= mag(L[i].naam, L[j].naam), `${L[i].naam} x ${L[j].naam}: ${v.toFixed(1)} mm3`);
  }
  console.log(`  ${n} paren vergeleken`);
}
console.log('Waterverloop (berekend, 1 L/min lucht)');
const DUUR = FASEN.reduce((s, f) => s + f[1], 0);
meld(Math.abs(DUUR / SLAG - Math.round(DUUR / SLAG)) < 1e-9, `lus van ${DUUR} s is een heel aantal stoten van de geiser`);
for (const [naam, { ruimtes, cyclus: c }] of Object.entries(alleRondes())) {
  const stuk = Object.entries(ruimtes).filter(([, s]) => s.status() !== 'NoError' || s.volume() < 1).map(([k]) => k);
  // peilen mogen nergens verspringen, ook niet van de ene fase naar de andere of aan het eind van de lus
  let sprong = 0, top = -Infinity, vorig = toestand(c, DUUR - 0.01, FASEN, SLAG);
  for (let t = 0; t < DUUR; t += 0.01) { const nu = toestand(c, t, FASEN, SLAG); sprong = Math.max(sprong, Math.abs(nu.h - vorig.h), Math.abs(nu.b - vorig.b)); top = Math.max(top, nu.h); vorig = nu; }
  meld(!stuk.length && sprong < 0.2 && sifonDebiet(LAAG) > 2 * c.pomp && top < NOOD_Z && c.rok < KLOK.zDak - 5 && c.bv[0] < UITLOOP_Z,
    `${naam.padEnd(3)} ${c.inhoud} ml, vullen ${(c.vul / 60).toFixed(1)} min, leeglopen ${c.leeg.toFixed(0)} s, bak zakt ${(c.bv[0] - c.bv.at(-1)).toFixed(0)} mm${stuk.length ? ', kapot: ' + stuk : ''}`);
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
