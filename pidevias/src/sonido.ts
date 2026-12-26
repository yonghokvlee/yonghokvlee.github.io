import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { NATIVO } from './tema.ts';
const FUENTES = { bien: require('../assets/sonidos/bien.wav'), mal: require('../assets/sonidos/mal.wav'), fin: require('../assets/sonidos/fin.wav') };
const listos: Partial<Record<keyof typeof FUENTES, AudioPlayer>> = {};
let activo = true;
export const activarSonido = (v: boolean) => { activo = v; };
/** El sonido es un adorno: si falla, la app sigue. */
export function sonar(s: keyof typeof FUENTES) {
  if (NATIVO) Haptics.notificationAsync(s === 'mal' ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success).catch(() => {});
  if (!activo) return;
  try { const p = (listos[s] ??= createAudioPlayer(FUENTES[s])); Promise.resolve(p.seekTo(0)).catch(() => {}); p.play(); } catch { /* sin audio */ }
}
