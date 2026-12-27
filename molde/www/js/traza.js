// Trazar a mano, paso a paso: primero el rectángulo, luego cada orilla con sus medidas escritas en el dibujo y al final las marcas de adentro.
import { puntos } from './moldes.js';
const lejos = (q, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], k = Math.max(0, Math.min(1, ((q[0] - a[0]) * x + (q[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(q[0] - a[0] - x * k, q[1] - a[1] - y * k); };
const alLado = (q, l) => { let m = 1e9; for (let i = 1; i < l.length; i++) m = Math.min(m, lejos(q, l[i - 1], l[i])); return m; };

// Orillas de la pieza en el orden en que se dibujan. `de`: punto donde empieza; `pts`: puntos nuevos; `a`: donde termina.
export function orillas(p) {
  const q = puntos(p), n = q.pts.length, E = q.pts.map((a, i) => a.esquina ? i : -1).filter(i => i >= 0); if (E.length < 2) return [{ n: 'orilla', de: 0, ids: q.pts.map((_, i) => i).slice(1).concat(0), curva: true }];
  let S = E.map((i, k) => { const j = E[(k + 1) % E.length], ids = []; for (let z = i; z !== j;) { z = (z + 1) % n; ids.push(z); } const P = [i, ...ids].map(z => [q.pts[z].x + q.x0, q.pts[z].y + q.y0]), lar = P.slice(1).reduce((s, a, z) => s + Math.hypot(a[0] - P[z][0], a[1] - P[z][1]), 0);
    const med = P.slice(1).map((a, z) => [(a[0] + P[z][0]) / 2, (a[1] + P[z][1]) / 2]), lado = p.lados.map(l => [med.reduce((s, a) => s + alLado(a, l.p), 0) / med.length, l.n]).sort((a, b) => a[0] - b[0])[0][1]; return { n: lado, de: i, ids, lar, curva: ids.length > 1 }; });
  // un quiebre de pocos milímetros (la vuelta del ruedo, la tapa de una pinza) no merece paso propio
  for (let i = 1; i < S.length;) { const a = S[i - 1], b = S[i]; if (b.lar < 28 || a.lar < 28 || (a.n === 'pinza' && b.n === 'pinza')) { const g = a.lar >= b.lar ? a : b; S.splice(i - 1, 2, { n: g.n, de: a.de, ids: [...a.ids, ...b.ids], lar: a.lar + b.lar, curva: a.curva || b.curva, quiebra: true }); } else i++; }
  return S;
}

// Reparte rótulos en una línea sin que se encimen, lo más cerca posible de su lugar
export function separar(v, sep, min, max) {
  const o = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]), r = o.map(a => a[0]);
  for (let k = 0; k < 60; k++) { let q = 0; for (let i = 1; i < r.length; i++) { const f = sep - (r[i] - r[i - 1]); if (f > 0.01) { r[i - 1] -= f / 2; r[i] += f / 2; q = 1; } } if (r[0] < min) { r[0] = min; } if (r[r.length - 1] > max) r[r.length - 1] = max; if (!q) break; }
  const s = []; o.forEach(([, i], k) => { s[i] = r[k]; }); return s;
}

// `txt(mm)`: medida escrita; `mar`: marcas de adentro del paso, ya con letra; `W`, `H`: tamaño en pantalla del dibujo
export function dibujo(p, S, i, { txt, mar = [], marcas = '', ancho = 340, alto = 400, pie = '', callado = false }) {
  const q = puntos(p), n1 = x => +x.toFixed(1), C = p.corte.map(z => [z[0] - q.x0, z[1] - q.y0]), donde = a => C.findIndex(z => Math.hypot(z[0] - a.x, z[1] - a.y) < 0.01), xy = a => [a.x, a.y], caja = i < 0, fin = i >= S.length, s = S[i], nuevos = caja ? [] : fin ? mar : s.ids.filter(z => z !== S[0].de || i === 0 && z === s.de).map(z => ({ x: q.pts[z].x, y: q.pts[z].y, l: z + 1 }));
  if (s && i === 0) nuevos.unshift({ x: q.pts[s.de].x, y: q.pts[s.de].y, l: s.de + 1 });
  // se acerca a la esquina de partida cuando lo que se dibuja es chico
  const todos = s ? [s.de, ...s.ids].map(z => xy(q.pts[z])) : nuevos.length ? nuevos.map(xy) : [[q.w, q.h]], vx = caja ? q.w : Math.min(q.w, Math.max(...todos.map(a => a[0])) * 1.12, q.w), vy = caja ? q.h : Math.min(q.h, Math.max(Math.max(...todos.map(a => a[1])) * 1.12, q.h * 0.3)), VX = Math.max(vx, Math.min(q.w, vy * 0.55));
  const deX = a => a.map(z => z.x), an = a => a.length ? Math.max(...a) - Math.min(...a) : 0, filas = nuevos.length < 2 || nuevos.length > 4 || an(nuevos.map(z => z.y)) > an(deX(nuevos)) * 0.55, fila = a => `${a.l}${a.x > 0.5 ? `  → ${txt(a.x)}` : ''}${a.y > 0.5 ? `  ↓ ${txt(a.y)}` : ''}`; // las dos medidas de cada punto van juntas, en un solo renglón
  const letras = callado ? 0 : Math.max(0, ...nuevos.map(a => filas ? fila(a).length + 1 : 5)), izq = Math.max(4.1, letras * 0.46 + 0.9), f = Math.max(VX / (ancho / 13.5 - 2.5 - izq), vy / (alto / 13.5 - 3.6)), A = f * izq, T = f * 2, R = f * 2.5, B = f * 1.6, m = `${n1(-A)} ${n1(-T)} ${n1(VX + A + R)} ${n1(vy + T + B)}`;
  const pol = a => a.map(z => z.map(n1).join(' ')).join('L'), rot = (x, y, s, c = 'tm', an = 'middle') => `<text class="${c}" x="${n1(x)}" y="${n1(y + f * 0.35)}" font-size="${n1(f)}" text-anchor="${an}">${s}</text>`;
  const hechas = caja ? [] : S.slice(0, fin ? S.length : i), linea = o => { if (!o.curva) return pol([o.de, ...o.ids].map(z => [q.pts[z].x, q.pts[z].y])); /* lo que se traza con regla se dibuja recto */ const L = []; for (let z = donde(q.pts[o.de]), h = donde(q.pts[o.ids.at(-1)]), k = 0; k <= C.length; k++, z = (z + 1) % C.length) { L.push(C[z]); if (k && z === h) break; } return pol(L); };
  let g = `<rect class="tq" width="${n1(q.w)}" height="${n1(q.h)}"/>`;
  if (!caja) g += `<path class="tf" d="M${pol(C)}Z"/>${hechas.map(o => `<path class="th" d="M${linea(o)}"/>`).join('')}`;
  if (fin) g += marcas;
  const F = f * 0.42, flecha = (x, y, a) => `<path class="tl" d="M${n1(x + Math.cos(a + 2.7) * F)} ${n1(y + Math.sin(a + 2.7) * F)}L${n1(x)} ${n1(y)}L${n1(x + Math.cos(a - 2.7) * F)} ${n1(y + Math.sin(a - 2.7) * F)}"/>`;
  if (caja) {
    g += `<path class="tl" d="M0 ${n1(-f * 0.7)}H${n1(q.w)}M${n1(-f * 0.7)} 0V${n1(q.h)}"/>${flecha(0, -f * 0.7, Math.PI)}${flecha(q.w, -f * 0.7, 0)}${flecha(-f * 0.7, 0, -Math.PI / 2)}${flecha(-f * 0.7, q.h, Math.PI / 2)}<circle class="to" r="${n1(f * 0.42)}"/>${rot(q.w / 2, -f * 0.75, txt(q.w), 'tm pl0')}${rot(-f * 1.1, q.h / 2, txt(q.h), 'tm', 'end')}`;
  } else {
    if (s) g += `<path class="ta" d="M${linea(s)}"/>`;
    const xs = nuevos.map(a => a.x), ys = nuevos.map(a => a.y), dx = Math.max(...xs) - Math.min(...xs), dy = Math.max(...ys) - Math.min(...ys);
    g += `<circle class="to" r="${n1(f * 0.3)}"/>`; let r = '';
    if (callado) { const mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2; for (const a of nuevos) r += rot(a.x + (a.x < mx ? -1 : 1) * f * 0.75, a.y + (a.y < my ? -1 : 1) * f * 0.45, a.l, 'tn'); } // muchas marcas juntas: los números van escritos abajo
    else if (nuevos.length && filas) { const Y = separar(ys, f * 1.22, -f * 0.6, vy + f * 0.6);
      nuevos.forEach((a, k) => { const y = Y[k]; if (a.x <= 0.5 && a.y <= 0.5) return; g += `<path class="tl" d="M0 ${n1(a.y)}H${n1(a.x)}M${n1(-f * 0.3)} ${n1(y)}L0 ${n1(a.y)}"/>`; r += rot(-f * 0.45, y, fila(a), 'tm', 'end'); });
    } else if (nuevos.length) { const X = separar(xs, f * 3.1, f * 0.4, VX + f * 0.6);
      nuevos.forEach((a, k) => { const x = X[k], corto = a.y < f * 2.6; g += `<path class="tl" d="M${n1(a.x)} 0V${n1(a.y)}M${n1(x)} ${n1(-f * 0.55)}L${n1(a.x)} 0"/>`; r += `${a.x > 0.5 ? rot(x, -f * 1.15, `→ ${txt(a.x)}`) : ''}${a.y <= 0.5 ? '' : corto ? rot(x, a.y + f * 2.1, `↓ ${txt(a.y)}`, 'tm pl0') : rot(x, a.y * 0.55, `↓ ${txt(a.y)}`, 'tm pl0')}`; });
    }
    if (!callado) {
      const punta = s && i ? [q.pts[s.de], ...(s.ids.at(-1) === S[0].de ? [q.pts[S[0].de]] : [])].map((a, k) => ({ x: a.x, y: a.y, l: (k ? S[0].de : s.de) + 1, ya: 1 })) : [];
      const N = [...punta, ...nuevos.filter(a => !punta.some(b => b.l === a.l))], ocupa = [...r.matchAll(/<text class="[^"]*" x="([-\d.]+)" y="([-\d.]+)" font-size="[-\d.]+" text-anchor="(\w+)">([^<]*)/g)].map(([, x, y, an, z]) => { const w = z.length * f * 0.46; return [+x - (an === 'end' ? w : an === 'middle' ? w / 2 : 0), y - f * 0.8, w, f * 0.9]; });
      for (const a of N) { // cada número, lo más cerca que quepa de su punto; si queda lejos, una raya los une
        const w = `${a.l}`.length * f * 0.5, h = f * 0.8; let m = null;
        for (const d of [0.8, 1.25, 1.8, 2.4]) for (const z of [0, -0.6, 0.6, -1.2, 1.2, -1.57, 1.57, 2.2, -2.2, 3.14]) {
          const x = a.x + Math.cos(z) * (d * f + w / 2 - f * 0.25), y = a.y + Math.sin(z) * d * f, c = [x - w / 2, y - h / 2, w, h], pega = b => Math.max(0, Math.min(c[0] + w, b[0] + b[2]) - Math.max(c[0], b[0])) * Math.max(0, Math.min(c[1] + h, b[1] + b[3]) - Math.max(c[1], b[1])) / (f * f);
          const u = d + Math.abs(z) * 0.08 + ocupa.reduce((t, b) => t + pega(b) * 20, 0) + N.reduce((t, b) => t + (b !== a ? pega([b.x - f * 0.3, b.y - f * 0.3, f * 0.6, f * 0.6]) * 12 : 0), 0) + (y < -T + h || y > vy + B - h || x > VX + R - w ? 9 : 0) + N.reduce((t, b) => t + (b !== a && Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) ? 1.5 : 0), 0);
          if (!m || u < m.u) m = { u, x, y, d, c };
        }
        ocupa.push(m.c); if (m.d > 1) g += `<path class="tg${a.ya ? ' ya' : ''}" d="M${n1(a.x)} ${n1(a.y)}L${n1(m.x)} ${n1(m.y)}"/>`;
        r += rot(m.x, m.y, a.l, a.ya ? 'tn ya' : 'tn');
      }
      r += punta.map(a => `<circle class="tv" cx="${n1(a.x)}" cy="${n1(a.y)}" r="${n1(f * 0.2)}"/>`).join('');
    }
    g += nuevos.map(a => `<circle class="tp" cx="${n1(a.x)}" cy="${n1(a.y)}" r="${n1(f * 0.24)}"/>`).join(''); g += r + nuevos.map(a => `<circle class="tp" cx="${n1(a.x)}" cy="${n1(a.y)}" r="${n1(f * 0.24)}"/>`).join(''); // el punto queda encima: ningún número lo tapa
  }
  return `<svg class="traza" viewBox="${m}" role="img" aria-label="${pie}">${g}</svg>`;
}
