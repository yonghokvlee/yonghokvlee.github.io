// Otras maneras de que las cosas lleguen a la bolsa, además de la mesa: colgadas de un lazo que se mece, a puro canasto,
// o ya adentro, con unos colados que hay que sacar a jalones.
import { S, W, x, az, lim, mez, dib, txt, temblar, chispas } from './lienzo.js';
import { PISO, R } from './blando.js';
const BX = W / 2,
  LAZO = 230, // largo del lazo
  POSTE = -110; // de dónde cuelga
let A = null; // lo que presta juego.js
export const prestar = a => {
  A = a;
};
export const nueva = (g, e, l) => {
  g.cu = g.cn = g.co = null;
  if (e === 'cuelga') g.cu = { l: l.splice(0), t: az(0, 6), cae: null, otra: 2, pedida: 1, n: 0, sube: 1 };
  if (e === 'canasto') g.cn = { l: l.splice(0), cae: [], x: BX, meta: BX, r: 0, t: 0, otra: 3, pedida: 1 };
  if (e === 'saca') g.co = { k: l.colado, n: l.filter(k => k === l.colado).length, l: l.splice(0), c: null };
};
const van = g => g.fase === 'mete' && !g.cartel && !g.roto;
export const faltan = g => (g.cu ? g.cu.l.length + (g.cu.cae ? 1 : 0) : 0) + (g.cn ? g.cn.l.length + g.cn.cae.length : 0) + colados(g).length;
const colados = g => (g.co && !g.roto ? g.w.cs.filter(c => c.k === g.co.k && !c.extra) : []);
export const enLazo = g => (g.cu?.l.length && !g.cu.cae ? punta(g, g.cu).x : null);
export const activa = g => g.fase === 'mete' && faltan(g) > 0;
// ---- dedo ----
export function baja(g, px, py) {
  if (!activa(g)) return false;
  g.toco = 1;
  if (g.cu && py > 572 && py < 690 && g.cu.l.length > 1 && !g.cu.cae) {
    // tocó una de la fila: esa es la que se cuelga
    const n = Math.min(4, g.cu.l.length - 1),
      i = Math.round((px - BX) / 78 + (n - 1) / 2);
    if (i >= 0 && i < n) {
      g.cu.l.unshift(g.cu.l.splice(i + 1, 1)[0]);
      g.cu.sube = 0.6;
      g.cu.sola = 1; // se suelta sola al pasar por encima
      S.toc();
      return true; // en la fila no se suelta lo que cuelga
    }
  }
  if (g.cu) soltar(g);
  else if (g.cn) g.cn.dedo = { px, x: g.cn.meta, t: 0 };
  else {
    let me = null;
    for (const c of colados(g))
      for (const p of c.ps) {
        const d = Math.hypot(p.x - px, p.y - py);
        if (d < 46 && (!me || d < me.d)) me = { d, c };
      }
    if (me) {
      g.co.c = me.c;
      g.co.px = px;
      g.co.py = py;
      g.co.dy = py - me.c.y;
      g.co.y0 = py;
      g.co.lejos = 0;
      S.resorte();
    }
  }
  return true;
}
export function mueve(g, px, py) {
  if (g.cn?.dedo) g.cn.meta = lim(g.cn.dedo.x + (px - g.cn.dedo.px) * 1.2, BX - 120, BX + 120);
  else if (g.co?.c) {
    g.co.px = px;
    g.co.py = py;
    g.co.lejos = Math.max(g.co.lejos, Math.abs(py - g.co.y0));
  } else return false;
  return true;
}
export function sube(g) {
  if (g.cn?.dedo) {
    if (g.cn.dedo.t < 0.35) g.cn.toque = 0.42; // con un toque también echa un par
    g.cn.dedo = null;
  }
  if (g.co?.c) {
    // con un toque, o jalándola para cualquier lado, también sale: se jala sola un ratito
    g.co.va = { c: g.co.c, t: 1.3, sola: 1 };
    g.co.py = Math.min(g.co.py, g.co.y0) - 400;
    g.co.c = null;
  }
}
// ---- colgadas de un lazo ----
const ritmo = q => 1.95 + 0.15 * Math.min(6, q.n);
const punta = (g, q) => {
  const v = g.rara === 'viento' ? 1.25 : 1,
    s = A.sil(q.l[0] || q.cae?.k || 'pan'),
    am = Math.min(0.62 * v, Math.asin(lim((BX - s.w * 0.5) / (LAZO - 20 + s.h * 0.42), 0.2, 1))), // que no se salga de la pantalla
    a = am * Math.sin(q.t),
    l = LAZO - 20 - 190 * q.sube;
  return { a, x: BX + Math.sin(a) * l, y: POSTE + Math.cos(a) * l, vx: Math.cos(a) * l * am * Math.cos(q.t) * ritmo(q) };
};
function soltar(g) {
  const q = g.cu;
  if (q.cae || q.sube > 0.25 || !q.l.length || !van(g)) return;
  const p = punta(g, q),
    k = q.l.shift();
  q.cae = { k, x: p.x, y: p.y + A.sil(k).h * 0.42, vx: p.vx * 0.55, vy: 60, r: -p.a };
  q.sube = 1;
  q.n++;
  S.silbo?.();
  navigator.vibrate?.(8);
}
function colgadas(g, dt) {
  const q = g.cu;
  if (!q) return;
  if (g.roto) q.l.length = 0;
  if (van(g)) q.t += dt * ritmo(q);
  if (!q.cae && van(g)) q.sube = Math.max(0, q.sube - dt * 3.2);
  if (q.sola && !q.cae && !q.sube && Math.abs(punta(g, q).x - BX) < 24) {
    q.sola = 0;
    soltar(g);
  }
  const o = q.cae;
  if (!o) return;
  o.vy += 1500 * dt;
  o.x += o.vx * dt;
  o.y += o.vy * dt;
  o.r += o.vx * dt * 0.004;
  const d = o.x - BX;
  if (o.x < 24 || o.x > W - 24) o.vx *= -0.5;
  if (!o.no && o.y > Math.min(g.boca - 24, A.cima() - A.sil(o.k).h * 0.35)) {
    if (Math.abs(d) < g.w.ancho + 12) {
      q.cae = null;
      A.dentro({ k: o.k, x: o.x, y: o.y, r: o.r }, o.x, o.y);
      S.nota(g.w.cs.length * 2);
      chispas(o.x, g.boca - 10, 12, { v: 240 });
      return;
    }
    if (o.y > g.boca) o.no = 1;
  }
  if (o.no && o.y > PISO + 40) {
    q.cae = null;
    S.aplastar();
    temblar(4);
    chispas(o.x, PISO + 40, 12, { v: 260 });
    if (o.k === g.jefe ? q.pedida-- > 0 : q.otra-- > 0) q.l.push(o.k);
    else A.perder(o, o.x, PISO + 40);
  }
}
// ---- a puro canasto ----
function canasto(g, dt) {
  const q = g.cn;
  if (!q) return;
  if (g.roto) q.l.length = 0;
  q.x += (q.meta - q.x) * (1 - Math.exp(-14 * dt));
  if (q.dedo) q.dedo.t += dt;
  if (q.toque > 0) q.toque -= dt;
  const vierte = (q.dedo || q.toque > 0) && q.l.length && van(g);
  q.lado = q.x > BX + 6 ? -1 : q.x < BX - 6 ? 1 : q.lado || 1; // siempre echa hacia el centro
  q.r += ((vierte ? 1 : 0) - q.r) * (1 - Math.exp(-9 * dt));
  q.va = q.l.length || q.cae.length ? 0 : Math.min(1, (q.va || 0) + dt * 2.5);
  if (vierte && q.r > 0.75 && (q.t -= dt) < 0) {
    q.t = 0.13;
    const k = q.l.shift();
    q.cae.push({ k, x: q.x + q.lado * 62, y: 148, vx: q.lado * az(20, 90), vy: az(20, 90), r: az(-1, 1), g: az(-5, 5) });
    S.caer((q.l.length % 5) + 1);
    navigator.vibrate?.(5);
  }
  for (const o of [...q.cae]) {
    o.vy += 1300 * dt;
    o.x += o.vx * dt;
    o.y += o.vy * dt;
    o.r += o.g * dt;
    const alto = Math.min(g.boca - 16, A.cima());
    if (!o.no && o.y > alto) {
      if (Math.abs(o.x - BX) < g.w.ancho + 6) {
        q.cae.splice(q.cae.indexOf(o), 1);
        A.dentro({ k: o.k, x: o.x, y: o.y, r: o.r }, o.x, o.y);
        continue;
      }
      if (o.y > g.boca) o.no = 1;
    }
    if (o.no && o.y > PISO + 40) {
      q.cae.splice(q.cae.indexOf(o), 1);
      S.aplastar();
      chispas(o.x, PISO + 40, 9, { v: 220 });
      if (o.k === g.jefe ? q.pedida-- > 0 : q.otra-- > 0) q.l.push(o.k);
      else A.perder(o, o.x, PISO + 40);
    }
  }
}
// ---- los colados ----
function jalar(g, dt) {
  const q = g.co;
  if (!q) return;
  if (!van(g)) q.c = null;
  // también sale si se le da un jalón rápido y se suelta
  if (q.c) q.va = { c: q.c, t: 0.7 };
  const c = q.c || q.va?.c;
  if (!c) return;
  if (!q.c && (q.va.t -= dt) < 0) return void (q.va = null);
  if (!g.w.cs.includes(c)) return void (q.c = q.va = null);
  const salio = Math.max(...c.ps.map(p => p.y)) < g.boca + 46 || c.y < g.boca - 24;
  if (!q.c && !salio && !q.va.sola) return;
  const dx = lim(q.px - c.x, -90, 90),
    dy = lim(q.py - q.dy - c.y, -150, 20);
  q.fuerza = Math.hypot(dx, dy);
  for (const p of c.ps) {
    p.vx += dx * 95 * dt;
    p.vy += dy * 150 * dt;
    p.vx *= 1 - 5 * dt;
    p.vy *= 1 - 5 * dt;
  }
  if (q.fuerza > 40) {
    c.tiembla = 0.06;
    g.golpeo = 0.1; // a jalones también se aprieta lo demás
    if ((q.cr = (q.cr || 0) - dt) < 0) {
      q.cr = 0.16;
      S.crujir();
    }
    // apretado entre las demás: se va escurriendo
    if (c.chico > 0.6) A.encoger(c, 1 - dt * 0.35);
  }
  if (salio) {
    q.c = q.va = null;
    A.fuera(c);
    chispas(c.x, g.boca - 20, 18, { v: 300 });
    q.sacados = (q.sacados || 0) + 1;
    if (!colados(g).length) S.nota(12);
  }
}
export function simular(g, dt) {
  colgadas(g, dt);
  canasto(g, dt);
  jalar(g, dt);
  // con lo de sacar o vaciar, si todo quedó abajo la bolsa se amarra sola
  if ((g.co || (g.cu && !g.mm)) && !faltan(g) && g.fase === 'mete' && !g.cinta.length && !A.mano() && !A.m() && !A.mandaOtra()) {
    g.enFin = A.sale() ? 0 : (g.enFin || 0) + dt;
    if (g.enFin > 0.8) A.cupo();
  }
}
// ---- dibujo ----
const linea = (an, co, a, b, c, d) => {
  x.lineWidth = an;
  x.strokeStyle = co;
  x.beginPath();
  x.moveTo(a, b);
  x.lineTo(c, d);
  x.stroke();
};
const cosa = (g, { C, brillo }, k, px, py, r, e = 1) => {
  if (k === g.jefe) brillo(px, py, 72);
  dib(C[k][0], px, py, A.sil(k).w * e, { r });
};
export function encima(g, T, q0) {
  const q = g.cu;
  if (q && (q.l.length || q.cae)) {
    const p = punta(g, q);
    x.lineCap = 'round';
    linea(9, '#2a1c3a', BX, POSTE - 60, p.x, p.y);
    linea(5, '#ffe9bd', BX, POSTE - 60, p.x, p.y);
    if (q.l.length && !q.cae) {
      const k = q.l[0],
        h = A.sil(k).h;
      cosa(g, q0, k, p.x - Math.sin(p.a) * -h * 0.42, p.y + Math.cos(p.a) * h * 0.42, -p.a);
    }
    x.fillStyle = '#ffd23f';
    x.strokeStyle = '#2a1c3a';
    x.lineWidth = 3.5;
    x.beginPath();
    x.arc(p.x, p.y, 9, 0, 7);
    x.fill();
    x.stroke();
    if (q.cae) cosa(g, q0, q.cae.k, q.cae.x, q.cae.y, q.cae.r);
    // lo que sigue, en la mesa
    q.l.slice(q.cae ? 0 : 1, q.cae ? 4 : 5).forEach((k, i, l) => {
      const s = A.sil(k),
        e = Math.min(1, 62 / s.w, 74 / s.h);
      x.fillStyle = '#0b3a3440';
      x.beginPath();
      x.ellipse(BX + (i - (l.length - 1) / 2) * 78, 626 + (s.h * e) / 2, s.w * e * 0.45, 5, 0, 0, 7);
      x.fill();
      dib(q0.C[k][0], BX + (i - (l.length - 1) / 2) * 78, 626, s.w * e);
    });
  }
  const n = g.cn;
  if (n) {
    for (const o of n.cae) cosa(g, q0, o.k, o.x, o.y, o.r, 0.58);
    if (!(n.va >= 1)) {
      const y = 104 - 260 * (n.va || 0) ** 2 + 4 * Math.sin(T * 3);
      // lo que asoma del canasto
      x.save();
      x.translate(n.x, y);
      x.rotate(n.lado * n.r * 1.75);
      n.l.slice(0, 6).forEach((k, i) => dib(q0.C[k][0], (i % 3) * 38 - 38, -28 - (i > 2 ? 26 : 0), A.sil(k).w * 0.52, { r: i - 2 }));
      dib('r-canasto', 0, 0, 190);
      x.restore();
    }
  }
}
const punto = (px, py, r) => {
  x.fillStyle = '#fff';
  x.strokeStyle = '#2a1c3a';
  x.lineWidth = 4;
  x.beginPath();
  x.arc(px, py, r, 0, 7);
  x.fill();
  x.stroke();
};
export function guia(g, T, { L, letra, baj }) {
  if (g.cartel || letra || !activa(g) || g.roto) return;
  const novato = !g.toco || (g.ocioE = g.cu?.cae || g.cn?.dedo || g.co?.c ? 0 : (g.ocioE || 0) + 0.016) > 2.5;
  if (g.cu) {
    if (novato) {
      if (!g.cu.sube) punto(BX + 100, 500, (T * 1.4) % 1 < 0.5 ? 18 : 14);
      txt(L.toque, BX, 560, 30, '#ffd23f');
    }
  } else if (g.cn) {
    if (!g.cn.dedo && g.cn.l.length) {
      const t = (T * 0.8) % 1;
      punto(BX, 560, t < 0.25 ? 20 : 14);
      txt(L.vierta, BX, 640, 30, '#ffd23f');
    } else if (g.cn.l.length) txt('' + g.cn.l.length, g.cn.x, 112, 34, '#fff');
  } else if (!g.co.c) {
    const c = colados(g).sort((a, b) => a.y - b.y)[0],
      t = lim(((T * 0.8) % 1) * 1.4, 0, 1);
    if (c && novato) punto(c.x, mez(c.y, c.y - 150, t), 16);
    txt(L.saque[g.co.k](colados(g).length), BX, 676 - baj, 30, '#ffd23f');
  }
}
