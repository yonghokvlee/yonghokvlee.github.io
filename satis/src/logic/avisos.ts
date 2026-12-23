/** Un aviso al día a las 7 de la noche, siete días. Si nadie abre la app, se acaban solos. Habla Canche, el chucho que acompaña la subida. */
export const FRASES: [string, string][] = [
  ['Canche ya está en el sendero', 'Una subida corta y bajan juntos.'],
  ['¿Cinco minutos?', 'Lo que tarda en calentar el café.'],
  ['Hoy tocan repasos', 'Son justo las que estabas por olvidar.'],
  ['El volcán no se mueve', 'Vos sí. Una subida corta y ya.'],
  ['Canche te guardó el lugar', 'Trae agua y preguntas nuevas.'],
  ['Hay reto nuevo', 'Cinco preguntas, iguales para todos.'],
  ['Antes de dormir', 'Lo que repasás hoy se te queda mejor mañana.'],
];
export const RACHA: [string, string] = ['Llevás {n} días subiendo', 'Hoy sería el {m}. Son cinco minutos.'];
const DIA = 86400000;
export type Aviso = { cuando: Date; t: string; d: string; v: { n: number; m: number } };
export function proximos(ahora: Date, racha: number, hoyHecho: boolean): Aviso[] {
  const r: Aviso[] = [];
  for (let i = hoyHecho ? 1 : 0; r.length < 7; i++) {
    const f = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + i, 19);
    if (f <= ahora) continue;
    const [t, d] = racha >= 2 && r.length === 0 ? RACHA : FRASES[Math.round(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / DIA) % FRASES.length];
    r.push({ cuando: f, t, d, v: { n: racha, m: racha + 1 } });
  }
  return r;
}
