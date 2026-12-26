// Lo que depende del teléfono: guardar y compartir. En la web usa lo equivalente del navegador.
const C = window.Capacitor, nativo = !!C?.isNativePlatform?.(), P = n => C.Plugins[n] || C.registerPlugin(n);
const N = nativo ? { pref: P('Preferences'), fs: P('Filesystem'), comp: P('Share'), wa: P('WhatsApp') } : null;
export async function leer(k) { return nativo ? (await N.pref.get({ key: k })).value : localStorage.getItem(k); }
export async function guardar(k, v) { if (nativo) await N.pref.set({ key: k, value: v }); else localStorage.setItem(k, v); }
// Lo mismo en otro archivo: las copias del libro no pueden dañarse junto con él
export async function leerAparte(k) { if (!nativo) return localStorage.getItem('membrete-' + k); try { return (await N.fs.readFile({ path: `libro/${k}.json`, directory: 'DATA', encoding: 'utf8' })).data || null; } catch { return null; } }
export async function guardarAparte(k, v) { if (nativo) await N.fs.writeFile({ path: `libro/${k}.json`, data: v, directory: 'DATA', encoding: 'utf8', recursive: true }); else localStorage.setItem('membrete-' + k, v); }
// Fotos: en archivos aparte, para no cargar con ellas al abrir la app
export async function leerFoto(k) { if (!nativo) return localStorage.getItem('foto-' + k); try { return (await N.fs.readFile({ path: `fotos/${k}.txt`, directory: 'DATA', encoding: 'utf8' })).data; } catch { return null; } }
export async function guardarFoto(k, v) { if (nativo) await N.fs.writeFile({ path: `fotos/${k}.txt`, data: v, directory: 'DATA', encoding: 'utf8', recursive: true }); else localStorage.setItem('foto-' + k, v); }
export async function borrarFoto(k) { if (!nativo) return localStorage.removeItem('foto-' + k); try { await N.fs.deleteFile({ path: `fotos/${k}.txt`, directory: 'DATA' }); } catch { } }
const b64 = blob => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = mal; r.readAsDataURL(blob); });
// Qué WhatsApp hay en el teléfono (normal, de negocios o ninguno)
export async function whats() { if (!nativo) return []; try { return (await N.wa.cuales()).paquetes || []; } catch { return []; } }
const volver = () => new Promise(o => { if (!document.hidden) return o(); const f = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', f); o(); } }; document.addEventListener('visibilitychange', f); });
// Devuelve 'enviado', 'descargado', 'vista' o 'no' (la persona se arrepintió)
export async function compartir(blob, nombre, texto, wa) {
  if (window.SOLO_VISTA) return 'vista'; // vista publicada: ahí el navegador no deja sacar archivos
  if (nativo) {
    const { uri } = await N.fs.writeFile({ path: 'hojas/' + nombre, data: await b64(blob), directory: 'CACHE', recursive: true });
    if (wa) try { await N.wa.enviar({ paquete: wa, archivo: uri, texto }); await volver(); return 'enviado'; } catch (e) { console.warn(e); } // si no abrió, queda la lista de siempre
    try { await N.comp.share({ text: texto, files: [uri] }); return 'enviado'; } catch (e) { if (/cancel/i.test(e?.message || e)) return 'no'; throw e; }
  }
  const f = new File([blob], nombre, { type: blob.type });
  if (navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f], text: texto }); return 'enviado'; } catch (e) { if (e.name === 'AbortError') return 'no'; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return 'descargado';
}
// El mismo contenido, escrito como mensaje
export async function mandaTexto(texto) {
  if (window.SOLO_VISTA) return 'vista'; const no = e => e?.name === 'AbortError' || /cancel/i.test(e?.message || e);
  if (nativo) try { await N.comp.share({ text: texto }); return 'enviado'; } catch (e) { if (no(e)) return 'no'; throw e; }
  if (navigator.share) try { await navigator.share({ text: texto }); return 'enviado'; } catch (e) { if (no(e)) return 'no'; }
  try { await navigator.clipboard.writeText(texto); } catch { const x = document.createElement('textarea'); x.value = texto; document.body.append(x); x.select(); const ok = document.execCommand('copy'); x.remove(); if (!ok) throw new Error('copiar'); }
  return 'copiado';
}
