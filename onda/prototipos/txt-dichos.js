// Lo que cada animal le suelta a la persona después de adivinar. Tres por animal, escritas aparte en cada idioma, atadas a lo que acaba de pasar en su truco.
// Orden de siempre: rata, buey (usa txt-cosas.js), tigre, conejo, dragón, serpiente, caballo, cabra, mono, gallo, perro, cerdo.
export default {
  es: {
    si: ["¡Lo sabía!", "Ajá.", "Se te nota.", "Y eso que no dije todo."], no: ["Mmm. Preguntale a tu mejor amigo.", "Eso dicen todos al principio.", "Mañana me das la razón."],
    retrato: "Tu retrato, según ellos", vacio: "Cuando un animal te atine, queda aquí.", otra: "Que me lean otra vez", manda: "«{x}» Me lo dijo {a}. ¿A vos también te queda?", toca: "Tocá una para mandársela a alguien.", van: "Verdades hasta hoy: {n}", hoyte: "Hoy te lee {x}", ya: "Hoy ya te leyeron. ¿Otra?",
    d: [
      ["Primero pensaste en otro animal. Lo cambiaste para que no fuera tan fácil.", "Escogiste rapidísimo. Así pedís en los restaurantes, y después querés del plato de al lado.", "Contaste con los dedos. No te vi, pero contaste con los dedos."], [],
      ["Te aprendiste una carta en tres segundos, y no te acordás qué desayunaste.", "La buscaste como buscás el teléfono cuando lo tenés en la mano.", "Por un segundo creíste que te habías equivocado vos. Siempre creés que fuiste vos."],
      ["Te dicen «mirá aquí» y mirás ahí. Por eso te venden tantas cosas.", "Así se te pasó el año: poquito a poco y de repente.", "Me estabas viendo las orejas, pero en la cabeza tenías otra pestaña abierta."],
      ["Un número lo tocaste a la suerte para despistarme. Lindo intento.", "Te gusta creer que decidís de un solo. Para unos zapatos les preguntaste a tres personas.", "No tocaste las esquinas. En los restaurantes también pedís mesa cerca de la salida."],
      ["Decís «me da igual, escogé vos», y sí tenés un favorito.", "Escogiste, dudaste y te arrepentiste. Así mismo escribís los mensajes.", "Más que escoger, querías ganarme. Con la familia jugás igual."],
      ["Diste la vuelta larga para despistarme. A tu gente también le decís «ya voy llegando» y no has salido.", "Contaste los pasos dos veces. También te regresás a ver si echaste llave.", "Te moviste sin hacer ruido. Soy un caballo en un teléfono, pero gracias."],
      ["Leés hasta el bote del champú. No podés no leer.", "Te equivocaste y dijiste «ah, es que…» en voz alta. No había nadie.", "Cuando te apuran te enredás. Y cuando te dicen «calmate», peor."], [],
      ["Cerraste el ojo que no era. Al principio, ¿verdad?", "Hay cosas enfrente de vos que no ves. Las llaves, por ejemplo.", "Te acercaste el teléfono a la cara y volteaste a ver si alguien te estaba viendo."],
      ["Agarraste una piedra de la orilla. En el bus también buscás la ventana.", "Te perdiste contando y seguiste como si nada. Así se llega lejos.", "Yo te encontré en diez segundos. En el grupo de la familia llevan días buscándote."],
      ["Sacaste la calculadora para una resta. No le voy a contar a nadie.", "Ese número no fue a la suerte. Es una fecha.", "Hiciste la cuenta dos veces. Los mensajes también los leés dos veces… después de mandarlos."],
    ],
  },
  en: {
    si: ["Knew it!", "Mm-hm.", "It shows.", "And I was being nice."], no: ["Hmm. Ask your best friend.", "Everyone says that at first.", "You'll admit it tomorrow."],
    retrato: "You, according to them", vacio: "When an animal gets you right, it goes here.", otra: "Read me again", manda: "“{x}” {a} told me that. Is it you too?", toca: "Tap one to send it to someone.", van: "Truths so far: {n}", hoyte: "Today it's {x}", ya: "You got read today. Again?",
    d: [
      ["You thought of a different animal first. Then you switched, so it wouldn't be too easy.", "You picked fast. That's how you order food, and then you want what they're having.", "You counted on your fingers. I couldn't see you, but you counted on your fingers."], [],
      ["You memorized a card in three seconds and can't remember what you had for breakfast.", "You looked for it the way you look for your phone while you're holding it.", "For a second you thought you'd messed up. You always think it was you."],
      ["Someone says “look here” and you look there. That's how they keep selling you things.", "That's how your year went, too: a little at a time, then all at once.", "You were watching my ears, but you had another tab open in your head."],
      ["You tapped one at random to throw me off. Cute.", "You like to think you just decide. You asked three people about those shoes.", "You stayed away from the corners. At restaurants you ask for the table near the exit."],
      ["You say “I don't mind, you pick.” You mind.", "You picked, you doubted, you regretted it. That's also how you text.", "You weren't choosing, you were trying to beat me. Family game night must be fun."],
      ["You took the long way to throw me off. You also text “almost there” from your couch.", "You counted your steps twice. You also go back to check the door.", "You moved really quietly. I'm a horse in a phone, but thank you."],
      ["You read shampoo bottles. You can't not read.", "You got one wrong and said “no, wait” out loud. Nobody was there.", "Rush you and you trip. Tell you to calm down and it's worse."], [],
      ["You closed the wrong eye. At first, right?", "There are things right in front of you that you can't see. Your keys, for one.", "You put the phone up to your face, then checked if anyone was watching."],
      ["You grabbed a stone near the edge. You're a window seat person.", "You lost count and kept going like nothing happened. That's how people get far.", "I found you in ten seconds. Your family group chat has been trying for days."],
      ["You used a calculator to subtract. I won't tell anyone.", "That number wasn't random. It's a date.", "You did the math twice. You read your texts twice, too. After you send them."],
    ],
  },
  ko: {
    si: ["그럴 줄 알았어요!", "역시.", "티 나요.", "이것도 봐준 거예요."], no: ["음, 제일 친한 친구한테 물어봐요.", "다들 처음엔 아니래요.", "내일은 인정할걸요?"],
    retrato: "동물들이 본 나", vacio: "동물이 맞힌 말이 여기 쌓여요.", otra: "한 번 더 읽혀 보기", manda: "“{x}” {a}한테 들은 말이야. 너도 그래?", toca: "눌러서 친구에게 보내 보세요.", van: "지금까지 들킨 것 {n}개", hoyte: "오늘은 {x} 차례", ya: "오늘은 들켰어요. 또 할까요?",
    d: [
      ["처음엔 다른 동물이었죠? 너무 쉬울까 봐 바꿨고요.", "엄청 빨리 골랐네요. 밥 시킬 때도 그러고 옆 사람 것을 탐내죠.", "손가락으로 셌죠? 안 봤지만 손가락으로 셌어요."], [],
      ["카드는 3초 만에 외우면서 아침에 뭐 먹었는지는 기억 안 나죠?", "손에 폰 들고 폰 찾을 때 표정이었어요.", "잠깐 '내가 잘못 봤나' 했죠? 늘 자기 탓부터 하더라."],
      ["보라는 데만 보네요. 그래서 자꾸 뭘 사는 거예요.", "올해도 이렇게 지나갔죠. 조금씩, 그러다 갑자기.", "눈은 내 귀를 보는데 머릿속엔 다른 창이 하나 떠 있었어요."],
      ["하나는 나 헷갈리라고 막 눌렀죠? 귀엽네요.", "혼자 결정하는 척하지만 신발 하나 살 때도 세 명한테 물어봤잖아요.", "구석은 안 골랐네요. 식당에서는 나가기 편한 자리 앉죠?"],
      ["“아무거나 괜찮아” 하지만 사실 정해 둔 게 있죠.", "고르고, 망설이고, 후회하고. 카톡도 그렇게 보내죠?", "고른 게 아니라 날 이기려고 했네요. 명절 윷놀이 때도 그러죠?"],
      ["나 속이려고 빙 돌아갔죠? 약속 때도 집에서 “거의 다 왔어” 하고요.", "몇 칸인지 두 번 셌네요. 문 잠갔나 보러 다시 올라가는 사람이죠?", "소리 안 나게 움직였네요. 나는 폰 안에 있는 말인데, 고마워요."],
      ["샴푸 통 뒷면도 읽는 사람이네요.", "틀리고 나서 “아, 아니” 소리 냈죠? 아무도 없었는데.", "재촉하면 꼬이고, 침착하라고 하면 더 꼬이죠?"], [],
      ["처음에 반대쪽 눈 감았죠?", "바로 앞에 있어도 못 보는 게 있어요. 차 키라든가.", "폰을 얼굴에 대고 나서 누가 보나 두리번거렸죠?"],
      ["끝에 있는 돌을 골랐네요. 버스에서도 창가 앉죠?", "세다가 틀렸는데 그냥 갔죠? 그런 사람이 멀리 가요.", "나는 10초 만에 찾았는데, 가족 단톡방에서는 며칠째 찾고 있어요."],
      ["뺄셈에 계산기 썼죠? 비밀로 해 줄게요.", "그 숫자, 아무거나 아니죠? 날짜잖아요.", "계산을 두 번 했네요. 카톡도 두 번 읽죠? 보내고 나서."],
    ],
  },
};
