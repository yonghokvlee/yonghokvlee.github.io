// Lo que depende del teléfono: compartir, recordatorio, botón atrás y copia de respaldo.
const K = window.Capacitor, Q = K?.Plugins || {};
export const nativo = !!K?.isNativePlatform?.();
// Al pasar de una página a otra, Capacitor contesta la primera llamada a la página anterior y esa respuesta se pierde. Se gasta una aquí.
if (nativo) Q.App?.getInfo?.().catch(() => { });
export const guardar = S => { if (nativo) Q.Preferences?.set({ key: 'cartas', value: JSON.stringify(S) }).catch(() => { }); };
export async function leer() { if (!nativo) return null; try { return JSON.parse((await Promise.race([Q.Preferences.get({ key: 'cartas' }), new Promise(r => setTimeout(r, 1500, {}))])).value || 'null'); } catch { return null; } }
export const whatsapp = t => { const u = 'https://wa.me/?text=' + encodeURIComponent(t); window.open(u, '_blank'); };
export async function compartirImagen(url, texto) {
  if (nativo) { const { uri } = await Q.Filesystem.writeFile({ path: 'te-cache.png', data: url.split(',')[1], directory: 'CACHE' }); return Q.Share.share({ text: texto, files: [uri] }); }
  const f = new File([Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0))], 'te-cache.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f], text: texto });
  const a = document.createElement('a'); a.href = url; a.download = 'te-cache.png'; a.click();
}
export async function compartirFoto(url, texto) { const { uri } = await Q.Filesystem.writeFile({ path: 'te-cache.jpg', data: url.split(',')[1], directory: 'CACHE' }); return Q.Share.share({ text: texto, files: [uri] }); }
export async function permiso() { try { return (await Q.LocalNotifications.requestPermissions()).display === 'granted'; } catch { return false; } }
// isExactNotification: false evita que Android abra la pantalla de ajustes "Alarmas y recordatorios".
// Siete días de recordatorios con la pregunta de cada día. Si la persona no vuelve en una semana, se callan solos.
export async function recordar(S, dias, X) {
  if (!nativo || !Q.LocalNotifications) return;
  const { preguntaDe, fecha } = await import('./motor.js');
  try {
    await Q.LocalNotifications.cancel({ notifications: [1, 2, 3, 4, 5, 6, 7].map(id => ({ id })) }); if (!S.aviso) return;
    await Q.LocalNotifications.schedule({ notifications: [1, 2, 3, 4, 5, 6, 7].map(n => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(+S.aviso, 0, 0, 0); return { id: n, isExactNotification: false, title: X.hoy, body: dias[preguntaDe(fecha(d))].q, schedule: { at: d, allowWhileIdle: true } }; }) });
  } catch { }
}
export const atras = f => { if (nativo) Q.App?.addListener('backButton', f); };
export const cerrar = () => Q.App?.minimizeApp?.();
