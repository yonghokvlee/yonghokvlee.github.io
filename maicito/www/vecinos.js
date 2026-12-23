// Los ocho vecinos de la feria. Cada uno tiene su modo de ser. Tres frases para cada momento: le falta una, ganó, perdió.
export const DICEN = {
  es: {
    dama: [["Con permiso, que me falta una.", "No quiero presumir, pero me falta una.", "Vayan aplaudiendo, por favor."], ["Ay, qué pena con ustedes. Gané.", "Una nace con suerte.", "Gracias, gracias. No se levanten."], ["Fue culpa del cartón.", "Me tapaba la sombrilla.", "Yo solo vine a saludar."]],
    catrin: [["Vayan guardando su maíz.", "Me falta una. Sin prisa.", "Huele a victoria. Ah, no, es mi perfume."], ["Se puede ganar sin despeinarse.", "Era de esperarse.", "Anoten la hora, por favor."], ["Me distrajo mi propia corbata.", "Perder también tiene su estilo.", "Este sombrero no me deja oír."]],
    musico: [["Esta ya me la sé.", "Falta la última nota.", "Afinen, que ya casi."], ["¡Que suene la marimba!", "¡Otra, otra!", "Gané de oído."], ["Perdí el compás.", "Se me reventó una cuerda.", "Estaba oyendo la marimba, no las cartas."]],
    rana: [["¡Un saltito más!", "¡Croac! Me falta una.", "Ya estoy en la orilla."], ["¡De un salto!", "¡Croac, croac, croac!", "Y sin mojarme."], ["Me quedé en el charco.", "Me distrajo una mosca.", "Salté para el otro lado."]],
    valiente: [["No estoy temblando. Es el frío.", "Una sola. A mí nada me asusta.", "Que nadie respire."], ["Ni me costó. Bueno, un poquito.", "¿Quién sigue?", "Cuéntenselo a mi mamá."], ["Me dejé ganar, que conste.", "No estoy llorando. Me entró maíz.", "Quiero la revancha."]],
    sirena: [["Ya casi, ya casi...", "Escuchen cómo canto la última.", "La marea está subiendo."], ["Los tenía encantados.", "Pesqué la buena.", "Viento en popa."], ["Se me fue la onda.", "Se me fue como agua.", "Naufragué en la última."]],
    soldado: [["¡Atención! Falta una.", "Objetivo a la vista.", "Nadie se mueva."], ["Misión cumplida.", "¡Descansen!", "Reporto una victoria."], ["Retirada con dignidad.", "Me emboscaron.", "Pido refuerzos para mañana."]],
    gallo: [["¡Ya casi canto!", "Estoy calentando la voz.", "Va a amanecer."], ["¡Quiquiriquí!", "Aquí canto yo.", "Despierten, que ya gané."], ["Hoy me levanté tarde.", "Me quedé sin voz.", "Me voy a dormir con las gallinas."]],
  },
  en: {
    dama: [["Excuse me, I need just one.", "I don't like to brag, but one to go.", "You may start clapping."], ["Oh, how embarrassing. I won.", "Some of us are born lucky.", "Thank you, thank you. Don't get up."], ["I blame the board.", "My parasol was in the way.", "I only came to say hello."]],
    catrin: [["You may put your corn away.", "One to go. No rush.", "I smell victory. No, that's my cologne."], ["And not a hair out of place.", "As expected.", "Write down the time, please."], ["My own tie distracted me.", "One can lose with style too.", "I can't hear a thing under this hat."]],
    musico: [["I know how this one ends.", "Just the last note left.", "Tune up, I'm almost there."], ["Cue the marimba!", "Encore, encore!", "Won it by ear."], ["I lost the beat.", "I broke a string.", "I was listening to the marimba."]],
    rana: [["One more hop!", "Ribbit! Just one.", "I can see the shore."], ["Got it in one leap!", "Ribbit, ribbit, ribbit!", "And I stayed dry."], ["Stuck in the pond.", "A fly distracted me.", "I jumped the wrong way."]],
    valiente: [["I'm not shaking. It's cold.", "Just one. Nothing scares me.", "Nobody breathe."], ["Easy. Well, almost.", "Who's next?", "Somebody tell my mom."], ["I let you win, for the record.", "I'm not crying. It's the corn.", "I demand a rematch."]],
    sirena: [["Almost, almost...", "Listen to me sing the last one.", "The tide is rising."], ["You were all under my spell.", "Caught the big one.", "Smooth sailing."], ["The big one got away.", "It slipped through my fins.", "Shipwrecked on the last card."]],
    soldado: [["Attention! One to go.", "Target in sight.", "Nobody move."], ["Mission accomplished.", "At ease, everyone.", "Reporting one victory."], ["A dignified retreat.", "It was an ambush.", "Requesting backup for tomorrow."]],
    gallo: [["I'm about to crow!", "Warming up my voice.", "Dawn is coming."], ["Cock-a-doodle-doo!", "I do the crowing around here.", "Wake up, I won."], ["I overslept today.", "I lost my voice.", "Off to bed with the hens."]],
  },
  ko: {
    dama: [["어머, 저 하나 남았어요.", "자랑은 아닌데요, 하나 남았어요.", "미리 박수 치셔도 돼요."], ["어머, 제가 이겨 버렸네요.", "제가 원래 운이 좀 좋아요.", "고마워요. 앉아서들 축하해 주세요."], ["판을 잘못 골랐어요.", "양산에 가려서 못 봤지 뭐예요.", "전 그냥 인사나 하러 온 거예요."]],
    catrin: [["슬슬 옥수수 정리하시죠.", "하나 남았습니다. 천천히들 하세요.", "승리의 향기가 나네요. 아, 제 향수군요."], ["머리 한 올 안 헝클어졌죠?", "역시 예상대로네요.", "이 순간을 기억해 두세요."], ["제 넥타이가 멋져서 한눈팔았네요.", "질 때도 멋있게 져야죠.", "모자를 썼더니 잘 안 들려서요."]],
    musico: [["이 노래, 끝은 내가 알지.", "이제 마지막 한 음!", "자, 클라이맥스 들어갑니다."], ["마림바, 음악 주세요!", "앙코르! 앙코르!", "귀가 좋으면 이렇게 됩니다."], ["박자를 놓쳤네.", "하필 지금 줄이 끊어지냐.", "음악 듣다가 카드를 놓쳤네."]],
    rana: [["한 번만 더 폴짝!", "개굴! 하나 남았다!", "다 왔다, 다 왔어."], ["한 번에 폴짝!", "개굴개굴개굴!", "물 한 방울 안 튀기고 이겼지."], ["연못에 빠졌어.", "파리 쳐다보다가 놓쳤어.", "엉뚱한 데로 뛰었네."]],
    valiente: [["떠는 거 아니야. 추워서 그래.", "하나 남았다. 하나도 안 떨려.", "다들 숨도 쉬지 마."], ["식은 죽 먹기지. 조금 뜨겁긴 했어.", "다음 상대 누구야?", "우리 엄마한테 꼭 말해 줘."], ["이번엔 봐준 거야.", "우는 거 아니야. 눈에 옥수수 들어갔어.", "한 판 더 해!"]],
    sirena: [["거의 다 됐어요...", "마지막은 노래로 불러 드릴게요.", "느낌이 밀려와요."], ["다들 저한테 홀리셨죠?", "월척이에요!", "순풍에 돛 단 듯이 이겼네요."], ["이번 판은 물 건너갔네요.", "다 잡은 걸 놓쳤어요.", "코앞에서 가라앉았어요."]],
    soldado: [["주목! 하나 남았다!", "목표물 발견!", "모두 동작 그만!"], ["임무 완료!", "전원 쉬어!", "승리를 보고합니다!"], ["작전상 후퇴다.", "기습을 당했다.", "내일 지원군을 데려오겠다."]],
    gallo: [["곧 운다, 곧 울어!", "목 푸는 중이야.", "새벽이 온다!"], ["꼬끼오!", "여기서는 내가 제일 크게 울어.", "일어나! 내가 이겼어!"], ["오늘 늦잠 잤어.", "목이 쉬었어.", "나 먼저 자러 갈게."]],
  },
};
