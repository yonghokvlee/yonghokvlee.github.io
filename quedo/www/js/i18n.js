const D = {
  hoy: ['Hoy', 'Today', '오늘'], semana: ['Semana', 'Week', '이번 주'], moto: ['La moto', 'Bike', '오토바이'],
  estaSemana: ['Esta semana le ha quedado', 'You’ve kept this week', '이번 주에 남은 돈'],
  primera: ['Al final del día, sepa cuánto le quedó de verdad.', 'At the end of the day, know what you really kept.', '하루가 끝나면, 진짜 남은 돈을 확인하세요.'],
  primera2: ['Ya sin la gasolina ni lo que se gasta la moto.', 'After gas and wear on the bike.', '기름값과 오토바이 유지비를 뺀 돈이에요.'],
  salgo: ['Salgo a trabajar', 'Start my shift', '일 시작'], apuntarHoy: ['Apuntar el día', 'Log my day', '오늘 수입 적기'], apuntarOtro: ['Apuntar otro día', 'Log another day', '다른 날 적기'],
  rodando: ['En la calle desde las {h}', 'On the road since {h}', '{h}부터 일하는 중'], guarde: ['Guarde el teléfono. Aquí no hay nada que tocar hasta que termine.', 'Put the phone away. Nothing to tap here until you’re done.', '휴대폰은 넣어 두세요. 끝날 때까지 누를 게 없어요.'],
  termine: ['Ya terminé', 'I’m done', '일 끝'], noSali: ['Al final no salí', 'I didn’t go out', '오늘은 안 나갔어요'],
  viejo: ['Parece que olvidó cerrar esta salida.', 'Looks like you forgot to close this shift.', '지난번 일 끝을 안 누르신 것 같아요.'],
  apuntarEse: ['Apuntar ese día', 'Log that day', '그날 수입 적기'], descartar: ['No trabajé ese día', 'I didn’t work that day', '그날은 일 안 했어요'],
  qEnt: ['¿Cuánto le entró?', 'How much came in?', '얼마 버셨어요?'], qEntA: ['Sume con el +. Sin el efectivo que debe entregar.', 'Add with +. Leave out cash you owe.', '+로 더하세요. 회사에 낼 현금은 빼고요.'],
  qGas: ['¿Echó gasolina?', 'Did you buy gas?', '기름 넣으셨어요?'], noEche: ['No eché', 'No gas today', '안 넣었어요'], dura: ['¿Para cuántos días le alcanza?', 'How many work days will it last?', '며칠 일할 만큼인가요?'],
  gasAntes: ['De lo que echó antes le tocan {q} a este día.', '{q} from your last fill-up goes to this day.', '전에 넣은 기름에서 {q}이 이날 몫이에요.'],
  qJor: ['¿Cómo estuvo la jornada?', 'How was the day?', '오늘 하루는 어땠나요?'], horas: ['Horas', 'Hours', '일한 시간'], rodo: ['¿Cuánto rodó?', 'How far did you ride?', '얼마나 달리셨어요?'],
  poco: ['Poco', 'Short', '조금'], normal: ['Lo normal', 'Usual', '평소만큼'], mucho: ['Bastante', 'Long', '많이'], exacto: ['Poner los km', 'Enter km', 'km 직접 입력'],
  otroG: ['Sumar otro gasto del día', 'Add another expense', '다른 지출 더하기'], qOtro: ['¿Cuánto más gastó?', 'What else did you spend?', '또 얼마 쓰셨어요?'], qOtroA: ['Comida, parqueo, un pinchazo.', 'Food, parking, a flat tire.', '밥값, 주차비, 펑크 수리 같은 것.'],
  sig: ['Siguiente', 'Next', '다음'], ver: ['Ver cuánto me quedó', 'See what I kept', '남은 돈 보기'], listo: ['Listo', 'Done', '완료'], guardar: ['Guardar', 'Save', '저장'],
  entro: ['Entró', 'Came in', '들어온 돈'], quedo: ['Le quedó', 'You kept', '남은 돈'], quedoHoy: ['Hoy le quedó', 'Today you kept', '오늘 남은 돈'], puso: ['Hoy puso de su bolsa', 'Today cost you', '오늘은 손해를 봤어요'], pusoDia: ['Ese día puso de su bolsa', 'That day cost you', '이날은 손해를 봤어요'],
  gas: ['Gasolina', 'Gas', '기름'], motoC: ['Desgaste de la moto', 'Wear on the bike', '오토바이 유지비'], fijoC: ['Cuota y fijos', 'Loan and fixed costs', '할부·고정비'], otroC: ['Otros gastos', 'Other expenses', '다른 지출'],
  porHora: ['{q} la hora', '{q} an hour', '시간당 {q}'], deEntro: ['de {q} que entraron', 'out of {q} that came in', '들어온 {q} 중에서'],
  masHora: ['{q} más por hora que sus últimos días', '{q} an hour above your recent days', '최근보다 시간당 {q} 더 벌었어요'], menosHora: ['{q} menos por hora que sus últimos días', '{q} an hour below your recent days', '최근보다 시간당 {q} 적어요'], igualHora: ['Parecido a sus últimos días', 'About like your recent days', '최근과 비슷해요'],
  estimado: ['estimado', 'estimated', '추정'],
  alcanzo: ['La gasolina del {d} le alcanzó un día más.', '{d}’s gas lasted one more day.', '{d}에 넣은 기름이 하루 더 갔어요.'],
  sumarCuota: ['¿Paga cuota de la moto? Súmela', 'Paying off the bike? Add it', '오토바이 할부가 있으세요? 넣기'],
  recHora: ['Su mejor día por hora hasta hoy', 'Your best hourly day so far', '지금까지 시간당 가장 많이 번 날이에요'], recDia: ['Nunca le había quedado tanto en un día', 'The most you’ve ever kept in a day', '하루에 가장 많이 남은 날이에요'], pasoSem: ['Ya pasó lo de toda la semana pasada: {q}', 'Already past all of last week: {q}', '벌써 지난주 전체({q})를 넘었어요'],
  llego: ['Con lo que ha rodado ya habría llegado a {l}.', 'You’ve ridden far enough to reach {l}.', '지금까지 달린 거리면 {l}에 도착했어요.'], ruta: ['Lo que ha rodado', 'How far you’ve ridden', '지금까지 달린 거리'], rutaA: ['De la capital de Guatemala hacia el norte. Le faltan {n} km para {l}.', 'Heading north from Guatemala City. {n} km to {l}.', '과테말라시티에서 북쪽으로. {l}까지 {n} km 남았어요.'],
  deGas: ['{q} que echó el {d}, repartidos en {n} de trabajo', '{q} bought {d}, spread over {n} of work', '{d}에 넣은 {q}을 일하는 {n}에 나눴어요'], deMoto: ['{n} km a {q} por km, según lo que cuesta y dura cada pieza', '{n} km at {q} per km, from what each part costs and lasts', '{n} km × km당 {q}. 부품값과 수명으로 계산했어요'], deFijo: ['{q} al mes entre unos {n} días de trabajo', '{q} a month over about {n} work days', '한 달 {q}을 일하는 날 약 {n}일로 나눴어요'], deOtro: ['Lo que usted apuntó como otro gasto del día', 'What you entered as another expense', '다른 지출로 적으신 돈이에요'], creditos: ['Créditos', 'Credits', '출처'],
  masSem: ['{q} más que la semana anterior a estas alturas', '{q} ahead of the week before at this point', '전주 같은 때보다 {q} 많아요'], menosSem: ['{q} menos que la semana anterior a estas alturas', '{q} behind the week before at this point', '전주 같은 때보다 {q} 적어요'],
  corregir: ['Corregir', 'Fix', '고치기'], otraSalida: ['Sumar otra salida', 'Add another shift', '한 번 더 일한 것 더하기'], borrar: ['Borrar este día', 'Delete this day', '이날 지우기'], borrado: ['Día borrado', 'Day deleted', '지웠어요'], deshacer: ['Deshacer', 'Undo', '되돌리기'], cerrar: ['Cerrar', 'Close', '닫기'], atras: ['Atrás', 'Back', '뒤로'],
  sem0: ['Esta semana', 'This week', '이번 주'], sem1: ['La semana pasada', 'Last week', '지난주'], semDe: ['Semana del {d}', 'Week of {d}', '{d} 주'], dias1: ['1 día', '1 day', '1일'], diasN: ['{n} días', '{n} days', '{n}일'], horasN: ['{n} h', '{n} h', '{n}시간'],
  vacia: ['Nada apuntado en esta semana.', 'Nothing logged this week.', '이 주에는 기록이 없어요.'],
  meta: ['Meta de la semana', 'Weekly goal', '이번 주 목표'], ponerMeta: ['Ponerse una meta', 'Set a goal', '목표 정하기'], faltan: ['Le faltan {q} para {m}', '{q} to go to reach {m}', '{m}까지 {q} 남았어요'], cumplida: ['Llegó a su meta de {m}', 'You reached your {m} goal', '목표 {m}을 채웠어요'], qMeta: ['¿Cuánto quiere que le quede por semana?', 'How much do you want to keep each week?', '한 주에 얼마를 남기고 싶으세요?'], qMetaA: ['Ya sin gastos. Cero para quitarla.', 'After expenses. Zero to remove it.', '비용을 뺀 금액이에요. 0이면 목표를 지워요.'],
  mejor: ['Los {a} son su mejor día: {q} la hora. Los {b}, {r}.', '{a} is your best day: {q} an hour. {b}: {r}.', '{a}이 가장 좋아요. 시간당 {q}. {b}은 {r}이에요.'],
  mes: ['En {m}', 'In {m}', '{m}'], compartir: ['Compartir mi semana', 'Share my week', '이번 주 공유하기'], sinMontos: ['La imagen no dice cuánto ganó.', 'The picture doesn’t show how much you made.', '그림에 번 금액은 안 나와요.'],
  cien: ['De cada {c}, me quedan', 'Out of every {c}, I keep', '{c} 벌면 남는 돈'], cienPie: ['El resto se va en gasolina y moto.', 'The rest goes to gas and the bike.', '나머지는 기름값과 오토바이 값.'],
  apartado: ['Aparte para la moto', 'Set aside for the bike', '오토바이 몫으로 떼어 둘 돈'], apartadoA: ['Ya está restado de sus días. Si lo guarda, el próximo cambio no le cae de golpe.', 'Already taken out of your days. Keep it aside and the next repair won’t catch you short.', '매일 이미 뺀 돈이에요. 따로 모아 두면 다음 정비 때 부담이 없어요.'],
  aceite: ['Aceite', 'Oil', '엔진오일'], trasera: ['Llanta trasera', 'Rear tire', '뒷타이어'], delantera: ['Llanta delantera', 'Front tire', '앞타이어'], cadena: ['Cadena y sprockets', 'Chain and sprockets', '체인과 스프라켓'], frenos: ['Frenos', 'Brakes', '브레이크'], servicio: ['Servicio', 'Tune-up', '정기 점검'],
  enDias: ['en unos {n} días de trabajo', 'in about {n} work days', '일하는 날로 약 {n}일 뒤'], yaToca: ['Ya le toca', 'Due now', '지금 할 때예요'], kmDe: ['{a} de {b} km', '{a} of {b} km', '{b} km 중 {a} km'], proxToca: ['{p}: ya le toca', '{p}: due now', '{p}: 지금 할 때'], prox: ['{p} en unos {n} días', '{p} in about {n} days', '{p} 약 {n}일 뒤'],
  yaCambie: ['Ya lo cambié', 'I replaced it', '교체했어요'], qCosto: ['¿Cuánto pagó?', 'How much did you pay?', '얼마 내셨어요?'], qCostoA: ['Desde hoy sus cuentas usan este precio.', 'From today your numbers use this price.', '오늘부터 이 가격으로 계산해요.'], precio: ['Cuánto cuesta', 'What it costs', '비용'], cada: ['Cada cuántos km', 'Every how many km', '몇 km마다'], lleva: ['Km desde el último cambio', 'Km since last change', '마지막 교체 후 km'], ejemplo: ['precio de ejemplo', 'sample price', '예시 가격'],
  cubierto: ['Tenía {a} apartados y le costó {b}.', 'You had {a} set aside; it cost {b}.', '{a} 모아 뒀고 {b} 들었어요.'],
  intervalo: ['Mande el manual de su moto o su mecánico sobre estos números.', 'Your manual or mechanic beats these numbers.', '이 숫자보다 오토바이 설명서나 정비사 말이 우선이에요.'],
  cuota: ['Cuota, seguro y datos del mes', 'Monthly loan, insurance and data', '월 할부·보험·데이터'], qFijo: ['¿Cuánto paga al mes?', 'How much do you pay a month?', '한 달에 얼마 내세요?'], qFijoA: ['Cuota de la moto, seguro, plan del teléfono. Se reparte entre sus días de trabajo.', 'Bike loan, insurance, phone plan. It’s spread across your work days.', '오토바이 할부, 보험, 휴대폰 요금. 일하는 날에 나눠서 빼요.'],
  kmDia: ['Km en un día normal', 'Km on a usual day', '평소 하루 km'], qKm: ['¿Cuántos km?', 'How many km?', '몇 km인가요?'], agregar: ['Agregar', 'Add', '추가'],
  ajustes: ['Ajustes', 'Settings', '설정'], idioma: ['Idioma', 'Language', '언어'], moneda: ['Moneda', 'Currency', '통화'], recordar: ['Recordarme cerrar el día', 'Remind me to close my day', '하루 마감 알려 주기'], recordarA: ['Sin sonido, solo si marcó la salida y se le olvidó terminar.', 'Silent, and only if you started a shift and forgot to end it.', '소리 없이, 시작만 누르고 끝을 잊었을 때만 알려요.'], si: ['Sí', 'Yes', '켜기'], no: ['No', 'No', '끄기'],
  copia: ['Guardar una copia', 'Save a backup', '백업 저장'], traer: ['Traer una copia', 'Restore a backup', '백업 가져오기'], hoja: ['Sacar a Excel', 'Export to Excel', '엑셀로 내보내기'], copiaMala: ['Ese archivo no es una copia de Me Quedó.', 'That file isn’t a Me Quedó backup.', 'Me Quedó 백업 파일이 아니에요.'], copiaOk: ['Copia recuperada: {n} días', 'Backup restored: {n} days', '백업 복원: {n}일'], traerSeguro: ['¿Cambiar sus {a} días por los {b} de la copia?', 'Replace your {a} days with the {b} in the backup?', '지금 {a}일 기록을 백업의 {b}일로 바꿀까요?'], cambiarla: ['Cambiar', 'Replace', '바꾸기'],
  privado: ['Todo queda en este teléfono. No hay cuenta ni ubicación.', 'Everything stays on this phone. No account, no location.', '모든 기록은 이 휴대폰에만 있어요. 가입도 위치 확인도 없어요.'],
  avTit: ['¿Ya terminó?', 'All done?', '일 끝나셨어요?'], avTxt: ['Parado y con calma, apunte el día.', 'Once you’re parked, log your day.', '멈춘 뒤에 오늘 수입을 적어 두세요.'], pedirAviso: ['¿Le aviso si se le olvida cerrar el día?', 'Want a nudge if you forget to close your day?', '하루 마감을 잊으면 알려 드릴까요?'],
  ver1: ['Mostrar montos', 'Show amounts', '금액 보기'], ocultar: ['Ocultar montos', 'Hide amounts', '금액 가리기'], qDia: ['¿Qué día?', 'Which day?', '어느 날인가요?'], nadaEnt: ['Ponga cuánto le entró', 'Enter what came in', '들어온 돈을 적어 주세요'], cien2: ['Le quedan {a} de cada {c}', 'You keep {a} of every {c}', '{c} 중 {a}이 남아요'], guardado: ['Guardado', 'Saved', '저장했어요'], borrarNum: ['Borrar', 'Delete', '지우기'], mas: ['Más', 'More', '늘리기'], menos: ['Menos', 'Less', '줄이기'],
  cab: ['Fecha,Entró,Gasolina,Moto,Fijos,Otros,Quedó,Horas,Km', 'Date,Came in,Gas,Bike,Fixed,Other,Kept,Hours,Km', '날짜,들어온 돈,기름,오토바이,고정비,기타,남은 돈,시간,km'],
};
export const IDIOMAS = { es: 'Español', en: 'English', ko: '한국어' };
let L = 0, cod = 'es';
export const poner = c => { cod = c; L = { es: 0, en: 1, ko: 2 }[c] ?? 0; document.documentElement.lang = c; };
export const t = (k, v = {}) => { if (!D[k]) throw new Error('texto ' + k); return D[k][L].replace(/\{(\w+)\}/g, (_, x) => v[x]); };
export const idioma = () => cod;
const LOC = { es: 'es-GT', en: 'en-US', ko: 'ko-KR' };
export const dia = (d, o = 'short') => d.toLocaleDateString(LOC[cod], { weekday: o });
export const diaPl = n => { const x = dia(new Date(2026, 1, 1 + n), 'long'); return cod === 'es' && !x.endsWith('s') ? x + 's' : x; };
export const fechaT = d => d.toLocaleDateString(LOC[cod], { weekday: 'long', day: 'numeric', month: 'long' });
export const fechaC = d => d.toLocaleDateString(LOC[cod], { day: 'numeric', month: 'short' });
export const mesT = d => d.toLocaleDateString(LOC[cod], { month: 'long' });
export const horaT = d => d.toLocaleTimeString(LOC[cod], { hour: 'numeric', minute: '2-digit' });
export const _D = D;
