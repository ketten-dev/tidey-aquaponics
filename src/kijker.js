// 3D-kijker: node src/kijker.js [uitvoer.html]  ->  standaard Tidey_3D.html (een los bestand, werkt zonder internet).
// "In de bak" komt uit samenstelling(); de platen worden uit de geschreven 3MF's gelezen, dus je ziet wat er geprint wordt.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { samenstelling, kiemDelen } from './samenstelling.js';
import { kiembakje, kiemVloer, stapHoogte, STAP } from './kiem.js';
import { glas, BEDDEN } from './bed.js';
import { meshOf, union } from './lib.js';
import { alleRondes, toestand, geiserstippen, FASEN, SLAG, SLEUVEN, ROND } from './water.js';
import { unzip } from './orca.js';
import { BEDPLAAT, BED, CREST, GLASRAND_Z } from './params.js';

const HIER = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HIER, '..');
const PLATEN = { A: 'A_minibed', B: 'B_geiser', C: 'C_groeibed', D: 'D_sifon', E: 'E_kiembakjes' };

// ---------------------------------------------------------------- meshes, elk maar een keer opgeslagen
const meshes = [];
/** Standen waarin een bestaande mesh hergebruikt mag worden: gewoon, of 180 graden om x, y of z gedraaid. */
const DRAAI = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
function plaats(naam, { v, t }) {
  const n = v.length / 3, min = [0, 1, 2].map((k) => { let m = Infinity; for (let i = k; i < v.length; i += 3) m = Math.min(m, v[i]); return m; });
  const max = [0, 1, 2].map((k) => { let m = -Infinity; for (let i = k; i < v.length; i += 3) m = Math.max(m, v[i]); return m; });
  const l = max.map((w, k) => w - min[k]);
  for (let g = 0; g < meshes.length; g++) {
    const m = meshes[g];
    if (m.n !== n || m.t.length !== t.length || l.some((w, k) => Math.abs(w - m.l[k]) > 0.01)) continue;
    for (let d = 0; d < DRAAI.length; d++) {
      const s = DRAAI[d];
      let zelfde = t.every((w, i) => w === m.t[i]);
      for (let i = 0; zelfde && i < v.length; i++) { const k = i % 3, p = v[i] - min[k]; zelfde = Math.abs((s[k] > 0 ? p : l[k] - p) - m.v[i]) < 0.01; }
      if (zelfde) return { naam, g, d, p: min.map((w) => +w.toFixed(3)) };
    }
  }
  meshes.push({ n, l, t: Array.from(t), v: Array.from(v, (w, i) => w - min[i % 3]) });
  return { naam, g: meshes.length - 1, d: 0, p: min.map((w) => +w.toFixed(3)) };
}
const b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
const pak = ({ n, l, v, t }) => ({
  l: l.map((w) => +w.toFixed(4)), groot: n > 65535 ? 1 : 0,
  v: b64(Uint16Array.from(v, (w, i) => Math.round(w / (l[i % 3] || 1) * 65535))), t: b64(n > 65535 ? Uint32Array.from(t) : Uint16Array.from(t)),
});

// ---------------------------------------------------------------- scenes
const scenes = {}, water = {}, rondes = alleRondes(), bakken = {};
for (const [sleutel, { ruimtes, cyclus }] of Object.entries(rondes)) {   // 10L is het groeibed, 10Lm het minibed
  const [, liter, maat, m] = sleutel.match(/^(\d+)(.)(m?)$/).map((w, i) => (i === 1 ? +w : w));
  water[sleutel] = { c: cyclus, r: Object.entries(ruimtes).map(([naam, s]) => plaats(naam, meshOf(s))) };
  bakken[liter] ??= plaats('Glas', meshOf(glas(liter)));
  scenes[sleutel] = [...samenstelling(liter, maat, false, m ? 'mini' : 'groot').map(({ naam, s }) => plaats(naam, meshOf(s))), { ...water[sleutel].r.find((d) => d.naam === 'bak'), naam: 'Water' }, bakken[liter]];
}

function lees3mf(pad) {
  const z = unzip(fs.readFileSync(pad)), hoofd = z['3D/3dmodel.model'].toString(), conf = z['Metadata/model_settings.config'].toString();
  const get = (s) => s.trim().split(/\s+/).map(Number);
  return [...hoofd.matchAll(/<item objectid="(\d+)"[^>]*? transform="([^"]+)"/g)].map(([, id, tr]) => {
    const [, bestand, ct] = hoofd.match(new RegExp(`<object id="${id}"[\\s\\S]*?p:path="/([^"]+)"[\\s\\S]*?transform="([^"]+)"`));
    const naam = conf.match(new RegExp(`<object id="${id}">\\s*<metadata key="name" value="([^"]+)"`))[1];
    const a = get(ct), b = get(tr), m = z[bestand].toString();
    const zet = (q, p) => [0, 1, 2].map((k) => p[0] * q[k] + p[1] * q[3 + k] + p[2] * q[6 + k] + q[9 + k]);
    const v = [...m.matchAll(/<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"/g)].flatMap((q) => zet(b, zet(a, [+q[1], +q[2], +q[3]])));
    const t = [...m.matchAll(/<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"/g)].flatMap((q) => [+q[1], +q[2], +q[3]]);
    return plaats(naam, { v, t });
  });
}
for (const [k, n] of Object.entries(PLATEN)) scenes[k] = lees3mf(path.join(ROOT, '3mf', `Tidey_plaat_${n}.3mf`));

// kiembakjes: in het bed (even hoog als de standpijp) of over het glas, met het water eromheen; en de drie maten in elkaar
const kiem = { bed: {}, glas: {}, vloer: {} };
for (const m of Object.keys(CREST)) {
  const zet = (lijst) => lijst.map((d) => plaats(d.naam, meshOf(d.s))), lijst = kiemDelen(m);
  kiem.bed[m] = { delen: zet(lijst), r: plaats('bed', meshOf(rondes['10' + m].ruimtes.bed.subtract(union(lijst.map((d) => d.s))))) };
  for (const l of [10, 20, 30]) kiem.glas[l + m] = { delen: zet(kiemDelen(m, l)) };   // het bakwater blijft hier heel: scheelt 0,7 MB, en je ziet het alleen in een doorsnede door het bakje
  kiem.vloer[m] = kiemVloer(m) + GLASRAND_Z - BED.h;         // hoogte van de bodem aan het glas
}
let stapel = 0, onder = null;
scenes.K = ['L', 'M', 'S'].map((m, i) => { const s = kiembakje(m); stapel += onder ? stapHoogte(onder, m) : 0; onder = m; return plaats('Kiembakje' + m, meshOf(s.translate([-i * STAP.in, 0, stapel - s.boundingBox().min[2]]))); });

const slice = JSON.parse(fs.readFileSync(path.join(ROOT, '3mf', 'slice.json'), 'utf8'));
const data = {
  meshes: meshes.map(pak), draai: DRAAI, scenes, kiem, plaat: BEDPLAAT, plek: Object.fromEntries([['', 'groot'], ['m', 'mini']].map(([k, w]) => [k, { sifon: BEDDEN[w].sifon, geiser: BEDDEN[w].geiser }])), water, fasen: FASEN, slag: SLAG, sleuven: SLEUVEN, rond: ROND,
  info: Object.fromEntries(Object.entries(PLATEN).map(([k, n]) => [k, slice[n] ?? null])),
};
const uit = path.resolve(ROOT, process.argv[2] ?? 'Tidey_3D.html');
fs.mkdirSync(path.dirname(uit), { recursive: true });
const html = fs.readFileSync(path.join(HIER, 'kijker.html'), 'utf8').replace('/*DATA*/null', () => JSON.stringify(data)).replace('/*TOESTAND*/null', () => toestand.toString()).replace('/*GEISERSTIPPEN*/null', () => geiserstippen.toString());
fs.writeFileSync(uit, html);
console.log(`geschreven ${path.basename(uit)}: ${(html.length / 1e6).toFixed(1)} MB, ${meshes.length} meshes, ${meshes.reduce((s, m) => s + m.t.length / 3, 0)} driehoeken`);
for (const k of ['10L', '10Lm', 'A', 'B', 'C', 'D', 'E', 'K']) console.log(k, scenes[k].map((d) => `${d.naam}:${d.g}/${d.d}`).join(' '));
for (const [k, d] of [...Object.entries(kiem.bed), ...Object.entries(kiem.glas)]) console.log(k, d.delen.map((p) => `${p.naam}:${p.g}/${p.d}`).join(' '), d.r ? `water:${d.r.g}` : '');
