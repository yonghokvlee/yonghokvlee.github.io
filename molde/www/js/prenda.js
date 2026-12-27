// La prenda terminada, dibujada con las mismas piezas del molde y en la misma escala que la tela.
import { patron } from './telas.js'; import { caja, curva } from './geom.js'; import { TORSO, vestida } from './moldes.js';
const pol = a => 'M' + a.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
const lin = a => 'M' + a.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L');
const esp = a => a.map(([x, y]) => [-x, y]);
const tira = a => [...esp(a).reverse(), ...a]; // de un hombro al otro pasando por el centro
const de = (p, n) => p.lados.find(l => l.n === n).p;
let serie = 0;
export const botonesPolo = r => r.rects.find(q => q.id === 'tapeta').cruces; // desde el escote para abajo
export function vista(prenda, r, m, o, tela, { marco = null, fondo = false } = {}) {
  r = vestida(r); const id = 't' + (++serie), F = [], S = [], C = [], pts = []; // rellenos, líneas de costura, contornos sueltos
  const cuerpo = (a, g = 0, dx = 0, dy = 0) => { F.push({ d: pol(a), g, dx, dy }); };
  const M = Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v * 10]));
  const P = id => r.piezas.find(p => p.id === id);
  const mitades = (q, y = 0) => { const a = q.map(([x, v]) => [Math.max(x, 0), v + y]); return a; };
  const doble = a => [...a, ...esp(a).reverse()];
  // borde derecho de una pieza sobre el doblez, de arriba a abajo
  const borde = (p, ns) => ns.flatMap(n => de(p, n));
  if (TORSO.includes(prenda)) {
    const f = P('delantero'), mg = P('manga'), esc = de(f, 'escote').filter(q => q[0] >= 0), z = f.lados.some(l => l.n === 'pinza') ? P('trasero') : f, sisa = de(z, 'sisa'), cos = de(z, 'costado'), bajo = z.lados.find(l => l.n === 'ruedo' || l.n === 'cintura').p.map(q => [Math.max(0, q[0]), q[1]]);
    if (mg) {
      const cab = de(mg, 'sisa'), T = cab[cab.length - 1], Sh = sisa[0], U = sisa[sisa.length - 1], [wb, lar] = de(mg, 'ruedo')[0], largaM = lar > T[1] * 2.6;
      // la manga cae desde la punta del hombro: el doblez queda afuera y la costura, detrás del cuerpo
      const fi = (largaM ? 66 : 46) * Math.PI / 180, an = fi - Math.PI / 2, c = Math.cos(an), s = Math.sin(an), tr = ([x, y]) => [Sh[0] - x * c - y * s, Sh[1] - x * s + y * c];
      const curvaH = [[0, 0], [-4, 8], [-7, 22]].map(tr), der = [[Sh[0] - 16, Sh[1] - 3], ...curvaH, tr([-7 + 6 * (largaM ? 1 : 0), lar]), tr([wb, lar]), tr([T[0], T[1]]), [U[0] - 70, U[1] + 6], [Sh[0] - 70, Sh[1] + 20]];
      const g = an * 180 / Math.PI, h = [tr([-7, lar - 24]), tr([wb + (T[0] - wb) * 0.1, lar - 24])]; if (h[1][0] < U[0] + 3) { const k = (U[0] + 3 - h[0][0]) / (h[1][0] - h[0][0]); h[1] = [U[0] + 3, h[0][1] + (h[1][1] - h[0][1]) * k]; } // la puntada termina donde empieza el cuerpo
      F.push({ d: pol(der), g }, { d: pol(esp(der)), g: -g }); pts.push(...der, ...esp(der)); S.push(lin(h), lin(esp(h)));
    }
    const med = [...esc, ...sisa, ...cos, ...bajo]; const cu = doble(med); F.push({ d: pol(cu), g: 0 }); pts.push(...cu);
    const yb = bajo[bajo.length - 1][1];
    if (prenda === 'blusa') { const [a, p] = f.marcas[0].p; for (const s of [1, -1]) C.push(lin([[s * (a[0] - 6), a[1]], [s * p[0], p[1]]])); }
    if (prenda === 'capucha' || prenda === 'chumpa') { const zip = prenda === 'chumpa';
      const w = cos[1][0], h = r.rects[0].h / 2 - 8, k = P('canguro').lados.map(l => l.p[0]), y0 = yb - P('canguro').costura.reduce((s, q) => Math.max(s, q[1]), 0), med = [k[0], k[1], k[2], k[3], [zip ? k[0][0] : 0, k[3][1]]].map(([x, y]) => [x, y + y0]), bo = zip ? [med, esp(med)] : [doble(med)];
      F.push(...bo.map(a => ({ d: pol(a), g: 0 })), { d: pol([[-w, yb], [w, yb], [w * 0.93, yb + h], [-w * 0.93, yb + h]]), g: 0, som: 1 }); pts.push([0, yb + h]);
      for (let i = -9; i <= 9; i++) C.push(lin([[w * i / 9.8, yb + 5], [w * i / 10.4, yb + h - 5]]));
      if (P('capucha')) { const n = esc[esc.length - 1][0], fd = esc[0][1], H = P('capucha').caja.h * 0.86, g = curva([n + 6, 6], [n + 62, -H * 0.42], [n * 0.9 + 30, -H * 0.93], [0, -H]), d = curva([n * 0.2, fd + 2], [n + 22, -H * 0.18], [n * 0.95, -H * 0.8], [0, -H * 0.84]);
      F.push({ d: pol([[0, fd + 4], [n * 0.6, fd * 0.7], ...g, ...esp(g).reverse(), [-n * 0.6, fd * 0.7]]), g: 0 }, { d: pol([...d, ...esp(d).reverse()]), g: 0, som: 3 }); pts.push([0, -H]);
      if (!zip) for (const s of [1, -1]) C.push(lin([[s * n * 0.42, fd - 6], [s * n * 0.5, fd + 58], [s * n * 0.46, fd + 96]])); } else { const a = r.rects.find(q => q.id === 'cuelloAlto').h / 2 - 8, n = esc.at(-1)[0], t = esc.map(([x, y], i) => [x * 0.93, y - a * (0.95 + 0.25 * i / (esc.length - 1))]); F.push({ d: pol([...tira(esc), ...tira(t).reverse()]), g: 0, som: 1 }, { d: pol([...tira(t), [0, t.at(-1)[1] - 6]]), g: 0, som: 3 }); pts.push([0, -a * 1.2]); for (let i = -4; i <= 4; i++) if (i) { const x = n * i / 4.6, q = esc.reduce((u, v) => Math.abs(v[0] - Math.abs(x)) < Math.abs(u[0] - Math.abs(x)) ? v : u); C.push(lin([[x, q[1] - 5], [x * 0.94, q[1] - a + 4]])); } }
      if (zip) { const y0 = esc[0][1] - (P('capucha') ? 0 : r.rects.find(q => q.id === 'cuelloAlto').h / 2 - 12); C.push(lin([[-5, y0], [-5, yb + h]]), lin([[5, y0], [5, yb + h]]), lin([[0, y0], [0, yb + h]]), lin([[-4, y0 + 8], [4, y0 + 8], [3, y0 + 34], [-3, y0 + 34], [-4, y0 + 8]])); S.push(lin([[12, esc[0][1] + 4], [12, yb]]), lin([[-12, esc[0][1] + 4], [-12, yb]])); }
    }
    if (['basico', 'jumper', 'vestidoRecto'].includes(prenda)) for (const { p: [a, q, b] } of f.marcas.filter(k => k.t === 'pinza')) for (const s of [1, -1]) C.push(lin([[s * Math.min((a[0] + b[0]) / 2, cos[0][0] - 4), (a[1] + b[1]) / 2 > yb ? yb : (a[1] + b[1]) / 2], [s * q[0], q[1]]]));
    if (prenda === 'jumper') {
      const n = Math.round(r.pal.n / 2), wc = cos.at(-1)[0], wf = Math.max(wc * 1.25, wc + M.largo * 0.16), l = M.largo, y = k => yb - 4 * Math.abs(k), y2 = k => yb + l * (1 - 0.035 * k * k), fa = doble([[0, yb], [wc, yb - 4], ...[1, 0.75, 0.5, 0.25, 0].map(k => [wf * k, y2(k)])]); F.push({ d: pol(fa), g: 0 }); pts.push(...fa);
      for (let i = 0; i < n; i++) { const k = i / n * 2 - 1, k2 = (i + 0.62) / n * 2 - 1; if (i) C.push(lin([[wc * k, y(k)], [wf * k, y2(k)]])); F.push({ d: pol([[wc * k, y(k)], [wf * k, y2(k)], [wf * k2, y2(k2)]]), sombra: 1 }); }
      C.push(lin([[-wc, yb - 4], [0, yb], [wc, yb - 4]]));
    } else if (prenda === 'vestidoRecto') {
      const q = P('faldaTrasera'), cc = de(q, 'costado'), x0 = cc[0][0], y0 = cc[0][1], wc = cos.at(-1)[0] - 6, k = Math.max(1, (cc.at(-1)[0] + de(P('faldaDelantera'), 'costado').at(-1)[0]) / 2 / wc), xq = cc.at(-1)[0], lado = cc.map(([x, y]) => [wc + (x - x0) / Math.max(1, xq - x0) * wc * (k - 1) * 0.92, yb - 5 + y - y0]), fin = lado.at(-1);
      const fa = doble([[0, yb], ...lado, [0, fin[1] + 3]]); F.push({ d: pol(fa), g: 0 }); pts.push(...fa); S.push(lin([[-fin[0] + 3, fin[1] - 30], [fin[0] - 3, fin[1] - 30]])); C.push(lin([[-wc, yb - 5], [0, yb], [wc, yb - 5]]));
      for (const { p: [a, z, b] } of P('faldaDelantera').marcas.filter(k => k.t === 'pinza')) for (const s of [1, -1]) C.push(lin([[s * (a[0] + b[0]) / 2, yb], [s * z[0], yb + z[1]]]));
    } else if (prenda === 'vestido') {
      const q = r.rects.find(x => x.id === 'panelFalda'), wc = cos[1][0], wf = Math.min(q.w * 0.42, wc * 1.95), l = M.largo;
      const fa = doble([[0, yb - 1], [wc, yb - 4], [wf, yb + l * 0.96], [wf * 0.7, yb + l * 0.985], [wf * 0.35, yb + l], [0, yb + l]]); F.push({ d: pol(fa), g: 0 }); pts.push(...fa);
      for (const k of [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]) C.push(lin([[wc * k, yb + 3], [wc * k * 1.15, yb + l * (0.28 + 0.12 * Math.abs(k))]]));
      S.push(lin([[-wf * 0.97, yb + l * 0.96 - 28], [-wf * 0.35, yb + l - 30], [wf * 0.35, yb + l - 30], [wf * 0.97, yb + l * 0.96 - 28]]));
    } else if (!['capucha', 'chumpa', 'basico'].includes(prenda)) S.push(lin(doble([...bajo].map(([x, y]) => [x, y - 24]))));
    const cue = de(f, 'escote').filter(q => q[0] >= 0), nw = cue[cue.length - 1][0], fd = cue[0][1];
    if (['camisa', 'bata', 'camisaVestir', 'polo'].includes(prenda)) {
      const h = fd + 18, atras = [[-nw, 0], [-nw * 0.6, -20], [nw * 0.6, -20], [nw, 0], [nw * 0.55, 14], [-nw * 0.55, 14]]; F.push({ d: pol(atras), g: 0, som: 1 }); pts.push([0, -24]);
      for (const s of [1, -1]) F.push({ d: pol([[0, fd], [s * nw * 0.55, fd * 0.62], [s * nw, 0], [s * (nw * 0.62), -20], [s * (nw + 34), 22], [s * (nw * 0.72 + 14), h + 12]]), g: s * 28 });
      C.push(r.abreFrente ? lin([[15, fd + 6], [15, fd + r.abreFrente], [-15, fd + r.abreFrente], [-15, fd + 6]]) : lin([[15, fd + 6], [15, yb]])); if (r.abreFrente) for (const x of botonesPolo(r)) C.push(`M-5 ${fd + x}a5 5 0 1 0 10 0a5 5 0 1 0-10 0`); for (const k of f.marcas.filter(k => k.t === 'boton')) C.push(`M${k.p[0][0] - 5} ${k.p[0][1]}a5 5 0 1 0 10 0a5 5 0 1 0-10 0`);
      const b = f.marcas.find(k => k.t === 'bolsa'); if (b) F.push({ d: pol(b.p), g: 0 });
      if (r.arriba) for (const s of [1, -1]) C.push(lin([r.arriba.a, r.arriba.b].map(([x, y]) => [x * s, y])));
      if (prenda === 'bata') { const z = r.rects.find(x => x.id === 'bolsaBaja'), w = z.w - 20, y = P('delantero').caja.y0 + 0; void y; for (const s of [1, -1]) { const x0 = s * (cos[0][0] * 0.55) - w / 2, y0 = cos[0][1] + (yb - cos[0][1]) * 0.42; F.push({ d: pol([[x0, y0], [x0 + w, y0], [x0 + w, y0 + w * 1.1], [x0, y0 + w * 1.1]]), g: 0 }); } }
    } else if (prenda === 'chaleco') {
      const at = de(P('trasero'), 'escote').filter(q => q[0] >= 0); F.push({ d: pol([...tira(at), ...tira(esc).reverse()]), g: 0, som: 3 }); C.push(lin(tira(at)), lin([[15, esc[0][1] + 14], [15, yb + 4]])); S.push(lin(tira(esc.map(([x, y]) => [x + 5, y + 8]))));
      for (const k of f.marcas.filter(k => k.t === 'boton')) C.push(`M-5 ${k.p[0][1]}a5 5 0 1 0 10 0a5 5 0 1 0-10 0`);
    } else if (prenda === 'filipina') {
      const at = de(P('trasero'), 'escote').filter(q => q[0] >= 0); F.push({ d: pol([...doble(at), ...doble(at.map(([x, y]) => [x * 1.08, y + 46])).reverse()]), g: 0, som: 3 }, { d: pol(doble([...esc, ...at.map(([x, y]) => [x, y]).reverse()])), g: 0, som: 3 });
      S.push(lin(tira(esc.map(([x, y]) => [x + 5, y + 11])))); for (const k of f.marcas.filter(k => k.t === 'bolsa')) for (const s of k.solo ? [1] : [1, -1]) { F.push({ d: pol(k.p.map(([x, y]) => [x * s, y])), g: 0 }); S.push(lin([[k.p[0][0] * s, k.p[0][1] + 24], [k.p[1][0] * s, k.p[0][1] + 24]])); }
    } else if (prenda !== 'capucha' && prenda !== 'chumpa') { // tira del cuello
      const a = esc.map(([x, y]) => [x, y + 0]), t = 20, dentro = esc.map(([x, y], i) => { const k = i / (esc.length - 1); return [Math.max(0, x - t * k), y - t * (1 - k)]; }); const an = [...doble(a).slice(0), ...[]]; void an;
      F.push({ d: pol([...esp(a).reverse(), ...a, ...[...dentro].reverse(), ...esp(dentro)]), g: 0, som: 1 });
    }
  } else if (prenda === 'pantalonVestir') {
    const f = P('delantero'), q = Math.max(...de(f, 'cintura').map(p => p[0])), tr = de(f, 'tiro'), yp = tr[tr.length - 1][1], c = f.lados.flatMap(l => l.n === 'bocaBolsa' ? r.esquina : l.p).map(([x, y]) => [Math.max(q + 3 - x, y > yp ? 2 + (y - yp) * 0.05 : 0), y]), w = q + 3 - r.linea.s, ray = f.marcas.find(k => k.t === 'raya').p, y1 = Math.max(...c.map(a => a[1]));
    for (const s of [1, -1]) { const a = c.map(([x, y]) => [s * x, y]); F.push({ d: pol(a), g: 0 }); pts.push(...a); C.push(lin([[s * (q + 3 - ray[0][0]), yp * 0.55], [s * (q + 3 - ray[1][0]), y1]]), lin([[s * (q + 3 - r.linea.bx), 0], [s * (q + 3 - de(f, 'bocaBolsa')[0][0]), r.linea.by]])); }
    F.push({ d: pol([[-w, -34], [w, -34], [w, 0], [-w, 0]]), g: 0, som: 1 }); pts.push([0, -34]);
    for (const k of [-0.62, 0.62]) F.push({ d: pol([[w * k - 7, -38], [w * k + 7, -38], [w * k + 7, 5], [w * k - 7, 5]]), g: 0 });
    C.push(lin([[0, -34], [0, 0]]), 'M6 -17a5 5 0 1 0 10 0a5 5 0 1 0-10 0'); S.push(lin([[30, 2], [30, yp * 0.42], [24, yp * 0.54], [2, yp * 0.62]]));
  } else if (prenda === 'pantalon' || prenda === 'licra') {
    const f = P('delantero'), q = Math.max(...de(f, 'cintura').map(p => p[0])), yp = de(f, 'tiro').slice(-1)[0][1], c = f.costura.map(([x, y]) => [Math.max(q + 4 - x, y > yp ? 2 + (y - yp) * 0.03 : 0), y]); // el tiro queda al centro
    for (const s of [1, -1]) { const a = c.map(([x, y]) => [s * x, y]); F.push({ d: pol(a), g: 0 }); pts.push(...a); }
    const w = q + 4; C.push(lin([[-w, 34], [w, 34]])); for (let i = -7; i <= 7; i++) C.push(lin([[w * i / 7.6, 5], [w * i / 7.7, 30]])); const y = Math.max(...c.map(a => a[1])) - 24, hx = c.filter(a => a[1] > y).map(a => a[0]); S.push(lin([[Math.min(...hx), y], [Math.max(...hx), y]]), lin([[-Math.min(...hx), y], [-Math.max(...hx), y]]));
  } else if (prenda === 'gabacha') {
    const p = P('delantal'), a = doble(p.costura.filter(q => q[0] > 0.5 || q[1] < 1 || q[1] > p.caja.y1 - 40)); const b = caja(p.costura), t = de(p, 'arriba')[1][0], w = b.x1, by = de(p, 'orilla')[0][1];
    const lad = [...de(p, 'arriba'), ...de(p, 'sisa'), ...de(p, 'orilla'), ...de(p, 'ruedo')], full = doble(lad); void a; F.push({ d: `M${-t} 2C${-t} ${-t * 2.1} ${t} ${-t * 2.1} ${t} 2L${t - 16} 2C${t - 16} ${-t * 1.65} ${-t + 16} ${-t * 1.65} ${-t + 16} 2Z`, g: 0, som: 1 });
    F.push({ d: pol(full), g: 0 }); pts.push(...full, [0, -t * 1.7], [w + 60, by], [-w - 60, by]);
    for (const s of [1, -1]) F.push({ d: `M${s * w} ${by + 2}q${s * 34} 6 ${s * 58} 70l${s * -16} 4q${s * -12}-46 ${s * -42}-52Z`, g: 0 });
    const k = p.marcas[0].p, bo = k[1][0], y0 = k[0][1], y1 = k[2][1]; F.push({ d: pol([[-bo, y0], [bo, y0], [bo, y1], [-bo, y1]]), g: 0 }); S.push(lin([[-bo, y0 + 14], [bo, y0 + 14]]), lin([[0, y0 + 14], [0, y1]]), lin([[-w + 8, b.y1 - 26], [w - 8, b.y1 - 26]]));
  } else if (prenda === 'faldaPisos') {
    const w0 = (M.cintura + 10) / 4, h = 35; let y = h, w = w0; pts.push([0, 0]);
    r.alturas.forEach((al, i) => { // cada piso sale fruncido de la costura del de arriba
      const w1 = Math.max(w + al * 0.3, i ? 0 : (M.cadera + 60) / 4), n = 5 + i * 3, bajo = Array.from({ length: 49 }, (_, j) => { const k = 1 - j / 24; return [w1 * k, y + al * (1 - 0.03 * k * k) + 3 * Math.sin(k * Math.PI * n)]; }), a = [[-w, y - 1], [w, y - 1], ...bajo];
      F.push({ d: pol(a), g: 0 }); pts.push(...a); for (let j = 1 - n; j < n; j++) { const b = Math.abs(j), k = Math.sign(j) * (b - 0.3 * (b % 2)) / n; C.push(lin([[w * k, y + 3], [w * k + (w1 - w) * k * 0.4, y + al * (0.2 + 0.12 * (b * 7 % 3))]])); }
      if (i === r.alturas.length - 1) S.push(lin(bajo.map(([x, z]) => [x * 0.99, z - 26]))); y += al * 0.985; w = w1 * 0.985;
    });
    F.push({ d: pol([[-w0, 0], [w0, 0], [w0, h], [-w0, h]]), g: 0, som: 1 }); for (let i = -8; i <= 8; i++) C.push(lin([[w0 * i / 8.6, 5], [w0 * i / 8.6, h - 5]]));
  } else {
    // faldas
    const cin = (M.cintura + 10) / 2, l = M.largo, cad = (M.cadera + 40) / 2; let ruedo, med = 35;
    if (prenda === 'faldaElastico') ruedo = Math.min(cin + l * 0.55, r.rects[0].w * 0.86); else if (prenda === 'circular') ruedo = cin + l * (o.vuelo === 'entera' ? 1.25 : 0.85); else if (prenda === 'paletones') ruedo = Math.max(cad * 1.12, cin + l * 0.32); else ruedo = cad;
    const w0 = cin / 2, w1 = ruedo / 2, wc = cad / 2, on = prenda === 'circular' ? 13 : prenda === 'faldaElastico' ? 4 : 0; let a;
    if (prenda === 'faldaRecta') { const f = P('delantero'), cc = de(f, 'costado'), x0 = cc[0][0], q = cc[cc.length - 1][0], z = wc / q; void z; a = [[0, 40], ...cc.map(([x, y]) => [w0 + (x - x0) * ((q - w0) / Math.max(1, q - x0)), 40 + y]), [0, 40 + l]]; a = a.map(([x, y]) => [x, y]); }
    else { const bajo = Array.from({ length: 25 }, (_, i) => { const k = 1 - i / 24; return [w1 * k, med + l * (1 - 0.045 * k * k) + on * Math.sin(k * Math.PI * (prenda === 'circular' ? 5 : 7))]; }); a = [[0, med], [w0, med], ...(prenda === 'circular' ? [[w0 + (w1 - w0) * 0.28, med + l * 0.35]] : []), ...bajo]; }
    const d = doble(a); F.push({ d: pol(d), g: 0 }); pts.push(...d, [0, 0]);
    if (prenda === 'paletones') { const n = Math.round(r.pal.n / 2); for (let i = 1; i < n; i++) { const k = i / n * 2 - 1; C.push(lin([[w0 * k, med], [w1 * k, med + l * (1 - 0.045 * k * k)]])); F.push({ d: pol([[w0 * k, med], [w1 * k, med + l * (1 - 0.045 * k * k)], [w1 * k + w1 / n * 0.62, med + l * 0.985]]), sombra: 1 }); } }
    else if (prenda === 'faldaRecta') { for (const s of [1, -1]) C.push(lin([[s * w0 * 0.5, 40], [s * w0 * 0.52, 40 + 70]])); S.push(lin([[-wc + 4, 40 + l - 38], [wc - 4, 40 + l - 38]])); }
    else { for (const k of [-0.8, -0.5, -0.2, 0.2, 0.5, 0.8]) C.push(lin([[w0 * k, med + 4], [w0 * k + (w1 - w0) * k * 0.55, med + l * (prenda === 'circular' ? 0.62 : 0.4)]])); }
    const h = med + (prenda === 'faldaRecta' ? 5 : 0); F.push({ d: pol([[-w0, 0], [w0, 0], [w0, h], [-w0, h]]), g: 0, som: 1 });
    if (prenda !== 'paletones' && prenda !== 'faldaRecta') for (let i = -8; i <= 8; i++) C.push(lin([[w0 * i / 8.6, 5], [w0 * i / 8.6, h - 5]]));
  }
  const b = marco || caja(pts), pad = 26, W = b.x1 - b.x0 + pad * 2, H = b.y1 - b.y0 + pad * 2;
  const g = [...new Set(F.map(f => Math.round(f.g || 0)))], pt = patron(id, tela);
  return `<svg viewBox="${(b.x0 - pad).toFixed(0)} ${(b.y0 - pad).toFixed(0)} ${W.toFixed(0)} ${H.toFixed(0)}" class="viva" aria-hidden="true"><defs>${g.map(a => a ? pt.replace(`id="${id}"`, `id="${id}_${a}"`).replace(/patternTransform="/, `patternTransform="rotate(${a}) `).replace(/patternUnits="userSpaceOnUse">(?=<image)/, `patternUnits="userSpaceOnUse" patternTransform="rotate(${a})">`) : pt).join('')}</defs>${F.map(f => f.sombra ? `<path d="${f.d}" fill="#0B1220" fill-opacity=".16"/>` : `<path class="te" d="${f.d}" fill="url(#${id}${Math.round(f.g || 0) ? '_' + Math.round(f.g) : ''})"/>${f.som ? `<path d="${f.d}" fill="#0B1220" fill-opacity="${f.som * 0.12}"/>` : ''}`).join('')}<path class="ar" d="${C.join('')}"/><path class="pu" d="${S.join('')}"/></svg>`;
}
