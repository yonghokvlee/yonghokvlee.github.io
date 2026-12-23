// 32 tenderos inventados, 30 días cada uno: ¿cuándo llega el "¡ajá!", cuánto rato usan la app y cuántos días tienen motivo para abrirla?
// Usa las reglas reales de la app (tocaHoy, avisos, mensajes). Los comportamientos son supuestos, no datos de personas.
import * as K from '../www/js/core.js';
let x = +(process.argv[2] || 7) * 2654435761 >>> 0; const R = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
const med = a => { const s = [...a].sort((p, q) => p - q); return s[Math.floor(s.length / 2)]; };
const INICIO = +(process.env.TOQUES_INICIO || 1); // toques antes de poder apuntar
const P = Array.from({ length: 32 }, (_, i) => ({ edad: 24 + (i * 13) % 44, clientes: 12 + (i * 7) % 48, dia: 3 + i % 9, pasa: i % 5 < 3, cierra: .35 + (i % 6) * .11, escribe: .3 + (i % 7) * .1, abre: 1 + (i * 11) % 28 }));
const out = P.map(p => {
  const db = { ...K.nuevo(), tienda: 'T' }, ini = new Date(2026, 10, p.abre, 9).getTime(); let gusto = 0, msj = null, vuelve = null, motivos = 0, seg = 0, uso = 0, recup = 0; const lento = p.edad > 50 ? 1.5 : 1;
  for (let i = 0; i < p.clientes; i++) db.clientes.push({ id: 'c' + i, nombre: 'C' + i, tel: '55551234', paga: ['quincena', 'quincena', 'mes', 'semana', 'quincena'][i % 5] });
  if (p.pasa) for (let i = 0; i < p.clientes * .6; i++) db.movs.push({ id: 'i' + i, cid: 'c' + i, tipo: 'fio', c: 1500 + Math.floor(R() * 12000), inicial: true, t: ini });
  for (let d = 0; d < 30; d++) {
    const hoy = ini + d * K.DIA, dom = new Date(hoy).getDay() === 0 && R() < .5; let s = 0;
    if (!dom) for (let j = 0; j < p.dia; j++) { const c = db.clientes[Math.floor(R() ** 1.4 * p.clientes)], de = K.saldo(db, c.id), av = c.aviso && hoy - c.aviso < 7 * K.DIA; if (de > 1500 && R() < (av ? .45 : .2)) { const m = Math.min(de, 5000); db.movs.push({ id: d + '-' + j, cid: c.id, tipo: 'pago', c: m, t: hoy + j * 6e5 }); if (av) { recup += m; vuelve ??= d; } c.avisos = 0; } else db.movs.push({ id: d + '-' + j, cid: c.id, tipo: 'fio', c: 500 + Math.floor(R() * 40) * 100, t: hoy + j * 6e5 }); s += 9 * lento; }
    const T = K.tocaHoy(db, hoy + 9 * 36e5); if (T.length) motivos++;
    for (const t of T.slice(0, 5)) if (R() < p.escribe) { t.c.aviso = hoy + 9 * 36e5; t.c.avisos = (t.c.avisos || 0) + 1; msj ??= d; s += 20 * lento; }
    if (!dom && R() < p.cierra) { K.cerrar(db, hoy + 9.5 * 36e5); s += 18; }
    if (!dom && K.frase(db, hoy + 9.5 * 36e5)[0] !== 'frTodo') gusto++; // al cerrar hay algo bueno que contar
    if (s) uso++; seg += s;
  }
  return { gusto, ap: (INICIO * 1.4 + 8) * lento, msj, vuelve, motivos, min: seg / 30 / 60, uso, racha: db.mejorRacha || 0, recup };
});
const c = f => out.filter(f).length;
console.log(JSON.stringify({ aja1_seg: +med(out.map(o => o.ap)).toFixed(0), aja2_dia_mediano: med(out.map(o => o.msj ?? 99)), aja2_primer_dia: c(o => o.msj === 0) + '/32', aja2_primera_semana: c(o => o.msj !== null && o.msj < 7) + '/32', aja3_pago_tras_mensaje_dia: med(out.map(o => o.vuelve ?? 99)), dias_con_motivo_de_cobro: med(out.map(o => o.motivos)), dias_con_buena_noticia: med(out.map(o => o.gusto)), dias_de_uso_de_30: med(out.map(o => o.uso)), minutos_por_dia: +med(out.map(o => o.min)).toFixed(1), mejor_racha: med(out.map(o => o.racha)) }));
