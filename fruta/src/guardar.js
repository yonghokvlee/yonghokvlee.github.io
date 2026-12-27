// Avance guardado en el teléfono. Nada sale del aparato.
import { olvidar } from './fantasma.js';
const CLAVE = 'fruta1';
const vacio = () => ({ v: 1, idioma: null, animal: null, niveles: {}, secretos: {}, probadas: {}, mapa: 1, mapaX: {}, doradas: {}, op: { musica: 1, efectos: 1, guia: 0, vibra: 1 }, vistos: {}, sombrero: null, sombreros: {}, estela: 0, estelas: {}, seg: 0, hoy: {}, sinfin: { mejores: [], n: 0 }, subida: null });
export let G = vacio();
export function abrir() { try { const d = JSON.parse(localStorage.getItem(CLAVE)); if (d && d.v === 1) G = { ...vacio(), ...d, op: { ...vacio().op, ...d.op } }; if (typeof G.mapaX !== 'object' || !G.mapaX) G.mapaX = {}; if (G.pend) { const q = G.pend; delete G.pend; anotar(q.id, q.r, q.a); } } catch { /* primera vez */ } return G; }
export function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(G)); } catch { /* modo privado */ } }
export function borrar() { const i = G.idioma, o = G.op; G = { ...vacio(), idioma: i, op: o }; olvidar(); guardar(); }
// Guarda los cinco mejores puntajes de cada árbol, con el animal que los hizo.
export function anotar(id, r, animal) {
  const n = (G.niveles[id] ||= { mejores: [], hojas: [false, false, false] });
  const antes = n.mejores[0]?.p || 0, marca = { p: r.puntos, a: animal, s: Math.round(r.segundos) };
  n.mejores = n.mejores.filter((q) => q.p !== marca.p || q.a !== animal); // un empate exacto no ocupa dos renglones
  n.mejores.push(marca); n.mejores.sort((a, b) => b.p - a.p); n.mejores = n.mejores.slice(0, 5);
  const nuevas = r.hojas.map((h, i) => h && !n.hojas[i]); n.hojas = n.hojas.map((h, i) => h || r.hojas[i]); n.hecho = true;
  guardar();
  return { record: r.puntos > antes && antes > 0, puesto: n.mejores.indexOf(marca), mejores: n.mejores, nuevas, hojas: n.hojas };
}
