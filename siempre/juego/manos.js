// Otras maneras de cerrar la bolsa, además de empujar: torcerle el cuello, levantarla y soltarla, y tirarle las cosas desde lejos.
import { S, W, x, I, az, lim, mez, rebote, dib, txt, temblar, chispas, flota } from './lienzo.js';
import { PISO, R } from './blando.js';
const BX = W / 2,
  VUELTAS = 3, // vueltas para cerrar
  ALTO = 150; // hasta dónde se levanta
let A = null; // lo que presta juego.js
export const prestar = a => {
  A = a;
};
export const nueva = g => {
  g.gi = g.mm === 'gira' ? { a: 0, gira: 0 } : null;
  g.sa = g.mm === 'salta' ? { h: 0, v: 0, gasta: 0, n: 0 } : null;
  g.pi = g.mm === 'pica' ? { hoyos: [], seca: 0, baja: 0 } : null;
  g.ti = g.mm === 'tira' ? { vuela: [], otra: 2, pedida: 1, t: 0 } : null;
};
export const volando = g => (g.ti ? g.ti.vuela.length : 0);
const lista = g => g.fase === 'mete' && !A.faltan() && !g.cinta.length && !g.viaje;
export const manda = g => (g.gi || g.sa || (g.pi && !g.pi.seca)) && lista(g); // aquí no se empuja con la mano
// Una cosa más: se destuerce el cuello.
export function abre(g) {
  if (g.gi) g.gi.a = g.gi.pide = 0;
  g.w.cuello = null;
  if (g.sa) g.sa.quieta = 0;
}
// ---- dedo ----
export function baja(g, px, py) {
  if (!manda(g)) return false;
  g.toco = 1;
  g.gesto = 0;
  if (g.pi) return (picar(g, px, py), true);
  if (g.gi) {
    g.gi.dedo = { px, py, an: null, y0: py, vuelta: 0, rueda: 1, t: 0 };
    g.gi.abajo = 1;
  } else if (!g.sa.cae && !g.sa.sola) g.sa.dedo = { px, py: py + g.sa.h, y0: py, t: 0 };
  return true;
}
export function mueve(g, px, py) {
  if (g.gi?.abajo && !g.gi.dedo && !(g.gi.susto > 0) && manda(g)) g.gi.dedo = { px, py, an: null }; // sigue dando vueltas después del susto
  const d = g.gi?.dedo;
  if (d) {
    const dx = px - d.px,
      dy = py - d.py;
    if (Math.hypot(dx, dy) < 9) return true;
    // cuenta cuánto dobla el camino del dedo: el círculo sirve en cualquier parte de la pantalla
    const an = Math.atan2(dy, dx);
    if (d.an !== null) {
      let e = an - d.an;
      e -= Math.round(e / 6.283) * 6.283;
      d.vuelta += Math.abs(e);
      if (Math.abs(e) < 1.5) {
        d.suma = lim((d.suma || 0) * 0.9 + e, -2, 2);
        if (Math.abs(d.suma) > 0.5 && Math.sign(e) === Math.sign(d.suma)) {
          g.gi.pide = (g.gi.pide || 0) + Math.abs(e);
          g.gi.lado = Math.sign(e);
        }
      }
    }
    d.an = an;
    d.px = px;
    d.py = py;
    return true;
  }
  if (g.sa?.dedo) {
    if ((py - g.sa.dedo.y0 > 30 || Math.abs(px - g.sa.dedo.px) > 50) && g.sa.h < 8) {
      // empuja para abajo como en las otras, o la mueve de lado: se levanta sola y cae, sin esperar a que quite el dedo
      g.sa.dedo = null;
      g.sa.sola = 0.01;
      return true;
    }
    const h = lim((g.sa.dedo.py - py) * 1.15, 0, ALTO);
    if (((h / 25) | 0) !== ((g.sa.h / 25) | 0)) S.toc();
    g.sa.h = h;
    return true;
  }
  return false;
}
// Dejó el dedo puesto desde antes: al torcer, cuenta desde ahora.
export function sigueDedo(g, px, py) {
  if (g.gi && !g.gi.dedo && !(g.gi.susto > 0)) baja(g, px, py);
}
export function sube(g) {
  if (g.gi) {
    if (g.gi.dedo?.t < 0.3 && !(g.gi.susto > 0)) g.gi.toque = 0.45; // con un toque tuerce un poquito sola
    g.gi.dedo = g.gi.abajo = null;
  }
  if (g.sa?.dedo && g.sa.h < 8) {
    // un toque, o empujar para abajo como en las otras: se levanta sola un poco y cae
    g.sa.dedo = null;
    g.sa.sola = 0.01;
    return;
  }
  if (g.sa?.dedo) {
    g.sa.dedo = null;
    g.sa.cae = 1;
    g.sa.v = 0;
    g.sa.de = g.sa.h;
  }
}
// ---- tirar ----
// Con un toque, sola busca la bolsa donde va en ese momento.
export function lanzar(g, c) {
  g.cinta.splice(g.cinta.indexOf(c), 1);
  g.ti.vuela.push({ c, x0: c.x, y0: c.y, X: BX + (g.dx || 0), t: 0, giro: az(4, 8) });
  S.silbo?.();
  A.llegaOtra();
}
export function tirar(g, c, mx, my, dt) {
  g.ensena = 0;
  const rap = -my / Math.max(dt, 0.016);
  if (my > -26 || rap < 160) return ((g.ensena = 3.5), false); // no salió: se le vuelve a enseñar cómo
  g.cinta.splice(g.cinta.indexOf(c), 1);
  g.ti.vuela.push({ c, x0: c.x, y0: c.y, X: lim(c.x + (mx / -my) * (c.y - g.boca + 40), -30, W + 30), t: 0, giro: az(4, 8) * (mx < 0 ? -1 : 1) });
  S.silbo?.();
  A.llegaOtra();
  return true;
}
const DURA = 0.72;
function vuelo(g, dt) {
  const q = g.ti;
  if (!q) return;
  const mueve = g.fase === 'mete' && !g.extra && (A.faltan() || g.cinta.length) && !g.cartel;
  q.va = (q.va || 0) + ((mueve ? 1 : 0) - (q.va || 0)) * Math.min(1, dt * 4);
  if (mueve) q.t += dt;
  const va = g.dx || 0;
  g.dx = Math.sin(q.t * 1.5) * Math.max(36, W / 2 - g.w.ancho - 8) * q.va;
  if (Math.abs(g.dx) < 0.5) g.dx = 0;
  g.w.lado += lim((va - g.dx) * 40, -500, 500);
  for (const o of [...q.vuela]) {
    o.t += dt;
    const k = o.t / DURA;
    o.x = mez(o.x0, o.X, k);
    o.y = o.y0 + (g.boca - 30 - o.y0) * k - 4 * (190 + (o.y0 - g.boca) * 0.18) * k * (1 - k);
    o.r = o.giro * k;
    if (k < 1) continue;
    q.vuela.splice(q.vuela.indexOf(o), 1);
    const d = o.x - BX - g.dx;
    if (Math.abs(d) < g.w.ancho + 16) {
      A.dentro(o.c, BX + d);
      S.nota(g.w.cs.length * 2);
      chispas(o.x, g.boca - 10, 14, { v: 260 });
      continue;
    }
    // no entró: regresa a la mesa, pero no para siempre
    S.aplastar();
    temblar(5);
    chispas(o.x, g.boca - 10, 10, { v: 240 });
    const suya = o.c.k === g.jefe && !o.c.extra;
    if (o.c.extra || (suya ? q.pedida-- > 0 : q.otra-- > 0)) {
      o.c.x = o.x;
      o.c.y = g.boca;
      o.c.lugar = o.c.extra ? o.c.lugar : ([0, 1, 2].find(z => !g.cinta.some(c => c.lugar === z)) ?? 1);
      g.cinta.push(o.c);
    } else A.perder(o.c, o.x, g.boca);
  }
  // si con el último tiro todo quedó abajo, se amarra sola
  if (lista(g) && !q.vuela.length && !A.m() && !A.mano()) {
    q.fin = A.sale() ? 0 : (q.fin || 0) + dt;
    if (q.fin > 0.7) A.cupo();
  }
}
// ---- torcer ----
function torcer(g, dt) {
  const q = g.gi;
  if (!q) return;
  if (!lista(g)) {
    q.dedo = null;
    if (g.fase === 'mete') g.w.cuello = null;
    return;
  }
  if (g.cartel) return;
  const w = g.w,
    alto = (q.top ??= g.boca - 60);
  if (!q.a && !q.pide) q.top = Math.min(g.boca - 60, A.cima() - 24);
  // con solo dejar el dedo puesto también tuerce, despacio
  if (q.dedo) q.dedo.t += dt;
  if (q.toque > 0) q.toque -= dt;
  if (!q.dedo && q.a > 0.55) q.toque = 0.1; // ya casi: termina sola
  if ((q.dedo && !(q.susto > 0)) || q.toque > 0) {
    q.pide = Math.max(q.pide || 0, dt * 5.5);
    q.lado ||= 1;
  }
  // entre más cerrada, más despacio hay que torcer: si se va recio, se raja
  const da = Math.min(q.pide || 0, dt * 13),
    puede = mez(13.5, 6.5, q.a) * (g.hoy ? Math.max(0.45, 1.12 - w.cs.length * 0.035) : 1);
  if (q.susto > 0) q.susto -= dt;
  q.vel = (q.vel || 0) + (da / Math.max(dt, 0.001) - (q.vel || 0)) * Math.min(1, dt * 7);
  q.fuerza = lim(q.vel / puede, 0, 1.6);
  if (q.fuerza > 1) {
    A.sufre(dt * (q.fuerza - 0.6) * 1.3);
    q.mal = (q.mal || 0) + dt * (q.fuerza - 0.7) * 1.5;
    if (q.mal > 1) {
      q.mal = q.pide = q.vel = 0;
      q.dedo = null;
      q.susto = 0.7;
      q.a *= 0.6;
      return A.rasgar();
    }
  } else q.mal = Math.max(0, (q.mal || 0) - dt);
  q.pide = Math.min((q.pide || 0) - da, 0.8);
  if (da > 0) {
    const antes = q.a;
    q.a = Math.min(1, q.a + da / (6.283 * VUELTAS));
    q.gira += da * (q.lado || 1);
    g.culpa = 0.15;
    if (((antes * 12) | 0) !== ((q.a * 12) | 0)) {
      S.crujir();
      S.nota(((q.a * 12) | 0) + 2);
      navigator.vibrate?.(8);
      const t = A.tope();
      for (const c of w.cs) if (c.chico > 0.6) A.encoger(c, 0.985);
      if (t && t.chico > 0.45) A.encoger(t, 0.965);
    }
    q.pausa = 0;
  } else if (g.n > 15 && !q.dedo && q.a > 0 && q.a < 1 && (q.pausa = (q.pausa || 0) + dt) > 3) {
    q.a = Math.max(0, q.a - dt * 0.06);
    q.gira -= dt * 1.4 * (q.lado || 1);
  }
  w.cuello = q.a > 0 ? mez(alto, g.boca - 34, q.a) : null;
  if (q.a >= 0.94) {
    q.dedo = null;
    A.cupo();
  }
}
// ---- picar la bolsa con agua ----
const HOYOS = 5;
function picar(g, px, py) {
  const q = g.pi,
    an = g.w.ancho - 6;
  if (py > PISO + 30 && py < PISO + 230) py = PISO - 24; // tocó el letrero de abajo
  if (py < g.boca - 20 || py < g.w.agua + 6) {
    // empujó o tocó arriba: el hoyo se abre donde está el puntito
    px = q.ahi ?? BX - an * 0.6;
    py = PISO - 40;
  }
  if (q.hoyos.some(h => Math.hypot(h.x - px, h.y - py) < 16)) return S.toc(); // ahí ya hay uno
  if (py < g.boca - 20 || py > PISO + 30 || Math.abs(px - BX) > an + 40) return void ((g.gesto = 1), A.no(px));
  px = lim(px, BX - an, BX + an);
  py = lim(py, g.boca + 10, PISO - 16);
  if (py < g.w.agua + 6) return void ((g.gesto = 1), A.no(px)); // ahí ya no hay agua
  q.hoyos.push({ x: px, y: py, t: 0 });
  S.pito?.();
  S.chorro();
  temblar(5);
  navigator.vibrate?.(15);
  chispas(px, py, 14, { v: 260, c: ['#8fdcff', '#ffffff'], gota: 1 });
  A.pincha(px, py);
  if (q.hoyos.length > HOYOS) {
    q.hoyos.length = 2;
    A.rasgar();
  }
}
function vaciar(g, dt) {
  const q = g.pi;
  if (!q || q.seca || g.fase !== 'mete') return;
  let v = 0;
  for (const h of q.hoyos) {
    h.t += dt;
    h.sale = lim(((h.y > PISO - 120 ? PISO - 16 : h.y) - g.w.agua) / 150, 0, 1); // un hoyo de abajo la vacía toda
    if (h.sale > 0) v += 20 + 90 * h.sale;
  }
  q.corre = v;
  const fin = PISO - 56;
  if (g.w.agua < fin && v) {
    g.w.agua += Math.min(150, v) * dt;
    q.baja += Math.min(150, v) * dt;
    if ((q.gl = (q.gl || 0) - dt) < 0) {
      q.gl = 0.22;
      S.soplo?.();
    }
  } else if (g.w.agua >= fin) q.baja += 70 * dt; // ya vacía, el plástico se pega
  while (q.baja > 20) {
    q.baja -= 20;
    A.todos(0.99, A.sale() ? 0.95 : 1);
  }
  if (g.w.agua >= fin && lista(g)) {
    q.fin = A.sale() ? 0 : (q.fin || 0) + dt;
    if (q.fin > 0.35) {
      q.seca = 1;
      g.w.agua = PISO + 40;
      A.cupo();
    }
  }
}
export function chorros(g, T) {
  if (!g.pi) return;
  x.lineCap = 'round';
  for (const h of g.pi.hoyos) {
    x.fillStyle = '#0d4a6e';
    x.beginPath();
    x.arc(h.x, h.y, 5.5, 0, 7);
    x.fill();
    if (!(h.sale > 0) || g.pi.seca) continue;
    const s = h.x < BX ? -1 : 1,
      largo = 26 + 70 * h.sale,
      dx = s * largo * (0.35 + Math.abs(h.x - BX) / 150),
      y1 = Math.max(h.y + 60, PISO + 34);
    for (const [an, co] of [
      [11, '#5fc3f0'],
      [5, '#d9f6ff'],
    ]) {
      x.lineWidth = an * (0.55 + 0.45 * h.sale);
      x.strokeStyle = co;
      x.beginPath();
      x.moveTo(h.x, h.y);
      x.quadraticCurveTo(h.x + dx * 0.8, h.y - 6 + 3 * Math.sin(T * 30 + h.x), h.x + dx + 2 * Math.sin(T * 24), y1);
      x.stroke();
    }
    x.fillStyle = '#bfeaffb0';
    x.beginPath();
    x.ellipse(h.x + dx, y1 + 2, 20 + 4 * Math.sin(T * 18), 6, 0, 0, 7);
    x.fill();
  }
}
// ---- levantar y soltar ----
function soltar(g, dt) {
  const q = g.sa;
  if (!q) return;
  if (!lista(g)) {
    q.dedo = null;
    if (g.fase !== 'mete') {
      q.h = 0;
      q.cae = 0;
    }
  }
  if (q.sola) {
    q.sola += dt;
    q.h = ALTO * 0.52 * lim(q.sola / 0.3, 0, 1);
    if (q.sola > 0.36) {
      q.sola = 0;
      q.cae = 1;
      q.v = 0;
      q.de = q.h;
    }
  }
  if (q.cae) {
    q.v += 3600 * dt;
    q.h -= q.v * dt;
    if (q.h <= 0) {
      q.h = q.cae = 0;
      golpe(g, q.de / ALTO);
    }
  }
  q.eco = Math.max(0, (q.eco || 0) - dt * 4);
  if (!lista(g) || q.dedo || q.cae || q.sola || (!q.n && !g.hoy && !g.fuera)) return; // en la de hoy, si nada se sale no hay que acomodar
  q.quieta = A.sale() ? 0 : (q.quieta || 0) + dt;
  if (q.quieta > 0.4) A.cupo();
}
export const dano = p => Math.max(0, p - 0.5) * 1.5; // lo que sufre lo pedido según la altura
function golpe(g, p) {
  const q = g.sa;
  if (p < 0.12) return;
  q.n++;
  q.eco = p;
  S.poner();
  if (p > 0.4) S.derrumbe();
  temblar(4 + p * 18);
  navigator.vibrate?.(20 + p * 40);
  for (const s of [-1, 1])
    chispas(BX + s * g.w.ancho, PISO, 5 + p * 12, { v: 180 + 240 * p, sube: 60, c: ['#eafcff', '#bfe9df', '#ffffff'], gota: 1, d: 0.6 });
  const t = A.tope(),
    f = p > 0.34 ? Math.max(p, 0.7) : p; // desde lo verde ya acomoda bien; más alto solo quiebra
  for (const c of [...g.w.cs]) {
    if (c.chico > 0.52) A.encoger(c, 1 - 0.075 * f);
    for (const z of c.ps) z.vy += 620 * f;
  }
  if (t && t.chico > 0.42) A.encoger(t, 1 - 0.1 * f);
  A.caigan(p);
  if (p < 0.4 && A.sale()) A.corto(); // desde tan abajo casi no acomoda
  if (g.roto && q.n < 2) return;
  // cada golpe gasta el fondo de la bolsa
  q.gasta += 0.15 + 0.12 * p;
  if (q.gasta >= 1) {
    q.gasta = 0;
    A.rasgar();
  }
}
export function simular(g, dt) {
  torcer(g, dt);
  soltar(g, dt);
  vaciar(g, dt);
  vuelo(g, dt);
}
// ---- dibujo ----
const punto = (px, py, r) => {
  x.fillStyle = '#fff';
  x.strokeStyle = '#2a1c3a';
  x.lineWidth = 4;
  x.beginPath();
  x.arc(px, py, r, 0, 7);
  x.fill();
  x.stroke();
};
// El cuello torcido con las asas dando vueltas.
export function cola(g, c1, c2, c3) {
  const q = g.gi,
    y = g.w.cuello;
  if (!q || y == null) return;
  x.save();
  x.translate(BX, y);
  x.lineCap = 'round';
  for (const f of [0, Math.PI]) {
    const c = Math.cos(q.gira + f),
      an = 12 + 30 * Math.abs(c);
    x.save();
    x.scale(c < 0 ? -1 : 1, 1);
    x.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin((q.gira + f) / 2));
    for (const [g1, co] of [
      [15, c3],
      [11, c2],
      [3.5, '#ffffffd0'],
    ]) {
      x.lineWidth = g1;
      x.strokeStyle = co;
      x.beginPath();
      x.moveTo(0, 2);
      x.bezierCurveTo(an * 0.3, -34, an * 1.5, -62, an, -30);
      x.quadraticCurveTo(an * 0.7, -10, 0, 2);
      x.stroke();
    }
    x.restore();
  }
  x.restore();
}
// Los pliegues que se enrollan.
export function pliegues(g, ancho, c3) {
  const q = g.gi,
    y = g.w.cuello;
  if (!q || y == null) return;
  const h = g.boca + 20 - y;
  x.save();
  x.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const f = (((i / 9 + q.gira / 6.283) % 1) + 1) % 1,
      u = (f - 0.5) * 2;
    x.strokeStyle = i % 2 ? '#ffffff90' : c3 + '70';
    x.lineWidth = i % 2 ? 2.4 : 3;
    x.beginPath();
    x.moveTo(BX + u * 7, y);
    x.quadraticCurveTo(BX + u * 16 + 26 * q.a, y + h * 0.4, BX + lim(u + 0.35 * q.a, -1, 1) * ancho, y + h);
    x.stroke();
  }
  x.restore();
}
export function encima(g, T, { C, sil, brillo, L }) {
  for (const o of g.ti?.vuela || []) {
    const c = o.c;
    if (c.k === g.jefe && !c.extra) brillo(o.x, o.y, 70);
    dib(C[c.k][0], o.x, o.y, sil(c.k).w * mez(0.95, 0.8, o.t / DURA), { r: o.r });
  }
}
// Una mano que señala: la punta del dedo queda en (px, py).
const indice = (px, py, e = 1) => {
  x.save();
  x.translate(px, py);
  x.rotate(-0.25);
  x.scale(e, e);
  x.beginPath();
  x.roundRect(-9, -6, 18, 46, 9);
  x.roundRect(-9, 24, 44, 34, 12);
  x.lineJoin = 'round';
  x.lineWidth = 8;
  x.strokeStyle = '#2a1c3a';
  x.stroke();
  x.fillStyle = '#ffd9b0';
  x.fill();
  x.lineWidth = 2.5;
  x.strokeStyle = '#c98f62';
  x.beginPath();
  for (const i of [13, 24]) {
    x.moveTo(i, 30);
    x.lineTo(i, 44);
  }
  x.stroke();
  x.restore();
};
export function guia(g, T, { L, letra, baj }) {
  if (g.cartel || letra) return;
  if (g.gesto > 0) g.gesto -= 0.016;
  const salta = { e: 1 + (g.gesto > 0 ? 0.07 * Math.abs(Math.sin(T * 14)) : 0) }; // el letrero brinca si el gesto no era ese
  if (g.ti && g.cinta.some(c => !c.extra) && g.fase === 'mete' && ((g.ensena -= 0.016) > 0 || (!g.toco && !g.tiro))) {
    const c = g.cinta.find(q => !q.extra && Math.abs(q.x - q.nx) < 8);
    if (c && !A.m()) {
      const t = (T * 0.9) % 1,
        k = lim(t * 1.7, 0, 1);
      if (t < 0.8) punto(mez(c.x, BX + (g.dx || 0), k * 0.5), mez(c.y, c.y - 170, k * k), 15);
    }
    txt(L.tira, BX, 728 - baj, 30);
    return;
  }
  if (!manda(g)) return;
  if (g.pi) {
    const q = g.pi;
    if (!q.corre) {
      const t = (T * 1.1) % 1,
        k = t < 0.5 ? 0 : 1;
      q.ahi ??= [-0.6, 0.6, -0.2, 0.2, -0.85, 0.85, 0].map(v => BX + g.w.ancho * v).find(v => A.libre(v, PISO - 40)) ?? BX - g.w.ancho * 0.6; // donde no pinche nada
      if (!q.hoyos.length) punto(q.ahi, PISO - 40 - (k ? 0 : 16), k ? 14 : 18);
      txt(q.hoyos.length ? L.masabajo : L.pica, BX, 640, 30, '#ffd23f', salta);
    }
    return;
  }
  if (g.gi) {
    const q = g.gi,
      cy = 646;
    x.save();
    x.translate(BX, cy);
    x.lineCap = 'round';
    // lo que falta de torcer
    for (const [an, co] of [
      [20, '#2a1c3a'],
      [12, '#ffffff'],
    ]) {
      x.lineWidth = an;
      x.strokeStyle = co;
      x.beginPath();
      x.arc(0, 0, 46, 0, 7);
      x.stroke();
    }
    if (q.a > 0.01) {
      x.lineWidth = 12;
      x.strokeStyle = q.fuerza > 1 ? '#ff5a3a' : q.fuerza > 0.8 ? '#ffb21e' : '#4fd08a';
      x.beginPath();
      x.arc(0, 0, 46, -1.571, -1.571 + 6.283 * q.a);
      x.stroke();
    }
    if (!q.dedo) {
      // así se va llenando mientras el dedo está puesto
      x.lineWidth = 12;
      x.strokeStyle = '#4fd08a';
      x.beginPath();
      x.arc(0, 0, 46, -1.571, -1.571 + 6.283 * (q.a > 0.01 ? q.a : 0.3 * ((T * 0.7) % 1)));
      x.stroke();
      indice(0, -4 + 3 * Math.sin(T * 5));
    }
    x.restore();
    if (q.fuerza > 0.85) txt(L.lento, BX, 566, 32, '#ff8a6b', { e: 1 + 0.05 * Math.sin(T * 30) });
    else if (q.a < 0.3 && !(q.dedo && q.a > 0.12)) txt(L.gira, BX, 566, 30, '#ffd23f', salta);
    return;
  }
  const q = g.sa;
  if (g.hoy && !q.n && !q.dedo && !A.sale()) return;
  if ((!q.dedo || g.gesto > 0) && !q.cae && (q.n < (g.n < 8 ? 3 : 1) || (q.ocio = (q.ocio || 0) + 0.016) > 1.4)) {
    const t = (T * 0.7) % 1,
      k = t < 0.6 ? lim(t / 0.45, 0, 1) : Math.max(0, 1 - (t - 0.6) / 0.1);
    q.muestra = 0.42 * k;
    const y = mez(500, 400, k);
    punto(BX + 70, y, 19);
    // para arriba y para abajo
    x.fillStyle = '#ffd23f';
    x.strokeStyle = '#2a1c3a';
    x.lineWidth = 5;
    x.lineJoin = 'round';
    for (const s of [-1, 1]) {
      x.beginPath();
      x.moveTo(BX + 70, y + s * 52);
      x.lineTo(BX + 56, y + s * 32);
      x.lineTo(BX + 84, y + s * 32);
      x.closePath();
      x.stroke();
      x.fill();
    }
    txt(L.suelta, BX, 640, 27, '#ffd23f', salta);
  }
  if (q.dedo || q.cae) q.ocio = 0;
  if (!q.cae) {
    // la altura: verde acomoda, rojo quiebra
    const px = W - 26,
      y0 = PISO,
      p = q.dedo ? q.h / ALTO : q.muestra || 0;
    for (const [an, co, de, a] of [
      [20, '#2a1c3a', 0, 1],
      [12, '#ffffff', 0, 0.12],
      [12, '#4fd08a', 0.16, 0.58],
      [12, '#ffb21e', 0.62, 0.78],
      [12, '#ff4a3a', 0.82, 1],
    ]) {
      x.lineWidth = an;
      x.lineCap = 'round';
      x.strokeStyle = co;
      x.beginPath();
      x.moveTo(px, y0 - de * 190);
      x.lineTo(px, y0 - a * 190);
      x.stroke();
    }
    punto(px, y0 - p * 190, 13);
  }
}
