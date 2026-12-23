// Reglas del juego, sin pantalla: las usan la interfaz y las pruebas con vecinos simulados.
import { HORAS, COCIDOS, BASES, PRECIO, SUELTOS, MENU, ENCIMA, RELLENO, VECINOS, DIAS, MEJORAS, DECORA, diaReal } from './datos.js';
export const azar = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const partidaNueva = (semilla = 1) => ({ v: 3, semilla, dia: 1, jornada: 1, hora: 0, dinero: 0, vecinos: {}, mejoras: [], ritmo: 8, mejor: {}, hoy: null, pausa: null, fecha: null, abiertos: [], seguidos: 0 });
// Las partidas de la versión anterior conservan dinero, racha de días y mudanza.
export function alDia(p) { if (!p || typeof p !== 'object') return null; if (p.v === 3) return p; return { ...partidaNueva(p.semilla || 1), dinero: p.dinero || 0, lugar: p.lugar, mejoras: (p.mejoras || []).filter(m => MEJORAS.some(x => x.id === m)), deco: undefined, fecha: p.fecha || null, abiertos: p.abiertos || [], seguidos: p.seguidos || 0 }; }

export const carta = p => (p.jornada - 1) % 2, veces = p => (p.jornada - 1) >> 1; // qué carta toca hoy y cuántas veces ya salió
// Desde el quinto día, un turno al día cambia de carta por sorpresa y todos piden lo que se les antoja.
export function sorpresa(p) { if (p.jornada < 5 || p.hora !== (p.jornada * 3 + 1) % 4) return null; const r = azar(p.semilla * 13 + p.jornada * 409), h = (p.hora + 1 + (r() * 3 | 0)) % 4; return { hora: h, carta: r() * 2 | 0 }; }
export const cartaDe = p => { const s = sorpresa(p); return s ? [HORAS[s.hora], s.carta] : [HORAS[p.hora], carta(p)]; };
export function menuDe(p, fijo) { const s = !fijo && sorpresa(p); if (s) { const m = MENU[HORAS[s.hora]][s.carta]; return [...m.base, ...m.nuevo.flat()]; } const m = MENU[HORAS[p.hora]][carta(p)]; return [...m.base, ...m.nuevo.slice(0, veces(p)).flat()]; }
export const novedades = p => veces(p) && !sorpresa(p) ? MENU[HORAS[p.hora]][carta(p)].nuevo[veces(p) - 1] || [] : [];
export const siguientes = p => MEJORAS.filter(m => !p.mejoras.includes(m.id)).slice(0, 2);
export const LUGARES = ['lago', 'puerto', 'arco'];
export function comprar(p, id) { const m = MEJORAS.find(m => m.id === id); if (!m || p.dinero < m.q || p.mejoras.includes(id)) return false; p.dinero -= m.q; p.mejoras.push(id); if (LUGARES.includes(id)) p.lugar = id; return true; }

// ---------- decorar ----------
export const tiene = (p, k, id) => DECORA[k][0][0] === id || !!p.deco?.mios?.includes(k + '.' + id);
export const puesto = (p, k) => p.deco?.[k] || DECORA[k][0][0];
export function decorar(p, k, id) { const d = DECORA[k].find(x => x[0] === id); if (!d) return false; const D = p.deco ||= { mios: [] }; if (!tiene(p, k, id)) { if (p.dinero < d[1]) return false; p.dinero -= d[1]; D.mios.push(k + '.' + id); } D[k] = id; return true; }
export const encanto = p => Math.min(5, Math.floor((p.deco?.mios?.length || 0) / 2)); // cada dos cosas compradas, un quetzal más de propina
// ---------- la tienda sigue vendiendo cuando usted no está ----------
export const porHora = p => MEJORAS.reduce((s, m) => s + (m.hora && p.mejoras.includes(m.id) ? m.hora : 0), 0);
export function ausencia(p, ahora) { const h = p.salida ? (ahora - p.salida) / 36e5 : 0, n = porHora(p); const tope = p.mejoras.includes('cofre') ? 12 : 8; return n && h >= 0.5 ? { h: Math.min(tope, h), q: Math.round(n * Math.min(tope, h)) } : null; }

// Calendario de verdad: el primer turno de cada fecha es especial.
export const clave = f => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
export const esPrimero = (p, f) => p.fecha !== clave(f);
export function marcarFecha(p, f) {
  const k = clave(f); if (p.fecha === k) return; const hueco = p.fecha ? Math.round((new Date(k + 'T12:00') - new Date(p.fecha + 'T12:00')) / 864e5) : 1;
  const descansos = p.descanso && (new Date(k + 'T12:00') - new Date(p.descanso + 'T12:00')) / 864e5 < 7;
  if (hueco === 1) p.seguidos++; else if (hueco === 2 && !descansos) { p.seguidos++; p.descanso = k; } else p.seguidos = 1; // un día libre por semana
  p.fecha = k; (p.abiertos ||= []).push(k); p.abiertos = p.abiertos.slice(-14);
}

// ---------- pedidos ----------
const igual = (a, b) => a.length === b.length && a.every(x => b.includes(x)), cabe = (a, b) => a.every(x => b.includes(x));
export const PASOS = [3, 8, 15, 25, 40]; // pedidos de memoria para cada estrella
export const estrellas = w => PASOS.filter(n => (w?.memoria || 0) >= n).length;
export function platoAlAzar(menu, r, cuantos) {
  const pick = a => a[r() * a.length | 0], bases = menu.filter(k => k in BASES), base = pick(bases), con = [], cocido = (RELLENO[base] || []).filter(k => menu.includes(k));
  if (cocido.length) con.push(pick(cocido));
  const sirve = ENCIMA[base].filter(k => menu.includes(k));
  while (con.length < cuantos + (cocido.length ? 1 : 0) && sirve.length) con.push(sirve.splice(r() * sirve.length | 0, 1)[0]); return { base, con };
}
export function gusto(p, v) { const w = p.vecinos[v] ||= { visto: 0, memoria: 0 }, G = w.g ||= [null, null], C = carta(p); if (!G[C]) { const r = azar(p.semilla * 7 + v.length * 131 + v.charCodeAt(0) * 17 + v.charCodeAt(1) * 5 + (w.vuelta || 0) * 977 + C * 409), m = menuDe({ ...p, hora: VECINOS[v].hora }, true); const s = m.filter(k => SUELTOS.includes(k)); G[C] = { ...platoAlAzar(m, r, Math.min(3, 1 + (r() * Math.min(3, 1 + veces(p)) | 0))), suelto: r() < 0.45 ? s[r() * s.length | 0] : null }; w.v ||= [0, 0]; w.v[C] = 0; } return G[C]; }
export const pago = o => BASES[o.base] + o.con.reduce((s, k) => s + PRECIO[k], 0) + (o.suelto ? PRECIO[o.suelto] : 0);

export function tipoDia(p, f) {
  if (p.dia === 1) return 'normal'; if (f && p.dia > 2 && esPrimero(p, f)) return diaReal(f);
  const r = azar(p.semilla * 31 + p.dia * 7919), l = ['normal', 'normal', 'lluvia', 'quincena']; if (p.hora === 1 || p.hora === 2) l.push('escuela', 'calor'); if (p.hora > 1) l.push('partido'); return l[r() * l.length | 0];
}
export function retoDia(p) {
  if (p.dia < 3) return null; const r = azar(p.semilla * 11 + p.dia * 3571), l = ['limpio', 'loca', 'nadie']; if (p.jornada > 1) l.push('memoria'); if (menuDe(p).some(k => COCIDOS.includes(k))) l.push('punto');
  const k = l[(p.dia + (r() * 2 | 0)) % l.length], n = { limpio: Math.min(12, 4 + p.jornada), loca: p.jornada > 3 ? 2 : 1, nadie: 0, memoria: Math.min(6, 1 + p.jornada), punto: Math.min(8, 2 + p.jornada) }[k]; return { k, n, pr: 25 + Math.min(75, p.jornada * 5) };
}
export const DURA = 88; // segundos en que siguen llegando vecinos
export class Turno {
  constructor(p, oir = () => {}, f = null) {
    Object.assign(this, { p, oir, f, primero: !!f && esPrimero(p, f), tipo: tipoDia(p, f), reto: retoDia(p), menu: menuDe(p), libre: !!sorpresa(p), t: 0, i: 0, sig: 0.6, v: [null, null, null], fin: false, limpio: 0, quieto: 0 });
    this.r_ = azar(p.semilla * 97 + p.dia * 104729); this.dura = p.dia === 1 ? 55 : DURA; this.max = p.dia === 1 ? 1 : p.jornada < 3 ? 2 : 3;
    this.parrilla = Array(p.mejoras.includes('parrilla') ? 4 : 3).fill(null); this.mesa = Array(p.mejoras.includes('mesa') ? 3 : 2).fill(null);
    this.durLoca = p.mejoras.includes('confeti') ? 14 : 10; this.cuece = p.mejoras.includes('carbon') ? 1.6 : 2.6; this.quema = p.mejoras.includes('guantes') ? 19 : 13; this.fuego = 0; this.loca = 0; this.tiempos = []; this.aguante = (p.dia === 1 ? 6 : 4.2) * (p.mejoras.includes('banca') ? 1.15 : 1) * (p.mejoras.includes('abanico') ? 1.1 : 1);
    this.r = { ventas: 0, propinas: 0, servidos: 0, idos: 0, deMemoria: 0, errores: 0, punto: 0, locas: 0, limpio: 0, quemados: 0, estrellas: [], tipo: this.tipo, hora: p.hora };
    const precio = 17 + this.menu.length * 0.9, espero = this.dura / Math.max(3.4, p.ritmo) * precio * (DIAS[this.tipo].doble ? 1.4 : 1); this.metas = [0.45, 0.8, 1.15].map(k => Math.max(20, Math.round(espero * k / 5) * 5)); this.medallas = 0;
  }
  get plata() { return this.r.ventas + this.r.propinas; }
  // ---------- llegan ----------
  pedido() {
    const p = this.p, r = this.r_, T = DIAS[this.tipo], aqui = Object.keys(VECINOS).filter(v => VECINOS[v].desde <= p.jornada && !this.v.some(c => c?.v === v) && this.ultimo !== v), mios = aqui.filter(v => VECINOS[v].hora === p.hora);
    let v = mios.length && (r() < 0.68 || p.dia < 5) ? mios[r() * mios.length | 0] : aqui[r() * aqui.length | 0]; if (T.ninos && r() < 0.5) v = aqui.filter(x => VECINOS[x].nino)[0] || v; this.ultimo = v;
    if (VECINOS[v].hora === p.hora && !this.libre) { const g = gusto(p, v), w = p.vecinos[v]; const sabe = w.v[carta(p)] >= 2; return { v, o: { base: g.base, con: [...g.con], suelto: g.suelto }, modo: sabe ? 'siempre' : 'ensena' }; }
    const s = this.menu.filter(k => SUELTOS.includes(k)), o = platoAlAzar(this.menu, r, Math.min(4, 1 + (r() * Math.min(3.6, 1.4 + p.jornada * 0.35) | 0))); o.suelto = r() < (T.extra ? 0.75 : 0.35) ? s[r() * s.length | 0] : null; return { v, o, modo: 'antojo' };
  }
  // Una vez por turno pasa algo distinto: un pedido para la familia o alguien que paga triple.
  especial(d) { const p = this.p; if (p.dia < 2 || !(this.i === this.cuando || p.mejoras.includes('neon') && this.i === this.cuando + 5) || p.jornada < 2 && p.hora === 1) return; if ((p.dia + (this.i === this.cuando ? 0 : 1)) % 2) { d.vip = true; return; } const s = this.menu, r = this.r_; d.modo = 'familia'; d.o = { ...platoAlAzar(s, r, 2), suelto: null }; d.cola = [platoAlAzar(s, r, 1), platoAlAzar(s, r, 2)]; }
  entra() { const lugar = this.max === 1 ? 1 : [1, 0, 2].find(k => !this.v[k]); if (lugar === undefined) return; const d = this.pedido(); this.cuando ??= 4 + (this.r_() * 3 | 0); this.especial(d); const pasos = 2 + d.o.con.length * 1.0 + (d.o.suelto ? 1 : 0), espera = Math.max(22, this.p.ritmo * this.aguante * (0.6 + pasos * 0.1)) * (d.cola ? 2.4 : 1);
    const c = { ...d, id: ++this.i, lugar, plato: { base: d.o.base, con: d.o.con }, suelto: d.o.suelto, vio: d.modo !== 'siempre', max: espera, queda: espera, t0: this.t }; this.v[lugar] = c; this.oir('entra', c); }
  esperan() { return this.v.filter(Boolean).sort((a, b) => a.id - b.id); }
  tic(dt) {
    if (this.fin) return; this.t += dt; const l = this.esperan();
    if (this.loca > 0 && (this.loca -= dt) <= 0) { this.loca = 0; this.fuego = 0; this.oir('loca', false); } else if (!this.loca) this.fuego = Math.max(0, this.fuego - dt * 0.012);
    if (this.t < this.dura && l.length < this.max && ((this.sig -= dt) <= 0 || !l.length && (this.sig = Math.min(this.sig, 0.4)) <= 0)) { this.entra(); this.sig = Math.max(1.2, this.p.ritmo * (this.p.dia === 1 ? 1 : 0.82) * (DIAS[this.tipo].juntos ? (this.i % 3 ? 0.25 : 2) : 0.75 + this.r_() * 0.5) * (this.loca ? 0.45 : 1)); }
    this.parrilla.forEach((x, i) => { if (!x) return; x.t += dt * (this.loca ? 5 : 1); const e = x.t < this.cuece ? 'cruda' : x.t < (this.p.jornada === 1 ? 1e9 : this.quema) ? 'lista' : 'quemada'; if (e !== x.e) { x.e = e; if (e === 'quemada') this.r.quemados++; this.oir('asado', i, x); } });
    if (this.p.mejoras.includes('ayudante') && (this.ay = (this.ay ?? 2) - dt) <= 0) { this.ay = 2.5; const hace = COCIDOS.filter(k => this.menu.includes(k)), libre = this.parrilla.filter(x => !x).length; if (hace.length && libre > 1) { const falta = this.esperan().flatMap(c => c.plato ? [c.plato.base, ...c.plato.con] : []).filter(k => hace.includes(k)); const k = falta.find(k => falta.filter(x => x === k).length > this.parrilla.filter(x => x?.k === k).length) || (this.parrilla.every(x => !x) ? hace[0] : null); if (k) { this.asar(k); this.oir('ayudante', k); } } }
    for (const c of l) { c.queda -= dt * (this.loca ? 0.3 : 1); if (this.p.jornada === 1) c.queda = Math.max(0.01, c.queda); if (c.queda <= 0) { this.v[c.lugar] = null; this.r.idos++; this.limpio = 0; this.oir('sefue', c); } else if (!c.apuro && c.queda < c.max * 0.3) { c.apuro = true; this.oir('apuro', c); } }
    if (l.length && (this.quieto += dt) > (this.p.dia === 1 ? 1.1 : 4.5)) { this.quieto = this.p.dia === 1 ? 0.6 : 2; const s = this.sugerir(); if (s) { if (s.c && !s.c.vio && s.tipo === 'tocar' && !SUELTOS.includes(s.k) && !(s.k in BASES)) s.c.ayudado = true; this.oir('ayuda', s); } }
    if (this.t >= this.dura && !this.v.some(Boolean)) this.cerrar();
  }
  // ---------- manos ----------
  asar(k) { const i = this.parrilla.findIndex(x => !x); if (i < 0) return false; this.parrilla[i] = { k, t: 0, e: 'cruda' }; this.oir('asa', i, k); return true; }
  mal(que, k) { this.r.errores++; this.limpio = 0; this.fuego = Math.max(0, this.fuego - 0.12); if (!(k in BASES)) for (const c of this.esperan()) if (!c.vio) { this.mirar(c); break; } this.oir('error', que, k); return 'error'; }
  sirveEn(s, k) { const con = [...s.con, k]; return !s.con.includes(k) && this.v.some(c => c?.plato && c.plato.base === s.base && cabe(con, c.plato.con)); }
  poner(k) { let m = -1; this.mesa.forEach((s, i) => { if (s && this.sirveEn(s, k) && (m < 0 || s.con.length > this.mesa[m].con.length)) m = i; }); if (m < 0) return -1; this.mesa[m].con.push(k); return m; }
  tocar(k) {
    if (this.fin || !this.menu.includes(k)) return; this.quieto = 0;
    if (COCIDOS.includes(k)) return this.asar(k) ? 'bien' : (this.oir('lleno', 'parrilla'), 'lleno');
    if (SUELTOS.includes(k)) { const c = this.esperan().find(c => c.suelto === k); if (!c) return this.mal('suelto', k); c.suelto = null; this.oir('suelto', c, k); this.revisa(c); return 'bien'; }
    if (k in BASES) { const i = this.mesa.findIndex(s => !s); if (i < 0) { this.oir('lleno', 'mesa'); return 'lleno'; } this.mesa[i] = { base: k, con: [] }; this.oir('pone', i, k); return 'bien'; }
    const m = this.poner(k); if (m < 0) return this.mal('mesa', k); this.oir('pone', m, k); return 'bien';
  }
  tocarParrilla(i) {
    const x = this.parrilla[i]; if (!x || this.fin) return; this.quieto = 0; if (x.e === 'cruda') { this.oir('crudo', i); return 'crudo'; }
    if (x.e === 'quemada') { this.parrilla[i] = null; this.oir('bota', 'parrilla', i, x); return 'bota'; }
    let m; if (x.k in BASES) { m = this.mesa.findIndex(s => !s); if (m < 0) { this.oir('lleno', 'mesa'); return 'lleno'; } this.mesa[m] = { base: x.k, con: [] }; } else { m = this.poner(x.k); if (m < 0) { this.oir('faltapan', x.k); return 'lleno'; } }
    this.parrilla[i] = null; const punto = x.t < 6; if (punto) { this.r.punto++; this.mesa[m].punto = true; this.fuego = Math.min(1, this.fuego + (this.loca ? 0 : 0.05)); } this.oir('saca', i, m, x, punto); return 'bien';
  }
  tocarMesa(i) {
    const s = this.mesa[i]; if (!s || this.fin) return; this.quieto = 0; const l = this.esperan(), c = l.find(c => c.plato && c.plato.base === s.base && igual(c.plato.con, s.con));
    if (c) { this.mesa[i] = null; c.plato = null; c.punto = s.punto; this.oir('sirve', i, c, s); this.receta(s); if (c.cola?.length) { c.pagado = (c.pagado || 0) + pago(c.o); c.o = { ...c.cola.shift(), suelto: null }; c.plato = { base: c.o.base, con: c.o.con }; this.oir('otro', c); } else this.revisa(c); return 'bien'; }
    if (l.some(c => c.plato && c.plato.base === s.base && cabe(s.con, c.plato.con))) { this.oir('falta', i); return 'falta'; }
    this.mesa[i] = null; this.oir('bota', 'mesa', i, s); return 'bota';
  }
  completo(i) { const s = this.mesa[i]; return !!s && this.v.some(c => c?.plato && c.plato.base === s.base && igual(c.plato.con, s.con)); }
  // Recetario: cada combinación distinta cuenta una vez; cada diez llega una caja.
  receta(s) { const p = this.p, k = s.base + ':' + [...s.con].sort().join('+'), l = p.recetas ||= {}; if (l[k]) return; l[k] = 1; const n = Object.keys(l).length; this.r.recetas = (this.r.recetas || 0) + 1; if (n % 10 === 0) this.r.cajaR = n; this.oir('receta', n); }
  mirar(c) { if (c && !c.vio) { c.vio = c.visto = true; this.oir('mira', c); } }
  revisa(c) {
    if (c.plato || c.suelto) return; this.v[c.lugar] = null; const p = this.p, w = p.vecinos[c.v] ||= { visto: 0, memoria: 0 }, r = this.r, T = DIAS[this.tipo]; if (c.modo !== 'antojo') { w.visto = (w.visto || 0) + 1; if (w.v) w.v[carta(p)]++; }
    const mem = c.modo === 'siempre' && !c.visto && !c.ayudado, q = c.queda / c.max, x2 = this.loca ? 2 : 1; this.limpio++; r.limpio = Math.max(r.limpio, this.limpio);
    c.cobro = Math.round((pago(c.o) + (c.pagado || 0)) * (T.doble ? 1.4 : 1) * (c.vip && q > 0.3 ? 3 : c.pagado ? 1.3 : 1)) * x2; c.propina = ((q > 0.6 ? 3 : q > 0.3 ? 1 : 0) + (mem ? 5 : 0) + (c.punto ? 2 : 0) + encanto(p) + (p.mejoras.includes('propinero') ? 2 : 0)) * x2 * (this.primero ? 2 : 1); c.mem = mem; r.ventas += c.cobro; r.propinas += c.propina; r.servidos++; p.dinero += c.cobro + c.propina;
    if (mem) { const e = estrellas(w); w.memoria++; r.deMemoria++; if (estrellas(w) > e) { c.estrella = estrellas(w); r.estrellas.push([c.v, c.estrella]); if (c.estrella % 2 === 0) { w.vuelta = (w.vuelta || 0) + 1; w.g[carta(p)] = null; } } }
    this.tiempos.push(this.t - (this.uf ?? c.t0)); this.uf = this.t; this.oir('listo', c);
    if (!this.loca) { this.fuego = Math.min(1, this.fuego + (q > 0.5 ? 0.2 : 0.12) + (mem ? 0.06 : 0)); if (this.fuego >= 1) { this.loca = this.durLoca; r.locas++; this.parrilla.forEach(x => { if (x && x.e === 'cruda') x.t = this.cuece; }); this.oir('loca', true); } }
    if (c.vip) this.r.vip = 1; if (c.pagado) this.r.familia = 1; while (this.medallas < 3 && this.plata >= this.metas[this.medallas]) { this.medallas++; this.oir('medalla', this.medallas); }
  }
  // ---------- qué conviene hacer ahora (para enseñar y para las pruebas) ----------
  sugerir() {
    const l = this.esperan(), usado = new Set(); let espera = null;
    for (const c of l) { if (c.suelto) return { tipo: 'tocar', k: c.suelto, c }; const o = c.plato; if (!o) continue;
      let m = -1; this.mesa.forEach((s, i) => { if (s && !usado.has(i) && s.base === o.base && cabe(s.con, o.con) && (m < 0 || s.con.length > this.mesa[m].con.length)) m = i; });
      const enP = (k, e) => this.parrilla.findIndex((x, i) => x && x.k === k && (!e || x.e === e) && !usado.has('p' + i)), coc = o.con.find(k => COCIDOS.includes(k));
      if (m < 0) { if (COCIDOS.includes(o.base)) { const i = enP(o.base, 'lista'); if (i >= 0) { if (this.mesa.some(s => !s)) return { tipo: 'parrilla', i, c }; } else if (enP(o.base, 'cruda') >= 0) { usado.add('p' + enP(o.base, 'cruda')); continue; } else if (this.parrilla.some(x => !x)) return { tipo: 'tocar', k: o.base, c }; continue; }
        if (coc && enP(coc) < 0 && this.parrilla.some(x => !x)) return { tipo: 'tocar', k: coc, c }; if (this.mesa.some(s => !s)) return { tipo: 'tocar', k: o.base, c }; continue; }
      usado.add(m); const falta = o.con.filter(k => !this.mesa[m].con.includes(k)); if (!falta.length) return { tipo: 'mesa', i: m, c };
      if (falta.includes(coc)) { const i = enP(coc, 'lista'); if (i >= 0) return { tipo: 'parrilla', i, c }; if (enP(coc) < 0 && this.parrilla.some(x => !x)) return { tipo: 'tocar', k: coc, c }; const j = enP(coc); if (j >= 0) usado.add('p' + j); }
      const k = falta.find(k => !COCIDOS.includes(k)); if (k) return { tipo: 'tocar', k, c }; espera = c; }
    const q = this.parrilla.findIndex(x => x?.e === 'quemada'); if (q >= 0) return { tipo: 'parrilla', i: q }; const b = this.mesa.findIndex((s, i) => s && !usado.has(i) && (s.con.length || this.mesa.every(Boolean)) && !l.some(c => c.plato && c.plato.base === s.base && cabe(s.con, c.plato.con))); if (b >= 0 && l.length) return { tipo: 'mesa', i: b }; return null;
  }
  cerrar() {
    this.fin = true; const p = this.p, r = this.r, h = this.tiempos.slice(1).sort((a, b) => a - b); if (h.length > 2) { const m = h[h.length * 0.55 | 0], dif = r.idos ? 1.15 : 1; p.ritmo = Math.max(3.2, Math.min(16, (p.ritmo * 0.5 + m * 0.5) * dif)); }
    r.medallas = this.medallas; const n0 = nivel(p).n; p.fama = (p.fama || 0) + this.medallas; if (nivel(p).n > n0) p.caja = nivel(p).n; if (r.cajaR) p.cajaR = r.cajaR; r.metas = this.metas; r.primero = this.primero; r.t = this.t; const k = HORAS[p.hora]; r.record = this.plata > (p.mejor[k] || 0) && p.jornada > 1; p.mejor[k] = Math.max(p.mejor[k] || 0, this.plata);
    const R = this.reto; if (R) { const v = { limpio: r.limpio, loca: r.locas, nadie: -r.idos, memoria: r.deMemoria, punto: r.punto }[R.k]; r.reto = { ...R, ok: v >= R.n }; if (v >= R.n) p.dinero += R.pr; }
    if (this.f) { marcarFecha(p, this.f); apuntar(p, this.f, r); } const H = p.hoy ||= { ventas: 0, propinas: 0, servidos: 0, deMemoria: 0, medallas: 0, punto: 0, locas: 0 }; for (const x in H) H[x] += r[x]; p.dia++; p.pausa = (carta(p) ? ['atrapa', 'vuelto', 'adivina', 'pinata'] : ['vuelto', 'adivina', 'atrapa', 'pinata'])[p.hora]; p.hora = (p.hora + 1) % 4; if (!p.hora) { r.jornada = { ...H, n: p.jornada }; p.hoy = null; p.jornada++; } this.oir('cierra', r);
  }
}
// ---------- tres tareas por fecha: juntas toman de 12 a 18 minutos y al completarlas llega una caja ----------
export const METAS = { servidos: 95, locas: 11, deMemoria: 28, punto: 60, medallas: 17, ventas: 2600, especial: 5, retosOk: 3 };
export function tareas(p, f) { const k = clave(f); if (p.tareas?.f === k) return p.tareas; const r = azar(p.semilla + [...k].reduce((a, c) => a * 33 + c.charCodeAt(0) | 0, 5)), l = Object.keys(METAS).filter(x => p.jornada > 1 || !['especial', 'retosOk'].includes(x)); while (l.length > 3) l.splice(r() * l.length | 0, 1); return p.tareas = { f: k, l: l.map(k => ({ k, v: 0, n: METAS[k] })) }; }
function apuntar(p, f, r) { const T = tareas(p, f), x = { ...r, ventas: r.ventas + r.propinas, especial: (r.vip ? 1 : 0) + (r.familia ? 1 : 0), retosOk: r.reto?.ok ? 1 : 0 }; r.tareas = T.l.map(q => { const antes = q.v; q.v = Math.min(q.n, q.v + (x[q.k] || 0)); const ya = antes < q.n && q.v >= q.n; if (ya) p.dinero += 60; return { ...q, antes, ya }; }); if (!T.lista && T.l.every(q => q.v >= q.n)) { T.lista = true; p.cajaT = 1; r.todas = true; } }
// ---------- la fama de la tienda sube con cada estrella; cada nivel trae una caja ----------
export function nivel(p) { let n = 0, a = 0, b = 3; while ((p.fama || 0) >= b) { n++; a = b; b += Math.min(11, 3 + n); } return { n, de: (p.fama || 0) - a, a: b - a }; }
export function abrirCaja(p) { const R = !p.caja && p.cajaR, n = p.caja || (R && R / 10 + 3) || (p.cajaT && nivel(p).n + 5); if (!n) return null; if (p.caja) p.caja = 0; else if (R) p.cajaR = 0; else p.cajaT = 0; if (n % 2) { const l = Object.entries(DECORA).flatMap(([k, a]) => a.filter(x => !tiene(p, k, x[0])).map(x => [k, ...x])).sort((a, b) => a[2] - b[2]); if (l.length) { const [k, id] = l[(n >> 1) % Math.min(3, l.length)]; (p.deco ||= { mios: [] }).mios.push(k + '.' + id); p.deco[k] = id; return { k, id }; } } const q = 40 + n * 30; p.dinero += q; return { q }; }
// ---------- entre turnos, sin prisa ----------
// Dar el vuelto: monedas y billetes que se tocan hasta completar.
export const MONEDAS = [1, 5, 10, 20];
export function vueltos(p) { const r = azar(p.semilla + p.dia * 331); return [...Array(4)].map((_, i) => { const vale = 3 + (r() * (p.jornada < 2 ? 15 : 40) | 0), con = [10, 20, 50, 100].find(b => b > vale && (r() < 0.75 || b === 100)); return { vale, con, da: con - vale }; }); }
// ¿Qué lleva cada quien? Tres opciones, una buena.
export function adivina(p) {
  const r = azar(p.semilla + p.dia * 977), rev = l => l.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), txt = o => o.base + [...o.con].sort() + (o.suelto || ''), l = rev(Object.keys(p.vecinos).filter(v => p.vecinos[v].g?.[carta(p)] && p.vecinos[v].v[carta(p)] > 0)).slice(0, 4);
  return l.map(v => { const bien = p.vecinos[v].g[carta(p)], op = [bien], m = menuDe({ ...p, hora: VECINOS[v].hora }, true), s = m.filter(k => SUELTOS.includes(k)); for (let i = 0; op.length < 3 && i < 60; i++) { const o = { ...platoAlAzar(m, r, i < 20 ? Math.max(1, bien.con.length - (r() * 2 | 0)) : 1 + (r() * 3 | 0)), suelto: bien.suelto && s[r() * s.length | 0] }; if (i > 40) o.suelto = r() < 0.5 ? null : s[r() * s.length | 0]; if (!op.some(x => txt(x) === txt(o))) op.push(o); } return { v, bien, op: rev(op) }; }).filter(x => x.op.length === 3);
}
export const DECORA_ = () => DECORA;
