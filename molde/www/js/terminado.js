// Lo que pasa después de cortar: cuánto tiene que medir la prenda cosida, qué se corrige al probarla
// y cuánto se agranda el molde si la tela encoge.
import { largo, caja } from './geom.js';
import { hiloRect, medidasDe, TORSO } from './moldes.js';

const lado = (p, n) => p.lados.filter(l => l.n === n).reduce((s, l) => s + largo(l.p), 0);
function anchoEn(p, y) { // de orilla a orilla de la línea de coser, a la altura y
  const c = p.costura, xs = []; for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length]; if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); }
  return xs.length ? Math.max(...xs) - Math.min(...xs) : 0;
}
const pinzas = p => p.marcas.filter(k => k.t === 'pinza').map(k => k.p); // [orilla, punta, orilla]
const neto = q => (q.cruces.at(-1) - (q.tramos?.ini || 0)) * q.copias; // pretina sin costura ni cruce

// Medidas de la prenda ya cosida y planchada, en mm. `r` es el molde sin encogimiento.
export function terminadas(prenda, r, m) {
  const e = r.entero || r, S = filas(prenda, e, m), b = e.base0; if (!b) return S;
  // Con líneas cambiadas a mano: el largo se vuelve a medir en el molde, y lo que ya no se puede asegurar no se escribe
  const id = p => b.piezas.find(x => x.id === p.id), baja = [...e.piezas].reverse().find(p => p.lados.some(l => l.n === 'ruedo') && /^falda|^trasero|^panel/.test(p.id)) || e.piezas.find(p => p.lados.some(l => l.n === 'ruedo'));
  const fondo = p => Math.max(...p.costura.map(q => q[1])), dl = baja && id(baja) && (!TORSO.includes(prenda) || /^falda/.test(baja.id)) ? fondo(baja) - fondo(id(baja)) : 0;
  const ancho = p => p.lados.some((l, i) => /costado|cintura|centro/i.test(l.n) && l.p.some((q, j) => Math.abs(q[0] - (id(p)?.lados[i].p[j] || q)[0]) > 1)), movio = e.piezas.some(ancho);
  return S.filter(z => !(movio && (z.k === 'tCintura' && !e.rects.some(q => q.id === 'pretina') || z.k === 'tCadera'))).map(z => /^tLargo(Falda)?$/.test(z.k) ? { ...z, v: z.v + dl } : z);
}
function filas(prenda, r, m) {
  const e = r.entero || r, P = id => e.piezas.find(p => p.id === id), R = id => e.rects.find(q => q.id === id), mc = e.mc ?? 10, F = P('delantero'), B = P('trasero'), M = P('manga'), S = [], pon = (k, v, a, d) => { if (v > 0) S.push({ k, v, ...(a ? { a } : {}), ...(d ? { d } : {}) }); }; // `a`: a qué altura se mide, cuando no es evidente
  const pre = R('pretina'), banda = R('bandaRuedo'), puno = R('puno') || R('punoCamisa'), bajoBanda = banda ? banda.h / 2 - mc : 0;
  if (TORSO.includes(prenda)) {
    const axila = p => Math.max(...p.lados.find(l => l.n === 'sisa').p.map(q => q[0]));
    const sisa = 2 * (axila(F) + axila(B) - (e.tabla || 0)); (e.enBusto || 0) > sisa + 3 ? pon('tBusto', e.enBusto) : pon('tPecho', sisa);
    pon('tCintura', e.cinturaTotal || e.enCintura); pon('tCadera', e.enCadera);
    const ru = p => Math.max(...(p.lados.find(l => l.n === 'ruedo')?.p || [[0]]).map(q => q[0]));
    if (F.lados.some(l => l.n === 'ruedo') && !banda) pon('tRuedo', 2 * (ru(F) + ru(B) - (e.tabla || 0)));
    pon(e.arriba && e.alCanesu ? 'tHombroC' : 'tHombro', e.arriba?.S ? Math.hypot(e.arriba.S[0] - e.arriba.N[0], e.arriba.S[1] - e.arriba.N[1]) : lado(F, 'hombro'));
    if (M) { pon('tManga', Math.max(...M.costura.map(q => q[1])) + (puno ? puno.h / 2 - mc : 0)); pon('tBrazo', M.ancho); }
    const bajo = Math.max(...B.costura.filter(q => q[0] < 1).map(q => q[1])), nuca = Math.min(...B.costura.filter(q => q[0] < 1).map(q => q[1]));
    pon('tLargo', bajo - nuca + (e.alCanesu || 0) + bajoBanda + (['vestido', 'vestidoRecto', 'jumper'].includes(prenda) ? m.largo * 10 : 0));
    return S;
  }
  if (prenda === 'gabacha') { const p = e.piezas[0], y = p.costura.map(q => q[1]); pon('tPeto', 2 * p.lados.find(l => l.n === 'arriba').p.at(-1)[0]); pon('tAncho', 2 * Math.max(...p.costura.map(q => q[0]))); pon('tLargoTotal', Math.max(...y) - Math.min(...y)); return S; }
  if (pre) pon('tCintura', neto(pre));
  if (['pantalon', 'licra', 'pantalonVestir'].includes(prenda)) {
    const cruz = p => p.lados.find(l => l.n === 'entrepierna').p[0][1], alto = pre ? (pre.h - 2 * mc) / 2 : 0;
    if (!pre) pon('tCinturaSin', 2 * (lado(F, 'cintura') + lado(B, 'cintura')));
    { const y0 = p => p.lados.find(l => l.n === 'cintura').p.reduce((a, q) => q[0] < a[0] ? q : a)[1], y = p => prenda === 'pantalonVestir' ? Math.min(...p.piquetes.filter(q => q[0] < p.caja.x0 + p.caja.w / 2 && q[1] > cruz(p) * 0.5).map(q => q[1])) : cruz(p) * 0.72; pon('tCadera', 2 * (anchoEn(F, y(F)) + anchoEn(B, y(B))), y(B) - y0(B) + alto, pre && 'aBajoP'); }
    pon('tMuslo', anchoEn(F, cruz(F) + 1) + anchoEn(B, cruz(B) + 1));
    pon(pre ? 'tTiroFs' : 'tTiroF', lado(F, 'tiro')); pon(pre ? 'tTiroBs' : 'tTiroB', lado(B, 'tiro'));
    pon('tEntre', lado(F, 'entrepierna')); pon('tBoca', lado(F, 'ruedo') + lado(B, 'ruedo')); pon('tCostado', lado(B, 'costado') + alto); return S;
  }
  // faldas
  if (prenda === 'faldaRecta') { pon('tCadera', 2 * Math.max(...[F, B].map(p => Math.max(...p.costura.map(q => q[0])))) * 2); pon('tRuedo', 2 * (lado(F, 'ruedo') + lado(B, 'ruedo'))); }
  if (prenda === 'circular') { const c = e.piezas[0]; pon('tCinturaSin', e.base); pon('tRuedo', lado(c, 'ruedo') * 2 * c.copias); }
  if (prenda === 'faldaElastico') { const q = R('panelFalda'); pon('tRuedo', (q.w - 2 * mc) * q.copias); }
  if (prenda === 'faldaPisos') { const q = e.rects.at(-1); pon('tRuedo', (q.w - 2 * mc) * q.copias); }
  if (e.pal) pon('tRuedo', e.pal.n * e.pal.vis);
  pon('tLargoFalda', m.largo * 10); return S;
}

// Lo que se siente al probar la tela barata y qué medida del molde lo corrige: [medida, señal, cuánto se propone en cm]
const SENALES = [['pecho', 1, 2], ['pecho', -1, 2], ['espalda', -1, 1], ['espalda', 1, 1], ['cuello', 1, 1], ['cuello', -1, 1], ['altoBusto', 1, 1], ['altoBusto', -1, 1], ['panza', 1, 2], ['cintura', 1, 2], ['cintura', -1, 2], ['cadera', 1, 2], ['cadera', -1, 2], ['tiro', 1, 1], ['tiro', -1, 1], ['talle', 1, 1], ['talle', -1, 1], ['manga', 1, 1], ['manga', -1, 1], ['largo', 1, 2], ['largo', -1, 2]];
export const senales = (prenda, o, tipo) => { const M = medidasDe(prenda, o, tipo); return SENALES.filter(([k]) => M.includes(k)); };

// Qué piezas cambiaron y hay que volver a cortar
export function cambiadas(a, b) {
  const x = r => [...(r.entero || r).piezas.map(p => [p.id, p.costura]), ...(r.entero || r).rects.map(q => [q.id, [[q.w, q.h]]])], A = new Map(x(a));
  return x(b).filter(([id, c]) => { const o = A.get(id); return !o || o.length !== c.length || c.some((q, i) => Math.hypot(q[0] - o[i][0], q[1] - o[i][1]) > 0.6); }).map(([id]) => id);
}

// La tela que encoge se corta más grande: 3 % a lo largo quiere decir que de 100 cm quedan 97.
export function encoger(r, enc) {
  if (!enc || !(enc[0] || enc[1])) return r; const ky = 1 / (1 - enc[0] / 100), kx = 1 / (1 - enc[1] / 100), q = z => [z[0] * kx, z[1] * ky], Q = a => a.map(q);
  const pieza = p => { const corte = Q(p.corte), n = { ...p, lados: p.lados.map(l => ({ ...l, p: Q(l.p) })), costura: Q(p.costura), corte, caja: caja(corte), marcas: p.marcas.map(m => ({ ...m, p: Q(m.p) })), piquetes: Q(p.piquetes), hilo: Q(p.hilo) }; if (p.vista) n.vista = Q(p.vista); if (p.centro) n.centro = q(p.centro); if (p.letras) n.letras = p.letras.map(l => ({ ...l, q: q(l.q) })); return n; };
  const recta = c => { const s = hiloRect(c), [a, b] = s === 'largo' ? [ky, kx] : s === 'sesgo' ? [Math.sqrt(kx * ky), 1] : [kx, ky], n = { ...c, w: c.w * a, h: c.h * b }; if (c.cruces) n.cruces = c.cruces.map(x => x * a); if (c.panos) n.panos = c.panos.map(x => x * a); return n; };
  const pal = r.pal && { ...r.pal, vis: r.pal.vis * kx, visC: r.pal.visC * kx, fondo: r.pal.fondo * kx, paso: r.pal.paso * kx, orilla: r.pal.orilla * kx, cin: r.pal.cin * kx, F: r.pal.F * kx };
  return { ...r, piezas: r.piezas.map(pieza), rects: r.rects.map(recta), ...(pal ? { pal } : {}), entero: r.entero || r };
}
// De un cuadro de 50 cm: cuánto quedó después de lavar
export const porcientoEncoge = quedo => Math.max(0, Math.min(15, Math.round((1 - quedo / 50) * 1000) / 10));
