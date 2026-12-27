// Trazos propios calculados a partir de las medidas. No se copió ningún molde publicado.
// Entradas en centímetros; piezas en milímetros. El ajuste sobre el cuerpo es una estimación hasta coser y probar.
import { curva, recta, arco, dist, largo, enLargo, inverso, resolver, contorno, lineaDeCorte, caja, simplificar } from './geom.js';

const interp = (xs, ys, x) => { if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[ys.length - 1]; };
const EST = [80, 100, 120, 140, 160];
const NINO = { pecho: [51, 57.5, 64, 72, 83], cintura: [50, 53, 56.5, 62, 69], cadera: [53, 59.5, 66.5, 75.5, 89], espalda: [22, 26, 30, 34.5, 38.5], cuello: [24.5, 26.5, 28.5, 31, 34], tiro: [15, 17.5, 20, 22.5, 26], pierna: [44, 58, 72, 85, 98], rodilla: [26, 34, 42, 49, 56], torso: [32, 40, 48, 56, 63], brazo: [27, 36, 44, 51.5, 58], talle: [22.5, 25.5, 29.5, 34, 40] };
const TALLAS = ['S', 'M', 'L', 'XL', 'XXL'];
const MUJER = { pecho: [86, 92, 98, 106, 114], sobrePecho: [82, 87.5, 93, 100, 107], altoBusto: [25.5, 27, 28.5, 30, 31.5], cintura: [68, 74, 81, 90, 100], cadera: [92, 98, 104, 111, 119], espalda: [37, 38, 39.5, 41, 42.5], cuello: [34, 35, 36.5, 38, 40], tiro: [25.5, 26, 27, 28, 29], pierna: [93, 94, 95, 96, 97], rodilla: [54, 54, 55, 55, 56], torso: [59, 60, 62, 64, 66], brazo: [54, 55, 55, 56, 56], talle: [42, 43, 44, 45.5, 47] };
const HOMBRE = { pecho: [90, 96, 104, 112, 120], cintura: [76, 82, 90, 99, 108], cadera: [90, 95, 101, 108, 115], espalda: [42, 44, 46, 48, 50], cuello: [37, 38.5, 40.5, 42.5, 44.5], tiro: [25, 25.5, 26.5, 27.5, 28.5], pierna: [97, 98, 100, 101, 102], rodilla: [55, 56, 57, 58, 58], torso: [68, 70, 72, 74, 76], brazo: [57, 58, 59, 60, 61] };
export const TIPOS = ['nino', 'mujer', 'hombre'];
export { TALLAS };
const ALTOS = ['pierna', 'rodilla', 'torso', 'brazo', 'talle']; // dependen de qué tan alta es la persona, no de qué tan gruesa
// Medidas de partida: niños por estatura, adultos por talla. Un número en vez de talla es un punto entre dos tallas (0 = S, 1 = M…).
export function cuerpo(tipo, v) {
  const r = {};
  if (tipo === 'nino') for (const k in NINO) r[k] = Math.round(interp(EST, NINO[k], v) * 2) / 2;
  else if (typeof v === 'number') { const T = tipo === 'mujer' ? MUJER : HOMBRE; for (const k in T) { const x = ALTOS.includes(k) ? Math.min(4, Math.max(0, v)) : v, i = Math.min(3, Math.max(0, Math.floor(x))); r[k] = Math.round((T[k][i] + (T[k][i + 1] - T[k][i]) * (x - i)) * 2) / 2; } }
  else { const T = tipo === 'mujer' ? MUJER : HOMBRE, i = Math.max(0, TALLAS.indexOf(v)); for (const k in T) r[k] = T[k][i]; }
  r.panza = r.cadera; return r;
}
export const RANGO = { pecho: [40, 160], cintura: [38, 160], cadera: [40, 170], panza: [40, 170], espalda: [17, 62], cuello: [20, 56], tiro: [12, 42], largo: [12, 130], manga: [6, 75], talle: [15, 60], sobrePecho: [60, 150], altoBusto: [18, 45] };

const mm = m => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, typeof v === 'number' ? v * 10 : v]));
const L = (p, m, n, espejo = false, quieto = false) => ({ p, m, n, espejo, quieto });
function pieza(id, lados, d) {
  const cos = contorno(lados), corte = lineaDeCorte(lados), b = caja(corte);
  return { id, lados, costura: cos, corte, caja: b, marcas: [], piquetes: [], copias: 2, doblez: false, ...d };
}
// Cuánta tela de resorte se compra para tiras del mismo alto, puestas a lo ancho de la tela
function resorte(anchos, alto, A = 1500) { const fil = []; for (const w of anchos.flatMap(w => w > A ? [w / 2 + MC, w / 2 + MC] : [w]).sort((a, b) => b - a)) { const i = fil.findIndex(f => f + w <= A); i < 0 ? fil.push(w) : (fil[i] += w); } return Math.ceil(fil.length * alto * 1.05 / 50) * 50; }
const rect = (id, w, h, copias, nota) => ({ id, w, h, copias, nota });
let TIPO = 'mujer', MC = 10; // margen de costura en mm; lo fija crear()
export const COSTURAS = [0, 7, 10, 15];

// La holgura crece con el cuerpo: 8 cm fijos aprietan en tallas grandes.
// La orilla de la cintura sube un poquito dentro de la pinza: al doblarla queda pareja con el resto
function conPinza(p, [a, z, b]) {
  const u = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], h = Math.hypot(m[0] - z[0], m[1] - z[1]) || 1, k = u * Math.tan(2 * Math.atan(u / h)) / h, pico = [m[0] + (m[0] - z[0]) * k, m[1] + (m[1] - z[1]) * k];
  return [...p.filter(q => q[0] < a[0] - 0.5), a, pico, b, ...p.filter(q => q[0] > b[0] + 0.5)];
}
// Vuelve a armar una pieza con otra línea de cintura
const conCintura = p => { const ks = p.marcas.filter(z => z.t === 'pinza'); if (!ks.length) return p; const lados = p.lados.map(l => l.n === 'cintura' ? { ...l, p: ks.reduce((c, k) => conPinza(c, k.p), l.p) } : l), costura = contorno(lados), corte = lineaDeCorte(lados); return { ...p, lados, costura, corte, caja: caja(corte) }; };
// Con panza, la camisa se sube adelante: el centro baja un poco más que el costado
// Con panza, el centro de adelante baja más: la curva sale a nivel del costado y llega a nivel al centro, para que no quede en pico
const bajoFrente = (xb, l, lc) => lc - l < 1 ? recta([xb, l], [0, lc]) : [...curva([xb, l], [xb * 0.62, l], [xb * 0.42, lc], [10, lc], 16), [0, lc]];
const deMas = m => Math.min(45, Math.max(0, m.panza - m.pecho - 20) * 0.35);
// En niños la holgura es menor y crece de a poco: con un salto, la talla que sigue saldría enorme
const holgar = (base, k, x) => Math.max(base * interp([600, 860], [0.8, 1], x), x >= 860 ? x * k : 0);
// Medidas que pasan de niño a adulto sin saltos, a 5 mm cerrados
const suave = (x, chico, grande) => Math.round(interp([600, 860], [chico, grande], x) / 5) * 5;
// Talle (hombro a cintura) que le toca a un pecho, para prendas donde no se mide
const talleDe = (tipo, x) => (tipo === 'nino' ? interp(NINO.pecho, NINO.talle, x / 10) : tipo === 'hombre' ? interp(HOMBRE.pecho, [45, 46, 47.5, 49, 50.5], x / 10) : interp(MUJER.pecho, MUJER.talle, x / 10)) * 10;
// Costado de las prendas de arriba: baja derecho y, si la cadera o la panza piden más, se abre en curva hasta ahí.
// Sale y llega a plomo, para que al unir delantero y trasero no quede pico en la axila ni en el ruedo.
function costadoDe(c, l, necesita) {
  const q = Math.max(c.q, necesita / 4), y = Math.min(l, c.ad * 2.5), h = y - c.ad;
  return q < c.q + 3 ? recta(c.U, [c.q, l]) : [...curva(c.U, [c.q, c.ad + h * 0.3], [q, y - h * 0.45], [q, y], 30), ...(l > y + 1 ? [[q, l]] : [])];
}
// Piquetes que casan: el de la sisa cae a la misma distancia de la axila en delantero, trasero y manga
const enSisa = sisa => enLargo(inverso(sisa), largo(sisa) * 0.42), aMitad = cos => enLargo(cos, largo(cos) / 2);
const sisaDe = ctx => ctx.tipo === 'hombre' ? 14 : 0; // brazo más grueso para el mismo pecho

const CAE = 0.33; // caída del hombro. Escote y sisa salen a escuadra de él: unidos los hombros, la línea sigue sin pico
function cuerpoSuperior(m, { holgura, sisa, cuelloAbierto = 0, tejido, escoteMas = 15, boca = 0, estira = 1.25, adulto = false, hombro = 0, baja = 10 }) {
  const Tt = TIPO === 'nino' ? NINO : TIPO === 'hombre' ? HOMBRE : MUJER, angosto = Math.max(0, Math.min(45, interp(Tt[TIPO === 'mujer' ? 'sobrePecho' : 'pecho'], Tt.espalda, m.pecho / 10) * 5 - m.espalda / 2 - 8)); // hombros más angostos que los de su talla: la sisa sube y se llena, para que la manga no crezca
  const q = (m.pecho + holgura) / 4, ad = (Math.min(m.pecho, 920) / 5 + Math.max(0, m.pecho - 920) * 0.15) + 40 + sisa - angosto * 0.8, /* en tallas grandes el brazo crece menos que el pecho */ hx = Math.min(m.espalda / 2 + (tejido ? hombro : 5), q - 12);
  const hacer = nw => {
    const fd = nw + (boca ? 35 : baja), bd = 18, drop = (hx - nw) * CAE;
    const escF = curva([0, fd], [nw * 0.62, fd], [nw - fd * 0.45 * CAE, fd * 0.45], [nw, 0]);
    const escE = curva([0, bd], [nw * 0.7, bd], [nw - bd * 0.7 * CAE, bd * 0.7], [nw, 0]);
    return { nw, fd, bd, drop, escF, escE };
  };
  let nw;
  if (tejido) { // la cabeza pasa con la tira estirada un 40 %: lo que da una tela de playera corriente
    const cabeza = Math.max(adulto ? 565 : 0, interp([510, 640, 830, 1000, 1250], [485, 515, 550, 585, 625], m.pecho)), min = cabeza / estira + 6;
    nw = Math.max(m.cuello / 6 + 20 + cuelloAbierto, resolver(x => { const h = hacer(x); return 2 * (largo(h.escF) + largo(h.escE)) - min; }, 25, 140));
  }
  else if (boca) nw = resolver(x => { const h = hacer(x); return 2 * (largo(h.escF) + largo(h.escE)) - boca; }, 25, hx - 40);
  else nw = resolver(x => { const h = hacer(x); return largo(h.escF) + largo(h.escE) - (m.cuello + escoteMas) / 2; }, 25, 140);
  const h = hacer(nw), S = [hx, h.drop], U = [q, ad], v = ad - h.drop, g = q - hx;
  // `t` inclina la curva: el pecho entra y la espalda queda más ancha, para mover los brazos. Lo que una abre la otra lo cierra: en el hombro no queda pico.
  const sisaC = (k, u, X = U, t = 0, cae = 0) => { const z = hx - k * Math.min(1, v / 200) + (X[0] - hx) * 0.12 + angosto * 0.8; return curva(S, [hx - v * u * (CAE + t), h.drop + v * u], [z, X[1] + (X[0] - z) * cae], X); }, sisaF = sisaC(28, 0.36, U, 0.16), T = largo(sisaF);
  // la manga es pareja: las dos sisas miden igual y la cruz de arriba cae justo en la costura del hombro
  const atras = u => sisaC(1, u, U, -0.16), parSisa = (X, cae = 0) => { const tope = largo(atras(0.96)), del = u => sisaC(28, u, X, 0.16, cae); let f = del(0.36); if (largo(f) > tope) f = del(resolver(u => largo(del(u)) - tope, 0.02, 0.36)); /* con mucho busto, la de adelante se tiende para no pasar a la de atrás */ return [f, atras(resolver(u => largo(atras(u)) - largo(f), 0.1, 0.98))]; };
  const sisaE = atras(resolver(u => largo(atras(u)) - T, 0.1, 0.98));
  return { ...h, q, ad, hx, S, U, parSisa, sisaF, sisaE };
}
function manga(c, m, { alto, embebido, larga, puno, ruedo, cosido }) {
  const total = largo(c.sisaF) + largo(c.sisaE) + embebido; const libre = ruedo + Math.max(MC, 10) + 8; while (total * alto + libre > m.manga && alto > 0.15) alto -= 0.005; const ch = total * alto; // manga muy corta: copa más baja, para respetar el largo pedido; debajo del brazo caben el ruedo y la costura de la sisa
  const cab = w => curva([0, 0], [w * 0.42, 0], [w * 0.52, ch], [w, ch]);
  const w = resolver(x => largo(cab(x)) - total / 2, 30, 500);
  const lar = Math.max(m.manga, ch + libre), wb = Math.min(w, larga ? puno : w - Math.min(15, (lar - ch) * 0.12));
  const hs = lar - ch, cw = cab(w);
  return pieza('manga', [
    L(cw, MC, 'sisa'), L(curva([w, ch], [w, ch + hs * 0.3], [wb, lar - hs * 0.35], [wb, lar], 12), MC, 'lado'), L(recta([wb, lar], [0, lar]), ruedo, 'ruedo', !cosido), L(recta([0, lar], [0, 0]), 0, 'doblez'),
  ], { copias: 2, doblez: true, hilo: [[w * 0.45, ch + 5], [w * 0.45, lar - 8]], piquetes: [[0, 0], enLargo(inverso(cw), largo(c.sisaF) * 0.42)], ancho: w * 2, cabeza: total, ...(lar > m.manga + 3 ? { minimo: lar } : {}) });
}

// Cuello de camisa de una sola pieza, al doblez: su pie mide lo mismo que el escote
function cuelloDe(c, m) {
  const N = largo(c.escF) + largo(c.escE), H = interp([600, 860], [58, 70], m.pecho), sub = 10;
  const pie = w => curva([0, H], [w * 0.4, H], [w * 0.75, H - sub * 0.4], [w, H - sub]);
  const w = resolver(x => largo(pie(x)) - N, N * 0.7, N * 1.1);
  const cue = pieza('cuello', [
    L(inverso(pie(w)), MC, 'pie'), L(recta([0, H], [0, 0]), 0, 'doblez'), L(recta([0, 0], [w + 14, -6]), MC, 'orilla'), L(recta([w + 14, -6], [w, H - sub]), MC, 'punta'),
  ], { copias: 2, doblez: true, hilo: [[w * 0.3, H * 0.15], [w * 0.3, H * 0.82]], piquetes: [enLargo(pie(w), largo(c.escE))] });
  return { cue, N, pie, w };
}
// Manga larga con puño de botón. El molde es media manga: la abertura y los pliegues van de un solo lado, el de atrás.
function conPuno(c, m, chico) {
  const alto = chico ? 45 : 60, vuelta = 100 + m.pecho * 0.155, abre = chico ? 70 : 100, n = chico ? 1 : 2;
  const p = manga(c, { ...m, manga: m.manga - alto }, { alto: 0.26, embebido: 10, larga: true, puno: (vuelta + 20 * n) / 2, ruedo: MC, cosido: true });
  const [wb, lar] = p.lados[2].p[0], x = wb / 2, pl = Math.max(0, 2 * wb - vuelta) / n, ab = Math.min(abre, (lar - p.lados[0].p.at(-1)[1]) * 0.5); // lo que sobra del puño se dobla en pliegues
  p.hilo = p.hilo.map(([, y]) => [wb * 0.74, y]); p.letras = [{ q: [x, lar - ab / 2], t: 'corteAbertura', v: 1 }];
  p.marcas.push({ t: 'abertura', solo: 1, p: [[x, lar - ab], [x, lar]] });
  if (pl > 4) p.letras.push({ q: [x - 12 - (n * pl + (n - 1) * 8) / 2, lar - 42], t: 'pliegueLado' });
  if (pl > 4) for (let i = 0; i < n; i++) for (const k of [0, pl]) { const q = x - 12 - i * (pl + 8) - k; p.marcas.push({ t: 'pliegue', solo: 1, p: [[q, lar - 25], [q, lar]] }); }
  return { pieza: p, rects: [{ ...rect('punoCamisa', vuelta + 2 * MC, 2 * (alto + MC), 2), doblada: true, sigue: ['ruedo', 2, ['manga']] }, { ...rect('tiraAbertura', 2 * (ab + (MC || 10)) + 10, 35, 2), m: 6, lista: true }] };
}

// La punta del costado queda 3 cm bajo el busto; se saca un poco más para que a la altura del busto ya esté todo el ancho
const saleBusto = (copa, yb, ad) => copa / 2 + copa * 0.3 * 30 / (yb + 30 - ad);
// Con busto, el costado de adelante sale inclinado hasta la pinza. La sisa le llega a escuadra y su punta sube lo mismo:
// así, unidos los costados, en la axila no queda pico.
function axilaBusto(c, copa, yb, l) {
  const D = [c.q + saleBusto(copa, yb, c.ad), yb + 30], x0 = c.q + copa * 0.2 + Math.max(0, copa - 60) * 0.25, sube0 = Math.min(40, Math.max(0, copa - 60) * 0.4, Math.max(0, l - yb - 95)); let mejor;
  // Con talle corto y mucho busto las dos sisas ya no alcanzan a medir igual: la axila de adelante se corre hacia el centro y se endereza hasta que casen
  for (const cuan of [1, 0.8, 0.6, 0.4, 0.25]) for (const k of [1, 0.75, 0.5, 0.25, 0]) {
    const x = c.q + (x0 - c.q) * k; let y = c.ad, par; const cae = () => (D[0] - x) / (D[1] - y) * cuan;
    for (let i = 0; i < 8; i++) { par = c.parSisa([x, y], cae()); y -= Math.max(...par[0].map(q => q[1])) - c.ad - 1 + sube0 * k; }
    par = c.parSisa([x, y], cae()); const dif = Math.abs(largo(par[0]) - largo(par[1])); if (!mejor || dif < mejor.dif - 0.5) mejor = { uF: [x, y], par, dif }; if (dif < (k * cuan === 1 ? 5 : 1.5)) return mejor;
  }
  return mejor;
}
// Qué tan afuera va una línea a la altura `y`
const enAltura = (p, y) => { for (let i = 1; i < p.length; i++) if (p[i][1] >= y) { const [a, b] = [p[i - 1], p[i]]; return a[0] + (b[0] - a[0]) * Math.max(0, y - a[1]) / (b[1] - a[1] || 1); } return p.at(-1)[0]; };
// Pinza del busto: la boca sale en el costado y el costado de adelante, ya cosida la pinza, mide lo mismo que el de atrás (LE)
function pinzaBusto({ m, c, copa, uF, qF, pz, yb, LE, l }) {
  // pinza: sale del costado y apunta al busto; la boca queda 3 cm más abajo que la punta
  const A = [73 + (m.pecho - 760) * 0.043, yb], busto = [c.q + saleBusto(copa, yb, c.ad), yb + 30], th = 2 * Math.asin(pz / 2 / dist(A, busto)), gira = (p, a, o = A) => { const x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * Math.cos(a) - y * Math.sin(a), o[1] + x * Math.sin(a) + y * Math.cos(a)]; };
  const D1 = busto, D2 = gira(D1, th), M = [(D1[0] + D2[0]) / 2, (D1[1] + D2[1]) / 2], arriba = largo([uF, D1]);
  const abajo = y => curva(D2, [D2[0], D2[1] + (y - D2[1]) * 0.3], [qF, y - (y - D2[1]) * 0.3], [qF, y], 16), yh = resolver(y => arriba + largo(abajo(y)) - LE, D2[1] + 3, l + pz + 200), cosF = abajo(yh);
  // tapa: al doblar la pinza hacia abajo, su orilla cae justo sobre la costura del costado
  const e = [A[0] - D1[0], A[1] - D1[1]], el = Math.hypot(...e), u = [e[0] / el, e[1] / el], v0 = gira([cosF[1][0] - D2[0], cosF[1][1] - D2[1]], -th, [0, 0]), pr = v0[0] * u[0] + v0[1] * u[1], w = [2 * pr * u[0] - v0[0], 2 * pr * u[1] - v0[1]], g = [M[0] - A[0], M[1] - A[1]], k = w[0] * g[1] - w[1] * g[0], T = Math.abs(k) < 1e-6 ? M : (z => [D1[0] + w[0] * z, D1[1] + w[1] * z])(((A[0] - D1[0]) * g[1] - (A[1] - D1[1]) * g[0]) / k);
  const antes = (25 + Math.max(0, m.pecho - 880) * 0.06) / dist(A, M), pun = [A[0] + (M[0] - A[0]) * antes, A[1] + (M[1] - A[1]) * antes]; // la costura para antes de la punta del busto: 2.5 cm, y más en bustos grandes
  return { A, D1, D2, M, T, yh, cosF, pun };
}
// Talle con pinza de busto y pinzas de cintura, abierto atrás. Lo que sobra en la cintura se reparte entre costado y pinzas.
function talleConBusto({ m, c, copa, l, yb: alto, cintura, escF }) {
  const pz = Math.min(100, Math.max(18, copa * 0.75 + 8)), yb = Math.min(Math.max(alto, c.ad + 25), l - 95), qB = c.q, sale = saleBusto(copa, yb, c.ad), qF = c.q + sale, media = cintura / 2, sobra = qB + qF - media;
  // Con más busto lo que sobra está adelante: se lo llevan las pinzas de adelante (dos si es mucho) y el costado queda casi a plomo
  let lado = sobra < 24 ? sobra : Math.min(60, sobra * 0.3), resto = Math.max(0, sobra - lado), dF = Math.min(116, Math.max(resto * 0.56, resto * 0.56 + (sale - 40) * 0.55)), dB = Math.min(80, Math.max(0, resto - dF)); dF = Math.min(116, resto - dB); dF = dF > 8 ? dF : 0; dB = dB > 8 ? dB : 0; lado = sobra - dF - dB;
  const { uF, par: [sisaF, sisaE] } = axilaBusto(c, copa, yb, l);
  const l0 = l + pz * 0.6, conLado = x => { const costE = recta([c.q, c.ad], [qB - x / 2, l - 6]), P = pinzaBusto({ m, c, copa, uF, qF: qF - x / 2, pz, yb, LE: largo(costE), l }); return { costE, ...P, bF: bajoCurvo(qF - x / 2, P.yh, l0), bB: bajoCurvo(qB - x / 2, l - 6, l) }; };
  let q = conLado(lado); for (let i = 0; i < 4; i++) { lado += largo(q.bF) + largo(q.bB) - dF - dB - media; q = conLado(lado); } // la cintura va en curva: se mide y se corrige, para que cierre justo
  let b0; const { costE, A, D1, D2, T, cosF, pun, bF, bB } = q, de = (b, x, y, v, tope, fin) => { b0 = b; if (!v) return []; const n = v > tope ? 2 : 1, w = v / n, a = pinzaCintura(b, x, y, w); if (n < 2) return [a]; const x2 = (x + w / 2 + fin) / 2 + 4; return [a, pareja(pinzaCintura(b, x2, Math.max(y + (b.at(-1)[1] - y) * 0.18, bajo(x2)), w))]; }, // una pinza muy ancha hace pico: se parte en dos
    bajo = x => b0 === bF ? A[1] + (D2[1] - A[1]) * Math.max(0, Math.min(1, (x - A[0]) / (D2[0] - A[0]))) + 24 : 0, // la segunda de adelante termina 2 cm debajo de la del busto
    kF = de(bF, A[0], Math.min(A[1] + 25, l0 - 60), dF, 58, qF - lado / 2), kB = de(bB, c.q * 0.46, c.ad + 5, dB, 46, qB - lado / 2);
  const F = pieza('delantero', [
    L(escF, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(sisaF, MC, 'sisa'), L([uF, D1], MC, 'costado'), L([D1, T, D2], MC, 'pinza', false, true), L(cosF, MC, 'costado'), L(cinturaConPinzas(bF, kF), MC, 'cintura'), L(recta([0, l0], [0, escF[0][1]]), 0, 'doblez'),
  ], { copias: 1, doblez: true, centro: [c.hx * 0.56, Math.max(c.ad * 0.62, 95)], hilo: [[A[0] * 0.4, Math.max(escF[0][1] + 15, c.ad * 0.8)], [A[0] * 0.4, l0 - 25]], piquetes: [enSisa(sisaF), enLargo(inverso(cosF), Math.min(70, largo(cosF) * 0.5))] });
  F.marcas.push({ t: 'pinza', p: [D1, pun, D2], v: pz }); for (const p of kF) F.marcas.push({ t: 'pinza', p, v: dF / kF.length });
  const B = pieza('trasero', [
    L(c.escE, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(sisaE, MC, 'sisa'), L(costE, MC, 'costado'), L(cinturaConPinzas(bB, kB), MC, 'cintura'), L(recta([0, l], [0, c.bd]), 20, 'cierre'),
  ], { copias: 2, hilo: [[c.q * 0.24, c.ad * 0.8], [c.q * 0.24, l - 25]], piquetes: [enSisa(sisaE), enLargo(inverso(costE), Math.min(70, largo(cosF) * 0.5))] });
  for (const p of kB) B.marcas.push({ t: 'pinza', p, v: dB / kB.length });
  return { F, B, sisaF, sisaE, pinza: pz, enCintura: 2 * (largo(bF) - dF + largo(bB) - dB), enBusto: 2 * (enAltura([uF, D1], yb) + enAltura(costE, yb)), menos: [{ y: l0, v: 2 * dF, de: A[1] + 25 }, { y: l, v: 2 * dB, de: c.ad + 5 }] };
}
// Delantero y trasero con elástico en la cintura. `dF` y `dB`: ancho, tiro, medio ruedo, entrada y subida de la cintura
function dosPiernas({ D, l, prof, t, costado, entre, F: dF, B: dB, entra = 0 }) { // `entra`: cuánto se mete el costado al llegar a la cintura
  const hacer = (q, c, h, inc, sube, baja, id) => {
    const A = [entra, 0], lado = entra ? curva([0, D], [0, D * 0.55], [entra, D * 0.4], A, 12).slice(1) : [A], W = [q - inc, -sube], K = [q, D * 0.62], P = [q + c, D + baja], hem = [t + h, l], fin = [t, l];
    const ent = entre(P, hem), lad = (ent[0][0] - ent[1][0]) / (ent[1][1] - ent[0][1]); // el tiro llega en escuadra a la entrepierna: al unir adelante y atrás no queda pico
    const tiroC = [W, ...curva(K, [q + (K[0] - W[0]) * 0.25, D * 0.62 + (D + baja - D * 0.62) * 0.62], [q + c * 0.35, D + baja - c * 0.65 * lad], P)];
    return { id, tiroC, ent, lados: [
      L(recta(A, W), 35, 'cintura', true), L(tiroC, MC, 'tiro'), L(ent, MC, 'entrepierna'), L(recta(hem, fin), 25, 'ruedo', true), L([...inverso(costado), ...lado], MC, 'costado'),
    ], q };
  };
  const F = hacer(...dF, 0, 'delantero');
  // La entrepierna trasera se iguala a la delantera bajando la punta del tiro.
  const baja = resolver(b => largo(hacer(...dB, b, 'x').ent) - largo(F.ent), -30, 60);
  const B = hacer(...dB, baja, 'trasero');
  const fin = x => pieza(x.id, x.lados, { copias: 2, hilo: [[x.q * 0.5, D * 0.75], [x.q * 0.5, l - 20]], piquetes: [x.tiroC[1], ...[1, -1].map(z => enLargo(z > 0 ? inverso(x.ent) : inverso(costado), prof * 0.55))] });
  return [fin(F), fin(B)];
}
// Sudadero: entero (se mete por la cabeza) o abierto adelante con zíper
function sudadero(m, o, ctx, zip = false) {
  const flo = o.ajuste === 'floja', c = cuerpoSuperior(m, { holgura: holgar(...(zip ? (flo ? [280, 0.28] : [220, 0.22]) : flo ? [200, 0.2] : [130, 0.135]), m.pecho), sisa: (flo ? 25 : 15) + (zip ? 12 : 0) + sisaDe(ctx), ...(zip ? { escoteMas: 45 } : { tejido: true, estira: 1.1, adulto: ctx.tipo !== 'nino', hombro: 12, baja: 30 }) }), nz = zip ? 60 : 0; // la chumpa va encima de otra ropa
  const banda = suave(m.pecho, 45, 60), l = Math.max(m.largo, c.ad + 60 + banda) - banda, N = largo(c.escF) + largo(c.escE), cos = costadoDe(c, l, m.panza + (flo ? 120 : 70) + nz), xb = cos.at(-1)[0], mas = deMas(m), bajoF = bajoFrente(xb, l, l + mas), bajoY = x => interp(bajoF.map(q => q[0]).reverse(), bajoF.map(q => q[1]).reverse(), x);
  const cu = (id, esc, sisa, y0) => pieza(id, [
    L(esc, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(sisa, MC, 'sisa'), L(cos, MC, 'costado'), L(id === 'delantero' ? bajoF : recta([xb, l], [0, l]), MC, 'ruedo'), L(recta([0, id === 'delantero' ? l + mas : l], [0, y0]), zip && id === 'delantero' ? MC : 0, zip && id === 'delantero' ? 'frente' : 'doblez'),
  ], { ...(zip && id === 'delantero' ? { copias: 2 } : { copias: 1, doblez: true }), hilo: [[c.q * 0.5, c.ad * 0.8], [c.q * 0.5, l - 40]], piquetes: [enSisa(sisa), aMitad(cos)] });
  const F = cu('delantero', c.escF, c.sisaF, c.fd), B = cu('trasero', c.escE, c.sisaE, c.bd);
  const Mg = manga(c, { manga: Math.max(m.manga, 0) - banda }, { alto: 0.25, embebido: 0, larga: true, puno: Math.max(m.pecho * 0.115, 80) + nz / 5, ruedo: MC }), wb = Mg.lados[2].p[0][0];
  Mg.lados[2].espejo = false; Mg.corte = lineaDeCorte(Mg.lados); Mg.caja = caja(Mg.corte);
  // capucha en dos mitades: alto y fondo salen de la cabeza, el pie mide lo mismo que medio escote
  const cab = interp([510, 640, 830, 1000, 1250], [495, 525, 555, 585, 620], m.pecho), H = cab * 0.6, W = cab * 0.45, pie = x => curva([0, H], [x * 0.35, H + 14], [x * 0.7, H + 2], [x, H - 26]);
  const x = resolver(q => largo(pie(q)) - N, N * 0.6, N * 1.1), nuca = [...curva([x, H - 26], [Math.max(x, W * 0.92) + 6, H * 0.76], [Math.max(W, x), H * 0.6], [Math.max(W, x), H * 0.42]), ...curva([Math.max(W, x), H * 0.42], [Math.max(W, x), H * 0.1], [W * 0.72, 0], [0, 4]).slice(1)];
  const C = pieza('capucha', [L(pie(x), MC, 'pie'), L(nuca, MC, 'nuca'), L(recta([0, 4], [0, H]), 30, 'orilla', true)], { copias: 2, hilo: [[W * 0.45, H * 0.25], [W * 0.45, H * 0.85]] });
  C.piquetes.push(enLargo(pie(x), largo(c.escF)));
  const bw = c.q * 0.62, bh = Math.min((l - c.ad) * 0.62, m.pecho * 0.21), y0 = l - bh, x0 = zip ? 25 : 0, bo = [[x0, 0], [bw * 0.6, 0], [bw, bh * 0.62], ...(mas < 1 ? [bw, x0] : [bw, bw * 0.8, bw * 0.6, bw * 0.4, bw * 0.2, x0].filter((x, i, a) => !i || i === a.length - 1 || x > x0 + 5)).map(x => [x, bajoY(x) - y0])];
  const K = pieza('canguro', [L([bo[0], bo[1]], MC, 'arriba'), L([bo[1], bo[2]], 20, 'boca'), L([bo[2], bo[3]], MC, 'orilla'), L(bo.slice(3), MC, 'ruedo'), L([bo.at(-1), bo[0]], zip ? MC : 0, zip ? 'centro' : 'doblez')], { ...(zip ? { copias: 2 } : { copias: 1, doblez: true }), hilo: [[bw * 0.3, bh * 0.15], [bw * 0.3, bh * 0.85]] });
  F.marcas.push({ t: 'bolsa', p: bo.map(([a, b]) => [a, b + y0]) });
  const alto = banda, cAlto = zip && o.cuello === 'alto' && { ...rect('cuelloAlto', 2 * N * 0.94 + 2 * MC, 2 * (alto + MC), 1, 'elastica'), doblada: true, aparte: true, sigue: ['escote', 1.88], cruces: [largo(c.escF) * 0.94, N * 0.94, 2 * N * 0.94 - largo(c.escF) * 0.94], letras: ['cHombro', 'cAtras', 'cHombro'] };
  return { piezas: cAlto ? [F, B, Mg, K] : [F, B, Mg, C, K], rects: [{ ...rect('bandaRuedo', xb * 4 * 0.86 + 2 * MC, 2 * (banda + MC), 1, 'elastica'), doblada: true, aparte: true, sigue: ['ruedo', 1.72], ...(zip ? { cruces: [xb * 0.86, xb * 1.72, xb * 2.58], letras: ['cCostado', 'cAtras', 'cCostado'] } : {}) }, { ...rect('puno', wb * 2 * 0.8 + 2 * MC, 2 * (banda + MC), 2, 'elastica'), doblada: true, aparte: true, sigue: ['ruedo', 1.6, ['manga']] }, ...(cAlto ? [cAlto] : [])], extra: [...(zip ? [{ t: 'cierreSep', v: Math.ceil((l + mas + banda - c.fd + (cAlto ? alto : 0) - 8) / 50) * 50 }] : []), { t: 'resorte', v: resorte([xb * 4 * 0.86 + 2 * MC, wb * 1.6 + 2 * MC, wb * 1.6 + 2 * MC, ...(cAlto ? [cAlto.w] : [])], 2 * (banda + MC), ctx.ancho) }], escote: 2 * N, espaldaAncha: m.espalda / 2 > c.q };
}
// Pinzas de cintura en una pieza que termina en la cintura: la orilla baja un poco dentro de cada una, para que al doblarla quede pareja
const cinturaConPinzas = (w, ks) => inverso(ks.reduce((q, k) => conPinza(q, k), inverso(w)));
const pinzaCintura = (w, x, y, v) => { const en = z => { for (let i = 1; i < w.length; i++) if ((w[i - 1][0] - z) * (w[i][0] - z) <= 0) { const k = (z - w[i - 1][0]) / (w[i][0] - w[i - 1][0] || 1); return [z, w[i - 1][1] + (w[i][1] - w[i - 1][1]) * k]; } return [z, w.at(-1)[1]]; }; return [en(x - v / 2), [x, y], en(x + v / 2)]; };
// La cintura sube hacia el costado: la punta se corre para que los dos lados de la pinza midan igual
const pareja = ([a, z, b]) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = dist(a, b), h = m[1] - z[1]; return [a, [m[0] + (b[1] - a[1]) / d * h, m[1] - (b[0] - a[0]) / d * h], b]; };
// Costado que entra a la cintura: sale a plomo de la axila; la cintura baja un poco hacia el costado para encontrarlo a escuadra y que unido no quede pico
function talleNino(c, wq, l) {
  const h = l - c.ad, d = c.q - wq, p = Math.max(0, d / h) * 0.75, y = l + wq * 0.35 * p;
  return { lad: curva(c.U, [c.q, c.ad + h * 0.22], [wq + (y - c.ad) * 0.42 * p, c.ad + (y - c.ad) * 0.58], [wq, y], 16), w: curva([wq, y], [wq * 0.7, y - wq * 0.3 * p], [wq * 0.4, l], [0, l]) };
}
const bajoCurvo = (x, y, y0) => curva([x, y], [x * 0.7, y + (y0 - y) * 0.8], [x * 0.35, y0], [0, y0]);

// Escote en V: baja hasta que la abertura entera dé `boca`, y llega a escuadra del hombro
function escoteV(c, boca, min) {
  const V = f => curva([0, f], [c.nw * 0.42, f * 0.58], [c.nw - f * 0.3 * CAE, f * 0.3], [c.nw, 0]);
  const fd = Math.max(min, boca ? resolver(f => 2 * (largo(V(f)) + largo(c.escE)) - boca, 40, 420) : 0); return { fd, linea: V(fd) };
}
// Vista del escote: copia la orilla del escote y entra por el hombro lo que mide `a`
const vista = (id, c, esc, a, y0, abre) => { const P2 = [c.nw + a, a * CAE]; return pieza(id, [
  L(esc, MC, 'escote'), L(recta([c.nw, 0], P2), MC, 'hombro'), L(curva(P2, [P2[0] - (y0 - P2[1]) * 0.45 * CAE, P2[1] + (y0 - P2[1]) * 0.45], [P2[0] * 0.55, y0], [0, y0]), 0, 'orilla'), L(recta([0, y0], [0, esc[0][1]]), abre ? 20 : 0, abre ? 'cierre' : 'doblez'),
], { ...(abre ? { copias: 2 } : { copias: 1, doblez: true }), sobre: /Atras$/.test(id) ? 'trasero' : 'delantero', hilo: [[Math.min(32, c.nw * 0.46), esc[0][1] + 8], [Math.min(32, c.nw * 0.46), y0 - 18]] }); };

// Tela de los paletones para una cintura `cin` y un contorno de cadera `F`
function telaPlisada(cin, F, ancho, alto, tela = 1500, enc = 0) {
  const n = Math.max(8, Math.round(F / (ancho * 10))), vis = Math.ceil(F / n - 0.05), /* milímetros enteros: lo que se lee en la hoja suma exacto */ visC = cin / n, fondo = vis, paso = vis + 2 * fondo, E = 20, W = n * paso - 2 * fondo + 2 * E; // atrás, donde va el zíper, 2 cm de costura; el último paletón no se dobla: ahí el zíper va en tela plana
  // La falda no cabe en un solo ancho de tela: los paños se unen a media vuelta de un paletón, donde la costura no se ve
  const panos = [], util = (Math.min(tela, 1800) - 20) * (1 - enc / 100), k = Math.max(1, Math.floor((util - E - MC - fondo) / paso)); /* cada paño lleva además medio fondo y la orilla */ let va = 0; for (let i = k; i < n; i += k) { const x = E + i * paso - fondo; panos.push(x - va + MC); va = x - MC; } panos.push(W - va);
  return { tela: { ...rect('telaPaletones', W, alto, 1, 'unir'), panos, orillas: { izq: E, der: E } }, pal: { orilla: E, n, vis, visC, fondo, paso, cin, F: n * vis } };
}

// Cruces de la pretina: abre atrás y casa con costados y centro de adelante
const cuartos = w => ({ doblada: true, cruces: [0, w / 4, w / 2, w * 0.75, w], letras: ['cAtras', 'cCostado', 'cAdelante', 'cCostado', 'cAtras'] });

export const PRENDAS = {
  faldaElastico: {
    nivel: 1, tipos: ['nino', 'mujer'], medidas: ['cintura', 'cadera', 'largo'], largoDe: 'rodilla', opciones: { vuelo: ['poco', 'normal', 'mucho'] },
    crear(m, o) {
      const k = { poco: 1.25, normal: 1.5, mucho: 1.8 }[o.vuelo || 'normal'], w = m.cadera * k / 2 + 2 * MC, h = m.largo + 35 + 30;
      return { piezas: [], rects: [{ ...rect('panelFalda', w, h, 2, 'jareta'), orillas: { arriba: 35, abajo: 30 } }], extra: [{ t: 'elastico', v: m.cintura * 0.93 }] };
    },
  },
  gabacha: {
    adulto: 'mujer', nivel: 1, tipos: ['nino', 'mujer', 'hombre'], medidas: ['pecho', 'largo'], largoDe: 'torso', largoK: 1.35, opciones: {},
    crear(m, o, ctx) {
      // El peto llega de la cintura a un poco debajo del cuello, y ahí mismo, en la cintura, salen las tiras
      const TA = talleDe(ctx.tipo, m.pecho), cabeza = interp([510, 640, 830, 1000, 1250], [485, 515, 550, 585, 625], m.pecho), t = m.pecho * 0.14, w = m.pecho * 0.4, bh = Math.round(TA * 0.62), l = Math.max(m.largo, bh + 150), tira = Math.max(TA * 0.8 + m.pecho * 0.2 + 20, cabeza * 1.1 - 2 * t), bo = Math.min(150, m.pecho * 0.17);
      const p = pieza('delantal', [
        L(recta([0, 0], [t, 0]), 30, 'arriba', true), L(curva([t, 0], [t + 4, bh * 0.6], [t + (w - t) * 0.35, bh], [w, bh]), Math.min(MC, 10), 'sisa'),
        L(recta([w, bh], [w, l]), 20, 'orilla', true), L(recta([w, l], [0, l]), 30, 'ruedo', true), L(recta([0, l], [0, 0]), 0, 'doblez'),
      ], { copias: 1, doblez: true, hilo: [[w * 0.3, bh + 20], [w * 0.3, l - 20]] });
      p.marcas.push({ t: 'bolsa', p: [[0, bh + 40], [bo * 0.9, bh + 40], [bo * 0.9, bh + 40 + bo], [0, bh + 40 + bo]] });
      return { piezas: [p], rects: [rect('bolsa', bo * 1.8 + 2 * MC, bo + 30 + MC, 1), rect('tiraCuello', tira + 2 * MC, 30 + 2 * MC, 1), rect('tiraCintura', m.pecho * 0.75 + 2 * MC, 30 + 2 * MC, 2)], extra: [], cintura: bh };
    },
  },
  pantalon: {
    adulto: 'mujer', nivel: 2, tipos: ['nino', 'mujer', 'hombre'], medidas: ['cintura', 'cadera', 'tiro', 'largo'], largoDe: 'pierna', opciones: { corte: ['largo', 'corto'], ancho: ['normal', 'flojo'] },
    crear(m, o, ctx) {
      const e = o.ancho === 'flojo' ? holgar(160, 0.16, m.cadera) : holgar(100, 0.1, m.cadera);
      const nino = ctx.tipo === 'nino', panal = nino ? Math.min(1, Math.max(0, (110 - ctx.v) / 22)) * 20 : 0; // se va quitando poco a poco
      const base = Math.max(m.cadera, m.cintura), H = base + e, D = m.tiro * 1.06 + 15 + panal, Fq = H / 4 - 10, Bq = H / 4 + 10, cf = m.cadera * 0.066, cb = m.cadera * 0.124, sube = m.cadera * 0.034; // el tiro completo, de cintura a cintura, debe pasar unos 2 cm del cuerpo
      const l = Math.max(m.largo, D + 50), corto = o.corte === 'corto' || l < D + (nino ? 170 : 300);
      const ruedoT = corto ? (Fq + cf + Bq + cb) * 0.94 : Math.max(m.cadera * (o.ancho === 'flojo' ? 0.5 : 0.42), nino ? 240 : 340);
      const hF = ruedoT / 2 - 10, hB = ruedoT / 2 + 10, prof = l - D;
      // x=0 es el costado. El mismo costado en las dos piezas, para que midan igual.
      const t = Math.max(0, Math.min(corto ? 8 : 45, ((Fq + cf - hF) / 2 + (Bq + cb - hB) / 2) / 2));
      const costado = curva([0, D], [0, D + prof * 0.35], [t, D + prof * 0.55], [t, l], 16);
      const entre = (a, b) => curva(a, [a[0] - (a[0] - b[0]) * 0.07, a[1] + (b[1] - a[1]) * 0.14], [b[0] + (a[0] - b[0]) * 0.02, a[1] + (b[1] - a[1]) * 0.5], b);
      const piezas = dosPiernas({ D, l, prof, t, costado, entre, F: [Fq, cf, hF, 8, Math.min(40, Math.max(0, m.cintura - m.cadera * 0.92) * 0.12)], B: [Bq, cb, hB, 22, sube] }); // con panza, adelante sube
      return { piezas, rects: [], extra: [{ t: 'elastico', v: m.cintura * 0.93 }], corto, abreCintura: 2 * (Fq - 8 + Bq - 22) };
    },
  },
  playera: {
    nivel: 2, tipos: ['nino', 'mujer', 'hombre'], medidas: ['pecho', 'panza', 'espalda', 'cuello', 'largo', 'manga'], largoDe: 'torso', tejido: true, opciones: { ajuste: ['ajustada', 'normal', 'floja'], mangas: ['corta', 'larga'] },
    crear(m, o, ctx) {
      const e = holgar(...{ ajustada: [20, 0.02], normal: [80, 0.085], floja: [160, 0.16] }[o.ajuste || 'normal'], m.pecho);
      const c = cuerpoSuperior(m, { holgura: e, sisa: (o.ajuste === 'floja' ? 12 : 0) + sisaDe(ctx), tejido: true, adulto: ctx.tipo !== 'nino' }), l = Math.max(m.largo, c.ad + 60), cos = costadoDe(c, l, m.panza + { ajustada: 0, normal: 40, floja: 90 }[o.ajuste || 'normal']), xb = cos.at(-1)[0], lc = l + deMas(m);
      const cu = (id, esc, sisa, bajo) => pieza(id, [
        L(esc, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(sisa, MC, 'sisa'), L(cos, MC, 'costado'), L(bajoFrente(xb, l, id === 'delantero' ? lc : l), 25, 'ruedo', true), L(recta([0, id === 'delantero' ? lc : l], [0, bajo]), 0, 'doblez'),
      ], { copias: 1, doblez: true, hilo: [[c.q * 0.5, c.ad], [c.q * 0.5, l - 25]], piquetes: [enSisa(sisa), aMitad(cos)] });
      const esc = 2 * (largo(c.escF) + largo(c.escE));
      return { piezas: [cu('delantero', c.escF, c.sisaF, c.fd), cu('trasero', c.escE, c.sisaE, c.bd), manga(c, m, { alto: 0.25, embebido: 0, larga: o.mangas === 'larga', puno: Math.max(m.pecho * 0.1, 65), ruedo: 25 })], rects: [{ ...rect('cuelloTira', esc * 0.9 + 2 * MC, 30 + 2 * MC, 1, 'elastica'), sigue: ['escote', 1.8] }], extra: [], escote: esc, espaldaAncha: m.espalda / 2 > c.q };
    },
  },
  polo: {
    adulto: 'hombre', nivel: 3, tipos: ['hombre', 'mujer', 'nino'], medidas: ['pecho', 'panza', 'espalda', 'cuello', 'largo', 'manga'], largoDe: 'torso', opciones: { ajuste: ['normal', 'floja'], mangas: ['corta', 'larga'] },
    crear(m, o, ctx) {
      const flo = o.ajuste === 'floja', c = cuerpoSuperior(m, { holgura: holgar(...(flo ? [170, 0.17] : [100, 0.105]), m.pecho), sisa: (flo ? 14 : 4) + sisaDe(ctx), escoteMas: 25 }), l = Math.max(m.largo, c.ad + 60), cos = costadoDe(c, l, m.panza + (flo ? 90 : 50)), xb = cos.at(-1)[0], lc = l + deMas(m);
      const cu = (id, esc, sisa, bajo) => pieza(id, [
        L(esc, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(sisa, MC, 'sisa'), L(cos, MC, 'costado'), L(bajoFrente(xb, l, id === 'delantero' ? lc : l), 25, 'ruedo', true), L(recta([0, id === 'delantero' ? lc : l], [0, bajo]), 0, 'doblez'),
      ], { copias: 1, doblez: true, hilo: [[c.q * 0.5, c.ad], [c.q * 0.5, l - 25]], piquetes: [enSisa(sisa), aMitad(cos)] });
      // Abertura del frente: un rectángulo de 3 cm de ancho al centro, con dos tapetas dobladas que se enciman
      const { cue, N, pie, w } = cuelloDe(c, m), chico = m.pecho < 750, A = 15, n = chico ? 2 : 3, cabeza = interp([510, 640, 830, 1000, 1250], [485, 515, 550, 585, 625], m.pecho), abre = Math.ceil(Math.max(interp([510, 750, 1100], [110, 130, 155], m.pecho), (cabeza + 20) / 2 - N) / 5) * 5 /* abierta, la cabeza pasa sin estirar */, F = cu('delantero', c.escF, c.sisaF, c.fd), fin = c.fd + abre;
      F.marcas.push({ t: 'tapeta', p: [[A, c.fd], [A, fin], [0, fin]] }, { t: 'corteTapeta', p: [[0, c.fd], [0, fin - 15], [A, fin]] }); F.letras = [{ q: [A + 3, c.fd + abre * 0.5], t: 'abreTapeta', v: 1 }];
      const ojal = Array.from({ length: n }, (_, i) => 15 + (abre - 45) * i / (n - 1));
      return { piezas: [F, cu('trasero', c.escE, c.sisaE, c.bd), manga(c, m, { alto: 0.25, embebido: 0, larga: o.mangas === 'larga', puno: Math.max(m.pecho * 0.11, 72), ruedo: 25 }), cue], rects: [{ ...rect('tapeta', abre + MC + 15, 4 * A + 2 * MC, 2), orillas: { der: 15 }, doblada: true, cruces: ojal, letras: ojal.map(() => 'cBoton'), puntas: ['letEscote', 'letAbajo'] }], extra: [{ t: 'botonesPolo', v: n }, { t: 'entretelaPolo', v: 250 }, { t: 'cuelloTejido', v: 2 * N }], escote: 2 * N, cuelloPieza: 2 * largo(pie(w)), abreFrente: abre, espaldaAncha: m.espalda / 2 > c.q };
    },
  },
  vestidoSuelto: {
    adulto: 'mujer', nivel: 2, tipos: ['mujer', 'nino'], medidas: ['pecho', 'cadera', 'espalda', 'cuello', 'largo', 'manga'], largoDe: 'torso', largoK: 1.5, tejido: true, opciones: { mangas: ['corta', 'larga'], vuelo: ['poco', 'normal', 'mucho'] },
    crear(m, o, ctx) {
      const c = cuerpoSuperior(m, { holgura: holgar(80, 0.085, m.pecho), sisa: 0, tejido: true, adulto: ctx.tipo !== 'nino' }), l = Math.max(m.largo, c.ad + 200);
      // el costado se abre en recta desde la sisa; a la altura de la cadera debe sobrar tela
      const yc = Math.min(l - 40, c.ad + (l - c.ad) * 0.5), subeDe = ab => { let s = 0; for (let i = 0; i < 12; i++) s = Math.min((l - c.ad) * 0.25, (c.q + ab) * ab / (l - c.ad - s) * 0.5); return s; }, // el costado abierto es más largo que el centro: su punta sube para que el ruedo cuelgue parejo
        ladoDe = ab => { const y = l - subeDe(ab), h = y - c.ad; return curva(c.U, [c.q, c.ad + h * 0.12], [c.q + ab * 0.2, c.ad + h * 0.28], [c.q + ab, y], 24); };
      const vu = { poco: 25, normal: 60, mucho: 110 }[o.vuelo || 'normal'], falta = (m.cadera + 62) / 4, ab = enAltura(ladoDe(vu), yc) >= falta ? vu : resolver(x => enAltura(ladoDe(x), yc) - falta, vu, 600), xb = c.q + ab, sube = subeDe(ab), lad = ladoDe(ab); // sale a plomo: así en la axila no queda pico
      const inc = ab * 0.8 / ((l - sube - c.ad) * 0.72), bajo = curva([xb, l - sube], [xb * 0.72, Math.min(l, l - sube + xb * 0.28 * inc)], [xb * 0.4, l], [0, l]);
      const cu = (id, esc, sisa, y0) => pieza(id, [
        L(esc, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(sisa, MC, 'sisa'), L(lad, MC, 'costado'), L(bajo, 20, 'ruedo'), L(recta([0, l], [0, y0]), 0, 'doblez'),
      ], { copias: 1, doblez: true, hilo: [[c.q * 0.5, c.ad], [c.q * 0.5, l - 40]], piquetes: [enSisa(sisa), aMitad(lad)] });
      const esc = 2 * (largo(c.escF) + largo(c.escE));
      return { piezas: [cu('delantero', c.escF, c.sisaF, c.fd), cu('trasero', c.escE, c.sisaE, c.bd), manga(c, m, { alto: 0.25, embebido: 0, larga: o.mangas === 'larga', puno: Math.max(m.pecho * 0.1, 65), ruedo: 25 })], rects: [{ ...rect('cuelloTira', esc * 0.9 + 2 * MC, 30 + 2 * MC, 1, 'elastica'), sigue: ['escote', 1.8] }], extra: [], escote: esc, enCadera: 4 * enAltura(lad, yc), espaldaAncha: m.espalda / 2 > c.q };
    },
  },
  camisa: {
    nivel: 3, tipos: ['nino', 'mujer', 'hombre'], medidas: ['pecho', 'panza', 'espalda', 'cuello', 'largo', 'manga'], largoDe: 'torso', opciones: { mangas: ['corta', 'larga'] },
    crear(m, o, ctx, bata = false) {
      const e = holgar(160, 0.155, m.pecho) + (bata ? 40 : 0);
      const c = cuerpoSuperior(m, { holgura: e, sisa: (bata ? 25 : 15) + sisaDe(ctx), escoteMas: bata ? 30 : 15 }), l = Math.max(m.largo, c.ad + 60), X = 15, cos = costadoDe(c, l, m.panza + (bata ? 110 : 70)), xb = cos.at(-1)[0], lc = l + deMas(m);
      const del = pieza('delantero', [
        L([[-X, c.fd], ...c.escF], MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(c.sisaF, MC, 'sisa'), L(cos, MC, 'costado'), L([...bajoFrente(xb, l, lc), [-X, lc]], 25, 'ruedo', true), L(recta([-X, lc], [-X, c.fd]), 40, 'vista', true),
      ], { copias: 2, hilo: [[c.q * 0.35, c.ad], [c.q * 0.35, l - 25]], piquetes: [enSisa(c.sisaF), aMitad(cos)] });
      const n = Math.max(5, Math.round((l - c.fd) / (bata ? 115 : 85))), y0 = c.fd + 12, y1 = l - Math.max(60, l * (bata ? 0.24 : 0.12));
      for (let i = 0; i < n; i++) del.marcas.push({ t: 'boton', p: [[0, y0 + (y1 - y0) * i / (n - 1)]] });
      del.marcas.push({ t: 'centro', p: [[0, c.fd], [0, lc]] }); del.letras = [{ q: [-X, c.ad + 40], t: 'doblaAqui', v: 1 }, { q: [0, c.ad + 170], t: 'centroBotones', v: 1 }];
      const bw = Math.min(132, interp([510, 600, 860, 1600], [71, 84, 101, 189], m.pecho)), bh = bw * 1.12, bx = Math.max(c.hx * 0.32, 18), by = c.ad - bh * 0.25;
      del.marcas.push({ t: 'bolsa', p: [[bx, by], [bx + bw, by], [bx + bw, by + bh * 0.85], [bx + bw / 2, by + bh], [bx, by + bh * 0.85]] });
      const tra = pieza('trasero', [
        L(c.escE, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(c.sisaE, MC, 'sisa'), L(cos, MC, 'costado'), L(recta([xb, l], [0, l]), 25, 'ruedo', true), L(recta([0, l], [0, c.bd]), 0, 'doblez'),
      ], { copias: 1, doblez: true, hilo: [[c.q * 0.5, c.ad], [c.q * 0.5, l - 25]], piquetes: [enSisa(c.sisaE), aMitad(cos)] });
      const { cue, N, pie, w } = cuelloDe(c, m);
      const bol = pieza('bolsa', [
        L(recta([0, 0], [bw, 0]), 25, 'arriba', true), L([[bw, 0], [bw, bh * 0.85], [bw / 2, bh], [0, bh * 0.85], [0, 0]], MC, 'orilla'),
      ], { copias: 1, hilo: [[bw / 2, bh * 0.2], [bw / 2, bh * 0.75]] });
      const larga = o.mangas === 'larga', con = larga && !bata, chico = m.pecho < 700, Mg = con ? conPuno(c, m, chico) : manga(c, m, { alto: 0.26, embebido: 10, larga, puno: Math.max(m.pecho * 0.12, m.pecho > 780 ? 122 : 92), ruedo: 25 });
      return { piezas: [del, tra, con ? Mg.pieza : Mg, cue, bol], rects: con ? Mg.rects : [], extra: [{ t: 'botones', v: n + (con ? 2 : 0) }, { t: con ? 'entretelaPuno' : 'entretelaCuello', v: con ? 400 : 250 }], base: { c, l }, escote: 2 * N, cuelloPieza: 2 * largo(pie(w)), espaldaAncha: m.espalda / 2 > c.q - 12 };
    },
  },
  // Camisa de vestir: la de arriba, con canesú doble, cuello con pie, tabla atrás y ruedo redondeado
  camisaVestir: {
    adulto: 'hombre', nivel: 3, tipos: ['hombre', 'mujer'], medidas: ['pecho', 'sobrePecho', 'altoBusto', 'panza', 'espalda', 'cuello', 'largo', 'manga'], deMujer: ['sobrePecho', 'altoBusto'], largoDe: 'torso', largoK: 1.12, opciones: { mangas: ['larga', 'corta'], espalda: ['tabla', 'lisa'] }, mangaDe: 'larga',
    crear(m, o, ctx) {
      const dama = ctx.tipo === 'mujer' && m.sobrePecho > 0, copa = dama ? Math.max(0, m.pecho - m.sobrePecho) : 0, r = PRENDAS.camisa.crear(dama ? { ...m, pecho: m.sobrePecho } : m, { ...o, mangas: o.mangas || 'larga' }, ctx), [D, E] = r.piezas, de = (p, n) => p.lados.find(l => l.n === n).p, X = 15, bajaH = 30, redondo = 60;
      const { c: cu, l: lt } = r.base, yb = dama ? Math.min(Math.max(m.altoBusto, cu.ad + 25), lt - 200) : 0, bus = dama && axilaBusto(cu, copa, yb, lt), pz = dama ? Math.min(100, Math.max(18, copa * 0.75 + 8)) : 0; // en mujer lleva pinza de busto en el costado
      const esc = de(D, 'escote'), escE = de(E, 'escote'), sF = dama ? bus.par[0] : de(D, 'sisa'), sE = dama ? bus.par[1] : de(E, 'sisa'), [N, S] = de(D, 'hombro'), dl = dist(N, S), u = [(S[0] - N[0]) / dl, (S[1] - N[1]) / dl], n = [-u[1], u[0]], hondo = q => (q[0] - N[0]) * n[0] + (q[1] - N[1]) * n[1];
      // parte una línea donde `f` pasa por cero: [antes, después]
      const corta = (p, f) => { for (let i = 1; i < p.length; i++) { const a = f(p[i - 1]), b = f(p[i]); if ((a <= 0) !== (b <= 0)) { const k = a / (a - b), q = [0, 1].map(j => p[i - 1][j] + (p[i][j] - p[i - 1][j]) * k); return [[...p.slice(0, i), q], [q, ...p.slice(i)]]; } } return [p, []]; };
      // adelante, la costura baja 3 cm del hombro; esa tira pasa al canesú, volteada sobre la línea del hombro
      const [cuF, cuT] = corta(esc, q => bajaH - hondo(q)), [siT, siF] = corta(sF, q => hondo(q) - bajaH), voltea = q => { const h = hondo(q); return [q[0] - 2 * h * n[0], q[1] - 2 * h * n[1]]; }, a = cuF.at(-1), b = siF[0];
      const yk = S[1] + sE.at(-1)[1] * 0.2, [saE, sbE] = corta(sE, q => q[1] - yk), c = sbE[0], pl = o.espalda === 'lisa' ? 0 : 30, mas = p => p.map(q => [q[0] + pl, q[1]]);
      const bajo = (cs, y0, x0) => { const y = cs.at(-1)[1] - redondo, [arr] = corta(cs, q => q[1] - y), z = arr.at(-1); return [arr, curva(z, [z[0] * 0.82, y + 4], [z[0] * 0.66, y0], [x0 + (z[0] - x0) * 0.3, y0], 24)]; };
      const l = de(E, 'ruedo')[0][1], lc = de(D, 'ruedo').at(-1)[1] + pz * 0.6, cosE = de(E, 'costado'), B = dama && pinzaBusto({ m, c: cu, copa, uF: bus.uF, qF: Math.max(cu.q + saleBusto(copa, yb, cu.ad), cosE.at(-1)[0] + 8), pz, yb, LE: largo(cosE), l: lt }), [cF, rF] = bajo(dama ? B.cosF : cosE, lc, -X), [cE, rE] = bajo(cosE, l, 0), q = de(E, 'costado')[0][0];
      const del = pieza('delantero', [L(cuF, MC, 'escote'), L(recta(a, b), MC, 'hombro'), L(siF, MC, 'sisa'), ...(dama ? [L([bus.uF, B.D1], MC, 'costado'), L([B.D1, B.T, B.D2], MC, 'pinza', false, true)] : []), L(cF, MC, 'costado'), L([...rF, [-X, lc]], 15, 'ruedo'), L(recta([-X, lc], [-X, esc[0][1]]), 40, 'vista', true)], { copias: 2, hilo: D.hilo, piquetes: [enSisa(sF), dama ? enLargo(inverso(cF), 90) : aMitad(cF)] }); if (dama) del.marcas.push({ t: 'pinza', p: [B.D1, B.pun, B.D2], v: pz });
      const cen = de(D, 'escote')[0][1], y0 = cen + 62, y1 = lc - Math.max(110, lc * 0.17), hueco = dama ? Math.min(95, Math.max(58, (yb - y0) / Math.max(1, Math.ceil((yb - y0) / 95)))) : (y1 - y0) / Math.max(1, Math.round((y1 - y0) / 88)); /* en mujer, uno queda a la altura del busto, para que ahí no se abra */ // el primer botón va en el pie del cuello; el segundo, 6 cm abajo
      let nf = 0; for (let y = y0; y <= y1 + 1; y += hueco) { del.marcas.push({ t: 'boton', p: [[0, y]] }); nf++; }
      del.marcas.push({ t: 'centro', p: [[0, cen], [0, lc]] }, ...(dama ? [] : D.marcas.filter(k => k.t === 'bolsa'))); del.letras = D.letras;
      const tra = pieza('trasero', [L(recta([0, yk], [c[0] + pl, yk]), MC, 'canesu'), L(mas(sbE), MC, 'sisa'), L(mas(cE), MC, 'costado'), L([...mas(rE), [0, l]], 15, 'ruedo'), L(recta([0, l], [0, yk]), 0, 'doblez')], { copias: 1, doblez: true, hilo: [[q * 0.5 + pl, yk + 120], [q * 0.5 + pl, l - 70]], piquetes: [enSisa(mas(sE)), dama ? enLargo(inverso(mas(cE)), 90) : aMitad(mas(cE))] });
      if (pl) for (const x of [pl / 2, pl * 1.5]) tra.marcas.push({ t: 'tabla', p: [[x, yk], [x, yk + 60]] });
      const tiraC = cuT.map(voltea).reverse(), tiraS = siT.map(voltea).reverse(); // del hombro hacia adelante, y de la costura de adelante hacia el hombro
      const can = pieza('canesu', [L([...escE, ...tiraC.slice(1)], MC, 'escote'), L(recta(voltea(a), voltea(b)), MC, 'hombro'), L([...tiraS, ...saE.slice(1)], MC, 'sisa'), L(recta(c, [0, yk]), MC, 'canesu'), L(recta([0, yk], [0, escE[0][1]]), 0, 'doblez')], { copias: 2, doblez: true, hilo: [[c[0] * 0.3, escE[0][1] + 14], [c[0] * 0.3, yk - 8]], piquetes: [S] });
      // pie del cuello: llega hasta la orilla del frente; el cuello, solo hasta el centro
      const largoP = largo(esc) + largo(escE), H = 32, sb = 12, base = w => curva([0, H], [w * 0.45, H], [w * 0.8, H - sb * 0.45], [w, H - sb]), w = resolver(x => largo(base(x)) - largoP, largoP * 0.8, largoP * 1.1), ar = curva([0, 0], [w * 0.45, 0], [w * 0.8, -4], [w - X - 2, -7]), e = ar.at(-1);
      const pie = pieza('pieCuello', [L(inverso(base(w)), MC, 'pie'), L(recta([0, H], [0, 0]), 0, 'doblez'), L(ar, MC, 'union'), L(curva(e, [w - 6, e[1] - 1], [w + 1, e[1] + 6], [w, H - sb], 14), MC, 'punta')], { copias: 2, doblez: true, hilo: [[w * 0.2, 3], [w * 0.2, H - 3]], centro: [w * 0.66, 7], piquetes: [enLargo(base(w), largo(escE) + largo(cuT))] });
      pie.marcas.push({ t: 'boton', p: [[w - X, 8]] });
      const Hc = 50, bc = x => curva([0, Hc], [x * 0.4, Hc], [x * 0.75, Hc + 5], [x, Hc + 9]), wc = resolver(x => largo(bc(x)) - largo(ar), largo(ar) * 0.8, largo(ar) * 1.1);
      const cue = pieza('cuello', [L(inverso(bc(wc)), MC, 'pie'), L(recta([0, Hc], [0, 0]), 0, 'doblez'), L(curva([0, 0], [wc * 0.5, 0], [wc * 0.8, -1], [wc + 20, -6]), MC, 'orilla'), L(recta([wc + 20, -6], [wc, Hc + 9]), MC, 'punta')], { copias: 2, doblez: true, hilo: [[wc * 0.2, 5], [wc * 0.2, Hc - 5]], centro: [wc * 0.62, 25] });
      const larga = r.rects.length > 0, tm = { sisaF: sF, sisaE: sE }, Mg = dama && (larga ? conPuno(tm, { ...m, pecho: m.sobrePecho }, false) : manga(tm, m, { alto: 0.26, embebido: 10, larga: false, ruedo: 25 })); can.letras = [{ q: S, t: 'pzCima' }]; pie.letras = [{ q: [pie.piquetes[0][0] - 16, pie.piquetes[0][1] - 13], t: 'pzCanesu' }]; if (pl) tra.letras = [{ q: [pl, yk + 78], t: 'juntaRayas' }];
      return { ...r, piezas: [del, tra, can, dama ? Mg.pieza || Mg : r.piezas.find(p => p.id === 'manga'), cue, pie, ...(dama ? [] : [r.piezas.find(p => p.id === 'bolsa')])], ...(dama ? { rects: Mg.rects || [], enBusto: 2 * (enAltura([bus.uF, B.D1], yb) + enAltura(cosE, yb)), pinza: pz } : {}), extra: [{ t: 'botones', v: nf + 1 + (larga ? 2 : 0) }, { t: larga ? 'entretelaVestir' : 'entretelaCuello', v: larga ? 500 : 250 }], cuelloPieza: 2 * largo(ar), cuelloPie: 2 * largo(base(w)), escote: 2 * largoP, tabla: pl, alCanesu: yk - escE[0][1], arriba: { cuT, siT, escE, saE, N, S, a, b, yk, c } };
    },
  },
  bata: {
    adulto: 'mujer', nivel: 3, tipos: ['mujer', 'hombre', 'nino'], medidas: ['pecho', 'panza', 'espalda', 'cuello', 'largo', 'manga'], largoDe: 'torso', largoK: 1.5, opciones: { mangas: ['larga', 'corta'] },
    crear(m, o, ctx) {
      const r = PRENDAS.camisa.crear(m, o, ctx, true), D = r.piezas[0], [U, ...cos] = D.lados.find(l => l.n === 'costado').p, l = cos.at(-1)[1], arriba = Math.max(...D.marcas.find(k => k.t === 'bolsa').p.map(q => q[1])) + 25;
      const b = Math.round(Math.min(Math.max(130, m.pecho * 0.17), U[0] - 60)), h = Math.round(Math.min(b * 1.1, l - 35 - arriba)); if (h < 80) return r; // muy corta: no caben abajo
      const x = Math.max(45, U[0] * 0.55 - b / 2), y = Math.max(arriba, Math.min(U[1] + (l - U[1]) * 0.42, l - 35 - h)); D.marcas.push({ t: 'bolsa', baja: true, p: [[x, y], [x + b, y], [x + b, y + h], [x, y + h]] });
      r.rects.push({ ...rect('bolsaBaja', b + 2 * MC, h + 30 + MC, 2), orillas: { arriba: 30 } }); return r;
    },
  },
  vestido: {
    nivel: 3, tipos: ['nino'], medidas: ['pecho', 'cintura', 'espalda', 'cuello', 'talle', 'largo'], largoDe: 'rodilla', opciones: { mangas: ['sin', 'corta'] },
    crear(m, o) {
      const con = o.mangas === 'corta', c = cuerpoSuperior(m, { holgura: Math.max(60, m.cintura + 50 - m.pecho), sisa: con ? 10 : -5, escoteMas: 45 }), l = Math.max(m.talle, c.ad + 30);
      const wq = Math.min(c.q, Math.max(m.cintura + 50, m.pecho * 0.9) / 4), { lad, w } = talleNino(c, wq, l);
      const cu = (id, esc, sisa, bajo, atras) => pieza(id, [
        L(esc, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(sisa, MC, 'sisa'), L(lad, MC, 'costado'), L(w, MC, 'cintura'), L(recta([0, l], [0, bajo]), atras ? 20 : 0, atras ? 'cierre' : 'doblez'),
      ], { copias: atras ? 2 : 1, doblez: !atras, hilo: [[wq * 0.5, c.ad * 0.75], [wq * 0.5, l - 15]], piquetes: [enSisa(sisa), aMitad(lad)] });
      const F = cu('delantero', c.escF, c.sisaF, c.fd, false), B = cu('trasero', c.escE, c.sisaE, c.bd, true), cin = 4 * largo(F.lados[4].p), piezas = [F, B];
      if (con) { const mg = mangaNino(cuerpo('nino', 80 + Math.max(0, (m.pecho / 10 - 51)) * 2.9).brazo) * 10; piezas.push(manga(c, { manga: mg }, { alto: 0.26, embebido: 10, larga: false, puno: 0, ruedo: 20 })); }
      const orilla = con ? [] : [{ ...rect('bies', (largo(c.sisaF) + largo(c.sisaE)) * 0.97 + 2 * MC, 2 * MC + 20, 2, 'bies'), sigue: ['sisa', 0.97] }];
      const zip = Math.round((l + 80) / 50) * 50;
      // atrás van dos paños: la costura del centro deja la abertura del zíper
      return { piezas, rects: [{ ...rect('panelFalda', cin * 1.7 / 2 + 2 * MC, m.largo + MC + 30, 1), orillas: { abajo: 30 } }, { ...rect('panelFaldaAtras', cin * 1.7 / 4 + MC + 20, m.largo + MC + 30, 2), orillas: { abajo: 30, izq: 20 } }, { ...rect('biesEscote', 1.94 * (largo(c.escF) + largo(c.escE)) + 40, 2 * MC + 20, 1, 'bies'), orillas: { izq: 20, der: 20 }, sigue: ['escote', 1.94] }, ...orilla], extra: [{ t: 'cierre', v: zip }], abre: zip - (l - c.bd), cinturaTotal: cin, espaldaAncha: m.espalda / 2 > c.q - 12 };
    },
  },
  blusa: {
    adulto: 'mujer', nivel: 3, tipos: ['mujer'], medidas: ['pecho', 'sobrePecho', 'altoBusto', 'cadera', 'espalda', 'largo', 'manga'], largoDe: 'torso', opciones: { mangas: ['corta', 'larga', 'sin'] },
    crear(m, o, ctx, mas = 0) {
      // El marco (hombro, sisa, espalda) sale de sobre el busto; lo que falta para el busto se agrega adelante, con pinza.
      const copa = Math.max(0, m.pecho - m.sobrePecho), sin = o.mangas === 'sin', c = cuerpoSuperior({ ...m, pecho: m.sobrePecho }, { holgura: holgar(75, 0.085, m.sobrePecho) + mas, sisa: sin ? -8 : 8, boca: Math.max(612, 620 + (m.sobrePecho - 875) * 0.25) });
      const pz = Math.min(100, Math.max(18, copa * 0.75 + 8)), l = Math.max(m.largo, c.ad + 180), yb = Math.min(Math.max(m.altoBusto, c.ad + 25), l - 120);
      const cad = Math.max(m.cadera + 50, 0) / 4, qB = Math.max(c.q, cad - 8), qF = Math.max(c.q + saleBusto(copa, yb, c.ad), cad + 8), { uF, par } = axilaBusto(c, copa, yb, l);
      const bajo = (x, y, y0) => curva([x, y], [x * 0.7, y + (y0 - y) * 0.8], [x * 0.35, y0], [0, y0]);
      const [sisaF, sisaE] = par;
      const costE = curva([c.q, c.ad], [c.q, c.ad + (l - c.ad) * 0.3], [qB, l - 90], [qB, l], 16), LE = largo(costE);
      const { A, D1, D2, M, T, yh, cosF, pun } = pinzaBusto({ m, c, copa, uF, qF, pz, yb, LE, l });
      const enBusto = 2 * (enAltura([uF, D1], yb) + enAltura(costE, yb)), falta = m.pecho + 52 - enBusto; if (falta > 0.5 && !mas) return this.crear(m, o, ctx, falta * 1.1 + 1);
      const F = pieza('delantero', [
        L(c.escF, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(sisaF, MC, 'sisa'), L([uF, D1], MC, 'costado'), L([D1, T, D2], MC, 'pinza', false, true), L(cosF, MC, 'costado'), L(bajo(qF, yh, l + pz * 0.6), 20, 'ruedo'), L(recta([0, l + pz * 0.6], [0, c.fd]), 0, 'doblez'),
      ], { copias: 1, doblez: true, hilo: [[A[0] * 0.45, c.ad], [A[0] * 0.45, l - 40]], piquetes: [enSisa(sisaF), enLargo(inverso(cosF), 90)] });
      F.marcas.push({ t: 'pinza', p: [D1, pun, D2], v: pz });
      const B = pieza('trasero', [
        L(c.escE, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(sisaE, MC, 'sisa'), L(costE, MC, 'costado'), L(bajo(qB, l, l), 20, 'ruedo'), L(recta([0, l], [0, c.bd]), 0, 'doblez'),
      ], { copias: 1, doblez: true, hilo: [[c.q * 0.5, c.ad], [c.q * 0.5, l - 40]], piquetes: [enSisa(sisaE), enLargo(inverso(costE), 90)] });
      const orilla = largo(sisaF) + largo(sisaE), piezas = [F, B];
      if (!sin) piezas.push(manga({ sisaF, sisaE }, m, { alto: 0.275, embebido: 14, larga: o.mangas === 'larga', puno: Math.max(m.sobrePecho * 0.13, 105), ruedo: 20 }));
      return { piezas, rects: [{ ...rect('biesEscote', 1.94 * (largo(c.escF) + largo(c.escE)) + 2 * MC, 2 * MC + 20, 1, 'bies'), sigue: ['escote', 1.94] }, ...(sin ? [{ ...rect('bies', orilla * 0.97 + 2 * MC, 2 * MC + 20, 2, 'bies'), sigue: ['sisa', 0.97] }] : [])], extra: [], escote: 2 * (largo(c.escF) + largo(c.escE)), enBusto, pinza: pz, espaldaAncha: m.espalda / 2 > c.q - 12 };
    },
  },
  basico: {
    adulto: 'mujer', nivel: 2, tipos: ['mujer'], medidas: ['pecho', 'sobrePecho', 'altoBusto', 'cintura', 'espalda', 'cuello', 'talle', 'manga'], mangaLarga: true, opciones: {},
    crear(m, o, ctx, mas = 0) {
      // Molde base pegado al cuerpo: al menos 5 cm de holgura en el busto y 4 en la cintura
      const copa = Math.max(0, m.pecho - m.sobrePecho), c = cuerpoSuperior({ ...m, pecho: m.sobrePecho }, { holgura: 76 + mas, sisa: 0, escoteMas: 10 }), l = Math.max(m.talle, c.ad + 110);
      const { F, B, enCintura, enBusto, pinza, menos, sisaF, sisaE } = talleConBusto({ m, c, copa, l, yb: m.altoBusto, cintura: m.cintura + 40, escF: c.escF }), falta = m.pecho + 50 - enBusto; if (falta > 0.5 && !mas) return this.crear(m, o, ctx, falta * 1.15 + 1); // cintura muy metida y mucho busto: atrás se pierde ancho, se repone
      const Mg = manga({ sisaF, sisaE }, m, { alto: 0.3, embebido: 18, larga: true, puno: Math.max(m.sobrePecho * 0.125, 105), ruedo: 20 });
      return { piezas: [F, B, Mg], rects: [], extra: [{ t: 'manta', v: 0 }], enCintura, enBusto, pinza, menos, espaldaAncha: m.espalda / 2 > c.q - 12 };
    },
  },
  filipina: {
    adulto: 'mujer', nivel: 2, tipos: ['mujer', 'hombre'], medidas: ['pecho', 'panza', 'espalda', 'cuello', 'largo', 'manga'], largoDe: 'torso', largoK: 1.08, opciones: { mangas: ['corta', 'larga'] },
    crear(m, o, ctx) {
      const c = cuerpoSuperior(m, { holgura: holgar(170, 0.165, m.pecho), sisa: 20 + sisaDe(ctx), escoteMas: 90 }), l = Math.max(m.largo, c.ad + 200), cos = costadoDe(c, l, m.panza + 100), xb = cos.at(-1)[0], V = escoteV(c, 620, Math.max(c.fd + 50, 210 + (m.pecho - 860) * 0.06)), lc = l + deMas(m), raja = Math.min(90, (l - c.ad) * 0.25);
      const cu = (id, esc, sisa) => pieza(id, [
        L(esc, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(sisa, MC, 'sisa'), L(cos, MC, 'costado'), L(bajoFrente(xb, l, id === 'delantero' ? lc : l), 25, 'ruedo', true), L(recta([0, id === 'delantero' ? lc : l], [0, esc[0][1]]), 0, 'doblez'),
      ], { copias: 1, doblez: true, hilo: [[c.q * 0.12, c.ad + 60], [c.q * 0.12, l - 40]], piquetes: [enSisa(sisa), enLargo(inverso(cos), raja)] });
      const F = cu('delantero', V.linea, c.sisaF), B = cu('trasero', c.escE, c.sisaE), larga = o.mangas === 'larga';
      const bw0 = Math.min(130, m.pecho * 0.115), by = Math.max(V.fd * 0.8, c.ad - bw0 * 0.63), bx = Math.max(c.hx * 0.38 - 8, 32, 12 + Math.max(0, ...V.linea.filter(q => q[1] >= by - 6).map(q => q[0]))), bw = Math.min(bw0, Math.min(...c.sisaF.filter(q => q[1] >= by - 6).map(q => q[0])) - 14 - bx), bh = bw * 1.15, W = Math.min(170, c.q * 0.62), H = Math.min(W * 1.12, l - 60 - by - bh - 30), X = Math.max(25, c.q * 0.52 - W / 2), Y = l - 45 - H;
      const caja4 = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; F.marcas.push({ t: 'bolsa', solo: 1, p: caja4(bx, by, bw, bh) }, { t: 'bolsa', baja: true, p: caja4(X, Y, W, H) });
      return { piezas: [F, B, manga(c, m, { alto: 0.23, embebido: 6, larga, puno: Math.max(m.pecho * 0.135, 125), ruedo: 25 }), vista('vistaEscote', c, V.linea, 50, V.fd + 60), vista('vistaEscoteAtras', c, c.escE, 50, c.bd + 60)],
        rects: [{ ...rect('bolsa', bw + 2 * MC, bh + 30 + MC, 1), orillas: { arriba: 30 } }, { ...rect('bolsaBaja', W + 2 * MC, H + 30 + MC, 2), orillas: { arriba: 30 } }], extra: [{ t: 'entretelaVista', v: 350 }], abre: raja, escote: 2 * (largo(V.linea) + largo(c.escE)), espaldaAncha: m.espalda / 2 > c.q - 12 };
    },
  },
  faldaPisos: {
    adulto: 'mujer', nivel: 1, tipos: ['nino', 'mujer'], medidas: ['cintura', 'cadera', 'largo'], largoDe: 'rodilla', largoK: 1.1, opciones: { pisos: ['tres', 'dos'] },
    crear(m, o) {
      // Cada piso lleva 1.5 veces el ancho del de arriba y es un poco más alto. Los paños salen angostos para caber en la tela doblada.
      const partes = o.pisos === 'dos' ? [0.42, 0.58] : [0.27, 0.33, 0.4], piso = i => { const W = m.cadera * 1.25 * 1.5 ** i, n = 2 * Math.ceil(W / 1420), fin = i === partes.length - 1; return { ...rect('piso' + (i + 1), W / n + 2 * MC, m.largo * partes[i] + (i ? MC : 35) + (fin ? 30 : MC), n, i ? undefined : 'jareta'), orillas: { ...(i ? {} : { arriba: 35 }), ...(fin ? { abajo: 30 } : {}) } }; };
      return { piezas: [], rects: partes.map((_, i) => piso(i)), extra: [{ t: 'elastico', v: m.cintura * 0.93 }], alturas: partes.map(k => k * m.largo) };
    },
  },
  // Vestido entallado: talle con pinzas y falda recta, unidos en la cintura; las pinzas de los dos casan
  vestidoRecto: {
    adulto: 'mujer', nivel: 3, tipos: ['mujer'], medidas: ['pecho', 'sobrePecho', 'altoBusto', 'cintura', 'cadera', 'espalda', 'cuello', 'talle', 'largo', 'manga'], largoDe: 'rodilla', opciones: { mangas: ['sin', 'corta', 'larga'], escote: ['redondo', 'enV'] },
    crear(m, o, ctx, mas = 0) {
      const sin = !['corta', 'larga'].includes(o.mangas), copa = Math.max(0, m.pecho - m.sobrePecho), c = cuerpoSuperior({ ...m, pecho: m.sobrePecho, espalda: m.espalda - (sin ? 20 : 0) }, { holgura: 72 + mas, sisa: sin ? -6 : 2, escoteMas: 60 }), V = o.escote === 'enV' ? escoteV(c, 0, Math.min(c.fd + 95, c.ad * 0.92)) : { linea: c.escF, fd: c.fd }, l = Math.max(m.talle, c.ad + 110);
      const t = talleConBusto({ m, c, copa, l, yb: m.altoBusto, cintura: m.cintura + 40, escF: V.linea }), falta = m.pecho + 50 - t.enBusto; if (falta > 0.5 && !mas) return this.crear(m, o, ctx, falta * 1.15 + 1);
      const { F, B } = t, neto = p => { let W = [...p.lados.find(z => z.n === 'cintura').p].reverse(), n = 0; const a = []; for (const { p: [d, , f] } of p.marcas.filter(z => z.t === 'pinza' && W.some(q => dist(q, z.p[0]) < 1))) { n += largo([...W.filter(q => q[0] < d[0] - 0.1), d]); a.push(n); W = [f, ...W.filter(q => q[0] > f[0] + 0.1)]; } return { n: n + largo(W), a }; } /* cintura con las pinzas cerradas, y a qué distancia del centro cae cada una */, nF = neto(F), nB = neto(B);
      const hh = 200, lf = Math.max(m.largo, hh + 80), q0 = (Math.max(m.cadera + 50, m.cintura + 60, 2 * (nF.n + nB.n) + 10)) / 4, d = (nF.n - nB.n) / 2;
      const cosida = p => { let W = p.lados.find(z => z.n === 'cintura').p, s = 0; for (const { p: [a, , b] } of p.marcas) { s += largo([...W.filter(z => z[0] < a[0] - 0.1), a]); W = [b, ...W.filter(z => z[0] > b[0] + 0.1)]; } return s + largo(W); }; // lo que queda de cintura con las pinzas cerradas
      const hacer = (id, k, q, atras, alza) => { let n = k.n, p; for (let i = 0; i < 4; i++) { p = trazo(id, { ...k, n }, q, atras, alza); n += k.n - cosida(p); } return p; };
      const trazo = (id, { n, a }, q, atras, alza) => {
        const tope = atras ? 90 : 60, frac = atras ? 0.62 : 0.45; let pinza = Math.min(tope, Math.max(0, q - n) * frac); if (pinza < 8) pinza = 0; const k = Math.max(a.length, pinza > (atras ? 40 : 30) && pinza > 16 ? 2 : 1), ln = x => curva([0, 0], [x * 0.4, 0], [x * 0.75, -alza * 0.35], [x, -alza]), x = resolver(v => largo(ln(v)) - pinza - n, n * 0.8, q + 90), W = ln(x);
        const cost = [...curva([x, -alza], [x + (q - x) * 0.45, hh * 0.3], [q, hh * 0.62], [q, hh]), [q, lf]], p = pieza(id, [
          L(W, MC, 'cintura'), L(cost, MC, 'costado'), L(recta([q, lf], [0, lf]), 40, 'ruedo', true), L(recta([0, lf], [0, 0]), atras ? 20 : 0, atras ? 'cierre' : 'doblez'),
        ], { copias: atras ? 2 : 1, doblez: !atras, hilo: [[q * 0.3, hh], [q * 0.3, lf - 30]], piquetes: [[q, hh]] });
        if (pinza) for (let i = 0; i < k; i++) { const w = pinza / k, x0 = a[0] || x * 0.46 - w / 2, cx = i ? (a[1] ? a[1] + w * 1.5 : (x0 + w + x) / 2) : x0 + w / 2, y = enAltura(W.map(([u, v]) => [v, u]), cx), prof = (atras ? 125 : 90) * (i ? 0.85 : 1); p.marcas.push({ t: 'pinza', p: [[cx - w / 2, y], [cx, y + prof], [cx + w / 2, y]], v: w }); }
        return p;
      };
      const cos = p => largo(p.lados[1].p), Fa = hacer('faldaDelantera', nF, q0 + d, false, 12), hb = y => hacer('faldaTrasera', nB, q0 - d, true, y), Ba = hb(resolver(y => cos(hb(y)) - cos(Fa), -10, 50)), ab = lf > 480 ? Math.round(Math.min(220, lf * 0.3)) : 0;
      const zip = Math.min(700, Math.round((l - c.bd + 180) / 50) * 50), abre = zip - (l - c.bd); Ba.piquetes.push([0, abre]); if (ab) Ba.piquetes.push([0, lf - ab]);
      const piezas = [F, B, conCintura(Fa), conCintura(Ba)]; if (!sin) piezas.push(manga(t, m, { alto: 0.29, embebido: 16, larga: o.mangas === 'larga', puno: Math.max(m.sobrePecho * 0.125, 105), ruedo: 20 }));
      piezas.push(vista('vistaEscote', c, V.linea, 45, V.fd + 60), vista('vistaEscoteAtras', c, c.escE, 45, c.bd + 60, true));
      return { piezas, rects: sin ? [{ ...rect('bies', (largo(t.sisaF) + largo(t.sisaE)) * 0.97 + 2 * MC, 2 * MC + 20, 2, 'bies'), sigue: ['sisa', 0.97] }] : [], extra: [{ t: 'cierre', v: zip }, { t: 'entretelaVista', v: 350 }, ...(ab ? [{ t: 'abertura', v: ab }] : [])], abre, cinturaTotal: t.enCintura, enCintura: t.enCintura, enBusto: t.enBusto, enCadera: 4 * q0, pinza: t.pinza, menos: t.menos, espaldaAncha: m.espalda / 2 > c.q - 12 };
    },
  },
  jumper: {
    nivel: 3, tipos: ['nino', 'mujer'], medidas: ['pecho', 'cintura', 'cadera', 'espalda', 'cuello', 'talle', 'largo'], largoDe: 'rodilla', opciones: { paleton: ['3', '4', '5'] },
    crear(m, o, ctx) {
      // Va encima de una camisa: más ancho de pecho, sisa más honda y hombro 1.5 cm más corto que el del cuerpo. En mujer lleva pinza de busto.
      const dama = ctx.tipo === 'mujer', copa = dama ? interp([860, 920, 980, 1060, 1140], [40, 45, 50, 60, 70], m.pecho) : 0, holgura = Math.max(holgar(120, 0.12, m.pecho), m.cintura + 70 - m.pecho);
      const c = cuerpoSuperior({ ...m, pecho: m.pecho - copa, espalda: m.espalda - 30 }, { holgura, sisa: 22 + copa / 5, escoteMas: 50 }), V = escoteV(c, 0, c.ad * 0.85), l = Math.max(m.talle, c.ad + (dama ? 110 : 40));
      const falda = cin => { const { tela, pal } = telaPlisada(cin, Math.max(m.cadera + 40, m.cintura + 40, cin), Number(o.paleton || 4), m.largo + MC + 40, ctx?.ancho, ctx?.enc?.[1]), zip = Math.round((l - c.bd + 160) / 50) * 50; return { tela, pal, zip, biesEscote: { ...rect('biesEscote', 1.94 * (largo(V.linea) + largo(c.escE)) + 40, 2 * MC + 20, 1, 'bies'), orillas: { izq: 20, der: 20 }, sigue: ['escote', 1.94] } }; };
      if (dama) {
        const t = talleConBusto({ m, c, copa, l, yb: interp(MUJER.pecho, MUJER.altoBusto, m.pecho / 10) * 10, cintura: m.cintura + 60, escF: V.linea }), f = falda(t.enCintura);
        return { piezas: [t.F, t.B], rects: [f.tela, f.biesEscote, { ...rect('bies', (largo(t.sisaF) + largo(t.sisaE)) * 0.97 + 2 * MC, 2 * MC + 20, 2, 'bies'), sigue: ['sisa', 0.97] }], extra: [{ t: 'cierre', v: f.zip }], abre: f.zip - (l - c.bd), cinturaTotal: t.enCintura, pal: f.pal, menos: t.menos, pinza: t.pinza, enBusto: t.enBusto, espaldaAncha: false };
      }
      const meta = Math.min(c.q, (m.cintura + 60) / 4), dif = c.q - meta, d = dif > 30 ? Math.min(45, dif - 24) : 0, wq = meta + d, { lad, w } = talleNino(c, wq, l), k = d && pinzaCintura(w, wq * 0.48, Math.max(c.ad * 0.95, l - 150), d);
      const cu = (id, esc, sisa, atras) => { const p = pieza(id, [
        L(esc, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(sisa, MC, 'sisa'), L(lad, MC, 'costado'), L(k ? cinturaConPinzas(w, [k]) : w, MC, 'cintura'), L(recta([0, l], [0, esc[0][1]]), atras ? 20 : 0, atras ? 'cierre' : 'doblez'),
      ], { copias: atras ? 2 : 1, doblez: !atras, hilo: [[wq * 0.2, Math.max(esc[0][1] + 15, c.ad * 0.75)], [wq * 0.2, l - 15]], piquetes: [enSisa(sisa), aMitad(lad)] }); if (k) p.marcas.push({ t: 'pinza', p: k, v: d }); return p; };
      const F = cu('delantero', V.linea, c.sisaF, false), B = cu('trasero', c.escE, c.sisaE, true), cin = 4 * (largo(w) - d), { tela, pal, zip, biesEscote } = falda(cin);
      return { piezas: [F, B], rects: [tela, biesEscote, { ...rect('bies', (largo(c.sisaF) + largo(c.sisaE)) * 0.97 + 2 * MC, 2 * MC + 20, 2, 'bies'), sigue: ['sisa', 0.97] }], extra: [{ t: 'cierre', v: zip }], abre: zip - (l - c.bd), cinturaTotal: cin, pal, menos: k ? [{ y: l, v: 4 * d, de: k[1][1] }] : [], espaldaAncha: false };
    },
  },
  capucha: {
    nivel: 3, tipos: ['nino', 'mujer', 'hombre'], medidas: ['pecho', 'panza', 'espalda', 'cuello', 'largo', 'manga'], largoDe: 'torso', mangaLarga: true, tejido: true, opciones: { ajuste: ['normal', 'floja'] },
    crear(m, o, ctx) {
      return sudadero(m, o, ctx);
    },
  },
  chumpa: {
    nivel: 3, tipos: ['nino', 'mujer', 'hombre'], medidas: ['pecho', 'panza', 'espalda', 'cuello', 'largo', 'manga'], largoDe: 'torso', mangaLarga: true, opciones: { cuello: ['alto', 'capucha'], ajuste: ['normal', 'floja'] },
    crear: (m, o, ctx) => sudadero(m, o, ctx, true),
  },
  chaleco: {
    adulto: 'hombre', nivel: 3, tipos: ['nino', 'mujer', 'hombre'], medidas: ['pecho', 'panza', 'espalda', 'cuello', 'largo'], largoDe: 'torso', largoK: 0.86, opciones: {},
    crear(m, o, ctx) {
      // Va sobre la camisa y todo forrado: las orillas se cierran entre tela y forro, por eso no lleva ruedo aparte
      const c = cuerpoSuperior({ ...m, espalda: m.espalda - 30 }, { holgura: holgar(135, 0.135, m.pecho), sisa: 26 + sisaDe(ctx), escoteMas: 45 }), l = Math.max(m.largo, c.ad + 110), V = escoteV(c, 0, c.ad * 0.92), X = 15, cos = costadoDe(c, l, m.panza + 80), xb = cos.at(-1)[0], mas = deMas(m), pico = suave(m.pecho, 30, 50) + mas, y0 = V.fd + X * V.fd / c.nw, y1 = l + 12 + mas;
      const F = pieza('delantero', [
        L([[-X, y0], ...V.linea], MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(c.sisaF, MC, 'sisa'), L(cos, MC, 'costado'), L([...curva([xb, l], [xb * 0.86, l], [xb * 0.7, l + pico * 0.42], [xb * 0.36, l + pico], 16), [-X, y1]], MC, 'ruedo'), L(recta([-X, y1], [-X, y0]), MC, 'centro'),
      ], { copias: 2, yForro: true, hilo: [[c.q * 0.5, c.ad], [c.q * 0.5, l - 15]], piquetes: [enSisa(c.sisaF), aMitad(cos)] });
      const a = y0 + 12, b = y1 - 28, n = Math.max(3, Math.round((b - a) / 85) + 1); for (let i = 0; i < n; i++) F.marcas.push({ t: 'boton', p: [[0, a + (b - a) * i / (n - 1)]] });
      const B = pieza('trasero', [
        L(c.escE, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(c.sisaE, MC, 'sisa'), L(cos, MC, 'costado'), L(recta([xb, l], [0, l]), MC, 'ruedo'), L(recta([0, l], [0, c.bd]), 0, 'doblez'),
      ], { copias: 1, doblez: true, yForro: true, hilo: [[c.q * 0.4, c.ad], [c.q * 0.4, l - 15]], piquetes: [enSisa(c.sisaE), aMitad(cos)] });
      F.fusible = 2; return { piezas: [F, B], rects: [], extra: [{ t: 'forroIgual', v: 0 }, { t: 'botones', v: n }, { t: 'entretelaChaleco', v: Math.ceil((F.caja.h + 30) / 50) * 50 }], espaldaAncha: false };
    },
  },
  licra: {
    adulto: 'mujer', nivel: 2, tipos: ['nino', 'mujer'], medidas: ['cintura', 'cadera', 'tiro', 'largo'], largoDe: 'pierna', tejido: true, opciones: { corte: ['largo', 'corto'] },
    crear(m, o, ctx) {
      // La tela estira: el molde mide menos que el cuerpo (12 % en la cadera) y se ajusta al ponérselo
      const nino = ctx.tipo === 'nino', chi = Math.min(1, Math.max(0.3, m.cadera / 860)), met = [6 * chi, 20 * chi] /* lo que entra la cintura, según el tamaño del cuerpo */, H = Math.max(m.cadera, m.cintura * 0.95) * 0.88, D = m.tiro + 20 + Math.max(0, m.cadera - 850) * 0.03, Fq = H / 4 - 8, Bq = H / 4 + 8, cf = m.cadera * 0.035, cb = m.cadera * 0.085, l = Math.max(m.largo * 0.98, D + 50), prof = l - D;
      const muslo = Fq + cf + Bq + cb, tob = Math.max(m.cadera * 0.235, nino ? 165 : 215), corto = o.corte === 'corto' || l < D + (nino ? 170 : 300), todo = Math.max(corto ? 1 : prof, (nino ? 0.62 : 0.68) * m.cadera), k = Math.min(1, prof / todo), hem = corto ? Math.max(muslo - (muslo - tob) * 1.25 * k, muslo * 0.78) : tob, hF = hem / 2 - 6, hB = hem / 2 + 6, t = Math.max(0, (muslo - hem) / 4);
      const costado = curva([0, D], [0, D + prof * 0.12], [t * 0.75, D + prof * 0.4], [t, l], 16), entre = (a, b) => curva(a, [a[0] - (a[0] - b[0]) * 0.1, a[1] + (b[1] - a[1]) * 0.12], [b[0] + (a[0] - b[0]) * 0.18, a[1] + (b[1] - a[1]) * 0.42], b);
      const abre = 2 * (Fq - met[0] + Bq - met[1]), entra = Math.max(-30, Math.min(38, Math.max(0, (abre - Math.max(m.cintura * 1.02, m.cadera / 1.44)) / 4), (abre - m.cintura * 0.92) / 4)) /* con panza la cintura sale en vez de entrar */, piezas = dosPiernas({ D, l, prof, t, costado, entre, entra, F: [Fq, cf, hF, met[0], 0], B: [Bq, cb, hB, met[1], m.cadera * 0.042] });
      return { piezas, rects: [], extra: [{ t: 'elastico', v: Math.min(m.cintura * 0.9, 1.84 * (Fq - met[0] + Bq - met[1] - 2 * entra)) }] /* siempre más corto que la orilla: se cose estirándolo */, corto, abreCintura: 2 * (Fq - met[0] + Bq - met[1] - 2 * entra), muslo, tobillo: hem };
    },
  },
  pantalonVestir: {
    adulto: 'hombre', nivel: 3, tipos: ['nino', 'mujer', 'hombre'], medidas: ['cintura', 'cadera', 'tiro', 'largo'], largoDe: 'pierna', opciones: { pierna: ['recta', 'angosta'], forro: ['sinForro', 'rodilla'] },
    crear(m, o, ctx) {
      const nino = ctx.tipo === 'nino', banda = nino ? 30 : 38, hol = holgar(70, 0.07, m.cadera), hq = (m.cadera + hol) / 4, wn = (m.cintura + 20) / 4;
      // Con la pretina puesta, el tiro queda 2.8 cm más hondo que sentado: así la costura entera del tiro pasa apenas la del cuerpo.
      const D = m.tiro + 28 - banda, l = Math.max(m.largo - banda, D + 200), prof = l - D;
      // Cintura más ancha que la cadera: lo que falta va casi todo adelante, donde está la panza
      const falta = Math.max(0, 2 * wn - 2 * hq + 8), Fq = hq - 10 + falta * 0.75, Bq = hq + 10 + falta * 0.25, dif = hq + falta / 2 - wn;
      const cf = m.cadera * 0.052, cb = m.cadera * 0.123, sube = m.cadera * 0.033;
      const ruedoT = Math.max(m.cadera * ((o.pierna === 'angosta' ? 0.35 : 0.42) + (ctx.tipo === 'hombre' ? 0.03 : 0)), nino ? 230 : 330), hF = ruedoT / 2 - 10, hB = ruedoT / 2 + 10, t = Math.max(0, 0.35 * (Fq + cf - hF) + 0.15 * (Bq + cb - hB)) /* la raya de adelante, casi al centro de la pierna; atrás el tiro es más ancho y queda un poco más hacia afuera */;
      const s = Math.min(48, dif * 0.34), hh = D * 0.76; // el costado entra igual en las dos piezas
      const cost = [...curva([s, 0], [s * 0.45, hh * 0.35], [0, hh * 0.65], [0, hh], 12), ...curva([0, hh], [0, D + prof * 0.2], [t, D + prof * 0.45], [t, l], 16).slice(1)];
      const entre = (a, b) => curva(a, [a[0] - (a[0] - b[0]) * 0.07, a[1] + (b[1] - a[1]) * 0.14], [b[0] + (a[0] - b[0]) * 0.02, a[1] + (b[1] - a[1]) * 0.48], b);
      // Lo que sobra en la cintura se reparte: costado, centro y pinzas. Si una pinza saldría muy ancha, van dos; si adelante ya no cabe, pasa atrás.
      const incF = falta ? 0 : Math.min(12, dif * 0.2), incB = Math.min(26, dif * 0.4), lim = nino ? 26 : 44;
      let wF = falta ? Fq - s : wn - 5, pF = falta ? 0 : Fq - wF - s - incF; if (pF > lim) { wF += pF - lim; pF = lim; } if (ctx.tipo === 'hombre' && pF < 18) { wF += Math.max(0, pF); pF = 0; } // en hombre, una pinza tan chica solo marca la tela: pasa atrás
      const wB = 2 * wn - wF, pB = Math.min(nino ? 32 : 68, Bq - wB - s - incB), bx = s + (nino ? 26 : 38);
      const hacer = (id, q, c, h, meta, pz, sb, baja) => {
        const pin = pz < 8 ? 0 : pz, ad = id === 'delantero';
        const x = resolver(v => Math.hypot(v - s, sb) - pin - meta, s + meta * 0.6, q + 60), W = [x, -sb], K = [q, D * 0.6], P = [q + c, D + baja];
        const tiroC = [W, ...curva(K, [q + (K[0] - W[0]) * 0.22, D * 0.6 + (D * 0.4 + baja) * 0.62], [q + c * 0.35, D + baja], P)], ent = entre(P, [t + h, l]);
        const p = pieza(id, [L(recta([s, 0], W), MC, 'cintura'), { ...L(tiroC, MC, 'tiro'), ...(!ad && !nino && MC ? { m0: MC + 20, hasta: 0.45 } : {}) }, L(ent, MC, 'entrepierna'), L(recta([t + h, l], [t, l]), 40, 'ruedo', true), L(inverso(cost), MC, 'costado')], { copias: 2, hilo: [[t + h * 0.26, D * 0.75], [t + h * 0.26, l - 60]], piquetes: [K], cinturaNeta: Math.hypot(x - s, sb) - pin });
        const L0 = Math.hypot(x - s, sb), en = z => [s + (x - s) * z, -sb * z], ray = t + h / 2, n = pin > (ad ? 26 : 34) ? 2 : 1, w = pin / n, pr = ad ? 0.32 * m.tiro * (nino ? 0.8 : 1) : nino ? 50 : 82;
        const izq = (bx - s) / L0, der = 1 - 48 / L0, sitios = !pin ? [] : n === 2 ? (ad ? [izq + (der - izq) * 0.27, izq + (der - izq) * 0.76] : [0.36, 0.68]) : [ad ? Math.min(0.62, Math.max(0.4, (ray - s) / (x - s))) : 0.5];
        for (const k of sitios) { const a = en(k - w / 2 / L0), b = en(k + w / 2 / L0); p.marcas.push({ t: 'pinza', p: [a, [(a[0] + b[0]) / 2 + pr * sb / L0, (a[1] + b[1]) / 2 + pr * (x - s) / L0], b], v: w }); /* a escuadra de la cintura: sus dos orillas miden igual */ }
        p.marcas.push({ t: 'raya', p: [[ray, D * 0.75 + 40], [ray, l]] });
        return p;
      };
      const panza = Math.min(40, Math.max(0, m.cintura - m.cadera * 0.92) * 0.12); // con panza, el centro de adelante sube para rodearla
      const F0 = hacer('delantero', Fq, cf, hF, wF, pF, panza, 0), ent = p => largo(p.lados[2].p);
      const B = hacer('trasero', Bq, cb, hB, wB, pB, sube, resolver(b => ent(hacer('trasero', Bq, cb, hB, wB, pB, sube, b)) - ent(F0), -40, 70));
      const [cin, tir, entF, rue] = F0.lados, W = cin.p[1], zip = Math.round(Math.min(nino ? 140 : 180, D * 0.62) / 10) * 10, yr = D + prof * 0.47, corta = (c, y, baja) => { const r = []; for (let i = 0; i < c.length; i++) { const q = c[i], z = c[i - 1]; if (z && (z[1] - y) * (q[1] - y) < 0) r.push([z[0] + (q[0] - z[0]) * (y - z[1]) / (q[1] - z[1]), y]); if (baja ? q[1] >= y : q[1] <= y) r.push(q); } return r; };
      // Bolsa inclinada: la esquina del delantero pasa a la vista, que queda debajo
      const by = nino ? Math.max(105, m.tiro * 0.58) : 165, sup = corta(cost, by, false), inf = corta(cost, by, true), Q = sup[sup.length - 1], bw = Math.min(nino ? 105 : 150, (W[0] - s) * 0.72), bl = by + (nino ? 55 : 95);
      const F = pieza('delantero', [L(recta([bx, 0], W), MC, 'cintura'), tir, entF, rue, L(inverso(inf), MC, 'costado'), L(recta(Q, [bx, 0]), MC, 'bocaBolsa')], { copias: 2, hilo: F0.hilo, piquetes: [], cinturaNeta: F0.cinturaNeta, fuera: sup }); F.marcas = F0.marcas;
      const largoSup = largo(sup), xl = (p, y) => p.reduce((a, q) => Math.abs(q[1] - y) < Math.abs(a[1] - y) ? q : a), saco = (x0, y0) => [...curva([s + bw, bl * 0.55], [s + bw, bl * 0.9], [s + bw * 0.8, bl], [s + bw * 0.45, bl], 10), ...curva([s + bw * 0.3, bl], [x0 + bw * 0.12, bl], [x0, bl], [x0, y0], 10)];
      const lado2 = corta(cost, Math.max(bl * 0.8, by + 15), false), pie = lado2[lado2.length - 1];
      const atras = pieza('bolsaAtras', [L(recta([s, 0], [s + bw, 0]), MC, 'cintura'), L([[s + bw, 0], ...saco(...pie)], MC, 'orilla'), L(inverso(lado2), MC, 'costado')], { copias: 2, hilo: [[s + bw * 0.55, 25], [s + bw * 0.55, bl - 30]] });
      const adel = pieza('bolsaAdelante', [L(recta([bx, 0], [s + bw, 0]), MC, 'cintura'), L([[s + bw, 0], ...saco(...pie)], MC, 'orilla'), L([pie, ...inverso(corta(lado2, by, true)).slice(1)], MC, 'costado'), L(recta(Q, [bx, 0]), MC, 'bocaBolsa')], { copias: 2, hilo: [[s + bw * 0.6, 25], [s + bw * 0.6, bl - 30]] });
      const van = 42, xv = (s + bx + van - (bx - Q[0]) * by * 0.7 / (by + 25)) / 2, vista = pieza('vistaBolsa', [L(recta([s, 0], [bx + van, 0]), MC, 'cintura'), L(recta([bx + van, 0], [Q[0] + van, by + 25]), MC, 'orilla'), L([[Q[0] + van, by + 25], corta(cost, by + 25, false).at(-1)], MC, 'ruedo'), L(inverso(corta(cost, by + 25, false)), MC, 'costado')], { copias: 2, hilo: [[xv, 18], [xv, by * 0.7]] }); vista.marcas.push({ t: 'boca', p: [[bx, 0], Q] });
      // Bragueta: vista curva que sigue el centro de adelante
      const zw = nino ? 30 : 38, tz = [], T = tir.p; let acum = 0; for (let i = 0; i < T.length; i++) { if (i) acum += dist(T[i - 1], T[i]); if (acum >= zip + 15) { tz.push(enLargo(T, zip + 15)); break; } tz.push(T[i]); }
      const y1 = tz[tz.length - 1], jota = curva([W[0] - zw, W[1]], [W[0] - zw, zip * 0.62], [y1[0] - zw * 0.95, zip * 0.95], y1, 14), brag = pieza('vistaBragueta', [L(recta([W[0] - zw, W[1]], W), MC, 'cintura'), L(tz, MC, 'tiro'), L(inverso(jota), 5, 'orilla')], { copias: 1, hilo: [[W[0] - zw * 0.55, 15], [W[0] - zw * 0.55, zip * 0.75]] });
      F.marcas.push({ t: 'costuraJ', p: jota.map(([x, y]) => [x + 6, y]) }); F.piquetes.push(y1);
      // Bolsa de atrás con dos vivos, paralela a la cintura y debajo de la pinza
      const pin = B.marcas.filter(k => k.t === 'pinza'), BW = B.lados[0].p, u = [(BW[1][0] - BW[0][0]) / dist(...BW), (BW[1][1] - BW[0][1]) / dist(...BW)], aw = nino ? 90 : 135, baja = nino ? 50 : 82, c1 = pin.length ? [0, 1].map(j => pin.reduce((z, k) => z + k.p[1][j], 0) / pin.length) : [(BW[0][0] + BW[1][0]) / 2, baja], alCosto = (x0, C) => { let z = 1e9; for (let i = 1; i < C.length; i++) { const a = C[i - 1], b = C[i], d = [b[0] - a[0], b[1] - a[1]], k = u[0] * d[1] - u[1] * d[0]; if (Math.abs(k) < 1e-6) continue; const w = [a[0] - x0[0], a[1] - x0[1]], v = (w[0] * u[1] - w[1] * u[0]) / k; if (v >= 0 && v <= 1) z = Math.min(z, Math.abs(w[0] * u[0] + w[1] * u[1] + v * (d[0] * u[0] + d[1] * u[1]))); } return z; }, corre = (alCosto(c1, B.lados[1].p) - alCosto(c1, B.lados[4].p)) / 2, /* al centro entre el costado y el tiro */ tope = pin.length ? aw / 2 - 12 - Math.max(...pin.map(k => Math.abs((k.p[1][0] - c1[0]) * u[0] + (k.p[1][1] - c1[1]) * u[1]))) : 60, mv = Math.max(-tope, Math.min(tope, corre)), c0 = [c1[0] + u[0] * mv, c1[1] + u[1] * mv], fondoB = Math.round(Math.max(80, Math.min(nino ? 120 : 150, D - baja - 15)) / 5) * 5, pt = (x, y) => [c0[0] + u[0] * x - u[1] * y, c0[1] + u[1] * x + u[0] * y];
      B.marcas.push({ t: 'bolsa', p: [pt(-aw / 2, 0), pt(aw / 2, 0), pt(aw / 2, 12), pt(-aw / 2, 12)] }, { t: 'corteVivo', p: [pt(-aw / 2, 6), pt(aw / 2, 6)] });
      // rodilla y cadera se miden sobre la costura, desde el ruedo: así las cruces de las dos piezas coinciden
      const kr = prof * 0.53, kc = largo(inf) - (nino ? 30 : 45);
      for (const p of [F, B]) p.piquetes.push(enLargo(p.lados[4].p, kr), enLargo(inverso(p.lados[2].p), kr), enLargo(p.lados[4].p, kc)); atras.piquetes.push(Q, [bx, 0]); vista.piquetes.push(Q, [bx, 0]);
      const medio = [(Q[0] + bx) / 2, Q[1] / 2]; F.piquetes.push(medio); adel.piquetes.push(medio); // para montar la bolsa en su lugar
      for (const p of [vista, atras, adel, brag]) p.sobre = 'delantero';
      // dónde van las trabas, medido desde el centro de adelante y desde el de atrás
      const hasta = (p, W0) => { const ks = p.marcas.filter(z => z.t === 'pinza').map(z => z.p), d = ks.length ? Math.min(...ks.flatMap(k => [dist(k[0], W0), dist(k[2], W0)])) : p.cinturaNeta * 0.5; return Math.round(d * 0.8); }, tF = hasta(F, W), WB = B.lados[0].p.at(-1), tB = hasta(B, WB); { const C = F.lados[0].p, d = dist(...C), z = tF / d; F.piquetes.push([C[1][0] + (C[0][0] - C[1][0]) * z, C[1][1] + (C[0][1] - C[1][1]) * z]); } B.piquetes.push([WB[0] - u[0] * tB, WB[1] - u[1] * tB]);
      const piezas = [conCintura(F), conCintura(B), vista, atras, adel, brag], largoP = 2 * (F0.cinturaNeta + B.cinturaNeta);
      if (o.forro === 'rodilla') { const yk = yr + 50, fc = corta(cost, yk, false), fe = corta(entF.p, yk, false); piezas.push(pieza('forroDelantero', [L(recta([s, 0], W), MC, 'cintura'), tir, L(fe, MC, 'entrepierna'), L([fe[fe.length - 1], fc[fc.length - 1]], 0, 'ruedo'), L(inverso(fc), MC, 'costado')], { copias: 2, hilo: [[F0.hilo[0][0], D * 0.5], [F0.hilo[0][0], yk - 40]] })); piezas[piezas.length - 1].sobre = 'delantero'; }
      const tb = 5;
      return { piezas, rects: [nino ? { ...rect('pretina', largoP + 40 + 2 * MC, 60 + 2 * MC, 1), sigue: ['cintura', 2], doblada: true, cruces: [0, tF, F0.cinturaNeta, F0.cinturaNeta + B.cinturaNeta - tB, F0.cinturaNeta + B.cinturaNeta, F0.cinturaNeta + B.cinturaNeta + tB, F0.cinturaNeta + 2 * B.cinturaNeta, largoP - tF, largoP], letras: ['cAdelante', 'cTraba', 'cCostado', 'cTraba', 'cAtras', 'cTraba', 'cCostado', 'cTraba', 'cAdelante'], tramos: { ini: 0, de: ['delantero', 'trasero', 'trasero', 'delantero'] } }
        // de adulto va en dos mitades: la costura de atrás se puede soltar si la persona engorda
        : { ...rect('pretina', largoP / 2 + 40 + 2 * MC + (MC && 20), 76 + 2 * MC, 2), orillas: { der: MC && MC + 20 }, sigue: ['cintura', 1], doblada: true, cruces: [40, 40 + tF, 40 + F0.cinturaNeta, 40 + largoP / 2 - tB, 40 + largoP / 2], letras: ['cAdelante', 'cTraba', 'cCostado', 'cTraba', 'cAtras'], tramos: { ini: 40, de: ['delantero', 'trasero'] } }, { ...rect('tapaBragueta', 2 * zw + 2 * MC, zip + 30, 1), doblada: 'alto' }, { ...rect('vivo', aw + 40, 32, 4), doblada: true, sinCoser: true, lista: true }, rect('bolsaTrasera', aw + 40, 2 * fondoB + 2 * MC, 2), { ...rect('trabas', tb * (nino ? 65 : 85) + 15, 30, 1), lista: true }], extra: [{ t: 'cierre', v: zip }, { t: 'boton1', v: 1 }, { t: 'entretela', v: Math.max(500, Math.ceil((largoP / 2 + 90) / 50) * 50) }, { t: 'forroTela', v: 0 }, ...(o.forro === 'rodilla' ? [{ t: 'forroRodilla', v: Math.ceil((piezas.at(-1).caja.h + 50) / 50) * 50 }] : [])], enCadera: 2 * (Fq + Bq), esquina: [...inverso(sup), [bx, 0]], largoSup, linea: { s, bx, by, zip, tb } };
    },
  },
  paletones: {
    nivel: 3, tipos: ['nino', 'mujer'], medidas: ['cintura', 'cadera', 'largo'], largoDe: 'rodilla', opciones: { paleton: ['3', '4', '5'] },
    crear(m, o, ctx) {
      const cin = m.cintura + 20, { tela, pal } = telaPlisada(cin, Math.max(m.cadera, m.cintura) + 40, Number(o.paleton || 4), m.largo - 30 + MC + 40, ctx?.ancho, ctx?.enc?.[1]);
      return { piezas: [], rects: [tela, { ...rect('pretina', cin + 30 + 2 * MC, 60 + 2 * MC, 1), ...cuartos(cin) }], extra: [{ t: 'cierre', v: 180 }, { t: 'boton1', v: 1 }, { t: 'entretelaPretina', v: 100 }], abre: 180, pal };
    },
  },
  faldaRecta: {
    adulto: 'mujer', nivel: 3, tipos: ['nino', 'mujer'], medidas: ['cintura', 'cadera', 'largo'], largoDe: 'rodilla', opciones: {},
    crear(m, o, ctx) {
      const nino = ctx.tipo === 'nino', q = (Math.max(m.cadera, m.cintura) + 40) / 4, wq = (m.cintura + 20) / 4, hh = nino ? m.largo * 0.32 : 195, l = Math.max(m.largo - 30, hh + 60); // la pretina pone los otros 3 cm
      const dif = q - wq, alza = 10 + Math.min(16, Math.max(0, dif * 0.6 - 35) * 0.4), hacer = (id, frac, prof, atras, sube = alza) => {
        let pinza = Math.min(atras ? 100 : 72, dif * frac); if (pinza < 9) pinza = 0; const n = pinza > (atras ? 42 : 28) ? 2 : 1;
        const ln = x => curva([0, 0], [x * 0.4, 0], [x * 0.75, -sube * 0.35], [x, -sube]);
        const x = resolver(v => largo(ln(v)) - pinza - wq, wq * 0.8, q + 60), W = ln(x);
        const cost = [...curva([x, -sube], [x + (q - x) * 0.4, hh * 0.32], [q, hh * 0.62], [q, hh]), [q, l]];
        const p = pieza(id, [
          L(W, MC, 'cintura'), L(cost, MC, 'costado'), L(recta([q, l], [0, l]), 40, 'ruedo', true), L(recta([0, l], [0, 0]), atras ? 20 : 0, atras ? 'cierre' : 'doblez'),
        ], { copias: atras ? 2 : 1, doblez: !atras, hilo: [[q * 0.5, hh], [q * 0.5, l - 20]], cinturaNeta: largo(W) - pinza, piquetes: [[q, hh]] });
        if (pinza) for (const f of n === 2 ? [0.36, 0.68] : [0.48]) { const cx = x * f, w = pinza / n, [a, , b] = pinzaCintura(W, cx, 0, w); p.marcas.push({ t: 'pinza', p: pareja([a, [cx, (a[1] + b[1]) / 2 + prof], b]), v: w }); }
        return p;
      };
      const F = hacer('delantero', dif > 90 ? 0.42 : 0.36, nino ? 60 : 90, false), at = y => hacer('trasero', 0.56, nino ? 85 : 130, true, y);
      // El costado de atrás se iguala al de adelante
      const cos = p => largo(p.lados[1].p), B = at(resolver(y => cos(at(y)) - cos(F), 0, 45));
      const zip = nino ? 150 : 180, ab = l > 500 ? Math.round(Math.min(220, l * 0.3)) : 0; B.piquetes.push([0, zip]); if (ab) B.piquetes.push([0, l - ab]);
      return { abre: zip, piezas: [conCintura(F), conCintura(B)], rects: [{ ...rect('pretina', m.cintura + 20 + 30 + 2 * MC, 60 + 2 * MC, 1), sigue: ['cintura', 2], ...cuartos(m.cintura + 20), cruces: [0, 2 * B.cinturaNeta / 2, m.cintura / 2 + 10, m.cintura + 20 - B.cinturaNeta, m.cintura + 20], tramos: { ini: 0, de: ['trasero', 'delantero', 'delantero', 'trasero'] } }], extra: [{ t: 'cierre', v: zip }, { t: 'boton1', v: 1 }, { t: 'entretelaPretina', v: 100 }, ...(ab ? [{ t: 'abertura', v: ab }] : [])] };
    },
  },
  circular: {
    adulto: 'mujer', nivel: 2, tipos: ['nino', 'mujer'], medidas: ['cintura', 'cadera', 'largo'], largoDe: 'rodilla', opciones: { vuelo: ['media', 'entera'] },
    crear(m, o, ctx) {
      const ent = o.vuelo === 'entera', base = Math.max(m.cadera, m.cintura) + 30, r = base / (Math.PI * (ent ? 2 : 1)), a = ent ? Math.PI / 2 : Math.PI / 4;
      // Cuarto de falda (media pieza sobre el doblez), dos copias. Se abre a la cadera y lleva elástico.
      const A = Math.PI / 2 - a, i0 = arco(0, 0, r, Math.PI / 2, A), R = r + Math.max(m.largo - 30, 60), e0 = arco(0, 0, R, A, Math.PI / 2, 60);
      const p = pieza('panelCircular', [L(i0, MC, 'cintura'), L(recta(i0[i0.length - 1], e0[0]), MC, 'costado'), L(e0, 15, 'ruedo'), L(recta(e0[e0.length - 1], i0[0]), 0, 'doblez')], { copias: 2, doblez: true, hilo: [[r * 0.25, r + (R - r) * 0.25], [r * 0.25, r + (R - r) * 0.85]], piquetes: [i0[0]] });
      if (p.caja.w > (ctx?.ancho || 1500) / 2) { p.traves = true; const y = r + (R - r) * 0.55; p.hilo = [[R * 0.12, y], [R * 0.12 + Math.min(260, R * 0.35), y]]; } // no cabe con la tela doblada a lo largo: se dobla a lo ancho y sale sin uniones
      return { piezas: [p], rects: [{ ...rect('pretinaElastico', base + 2 * MC, 60 + 2 * MC, 1), sigue: ['cintura', 4, ['panelCircular']], ...(base + 2 * MC > (ctx?.ancho || 1500) - 20 ? { hilo: 'largo' } : {}), ...cuartos(base), tramos: { ini: 0, de: Array(4).fill('panelCircular') } }], extra: [{ t: 'elastico', v: m.cintura * 0.93 }], radio: r, base };
    },
  },
};
export const ORDEN = ['camisa', 'paletones', 'polo', 'camisaVestir', 'vestidoRecto', 'faldaPisos', 'jumper', 'pantalonVestir', 'filipina', 'faldaElastico', 'gabacha', 'pantalon', 'vestido', 'capucha', 'chumpa', 'blusa', 'licra', 'vestidoSuelto', 'playera', 'chaleco', 'circular', 'faldaRecta', 'bata', 'basico'];
// Prendas que cubren el torso, y de ellas las que se miden del cuello para abajo
export const TORSO = ['camisaVestir', 'vestidoRecto', 'playera', 'polo', 'vestidoSuelto', 'camisa', 'bata', 'vestido', 'blusa', 'capucha', 'basico', 'filipina', 'jumper', 'chumpa', 'chaleco'];
export const DEL_CUELLO = TORSO.filter(x => !['vestido', 'vestidoRecto', 'jumper', 'basico'].includes(x));

// Sin mangas no se pregunta el largo de la manga
export const medidasDe = (prenda, o = {}, tipo) => { const P = PRENDAS[prenda], sin = (o.mangas ?? P.opciones.mangas?.[0]) === 'sin'; return P.medidas.filter(k => !(sin && k === 'manga') && !(tipo && tipo !== 'mujer' && P.deMujer?.includes(k))); };
// Con la manga muy corta la copa se aplana y el brazo sale más ancho que en la talla siguiente: a los chiquitos les toca un poco más de largo
const mangaNino = brazo => Math.max(brazo * 0.3 + 2, brazo * 0.155 + 8.7);
export function medidasIniciales(prenda, tipo, v, op = {}) {
  const P = PRENDAS[prenda], c = cuerpo(tipo, v), r = {};
  for (const k of P.medidas) {
    if (tipo !== 'mujer' && P.deMujer?.includes(k)) continue;
    if (k === 'largo') r.largo = ['pantalon', 'licra'].includes(prenda) && op.corte === 'corto' ? Math.round((c.tiro + (c.pierna - c.tiro) * (tipo === 'nino' ? 0.3 : 0.33))) : Math.round(c[P.largoDe] * (P.largoK || 1));
    else if (k === 'manga') r.manga = (op.mangas || P.mangaDe) === 'larga' || P.mangaLarga ? c.brazo : Math.round((tipo === 'nino' ? mangaNino(c.brazo) : c.brazo * 0.3 + 4) * 2) / 2;
    else r[k] = c[k];
  }
  return r;
}
// Lo que nadie midió sigue a lo que sí se midió: con un pecho de 130, la espalda no se puede quedar en la de una M.
const aContorno = ['pecho', 'sobrePecho', 'panza', 'cadera', 'cintura', 'cuello'], ABAJO = ['cadera', 'panza', 'cintura', 'tiro'];
function enTabla(tipo, k, x) { // en qué punto de la tabla cae una medida: la talla (0 = S) o la estatura
  const n = k === 'panza' ? 'cadera' : k, T = (tipo === 'nino' ? NINO : tipo === 'mujer' ? MUJER : HOMBRE)[n]; if (!T) return null;
  let i = 0; while (i < T.length - 2 && x > T[i + 1]) i++; const u = i + (x - T[i]) / (T[i + 1] - T[i]);
  return tipo === 'nino' ? Math.min(160, Math.max(80, 80 + u * 20)) : Math.min(9, Math.max(-1.5, u));
}
export function segunMedidas(prenda, tipo, v, o, m, medidas) {
  const arriba = ['pecho', 'sobrePecho', 'cadera', 'panza', 'cintura'], abajo = ['cadera', 'panza', 'cintura', 'pecho'], donde = L => { const k = L.find(x => medidas.includes(x)); return k ? enTabla(tipo, k, m[k]) : null; };
  const a = donde(arriba), b = donde(abajo); if (a == null) return { v, m: medidasIniciales(prenda, tipo, v, o) };
  const base = medidasIniciales(prenda, tipo, v, o), A = medidasIniciales(prenda, tipo, a, o), B = medidasIniciales(prenda, tipo, b, o), r = {};
  for (const k in base) { const z = ABAJO.includes(k) ? B[k] : A[k]; r[k] = Math.min(RANGO[k][1], Math.max(RANGO[k][0], tipo !== 'nino' || aContorno.includes(k) ? z : k === 'espalda' ? (z + base[k]) / 2 : base[k])); } // en los niños el largo lo da la estatura
  // Un niño más ancho que toda la tabla: lo que no se midió crece en la misma proporción
  if (tipo === 'nino') for (const [L, T, ks] of [[arriba, A, ['cuello', 'espalda', 'cadera', 'panza', 'cintura', 'pecho', 'sobrePecho']], [abajo, B, ['cadera', 'panza', 'cintura', 'tiro']]]) { const k0 = L.find(x => medidas.includes(x)), f = k0 && T[k0] ? m[k0] / T[k0] : 1; if (f > 1.02) for (const k of ks) if (r[k] && ABAJO.includes(k) === (L === abajo)) r[k] = Math.min(RANGO[k][1], r[k] * (1 + (f - 1) * (['cuello', 'espalda', 'tiro'].includes(k) ? 0.4 : 0.9))); }
  // Solo con la cintura no se sabe la cadera: en un niño cuenta también la estatura, y nunca queda más angosta que la cintura
  const solo = !medidas.includes('cadera') && !medidas.includes('panza') && medidas.includes('cintura'); if (solo && tipo === 'nino') for (const k of ['cadera', 'panza']) if (r[k] && !medidas.includes('pecho')) r[k] = (r[k] + base[k]) / 2; if (solo) for (const k of ['cadera', 'panza']) if (r[k]) r[k] = Math.min(RANGO[k][1], Math.max(r[k], m.cintura));
  if (r.sobrePecho && medidas.includes('pecho')) r.sobrePecho = Math.min(r.sobrePecho, m.pecho * 0.965); // el busto mandado muy chico no debe quedar debajo de lo que nadie midió
  return { v: tipo === 'nino' ? v : TALLAS[Math.min(4, Math.max(0, Math.round(DEL_TORSO(prenda) ? a : b)))], m: r };
}
const DEL_TORSO = p => TORSO.includes(p) || PRENDAS[p].medidas.includes('pecho');
// Avisos cuando las medidas no cuadran entre sí (error al medir o al teclear).
export function avisos(prenda, m, r) {
  const a = [];
  for (const k in m) { const R = RANGO[k]; if (R && (m[k] < R[0] || m[k] > R[1])) a.push({ k, t: 'rango' }); }
  if (prenda === 'pantalonVestir' && m.cintura > m.cadera) a.push({ k: 'cintura', t: 'panza' }); else if (m.cintura && m.cadera && m.cintura > m.cadera * 1.12) a.push({ k: 'cintura', t: 'cinturaMayor' });
  if (m.cintura && m.cadera && m.cintura < m.cadera * 0.55) a.push({ k: 'cintura', t: 'cinturaChica' });
  if (r?.piezas?.some(p => p.minimo)) a.push({ k: 'manga', t: 'mangaCorta', v: r.piezas.find(p => p.minimo).minimo });
  if (r?.espaldaAncha || (m.espalda && m.pecho && m.espalda > m.pecho * 0.56)) a.push({ k: 'espalda', t: 'espaldaAncha' });
  if (m.espalda && m.pecho && m.espalda < m.pecho * 0.28) a.push({ k: 'espalda', t: 'espaldaChica' });
  if (m.cuello && m.pecho && (m.cuello > m.pecho * 0.6 || m.cuello < m.pecho * 0.26)) a.push({ k: 'cuello', t: 'cuelloRaro' });
  if (m.sobrePecho && m.pecho && (m.sobrePecho > m.pecho + 1 || m.pecho - m.sobrePecho > 24)) a.push({ k: 'sobrePecho', t: 'sobrePecho' }); else if (m.sobrePecho && m.pecho - m.sobrePecho > 12.3) a.push({ k: 'pecho', t: 'muchoBusto' });
  if (m.altoBusto && m.pecho && (m.altoBusto > m.pecho * 0.36 || m.altoBusto < m.pecho * 0.22)) a.push({ k: 'altoBusto', t: 'altoBusto' });
  if (m.tiro && m.cadera && (m.tiro > m.cadera * 0.42 || m.tiro < m.cadera * 0.17)) a.push({ k: 'tiro', t: 'tiroRaro' });
  return a;
}
export function crear(prenda, m, o = {}, ctx = { tipo: 'nino', v: 110 }, costura = 10) { MC = costura; TIPO = ctx.tipo; const r = { ...PRENDAS[prenda].crear(mm(m), o, ctx), mc: costura };
  // La entretela se vende de 90 cm: una tira más larga sale de dos tramos y pide más
  const tira = Math.max(r.rects.find(q => q.id === 'pretina')?.w || 0, r.piezas.some(p => p.lados.some(l => l.n === 'vista')) || ['camisa', 'bata', 'camisaVestir'].includes(prenda) ? r.piezas.find(p => p.id === 'delantero').caja.h : 0);
  if (tira > 900) r.extra = r.extra.map(e => /^entretela(Pretina|Cuello|Puno|Vestir)$/.test(e.t) && e.v < tira ? { ...e, v: e.v + 100, dos: true } : e);
  return r; }

// La camisa de vestir ya cosida: el canesú se reparte entre adelante y atrás, para dibujarla entera
export function vestida(r) {
  const k = r.arriba; if (!k) return r; const P = id => r.piezas.find(p => p.id === id), D = P('delantero'), T = P('trasero'), de = (p, n) => p.lados.find(l => l.n === n).p, pl = r.tabla || 0, sin = p => p.map(([x, y]) => [Math.max(0, x - pl), y]);
  const F = pieza('delantero', [L([...de(D, 'escote'), ...k.cuT.slice(1)], MC, 'escote'), L(recta(k.N, k.S), MC, 'hombro'), L([...k.siT, ...de(D, 'sisa').slice(1)], MC, 'sisa'), ...D.lados.filter(l => ['costado', 'pinza', 'ruedo', 'vista'].includes(l.n))], { marcas: D.marcas });
  const ru = sin(de(T, 'ruedo')), B = pieza('trasero', [L(k.escE, MC, 'escote'), L(recta(k.N, k.S), MC, 'hombro'), L([...k.saE, ...sin(de(T, 'sisa')).slice(1)], MC, 'sisa'), L(sin(de(T, 'costado')), MC, 'costado'), L(ru, 15, 'ruedo'), L(recta(ru.at(-1), k.escE[0]), 0, 'doblez')], {});
  return { ...r, piezas: [F, B, ...r.piezas.filter(p => p !== D && p !== T)] };
}

// Hacia dónde corre el hilo en las piezas rectas: las tiras a lo largo, los resortes atravesados (así estiran) y el bies a 45°
const TIRAS = ['pretina', 'tapeta', 'tiraAbertura', 'punoCamisa', 'tiraCuello', 'tiraCintura', 'trabas', 'vivo'];
export const hiloRect = q => q.hilo || (q.nota === 'bies' ? 'sesgo' : TIRAS.includes(q.id) ? 'largo' : 'alto');
// Piezas que no salen de la tela principal
// Cuántas veces se corta la pieza en entretela, además de en tela (el cuello y su pie la llevan en una sola capa; el puño, en la mitad)
export const entretelaDe = p => p.fusible || (/^(cuello|pieCuello|pretina|vistaBragueta|vivo|tapeta)$/.test(p.id) ? (/^(pretina|vivo|tapeta)$/.test(p.id) ? p.copias : 1) : /^vistaEscote/.test(p.id) ? p.copias : 0);
export const deForro = p => ['bolsaAtras', 'bolsaAdelante', 'bolsaTrasera', 'forroDelantero'].includes(p.id.replace(/\d+$/, ''));

// Dos medidas que no pueden ser de la misma persona (una mal leída o en otra unidad). Solo se comparan las que alguien midió.
const PAREJAS = [['espalda', 'pecho', 0.28, 0.56], ['cadera', 'cintura', 0.62, 2.1], ['panza', 'pecho', 0.6, 1.7], ['cadera', 'pecho', 0.6, 1.7], ['cintura', 'pecho', 0.5, 1.7], ['cuello', 'pecho', 0.24, 0.62], ['tiro', 'cadera', 0.14, 0.5]];
export const chocan = (m, medidas) => PAREJAS.filter(([a, b, x, y]) => medidas.includes(a) && medidas.includes(b) && (m[a] / m[b] < x || m[a] / m[b] > y)).map(([a, b]) => [a, b]);

// Cómo acomodar las piezas en la tela, y cuánta hace falta. La tela va doblada a lo largo; cada franja se dobla de una de dos formas:
// una sola vez por la mitad, o las dos orillas hacia el centro (así caben dos piezas "al doblez" lado a lado, una en cada doblez).
export function tela(r, ancho = 1500) {
  const tr = r.piezas.filter(p => p.traves && p.caja.h <= ancho), q = tr.length ? { ...r, piezas: r.piezas.filter(p => !tr.includes(p)) } : r;
  // El bies sale de los sobrantes: en dos o tres tiras unidas si así se ahorra tela de verdad
  const bies = q.rects.some(x => x.nota === 'bies'), prueba = ({ gem, atr } = {}) => {
    let z = null; for (const tiras of bies ? [1, 2, 3] : [1]) for (const suelta of [false, true]) for (const orilla of [10, 0]) for (const [ap, bo] of [[12, true], [12, false], [0, true], [0, false]]) { APARTE = ap; AL_BORDE = bo; const a = acomodar(q, ancho, suelta, tiras, orilla, gem, atr); if (!z || (a.cabe && (!z.cabe || a.largo < z.largo - (tiras > z.tiras || ap < z.ap ? 60 : 0) - (!orilla && !z.justo ? 200 : 0)))) z = { ...a, tiras, ap, justo: !orilla }; } // las orillas tejidas no se usan, salvo que ahorre mucho: entonces se avisa
    return z;
  };
  // Dos piernas que no caben por milímetros se encajan una en otra, y una pretina larga que se marca con regla puede ir atravesada: solo si ahorra de verdad
  let z = prueba(); const gem = z.cabe ? (g => g.length ? g : gemelas(q, ancho / 2))(gemelas(q, ancho / 2 - 10)) : [], atr = z.cabe && q.rects.some(x => x.id === 'pretina' && x.w > 720 && x.w <= ancho - 20);
  const peso = op => op.gem?.giro ? 100 : 60; // lo que tiene que ahorrar para que valga la pena la molestia
  for (const op of [atr && { atr }, ...gem.flatMap(g => [{ gem: g }, atr && { gem: g, atr }])]) if (op) { const a = prueba(op); if (a.cabe && a.largo + peso(op) < z.largo + (z.peso || 0)) z = { ...a, peso: peso(op), giro: !!op.gem?.giro, pretinaTraves: !!op.atr }; }
  const l = tr.reduce((x, p) => x + 2 * p.caja.w * p.copias, 0);
  return { ...z, ancho, orden: [...new Set([...(r.piezas.length ? enPapel(r).map(p => p.id) : []), ...r.rects.map(p => p.id), ...enPapel(r).map(p => p.id)])], largo: z.largo + Math.ceil(l * 1.02 / 50) * 50, traves: tr.map(p => ({ p, l: 2 * p.caja.w })) };
}
// Encaja las dos piezas más grandes que no van al doblez siguiendo su contorno: tal cual, en espejo (la tela va doble, da igual) o con una de cabeza
const PASO = 5;
function perfil(c, w, h, fx, fy) { // por franjas de 5 mm: hasta dónde llega la pieza a la izquierda y a la derecha
  const n = Math.ceil(h / PASO), P = Array.from({ length: n }, () => [Infinity, -Infinity]), C = c.map(([x, y]) => [fx ? w - x : x, fy ? h - y : y]);
  C.forEach((a, i) => { const b = C[(i + 1) % C.length], [p, q] = a[1] < b[1] ? [a, b] : [b, a]; for (let k = Math.max(0, Math.floor(p[1] / PASO) - 1); k <= Math.min(n - 1, Math.floor(q[1] / PASO) + 1); k++) for (const y of [k * PASO, (k + 1) * PASO]) { const t = Math.max(0, Math.min(1, (y - p[1]) / (q[1] - p[1] || 1))), x = p[0] + (q[0] - p[0]) * t; P[k][0] = Math.min(P[k][0], x); P[k][1] = Math.max(P[k][1], x); } });
  return P;
}
function gemelas(r, medio) {
  const [a, b] = r.piezas.filter(p => !p.doblez && !deForro(p) && p.copias === 2).sort((x, y) => y.caja.w * y.caja.h - x.caja.w * x.caja.h); if (!b || a.caja.w + b.caja.w + 17 <= medio || a.caja.w > medio || b.caja.h < a.caja.h * 0.6) return [];
  const de = (p, fx, fy) => perfil(p.corte.map(([x, y]) => [x - p.caja.x0, y - p.caja.y0]), p.caja.w, p.caja.h, fx, fy), M = {}; // la más corta de cada forma, y la más angosta: según lo que falte acomodar al lado, gana una u otra
  for (const ax of [false, true]) { const A = de(a, ax, false); for (const bx of [false, true]) for (const by of [false, true]) {
    const B = de(b, bx, by); for (let d = -120; d <= 120; d += 4) { // cuántas franjas baja la segunda
      let s = 0; for (let k = 0; k < B.length; k++) { const z = A[k + d]; if (z) s = Math.max(s, z[1] - B[k][0]); } s += PASO;
      const w = Math.max(a.caja.w, s + b.caja.w), y = d * PASO, h = Math.max(a.caja.h, y + b.caja.h) - Math.min(0, y), g = { w, h, giro: by, par: [{ p: a, x: 0, y: Math.max(0, -y), fx: ax, fy: false }, { p: b, x: s, y: Math.max(0, y), fx: bx, fy: by }] };
      if (w > medio) continue;
      for (const [k, v] of [['alto' + by, h], ['ancho' + by, w * 1e4 + h], ['area' + by, w * h]]) if (!M[k] || v < M[k].v) M[k] = { ...g, v };
    } } }
  const vistas = new Set(); return Object.values(M).filter(g => { const k = [g.w, g.h, g.giro].map(x => +(+x).toFixed(1)).join(); return !vistas.has(k) && vistas.add(k); });
}
// Todo lo que lleva el dibujo de las piezas sobre la tela, en mm: lo usan la pantalla y el PDF
export function dibujoTela(z) {
  // Los números son los mismos que llevan las piezas impresas; las que se cortan con regla siguen después
  const lin = [], num = [], ley = [], cotas = [], n = (id, q = {}) => { let l = ley.find(x => x.id === id); if (!l) { const k = z.orden.indexOf(id); ley.push(l = { id, n: k < 0 ? 99 : k + 1 }); } if (q.una || (q.p && !q.dob && q.p.copias % 2)) l.nota = 'unaCapa'; else if (q.dob && !q.p) l.nota = 'mitad'; return l.n; }, { medio } = z; let y0 = 0;
  for (const { p } of z.traves || []) { // doblada a lo ancho: el doblez queda arriba y la tela se ve abierta, a la mitad de su tamaño
    const k = medio / z.ancho, H = p.caja.w * k; lin.push({ t: 'tela', p: [[0, y0], [medio, y0], [medio, y0 + H], [0, y0 + H]] }, { t: 'pieza', p: p.corte.map(([x, y]) => [(y - p.caja.y0) * k, y0 + (x - p.caja.x0) * k]) }, { t: 'doblez', p: [[0, y0], [medio, y0]] }, { t: 'orilla', p: [[0, y0], [0, y0 + H]] }, { t: 'orilla', p: [[medio, y0], [medio, y0 + H]] }); num.push({ x: p.caja.h * k * 0.5, y: y0 + H * 0.35, n: n(p.id), f: 34 }); y0 += H + 40;
  }
  if (z.franjas.length) { const u = z.franjas.at(-1); lin.push({ t: 'tela', p: [[0, y0], [medio, y0], [medio, y0 + u.y + u.h], [0, y0 + u.y + u.h]] }); }
  for (const f of z.franjas) {
    const a = y0 + f.y, b = a + f.h, v = (x, t) => lin.push({ t, p: [[x, a], [x, b]] });
    for (const i of f.L) {
      let q = i.sesgo ? (s => { const c = s.h / Math.SQRT2, d = s.w / Math.SQRT2; return [[0, d], [d, 0], [c + d, c], [c, c + d]]; })(i.sesgo) : i.p ? i.p.corte.map(([x, y]) => [x - i.p.caja.x0, y - i.p.caja.y0]) : [[0, 0], [i.w, 0], [i.w, i.h], [0, i.h]];
      if (i.lado === 'd' || i.fx) q = q.map(([x, y]) => [i.w - x, y]); if (i.fy) q = q.map(([x, y]) => [x, i.h - y]);
      lin.push({ t: 'pieza', p: q.map(([x, y]) => [x + i.x, y + a + i.y]) }); num.push({ x: i.x + i.w * 0.42, y: a + i.y + i.h * 0.55, n: n(i.id, i), f: i.w < 60 ? 26 : Math.min(34, i.h * 0.9), fuera: i.w < 40 ? i.x + i.w + 18 : 0 });
    }
    // la línea gruesa va solo donde una pieza cae al doblez; donde no, el doblez es una línea fina y ahí sí se corta
    const alD = (x, d) => { v(x, 'doblezF'); for (const i of f.L) if (i.dob && (d ? i.lado === 'd' : i.lado !== 'd')) lin.push({ t: 'doblez', p: [[x, a + i.y], [x, a + i.y + i.h]] }); };
    alD(0, false); if (f.dos) { alD(medio, true); v(f.c, 'orilla'); if (!cotas.some(q => q.v === f.c && q.y === a - 0)) cotas.push({ x: f.c, y: a, v: f.c }); } else v(medio, 'orilla');
  }
  const ys = lin.flatMap(l => l.p.map(q => q[1]));
  // el nombre del doblez va escrito afuera de la tela, una vez por lado
  const dobleces = [], y1 = Math.max(0, ...ys); if (y0) dobleces.push({ x: medio / 2, y: -12 }); if (z.franjas.length && y1 - y0 > 130) { const ym = (y0 + y1) / 2 | 0; dobleces.push({ x: -12, y: ym, v: 1 }); if (z.franjas.some(f => f.dos)) dobleces.push({ x: medio + 28, y: ym, v: 1 }); }
  return { W: medio, dobleces, H: Math.max(0, ...ys), lin, num, ley: ley.sort((a, b) => a.n - b.n), otras: z.orden.map((id, i) => ({ id, n: i + 1 })).filter(x => !ley.some(l => l.id === x.id)), cotas: new Set(cotas.map(q => q.v)).size > 1 ? cotas : [] };
}
function acomodar(r, ancho, tiraSuelta, tiras = 1, orilla = 0, gem = null, atr = false) {
  const medio = ancho / 2 - orilla, cen = medio / 2, G = 5, todo = []; let cabe = true;
  const pon = (x, veces, dob) => { if (x.w > medio) cabe = false; for (let i = 0; i < veces; i++) todo.push({ ...x, dob }); };
  if (gem) pon({ id: 'par', w: gem.w, h: gem.h, par: gem.par }, 1, false);
  for (const p of r.piezas) if (!deForro(p) && !gem?.par.some(x => x.p === p)) pon({ p, id: p.id, w: p.caja.w, h: p.caja.h }, p.doblez ? p.copias : Math.ceil(p.copias / 2), p.doblez);
  for (const q of r.rects) {
    if (deForro(q) || q.aparte) continue; const hilo = hiloRect(q), [w, h] = hilo === 'largo' ? [q.h, q.w] : [q.w, q.h];
    if (q.panos) for (const x of q.panos) pon({ id: q.id, w: x / 2, h }, 1, true);
    else if (hilo === 'sesgo') { const w1 = tiras > 1 ? q.w / tiras + 2 * MC : q.w, l = (w1 + q.h) / Math.SQRT2; pon({ id: q.id, w: l, h: l, sesgo: { w: w1, h: q.h } }, Math.ceil(q.copias * tiras / 2), false); }
    else if (atr && q.id === 'pretina') pon({ id: q.id, w: q.w / 2, h: q.h }, q.copias, true);
    else if (q.copias % 2 === 0 && w <= medio) pon({ id: q.id, w, h }, q.copias / 2, false);
    else if (q.copias % 2 && (w <= 200 || EN_HOJA.includes(q.id))) pon({ id: q.id, w, h, una: true }, q.copias, false); // chica: se corta entera, en una sola capa
    else if (hilo === 'largo' && q.copias === 1 && tiraSuelta) pon({ id: q.id, w, h }, 1, false); // sale una de más, pero cabe junto a otra pieza
    else pon({ id: q.id, w: w / 2, h }, q.copias, true);
  }
  if (!todo.length) return { largo: 0, cabe, franjas: [], medio };
  if (!cabe) return { largo: Math.ceil(todo.reduce((s, x) => s + x.h * Math.ceil(x.w / medio), 0) / 50) * 50, cabe, franjas: [], medio };
  let mejor = null; // se prueban varias maneras de empezar y queda la que gasta menos
  for (const orden of [(a, b) => b.h - a.h, (a, b) => b.dob - a.dob || b.h - a.h, (a, b) => b.w * b.h - a.w * a.h]) for (const pares of [true, false]) for (const ancha of [false, true]) { const f = franjasDe(todo.map(x => ({ ...x })).sort(orden), pares, medio, cen, G, ancha); if (!mejor || f.y < mejor.y - 1) mejor = f; }
  let s = 7; const azar = () => (s = s * 16807 % 2147483647) / 2147483647; // después, otros órdenes al azar (siempre los mismos): solo se cambia si ahorra de verdad
  for (let i = 0; i < (todo.length > 6 ? 110 : 40); i++) { const f = franjasDe(todo.map(x => ({ ...x, k: x.h * (0.5 + azar()) })).sort((a, b) => b.k - a.k), i % 4 > 0, medio, cen, G, i % 2 > 0, i % 3 ? 1.06 : 1.3); if (f.y < mejor.y - 20) mejor = f; }
  unDoblez(mejor.fil, medio);
  for (const f of mejor.fil) f.L = f.L.flatMap(i => i.par ? i.par.map(z => ({ p: z.p, id: z.p.id, w: z.p.caja.w, h: z.p.caja.h, dob: false, lado: 'i', x: i.x + (i.lado === 'd' ? i.w - z.x - z.p.caja.w : z.x), y: i.y + z.y, fx: z.fx !== (i.lado === 'd'), fy: z.fy, par: true })) : [i]);
  return { largo: Math.ceil((mejor.y * 1.05 - 5) / 50) * 50 /* unos milímetros de más no piden otros 5 cm: el 5 % ya los cubre */, cabe, franjas: mejor.fil, medio };
}
// Si todas las franjas pueden doblarse a la misma distancia, se doblan igual: así la tela se dobla una sola vez
function unDoblez(fil, medio) {
  let lo = 0, hi = medio; const D = fil.filter(f => f.dos); if (D.length < 2) return;
  for (const f of D) for (const i of f.L) i.x + i.w <= f.c + 0.1 ? lo = Math.max(lo, i.x + i.w) : hi = Math.min(hi, i.x);
  if (lo > hi + 0.1) return; const c = [medio / 2, Math.ceil(lo / 10) * 10, lo].find(x => x >= lo - 0.01 && x <= hi + 0.01); for (const f of D) f.c = c;
}
let APARTE = 12, AL_BORDE = true;
function franjasDe(q, pares, medio, cen, G, ancha, crece = 1.06) { // ancha: un doblez queda angosto, para que en el otro quepan dos piezas
  const fil = []; let y = 0;
  while (q.length) {
    const a = q.shift(), i = pares && a.dob ? q.findIndex(z => z.dob && a.w + z.w + 10 <= medio && z.h > a.h * 0.6) : -1, f = { h: a.h, L: [], dos: i >= 0, libre: [] }, b = q[i]; if (b) { const M = Math.max(a.w, b.w), N = Math.min(a.w, b.w); f.c = [ancha ? Math.floor((medio - N - 5) / 10) * 10 : cen, ...fil.map(z => z.c), Math.ceil(M / 10) * 10].find(c => c && Math.max(c, medio - c) >= M && Math.min(c, medio - c) >= N) ?? M; } // las dos orillas no siempre se topan en el centro
    f.libre = f.dos ? [{ x: 0, y: 0, w: f.c, h: a.h, iz: 1 }, { x: f.c, y: 0, w: medio - f.c, h: a.h, de: 1 }] : [{ x: 0, y: 0, w: medio, h: a.h, iz: 1 }];
    const pone = z => {
      const cabeEn = r => z.w <= r.w && (!z.dob || r.iz || r.de) && (z.h <= r.h || (!r.y && r.h === f.h && z.h <= f.h * crece + 12)), op = f.libre.filter(cabeEn); if (!op.length) return false;
      const r = op.sort((m, n) => (z.dob ? 0 : !!(m.iz || m.de) - !!(n.iz || n.de)) || m.w * m.h - n.w * n.h)[0];
      if (z.h > f.h) { const H = f.h; f.h = z.h; for (const t of f.libre) if (Math.abs(t.y + t.h - H) < 0.01) t.h = f.h - t.y; }
      f.libre.splice(f.libre.indexOf(r), 1); z.y = r.y; z.lado = (r.de && z.dob) || (r.iz && !r.de && !f.dos && !z.dob && !f.L.length && AL_BORDE && q.some(x => x.dob)) ? 'd' : 'i'; z.x = z.lado === 'd' ? r.x + r.w - z.w : r.x + (r.iz && !z.dob ? Math.min(APARTE, r.w - z.w) : 0); // lo que no va al doblez se aparta de él, para que nadie lo corte doble
      const lado = { x: z.lado === 'd' ? r.x : z.x + z.w + G, y: r.y, w: z.lado === 'd' ? r.w - z.w - G : r.x + r.w - z.x - z.w - G, h: r.h }, abajo = { x: z.lado === 'd' ? z.x : r.x, y: r.y + z.h + G, w: z.lado === 'd' ? z.w : z.x + z.w - r.x, h: r.h - z.h - G };
      if (r.iz) (z.lado === 'd' && !r.de ? lado : abajo).iz = 1; if (r.de) (z.lado === 'd' ? abajo : lado).de = 1; if (lado.w > 20) f.libre.push(lado); if (abajo.h > 20) f.libre.push(abajo); f.L.push(z); return true;
    };
    const par = i >= 0 && q.splice(i, 1)[0]; pone(a); if (par && !pone(par)) q.unshift(par); for (let k = 0; k < q.length;) pone(q[k]) ? q.splice(k, 1) : k++;
    delete f.libre; f.y = y; y += f.h + G; fil.push(f);
  }
  fil.sort((a, b) => b.dos - a.dos || b.h - a.h); y = 0; for (const f of fil) { f.y = y; y += f.h + G; } return { fil, y };
}
// Puntos para trazar a mano: distancia desde la esquina superior izquierda de la caja de corte.
export function puntos(p, conMargen = true) {
  const src = conMargen ? p.corte : p.costura, b = caja(src), n = src.length, esq = new Set();
  for (let i = 0; i < n; i++) {
    const a = src[(i + n - 1) % n], q = src[i], c = src[(i + 1) % n];
    if (Math.abs(((Math.atan2(c[1] - q[1], c[0] - q[0]) - Math.atan2(q[1] - a[1], q[0] - a[0])) * 180 / Math.PI + 540) % 360 - 180) > 20) esq.add(i);
  }
  const E = [...esq], pts = [];
  E.forEach((i, k) => { const j = E[(k + 1) % E.length], t = j > i ? src.slice(i, j + 1) : [...src.slice(i), ...src.slice(0, j + 1)]; simplificar(t, 3).slice(0, -1).forEach((q, z) => pts.push({ x: q[0] - b.x0, y: q[1] - b.y0, esquina: !z })); });
  return { w: b.w, h: b.h, x0: b.x0, y0: b.y0, pts };
}

// ---- piezas rectangulares dibujadas ----
// Las chicas salen en las hojas de casa; las largas se cortan con regla para no gastar papel. En pliego y proyector van todas.
const EN_HOJA = ['vivo', 'tapeta', 'tapaBragueta', 'bolsaTrasera', 'bolsa', 'bolsaBaja', 'puno', 'punoCamisa', 'tiraAbertura'];
export const conRegla = q => !(EN_HOJA.includes(q.id) || (q.cruces && q.nota !== 'elastica' && q.w <= 720)); // una pretina con marcas vale el papel
const hiloDe = q => { const c = [q.w / 2, q.h / 2], h = hiloRect(q), l = h === 'sesgo' ? Math.min(q.w, q.h) * 0.36 : 0; return h === 'largo' ? [[q.w * 0.3, c[1]], [q.w * 0.7, c[1]]] : l ? [[c[0] - q.w * 0.35 - l, c[1] + l], [c[0] - q.w * 0.35 + l, c[1] - l]] : (x => [[x, q.h * 0.2], [x, q.h * 0.8]])(q.w > q.h ? q.w * 0.12 : c[0]); };
export function rectPieza(q, mc) {
  if (q.lista) mc = q.m || 0; /* ya trae su costura, aunque el molde vaya sin ella */ const m = Math.min(mc && (q.m ?? mc), q.h / (q.nota === 'bies' ? 3 : 4), q.w / 4), o = mc && !q.sinCoser ? { arriba: m, abajo: m, izq: m, der: m, ...q.orillas } : { arriba: 0, abajo: 0, izq: 0, der: 0 }, a = [o.izq, o.arriba], b = [q.w - o.der, o.arriba], c = [q.w - o.der, q.h - o.abajo], d = [o.izq, q.h - o.abajo];
  const p = pieza(q.id, [L([a, b], o.arriba, 'arriba'), L([b, c], o.der, 'orilla'), L([c, d], o.abajo, 'abajo'), L([d, a], o.izq, 'orilla')], { copias: q.copias, hilo: hiloDe(q), ...(q.w > q.h && hiloRect(q) !== 'largo' ? { centro: [q.w / 2, q.h / 2] } : {}) });
  p.m = m; if (q.sinCoser) p.sinCoser = true; if (q.lista) p.lista = true; p.piquetes = (q.cruces || (q.nota === 'elastica' ? [0, 0.25, 0.5, 0.75, 1].map(k => (q.w - 2 * m) * k) : [])).map(x => [m + x, m]); p.letras = (q.letras || []).map((t, i) => ({ q: [m + q.cruces[i], m], t })); if (q.puntas) p.letras.push(...q.puntas.map((t, i) => ({ q: [i ? q.w - o.der - 9 : m + 9, q.h - m - 13], t }))); if (q.doblada) p.marcas.push({ t: 'raya', p: q.doblada === 'alto' ? [[q.w / 2, 0], [q.w / 2, q.h]] : [[q.sinCoser ? 0 : m, q.h / 2], [q.w - (q.sinCoser ? 0 : m), q.h / 2]] }); return p;
}
// Regla de papel para marcar los paletones: se corre sobre la tela de uno en uno
function guiaPaletones({ vis, fondo, paso }) {
  const k = Math.max(1, Math.floor(236 / paso)), w = k * paso, h = 150, p = pieza('guiaPaletones', [L([[0, 0], [w, 0]], 0, 'arriba'), L([[w, 0], [w, h]], 0, 'orilla'), L([[w, h], [0, h]], 0, 'abajo'), L([[0, h], [0, 0]], 0, 'orilla')], { copias: 1, hilo: [[vis * 0.5, 42], [vis * 0.5, h - 14]] });
  for (let i = 1; i <= k; i++) { const d = i * paso, a = d - 2 * fondo; if (i < k) p.marcas.push({ t: 'doble', p: [[d, 0], [d, h]] }); p.marcas.push({ t: 'hasta', p: [[a, 0], [a, h]] }, { t: 'flecha', p: [[d - 3, h * 0.55], [a + 3, h * 0.55]] }); }
  p.letras = Array.from({ length: k }, (_, i) => [{ q: [i * paso + vis + 2 * fondo * 0.5, h * 0.55 - 17], t: 'palDoble' }, { q: [i * paso + vis + 2 * fondo * 0.5, h * 0.55], t: 'palHasta' }]).flat(); return p;
}
export const enPapel = (r, todas) => !r.piezas.length ? (r.pal ? [guiaPaletones(r.pal)] : []) : [...r.piezas, ...(r.pal ? [guiaPaletones(r.pal)] : []), ...r.rects.filter(q => todas ? q.id !== 'telaPaletones' : !conRegla(q)).map(q => rectPieza(q, r.mc ?? 10))];
