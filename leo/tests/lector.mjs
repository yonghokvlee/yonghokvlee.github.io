// Modelo de un lector inventado: qué sabe, cuánto tarda, qué aprende y qué olvida. Lo usan sim.mjs y pantalla.mjs.
import * as M from "../www/js/motor.js"; import { UNIDADES, CUENTOS } from "../www/js/datos.js"; import { partes } from "../www/js/lengua.js";
const PAL = new Map(UNIDADES.flatMap(u => u.palabras.map(p => [p.t, p.s]))), IS = new Map(); UNIDADES.forEach((u, i) => [...u.sil, ...u.palabras.flatMap(p => p.s)].forEach(s => { s = M.sinTilde(s); if (!IS.has(s)) IS.set(s, i); }));
export const prom = l => l.reduce((a, b) => a + b, 0) / (l.length || 1);
export class Lector {
  constructor(P, semilla) { this.P = P; this.r = M.azar(semilla); this.K = new Map(); this.R = new Map(); this.lento = P.edad < 6 ? 1.5 : P.edad > 40 ? 1.7 : 1.1; }
  base(s) { return (IS.get(s) ?? 99) < this.P.sabe ? .85 : this.P.edad > 5 && s.length === 1 ? .5 : .05; }
  k(s) { s = M.sinTilde(s); if (!this.K.has(s)) this.K.set(s, this.base(s)); return this.K.get(s); }
  aprende(s, f = 1) { const x = this.k(s); s = M.sinTilde(s); this.K.set(s, x + (1 - x) * this.P.aprende * f); this.R.set(s, (this.R.get(s) || 0) + 1); }
  noche() { for (const [s, x] of this.K) this.K.set(s, Math.max(this.base(s) > .5 ? .7 : .05, x * Math.exp(-this.P.olvida / (1 + (this.R.get(s) || 0) * .45)))); }
  silabas(e) { return e.tipo === "haz" ? [...e.q.s, ...(e.dib ? [] : e.d.s)] : e.p ? e.p.s : partes(e.f.t).flatMap(w => PAL.get(w) || []); }
  // Devuelve si acierta a la primera, si pide ayuda y los segundos que piensa (sin contar los audios).
  responde(e) {
    const { r, P, lento } = this; let bien, ayuda = false, seg, seguro = false;
    if (e.tipo === "conoce") { e.sil.forEach(s => this.aprende(s)); return { bien: true, ayuda, seg: 1 + e.sil.length * .5 }; }
    if (e.tipo === "traza") return { bien: true, ayuda, seg: 5 + 6 * P.torpeza * 10 };
    if (e.tipo === "cuento") { let seg = 0; for (const x of CUENTOS[e.u]) { const ss = partes(x.t).flatMap(w => PAL.get(w) || [w.slice(0, 2)]), c = prom(ss.map(s => this.k(s))); ss.forEach(s => this.aprende(s, .3)); seg += lento * (1 + ss.length * (1.2 - .8 * c)); } return { bien: true, ayuda, seg }; }
    if (e.tipo === "oye") { const c = this.k(e.r); bien = r() < c + (1 - c) / e.op.length; seg = lento * (1.4 + 1.6 * (1 - c)); this.aprende(e.r); }
    else if (e.tipo === "arma") { const c = prom(e.p.s.map(s => this.k(s))); bien = r() < Math.pow(c + (1 - c) / 2.2, e.p.s.length * .7); seg = e.p.s.length * lento * (1.1 + 1.3 * (1 - c)); e.p.s.forEach(s => this.aprende(s, .8)); }
    else {
      const ss = this.silabas(e), c = ss.length ? prom(ss.map(s => this.k(s))) : .7;
      if (c < .55 && r() < (e.tipo === "lee" ? .5 : .35) + P.apoyo * .4) { ayuda = true; ss.forEach(s => this.aprende(s, .8)); }
      const sabe = ayuda ? .9 : Math.pow(c, 1.3); bien = r() < sabe + (1 - sabe) / (e.tipo === "haz" ? 5 : e.op.length); seguro = !ayuda && sabe > .3;
      seg = lento * (e.tipo === "lee" ? 1.5 + (ss.length || 2) * (1.5 - c) : 3 + (ss.length || 4) * (1.4 - c)); ss.forEach(s => this.aprende(s, .35));
    }
    if (r() < P.torpeza) bien = false; return { bien, ayuda, seg, seguro };
  }
  // Qué tan bien lee la pista del teatro, y lo que practica al armar un renglón.
  sabeRenglon(p) { const ss = [p.q, p.d].flatMap(t => PAL.get(t) || []); return Math.pow(prom(ss.map(s => this.k(s))), 1.1); }
  practica(q, d) { [q, d].flatMap(t => PAL.get(t) || []).forEach(s => { if (this.k(s) > .1) this.aprende(s, .25); }); }
  sondeo() { let n = 0; for (; n < M.SONDEO.length; n++) { const x = M.sondeo(n), q = x.ej.p.s.reduce((a, s) => a * (.1 + .9 * this.k(s)), 1); if (this.r() > q + (1 - q) / x.ej.op.length) break; } return n; }
  domina(u) { const v = [...new Set(UNIDADES.slice(0, Math.max(1, u)).flatMap(x => x.sil))]; return prom(v.map(s => this.k(s) > .6 ? 1 : 0)); }
}
