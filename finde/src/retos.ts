import type { Idioma, Texto } from './logica.ts';
import { diasEntre } from './logica.ts';
/** Juego corto para hacer en casa, con cosas que ya hay. Edades: opinión nuestra. */
export type Reto = { id: string; edades: [number, number]; titulo: Texto; como: Texto };
const r = (id: string, a: number, b: number, es: [string, string], en: [string, string], ko: [string, string]): Reto => ({ id, edades: [a, b], titulo: { es: es[0], en: en[0], ko: ko[0] }, como: { es: es[1], en: en[1], ko: ko[1] } });
export const RETOS: Reto[] = [
  r('sombras', 1, 10, ['Teatro de sombras', 'Apagá la luz, prendé la linterna del teléfono y hagan animales con las manos.'], ['Shadow theater', 'Lights off, phone flashlight on, and make animals with your hands.'], ['그림자 극장', '불을 끄고 휴대폰 손전등을 켜서 손으로 동물을 만들어 보세요.']),
  r('escondite-muneco', 1, 6, ['¿Dónde está el muñeco?', 'Escondé un peluche a medias y busquen juntos. Después esconde tu peque.'], ['Where is the toy?', 'Half-hide a stuffed toy and look together. Then your kid hides it.'], ['인형 찾기', '인형을 반쯤 숨기고 함께 찾아보세요. 다음에는 아이가 숨겨요.']),
  r('cucu', 0, 2, ['Cucú con una toalla', 'Tapate la cara con una toalla y aparecé con una voz distinta cada vez.'], ['Peekaboo with a towel', 'Cover your face with a towel and pop out with a new voice each time.'], ['수건 까꿍', '수건으로 얼굴을 가렸다가 매번 다른 목소리로 나타나 보세요.']),
  r('espejo', 0, 5, ['Caras en el espejo', 'Hagan cara feliz, triste, enojada y sorprendida frente al espejo.'], ['Mirror faces', 'Make happy, sad, angry and surprised faces in the mirror.'], ['거울 표정 놀이', '거울 앞에서 기쁜, 슬픈, 화난, 놀란 표정을 지어 보세요.']),
  r('banda', 1, 7, ['Banda de cocina', 'Una olla, una cuchara de madera y una canción que les guste.'], ['Kitchen band', 'One pot, one wooden spoon and a song you like.'], ['부엌 밴드', '냄비와 나무 숟가락으로 좋아하는 노래를 연주해 보세요.']),
  r('camino', 2, 7, ['El piso es lava', 'Pongan cojines en el piso y crucen el cuarto sin tocar la lava.'], ['The floor is lava', 'Put cushions on the floor and cross the room without touching the lava.'], ['바닥은 용암', '바닥에 쿠션을 놓고 용암을 밟지 않고 건너가 보세요.']),
  r('colores', 2, 5, ['Caza de colores', 'Elijan un color y busquen cinco cosas de ese color en la casa.'], ['Color hunt', 'Pick a color and find five things in that color at home.'], ['색깔 찾기', '색 하나를 골라 집에서 그 색 물건 다섯 개를 찾아보세요.']),
  r('baile-congelado', 2, 9, ['Baile congelado', 'Pongan música y paren de golpe: quien se mueve hace una mueca.'], ['Freeze dance', 'Play music and stop it suddenly: whoever moves makes a silly face.'], ['얼음 춤', '음악을 틀다가 갑자기 멈춰요. 움직인 사람은 웃긴 표정 짓기!']),
  r('cuento-turnos', 4, 10, ['Cuento por turnos', 'Vos decís una frase y tu peque la siguiente, hasta que haya un final.'], ['Take-turns story', 'You say one sentence, your kid says the next, until there is an ending.'], ['번갈아 이야기 짓기', '한 문장씩 번갈아 말하며 끝까지 이야기를 만들어 보세요.']),
  r('barquito', 3, 9, ['Barquitos de papel', 'Doblen una hoja, háganla barco y soplen en una palangana con poca agua.'], ['Paper boats', 'Fold a sheet into a boat and blow it across a shallow basin.'], ['종이배', '종이배를 접어 물을 조금 담은 대야에서 불어 보세요. 어른이 곁에 있어 주세요.']),
  r('masa', 3, 9, ['Animales de masa', 'Hagan animalitos con masa de tortilla y adivinen cuál es cuál.'], ['Dough animals', 'Shape little animals from tortilla dough and guess which is which.'], ['반죽 동물', '토르티야 반죽으로 동물을 빚고 무엇인지 맞혀 보세요.']),
  r('mapa-casa', 5, 10, ['Mapa del tesoro', 'Dibujen un mapa de la casa y marquen con una X dónde está el tesoro.'], ['Treasure map', 'Draw a map of the house and mark the treasure with an X.'], ['보물 지도', '집 지도를 그리고 보물 자리에 X를 표시해 보세요.']),
  r('calcetines', 2, 6, ['Pares de calcetines', 'Mezclen los calcetines limpios y armen los pares lo más rápido que puedan.'], ['Sock pairs', 'Mix up the clean socks and match them as fast as you can.'], ['양말 짝 맞추기', '깨끗한 양말을 섞고 최대한 빨리 짝을 맞춰 보세요.']),
  r('restaurante', 3, 8, ['Restaurante en casa', 'Tu peque toma la orden y sirve la refacción. No olviden la propina: un abrazo.'], ['Home restaurant', 'Your kid takes the order and serves the snack. Tip: one hug.'], ['우리 집 식당', '아이가 주문을 받고 간식을 내와요. 팁은 포옹 한 번!']),
  r('nubes', 3, 10, ['Formas en las nubes', 'Salgan a la ventana y busquen tres animales en las nubes.'], ['Cloud shapes', 'Go to the window and find three animals in the clouds.'], ['구름 모양 찾기', '창밖 구름에서 동물 세 마리를 찾아보세요.']),
  r('burbujas', 0, 5, ['Espuma en el baño', 'A la hora del baño, háganse barbas y sombreros de espuma.'], ['Bath foam', 'At bath time, make foam beards and hats.'], ['거품 목욕', '목욕할 때 거품으로 수염과 모자를 만들어 보세요. 아이 곁을 떠나지 마세요.']),
  r('sonidos', 1, 5, ['¿Quién hace así?', 'Hacé el sonido de un animal y que tu peque lo señale o lo imite.'], ['Who sounds like this?', 'Make an animal sound for your kid to name or copy.'], ['누구 소리일까?', '동물 소리를 내면 아이가 맞히거나 따라 해요.']),
  r('torre', 1, 6, ['Torre de vasos', 'Apilen vasos plásticos lo más alto posible y bótenlos juntos.'], ['Cup tower', 'Stack plastic cups as high as you can, then knock them down.'], ['컵 탑 쌓기', '플라스틱 컵을 높이 쌓고 함께 무너뜨려 보세요.']),
  r('carta', 5, 10, ['Carta a los abuelos', 'Escriban o dibujen una carta y mándenle una foto por WhatsApp.'], ['Letter to grandparents', 'Write or draw a letter and send a photo on WhatsApp.'], ['할머니 할아버지께 편지', '편지를 쓰거나 그려서 WhatsApp으로 사진을 보내 보세요.']),
  r('estatuas', 4, 10, ['Adiviná el oficio', 'Uno actúa un trabajo sin hablar y los demás adivinan.'], ['Guess the job', 'One person acts out a job without talking and the others guess.'], ['직업 맞히기', '한 사람이 말없이 직업을 흉내 내면 나머지가 맞혀요.']),
  r('pelota-calcetin', 2, 8, ['Básquet de calcetines', 'Hagan bolas de calcetines y enceste cada quien diez tiros en una canasta.'], ['Sock basketball', 'Roll socks into balls and take ten shots each at a basket.'], ['양말 농구', '양말을 말아 공을 만들고 바구니에 열 번씩 던져 보세요.']),
  r('tres-cosas', 3, 10, ['Tres cosas buenas', 'Antes de dormir, cada quien cuenta tres cosas buenas del día.'], ['Three good things', 'Before bed, everyone shares three good things from the day.'], ['좋았던 일 세 가지', '자기 전에 오늘 좋았던 일을 세 가지씩 말해 보세요.']),
  r('manos', 0, 3, ['Tortillitas con las manos', 'Canten «Tortillitas» y aplaudan juntos, primero lento y después rápido.'], ['Pat-a-cake', 'Sing and clap together, slow first and then fast.'], ['짝짜꿍', '노래하며 함께 손뼉을 쳐요. 천천히, 그다음 빠르게!']),
  r('paseo-bebe', 0, 2, ['Paseo por la casa', 'Llevá a tu bebé en brazos y nombrá diez cosas que ve.'], ['Tour of the house', 'Carry your baby and name ten things they see.'], ['집 안 산책', '아기를 안고 다니며 보이는 물건 열 가지의 이름을 말해 주세요.']),
  r('texturas', 0, 3, ['Suave o áspero', 'Dejá que toque una toalla, un cojín y una cuchara, y ponele nombre a cada sensación.'], ['Soft or rough', 'Let them touch a towel, a cushion and a spoon, and name how each feels.'], ['부드러워, 거칠어', '수건, 쿠션, 숟가락을 만지게 하고 느낌을 말로 알려 주세요.']),
  r('cancion-bajita', 0, 4, ['Canción bajita', 'Canten una canción normal, después bajito y al final solo con los labios.'], ['Quiet song', 'Sing a song normally, then softly, then only with your lips.'], ['작아지는 노래', '노래를 보통 소리로, 작게, 마지막에는 입 모양으로만 불러 보세요.']),
  r('contar-escalones', 2, 6, ['Contar pasos', 'Cuenten los pasos de la cama a la cocina. Después, como gigantes.'], ['Count steps', 'Count the steps from bed to kitchen. Then again as giants.'], ['걸음 세기', '침대에서 부엌까지 몇 걸음인지 세고, 거인 걸음으로 다시 세어 보세요.']),
  r('dibujo-ciego', 5, 10, ['Dibujo a ciegas', 'Dibujen a la familia con los ojos cerrados y vean qué salió.'], ['Blind drawing', 'Draw the family with your eyes closed and see what comes out.'], ['눈 감고 그리기', '눈을 감고 가족을 그린 다음 결과를 함께 보세요.']),
  r('noticias', 6, 10, ['Noticiero familiar', 'Graben un noticiero de un minuto con lo que pasó hoy en casa.'], ['Family news', 'Record a one-minute news show about today at home.'], ['우리 집 뉴스', '오늘 집에서 있었던 일을 1분 뉴스로 찍어 보세요.']),
  r('avion', 5, 10, ['Aviones de papel', 'Hagan dos aviones distintos y midan cuál llega más lejos.'], ['Paper planes', 'Make two different planes and measure which flies farther.'], ['종이비행기', '서로 다른 비행기 두 개를 접어 어느 것이 멀리 가는지 재 보세요.']),
  r('fotos', 0, 4, ['Álbum de caras', 'Miren fotos de la familia y digan el nombre de cada quien.'], ['Album of faces', 'Look at family photos and say everyone’s name.'], ['가족 사진 보기', '가족 사진을 보며 한 사람씩 이름을 말해 보세요.']),
  r('masajito', 0, 2, ['Masajito de pies', 'Después del baño, masajeá sus pies y contá cada dedito en voz alta.'], ['Foot rub', 'After the bath, rub their feet and count each toe out loud.'], ['발 마사지', '목욕 후 발을 주무르며 발가락을 하나씩 소리 내어 세어 주세요.']),
  r('luces', 0, 4, ['Luces por la ventana', 'Al anochecer, busquen luces por la ventana y despídanse de cada una.'], ['Window lights', 'At dusk, look for lights out the window and say good night to each.'], ['창밖 불빛', '해 질 녘 창밖 불빛을 찾아 하나씩 잘 자라고 인사해 보세요.']),
];
/** Uno por día, el mismo durante todo el día. No se repite hasta agotar los de esa edad. */
export function retoDe(hoy: string, edad: number | null): Reto {
  const v = RETOS.filter((x) => edad === null ? x.edades[0] <= 3 && x.edades[1] >= 4 : edad >= x.edades[0] && edad <= x.edades[1]), n = v.length, d = diasEntre('2026-01-01', hoy);
  return v[(d * paso(n)) % n];
}
/** Un salto que recorre toda la lista sin seguir el orden escrito. */
function paso(n: number): number { const mcd = (a: number, b: number): number => (b ? mcd(b, a % b) : a); let k = Math.max(1, Math.floor(n * 0.38)); while (mcd(k, n) !== 1) k++; return k; }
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
