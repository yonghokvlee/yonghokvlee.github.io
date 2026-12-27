// Decide qué se come. Sin pantalla: solo reglas, para poder probarlas solas.
import { PLATOS } from './platos.js';
import { IGUAL } from './ingredientes.js';

export const clave = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
export const sumar = (f, n) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + n, 12);
const azar = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

export const tiene = (casa, ing) => casa.includes(ing) || casa.includes(IGUAL[ing]);

// De un día a otro cansa repetir pollo; res y molida también se parecen.
export const PARECE = { molida: 'res', chorizo: 'cerdo', huevo: 'huevo', legumbre: 'frijol' };
const distancia = (a, b) => Math.round(Math.abs(new Date(a + 'T12:00') - new Date(b + 'T12:00')) / 864e5);

// Cuántos días hace (antes de esa fecha) que no se come. null = no está anotado.
export function hace(id, d, diario) {
  const l = Object.keys(diario).filter((x) => x < d && diario[x] === id).sort();
  return l.length ? distancia(l[l.length - 1], d) : null;
}

// Sus propias comidas, de la que más toca a la que menos. `diario` es { fecha: plato }, pasado y futuro.
// `pasadas` es { plato: veces que lo vieron y no lo quisieron desde la última vez que lo comieron }.
// Lo que dice que tiene: también vale un plato que lo lleva en el nombre (huevos con chorizo). `sin` = sin carne.
const SIN = ['huevo', 'frijol', 'verdura', 'legumbre'], NOMBRE = { huevo: /huevo|omelet/i, frijol: /frijol/i };
// `g` puede ser una cosa o varias: con varias valen las que lleven alguna, y primero las que lleven más.
export const vale = (id, g) => (Array.isArray(g) ? (!g.includes('sin') || vale1(id, 'sin')) && (g.length === 1 && g[0] === 'sin' || cuantas(id, g) > 0) : vale1(id, g));
const cuantas = (id, g) => (Array.isArray(g) ? g.filter((x) => x !== 'sin' && vale1(id, x)).length : 0);
const vale1 = (id, g) => { const p = PLATOS[id]; return g === 'sin' ? SIN.includes(p.g) && !p.i.some(([x]) => x === 'chorizo') : p.g === g || (p.g !== 'legumbre' && PARECE[p.g] === g) || !!NOMBRE[g]?.test(p.n[0]); };

export function rotar({ fecha, comidas, diario, g = null, pasadas = {}, tarde = false }) {
  const d = clave(fecha), sem = fecha.getDay(), finde = sem === 0 || sem === 6, cerca = Object.entries(diario).filter(([x]) => x !== d);
  return comidas.filter((id) => PLATOS[id] && (!g || vale(id, g))).map((id) => {
    const p = PLATOS[id];
    const veces = cerca.filter((x) => x[1] === id).map((x) => distancia(x[0], d));
    const lejos = Math.min(24, ...veces); // lo no anotado cuenta como "hace rato"
    let n = lejos / 6 + azar(d + id) * 1.3 - (lejos < 5 ? (5 - lejos) * 2 : 0);
    for (const [x, otro] of cerca) {
      const k = distancia(x, d), q = PLATOS[otro]?.g;
      if (k > 2 || !q || q === 'otro') continue;
      if (q === p.g) n -= k === 1 ? 3 : 1; else if ((PARECE[q] || q) === (PARECE[p.g] || p.g)) n -= k === 1 ? 1.5 : .4;
    }
    n += cuantas(id, g) * 12;
    if (p.t > 60) n -= tarde ? 4 : finde ? 0 : 1;
    n -= Math.min(4, (pasadas[id] || 0) * 1.3);
    if (p.g === 'fuera') n -= finde ? .5 : 2.5;
    if (p.dias) n += p.dias.includes(sem) ? (lejos >= 6 ? 5 : 0) : -4;
    return [id, n];
  }).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}

// Tres para escoger: la que más toca (o la del plan), otra de distinta cosa y una que no hacen en su casa.
export function tres({ fecha, comidas, nuevas, diario, g, ya = [], plan = null, ...mas }) {
  const d = clave(fecha), recien = (x) => Object.keys(diario).some((y) => y !== d && diario[y] === x && distancia(y, d) < 3);
  const orden = (l) => { const r = rotar({ fecha, comidas: l, diario, g, ...mas }).filter((x) => !ya.includes(x)); return [...r.filter((x) => !recien(x)), ...(g ? r.filter(recien) : [])]; };
  const suyas = orden(comidas), otras = orden(nuevas);
  const viejas = g ? [...suyas, ...otras].filter(recien) : []; // con "tengo pollo", lo de ayer solo si no hay más
  if (g) for (const l of [suyas, otras]) l.splice(0, l.length, ...l.filter((x) => !recien(x)));
  const uno = plan && !g && !ya.length ? plan : suyas[0];
  const dos = suyas.find((x) => x !== uno && (g || PLATOS[x].g !== PLATOS[uno]?.g)) || suyas.find((x) => x !== uno);
  const l = [uno, dos].filter(Boolean);
  l.push(...otras.filter((x) => !l.includes(x) && (g || !l.some((y) => PLATOS[y].g === PLATOS[x].g))).slice(0, 3 - l.length));
  if (l.length < 3) l.push(...[...suyas, ...otras].filter((x) => !l.includes(x)).slice(0, 3 - l.length));
  if (l.length < 3) l.push(...viejas.slice(0, 3 - l.length));
  return l;
}

// Siete días: lo decidido y lo ya propuesto se respetan. Los viernes, o si sus comidas no alcanzan, va una para probar.
export function semana({ desde, comidas, nuevas = [], diario, plan = {}, ...mas }) {
  const r = {}, dias = Array.from({ length: 7 }, (_, k) => sumar(desde, k)), todo = { ...diario };
  for (const f of dias) { const d = clave(f); if (!PLATOS[todo[d]] && PLATOS[plan[d]]) todo[d] = plan[d]; }
  for (const f of dias) {
    const d = clave(f);
    if (!PLATOS[todo[d]]) {
      const usado = (x) => dias.some((y) => todo[clave(y)] === x), libres = comidas.filter((x) => !usado(x)), otras = nuevas.filter((x) => !usado(x));
      const probar = otras.length && (!libres.length || (f.getDay() === 5 && !dias.some((y) => otras.includes(todo[clave(y)]))));
      todo[d] = rotar({ fecha: f, comidas: probar ? otras : libres.length ? libres : comidas, diario: todo, ...mas, tarde: false })[0];
    }
    r[d] = todo[d];
  }
  return r;
}

const ENTERO = new Set(['huevo', 'chorizo', 'mojarra', 'tortilla', 'tostada', 'platano', 'atun', 'panfr', 'panham', 'pache', 'tamal']);
export const cantidad = (id, q, medida, gente, fino) => {
  const x = q * gente / 4;
  if (fino) return Math.ceil(x * 18 - .1) / 18; // lo escribieron en gramos: de 25 en 25
  if (medida === 'c') return Math.max(.5, Math.ceil(x * 2 - .01) / 2);
  if (medida === 'lb' || medida === 't') return Math.max(.25, Math.ceil(x * 4 - .2) / 4); // nunca de menos
  if (medida === 'b') return Math.max(.5, Math.ceil(x * 2 - .01) / 2);
  if (medida || ENTERO.has(id) || x > 2) return Math.max(1, Math.ceil(x - .01));
  return Math.max(.5, Math.ceil(x * 2 - .01) / 2);
};

// Cómo se pide en la tienda lo que en la receta va en tazas, dientes o cucharadas.
// `rinde` es cuánto alcanza eso, en la medida de la receta: media libra de arroz da para más de una taza.
const POR_LIBRA = { arroz: 2.25, harina: 3.5, pan: 4, fideo: 4 };
const POR_MITAD = new Set(['repollo', 'lechuga']);
const sube = (x, paso) => Math.ceil(x / paso - .01) * paso;
export function paraComprar({ id, q, u, fino }) {
  if (POR_LIBRA[id]) { const n = sube(q / POR_LIBRA[id], .5); return { q: n, u: 'lb', rinde: n * POR_LIBRA[id] }; }
  if (u === 'd') { const n = sube(q, 10) / 10; return { q: n, u: 'z', rinde: n * 10 }; }
  if (u === 'c') return { q: 0, u, rinde: 40 }; // una botella
  if (u === 'lb' || u === 't') { const n = cantidad(id, q, u, 4, fino); return { q: n, u, rinde: Math.max(n, q) }; } // igual que en la receta
  const n = sube(q, POR_MITAD.has(id) ? .5 : 1);
  return { q: n, u, rinde: n };
}

// El agua de los pasos, para las personas que son. Lo que hierve mucho rato se evapora igual con poca comida: va un poco más.
const CUANTO = { media: .5, una: 1, half: .5, a: 1, '반': .5 };
export function conAgua(txt, gente, num) {
  const f = gente / 4, sobra = f < 1 ? .1 : 0;
  if (gente === 4) return txt;
  const litros = (q) => Math.max(.5, Math.round(q * (f + sobra) * 4) / 4), tazas = (q) => (q < 2 ? Math.max(.25, Math.round(q * f * 4) / 4) : Math.ceil(q * f * 2) / 2);
  const cuch = (q) => Math.max(1, Math.round(q * f));
  return txt
    .replace(/(\d+) cucharadas?(?= de aceite)/g, (_, q) => `${cuch(+q)} ${cuch(+q) > 1 ? 'cucharadas' : 'cucharada'}`)
    .replace(/(\d+) tablespoons?(?= of oil)/g, (_, q) => `${cuch(+q)} ${cuch(+q) > 1 ? 'tablespoons' : 'tablespoon'}`)
    .replace(/기름 (\d+)큰술/g, (_, q) => `기름 ${cuch(+q)}큰술`)
    .replace(/(\d+(?:\.\d+)?) litros?( y medio)?/g, (_, q, m) => { const n = litros(+q + (m ? .5 : 0)); return `${num(n)} ${n > 1 ? 'litros' : 'litro'}`; })
    .replace(/(\d+|media|una) tazas?(?= )/g, (_, q) => { const n = tazas(CUANTO[q] || +q); return `${num(n)} ${n > 1 ? 'tazas' : 'taza'}`; })
    .replace(/(\d+(?:\.\d+)?) litres?/g, (_, q) => { const n = litros(+q); return `${num(n)} ${n > 1 ? 'litres' : 'litre'}`; })
    .replace(/(\d+|\bhalf a|\ba) cups?(?= )/g, (_, q) => { const n = tazas(CUANTO[q.split(' ')[0]] || +q); return `${num(n)} ${n > 1 ? 'cups' : 'cup'}`; })
    .replace(/(\d+(?:\.\d+)?)리터/g, (_, q) => `${num(litros(+q))}리터`)
    .replace(/(\d+|반) ?컵/g, (_, q) => `${num(tazas(CUANTO[q] || +q))}컵`);
}

// Lo que piden todos los platos juntos: la suma de lo que se ve en cada receta, para que cuadre al revisarla.
export function necesita(pedidos, gente) {
  const m = {};
  for (const { id, fuera = [] } of pedidos) for (const [x, q, u, fino] of PLATOS[id].i) {
    m[x] = m[x] || { id: x, u, q: 0, casa: 0 };
    m[x][fuera.includes(x) ? 'casa' : 'q'] += cantidad(x, q, u, gente, fino);
    m[x].fino = m[x].fino || fino;
  }
  return m;
}
