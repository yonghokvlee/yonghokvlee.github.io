// Motor del juego: física y reglas, sin pantalla ni sonido.
// Unidades: 1 = 1 px a escala 1; la y crece hacia abajo. (x, y) del jugador son sus pies.
// Avanza en pasos fijos (DT), así los robots de prueba y las repeticiones dan siempre lo mismo.
export const DT = 1 / 120;

export const F = {
  g: 2500, correr: 400, acel: 3800, acelAire: 2300, salto: 970, corte: 0.45,
  caidaMax: 1150, coyote: 0.1, memoria: 0.14, manos: 112, radio: 54, ancho: 22, alto: 84,
  angulo: 0.66, colgarMax: 2.8, finZas: 1.75, frenesi: 4.4, frenesiMax: 6.5,
};

// Cada fruta cambia cómo se dobla la rama (peso, k) y cómo se sale volando.
export const FRUTAS = {
  banana: { peso: 4200, k: 70, v: 1070, puntos: 100 },
  coco: { peso: 5000, k: 42, v: 1390, puntos: 150, cae: true },
  limon: { peso: 3800, k: 85, v: 1080, puntos: 120, rayo: true },
  mango: { peso: 4200, k: 62, v: 1000, puntos: 120, flota: 1.5 },
  pina: { peso: 4600, k: 64, v: 1180, puntos: 150, prisa: 0.95 },
  maracuya: { peso: 4000, k: 75, v: 1120, puntos: 150, doble: true },
  sandia: { peso: 5200, k: 46, v: 1240, puntos: 160, cae: true },
  pitaya: { peso: 4200, k: 70, v: 1070, puntos: 140, luz: 7 },
  papaya: { peso: 4600, k: 52, v: 1220, puntos: 140 },
  guayaba: { peso: 4000, k: 90, v: 1020, puntos: 130, doble: true },
  carambola: { peso: 4000, k: 70, v: 1100, puntos: 160, estela: 3 },
  guanabana: { peso: 4800, k: 50, v: 1050, puntos: 180, flota: 2.4 },
};

// Lo que le pasa al cuerpo cuando se muerde una verdura.
export const VERDURAS = {
  pepino: { efecto: 'resbala', dura: 3 },
  brocoli: { efecto: 'melena', dura: 3 },
  cebolla: { efecto: 'llanto', dura: 4 },
  remolacha: { efecto: 'tinte', dura: 5 },
  berenjena: { efecto: 'sombra', dura: 4 },
  chile: { efecto: 'fuego', dura: 2.6 },
  zanahoria: { efecto: 'zumbido', dura: 3 },
  repollo: { efecto: 'capas', dura: 4 },
};

// Diferencias pequeñas: con cualquiera se terminan todos los árboles.
export const ANIMALES = {
  coati: { aire: 1.35 },
  capibara: { fuerza: 1.05, peso: 1.18 },
  rana: { radio: 1.25 },
  jaguar: { salto: 1.09 },
  armadillo: { correr: 1.15 },
  perezoso: { colgar: 1.7 },
};

const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const hacia = (v, meta, d) => (v < meta ? Math.min(v + d, meta) : Math.max(v - d, meta));

// Altura de una superficie en x (null fuera de sus extremos).
export function alturaEn(s, x) {
  const p = s.p;
  if (x < p[0][0] || x > p[p.length - 1][0]) return null;
  let i = 1;
  while (i < p.length - 1 && p[i][0] < x) i++;
  const [x0, y0] = p[i - 1], [x1, y1] = p[i];
  const y = x1 === x0 ? y1 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  // La rama cede un poco bajo los pies; se dobla más en la punta libre.
  return y + (s.hundido || 0) * (s.flex ?? 0);
}

// Tres corazones por árbol; los dos primeros y las carreras tras los pepinos no tienen: ahí se aprende.
export const vidas = (n) => (n.sinfin || !['arbol', 'jefe'].includes(n.tipo) || n.id === 'r1a1' || n.id === 'r1a2' ? 0 : n.modo === 'altura' ? 6 : n.modo === 'bajada' || n.region === 8 && n.tipo === 'jefe' ? 5 : n.modo === 'suelo' ? 4 : 3);

// Un hongo puesto a ras del suelo no se puede pisar: el suelo se pisa primero. Se sube a la altura de su sombrero.
const alzarHongos = (l) => l.map((s) => { if (s.tipo !== 'hongo') return s; const y = alturaEn(l[0], (s.p[0][0] + s.p[1][0]) / 2); return y !== null && Math.abs(y - s.p[0][1]) < 45 ? { ...s, p: s.p.map(([x]) => [x, y - 52]) } : s; });
export function crearMundo(nivel, animal = 'coati') {
  const a = ANIMALES[animal] || {};
  const mundo = {
    nivel, animal, t: 0, eventos: [], terminado: false, tFin: 0,
    hab: {
      aire: a.aire || 1, fuerza: a.fuerza || 1, peso: a.peso || 1, radio: a.radio || 1,
      salto: a.salto || 1, correr: a.correr || 1, colgar: a.colgar || 1,
    },
    j: {
      x: nivel.inicio[0], y: nivel.inicio[1], vx: 0, vy: 0, mira: 1, estado: 'aire', sup: null, colg: null,
      tSuelo: 0, tAire: 0, tMemoria: 9, saltando: false, flota: 0, rayo: 0, efecto: null, tEfecto: 0,
      invul: 0, quieto: 0, doble: false, luz: 0, estela: 0,
    },
    sup: alzarHongos(nivel.superficies).map((s, i) => ({ ...s, i, hundido: 0, vh: 0, roto: 0, pisada: 0 })),
    bloques: (nivel.bloques || []).map((b, i) => ({ ...b, i, roto: false })),
    colg: nivel.colgantes.map((c, i) => ({
      ...c, i, bx: c.x, by: c.y, dx: 0, dy: 0, vx: 0, vy: 0, tomado: false, descanso: 0, sudor: 0, fuera: 0,
    })),
    zonas: (nivel.zonas || []).map((z) => (z.pulso ? { ...z } : z)),
    andantes: (nivel.andantes || []).map((e, i) => ({ ...e, i, dir: e.dir || 1, aturdido: 0 })),
    sueltas: [], cocos: [], lluvia: 0, tLluvia: 0,
    fuga: (nivel.fuga || []).map((f, i) => ({ ...f, i, y: 0, vy: 0, v: 0, atrapado: false, brinco: 1 + i })),
    combo: 0, comboMax: 0, tCombo: 0, puntos: 0, frutas: 0, doradas: 0, puaj: 0, zas: 0,
    cadenaZas: 0, impulso: 0, casi: 0, jugo: 0, frenesi: 0, serie: 0, vuelos: 0, pedido: 0, ultima: 0, falla: 0, turno: 0, orden: 0, luces: [], tiros: [],
    marea: nivel.marea ? { ...nivel.marea, y: nivel.marea.y0 ?? nivel.y1 + 260, t: -(nivel.marea.espera || 0) } : null,
    jefe: nivel.jefe ? { ...nivel.jefe, vidas: nivel.jefe.vidas || 3, vidas0: nivel.jefe.vidas || 3, guardia: 1.5, y: nivel.jefe.y, t: 0, fase: 0, golpe: 0, tiro: 4.5, quien: 0 } : null,
    vigia: nivel.vigia ? { ...nivel.vigia, t: 0, mira: false, aviso: false } : null, nx: 1, ny: 1,
    seguidas: { pepino: 0, brocoli: 0, limon: 0 }, pisoSuelo: false, ultimaFruta: 0,
  };
  const v = vidas(nivel); if (v) { mundo.cor = mundo.corTope = v; mundo.cuentaCor = 0; mundo.paga = 1e9; mundo.hab.oro = 1; }
  mundo.deUna = nivel.id === 'r1a1' || nivel.id === 'r1a2'; // en los dos primeros árboles un toque corto salta completo
  if (nivel.torre) mundo.torre = [];
  if (nivel.ladron) mundo.ladrones = Array.from({ length: nivel.ladron }, (_, i) => ({ i, est: 'fuera', t: 5 + i * 5, x: 0, y: 0, c: null, saco: [] }));
  else if (v && nivel.tipo === 'arbol' && !nivel.sinfin && !nivel.marea?.v && ['normal', 'suelo', 'ritmo', 'noche', 'madura', 'vivo'].includes(nivel.modo) && !(nivel.region === 1 && /a[1-4]$/.test(nivel.id))) mundo.ladrones = [{ i: 0, est: 'fuera', siesta: 1, t: 1e9, x: 0, y: 0, c: null, saco: [] }];
  if (nivel.sombra) { mundo.rastro = []; mundo.sombra = null; }
  if (nivel.hambre) mundo.panza = 1;
  if (nivel.racha) mundo.collares = 0;
  if (nivel.tormenta) mundo.nube = { t: 0, x: 0, cae: 0 };
  mundo.maxOrden = Math.max(0, ...mundo.colg.map((c) => c.orden || 0));
  mundo.total = mundo.colg.filter((c) => c.clase === 'fruta' && !c.extra).length;
  mundo.totalDoradas = mundo.colg.filter((c) => c.dorada).length;
  return mundo;
}

// Tropiezos seguidos sin avanzar. A partir del cuarto el bosque afloja un poco, sin decirlo: la rama aguanta más,
// la verdura se mece menos, la mano alcanza más lejos y la zarza empuja hacia adelante. Cada fruta nueva lo va quitando.
const TROPIEZO = { golpe: 1, cansada: 1, puaj: 1, rescate: 2 };
const ev = (m, tipo, d) => { m.eventos.push({ tipo, t: m.t, ...d }); if (TROPIEZO[tipo]) m.tropiezos = Math.min(12, (m.tropiezos || 0) + TROPIEZO[tipo]); };

export function manos(j) { return [j.x, j.y - F.manos]; }

function soltarColgante(m) {
  const c = m.j.colg;
  if (c) { c.descanso = c.reposo ? 1.6 : 0.45; c.reposo = false; m.j.colg = null; }
}

export function enganchar(m, c) {
  const j = m.j;
  // La velocidad que se trae no se pierde: una parte sale con el próximo vuelo.
  m.impulso = lim((Math.hypot(j.vx, j.vy) - 620) * 0.3, 0, 220); j.meta = null; j.guiado = false; m.brincos = 0;
  if (m.nivel.resorte && c.y < -450 && !c.fuera && (!m.altoFruta || c.y < m.altoFruta.y)) { m.altoFruta = c; if (!m.resorte) ev(m, 'resorteListo', {}); m.resorte = true; }
  j.estado = 'colgado'; j.colg = c; j.sup = null; j.tColg = 0; j.rayo = 0; j.flota = 0; m.pico = Math.min(m.pico ?? c.y, c.y);
  c.vy += lim(j.vy * 0.45, 0, 420) + 250;
  c.vx += lim(j.vx * 0.5, -260, 260);
  c.dx += lim(j.x - (c.x + c.dx), -30, 30) * 0.5;
  if (c.tomado) { c.vy *= 0.9; }
  ev(m, 'agarre', { c, brote: c.tomado });
}

// Datos del balanceo: cuánto cede en reposo, amplitud y si es el momento justo.
export function balanceo(m, c) {
  const f = FRUTAS[c.fruta];
  const k = f.k, sag = (f.peso * m.hab.peso) / k, w = Math.sqrt(k);
  const e = c.dy - sag;
  const amp = Math.hypot(e, c.vy / w);
  // Con ritmo, el momento justo lo marca la música; si no, los dos primeros balanceos.
  if (m.frenesi > 0) return { sag, w, amp, justo: true };
  if (m.nivel.ritmo) { const p = m.nivel.ritmo, u = (m.t + (m.fase || 0) + 0.09) % p; return { sag, w, amp, justo: u < 0.2 }; }
  const col = m.j.tColg || 0; if (m.nivel.id === 'r1a1' || m.nivel.id === 'r1a2') return { sag, w, amp, justo: col % 1.5 > 0.4 }; // mientras aprende, el amarillo dura más y siempre vuelve
  return { sag, w, amp, justo: amp > 16 && e > amp * 0.7 && col < F.finZas };
}

// Trayectoria aproximada al salir volando (para la ayuda de punteria y los puntos de guía).
export function trayecto(m, x, y, vx, vy, flota, n, paso) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const g = flota > 0 && vy > -200 ? F.g * 0.34 : F.g;
    vy = Math.min(vy + g * paso, F.caidaMax);
    x += vx * paso; y += vy * paso; flota -= paso;
    out.push(x, y);
  }
  return out;
}

export function salida(m, entrada) {
  const j = m.j, c = j.colg, f = FRUTAS[c.fruta];
  const b = balanceo(m, c);
  const v = f.v * m.hab.fuerza * (b.justo ? 1.2 + Math.min(m.cadenaZas, 3) * 0.05 : 1) + m.impulso;
  if (f.rayo) {
    const d = Math.abs(entrada.x) > 0.25 ? Math.sign(entrada.x) : j.mira;
    return { vx: d * v * 0.98, vy: -v * 0.54, rayo: 0.26, flota: 0, justo: b.justo };
  }
  const ang = (m.nivel.region === 1 && Math.abs(entrada.x) < 0.15 ? 0 : lim(entrada.x, -1, 1)) * F.angulo; // un temblor del pulgar no cambia el tiro
  return { vx: Math.sin(ang) * v, vy: -Math.cos(ang) * v, rayo: 0, flota: f.flota || 0, justo: b.justo };
}

// El jugo se junta con cada fruta, mucho más si se suelta en el momento justo o se roza una verdura.
// Lleno, la siguiente fruta desata el frenesí: unos segundos en que todo sale volando solo y las verduras son trampolines.
export function sumarJugo(m, v) {
  if (m.frenesi > 0 || m.nivel.pedido || m.nivel.viaje || m.nivel.tipo !== 'arbol' || m.terminado || m.ultima) return;
  const antes = m.jugo; m.jugo = Math.min(1, m.jugo + v * (m.hab.jugo || 1) * (m.hab.furia && m.cor === 1 ? 4 : 1) * (m.nivel.jugo || ({ normal: 1, altura: 1, bajada: 1, undefined: 1 }[m.nivel.modo] || 0.62))); if (antes < 1 && m.jugo >= 1) ev(m, 'jugoLleno', {});
}
// Las últimas tres no se buscan: el vaso se llena solo y el siguiente salto vuela hasta ellas, estén donde estén.
const faltan = (m) => m.colg.filter((c) => c.clase === 'fruta' && !c.extra && !c.dorada && !c.tomado);
// En pleno tiro del frenesí nada estorba: atraviesa ramas y cajones hasta llegar a la altura de su fruta.
const directo = (m) => m.frenesi > 0 && m.j.estado === 'aire' && !!m.j.meta && m.j.y - F.manos < m.j.meta.y + 40;
// El vaso lleno espera: se bebe cuando uno quiere, colgado, en el suelo o en pleno vuelo. Con las últimas tres, basta saltar.
function beber(m, e) {
  const j = m.j, oro = m.ultima > 0, q = (m.jugo >= 1 || oro) && !m.terminado && !j.viaje ? tiroFrenesi(m, e) : null; if (!q) return false;
  if (oro) { m.frenesi = 1.4; m.serie = 0; ev(m, 'aLaDorada', { x: j.x, y: j.y - 60 }); } else desatar(m); if (j.estado === 'colgado') { salirVolando(m, e, q); return true; }
  j.vx = q.vx; j.vy = q.vy; j.meta = q.c; j.estado = 'aire'; j.sup = null; j.tAire = 9; j.saltando = false; j.flota = j.rayo = 0; j.tMemoria = 9; if (Math.abs(q.vx) > 40) j.mira = Math.sign(q.vx); return true;
}
const conRemate = (n) => n.tipo === 'arbol' && !n.pedido && !n.viaje && !n.vuelos && (n.objetivo || 'todas') === 'todas' && !n.sinRemate;
// Cuántas frutas se rematan de un jalón al final: más en los árboles grandes, para no volver a recorrerlos pelados.
const resto = (m) => (m.total >= 36 ? 6 : m.total >= 24 ? 5 : 3);
function ultimas(m) {
  if (m.torre?.length || m.jugo >= 1 || m.terminado || m.ultima || m.total < 8 || m.frutas < m.total - resto(m) || m.t < (m.tRemate || 0) || m.frenesi > 0 || m.pin?.est === 'viene' || m.pin?.est === 'esta' || !conRemate(m.nivel)) return;
  const f = faltan(m); if (!f.length || f.length > resto(m)) return;
  if (m.tRemate === undefined) ev(m, 'remate', { n: f.length }); m.tRemate = m.t + 11; m.jugo = 1; m.solo = true; ev(m, 'jugoLleno', {});
}
// Cada región exprime su propio jugo: 1 el clásico, 2 la marejada arrastra vecinas, 3 llueve fruta, 4 la verdura revienta en bananas,
// 5 barre las verduras cercanas, 6 cada fruta llama a una igual, 7 cada fruta explota, 8 cada seis frutas regalan un corazón.
const sabor = (m) => (conRemate(m.nivel) && !m.maxOrden && !m.nivel.sinfin && !m.nivel.racha ? m.nivel.region : 1);
function barrer(m, x, y, r) { for (const q of m.colg) if (q.clase === 'verdura' && !(q.fuera > 0) && Math.hypot(q.x - x, q.y - y) < r) { q.fuera = 9; m.puntos += 150; ev(m, 'boing', { c: q, verdura: q.verdura, pts: 150, x: q.x, y: q.y }); } }
function exprimir(m, c) { // lo que pasa con cada fruta durante la fiesta
  const z = m.sabor; if (z === 7) { barrer(m, c.x, c.y, 300); ev(m, 'estalla', { x: c.x, y: c.y }); }
  if (z === 8 && m.serie % 6 === 0 && m.cor !== undefined && !m.salva && m.cor < m.corTope) cura(m, c.x, c.y);
  if ((z !== 2 || m.serie % 3) && z !== 6) return; if (m.enCadena) return;
  const q = m.colg.filter((q) => q.clase === 'fruta' && !q.dorada && !q.extra && !q.tomado && !q.fuera && !q.suelta && q !== m.j.colg && (z === 2 || q.fruta === c.fruta) && Math.hypot(q.x - c.x, q.y - c.y) < (z === 2 ? 620 : 420)).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
  if (q && (z === 2 || m.serie % 2 === 0)) { m.enCadena = true; cosechar(m, q, false); ev(m, 'cadena', { x: c.x, y: c.y, x1: q.x, y1: q.y }); m.enCadena = false; }
}
function desatar(m) { m.sabor = sabor(m); m.fiestas = (m.fiestas || 0) + 1; if (m.hab.bomba) for (const q of m.colg) if (q.clase === 'verdura' && !q.fuera && Math.hypot(q.x - m.j.x, q.y - m.j.y) < 1000) { q.fuera = 1e9; m.puntos += 300; ev(m, 'boing', { c: q, verdura: q.verdura, pts: 300, x: q.x, y: q.y }); if (m.cor !== undefined) m.cuentaCor++; } m.jugo = 0; m.solo = false; m.frenesi = F.frenesi * corto(m) * (m.hab.fiesta || 1); m.serie = 0; m.j.efecto = null; m.j.tEfecto = 0; ev(m, 'frenesi', { x: m.j.x, y: m.j.y - 60, z: m.sabor }); if (m.sabor === 5) barrer(m, m.j.x, m.j.y, 900); if (m.sabor === 3) { m.lluvia = m.frenesi; m.lluviaDe = 'mango'; } }
const breve = (m) => m.nivel.id === 'r1a1' || m.nivel.id === 'r1a2'; // en los dos primeros, el vaso ayuda pero no termina el árbol solo
const corto = (m) => breve(m) ? 0.42 : lim(m.total / 27, 0.62, 1); // en un árbol chico el frenesí no se come el árbol entero
const alarga = (m, s) => { if (breve(m) || m.t - (m.tMano ?? -9) > 0.7) return; /* sin tocar nada, la fiesta dura lo justo: el árbol no se hace solo */ m.frenesi = Math.min(F.frenesiMax * corto(m) * (m.hab.fiesta || 1), m.frenesi + s * corto(m)); };

// En el frenesí el tiro llega exacto a una fruta que falte: la palanca elige hacia qué lado; sin palanca, a la más cercana.
const ORO = 1300; // en la propina, hasta aquí alcanza el salto a la dorada
function tiroFrenesi(m, e, suave) {
  const j = m.j, [hx, hy] = manos(j), lado = Math.abs(e.x) > 0.3 ? Math.sign(e.x) : 0, sig = m.maxOrden ? turno(m) : null, oro = m.ultima > 0, fin = oro || (conRemate(m.nivel) && m.total >= 8 && m.frutas >= m.total - resto(m)); let mejor = null;
  for (const c of m.colg) {
    const verd = c.clase === 'verdura'; if (suave && (verd || m.evita?.includes(c) || Math.hypot(c.x - hx, c.y - hy) > (m.alcance || 560))) continue; if (c === j.colg || c.tomado || c.fuera || c.suelta || c.descanso > 0 || (sig && !verd && c !== sig)) continue;
    const dx = c.x - hx, dy = c.y - hy, d = Math.hypot(dx, dy); if (oro ? !c.dorada || d > ORO : fin ? verd || c.dorada || c.extra : !(suave && m.alcance > 900) && (d > 980 || dy > 260)) continue;
    const v = d + (lado && dx * lado < 30 ? 9000 : 0) + (dy > 60 ? dy : 0) + (verd ? 90 : 0) + (suave ? (c.visto || 0) * 260 - (m.nivel.objetivo === 'cajas' && c.fruta === 'coco' && m.bloques.some((b) => b.fragil && !b.roto && b.y > c.y && Math.abs(b.x + b.w / 2 - c.x) < 90) ? 420 : 0) + (m.nivel.region === 1 && ajena(m, c) ? 700 : 0) : 0); if (!mejor || v < mejor.v) mejor = { v, c, dx, dy };
  }
  if (!mejor) return null; const { c } = mejor; let t = lim(Math.sqrt(Math.max(0, -mejor.dy + 130) / 1000) * 0.9, 0.36, fin ? 1.15 : 0.72); let { dx, dy } = mejor;
  if (dy > 0) t = (420 + Math.sqrt(420 * 420 + 2 * F.g * dy)) / F.g; // hacia abajo: un brinco y a caer
  if (c.mov) { const a = ((m.t + t) / c.mov.per + (c.mov.fase || 0)) * Math.PI * 2; dx = c.bx + Math.sin(a) * (c.mov.ax || 0) - hx; dy = c.by + (c.mov.giro ? Math.cos(a) : Math.sin(a)) * (c.mov.ay || 0) - hy; } // a donde va a estar
  return { c, vx: dx / t, vy: dy / t - (F.g * t) / 2 };
}

const libre = (m, c) => c.clase === 'fruta' && !c.fuera;
// En los árboles con orden, la fruta verde sirve para impulsarse, pero no se corta hasta su turno.
// La que toca ahora: la de número más bajo entre las que faltan (puede ser una que se cayó y volvió a brotar).
export const turno = (m) => m.colg.reduce((a, c) => (c.orden && !c.tomado && (!a || c.orden < a.orden) ? c : a), null);
export const verde = (m, c) => (!!c.orden && !c.tomado && c.orden > m.orden + 1) || (!!m.nivel.madura && madurez(m, c) === 'verde' && !(m.frenesi > 0));
// Fruta que madura a la vista: verde (sirve para impulsarse), lista (vale doble) y pasada (¡plaf!).
export function madurez(m, c) {
  if (!m.nivel.madura || c.clase !== 'fruta' || c.tomado || c.dorada) return null;
  const u = (m.t / m.nivel.madura + c.i * 0.381) % 1; return u < 0.4 ? 'verde' : u < 0.82 ? 'lista' : 'pasada';
}

// Mientras aprende a botar cocos (segundo árbol), el salto va derecho al coco que rompe una caja, si está de ese lado.
export const util = (m, c) => c.fruta === 'coco' && !c.tomado && !c.fuera && !c.suelta && m.bloques.some((b) => b.fragil && !b.roto && c.x > b.x - 20 && c.x < b.x + b.w + 20 && c.y < b.y);
function alCoco(m, x) {
  const j = m.j; if (m.nivel.id !== 'r1a2' || (j.colg && util(m, j.colg)) || m.frenesi > 0) return null;
  const [hx, hy] = manos(j); let mejor = null;
  for (const c of m.colg) {
    const dx = c.x - hx, dy = c.y - hy, d = Math.hypot(dx, dy); if (d > 520 || dy > 190 || !util(m, c) || (Math.abs(x) > 0.2 && dx * x < 0 && Math.abs(dx) > 50)) continue;
    if (!mejor || d < mejor.d) mejor = { c, d, dx, dy };
  }
  if (!mejor) return null; const { c, dx, dy } = mejor, t = dy > 0 ? (420 + Math.sqrt(420 * 420 + 2 * F.g * dy)) / F.g : lim(Math.sqrt((130 - dy) / 1000) * 0.9, 0.36, 0.72);
  return { coco: c, vx: dx / t, vy: dy / t - (F.g * t) / 2 };
}

// Corrige un poco el ángulo si hay una fruta cerca del camino: en pantalla táctil hace falta.
function afinar(m, s, x = 0) {
  if (s.rayo) return s; const co = alCoco(m, x); if (co) return { ...s, flota: 0, ...co };
  const j = m.j, [hx, hy] = manos(j), v = Math.hypot(s.vx, s.vy), a0 = Math.atan2(s.vx, -s.vy);
  const cerca = m.colg.filter((c) => c !== j.colg && libre(m, c) && !c.suelta && !c.sinBrote &&
    Math.abs(c.x - hx) < 700 && Math.abs(c.y - hy) < 750);
  if (!cerca.length) return s;
  let mejor = null;
  for (const da of [0, 0.05, -0.05, 0.1, -0.1, 0.15, -0.15, 0.2, -0.2]) {
    const vx = Math.sin(a0 + da) * v, vy = -Math.cos(a0 + da) * v;
    const p = trayecto(m, hx, hy, vx, vy, s.flota, 34, 1 / 34);
    let d = 1e9, pica = 0;
    for (const q of m.colg) if (q.clase === 'verdura' && !q.fuera) for (let i = 0; i < p.length; i += 2) if (Math.hypot(p[i] - q.x, p[i + 1] - q.y) < 40) pica = 40;
    for (const c of cerca) {
      const castigo = c.tomado ? 22 : 0;
      for (let i = 0; i < p.length; i += 2) {
        if (c.tomado && i > 1 && p[i + 1] < p[i - 1]) continue; // los brotes solo se agarran al caer
        d = Math.min(d, Math.hypot(p[i] - c.x, p[i + 1] - c.y) + castigo);
      }
    }
    const costo = Math.max(0, d - 14) + Math.abs(da) * 90 + pica;
    if (d < 60 && (!mejor || costo < mejor.costo)) mejor = { costo, vx, vy };
  }
  return mejor ? { ...s, vx: mejor.vx, vy: mejor.vy } : s;
}

// Lo que de verdad pasará al soltarse ahora: camino y fruta a la que llega (la pantalla lo dibuja).
export function apuntar(m, entrada, n = 30, dt = 0.028) {
  const s = afinar(m, salida(m, entrada), entrada.x), [hx, hy] = manos(m.j), r = F.radio * m.hab.radio * 0.9;
  let p;
  if (s.rayo) {
    p = []; let x = hx, y = hy, vy = s.vy;
    for (let i = 0; i < n; i++) { const t = i * dt; vy = Math.min(vy + F.g * (t < s.rayo ? 0.12 : 1) * dt, F.caidaMax); x += s.vx * dt; y += vy * dt; p.push(x, y); }
  } else p = trayecto(m, hx, hy, s.vx, s.vy, s.flota, n, dt);
  const caja = (x, y) => !cruza(m) && m.bloques.some((b) => !b.roto && x > b.x - 14 && x < b.x + b.w + 14 && y > b.y && y < b.y + b.h + 30); // los puntos no atraviesan una caja
  for (let i = 0; i < p.length; i += 2) if (caja(p[i], p[i + 1])) return { p: p.slice(0, i), c: null, justo: s.justo }; else for (const c of m.colg) {
    if (c === m.j.colg || (s.coco && c !== s.coco && c.clase === 'fruta' && !c.dorada) || c.fuera || c.suelta || c.sinBrote || (c.clase === 'fruta' && !libre(m, c)) || (c.tomado && (i < 2 || p[i + 1] < p[i - 1]))) continue;
    if (Math.hypot(p[i] - c.x, p[i + 1] - c.y) < (c.clase === 'verdura' ? 34 : c.tomado ? r * 0.8 : r)) return { p: p.slice(0, i + 2), c, justo: s.justo };
  }
  return { p, c: null, justo: s.justo };
}

// El sol dorado que ya tiene en la mano cuenta aunque el árbol termine antes de soltarlo.
function enMano(m) { const c = m.j.colg; if (c?.dorada && !c.tomado && c.clase === 'fruta') cosechar(m, c, false); }
function terminar(m) { if (m.terminado) return; m.terminado = true; m.tFin = m.t; enMano(m); ev(m, 'completo', {}); }

// En un pedido, la fruta que no toca no da puntos ni cadena. En la primera isla ni siquiera se corta: sirve de agarradera.
const ajena = (m, c) => !!m.nivel.pedido && !c.dorada && c.clase === 'fruta' && c.fruta !== m.nivel.pedido[m.pedido];
const agarradera = (m, c) => m.nivel.region === 1 && !c.tomado && ajena(m, c);
function cosechar(m, c, justo) {
  const f = FRUTAS[c.fruta], otra = ajena(m, c), punto = m.frenesi > 0 ? 'lista' : madurez(m, c);
  c.tomado = true; m.alcance = 0; m.tropiezos = Math.max(0, (m.tropiezos || 0) - 0.5);
  const igual = m.nivel.racha && m.nivel.giro && c.fruta === m.previa && !(m.frenesi > 0); m.previa = c.fruta; // con giro, dos frutas iguales seguidas no suman
  if (igual) { m.racha = 1; ev(m, 'repetida', { x: c.x, y: c.y, fruta: c.fruta }); } else if (!otra) m.combo++;
  m.comboMax = Math.max(m.comboMax, m.combo); m.tCombo = 0; if (m.marea?.v && m.combo > 2) m.marea.y += Math.min(m.combo, 12) * 3;
  m.ultimaFruta = m.t; if (m.panza !== undefined) { const si = m.antojo && c.fruta === m.antojo; m.panza = Math.min(1, m.panza + (c.dorada || si ? 1 : m.antojo ? 0.3 : 0.55)); if (si) { m.puntos += 400; ev(m, 'antojo', { x: c.x, y: c.y }); } if (si || !m.antojo) m.antojo = null; }
  if (m.frenesi > 0) { m.serie++; m.serieF = (m.serieF || 0) + 1; alarga(m, m.serie < 6 ? 0.25 : 0.05); } else { m.cadenaZas = justo ? m.cadenaZas + 1 : 0; sumarJugo(m, c.dorada ? 0.2 : justo ? 0.17 : 0.04); }
  const pts = otra ? 0 : c.rebrote ? 20 : c.dorada ? 1000 : punto === 'pasada' ? 20 : f.puntos * Math.min(m.combo, 10) * (justo ? 2 : 1) * (punto === 'lista' ? 2 : 1);
  m.puntos += pts;
  if (c.dorada) m.doradas++;
  if (m.salva && ++m.salva.n <= 3) ev(m, 'salva', { n: m.salva.n, x: c.x, y: c.y });
  if (m.cor !== undefined) {
    m.comidas = (m.comidas || 0) + 1; if (!m.salva && ++m.cuentaCor >= m.paga) { m.cuentaCor = 0; if (m.cor < m.corTope) cura(m, c.x, c.y); }
    if (c.dorada && m.hab.oro && !m.salva && m.cor < m.corTope) cura(m, c.x, c.y);
  }
  if (!c.extra) { if (m.torre) m.torre.push(c); else m.frutas++; m.turno++; }
  if (c.orden) { m.orden = Math.max(m.orden, c.orden); }
  if (m.hab.cadena && !m.enCadena && m.combo % 3 === 0) { // cada tercera fruta de la cadena se trae a sus vecinas
    m.enCadena = true; const l = m.colg.filter((q) => q.clase === 'fruta' && !q.tomado && !q.fuera && !q.suelta && q !== m.j.colg && q.y > c.y - 90 && Math.hypot(q.x - c.x, q.y - c.y) < 620).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y)).slice(0, 1 + m.hab.cadena);
    for (const q of l) { cosechar(m, q, false); ev(m, 'cadena', { x: c.x, y: c.y, x1: q.x, y1: q.y }); } m.enCadena = false;
  }
  if (m.frenesi > 0 && !m.ultima && !c.dorada && m.sabor > 1) exprimir(m, c);
  if (c.renace) c.vuelve = c.renace; else if (c.extra && !c.dorada && m.nivel.region === 1 && m.nivel.tipo === 'arbol' && !m.nivel.pedido) { c.vuelve = m.frenesi > 0 ? 5 : 7; c.rebrote = true; } // la fruta que no cuenta vuelve a salir: quien se cae no se queda entre ramitas peladas
  if (m.nivel.ambiente.oscuro) m.luces.push({ x: c.x, y: c.y, t: 4 });
  if (m.nivel.pedido) {
    c.vuelve = 5;
    if (m.nivel.pedido[m.pedido] === c.fruta) { m.pedido++; m.puntos += 200; ev(m, 'pedidoSi', { n: m.pedido }); if (m.pedido >= m.nivel.pedido.length) terminar(m); } else if (!c.dorada) ev(m, 'pedidoNo', { fruta: c.fruta });
  }
  m.seguidas.pepino = m.seguidas.brocoli = 0;
  m.seguidas.limon = c.fruta === 'limon' ? m.seguidas.limon + 1 : 0;
  ev(m, 'fruta', { c, fruta: c.fruta, pts, combo: m.combo, justo, x: c.x + c.dx, y: c.y + c.dy });
}

// Quien solo toca, sin apuntar, cae una y otra vez en la misma ramita vacía. A la segunda, el salto lo lleva a la fruta más cercana;
// si no hay ninguna a mano, la ramita lo suelta y baja al suelo.
function repite(m, entrada) {
  const c = m.j.colg; if (c !== m.ramita) { m.ramita = c; m.mismo = 0; m.evita = []; } else m.mismo = (m.mismo || 0) + 1;
  c.visto = (c.visto || 0) + 1; if ((!c.tomado && !agarradera(m, c)) || (m.mismo < 1 && c.visto < 3) || (Math.abs(entrada.x) > 0.15 && (m.nivel.region !== 1 || m.mismo < 1)) || m.frenesi > 0 || m.ultima || m.salva || m.jefe) return null;
  const t = tiroFrenesi(m, entrada, true); if (t) m.evita.push(t.c); else if (Math.abs(entrada.x) <= 0.15) { c.reposo = true; if (m.nivel.region === 1) m.alcance = Math.min(1800, (m.alcance || 560) + 180); } return t; // si ya se intentó y algo estorba, prueba con otra
}

function salirVolando(m, entrada, tiro = null) {
  if (!tiro) tiro = repite(m, entrada);
  const j = m.j, c = j.colg; 
  const s = tiro ? { vx: tiro.vx, vy: tiro.vy, rayo: 0, flota: 0, justo: true } : afinar(m, salida(m, entrada), entrada.x); if (s.coco) tiro = { c: s.coco };
  const f = FRUTAS[c.fruta], era = c.tomado || verde(m, c), ase = agarradera(m, c);
  j.guiado = !!tiro; if (tiro) j.meta = tiro.c; else { const a = apuntar(m, entrada); j.meta = a.c && a.c.clase === 'fruta' ? a.c : null; j.pulgar = undefined; if (m.nivel.region === 1 && j.meta) { j.guiado = true; j.pulgar = Math.abs(entrada.x) > 0.1 ? Math.sign(entrada.x) : 0; } } // en la primera isla, lo que muestran los puntos es lo que pasa aunque el pulgar siga puesto; empujar para otro lado lo cambia
  m.tVuelo = m.t; if (!(m.frenesi > 0)) m.vuelos++; for (const q of m.colg) if (q.clase === 'verdura') q.cerca = 0;
  j.vx = s.vx; j.vy = s.vy; j.rayo = s.rayo; j.flota = s.flota;
  j.doble = (!era && !!f.doble) || !!m.hab.doble; if (!era && f.luz) j.luz = f.luz; if (!era && f.estela) j.estela = f.estela;
  if (Math.abs(s.vx) > 40) j.mira = Math.sign(s.vx);
  j.estado = 'aire'; j.tAire = 9; j.saltando = false;
  c.vy = -520; c.vx = -s.vx * 0.35;
  if (s.justo && !(m.frenesi > 0)) { m.zas++; if (m.hab.susto && m.marea?.v) m.marea.y += m.hab.susto; ev(m, 'zas', { x: j.x, y: j.y - F.manos, brote: era }); }
  ev(m, 'vuelo', { c, brote: era, fuerza: Math.hypot(s.vx, s.vy), rayo: !!s.rayo });
  if (!era && !ase) {
    cosechar(m, c, s.justo);
    if (f.cae) m.cocos.push({ x: c.x + c.dx, y: c.y + c.dy, vx: punteria(m, c.x + c.dx, c.y + c.dy, -s.vx * 0.25), vy: 120, giro: 0, vida: 6, fruta: c.fruta, golpes: 0 });
  }
  if (verde(m, c) && !c.tomado) ev(m, 'verde', { c, x: c.x, y: c.y });
  soltarColgante(m);
  if (m.nivel.vuelos && m.vuelos >= m.nivel.vuelos && !m.terminado && m.frutas < m.total) { m.falla = 0.001; }
}

// Se caen hasta tres frutas de la canasta; si nadie las recoge, vuelven a crecer en su rama.
function perderFrutas(m, n) {
  const j = m.j, T = m.torre; if (T) n = Math.min(6, T.length); // la torre entera se viene abajo
  const mias = T ? T.splice(T.length - n, n) : m.colg.filter((c) => c.tomado && c.clase === 'fruta' && !c.extra && !c.suelta && !c.dorada && !c.robada);
  for (let i = 0; i < n && mias.length; i++) {
    const c = mias.splice(mias.length - 1, 1)[0];
    c.suelta = true; if (!T) m.frutas--;
    m.sueltas.push({ c, fruta: c.fruta, x: j.x, y: j.y - 60, vx: (i - (n - 1) / 2) * 260 + 40, vy: -620 - i * 60, vida: 7, espera: 0.5 });
  }
  if (!T && m.sueltas.length) ev(m, 'cayo', { x: j.x, y: j.y - 60 });
  if (m.nivel.racha) return cuentas(m, 4);
  if (m.combo > 1) ev(m, 'comboRoto', { combo: m.combo });
  m.combo = 0;
}

// En los árboles de collares un tropiezo suelta unas cuentas, no todas.
function cuentas(m, n) { n = Math.min(n, m.combo); if (n) ev(m, 'cuentas', { n, x: m.j.x, y: m.j.y - 70 }); m.combo -= n; m.comboAntes = m.combo; m.racha = 1; }

// Al principio un tropiezo cuesta una fruta; más adelante, dos.
const pierde = (m) => m.ultima || m.cor !== undefined ? 0 : m.nivel.pierde ?? (m.nivel.region === 1 ? 1 : 2);

function morderVerdura(m, c) {
  const j = m.j, v = VERDURAS[c.verdura];
  if (m.frenesi > 0 || m.amigas > 0) { // ¡boing!
    if (!(m.frenesi > 0)) m.amigas--;
    if (m.sabor === 4 && m.frenesi > 0) for (const s of [-1, 0, 1]) m.sueltas.push({ c: null, fruta: 'banana', x: c.x, y: c.y, vx: s * 230, vy: -760 - (s ? 0 : 160), vida: 4, espera: 0.25 });
    c.fuera = 5; m.serie++; m.combo++; m.tCombo = 0; m.puntos += 100 * Math.min(m.serie, 10); alarga(m, 0.2);
    const q = tiroFrenesi(m, { x: m.ex }); j.vy = q ? q.vy : -1180; j.vx = q ? q.vx : (j.x < c.x ? -1 : 1) * 240; j.meta = q?.c; j.estado = 'aire'; j.sup = null; j.tAire = 9; j.flota = j.rayo = 0;
    ev(m, 'boing', { c, verdura: c.verdura, pts: 100 * Math.min(m.serie, 10), x: c.x, y: c.y }); return;
  }
  c.fuera = 5; m.puaj++;
  m.seguidas.limon = 0;
  for (const k of Object.keys(m.seguidas)) if (k !== c.verdura) m.seguidas[k] = 0;
  m.seguidas[c.verdura] = (m.seguidas[c.verdura] || 0) + 1;
  j.efecto = v.efecto; j.tEfecto = v.dura; j.invul = m.cor === undefined ? 0.9 : 1.5;
  j.vy = -640; j.vx = (j.x < c.x ? -1 : 1) * 180; j.estado = 'aire'; j.sup = null; j.flota = 0; j.rayo = 0; j.tAire = 9;
  if (v.efecto === 'fuego') { j.vx = j.mira * 700; j.vy = -500; }
  const seg = m.seguidas[c.verdura];
  // A la tercera seguida ya no duele: es a propósito y abre un secreto.
  if (seg < 2) { m.culpa = ['verdura', c.verdura]; if (m.nivel.limpio) { m.cor = 1; m.yaSalvo = true; } duele(m); perderFrutas(m, pierde(m)); } else { m.combo = 0; }
  ev(m, 'puaj', { c, verdura: c.verdura, seguidas: seg, x: c.x, y: c.y });
  if (seg === 3) ev(m, 'secreto', { cual: c.verdura });
}

// En el árbol sin fin los tropiezos cuestan un corazón, no fruta. La cáscara aguanta el primero de cada piso.
function duele(m) {
  m.golpes = (m.golpes || 0) + 1;
  if (m.cor === undefined || m.terminado || m.fallo || m.salva) return;
  if (m.cascaras > 0) { m.cascaras--; ev(m, 'cascara', { x: m.j.x, y: m.j.y - 60 }); return; }
  m.cor = Math.max(0, m.cor - 1); ev(m, 'corazon', { n: -1, x: m.j.x, y: m.j.y - 60 }); if (m.cor) return;
  // El último salto, una vez por árbol: sale disparado hacia arriba entre una lluvia de fruta, y tres frutas antes de pisar le devuelven un corazón.
  if (m.yaSalvo || !['arbol', 'jefe'].includes(m.nivel.tipo)) { m.fallo = true; ev(m, 'falla', {}); } else { m.yaSalvo = true; m.salva = { n: 0, t: 0 }; ev(m, 'ultimoSalto', { x: m.j.x, y: m.j.y }); }
}
function salvar(m, dt) {
  const q = m.salva, j = m.j; if (!q.t) { if (j.colg) soltarColgante(m); j.viaje = null; j.estado = 'aire'; j.sup = null; j.vy = -1500; j.vx *= 0.4; j.tAire = 9; j.efecto = null; j.tEfecto = 0; j.flota = 0; for (let i = 0; i < 9; i++) m.sueltas.push({ c: null, fruta: ['banana', 'mango', 'coco'][i % 3], x: j.x + (i % 2 ? 1 : -1) * (125 + i * 24), y: j.y - 210 - i * 58, vx: 0, vy: -420, vida: 6, espera: 0, leve: true }); }
  q.t += dt; j.invul = 0.4; if (j.vy > 380) j.vy = 380; if (m.terminado) { m.salva = null; m.cor = 1; return; }
  if (q.n >= 3) { m.salva = null; j.invul = 1.5; cura(m, j.x, j.y - 80); ev(m, 'salvado', { x: j.x, y: j.y - 80 }); } else if (q.t > 0.3 && (j.estado === 'suelo' || (q.t > 7 && j.estado === 'aire'))) { m.salva = null; m.fallo = true; ev(m, 'falla', {}); }
}
function cura(m, x, y) { m.curas = (m.curas || 0) + 1; m.cor = Math.min(m.corTope, m.cor + 1); ev(m, 'corazon', { n: 1, x, y }); }

function golpear(m, x, n = pierde(m)) {
  const j = m.j;
  if (j.invul > 0 || j.viaje || m.frenesi > 0) return;
  m.culpa = [m.jefe ? 'jefe' : m.sombra ? 'sombra' : 'golpe']; duele(m);
  if (j.colg) soltarColgante(m);
  j.invul = m.cor === undefined ? 1.3 : 2.1; j.estado = 'aire'; j.sup = null; j.vy = -620; j.vx = (j.x < x ? -1 : 1) * 330; j.tAire = 9; j.flota = 0; j.rayo = 0;
  perderFrutas(m, n);
  ev(m, 'golpe', { x: j.x, y: j.y - 40 });
}

// La rama firme más alta de las que ya se alcanzaron, aunque se haya subido colgando y sin pisarla.
function ramaAlta(m) {
  let q = m.refugio; if (m.pico === undefined || m.marea?.v || m.vigia) return q;
  for (const s of m.sup) if (s.tipo === 'rama' && !s.quiebra && !s.alt && !s.pulso && !s.cinta && s.p[0][1] > m.pico + 60 && (!q || s.p[0][1] < q[1] - 60)) q = [(s.p[0][0] + s.p.at(-1)[0]) / 2, s.p[0][1]];
  return q;
}

function pisar(m, s, vy) {
  const j = m.j, alto = ramaAlta(m); m.pico = Math.min(m.pico ?? j.y, j.y);
  // Tras una caída larga, Tuca se ofrece a subir a quien quiera volver a la rama más alta que alcanzó. Nunca lo hace sola: a veces se baja a propósito.
  if (alto && m.nivel.tipo === 'arbol' && m.nivel.modo !== 'bajada' && !m.terminado && s.tipo !== 'hongo' && j.y - alto[1] > 420) {
    // Si lo poco que falta no está allá arriba, lleva a la fruta que falta; y si está aquí cerca, no se ofrece.
    const q = faltan(m), lejos = !(m.torre?.length) && q.length && q.length <= 8 && !q.some((c) => Math.hypot(c.x - alto[0], c.y - alto[1]) < 600) && q.sort((a, b) => Math.hypot(a.x - j.x, a.y - j.y) - Math.hypot(b.x - j.x, b.y - j.y))[0];
    if (!lejos) m.rescate ||= { x: alto[0], y: alto[1], t: 12 }; else if (Math.hypot(lejos.x - j.x, lejos.y - j.y) > 380) m.rescate ||= { x: lejos.x, y: lejos.y + F.manos - 70, t: 12, fruta: lejos.fruta };
    // Si abajo ya no queda nada, Tuca sube sola a quien se cayó: volver a trepar un tronco vacío no es jugar.
    if (m.rescate && !m.torre && !m.marea?.v && !faltan(m).some((c) => c.y > alto[1] + 160) && !(m.nivel.pedido || m.nivel.objetivo === 'cajas') && !m.rescate.fruta) m.rescate.sola = 0.35;
  }
  else if (m.rescate && !m.rescate.fruta && j.y < m.rescate.y + 200) m.rescate = null;
  if (s.tipo === 'rama' && !s.quiebra && !s.alt && !s.pulso && !m.rescate) m.refugio = [j.x, j.y];
  if (s.tipo === 'hongo') {
    j.vy = -(s.fuerza || 1350); j.estado = 'aire'; j.tAire = 9; j.flota = 0; s.vh = 900; s.pisada = m.t;
    ev(m, 'hongo', { s, x: j.x, y: j.y });
    return;
  }
  if (m.hab.rebote && vy > 560 && m.saltoAntes) { j.vy = -F.salto * m.hab.salto * 1.38; j.estado = 'aire'; j.tAire = 9; j.sup = null; j.flota = 0; if (m.hab.doble) j.doble = true; ev(m, 'hongo', { s, x: j.x, y: j.y }); return; }
  if (j.estado !== 'suelo') ev(m, 'aterriza', { s, x: j.x, y: j.y, vy });
  j.estado = 'suelo'; j.sup = s; j.vy = 0; j.tSuelo = 0; j.flota = 0; j.doble = false;
  if (s.flex) s.vh += vy * 0.35;
  if (s.tipo === 'suelo') { m.pisoSuelo = true; if (m.tocoRama && m.nivel.caidas) { m.caidas = (m.caidas || 0) + 1; m.tocoRama = false; } } else m.tocoRama = true;
  if (s.tipo === 'rama' && !s.quiebra && (!m.cima || s.p[0][1] < m.cima.p[0][1])) { m.cima = s; if (s.meta && m.nivel.objetivo === 'cima') { if (m.colg.some((c) => c.dorada && !c.tomado && !c.fuera && Math.hypot(c.x - m.j.x, c.y - m.j.y) < 700) && !m.ultima) { m.listas = 1; } else if (!m.ultima) terminar(m); } if (m.nivel.resorte && s.p[0][1] < -450) { if (!m.resorte) ev(m, 'resorteListo', {}); m.resorte = true; } }
  if (s.quiebra && !s.roto) { s.roto = 0.001; ev(m, 'cruje', { s }); }
}

// En la primera isla, y donde hay que romperlas, las cajas se cruzan desde abajo.
const cruza = (m) => m.nivel.objetivo === 'cajas' || (m.nivel.region === 1 && m.nivel.tipo === 'arbol');
function chocarBloques(m, px, py) {
  const j = m.j, w = F.ancho, h = F.alto;
  for (const b of m.bloques) {
    if (b.roto) continue;
    if (j.x + w <= b.x || j.x - w >= b.x + b.w || j.y <= b.y || j.y - h >= b.y + b.h) continue;
    if (cruza(m) && (b.fragil || m.nivel.region === 1 || m.frenesi > 0) && !(py <= b.y + 6 && j.vy >= 0)) continue; // las cajas se cruzan desde abajo, como las ramas: nunca cierran el camino
    if (py <= b.y + 6 && j.vy >= 0) {
      j.y = b.y; pisar(m, b, j.vy);
    } else if (py - h >= b.y + b.h - 8 && j.vy < 0) {
      j.y = b.y + b.h + h + 0.01; j.vy = 60; ev(m, 'cabezazo', { x: j.x, y: b.y + b.h });
    } else {
      if (px <= b.x + b.w / 2) j.x = b.x - w; else j.x = b.x + b.w + w;
      j.vx = 0; j.rayo = 0;
    }
  }
}

// La flor del suelo lanza hasta la rama más alta que ya se pisó: caerse no obliga a repetir todo.
function viajar(m, dt) {
  const j = m.j, v = j.viaje; v.t += dt; const u = Math.min(1, v.t / v.d), a = 1 - u;
  const x = j.x, y = j.y; j.x = v.x0 + (v.x1 - v.x0) * u; j.y = a * a * v.y0 + 2 * a * u * v.yc + u * u * v.y1; j.vx = (j.x - x) / dt; j.vy = (j.y - y) / dt;
  if (u >= 1) { j.viaje = null; j.estado = 'aire'; j.vx = 0; j.vy = 200; j.y -= 6; j.tAire = 9; }
}

export const pideViaje = (m) => (m.nivel.viaje ? Math.ceil(m.colg.filter((c) => c.clase === 'fruta' && !c.dorada).length * (m.nivel.viaje.modo === 'vuela' ? 0.5 : 0.62)) : 0);
// En los viajes el vehículo corre solo: un toque salta (o aletea) y la fruta se recoge al pasar.
function moverCarro(m, e, dt) {
  const j = m.j, v = m.nivel.viaje, q = alturaEn(m.sup[0], Math.min(j.x, m.nivel.x1)) ?? 0, vuela = v.modo === 'vuela';
  j.mira = 1; j.vx = v.v * (1 + Math.min(0.35, j.x / 45000)) + (j.invul > 0.8 ? -120 : 0); j.x += j.vx * dt; j.tAire += dt;
  if (j.tMemoria < F.memoria && (vuela || j.estado === 'suelo' || j.tAire < F.coyote || j.doble)) { if (!vuela && j.estado !== 'suelo' && j.tAire >= F.coyote) j.doble = false; else j.doble = !vuela; j.vy = vuela ? -500 : -900; j.estado = 'aire'; j.tMemoria = 9; j.tAire = 9; j.saltando = !vuela; ev(m, 'viajeSalto', { x: j.x, y: j.y }); }
  if (j.saltando && !e.salto && j.vy < -250) { j.vy *= 0.5; j.saltando = false; }
  if (j.estado !== 'suelo') { j.vy = Math.min(j.vy + (vuela ? 1350 : 2300) * dt, vuela ? 420 : 1000); j.y += j.vy * dt; }
  if (j.y < m.nivel.y0 + 330) { j.y = m.nivel.y0 + 330; j.vy = Math.max(0, j.vy); }
  if (j.y >= q) { j.y = q; if (vuela) { j.vy = -420; } else if (j.estado !== 'suelo') { ev(m, 'aterriza', { s: m.sup[0], x: j.x, y: j.y, vy: j.vy }); j.estado = 'suelo'; j.vy = 0; j.tAire = 0; j.doble = false; } }
  for (const c of m.colg) {
    if (c.tomado || Math.abs(c.x - j.x) > 120) continue; const d = Math.min(Math.hypot(c.x - j.x - 10, c.y + 20 - (j.y - 62)), vuela && c.clase === 'fruta' ? Math.hypot(c.x - j.x, c.y - lim(c.y, j.y - 165, j.y - 5)) : 1e9); // volando, los globos también alcanzan la fruta
    if (c.clase === 'fruta' ? d < (c.dorada ? 100 : 74) : d < 52) { if (c.clase === 'fruta') { cosechar(m, c, false); } else if (j.invul <= 0) { c.tomado = true; c.fuera = 99; j.invul = 1.3; m.puaj++; if (m.combo > 1) ev(m, 'comboRoto', { combo: m.combo }); m.combo = 0; ev(m, 'puaj', { c, verdura: c.verdura, seguidas: 1, x: c.x, y: c.y }); } }
    else if (c.clase === 'fruta' && c.x < j.x - 100 && m.combo) { c.tomado = true; c.perdida = 1; c.fuera = 99; }
  }
  if (j.x > m.nivel.x1 - 500) terminar(m);
}

function moverJugador(m, e, dt) {
  const j = m.j, n = m.nivel, dentro = m.zonas;
  if (n.viaje) { if (m.terminado) { j.x += j.vx * dt; return; } moverCarro(m, e, dt); return; }
  if (j.viaje?.tuca && j.viaje.t > 0.35 && m.toque) { j.viaje = null; j.estado = 'aire'; j.vx = e.x * 260; j.vy = -300; j.tAire = 9; j.tMemoria = 9; j.saltando = false; } // un toque lo baja de Tuca
  if (j.viaje) { viajar(m, dt); return; }
  // Quedan pocas y llevan rato sin caer: Tuca se ofrece a llevar hasta la que falta, para no recorrer todo el árbol otra vez.
  if (!m.rescate && j.estado === 'suelo' && m.t - m.ultimaFruta > 9 && m.t > (m.tBusca || 0) && !m.terminado && !m.ultima && n.tipo === 'arbol' && (n.objetivo || 'todas') === 'todas' && !n.vuelos) {
    m.tBusca = m.t + 1; const f = m.colg.filter((c) => c.clase === 'fruta' && !c.extra && !c.dorada && !c.tomado && (!m.maxOrden || c === turno(m))).sort((a, b) => Math.abs(a.y - j.y) - Math.abs(b.y - j.y));
    if (f.length && (m.maxOrden || f.length <= 8 || m.t - m.ultimaFruta > 16) && Math.hypot(f[0].x - j.x, f[0].y - j.y) > 380) { m.rescate = { x: f[0].x, y: f[0].y + F.manos - 70, t: 9, fruta: f[0].fruta }; m.tBusca = m.t + 20; }
  }
  if (m.rescate) {
    const q = m.rescate; q.t -= dt; if (q.sola && (q.sola -= dt) <= 0) e = { ...e, rescate: 1 };
    if (e.rescate === 1 || e.rescate === true) { j.colg = null; j.viaje = { t: 0, d: 0.9 + Math.abs(j.y - q.y) / 1500, x0: j.x, y0: j.y, x1: q.x, y1: q.y - 12, yc: (j.y + q.y) / 2, tuca: 1 }; j.invul = Math.max(j.invul, j.viaje.d + 0.6); /* montado en Tuca, nada lo pincha */ j.estado = 'aire'; j.sup = null; j.mira = Math.sign(q.x - j.x) || 1; m.rescate = null; m.rescates = (m.rescates || 0) + 1; ev(m, 'rescate', { x: j.x, y: j.y }); return; }
    if (q.t <= 0) { m.rescate = null; if (!q.fruta) { m.refugio = j.sup?.tipo === 'rama' ? [j.x, j.y] : null; m.pico = j.y; } }
  }
  if (m.resorte && j.estado === 'suelo' && j.sup.tipo === 'suelo' && Math.abs(j.x - n.resorte[0]) < 70) {
    const s = m.cima, f = m.altoFruta, ys = s ? s.p[0][1] : 1e9;
    // A la rama más alta que ya se pisó o, si se llegó más lejos, a la fruta más alta.
    const aF = f && f.y < ys - 260, x1 = aF ? f.x : (s.p[0][0] + s.p[s.p.length - 1][0]) / 2, y1 = aF ? f.y + F.manos - 40 : alturaEn(s, x1);
    j.viaje = { t: 0, d: 0.75 + Math.abs(y1 - j.y) / 2600, x0: j.x, y0: j.y, x1, y1: y1 - 12, yc: y1 - 420 }; j.estado = 'aire'; j.sup = null; j.mira = Math.sign(x1 - j.x) || 1; m.tResorte = m.t; ev(m, 'resorte', { x: j.x, y: j.y }); return;
  }
  if (Math.abs(e.x) > 0.15 && j.estado !== 'colgado') j.mira = Math.sign(e.x);
  if ((e.rescate === 2 || ((m.solo || (m.ultima > 0 && !(m.frenesi > 0))) && m.toque && (j.estado !== 'aire' || j.tAire > 0.12))) && beber(m, e)) return;
  if (m.frenesi > 0 && j.estado === 'suelo' && j.tSuelo > 0.12) { // en el frenesí ni el piso lo detiene
    const q = tiroFrenesi(m, e); if (q) { j.vx = q.vx; j.vy = q.vy; j.meta = q.c; j.estado = 'aire'; j.sup = null; j.tAire = 9; j.saltando = false; if (Math.abs(q.vx) > 40) j.mira = Math.sign(q.vx); ev(m, 'salto', { x: j.x, y: j.y }); }
  }

  if (j.estado === 'colgado') {
    const c = j.colg, f = FRUTAS[c.fruta];
    j.tColg += dt;
    c.vy += (f.peso * m.hab.peso - f.k * c.dy - 1.5 * c.vy) * dt;
    c.vx += (e.x * 1900 - f.k * c.dx - 2.2 * c.vx) * dt;
    c.dy += c.vy * dt; c.dx += c.vx * dt;
    const piso = m.sup[0]?.tipo === 'suelo' ? alturaEn(m.sup[0], j.x) : null; if (piso !== null && c.y + c.dy + F.manos > piso - 4 && c.y + F.manos < piso) { c.dy = piso - 4 - F.manos - c.y; if (c.vy > 0) c.vy = 0; } // los pies tocan el suelo, no lo atraviesan
    j.x = c.x + c.dx; j.y = c.y + c.dy + F.manos; j.vx = c.vx; j.vy = c.vy;
    if (Math.abs(e.x) > 0.3) j.mira = Math.sign(e.x);
    if (m.frenesi > 0 && j.tColg > 0.11) { j.tMemoria = 9; salirVolando(m, e, tiroFrenesi(m, e)); return; }
    if (j.tMemoria < F.memoria && j.tColg > 0.03) { j.tMemoria = 9; salirVolando(m, e); return; }
    if (m.nivel.madura && !c.tomado && j.tColg > 0.22 && !(m.frenesi > 0) && madurez(m, c) === 'pasada') { // se deshace en la mano
      j.estado = 'aire'; j.tAire = 9; j.vy = -620; j.vx = e.x * 300; m.combo = 0; cosechar(m, c, false); ev(m, 'plaf', { c, x: c.x, y: c.y }); soltarColgante(m); return;
    }
    const max = m.nivel.id === 'r1a1' && m.frutas < 4 ? 1e3 : (m.nivel.madura ? 7 : m.nivel.ritmo ? 4 : f.prisa || F.colgarMax) * m.hab.colgar * (1 + m.afloja * 0.9);
    if (m.vigia && (m.vigia.mira || m.vigia.aviso)) j.tColg = Math.min(j.tColg, max - 1.8); // la rama aguanta mientras el guardia mira
    if (m.t < m.recien) j.tColg = Math.min(j.tColg, 0.6); // recién vuelto: la fruta espera
    if (m.charla) j.tColg = 0; // mientras alguien habla, la rama espera
    if (j.tColg > max) {
      // La rama se cansa: la fruta se suelta igual, pero con un brinco corto.
      const era = c.tomado;
      j.estado = 'aire'; j.tAire = 9; j.vy = -560; j.vx = e.x * 260; c.vy = -400;
      if (!era) { m.combo = 0; cosechar(m, c, false); if (f.cae) m.cocos.push({ x: c.x + c.dx, y: c.y + c.dy, vx: punteria(m, c.x + c.dx, c.y + c.dy, 0), vy: 120, giro: 0, vida: 6, fruta: c.fruta, golpes: 0 }); }
      ev(m, 'cansada', { c, era }); soltarColgante(m); c.descanso = 1.3;
    }
    return;
  }

  // Horizontal
  const vmax = F.correr * m.hab.correr * (j.efecto === 'fuego' ? 1.7 : j.efecto === 'melena' ? 0.85 : 1);
  if (j.rayo > 0) { j.rayo -= dt; }
  else if (j.estado === 'suelo') {
    const freno = j.efecto === 'resbala' ? 0.16 : 1;
    j.vx = hacia(j.vx, (j.efecto === 'fuego' && !e.x ? j.mira : e.x) * vmax, F.acel * freno * dt);
  } else {
    const meta = e.x * vmax;
    if (((m.frenesi > 0 && !(j.vy > 260 && Math.abs(e.x) > 0.3 && (Math.sign(e.x) !== Math.sign(j.vx) || !directo(m)))) /* si ya cae de largo, el pulgar lo devuelve al árbol */ || (j.guiado && j.vy < 200 && !(j.pulgar !== undefined && Math.abs(e.x) > 0.3 && Math.sign(e.x) !== j.pulgar))) && j.meta) { /* el tiro ya va apuntado */ } else
    // En el aire no se frena la velocidad ganada si se empuja hacia el mismo lado.
    if (Math.abs(j.vx) > vmax && Math.sign(j.vx) === Math.sign(e.x || j.vx)) j.vx = hacia(j.vx, meta, 420 * dt);
    else if (Math.abs(e.x) > 0.1) j.vx = hacia(j.vx, meta, F.acelAire * m.hab.aire * dt);
    else j.vx = hacia(j.vx, 0, 700 * dt);
  }

  // Salto con memoria (se pulsa un poco antes) y coyote (un poco después del borde)
  if (j.tMemoria < F.memoria && (j.estado === 'suelo' || j.tAire < F.coyote)) {
    j.vy = -F.salto * m.hab.salto; j.estado = 'aire'; j.tMemoria = 9; j.tAire = 9; j.saltando = true; if (m.hab.doble) j.doble = true;
    if (j.sup && j.sup.flex) j.sup.vh += 260;
    // En la primera isla, quien brinca y brinca sin alcanzar nada recibe un empujón hasta la fruta más cercana.
    if (n.region === 1 && n.tipo === 'arbol' && !n.rival && !(m.frenesi > 0) && !m.salva && !m.ultima && (m.brincos = (m.brincos || 0) + 1) > 3) {
      if (m.brincos === 4) m.evita = []; const q = tiroFrenesi(m, e, true);
      if (q) { m.evita.push(q.c); j.vx = q.vx; j.vy = q.vy; j.meta = q.c; j.guiado = true; j.saltando = false; j.doble = false; if (Math.abs(q.vx) > 40) j.mira = Math.sign(q.vx); } else { m.brincos = 3; m.evita = []; m.alcance = Math.min(1800, (m.alcance || 560) + 180); }
    }
    j.sup = null; ev(m, 'salto', { x: j.x, y: j.y });
  } else if (j.tMemoria < F.memoria && j.doble && j.estado === 'aire') {
    j.vy = -880; j.doble = false; j.tMemoria = 9; ev(m, 'doble', { x: j.x, y: j.y });
  } else if (j.estado === 'aire' && !j.viaje && j.tMemoria < F.memoria && Math.abs(j.vy) < 260 && dentro.some((z) => (z.tipo === 'burbuja' || (z.tipo === 'viento' && z.vy < 0 && !z.apagado)) && j.x > z.x && j.x < z.x + z.w && Math.abs(j.y - 40 - z.y) < 90)) {
    j.vy = -880; j.brote = 0.3; j.aleteo = false; j.tMemoria = 9; ev(m, 'doble', { x: j.x, y: j.y }); // quien flota en la punta de una corriente también puede saltar: si no, quedaba ahí colgado del aire
  } else if (j.estado === 'aire' && !j.aleteo && j.vy > 60 && j.tMemoria < (m.toque ? F.memoria : 0.4)) {
    // El aletazo: uno por vuelo y solo cayendo (si se tocó un poco antes de caer, también cuenta). Fallar una fruta deja de costar el viaje hasta el suelo.
    j.aleteo = true; j.vy = -700; j.tMemoria = 9;
    // Con el aletazo el cuerpo busca la fruta más cercana hacia donde se empuja: calcula la velocidad que pasa por ella.
    let q = null, d = 420; for (const c of m.colg) if (c.clase === 'fruta' && !c.tomado && !c.fuera && !c.suelta && !(c.descanso > 0) && libre(m, c)) { const dx = c.x - j.x, dy = c.y - (j.y - F.manos), k = Math.hypot(dx, dy * 0.8); if (k < d && dy > -100 && !(e.x && Math.sign(e.x) !== Math.sign(dx) && Math.abs(dx) > 60)) { d = k; q = [dx, dy]; } }
    if (q) { const g = F.g * (n.ambiente.g || 1), t = (700 + Math.sqrt(Math.max(0, 490000 + 2 * g * Math.max(-95, q[1])))) / g; j.vx = lim(q[0] / t, -620, 620); } else if (e.x) j.vx = hacia(j.vx, e.x * F.correr * 1.15, 380); ev(m, 'aleteo', { x: j.x, y: j.y });
  }
  if (j.brote > 0) j.brote -= dt; if (j.estado !== 'aire') j.aleteo = false;
  if (j.saltando && dentro.length && dentro.some((z) => z.tipo === 'agua' && j.x > z.x && j.x < z.x + z.w && j.y - 40 > z.y && j.y - 40 < z.y + z.h)) j.saltando = false; // en el agua un toque es una brazada entera
  if (j.saltando && !e.salto && j.vy < -200 && !m.deUna) { j.vy *= F.corte; j.saltando = false; }
  if (j.vy >= 0) j.saltando = false;

  // Vertical
  const px = j.x, py = j.y;
  if (j.estado === 'aire') {
    let g = F.g * (n.ambiente.g || 1), max = directo(m) ? 4000 : F.caidaMax * (n.ambiente.g ? 0.5 : 1);
    if (j.rayo > 0) g *= 0.12;
    if (j.flota > 0) { j.flota -= dt; if (j.vy > -200) { g *= 0.34; max = 330; } }
    if (j.efecto === 'melena' && j.vy > 0) { max = 300; }
    j.plana = !!(n.ambiente.paraguas && e.salto && j.vy > 0 && j.rayo <= 0); if (j.plana) max = Math.min(max, 200);
    for (const z of dentro) {
      if (j.x < z.x || j.x > z.x + z.w || j.y - 40 < z.y || j.y - 40 > z.y + z.h) continue;
      if (z.tipo === 'viento' && !z.apagado) { j.vx += (z.vx || 0) * dt; if (z.vy) { g += z.vy; max = 500; if (j.vy < -(z.tope || 620)) g = F.g * 0.4; } }
      if (z.tipo === 'agua') { g = 620; max = 210; j.vx *= 1 - 1.4 * dt; j.vy *= 1 - 1.6 * dt; if (j.tMemoria < F.memoria) { j.vy = j.y - 40 < z.y + 90 ? -1000 : -560; j.tMemoria = 9; ev(m, 'nada', { x: j.x, y: j.y }); } }
      if (z.tipo === 'burbuja') { g = -600; max = 200; if (j.vy < -330 && !(j.brote > 0)) j.vy = -330; }
    }
    j.vy = Math.min(j.vy + g * dt, max);
    j.tAire += dt;
  }
  j.x += j.vx * dt;
  if (j.estado === 'aire') j.y += j.vy * dt;

  if (j.x < n.x0 + 30) { j.x = n.x0 + 30; j.vx = Math.max(0, j.vx); }
  if (j.x > n.x1 - 30) { j.x = n.x1 - 30; j.vx = Math.min(0, j.vx); }

  if (j.estado === 'suelo') {
    const s = j.sup;
    if (s.p) {
      const y = s.roto > 1 || s.cerrada ? null : alturaEn(s, j.x);
      // Un escalón más alto que la rodilla es pared
      if (y !== null && y < py - 26 && s.tipo === 'suelo') { j.x = px; j.vx = 0; }
      else if (y === null || y > py + 40) { j.estado = 'aire'; j.tAire = 0; j.sup = null; j.vy = 60; }
      else { j.y = y; if (s.cinta) j.x += s.cinta * dt; }
    } else if (s.roto || j.x + F.ancho < s.x || j.x - F.ancho > s.x + s.w) { j.estado = 'aire'; j.tAire = 0; j.sup = null; j.vy = 60; }
    else j.y = s.y;
  }
  const pasa = directo(m); if (j.estado !== 'colgado' && !pasa) chocarBloques(m, px, py);
  for (const s of m.sup) {
    if (s === j.sup || s.roto > 1 || s.cerrada || (s.tipo !== 'suelo' && (pasa || (j.guiado && j.meta && j.meta.y > alturaEn(s, j.x) - 20 && j.y < j.meta.y + 60)))) continue;
    const y0 = alturaEn(s, px), y1 = alturaEn(s, j.x);
    if (y1 === null) continue;
    if (s.tipo === 'suelo' && j.y > y1 + 26 && (y0 === null || py <= y0 + 1)) { j.x = px; j.vx = 0; continue; }
    if (j.vy >= 0 && j.estado === 'aire' && j.y >= y1 && py <= (y0 ?? y1) + 10) { j.y = y1; pisar(m, s, j.vy); break; }
    // Si casi llega, se encarama: rozar la rama con los pies no debe tirar a nadie.
    if (s.tipo === 'rama' && j.estado === 'aire' && j.vy > -60 && j.vy < 260 && j.y > y1 + 52 && j.y < y1 + 96 && j.tAire > 0.2 && !j.meta && !dentro.length) { j.vy = -Math.sqrt(2 * F.g * (n.ambiente.g || 1) * (j.y - y1 + 8)); j.saltando = false; ev(m, 'encarama', { x: j.x, y: y1 }); break; } // las manos ya pasaron la rama: se impulsa
    if (s.tipo === 'rama' && j.estado === 'aire' && j.vy > -60 && j.vy < 260 && j.y > y1 && j.y < y1 + 52) { j.y = y1; ev(m, 'encarama', { x: j.x, y: y1 }); pisar(m, s, 120); break; }
    if (s.tipo === 'suelo' && j.y > y1 + 1 && j.estado === 'aire' && j.y > y1 + 200) { j.y = y1; j.vy = 0; }
  }
  if (j.y > n.y1 + 200) { j.y = n.inicio[1] - 400; j.x = n.inicio[0]; j.vy = 0; ev(m, 'vuelve', {}); }
}

function moverColgantes(m, dt) {
  const j = m.j; if (m.nivel.viaje) return;
  for (const c of m.colg) {
    if (!c.mov && !c.alt && !c.descanso && !c.fuera && !c.vuelve && !c.vx && !c.vy && !c.dx && !c.dy) continue; // quieta: nada que mover
    if (c.descanso > 0) { c.descanso -= dt; if (c.descanso < 0) c.descanso = 0; }
    if (c.fuera > 0) { c.fuera -= dt; if (c.fuera <= 0) { c.fuera = 0; ev(m, 'reaparece', { c }); } }
    if (c.vuelve > 0 && c.tomado && j.colg !== c) { c.vuelve -= dt; if (c.vuelve <= 0) { c.tomado = false; ev(m, 'rebrota', { c }); } }
    if (c.alt) { const q = m.turno % 2; c.alto = hacia(c.alto || 0, q, dt * 2.6); const u = c.alto * c.alto * (3 - 2 * c.alto); c.x = c.bx + c.alt[0] * u; c.y = c.by + c.alt[1] * u; }
    if (c.mov) {
      const a = (m.t / c.mov.per + (c.mov.fase || 0)) * Math.PI * 2;
      const q = c.clase === 'fruta' ? 1 : 1 - m.afloja * 0.55;
      c.x = c.bx + Math.sin(a) * (c.mov.ax || 0) * q; c.y = c.by + (c.mov.giro ? Math.cos(a) : Math.sin(a)) * (c.mov.ay || 0) * q;
    }
    if (j.colg !== c && (c.dx || c.dy || c.vx || c.vy)) {
      c.vx += (-120 * c.dx - 5 * c.vx) * dt; c.vy += (-120 * c.dy - 5 * c.vy) * dt;
      c.dx += c.vx * dt; c.dy += c.vy * dt;
      if (Math.abs(c.dx) + Math.abs(c.dy) < 0.05 && Math.abs(c.vx) + Math.abs(c.vy) < 0.5) c.dx = c.dy = c.vx = c.vy = 0;
    }
  }
  if (j.estado === 'colgado' || j.viaje) return;
  const [hx, hy] = manos(j), r = F.radio * m.hab.radio * (1 + m.afloja * 0.3) * (m.frenesi > 0 ? 1.35 : 1);
  if (m.jefe?.mareo && j.vy > 0 && m.jefe.y > j.y && Math.abs(m.jefe.x - j.x) < 110) return; // cayéndole al jefe mareado, ninguna rama estorba
  let mejor = null, dm = 1e9;
  for (const c of m.colg) {
    if (Math.abs(c.y - hy) > 460) { if (c.sudor) c.sudor = 0; if (c.cerca === 1) c.cerca = 0; continue; }
    if (c.descanso > 0 || c.fuera > 0) continue;
    if (c.dorada && !c.tomado && j.estado === 'suelo' && Math.hypot(c.x + c.dx - j.x, c.y + c.dy - j.y + 10) < 78) { cosechar(m, c, false); return; } // caminar sobre el sol también lo agarra
    const d = Math.hypot(c.x + c.dx - hx, (c.y + c.dy - hy) * (c.y > hy ? 0.8 : 1)) - (c.dorada ? 20 : m.nivel.region === 1 && c.clase === 'fruta' && !c.tomado ? 16 : 0); // el sol dorado se agarra de los rayos
    if (c.clase === 'verdura') {
      if (d < 260 && !c.sudor) { c.sudor = 1; ev(m, 'sudor', { c }); } else if (d > 340) c.sudor = 0;
      if (m.pin?.est === 'esta' && Math.hypot(c.x - m.pin.cx, c.y - m.pin.cy) < 190) { c.cerca = 0; continue; } // detrás de la piñata las verduras no pican: no se ven
      if (d < (m.frenesi > 0 ? 58 : 30) && j.invul <= 0) { morderVerdura(m, c); return; }
      // Pasar rozando una verdura da puntos: el camino corto es el atrevido.
      if (d < 74 && j.estado === 'aire' && j.invul <= 0) c.cerca = 1;
      else if (c.cerca === 1 && d > 90) { c.cerca = 2; if (c.casiEn === m.ultimaFruta) continue; c.casiEn = m.ultimaFruta; m.casi++; sumarJugo(m, 0.12); m.combo++; m.tCombo = 0; m.puntos += 150; ev(m, 'casi', { c, x: c.x, y: c.y }); } // una vez por verdura hasta la próxima fruta
      continue;
    }
    // El brote que deja una fruta empuja igual que ella (así nunca se corta el camino), pero solo se agarra al caer.
    if (!libre(m, c)) continue;
    if (c.tomado && c !== j.meta && directo(m)) continue; if (m.nivel.id === 'r1a2' && j.guiado && j.estado === 'aire' && c !== j.meta && !c.dorada && j.meta && util(m, j.meta) && j.vy < 520) continue; // va para el coco: nada lo ataja
    if (c.tomado && ((j.vy < 0 && j.meta !== c) || j.estado === 'suelo' || c.suelta || c.sinBrote)) continue;
    if (j.estado === 'suelo' && !c.bajo && d > r * 0.8) continue;
    if (m.nivel.region === 1 && j.guiado && j.meta && c !== j.meta && !c.dorada && j.vy < 0 && m.t - (m.tVuelo || 0) < 0.3) continue; // recién soltado va al que marcó la línea, no al vecino que roza
    const e = d + (c.tomado ? 34 : 0); if (d < r * (c === j.meta && j.guiado && m.nivel.region === 1 ? 1.45 : 1) && e < dm) { dm = e; mejor = c; } // entre un brote vacío y una fruta, la fruta
  }
  if (j.viaje && !j.viaje.tuca) return; // el agua que lo avienta no le regala fruta
  if (mejor) { enganchar(m, mejor); return; }
  // Imán suave: si una fruta queda casi al alcance, el cuerpo se arrima un poco.
  if (j.estado !== 'aire' || j.rayo > 0) return;
  for (const c of m.colg) {
    if (c.clase !== 'fruta' || c.descanso > 0 || c.suelta || !libre(m, c) || (c.tomado && j.vy < 0 && j.meta !== c)) continue;
    const dx = c.x + c.dx - hx, dy = c.y + c.dy - hy;
    if (Math.abs(dx) < 120 && Math.abs(dy) < 120 && dy * j.vy > -9000 && !(m.ex && Math.sign(m.ex) !== Math.sign(dx))) {
      j.vx += dx * 14 * dt; break;
    }
  }
}

// Si el coco iba a caer cerca de una caja, le atina: apuntar es soltarse más o menos encima.
function punteria(m, x, y, vx) {
  let mejor = vx, d = 210;
  for (const b of m.bloques) {
    if (!b.fragil || b.roto || b.y < y + 40 || b.y > y + 1100) continue;
    const t = (Math.sqrt(14400 + 4600 * (b.y - y)) - 120) / 2300, cx = b.x + b.w / 2, e = Math.abs(x + vx * t - cx); if (e < d) { d = e; mejor = (cx - x) / t; }
  }
  return mejor;
}

function moverSueltas(m, dt) {
  const j = m.j;
  const piso = (o, dt2) => {
    if (o.vy < 0) return false;
    for (const s of m.sup) {
      if (s.roto > 1) continue;
      const y = alturaEn(s, o.x);
      if (y !== null && o.y >= y - 2 && o.y - o.vy * dt2 <= y + 12) { o.y = y; return s; }
    }
    for (const b of m.bloques) if (!b.roto && o.x > b.x && o.x < b.x + b.w && o.y >= b.y && o.y - o.vy * dt2 <= b.y + 12) { o.y = b.y; return b; }
    return false;
  };
  for (const o of m.sueltas) {
    o.vida -= dt; o.espera -= dt; o.vy = o.leve ? Math.min(230, o.vy + 700 * dt) : o.vy + 2000 * dt; o.x += o.vx * dt; o.y += o.vy * dt;
    if (piso(o, dt)) { o.vy = -Math.abs(o.vy) * 0.5; if (o.vy > -90) o.vy = 0; o.vx *= 0.85; }
    if (o.espera <= 0 && !(o.leve && j.estado !== 'aire') && Math.abs(o.x - j.x) < (o.leve ? 70 : 46) && Math.abs(o.y - 20 - (j.y - 40)) < 66) {
      o.vida = -1; o.listo = true; if (o.c) { o.c.suelta = false; if (m.torre) m.torre.push(o.c); else m.frutas++; } else { m.puntos += 60; if (m.salva && ++m.salva.n <= 3) ev(m, 'salva', { n: m.salva.n, x: o.x, y: o.y }); } ev(m, 'recoge', { fruta: o.fruta, x: o.x, y: o.y });
    } else if (o.vida <= 0) {
      o.listo = true;
      if (o.c) {
        // Rebrota en el brote más cercano, no abajo del todo: nadie tiene que deshacer el camino.
        o.c.suelta = false; let q = o.c, d = 1e9;
        if (!m.maxOrden) for (const c of m.colg) { if (c.clase !== 'fruta' || !c.tomado || c.suelta || c.extra || c === j.colg || c.robada || m.torre?.includes(c)) continue; const e = Math.hypot(c.x - j.x, c.y - j.y + 200); if (e < d) { d = e; q = c; } }
        q.tomado = false; ev(m, 'rebrota', { c: q });
      }
    }
  }
  m.sueltas = m.sueltas.filter((o) => !o.listo);
  for (const o of m.cocos) {
    o.vida -= dt; o.vy += 2300 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.giro += o.vx * dt * 0.03;
    for (const b of m.bloques) {
      if (b.roto || o.x < b.x - 24 || o.x > b.x + b.w + 24 || o.y < b.y - 6 || o.y > b.y + b.h + 24) continue;
      if (b.fragil) { b.roto = o.dio = true; m.puntos += 200; ev(m, 'rompe', { b }); if (m.nivel.objetivo === 'cajas' && m.bloques.every((q) => !q.fragil || q.roto)) m.listas = true; }
      if (b.golpeable && !o.uso) { o.uso = true; b.golpes = (b.golpes || 0) + 1; ev(m, 'toc', { b, n: b.golpes }); if (b.golpes === 3) ev(m, 'secreto', { cual: b.golpeable }); }
    }
    for (const a of m.andantes) if (!a.aturdido && Math.hypot(a.x - o.x, a.y - 35 - o.y) < 55) { a.aturdido = 4; m.puntos += 300; ev(m, 'cocazo', { a }); }
    const s = piso(o, dt);
    if (s) {
      if (!o.dio && !o.golpes && m.nivel.objetivo === 'cajas') ev(m, 'cocoNada', {});
      if (o.vy > 300) { ev(m, 'cocoBota', { x: o.x, y: o.y, v: o.vy }); if (s.flex) s.vh += o.vy * 0.4; o.golpes++; }
      o.vy = -Math.abs(o.vy) * 0.46; if (o.vy > -80) o.vy = 0;
      if (Math.abs(o.vx) < 60) o.vx = (o.vx < 0 ? -1 : 1) * 60;
      if (o.golpes > 3) o.vida = Math.min(o.vida, 0.4);
    }
  }
  m.cocos = m.cocos.filter((o) => o.vida > 0 && o.y < m.nivel.y1 + 300);
}

function moverAndantes(m, dt) {
  const j = m.j;
  for (const a of m.andantes) {
    if (a.aturdido > 0) { a.aturdido -= dt; if (a.aturdido < 0) a.aturdido = 0; continue; }
    a.x += a.dir * a.v * dt;
    if (a.x < a.a) a.dir = 1; if (a.x > a.b) a.dir = -1;
    const s = m.sup[a.sup]; const y = s ? alturaEn(s, a.x) : null; if (y !== null) a.y = y;
    const dx = Math.abs(j.x - a.x);
    if (dx < 44 && j.y > a.y - 92 && j.y - 70 < a.y && j.estado !== 'colgado') {
      if (j.vy > 60 && j.y < a.y - 26) {
        a.aturdido = 3.5; sumarJugo(m, 0.12); j.vy = -1000; j.tAire = 9; j.estado = 'aire'; j.sup = null; m.puntos += 200; m.combo++; m.tCombo = 0;
        ev(m, 'pisoton', { a, x: a.x, y: a.y });
      } else golpear(m, a.x);
    }
  }
}

// Los pepinos corren con la canasta: aprietan cuando uno se acerca, pero se cansan.
function moverFuga(m, dt) {
  const j = m.j, fin = m.nivel.x1 - 160;
  if (m.nivel.region === 1) { // de vez en cuando el último suelta un coco que rueda: hay que saltarlo
    const f = m.fuga.find((q) => !q.atrapado && !q.cansado && q.x - j.x > 300 && q.x - j.x < 800); m.tCoco = (m.tCoco ?? 3) - (f ? dt : 0);
    if (f && m.tCoco <= 0) { m.tCoco = 2.6; m.tiros.push({ x: f.x - 30, y: f.y, vx: -70, vy: 0, g: 0, max: 0, vida: 5, tipo: 'coco', rueda: true }); ev(m, 'sueltaCoco', { x: f.x, y: f.y - 90, n: (m.nCoco = (m.nCoco || 0) + 1) }); }
  }
  for (const f of m.fuga) {
    if (f.atrapado) continue;
    const gap = f.x - j.x;
    f.susto = gap < 230 && gap > -40 && !f.cansado ? (f.susto || 0) + dt : Math.max(0, (f.susto || 0) - dt * 0.5);
    if (f.susto > 1.3 + f.i * 0.12 + (m.nivel.region === 1 ? -0.1 : 0)) { f.cansado = 1.9; f.susto = 0; ev(m, 'cansancio', { f }); }
    if (f.cansado > 0) f.cansado -= dt; else f.cansado = 0;
    const meta = f.x >= fin - f.i * 70 ? 0 : gap < -40 ? 470 : f.cansado ? (m.nivel.region === 1 ? 130 : 200) : gap > (m.nivel.region === 1 ? 430 : 620) ? (gap > 1100 ? 90 : 190) : gap < 230 ? (m.nivel.region === 1 ? 420 : 395) : m.nivel.region === 1 ? 335 + f.i * 14 : 280;
    f.v = hacia(f.v, meta, 900 * dt); f.x += f.v * dt;
    const piso = alturaEn(m.sup[0], f.x) ?? 0;
    f.brinco -= dt; if (!f.tren && !f.vagon && f.brinco < 0 && f.y >= piso - 1 && f.v > 100) { f.vy = -520; f.brinco = 1.4 + ((f.i * 7 + Math.floor(m.t)) % 5) * 0.35; }
    f.vy += F.g * dt; f.y += f.vy * dt; if (f.y > piso) { f.y = piso; f.vy = 0; }
    if (f.i < m.fuga.length - 1 && f.tren !== undefined || f.vagon !== undefined) { const sig = m.fuga.slice(f.i + 1).some((q) => !q.atrapado); if (sig) continue; }
    // A los vagones hay que caerles encima; quien solo corre contra ellos rebota un poco.
    if ((f.tren || f.vagon) && Math.abs(f.x - j.x) < 95 && f.y - j.y < 95 && !(j.estado === 'aire' && j.vy > 0)) { if (j.estado === 'suelo' && j.x < f.x) { j.vx = Math.min(j.vx, f.v - 160); j.x = Math.min(j.x, f.x - 92); } continue; }
    if (Math.abs(f.x - j.x) < (f.tren || f.vagon ? 95 : 54) && Math.abs(f.y - 40 - (j.y - 45)) < (f.tren || f.vagon ? 125 : 95)) {
      if (f.vagon) for (const q of m.fuga) if (!q.atrapado && q !== f) { q.v = 640; q.susto = 0; q.cansado = 0; } // los demás salen disparados del susto
      f.atrapado = true; f.t = m.t; m.puntos += 1500; if (j.estado === 'aire') { j.vy = -700; } ev(m, 'atrapa', { f, x: f.x, y: f.y, n: m.fuga.filter((q) => q.atrapado).length });
      if (m.fuga.every((q) => q.atrapado)) { m.terminado = true; m.tFin = m.t; enMano(m); ev(m, 'completo', {}); }
    }
  }
}

// Árbol vivo: cada fruta que sale mueve las ramas a su otra posición, con quien esté encima.
function moverRama(m, s, dt) {
  const q = m.turno % 2, a = s.alto || 0; if (a === q && s.base) return;
  s.base ||= s.p.map((p) => [...p]); s.alto = hacia(a, q, dt * 2.6); const f = (v) => v * v * (3 - 2 * v), d = f(s.alto) - f(a), u = f(s.alto);
  s.p = s.base.map(([x, y]) => [x + s.alt[0] * u, y + s.alt[1] * u]);
  if (m.j.sup === s) { m.j.x += s.alt[0] * d; m.j.y += s.alt[1] * d; }
}

// La racha se gasta parado o colgado, nunca en el aire: cada fruta la llena y, si se acaba, el multiplicador baja a la mitad.
function moverRacha(m, dt) {
  const j = m.j; if (m.combo !== m.comboAntes) { if (m.combo > (m.comboAntes || 0)) m.racha = 1; m.comboAntes = m.combo; }
  if (m.t < m.recien) { m.racha = 1; return; } // al volver a un árbol a medias, unos segundos para ubicarse
  if (!m.combo || m.frenesi > 0 || m.ultima || m.terminado || (m.vigia && (m.vigia.mira || m.vigia.aviso))) return;
  if (j.estado === 'suelo') m.racha -= dt / 1.3; else if (j.estado === 'colgado' && j.tColg > 0.9) m.racha -= dt / 3.2; if (m.racha > 0) return;
  if (m.nivel.racha) return cuentas(m, 3);
  if (m.combo > 2) ev(m, 'comboFin', { combo: m.combo }); m.combo = m.combo > 3 ? Math.floor(m.combo / 2) : 0; m.comboAntes = m.combo; m.racha = 0.7;
}

// Dónde va el ciclo de algo que late, de 0 a 1.
export const fase = (m, p) => (m.t / p.per + (p.fase || 0)) % 1;

export function paso(m, e, dt = DT) {
  const j = m.j;
  m.t += dt; m.afloja = hacia(m.afloja || 0, Math.min(1, Math.max(0, (m.tropiezos || 0) - 3) / 4), 0.5 * dt);
  j.tMemoria += dt;
  m.toque = e.salto && !m.saltoAntes; if (m.toque) j.tMemoria = 0;
  if (e.salto || Math.abs(e.x) > 0.2) m.tMano = m.t; m.saltoAntes = e.salto; m.ex = Math.abs(e.x) > 0.3 ? e.x : 0;
  if (j.invul > 0) j.invul -= dt;
  if (m.frenesi <= 0) ultimas(m);
  if (m.frenesi > 0) { if (!j.viaje) m.frenesi -= dt; /* mientras Tuca lo lleva, el jugo espera */ if (m.frenesi <= 0 || m.terminado) { m.frenesi = 0; j.invul = Math.max(j.invul, 0.7); ev(m, 'frenesiFin', { n: m.serieF || 0 }); m.serieF = 0; } }
  if (j.luz > 0) j.luz -= dt;
  if (j.estela > 0) j.estela -= dt;
  if (j.tEfecto > 0) { j.tEfecto -= dt; if (j.tEfecto <= 0) { ev(m, 'finEfecto', { efecto: j.efecto }); j.efecto = null; } }

  if (m.fallo && m.cor === 0) { // sin corazones se despide: un brinco y para abajo, por delante de todo
    if (!m.adios) { m.adios = 1; if (j.colg) soltarColgante(m); j.viaje = null; j.estado = 'aire'; j.sup = null; j.vy = -1050; j.vx = 0; j.invul = 0; } j.vy += F.g * 0.8 * dt; j.y += j.vy * dt; return;
  }
  if (m.salva) salvar(m, dt);
  moverRacha(m, dt);
  moverJugador(m, e, dt);
  moverColgantes(m, dt);
  moverSueltas(m, dt);
  // El imán y la cadena solo se llevan lo que ya quedó a la altura o abajo: la de arriba hace falta para seguir subiendo.
  if (m.hab.iman && j.estado === 'aire') for (const c of m.colg) if (c.clase === 'fruta' && c.y > j.y - 130 && !c.tomado && !c.fuera && !c.suelta && Math.hypot(c.x - j.x, c.y - j.y + 60) < m.hab.iman && c !== j.meta) { cosechar(m, c, false); c.descanso = 0.6; ev(m, 'iman', { c, x: c.x, y: c.y }); }
  if (m.andantes.length) moverAndantes(m, dt);
  if (m.fuga.length) moverFuga(m, dt);
  if (m.lluvia > 0) {
    m.lluvia -= dt; m.tLluvia -= dt;
    if (m.tLluvia <= 0) { m.tLluvia = 0.16; const a = Math.sin(m.t * 91.7) * 330; m.sueltas.push({ c: null, fruta: m.lluviaDe || 'limon', x: j.x + a, y: j.y - 760, vx: 0, vy: 200, vida: 5, espera: 0 }); }
  }

  for (const s of m.sup) {
    if (s.alt) moverRama(m, s, dt);
    if (s.pulso) { const c = fase(m, s.pulso) > s.pulso.abre; if (c !== !!s.cerrada) { s.cerrada = c; ev(m, c ? 'hojaCierra' : 'hojaAbre', { s }); } } // hoja gigante que se abre y se cierra
    if (s.flex || s.tipo === 'hongo') {
      const carga = j.sup === s ? 1500 * m.hab.peso : 0; if (!carga && !s.roto && Math.abs(s.hundido) < 0.01 && Math.abs(s.vh) < 0.1) { s.hundido = s.vh = 0; continue; }
      s.vh += (carga - 170 * s.hundido - 9 * s.vh) * dt; s.hundido += s.vh * dt;
    }
    if (s.roto) {
      s.roto += dt * 1.6;
      if (s.roto > 1 && !s.caida) { s.caida = m.t; ev(m, 'quiebra', { s }); if (j.sup === s) { j.estado = 'aire'; j.sup = null; j.tAire = 0; j.vy = 40; } }
      if (s.roto > 5.5) { s.roto = 0; s.caida = 0; }
    }
  }
  for (const z of m.zonas) {
    if (z.pulso) { const a = fase(m, z.pulso) > z.pulso.abre; if (a !== !!z.apagado) { z.apagado = a; if (!a) ev(m, 'geiser', { z }); } }
    if (z.tipo === 'espina' && j.invul <= 0 && Math.abs(j.x - z.x - z.w / 2) < z.w / 2 + 14 && j.y > z.y && j.y - 70 < z.y + z.h) { golpear(m, z.x + z.w / 2, 1); if (m.afloja > 0.2) { j.vx = (j.mira || 1) * 430; j.vy = -900; } } // la espina cuesta una sola fruta
  }

  if (j.estado === 'suelo') {
    j.tSuelo += dt;
    // Tocar una rama un instante no rompe la cadena.
    if (j.tSuelo > 0.55) { m.cadenaZas = 0; m.seguidas.limon = 0; }
    j.quieto = Math.abs(j.vx) < 5 && !e.salto ? j.quieto + dt : 0;
  } else j.quieto = 0;

  if (m.luces.length) { for (const l of m.luces) l.t -= dt; m.luces = m.luces.filter((l) => l.t > 0); }
  if (m.falla) { m.falla += dt; if (m.falla > 1.6 && m.frutas < m.total && !m.fallo) { m.fallo = true; ev(m, 'falla', {}); } }
  if (!m.fallo && !m.terminado && !m.ultima && ((m.nivel.limite && m.t > m.nivel.limite) || (m.nivel.caidas && m.caidas > m.nivel.caidas))) { m.fallo = true; ev(m, 'falla', {}); }
  if (m.marea) moverMarea(m, dt);
  if (m.torre) entregar(m, dt);
  if (m.ladrones) moverLadrones(m, dt);
  if (m.rastro) moverSombra(m, dt);
  if (m.vigia) moverVigia(m, dt);
  if (m.panza !== undefined) moverPanza(m, dt);
  if (m.nube) moverNube(m, dt);
  if (m.pin || (conPinata(m.nivel) && m.total > 15 && m.frutas >= m.total * 0.5)) moverPinata(m, dt);
  if (m.nivel.racha && !m.terminado && m.combo >= m.nivel.racha[m.collares]) { // un collar listo: el siguiente pide más
    m.collares++; m.puntos += 500 * m.collares; m.combo = m.comboAntes = 0; m.racha = 1; if (m.cor !== undefined && m.cor < m.corTope) cura(m, j.x, j.y - 60);
    ev(m, 'collar', { n: m.collares, de: m.nivel.racha.length, x: j.x, y: j.y - 90 }); if (m.collares >= m.nivel.racha.length) terminar(m);
  }
  if (m.jefe && !m.terminado) moverJefe(m, dt);
  if (m.tiros.length) moverTiros(m, dt);
  const ob = m.nivel.objetivo || 'todas';
  if (!m.terminado && (m.listas || (ob === 'todas' && m.total && m.frutas >= m.total && !m.sueltas.some((o) => o.c)))) { // m.listas: ya no quedan cajas
    // Si quedan doradas a mano, unos segundos de propina para ir por ellas.
    if (!m.ultima && m.doradas < m.totalDoradas && !m.nivel.vuelos) { m.tFin = m.t; if (m.colg.some((c) => c.dorada && !c.tomado && Math.hypot(c.x - j.x, c.y - j.y) < ORO) || m.nivel.region === 1) { m.ultima = 8; ev(m, 'propina', {}); const f = m.colg.filter((c) => c.dorada && !c.tomado && !c.fuera).sort((a, b) => Math.hypot(a.x - j.x, a.y - j.y) - Math.hypot(b.x - j.x, b.y - j.y))[0]; if (f && Math.hypot(f.x - j.x, f.y - j.y) > ORO) { if (j.colg) soltarColgante(m); const y = f.y + 260; j.viaje = { t: 0, d: 0.9 + Math.abs(j.y - y) / 1500, x0: j.x, y0: j.y, x1: f.x, y1: y, yc: (j.y + y) / 2, tuca: 1 }; m.ultima += j.viaje.d; j.invul = Math.max(j.invul, j.viaje.d + 0.6); j.estado = 'aire'; j.sup = null; ev(m, 'rescate', { x: j.x, y: j.y }); } } } // en la primera isla Tuca lo acerca al sol que quedó lejos
    if (m.ultima && !(m.frenesi > 0 && m.ultima >= 8)) m.ultima -= dt;
    if (m.ultima <= 0 || m.doradas >= m.totalDoradas) { const t = m.ultima ? m.tFin || m.t : m.t; terminar(m); m.tFin = t; }
  }
}

// La torre: la fruta viaja en la cabeza y solo cuenta en una canasta. Mientras más alta llega, más vale cada una.
function entregar(m, dt) {
  const j = m.j, T = m.torre; m.tEntrega = (m.tEntrega || 0) - dt;
  if (j.estado !== 'suelo' || !j.sup?.cesto || j.tSuelo < 0.08 || !T.length) { if (m.entrega) { ev(m, 'entregado', { n: m.entrega, x: j.x, y: j.y }); m.entrega = 0; } return; }
  if (m.tEntrega > 0) return;
  const c = T.pop(); m.entrega = (m.entrega || 0) + 1; m.tEntrega = Math.max(0.045, 0.13 - m.entrega * 0.012); m.frutas++; m.puntos += 100 * m.entrega; if (!(m.frenesi > 0) && m.entrega > 2) sumarJugo(m, 0.05);
  ev(m, 'entrega', { n: m.entrega, fruta: c.fruta, x: j.x, y: j.y, s: j.sup });
  if (!T.length) { ev(m, 'entregado', { n: m.entrega, x: j.x, y: j.y }); m.entrega = 0; }
}

// El ladrón: un pepino con costal salta de fruta en fruta. Avisa antes de arrancarla; quien lo toca recupera todo.
function moverLadrones(m, dt) {
  const j = m.j, z = m.nivel.region; if (m.terminado || m.ultima) return;
  for (const l of m.ladrones) {
    if (l.siesta && l.est === 'fuera') l.t = m.t - Math.max(m.ultimaFruta, m.tRobo || 0) > 9 ? 0 : 1e9; // en un árbol tranquilo solo viene cuando uno se duerme
    if (l.siesta) m.tRobo = l.est === 'fuera' ? m.tRobo : m.t;
    l.t -= dt; const ocupadas = m.ladrones.filter((q) => q !== l && q.est !== 'fuera').map((q) => q.c);
    const elegir = () => {
      let q = null, d = 1e9; const libres = l.saco.length < 4; for (const c of m.colg) {
        if (c.clase !== 'fruta' || c.dorada || (c.extra && !m.nivel.sinfin) || c.suelta || c === j.colg || c === l.c || c.mov || ocupadas.includes(c) || (c.tomado ? libres && l.c : !libres)) continue;
        const e = Math.hypot(c.x - (l.c ? l.x : j.x), c.y - (l.c ? l.y : j.y)) + (Math.hypot(c.x - j.x, c.y - j.y) < 230 ? 900 : 0) + Math.abs(c.y - j.y) * 0.4; if (e < d) { d = e; q = c; }
      } return q;
    };
    if (l.est === 'fuera') { if (l.t > 0 || (m.frutas + (m.comidas || 0) < 2 && !l.siesta)) continue; const c = elegir(); if (!c) { l.t = 1; continue; } l.x = c.x < m.nivel.ancho / 2 ? -80 : m.nivel.ancho + 80; l.y = c.y - 250; l.c = c; l.est = 'vuela'; l.x0 = l.x; l.y0 = l.y; l.d = l.t = 1.3; ev(m, 'ladronEntra', { x: c.x, y: c.y }); continue; }
    if (l.est === 'cae') { l.vy += 1900 * dt; l.y += l.vy * dt; l.x += l.vx * dt; if (l.t <= 0) { l.est = 'fuera'; l.t = l.siesta ? 1e9 : Math.max(4, 8 - z * 0.4); l.c = null; } continue; }
    if (l.est === 'vuela') { const u = Math.min(1, 1 - l.t / l.d); l.x = l.x0 + (l.c.x - l.x0) * u; l.y = l.y0 + (l.c.y - l.y0) * u - Math.sin(u * Math.PI) * 170; if (u >= 1) { l.est = 'cuelga'; l.t = l.d = Math.max(1.7, 3 - z * 0.14); } }
    else { l.x = l.c.x; l.y = l.c.y; if (l.t <= 0) {
      if (!l.c.tomado && !l.c.suelta && j.colg !== l.c && l.saco.length < 4) { l.c.tomado = l.c.robada = true; l.saco.push(l.c); ev(m, 'robo', { c: l.c, n: l.saco.length, x: l.x, y: l.y }); }
      const quedan = m.colg.some((c) => c.clase === 'fruta' && (!c.extra || m.nivel.sinfin) && !c.tomado); const c = quedan ? elegir() : null; if (c) { l.x0 = l.x; l.y0 = l.y; l.c = c; l.est = 'vuela'; l.d = l.t = 0.5 + Math.min(0.9, Math.hypot(c.x - l.x, c.y - l.y) / 900); } else { l.t = 1; l.cansado = true; } } }
    if (Math.abs(l.x - j.x) < 74 && Math.abs(l.y + 40 - (j.y - 62)) < 104 && l.y > j.y - 1200) {
      const n = l.saco.length; for (const c of l.saco) { c.robada = false; m.frutas++; m.turno++; } l.saco = []; l.est = 'cae'; l.t = 1.6; l.vy = -760; l.vx = (l.x < j.x ? -1 : 1) * 260; l.cansado = false; m.ultimaFruta = m.t;
      m.puntos += 300 + n * 500; m.combo += 1 + n; m.comboMax = Math.max(m.comboMax, m.combo); m.tCombo = 0; m.atrapados = (m.atrapados || 0) + 1; sumarJugo(m, 0.2 + n * 0.05);
      if (j.estado === 'aire') { j.vy = Math.min(j.vy, -780); j.tAire = 9; } ev(m, 'atrapaLadron', { n, x: l.x, y: l.y });
    }
  }
}

// La sombra repite el camino propio con unos segundos de retraso: quedarse quieto o volver por donde se vino sale caro.
export const SOMBRA_PASO = 1 / 30;
function moverSombra(m, dt) {
  const j = m.j, R = m.rastro, espera = m.nivel.sombra; m.tRastro = (m.tRastro || 0) + dt; if (m.terminado || m.ultima) { m.sombra = null; return; }
  if (m.frutas < 1) return; // da tiempo de leer la regla y arrancar
  if (m.tRastro >= SOMBRA_PASO) { m.tRastro -= SOMBRA_PASO; R.push([j.x, j.y, j.estado, j.mira]); }
  const n = Math.round(espera / SOMBRA_PASO); if (R.length <= n) { m.sombra = null; return; }
  if (R.length > n + 1) R.splice(0, R.length - n - 1); const [x, y, est, mira] = R[0], s = m.sombra;
  if (!s) ev(m, 'sombraSale', { x, y }); m.sombra = { x, y, est, mira, vx: s ? (x - s.x) / dt : 0, vy: s ? (y - s.y) / dt : 0 };
  if (j.invul <= 0 && !j.viaje && !(m.frenesi > 0) && Math.abs(x - j.x) < 36 && Math.abs(y - j.y) < 58) { golpear(m, x, 1); m.rastro = []; m.sombra = null; m.alcances = (m.alcances || 0) + 1; ev(m, 'sombraAlcanza', { x, y }); }
}

// Agua, lava o niebla que sube. Tocarla no acaba el juego: lanza hacia arriba y cuesta fruta.
function moverMarea(m, dt) {
  const q = m.marea, j = m.j; q.t += dt; if (q.t < 0 || m.terminado) return;
  // Si se queda muy atrás, aprieta; si alcanza, afloja: siempre se siente cerca.
  const falta = q.y - j.y, v = q.v * (falta > 900 ? 2.2 : falta < 260 ? 0.75 : 1) * (m.hab.calma || 1) * (q.v ? Math.min(3.4, 1 + Math.max(0, m.t - m.ultimaFruta - 7) * 0.25) : 1); // quien se queda parado la oye venir
  if (q.sigue && m.refugio && q.y > m.refugio[1] + q.sigue) q.y = Math.max(m.refugio[1] + q.sigue, q.y - 700 * dt); // las nubes suben con uno: una caída nunca llega hasta el suelo
  if (q.freno > 0) q.freno -= dt; else q.y = Math.max(q.tope ?? m.nivel.y0, q.y - v * dt);
  if (m.salva && j.y > q.y + 60) { m.salva = null; m.fallo = true; ev(m, 'falla', {}); return; }
  if (j.y > q.y + 14 && j.invul <= 0 && !j.viaje) {
    if (j.colg) soltarColgante(m); j.estado = 'aire'; j.sup = null; j.vx = 0; j.tAire = 9; j.rayo = 0; j.flota = 0; j.invul = 0.9; q.y += q.v ? (m.cor === undefined ? 90 : 300) : 0; q.freno = m.cor === undefined ? 1.3 : 3;
    // Sale disparado hacia la rama seca más cercana: el susto cuesta tiempo, no el árbol.
    let mejor = null, d = 1e9; for (const s of m.sup) { if (s.tipo !== 'rama' || s.quiebra || s.meta) continue; const x = (s.p[0][0] + s.p.at(-1)[0]) / 2, y = alturaEn(s, x), e = Math.abs(x - j.x) * 0.5 + (q.y - y); if (y < q.y - 90 && e < d) { d = e; mejor = [x, y]; } }
    if (m.refugio && (!q.v || m.refugio[1] < q.y - 60)) mejor = m.refugio; // vuelve a la última rama pisada: mojarse nunca adelanta
    if (mejor) j.viaje = { t: 0, d: 0.7 + d / 3000, x0: j.x, y0: j.y, x1: mejor[0], y1: mejor[1] - 12, yc: Math.min(j.y, mejor[1]) - 380 }; else j.vy = -1500;
    m.culpa = [q.tipo]; duele(m); perderFrutas(m, q.v ? pierde(m) : 1); m.quemadas = (m.quemadas || 0) + 1; ev(m, 'marea', { x: j.x, y: j.y });
  }
}

// Luz roja, luz verde: mientras el guardia mira, solo quien cuelga quieto parece una fruta.
function moverVigia(m, dt) {
  const v = m.vigia, j = m.j; v.t += dt; const u = v.t % v.per, antes = v.mira; v.aviso = u > v.per - v.abre - 0.8 && u <= v.per - v.abre; v.mira = u > v.per - v.abre;
  if (v.mira !== antes) ev(m, v.mira ? 'vigiaMira' : 'vigiaDuerme', {});
  if (v.mira && !antes) v.vuela = j.estado === 'aire'; else if (j.estado !== 'aire') v.vuela = false;
  const w = u - (v.per - v.abre), seMueve = j.estado === 'aire' ? !v.vuela : j.estado === 'suelo' && w > 0.4 && Math.abs(j.vx) > 60; // quien ya venía volando se salva
  if (v.mira && w > 0.3 && seMueve && j.invul <= 0 && !j.viaje && !(m.frenesi > 0)) {
    if (v.t < v.per) { if (!v.avisado) { v.avisado = 1; ev(m, 'pillado', { suave: 1 }); } return; } // la primera vez solo avisa
    v.pillado = (v.pillado || 0) + 1; ev(m, 'pillado', {}); j.invul = 1.5; perderFrutas(m, 1); ev(m, 'golpe', { x: j.x, y: j.y - 40 });
    if (j.estado === 'aire' && m.refugio && Math.abs(m.refugio[1] - j.y) < 900) j.viaje = { t: 0, d: 0.6, x0: j.x, y0: j.y, x1: m.refugio[0], y1: m.refugio[1] - 12, yc: Math.min(j.y, m.refugio[1]) - 160 }; else { j.estado = 'aire'; j.sup = null; j.vx = 0; j.vy = -420; j.tAire = 9; } // un susto en el sitio, no una caída
  }
}

// El hambre: la panza se vacía sola y cada fruta la llena un poco más de la mitad. Vacía, cuesta un corazón y vuelve a llenarse.
// Los primeros cuatro segundos no corre, ni durante un viaje, el frenesí o la caída del último salto.
function moverPanza(m, dt) {
  const j = m.j; if (m.terminado || m.fallo || m.salva || j.viaje || m.frenesi > 0 || m.t < 4) return;
  if (m.nivel.giro && !m.antojo && m.panza < 0.72) { // se le antoja una fruta que esté cerca, más arriba y que no sea la de recién
    let d = 1e9; for (const c of m.colg) { const e = Math.abs(Math.hypot(c.x - j.x, c.y - j.y + 200) - 380) + (c.fruta === m.previa ? 900 : 0); if (c.clase === 'fruta' && !c.tomado && !c.dorada && c.y < j.y + 100 && Math.hypot(c.x - j.x, c.y - j.y) < 950 && e < d) { d = e; m.antojo = c.fruta; } }
  }
  const antes = m.panza; m.panza -= dt / (m.nivel.hambre * (1 + (m.afloja || 0) * 0.4));
  if (antes > 0.32 && m.panza <= 0.32) ev(m, 'ruge', { x: j.x, y: j.y - 120 });
  if (m.panza <= 0) { m.panza = 1; m.culpa = ['hambre']; duele(m); m.combo = 0; ev(m, 'hambre', { x: j.x, y: j.y - 60 }); }
}

// La tormenta: una columna de luz marca dónde va a caer el rayo, que apunta a donde uno está. Quien se quita a tiempo puede usarlo:
// toda verdura que quede en la columna se asusta y se esconde un buen rato.
export const RAYO = { ancho: 95, avisa: 1.35 };
function moverNube(m, dt) {
  const j = m.j, q = m.nube, per = m.nivel.tormenta; if (m.terminado || m.fallo || m.ultima) { q.marca = false; return; }
  q.t += dt; q.cae = Math.max(0, q.cae - dt);
  if (!q.marca && q.t > per - RAYO.avisa * (1 + (m.afloja || 0) * 0.5)) { q.marca = true; q.x = j.x; q.x2 = m.nivel.giro ? q.x + (q.x + 330 * j.mira > m.nivel.x1 - 60 || q.x + 330 * j.mira < 60 ? -330 : 330) * j.mira : undefined; /* con giro caen dos: uno encima y otro por delante */ ev(m, 'nubeMarca', { x: q.x, y: j.y }); }
  if (q.t < per) return;
  const dentro = (x, r) => [q.x, q.x2].some((k) => k !== undefined && Math.abs(x - k) < RAYO.ancho + r);
  q.t = 0; q.marca = false; q.cae = 1; let n = 0;
  for (const c of m.colg) if (c.clase === 'verdura' && !c.fuera && dentro(c.x + c.dx, 30) && Math.abs(c.y - j.y) < 700) { c.fuera = 9; n++; m.sustos = (m.sustos || 0) + 1; m.puntos += 150 * n; if (m.frenesi <= 0) sumarJugo(m, 0.15); for (const s of [-1, 1]) m.sueltas.push({ c: null, fruta: 'banana', x: c.x, y: c.y, vx: s * 150, vy: -520, vida: 6, espera: 0.4 }); /* del susto suelta dos bananas */ ev(m, 'verduraRayo', { x: c.x, y: c.y, pts: 150 * n }); }
  const da = dentro(j.x, 0); ev(m, 'rayo', { x: q.x, y: j.y, da, n });
  if (da && j.invul <= 0 && !j.viaje && !(m.frenesi > 0)) { golpear(m, q.x, 0); m.culpa = ['rayo']; }
}

// La piñata: a media cosecha de un árbol largo, Tuca llega volando con una piñata colgada y se queda un rato cerca.
// Cada cabezazo rebota hacia arriba; al tercero se rompe y llueven dulces que se juntan al pasar.
const CON_PINATA = ['normal', 'bajada', 'madura', 'ladron', 'vivo', 'suelo', 'noche', 'impostor', 'sombra', 'ritmo'];
export const conPinata = (n) => n.tipo === 'arbol' && !n.sinfin && CON_PINATA.includes(n.modo) && !/^r1a[1-4]$/.test(n.id);
export const CUERDA = 170;
function moverPinata(m, dt) {
  const j = m.j, n = m.nivel; let p = m.pin;
  if (!p) {
    if (m.terminado || m.fallo || m.ultima || m.salva || j.viaje || m.frenesi > 0) return;
    p = m.pin = { est: 'viene', t: 0, x: j.x - (j.mira || 1) * 620, y: j.y - 760, ang: 0, va: 0, golpes: 0, frio: 0, forma: (n.region + +(n.id.match(/\d+$/)?.[0] || 0)) % 3, dulces: [], n: 0, dir: j.mira || 1 };
    ev(m, 'pinata', { x: j.x, y: j.y });
  }
  if (p.est === 'fin') return;
  p.t += dt; p.frio -= dt; const x0 = p.x;
  if (p.est === 'viene' || p.est === 'esta') {
    if (p.est === 'viene' && p.t > 1.5) p.est = 'esta';
    if (j.estado !== 'aire' || p.est === 'viene') { p.mx = lim(j.x + (j.x > (n.x0 + n.x1) / 2 ? -110 : 110), n.x0 + 110, n.x1 - 110); p.my = j.y - 270 - CUERDA; }
    const k = p.est === 'viene' ? 3.2 : 0.9; p.x += (p.mx - p.x) * Math.min(1, k * dt); p.y += (p.my - p.y) * Math.min(1, k * dt);
    if (p.t > 17 || m.terminado || m.ultima) { p.est = 'seva'; p.t = 0; ev(m, 'pinataAdios', { x: p.x, y: p.y }); }
  } else if (p.est === 'seva' || p.est === 'rota') { p.x += p.dir * 420 * dt; p.y -= 360 * dt; if (p.t > 2 && !p.dulces.length) p.est = 'fin'; }
  p.va += (-26 * p.ang - 1.5 * p.va - (p.x - x0) / dt * 0.004) * dt; p.ang += p.va * dt;
  const cx = (p.cx = p.x - Math.sin(p.ang) * CUERDA), cy = (p.cy = p.y + Math.cos(p.ang) * CUERDA);
  if (p.est === 'esta' && p.frio <= 0 && j.estado === 'aire' && !j.viaje && !m.adios && !m.salva && Math.hypot(cx - j.x, cy - j.y + 55) < 98) {
    const d = Math.abs(j.x - cx) > 6 ? Math.sign(j.x - cx) : -(j.mira || 1); p.golpes++; p.frio = 0.3; p.t = Math.min(p.t, 9); p.va += d * 5.5; p.tG = m.t;
    if (!(m.frenesi > 0)) { j.vy = -880; j.vx = d * 130 + (Math.abs(m.ex) > 0.3 ? m.ex * 60 : 0); j.rayo = 0; j.flota = 0; j.aleteo = false; j.saltando = false; j.meta = null; }
    m.tCombo = 0; m.puntos += 300 * p.golpes; if (!(m.frenesi > 0)) sumarJugo(m, 0.1); ev(m, 'pinataGolpe', { n: p.golpes, x: cx, y: cy });
    if (p.golpes >= 3) {
      p.est = 'rota'; p.t = 0; p.x1 = cx; j.invul = Math.max(j.invul, 3); /* a los dulces sin pincharse */ if (m.cor !== undefined && m.cor < m.corTope) cura(m, cx, cy);
      for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.12 + 0.76 * (i / 11)); p.dulces.push({ i, x: cx, y: cy, vx: Math.cos(a) * (430 + (i % 3) * 130), vy: Math.sin(a) * 640 - 120, t: 0 }); }
      if (p.forma === 1 && !(m.frenesi > 0)) { // el burro patea: uno sale disparado por una fila de dulces
        j.vy = -1650; j.vx = 0; const g = F.g * (n.ambiente.g || 1); p.dulces.forEach((q, i) => { const t = 0.12 + i * 0.047; q.x = j.x + Math.sin(i * 0.9) * 34; q.y = j.y - 55 - 1650 * t + (g * t * t) / 2; q.vx = q.vy = 0; q.quieto = 1; });
      } else if (p.forma === 2) p.dulces.forEach((q, i) => { q.vx = (i % 2 ? 1 : -1) * (90 + (i % 4) * 60); q.vy = -40 - i * 12; q.sube = 1; }); // el pez suelta burbujas: suben y hay que alcanzarlas
      ev(m, 'pinataRota', { x: cx, y: cy, forma: p.forma });
    }
  }
  if (p.dulces.length) {
    for (const q of p.dulces) {
      q.t += dt; q.vy = q.quieto ? (q.t > 1.4 ? 110 : 0) : q.sube ? -58 + Math.sin(q.t * 3 + q.i) * 26 : Math.min(120, q.vy + 900 * dt); q.vx *= 1 - 1.6 * dt; const dx = j.x - q.x, dy = j.y - 55 - q.y, d = Math.hypot(dx, dy) || 1;
      if (q.t > 0.8 && d < 165) { q.x += dx / d * 640 * dt; q.y += dy / d * 640 * dt; } q.x = lim(q.x + q.vx * dt, n.x0 + 30, n.x1 - 30); q.y += q.vy * dt;
      if (q.t > (q.quieto ? 0.04 : 0.55) && d < 66) { q.fue = 1; p.n++; m.puntos += 100 * p.n; ev(m, 'dulce', { n: p.n, x: q.x, y: q.y }); if (p.n === 12) { m.puntos += 2000; ev(m, 'dulcesTodos', { x: j.x, y: j.y }); } } else if (q.t > 8) q.fue = 1;
    }
    p.dulces = p.dulces.filter((q) => !q.fue);
  }
}

// Un jefe: sigue un recorrido, lanza cosas y pierde una vida con cada pisotón (o cocazo).
const RUTAS = {
  flota: (q, t) => [q.cx + Math.sin(t * 0.55) * q.rx, q.cy + Math.sin(t * 0.9 + 1) * q.ry],
  brinca: (q, t) => { const p = 1.7, k = Math.floor(t / p), u = (t % p) / p, a = [0, 2, 1, 3, 1, 2][k % 6] / 3, b = [2, 1, 3, 1, 2, 0][k % 6] / 3, e = u < 0.35 ? 0 : (u - 0.35) / 0.65; return [q.cx - q.rx + 2 * q.rx * (a + (b - a) * e), q.cy - Math.sin(e * Math.PI) * q.ry]; },
  salta: (q, t) => { const p = q.puestos, k = Math.floor(t / 2.6) % p.length; return p[k]; },
  fijo: (q) => [q.cx, q.cy],
};
function moverJefe(m, dt) {
  const q = m.jefe, j = m.j; const u0 = 1 - q.vidas / q.vidas0; if (q.guardia > 0) { q.guardia -= dt; if (q.guardia <= 0 && q.vidas > 0 && q.vidas < q.vidas0) ev(m, 'jefeListo', { x: q.x, y: q.y - q.alto }); } q.t += dt * (1 + u0 * 0.45 + (q.guardia > 0 ? 0.35 : 0)); if (q.golpe > 0) q.golpe -= dt;
  // La que salta se marea en cada tercer puesto: se queda más rato quieta y no tira.
  if (q.ruta === 'salta') { const f = q.t % 2.6, k = Math.floor(q.t / 2.6), mareo = k % 3 === 2 && f > 0.5 && f < 2.3; if (mareo) { q.t -= dt * 0.5; q.tiro = Math.max(q.tiro, 0.4); if (!q.mareo && !(q.guardia > 0)) ev(m, 'jefeListo', { x: q.x, y: q.y - q.alto }); } q.mareo = mareo; }
  const [x, y] = RUTAS[q.ruta || 'flota'](q, q.t); q.vx = (x - q.x) / dt || 0;
  if (q.ruta === 'salta') { q.oculto = q.t % 2.6 < 0.5 || q.t % 2.6 > 2.3; q.x = x; q.y = y; } else { q.x += (x - q.x) * Math.min(1, dt * 6); q.y += (y - q.y) * Math.min(1, dt * 6); }
  q.tiro -= dt;
  if (q.tiro <= 0 && !q.oculto && !(q.ruta === 'salta' && Math.hypot(q.x - j.x, q.y - j.y) < 330) && Math.abs(q.x - j.x) < 900 && Math.abs(q.y - j.y) < 900) {
    q.tiro = (q.cada || 2.4) * (1 + m.afloja * 1.5) * (1 - u0 * 0.35) * (q.guardia > 0 ? 0.55 : 1); const d = Math.sign(j.x - q.x) || 1, n = 1 + Math.floor(u0 * (q.con === 'coco' || q.lento ? 1.5 : 2.4));
    for (let i = 0; i < n; i++) m.tiros.push({ x: q.x, y: q.y - q.alto * 0.6, vx: q.lento ? lim((j.x - q.x) / 4.5, -330, 330) + (i ? (i % 2 ? 1 : -1) * 170 * Math.ceil(i / 2) : 0) : lim((j.x - q.x) / 0.95, -620, 620) + (i ? (i % 2 ? 1 : -1) * 150 * Math.ceil(i / 2) : 0), vy: -420 - i * 90, g: q.lento ? 420 : 1100, max: q.lento ? 150 : 700, vida: q.lento ? 9 : 6, tipo: q.tira || 'brocoli', sigue: q.lento });
    ev(m, 'jefeTira', {});
  }
  // Desde el primer golpe, además, pisotea: dos rodadoras salen por el suelo y hay que saltarlas.
  if (q.vidas < q.vidas0 && !q.oculto && q.ruta !== 'fijo') {
    q.pisa = (q.pisa ?? 3.5) - dt * (q.vidas === 1 ? 1.35 : 1) / (1 + (m.afloja || 0)); if (q.pisa < 1.2 && !q.avisa) { q.avisa = true; ev(m, 'jefeAvisa', { x: q.x, y: q.y - q.alto }); }
    if (q.pisa <= 0) { q.pisa = 6.5; q.avisa = false; for (const s of [-1, 1]) m.tiros.push({ x: q.x + s * 60, y: 0, vx: s * 330, vy: 0, g: 0, max: 0, vida: 3.2, tipo: q.tira || 'brocoli', rueda: true }); ev(m, 'jefePisa', { x: q.x, y: q.y }); }
  }
  if (q.oculto) return;
  // Después de cada golpe se enfurece un rato: rebota a quien le caiga encima y tira más cosas.
  const rebota = () => { if (Math.abs(j.x - q.x) < q.ancho * 0.5 && j.vy > 40 && j.y > q.y - q.alto - 16 && j.y < q.y - q.alto * 0.5 && j.estado === 'aire') { if (q.con === 'coco') { j.vy = -1640; j.vx *= 0.5; } else { j.vy = -1050; j.vx = (j.x < q.x ? -1 : 1) * 520; } j.tAire = 9; ev(m, 'jefeRebota', { x: j.x, y: j.y }); } };
  if (q.golpe > 0 || q.guardia > 0) { rebota(); return; } if (q.con === 'coco') rebota();
  const dx = Math.abs(j.x - q.x), encima = j.y > q.y - q.alto - 20 && j.y < q.y - q.alto * 0.45;
  const dar = () => {
    q.vidas--; q.golpe = 1.2; q.guardia = q.con === 'coco' ? 1.8 : q.vidas0 > 5 ? 2.2 : 3; m.puntos += 1000; ev(m, 'jefeGolpe', { x: q.x, y: q.y - q.alto, vidas: q.vidas });
    if (q.vidas <= 0) terminar(m);
  };
  if (q.con !== 'coco' && dx < q.ancho * 0.55 && encima && j.estado === 'aire' && j.vy > 40) { j.vy = -1250; j.tAire = 9; j.invul = 0.5; dar(); return; }
  if (q.con !== 'pie') for (const o of m.cocos) if (!o.uso && Math.abs(o.x - q.x) < q.ancho * 0.6 && o.y > q.y - q.alto - 30 && o.y < q.y) { o.uso = true; o.vy = -500; dar(); return; }
  if (dx < q.ancho * 0.42 && j.y - 40 < q.y && j.y > q.y - q.alto * 0.4 && j.estado !== 'colgado' && j.invul <= 0) { j.vx = (j.x < q.x ? -1 : 1) * 460; j.vy = -420; j.estado = 'aire'; j.sup = null; j.tAire = 9; j.invul = 0.5; ev(m, 'jefeRebota', { x: j.x, y: j.y }); } // con la flecha encima, chocar solo empuja: lo que duele es lo que tira
}
function moverTiros(m, dt) {
  const j = m.j;
  for (const o of m.tiros) {
    if (o.sigue) o.vx = hacia(o.vx, lim((j.x - o.x) * 2, -150, 150), 260 * dt); // los que flotan lo van buscando
    if (o.rueda) { o.y = (alturaEn(m.sup[0], lim(o.x, m.nivel.x0, m.nivel.x1)) ?? 0) - 26; o.vy = 0; }
    o.vida -= dt; o.vy = Math.min(o.vy + o.g * dt, o.max); o.x += o.vx * dt; o.y += o.vy * dt;
    if (j.invul <= 0 && !j.viaje && Math.hypot(o.x - j.x, o.y - (j.y - 45)) < 48) { o.vida = 0; golpear(m, o.x); ev(m, 'tiroDa', { x: o.x, y: o.y }); }
    if (o.y > m.nivel.y1 + 100) o.vida = 0;
  }
  m.tiros = m.tiros.filter((o) => o.vida > 0);
}

// Resultado del árbol: puntos y hojas (1 terminar, 2 doradas, 3 puntaje meta).
// Un árbol a medias cabe en una foto: lo cortado, lo roto, los puntos y de dónde cuelga. Sirve para salir y seguir después.
// Las carreras, los jefes y los árboles donde algo persigue no se guardan: ahí se empieza de nuevo.
export const guardable = (m) => m.nivel.tipo === 'arbol' && !m.nivel.sinfin && !m.nivel.rival && !m.nivel.racha && !m.nivel.sombra && !m.nivel.hambre && !m.nivel.tormenta && !m.torre && !m.jefe && !m.fuga.length;
const FUERA = ['ultima', 'frenesi', 'falla', 'tFin', 'impulso'];
// Quien cierra parado en una rama que se rompe, o en el aire, vuelve colgado de lo más cercano.
const cercana = (m) => { let b = -1, bd = 620; for (const c of m.colg) if (c.clase === 'fruta' && !c.dorada && !c.fuera && !c.suelta) { const d = Math.hypot(c.x - m.j.x, c.y - m.j.y); if (d < bd) { bd = d; b = c.i; } } return b; };
export function foto(m) {
  if (!guardable(m) || m.terminado || m.fallo || m.ultima || m.salva || !(m.frutas || m.puntos)) return null;
  const n = {}; for (const k in m) if (typeof m[k] === 'number' && Number.isFinite(m[k]) && !FUERA.includes(k)) n[k] = m[k];
  const cortada = (c) => c.tomado && !c.suelta && !c.robada, j = m.j;
  n.frutas = m.colg.filter((c) => c.clase === 'fruta' && !c.extra && cortada(c)).length;
  return { n, a: m.animal, salvo: !!m.yaSalvo, c: m.colg.filter(cortada).map((c) => c.i), r: m.colg.filter((c) => c.rebrote).map((c) => c.i), b: m.bloques.filter((b) => b.roto).map((b) => b.i), x: Math.round(j.x), y: Math.round(j.y), de: j.colg ? j.colg.i : j.sup?.quiebra || !j.sup ? cercana(m) : -1, mar: m.marea ? [Math.round(m.marea.y), m.marea.t] : 0, v: m.colg.filter((c) => c.clase === 'verdura' && c.fuera > 0).map((c) => [c.i, Math.min(c.fuera, 1e6)]), p: m.pin && ['rota', 'seva', 'fin'].includes(m.pin.est) ? 1 : 0 };
}
export function revelar(m, f) {
  Object.assign(m, f.n); m.yaSalvo = f.salvo; for (const i of f.c) if (m.colg[i]) m.colg[i].tomado = true; for (const i of f.r || []) if (m.colg[i]) { m.colg[i].rebrote = true; if (m.colg[i].tomado) m.colg[i].vuelve = 4; } for (const i of f.b) if (m.bloques[i]) m.bloques[i].roto = true;
  for (const [i, t] of f.v || []) if (m.colg[i]) m.colg[i].fuera = t; if (f.p) m.pin = { est: 'fin', t: 9, x: 0, y: 0, cx: 0, cy: 0, ang: 0, va: 0, golpes: 3, frio: 0, forma: 0, dulces: [], n: 0, dir: 1 };
  m.j.x = f.x; m.j.y = f.y; m.j.invul = 1.5; m.recien = m.t + 6; if (m.marea && f.mar) { m.marea.y = Math.max(f.mar[0], f.y + 600); m.marea.t = f.mar[1]; } // el agua espera un poco a quien vuelve
  if (m.colg[f.de]) enganchar(m, m.colg[f.de]);
}

export function resultado(m) {
  const n = m.nivel;
  const tiempo = Math.max(0, Math.round((n.tiempo - m.tFin) * 20));
  const limpio = m.puaj === 0 ? 1000 : 0;
  const puntos = m.puntos + tiempo + limpio, comidas = n.viaje ? m.colg.filter((c) => c.clase === 'fruta' && c.tomado && !c.perdida && !c.dorada).length : 0, pide = pideViaje(m); // en los viajes la primera hoja se gana comiendo
  return { puntos, base: m.puntos, tiempo, limpio, comboMax: m.comboMax, zas: m.zas, segundos: m.tFin, puaj: m.puaj,
    doradas: m.doradas, casi: m.casi, pide, hojas: [comidas >= pide, m.totalDoradas ? m.doradas >= m.totalDoradas : m.puaj === 0, puntos >= n.meta] };
}
