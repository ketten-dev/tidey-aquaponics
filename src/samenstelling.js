// Alle delen op hun plek in de bak: voor de botsingscontrole en de renders.
import * as sifon from './sifon.js';
import * as geiser from './geiser.js';
import * as bed from './bed.js';
import { kiembakje, kiemSpons, inBed, opGlas } from './kiem.js';
import { CREST } from './params.js';
import { at } from './lib.js';

/** Kiembakje met spons aan de rand van het groeibed, of (met liter) over de rechterruit van die bak. */
export function kiemDelen(maat, liter = null) {
  const zet = liter ? (s) => opGlas(s, bed.glas(liter).boundingBox().max[0], liter > 10 ? 110 : 90) : (s) => inBed(s);
  return [{ naam: 'Kiembakje' + maat, s: zet(kiembakje(maat)) }, { naam: 'Spons', s: zet(kiemSpons(maat)) }];
}
/** Lijst { naam, s } voor een kubus van 10/20/30 L en standpijp S/M/L, met het groeibed of het minibed. kiem = maat van een kiembakje aan de rand van het groeibed. */
export function samenstelling(liter = 10, maat = 'L', metGlas = false, welk = 'groot', kiem = null) {
  const uit = [], { sifon: SIFON, geiser: GEISER } = bed.BEDDEN[welk];
  const D = sifon.delen();
  uit.push({ naam: welk === 'mini' ? 'Minibed' : 'Groeibed', s: bed.bed(welk) });
  uit.push({ naam: 'Standpijp' + maat, s: at(sifon.standpijp(CREST[maat]), SIFON) });
  uit.push({ naam: 'Kapje', s: at(sifon.kapje(), SIFON, CREST[maat]) });
  uit.push({ naam: 'Klok', s: at(D.Klok.s, SIFON) });
  for (const [naam, d] of Object.entries(geiser.delen())) d.mont(liter).forEach((s, i, a) => uit.push({ naam: naam + (a.length > 1 ? i + 1 : ''), s: at(s, GEISER) }));
  if (kiem && welk === 'groot') uit.push(...kiemDelen(kiem));
  if (metGlas) uit.push({ naam: 'Glas', s: bed.glas(liter) });
  return uit;
}
