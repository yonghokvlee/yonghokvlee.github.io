import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { otroMes, atiendenIgual, avisoDe, buscar, cabeceraCerca, convienen, dias, estaciones, frescura, km, leerDatos, mias, noticia, numero, porMes, porRumbo, precioDe, rango, raro, resumen, RUMBOS, semana, serie, suele, usualAl, vecinos, veredicto, type Datos } from '../src/logica.ts';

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
  // El promedio de autoservicio de la capital es el del informe; lo que se mueve con él sí es un estimado
  assert.equal(v.estimado, false); for (const [l, s] of [[capital, 'c'], [{ dep: 'Petén', mun: 'Flores' }, 'a']] as const) assert.equal(veredicto(d, l, 2, s, 33).estimado, true);
  assert.equal(v.justo, 32.1); assert.equal(v.promedio, 32.6);
});
test('cambio semanal; menos de cinco centavos cuenta como igual', () => {
  const d = fijo(); assert.equal(semana(d, 'Guatemala', 0).cambio, -0.5);
  d.capital['2026-01-19'] = [28.46, 26.5, 34]; assert.equal(semana(d, 'Guatemala', 0).cambio, 0);
  assert.equal(semana(d, 'Petén', 0).cambio, 0); // un solo informe: no inventa un cambio
});
test('cambio de un mes', () => {
  const d = fijo(); assert.equal(semana(d, 'Guatemala', 0).mes, 0); // sin dato de hace cuatro semanas no dice nada
  d.capital['2025-12-15'] = [30, 27, 35]; assert.equal(semana(d, 'Guatemala', 0).mes, -1.5);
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
  const w = (cambio: number, mes: number) => ({ precio: 28, cambio, mes, fecha: '2026-12-21', est: false });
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

test('los huecos de un departamento se llenan con la capital más su diferencia', () => {
  const d = fijo(); for (const k of Object.keys(d.departamentos['2026-01-12'])) d.departamentos['2026-01-12'][k] = { a: [k === 'Petén' ? 30 : 28.5, 26.5, 34] };
  d.capital['2026-01-19'] = [27.5, 26, 33];
  assert.deepEqual(serie(d, 'Petén', 0), [{ f: '2026-01-05', v: 30.5, est: true }, { f: '2026-01-12', v: 30, est: false }, { f: '2026-01-19', v: 29, est: true }]);
  assert.equal(semana(d, 'Petén', 0).est, true); assert.equal(semana(d, 'Guatemala', 0).est, false);
});
test('la lista de estaciones rota se quita sin perder los precios', () => {
  assert.equal(leerDatos(real)!.baratas!.a.length, 15);
  const d = copia(); d.baratas.a[0][4] = 'Q28'; const x = leerDatos(d); assert.ok(x); assert.equal(x.baratas, undefined);
});
test('aviso: una vez por informe y solo si el precio se movió', () => {
  const t = { comb: ['Súper', 'Regular', 'Diésel'], avisoT: (c: string, x: string, s: boolean) => `${c} ${s ? '+' : '-'}${x}`, avisoC: (n: number, x: string, s: boolean, l: string, p: string) => `${n} ${x} ${s} ${l} ${p}` };
  const d = fijo(), p = { ...capital, comb: 0 as const, tanque: 10 };
  assert.deepEqual(avisoDe(d, p, '2026-01-05', t), { fecha: '2026-01-12', titulo: 'Súper -Q0.50', cuerpo: '10 Q5.00 false Guatemala Q28.50' });
  assert.equal(avisoDe(d, p, '2026-01-12', t), null);
  d.capital['2026-01-19'] = [28.5, 26, 33]; assert.deepEqual(avisoDe(d, p, '2026-01-12', t), { fecha: '2026-01-19' });
});
test('resumen del mes', () => {
  const c = (f: string, precio: number, gal: number, justo: number) => ({ id: 1, f, comb: 0 as const, mun: 'Mixco', precio, gal, justo });
  assert.deepEqual(resumen([c('2026-12-02', 30, 10, 29), c('2026-12-20', 28, 5, 29), c('2026-11-30', 40, 10, 29)], '2026-12-23'), { n: 2, total: 440, gal: 15, dif: 5, comparadas: 2 });
});
test('lo que suele pasar después de una semana movida', () => {
  const d = fijo(); assert.equal(suele(d, 0)!.va, 'baja'); assert.ok(suele(d, 0)!.de10 >= 6);
  d.capital['2026-01-19'] = [28.6, 26.5, 34]; assert.equal(suele(d, 0), null);
});
test('el límite que se muestra y el veredicto dicen lo mismo', () => {
  for (const dep of Object.keys(real.referencia.municipios)) for (const c of [0, 1, 2] as const) for (const s of ['a', 'c'] as const) {
    const l = { dep, mun: real.referencia.municipios[dep][0][0] }, { limite, caro } = veredicto(real, l, c, s, 30), n = (p: number) => veredicto(real, l, c, s, Math.round(p * 100) / 100).nivel;
    assert.ok(['bueno', 'normal'].includes(n(limite))); assert.equal(n(limite + 0.01), 'algo'); assert.equal(n(caro), 'algo'); assert.equal(n(caro + 0.01), 'caro');
  }
});
test('estaciones: en orden, por rumbo y nunca con lista vieja', () => {
  const ya = Date.parse('2026-12-25T18:00:00Z');
  for (const c of [0, 1, 2] as const) for (const s of ['a', 'c'] as const) {
    const l = estaciones(real, c, s, ya), v = l.map((e) => precioDe(e, c)); assert.deepEqual(v, [...v].sort((a, b) => a - b)); assert.ok(l.every((e) => (RUMBOS as readonly string[]).includes(e[7])));
    assert.equal(Math.min(...porRumbo(l, c).map((x) => x.v)), v[0]); assert.equal(porRumbo(l, c).reduce((a, x) => a + x.n, 0), l.length);
  }
  assert.equal(estaciones(real, 0, 'a', ya + 20 * 864e5).length, 0); assert.equal(atiendenIgual(real, capital, 0, ya).length, 12);
});
test('con la ubicación, el ahorro descuenta el viaje de ida y vuelta', () => {
  const l = estaciones(real, 0, 'c', Date.parse('2026-12-25T18:00:00Z')), yo = { lon: l[0][8]!, lat: l[0][9]! }; assert.equal(km(yo, l[0]), 0.1);
  const cerca = convienen(l, 0, yo, 29.53, 12, 38, 3).orden; assert.ok(cerca[0].neto! > 13 && cerca[0].neto! < 13.68); assert.ok(cerca.every((x, i) => !i || cerca[i - 1].neto! >= x.neto!));
  assert.ok(convienen(l, 0, { lon: -91.52, lat: 14.84 }, 29.53, 12, 38, 3).orden.every((x) => x.neto! < 0)); assert.deepEqual(cabeceraCerca({ lon: -91.52, lat: 14.84 }), { dep: 'Quetzaltenango', mun: 'Quetzaltenango' });
  const a = convienen(estaciones(real, 0, 'a', Date.parse('2026-12-25T18:00:00Z')), 0, yo, 28.49, 12, 38, 3); assert.equal(a.vale, false); assert.ok(a.orden.every((x, i) => !i || a.orden[i - 1].km! <= x.km!)); // en autoservicio, por cercanía
  const sin = structuredClone(l[0]); sin[8] = null; assert.equal(convienen([sin, l[1]], 0, yo, 29.53, 12, 38, 3).orden[1].km, null);
});
test('rango de un departamento', () => {
  const r = rango(real, 'Izabal', 0, 'a')!; assert.ok(r.min < r.medio && r.medio < r.max);
  const d = copia(), f = Object.keys(d.departamentos).sort().at(-1)!; d.departamentos[f].Izabal.ra = 'x'; assert.equal(rango(d, 'Izabal', 0, 'a'), null); delete d.departamentos[f].Izabal.ra; assert.equal(rango(d, 'Izabal', 0, 'a'), null);
});
test('gasto de los últimos seis meses, también al cruzar el año', () => {
  const c = (f: string) => ({ id: 1, f, comb: 0 as const, mun: 'Mixco', precio: 30, gal: 10, justo: 29 });
  assert.deepEqual(porMes([c('2026-12-02'), c('2027-01-20'), c('2027-01-21')], '2027-01-23').map((x) => [x.mes, x.total]), [[8, 0], [9, 0], [10, 0], [11, 0], [12, 300], [1, 600]]);
});

test('las gasolineras de la persona se ordenan de la más barata a la más cara', () => {
  const x = (id: number, est: string | undefined, precio: number, justo: number, mas = {}) => ({ id, f: '2026-12-01', comb: 0 as const, mun: 'Escuintla', gal: 0, est, precio, justo, serv: 'a' as const, ...mas });
  const l = mias(real, 'Escuintla', [x(1, 'Shell, parque', 30, 29), x(2, 'Puma, costa', 31, 32), x(3, 'shell, Parque', 28, 28.5), x(4, undefined, 20, 28), x(5, 'Uno', 20, 28, { serv: 'c' }), x(6, 'Uno', 20, 28, { comb: 1 })], 0, 'a');
  assert.deepEqual(l.map((y) => [y.est, y.dif]), [['shell, Parque', -0.5], ['Puma, costa', -1]]);
  // Lo anotado en otro departamento no aparece aquí
  assert.equal(mias(real, 'Sololá', [x(1, 'Shell', 30, 29)], 0, 'a').length, 0);
  // Un precio visto sin echar no cuenta como gasto
  assert.deepEqual([resumen([x(1, 'Uno', 30, 29)], '2026-12-02').n, resumen([x(1, 'Uno', 30, 29, { gal: 10 })], '2026-12-02').total], [0, 300]);
});
test('la misma fecha un mes antes o después', () => { assert.deepEqual([otroMes('2026-12-27', -1), otroMes('2026-11-27', 1), otroMes('2026-03-31', -1), otroMes('2026-01-15', -1), otroMes('2026-12-31', 1)], ['2026-11-27', '2026-12-27', '2026-02-28', '2025-12-15', '2027-01-31']); });
test('un informe vencido deja de dar límite', () => {
  const u = Object.keys(real.capital).sort().at(-1)!, en = (n: number) => frescura({ ...real, cambia: undefined }, Date.parse(u + 'T18:00:00Z') + n * 864e5).estado;
  assert.deepEqual([0, 6, 7, 9, 10, 20].map(en), ['nuevo', 'nuevo', 'espera', 'espera', 'viejo', 'viejo']);
  assert.equal(estaciones(real, 0, 'a', Date.parse(real.baratas!.fecha + 'T18:00:00Z') + 10 * 864e5).length, 0);
});

test('vecinos: solo diferencias que se notan, con el informe reciente y en los dos sentidos', () => {
  const dia = (f: string) => Date.parse(`${f}T12:00:00-06:00`), v = vecinos(real, 'San Marcos', 0, 'a', dia('2026-12-23'));
  assert.equal(v.fecha, Object.keys(real.capital).sort().at(-1)); assert.deepEqual([v.lista[0].dep, v.lista[0].enLista, v.lista[1].dep], ['Guatemala', true, 'Retalhuleu']); assert.ok(v.lista.every((x) => Math.abs(x.dif) >= 0.3));
  assert.equal(vecinos(real, 'Retalhuleu', 0, 'a', dia('2026-12-23')).lista.at(-1)!.dif, -v.lista[1].dif);
  assert.equal(vecinos(real, 'San Marcos', 0, 'a', dia('2026-12-31')).lista.length, 0);
});
test('un monto se entiende con coma, con punto y con miles', () => {
  for (const [x, y] of [['45.50', 45.5], ['45,50', 45.5], ['45,5', 45.5], ['1,000', 1000], ['1.000', 1000], ['1,234.50', 1234.5], ['1.234,50', 1234.5], ['1,234,567', 1234567], ['0,125', 0.125], ['0.125', 0.125], ['.5', 0.5], ['40,', 40], ['', 0], ['1,520000', 0], [',', 0], ['Q 28.50', 28.5]] as const) assert.equal(numero(x), y, x);
});
test('la búsqueda perdona una letra, los espacios y las letras dobles', () => {
  for (const [x, y] of [['puerto barios', 'Puerto Barrios'], ['villanueva', 'Villa Nueva'], ['livinston', 'Livingston'], ['huehuetenago', 'Huehuetenango'], ['chimaltenago', 'Chimaltenango']]) assert.equal(buscar(real, x)[0]?.mun, y, x);
  assert.equal(buscar(real, 'zzzz').length, 0);
});
test('al cambiar el día de una nota, lo usual es el de ese día', () => {
  const x = { id: 1, f: '2026-12-23', comb: 0 as const, mun: 'Guatemala', precio: 29.88, gal: 0, justo: 28.49 }, r = usualAl(real, x, '2026-11-21');
  assert.ok(r > 30.5 && r < 32.5, String(r)); assert.equal(usualAl(real, { ...x, f: '2026-11-21', justo: r }, '2026-12-23'), 28.49); assert.equal(usualAl(real, { ...x, justo: 0 }, '2026-11-21'), 0);
});
test('la capital aparece con cualquiera de los nombres que muestra la app', () => {
  for (const n of ['Ciudad de Guatemala', 'Guatemala City', 'guatemala', 'capital', '과테말라', '과테말라시티', '과테말라 시티', '수도']) assert.deepEqual(buscar(real, n)[0], { dep: 'Guatemala', mun: 'Guatemala' }, n);
});
test('al buscar un departamento salen primero sus municipios', () => { assert.equal(buscar(real, 'sacatepequez')[0].dep, 'Sacatepéquez'); assert.equal(buscar(real, 'san marcos')[0].mun, 'San Marcos'); });
