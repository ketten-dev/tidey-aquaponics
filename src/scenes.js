// Zet scenes klaar voor src/render.py:  node src/scenes.js <uitvoermap>
import fs from 'node:fs';
import path from 'node:path';
import { samenstelling } from './samenstelling.js';
import * as sifon from './sifon.js';
import { glas, bed, BEDDEN } from './bed.js';
import { demperkap, demperdeksel, KAPSTAND } from './geiser.js';
import { box, union, diff, cyl, meshOf, at } from './lib.js';
import { SIFON, GEISER, CREST, KUBUS, bodemZ, PEIL_VOL, VLOER } from './params.js';

const uit = process.argv[2] ?? 'renders/scenes';
const KLEUR = { Groeibed: [0.055, 0.13, 0.06], Minibed: [0.055, 0.13, 0.06], Standpijp: [0.80, 0.62, 0.32], Kapje: [0.62, 0.10, 0.03], Klok: [0.75, 0.27, 0.04], Kamer: [0.75, 0.27, 0.04], Voet: [0.10, 0.11, 0.12],
  StijgbuisOnder: [0.62, 0.10, 0.03], StijgbuisBoven: [0.80, 0.62, 0.32], Verlengstuk: [0.10, 0.11, 0.12], Demperkap: [0.62, 0.10, 0.03], Demperdeksel: [0.10, 0.11, 0.12], Klem: [0.10, 0.11, 0.12], Glas: [0.62, 0.80, 0.78], Water: [0.10, 0.36, 0.52] };
const kleur = (n) => Object.entries(KLEUR).find(([k]) => n.startsWith(k))[1];

function stl(pad, s) {
  const { v, t } = meshOf(s), n = t.length / 3, b = Buffer.alloc(84 + 50 * n);
  b.writeUInt32LE(n, 80);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) b.writeFloatLE(v[3 * t[3 * i + k] + c], 96 + 50 * i + 12 * k + 4 * c);
  fs.writeFileSync(pad, b);
}
function scene(naam, delen, cam) {
  const m = path.join(uit, naam);
  fs.mkdirSync(m, { recursive: true });
  fs.writeFileSync(path.join(m, 'scene.json'), JSON.stringify({ ...cam, delen: delen.map(({ naam: n, s, alpha }) => { stl(path.join(m, n + '.stl'), s); return { stl: n + '.stl', kleur: kleur(n), alpha: alpha ?? 1, ruw: n === 'Glas' ? 0.05 : 0.5 }; }) }));
}
const water = (liter, z, dun = false) => { const k = KUBUS[liter] - 50; return box(-0.2, -0.2, dun ? z - 0.6 : bodemZ(liter) + 0.2, k - 10.6, k - 10.6, z).intersect(glas(liter).hull()); };

// 1 op de bak
const L = samenstelling(10, 'L');
scene('overzicht', [...L, { naam: 'Glas', s: glas(10), alpha: 0.16 }, { naam: 'Water', s: water(10, PEIL_VOL - 6, true), alpha: 0.35 }],
  { camera: [560, 700, 470], doel: [94, 94, -56], lens: 62, breed: 1500, hoog: 1500 });

// 2 doorsnede: elk deel door zijn eigen as gesneden, gezien vanaf de voorkant
const as = (n) => /Standpijp|Kapje|Klok/.test(n) ? SIFON[1] : /Groeibed/.test(n) ? SIFON[1] : GEISER[1];
scene('doorsnede', [...L.map(({ naam, s }) => ({ naam, s: s.trimByPlane([0, -1, 0], -as(naam)) })),
  { naam: 'Glas', s: glas(10).trimByPlane([0, -1, 0], -28), alpha: 0.18 }, { naam: 'Water', s: water(10, PEIL_VOL - 6).trimByPlane([0, -1, 0], -14), alpha: 0.25 }],
  { camera: [88, 1500, -20], doel: [88, 0, -52], ortho: 390, breed: 1300, hoog: 1500 });

// 3 minibed met de sifon uit elkaar; de voorhoek is weggesneden
const D = sifon.delen(), M = BEDDEN.mini, S = (s, z = 0) => at(s, M.sifon, z);
scene('minibed', [{ naam: 'Minibed', s: diff(bed('mini'), box(...M.sifon, 0.01, 130, 130, 120)) }, { naam: 'StandpijpL', s: S(sifon.standpijp(CREST.L), 95) },
  { naam: 'Kapje', s: S(sifon.kapje(), 95 + CREST.L + 22) }, { naam: 'Klok', s: S(D.Klok.s.rotate([0, 0, 45]), 195) }, { naam: 'Demperkap', s: at(demperkap().rotate([0, 0, KAPSTAND]), M.geiser) }, { naam: 'Demperdeksel', s: at(demperdeksel().rotate([0, 0, KAPSTAND]), M.geiser) }],
  { camera: [690, 330, 400], doel: [52, 52, 118], lens: 82, breed: 1200, hoog: 1500 });
// 4 geiser in doorsnede
const zt = (s) => s.translate([-GEISER[0], -GEISER[1], 0]);
scene('geiser', L.filter(({ naam }) => /Kamer|Voet|Verlengstuk/.test(naam)).map(({ naam, s }) => ({ naam, s: zt(s).trimByPlane([0, -1, 0], 0) })),
  { camera: [130, 520, -110], doel: [4, 0, bodemZ(10) + 48], lens: 150, breed: 1100, hoog: 1300 });
// 5 demperkap en aansluiting van de stijgbuis in doorsnede
scene('demperkap', L.filter(({ naam }) => /Groeibed|Demper|StijgbuisBoven/.test(naam)).map(({ naam, s }) => ({ naam, s: zt(s).trimByPlane([0, -1, 0], 0).trimByPlane([-1, 0, 0], -38).trimByPlane([0, 0, 1], -40) })),
  { camera: [150, 520, 210], doel: [3, 0, 52], lens: 112, breed: 1100, hoog: 1300 });
console.log('scenes in', uit);
