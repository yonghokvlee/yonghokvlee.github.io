// Lo que cambia en cada fiesta: atrapar lo que tiran, empujar sin hacer bulla y aguantar los baches.
import { S, W, x, az, lim, rebote, dib, txt, caja, temblar, chispas } from './lienzo.js';
import { PISO, R } from './blando.js';
const BX = W / 2;
export function renglones(s, px, py, t, an) {
  x.font = `${t}px Poetsen, DoHyeon`;
  const l = [''];
  for (const p of s.split(' ')) {
    const q = l.at(-1) ? l.at(-1) + ' ' + p : p;
    if (x.measureText(q).width > an) l.push(p);
    else l[l.length - 1] = q;
  }
  l.forEach((q, i) => txt(q, px, py + (i - (l.length - 1) / 2) * t * 1.3, t, '#2a1c3a', { g: 0 }));
}
// ---- atrapar ----
export function lluvia(g, l) {
  g.cielo = { l: l.splice(0), cae: [], t: -1.1, lado: Math.random() < 0.5 ? -1 : 1, otra: 2, pedida: 1 };
  g.dx = g.meta = 0;
}
export const enElCielo = g => (g.cielo ? g.cielo.l.length + g.cielo.cae.length : 0);
const alcance = g => Math.max(56, W / 2 - g.w.ancho - 8); // la bolsa no se sale de la pantalla
export function bajaDedo(g, px) {
  if (!enElCielo(g)) return false;
  g.lleva = { px, dx: g.meta };
  return true;
}
export function mueveDedo(g, px) {
  if (!g.lleva) return false;
  if (Math.abs(px - g.lleva.px) > 20) g.movio = 1;
  g.meta = lim(g.lleva.dx + (px - g.lleva.px) * 1.2, -alcance(g), alcance(g));
  return true;
}
// ---- baches ----
const BACHES = [1.3, 2.5, 4.4, 5.3], // sin compás fijo
  CUANTOS = BACHES.length;
export function viaje(g) {
  g.viaje = { t: -1.3, n: 0 };
}
// ---- cohetes que tapan la bulla ----
const CICLO = 2.9,
  SUBE = 0.95,
  TAPA = 1.35;
export function simular(g, dt, { mano, echarDirecto, perder, desperto, llego, soltarMano }) {
  const c = g.cielo;
  if (c && g.roto) c.l.length = 0; // ya se perdió lo pedido: no sigue lloviendo
  if (c) {
    const va = g.dx;
    g.dx += (g.meta - g.dx) * (1 - Math.exp(-16 * dt));
    const vel = (g.dx - va) / Math.max(dt, 0.001);
    g.w.lado += lim(((g.vel || 0) - vel) * 9, -2600, 2600);
    g.vel = vel;
    if (!g.cartel) c.t += dt;
    if (c.t > 0 && c.l.length) {
      const k = c.l.shift(),
        r = Math.min(150, alcance(g) + g.w.ancho * 0.85),
        cerca = Math.min(g.w.ancho + 22, r - 6); // en el centro no cae casi nada
      if (Math.random() < 0.68) c.lado *= -1; // de un lado al otro: hay que mover la bolsa
      c.cae.push({ k, x: BX + c.lado * az(cerca, r), y: -50, v: 0, t: 0, giro: az(-2, 2) });
      c.t = -(Math.random() < 0.28 ? 0.7 : az(1.15, 1.7)); // sin compás fijo
      S.silbo?.();
    }
    for (const o of [...c.cae]) {
      o.t += dt;
      if (o.t < 0.45) continue; // se asoma antes de caer
      o.v = Math.min(430, o.v + 900 * dt);
      o.y += o.v * dt;
      const d = o.x - BX - g.dx;
      if (!o.no && o.y > g.boca - 30) {
        if (Math.abs(d) < g.w.ancho + 14) {
          c.cae.splice(c.cae.indexOf(o), 1);
          echarDirecto({ k: o.k, lugar: 0, x: o.x, y: o.y, r: 0, s: 1 }, o.x - g.dx);
          S.nota(g.w.cs.length * 2);
          chispas(o.x, g.boca - 10, 12, { v: 240 });
        } else o.no = 1;
      }
      if (o.no && o.y > PISO + 50) {
        c.cae.splice(c.cae.indexOf(o), 1);
        const suya = o.k === g.jefe;
        if (suya ? c.pedida-- > 0 : c.otra-- > 0) {
          c.l.push(o.k); // la vuelven a tirar
          S.aplastar();
          chispas(o.x, PISO + 50, 14, { v: 260 });
        } else perder(o, o.x, PISO + 50);
        c.falla = 2.5;
      }
    }
    if (!enElCielo(g)) g.meta = 0;
    if (!enElCielo(g) && Math.abs(g.dx) < 1) {
      g.dx = 0;
      g.cielo = null;
    }
  }
  if (g.rara === 'calla' && g.fase === 'mete') {
    const q = (g.cohetero ||= { t: 0.4, x: 280, bum: 0 });
    q.t += dt;
    if (q.bum > 0) q.bum -= dt;
    if (q.t > SUBE && !q.ya) {
      q.ya = 1;
      q.bum = TAPA;
      S.reventar();
      temblar(5);
    }
    if (q.t > CICLO) {
      q.t = 0;
      q.ya = 0;
      q.x = az(230, 350);
      q.c = [
        ['#ffd23f', '#ffffff', '#ff7a3d'],
        ['#2ec4a6', '#ffffff', '#8fdcff'],
        ['#ff4f8b', '#ffffff', '#ffd23f'],
      ][(Math.random() * 3) | 0];
    }
    const empuja = mano && g.w.carga > 3;
    g.bulla = lim((g.bulla || 0) + (empuja && q.bum <= 0 ? dt * (1.15 + g.w.carga / 200) : -dt * 0.12), 0, 1.02);
    if (g.bulla >= 1) return desperto();
  }
  const v = g.viaje;
  if (v) {
    v.t += dt;
    if (v.n < CUANTOS && v.t > BACHES[v.n]) {
      v.n++;
      v.bien = !!mano && g.w.carga > 2;
      soltarMano(); // el brinco le quita la mano: hay que volver a detener
      v.salta = 0.35;
      temblar(11);
      S.derrumbe();
      navigator.vibrate?.(30);
      for (const c of g.w.cs) {
        const e = lim(1 - (c.y - g.boca) / 300, 0.25, 1) * (v.bien ? 0.3 : 1);
        for (const p of c.ps) {
          p.vy -= 960 * e;
          p.vx += az(-70, 70);
        }
      }
    }
    if (v.salta > -1) v.salta -= dt;
    if (v.n > 1) g.calle = 'calle-lago'; // ya va por otro lado
    for (const c of [...g.w.cs])
      if (!mano && !(v.bien && v.salta > -0.3) && c.y < g.boca - 34 && !(v.n < 2 && c.k === g.jefe)) {
        g.w.cs.splice(g.w.cs.indexOf(c), 1);
        g.vuela1 = { c, x: c.x, y: c.y, vx: c.x < BX ? -380 : 380, vy: -420, r: 0 };
        perder(c, c.x, g.boca - 30);
      }
    if (g.roto || (v.n >= CUANTOS && v.t > BACHES.at(-1) + 0.9)) {
      g.viaje = null;
      if (!g.roto) llego();
    }
  }
}
export function fondo(g, T, dt, pinta) {
  const v = g.viaje;
  g.rueda = (g.rueda || 0) + ((v ? 1 : 0) - (g.rueda || 0)) * Math.min(1, dt * 3);
  g.via = (g.via || 0) + g.rueda * dt * 260;
  if (g.via > 1) {
    // la calle pasa de ida y vuelta para no enseñar la orilla del dibujo
    const s = Math.sin(g.via / 170) * 60;
    x.save();
    x.translate(s, Math.sin(T * 30) * 2 * g.rueda);
    pinta();
    x.restore();
  } else pinta();
  const q = g.cohetero;
  if (q && g.rara === 'calla' && !g.desperto) {
    if (q.t < SUBE) {
      // sube detrás de las casas
      const k = q.t / SUBE,
        y = 420 - 330 * k * (2 - k);
      for (let i = 0; i < 7; i++) {
        x.fillStyle = `rgba(255,${210 - i * 14},110,${0.8 - i * 0.11})`;
        x.beginPath();
        x.arc(q.x + Math.sin(T * 30 + i) * 2, y + i * 11, 6 - i * 0.6, 0, 7);
        x.fill();
      }
    } else if (q.t < SUBE + 1.5) {
      const f = (q.t - SUBE) / 1.5,
        co = q.c || ['#ffd23f', '#ff4f8b', '#ffffff'];
      x.save();
      x.globalAlpha = Math.max(0, 0.55 - f * 1.4);
      x.fillStyle = co[0];
      x.fillRect(-90, -200, 580, 1200);
      x.lineCap = 'round';
      for (let a = 0; a < 3; a++) {
        const ra = (150 - a * 45) * (1 - (1 - Math.min(1, f * 1.6)) ** 3);
        x.globalAlpha = 1 - f;
        x.strokeStyle = co[a];
        x.lineWidth = 7 - a;
        x.beginPath();
        for (let i = 0; i < 18 - a * 4; i++) {
          const w = (i / (18 - a * 4)) * 6.283 + a * 0.2,
            c = Math.cos(w),
            s = Math.sin(w);
          x.moveTo(q.x + c * ra * 0.72, 100 + s * ra * 0.72 + f * f * 40);
          x.lineTo(q.x + c * ra, 100 + s * ra + f * f * 50);
        }
        x.stroke();
      }
      x.restore();
    }
  }
  if (g.noche0 && !g.desperto && !q?.nada) {
    x.fillStyle = g.cohetero?.bum > 0.9 ? '#2a2f7a80' : '#141a4aa8';
    x.fillRect(-90, -200, 580, 1200);
  }
}
// Lo que viene cayendo va delante de todo, para que se vea desde que asoma.
export function cielo(g, { C, sil, brillo, L, T, letra }) {
  const c = g.cielo;
  if (c && !letra && !g.cartel && !g.lleva && (c.falla > 0 || !g.movio)) {
    c.falla = (c.falla || 0) - 0.016;
    txt(L.mueva, BX, 640, 28, '#ffd23f');
    x.fillStyle = '#fff';
    x.strokeStyle = '#2a1c3a';
    x.lineWidth = 4;
    x.beginPath();
    x.arc(BX + 80 * Math.sin(T * 3), 696, 16, 0, 7);
    x.fill();
    x.stroke();
  }
  if (c)
    for (const o of c.cae) {
      const s = sil(o.k),
        asoma = o.t < 0.45,
        y = asoma ? 20 + Math.sin(o.t * 40) * 3 : o.y;
      if (!o.no) {
        x.fillStyle = '#0b3a3450';
        x.beginPath();
        x.ellipse(o.x, PISO + 52, 46, 9, 0, 0, 7);
        x.fill();
      }
      if (o.k === g.jefe) brillo(o.x, y, 76);
      dib(C[o.k][0], o.x, y, s.w * 0.9, { r: o.giro * (asoma ? 0 : o.t - 0.45) });
    }
}
export function encima(g, T, { L, quieta }) {
  if (g.rara === 'calla' && g.fase === 'mete' && !g.desperto) {
    const q = g.cohetero,
      b = g.bulla || 0;
    // quien duerme y cuánto falta para que despierte
    const col = b > 0.6 ? '#ff5a3a' : q?.bum > 0 ? '#4fd08a' : '#ffd23f';
    const y = 48 - (g.baj || 0);
    caja(W - 136, y, 124, 30, 15, '#2a1c3a');
    caja(W - 92, y + 8, 72, 14, 7, '#6b5a80');
    if (b > 0.03) caja(W - 92, y + 8, 72 * Math.max(0.18, Math.min(1, b)), 14, 7, col);
    txt(b > 0.6 ? '!' : 'Zzz', W - 114, y + 15, 18, b > 0.6 ? '#ff8a6b' : '#cfe0ff', { g: 0, r: Math.sin(T * 2) * 0.08 });
    if (!(q?.bum > 0) && g.asoma && quieta && b < 0.9) txt(L.espere, BX, 640, 28, '#cfe0ff');
    if (q?.bum > 0 && g.asoma && !g.letrero && g.n < 35) txt(L.ya, BX, 584, 44, '#4fd08a', { e: 1 + 0.06 * Math.sin(T * 16) });
  }
  if (g.rueda > 0.02) carro(g, T);
  const v = g.viaje;
  if (v && v.n < CUANTOS && v.t > 0) {
    const f = v.t - BACHES[v.n]; // segundos para el bache (negativo)
    if (f > -0.55) txt(L.bache, BX, 640, 46, '#ffd23f', { e: rebote(lim((f + 0.55) / 0.2, 0, 1)) });
    for (let i = 0; i < CUANTOS; i++) {
      x.fillStyle = i < v.n ? '#4fd08a' : '#ffffff60';
      x.beginPath();
      x.arc(BX + (i - 1.5) * 24, 706, 7, 0, 7);
      x.fill();
    }
  }
}

// La orilla del camino que va pasando, y el fondo de la palangana detrás de la bolsa.
export function camino(g, T) {
  const e = g.rueda,
    h = g.boca + 60 + (1 - e) * 420,
    pasa = (paso, vel) => g.via * vel - Math.floor((g.via * vel) / paso) * paso;
  x.fillStyle = '#7fbf5a';
  x.fillRect(-90, h, 580, 700);
  x.fillStyle = '#5fa548';
  for (let i = -1; i < 7; i++) {
    const px = i * 104 - pasa(104, 0.9);
    x.beginPath();
    x.arc(px, h + 6, 34, Math.PI, 0);
    x.arc(px + 44, h + 6, 24, Math.PI, 0);
    x.fill();
  }
  for (let i = -1; i < 4; i++) {
    // cerco de palos
    const px = i * 190 - pasa(190, 1.5);
    x.fillStyle = '#8a5a34';
    for (const k of [0, 95]) {
      x.beginPath();
      x.roundRect(px + k, h + 18, 13, 74, 5);
      x.fill();
    }
    x.fillStyle = '#b07a48';
    x.fillRect(px - 45, h + 32, 192, 9);
    x.fillRect(px - 45, h + 58, 192, 9);
  }
  const y = PISO - 74 + (1 - e) * 380 + Math.sin(T * 30) * 1.5;
  x.fillStyle = '#8f1f1c';
  x.beginPath();
  x.roundRect(-30, y, W + 60, 140, 12);
  x.fill();
  x.fillStyle = '#c93a2c';
  x.beginPath();
  x.roundRect(-34, y - 8, W + 68, 20, 10);
  x.fill();
  x.fillStyle = '#7a1817';
  for (let i = 0; i < 8; i++) x.fillRect(12 + i * 52, y + 18, 7, 100);
}
// La palangana del picop: sale por abajo mientras dura el camino.
function carro(g, T) {
  const e = g.rueda,
    y = PISO + 14 + (1 - e) * 280,
    v = g.viaje,
    brinco = v?.salta > 0 ? Math.sin((v.salta / 0.35) * Math.PI) * 12 : 0;
  x.fillStyle = '#5b5470'; // la calle
  x.fillRect(-90, y + 74, 580, 400);
  x.fillStyle = '#ffe9a8';
  for (let i = -1; i < 6; i++) x.fillRect(i * 110 - ((g.via * 1.3) % 110), y + 142, 58, 8);
  if (v && v.n < CUANTOS && v.t > 0) {
    const px = BX - (v.t - BACHES[v.n]) * 330;
    x.fillStyle = '#8a5a34';
    x.strokeStyle = '#2a1c3a';
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(px - 56, y + 118);
    x.quadraticCurveTo(px, y + 62, px + 56, y + 118);
    x.closePath();
    x.fill();
    x.stroke();
  }
  x.save();
  x.translate(0, -brinco);
  const q = x.createLinearGradient(0, y, 0, y + 76);
  q.addColorStop(0, '#ff7a5a');
  q.addColorStop(0.2, '#ef4a34');
  q.addColorStop(1, '#b52a22');
  x.fillStyle = q;
  x.beginPath();
  x.roundRect(-40, y, W + 80, 78, 14);
  x.fill();
  x.fillStyle = '#ffd9b8';
  x.fillRect(-40, y + 34, W + 80, 7);
  for (const px of [70, W - 70]) {
    x.fillStyle = '#7a1a1c';
    x.beginPath();
    x.arc(px, y + 78, 56, Math.PI, 0);
    x.fill();
    x.fillStyle = '#2a1c3a';
    x.beginPath();
    x.arc(px, y + 82, 44, 0, 7);
    x.fill();
    x.save();
    x.translate(px, y + 82);
    x.rotate(g.via / 30);
    x.fillStyle = '#f4efe6';
    x.beginPath();
    x.arc(0, 0, 21, 0, 7);
    x.fill();
    x.fillStyle = '#9a90ac';
    for (let i = 0; i < 5; i++) {
      x.beginPath();
      x.arc(Math.cos(i * 1.257) * 12, Math.sin(i * 1.257) * 12, 4, 0, 7);
      x.fill();
    }
    x.restore();
  }
  x.restore();
}
