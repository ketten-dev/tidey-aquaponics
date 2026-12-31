// Bouwt alle onderdelen en schrijft de Orca-projecten: vijf platen en elk deel los.
//   node src/build.js            3MF's schrijven
//   node src/build.js --slice    ook slicen: tijd, gram en waarschuwingen (OrcaSlicer nodig)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as sifon from './sifon.js';
import * as geiser from './geiser.js';
import * as bed from './bed.js';
import * as kiem from './kiem.js';
import { printstand } from './lib.js';
import { schrijf3mf, slice, MASSIEVE_VLOER, BRIM } from './orca.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), UIT = path.join(ROOT, '3mf');
const D = { ...sifon.delen(), ...geiser.delen(), ...bed.delen(), ...kiem.delen() };
const klaar = Object.fromEntries(Object.entries(D).map(([n, d]) => [n, typeof d.om === 'function' ? d.om(d.s) : printstand(d.s, d.om)]));

// instellingen per deel. Bed: 2 lussen vullen de wand van 1,75 al met 4 lijnen; meer lussen kost alleen tijd. De brim verbindt de haken in de
// eerste laag met de rest van het bed. Kap en deksel: massieve wanden, want gewicht houdt geluid tegen.
const PER = {
  Groeibed: { ...MASSIEVE_VLOER, ...BRIM, wall_loops: 2 }, Minibed: { ...MASSIEVE_VLOER, ...BRIM, wall_loops: 2 }, Demperkap: { wall_loops: 6 }, Demperdeksel: { wall_loops: 6 },
  StandpijpS: BRIM, StandpijpM: BRIM, StandpijpL: BRIM, Klok: { wall_loops: 3 }, Verlengstuk: BRIM, StijgbuisOnder: BRIM, StijgbuisBoven: BRIM,
  KiembakjeS: BRIM, KiembakjeM: BRIM, KiembakjeL: BRIM,
};
const item = (deel, x, y, rot = 0, naam = deel) => ({ naam, solid: klaar[deel], x, y, rot, perObject: PER[deel] ?? {} });

export const PLATEN = {
  'A_minibed': [item('Minibed', 128, 128)],
  'B_geiser': [item('Demperkap', 62, 170), item('Kamer', 122, 170), item('Voet', 182, 170), item('Demperdeksel', 62, 112), ...[1, 2, 3].map((i) => item('Verlengstuk', 88 + 30 * i, 122, 0, 'Verlengstuk' + i)),
    item('StijgbuisOnder', 118, 92), item('StijgbuisBoven', 148, 92), item('Klem', 182, 92)],
  'C_groeibed': [item('Groeibed', 128, 128)],
  'D_sifon': [item('Klok', 104, 142), item('Kapje', 150, 142), item('StandpijpS', 98, 100), item('StandpijpM', 128, 100), item('StandpijpL', 158, 100)],
  'E_kiembakjes': [item('KiembakjeS', 47, 128), item('KiembakjeM', 128, 128), item('KiembakjeL', 207, 128)],
};

fs.mkdirSync(path.join(UIT, 'los'), { recursive: true });
for (const [n, s] of Object.entries(klaar)) if (!/bed$/.test(n)) schrijf3mf(path.join(UIT, 'los', n + '.3mf'), [item(n, 128, 128)]);
const paden = Object.entries(PLATEN).map(([n, items]) => { const p = path.join(UIT, `Tidey_plaat_${n}.3mf`); schrijf3mf(p, items); console.log('geschreven', path.relative(ROOT, p), `(${items.length} delen)`); return [n, p]; });

if (process.argv.includes('--slice')) {
  const uit = await Promise.all(paden.map(async ([n, p]) => [n, await slice(p)]));
  for (const [n, r] of uit) {
    console.log(`${n.padEnd(14)} ${r.ok ? 'ok' : 'FOUT'}  ${Math.floor(r.minuten / 60)}u${String(Math.round(r.minuten % 60)).padStart(2, '0')}  ${r.gram} g  lagen ${r.lagen}`);
    for (const w of r.waarschuwingen) console.log('   ! ' + w);
  }
  fs.writeFileSync(path.join(UIT, 'slice.json'), JSON.stringify(Object.fromEntries(uit.map(([n, r]) => [n, { minuten: r.minuten, gram: r.gram, lagen: r.lagen }])), null, 1));
  if (uit.some(([, r]) => !r.ok)) process.exitCode = 1;
}
