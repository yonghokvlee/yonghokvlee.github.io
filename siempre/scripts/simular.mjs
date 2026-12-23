// Juega con cada persona. Mide lo que pasa en el juego; el abandono es un supuesto, no un dato.
import { PERSONAS } from './personas.mjs'; import * as M from '../src/motor.js'; import { VECINOS, PISTAS } from '../src/datos.js';
export function jugarDia(p, h, r, o = {}) {
  const t = new M.Turno(p); let mano = 0.6, ocio = 0, foco = null, muertos = 0, desc = 0; const apu = new Set(); const pr = Math.max(0.72, 1 - p.dia * 0.012), n = M.enVenta(p).length; const toques = [];
  while (!t.fin && t.t < 400) {
    t.tic(0.05); mano -= 0.05; for (const c of t.v) if (c?.apuro) apu.add(c.id); const l = t.v.filter(Boolean).sort((a, b) => a.id - b.id); if (!l.length) { ocio += 0.05; continue; } if (mano > 0) continue;
    const c = l[0]; let g = h.r * 1.5 * pr * (0.72 + Math.log2(n) * 0.13) * (0.8 + r() * 0.4) * (t.oscuro ? 1.25 : 1) * (t.orden ? 1.3 : 1);
    if (foco !== c.id) { foco = c.id; const piensa = { muestra: .25, siempre: .35, mas: .7, sin: .9, mismo: 1.1, pista: 1.1, cambio: .3 }[c.modo] ?? .8; mano = h.r * 1.5 * piensa; 
      if (!c.vio && c.modo !== 'pista' && !c.tapado) { const v = c.igual || c.v, w = (p.vecinos[v]?.visitas || 0) + (p.dia === 1 ? 1 : 0); c.sabe = r() < 1 - Math.exp(-(w + 0.35) * h.m * 0.95) * (['sin', 'mas', 'mismo'].includes(c.modo) ? 1.15 : 1); if (!c.sabe) { if (r() < 0.75) { t.mirar(c); c.sabe = true; mano += 0.6; } } } continue; }
    if (c.tapado && c.sabe === undefined) { c.sabe = r() < 0.5 + h.m * 0.5; if (!c.sabe) { t.mirar(c); mano = 0.5; continue; } }
    let k = c.modo === 'pista' ? PISTAS[c.pista].find(x => p.stock[x] > 0) ?? PISTAS[c.pista][0] : Object.keys(c.falta)[0];
    if (r() < h.e || (!c.vio && c.sabe === false && r() < 0.6)) { const v = M.enVenta(p); k = v[r() * v.length | 0]; if (c.sabe === false) { t.mirar(c); c.sabe = true; } }
    if (t.gato?.c === k) desc++; t.tocar(k); toques.push(t.t); mano = g;
  }
  return { ...t.r, ocio: ocio / t.t, apu: apu.size / t.plan.length, toquesMin: toques.length / t.t * 60, gato: desc, modos: new Set(t.plan.map(x => x.modo)).size };
}
if (import.meta.url.endsWith(process.argv[1]?.split('/').pop())) {
  const R = +(process.argv[2] || 12), D = {}; const compras = [], dur = [];
  for (let k = 0; k < R; k++) for (const h of PERSONAS) { const r = M.azar(k * 1000 + h.edad * 7 + h.nombre.length), p = M.partidaNueva(k * 17 + h.edad); let ult = 0;
    for (let d = 1; d <= 30; d++) { const q0 = p.dinero, x = jugarDia(p, h, r); M.surtir(p); let c = 0; for (const m of M.siguientes(p)) if (p.dinero - m.q > 15 && M.comprar(p, m.id)) { c++; compras.push([d, m.id]); }
      (D[d] ||= []).push({ t: x.t, idos: x.idos / (x.servidos + x.idos), ocio: x.ocio, apu: x.apu, tm: x.toquesMin, mem: x.deMemoria / Math.max(1, x.servidos), err: x.errores, gan: p.dinero - q0, din: p.dinero, r: x.mejorRacha, h, tipo: x.tipo, no: x.noHabia, c }); } }
  const md = (a, q = .5) => a.sort((x, y) => x - y)[a.length * q | 0]; console.log('dia  dur(p10-p50-p90)  idos% ocio% apuro%  toques/min memoria% err  noHay  racha  dinero  compra%');
  for (const d of [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25, 30]) { const a = D[d], f = k => a.map(x => x[k]), pr = k => f(k).reduce((x, y) => x + y, 0) / a.length; console.log(String(d).padStart(3), [.1, .5, .9].map(q => md(f('t'), q).toFixed(0)).join('-').padEnd(12), (pr('idos') * 100).toFixed(0).padStart(4), (pr('ocio') * 100).toFixed(0).padStart(5), (pr('apu') * 100).toFixed(0).padStart(5), pr('tm').toFixed(0).padStart(5), (pr('mem') * 100).toFixed(0).padStart(6), pr('err').toFixed(1).padStart(5), pr('no').toFixed(1).padStart(5), md(f('r')).toString().padStart(5), md(f('din')).toString().padStart(6), (pr('c') * 100).toFixed(0).padStart(5)); }
  const peor = PERSONAS.map(h => [h.nombre, ...['idos', 'ocio'].map(k => { const a = Object.values(D).flat().filter(x => x.h === h); return Math.round(a.reduce((s, x) => s + x[k], 0) / a.length * 100); })]); console.log('más pierden:', peor.sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0].split(',')[0] + ' ' + x[1] + '%').join(' · ')); console.log('más esperan:', peor.sort((a, b) => b[2] - a[2]).slice(0, 5).map(x => x[0].split(',')[0] + ' ' + x[2] + '%').join(' · '));
  const by = {}; compras.forEach(([d, id]) => (by[id] ||= []).push(d)); console.log(Object.entries(by).map(([k, a]) => k + ':' + md(a)).join(' '));
}
