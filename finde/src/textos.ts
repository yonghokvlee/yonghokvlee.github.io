import type { Idioma } from './logica';
const es = {
  lema: '¿A dónde llevamos a los peques?', hoy: 'Hoy', manana: 'Mañana', guardados: 'Guardados', tres: '3 planes para hoy', tresDia: '3 planes para el', pocos: 'Lo que hay para hoy', pocosDia: 'Lo que hay para el',
  mas: 'Más planes ese día', mejor: 'Mejor día', sinGratisHay: 'No encontramos nada gratis para ese día. Estos planes cuestan:', sinGratis: 'Ver también los que cuestan', llueve: 'Lluvia', personalizar: 'Tu peque, tu zona y su siesta', tuPeque: 'Tu peque', listo: 'Listo', edadPeque: '¿Cuántos años tiene tu peque?', zona: '¿Dónde viven?', siesta: '¿A qué hora duerme la siesta?', noSiesta: 'No duerme siesta', cualquiera: 'Cualquiera', privado: 'Esto se queda en tu teléfono y no se comparte con los anunciantes. No pedimos tu ubicación.', aniosUno: 'año', bebe: 'Bebé', sinZona: 'Prefiero no decir',
  r: { tuZona: 'En tu zona', cerca: 'Cerca', techo: 'Bajo techo', siesta: '✓ siesta', ultimo: 'Último día', soloHoy: 'Solo ese día', peques: 'Para niños' }, viejaFuente: 'Dato de', nada: 'Ese día no encontramos planes confirmados.',
  gratis: 'Gratis', edad: 'Edad', todas: 'Todas', anios: 'años', consultar: 'Precio: ?', edadNo: 'Edad no publicada',
  sinHora: 'Consultar hora', hasta: 'hasta el', fuente: 'Fuente', original: 'Ver original', mapa: 'Cómo llegar',
  compartir: 'Mandar por WhatsApp', reservar: 'Reservar', guardar: 'Guardar', quitar: 'Quitar de guardados', revisado: 'Revisado el',
  confirma: 'Confirmá antes de ir', viejo: 'Hace más de una semana que no lo revisamos. Confirmá antes de salir.', reportar: '¿Algo está mal? Avisanos',
  vacio: 'No encontramos planes con estos filtros.', vacioG: 'Guardá un plan con el corazón y lo vas a ver aquí.', limpiar: 'Quitar filtros',
  aviso: 'Guía independiente. No somos la app oficial de ningún centro comercial, museo ni medio. Los horarios pueden cambiar: confirmá en la publicación original.',
  actualizada: 'Agenda actualizada el', idioma: 'Idioma', anuncio: 'Anuncio', verAnuncio: 'Ver anuncio', hayPara: (n: number, e: string | null) => `Hoy hay ${n} para tu ${e ? `peque de ${e}` : 'bebé'}`, nadaHoy: 'Hoy no encontramos planes confirmados. Aquí abajo hay algo para jugar en casa.', para: (e: string) => `3 planes para tu peque de ${e}`, paraBebe: '3 planes para tu bebé', omitir: 'Ahora no', trivia: 'Pregunta para tu peque', bien: '¡Bien!', casi: 'Casi. Es:', aciertos: 'aciertos', manana1: 'Mañana', verMas: 'Ver más planes', semana: 'Tu semana con los peques', semanaVer: 'Ver mi semana', reto: 'Si hoy se quedan en casa', hecho: '¡Lo hicimos!', hechoYa: 'Hecho hoy', racha: 'Racha', dia1: 'día', dias: 'días', fuimos: '¡Fuimos!', yaFuimos: 'Ya fuimos', album: 'Álbum de paseos', albumVacio: 'Tocá un plan y marcá «¡Fuimos!» para ganar su sello.', visto: 'Lo vi en Finde Peque',
};
export type Textos = typeof es;
const en: Textos = {
  lema: 'Where do we take the kids?', hoy: 'Today', manana: 'Tomorrow', guardados: 'Saved', tres: '3 plans for today', tresDia: '3 plans for', pocos: 'What is on today', pocosDia: 'What is on',
  mas: 'More plans that day', mejor: 'Better day', sinGratisHay: 'We found nothing free that day. These plans cost money:', sinGratis: 'Include paid plans', llueve: 'Rain', personalizar: 'Your kid, your area, nap time', tuPeque: 'Your kid', listo: 'Done', edadPeque: 'How old is your kid?', zona: 'Where do you live?', siesta: 'When is nap time?', noSiesta: 'No nap', cualquiera: 'Any', privado: 'This stays on your phone and is not shared with advertisers. We do not ask for your location.', aniosUno: 'yr', bebe: 'Baby', sinZona: 'Rather not say',
  r: { tuZona: 'In your area', cerca: 'Nearby', techo: 'Indoors', siesta: '✓ nap', ultimo: 'Last day', soloHoy: 'That day only', peques: 'For kids' }, viejaFuente: 'Info from', nada: 'We found no confirmed plans for that day.',
  gratis: 'Free', edad: 'Age', todas: 'All', anios: 'yrs', consultar: 'Price: ?', edadNo: 'Age not published',
  sinHora: 'Ask time', hasta: 'until', fuente: 'Source', original: 'See original', mapa: 'Directions',
  compartir: 'Send on WhatsApp', reservar: 'Book', guardar: 'Save', quitar: 'Remove from saved', revisado: 'Checked on',
  confirma: 'Confirm before going', viejo: 'We have not checked this in over a week. Confirm before you go.', reportar: 'Something wrong? Tell us',
  vacio: 'No plans match these filters.', vacioG: 'Tap the heart on a plan to keep it here.', limpiar: 'Clear filters',
  aviso: 'Independent guide. We are not the official app of any mall, museum or news outlet. Times can change: confirm in the original post.',
  actualizada: 'Listings updated on', idioma: 'Language', anuncio: 'Ad', verAnuncio: 'See ad', hayPara: (n: number, e: string | null) => `${n} for your ${e ? `kid (${e})` : 'baby'} today`, nadaHoy: 'We found no confirmed plans today. Below is something to play at home.', para: (e: string) => `3 plans for your kid (${e})`, paraBebe: '3 plans for your baby', omitir: 'Not now', trivia: 'Question for your kid', bien: 'Yes!', casi: 'Almost. It is:', aciertos: 'right', manana1: 'Tomorrow', verMas: 'More plans', semana: 'Your week with the kids', semanaVer: 'See my week', reto: 'If you stay home today', hecho: 'We did it!', hechoYa: 'Done today', racha: 'Streak', dia1: 'day', dias: 'days', fuimos: 'We went!', yaFuimos: 'We went', album: 'Outing album', albumVacio: 'Open a plan and tap “We went!” to earn its stamp.', visto: 'Found on Finde Peque',
};
const ko: Textos = {
  lema: '아이랑 어디 갈까?', hoy: '오늘', manana: '내일', guardados: '저장', tres: '오늘 갈 곳 3개', tresDia: '갈 곳 3개,', pocos: '오늘 갈 수 있는 곳', pocosDia: '갈 수 있는 곳,',
  mas: '그날의 다른 곳', mejor: '더 좋은 날', sinGratisHay: '그날은 무료인 곳이 없어요. 돈이 드는 곳이에요:', sinGratis: '유료도 보기', llueve: '비', personalizar: '아이 나이, 동네, 낮잠 시간', tuPeque: '우리 아이', listo: '완료', edadPeque: '아이가 몇 살인가요?', zona: '어디에 사세요?', siesta: '낮잠은 언제 자나요?', noSiesta: '안 자요', cualquiera: '상관없음', privado: '이 정보는 휴대폰에만 남고 광고주에게 주지 않아요. 위치 권한도 묻지 않아요.', aniosUno: '세', bebe: '아기', sinZona: '말하지 않을래요',
  r: { tuZona: '우리 동네', cerca: '가까움', techo: '실내', siesta: '✓ 낮잠', ultimo: '마지막 날', soloHoy: '그날만', peques: '어린이용' }, viejaFuente: '정보 기준', nada: '그날은 확인된 곳이 없어요.',
  gratis: '무료', edad: '나이', todas: '전체', anios: '세', consultar: '가격: ?', edadNo: '나이 미공개',
  sinHora: '시간 문의', hasta: '마지막 날', fuente: '출처', original: '원래 글 보기', mapa: '길 찾기',
  compartir: 'WhatsApp으로 보내기', reservar: '예약', guardar: '저장하기', quitar: '저장 취소', revisado: '확인한 날',
  confirma: '가기 전 확인', viejo: '확인한 지 일주일이 넘었어요. 가기 전에 꼭 확인하세요.', reportar: '틀린 내용이 있나요? 알려 주세요',
  vacio: '조건에 맞는 행사가 없어요.', vacioG: '하트를 누르면 여기에 모여요.', limpiar: '조건 지우기',
  aviso: '독립적으로 만든 안내 앱입니다. 어떤 쇼핑몰, 박물관, 언론사의 공식 앱도 아닙니다. 시간이 바뀔 수 있으니 원래 글에서 확인하세요.',
  actualizada: '행사 정보 업데이트', idioma: '언어', anuncio: '광고', verAnuncio: '광고 보기', hayPara: (n: number, e: string | null) => `오늘 ${e ? `${e} 아이와` : '아기와'} 갈 곳 ${n}개`, nadaHoy: '오늘은 확인된 곳이 없어요. 아래에 집에서 할 놀이가 있어요.', para: (e: string) => `${e} 아이와 갈 곳 3개`, paraBebe: '아기와 갈 곳 3개', omitir: '나중에', trivia: '아이에게 내는 문제', bien: '정답!', casi: '아쉬워요. 정답은', aciertos: '개 맞힘', manana1: '내일', verMas: '다른 곳 보기', semana: '아이와 보내는 일주일', semanaVer: '일주일 계획 보기', reto: '오늘 집에 있다면', hecho: '했어요!', hechoYa: '오늘 완료', racha: '연속', dia1: '일', dias: '일', fuimos: '다녀왔어요!', yaFuimos: '다녀온 곳', album: '나들이 도장첩', albumVacio: '갈 곳을 눌러 "다녀왔어요!"를 표시하면 도장을 받아요.', visto: 'Finde Peque에서 봤어요',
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
