import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeAd, NativeAdView, NativeAsset, NativeAssetType, TestIds } from 'react-native-google-mobile-ads';
import { preparar } from './admob';
import { T } from './base';
import { ADMOB_UNIDAD } from './config';
import { sA } from './Patrocinio';
import type { Textos } from './textos';

/** Anuncio de AdMob con forma de tarjeta. Sin conexión o sin anuncio disponible no ocupa lugar. */
export function Anuncio({ t }: { t: Textos }) {
  const [ad, setAd] = useState<NativeAd | null>(null);
  useEffect(() => {
    let vivo = true, mio: NativeAd | null = null;
    preparar().then(() => NativeAd.createForAdRequest(ADMOB_UNIDAD || TestIds.NATIVE)).then((x) => { if (vivo) setAd((mio = x)); else x.destroy(); }).catch(() => {});
    return () => { vivo = false; mio?.destroy(); };
  }, []);
  if (!ad) return null;
  return <NativeAdView nativeAd={ad} style={sA.caja}>
    <T style={sA.marca}>{t.anuncio}</T>
    <NativeAsset assetType={NativeAssetType.HEADLINE}><T numberOfLines={2} style={sA.titulo}>{ad.headline}</T></NativeAsset>
    {ad.body ? <NativeAsset assetType={NativeAssetType.BODY}><T numberOfLines={2} style={sA.texto}>{ad.body}</T></NativeAsset> : null}
    <View style={s.fila}>{ad.callToAction ? <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}><T style={s.boton}>{ad.callToAction}</T></NativeAsset> : null}</View>
  </NativeAdView>;
}
const s = StyleSheet.create({
  fila: { flexDirection: 'row', marginTop: 7 },
  boton: { minHeight: 44, lineHeight: 41, paddingHorizontal: 13, borderRadius: 12, borderWidth: 1.5, borderColor: '#5A6478', overflow: 'hidden', fontSize: 15 },
});
