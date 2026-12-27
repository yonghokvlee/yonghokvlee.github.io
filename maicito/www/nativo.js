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
/** Un toque corto en la mano. Solo en lo que uno hace o gana: el teléfono que canta está sobre la mesa y ahí vibrar haría ruido. */
export function vibra(fuerte = false) { try { if (nativo) plugin("Haptics")[fuerte ? "notification" : "impact"](fuerte ? { type: "SUCCESS" } : { style: "LIGHT" }).catch(() => {}); else navigator.vibrate?.(fuerte ? [40, 60, 40] : 12); } catch {} }
export function alVolver(sale, vuelve) { document.addEventListener("visibilitychange", () => document.hidden ? sale() : vuelve()); }
export function botonAtras(f) { if (nativo) plugin("App").addListener("backButton", () => { if (!f()) plugin("App").exitApp(); }); else {
  addEventListener("keydown", e => { if (e.key === "Escape") f(); });
  // En el navegador, "atrás" hace lo mismo que en la app: una página de reserva lo recibe y se vuelve a poner.
  const pon = () => history.pushState({ maicito: 1 }, ""); addEventListener("click", pon, { once: true }); addEventListener("popstate", () => { if (f()) pon(); else history.back(); });
} }
export async function compartirTexto(text) {
  try { if (nativo) return void await plugin("Share").share({ text }); if (navigator.share) return void await navigator.share({ text }); await navigator.clipboard.writeText(text); return "copiado"; } catch {}
}
/** Manda un archivo (dato en base64) por WhatsApp o lo que la persona escoja. */
export async function compartir(url, nombre, text) {
  try {
    if (nativo) { const { uri } = await plugin("Filesystem").writeFile({ path: nombre, data: url.split(",")[1], directory: "CACHE" }); return void await plugin("Share").share({ text, files: [uri] }); }
    const f = new File([await (await fetch(url)).blob()], nombre, { type: nombre.endsWith("pdf") ? "application/pdf" : "image/png" });
    if (navigator.canShare?.({ files: [f] })) return void await navigator.share({ files: [f], text });
    const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = nombre; a.click(); return "bajado";
  } catch {}
}
