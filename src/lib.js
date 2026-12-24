// Hulplaag boven Manifold: dezelfde bouwstenen als in de oude FreeCAD-scripts, maar dan zonder FreeCAD.
import Module from '../vendor/manifold/manifold.js';
import { SEG } from './params.js';

const wasm = await Module();
wasm.setup();
export const { Manifold, CrossSection } = wasm;
export const rad = (d) => d * Math.PI / 180;
export const SQ2 = Math.SQRT2;

// ---------------------------------------------------------------- basisvormen
export const cyl = (r, h, z = 0, x = 0, y = 0, n = SEG) => Manifold.cylinder(h, r, r, n).translate([x, y, z]);
export const cone = (r1, r2, h, z = 0, x = 0, y = 0, n = SEG) => Manifold.cylinder(h, r1, r2, n).translate([x, y, z]);
export const tube = (ro, ri, h, z = 0, x = 0, y = 0) => cyl(ro, h, z, x, y).subtract(cyl(ri, h + 2, z - 1, x, y));
export const box = (x0, y0, z0, x1, y1, z1) => Manifold.cube([x1 - x0, y1 - y0, z1 - z0]).translate([x0, y0, z0]);
export const union = (...a) => Manifold.union(a.flat());
export const diff = (a, ...b) => Manifold.difference([a, ...b.flat()]);
export const common = (...a) => Manifold.intersection(a.flat());
export const hull = (...a) => Manifold.hull(a.flat());

const ccw = (p) => {
  let s = 0;
  for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, d] = p[(i + 1) % p.length]; s += a * d - c * b; }
  return s < 0 ? [...p].reverse() : p;
};
export const poly2 = (pts) => new CrossSection([ccw(pts)]);

/** Profiel [[r,z],...] wentelen om de z-as, van hoek a0 over span graden. */
export function revolve(rz, a0 = 0, span = 360, n = SEG) {
  return poly2(rz).revolve(n, span).rotate([0, 0, a0]);
}
/** Polygoon [[x,y],...] recht omhoog van z0 naar z1. */
export const prism = (pts, z0, z1) => poly2(pts).extrude(z1 - z0).translate([0, 0, z0]);
/** Polygoon [[r,z],...] in het XZ-vlak, dikte t rond y = 0, daarna over hoek a gedraaid (ribben, vinnen, haken). */
export const fin = (rz, t, a = 0) => poly2(rz).extrude(t).rotate([90, 0, 0]).translate([0, t / 2, 0]).rotate([0, 0, a]);
/** Regelmatige n-hoek op sleutelwijdte; vlak naar +x. */
export const ngon = (n, af) => {
  const rc = af / 2 / Math.cos(Math.PI / n);
  return Array.from({ length: n }, (_, i) => [rc * Math.cos(Math.PI / n * (2 * i + 1)), rc * Math.sin(Math.PI / n * (2 * i + 1))]);
};
/** n-hoekig blok met 45 gr-afschuiningen: cb onder, ct boven. */
export function ngonBlock(n, af, z0, z1, cb = 0, ct = 0) {
  const s = (d, z) => prism(ngon(n, af - 2 * d), z, z + 0.001);
  const parts = [s(cb, z0), s(ct, z1 - 0.001)];
  if (cb > 0) parts.push(s(0, z0 + cb));
  if (ct > 0) parts.push(s(0, z1 - ct - 0.001));
  return hull(parts);
}
export const polar = (s, n, a0 = 0) => Array.from({ length: n }, (_, i) => s.rotate([0, 0, a0 + i * 360 / n]));
export const at = (s, [x, y], z = 0) => s.translate([x, y, z]);

// ---------------------------------------------------------------- letters: eigen hoekig lijnfont (raster 4 x 6)
const F = {
  A: ['0,0 0,4 1,6 3,6 4,4 4,0', '0,2 4,2'], B: ['0,0 0,6 3,6 4,5 4,4 3,3 0,3', '3,3 4,2 4,1 3,0 0,0'],
  C: ['4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1'], D: ['0,0 0,6 3,6 4,5 4,1 3,0 0,0'], E: ['4,6 0,6 0,0 4,0', '0,3 3,3'],
  F: ['4,6 0,6 0,0', '0,3 3,3'], G: ['4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,3 2.4,3'], H: ['0,0 0,6', '4,0 4,6', '0,3 4,3'],
  I: ['2,0 2,6'], J: ['4,6 4,1 3,0 1,0 0,1'], K: ['0,0 0,6', '4,6 1,3 4,0', '0,3 1,3'], L: ['0,6 0,0 4,0'],
  M: ['0,0 0,6 2,3.4 4,6 4,0'], N: ['0,0 0,6 4,0 4,6'], O: ['1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0'],
  P: ['0,0 0,6 3,6 4,5 4,4 3,3 0,3'], R: ['0,0 0,6 3,6 4,5 4,4 3,3 0,3', '2,3 4,0'],
  S: ['4,5 3,6 1,6 0,5 0,4 1,3 3,3 4,2 4,1 3,0 1,0 0,1'], T: ['0,6 4,6', '2,6 2,0'], U: ['0,6 0,1 1,0 3,0 4,1 4,6'],
  V: ['0,6 2,0 4,6'], W: ['0,6 1,0 2,3 3,0 4,6'], X: ['0,0 4,6', '0,6 4,0'], Y: ['0,6 2,3 4,6', '2,3 2,0'], Z: ['0,6 4,6 0,0 4,0'],
  0: ['1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0'], 1: ['0.8,4.6 2,6 2,0', '0.8,0 3.2,0'], 2: ['0,5 1,6 3,6 4,5 4,4 0,0 4,0'],
  3: ['0,5 1,6 3,6 4,5 4,4 3,3 4,2 4,1 3,0 1,0 0,1', '3,3 1.6,3'], 4: ['3,0 3,6 0,2 4,2'], 5: ['4,6 0,6 0,3.4 3,3.4 4,2.4 4,1 3,0 1,0 0,1'],
  6: ['4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2.4 3,3.4 0,3.4'], 7: ['0,6 4,6 1.6,0'],
  8: ['1,3 0,4 0,5 1,6 3,6 4,5 4,4 3,3 1,3 0,2 0,1 1,0 3,0 4,1 4,2 3,3'], 9: ['0,1 1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,3.6 1,2.6 4,2.6'],
  '-': ['0.6,3 3.4,3'], '.': ['1.8,0 2.2,0'], '>': ['0,3 4,3', '2,5 4,3 2,1'], '<': ['4,3 0,3', '2,5 0,3 2,1'], ' ': [],
};
/** Tekst als 2D-vorm, gecentreerd; h = letterhoogte, sw = lijndikte (>= 0,8 voor een 0,4-nozzle). */
export function text2(s, h, sw = Math.max(0.8, h * 0.17)) {
  const u = (h - sw) / 6, stap = 4 * u + sw + Math.max(0.7, h * 0.18);
  const dot = (x, y) => { const c = sw / 2, k = c * 0.414; return [[x - c, y - k], [x - k, y - c], [x + k, y - c], [x + c, y - k], [x + c, y + k], [x + k, y + c], [x - k, y + c], [x - c, y + k]]; };
  const segs = [];
  [...s].forEach((ch, i) => (F[ch] ?? []).forEach((pl) => {
    const p = pl.split(' ').map((q) => q.split(',').map(Number)).map(([x, y]) => [i * stap + x * u, y * u]);
    for (let j = 0; j + 1 < p.length; j++) segs.push(CrossSection.hull([poly2(dot(...p[j])), poly2(dot(...p[j + 1]))]));
  }));
  const breed = (s.length - 1) * stap + 4 * u;
  return CrossSection.union(segs).translate([-breed / 2, -3 * u]);
}
/** Snijvorm voor een gravure in een bovenvlak op hoogte z. */
export const textTop = (s, h, z, x = 0, y = 0, rot = 0, d = 0.6) =>
  text2(s, h).extrude(d + 1).rotate([0, 0, rot]).translate([x, y, z - d]);
/** Snijvorm voor een gravure in een vlakke zijkant op afstand r van de as, normaal onder hoek a; vert = van onder naar boven lezen. */
export const textSide = (s, h, r, z, a, d = 0.6, vert = false) =>
  text2(s, h).extrude(d + 1).rotate([0, 0, vert ? 90 : 0]).rotate([90, 0, 0]).rotate([0, 0, 90]).translate([r - d, 0, z]).rotate([0, 0, a]);
/** Idem op een cilinder, letter voor letter om de as gebogen. */
export function textCyl(s, h, r, z, a, d = 0.6) {
  const stap = 4 * (h - Math.max(0.8, h * 0.17)) / 6 + Math.max(0.8, h * 0.17) + Math.max(0.7, h * 0.18);
  const da = stap / r * 180 / Math.PI;
  return union([...s].filter((c) => c !== ' ').length ? [...s].flatMap((c, i) => c === ' ' ? [] : [textSide(c, h, r, z, a + (i - (s.length - 1) / 2) * da, d)]) : []);
}

// ---------------------------------------------------------------- printstand en mesh
/** Zet een deel in printstand: om = ondersteboven; onderkant op z = 0, midden op (0,0). */
export function printstand(s, om = false) {
  let p = om ? s.rotate([180, 0, 0]) : s;
  const b = p.boundingBox();
  return p.translate([-(b.min[0] + b.max[0]) / 2, -(b.min[1] + b.max[1]) / 2, -b.min[2]]);
}
export function meshOf(s) {
  const m = s.getMesh(), np = m.numProp, n = m.vertProperties.length / np;
  const v = new Float64Array(n * 3);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) v[3 * i + k] = m.vertProperties[np * i + k];
  return { v, t: m.triVerts };
}
/** Oppervlak (mm2) dat steiler dan grens naar beneden wijst en niet op het printbed ligt, met zwaartepunten per plek. */
export function overhang(s, grens = 46) {
  const { v, t } = meshOf(s), c = -Math.sin(rad(90 - (90 - grens))), uit = [];
  let som = 0;
  for (let i = 0; i < t.length; i += 3) {
    const p = [0, 1, 2].map((k) => [v[3 * t[i + k]], v[3 * t[i + k] + 1], v[3 * t[i + k] + 2]]);
    const a = p[1].map((q, k) => q - p[0][k]), b = p[2].map((q, k) => q - p[0][k]);
    const nx = a[1] * b[2] - a[2] * b[1], ny = a[2] * b[0] - a[0] * b[2], nz = a[0] * b[1] - a[1] * b[0], l = Math.hypot(nx, ny, nz);
    if (l < 1e-9 || Math.max(p[0][2], p[1][2], p[2][2]) < 0.05) continue;
    if (nz / l < c) { som += l / 2; uit.push([l / 2, ...[0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3)]); }
  }
  uit.sort((x, y) => y[0] - x[0]);
  return { mm2: som, plekken: uit.slice(0, 8).map((q) => q.map((w) => +w.toFixed(1))) };
}
export const maat = (s) => { const b = s.boundingBox(); return [0, 1, 2].map((k) => b.max[k] - b.min[k]); };
