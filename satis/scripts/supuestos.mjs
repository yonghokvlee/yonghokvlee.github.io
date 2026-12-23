// ¿Las conclusiones dependen de mis supuestos? Repite la simulación moviendo cada uno. Uso: node scripts/supuestos.mjs [suertes por caso]
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const N = Number(process.argv[2] ?? 3), CASOS = { base: {}, 'olvida el doble de rápido': { olvido: 0.5 }, 'olvida la mitad': { olvido: 2 }, 'no mejora por tema': { aprende: 0 }, 'mejora el doble por tema': { aprende: 2 }, 'abre la mitad de días': { ganas: 0.5 }, 'tarda 50 % más': { lento: 1.5 }, 'todo en contra': { olvido: 0.5, aprende: 0, ganas: 0.5, lento: 1.5 } };
const cola = Object.entries(CASOS).flatMap(([n, s]) => Array.from({ length: N }, (_, i) => ({ n, s, i }))), res = {};
await Promise.all(Array.from({ length: 4 }, async () => { for (let t; (t = cola.shift());) { const { stdout } = await promisify(execFile)('node', ['scripts/simular.mjs', '--json'], { env: { ...process.env, NODE_NO_WARNINGS: '1', SUPUESTOS: JSON.stringify(t.s), SEMILLA: String(200 + t.i * 10) }, maxBuffer: 1e8 }); (res[t.n] ??= []).push(JSON.parse(stdout)); } }));
console.log('supuesto | minutos | aciertos | nota día 30: app / al azar | gana en (de 34) | días pasados de tiempo | criterios que no cumple');
for (const n of Object.keys(CASOS)) { const l = res[n], p = (k) => l.reduce((a, x) => a + x.resumen[k], 0) / l.length, f = [...new Set(l.flatMap((x) => Object.entries(x.f).filter(([, v]) => v.length).map(([k, v]) => `${k} (${v[0]})`)))];
  console.log(`${n} | ${p('min').toFixed(1)} | ${(100 * p('acierto')).toFixed(0)}% | ${p('n30').toFixed(1)} / ${p('azar30').toFixed(1)} | ${p('gana').toFixed(0)} | ${(100 * p('largos')).toFixed(0)}% | ${f.slice(0, 3).join('; ') || 'ninguno'}`); }
