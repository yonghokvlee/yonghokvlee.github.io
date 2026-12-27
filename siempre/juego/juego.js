// "Apretado": todo lo que pidió el vecino tiene que caber en una bolsa que se estira. Se mete y se empuja con la mano; si se fuerza, se rompe.
import './antes.js';
import {
  borde,
  S,
  W,
  x,
  I,
  cargar,
  az,
  de,
  lim,
  mez,
  rebote,
  dib,
  txt,
  caja,
  boton,
  temblar,
  chispas,
  flota,
  letreros,
  efectos,
  correr,
  dedo,
  QUIEN,
} from './lienzo.js';
import { bolsa, fiesta, NUEVAS, POR_FIESTA } from './fiestas.js';
import * as AV from './avance.js';
import * as FOTO from './foto.js';
import * as ALBUM from './album.js';
import * as V from './vueltas.js';
import * as M from './manos.js';
import * as HOY from './hoy.js';
import * as E from './entra.js';
import * as G from './guarda.js';
import { mundo, meter, paso, cima, silueta, ladoPared, R, PISO } from './blando.js';
const lengua = (() => {
  try {
    return localStorage.getItem('apretar.lengua') || navigator.language; // la que se eligió en el juego, o la del teléfono
  } catch {
    return navigator.language;
  }
})();
const IDI = /^ko/.test(lengua) ? 'ko' : /^en/.test(lengua) ? 'en' : 'es';
const L = {
  es: {
    falto: '¡No la atrapó!',
    apriete: 'Ya cabe todo: apriete suave',
    juega: 'Seguir',
    quedan: n => `y ${n} más`,
    faltan: n => (n === 1 ? 'Falta 1 cosa' : `Faltan ${n} cosas`),
    esto: '¡Ah, y esto!',
    fuerte: '¡Se le fue la mano!',
    peso: '¡Lo aplastó el peso!',
    cayo: '¡Se cayó!',
    vuelo: '¡Salió volando!',
    ultima: '¡Una más y truena!',
    relajo: '¡Qué relajo!',
    aguante: '¡Aguante ahí!',
    hoy: 'La bolsa de hoy',
    hoyCorto: 'La de hoy',
    aMedias: 'A medias',
    verFoto: 'Ver la foto',
    cuantas: '¿Cuántas cosas le caben?',
    jugar: '¡A llenarla!',
    manana: 'Mañana',
    fiestas: 'Volver a las fiestas',
    caben: n => `Le cupieron ${n} cosas`,
    aplaste: 'Hoy lo aplastado también cuenta',
    lento: '¡Más despacio!',
    suave: '¡Suave, suave!',
    pica: 'Pique la bolsa: que salga el agua',
    masabajo: 'Píquela más abajo',
    pincho: '¡Lo pinchó!',
    mitad: n => `¡Tronó! Cuenta la mitad: ${n}`,
    total3: n => `Hoy: ${n} cosas`,
    meta: n => `Meta de las 3 bolsas: ${n}`,
    logro: '¡Llegó a la meta!',
    mejor: n => `Su récord: ${n}`,
    gira: 'Tuérzala: deje el dedo puesto',
    suelta: '¡Sacuda la bolsa!',
    tira: 'Tírelo a la bolsa',
    alto: '¡Más alto!',
    toque: 'Toque la bolsa para soltarlo',
    vierta: 'No suelte: vacíe el canasto',
    saque: {
      gato: n => (n > 1 ? `Saque a los ${n} gatos` : 'Saque al último gato'),
      gallina: n => (n > 1 ? `Saque a las ${n} gallinas` : 'Saque a la última gallina'),
    },
    colado: { gato: '¡Se metieron los gatos!', gallina: '¡Se metieron las gallinas!' },
    fotos: 'Las fotos',
    vuelve: 'Seguir',
    ya: '¡Ahora!',
    lluvia: '¡Atrápelas!',
    calla: '¡Shhh!',
    espere: 'Espere el cohete…',
    mueva: 'Mueva la bolsa a los lados',
    viaje: '¡Agárrese!',
    llegamos: '¡Llegamos!',
    desperto: '¡Se despertó!',
    bache: '¡BACHE!',
    jala: ['Jale', 'para arriba'],
    danos: [
      n => `Esto no llegó bien: ${n > 1 ? 'vienen' : 'viene'} ${n}, no ${n + 1}`,
      n => `Se rasgó un poco: ${n > 1 ? 'vienen' : 'viene'} ${n}, no ${n + 1}`,
      'Esto no llegó bien',
      'Se rasgó un poco',
    ],
    mitades: 'Si la bolsa truena, pierde la mitad',
    cierre: n => `Cerrar con ${n}`,
    sigue: 'Otra fiesta',
    traer: 'Traer otra vez',
    perfecta: '¡Llegó todo lo que pidieron!',
    llegaron: n => `Llegaron ${n} de 8 encargos`,
    gente: (a, b) => `${a} invitados y los ${b} que trajeron algo`,
    apretados: '¡No cupieron todos en la foto!',
    rasgo: '¡Se rasgó!',
    sonrian: '¡Sonrían!',
    para: 'Lo que llega entero trae más gente a la fiesta',
    viene: '¡Viene más gente!',
    t1: '¡A que',
    t2: 'sí cabe!',
    mete: 'Échelo en la bolsa',
    empuja: '¡Empuje con la mano!',
    cabe: '¡SÍ CUPO!',
    uno: '¿Y ESTO?',
    con: n => `Extra, si quiere: +${n}`,
    unos: n => `¿Y ESTOS ${n}?`,
    tronó: '¡TRONÓ!',
    otra: 'Repetir',
    dejar: 'Dejarla así',
    amarrar: 'Amarrar',
    nuevo: '¡Algo nuevo!',
    nam: '¡Ñam!',
    comio: '¡Se lo comió!',
    aparte: 'Póngalos separados',
    cuac: '¡Cuac!',
    saca: 'Sacarlo',
    ay: '¡Ay!',
    miau: '¡MIAU!',
    entero: '¡LLEGÓ ENTERITO!',
    limpio: '¡TODO ENTERO!',
    hule: 'Es de hule: ¡no la suelte!',
    agua: '¡Bolsa con agua!',
    apaga: '¡Se fue la luz!',
    viento: '¡Qué ventarrón!',
    mini: '¡Todo chiquito!',
    roto: 'Se quebró…',
    fuga: '¡Se escapó!',
    cuida: 'Esto, que llegue entero',
    pii: '¡PIII!',
    pum: '¡PUM!',
    dulce: '¡DULCES!',
    total: n => `${n} cosas en una bolsa`,
    rec: '¡RÉCORD!',
  },
  en: {
    falto: 'You missed it!',
    apriete: 'All in! Press gently',
    juega: 'Continue',
    quedan: n => `${n} more`,
    faltan: n => (n === 1 ? '1 more to add' : `${n} more to add`),
    esto: 'Oh, and this!',
    fuerte: 'Too hard!',
    peso: 'Crushed by the weight!',
    cayo: 'It fell out!',
    vuelo: 'It flew away!',
    ultima: 'One more and it bursts!',
    relajo: 'WHAT A MESS!',
    aguante: 'Hold it there!',
    hoy: "Today's bags",
    hoyCorto: 'Today',
    aMedias: 'Half full',
    verFoto: 'See photo',
    cuantas: 'How many things can you fit?',
    jugar: 'Fill it up!',
    manana: 'Tomorrow',
    fiestas: 'Back to the parties',
    caben: n => `You fit ${n} things`,
    aplaste: 'Squashed things count today',
    lento: 'Easy, slow down!',
    suave: 'Gently!',
    pica: 'Poke the bag to let the water out',
    masabajo: 'Poke lower',
    pincho: 'You poked it!',
    mitad: n => `It burst! Half still count: ${n}`,
    total3: n => `Today: ${n} things`,
    meta: n => `Goal for all 3 bags: ${n}`,
    logro: 'Goal reached!',
    mejor: n => `Your best: ${n}`,
    gira: 'Twist it: press and hold',
    suelta: 'Shake the bag!',
    tira: 'Flick it into the bag',
    alto: 'Higher!',
    toque: 'Tap the bag to let go',
    vierta: 'Hold to pour the basket',
    saque: { gato: n => (n > 1 ? `Pull out ${n} cats` : 'One more cat'), gallina: n => (n > 1 ? `Pull out ${n} hens` : 'One more hen') },
    colado: { gato: 'Cats in the bag!', gallina: 'Hens in the bag!' },
    fotos: 'Photos',
    vuelve: 'Keep going',
    ya: 'Now!',
    lluvia: 'Catch!',
    calla: 'Shhh!',
    espere: 'Wait for the firework…',
    mueva: 'Slide the bag side to side',
    viaje: 'Hold on!',
    llegamos: 'We made it!',
    desperto: 'You woke them up!',
    bache: 'BUMP!',
    jala: ['Pull', 'up'],
    danos: [
      n => `These didn’t make it: +${n}, not +${n + 1}`,
      n => `It tore a little: +${n}, not +${n + 1}`,
      'These didn’t make it',
      'It tore a little',
    ],
    mitades: 'If the bag bursts, you lose half',
    cierre: n => `Close with ${n}`,
    sigue: 'Next party',
    traer: 'Bring another',
    perfecta: 'Every wish made it!',
    llegaron: n => `${n} of 8 wishes made it`,
    gente: (a, b) => `${a} guests, plus the ${b} who brought something`,
    apretados: 'Not everyone fit in the picture!',
    rasgo: 'It ripped!',
    sonrian: 'Smile!',
    para: 'Whatever arrives whole brings more guests',
    viene: 'More guests!',
    t1: 'I Bet',
    t2: 'It Fits!',
    mete: 'Drop it in the bag',
    empuja: 'Push it down!',
    cabe: 'IT FITS!',
    uno: 'THIS TOO?',
    con: n => `Optional bonus: +${n}`,
    unos: n => `THESE ${n} TOO?`,
    tronó: 'IT BURST!',
    otra: 'Try again',
    dejar: 'Leave it like this',
    amarrar: 'Tie it',
    nuevo: 'New!',
    nam: 'Nom!',
    comio: 'Eaten!',
    aparte: 'Pack them far apart',
    cuac: 'Quack!',
    saca: 'Take it out',
    ay: 'Ouch!',
    miau: 'MEOW!',
    entero: 'IT MADE IT!',
    limpio: 'NOTHING BROKE!',
    hule: "Rubber bag: don't let go!",
    agua: 'Bag full of water!',
    apaga: 'Power cut!',
    viento: 'So windy!',
    mini: 'Everything is tiny!',
    roto: 'It broke…',
    fuga: 'It got away!',
    cuida: 'Keep this one whole',
    pii: 'HONK!',
    pum: 'POP!',
    dulce: 'CANDY!',
    total: n => `${n} things in one bag`,
    rec: 'NEW RECORD!',
  },
  ko: {
    rasgo: '찢어졌어요!',
    gente: (a, b) => `손님 ${a}명, 물건을 가져온 이웃 ${b}명`,
    apretados: '사진에 다 못 들어왔어요!',
    falto: '놓쳤어요!',
    apriete: '다 들어갔어요. 살살 누르세요',
    juega: '계속하기',
    quedan: n => `${n}개 더`,
    faltan: n => `아직 ${n}개 남았어요`,
    esto: '아, 이것도요!',
    fuerte: '너무 세게 눌렀어요!',
    peso: '무거워서 눌렸어요!',
    cayo: '떨어졌어요!',
    vuelo: '날아갔어요!',
    ultima: '한 번 더 찢어지면 터져요!',
    relajo: '엉망이에요!',
    aguante: '그대로 버텨요!',
    hoy: '오늘의 봉지',
    hoyCorto: '오늘',
    aMedias: '담던 봉지',
    verFoto: '사진 보기',
    cuantas: '몇 개까지 들어갈까요?',
    jugar: '담아 보기',
    manana: '내일은',
    fiestas: '잔치로 돌아가기',
    caben: n => `${n}개나 담았어요`,
    aplaste: '찌그러져도 개수에 들어가요',
    lento: '천천히요!',
    suave: '살살요!',
    pica: '봉지를 콕 찔러 물을 빼요',
    masabajo: '더 아래를 찔러요',
    pincho: '찔렀어요!',
    mitad: n => `터졌어요! 절반인 ${n}개만 세요`,
    total3: n => `오늘 ${n}개`,
    meta: n => `봉지 3개로 모두 ${n}개 담기`,
    logro: '목표 달성!',
    mejor: n => `최고 기록 ${n}개`,
    gira: '꾹 누르고 있으면 비틀려요',
    suelta: '봉지를 흔들어 주세요!',
    tira: '봉지로 휙 던져요',
    alto: '더 높이요!',
    toque: '봉지를 톡 치면 떨어져요',
    vierta: '꾹 누르고 있으면 쏟아져요',
    saque: {
      gato: n => (n > 1 ? `고양이 ${n}마리를 꺼내세요` : '한 마리 남았어요'),
      gallina: n => (n > 1 ? `닭 ${n}마리를 꺼내세요` : '한 마리 남았어요'),
    },
    colado: { gato: '고양이가 들어갔어요!', gallina: '닭이 들어갔어요!' },
    fotos: '잔치 사진',
    vuelve: '이어서 하기',
    ya: '지금!',
    lluvia: '받아요!',
    calla: '쉿!',
    espere: '폭죽을 기다리세요…',
    mueva: '봉지를 옆으로 끌어요',
    llegamos: '도착했어요!',
    viaje: '꽉 잡아요!',
    desperto: '이웃이 깼어요!',
    bache: '덜컹!',
    jala: ['', '위로 빼 주세요'],
    danos: [
      n => `깨진 게 있어서 손님이 ${n + 1}명 말고 ${n}명 와요`,
      n => `조금 찢어져서 손님이 ${n + 1}명 말고 ${n}명 와요`,
      '이건 무사하지 못했어요',
      '봉지가 조금 찢어졌어요',
    ],
    mitades: '봉지가 터지면 절반을 잃어요',
    cierre: n => `${n}개로 끝내기`,
    sigue: '다음 잔치로',
    traer: '다시 가져오기',
    perfecta: '부탁한 물건이 다 왔어요!',
    llegaron: n => `부탁한 물건 8개 중 ${n}개가 왔어요`,
    sonrian: '자, 웃어요!',
    para: '멀쩡하게 가져가면 손님이 더 와요',
    viene: '손님이 더 와요!',
    t1: '어떻게든',
    t2: '들어가요!',
    mete: '봉지에 넣어 주세요',
    empuja: '손으로 눌러요!',
    cabe: '다 들어갔다!',
    uno: '이것도 넣어요?',
    con: n => `더 넣고 싶으면 +${n}`,
    unos: n => `${n}개 더 넣어요?`,
    tronó: '터졌다!',
    otra: '다시 담기',
    dejar: '이대로 가기',
    amarrar: '묶기',
    nuevo: '새 물건이에요!',
    nam: '냠!',
    comio: '먹어 버렸어요!',
    aparte: '서로 멀리 담으세요',
    cuac: '꽥!',
    saca: '도로 빼기',
    ay: '아야!',
    miau: '야옹!',
    entero: '무사히 담았어요!',
    limpio: '하나도 안 깨졌어요!',
    hule: '고무 봉지예요. 놓지 마세요!',
    agua: '물이 든 봉지!',
    apaga: '정전이에요!',
    viento: '바람이 세요!',
    mini: '다 조그매요!',
    roto: '깨졌어요…',
    fuga: '도망갔어요!',
    cuida: '이건 깨지면 안 돼요',
    pii: '빵빵!',
    pum: '펑!',
    dulce: '사탕이다!',
    total: n => `한 봉지에 ${n}개`,
    rec: '신기록!',
  },
}[IDI];
// nombre: [dibujo, ancho en la bolsa, suave, cuánto se queda aplastado]
const C = {
  pan: ['b-pan', 128, 0.85, 0.35],
  leche: ['b-leche', 48, 0.4, 0.2],
  tomate: ['b-tomate', 50, 0.7, 0.4],
  pez: ['b-pez', 96, 0.75, 0.4],
  lata: ['b-lata', 48, 0.05, 0],
  sandia: ['b-sandia', 88, 0.2, 0.08],
  banano: ['b-banano', 86, 0.55, 0.3],
  huevos: ['b-huevos', 88, 0.1, 0],
  agua: ['b-agua', 40, 0.6, 0.4],
  cereal: ['b-cereal', 74, 0.55, 0.4],
  chorizo: ['b-chorizo', 104, 0.9, 0.5],
  maceta: ['b-maceta', 104, 0.3, 0.15],
  balon: ['r-balon', 92, 0.65, 0.2],
  gato: ['gato', 112, 0.9, 0.3],
  pinata: ['pinata', 132, 0.6, 0.3],
  ovillo: ['r-ovillo', 88, 0.9, 0.6],
  tortuga: ['r-tortuga', 96, 0.15, 0],
  guitarra: ['r-guitarra', 128, 0.35, 0.15],
  taxi: ['r-taxi', 118, 0.5, 0.3],
  manguera: ['r-manguera', 88, 0.9, 0.5],
  cubeta: ['r-cubeta', 86, 0.3, 0.2],
  moto: ['r-moto', 124, 0.4, 0.25],
  corazon: ['r-corazon', 84, 0.95, 0.3],
  mazorca: ['r-mazorca', 76, 0.2, 0.05],
  taza: ['r-taza', 70, 0.05, 0],
  trompo: ['r-trompo', 74, 0.1, 0],
  sandiaR: ['b-sandia-rota', 84, 0.6, 0.45],
  huevosR: ['b-huevos-rota', 74, 0.9, 0.6],
  tomateR: ['b-tomate-rota', 46, 0.9, 0.6],
  palomitas: ['b-palomitas', 84, 0.9, 0.6],
  pato: ['b-pato', 92, 0.9, 0.1],
  paraguas: ['b-paraguas', 78, 0.15, 0.05],
  paraguasA: ['b-paraguas-abierto', 132, 0.7, 0.25],
  gallina: ['b-gallina', 98, 0.7, 0.2],
  huevo: ['b-huevo', 34, 0.1, 0],
  huevoR: ['b-huevos-rota', 40, 0.9, 0.6],
  radio: ['d-radio', 92, 0.08, 0],
  pecera: ['d-pecera', 84, 0.1, 0],
  cohetes: ['b-cohetes', 72, 0.15, 0],
  escoba: ['b-escoba', 46, 0.25, 0.1],
  pastel: ['b-pastel', 90, 0.5, 0.2],
  pastelR: ['b-pastel-rota', 92, 0.9, 0.6],
  campana: ['r-campana', 80, 0.08, 0],
  farol: ['d-farol', 84, 0.1, 0],
  barrilete: ['r-barrilete', 104, 0.6, 0.2],
};
// Lo que se parte en dos: el dibujo roto se recorta del entero, con un corte en zigzag.
const PARTE = ['leche', 'agua', 'taza', 'maceta', 'cereal', 'escoba', 'guitarra', 'pinata', 'radio', 'farol'],
  partir = () => {
    for (const k of PARTE) {
      const [d, an] = C[k],
        i = I[d],
        w = i.width,
        h = i.height,
        l = document.createElement('canvas'),
        q = l.getContext('2d'),
        M = Math.round(Math.max(w, h) * 0.12),
        z = Array.from({ length: 8 }, (_, j) => [(j / 7) * w, h * (0.5 + (j % 2 ? 0.07 : -0.07))]);
      l.width = w + 2 * M;
      l.height = h + 2 * M;
      for (const s of [-1, 1]) {
        q.save();
        q.translate(M + w / 2 + s * w * 0.07, M + h / 2 + s * h * 0.05);
        q.rotate(s * 0.16);
        q.translate(-w / 2, -h / 2);
        q.beginPath();
        q.moveTo(0, h * (s < 0 ? -0.2 : 1.2));
        for (const e of z) q.lineTo(...e);
        q.lineTo(w, h * (s < 0 ? -0.2 : 1.2));
        q.closePath();
        q.clip();
        q.drawImage(i, 0, 0);
        q.globalCompositeOperation = 'source-atop';
        q.beginPath();
        z.forEach((e, j) => (j ? q.lineTo(...e) : q.moveTo(...e)));
        q.lineWidth = w * 0.07;
        q.lineJoin = 'round';
        q.strokeStyle = '#fff4e0';
        q.stroke();
        q.restore();
      }
      I[d + '-parte'] = l;
      C[k + 'R'] = [d + '-parte', an, 0.6, 0.4];
    }
    C.guitarraGR = [C.guitarraR[0], C.guitarraR[1] * 1.5, 0.6, 0.4];
    C.lecheGR = [C.lecheR[0], C.lecheR[1] * 2.1, 0.6, 0.4];
  };
// Todo lo pedido se puede perder: se quiebra, se escapa o se lo comen.
// Lo que se va por su cuenta si es lo pedido y lo maltratan.
const HUYE = { pato: 1, tortuga: 1, gallina: 1, gato: 1, gatoG: 1 },
  VUELA = { trompo: 1, campana: 1, barrilete: 1, balon: 1 };
const EXTRA = [
  'pato',
  'gallina',
  'radio',
  'cohetes',
  'pastel',
  'barrilete',
  'campana',
  'taxi',
  'guitarra',
  'corazon',
  'moto',
  'pinata',
  'ovillo',
  'tortuga',
  'cubeta',
  'maceta',
  'balon',
  'gato',
  'sandia',
]; // lo grande: el antojo de cada vecino y los "¿y esto?"
const FORMA = [
    [128, 270],
    [128, 270],
    [150, 330],
    [128, 270],
    [102, 232],
    [138, 286],
    [150, 318],
    [116, 250],
  ],
  COLOR = [
    ['#0d7f9e', '#7fdcf0', '#0f86a6'],
    ['#0d7f9e', '#7fdcf0', '#0f86a6'],
    ['#7fb3c4', '#ffffff', '#6d9db0'],
    ['#3a8f3f', '#b5efa6', '#338a3b'],
    ['#c9781a', '#ffdf9a', '#c5771c'],
    ['#6a4fc0', '#cdbdff', '#654bbb'],
  ];
const cerrada = k => (NUEVAS.find(v => v[0] === k)?.[1] ?? -1) > Math.max(nivel, avance.max);
const lee = k => {
    try {
      return +localStorage.getItem('apretar.' + k) || 0;
    } catch {
      return 0;
    }
  },
  pon = (k, v) => {
    try {
      localStorage.setItem('apretar.' + k, v);
    } catch {}
  };
const BX = W / 2,
  BANDA = 636;
const avance = AV.leer();
AV.retomar(avance);
let estreno = null,
  repetia = G.leer(2, s => !s.casa && avance.r[s.n]) || (avance.f == null ? null : G.leer(0, s => s.n === avance.n && avance.r[s.n])),
  nivel = repetia?.n ?? avance.n, // cerró a media repetición: sigue ahí
  modo = 'juego',
  portada = true,
  reto = null, // la bolsa de hoy, si se está jugando
  T = 0,
  g = null,
  va = null,
  m = null,
  mano = null,
  letra = null,
  resto = 0;
let dedoEn = null, // dónde está el dedo, si está puesto
  dAlto = 0,
  baj = 56;
if (repetia) delete avance.f; // estaba repitiendo una desde la foto: primero se termina esa
const SIL = {};
const orilla = k => {
  const s = sil(k);
  if (s.or) return s.or;
  const l = document.createElement('canvas'),
    W1 = (l.width = 48),
    H1 = (l.height = Math.max(8, Math.round((48 * s.h) / s.w))),
    q = l.getContext('2d', { willReadFrequently: true });
  q.drawImage(I[C[k][0]], 0, 0, W1, H1);
  const d = q.getImageData(0, 0, W1, H1).data,
    p = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * 6.283,
      u = Math.cos(a),
      v = Math.sin(a);
    let m1 = -1e9,
      b = null;
    for (let y = 0; y < H1; y++)
      for (let z = 0; z < W1; z++)
        if (d[(y * W1 + z) * 4 + 3] > 150) {
          const e = z * u + y * v;
          if (e > m1) {
            m1 = e;
            b = [z, y];
          }
        }
    if (b) p.push([((b[0] + 0.5) / W1) * s.w - s.w / 2 + s.dx, ((b[1] + 0.5) / H1) * s.h - s.h / 2 + s.dy]);
  }
  return (s.or = p);
};
const alto = c => {
  let y = 1e9,
    X = c.x;
  const k = c.chico || 1;
  for (const [a, b] of orilla(c.k)) {
    const v = c.y + (c.M[2] * a + c.M[3] * b) * k;
    if (v < y) {
      y = v;
      X = c.x + (c.M[0] * a + c.M[1] * b) * k;
    }
  }
  return [y, X];
}; // lo más alto que se ve
const tope = libre => {
  let y = 1e9,
    X = BX,
    q = null;
  for (const c of g.w.cs) {
    if (libre && c.k === g.jefe && !c.extra) continue;
    const [a0, b] = alto(c),
      a = Math.max(a0, Math.min(...c.ps.map(p => p.y)) - R - 14); // una puntita no cuenta
    if (a < y) {
      y = a;
      X = b;
      q = c;
    }
  }
  return { y, x: X, c: q };
};
const sil = k => (SIL[k] ||= silueta(I[C[k][0]], C[k][1] * 1.8, k === 'escoba')),
  area = k => sil(k).bol.length;
const decir = (s, c = '#fff', n = 50, d = 1.1, y = 420) => {
  letra = { s, c, n, d, t: 0, y };
};
// ---- clientes ----
// Hay vecindades malas: si se tocan un rato, uno se come al otro.
const hambre = () => (g.cinta.length ? 7 : 4.2) + 2 * Math.min(3, fallos);
const COME = { gato: ['pez', 'leche', 'chorizo'], gatoG: ['pez', 'leche', 'chorizo'], gallina: ['mazorca', 'cereal', 'pan', 'palomitas'] };
let misma = null,
  fallos = 0,
  ultimas = [],
  dadas = [];
for (const [k, f] of [
  ['leche', 2.1],
  ['sandia', 1.75],
  ['gato', 1.6],
  ['huevos', 1.6],
  ['pastel', 1.7],
  ['guitarra', 1.5],
])
  C[k + 'G'] = [C[k][0], C[k][1] * f, C[k][2], C[k][3]];
function pedido(n, tope) {
  const b = bolsa(n);
  if (n === 0) return Object.assign(['sandia', 'balon', 'pan', 'leche', 'taxi', 'gato'], { jefe: b.j });
  if (b.l) return Object.assign([...b.l], { jefe: b.j, come: null });
  if (b.rara !== 'mini') return arma(n, tope, b.j, b.come || null);
  const m = Object.keys(PASA)
    .filter(k => C[k] && !cerrada(k) && k !== b.j && !/[RGA]$|palomitas|^huevo$|gato|gallina|cohetes/.test(k))
    .sort(() => Math.random() - 0.5)
    .slice(0, 19);
  m.splice(3, 0, b.j);
  return Object.assign(m, { jefe: b.j, come: null });
}
function arma(n, tope, jefe, come) {
  const todo = Object.keys(C).filter(
      k =>
        k !== jefe &&
        k !== come &&
        k !== estreno &&
        !(COME[k] || []).includes(jefe) &&
        !(n < 9 && come && (COME[k] || COME[come].includes(k))) &&
        !cerrada(k) &&
        !/[RGA]$|palomitas|corazon|^huevo$/.test(k),
    ),
    meta = tope * Math.min(1.16, 1.02 + n * 0.012) * (1 - 0.1 * Math.min(3, fallos));
  let me = null;
  for (let v = 0; v < 60; v++) {
    const l = estreno && estreno !== come ? [estreno] : [];
    let a = area(jefe) + (come ? area(come) : 0) + (l.length ? area(estreno) : 0);
    for (let i = 0; i < 30; i++) {
      const nv = todo.filter(z => PASA[z] && !vistas[z] && !l.includes(z)),
        k = i < 2 && nv.length ? de(nv.slice(0, 5)) : de(todo);
      if (l.includes(k) || a + area(k) > meta + 6) continue;
      l.push(k);
      a += area(k);
    }
    const e = Math.abs(meta - a) + Math.abs(l.length - 5) * 3 + l.filter(k => ultimas.includes(k)).length * 7;
    if (!me || e < me.e) me = { l, e };
  }
  ultimas = [...ultimas, ...me.l].slice(-10);
  estreno = null;
  me.l.splice(n < 3 ? 1 : 1 + ((Math.random() * (me.l.length - 2)) | 0), 0, jefe);
  if (come) me.l.splice((Math.random() * 3) | 0, 0, come);
  return Object.assign(me.l, { jefe, come });
}
const ranura = () => (reto ? 1 : nivel !== avance.n ? 2 : 0);
let hoyMedia = null; // la de hoy quedó a medias: se dice en la portada
function cliente() {
  if (portada) hoyMedia = G.leer(1, s => s.d === HOY.dia() && s.cs.length > 0);
  const B = reto || bolsa(nivel),
    media = nivel || reto ? G.leer(ranura(), s => (reto ? s.d === reto.d && s.i === reto.i : s.n === nivel) && s.cs.every(c => C[c[0]])) : null,
    es = (estreno = !media && B.nueva && B.nueva !== B.j ? B.nueva : null),
    [an, bo] = FORMA[B.f],
    l = media
      ? Object.assign([...media.l], { jefe: media.jefe ?? null, come: media.come })
      : reto
        ? Object.assign(B.l.slice(0, 4), { jefe: null })
        : misma?.n === nivel && fallos
          ? Object.assign([...misma.l], { jefe: misma.jefe, come: misma.come }) // repetir es con las mismas cosas
          : pedido(nivel, (an * 2 * (PISO - bo)) / 372);
  if (!reto && !media) misma = { n: nivel, l: [...l], jefe: l.jefe, come: l.come };
  g = {
    q: B.q,
    hoy: !!reto,
    calle: reto ? reto.calle : fiesta((nivel / POR_FIESTA) | 0).calle,
    noche0: !reto && fiesta((nivel / POR_FIESTA) | 0).noche,
    l,
    boca: bo,
    col: COLOR[nivel % COLOR.length],
    n: nivel,
    jefe: l.jefe,
    come: l.come,
    w: mundo(an, bo),
    t: va ? -0.3 : 0,
    rasga: [],
    manchas: [],
    aviso: 0,
    quieto: 0,
    cinta: [],
    fase: 'mete',
    cara: 'normal',
    extra: 0,
    total: l.length,
    tf: 0,
    tirado: 0,
  };
  letra = null;
  modo = 'juego';
  if (nivel === 0) {
    l.splice(0).forEach((k, i) =>
      meter(
        g.w,
        nace(cosa(k, 0)),
        sil(k).bol,
        BX + [-40, 60, -10, -75, 40, -20][i],
        [440, 420, 300, 200, 170, 20][i],
        [0.2, 0, -0.1, 0.1, 0.15, 0][i],
      ),
    );
    for (const c of g.w.cs) c.sono = 1;
    for (let i = 0; i < 150; i++) paso(g.w, 1 / 90, BX);
    g.tirado = 6;
  }
  g.rara = B.m === 'pica' ? 'agua' : B.rara;
  g.mm = B.m;
  M.nueva(g);
  if (g.rara === 'agua') {
    g.w.agua = bo + 34;
    g.col = ['#1577a8', '#9fe4ff', '#1b86b8'];
  }
  if (g.rara === 'hule') {
    g.w.bota = 0.82;
    g.col = ['#b52a7a', '#ff9ad0', '#c2307f'];
  }
  l.colado = B.colado;
  E.nueva(g, null, l);
  if (media) return repone(media, l);
  if (g.rara === 'lluvia') V.lluvia(g, l);
  else if (B.e === 'saca') {
    l.forEach((k, i) => {
      const c = nace(cosa(k, 0));
      meter(g.w, c, sil(k).bol, BX + (i % 2 ? 1 : -1) * az(10, an * 0.4), PISO - 70 - i * 62, az(-0.3, 0.3));
      c.golpe = 0;
      c.sono = 1;
    });
    E.nueva(g, 'saca', l);
    for (let i = 0; i < 90; i++) paso(g.w, 1 / 90, BX);
  } else if (nivel) {
    let y = bo + 90;
    if (nivel > 1)
      while (l.length > (B.e === 'canasto' ? 15 : B.e ? 5 : 4)) {
        const sirve = k => k !== l.jefe && k !== l.come && k !== es && !COME[k],
          firme = l.findIndex(k => sirve(k) && !FRAGIL[k] && (PASA[k]?.[0] ?? 9) >= 0.6), // abajo va lo que aguanta
          i = firme < 0 ? l.findIndex(sirve) : firme;
        if (i < 0) break;
        const [k] = l.splice(i, 1),
          c = nace(cosa(k, 0));
        meter(g.w, c, sil(k).bol, BX + az(-an * 0.35, an * 0.35), (y -= g.rara === 'mini' ? 45 : 80), az(-0.3, 0.3));
        c.golpe = 0;
        c.sono = 1;
        if (g.rara === 'mini') encoger(c, 0.58);
      }
    for (let i = 0; i < 80; i++) paso(g.w, 1 / 90, BX); // llega ya asentada
    if (B.e) E.nueva(g, B.e, l);
    for (let i = 0; i < 3; i++) llegaOtra();
  }
  presenta(B);
}
function presenta(B) {
  const ini = !reto && nivel % POR_FIESTA === (nivel < POR_FIESTA ? 1 : 0) && !avance.r[nivel];
  S.pieza(((nivel / POR_FIESTA) | 0) % S.piezas);
  if (ini && !vioCartel[nivel]) g.cartel = 0.01;
  else if (portada);
  else if (reto) decir(L.aplaste, '#ffd23f', 34, 1.7);
  else if (B.colado) decir(L.colado[B.colado], '#ffd23f', 40, 1.5);
  else if (g.rara && g.rara !== 'viaje') decir(L[g.rara], '#fff', 40, 1.5);
  S.toc();
}
// Vuelve a armar la bolsa que quedó a medias, con cada cosa donde estaba.
function repone(s, l) {
  const w = g.w;
  let igual = 1;
  for (const [k, px, py, an, chico, f, ap, ps, forma] of s.cs) {
    const c = nace(cosa(k, 0));
    meter(w, c, sil(k).bol, px, py, an);
    if (chico < 1) encoger(c, chico);
    Object.assign(c, { extra: f & 1, ya: f & 2 ? 1 : 0, mal: f & 4 ? 1 : 0, ap, sono: 1, golpe: 9 });
    if (ps?.length === c.ps.length * 2 && forma) {
      // cada puntito donde estaba: la bolsa vuelve idéntica
      c.S = forma;
      c.q = c.q0.map(([a, b]) => [(forma[0] * a + forma[1] * b) * c.chico, (forma[2] * a + forma[3] * b) * c.chico]);
      c.ps.forEach((p, i) => ((p.x = p.ox = ps[i * 2] / 10), (p.y = p.oy = ps[i * 2 + 1] / 10)));
    } else igual = 0;
  }
  for (const c of w.cs) for (const p of c.ps) p.vy = 0;
  if (s.pi) {
    w.agua = s.pi[0] ? PISO + 40 : s.pi[1];
    g.pi.seca = s.pi[0];
  }
  if (s.gi) g.gi.a = s.gi;
  if (s.pi?.[2]) g.pi.hoyos = s.pi[2].map(([x, y]) => ({ x, y, t: 1 }));
  if (s.sa) [g.sa.n, g.sa.gasta] = s.sa;
  if (s.fase === 'cupo') w.tapa = g.boca + 4;
  if (igual) s.pared?.forEach((l, i) => w.pared[i].set(l));
  for (let i = igual ? 2 : 45; i--; ) paso(w, 1 / 90, BX);
  for (const c of w.cs) c.pre = 0;
  if (s.cu) E.nueva(g, 'cuelga', [...s.cu]);
  if (s.cn) E.nueva(g, 'canasto', [...s.cn]);
  if (s.co) E.nueva(g, 'saca', Object.assign([], { colado: s.co }));
  if (s.ci) V.lluvia(g, [...s.ci]);
  for (const k in s) if (!/^(v|n|d|i|jefe|come|l|cs|cinta|cu|cn|ci|co|gatos|sa|pi|gi|rasga|pared|casa)$/.test(k)) g[k] = s[k];
  g.rasga = s.rasga.map(([a, y]) => ({ s: a, y, t: 1 }));
  g.gatos = (s.gatos || []).map(([k, colado]) => ({ c: { k, chico: 1 }, x: BX, y: g.boca, t: 1, k: C[k][1] / 112, i: C[k][0], colado, ok: 1, g: 9 }));
  g.tRoto = 2;
  const usa = [];
  g.cinta = s.cinta.map(([k, lugar, extra], i) => {
    if (usa.includes(lugar)) lugar = [0, 1, 2].find(z => !usa.includes(z)) ?? i;
    usa.push(lugar);
    const c = cosa(k, lugar);
    return Object.assign(c, { extra, x: extra && !reto ? BX : c.nx, y: BANDA });
  });
  if (g.fase === 'cupo') g.tf = 0.8;
  S.pieza(((nivel / POR_FIESTA) | 0) % S.piezas);
}
const guardaBolsa = casa => {
  if (modo !== 'juego' || !g || !(nivel || reto)) return;
  const s = G.retrato(g, m?.c, reto);
  if (s && casa) s.casa = 1;
  G.guardar(s, ranura());
};
for (const [e, d] of [
  ['pagehide', window],
  ['visibilitychange', document],
])
  d.addEventListener(e, () => (e === 'pagehide' || document.hidden) && !portada && guardaBolsa());
const nace = c =>
  Object.assign(c, {
    suave: C[c.k][2],
    duro: 0.9 - C[c.k][2] * 0.45,
    max: C[c.k][3],
    flota: /^(pato|balon|corazon|pan|barrilete|paraguas|pastel|cereal|mazorca|palomitas|barrilete|ovillo)/.test(c.k)
      ? -0.34
      : /^(sandia|lata|taxi|moto|cubeta|radio|campana|maceta|taza|farol)/.test(c.k)
        ? 2
        : 0.16,
    chico: 1,
    tope: /gato/.test(c.k) ? 0.45 : 0.55,
    dentro: 0,
    peso: c.k === 'corazon' ? 0.25 : 1,
  });
function llegaOtra() {
  const k = g.l.shift();
  if (!k) return;
  const s = [0, 1, 2].find(z => !g.cinta.some(c => c.lugar === z));
  g.cinta.push(cosa(k, s));
}
const cosa = (k, lugar) => ({
  k,
  lugar,
  x: W + 80 + (lugar || 0) * 60,
  y: BANDA,
  r: 0,
  s: Math.min(1, (/G$/.test(k) ? 138 : 116) / sil(k).w, (/G$/.test(k) ? 185 : 165) / sil(k).h),
  nx: 72 + (lugar || 0) * 123,
});
function echar(c, px, py) {
  if (c.aUnLado) {
    px = c.aUnLado; // ya lo quitó de encima: cae al otro lado y no vuelve a aplastar
    c.aUnLado = 0;
    c.libre = 1;
  }
  const vuelve = c.vuelve; // ya había estado en la bolsa
  if (g.cinta.includes(c)) g.cinta.splice(g.cinta.indexOf(c), 1);
  const s = sil(c.k),
    lx = g.w.ancho - 4,
    ex = Math.min(lx - 6, s.w / 2);
  if (g.fase === 'mete' && !vuelve) llegaOtra();
  g.tirado++;
  {
    const j = g.cinta.find(q => q.k === g.jefe && !q.extra);
    if (j && c.k !== g.jefe && nivel > 1) j.otras = (j.otras || 0) + 1;
  }
  meter(g.w, nace(c), s.bol, lim(px, BX - lx + ex, BX + lx - ex), Math.min(py, Math.min(cima(g.w), g.boca) - s.h / 2 + 6), c.r);
  c.golpe = 0;
  g.emp = 0;
  if (vuelve) {
    c.ya = vuelve.ya;
    if (vuelve.chico < 1) encoger(c, vuelve.chico);
    c.vuelve = null;
    return;
  }
  if (g.rara === 'mini') encoger(c, 0.58);
  if (c.extra) {
    g.fase = 'mete';
    g.ata = g.w.tapa = 0;
    M.abre(g);
    g.extra++;
  }
}
// Lo que se jala para arriba sale de la bolsa y se puede poner en otro lado.
function agarrar(c, px, py) {
  g.w.cs.splice(g.w.cs.indexOf(c), 1);
  c.vuelve = { chico: c.chico, ya: c.ya };
  const j = g.w.cs.find(q => q.encima === c);
  if (j) c.aUnLado = j.x < BX ? BX + 200 : BX - 200;
  c.s = cosa(c.k, 0).s;
  c.mor = 0;
  c.r = Math.atan2(c.M[2], c.M[0]) * 0.5;
  m = { c, px, py, ix: -99, iy: -99 };
  mano = null;
  g.toco = 1;
  g.jalo = 1;
  S.resorte();
  pon('jalo', 1);
}
function dejar(c) {
  const s = [0, 1, 2].find(z => !g.cinta.some(q => q.lugar === z));
  if (c.extra) return sacar(c); // era un "¿y esto?": se queda fuera
  if (s === undefined) {
    // con la mesa llena, una de las que esperaban le deja el lugar
    const i = g.cinta.findLastIndex ? g.cinta.findLastIndex(q => q.k !== g.jefe && !q.extra) : g.cinta.length - 1,
      q = g.cinta[i];
    if (!q || q.extra) return echar(c, c.x, 100);
    g.cinta.splice(i, 1);
    g.l.unshift(q.k);
    c.lugar = q.lugar;
  } else c.lugar = s;
  g.cinta.push(c);
  S.toc();
}
const enBolsa = (px, py) => {
  let me = null;
  for (const c of g.w.cs)
    for (const p of c.ps) {
      const d = Math.hypot(p.x - px, p.y - py);
      if (d < R + 16 && (!me || d < me.d)) me = { d, c };
    }
  return me?.c;
};
// Cada empujón saca aire: todo queda un poco más chico y no se vuelve a salir para siempre.
function asentar() {
  if (g.w.cs.length < 3) return;
  g.emp = (g.emp || 0) + 1;
  const f = g.rara === 'agua' && g.emp < 8 ? 0.985 : g.emp < 2 ? 0.985 : g.emp < 5 ? 0.965 : 0.94;
  const e = g.emp > (g.rara === 'agua' ? 6 : 3) && tope(1).c;
  if (e && e.chico > 0.45) encoger(e, 0.86);
  for (const c of g.w.cs)
    if (c.chico > (g.emp > 4 ? 0.55 : /mini/.test(g.rara) ? 0.45 : 0.7)) {
      c.chico *= f;
      c.q = c.q0.map(([a, b]) => [(c.S[0] * a + c.S[1] * b) * c.chico, (c.S[2] * a + c.S[3] * b) * c.chico]);
    }
}
const faltan = () => E.faltan(g) + M.volando(g) + V.enElCielo(g) + g.cinta.filter(c => !c.extra).length + g.l.length + (m && !m.c.extra ? 1 : 0);
// Los animales se quejan, pero no se dañan.
const sano = c =>
    !c.mal &&
    !/R$/.test(c.k) &&
    !(c.ya && (FRAGIL[c.k] || /^(radio|farol|maceta|guitarra|pinata|cereal|mazorca|corazon|paraguas|barrilete)/.test(c.k))),
  limpio = () => !g.roto && !g.perdio && !g.rasga.length && g.w.cs.every(sano),
  extras = () => g.w.cs.filter(c => c.extra).length,
  valor = l =>
    AV.valor(
      l.map(c => ({ sana: sano(c) || c.extra, extra: c.extra })),
      g.roto || g.perdio || g.rasga.length,
    ),
  vale = () => (g.roto ? 0 : valor(g.w.cs)); // cuánta alegría llega a la fiesta
const rota = () => g.porque || L.roto;
// Se perdió lo pedido: se ve de cerca y despacio, y se dice por qué.
const perdido = (c, porque) => {
  if (g.roto) return;
  g.roto = 1;
  g.tRoto = 0;
  g.porque = porque;
  g.foco = { x: c.x, y: lim(c.y, 120, 520) };
  g.lente = 0.9;
  g.susto = 0.8;
  mano = null;
  S.mal();
  decir(porque, '#fff', 34, 1.5);
};
const ATAR = 0.8; // segundos que hay que tener todo abajo para que la bolsa se amarre
// Por dónde se va a romper: del lado de la mano o del que más estira.
const ladoDebil = () => {
  const [a, b] = g.w.pared.map(l => l.reduce((p, q) => p + q));
  return mano?.dentro && Math.abs(mano.x - BX) > 14 ? +(mano.x > BX) : a > b ? 0 : 1;
};
const estropeado = () => (g.perdio || 0) + g.rasga.length + g.w.cs.filter(c => !sano(c)).length;
// Debajo del letrero: los dibujos de lo que se perdió o se dañó.
function informe() {
  if (!letra || reto || g.roto || limpio()) return;
  const k2 = [...(g.perdidas || []), ...g.w.cs.filter(c => !sano(c)).map(c => c.k)].filter(k => C[k]),
    ya = k2.join() + g.rasga.length;
  if (g.informo === ya) return; // eso ya lo dijo
  letra.k2 = k2;
  const d = L.danos[(k2.length ? 0 : 1) + (g.informo ? 2 : 0)];
  letra.s2 = typeof d === 'string' ? d : d(llegan(vale())); // por no llegar todo entero viene uno menos
  letra.d = Math.max(letra.d, 2.2); // que dé tiempo de leerlo
  g.informo = ya;
}
function cupo() {
  g.ata = 0;
  if (g.rara === 'viaje' && !g.viajo && !g.roto) {
    g.viajo = 1;
    decir(L.viaje, '#ffd23f', 54, 1.2, 640);
    return V.viaje(g);
  }
  const vu = g.volvio,
    nv = !g.extra && !g.pagado;
  g.volvio = 0;
  if (nv) g.entero = limpio() ? 1 : 0;
  mano = null;
  g.w.tapa = g.boca + 4;
  g.w.cuello = null;
  g.pagado = 1;
  g.culpa = g.golpeo = 0; // ya cerrada, no se sigue aplastando
  g.fase = 'cupo';
  g.tf = 0;
  g.cara = 'feliz';
  if (vu) {
    S.resorte();
    if (!g.roto && !limpio()) {
      decir(L.cabe, '#ffd23f', 46, 1.4, 576);
      informe();
    }
    if (!g.fuera) ofrecer();
    return;
  }
  S.fiesta();
  temblar(12);
  if (reto) decir(`${g.w.cs.length}`, '#ffd23f', 90, 0.8);
  else
    decir(
      g.roto ? rota() : limpio() ? L.limpio : estropeado() > 2 ? L.relajo : L.cabe,
      g.roto ? '#fff' : '#ffd23f',
      g.roto ? 34 : limpio() ? 40 : 46,
      1.4,
      576,
    );
  informe();
  g.cuenta = [...g.w.cs];
  g.nEx = 0;
  g.tCu = 0.35;
  if (!g.roto) chispas(BX, g.boca + 20, 50, { v: 600, d: 1.3 });
  if (!g.roto) chispas(BX, g.boca - 20, 12 + g.extra * 12, { v: 560, sube: 380, d: 1.3 });
  ofrecer();
}
// Cuántos invitados más llegan a la fiesta con esta bolsa.
const llegan = v => {
  return Math.max(0, v - (avance.r[nivel]?.[1] || 0));
};
function conGente(s, n, px, py, t) {
  if (!n) return txt(s, px, py, t, '#2a1c3a', { g: 0 });
  txt(s, px - 32, py, t, '#2a1c3a', { g: 0 });
  x.font = `${t}px Poetsen, DoHyeon`;
  const q = px - 32 + x.measureText(s).width / 2 + 16;
  txt('+' + n, q + 14, py, t, '#2a1c3a', { g: 0 });
  personita(q + 46, py, '#2a1c3a');
}
function personita(px, py, c, borde = 0) {
  x.beginPath();
  x.arc(px, py - 8, 6.5, 0, 7);
  x.closePath();
  x.moveTo(px + 11, py + 12);
  x.arc(px, py + 12, 11, 0, Math.PI, true);
  x.closePath();
  if (borde) {
    x.lineWidth = 8;
    x.lineJoin = 'round';
    x.strokeStyle = '#2a1c3a';
    x.stroke();
  }
  x.fillStyle = c;
  x.fill();
}
function ofrecer() {
  if (g.mm === 'gira' && !reto && !g.roto) return void (g.solo = 1); // ya torcida no se vuelve a abrir
  if (reto) {
    const k = reto.l[g.total + g.dados?.length || g.total];
    g.dados ||= [];
    if (!k) return void (g.solo = 1);
    const n = /G$/.test(reto.tema.l[0]) ? 1 + (g.dados.length > 2) : g.dados.length < 2 ? 2 : 3; // de dos en dos, y luego de tres en tres
    g.cinta = reto.l.slice(g.total + g.dados.length, g.total + g.dados.length + n).map((k, i) => {
      g.dados.push(k);
      return Object.assign(cosa(k, n === 1 ? 1 : n < 3 && i ? 2 : i), { extra: 1, espera: 0.35 + i * 0.12 });
    });
    return;
  }
  const tiene = [...g.w.cs.map(c => c.k), g.jefe, ...(g.dados ||= [])],
    o1 = EXTRA.filter(k => !tiene.includes(k) && !cerrada(k) && k !== bolsa(nivel).colado),
    o2 = o1.filter(k => !dadas.includes(k)),
    op = o2.length ? o2 : o1;
  if (
    op.length &&
    nivel > 0 &&
    !g.roto &&
    g.dados.length < (nivel < POR_FIESTA ? 1 : 2) &&
    (g.perdio || 0) + g.w.cs.filter(c => !sano(c)).length < 3
  ) {
    // a quien maltrata el mandado no le ofrecen más
    const nv = op.filter(k => !vistas[k]),
      c = cosa(de(nv.length ? nv : op), 1);
    g.dados.push(c.k);
    dadas = [...dadas, c.k].slice(-6);
    c.extra = 1;
    c.espera = limpio() ? 0.7 : 2.4; // primero se lee qué se dañó
    g.cinta = [c];
  } else if (g.roto) g.pide = 1;
  else g.solo = 1;
}
// Así llega a la foto: con la misma forma y ladeado como iba en la bolsa.
const quedo = () => {
  const c = g.w.cs.find(c => (c.k === g.jefe || c.k === g.jefe + 'R') && !c.extra),
    k = c?.chico || 1;
  if (!c) return null;
  const a = Math.atan2(c.M[2], c.M[0]),
    recta = [Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a)];
  return c.M.map((v, i) => Math.round((v * 0.4 + recta[i] * 0.6) * k * 100) / 100); // en la mesa se endereza un poco: apretada, pero se reconoce
};
function amarrar() {
  if (g.fase !== 'cupo' || faltan() || m) return; // si algo va en el aire, primero cae
  mano = null;
  g.gana = reto ? 0 : vale();
  g.limpio = !reto && limpio();
  g.fase = 'nudo';
  g.tf = 0;
  g.cinta = [];
  S.echar();
  letra = null;
  fallos = 0;
  if (reto) {
    const n = g.w.cs.length,
      dibu = g.w.cs.map(c => [c.k, ...[c.x - BX, c.y - (g.boca + PISO) / 2].map(Math.round), ...c.M.map(v => Math.round(v * c.chico * 100) / 100)]);
    HOY.usar(diario, reto.d);
    g.res = { n, rec: HOY.anotar(diario, reto.d, n, dibu) };
    HOY.guardar(diario);
    G.olvidar(1);
    return;
  }
  const forma = quedo();
  apuntar(!g.roto ? AV.ENTERO : g.w.cs.some(c => c.k === g.jefe + 'R' || (c.k === g.jefe && !c.extra)) ? AV.ROTO : AV.PERDIDO, g.gana, forma);
  for (const c of g.w.cs.filter(c => /^gato/.test(c.k)).slice(0, 3)) {
    g.w.cs.splice(g.w.cs.indexOf(c), 1);
    (g.gatos ||= []).push({ c, x: c.x, y: c.y, t: 0, k: C[c.k][1] / 112, i: C[c.k][0] });
    S.miau();
  }
}
// Guarda cómo quedó esta bolsa y qué sigue: otra bolsa o la foto.
function apuntar(estado, gana, forma) {
  G.olvidar(ranura());
  const i = (nivel / POR_FIESTA) | 0,
    ya = avance.r[nivel],
    antes = AV.invitados(avance, i);
  AV.anotar(avance, nivel, estado, gana, forma, {
    h: (g.gatos || []).slice(0, 2).map(s => s.c.k),
    m: g.trono ? 3 : g.rasga.length,
    s: g.sucio || 0,
  });
  g.viene = AV.invitados(avance, i) - antes;
  g.foto = ya || nivel % POR_FIESTA === POR_FIESTA - 1; // la última bolsa, o una repetida, terminan en la foto
  if (!g.foto) avance.n = nivel + 1;
  else avance.n = Math.max(avance.n, nivel);
  const nueva = NUEVAS.find(v => v[1] === avance.n && avance.n > avance.max);
  if (nueva && !g.foto) g.regalo = nueva[0];
  avance.max = Math.max(avance.max, avance.n);
  AV.guardar(avance);
}
// Al empezar cada fiesta: de quién es y qué hay que llevar.
function cartel(dt) {
  const i = (g.n / POR_FIESTA) | 0,
    F = fiesta(i);
  g.cartel += g.cartel < 6 ? Math.min(dt, 5.9 - g.cartel) : dt; // espera el toque
  const t = g.cartel,
    s = lim((t - 6) / 0.25, 0, 1);
  if (s >= 1) {
    g.cartel = 0;
    vioCartel[nivel] = 1;
    g.t = Math.max(g.t, 0.5);
    if (g.rara && g.rara !== 'viaje') decir(L[g.rara], '#fff', 40, 1.5);
    return;
  }
  x.save();
  x.globalAlpha = 1 - s;
  x.fillStyle = 'rgba(42,28,58,0.82)';
  x.globalAlpha *= lim(t / 0.2, 0, 1);
  x.fillRect(-80, -200, 560, 1200);
  x.globalAlpha = 1 - s;
  dib(`g-${F.q}-feliz`, BX, 372 - Math.abs(Math.sin(T * 5)) * 8, 230 * rebote(lim(t / 0.35, 0, 1)), { ay: 1 });
  caja(24, 366, W - 48, 250, 26, '#fff6e4');
  txt(F.t[IDI], BX, 92, 46, '#ffd23f', { e: rebote(lim(t / 0.3, 0, 1)) });
  F.b.forEach((b, k) => {
    const e = rebote(lim((t - 0.45 - k * 0.07) / 0.25, 0, 1)),
      q = sil(b.j),
      v = avance.r[i * POR_FIESTA + k],
      px = 72 + (k % 4) * 82,
      py = k < 4 ? 418 : 494;
    if (e <= 0) return;
    dib(C[b.j][0], px, py, ((q.w * 66) / Math.max(q.w, q.h)) * e, { r: Math.sin(T * 3 + k) * 0.05 });
    if (v) txt('✓', px + 26, py + 22, 32, '#4fd08a');
  });
  if (t > 1.6) {
    const e = rebote(lim((t - 1.6) / 0.25, 0, 1));
    x.save();
    x.translate(BX, 684);
    x.scale(e, e);
    boton(-100, -34, 200, 68, '#ffd23f', '#c98a10');
    txt(L.juega, 0, 0, 32, '#2a1c3a', { g: 0 });
    x.restore();
  }
  V.renglones(F.d?.[IDI] || L.para, BX, 574, 19, 330);
  x.restore();
}
const vioCartel = {};
const diario = HOY.leer();
// Si dejó una bolsa lista de otro día, cuenta para ese día.
const deAyer = () => {
  const s = G.deAyer(HOY.dia());
  if (!s) return;
  const y = ((FORMA[HOY.bolsaDe(s.d, s.i).f]?.[1] ?? 286) + PISO) / 2;
  HOY.usar(diario, s.d);
  HOY.anotar(
    diario,
    s.d,
    s.cs.length,
    s.cs.map(([k, a, b, an, ch]) => [
      k,
      ...[a - BX, b - y].map(Math.round),
      ...[Math.cos(an), -Math.sin(an), Math.sin(an), Math.cos(an)].map(v => Math.round(v * ch * 100) / 100),
    ]),
  );
  HOY.guardar(diario);
};
const aHoy = (res = null) => {
  reto = null;
  deAyer();
  HOY.abrir(diario, { C, L, sil, IDI, res, sigue: G.leer(1, s => s.d === HOY.dia() && s.cs.length > 0) });
  modo = 'hoy';
  mano = m = letra = va = null;
};
const alaFoto = i => {
  delete avance.f;
  FOTO.abrir(i, avance, { C, sil, L, IDI, hoy: HOY.quedan(diario) > 0 });
  modo = 'foto';
  mano = m = letra = null;
};
function trueno() {
  modo = 'trueno';
  fallos++;
  g.fase = 'fin';
  g.cinta = [];
  g.tf = 0;
  g.cara = 'boca';
  S.derrumbe();
  S.mal();
  navigator.vibrate?.(90);
  temblar(26);
  mano = null;
  m = null;
  decir(L.tronó, '#ff8a6b', 62, 1.6);
  chispas(BX, 350, 50, { v: 800, d: 1.4 });
  chispas(BX, 380, 34, { v: 760, d: 1.8, s: 4, g: 500, c: ['#a9e9f7b0', '#d9f8ffc0', '#6fcfe6a0'] });
  g.trono = 1;
  G.olvidar(ranura());
  if (reto) {
    const n = (g.w.cs.length / 2) | 0; // lo que tronó cuenta a la mitad
    HOY.usar(diario, reto.d);
    g.res = { n, rec: HOY.anotar(diario, reto.d, n, null), trono: 1 };
    HOY.guardar(diario);
  }
  g.vuela = [...g.w.cs, ...g.cinta.filter(c => c.extra && 0)].map(c => {
    const a = Math.atan2(c.y - 480, c.x - BX),
      v = az(600, 1250);
    return { c, x: c.x, y: c.y, vx: Math.cos(a) * v * 0.7 + az(-120, 120), vy: Math.sin(a) * v - 250, r: Math.atan2(c.M[2], c.M[0]), w: az(-9, 9) };
  });
}
// ---- lo que hace cada cosa cuando se aprieta: [aguante en segundos, qué pasa] ----
const vistas = {};
for (const k in C) if (lee('v.' + k)) vistas[k] = 1;
const mancha = (c, col, n = 7, a = 1) => {
  n = Math.ceil(n * 0.5);
  for (let i = 0; i < n; i++)
    g.manchas.push({ x: c.x + az(-62, 62) * a, y: c.y + az(-46, 40) * a, r: az(7, 24) * a, c: col, t: 0, cae: az(2, 14), f: az(0.7, 1.3) });
  if (g.manchas.length > 60) g.manchas.splice(0, g.manchas.length - 60);
};
const saltar = c => {
    if (reto || c.k === g.jefe) {
      g.perdio = (g.perdio || 0) + 1;
      (g.perdidas ||= []).push(c.k);
    }
    if (reto) flota('−1', c.x, g.boca - 50, 46, '#ff8a6b');
    g.w.cs.splice(g.w.cs.indexOf(c), 1);
    g.salto = { c, x: c.x, y: c.y, t: 0, k: C[c.k][1] / 112, i: C[c.k][0] };
    (g.gatos ||= []).push(g.salto);
  },
  volar = c => {
    g.perdio = (g.perdio || 0) + 1;
    (g.perdidas ||= []).push(c.k);
    g.cohete = { c, t: 0, x: c.x, y: c.y, a: -1.6 };
    g.w.cs.splice(g.w.cs.indexOf(c), 1);
  };
const encoger = (c, k) => {
  k *= c.chico;
  c.chico = k;
  c.max = Math.max(c.max, 0.4);
  c.q = c.q0.map(([a, b]) => [a * k, b * k]);
};
const cambiar = (c, k, ya = 1) => {
  const w = g.w,
    i = w.cs.indexOf(c),
    n = Object.assign(nace({ k, x: c.x, y: c.y }), { ya, sono: 1, extra: c.extra });
  w.cs.splice(i, 1);
  const bol = sil(k).bol;
  meter(w, n, bol, c.x, c.y, az(-0.3, 0.3));
  for (const p of n.ps) p.vy = 0;
  n.mal = k === 'palomitas' || c.mal;
  return n;
};
const reloj = (c, f = lim(c.mor / hambre(), 0, 1), quien = null, a = lim(c.mor / 0.3, 0, 1), pesa = null) => {
  const ro = quien ? 40 : 48,
    col = quien || f > 0.66 ? '#ff4a3a' : f > 0.33 ? '#ffb21e' : '#4fd08a',
    v = quien ? f : 1 - f; // al aguante se le va acabando; al hambre se le va llenando
  if (portada) return;
  x.save();
  x.translate(c.x, c.y);
  x.globalAlpha = a;
  x.lineCap = 'round';
  for (const [an, co] of [
    [15, '#2a1c3a'],
    [8, '#ffffff'],
  ]) {
    x.lineWidth = an;
    x.strokeStyle = co;
    x.beginPath();
    x.arc(0, 0, ro, 0, 7);
    x.stroke();
  }
  x.strokeStyle = col;
  x.beginPath();
  x.arc(0, 0, ro, -1.571, -1.571 + 6.283 * v);
  x.stroke();
  x.lineCap = 'butt';
  quien ||= pesa;
  if (quien) {
    const s = sil(quien);
    x.fillStyle = '#2a1c3a';
    x.beginPath();
    x.arc(0, -ro - 10, 25, 0, 7);
    x.fill();
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(0, -ro - 10, 21, 0, 7);
    x.fill();
    dib(C[quien][0], 0, -ro - 10, (s.w * 36) / Math.max(s.w, s.h), { r: Math.sin(T * 12) * 0.15 });
  }
  x.restore();
}; // cuanto falta para que se lo coman
const jugo = (c, col, n = 40, v = 620, o = {}) => chispas(c.x, c.y - 10, n, { v, sube: 260, d: 1.1, s: 1.5, c: col, gota: 1, ...o });
const cara = (col, n = 9) => {
  g.sucio = 1;
  g.cariz = {
    c: col,
    t: 0,
    l: Array.from({ length: Math.ceil(n * 0.5) }, (_, i) => [(i % 2 ? 1 : -1) * az(18, 46), az(-100, -30), az(9, 17), az(8, 40), az(0.7, 1.3)]),
  };
};
const PASA = {
  tomate: [
    0.16,
    c => {
      S.aplastar();
      mancha(c, '#e0301c', 9);
      jugo(c, ['#e0301c', '#ff5a3a', '#ffd98a']);
      cambiar(c, 'tomateR');
    },
  ],
  huevos: [
    0.22,
    c => {
      S.partir();
      mancha(c, '#ffb21e', 6);
      mancha(c, '#ffffff', 4);
      jugo(c, ['#ffb21e', '#fff7df']);
      cambiar(c, 'huevosR');
    },
  ],
  sandia: [
    0.95,
    c => {
      S.partir();
      g.pausa = 0.07;
      mancha(c, '#f0384a', 14, 1.4);
      jugo(c, ['#f0384a', '#ff7080', '#2b1a14'], 90, 820);
      cambiar(c, 'sandiaR');
    },
  ],
  leche: [
    0.3,
    c => {
      S.chorro();
      g.chorro = { c, col: '#ffffff', t: 0 };
      cara('#ffffff', 12);
      mancha(c, '#ffffff', 5);
      encoger(c, 0.72);
    },
  ],
  agua: [
    0.3,
    c => {
      S.chorro();
      g.chorro = { c, col: '#8fdcff', t: 0 };
      cara('#8fdcff', 8);
      encoger(c, 0.7);
    },
  ],
  manguera: [
    0.35,
    c => {
      S.chorro();
      g.chorro = { c, col: '#8fdcff', t: 0 };
      cara('#8fdcff', 8);
    },
  ],
  balon: [
    0.6,
    c => {
      S.desinfla();
      chispas(c.x, c.y, 20, { v: 420, c: ['#ffffff', '#dfe6f2'] });
      volar(c);
    },
  ],
  gato: [
    0.18,
    c => {
      S.miau();
      saltar(c);
      chispas(c.x, c.y, 14, { v: 300, c: ['#f39a45', '#fff1dc'] });
      decir(L.miau, '#fff', 54, 0.8);
    },
  ],
  guitarra: [
    0.35,
    c => {
      S.cuerdas();
      jugo(c, ['#ffd23f', '#ff7a3d', '#fff6e4'], 26, 420);
      c.tiembla = 0.7;
    },
  ],
  taxi: [
    0.4,
    c => {
      S.claxon();
      c.tiembla = 0.6;
      decir(L.pii, '#ffd23f', 56, 0.7);
      encoger(c, 0.85);
    },
  ],
  moto: [
    0.4,
    c => {
      S.motor();
      c.tiembla = 0.8;
      chispas(c.x, c.y, 30, { v: 260, sube: 160, g: -160, d: 1.8, s: 3.2, gota: 1, c: ['#6b7080a0', '#8d93a2a0', '#a9aebba0'] });
      encoger(c, 0.85);
    },
  ],
  pan: [
    0.4,
    c => {
      S.nam(3);
      jugo(c, ['#e2a55a', '#f6d59a', '#b9702c'], 34, 380);
      encoger(c, 0.82);
    },
  ],
  cereal: [
    0.45,
    c => {
      S.reventar();
      chispas(c.x, c.y - 60, 80, { v: 640, sube: 420, d: 1.6, s: 1.5, gota: 1, c: ['#ff4f8b', '#ffd23f', '#2ec4a6', '#6a7bff', '#ff8a3d'] });
      encoger(c, 0.7);
    },
  ],
  mazorca: [
    0.6,
    c => {
      S.reventar();
      chispas(c.x, c.y, 70, { v: 720, sube: 480, d: 1.7, s: 2.4, gota: 1, c: ['#fff8e2', '#ffffff', '#ffe39a'] });
      cambiar(c, 'palomitas');
    },
  ],
  maceta: [
    0.5,
    c => {
      S.partir();
      jugo(c, ['#ff5fa2', '#ffd23f', '#ffffff', '#4aa84a'], 60, 560);
      encoger(c, 0.78);
    },
  ],
  tortuga: [
    0.25,
    c => {
      S.resorte();
      encoger(c, 0.66);
      c.tiembla = 0.4;
    },
  ],
  ovillo: [
    0.4,
    c => {
      S.resorte();
      c.tiembla = 0.5;
      encoger(c, 0.8);
    },
  ],
  pez: [
    0.2,
    c => {
      S.aplastar();
      c.tiembla = 1.2;
      for (const p of c.ps) p.vy = -760;
      jugo(c, ['#8fdcff', '#ffffff'], 26, 420);
    },
  ],
  chorizo: [
    0.3,
    c => {
      S.pito();
      jugo(c, ['#c8452b', '#ff9a5a'], 20, 360);
      encoger(c, 0.85);
    },
  ],
  lata: [
    0.5,
    c => {
      S.lata();
      c.tiembla = 0.4;
    },
  ],
  cubeta: [
    0.6,
    c => {
      S.lata();
      encoger(c, 0.85);
      c.tiembla = 0.4;
    },
  ],
  taza: [
    0.5,
    c => {
      S.lata();
      mancha(c, '#6b3f22', 7);
      jugo(c, ['#6b3f22', '#a86b3c'], 34, 480);
    },
  ],
  trompo: [
    0.4,
    c => {
      S.resorte();
      c.tiembla = 0.9;
    },
  ],
  pinata: [
    0.8,
    c => {
      S.fiesta();
      decir(L.dulce, '#ff9ad0', 46);
      chispas(c.x, c.y, 100, { v: 680, sube: 320, d: 1.6, s: 1.7 });
      encoger(c, 0.55);
      c.max = 0.9;
    },
  ],
  pato: [
    0.16,
    c => {
      S.cuac();
      c.tiembla = 0.35;
      c.ya = 0;
      c.ap = -0.12;
      if (!(c.veces = (c.veces || 0) + 1) || c.veces % 3 === 1) decir(L.cuac, '#ffd23f', 50, 0.5);
    },
  ],
  paraguas: [
    0.35,
    c => {
      S.resorte();
      S.echar();
      cambiar(c, c.k === g.jefe && !c.extra ? 'paraguasR' : 'paraguasA');
      chispas(c.x, c.y, 20, { v: 420, c: ['#e0427f', '#ffffff'] });
    },
  ],
  gallina: [
    0.2,
    c => {
      S.cloc();
      c.tiembla = 0.4;
      c.veces = (c.veces || 0) + 1;
      chispas(c.x, c.y, 10, { v: 260, c: ['#ffffff', '#f3dcc4'] });
      if (c.veces < 4) {
        c.ya = 0;
        c.ap = -0.25;
        if (reto) flota('+1', c.x, g.boca - 50, 46, '#ffd23f');
        const h = nace(cosa('huevo', 0));
        h.sono = 1;
        meter(g.w, h, sil('huevo').bol, c.x + az(-20, 20), c.y + 26, 0);
        decir('+1', '#fff', 46, 0.5);
      } else saltar(c);
    },
  ],
  huevo: [
    0.12,
    c => {
      S.aplastar();
      mancha(c, '#ffb21e', 3, 0.6);
      jugo(c, ['#ffb21e', '#fff7df'], 14, 300);
      cambiar(c, 'huevoR');
    },
  ],
  radio: [
    0.4,
    c => {
      S.baile();
      g.baile = 5;
      decir('♪ ♫ ♪', '#fff', 56, 0.9);
    },
  ],
  pecera: [
    0.5,
    c => {
      S.partir();
      S.chorro();
      g.chorro = { c, col: '#8fdcff', t: 0 };
      cara('#8fdcff', 12);
      mancha(c, '#8fdcff', 8);
      jugo(c, ['#8fdcff', '#ffffff'], 50, 620);
      cambiar(c, 'pez', 0).mal = 1;
    },
  ],
  cohetes: [
    0.25,
    c => {
      S.mecha();
      c.mecha = 1.1;
    },
  ],
  escoba: [
    0.45,
    c => {
      S.partir();
      jugo(c, ['#e9b04a', '#f4d28a'], 30, 520);
      encoger(c, 0.55);
      c.tiembla = 0.3;
    },
  ],
  pastel: [
    0.35,
    c => {
      S.aplastar();
      cara('#ffffff', 16);
      mancha(c, '#ffffff', 7);
      jugo(c, ['#ff9cc0', '#ffffff', '#ffd23f'], 60, 700);
      cambiar(c, 'pastelR');
    },
  ],
  campana: [
    0.3,
    c => {
      S.campana();
      c.tiembla = 1;
      for (const o of g.w.cs) for (const p of o.ps) p.vy -= 420;
      temblar(14);
    },
  ],
  farol: [
    0.4,
    c => {
      S.lista();
      g.noche = { c, t: 0 };
    },
  ],
  barrilete: [
    0.3,
    c => {
      S.echar();
      volar(c);
    },
  ],
  corazon: [
    0.3,
    c => {
      g.perdio = (g.perdio || 0) + 1;
      (g.perdidas ||= []).push(c.k);
      S.crujir();
      S.echar();
      g.w.cs.splice(g.w.cs.indexOf(c), 1);
      decir(L.pum, '#ff9ad0', 60, 0.8);
      chispas(c.x, c.y, 60, { v: 700, d: 1.2, c: ['#ff4460', '#ff8aa0', '#ffffff'] });
    },
  ],
};
C.sandiaGR = [C.sandiaR[0], C.sandiaR[1] * 1.7, 0.6, 0.45];
C.paraguasR = C.paraguasA;
C.pastelGR = [C.pastelR[0], C.pastelR[1] * 1.7, 0.9, 0.6];
C.huevosGR = [C.huevosR[0], C.huevosR[1] * 1.6, 0.9, 0.6];
for (const k of ['leche', 'gato', 'huevos', 'pastel', 'guitarra']) PASA[k + 'G'] = PASA[k];
PASA.sandiaG = [
  0.95,
  c => {
    PASA.sandia[1](c);
    cambiar(c, 'sandiaGR');
  },
];
const gotas = (l, dx = 0) => {
  for (const m of l) {
    m.t += 0.016;
    x.save();
    x.globalAlpha *= 1 - lim((m.t - 2.2) / 0.8, 0, 0.8);
    const k = rebote(lim(m.t / 0.12, 0, 1)),
      i = 'f-m' + m.c.slice(1) + (((m.f * 997) | 0) % 3);
    dib(i, m.x + dx, m.y + Math.min(1, m.t / 1.6) * m.cae * 0.5, m.r * 4.4 * k, { r: (m.f - 1) * 1.2, sy: 1 + Math.min(1, m.t / 1.6) * 0.18 });
    x.restore();
  }
};
// Lo que está debajo del peso también sufre; lo blandito lo protege.
const PESADO = /^(sandia|taxi|moto|radio|campana)/;
const RINDE = 1.05, // segundos de apretón que soporta lo pedido
  AGUANTA = 6.5,
  FRAGIL = { huevos: 13, huevo: 13, tomate: 13, leche: 16, agua: 16, taza: 18, sandia: 17, pastel: 11, pecera: 14 };
function romper(c, porque) {
  const rx = PASA[c.k];
  c.ya = 1;
  const suyo = c.k === g.jefe && !c.extra;
  if (suyo) {
    perdido(c, porque || (HUYE[c.k] ? L.fuga : VUELA[c.k] ? L.vuelo : L.fuerte));
    if (g.fase === 'cupo') {
      g.cinta = [];
      g.solo = 0;
      g.pide = 1;
      g.tf = Math.min(g.tf, 0.2);
    }
  }
  if (suyo && HUYE[c.k]) {
    (c.k === 'gallina' ? S.cloc : c.k === 'pato' ? S.cuac : /gato/.test(c.k) ? S.miau : S.resorte)();
    saltar(c);
  } else if (suyo && VUELA[c.k]) {
    rx[1](c);
    if (g.w.cs.includes(c)) volar(c);
  } else if (suyo && /radio|farol/.test(c.k)) {
    S.partir();
    jugo(c, ['#ffd23f', '#ff7a3d', '#fff6e4'], 30, 480);
  } else rx[1](c);
  if (C[c.k + 'R'] && g.w.cs.includes(c) && !/^(sandia|huevos|tomate|pastel|huevo)/.test(c.k) && (suyo || !/radio|farol/.test(c.k)))
    cambiar(c, c.k + 'R');
  temblar(rx[0] > 0.6 ? 18 : 10);
  navigator.vibrate?.(rx[0] > 0.6 ? 60 : 25);
  g.susto = 0.8;
  if (!vistas[c.k]) {
    vistas[c.k] = 1;
    pon('v.' + c.k, 1);
  }
}
function tronar(c) {
  const w = g.w;
  w.cs.splice(w.cs.indexOf(c), 1);
  S.trueno();
  temblar(28);
  g.susto = 1.4;
  cara('#6b3f22', 14);
  decir(L.pum, '#ffd23f', 66, 0.8);
  chispas(c.x, c.y, 110, { v: 900, d: 1.4, s: 1.8, c: ['#ffd23f', '#ff5a3a', '#ffffff', '#3d63e8'] });
  for (const o of [...w.cs]) {
    const d = Math.hypot(o.x - c.x, o.y - c.y);
    for (const p of o.ps) {
      p.vy -= 900 * Math.max(0.15, 1 - d / 320);
      p.vx += Math.sign(p.x - c.x) * 260;
    }
    if (d < 120 && !o.ya && PASA[o.k] && (o.k === g.jefe || FRAGIL[o.k])) romper(o, L.pum);
  }
}
// ---- cuadro ----
// Cae del cielo y entra a la bolsa.
function echarDirecto(c, px) {
  c.vuelve = { chico: 1 };
  c.r = 0;
  g.w.cs.length;
  const s = sil(c.k),
    lx = g.w.ancho - 4,
    ex = Math.min(lx - 6, s.w / 2);
  meter(g.w, nace(c), s.bol, lim(px, BX - lx + ex, BX + lx - ex), Math.min(g.boca - 10, cima(g.w) - s.h / 2 + 6), 0);
  c.vuelve = null;
  c.golpe = 0;
  g.tirado++;
}
function perder(c, px, py) {
  g.perdio = (g.perdio || 0) + 1;
  (g.perdidas ||= []).push(c.k);
  S.aplastar();
  temblar(8);
  chispas(px, py, 26, { v: 380 });
  flota('✕', px, py - 30, 46, '#ff5a3a');
  if (c.k === g.jefe && !c.extra) {
    perdido({ x: px, y: py }, g.cielo ? L.falto : L.cayo);
  }
}
function desperto() {
  modo = 'trueno';
  fallos++;
  g.fase = 'fin';
  g.desperto = 1;
  G.olvidar(ranura());
  g.cinta = [];
  g.vuela = [];
  g.tf = 0;
  mano = m = null;
  S.mal();
  S.campana();
  temblar(12);
  decir(L.desperto, '#ffd23f', 46, 1.6);
}
function rasgar() {
  const s = ladoDebil();
  g.rasga.push({ s, y: g.boca + 50 + g.rasga.length * 60, t: 0 });
  S.echar();
  temblar(9);
  navigator.vibrate?.(35);
  chispas(BX + (s ? 1 : -1) * 130, 310 + g.rasga.length * 40, 14, { v: 300, c: ['#eafcff', '#ffffff'] });
  if (g.rasga.length >= 3) {
    trueno();
    return true;
  }
  if (g.rasga.length === 2) decir(L.ultima, '#ff8a6b', 32, 1.5);
  else decir(L.rasgo, '#fff', 40, 0.9);
}
// Entra a la bolsa lo que se tiró, se soltó o se vació.
function entrar(c, px, py = 100) {
  c.vuelve = { chico: g.rara === 'mini' ? 0.58 : 1, ya: 0 };
  echar(c, px, py);
  if (py !== 100) for (const p of c.ps) p.vy = 380; // sigue cayendo
  if (c.extra) {
    g.fase = 'mete';
    g.ata = g.w.tapa = 0;
    M.abre(g);
    g.extra++;
  }
}
E.prestar({
  sil,
  perder,
  cupo,
  mano: () => mano,
  m: () => m,
  mandaOtra: () => M.manda(g),
  cima: () => cima(g.w),
  sale: () => tope().y < g.boca - 38,
  encoger: (c, k) => encoger(c, k),
  dentro: (...a) => entrar(...a),
  // un colado menos: se sube a la cabeza de quien lleva la bolsa
  fuera(c) {
    g.w.cs.splice(g.w.cs.indexOf(c), 1);
    (g.gatos ||= []).push((g.salto = { c, x: c.x, y: c.y, t: 0, k: C[c.k][1] / 112, i: C[c.k][0], colado: 1 }));
    (/gato/.test(c.k) ? S.miau : S.cloc)();
    if (nivel < 9 && E.faltan(g)) flota(`${E.faltan(g)}`, c.x, g.boca - 60, 44);
  },
});
M.prestar({
  no(px) {
    if (g.no > 0) return;
    g.no = 0.9;
    g.noX = px;
    S.toc();
  },
  libre: (px, py) => {
    const c = enBolsa(px, py);
    return !c || c.ya || !PASA[c.k];
  },
  corto: () => flota(L.alto, BX, g.boca - 70, 40),
  faltan,
  llegaOtra,
  encoger: (c, k) => encoger(c, k),
  cupo,
  perder,
  rasgar,
  m: () => m,
  mano: () => mano,
  cima: () => cima(g.w),
  tope: () => tope().c,
  sale: () => tope().y < g.boca - 38,
  dentro: (...a) => entrar(...a),
  todos(k, arriba) {
    for (const c of g.w.cs) if (c.chico > 0.55) encoger(c, k);
    const t = tope().c;
    if (arriba < 1 && t && t.chico > 0.4) encoger(t, arriba);
  },
  // el pinchazo también le toca a lo que está ahí
  pincha(px, py) {
    const c = enBolsa(px, py);
    if (!c || c.ya || !PASA[c.k]) return;
    c.tiembla = 0.5;
    if (c.k === g.jefe && !c.extra) {
      c.ap = (c.ap || 0) + 0.6;
      if (c.ap > RINDE) romper(c, L.pincho);
    } else if (nivel >= 12 && /corazon|balon|leche|tomate|huevo|pato|gato|gallina/.test(c.k)) romper(c);
  },
  // torcida a la fuerza: aprieta lo pedido
  sufre(n) {
    const c = g.w.cs.find(c => c.k === g.jefe && !c.extra && !c.ya);
    if (!c) return;
    c.ap = (c.ap || 0) + n;
    c.tiembla = 0.1;
    if (c.ap > RINDE) romper(c);
  },
  // el golpe de la bolsa contra la mesa
  caigan(p) {
    for (const c of [...g.w.cs]) {
      if (c.ya || !PASA[c.k]) continue;
      const jefe = c.k === g.jefe && !c.extra;
      if (!jefe && !FRAGIL[c.k] && p < 0.7) continue;
      const mas = jefe ? M.dano(p) : Math.max(0, p - 0.45) * 0.7;
      if (!mas) continue;
      c.ap = (c.ap || 0) + mas;
      c.tiembla = 0.35;
      if (c.ap > (jefe ? RINDE : PASA[c.k][0] + 0.15)) romper(c);
    }
  },
});
function simular(dt) {
  const w = g.w;
  resto = Math.min(0.05, resto + dt);
  const h = 1 / 90;
  if (g.pausa > 0) resto = 0;
  while (resto >= h) {
    resto -= h;
    if (mano) {
      const f = 1 / (1 + w.carga * 0.02),
        dx = mano.fx - mano.x,
        dy = mano.fy - mano.y,
        d = Math.hypot(dx, dy),
        v = Math.min(d, 1300 * h * f);
      if (d > 0.1) {
        mano.x += (dx / d) * v;
        mano.y += (dy / d) * v;
      }
      mano.y = Math.min(mano.y, PISO - 40);
      mano.dentro = mano.y > g.boca - 60;
      if (w.carga > 3) mano.dur = (mano.dur || 0) + h;
      w.mano = mano;
    } else w.mano = null;
    paso(w, h, BX);
  }
  if (g.rara === 'viento' && g.fase === 'mete') {
    w.lado = 1700 * Math.sin(g.t * 1.5) * lim(g.t - 1, 0, 1);
    if (Math.random() < 0.5)
      chispas(w.lado > 0 ? -20 : W + 20, az(60, 520), 1, {
        v: 60,
        sube: 0,
        g: 0,
        d: 0.9,
        s: 1.1,
        gota: 1,
        c: ['#ffffffb0', '#7cc26a', '#e9b04a'],
        vx: w.lado * 0.6,
      });
  } else w.lado = 0;
  E.simular(g, dt);
  if (modo !== 'juego' || !g) return;
  M.simular(g, dt);
  V.simular(g, dt, {
    mano,
    soltarMano: () => (mano = null),
    echarDirecto,
    perder,
    desperto,
    llego: () => decir(L.llegamos, '#ffd23f', 48, 1.1, 640),
  });
  if (modo !== 'juego') return;
  const aguanta = reto
    ? 17
    : g.rara === 'hule'
      ? 40
      : nivel === 0
        ? 40
        : g.extra
          ? 14
          : nivel < 4
            ? 25
            : (nivel < 8 ? 20 : 17) + 2 * Math.min(3, fallos);
  if (!mano && !g.gi?.dedo) g.base = Math.min(w.estira, reto ? 24 : 99); // lo que ya estira sin tocarla: siempre queda margen para un empujón suave
  g.tenso = lim(
    (w.estira * (mano?.cierra && nivel < 24 ? 0.7 : 1)) /
      Math.max(aguanta, (g.base || 0) + (reto ? Math.max(0.5, 8 - w.cs.length * 0.55) : g.extra ? 6 : 9)),
    0,
    1.4,
  );
  const temprano = !!mano && nivel > 0 && nivel < 24 && !reto && faltan() > 0; // todavía falta echar algo: empujar ahora no cierra ni daña
  if (g.fase === 'mete' || g.fase === 'cupo') {
    if (g.tenso > 0.62 && (g.cruj = (g.cruj || 0) - dt) < 0) {
      g.cruj = 0.3 - g.tenso * 0.14;
      S.crujir();
    }
    if (mano && g.asoma && !faltan() && g.fase === 'mete' && w.carga > 3) {
      g.aire = (g.aire || 0) + dt;
      if (g.aire > 0.3) {
        g.aire = 0;
        const q = tope().c;
        for (const c of w.cs) if (c.chico > 0.6) encoger(c, 0.985);
        if (q && q.chico > 0.42) encoger(q, 0.93);
        S.soplo?.();
        for (const s of [-1, 1])
          chispas(BX + s * (w.ancho - 10), g.boca - 6, 4, { v: 190, sube: 120, g: -60, d: 0.5, s: 1.3, gota: 1, c: ['#ffffffb0'] });
      }
    }
    g.gracia = (g.gracia || 0) - dt;
    g.culpa = mano?.dentro ? 0.15 : (g.culpa || 0) - dt;
    g.golpeo = (g.golpeo || 0) - dt;
    g.aviso = !temprano && g.tenso > 1 && g.gracia < 0 && g.culpa > 0 ? g.aviso + dt : Math.max(0, g.aviso - dt * 2);
    if (g.tenso > 0.7) g.debil = ladoDebil();
    if (g.aviso > 0.4) {
      g.aviso = 0;
      g.gracia = 1;
      if (rasgar()) return;
      if (mano?.dur > 0.12) asentar();
      if (g.gi) g.gi.pide = 0;
      if (mano && !mano.sola) g.regresa = 0.8; // si no quitó el dedo, la mano vuelve sola
      mano = null; // el susto le quita la mano: nunca truena en el mismo empujón
    }
  }
  if (!portada && !m && !g.viaje && (g.fase === 'cupo' || (g.fase === 'mete' && !faltan() && !g.cinta.length))) {
    const q = tope(),
      quieta = Math.abs(q.y - (g.yAnt ?? q.y)) < 0.8;
    g.yAnt = q.y;
    g.alto = q;
    const sale = q.y < g.boca - (g.fase === 'cupo' ? 56 : mano && g.ata > 0.1 ? 44 : 38); // lo que ya iba cerrando no se pierde por un pelito
    g.asoma = sale;
    g.tSac = sale ? (g.tSac || 0) + (mano || g.sa?.dedo || g.sa?.cae ? 0 : dt) : 0;
    if (g.fase === 'cupo') {
      g.tSale = sale && !mano ? (g.tSale || 0) + dt : 0;
      if (g.tSale > 0.9) {
        g.fase = 'mete';
        g.cinta = [];
        g.tAso = 1;
        g.solo = 0;
        g.volvio = 1;
      }
    } else if (g.roto && !sale && !mano && !g.gi?.dedo && !g.sa?.dedo && g.tRoto > 1.4)
      cupo(); // ya perdido lo pedido, no hay que seguir amarrando
    else if (!M.manda(g)) {
      g.tAso = sale && (quieta || g.tAso > 0.7) ? (g.tAso || 0) + dt : 0;
      g.tAso = sale && !mano ? Math.max(g.tAso, (g.tSal2 = (g.tSal2 || 0) + dt) > 0.6 ? 0.71 : 0) : (g.tSal2 = 0);
      if (
        !sale &&
        nivel &&
        !reto &&
        !g.toco &&
        !g.extra &&
        !mano &&
        quieta &&
        (g.colado || 0) < (nivel < 2 ? 1 : g.rara === 'mini' ? 6 : 3) &&
        (g.tCol = (g.tCol || 0) + dt) > 0.25
      ) {
        g.tCol = 0;
        g.colado = (g.colado || 0) + 1;
        const op = Object.keys(FRAGIL)
          .concat('lata', 'pan', 'balon', 'ovillo', 'cereal', 'maceta', 'trompo', 'cubeta', 'taxi')
          .filter(k => PASA[k] && !cerrada(k) && k !== g.jefe && k !== 'huevo' && !(COME[g.come] || []).includes(k) && !g.w.cs.some(c => c.k === k));
        g.l.push(de(op));
        llegaOtra();
        decir(L.esto, '#fff', 40, 1.8);
        return;
      }
      // con todo abajo, la bolsa se va amarrando (también con la mano adentro)
      if (mano && !sale && g.lista > 0.25) mano.cierra = 1; // ya cabía: al apretar no se vuelve a salir
      w.tapa = mano?.cierra ? g.boca - 24 : 0;
      const antes = g.ata || 0;
      g.ata = lim(antes + (sale ? -dt * 0.12 : mano ? dt : 0), 0, ATAR); // lo ganado casi no se pierde
      g.lista = !sale && !mano ? (g.lista || 0) + dt : 0;
      if (!sale && ((antes / ATAR) * 5) | 0 && (((antes / ATAR) * 5) | 0) < (((g.ata / ATAR) * 5) | 0)) S.nota(4 + (((g.ata / ATAR) * 5) | 0) * 2);
      // una cosa más que cayó bien abajo no pide otro empujón
      g.abajo = mano ? 0 : Math.max(0, (g.abajo || 0) + (sale ? -dt * 0.5 : dt)); // si algo tiembla en la orilla, tampoco se queda esperando
      if (
        (g.emp && g.abajo > 2.5 && !sale && !m) ||
        g.ata >= ATAR ||
        ((g.extra || g.fuera) && !reto && g.lista > 0.7 && quieta) ||
        (g.fuera && g.pagado && !mano && (g.tFuera = (g.tFuera ?? 0) + dt) > 0.9 && g.tFuera < 9 && (g.tFuera = 9)) || // ya estaba cerrada: sin el extra, vuelve a cerrar
        (g.emp && g.lista > 1 && quieta && !m)
      )
        cupo();
    }
  }
  if (g.pausa > 0) g.pausa -= dt;
  if (g.regresa > 0 && (g.regresa -= dt) <= 0 && dedoEn && !mano && !m && g.fase === 'mete' && !M.manda(g)) {
    ponMano(dedoEn.px, dedoEn.py, 1);
  }
  if (mano?.sola && (mano.sola -= dt) <= 0) soltarMano();
  if (mano?.baja > 0 && g.tenso < 0.7 && !(g.cuidado > 0)) {
    const d = Math.min(mano.baja, 70 * dt);
    mano.baja -= d;
    mano.fy += d;
    dAlto -= d;
  }
  // el dedo ya estaba puesto cuando tocó cerrar: también vale, sin quitarlo
  if (dedoEn && !mano && !m && g.fase === 'mete' && !faltan() && !g.cinta.length && !g.cartel && !g.viaje) {
    if (M.manda(g)) M.sigueDedo(g, dedoEn.px, dedoEn.py);
    else if (!(g.regresa > 0)) g.regresa = 0.5;
  }
  if (g.cuidado > 0) g.cuidado -= dt;
  if (!temprano && (g.culpa > 0 || g.golpeo > 0))
    for (const c of [...w.cs]) {
      const jefe = c.k === g.jefe && !c.extra,
        li = jefe ? AGUANTA : FRAGIL[c.k];
      if (!li || c.ya || c.pre < li) continue;
      const a0 = c.ap || 0;
      if (!jefe && nivel < 24 && c.avisa > 0) {
        c.avisa -= dt; // primero se señala, y da tiempo de aflojar
        g.cuidado = 0.3;
        continue;
      }
      c.ap =
        a0 +
        (mano?.cierra ? 0.12 : 1) *
          dt *
          (nivel === 0 ? 0.3 : jefe && nivel < 4 ? 0.55 : 1) *
          Math.min(jefe ? 0.95 : 2.4, 0.25 + (c.pre - li) / (jefe ? 12 : 7));
      if (((a0 / 0.16) | 0) < ((c.ap / 0.16) | 0)) {
        S.crujir();
        c.tiembla = 0.22;
      }
      if (!jefe && !c.aviso1 && c.ap > PASA[c.k][0] * 0.35) c.avisa = c.aviso1 = 0.7;
      if (c.ap > (jefe ? RINDE : PASA[c.k][0] + 0.2)) romper(c);
    }
  // a golpes se quiebra; despacito, aguanta
  if (mano && !temprano && w.carga > 14)
    for (const c of [...w.cs]) {
      const rx = PASA[c.k];
      if (!rx || c.ya || (c.k === g.jefe && !c.extra) || !c.ps.some(p => Math.hypot(p.x - mano.x, p.y - mano.y) < mano.r + R + 5)) continue;
      const antes = c.ap || 0;
      if (c.avisa > 0 && nivel < 24) {
        c.avisa -= dt; // un respiro para aflojar
        g.cuidado = 0.3;
        continue;
      }
      c.ap =
        antes +
        dt *
          Math.min(2.2, 0.5 + w.carga / 90) *
          (0.75 + lim(Math.hypot(mano.fx - mano.x, mano.fy - mano.y) / 60, 0, 1.6)) *
          (nivel === 0 ? 0.4 : c === g.senal && nivel < 12 ? 0.6 : 1);
      if ((antes < rx[0] * 0.35 && c.ap >= rx[0] * 0.35) || (rx[0] > 0.6 && ((antes / 0.3) | 0) < ((c.ap / 0.3) | 0))) {
        S.crujir();
        temblar(4);
        c.tiembla = 0.2;
        if (!c.aviso1) c.avisa = c.aviso1 = 0.7;
        g.cuidado = 0.9;
      }
      if (c.ap > rx[0] * 0.3) g.cuidado = Math.max(g.cuidado || 0, 0.3);
      if (c.ap > rx[0]) romper(c);
    }
  // lo pesado encima de lo pedido lo va venciendo: hay que quitárselo
  if (!mano && nivel >= POR_FIESTA && !g.mm && g.fase === 'mete' && !g.roto && !g.viaje)
    for (const c of [...w.cs]) {
      if (c.k !== g.jefe || c.extra || c.ya) continue;
      const carga =
        !PESADO.test(c.k) &&
        !/mini|agua|lluvia/.test(g.rara) &&
        w.cs.find(
          o =>
            PESADO.test(o.k) &&
            !o.libre &&
            o.y < c.y - 24 &&
            c.ps.some(p => o.ps.some(q => p.y - q.y > R * 0.9 && Math.hypot(p.x - q.x, p.y - q.y) < 2 * R + 3)),
        );
      if (carga) {
        c.ap = nivel < 4 ? Math.max(c.ap || 0, Math.min(RINDE * 0.8, (c.ap || 0) + dt * 0.06)) : (c.ap || 0) + dt * 0.08;
        c.encima = carga;
        if (c.ap > RINDE) romper(c, L.peso);
      } else {
        c.encima = null;
        if (c.ap > 0) c.ap = Math.max(0, c.ap - dt * 0.05);
      }
    }
  for (const v of w.cs) if (v.mor > 0 && !w.cs.some(e => COME[e.k]?.includes(v.k))) v.mor = Math.max(0, v.mor - dt * 2);
  if (nivel && g.fase === 'mete' && !mano)
    for (const e of [...w.cs])
      for (const v of COME[e.k] ? [...w.cs] : []) {
        if (v.k !== g.jefe || !COME[e.k].includes(v.k) || (e.ya && !/gall/.test(e.k))) continue;
        const toca = Math.abs(e.x - v.x) < 190 && e.ps.some(p => v.ps.some(q => Math.hypot(p.x - q.x, p.y - q.y) < 2 * R + 4));
        v.mor = Math.max(0, (v.mor || 0) + (toca ? dt : -dt * 0.7));
        if (!toca) continue;
        if (v.k === g.jefe && !v.extra) g.avisoH = g.t;
        e.tiembla = Math.max(e.tiembla || 0, 0.05);
        v.tiembla = Math.max(v.tiembla || 0, 0.05);
        v.toca = 0.1;
        if (((v.mor / 0.4) | 0) > (((v.mor - dt) / 0.4) | 0)) S.nam((v.mor * 4) | 0);
        if (v.mor > hambre()) {
          w.cs.splice(w.cs.indexOf(v), 1);
          g.bocado = { k: v.k, c: v.chico, x: v.x, y: v.y, e, t: 0 };
          e.chico *= 1.14;
          e.q = e.q0.map(([a, b]) => [a * e.chico, b * e.chico]);
          g.perdio = (g.perdio || 0) + 1;
          (g.perdidas ||= []).push(v.k);
          S.eructo();
          decir(L.nam, '#ffd23f', 58, 0.9);
          chispas(v.x, v.y, 24, { v: 340 });
          if (v.k === g.jefe && !v.extra) {
            perdido(v, L.comio);
          }
          break;
        }
      }
  for (const c of w.cs)
    if (c.mecha > 0) {
      c.mecha -= dt;
      c.tiembla = 0.1;
      chispas(c.x + 20, c.y - 50, 2, { v: 160, d: 0.4, s: 1.2, c: ['#ffd23f', '#ffffff', '#ff7a2e'] });
      if (c.mecha <= 0) {
        tronar(c);
        break;
      }
    }
  if (g.baile > 0) {
    const a = g.baile;
    g.baile -= dt;
    if (((a / 0.42) | 0) > ((g.baile / 0.42) | 0)) for (const c of w.cs) for (const p of c.ps) p.vy -= 230;
  }
}
function pinta(c, e = 1, a = 1) {
  const tb = c.tiembla > 0 ? ((c.tiembla -= 0.016), Math.sin(T * 70) * 0.09) : 0;
  const s = sil(c.k),
    i = I[C[c.k][0]],
    M = c.M;
  x.save();
  x.globalAlpha *= a;
  x.translate(c.x, c.y);
  x.rotate(tb);
  const k = c.chico || 1;
  x.transform(M[0], M[2], M[1], M[3], 0, 0);
  x.scale(e * k, e * k);
  x.translate(s.dx, s.dy);
  x.drawImage(i, -s.w / 2, -s.h / 2, s.w, s.h);
  x.restore();
}
// La bolsa de nailon: contorno que sigue lo que lleva dentro.
function contorno(w, dx, nudo = 0) {
  const BOCA = w.boca;
  const p = [],
    n = 14,
    cu = w.cuello;
  if (cu != null && !nudo)
    for (let i = 0; i < 7; i++) {
      const y = mez(cu, BOCA - 26, i / 7);
      p.push([-ladoPared(w, 0, y) - 4, y]);
    }
  for (let i = 0; i <= n; i++) {
    const y = mez(BOCA - 26, PISO + 2, i / n);
    p.push([-ladoPared(w, 0, y) - 4, y]);
  }
  const f = v =>
      v.map(([a, y]) => {
        const t = lim((y - BOCA + 26) / 90, 0, 1),
          k = mez(1, mez(0.1, 1, Math.sin((t * Math.PI) / 2)), nudo);
        return [BX + dx + a * k, y];
      }),
    I1 = f(p),
    D1 = f(p.map(([, y]) => [ladoPared(w, 1, y) + 4, y]));
  return [I1, D1];
}
function camino(A, B, abierto) {
  x.beginPath();
  x.moveTo(...A[0]);
  const cu = l => {
    for (let i = 1; i < l.length - 1; i++) x.quadraticCurveTo(l[i][0], l[i][1], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2);
  };
  cu(A);
  const a = A[A.length - 1],
    b = B[B.length - 1];
  x.quadraticCurveTo(a[0], a[1] + 1, a[0] + 16, a[1] + 1);
  x.lineTo(b[0] - 16, b[1] + 1);
  x.quadraticCurveTo(b[0], b[1] + 1, B[B.length - 2][0], B[B.length - 2][1]);
  cu([...B].reverse().slice(1));
  x.lineTo(...B[0]);
  if (!abierto) x.closePath();
}
function asa(px, y0, alto, an, dir, ga, c1, c2) {
  x.lineCap = 'round';
  for (const [g1, c] of [
    [17, c1 + '70'],
    [13, c2 + 'e0'],
    [4, '#ffffffc0'],
  ]) {
    x.lineWidth = g1;
    x.strokeStyle = c;
    x.beginPath();
    x.moveTo(px - an, y0);
    x.bezierCurveTo(px - an + dir * 6, y0 - alto * ga, px + an + dir * 6, y0 - alto * ga, px + an, y0);
    x.stroke();
  }
  x.lineCap = 'butt';
}
function hoyos(b, dx) {
  if (!b.rasga.length) return;
  x.beginPath();
  x.rect(-400, -500, 1300, 1800);
  for (const r of b.rasga) {
    const s = r.s ? 1 : -1,
      k = rebote(lim(r.t / 0.2, 0, 1)),
      bx = BX + dx + s * (ladoPared(b.w, r.s, r.y) + 6),
      P = (a, c) => [bx - s * a * k, r.y + c * k];
    x.moveTo(...P(-30, -30));
    x.lineTo(...P(4, -27));
    x.quadraticCurveTo(...P(14, -13), ...P(40, -5));
    x.quadraticCurveTo(...P(48, 1), ...P(38, 5));
    x.quadraticCurveTo(...P(17, 12), ...P(5, 30));
    x.lineTo(...P(-30, 32));
    x.closePath();
  }
  x.clip('evenodd');
}
function bolsaAtras(b, dx, nudo) {
  x.save();
  hoyos(b, dx);
  atras(b, dx, nudo);
  x.restore();
}
function atras(b, dx, nudo) {
  const BOCA = b.w.boca,
    [c1, c2] = b.col || COLOR[0];
  const [A, B] = contorno(b.w, dx, nudo);
  x.fillStyle = '#0a3a4730';
  x.beginPath();
  x.ellipse(BX + dx, PISO + 4, b.w.ancho + 22, 12, 0, 0, 7);
  x.fill();
  const q = x.createLinearGradient(BX + dx - 110, 0, BX + dx + 110, 0);
  q.addColorStop(0, c1);
  q.addColorStop(0.4, c2);
  q.addColorStop(0.6, c2);
  q.addColorStop(1, c1);
  if (!nudo && b.w.cuello != null) M.cola(b, c1, c2, b.col[2]);
  else if (!nudo) {
    // las asas se van juntando mientras se amarra
    const j = 0.72 * (b.ju = (b.ju || 0) + ((b.w.tapa ? 1 : (b.ata || 0) / ATAR) - (b.ju || 0)) * 0.3),
      m = (A[0][0] + B[0][0]) / 2;
    asa(mez(A[0][0] + 30, m, j), BOCA - 24, 74 - 34 * j, 22, -1 + 5 * j, 1, c1, c2);
    asa(mez(B[0][0] - 30, m, j), BOCA - 24, 74 - 34 * j, 22, 1 - 5 * j, 1, c1, c2);
  }
  camino(A, B);
  x.globalAlpha = 0.5;
  x.fillStyle = q;
  x.fill();
  x.globalAlpha = 1;
}
function bolsaFrente(b, dx, nudo) {
  const BOCA = b.w.boca,
    es = b.w.ancho / 118,
    [c1, c2, c3] = b.col || COLOR[0],
    al = (PISO - BOCA) / 236;
  const [A, B] = contorno(b.w, dx, nudo),
    te = lim(b.tenso || 0, 0, 1);
  x.save();
  x.save();
  hoyos(b, dx);
  camino(A, B);
  x.save();
  x.clip();
  const cx = BX + dx,
    q = x.createLinearGradient(cx - b.w.ancho - 12, 0, cx + b.w.ancho + 12, 0);
  q.addColorStop(0, c1 + '60');
  q.addColorStop(0.13, c2 + '30');
  q.addColorStop(0.28, c2 + '08');
  q.addColorStop(0.74, c2 + '08');
  q.addColorStop(0.9, c2 + '30');
  q.addColorStop(1, c1 + '60');
  x.fillStyle = q;
  x.fillRect(cx - 260, BOCA - 40, 520, 400);
  if (te > 0.35) {
    x.fillStyle = `rgba(255,255,255,${(te - 0.35) * 0.16})`;
    x.fillRect(cx - 260, BOCA - 40, 520, 400);
  }
  x.lineCap = 'round';
  for (const [ax, ay, l, an, op] of [
    [-98 * es, BOCA + 34, 130 * al, 10, 0.5],
    [-78 * es, BOCA + 44, 56 * al, 4, 0.5],
    [102 * es, BOCA + 74, 100 * al, 5, 0.45],
  ]) {
    x.strokeStyle = `rgba(255,255,255,${op})`;
    x.lineWidth = an;
    const k = (ladoPared(b.w, ax < 0 ? 0 : 1, ay + l / 2) - b.w.ancho) * 0.8 * Math.sign(ax);
    x.beginPath();
    x.moveTo(cx + ax, ay);
    x.quadraticCurveTo(cx + ax + k - Math.sign(ax) * -5, ay + l / 2, cx + ax, ay + l);
    x.stroke();
  }
  M.pliegues(b, b.w.ancho, c3);
  for (let i = 0; i < 7; i++) {
    const s = i % 2 ? 1 : -1,
      y = BOCA + 32 + i * 28 * al,
      l = 14 + te * 46 * (0.6 + ((i * 37) % 10) / 16),
      bx = cx + s * (ladoPared(b.w, s > 0 ? 1 : 0, y) + 2);
    x.strokeStyle = `rgba(255,255,255,${0.3 + te * 0.5})`;
    x.lineWidth = 1.6 + te;
    x.beginPath();
    x.moveTo(bx, y);
    x.quadraticCurveTo(bx - s * l * 0.5, y - 5, bx - s * l, y + 4 - i);
    x.stroke();
  }
  x.strokeStyle = '#e8fbff90';
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(cx - 108 * es, PISO - 9);
  x.lineTo(cx + 108 * es, PISO - 9);
  x.stroke();
  x.restore();
  camino(A, B, true);
  x.lineWidth = 4;
  x.strokeStyle = te > 0.8 ? '#ff8f70' : c3;
  x.stroke();
  x.lineWidth = 1.6;
  x.strokeStyle = '#e6fbff';
  x.stroke();
  if (!nudo && b.w.cuello == null) {
    x.lineWidth = 9;
    x.strokeStyle = '#ffffffb8';
    x.beginPath();
    x.moveTo(...A[0]);
    x.quadraticCurveTo(BX + dx, BOCA - 8, ...B[0]);
    x.stroke();
    x.lineWidth = 2;
    x.strokeStyle = c3 + '90';
    x.stroke();
  }
  x.restore();
  for (const r of b.rasga) {
    r.t += 0.016;
    const s = r.s ? 1 : -1,
      k = rebote(lim(r.t / 0.2, 0, 1)),
      bx = BX + dx + s * (ladoPared(b.w, r.s, r.y) + 6);
    const P = (a, b) => [bx - s * a * k, r.y + b * k];
    x.lineJoin = 'round';
    x.lineCap = 'round';
    x.strokeStyle = c3;
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(...P(4, -27));
    x.quadraticCurveTo(...P(14, -13), ...P(40, -5));
    x.quadraticCurveTo(...P(48, 1), ...P(38, 5));
    x.quadraticCurveTo(...P(17, 12), ...P(5, 30));
    x.stroke();
    x.strokeStyle = '#ffffffd0';
    x.lineWidth = 1.4;
    x.stroke();
    for (const e of [-1, 1]) {
      x.fillStyle = c2 + 'e8';
      x.strokeStyle = c3;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(...P(3, e * 30));
      x.quadraticCurveTo(...P(-16, e * 27), ...P(-19, e * 12 + 3 * Math.sin(T * 5 + e)));
      x.quadraticCurveTo(...P(-2, e * 13), ...P(15, e * 12));
      x.quadraticCurveTo(...P(8, e * 20), ...P(3, e * 30));
      x.fill();
      x.stroke();
    }
  }
  if (nudo > 0.4) {
    const k = rebote(lim((nudo - 0.4) / 0.6, 0, 1)),
      ny = BOCA - 26;
    x.save();
    x.translate(BX + dx, ny);
    x.scale(k, k);
    for (const s of [-1, 1]) {
      x.save();
      x.scale(s, 1);
      x.rotate(-0.35);
      const z = x.createLinearGradient(0, -30, 60, 0);
      z.addColorStop(0, '#ffffff');
      z.addColorStop(0.4, c2);
      z.addColorStop(1, c1);
      x.fillStyle = z;
      x.strokeStyle = c3;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(4, 0);
      x.bezierCurveTo(16, -44, 62, -46, 58, -12);
      x.bezierCurveTo(56, 10, 24, 12, 4, 0);
      x.fill();
      x.stroke();
      x.restore();
    }
    x.fillStyle = c2;
    x.strokeStyle = c3;
    x.beginPath();
    x.ellipse(0, 0, 13, 11, 0, 0, 7);
    x.fill();
    x.stroke();
    x.restore();
  }
  x.restore();
}
const anchar = f => {
    x.save();
    x.translate(BX, 0);
    x.scale(1 + borde.x / BX, 1);
    x.translate(-BX, 0);
    f();
    x.restore();
  },
  mesa = y => {
    x.fillStyle = '#2c9f90';
    x.fillRect(-10, y + 6, 440, 700);
    x.save();
    x.translate(0, 2 * (y + 372));
    x.scale(1, -1);
    x.drawImage(I.mesa, -10, y, 440, 378);
    x.restore();
    x.drawImage(I.mesa, -10, y, 440, 378);
  };
function cuadro(dt) {
  T += dt;
  if (window.ICONO) return icono();
  if (modo === 'album') return ALBUM.cuadro(dt);
  if (modo === 'hoy') {
    HOY.cuadro(dt, T);
    return efectos(dt);
  }
  if (modo === 'foto') {
    FOTO.cuadro(dt);
    const f = FOTO.actual();
    if (f.hay && !f.vieja && f.t > f.tFoto + 1.4 && avance.vi !== f.i) {
      avance.vi = f.i;
      AV.guardar(avance);
    }
    efectos(dt);
    casa(32, 744);
    return;
  }
  if (g.lente > 0) {
    g.lente -= dt;
    dt *= 0.3;
  }
  g.t += dt;
  g.tf += dt;
  const lento = modo === 'trueno' && g.tf < 0.5 ? 0.35 : 1;
  if (modo === 'juego' && !(portada && nivel)) simular(dt); // en la portada, la bolsa a medias espera quieta
  if (modo === 'juego' && !portada && !mano && !m && (g.tGua = (g.tGua || 0) + dt) > 2) {
    g.tGua = 0;
    guardaBolsa();
  }
  const entra = (1 - rebote(lim(g.t / 0.4, 0, 1))) * 430 + (g.dx || 0),
    nudo = g.fase === 'nudo' ? lim(g.tf / 0.3, 0, 1) : 0;
  V.fondo(g, T, dt, () => dib(g.calle, BX - 60 - ((g.n * 41) % 130), 236, 900));
  {
    const q = modo === 'juego' && g.fase === 'mete' && !g.extra && !faltan() && !g.cinta.length ? 56 : 0;
    baj += (q - baj) * Math.min(1, dt * 9);
  }
  x.save();
  if (g.lente > 0) {
    const k = 1 + 0.32 * Math.sin(lim((0.9 - g.lente) / 0.25, 0, 1) * 1.571) * lim(g.lente / 0.2, 0, 1),
      fx = lim(g.foco.x, 120, W - 120);
    x.translate(fx, g.foco.y + baj);
    x.scale(k, k);
    x.translate(-fx, -g.foco.y - baj);
  }
  x.translate(0, baj);
  if (va) {
    va.t += dt;
    if (va.t > 0.5) va = null;
  }
  if (!g.roto && (g.fase === 'cupo' || g.fase === 'nudo')) {
    x.save();
    x.translate(BX, 330);
    x.rotate(T * 0.3);
    for (let i = 0; i < 12; i++) {
      x.rotate(Math.PI / 6);
      x.fillStyle = '#ffe27a55';
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(-52, -560);
      x.lineTo(52, -560);
      x.fill();
    }
    x.restore();
  }
  if (g.susto > 0) g.susto -= dt;
  const te = g.tenso || 0,
    gesto =
      modo === 'trueno' || g.susto > 0
        ? 'boca'
        : g.baile > 0
          ? 'feliz'
          : g.roto
            ? 'apuro'
            : g.fase !== 'mete'
              ? limpio()
                ? 'feliz'
                : 'normal'
              : te > 0.62 || g.rasga.length > 1
                ? 'boca'
                : g.w.cs.length && mano
                  ? 'apuro'
                  : g.asoma
                    ? 'apuro'
                    : g.w.cs.at(-1)?.golpe < 0.7
                      ? 'feliz'
                      : 'normal';
  if (g.boca > 300 && 0) return;
  const vibra = te > 0.7 && modo === 'juego' && g.fase === 'mete' ? az(-2, 2) : 0;
  dib(
    `g-${g.q}-${gesto}`,
    BX + entra + vibra,
    g.boca + 66 + (g.fase === 'nudo' ? -Math.abs(Math.sin(g.tf * 9)) * 16 : g.baile > 0 ? -Math.abs(Math.sin(g.baile * 7.48)) * 22 : 0),
    214,
    { ay: 1, sy: 1 + 0.012 * Math.sin(T * 4) },
  );
  enCabeza(entra, dt);
  if (g.rueda > 0.02) V.camino(g, T);
  anchar(() => {
    x.save();
    x.beginPath();
    x.rect(-20, g.boca + 42, 440, 700);
    x.clip();
    x.translate(0, (g.rueda || 0) * 460);
    mesa(g.boca + 42);
    x.restore();
    if (g.rueda > 0.3) return;
    const s = x.createLinearGradient(0, g.boca + 42, 0, g.boca + 76);
    s.addColorStop(0, '#ffffff50');
    s.addColorStop(0.12, '#0b4a4250');
    s.addColorStop(1, '#0b4a4200');
    x.fillStyle = s;
    x.fillRect(-20, g.boca + 42, 440, 34);
  });
  if (g.noche0 && !g.desperto) {
    x.fillStyle = '#1a1e5a5c'; // de noche, la luz queda en la bolsa
    x.fillRect(-90, -200, 580, 1200);
  }
  if (va) {
    const d = -460 * (va.t / 0.5) ** 2;
    bolsaAtras(va.b, d, 1);
    x.save();
    {
      const [A, B] = contorno(va.b.w, d, 1);
      camino(A, B);
      x.clip();
    }
    x.translate(d, 0);
    x.translate(BX, PISO);
    x.scale(0.95, 0.83);
    x.translate(-BX, -PISO);
    for (const c of va.b.w.cs) pinta(c);
    x.restore();
    bolsaFrente(va.b, d, 1);
  }
  if (modo === 'juego' || g.desperto) {
    const by =
      g.fase === 'nudo'
        ? -Math.abs(Math.sin(g.tf * 9)) * 26 * Math.max(0, 1 - g.tf)
        : g.fase === 'cupo' && g.tf < 0.7
          ? -Math.abs(Math.sin(g.tf * 9)) * 14
          : -(g.sa?.h || 0);
    x.save();
    x.translate(0, by);
    if (g.sa?.eco) {
      x.translate(BX, PISO);
      x.scale(1 + 0.1 * g.sa.eco, 1 - 0.12 * g.sa.eco);
      x.translate(-BX, -PISO);
    }
    bolsaAtras(g, entra, nudo);
    if (g.rara === 'agua') {
      x.save();
      const [A, B] = contorno(g.w, entra, nudo);
      camino(A, B);
      x.clip();
      x.fillStyle = '#1f8fd098';
      x.beginPath();
      x.moveTo(-60, 900);
      for (let i = -60; i <= 460; i += 20) x.lineTo(i, g.w.agua + 5 * Math.sin(i * 0.05 + T * 3));
      x.lineTo(460, 900);
      x.fill();
      x.fillStyle = '#ffffff90';
      for (let i = 0; i < 9; i++) {
        x.beginPath();
        x.arc(
          BX + entra + Math.sin(i * 2.4) * g.w.ancho * 0.8 + 5 * Math.sin(T * 3 + i),
          PISO - ((T * (40 + i * 7) + i * 61) % Math.max(20, PISO - g.w.agua - 16)),
          3 + (i % 4),
          0,
          7,
        );
        x.fill();
      }
      x.restore();
    }
    x.save();
    x.beginPath();
    {
      const [A, B] = contorno(g.w, entra, nudo);
      camino(A, B);
      if (!nudo && g.w.cuello == null) x.rect(-200, -400, 800, 400 + g.boca - 22);
      x.clip();
    }
    if (nudo) {
      x.translate(BX, PISO);
      x.scale(1 - 0.05 * nudo, 1 - 0.17 * nudo);
      x.translate(-BX, -PISO);
    }
    x.translate(entra, 0);
    for (const c of g.w.cs) {
      if (c.golpe !== undefined) c.golpe += dt;
      if (c.golpe !== undefined && !c.sono && c.ps.some(p => p.vy < 40) && c.golpe > 0.05) {
        c.sono = 1;
        if (/sandia|radio|campana|lata|cubeta|moto|taxi/.test(c.k)) {
          g.golpeo = 0.3;
          for (const o of g.w.cs)
            if (o !== c && !o.ya && FRAGIL[o.k] && o.y > c.y && c.ps.some(p => o.ps.some(q => Math.hypot(p.x - q.x, p.y - q.y) < 2 * R + 4))) {
              S.crujir();
              o.tiembla = 0.5;
              o.ap = (o.ap || 0) + 0.12;
            }
        }
        S.poner();
        S.nota(g.w.cs.length * 2);
        temblar(3);
      }
      if (c.k === g.jefe && !g.roto && !c.extra) {
        const pe = lim(Math.max((c.ap || 0) / RINDE, (c.mor || 0) / hambre()), 0, 1);
        if (pe > 0.25) c.tiembla = Math.max(c.tiembla || 0, mano ? 0.1 : 0);
        brillo(c.x, c.y, sil(c.k).w * 0.62, g.fase === 'mete' ? pe : 0); // ya cerrada y entera, no se pone roja
      }
      pinta(c);
      if (
        g.asoma &&
        g.fase === 'mete' &&
        !faltan() &&
        (c.k !== g.jefe || c.extra || g.alto?.c === c) &&
        Math.sin(T * 9) > 0 &&
        Math.min(...c.ps.map(p => p.y)) - R < g.boca - 24 &&
        alto(c)[0] < g.boca - 38
      ) {
        x.save();
        x.globalCompositeOperation = 'lighter';
        pinta(c, 1, 0.45);
        x.restore();
      }
    }
    x.restore();
    if (g.rara === 'agua') {
      // el agua también se ve delante de las cosas
      x.save();
      const [A, B] = contorno(g.w, entra, nudo);
      camino(A, B);
      x.clip();
      const y = g.w.agua,
        ola = d => {
          x.beginPath();
          for (let i = -60; i <= 460; i += 20) x[i < -50 ? 'moveTo' : 'lineTo'](i, y + d + 5 * Math.sin(i * 0.05 + T * 3));
        };
      ola(0);
      x.lineTo(460, 900);
      x.lineTo(-60, 900);
      x.fillStyle = '#2fa4e642';
      x.fill();
      ola(0);
      x.lineWidth = 5;
      x.strokeStyle = '#ffffffc8';
      x.stroke();
      x.restore();
    }
    dibMano(dt);
    if (g.manchas.length) {
      x.save();
      const [A, B] = contorno(g.w, entra, nudo);
      camino(A, B);
      x.clip();
      x.globalAlpha = 0.86;
      gotas(g.manchas, entra);
      x.restore();
    }
    bolsaFrente(g, entra, nudo);
    if (g.fase === 'mete' || g.fase === 'cupo') M.chorros(g, T);
    for (const c of g.w.cs) {
      if (g.fase === 'mete' && c.mor > 0.05 && c.k === g.jefe && !c.extra)
        reloj(c, undefined, g.w.cs.find(e => COME[e.k]?.includes(c.k))?.k || 'gato');
      else if (c.k === g.jefe && !c.extra && !c.ya && !g.roto && nivel && g.fase === 'mete') {
        const viene = g.sa?.dedo ? M.dano(g.sa.h / 150) : 0; // lo que le va a doler si se suelta aquí
        c.veo = lim((c.veo || 0) + (mano || g.gi?.dedo || g.sa?.dedo || c.ap > 0.05 ? dt * 8 : -dt * 2), 0, 1);
        if (c.veo > 0) reloj(c, lim(((c.ap || 0) + viene) / RINDE, 0, 1), null, c.veo, c.encima?.k);
      }
    }
    // lo demás también se quiebra: se señala lo que está por romperse
    const falta = c => (!fragil(c) || (c.k === g.jefe && !c.extra) || !PASA[c.k] ? 0 : (c.ap || 0) / PASA[c.k][0]),
      malas = mano && !mano.sola && g.fase === 'mete' && nivel ? g.w.cs.filter(c => falta(c) > 0.3 && !(c.mor > 0.05)) : [];
    for (const c of malas.sort((p, q) => falta(q) - falta(p)).slice(0, 2)) {
      // un aviso que se entiende solo: ¡esto se rompe!
      const e = 1 + 0.12 * Math.sin(T * 22);
      x.beginPath();
      x.arc(c.x, c.y, 21 * e, 0, 7);
      x.fillStyle = '#ff4a3a';
      x.fill();
      x.lineWidth = 5;
      x.strokeStyle = '#fff';
      x.stroke();
      txt('!', c.x, c.y + 1, 32 * e, '#fff', { g: 0 });
    }
    x.restore();
  }
  if (modo === 'juego' && !(portada && nivel)) {
    for (const c of [...g.cinta]) if (c !== m?.c) enMesa(c, dt);
    if (m) enMano(dt);
    const n = g.l.length;
    if (n) {
      // lo que todavía no sale a la mesa
      txt(L.quedan(n), W - 48, 762, 20, '#ffffffd0', { g: 4 });
    }
  }
  if (g.cuenta?.length && (g.tCu -= dt) < 0) {
    const c = g.cuenta.shift();
    g.tCu = 0.07;
    if (!g.roto && g.w.cs.includes(c)) {
      if (reto || sano(c)) {
        chispas(c.x, c.y, 7, { v: 170, d: 0.5 });
        S.nota?.(g.w.cs.length - g.cuenta.length);
      } else flota('✕', c.x, c.y + 20, 46, '#ff5a3a');
    }
    if (!g.cuenta.length && limpio()) {
      S.moneda();
    }
  }
  letreros(dt);
  if (g.fase === 'cupo' && !portada) {
    if (g.solo && g.tf > (letra?.s2 ? 2 : 1)) amarrar();
    else if (g.pide && g.tf > 0.7) {
      // lo pedido se perdió: puede seguir así o probar con otra bolsa
      const k = rebote(lim((g.tf - 0.7) / 0.2, 0, 1));
      x.save();
      x.translate(BX, 664);
      x.scale(k, k);
      boton(-130, -40, 260, 80, '#ffd23f', '#c98a10');
      txt(L.otra, 0, 0, 36, '#2a1c3a', { g: 0 });
      boton(-90, 50, 180, 50, '#fff', '#b9aec6');
      txt(L.dejar, 0, 75, 20, '#2a1c3a', { g: 0 });
      x.restore();
    } else if (!g.solo && g.tf > 0.7 && !m && !faltan()) {
      const s = rebote(lim((g.tf - 0.7) / 0.25, 0, 1)) * (1 + 0.025 * Math.sin(T * 8));
      x.save();
      x.translate(BX, 728);
      x.scale(s, s);
      boton(-120, -34, 240, 68, '#ffd23f', '#c98a10');
      if (reto) txt(L.cierre(g.w.cs.length), 0, 0, 28, '#2a1c3a', { g: 0 });
      else conGente(L.amarrar, llegan(vale()), 0, 0, 30);
      x.restore();
      if (!letra && g.cinta[0]) {
        const mas = reto ? 0 : llegan(valor([...g.w.cs, g.cinta[0]])) - llegan(vale());
        if (reto && g.w.cs.length > 1) txt(L.mitades, BX, 582, 19, '#ffb4a0');
        const y = (reto ? 556 : 568) + 4 * Math.sin(T * 6),
          s = reto && g.cinta.length > 1 ? L.unos(g.cinta.length) : mas > 0 ? L.con(mas) : L.uno;
        txt(s, mas > 0 ? BX - 18 : BX, y, mas > 0 ? 27 : reto ? 27 : 32, '#fff');
        if (mas > 0) {
          x.font = '27px Poetsen, DoHyeon';
          personita(BX + x.measureText(s).width / 2 + 6, y, '#fff', 1);
        }
      }
    }
  }
  if (g.fase === 'nudo' && g.tf > 0.35 && !g.dicho) {
    g.dicho = 1;
    if (g.viene > 0 && nivel < 3) decir(L.viene, '#ffd23f', 40, 1, 576);
    else if (g.limpio && !(g.viene > 0)) decir(L.entero, '#ffd23f', 40, 1);
    S.moneda();
    chispas(BX, g.boca, 24, { v: 560, sube: 380, d: 1.2 });
  }
  if (g.fase === 'nudo' && g.viene > 0 && nivel > 2 && g.tf > 0.35)
    txt(`+${g.viene}`, BX, 578, 62, '#ffd23f', { e: rebote(lim((g.tf - 0.35) / 0.3, 0, 1)) });
  if (g.fase === 'nudo' && g.viene > 0)
    FOTO.vienen((g.n / POR_FIESTA) | 0, AV.invitados(avance, (g.n / POR_FIESTA) | 0))
      .slice(-g.viene)
      .slice(0, 4)
      .forEach((q, k) => {
        const e = rebote(lim((g.tf - 0.3 - k * 0.1) / 0.3, 0, 1));
        if (e > 0)
          dib(`g-${q}-feliz`, [54, W - 54, 128, W - 128][k], 790 - baj + 170 * (1 - e) - Math.abs(Math.sin(g.tf * 9 + k)) * 14, 170, { ay: 1 });
      });
  if (g.fase === 'nudo' && g.regalo && g.tf > 1.1) {
    const f = g.tf - 1.1;
    if (!g.vioR) {
      g.vioR = 1;
      S.fiesta();
      letra = null;
    }
    const e = rebote(lim(f / 0.35, 0, 1)),
      sal = lim((f - 1.5) / 0.25, 0, 1);
    x.fillStyle = `rgba(42,28,58,${0.88 * Math.min(1, f / 0.2) * (1 - sal)})`;
    x.fillRect(-80, -200, 560, 1200);
    x.save();
    x.translate(BX, 360);
    x.scale(e * (1 - sal), e * (1 - sal));
    x.save();
    x.rotate(T * 0.5);
    for (let i = 0; i < 12; i++) {
      x.rotate(Math.PI / 6);
      x.fillStyle = '#ffd23f70';
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(-120, -900);
      x.lineTo(120, -900);
      x.fill();
    }
    x.restore();
    const s = sil(g.regalo);
    dib(C[g.regalo][0], 0, 0, (s.w * 210) / Math.max(s.w, s.h), { r: Math.sin(T * 5) * 0.08 });
    txt(L.nuevo, 0, -190, 60, '#ffd23f');
    x.restore();
  }
  if (g.fase === 'nudo' && g.tf > (g.regalo ? 2.9 : 1.1)) {
    va = { b: g, t: 0 };
    mano = null;
    if (reto) return (x.restore(), aHoy(g.res));
    if (g.foto) return (x.restore(), alaFoto((g.n / POR_FIESTA) | 0));
    nivel = avance.n;
    cliente();
  }
  if (modo === 'trueno') vuelan(dt * lento);
  if (modo === 'juego') sueltos(dt);
  if (g.rara === 'apaga') {
    const p = mano || (m && { x: m.px, y: m.py - 30 }) || g.luz || { x: BX, y: 330 },
      u = (g.luz ||= { x: BX, y: 330 });
    u.x += (p.x - u.x) * 0.2;
    u.y += (p.y - u.y) * 0.2;
    const a =
        lim((g.t - 0.7) / 0.15, 0, 1) *
        (g.fase === 'nudo' ? 0.3 * (1 - nudo) : g.fase === 'cupo' ? 0.3 : 1) *
        (g.t < 1 && Math.sin(g.t * 60) > 0 ? 0.4 : 1),
      q = x.createRadialGradient(u.x, u.y, 40, u.x, u.y, 260);
    q.addColorStop(0, 'rgba(255,200,90,0.16)');
    q.addColorStop(0.4, 'rgba(40,24,70,0.35)');
    q.addColorStop(1, 'rgba(12,12,46,0.86)');
    x.globalAlpha = a;
    x.fillStyle = q;
    x.fillRect(-80, -200, 560, 1200);
    x.globalAlpha = 1;
  }
  if (g.noche) {
    const n = g.noche;
    n.t += dt;
    const a = Math.min(1, n.t / 0.3) * lim((4.5 - n.t) / 0.6, 0, 1);
    if (n.t > 4.5) g.noche = null;
    const q = x.createRadialGradient(n.c.x, n.c.y, 30, n.c.x, n.c.y, 330);
    q.addColorStop(0, 'rgba(255,190,80,0.25)');
    q.addColorStop(0.35, 'rgba(60,30,70,0.45)');
    q.addColorStop(1, 'rgba(10,14,50,0.86)');
    x.globalAlpha = a;
    x.fillStyle = q;
    x.fillRect(-80, -200, 560, 1200);
    x.globalAlpha = 1;
  }
  g.letrero = !!letra;
  g.baj = baj;
  if (!portada) V.encima(g, T, { C, sil, brillo, L, quieta: !mano && !letra && !faltan() && !g.cinta.length });
  M.encima(g, T, { C, sil, brillo, L });
  if (!(portada && nivel)) E.encima(g, T, { C, brillo });
  efectos(dt * lento);
  x.restore();
  hud();
  x.save();
  x.translate(0, baj);
  if (!(portada && nivel)) V.cielo(g, { C, sil, brillo, L, T, letra });
  guia();
  x.restore();
  if (g.cartel && !portada) cartel(dt);
  if (letra) {
    const q = letra;
    q.t += dt;
    txt(q.s, BX, q.y, q.n, q.c, { e: rebote(lim(q.t / 0.2, 0, 1)), a: 1 - lim((q.t - q.d + 0.2) / 0.2, 0, 1) });
    if (q.s2) {
      const a = 1 - lim((q.t - q.d + 0.2) / 0.2, 0, 1),
        l = q.k2.slice(0, 5);
      txt(q.s2, BX, q.y + 42, 23, '#fff', { a });
      l.forEach((k, i) => {
        const s = sil(k),
          px = BX + (i - (l.length - 1) / 2) * 54;
        dib(C[k][0], px, q.y + 84, (s.w * 54) / Math.max(s.w, s.h), { a });
        txt('✕', px + 15, q.y + 98, 20, '#ff5a3a', { a });
      });
    }
    if (q.t > q.d) letra = null;
  }
  if (modo === 'trueno' && g.tf > 1) {
    if (g.res) txt(L.mitad(g.res.n), BX, 600, 28, '#ffd23f', { e: rebote(lim((g.tf - 1) / 0.3, 0, 1)) }); // por qué bajó el número
    const k = rebote(lim((g.tf - 1) / 0.2, 0, 1));
    x.save();
    x.translate(BX, 664);
    x.scale(k, k);
    boton(-130, -40, 260, 80, '#ffd23f', '#c98a10');
    txt(reto ? L.vuelve : L.otra, 0, 0, 36, '#2a1c3a', { g: 0 });
    if (nivel > 1 && !reto) {
      boton(-90, 50, 180, 50, '#fff', '#b9aec6');
      txt(L.dejar, 0, 75, 20, '#2a1c3a', { g: 0 });
    }
    x.restore();
  }
}
// Solo para dibujar el icono de la app (scripts/icono.mjs).
function icono() {
  const q = x.createRadialGradient(BX, 380, 40, BX, 380, 330);
  q.addColorStop(0, '#ffe88a');
  q.addColorStop(1, '#ffb52e');
  x.fillStyle = window.ICONO === 'solo' ? '#ffc23c' : q;
  x.fillRect(-90, -120, 580, 1100);
  if (window.ICONO === 'fondo') return;
  bolsaAtras(g, 0, 0);
  dib('b-sandia', 128, 452, 168);
  dib('r-balon', 262, 462, 150);
  dib('gato', 200, 272, 300, { r: 0.06 });
  bolsaFrente(g, 0, 0);
}
function vuelan(dt) {
  for (const v of g.vuela) {
    v.vy += 1500 * dt;
    v.x += v.vx * dt;
    v.y += v.vy * dt;
    v.r += v.w * dt;
    const s = sil(v.c.k),
      k = 1 + Math.max(0, 0.5 - Math.abs(g.tf - 0.5));
    if (v.y > 760 - s.h / 3 && v.vy > 0) {
      v.y = 760 - s.h / 3;
      v.vy *= -0.45;
      v.vx *= 0.7;
      v.w *= 0.5;
      if (Math.abs(v.vy) > 120) S.poner();
    }
    if ((v.x < 20 && v.vx < 0) || (v.x > W - 20 && v.vx > 0)) v.vx *= -0.7;
    dib(C[v.c.k][0], v.x, v.y, s.w * k, { r: v.r });
  }
}
let ida = null; // la mano que se retira
function dibMano(dt) {
  if (g.no > 0 && !mano) {
    // el gesto viejo aquí no sirve: la mano se asoma, dice que no y se va
    g.no -= dt;
    const k = lim(Math.min((0.9 - g.no) / 0.12, g.no / 0.15), 0, 1);
    x.save();
    x.translate(lim(g.noX, 90, W - 90) + 16 * Math.sin(T * 26) * k, mez(-60, g.boca - 60, k));
    x.rotate(0.3);
    x.drawImage(I.mano, -57, ((-114 * 1300) / 260) * 0.93, 114, (114 * 1300) / 260);
    x.restore();
    txt('✕', lim(g.noX, 90, W - 90), g.boca - 20, 70, '#ff5a3a', { a: k });
  }
  if (mano) ida = { x: mano.x, y: mano.y, lado: mano.lado, v: 500 };
  else if (ida) {
    ida.v += 5200 * dt;
    ida.y -= ida.v * dt;
    ida.x += ida.lado * ida.v * dt * 0.4;
    if (ida.y < -160) ida = null;
  }
  if (!ida) return;
  const an = 114,
    mano1 = ida;
  x.save();
  x.translate(mano1.x, mano1.y);
  x.rotate(mano1.lado * 0.44 + (mano1.x - BX) * 0.0012);
  x.drawImage(I.mano, -an / 2, ((-an * 1300) / 260) * 0.93, an, (an * 1300) / 260);
  x.restore();
}
function antojo() {
  const e = rebote(lim((g.t - 0.3) / 0.25, 0, 1));
  if (e <= 0) return;
  x.save();
  x.translate(62, 118);
  x.scale(e, e);
  if (!g.roto && (g.cielo || (E.enLazo(g) ?? 999) < 175)) x.globalAlpha = 0.4;
  for (const [c, d] of [
    ['#2a1c3a', 4],
    ['#fff', 0],
  ]) {
    x.fillStyle = c;
    x.beginPath();
    x.ellipse(0, 0, 50 + d, 44 + d, 0, 0, 7);
    x.fill();
    x.beginPath();
    x.arc(48, 36, 10 + d, 0, 7);
    x.fill();
    x.beginPath();
    x.arc(64, 50, 5 + d, 0, 7);
    x.fill();
  }
  x.beginPath();
  x.ellipse(0, 0, 50, 44, 0, 0, 7);
  x.fill();
  const s = sil(g.jefe),
    k = 66 / Math.max(s.w, s.h);
  dib(C[g.jefe][0], 0, 0, s.w * k, { a: g.roto ? 0.55 : 1 });
  if (g.roto) {
    g.tRoto += 0.016;
    const z = rebote(lim(g.tRoto / 0.2, 0, 1));
    x.lineCap = 'round';
    for (const [an, co] of [
      [15, '#2a1c3a'],
      [8, '#ff4a3a'],
    ]) {
      x.lineWidth = an;
      x.strokeStyle = co;
      x.beginPath();
      x.moveTo(-24 * z, -22 * z);
      x.lineTo(24 * z, 22 * z);
      x.moveTo(24 * z, -22 * z);
      x.lineTo(-24 * z, 22 * z);
      x.stroke();
    }
    x.lineCap = 'butt';
  }
  x.restore();
}
// Estos dos, cada uno por su lado: el que come, la distancia y lo pedido.
function lejos() {
  const e = rebote(lim((g.t - 0.6) / 0.25, 0, 1)),
    abre = 3 * Math.sin(T * 5);
  x.save();
  x.translate(74, 198);
  x.scale(e, e);
  caja(-62, -25, 124, 50, 25, '#2a1c3a');
  caja(-58, -21, 116, 42, 21, '#fff');
  for (const [k, px] of [
    [g.come, -37],
    [g.jefe, 37],
  ]) {
    const s = sil(k);
    dib(C[k][0], px + Math.sign(px) * abre * 0.5, 0, (s.w * 34) / Math.max(s.w, s.h));
  }
  x.lineWidth = 4.5;
  x.lineCap = x.lineJoin = 'round';
  x.strokeStyle = '#ff4a3a';
  x.beginPath();
  const a = 12 + abre * 0.6;
  x.moveTo(-a, 0);
  x.lineTo(a, 0);
  for (const s of [-1, 1]) {
    x.moveTo(s * (a - 6), -6);
    x.lineTo(s * a, 0);
    x.lineTo(s * (a - 6), 6);
  }
  x.stroke();
  x.restore();
}
function brillo(px, py, rr, pe = 0) {
  const co = pe > 0.25 ? ['#ff9a7a', '#ff5a3a'] : ['#fff3a8', '#ffe06a'];
  const q = x.createRadialGradient(px, py, rr * 0.2, px, py, rr);
  q.addColorStop(0, co[0] + 'e0');
  q.addColorStop(0.55, co[1] + '80');
  q.addColorStop(1, co[1] + '00');
  x.fillStyle = q;
  x.beginPath();
  x.arc(px, py, rr * (1 + 0.06 * Math.sin(T * 5)), 0, 7);
  x.fill();
}
function enMesa(c, dt) {
  if (g.rara === 'mini' && !c.min) {
    c.min = 1;
    c.s *= 0.66;
  }
  if (c.k === g.jefe && !c.extra) brillo(c.x, c.y, 66);
  if (c.espera > 0) {
    c.espera -= dt;
    if (c.espera <= 0) S.toc();
    return;
  }
  const f = 1 - Math.exp(-11 * dt);
  c.nx = c.extra && !reto ? BX : 72 + c.lugar * 123;
  c.x += (c.nx - c.x) * f;
  if (c.salto > 0) c.salto -= dt;
  c.y += (BANDA - (c.salto > 0 ? 46 * Math.sin((c.salto / 0.35) * Math.PI) : 0) - c.y) * (c.salto > 0 ? 0.5 : f);
  c.r += (0 - c.r) * f;
  const s = sil(c.k),
    e = c.extra ? Math.min((reto ? 1 : 1.15) * c.s, 108 / s.h) * (1 + 0.05 * Math.sin(T * 7)) : c.s;
  x.fillStyle = '#0b3a3440';
  x.beginPath();
  x.ellipse(c.x, BANDA + (s.h * e) / 2, s.w * e * 0.45, 8, 0, 0, 7);
  x.fill();
  dib(C[c.k][0], c.x, c.y, s.w * e, { r: c.r });
}
function enMano(dt) {
  const c = m.c,
    f = 1 - Math.exp(-34 * dt),
    tx = m.px,
    ty = m.py - 34;
  c.r = lim((tx - c.x) * 0.012, -0.3, 0.3) + c.r * 0.6;
  c.x += (tx - c.x) * f;
  c.y += (ty - c.y) * f;
  const s = sil(c.k);
  x.save();
  x.globalAlpha = 0.25;
  x.filter = 'brightness(0)';
  dib(C[c.k][0], c.x + 8, c.y + 22, s.w, { r: c.r });
  x.restore();
  dib(C[c.k][0], c.x, c.y, s.w * 1.05, { r: c.r });
}
function enCabeza(entra, dt) {
  const hy = g.boca + 66,
    cz = g.cariz;
  if (cz) {
    cz.t += dt;
    const a = 1 - lim((cz.t - 2.6) / 0.5, 0, 1);
    if (a <= 0) g.cariz = null;
    else {
      x.globalAlpha = a;
      if (cz.t > 0.12)
        gotas(
          cz.l.map(([a1, b1, r1, d1, f1]) => ({ x: BX + a1, y: hy - 90 + b1 * 0.75, r: r1, c: cz.c, t: cz.t, cae: d1, f: f1 })),
          entra,
        );
      x.globalAlpha = 1;
    }
  }
  for (const [n, s] of (g.gatos || []).entries()) {
    s.t += dt;
    const lado = s.colado && n > 0, // los demás colados esperan a los lados de la bolsa
      k = lim(s.t / 0.42, 0, 1),
      dx = lado
        ? n % 2
          ? 34 + (n >> 1) * 64
          : W - 34 - ((n >> 1) - 1) * 64
        : BX + entra + 6 + (n % 2 ? 7 : 0) * n + (n ? Math.sin(T * 2.4) * n * 3 : 0),
      dy = lado ? 210 : hy - 230 - n * Math.min(62, Math.max(18, (hy - 330 + baj) / Math.max(1, g.gatos.length - 1)));
    if (k >= 1 && !s.ok) {
      s.ok = 1;
      s.g = 0;
      S.poner();
      temblar(5);
      g.susto = 0.9;
    }
    if (s.ok) s.g += dt;
    const b = s.ok ? Math.exp(-7 * s.g) * Math.cos(s.g * 26) * 0.2 : 0;
    dib(s.i, mez(s.x, dx, k), mez(s.y, dy, k) - Math.sin(k * Math.PI) * 130 + 52, (lado ? 84 : 118) * s.k, {
      ay: 1,
      r: s.ok ? 0.05 * Math.sin(T * 3) : (1 - k) * 5,
      sx: 1 + b,
      sy: 1 - b,
    });
  }
}
function sueltos(dt) {
  const bo = g.bocado; // lo que se tragan se va directo a la boca
  if (bo) {
    bo.t += dt;
    const k = lim(bo.t / 0.28, 0, 1);
    dib(C[bo.k][0], mez(bo.x, bo.e.x, k), mez(bo.y, bo.e.y - 40, k) - Math.sin(k * 3.14) * 40, sil(bo.k).w * bo.c * (1 - 0.85 * k), { r: k * 5 });
    if (k >= 1) g.bocado = null;
  }
  const u = g.vuela1;
  if (u) {
    u.vy += 1700 * dt;
    u.x += u.vx * dt;
    u.y += u.vy * dt;
    u.r += 7 * dt;
    dib(C[u.c.k][0], u.x, u.y, sil(u.c.k).w, { r: u.r });
    if (u.y > 900) g.vuela1 = null;
  }
  const f = g.cohete;
  if (f) {
    f.t += dt;
    const v = 620;
    f.a += (Math.sin(f.t * 17) * 9 + 3) * dt;
    f.x += Math.cos(f.a) * v * dt;
    f.y += Math.sin(f.a) * v * dt;
    if (f.x < 20 || f.x > W - 20) {
      f.a = Math.PI - f.a;
      f.x = lim(f.x, 20, W - 20);
    }
    if (f.y < 40 || f.y > 620) {
      f.a = -f.a;
      f.y = lim(f.y, 40, 620);
    }
    chispas(f.x, f.y, 1, { v: 80, d: 0.5, s: 1.4, gota: 1, c: ['#ffffffa0'] });
    const k = 1 - f.t / 1.5;
    if (k <= 0.12) {
      g.cohete = null;
      S.toc();
    } else dib(C[f.c.k][0], f.x, f.y, sil(f.c.k).w * (0.3 + 0.7 * k), { r: f.a, sx: 1 + 0.2 * Math.sin(f.t * 40), sy: 1 - 0.2 * Math.sin(f.t * 40) });
  }
  const h = g.chorro;
  if (h) {
    h.t += dt;
    if (h.t > 0.55) g.chorro = null;
    else {
      const X = h.c.x,
        Y = Math.min(h.c.y - 20, g.boca + 90),
        tx = BX,
        ty = g.boca - 60,
        n = 16;
      x.lineCap = 'round';
      for (const [an, col] of [
        [24, h.col],
        [9, '#ffffff'],
      ]) {
        x.strokeStyle = col;
        x.beginPath();
        for (let i = 0; i <= n; i++) {
          const k = (i / n) * lim(h.t / 0.12, 0, 1),
            px = mez(X, tx, k) + Math.sin(k * 9 - h.t * 60) * 5 * k,
            py = mez(Y, ty, k) - Math.sin(k * Math.PI) * 60;
          x.lineWidth = an * (1 - h.t / 0.7);
          i ? x.lineTo(px, py) : x.moveTo(px, py);
        }
        x.stroke();
      }
      x.lineCap = 'butt';
      chispas(tx, ty, 3, { v: 420, sube: 120, d: 0.8, s: 1.6, gota: 1, c: [h.col, '#ffffff'] });
    }
  }
}
const CASA = W - 108;
const casa = (px, py) => {
  caja(px - 17, py - 16, 34, 32, 16, '#2a1c3a');
  x.fillStyle = '#fff';
  x.beginPath();
  x.moveTo(px, py - 10);
  x.lineTo(px + 11, py);
  x.lineTo(px + 7, py);
  x.lineTo(px + 7, py + 9);
  x.lineTo(px - 7, py + 9);
  x.lineTo(px - 7, py);
  x.lineTo(px - 11, py);
  x.closePath();
  x.fill();
};
// Pone la mano arriba de las cosas, donde está el dedo. Con el dedo muy abajo, empuja lo que se mueva.
function ponMano(px, py, otraVez) {
  dAlto = otraVez ? py - Math.max(20, cima(g.w) - 30) : py < 570 ? 0 : py - 170;
  py -= dAlto;
  const lx = g.w.ancho - 14;
  px = lim(px, BX - lx, BX + lx);
  g.toco = 1;
  g.regresa = 0;
  mano = {
    baja: otraVez ? 90 : 0, // volvió sola: sigue bajando despacito mientras no quite el dedo
    lejos: dAlto > 0 && !otraVez, // tocó fuera de la bolsa
    den: py < 570 && nivel && !reto && !otraVez ? enBolsa(px, py + dAlto) : null,
    t0: T,
    y0: py,
    x: px,
    y: Math.max(-40, Math.min(py - 14, cima(g.w) - 50)),
    fx: px,
    fy: py - 14,
    r: 36,
    lado: px < BX - 30 ? -1 : 1,
  };
}
function soltarMano() {
  if (!mano) return;
  if (g.rara === 'hule' && g.fase === 'mete' && (mano.dur || 0) > 0.12) {
    // el hule regresa todo de un brinco
    g.ata = 0;
    S.resorte();
    for (const c of g.w.cs) for (const p of c.ps) p.vy -= 880;
  }
  if ((mano.dur || 0) > 0.12 && modo === 'juego') asentar(); // un toquecito no aplasta nada: hay que empujar de verdad
  mano = null;
}
let enCasa = -1e9; // el segundo toque de un doble toque no vuelve a entrar
const aCasa = () => {
  S.toc();
  guardaBolsa(1);
  reto = null;
  va = letra = mano = m = null;
  portada = true;
  modo = 'juego';
  nivel = avance.n;
  cliente();
  window.empezo = 0;
  enCasa = performance.now();
  dispatchEvent(new Event('portada'));
};
let vF = 0;
function hud() {
  if (portada) return;
  casa(CASA, 28);
  if (modo === 'juego' && g.jefe && !g.vioR) {
    antojo();
    if (g.come && !g.roto) lejos();
  }
  if (g.hoy) {
    // cuántas lleva esta bolsa y, abajo, cuánto va del día
    caja(BX - 62, 8, 124, 66, 22, '#2a1c3a');
    vF += (g.w.cs.length - vF) * 0.2;
    // la meta es de las tres bolsas: en la primera todavía no se ha explicado
    if (diario[reto.d]?.[0])
      txt(`${g.res ? diario[reto.d][0] : (diario[reto.d]?.[0] || 0) + g.w.cs.length} / ${reto.tema.meta}`, BX, 60, 17, '#cbbfe0', { g: 0 });
    return txt('' + (g.trono ? g.res.n : g.w.cs.length), BX, diario[reto.d]?.[0] ? 32 : 42, 34, '#ffd23f', {
      g: 0,
      e: 1 + 0.3 * lim(Math.abs(g.w.cs.length - vF), 0, 1),
    });
  }
  const i = (g.n / POR_FIESTA) | 0;
  // las ocho bolsas de la fiesta
  caja(12, 14, 170, 28, 14, '#2a1c3a');
  AV.deFiesta(avance, i).forEach((v, k) => {
    const px = 26 + k * 20.2,
      ya = k === g.n % POR_FIESTA;
    x.fillStyle = v ? (v[0] === AV.ENTERO ? '#4fd08a' : '#ff5a3a') : ya ? '#ffd23f' : '#6b5a80';
    x.beginPath();
    x.arc(px, 28, ya ? 8 + Math.sin(T * 5) : 6, 0, 7);
    x.fill();
  });
  // cuánta gente viene ya a la fiesta
  const n = AV.invitados(avance, i);
  vF += (n - vF) * 0.1;
  const s = 1 + 0.35 * lim(Math.abs(n - vF), 0, 1);
  caja(W - 84, 12, 72, 32, 16, '#2a1c3a');
  personita(W - 64, 26, '#ffd23f'); // la misma figura que en el botón
  txt('' + n, W - 36, 29, 21, '#fff', { g: 0, e: s });
}
// La raya: todo tiene que quedar debajo. Lo que se pasa, parpadea.
// Donde ya no aguanta, el plástico se pone blanco y se abre una rajita.
function debil() {
  if (g.mm && g.debil == null) g.debil = 1;
  if (g.debil == null || g.fase !== 'mete') return;
  const k = Math.max(lim(((g.tenso || 0) - 0.7) / 0.3, 0, 1), lim(g.gi?.mal || 0, 0, 1), g.sa ? lim((g.sa.gasta - 0.3) / 0.6, 0, 1) : 0);
  g.kd = (g.kd || 0) + (k - (g.kd || 0)) * 0.2;
  if (g.kd < 0.04) return;
  const s = g.debil ? 1 : -1,
    y = g.boca + 50 + g.rasga.length * 60,
    px = BX + (g.dx || 0) + s * (ladoPared(g.w, g.debil, y) - 6),
    a = lim(g.aviso / 0.4, 0, 1);
  x.save();
  x.translate(px + (a ? az(-2, 2) : 0), y);
  const q = x.createRadialGradient(0, 0, 4, 0, 0, 46);
  q.addColorStop(0, `rgba(255,255,255,${0.95 * g.kd})`);
  q.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = q;
  x.beginPath();
  x.ellipse(0, 0, 30, 46, 0, 0, 7);
  x.fill();
  x.lineCap = x.lineJoin = 'round';
  for (const [an, co] of [
    [9, '#fff'],
    [4.5, '#ff4a3a'],
  ]) {
    x.lineWidth = an;
    x.strokeStyle = co;
    x.beginPath();
    const h = 8 + 14 * g.kd + 16 * a;
    x.moveTo(-3, -h);
    x.lineTo(4, -h * 0.35);
    x.lineTo(-4, h * 0.3);
    x.lineTo(3, h);
    x.stroke();
  }
  x.restore();
}
function raya() {
  if (portada || g.fase !== 'mete' || g.viaje || g.cartel || g.t < 0.5) return;
  const espera = faltan() || g.cinta.length;
  const y = g.boca - 38,
    a = g.w.ancho + 14;
  x.save();
  x.translate(g.dx || 0, 0);
  x.lineCap = 'round';
  x.setLineDash([2, 15]);
  x.globalAlpha = espera ? 0.5 : 1;
  for (const [an, co] of [
    [10, '#2a1c3a'],
    [5, espera ? '#ffffff' : g.asoma ? '#ffd23f' : '#4fd08a'],
  ]) {
    x.lineWidth = an;
    x.strokeStyle = co;
    x.beginPath();
    x.moveTo(BX - a, y);
    x.lineTo(BX + a, y);
    x.stroke();
  }
  // se va cerrando de las orillas al centro
  const k = (g.ata || 0) / ATAR;
  if (k > 0.02) {
    x.setLineDash([]);
    for (const [an, co] of [
      [17, '#2a1c3a'],
      [10, '#4fd08a'],
    ]) {
      x.lineWidth = an;
      x.strokeStyle = co;
      x.beginPath();
      for (const s of [-1, 1]) {
        x.moveTo(BX + s * a, y);
        x.lineTo(BX + s * a * (1 - k), y);
      }
      x.stroke();
    }
  }
  x.restore();
}
// De lo que se sale, primero lo que aguanta el empujón.
function senalada() {
  const b = tope(1),
    l = g.w.cs.filter(c => alto(c)[0] < g.boca - 38 && c.k !== g.jefe);
  const c = l.find(c => c === b?.c && !fragil(c)) || l.filter(c => !fragil(c)).sort((p, q) => alto(p)[0] - alto(q)[0])[0];
  g.senal = c || b?.c;
  if (!c || c === b?.c) return b;
  const z = c.ps.reduce((p, q) => (q.y < p.y ? q : p));
  return { c, x: z.x, y: z.y - R };
}
const fragil = c => !c.ya && (FRAGIL[c.k] || (PASA[c.k]?.[0] ?? 9) < 0.8);
function guia() {
  if (modo !== 'juego') return;
  debil();
  if (!g.gi || !M.manda(g)) raya();
  if (!portada) {
    M.guia(g, T, { L, letra, baj });
    E.guia(g, T, { L, letra, baj });
  }
  const callada = g.rara === 'calla' && !portada && !(g.cohetero?.bum > 0.2);
  const al = !callada && !(portada && nivel) && (g.asoma || portada) && !faltan() && g.fase === 'mete' && !M.manda(g);
  if (al && (!mano || mano.dur > 1.4)) {
    const b = senalada(); // si lleva rato empujando y algo sigue afuera, le dice qué
    if (b && !g.w.cs.some(c => c.encima && !c.ya) && (portada || (nivel < POR_FIESTA && g.tAso > 0.7) || g.tAso > 1.6)) {
      const y = b.y - 34 + 9 * Math.sin(T * 9);
      flechita(!portada && g.jefe && y < 250 - baj ? Math.max(b.x, g.come ? 164 : 146) : b.x, y);
    }
  }
  if (mano && g.fase === 'mete' && !letra && !g.viaje && faltan() && g.w.carga > 3)
    txt(L.faltan(faltan()), BX, Math.max(g.boca - 60, 150), 36, '#ffd23f');
  if (
    g.fase === 'mete' &&
    !g.cartel &&
    !mano &&
    !m &&
    !g.ti &&
    !M.manda(g) &&
    !g.w.cs.some(c => c.encima && !c.ya) &&
    !faltan() &&
    !g.cinta.length &&
    g.lista > (nivel < 4 ? 1 : 1.6) &&
    !g.viaje &&
    !letra &&
    !otra()
  ) {
    txt(L.apriete, BX, 640, 34, '#ffd23f', { e: 1 + 0.03 * Math.sin(T * 6) });
    // la mano baja un poquito y se queda: así de suave
    const k = lim(((T * 0.6) % 1) * 2.2, 0, 1),
      y = mez(g.boca - 34, g.boca + 26, k);
    flechita(BX, y - 30);
    punto(BX, y, 17 - 2 * k);
  }
  const sufre =
    mano &&
    !mano.sola &&
    g.fase === 'mete' &&
    (g.tenso > (nivel ? 0.8 : 0.95) ||
      g.gracia > 0 ||
      g.cuidado > 0 ||
      (!g.roto && (g.w.cs.find(c => c.k === g.jefe && !c.extra)?.ap || 0) > RINDE * 0.45));
  if (sufre && !letra) txt(L.suave, BX, g.cinta.length ? PISO - 6 : 640, 36, '#ff8a6b', { e: 1 + 0.05 * Math.sin(T * 30) });
  else if (mano && nivel < 4 && g.fase === 'mete' && g.ata > 0.12 && !g.asoma && !g.roto && !letra)
    txt(L.aguante, BX, 640, 36, '#ffd23f', { e: 1 + 0.03 * Math.sin(T * 20) });
  const deInicio = portada && nivel; // en la portada solo va el título
  const jalar = !deInicio && !g.viaje && !g.mm && g.fase === 'mete' && !mano && !m && nivel > 0 && g.w.cs.length > 1;
  const pesa = g.w.cs.find(c => c.encima && !c.ya && !c.extra)?.encima;
  if (jalar && pesa && !g.w.cs.includes(pesa));
  else if (jalar && pesa) {
    const c = pesa,
      t = (T * 0.7) % 1;
    if (Math.sin(T * 9) > 0) {
      x.save();
      x.globalCompositeOperation = 'lighter';
      pinta(c, 1, 0.4);
      x.restore();
    }
    punto(c.x, mez(c.y, c.y - 150, lim(t * 1.4, 0, 1)), 15);
    const y = sacable() ? 660 : 728;
    const [antes, luego] = L.jala;
    x.font = '26px Poetsen, DoHyeon';
    const a = antes ? x.measureText(antes).width : 0,
      b = x.measureText(luego).width,
      x0 = BX - (a + 60 + b) / 2;
    if (antes) txt(antes, x0 + a / 2, y - baj, 26);
    dib(C[c.k][0], x0 + a + 30, y - 2 - baj, 50);
    txt(luego, x0 + a + 60 + b / 2, y - baj, 26);
  } else if (deInicio || otra());
  else if (al && g.rasga.length > 1 && !mano) txt(L.suave, BX, 640, 34, '#ff8a6b');
  else if (al && (nivel < 2 || g.pi || g.tAso > 3) && !mano && (portada || g.tAso > 0.7)) {
    txt(L.empuja, BX, 640, 36);
    if (nivel === 0) {
      const t = (T * 0.8) % 1;
      punto(BX + 62, mez(210, 400, lim(t * 1.5, 0, 1)), 17);
    }
  } else if (!M.manda(g) && !mano && !sacable() && ((g.come && g.tirado < 4 && !m) || g.t - (g.avisoH ?? -9) < 0.6)) txt(L.aparte, BX, 728 - baj, 30);
  else if (nivel === 1 && g.tirado > 0 && g.tirado < 4 && !m) txt(g.roto ? '' : L.cuida, BX, 728 - baj, 28);
  else if (nivel === 1 && g.tirado < 1 && !m && g.t > 0.7) {
    const t = (T * 0.75) % 1,
      k = lim(t * 1.5, 0, 1),
      c = g.cinta[0];
    if (c && t < 0.85) punto(mez(c.nx, BX, k), mez(BANDA + 8, 230, k), 15);
    txt(L.mete, BX, 728 - baj, 29);
  }
  if (otra() && !mano) {
    const an = g.gi ? 118 : 164; // no le tapa el lugar a la mano que tuerce
    boton(W - 12 - an, 698 - baj, an, 54, '#fff', '#b9aec6');
    txt(L.otra, W - 12 - an / 2, 725 - baj, g.gi ? 20 : 23, '#2a1c3a', { g: 0 });
  }
  if (sacable() && !mano) {
    boton(BX - 128, 694 - baj, 256, 66, '#fff', '#b9aec6');
    conGente(L.saca, g.roto ? 0 : llegan(valor(g.w.cs.filter(c => c !== quitar()))), BX, 727 - baj, 27);
  }
  if (portada) {
    txt(L.t1, BX, 44 - baj, 46);
    txt(L.t2, BX, 98 - baj, 58, '#ffd23f');
    x.save();
    x.translate(0, -baj);
    ALBUM.boton(avance, T);
    if (conHoy()) HOY.botonPortada(diario, L, T, { C, sil, media: hoyMedia });
    if (nivel) {
      const e = 1 + 0.025 * Math.sin(T * 5);
      x.translate(conHoy() ? 178 : BX, 724);
      x.scale(e, e);
      boton(-72, -32, 144, 64, '#ffd23f', '#c98a10');
      txt(avance.f != null ? L.verFoto : L.juega, 0, 0, avance.f != null ? 22 : 30, '#2a1c3a', { g: 0 });
    }
    x.restore();
  }
}
const conHoy = () => ALBUM.cuantas(avance) > 0; // después de la primera fiesta
const otra = () => !portada && modo === 'juego' && g.roto && g.fase === 'mete' && !g.extra && g.tRoto > 0.8 && !g.viaje;
const sacable = () =>
  !portada && !reto && modo === 'juego' && g.fase === 'mete' && g.asoma && g.tSac > 1.5 && g.extra > 0 && g.w.cs.some(c => c.extra);
const quitar = () => g.w.cs.filter(c => c.extra).at(-1); // lo último que entró, aunque se haya roto
function sacar(c = quitar()) {
  if (g.w.cs.includes(c)) g.w.cs.splice(g.w.cs.indexOf(c), 1);
  S.resorte();
  g.extra = Math.max(0, g.extra - 1);
  g.pago = g.extra;
  g.volvio = 1;
  g.fuera = 1;
  g.vuela1 = { c, x: c.x, y: c.y, vx: c.x < BX ? -420 : 420, vy: -620, r: 0 };
  g.solo = 1;
}
const flechita = (px, py) => {
  x.save();
  x.translate(lim(px, 40, W - 40), Math.max(py, 122 - baj));
  x.beginPath();
  x.moveTo(-10, -44);
  x.lineTo(10, -44);
  x.lineTo(10, -20);
  x.lineTo(24, -20);
  x.lineTo(0, 8);
  x.lineTo(-24, -20);
  x.lineTo(-10, -20);
  x.closePath();
  x.lineJoin = 'round';
  x.lineWidth = 9;
  x.strokeStyle = '#2a1c3a';
  x.stroke();
  x.lineWidth = 3;
  x.strokeStyle = '#fff';
  x.fillStyle = '#ffd23f';
  x.fill();
  x.stroke();
  x.restore();
};
const punto = (px, py, r) => {
  x.fillStyle = '#fff';
  x.strokeStyle = '#2a1c3a';
  x.lineWidth = 4;
  x.beginPath();
  x.arc(px, py, r, 0, 7);
  x.fill();
  x.stroke();
};
const quitarPortada = () => {
  portada = false;
  window.empezo = 1; // por si los botones de la portada todavía no cargan
  dispatchEvent(new Event('empieza'));
};
dedo({
  baja(px, py) {
    if (!g) return;
    if (portada && performance.now() - enCasa < 400) return;
    dedoEn = { px, py: py - baj };
    if (mano?.sola) soltarMano();
    if (modo === 'album') return ALBUM.baja(px, py);
    if (modo === 'hoy') {
      const q = HOY.toca(px, py);
      if (!q) return;
      S.toc();
      if (q === 'juega') {
        const d = HOY.dia();
        const i = HOY.BOLSAS - HOY.quedan(diario, d);
        reto = { ...HOY.bolsaDe(d, i), d, i };
      } else nivel = avance.n;
      return cliente();
    }
    if (portada && conHoy() && px > W - 124 && py > 668) {
      S.toc();
      aHoy();
      quitarPortada();
      return;
    }
    if (portada && ALBUM.cuantas(avance) && Math.hypot(px - 50, py - 736) < 44) {
      S.toc();
      ALBUM.abrir(avance, IDI, L);
      modo = 'album';
      quitarPortada();
      return;
    }
    if (modo === 'foto' && Math.hypot(px - 32, py - 744) < 28) {
      const i = FOTO.actual().i;
      if (FOTO.actual().hay) avance.n = Math.max(avance.n, (i + 1) * POR_FIESTA);
      avance.max = Math.max(avance.max, avance.n);
      AV.guardar(avance);
      return aCasa();
    }
    if (!portada && (modo === 'juego' || modo === 'trueno') && !g.cartel && Math.hypot(px - CASA, py - 28) < 28) return aCasa();
    if (modo === 'foto') {
      const i = FOTO.actual().i,
        q = FOTO.toca(px, py);
      if (q === null) return;
      S.toc();
      const vieja = (i + 1) * POR_FIESTA <= avance.max; // una foto del álbum: se sigue donde iba
      nivel = q !== 'sigue' && q !== 'hoy' ? i * POR_FIESTA + q : vieja ? avance.n : (i + 1) * POR_FIESTA;
      if (q === 'sigue' || q === 'hoy') {
        G.olvidar(2);
        avance.n = nivel;
        avance.max = Math.max(avance.max, nivel);
        AV.guardar(avance);
      }
      if (q === 'hoy') return aHoy();
      va = null;
      return cliente();
    }
    py -= baj;
    const estaba = portada;
    if (portada) quitarPortada();
    if (estaba && avance.f != null) return alaFoto(avance.f); // cerró el juego justo antes de la foto
    if (estaba && nivel) return void S.toc(); // este toque solo empieza: no suelta ni empuja nada
    if (g.cartel) {
      if (estaba) return;
      if (g.cartel > 0.9) g.cartel = Math.max(g.cartel, 6);
      return;
    }
    if (modo === 'trueno') {
      if (g.tf < 1.05) return;
      if (reto) {
        return aHoy(g.res);
      }
      if (nivel < 2 || py < 708) return cliente();
      apuntar(AV.ROTO, 0, null); // se sigue sin esa cosa: en la foto se nota
      if (g.foto) return alaFoto((g.n / POR_FIESTA) | 0);
      nivel = avance.n;
      return cliente();
    }
    if (g.fase === 'nudo') {
      if (g.regalo ? g.tf > 1.8 : g.tf > 0.7) g.tf = 9;
      return;
    }
    if (V.bajaDedo(g, px)) return;
    if (reto && g.t < 0.4) return; // el segundo toque del botón no mete nada
    const enOtra = otra() && px > W - (g.gi ? 130 : 180) && py > 690 - baj,
      boton1 = enOtra || (sacable() && py > 690 - baj);
    if (!boton1 && (E.baja(g, px, py) || M.baja(g, px, py))) return;
    const c = g.cinta.find(
      q =>
        !(q.espera > 0) &&
        Math.abs(px - q.x) < 60 &&
        Math.abs(py - q.y) < 66 &&
        !(g.fase === 'cupo' && py > BANDA + Math.min(50, sil(q.k).h * 0.5 + 6)),
    ); // más abajo manda el botón
    if (c) {
      m = { c, px, py, ix: px, iy: py, ras: [[performance.now(), px, py]] };
      S.caer(2);
      return;
    }
    if (sacable() && py > 690 - baj) return sacar();
    if (enOtra) {
      g.pulsa = { px, py }; // se cambia al soltar, por si iba a hacer otra cosa
      return;
    }
    if (g.fase === 'cupo' && g.pide) {
      if (g.tf < 0.7) return;
      if (Math.abs(px - BX) < 100 && Math.abs(py - 739) < 30) return amarrar();
      if (Math.abs(px - BX) < 130 && Math.abs(py - 664) < 44) {
        fallos++;
        G.olvidar(ranura());
        return cliente();
      }
      return;
    }
    if (g.fase === 'cupo' && py > 690 && Math.abs(px - BX) < 132) return g.tf > 0.7 && !g.solo && amarrar();
    {
      if (g.fase === 'cupo') return;
      if (py >= 570 && g.cinta.length) return;
      if ((g.gi || g.sa) && faltan()) {
        // esta no se empuja: primero va todo adentro
        g.no = 0.9;
        g.noX = px;
        S.toc();
        return flota(L.faltan(faltan()), BX, Math.max(g.boca - 60, 210), 34);
      }
      ponMano(px, py);
    }
  },
  mueve(px, py) {
    if (!g) return;
    if (dedoEn) dedoEn = { px, py: py - baj };
    if (modo === 'album') return ALBUM.mueve(px, py);
    py -= baj;
    if (m) {
      m.px = px;
      m.py = py;
      if (m.ras) {
        m.ras.push([performance.now(), px, py]);
      }
    }
    if (V.mueveDedo(g, px)) return;
    if (E.mueve(g, px, py) || M.mueve(g, px, py)) return;
    if (mano?.sola) return;
    if (mano?.den && g.fase === 'mete') {
      const sube = mano.y0 - py;
      if (sube > 26) return agarrar(mano.den, px, py);
      if (sube < -16) mano.den = null; // va para abajo: está empujando
    }
    if (mano) {
      mano.fx = lim(px, BX - g.w.ancho + 14, BX + g.w.ancho - 14);
      mano.fy = (py - dAlto) * 1 + (dAlto ? Math.max(0, py - dAlto - 170) * 0.9 : 0) - 14;
    }
  },
  sube(qx, qy) {
    dedoEn = null;
    if (modo === 'album') {
      const q = ALBUM.sube();
      if (q === null) return;
      S.toc();
      if (q === 'sale') return aCasa(); // de ahí vino
      alaFoto(q);
      return FOTO.alGrano(); // la fiesta ya la vio: directo a la foto
    }
    if (g) {
      g.lleva = null;
      M.sube(g);
      E.sube(g);
      if (g.pulsa) {
        const { px: a, py: b } = g.pulsa;
        g.pulsa = null;
        if (Math.hypot(qx - a, qy - baj - b) < 16) {
          fallos++;
          G.olvidar(ranura());
          return cliente();
        }
      }
    }
    if (mano && !mano.sola && g.fase === 'mete' && T - mano.t0 < 0.25) {
      const c = mano.den;
      if (c && g.w.cs.some(q => q.encima === c && !q.ya)) {
        agarrar(c, qx, 150); // con un toque también quita lo que está encima
        c.y = 150;
      } else if (!reto && nivel < POR_FIESTA && g.rara !== 'hule' && !mano.lejos) {
        // en la primera fiesta, un toque empuja solo un ratito
        mano.sola = 0.55;
        mano.den = null;
        mano.fy = Math.max(mano.fy, cima(g.w) + 56);
      }
    }
    if (!mano?.sola) soltarMano();
    if (!m) return;
    const { c, ix, iy, px, py, ras } = m;
    m = null;
    if (g.ti && ras && !c.extra) {
      const ah = performance.now(),
        a = ras.find(q => ah - q[0] < 130) || ras.at(-1),
        b = ras.at(-1);
      if (Math.hypot(px - ix, py - iy) < 12) M.lanzar(g, c);
      else if (!M.tirar(g, c, b[1] - a[1], b[2] - a[2], (b[0] - a[0]) / 1000)) {
        if (py < 560 && Math.abs(c.x - BX - (g.dx || 0)) < g.w.ancho + 30) echar(c, c.x - (g.dx || 0), c.y);
        else {
          S.toc();
          c.salto = 0.35;
        }
      }
      g.tiro = (g.tiro || 0) + 1;
      return;
    }
    const toque = Math.hypot(px - ix, py - iy) < 12;
    if (toque || (py < 560 && Math.abs(c.x - BX) < g.w.ancho + 46)) echar(c, toque ? BX + az(-40, 40) : c.x, toque ? 150 : c.y);
    else if (c.vuelve && !g.cinta.includes(c)) dejar(c);
    else S.toc();
  },
});
window.__p = {
  poner(k) {
    g.cinta = [];
    g.l = [k];
    g.l.length = 0;
    meter(g.w, nace(cosa(k, 0)), sil(k).bol, BX, 400, 0);
    g.cinta = [cosa('lata', 0)];
  },
  get paso() {
    return g.w.cs.some(c => c.ya) || g.cohete || g.salto || !g.w.cs.length;
  },
  get g() {
    return g;
  },
  avance,
  foto(i) {
    alaFoto(i);
  },
  get f() {
    return FOTO.actual();
  },
  verHoy: r => aHoy(r),
  diario,
  get reto() {
    return reto;
  },
  get modo() {
    return modo;
  },
  get m() {
    return m;
  },
  set nivel(n) {
    nivel = avance.n = n;
    avance.max = Math.max(avance.max, n);
    G.olvidar();
    cliente();
  },
  get nivel() {
    return nivel;
  },
  sil,
  FORMA,
  cima,
  area,
};
addEventListener('mudo', e => {
  S.callar(e.detail);
  S.musica(!e.detail);
});
cargar().then(() => {
  partir();
  cliente();
  correr(cuadro);
});
