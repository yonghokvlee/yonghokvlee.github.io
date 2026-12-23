// Lo que depende del teléfono: copia de respaldo, voz, aviso diario, compartir y botón atrás.
const K = window.Capacitor, Q = K?.Plugins || {};
export const nativo = !!K?.isNativePlatform?.();
export const puedeMandar = !window.SIN_MANDAR; // la copia de prueba en un solo archivo no puede compartir
export const guardar = t => { if (nativo) Q.Preferences?.set({ key: 'mantelito', value: t }).catch(() => { }); };
export async function leer() { if (!nativo) return null; try { return JSON.parse((await Q.Preferences.get({ key: 'mantelito' })).value || 'null'); } catch { return null; } }
const VOZ = { es: 'es-US', en: 'en-US', ko: 'ko-KR' };
export const hayVoz = () => nativo ? !!Q.TextToSpeech : 'speechSynthesis' in window;
export function decir(texto, idioma) {
  if (nativo) return Q.TextToSpeech?.stop().catch(() => { }).then(() => Q.TextToSpeech.speak({ text: texto, lang: VOZ[idioma], rate: .9 })).catch(() => { });
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(texto); u.lang = VOZ[idioma]; u.rate = .9; speechSynthesis.speak(u); } catch { }
}
export const callar = () => { try { nativo ? Q.TextToSpeech?.stop().catch(() => { }) : speechSynthesis.cancel(); } catch { } };
export async function compartir(url, texto) {
  if (nativo) { const { uri } = await Q.Filesystem.writeFile({ path: 'mantelito.png', data: url.split(',')[1], directory: 'CACHE' }); return Q.Share.share({ text: texto, files: [uri] }); }
  const f = new File([Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0))], 'mantelito.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f], text: texto });
  const a = document.createElement('a'); a.href = url; a.download = 'mantelito.png'; a.click();
}
export async function permiso() { try { return (await Q.LocalNotifications.requestPermissions()).display === 'granted'; } catch { return false; } }
// Siete avisos, uno por día, que se renuevan al abrir la app. Si la persona deja de entrar, se callan solos.
// isExactNotification: false evita que Android abra la pantalla de "Alarmas y recordatorios".
export async function avisar(hora, titulo, cuerpo, hechoHoy) {
  if (!nativo || !Q.LocalNotifications) return; const ids = [0, 1, 2, 3, 4, 5, 6, 7];
  try {
    await Q.LocalNotifications.cancel({ notifications: ids.map(id => ({ id: id + 1 })) }); if (hora == null) return;
    const notifications = ids.map(n => { const at = new Date(); at.setDate(at.getDate() + n); at.setHours(hora, 0, 0, 0); return { id: n + 1, isExactNotification: false, title: titulo, body: cuerpo, schedule: { at, allowWhileIdle: true } }; })
      .filter(x => x.schedule.at > new Date() && !(hechoHoy && x.id === 1));
    await Q.LocalNotifications.schedule({ notifications });
  } catch { }
}
export const atras = f => { if (nativo) Q.App?.addListener('backButton', f); };
export const cerrar = () => Q.App?.minimizeApp?.();
