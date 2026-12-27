// Recordatorio diario, solo si el adulto lo pide. Fuera del teléfono no hace nada.
const nat = () => globalThis.Capacitor?.isNativePlatform?.(), plug = n => nat() ? (globalThis.capacitorExports || globalThis.Capacitor).registerPlugin(n) : null;
export const puede = () => !!nat();
export async function permiso() { try { return (await plug("LocalNotifications").requestPermissions()).display === "granted"; } catch { return false; } }
// isExactNotification: false: con alarma exacta, Android 12+ saca a la persona a los ajustes del teléfono.
// Se programan siete días y se renuevan al leer: si dejan la app, los avisos se acaban solos.
export async function programa(D, t, letra) {
  const N = plug("LocalNotifications"); if (!N) return;
  try {
    await N.cancel({ notifications: Array.from({ length: 7 }, (_, i) => ({ id: i + 1 })) }); if (D.aviso === null) return;
    const l = []; for (let i = 1; i <= 7; i++) { const d = new Date(); d.setDate(d.getDate() + i); d.setHours(D.aviso, 0, 0, 0); l.push({ id: i, title: t("avisoT"), body: `${t("avisoC")} ${letra}`, schedule: { at: d }, isExactNotification: false }); }
    await N.schedule({ notifications: l });
  } catch { /* sin permiso */ }
}
// Botón atrás de Android: fn() dice si la app lo resolvió; si no, se cierra.
export function atras(fn) { const A = plug("App"); A?.addListener("backButton", () => { if (!fn()) A.exitApp(); }); }
// Vibración corta al acertar; un poco más larga al terminar la lección. Solo en el teléfono.
export function vibra(fin) { const H = plug("Haptics"); if (H) (fin ? H.notification({ type: "SUCCESS" }) : H.impact({ style: "LIGHT" })).catch(() => {}); }
