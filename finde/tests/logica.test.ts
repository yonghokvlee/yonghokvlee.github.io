import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { elegir, evaluar, km, otroDia, semana, type Contexto } from '../src/elegir.ts';
import { calendario } from '../src/calendario.ts';
import { FIGURAS } from '../src/figuras.ts';
import { racha, retoDe, RETOS } from '../src/retos.ts';
import { preguntaDe, PREGUNTAS } from '../src/trivia.ts';
import { anunciosDe, errores, hoyGuate, leerAgenda, periodoEn, proxima, sinRevisar, sumar, type Evento } from '../src/logica.ts';
const agenda = JSON.parse(readFileSync(new URL('../datos/eventos.json', import.meta.url), 'utf8'));
const evs: Evento[] = agenda.eventos, de = (id: string) => evs.find((e) => e.id === id)!;
const ctx = (p: Partial<Contexto> = {}): Contexto => ({ edad: null, zona: null, siesta: null, gratis: false, lluvia: false, hoy: '2026-12-23', fecha: '2026-12-26', ahora: 600, ...p });
const ids = (c: Contexto) => elegir(evs, c).map((x) => x.evento.id);

test('la fecha es la de Guatemala, no la UTC', () => {
  assert.equal(hoyGuate(Date.parse('2026-12-27T05:59:00Z')), '2026-12-26');
  assert.equal(hoyGuate(Date.parse('2026-12-27T06:00:00Z')), '2026-12-27');
});
test('agenda incluida sin errores ni ids repetidos', () => {
  for (const e of evs) assert.deepEqual(errores(e), [], e.id);
  assert.equal(new Set(evs.map((e) => e.id)).size, evs.length);
});
test('"solo ese día" y "último día" solo cuando es cierto', () => {
  const r = (id: string, fecha: string) => evaluar(de(id), ctx({ fecha }))!.razones;
  assert.ok(r('cayaland-galletas-1227', '2026-12-27').includes('soloHoy'));
  assert.ok(!r('historia-nacimiento-2026', '2026-12-26').includes('soloHoy'));
  assert.ok(!r('historia-nacimiento-2026', '2026-12-27').includes('ultimo') && r('historia-nacimiento-2026', '2026-12-29').includes('ultimo'));
});
test('respeta días de la semana, cierres y fin', () => {
  assert.equal(periodoEn(de('zoo-aurora'), '2026-12-28'), undefined); // lunes
  assert.equal(periodoEn(de('zoo-aurora'), '2027-01-01'), undefined);
  assert.equal(proxima(de('zoo-aurora'), '2026-12-28'), '2026-12-29');
  assert.equal(proxima(de('cayaland-galletas-1227'), '2026-12-28'), null);
});
test('tres planes distintos, sin repetir lugar', () => {
  const r = elegir(evs, ctx()); assert.equal(r.length, 3);
  assert.equal(new Set(r.map((x) => x.evento.lugar.split(',')[0])).size, 3);
});
test('la siesta quita lo que empieza en ese rato, pero no lo que abre todo el día', () => {
  assert.equal(evaluar(de('pla-chocolateria-1226'), ctx({ siesta: '14-16' })), null);
  assert.ok(evaluar(de('museo-ninos-fin-2026'), ctx({ siesta: '13-15' })));
});
test('hoy no ofrece lo que ya empezó o está por cerrar', () => {
  assert.equal(evaluar(de('pla-chocolateria-1226'), ctx({ hoy: '2026-12-26', ahora: 16 * 60 })), null);
  assert.equal(evaluar(de('zoo-aurora'), ctx({ hoy: '2026-12-26', ahora: 15 * 60 + 30 })), null);
  assert.ok(evaluar(de('zoo-aurora'), ctx({ ahora: 15 * 60 + 30 })), 'mañana sí');
});
test('gratis exige precio 0; la edad no oculta lo que no se sabe', () => {
  assert.ok(ids(ctx({ gratis: true })).every((id) => de(id).precio === 0));
  assert.equal(evaluar({ ...de('zoo-aurora'), edad: [6, 12] }, ctx({ edad: 4 })), null);
  assert.ok(evaluar(de('zoo-aurora'), ctx({ edad: 4 })));
});
test('con lluvia no manda al aire libre si hay techo', () => assert.ok(ids(ctx({ lluvia: true })).every((id) => de(id).techo !== false)));
test('la zona acerca los planes', () => {
  assert.equal(km('Zona 1', 'Zona 1'), 0); assert.equal(km('Zona 1', 'Marte'), null);
  assert.ok(evaluar(de('miraflores-museo'), ctx({ zona: 'Zona 11' }))!.puntos > evaluar(de('miraflores-museo'), ctx({ zona: 'Zona 18' }))!.puntos);
});
test('mañana aparece algo distinto, pero lo de un solo día no se castiga', () => {
  const hoy = '2027-01-12', c = ctx({ hoy, fecha: hoy, ahora: 480 }), a = ids(c), b = ids({ ...c, vistos: { '2027-01-11': a } });
  assert.notDeepEqual(b, a); assert.deepEqual(ids({ ...c, vistos: { [hoy]: a } }), a);
  const d = ctx({ hoy: '2026-12-27', fecha: '2026-12-27' }); assert.ok(ids({ ...d, vistos: { '2026-12-26': ['cayaland-galletas-1227'] } }).includes('cayaland-galletas-1227'));
});
test('si el día está flojo propone otro', () => assert.equal(otroDia(evs, ctx({ fecha: '2026-12-25' })), '2026-12-26'));
test('avisa cuando pasó más de una semana sin revisar', () => {
  assert.equal(sinRevisar(evs[0], '2026-12-30'), false);
  assert.equal(sinRevisar(evs[0], '2026-12-31'), true);
});
test('redes sociales solo si lo mandó el organizador; enlaces solo https', () => {
  const con = (url: string, tipo: string) => errores({ ...evs[0], fuente: { nombre: 'x', url, tipo } });
  assert.equal(con('https://www.instagram.com/p/abc/', 'oficial').length, 1);
  assert.equal(con('https://www.instagram.com/p/abc/', 'organizador').length, 0);
  assert.equal(con('javascript:alert(1)', 'oficial').length, 1);
});
test('los anuncios van aparte, con fechas y enlace https, y rotan por día', () => {
  const p = (id: string) => ({ id, negocio: 'Prueba', titulo: evs[0].titulo, texto: evs[0].titulo, url: 'https://ejemplo.com/', desde: '2026-12-01', hasta: '2026-12-31' });
  const a = leerAgenda({ ...agenda, anuncios: [p('a'), p('b'), { ...p('c'), url: 'javascript:alert(1)' }, { ...p('d'), hasta: 'x' }] })!;
  assert.deepEqual(a.anuncios!.map((x) => x.id), ['a', 'b']);
  assert.notEqual(anunciosDe(a, '2026-12-26', 1)[0]!.id, anunciosDe(a, '2026-12-27', 1)[0]!.id);
  assert.deepEqual(anunciosDe(a, '2027-01-01', 2), [undefined, undefined]);
});
test('la app no se queda vacía si pasan meses sin actualizar, y un lugar fijo nunca dice que es el último día', () => {
  for (const f of ['2027-02-02', '2027-03-10', '2027-07-07']) assert.equal(elegir(evs, ctx({ fecha: f, hoy: f, ahora: 540 })).length, 3, f);
  for (const e of evs.filter((x) => x.fijo)) { const f = e.cuando.map((p) => p.hasta).sort().at(-1)!; assert.ok(!evaluar(e, ctx({ fecha: f, hoy: f, ahora: 540 }))?.razones.includes('ultimo')); }
});
test('la edad cambia los planes y a un bebé no le toca un parque de trampolines', () => {
  for (let d = 0; d < 14; d++) { const f = new Date(Date.parse('2026-12-26') + d * 864e5).toISOString().slice(0, 10), v = (edad: number) => elegir(evs, ctx({ fecha: f, hoy: f, ahora: 540, edad, lluvia: d % 2 === 0 })).map((x) => x.evento.id); assert.ok(!v(0).some((id) => id === 'air-square' || id.startsWith('skyzone'))); }
});
test('la semana no repite planes', () => { const s = semana(evs, ctx({ hoy: '2026-12-26', fecha: '2026-12-26' })), v = s.map((x) => x.plan.evento.id); assert.ok(v.length >= 5); assert.equal(new Set(v).size, v.length); });
test('el juego del día cambia cada día, sirve para la edad y tarda en repetirse', () => {
  for (const edad of [null, 0, 1, 2, 3, 5, 8, 10]) {
    const v = Array.from({ length: 8 }, (_, n) => retoDe(sumar('2026-12-26', n), edad));
    assert.equal(new Set(v.map((r) => r.id)).size, 8, `edad ${edad}`);
    if (edad !== null) assert.ok(v.every((r) => edad >= r.edades[0] && edad <= r.edades[1]));
  }
  assert.ok(RETOS.every((r) => [r.titulo, r.como].every((t) => t.es && t.en && t.ko)));
});
test('la racha aguanta un día perdido por semana y no se rompe antes de que termine hoy', () => {
  const d = (n: number) => sumar('2026-12-26', -n);
  assert.equal(racha([], d(0)), 0); assert.equal(racha([d(0)], d(0)), 1); assert.equal(racha([d(1), d(2)], d(0)), 2);
  assert.equal(racha([d(0), d(1), d(3), d(4)], d(0)), 4); assert.equal(racha([d(0), d(3), d(4)], d(0)), 1);
});
test('una descarga dañada no rompe la agenda', () => {
  assert.equal(leerAgenda(null), null);
  assert.equal(leerAgenda({ version: 2 }), null);
  assert.equal(leerAgenda({ ...agenda, eventos: [evs[0], { id: 'malo' }, null] })!.eventos.length, 1);
});
test('la pregunta del día: tres opciones distintas en cada idioma, hay para toda edad y no se repite en cinco días', () => {
  for (const q of PREGUNTAS) for (const i of ['es', 'en', 'ko'] as const) { assert.equal(new Set(q.opciones[i]).size, 3, q.id); assert.ok(q.pregunta[i] && q.luego[i], q.id); }
  for (const edad of [null, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) assert.equal(new Set([0, 1, 2, 3, 4].map((n) => preguntaDe(sumar('2026-12-26', n), edad)?.id)).size, 5, `edad ${edad}`);
});
test('los juegos y las preguntas alcanzan para veinte días sin repetirse, a cualquier edad', () => {
  for (const edad of [null, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) for (const de of [(f: string) => retoDe(f, edad).id, (f: string) => preguntaDe(f, edad)?.id]) assert.equal(new Set(Array.from({ length: 20 }, (_, n) => de(sumar('2026-12-26', n)))).size, 20, `edad ${edad}`);
});
test('todo plan dice en una línea qué van a hacer', () => { for (const e of agenda.eventos) assert.ok(e.gancho?.es && e.gancho.en && e.gancho.ko, e.id); });
test('el enlace del calendario lleva la hora solo si el plan es con cita', () => {
  const e = evs.find((x) => x.puntual && x.cuando[0].de)!, p = e.cuando[0], u = new URL(calendario(e, p, p.desde, 'es'));
  assert.match(u.searchParams.get('dates')!, new RegExp(`^${p.desde.replaceAll('-', '')}T${p.de!.replace(':', '')}00/`)); assert.equal(u.searchParams.get('ctz'), 'America/Guatemala');
  const abierto = evs.find((x) => !x.puntual)!; assert.match(new URL(calendario(abierto, abierto.cuando[0], '2026-12-31', 'es')).searchParams.get('dates')!, /^20261231\/20270101$/);
});
test('cada evento trae un dibujo que existe', () => { for (const e of evs) assert.ok(e.figura && e.figura in FIGURAS, e.id); });
