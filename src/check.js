// Controle van alle delen: geldige solids, printbaarheid en passing in elke bak- en standpijpvariant.
import * as sifon from './sifon.js';
import * as geiser from './geiser.js';
import * as bed from './bed.js';
import { samenstelling } from './samenstelling.js';
import { printstand, overhang, maat } from './lib.js';
import { BEDPLAAT, KUBUS, CREST } from './params.js';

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
console.log(fout ? `${fout} fout(en)` : 'Alles in orde');
process.exitCode = fout ? 1 : 0;
