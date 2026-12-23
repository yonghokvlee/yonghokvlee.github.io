import * as N from 'expo-notifications';
import { Platform } from 'react-native';
import { tr } from './idioma';
import { proximos } from './logic/avisos';

const CANAL = 'reto';
N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }) });

export async function pedirAvisos(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') await N.setNotificationChannelAsync(CANAL, { name: tr('Chepe te avisa'), importance: N.AndroidImportance.DEFAULT });
    return (await N.requestPermissionsAsync()).granted;
  } catch { return false; }
}
/** Deja listos los próximos siete días y nada más: si nadie abre la app, los avisos se acaban solos. */
export async function programarAvisos(puestos: boolean, racha: number, sinJugar: number) {
  try {
    await N.cancelAllScheduledNotificationsAsync();
    if (!puestos) return;
    for (const { cuando, t, d, v } of proximos(new Date(), racha, sinJugar)) await N.scheduleNotificationAsync({ content: { title: tr(t, v), body: tr(d, v) }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: cuando, channelId: CANAL } });
  } catch { /* sin avisos el juego sigue igual */ }
}
