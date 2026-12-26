// Taller de niveles: se escriben con alturas (h hacia arriba) y aquí pasan a las coordenadas del motor.
export const B = 'banana', C = 'coco', L = 'limon', M = 'mango', P = 'pina', Y = 'maracuya', S = 'sandia',
  T = 'pitaya', A = 'papaya', G = 'guayaba', E = 'carambola', U = 'guanabana';

// Cadena de frutas: cada paso es [dx, dh, fruta, opciones] desde la anterior.
export function cadena(x, h, pasos) {
  const r = [];
  for (const [dx, dh, tipo, op] of pasos) {
    x += dx; h += dh;
    if (tipo) r.push([tipo, x, h, op]);
  }
  return r;
}

export function nivel(d) {
  const y = (h) => -h;
  const n = {
    id: d.id, region: d.region || 1, tipo: d.tipo || 'arbol', meta: d.meta || 6000, tiempo: d.tiempo || 150,
    x0: 0, x1: d.ancho, y0: y(d.alto), y1: y(d.fondo ?? -10), ancho: d.ancho, alto: d.alto,
    inicio: [d.inicio[0], y(d.inicio[1] ?? 0) - 2], ambiente: d.ambiente || {}, lema: d.lema,
    superficies: [], colgantes: [], bloques: [], zonas: [], andantes: [], cosas: [], musica: d.musica, troncos: d.troncos || [[d.ancho / 2, 1]],
    puertas: [], gente: [],
  };
  n.superficies.push({ tipo: 'suelo', p: (d.suelo || [[0, 0], [d.ancho, 0]]).map(([x, h]) => [x, y(h)]) });
  for (const [x1, h1, x2, h2, op] of d.ramas || []) {
    n.superficies.push({ tipo: 'rama', p: [[x1, y(h1)], [(x1 + x2) / 2, y((h1 + h2) / 2) - (op?.arco ?? 6)], [x2, y(h2)]], flex: 1, ...op });
  }
  for (const [x, h, op] of d.hongos || []) {
    n.superficies.push({ tipo: 'hongo', p: [[x - 62, y(h)], [x + 62, y(h)]], flex: 1, ...op });
  }
  for (const [tipo, x, h, op] of d.frutas || []) n.colgantes.push({ clase: 'fruta', fruta: tipo, x, y: y(h), ...op });
  for (const [x, h, tipo, op] of d.doradas || []) n.colgantes.push({ clase: 'fruta', fruta: tipo || B, x, y: y(h), dorada: true, extra: true, ...op });
  for (const [tipo, x, h, op] of d.verduras || []) n.colgantes.push({ clase: 'verdura', verdura: tipo, x, y: y(h), ...op });
  for (const [x, h, w, a, op] of d.bloques || []) n.bloques.push({ tipo: 'bloque', x, y: y(h), w, h: a, ...op });
  // Nadie empieza debajo de una tabla: se corre hacia la orilla para que el primer salto suba libre.
  if (n.tipo === 'arbol' && (d.bloques || []).some(([x, h, w, a]) => (w === 60 || w === 300) && h - a < 400 && x - 50 < n.inicio[0] && x + w + 50 > n.inicio[0])) n.inicio[0] = n.inicio[0] > d.ancho / 2 ? d.ancho - 150 : 150;
  for (const z of d.zonas || []) n.zonas.push({ ...z, y: y(z.h1), h: z.h1 - z.h0 });
  for (const [tipo, sup, a, b, v] of d.andantes || []) n.andantes.push({ tipo, sup, a, b, v: v || 70, x: (a + b) / 2, y: 0 });
  for (const [x, h, destino, op] of d.puertas || []) n.puertas.push({ x, y: y(h), destino, ...op });
  for (const [quien, x, h, op] of d.gente || []) n.gente.push({ quien, x, y: y(h), ...op });
  for (const [cosa, x, h, op] of d.cosas || []) n.cosas.push({ cosa, x, y: y(h), ...op });
  if (d.resorte !== null && (d.resorte ?? n.tipo === 'arbol')) { const x = d.resorte ?? d.inicio[0] + 130; n.resorte = [x]; }
  if (d.marea) n.marea = { ...d.marea, y0: y(d.marea.h0 ?? -260), tope: d.marea.tope === undefined ? undefined : y(d.marea.tope) };
  if (d.jefe) n.jefe = { ...d.jefe, x: d.jefe.x, y: y(d.jefe.h), cx: d.jefe.x, cy: y(d.jefe.h), vidas0: d.jefe.vidas || 3, puestos: (d.jefe.puestos || []).map(([a, b]) => [a, y(b)]) };
  for (const k of ['objetivo', 'pedido', 'vigia', 'vuelos', 'ritmo', 'pierde', 'rival', 'modo', 'viaje', 'reto', 'grande', 'guia', 'diario', 'ladoB', 'limite', 'caidas', 'torre', 'ladron', 'madura', 'sombra', 'hambre', 'racha', 'tormenta', 'giro']) if (d[k] !== undefined) n[k] = d[k];
  if (d.fuga) n.fuga = d.fuga;
  if (d.troncoAlto) n.troncoAlto = d.troncoAlto;
  if (d.vuelta) n.vuelta = d.vuelta;
  return n;
}

// Un árbol por pisos: cada piso es una rama ancha y la cadena de frutas que lleva al siguiente.
// piso = [x1, x2, h, x0, pasos, opciones]. La primera fruta cuelga en x0, a un salto (h + 235).
// x1 = null usa el suelo. Así toda caída termina, casi siempre, un piso más abajo.
export function porPisos(pisos) {
  const ramas = [], frutas = [];
  for (const [x1, x2, h, x0, pasos, op] of pisos) {
    if (x1 !== null) ramas.push([x1, h, x2, h + (op?.sube ?? 8), op]);
    if (pasos) frutas.push(...cadena(x0, h + 235, [[0, 0, pasos[0]], ...pasos.slice(1)]));
  }
  return { ramas, frutas };
}
