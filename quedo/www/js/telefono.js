// Lo que depende del teléfono: guardar, compartir, recordatorio y botón atrás.
import { t } from './i18n.js';
const K = window.Capacitor, nativo = !!K?.isNativePlatform?.(), P = n => K.registerPlugin(n);
const Pref = nativo && P('Preferences'), Avisos = nativo && P('LocalNotifications'), Arch = nativo && P('Filesystem'), Comp = nativo && P('Share'), App = nativo && P('App'), Widget = nativo && P('Widget');
const CLAVE = 'mequedo';
export async function leer() {
  const L = []; try { L.push(localStorage.getItem(CLAVE)); } catch { } if (nativo) try { L.unshift((await Pref.get({ key: CLAVE })).value); } catch { }
  for (const x of L) try { const S = JSON.parse(x); if (S?.v) return S; } catch { }
  return null;
}
export const guardar = (S, w) => { const x = JSON.stringify(S); try { localStorage.setItem(CLAVE, x); } catch { } if (nativo) Pref.set({ key: CLAVE, value: x }).then(() => Pref.set({ key: 'widget', value: JSON.stringify(w) })).then(() => Widget.refrescar()).catch(() => { }); };
let widgetOk = false; if (nativo) Widget.puede().then(r => widgetOk = r.si).catch(() => { });
export const hayWidget = () => widgetOk, ponerWidget = () => Widget.poner().catch(() => { });

export async function compartir(nombre, tipo, datos) { // datos: texto o data:url
  const url = datos.startsWith('data:'), b64 = url ? datos.split(',')[1] : btoa(String.fromCharCode(...new TextEncoder().encode(datos)).toString());
  if (nativo) { const { uri } = await Arch.writeFile({ path: nombre, data: b64, directory: 'CACHE' }); try { await Comp.share({ files: [uri] }); } catch { } return; }
  const f = new File([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], nombre, { type: tipo });
  if (navigator.canShare?.({ files: [f] })) try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// Al borrar todo, también se van los archivos que quedaron de compartir
export async function limpiar() {
  if (!nativo) return;
  try { for (const f of (await Arch.readdir({ path: '', directory: 'CACHE' })).files) if (f.name.startsWith('me-quedo')) await Arch.deleteFile({ path: f.name, directory: 'CACHE' }); } catch { }
}
export const puedeAvisar = nativo;
export async function permiso() { try { return (await Avisos.requestPermissions()).display === 'granted'; } catch { return false; } }
// Un solo aviso por salida, sin sonido ni vibración: puede llegar cuando todavía va manejando.
export async function avisar(cuando) {
  if (!nativo) return;
  try {
    await Avisos.cancel({ notifications: [{ id: 1 }] }); if (!cuando) return;
    await Avisos.createChannel({ id: 'cierre', name: t('recordar'), importance: 2, vibration: false });
    await Avisos.schedule({ notifications: [{ id: 1, channelId: 'cierre', isExactNotification: false, title: t('avTit'), body: t('avTxt'), schedule: { at: cuando, allowWhileIdle: true } }] });
  } catch { }
}
export const alAtras = f => { if (nativo) App.addListener('backButton', f); };
export const minimizar = () => { if (nativo) App.minimizeApp(); };
