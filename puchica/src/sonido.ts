import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const FUENTES = {
  bocina: require('../assets/sonidos/bocina.wav'), cabal: require('../assets/sonidos/cabal.wav'),
  paso: require('../assets/sonidos/paso.wav'), tic: require('../assets/sonidos/tic.wav'), fin: require('../assets/sonidos/fin.wav'),
  bulto: require('../assets/sonidos/bulto.wav'), marimba: require('../assets/sonidos/marimba.wav'),
};
export type Sonido = keyof typeof FUENTES;
const listos: Partial<Record<Sonido, AudioPlayer>> = {};
let activo = true;
export const activarSonido = (v: boolean) => { activo = v; };

/** El sonido es un adorno: si falla, el juego sigue. `sube` lo toca más agudo: así se oye crecer una cadena. */
export function sonar(s: Sonido, sube = 0) {
  if (Platform.OS !== 'web') {
    const h = s === 'cabal' || s === 'fin' || s === 'marimba' ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : s === 'paso' ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
      : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    h.catch(() => {});
  }
  if (!activo) return;
  try {
    const p = (listos[s] ??= createAudioPlayer(FUENTES[s]));
    if (s === 'cabal' || s === 'bulto') { p.shouldCorrectPitch = false; p.setPlaybackRate(1 + (s === 'bulto' ? 0.07 : 0.12) * Math.min(8, sube)); }
    Promise.resolve(p.seekTo(0)).catch(() => {});
    p.play();
  } catch { /* sin audio */ }
}
