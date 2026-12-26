// Comidas de aquí que se escogen por el nombre: sabemos qué hay que comprar, pero no damos receta.
// Mismo formato que platos.js. `dias`: los días en que es costumbre (0 = domingo).
import { PLATOS } from './platos.js';
import { CREDITOS } from './creditos.js';

const C = {
  pepian: { t: 100, g: 'pollo', n: ['Pepián', 'Pepián (seed and chile stew)', '페피안'], i: [['pollo', 3, 'lb'], ['tomate', 6], ['miltomate', .5, 'lb'], ['guaque', 2], ['pepitoria', .25, 'lb'], ['ajonjoli', .25, 'lb'], ['papa', 3], ['guisquil', 1], ['arroz', 1.5, 't'], ['tortilla', 12]] },
  pollo_guisado: { t: 60, g: 'pollo', n: ['Pollo guisado', 'Chicken stew', '닭고기 감자 스튜 (포요 기사도)'], i: [['pollo', 3, 'lb'], ['tomate', 5], ['papa', 3], ['zanahoria', 2], ['cebolla', 1], ['ajo', 2, 'd'], ['arroz', 1.5, 't']] },
  volteados: { t: 30, g: 'frijol', n: ['Frijoles volteados', 'Refried black beans', '볶아 으깬 검은콩 (프리홀 볼테아도)'], i: [['frijol', 1, 'lb'], ['cebolla', 1], ['crema', .5, 't'], ['queso', .25, 'lb'], ['platano', 2], ['tortilla', 12]] },
  envueltos: { t: 45, g: 'verdura', n: ['Envueltos de ejote', 'Green beans in egg batter', '껍질콩 달걀말이 (엔부엘토)'], i: [['ejote', 1, 'lb'], ['huevo', 4], ['tomate', 4], ['cebolla', 1], ['tortilla', 12]] },
  tortas_carne: { t: 35, g: 'molida', n: ['Tortitas de carne', 'Beef patties', '소고기 완자전'], i: [['molida', 1.5, 'lb'], ['huevo', 1], ['pan', .5, 't'], ['cebolla', 1], ['papa', 4], ['arroz', 1.5, 't']] },
  chuletas: { t: 30, g: 'cerdo', n: ['Chuletas de cerdo', 'Pork chops', '돼지갈비 구이'], i: [['cerdo', 2, 'lb'], ['limon', 2], ['ajo', 2, 'd'], ['papa', 4], ['arroz', 1.5, 't']] },
  atun: { t: 20, g: 'pescado', n: ['Tortitas de atún', 'Tuna patties', '참치전'], i: [['atun', 3], ['huevo', 2], ['pan', .5, 't'], ['cebolla', 1], ['limon', 1], ['arroz', 1.5, 't']] },
  panes_pollo: { t: 40, g: 'pollo', n: ['Panes con pollo', 'Chicken sandwiches', '닭고기 샌드위치'], i: [['panfr', 8], ['pechuga', 1.5, 'lb'], ['lechuga', .5], ['tomate', 3], ['zanahoria', 1], ['repollo', .25]] },
  hamburguesas: { t: 30, g: 'molida', n: ['Hamburguesas', 'Burgers', '햄버거'], i: [['molida', 1.5, 'lb'], ['panham', 4], ['queso', .25, 'lb'], ['tomate', 2], ['lechuga', .5], ['cebolla', 1], ['papa', 4]] },
  pescado: { t: 25, g: 'pescado', n: ['Filete de pescado', 'Fish fillets', '생선살 구이'], i: [['filete', 1.5, 'lb'], ['limon', 2], ['ajo', 2, 'd'], ['arroz', 1.5, 't'], ['lechuga', .5], ['tomate', 2]] },
  paches: { t: 10, g: 'maiz', dias: [4], n: ['Paches', 'Paches (potato tamales)', '파체 (감자 타말)'], i: [['pache', 5], ['limon', 2]] },
  tamales: { t: 10, g: 'maiz', dias: [6], n: ['Tamales', 'Tamales', '타말'], i: [['tamal', 5], ['limon', 2], ['panfr', 5]] },
  pizza: { t: 0, g: 'fuera', n: ['Pizza', 'Pizza', '피자'], i: [] },
  pedir: { t: 0, g: 'fuera', n: ['Comida comprada', 'Takeout', '사 먹는 음식'], i: [] },
};
for (const [id, p] of Object.entries(C)) PLATOS[id] = { c: 'an', p: [], ...p };
export const CONOCIDAS = Object.keys(C);
export const CON_FOTO = Object.keys(CREDITOS).filter((id) => PLATOS[id]?.c.match(/[an]/) && !['platanos', 'crema_tomate'].includes(id));

// Lo que escriben ellos: con el nombre basta para saber más o menos de qué es.
const PISTAS = [['pollo', /pollo|pechuga|gallina|chicken|닭/i], ['cerdo', /cerdo|chicharr|lomo|costilla|pork|돼지|삼겹/i], ['pescado', /pescad|at[uú]n|camar|marisc|ceviche|fish|tuna|shrimp|생선|참치|새우/i], ['molida', /molida|alb[oó]nd|hambur|burger|ground/i], ['res', /\bres\b|carne|bistec|beef|steak|소고기|불고기/i], ['huevo', /huevo|egg|달걀|계란/i], ['frijol', /frijol|beans/i], ['pasta', /pasta|espag|fideo|lasa|noodle|면|파스타/i], ['verdura', /ensalada|verdura|sopa de|vegeta|salad|채소|나물/i], ['fuera', /pizza|comprad|takeout|피자|배달/i]];
export const adivinar = (nombre) => PISTAS.find(([, r]) => r.test(nombre))?.[0] || 'otro';
export const propio = (o) => { PLATOS[o.id] = { t: 0, c: 'an', g: o.g, n: [o.n, o.n, o.n], i: [], p: [], compra: o.compra || [], foto: o.foto, propio: true }; };
