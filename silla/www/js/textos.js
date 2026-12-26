// Palabras de la app y de los mensajes. "Hueco" no se usa: en Guatemala es un insulto.
import { PAISES, cliente, servicio, entre } from './core.js';

export const T = {
  es: {
    hoy: 'Hoy', dia: 'Agenda', clientela: 'Clientela', nueva: 'Nueva cita', ajustes: 'Ajustes', cerrar: 'Cerrar', volver: 'Volver',
    oficio: '¿Qué servicios ofrece?', oficioSub: 'Marque todo lo que hace. Los servicios y tiempos los puede cambiar después.', empezar: 'Abrir mi agenda',
    unas: 'Uñas', cabello: 'Cabello', barberia: 'Barbería', pestanas: 'Pestañas y cejas',
    libre: 'libre', toque: 'Toque una hora libre para apuntar', cerrado: 'Hoy no atiende', cerradoOtro: 'Este día no atiende', abrirDia: 'Apuntar de todos modos',
    faltanAvisar: n => n === 1 ? 'Mañana tiene 1 cita sin avisar' : `Mañana tiene ${n} citas sin avisar`, avisarles: 'Avisar',
    yaToca: n => `A ${n} ya le toca volver`,
    citas: n => n === 1 ? '1 cita' : `${n} citas`, semana: 'Semana', llena: n => `${n} % llena`,
    mandarEspacios: 'Mandar espacios', espacios: 'Espacios libres', espaciosSub: 'Para contestar «¿tiene espacio?»', sinEspacios: 'Ya no hay espacio para este servicio en las próximas tres semanas.',
    copiar: 'Copiar', copiado: 'Copiado', whatsapp: 'WhatsApp',
    quien: 'Nombre', quienPh: 'Escriba un nombre', nuevoCli: n => `«${n}» se agrega a su clientela`, tel: 'WhatsApp', telPh: 'Opcional', que: '¿Qué se va a hacer?', cuando: 'Día y hora', otraHora: 'Otra hora', masDias: 'Otro día',
    minutos: 'Minutos', precio: 'Precio', nota: 'Nota', notaPh: 'Color, diseño, alergias', mas: 'Tiempo y nota', guardar: 'Guardar cita', guardarCambio: 'Guardar cambios',
    faltaNombre: 'Falta el nombre', faltaHora: 'Falta la hora', choca: (n, h) => `A esa hora ya está ${n} (${h})`, chocaOk: 'Si quiere dejar las dos, toque Guardar otra vez.', fuera: 'Queda fuera de su horario', pasado: 'Esa hora ya pasó',
    falto1: n => n === 1 ? 'Faltó 1 vez' : `Faltó ${n} veces`, sinLugar: 'Ese día ya no hay espacio para este servicio', cierraDia: 'Ese día no atiende',
    apuntada: 'Cita apuntada', confirmar: 'Mandar confirmación', quitada: 'Cita borrada', deshacer: 'Deshacer', movida: 'Cambios guardados',
    recordar: 'Recordarle', avisarCambio: 'Avisarle del cambio', yaAvise: 'Ya avisé', confirmo: 'Confirmó', falto: 'No llegó', cambiar: 'Cambiar', quitar: 'Borrar cita', proxima: 'Apartar la próxima', llamar: 'Llamar',
    sinAvisar: 'Sin avisar', estado: 'Estado', vino: 'Vino',
    manana: 'Citas de mañana', avisarDe: d => `Avisar: ${d}`, avisarSub: 'Usted revisa y manda cada mensaje. La app no manda nada por su cuenta.', nadieManana: 'No tiene citas ese día.', listos: 'Ya les avisó a todos',
    mensaje: 'Mensaje', idiomaMsj: 'Idioma', trato: 'Trato',
    buscar: 'Buscar por nombre o teléfono', toca: 'Ya les toca volver', todos: 'Todos', sinClientela: 'Aquí van a salir las personas que apunte en la agenda.', nadie: 'No hay nadie con ese nombre',
    ultima: d => `Última vez: ${d}`, cada: n => `Viene cada ${n} días`, siguiente: d => `Próxima: ${d}`, visitas: n => n === 1 ? '1 visita' : `${n} visitas`, escribir: 'Escribirle', noToca: 'Ya no sugerirme', siToca: 'Volver a sugerir', historial: 'Historial', apuntarle: 'Darle cita', borrarCli: 'Borrar persona', borrarCliOk: 'Se van a borrar sus datos y sus citas. Toque otra vez para borrar.', borrado: 'Borrado',
    bloquear: 'A esta hora no atiendo', bloqueo: 'No atiendo', motivo: 'Motivo', motivoPh: 'Almuerzo, mandado', guardarBloqueo: 'Guardar', quitarBloqueo: 'Quitar', volverCita: 'Mejor apuntar una cita',
    numeros: 'Cuentas del mes', atendidas: 'Citas atendidas', faltaron: 'No llegaron', ingreso: 'Ingresos', sinPrecio: 'No se suman las citas sin precio.',
    servicios: 'Servicios y precios', ponPrecio: 'Poner precio', precioPh: 'Si quiere', apuntada: 'Apuntada', seGuarda: 'Los cambios se guardan solos.', todosIgual: r => `Poner ${r} todos los días`, todosOk: 'Listo, todos los días quedaron igual.', agregarSrv: 'Agregar servicio', nombreSrv: 'Nombre del servicio', vuelve: 'Cada cuántos días vuelve', color: 'Color', borrarSrv: 'Quitar servicio', srvUso: 'Las citas que ya apuntó no cambian.',
    horario: 'Horario', noAtiende: 'No atiende', de: 'De', a: 'a', negocio: 'Nombre del negocio', negocioPh: 'Sale en los mensajes', tratoUsted: 'Usted', tratoTu: 'Tú', tratoVos: 'Vos', pais: 'País', idioma: 'Idioma',
    avisos: 'Avisos', antes: 'Antes de cada cita', noche: 'La noche anterior', no: 'No', min: 'min', avisosOff: 'Los avisos de esta app están apagados en su teléfono.', activar: 'Activar', exactos: 'Su teléfono puede atrasar los avisos.', aTiempo: 'Que lleguen a la hora',
    copia: 'Copia de seguridad', copiaSub: 'Se guarda sola en su teléfono, en la carpeta Documentos/Silla Llena. Por si pierde el teléfono, mande una copia a otro lugar de vez en cuando.', copiaWeb: 'Aquí la agenda se guarda solo en este navegador. Mande una copia a otro lugar para no perderla.', mandarCopia: 'Mandar copia', traerCopia: 'Recuperar una copia', ultimaCopia: d => `Copia en el teléfono: ${d}`, copiaFuera: d => `Copia enviada: ${d}`, nunca: 'nunca',
    copiaMala: 'Ese archivo no es una copia de Silla Llena o está incompleto.', copiaLista: (c, p, d) => `Copia del ${d}: ${c} citas y ${p} personas. Va a reemplazar lo que tiene ahora.`, reemplazar: 'Usar esta copia', recuperada: 'Copia recuperada', cancelar: 'Cancelar', recuperoSola: 'Lo último no se guardó bien. Se abrió la copia anterior.',
    noGuarda: 'No se pudo guardar. Revise si su teléfono tiene espacio.', yaGuardo: 'Ya quedó guardado.', sinGuardarse: 'Los últimos cambios no se han guardado', reintentar: 'Guardar', rota: 'Su agenda no abre', rotaHay: 'El archivo se dañó. No hemos borrado nada: escoja con cuál quiere seguir.', rotaNada: 'El archivo se dañó y aquí no encontramos una copia que sirva. No hemos borrado nada. Si alguna vez mandó una copia por WhatsApp o correo, ábrala desde aquí.', rotaLeido: 'Lo que se pudo leer', rotaCopia: 'Copia automática', rotaOtra: 'Abrir otra copia', rotaReintenta: 'Probar otra vez', rotaManda: 'Mandar el archivo dañado', rotaCero: 'Empezar una agenda vacía', rotaSeguro: 'Sí, empezar vacía', rescatada: 'Agenda abierta. Revise las citas de estos días.', rotaVer: 'Ver las otras', clientes: n => n === 1 ? '1 persona' : `${n} personas`, privado: 'Sus datos quedan en su teléfono. Si usa la copia de seguridad de Google, también se guardan en su cuenta.',
    pideAvisos: '¿Quiere que le avisemos antes de cada cita?', pideAvisosSub: 'Media hora antes, y la noche anterior si tiene citas.', ahoraNo: 'Ahora no', siAvisar: 'Sí, avíseme',
    nCita: (h, n) => `${h}: ${n}`, nNoche: n => n === 1 ? 'Mañana tiene 1 cita' : `Mañana tiene ${n} citas`, nNocheFalta: n => `La primera: ${n}`,
    copiaTexto: 'Copia de Silla Llena', atras: 'Anterior', sigue: 'Siguiente', irHoy: 'Ir a hoy',
    intro: [['La agenda<br>de su salón', 'Para apuntar las citas de uñas, cabello, barbería o pestañas. Practique con una clienta de mentira: son cuatro toques.'], ['¿Cómo se llama<br>su salón?', 'Si quiere, puede dejarlo en blanco.']], pregunta: '¿Tiene espacio esta semana?', saltar: 'Saltar', primera: 'Apuntar una cita', sinSrv: 'Sin servicio', vacia: 'Su agenda está lista', vaciaSub: 'Cuando alguien le pida cita, toque aquí. Se escogen el día, la hora y el nombre.', deAyer: 'Desde anoche', cuandoViene: '¿Cuándo viene?', letrero: 'Nombre de su salón', privacidad: 'Privacidad',
    practicar: 'Practicar con una clienta', alMio: 'Empezar con mi salón', guiaPide: (n, q) => `Hola, soy ${n}. ¿Tiene espacio mañana a las 4 para ${q.toLowerCase()}?`, guiaMas: 'Toque Apuntar, aquí abajo', guiaDia: n => `Toque el ${n}: es mañana`, guiaHora: 'Está libre. Toque 4:00', guiaNombre: n => `Toque a ${n}`, guiaGuarda: 'Toque Apuntar o Guardar', guiaCierra: 'Cierre esta hoja con la X', guiaListo: 'Listo, la cita quedó apuntada', guiaOtra: 'Buenas, ¿qué horas tiene libres?', guiaEspacios: 'Toque Mandar espacios, aquí abajo', guiaManda: 'Ya está escrita. Toque WhatsApp: aquí no se manda nada', guiaDeja: 'Dejar la práctica',
    finTit: 'Eso es todo', finPasos: [['Le piden cita', 'Apuntar, la hora y el nombre.'], ['Le preguntan qué hay libre', 'Mandar espacios.'], ['Empieza el día', 'Abra Día: ahí está quién viene y a qué hora.']], finMas: 'Ver más del ejemplo', finMio: 'Abrir mi salón',
    comida: 'Almuerzo', diasNo: 'Días que no va a atender', agregarDia: 'Agregar un día', cerrarDia: 'No atiendo en todo el día', reabrir: 'Sí voy a atender', cerradoOk: d => `Cerrado: ${d}`, cerradoCon: (d, n) => `Cerrado: ${d}. Ya tenía ${n === 1 ? '1 cita' : n + ' citas'} ese día`, anticipo: 'Anticipo', anticipoPh: 'Si ya le dejaron algo', dejo: (a, r) => `Dejó ${a} de anticipo${r ? `, faltan ${r}` : ''}`, precios: 'Mandar precios', faltanPrecios: 'Primero póngale precio a sus servicios', ponEspera: 'Poner en lista de espera', enEspera: 'En espera', esperaOk: n => `${n} queda en espera`, espero: n => `${n} está esperando un espacio`, cualquierDia: 'Cualquier día', soloDia: d => `Solo ${d}`, quienLlena: '¿Quién llena este espacio?', seLibero: h => `Se liberó: ${h}`, yaEscribio: 'Ya le escribió', sinQuien: 'Por ahora no hay nadie esperando ni a quien ya le toque volver.', alEstado: 'Texto para su estado', quitarEspera: 'Quitar de la espera', hasta: q => `puede ganar ${q}`,
    repetir: 'Repetir', unaVez: 'Una vez', cadaSem: n => n === 1 ? 'Cada semana' : `Cada ${n} semanas`, veces: 'Cuántas citas en total', conCambio: 'cambia la hora o el día', sinCupo: 'sin lugar, no se aparta', apuntadas: n => `${n} citas apuntadas`, quitarSerie: n => `Borrar esta y ${n === 1 ? 'la que sigue' : `las ${n} que siguen`}`, quitadas: n => `${n} citas borradas`,
    fotos: 'Fotos', tomarFoto: 'Tomar foto', elegirFoto: 'Elegir foto', fotoDe: d => `Foto del ${d}`, borrarFoto: 'Borrar foto', fotoMal: 'No se pudo guardar la foto.', fotosSub: 'Se quedan solo en este teléfono. Pida permiso antes de tomarlas.', laUltima: 'La última vez',
    llenados: 'Espacios que llenó', llenoUno: n => n === 1 ? 'Espacio lleno. Es el primero del mes' : `Espacio lleno. Ya van ${n} este mes`, noCabe: 'A esa hora ya tiene otra cita', sinGuardar: 'No se guardó la cita', seguir: 'Seguir', fuentes: 'Licencias',
    equipo: 'Quiénes atienden', equipoSub: 'Si atienden dos o más, cada quien tiene su columna.', agregarEq: 'Agregar persona', atiende: 'Quién atiende', cualquiera: 'Quien esté libre',
    listoHoy: 'Listo por hoy. ', citasT: 'Citas', pegarSub: 'Pegue o escriba varias citas a la vez.', pegarAqui: 'Una cita por línea', pegarEj: 'Lunes\n9 Karla gel\n10:30 Andrea pedicure\nMartes\n3 pm Paola', pegaHora: 'Falta la hora', pegaNombre: 'Falta el nombre', pegaNada: 'No se entiende. Escríbala así: 3 pm Paola gel', pegaYa: 'Ya está en la agenda', pegaCon: n => `Se cruza con ${n}`, pegaOk: n => n === 1 ? 'Guardar 1 cita' : `Guardar ${n} citas`, pegaPie: 'Aquí verá las citas antes de guardarlas.', pasar: 'Pasar mi cuaderno', pasarSub: 'Así la app le dice a quién ya le toca volver.', haceCuanto: '¿Hace cuánto vino?', semanas: n => n === 1 ? '1 semana' : n === 6 ? '6 o más' : `${n} semanas`, pasaOk: 'Agregar y seguir', pasadas: n => n === 1 ? '1 persona agregada' : `${n} personas agregadas`, deContactos: 'Elegir de mis contactos',
    sinCitas: 'No hubo citas', cual: 'Hay varias personas con ese nombre. Toque cuál es.', yaNoEsta: 'Esa cita ya se había quitado.', quienAt: 'Nombre de quien atiende', solo: 'Solo', variosDias: 'Varios días',
    apuntar: 'Apuntar', dia2: 'Día', semanaV: 'Semana', tocaHora: 'Primero toque la hora, arriba', paraQuien: '¿Para quién?', unToque: 'Toque un nombre y queda apuntado.', frasePh: v => `Nombre, o: Karla jueves 3 ${v.toLowerCase()}`, encima: 'Apuntar encima', moverEncima: 'Mover aquí de todos modos', mover: 'Mover', moverA: n => `Mover a ${n}`, cancelo: 'Canceló', editar: 'Editar', ofrecer: 'Ofrecer ese espacio', cancelada: n => `${n}: cita cancelada`, ejemplo: 'Ver un ejemplo primero', esEjemplo: 'Salón de ejemplo', elMio: 'Abrir el mío', datos: 'Datos', sinPrecioN: n => n === 1 ? '1 cita sin precio' : `${n} citas sin precio`, cobrado: 'Ya atendidas', porVenir: 'Por venir', nadaDia: 'Todo el día libre', masOpciones: 'Tiempo, nota y repetir', siguenEq: (n, c) => c ? `${n} ya no recibe citas nuevas. ${c === 1 ? 'La cita que tenía sigue' : `Las ${c} que tenía siguen`} en su columna` : `${n} ya no aparece`, quedan: n => `${n === 1 ? 'Queda 1 cita' : `Quedan ${n} citas`} en ese día de la semana`, otraPersona: 'Es otra persona con el mismo nombre', sinCambio: 'No se guardaron los cambios', mesTit: 'Mes',
    manana1: 'Mañana', noEntendi: 'No entendí el día o la hora. Escójalos arriba.', apuntarA: n => `Apuntar a ${n}`, encimaDe: n => `Encimar a ${n}`, esOtra: n => `«${n}» es otra persona`, sinTel: 'sin número', fueraDe: n => n === 1 ? 'Ya tiene 1 cita fuera de ese horario' : `Ya tiene ${n} citas fuera de ese horario`, horaMal: 'La hora de cerrar va después de la de abrir',
    srv: { gel: 'Gel', acrilico: 'Acrílico', retoque: 'Retoque', mani: 'Manicure', pedi: 'Pedicure', corte: 'Corte', tinte: 'Tinte', secado: 'Secado', trata: 'Tratamiento', corteh: 'Corte', barba: 'Barba', corteb: 'Corte y barba', ext: 'Extensiones', retoquep: 'Retoque de pestañas', cejas: 'Cejas', lifting: 'Lifting' },
  },
  en: {
    hoy: 'Today', dia: 'Schedule', clientela: 'Clients', nueva: 'New booking', ajustes: 'Settings', cerrar: 'Close', volver: 'Back',
    oficio: 'What services do you offer?', oficioSub: 'Pick everything you do. You can change services and times later.', empezar: 'Start booking',
    unas: 'Nails', cabello: 'Hair', barberia: 'Barbering', pestanas: 'Lashes, brows',
    libre: 'open', toque: 'Tap an open time to book it', cerrado: 'You’re off today', cerradoOtro: 'You’re off this day', abrirDia: 'Book anyway',
    faltanAvisar: n => `${n} to remind for tomorrow`, avisarles: 'Remind',
    yaToca: n => `${n} is due for a visit`,
    citas: n => n === 1 ? '1 appointment' : `${n} appointments`, semana: 'Week', llena: n => `${n}% full`,
    mandarEspacios: 'Send openings', espacios: 'Openings', espaciosSub: 'For when they ask “any openings?”', sinEspacios: 'No openings for this service in the next three weeks.',
    copiar: 'Copy', copiado: 'Copied', whatsapp: 'WhatsApp',
    quien: 'Name', quienPh: 'Client’s name', nuevoCli: n => `“${n}” will be added as a new client`, tel: 'WhatsApp', telPh: 'Optional', que: 'What are they having done?', cuando: 'Day and time', otraHora: 'Another time', masDias: 'Another day',
    minutos: 'Minutes', precio: 'Price', nota: 'Notes', notaPh: 'Color, design, allergies', mas: 'Time and notes', guardar: 'Save appointment', guardarCambio: 'Save changes',
    faltaNombre: 'Add a name', faltaHora: 'Pick a time', choca: (n, h) => `You already have ${n} then (${h})`, chocaOk: 'To keep both, tap Save again.', fuera: 'That’s outside your hours', pasado: 'That time has already passed',
    falto1: n => n === 1 ? '1 no-show' : `${n} no-shows`, sinLugar: 'No room for this service that day', cierraDia: 'You’re off that day',
    apuntada: 'Appointment saved', confirmar: 'Send confirmation', quitada: 'Appointment deleted', deshacer: 'Undo', movida: 'Changes saved',
    recordar: 'Send reminder', avisarCambio: 'Text the new time', yaAvise: 'Reminded', confirmo: 'Confirmed', falto: 'No-show', cambiar: 'Edit', quitar: 'Delete appointment', proxima: 'Book the next visit', llamar: 'Call',
    sinAvisar: 'Not reminded', estado: 'Status', vino: 'Showed up',
    manana: 'Tomorrow’s appointments', avisarDe: d => `Remind: ${d}`, avisarSub: 'You check and send every message. The app never sends anything on its own.', nadieManana: 'No appointments that day.', listos: 'Everyone reminded',
    mensaje: 'Message', idiomaMsj: 'Language', trato: 'Tone',
    buscar: 'Search by name or phone', toca: 'Due for a visit', todos: 'All clients', sinClientela: 'Clients show up here once you book them.', nadie: 'No client by that name',
    ultima: d => `Last visit: ${d}`, cada: n => `Comes in every ${n} days`, siguiente: d => `Next: ${d}`, visitas: n => n === 1 ? '1 visit' : `${n} visits`, escribir: 'Message', noToca: 'Stop suggesting', siToca: 'Suggest again', historial: 'History', apuntarle: 'Book', borrarCli: 'Delete client', borrarCliOk: 'This deletes their info and all their appointments. Tap again to delete.', borrado: 'Deleted',
    bloquear: 'Block off this time', bloqueo: 'Blocked off', motivo: 'Reason', motivoPh: 'Lunch, errands', guardarBloqueo: 'Save', quitarBloqueo: 'Remove', volverCita: 'Book an appointment instead',
    numeros: 'This month’s numbers', atendidas: 'Completed', faltaron: 'No-shows', ingreso: 'Earnings', sinPrecio: 'Appointments without a price aren’t counted.',
    servicios: 'Services and prices', ponPrecio: 'Add a price', precioPh: 'Optional', apuntada: 'Booked', seGuarda: 'Changes save on their own.', todosIgual: r => `Use ${r} every day`, todosOk: 'Done. Every day has the same hours.', agregarSrv: 'Add service', nombreSrv: 'Service name', vuelve: 'Comes back after (days)', color: 'Color', borrarSrv: 'Remove service', srvUso: 'Appointments you already booked won’t change.',
    horario: 'Hours', noAtiende: 'Off', de: 'From', a: 'to', negocio: 'Salon name', negocioPh: 'Shown in messages', tratoUsted: 'Usted', tratoTu: 'Tú', tratoVos: 'Vos', pais: 'Country', idioma: 'Language',
    avisos: 'Notifications', antes: 'Before each appointment', noche: 'The night before', no: 'Off', min: 'min', avisosOff: 'Notifications for this app are off on your phone.', activar: 'Turn on', exactos: 'Your phone may delay notifications.', aTiempo: 'Get them on time',
    copia: 'Backup', copiaSub: 'Saved automatically on your phone, in Documents/Silla Llena. In case you lose your phone, send a copy somewhere else now and then.', copiaWeb: 'Here your book is saved only in this browser. Send a copy somewhere else so you don’t lose it.', mandarCopia: 'Send backup', traerCopia: 'Restore a backup', ultimaCopia: d => `Backup on phone: ${d}`, copiaFuera: d => `Backup sent: ${d}`, nunca: 'never',
    copiaMala: 'That file isn’t a Silla Llena backup, or it’s incomplete.', copiaLista: (c, p, d) => `Backup from ${d}: ${c} appointments and ${p} clients. It will replace what you have now.`, reemplazar: 'Use this backup', recuperada: 'Backup restored', cancelar: 'Cancel', recuperoSola: 'The last save didn’t go through, so we opened the one before it.',
    noGuarda: 'Couldn’t save. Check if your phone is out of space.', yaGuardo: 'Saved now.', sinGuardarse: 'Your latest changes aren’t saved', reintentar: 'Save', rota: 'Your book won’t open', rotaHay: 'The file got damaged. Nothing has been deleted. Choose the one you want to go on with.', rotaNada: 'The file got damaged and we didn’t find a backup here that works. Nothing has been deleted. If you ever sent yourself a backup, open it from here.', rotaLeido: 'What we could still read', rotaCopia: 'Automatic backup', rotaOtra: 'Open another backup', rotaReintenta: 'Try again', rotaManda: 'Send the damaged file', rotaCero: 'Start an empty book', rotaSeguro: 'Yes, start empty', rescatada: 'Your book is open. Check the next few days.', rotaVer: 'See the others', clientes: n => n === 1 ? '1 client' : `${n} clients`, privado: 'Your data stays on your phone. If you use Google backup, it’s also saved to your account.',
    pideAvisos: 'Want a heads-up before each appointment?', pideAvisosSub: 'Half an hour before, and the night before if you have appointments.', ahoraNo: 'Not now', siAvisar: 'Yes, notify me',
    nCita: (h, n) => `${h}: ${n}`, nNoche: n => n === 1 ? 'You have 1 appointment tomorrow' : `You have ${n} appointments tomorrow`, nNocheFalta: n => `First: ${n}`,
    copiaTexto: 'Silla Llena backup', atras: 'Previous', sigue: 'Next', irHoy: 'Today',
    intro: [['Your salon’s<br>appointment book', 'For nails, hair, barbers and lashes. Try it with a pretend client: it takes four taps.'], ['What’s your<br>salon called?', 'You can leave this blank.']], pregunta: 'Hi! Any openings this week?', saltar: 'Skip', primera: 'Book someone in', sinSrv: 'No service', vacia: 'Your book is ready', vaciaSub: 'When someone asks for an appointment, tap here. You pick the day, the time and the name.', deAyer: 'Since last night', cuandoViene: 'When are they coming?', letrero: 'Your salon’s name', privacidad: 'Privacy',
    practicar: 'Try a pretend client', alMio: 'Set up my salon', guiaPide: (n, q) => `Hi, it’s ${n}. Do you have tomorrow at 4 for ${q.toLowerCase()}?`, guiaMas: 'Tap Book, down here', guiaDia: n => `Tap ${n}. That’s tomorrow`, guiaHora: 'It’s open. Tap 4:00', guiaNombre: n => `Tap ${n}`, guiaGuarda: 'Tap the button below to book it', guiaCierra: 'Close this with the X', guiaListo: 'Done, that’s booked', guiaOtra: 'Hi! What times do you have open?', guiaEspacios: 'Tap Send openings, down here', guiaManda: 'It’s already written. Tap WhatsApp: nothing gets sent here', guiaDeja: 'Stop practicing',
    finTit: 'That’s all there is to it', finPasos: [['Someone wants to book', 'Tap Book, the time, then the name.'], ['Someone asks what’s open', 'Tap Send openings.'], ['Your day starts', 'Open Day to see who’s coming and when.']], finMas: 'Look around the example', finMio: 'Open my salon',
    comida: 'Lunch', diasNo: 'Days off', agregarDia: 'Add a day', cerrarDia: 'Take the whole day off', reabrir: 'I’m working after all', cerradoOk: d => `Day off: ${d}`, cerradoCon: (d, n) => `Day off: ${d}. You still have ${n === 1 ? '1 appointment' : n + ' appointments'} that day`, anticipo: 'Deposit', anticipoPh: 'If they already paid some', dejo: (a, r) => `${a} deposit paid${r ? `, ${r} left` : ''}`, precios: 'Send prices', faltanPrecios: 'Add prices to your services first', ponEspera: 'Add to waitlist', enEspera: 'Waitlist', esperaOk: n => `${n} is on the waitlist`, espero: n => `${n} is waiting for a spot`, cualquierDia: 'Any day', soloDia: d => `Only ${d}`, quienLlena: 'Who can fill this spot?', seLibero: h => `Just opened up: ${h}`, yaEscribio: 'Already messaged', sinQuien: 'Nobody is waiting or due for a visit right now.', alEstado: 'Text for your status', quitarEspera: 'Remove from waitlist', hasta: q => `could bring in ${q}`,
    repetir: 'Repeat', unaVez: 'Just once', cadaSem: n => n === 1 ? 'Every week' : `Every ${n} weeks`, veces: 'How many in total', conCambio: 'different time or day', sinCupo: 'no room, skipped', apuntadas: n => `${n} appointments booked`, quitarSerie: n => `Delete this and the next ${n === 1 ? 'one' : n}`, quitadas: n => `${n} appointments deleted`,
    fotos: 'Photos', tomarFoto: 'Take photo', elegirFoto: 'Choose photo', fotoDe: d => `Photo from ${d}`, borrarFoto: 'Delete photo', fotoMal: 'That photo couldn’t be saved.', fotosSub: 'They stay on this phone only. Ask before you take one.', laUltima: 'Last time',
    llenados: 'Spots you filled', llenoUno: n => n === 1 ? 'Spot filled. First one this month' : `Spot filled. That’s ${n} this month`, noCabe: 'You already have someone then', sinGuardar: 'Appointment not saved', seguir: 'Keep going', fuentes: 'Licenses',
    equipo: 'Team', equipoSub: 'With two or more people, everyone gets their own column.', agregarEq: 'Add person', atiende: 'With', cualquiera: 'Whoever’s free',
    listoHoy: 'All done for today. ', citasT: 'Appointments', pegarSub: 'Paste or type several at once.', pegarAqui: 'One appointment per line', pegarEj: 'Monday\n9 Karla gel\n10:30 Andrea pedicure\nTuesday\n3 pm Paola', pegaHora: 'What time?', pegaNombre: 'Who’s it for?', pegaNada: 'Couldn’t read this one. Try: 3 pm Paola gel', pegaYa: 'Already in your book', pegaCon: n => `Overlaps with ${n}`, pegaOk: n => n === 1 ? 'Save 1 appointment' : `Save ${n} appointments`, pegaPie: 'You’ll see them here before they’re saved.', pasar: 'Move over my notebook', pasarSub: 'So the app can tell you who’s due for a visit.', haceCuanto: 'When was their last visit?', semanas: n => n === 1 ? '1 week ago' : n === 6 ? '6+ weeks ago' : `${n} weeks ago`, pasaOk: 'Add and continue', pasadas: n => n === 1 ? '1 client added' : `${n} clients added`, deContactos: 'Pick from my contacts',
    sinCitas: 'No appointments that day', cual: 'More than one person has that name. Tap the right one.', yaNoEsta: 'That appointment was already removed.', quienAt: 'Team member’s name', solo: 'Only', variosDias: 'Several days',
    apuntar: 'Book', dia2: 'Day', semanaV: 'Week', tocaHora: 'First, tap a time above', paraQuien: 'Who’s it for?', unToque: 'Tap a name and it’s booked.', frasePh: v => `Name, or: Karla Thursday 3 ${v.toLowerCase()}`, encima: 'Book over it', moverEncima: 'Move here anyway', mover: 'Move', moverA: n => `Move ${n}`, cancelo: 'Cancel visit', editar: 'Edit', ofrecer: 'Offer that spot', cancelada: n => `${n}: visit canceled`, ejemplo: 'See an example first', esEjemplo: 'Example salon', elMio: 'Open mine', datos: 'Details', sinPrecioN: n => `${n} without a price`, cobrado: 'Done', porVenir: 'Coming up', nadaDia: 'Open all day', masOpciones: 'Time, notes, repeat', siguenEq: (n, c) => c ? `${n} won’t get new bookings. ${c === 1 ? 'The one they had stays' : `The ${c} they had stay`} in their column` : `${n} removed`, quedan: n => `You still have ${n === 1 ? '1 appointment' : n + ' appointments'} on that weekday`, otraPersona: 'Someone else with the same name', sinCambio: 'Changes not saved', mesTit: 'Month',
    manana1: 'Tomorrow', noEntendi: 'I didn’t get the day or time. Pick them above.', apuntarA: n => `Book ${n}`, encimaDe: n => `Book ${n} over it`, esOtra: n => `“${n}” is someone else`, sinTel: 'no number', fueraDe: n => `You already have ${n === 1 ? '1 appointment' : n + ' appointments'} outside those hours`, horaMal: 'Closing time has to be after opening time',
    srv: { gel: 'Gel', acrilico: 'Acrylics', retoque: 'Fill', mani: 'Manicure', pedi: 'Pedicure', corte: 'Haircut', tinte: 'Color', secado: 'Blowout', trata: 'Treatment', corteh: 'Haircut', barba: 'Beard trim', corteb: 'Cut and beard', ext: 'Lash extensions', retoquep: 'Lash fill', cejas: 'Brows', lifting: 'Lash lift' },
  },
  ko: {
    hoy: '오늘', dia: '예약', clientela: '손님', nueva: '예약 추가', ajustes: '설정', cerrar: '닫기', volver: '뒤로',
    oficio: '어떤 시술을 하세요?', oficioSub: '하시는 걸 모두 고르세요. 시술과 시간은 나중에 바꿀 수 있어요.', empezar: '예약 장부 열기',
    unas: '네일', cabello: '헤어', barberia: '바버샵', pestanas: '속눈썹·눈썹',
    libre: '비어 있음', toque: '빈 시간을 누르면 예약을 적을 수 있어요', cerrado: '오늘은 휴무예요', cerradoOtro: '이날은 휴무예요', abrirDia: '그래도 예약 받기',
    faltanAvisar: n => `내일 예약 ${n}건, 아직 안내 전이에요`, avisarles: '안내하기',
    yaToca: n => `${n} 님, 오실 때가 됐어요`,
    citas: n => `예약 ${n}건`, semana: '이번 주', llena: n => `${n}% 찼어요`,
    mandarEspacios: '빈 시간 보내기', espacios: '빈 시간', espaciosSub: '“언제 돼요?” 하고 물어보면 바로 답장하세요', sinEspacios: '앞으로 3주 동안은 이 시술을 넣을 시간이 없어요.',
    copiar: '복사', copiado: '복사했어요', whatsapp: 'WhatsApp',
    quien: '이름', quienPh: '손님 이름', nuevoCli: n => `‘${n}’ 님을 새 손님으로 저장해요`, tel: 'WhatsApp', telPh: '없어도 돼요', que: '어떤 시술이에요?', cuando: '날짜와 시간', otraHora: '다른 시간', masDias: '다른 날',
    minutos: '분', precio: '가격', nota: '메모', notaPh: '색상, 디자인, 알레르기', mas: '소요 시간, 메모', guardar: '예약 저장', guardarCambio: '저장',
    faltaNombre: '이름을 적어 주세요', faltaHora: '시간을 골라 주세요', choca: (n, h) => `그 시간엔 이미 ${n} 예약이 있어요 (${h})`, chocaOk: '둘 다 받으려면 저장을 한 번 더 누르세요.', fuera: '영업시간이 지났거나 시작 전이에요', pasado: '이미 지난 시간이에요',
    falto1: n => `노쇼 ${n}번`, sinLugar: '그날은 이 시술을 넣을 시간이 없어요', cierraDia: '그날은 휴무예요',
    apuntada: '예약을 저장했어요', confirmar: '예약 확인 보내기', quitada: '예약을 삭제했어요', deshacer: '되돌리기', movida: '저장했어요',
    recordar: '예약 안내 보내기', avisarCambio: '변경 안내 보내기', yaAvise: '안내함', confirmo: '확정', falto: '노쇼', cambiar: '수정', quitar: '예약 삭제', proxima: '다음 예약 잡기', llamar: '전화',
    sinAvisar: '안내 전', estado: '상태', vino: '방문',
    manana: '내일 예약', avisarDe: d => `${d} 예약 안내`, avisarSub: '메시지는 직접 확인하고 보내세요. 앱이 알아서 보내는 일은 없어요.', nadieManana: '그날은 예약이 없어요.', listos: '모두 안내했어요',
    mensaje: '메시지', idiomaMsj: '언어', trato: '말투',
    buscar: '이름이나 전화번호로 찾기', toca: '오실 때가 된 손님', todos: '전체 손님', sinClientela: '예약을 적으면 손님 목록이 여기에 쌓여요.', nadie: '찾는 손님이 없어요',
    ultima: d => `마지막 방문 ${d}`, cada: n => `${n}일마다 방문`, siguiente: d => `다음 예약 ${d}`, visitas: n => `${n}번 방문`, escribir: '메시지 쓰기', noToca: '재방문 알림 끄기', siToca: '재방문 알림 켜기', historial: '방문 기록', apuntarle: '예약 잡기', borrarCli: '손님 삭제', borrarCliOk: '손님 정보와 예약이 모두 삭제돼요. 삭제하려면 한 번 더 누르세요.', borrado: '삭제했어요',
    bloquear: '이 시간 예약 막기', bloqueo: '예약 막음', motivo: '이유', motivoPh: '점심, 외출', guardarBloqueo: '저장', quitarBloqueo: '삭제', volverCita: '예약으로 바꾸기',
    numeros: '이달 정산', atendidas: '방문', faltaron: '노쇼', ingreso: '매출', sinPrecio: '가격을 안 적은 예약은 빠져 있어요.',
    servicios: '시술과 가격', ponPrecio: '가격 넣기', precioPh: '안 적어도 돼요', apuntada: '예약했어요', seGuarda: '바꾸면 바로 저장돼요.', todosIgual: r => `모든 요일을 ${r}로 바꾸기`, todosOk: '모든 요일을 똑같이 바꿨어요.', agregarSrv: '시술 추가', nombreSrv: '시술 이름', vuelve: '재방문 주기(일)', color: '색', borrarSrv: '시술 삭제', srvUso: '이미 잡힌 예약은 그대로 남아요.',
    horario: '영업시간', noAtiende: '휴무', de: '시작', a: '~', negocio: '가게 이름', negocioPh: '손님에게 보내는 메시지에 들어가요', tratoUsted: 'Usted', tratoTu: 'Tú', tratoVos: 'Vos', pais: '나라', idioma: '언어',
    avisos: '알림', antes: '예약 전', noche: '전날 저녁', no: '끔', min: '분', avisosOff: '휴대폰에서 이 앱의 알림이 꺼져 있어요.', activar: '켜기', exactos: '휴대폰 설정 때문에 알림이 늦게 올 수 있어요.', aTiempo: '제시간에 받기',
    copia: '백업', copiaSub: '휴대폰의 Documents/Silla Llena 폴더에 자동으로 저장돼요. 휴대폰을 잃어버릴 수도 있으니 가끔 다른 곳에도 보내 두세요.', copiaWeb: '여기서는 이 브라우저에만 저장돼요. 지워질 수 있으니 다른 곳에도 보내 두세요.', mandarCopia: '백업 보내기', traerCopia: '백업 불러오기', ultimaCopia: d => `휴대폰 백업 ${d}`, copiaFuera: d => `보낸 백업 ${d}`, nunca: '없음',
    copiaMala: 'Silla Llena 백업 파일이 아니거나 파일이 온전하지 않아요.', copiaLista: (c, p, d) => `${d} 백업: 예약 ${c}건, 손님 ${p}명. 지금 있는 내용은 이 백업으로 바뀌어요.`, reemplazar: '이 백업 쓰기', recuperada: '백업을 불러왔어요', cancelar: '취소', recuperoSola: '마지막 내용이 제대로 저장되지 않아 바로 전 내용을 열었어요.',
    noGuarda: '저장하지 못했어요. 휴대폰 저장 공간을 확인해 주세요.', yaGuardo: '이제 저장됐어요.', sinGuardarse: '방금 바꾼 내용이 저장되지 않았어요', reintentar: '저장하기', rota: '장부가 열리지 않아요', rotaHay: '파일이 망가졌어요. 지운 것은 없으니 어느 장부로 이어 갈지 골라 주세요.', rotaNada: '파일이 망가졌고, 여기서는 쓸 수 있는 백업을 찾지 못했어요. 지운 것은 없어요. 따로 보내 둔 백업이 있다면 아래에서 열어 주세요.', rotaLeido: '읽어 낸 내용', rotaCopia: '자동 백업', rotaOtra: '다른 백업 열기', rotaReintenta: '다시 열어 보기', rotaManda: '망가진 파일 보내기', rotaCero: '빈 장부로 시작', rotaSeguro: '네, 빈 장부로 시작할게요', rescatada: '장부를 열었어요. 며칠 치 예약을 한번 확인해 주세요.', rotaVer: '다른 것 보기', clientes: n => `손님 ${n}명`, privado: '내용은 휴대폰에 저장돼요. Google 백업을 켜 두셨다면 본인 Google 계정에도 저장돼요.',
    pideAvisos: '예약 전에 알려 드릴까요?', pideAvisosSub: '30분 전에 알려 드려요. 다음 날 예약이 있으면 전날 저녁에도요.', ahoraNo: '나중에', siAvisar: '네, 받을게요',
    nCita: (h, n) => `${h} ${n}`, nNoche: n => `내일 예약이 ${n}건 있어요`, nNocheFalta: n => `첫 손님 ${n}`,
    copiaTexto: 'Silla Llena 백업', atras: '이전', sigue: '다음', irHoy: '오늘로 가기',
    intro: [['우리 가게<br>예약 장부', '네일·미용실·바버샵 사장님이 손님 예약을 적는 앱이에요. 연습 손님을 받아 보세요. 네 번만 누르면 돼요.'], ['가게 이름이<br>어떻게 되세요?', '비워 두셔도 돼요.']], pregunta: '이번 주에 언제 돼요?', saltar: '건너뛰기', primera: '예약 적기', sinSrv: '시술 없음', vacia: '장부가 준비됐어요', vaciaSub: '손님이 예약을 부탁하면 여기를 누르세요. 날짜, 시간, 이름만 고르면 돼요.', deAyer: '어젯밤부터', cuandoViene: '언제 오세요?', letrero: '우리 가게 이름', privacidad: '개인정보처리방침',
    practicar: '연습 손님 받아 보기', alMio: '바로 내 가게 열기', guiaPide: (n, q) => `안녕하세요, ${n}인데요. 내일 4시에 ${q} 돼요?`, guiaMas: '맨 아래 ‘예약’을 누르세요', guiaDia: n => `내일이니까 ${n}일을 누르세요`, guiaHora: '비어 있네요. 4:00을 누르세요', guiaNombre: n => `‘${n}’ 손님을 누르세요`, guiaGuarda: '아래 버튼을 눌러 저장하세요', guiaCierra: 'X를 눌러 이 창을 닫으세요', guiaListo: '예약을 적었어요', guiaOtra: '언제 시간 비어 있어요?', guiaEspacios: '아래 ‘빈 시간 보내기’를 누르세요', guiaManda: '답장이 벌써 써져 있어요. WhatsApp을 누르세요. 연습이라 보내지지는 않아요', guiaDeja: '연습 그만하기',
    finTit: '이게 전부예요', finPasos: [['예약을 부탁하면', '예약, 시간, 이름 순서로 누르세요.'], ['언제 비었냐고 물으면', '빈 시간 보내기를 누르세요.'], ['하루를 시작할 때', '하루 화면에서 누가 몇 시에 오는지 보세요.']], finMas: '예시 더 둘러보기', finMio: '내 가게 열기',
    comida: '점심시간', diasNo: '쉬는 날', agregarDia: '날짜 추가', cerrarDia: '이날 하루 쉬기', reabrir: '다시 영업하기', cerradoOk: d => `${d} 휴무로 바꿨어요`, cerradoCon: (d, n) => `${d} 휴무로 바꿨어요. 이미 잡힌 예약이 ${n}건 있어요`, anticipo: '예약금', anticipoPh: '미리 받았다면', dejo: (a, r) => `예약금 ${a} 받음${r ? `, 남은 금액 ${r}` : ''}`, precios: '가격표 보내기', faltanPrecios: '시술 가격을 먼저 적어 주세요', ponEspera: '대기 명단에 넣기', enEspera: '대기 손님', esperaOk: n => `${n} 님을 대기 명단에 넣었어요`, espero: n => `${n} 님이 자리를 기다려요`, cualquierDia: '아무 날이나', soloDia: d => `${d}만`, quienLlena: '이 시간, 누구에게 연락할까요?', seLibero: h => `${h}에 자리가 났어요`, yaEscribio: '이미 연락했어요', sinQuien: '지금은 기다리는 손님도, 오실 때가 된 손님도 없어요.', alEstado: '상태에 올릴 문구', quitarEspera: '대기에서 빼기', hasta: q => `${q}까지 벌 수 있어요`,
    repetir: '반복', unaVez: '한 번만', cadaSem: n => n === 1 ? '매주' : `${n}주마다`, veces: '모두 몇 번', conCambio: '날짜나 시간이 달라요', sinCupo: '자리가 없어 건너뛰어요', apuntadas: n => `예약 ${n}건을 적었어요`, quitarSerie: n => `이 예약과 다음 ${n}건 삭제`, quitadas: n => `예약 ${n}건을 삭제했어요`,
    fotos: '시술 사진', tomarFoto: '사진 찍기', elegirFoto: '사진 고르기', fotoDe: d => `${d} 사진`, borrarFoto: '사진 삭제', fotoMal: '사진을 저장하지 못했어요.', fotosSub: '이 휴대폰에만 저장돼요. 찍기 전에 손님께 여쭤보세요.', laUltima: '지난번',
    llenados: '채운 빈 시간', llenoUno: n => n === 1 ? '빈 시간을 채웠어요. 이번 달 첫 번째예요' : `빈 시간을 채웠어요. 이번 달 ${n}번째예요`, noCabe: '그 시간에는 다른 예약이 있어요', sinGuardar: '예약이 저장되지 않았어요', seguir: '이어서 쓰기', fuentes: '출처와 라이선스',
    equipo: '함께 일하는 분', equipoSub: '두 분 이상이면 한 사람씩 칸이 나뉘어요.', agregarEq: '추가', atiende: '담당', cualquiera: '가능한 분',
    listoHoy: '오늘 예약 끝. ', citasT: '예약', pegarSub: '예약 여러 개를 한 번에 붙여 넣거나 적으세요.', pegarAqui: '한 줄에 예약 하나', pegarEj: '월요일\n9시 김서연 젤네일\n10시 반 최수민 발 케어\n화요일\n오후 3시 박지현', pegaHora: '시간이 빠졌어요', pegaNombre: '이름이 빠졌어요', pegaNada: '알아보지 못했어요. 이렇게 적어 주세요: 3시 박지현 젤네일', pegaYa: '이미 있는 예약이에요', pegaCon: n => `${n} 예약과 겹쳐요`, pegaOk: n => `예약 ${n}건 저장`, pegaPie: '저장하기 전에 여기서 먼저 확인할 수 있어요.', pasar: '쓰던 장부 옮기기', pasarSub: '옮겨 두면 오실 때가 된 손님을 알려 드려요.', haceCuanto: '마지막으로 언제 오셨나요?', semanas: n => n === 6 ? '6주 이상' : `${n}주 전`, pasaOk: '추가하고 계속', pasadas: n => `${n}명 추가했어요`, deContactos: '연락처에서 고르기',
    sinCitas: '예약이 없었어요', cual: '같은 이름의 손님이 여러 분이에요. 맞는 분을 눌러 주세요.', yaNoEsta: '이미 지워진 예약이에요.', quienAt: '직원 이름', solo: '하루만:', variosDias: '여러 날',
    apuntar: '예약', dia2: '하루', semanaV: '일주일', tocaHora: '먼저 위에서 시간을 누르세요', paraQuien: '어느 분이세요?', unToque: '이름을 누르면 바로 예약돼요.', frasePh: v => `이름, 또는: 김서연 목요일 3시 ${v}`, encima: '겹쳐서 예약하기', moverEncima: '그래도 여기로 옮기기', mover: '시간 변경', moverA: n => `${n} 님 시간 변경`, cancelo: '예약 취소', editar: '수정', ofrecer: '빈자리 연락하기', cancelada: n => `${n} 님 예약을 취소했어요`, ejemplo: '예시 먼저 보기', esEjemplo: '예시 가게예요', elMio: '내 장부 열기', datos: '정보', sinPrecioN: n => `가격 없는 예약 ${n}건`, cobrado: '지난 예약', porVenir: '남은 예약', nadaDia: '하루 종일 비어 있어요', masOpciones: '소요 시간, 메모, 반복', siguenEq: (n, c) => c ? `${n} 님은 새 예약을 받지 않아요. 잡혀 있던 ${c}건은 그대로 남아요` : `${n} 님을 뺐어요`, quedan: n => `그 요일에 예약이 ${n}건 남아 있어요`, otraPersona: '이름만 같은 다른 분이에요', sinCambio: '바꾼 내용이 저장되지 않았어요', mesTit: '달력',
    manana1: '내일', noEntendi: '날짜나 시간을 알아듣지 못했어요. 위에서 골라 주세요.', apuntarA: n => `${n} 님으로 예약`, encimaDe: n => `${n} 님 겹쳐서 예약`, esOtra: n => `‘${n}’은 다른 분이에요`, sinTel: '번호 없음', fueraDe: n => `영업시간 밖에 예약이 ${n}건 있어요`, horaMal: '닫는 시간은 여는 시간보다 늦어야 해요',
    srv: { gel: '젤네일', acrilico: '아크릴', retoque: '보수', mani: '손 케어', pedi: '발 케어', corte: '커트', tinte: '염색', secado: '드라이', trata: '클리닉', corteh: '커트', barba: '수염 정리', corteb: '커트, 수염 정리', ext: '속눈썹 연장', retoquep: '속눈썹 리터치', cejas: '눈썹 정리', lifting: '속눈썹 펌' },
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

/** En los mensajes en coreano la hora se escribe como se dice: 오후 2시 30분. */
const horaKo = h => `${h < 720 ? '오전' : '오후'} ${Math.floor(h / 60) % 12 || 12}시${h % 60 ? ` ${h % 60}분` : ''}`, dicha = (l, h) => l === 'ko' ? horaKo(h) : fHora(l, h);
/** "10:00, 2:30 y 4:00 pm": el am/pm se dice una sola vez por grupo. */
export function fHoras(l, hs) {
  const y = { es: ' y ', en: ' and ', ko: ', ' }[l], une = a => a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + y + a.at(-1);
  if (l === 'ko') return hs.map((h, i) => i && (h < 720) === (hs[i - 1] < 720) ? horaKo(h).slice(3) : horaKo(h)).join(', ');
  const am = hs.filter(h => h < 720), pm = hs.filter(h => h >= 720), g = (a, s) => a.map((h, i) => fHora(l, h).replace(/ [ap]m$/, i === a.length - 1 ? s : ''));
  return une([...g(am, ' am'), ...g(pm, ' pm')]);
}

/** Horas y ratos de un día, para mandar: «9:00 am y de 1:00 a 5:00 pm». */
export function fRatos(l, r) {
  if (r.every(q => !Array.isArray(q))) return fHoras(l, r);
  const de = ([a, z]) => l === 'ko' ? `${horaKo(a)}~${a < 720 === z < 720 ? horaKo(z).slice(3) : horaKo(z)}` : `${l === 'es' ? 'de ' : ''}${a < 720 === z < 720 ? fHora(l, a).slice(0, -3) : fHora(l, a)} ${l === 'es' ? 'a' : 'to'} ${fHora(l, z)}`;
  const p = r.map(q => Array.isArray(q) ? de(q) : l === 'ko' ? horaKo(q) : fHora(l, q)), y = { es: ' y ', en: ' and ', ko: ', ' }[l];
  return p.length < 2 ? p[0] : p.slice(0, -1).join(', ') + y + p.at(-1);
}

/* Mensajes */
const primero = n => { const p = n.split(' '); return /^(do[ñn]a|don|se[ñn]o|sra?\.?|srta\.?|ni[ñn]a)$/i.test(p[0]) && p[1] ? p[0] + ' ' + p[1] : p[0]; };
export const nomSrv = (s, c) => c.srv.map(i => servicio(s, i)?.n || '').filter(Boolean).join(' + ');
export const idiomaCli = (s, c) => c?.lang || s.cfg.msj || s.cfg.lang || 'es';
const cu = (t, u, tu, vos) => t === 'vos' ? vos : t === 'tu' ? tu : u;

export function mensaje(s, tipo, { cit, cli = cit && cliente(s, cit.cli), hoy, dias, dur, sigue = [] }, l = idiomaCli(s, cli)) {
  const t = s.cfg.tono, neg = s.cfg.negocio.trim(), n = cli ? primero(cli.n) : '';
  const bien = /[.!?]$/.test(neg) ? neg : neg + '.';
  const hola = { es: `Hola${n && ' ' + n}${neg ? `, ${cu(t, 'le', 'te', 'te')} saluda ${bien}` : '.'} `, en: `Hi${n && ' ' + n}${neg ? `, this is ${bien}` : '.'} `, ko: `${n ? n + ' 님, ' : ''}안녕하세요.${neg ? ` ${neg}입니다.` : ''} ` }[l];
  if (tipo === 'espacios') {
    const li = dias.map(([d, h]) => `${l === 'es' ? May(fLarga(l, d)) : fLarga(l, d)}: ${fRatos(l, h)}`).join('\n');
    return { es: `Tengo estos espacios:\n${li}\n¿Cuál ${cu(t, 'le', 'te', 'te')} aparto?`, en: `Here’s what I have open:\n${li}\nWhich one works for you?`, ko: `예약 가능한 시간 보내 드려요.\n${li}\n언제가 편하세요?` }[l];
  }
  const mon = v => fMon((PAISES[s.cfg.pais] || PAISES.GT)[0], v);
  if (tipo === 'precios') {
    const li = s.srv.filter(q => !q.off && q.q).map(q => `${q.n}: ${mon(q.q)}`).join('\n');
    return { es: `Estos son mis precios:\n${li}\n¿Quiere que ${cu(t, 'le', 'te', 'te')} aparte una cita?`.replace('¿Quiere', cu(t, '¿Quiere', '¿Quieres', '¿Querés')), en: `Here are my prices:\n${li}\nWant me to book you in?`, ko: `가격 안내드려요.\n${li}\n예약 잡아 드릴까요?` }[l];
  }
  if (tipo === 'toca') {
    const alas = h => `a la${h % 720 >= 60 && h % 720 < 120 ? '' : 's'} `;
    const dd = (dias || []).map(([d, [h]]) => fLarga(l, d) + ({ es: ' ' + alas(h), en: ' at ', ko: ' ' })[l] + dicha(l, h));
    const sem = Math.max(1, Math.round(entre(cit.d, hoy) / 7));
    return {
      es: `${hola}${sem === 1 ? 'Ya va 1 semana' : `Ya van ${sem} semanas`} desde ${cu(t, 'su', 'tu', 'tu')} última cita.${dd.length ? ` Tengo espacio el ${dd.join(' o el ')}.` : ''} ¿${cu(t, 'Le', 'Te', 'Te')} aparto ${dd.length > 1 ? 'uno' : 'un espacio'}?`,
      en: `${hola}It’s been ${sem} week${sem === 1 ? '' : 's'} since your last visit.${dd.length ? ` I have openings on ${dd.join(', or ')}.` : ''} Want me to save you a spot?`,
      ko: `${hola}지난번에 오신 지 ${sem}주 됐어요.${dd.length ? ` ${dd.join(' 또는 ')}에 자리가 있어요.` : ''} 예약 잡아 드릴까요?`,
    }[l];
  }
  if (tipo === 'libre' || tipo === 'estado') {
    const h = cit.h % 720 >= 60 && cit.h % 720 < 120 ? 'a la ' : 'a las ', cd = entre(hoy, cit.d), dia = { es: cd === 0 ? 'hoy' : cd === 1 ? 'mañana' : 'el ' + fLarga(l, cit.d), en: cd === 0 ? 'today' : cd === 1 ? 'tomorrow' : 'on ' + fLarga(l, cit.d), ko: cd === 0 ? '오늘' : cd === 1 ? '내일' : fLarga(l, cit.d) }[l];
    if (tipo === 'estado') return { es: `Tengo un espacio ${dia} ${h}${dicha(l, cit.h)}. ¿Quién lo quiere?`, en: `I have a spot open ${dia} at ${dicha(l, cit.h)}. Who wants it?`, ko: `${dia} ${dicha(l, cit.h)}에 자리가 났어요. 오실 분 계세요?` }[l];
    return { es: `${hola}Tengo un espacio ${dia} ${h}${dicha(l, cit.h)}. ¿${cu(t, 'Se', 'Te', 'Te')} lo aparto?`, en: `${hola}I have a spot open ${dia} at ${dicha(l, cit.h)}. Want it?`, ko: `${hola}${dia} ${dicha(l, cit.h)}에 자리가 났어요. 잡아 드릴까요?` }[l];
  }
  const dif = entre(hoy, cit.d), sv = nomSrv(s, cit), hh = dicha(l, cit.h), una = cit.h % 720 >= 60 && cit.h % 720 < 120;
  const cuando = { es: `${dif === 0 ? 'hoy' : dif === 1 ? 'mañana ' + fLarga(l, cit.d) : 'el ' + fLarga(l, cit.d)} a la${una ? '' : 's'} ${hh}`, en: `${dif === 0 ? 'today' : dif === 1 ? 'tomorrow, ' + fLarga(l, cit.d) + ',' : 'on ' + fLarga(l, cit.d)} at ${hh}`, ko: `${dif === 0 ? '오늘' : dif === 1 ? '내일(' + fLarga(l, cit.d) + ')' : fLarga(l, cit.d)} ${hh}` }[l];
  const de = sv && { es: ` (${sv})`, en: ` (${sv})`, ko: ` ${sv}` }[l];
  if (tipo === 'recordar') return {
    es: `${hola}${cu(t, 'Le', 'Te', 'Te')} recuerdo ${cu(t, 'su', 'tu', 'tu')} cita ${cuando.replace(/^mañana/, 'de mañana').replace(/^hoy/, 'de hoy').replace(/^el /, 'del ')}${de}. ¿Me ${cu(t, 'confirma', 'confirmas', 'confirmás')} si ${cu(t, 'viene', 'vienes', 'venís')}?`,
    en: `${hola}Just a reminder about your appointment ${cuando}${de}. Can you let me know you’ll make it?`,
    ko: `${hola}${cuando}${de} 예약 안내드려요. 오실 수 있는지 답장 부탁드려요.`,
  }[l];
  const cambio = tipo === 'cambio', ant = cit.ant ? { es: ` Ya recibí ${cu(t, 'su', 'tu', 'tu')} anticipo de ${mon(cit.ant)}.`, en: ` I got your ${mon(cit.ant)} deposit.`, ko: ` 예약금 ${mon(cit.ant)} 잘 받았습니다.` }[l] : '';
  const otras = sigue.length ? ({ es: '\nTambién ' + cu(t, 'le', 'te', 'te') + ' aparté:\n', en: '\nI also saved you:\n', ko: '\n다음 예약도 잡아 두었어요.\n' })[l] + sigue.map(c => `${l === 'es' ? May(fLarga(l, c.d)) : fLarga(l, c.d)}, ${dicha(l, c.h)}`).join('\n') : '';
  return {
    es: `${hola}${cu(t, 'Su', 'Tu', 'Tu')} cita ${cambio ? 'cambió para' : 'quedó para'} ${cuando}${de}.${ant} ¡${cu(t, 'Le', 'Te', 'Te')} espero!${otras}`,
    en: `${hola}${cambio ? 'Your appointment is now ' + cuando : 'You’re all set for ' + cuando.replace(/^on /, '')}${de}.${ant} See you then!${otras}`,
    ko: `${hola}${cuando}${de} 예약${cambio ? '으로 변경됐어요' : '이 확정됐어요'}.${ant} 그때 뵐게요!${otras}`,
  }[l];
}
