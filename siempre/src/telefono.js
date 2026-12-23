// Lo que depende del teléfono: avisos, compartir y pasar la tienda a otro aparato. En el navegador casi todo se apaga solo.
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
const nativo = Capacitor.isNativePlatform();
export const hayAvisos = () => nativo;
// Un aviso mañana, otro a los tres días y otro a los siete; si nadie vuelve, ya no se manda nada. Cada visita los acomoda de nuevo.
export async function programar(si, x, ahora) {
  if (!nativo) return false;
  try {
    await LocalNotifications.cancel({ notifications: [1, 2, 3].map(id => ({ id })) }); if (!si) return false;
    if ((await LocalNotifications.requestPermissions()).display !== 'granted') return false;
    await LocalNotifications.schedule({ notifications: [1, 3, 7].map((d, i) => { const at = new Date(ahora); at.setDate(at.getDate() + d); at.setHours(Math.max(9, Math.min(20, at.getHours())), 0, 0, 0); return { id: i + 1, title: x.t, body: x.b[i], schedule: { at, allowWhileIdle: false } }; }) }); return true;
  } catch { return false; }
}
export async function compartirImagen(c, texto, nombre) {
  try {
    if (nativo) { const { uri } = await Filesystem.writeFile({ path: nombre + '.jpg', data: c.toDataURL('image/jpeg', 0.9).split(',')[1], directory: Directory.Cache }); await Share.share({ text: texto, files: [uri] }); return; }
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9)), f = new File([b], nombre + '.jpg', { type: 'image/jpeg' });
    if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], text: texto }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre + '.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } catch {}
}
// La partida comprimida en letras y números, con una suma para notar si falta un pedazo.
const suma = x => { let a = 7; for (const b of x) a = (a * 31 + b) >>> 0; return a.toString(36); };
const pasa = async (b, T) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(T)).arrayBuffer());
export async function aCodigo(p) { const b = await pasa(new TextEncoder().encode(JSON.stringify(p)), new CompressionStream('deflate-raw')); return 'LDS.' + btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '') + '.' + suma(b); }
export async function deCodigo(x) { try { const [a, d, s] = x.replace(/\s/g, '').split('.'); if (a !== 'LDS') return null; const b = Uint8Array.from(atob(d.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); if (suma(b) !== s) return null; const p = JSON.parse(new TextDecoder().decode(await pasa(b, new DecompressionStream('deflate-raw')))); return p && p.v === 3 && Number.isFinite(p.dinero) && Array.isArray(p.mejoras) && p.vecinos ? p : null; } catch { return null; } }
