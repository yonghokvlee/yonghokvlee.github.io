// Lo que cambia entre el teléfono y el navegador.
const C = window.Capacitor; export const nativo = !!C?.isNativePlatform?.();
const pl = {}; const plugin = n => pl[n] ??= window.capacitorExports.registerPlugin(n);
let candado = null, quiere = false;
/** La pantalla no se apaga mientras se canta. */
export async function despierta(si) {
  quiere = si;
  try {
    if (nativo) return void await plugin("KeepAwake")[si ? "keepAwake" : "allowSleep"]();
    if (si && !candado && navigator.wakeLock) { const c = await navigator.wakeLock.request("screen"); if (!quiere) return void c.release(); candado = c; c.addEventListener("release", () => { candado = null; }); }
    if (!si && candado) { const c = candado; candado = null; await c.release(); }
  } catch {}
}
export function alVolver(sale, vuelve) { document.addEventListener("visibilitychange", () => document.hidden ? sale() : vuelve()); }
export function botonAtras(f) { if (nativo) plugin("App").addListener("backButton", () => { if (!f()) plugin("App").exitApp(); }); else addEventListener("keydown", e => { if (e.key === "Escape") f(); }); }
export async function compartirTexto(text) {
  try { if (nativo) return void await plugin("Share").share({ text }); if (navigator.share) return void await navigator.share({ text }); await navigator.clipboard.writeText(text); return "copiado"; } catch {}
}
export async function compartirImagen(lienzo, text) {
  const url = lienzo.toDataURL("image/png");
  try {
    if (nativo) { const { uri } = await plugin("Filesystem").writeFile({ path: "carton-maicito.png", data: url.split(",")[1], directory: "CACHE" }); return void await plugin("Share").share({ text, files: [uri] }); }
    const f = new File([await (await fetch(url)).blob()], "carton-maicito.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [f] })) return void await navigator.share({ files: [f], text });
    const a = document.createElement("a"); a.href = url; a.download = f.name; a.click();
  } catch {}
}
