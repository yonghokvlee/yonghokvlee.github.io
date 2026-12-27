// Cuentas de materiales. Sin pantalla y sin idioma: solo números.
// De dónde sale cada valor: fuentes.js. Aquí no se decide nada estructural: medidas y hierro los pone la persona.

import { calcularCuarto, NUEVO_CUARTO } from './cuarto.js';

export const SACO_KG = 42.5, PIE3_L = 28.3, CUBETA_L = 18.9, QUINTAL_KG = 45.36, VARILLA_M = 6;

// Paño de 40 × 20 cm con la junta de 1 cm incluida
export const MODULO = { largo: 0.40, alto: 0.20 };
export const BLOCKS = {
  b14: { ancho: 0.14, medida: '14 × 19 × 39' },
  b19: { ancho: 0.19, medida: '19 × 19 × 39' },
  b9: { ancho: 0.09, medida: '9 × 19 × 39' },
};

// Las cuentas van por saco de 42.5 kg; al final se pasan al saco que se vende en cada país.
let saco = SACO_KG;
export const SACOS = [25, 42.5, 50], ponerSaco = kg => { saco = SACOS.includes(kg) ? kg : SACO_KG; };

// Rendimiento de una mezcla por saco: sólidos del cemento + agua + sólidos de arena y piedrín.
// El factor 0.572 sale de despejarlo en el 1:2:2 publicado (9.8 sacos, 0.55 m³, 0.55 m³, 227 L por m³).
const concreto = (a, p, agua) => {
  const sacos = 1000 / (SACO_KG / 3 + agua + 0.572 * PIE3_L * (a + p));
  return { partes: [1, a, p], sacos, arena: sacos * PIE3_L * a / 1000, piedrin: sacos * PIE3_L * p / 1000, agua, estimado: true };
};
export const MEZCLAS = {
  c122: { partes: [1, 2, 2], sacos: 9.8, arena: 0.55, piedrin: 0.55, agua: 227 / 9.8 },
  c123: concreto(2, 3, 24),
  c133: concreto(3, 3, 26),
  m13: { partes: [1, 3], sacos: 454 / SACO_KG, arena: 1.09 },
  m14: { partes: [1, 4], sacos: 364 / SACO_KG, arena: 1.165 },
  m15: { partes: [1, 5], sacos: 302 / SACO_KG, arena: 1.208 },
};

export const HIERRO = { v2: 0.249, v3: 0.560, v4: 0.994, v5: 1.552, v6: 2.235 }; // kg por metro
export const MERMA = { block: 5, concreto: 5, repello: 10, hierro: 7, ceramica: 10, techo: 5 };

// Lámina: ancho útil, tornillos por costanera y lámina, y largos de fábrica en pies
export const PIE = 0.3048, TRASLAPE = 0.20, PIES = [6, 7, 8, 9, 10, 12, 14, 16];
export const LAMINAS = { ond: { util: 0.70, tornillos: 5 }, aca: { util: 0.76, tornillos: 4 } };
// Con qué largos se cubre la caída sobrando lo menos posible
// La lista dice 12 pies = 3.66 m: esos milímetros de más no piden una lámina más larga
export function laminas(caida) {
  for (let n = 1; ; n++) {
    const pies = (caida + (n - 1) * TRASLAPE) / PIE; if (pies > 16 * n + 0.02) continue;
    if (n === 1) return [PIES.find(p => p >= pies - 0.02)];
    let mejor = null;
    for (const a of PIES) for (const b of PIES) { const s = a + b * (n - 1); if (s >= pies - 0.02 && (!mejor || s < mejor.s || (s === mejor.s && a === b))) mejor = { s, r: [...Array(n - 1).fill(b), a] }; }
    return mejor.r;
  }
}

const techo = (x, paso = 1) => Math.ceil(x / paso - 1e-6) * paso;

// Coloca la pared block por block, trabada a media pieza. x, y en metros desde abajo a la izquierda.
export function colocar(largo, alto, vanos = []) {
  const piezas = [], hiladas = Math.ceil(alto / MODULO.alto - 1e-6);
  for (let h = 0; h < hiladas; h++) {
    const y = h * MODULO.alto, y2 = Math.min(alto, y + MODULO.alto), medio = (y + y2) / 2;
    let tramos = [[0, largo]];
    for (const v of vanos) if (medio > v.y && medio < v.y + v.alto) {
      tramos = tramos.flatMap(([a, b]) => [[a, Math.min(b, v.x)], [Math.max(a, v.x + v.ancho), b]].filter(([p, q]) => q - p > 0.015));
    }
    for (const [a, b] of tramos) {
      const corrida = h % 2 ? MODULO.largo / 2 : 0;
      for (let x = Math.floor((a - corrida) / MODULO.largo + 1e-6) * MODULO.largo + corrida; x < b - 0.015; x += MODULO.largo) {
        const i = Math.max(a, x), f = Math.min(b, x + MODULO.largo);
        if (f - i > 0.015) piezas.push({ x: i, y, w: f - i, h: y2 - y, hilada: h });
      }
    }
  }
  return piezas;
}

// Cuántos blocks salen de esas piezas, aprovechando los pedazos cortados.
export function contar(piezas) {
  let enteros = 0, medios = 0; const cortes = [];
  for (const p of piezas) {
    const f = p.w / MODULO.largo;
    if (f > 0.985) enteros++; else if (Math.abs(f - 0.5) < 0.03) medios++; else cortes.push(f);
  }
  const sobras = [];
  let deCortes = 0;
  for (const f of cortes.sort((a, b) => b - a)) {
    const i = sobras.findIndex(s => s >= f);
    if (i >= 0) sobras[i] -= f; else { deCortes++; sobras.push(1 - f); }
  }
  return { enteros, medios, cortes: cortes.length, deCortes };
}

const sumar = (o, id, n) => { if (n > 0) o[id] = (o[id] || 0) + n; };
const mezclar = (o, mezcla, m3) => {
  const z = MEZCLAS[mezcla];
  sumar(o, 'cemento', z.sacos * m3 * SACO_KG / saco); sumar(o, 'arena', z.arena * m3); sumar(o, 'piedrin', (z.piedrin || 0) * m3);
};

// Junta de 1 cm y lo que se cae o entra en los huecos; con el margen del block son unos 12 litros por m² de pared de 14
const SABIETA = 0.0115;
export const MODULOM2 = 12.5; // blocks por m² de pared, con junta de 1 cm
export function calcular(t) {
  if (t.tipo === 'cuarto') return calcularCuarto(t);
  const m = {}, d = {}, extra = k => 1 + (t.merma ?? MERMA[k]) / 100;
  if (t.tipo === 'pared') {
    const b = BLOCKS[t.block], piezas = colocar(t.largo, t.alto, t.vanos), c = contar(piezas);
    d.area = piezas.reduce((s, p) => s + p.w * p.h, 0);
    d.hiladas = Math.ceil(t.alto / MODULO.alto - 1e-6);
    d.cortado = Math.abs(t.alto / MODULO.alto - Math.round(t.alto / MODULO.alto)) > 0.01;
    d.neto = c.enteros + c.deCortes + Math.ceil(c.medios / 2); d.medios = c.medios;
    if (t.medios && c.medios) {
      sumar(m, t.block, (c.enteros + c.deCortes) * extra('block')); sumar(m, t.block + 'm', c.medios * extra('block'));
    } else sumar(m, t.block, (c.enteros + c.deCortes + c.medios / 2) * extra('block'));
    // Sabieta a todo el ancho del block, en la cama y en una cabeza
    d.sabieta = d.area / (MODULO.largo * MODULO.alto) * b.ancho * SABIETA * (MODULO.largo + 0.19);
    // Hiladas entre el cimiento y el piso: van completas, sin puertas
    const bajo = (t.bajo || 0) * t.largo / MODULO.largo; sumar(m, t.block, bajo * extra('block')); d.sabieta += bajo * b.ancho * SABIETA * (MODULO.largo + 0.19);
    mezclar(m, t.mezcla, d.sabieta * extra('block'));
  } else if (t.tipo === 'piso') {
    d.area = t.largo * t.ancho; d.volumen = d.area * t.grueso / 100;
    mezclar(m, t.mezcla, d.volumen * extra('concreto'));
    if (t.varilla && t.cada) {
      const a = Math.ceil(t.ancho * 100 / t.cada - 1e-6) + 1, b = Math.ceil(t.largo * 100 / t.cada - 1e-6) + 1;
      barras(m, t.varilla, a, t.largo, false, t.traslape); barras(m, t.varilla, b, t.ancho, false, t.traslape);
    }
  } else if (t.tipo === 'columna') {
    d.volumen = t.a * t.b / 1e4 * t.largo * t.piezas;
    mezclar(m, t.mezcla, d.volumen * extra('concreto'));
    if (t.varilla && t.varillas && (t.que || 'columna') === 'columna') { const l = t.largo + (t.traslape || 0) / 100, k = Math.floor(VARILLA_M / l + 1e-6); if (k) d.sobra = { id: t.varilla, m: VARILLA_M - k * l, n: Math.floor(t.varillas * t.piezas / k) }; }
    if (t.varilla && t.varillas) barras(m, t.varilla, t.varillas * t.piezas, t.largo + ((t.que || 'columna') === 'columna' ? (t.traslape || 0) / 100 : 0), (t.que || 'columna') !== 'columna', t.traslape);
    if (t.estribo && t.cada) {
      d.estribos = (Math.ceil(t.largo * 100 / t.cada - 1e-6) + 1) * t.piezas;
      // Eslabón recto de cimiento: de lado a lado menos el recubrimiento. Estribo cerrado: la vuelta completa
      d.estriboM = t.que === 'cimiento' && t.forma !== 'cerrado' ? Math.max(0.1, (t.a - 5) / 100) : Math.max(0.2, (2 * (t.a + t.b) - 8 * 2.5 + 15) / 100); // 2.5 cm de recubrimiento y dos ganchos de 7.5 cm
      const porVarilla = Math.floor(VARILLA_M / d.estriboM);
      hierro(m, t.estribo, (porVarilla ? d.estribos / porVarilla : d.estribos * d.estriboM / VARILLA_M) * VARILLA_M);
    }
  } else if (t.tipo === 'repello') {
    d.area = Math.max(0, t.largo * t.alto - (t.sinRepello || 0)) * t.caras; d.volumen = d.area * t.grueso / 100;
    mezclar(m, t.mezcla, d.volumen * extra('repello'));
  } else if (t.tipo === 'techo') {
    const l = LAMINAS[t.lamina], filas = Math.ceil(t.largo / l.util - 1e-6), corte = laminas(t.ancho);
    d.area = t.largo * t.ancho; d.filas = filas;
    for (const p of corte) sumar(m, 'l' + p, filas);
    d.apoyos = Math.ceil(t.ancho * 100 / t.cada - 1e-6) + 1; sumar(m, 'tornillo', filas * l.tornillos * d.apoyos * extra('techo'));
    // Costaneras de 6 m: de cada una salen tramos enteros; si el techo es más largo, van empalmadas
    const tramos = Math.floor(VARILLA_M / t.largo + 1e-6); sumar(m, 'costanera', tramos ? Math.ceil(d.apoyos / tramos - 1e-6) : d.apoyos * t.largo / VARILLA_M * (1 + MERMA.hierro / 100));
  } else if (t.tipo === 'ceramica') {
    d.area = t.largo * t.ancho;
    sumar(m, 'ceramica', d.area * extra('ceramica'));
    sumar(m, 'pegamento', d.area / 3.5);
  }
  return { m, d };
}
// Un hierro de piso o de columna no se arma con pedacitos: de cada varilla de 6 m salen tramos enteros.
// Soleras, cimientos y tramos de más de 6 m van corridos, con 7% de más por los cortes.
// El traslape solo cuenta donde un hierro se empalma con otro; en las columnas, una vez con el hierro del cimiento.
function barras(m, id, n, largo, corrido, traslape = 0) {
  const tramos = Math.floor(VARILLA_M / largo + 1e-6), util = largo > VARILLA_M ? VARILLA_M / (VARILLA_M - traslape / 100) : 1;
  hierro(m, id, tramos && !corrido ? Math.ceil(n / tramos - 1e-6) * VARILLA_M : n * largo * util * (1 + MERMA.hierro / 100));
}
function hierro(m, id, metros) { sumar(m, id, metros / VARILLA_M); sumar(m, 'alambre', metros * HIERRO[id] / QUINTAL_KG * 5); }

// Lo que se pide en la ferretería: siempre hacia arriba, arena y piedrín por medio metro.
// Medio metro alcanza si faltan unos 20 litros: la cuenta ya lleva desperdicio
export const comprar = (id, n) => techo((id === 'arena' || id === 'piedrin') && n > 0.1 ? n - 0.02 : n, id === 'arena' || id === 'piedrin' ? 0.5 : id === 'ceramica' ? 0.1 : 1);
export const quintales = m => Object.keys(HIERRO).reduce((s, v) => s + comprar(v, m[v] || 0) * VARILLA_M * HIERRO[v], 0) / QUINTAL_KG;

export const ORDEN = ['b14', 'b14m', 'b19', 'b19m', 'b9', 'b9m', 'cemento', 'arena', 'piedrin', 'v2', 'v3', 'v4', 'v5', 'v6', 'alambre', ...PIES.map(p => 'l' + p), 'costanera', 'tornillo', 'ceramica', 'pegamento'];
export function juntar(trabajos) {
  const s = {}, sobra = {}, corta = {};
  for (const t of trabajos) {
    const { m, d } = calcular(t), v = t.veces || 1; for (const [id, n] of Object.entries(m)) s[id] = (s[id] || 0) + n * v;
    if (d.sobra) (sobra[d.sobra.id] ??= []).push({ ...d.sobra, n: d.sobra.n * v }); if (t.que === 'cimiento' && d.estribos) (corta[t.estribo] ??= []).push({ n: d.estribos * v, m: d.estriboM });
  }
  // Los eslabones del cimiento salen de los pedazos que dejan las varillas de las columnas, como se hace en la obra
  for (const id in corta) for (const e of corta[id]) for (const p of sobra[id] || []) { const c = Math.floor(p.m / e.m + 1e-6), u = Math.min(e.n, c * p.n); if (!u) continue; s[id] -= u / Math.floor(VARILLA_M / e.m); e.n -= u; p.n -= u / c; }
  return s;
}

// Mezcla en obra. La misma cubeta para todo: así la proporción se cumple aunque la cubeta sea de otro tamaño.
export function tanda(mezcla, sacos) {
  const z = MEZCLAS[mezcla], cub = PIE3_L / CUBETA_L; sacos *= saco / SACO_KG;
  return {
    arena: z.partes[1] * cub * sacos, piedrin: (z.partes[2] || 0) * cub * sacos,
    agua: z.agua ? z.agua * sacos / CUBETA_L : null, rinde: sacos / z.sacos,
  };
}

export const NUEVO = {
  cuarto: () => NUEVO_CUARTO(),
  pared: () => ({ tipo: 'pared', largo: 4, alto: 2.4, block: 'b14', mezcla: 'm13', vanos: [], medios: false }),
  piso: () => ({ tipo: 'piso', largo: 4, ancho: 3, grueso: 8, mezcla: 'c123', varilla: '', cada: 0 }),
  columna: () => ({ tipo: 'columna', que: 'columna', a: 15, b: 20, largo: 3, piezas: 4, mezcla: 'c122', varilla: '', varillas: 0, estribo: '', cada: 0 }),
  techo: () => ({ tipo: 'techo', largo: 5, ancho: 3.5, lamina: 'ond', cada: 100 }),
  repello: () => ({ tipo: 'repello', largo: 4, alto: 2.4, caras: 2, grueso: 1.5, mezcla: 'm14' }),
  ceramica: () => ({ tipo: 'ceramica', largo: 4, ancho: 3, pieza: 45 }),
};
