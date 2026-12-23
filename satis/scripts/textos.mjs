// Todo texto que pasa por tr() tiene que estar en inglés y coreano.
import { readdirSync, readFileSync } from 'node:fs';
import { EN, KO } from '../src/data/idiomas.ts';
import { CARRERAS, MATERIAS } from '../src/data/materias.ts';
import { FRASES, RACHA } from '../src/logic/avisos.ts';
export function faltan() {
  const fs = ['App.tsx', ...readdirSync('src', { recursive: true }).filter((f) => /\.tsx?$/.test(f) && !f.includes('data/')).map((f) => `src/${f}`)], k = new Set([...FRASES.flat(), ...RACHA, ...CARRERAS.map(([n]) => n), ...Object.values(MATERIAS).flatMap((m) => [m.nombre, m.volcan, ...m.temas])]);
  for (const f of fs) for (const m of readFileSync(f, 'utf8').matchAll(/\btr\(((?:[^()]|\([^()]*\))*)\)/g)) for (const s of m[1].split(', {')[0].matchAll(/'((?:[^'\\]|\\.)*)'/g)) if (!/^\d/.test(s[1]) || s[1].includes(' ')) k.add(s[1].replaceAll('\\n', '\n'));
  return [...k].filter((x) => x && (!EN[x] || !KO[x]));
}
if (process.argv[1].endsWith('textos.mjs')) console.log(faltan());
