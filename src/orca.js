// Export naar OrcaSlicer 2.4.2: complete projecten (.3mf) voor de Bambu Lab P2S, en slicen via de Orca-CLI.
//
// schrijf3mf() schrijft zelf een volledig Orca-project. De basis (orca_basis.json) is door Orca 2.4.2 zelf uitgeschreven
// uit de systeemprofielen; hier komen alleen onze afwijkingen erbij. Alles wat afwijkt staat ook in
// different_settings_to_system, want daaraan ziet de Orca-GUI welke waarden bewust anders zijn dan het systeemprofiel.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Manifold, meshOf } from './lib.js';
import { BEDPLAAT } from './params.js';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const BASIS = path.join(HIER, 'orca_basis.json');
export const ORCA_EXE = process.env.ORCA_EXE ?? 'J:\\PortableApps\\PortableApps\\OrcaSlicerPortable\\orca-slicer.exe';
/** Eigen werkmap en datadir, los van %APPDATA%\OrcaSlicer. */
export const WERK = process.env.PICO_ORCA_WERK ?? path.join(os.tmpdir(), 'pico2_orca');

export const PROFIEL = {
  machine: 'Bambu Lab P2S 0.4 nozzle', process: '0.20mm Standard @BBL P2S', filament: 'Generic PLA @BBL P2S',
};

// ---------------------------------------------------------------- basisinstellingen (afwijkingen van het systeemprofiel)
export const PROCES = {
  wall_loops: '4',                     // 1,75 mm wand = 4 lijnen: de waterkerende wand is massief, zonder infill ertussen
  wall_generator: 'arachne',           // vult 1,75 mm met 4 volle lijnen; "classic" legt in het hart een flinterdun vullijntje
  bottom_shell_layers: '5',
  top_shell_layers: '5',
  sparse_infill_density: '15%',
  sparse_infill_pattern: 'grid',       // blok 40x40x40: grid 47 min, crosshatch 51, gyroid 58, bij gelijk gewicht
  seam_position: 'aligned',
  staggered_inner_seams: '1',          // binnennaden verspringen: geen doorlopend lekpad recht door de wand
  brim_type: 'no_brim',                // smalle hoge delen krijgen er per object een, zie slank()
  enable_support: '0',
  enable_prime_tower: '0',             // een kleur, geen AMS
};
/** Leeg = het systeemprofiel. Dat rekent voor onbekend PLA met 12 mm3/s, en dat bepaalt de printtijd (ruim 1 min per gram). */
export const FILAMENT = {};
/** Alleen voor "high speed"-PLA; Orca's eigen Generic PLA High Speed staat ook op 18. Scheelt ruim 20 % tijd. */
export const SNELLE_PLA = { filament_max_volumetric_speed: 18 };
/** Voor bed en testpot: de vloer van 2,4 mm (12 lagen) wordt massief. Met 5 + 5 blijven laag 6 en 7 open infill, en met 7 + 5 een ringetje onder de wand. */
export const MASSIEVE_VLOER = { bottom_shell_layers: 8, top_shell_layers: 5 };
export const BRIM = { brim_type: 'outer_only', brim_width: 5, brim_object_gap: 0.1 };

/** Smal en hoog, of hoog op een klein voetje: brim nodig. */
export function slank(solid) {
  const b = solid.boundingBox(), h = b.max[2] - b.min[2];
  const smal = Math.min(b.max[0] - b.min[0], b.max[1] - b.min[1]);
  const voet = solid.slice(b.min[2] + 0.1).area();
  return h / smal > 3 || (h > 20 && voet < 150);
}

// ---------------------------------------------------------------- zip
export function zip(bestanden) {
  const lokaal = [], centraal = [];
  let pos = 0;
  const nu = new Date(), tijd = nu.getHours() << 11 | nu.getMinutes() << 5 | nu.getSeconds() >> 1;
  const datum = nu.getFullYear() - 1980 << 9 | nu.getMonth() + 1 << 5 | nu.getDate();
  for (const [naam, inhoud] of Object.entries(bestanden)) {
    const n = Buffer.from(naam, 'utf8'), ruw = Buffer.from(inhoud), pak = zlib.deflateRawSync(ruw, { level: 6 });
    const kop = Buffer.alloc(26);
    kop.writeUInt16LE(20, 0); kop.writeUInt16LE(0x0800, 2); kop.writeUInt16LE(8, 4);
    kop.writeUInt16LE(tijd, 6); kop.writeUInt16LE(datum, 8); kop.writeUInt32LE(zlib.crc32(ruw), 10);
    kop.writeUInt32LE(pak.length, 14); kop.writeUInt32LE(ruw.length, 18); kop.writeUInt16LE(n.length, 22);
    lokaal.push(Buffer.from([0x50, 0x4b, 3, 4]), kop, n, pak);
    const c = Buffer.alloc(16);                         // commentaar, schijf, attributen, plek
    c.writeUInt32LE(pos, 12);
    centraal.push(Buffer.from([0x50, 0x4b, 1, 2, 20, 0]), kop, c.subarray(2), n);
    pos += 30 + n.length + pak.length;
  }
  const cd = Buffer.concat(centraal), eind = Buffer.alloc(22), aantal = Object.keys(bestanden).length;
  eind.writeUInt32LE(0x06054b50, 0); eind.writeUInt16LE(aantal, 8); eind.writeUInt16LE(aantal, 10);
  eind.writeUInt32LE(cd.length, 12); eind.writeUInt32LE(pos, 16);
  return Buffer.concat([...lokaal, cd, eind]);
}
export function unzip(buf) {
  const e = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  if (e < 0) throw new Error('geen zip-bestand');
  const uit = {};
  for (let i = 0, p = buf.readUInt32LE(e + 16); i < buf.readUInt16LE(e + 10); i++) {
    const wijze = buf.readUInt16LE(p + 10), len = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28);
    const plek = buf.readUInt32LE(p + 42), naam = buf.toString('utf8', p + 46, p + 46 + nl);
    const start = plek + 30 + buf.readUInt16LE(plek + 26) + buf.readUInt16LE(plek + 28), deel = buf.subarray(start, start + len);
    uit[naam] = wijze === 8 ? zlib.inflateRawSync(deel) : Buffer.from(deel);
    p += 46 + nl + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return uit;
}

// ---------------------------------------------------------------- 3MF
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const getal = (w) => String(+w.toPrecision(9));
const md = (sleutel, waarde) => `<metadata key="${esc(sleutel)}" value="${esc(waarde)}"/>`;
const XML = '<?xml version="1.0" encoding="UTF-8"?>\n';
const NS = 'unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" ' +
  'xmlns:BambuStudio="http://schemas.bambulab.com/package/2021" ' +
  'xmlns:p="http://schemas.microsoft.com/3dmanufacturing/production/2015/06" requiredextensions="p"';
const uuid = (a, b) => `${a.toString(16).padStart(8, '0')}-${b.toString(16).padStart(4, '0')}-4c03-9d28-80fed5dfa1dc`;

/** Elke rand moet precies een keer heen en een keer terug voorkomen; geeft het aantal foute randen. */
function openRanden(t, n) {
  const m = new Map();
  for (let i = 0; i < t.length; i += 3) for (let k = 0; k < 3; k++) {
    const a = t[i + k], b = t[i + (k + 1) % 3];
    m.set(a * n + b, (m.get(a * n + b) ?? 0) + 1);
  }
  let fout = 0;
  for (const [r, c] of m) { const a = Math.floor(r / n), b = r % n; if (c !== 1 || m.get(b * n + a) !== 1) fout++; }
  return fout;
}
/** Waarde in de vorm die Orca opslaat: tekst, of een lijst teksten als de basis dat ook heeft. */
function vorm(basis, sleutel, waarde) {
  if (!(sleutel in basis)) throw new Error(`Orca 2.4.2 kent de instelling "${sleutel}" niet`);
  const tekst = (w) => w === true ? '1' : w === false ? '0' : String(w), oud = basis[sleutel];
  if (Array.isArray(oud)) return Array.isArray(waarde) ? waarde.map(tekst) : oud.map(() => tekst(waarde));
  if (Array.isArray(waarde)) throw new Error(`"${sleutel}" is een enkele waarde`);
  return tekst(waarde);
}

/** Volledige project_settings: systeemprofielen + onze basis + { proces, filament, plaat, kleur }. */
export function projectInstellingen({ proces = {}, filament = {}, plaat = 'Textured PEI Plate', kleur = '#8A9A5B' } = {}) {
  const basis = JSON.parse(fs.readFileSync(BASIS, 'utf8')), uit = { ...basis };
  const zet = (o) => Object.entries(o).filter(([k, w]) => {
    uit[k] = vorm(basis, k, w);
    return JSON.stringify(uit[k]) !== JSON.stringify(basis[k]);
  }).map(([k]) => k).sort().join(';');
  uit.different_settings_to_system = [zet({ ...PROCES, ...proces }), zet({ ...FILAMENT, ...filament }), ''];
  uit.curr_bed_type = plaat;
  uit.filament_colour = [kleur];
  return uit;
}

/**
 * Schrijf een Orca-project met alle items op een plaat van 256 x 256.
 * items: [{ naam, solid, x, y, rot, perObject }]; x, y = plek van de oorsprong van het solid op de plaat (mm vanaf
 * linksvoor), rot = graden om die oorsprong. Smalle hoge delen krijgen vanzelf BRIM, tenzij perObject.brim_type gezet is.
 * instellingen: { proces, filament, plaat, kleur }.
 */
export function schrijf3mf(pad, items, instellingen = {}) {
  const project = projectInstellingen(instellingen), bestanden = {}, fouten = [], omtrek = [], delen = [];
  const comp = [], bouw = [], conf = [], plek = [], rels = [];
  items.forEach(({ naam, solid, x = BEDPLAAT / 2, y = BEDPLAAT / 2, rot = 0, perObject = {} }, i) => {
    const { v, t } = meshOf(solid), n = v.length / 3, bb = solid.boundingBox(), deel = 2 * i + 1, obj = 2 * i + 2;
    const mid = [0, 1, 2].map((k) => Math.fround((bb.min[k] + bb.max[k]) / 2));
    if (!t.length) throw new Error(`${naam}: leeg solid`);
    if (Math.abs(bb.min[2]) > 0.01) fouten.push(`${naam}: onderkant ligt op z = ${bb.min[2].toFixed(2)} in plaats van 0`);
    if (bb.max[2] > BEDPLAAT) fouten.push(`${naam}: ${bb.max[2].toFixed(0)} mm is te hoog voor de printer`);
    const open = openRanden(t, n);
    if (open) fouten.push(`${naam}: mesh is niet gesloten (${open} foute randen)`);

    const eigen = { ...(perObject.brim_type === undefined && slank(solid) ? BRIM : {}), ...perObject };
    for (const k of Object.keys(eigen)) eigen[k] = vorm(project, k, eigen[k]);
    const brim = (eigen.brim_type ?? project.brim_type) === 'no_brim' ? 0 : +(eigen.brim_width ?? project.brim_width);
    const om = solid.project().rotate(rot).translate([x, y]).offset(brim + 0.5, 'Round'), r = om.bounds();
    if (Math.min(...r.min) < 0 || Math.max(...r.max) > BEDPLAAT) fouten.push(`${naam}: steekt (met brim) buiten de plaat`);
    omtrek.forEach((o, j) => { if (o.intersect(om).area() > 1e-3) fouten.push(`${naam} en ${items[j].naam} raken elkaar (brim meegerekend)`); });
    omtrek.push(om);

    const punten = [], vlakken = [];
    for (let k = 0; k < n; k++) punten.push(`<vertex x="${getal(v[3 * k] - mid[0])}" y="${getal(v[3 * k + 1] - mid[1])}" z="${getal(v[3 * k + 2] - mid[2])}"/>`);
    for (let k = 0; k < t.length; k += 3) vlakken.push(`<triangle v1="${t[k]}" v2="${t[k + 1]}" v3="${t[k + 2]}"/>`);
    const bestand = `3D/Objects/object_${i + 1}.model`;
    bestanden[bestand] = `${XML}<model ${NS}>\n <metadata name="BambuStudio:3mfVersion">1</metadata>\n <resources>\n` +
      `  <object id="${deel}" p:UUID="${uuid(0x10000 * (i + 1), 0x81cb)}" type="model">\n   <mesh>\n    <vertices>\n${punten.join('\n')}\n    </vertices>\n` +
      `    <triangles>\n${vlakken.join('\n')}\n    </triangles>\n   </mesh>\n  </object>\n </resources>\n <build/>\n</model>\n`;
    rels.push(`<Relationship Target="/${bestand}" Id="rel-${i + 1}" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>`);

    const c = Math.cos(rot * Math.PI / 180), s = Math.sin(rot * Math.PI / 180);
    comp.push(`  <object id="${obj}" p:UUID="${uuid(i + 1, 0x61cb)}" type="model">\n   <components>\n    <component p:path="/${bestand}" objectid="${deel}" ` +
      `p:UUID="${uuid(0x10000 * (i + 1), 0xb206)}" transform="1 0 0 0 1 0 0 0 1 ${mid.map(getal).join(' ')}"/>\n   </components>\n  </object>`);
    bouw.push(`  <item objectid="${obj}" p:UUID="${uuid(obj, 0xb1ec)}" transform="${[c, s, 0, -s, c, 0, 0, 0, 1, x, y, 0].map(getal).join(' ')}" printable="1" auto_drop="1"/>`);
    conf.push(`  <object id="${obj}">\n    ${[md('name', naam), md('extruder', 1), ...Object.entries(eigen).map(([k, w]) => md(k, w))].join('\n    ')}\n` +
      `    <part id="${deel}" subtype="normal_part">\n      ${[md('name', naam), md('matrix', [1, 0, 0, mid[0], 0, 1, 0, mid[1], 0, 0, 1, mid[2], 0, 0, 0, 1].map(getal).join(' '))].join('\n      ')}\n    </part>\n  </object>`);
    plek.push(`    <model_instance>\n      ${md('object_id', obj)}\n      ${md('instance_id', 0)}\n      ${md('identify_id', 100 + i)}\n    </model_instance>`);
    delen.push({ naam, id: 100 + i, brim, perObject: eigen, x, y });
  });
  if (fouten.length) throw new Error(`${path.basename(pad)}:\n  ${fouten.join('\n  ')}`);

  const titel = path.basename(pad, '.3mf'), REL = 'http://schemas.openxmlformats.org/package/2006/relationships';
  const vast = {
    '[Content_Types].xml': `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n</Types>\n`,
    '_rels/.rels': `${XML}<Relationships xmlns="${REL}">\n <Relationship Target="/3D/3dmodel.model" Id="rel-1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n</Relationships>\n`,
    '3D/_rels/3dmodel.model.rels': `${XML}<Relationships xmlns="${REL}">\n ${rels.join('\n ')}\n</Relationships>\n`,
    '3D/3dmodel.model': `${XML}<model ${NS}>\n <metadata name="Application">BambuStudio-${project.version}</metadata>\n <metadata name="OrcaSlicer">2.4.2</metadata>\n <metadata name="BambuStudio:3mfVersion">1</metadata>\n <metadata name="Title">${esc(titel)}</metadata>\n` +
      ` <resources>\n${comp.join('\n')}\n </resources>\n <build p:UUID="2c7c17d8-22b5-4d84-8835-1976022ea369">\n${bouw.join('\n')}\n </build>\n</model>\n`,
    'Metadata/project_settings.config': JSON.stringify(project, null, 4),
    'Metadata/model_settings.config': `${XML}<config>\n${conf.join('\n')}\n  <plate>\n    ${[md('plater_id', 1), md('plater_name', titel), md('locked', 'false'), md('filament_map_mode', 'Auto For Flush')].join('\n    ')}\n${plek.join('\n')}\n  </plate>\n  <assemble>\n  </assemble>\n</config>\n`,
  };
  fs.mkdirSync(path.dirname(path.resolve(pad)), { recursive: true });
  fs.writeFileSync(pad, zip({ ...vast, ...bestanden }));
  return { pad: path.resolve(pad), delen };
}

// ---------------------------------------------------------------- slicen met de Orca-CLI
let bezig = 0;
const rij = [];
const beurt = async () => { if (bezig >= 2) await new Promise((r) => rij.push(r)); else bezig++; };
const klaar = () => { const r = rij.shift(); if (r) r(); else bezig--; };

/** Draai de CLI (nooit zonder actie: dan zou de GUI starten). Geeft { code, log }; Orca zwijgt op stdout. */
export async function orcaCli(argumenten, { map, timeoutMin = 10 }) {
  if (!argumenten.some((a) => ['--slice', '--export-3mf', '--info'].includes(a))) throw new Error('geen CLI-actie opgegeven');
  fs.mkdirSync(path.join(WERK, 'data'), { recursive: true });
  fs.mkdirSync(path.join(WERK, 'tmp'), { recursive: true });
  fs.mkdirSync(map, { recursive: true });
  await beurt();
  try {
    const log = path.join(map, 'orca.log');
    fs.rmSync(log, { force: true });
    const code = await new Promise((ok, fout) => {
      const p = spawn(ORCA_EXE, [...argumenten, '--datadir', path.join(WERK, 'data'), '--debug', '3', '--logfile', log],
        { cwd: map, env: { ...process.env, TEMP: path.join(WERK, 'tmp'), TMP: path.join(WERK, 'tmp') }, stdio: 'ignore', windowsHide: true, timeout: timeoutMin * 60e3, killSignal: 'SIGKILL' });
      p.on('error', fout);
      p.on('exit', (c, sig) => ok(sig ? `timeout na ${timeoutMin} min` : c > 0x7fffffff ? c - 0x100000000 : c));
    });
    return { code, log: fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : '' };
  } finally { klaar(); }
}

const kaal = (s) => s.replace(/&(amp|lt|gt|quot);/g, (_, c) => ({ amp: '&', lt: '<', gt: '>', quot: '"' })[c]);
const UITLEG = {
  bed_temperature_too_high_than_filament: 'bed 55 graden is warmer dan de verwekingsgrens van PLA (45): print met deur open of kap eraf',
};
/** Welke instellingen uit ons project heeft Orca niet of anders overgenomen? Leeg = alles klopt, ook per object. */
function verschillen(erin, eruit) {
  const uit = [], P = 'Metadata/project_settings.config', M = 'Metadata/model_settings.config';
  const [a, b] = [erin, eruit].map((z) => JSON.parse(z[P])), plat = (w) => [w].flat().join(',').replace(/, /g, ',');
  for (const k in a) if (plat(a[k]) !== plat(b[k] ?? '')) uit.push(`project: ${k} = ${plat(b[k] ?? '-')} in plaats van ${plat(a[k])}`);
  const lees = (z) => new Map([...z[M].toString().matchAll(/<object id="(\d+)">([\s\S]*?)<part /g)].map((q) =>
    [q[1], Object.fromEntries([...q[2].matchAll(/key="([^"]*)" value="([^"]*)"/g)].map((w) => [w[1], w[2]]))]));
  const na = lees(eruit);
  for (const [id, o] of lees(erin)) for (const k in o) if (o[k] !== na.get(id)?.[k]) uit.push(`${o.name}: ${k} = ${na.get(id)?.[k] ?? '-'} in plaats van ${o[k]}`);
  return uit;
}

/** Slice een project precies zoals het in het bestand staat (geen --load-settings). */
export async function slice(pad3mf, { timeoutMin = 10 } = {}) {
  const naam = path.basename(pad3mf, '.3mf'), map = path.join(WERK, naam), uitPad = path.join(map, `${naam}.gcode.3mf`);
  const gcodePad = path.join(map, `${naam}.gcode`);
  const logPad = path.join(map, 'orca.log');
  for (const f of [uitPad, gcodePad]) fs.rmSync(f, { force: true });
  const { code, log } = await orcaCli([path.resolve(pad3mf), '--slice', '0', '--export-3mf', path.basename(uitPad)], { map, timeoutMin });
  const waarschuwingen = [...new Set([
    ...[...log.matchAll(/found (?:NON_CRITICAL )?slicing (?:warnings|errors?|result conflict)[:!] ?([\s\S]*?)(?:, no_check=|\n(?=plate|process |Slic3r|Slicing|[A-Z]\w+::))/g)].map((m) => m[1].replace(/\s*\n\s*/g, ' ').trim()),
    ...[...log.matchAll(/got (?:warnings|error when validate): ?(.+)/g)].map((m) => m[1].trim()),
    ...[...log.matchAll(/.*(?:found error|exceeds the limit|partly inside|Nothing to be sliced|Found gcode path conflicts).*/g)].map((m) => m[0].trim()),
    ...[...log.matchAll(/key = "(.*?)"\s+old_value = "(.*?)"?\s+new_value = "(.*?)"/g)].map((m) => `ongeldige waarde ${m[1]} = ${m[2]}; Orca maakt er ${m[3]} van`),
  ])].filter(Boolean);
  if (code !== 0 || !fs.existsSync(uitPad)) return { ok: false, code, minuten: null, gram: null, waarschuwingen, gcodePad: null, logPad };

  const z = unzip(fs.readFileSync(uitPad)), info = z['Metadata/slice_info.config'].toString(), g = z['Metadata/plate_1.gcode'];
  fs.writeFileSync(gcodePad, g);
  const m = (re, s = info) => s.match(re)?.[1];
  for (const w of info.matchAll(/<warning msg="([^"]*)"/g)) waarschuwingen.push(UITLEG[w[1]] ?? w[1]);
  waarschuwingen.push(...verschillen(unzip(fs.readFileSync(pad3mf)), z));
  if (m(/key="outside" value="(\w+)"/) === 'true') waarschuwingen.push('er ligt iets buiten de plaat');
  if (m(/key="support_used" value="(\w+)"/) === 'true') waarschuwingen.push('er wordt support geprint');
  const kop = g.toString('latin1', 0, 4000), gram = [...info.matchAll(/used_g="([\d.]+)"/g)].reduce((s, q) => s + +q[1], 0);
  return {
    ok: true, code, minuten: +m(/key="prediction" value="(\d+)"/) / 60, gram, waarschuwingen, gcodePad,
    tijd: m(/total estimated time: ([^\r\n]+)/, kop)?.trim(), lagen: +m(/total layer number: (\d+)/, kop),
    meter: [...info.matchAll(/used_m="([\d.]+)"/g)].reduce((s, q) => s + +q[1], 0),
    objecten: [...info.matchAll(/<object identify_id="(\d+)" name="([^"]*)"/g)].map((q) => ({ id: +q[1], naam: kaal(q[2]) })), logPad,
  };
}

// ---------------------------------------------------------------- basis opnieuw maken (alleen nodig bij een andere Orca-versie)
/**
 * Schrijf orca_basis.json opnieuw. De CLI volgt "inherits" in de meegeleverde profielen NIET (dan slicet hij stil met een bed
 * van 200x200 en Orca's kale standaardwaarden), dus de profielen worden hier eerst samengevoegd; Orca vult daarna de rest aan.
 */
export async function maakBasis(naar = BASIS) {
  const map = path.join(WERK, 'basis'), bron = path.join(path.dirname(ORCA_EXE), 'resources', 'profiles', 'BBL');
  fs.mkdirSync(map, { recursive: true });
  const vlak = (soort, naam) => {
    const j = JSON.parse(fs.readFileSync(path.join(bron, soort, `${naam}.json`), 'utf8'));
    return { ...(j.inherits ? vlak(soort, j.inherits) : {}), ...j };
  };
  for (const [soort, naam] of Object.entries(PROFIEL)) fs.writeFileSync(path.join(map, `${soort}.json`), JSON.stringify(vlak(soort, naam)));
  const { v, t } = meshOf(Manifold.cube([20, 20, 10])), stl = Buffer.alloc(84 + 50 * t.length / 3);
  stl.writeUInt32LE(t.length / 3, 80);
  t.forEach((p, i) => { for (let k = 0; k < 3; k++) stl.writeFloatLE(v[3 * p + k], 84 + 50 * Math.floor(i / 3) + 12 + 12 * (i % 3) + 4 * k); });
  fs.writeFileSync(path.join(map, 'blok.stl'), stl);
  fs.rmSync(path.join(map, 'basis.3mf'), { force: true });
  const { code } = await orcaCli(['blok.stl', '--load-settings', 'machine.json;process.json', '--load-filaments', 'filament.json',
    '--arrange', '1', '--slice', '0', '--export-3mf', 'basis.3mf'], { map, timeoutMin: 3 });
  if (code !== 0) throw new Error(`Orca gaf code ${code}, zie ${map}`);
  const cfg = JSON.parse(unzip(fs.readFileSync(path.join(map, 'basis.3mf')))['Metadata/project_settings.config']);
  if (cfg.printer_settings_id !== PROFIEL.machine || cfg.printable_area.at(2) !== `${BEDPLAAT}x${BEDPLAAT}`) throw new Error('profiel niet goed geladen');
  fs.writeFileSync(naar, JSON.stringify(cfg, null, 1));
  return cfg;
}
