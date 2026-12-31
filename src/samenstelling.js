// Alle delen op hun plek in de bak: voor de botsingscontrole en de renders.
import * as sifon from './sifon.js';
import * as geiser from './geiser.js';
import * as bed from './bed.js';
import { kiembakje, kiemSpons, inBed } from './kiem.js';
import { CREST } from './params.js';
import { at } from './lib.js';

/** Lijst { naam, s } voor een kubus van 10/20/30 L en standpijp S/M/L, met het groeibed of het minibed. nieuw = met de stille kamer, de conische buizen en de demperkap (proef voor 2.2), en in het groeibed het kiembakje. */
export function samenstelling(liter = 10, maat = 'L', metGlas = false, welk = 'groot', nieuw = false) {
  const uit = [], { sifon: SIFON, geiser: GEISER } = bed.BEDDEN[welk];
  const D = sifon.delen();
  uit.push({ naam: welk === 'mini' ? 'Minibed' : 'Groeibed', s: bed.bed(welk) });
  uit.push({ naam: 'Standpijp' + maat, s: at(sifon.standpijp(CREST[maat]), SIFON) });
  uit.push({ naam: 'Kapje', s: at(sifon.kapje(), SIFON, CREST[maat]) });
  uit.push({ naam: 'Klok', s: at(D.Klok.s, SIFON) });
  for (const [naam, d] of Object.entries(geiser.delen()))
    (nieuw ? d.nieuw ?? (d.oud ? () => [] : d.mont) : d.mont)(liter).forEach((s, i, a) => uit.push({ naam: naam + (a.length > 1 ? i + 1 : ''), s: at(s, GEISER) }));
  if (nieuw && welk === 'groot') uit.push({ naam: 'Kiembakje', s: inBed(kiembakje(maat)) }, { naam: 'Spons', s: inBed(kiemSpons(maat)) });
  if (metGlas) uit.push({ naam: 'Glas', s: bed.glas(liter) });
  return uit;
}
