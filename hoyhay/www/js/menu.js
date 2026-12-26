// Decide qué se come. Sin pantalla: solo reglas, para poder probarlas solas.
import { PLATOS } from './platos.js';
import { IGUAL } from './ingredientes.js';

export const clave = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
export const sumar = (f, n) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + n, 12);
const azar = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

export const tiene = (casa, ing) => casa.includes(ing) || casa.includes(IGUAL[ing]);

// De un día a otro cansa repetir pollo; res y molida también se parecen.
const PARECE = { molida: 'res', chorizo: 'cerdo', huevo: 'huevo', legumbre: 'frijol' };
const distancia = (a, b) => Math.round(Math.abs(new Date(a + 'T12:00') - new Date(b + 'T12:00')) / 864e5);

// Cuántos días hace (antes de esa fecha) que no se come. null = no está anotado.
export function hace(id, d, diario) {
  const l = Object.keys(diario).filter((x) => x < d && diario[x] === id).sort();
  return l.length ? distancia(l.at(-1), d) : null;
}

// Sus propias comidas, de la que más toca a la que menos. `diario` es { fecha: plato }, pasado y futuro.
export function rotar({ fecha, comidas, diario, g = null }) {
  const d = clave(fecha), sem = fecha.getDay(), finde = sem === 0 || sem === 6, cerca = Object.entries(diario).filter(([x]) => x !== d);
  return comidas.filter((id) => PLATOS[id] && (!g || PLATOS[id].g === g || PARECE[PLATOS[id].g] === g)).map((id) => {
    const p = PLATOS[id];
    const veces = cerca.filter((x) => x[1] === id).map((x) => distancia(x[0], d));
    const lejos = Math.min(24, ...veces); // lo no anotado cuenta como "hace rato"
    let n = lejos / 6 + azar(d + id) * 1.3 - (lejos < 5 ? (5 - lejos) * 2 : 0);
    for (const [x, otro] of cerca) {
      const k = distancia(x, d), q = PLATOS[otro]?.g;
      if (k > 2 || !q || q === 'otro') continue;
      if (q === p.g) n -= k === 1 ? 3 : 1; else if ((PARECE[q] || q) === (PARECE[p.g] || p.g)) n -= k === 1 ? 1.5 : .4;
    }
    if (p.t > 60 && !finde) n -= 1;
    if (p.g === 'fuera') n -= finde ? .5 : 2.5;
    if (p.dias) n += p.dias.includes(sem) ? (lejos >= 6 ? 5 : 0) : -4;
    return [id, n];
  }).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}

// Tres para escoger: la que más toca, otra de distinta cosa y una que no hacen en su casa.
export function tres({ fecha, comidas, nuevas, diario, g, ya = [] }) {
  const suyas = rotar({ fecha, comidas, diario, g }), quedan = suyas.filter((x) => !ya.includes(x)), otras = rotar({ fecha, comidas: nuevas, diario, g }).filter((x) => !ya.includes(x));
  const uno = quedan[0], dos = quedan.find((x) => x !== uno && (g || PLATOS[x].g !== PLATOS[uno].g)) || quedan[1];
  const l = [uno, dos].filter(Boolean);
  l.push(...otras.filter((x) => g || !l.some((y) => PLATOS[y].g === PLATOS[x].g)).slice(0, 3 - l.length));
  if (l.length < 3) l.push(...[...quedan, ...otras].filter((x) => !l.includes(x)).slice(0, 3 - l.length));
  return l;
}

// Siete días: lo que ya decidieron se respeta y lo demás se propone.
export function semana({ desde, comidas, diario }) {
  const r = {}, todo = { ...diario };
  for (let k = 0; k < 7; k++) { const f = sumar(desde, k), d = clave(f); r[d] = PLATOS[todo[d]] ? todo[d] : rotar({ fecha: f, comidas, diario: todo })[0]; todo[d] = r[d]; }
  return r;
}

const ENTERO = new Set(['huevo', 'chorizo', 'mojarra', 'tortilla', 'tostada', 'platano', 'atun', 'panfr', 'panham', 'pache', 'tamal']);
export const cantidad = (id, q, medida, gente) => {
  const x = q * gente / 4;
  if (medida === 'lb' || medida === 't') return Math.max(.25, Math.round(x * 4) / 4);
  if (medida || ENTERO.has(id)) return Math.max(1, Math.ceil(x - .01));
  return Math.max(.5, Math.ceil(x * 2 - .01) / 2);
};

// Cómo se pide en la tienda lo que en la receta va en tazas, dientes o cucharadas.
// `rinde` es cuánto alcanza eso, en la medida de la receta: media libra de arroz da para más de una taza.
const POR_LIBRA = { arroz: 2.25, harina: 3.5, pan: 4, fideo: 4 };
const POR_MITAD = new Set(['repollo', 'lechuga']);
const sube = (x, paso) => Math.ceil(x / paso - .01) * paso;
export function paraComprar({ id, q, u }) {
  if (POR_LIBRA[id]) { const n = sube(q / POR_LIBRA[id], .5); return { q: n, u: 'lb', rinde: n * POR_LIBRA[id] }; }
  if (u === 'd') { const n = sube(q, 10) / 10; return { q: n, u: 'z', rinde: n * 10 }; }
  if (u === 'c') return { q: 0, u, rinde: 40 }; // una botella
  const n = sube(q, u === 'lb' ? .25 : u === 't' || POR_MITAD.has(id) ? .5 : 1);
  return { q: n, u, rinde: n };
}

// Lo que piden todos los platos juntos, sin redondear plato por plato.
export function necesita(pedidos, gente) {
  const m = {};
  for (const { id, fuera = [] } of pedidos) for (const [x, q, u] of PLATOS[id].i) {
    m[x] ||= { id: x, u, q: 0, casa: 0 };
    m[x][fuera.includes(x) ? 'casa' : 'q'] += q * gente / 4;
  }
  return m;
}
