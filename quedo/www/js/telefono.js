// Lo que depende del teléfono: guardar, compartir y botón atrás.
import { t } from './i18n.js';
import { rescatar } from './cuentas.js';
const K = window.Capacitor, nativo = !!K?.isNativePlatform?.(), P = n => K.registerPlugin(n);
const Pref = nativo && P('Preferences'), Arch = nativo && P('Filesystem'), Comp = nativo && P('Share'), App = nativo && P('App');
// Tres lugares: lo de ahora, cómo estaba al abrir la app la última vez, y lo dañado si algún día se daña
const CLAVE = 'mequedo', ANTES = 'mequedo.antes', ROTO = 'mequedo.roto';
const lee = async k => { const L = []; if (nativo) try { L.push((await Pref.get({ key: k })).value); } catch { } try { L.push(localStorage.getItem(k)); } catch { } return L; };
let falla = () => { }, avisado = false;
async function pon(k, x) { // devuelve si quedó guardado en el lugar que cuenta
  let web = true; try { localStorage.setItem(k, x); } catch { web = false; } if (!nativo) return web;
  try { await Pref.set({ key: k, value: x }); return true; } catch { return false; }
}
export async function leer() {
  const A = await lee(CLAVE), r = rescatar([...A, ...await lee(ANTES)]);
  if (r.mal) { r.crudo = A.find(x => x) || ''; await pon(ROTO, r.crudo); } // lo dañado se aparta antes de escribir encima
  if (r.S && r.S.dias.length) pon(ANTES, JSON.stringify({ ...r.S, g: 1 })); return r;
}
export const alFallar = f => falla = f;
export const roto = async () => (await lee(ROTO)).find(x => x) || '';
export const guardar = async S => { const ok = await pon(CLAVE, JSON.stringify({ ...S, g: Date.now() })); if (ok) avisado = false; else if (!avisado) { avisado = true; falla(); } return ok; };
export async function olvidar() { for (const k of [ANTES, ROTO]) { try { localStorage.removeItem(k); } catch { } if (nativo) try { await Pref.remove({ key: k }); } catch { } } }

export async function compartir(nombre, tipo, datos) { // datos: texto o data:url
  const url = datos.startsWith('data:'), b64 = url ? datos.split(',')[1] : btoa(String.fromCharCode(...new TextEncoder().encode(datos)).toString());
  if (nativo) { const { uri } = await Arch.writeFile({ path: nombre, data: b64, directory: 'CACHE' }); try { await Comp.share({ files: [uri] }); } catch { } return; }
  const f = new File([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], nombre, { type: tipo });
  if (navigator.canShare?.({ files: [f] })) try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true; // quedó en las descargas
}
// Al borrar todo, también se van los archivos que quedaron de compartir
export async function limpiar() {
  if (!nativo) return;
  try { for (const f of (await Arch.readdir({ path: '', directory: 'CACHE' })).files) if (f.name.startsWith('me-quedo')) await Arch.deleteFile({ path: f.name, directory: 'CACHE' }); } catch { }
}
export const esApp = nativo;
export const alAtras = f => { if (nativo) App.addListener('backButton', f); };
export const minimizar = () => { if (nativo) App.minimizeApp(); };
