// Lo que dice la voz en el viaje, también escrito, para quien juega sin sonido o acompaña al niño. En español es lo mismo que se oye.
const D = {
  rio: ["¡Un río! ¿Cómo lo cruzo?", "A river! How do I get across?", "강이에요! 어떻게 건널까요?"],
  hambre: ["¡El puma tiene hambre!", "The puma is hungry!", "퓨마가 배고파요!"],
  muro: ["¡Qué muro tan alto! ¿Cómo paso?", "What a tall wall! How do I get past?", "담이 너무 높아요! 어떻게 넘을까요?"],
  noche: ["¡Qué oscuro! No veo nada.", "It's so dark! I can't see.", "너무 깜깜해요! 아무것도 안 보여요."],
  reja: ["¡Está cerrado! ¿Cómo entro?", "It's locked! How do I get in?", "문이 잠겼어요! 어떻게 들어갈까요?"],
  siesta: ["La vaca no se despierta. ¿Qué hago?", "The cow won't wake up. What can I do?", "소가 안 일어나요. 어떻게 할까요?"],
  lluvia: ["¡Cómo llueve! Necesito taparme.", "It's pouring! I need some cover.", "비가 많이 와요! 막을 것이 필요해요."],
  calor: ["¡Qué calor! Necesito algo fresco.", "It's so hot! I need something cool.", "너무 더워요! 시원한 것이 필요해요."],
  roca: ["¡Una roca enorme! ¿Cómo la quito?", "A huge rock! How do I move it?", "커다란 바위예요! 어떻게 치울까요?"],
  abejas: ["¡Cuántas abejas! Buscan una flor.", "So many bees! They want a flower.", "벌이 많아요! 꽃을 찾고 있어요."],
  frio: ["¡Qué frío! Necesito calentarme.", "It's freezing! I need to warm up.", "너무 추워요! 몸을 녹여야 해요."],
  triste: ["El pato está triste. ¿Qué le doy?", "The duck is sad. What can I give him?", "오리가 슬퍼요. 무엇을 줄까요?"],
  lejos: ["¡Falta muchísimo! ¿En qué me voy?", "It's still so far! What can I ride?", "아직 멀었어요! 무엇을 타고 갈까요?"],
  arme: ["Junte dos sílabas y arme una palabra.", "Join two syllables to build a word.", "두 음절을 이어 낱말을 만들어 보세요."],
  noayuda: ["Esa palabra existe, pero aquí no ayuda.", "That's a real word, but it doesn't help here.", "진짜 있는 낱말이지만 여기서는 도움이 안 돼요."],
  noexiste: ["Esa palabra no la conozco. Pruebe otra.", "I don't know that word. Try another one.", "제가 모르는 낱말이에요. 다른 낱말을 만들어 보세요."],
  caminos: ["¿Por dónde voy? Busque la palabra del dibujo.", "Which way? Find the word for the picture.", "어디로 갈까요? 그림에 맞는 낱말을 찾아보세요."],
  hechizo: ["¡Me embrujaron! Cambie una sílaba.", "I'm under a spell! Change one syllable.", "마법에 걸렸어요! 음절 하나를 바꿔 보세요."],
  trueque: ["Lea qué quiero y démelo.", "Read what I want and give it to me.", "무엇을 달라는지 읽고 주세요."],
  escondite: ["¿Dónde se escondió? Lea el papelito.", "Where did they hide? Read the note.", "어디에 숨었을까요? 쪽지를 읽어 보세요."],
  piedras: ["¿Cuál va con estas? Lea y salte.", "Which one goes with these? Read and jump.", "어떤 것이 어울릴까요? 읽고 건너뛰어요."],
  globos: ["Lea los globos. ¡A volar!", "Read the balloons. Up we go!", "풍선을 읽고 하늘로 올라가요!"],
  cambio: ["¡Se movió! Lea otra vez.", "They moved! Read it again.", "자리를 옮겼어요! 다시 읽어 보세요."],
  regalo: ["¡Un regalo para usted! Lea y elija.", "A gift for you! Read and choose.", "선물이에요! 읽고 골라 보세요."],
  amigo: ["¡Un amigo nuevo! Tóquelo, y le da una idea.", "A new friend! Tap for an idea.", "새 친구예요! 누르면 도움을 줘요."],
  bien: ["¡Eso es!", "That's it!", "맞았어요!"], falta: ["Esta todavía le falta. Puede armarla en otro viaje.", "Not found yet. You can build it on another trip.", "아직 못 찾은 낱말이에요. 다른 여행에서 만들 수 있어요."],
  meta: ["Allá, al final del camino, hay fiesta.", "There’s a party at the end of the road.", "이 길 끝에서 파티가 열려요."],
  puesta: ["Esa sílaba ya está arriba.", "That syllable is already up there.", "그 음절은 이미 넣었어요."],
  si1: ["¡Funcionó!", "It worked!", "됐어요!"], si2: ["¡Qué buena idea!", "What a good idea!", "좋은 생각이에요!"], si3: ["¡Eso no me lo esperaba!", "I didn't expect that!", "이건 생각도 못 했어요!"],
  no1: ["¡Uy, así no!", "Oops, not like that!", "앗, 이건 아니네요!"], no2: ["¿Y si prueba otra cosa?", "How about something else?", "다른 것을 해 볼까요?"],
  dice: ["Decía «#». Pruebe otra vez.", "That one said “#”. Try again.", "그건 ‘#’였어요. 다시 해 보세요."],
  llevo: ["Eso es «#». Lea otra vez.", "That is “#”. Read it again.", "그건 ‘#’예요. 다시 읽어 보세요."]
};
export const dicho = (k, idioma, w = "") => D[k]?.[{ en: 1, ko: 2 }[idioma] || 0].replace("#", w) || "";

// Cuando algo no sirvió, abajo del porqué se sigue leyendo qué hacía falta.
export const conTema = (k, tema, idioma) => D[tema] && /^(no(ayuda|existe|\d)|amigo|arme|meta)$/.test(k) ? dicho(tema, idioma) : "";
