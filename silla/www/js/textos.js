// Palabras de la app y de los mensajes. "Hueco" no se usa: en Guatemala es un insulto.
import { cliente, servicio, diaSem, entre } from './core.js';

export const T = {
  es: {
    hoy: 'Hoy', dia: 'Agenda', clientela: 'Clientela', nueva: 'Nueva cita', ajustes: 'Ajustes', cerrar: 'Cerrar', volver: 'Volver',
    oficio: '¿Qué hace usted?', oficioSub: 'Marque todo lo que ofrece. Los servicios y tiempos se pueden cambiar después.', empezar: 'Abrir mi agenda',
    unas: 'Uñas', cabello: 'Cabello', barberia: 'Barbería', pestanas: 'Pestañas y cejas',
    libre: 'libre', toque: 'Toque una hora libre para apuntar', cerrado: 'Hoy no atiende', cerradoOtro: 'Este día no atiende', abrirDia: 'Apuntar de todos modos',
    faltanAvisar: n => n === 1 ? 'Mañana: falta avisarle a 1' : `Mañana: falta avisarles a ${n}`, avisarles: 'Avisar',
    yaToca: n => `A ${n} ya le toca volver`,
    citas: n => n === 1 ? '1 cita' : `${n} citas`, semana: 'Semana', llena: n => `${n} % llena`,
    mandarEspacios: 'Mandar espacios', espacios: 'Espacios libres', espaciosSub: 'Para contestar «¿tiene espacio?»', sinEspacios: 'No queda lugar en las próximas tres semanas para este servicio.',
    copiar: 'Copiar', copiado: 'Copiado', whatsapp: 'WhatsApp',
    quien: 'Nombre', quienPh: 'Escriba un nombre', nuevoCli: n => `«${n}» se guarda como nombre nuevo`, tel: 'WhatsApp', telPh: 'Opcional', que: 'Servicio', cuando: 'Día y hora', otraHora: 'Otra hora', masDias: 'Otro día',
    minutos: 'Minutos', precio: 'Precio', nota: 'Nota', notaPh: 'Color, diseño, alergias', mas: 'Tiempo, precio y nota', guardar: 'Guardar cita', guardarCambio: 'Guardar cambios',
    faltaNombre: 'Falta el nombre', faltaHora: 'Falta la hora', choca: (n, h) => `A esa hora ya está ${n} (${h})`, chocaOk: 'Toque Guardar otra vez para dejar las dos.', fuera: 'Queda fuera de su horario', pasado: 'Esa hora ya pasó',
    falto1: n => n === 1 ? 'Faltó 1 vez' : `Faltó ${n} veces`, sinLugar: 'Ese día no queda lugar para este servicio', cierraDia: 'Ese día no atiende',
    apuntada: 'Cita guardada', confirmar: 'Mandar confirmación', quitada: 'Cita quitada', deshacer: 'Deshacer', movida: 'Cambio guardado',
    recordar: 'Recordarle', avisarCambio: 'Avisar el cambio', yaAvise: 'Ya avisé', confirmo: 'Confirmó', falto: 'No llegó', cambiar: 'Cambiar', quitar: 'Quitar cita', proxima: 'Dar la próxima', llamar: 'Llamar',
    sinAvisar: 'Sin avisar', estado: 'Estado', vino: 'Vino',
    manana: 'Citas de mañana', avisarDe: d => `Avisar: ${d}`, avisarSub: 'Usted revisa y manda cada mensaje. La app no manda nada sola.', nadieManana: 'No hay citas ese día.', listos: 'Todas avisadas',
    mensaje: 'Mensaje', idiomaMsj: 'Idioma', trato: 'Trato',
    buscar: 'Buscar nombre o teléfono', toca: 'Ya les toca volver', todos: 'Todos', sinClientela: 'Aquí aparece cada persona que apunte en la agenda.', nadie: 'Nadie con ese nombre',
    ultima: d => `Última vez: ${d}`, cada: n => `Vuelve cada ${n} días`, siguiente: d => `Próxima: ${d}`, visitas: n => n === 1 ? '1 visita' : `${n} visitas`, escribir: 'Escribirle', noToca: 'No sugerir más', siToca: 'Volver a sugerir', historial: 'Historial', apuntarle: 'Darle cita', borrarCli: 'Borrar del todo', borrarCliOk: 'Se borran sus datos y sus citas. Toque otra vez para borrar.', borrado: 'Borrado',
    bloquear: 'No atiendo a esta hora', bloqueo: 'No atiendo', motivo: 'Motivo', motivoPh: 'Almuerzo, mandado', guardarBloqueo: 'Guardar', quitarBloqueo: 'Quitar', volverCita: 'Es una cita',
    numeros: 'Cuentas del mes', atendidas: 'Citas atendidas', faltaron: 'No llegaron', ingreso: 'Ingreso', sinPrecio: 'Las citas sin precio no se suman.',
    servicios: 'Servicios', agregarSrv: 'Agregar servicio', nombreSrv: 'Nombre del servicio', vuelve: 'Vuelve en (días)', color: 'Color', borrarSrv: 'Quitar servicio', srvUso: 'Las citas ya apuntadas lo conservan.',
    horario: 'Horario', noAtiende: 'No atiende', de: 'De', a: 'a', negocio: 'Nombre del negocio', negocioPh: 'Sale en los mensajes', tratoUsted: 'Usted', tratoTu: 'Tú', tratoVos: 'Vos', pais: 'País', idioma: 'Idioma',
    avisos: 'Avisos', antes: 'Antes de cada cita', noche: 'La noche anterior', no: 'No', min: 'min', avisosOff: 'El teléfono tiene apagados los avisos de esta app.', activar: 'Activar', exactos: 'El teléfono puede atrasar los avisos.', aTiempo: 'Pedir que lleguen a la hora',
    copia: 'Copia de seguridad', copiaSub: 'Se guarda sola en el teléfono, en Documentos, dentro de la carpeta Silla Llena. Para no depender de este teléfono, mande una a otro lugar de vez en cuando.', copiaWeb: 'Aquí la agenda vive en este navegador. Mande una copia a otro lugar para no perderla.', mandarCopia: 'Mandar copia', traerCopia: 'Recuperar una copia', ultimaCopia: d => `Copia en el teléfono: ${d}`, copiaFuera: d => `Copia enviada: ${d}`, nunca: 'nunca',
    copiaMala: 'Ese archivo no es una copia completa de Silla Llena.', copiaLista: (c, p, d) => `Copia del ${d}: ${c} citas y ${p} personas. Reemplaza lo que hay ahora.`, reemplazar: 'Usar esta copia', recuperada: 'Copia recuperada', cancelar: 'Cancelar', recuperoSola: 'El último guardado estaba dañado. Se abrió la copia anterior.',
    noGuarda: 'No se pudo guardar. Revise si hay espacio en el teléfono.', privado: 'Los datos quedan en su teléfono. Si tiene activada la copia de Google del teléfono, también se guardan en su cuenta.',
    pideAvisos: '¿Le avisamos antes de cada cita?', pideAvisosSub: 'Media hora antes, y la noche anterior si hay citas.', ahoraNo: 'Ahora no', siAvisar: 'Sí, avisarme',
    nCita: (h, n) => `${h}: ${n}`, nNoche: n => n === 1 ? 'Mañana tiene 1 cita' : `Mañana tiene ${n} citas`, nNocheFalta: n => `Primera: ${n}`,
    copiaTexto: 'Copia de Silla Llena', atras: 'Anterior', sigue: 'Siguiente', irHoy: 'Ir a hoy',
    lema: 'Que no le quede<br>un rato vacío', primera: 'Apuntar la primera cita', letrero: 'Nombre de su salón', privacidad: 'Privacidad',
    noCabe: 'Ahí ya hay otra cita', sinGuardar: 'La cita no se guardó', seguir: 'Seguir', fuentes: 'Licencias',
    equipo: 'Quiénes atienden', equipoSub: 'Si trabajan dos o más, cada quien tiene su columna.', agregarEq: 'Agregar persona', atiende: 'Quién atiende', cualquiera: 'Quien pueda',
    listoHoy: 'Listo por hoy. ', pasar: 'Pasar mi cuaderno', pasarSub: 'Con esto la app le dice a quién ya le toca volver.', haceCuanto: '¿Hace cuánto vino?', semanas: n => n === 1 ? '1 semana' : n === 6 ? '6 o más' : `${n} semanas`, pasaOk: 'Agregar y seguir', pasadas: n => n === 1 ? '1 persona agregada' : `${n} personas agregadas`, deContactos: 'Elegir de mis contactos',
    srv: { gel: 'Gel', acrilico: 'Acrílico', retoque: 'Retoque', mani: 'Manicure', pedi: 'Pedicure', corte: 'Corte', tinte: 'Tinte', secado: 'Secado', trata: 'Tratamiento', corteh: 'Corte', barba: 'Barba', corteb: 'Corte y barba', ext: 'Extensiones', retoquep: 'Retoque de pestañas', cejas: 'Cejas', lifting: 'Lifting' },
  },
  en: {
    hoy: 'Today', dia: 'Schedule', clientela: 'Clients', nueva: 'New booking', ajustes: 'Settings', cerrar: 'Close', volver: 'Back',
    oficio: 'What do you do?', oficioSub: 'Pick everything you offer. You can change services and times later.', empezar: 'Open my schedule',
    unas: 'Nails', cabello: 'Hair', barberia: 'Barbering', pestanas: 'Lashes, brows',
    libre: 'free', toque: 'Tap a free time to book it', cerrado: 'You are off today', cerradoOtro: 'You are off this day', abrirDia: 'Book anyway',
    faltanAvisar: n => n === 1 ? 'Tomorrow: 1 person to remind' : `Tomorrow: ${n} people to remind`, avisarles: 'Remind',
    yaToca: n => `${n} is due back`,
    citas: n => n === 1 ? '1 booking' : `${n} bookings`, semana: 'Week', llena: n => `${n}% full`,
    mandarEspacios: 'Send openings', espacios: 'Openings', espaciosSub: 'To answer “do you have anything free?”', sinEspacios: 'Nothing left in the next three weeks for this service.',
    copiar: 'Copy', copiado: 'Copied', whatsapp: 'WhatsApp',
    quien: 'Name', quienPh: 'Type a name', nuevoCli: n => `“${n}” will be saved as a new client`, tel: 'WhatsApp', telPh: 'Optional', que: 'Service', cuando: 'Day and time', otraHora: 'Other time', masDias: 'Other day',
    minutos: 'Minutes', precio: 'Price', nota: 'Note', notaPh: 'Color, design, allergies', mas: 'Length, price and note', guardar: 'Save booking', guardarCambio: 'Save changes',
    faltaNombre: 'Add a name', faltaHora: 'Pick a time', choca: (n, h) => `${n} is already booked then (${h})`, chocaOk: 'Tap Save again to keep both.', fuera: 'Outside your working hours', pasado: 'That time has passed',
    falto1: n => n === 1 ? 'Missed 1 visit' : `Missed ${n} visits`, sinLugar: 'No room that day for this service', cierraDia: 'You are off that day',
    apuntada: 'Booking saved', confirmar: 'Send confirmation', quitada: 'Booking removed', deshacer: 'Undo', movida: 'Change saved',
    recordar: 'Send reminder', avisarCambio: 'Send new time', yaAvise: 'Reminded', confirmo: 'Confirmed', falto: 'No-show', cambiar: 'Edit', quitar: 'Remove booking', proxima: 'Book next visit', llamar: 'Call',
    sinAvisar: 'Not reminded', estado: 'Status', vino: 'Came',
    manana: 'Tomorrow’s bookings', avisarDe: d => `Remind: ${d}`, avisarSub: 'You check and send each message. The app never sends on its own.', nadieManana: 'No bookings that day.', listos: 'Everyone reminded',
    mensaje: 'Message', idiomaMsj: 'Language', trato: 'Tone',
    buscar: 'Search name or phone', toca: 'Due back', todos: 'Everyone', sinClientela: 'Everyone you book shows up here.', nadie: 'No one by that name',
    ultima: d => `Last visit: ${d}`, cada: n => `Returns every ${n} days`, siguiente: d => `Next: ${d}`, visitas: n => n === 1 ? '1 visit' : `${n} visits`, escribir: 'Write', noToca: 'Stop suggesting', siToca: 'Suggest again', historial: 'History', apuntarle: 'Book', borrarCli: 'Delete for good', borrarCliOk: 'This deletes their details and bookings. Tap again to delete.', borrado: 'Deleted',
    bloquear: 'I’m not working at this time', bloqueo: 'Not working', motivo: 'Reason', motivoPh: 'Lunch, errand', guardarBloqueo: 'Save', quitarBloqueo: 'Remove', volverCita: 'It’s a booking',
    numeros: 'This month', atendidas: 'Visits', faltaron: 'No-shows', ingreso: 'Income', sinPrecio: 'Bookings without a price are not added.',
    servicios: 'Services', agregarSrv: 'Add service', nombreSrv: 'Service name', vuelve: 'Returns in (days)', color: 'Color', borrarSrv: 'Remove service', srvUso: 'Existing bookings keep it.',
    horario: 'Working hours', noAtiende: 'Off', de: 'From', a: 'to', negocio: 'Business name', negocioPh: 'Shown in messages', tratoUsted: 'Usted', tratoTu: 'Tú', tratoVos: 'Vos', pais: 'Country', idioma: 'Language',
    avisos: 'Alerts', antes: 'Before each booking', noche: 'The evening before', no: 'Off', min: 'min', avisosOff: 'Alerts for this app are turned off on your phone.', activar: 'Turn on', exactos: 'Your phone may delay alerts.', aTiempo: 'Ask for on-time alerts',
    copia: 'Backup', copiaSub: 'Saved automatically on your phone, in Documents, inside the Silla Llena folder. Send one somewhere else now and then so you don’t depend on this phone.', copiaWeb: 'Here the schedule lives in this browser. Send a copy somewhere else so you don’t lose it.', mandarCopia: 'Send backup', traerCopia: 'Restore a backup', ultimaCopia: d => `Backup on phone: ${d}`, copiaFuera: d => `Backup sent: ${d}`, nunca: 'never',
    copiaMala: 'That file is not a complete Silla Llena backup.', copiaLista: (c, p, d) => `Backup from ${d}: ${c} bookings and ${p} people. It replaces what is here now.`, reemplazar: 'Use this backup', recuperada: 'Backup restored', cancelar: 'Cancel', recuperoSola: 'The last save was damaged, so the previous one was opened.',
    noGuarda: 'Could not save. Check the free space on your phone.', privado: 'Your data stays on your phone. If your phone’s Google backup is on, it is also saved to your account.',
    pideAvisos: 'Want an alert before each booking?', pideAvisosSub: 'Half an hour before, and the evening before if you have bookings.', ahoraNo: 'Not now', siAvisar: 'Yes, alert me',
    nCita: (h, n) => `${h}: ${n}`, nNoche: n => n === 1 ? 'You have 1 booking tomorrow' : `You have ${n} bookings tomorrow`, nNocheFalta: n => `First: ${n}`,
    copiaTexto: 'Silla Llena backup', atras: 'Previous', sigue: 'Next', irHoy: 'Go to today',
    lema: 'Leave no gap<br>in your day', primera: 'Add your first booking', letrero: 'Your salon name', privacidad: 'Privacy',
    noCabe: 'There is another booking there', sinGuardar: 'Booking not saved', seguir: 'Continue', fuentes: 'Licenses',
    equipo: 'Team', equipoSub: 'With two or more people, each one gets a column.', agregarEq: 'Add person', atiende: 'With', cualquiera: 'Anyone free',
    listoHoy: 'Done for today. ', pasar: 'Copy from my notebook', pasarSub: 'So the app can tell you who is due back.', haceCuanto: 'How long since they came?', semanas: n => n === 1 ? '1 week' : n === 6 ? '6 or more' : `${n} weeks`, pasaOk: 'Add and continue', pasadas: n => n === 1 ? '1 person added' : `${n} people added`, deContactos: 'Pick from my contacts',
    srv: { gel: 'Gel', acrilico: 'Acrylic', retoque: 'Fill', mani: 'Manicure', pedi: 'Pedicure', corte: 'Cut', tinte: 'Color', secado: 'Blow-dry', trata: 'Treatment', corteh: 'Cut', barba: 'Beard', corteb: 'Cut and beard', ext: 'Extensions', retoquep: 'Lash fill', cejas: 'Brows', lifting: 'Lash lift' },
  },
  ko: {
    hoy: '오늘', dia: '예약', clientela: '손님', nueva: '예약 추가', ajustes: '설정', cerrar: '닫기', volver: '뒤로',
    oficio: '어떤 일을 하세요?', oficioSub: '하시는 일을 모두 고르세요. 시술과 시간은 나중에 바꿀 수 있어요.', empezar: '예약 장부 열기',
    unas: '네일', cabello: '헤어', barberia: '바버', pestanas: '속눈썹·눈썹',
    libre: '비어 있음', toque: '빈 시간을 누르면 예약을 적을 수 있어요', cerrado: '오늘은 쉬는 날', cerradoOtro: '이날은 쉬는 날', abrirDia: '그래도 예약 받기',
    faltanAvisar: n => `내일 손님 ${n}명에게 아직 안 알렸어요`, avisarles: '알리기',
    yaToca: n => `${n} 님, 다시 올 때가 됐어요`,
    citas: n => `예약 ${n}건`, semana: '이번 주', llena: n => `${n}% 찼어요`,
    mandarEspacios: '빈 시간 보내기', espacios: '빈 시간', espaciosSub: '“언제 돼요?”라는 메시지에 바로 답하기', sinEspacios: '앞으로 3주 동안 이 시술이 들어갈 자리가 없어요.',
    copiar: '복사', copiado: '복사했어요', whatsapp: 'WhatsApp',
    quien: '이름', quienPh: '이름 입력', nuevoCli: n => `‘${n}’ 님을 새 손님으로 저장해요`, tel: 'WhatsApp', telPh: '선택', que: '시술', cuando: '날짜와 시간', otraHora: '다른 시간', masDias: '다른 날',
    minutos: '분', precio: '가격', nota: '메모', notaPh: '색상, 디자인, 알레르기', mas: '시간, 가격, 메모', guardar: '예약 저장', guardarCambio: '바꾼 내용 저장',
    faltaNombre: '이름을 적어 주세요', faltaHora: '시간을 골라 주세요', choca: (n, h) => `그 시간에 ${n} 예약이 있어요 (${h})`, chocaOk: '둘 다 두려면 저장을 한 번 더 누르세요.', fuera: '영업시간이 아니에요', pasado: '이미 지난 시간이에요',
    falto1: n => `안 온 적 ${n}번`, sinLugar: '그날은 이 시술이 들어갈 자리가 없어요', cierraDia: '그날은 쉬는 날이에요',
    apuntada: '예약을 저장했어요', confirmar: '확인 메시지 보내기', quitada: '예약을 지웠어요', deshacer: '되돌리기', movida: '바꿨어요',
    recordar: '예약 알리기', avisarCambio: '바뀐 시간 알리기', yaAvise: '알렸음', confirmo: '온다고 함', falto: '안 옴', cambiar: '바꾸기', quitar: '예약 지우기', proxima: '다음 예약 잡기', llamar: '전화',
    sinAvisar: '아직 안 알림', estado: '상태', vino: '다녀감',
    manana: '내일 예약', avisarDe: d => `${d} 알리기`, avisarSub: '메시지는 직접 확인하고 보내세요. 앱이 저절로 보내지 않아요.', nadieManana: '그날은 예약이 없어요.', listos: '모두 알렸어요',
    mensaje: '메시지', idiomaMsj: '언어', trato: '말투',
    buscar: '이름이나 전화번호 찾기', toca: '다시 올 때가 된 손님', todos: '전체', sinClientela: '예약을 적으면 손님이 여기에 모여요.', nadie: '그런 이름이 없어요',
    ultima: d => `마지막 방문 ${d}`, cada: n => `${n}일마다 방문`, siguiente: d => `다음 예약 ${d}`, visitas: n => `방문 ${n}번`, escribir: '메시지 쓰기', noToca: '다시 올 때 알리지 않기', siToca: '다시 올 때 알리기', historial: '지난 예약', apuntarle: '예약 잡기', borrarCli: '완전히 지우기', borrarCliOk: '손님 정보와 예약이 모두 지워져요. 지우려면 한 번 더 누르세요.', borrado: '지웠어요',
    bloquear: '이 시간엔 안 받아요', bloqueo: '안 받는 시간', motivo: '이유', motivoPh: '점심, 볼일', guardarBloqueo: '저장', quitarBloqueo: '지우기', volverCita: '예약으로 적기',
    numeros: '이달 정산', atendidas: '다녀간 손님', faltaron: '안 온 손님', ingreso: '수입', sinPrecio: '가격을 안 적은 예약은 빠져 있어요.',
    servicios: '시술', agregarSrv: '시술 추가', nombreSrv: '시술 이름', vuelve: '다시 오는 간격(일)', color: '색', borrarSrv: '시술 지우기', srvUso: '이미 적은 예약에는 남아 있어요.',
    horario: '영업시간', noAtiende: '쉼', de: '시작', a: '~', negocio: '가게 이름', negocioPh: '메시지에 들어가요', tratoUsted: 'Usted', tratoTu: 'Tú', tratoVos: 'Vos', pais: '나라', idioma: '언어',
    avisos: '알림', antes: '예약 전', noche: '전날 저녁', no: '끔', min: '분', avisosOff: '휴대폰에서 이 앱의 알림이 꺼져 있어요.', activar: '켜기', exactos: '휴대폰이 알림을 늦게 보낼 수 있어요.', aTiempo: '제시간에 받기',
    copia: '백업', copiaSub: '휴대폰의 문서(Documents) 안 Silla Llena 폴더에 저절로 저장돼요. 휴대폰을 잃어버릴 때를 대비해 가끔 다른 곳에도 보내 두세요.', copiaWeb: '여기서는 이 브라우저에만 저장돼요. 잃어버리지 않게 다른 곳에도 보내 두세요.', mandarCopia: '백업 보내기', traerCopia: '백업 불러오기', ultimaCopia: d => `휴대폰 백업 ${d}`, copiaFuera: d => `보낸 백업 ${d}`, nunca: '없음',
    copiaMala: '온전한 Silla Llena 백업 파일이 아니에요.', copiaLista: (c, p, d) => `${d} 백업: 예약 ${c}건, 손님 ${p}명. 지금 내용을 이 백업으로 바꿔요.`, reemplazar: '이 백업 쓰기', recuperada: '백업을 불러왔어요', cancelar: '취소', recuperoSola: '마지막 저장 파일이 손상되어 그 전 파일을 열었어요.',
    noGuarda: '저장하지 못했어요. 휴대폰 저장 공간을 확인해 주세요.', privado: '정보는 휴대폰 안에 있어요. 휴대폰의 Google 백업을 켜 두었다면 내 Google 계정에도 저장돼요.',
    pideAvisos: '예약 전에 알려 드릴까요?', pideAvisosSub: '30분 전에, 그리고 예약이 있는 전날 저녁에 알려요.', ahoraNo: '나중에', siAvisar: '네, 알려 주세요',
    nCita: (h, n) => `${h} ${n}`, nNoche: n => `내일 예약이 ${n}건 있어요`, nNocheFalta: n => `첫 예약 ${n}`,
    copiaTexto: 'Silla Llena 백업', atras: '이전', sigue: '다음', irHoy: '오늘로',
    lema: '빈 시간 없이<br>꽉 찬 하루', primera: '첫 예약 적기', letrero: '우리 가게 이름', privacidad: '개인정보처리방침',
    noCabe: '그 시간에는 다른 예약이 있어요', sinGuardar: '예약을 저장하지 않았어요', seguir: '이어서 쓰기', fuentes: '출처와 라이선스',
    equipo: '함께 일하는 사람', equipoSub: '두 명 이상이면 사람마다 칸이 따로 생겨요.', agregarEq: '사람 추가', atiende: '담당', cualquiera: '가능한 사람',
    listoHoy: '오늘 일 끝. ', pasar: '쓰던 장부 옮기기', pasarSub: '옮겨 두면 다시 올 때가 된 손님을 알려 드려요.', haceCuanto: '언제 다녀갔나요?', semanas: n => n === 6 ? '6주 이상' : `${n}주 전`, pasaOk: '추가하고 계속', pasadas: n => `${n}명 추가했어요`, deContactos: '연락처에서 고르기',
    srv: { gel: '젤', acrilico: '아크릴', retoque: '보수', mani: '매니큐어', pedi: '페디큐어', corte: '커트', tinte: '염색', secado: '드라이', trata: '클리닉', corteh: '커트', barba: '수염', corteb: '커트와 수염', ext: '속눈썹 연장', retoquep: '속눈썹 보수', cejas: '눈썹', lifting: '속눈썹 펌' },
  },
};

const LOC = { es: 'es-GT', en: 'en-US', ko: 'ko-KR' };
const F = {}; const fmt = (l, o) => (F[l + JSON.stringify(o)] ??= new Intl.DateTimeFormat(LOC[l], { timeZone: 'UTC', ...o }));
const f = (l, d, o) => fmt(l, o).format(new Date(d + 'T12:00:00Z'));
const May = t => t[0].toUpperCase() + t.slice(1);

export const fDia = (l, d) => l === 'es' ? May(f(l, d, { weekday: 'long' })) + ' ' + +d.slice(8) : l === 'en' ? f(l, d, { weekday: 'long' }) + ' ' + +d.slice(8) : +d.slice(8) + '일 ' + f(l, d, { weekday: 'long' });
export const fMes = (l, d) => May(f(l, d, { month: 'long', year: 'numeric' }));
export const fCorta = (l, d) => l === 'es' ? `${f(l, d, { weekday: 'short' }).replace('.', '')} ${+d.slice(8)} ${f(l, d, { month: 'short' }).replace('.', '')}` : f(l, d, { weekday: 'short', day: 'numeric', month: 'short' });
export const fLarga = (l, d) => f(l, d, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', l === 'es' ? '' : ',');
export const inicial = (l, n) => ({ es: 'DLMMJVS', en: 'SMTWTFS', ko: '일월화수목금토' })[l][n];
export const nomSem = (l, n) => May(f(l, `2026-02-0${n + 1}`, { weekday: 'long' }));

export function fHora(l, h) {
  h = ((h % 1440) + 1440) % 1440; const H = Math.floor(h / 60), m = String(h % 60).padStart(2, '0'), x = (H % 12 || 12) + ':' + m;
  return l === 'ko' ? (H < 12 ? '오전 ' : '오후 ') + x : x + (H < 12 ? ' am' : ' pm');
}
export const fDur = (l, n) => { const H = Math.floor(n / 60), m = n % 60; return l === 'ko' ? [H && H + '시간', m && m + '분'].filter(Boolean).join(' ') : [H && H + ' h', m && m + ' min'].filter(Boolean).join(' '); };
export const fMon = (sim, n) => sim + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

/** "10:00, 2:30 y 4:00 pm": el am/pm se dice una sola vez por grupo. */
export function fHoras(l, hs) {
  const y = { es: ' y ', en: ' and ', ko: ', ' }[l], une = a => a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + y + a.at(-1);
  if (l === 'ko') return hs.map(h => fHora(l, h)).join(', ');
  const am = hs.filter(h => h < 720), pm = hs.filter(h => h >= 720), g = (a, s) => a.map((h, i) => fHora(l, h).replace(/ [ap]m$/, i === a.length - 1 ? s : ''));
  return une([...g(am, ' am'), ...g(pm, ' pm')]);
}

/* Mensajes */
const primero = n => { const p = n.split(' '); return /^(do[ñn]a|don|se[ñn]o|sra?\.?|srta\.?|ni[ñn]a)$/i.test(p[0]) && p[1] ? p[0] + ' ' + p[1] : p[0]; };
export const nomSrv = (s, c) => c.srv.map(i => servicio(s, i)?.n || '').filter(Boolean).join(' + ');
export const idiomaCli = (s, c) => c?.lang || s.cfg.msj || (s.cfg.lang === 'en' ? 'en' : 'es');
const cu = (t, u, tu, vos) => t === 'vos' ? vos : t === 'tu' ? tu : u;

export function mensaje(s, tipo, { cit, cli = cit && cliente(s, cit.cli), hoy, dias, dur }, l = idiomaCli(s, cli)) {
  const t = s.cfg.tono, neg = s.cfg.negocio.trim(), n = cli ? primero(cli.n) : '';
  const bien = /[.!?]$/.test(neg) ? neg : neg + '.';
  const hola = { es: `Hola${n && ' ' + n}${neg ? `, ${cu(t, 'le', 'te', 'te')} saluda ${bien}` : '.'} `, en: `Hi${n && ' ' + n}${neg ? `, this is ${bien}` : '.'} `, ko: `${n ? n + ' 님, ' : ''}안녕하세요.${neg ? ` ${neg}입니다.` : ''} ` }[l];
  if (tipo === 'espacios') {
    const li = dias.map(([d, h]) => `${l === 'es' ? May(fLarga(l, d)) : fLarga(l, d)}: ${fHoras(l, h)}`).join('\n');
    return { es: `Tengo estos espacios:\n${li}\n¿Cuál ${cu(t, 'le', 'te', 'te')} aparto?`, en: `I have these openings:\n${li}\nWhich one works for you?`, ko: `예약 가능한 시간이에요.\n${li}\n언제가 좋으세요?` }[l];
  }
  if (tipo === 'toca') {
    const alas = h => `a la${h % 720 >= 60 && h % 720 < 120 ? '' : 's'} `;
    const dd = (dias || []).map(([d, [h]]) => fLarga(l, d) + ({ es: ' ' + alas(h), en: ' at ', ko: ' ' })[l] + fHora(l, h));
    const sem = Math.max(1, Math.round(entre(cit.d, hoy) / 7));
    return {
      es: `${hola}${sem === 1 ? 'Ya va 1 semana' : `Ya van ${sem} semanas`} desde ${cu(t, 'su', 'tu', 'tu')} última cita.${dd.length ? ` Tengo espacio el ${dd.join(' o el ')}.` : ''} ¿${cu(t, 'Le', 'Te', 'Te')} aparto un lugar?`,
      en: `${hola}It’s been ${sem} week${sem === 1 ? '' : 's'} since your last visit.${dd.length ? ` I have openings on ${dd.join(', or ')}.` : ''} Shall I save you a spot?`,
      ko: `${hola}지난번에 오신 지 ${sem}주가 됐어요.${dd.length ? ` ${dd.join(' 또는 ')}에 자리가 있어요.` : ''} 예약해 드릴까요?`,
    }[l];
  }
  const dif = entre(hoy, cit.d), sv = nomSrv(s, cit), hh = fHora(l, cit.h), una = cit.h % 720 >= 60 && cit.h % 720 < 120;
  const cuando = { es: `${dif === 0 ? 'hoy' : dif === 1 ? 'mañana ' + fLarga(l, cit.d) : 'el ' + fLarga(l, cit.d)} a la${una ? '' : 's'} ${hh}`, en: `${dif === 0 ? 'today' : dif === 1 ? 'tomorrow, ' + fLarga(l, cit.d) + ',' : 'on ' + fLarga(l, cit.d)} at ${hh}`, ko: `${dif === 0 ? '오늘' : dif === 1 ? '내일(' + fLarga(l, cit.d) + ')' : fLarga(l, cit.d)} ${hh}` }[l];
  const de = sv && { es: ` (${sv})`, en: ` (${sv})`, ko: `, ${sv}` }[l];
  if (tipo === 'recordar') return {
    es: `${hola}${cu(t, 'Le', 'Te', 'Te')} recuerdo ${cu(t, 'su', 'tu', 'tu')} cita ${cuando.replace(/^mañana/, 'de mañana').replace(/^hoy/, 'de hoy').replace(/^el /, 'del ')}${de}. ¿Me ${cu(t, 'confirma', 'confirmas', 'confirmás')} que ${cu(t, 'viene', 'vienes', 'venís')}?`,
    en: `${hola}A reminder of your appointment ${cuando}${de}. Can you confirm you’re coming?`,
    ko: `${hola}${cuando}${de} 예약이 있으세요. 오실 수 있는지 답장 부탁드려요.`,
  }[l];
  const cambio = tipo === 'cambio';
  return {
    es: `${hola}${cu(t, 'Su', 'Tu', 'Tu')} cita ${cambio ? 'cambió para' : 'quedó para'} ${cuando}${de}. ¡${cu(t, 'Le', 'Te', 'Te')} espero!`,
    en: `${hola}Your appointment ${cambio ? 'has moved to ' + cuando.replace(/^on /, '') : 'is ' + cuando}${de}. See you then!`,
    ko: `${hola}${cambio ? '예약 시간이 바뀌었어요.' : '예약됐어요.'} ${cuando}${de}입니다. 그때 뵐게요.`,
  }[l];
}
