// Anuncios. APAGADOS en el primer lanzamiento: se encienden cuando haya bastantes usuarios (ver docs/anuncios.md).
export const ENCENDIDO = false;
// Las reglas están en puede() para probarlas sin teléfono.
// Nunca al abrir ni antes de leer: solo cuando la persona ya terminó una lectura y la cierra.
// Identificadores de PRUEBA de Google. Para publicar: poner los reales aquí y en android-extra/preparar.sh, y PRUEBA = false.
const PRUEBA = true, ENTERO = "ca-app-pub-3940256099942544/1033173712", PREMIO = "ca-app-pub-3940256099942544/5224354917";
export const TOPE = 3, ESPERA = 3 * 60e3;

export function puede(S, hoy, ahora = Date.now()) {
  if (S.primero === hoy) return false;               // el primer día va sin anuncios
  const a = S.ad?.j === hoy ? S.ad : { n: 0, t: 0 };
  return a.n < TOPE && ahora - a.t >= ESPERA;
}
export const anotar = (S, hoy, ahora = Date.now()) => { S.ad = { j: hoy, n: (S.ad?.j === hoy ? S.ad.n : 0) + 1, t: ahora }; };

let inicio = null; const listo = { e: false, p: false };
const opt = id => ({ adId: id, isTesting: PRUEBA, npa: true }); // npa: anuncios no personalizados
async function arrancar(A) { inicio = inicio || A.initialize({ initializeForTesting: PRUEBA, maxAdContentRating: "ParentalGuidance" }); try { await inicio; } catch (e) { inicio = null; throw e; } }
export async function preparar(A) { if (!A || listo.e || !navigator.onLine) return; try { await arrancar(A); await A.prepareInterstitial(opt(ENTERO)); listo.e = true; } catch {} }
export async function mostrar(A) { if (!A || !listo.e) return false; listo.e = false; try { await A.showInterstitial(); return true; } catch { return false; } }
export async function prepararPremio(A) { if (!A || listo.p || !navigator.onLine) return; try { await arrancar(A); await A.prepareRewardVideoAd(opt(PREMIO)); listo.p = true; } catch {} }
// "si" = lo vio completo, "no" = lo cerró antes, "sin" = no había anuncio (se da el premio igual).
export async function premio(A) {
  if (!A) return "sin"; await prepararPremio(A); if (!listo.p) return "sin"; listo.p = false;
  return new Promise(async res => {
    let ok = false; const hs = []; const fin = r => { hs.forEach(h => h.remove()); res(r); };
    hs.push(await A.addListener("onRewardedVideoAdReward", () => { ok = true; }), await A.addListener("onRewardedVideoAdDismissed", () => fin(ok ? "si" : "no")), await A.addListener("onRewardedVideoAdFailedToShow", () => fin("sin")));
    A.showRewardVideoAd().catch(() => fin("sin"));
  });
}
