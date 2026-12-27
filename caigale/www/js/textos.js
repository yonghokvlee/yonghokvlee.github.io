/* Cada texto está escrito aparte en cada idioma, no traducido palabra por palabra.
   Orden: español (Guatemala, de usted), inglés, coreano. */
(function (raiz) {
  'use strict';
  var T = {
    licencias: ['Licencias', 'Licenses', '라이선스'],
    g_otrap: ['Responder por otra persona', 'Reply for someone else', '다른 사람 대신 답하기'],
    r_vieja: ['Ya tiene una respuesta más nueva de esa persona', 'You already have a newer reply from this person', '이 손님의 더 최근 답장이 이미 있어요'],
    r_mala: ['La respuesta llegó incompleta. Pida que se la manden otra vez.', 'That reply is incomplete. Ask them to send it again.', '답장이 온전하지 않아요. 다시 보내 달라고 해 주세요.'],
    antes_mal: ['Debe ser antes de la fiesta', 'Must be before the party', '파티 날짜보다 빨라야 해요'],
    tel_falta: ['Escriba su número', 'Add your number', '번호를 적어 주세요'],
    ya_lista: ['Ya estaba en la lista: {x}', 'Already on the list: {x}', '이미 명단에 있어요: {x}'],
    lista_mas: ['Agregar invitados', 'Add guests', '손님 추가'],
    a_cambio: ['Avisar del cambio', 'Tell guests about the change', '바뀐 일정 알리기'],
    fc: ['faltan {n} cosas', '{n} things missing', '빠진 것 {n}개'],
    fc1: ['falta 1 cosa', '1 thing missing', '빠진 것 1개'],
    fr: ['{n} sin responder', '{n} without a reply', '미응답 {n}명'],
    fr1: ['1 sin responder', '1 without a reply', '미응답 1명'],
    fv: ['{n} por reconfirmar', '{n} to reconfirm', '재확인 {n}명'],
    fv1: ['1 por reconfirmar', '1 to reconfirm', '재확인 1명'],
    pendiente: ['Pendiente', 'Still open', '남은 일'],
    reconf: ['falta reconfirmar', 'needs to reconfirm', '다시 확인 필요'],
    cuantos_son: ['Revise cuántos son', 'Check how many', '몇 명인지 확인해 주세요'],
    no_entendi: ['No entendí si vienen', 'Couldn’t tell if they’re coming', '오는지 알 수 없었어요'],
    dudosos: ['Confirme estas primero', 'Check these first', '먼저 확인해 주세요'],
    d_dino: ['Dinosaurio', 'Dinosaur', '공룡'],
    d_futbol: ['Fútbol', 'Soccer', '축구'],
    d_trigo: ['Cáliz', 'Chalice', '성배'],
    msg2: ['Toque aquí para confirmar otra vez:', 'Tap here to confirm again:', '여기를 눌러 다시 답해 주세요:'],
    msg_cambio: ['Hubo un cambio. Ahora es así:', 'The details have changed:', '일정이 바뀌었어요. 다시 확인해 주세요.'],
    traer_n2: ['El + es para que varias personas traigan lo mismo. Si necesita 10 sillas, escriba “10 sillas” abajo.', 'Use + if several people can bring the same thing. If you need 10 chairs, write “10 chairs” below.', '+는 여러 사람이 같은 것을 가져올 때 누르세요. 의자 10개가 필요하면 아래에 “의자 10개”라고 적어 주세요.'],
    lema: ['Mande la invitación por WhatsApp y sepa cuántos llegan', 'Invite on WhatsApp and know how many are coming', 'WhatsApp으로 초대하고 누가 오는지 한눈에 보세요'],
    empezar: ['Hacer mi invitación', 'Make my invitation', '초대장 만들기'],
    gratis: ['Gratis. Sus invitados no instalan nada.', 'Free. Your guests don’t install anything.', '무료예요. 손님은 아무것도 설치하지 않아요.'],
    ej_vienen: ['vienen', 'coming', '참석'],
    mis: ['Mis fiestas', 'My parties', '내 파티'],
    nueva: ['Nueva invitación', 'New invitation', '새 초대장'],
    pasadas: ['Ya pasaron', 'Past', '지난 파티'],
    que: ['¿Qué van a celebrar?', 'What’s the occasion?', '어떤 자리인가요?'],
    t_cumple: ['Cumpleaños', 'Birthday', '생일'], t_xv: ['XV años', 'Quinceañera', '열다섯 살 잔치'], t_bautizo: ['Bautizo', 'Baptism', '세례식'], t_comunion: ['Primera comunión', 'First communion', '첫영성체'],
    t_baby: ['Baby shower', 'Baby shower', '베이비 샤워'], t_boda: ['Boda', 'Wedding', '결혼식'], t_comida: ['Comida o churrasco', 'Cookout or dinner', '식사 모임'], t_otra: ['Otra fiesta', 'Another party', '다른 파티'],
    f_cumple: ['Acompáñenos al cumpleaños de', 'Come celebrate', '생일 파티에 초대합니다'], f_xv: ['Acompáñenos a mis', 'Please join me for my', '열다섯 살 잔치에 초대합니다'], f_bautizo: ['Acompáñenos al bautizo de', 'Join us for the baptism of', '세례식에 초대합니다'],
    f_comunion: ['Acompáñenos a la primera comunión de', 'Join us for the first communion of', '첫영성체에 초대합니다'], f_baby: ['Baby shower de', 'Baby shower for', '아기를 함께 기다려요'], f_boda: ['¡Nos casamos!', 'We’re getting married', '저희 결혼합니다'],
    f_comida: ['Lo invitamos a', 'Join us for', '같이 밥 먹어요'], f_otra: ['Lo esperamos', 'You’re invited', '초대합니다'],
    cumple_n: ['cumple {n}', 'turns {n}', '{n}번째 생일'],
    ej_cumple: ['Sofía', 'Sofia', '소피아'], ej_xv: ['Valeria', 'Valeria', '발레리아'], ej_bautizo: ['Mateo José', 'Matthew', '마테오'], ej_comunion: ['Daniela', 'Daniela', '다니엘라'], ej_baby: ['Lucía y Diego', 'Lucy & Diego', '루시아와 디에고'], ej_boda: ['Ana y Luis', 'Ana & Luis', '아나와 루이스'], ej_comida: ['Churrasco', 'Cookout', '바비큐'], ej_otra: ['Fin de año', 'New Year’s Eve', '송년회'],
    ej_lugar: ['Salón Las Orquídeas, zona 11', 'Our place, 12 Oak Street', '우리 집 마당'],
    l_nombre: ['¿Quién cumple años?', 'Whose birthday is it?', '누구 생일인가요?'], l_festejado: ['¿Cómo se llama?', 'What’s the name?', '이름이 어떻게 되나요?'], l_baby: ['¿De quién es?', 'Who is it for?', '누구를 위한 자리인가요?'], l_boda: ['¿Quiénes se casan?', 'Who’s getting married?', '누가 결혼하나요?'], l_comida: ['¿Qué van a hacer?', 'What are you hosting?', '어떤 모임인가요?'],
    l_edad: ['Años', 'Age', '나이'], opcional: ['opcional', 'optional', '선택'],
    l_dia: ['Día', 'Date', '날짜'], l_hora: ['Hora', 'Time', '시간'], l_lugar: ['Lugar', 'Place', '장소'],
    diseno: ['Diseño', 'Design', '디자인'], color: ['Color', 'Color', '색'],
    d_numero: ['Número', 'Number', '숫자'], d_picado: ['Papel picado', 'Paper banners', '종이 깃발'], d_serpentina: ['Serpentina', 'Streamers', '리본'], d_disco: ['Baile', 'Dance', '댄스'], d_mantel: ['Mantel', 'Tablecloth', '식탁'], d_rosas: ['Rosas', 'Roses', '장미'], d_agua: ['Agua', 'Water', '물결'], d_tendedero: ['Ropita', 'Baby clothes', '아기 옷'], d_foto: ['Su foto', 'Your photo', '내 사진'],
    pon_foto: ['Elegir foto', 'Choose photo', '사진 고르기'], cambia_foto: ['Cambiar foto', 'Change photo', '사진 바꾸기'], foto_sube: ['Subir', 'Up', '위로'], foto_baja: ['Bajar', 'Down', '아래로'],
    foto_nota: ['La foto va en la imagen que usted manda. Quien abra el enlace verá este diseño sin la foto.', 'The photo goes in the image you send. People who open the link see this design without it.', '사진은 보내는 이미지에만 들어가요. 링크를 열면 사진 없는 디자인이 보여요.'],
    mas_det: ['Agregar más detalles', 'Add more details', '자세한 안내 더하기'], l_frase: ['Frase de arriba', 'Opening line', '맨 위 문구'], l_nota: ['Nota para los invitados', 'Note for guests', '손님에게 남길 말'], ej_nota: ['Traiga traje de baño', 'Bring a swimsuit', '수영복을 가져오세요'], l_antes: ['Responder antes del', 'Reply by', '이날까지 답해 주세요'], l_mapa: ['Enlace del mapa', 'Map link', '지도 링크'], l_idioma: ['Idioma de la invitación', 'Invitation language', '초대장 언어'],
    seguir: ['Seguir', 'Continue', '다음'], guardar: ['Guardar', 'Save', '저장'], cancelar: ['Cancelar', 'Cancel', '취소'], listo: ['Listo', 'Done', '완료'],
    falta_nombre: ['Escriba el nombre', 'Add a name', '이름을 적어 주세요'], falta_dia: ['Elija el día', 'Pick a date', '날짜를 골라 주세요'], falta_hora: ['Elija la hora', 'Pick a time', '시간을 골라 주세요'], falta_lugar: ['Escriba el lugar', 'Add a place', '장소를 적어 주세요'], dia_paso: ['Ese día ya pasó', 'That date has passed', '이미 지난 날짜예요'], mapa_mal: ['El enlace debe empezar con https://', 'The link must start with https://', '링크는 https://로 시작해야 해요'],
    traer: ['¿Quiere que traigan algo?', 'Should guests bring anything?', '손님이 가져올 것이 있나요?'], traer_n: ['Cada quien escoge al responder, y usted ve qué falta.', 'Guests pick when they reply, and you see what’s missing.', '손님이 답할 때 고르고, 아직 없는 것은 여기서 확인할 수 있어요.'],
    nada: ['No, yo pongo todo', 'No, I’ve got everything', '아니요, 제가 다 준비해요'], si_traer: ['Pedir estas cosas', 'Ask for these', '이대로 부탁하기'], otra_cosa: ['Otra cosa', 'Something else', '다른 것'], agregar: ['Agregar', 'Add', '추가'], cuantos_1: ['persona', 'person', '명'], cuantos: ['personas', 'people', '명'],
    mandar: ['Mandar invitación', 'Send invitation', '초대장 보내기'], a_donde: ['¿A qué WhatsApp le responden?', 'Which WhatsApp gets the replies?', '답장은 어느 WhatsApp으로 받을까요?'],
    tel_nota: ['Solo lo ven las personas que reciban la invitación.', 'Only people who get the invitation can see it.', '초대장을 받은 사람만 볼 수 있어요.'], tel_mal: ['Revise el número, faltan o sobran dígitos', 'Check the number, it doesn’t look complete', '번호 자릿수를 확인해 주세요'], pais: ['País', 'Country', '국가'],
    por_wa: ['Mandar por WhatsApp', 'Send on WhatsApp', 'WhatsApp으로 보내기'], bajar: ['Guardar imagen', 'Save image', '이미지 저장'], copiar_t: ['Copiar texto', 'Copy text', '문구 복사'], copiado: ['Copiado. Péguelo en su grupo de WhatsApp.', 'Copied. Paste it into your WhatsApp group.', '복사했어요. WhatsApp 단체방에 붙여 넣으세요.'], no_copia: ['No se pudo copiar. Mantenga el dedo sobre el texto.', 'Couldn’t copy. Press and hold the text.', '복사하지 못했어요. 글을 길게 눌러 주세요.'],
    asi: ['Así llega', 'This is what arrives', '이렇게 도착해요'], ver_inv: ['Ver como invitado', 'Preview as guest', '손님 화면 보기'],
    msg: ['Toque aquí para decirnos si viene:', 'Tap here to tell us if you’re coming:', '오실 수 있는지 여기를 눌러 알려 주세요:'],
    viene1: ['Viene', 'Coming', '참석'], nopuede1: ['No puede', 'Can’t make it', '불참'],
    vienen: ['Vienen', 'Coming', '참석'], talvez: ['Tal vez', 'Maybe', '미정'], nopueden: ['No pueden', 'Can’t make it', '불참'], sinresp: ['Sin responder', 'No reply yet', '미응답'],
    personas_1: ['persona viene', 'person coming', '참석'], personas: ['personas vienen', 'people coming', '참석'],
    adultos: ['{n} adultos', '{n} adults', '어른 {n}명'], adulto: ['1 adulto', '1 adult', '어른 1명'], ninos: ['{n} niños', '{n} kids', '아이 {n}명'], nino: ['1 niño', '1 kid', '아이 1명'], y_tal: ['y {n} tal vez', 'plus {n} maybe', '미정 {n}명'],
    faltan_d: ['faltan {n} días', '{n} days to go', '{n}일 남았어요'], manana: ['es mañana', 'it’s tomorrow', '내일이에요'], hoy: ['es hoy', 'it’s today', '오늘이에요'], paso: ['ya pasó', 'it’s over', '지났어요'],
    ag_resp: ['Anotar respuestas', 'Add replies', '답장 추가'], anotar: ['Anotar', 'Add', '적기'],
    vacio_t: ['Todavía no hay respuestas', 'No replies yet', '아직 답이 없어요'], vacio: ['Cuando le contesten por WhatsApp, toque el enlace azul de ese mensaje. Así se anota solo.', 'When someone replies on WhatsApp, tap the blue link in their message. That adds them here.', '손님이 WhatsApp으로 답하면 그 메시지의 파란 링크를 누르세요. 그러면 여기에 적혀요.'], vacio_2: ['¿Le contestaron sin enlace? Copie los mensajes y péguelos en “Anotar respuestas”.', 'Got replies without a link? Copy the messages and paste them in “Add replies”.', '링크 없이 답했다면 메시지를 복사해 “답장 추가”에 붙여 넣으세요.'],
    pegar_t: ['Anotar respuestas', 'Add replies', '답장 추가'], pegar_n: ['En WhatsApp, mantenga el dedo en un mensaje, marque los demás y toque copiar. Los que tengan enlace y los escritos a mano sirven igual.', 'In WhatsApp, press and hold a message, select the others and tap copy. Replies with a link and hand-typed ones both work.', 'WhatsApp에서 메시지를 길게 누르고 나머지도 골라 복사하세요. 링크가 있는 답도, 직접 쓴 답도 읽어요.'],
    ej_pegar: ['Ana: Sí vamos, somos 4\nTía Rosa: No puedo, qué lástima', 'Ana: Yes, 4 of us\nAunt Rose: Sorry, can’t make it', '아나: 갈게요, 4명\n로사 이모: 못 가요, 미안해요'], leer: ['Leer respuestas', 'Read replies', '답장 읽기'], uno: ['Anotar a una persona', 'Add one person', '한 사람씩 추가'], lista_n: ['Hacer lista de invitados', 'Make a guest list', '손님 명단 만들기'], lista_n2: ['Un nombre por línea. Así sabe quién no ha contestado.', 'One name per line, so you can see who hasn’t replied.', '한 줄에 한 명씩. 누가 답을 안 했는지 알 수 있어요.'],
    nada_leido: ['No encontré quién viene en ese texto. Escríbalo así: Ana: vamos 4', 'I couldn’t tell who’s coming from that. Write it like this: Ana: 4 of us', '누가 오는지 찾지 못했어요. 이렇게 적어 보세요. 아나: 4명 가요'], encontre: ['Revise antes de anotar', 'Check before adding', '추가하기 전에 확인하세요'], sin_nombre: ['¿Quién es?', 'Who is this?', '누구인가요?'], anotar_n: ['Anotar {n}', 'Add {n} replies', '답장 {n}개 추가'], ya_esta: ['Cambia la respuesta anterior', 'Replaces an earlier reply', '이전 답을 바꿔요'], otra_fiesta: ['Esta respuesta es de otra fiesta que no está en este teléfono.', 'This reply is for a party that isn’t on this phone.', '이 폰에 없는 파티의 답이에요.'],
    anotado: ['{n} quedó en la lista', '{n} is on the list', '{n} 님을 명단에 추가했어요'], anotados: ['{n} respuestas anotadas', '{n} replies added', '답장 {n}개를 추가했어요'],
    nombre: ['Nombre', 'Name', '이름'], trae: ['trae {x}', 'bringing {x}', '{x} 가져와요'], que_trae: ['¿Qué trae?', 'Bringing', '가져올 것'], quitar: ['Quitar de la lista', 'Remove from list', '명단에서 빼기'], nota_i: ['Mensaje', 'Message', '남긴 말'],
    traen: ['Lo que traen', 'What they’re bringing', '가져오는 것'], falta: ['Falta', 'Still needed', '아직 없어요'], falta_n: ['Faltan {n}', '{n} still needed', '{n}명 더 필요해요'], sobra: ['Lo traen {n} personas', '{n} people are bringing it', '{n}명이 가져와요'],
    aviso: ['Avisar al grupo', 'Update the group', '단체방에 알리기'], recordar: ['Recordar a quienes no contestan', 'Nudge those who haven’t replied', '답 없는 분께 다시 묻기'],
    a_lista: ['Quién viene y qué trae', 'Who’s coming and what they bring', '누가 오고 무엇을 가져오나'], a_falta: ['Lo que falta traer', 'What’s still needed', '아직 필요한 것'], a_dia: ['Recordatorio de la fiesta', 'Party reminder', '파티 다시 알리기'],
    m_lista: ['Ya confirmaron {n}:', '{n} confirmed so far:', '지금까지 {n}명이 와요:'], m_falta: ['Todavía nos falta que alguien traiga:', 'We still need someone to bring:', '아직 가져올 분이 필요해요:'], m_record: ['Nos falta saber si vienen: {x}. ¿Nos confirman aquí?', 'We haven’t heard from {x}. Can you let us know here?', '{x} 님, 오실 수 있는지 여기서 알려 주세요.'], m_dia: ['¡Los esperamos! {c}, en {l}.', 'See you there! {c}, at {l}.', '곧 만나요! {c}, {l}.'], m_resp: ['Respondan aquí:', 'Reply here:', '여기서 답해 주세요:'],
    editar: ['Editar invitación', 'Edit invitation', '초대장 고치기'], borrar: ['Borrar esta fiesta', 'Delete this party', '이 파티 지우기'], borrar_s: ['¿Borrar la invitación y todas las respuestas? No se puede deshacer.', 'Delete the invitation and every reply? This can’t be undone.', '초대장과 받은 답을 모두 지울까요? 되돌릴 수 없어요.'], borrar_si: ['Sí, borrar', 'Yes, delete', '네, 지워요'],
    reenviar: ['Cambiaron los datos de la fiesta. Mande otra vez la invitación para que todos confirmen.', 'The party details changed. Send the invitation again so everyone can reconfirm.', '파티 정보가 바뀌었어요. 초대장을 다시 보내서 모두 확인하게 해 주세요.'],
    no_guarda: ['Este teléfono no dejó guardar. Libere espacio e intente otra vez.', 'This phone couldn’t save. Free some space and try again.', '이 폰에 저장하지 못했어요. 공간을 비우고 다시 해 주세요.'], foto_mal: ['No se pudo abrir esa foto. Pruebe con otra.', 'Couldn’t open that photo. Try another.', '사진을 열지 못했어요. 다른 사진으로 해 보세요.'],
    deshacer: ['Deshacer', 'Undo', '되돌리기'], quitado: ['{x} ya no está en la lista', '{x} was removed', '{x} 님을 명단에서 뺐어요'], quitada: ['Mensaje quitado', 'Message removed', '메시지를 뺐어요'], guardado: ['Guardado', 'Saved', '저장했어요'],
    sin_det: ['{n} sin decir si son niños', '{n} not split into adults and kids', '어른·아이 구분 없음 {n}명'], hora_paso: ['Esa hora ya pasó', 'That time has passed', '이미 지난 시간이에요'], nadie: ['Nadie con ese nombre en la lista', 'No one by that name on the list', '그 이름은 명단에 없어요'],
    preg: ['Solo preguntaron, no se anotan:', 'Just questions, not added:', '질문만 있어서 적지 않아요:'], mant: ['Mantenga el dedo sobre la imagen para guardarla.', 'Press and hold the image to save it.', '그림을 길게 누르면 저장할 수 있어요.'], cosas_ed: ['Qué traen los invitados', 'What guests bring', '손님이 가져올 것'],
    cambios: ['¿Guardar los cambios?', 'Save your changes?', '바꾼 내용을 저장할까요?'], cambios_no: ['Salir sin guardar', 'Leave without saving', '저장하지 않고 나가기'], reconf_ya: ['Marcar que ya reconfirmó', 'Mark as reconfirmed', '다시 확인한 것으로 표시'], mismo_n: ['Ya hay alguien con ese nombre. Toque Guardar otra vez si es otra persona.', 'There’s already someone with that name. Tap Save again if it’s a different person.', '같은 이름이 이미 있어요. 다른 사람이면 저장을 한 번 더 누르세요.'],
    lo_trae1: ['con 1 persona basta', '1 person is enough', '1명이면 돼요'], lo_trae: ['entre {n} personas', '{n} people', '{n}명이 가져와요'], ej_cosa: ['Otra cosa, como 10 sillas', 'Something else, like 10 chairs', '다른 것 (예: 의자 10개)'], raro: ['Ponga cuántos son', 'Enter how many', '몇 명인지 적어 주세요'], era: ['antes: {x}', 'before: {x}', '전에는 {x}'], sinc: ['No dijo cuántos; se quedan los que ya había.', 'Didn’t say how many, so the earlier number stays.', '인원을 말하지 않아 전에 적은 수를 그대로 둬요.'],
    en_total: ['En total', 'Total', '모두'], son_ninos: ['De ellos, niños', 'Of those, kids', '그중 아이'], si_son: ['Sí, son {n}', 'Yes, {n}', '네, {n}명이에요'], marque: ['Marque la casilla de quien quiera anotar', 'Tick the people you want to add', '적을 사람을 표시해 주세요'],
    es_q: ['Es {x}, de su lista.', 'This is {x} from your list.', '명단의 {x} 님이에요.'], no_es: ['No, es otra persona', 'No, someone else', '아니요, 다른 사람'], no_anot: ['{x} no quedó en la lista', '{x} wasn’t added', '{x} 님은 명단에 안 적었어요'], agregados: ['{n} personas agregadas, falta que respondan', '{n} people added, no reply yet', '{n}명을 답 없음에 적었어요'], agregado1: ['1 persona agregada, falta que responda', '1 person added, no reply yet', '1명을 답 없음에 적었어요'], ponga_n: ['Escriba al menos un nombre', 'Write at least one name', '이름을 하나 이상 적어 주세요'],
    c_dia: ['el día', 'the date', '날짜'], c_hora: ['la hora', 'the time', '시간'], c_lugar: ['el lugar', 'the place', '장소'], cambio1: ['Cambió {x}. Ahora es así:', '{x} changed. Here are the new details:', '{x}이 바뀌었어요. 이렇게 해요:'], cambio2: ['Cambiaron {x}. Ahora es así:', '{x} changed. Here are the new details:', '{x}이 바뀌었어요. 이렇게 해요:'], g_cambio: ['La fiesta cambió después de su respuesta. Vea los datos nuevos y conteste otra vez.', 'The party changed after you replied. Check the new details and answer again.', '답하신 뒤에 일정이 바뀌었어요. 새 내용을 보고 다시 답해 주세요.'],
    claras: ['Claras', 'Clear replies', '분명한 답'], ya_leidas: ['{n} ya estaban anotadas y no se tocaron.', '{n} were already added and left as they were.', '{n}개는 이미 적은 답이라 그대로 두었어요.'], todas_ya: ['Esos mensajes ya estaban anotados.', 'Those messages were already added.', '이미 모두 적은 메시지예요.'],
    misma: ['¿Es alguien que ya está en la lista?', 'Is this someone already on the list?', '이미 명단에 있는 분인가요?'], misma_si: ['Sí, es la misma', 'Yes, same person', '네, 같은 사람'], misma_no: ['No, es otra persona', 'No, someone else', '아니요, 다른 사람'], descarta: ['Quitar', 'Dismiss', '빼기'], y_quedan: ['Lo que no marque queda guardado en “Por revisar”.', 'Anything left unticked is kept in “To review”.', '표시하지 않은 답은 “확인할 답”에 남아요.'],
    corregida: ['Usted ya la había corregido', 'You had already edited this one', '직접 고친 적이 있는 답이에요'], por_rev: ['Por revisar', 'To review', '확인할 답'], fp: ['{n} respuestas por revisar', '{n} replies to review', '확인할 답 {n}개'], fp1: ['1 respuesta por revisar', '1 reply to review', '확인할 답 1개'],
    reconf_n: ['{n} de {m} ya reconfirmaron', '{n} of {m} have reconfirmed', '{m}명 중 {n}명이 다시 확인했어요'], m_lista2: ['Ya reconfirmaron {n}:', '{n} have reconfirmed:', '다시 확인한 분 {n}명:'], a_lista2: ['Quiénes ya reconfirmaron', 'Who has reconfirmed', '다시 확인한 사람'],
    busca: ['Buscar un nombre', 'Find a name', '이름 찾기'], llego: ['Ya llegó {x}', '{x} has arrived', '{x} 님 도착'], llegaron: ['Ya llegaron {n} de {m}', '{n} of {m} are here', '{m}명 중 {n}명 도착'], llegada: ['Toque el círculo cuando vayan llegando.', 'Tap the circle as people arrive.', '도착하면 동그라미를 누르세요.'],
    l_misa: ['Misa: hora e iglesia', 'Mass: time and church', '미사 시간과 성당'], ej_misa: ['3:00 p. m., Iglesia La Merced', '3 PM, St. Mary’s', '오후 3시, 명동성당'], l_ropa: ['Vestimenta', 'Dress code', '복장'], ej_ropa: ['Formal', 'Formal', '정장'], misa: ['Misa', 'Mass', '미사'], l_hora2: ['Hora de la fiesta', 'Party time', '파티 시간'], l_lugar2: ['Lugar de la fiesta', 'Party place', '파티 장소'], ej_nota2: ['Hay parqueo en el salón', 'Parking on site', '주차할 수 있어요'],
    r_si_s: ['¡Sí vamos! Somos {n}.', 'We’ll be there! {n} of us.', '갈게요! 모두 {n}명이에요.'],
    /* Invitado */
    g_viene: ['¿Viene?', 'Are you coming?', '오실 수 있나요?'], g_si: ['Sí voy', 'I’ll be there', '갈게요'], g_tal: ['Tal vez', 'Maybe', '아직 몰라요'], g_no: ['No puedo', 'Can’t make it', '못 가요'],
    g_nombre: ['Su nombre', 'Your name', '이름'], g_adultos: ['Adultos', 'Adults', '어른'], g_ninos: ['Niños', 'Kids', '아이'], g_trae: ['¿Puede traer algo?', 'Can you bring something?', '가져올 수 있는 것이 있나요?'], g_trae_n: ['Escoja lo que guste, o nada.', 'Pick anything, or nothing.', '원하는 만큼 고르세요. 안 골라도 돼요.'], g_otra: ['Otra cosa que lleva', 'Something else', '다른 것'], g_msg: ['Mensaje', 'Message', '남길 말'],
    g_enviar: ['Responder por WhatsApp', 'Reply on WhatsApp', 'WhatsApp으로 답하기'], g_enviar_n: ['Se abre WhatsApp con su respuesta escrita. Solo toque enviar.', 'WhatsApp opens with your reply written. Just tap send.', 'WhatsApp이 열리고 답이 적혀 있어요. 보내기만 누르세요.'], g_falta: ['Escriba su nombre', 'Add your name', '이름을 적어 주세요'],
    g_listo: ['Ya casi: toque enviar en WhatsApp', 'Almost done: tap send in WhatsApp', '거의 다 됐어요. WhatsApp에서 보내기를 누르세요'], g_otravez: ['Abrir WhatsApp otra vez', 'Open WhatsApp again', 'WhatsApp 다시 열기'], g_cambiar: ['Cambiar mi respuesta', 'Change my reply', '답 바꾸기'],
    g_cal: ['Guardar en calendario', 'Add to calendar', '달력에 넣기'], g_llegar: ['Cómo llegar', 'Directions', '길 찾기'], g_antes: ['Por favor responda antes del {d}', 'Please reply by {d}', '{d}까지 답해 주세요'], g_mala: ['Este enlace llegó incompleto. Pida que le manden otra vez la invitación.', 'This link is incomplete. Ask them to send the invitation again.', '링크가 온전하지 않아요. 초대장을 다시 보내 달라고 해 주세요.'], g_priv: ['Su respuesta va directo al WhatsApp de quien invita. Esta página no la guarda en internet.', 'Your reply goes straight to the host’s WhatsApp. This page doesn’t store it online.', '답은 초대한 사람의 WhatsApp으로 바로 가요. 이 페이지는 인터넷에 저장하지 않아요.'],
    r_si: ['¡Sí voy!', 'I’ll be there!', '갈게요!'], r_si_n: ['¡Sí vamos! Somos {n}: {d}.', 'We’ll be there! {n} of us: {d}.', '갈게요! 모두 {n}명이에요 ({d}).'], r_tal: ['Tal vez llegue, le confirmo.', 'I might make it, I’ll confirm.', '아직 잘 모르겠어요. 다시 알려 드릴게요.'], r_no: ['No voy a poder llegar. ¡Que la pasen muy bien!', 'I can’t make it. Have a great time!', '못 갈 것 같아요. 즐거운 시간 보내세요!'], r_llevo: ['Llevo: {x}', 'Bringing: {x}', '가져갈 것: {x}'], r_link: ['(Toque aquí para anotarme en su lista)', '(Tap here to add me to your list)', '(여기를 누르면 명단에 추가돼요)'],
    vista: ['Así la ve su invitado', 'Guest view', '손님이 보는 화면'], cerrar: ['Cerrar', 'Close', '닫기'],
    /* Prueba */
    p_chat: ['Chat de prueba', 'Practice chat', '연습용 대화'], p_1: ['Así le llega a su invitado. Toque el mensaje y conteste como si fuera el invitado.', 'This is what your guest gets. Tap the message and reply as if you were the guest.', '손님에게 이렇게 도착해요. 메시지를 눌러 손님처럼 답해 보세요.'], p_2: ['Llegó la respuesta. Tóquela y la persona queda anotada.', 'The reply arrived. Tap it and the guest is added.', '답장이 왔어요. 누르면 명단에 추가돼요.'], p_nota: ['En esta prueba no sale ningún mensaje real.', 'No real message is sent in this preview.', '이 체험판에서는 실제 메시지가 나가지 않아요.'],
    priv: ['Privacidad', 'Privacy', '개인정보'], priv_t: ['Todo se guarda en este teléfono: las fiestas, los nombres y las respuestas. No hay cuenta ni servidor nuestro. La invitación y la respuesta viajan dentro del enlace de WhatsApp, y cualquiera que tenga el enlace puede leer lo que dice: nombre de la fiesta, día, lugar y su número. Si borra la fiesta, se borra de aquí; los mensajes ya enviados quedan en WhatsApp.', 'Everything stays on this phone: parties, names and replies. There’s no account and no server of ours. The invitation and the reply travel inside the WhatsApp link, and anyone with the link can read what it says: party name, date, place and your number. Deleting a party removes it here; messages already sent stay in WhatsApp.', '파티, 이름, 답은 모두 이 폰에만 저장돼요. 계정도, 저희 서버도 없어요. 초대장과 답은 WhatsApp 링크 안에 담겨 오가고, 링크를 가진 사람은 파티 이름, 날짜, 장소, 전화번호를 볼 수 있어요. 파티를 지우면 이 폰에서 지워지고, 이미 보낸 메시지는 WhatsApp에 남아요.'],
    creditos: ['Letras con licencia OFL: Shrikhand, Bodoni Moda, Pinyon Script, Limelight, Corben, Red Hat Text, Gasoek One, Song Myung. Íconos: Phosphor (MIT).', 'Fonts under the OFL: Shrikhand, Bodoni Moda, Pinyon Script, Limelight, Corben, Red Hat Text, Gasoek One, Song Myung. Icons: Phosphor (MIT).', '글꼴(OFL): Shrikhand, Bodoni Moda, Pinyon Script, Limelight, Corben, Red Hat Text, Gasoek One, Song Myung. 아이콘: Phosphor(MIT).'],
    atras: ['Atrás', 'Back', '뒤로'], menos: ['Menos', 'Less', '줄이기'], mas: ['Más', 'More', '늘리기'], inicio: ['Inicio', 'Home', '처음'], idioma: ['Idioma', 'Language', '언어']
  };
  var COSAS = {
    comida: [['Hielo', 'Ice', '얼음'], ['Aguas gaseosas', 'Soft drinks', '음료수'], ['Tortillas', 'Tortillas', '토르티야'], ['Carne', 'Meat', '고기'], ['Guacamol', 'Guacamole', '과카몰레'], ['Ensalada', 'Salad', '샐러드'], ['Carbón', 'Charcoal', '숯'], ['Cerveza', 'Beer', '맥주'], ['Postre', 'Dessert', '디저트'], ['Platos y vasos', 'Plates and cups', '접시와 컵']],
    otra: [['Hielo', 'Ice', '얼음'], ['Aguas gaseosas', 'Soft drinks', '음료수'], ['Boquitas', 'Snacks', '안주와 과자'], ['Pastel', 'Cake', '케이크'], ['Bocina', 'Speaker', '스피커'], ['Sillas', 'Chairs', '의자'], ['Platos y vasos', 'Plates and cups', '접시와 컵'], ['Cohetillos', 'Firecrackers', '폭죽']],
    cumple: [['Pastel', 'Cake', '케이크'], ['Piñata', 'Piñata', '피냐타'], ['Dulces', 'Candy', '사탕'], ['Aguas gaseosas', 'Soft drinks', '음료수'], ['Hielo', 'Ice', '얼음'], ['Sillas', 'Chairs', '의자'], ['Mesas', 'Tables', '탁자'], ['Bocina', 'Speaker', '스피커'], ['Boquitas', 'Snacks', '간식']],
    baby: [['Pañales', 'Diapers', '기저귀'], ['Toallitas', 'Wipes', '물티슈'], ['Boquitas', 'Snacks', '간식'], ['Pastel', 'Cake', '케이크'], ['Aguas gaseosas', 'Soft drinks', '음료수'], ['Sillas', 'Chairs', '의자']]
  };
  ['xv', 'bautizo', 'comunion', 'boda'].forEach(function (k) { COSAS[k] = [['Pastel', 'Cake', '케이크'], ['Flores', 'Flowers', '꽃'], ['Recuerdos', 'Party favors', '답례품'], ['Boquitas', 'Snacks', '간식'], ['Bebidas', 'Drinks', '음료'], ['Tamales', 'Tamales', '타말레스'], ['Bocina', 'Speaker', '스피커']]; });
  var I = { es: 0, en: 1, ko: 2 };
  function t(k, vars, idi) {
    var f = T[k]; if (!f) return k; var s = f[I[idi || raiz.IDIOMA] || 0];
    if (vars) for (var v in vars) s = s.split('{' + v + '}').join(vars[v]); return s;
  }
  var DIAS = { es: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], ko: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'] };
  var MESES = { es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
  function dia(d, idi) {
    if (!d) return ''; var x = new Date(d + 'T12:00:00'), w = DIAS[idi][x.getDay()], n = x.getDate(), m = x.getMonth();
    return idi === 'es' ? w.charAt(0).toUpperCase() + w.slice(1) + ' ' + n + ' de ' + MESES.es[m] : idi === 'en' ? w + ', ' + MESES.en[m] + ' ' + n : (m + 1) + '월 ' + n + '일 ' + w;
  }
  function hora(h, idi) {
    if (!h) return ''; var a = +h.slice(0, 2), m = h.slice(3), p = a >= 12, b = a % 12 || 12;
    return idi === 'ko' ? (p ? '오후 ' : '오전 ') + b + '시' + (m === '00' ? '' : ' ' + +m + '분') : idi === 'en' ? b + (m === '00' ? '' : ':' + m) + (p ? '\u00a0PM' : '\u00a0AM') : b + ':' + m + (p ? '\u00a0p.\u00a0m.' : '\u00a0a.\u00a0m.');
  }
  raiz.IDIOMA = 'es'; raiz.t = t; raiz.Textos = { T: T, COSAS: COSAS, I: I, dia: dia, hora: hora };
})(window);
