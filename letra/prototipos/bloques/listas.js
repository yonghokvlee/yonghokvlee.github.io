// Temas del juego de bloques. Cada renglón: dibujo (Noto Emoji), español, inglés, coreano. Un guion es que en ese idioma no entra.
const T = `
fruta|Frutas|Fruit|과일
1f96d MANGO MANGO 망고|1f347 UVA GRAPE 포도|1f350 PERA PEAR -|1f348 MELÓN MELON 멜론|1f34b LIMÓN LEMON 레몬|1f353 FRESA - 딸기|1f965 COCO - 코코넛|1f349 SANDÍA - 수박|1f95d KIWI KIWI 키위|1f34c BANANO BANANA 바나나|1f34e - APPLE 사과|1f351 - PEACH 복숭아|1f352 CEREZA CHERRY 체리|1f34d PIÑA - 파인애플|1f34a - ORANGE 오렌지
granja|En la granja|On the farm|동물 농장
1f404 VACA COW 젖소|1f986 PATO DUCK 오리|1f416 CERDO PIG 돼지|1f413 GALLO - 수탉|1f411 OVEJA SHEEP -|1f410 CABRA GOAT 염소|1f415 PERRO DOG 강아지|1f408 GATO CAT 고양이|1f983 PAVO TURKEY 칠면조|1f407 CONEJO RABBIT 토끼|1f40e - HORSE 망아지|1f425 - CHICK 병아리
fiesta|En la fiesta|At the party|생일잔치
1f36c DULCE CANDY 사탕|1f388 GLOBO - 풍선|1f382 PASTEL CAKE 케이크|1f381 REGALO GIFT 선물|1f56f VELA CANDLE 촛불|1f3b5 MÚSICA MUSIC 노래|1f451 CORONA CROWN 왕관|1f4f7 FOTO PHOTO 사진|1f964 - SODA 음료수|1f36a - COOKIE 과자|1f483 BAILE DANCE -
playa|En la playa|At the beach|바닷가
1f30a OLA WAVE 파도|2600 SOL SUN 햇빛|1f980 - CRAB 꽃게|1f41a CONCHA SHELL 조개|1f41f PEZ FISH 물고기|26f5 BARCO BOAT 돛단배|1f419 PULPO - 문어|1f42c DELFÍN - 돌고래|1f988 - SHARK 상어|1f334 PALMA PALM 야자수|1f576 LENTES SHADES 선글라스|1faa3 CUBETA BUCKET 양동이
refri|En la refri|In the fridge|냉장고 속
1f95b LECHE MILK 우유|1f9c0 QUESO CHEESE 치즈|1f95a HUEVO EGG 달걀|1f9c3 JUGO JUICE 주스|1f9ca HIELO ICE 얼음|1f345 TOMATE TOMATO 토마토|1f9c8 - BUTTER 버터|1f357 POLLO - 치킨|1f955 - CARROT 당근|1f33d ELOTE CORN 옥수수|1f9c5 - ONION 양파|1f372 SOPA SOUP 찌개
ropa|En el ropero|In the closet|옷장 속
1f462 BOTA BOOTS 부츠|1f9e2 GORRA CAP 모자|1f457 - DRESS 원피스|1f454 CAMISA SHIRT 셔츠|1f9e6 - SOCKS 양말|1f9e4 GUANTE GLOVE 장갑|1f456 - JEANS 청바지|1f9e3 - SCARF 목도리|1f45f TENIS - 운동화|1f9e5 ABRIGO COAT 외투|1f45c BOLSA PURSE 가방
cielo|En el cielo|In the sky|하늘
1f319 LUNA MOON 초승달|2601 NUBE CLOUD 구름|2b50 - STAR 별똥별|2708 AVIÓN PLANE 비행기|26a1 RAYO BOLT 번개|1f308 - - 무지개|2604 COMETA COMET 혜성|1fa81 - KITE -|1f985 ÁGUILA EAGLE 독수리|1f680 COHETE ROCKET 로켓|1f327 LLUVIA RAIN 소나기|1f989 BÚHO OWL 부엉이
calle|En la calle|On the street|길거리
1f68c BUS BUS 버스|1f6b2 BICI BIKE 자전거|1f695 TAXI TAXI 택시|1f3cd MOTO - 오토바이|1f69a CAMIÓN TRUCK 트럭|1f697 CARRO CAR 자동차|1f333 ÁRBOL TREE 나무|1f3e6 BANCO BANK 은행|1f682 TREN TRAIN 기차|26f2 FUENTE - 분수대|1f6a6 - LIGHT 신호등
ruido|Hacen ruido|They make noise|소리가 나요
1f941 TAMBOR DRUM 드럼|1f413 GALLO - 수탉|23f0 RELOJ CLOCK 시계|1f3b8 - GUITAR 기타|1f476 BEBÉ BABY 아기|1f514 - BELL -|1f41d ABEJA BEE 꿀벌|1f6a8 SIRENA SIREN 사이렌|1f4de - PHONE 전화기|1f438 SAPO FROG 개구리|1f3ba - - 나팔|1f682 TREN TRAIN 기차
miedo|Dan miedo|Scary things|무서운 것들
1f47b - GHOST 유령|1f577 ARAÑA SPIDER 거미|1f987 - BAT 박쥐|1f9df ZOMBI ZOMBIE 좀비|1f9d9 BRUJA WITCH 마녀|1f480 - SKULL 해골|1f43a LOBO WOLF 늑대|1f400 RATA RAT 생쥐|1f47d ALIEN ALIEN 외계인|1f409 DRAGÓN - -|1f988 - SHARK 상어
escuela|En la escuela|At school|교실
1f4d6 LIBRO BOOK 공책|270f LÁPIZ PENCIL 연필|1f392 - BAG 책가방|1f4cf REGLA RULER -|2702 TIJERA - 가위|1f58d CRAYÓN CRAYON 크레용|1f30d MAPA GLOBE 지구본|23f0 RELOJ CLOCK 시계|1f4ce CLIP CLIP 클립|1fa91 SILLA CHAIR 의자|1f3a8 PINTURA PAINT 물감
selva|En la selva|In the jungle|정글
1f412 MONO MONKEY 원숭이|1f981 LEÓN LION 사자|1f42f TIGRE TIGER 호랑이|1f99c LORO PARROT 앵무새|1f40a - - 악어|1f418 - - 코끼리|1f98b - - 나비|1f406 JAGUAR JAGUAR 표범|1f9a5 - SLOTH 나무늘보|1f98e IGUANA LIZARD 도마뱀|1f438 RANA FROG 개구리|1f40d - SNAKE -|1f98d GORILA - 고릴라`;
const L = T.trim().split("\n"), IX = { es: 1, en: 2, ko: 3 };
export const temas = i => Array.from({ length: L.length / 2 }, (_, k) => { const c = L[k * 2].split("|"); return { id: c[0], tit: c[IX[i]], ps: L[k * 2 + 1].split("|").map(x => x.split(" ")).filter(x => x[IX[i]] !== "-").map(x => [x[IX[i]], x[0]]) }; });
export const DIBUJOS = [...new Set(T.match(/\b[0-9a-f]{4,5}(?= )/g))];
export const TXT = {
  es: { usa: "Pasá el dedo sobre UVA", sola: "¡Se armó sola!", cae: "¡Y cayó otra!", cad: n => `¡${n} de un solo!`, una: "¡De una sola!", limpio: "¡Limpio!", sig: "Siguiente", otra: "Probar otra vez", ayuda: "Pista", atras: "Deshacer", saltar: "Saltar este", no: "Esa no va aquí", falto: "Te faltó una letra", arrastra: "Deslizá hasta la última letra", casi: ws => ws.length === 1 ? `¡Casi! Te quedó ${ws[0]}` : `Quedaron ${ws.length} palabras`, puede: p => p === 1 ? "¿Y si la borrás de una sola?" : `¿La podrás en ${p}?`, quedan: n => n === 1 ? "Queda 1 borrada" : `Quedan ${n} borradas`,
    tw: { vidas: "Abajo ves cuántas borradas te quedan", cae: "Lo que cae y se lee, se borra solo", una: "Una sola borrada para todo. ¿Con cuál empezás?", piedra: "La piedra se va cuando borrás algo a la par", oculto: "Hay letras volteadas. Borrá a la par para verlas", mist: "¿Qué tienen en común?" } },
  en: { usa: "Swipe across PEAR", sola: "It fell into place!", cae: "Down goes another!", cad: n => `${n} in one go!`, una: "All in one swipe!", limpio: "All clear!", sig: "Next", otra: "Try again", ayuda: "Hint", atras: "Undo", saltar: "Skip this one", no: "That one's not here", falto: "One letter short", arrastra: "Slide to the last letter", casi: ws => ws.length === 1 ? `So close! ${ws[0]} is left` : `${ws.length} words left`, puede: p => p === 1 ? "What if you did it in one swipe?" : `Could you do it in ${p}?`, quedan: n => n === 1 ? "1 swipe left" : `${n} swipes left`,
    tw: { vidas: "The erasers below are your swipes", cae: "Words that fall into place clear themselves", una: "One swipe for everything. Where do you start?", piedra: "Clear a word next to a stone and the stone goes too", oculto: "Some letters are face down. Clear next to them to flip them", mist: "What do they have in common?" } },
  ko: { usa: "포도를 손가락으로 쭉 그어 보세요", sola: "저절로 맞춰졌어요!", cae: "떨어지면서 또 맞았어요!", cad: n => `한 번에 ${n}개!`, una: "한 번에 끝!", limpio: "다 지웠어요!", sig: "다음", otra: "다시 해 보기", ayuda: "힌트", atras: "되돌리기", saltar: "건너뛰기", no: "여기엔 없는 단어예요", falto: "한 글자 모자라요", arrastra: "마지막 글자까지 쭉 그으세요", casi: ws => ws.length === 1 ? `아깝다! ${ws[0]} 하나 남았어요` : `단어 ${ws.length}개가 남았어요`, puede: p => p === 1 ? "한 번에 다 지울 수도 있을까요?" : `${p}번 만에도 될까요?`, quedan: n => `${n}번 남았어요`,
    tw: { vidas: "아래 지우개 개수만큼 지울 수 있어요", cae: "떨어져서 맞춰진 단어는 저절로 지워져요", una: "딱 한 번에 다 지워 보세요. 어디부터 할까요?", piedra: "돌은 바로 옆 단어를 지우면 같이 사라져요", oculto: "뒤집힌 글자는 옆을 지우면 보여요", mist: "이 단어들의 공통점은?" } },
};
