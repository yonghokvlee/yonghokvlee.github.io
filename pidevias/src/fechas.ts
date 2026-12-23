/** "25/12/2027" a "2027-12-25". Devuelve null si la fecha no existe. */
export function leerFecha(s: string): string | null {
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (!m) return null;
  const [d, me, a] = [Number(m[1]), Number(m[2]), Number(m[3])], f = new Date(a, me - 1, d);
  return f.getFullYear() === a && f.getMonth() === me - 1 && f.getDate() === d ? `${a}-${String(me).padStart(2, '0')}-${String(d).padStart(2, '0')}` : null;
}
export const mostrarFecha = (iso: string) => iso.split('-').reverse().join('/');
export const aFecha = (iso: string, hora = 9) => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d, hora); };
/** Pone las barras mientras se escribe. */
export const conBarras = (s: string) => { const n = s.replace(/\D/g, '').slice(0, 8); return n.length > 4 ? `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}` : n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n; };
