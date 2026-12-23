import * as N from 'expo-notifications';
import { Platform } from 'react-native';
import { tr } from './idioma.ts';
import { proximos } from './logic/avisos.ts';
const CANAL = 'subida';
N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }) });
export const HAY_AVISOS = true;
export async function pedirAvisos(): Promise<boolean> {
  try { if (Platform.OS === 'android') await N.setNotificationChannelAsync(CANAL, { name: tr('Recordatorio diario'), importance: N.AndroidImportance.DEFAULT }); return (await N.requestPermissionsAsync()).granted; } catch { return false; }
}
export async function programarAvisos(puestos: boolean, racha: number, hoyHecho: boolean) {
  try {
    await N.cancelAllScheduledNotificationsAsync(); if (!puestos) return;
    for (const { cuando, t, d, v } of proximos(new Date(), racha, hoyHecho)) await N.scheduleNotificationAsync({ content: { title: tr(t, v), body: tr(d, v) }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: cuando, channelId: CANAL } });
  } catch { /* sin avisos la app sigue igual */ }
}
