// Usa el motor y los textos reales con 36 personas inventadas durante 60 días. Mide, no adivina gustos.
// Supuestos: velocidad de lectura por persona, 0.8 s por decisión y 0.35 s por toque.
import * as M from '../www/js/motor.js'; import { personas } from './personas.mjs';
const cont = {}; for (const l of ['es', 'en', 'ko']) cont[l] = M.leer((await import(`../www/js/tests-${l}.js`)).default, await import(`../www/js/mas-${l}.js`), l);
const pal = (s, l) => l === 'ko' ? s.replace(/\s/g, '').length / 2.6 : s.split(/\s+/).length;
const SEM = process.argv[2] || 'a', DIAS = +(process.env.DIAS || 60), JUEGO = !process.argv.includes('sinjuego'), OTRA = !process.argv.includes('sinotra'), SX = [1, 1, -1, -1], SY = [1, -1, 1, -1];
const OTRA2 = !process.argv.includes('siete');
// Supuestos: con "pesimista" la gente abre dos de cada tres días y aguanta la mitad del tiempo.
const PES = process.argv.includes('pesimista'), FALTA = PES ? .35 : .12;
const gum = r => -Math.log(-Math.log(r() * .998 + .001));
const seg = (p, w, d = 1) => w / p.ppm * 60 + d * 1.15;
export function correr(sem = SEM, ps = personas) {
  const tipos = {}, out = [];
  for (const q of ps) { const p = PES ? { ...q, min: q.min / 2 } : q;
    const l = p.ig.slice(0, 2), C = cont[l], r = M.rng(sem + p.n), S = M.nuevo('2027-01-04'); let ok = 0, aha1 = 0, aha2 = 0, tot = 0, t1 = [], vacios = 0, minutos = [], nuevos = [], vistos = new Set(), rep = 0, lec = 0, jt = 0;
    for (let k = 0; k < DIAS; k++) {
      const f = M.defecha(M.num('2027-01-04') + k); if (k && r() < FALTA) continue; // algunos días nadie abre nada
      M.entrar(S, f); M.cubrir(S, f); let s = 0, nue = 0; const d = C.dias[M.cartaDe(f)], v = p.r[d.eje], o = v * 1.6 + gum(r) - gum(r) > 0 ? 0 : 1;
      M.contestar(S, f, o); M.darCarta(S, d.carta, f); s += seg(p, pal(d.q + ' ' + d.o.join(' ') + ' ' + d.r[o], l)); if (!aha1) aha1 = s; lec++; if (vistos.has('d' + d.q)) rep++; else nue++; vistos.add('d' + d.q);
      const reto = () => { let w = 0; for (const x of M.juego(f)) { const t = C.T[x.id], k2 = x.id + x.q + x.o; w += pal(t.q[x.q].q + ' ' + t.q[x.q].o[x.o], l) + 6; if (vistos.has(k2)) rep++; vistos.add(k2); } s += seg(p, w, 5) + 5; nue++; }; let falta = JUEGO; if (falta && k) { reto(); falta = false; } // el primer día el reto aparece después del primer test
      const ab = M.ORDEN.slice(0, M.abiertos(S.usos.length)).filter(id => !S.tests[id]); if (OTRA) ab.unshift(...M.regresan(S, f));
      for (const id of ab) { if (s > p.min * 60) break; const t = C.T[id]; let w = 0, z;
        if (t.tipo === 'test') { const resp = t.q.map(() => { let b = 0, m = -9; for (let i = 0; i < 4; i++) { const u = 1.5 * (SX[i] * p.r[t.ejes[0]] + SY[i] * p.r[t.ejes[1]]) + gum(r); if (u > m) { m = u; b = i; } } return b; }); const usa = OTRA2 ? resp.findIndex((_, i) => M.seguro(resp.slice(0, i + 1))) + 1 : 7, pt = M.puntos(resp.slice(0, usa)), ty = M.tipo(pt); w = pal(t.q.slice(0, usa).map(q => q.q + ' ' + q.o.join(' ')).join(' '), l); const ts = seg(p, w, usa); t1.push(ts); const R = t.r[ty]; s += ts + seg(p, pal(Object.values(R).join(' '), l)); z = { p: pt, r: ty, resp, f, otra: S.tests[id] ? 1 : 0 }; const verdad = (p.r[t.ejes[0]] > 0 ? 0 : 2) + (p.r[t.ejes[1]] > 0 ? 0 : 1); tot++; ok += verdad === ty; if (!aha2) aha2 = (k ? 999 : s - seg(p, pal(Object.values(R).slice(1).join(' '), l)) + seg(p, 15)); const c = M.DE[id][ty]; (tipos[id] ||= {})[c] = (tipos[id][c] || 0) + 1; M.darCarta(S, c, f); }
        else if (t.tipo === 'tabla') { s += seg(p, pal(t.c.join(' '), l), 6) + 6; if (!aha2) aha2 = s + seg(p, 15); z = { m: [1, 2, 3], f }; } else { s += seg(p, 25, 2) + 6; z = { n: ['a', 'b'], f }; }
        S.tests[id] = z; nue++; if (falta) { reto(); falta = false; } }
      if (JUEGO && !process.argv.includes('sinronda')) { let q = 1; while (s < p.min * 30 && q < 4) { s += seg(p, 60, 5) + 10; q++; } } minutos.push(s / 60); nuevos.push(nue); if (nue === 0) vacios++;
    }
    const e = M.ejes(S, C.dias), ej = M.EJES.split('').filter(x => Math.sign(e[x]) === Math.sign(p.r[x])).length;
    const sem2 = minutos.slice(0, 7).reduce((a, b) => a + b) / 7, tarde = minutos.slice(21).reduce((a, b) => a + b) / minutos.slice(21).length;
    out.push({ n: p.n, aha1, aha2, dias: S.usos.length, acierto: ok / tot, seg: t1.reduce((a, b) => a + b) / t1.length, sem1: sem2, desp: tarde, solo1: nuevos.slice(14).filter(x => x <= 1).length / nuevos.slice(14).length, vacios, retrato: ej, mazo: Object.keys(S.mazo).length, hechos: Object.keys(S.tests).length });
  }
  return { out, tipos };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const { out, tipos } = correr();
  if (process.argv.includes('tabla')) console.table(out.map(o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(2) : v]))));
  const m = k => out.reduce((a, o) => a + o[k], 0) / out.length; console.log(['aha1', 'aha2', 'acierto', 'seg', 'sem1', 'desp', 'solo1', 'vacios', 'retrato', 'mazo'].map(k => k + ' ' + m(k).toFixed(2)).join(' | '));
  const raro = Object.entries(tipos).map(([t, x]) => M.DE[t].map(c => c + ':' + (x[c] || 0)).join(' ')); console.log(raro.join('\n'));
}
