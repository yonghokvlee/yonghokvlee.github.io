// Decide qué se come. Sin pantalla: solo reglas, para poder probarlas solas.
import { PLATOS } from './platos.js';
import { IGUAL, DE_CAJON } from './ingredientes.js';

const FUERTE = new Set(['pollo', 'pechuga', 'res', 'hueso', 'bistec', 'molida', 'chorizo', 'mojarra', 'huevo', 'frijol', 'lentejas', 'espagueti', 'platano', 'guicoyito']);

// Los platos más de aquí salen un poco más seguido.
const CHAPIN = new Set(['hilachas', 'jocon', 'enchiladas', 'caldo_res', 'pollo_crema', 'chiles_rellenos', 'carne_asada', 'chapin']);

export const clave = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
export const sumar = (f, n) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + n, 12);
const azar = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

export const tiene = (casa, ing) => casa.includes(ing) || casa.includes(IGUAL[ing]);
export const faltan = (id, casa) => PLATOS[id].i.map((x) => x[0]).filter((x) => !tiene(casa, x) && !DE_CAJON.includes(x));
export const usados = (id, casa) => PLATOS[id].i.map((x) => x[0]).filter((x) => tiene(casa, x));

// `vistos` va del más viejo al más nuevo: cuanto más reciente, menos se repite.
// Platos ordenados del mejor al peor para una comida de un día.
// Si alguien dijo qué tiene, en el almuerzo también vale un plato de cena: mejor eso que mandar a comprar.
export function ordenar({ fecha, comida, casa = [], quitados = [], gustan = [], recientes = [], vistos = [], ayer = null, rapido = false }) {
  const dia = clave(fecha), finde = [0, 6].includes(fecha.getDay());
  const caben = Object.keys(PLATOS).filter((id) => (PLATOS[id].c.includes(comida) || (casa.length && comida === 'a')) && (!rapido || PLATOS[id].t <= 30));
  const quedan = caben.filter((id) => !quitados.includes(id));
  return (quedan.length ? quedan : caben) // aunque hayan quitado todo, algo hay que comer
    .map((id) => {
      const p = PLATOS[id];
      let n = azar(dia + comida + id) * 2;
      if (ayer && PLATOS[ayer]?.g === p.g) n -= 1.5;
      if (gustan.includes(id)) n += .7;
      if (CHAPIN.has(id)) n += .5;
      if (p.t > 60 && !finde) n -= 1.2;
      if (casa.length) {
        const u = usados(id, casa);
        if (!u.length) return [id, n - 100 - (recientes.includes(id) ? 9 : 0)]; // al final, para que "Otra idea" no se acabe
        n = n * .4 + u.reduce((s, x) => s + (FUERTE.has(x) ? 3 : 1.2), 0) - (PLATOS[id].c.includes(comida) ? 0 : 1.5) - faltan(id, casa).reduce((s, x) => s + (FUERTE.has(x) ? 4 : .8), 0);
      }
      if (recientes.includes(id)) n -= casa.length ? 9 : 5;
      else if (vistos.includes(id)) n -= Math.max(0, 9 - 1.4 * (vistos.length - 1 - vistos.lastIndexOf(id))) * (casa.length ? 1 : .5);
      return [id, n];
    })
    .sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}

// Siete almuerzos seguidos sin repetir plato ni ingrediente fuerte dos días seguidos.
export function semana({ desde, plan = {}, quitados = [], gustan = [], recientes = [] }) {
  const r = {}; let ayer = null; const ya = [...recientes];
  for (let k = 0; k < 7; k++) {
    const f = sumar(desde, k), d = clave(f);
    r[d] = plan[d] && PLATOS[plan[d]] && !quitados.includes(plan[d]) ? plan[d] : ordenar({ fecha: f, comida: 'a', quitados, gustan, recientes: [...ya, ...Object.values(plan)], ayer })[0];
    ayer = r[d]; ya.push(r[d]);
  }
  return r;
}

const ENTERO = new Set(['huevo', 'chorizo', 'mojarra', 'tortilla', 'tostada', 'platano']);
export const cantidad = (id, q, medida, gente) => {
  const x = q * gente / 4;
  if (medida === 'lb' || medida === 't') return Math.max(.25, Math.round(x * 4) / 4);
  if (medida || ENTERO.has(id)) return Math.max(1, Math.ceil(x - .01));
  return Math.max(.5, Math.ceil(x * 2 - .01) / 2);
};

// Cómo se pide en la tienda lo que en la receta va en tazas o dientes.
const POR_LIBRA = { arroz: 2.25, harina: 3.5, pan: 4, fideo: 4 };
export function paraComprar({ id, q, u }) {
  if (POR_LIBRA[id]) return { q: Math.ceil(q / POR_LIBRA[id] * 2) / 2, u: 'lb' };
  if (u === 'd') return { q: Math.ceil(q / 10), u: 'z' };
  if (u === 'c') return { q: 0 };
  return { q: u ? q : Math.ceil(q), u };
}
