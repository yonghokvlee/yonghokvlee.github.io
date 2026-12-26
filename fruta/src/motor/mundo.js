// Motor del juego: física y reglas, sin pantalla ni sonido.
// Unidades: 1 = 1 px a escala 1; la y crece hacia abajo. (x, y) del jugador son sus pies.
// Avanza en pasos fijos (DT), así los robots de prueba y las repeticiones dan siempre lo mismo.
export const DT = 1 / 120;

export const F = {
  g: 2500, correr: 400, acel: 3800, acelAire: 2300, salto: 970, corte: 0.45,
  caidaMax: 1150, coyote: 0.1, memoria: 0.14, manos: 112, radio: 54, ancho: 22, alto: 84,
  angulo: 0.86, colgarMax: 2.6,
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
    sup: nivel.superficies.map((s, i) => ({ ...s, i, hundido: 0, vh: 0, roto: 0, pisada: 0 })),
    bloques: (nivel.bloques || []).map((b, i) => ({ ...b, i, roto: false })),
    colg: nivel.colgantes.map((c, i) => ({
      ...c, i, bx: c.x, by: c.y, dx: 0, dy: 0, vx: 0, vy: 0, tomado: false, descanso: 0, sudor: 0, fuera: 0,
    })),
    zonas: nivel.zonas || [],
    andantes: (nivel.andantes || []).map((e, i) => ({ ...e, i, dir: e.dir || 1, aturdido: 0 })),
    sueltas: [], cocos: [], lluvia: 0, tLluvia: 0,
    fuga: (nivel.fuga || []).map((f, i) => ({ ...f, i, y: 0, vy: 0, v: 0, atrapado: false, brinco: 1 + i })),
    combo: 0, comboMax: 0, tCombo: 0, puntos: 0, frutas: 0, doradas: 0, puaj: 0, zas: 0,
    seguidas: { pepino: 0, brocoli: 0, limon: 0 }, pisoSuelo: false, ultimaFruta: 0,
  };
  mundo.total = mundo.colg.filter((c) => c.clase === 'fruta' && !c.extra).length;
  mundo.totalDoradas = mundo.colg.filter((c) => c.dorada).length;
  return mundo;
}

const ev = (m, tipo, d) => m.eventos.push({ tipo, t: m.t, ...d });

export function manos(j) { return [j.x, j.y - F.manos]; }

function soltarColgante(m) {
  const c = m.j.colg;
  if (c) { c.descanso = 0.45; m.j.colg = null; }
}

function enganchar(m, c) {
  const j = m.j;
  j.estado = 'colgado'; j.colg = c; j.sup = null; j.tColg = 0; j.rayo = 0; j.flota = 0;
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
  return { sag, w, amp, justo: amp > 16 && e > amp * 0.7 };
}

// Trayectoria aproximada al salir volando (para la ayuda de puntería y los puntos de guía).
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
  const v = f.v * m.hab.fuerza * (b.justo ? 1.2 : 1);
  if (f.rayo) {
    const d = Math.abs(entrada.x) > 0.25 ? Math.sign(entrada.x) : j.mira;
    return { vx: d * v * 0.98, vy: -v * 0.54, rayo: 0.26, flota: 0, justo: b.justo };
  }
  const ang = lim(entrada.x, -1, 1) * F.angulo;
  return { vx: Math.sin(ang) * v, vy: -Math.cos(ang) * v, rayo: 0, flota: f.flota || 0, justo: b.justo };
}

// Corrige un poco el ángulo si hay una fruta cerca del camino: en pantalla táctil hace falta.
function afinar(m, s) {
  if (s.rayo) return s;
  const j = m.j, [hx, hy] = manos(j), v = Math.hypot(s.vx, s.vy), a0 = Math.atan2(s.vx, -s.vy);
  const cerca = m.colg.filter((c) => c !== j.colg && c.clase === 'fruta' && !c.suelta && !c.sinBrote && !c.fuera &&
    Math.abs(c.x - hx) < 700 && Math.abs(c.y - hy) < 750);
  if (!cerca.length) return s;
  let mejor = null;
  for (const da of [0, 0.05, -0.05, 0.1, -0.1, 0.15, -0.15, 0.2, -0.2]) {
    const vx = Math.sin(a0 + da) * v, vy = -Math.cos(a0 + da) * v;
    const p = trayecto(m, hx, hy, vx, vy, s.flota, 34, 1 / 34);
    let d = 1e9;
    for (const c of cerca) {
      const castigo = c.tomado ? 22 : 0;
      for (let i = 0; i < p.length; i += 2) {
        if (c.tomado && i > 1 && p[i + 1] < p[i - 1]) continue; // los brotes solo se agarran al caer
        d = Math.min(d, Math.hypot(p[i] - c.x, p[i + 1] - c.y) + castigo);
      }
    }
    const costo = Math.max(0, d - 14) + Math.abs(da) * 90;
    if (d < 60 && (!mejor || costo < mejor.costo)) mejor = { costo, vx, vy };
  }
  return mejor ? { ...s, vx: mejor.vx, vy: mejor.vy } : s;
}

// Lo que de verdad pasará al soltarse ahora: camino y fruta a la que llega (la pantalla lo dibuja).
export function apuntar(m, entrada, n = 30, dt = 0.028) {
  const s = afinar(m, salida(m, entrada)), [hx, hy] = manos(m.j), r = F.radio * m.hab.radio * 0.9;
  let p;
  if (s.rayo) {
    p = []; let x = hx, y = hy, vy = s.vy;
    for (let i = 0; i < n; i++) { const t = i * dt; vy = Math.min(vy + F.g * (t < s.rayo ? 0.12 : 1) * dt, F.caidaMax); x += s.vx * dt; y += vy * dt; p.push(x, y); }
  } else p = trayecto(m, hx, hy, s.vx, s.vy, s.flota, n, dt);
  for (let i = 0; i < p.length; i += 2) for (const c of m.colg) {
    if (c === m.j.colg || c.fuera || c.suelta || c.sinBrote || (c.tomado && (i < 2 || p[i + 1] < p[i - 1]))) continue;
    if (Math.hypot(p[i] - c.x, p[i + 1] - c.y) < (c.clase === 'verdura' ? 34 : c.tomado ? r * 0.8 : r)) return { p: p.slice(0, i + 2), c, justo: s.justo };
  }
  return { p, c: null, justo: s.justo };
}

function cosechar(m, c, justo) {
  const f = FRUTAS[c.fruta];
  c.tomado = true;
  m.combo++; m.comboMax = Math.max(m.comboMax, m.combo); m.tCombo = 0;
  m.ultimaFruta = m.t;
  const pts = f.puntos * Math.min(m.combo, 10) * (justo ? 2 : 1) * (c.dorada ? 5 : 1);
  m.puntos += pts;
  if (c.dorada) m.doradas++;
  if (!c.extra) m.frutas++;
  m.seguidas.pepino = m.seguidas.brocoli = 0;
  m.seguidas.limon = c.fruta === 'limon' ? m.seguidas.limon + 1 : 0;
  ev(m, 'fruta', { c, fruta: c.fruta, pts, combo: m.combo, justo, x: c.x + c.dx, y: c.y + c.dy });
  if (m.seguidas.limon === 3) ev(m, 'secreto', { cual: 'limones' });
}

function salirVolando(m, entrada) {
  const j = m.j, c = j.colg;
  const s = afinar(m, salida(m, entrada));
  const f = FRUTAS[c.fruta], era = c.tomado;
  j.vx = s.vx; j.vy = s.vy; j.rayo = s.rayo; j.flota = s.flota;
  j.doble = !era && !!f.doble; if (!era && f.luz) j.luz = f.luz; if (!era && f.estela) j.estela = f.estela;
  if (Math.abs(s.vx) > 40) j.mira = Math.sign(s.vx);
  j.estado = 'aire'; j.tAire = 9; j.saltando = false;
  c.vy = -520; c.vx = -s.vx * 0.35;
  if (s.justo) { m.zas++; ev(m, 'zas', { x: j.x, y: j.y - F.manos }); }
  ev(m, 'vuelo', { c, brote: era, fuerza: Math.hypot(s.vx, s.vy), rayo: !!s.rayo });
  if (!era) {
    cosechar(m, c, s.justo);
    if (f.cae) m.cocos.push({ x: c.x + c.dx, y: c.y + c.dy, vx: -s.vx * 0.25, vy: 120, giro: 0, vida: 6, fruta: c.fruta, golpes: 0 });
  }
  soltarColgante(m);
}

// Se caen hasta tres frutas de la canasta; si nadie las recoge, vuelven a crecer en su rama.
function perderFrutas(m, n) {
  const j = m.j;
  const mias = m.colg.filter((c) => c.tomado && c.clase === 'fruta' && !c.extra && !c.suelta && !c.dorada);
  for (let i = 0; i < n && mias.length; i++) {
    const c = mias.splice(mias.length - 1, 1)[0];
    c.suelta = true; m.frutas--;
    m.sueltas.push({ c, fruta: c.fruta, x: j.x, y: j.y - 60, vx: (i - (n - 1) / 2) * 260 + 40, vy: -620 - i * 60, vida: 7, espera: 0.5 });
  }
  if (m.combo > 1) ev(m, 'comboRoto', { combo: m.combo });
  m.combo = 0;
}

// Al principio un tropiezo cuesta una fruta; más adelante, hasta tres.
const pierde = (m) => m.nivel.pierde ?? (m.nivel.region === 1 ? 1 : m.nivel.region < 5 ? 2 : 3);

function morderVerdura(m, c) {
  const j = m.j, v = VERDURAS[c.verdura];
  c.fuera = 5; m.puaj++;
  m.seguidas.limon = 0;
  for (const k of Object.keys(m.seguidas)) if (k !== c.verdura) m.seguidas[k] = 0;
  m.seguidas[c.verdura] = (m.seguidas[c.verdura] || 0) + 1;
  j.efecto = v.efecto; j.tEfecto = v.dura; j.invul = 0.9;
  j.vy = -640; j.vx = (j.x < c.x ? -1 : 1) * 180; j.estado = 'aire'; j.flota = 0; j.rayo = 0; j.tAire = 9;
  if (v.efecto === 'fuego') { j.vx = j.mira * 700; j.vy = -500; }
  const seg = m.seguidas[c.verdura];
  // A la tercera seguida ya no duele: es a propósito y abre un secreto.
  if (seg < 2) perderFrutas(m, pierde(m)); else { m.combo = 0; }
  ev(m, 'puaj', { c, verdura: c.verdura, seguidas: seg, x: c.x, y: c.y });
  if (seg === 3) ev(m, 'secreto', { cual: c.verdura });
}

function golpear(m, x) {
  const j = m.j;
  if (j.invul > 0 || j.viaje) return;
  if (j.colg) soltarColgante(m);
  j.invul = 1.3; j.estado = 'aire'; j.vy = -620; j.vx = (j.x < x ? -1 : 1) * 330; j.tAire = 9; j.flota = 0; j.rayo = 0;
  perderFrutas(m, pierde(m));
  ev(m, 'golpe', { x: j.x, y: j.y - 40 });
}

function pisar(m, s, vy) {
  const j = m.j;
  if (s.tipo === 'hongo') {
    j.vy = -(s.fuerza || 1350); j.estado = 'aire'; j.tAire = 9; j.flota = 0; s.vh = 900; s.pisada = m.t;
    ev(m, 'hongo', { s, x: j.x, y: j.y });
    return;
  }
  if (j.estado !== 'suelo') ev(m, 'aterriza', { s, x: j.x, y: j.y, vy });
  j.estado = 'suelo'; j.sup = s; j.vy = 0; j.tSuelo = 0; j.flota = 0; j.doble = false;
  if (s.flex) s.vh += vy * 0.35;
  if (s.tipo === 'suelo') m.pisoSuelo = true;
  if (s.tipo === 'rama' && !s.quiebra && (!m.cima || s.p[0][1] < m.cima.p[0][1])) { m.cima = s; if (m.nivel.resorte && s.p[0][1] < -450) { if (!m.resorte) ev(m, 'resorteListo', {}); m.resorte = true; } }
  if (s.quiebra && !s.roto) { s.roto = 0.001; ev(m, 'cruje', { s }); }
}

function chocarBloques(m, px, py) {
  const j = m.j, w = F.ancho, h = F.alto;
  for (const b of m.bloques) {
    if (b.roto) continue;
    if (j.x + w <= b.x || j.x - w >= b.x + b.w || j.y <= b.y || j.y - h >= b.y + b.h) continue;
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

function moverJugador(m, e, dt) {
  const j = m.j, n = m.nivel, dentro = m.zonas;
  if (j.viaje) { viajar(m, dt); return; }
  if (m.resorte && j.estado === 'suelo' && j.sup.tipo === 'suelo' && Math.abs(j.x - n.resorte[0]) < 38) {
    const s = m.cima, x1 = (s.p[0][0] + s.p[s.p.length - 1][0]) / 2, y1 = alturaEn(s, x1);
    j.viaje = { t: 0, d: 0.75 + Math.abs(y1 - j.y) / 2600, x0: j.x, y0: j.y, x1, y1: y1 - 12, yc: y1 - 420 }; j.estado = 'aire'; j.sup = null; j.mira = Math.sign(x1 - j.x) || 1; m.tResorte = m.t; ev(m, 'resorte', { x: j.x, y: j.y }); return;
  }
  if (Math.abs(e.x) > 0.15 && j.estado !== 'colgado') j.mira = Math.sign(e.x);

  if (j.estado === 'colgado') {
    const c = j.colg, f = FRUTAS[c.fruta];
    j.tColg += dt;
    c.vy += (f.peso * m.hab.peso - f.k * c.dy - 1.5 * c.vy) * dt;
    c.vx += (e.x * 1900 - f.k * c.dx - 2.2 * c.vx) * dt;
    c.dy += c.vy * dt; c.dx += c.vx * dt;
    j.x = c.x + c.dx; j.y = c.y + c.dy + F.manos; j.vx = c.vx; j.vy = c.vy;
    if (Math.abs(e.x) > 0.3) j.mira = Math.sign(e.x);
    if (j.tMemoria < F.memoria && j.tColg > 0.03) { j.tMemoria = 9; salirVolando(m, e); return; }
    const max = (f.prisa || F.colgarMax) * m.hab.colgar;
    if (j.tColg > max) {
      // La rama se cansa: la fruta se suelta igual, pero con un brinco corto.
      const era = c.tomado;
      j.estado = 'aire'; j.tAire = 9; j.vy = -560; j.vx = e.x * 260; c.vy = -400;
      if (!era) { m.combo = 0; cosechar(m, c, false); }
      ev(m, 'cansada', { c }); soltarColgante(m); c.descanso = 1.3;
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
    // En el aire no se frena la velocidad ganada si se empuja hacia el mismo lado.
    if (Math.abs(j.vx) > vmax && Math.sign(j.vx) === Math.sign(e.x || j.vx)) j.vx = hacia(j.vx, meta, 420 * dt);
    else if (Math.abs(e.x) > 0.1) j.vx = hacia(j.vx, meta, F.acelAire * m.hab.aire * dt);
    else j.vx = hacia(j.vx, 0, 700 * dt);
  }

  // Salto con memoria (se pulsa un poco antes) y coyote (un poco después del borde)
  if (j.tMemoria < F.memoria && (j.estado === 'suelo' || j.tAire < F.coyote)) {
    j.vy = -F.salto * m.hab.salto; j.estado = 'aire'; j.tMemoria = 9; j.tAire = 9; j.saltando = true;
    if (j.sup && j.sup.flex) j.sup.vh += 260;
    j.sup = null; ev(m, 'salto', { x: j.x, y: j.y });
  } else if (j.tMemoria < F.memoria && j.doble && j.estado === 'aire') {
    j.vy = -880; j.doble = false; j.tMemoria = 9; ev(m, 'doble', { x: j.x, y: j.y });
  }
  if (j.saltando && !e.salto && j.vy < -200) { j.vy *= F.corte; j.saltando = false; }
  if (j.vy >= 0) j.saltando = false;

  // Vertical
  const px = j.x, py = j.y;
  if (j.estado === 'aire') {
    let g = F.g * (n.ambiente.g || 1), max = F.caidaMax * (n.ambiente.g ? 0.5 : 1);
    if (j.rayo > 0) g *= 0.12;
    if (j.flota > 0) { j.flota -= dt; if (j.vy > -200) { g *= 0.34; max = 330; } }
    if (j.efecto === 'melena' && j.vy > 0) { max = 300; }
    for (const z of dentro) {
      if (j.x < z.x || j.x > z.x + z.w || j.y - 40 < z.y || j.y - 40 > z.y + z.h) continue;
      if (z.tipo === 'viento') { j.vx += (z.vx || 0) * dt; if (z.vy) { g += z.vy; max = 500; if (j.vy < -(z.tope || 620)) g = F.g * 0.4; } }
      if (z.tipo === 'agua') { g = -900; max = 260; j.vx *= 1 - 1.6 * dt; j.vy *= 1 - 3 * dt; if (j.tMemoria < F.memoria) { j.vy = -760; j.tMemoria = 9; ev(m, 'nada', { x: j.x, y: j.y }); } }
      if (z.tipo === 'burbuja') { g = -600; max = 200; if (j.vy < -330) j.vy = -330; }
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
      const y = s.roto > 1 ? null : alturaEn(s, j.x);
      // Un escalón más alto que la rodilla es pared
      if (y !== null && y < py - 26 && s.tipo === 'suelo') { j.x = px; j.vx = 0; }
      else if (y === null || y > py + 40) { j.estado = 'aire'; j.tAire = 0; j.sup = null; j.vy = 60; }
      else j.y = y;
    } else if (s.roto || j.x + F.ancho < s.x || j.x - F.ancho > s.x + s.w) { j.estado = 'aire'; j.tAire = 0; j.sup = null; j.vy = 60; }
    else j.y = s.y;
  }
  if (j.estado !== 'colgado') chocarBloques(m, px, py);
  for (const s of m.sup) {
    if (s === j.sup || s.roto > 1) continue;
    const y0 = alturaEn(s, px), y1 = alturaEn(s, j.x);
    if (y1 === null) continue;
    if (s.tipo === 'suelo' && j.y > y1 + 26 && (y0 === null || py <= y0 + 1)) { j.x = px; j.vx = 0; continue; }
    if (j.vy >= 0 && j.estado === 'aire' && j.y >= y1 && py <= (y0 ?? y1) + 10) { j.y = y1; pisar(m, s, j.vy); break; }
    if (s.tipo === 'suelo' && j.y > y1 + 1 && j.estado === 'aire' && j.y > y1 + 200) { j.y = y1; j.vy = 0; }
  }
  if (j.y > n.y1 + 200) { j.y = n.inicio[1] - 400; j.x = n.inicio[0]; j.vy = 0; ev(m, 'vuelve', {}); }
}

function moverColgantes(m, dt) {
  const j = m.j;
  for (const c of m.colg) {
    if (c.descanso > 0) c.descanso -= dt;
    if (c.fuera > 0) { c.fuera -= dt; if (c.fuera <= 0) { c.fuera = 0; ev(m, 'reaparece', { c }); } }
    if (c.mov) {
      const a = (m.t / c.mov.per + (c.mov.fase || 0)) * Math.PI * 2;
      c.x = c.bx + Math.sin(a) * (c.mov.ax || 0); c.y = c.by + (c.mov.giro ? Math.cos(a) : Math.sin(a)) * (c.mov.ay || 0);
    }
    if (j.colg !== c && (c.dx || c.dy || c.vx || c.vy)) {
      c.vx += (-120 * c.dx - 5 * c.vx) * dt; c.vy += (-120 * c.dy - 5 * c.vy) * dt;
      c.dx += c.vx * dt; c.dy += c.vy * dt;
      if (Math.abs(c.dx) + Math.abs(c.dy) < 0.05 && Math.abs(c.vx) + Math.abs(c.vy) < 0.5) c.dx = c.dy = c.vx = c.vy = 0;
    }
  }
  if (j.estado === 'colgado' || j.viaje) return;
  const [hx, hy] = manos(j), r = F.radio * m.hab.radio;
  let mejor = null, dm = 1e9;
  for (const c of m.colg) {
    if (c.descanso > 0 || c.fuera > 0) continue;
    const d = Math.hypot(c.x + c.dx - hx, (c.y + c.dy - hy) * (c.y > hy ? 0.8 : 1));
    if (c.clase === 'verdura') {
      if (d < 260 && !c.sudor) { c.sudor = 1; ev(m, 'sudor', { c }); } else if (d > 340) c.sudor = 0;
      if (d < 30 && j.invul <= 0) { morderVerdura(m, c); return; }
      continue;
    }
    // El brote que deja una fruta empuja igual que ella (así nunca se corta el camino), pero solo se agarra al caer.
    if (c.tomado && (j.vy < 0 || j.estado === 'suelo' || c.suelta || c.sinBrote)) continue;
    if (j.estado === 'suelo' && !c.bajo && d > r * 0.8) continue;
    if (d < (c.tomado ? r * 0.8 : r) && d < dm) { dm = d; mejor = c; }
  }
  if (mejor) { enganchar(m, mejor); return; }
  // Imán suave: si una fruta queda casi al alcance, el cuerpo se arrima un poco.
  if (j.estado !== 'aire' || j.rayo > 0) return;
  for (const c of m.colg) {
    if (c.clase !== 'fruta' || c.descanso > 0 || c.suelta || (c.tomado && j.vy < 0)) continue;
    const dx = c.x + c.dx - hx, dy = c.y + c.dy - hy;
    if (Math.abs(dx) < 120 && Math.abs(dy) < 120 && dy * j.vy > -9000 && !(m.ex && Math.sign(m.ex) !== Math.sign(dx))) {
      j.vx += dx * 14 * dt; break;
    }
  }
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
    o.vida -= dt; o.espera -= dt; o.vy += 2000 * dt; o.x += o.vx * dt; o.y += o.vy * dt;
    if (piso(o, dt)) { o.vy = -Math.abs(o.vy) * 0.5; if (o.vy > -90) o.vy = 0; o.vx *= 0.85; }
    if (o.espera <= 0 && Math.abs(o.x - j.x) < 46 && Math.abs(o.y - 20 - (j.y - 40)) < 66) {
      o.vida = -1; o.listo = true; if (o.c) { o.c.suelta = false; m.frutas++; } else m.puntos += 60; ev(m, 'recoge', { fruta: o.fruta, x: o.x, y: o.y });
    } else if (o.vida <= 0) {
      o.listo = true; if (o.c) { o.c.suelta = false; o.c.tomado = false; ev(m, 'rebrota', { c: o.c }); }
    }
  }
  m.sueltas = m.sueltas.filter((o) => !o.listo);
  for (const o of m.cocos) {
    o.vida -= dt; o.vy += 2300 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.giro += o.vx * dt * 0.03;
    for (const b of m.bloques) {
      if (b.roto || o.x < b.x - 24 || o.x > b.x + b.w + 24 || o.y < b.y - 6 || o.y > b.y + b.h + 24) continue;
      if (b.fragil) { b.roto = true; m.puntos += 200; ev(m, 'rompe', { b }); }
      if (b.golpeable && !o.uso) { o.uso = true; b.golpes = (b.golpes || 0) + 1; ev(m, 'toc', { b, n: b.golpes }); if (b.golpes === 3) ev(m, 'secreto', { cual: b.golpeable }); }
    }
    for (const a of m.andantes) if (!a.aturdido && Math.hypot(a.x - o.x, a.y - 35 - o.y) < 55) { a.aturdido = 4; m.puntos += 300; ev(m, 'cocazo', { a }); }
    const s = piso(o, dt);
    if (s) {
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
        a.aturdido = 3.5; j.vy = -1000; j.tAire = 9; j.estado = 'aire'; j.sup = null; m.puntos += 200; m.combo++; m.tCombo = 0;
        ev(m, 'pisoton', { a, x: a.x, y: a.y });
      } else golpear(m, a.x);
    }
  }
}

// Los pepinos corren con la canasta: aprietan cuando uno se acerca, pero se cansan.
function moverFuga(m, dt) {
  const j = m.j, fin = m.nivel.x1 - 160;
  for (const f of m.fuga) {
    if (f.atrapado) continue;
    const gap = f.x - j.x;
    f.susto = gap < 230 && gap > -40 && !f.cansado ? (f.susto || 0) + dt : Math.max(0, (f.susto || 0) - dt * 0.5);
    if (f.susto > 1.3) { f.cansado = 1.7; f.susto = 0; ev(m, 'cansancio', { f }); }
    if (f.cansado > 0) f.cansado -= dt; else f.cansado = 0;
    const meta = f.x >= fin - f.i * 70 ? 0 : gap < -40 ? 470 : f.cansado ? 200 : gap > 760 ? 210 : gap < 230 ? 460 : 335 + f.i * 14;
    f.v = hacia(f.v, meta, 900 * dt); f.x += f.v * dt;
    const piso = alturaEn(m.sup[0], f.x) ?? 0;
    f.brinco -= dt; if (f.brinco < 0 && f.y >= piso - 1 && f.v > 100) { f.vy = -520; f.brinco = 1.4 + ((f.i * 7 + Math.floor(m.t)) % 5) * 0.35; }
    f.vy += F.g * dt; f.y += f.vy * dt; if (f.y > piso) { f.y = piso; f.vy = 0; }
    if (Math.abs(f.x - j.x) < 54 && Math.abs(f.y - 40 - (j.y - 45)) < 95) {
      f.atrapado = true; f.t = m.t; m.puntos += 1500; if (j.estado === 'aire') { j.vy = -700; } ev(m, 'atrapa', { f, x: f.x, y: f.y, n: m.fuga.filter((q) => q.atrapado).length });
      if (m.fuga.every((q) => q.atrapado)) { m.terminado = true; m.tFin = m.t; ev(m, 'completo', {}); }
    }
  }
}

export function paso(m, e, dt = DT) {
  const j = m.j;
  m.t += dt;
  j.tMemoria += dt;
  if (e.salto && !m.saltoAntes) j.tMemoria = 0;
  m.saltoAntes = e.salto; m.ex = Math.abs(e.x) > 0.3 ? e.x : 0;
  if (j.invul > 0) j.invul -= dt;
  if (j.luz > 0) j.luz -= dt;
  if (j.estela > 0) j.estela -= dt;
  if (j.tEfecto > 0) { j.tEfecto -= dt; if (j.tEfecto <= 0) { ev(m, 'finEfecto', { efecto: j.efecto }); j.efecto = null; } }

  moverJugador(m, e, dt);
  moverColgantes(m, dt);
  moverSueltas(m, dt);
  if (m.andantes.length) moverAndantes(m, dt);
  if (m.fuga.length) moverFuga(m, dt);
  if (m.lluvia > 0) {
    m.lluvia -= dt; m.tLluvia -= dt;
    if (m.tLluvia <= 0) { m.tLluvia = 0.16; const a = Math.sin(m.t * 91.7) * 330; m.sueltas.push({ c: null, fruta: 'limon', x: j.x + a, y: j.y - 760, vx: 0, vy: 200, vida: 5, espera: 0 }); }
  }

  for (const s of m.sup) {
    if (s.flex || s.tipo === 'hongo') {
      const carga = j.sup === s ? 1500 * m.hab.peso : 0;
      s.vh += (carga - 170 * s.hundido - 9 * s.vh) * dt; s.hundido += s.vh * dt;
    }
    if (s.roto) {
      s.roto += dt * 1.6;
      if (s.roto > 1 && !s.caida) { s.caida = m.t; ev(m, 'quiebra', { s }); if (j.sup === s) { j.estado = 'aire'; j.sup = null; j.tAire = 0; j.vy = 40; } }
      if (s.roto > 5.5) { s.roto = 0; s.caida = 0; }
    }
  }
  for (const z of m.zonas) {
    if (z.tipo === 'espina' && j.invul <= 0 && Math.abs(j.x - z.x - z.w / 2) < z.w / 2 + 14 && j.y > z.y && j.y - 70 < z.y + z.h) golpear(m, z.x + z.w / 2);
  }

  if (j.estado === 'suelo') {
    j.tSuelo += dt;
    // Tocar una rama un instante no rompe la cadena.
    if (m.combo && j.tSuelo > 0.55) { if (m.combo > 2) ev(m, 'comboFin', { combo: m.combo }); m.combo = 0; m.seguidas.limon = 0; }
    j.quieto = Math.abs(j.vx) < 5 && !e.salto ? j.quieto + dt : 0;
  } else j.quieto = 0;

  if (!m.terminado && m.total && m.frutas >= m.total && !m.sueltas.some((o) => o.c)) {
    m.terminado = true; m.tFin = m.t;
    ev(m, 'completo', {});
  }
}

// Resultado del árbol: puntos y hojas (1 terminar, 2 doradas, 3 puntaje meta).
export function resultado(m) {
  const n = m.nivel;
  const tiempo = Math.max(0, Math.round((n.tiempo - m.tFin) * 20));
  const limpio = m.puaj === 0 ? 1000 : 0;
  const puntos = m.puntos + tiempo + limpio;
  return { puntos, base: m.puntos, tiempo, limpio, comboMax: m.comboMax, zas: m.zas, segundos: m.tFin, puaj: m.puaj,
    doradas: m.doradas, hojas: [true, m.totalDoradas > 0 && m.doradas >= m.totalDoradas, puntos >= n.meta] };
}
