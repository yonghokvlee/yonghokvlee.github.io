// Lo que piden las verduras. Cada idioma está escrito aparte.
export const PEDIDOS = {
  es: {
    titulo: 'Las verduras piden', libre: '¡A subir!', sigue: 'Seguir la subida', voy: '¡Voy!', luego: 'Ahorita no', cumplido: '¡Encargo cumplido!', otro: 'Otro encargo', plato: 'Tres pisos más cerca de un plato nuevo', cerrado: 'Ganale al jefe de su isla', todos: '¡Cumpliste los 32!',
    meta: { sube: (n) => `Subí ${n} pisos`, jefes: (n) => `Ganale a ${n} jefes seguidos`, fruta: (n) => `Comé ${n} frutas`, casi: (n) => `Pasá rozando ${n} verduras`, zas: (n) => `Hacé ${n} ¡ZAS!`, racha: (n) => `Llegá a x${n}`, oro: (n) => `Juntá ${n} frutas doradas`, frenesi: (n) => `Armá ${n} veces el ¡Pluquísimo!`, atrapa: (n) => `Atrapá ladrones ${n} veces`, susto: (n) => `Que un rayo asuste a ${n} verduras` },
    regla: { luna: 'Todo flota', noche: 'De noche', cor: 'Un solo corazón', lluvia: 'Llueve fruta', prisa: 'Sube más rápido', limpio: 'Una mordida a una verdura y se acabó', sombra: 'Tu sombra te sigue', ladron: 'Con ladrones', pepinos: 'Lleno de doradas', duro: 'Empieza rápido', panza: 'Panza vacía: comé seguido', trueno: 'Con truenos: dejales la luz a las verduras', descanso: 'Nada sube, sin apuro' },
    dice: {
      pepino: ['Prestame tus patas. Siempre quise saber qué se siente llegar hasta arriba.', 'Tengo visitas y dije que había fruta. No había fruta.', 'Aposté mi antifaz a que podés con un solo corazón. Era un buen antifaz.', 'No desayuné, no almorcé y robé una canasta vacía. Subí vos, que tenés suerte.'],
      brocoli: ['Solté un poco de gas del globo. Bastante. Ahora flota todo.', 'Practico para que no me coman. Pasame cerquita, pero sin morder.', 'De noche y flotando se ven mejor las estrellas. Andá y me contás.', 'Los rayos me esponjan el peinado. Hacé que caigan cerca de mis primos.'],
      cebolla: ['No llueve. Soy yo. Es que me emocioné.', 'Prometeme que hoy no mordés a nadie. A nadie.', '¡Corré, que ya empecé a llorar y esto sube!', 'Me da hambre cuando lloro. Lloro cuando tengo hambre. Ayudame.'],
      remolacha: ['Voy a pintar la noche. Necesito que alguien pose allá arriba.', 'Quiero pintar algo que no pare de moverse. Vos.', 'Me robaron los pinceles y se fue la luz. En ese orden.', 'Un rayo no posa dos veces. Subí y decime de qué morado era.'],
      berenjena: ['Lección uno: tu peor rival anda detrás de vos. Literalmente.', 'Lección dos: soltate justo a tiempo. Veinticinco veces.', 'Lección tres: la uno, pero a oscuras.', 'Lección cuatro, la última: quince seguidas, sin que nadie te apure.'],
      chile: ['¡La banda necesita ambiente! Cuatro fiestas y tocamos gratis.', 'Esta canción va rapidísimo. Brincá al ritmo o te deja.', 'Un corazón, una guitarra y mucho picante.', 'Gira nacional, cero presupuesto. Se come lo que se encuentra subiendo.'],
      zanahoria: ['Se me escaparon los primos otra vez. Cuatro veces, para ser exactos.', 'El tren va con oro. Bueno, con fruta dorada. Da lo mismo.', 'El tren ya salió. No, no espera.', '¡Tormenta en la vía! Asustame a cinco antes de que se suban al techo.'],
      repollo: ['Tengo setenta capas y todas tienen hambre.', 'Tres viejos amigos quieren la revancha. Les dije que vos encantado.', 'Subí siete pisos y te guardo la silla de honor.', 'Ocho pisos. Arriba ya no hay nadie enojado. Quería que lo vieras.'],
    },
  },
  en: {
    titulo: 'The veggies need a favor', libre: 'Climb!', sigue: 'Keep climbing', voy: 'On it!', luego: 'Not now', cumplido: 'Favor done!', otro: 'Another favor', plato: 'Three floors closer to a new dish', cerrado: 'Beat this island’s boss first', todos: 'All 32 favors done!',
    meta: { sube: (n) => `Climb ${n} floors`, jefes: (n) => `Beat ${n} bosses in a row`, fruta: (n) => `Eat ${n} fruit`, casi: (n) => `Brush past ${n} veggies`, zas: (n) => `Land ${n} ZINGs`, racha: (n) => `Get to x${n}`, oro: (n) => `Grab ${n} golden fruit`, frenesi: (n) => `Set off Pluckapalooza ${n} times`, atrapa: (n) => `Catch thieves ${n} times`, susto: (n) => `Spook ${n} veggies with lightning` },
    regla: { luna: 'Everything floats', noche: 'In the dark', cor: 'One heart', lluvia: 'It’s raining fruit', prisa: 'Rising faster', limpio: 'Bite one veggie and it’s over', sombra: 'Your shadow follows you', ladron: 'Thieves about', pepinos: 'Golden fruit everywhere', duro: 'Starts fast', panza: 'Empty belly: keep eating', trueno: 'Thunder: leave the light to the veggies', descanso: 'Nothing’s rising, no rush' },
    dice: {
      pepino: ['Lend me your legs. I’ve always wondered what the top is like.', 'I have guests, and I said there’d be fruit. There is no fruit.', 'I bet my mask you could do it on one heart. It was a good mask.', 'No breakfast, no lunch, and the basket I stole was empty. You climb. You’re the lucky one.'],
      brocoli: ['I let a little gas out of the balloon. A lot, actually. Now everything floats.', 'I’m practicing not getting eaten. Fly close, but no biting.', 'Stars look better at night, while floating. Go check for me.', 'Lightning does wonders for my hair. Make it land near my cousins.'],
      cebolla: ['That’s not rain. That’s me. I got emotional.', 'Promise me you won’t bite anyone today. Anyone.', 'Run! I’ve started crying and it’s filling up!', 'Crying makes me hungry. Being hungry makes me cry. Help.'],
      remolacha: ['I’m painting the night. I need someone to pose up there.', 'I want to paint something that never stops moving. You.', 'Someone stole my brushes, then the lights went out. In that order.', 'Lightning never poses twice. Go up and tell me which purple it was.'],
      berenjena: ['Lesson one: your worst rival is right behind you. Literally.', 'Lesson two: let go at exactly the right moment. Twenty-five times.', 'Lesson three: lesson one, in the dark.', 'Lesson four, the last one: fifteen in a row, with nobody rushing you.'],
      chile: ['The band needs a crowd! Four parties and we play for free.', 'This song goes really fast. Jump in time or it leaves without you.', 'One heart, one guitar, a lot of spice.', 'National tour, no budget. We eat what we find on the way up.'],
      zanahoria: ['My cousins got loose again. Four times, to be exact.', 'The train’s carrying gold. Well, golden fruit. Same thing.', 'The train’s already left. No, it doesn’t wait.', 'Storm on the tracks! Spook five of them before they climb on the roof.'],
      repollo: ['I have seventy layers and every one of them is hungry.', 'Three old friends want a rematch. I told them you’d love to.', 'Climb seven floors and the best chair is yours.', 'Eight floors. Nobody’s angry up there anymore. I wanted you to see it.'],
    },
  },
  ko: {
    titulo: '채소들의 부탁', libre: '올라가기', sigue: '이어서 올라가기', voy: '맡겨 줘요!', luego: '나중에요', cumplido: '부탁 완료!', otro: '다른 부탁 보기', plato: '새 요리가 3층만큼 가까워졌어요', cerrado: '먼저 그 섬의 대장을 이겨요', todos: '서른두 가지 부탁을 다 들어줬어요!',
    meta: { sube: (n) => `${n}층 올라가기`, jefes: (n) => `대장 ${n}명 연달아 이기기`, fruta: (n) => `과일 ${n}개 먹기`, casi: (n) => `채소 ${n}번 스쳐 지나가기`, zas: (n) => `딱 맞춰 날기 ${n}번`, racha: (n) => `연속 x${n} 만들기`, oro: (n) => `황금 과일 ${n}개 모으기`, frenesi: (n) => `뽁뽁뽁! ${n}번 터뜨리기`, atrapa: (n) => `도둑 ${n}번 잡기`, susto: (n) => `번개로 채소 ${n}번 놀래기` },
    regla: { luna: '몸이 둥둥 떠요', noche: '깜깜한 밤', cor: '하트는 딱 하나', lluvia: '과일 비가 내려요', prisa: '더 빨리 차올라요', limpio: '채소를 한 입이라도 물면 끝', sombra: '내 그림자가 따라와요', ladron: '과일 도둑 출몰', pepinos: '황금 과일이 가득', duro: '처음부터 빨라요', panza: '배고픈 층: 계속 먹어요', trueno: '천둥 층: 빛기둥은 채소에게 양보해요', descanso: '아무것도 안 쫓아와요' },
    dice: {
      pepino: ['다리 좀 빌려줘. 꼭대기에 가면 어떤 기분인지 늘 궁금했거든.', '손님이 왔는데 과일이 있다고 해 버렸어. 과일이 없어.', '네가 하트 하나로 해낸다에 내 복면을 걸었어. 아끼는 복면이야.', '아침도 굶고 점심도 굶었는데 훔친 바구니까지 비었더라. 운 좋은 네가 올라가 줘.'],
      brocoli: ['풍선 바람을 조금 뺐어. 사실은 많이. 이제 다 둥둥 떠.', '안 먹히는 연습 중이야. 가까이 지나가되 물지는 말아 줘.', '별은 밤에 떠다니면서 봐야 예쁘대. 보고 와서 말해 줘.', '번개를 맞으면 머리가 더 풍성해져. 사촌들 가까이에 떨어지게 해 줘.'],
      cebolla: ['비 아니야. 나야. 감동받아서 그래.', '오늘은 아무도 안 문다고 약속해. 아무도.', '뛰어! 내가 울기 시작해서 물이 차고 있어!', '울면 배가 고프고, 배가 고프면 울어. 도와줘.'],
      remolacha: ['밤을 그릴 거야. 저 위에서 자세 잡아 줄 모델이 필요해.', '한순간도 안 멈추는 걸 그리고 싶어. 바로 너.', '붓을 도둑맞고 불까지 나갔어. 순서대로.', '번개는 두 번 자세를 잡아 주지 않아. 올라가서 무슨 보라색이었는지 말해 줘.'],
      berenjena: ['첫째 가르침. 가장 무서운 적은 네 뒤에 있다. 진짜로.', '둘째 가르침. 딱 맞는 순간에 놓아라. 스물다섯 번.', '셋째 가르침. 첫째를 어둠 속에서 다시.', '넷째이자 마지막 가르침. 아무도 재촉하지 않을 때 열다섯 번 이어라.'],
      chile: ['우리 밴드는 분위기가 필요해! 잔치 네 번이면 공짜로 연주할게.', '이 곡은 엄청 빨라. 박자에 맞춰 안 뛰면 두고 간다.', '하트 하나, 기타 하나, 그리고 아주 매운맛.', '전국 공연인데 돈이 한 푼도 없어. 올라가면서 주워 먹자.'],
      zanahoria: ['사촌들이 또 도망갔어. 정확히 네 번.', '기차에 금이 실렸대. 아니, 황금 과일. 그게 그거지.', '기차는 벌써 떠났어. 아니, 안 기다려 줘.', '철길에 폭풍이야! 지붕에 올라타기 전에 다섯 번만 놀래 줘.'],
      repollo: ['나는 일흔 겹인데 한 겹도 빠짐없이 배고파.', '옛 친구 셋이 다시 붙재. 네가 아주 좋아할 거라고 했어.', '일곱 층만 올라오면 제일 좋은 의자를 줄게.', '여덟 층이야. 꼭대기에는 이제 화난 채소가 없어. 네가 봤으면 했어.'],
    },
  },
};
