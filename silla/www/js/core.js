// Reglas de la agenda. Sin pantalla ni almacenamiento: todo se puede probar con Node.
// Días como 'AAAA-MM-DD' y horas como minutos desde medianoche, para no depender de la zona horaria.

export const PAISES = {
  GT: ['Q', '502', 8], MX: ['$', '52', 10], SV: ['$', '503', 8], HN: ['L', '504', 8],
  NI: ['C$', '505', 8], CR: ['₡', '506', 8], CO: ['$', '57', 10], US: ['$', '1', 10], KR: ['₩', '82', 10],
};

const ZONAS = { Guatemala: 'GT', Mexico_City: 'MX', Monterrey: 'MX', Tijuana: 'MX', El_Salvador: 'SV', Tegucigalpa: 'HN', Managua: 'NI', Costa_Rica: 'CR', Bogota: 'CO', New_York: 'US', Chicago: 'US', Denver: 'US', Phoenix: 'US', Los_Angeles: 'US', Seoul: 'KR' };
/** El país que dice el reloj del aparato; se cambia en Ajustes. */
export const paisDe = (z = Intl.DateTimeFormat().resolvedOptions().timeZone || '') => ZONAS[z.split('/').pop()] || 'GT';

// [clave, minutos, días en que suele tocar volver, color]
export const OFICIOS = {
  unas: [['gel', 60, 21, 0], ['acrilico', 120, 21, 2], ['retoque', 90, 21, 1], ['mani', 45, 15, 3], ['pedi', 60, 30, 5]],
  cabello: [['corte', 45, 42, 4], ['tinte', 120, 42, 7], ['secado', 45, 0, 3], ['trata', 60, 30, 6], ['mechas', 150, 70, 1], ['alisado', 150, 90, 5], ['peinado', 60, 0, 2], ['trenza', 90, 0, 0]],
  barberia: [['corteh', 30, 21, 4], ['barba', 20, 15, 6], ['corteb', 45, 21, 0]],
  pestanas: [['ext', 120, 21, 5], ['retoquep', 60, 21, 1], ['cejas', 30, 30, 2], ['lifting', 60, 45, 3]],
};

export const nuevo = () => ({
  v: 1,
  cfg: { lang: '', pais: 'GT', negocio: '', tono: 'usted', horas: [null, [540, 1080], [540, 1080], [540, 1080], [540, 1080], [540, 1080], [540, 1080]], antes: 30, noche: 1080, listo: false },
  srv: [], cli: [], cit: [], eq: [], esp: [], dep: [], sig: 1,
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
  return s.cli.filter(c => !c.paso)
    .map(c => { const m = normal(c.n); return [c, !n ? 1 : m.startsWith(n) ? 3 : m.includes(' ' + n) || m.includes('(' + n) ? 2 : n.length > 2 && normal(c.nota || '').split(/[\s,.;()]+/).includes(n) ? 1 : n.length > 3 && m.includes(n) || /[가-힣]/.test(n) && m.includes(n) || (num.length > 2 && c.tel.includes(num)) ? 1 : 0]; })
    .filter(x => x[1])
    .sort((a, b) => b[1] - a[1] || (uso.get(b[0].id) || '').localeCompare(uso.get(a[0].id) || '') || a[0].n.localeCompare(b[0].n))
    .map(x => x[0]);
}

/** Quienes atienden. Con menos de dos, la agenda es de una sola persona y nada de esto se ve. */
export const equipo = s => { const l = (s.eq || []).filter(q => !q.off); return l.length > 1 ? l : []; };
/** Quienes hacen esos servicios. `no` guarda lo que cada persona no hace: un servicio nuevo lo hacen todas mientras no se diga. */
export const hacen = (s, srv = []) => { const g = equipo(s), l = g.filter(q => !srv.some(i => q.no?.includes(i))); if (l.length) return l; const n = q => srv.filter(i => q.no?.includes(i)).length, m = Math.min(...g.map(n)); return g.filter(q => n(q) === m); }; // si nadie hace todo, quien haga más
/** Columnas de un día: quienes atienden y quien ya no está pero dejó citas ese día. */
export const columnas = (s, d) => { const l = delDia(s, d), r = (s.eq || []).filter(q => !q.off || l.some(c => c.cli && c.eq === q.id)); return r.length > 1 ? r : []; };
/** ¿Esta cita ocupa a `q`? Lo que no tiene persona (un bloqueo general) ocupa a todos. */
const ocupa = (c, q) => !q || !c.eq || c.eq === q;

/** Horario de ese día; null si no se atiende, por ser día de descanso o por una fecha cerrada (feriado, viaje). */
export const jornada = (s, d) => s.cfg.no?.includes(d) ? null : s.cfg.horas[diaSem(d)];
/** Lo que ocupa tiempo ese día: citas, ratos bloqueados y el almuerzo de siempre. */
const ocupado = (s, d) => { const a = s.cfg.comida, ay = mas(d, -1), l = [...s.cit.filter(c => c.d === ay && c.h + c.dur > 1440).map(c => ({ ...c, h: c.h - 1440 })), ...delDia(s, d)]; return a && jornada(s, d) ? [...l, { id: 'comida', com: 1, d, h: a[0], dur: a[1] - a[0] }].sort((x, y) => x.h - y.h) : l; };

/** Tramos libres dentro del horario. `desde` corta lo que ya pasó. */
export function libres(s, d, { desde = 0, min = 15, sin, eq } = {}) {
  const j = jornada(s, d); if (!j) return [];
  const r = []; let p = Math.max(j[0], desde);
  for (const c of ocupado(s, d)) {
    if (c.id === sin || !ocupa(c, eq)) continue;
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
  const g = hacen(s, op.srv); if (g.length && !op.eq) return [...new Set(g.flatMap(q => inicios(s, d, dur, { ...op, eq: q.id })))].sort((a, b) => a - b);
  const r = [];
  for (const [a, b] of libres(s, d, { ...op, min: 1 })) for (let h = sube(a, 15); h + dur <= b; h = sube(h + dur, 15)) r.push(h);
  return r;
}

/** La agenda de un día en casillas de media hora: { h, min } si está libre (cuánto queda hasta lo siguiente) o { h, con } si alguien la ocupa. */
/** Con `cerrado`, un día que no se atiende enseña las horas de un día normal. */
export function tabla(s, c, t, cerrado) {
  const hs0 = s.cfg.horas.filter(Boolean), j = jornada(s, c.d) || cerrado && (hs0.length ? [Math.min(...hs0.map(q => q[0])), Math.max(...hs0.map(q => q[1]))] : [540, 1080]); if (!j) return [];
  const g = hacen(s, c.srv), quienes = g.length ? c.eq ? [c.eq] : g.map(q => q.id) : [''], l = ocupado(s, c.d).filter(x => x.id !== c.id), hs = new Set([j[0]]);
  for (let h = sube(j[0], 30); h < j[1]; h += 30) hs.add(h);
  if (c.d === t.d && t.h > j[0] && t.h < j[1]) hs.add(sube(t.h, 5)); // quien llega sin cita se sienta ahora
  for (const x of l) { const f = x.h + x.dur; if (f > j[0] && f < j[1] && f % 15 === 0) { hs.add(f); if (f % 30 && f + 30 < j[1] && !l.some(q => q.h < f + 30 && q.h + q.dur > f)) hs.add(f + 30); } } // las mismas horas que ofrece el mensaje
  return [...hs].sort((a, b) => a - b).filter(h => c.d !== t.d || h > t.h - 10).map(h => {
    const en = quienes.map(q => l.find(x => ocupa(x, q) && x.h <= h && h < x.h + x.dur)), min = Math.max(0, ...quienes.map((q, i) => en[i] ? 0 : Math.min(j[1], ...l.filter(x => ocupa(x, q) && x.h > h).map(x => x.h)) - h));
    return min ? { h, min } : { h, con: en[0], fin: en[0].h + en[0].dur };
  }).filter((q, i, a) => q.min || !(i && a[i - 1].con?.id === q.con.id)); // cada cita ocupa una sola casilla
}

/** Horas en que se puede empezar ese día: horas sueltas, o [desde, hasta] cuando hay un rato largo. */
export function ratos(s, d, dur, desde = 0, { srv, eq } = {}) {
  const g = hacen(s, srv), l = (eq ? [eq] : g.length ? g.map(q => q.id) : ['']).flatMap(eq => libres(s, d, { desde, min: dur, eq })).map(([a, b]) => [sube(a, 15), b - dur]).filter(([a, z]) => z >= a).sort((a, b) => a[0] - b[0]), r = [];
  for (const [a, z] of l) { const u = r.at(-1); if (u && a <= u[1]) u[1] = Math.max(u[1], z); else r.push([a, z]); }
  return r.flatMap(([a, z]) => z - a < 30 ? [a] : z - a < 60 ? z - a === 45 ? [a, a + 30, z] : [a, a + 30] : [[a, z]]);
}

/** Próximos días con lugar para ese servicio. */
/** Navidad y Año Nuevo no se ofrecen solos, salvo que diga que sí atiende. */
export const fiesta = (s, d) => /-(01-01|12-25)$/.test(d) && !s.cfg.fie?.includes(d) && !delDia(s, d).some(q => q.cli);
export function diasConLugar(s, hoy, dur, n = 3, { srv, eq, max = 21, fiestas } = {}) {
  const r = [];
  for (let i = 0; i <= max && r.length < n; i++) { const d = mas(hoy.d, i); if (i && !fiestas && fiesta(s, d)) continue;
    const l = inicios(s, d, dur, { desde: i ? 0 : hoy.h + 15, srv, eq }); if (l.length) r.push([d, l]); }
  return r;
}

export const choca = (s, c) => [...ocupado(s, c.d), ...(c.h + c.dur > 1440 ? delDia(s, mas(c.d, 1)).map(x => ({ ...x, h: x.h + 1440 })) : [])].filter(x => x.id !== c.id && (!x.eq || !c.eq || x.eq === c.eq || !equipo(s).length) && x.h < c.h + c.dur && c.h < x.h + x.dur);

/** A quién le queda libre esa hora; entre varias personas, la que tiene menos trabajo ese día. */
export const quienPuede = (s, c) => { const l = delDia(s, c.d), n = q => l.filter(x => x.eq === q.id && x.id !== c.id).reduce((t, x) => t + x.dur, 0); return hacen(s, c.srv).filter(q => !choca(s, { ...c, eq: q.id }).length).sort((a, b) => n(a) - n(b))[0]?.id || ''; };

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
  const a = s.cfg.comida, com = a ? Math.max(0, Math.min(a[1], j[1]) - Math.max(a[0], j[0])) : 0, g = equipo(s).length ? columnas(s, d) : [], uno = eq => Math.max(0, 1 - com / (j[1] - j[0]) - libres(s, d, { min: 1, eq }).reduce((t, [a, b]) => t + b - a, 0) / (j[1] - j[0])) / Math.max(.01, 1 - com / (j[1] - j[0]));
  return g.length ? g.reduce((t, q) => t + uno(q.id), 0) / g.length : uno();
}

/** Sin precio puesto. Cero también es un precio: lo que se hizo gratis. */
export const sinP = c => !c.q && !c.cero && !(c.e === 'vino' && c.ant);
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
export function proxima(s, cit, hoy = '') {
  const cada = cadaCuanto(s, cit.cli) || 21; let base = mas(cit.d, Math.max(7, Math.round(cada / 7) * 7)); while (hoy && base <= hoy) base = mas(base, 7); // si ya se pasó la fecha, el mismo día de la semana que viene
  for (const k of [0, 1, -1, 2, -2, 3, -3, ...Array.from({ length: 25 }, (_, i) => i + 4)]) {
    const d = mas(base, k); if (d <= cit.d || d <= hoy) continue;
    const l = libres(s, d, { min: cit.dur, eq: equipo(s).length ? cit.eq : '' }); let m = null;
    for (const [a, b] of l) { const h = Math.min(Math.max(cit.h, sube(a, 15)), b - cit.dur); if (h >= a && (m === null || Math.abs(h - cit.h) < Math.abs(m - cit.h))) m = h; }
    if (m !== null) return { d, h: m };
  }
  return null;
}

/** Quienes esperan un espacio. Con día, solo sirve ese día; sin día, cualquiera. */
export const enEspera = (s, hoy) => (s.esp || []).filter(e => cliente(s, e.cli) && (!e.d || e.d >= hoy.d));
export function espera(s, e) { s.esp = (s.esp || []).filter(q => q.cli !== e.cli || (q.d || '') !== (e.d || '')); s.esp.push(e); return e; }

/** Personas para un rato libre de ese día: primero quien espera, luego a quien ya le toca. A quien ya se le escribió hoy va al final. */
export function candidatos(s, hoy, d) {
  const l = enEspera(s, hoy).filter(e => !e.d || e.d === d).map(e => ({ c: cliente(s, e.cli), dur: e.dur, m: 'espera', e, ya: e.av === hoy.d }));
  for (const q of leToca(s, hoy, d, true)) if (!l.some(k => k.c === q.c)) l.push({ c: q.c, dur: q.dur, m: 'toca', u: q.u, ya: !!q.c.esc && entre(q.c.esc, hoy.d) < 14 });
  return l.sort((a, b) => !!a.ya - !!b.ya);
}
/** Hora de inicio dentro del rato [a, b], lo más cerca de la de siempre. null si no cabe. */
export function horaEn(a, b, dur, pref = 0) { let m = null; for (let h = sube(a, 15); h + dur <= b; h += 15) if (m === null || Math.abs(h - pref) < Math.abs(m - pref)) m = h; return m; }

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

export const r2 = n => Math.round(n * 100) / 100; const cerrada = c => c.e === 'vino' || c.e === 'falto';
export const suma = l => r2(l.filter(vale).reduce((t, c) => t + (c.q || 0), 0));

/* Anticipos. Cada pago guarda el día en que se recibió: así corregir uno no cambia lo que ya se cerró otro día. */
export const abonos = c => c.ab?.length ? c.ab : c.ant ? [{ d: c.antD || c.d, q: c.ant }] : [];
const dado = c => abonos(c).reduce((t, a) => t + a.q, 0);
/** Lo que queda por cobrar el día de la cita. */
export const falta = c => Math.max(0, (c.q || 0) - dado(c));
/** Pone el anticipo de `c` en `total`. Lo que sube se recibió hoy (o el día de la cita, si ya se había cobrado); lo que baja se quita de lo último. */
export function ponAnticipo(c, total, hoy) {
  const l = abonos(c).map(a => ({ ...a })); let dif = r2(total - dado(c));
  if (dif > 0) { const d = c.d < hoy ? c.d : hoy, a = l.find(a => a.d === d); if (a) a.q = r2(a.q + dif); else l.push({ d, q: dif }); }
  while (dif < 0 && l.length) { const a = l.at(-1), k = Math.min(a.q, -dif); a.q = r2(a.q - k); dif = r2(dif + k); if (!a.q) l.pop(); }
  delete c.antD; if (l.length) { c.ab = l; c.ant = r2(dado({ ab: l })); } else { delete c.ab; delete c.ant; } return c;
}
/** Todo el dinero que entró aparte de las citas cobradas: { d, q, c }. Lo de una cita cancelada sigue contando hasta que se devuelve. */
const movs = s => [...s.cit.filter(c => c.cli), ...(s.dep || [])].flatMap(c => abonos(c).map(a => ({ ...a, c })));
/** Anticipos de citas canceladas que esa persona todavía tiene a favor. */
export const aFavor = (s, i) => r2((s.dep || []).filter(q => q.cli === i).reduce((t, q) => t + dado(q), 0));
/** Al cancelar, el dinero no desaparece: queda a favor de la persona. Devuelve lo apartado, para poder deshacer. */
export function apartaDep(s, l) { const r = l.filter(c => c.cli && dado(c) > 0).map(c => ({ id: id(s), cli: c.cli, de: c.d, ab: abonos(c).map(a => ({ ...a })) })); (s.dep ||= []).push(...r); return r; }
/** Una cita nueva se queda con lo que la persona tenía a favor. */
export function usaDep(s, c) { const l = (s.dep || []).filter(q => q.cli === c.cli && dado(q) > 0); if (!l.length || c.ant) return 0; c.ab = l.flatMap(q => q.ab); c.ant = r2(dado(c)); s.dep = s.dep.filter(q => !l.includes(q)); return c.ant; }
export function devuelveDep(s, i, hoy) { for (const q of s.dep || []) if (q.cli === i && dado(q) > 0) q.ab.push({ d: hoy, q: -r2(dado(q)) }); }
/** Lo escrito como dinero, con comas o puntos: «45.000», «1,500», «50.5». */
export function plata(t) { const n = String(t ?? '').replace(/[^\d.,]/g, ''), m = /[.,](\d{1,2})$/.exec(n); return +((m ? n.slice(0, m.index) : n).replace(/\D/g, '') + (m ? '.' + m[1] : '')) || 0; }
/** Borra a una persona y lo que viene. Lo ya cobrado se queda en las cuentas, sin su nombre. */
export function borraCli(s, i, hoy, nombre) {
  const suyas = s.cit.filter(c => c.cli === i), v = suyas.filter(c => c.e === 'vino' || c.d < hoy); apartaDep(s, suyas.filter(c => !v.includes(c))); // el anticipo de lo que se borra sí se recibió
  const dep = (s.dep || []).filter(q => q.cli === i); s.cit = s.cit.filter(c => c.cli !== i || v.includes(c)); s.esp = (s.esp || []).filter(q => q.cli !== i); s.cli = s.cli.filter(c => c.id !== i);
  if (v.length || dep.length) { const k = { ...ponCliente(s, nombre), paso: 1, no: true }; s.cli[s.cli.length - 1] = k; for (const c of v) { c.cli = k.id; c.nota = ''; } for (const q of dep) q.cli = k.id; }
}
/** Citas que salieron de escribirle a alguien o de la lista de espera. */
export const ganadas = (s, m) => s.cit.filter(c => c.gan && c.d.startsWith(m) && vale(c));
export function mes(s, m, hoy) {
  // El total es la suma de los cierres de cada día: solo lo marcado como cobrado y los anticipos recibidos
  const l = s.cit.filter(c => c.d.startsWith(m) && c.cli), v = l.filter(c => c.e === 'vino'), sinM = l.filter(c => pasada(c, hoy) && !cerrada(c)), van = l.filter(c => !pasada(c, hoy) && !cerrada(c)), resta = g => r2(g.reduce((t, c) => t + falta(c), 0)), ant = r2(movs(s).reduce((t, a) => t + (a.d.startsWith(m) ? a.q : 0), 0)), hecho = suma(v), total = r2(resta(v) + ant), viejo = r2(v.reduce((t, c) => t + abonos(c).reduce((a, q) => a + (q.d ? 0 : q.q), 0), 0)), queda = r2(movs(s).reduce((t, a) => t + (a.d.startsWith(m) && a.c.e === 'falto' ? a.q : 0), 0)), por = new Map(), eq = new Map();
  for (const c of v) for (const [k, g] of [[c.srv.join('+'), por], [c.eq || '', eq]]) { const a = g.get(k) || [0, 0]; g.set(k, [a[0] + 1, a[1] + (c.q || 0)]); }
  const ord = g => [...g].map(([k, [n, q]]) => [k, n, q]).sort((a, b) => b[2] - a[2] || b[1] - a[1]);
  return { sinM, qSinM: resta(sinM), van: van.length, citas: v.length, faltas: l.filter(c => c.e === 'falto').length, total, viejo, queda, ant: r2(total - hecho + viejo - queda), sin: l.filter(c => c.e !== 'falto' && sinP(c)).length, falta: resta(van), vanAnt: r2(van.reduce((t, c) => t + Math.min(c.q || 0, c.ant || 0), 0)), otros: movs(s).filter(a => a.d.startsWith(m) && a.c.e !== 'falto' && !(a.c.e === 'vino' && a.c.d.startsWith(m))), por: ord(por), eq: ord(eq) };
}

/* Cambios */
export function ponCliente(s, n, tel = '') {
  n = n.trim().replace(/\s+/g, ' '); if (/^\p{L}[\p{Ll} ]+$/u.test(n) && !/^(sin nombre|no name|walk-in)$/i.test(n)) n = n.replace(/(^|\s)(?!(?:de|del|el|la|las|los|y|e|da|do)\s)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase()); // escrito a la carrera, sin mayúsculas
  const c = { id: id(s), n, tel: tel.replace(/\D/g, ''), nota: '', f: Math.random().toString(36).slice(2, 12) }; s.cli.push(c); return c;
}
export function guardaCita(s, c) {
  const i = c.id && s.cit.findIndex(x => x.id === c.id);
  if (c.id && i >= 0) { const v = s.cit[i]; if (v.d !== c.d || v.h !== c.h) { if (v.e !== 'vino' || c.d > v.d) c.e = ''; } s.cit[i] = c; } else {
    c.id = id(s);
    if (c.cli) { // si se le escribió hace poco o estaba esperando, ese espacio se llenó gracias a eso
      const k = cliente(s, c.cli), e = (s.esp || []).find(q => q.cli === c.cli && (!q.d ? !c.hoy || c.d >= c.hoy : q.d === c.d) && (!q.srv?.length || !c.srv?.length || q.srv.some(i => c.srv.includes(i))));
      if (e || c.hoy && k?.esc && entre(k.esc, c.hoy) <= 14) { c.gan = 1; if (k) delete k.esc; }
      if (e) s.esp = s.esp.filter(q => q !== e && (q.cli !== c.cli || q.d && q.d !== c.d || q.srv?.length && c.srv?.length && !q.srv.some(i => c.srv.includes(i))));
    }
    delete c.hoy; s.cit.push(c);
  }
  return c;
}

/* WhatsApp */
/** Cifras de un teléfono que no cuadra con el país: le falta una o le sobra una. Los de otro país no se tocan. */
export const rara = (s, tel) => { const l = (PAISES[s.cfg.pais] || PAISES.GT)[2], n = (tel || '').replace(/\D/g, '').replace(/^0+/, '').length; return n && (n < l - (s.cfg.pais === 'KR' ? 2 : 0) || n === l + 1 && l < 9) ? n : 0; };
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
    s.cit = s.cit.filter(c => c?.id && /^\d{4}-\d\d-\d\d$/.test(c.d) && Number.isFinite(c.h)); for (const c of s.cit) { if (!Array.isArray(c.srv)) c.srv = []; if (!(c.dur > 0)) c.dur = 60; }
    s.cli = s.cli.filter(c => c?.id && typeof c.n === 'string'); s.srv = s.srv.filter(q => q?.id && typeof q.n === 'string');
    const b = nuevo(); return { s: { ...b, ...s, cfg: { ...b.cfg, ...s.cfg } }, cuando: o.cuando };
  } catch { return null; }
}

/** El día en dinero. Solo se cuenta lo que se marcó como cobrado; un anticipo cuenta el día en que se recibió, no el de la cita. */
export function cierre(s, d, t) {
  const l = delDia(s, d).filter(c => c.cli), ya = c => c.d < t.d || c.d === t.d && c.h <= t.h, vino = l.filter(c => c.e === 'vino'), mov = movs(s).filter(a => a.d === d), sin = l.filter(c => pasada(c, t) && !cerrada(c)), van = l.filter(c => !pasada(c, t) && !cerrada(c)), debe = g => r2(g.reduce((a, c) => a + falta(c), 0));
  const citas = r2(vino.reduce((a, c) => a + falta(c), 0)), ant = r2(mov.reduce((a, q) => a + q.q, 0)); return { l, sin, qSin: debe(sin), qVan: debe(van), vino, mov, citas, ant, total: r2(citas + ant), ya };
}
/** Deshace citas recién puestas sin tocar nada más: ni lo que se hizo después ni a quien ya tiene otra cita. */
export function quitaCitas(s, ids, nuevos = [], esp = []) {
  s.cit = s.cit.filter(c => !ids.includes(c.id)); s.cli = s.cli.filter(k => !nuevos.includes(k.id) || s.cit.some(c => c.cli === k.id));
  for (const q of esp) if (!(s.esp || []).some(z => z.cli === q.cli && (z.d || '') === (q.d || ''))) (s.esp ||= []).push(q);
}
/** El trozo {...} completo que empieza en `i`, o '' si está cortado. */
function trozo(t, i, tope = Infinity) {
  let n = 0, txt = false;
  for (let k = i; k < t.length && k - i < tope; k++) {
    const c = t[k]; if (txt) { if (c === '\\') k++; else if (c === '"') txt = false; continue; }
    if (c === '"') txt = true; else if (c === '{') n++; else if (c === '}' && !--n) return t.slice(i, k + 1);
  }
  return '';
}
/** De un archivo dañado, lo que todavía se puede leer: cada persona, servicio y cita que quedó entera. null si no hay nada. */
export function rescata(t) {
  const m = /"datos":"/.exec(t || ''); if (!m) return null;
  let j = t.slice(m.index + m[0].length).replace(/"\}\s*$/, '').replace(/[\u0000-\u001f]/g, '');
  try { j = JSON.parse(`"${j}"`); } catch { j = j.replace(/\\(?:u([\da-f]{4})|(.)|$)/gi, (q, u, c) => u ? String.fromCharCode(parseInt(u, 16)) : { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f' }[c] || c || ''); }
  const b = nuevo(), s = { ...b }; let cfg = null;
  try { const o = JSON.parse(j); if ([o.srv, o.cli, o.cit, o.cfg?.horas].every(Array.isArray)) Object.assign(s, o, { cfg: { ...b.cfg, ...o.cfg } }); else throw 0; } catch {
    const va = { srv: [], cli: [], cit: [], eq: [], esp: [], dep: [] }, visto = new Set();
    for (let i = j.indexOf('{"'); i >= 0;) {
      let o; const q = trozo(j, i, 3e4); try { o = q && JSON.parse(q); } catch { /* este se perdió */ }
      const k = !o ? '' : Array.isArray(o.horas) ? 'cfg' : /^\d{4}-\d\d-\d\d$/.test(o.d) && o.id && Number.isFinite(o.h) && o.dur > 0 && Array.isArray(o.srv) ? 'cit' : typeof o.n === 'string' && o.id ? (o.dur > 0 ? 'srv' : 'tel' in o ? 'cli' : 'eq') : o.cli && Array.isArray(o.ab) ? 'dep' : o.cli && !o.id ? 'esp' : '';
      if (k === 'cfg') cfg = o; else if (k === 'esp') va.esp.push(o); else if (k && !visto.has(k + o.id)) { visto.add(k + o.id); va[k].push(o); }
      i = j.indexOf('{"', k ? i + q.length : i + 2);
    }
    if (!va.cli.length && !va.cit.length) return null;
    Object.assign(s, va, { cfg: { ...b.cfg, ...cfg } }); s.rev = +(/"rev":(\d+)/.exec(j)?.[1] || 0);
    for (const q of va.cit) if (q.cli && !cliente(s, q.cli)) s.cli.push({ id: q.cli, n: '?', tel: '', nota: '' });
    for (const q of va.srv) if (!Number.isInteger(q.col)) q.col = 0;
  }
  if (s.cfg.demo || !s.cli.length && !s.cit.length) return null;
  s.sig = Math.max(s.sig || 1, 1, ...[...s.cit, ...s.cli, ...s.srv, ...s.eq].map(q => parseInt(String(q.id).slice(1), 36) + 1).filter(n => n < 1e9)); s.cfg.listo = true;
  return { s, cuando: /"cuando":"(\d{4}-[^"]{5,30})"/.exec(t)?.[1] || '', roto: true };
}

/* ---- copias de cada día en Documentos ---- */
const COPIA = /^silla-llena-(\d{4}-\d\d-\d\d)(?:-(\d{4}))?\.json$/;
/** Dónde va la copia de hoy: sobre la última de hoy o, si Android no deja escribirla, en una nueva que quede después de esa. */
export function nombresCopia(hay, d, h) {
  const n = Math.max(-1, ...hay.map(f => COPIA.exec(f)).filter(m => m?.[1] === d && m[2]).map(m => +m[2])), pon = q => `silla-llena-${d}${q < 0 ? '' : '-' + String(q).padStart(4, '0')}.json`;
  return [pon(n), pon(Math.max(h, n + 1))];
}
/** Las copias que ya sobran: se cuentan días, no archivos. */
export function copiasViejas(hay, dias) {
  const l = hay.map(f => COPIA.exec(f)).filter(Boolean), quedan = new Set([...new Set(l.map(m => m[1]))].sort().slice(-dias));
  return l.filter(m => !quedan.has(m[1])).map(m => m[0]);
}
