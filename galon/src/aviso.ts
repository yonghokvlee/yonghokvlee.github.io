import AsyncStorage from '@react-native-async-storage/async-storage';
import * as BackgroundTask from 'expo-background-task';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { bajarDatos, json, leerPrefs } from './datos';
import { avisoDe, type Datos } from './logica';
import { TEXTOS } from './textos';

/** El teléfono mismo revisa los precios unas veces al día y avisa si cambiaron. No hay servidor de notificaciones ni se envía ningún dato de la persona. */
export const HAY_AVISOS = true;
const TAREA = 'galon-precios', CANAL = 'precios', K_VISTO = 'galon:avisado';
TaskManager.defineTask(TAREA, async () => {
  try {
    const p = await leerPrefs(), d = p?.avisos ? await bajarDatos() : null;
    if (p && d) {
      const a = avisoDe(d, p, (await json(K_VISTO)) ?? '', TEXTOS[p.idioma]);
      if (a) {
        await AsyncStorage.setItem(K_VISTO, JSON.stringify(a.fecha));
        if (a.titulo) await Notifications.scheduleNotificationAsync({ content: { title: a.titulo, body: a.cuerpo }, trigger: { channelId: CANAL } });
      }
    }
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch { return BackgroundTask.BackgroundTaskResult.Failed; }
});
/** Pide el permiso solo cuando la persona enciende el interruptor. Devuelve si quedó encendido. */
export async function activarAvisos(si: boolean, canal: string, d: Datos): Promise<boolean> {
  try {
    if (!si) { await BackgroundTask.unregisterTaskAsync(TAREA).catch(() => {}); return false; }
    await Notifications.setNotificationChannelAsync(CANAL, { name: canal, importance: Notifications.AndroidImportance.DEFAULT });
    if (!(await Notifications.requestPermissionsAsync()).granted) return false;
    // Lo que ya está en pantalla no es noticia: avisa desde el próximo informe
    await AsyncStorage.setItem(K_VISTO, JSON.stringify(Object.keys(d.capital).sort().at(-1)));
    await BackgroundTask.registerTaskAsync(TAREA, { minimumInterval: 240 });
    return true;
  } catch { return false; }
}
