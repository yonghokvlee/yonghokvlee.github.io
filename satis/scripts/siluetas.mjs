// Silueta de cada volcán según su relieve real. Uso: node scripts/siluetas.mjs <carpeta con los .hgt> <salida.ts>
// Relieve: SRTM (NASA y USGS, dominio público), copia de https://registry.opendata.aws/terrain-tiles/ (skadi/N14/N14W091.hgt.gz y N14W092.hgt.gz).
import { openSync, readSync, writeFileSync } from 'node:fs';
const [dir, sal] = process.argv.slice(2), N = 3601, abiertos = {};
const alt = (lat, lon) => { const w = Math.ceil(-lon), k = `N14W0${w}`, f = (abiertos[k] ??= openSync(`${dir}/${k}.hgt`)), b = Buffer.alloc(2); readSync(f, b, 0, 2, 2 * (Math.round((15 - lat) * 3600) * N + Math.round((lon + w) * 3600))); return b.readInt16BE(); };
// Cumbre aproximada, hacia dónde se mira (0 = norte, 90 = este), medio ancho y fondo en km.
const V = { len: [14.465, -90.743, 180, 7, 5], mat: [14.501, -90.876, 90, 6, 4], fis: [14.473, -90.88, 0, 5.5, 1.3], qui: [14.3815, -90.601, 0, 4.5, 3], bio: [14.583, -91.186, 180, 6.5, 4] };
const X = 178, Y = 66, SUELO = 226, o = {};
for (const [m, [la, lo, rumbo, medio, fondo]] of Object.entries(V)) {
  const r = rumbo * Math.PI / 180, kx = 111.32 * Math.cos(la * Math.PI / 180), linea = [];
  for (let d = -medio * 1.5; d <= medio * 1.5; d += 0.06) { let h = 0; for (let f = -fondo; f <= fondo; f += 0.04) h = Math.max(h, alt(la + (f * Math.cos(r) - d * Math.sin(r)) / 110.6, lo + (f * Math.sin(r) + d * Math.cos(r)) / kx)); linea.push([d, h]); }
  const cima = linea.reduce((a, b) => (b[1] > a[1] ? b : a)), dentro = linea.filter(([d]) => Math.abs(d - cima[0]) <= medio), piso = Math.min(...dentro.map((p) => p[1]));
  // Suaviza lo que no se vería y exagera la altura, como en cualquier dibujo de montaña.
  const pts = linea.map(([d], i) => { const c = linea.slice(Math.max(0, i - 1), i + 2); return [X + (d - cima[0]) / medio * 190, SUELO - (c.reduce((s, p) => s + p[1], 0) / c.length - piso) / (cima[1] - piso) * (SUELO - Y)]; }).filter(([x]) => x >= -62 && x <= 422);
  const simple = (p) => { if (p.length < 3) return p; const [a, b] = [p[0], p.at(-1)]; let k = 0, max = 0; p.forEach(([x, y], i) => { const e = Math.abs(y - (a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1))); if (e > max) { max = e; k = i; } }); return max < 0.9 ? [a, b] : [...simple(p.slice(0, k + 1)).slice(0, -1), ...simple(p.slice(k))]; };
  const q = simple(pts).map(([x, y]) => [+x.toFixed(1), +Math.min(y, 240).toFixed(1)]); o[m] = q; console.log(m, cima, piso, q.length, 'exagera', ((160 / (cima[1] - piso)) / (190 / medio / 1000)).toFixed(1));
}
writeFileSync(sal, `import type { Materia } from './data/tipos.ts';\n/** Contorno real de cada volcán (relieve SRTM de NASA y USGS), con la altura exagerada. Lo hace scripts/siluetas.mjs. */\nexport const SILUETAS: Record<Materia, string> = {\n${Object.entries(o).map(([m, q]) => `  ${m}: '${q.map((p) => p.join(' ')).join('L')}',`).join('\n')}\n};\n`);
