// Anuncios de AdMob, APAGADOS (AD.ON en logic.js). La primera versión no lleva el SDK; cómo encenderlos: docs/기준과-기록.md.
// Sin identificador propio usa el de prueba de Google; en el navegador muestra uno de mentira.
import { AD, canInterstitial, countInterstitial } from "./logic.js";
const UNIT = "", TEST = "ca-app-pub-3940256099942544/1033173712"; // UNIT: la unidad real
const native = () => !!window.Capacitor?.isNativePlatform?.();
const mob = () => window.capacitorExports.registerPlugin("AdMob");
let ready = false, init;
const start = () => (init ??= mob().initialize({ maxAdContentRating: "General" }).catch(e => { init = null; throw e; }));
/** Carga el anuncio con anticipación para no hacer esperar a nadie. */
export async function preload() {
  if (!AD.ON || !native() || ready) return;
  try { await start(); await mob().prepareInterstitial({ adId: UNIT || TEST, isTesting: !UNIT }); ready = true; } catch { ready = false; }
}
/** Se llama al tocar "Listo" después de terminar algo. Si no hay anuncio cargado, sigue de una vez. */
export async function atBreak(state, save, t, now = Date.now()) {
  state.done = (state.done || 0) + 1;
  const ok = AD.ON && canInterstitial(state, now); save();
  if (!ok) { preload(); return false; }
  if (native()) {
    if (!ready) { preload(); return false; }
    ready = false;
    const shown = await watch(["interstitialAdDismissed"], ["interstitialAdFailedToShow"], () => mob().showInterstitial());
    preload(); if (!shown) return false;
  } else await fake(t);
  countInterstitial(state, now); save(); return true;
}
async function watch(good, bad, show) {
  const hs = []; let end; const p = new Promise(r => { end = r; });
  for (const e of good) hs.push(await mob().addListener(e, () => end(true)));
  for (const e of bad) hs.push(await mob().addListener(e, () => end(false)));
  try { Promise.resolve(show()).catch(() => end(false)); return await p; } finally { hs.forEach(h => h.remove()); }
}
const fake = t => new Promise(r => {
  const d = document.createElement("div"); d.className = "fakead"; d.innerHTML = `<b>${t.adtest}</b><button type="button">${t.adclose}</button>`;
  d.querySelector("button").onclick = () => { d.remove(); r(true); }; document.body.append(d);
});
