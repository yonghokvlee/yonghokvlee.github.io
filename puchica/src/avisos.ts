import * as N from 'expo-notifications';
import { Platform } from 'react-native';
import { tr } from './idioma';

const HORA = 19, DIAS = 7, CANAL = 'reto';
N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }) });

export async function pedirAvisos(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') await N.setNotificationChannelAsync(CANAL, { name: tr('Reto del día'), importance: N.AndroidImportance.DEFAULT });
    return (await N.requestPermissionsAsync()).granted;
  } catch { return false; }
}
/** Deja listos los próximos siete días y nada más: si nadie abre la app, los avisos se acaban solos. */
export async function programarAvisos(puestos: boolean, retoHecho: boolean) {
  try {
    await N.cancelAllScheduledNotificationsAsync();
    if (!puestos) return;
    const ahora = new Date();
    for (let i = retoHecho ? 1 : 0; i < DIAS + (retoHecho ? 1 : 0); i++) {
      const date = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + i, HORA, 0, 0);
      if (date <= ahora) continue;
      const [title, body] = i % 2 ? [tr('La camioneta ya va saliendo'), tr('¿Cuántas sacás hoy? Es el mismo reto para todos.')] : [tr('Tu reto de hoy te espera'), tr('Cinco preguntas y seguís tu racha.')];
      await N.scheduleNotificationAsync({ content: { title, body }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date, channelId: CANAL } });
    }
  } catch { /* sin avisos el juego sigue igual */ }
}
