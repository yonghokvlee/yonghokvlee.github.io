// Trazos propios calculados a partir de las medidas. No se copió ningún molde publicado.
// Entradas en centímetros; piezas en milímetros. El ajuste sobre el cuerpo es una estimación hasta coser y probar.
import { curva, recta, arco, largo, inverso, resolver, contorno, lineaDeCorte, caja, simplificar } from './geom.js';

const interp = (xs, ys, x) => { if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[ys.length - 1]; };
const EST = [80, 100, 120, 140, 160];
const NINO = { pecho: [51, 57.5, 64, 72, 83], cintura: [50, 53, 56.5, 62, 69], cadera: [53, 59.5, 66.5, 75.5, 89], espalda: [22, 26, 30, 34.5, 38.5], cuello: [24.5, 26.5, 28.5, 31, 34], tiro: [15, 17.5, 20, 22.5, 26], pierna: [44, 58, 72, 85, 98], rodilla: [26, 34, 42, 49, 56], torso: [32, 40, 48, 56, 63], brazo: [27, 36, 44, 51.5, 58], talle: [22.5, 25.5, 29.5, 34, 40] };
const TALLAS = ['S', 'M', 'L', 'XL', 'XXL'];
const MUJER = { pecho: [86, 92, 98, 106, 114], cintura: [68, 74, 81, 90, 100], cadera: [92, 98, 104, 111, 119], espalda: [37, 38, 39.5, 41, 42.5], cuello: [34, 35, 36.5, 38, 40], tiro: [25.5, 26, 27, 28, 29], pierna: [93, 94, 95, 96, 97], rodilla: [54, 54, 55, 55, 56], torso: [59, 60, 62, 64, 66], brazo: [54, 55, 55, 56, 56] };
const HOMBRE = { pecho: [90, 96, 104, 112, 120], cintura: [76, 82, 90, 99, 108], cadera: [90, 95, 101, 108, 115], espalda: [42, 44, 46, 48, 50], cuello: [37, 38.5, 40.5, 42.5, 44.5], tiro: [25, 25.5, 26.5, 27.5, 28.5], pierna: [97, 98, 100, 101, 102], rodilla: [55, 56, 57, 58, 58], torso: [68, 70, 72, 74, 76], brazo: [57, 58, 59, 60, 61] };
export const TIPOS = ['nino', 'mujer', 'hombre'];
export { TALLAS };
// Medidas de partida: niños por estatura, adultos por talla.
export function cuerpo(tipo, v) {
  const r = {};
  if (tipo === 'nino') for (const k in NINO) r[k] = Math.round(interp(EST, NINO[k], v) * 2) / 2;
  else { const T = tipo === 'mujer' ? MUJER : HOMBRE, i = Math.max(0, TALLAS.indexOf(v)); for (const k in T) r[k] = T[k][i]; }
  return r;
}
export const RANGO = { pecho: [40, 160], cintura: [38, 160], cadera: [40, 170], espalda: [17, 62], cuello: [20, 56], tiro: [12, 42], largo: [12, 130], manga: [6, 75], talle: [15, 60] };

const mm = m => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, typeof v === 'number' ? v * 10 : v]));
const L = (p, m, n, espejo = false) => ({ p, m, n, espejo });
function pieza(id, lados, d) {
  const cos = contorno(lados), corte = lineaDeCorte(lados), b = caja(corte);
  return { id, lados, costura: cos, corte, caja: b, marcas: [], piquetes: [], copias: 2, doblez: false, ...d };
}
const rect = (id, w, h, copias, nota) => ({ id, w, h, copias, nota });
let MC = 10; // margen de costura en mm; lo fija crear()
export const COSTURAS = [0, 7, 10, 15];

// La holgura crece con el cuerpo: 8 cm fijos aprietan en tallas grandes.
const holgar = (base, k, x) => x < 700 ? base * 0.8 : Math.max(base, x * k);
const sisaDe = ctx => ctx.tipo === 'hombre' ? 14 : 0; // brazo más grueso para el mismo pecho

function cuerpoSuperior(m, { holgura, sisa, cuelloAbierto = 0, tejido, escoteMas = 15 }) {
  const q = (m.pecho + holgura) / 4, ad = m.pecho / 5 + 40 + sisa, hx = Math.min(m.espalda / 2 + (tejido ? 0 : 5), q - 12);
  const hacer = nw => {
    const fd = nw + 10, bd = 18, drop = (hx - nw) * 0.33;
    const escF = curva([0, fd], [nw * 0.62, fd], [nw, fd * 0.55], [nw, 0]);
    const escE = curva([0, bd], [nw * 0.7, bd], [nw, bd * 0.7], [nw, 0]);
    return { nw, fd, bd, drop, escF, escE };
  };
  let nw;
  if (tejido) { // la tira estirada (60 %) debe dejar pasar la cabeza
    const cabeza = interp([510, 640, 830, 1000], [485, 515, 550, 585], m.pecho), min = cabeza / (0.87 * 1.6) + 6;
    nw = Math.max(m.cuello / 6 + 20 + cuelloAbierto, resolver(x => { const h = hacer(x); return 2 * (largo(h.escF) + largo(h.escE)) - min; }, 25, 140));
  }
  else nw = resolver(x => { const h = hacer(x); return largo(h.escF) + largo(h.escE) - (m.cuello + escoteMas) / 2; }, 25, 140);
  const h = hacer(nw), S = [hx, h.drop], U = [q, ad], v = ad - h.drop, g = q - hx;
  const sisaC = k => curva(S, [hx - k, h.drop + v * 0.55], [hx - k + g * 0.12, ad], U);
  return { ...h, q, ad, hx, S, U, sisaF: sisaC(14), sisaE: sisaC(6) };
}
function manga(c, m, { alto, embebido, larga, puno, ruedo }) {
  const total = largo(c.sisaF) + largo(c.sisaE) + embebido, ch = total * alto;
  const cab = w => curva([0, 0], [w * 0.42, 0], [w * 0.52, ch], [w, ch]);
  const w = resolver(x => largo(cab(x)) - total / 2, 30, 500);
  const lar = Math.max(m.manga, ch + 25), wb = Math.min(w, larga ? puno : w - Math.min(15, (lar - ch) * 0.12));
  return pieza('manga', [
    L(cab(w), MC, 'sisa'), L(recta([w, ch], [wb, lar]), MC, 'lado'), L(recta([wb, lar], [0, lar]), ruedo, 'ruedo', true), L(recta([0, lar], [0, 0]), 0, 'doblez'),
  ], { copias: 2, doblez: true, hilo: [[w * 0.45, ch + 5], [w * 0.45, lar - 8]], piquetes: [[0, 0]], ancho: w * 2, cabeza: total });
}

export const PRENDAS = {
  faldaElastico: {
    nivel: 1, tipos: ['nino', 'mujer'], medidas: ['cintura', 'cadera', 'largo'], largoDe: 'rodilla', opciones: { vuelo: ['poco', 'normal', 'mucho'] },
    crear(m, o) {
      const k = { poco: 1.25, normal: 1.5, mucho: 1.8 }[o.vuelo || 'normal'], w = m.cadera * k / 2 + 2 * MC, h = m.largo + 35 + 30;
      return { piezas: [], rects: [rect('panelFalda', w, h, 2, 'jareta')], extra: [{ t: 'elastico', v: m.cintura * 0.93 }] };
    },
  },
  gabacha: {
    nivel: 1, tipos: ['nino', 'mujer', 'hombre'], medidas: ['pecho', 'largo'], largoDe: 'torso', largoK: 1.35, opciones: {},
    crear(m) {
      const t = m.pecho * 0.14, w = m.pecho * 0.4, bh = m.pecho * 0.3, l = Math.max(m.largo, bh + 150), sx = m.pecho * 0.11, bo = Math.min(150, m.pecho * 0.17);
      const p = pieza('delantal', [
        L(recta([0, 0], [t, 0]), 30, 'arriba', true), L(curva([t, 0], [t + 4, bh * 0.6], [t + (w - t) * 0.35, bh], [w, bh]), MC, 'sisa'),
        L(recta([w, bh], [w, l]), 20, 'orilla', true), L(recta([w, l], [0, l]), 30, 'ruedo', true), L(recta([0, l], [0, 0]), 0, 'doblez'),
      ], { copias: 1, doblez: true, hilo: [[w * 0.3, bh + 20], [w * 0.3, l - 20]] });
      p.marcas.push({ t: 'bolsa', p: [[0, bh + 40], [bo * 0.9, bh + 40], [bo * 0.9, bh + 40 + bo], [0, bh + 40 + bo]] });
      return { piezas: [p], rects: [rect('bolsa', bo * 1.8 + 2 * MC, bo + 30 + MC, 1), rect('tiraCuello', m.pecho * 0.75 + 20, 50, 1), rect('tiraCintura', m.pecho * 0.75 + 20, 50, 2)], extra: [], _sx: sx };
    },
  },
  pantalon: {
    nivel: 2, tipos: ['nino', 'mujer', 'hombre'], medidas: ['cintura', 'cadera', 'tiro', 'largo'], largoDe: 'pierna', opciones: { corte: ['largo', 'corto'], ancho: ['normal', 'flojo'] },
    crear(m, o, ctx) {
      const e = o.ancho === 'flojo' ? holgar(160, 0.16, m.cadera) : holgar(100, 0.1, m.cadera);
      const nino = ctx.tipo === 'nino', panal = nino && ctx.v <= 92 ? 20 : 0;
      const base = Math.max(m.cadera, m.cintura), H = base + e, D = m.tiro * 1.06 + 15 + panal, Fq = H / 4 - 10, Bq = H / 4 + 10, cf = m.cadera * 0.066, cb = m.cadera * 0.124, sube = m.cadera * 0.034; // el tiro completo, de cintura a cintura, debe pasar unos 2 cm del cuerpo
      const l = Math.max(m.largo, D + 50), corto = l < D + (nino ? 170 : 300);
      const ruedoT = corto ? (Fq + cf + Bq + cb) * 0.94 : Math.max(m.cadera * (o.ancho === 'flojo' ? 0.5 : 0.42), nino ? 240 : 340);
      const hF = ruedoT / 2 - 10, hB = ruedoT / 2 + 10, prof = l - D;
      // x=0 es el costado. El mismo costado en las dos piezas, para que midan igual.
      const t = Math.max(0, Math.min(corto ? 8 : 45, ((Fq + cf - hF) / 2 + (Bq + cb - hB) / 2) / 2));
      const costado = curva([0, D], [0, D + prof * 0.35], [t, D + prof * 0.55], [t, l], 16);
      const entre = (a, b) => curva(a, [b[0] + (a[0] - b[0]) * 0.42, a[1] + (b[1] - a[1]) * 0.3], [b[0] + (a[0] - b[0]) * 0.1, a[1] + (b[1] - a[1]) * 0.6], b);
      const hacer = (q, c, h, inc, sube, baja, id) => {
        const A = [0, 0], W = [q - inc, -sube], K = [q, D * 0.62], P = [q + c, D + baja], hem = [t + h, l], fin = [t, l];
        const tiroC = [W, ...curva(K, [q + (K[0] - W[0]) * 0.25, D * 0.62 + (D + baja - D * 0.62) * 0.62], [q + c * 0.35, D + baja], P)];
        const ent = entre(P, hem);
        return { id, tiroC, ent, lados: [
          L(recta(A, W), 35, 'cintura', true), L(tiroC, MC, 'tiro'), L(ent, MC, 'entrepierna'), L(recta(hem, fin), 25, 'ruedo', true), L([...inverso(costado), A], MC, 'costado'),
        ], q };
      };
      const F = hacer(Fq, cf, hF, 8, 0, 0, 'delantero');
      // La entrepierna trasera se iguala a la delantera bajando la punta del tiro.
      const baja = resolver(b => largo(hacer(Bq, cb, hB, 22, sube, b, 'x').ent) - largo(F.ent), -30, 60);
      const B = hacer(Bq, cb, hB, 22, sube, baja, 'trasero');
      const fin = x => pieza(x.id, x.lados, { copias: 2, hilo: [[x.q * 0.5, D * 0.75], [x.q * 0.5, l - 20]], piquetes: [x.tiroC[1]] });
      return { piezas: [fin(F), fin(B)], rects: [], extra: [{ t: 'elastico', v: m.cintura * 0.93 }], corto, abreCintura: 2 * (Fq - 8 + Bq - 22) };
    },
  },
  playera: {
    nivel: 2, tipos: ['nino', 'mujer', 'hombre'], medidas: ['pecho', 'espalda', 'cuello', 'largo', 'manga'], largoDe: 'torso', tejido: true, opciones: { ajuste: ['ajustada', 'normal', 'floja'], mangas: ['corta', 'larga'] },
    crear(m, o, ctx) {
      const e = holgar(...{ ajustada: [20, 0.02], normal: [80, 0.085], floja: [160, 0.16] }[o.ajuste || 'normal'], m.pecho);
      const c = cuerpoSuperior(m, { holgura: e, sisa: (o.ajuste === 'floja' ? 12 : 0) + sisaDe(ctx), tejido: true }), l = Math.max(m.largo, c.ad + 60);
      const cu = (id, esc, sisa, bajo) => pieza(id, [
        L(esc, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(sisa, MC, 'sisa'), L(recta(c.U, [c.q, l]), MC, 'costado'), L(recta([c.q, l], [0, l]), 25, 'ruedo', true), L(recta([0, l], [0, bajo]), 0, 'doblez'),
      ], { copias: 1, doblez: true, hilo: [[c.q * 0.5, c.ad], [c.q * 0.5, l - 25]] });
      const esc = 2 * (largo(c.escF) + largo(c.escE));
      return { piezas: [cu('delantero', c.escF, c.sisaF, c.fd), cu('trasero', c.escE, c.sisaE, c.bd), manga(c, m, { alto: 0.25, embebido: 0, larga: o.mangas === 'larga', puno: Math.max(m.pecho * 0.1, 65), ruedo: 25 })], rects: [rect('cuelloTira', esc * 0.87 + 2 * MC, 50, 1, 'elastica')], extra: [], escote: esc, espaldaAncha: m.espalda / 2 > c.q };
    },
  },
  vestidoSuelto: {
    nivel: 2, tipos: ['mujer', 'nino'], medidas: ['pecho', 'cadera', 'espalda', 'cuello', 'largo', 'manga'], largoDe: 'torso', largoK: 1.5, tejido: true, opciones: { mangas: ['corta', 'larga'], vuelo: ['poco', 'normal', 'mucho'] },
    crear(m, o) {
      const c = cuerpoSuperior(m, { holgura: holgar(80, 0.085, m.pecho), sisa: 0, tejido: true }), l = Math.max(m.largo, c.ad + 200);
      // el costado se abre en recta desde la sisa; a la altura de la cadera debe sobrar tela
      const yc = Math.min(l - 40, c.ad + (l - c.ad) * 0.5), ab = Math.max({ poco: 25, normal: 60, mucho: 110 }[o.vuelo || 'normal'], ((m.cadera + 60) / 4 - c.q) * (l - c.ad) / (yc - c.ad)), xb = c.q + ab, sube = ab * 0.12;
      const bajo = curva([xb, l - sube], [xb * 0.75, l - sube * 0.3], [xb * 0.4, l], [0, l]);
      const cu = (id, esc, sisa, y0) => pieza(id, [
        L(esc, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(sisa, MC, 'sisa'), L(recta(c.U, [xb, l - sube]), MC, 'costado'), L(bajo, 20, 'ruedo'), L(recta([0, l], [0, y0]), 0, 'doblez'),
      ], { copias: 1, doblez: true, hilo: [[c.q * 0.5, c.ad], [c.q * 0.5, l - 40]] });
      const esc = 2 * (largo(c.escF) + largo(c.escE));
      return { piezas: [cu('delantero', c.escF, c.sisaF, c.fd), cu('trasero', c.escE, c.sisaE, c.bd), manga(c, m, { alto: 0.25, embebido: 0, larga: o.mangas === 'larga', puno: Math.max(m.pecho * 0.1, 65), ruedo: 25 })], rects: [rect('cuelloTira', esc * 0.87 + 2 * MC, 50, 1, 'elastica')], extra: [], escote: esc, enCadera: 4 * (c.q + ab * (yc - c.ad) / (l - c.ad)), espaldaAncha: m.espalda / 2 > c.q };
    },
  },
  camisa: {
    nivel: 3, tipos: ['nino', 'mujer', 'hombre'], medidas: ['pecho', 'espalda', 'cuello', 'largo', 'manga'], largoDe: 'torso', opciones: { mangas: ['corta', 'larga'] },
    crear(m, o, ctx, bata = false) {
      const e = (m.pecho < 700 ? 120 : holgar(160, 0.155, m.pecho)) + (bata ? 40 : 0);
      const c = cuerpoSuperior(m, { holgura: e, sisa: (bata ? 25 : 15) + sisaDe(ctx), escoteMas: bata ? 30 : 15 }), l = Math.max(m.largo, c.ad + 60), X = 15;
      const del = pieza('delantero', [
        L([[-X, c.fd], ...c.escF], MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(c.sisaF, MC, 'sisa'), L(recta(c.U, [c.q, l]), MC, 'costado'), L(recta([c.q, l], [-X, l]), 25, 'ruedo', true), L(recta([-X, l], [-X, c.fd]), 40, 'vista', true),
      ], { copias: 2, hilo: [[c.q * 0.35, c.ad], [c.q * 0.35, l - 25]] });
      const n = Math.max(5, Math.round((l - c.fd) / (bata ? 150 : 85))), y0 = c.fd + 12, y1 = l - Math.max(60, l * (bata ? 0.24 : 0.12));
      for (let i = 0; i < n; i++) del.marcas.push({ t: 'boton', p: [[0, y0 + (y1 - y0) * i / (n - 1)]] });
      del.marcas.push({ t: 'centro', p: [[0, c.fd], [0, l]] });
      const bw = m.pecho < 700 ? m.pecho * 0.14 : m.pecho * 0.118, bh = bw * 1.12, bx = Math.max(c.hx * 0.32, 18), by = c.ad - bh * 0.25;
      del.marcas.push({ t: 'bolsa', p: [[bx, by], [bx + bw, by], [bx + bw, by + bh * 0.85], [bx + bw / 2, by + bh], [bx, by + bh * 0.85]] });
      const tra = pieza('trasero', [
        L(c.escE, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(c.sisaE, MC, 'sisa'), L(recta(c.U, [c.q, l]), MC, 'costado'), L(recta([c.q, l], [0, l]), 25, 'ruedo', true), L(recta([0, l], [0, c.bd]), 0, 'doblez'),
      ], { copias: 1, doblez: true, hilo: [[c.q * 0.5, c.ad], [c.q * 0.5, l - 25]] });
      const N = largo(c.escF) + largo(c.escE), H = m.pecho < 700 ? 58 : 70, sub = 10;
      const pie = w => curva([0, H], [w * 0.4, H], [w * 0.75, H - sub * 0.4], [w, H - sub]);
      const w = resolver(x => largo(pie(x)) - N, N * 0.7, N * 1.1);
      const cue = pieza('cuello', [
        L(inverso(pie(w)), MC, 'pie'), L(recta([0, H], [0, 0]), 0, 'doblez'), L(recta([0, 0], [w + 14, -6]), MC, 'orilla'), L(recta([w + 14, -6], [w, H - sub]), MC, 'punta'),
      ], { copias: 2, doblez: true, hilo: [[w * 0.3, H * 0.5], [w * 0.75, H * 0.5]], piquetes: [pie(w).reduce((a, q, i, P) => Math.abs(largo(P.slice(0, i + 1)) - largo(c.escE)) < Math.abs(a.d) ? { q, d: largo(P.slice(0, i + 1)) - largo(c.escE) } : a, { d: 1e9 }).q] });
      const bol = pieza('bolsa', [
        L(recta([0, 0], [bw, 0]), 25, 'arriba', true), L([[bw, 0], [bw, bh * 0.85], [bw / 2, bh], [0, bh * 0.85], [0, 0]], MC, 'orilla'),
      ], { copias: 1, hilo: [[bw / 2, bh * 0.2], [bw / 2, bh * 0.75]] });
      return { piezas: [del, tra, manga(c, m, { alto: 0.26, embebido: 10, larga: o.mangas === 'larga', puno: Math.max(m.pecho * 0.12, 85), ruedo: 25 }), cue, bol], rects: [], extra: [{ t: 'botones', v: n }], escote: 2 * N, cuelloPieza: 2 * largo(pie(w)), espaldaAncha: m.espalda / 2 > c.q - 12 };
    },
  },
  bata: {
    nivel: 3, tipos: ['mujer', 'hombre', 'nino'], medidas: ['pecho', 'espalda', 'cuello', 'largo', 'manga'], largoDe: 'torso', largoK: 1.5, opciones: { mangas: ['larga', 'corta'] },
    crear(m, o, ctx) {
      const r = PRENDAS.camisa.crear(m, o, ctx, true), b = Math.max(130, m.pecho * 0.17);
      r.rects.push(rect('bolsaBaja', b + 2 * MC, b * 1.1 + 30 + MC, 2)); return r;
    },
  },
  vestido: {
    nivel: 2, tipos: ['nino'], medidas: ['pecho', 'cintura', 'espalda', 'cuello', 'talle', 'largo'], largoDe: 'rodilla', opciones: { mangas: ['sin', 'corta'] },
    crear(m, o) {
      const con = o.mangas === 'corta', c = cuerpoSuperior(m, { holgura: 60, sisa: con ? 10 : -5, escoteMas: 45 }), l = Math.max(m.talle, c.ad + 30);
      const wq = Math.min(c.q, Math.max(m.cintura + 50, m.pecho * 0.9) / 4), lad = recta(c.U, [wq, l - 4]);
      const cu = (id, esc, sisa, bajo, atras) => pieza(id, [
        L(esc, MC, 'escote'), L(recta([c.nw, 0], c.S), MC, 'hombro'), L(sisa, MC, 'sisa'), L(lad, MC, 'costado'), L(curva([wq, l - 4], [wq * 0.7, l - 1], [wq * 0.35, l], [0, l]), MC, 'cintura'), L(recta([0, l], [0, bajo]), atras ? 20 : 0, atras ? 'cierre' : 'doblez'),
      ], { copias: atras ? 2 : 1, doblez: !atras, hilo: [[wq * 0.5, c.ad * 0.75], [wq * 0.5, l - 15]] });
      const F = cu('delantero', c.escF, c.sisaF, c.fd, false), B = cu('trasero', c.escE, c.sisaE, c.bd, true), cin = 4 * largo(F.lados[4].p), piezas = [F, B];
      if (con) { const mg = cuerpo('nino', 80 + Math.max(0, (m.pecho / 10 - 51)) * 2.9).brazo * 3 + 20; piezas.push(manga(c, { manga: mg }, { alto: 0.26, embebido: 10, larga: false, puno: 0, ruedo: 20 })); }
      const orilla = con ? [] : [rect('bies', largo(c.sisaF) + largo(c.sisaE) + 20, 35, 2, 'bies')];
      return { piezas, rects: [rect('panelFalda', cin * 1.7 / 2 + 2 * MC, m.largo + MC + 30, 2), rect('biesEscote', 2 * (largo(c.escF) + largo(c.escE)) + 40, 35, 1, 'bies'), ...orilla], extra: [{ t: 'cierre', v: Math.round((l + 80) / 50) * 50 }], cinturaTotal: cin, espaldaAncha: m.espalda / 2 > c.q - 12 };
    },
  },
  paletones: {
    nivel: 2, tipos: ['nino', 'mujer'], medidas: ['cintura', 'cadera', 'largo'], largoDe: 'rodilla', opciones: { paleton: ['3', '4', '5'] },
    crear(m, o) {
      const F = Math.max(m.cadera, m.cintura) + 40, cin = m.cintura + 20, n = Math.max(8, Math.round(F / (Number(o.paleton || 4) * 10)));
      const vis = F / n, visC = cin / n, fondo = vis, paso = vis + 2 * fondo;
      return { piezas: [], rects: [rect('telaPaletones', n * paso + 2 * MC, m.largo - 30 + MC + 40, 1, 'unir'), rect('pretina', cin + 30 + 2 * MC, 80, 1)], extra: [{ t: 'cierre', v: 180 }], pal: { n, vis, visC, fondo, paso, cin, F } };
    },
  },
  faldaRecta: {
    nivel: 3, tipos: ['nino', 'mujer'], medidas: ['cintura', 'cadera', 'largo'], largoDe: 'rodilla', opciones: {},
    crear(m, o, ctx) {
      const nino = ctx.tipo === 'nino', q = (Math.max(m.cadera, m.cintura) + 40) / 4, wq = (m.cintura + 20) / 4, hh = nino ? m.largo * 0.32 : 195, l = Math.max(m.largo, hh + 60);
      const dif = q - wq, hacer = (id, frac, prof, atras, sube = 10) => {
        let pinza = Math.min(atras ? 42 : 28, dif * frac); if (pinza < 9) pinza = 0;
        const ln = x => curva([0, 0], [x * 0.4, 0], [x * 0.75, -sube * 0.6], [x, -sube]);
        const x = resolver(v => largo(ln(v)) - pinza - wq, wq * 0.8, q + 60), W = ln(x);
        const cost = [...curva([x, -sube], [x + (q - x) * 0.55, hh * 0.3], [q, hh * 0.62], [q, hh]), [q, l]];
        const p = pieza(id, [
          L(W, MC, 'cintura'), L(cost, MC, 'costado'), L(recta([q, l], [0, l]), 40, 'ruedo', true), L(recta([0, l], [0, 0]), atras ? 20 : 0, atras ? 'cierre' : 'doblez'),
        ], { copias: atras ? 2 : 1, doblez: !atras, hilo: [[q * 0.5, hh], [q * 0.5, l - 20]], cinturaNeta: largo(W) - pinza });
        if (pinza) { const cx = x * 0.48, y = W.reduce((a, b) => Math.abs(b[0] - cx) < Math.abs(a[0] - cx) ? b : a)[1]; p.marcas.push({ t: 'pinza', p: [[cx - pinza / 2, y], [cx, y + prof], [cx + pinza / 2, y]], v: pinza }); }
        return p;
      };
      const F = hacer('delantero', 0.36, nino ? 60 : 90, false), at = y => hacer('trasero', 0.56, nino ? 85 : 130, true, y);
      // El costado de atrás se iguala al de adelante
      const cos = p => largo(p.lados[1].p), B = at(resolver(y => cos(at(y)) - cos(F), 0, 30));
      return { piezas: [F, B], rects: [rect('pretina', m.cintura + 20 + 30 + 2 * MC, 80, 1)], extra: [{ t: 'cierre', v: nino ? 150 : 180 }, ...(!nino && l > 500 ? [{ t: 'abertura', v: Math.min(220, l * 0.3) }] : [])] };
    },
  },
  circular: {
    nivel: 2, tipos: ['nino', 'mujer'], medidas: ['cintura', 'cadera', 'largo'], largoDe: 'rodilla', opciones: { vuelo: ['media', 'entera'] },
    crear(m, o) {
      const ent = o.vuelo === 'entera', base = Math.max(m.cadera, m.cintura) + 30, r = base / (Math.PI * (ent ? 2 : 1)), a = ent ? Math.PI / 2 : Math.PI / 4;
      // Cuarto de falda (media pieza sobre el doblez), dos copias. Se abre a la cadera y lleva elástico.
      const A = Math.PI / 2 - a, i0 = arco(0, 0, r, Math.PI / 2, A), e0 = arco(0, 0, r + m.largo, A, Math.PI / 2, 60);
      const p = pieza('panelCircular', [L(i0, MC, 'cintura'), L(recta(i0[i0.length - 1], e0[0]), MC, 'costado'), L(e0, 15, 'ruedo'), L(recta(e0[e0.length - 1], i0[0]), 0, 'doblez')], { copias: 2, doblez: true, hilo: [[r * 0.25, r + m.largo * 0.25], [r * 0.25, r + m.largo * 0.85]] });
      return { piezas: [p], rects: [rect('pretinaElastico', base + 2 * MC, 80, 1)], extra: [{ t: 'elastico', v: m.cintura * 0.93 }], radio: r, base };
    },
  },
};
export const ORDEN = ['paletones', 'camisa', 'faldaElastico', 'gabacha', 'pantalon', 'vestido', 'vestidoSuelto', 'playera', 'circular', 'faldaRecta', 'bata'];

export function medidasIniciales(prenda, tipo, v, op = {}) {
  const P = PRENDAS[prenda], c = cuerpo(tipo, v), r = {};
  for (const k of P.medidas) {
    if (k === 'largo') r.largo = prenda === 'pantalon' && op.corte === 'corto' ? Math.round((c.tiro + (c.pierna - c.tiro) * (tipo === 'nino' ? 0.3 : 0.33))) : Math.round(c[P.largoDe] * (P.largoK || 1));
    else if (k === 'manga') r.manga = op.mangas === 'larga' ? c.brazo : Math.round((c.brazo * 0.3 + (tipo === 'nino' ? 2 : 4)) * 2) / 2;
    else r[k] = c[k];
  }
  return r;
}
// Avisos cuando las medidas no cuadran entre sí (error al medir o al teclear).
export function avisos(prenda, m, r) {
  const a = [];
  for (const k in m) { const R = RANGO[k]; if (R && (m[k] < R[0] || m[k] > R[1])) a.push({ k, t: 'rango' }); }
  if (m.cintura && m.cadera && m.cintura > m.cadera * 1.12) a.push({ k: 'cintura', t: 'cinturaMayor' });
  if (m.cintura && m.cadera && m.cintura < m.cadera * 0.55) a.push({ k: 'cintura', t: 'cinturaChica' });
  if (r?.espaldaAncha || (m.espalda && m.pecho && m.espalda > m.pecho * 0.56)) a.push({ k: 'espalda', t: 'espaldaAncha' });
  if (m.espalda && m.pecho && m.espalda < m.pecho * 0.28) a.push({ k: 'espalda', t: 'espaldaChica' });
  if (m.cuello && m.pecho && (m.cuello > m.pecho * 0.6 || m.cuello < m.pecho * 0.26)) a.push({ k: 'cuello', t: 'cuelloRaro' });
  if (m.tiro && m.cadera && (m.tiro > m.cadera * 0.42 || m.tiro < m.cadera * 0.17)) a.push({ k: 'tiro', t: 'tiroRaro' });
  return a;
}
export function crear(prenda, m, o = {}, ctx = { tipo: 'nino', v: 110 }, costura = 10) { MC = costura; return { ...PRENDAS[prenda].crear(mm(m), o, ctx), mc: costura }; }

// Tela necesaria (estimación): acomoda cajas sobre la tela doblada a lo largo.
export function tela(r, ancho = 1500) {
  const medio = ancho / 2, it = []; let cabe = true;
  for (const p of r.piezas) { const veces = p.doblez ? p.copias : Math.ceil(p.copias / 2); for (let i = 0; i < veces; i++) it.push([p.caja.w, p.caja.h]); if (p.caja.w > medio) cabe = false; }
  for (const q of r.rects) for (let i = 0; i < q.copias; i++) {
    if (q.id === 'telaPaletones') { let w = q.w; const n = Math.ceil(w / (ancho - 20)); for (let k = 0; k < n; k++) it.push([medio, q.h]); }
    else if (q.h <= 90) it.push([Math.min(medio, q.w / 2), q.h * Math.ceil(q.w / ancho)]);
    else if (q.w / 2 <= medio) it.push([q.w / 2, q.h]); else cabe = false;
  }
  it.sort((a, b) => b[1] - a[1]); const fil = [];
  for (const [w, h] of it) { const f = fil.find(f => f.x + w + 5 <= medio); if (f) f.x += w + 5; else fil.push({ x: w + 5, h }); }
  return { largo: Math.ceil(fil.reduce((s, f) => s + f.h + 5, 0) * 1.05 / 50) * 50, cabe };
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
