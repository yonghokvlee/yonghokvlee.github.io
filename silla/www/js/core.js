// Reglas de la agenda. Sin pantalla ni almacenamiento: todo se puede probar con Node.
// Días como 'AAAA-MM-DD' y horas como minutos desde medianoche, para no depender de la zona horaria.

export const PAISES = {
  GT: ['Q', '502', 8], MX: ['$', '52', 10], SV: ['$', '503', 8], HN: ['L', '504', 8],
  NI: ['C$', '505', 8], CR: ['₡', '506', 8], CO: ['$', '57', 10], US: ['$', '1', 10], KR: ['₩', '82', 10],
};

// [clave, minutos, días en que suele tocar volver, color]
export const OFICIOS = {
  unas: [['gel', 60, 21, 0], ['acrilico', 120, 21, 2], ['retoque', 90, 21, 1], ['mani', 45, 15, 3], ['pedi', 60, 30, 5]],
  cabello: [['corte', 45, 42, 4], ['tinte', 120, 42, 7], ['secado', 45, 0, 3], ['trata', 60, 30, 6]],
  barberia: [['corteh', 30, 21, 4], ['barba', 20, 15, 6], ['corteb', 45, 21, 0]],
  pestanas: [['ext', 120, 21, 5], ['retoquep', 60, 21, 1], ['cejas', 30, 30, 2], ['lifting', 60, 45, 3]],
};

export const nuevo = () => ({
  v: 1,
  cfg: { lang: '', pais: 'GT', negocio: '', tono: 'usted', horas: [null, [540, 1080], [540, 1080], [540, 1080], [540, 1080], [540, 1080], [540, 1080]], antes: 30, noche: 1080, listo: false },
  srv: [], cli: [], cit: [], eq: [], esp: [], sig: 1,
});

export const id = s => 'x' + (s.sig++).toString(36);

/* Fechas */
const ms = d => Date.parse(d + 'T00:00:00Z');
export const mas = (d, n) => new Date(ms(d) + n * 864e5).toISOString().slice(0, 10);
export const entre = (a, b) => Math.round((ms(b) - ms(a)) / 864e5);
export const diaSem = d => new Date(ms(d)).getUTCDay();
export const lunes = d => mas(d, -((diaSem(d) + 6) % 7));
const p2 = n => String(n).padStart(2, '0');
export const ahora = (t = new Date()) => ({ d: `${t.getFullYear()}-${p2(t.getMonth() + 1)}-${p2(t.getDate())}`, h: t.getHours() * 60 + t.getMinutes() });
export const hhmm = h => p2(Math.floor(h / 60)) + ':' + p2(h % 60);
export const deHhmm = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
export const fechaLocal = (d, h) => { const [a, m, x] = d.split('-').map(Number); return new Date(a, m - 1, x, Math.floor(h / 60), h % 60); };

/* Consultas */
export const delDia = (s, d) => s.cit.filter(c => c.d === d).sort((a, b) => a.h - b.h || b.dur - a.dur);
export const cliente = (s, i) => s.cli.find(c => c.id === i);
export const servicio = (s, i) => s.srv.find(c => c.id === i);
export const normal = t => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase().trim().replace(/\s+/g, ' ');

export function buscar(s, q) {
  const n = normal(q), num = (q || '').replace(/\D/g, '');
  const uso = new Map(); for (const c of s.cit) if (c.cli && (uso.get(c.cli) || '') < c.d) uso.set(c.cli, c.d);
  return s.cli
    .map(c => { const m = normal(c.n); return [c, !n ? 1 : m.startsWith(n) ? 3 : m.includes(' ' + n) ? 2 : m.includes(n) || (num.length > 2 && c.tel.includes(num)) ? 1 : 0]; })
    .filter(x => x[1])
    .sort((a, b) => b[1] - a[1] || (uso.get(b[0].id) || '').localeCompare(uso.get(a[0].id) || '') || a[0].n.localeCompare(b[0].n))
    .map(x => x[0]);
}

/** Quienes atienden. Con menos de dos, la agenda es de una sola persona y nada de esto se ve. */
export const equipo = s => { const l = (s.eq || []).filter(q => !q.off); return l.length > 1 ? l : []; };
/** ¿Esta cita ocupa a `q`? Lo que no tiene persona (un bloqueo general) ocupa a todos. */
const ocupa = (s, c, q) => !q || !c.eq || c.eq === q || !equipo(s).some(e => e.id === c.eq);

/** Horario de ese día; null si no se atiende, por ser día de descanso o por una fecha cerrada (feriado, viaje). */
export const jornada = (s, d) => s.cfg.no?.includes(d) ? null : s.cfg.horas[diaSem(d)];
/** Lo que ocupa tiempo ese día: citas, ratos bloqueados y el almuerzo de siempre. */
const ocupado = (s, d) => { const a = s.cfg.comida, l = delDia(s, d); return a && jornada(s, d) ? [...l, { id: 'comida', com: 1, d, h: a[0], dur: a[1] - a[0] }].sort((x, y) => x.h - y.h) : l; };

/** Tramos libres dentro del horario. `desde` corta lo que ya pasó. */
export function libres(s, d, { desde = 0, min = 15, sin, eq } = {}) {
  const j = jornada(s, d); if (!j) return [];
  const r = []; let p = Math.max(j[0], desde);
  for (const c of ocupado(s, d)) {
    if (c.id === sin || !ocupa(s, c, eq)) continue;
    if (c.h - p >= min && Math.min(c.h, j[1]) - p >= min) r.push([p, Math.min(c.h, j[1])]);
    p = Math.max(p, c.h + c.dur);
  }
  if (j[1] - p >= min) r.push([p, j[1]]);
  return r;
}

const sube = (h, n) => Math.ceil(h / n) * n;

/** Horas de inicio pegadas a lo ya ocupado, para no dejar ratos que nadie puede usar. */
export function inicios(s, d, dur, op = {}) {
  dur = Math.max(5, +dur || 60); // mientras se escribe, puede venir vacío o en cero
  const g = equipo(s); if (g.length && !op.eq) return [...new Set(g.flatMap(q => inicios(s, d, dur, { ...op, eq: q.id })))].sort((a, b) => a - b);
  const r = [];
  for (const [a, b] of libres(s, d, { ...op, min: 1 })) for (let h = sube(a, 15); h + dur <= b; h = sube(h + dur, 15)) r.push(h);
  return r;
}

/** Hasta `n` horas repartidas entre mañana y tarde: ofrecer muchas confunde. */
export function repartir(l, n) {
  if (l.length <= n) return l;
  return Array.from({ length: n }, (_, i) => l[Math.round(i * (l.length - 1) / (n - 1))]);
}

/** Próximos días con lugar para ese servicio. */
export function diasConLugar(s, hoy, dur, n = 3, max = 21) {
  const r = [];
  for (let i = 0; i <= max && r.length < n; i++) { const d = mas(hoy.d, i), l = inicios(s, d, dur, { desde: i ? 0 : hoy.h + 15 }); if (l.length) r.push([d, l]); }
  return r;
}

export const choca = (s, c) => ocupado(s, c.d).filter(x => x.id !== c.id && (!x.eq || !c.eq || x.eq === c.eq || !equipo(s).length) && x.h < c.h + c.dur && c.h < x.h + x.dur);

/** A quién le queda libre esa hora. */
export const quienPuede = (s, c) => equipo(s).find(q => !choca(s, { ...c, eq: q.id }).length)?.id || '';

/** Citas encimadas van lado a lado. Devuelve [cita, carril, carriles]. */
export function carriles(l) {
  const r = []; let g = [], fin = -1;
  const cierra = () => { const n = Math.max(0, ...g.map(x => x[1])) + 1; for (const x of g) r.push([x[0], x[1], n]); g = []; };
  for (const c of l) {
    if (c.h >= fin && g.length) cierra();
    let k = 0; while (g.some(x => x[1] === k && x[0].h + x[0].dur > c.h)) k++;
    g.push([c, k]); fin = Math.max(g.length === 1 ? -1 : fin, c.h + c.dur);
  }
  if (g.length) cierra();
  return r;
}

/** Parte del horario ocupada, de 0 a 1. null si no se trabaja. */
export function lleno(s, d) {
  const j = jornada(s, d); if (!j) return delDia(s, d).some(c => c.cli) ? 1 : null;
  const g = equipo(s), uno = eq => 1 - libres(s, d, { min: 1, eq }).reduce((t, [a, b]) => t + b - a, 0) / (j[1] - j[0]);
  return g.length ? g.reduce((t, q) => t + uno(q.id), 0) / g.length : uno();
}

const vale = c => c.cli && c.e !== 'falto';
export const pasada = (c, t) => c.d < t.d || (c.d === t.d && c.h + c.dur <= t.h);
export const historial = (s, i) => s.cit.filter(c => c.cli === i).sort((a, b) => a.d.localeCompare(b.d) || a.h - b.h);
export const faltas = (s, i) => s.cit.filter(c => c.cli === i && c.e === 'falto').length;

/** Cada cuántos días vuelve: la mediana de sus visitas; si aún no hay, lo usual del servicio. */
export function cadaCuanto(s, i, todo = historial(s, i)) {
  const h = todo.filter(vale), f = [...new Set(h.map(c => c.d))], k = f.slice(1).map((d, n) => entre(f[n], d)).filter(n => n >= 5).slice(-5).sort((a, b) => a - b);
  if (k.length >= 2) return k[k.length >> 1];
  const u = h[h.length - 1] || cliente(s, i)?.antes; if (!u) return 0;
  const v = u.srv.map(x => servicio(s, x)?.vuelve || 0).filter(Boolean);
  return v.length ? Math.min(...v) : 0;
}

/** A quién ya le toca volver y no tiene cita. */
export function leToca(s, hoy, d = hoy.d, escritos) {
  const r = [], por = new Map(); for (const c of s.cit) if (c.cli) por.has(c.cli) ? por.get(c.cli).push(c) : por.set(c.cli, [c]);
  for (const c of s.cli) {
    if (c.no) continue;
    const h = (por.get(c.id) || []).sort((a, b) => a.d.localeCompare(b.d) || a.h - b.h); if (h.some(x => x.d > hoy.d || (x.d === hoy.d && !pasada(x, hoy)))) continue;
    const u = h.filter(vale).pop() || c.antes; if (!u) continue;
    const cada = cadaCuanto(s, c.id, h); if (!cada) continue;
    const van = entre(u.d, d); if (van < cada - 1 || van > cada * 3 + 14) continue;
    if (c.esc && entre(c.esc, hoy.d) < 14 && !(escritos && entre(c.esc, hoy.d) < 3)) continue; // a quien se le acaba de escribir puede contestar que sí
    r.push({ c, u, cada, van, dur: u.dur });
  }
  return r.sort((a, b) => (a.van - a.cada) - (b.van - b.cada));
}

/** Próxima cita sugerida: mismo intervalo y la hora libre más cercana a la de siempre. */
export function proxima(s, cit) {
  const cada = cadaCuanto(s, cit.cli) || 21, base = mas(cit.d, Math.max(7, Math.round(cada / 7) * 7));
  for (const k of [0, 1, -1, 2, -2, 3, -3, ...Array.from({ length: 25 }, (_, i) => i + 4)]) {
    const d = mas(base, k); if (d <= cit.d) continue;
    const l = libres(s, d, { min: cit.dur, eq: equipo(s).length ? cit.eq : '' }); let m = null;
    for (const [a, b] of l) { const h = Math.min(Math.max(cit.h, sube(a, 15)), b - cit.dur); if (h >= a && (m === null || Math.abs(h - cit.h) < Math.abs(m - cit.h))) m = h; }
    if (m !== null) return { d, h: m };
  }
  return null;
}

/** Quienes esperan un espacio. Con día, solo sirve ese día; sin día, cualquiera. */
export const enEspera = (s, hoy) => (s.esp || []).filter(e => cliente(s, e.cli) && (!e.d || e.d >= hoy.d));
export function espera(s, e) { s.esp = (s.esp || []).filter(q => q.cli !== e.cli); s.esp.push(e); return e; }

/** Personas para un rato libre de ese día: primero quien espera, luego a quien ya le toca. A quien ya se le escribió hoy va al final. */
export function candidatos(s, hoy, d) {
  const l = enEspera(s, hoy).filter(e => !e.d || e.d === d).map(e => ({ c: cliente(s, e.cli), dur: e.dur, m: 'espera', e, ya: e.av === hoy.d }));
  for (const q of leToca(s, hoy, d, true)) if (!l.some(k => k.c === q.c)) l.push({ c: q.c, dur: q.dur, m: 'toca', u: q.u, ya: !!q.c.esc && entre(q.c.esc, hoy.d) < 14 });
  return l.sort((a, b) => !!a.ya - !!b.ya);
}
/** Hora de inicio dentro del rato [a, b], lo más cerca de la de siempre. null si no cabe. */
export function horaEn(a, b, dur, pref = 0) { let m = null; for (let h = sube(a, 15); h + dur <= b; h += 15) if (m === null || Math.abs(h - pref) < Math.abs(m - pref)) m = h; return m; }

/** Lo más que puede dejar un rato de `min` minutos con los servicios que ya tienen precio. */
export function cabe(s, min) {
  const l = s.srv.filter(q => !q.off && q.q > 0 && q.dur > 0).map(q => [Math.ceil(q.dur / 15), q.q]), n = Math.floor(min / 15), v = Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) for (const [k, q] of l) if (k <= i) v[i] = Math.max(v[i], v[i - k] + q);
  return n >= 0 ? v[n] || 0 : 0;
}

/** Las siguientes citas de una serie: mismo día de la semana y hora; si está ocupado, lo más cerca que haya. null donde no hubo lugar. */
export function serie(s, c, semanas, veces) {
  const r = [];
  for (let n = 1; n < veces; n++) {
    let x = null;
    for (const k of [0, 1, -1, 2, -2, 3, -3]) {
      const d = mas(c.d, 7 * semanas * n + k); if (d <= c.d || r.some(q => q?.d === d)) continue;
      for (const [a, b] of libres(s, d, { min: c.dur, eq: equipo(s).length ? c.eq : '' })) { const h = c.h >= a && c.h + c.dur <= b ? c.h : horaEn(a, b, c.dur, c.h); if (h !== null && (!x || Math.abs(h - c.h) < Math.abs(x.h - c.h))) x = { d, h, igual: !k && h === c.h }; }
      if (x) break;
    }
    r.push(x);
  }
  return r;
}

export const porAvisar = (s, d) => delDia(s, d).filter(c => c.cli);

export const suma = l => Math.round(l.filter(vale).reduce((t, c) => t + (c.q || 0), 0) * 100) / 100;
/** Citas que salieron de escribirle a alguien o de la lista de espera. */
export const ganadas = (s, m) => s.cit.filter(c => c.gan && c.d.startsWith(m) && vale(c));
export function mes(s, m, hoy) {
  const l = s.cit.filter(c => c.d.startsWith(m) && c.cli && pasada(c, hoy)), por = new Map();
  for (const c of l) if (c.e !== 'falto') for (const x of c.srv) por.set(x, (por.get(x) || 0) + 1);
  return { citas: l.filter(vale).length, faltas: l.length - l.filter(vale).length, total: suma(l), por: [...por].sort((a, b) => b[1] - a[1]) };
}

/* Cambios */
export function ponCliente(s, n, tel = '') {
  n = n.trim().replace(/\s+/g, ' ');
  const c = { id: id(s), n, tel: tel.replace(/\D/g, ''), nota: '' }; s.cli.push(c); return c;
}
export function guardaCita(s, c) {
  const i = c.id && s.cit.findIndex(x => x.id === c.id);
  if (c.id && i >= 0) { const v = s.cit[i]; if (v.d !== c.d || v.h !== c.h) c.e = c.e === 'falto' ? c.e : ''; s.cit[i] = c; } else {
    c.id = id(s);
    if (c.cli) { // si se le escribió hace poco o estaba esperando, ese espacio se llenó gracias a eso
      const k = cliente(s, c.cli), e = (s.esp || []).find(q => q.cli === c.cli);
      if (e || c.hoy && k?.esc && entre(k.esc, c.hoy) <= 14) { c.gan = 1; if (k) delete k.esc; }
      if (e) s.esp = s.esp.filter(q => q !== e);
    }
    delete c.hoy; s.cit.push(c);
  }
  return c;
}

/* WhatsApp */
export function telWa(s, tel) {
  const [, cod, largo] = PAISES[s.cfg.pais] || PAISES.GT; let n = (tel || '').replace(/\D/g, '').replace(/^00/, '');
  if (s.cfg.pais === 'KR' && n.startsWith('0')) return cod + n.slice(1);
  return !n ? '' : n.length <= largo ? cod + n : n;
}
export const enlace = (s, tel, txt) => `https://wa.me/${telWa(s, tel)}?text=${encodeURIComponent(txt)}`;

/* Avisos del teléfono */
export function avisos(s, t, max = 60) {
  const r = [];
  const futuras = s.cit.filter(c => c.d > t.d || (c.d === t.d && c.h > t.h)).sort((a, b) => a.d.localeCompare(b.d) || a.h - b.h);
  if (s.cfg.antes) for (const c of futuras) if (c.cli) { let h = c.h - s.cfg.antes, d = c.d; if (h < 0) { h += 1440; d = mas(d, -1); } if (d > t.d || (d === t.d && h > t.h)) r.push({ tipo: 'cita', d, h, c }); }
  if (s.cfg.noche) for (const d of new Set(futuras.filter(c => c.cli).map(c => c.d))) {
    const v = mas(d, -1); if (v > t.d || (v === t.d && s.cfg.noche > t.h)) r.push({ tipo: 'noche', d: v, h: s.cfg.noche, l: porAvisar(s, d) });
  }
  return r.sort((a, b) => a.d.localeCompare(b.d) || a.h - b.h).slice(0, max);
}

/* Copias */
export function firma(t) { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16); }
export const empaca = (s, cuando) => { const datos = JSON.stringify(s); return JSON.stringify({ app: 'silla-llena', cuando, firma: firma(datos), datos }); };
/** Abre una copia. Devuelve null si está cortada, cambiada o no es de esta app. */
export function abre(t) {
  try {
    const o = JSON.parse(t); if (o.app !== 'silla-llena' || firma(o.datos) !== o.firma) return null;
    const s = JSON.parse(o.datos); if (![s.srv, s.cli, s.cit, s.cfg?.horas].every(Array.isArray)) return null;
    const b = nuevo(); return { s: { ...b, ...s, cfg: { ...b.cfg, ...s.cfg } }, cuando: o.cuando };
  } catch { return null; }
}
