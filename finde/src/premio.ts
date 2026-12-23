import { AdEventType, RewardedAd, RewardedAdEventType, TestIds } from 'react-native-google-mobile-ads';
import { ADMOB_PREMIO } from './config';
import { preparar } from './admob';

/** Muestra un anuncio que la persona eligió ver. true = se ganó el premio, o no había anuncio (no es culpa suya). */
export async function verPremio(): Promise<boolean> {
  try { await preparar(); } catch { return true; }
  return new Promise((ok) => {
    const ad = RewardedAd.createForAdRequest(ADMOB_PREMIO || TestIds.REWARDED);
    let ganado = false, abierto = false;
    const fin = (v: boolean) => { clearTimeout(espera); ad.removeAllListeners(); ok(v); };
    const espera = setTimeout(() => { if (!abierto) fin(true); }, 8000);
    ad.addAdEventListener(RewardedAdEventType.LOADED, () => { abierto = true; ad.show().catch(() => fin(true)); });
    ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { ganado = true; });
    ad.addAdEventListener(AdEventType.CLOSED, () => fin(ganado));
    ad.addAdEventListener(AdEventType.ERROR, () => fin(true));
    ad.load();
  });
}
