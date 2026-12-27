// Fotos de trabajos. Viven solo en este teléfono, aparte de la agenda: no viajan en las copias.
const LADO = 1280; let base = null; const vistas = new Map();
const abre = () => base ||= new Promise((ok, mal) => { const r = indexedDB.open('silla-fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'id' }).createIndex('cli', 'cli'); r.onsuccess = () => ok(r.result); r.onerror = () => { base = null; mal(r.error); }; });
const pide = async (modo, f) => { const t = (await abre()).transaction('f', modo), q = f(t.objectStore('f')); return new Promise((ok, mal) => { t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => mal(t.error); }); };

/** Lo ya leído de esa persona, sin esperar. undefined si falta leerlo. */
export const vistasDe = cli => vistas.get(cli);
/** Fotos de una persona, de la más nueva a la más vieja: [{ id, d, url }]. */
export async function de(cli) {
  if (!vistas.has(cli)) { let l = []; try { l = await pide('readonly', o => o.index('cli').getAll(cli)); } catch { /* sin almacenamiento */ } vistas.set(cli, l.sort((a, b) => b.t - a.t).map(({ id, d, cual }) => ({ id, d, url: URL.createObjectURL(cual) }))); }
  return vistas.get(cli);
}
const olvida = cli => { for (const f of vistas.get(cli) || []) URL.revokeObjectURL(f.url); vistas.delete(cli); };

// Chrome 83 (Android 11 sin actualizar) no conoce 'from-image' y falla: ahí la abre un <img>, que ya respeta el giro de la foto.
const mapa = f => createImageBitmap(f, { imageOrientation: 'from-image' }).catch(async () => { const i = new Image(), u = URL.createObjectURL(f); try { i.src = u; await i.decode(); return i; } finally { URL.revokeObjectURL(u); } });
/** Guarda la foto más liviana: 1280 px por lado bastan para ver un diseño. */
export async function pon(cli, d, archivo) {
  const m = await mapa(archivo), k = Math.min(1, LADO / Math.max(m.width, m.height)), c = document.createElement('canvas');
  c.width = Math.round(m.width * k); c.height = Math.round(m.height * k); c.getContext('2d').drawImage(m, 0, 0, c.width, c.height); m.close?.();
  const cual = await new Promise((ok, mal) => c.toBlob(b => b ? ok(b) : mal(new Error('foto')), 'image/jpeg', .82)), t = Date.now();
  await pide('readwrite', o => o.put({ id: `${t}-${Math.random().toString(36).slice(2, 7)}`, cli, d, t, cual })); olvida(cli);
}
export async function quita(cli, id) { const f = await pide('readonly', o => o.get(id)); await pide('readwrite', o => o.delete(id)); olvida(cli); return f; }
export async function regresa(f) { await pide('readwrite', o => o.put(f)); olvida(f.cli); }
/** Pasa las fotos de una ficha a otra (todas, o solo esas) y dice cuáles pasó, para poder regresarlas. */
export async function pasa(de1, a, solo) { try { const l = (await pide('readonly', o => o.index('cli').getAll(de1))).filter(f => !solo || solo.includes(f.id)); if (l.length) await pide('readwrite', o => { let q; for (const f of l) q = o.put({ ...f, cli: a }); return q; }); olvida(de1); olvida(a); return l.map(f => f.id); } catch { return []; } }
export async function borraDe(cli) { try { for (const f of await de(cli)) await pide('readwrite', o => o.delete(f.id)); } catch { /* nada que borrar */ } olvida(cli); }
/** Las fotos de alguien borrado se quitan al volver a abrir la app: mientras tanto se puede deshacer. */
const BASURA = 'silla-fotos-fuera', fuera = () => { try { return JSON.parse(localStorage.getItem(BASURA)) || []; } catch { return []; } };
export function basura(cli, va = true) { const l = fuera().filter(q => q !== cli); if (va) l.push(cli); try { l.length ? localStorage.setItem(BASURA, JSON.stringify(l)) : localStorage.removeItem(BASURA); } catch { /* sin almacenamiento */ } }
export async function vacia() { for (const q of fuera()) { await borraDe(q); basura(q, false); } }
