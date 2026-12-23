// Veinte personas inventadas: qué tanto vuelve cada una y qué cambio la haría volver más.
// Uso: node scripts/personas.mjs
// OJO: nadie de esta lista existe. Edad, minutos libres, maña y gusto son SUPUESTOS; sirven para no diseñar solo para uno mismo.
import { conSemilla } from '../src/logic/reto.ts';
import { AHORA, BASE, calibrar, med, minutosDeViaje, vida } from './vida.mjs';

// libre: minutos al día. reunion: chance diaria de estar en grupo. ruido: qué tan mal acomoda (4 experto, 24 torpe). seg: segundos por bulto.
// solo: gusto por jugar solo. sabe: cuánto le sirve la trivia chapina. avisa: chance de aceptar avisos.
export const PERSONAS = [
  ['Andrea', 22, 'zona 18, capital; camina y va en bus', 25, 0.12, 12, 2.5, 1.2, 1, 0.3], ['Kevin', 17, 'Mixco; colegio, juega Free Fire', 40, 0.2, 9, 2, 0.8, 0.7, 0.2],
  ['Mayra', 34, 'Villa Nueva; dos hijos y maquila', 12, 0.15, 14, 3, 1.1, 1, 0.2], ['Don Beto', 58, 'Xela; tienda propia', 20, 0.12, 22, 5, 0.9, 1.2, 0.1],
  ['Lucía', 27, 'zona 10; call center, bilingüe', 18, 0.1, 9, 2.2, 1.2, 0.9, 0.3], ['Josué', 24, 'Escuintla; motorista de entregas', 15, 0.1, 13, 2.6, 1, 0.9, 0.15],
  ['Doña Tere', 66, 'Antigua; abuela, letra grande', 30, 0.16, 26, 6, 1, 1.3, 0.05], ['Marvin', 31, 'Cobán; maestro de primaria', 14, 0.25, 12, 3, 0.9, 1.3, 0.25],
  ['Ximena', 15, 'San Cristóbal; TikTok', 35, 0.22, 11, 2, 0.7, 0.6, 0.15], ['Wendy', 29, 'Huehue; ventas, datos contados', 16, 0.15, 14, 3, 1.1, 1, 0.2],
  ['Carlos', 42, 'Zacapa; contador', 12, 0.12, 10, 2.8, 1, 1, 0.15], ['Sheny', 20, 'USAC; estudia y trabaja', 14, 0.14, 11, 2.4, 1.1, 1, 0.35],
  ['Edwin', 38, 'Los Ángeles, EE. UU.; de San Marcos', 22, 0.1, 14, 3, 1.1, 1.3, 0.25], ['Heidy', 26, 'Houston, EE. UU.; hija de chapines', 20, 0.1, 11, 2.4, 1.1, 0.8, 0.25],
  ['Minjun', 33, 'capital; coreano, gerente', 15, 0.06, 9, 2.4, 1.1, 0.4, 0.2], ['Elías', 19, 'Sololá; español de segunda lengua', 24, 0.15, 13, 2.8, 1.1, 0.7, 0.2],
  ['Paola', 36, 'Mazate; enfermera de turnos', 18, 0.1, 14, 3, 1.2, 1, 0.2], ['Rodrigo', 28, 'zona 15; gamer de Block Blast', 25, 0.08, 4, 2, 1.4, 0.6, 0.1],
  ['Irma', 49, 'Jutiapa; cocina, familia grande', 14, 0.25, 20, 4, 0.9, 1.2, 0.1], ['Gustavo', 53, 'Puerto Barrios; pescador, poca señal', 25, 0.15, 22, 4.5, 0.9, 1.1, 0.05],
].map(([n, edad, de, libre, reunion, ruido, seg, solo, sabe, avisa]) => ({ n, edad, de, libre, reunion, ruido, seg, solo, sabe, avisa }));

const S = calibrar(BASE), VIDAS = 5000, pc = (x, d = 0) => `${(100 * x).toFixed(d)}%`;
const correr = (p, c = {}) => {
  const q = { ...p, ...c }, viaje = med(Array.from({ length: 9 }, (_, i) => minutosDeViaje(conSemilla(500 + i), q.ruido, q.seg)));
  // Un viaje que se acaba en menos de tres minutos frustra; uno de más de veinte cansa. SUPUESTO.
  const comodo = Math.min(1, viaje / 3) * Math.min(1, (20 / viaje) ** 0.3), S1 = { ...S, k: S.k * q.solo * comodo * (0.8 + 0.2 * q.sabe) };
  return { viaje, ...vida({ ...AHORA, ...(c.V ?? {}), avisos: q.avisa }, S1, VIDAS, 31, viaje, [{ peso: 1, reunion: q.reunion, libre: q.libre }]) };
};
const CAMBIOS = {
  'que acepte avisos': (p) => ({ avisa: Math.min(1, p.avisa + 0.4) }), 'reparto que se adapte a quien pierde rápido': (p) => ({ ruido: p.ruido > 16 ? 14 : p.ruido }),
  'reto para el que juega muy bien': (p) => ({ solo: p.ruido < 10 ? p.solo * 1.15 : p.solo }), 'jugar con otros sin estar juntos': (p) => ({ solo: p.solo * (p.reunion < 0.12 ? 1.12 : 1.06) }),
  'más contenido de su mundo': (p) => ({ sabe: Math.max(1.2, p.sabe) }), 'algo más corto, de un minuto': (p) => ({ solo: p.libre <= 14 ? p.solo * 1.1 : p.solo }),
};
const cuenta = {}; let suma = 0;
console.log('persona | un viaje | vuelve mañana | a los 7 días | a los 30 | lo que más la haría volver');
for (const p of PERSONAS) {
  const y = correr(p), o = Object.entries(CAMBIOS).map(([n, f]) => [n, correr(p, f(p)).activos / y.activos - 1]).sort((a, b) => b[1] - a[1]);
  suma += y.d7; cuenta[o[0][0]] = (cuenta[o[0][0]] ?? 0) + 1;
  console.log(`${p.n}, ${p.edad} (${p.de}) | ${y.viaje.toFixed(1)} min | ${pc(y.d1)} | ${pc(y.d7, 1)} | ${pc(y.d30, 1)} | ${o[0][0]} (+${pc(o[0][1])}), ${o[1][0]} (+${pc(o[1][1])})`);
}
console.log(`\nPromedio a los 7 días: ${pc(suma / PERSONAS.length, 1)}`); console.log(Object.entries(cuenta).sort((a, b) => b[1] - a[1]).map(([n, c]) => `${n}: ${c} de ${PERSONAS.length}`).join('\n'));
