import { espera } from './elegir';
import { diasEntre, entreDos, seguro, type Evento, type Idioma, type Periodo } from './logica';
const es = {
  porLugar: 'Por mall', idiomas: 'Idioma', tuPeque: 'Edad y zona', titulo: (dia: string | null, edad: string | null) => `${dia ?? 'Hoy'}${edad ? `, con tu peque de ${edad}` : ' con tu peque'}`, tituloBebe: (dia: string | null) => `${dia ?? 'Hoy'}, con tu bebé`,
  horas: (de: string, a?: string) => (a ? `De ${de} a ${a}` : `Desde las ${de}`), ahora: (a?: string) => (a ? `Abierto hasta las ${a}` : 'Abierto ahora'), enRato: (min: number, cita: boolean) => `${cita ? 'Empieza' : 'Abre'} en ${min} min`, aLas: (h: string, cita: boolean) => (cita ? `Empieza a las ${h}` : `Abre a las ${h}`),
  suele: (de: string, a?: string) => (a ? `Suele abrir de ${de} a ${a}` : `Suele abrir a las ${de}`), anunciado: (h: string) => `${h}, según el anuncio`, anunciadoDe: (de: string, a?: string) => (a ? `${de} a ${a}, según el anuncio` : `Desde las ${de}, según el anuncio`), confirmar: 'Confirmar horario', llamar: 'Llamar', finde: 'Para este fin de semana', domingo: 'Para el domingo', deEl: (f: string) => `La información es de ${f}. Confirmá antes de salir.`, agendaVieja: (f: string) => `No tenemos eventos nuevos desde el ${f}`, agendaViejaMas: 'Por eso primero te mostramos lugares que abren todo el año.', anunciados: (n: number) => (n === 1 ? 'Ver 1 evento que se había anunciado' : `Ver ${n} eventos que se habían anunciado`), sinRevisarMas: 'Pudieron cambiar o cancelarse.', feriado: 'Es feriado y no sabemos qué abre. Preferimos no adivinar.',
  losDos: (q: number) => `Q${q} adulto + niño`, porNino: (q: number) => `Q${q} por niño`, cadaUno: (n: string, a: string) => `Niños ${n}, adultos ${a}`, otra: 'Otra idea', fuimos: 'Ya fuimos', noVa: 'No es para nosotros', apartado: 'Listo, no te lo vamos a sugerir por un tiempo.', deVuelta: 'Volver a sugerirlo', verTodo: 'Ver todos los eventos y lugares', siempre: 'Lugares que abren todo el año', verMas: 'Ver más lugares', sinEventos: 'Por ahora no hay eventos con fecha.',
  viejo: (f: string) => `Lo revisamos el ${f}. Confirmá antes de salir.`, edadNo: 'No publican una edad', creemos: (a: number, b: number) => `Para nosotros, ${b <= 6 ? `de ${a} a ${b} años` : !a ? 'desde bebé' : a === 1 ? 'desde 1 año' : `desde los ${a} años`}`,
  cuando: 'Cuándo', donde: 'Dónde', precio: 'Precio', ambiente: 'Foto de ambiente, no del lugar ni del evento.', ambientes: 'Algunas fotos muestran el lugar y otras son de ambiente. Ninguna es del evento, salvo que lo diga.', delLugar: (a: string) => `Foto del lugar${a && `, ${a}`}.`, fotoDe: (q: string) => `Foto: ${q}`, dominio: 'dominio público', fotosDelLugar: 'Fotos de lugares en Guatemala, recortadas:', edadCorta: 'Edad de tu peque', zonaCorta: 'Zona donde viven', elegir: 'Elegir', detalles: 'Ver detalles', cerrar: 'Cerrar',
  eventos: 'Eventos', porFecha: 'Por fecha', vienen: 'Lo que viene', temporada: 'Varios días', nPlanes: (n: number) => (!n ? 'Nada por ahora' : n === 1 ? '1 plan' : `${n} planes`), factura: (q: number) => `Con factura de Q${q}`,
  enInstagram: 'Instagram oficial', introQue: 'Eventos y lugares para niños de 0 a 6 años, en la capital y alrededores.', empezar: 'Ver a dónde ir', licencias: 'Licencias', volver: 'Volver', lema: '¿A dónde llevar a tu peque?', hoy: 'Hoy', manana: 'Mañana', guardados: 'Guardados', 
  mejor: (d: string, f: string) => `Ver el ${d.toLowerCase()} ${f}`, sinGratisHay: 'Ese día no hay nada gratis. Estos sí se pagan:', sinGratis: 'Ver también los que se pagan', llueve: 'Lluvia', personalizar: 'Edad, zona y siesta de tu peque', listo: 'Listo', edadPeque: '¿Qué edad tiene tu peque?', zona: '¿En qué zona viven?', siesta: '¿A qué hora duerme la siesta?', noSiesta: 'No duerme siesta', cualquiera: 'Cualquier edad', privado: 'Esto se queda en tu teléfono. No se lo pasamos a nadie ni te pedimos la ubicación.', aniosUno: 'año', bebe: 'Bebé', sinZona: 'Prefiero no decir',
  r: { tuZona: 'En tu zona', cerca: 'Cerca', techo: 'Bajo techo', siesta: 'siesta', ultimo: 'Último día', soloHoy: 'Solo ese día', peques: 'Para niños', nuevo: 'Primera vez que te lo sugerimos' }, nada: 'Para ese día no tenemos ningún plan confirmado.',
  gratis: 'Gratis', anios: 'años', consultar: 'No dicen el precio', previa: 'Con reserva', aparte: (x: string) => `${x} aparte`, desdeQ: (x: string) => `Desde ${x}`, extranjero: (q: number) => `extranjeros Q${q} cada uno`, seFue: 'Ya no está en la agenda. Pudo cancelarse o cambiar: preguntá antes de ir.', termino: 'Ya terminó.', cambio: 'Cambió la fecha o la hora desde que lo guardaste.', quitarlo: 'Quitar', finEstimado: 'La hora en que termina es un cálculo nuestro.', 
  sinHora: 'Preguntá la hora', hasta: 'hasta el', edad: 'Edad', fuente: 'Fuente', original: 'Ver original', mapa: 'Cómo llegar', calendario: 'Agregar al calendario',
  compartir: 'Mandar por WhatsApp', reservar: 'Reservar', guardar: 'Guardar', quitar: 'Quitar de guardados', revisado: 'Revisado el',
  confirma: 'Confirmá antes de ir', reportar: '¿Viste un error? Avisanos',
  vacioG: 'Todavía no has guardado nada. Tocá el marcador de un plan y aquí lo vas a encontrar.',
  aviso: 'No somos la app oficial de ningún centro comercial, museo ni medio. Los horarios cambian: antes de salir, revisá la publicación original.',
  actualizada: 'Planes actualizados el', anuncio: 'Anuncio', verAnuncio: 'Ver anuncio', nadaHoy: 'Para hoy no tenemos ningún plan confirmado.', privacidad: 'Política de privacidad', creditos: 'Las fotos de ambiente son de dominio público (CC0) y vienen de Wikimedia Commons. Letra: Instrument Sans (OFL).', verPlanes: 'Ver los planes de hoy', visto: 'Lo vi en Finde Peque',
};
export type Textos = typeof es;
const en: Textos = {
  porLugar: 'By mall', idiomas: 'Language', tuPeque: 'Age and area', titulo: (dia: string | null, edad: string | null) => `${dia ?? 'Today'} with your ${edad ? `${parseInt(edad, 10)}-year-old` : 'little one'}`, tituloBebe: (dia: string | null) => `${dia ?? 'Today'} with your baby`,
  horas: (de: string, a?: string) => (a ? `${de} to ${a}` : `From ${de}`), ahora: (a?: string) => (a ? `Open until ${a}` : 'Open now'), enRato: (min: number, cita: boolean) => `${cita ? 'Starts' : 'Opens'} in ${min} min`, aLas: (h: string, cita: boolean) => (cita ? `Starts at ${h}` : `Opens at ${h}`),
  suele: (de: string, a?: string) => (a ? `Usually open ${de} to ${a}` : `Usually opens at ${de}`), anunciado: (h: string) => `${h}, as announced`, anunciadoDe: (de: string, a?: string) => (a ? `${de} to ${a}, as announced` : `From ${de}, as announced`), confirmar: 'Check the hours', llamar: 'Call', finde: 'For this weekend', domingo: 'For Sunday', deEl: (f: string) => `This information is from ${f}. Check before you go.`, agendaVieja: (f: string) => `No new events since ${f}`, agendaViejaMas: 'So we’re showing you places that are open all year first.', anunciados: (n: number) => (n === 1 ? 'See 1 event announced earlier' : `See ${n} events announced earlier`), sinRevisarMas: 'They may have changed or been cancelled.', feriado: 'It’s a holiday and we don’t know what’s open. We’d rather not guess.',
  losDos: (q: number) => `Q${q} adult + kid`, porNino: (q: number) => `Q${q} per kid`, cadaUno: (n: string, a: string) => `Kids ${n}, adults ${a}`, otra: 'Another idea', fuimos: 'We’ve been', noVa: 'Not for us', apartado: 'Got it. We won’t suggest it for a while.', deVuelta: 'Suggest it again', verTodo: 'See all events and places', siempre: 'Places open all year', verMas: 'See more places', sinEventos: 'No dated events right now.',
  viejo: (f: string) => `Last checked on ${f}. Make sure before you go.`, edadNo: 'No age given', creemos: (a: number, b: number) => `We’d say ${b <= 6 ? `ages ${a} to ${b}` : a ? `${a} and up` : 'any age'}`,
  cuando: 'When', donde: 'Where', precio: 'Price', ambiente: 'Mood photo, not of this place or event.', ambientes: 'Some photos show the actual place and others just set the mood. None are from the event unless it says so.', delLugar: (a: string) => `Photo of the place${a && `, ${a}`}.`, fotoDe: (q: string) => `Photo: ${q}`, dominio: 'public domain', fotosDelLugar: 'Photos of places in Guatemala, cropped:', edadCorta: 'Your kid’s age', zonaCorta: 'Your area', elegir: 'Choose', detalles: 'See details', cerrar: 'Close',
  eventos: 'Events', porFecha: 'By date', vienen: 'Coming up', temporada: 'On for several days', nPlanes: (n: number) => (!n ? 'Nothing yet' : n === 1 ? '1 thing to do' : `${n} things to do`), factura: (q: number) => `With a Q${q} receipt`,
  enInstagram: 'Official Instagram', introQue: 'Events and places for kids 6 and under, in and around Guatemala City.', empezar: 'See what’s on', licencias: 'Licenses', volver: 'Back', lema: 'Where to take the kids?', hoy: 'Today', manana: 'Tomorrow', guardados: 'Saved', 
  mejor: (d: string, f: string) => `See ${d}, ${f}`, sinGratisHay: 'Nothing free that day. These ones are paid:', sinGratis: 'Show paid ones too', llueve: 'Rain', personalizar: 'Your kid’s age, area and nap time', listo: 'Done', edadPeque: 'How old is your kid?', zona: 'Which zona do you live in?', siesta: 'When is nap time?', noSiesta: 'No nap', cualquiera: 'Any age', privado: 'This stays on your phone. We don’t share it with anyone or ask for your location.', aniosUno: 'yr', bebe: 'Baby', sinZona: 'Rather not say',
  r: { tuZona: 'In your area', cerca: 'Nearby', techo: 'Indoors', siesta: 'nap', ultimo: 'Last day', soloHoy: 'One day only', peques: 'For kids', nuevo: 'First time we suggest it' }, nada: 'Nothing confirmed for that day yet.',
  gratis: 'Free', anios: 'yrs', consultar: 'Price not listed', previa: 'Book ahead', aparte: (x: string) => `${x} extra`, desdeQ: (x: string) => `From ${x}`, extranjero: (q: number) => `non-Guatemalans Q${q} each`, seFue: 'No longer in our listings. It may have been cancelled or changed, so ask before you go.', termino: 'This one is over.', cambio: 'The date or time has changed since you saved it.', quitarlo: 'Remove', finEstimado: 'The end time is our own estimate.', 
  sinHora: 'Ask for times', hasta: 'until', edad: 'Age', fuente: 'Source', original: 'See the page', mapa: 'Directions', calendario: 'Add to calendar',
  compartir: 'Send on WhatsApp', reservar: 'Book', guardar: 'Save', quitar: 'Remove from saved', revisado: 'Checked on',
  confirma: 'Check before you go', reportar: 'Spot a mistake? Let us know',
  vacioG: 'Nothing saved yet. Tap the bookmark on any place and you’ll find it here.',
  aviso: 'We’re not the official app of any mall, museum or news outlet. Times can change, so check the original post before you go.',
  actualizada: 'Last updated', anuncio: 'Ad', verAnuncio: 'See ad', nadaHoy: 'Nothing confirmed for today.', privacidad: 'Privacy policy', creditos: 'Mood photos are public domain (CC0), from Wikimedia Commons. Typeface: Instrument Sans (OFL).', verPlanes: 'See today’s places', visto: 'Found on Finde Peque',
};
const ko: Textos = {
  porLugar: '쇼핑몰별', idiomas: '언어', tuPeque: '나이와 동네', titulo: (dia: string | null, edad: string | null) => `${dia ?? '오늘'}, ${edad ? `${edad} 아이랑` : '아이랑'}`, tituloBebe: (dia: string | null) => `${dia ?? '오늘'}, 아기랑`,
  horas: (de: string, a?: string) => (a ? `${de}~${a}` : `${de}부터`), ahora: (a?: string) => (a ? `${a}까지 열어요` : '지금 열려 있어요'), enRato: (min: number, cita: boolean) => `${min}분 뒤 ${cita ? '시작해요' : '열어요'}`, aLas: (h: string, cita: boolean) => (cita ? `${h}에 시작해요` : `${h}에 열어요`),
  suele: (de: string, a?: string) => (a ? `보통 ${de}~${a}` : `보통 ${de}에 열어요`), anunciado: (h: string) => `${h} 시작 예정`, anunciadoDe: (de: string, a?: string) => (a ? `${de}~${a} 예정` : `${de}부터 예정`), confirmar: '시간 확인하기', llamar: '전화하기', finde: '이번 주말에 갈 곳', domingo: '일요일에 갈 곳', deEl: (f: string) => `${f} 정보예요. 가기 전에 확인하세요.`, agendaVieja: (f: string) => `${f} 이후 새 행사 소식이 없어요`, agendaViejaMas: '그래서 일 년 내내 여는 곳을 먼저 보여 드려요.', anunciados: (n: number) => `전에 안내된 행사 ${n}개 보기`, sinRevisarMas: '그사이 바뀌었거나 취소됐을 수 있어요.', feriado: '공휴일이라 어디가 여는지 아직 몰라요. 짐작으로 알려 드리지 않을게요.',
  losDos: (q: number) => `어른+아이 Q${q}`, porNino: (q: number) => `아이 Q${q}`, cadaUno: (n: string, a: string) => `아이 ${n}, 어른 ${a}`, otra: '다른 곳', fuimos: '다녀왔어요', noVa: '우리랑 안 맞아요', apartado: '알겠어요. 당분간 추천하지 않을게요.', deVuelta: '다시 추천받기', verTodo: '행사와 장소 모두 보기', siempre: '일 년 내내 여는 곳', verMas: '장소 더 보기', sinEventos: '지금은 날짜가 정해진 행사가 없어요.',
  viejo: (f: string) => `${f}에 확인한 정보예요. 가기 전에 한 번 더 확인하세요.`, edadNo: '정해진 나이는 안내가 없어요', creemos: (a: number, b: number) => `저희 생각에는 ${b <= 6 ? `${a}~${b}살에` : a ? `${a}살부터` : '아기 때부터'} 좋아요`,
  cuando: '언제', donde: '어디서', precio: '가격', ambiente: '분위기 사진이에요. 실제 장소나 행사 사진이 아니에요.', ambientes: '사진은 실제 장소 사진이거나 분위기 사진이에요. 따로 적혀 있지 않으면 행사 사진은 아니에요.', delLugar: (a: string) => `실제 장소 사진${a && ` (${a}년)`}.`, fotoDe: (q: string) => `사진: ${q}`, dominio: '저작권이 풀린 사진', fotosDelLugar: '과테말라 장소 사진 (잘라서 썼어요):', edadCorta: '아이 나이', zonaCorta: '우리 동네', elegir: '고르기', detalles: '자세히 보기', cerrar: '닫기',
  eventos: '행사', porFecha: '날짜별', vienen: '다가오는 행사', temporada: '여러 날 하는 행사', nPlanes: (n: number) => (n ? `갈 곳 ${n}개` : '아직 없음'), factura: (q: number) => `Q${q} 구매 영수증`,
  enInstagram: '공식 인스타', introQue: '초등학교 가기 전 아이와 갈 만한 행사와 장소를 모았어요. 과테말라시티와 근교예요.', empezar: '갈 곳 보기', licencias: '라이선스', volver: '돌아가기', lema: '아이랑 어디 갈까?', hoy: '오늘', manana: '내일', guardados: '저장', 
  mejor: (d: string, f: string) => `${f} ${d}에 갈 곳 보기`, sinGratisHay: '이날은 무료인 곳이 없어서 유료인 곳을 보여 드려요.', sinGratis: '유료인 곳도 보기', llueve: '비 와요', personalizar: '아이 나이, 동네, 낮잠 시간', listo: '완료', edadPeque: '아이가 몇 살이에요?', zona: '어느 구역에 사세요?', siesta: '낮잠은 몇 시에 자요?', noSiesta: '낮잠 안 자요', cualquiera: '상관없음', privado: '이 정보는 휴대폰에만 저장돼요. 누구에게도 넘기지 않고, 위치도 묻지 않아요.', aniosUno: '살', bebe: '아기', sinZona: '건너뛰기',
  r: { tuZona: '우리 동네', cerca: '가까워요', techo: '실내', siesta: '낮잠', ultimo: '마지막 날', soloHoy: '이날 하루만', peques: '아이 전용', nuevo: '처음 추천해요' }, nada: '이날은 아직 확인된 곳이 없어요.',
  gratis: '무료', anios: '살', consultar: '가격 안내 없음', previa: '예약 필요', aparte: (x: string) => `${x} 별도`, desdeQ: (x: string) => `${x}부터`, extranjero: (q: number) => `외국인 1명 Q${q}`, seFue: '이제 행사 목록에 없어요. 취소되었거나 바뀌었을 수 있으니 가기 전에 물어보세요.', termino: '끝난 행사예요.', cambio: '저장한 뒤에 날짜나 시간이 바뀌었어요.', quitarlo: '지우기', finEstimado: '끝나는 시간은 저희가 짐작한 거예요.', 
  sinHora: '시간 문의', hasta: '마지막 날', edad: '나이', fuente: '출처', original: '원문 보기', mapa: '길찾기', calendario: '캘린더에 추가',
  compartir: 'WhatsApp으로 보내기', reservar: '예약', guardar: '저장', quitar: '저장 취소', revisado: '확인',
  confirma: '가기 전에 확인하세요', reportar: '틀린 내용이 있으면 알려 주세요',
  vacioG: '아직 저장한 곳이 없어요. 마음에 드는 곳의 책갈피를 누르면 여기서 볼 수 있어요.',
  aviso: '쇼핑몰, 박물관, 언론사의 공식 앱이 아니에요. 시간이 바뀔 수 있으니 가기 전에 원문을 확인하세요.',
  actualizada: '마지막 업데이트', anuncio: '광고', verAnuncio: '광고 보기', nadaHoy: '오늘은 확인된 곳이 없어요.', privacidad: '개인정보처리방침', creditos: '분위기 사진은 모두 저작권이 풀린 사진(CC0)으로 위키미디어 공용에서 골랐어요. 글꼴: Instrument Sans (OFL).', verPlanes: '오늘 갈 곳 보기', visto: 'Finde Peque에서 봤어요',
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
/** Con «hoy» añade el año cuando no es el de hoy, para que un dato de hace un año no parezca de hace unos días. */
export function fechaCorta(f: string, i: Idioma, hoy?: string) {
  const [a, m, d] = f.split('-').map(Number), otro = !!hoy && !hoy.startsWith(`${a}`);
  return i === 'ko' ? `${otro ? `${a}년 ` : ''}${m}월 ${d}일` : i === 'en' ? `${MESES.en[m - 1]} ${d}${otro ? `, ${a}` : ''}` : `${d} de ${MESES.es[m - 1]}${otro ? ` de ${a}` : ''}`;
}
/** Día para una fila: «Sáb 23», o con el mes si falta más de una semana. */
export const diaFila = (f: string, hoy: string, ini: string, i: Idioma) => (diasEntre(hoy, f) < 7 ? `${ini} ${+f.slice(8)}${i === 'ko' ? '일' : ''}` : i === 'ko' ? `${fechaCorta(f, i)}(${ini})` : i === 'en' ? `${ini}, ${MESES.en[+f.slice(5, 7) - 1].slice(0, 3)} ${+f.slice(8)}` : `${ini} ${+f.slice(8)} ${MESES.es[+f.slice(5, 7) - 1].slice(0, 3)}`);
/** Con cita se dice la hora; lo que abre todo el día se dice como horario, para que nadie crea que hay que llegar a las cinco. */
export const horario = (p: Periodo, e: Evento, t: Textos, hoy: string) => (!p.de ? t.sinHora : !seguro(e, hoy, p) ? (e.fijo ? t.suele(p.de, p.a) : e.puntual ? t.anunciado(p.de) : t.anunciadoDe(p.de, p.a)) : e.puntual ? p.de : t.horas(p.de, p.a));
/** Lo mismo, dicho desde ahora: si ya abrió, cuánto falta o a qué hora hay que estar. */
export function cuandoIr(p: Periodo, e: Evento, c: { fecha: string; hoy: string; ahora: number }, t: Textos): string {
  if (!p.de || c.fecha !== c.hoy || !seguro(e, c.hoy, p)) return horario(p, e, t, c.hoy);
  const min = espera(p, c), cita = !!e.puntual;
  return !min ? t.ahora(p.a) : min <= 45 ? t.enRato(min, cita) : t.aLas(p.pausa && c.ahora >= +p.de.slice(0, 2) * 60 + +p.de.slice(3) ? p.pausa[1] : p.de, cita);
}
/** «julio de 2026»: para decir de cuándo es una nota vieja. */
export const mesAnio = (f: string, i: Idioma) => (i === 'ko' ? `${f.slice(0, 4)}년 ${+f.slice(5, 7)}월` : i === 'en' ? `${MESES.en[+f.slice(5, 7) - 1]} ${f.slice(0, 4)}` : `${MESES.es[+f.slice(5, 7) - 1]} de ${f.slice(0, 4)}`);
export const precioDe = (e: Evento, t: Textos) => (e.compra ? t.factura(e.compra) : e.precio === null ? t.consultar : e.adulto !== undefined ? t.cadaUno(e.precio ? `Q${e.precio}` : t.gratis, e.adulto ? `Q${e.adulto}` : t.gratis) : e.precio === 0 ? t.gratis : e.minimo ? t.desdeQ(`Q${e.precio}`) : t.porNino(e.precio));
/** Para las tarjetas: lo que paga la familia en la puerta, ya sumado cuando se conocen los dos precios. */
export function cuesta(e: Evento, edad: number | null, t: Textos): string {
  const q = entreDos(e, edad), base = q === null ? precioDe(e, t) : q ? (e.minimo ? t.desdeQ(t.losDos(q)) : t.losDos(q)) : t.gratis;
  return [base, e.aparte ? t.aparte(e.aparte[t === es ? 'es' : t === en ? 'en' : 'ko']) : '', e.extranjero && t !== es ? t.extranjero(e.extranjero) : ''].filter(Boolean).join(' · ');
}
