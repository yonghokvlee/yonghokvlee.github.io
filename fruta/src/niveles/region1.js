// Región 1: Bahía Banana.
import { nivel, porPisos, B, C, L, M } from './taller.js';

export default [
  // 1. Aprender: saltar, colgarse, soltarse. Un pepino muy mal disfrazado.
  nivel({
    id: 'r1a1', jugo: 1.7, ancho: 1100, alto: 2300, inicio: [180, 0], meta: 12000, tiempo: 90,
    suelo: [[0, 0], [330, 0], [520, 34], [760, 34], [1100, 0]],
    // Las seis primeras cuelgan en fila: quien se suelta a tiempo, sin apuntar, llega de una a otra.
    frutas: [[B, 370, 232], [B, 392, 410], [B, 350, 588], [B, 398, 766], [B, 345, 944], [B, 370, 1118],
      // Desde aquí, a apuntar: primero un pelito a la derecha, luego en diagonal cruzando el tronco.
      [B, 445, 1300], [B, 565, 1475], [B, 700, 1640], [C, 430, 1900]],
    ramas: [[190, 640, 560, 646, { arco: 0 }], [300, 1235, 820, 1243], [600, 1395, 960, 1400], [150, 1660, 400, 1666]],
    doradas: [[880, 1640, B], [250, 1905, B], [860, 2120, B]],
    verduras: [['pepino', 760, 1470, { torpe: 1 }]].map(([v, x, h, o]) => [v, x + 150, h + 60, o]).concat([['pepino', 180, 1130, { torpe: 1 }]]),
    guia: ['salta', 'suelta', 'inclina'],
  }),
  // 2. El coco: rama muy honda, vuelo muy alto, y lo que cae rompe cosas.
  nivel({
    id: 'r1a2', ancho: 1240, alto: 2900, inicio: [560, 0], meta: 12000, tiempo: 130,
    suelo: [[0, 60], [260, 60], [420, 0], [820, 0], [980, 60], [1240, 60]],
    ...porPisos([
      [null, 0, 15, 620, [C, [0, 320, B], [-170, 120, B]]],
      [820, 1190, 480, 1060, [B, [-20, 180, C]]],
      [80, 460, 620, 220, [B, [60, 180, C], [150, 310, B]]],
      [660, 1160, 1220, 1020, [C, [-40, 330, C], [-160, 300, B]]],
      [220, 640, 1330, 330, [B, [140, 130, B]]],
      [420, 800, 2010, 520, [B, [160, 120, B], [160, 100, C]]],
    ]),
    doradas: [[125, 270, B], [1130, 1830, B], [280, 2300, B]],
    verduras: [['pepino', 450, 960, { torpe: 1 }], ['pepino', 780, 1520, { torpe: 1 }], ['brocoli', 700, 1960, { torpe: 1 }]],
    bloques: [[60, 160, 130, 100, { fragil: true }]],
    cosas: [['tocon', 760, 0]],
    guia: ['zas'],
  }),
  // 3. El limón: cara ácida y salida de rayo hacia un lado.
  nivel({
    id: 'r1a3', ancho: 1500, alto: 2500, inicio: [160, 0], meta: 15000, tiempo: 140,
    suelo: [[0, 0], [600, 0], [760, 50], [1100, 50], [1500, 0]],
    ...porPisos([
      [null, 0, 0, 320, [L, [440, 130, B], [150, 120, B]]],
      [960, 1400, 440, 1260, [L, [-430, 140, B], [-150, 110, B]]],
      [120, 640, 840, 250, [L, [430, 140, L], [430, 130, B]]],
      [900, 1420, 1270, 1260, [B, [-60, 180, C], [-150, 300, L], [-430, 130, B]]],
      [260, 760, 2010, 420, [B, [160, 110, L]]],
    ]),
    doradas: [[80, 700, B], [640, 1330, B], [1380, 2080, B]],
    verduras: [['pepino', 560, 400], ['pepino', 900, 800, { torpe: 1 }], ['pepino', 500, 1330], ['brocoli', 800, 1840]],
    hongos: [[1000, 50]],
  }),
  // 4. El mango flota; los pepinos ya caminan.
  nivel({
    id: 'r1a4', ancho: 1600, alto: 2650, inicio: [620, 0], meta: 18000, tiempo: 160,
    suelo: [[0, 90], [300, 90], [460, 0], [1140, 0], [1300, 90], [1600, 90]],
    ...porPisos([
      [null, 0, 5, 760, [B, [-160, 130, M], [-380, 0, B]]],
      [120, 520, 480, 330, [B, [150, 130, M], [420, -10, B]]],
      [860, 1420, 700, 1200, [C, [-60, 320, M], [-420, -10, B]]],
      [300, 780, 1190, 420, [B, [140, 130, B], [160, 110, M], [430, 0, B]]],
      [1000, 1500, 1600, 1330, [B, [-80, 180, C], [-170, 300, M], [-420, 0, B]]],
      [240, 700, 2030, 400, [B, [150, 120, B]]],
    ]),
    doradas: [[820, 620, M], [1530, 960, B], [1000, 2420, B]],
    verduras: [['pepino', 560, 500], ['pepino', 660, 860], ['brocoli', 950, 1160], ['pepino', 880, 1480], ['brocoli', 720, 2160]],
    andantes: [['pepino', 0, 960, 1290, 70], ['pepino', 2, 900, 1160, 60], ['pepino', 4, 1040, 1280, 55]],
  }),
  // 5. Todo junto, con ramas viejas que se quiebran y frutas que se mecen.
  nivel({
    id: 'r1a5', ancho: 1700, alto: 3350, inicio: [200, 0], meta: 24000, tiempo: 200,
    suelo: [[0, 0], [500, 0], [660, 70], [1040, 70], [1200, 0], [1700, 0]],
    ...porPisos([
      [null, 0, 5, 400, [B, [160, 120, B], [180, 110, C, { mov: { ax: 60, per: 4 } }]]],
      [900, 1420, 660, 1240, [L, [-440, 140, L], [-430, 130, B]]],
      [160, 620, 1110, 330, [B, [140, 130, M], [420, 0, M, { mov: { ay: 50, per: 3.6 } }], [420, 0, B]]],
      [1100, 1600, 1420, 1450, [B, [-40, 180, C], [-150, 300, L], [-440, 130, B]]],
      [420, 900, 2160, 560, [B, [-150, 120, C], [120, 310, M], [430, 0, B]]],
      [980, 1500, 2620, 1330, [B, [-150, 120, B], [-160, 110, C]]],
      [700, 960, 1130, 0, null, { quiebra: true }],
      [820, 1080, 1960, 0, null, { quiebra: true }],
    ]),
    doradas: [[90, 420, B], [820, 1420, B], [1600, 3000, B]],
    verduras: [['pepino', 420, 560], ['brocoli', 990, 1000], ['pepino', 640, 1330], ['pepino', 1000, 1760, { mov: { ay: 60, per: 3 } }],
      ['brocoli', 760, 2460], ['pepino', 760, 2790], ['brocoli', 1180, 2560]],
    hongos: [[860, 70, { fuerza: 1300 }]],
    andantes: [['pepino', 0, 1220, 1640, 85], ['pepino', 1, 930, 1160, 60], ['pepino', 3, 1130, 1380, 70]],
  }),

  // Persecución: tres pepinos se llevan la canasta. Por arriba, de fruta en fruta, se llega antes.
  nivel({
    id: 'r1c', tipo: 'fuga', ancho: 8200, alto: 1000, inicio: [160, 0], meta: 9000, tiempo: 60, musica: 'persecucion',
    suelo: [[0, 0], [900, 0], [1300, 120], [1700, 60], [2300, 0], [2700, 0], [3100, 160], [3700, 160], [4100, 40], [4900, 0], [5300, 140], [5700, 200], [6300, 60], [7000, 0], [8200, 0]],
    troncos: [700, 1900, 3300, 4600, 5900, 7300].map((x) => [x, 0.9]),
    frutas: [],
    doradas: [[2000, 640], [4350, 640], [6250, 700]],
    ...(() => {
      const f = []; const c = (x, h, ps) => { for (const [dx, dh, t] of ps) { x += dx; h += dh; f.push([t, x, h, { extra: true }]); } };
      c(760, 240, [[0, 0, B], [260, 110, M], [420, 20, B], [250, 60, B], [260, 40, M]]);
      c(2500, 250, [[0, 0, L], [430, 200, B], [260, 60, M], [430, 0, B], [270, 20, B]]);
      c(4700, 250, [[0, 0, L], [420, 190, L], [440, 120, B], [260, 40, M], [420, -40, B]]);
      c(6700, 260, [[0, 0, B], [250, 100, M], [420, 10, B]]);
      return { frutas: f };
    })(),
    hongos: [[1500, 92], [3900, 100], [6500, 48]],
    verduras: [['pepino', 1760, 480], ['pepino', 3560, 470], ['brocoli', 5450, 460], ['pepino', 7150, 420]],
    fuga: [{ x: 400 }, { x: 500 }, { x: 610 }],
  }),
  // Secreto 1: el club de los pepinos, debajo del árbol.
  nivel({
    id: 'r1s1', tipo: 'secreto', ancho: 1500, alto: 900, inicio: [200, 0], musica: 'club', tiempo: 60, meta: 5000,
    ambiente: { club: 1 }, troncos: [[750, 0.8]],
    frutas: [[B, 400, 250], [B, 400, 430], [L, 560, 560], [B, 940, 640], [M, 1100, 480], [B, 1100, 250], [C, 750, 330], [B, 750, 660], [B, 250, 560], [B, 1290, 600]],
    hongos: [[620, 0, { fuerza: 1150 }], [900, 0, { fuerza: 1150 }]],
    gente: [['pepino', 300, 0, { baila: 1 }], ['pepino', 500, 0, { baila: 1 }], ['pepino', 1030, 0, { baila: 1 }], ['pepino', 1200, 0, { baila: 1 }], ['pepino', 1340, 0, { baila: 1 }]],
  }),
  // Secreto 2: el sueño de la tortuga, con poca gravedad.
  nivel({
    id: 'r1s2', tipo: 'secreto', ancho: 1500, alto: 1900, inicio: [750, 0], musica: 'sueno', tiempo: 90, meta: 6000,
    ambiente: { sueno: 1, g: 0.36 }, troncos: [[750, 0.7]],
    frutas: [[M, 750, 330], [M, 420, 620], [B, 1080, 700], [M, 750, 960], [B, 330, 1120], [M, 1170, 1240], [B, 750, 1420], [M, 520, 1640], [M, 980, 1660]],
    ramas: [[180, 480, 430, 490], [1060, 480, 1330, 470], [560, 780, 900, 785], [200, 1000, 420, 990], [1080, 1080, 1340, 1090], [560, 1280, 920, 1275]],
  }),
  // El mapa: se recorre igual que un árbol, sin prisa.
  nivel({
    id: 'r1m', tipo: 'mapa', ancho: 5200, alto: 1000, inicio: [260, 0], musica: 'mapa1', tiempo: 0, meta: 0,
    suelo: [[0, 0], [700, 0], [1000, 90], [1500, 90], [1800, 0], [2300, 0], [2650, 170], [3150, 170], [3500, 40], [4000, 40], [4300, 120], [4800, 120], [5200, 60]],
    troncos: [[760, 1], [1520, 1.1], [2280, 0.95], [3080, 1.15], [3900, 1.05]],
    puertas: [[760, 10, 'r1a1'], [1520, 88, 'r1a2'], [2280, 0, 'r1a3'], [3080, 170, 'r1a4'], [3900, 40, 'r1a5'], [4680, 120, 'r1c']],
    frutas: [[B, 1180, 330], [B, 1180, 510], [C, 1990, 260], [B, 1990, 590], [M, 2140, 700], [L, 2560, 400], [B, 3400, 340], [B, 3540, 460], [M, 3680, 560], [B, 4300, 380]].map(([t, x, h]) => [t, x, h, { extra: true, libre: true }]),
    ramas: [[1660, 470, 1900, 480], [2420, 620, 2760, 630], [3220, 640, 3480, 630], [4040, 560, 4300, 570]],
    hongos: [[2480, 90, { fuerza: 1250 }]],
    doradas: [[1780, 620], [2600, 860], [4170, 760]],
    gente: [['tuca', 430, 0, { habla: 1 }], ['tortuga', 3370, 92, {}]],
    cosas: [['letrero', 600, 0], ['canasta', 320, 0]],
  }),
];
