import { MaxAdContentRating, MobileAds } from 'react-native-google-mobile-ads';
let listo: Promise<unknown> | null = null;
/** Inicia AdMob una sola vez, solo con anuncios aptos para todo público. */
export const preparar = () => (listo ??= MobileAds().setRequestConfiguration({ maxAdContentRating: MaxAdContentRating.G }).then(() => MobileAds().initialize()).catch((e) => { listo = null; throw e; }));
