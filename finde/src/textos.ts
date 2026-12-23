import type { Idioma } from './logica';
const es = {
  lema: '¿A dónde llevamos a los peques?', hoy: 'Hoy', manana: 'Mañana', guardados: 'Guardados', tres: '3 planes para hoy', tresDia: '3 planes para el', pocos: 'Lo que hay para hoy', pocosDia: 'Lo que hay para el',
  mas: 'Más planes ese día', mejor: 'Mejor día', sinGratisHay: 'No encontramos nada gratis para ese día. Estos planes cuestan:', sinGratis: 'Ver también los que cuestan', llueve: 'Lluvia', personalizar: 'Tu peque, tu zona y su siesta', tuPeque: 'Tu peque', listo: 'Listo', edadPeque: '¿Qué edad tiene tu peque?', zona: '¿Dónde viven?', siesta: '¿A qué hora duerme la siesta?', noSiesta: 'No duerme siesta', cualquiera: 'Cualquiera', privado: 'Esto se queda en tu teléfono y no se comparte con los anunciantes. No pedimos tu ubicación.', aniosUno: 'año', bebe: 'Bebé', sinZona: 'Prefiero no decir',
  r: { tuZona: 'En tu zona', cerca: 'Cerca', techo: 'Bajo techo', siesta: 'siesta', ultimo: 'Último día', soloHoy: 'Solo ese día', peques: 'Para niños' }, viejaFuente: 'Dato de', nada: 'Ese día no encontramos planes confirmados.',
  gratis: 'Gratis', edad: 'Edad', todas: 'Todas', anios: 'años', consultar: 'Preguntá el precio', edadNo: 'Edad no publicada',
  sinHora: 'Preguntá la hora', hasta: 'hasta el', fuente: 'Fuente', original: 'Ver original', mapa: 'Cómo llegar', calendario: 'Al calendario',
  compartir: 'Mandar por WhatsApp', reservar: 'Reservar', guardar: 'Guardar', quitar: 'Quitar de guardados', revisado: 'Revisado el',
  confirma: 'Confirmá antes de ir', viejo: 'Hace más de una semana que no lo revisamos. Confirmá antes de salir.', reportar: '¿Algo está mal? Avisanos',
  vacio: 'No encontramos planes con estos filtros.', vacioG: 'Todavía no guardaste nada. Tocá el separador de un plan y lo vas a tener aquí.', limpiar: 'Quitar filtros',
  aviso: 'Guía independiente. No somos la app oficial de ningún centro comercial, museo ni medio. Los horarios pueden cambiar: confirmá en la publicación original.',
  actualizada: 'Agenda actualizada el', idioma: 'Idioma', anuncio: 'Anuncio', verAnuncio: 'Ver anuncio', hayPara: (n: number, e: string | null) => `Hoy hay ${n} para tu ${e ? `peque de ${e}` : 'bebé'}`, nadaHoy: 'Con estos filtros no hay planes confirmados hoy. Buen día para quedarse en casa:', para: (e: string) => `3 planes para tu peque de ${e}`, paraBebe: '3 planes para tu bebé', omitir: 'Ahora no', trivia: 'Preguntale a tu peque', bien: 'Eso es:', casi: 'Casi. Era:', aciertos: (n: number) => (n === 1 ? 'Lleva 1 buena' : `Lleva ${n} buenas`), a: 'a', enCasa: 'En casa', manana1: 'Mañana', verMas: 'Más planes', semana: 'La semana con los patojos', semanaVer: 'La semana', reto: 'En casa hoy', hecho: 'Ya lo jugamos', hechoYa: 'Listo por hoy', racha: 'Seguidos', dia1: 'día', dias: 'días', fuimos: 'Ya fuimos', yaFuimos: 'Quitar del tejido', tela: 'El tejido de su familia', telaVacia: 'Cada juego y cada paseo deja una figura. Con doce terminan la tela.', telaLista: 'Terminaron esta tela. La próxima figura empieza otra.', telaN: (n: number) => `Tela ${n}`, telaVan: (n: number, de: number, k: number) => `${k > 1 ? `Tela ${k}. ` : ''}${n} de ${de} figuras`, elegiFigura: 'Que tu peque elija la figura de hoy', figura: 'Dibujo', queElija: 'Que elija tu peque', queElijaComo: 'Tocá un dibujo. Ese es el plan.', otraVez: 'Otra vez', cerrar: 'Cerrar', verTela: 'Ver su figura', creditos: 'Dibujos a partir de Temaki y Maki (CC0). Letra Archivo, de Omnibus-Type (OFL).', verPlanes: 'Ver los planes de hoy', visto: 'Lo vi en Finde Peque',
};
export type Textos = typeof es;
const en: Textos = {
  lema: 'Where do we take the kids?', hoy: 'Today', manana: 'Tomorrow', guardados: 'Saved', tres: '3 plans for today', tresDia: '3 plans for', pocos: 'What is on today', pocosDia: 'What is on',
  mas: 'More plans that day', mejor: 'Better day', sinGratisHay: 'We found nothing free that day. These plans cost money:', sinGratis: 'Include paid plans', llueve: 'Rain', personalizar: 'Your kid, your area, nap time', tuPeque: 'Your kid', listo: 'Done', edadPeque: 'How old is your kid?', zona: 'Where do you live?', siesta: 'When is nap time?', noSiesta: 'No nap', cualquiera: 'Any', privado: 'This stays on your phone and is not shared with advertisers. We do not ask for your location.', aniosUno: 'yr', bebe: 'Baby', sinZona: 'Rather not say',
  r: { tuZona: 'In your area', cerca: 'Nearby', techo: 'Indoors', siesta: 'nap', ultimo: 'Last day', soloHoy: 'That day only', peques: 'For kids' }, viejaFuente: 'Info from', nada: 'We found no confirmed plans for that day.',
  gratis: 'Free', edad: 'Age', todas: 'All', anios: 'yrs', consultar: 'Ask the price', edadNo: 'Age not published',
  sinHora: 'Ask the time', hasta: 'until', fuente: 'Source', original: 'See original', mapa: 'Directions', calendario: 'Add to calendar',
  compartir: 'Send on WhatsApp', reservar: 'Book', guardar: 'Save', quitar: 'Remove from saved', revisado: 'Checked on',
  confirma: 'Confirm before going', viejo: 'We have not checked this in over a week. Confirm before you go.', reportar: 'Something wrong? Tell us',
  vacio: 'No plans match these filters.', vacioG: 'Nothing saved yet. Tap the bookmark on a plan to keep it here.', limpiar: 'Clear filters',
  aviso: 'Independent guide. We are not the official app of any mall, museum or news outlet. Times can change: confirm in the original post.',
  actualizada: 'Listings updated on', idioma: 'Language', anuncio: 'Ad', verAnuncio: 'See ad', hayPara: (n: number, e: string | null) => `${n} for your ${e ? `kid (${e})` : 'baby'} today`, nadaHoy: 'No confirmed plans today with these filters. A good day to stay home:', para: (e: string) => `3 plans for your kid (${e})`, paraBebe: '3 plans for your baby', omitir: 'Not now', trivia: 'Ask your kid', bien: 'That is right:', casi: 'Close. It was:', aciertos: (n: number) => `${n} right so far`, a: 'to', enCasa: 'At home', manana1: 'Tomorrow', verMas: 'More plans', semana: 'Your week with the kids', semanaVer: 'The week', reto: 'At home today', hecho: 'We played it', hechoYa: 'Done for today', racha: 'In a row', dia1: 'day', dias: 'days', fuimos: 'We went', yaFuimos: 'Remove from the weaving', tela: 'Your family weaving', telaVacia: 'Every game and every outing leaves a figure. Twelve finish the cloth.', telaLista: 'You finished this cloth. The next figure starts a new one.', telaN: (n: number) => `Cloth ${n}`, telaVan: (n: number, de: number, k: number) => `${k > 1 ? `Cloth ${k}. ` : ''}${n} of ${de} figures`, elegiFigura: 'Let your kid pick today’s figure', figura: 'Picture', queElija: 'Let your kid choose', queElijaComo: 'Tap a picture. That is the plan.', otraVez: 'Again', cerrar: 'Close', verTela: 'See its figure', creditos: 'Pictures based on Temaki and Maki (CC0). Typeface Archivo, by Omnibus-Type (OFL).', verPlanes: 'See today’s plans', visto: 'Found on Finde Peque',
};
const ko: Textos = {
  lema: '아이랑 어디 갈까?', hoy: '오늘', manana: '내일', guardados: '저장', tres: '오늘 갈 곳 3개', tresDia: '갈 곳 3개,', pocos: '오늘 갈 수 있는 곳', pocosDia: '갈 수 있는 곳,',
  mas: '그날의 다른 곳', mejor: '더 좋은 날', sinGratisHay: '그날은 무료인 곳이 없어요. 돈이 드는 곳이에요:', sinGratis: '유료도 보기', llueve: '비', personalizar: '아이 나이, 동네, 낮잠 시간', tuPeque: '우리 아이', listo: '완료', edadPeque: '아이가 몇 살인가요?', zona: '어디에 사세요?', siesta: '낮잠은 언제 자나요?', noSiesta: '안 자요', cualquiera: '상관없음', privado: '이 정보는 휴대폰에만 남고 광고주에게 주지 않아요. 위치 권한도 묻지 않아요.', aniosUno: '세', bebe: '아기', sinZona: '말하지 않을래요',
  r: { tuZona: '우리 동네', cerca: '가까움', techo: '실내', siesta: '낮잠', ultimo: '마지막 날', soloHoy: '그날만', peques: '어린이용' }, viejaFuente: '정보 기준', nada: '그날은 확인된 곳이 없어요.',
  gratis: '무료', edad: '나이', todas: '전체', anios: '세', consultar: '가격은 문의', edadNo: '나이 미공개',
  sinHora: '시간 문의', hasta: '마지막 날', fuente: '출처', original: '원래 글 보기', mapa: '길 찾기', calendario: '캘린더에 추가',
  compartir: 'WhatsApp으로 보내기', reservar: '예약', guardar: '저장하기', quitar: '저장 취소', revisado: '확인한 날',
  confirma: '가기 전 확인', viejo: '확인한 지 일주일이 넘었어요. 가기 전에 꼭 확인하세요.', reportar: '틀린 내용이 있나요? 알려 주세요',
  vacio: '조건에 맞는 행사가 없어요.', vacioG: '아직 저장한 곳이 없어요. 책갈피를 누르면 여기에 모여요.', limpiar: '조건 지우기',
  aviso: '독립적으로 만든 안내 앱입니다. 어떤 쇼핑몰, 박물관, 언론사의 공식 앱도 아닙니다. 시간이 바뀔 수 있으니 원래 글에서 확인하세요.',
  actualizada: '행사 정보 업데이트', idioma: '언어', anuncio: '광고', verAnuncio: '광고 보기', hayPara: (n: number, e: string | null) => `오늘 ${e ? `${e} 아이와` : '아기와'} 갈 곳 ${n}개`, nadaHoy: '오늘은 이 조건에 맞는 곳이 없어요. 집에서 놀기 좋은 날이에요.', para: (e: string) => `${e} 아이와 갈 곳 3개`, paraBebe: '아기와 갈 곳 3개', omitir: '나중에', trivia: '아이에게 내는 문제', bien: '맞아요.', casi: '아쉬워요. 정답은', aciertos: (n: number) => `지금까지 ${n}개 맞혔어요`, a: '~', enCasa: '집에서', manana1: '내일', verMas: '다른 곳 보기', semana: '아이와 보내는 일주일', semanaVer: '일주일 계획 보기', reto: '오늘 집에서', hecho: '해 봤어요', hechoYa: '오늘 완료', racha: '연속', dia1: '일', dias: '일', fuimos: '다녀왔어요', yaFuimos: '직물에서 빼기', tela: '우리 가족 직물', telaVacia: '놀이나 나들이를 할 때마다 그림이 하나씩 짜여요. 열두 개면 한 장이 완성돼요.', telaLista: '직물 한 장을 완성했어요. 다음 그림부터 새 직물이에요.', telaN: (n: number) => `${n}번째 직물`, telaVan: (n: number, de: number, k: number) => `${k > 1 ? `${k}번째 직물. ` : ''}그림 ${de}개 중 ${n}개`, elegiFigura: '오늘의 그림을 아이가 골라요', figura: '그림', queElija: '아이가 고르기', queElijaComo: '그림 하나를 누르면 그곳으로 가요.', otraVez: '다시', cerrar: '닫기', verTela: '짜인 그림 보기', creditos: '그림 원본: Temaki, Maki (CC0). 글꼴: Omnibus-Type의 Archivo (OFL).', verPlanes: '오늘 갈 곳 보기', visto: 'Finde Peque에서 봤어요',
};
export const TEXTOS: Record<Idioma, Textos> = { es, en, ko };
const DIAS: Record<Idioma, string[]> = {
  es: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  ko: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
};
const MESES: Record<'es' | 'en', string[]> = {
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
// Hermes no siempre trae Intl completo; estas tablas dan el mismo texto en todos los teléfonos.
export const nombreDia = (f: string, i: Idioma) => DIAS[i][new Date(f).getUTCDay()];
export function fechaCorta(f: string, i: Idioma) {
  const [, m, d] = f.split('-').map(Number);
  return i === 'ko' ? `${m}월 ${d}일` : i === 'en' ? `${MESES.en[m - 1]} ${d}` : `${d} de ${MESES.es[m - 1]}`;
}
