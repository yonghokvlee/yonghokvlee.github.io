import { sumar, type Evento, type Idioma, type Periodo } from './logica.ts';
/** Enlace a Google Calendar con el plan ya escrito: el recordatorio lo pone el teléfono, sin pedir permisos ni cuenta en la app. */
export function calendario(e: Evento, p: Periodo, fecha: string, i: Idioma, aviso = '', hasta = '', /** Como se dice en la hoja, con sus dudas. */ hora = '', firme = true): string {
  const d = (f: string) => f.replaceAll('-', ''), h = (x: string) => `${d(fecha)}T${x.replace(':', '')}00`;
  // Una sola noche con principio y fin se anota a su hora, igual que una cita.
  const cita = !!p.de && (e.puntual || (!e.fijo && !!p.a && p.desde === p.hasta && e.cuando.length === 1)), horas = !cita && p.de ? `${p.de}${p.a ? `–${p.a}` : ''}` : ''; // un día entero no dice a qué hora abre: va en el nombre
  // Lo que está abierto todo el día se anota como día entero; solo los planes con cita llevan hora.
  const fechas = cita && p.de ? `${h(p.de)}/${h(p.a ?? `${String(Math.min(23, +p.de.slice(0, 2) + 1)).padStart(2, '0')}:${p.de.slice(3)}`)}` : `${d(fecha)}/${d(sumar(fecha, 1))}`;
  const q = { action: 'TEMPLATE', text: horas && firme ? `${e.titulo[i]} (${horas})` : e.titulo[i], dates: fechas, ctz: 'America/Guatemala', location: `${e.lugar}, ${e.zona}, Guatemala`, details: [cita && firme ? '' : hora || horas, hasta, aviso, e.fuente.url].filter(Boolean).join('\n\n') };
  return `https://calendar.google.com/calendar/render?${Object.entries(q).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`;
}
