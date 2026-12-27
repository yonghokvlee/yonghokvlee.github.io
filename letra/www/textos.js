// Textos en tres idiomas. Cada uno está escrito aparte, no traducido palabra por palabra.
// vecinos: [nombre, qué contesta al abrir la puerta, a quién le echa la culpa al perder]
export const T = {
  es: {
    titulo: "¿Quién se comió mi almuerzo?", grito: ["¿QUIÉN SE COMIÓ", "MI ALMUERZO?"], sub: "Fue uno de tus vecinos. Comé lo que diga el letrero antes que ellos.", preguntar: "Tocar el timbre",
    pregunta: "¿Vos te comiste mi almuerzo?", comer: "¡A comer!", piso: "Piso {}", subir: "Subir al piso {}", otra: "Revancha", edificio: "Edificio", listo: "Listo", cerrar: "Cerrar", leer: "Leer la licencia", azotea: "Azotea", subirAzotea: "Subir a la azotea", otraPrenda: "La próxima prenda está en el piso {}.", nocheDice: ["¿Otra vez vos? Yo ya cené.", "Con la luz apagada como mejor.", "La cocina cierra a las diez.", "¡Shhh! Que se despierta el edificio.", "Vine por un vaso de agua. Nada más."], nocheCae: ["Llevate la luna, pues. Yo ya no quepo.", "Mañana empiezo la dieta.", "Ni el recalentado me dejaste.", "Me voy a dormir con hambre.", "De noche comés peor que de día."],
    como: "Comé más rápido que tu vecino. Tocá solo lo que diga el letrero.", tocá: "Tocá", ya: "¡YA!", popo: "¡Popó no!", asi: "¡Tiralo hacia arriba!", lento: "Se comió todo antes que vos.", lentos: "Se comieron todo antes que vos.", ding: "¡Ding, dong!", hay: "¡Comete el chile!", jala: "¡JALÁ!", jala2: "Tocá rápido, donde sea", jalaSi: "¡Es mío!", jalaNo: "Se lo llevó", o: "o",
    letra: "algo que empiece con", dos: "algo que empiece con", menos: "que NO empiece con", menosC: "todo, menos", cat: "solo quiere", catL: "que empiece con", grande: "solo dibujos", sigG: "GRANDES", nombre: "adiviná qué es", fin: "algo que termine en", tuyo: "¡TOCÁ Y DEVOLVÉ!",
    sig: { animal: "UN ANIMAL", comida: "COMIDA", ropa: "ROPA O ZAPATOS", vuela: "ALGO QUE VUELE", rueda: "ALGO CON RUEDAS", rojo: "ALGO ROJO", amarillo: "ALGO AMARILLO", verde: "ALGO VERDE" }, corto: { animal: "ANIMAL", comida: "COMIDA", ropa: "ROPA", vuela: "VUELA", rueda: "RUEDAS", rojo: "ROJO", amarillo: "AMARILLO", verde: "VERDE" },
    trucos: { rulos: "Cada error te cuesta un diente. Si perdés los tres, te traga.", tiro: "Nuevo: lo que no sirve, tiráselo a la boca. Deslizalo hacia arriba.", bomba: "Aquí te tiran cosas. Tocalas para devolverlas.", gas: "Se tira pedos. Tocá la nube y se va.", mira: "Cuando te mira feo, no toqués nada.", sombra: "Aquí se va la luz. Esperá el relámpago.", sube: "Hoy todo flota.", rebota: "Hoy todo rebota.", banda: "Hoy la comida va en banda, como el sushi.", lluvia: "Todo cae del techo. Y fijate en cómo termina la palabra.", hielo: "Congela la comida. Con un toque se descongela y con otro te la comés.", remolino: "Todo da vueltas.", cambia: "Cambia de antojo a cada rato.", caja: "Esconde la comida en regalos.", iman: "La comida se le va sola a la boca.", memoria: "Borra el letrero. Acordate, o tocá el signo de pregunta.", cuates: "Son dos bocas contra una.", trillizas: "¡Tres bocas!", grande: "Solo quiere lo más grande.", menos: "Ojo con el NO del letrero. Y si se traban las lenguas, tocá rápido." },
    robo: "¡Se lo quitaste!", punto: "¡En la boca!", leDi: "¡Le diste!", vaCon: "{} va con {}", sanos: "{} de 3 dientes", esquiva: "Sigue mareado", regalo: "¡Se lo regalaste!", chile: "¡QUÉ PICANTE!", chile2: "Todo, menos el popó", shh: "¡QUIETO!", pillo: "¡Te vi!", mal: ["¡Chish!", "¡Guácala!", "¡Uy, no!", "¡Qué asco!"], basta: "¡BASTA!",
    gana: ["¡De un bocado!", "¡Buen provecho!", "¡Panza llena!"], pierde: ["Te tragaron", "Hoy sos la cena", "¡Glup! Adiós"], casi: "Te faltaban {} mordidas.", casi1: "Te faltaba una mordida.",
    burla: ["¡Qué lento, vos!", "Mmm. Sabés a pollo.", "¿Eso era todo?", "Gracias por la cena.", "Volvé cuando te dé hambre."],
    fallo: { mira: "Tocaste algo mientras te miraba", letra: "{} no empieza con {}", dos: "{} no empieza con {} ni con {}", menos: "{} empieza con {}", menosC: "{} era justo lo que NO quería", cat: "{} no era lo que pedía", grande: "Ese dibujo era chiquito", nombre: "Era {}, no {}", fin: "{} no termina en {}" },
    prenda: "Te quedaste con {}.", ropero: "Ropero", nada: "Nada", visita: "Visita de hoy", faltan: "{} visitas más y te llevás otra prenda.", faltan1: "Una visita más y te llevás otra prenda.", visitaSub: "Hoy toca tu timbre alguien nuevo.", mañana: "Mañana llega", vuelve: "Ya le ganaste hoy. Mañana llega otro.", racha: "{} días seguidos", racha1: "Primer día", fotos: "Fotos de visitas", sinFotos: "Aquí se guarda la foto de cada visita que te tragás.",
    ajustes: "Ajustes", idioma: "Idioma", sonido: "Sonido", musica: "Música", vibra: "Vibración", privacidad: "Política de privacidad", creditos: "Créditos y licencias", borrar: "Borrar todo", borrarSeguro: "¿Borrar tus pisos, el ropero y las visitas que ganaste? No se puede deshacer.", siBorrar: "Sí, borrar", no: "No", si: "Sí", apagado: "No",
    fin1: "La cámara no miente.", fin2: "Fuiste vos. Dormido. A las 3 de la mañana.", fin3: "Te perdonaron. Pero el viernes cocinás vos.", fin4: "De noche los vecinos tienen más hambre. Hay 24 lunas para ganar.", finTrato: "Trato hecho", vos: "Vos, dormido", noche: "De noche", nochePiso: "Piso {}, de noche", sigueEn: "Seguir: {}", fallo1: "¡{} falló!", fallaron: "¡{} fallaron!", perdon: "Esta no cuenta. La próxima, un diente.", trucoNoche: "Sin luz y con más hambre. Si ganás, te llevás la luna.", luna: "¡Luna ganada! Llevás {} de 24.", lunas: "{} de 24 lunas", finBoton: "Pedir perdón", dientes: "{} de 72 dientes", pausa: "Pausa", seguir: "Seguir", salir: "Salir al edificio", abre: "Se abre cuando le ganés al piso 3", cerrado: "Primero ganale al piso {}.", quedan: "Te quedan {} dientes", queda1: "¡Te queda un diente!", sinDientes: "Te quedaste sin dientes.", sigue: "¡Seguís donde ibas!", pedia: "Pedía {}, no {}."
  },
  en: {
    titulo: "Who Ate My Lunch?", grito: ["WHO ATE", "MY LUNCH?"], sub: "One of your neighbors did it. Eat what the sign says before they do.", preguntar: "Ring the doorbell",
    pregunta: "Did you eat my lunch?", comer: "Let's eat!", piso: "Floor {}", subir: "Up to floor {}", otra: "Rematch", edificio: "Building", listo: "Done", cerrar: "Close", leer: "Read the license", azotea: "Roof", subirAzotea: "Up to the roof", otraPrenda: "Next thing to wear: floor {}.", nocheDice: ["You again? I already had dinner.", "I eat better with the lights off.", "Kitchen closes at ten.", "Shh! You'll wake the whole building.", "I only got up for a glass of water."], nocheCae: ["Take the moon. I'm stuffed.", "My diet starts tomorrow.", "You didn't even leave me the leftovers.", "Guess I'm going to bed hungry.", "You're even worse at night."],
    como: "Eat faster than your neighbor. Tap only what the sign says.", tocá: "Tap", ya: "GO!", popo: "Not the poop!", asi: "Not that! Swipe it up!", lento: "Your neighbor ate it all first.", lentos: "They ate it all first.", ding: "Ding-dong!", hay: "Eat the chili!", jala: "PULL!", jala2: "Tap fast, anywhere", jalaSi: "Mine!", jalaNo: "Lost it", o: "or",
    letra: "starts with", dos: "starts with", menos: "does NOT start with", menosC: "anything but", cat: "eat only", catL: "starting with", grande: "only the", sigG: "BIG ONES", nombre: "guess the word", fin: "ends with", tuyo: "TAP TO HIT BACK!",
    sig: { animal: "ANIMALS", comida: "FOOD", ropa: "CLOTHES OR SHOES", vuela: "THINGS THAT FLY", rueda: "THINGS ON WHEELS", rojo: "RED THINGS", amarillo: "YELLOW THINGS", verde: "GREEN THINGS" }, corto: { animal: "ANIMAL", comida: "FOOD", ropa: "CLOTHES", vuela: "FLIES", rueda: "WHEELS", rojo: "RED", amarillo: "YELLOW", verde: "GREEN" },
    trucos: { rulos: "Every mistake costs you a tooth. Lose all three and you get eaten.", tiro: "New: throw the wrong stuff into that mouth. Swipe it up.", bomba: "Things will get thrown at you. Tap them to hit them back.", gas: "This one's gassy. Tap a cloud to clear it.", mira: "When you get the stare, hands off.", sombra: "Lights out. Wait for the flash.", sube: "Everything floats today.", rebota: "Everything bounces today.", banda: "Today the food rides a conveyor belt.", lluvia: "Everything drops from the ceiling. Watch how words end, too.", hielo: "The food's frozen. One tap thaws it, one more eats it.", remolino: "Everything spins.", cambia: "The sign changes every few seconds.", caja: "Hides the food in gift boxes.", iman: "Food flies right into that mouth.", memoria: "The sign disappears. Remember it, or tap the question mark.", cuates: "Two mouths against one.", trillizas: "Three mouths!", grande: "Only wants the big stuff.", menos: "Watch for NOT on the sign. And when tongues get stuck, tap fast!" },
    robo: "You beat them to it!", punto: "Right in the mouth!", leDi: "Gotcha!", vaCon: "{} starts with {}", sanos: "{} of 3 teeth", esquiva: "Still dizzy", regalo: "You fed them!", chile: "SO SPICY!", chile2: "Anything but the poop", shh: "FREEZE!", pillo: "Saw that!", mal: ["Yuck!", "Eww!", "Blegh!", "Nope!"], basta: "GULP!",
    gana: ["Down the hatch!", "Belly full!", "That hit the spot!"], pierde: ["You got eaten", "You were dinner", "Gulp. Gone."], casi: "You were {} bites away.", casi1: "You were one bite away.",
    burla: ["Too slow!", "Mmm. Tastes like chicken.", "That's all you've got?", "Thanks for dinner.", "Come back when you're hungry."],
    fallo: { mira: "You moved during the stare", letra: "{} doesn't start with {}", dos: "{} doesn't start with {} or {}", menos: "{} starts with {}", menosC: "{} was the one thing to avoid", cat: "{} wasn't on the menu", grande: "That picture was tiny", nombre: "It was {}, not {}", fin: "{} doesn't end with {}" },
    prenda: "You kept {}.", ropero: "Closet", nada: "Nothing", visita: "Today's visitor", faltan: "{} more visitors until your next prize.", faltan1: "One more visitor until your next prize.", visitaSub: "Somebody new rings your doorbell every day.", mañana: "Coming tomorrow", vuelve: "Already beaten today. Someone else comes tomorrow.", racha: "{} days in a row", racha1: "Day one", fotos: "Visitor photos", sinFotos: "Every visitor you swallow leaves a photo here.",
    ajustes: "Settings", idioma: "Language", sonido: "Sound", musica: "Music", vibra: "Vibration", privacidad: "Privacy policy", creditos: "Credits and licenses", borrar: "Erase everything", borrarSeguro: "Erase your floors, closet and the visitors you beat? This can't be undone.", siBorrar: "Yes, erase", no: "No", si: "On", apagado: "Off",
    fin1: "The camera doesn't lie.", fin2: "It was you. Asleep. At 3 in the morning.", fin3: "They forgave you. But you're cooking on Friday.", fin4: "The neighbors get hungrier at night. There are 24 moons to win.", finTrato: "Deal", vos: "You, asleep", noche: "At night", nochePiso: "Floor {} at night", sigueEn: "Keep going: {}", fallo1: "{} blew it!", fallaron: "{} blew it!", perdon: "That one's free. Next one costs a tooth.", trucoNoche: "Lights out, and hungrier than ever. Win to keep the moon.", luna: "You won a moon! That's {} of 24.", lunas: "{} of 24 moons", finBoton: "Say sorry", dientes: "{} of 72 teeth", pausa: "Paused", seguir: "Keep going", salir: "Back to the building", abre: "Opens after floor 3", cerrado: "Beat floor {} first.", quedan: "{} teeth left", queda1: "One tooth left!", sinDientes: "You ran out of teeth.", sigue: "Right where you left off!", pedia: "The sign said {}, not {}."
  },
  ko: {
    titulo: "내 도시락 누가 먹었어?", grito: ["내 도시락", "누가 먹었어?!"], sub: "범인은 이웃 중에 있어요. 간판에 적힌 것을 이웃보다 먼저 먹으세요.", preguntar: "초인종 누르기",
    pregunta: "네가 내 도시락 먹었지?", comer: "먹기 대결!", piso: "{}층", subir: "{}층으로 올라가기", otra: "다시 붙기", edificio: "아파트", listo: "확인", cerrar: "닫기", leer: "라이선스 전문 보기", azotea: "옥상", subirAzotea: "옥상으로 올라가기", otraPrenda: "다음 옷은 {}층에 있어요.", nocheDice: ["또 왔어? 난 벌써 저녁 먹었는데.", "난 불 꺼야 더 잘 먹어.", "부엌은 열 시에 닫아.", "쉿! 다들 깨겠다.", "물 마시러 나온 거야. 진짜야."], nocheCae: ["달 가져가. 배불러서 못 들겠어.", "다이어트는 내일부터.", "남은 반찬까지 다 먹었네.", "오늘은 굶고 자야겠다.", "밤에는 더 무섭게 먹네."],
    como: "이웃보다 빨리 먹으세요. 간판에 적힌 것만 누르면 돼요.", tocá: "누르기", ya: "시작!", popo: "똥은 안 돼!", asi: "틀린 건 위로 휙!", lento: "이웃이 먼저 다 먹어 버렸어요.", lentos: "이웃들이 먼저 다 먹어 버렸어요.", ding: "딩동!", hay: "고추를 먹어!", jala: "당겨!", jala2: "아무 데나 마구 누르세요", jalaSi: "내 거야!", jalaNo: "뺏겼다", o: "·",
    letra: "{}으로 시작하는 것", dos: "둘 중 하나로 시작하는 것", menos: "{}으로 시작하면 안 돼요", menosC: "빼고 전부", cat: "만 먹기", catL: "으로 시작하는", grande: "이번엔", sigG: "큰 그림만", nombre: "초성만 보고 맞히기", fin: "이름이 딱", tuyo: "눌러서 받아쳐!",
    sig: { animal: "동물", comida: "음식", ropa: "옷이나 신발", vuela: "날아다니는 것", rueda: "바퀴 달린 것", rojo: "빨간 것", amarillo: "노란 것", verde: "초록색 것" }, corto: { animal: "동물", comida: "음식", ropa: "옷·신발", vuela: "날아다니는 것", rueda: "바퀴", rojo: "빨강", amarillo: "노랑", verde: "초록" },
    trucos: { rulos: "틀릴 때마다 이가 하나씩 빠져요. 셋 다 빠지면 잡아먹혀요.", tiro: "새 기술: 틀린 건 이웃 입에 던지세요. 위로 휙 밀면 돼요.", bomba: "이웃이 물건을 던져요. 눌러서 받아치세요.", gas: "방귀쟁이예요. 구름을 누르면 걷혀요.", mira: "째려볼 때는 아무것도 누르지 마세요.", sombra: "불이 자꾸 꺼져요. 번쩍할 때 잘 보세요.", sube: "오늘은 전부 둥둥 떠올라요.", rebota: "오늘은 전부 통통 튀어요.", banda: "오늘은 회전초밥처럼 줄지어 지나가요.", lluvia: "전부 천장에서 떨어져요. 이름이 몇 글자인지도 세어 보세요.", hielo: "뭐든 얼려요. 한 번 누르면 녹고, 또 누르면 먹어요.", remolino: "전부 빙글빙글 돌아요.", cambia: "먹고 싶은 게 자꾸 바뀌어요.", caja: "음식을 선물 상자에 숨겨요.", iman: "음식이 저절로 입에 빨려 들어가요.", memoria: "글자를 지워 버려요. 외우거나 물음표를 누르세요.", cuates: "입이 둘이에요.", trillizas: "입이 셋이나 돼요!", grande: "큰 것만 좋아해요.", menos: "간판에 적힌 것만 빼고 드세요. 혀가 걸리면 마구 눌러 당기세요!" },
    robo: "이웃 걸 가로챘어요!", punto: "입에 쏙!", leDi: "맞혔다!", vaCon: "{}: 첫 글자 {}", sanos: "이빨 {}/3", esquiva: "아직 어질어질", regalo: "먹여 줬네!", chile: "앗, 매워!", chile2: "똥만 빼고 다 먹어!", shh: "멈춰!", pillo: "딱 봤어!", mal: ["우웩!", "퉤퉤!", "으악!", "이게 뭐야!"], basta: "꿀꺽!",
    gana: ["한입에 꿀꺽!", "잘 먹었습니다!", "배부르다!"], pierde: ["먹혀 버렸어요", "내가 저녁밥이 됐네", "꿀꺽, 삼켜졌어요"], casi: "{} 입만 더 먹었으면 이겼어요.", casi1: "딱 한 입 모자랐어요.",
    burla: ["느려 터졌네!", "음, 닭고기 맛이야.", "겨우 그거야?", "저녁 잘 먹었다!", "배고플 때 다시 와."],
    fallo: { mira: "째려볼 때 움직였어요", letra: "{}: {}으로 시작하지 않아요", dos: "{}: {}도 {}도 아니에요", menos: "{}: {}으로 시작해요", menosC: "{}: 그건 빼라고 했어요", cat: "{}: 그 종류가 아니에요", grande: "그건 작은 그림이었어요", nombre: "정답은 {}, 누른 건 {}", fin: "{}: {}가 아니에요" },
    prenda: "{} 챙겼어요.", ropero: "옷장", nada: "없음", visita: "오늘의 손님", faltan: "손님 {}명만 더 이기면 새 장식이 생겨요.", faltan1: "한 명만 더 이기면 새 장식이 생겨요.", visitaSub: "날마다 새로운 손님이 초인종을 눌러요.", mañana: "내일의 손님", vuelve: "오늘 손님을 이겼어요. 내일 새 손님이 와요.", racha: "{}일 연속", racha1: "1일째", fotos: "손님 사진첩", sinFotos: "꿀꺽한 손님 사진이 여기에 모여요.",
    ajustes: "설정", idioma: "언어", sonido: "소리", musica: "음악", vibra: "진동", privacidad: "개인정보처리방침", creditos: "오픈소스 라이선스", borrar: "기록 모두 지우기", borrarSeguro: "이긴 층과 옷장, 이긴 손님까지 모두 지울까요? 되돌릴 수 없어요.", siBorrar: "네, 지울게요", no: "아니요", si: "켬", apagado: "끔",
    fin1: "카메라는 거짓말을 안 해요.", fin2: "범인은 나였어요. 새벽 세 시에, 자면서.", fin3: "다들 용서해 줬어요. 대신 금요일 저녁은 내가 만들기로!", fin4: "밤이 되면 이웃들이 더 배고파져요. 달 24개를 모아 보세요.", finTrato: "약속!", vos: "잠든 나", noche: "밤에 붙기", nochePiso: "{}층, 밤에 붙기", sigueEn: "이어서: {}", fallo1: "{} 실수!", fallaron: "{} 실수!", perdon: "이번만 봐줄게요. 다음엔 이빨이 빠져요.", trucoNoche: "불은 꺼지고 이웃은 더 배고파요. 이기면 달을 가져요.", luna: "달을 땄어요! 24개 중 {}개.", lunas: "달 {}/24", finBoton: "사과하러 가기", dientes: "이빨 {}/72", pausa: "일시정지", seguir: "계속하기", salir: "그만하고 나가기", abre: "3층에서 이기면 열려요", cerrado: "먼저 {}층에서 이기세요.", quedan: "이빨 {}개 남음", queda1: "이빨 하나 남음!", sinDientes: "이가 다 빠졌어요.", sigue: "하던 데서 이어서!", pedia: "간판은 {}, 누른 건 {}"
  }
};
export const VEC = {
  es: {
    pelusa: ["Don Pelusa", "¿Yo? Si ni me levanto de esta silla.", "Yo no fui. Doña Rulos anda repitiendo postre."],
    rulos: ["Doña Rulos", "¡Ay, no! Yo solo sé quién fue.", "Está bien, no sé. Pero Bebo tenía migas."],
    bebo: ["Bebo", "Bebo solo come cosas GRANDES.", "Bebo no fue. Fue el señor que huele."],
    tufo: ["Tufo", "Si hubiera sido yo, ya lo habrías olido.", "¿Y Silencia? Muy calladita, ¿no?"],
    silencia: ["Señorita Silencia", "Shhh. Aquí se come en silencio.", "Oí masticar en el seis. Con chispas."],
    chispa: ["Chispa", "¿Almuerzo? No lo vi. Es que se fue la luz.", "Los del siete comen por dos. Literal."],
    cuates: ["Los Cuates", "Fue él. ¡No, fue él!", "Ninguno. Pero Goteras dejó un charco en tu puerta."],
    goteras: ["Don Goteras", "Ese charco es de la tubería, le juro.", "Buscá en lo frío. El del nueve congela todo."],
    yeti: ["Fresco", "Tengo 40 almuerzos en el congelador. Ninguno tuyo.", "La del diez dijo que no fue. O sea que sí."],
    contreras: ["Doña Contreras", "Sí. Digo, no. Todo lo contrario.", "No le preguntés al del once. Digo, preguntale."],
    mareo: ["Mareo", "¿Cuál de los tres que veo me pregunta?", "Vi un gorro blanco. O tres."],
    chef: ["Chef Bigotes", "¿Comerme ESO? ¡Por favor! Yo tengo paladar.", "Desapareció, ¿verdad? Pensá quién desaparece cosas."],
    mago: ["El Gran Zas", "Nada por aquí, nada por allá.", "Era truco. La del catorce sí registra todo."],
    lata: ["Lata-3000", "ALMUERZO: DATO NO ENCONTRADO.", "SOSPECHOSO: PISO 15. PROBABILIDAD: 15 %."],
    eco: ["Eco", "¿Almuerzo? ¿Muerzo? ¿Erzo?", "Yo solo repito. ¡Fue el ninja! ¡El ninja!"],
    ninja: ["Nadie", "Aquí no vive nadie.", "Si yo lo robo, ni te enterás. Seguí el olor a gasolina."],
    gasolino: ["Gasolino", "Yo solo tomo súper sin plomo.", "Arriba hay fiesta. Y en toda fiesta hay hambre."],
    bum: ["DJ Bum", "¿QUÉ? ¡NO TE OIGO!", "¡AH, ALMUERZO! ¡LA PALETA SE LLEVÓ ALGO!"],
    paleta: ["Paleta", "Yo soy el postre, amor.", "Preguntale a Leona. Rugía de hambre."],
    leona: ["Leona", "Yo cazo. No robo loncheras.", "Las trillizas se ríen de algo. Averigualo."],
    trillizas: ["Las Trillizas", "Fue Ana. Fue Eva. ¡Fue Isa!", "Mentira. Pero el Conde sale de noche."],
    conde: ["El Conde", "Yo no almuerzo. Yo ceno.", "Yo vi la sombra a las 3. El dueño tiene cámara."],
    candado: ["Don Candado", "¿Ver el video? Primero, la renta.", "Tomá la llave de la azotea. No te va a gustar."],
    sonambulo: ["???", "Zzz... almuerzo... zzz...", "Zzz... qué rico estaba..."]
  },
  en: {
    pelusa: ["Mr. Lint", "Me? I haven't left this chair since March.", "Wasn't me. Mrs. Curlers had seconds, though."],
    rulos: ["Mrs. Curlers", "Oh honey, no. But I know who did.", "Fine, I don't. But Bubba had crumbs on him."],
    bebo: ["Bubba", "Bubba only eats BIG things.", "Not Bubba. Ask the smelly man."],
    tufo: ["Stinky Lou", "If it was me, you'd have smelled it.", "What about Miss Hush? Awfully quiet."],
    silencia: ["Miss Hush", "Shhh. We eat in silence here.", "I heard chewing on six. And sparks."],
    chispa: ["Sparky", "Lunch? Didn't see it. The power was out.", "The guys on seven eat for two. Literally."],
    cuates: ["The Buddies", "He did it. No, HE did it!", "Neither of us. But Drip left a puddle at your door."],
    goteras: ["Mr. Drip", "That puddle is the plumbing. I swear.", "Try somewhere cold. Nine freezes everything."],
    yeti: ["Frosty Pete", "I've got 40 lunches in the freezer. None are yours.", "Ten said it wasn't her. So it was her."],
    contreras: ["Ms. Contrary", "Yes. I mean no. The opposite.", "Don't ask eleven. I mean, do."],
    mareo: ["Dizzy", "Which one of you three is asking?", "I saw a white hat. Or three."],
    chef: ["Chef Whiskers", "Eat THAT? Please. I have standards.", "It vanished, right? Think. Who makes things vanish?"],
    mago: ["The Great Zap", "Nothing up this sleeve. Nothing up that one.", "Just a trick. Fourteen logs everything."],
    lata: ["Tin-3000", "LUNCH: FILE NOT FOUND.", "SUSPECT: FLOOR 15. PROBABILITY: 15%."],
    eco: ["Echo", "Lunch? Unch? Nch?", "I just repeat things. It was the ninja! The ninja!"],
    ninja: ["Nobody", "Nobody lives here.", "If I'd stolen it, you'd never know. Follow the gas smell."],
    gasolino: ["Diesel", "I only drink premium unleaded.", "There's a party upstairs. Parties get hungry."],
    bum: ["DJ Boom", "WHAT? CAN'T HEAR YOU!", "OH, LUNCH! POPSICLE TOOK SOMETHING!"],
    paleta: ["Popsicle", "Darling, I'm dessert.", "Ask Leona. She was growling."],
    leona: ["Leona", "I hunt. I don't steal lunchboxes.", "The triplets keep giggling. Find out why."],
    trillizas: ["The Triplets", "It was Ann. It was Eve. It was Izzy!", "Kidding. But the Count goes out at night."],
    conde: ["The Count", "I don't do lunch. I do dinner.", "I saw a shadow at 3 a.m. The landlord has a camera."],
    candado: ["Mr. Padlock", "See the tape? Pay your rent first.", "Here's the roof key. You won't like it."],
    sonambulo: ["???", "Zzz... lunch... zzz...", "Zzz... so tasty..."]
  },
  ko: {
    pelusa: ["경비 털보 씨", "나? 난 이 의자에서 일어난 적도 없어.", "난 아니야. 뽀글 아줌마가 후식을 두 번 먹던데."],
    rulos: ["뽀글 아줌마", "어머, 난 아니지! 누군지는 알지만.", "사실 몰라. 근데 아가 입에 부스러기가 있더라."],
    bebo: ["왕아가", "아가는 큰 것만 먹어.", "아가 아니야. 냄새나는 아저씨야."],
    tufo: ["방귀 아저씨", "내가 먹었으면 벌써 냄새가 났지.", "쉿 선생은 어때? 너무 조용하잖아."],
    silencia: ["쉿 선생", "쉿. 여기선 조용히 먹어요.", "6층에서 쩝쩝 소리가 났어요. 불꽃도 튀고."],
    chispa: ["번쩍이", "도시락? 못 봤어. 정전이었거든.", "7층은 늘 2인분을 먹어. 진짜로."],
    cuates: ["단짝들", "쟤가 먹었어. 아냐, 쟤야!", "우린 아냐. 근데 물방울 씨가 너희 집 앞에 물을 흘렸어."],
    goteras: ["물방울 씨", "그 물은 수도관에서 샌 거라니까요.", "차가운 데를 찾아봐요. 9층은 뭐든 얼리거든."],
    yeti: ["꽁꽁이", "냉동실에 도시락이 마흔 개야. 네 건 없어.", "10층이 자긴 아니래. 그럼 맞는 거지."],
    contreras: ["반대로 여사", "맞아. 아니, 아니야. 반대야.", "11층엔 묻지 마. 아니, 물어봐."],
    mareo: ["어질이", "셋 중에 누가 묻는 거야?", "하얀 모자를 봤어. 세 개였나?"],
    chef: ["콧수염 셰프", "내가 그런 걸? 나 입맛 까다로운 사람이야.", "감쪽같이 사라졌다고? 사라지게 하는 놈을 찾아."],
    mago: ["뿅 마술사", "여기에도 없고, 저기에도 없습니다.", "속임수였어요. 14층은 뭐든 기록해 두죠."],
    lata: ["깡통 3000", "도시락: 자료를 찾을 수 없음.", "용의자: 15층. 확률: 15%."],
    eco: ["메아리", "도시락? 시락? 락?", "난 따라 할 뿐이야. 닌자다! 닌자다!"],
    ninja: ["아무도", "여긴 아무도 안 산다.", "내가 훔쳤으면 넌 몰랐겠지. 기름 냄새를 따라가."],
    gasolino: ["부릉이", "난 고급 휘발유만 마셔.", "위층은 잔치 중이야. 잔치엔 배고픈 놈이 많지."],
    bum: ["디제이 쿵쿵", "뭐라고? 안 들려!", "아, 도시락! 아이스 양이 뭘 들고 가던데!"],
    paleta: ["아이스 양", "자기야, 난 후식이야.", "암사자한테 물어봐. 배에서 천둥소리가 나던데."],
    leona: ["암사자 언니", "난 사냥을 해. 도시락은 안 훔쳐.", "세쌍둥이가 키득거려. 이유를 캐 봐."],
    trillizas: ["세쌍둥이", "하나가 그랬어. 두나가. 아냐, 세나가!", "뻥이야. 근데 백작이 밤마다 나가."],
    conde: ["백작", "난 점심은 안 먹네. 저녁만 먹지.", "새벽 세 시에 그림자를 봤네. 집주인한테 카메라가 있어."],
    candado: ["집주인 자물쇠 씨", "영상을 보자고? 월세부터 내.", "자, 옥상 열쇠. 마음에 안 들걸."],
    sonambulo: ["???", "쿨쿨... 도시락... 쿨쿨...", "쿨쿨... 맛있었어..."]
  }
};
// Lo que Tragón se queda de cada vecino: clave de dibujo y nombre
export const PRENDAS = [
  ["pelusa", "gorra", "#ffb52e", "su gorra", "the cap", "모자를"], ["rulos", "rulos", "#6fd3ff", "sus rulos", "the curlers", "헤어롤을"], ["silencia", "chongo", "#e6e0f7", "su chongo", "the hair bun", "올림머리 가발을"], ["chispa", "foco", "#ffe34d", "su foco", "the light bulb", "전구를"], ["goteras", "bigote", "#0b5f86", "su bigote", "the mustache", "콧수염을"], ["contreras", "mono", "#ffd84d", "su moño", "the bow", "리본을"], ["mareo", "antenas", "#7a4df0", "sus antenas", "the antennae", "더듬이를"], ["chef", "chef", "#fff", "su gorro de chef", "the chef's hat", "요리사 모자를"], ["mago", "copa", "#ff5fa8", "su sombrero", "the top hat", "마술사 모자를"], ["eco", "cresta", "#ff5a4e", "su cresta", "the mohawk", "볏을"], ["gasolino", "casco", "#e23b3b", "su casco", "the hard hat", "안전모를"], ["bum", "bola", "#38e0d0", "su bola disco", "the disco ball", "미러볼을"], ["leona", "melena", "#c8551b", "su melena", "the mane", "갈기를"], ["conde", "copete", "#2b1740", "su copete", "the hairdo", "올백 머리를"], ["candado", "corona", "#ffc933", "su corona", "the crown", "왕관을"], ["sonambulo", "gorro", "#4f7bf0", "su gorro de dormir", "the nightcap", "수면 모자를"],
  // con visitas ganadas: 1, 3, 5, 7
  [1, "gato", "#0b8f6a", "unas orejas de gato", "a pair of cat ears", "고양이 귀를"], [3, "audifonos", "#ff5fa8", "unos audífonos", "a pair of headphones", "헤드폰을"], [5, "diablo", "#e5322d", "unos cuernitos rojos", "little red horns", "빨간 뿔을"], [7, "aletas", "#38e0d0", "unas aletas", "a pair of fins", "지느러미를"]
];
const NOM = {
  es: [["Don", "Doña", "Tío", "Licenciado", "Comadre", "Primo", "Doctora", "Coronel"], ["Moco", "Pelambre", "Chirmol", "Tembleque", "Cachete", "Gruñón", "Bostezo", "Pantufla", "Remolacha", "Eructo", "Sobaco", "Chicharrón", "Berrinche", "Cosquilla", "Trompudo", "Verruga", "Pellizco", "Panzón", "Hipo", "Ronquido"]],
  en: [["Mister", "Madam", "Uncle", "Judge", "Cousin", "Captain", "Doctor", "Aunt"], ["Booger", "Fuzzball", "Wobble", "Cheeks", "Grumbles", "Yawn", "Slipper", "Beetroot", "Burp", "Armpit", "Crackle", "Tantrum", "Tickle", "Snout", "Wart", "Pinch", "Paunch", "Hiccup", "Snore", "Noodle"]],
  ko: [["배고픈", "졸린", "수상한", "심술난", "수줍은", "떠돌이", "잘난 척하는", "엉뚱한"], ["코딱지", "털뭉치", "덜덜이", "볼따구", "투덜이", "하품이", "슬리퍼", "순무", "트림이", "겨땀이", "바삭이", "떼쟁이", "간지럼이", "주둥이", "사마귀", "꼬집이", "배불뚝이", "딸꾹이", "코골이", "국수"]]
};
const VIS = {
  es: ["Dicen que aquí se come bien.", "¿Almuerzo? No sé nada. Pero tengo hambre.", "Vengo de otro edificio. Allá ya no queda comida.", "Me perdí. ¿Hay algo de comer?", "Solo venía por una taza de azúcar.", "Oí que comés rápido. A ver."],
  en: ["I heard the food's good here.", "Lunch? No idea. But I'm starving.", "I'm from the next building. We ran out of food.", "I'm lost. Got anything to eat?", "I just came to borrow some sugar.", "They say you eat fast. Prove it."],
  ko: ["여기 음식이 맛있다며?", "도시락? 난 몰라. 근데 배고파.", "옆 동에서 왔어. 거긴 먹을 게 떨어졌거든.", "길을 잃었어. 먹을 것 좀 있어?", "설탕 한 컵만 빌리러 왔는데.", "빨리 먹는다며? 어디 보자."]
};
export const diceVisita = (L, dia) => VIS[L][dia % 6];
export const nombreVisita = (L, [a, b]) => NOM[L][0][a] + " " + NOM[L][1][b];
const s = x => [...x].filter(c => c.codePointAt(0) !== 0xfe0f).map(c => c.codePointAt(0).toString(16));
// [sí, dudoso]: lo dudoso nunca sale en ese antojo
export const CATS = {
  rojo: [s("✂🍎🍓🍒🍅🍜🦀🌹🧣🎒🪥🎈👄🧲"), s("👠☎👢🍉🍄🍕🍿🍫🍣🐔🐞🐙🚗🚑🚒🚲🏍🚀🚂🏠🏰🌈🎩✏📚⏰🎁🎸🥁🪁🤖🤡🌶👅🍑🦊")],
  amarillo: [s("☀🍋🍌🧀🌙⭐🔑🔒💡🔔"), s("👑🥭🧄🌮🍦🐶🐱🦒🕯🧽🎁🎺👶🌽🍄🍞🍔🍕🍿🍰🍯🦊🦁🐸🦉🐝🦜🦥🐿🐉🚕🚌🚲⛵🏠⛺🌻🌈🔥🧦👢⏰🧹🥁🧸🪁🏹⚡🥔🧅🍪🐪🦘🍍🦆")],
  verde: [s("🍐🥝🥑🥒🐢🐍🐊🦎🦖🐉🐸⛺🌵🌴👕👽"), s("🍋🍉🍇🍓🍒🍑🍍🍅🥕🌽🍔🌮🦆🚜🏠🌻🌹🌈📚🪁🍎🍊🥭🌷🪺")],
  animal: [s("🐶🐱🐭🐰🦊🐻🐼🦁🐯🐮🐷🐸🐵🐔🐧🦆🦉🦇🐺🐴🐝🦋🐌🐞🐜🕷🐢🐍🐙🦀🦈🐬🐳🐊🐘🦒🐪🦘🐐🐑🦙🦜🦩🦥🦔🐿🦎"), s("🍗🍣🥚🦄🐉🦖🧸🦴🪺👽🪶💀🌭🍯🤡👶👻")],
  comida: [s("🍎🍐🍊🍋🍌🍉🍇🍓🍒🥭🍍🥥🥝🍅🥑🥕🌽🥔🧅🧄🍄🥒🍞🧀🥚🍗🍔🍕🌮🌭🍿🍦🍩🍪🍫🍰🍯🍜🍣🍙"), s("🎃🥛☕🐔🐷🦀🐙🦆🐮🐰🐑🐐🦈🪺🧊🌵🦴🌶🐸🐌🐜🐟👶🌻")],
  ropa: [s("👕👖👗🧦👟👠👢🧢🎩🧤🧣"), s("👑👓👜🎒💍☂")],
  vuela: [s("✈🚀🚁🦋🐝🦉🦇🦜🪁🎈"), s("🐉🐞🦆🐔🐧🦩🦄👽👻🌙⭐☁🪶☀🏹🌈⚡🐜⚽🏀🔥🦖🪺🐿")],
  rueda: [s("🚗🚕🚌🚑🚒🚜🚲🏍🚂"), s("✈🚁🚀🎒🪑🪣🍕🍩⛵🛏")]
};
