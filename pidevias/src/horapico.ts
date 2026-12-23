import type { Auto, Brazo, ClaseAuto, Escena, Idioma, Poste } from './data/tipos.ts';
import { type Azar, revolver } from './motor.ts';
/** Cruces inventados al momento con las reglas del Reglamento (arts. 82 a 132), para que nunca se acaben. */
export type Choque = { escena: Escena; orden: Auto['id'][]; a: string; por: Record<Idioma, string> };
const B: Brazo[] = ['S', 'O', 'N', 'E'], mas = (b: Brazo, k: number) => B[(B.indexOf(b) + k) % 4];
/** El que viene de frente está a 2, el de la derecha a 3 y el de la izquierda a 1. */
const DER = 3, FRENTE = 2, IZQ = 1;
const COLOR = ['#C8322B', '#2468B0', '#E8E6DD', '#2F7D5B', '#7A3E8E', '#E0862B'];
const POR: Record<string, [string, Record<Idioma, string>]> = {
  derecha: ['R122', { es: 'Vías iguales y sin señal: pasa primero el que no tiene a nadie a su derecha.', en: 'Equal roads, no signs: whoever has nobody on their right goes first.', ko: '표지 없는 같은 등급의 길에서는 오른쪽에 아무도 없는 차가 먼저예요.' }],
  alto: ['R181', { es: 'El que tiene ALTO se detiene por completo y espera.', en: 'Whoever has the STOP sign stops fully and waits.', ko: '정지 표지가 있는 쪽이 완전히 멈추고 기다려요.' }],
  ceda: ['R120', { es: 'El que tiene CEDA EL PASO deja pasar al otro.', en: 'Whoever has the GIVE WAY sign lets the other through.', ko: '양보 표지가 있는 쪽이 상대를 먼저 보내요.' }],
  luz: ['R181', { es: 'Pasa el que tiene verde.', en: 'Whoever has green goes.', ko: '초록불인 쪽이 먼저 가요.' }],
  parpadeo: ['M127', { es: 'Rojo intermitente vale como ALTO. Amarillo intermitente pasa con precaución.', en: 'Flashing red means STOP. Flashing amber goes with care.', ko: '빨간불이 깜빡이면 정지, 노란불이 깜빡이면 조심해서 지나가요.' }],
  sirena: ['R127', { es: 'La ambulancia en servicio pasa antes que todos, tenga la señal que tenga.', en: 'An ambulance on duty goes before everyone, whatever its sign.', ko: '출동 중인 구급차는 어떤 신호에서든 가장 먼저예요.' }],
  frente: ['R132', { es: 'El que vira a la izquierda espera al que viene de frente.', en: 'Whoever turns left waits for oncoming traffic.', ko: '좌회전하는 차는 마주 오는 차를 기다려요.' }],
  tierra: ['R122', { es: 'La vía pavimentada va antes que la terracería.', en: 'The paved road goes before the dirt road.', ko: '포장도로가 비포장길보다 먼저예요.' }],
  redondel: ['R122', { es: 'El que ya va dentro del redondel pasa primero.', en: 'Whoever is already in the roundabout goes first.', ko: '회전교차로 안에 있는 차가 먼저예요.' }],
};
const FACIL = ['alto', 'luz', 'alto', 'ceda'], MEDIO = ['derecha', 'frente', 'parpadeo', 'redondel', 'ceda', 'sirena', 'tierra'], DURO = ['tres', 'derecha', 'frente', 'tres', 'sirena', 'parpadeo'];
export function inventar(n: number, r: Azar, antes?: string): Choque & { tipo: string } {
  const lista = n < 3 ? FACIL : n < 9 ? [...MEDIO, 'alto'] : [...DURO, ...MEDIO], tipo = revolver(lista.filter((x) => x !== antes), r)[0], uno = B[Math.floor(r() * 4)], recto = (b: Brazo) => mas(b, FRENTE);
  const clases = revolver<ClaseAuto>(['carro', 'pickup', 'bus', 'moto', 'carro', 'moto'], r), color = revolver(COLOR, r), letras = revolver<Auto['id']>(tipo === 'tres' ? ['A', 'B', 'C'] : ['A', 'B'], r);
  const auto = (i: number, de: Brazo, a = recto(de), k = clases[i]): Auto => ({ id: letras[i], k, de, a, color: color[i] }), arma = (autos: Auto[], por: string, x: Partial<Escena> = {}): Choque & { tipo: string } => ({ tipo, escena: { autos: [...autos].sort((p, q) => (p.id < q.id ? -1 : 1)), ...x }, orden: autos.map((v) => v.id), a: POR[por][0], por: POR[por][1] });
  // `autos` se escribe siempre en el orden en que pasan. `otro` es el que espera.
  const lado = r() < 0.5 ? DER : IZQ, otro = mas(uno, lado), poste = (b: Brazo, s: Poste['s']): Poste => ({ b, s });
  if (tipo === 'alto' || tipo === 'ceda') return arma([auto(0, uno), auto(1, otro)], tipo, { postes: [poste(otro, tipo)] });
  if (tipo === 'luz') return arma([auto(0, uno), auto(1, otro)], 'luz', { postes: [poste(uno, 'verde'), poste(otro, 'rojo')] });
  if (tipo === 'parpadeo') return arma([auto(0, uno), auto(1, otro)], 'parpadeo', { postes: [poste(uno, 'amarilloInt'), poste(otro, 'rojoInt')] });
  if (tipo === 'sirena') return arma([auto(0, uno, recto(uno), 'ambulancia'), auto(1, otro)], 'sirena', { postes: r() < 0.5 ? [poste(uno, 'rojo'), poste(otro, 'verde')] : [poste(uno, 'alto')] });
  if (tipo === 'frente') return arma([auto(0, uno), auto(1, recto(uno), mas(recto(uno), IZQ))], 'frente', r() < 0.5 ? { postes: [poste(uno, 'verde'), poste(recto(uno), 'verde')] } : {});
  if (tipo === 'tierra') return arma([auto(0, uno), auto(1, otro)], 'tierra', { tierra: otro === 'N' || otro === 'S' ? 'NS' : 'EO' });
  if (tipo === 'redondel') { const v: Auto[] = [{ id: 'B', k: r() < 0.5 ? 'carro' : 'moto', de: 'O', a: 'E', color: color[0] }, { id: 'A', k: r() < 0.5 ? 'carro' : 'pickup', de: 'S', a: 'N', color: color[1] }], g = Math.floor(r() * 4); return arma(v.map((x) => ({ ...x, de: mas(x.de, g), a: mas(x.a, g) })), 'redondel', { glorieta: true }); }
  // Uno queda a la derecha del otro: el primero no tiene a nadie a su derecha.
  if (tipo === 'tres') return arma([auto(0, uno), auto(1, mas(uno, IZQ)), auto(2, mas(uno, FRENTE))], 'derecha');
  return arma([auto(0, uno), auto(1, mas(uno, IZQ))], 'derecha');
}
/** Segundos para contestar: empieza con calma y se va apretando. */
export const tiempo = (n: number) => Math.max(4.5, 10 - n * 0.3);
