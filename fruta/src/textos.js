// Textos en tres idiomas. Cada uno está escrito de nuevo, no traducido palabra por palabra.
import { origenDe } from './niveles/indice.js';
import { RECETAS } from './niveles/recetas.js';
import { HISTORIA } from './historia.js';
import { SINFIN } from './historia_sinfin.js';
export const NOMBRE = 'Plucoco';
const es = {
  jugar: 'Jugar', seguir: 'Seguir', idioma: 'Español',
  lema: 'Agarrate de la fruta, soltate y ¡pluc!',
  intro: ['La noche antes de la gran merienda…', '«Desde hoy, yo soy banano.»'],
  elegir: '¿Con quién jugás?', listo: '¡Vamos!',
  animales: { coati: ['Nuno', 'Gira mejor en el aire'], capibara: ['Bombo', 'Pesa más y sale más fuerte'], rana: ['Tilín', 'Agarra desde más lejos'], jaguar: ['Motas', 'Salta un poco más alto'], armadillo: ['Bolita', 'Corre más rápido'], perezoso: ['Siestón', 'Se cuelga mucho más rato'] },
  guia: { salta: 'Pulgar derecho: tocá para saltar', mueve: 'Pulgar izquierdo: deslizá para caminar', suelta: 'Cuando los puntos se pongan amarillos, ¡tocá otra vez!', inclina: 'Deslizá para apuntar', zas: 'En amarillo sale más fuerte: ¡ZAS!' },
  frutas: 'frutas', faltan: 'Te faltan', todas: '¡Todas!',
  hecho: '¡Árbol pelado!', puntos: 'Puntos', tiempo: 'Rapidez', limpio: 'Sin morder verduras', record: '¡Récord nuevo!', mejor: 'Tus mejores', otra: 'Otra vez', mapa: 'A la isla', sig: 'Siguiente',
  hojas: ['Todas las frutas', 'Los 3 bananos dorados', (n) => `${n} puntos`],
  pausa: 'Pausa', volver: 'Seguir jugando', ok: 'Listo', reiniciar: 'Reiniciar', musica: 'Música', efectos: 'Efectos', guiaLarga: 'Ver más lejos el salto', licencias: 'Licencias', privacidad: 'Privacidad', creditos: 'Créditos', borrar: 'Borrar todo el avance', seguro: '¿Seguro? Se borra todo.', si: 'Sí, borrar', no: 'No',
  entrar: 'Entrar', hablar: 'Hablar', libreta: 'Rumores', cerrado: (n) => `Primero: ${n}`,
  primero: 'La primera mordida',
  puaj: { pepino: ['«¡Botánicamente, yo también soy fruta!»', '«¡Oiga, eso dolió!»', '«¿Otra vez yo? …¿Le gusto?»'], brocoli: ['«¡Mi peinado!»', '«Soy un coco. Un coco con volumen.»'] },
  comer: { banana: '¡Ñam!', coco: '¡Toc toc!', limon: '¡¡ÁCIDO!!', mango: 'Mmm…' }, zas: '¡ZAS!', poc: '¡POC!', combo: (n) => `x${n}`,
  secreto: '¡Secreto!', atrapa: '¡Atrapalos!', atrapados: 'Atrapados', bienvenida: 'La canasta de la gran merienda',
};
const en = {
  jugar: 'Play', seguir: 'Continue', idioma: 'English',
  lema: 'Grab on, let go… pluck!',
  intro: ['The night before the Big Snack…', '“From now on, I’m a banana.”'],
  elegir: 'Who’s climbing?', listo: 'Let’s go!',
  animales: { coati: ['Nuno', 'Turns better in the air'], capibara: ['Bombo', 'Heavier, so he launches harder'], rana: ['Tilín', 'Grabs from farther away'], jaguar: ['Motas', 'Jumps a little higher'], armadillo: ['Bolita', 'Runs faster'], perezoso: ['Siestón', 'Hangs on much longer'] },
  guia: { salta: 'Right thumb: tap to jump', mueve: 'Left thumb: slide to walk', suelta: 'When the dots turn yellow, tap again!', inclina: 'Slide to aim', zas: 'Yellow means more power: ZING!' },
  frutas: 'fruit', faltan: 'Still to pick', todas: 'Got them all!',
  hecho: 'Tree picked clean!', puntos: 'Points', tiempo: 'Speed', limpio: 'No veggies bitten', record: 'New record!', mejor: 'Your best', otra: 'Again', mapa: 'To the island', sig: 'Next',
  hojas: ['Every fruit', 'All 3 golden bananas', (n) => `${n} points`],
  pausa: 'Paused', volver: 'Keep playing', ok: 'OK', reiniciar: 'Restart', musica: 'Music', efectos: 'Sounds', guiaLarga: 'Show more of the jump', licencias: 'Licenses', privacidad: 'Privacy', creditos: 'Credits', borrar: 'Erase all progress', seguro: 'Erase it all? This can’t be undone.', si: 'Yes, erase', no: 'No',
  entrar: 'Climb', hablar: 'Talk', libreta: 'Rumors', cerrado: (n) => `First: ${n}`,
  primero: 'First Bite',
  puaj: { pepino: ['“Botanically, I AM a fruit!”', '“Hey! That hurt!”', '“Me again? …Do you like me?”'], brocoli: ['“My hair!”', '“I’m a coconut. With volume.”'] },
  comer: { banana: 'Yum!', coco: 'Bonk!', limon: 'SOUR!!', mango: 'Mmm…' }, zas: 'ZING!', poc: 'BONK!', combo: (n) => `x${n}`,
  secreto: 'Secret!', atrapa: 'Catch them!', atrapados: 'Caught', bienvenida: 'The Big Snack basket',
};
const ko = {
  jugar: '시작하기', seguir: '이어서 하기', idioma: '한국어',
  lema: '과일에 매달렸다가, 뽁! 하고 날아가요',
  intro: ['큰 간식날 전날 밤…', '“오늘부터 나도 바나나야.”'],
  elegir: '누구랑 갈까요?', listo: '출발!',
  animales: { coati: ['누노', '공중에서 방향을 잘 바꿔요'], capibara: ['봄보', '묵직해서 더 세게 날아가요'], rana: ['틸린', '더 멀리 있는 과일도 잡아요'], jaguar: ['모타스', '조금 더 높이 뛰어요'], armadillo: ['볼리타', '더 빨리 달려요'], perezoso: ['시에스톤', '훨씬 오래 매달려요'] },
  guia: { salta: '오른손 엄지로 톡! 점프해요', mueve: '왼손 엄지를 밀어서 걸어요', suelta: '점이 노란색이 되면 한 번 더 톡!', inclina: '왼손 엄지로 날아갈 쪽을 골라요', zas: '노란색일 때 놓으면 더 세게, 휙!' },
  frutas: '과일', faltan: '남은 과일', todas: '다 땄다!',
  hecho: '나무 하나 싹쓸이!', puntos: '점수', tiempo: '빠르기', limpio: '채소 안 먹기', record: '새 최고 기록!', mejor: '내 기록', otra: '한 번 더', mapa: '섬으로 가기', sig: '다음 나무',
  hojas: ['과일 모두 따기', '황금 바나나 3개', (n) => `${n}점 넘기`],
  pausa: '잠깐 멈춤', volver: '계속하기', ok: '확인', reiniciar: '처음부터', musica: '음악', efectos: '효과음', guiaLarga: '뛸 길 더 멀리 보기', creditos: '만든 사람들', licencias: '라이선스', privacidad: '개인정보 안내', borrar: '기록 모두 지우기', seguro: '정말 지울까요? 되돌릴 수 없어요.', si: '지우기', no: '취소',
  entrar: '올라가기', hablar: '말 걸기', libreta: '소문', cerrado: (n) => `「${n}」부터 깨고 오세요`,
  primero: '첫입',
  puaj: { pepino: ['“식물학적으로는 나도 열매거든?!”', '“아야! 깨물었어!”', '“또 나야? …혹시 나 좋아해?”'], brocoli: ['“내 머리!”', '“코코넛이라니까. 숱 많은 코코넛.”'] },
  comer: { banana: '냠!', coco: '통통!', limon: '으악 셔!!', mango: '으음~' }, zas: '휙!', poc: '쾅!', combo: (n) => `x${n}`,
  secreto: '숨은 이야기!', atrapa: '잡아라!', atrapados: '잡은 오이', bienvenida: '큰 간식날 바구니',
};
// Une los textos cortos con el cuento de cada región.
for (const [k, t] of Object.entries({ es, en, ko })) { const h = HISTORIA[k]; Object.assign(t.puaj, h.puaj); Object.assign(t.comer, h.comer); Object.assign(t, { regiones: h.regiones, jefes: h.jefes, viajes: h.viajes, vecinos: h.vecinos, tuca: h.tuca, vecino: h.vecino, reglas: h.reglas, secretos: h.secretos, sombreros: h.sombreros, x: h.txt }); }
export const IDIOMAS = { es, en, ko };
export let L = es, cod = 'es';
export function nombreNivel(id) {
  if (id === 'sinfin') return SINFIN[cod].nombre;
  if (id[0] === 'h' || id[0] === 'e') return nombreNivel(origenDe(id)); const z = id[1], q = id.slice(2); if (id === 'r1a1') return L.primero; if (q === 'c') return L.jefes[z]; if (q === 'v') return L.viajes[z]; if (q === 'm') return L.regiones[z]; if (q[0] === 's') return L.secretos[z][q[1] - 1][0];
  const r = RECETAS[z]?.[q.slice(1) - 1]; return r?.[{ es: 2, en: 3, ko: 4 }[cod]] || id;
}
export function ponerIdioma(c) { cod = IDIOMAS[c] ? c : 'es'; L = IDIOMAS[cod]; document.documentElement.lang = cod; }
export function idiomaInicial() { const n = (navigator.language || 'es').slice(0, 2); return IDIOMAS[n] ? n : 'es'; }
