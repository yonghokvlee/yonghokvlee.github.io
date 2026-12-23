// Reglas del juego, sin pantalla: las usan la interfaz y las pruebas con vecinos simulados.
import { COSAS, FILAS, VECINOS, PISTAS, DIAS, MEJORAS, diaReal } from './datos.js';
export const azar = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function partidaNueva(semilla = 1) {
  const st = {}; for (const c of [...FILAS[0], ...FILAS[1]]) st[c] = 8;
  return { v: 1, semilla, dia: 1, dinero: 0, filas: 2, stock: st, vecinos: {}, mejoras: [], mejorRacha: 0, pulso: 1.15, nivel: 0, fecha: null, abiertos: [], seguidos: 0 };
}
export const enVenta = p => FILAS.slice(0, p.filas).flat();
export const cupo = p => 8 + Math.min(6, p.dia / 5 | 0);
export function costoSurtir(p) { return enVenta(p).reduce((s, c) => s + Math.max(0, cupo(p) - (p.stock[c] || 0)) * COSAS[c].c, 0); }
export function surtir(p, solo) { // llena lo que alcance; lo más vacío primero
  const l = (solo ? [solo] : enVenta(p)); let n = 0;
  if (solo) { const k = Math.min(3, Math.floor(p.dinero / COSAS[solo].c)); p.stock[solo] = (p.stock[solo] || 0) + k; p.dinero -= k * COSAS[solo].c; return k; }
  for (;;) { const c = l.filter(c => (p.stock[c] || 0) < cupo(p) && COSAS[c].c <= p.dinero).sort((a, b) => (p.stock[a] || 0) - (p.stock[b] || 0))[0]; if (!c) return n; p.stock[c] = (p.stock[c] || 0) + 1; p.dinero -= COSAS[c].c; n++; }
}
export const siguientes = p => MEJORAS.filter(m => !p.mejoras.includes(m.id)).slice(0, 2);
export function comprar(p, id) { const m = MEJORAS.find(m => m.id === id); if (!m || p.dinero < m.q || p.mejoras.includes(id)) return false; p.dinero -= m.q; p.mejoras.push(id);
  if (id.startsWith('fila')) { p.filas = +id.slice(4); for (const c of FILAS[p.filas - 1]) p.stock[c] = cupo(p); }
  if (LUGARES.includes(id)) { p.lugar = id; for (const v in p.vecinos) p.vecinos[v].cambia = true; } return true; }
export const LUGARES = ['lago', 'puerto', 'arco'];
// Calendario de verdad: el primer turno de cada fecha es especial.
export const clave = f => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
export const esPrimero = (p, f) => p.fecha !== clave(f);
export function marcarFecha(p, f) {
  const k = clave(f); if (p.fecha === k) return; const hueco = p.fecha ? Math.round((new Date(k + 'T12:00') - new Date(p.fecha + 'T12:00')) / 864e5) : 1;
  const descansos = p.descanso && (new Date(k + 'T12:00') - new Date(p.descanso + 'T12:00')) / 864e5 < 7;
  if (hueco === 1) p.seguidos++; else if (hueco === 2 && !descansos) { p.seguidos++; p.descanso = k; } else p.seguidos = 1; // un día libre por semana
  p.fecha = k; (p.abiertos ||= []).push(k); p.abiertos = p.abiertos.slice(-14);
}
export const gusto = (p, v) => p.vecinos[v]?.gusto || VECINOS[v].siempre;
export const estrellas = w => Math.min(5, (w?.memoria || 0) / 4 | 0);
export function gustoNuevo(p, v, r) { // cambia de costumbre, un poco más larga cada vez
  const venta = enVenta(p), n = Math.min(4, 2 + (estrellas(p.vecinos[v]) / 2 | 0) + (r() < 0.4 ? 1 : 0)), g = {}; const base = Object.keys(gusto(p, v));
  const c0 = base[r() * base.length | 0]; if (venta.includes(c0) && r() < 0.6) g[c0] = 1; let k = Object.keys(g).length; while (k < n) { const c = venta[r() * venta.length | 0]; if ((g[c] || 0) < 2) { g[c] = (g[c] || 0) + 1; k++; } } return g;
}

export function tipoDia(p, f) {
  if (p.dia === 1) return 'normal'; if (f && p.dia > 2 && esPrimero(p, f)) return diaReal(f);
  const fijo = { 2: 'escuela', 3: 'lluvia', 4: 'partido', 5: 'quincena' }[p.dia]; if (fijo) return fijo;
  const r = azar(p.semilla * 31 + p.dia * 7919), l = ['normal', 'lluvia', 'partido', 'escuela', 'calor', 'quincena']; if (p.filas >= 3) l.push('apagon', 'apagon');
  const ant = p.dia > 6 ? tipoDia({ ...p, dia: p.dia - 1 }) : 'quincena'; let t; do t = l[r() * l.length | 0]; while (t === ant); return t;
}
// Desde el día 7 algunos días traen una complicación, y desde el 3 un reto.
const GIROS = ['revuelto', 'susurro', 'grande', 'pico'];
export function giroDia(p) { if (p.dia < 7) return null; if (p.dia === 7) return 'revuelto'; if (p.dia === 9) return 'susurro'; const r = azar(p.semilla * 53 + p.dia * 6151), x = r(); if (x > 0.62) return null; return GIROS[(p.dia + (r() * 3 | 0)) % GIROS.length]; }
export function retoDia(p) {
  if (p.dia < 3) return null; const r = azar(p.semilla * 11 + p.dia * 3571), k = ['racha', 'memoria', 'nadie', 'vender'][(p.dia + (r() * 2 | 0)) % 4], pr = 12 + Math.min(40, p.dia);
  if (k === 'racha') return { k, n: Math.max(12, Math.min(48, Math.round((p.mejorRacha || 15) * (0.55 + r() * 0.3)))), pr }; if (k === 'memoria') return { k, n: Math.min(10, 2 + (p.dia / 4 | 0)), pr };
  if (k === 'nadie') return { k, n: 0, pr }; const plan = planDia(p).plan, c = {}; plan.forEach(x => Object.entries(x.pedido || {}).forEach(([a, n]) => c[a] = (c[a] || 0) + n)); const l = Object.entries(c).filter(x => x[1] >= 3); if (!l.length) return { k: 'nadie', n: 0, pr }; const [a, n] = l[r() * l.length | 0]; return { k, c: a, n: Math.max(3, n - 1), pr };
}
export function planDia(p, f) {
  const r = azar(p.semilla * 97 + p.dia * 104729), tipo = tipoDia(p, f), T = DIAS[tipo], venta = enVenta(p), pick = a => a[r() * a.length | 0];
  const ids = Object.keys(VECINOS).filter(v => VECINOS[v].dia <= p.dia && VECINOS[v].fila <= p.filas);
  const n = p.dia === 1 ? 6 : Math.round(Math.max(8, Math.min(26, Math.min(6 + p.dia * 2, (52 + Math.min(22, p.dia * 2)) / ((p.pulso || 1.15) * 3.3))))), plan = [];
  const nuevos = ids.filter(v => !p.vecinos[v]);
  const ultimo = [];
  for (let i = 0; i < n; i++) {
    let v; if (p.dia === 1) v = ['mirna', 'kevin', 'chente', 'lupita', 'tono', 'mirna'][i];
    else { let l = ids.filter(x => !ultimo.includes(x)); if (T.ninos) l = l.concat(l.filter(x => VECINOS[x].nino), l.filter(x => VECINOS[x].nino)); v = i % 3 === 1 && nuevos.length ? nuevos.shift() : pick(l); }
    ultimo.push(v); if (ultimo.length > 3) ultimo.shift();
    const d = VECINOS[v], veces = (p.vecinos[v]?.visitas || 0) + plan.filter(x => x.v === v).length;
    let modo = 'muestra', ped = { ...gusto(p, v) }, extra = {};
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
    const w = p.vecinos[v]; if (w?.cambia && p.dia > 1) { const g = plan.find(x => x.v === v && x.modo === 'nuevo'); if (g) { modo = 'siempre'; ped = { ...g.pedido }; } else { modo = 'nuevo'; ped = gustoNuevo(p, v, r); } }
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
  const giro = giroDia(p); if (giro === 'grande') { const i = plan.length * 0.6 | 0, g = {}; for (let k = 0; k < 7; k++) { const c = pick(venta); g[c] = Math.min(3, (g[c] || 0) + 1); } plan[i] = { v: plan[i].v, modo: 'muestra', pedido: g, grande: true }; }
  let orden = null; if (giro === 'revuelto') { orden = [...venta]; for (let i = orden.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[orden[i], orden[j]] = [orden[j], orden[i]]; } }
  return { tipo, giro, orden, plan, luz: T.oscuro ? 'oscuro' : null };
}

export class Turno {
  constructor(p, oir = () => {}, f = null) {
    this.p = p; this.oir = oir; this.primero = !!f && esPrimero(p, f); this.f = f; const d = planDia(p, f); this.reto = retoDia(p); this.vend = {}; Object.assign(this, { tipo: d.tipo, giro: d.giro, orden: d.orden, plan: d.plan, oscuro: d.luz });
    this.t = 0; this.i = 0; this.sig = 0.5; this.v = [null, null, null]; this.racha = 0; this.total = 0; this.fin = false;
    this.r = { ventas: 0, propinas: 0, servidos: 0, idos: 0, deMemoria: 0, mejorRacha: 0, noHabia: 0, errores: 0, estrellas: [], tipo: d.tipo };
    this.juntos = p.dia === 1 ? 1 : p.dia < 4 ? 2 : 3;
    // El ritmo sigue a quien juega: pulso = segundos por producto; nivel sube si le sobra y baja si le falta.
    const q = this.pulso = p.pulso || 1.15, nv = p.nivel || 0, av = Math.min(1, (p.dia - 1) / 9);
    this.dt = q; this.apriete = 1.2 - av * 0.16 - nv; this.aguante = (p.dia === 1 ? 40 : 5.6 - av * 1.7 - nv * 3.4) * (p.mejoras.includes('banca') ? 1.12 : 1) * (p.mejoras.includes('toldo') ? 1.08 : 1);
    this.gato = p.mejoras.includes('gato') ? { c: null, en: 9 } : null; this.huecos = [];
    this.rz = azar(p.semilla + p.dia * 13);
  }
  falta(c) { return c ? Object.values(c.falta).reduce((a, b) => a + b, 0) : 0; }
  entra() {
    const l = this.v.findIndex(x => !x); if (l < 0) return; const lugar = this.juntos === 1 ? 1 : [1, 0, 2].find(k => !this.v[k] && k < 3);
    const d = this.plan[this.i++]; const ped = d.pedido || {}; const n = d.pedido ? Object.values(ped).reduce((a, b) => a + b, 0) : 1;
    const espera = Math.max(6.5, this.dt * (n + 1.4) * this.aguante * (this.juntos > 1 ? 1 : 0.8)) + (d.modo === 'cambio' ? 2 : 0); const c = { ...d, id: this.i, lugar, falta: { ...ped }, dado: [], n, max: espera, queda: espera, vio: ['muestra', 'cambio', 'nuevo'].includes(d.modo), visto: false, t0: this.t };
    if (this.giro === 'susurro' && d.modo === 'muestra') c.calla = 1.5 + n * 0.45; if (d.modo === 'cambio') { c.falta = { ...d.antes }; c.n = Object.values(d.antes).reduce((a, b) => a + b, 0); c.cambia = 1.7; }
    this.v[lugar] = c; this.oir('entra', c);
  }
  tic(dt) {
    if (this.fin) return; this.t += dt;
    const dentro = this.v.filter(Boolean);
    if (this.i < this.plan.length && dentro.length < this.juntos && ((this.sig -= dt) <= 0 || !dentro.length && (this.sig = Math.min(this.sig, 0.35)) <= 0)) { this.entra(); this.sig = this.p.dia === 1 ? 9 : this.dt * ((this.plan[this.i - 1].pedido ? Object.values(this.plan[this.i - 1].pedido).reduce((a, b) => a + b, 0) : 1) + 1.1) * this.apriete * (DIAS[this.tipo].juntos || this.giro === 'pico' ? (this.i % 3 ? 0.25 : 1.9) : 0.75 + this.rz() * 0.5); }
    for (const c of dentro) {
      if (c.cambia && (c.cambia -= dt) <= 0) { c.cambia = 0; c.falta = { ...c.pedido }; c.dado = []; c.n = this.falta(c); this.oir('cambia', c); }
      if (c.calla && (c.calla -= dt) <= 0) { c.calla = 0; c.vio = false; c.tapado = true; this.oir('tapa', c); }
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
      if (c.modo === 'pista') { this.oir('nohay', c, cosa); if (!PISTAS[c.pista].some(k => this.p.stock[k] > 0)) { c.nohubo = true; this.r.noHabia++; this.listo(c); } return 'nohay'; }
      c.n -= c.falta[cosa]; delete c.falta[cosa]; this.r.noHabia++; c.nohubo = true; this.oir('nohay', c, cosa); if (!this.falta(c)) this.listo(c); return 'nohay';
    }
    this.p.stock[cosa]--; if (c.modo !== 'pista') { if (!--c.falta[cosa]) delete c.falta[cosa]; } c.dado.push(cosa); this.vend[cosa] = (this.vend[cosa] || 0) + 1;
    { const h = this.t - Math.max(this.uq || 0, c.t0); this.uq = this.t; if (h > 0.12 && h < 6) this.huecos.push(h); }
    this.racha++; if (this.racha % 12 === 0) for (const x of this.v) if (x) { x.queda = Math.min(x.max, x.queda + x.max * 0.35); x.apuro = false; this.oir('calma', x); }
    this.r.mejorRacha = Math.max(this.r.mejorRacha, this.racha); this.r.ventas += COSAS[cosa].v; this.p.dinero += COSAS[cosa].v;
    this.oir('bien', c, cosa); if (c.modo === 'pista' || !this.falta(c)) this.listo(c); return 'bien';
  }
  listo(c) {
    this.v[c.lugar] = null; const w = (this.p.vecinos[c.v] ||= { visitas: 0, memoria: 0 }); w.visitas++; if (c.modo === 'nuevo') { w.gusto = { ...c.pedido }; w.cambia = false; }
    const rapido = c.queda / c.max, mem = (c.tapado || !['muestra', 'cambio', 'nuevo', 'pista'].includes(c.modo)) && !c.visto && !c.nohubo && c.dado.length;
    c.propina = c.dado.length ? (rapido > 0.7 ? 2 : rapido > 0.4 ? 1 : 0) + (mem ? 3 : 0) + (c.grande ? 8 : 0) + Math.min(3, this.racha / 12 | 0) : 0; if (this.primero) c.propina *= 2; c.memoria = !!mem;
    if (mem && !c.tapado) { const e0 = estrellas(w); w.memoria++; if (estrellas(w) > e0) { w.cambia = true; c.estrella = estrellas(w); this.r.estrellas.push([c.v, c.estrella]); } this.r.deMemoria++; } this.r.servidos++; this.r.propinas += c.propina; this.p.dinero += c.propina; this.oir('listo', c);
  }
  cerrar() { this.fin = true; const p = this.p, h = this.huecos.sort((a, b) => a - b);
    if (h.length > 5) { const m = h[h.length * 0.55 | 0]; p.pulso = Math.max(0.35, Math.min(2.6, (p.pulso || 1.15) * 0.45 + m * 0.55)); }
    if (p.dia > 1) { const ido = this.r.idos / this.plan.length; p.nivel = Math.max(-0.4, Math.min(0.55, (p.nivel || 0) + (ido === 0 ? 0.06 : ido < 0.08 ? 0.01 : ido < 0.16 ? -0.03 : -0.1))); }
    this.r.primero = this.primero; const R = this.reto; if (R) { const v = { racha: this.r.mejorRacha, memoria: this.r.deMemoria, nadie: -this.r.idos, vender: this.vend[R.c] || 0 }[R.k]; this.r.reto = { ...R, ok: v >= R.n }; if (v >= R.n) { p.dinero += R.pr; p.retos = (p.retos || 0) + 1; } } if (this.f) marcarFecha(p, this.f); this.p.mejorRacha = Math.max(this.p.mejorRacha, this.r.mejorRacha); this.p.dia++; this.p.dias++; if (p.dinero < 25) for (const c of FILAS[0].concat(FILAS[1])) p.stock[c] = Math.max(3, p.stock[c] || 0); this.r.t = this.t; this.r.mas = this.i; this.oir('cierra', this.r); }
}
