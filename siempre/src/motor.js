// Reglas del juego, sin pantalla: las usan la interfaz y las pruebas con vecinos simulados.
import { COSAS, FILAS, VECINOS, PISTAS, DIAS, MEJORAS } from './datos.js';
export const azar = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function partidaNueva(semilla = 1) {
  const st = {}; for (const c of [...FILAS[0], ...FILAS[1]]) st[c] = 8;
  return { v: 1, semilla, dia: 1, dinero: 0, filas: 2, stock: st, vecinos: {}, mejoras: [], mejorRacha: 0, dias: 0 };
}
export const enVenta = p => FILAS.slice(0, p.filas).flat();
export const CUPO = 8;
export function costoSurtir(p) { return enVenta(p).reduce((s, c) => s + Math.max(0, CUPO - (p.stock[c] || 0)) * COSAS[c].c, 0); }
export function surtir(p, solo) { // llena lo que alcance; lo más vacío primero
  const l = (solo ? [solo] : enVenta(p)); let n = 0;
  if (solo) { const k = Math.min(3, Math.floor(p.dinero / COSAS[solo].c)); p.stock[solo] = (p.stock[solo] || 0) + k; p.dinero -= k * COSAS[solo].c; return k; }
  for (;;) { const c = l.filter(c => (p.stock[c] || 0) < CUPO && COSAS[c].c <= p.dinero).sort((a, b) => (p.stock[a] || 0) - (p.stock[b] || 0))[0]; if (!c) return n; p.stock[c] = (p.stock[c] || 0) + 1; p.dinero -= COSAS[c].c; n++; }
}
export const siguientes = p => MEJORAS.filter(m => !p.mejoras.includes(m.id)).slice(0, 2);
export function comprar(p, id) { const m = MEJORAS.find(m => m.id === id); if (!m || p.dinero < m.q || p.mejoras.includes(id)) return false; p.dinero -= m.q; p.mejoras.push(id);
  if (id.startsWith('fila')) { p.filas = +id.slice(4); for (const c of FILAS[p.filas - 1]) p.stock[c] = CUPO; } return true; }

export function tipoDia(p) {
  if (p.dia === 1) return 'normal';
  const fijo = { 2: 'escuela', 3: 'lluvia', 4: 'partido', 5: 'quincena' }[p.dia]; if (fijo) return fijo;
  const r = azar(p.semilla * 31 + p.dia * 7919), l = ['normal', 'lluvia', 'partido', 'escuela', 'calor', 'quincena']; if (p.filas >= 3) l.push('apagon', 'apagon');
  const ant = p.dia > 6 ? tipoDia({ ...p, dia: p.dia - 1 }) : 'quincena'; let t; do t = l[r() * l.length | 0]; while (t === ant); return t;
}
export function planDia(p) {
  const r = azar(p.semilla * 97 + p.dia * 104729), tipo = tipoDia(p), T = DIAS[tipo], venta = enVenta(p), pick = a => a[r() * a.length | 0];
  const ids = Object.keys(VECINOS).filter(v => VECINOS[v].dia <= p.dia && VECINOS[v].fila <= p.filas);
  const n = p.dia === 1 ? 6 : Math.min(18, 7 + p.dia), plan = [];
  const nuevos = ids.filter(v => !p.vecinos[v]);
  const ultimo = [];
  for (let i = 0; i < n; i++) {
    let v; if (p.dia === 1) v = ['mirna', 'kevin', 'chente', 'lupita', 'tono', 'mirna'][i];
    else { let l = ids.filter(x => !ultimo.includes(x)); if (T.ninos) l = l.concat(l.filter(x => VECINOS[x].nino), l.filter(x => VECINOS[x].nino)); v = i % 3 === 1 && nuevos.length ? nuevos.shift() : pick(l); }
    ultimo.push(v); if (ultimo.length > 3) ultimo.shift();
    const d = VECINOS[v], veces = (p.vecinos[v]?.visitas || 0) + plan.filter(x => x.v === v).length;
    let modo = 'muestra', ped = { ...d.siempre }, extra = {};
    if (p.dia === 1) modo = i === 5 ? 'siempre' : 'muestra';
    else if (veces >= 1) {
      const m = [['siempre', 5]];
      if (p.dia >= 3) m.push(['pista', 1.6], ['antojo', 1.2]);
      if (p.dia >= 4 && plan.length && !['pista'].includes(plan.at(-1).modo)) m.push(['mismo', 1.3]);
      if (p.dia >= 5) m.push(['mas', 1.8]);
      if (p.dia >= 6 && Object.keys(ped).length > 1) m.push(['sin', 1.5]);
      if (p.dia >= 3 && d.nino) m.push(['cambio', 4]);
      if (veces < 2 && p.dia > 2) m[0][1] = 9;
      let t = r() * m.reduce((s, x) => s + x[1], 0); for (const [k, w] of m) { if ((t -= w) < 0) { modo = k; break; } }
    }
    const especial = (T.mas || []).filter(c => venta.includes(c));
    if (modo === 'antojo') { modo = 'muestra'; ped = {}; ped[especial.length && r() < 0.7 ? pick(especial) : pick(venta)] = 1 + (r() * 2 | 0); if (r() < 0.6) ped[pick(venta)] = 1; }
    if (modo === 'pista') { const l = Object.keys(PISTAS).filter(k => PISTAS[k].some(c => venta.includes(c)) && (k !== 'luz' || tipo === 'apagon' || r() < 0.4)); extra.pista = tipo === 'apagon' && venta.includes('vela') && r() < 0.6 ? 'luz' : pick(l); ped = null; }
    if (modo === 'mismo') { const a = plan.at(-1); if (a.v === v || !a.pedido) modo = 'siempre'; else { ped = { ...a.pedido }; extra.igual = a.v; } }
    if (modo === 'mas') { const c = especial.length && r() < 0.6 ? pick(especial) : pick(venta); ped[c] = (ped[c] || 0) + 1; extra.cosa = c; }
    if (modo === 'sin') { const c = pick(Object.keys(ped)); delete ped[c]; extra.cosa = c; }
    if (modo === 'cambio') { extra.antes = { [pick(venta.filter(c => !ped[c]))]: 1 + (r() * 2 | 0) }; }
    if (T.doble && modo === 'muestra' && ped) for (const c in ped) ped[c] = Math.min(3, ped[c] + 1);
    plan.push({ v, modo, pedido: ped, ...extra });
  }
  return { tipo, plan, luz: T.oscuro ? 'oscuro' : null };
}

export class Turno {
  constructor(p, oir = () => {}) {
    this.p = p; this.oir = oir; const d = planDia(p); Object.assign(this, { tipo: d.tipo, plan: d.plan, oscuro: d.luz });
    this.t = 0; this.i = 0; this.sig = 0.5; this.v = [null, null, null]; this.racha = 0; this.total = 0; this.fin = false;
    this.r = { ventas: 0, propinas: 0, servidos: 0, idos: 0, deMemoria: 0, mejorRacha: 0, noHabia: 0, errores: 0, tipo: d.tipo };
    this.juntos = p.dia === 1 ? 1 : p.dia < 4 ? 2 : 3;
    this.paciencia = (p.dia === 1 ? 40 : Math.max(11, 21 - p.dia * 0.7)) * (p.mejoras.includes('banca') ? 1.2 : 1);
    this.ritmo = p.dia === 1 ? 9 : Math.max(2.6, 5.6 - p.dia * 0.25); this.gato = p.mejoras.includes('gato') ? { c: null, en: 9 } : null;
    this.rz = azar(p.semilla + p.dia * 13);
  }
  falta(c) { return c ? Object.values(c.falta).reduce((a, b) => a + b, 0) : 0; }
  entra() {
    const l = this.v.findIndex(x => !x); if (l < 0) return; const lugar = this.juntos === 1 ? 1 : [1, 0, 2].find(k => !this.v[k] && k < 3);
    const d = this.plan[this.i++]; const ped = d.pedido || {}; const n = d.pedido ? Object.values(ped).reduce((a, b) => a + b, 0) : 1;
    const c = { ...d, id: this.i, lugar, falta: { ...ped }, dado: [], n, max: this.paciencia + n * 1.2, queda: this.paciencia + n * 1.2, vio: d.modo === 'muestra' || d.modo === 'cambio', visto: false, t0: this.t };
    if (d.modo === 'cambio') { c.falta = { ...d.antes }; c.n = Object.values(d.antes).reduce((a, b) => a + b, 0); c.cambia = 1.7; }
    this.v[lugar] = c; this.oir('entra', c);
  }
  tic(dt) {
    if (this.fin) return; this.t += dt;
    const dentro = this.v.filter(Boolean);
    if (this.i < this.plan.length && dentro.length < this.juntos && ((this.sig -= dt) <= 0 || !dentro.length && (this.sig = Math.min(this.sig, 0.35)) <= 0)) { this.entra(); this.sig = this.ritmo * (DIAS[this.tipo].juntos ? (this.i % 3 ? 0.25 : 1.9) : 0.75 + this.rz() * 0.5); }
    for (const c of dentro) {
      if (c.cambia && (c.cambia -= dt) <= 0) { c.cambia = 0; c.falta = { ...c.pedido }; c.dado = []; c.n = this.falta(c); this.oir('cambia', c); }
      c.queda -= dt; if (c.queda <= 0) { this.v[c.lugar] = null; this.r.idos++; this.racha = 0; this.oir('sefue', c); } else if (!c.apuro && c.queda < c.max * 0.35) { c.apuro = true; this.oir('apuro', c); }
    }
    if (this.gato && this.p.dia > 1) { const g = this.gato; g.en -= dt; if (g.en <= 0) { if (g.c) { g.c = null; g.en = 14 + this.rz() * 8; } else { const v = enVenta(this.p); g.c = v[this.rz() * v.length | 0]; g.en = 7; } this.oir('gato', g.c); } }
    if (this.i >= this.plan.length && !this.v.some(Boolean)) this.cerrar();
  }
  mirar(c) { if (c && !c.vio) { c.vio = c.visto = true; this.oir('mira', c); } }
  tocar(cosa) {
    if (this.fin) return; const g = this.gato;
    if (g && g.c === cosa) { g.c = null; g.en = 16; this.oir('gato', null, true); return 'gato'; }
    const l = this.v.filter(Boolean).sort((a, b) => a.id - b.id); if (!l.length) return;
    const quiere = c => c.modo === 'pista' ? PISTAS[c.pista].includes(cosa) : c.falta[cosa] > 0;
    const c = l.find(quiere);
    if (!c) { this.racha = 0; this.r.errores++; l[0].queda -= 1; this.oir('error', l[0], cosa); return 'error'; }
    if (!(this.p.stock[cosa] > 0)) { // "fíjese que no hay"
      if (c.modo === 'pista') { this.oir('nohay', c, cosa); return 'nohay'; }
      c.n -= c.falta[cosa]; delete c.falta[cosa]; this.r.noHabia++; c.nohubo = true; this.oir('nohay', c, cosa); if (!this.falta(c)) this.listo(c); return 'nohay';
    }
    this.p.stock[cosa]--; if (c.modo !== 'pista') { if (!--c.falta[cosa]) delete c.falta[cosa]; } c.dado.push(cosa);
    this.racha++; this.r.mejorRacha = Math.max(this.r.mejorRacha, this.racha); this.r.ventas += COSAS[cosa].v; this.p.dinero += COSAS[cosa].v;
    this.oir('bien', c, cosa); if (c.modo === 'pista' || !this.falta(c)) this.listo(c); return 'bien';
  }
  listo(c) {
    this.v[c.lugar] = null; const w = (this.p.vecinos[c.v] ||= { visitas: 0, memoria: 0 }); w.visitas++;
    const rapido = c.queda / c.max, mem = !['muestra', 'cambio'].includes(c.modo) && !c.visto && !c.nohubo && c.dado.length;
    c.propina = c.dado.length ? (rapido > 0.7 ? 2 : rapido > 0.4 ? 1 : 0) + (mem ? 3 : 0) + Math.min(3, this.racha / 12 | 0) : 0; c.memoria = !!mem;
    if (mem) { w.memoria++; this.r.deMemoria++; } this.r.servidos++; this.r.propinas += c.propina; this.p.dinero += c.propina; this.oir('listo', c);
  }
  cerrar() { this.fin = true; this.p.mejorRacha = Math.max(this.p.mejorRacha, this.r.mejorRacha); this.p.dia++; this.p.dias++; this.r.t = this.t; this.r.mas = this.i; this.oir('cierra', this.r); }
}
