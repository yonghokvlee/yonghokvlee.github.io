// Textos en tres idiomas. Cada uno está escrito de nuevo, no traducido palabra por palabra.
export const NOMBRE = 'Plucoco';
const es = {
  jugar: 'Jugar', seguir: 'Seguir', idioma: 'Español',
  lema: 'Colgate de la fruta, soltate y ¡pluc!',
  intro: ['La noche antes de la gran merienda…', '«Desde hoy, yo soy banano.»'],
  elegir: '¿Con quién jugás?', listo: '¡Vamos!',
  animales: { coati: ['Nuno', 'Dobla mejor en el aire'], capibara: ['Bombo', 'Pesa más y sale más fuerte'], rana: ['Tilín', 'Agarra desde más lejos'], jaguar: ['Motas', 'Salta un poco más alto'] },
  guia: { salta: 'Tocá a la derecha para saltar', mueve: 'Deslizá a la izquierda para caminar', suelta: '¡Tocá otra vez para soltarte!', inclina: 'Inclinate hacia donde querés volar', zas: 'Soltate cuando la rama esté más abajo: ¡ZAS!' },
  frutas: 'frutas', faltan: 'Te faltan', todas: '¡Todas!',
  hecho: '¡Árbol pelado!', puntos: 'Puntos', tiempo: 'Rapidez', limpio: 'Sin morder verduras', record: '¡Récord nuevo!', mejor: 'Tus mejores', otra: 'Otra vez', mapa: 'Al mapa', sig: 'Siguiente',
  hojas: ['Todas las frutas', 'Las 3 doradas', (n) => `${n} puntos`],
  pausa: 'Pausa', volver: 'Volver al árbol', reiniciar: 'Empezar de nuevo', musica: 'Música', efectos: 'Efectos', guiaLarga: 'Guía de vuelo larga', creditos: 'Créditos', borrar: 'Borrar todo el avance', seguro: '¿Seguro? Se borra todo.', si: 'Sí, borrar', no: 'No',
  entrar: 'Entrar', hablar: 'Hablar', libreta: 'Rumores', cerrado: (n) => `Primero: ${n}`,
  niveles: { r1a1: 'La primera mordida', r1a2: 'Lluvia de cocos', r1a3: 'Limones con prisa', r1a4: 'Los que caminan', r1a5: 'El árbol que cruje', r1c: '¡Se llevan la canasta!', r1m: 'Bahía Banana' },
  puaj: { pepino: ['«¡Botánicamente, yo también soy fruta!»', '«¡Oiga, eso dolió!»', '«¿Otra vez yo? …¿Le gusto?»'], brocoli: ['«¡Mi peinado!»', '«Soy un coco. Un coco con volumen.»'] },
  comer: { banana: '¡Ñam!', coco: '¡Toc toc!', limon: '¡¡ÁCIDO!!', mango: 'Mmm…' }, zas: '¡ZAS!', combo: (n) => `x${n}`,
  tuca: ['Bienvenido a Isla Canasta. Pelá los árboles y llenemos la canasta para la gran merienda.', 'Ojo con los bananos muy rectos. Uno me saludó ayer.', 'Dicen que si uno insiste con el pepino, el pepino se emociona.', 'La tortuga duerme tan sabroso que contagia. Quedate quietito a su lado.', 'Tres limones sin tocar el suelo… mi prima lo hizo y todavía tiene la cara así.', '¡Los pepinos se llevaron la canasta! ¡Corré!', '¡Qué manera de correr! La canasta ya está en casa.'],
  secretos: { pepino: ['Club Pepino', 'Morder al mismo pepino tres veces… a propósito'], tortuga: ['El sueño de la tortuga', 'Dormir la siesta con ella'], limones: ['Cara de limón', 'Tres limones seguidos sin aterrizar'] }, pista: ['Insistile a quien nadie quiere.', 'Quedate quietito junto a la que duerme.', 'Tres veces ácido, sin pisar.'],
  secreto: '¡Secreto!', atrapa: '¡Atrapalos!', atrapados: 'Atrapados', bienvenida: 'La canasta de la gran merienda',
};
const en = {
  jugar: 'Play', seguir: 'Continue', idioma: 'English',
  lema: 'Grab the fruit, let go, and pluck!',
  intro: ['The night before the Big Snack…', '“From now on, I’m a banana.”'],
  elegir: 'Who’s climbing?', listo: 'Let’s go!',
  animales: { coati: ['Nuno', 'Turns better in the air'], capibara: ['Bombo', 'Heavier, so he launches harder'], rana: ['Tilín', 'Grabs from farther away'], jaguar: ['Motas', 'Jumps a little higher'] },
  guia: { salta: 'Tap on the right to jump', mueve: 'Slide on the left to walk', suelta: 'Tap again to let go!', inclina: 'Lean the way you want to fly', zas: 'Let go when the branch is lowest: ZAS!' },
  frutas: 'fruit', faltan: 'Left', todas: 'Got them all!',
  hecho: 'Tree picked clean!', puntos: 'Points', tiempo: 'Speed', limpio: 'No veggies bitten', record: 'New record!', mejor: 'Your best', otra: 'Again', mapa: 'To the map', sig: 'Next',
  hojas: ['Every fruit', 'All 3 golden ones', (n) => `${n} points`],
  pausa: 'Paused', volver: 'Back to the tree', reiniciar: 'Start over', musica: 'Music', efectos: 'Sounds', guiaLarga: 'Longer flight guide', creditos: 'Credits', borrar: 'Erase all progress', seguro: 'Are you sure? Everything goes.', si: 'Yes, erase', no: 'No',
  entrar: 'Climb', hablar: 'Talk', libreta: 'Rumors', cerrado: (n) => `First: ${n}`,
  niveles: { r1a1: 'First Bite', r1a2: 'Coconut Rain', r1a3: 'Limes in a Hurry', r1a4: 'The Ones That Walk', r1a5: 'The Creaky Tree', r1c: 'They’ve Got the Basket!', r1m: 'Banana Bay' },
  puaj: { pepino: ['“Botanically, I AM a fruit!”', '“Hey! That hurt!”', '“Me again? …Do you like me?”'], brocoli: ['“My hair!”', '“I’m a coconut. With volume.”'] },
  comer: { banana: 'Yum!', coco: 'Bonk!', limon: 'SOUR!!', mango: 'Mmm…' }, zas: 'ZAS!', combo: (n) => `x${n}`,
  tuca: ['Welcome to Basket Island! Pick the trees clean and help fill the basket for the Big Snack.', 'Watch out for very straight bananas. One waved at me yesterday.', 'They say if you keep picking the cucumber, he gets emotional.', 'That turtle’s naps are catching. Stand very still beside her.', 'Three limes without landing… my cousin did it. Her face never came back.', 'The cucumbers took the basket! Run!', 'What a chase! The basket’s home again.'],
  secretos: { pepino: ['Cucumber Club', 'Bite a cucumber three times… on purpose'], tortuga: ['The Turtle’s Dream', 'Take a nap with her'], limones: ['Lime Face', 'Three limes in a row without landing'] }, pista: ['Keep choosing the one nobody wants.', 'Stay very still beside the sleeper.', 'Three times sour, never landing.'],
  secreto: 'Secret!', atrapa: 'Catch them!', atrapados: 'Caught', bienvenida: 'The Big Snack basket',
};
const ko = {
  jugar: '시작하기', seguir: '이어 하기', idioma: '한국어',
  lema: '과일에 매달렸다가, 뽁! 하고 날아가요',
  intro: ['큰 간식날 하루 전 밤…', '“오늘부터 나도 바나나야.”'],
  elegir: '누구랑 갈까요?', listo: '출발!',
  animales: { coati: ['누노', '공중에서 방향을 잘 바꿔요'], capibara: ['봄보', '묵직해서 더 세게 날아가요'], rana: ['틸린', '조금 더 멀리서 잡아요'], jaguar: ['모타스', '조금 더 높이 뛰어요'] },
  guia: { salta: '오른쪽을 누르면 뛰어요', mueve: '왼쪽을 밀면 걸어요', suelta: '한 번 더 누르면 뽁!', inclina: '날아갈 쪽으로 몸을 기울여요', zas: '가지가 가장 많이 휘었을 때 놓으면 ¡ZAS!' },
  frutas: '과일', faltan: '남은 과일', todas: '다 땄다!',
  hecho: '나무 하나 싹쓸이!', puntos: '점수', tiempo: '빠르기', limpio: '채소 안 먹기', record: '새 최고 기록!', mejor: '내 기록', otra: '한 번 더', mapa: '지도로', sig: '다음 나무',
  hojas: ['과일 모두 따기', '황금 과일 3개', (n) => `${n}점 넘기`],
  pausa: '잠깐 멈춤', volver: '계속하기', reiniciar: '처음부터', musica: '음악', efectos: '효과음', guiaLarga: '날아갈 길 길게 보기', creditos: '만든 재료', borrar: '기록 모두 지우기', seguro: '정말 지울까요? 되돌릴 수 없어요.', si: '지우기', no: '그만두기',
  entrar: '올라가기', hablar: '말 걸기', libreta: '소문', cerrado: (n) => `먼저 「${n}」`,
  niveles: { r1a1: '첫 한 입', r1a2: '코코넛 비', r1a3: '성질 급한 라임', r1a4: '걸어 다니는 것들', r1a5: '삐걱거리는 나무', r1c: '바구니 도둑 잡기!', r1m: '바나나 만' },
  puaj: { pepino: ['“식물학적으로는 나도 열매거든?!”', '“아야! 깨물었어!”', '“또 나야? …혹시 나 좋아해?”'], brocoli: ['“내 머리!”', '“코코넛이라니까. 숱 많은 코코넛.”'] },
  comer: { banana: '냠!', coco: '통통!', limon: '으악 셔!!', mango: '으음~' }, zas: '¡ZAS!', combo: (n) => `x${n}`,
  tuca: ['바구니섬에 잘 왔다. 나무마다 과일을 따서 큰 간식날 바구니를 채워 다오.', '너무 곧은 바나나는 조심해라. 어제 하나가 나한테 인사를 하더구나.', '오이한테 자꾸 매달리면, 오이가 감동한다는 소문이 있어.', '저 거북이 낮잠은 옮는단다. 옆에서 가만히 있어 보렴.', '땅을 안 밟고 라임 세 개라… 내 사촌이 해 봤는데 아직도 얼굴이 안 펴졌어.', '오이들이 바구니를 들고 도망갔다! 어서 쫓아가!', '잘도 뛰더구나! 바구니가 돌아왔어.'],
  secretos: { pepino: ['오이 클럽', '오이를 일부러 세 번 이어서 깨물기'], tortuga: ['거북이의 꿈', '거북이 옆에서 낮잠 자기'], limones: ['라임 얼굴', '땅에 안 닿고 라임 세 개 이어 먹기'] }, pista: ['아무도 안 골라 주는 친구를 자꾸 골라 봐.', '자는 친구 옆에서 꼼짝 말고 있어 봐.', '신 걸 세 번, 땅은 밟지 말고.'],
  secreto: '숨은 이야기!', atrapa: '잡아라!', atrapados: '잡은 오이', bienvenida: '큰 간식날 바구니',
};
export const IDIOMAS = { es, en, ko };
export let L = es, cod = 'es';
export function ponerIdioma(c) { cod = IDIOMAS[c] ? c : 'es'; L = IDIOMAS[cod]; document.documentElement.lang = cod; }
export function idiomaInicial() { const n = (navigator.language || 'es').slice(0, 2); return IDIOMAS[n] ? n : 'es'; }
