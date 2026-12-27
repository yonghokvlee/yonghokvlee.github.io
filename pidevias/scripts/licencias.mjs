// Copia el texto completo de cada licencia a licencias/ y hace src/data/licencias.ts para leerlas en la app. Uso: node scripts/licencias.mjs
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const deps = Object.keys(JSON.parse(readFileSync('package.json', 'utf8')).dependencies), otras = ['@tabler/icons', '@mapbox/maki', '@rapideditor/temaki'], lista = [], faltan = [];
// Expo guarda una sola licencia para todos sus paquetes.
const paquetes = [...new Set([...deps, ...otras].map((d) => (/^(expo|@expo\/)/.test(d) ? 'expo' : d)))];
mkdirSync('licencias', { recursive: true });
for (const p of paquetes) {
  const dir = `node_modules/${p}`, fs = existsSync(dir) ? readdirSync(dir).filter((f) => /^licen[sc]e/i.test(f)) : [];
  const f = p.includes('overpass') ? fs.find((x) => /font/i.test(x)) : fs[0]; if (!f) { faltan.push(p); continue; }
  const texto = readFileSync(`${dir}/${f}`, 'utf8').replace(/\r/g, '').trim(); writeFileSync(`licencias/${p.replace(/^@/, '').replace(/\//g, '-')}.txt`, `${texto}\n`);
  lista.push([p.includes('overpass') ? 'Overpass' : p, texto]);
}
// Muchas son la misma licencia MIT: en la app va una sola vez el texto, debajo de los nombres y los avisos de cada una.
const grupos = new Map();
for (const [p, x] of lista) { const aviso = x.split('\n').filter((l) => /^\s*copyright (\(c\)|\d{4})/i.test(l)).map((l) => l.trim()).join('\n'), cuerpo = x.split('\n').filter((l) => !/^\s*copyright \(c\)|^\s*(the )?mit license( \(mit\))?$/i.test(l)).join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 ').replace(/ +/g, ' ').replace(/\n{2,}/g, '\n\n').trim(); const k = cuerpo.replace(/\W/g, '').toLowerCase(), g = grupos.get(k) ?? { de: [], cuerpo }; g.de.push([p, aviso]); grupos.set(k, g); }
writeFileSync('src/data/licencias.ts', `// Generado por scripts/licencias.mjs\nexport const LICENCIAS: { de: [string, string][]; cuerpo: string }[] = ${JSON.stringify([...grupos.values()], null, 1)};\n`);
console.log(`${lista.length} licencias, ${grupos.size} textos distintos`); if (faltan.length) { console.log('SIN LICENCIA:', faltan.join(', ')); process.exit(1); }
