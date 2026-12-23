// Escoge el mejor reparto de cada nivel y lo deja en src/data/semillas.ts, para que el teléfono no tenga que buscar.
// Uso: node scripts/semillas.mjs   Hay que correrlo otra vez si cambian los moldes o las reglas de src/logic/subir.ts.
import { writeFileSync } from 'node:fs';
import { conSemilla } from '../src/logic/reto.ts';
import { aciegas, CIFRAS, nivelDe, voraz } from '../src/logic/subir.ts';

const HAY = { n: 200, d: 400, x: 400 }, r = {}, solo = process.argv[2];
for (const [t, cuantos] of Object.entries(HAY)) if (!solo || solo === t) r[t] = Array.from({ length: cuantos }, (_, k) => {
  let par = '03';
  nivelDe(`${t}${k}`, (gana, armar, vale) => {
    let mejor = null, d = -99;
    for (let s = 0; s < CIFRAS.length && !(mejor && s >= (gana < 0.2 ? 91 : 26)); s++) {
      const n = armar(s); if (!vale(n)) continue;
      // Que cueste lo que debe y que se puedan ir varias juntas.
      const a = aciegas(n, conSemilla(s + k), 30), q = Math.min(3, a.media) * 0.12 + (a.cadena >= 3 ? 0.3 : 0) - 4 * Math.abs(a.gana - gana) + (gana <= 0.35 === voraz(n) ? 0 : gana < 0.2 && a.gana < 0.36 ? 1.4 : 0.5);
      if (q > d) { d = q; mejor = { ...n, mejor: Math.max(1, Math.min(t === 'n' && (k < 4 || k % 2 === 0) ? 3 : 4, a.cadena)) }; par = CIFRAS[s] + mejor.mejor; }
    }
    return mejor;
  }); return par;
}).join('');
if (solo) writeFileSync(`.cache/semillas-${solo}.txt`, r[solo]);
else writeFileSync('src/data/semillas.ts', `/** Hecho por scripts/semillas.mjs: por nivel, qué reparto usar y cuántas camionetas pueden salir juntas. */\nexport const SEMILLAS = { n: '${r.n}', d: '${r.d}', x: '${r.x}' };\n`);
