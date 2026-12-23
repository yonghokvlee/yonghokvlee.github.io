// Lo que se cocina y quién viene. Precios en quetzales, redondeados para el juego.
export const HORAS = ['manana', 'mediodia', 'tarde', 'noche'];
export const COCIDOS = ['huevo', 'salchicha', 'elote'];
export const BASES = { pan: 8, tostada: 7, elote: 12 };
export const PRECIO = { huevo: 4, salchicha: 5, guacamol: 2, repollo: 1, frijol: 2, queso: 2, salsa: 2, mostaza: 1, ketchup: 1, mayonesa: 1, cafe: 6, agua: 5, banano: 3, boquitas: 4, choco: 5 };
export const SUELTOS = ['cafe', 'agua', 'banano', 'boquitas', 'choco'];
// Botones de cada hora. nuevo: lo que se agrega en la jornada 2 y en la 3.
export const MENU = {
  manana: { base: ['pan', 'huevo', 'frijol', 'cafe'], nuevo: [['queso', 'banano'], ['salsa', 'agua']] },
  mediodia: { base: ['pan', 'salchicha', 'guacamol', 'ketchup', 'agua'], nuevo: [['repollo'], ['mostaza', 'boquitas']] },
  tarde: { base: ['tostada', 'frijol', 'queso', 'salsa', 'agua'], nuevo: [['guacamol'], ['repollo', 'choco']] },
  noche: { base: ['elote', 'mayonesa', 'queso', 'agua'], nuevo: [['ketchup'], ['pan', 'salchicha', 'guacamol']] },
};
// hora: cuándo pasa cada vecino. desde: jornada en que aparece.
export const VECINOS = {
  mirna: { hora: 0, desde: 1 }, chente: { hora: 0, desde: 1 }, kevin: { hora: 0, desde: 1, nino: 1 }, tono: { hora: 1, desde: 1 }, chejo: { hora: 1, desde: 1 }, seno: { hora: 1, desde: 1 },
  lupita: { hora: 2, desde: 1, nino: 1 }, yoli: { hora: 2, desde: 1 }, meches: { hora: 2, desde: 1 }, dj: { hora: 3, desde: 1 }, tere: { hora: 3, desde: 1 }, beto: { hora: 3, desde: 1 },
  lic: { hora: 1, desde: 2 }, abuelo: { hora: 0, desde: 3 }, nina: { hora: 2, desde: 4, nino: 1 }, profe: { hora: 3, desde: 5 },
};
// Días especiales. doble: gastan más. juntos: llegan en grupo. extra: piden más bebidas y golosinas.
export const DIAS = {
  normal: {}, lluvia: { juntos: 1 }, partido: { extra: 1 }, quincena: { doble: 1 }, escuela: { ninos: 1 }, calor: { extra: 1 }, domingo: {}, nochebuena: { doble: 1, juntos: 1 }, navidad: { ninos: 1, doble: 1 }, anio: { extra: 1, doble: 1 },
  carino: {}, santa: {}, mama: { doble: 1 }, patria: { ninos: 1, extra: 1 }, difuntos: {},
};
// El primer turno de cada fecha usa el calendario de verdad.
export function diaReal(f) {
  const m = f.getMonth() + 1, d = f.getDate(), w = f.getDay(), a = f.getFullYear(), k = m * 100 + d;
  const fijo = { 1224: 'nochebuena', 1225: 'navidad', 1231: 'anio', 101: 'anio', 214: 'carino', 510: 'mama', 915: 'patria', 1101: 'difuntos' }[k]; if (fijo) return fijo;
  const g = a % 19, c = a / 100 | 0, h = (c - (c / 4 | 0) - ((8 * c + 13) / 25 | 0) + 19 * g + 15) % 30, i = h - (h / 28 | 0) * (1 - (29 / (h + 1) | 0) * ((21 - g) / 11 | 0)), j = (a + (a / 4 | 0) + i + 2 - c + (c / 4 | 0)) % 7, l = i - j, pm = 3 + ((l + 40) / 44 | 0), pd = l + 28 - 31 * (pm / 4 | 0);
  const dif = (new Date(a, pm - 1, pd) - new Date(a, m - 1, d)) / 864e5; if (dif >= 0 && dif <= 3.1) return 'santa';
  if (d === 15 || d === new Date(a, m, 0).getDate()) return 'quincena';
  return ['domingo', 'escuela', 'calor', 'partido', 'lluvia', 'escuela', 'partido'][w];
}
export const RECUERDOS = { mirna: 'taza', kevin: 'trompo', chente: 'mazorca', lupita: 'barrilete', tono: 'moto', seno: 'manzana', chejo: 'cubeta', yoli: 'maceta', meches: 'canasto', tere: 'campana', lic: 'llave', dj: 'disco', beto: 'tuerca', abuelo: 'carta', nina: 'tortuga', profe: 'medalla' };
export const MEJORAS = [
  { id: 'gato', q: 90 }, { id: 'parrilla', q: 220 }, { id: 'mesa', q: 480 }, { id: 'banca', q: 800 }, { id: 'ayudante', q: 1300 }, { id: 'radio', q: 1900 }, { id: 'toldo', q: 2600 }, { id: 'lago', q: 5000 }, { id: 'puerto', q: 9000 }, { id: 'arco', q: 14000 },
];
