import mobileAds, { AdEventType, InterstitialAd, MaxAdContentRating, RewardedAd, RewardedAdEventType, TestIds } from 'react-native-google-mobile-ads';
import { IDS } from './ids';

type Uno = InterstitialAd | RewardedAd;
const oir = (ad: Uno, que: AdEventType | RewardedAdEventType, f: () => void) => (ad.addAdEventListener as (q: typeof que, f: () => void) => () => void).call(ad, que, f);
/** Tiene siempre un anuncio cargado de antemano. Sin internet no hay, y el juego sigue igual. */
function cargador(crear: () => Uno, cambio: () => void) {
  let ad: Uno | null = null, listo = false, cargando = false, ultima = 0;
  const cargar = () => {
    if (listo || cargando || Date.now() - ultima < 30_000) return;
    cargando = true; ultima = Date.now();
    try {
      const este = crear(), ya = (ok: boolean) => { if (ad !== este) return; cargando = false; listo = ok; cambio(); };
      ad = este;
      oir(este, este instanceof RewardedAd ? RewardedAdEventType.LOADED : AdEventType.LOADED, () => ya(true));
      oir(este, AdEventType.ERROR, () => ya(false));
      este.load();
    } catch { cargando = false; }
  };
  /** Devuelve si se vio (y, si es premiado, si se ganó el premio). */
  const mostrar = () => new Promise<boolean>((fin) => {
    const este = ad; if (!este || !listo) { cargar(); return fin(false); }
    let gano = !(este instanceof RewardedAd), cerrado = false;
    const cerrar = (ok: boolean) => { if (cerrado) return; cerrado = true; ad = null; listo = false; ultima = 0; cambio(); cargar(); fin(ok); };
    if (este instanceof RewardedAd) oir(este, RewardedAdEventType.EARNED_REWARD, () => { gano = true; });
    oir(este, AdEventType.CLOSED, () => cerrar(gano));
    oir(este, AdEventType.ERROR, () => cerrar(false));
    este.show().catch(() => cerrar(false));
  });
  return { cargar, mostrar, listo: () => listo };
}

let avisar = () => {};
export const alCambiar = (f: () => void) => { avisar = f; };
export const pantalla = cargador(() => InterstitialAd.createForAdRequest(IDS.pantalla ?? TestIds.INTERSTITIAL), () => avisar());
export const premiado = cargador(() => RewardedAd.createForAdRequest(IDS.premiado ?? TestIds.REWARDED), () => avisar());
export async function encender() {
  // La mesa es familiar: solo anuncios aptos para todo público.
  await mobileAds().setRequestConfiguration({ maxAdContentRating: MaxAdContentRating.G });
  await mobileAds().initialize();
}
