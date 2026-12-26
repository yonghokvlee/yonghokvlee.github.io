import * as N from 'expo-notifications';
import { Platform } from 'react-native';
import type { Estado } from './guardado.ts';
import { planear } from './recordatorio.ts';
export const HAY_AVISOS = true;
const CANAL = 'recordatorios';
N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });
export async function pedirAvisos(): Promise<boolean> {
  try { if (Platform.OS === 'android') await N.setNotificationChannelAsync(CANAL, { name: 'Recordatorios', importance: N.AndroidImportance.DEFAULT }); return (await N.requestPermissionsAsync()).granted; } catch { return false; }
}
/** Cambia todos los avisos pendientes por los que tocan ahora. Las llamadas van en fila para que no se dupliquen. */
let fila: Promise<unknown> = Promise.resolve();
export function programar(e: Estado, practicoHoy: boolean) {
  fila = fila.then(async () => {
    await N.cancelAllScheduledNotificationsAsync();
    for (const a of planear(e, practicoHoy, new Date())) await N.scheduleNotificationAsync({ content: { title: a.t, body: a.d, data: a.id ? { id: a.id } : {} }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: a.cuando, channelId: CANAL } });
  }).catch(() => { /* sin avisos la app sigue igual */ });
}
/** Avisa cuando alguien toca un aviso que trae una pregunta, también si la app estaba cerrada. */
export function alTocarAviso(f: (id: string) => void) {
  const va = (r: N.NotificationResponse | null) => { const id = r?.notification.request.content.data?.id; if (typeof id === 'string') f(id); };
  try { va(N.getLastNotificationResponse()); N.clearLastNotificationResponse(); const s = N.addNotificationResponseReceivedListener((r) => { va(r); N.clearLastNotificationResponse(); }); return () => s.remove(); } catch { return () => {}; }
}
