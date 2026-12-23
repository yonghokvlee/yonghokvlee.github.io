// Anuncios. Reglas: nunca al abrir la app, nunca mientras se apunta, cobra o escribe a un cliente.
// Jamás se le pasa al anuncio ningún nombre, teléfono ni cantidad del cuaderno.
import { DIA } from './core.js';
// Apagados en la primera versión: la app sale sin SDK de anuncios. Para encenderlos más adelante hay que
// instalar @capacitor-community/admob, poner su APPLICATION_ID en el manifiesto, avisar en Play y cambiar ENCENDIDO.
export const ENCENDIDO = false;
// Unidades de prueba de Google. Se cambian por las propias al abrir la cuenta de AdMob.
export const UNIDAD = { pausa: 'ca-app-pub-3940256099942544/1033173712', premio: 'ca-app-pub-3940256099942544/5224354917', prueba: true };
export const REGLA = { diasSinAnuncio: 3, porDia: 1 };
const AM = () => (ENCENDIDO || window.pruebaAnuncios) && window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins.AdMob : null;
let listo = false, cargado = false;
export const hay = () => listo;
// Los primeros días van limpios y después, uno por día como máximo.
export function toca(db, ahora = Date.now()) {
  if (ahora - (db.desde || ahora) < REGLA.diasSinAnuncio * DIA) return false;
  return ahora - (db.anuncio || 0) > 20 * 36e5 / REGLA.porDia;
}
const plazo = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('plazo')), ms))]);
export async function iniciar() {
  const a = AM(); if (!a) return;
  try {
    let c = await a.requestConsentInfo(); if (c.isConsentFormAvailable && c.status === 'REQUIRED') c = await a.showConsentForm();
    if (c.canRequestAds === false) return;
    await a.initialize({ initializeForTesting: UNIDAD.prueba }); listo = true;
  } catch { }
}
export async function preparar(db) { const a = AM(); if (!a || !listo || !toca(db)) return; try { await a.prepareInterstitial({ adId: UNIDAD.pausa, isTesting: UNIDAD.prueba }); cargado = true; } catch { cargado = false; } }
// Sin señal no espera: si el anuncio no está cargado, no sale.
export async function pausa(db) { const a = AM(); if (!a || !cargado || !toca(db)) return false; cargado = false; try { await a.showInterstitial(); db.anuncio = Date.now(); return true; } catch { return false; } }
export async function premio() { const a = AM(); if (!a || !listo) return; try { await plazo(a.prepareRewardVideoAd({ adId: UNIDAD.premio, isTesting: UNIDAD.prueba }), 6000); await a.showRewardVideoAd(); } catch { } }
