// Zet alles voor ketten.nl/pico-2 in de map public/pico-2 van de site: de kijker, de changelog en de beelden daarbij.
// node src/site.js <pad-naar-de-site>/public/pico-2     (na build.js, want de kijker leest de platen uit de 3MF's)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const doel = process.argv[2] && path.resolve(process.argv[2]);
if (!doel || !fs.existsSync(path.join(doel, 'index.html'))) throw new Error('Geef de map public/pico-2 van de site op.');

execFileSync(process.execPath, [path.join(ROOT, 'src/kijker.js'), path.join(doel, 'index.html')], { stdio: 'inherit' });

// GitHub leest de beelden naast het bestand, de site vanaf /pico-2
const beelden = [];
const md = fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8').replace(/\r\n/g, '\n')
  .replace(/\]\((renders\/[^)]+)\)/g, (_, bron) => { beelden.push(bron); return `](/pico-2/${path.posix.basename(bron)})`; });
fs.writeFileSync(path.join(doel, 'ontwikkeling.md'), md);
for (const b of beelden) fs.copyFileSync(path.join(ROOT, b), path.join(doel, path.posix.basename(b)));
console.log(`geschreven ontwikkeling.md met ${beelden.length} beelden`);
