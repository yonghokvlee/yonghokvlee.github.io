import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { anual, buscar, dias, frescura, leerDatos, noticia, raro, semana, veredicto, type Datos } from '../src/logica.ts';

const real: Datos = JSON.parse(readFileSync(new URL('../datos/precios.json', import.meta.url), 'utf8'));
const copia = (): any => structuredClone(real);
const capital = { dep: 'Guatemala', mun: 'Guatemala' };
/** Datos de una sola fecha: la referencia de la capital es Q28.00 y el promedio Q28.50. */
const fijo = (): Datos => {
  const d = copia();
  d.capital = { '2026-01-05': [29, 27, 35], '2026-01-12': [28.5, 26.5, 34] };
  const dep = { a: [28.5, 26.5, 34], c: [29.5, 27.5, 35] };
  d.departamentos = { '2026-01-12': Object.fromEntries(Object.keys(d.referencia.municipios).map((k) => [k, dep])) };
  d.referencia.fecha = '2026-01-12';
  d.referencia.municipios.Guatemala[0] = ['Guatemala', 28, 26, 33.5];
  return d;
};

test('los datos publicados son válidos', () => assert.ok(leerDatos(real)));
test('una descarga rota se rechaza', () => {
  for (const romper of [(d: any) => delete d.referencia.municipios.Petén, (d: any) => { d.capital['2026-12-21'] = [28, null, 33]; }, (d: any) => { d.version = 2; }, (d: any) => { Object.values<any>(d.departamentos)[0].Izabal.a[0] = 2.8; }]) { const d = copia(); romper(d); assert.equal(leerDatos(d), null); }
  assert.equal(leerDatos(null), null); assert.equal(leerDatos('<html>'), null);
});
test('los cuatro niveles', () => {
  const n = (p: number, s: 'a' | 'c' = 'a') => veredicto(fijo(), capital, 0, s, p).nivel;
  assert.deepEqual([n(27.5), n(28.1), n(28.7), n(29.5), n(29.51)], ['bueno', 'bueno', 'normal', 'algo', 'caro']);
  assert.equal(n(29, 'c'), 'bueno');
});
test('una referencia atrasada se pone al día con la capital y se marca como estimada', () => {
  const d = fijo(); assert.equal(veredicto(d, capital, 2, 'a', 33).estimado, false);
  d.capital['2026-01-19'] = [28.5, 26.5, 32.6];
  const v = veredicto(d, capital, 2, 'a', 33);
  assert.equal(v.estimado, true); assert.equal(v.justo, 32.1); assert.equal(v.promedio, 32.6);
});
test('cambio semanal; menos de cinco centavos cuenta como igual', () => {
  const d = fijo(); assert.equal(semana(d, 'Guatemala', 0).cambio, -0.5);
  d.capital['2026-01-19'] = [28.46, 26.5, 34]; assert.equal(semana(d, 'Guatemala', 0).cambio, 0);
  assert.equal(semana(d, 'Petén', 0).cambio, 0); // un solo informe: no inventa un cambio
});
test('cambio de un mes y monto del año', () => {
  const d = fijo(); assert.equal(semana(d, 'Guatemala', 0).mes, 0); // sin dato de hace cuatro semanas no dice nada
  d.capital['2025-12-15'] = [30, 27, 35]; assert.equal(semana(d, 'Guatemala', 0).mes, -1.5);
  assert.equal(anual(-13.32), 'Q690'); assert.equal(anual(50), 'Q2,600');
});
test('servicio completo sin promedio publicado', () => {
  const d = fijo(); d.departamentos['2026-01-12'].Guatemala.c = [null, null, null];
  assert.equal(veredicto(d, capital, 0, 'c', 29).promedio, 29.5);
});
test('precio mal marcado', () => { const v = veredicto(fijo(), capital, 0, 'a', 82.4); assert.ok(raro(v, 82.4)); assert.ok(!raro(v, 34)); });
test('búsqueda sin tildes, por apodo y por departamento', () => {
  const p = (s: string) => buscar(real, s)[0]?.mun;
  assert.equal(p('mixc'), 'Mixco'); assert.equal(p('xela'), 'Quetzaltenango'); assert.equal(p('Puerto San Jose'), 'San José'); assert.equal(p('huehue'), 'Huehuetenango');
  assert.ok(buscar(real, 'peten').length >= 14); assert.equal(buscar(real, 'zzz').length, 0); assert.ok(buscar(real, '').length >= 330);
});
test('los días se cuentan con la hora de Guatemala', () => assert.equal(dias('2026-12-21', Date.parse('2026-12-23T03:00:00Z')), 1));

test('la cifra del tanque: la semana si se nota; si no, el mes', () => {
  const w = (cambio: number, mes: number) => ({ precio: 28, cambio, mes, fecha: '2026-12-21' });
  assert.deepEqual(noticia(w(1, 3), 12), { de: 'semana', monto: 12 });
  assert.deepEqual(noticia(w(1, 3), 3), { de: 'mes', monto: 9 });
  assert.deepEqual(noticia(w(0.1, -2), 12), { de: 'mes', monto: -24 });
  assert.deepEqual(noticia(w(0.2, 0.1), 3).de, 'semana');
  assert.deepEqual(noticia(w(0, 0), 12), { de: 'nada', monto: 0 });
});

test('cuando cambia el impuesto no responde hasta tener el primer precio nuevo', () => {
  const d = fijo(); d.cambia = '2026-01-15'; const en = (f: string) => frescura(d, Date.parse(`${f}T12:00:00-06:00`));
  assert.deepEqual([en('2026-01-14').estado, en('2026-01-15').estado], ['nuevo', 'viejo']);
  d.capital['2026-01-19'] = [36, 34, 42]; assert.deepEqual(en('2026-01-20'), { estado: 'nuevo', dias: 1, ley: false });
});
