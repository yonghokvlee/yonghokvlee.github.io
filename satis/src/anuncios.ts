import { AdEventType, InterstitialAd, MaxAdContentRating, MobileAds, RewardedAd, RewardedAdEventType, TestIds } from 'react-native-google-mobile-ads';
// OJO: identificadores de PRUEBA de Google. Antes de publicar se cambian por los de la cuenta de AdMob (ver docs/광고.md).
const CORTE = TestIds.INTERSTITIAL, PREMIO = TestIds.REWARDED;
// Sin identificador de publicidad ni perfil de la persona: hay menores de edad entre quienes estudian.
const pedido = { requestNonPersonalizedAdsOnly: true };
let corte: InterstitialAd | null = null, premio: RewardedAd | null = null, hayCorte = false, hayPremio = false, listo = false;

function cargarCorte() { hayCorte = false; corte = InterstitialAd.createForAdRequest(CORTE, pedido); corte.addAdEventListener(AdEventType.LOADED, () => { hayCorte = true; }); corte.addAdEventListener(AdEventType.ERROR, () => { hayCorte = false; }); corte.load(); }
function cargarPremio() { hayPremio = false; premio = RewardedAd.createForAdRequest(PREMIO, pedido); premio.addAdEventListener(RewardedAdEventType.LOADED, () => { hayPremio = true; }); premio.addAdEventListener(AdEventType.ERROR, () => { hayPremio = false; }); premio.load(); }
export async function prepararAnuncios() {
  try {
    if (!listo) { await MobileAds().setRequestConfiguration({ maxAdContentRating: MaxAdContentRating.PG }); await MobileAds().initialize(); listo = true; }
    if (!hayCorte) cargarCorte(); if (!hayPremio) cargarPremio();
  } catch { /* sin internet o sin servicios de Google la app funciona igual */ }
}
export const hayAnuncioDePremio = () => hayPremio;
/** Muestra el anuncio si ya estaba cargado. Nunca hace esperar: sin internet simplemente no sale. Devuelve si salió. */
export function mostrarCorte(): Promise<boolean> {
  return new Promise((ok) => {
    const a = corte; if (!a || !hayCorte) { ok(false); return; }
    a.addAdEventListener(AdEventType.CLOSED, () => { ok(true); cargarCorte(); });
    a.show().catch(() => { ok(false); cargarCorte(); });
  });
}
/** Verdadero si vio el anuncio completo. */
export function mostrarPremio(): Promise<boolean> {
  return new Promise((ok) => {
    const a = premio; let gano = false; if (!a || !hayPremio) { ok(false); return; }
    a.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { gano = true; });
    a.addAdEventListener(AdEventType.CLOSED, () => { ok(gano); cargarPremio(); });
    a.show().catch(() => { ok(false); cargarPremio(); });
  });
}
