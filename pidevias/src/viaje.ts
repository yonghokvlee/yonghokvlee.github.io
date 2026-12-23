import type { ClaseAuto, Idioma } from './data/tipos.ts';
/** El viaje por Guatemala: cada acierto y cada turno de agente suman kilómetros, y en cada parada espera un vehículo. Distancias por carretera desde la capital, redondeadas (ver docs). */
export type Auto = { id: string; k: ClaseAuto; color: string; n: Record<Idioma, string> };
export type Parada = { id: string; km: number; n: string; que: Record<Idioma, string>; auto: Auto };
export const PRIMERO: Auto = { id: 'rojo', k: 'carro', color: '#C8322B', n: { es: 'Carro rojo', en: 'Red car', ko: '빨간 승용차' } };
const OESTE = 205;
export const PARADAS: Parada[] = [
  { id: 'antigua', km: 41, n: 'Antigua', que: { es: 'El Arco de Santa Catalina y, atrás, el volcán de Agua.', en: 'The Santa Catalina Arch, with Agua volcano behind it.', ko: '산타 카탈리나 아치와 그 뒤의 아구아 화산이에요.' }, auto: { id: 'tuctuc', k: 'tuctuc', color: '#C8322B', n: { es: 'Tuc-tuc', en: 'Tuk-tuk', ko: '툭툭' } } },
  { id: 'tecpan', km: 86, n: 'Tecpán', que: { es: 'Aquí está Iximché, la antigua capital kaqchikel.', en: 'Home of Iximché, the old Kaqchikel capital.', ko: '칵치켈의 옛 수도 이심체가 있어요.' }, auto: { id: 'picop', k: 'pickup', color: '#2468B0', n: { es: 'Picop azul', en: 'Blue pickup', ko: '파란 픽업' } } },
  { id: 'panajachel', km: 151, n: 'Panajachel', que: { es: 'El lago de Atitlán con sus tres volcanes.', en: 'Lake Atitlán and its three volcanoes.', ko: '아티틀란 호수와 세 화산이 보여요.' }, auto: { id: 'moto', k: 'moto', color: '#2F7D5B', n: { es: 'Moto', en: 'Motorcycle', ko: '오토바이' } } },
  { id: 'xela', km: OESTE, n: 'Quetzaltenango', que: { es: 'Xela y su Templo a Minerva.', en: 'Xela and its Temple of Minerva.', ko: '셀라라고도 불러요. 미네르바 신전이 있어요.' }, auto: { id: 'camioneta', k: 'bus', color: '#C8322B', n: { es: 'Camioneta', en: 'Chicken bus', ko: '카미오네타(치킨버스)' } } },
  { id: 'coban', km: OESTE + 217, n: 'Cobán', que: { es: 'Tierra de la monja blanca, la flor nacional.', en: 'Land of the monja blanca, the national flower.', ko: '국화인 하얀 난초, 몽하 블랑카의 고장이에요.' }, auto: { id: 'jeep', k: 'jeep', color: '#5C7A4A', n: { es: 'Jeep de montaña', en: 'Mountain 4x4', ko: '산악 지프' } } },
  { id: 'riodulce', km: OESTE + 268, n: 'Río Dulce', que: { es: 'El Castillo de San Felipe cuida la entrada al lago de Izabal.', en: 'The Castle of San Felipe guards the way into Lake Izabal.', ko: '산 펠리페 성이 이사발 호수 입구를 지켜요.' }, auto: { id: 'celeste', k: 'carro', color: '#4FA3C7', n: { es: 'Carro celeste', en: 'Sky-blue car', ko: '하늘색 승용차' } } },
  { id: 'flores', km: OESTE + 421, n: 'Flores', que: { es: 'La isla en el lago Petén Itzá.', en: 'The island on Lake Petén Itzá.', ko: '페텐 이차 호수에 떠 있는 섬이에요.' }, auto: { id: 'tuctuc2', k: 'tuctuc', color: '#1F7F8C', n: { es: 'Tuc-tuc petenero', en: 'Petén tuk-tuk', ko: '페텐 툭툭' } } },
  { id: 'tikal', km: OESTE + 484, n: 'Tikal', que: { es: 'El Templo del Gran Jaguar, en medio de la selva.', en: 'The Temple of the Great Jaguar, deep in the jungle.', ko: '밀림 한가운데 있는 위대한 재규어 신전이에요.' }, auto: { id: 'camioneta2', k: 'bus', color: '#1F7F8C', n: { es: 'Camioneta de gala', en: 'Gala chicken bus', ko: '특별 카미오네타' } } },
];
export const KM_ACIERTO = 3, KM_SEGUIDOS = 5, SEGUIDOS = 3;
/** Kilómetros por un acierto: del tercero seguido en adelante valen más. */
export const kmPor = (seguidos: number) => (seguidos >= SEGUIDOS ? KM_SEGUIDOS : KM_ACIERTO);
export const siguiente = (km: number) => PARADAS.find((p) => p.km > km) ?? null;
export const llegadas = (antes: number, ahora: number) => PARADAS.filter((p) => p.km > antes && p.km <= ahora);
export const misAutos = (km: number): Auto[] => [PRIMERO, ...PARADAS.filter((p) => p.km <= km).map((p) => p.auto)];
export const miAuto = (id: string): Auto => [PRIMERO, ...PARADAS.map((p) => p.auto)].find((a) => a.id === id) ?? PRIMERO;
/** Qué parte del tramo entre la parada anterior y la siguiente ya se recorrió, de 0 a 1. */
export const tramo = (km: number) => { const s = siguiente(km); if (!s) return 1; const a = [...PARADAS].reverse().find((p) => p.km <= km)?.km ?? 0; return (km - a) / (s.km - a); };
/** Kilómetros por un turno de agente: 8 por estrella nueva; si ya la tenía, 4 por ganar otra vez. */
export const kmTurno = (antes: number, ahora: number) => (ahora > antes ? (ahora - antes) * 8 : ahora ? 4 : 0);
