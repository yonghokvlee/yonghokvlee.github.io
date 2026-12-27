// ¿En qué momentos del día la app no le gana al papel? 12 momentos de una tienda, antes y después de la ronda 27.
// Veces por día y segundos son supuestos (tocar 1.1 s, leer 1.5 s, sumar una hoja 2 s por renglón). Sirve para comparar, no para predecir.
// [momento, veces/día, papel, antes, después] en segundos; null = no se puede saber.
const M = [
  ['Apuntar un fiado', 8, 11.5, 8.9, 8.9], ['Apuntar un pago', 2, 11.5, 8.9, 8.9],
  ['Un cliente pregunta cuánto debe', 3, 20, 7, 5], ['¿Le fío más? Saber en cuántos días paga', 2, null, null, 0],
  ['¿Cuánto llevo fiado hoy?', 2, 24, null, 1.5], ['Revisar o corregir lo de hoy', 1, 10, 9, 4],
  ['A quién le toca pagar hoy', .7, 40, 1.5, 1.5], ['Escribir un cobro sin pena', .7, 60, 6, 6],
  ['Que alguien más apunte sin ver las cuentas', 1, null, null, 9], ['Cerrar el día', .7, 45, 5, 5],
  ['¿Voy mejor o peor que hace un mes?', .3, null, null, 3], ['Perder el cuaderno y recuperarlo', .01, null, 60, 60]];
const gana = (a, p) => a !== null && (p === null || a < p * .9), n = i => M.filter(m => gana(m[i], m[2])).length;
const abre = i => M.reduce((s, m) => s + (m[i] === null ? 0 : m[1]), 0);
console.log(JSON.stringify({ momentos: M.length, gana_antes: n(3), gana_despues: n(4), sin_ventaja_antes: M.filter(m => !gana(m[3], m[2])).map(m => m[0]), sin_ventaja_despues: M.filter(m => !gana(m[4], m[2])).map(m => m[0]), usos_por_dia_antes: +abre(3).toFixed(1), usos_por_dia_despues: +abre(4).toFixed(1), seg_por_dia_antes: Math.round(M.reduce((s, m) => s + m[1] * (m[3] ?? 0), 0)), seg_por_dia_despues: Math.round(M.reduce((s, m) => s + m[1] * m[4], 0)) }, null, 1));
