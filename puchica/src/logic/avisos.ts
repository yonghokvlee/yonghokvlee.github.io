/** Lo que dice Chepe en los avisos. Todos los días cambia; de viernes a domingo le habla al grupo. */
export const SOLO: [string, string][] = [
  ['Chepe te está guardando el asiento', 'Y ya van tres señoras que preguntan si está ocupado.'],
  ['¡Ya va saliendo, ya va saliendo!', 'Cinco preguntas y te bajás.'],
  ['Se subió una gallina en tu lugar', 'Vení a reclamar tu asiento. Son dos minutos.'],
  ['¿Hay lugar? ¡Al fondo hay lugar!', 'Mentira, no hay. Pero para vos se hace campo.'],
  ['Tu abuelita preguntó por vos', 'Bueno, fue Chepe. Pero igual te extraña.'],
  ['Chepe ya se quedó sin voz', 'Lleva todo el día gritando tu parada.'],
  ['¡Córranse para atrás!', 'El reto de hoy ya está, y es el mismo para todos.'],
  ['No es por presionar…', 'Pero el piloto ya encendió el motor. ¡Dale, dale!'],
];
export const GRUPO: [string, string][] = [
  ['¿Ya están todos?', 'Saquen un solo teléfono. Alguien va a mentir.'],
  ['Ya comieron, ¿y ahora qué?', 'Teléfono a la frente y que actúe el más serio.'],
  ['El que pierda lava los trastes', 'Una ronda del Impostor y se decide. ¡Dale, dale!'],
  ['Alguien en esa mesa miente muy bien', 'Averigüen quién. Pueden jugar hasta doce.'],
  ['Escondan los teléfonos, menos uno', 'Chepe ya trae la palabra secreta.'],
  ['¿Quién se hace el loco mejor que nadie?', 'Todos están pensando en el mismo tío.'],
  ['Apaguen la tele un rato', 'Lo que va a pasar en esa mesa está mejor.'],
];
export const RACHA: [string, string] = ['Llevás {n} días seguidos', 'Hoy completás {m}. Chepe ya anda cobrando.'];
export const ULTIMO: [string, string] = ['¡Último llamado para tu racha!', '{n} días seguidos. Un viaje corto y la salvás.'];

const DIA = 86400000, num = (f: Date) => Math.round(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / DIA);
export type Aviso = { cuando: Date; t: string; d: string; v: { n: number; m: number } };
/** Uno por día durante siete días: a las 7 de la noche, y el domingo a las 2, después del almuerzo. `sinJugar`: días desde la última partida. */
export function proximos(ahora: Date, racha: number, sinJugar: number): Aviso[] {
  const r: Aviso[] = [];
  for (let i = sinJugar === 0 ? 1 : 0; r.length < 7; i++) {
    const f = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + i), dia = f.getDay(), k = num(f);
    f.setHours(dia === 0 ? 14 : 19);
    if (f <= ahora) continue;
    const van = sinJugar + i, grupo = dia === 0 || dia >= 5;
    const [t, d] = racha >= 2 && van === 2 ? ULTIMO : racha >= 2 && van === 1 && !grupo ? RACHA : grupo ? GRUPO[k % GRUPO.length] : SOLO[k % SOLO.length];
    r.push({ cuando: f, t, d, v: { n: racha, m: racha + 1 } });
  }
  return r;
}
