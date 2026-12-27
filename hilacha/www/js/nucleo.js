// Reglas del juego. Sin pantalla: lo usan la app, el generador y las pruebas.
//
// Un hilo se levanta desde su punta suelta y se detiene en el primer cruce donde
// tiene otro hilo encima. El carrete guarda la tensión: cuando el de encima se va,
// el hilo sigue solo. Por eso la posición final depende únicamente de qué hilos se
// han jalado, no del orden, y se puede comprobar cada nudo de forma exacta.

/** Hilos sin color de carrete: el arcoíris no ocupa ninguno y el del globo se va solo en cuanto queda libre. */
export const ARCO = 9, GLOBO = 10;
export const ANCHO = 360, ALTO = 440, PASO = 4;

/** Curva suave por los puntos de control, con muestras cada PASO unidades. */
export function curva(q) {
  const n = q.length / 2, P = (i) => { i = Math.max(0, Math.min(n - 1, i)); return [q[2 * i], q[2 * i + 1]]; };
  const fino = [];
  for (let i = 0; i < n - 1; i++) {
    const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    for (let k = 0; k < 16; k++) {
      const t = k / 16, t2 = t * t, t3 = t2 * t;
      fino.push([0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t3)));
    }
  }
  fino.push(P(n - 1));
  const sal = [fino[0]];
  let resto = PASO;
  for (let i = 1; i < fino.length; i++) {
    let [x0, y0] = fino[i - 1]; const [x1, y1] = fino[i];
    let d = Math.sqrt((x1 - x0) ** 2 + (y1 - y0) ** 2);
    while (d >= resto) {
      x0 += (x1 - x0) * resto / d; y0 += (y1 - y0) * resto / d; d -= resto; resto = PASO;
      sal.push([x0, y0]);
    }
    resto -= d;
  }
  return sal;
}

/** Prepara un nivel guardado: curvas, largos y lista de trabas por hilo. */
export function preparar(nivel) {
  const hilos = nivel.t.map(([color, q], id) => {
    const pts = curva(q);
    return { id, color, pts, largo: (pts.length - 1) * PASO, trabas: [] };
  });
  // x: [encima, dónde, debajo, dónde]
  for (const [a, sa, b, sb] of nivel.x) if (a !== b) hilos[b].trabas.push({ s: sb, por: a, sPor: sa });
  // p: [hilo, dónde, color que suelta el alfiler]
  for (const [i, s, c] of nivel.p || []) hilos[i].trabas.push({ s, alfiler: c });
  // g: [hilo, dónde, cuántos hilos deben salir para que el gato se vaya]
  if (nivel.g) hilos[nivel.g[0]].trabas.push({ s: nivel.g[1], gato: nivel.g[2] });
  for (const h of hilos) h.trabas.sort((a, b) => a.s - b.s);
  const colores = [...new Set(hilos.map((h) => h.color))].filter((c) => c < ARCO).sort((a, b) => a - b), par = {};
  // l: [hilo, hilo] amarrados con un lazo. e: el hilo que trae un carrete de regalo en la punta.
  for (const [a, b] of nivel.l || []) { par[a] = b; par[b] = a; }
  // c: [hilo con tijeras, hilo que corta al salir]. o: el hilo de ovillo, que jala a todos los de su color.
  const ovillo = nivel.o === undefined ? null : { id: nivel.o, van: hilos.filter((h) => h.color === hilos[nivel.o].color).map((h) => h.id) };
  return { nivel, hilos, colores, carretes: nivel.k, tijera: nivel.c || null, ovillo, gato: nivel.g || null, par, extra: nivel.e ?? null, globos: hilos.filter((h) => h.color === GLOBO).map((h) => h.id), memo: new Map(), vale: new Map() };
}
/** Todos los hilos que están en marcha si se jalaron estos: también su pareja del lazo, los del ovillo y los de globo. */
export const enMarcha = (n, jalados) => [...new Set([...jalados.flatMap((i) => (n.ovillo && i === n.ovillo.id ? n.ovillo.van : n.par[i] === undefined ? [i] : [i, n.par[i]])), ...n.globos])];
/** Carretes que hay sobre la mesa: uno más cuando ya salió el hilo que lo traía. */
export const carretesDe = (n, pos) => n.carretes + (n.extra !== null && pos[n.extra] >= n.hilos[n.extra].largo ? 1 : 0);

export const listo = (n, pos, color) => n.hilos.every((h) => h.color !== color || pos[h.id] >= h.largo);

export const salidos = (n, pos) => n.hilos.reduce((a, h) => a + (pos[h.id] >= h.largo ? 1 : 0), 0);

/** Primera traba que todavía sujeta al hilo desde `desde`, o null. */
export function traba(n, h, pos, desde = pos[h.id]) {
  for (const t of h.trabas) {
    if (t.s < desde) continue;
    if (t.gato !== undefined ? salidos(n, pos) < t.gato : t.alfiler !== undefined ? !listo(n, pos, t.alfiler) : pos[t.por] < t.sPor + HOLGURA) return t;
  }
  return null;
}
export const HOLGURA = 8; // lo que el hilo de encima debe pasar del cruce para soltarlo
export const FRENO_GATO = 30;
export const FRENO = 12;  // el hilo se detiene un poco antes del cruce

/** Posición de reposo de cada hilo si se han jalado los hilos de `jalados`. */
export function reposo(n, jalados) {
  const van = enMarcha(n, jalados), clave = van.reduce((m, i) => m | 1 << i, 0), ya = n.memo.get(clave); if (ya) return ya;
  const pos = n.hilos.map(() => 0);
  for (let cambio = true; cambio;) {
    cambio = false;
    for (const i of van) {
      const h = n.hilos[i];
      if (pos[i] >= h.largo) continue;
      const t = traba(n, h, pos), meta = t ? Math.max(pos[i], t.s - (t.gato !== undefined ? FRENO_GATO : FRENO)) : h.largo;
      if (meta > pos[i]) { pos[i] = meta; cambio = true; }
    }
    if (n.tijera && pos[n.tijera[0]] >= n.hilos[n.tijera[0]].largo && pos[n.tijera[1]] < n.hilos[n.tijera[1]].largo) { pos[n.tijera[1]] = n.hilos[n.tijera[1]].largo; cambio = true; }
  }
  n.memo.set(clave, pos); return pos;
}

/** Colores que ocupan carrete: empezados y sin terminar. */
export function ocupados(n, jalados, pos = reposo(n, jalados)) {
  return [...new Set(enMarcha(n, jalados).map((i) => n.hilos[i].color))].filter((c) => c < ARCO && !listo(n, pos, c));
}

export function puedeJalar(n, jalados, i) {
  if (enMarcha(n, jalados).includes(i)) return false;
  const pos = reposo(n, jalados), oc = ocupados(n, jalados, pos); if (pos[i] >= n.hilos[i].largo) return false; // ya lo cortaron
  return cabe(n, oc, pos, i);
}
/** ¿Hay carrete para este hilo, y para su pareja si va amarrado? */
function cabe(n, oc, pos, i) {
  const c = n.hilos[i].color, p = n.par[i], d = p === undefined ? c : n.hilos[p].color; let pide = c < ARCO && !oc.includes(c) ? 1 : 0; if (d !== c && d < ARCO && !oc.includes(d)) pide++;
  return !pide || oc.length + pide <= carretesDe(n, pos);
}

/**
 * Estudio exacto. El estado es el conjunto de colores abiertos (a lo más 2^colores).
 * azar = probabilidad de terminar eligiendo colores al azar, sin deshacer.
 */
export function estudiar(n) {
  const C = n.colores, memo = new Map(), lleno = (1 << C.length) - 1;
  const deColor = C.map((c) => n.hilos.filter((h) => h.color === c).map((h) => h.id)), arcos = n.hilos.filter((h) => h.color === ARCO).map((h) => h.id);
  // Un lazo entre dos colores los abre juntos.
  const une = C.map((_, k) => deColor[k].reduce((m, i) => { const p = n.par[i], j = p === undefined ? -1 : C.indexOf(n.hilos[p].color); return j < 0 ? m : m | 1 << j; }, 1 << k));
  const cierra = (m) => { for (let a = -1; a !== m;) { a = m; for (let k = 0; k < C.length; k++) if (m >> k & 1) m |= une[k]; } return m; }, cuenta = (m) => { let q = 0; for (; m; m &= m - 1) q++; return q; };
  function ver(m) {
    if (memo.has(m)) return memo.get(m);
    const jal = C.flatMap((_, k) => (m >> k & 1 ? deColor[k] : [])).concat(arcos);
    const pos = reposo(n, jal), ya = C.reduce((q, c, k) => (listo(n, pos, c) ? q | 1 << k : q), m); if (ya !== m) { const q = ver(ya); memo.set(m, q); return q; } // colores que salieron cortados
    const oc = C.filter((c, k) => m >> k & 1 && !listo(n, pos, c)).length;
    let r;
    if (m === lleno) r = { gana: oc === 0, azar: oc === 0 ? 1 : 0, sig: [] };
    else if (oc >= carretesDe(n, pos)) r = { gana: false, azar: 0, sig: [] };
    else {
      const libres = carretesDe(n, pos) - oc, sig = C.map((_, k) => k).filter((k) => !(m >> k & 1) && cuenta(cierra(m | 1 << k) & ~m) <= libres);
      const rs = sig.map((k) => ver(cierra(m | 1 << k)));
      r = { gana: rs.some((x) => x.gana), azar: rs.reduce((a, x) => a + x.azar, 0) / (rs.length || 1), sig: sig.filter((_, j) => rs[j].gana) };
    }
    r.ocupados = oc;
    memo.set(m, r);
    return r;
  }
  const r = ver(0);
  return { ...r, ver, mascara: (jal) => { const v = enMarcha(n, jal); return cierra(C.reduce((m, c, k) => (v.some((i) => n.hilos[i].color === c) || (n.tijera && listo(n, reposo(n, jal), c)) ? m | 1 << k : m), 0)); } };
}

/** Siguiente hilo que conviene jalar, o null si desde aquí ya no se puede. */
export function pista(n, est, jalados) {
  const pos = reposo(n, jalados), oc = ocupados(n, jalados, pos);
  const r = est.ver(est.mascara(jalados));
  if (!r.gana) return null;
  const libre = (h) => { const j = [...jalados, h.id]; return reposo(n, j)[h.id]; };
  const van = enMarcha(n, jalados), pend = n.hilos.filter((h) => (oc.includes(h.color) || h.color === ARCO) && !van.includes(h.id) && pos[h.id] < h.largo && cabe(n, oc, pos, h.id));
  if (pend.length) return pend.sort((a, b) => libre(b) / b.largo - libre(a) / a.largo)[0].id;
  if (!r.sig.length) return null;
  const c = r.sig.map((k) => n.colores[k]);
  return n.hilos.filter((h) => c.includes(h.color) && !van.includes(h.id) && pos[h.id] < h.largo && cabe(n, oc, pos, h.id)).sort((a, b) => libre(b) / b.largo - libre(a) / a.largo)[0]?.id ?? null;
}

/** Cuántos hilos salen de un golpe con cada jalón, en el orden en que se hicieron. */
export function golpes(n, jalados) { let a = salidos(n, reposo(n, [])); return jalados.map((_, k) => { const b = salidos(n, reposo(n, jalados.slice(0, k + 1))), g = b - a; a = b; return g; }); }

/**
 * El golpe más grande posible: recorre todos los conjuntos de hilos a los que se puede llegar
 * sin perder el nudo y busca el jalón que suelta más hilos a la vez.
 */
export function tope(n, est) {
  const memo = new Map(), vistos = new Set([0]), pila = [0]; let mejor = 1;
  const ver = (s) => { if (!memo.has(s)) { const jal = n.hilos.filter((h) => s >> h.id & 1).map((h) => h.id), pos = reposo(n, jal); memo.set(s, { jal, fuera: salidos(n, pos), oc: ocupados(n, jal, pos) }); } return memo.get(s); };
  while (pila.length) {
    const s = pila.pop(), a = ver(s);
    for (const h of n.hilos) {
      const q = s | 1 << h.id; if (q === s || vistos.has(q) && ver(q).fuera - a.fuera <= mejor || !puedeJalar(n, a.jal, h.id)) continue;
      const b = ver(q); if (!est.ver(est.mascara(b.jal)).gana) continue;
      mejor = Math.max(mejor, b.fuera - a.fuera); if (!vistos.has(q)) { vistos.add(q); pila.push(q); }
    }
  }
  return mejor;
}

/** Cuántos hilos saldrían ahora mismo al jalar cada uno. Solo los que se pueden jalar sin perder el nudo. */
export function valores(n, est, jalados) {
  const v = {}, pos = reposo(n, jalados), a = salidos(n, pos), oc = ocupados(n, jalados, pos), van = enMarcha(n, jalados), clave = van.reduce((m, i) => m | 1 << i, 0), ya = n.vale.get(clave); if (ya) return { ...ya };
  for (const h of n.hilos) {
    if (van.includes(h.id) || pos[h.id] >= h.largo || !cabe(n, oc, pos, h.id)) continue;
    const jal = [...jalados, h.id]; if (est.ver(est.mascara(jal)).gana) v[h.id] = salidos(n, reposo(n, jal)) - a;
  }
  n.vale.set(clave, v); return { ...v };
}

/** El camino más corto desde aquí hasta un jalón que suelte al menos `meta` hilos, o null si ya no se puede. */
export function camino(n, est, jalados, meta) {
  const bit = (jal) => jal.reduce((m, i) => m | 1 << i, 0), vistos = new Set([bit(jalados)]); let fila = [[]];
  while (fila.length) {
    const otra = [];
    for (const paso of fila) {
      const jal = [...jalados, ...paso], v = valores(n, est, jal);
      for (const k in v) { if (v[k] >= meta) return [...paso, +k]; const q = bit(jal) | 1 << k; if (!vistos.has(q)) { vistos.add(q); otra.push([...paso, +k]); } }
    }
    fila = otra;
  }
  return null;
}
