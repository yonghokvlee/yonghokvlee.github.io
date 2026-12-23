// Junta el texto completo de las licencias de todo lo que viaja dentro de la app.
// Uso: npx expo export -p web --source-maps --output-dir A; lo mismo con android en B; node scripts/licencias.mjs A B
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const mapas = process.argv.slice(2).flatMap((d) => readdirSync(d, { recursive: true }).filter((f) => f.endsWith('.map')).map((f) => join(d, f)));
if (!mapas.length) throw new Error('Faltan las carpetas exportadas con --source-maps');
const nombres = new Set(['@rapideditor/temaki', '@mapbox/maki']); // los dibujos se copiaron a src/figuras.ts
for (const f of mapas) {
  const m = JSON.parse(readFileSync(f, 'utf8'));
  for (const s of (m.sections ?? [{ map: m }]).flatMap((x) => x.map.sources)) { const r = /.*node_modules\/((?:@[^/]+\/)?[^/]+)\//.exec(s); if (r) nombres.add(r[1]); }
}
// El texto oficial de Apache 2.0 viene con TypeScript; lo usan las bibliotecas nativas de Android.
const apache = readFileSync('node_modules/typescript/LICENSE.txt', 'utf8');
const MIT = 'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.';
const grupos = new Map(), sin = [];
const suma = (texto, n) => { const k = texto.replace(/\r/g, '').trim(), c = k.replace(/\s+/g, ' '); const g = grupos.get(c) ?? { de: [], texto: k }; g.de.push(n); grupos.set(c, g); };
for (const n of [...nombres].sort()) {
  const d = `node_modules/${n}`; if (!existsSync(`${d}/package.json`)) { sin.push(n); continue; }
  const p = JSON.parse(readFileSync(`${d}/package.json`, 'utf8')), ls = readdirSync(d).filter((f) => /^(licen[sc]e|copying|notice)/i.test(f));
  if (!ls.length && /^@react-native\/|^metro-runtime$/.test(n)) { suma(readFileSync('node_modules/react-native/LICENSE', 'utf8'), `${n} ${p.version}`); continue; } // mismo dueño y misma licencia
  for (const f of ls) suma(readFileSync(`${d}/${f}`, 'utf8'), /font/i.test(f) ? 'Archivo (Omnibus-Type)' : `${n} ${p.version}`);
  if (!ls.length) { if (p.license !== 'MIT') { sin.push(`${n} (${p.license})`); continue; } const a = p.author?.name ?? p.author ?? p.repository?.url ?? n; suma(`MIT License\n\nCopyright (c) ${String(a).replace(/\s*<[^>]*>/, '')}\n\n${MIT}`, `${n} ${p.version}`); }
}
suma(readFileSync('node_modules/react-native/LICENSE', 'utf8'), 'Hermes, Yoga, Fresco (Android)');
suma(apache, 'AndroidX, Kotlin, OkHttp, Okio (Android)');
if (sin.length) { console.error('SIN LICENCIA:', sin.join(', ')); process.exitCode = 1; }
const orden = (g) => (g.de.some((x) => /Archivo|temaki|maki/.test(x)) ? 0 : 1), todo = [...grupos.values()].sort((a, b) => orden(a) - orden(b) || a.de[0].localeCompare(b.de[0]));
writeFileSync('src/licencias.json', JSON.stringify(todo));
writeFileSync('LICENCIAS.txt', `Licencias de terceros incluidos en la app. Generado con scripts/licencias.mjs.\n\n${todo.map((g) => `${'='.repeat(72)}\n${g.de.join('\n')}\n${'='.repeat(72)}\n\n${g.texto}\n`).join('\n')}`);
console.log(nombres.size, 'paquetes,', todo.length, 'textos,', JSON.stringify(todo).length, 'letras');
