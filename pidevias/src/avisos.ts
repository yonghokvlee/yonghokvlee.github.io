import * as N from 'expo-notifications';
import { Platform } from 'react-native';
import type { Estado } from './guardado.ts';
import { aFecha, mostrarFecha } from './fechas.ts';
import { tx } from './textos.ts';
export const HAY_AVISOS = true;
const CANAL = 'recordatorios';
N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });
export async function pedirAvisos(): Promise<boolean> {
  try { if (Platform.OS === 'android') await N.setNotificationChannelAsync(CANAL, { name: 'Recordatorios', importance: N.AndroidImportance.DEFAULT }); return (await N.requestPermissionsAsync()).granted; } catch { return false; }
}
/** Solo avisa cuando sirve: antes de que venza la licencia y, si la persona lo pidió, una vez al día hasta su examen. */
export async function programar(e: Estado, practicoHoy: boolean) {
  try {
    await N.cancelAllScheduledNotificationsAsync();
    const ahora = Date.now(), pon = (cuando: Date, title: string, body: string) => (cuando.getTime() > ahora ? N.scheduleNotificationAsync({ content: { title, body }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: cuando, channelId: CANAL } }) : null);
    if (e.vence) for (const d of [30, 7]) { const f = aFecha(e.vence); f.setDate(f.getDate() - d); await pon(f, tx(e.idioma, 'avisoVenceT'), tx(e.idioma, 'avisoVenceD', { n: mostrarFecha(e.vence) })); }
    if (!e.avisos) return;
    const fin = e.examen ? aFecha(e.examen, 0).getTime() : Infinity;
    // Si alguien deja de abrir la app, los avisos se acaban en una semana.
    for (let d = practicoHoy ? 1 : 0; d < 7; d++) { const f = new Date(); f.setDate(f.getDate() + d); f.setHours(18, 0, 0, 0); if (f.getTime() < fin) await pon(f, tx(e.idioma, 'avisoDiaT'), tx(e.idioma, 'avisoDiaD')); }
  } catch { /* sin avisos la app sigue igual */ }
}
