// Lo que piden los invitados. Son palabras de las lecciones, de las más fáciles a las más largas: lo leído aquí también cuenta allá.
import { UNIDADES } from "./datos.js";
const ORDEN = "sopa mapa pera luna pelota tomate sol pan maleta nota rosa casa cama taco limón elote copa sal corona melón camisa pastel queso dado casco moneda bota nube paquete banano sandía barco vaso libro huevo llave globo piña zapato mango canasta reloj helado café bandera guitarra sombrero tren candado barrilete".split(" ");
const P = Object.fromEntries(UNIDADES.flatMap(u => u.palabras.map(p => [p.t, p])));
export const REGALOS = ORDEN.map(w => P[w]).filter(Boolean).map(p => ({ t: p.t, s: p.s, img: `img/${[...p.e].map(c => c.codePointAt(0).toString(16)).join("-")}.webp` }));
export const esRegalo = Object.fromEntries(REGALOS.map(r => [r.t, r]));
const fuente = r => { const x = globalThis.LEO_IMG?.[r.img.slice(4, -5)]; return x ? "data:image/webp;base64," + x : r.img; }; // la versión de enlace trae los dibujos en un solo archivo
export const cosa = r => `<img class="cosa-r" src="${fuente(r)}" alt="" draggable="false">`;
// Cómo se pide en una frase: "quiere sopa", "quiere un mapa", "quiere una pera", "quiere la luna".
const SIN = new Set("sopa pan sal queso café helado".split(" ")), UNA = new Set("pera pelota maleta nota rosa casa cama copa corona camisa moneda bota nube sandía llave piña canasta bandera guitarra".split(" ")), UNICO = { luna: "la", sol: "el" };
export const articulo = w => SIN.has(w) ? "" : UNICO[w] || (UNA.has(w) ? "una" : "un");
