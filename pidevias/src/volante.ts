import type { ClaseAuto } from './data/tipos.ts';
import { TALLA } from './geometria.ts';
/** Manejar con un dedo: apretar acelera, soltar frena y mover el dedo a los lados cambia de carril. Aquí está solo la lógica, sin pantalla.
 *  Es una vía de un solo sentido con tres carriles. `d` es lo recorrido por la punta del carro. En cada cruce la línea de pare está en `l` y la esquina va de l+28 a l+124. */
export type Clase = 'alto' | 'semaforo' | 'bloqueo' | 'calle' | 'avenida' | 'cebra' | 'escuela';
export type Falta = 'alto' | 'rojo' | 'bloqueo' | 'peaton' | 'escolar' | 'velocidad' | 'ambulancia';
export type Clima = 'dia' | 'lluvia' | 'noche';
export type Movil = { id: number; k: ClaseAuto; color: string; x: number; p: number; v: number; g: number };
/** Lo que estorba entre un cruce y otro: quien va despacio, quien se paró en media calle, un bache o unos conos. */
export type Estorbo = Movil & { que: 'lento' | 'parado' | 'bache' | 'conos'; vel: number; espera: number; visto?: boolean };
export type Tramo = { n: number; k: Clase; l: number; autos: (Movil & { s: 1 | -1; pasa: boolean })[]; gente: { x: number; s: 1 | -1; p: number }[]; cola: Movil[]; libre: number | null; luz: 0 | 1 | 2; cuando: number; reloj: number; paro: boolean; paso: boolean; falta: boolean; sinCeder: boolean; apuro: boolean; suave: boolean; umbral: number; listo: boolean };
export type Aviso = { t: number; k: 'limpio' | 'susto' | 'avenida' | 'topon' | 'bache' | 'gracias'; seg: number; van: number };
export type Partida = { t: number; d: number; v: number; x: number; va: number; tramos: Tramo[]; estorbos: Estorbo[]; amb: (Movil & { pega: number; frena?: boolean }) | null; ultAmb: number; tiempo: number; quieto: boolean; dinero: number; faltas: { f: Falta; t: number; q: number }[]; aviso: Aviso | null; golpe: number; van: number; corrida: number; clima: Clima; fin: null | { por: 'choque' | 'gente' | 'tiempo' | 'dinero'; t: number; con?: number; causa?: Clase | 'trafico' }; id: number; rapido: number };
export const MULTA: Record<Falta, number> = { alto: 200, rojo: 200, bloqueo: 300, peaton: 300, escolar: 400, velocidad: 300, ambulancia: 25000 }, DINERO = 1000, VMAX = 230, ZONA = 430, CARRIL = [140, 180, 220] as const, TIEMPO = 25;
const COLORES = ['#2468B0', '#E8E6DD', '#2F7D5B', '#D9A520', '#7A3FA0', '#4FA3C7'], CLASES: ClaseAuto[] = ['carro', 'carro', 'pickup', 'tuctuc', 'moto', 'bus'], BORDE = [133, 227] as const;
const GUION: Clase[] = ['alto', 'bloqueo', 'calle', 'cebra', 'semaforo', 'escuela', 'avenida', 'alto'], MEZCLA: Clase[] = ['alto', 'semaforo', 'bloqueo', 'calle', 'avenida', 'cebra', 'escuela'], CLIMAS: Clima[] = ['dia', 'lluvia', 'noche'];
export const metros = (d: number) => Math.max(0, Math.floor(d / 10));
export const kmh = (v: number) => Math.round((v / VMAX) * 45);
const de = <T,>(a: readonly T[], r: () => number) => a[Math.floor(r() * a.length)], climaDe = (n: number, corrida: number) => CLIMAS[(Math.floor(n / 8) + Math.max(0, corrida - 1)) % 3];
/** La primera vez va en orden, de lo fácil a lo difícil. Después cambia siempre, y lo que te hizo perder vuelve pronto. */
function tramo(n: number, l: number, r: () => number, corrida: number, previa?: Clase, pendiente?: Clase): Tramo {
  const guion = corrida ? (n === 1 ? pendiente : undefined) : GUION[n]; let k = guion ?? de(MEZCLA, r); if (!guion) while (k === previa || (n === 0 && (k === pendiente || k === 'escuela'))) k = de(MEZCLA, r);
  return { n, k, l, autos: [], gente: [], cola: [], libre: corrida && r() < 0.6 ? Math.floor(r() * 3) : null, luz: 2, cuando: 0, reloj: 0, paro: false, paso: false, falta: false, sinCeder: false, apuro: false, suave: false, umbral: 150 + 110 * r(), listo: false };
}
const nuevo = (j: { id: number }, r: () => number, k: ClaseAuto, x: number, p: number, v: number, g: number): Movil => ({ id: j.id++, k, color: k === 'bus' || k === 'tuctuc' ? '#C8322B' : de(COLORES, r), x, p, v, g });
/** Llena de tráfico la cuadra que termina en `c`. Siempre queda al menos un carril libre en cada fila. */
function trafico(j: Partida, desde: number, c: Tramo, r: () => number): Estorbo[] {
  const v: Estorbo[] = [], hasta = c.l - (c.k === 'escuela' ? ZONA + 60 : 190), dif = Math.min(1, c.n / 14); let antes = 2;
  for (let p = desde; p < hasta; p += 175 - 35 * dif + 60 * r()) {
    let libre = Math.floor(r() * 3); if (libre === antes && r() < 0.7) libre = (libre + 1 + Math.floor(r() * 2)) % 3; antes = libre; const dos = r() < 0.25 + 0.5 * dif, q = de(['lento', 'lento', 'lento', 'parado', 'bache', 'bache', c.n > 2 ? 'conos' : 'lento'] as const, r);
    [0, 1, 2].filter((x) => x !== libre).slice(0, 2).filter((_, i) => dos || i === (Math.floor(r() * 2))).forEach((x, i) => { const que = i && q === 'bache' ? 'lento' : q, k = que === 'parado' ? de(['pickup', 'bus', 'carro'] as const, r) : de(['tuctuc', 'bus', 'pickup', 'carro', 'moto'] as const, r); /* quien iba a quedar atorado detrás de algo quieto, ya está parado: así nunca se tapa la calle */ if (que === 'parado' || que === 'conos') for (const m of v) if (m.que === 'lento' && m.x === CARRIL[x]) { m.que = 'parado'; m.vel = 0; } v.push({ ...nuevo(j, r, k, CARRIL[x], p + 20 * r(), 0, 0), que, vel: que === 'lento' ? 70 + 45 * r() : 0, espera: 0 }); });
  }
  return v;
}
export function empezar(r: () => number, corrida = 0, pendiente?: Clase): Partida {
  const j: Partida = { t: 0, d: 0, v: 0, x: CARRIL[1], va: CARRIL[1], tramos: [], estorbos: [], amb: null, ultAmb: -9, tiempo: 22, quieto: false, dinero: DINERO, faltas: [], aviso: null, golpe: -9, van: 0, corrida, clima: climaDe(0, corrida), fin: null, id: 1, rapido: 0 };
  for (let i = 0, l = corrida ? 760 : 520; i < 3; i++) { const c = tramo(i, l, r, corrida, j.tramos[i - 1]?.k, pendiente); if (i || corrida) j.estorbos.push(...trafico(j, i ? j.tramos[i - 1].l + (j.tramos[i - 1].k === 'bloqueo' ? 560 : 330) : 330, c, r)); j.tramos.push(c); l += 760 + 120 * r(); }
  return j;
}
const toca = (ax: number, ap: number, aw: number, ah: number, bx: number, bp: number, bw: number, bh: number) => Math.abs(ax - bx) < (aw + bw) / 2 - 4 && Math.abs(ap - bp) < (ah + bh) / 2 - 3;
/** Un paso de dt segundos. `va` es hacia dónde quiere ir el dedo, de lado a lado. Devuelve otra partida; la anterior no se vuelve a usar. */
export function avanzar(a: Partida, dt: number, aprieta: boolean, va: number, r: () => number): Partida {
  const j: Partida = { ...a, t: a.t + dt, va: Math.max(BORDE[0], Math.min(BORDE[1], va)) }; if (j.fin) return j;
  const zona = j.tramos.find((c) => c.k === 'escuela' && c.l - j.d < ZONA - 40 && c.l - j.d > -40), punta = Math.min(300, VMAX + j.tramos[0].n * 4), tope = zona?.suave ? 150 : punta;
  j.v = aprieta && j.v <= tope ? Math.min(tope, j.v + 210 * dt) : Math.max(0, j.v - (j.clima === 'lluvia' ? 330 : 460) * dt); const dAntes = j.d; j.d += j.v * dt;
  const lado = Math.max(aprieta ? 0.3 : 0, Math.min(1, j.v / 70)) * 270 * dt; j.x += Math.max(-lado, Math.min(lado, (j.va - j.x) * Math.min(1, 14 * dt)));
  const multar = (f: Falta) => { const q = MULTA[f]; j.dinero = Math.max(0, j.dinero - q); j.faltas = [...j.faltas, { f, t: j.t, q }]; j.van = 0; if (!j.dinero) j.fin = { por: 'dinero', t: j.t }; };
  const chocar = (con: number, causa: Clase | 'trafico') => { j.fin = { por: 'choque', t: j.t, con, causa }; };
  const avisar = (k: Aviso['k'], seg = 0) => { j.aviso = { t: j.t, k, seg, van: j.van }; };
  while (j.tramos[j.tramos.length - 1].l < j.d + 1300) { const u = j.tramos[j.tramos.length - 1], c = tramo(u.n + 1, u.l + 760 + 160 * r(), r, j.corrida, u.k); if (c.k === 'escuela') c.l += 170; j.estorbos = [...j.estorbos, ...trafico(j, u.l + (u.k === 'bloqueo' ? 560 : 330), c, r)]; j.tramos = [...j.tramos, c]; }
  if (j.tramos[0].l < j.d - 700) j.tramos = j.tramos.slice(1); let espera = false;
  /** El tráfico contra el que se puede pegar. De lado es un topón; de frente y rápido, un choque. */
  const contra = (m: Movil, causa: Clase | 'trafico') => { const [w, h] = TALLA[m.k]; if (j.fin || !toca(j.x, j.d - 25, 25, 50, m.x, m.p, w, h)) return; const atras = m.p - h / 2; if (j.d - atras < 16 && Math.abs(j.x - m.x) < (25 + w) / 2 - 8) { if (j.v - m.v > (causa === 'bloqueo' ? 95 : j.corrida ? 135 : 1e3)) return chocar(m.id, causa); if (j.v - m.v > 60 && j.t - j.golpe > 0.7) { j.golpe = j.t; j.tiempo = Math.max(0, j.tiempo - 2); avisar('topon', -2); } j.v = Math.min(j.v, m.v * 0.9); j.d = Math.min(j.d, atras + 2); } else { const s = j.x < m.x ? -1 : 1; j.x += s * 3; if (j.t - j.golpe > 0.7) { j.v *= 0.72; avisar('topon'); } j.golpe = j.t; } };
  for (const c of j.tramos) {
    const falta = c.l - j.d, cruza = dAntes < c.l + 10 && j.d >= c.l + 10, esquina = c.k !== 'cebra' && c.k !== 'escuela', dif = Math.min(1, c.n / 24); if (falta > 640) continue; c.reloj += dt;
    if (j.v < 8 && falta > -16 && falta < (c.k === 'bloqueo' ? 340 : 150)) { if (falta < 110) c.paro = true; espera = true; }
    if (c.k === 'semaforo') { if (c.luz === 2 && !c.cuando && falta < c.umbral && falta > 0) { c.luz = 1; c.cuando = c.reloj; } else if (c.luz === 1 && c.reloj - c.cuando > 1.15) { c.luz = 0; c.cuando = c.reloj; } else if (c.luz === 0 && c.reloj - c.cuando > 2.3) c.luz = 2; }
    if (c.k === 'bloqueo') {
      // La cola del otro lado. A veces hay un carril con espacio, y entonces sí se cabe.
      if (!c.listo) { c.listo = true; c.cola = [0, 1, 2].filter((x) => x !== c.libre).flatMap((x) => { let p = c.l + 124 + 12 + 14 * r(); return [de(['carro', 'pickup', 'bus'] as const, r), 'carro' as const, 'pickup' as const].map((k) => { const h = TALLA[k][1], m = nuevo(j, r, k, CARRIL[x], p + h / 2, 0, 0); p += h + 11; return m; }); }); }
      if (!c.cuando && falta < 330) c.cuando = c.reloj; const sale = c.cuando && c.reloj - c.cuando > 2.7 - dif * 0.6;
      c.cola = c.cola.map((m, i) => { const v = sale && c.reloj - c.cuando > 2.7 - dif * 0.6 + (2 - (i % 3)) * 0.16 ? Math.min(350, m.v + 290 * dt) : 0; return { ...m, v, p: m.p + v * dt }; });
      const caja = j.d > c.l + 38 && j.d - 50 < c.l + 124; if (caja && j.v < 8 && !sale) { c.umbral = c.umbral < 1000 ? 1000 : c.umbral + dt; if (c.umbral > 1000.3 && !c.falta) { c.falta = true; multar('bloqueo'); } }
      for (const m of c.cola) contra(m, 'bloqueo');
    }
    if (esquina) {
      const paran = c.k === 'avenida' || (c.k === 'semaforo' && (c.luz !== 0 || c.reloj - c.cuando < 0.9)) || c.k === 'bloqueo' || j.estorbos.some((m) => m.p > c.l + 5 && m.p < c.l + 170) || (!!j.amb && j.amb.p > c.l - 260 && j.amb.p < c.l + 190), cada = c.k === 'calle' ? 1.3 - 0.3 * dif : c.k === 'alto' ? 1.4 - 0.3 * dif : 1.1, dentro = j.d > c.l + 26 && j.d - 50 < c.l + 126;
      if (falta < 460 && falta > -130 && (c.autos.length === 0 || c.reloj > c.autos[c.autos.length - 1].p) && c.autos.length < 14) { const s = (r() < 0.5 ? 1 : -1) as 1 | -1, k = de(CLASES, r); if (!(paran && c.autos.filter((m) => m.s === s && !m.pasa).length > 1)) c.autos = [...c.autos, { ...nuevo(j, r, k, 180 - s * (c.autos.length ? 340 : 260), c.reloj + cada * (0.7 + 0.5 * r()) + (c.autos.length % 3 === 2 ? 1.8 : 0), 170, s * 90), s, pasa: false }]; }
      c.autos = c.autos.map((m, i) => {
        const h = TALLA[m.k][1] / 2, punta = m.x + m.s * h, hasta = (180 - m.s * 88 - punta) * m.s; let tp = 1e4; if (!m.pasa && hasta >= -4 && (paran || (dentro && j.v < 40))) tp = hasta;
        for (let q = 0; q < i; q++) { const o = c.autos[q]; if (o.s === m.s) tp = Math.min(tp, (o.x - m.x) * m.s - TALLA[o.k][1] / 2 - h - 10); }
        const v = Math.max(0, Math.min(170, tp < 1e4 ? Math.sqrt(Math.max(0, 2 * 330 * tp)) : 1e4)); return { ...m, v, x: m.x + m.s * v * dt, pasa: m.pasa || hasta < -4 };
      }).filter((m) => Math.abs(m.x - 180) < 420);
      for (const m of c.autos) { const cp = c.l + 76 - m.s * 24, [w, h] = TALLA[m.k]; if (!j.fin && toca(j.x, j.d - 25, 25, 50, m.x, cp, h, w)) chocar(m.id, c.k); else if (c.k === 'calle' && dentro && j.v > 60 && !c.apuro && m.v > 90 && (j.x - m.x) * m.s > 0 && (j.x - m.x) * m.s < 165) { c.apuro = c.falta = true; j.van = 0; avisar('avenida'); } else if (m.v > 90 && j.v > 90 && !c.suave && toca(j.x, j.d - 25, 25, 50, m.x, cp, h + 34, w + 16)) { c.suave = true; avisar('susto'); } }
    }
    if (!esquina) {
      if (!c.listo && falta < 460) { c.listo = true; const n = c.k === 'escuela' ? 3 : 1 + Math.floor(r() * 2), s = (r() < 0.5 ? -1 : 1) as 1 | -1; c.gente = Array.from({ length: n }, (_, i) => ({ s, x: s < 0 ? 256 + (i % 2) * 6 : 104 - (i % 2) * 6, p: c.l + 20 + i * 11 })); }
      if (falta < 285 && !(j.amb && j.amb.p > c.l - 420 && c.gente.every((g) => g.x > 240 || g.x < 120))) c.gente = c.gente.map((g, i) => ({ ...g, x: Math.max(103, Math.min(257, g.x + g.s * (62 - i * 5) * dt)) }));
      const cerca = (g: { x: number; s: number }) => { const e = (j.x - g.x) * g.s; return g.x > 118 && g.x < 242 && e > -14 && e < 48; };
      if (c.gente.some((g) => Math.abs(g.x - j.x) < 19 && g.p > j.d - 50 && g.p < j.d + 4)) { j.v = 0; c.gente = c.gente.map((g) => (Math.abs(g.x - j.x) < 30 ? { ...g, x: g.x - g.s * 32, p: Math.max(g.p, j.d + 14) } : g)); if (!c.sinCeder) multar(c.k === 'escuela' ? 'escolar' : 'peaton'); j.fin = { por: 'gente', t: j.t, causa: c.k }; }
      else if (cruza && !c.sinCeder && c.gente.some(cerca)) { c.sinCeder = c.falta = true; multar(c.k === 'escuela' ? 'escolar' : 'peaton'); }
      // En zona escolar basta soltar un poco al entrar: después el carro se queda a 30.
      if (c === zona) { if (j.v <= 162) c.suave = true; else { j.rapido += dt; if (j.rapido > 1.5 && c.umbral < 1000) { c.umbral = 1000; c.falta = true; c.suave = true; multar('velocidad'); } } } else if (c.k === 'escuela' && falta > ZONA) j.rapido = 0;
    }
    if (cruza && !c.falta) { if (c.k === 'alto' && !c.paro) { c.falta = true; multar('alto'); } if (c.k === 'semaforo' && c.luz === 0) { c.falta = true; multar('rojo'); } if (c.k === 'semaforo' && c.luz === 1) c.falta = true; }
    if (!c.paso && j.d - 50 > c.l + (esquina ? 124 : 60)) { c.paso = true; j.clima = climaDe(c.n + 1, j.corrida); if (!c.falta) { j.van += 1; const seg = Math.max(4, 7.5 - c.n * 0.1); j.tiempo = Math.min(TIEMPO, j.tiempo + seg); avisar('limpio', Math.round(seg)); }
      if (!j.amb && c.n - j.ultAmb > 4 && (c.n === 4 || (c.n > (j.corrida ? 0 : 7) && r() < 0.2))) j.amb = { ...nuevo(j, r, 'ambulancia', j.x > 180 ? 145 : j.x, j.d - 430, 350, 0), pega: 0 }; if (j.amb) j.ultAmb = c.n; }
  }
  if (j.amb) {
    // Hay que apartarse a la derecha o detenerse.
    const m = { ...j.amb }, cede = j.x > 203 || j.v < 45, estatico = (x: number) => j.estorbos.some((o) => o.que !== 'bache' && o.v < 20 && Math.abs(o.x - x) < 30 && o.p > m.p - 20 && o.p < m.p + 260), ideal = cede ? (j.x > 180 ? 140 : 220) : j.x, fila = m.p > j.d - 60 || cede ? ([ideal, 180, 140, 220].find((x) => !estatico(x) && (m.p > j.d + 60 || Math.abs(x - j.x) > 34)) ?? ideal) : ideal, pasoGente = j.tramos.some((c) => c.l - m.p > 20 && c.l - m.p < 130 && c.gente.some((g) => g.x > 118 && g.x < 242)); if (pasoGente) m.frena = true; else m.frena = false; m.x += Math.max(-170 * dt, Math.min(170 * dt, fila - m.x)); const cola = j.d - 50 - 24 - 30;
    if (m.p > cola && m.p < j.d && Math.abs(m.x - j.x) < 30) { m.v = Math.min(j.v, 350); m.p = Math.min(m.p, cola + 2); m.pega += dt; if (m.pega > 2.8) { multar('ambulancia'); m.pega = -99; } } else m.v = m.frena ? Math.max(0, m.v - 700 * dt) : Math.min(350, m.v + 500 * dt); if (m.p - m.v * dt <= j.d && m.p > j.d && m.pega >= 0 && cede) { j.tiempo = Math.min(TIEMPO, j.tiempo + 5); avisar('gracias', 5); }
    m.p += m.v * dt; m.g = Math.max(-14, Math.min(14, (fila - m.x) * 0.3)); j.amb = m.p > j.d + 760 ? null : m;
  }
  j.estorbos = j.estorbos.map((m) => {
    if (m.que !== 'lento' || m.p - j.d > 560) return m; const h = TALLA[m.k][1] / 2, c = j.tramos.find((q) => q.l > m.p + h - 6 && q.l - m.p < 260); let v = m.vel, esp = m.espera, x = m.x;
    if (c) { const f = c.l - 8 - m.p - h, para = c.k === 'alto' || c.k === 'calle' ? esp < 0.7 || c.autos.some((o) => Math.abs(o.x - 180) < 170 && !o.pasa && o.v > 60) : c.k === 'semaforo' ? c.luz !== 2 : c.k === 'bloqueo' ? c.cola.some((o) => o.x === m.x && o.p < c.l + 330) : c.k === 'avenida' ? false : c.gente.some((g) => g.x > 112 && g.x < 248); if (para) { v = Math.min(v, Math.sqrt(Math.max(0, 2 * 120 * f))); if (f < 6) esp += dt; } }
    for (const o of j.estorbos) if (o !== m && o.x === m.x && o.que !== 'bache' && o.p > m.p) v = Math.min(v, Math.max(0, (o.p - (o.que === 'conos' ? 20 : TALLA[o.k][1] / 2) - m.p - h - 12) * 2.2)); if (j.amb && j.amb.p < m.p && j.amb.p > m.p - 260 && Math.abs(j.amb.x - m.x) < 34) x += (m.x >= j.amb.x ? 1 : -1) * 150 * dt; if (Math.abs(j.x - m.x) < 24 && j.d - 50 > m.p) v = Math.min(v, Math.max(0, (j.d - 50 - m.p - h - 10) * 2.2));
    return { ...m, x: Math.max(134, Math.min(226, x)), v, espera: esp, p: m.p + v * dt };
  }).filter((m) => m.p > j.d - 420);
  for (const m of j.estorbos) { if (Math.abs(m.p - j.d) > 90) continue; if (m.que === 'bache') { if (!m.visto && Math.abs(m.x - j.x) < 24 && m.p < j.d && m.p > j.d - 40) { m.visto = true; j.v *= 0.45; j.golpe = j.t; j.tiempo = Math.max(0, j.tiempo - 1); avisar('bache', -1); } } else if (m.que === 'conos') { if (!j.fin && Math.abs(m.x - j.x) < 28 && m.p < j.d && m.p > j.d - 46) { if (j.v > 95 && !m.visto) chocar(m.id, 'trafico'); else { m.visto = true; j.v = Math.min(j.v, 60); } } } else contra(m, 'trafico'); }
  j.quieto = espera; if (j.t > 1 && !espera) j.tiempo = Math.max(0, j.tiempo - dt); if (!j.fin && j.tiempo <= 0) j.fin = { por: 'tiempo', t: j.t };
  return j;
}
