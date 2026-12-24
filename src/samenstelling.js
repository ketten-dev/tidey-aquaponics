// Alle delen op hun plek in de bak: voor de botsingscontrole en de renders.
import * as sifon from './sifon.js';
import * as geiser from './geiser.js';
import * as bed from './bed.js';
import { SIFON, GEISER, CREST } from './params.js';
import { at } from './lib.js';

/** Lijst { naam, s } voor een kubus van 10/20/30 L en standpijp S/M/L. */
export function samenstelling(liter = 10, maat = 'L', metGlas = false) {
  const uit = [];
  const D = sifon.delen();
  uit.push({ naam: 'Groeibed', s: bed.groeibed() });
  uit.push({ naam: 'Standpijp' + maat, s: at(sifon.standpijp(CREST[maat]), SIFON) });
  uit.push({ naam: 'Kapje', s: at(sifon.kapje(), SIFON, CREST[maat]) });
  uit.push({ naam: 'Klok', s: at(D.Klok.s, SIFON) });
  for (const [naam, d] of Object.entries(geiser.delen()))
    d.mont(liter).forEach((s, i, a) => uit.push({ naam: naam + (a.length > 1 ? i + 1 : ''), s: at(s, GEISER) }));
  if (metGlas) uit.push({ naam: 'Glas', s: bed.glas(liter) });
  return uit;
}
