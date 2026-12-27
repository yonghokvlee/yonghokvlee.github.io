import test from 'node:test'; import assert from 'node:assert/strict';
import * as C from '../www/js/cuentas.js';
const S0 = () => C.nuevo('es', 'GTQ'), dia = (S, f, x = {}, o) => C.apuntar(S, { f, ent: 300, ech: 0, dura: 1, min: 480, km: 100, otro: 0, fin: 18, ...x }, { ahora: C.aFecha(f).getTime(), ...o });
test('suma varias apps', () => { assert.equal(C.sumar('85+60.5+25'), 170.5); assert.equal(C.sumar('85+'), 85); assert.equal(C.sumar(''), 0); });
test('la gasolina se reparte solo entre días de trabajo y no se pierde ni se duplica', () => {
  const S = S0(); dia(S, '2026-12-01', { ech: 90, dura: 3 }); dia(S, '2026-12-02'); dia(S, '2026-12-05');
  assert.deepEqual(C.gasolina(S), [30, 30, 30]); dia(S, '2026-12-06'); assert.deepEqual(C.gasolina(S), [30, 30, 30, 0], 'un día nuevo no cambia los de antes');
});
test('neto = entró menos todo lo gastado', () => { const S = S0(); S.fijo = 780; dia(S, '2026-12-01', { ech: 40, otro: 25 }); const d = C.todos(S)[0]; assert.ok(Math.abs(d.neto - (300 - 40 - 25 - 30 - C.porKm(S) * 100)) <= .5); assert.equal(d.neto, Math.round(d.neto)); });
test('cambiar precios no mueve los días cerrados', () => { const S = S0(); dia(S, '2026-12-01'); const a = C.todos(S)[0].neto; S.piezas[0].costo = 900; S.fijo = 999; dia(S, '2026-12-02'); assert.equal(C.todos(S)[0].neto, a); assert.ok(C.todos(S)[1].neto < a); });
test('sumar otra salida junta; corregir reemplaza', () => { const S = S0(); dia(S, '2026-12-01'); dia(S, '2026-12-01', { ent: 80, min: 120, km: 20 }, { sumar: true }); assert.equal(S.dias.length, 1); assert.equal(S.dias[0].ent, 380); assert.equal(S.dias[0].km, 120); dia(S, '2026-12-01', { ent: 50 }); assert.equal(S.dias[0].ent, 50); });
test('días fuera de orden quedan ordenados', () => { const S = S0(); dia(S, '2026-12-03'); dia(S, '2026-12-01'); assert.deepEqual(S.dias.map(d => d.f), ['2026-12-01', '2026-12-03']); });
test('la pieza avanza, avisa y vuelve a cero', () => { const S = S0(); let f = '2026-11-01'; for (let i = 0; i < 25; i++) { dia(S, f); f = C.mas(f, 1); } const p = S.piezas[0]; assert.equal(C.pieza(S, p).dias, 0); assert.equal(Math.round(C.pieza(S, p).apartado), 90); C.cambiar(S, 'aceite', 95, f, C.aFecha(f).getTime()); assert.equal(C.pieza(S, p).km, 0); assert.equal(S.cambios[0].costo, 95); });
test('la semana va de lunes a domingo, también en año nuevo', () => { assert.equal(C.lunes('2027-01-03'), '2026-12-28'); assert.equal(C.lunes('2026-12-28'), '2026-12-28'); });
test('la cuota se reparte según los días que de verdad trabaja', () => { const S = S0(); assert.equal(C.diasPorMes(S, '2026-12-01'), 26); let f = '2026-11-02'; for (let i = 0; i < 28; i++) { if (i % 7 < 3) dia(S, f); f = C.mas(f, 1); } const n = C.diasPorMes(S, C.mas(f, -1)); assert.ok(n > 11 && n < 15, n); });
test('una copia dañada no entra y una buena vuelve igual', () => {
  const S = S0(); dia(S, '2026-12-01', { ech: 50 }); assert.deepEqual(C.leerCopia(JSON.stringify(S)), S);
  for (const m of ['{}', 'x', '{"v":1,"dias":[{}],"piezas":[],"moneda":"GTQ"}', JSON.stringify({ ...S, piezas: [{ id: '<b>', costo: 1, cada: 1, km0: 0, desde: 0 }] }), JSON.stringify({ ...S, moneda: 'ZZZ' })]) assert.throws(() => C.leerCopia(m));
});
test('mejor día solo con historia suficiente', () => { const S = S0(); dia(S, '2026-12-01'); assert.equal(C.mejorDia(S), null); let f = '2026-11-02'; for (let i = 0; i < 29; i++) { const w = C.aFecha(f).getDay(); dia(S, f, { ent: w === 5 ? 500 : 300 }); f = C.mas(f, 1); } assert.equal(C.mejorDia(S).mejor.dia, 5); });
test('la comparación con la semana pasada corta en el mismo día', () => { const S = S0(); for (const [f, e] of [['2026-12-14', 200], ['2026-12-15', 200], ['2026-12-18', 900], ['2026-12-21', 250], ['2026-12-22', 250]]) dia(S, f, { ent: e }); assert.equal(Math.round(C.contraPasada(S, '2026-12-21', '2026-12-22')), 100); assert.equal(C.contraPasada(S, '2026-12-14', '2026-12-22'), null); });
test('el Excel lleva encabezado y una fila por día en los tres idiomas', async () => {
  globalThis.document ??= { documentElement: {} }; const { poner, t } = await import('../www/js/i18n.js'), S = S0(); dia(S, '2026-12-01', { ech: 40 }); dia(S, '2026-12-02');
  for (const i of ['es', 'en', 'ko']) { poner(i); const L = C.csv(S, t('cab')).replace('\ufeff', '').split('\r\n').map(l => l.split(',')); assert.equal(L.length, 3); assert.ok(L.every(l => l.length === 9), i); assert.equal(L[1][0], '2026-12-01'); assert.equal(L[1][1], '300'); }
});
test('lo que se ganó en dos horarios juntos suma al día, pero no se compara', () => {
  const F = C.repartir({ d: { e: 200, min: 180 }, n: { e: 290, min: 180 } }, 'n', ['t']); assert.equal(F.d.e + F.t.e + F.n.e, 490); assert.ok(F.t.x && F.n.x && !F.d.x);
  const S = S0(); C.apuntar(S, { f: '2026-12-01', fr: F, ech: 0, km: 90 }); assert.equal(S.dias[0].ent, 490); assert.equal(S.dias[0].min, 540); const P = C.porRato(S); assert.deepEqual(P.map(p => p.n), [0, 1, 0, 0]); assert.ok(C.ratos(S, '2026-12-01').every(p => p.k === 'd' || p.hora === undefined));
  C.consejo(S, '2026-12-02'); C.novedadRato(S, '2026-12-01'); C.contraSiempre(S, '2026-12-01'); assert.equal(C.rescatar([JSON.stringify(S)]).S.dias[0].fr.n.x, 1);
});
test('lo pagado en la bomba = lo gastado más lo que sigue en el tanque', () => { const S = S0(); for (let i = 0; i < 10; i++) dia(S, C.mas('2026-12-01', i), { ech: i % 3 ? 0 : 60, dura: 4 }); const b = C.bomba(S, '2026-12', '2026-12-99'), g = C.gasolina(S).reduce((a, x) => a + x, 0); assert.equal(b.echo, 240); assert.ok(Math.abs(b.echo - b.queda - g) < 1e-9); });
test('si regresa vacío, el pedido debe pagar los km de vuelta', () => { const S = S0(); for (let i = 0; i < 4; i++) dia(S, C.mas('2026-12-01', i), { ech: 40 }); const a = C.minimo(S), n = a(5), k = a.base; S.vacio = true; const v = C.minimo(S)(5); assert.equal(v.min, n.min + 15); assert.ok(Math.abs(v.q - n.q - (k.hora / 4 + k.km * 5)) <= 1); });

test('volver a guardar un día viejo sin cambiar nada no mueve nada', () => { const S = S0(); S.fijo = 850; for (let i = 1; i < 9; i++) dia(S, `2026-12-0${i}`); const a = JSON.stringify(C.todos(S)), d = S.dias[2]; S.piezas[0].costo = 500; S.fijo = 2000; C.apuntar(S, { ...d }); assert.equal(JSON.stringify(C.todos(S)), a); });
test('los km de una pieza quedan como se escribieron, las veces que sea', () => { const S = S0(); for (let i = 1; i < 9; i++) dia(S, `2026-12-0${i}`); for (const n of [100, 2000, 0, 100, 3000, 800]) { C.ponerKm(S, 'aceite', n); assert.ok(Math.abs(C.pieza(S, S.piezas[0]).km - n) < .01, String(n)); } });
test('quitar un cambio deja la pieza como estaba', () => { const S = S0(); dia(S, '2026-12-01'); C.ponerKm(S, 'aceite', 900); const a = JSON.stringify(S); C.cambiar(S, 'aceite', 120, '2026-12-02'); C.quitarCambio(S, 'aceite'); assert.equal(JSON.stringify(S), a); });
test('lo juntado para la moto suma lo mismo que los días', () => { for (const m of ['GTQ', 'USD', 'KRW', 'PEN']) { const S = C.nuevo('es', m); for (let i = 1; i < 9; i++) { dia(S, `2026-12-0${i}`, { km: 60 + i * 7 }); const j = C.juntado(S); assert.ok(Math.abs(j.total - S.dias.reduce((a, d) => a + d.moto, 0)) < 1e-6, m); assert.ok(Math.abs(Object.values(j.de).reduce((a, x) => a + x, 0) - j.total) < 1e-6 && Object.values(j.de).every(x => x >= 0)); } } });
test('echar antes de que se acabe no carga todo lo que quedaba en un solo día', () => { const S = S0(); dia(S, '2026-12-01', { ech: 90, dura: 3 }); dia(S, '2026-12-02', { ech: 40, dura: 1 }); dia(S, '2026-12-03'); assert.deepEqual(C.gasolina(S), [30, 40, 30]); dia(S, '2026-12-02', { ech: 40, dura: 2 }); assert.deepEqual(C.gasolina(S), [30, 50, 50]); });
test('borrar un día no cambia la gasolina que otro día dijo que era solo suya', () => { const S = S0(); dia(S, '2026-12-01', { ech: 100, dura: 3 }); dia(S, '2026-12-02'); dia(S, '2026-12-03', { ech: 35, dura: 1 }); const a = C.gasolina(S)[2]; S.dias.splice(1, 1); assert.ok(Math.abs(C.gasolina(S)[1] - a) <= 1); });
test('la gasolina repartida en quetzales enteros suma lo que pagó', () => { const S = S0(); dia(S, '2026-12-01', { ech: 35, dura: 2 }); dia(S, '2026-12-02'); assert.deepEqual(C.gasolina(S), [18, 17]); });
test('cambiar una pieza no mueve lo juntado en las demás, y quitar el cambio lo devuelve', () => { const S = S0(); for (let i = 1; i < 29; i++) dia(S, `2026-11-${String(i).padStart(2, '0')}`, { km: 60 + i * 3 }); const a = C.juntado(S), v = JSON.stringify(S); C.cambiar(S, 'aceite', 95, '2026-11-28', 1e15); const b = C.juntado(S); const queda = Math.max(0, a.de.aceite - 95); assert.equal(b.total, a.total - a.de.aceite + queda); for (const k in a.de) assert.equal(b.de[k], k === 'aceite' ? queda : a.de[k]); C.quitarCambio(S, 'aceite'); assert.equal(JSON.stringify(S), v); });
test('los km de un día anterior al cambio, apuntado después, no gastan la pieza nueva', () => { const S = S0(); dia(S, '2026-12-05'); const h = C.aFecha('2026-12-05').getTime(); C.cambiar(S, 'aceite', 90, '2026-12-05', h + 1); dia(S, '2026-12-03', {}, { ahora: h + 2 }); dia(S, '2026-12-06', { km: 70 }); assert.equal(C.pieza(S, S.piezas[0]).km, 70); });
test('cambiar el precio de una pieza no mueve lo juntado antes', () => { const S = S0(); for (let i = 1; i < 9; i++) dia(S, `2026-12-0${i}`); const suma = () => S.dias.reduce((a, d) => a + d.moto, 0), a = C.juntado(S); C.precioPieza(S, 'aceite', 'costo', 400, '2026-12-09'); assert.equal(C.juntado(S).total, a.total); dia(S, '2026-12-09'); C.precioPieza(S, 'frenos', 'cada', 3000, '2026-12-09'); assert.equal(C.juntado(S).total, suma()); });
test('junto al total, la hora es el total entre las horas; para comparar horarios va sin la cuota', () => {
  const S = S0(); S.fijo = 780; dia(S, '2026-12-01'); const d = C.todos(S)[0], w = C.juntar(C.todos(S)); assert.ok(Math.abs(d.real - d.neto / (d.min / 60)) < .01); assert.ok(Math.abs(w.real - d.real) < .01); assert.ok(d.hora > d.real);
});
test('una cuota corregida dos veces se puede pasar a los días viejos, con los días que de verdad trabaja', () => {
  const S = S0(); S.fijo = 5200; for (const f of ['2026-12-01', '2026-12-02', '2026-12-03']) dia(S, f); S.fijo = 900; S.fijo = 520; assert.equal(C.conCuota(S).length, 3); C.pasarCuota(S); assert.deepEqual(S.dias.map(d => d.fijo), [20, 20, 20]); assert.equal(C.conCuota(S).length, 0);
  S.diasMes = 10; C.pasarCuota(S); assert.deepEqual(S.dias.map(d => d.fijo), [52, 52, 52]);
});
test('borrar un día ya contado no deja kilómetros negativos, y quitar un cambio respeta el precio corregido', () => {
  const S = S0(); dia(S, '2026-12-01'); C.ponerKm(S, 'aceite', 0); S.dias = []; assert.equal(C.pieza(S, S.piezas.find(p => p.id === 'aceite')).km, 0);
  dia(S, '2026-12-02'); C.cambiar(S, 'aceite', 95, '2026-12-02'); C.precioPieza(S, 'aceite', 'costo', 100, '2026-12-02'); C.quitarCambio(S, 'aceite'); assert.equal(S.piezas.find(p => p.id === 'aceite').costo, 100);
});
test('todo lo que la persona pone sigue ahí al volver a abrir', () => {
  const S = S0(); dia(S, '2026-12-01'); Object.assign(S, { fijo: 600, diasMes: 15, otra: 40, otraMes: 8320, meta: 900 }); const r = C.leerCopia(JSON.stringify(S)); for (const k of ['fijo', 'diasMes', 'otra', 'otraMes', 'meta']) assert.equal(r[k], S[k], k); assert.equal(C.diasCuota(r, '2026-12-01'), 15);
});
test('la gasolina de varios días no le baja nada a un día que ya tenía la suya', () => { const S = S0(); dia(S, '2026-12-06', { ech: 25, dura: 1 }); const a = C.gasolina(S)[0]; dia(S, '2026-12-05', { ech: 20, dura: 2 }); assert.deepEqual(C.gasolina(S), [10, a]); dia(S, '2026-12-07'); assert.deepEqual(C.gasolina(S), [10, 25, 10]); });
test('lo que quedó de gasolina no se queda en el tanque para siempre', () => { const S = S0(); dia(S, '2026-12-01', { ech: 40, dura: 2 }); dia(S, '2026-12-10', { ech: 20, dura: 1 }); dia(S, '2026-12-20', { ech: 20, dura: 1 }); assert.deepEqual(C.gasolina(S), [20, 20, 40]); });
test('agregar un horario al plan dura lo que ese horario suele durar', () => { const S = S0(); for (const [f, n] of [['2026-12-07', 4], ['2026-12-08', 4], ['2026-12-09', 4]]) C.apuntar(S, { f, fr: { d: { e: 100, min: 120 }, n: { e: 200, min: n * 60 } }, ech: 0, km: 50 }); const u = C.planUsual(S), E = C.espera(S), h = s => C.sumaPlan(S, E, s).horas; const w = u[0][0] === '1' ? '4' : '1'; assert.equal(Math.round(h([...u, w + '|3']) - h(u)), 4); assert.equal(Math.round(h([...u, w + '|1']) - h(u)), 2); });
test('los redondeos no cambian lo que la persona escribió', () => { const v = C.lineas({ ent: 200.5, neto: 99, gas: 90, moto: 11, fijo: 0, otro: 0 }); assert.equal(v.gas, 90); });
test('cambiar cada cuántos km se cambia una pieza no hace suyo el precio de ejemplo', () => { const S = S0(); dia(S, '2026-12-01'); C.precioPieza(S, 'cadena', 'cada', 8000, '2026-12-01'); assert.equal(S.piezas.find(p => p.id === 'cadena').propio, false); C.precioPieza(S, 'cadena', 'costo', 250, '2026-12-01'); assert.equal(S.piezas.find(p => p.id === 'cadena').propio, true); });
test('la gasolina de hace seis semanas no se cobra en días que no tienen que ver', () => { const S = S0(); dia(S, '2026-11-15', { ech: 210, dura: 7 }); dia(S, '2026-12-26'); dia(S, '2026-12-27'); assert.deepEqual(C.gasolina(S), [30, 0, 0]); });
test('los gastos de un día salen con los centavos que se escribieron', () => { assert.deepEqual(C.exactas({ gas: 35, moto: 11, fijo: 0, otro: 22.5 }), { gas: 35, moto: 11, otro: 22.5 }); });
test('pago por día: se resta igual cada día y no deja cuota de mes; un día sin salir se guarda y se quita al apuntarlo', () => {
  const S = S0(); S.fijoD = 50; dia(S, '2026-12-01'); dia(S, '2026-12-02'); assert.deepEqual(S.dias.map(d => [d.fijo, d.cuota]), [[50, undefined], [50, undefined]]); assert.equal(C.totalMes(S, '2026-12').falta, 0);
  S.libres['2026-12-03'] = 1; assert.deepEqual(C.leerCopia(JSON.stringify(S)).libres, { '2026-12-03': 1 }); assert.deepEqual(C.leerCopia(JSON.stringify({ ...S, libres: null })).libres, {}); dia(S, '2026-12-03'); assert.deepEqual(S.libres, {});
});
test('al borrar un día, la cuota se vuelve a repartir y no se pasa del mes', () => {
  const S = S0(); S.fijo = 100; S.diasMes = 3; for (const f of ['01', '02', '03', '04']) dia(S, `2026-12-${f}`); assert.deepEqual(S.dias.map(d => d.fijo), [33, 33, 33, 1]);
  S.dias = S.dias.filter(d => d.f !== '2026-12-02'); C.ajustarCuota(S, '2026-12'); assert.deepEqual(S.dias.map(d => d.fijo), [33, 33, 33]);
});
test('el redondeo cae en lo que tenía centavos, no en el desgaste', () => assert.deepEqual(C.lineas({ ent: 401.75, neto: 307, gas: 55.75, moto: 17, fijo: 0, otro: 22.5 }), { gas: 56, moto: 17, otro: 22 }));
test('si la pieza costó menos de lo juntado, lo que sobró sigue guardado; si costó más, no baja de cero', () => {
  for (const [costo, queda] of [[10, 1], [100000, 0]]) { const S = S0(); for (let i = 1; i < 20; i++) dia(S, `2026-11-${String(i).padStart(2, '0')}`); const a = C.juntado(S); C.cambiar(S, 'aceite', costo, '2026-11-19', 1e15); const b = C.juntado(S); assert.equal(b.de.aceite, queda ? a.de.aceite - costo : 0); assert.equal(b.total, a.total - Math.min(costo, a.de.aceite)); }
});
test('la gasolina con centavos se reparte pareja, sin perder ni un centavo', () => {
  const S = S0(); dia(S, '2026-12-01', { ech: 45.25, dura: 2 }); dia(S, '2026-12-02', { ech: 0 }); const g = C.gasolina(S); assert.ok(Math.abs(g[0] - g[1]) < .02); assert.ok(Math.abs(g[0] + g[1] - 45.25) < .001);
});
