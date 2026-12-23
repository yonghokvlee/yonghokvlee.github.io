/** El tejido de la semana: se gana haciendo varios rompecabezas del día, de lunes a domingo. En las fiestas, además, la gente del rompecabezas se forma con esa figura. */
export type Figura = { id: string; nombre: string; d: string; fila?: string };
/** Siete filas de ocho cuadros; cada número es un color de hilo. */
export const FIGURAS: readonly Figura[] = [
  { id: 'volcan', nombre: 'Semana del volcán', d: '......../...1..../...5..../..222.../..222.../.22222../.22.22..' },
  { id: 'cafe', nombre: 'Semana del café', d: '..5.5.../......../.1111.../.111111./.1111.1./.111111./........' },
  { id: 'mariposa', nombre: 'Semana de mariposas', d: '.3...3../.35.53../..343.../.35.53../.3...3../......../........' },
  { id: 'tortuga', nombre: 'Semana de la tortuga', d: '...44.../..4554../.454454./..4444../.4....4./......../........' },
  { id: 'elote', nombre: 'Semana del elote', d: '...5..../..555.../..555.../.45554../.44544../..444.../........' },
  { id: 'camioneta', nombre: 'Semana de la camioneta', d: '.1111.../.161611./.111111./..2..2../......../......../........' },
  { id: 'luna', nombre: 'Semana de la luna', d: '..555.../.55...../.55..3../.55...../..555.../......../........' },
  { id: 'pez', nombre: 'Semana del pez', d: '..66..../.6666.6./626666../.6666.6./......../......../........' },
  { id: 'marimba', nombre: 'Semana de marimba', d: '1.2.3.4./1.2.3.4./1.2.3.../1.2...../......../......../........' },
];
/** Las que tienen su fecha. */
export const FIESTAS: readonly Figura[] = [
  { id: 'carino', nombre: 'Semana del cariño', d: '..3.3.../.33333../.33333../..333.../...3..../......../........', fila: 'XXX.XXXXXXXXXX.XXXXX...XXX.........' },
  { id: 'alfombra', nombre: 'Semana Santa', d: '...33.../..3553../.354453./..3553../...33.../......../........', fila: 'XXXXXXXXX.X.XXXXXXXXXXX.X.XX.......' },
  { id: 'flor', nombre: 'Semana de la madre', d: '..33..../.3553.../.3553.../..33..../...4..../..444.../........', fila: '.XXXXX..XX.XX..XXXXX....X.....XXX..' },
  { id: 'rueda', nombre: 'Feria de agosto', d: '..111.../.15551../.15351../.15551../..111.../..222.../.2...2..', fila: '.XXXXX.XX.X.XXXXXXXXXXX.X.XX.XXXXX.' },
  { id: 'antorcha', nombre: 'Semana de la Independencia', d: '...1..../..151.../..555.../..222.../...2..../...2..../...2....', fila: '.XXXXX.XXXXXXX.XXXXX...XXX.....X...' },
  { id: 'barrilete', nombre: 'Semana de barriletes', d: '...3..../..353.../.35653../..353.../...3..../...4..../........', fila: '..XXX...XXXXX.XXXXXXX.XXXXX....X...' },
  { id: 'fogata', nombre: 'Quema del Diablo', d: '......../...1..../..11..../..151.1./.15511../.15551../..555...', fila: '...X.....XXX...XXXXX.XXXXXXX.XXXXX.' },
  { id: 'arbol', nombre: 'Semana de Navidad', d: '...55.../...44.../..4144../...44.../..4441../...22.../........', fila: '..XXX...XXXXX...XXX..XXXXXXX..XXX..' },
  { id: 'cohetes', nombre: 'Semana de Año Nuevo', d: '...5..../..555.../..161.../..161.../..161.../..111.../..5.5...', fila: 'X..X..XXX.X.XXXX.X.XXXX.X.XXX..X..X' },
];
export const TODAS: readonly Figura[] = [...FIESTAS, ...FIGURAS];
/** Cuántos días de la semana hay que hacer el rompecabezas para quedarse con la figura. */
export const META_SEMANA = 4;

const DIA = 86400000, FECHAS: Record<string, [number, number]> = { carino: [2, 14], flor: [5, 10], rueda: [8, 15], antorcha: [9, 15], barrilete: [11, 1], fogata: [12, 7], arbol: [12, 24], cohetes: [12, 31] };
/** Domingo de Resurrección (calendario gregoriano, método de Meeus). */
export function pascua(a: number) {
  const x = a % 19, b = Math.floor(a / 100), c = a % 100, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * x + b - Math.floor(b / 4) - g + 15) % 30, i = Math.floor(c / 4), l = (32 + 2 * e + 2 * i - h - (c % 4)) % 7, m = Math.floor((x + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return Date.UTC(a, Math.floor(n / 31) - 1, (n % 31) + 1);
}
/** La figura de una semana (ver `semanaDe`): la de la fiesta que caiga en ella o, si no hay, la que siga en la rueda. */
export function figuraDe(semana: number): Figura {
  const lunes = Date.UTC(2026, 11, 21) + semana * 7 * DIA, cae = (t: number) => t >= lunes && t < lunes + 7 * DIA;
  for (const a of [new Date(lunes).getUTCFullYear(), new Date(lunes + 6 * DIA).getUTCFullYear()]) {
    const f = cae(pascua(a)) ? 'alfombra' : Object.keys(FECHAS).find((k) => cae(Date.UTC(a, FECHAS[k][0] - 1, FECHAS[k][1])));
    if (f) return FIESTAS.find((x) => x.id === f)!;
  }
  return FIGURAS[((semana % FIGURAS.length) + FIGURAS.length) % FIGURAS.length];
}
/** Suma el rompecabezas de hoy a la semana. `gano` es verdadero solo el día que se completa. */
export function sumarSemana(d: { semana: number; diasSemana: number; semanas: string[] }, semana: number) {
  const diasSemana = (d.semana === semana ? d.diasSemana : 0) + 1, gano = diasSemana === META_SEMANA, { id } = figuraDe(semana);
  return { gano, id, guarda: { semana, diasSemana, semanas: gano && !d.semanas.includes(id) ? [...d.semanas, id] : d.semanas } };
}
