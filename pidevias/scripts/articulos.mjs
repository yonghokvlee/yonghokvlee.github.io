// Saca del PDF oficial (Ley de Tránsito y su Reglamento, Departamento de Tránsito) el texto de los artículos del Reglamento que citan las preguntas.
// Uso: node --no-warnings scripts/articulos.mjs <ley.pdf>  → escribe src/data/articulos.ts. Necesita pdftotext (poppler).
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { APARTE, ITEMS } from '../src/motor.ts';
const usados = new Set([...ITEMS, ...APARTE].map((i) => i.a).filter((a) => a[0] === 'R'));
const crudo = execFileSync('pdftotext', ['-layout', '-nopgbrk', '-f', '28', '-l', '103', process.argv[2], '-'], { maxBuffer: 1e8 }).toString();
const texto = crudo
  .replace(/\n+\s*\d+\s*(?=\n)/g, '') // números de página
  .replace(/\n\s*(?=(?:[a-zñ]|\d{1,2}|[ivx]+)[).] )/g, '¶') // cada inciso en su línea
  .replace(/-\n\s*(?=[a-záéíóú])/g, '').replace(/\s+/g, ' ').replace(/ ?¶ ?/g, '\n');
const partes = {}, marcas = [...texto.matchAll(/ART[IÍ]CULO\.? ?(\d+)(?: (BIS|TER|QUARTER))?/g)];
marcas.forEach((m, j) => { const k = m[1] + (m[2] ?? ''), c = texto.slice(m.index, marcas[j + 1]?.index); if (c.length > (partes[k]?.length ?? 0)) partes[k] = c; });
// R7 son definiciones (muy largo) y R23 trae un cuadro que no sale completo: esos no se muestran.
const limpio = (c = '') => c.split(/\s(?:CAP[IÍ]TULO|T[IÍ]TULO [IVX]|SECCI[OÓ]N [IVX])/)[0]
  .replace(/\s?\d{0,2} ?(?:Reformad|Adicionad)[oa] por (?:el )?Artículo[^.]*?Número ?[\d-]+\.?/g, '') // notas al pie metidas en el texto
  .replace(/^ART[IÍ]CULO\.? ?\d+(?: \w+)?\.? ?/, '').replace(/^[^a-záéíóúñ]*?(?:[.:]\s?)(?=[A-ZÁÉÍÓÚ¿][a-záéíóú]|[A-Z] )/, '')
  .replace(/^Retroceso\. /, '').replace(/^MULTAS DE MAYOR CUANTIA:\d* /, '').replace('completainmovilización', 'completa inmovilización').replace(/\n(?=y\. )/g, ' ').replace(/["”]?\s?\d{0,2}["”]?\s*$/, '').trim();
const sale = Object.fromEntries([...usados].sort((a, b) => a.slice(1) - b.slice(1)).map((a) => { const n = a.slice(1); return [a, n === '48' ? `${limpio(partes[48])}\n${limpio(partes['48TER'])}` : limpio(partes[n])]; }).filter(([a, t]) => !['R7', 'R23'].includes(a) && t.length > 20));
writeFileSync(new URL('../src/data/articulos.ts', import.meta.url), `// Hecho por scripts/articulos.mjs: texto del Reglamento de Tránsito, Acuerdo Gubernativo 273-98 y sus reformas. No se edita a mano.\nexport const ARTICULOS: Record<string, string> = ${JSON.stringify(sale, null, 1)};\n`);
console.log(Object.keys(sale).length, 'artículos; sin texto:', [...usados].filter((a) => !sale[a]).join(' '));
