import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
const FUENTES = { cabal: require('../assets/sonidos/cabal.wav'), paso: require('../assets/sonidos/paso.wav'), fin: require('../assets/sonidos/fin.wav') };
export type Sonido = keyof typeof FUENTES;
const listos: Partial<Record<Sonido, AudioPlayer>> = {};
let activo = true;
export const activarSonido = (v: boolean) => { activo = v; };
/** El sonido es un adorno: si falla, la app sigue. */
export function sonar(s: Sonido) {
  if (Platform.OS !== 'web') Haptics.notificationAsync(s === 'paso' ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success).catch(() => {});
  if (!activo) return;
  try { const p = (listos[s] ??= createAudioPlayer(FUENTES[s])); Promise.resolve(p.seekTo(0)).catch(() => {}); p.play(); } catch { /* sin audio */ }
}
