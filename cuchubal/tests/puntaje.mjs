// 매력지수와 중독성. Fijado ANTES de mejorar la app; no cambiar para que suba la nota.
// Mide cosas reales de la pantalla y las pasa por supuestos de conducta. No dice si a gente real le gusta.
const c01 = x => Math.max(0, Math.min(1, x));
/** o = lo medido al usar la app; p = organizador. Cada parte va de 0 a 1. */
export function partes(p, o) {
  return {
    claridad: c01(.5 * o.vePrimero + .5 * c01(1 - (o.palabrasInicio - 40) / 80)), // ve el resultado antes de escribir; pocas palabras
    rapidez: c01(.5 * c01(1 - (o.toquesPrimera - 6) / p.pac) + .5 * c01(1 - (o.toquesVisita - 3) / 9)),
    orgullo: c01(o.imagenesConLogro / Math.max(1, o.turnos)), // turnos en que el grupo recibió una imagen que celebra algo logrado
    confianza: (o.dicePagos + o.diceTurnos + o.noTocaDinero + o.noSenala) / 4, // cuántos pagaron; orden completo de turnos enviado; no toca dinero; no nombra a quien falta
  };
}
export function atractivo(p, o, gustos) { const s = partes(p, o), k = Object.keys(s); let t = 0; for (const x of k) t += s[x] * (gustos[p.gusto] === x ? .4 : .2); return 100 * t; }
/** Vida simulada: ¿vuelve en cada día de cobro? No premia abrirla sin necesidad. */
export function vida(p, o, atr, R) {
  if (R() > c01(1.25 - o.toquesPrimera / (2 * p.pac))) return { abre: 0, termina: 0, repite: 0 }; // se rinde al crear
  const aviso = R() < (o.ofreceAviso ? .6 : .1); let hab = 0, opened = 0, miss = 0, done = 1;
  for (let i = 0; i < p.n; i++) {
    if (R() < c01((aviso ? .92 : p.mem) + hab)) { opened++; miss = 0; hab = Math.min(.15, hab + .03 * atr / 100); if (R() < c01((o.toquesVisita - 8) / 100)) { done = 0; break; } }
    else if (++miss === 2) { done = 0; break; }
  }
  return { abre: opened / p.n, termina: done, repite: done && R() < .3 + .5 * atr / 100 ? 1 : 0 };
}
/** Días de cobro en que vuelve 60 %, termina la ronda 25 %, empieza otra 15 %. */
export function adictivo(p, o, atr, R, N = 300) { let a = 0, t = 0, r = 0; for (let i = 0; i < N; i++) { const v = vida(p, o, atr, R); a += v.abre; t += v.termina; r += v.repite; } return 100 * (.6 * a + .25 * t + .15 * r) / N; }

/** Segundos estimados: 1.3 por toque, 0.25 por letra escrita y 0.2 por palabra leída. Supuestos, no cronómetro. */
export const segundos = (toques, letras, palabras) => 1.3 * toques + .25 * letras + .2 * palabras;
/** 아하 모먼트: llega a mandar su primera imagen y lo logra pronto (1 minuto = perfecto, 6 minutos = 0). */
export const aha = (p, o) => 100 * c01(1.25 - o.toquesPrimera / (2 * p.pac)) * c01(1 - (o.segAha - 60) / 300);
/** 체류시간: en una app que se abre por necesidad, bien = de 15 a 60 s por visita. Ni vacía ni pesada; 0 a los 3 minutos. */
export const estancia = o => 100 * (o.segVisita < 15 ? o.segVisita / 15 : c01(1 - (o.segVisita - 60) / 120));

/** 재미 y 완성도: listas de comprobación medidas en la pantalla, 0 o 1 cada una. Dicen si está hecho, no si divierte. */
export const lista = x => 100 * Object.values(x).reduce((a, b) => a + (b ? 1 : 0), 0) / Object.keys(x).length;

/** 풍부함 (razones propias para volver). Fijado antes de agregar nada, por la opinión "es demasiado simple". Cada una se comprueba en la pantalla o en lo que recibió el grupo. No dice si a gente real le gusta. */
export const RIQUEZA = ["cuentaRegresiva", "meta", "caminoALaVista", "entregaCelebrada", "felicitacionAlGrupo", "recuerdoFinal", "imagenesDistintas"];
