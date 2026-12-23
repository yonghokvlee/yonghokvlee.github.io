import type { Idioma, Texto } from './logica.ts';
import { diasEntre } from './logica.ts';
/** Juego corto para hacer en casa, con cosas que ya hay. Edades: opinión nuestra. */
export type Reto = { id: string; edades: [number, number]; titulo: Texto; como: Texto };
const r = (id: string, a: number, b: number, es: [string, string], en: [string, string], ko: [string, string]): Reto => ({ id, edades: [a, b], titulo: { es: es[0], en: en[0], ko: ko[0] }, como: { es: es[1], en: en[1], ko: ko[1] } });
export const RETOS: Reto[] = [
  r('sombras', 1, 10, ['Teatro de sombras', 'Apagá la luz, prendé la linterna del teléfono y hagan animales con las manos.'], ['Shadow theater', 'Lights off, phone flashlight on, and make animals with your hands.'], ['그림자 극장', '불을 끄고 휴대폰 손전등을 켠 다음, 손으로 동물 그림자를 만들어 보세요.']),
  r('escondite-muneco', 1, 6, ['¿Dónde está el muñeco?', 'Escondé un peluche a medias y búsquenlo juntos. Después le toca a tu peque.'], ['Where is the toy?', 'Half-hide a stuffed toy and find it together. Then it’s your kid’s turn to hide it.'], ['인형 찾기', '인형을 반쯤 숨기고 함께 찾아보세요. 다음에는 아이가 숨겨요.']),
  r('cucu', 0, 2, ['Cucú con una toalla', 'Tapate la cara con una toalla y aparecé con una voz distinta cada vez.'], ['Peekaboo with a towel', 'Cover your face with a towel and pop out with a new voice each time.'], ['수건 까꿍', '수건으로 얼굴을 가렸다가 매번 다른 목소리로 나타나 보세요.']),
  r('espejo', 0, 5, ['Caras en el espejo', 'Hagan cara feliz, triste, enojada y sorprendida frente al espejo.'], ['Mirror faces', 'Make happy, sad, angry and surprised faces in the mirror.'], ['거울 표정 놀이', '거울 앞에서 기쁜, 슬픈, 화난, 놀란 표정을 지어 보세요.']),
  r('banda', 1, 7, ['Banda de cocina', 'Una olla, una cuchara de madera y una canción que les guste.'], ['Kitchen band', 'One pot, one wooden spoon and a song you like.'], ['부엌 밴드', '냄비와 나무 숟가락으로 좋아하는 노래를 연주해 보세요.']),
  r('camino', 2, 7, ['El piso es lava', 'Pongan cojines en el piso y crucen el cuarto sin tocar la lava.'], ['The floor is lava', 'Put cushions on the floor and cross the room without touching the lava.'], ['바닥은 용암', '바닥에 쿠션을 놓고 용암을 밟지 않고 건너가 보세요.']),
  r('colores', 2, 5, ['Caza de colores', 'Elijan un color y busquen cinco cosas de ese color en la casa.'], ['Color hunt', 'Pick a color and find five things in that color at home.'], ['색깔 찾기', '색 하나를 골라 집에서 그 색 물건 다섯 개를 찾아보세요.']),
  r('baile-congelado', 2, 9, ['Baile congelado', 'Pongan música y párenla de golpe. El que se mueva hace una mueca.'], ['Freeze dance', 'Play music and stop it without warning. Whoever moves has to make a silly face.'], ['얼음 춤', '음악을 틀다가 갑자기 멈춰요. 움직인 사람은 웃긴 표정 짓기!']),
  r('cuento-turnos', 4, 10, ['Cuento por turnos', 'Vos decís una frase y tu peque la siguiente, hasta que se acabe el cuento.'], ['Take turns telling a story', 'You say one sentence, your kid says the next, and so on until the end.'], ['번갈아 이야기 짓기', '한 문장씩 번갈아 말하며 끝까지 이야기를 만들어 보세요.']),
  r('barquito', 3, 9, ['Barquitos de papel', 'Doblen una hoja, háganla barco y soplen en una palangana con poca agua. Quedate cerca.'], ['Paper boats', 'Fold a sheet into a boat and blow it across a shallow basin. Stay close by.'], ['종이배', '종이배를 접어 물을 조금 담은 대야에서 불어 보세요. 어른이 곁에 있어 주세요.']),
  r('masa', 3, 9, ['Animales de masa', 'Hagan animalitos con masa de tortilla y adivinen cuál es cuál.'], ['Dough animals', 'Shape little animals from tortilla dough and guess which is which.'], ['반죽 동물', '토르티야 반죽으로 동물을 빚고 무엇인지 맞혀 보세요.']),
  r('mapa-casa', 5, 10, ['Mapa del tesoro', 'Dibujen un mapa de la casa y marquen con una X dónde está el tesoro.'], ['Treasure map', 'Draw a map of the house and mark the treasure with an X.'], ['보물 지도', '집 지도를 그리고 보물 자리에 X를 표시해 보세요.']),
  r('calcetines', 2, 6, ['Pares de calcetines', 'Mezclen los calcetines limpios y armen los pares lo más rápido que puedan.'], ['Sock pairs', 'Mix up the clean socks and match them as fast as you can.'], ['양말 짝 맞추기', '깨끗한 양말을 섞고 최대한 빨리 짝을 맞춰 보세요.']),
  r('restaurante', 3, 8, ['Restaurante en casa', 'Tu peque toma la orden y sirve la refacción. No olviden la propina: un abrazo.'], ['Home restaurant', 'Your kid takes the order and serves the snack. Tip: one hug.'], ['우리 집 식당', '아이가 주문을 받고 간식을 내와요. 팁은 포옹 한 번!']),
  r('nubes', 3, 10, ['Formas en las nubes', 'Asómense a la ventana y busquen tres animales en las nubes.'], ['Cloud shapes', 'Look out the window and find three animals in the clouds.'], ['구름 모양 찾기', '창밖 구름에서 동물 세 마리를 찾아보세요.']),
  r('burbujas', 0, 5, ['Espuma en el baño', 'A la hora del baño, háganse barbas y sombreros de espuma. No dejés solo a tu peque.'], ['Bath foam', 'At bath time, make foam beards and hats. Never leave your kid alone in the water.'], ['거품 목욕', '목욕할 때 거품으로 수염과 모자를 만들어 보세요. 아이 곁을 떠나지 마세요.']),
  r('sonidos', 1, 5, ['¿Quién hace así?', 'Hacé el sonido de un animal y que tu peque lo señale o lo imite.'], ['Who sounds like this?', 'Make an animal sound for your kid to name or copy.'], ['누구 소리일까?', '동물 소리를 내면 아이가 맞히거나 따라 해요.']),
  r('torre', 1, 6, ['Torre de vasos', 'Apilen vasos plásticos lo más alto posible y bótenlos juntos.'], ['Cup tower', 'Stack plastic cups as high as you can, then knock them down.'], ['컵 탑 쌓기', '플라스틱 컵을 높이 쌓고 함께 무너뜨려 보세요.']),
  r('carta', 5, 10, ['Carta a los abuelos', 'Escriban o dibujen una carta y mándenle una foto por WhatsApp.'], ['Letter to grandparents', 'Write or draw a letter and send a photo on WhatsApp.'], ['할머니 할아버지께 편지', '편지를 쓰거나 그려서 WhatsApp으로 사진을 보내 보세요.']),
  r('estatuas', 4, 10, ['Adiviná el oficio', 'Uno hace la mímica de un oficio y los demás adivinan.'], ['Guess the job', 'Act out a job without talking while everyone else guesses.'], ['직업 맞히기', '한 사람이 말없이 직업을 흉내 내면 나머지가 맞혀요.']),
  r('pelota-calcetin', 2, 8, ['Básquet de calcetines', 'Hagan bolas de calcetines y tírenlas a una canasta: diez tiros cada quien.'], ['Sock basketball', 'Roll socks into balls and take ten shots each at a basket.'], ['양말 농구', '양말을 말아 공을 만들고 바구니에 열 번씩 던져 보세요.']),
  r('tres-cosas', 3, 10, ['Tres cosas buenas', 'Antes de dormir, cada quien cuenta tres cosas buenas del día.'], ['Three good things', 'Before bed, everyone shares three good things from the day.'], ['좋았던 일 세 가지', '자기 전에 오늘 좋았던 일을 세 가지씩 말해 보세요.']),
  r('manos', 0, 3, ['Tortillitas con las manos', 'Canten «Tortillitas» y aplaudan juntos, primero lento y después rápido.'], ['Pat-a-cake', 'Sing and clap together, slow first and then fast.'], ['짝짜꿍', '노래하며 함께 손뼉을 쳐요. 천천히, 그다음 빠르게!']),
  r('paseo-bebe', 0, 2, ['Paseo por la casa', 'Llevá a tu bebé en brazos y nombrá diez cosas que ve.'], ['Tour of the house', 'Carry your baby and name ten things they see.'], ['집 안 산책', '아기를 안고 다니며 보이는 물건 열 가지의 이름을 말해 주세요.']),
  r('texturas', 0, 3, ['¿Suave o áspero?', 'Dejá que toque una toalla, un cojín y una cuchara, y decile cómo se siente cada cosa.'], ['Soft or rough?', 'Let them touch a towel, a cushion and a spoon, and tell them how each one feels.'], ['부드러울까, 거칠까?', '수건, 쿠션, 숟가락을 만지게 하고 어떤 느낌인지 말해 주세요.']),
  r('cancion-bajita', 0, 4, ['Canción bajita', 'Canten una canción normal, después bajito y al final solo con los labios.'], ['Quiet song', 'Sing a song normally, then softly, then only with your lips.'], ['작아지는 노래', '노래를 보통 소리로, 작게, 마지막에는 입 모양으로만 불러 보세요.']),
  r('contar-escalones', 2, 6, ['Contar pasos', 'Cuenten los pasos de la cama a la cocina. Después, como gigantes.'], ['Count steps', 'Count the steps from bed to kitchen. Then again as giants.'], ['걸음 세기', '침대에서 부엌까지 몇 걸음인지 세고, 거인 걸음으로 다시 세어 보세요.']),
  r('dibujo-ciego', 5, 10, ['Dibujo a ciegas', 'Dibujen a la familia con los ojos cerrados y vean qué salió.'], ['Blind drawing', 'Draw the family with your eyes closed and see what comes out.'], ['눈 감고 그리기', '눈을 감고 가족을 그린 다음 결과를 함께 보세요.']),
  r('noticias', 6, 10, ['Noticiero familiar', 'Graben un noticiero de un minuto con lo que pasó hoy en casa.'], ['Family news', 'Record a one-minute news show about today at home.'], ['우리 집 뉴스', '오늘 집에서 있었던 일을 1분 뉴스로 찍어 보세요.']),
  r('avion', 5, 10, ['Aviones de papel', 'Hagan dos aviones distintos y midan cuál llega más lejos.'], ['Paper planes', 'Make two different planes and measure which flies farther.'], ['종이비행기', '서로 다른 비행기 두 개를 접어 어느 것이 멀리 가는지 재 보세요.']),
  r('fotos', 0, 4, ['Álbum de caras', 'Miren fotos de la familia y digan el nombre de cada quien.'], ['Album of faces', 'Look at family photos and say everyone’s name.'], ['가족 사진 보기', '가족 사진을 보며 한 사람씩 이름을 말해 보세요.']),
  r('masajito', 0, 2, ['Masajito de pies', 'Después del baño, masajeá sus pies y contá cada dedito en voz alta.'], ['Foot rub', 'After the bath, rub their feet and count each toe out loud.'], ['발 마사지', '목욕 후 발을 주무르며 발가락을 하나씩 소리 내어 세어 주세요.']),
  r('luces', 0, 4, ['Luces por la ventana', 'Al anochecer, busquen luces por la ventana y despídanse de cada una.'], ['Window lights', 'At dusk, look for lights out the window and say good night to each.'], ['창밖 불빛', '해 질 녘 창밖 불빛을 찾아 하나씩 잘 자라고 인사해 보세요.']),
  r('mirar-techo', 0, 1, ['Mirar hacia arriba', 'Acostate al lado de tu bebé y contale qué ves en el techo.'], ['Look up together', 'Lie down next to your baby and describe what you see on the ceiling.'], ['함께 천장 보기', '아기 옆에 누워 천장에 보이는 것을 이야기해 주세요.']),
  r('bailar-brazos', 0, 2, ['Baile en brazos', 'Poné una canción y bailen pegaditos, despacio.'], ['Dance in your arms', 'Play a song and dance slowly, cheek to cheek.'], ['안고 춤추기', '노래를 틀고 아기를 안은 채 천천히 춤을 춰 보세요.']),
  r('imitar', 0, 2, ['El espejito', 'Imitá cada sonido y cada cara que haga tu bebé.'], ['Copycat', 'Copy every sound and face your baby makes.'], ['따라 하기', '아기가 내는 소리와 표정을 그대로 따라 해 보세요.']),
  r('panuelo', 0, 3, ['El pañuelo que vuela', 'Soltá un pañuelo desde arriba y miren cómo cae. Guardalo al terminar.'], ['Floating scarf', 'Drop a scarf from above and watch it fall. Put it away afterward.'], ['날아다니는 손수건', '손수건을 위에서 떨어뜨려 내려오는 것을 보세요. 끝나면 치워 주세요.']),
  r('nombre-cantado', 0, 2, ['Tu nombre cantado', 'Inventá una canción que solo diga el nombre de tu peque.'], ['Name song', 'Make up a song that only says your child’s name.'], ['우리 아이 이름 노래', '아이 이름만 나오는 노래를 지어 불러 주세요.']),
  r('cuento-voces', 0, 4, ['Cuento con voces', 'Lean un cuento y hagan una voz distinta para cada personaje.'], ['Story voices', 'Read a story with a different voice for each character.'], ['목소리 동화', '동화책을 읽으며 인물마다 다른 목소리를 내 보세요.']),
  r('gatear', 0, 2, ['Carrera a gatas', 'Gateen juntos por el pasillo, a su velocidad.'], ['Crawling race', 'Crawl down the hall together at their pace.'], ['기어가기 놀이', '아이 속도에 맞춰 함께 복도를 기어 보세요.']),
  r('susurros', 0, 3, ['Secretos al oído', 'Decile al oído tres cosas que te gustan de tu peque.'], ['Whispered secrets', 'Whisper three things you love about your child.'], ['귓속말', '아이의 어떤 점이 좋은지 세 가지를 귓속말로 들려주세요.']),
  r('cinco-sentidos', 0, 2, ['¿A qué huele?', 'Acercale una naranja y una hoja de hierbabuena para que las huela.'], ['What does it smell like?', 'Hold an orange and a mint leaf near their nose to smell.'], ['무슨 냄새일까', '오렌지와 박하 잎을 코 가까이에 대고 냄새를 맡게 해 주세요.']),
  r('sombra-mano', 0, 3, ['La sombra de la mano', 'Con la luz de una lámpara, muevan la mano cerca y lejos de la pared.'], ['Hand shadow', 'By lamplight, move your hand near and far from the wall.'], ['손 그림자', '불빛 앞에서 손을 벽에 가까이, 멀리 움직여 보세요.']),
  r('adios-cosas', 0, 3, ['Buenas noches a todo', 'Antes de dormir, despídanse de la lámpara, la puerta y los juguetes.'], ['Good night, everything', 'Before bed, say good night to the lamp, the door and the toys.'], ['모두 잘 자', '자기 전에 전등, 문, 장난감에게 잘 자라고 인사해 보세요.']),
  r('receta', 7, 10, ['Chef por un día', 'Tu peque inventa la refacción y dirige; el cuchillo y la estufa son tuyos.'], ['Chef for a day', 'Your kid invents the snack and gives orders; you handle knife and stove.'], ['오늘의 요리사', '아이가 간식을 정하고 지휘해요. 칼과 불은 어른이 맡아요.']),
  r('codigo', 7, 10, ['Mensaje secreto', 'Cambien cada letra por un número y dejen un mensaje para descifrar.'], ['Secret message', 'Swap each letter for a number and leave a message to decode.'], ['비밀 편지', '글자마다 숫자를 정해 암호 편지를 남겨 보세요.']),
  r('entrevista', 7, 10, ['Entrevista a un abuelo', 'Preguntale a alguien mayor a qué jugaba de niño. Después jueguen a eso.'], ['Interview a grandparent', 'Ask an older person what they played as a child. Then play it.'], ['할머니 할아버지 인터뷰', '어르신께 어릴 때 놀이를 여쭤 보고 함께 해 보세요.']),
  r('puente', 6, 10, ['Puente de papel', 'Hagan un puente con una hoja y prueben cuántas monedas aguanta.'], ['Paper bridge', 'Make a bridge from one sheet and see how many coins it holds.'], ['종이 다리', '종이 한 장으로 다리를 만들고 동전이 몇 개나 올라가는지 세어 보세요.']),
  r('historieta', 7, 10, ['Historieta de cuatro cuadros', 'Dibujen algo chistoso que pasó en la familia.'], ['Four-panel comic', 'Draw something funny that happened in your family.'], ['네 칸 만화', '우리 가족에게 있었던 웃긴 일을 네 칸으로 그려 보세요.']),
  r('mentira', 7, 10, ['Dos verdades y una mentira', 'Cada quien dice tres cosas y los demás adivinan cuál es mentira.'], ['Two truths and a lie', 'Everyone says three things and the others guess the lie.'], ['진짜 둘, 가짜 하나', '한 사람이 세 가지를 말하면, 나머지는 어느 것이 거짓말인지 맞혀요.']),
  r('mercado', 7, 10, ['La tienda de la casa', 'Pónganle precio a cinco cosas y paguen con billetes de papel.'], ['Home shop', 'Price five things and pay with paper money you make.'], ['우리 집 가게', '물건 다섯 개에 값을 매기고 종이돈으로 사고팔아 보세요.']),
  r('objeto-nuevo', 6, 10, ['¿Para qué más sirve?', 'Elijan un colador y digan diez usos locos.'], ['What else is it for?', 'Pick a strainer and name ten silly uses.'], ['또 어디에 쓸까', '체 하나를 골라 엉뚱한 쓰임새 열 가지를 말해 보세요.']),
  r('capsula', 7, 10, ['Cápsula del tiempo', 'Guarden una nota y un dibujo para abrir dentro de un año.'], ['Time capsule', 'Put away a note and a drawing to open in a year.'], ['타임캡슐', '쪽지와 그림을 넣어 두고 1년 뒤에 열어 보세요.']),
  r('trabalenguas', 5, 10, ['Trabalenguas', 'Digan «tres tristes tigres» cada vez más rápido, sin equivocarse.'], ['Tongue twister', 'Say “she sells seashells” faster and faster without slipping.'], ['빨리 말하기', '“간장 공장 공장장”을 점점 빠르게, 틀리지 않고 말해 보세요.']),
  r('orquesta-vasos', 5, 10, ['Orquesta de vasos', 'Pongan agua a distinta altura en tres vasos y tóquenlos con una cuchara.'], ['Glass orchestra', 'Fill three glasses to different heights and tap them with a spoon.'], ['유리컵 연주', '컵 세 개에 물을 다르게 담고 숟가락으로 살살 두드려 보세요.']),
];
/** Uno por día, el mismo durante todo el día. No se repite hasta agotar los de esa edad. */
export function retoDe(hoy: string, edad: number | null): Reto {
  const v = RETOS.filter((x) => edad === null ? x.edades[0] <= 3 && x.edades[1] >= 4 : edad >= x.edades[0] && edad <= x.edades[1]), n = v.length, d = diasEntre('2026-01-01', hoy);
  return v[(d * paso(n)) % n];
}
/** Un salto que recorre toda la lista sin seguir el orden escrito. */
export function paso(n: number): number { const mcd = (a: number, b: number): number => (b ? mcd(b, a % b) : a); let k = Math.max(1, Math.floor(n * 0.38)); while (mcd(k, n) !== 1) k++; return k; }
/** Días seguidos con algo hecho. Hoy pendiente no rompe la racha, y un día perdido por semana se perdona. */
export function racha(hechos: string[], hoy: string): number {
  const h = new Set(hechos); let n = 0, perdon = -9;
  for (let k = h.has(hoy) ? 0 : 1; k < 400; k++) {
    const f = new Date(Date.parse(hoy) - k * 864e5).toISOString().slice(0, 10);
    if (h.has(f)) n++; else { if (k - perdon < 7) break; perdon = k; }
  }
  return n;
}
export const nombreReto = (id: string, i: Idioma) => RETOS.find((x) => x.id === id)?.titulo[i];
