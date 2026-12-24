import type { Evento, Idioma, Periodo } from './logica';
const es = {
  cuando: 'Cuándo', donde: 'Dónde', precio: 'Precio', ambiente: 'Foto de ambiente, no es del evento.', ambientes: 'Algunas fotos muestran el lugar y otras son de ambiente. Ninguna es del evento, salvo que lo diga.', delLugar: (a: string) => `Foto del lugar${a && `, ${a}`}.`, fotoDe: (q: string) => `Foto: ${q}`, dominio: 'dominio público', fotosDelLugar: 'Fotos de lugares en Guatemala, recortadas:', edadCorta: 'Edad de tu peque', zonaCorta: 'Zona donde viven', elegir: 'Elegir', detalles: 'Ver detalles', cerrar: 'Cerrar',
  eventos: 'Eventos', porFecha: 'Por fecha', porLugar: 'Por lugar', vienen: 'Lo que viene', verEventos: (n: number) => `Ver los ${n} eventos`, temporada: 'Varios días', sinEventos: 'No hay eventos con ese filtro.', nEventos: (n: number) => (n === 1 ? '1 evento' : `${n} eventos`), abierto: (de: string, a?: string) => (a ? `De ${de} a ${a}` : `Desde las ${de}`), factura: (q: number) => `Con factura de Q${q}`,
  enInstagram: 'Instagram oficial', introQue: 'Eventos y lugares para niños de 0 a 6 años, en la capital y alrededores.', empezar: 'Ver a dónde ir', licencias: 'Licencias', volver: 'Volver', lema: '¿A dónde llevar a tu peque?', hoy: 'Hoy', manana: 'Mañana', guardados: 'Guardados', tres: '3 planes para hoy con tu peque', tresDia: (d: string) => `3 planes para el ${d.toLowerCase()}`, pocos: 'Lo que hay para hoy', pocosDia: (d: string) => `Lo que hay para el ${d.toLowerCase()}`,
  mas: 'Más planes ese día', mejor: (d: string, f: string) => `Ver planes del ${d.toLowerCase()} ${f}`, sinGratisHay: 'Ese día no hay nada gratis. Estos sí se pagan:', sinGratis: 'Ver también los que se pagan', llueve: 'Lluvia', personalizar: 'Edad, zona y siesta de tu peque', tuPeque: 'Tu peque', listo: 'Listo', edadPeque: '¿Qué edad tiene tu peque?', zona: '¿En qué zona viven?', siesta: '¿A qué hora duerme la siesta?', noSiesta: 'No duerme siesta', cualquiera: 'Cualquier edad', privado: 'Esto se queda en tu teléfono. No se lo pasamos a nadie ni te pedimos la ubicación.', aniosUno: 'año', bebe: 'Bebé', sinZona: 'Prefiero no decir',
  r: { tuZona: 'En tu zona', cerca: 'Cerca', techo: 'Bajo techo', siesta: 'siesta', ultimo: 'Último día', soloHoy: 'Solo ese día', peques: 'Para niños' }, viejaFuente: (a: string) => `Dato de ${a}`, nada: 'Para ese día no tenemos ningún plan confirmado.',
  gratis: 'Gratis', edad: 'Edad', todas: 'Todas', anios: 'años', consultar: 'Preguntá el precio', edadNo: 'No dice la edad',
  sinHora: 'Preguntá la hora', hasta: 'hasta el', fuente: 'Fuente', original: 'Ver original', mapa: 'Cómo llegar', calendario: 'Agregar al calendario',
  compartir: 'Mandar por WhatsApp', reservar: 'Reservar', guardar: 'Guardar', quitar: 'Quitar de guardados', revisado: 'Revisado el',
  confirma: 'Confirmá antes de ir', viejo: 'Llevamos más de una semana sin revisarlo. Confirmá antes de salir.', reportar: '¿Viste un error? Avisanos',
  vacioG: 'Todavía no has guardado nada. Tocá el marcador de un plan y aquí lo vas a encontrar.',
  aviso: 'No somos la app oficial de ningún centro comercial, museo ni medio. Los horarios cambian: antes de salir, revisá la publicación original.',
  actualizada: 'Planes actualizados el', idioma: 'Idioma', anuncio: 'Anuncio', verAnuncio: 'Ver anuncio', hayPara: (n: number, e: string | null) => `Hoy hay ${n} ${n === 1 ? 'plan' : 'planes'} para tu ${e ? `peque de ${e}` : 'bebé'}`, nadaHoy: 'Hoy no hay nada confirmado con esos filtros.', para: (e: string) => `3 planes para tu peque de ${e}`, paraBebe: '3 planes para tu bebé', verMas: 'Más planes', semana: 'La semana con los patojos', semanaVer: 'La semana', privacidad: 'Política de privacidad', creditos: 'Las fotos de ambiente son de dominio público (CC0) y vienen de la colección PD12M. Letra: Instrument Sans (OFL).', verPlanes: 'Ver los planes de hoy', visto: 'Lo vi en Finde Peque',
};
export type Textos = typeof es;
const en: Textos = {
  cuando: 'When', donde: 'Where', precio: 'Price', ambiente: 'Mood photo, not from this event.', ambientes: 'Some photos show the actual place and others just set the mood. None are from the event unless it says so.', delLugar: (a: string) => `Photo of the place${a && `, ${a}`}.`, fotoDe: (q: string) => `Photo: ${q}`, dominio: 'public domain', fotosDelLugar: 'Photos of places in Guatemala, cropped:', edadCorta: 'Your kid’s age', zonaCorta: 'Your area', elegir: 'Choose', detalles: 'See details', cerrar: 'Close',
  eventos: 'Events', porFecha: 'By date', porLugar: 'By mall', vienen: 'Coming up', verEventos: (n: number) => `See all ${n} events`, temporada: 'On for several days', sinEventos: 'No events match that filter.', nEventos: (n: number) => (n === 1 ? '1 event' : `${n} events`), abierto: (de: string, a?: string) => (a ? `${de} to ${a}` : `From ${de}`), factura: (q: number) => `With a Q${q} receipt`,
  enInstagram: 'Official Instagram', introQue: 'Events and places for kids 6 and under, in and around Guatemala City.', empezar: 'See what’s on', licencias: 'Licenses', volver: 'Back', lema: 'Where to take the kids?', hoy: 'Today', manana: 'Tomorrow', guardados: 'Saved', tres: '3 things to do with your kid today', tresDia: (d: string) => `3 things to do on ${d}`, pocos: 'What’s on today', pocosDia: (d: string) => `What’s on ${d}`,
  mas: 'More to do that day', mejor: (d: string, f: string) => `See ${d}, ${f}`, sinGratisHay: 'Nothing free that day. These ones are paid:', sinGratis: 'Show paid ones too', llueve: 'Rain', personalizar: 'Your kid’s age, area and nap time', tuPeque: 'Your kid', listo: 'Done', edadPeque: 'How old is your kid?', zona: 'Which zona do you live in?', siesta: 'When is nap time?', noSiesta: 'No nap', cualquiera: 'Any age', privado: 'This stays on your phone. We don’t share it with anyone or ask for your location.', aniosUno: 'yr', bebe: 'Baby', sinZona: 'Rather not say',
  r: { tuZona: 'In your area', cerca: 'Nearby', techo: 'Indoors', siesta: 'nap', ultimo: 'Last day', soloHoy: 'One day only', peques: 'For kids' }, viejaFuente: (a: string) => `Info from ${a}`, nada: 'Nothing confirmed for that day yet.',
  gratis: 'Free', edad: 'Age', todas: 'All', anios: 'yrs', consultar: 'Ask for price', edadNo: 'No age listed',
  sinHora: 'Ask for times', hasta: 'until', fuente: 'Source', original: 'See the page', mapa: 'Directions', calendario: 'Add to calendar',
  compartir: 'Send on WhatsApp', reservar: 'Book', guardar: 'Save', quitar: 'Remove from saved', revisado: 'Checked on',
  confirma: 'Check before you go', viejo: 'We haven’t checked this in over a week. Make sure it’s still on before you go.', reportar: 'Spot a mistake? Let us know',
  vacioG: 'Nothing saved yet. Tap the bookmark on any place and you’ll find it here.',
  aviso: 'We’re not the official app of any mall, museum or news outlet. Times can change, so check the original post before you go.',
  actualizada: 'Last updated', idioma: 'Language', anuncio: 'Ad', verAnuncio: 'See ad', hayPara: (n: number, e: string | null) => `${n} ${n === 1 ? 'thing' : 'things'} to do today with your ${e ? `${parseInt(e, 10)}-year-old` : 'baby'}`, nadaHoy: 'Nothing confirmed today with these filters.', para: (e: string) => `3 things to do with your ${parseInt(e, 10)}-year-old`, paraBebe: '3 things to do with your baby', verMas: 'More places', semana: 'Your week with the kids', semanaVer: 'This week', privacidad: 'Privacy policy', creditos: 'Mood photos are public domain (CC0), from the PD12M collection. Typeface: Instrument Sans (OFL).', verPlanes: 'See today’s places', visto: 'Found on Finde Peque',
};
const ko: Textos = {
  cuando: '언제', donde: '어디서', precio: '가격', ambiente: '분위기 사진이에요. 실제 행사 사진이 아니에요.', ambientes: '사진은 실제 장소 사진이거나 분위기 사진이에요. 따로 적혀 있지 않으면 행사 사진은 아니에요.', delLugar: (a: string) => `실제 장소 사진${a && ` (${a}년)`}.`, fotoDe: (q: string) => `사진: ${q}`, dominio: '저작권이 풀린 사진', fotosDelLugar: '과테말라 장소 사진 (잘라서 썼어요):', edadCorta: '아이 나이', zonaCorta: '우리 동네', elegir: '고르기', detalles: '자세히 보기', cerrar: '닫기',
  eventos: '행사', porFecha: '날짜별', porLugar: '쇼핑몰별', vienen: '다가오는 행사', verEventos: (n: number) => `행사 ${n}개 모두 보기`, temporada: '여러 날 하는 행사', sinEventos: '조건에 맞는 행사가 없어요.', nEventos: (n: number) => `행사 ${n}개`, abierto: (de: string, a?: string) => (a ? `${de}~${a}` : `${de}부터`), factura: (q: number) => `Q${q} 구매 영수증`,
  enInstagram: '공식 인스타', introQue: '초등학교 가기 전 아이와 갈 만한 행사와 장소를 모았어요. 과테말라시티와 근교예요.', empezar: '갈 곳 보기', licencias: '라이선스', volver: '돌아가기', lema: '아이랑 어디 갈까?', hoy: '오늘', manana: '내일', guardados: '저장', tres: '오늘 아이랑 갈 만한 곳 3곳', tresDia: (d: string) => `${d}에 갈 만한 곳 3곳`, pocos: '오늘 갈 만한 곳', pocosDia: (d: string) => `${d}에 갈 만한 곳`,
  mas: '이날 갈 만한 다른 곳', mejor: (d: string, f: string) => `${f} ${d}에 갈 곳 보기`, sinGratisHay: '이날은 무료인 곳이 없어서 유료인 곳을 보여 드려요.', sinGratis: '유료인 곳도 보기', llueve: '비 와요', personalizar: '아이 나이, 동네, 낮잠 시간', tuPeque: '우리 아이', listo: '완료', edadPeque: '아이가 몇 살이에요?', zona: '어느 구역에 사세요?', siesta: '낮잠은 몇 시에 자요?', noSiesta: '낮잠 안 자요', cualquiera: '상관없음', privado: '이 정보는 휴대폰에만 저장돼요. 누구에게도 넘기지 않고, 위치도 묻지 않아요.', aniosUno: '살', bebe: '아기', sinZona: '건너뛰기',
  r: { tuZona: '우리 동네', cerca: '가까워요', techo: '실내', siesta: '낮잠', ultimo: '마지막 날', soloHoy: '이날 하루만', peques: '아이 전용' }, viejaFuente: (a: string) => `${a}년 정보`, nada: '이날은 아직 확인된 곳이 없어요.',
  gratis: '무료', edad: '나이', todas: '전체', anios: '살', consultar: '가격 문의', edadNo: '나이 안내 없음',
  sinHora: '시간 문의', hasta: '마지막 날', fuente: '출처', original: '원문 보기', mapa: '길찾기', calendario: '캘린더에 추가',
  compartir: 'WhatsApp으로 보내기', reservar: '예약', guardar: '저장', quitar: '저장 취소', revisado: '확인',
  confirma: '가기 전에 확인하세요', viejo: '확인한 지 일주일이 넘었어요. 가기 전에 꼭 확인하세요.', reportar: '틀린 내용이 있으면 알려 주세요',
  vacioG: '아직 저장한 곳이 없어요. 마음에 드는 곳의 책갈피를 누르면 여기서 볼 수 있어요.',
  aviso: '쇼핑몰, 박물관, 언론사의 공식 앱이 아니에요. 시간이 바뀔 수 있으니 가기 전에 원문을 확인하세요.',
  actualizada: '마지막 업데이트', idioma: '언어', anuncio: '광고', verAnuncio: '광고 보기', hayPara: (n: number, e: string | null) => `오늘 ${e ? `${e} 아이랑` : '아기랑'} 갈 만한 곳 ${n}곳`, nadaHoy: '오늘은 조건에 맞는 곳이 없네요.', para: (e: string) => `${e} 아이랑 갈 만한 곳 3곳`, paraBebe: '아기랑 갈 만한 곳 3곳', verMas: '다른 곳 보기', semana: '아이랑 보내는 일주일', semanaVer: '이번 주 보기', privacidad: '개인정보처리방침', creditos: '분위기 사진은 모두 저작권이 풀린 사진(CC0)으로 PD12M 모음에서 골랐어요. 글꼴: Instrument Sans (OFL).', verPlanes: '오늘 갈 곳 보기', visto: 'Finde Peque에서 봤어요',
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
/** Con cita se dice la hora; lo que abre todo el día se dice como horario, para que nadie crea que hay que llegar a las cinco. */
export const horario = (p: Periodo, e: Evento, t: Textos) => (!p.de ? t.sinHora : e.puntual ? p.de : t.abierto(p.de, p.a));
export const precioDe = (e: Evento, t: Textos) => (e.compra ? t.factura(e.compra) : e.precio === null ? t.consultar : e.precio === 0 ? t.gratis : `Q${e.precio}`);
