// Productos y vecinos. Precios en quetzales, redondeados para el juego.
export const COSAS = {
  pan: { v: 2, c: 1 }, huevo: { v: 2, c: 1 }, agua: { v: 5, c: 3 }, boquitas: { v: 3, c: 2 },
  cafe: { v: 8, c: 5 }, frijol: { v: 7, c: 4 }, jabon: { v: 5, c: 3 }, banano: { v: 2, c: 1 },
  leche: { v: 9, c: 6 }, vela: { v: 4, c: 2 }, choco: { v: 4, c: 2 }, tomate: { v: 3, c: 2 },
  azucar: { v: 6, c: 4 }, papel: { v: 5, c: 3 }, fosforos: { v: 2, c: 1 }, pelota: { v: 15, c: 9 },
};
export const FILAS = [['pan', 'huevo', 'agua', 'boquitas'], ['cafe', 'frijol', 'jabon', 'banano'], ['leche', 'vela', 'choco', 'tomate'], ['azucar', 'papel', 'fosforos', 'pelota']];

// siempre: lo que cada quien compra. fila: cuántas filas de estante hacen falta para que venga.
export const VECINOS = {
  mirna: { fila: 2, dia: 1, siempre: { pan: 2, cafe: 1 } },
  kevin: { fila: 2, dia: 1, siempre: { boquitas: 1, agua: 1 }, nino: 1 },
  chente: { fila: 2, dia: 1, siempre: { huevo: 2, frijol: 1 } },
  lupita: { fila: 2, dia: 1, siempre: { banano: 2 }, nino: 1 },
  tono: { fila: 2, dia: 1, siempre: { agua: 1, boquitas: 2 } },
  seno: { fila: 2, dia: 2, siempre: { cafe: 1, banano: 1 } },
  chejo: { fila: 2, dia: 2, siempre: { pan: 1, huevo: 1, agua: 1 } },
  yoli: { fila: 2, dia: 3, siempre: { jabon: 2, huevo: 1 } },
  meches: { fila: 3, dia: 3, siempre: { vela: 1, frijol: 1, tomate: 1 } },
  tere: { fila: 3, dia: 3, siempre: { banano: 1, leche: 1 } },
  lic: { fila: 3, dia: 4, siempre: { leche: 1, cafe: 1, pan: 1 } },
  dj: { fila: 3, dia: 4, siempre: { agua: 2, choco: 1 } },
  beto: { fila: 3, dia: 5, siempre: { jabon: 1, agua: 1, choco: 1 } },
  abuelo: { fila: 4, dia: 5, siempre: { azucar: 1, pan: 2 } },
  nina: { fila: 4, dia: 5, siempre: { choco: 1, pelota: 1 }, nino: 1 },
  profe: { fila: 4, dia: 5, siempre: { huevo: 3, papel: 1 } },
};
// Pedidos que hay que entender: sirve cualquiera de la lista.
export const PISTAS = {
  frio: ['agua', 'choco'], desayuno: ['huevo', 'pan', 'cafe', 'leche', 'banano'], luz: ['vela', 'fosforos'],
  mancha: ['jabon'], bano: ['papel'], visitas: ['boquitas', 'agua', 'pan'], mono: ['banano'], insomnio: ['cafe'], salsa: ['tomate'],
};
// Días especiales. mas: productos que se piden más.
export const DIAS = {
  normal: {}, lluvia: { mas: ['cafe', 'pan'], juntos: 1 }, partido: { mas: ['boquitas', 'agua'] }, quincena: { doble: 1 },
  apagon: { mas: ['vela', 'fosforos'], oscuro: 1 }, escuela: { mas: ['banano', 'boquitas'], ninos: 1 }, calor: { mas: ['agua', 'choco'] },
  domingo: { mas: ['pan', 'cafe', 'huevo'] }, nochebuena: { mas: ['fosforos', 'pan', 'azucar', 'vela'], juntos: 1 }, navidad: { mas: ['pelota', 'choco', 'pan'], ninos: 1 }, anio: { mas: ['boquitas', 'agua', 'fosforos'], juntos: 1 },
  carino: { mas: ['choco'] }, santa: { mas: ['pan', 'azucar', 'agua'] }, mama: { mas: ['cafe', 'pan', 'azucar'] }, patria: { mas: ['agua', 'fosforos'], ninos: 1 }, difuntos: { mas: ['vela', 'fosforos', 'pelota'] },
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
  { id: 'gato', q: 45 }, { id: 'fila3', q: 95 }, { id: 'banca', q: 130 }, { id: 'radio', q: 180 }, { id: 'fila4', q: 260 }, { id: 'toldo', q: 340 }, { id: 'lago', q: 700 }, { id: 'puerto', q: 1300 }, { id: 'arco', q: 2200 },
];
