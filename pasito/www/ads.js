// Anuncios: solo para el adulto, al terminar el día, uno como máximo. Sin internet la app sigue igual.
// La primera versión se publica SIN anuncios: el complemento no se instala y plug("AdMob") es null.
// Para encenderlos cuando haya más usuarios: ANUNCIOS=1 android-extra/preparar.sh (ver docs/광고.md).
// Las reglas viven en puedeAnuncio() para poder probarlas sin teléfono.

// Identificadores de PRUEBA de Google. Para publicar: poner los reales aquí y en android-extra/preparar.sh, y PRUEBA = false.
const PRUEBA = true, BLOQUE = "ca-app-pub-3940256099942544/1033173712";
const DIAS_ANTES = 3; // los primeros días de uso van sin anuncios

export function puedeAnuncio(S, hoy) {
  const l = S.log.filter(e => e.r != null), u = l[l.length - 1];
  if (!u || u.d !== hoy || S.adDay === hoy) return false;
  if (u.r === 0 || u.micro) return false; // no después de un "no quiso" ni en un día de 2 minutos
  return new Set(l.map(e => e.d)).size >= DIAS_ANTES;
}

let inicio = null, listo = false;
// Se carga mientras el adulto anota el resultado, para no hacerlo esperar.
export async function preparar(A) {
  if (!A || listo || !navigator.onLine) return;
  try {
    inicio ||= A.initialize({ initializeForTesting: PRUEBA, maxAdContentRating: "General", coarseLocationCollectionEnabled: false });
    await inicio;
    await A.prepareInterstitial({ adId: BLOQUE, isTesting: PRUEBA, npa: true }); // npa: anuncios no personalizados
    listo = true;
  } catch { inicio = null; }
}
export async function mostrar(A) {
  if (!A || !listo) return false;
  listo = false;
  try { await A.showInterstitial(); return true; } catch { return false; }
}
