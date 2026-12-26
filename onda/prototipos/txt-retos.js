// Los doce retos y lo que cada animal dice de cómo jugó la persona. Escrito aparte en cada idioma; las cifras salen de la partida.
// Orden de siempre: rata, buey, tigre, conejo, dragón, serpiente, caballo, cabra, mono, gallo, perro, cerdo.
// d[animal] = [si falló, si fue rápida y sin fallar, si fue sin fallar pero despacio]. {s} son segundos de verdad. El buey usa txt-cosas.js.
export default {
  es: {
    ahora: "Ahora te toca a vos.", tarde: "¡Se acabó el tiempo!", mas: "¡Más rápido!", vida: "¡Una vida más!", frio: "Frío…", tibio: "Tibio…", caliente: "¡Caliente!", ahi: "¡Ahí, ahí, ahí!", pasaste: "Te pasaste.", primero: "Está en esta…", luego: "…y ahora en esta. ¿Cuál es?", mira: "Mirá bien…", cuenta: "Contá…", sale: "¡Salen!", pon: "Poné el dedo aquí", suelta: "¡Soltá!", no: ["¡Tomá!", "¡Te di!", "¡Pum!"],
    pide: ["¡Paralo en el queso!", "¿En qué palabra pienso?", "¿Cuál carta cambié?", "¡No perdás la zanahoria!", "¡Sumá {n}!", "¿Qué se tragó la amarilla?", "Seguime. ¿Dónde quedo?", "¡Tocá el color, no la palabra!", "¡Copiame! Tocame la cara.", "Soltá cuando diga ¡quiquiriquí!", "Arrastrá y soltá en el hueso", "¿Cuántas monedas quedaron?"],
    falso: ["¡Quince!", "¡Quizás!", "¡Quieto!", "¡Quién sabe!"], canta: "¡Quiquiriquí!",
    d: [
      ["Fallaste por un pelito. Sos de los que corren y el bus se les va en la cara.", "Paraste el queso a la primera vuelta. Así apagás la alarma: con los ojos cerrados y sin fallar.", "Dejaste pasar el queso esperando el momento perfecto. Igual que ese mensaje que no mandás."], [],
      ["Señalaste la carta que no era, con toda seguridad. Así das direcciones en la calle.", "Viste el cambio en {s} segundos. Pero alguien se corta el pelo y no decís nada.", "{s} segundos revisando cartas. Los «términos y condiciones» los aceptás sin leer."],
      ["Perdiste una zanahoria que tenías enfrente. ¿Y las llaves, dónde están?", "No le quitaste el ojo a un vaso. En las reuniones no sos así.", "Sabías cuál era y dudaste {s} segundos. ¿Cuándo fue la última vez que le hiciste caso a tu primera idea?"],
      ["Te pasaste. Igualito que cuando entrás a la tienda «solo a ver».", "Sumaste en {s} segundos. Pero cuando toca dividir la cuenta, te hacés el loco.", "{s} segundos para una suma. Contaste con los dedos, ¿verdad?"],
      ["Te fuiste por la serpiente de al lado. Así empezás buscando una receta y terminás viendo gatos a las dos de la mañana.", "Llegaste a la cola en {s} segundos. Así de rápido encontrás el perfil de alguien con solo el nombre.", "Lo revisaste bien antes de tocar. Los mensajes los revisás después de mandarlos."],
      ["Te perdiste en un cuadro de tres por tres. Y vos decís «yo conozco un atajo».", "Supiste dónde quedé en {s} segundos. El carro en el parqueo, en cambio, lo buscás pitando la alarma.", "Te tomaste {s} segundos. Sos de los que dicen «ya voy llegando» y no han salido."],
      ["Leíste la palabra y te dije que no la leyeras. A vos te dicen «no mirés» y volteás.", "Con prisa y sin fallar. Funcionás bajo presión; por eso dejás todo para el último día.", "Despacio y sin fallar. También les ponés punto final a los mensajes, ¿verdad?"],
      ["Te acordabas de casi todo. Así cantás también: el coro fuerte y lo demás tarareado.", "Me copiaste perfecto. ¿Cuántas de tus frases las sacaste de una serie?", "Pensaste cada movimiento. Cuando te saludan de lejos, también te quedás viendo si es a vos."],
      ["Soltaste cuando no era. Sos de los que abren el microondas cuando falta un segundo.", "Soltaste al instante. Con la alarma no sos así: «cinco minutitos más».", "Yo ya había cantado y vos seguías ahí. Así de tarde entendés los chistes."],
      ["Escarbaste donde no era, con toda la confianza. Así empiezan tus atajos.", "Encontraste un hueso enterrado en {s} segundos. ¿Y el control de la tele?", "Recorriste todo antes de decidirte. Así escogés qué ver, y se te enfría la comida."],
      ["Contaste mal las monedas. Y después decís «no sé en qué se me va el pisto». Yo sí sé.", "Ni una moneda se te fue. Te sabés al centavo quién te debe.", "Contaste bien, pero dudaste. Revisás el vuelto cuando ya saliste de la tienda."],
    ],
  },
  en: {
    ahora: "Now it's your turn.", tarde: "Time's up!", mas: "Faster!", vida: "Extra life!", frio: "Cold…", tibio: "Warm…", caliente: "Hot!", ahi: "There, there, there!", pasaste: "Too much.", primero: "It's in this one…", luego: "…and now it's in this one. Which word?", mira: "Watch closely…", cuenta: "Keep count…", sale: "Some are leaving!", pon: "Hold your finger here", suelta: "Let go!", no: ["Take that!", "Gotcha!", "Bonk!"],
    pide: ["Stop it on the cheese!", "What word am I thinking of?", "Which card did I change?", "Don't lose the carrot!", "Make {n}!", "What did the yellow one swallow?", "Follow me. Where do I end up?", "Tap the color, not the word!", "Copy me! Tap my face.", "Let go when I say cock-a-doodle-doo!", "Drag, then let go on the bone", "How many coins are left?"],
    falso: ["Cookie!", "Cuckoo!", "Cooked!", "Couldn't say!"], canta: "Cock-a-doodle-doo!",
    d: [
      ["Missed by a hair. You're the one running while the bus pulls away.", "Got the cheese on the first lap. That's how you hit snooze: eyes shut, never miss.", "You let the cheese go by, waiting for the perfect moment. Kind of like that text you haven't sent."], [],
      ["You pointed at the wrong card with total confidence. You give directions like that too.", "Spotted it in {s} seconds. But someone gets a haircut and you say nothing.", "{s} seconds checking cards. And you've never read a single “terms and conditions.”"],
      ["You lost a carrot that was right in front of you. So where are your keys?", "You never took your eyes off that cup. You're not like that in meetings.", "You knew which one, and still waited {s} seconds. When did you last trust your first guess?"],
      ["You went over. Same as when you go to the store “just to look.”", "You added that up in {s} seconds. But when it's time to split the check, you're suddenly bad at math.", "{s} seconds for one sum. You used your fingers, didn't you?"],
      ["You ended up on the wrong snake. That's how you go from a recipe to cat videos at 2 a.m.", "You found the tail in {s} seconds. That's also how fast you find someone online with just a first name.", "You double-checked before you tapped. Your texts, you check after sending."],
      ["You got lost on a three-by-three grid. And you're the one who says “I know a shortcut.”", "You had me in {s} seconds. Your car in a parking lot, you find by pressing the alarm.", "You took {s} seconds. You're the “almost there!” type who hasn't left the house."],
      ["I said don't read the word and you read the word. If someone says “don't look now,” you look.", "Fast, and not one mistake. You work well under pressure, which is why you leave everything for the last day.", "Slow, and not one mistake. You end your texts with a period, don't you?"],
      ["You remembered most of it. You sing like that too: loud chorus, mumbled verses.", "Perfect copy. How many of your best lines are from a TV show?", "You thought about every move. When someone waves from far away, you look behind you first."],
      ["You let go too soon. You open the microwave with one second left.", "You let go right away. You're not like that with your alarm.", "I'd already crowed and you were still holding on. You get jokes about that fast."],
      ["You dug in the wrong spot with full confidence. That's how your shortcuts start.", "You found a buried bone in {s} seconds. Now do the TV remote.", "You checked the whole yard before deciding. That's how you pick a show, and dinner gets cold."],
      ["You miscounted. And then it's “I don't know where my money goes.” I do.", "You didn't miss a coin. You know exactly who owes you, and how much.", "You got it right, but you hesitated. You check your change once you're already outside."],
    ],
  },
  ko: {
    ahora: "이번엔 그쪽 차례예요.", tarde: "시간 끝!", mas: "더 빨리!", vida: "목숨 하나 더!", frio: "차가워요…", tibio: "미지근해요…", caliente: "뜨거워요!", ahi: "거기, 거기, 거기!", pasaste: "넘었어요.", primero: "여기 있어요…", luego: "이번엔 여기 있어요. 뭘까요?", mira: "잘 봐요…", cuenta: "세어 봐요…", sale: "나갑니다!", pon: "여기를 꾹 누르고 있어요", suelta: "떼요!", no: ["받아라!", "맞았죠?", "뿅!"],
    pide: ["치즈에서 멈춰요!", "내가 생각한 단어는?", "어느 카드가 바뀌었게요?", "당근을 놓치지 마요!", "{n} 만들기!", "노란 뱀이 삼킨 건?", "따라와요. 나 어디 있게요?", "글자 말고 색을 눌러요!", "따라 해 봐요! 내 얼굴을 눌러요.", "'꼬끼오' 하면 손을 떼요!", "문지르다가 뼈 위에서 떼요", "엽전이 몇 개 남았게요?"],
    falso: ["꼬마!", "꼬치!", "꼬리!", "꼬불꼬불!"], canta: "꼬끼오!",
    d: [
      ["아깝게 놓쳤네요. 뛰어갔는데 눈앞에서 버스 문 닫히는 사람이죠?", "한 바퀴 만에 잡았네요. 아침에 알람도 그렇게 끄죠? 눈 감고 한 번에.", "치즈를 그냥 보냈네요. 딱 좋은 때를 기다리다가. 아직 못 보낸 그 카톡처럼요."], [],
      ["틀린 카드를 아주 자신 있게 골랐네요. 길도 그렇게 알려 주죠?", "{s}초 만에 알아챘네요. 근데 친구가 머리 자르고 온 건 왜 몰라요?", "카드는 {s}초나 살펴보네요. 약관은 한 번도 안 읽었으면서."],
      ["눈앞에 있던 당근을 놓쳤네요. 지금 이어폰 한 짝은 어디 있어요?", "컵에서 눈을 한 번도 안 뗐네요. 회의 때는 안 그러면서.", "알면서 {s}초나 망설였죠? 처음 찍은 답을 고쳤다가 틀려 본 사람이네요."],
      ["넘었네요. “구경만 할게” 하고 들어간 가게에서도 그러죠?", "{s}초 만에 더했네요. 근데 밥값 나눌 때는 왜 조용해져요?", "덧셈 하나에 {s}초. 손가락 썼죠?"],
      ["옆 뱀으로 샜네요. 레시피 찾다가 새벽 두 시에 고양이 영상 보는 사람이죠?", "{s}초 만에 꼬리를 찾았네요. 이름만 알면 인스타도 그 속도로 찾죠?", "누르기 전에 다시 확인했네요. 카톡은 보내고 나서 확인하면서."],
      ["아홉 칸에서 길을 잃었네요. 그러면서 “내가 지름길 알아” 하죠?", "{s}초 만에 찾았네요. 근데 주차한 차는 왜 매번 삑삑 눌러서 찾아요?", "{s}초 걸렸어요. “거의 다 왔어” 하면서 아직 집인 사람이죠?"],
      ["읽지 말라니까 읽었네요. “지금 돌아보지 마” 하면 바로 돌아보죠?", "급한데 하나도 안 틀렸네요. 그래서 자꾸 마감 전날 시작하는 거예요.", "천천히, 하나도 안 틀렸네요. 카톡 끝에 마침표 찍죠?"],
      ["거의 다 외웠네요. 노래도 후렴만 크게 부르고 나머지는 흥얼거리죠?", "완벽하게 따라 했네요. 요즘 하는 말 중에 드라마 대사가 몇 개예요?", "하나하나 생각하고 눌렀네요. 멀리서 누가 손 흔들면 뒤부터 돌아보죠?"],
      ["너무 빨리 뗐어요. 전자레인지 1초 남기고 여는 사람이죠?", "바로 뗐네요. 아침 알람에는 안 그러면서. “5분만 더.”", "벌써 울었는데 아직 누르고 있었어요. 농담도 집에 가서 이해하죠?"],
      ["엉뚱한 데를 아주 자신 있게 팠네요. 맛집도 감으로 들어갔다가 후회하죠?", "묻어 둔 뼈를 {s}초 만에 찾았네요. 리모컨은요?", "다 둘러보고 나서야 골랐네요. 볼 거 고르다가 밥 다 식는 사람이죠?"],
      ["엽전을 잘못 셌네요. 그러고는 “돈이 다 어디 갔지?” 하죠? 난 알아요.", "하나도 안 놓쳤네요. 누가 얼마 안 갚았는지도 다 기억하죠?", "맞히긴 했는데 망설였어요. 카드값도 다 쓰고 나서 확인하죠?"],
    ],
  },
};
