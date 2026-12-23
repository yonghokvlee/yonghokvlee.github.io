// Comprueba 20,000 cruces inventados con una segunda versión de las reglas, escrita aparte. Uso: npm run horapico
import { inventar } from '../src/horapico.ts';
import { azar } from '../src/motor.ts';
const V = ['S', 'O', 'N', 'E'], derecha = { S: 'E', E: 'N', N: 'O', O: 'S' }, frente = { S: 'N', N: 'S', E: 'O', O: 'E' }, izquierda = { S: 'O', O: 'N', N: 'E', E: 'S' }, r = azar(9), tipos = {}; let mal = 0;
/** ¿Tiene `v` que esperar a `w`? */
function espera(e, v, w) {
  if (w.k === 'ambulancia') return true; if (v.k === 'ambulancia') return false;
  if (e.glorieta) return w.de === izquierda[v.de] && w.id === 'B';
  const p = (x) => e.postes?.find((y) => y.b === x.de)?.s, rango = { alto: 0, ceda: 0, rojo: 0, rojoInt: 0, amarilloInt: 1, verde: 1, undefined: 1 }, a = rango[p(v)], b = rango[p(w)]; if (a !== b) return a < b;
  if (e.tierra) { const t = (x) => (e.tierra === 'NS') === (x.de === 'N' || x.de === 'S'); if (t(v) !== t(w)) return t(v); }
  if (w.de === frente[v.de]) return v.a === izquierda[v.de] && w.a !== izquierda[w.de];
  return w.de === derecha[v.de];
}
for (let k = 0; k < 20000; k++) {
  const x = inventar(k % 30, r), e = x.escena; tipos[x.tipo] = (tipos[x.tipo] ?? 0) + 1;
  let faltan = [...e.autos]; const sale = [];
  while (faltan.length) { const libres = faltan.filter((v) => !faltan.some((w) => w !== v && espera(e, v, w))); if (libres.length !== 1) break; sale.push(libres[0].id); faltan = faltan.filter((v) => v !== libres[0]); }
  if (sale.join() !== x.orden.join() || new Set(e.autos.map((v) => v.de)).size !== e.autos.length || !V.includes(e.autos[0].de)) { if (mal++ < 5) console.log('MAL', x.tipo, JSON.stringify(e), x.orden, sale); }
}
console.log(tipos, `mal: ${mal}`); process.exit(mal ? 1 : 0);
