// Lo que no son árboles: jefes, viajes entre zonas, salas secretas y mapas.
import { nivel } from './taller.js';
import { ZONAS, RECETAS } from './recetas.js';
import { azar } from './salas.js';

const R = { renace: 2.6, extra: true };
// ---- Jefes ----
const pisos = (W, hs) => hs.map(([a, b, h]) => [a, h, b, h + 6]);
export const JEFES = {
  2: { // Brócoli en globo: se sube con el viento y se le cae encima
    ancho: 1300, alto: 1250, inicio: [200, 0], ambiente: { paraguas: 1 }, ramas: pisos(1300, [[40, 330, 420], [970, 1260, 420], [470, 830, 300]]), hongos: [],
    zonas: [{ tipo: 'viento', x: 60, h0: 440, h1: 1050, w: 200, vy: -4300, tope: 560 }, { tipo: 'viento', x: 1040, h0: 440, h1: 1050, w: 200, vy: -4300, tope: 560 }],
    frutas: [['banana', 420, 235, R], ['pina', 900, 235, R], ['mango', 330, 900, R], ['mango', 970, 900, R], ['banana', 650, 540, R]], jefe: { x: 650, h: 480, ruta: 'flota', rx: 330, ry: 60, esc: 1.25, alto: 330, ancho: 250, vidas: 4, tira: 'brocoli', lento: 1, cada: 3.4 } },
  3: { ancho: 1500, alto: 1000, inicio: [170, 0], ramas: pisos(1500, [[60, 340, 330], [1160, 1440, 330], [600, 900, 430]]), frutas: [['sandia', 450, 235, R], ['maracuya', 1050, 235, R], ['banana', 520, 600, R], ['banana', 980, 600, R], ['mango', 750, 680, R]],
    jefe: { x: 750, h: 0, ruta: 'brinca', rx: 520, ry: 250, esc: 1.7, alto: 165, ancho: 150, vidas: 5, tira: 'cebolla', cada: 2.8 } },
  4: { ancho: 1400, alto: 1050, inicio: [170, 0], ambiente: { oscuro: 330 }, ramas: pisos(1400, [[60, 360, 360], [1040, 1340, 360], [540, 860, 480]]), frutas: [['pitaya', 430, 235, R], ['pitaya', 970, 235, R], ['pina', 470, 650, R], ['pina', 930, 650, R], ['pitaya', 700, 730, R]],
    jefe: { x: 700, h: 0, ruta: 'brinca', rx: 480, ry: 300, esc: 1.6, alto: 190, ancho: 150, vidas: 5, tira: 'mancha', cada: 2.2 } },
  5: { ancho: 1400, alto: 1300, inicio: [700, 0], ramas: pisos(1400, [[80, 420, 330], [980, 1320, 330], [530, 870, 560], [90, 400, 800], [1000, 1310, 800]]), frutas: [['papaya', 560, 235, R], ['papaya', 850, 235, R], ['banana', 250, 570, R], ['banana', 1150, 570, R], ['papaya', 600, 800, R], ['papaya', 800, 800, R], ['mango', 250, 1040, R], ['mango', 1150, 1040, R]],
    jefe: { x: 250, h: 340, ruta: 'salta', puestos: [[250, 336], [700, 566], [1150, 336], [250, 806], [1150, 806], [700, 0], [1150, 806], [250, 336]], esc: 1.6, alto: 175, ancho: 130, vidas: 5, tira: 'hoja', cada: 2.7 } },
  6: { ancho: 1400, alto: 1000, inicio: [160, 0], ritmo: 0.9524, ramas: pisos(1400, [[60, 360, 340], [1040, 1340, 340], [520, 880, 440]]), hongos: [[450, 0, { fuerza: 1250 }], [950, 0, { fuerza: 1250 }]], frutas: [['guayaba', 460, 640, R], ['guayaba', 940, 640, R], ['papaya', 700, 700, R], ['guayaba', 250, 580, R], ['guayaba', 1150, 580, R]],
    jefe: { x: 700, h: 0, ruta: 'brinca', rx: 500, ry: 330, esc: 1.9, alto: 185, ancho: 120, vidas: 5, tira: 'nota', cada: 1.9 } },
  8: { ancho: 1500, alto: 1300, inicio: [150, 0], ramas: pisos(1500, [[40, 340, 330], [1160, 1460, 330], [40, 330, 640], [1170, 1460, 640]]), frutas: [['banana', 420, 235, R], ['banana', 1080, 235, R], ['papaya', 380, 560, R], ['papaya', 1120, 560, R], ['coco', 600, 840, { renace: 2, extra: true }], ['coco', 750, 960, { renace: 2, extra: true }], ['coco', 900, 840, { renace: 2, extra: true }], ['guanabana', 330, 880, R], ['guanabana', 1170, 880, R]],
    jefe: { x: 750, h: 0, ruta: 'fijo', con: 'coco', esc: 1.75, alto: 290, ancho: 420, vidas: 6, tira: 'repollo', cada: 3.4 } },
};
export const jefe = (z) => nivel({ id: `r${z}c`, region: z, tipo: 'jefe', objetivo: 'jefe', tiempo: 90, meta: z === 2 ? 9000 : 18000, musica: 'jefe', troncos: [[JEFES[z].ancho / 2, 1.2]], ...JEFES[z] });
export const tren = () => nivel({
  id: 'r7c', region: 7, tipo: 'fuga', ancho: 11000, alto: 1000, inicio: [160, 0], meta: 9000, tiempo: 75, musica: 'persecucion', fuga: [{ x: 2160, tren: 1 }, { x: 1830, vagon: 1 }, { x: 1540, vagon: 1 }, { x: 1250, vagon: 1 }, { x: 960, vagon: 1 }],
  suelo: [[0, 0], [1200, 0], [1700, 110], [2300, 40], [3000, 40], [3500, 180], [4200, 120], [4900, 0], [5600, 60], [6100, 220], [6900, 160], [7600, 20], [8600, 60], [9300, 0], [11000, 0]], troncos: [900, 2300, 3700, 5200, 6700, 8200, 9700].map((x) => [x, 0.9]),
  frutas: (() => { const f = [], P = [['pina', 0, 0], ['carambola', 260, 150], ['mango', 230, 130], ['banana', 420, 10], ['carambola', 250, 70]]; [900, 2700, 4500, 6300, 8100].forEach((x0, k) => { let x = x0, h = 330; for (const [t, dx, dh] of P) { x += dx; h += dh; f.push([t, x, h, { extra: true }]); } }); return f; })(),
  hongos: [[2100, 62], [5000, 8], [7700, 24]], verduras: [['zanahoria', 1900, 560], ['chile', 4000, 640], ['zanahoria', 7050, 720], ['zanahoria', 9000, 480]], doradas: [[2450, 900], [5900, 860], [8900, 880]],
});

// ---- Viajes: el vehículo avanza solo; un dedo salta o aletea ----
export const VIAJES = { 1: ['balsa', 'salta'], 2: ['tuca_vuelo', 'vuela'], 3: ['canoa', 'salta'], 4: ['hamaca', 'vuela'], 5: ['teleferico', 'vuela'], 6: ['vagoneta', 'salta'], 7: ['cohete', 'vuela'] };
export function viaje(z) {
  const [en, modo] = VIAJES[z], az = azar(z * 991), Z = ZONAS[z + 1], F = [...new Set(Z.F)], V = ZONAS[z].V, frutas = [], verduras = [], doradas = [], largo = 15200 + z * 350; let x = 1100, k = 0;
  // Cada tramo es una figura distinta y no se repite la de al lado: empieza fácil, se mezcla y cierra con una fila larga.
  const FIG = {
    fila: () => [6, (i) => [i * 95, 95]], olas: () => [6, (i) => [i * 95, 120 + Math.abs(Math.sin(i * 0.62)) * 230]], arco: () => [5, (i) => [i * 100, 150 + Math.sin((i / 4) * Math.PI) * 190], [[200, 78]]],
    doble: () => [4, (i) => [i * 110, i > 1 ? 280 : 100], [[60, 310], [330, 78]]], escalera: () => [6, (i) => [i * 95, 95 + i * 62]], bajada: () => [6, (i) => [i * 95, 400 - i * 60]], rombo: () => [5, (i) => [200 + [-110, 0, 110, 0, 0][i], [230, 330, 230, 130, 230][i]]],
    vallas: () => [6, (i) => [(i >> 1) * 270 + (i % 2) * 80, 215], [[40, 78], [310, 78], [580, 78]]], columpio: () => [6, (i) => [i * 100, 330 - Math.sin((i / 5) * Math.PI) * 220]], desfile: () => [10, (i) => [i * 85, 95 + (i % 5 === 4 ? 90 : 0)]],
  };
  const saco = (l) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const q = Math.floor(az() * (i + 1)); [r[i], r[q]] = [r[q], r[i]]; } return r; };
  const plan = [...saco(['fila', 'olas', 'escalera']), ...saco(['arco', 'doble', 'rombo', 'columpio']), ...saco(['vallas', 'bajada', 'arco', 'olas']), ...saco(['doble', 'escalera', 'vallas', 'rombo']), ...saco(['columpio', 'bajada', 'doble', 'arco'])];
  for (let i = 1; i < plan.length - 1; i++) if (plan[i] === plan[i - 1]) [plan[i], plan[i + 1]] = [plan[i + 1], plan[i]];
  while (x < largo - 1300) {
    const fin = x + 1000 >= largo - 1300, [n, donde, malas = []] = FIG[fin ? 'desfile' : plan[k % plan.length]](), alto = modo === 'salta' ? 0 : 200 + az() * 300, G = malas.length ? F.filter((f) => f !== 'coco') : F, f = G[(k + Math.floor(k / 3)) % G.length]; // junto a una verdura no va el coco: se confunden
    for (let i = 0; i < n; i++) { const [a, h] = donde(i); frutas.push([f, x + a, h + alto]); }
    malas.forEach(([a, h], i) => verduras.push([V[(k + i) % V.length], x + a, h + alto]));
    if (k === 4 || k === 8 || k === 12) doradas.push([x + 260, modo === 'salta' ? 430 : alto + 480]);
    x += 780 + az() * 220; k++;
  }
  const suelo = modo === 'salta' ? [[0, 0], [largo, 0]] : [[0, -30], [largo, -30]];
  return nivel({ id: `r${z}v`, region: z + 1, tipo: 'viaje', ancho: largo, alto: 1000, inicio: [160, modo === 'salta' ? 10 : 420], meta: modo === 'vuela' ? 40000 : 15000, tiempo: 60, musica: 'viaje', resorte: null, troncos: [], suelo, viaje: { en, modo, v: 330 }, zonas: ['balsa', 'canoa'].includes(en) ? [{ tipo: 'rio', x: -700, h0: -400, h1: 14, w: largo + 1400 }] : [],
    frutas: frutas.map(([t, a, h]) => [t, a, h, { extra: true }]), verduras, doradas });
}

// ---- Salas secretas: dibujos hechos con fruta ----
const FORMAS = {
  corona: (n) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * 330, Math.sin(a) * 300]; }),
  ola: (n) => Array.from({ length: n }, (_, i) => [(i / (n - 1) - 0.5) * 1050, Math.sin(i * 0.9) * 190]),
  estrella: (n) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + 0.31, r = i % 2 ? 170 : 370; return [Math.cos(a) * r, Math.sin(a) * r]; }),
  corazon: (n) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return [16 * Math.sin(t) ** 3 * 22, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 20]; }),
  escalera: (n) => Array.from({ length: n }, (_, i) => [(i % 2 ? 1 : -1) * (90 + (i % 4) * 70), (i / (n - 1) - 0.5) * 760]),
  sonrisa: (n) => Array.from({ length: n }, (_, i) => (i < 2 ? [i ? 190 : -190, 230] : [((i - 2) / (n - 3) - 0.5) * 740, -Math.cos(((i - 2) / (n - 3) - 0.5) * 2.6) * 230 + 60])),
  espiral: (n) => Array.from({ length: n }, (_, i) => { const a = i * 0.95, r = 70 + i * 32; return [Math.cos(a) * r, Math.sin(a) * r * 0.9]; }),
};
const CLUB = { 2: 'corona', 3: 'ola', 4: 'estrella', 5: 'escalera', 6: 'corazon', 7: 'espiral', 8: 'sonrisa' }, SUENO = { 2: 'ola', 3: 'sonrisa', 4: 'espiral', 5: 'corazon', 6: 'escalera', 7: 'corona', 8: 'estrella' };
export function club(z) {
  const F = [...new Set(ZONAS[z].F)], n = 11, v = ZONAS[z].V[0], q = FORMAS[CLUB[z]](n);
  return nivel({ id: `r${z}s1`, region: z, tipo: 'secreto', ancho: 1500, alto: 1150, inicio: [170, 0], musica: 'club', tiempo: 60, meta: 6000, ambiente: { club: 1 }, troncos: [[750, 0.8]], ramas: [[240, 330, 480, 336], [1020, 330, 1260, 336]], hongos: [[560, 0, { fuerza: 1200 }], [750, 0, { fuerza: 1420 }], [940, 0, { fuerza: 1200 }]],
    frutas: q.map(([x, h], i) => [F[i % F.length], 750 + x, 640 + h]), gente: [200, 360, 1130, 1270, 1390].map((x) => ['verdura', x, 0, { baila: 1, cual: v }]) });
}
export function sueno(z) {
  const F = [...new Set(ZONAS[z].F)].filter((f) => f !== 'limon'), n = 12, q = FORMAS[SUENO[z]](n);
  return nivel({ id: `r${z}s2`, region: z, tipo: 'secreto', ancho: 1500, alto: 2000, inicio: [750, 0], musica: 'sueno', tiempo: 90, meta: 7000, ambiente: { sueno: 1, g: 0.36 }, troncos: [[750, 0.7]], ramas: [[180, 460, 430, 466], [1070, 460, 1320, 466], [560, 720, 900, 726], [160, 1080, 420, 1086], [1080, 1080, 1340, 1086], [560, 1420, 920, 1426]],
    frutas: q.map(([x, h], i) => [F[i % F.length], 750 + x * 1.25, 1010 + h * 1.6]) });
}

// ---- Mapas: se recorren como un árbol acostado ----
export function mapa(z) {
  const az = azar(z * 4441 + 5), nT = RECETAS[z].length, F = [...new Set(ZONAS[z].F)].filter((f) => f !== 'limon'), suelo = [[0, 0]], puertas = [], troncos = [], frutas = [], ramas = [], doradas = [], hongos = [], zonas = [], H0 = [0, 0, 190, 40, 120, 230, 60, 260, 150][z], xT = [0, 470, 600, 420, 640, 520, 380, 610, 450][z], cosas = [['letrero', xT > 500 ? 380 : 660, H0]]; let x = 900, h = H0; suelo[0][1] = H0; if (z % 2 === 0) hongos.push([740, H0 + 40, { fuerza: 1250 }]); // cada región arranca distinto
  const pon = (a, b) => suelo.push([a, b]);
  pon(700, H0); const lista = []; for (let i = 0; i < nT; i++) { lista.push(`r${z}a${i + 1}`); if (i === 9) lista.push(`r${z}c`); } if (z < 8) lista.push(`r${z}v`);
  lista.forEach((id, i) => {
    const h1 = Math.max(-40, Math.min(330, h + (az() - 0.45) * 260)); pon(x - 60, h1); pon(x + 300, h1); h = h1; puertas.push([x + 120, h + 1, id]); if (!id.endsWith('v') && !id.endsWith('c')) troncos.push([x + 120, 0.95 + az() * 0.25]); else troncos.push([x + 470, 0.85]);
    // Entre puerta y puerta siempre hay algo que trepar
    const t = [0, 0, 1, 2, 3, 2, 3, 1, 0][z] ? (i * (z % 2 ? 1 : 3) + [0, 0, 1, 2, 3, 2, 3, 1, 0][z]) % 4 : i % 4, oro = i % 8 < 4, a = x + 330; const fr = (f, X, H) => frutas.push([f, X, H, { extra: true, libre: true }]);
    if (t === 0) { fr(F[i % F.length], a + 40, h + 250); fr(F[(i + 1) % F.length], a - 40, h + 380); fr('banana', a + 60, h + 500); ramas.push([a - 260, h + 600, a - 20, h + 606]); if (oro) doradas.push([a - 180, h + 830]); }
    if (t === 1) { hongos.push([a + 40, h1 + 52, { fuerza: 1250 }]); fr('mango', a + 50, h + 400); fr(F[(i + 2) % F.length], a + 70, h + 540); ramas.push([a + 120, h + 640, a + 360, h + 646]); if (oro) doradas.push([a + 300, h + 860]); }
    if (t === 2) { for (let k = 0; k < 3; k++) fr(F[(i + k) % F.length], a - 60 + k * 90, h + 240 + k * 120); if (z === 2 || z === 7) zonas.push({ tipo: 'viento', x: a + 170, h0: h, h1: h + 760, w: 190, vy: -4300, tope: 560 }); if (oro) doradas.push([a + 230, h + 700]); }
    if (t === 3) { fr('coco', a, h + 245); fr('banana', a - 60, h + 560); ramas.push([a - 330, h + 660, a - 90, h + 666], [a + 60, h + 700, a + 280, h + 706]); if (oro) doradas.push([a + 170, h + 950]); }
    x += 760;
  });
  puertas.push([130, H0 + 1, 'sinfin']); troncos.push([130, 1.5]); // el árbol sin fin está desde el principio, a la izquierda
  pon(x + 300, 0); const W = x + 300;
  // Un estanque (3), burbujas (3 y 8)…
  if (z === 8) zonas.push({ tipo: 'burbuja', x: 1500, h0: 0, h1: 700, w: 220 });
  const q = puertas[2][0] + 300, r = puertas[6][0] + 310, alt = (X) => { let i = 1; while (i < suelo.length - 1 && suelo[i][0] < X) i++; const [a, b] = [suelo[i - 1], suelo[i]]; return a[1] + ((b[1] - a[1]) * (X - a[0])) / (b[0] - a[0] || 1); };
  const V = { 1: 'cangrejo', 2: 'cabra', 3: 'nutria', 4: 'murcielago', 5: 'colibri', 6: 'tapir', 7: 'iguana', 8: 'buho' }[z];
  return nivel({ id: `r${z}m`, region: z, tipo: 'mapa', ancho: W, alto: 1400, inicio: [260, H0], musica: z === 1 ? 'mapa1' : ZONAS[z].musica, tiempo: 0, meta: 0, suelo, troncos, puertas, frutas, ramas, doradas, hongos, zonas, cosas: [...cosas, ['canasta', xT - 140, H0]],
    gente: [['tuca', xT, H0, { habla: 1 }], [V, q, alt(q), { habla: 1 }], ['tortuga', r, alt(r), {}]] });
}
