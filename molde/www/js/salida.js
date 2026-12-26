// Entrega del PDF: impresión y envío nativos en Android, descarga en la web.
const nativo = () => globalThis.Capacitor?.isNativePlatform?.() ? globalThis.Capacitor.Plugins.Impresora : null;
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
export async function imprimir(bytes, nombre, papel) {
  const n = nativo(); if (n) return n.imprimir({ datos: b64(bytes), nombre, papel });
  return enviar(bytes, nombre);
}
export const enNativo = () => !!nativo();
export const cayoAntes = async () => { try { return !!(await nativo()?.cayo?.())?.si; } catch { return false; } };
export const enviarDxf = (bytes, nombre) => enviar(bytes, nombre, '', 'dxf');
export async function enviar(bytes, nombre, papel, tipo = 'pdf') {
  const n = nativo(); if (n) return n.enviar({ datos: b64(bytes), nombre, tipo });
  const f = new File([bytes], `${nombre}.${tipo}`, { type: tipo === 'jpg' ? 'image/jpeg' : `application/${tipo}` });
  if (globalThis.GUARDAR) return globalThis.GUARDAR(f); // la página de prueba guarda a su manera (scripts/vista-previa.mjs)
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') throw e; } }
  const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
// Texto coreano como imagen de 1 bit (Helvetica no trae esas letras)
const TL = 96, fuente = neg => `${neg ? 700 : 400} ${TL}px "Noto Sans CJK KR","Noto Sans KR","Malgun Gothic",sans-serif`, anchoL = (x, s) => Math.ceil((Math.ceil(x.measureText(s).width) + 4) / 8) * 8;
let regla;
export function letras(s, neg) {
  const T = TL, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), f = fuente(neg);
  x.font = f; const W = anchoL(x, s), H = Math.ceil(T * 1.3); c.width = W; c.height = H; x.font = f; x.textBaseline = 'alphabetic'; x.fillText(s, 2, T);
  const d = x.getImageData(0, 0, W, H).data, bits = new Uint8Array(W / 8 * H);
  for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 110) bits[i >> 3] |= 128 >> (i & 7);
  return { w: W, h: H, bits, razon: W / T, alto: H / T, baja: (H - T) / T };
}
letras.mide = (s, neg) => { regla ??= document.createElement('canvas').getContext('2d'); regla.font = fuente(neg); return anchoL(regla, s) / TL; };
