// Lo que se cocina y quién viene. Precios en quetzales, redondeados para el juego.
export const HORAS = ['manana', 'mediodia', 'tarde', 'noche'];
export const COCIDOS = ['huevo', 'salchicha', 'elote', 'panqueque', 'carne', 'res'];
export const BASES = { pan: 8, tostada: 7, elote: 12, panqueque: 12, tortilla: 7, hielo: 9, bollo: 9 };
export const PRECIO = { huevo: 4, salchicha: 5, carne: 7, res: 7, guacamol: 2, repollo: 1, frijol: 2, queso: 2, salsa: 2, mostaza: 1, ketchup: 1, mayonesa: 1, miel: 2, fresa: 3, crema: 2, platano: 2, cebolla: 1, sirope: 2, limon: 2, pina: 2, leche: 2, tomate: 2, chedar: 2, cafe: 6, agua: 5, banano: 3, boquitas: 4, choco: 5, papas: 6 };
export const SUELTOS = ['cafe', 'agua', 'banano', 'boquitas', 'choco', 'papas'];
// Cada hora tiene dos cartas que se turnan por día. nuevo: lo que se agrega la segunda y la tercera vez.
export const MENU = {
  manana: [{ base: ['pan', 'huevo', 'frijol', 'cafe'], nuevo: [['queso', 'banano'], ['salsa', 'agua']] }, { base: ['panqueque', 'miel', 'fresa', 'cafe'], nuevo: [['crema'], ['platano', 'agua']] }],
  mediodia: [{ base: ['pan', 'salchicha', 'guacamol', 'ketchup', 'agua'], nuevo: [['repollo'], ['mostaza', 'boquitas']] }, { base: ['tortilla', 'carne', 'cebolla', 'salsa', 'agua'], nuevo: [['guacamol'], ['queso', 'boquitas']] }],
  tarde: [{ base: ['tostada', 'frijol', 'queso', 'salsa', 'agua'], nuevo: [['guacamol'], ['repollo', 'choco']] }, { base: ['hielo', 'sirope', 'limon', 'leche', 'boquitas'], nuevo: [['pina'], ['fresa', 'choco']] }],
  noche: [{ base: ['elote', 'mayonesa', 'queso', 'agua'], nuevo: [['ketchup'], ['pan', 'salchicha', 'guacamol']] }, { base: ['bollo', 'res', 'chedar', 'ketchup', 'papas'], nuevo: [['tomate'], ['mostaza', 'agua']] }],
};
// Qué puede llevar encima cada base.
export const ENCIMA = { pan: ['guacamol', 'repollo', 'mostaza', 'ketchup', 'mayonesa', 'frijol', 'queso', 'salsa'], tostada: ['frijol', 'guacamol', 'queso', 'salsa', 'repollo'], elote: ['mayonesa', 'queso', 'ketchup'], panqueque: ['miel', 'fresa', 'crema', 'platano'], tortilla: ['cebolla', 'salsa', 'guacamol', 'queso'], hielo: ['sirope', 'limon', 'pina', 'leche', 'fresa'], bollo: ['chedar', 'tomate', 'ketchup', 'mostaza'] };
export const RELLENO = { pan: ['huevo', 'salchicha'], tortilla: ['carne'], bollo: ['res'] };
// hora: cuándo pasa cada vecino. desde: jornada en que aparece.
export const VECINOS = {
  mirna: { hora: 0, desde: 1 }, chente: { hora: 0, desde: 1 }, kevin: { hora: 0, desde: 1, nino: 1 }, tono: { hora: 1, desde: 1 }, chejo: { hora: 1, desde: 1 }, seno: { hora: 1, desde: 1 },
  lupita: { hora: 2, desde: 1, nino: 1 }, yoli: { hora: 2, desde: 1 }, meches: { hora: 2, desde: 1 }, dj: { hora: 3, desde: 1 }, tere: { hora: 3, desde: 1 }, beto: { hora: 3, desde: 1 },
  lic: { hora: 1, desde: 2 }, abuelo: { hora: 0, desde: 3 }, nina: { hora: 2, desde: 4, nino: 1 }, profe: { hora: 3, desde: 5 },
  paco: { hora: 0, desde: 2 }, rolo: { hora: 1, desde: 3 }, gladis: { hora: 3, desde: 4 }, pili: { hora: 2, desde: 6, nino: 1 }, chusita: { hora: 0, desde: 7 }, walter: { hora: 1, desde: 8 }, iris: { hora: 2, desde: 9 }, nacho: { hora: 3, desde: 10 },
};
// Días especiales. doble: gastan más. juntos: llegan en grupo. extra: piden más bebidas y golosinas.
export const DIAS = {
  normal: {}, lluvia: { juntos: 1 }, partido: { extra: 1 }, quincena: { doble: 1 }, escuela: { ninos: 1 }, calor: { extra: 1 }, domingo: {}, nochebuena: { doble: 1, juntos: 1 }, navidad: { ninos: 1, doble: 1 }, anio: { extra: 1, doble: 1 },
  carino: {}, santa: {}, mama: { doble: 1 }, patria: { ninos: 1, extra: 1 }, difuntos: {}, diablo: { juntos: 1 }, posada: { juntos: 1, extra: 1 }, reyes: { ninos: 1 }, nino: { ninos: 1, doble: 1 },
};
// El primer turno de cada fecha usa el calendario de verdad.
export function diaReal(f) {
  const m = f.getMonth() + 1, d = f.getDate(), w = f.getDay(), a = f.getFullYear(), k = m * 100 + d;
  const fijo = { 1224: 'nochebuena', 1225: 'navidad', 1231: 'anio', 101: 'anio', 214: 'carino', 510: 'mama', 915: 'patria', 1101: 'difuntos', 1207: 'diablo', 106: 'reyes', 1001: 'nino' }[k]; if (fijo) return fijo; if (k > 1215 && k < 1224) return 'posada';
  const g = a % 19, c = a / 100 | 0, h = (c - (c / 4 | 0) - ((8 * c + 13) / 25 | 0) + 19 * g + 15) % 30, i = h - (h / 28 | 0) * (1 - (29 / (h + 1) | 0) * ((21 - g) / 11 | 0)), j = (a + (a / 4 | 0) + i + 2 - c + (c / 4 | 0)) % 7, l = i - j, pm = 3 + ((l + 40) / 44 | 0), pd = l + 28 - 31 * (pm / 4 | 0);
  const dif = (new Date(a, pm - 1, pd) - new Date(a, m - 1, d)) / 864e5; if (dif >= 0 && dif <= 3.1) return 'santa';
  if (d === 15 || d === new Date(a, m, 0).getDate()) return 'quincena';
  return ['domingo', 'escuela', 'calor', 'partido', 'lluvia', 'escuela', 'partido'][w];
}
export const RECUERDOS = { mirna: 'taza', kevin: 'trompo', chente: 'mazorca', lupita: 'barrilete', tono: 'moto', seno: 'manzana', chejo: 'cubeta', yoli: 'maceta', meches: 'canasto', tere: 'campana', lic: 'llave', dj: 'disco', beto: 'tuerca', abuelo: 'carta', nina: 'tortuga', profe: 'medalla', paco: 'rodillo', chusita: 'ovillo', rolo: 'taxi', walter: 'manguera', pili: 'balon', iris: 'pincel', gladis: 'corazon', nacho: 'guitarra' };
export const MEJORAS = [
  { id: 'gato', q: 90 }, { id: 'parrilla', q: 260 }, { id: 'ayudante', q: 600, hora: 15 }, { id: 'mesa', q: 1100 }, { id: 'propinero', q: 1400 }, { id: 'banca', q: 1700 }, { id: 'radio', q: 2000 }, { id: 'confeti', q: 2300 }, { id: 'cocinera', q: 2700, hora: 30 }, { id: 'carbon', q: 3100 }, { id: 'lago', q: 3800 }, { id: 'neon', q: 4300 }, { id: 'abanico', q: 4800 }, { id: 'guantes', q: 5300 }, { id: 'cajero', q: 6000, hora: 55 }, { id: 'puerto', q: 7000 }, { id: 'cofre', q: 7800 }, { id: 'arco', q: 9500 },
];
// Para decorar. Lo primero de cada lista ya viene con la tienda.
export const DECORA = {
  persiana: [['azul', 0, '#3d63e8'], ['rosa', 120, '#e0427f'], ['naranja', 200, '#f0642a'], ['verde', 350, '#1f9a6a'], ['morado', 600, '#8450c9']],
  toldo: [['reja', 0], ['rojo', 300], ['verde', 450], ['azul', 650], ['rosa', 900]],
  mostrador: [['madera', 0, '#ffffff'], ['turquesa', 180, '#7fe0cf'], ['rosado', 300, '#ffb3c7'], ['celeste', 500, '#a9d3ff'], ['rojo', 800, '#ff8d78']],
  adorno: [['nada', 0], ['flores', 150], ['farol', 400], ['radio', 700], ['pecera', 1200]],
};
