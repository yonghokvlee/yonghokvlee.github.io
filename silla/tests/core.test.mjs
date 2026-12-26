import test from 'node:test'; import assert from 'node:assert/strict';
import * as C from '../www/js/core.js';
const base = () => { const s = C.nuevo(); s.srv = [{ id: 'g', n: 'Gel', dur: 60, q: 150, vuelve: 21, col: 0 }, { id: 'p', n: 'Pedi', dur: 45, q: 100, vuelve: 30, col: 1 }]; return s; };
const pon = (s, n, d, h, dur = 60, x = {}) => { const c = s.cli.find(y => y.n === n) || C.ponCliente(s, n, '5555 1234'); return C.guardaCita(s, { d, h, dur, cli: c.id, srv: ['g'], q: 150, e: '', ...x }); };
const MIE = '2026-12-23', hoy = { d: MIE, h: 600 };

test('los días no se corren con la zona horaria ni con el cambio de año', () => {
  assert.equal(C.mas('2026-12-31', 1), '2027-01-01'); assert.equal(C.diaSem(MIE), 3); assert.equal(C.lunes('2026-12-27'), '2026-12-21'); assert.equal(C.entre('2026-02-28', '2026-03-01'), 1);
});
test('veinte citas en un día se guardan y se ven todas', () => {
  const s = base(); for (let i = 0; i < 20; i++) pon(s, 'C' + i, MIE, 480 + i * 30, 30);
  assert.equal(C.delDia(s, MIE).length, 20); assert.equal(C.carriles(C.delDia(s, MIE)).length, 20);
});
test('los espacios libres respetan horario, citas encimadas y la hora actual', () => {
  const s = base(); pon(s, 'A', MIE, 600, 120); pon(s, 'B', MIE, 660, 30); pon(s, 'C', MIE, 840, 60);
  assert.deepEqual(C.libres(s, MIE), [[540, 600], [720, 840], [900, 1080]]);
  assert.deepEqual(C.libres(s, MIE, { desde: 750 }), [[750, 840], [900, 1080]]);
  assert.deepEqual(C.libres(s, '2026-12-27'), []);
  pon(s, 'D', MIE, 1050, 120); assert.deepEqual(C.libres(s, MIE).at(-1), [900, 1050]);
  pon(s, 'E', MIE, 1200, 30); assert.deepEqual(C.libres(s, MIE).at(-1), [900, 1050]);
});
test('toda hora ofrecida cabe sin chocar', () => {
  const s = base(); let r = 7; const az = n => (r = r * 48271 % 2147483647) % n;
  for (let k = 0; k < 400; k++) {
    s.cit = []; for (let i = 0; i < az(9); i++) pon(s, 'Z' + i, MIE, 480 + az(130) * 5, 15 + az(20) * 10);
    const dur = 15 + az(12) * 15; for (const h of C.inicios(s, MIE, dur, { desde: az(1200) })) { assert.equal(C.choca(s, { d: MIE, h, dur }).length, 0); assert.ok(h >= 540 && h + dur <= 1080); }
    for (const [a, l, n] of C.carriles(C.delDia(s, MIE))) for (const [b, m] of C.carriles(C.delDia(s, MIE))) if (a !== b && l === m) assert.ok(a.h + a.dur <= b.h || b.h + b.dur <= a.h);
  }
});
test('una duración vacía o en cero no cuelga la app', () => { const s = base(); for (const d of ['', 0, '0', NaN, -5]) assert.ok(C.inicios(s, MIE, d).length > 0); });
test('le toca volver: por costumbre, sin cita futura, sin insistir', () => {
  const s = base(); pon(s, 'Karla', C.mas(MIE, -21), 600); assert.equal(C.leToca(s, hoy)[0].c.n, 'Karla');
  const k = s.cli[0]; k.esc = C.mas(MIE, -3); assert.equal(C.leToca(s, hoy).length, 0); delete k.esc;
  pon(s, 'Karla', C.mas(MIE, 2), 600); assert.equal(C.leToca(s, hoy).length, 0);
  const t = base(); for (const n of [-35, -21, -14]) pon(t, 'Ana', C.mas(MIE, n), 600); assert.equal(C.cadaCuanto(t, t.cli[0].id), 14); assert.equal(C.leToca(t, hoy).length, 1);
});
test('la próxima cita cae el mismo día de la semana y no choca', () => {
  const s = base(), c = pon(s, 'Karla', MIE, 600); assert.deepEqual(C.proxima(s, c), { d: C.mas(MIE, 21), h: 600 });
  pon(s, 'Otra', C.mas(MIE, 21), 600); const p = C.proxima(s, c); assert.equal(C.choca(s, { ...p, dur: 60 }).length, 0); assert.equal(p.d, C.mas(MIE, 21));
});
test('mover una cita quita el "ya avisé"', () => { const s = base(), c = pon(s, 'K', MIE, 600, 60, { e: 'ok' }); C.guardaCita(s, { ...c, h: 660 }); assert.equal(s.cit[0].e, ''); assert.equal(s.cit.length, 1); });
test('avisos: antes de cada cita y la noche anterior solo si mañana hay citas', () => {
  const s = base(); pon(s, 'K', C.mas(MIE, 1), 600); const a = C.avisos(s, hoy);
  assert.deepEqual(a.map(x => [x.tipo, x.d, x.h]), [['noche', MIE, 1080], ['cita', C.mas(MIE, 1), 570]]);
  assert.equal(C.avisos(base(), hoy).length, 0);
});
test('WhatsApp: código de país', () => { const s = base(); assert.equal(C.telWa(s, '5555-1234'), '50255551234'); assert.equal(C.telWa(s, '+502 5555 1234'), '50255551234'); assert.equal(C.telWa(s, ''), ''); });
test('la copia del día sigue en el mismo archivo y nunca saca a los días anteriores', () => {
  const d = '2026-12-25', n = 'silla-llena-' + d;
  assert.deepEqual(C.nombresCopia([], d, 480), [`${n}.json`, `${n}-0480.json`]);
  assert.deepEqual(C.nombresCopia([`${n}.json`, `${n}-0480.json`], d, 481), [`${n}-0480.json`, `${n}-0481.json`]);
  assert.equal(C.nombresCopia([`${n}-0480.json`], d, 480)[1], `${n}-0481.json`);
  assert.equal(C.nombresCopia(['silla-llena-2026-12-24-0900.json'], d, 480)[0], `${n}.json`);
  const hay = ['silla-llena-2026-12-23.json', 'silla-llena-2026-12-24.json', `${n}.json`, `${n}-0480.json`, `${n}-0481.json`, 'otra cosa.json'];
  assert.deepEqual(C.copiasViejas(hay, 2), ['silla-llena-2026-12-23.json']); assert.deepEqual(C.copiasViejas(hay, 3), []);
});
test('de un archivo dañado se saca todo lo que quedó entero', () => {
  const s = C.nuevo(); s.cfg.listo = true; s.cfg.negocio = 'Uñas "Lucy"'; s.srv.push({ id: C.id(s), n: 'Gel', dur: 60, col: 0, q: 100, vuelve: 21 });
  for (let i = 0; i < 40; i++) { const c = C.ponCliente(s, `Persona {${i}} \\ "x"`); s.cit.push({ id: C.id(s), d: '2027-01-04', h: 600 + i, dur: 30, cli: c.id, srv: [s.srv[0].id], q: 0, e: '', nota: 'a "b" }' }); }
  s.rev = 9; const t = C.empaca(s, '2027-01-03T10:00:00.000Z'); assert.equal(C.abre(t.slice(0, -40)), null);
  for (let k = 0; k <= 60; k++) { // cortado en cualquier punto
    const r = C.rescata(t.slice(0, Math.floor(t.length * k / 60))); if (k < 6) continue; if (!r) { assert.ok(k < 12, `nada en ${k}`); continue; }
    assert.equal(r.s.cfg.negocio, 'Uñas "Lucy"'); assert.ok(r.s.cli.length + r.s.cit.length >= 80 * (k / 60) * .8 - 14, `${k}: ${r.s.cli.length}+${r.s.cit.length}`); for (const c of r.s.cit) assert.ok(C.cliente(r.s, c.cli)); assert.ok(!r.s.cli.some(c => c.id === C.id(r.s)));
  }
  const m = Math.floor(t.length * .6), r = C.rescata(t.slice(0, m) + '\u0000\u0000###' + t.slice(m + 60)); assert.ok(r.s.cit.length >= 36 && r.s.cli.length >= 38, `${r.s.cit.length} ${r.s.cli.length}`);
  assert.equal(C.rescata(''), null); assert.equal(C.rescata('basura'), null); s.cfg.demo = true; assert.equal(C.rescata(C.empaca(s, '')), null);
});
test('una copia cortada o cambiada no se acepta', () => {
  const s = base(); pon(s, 'Ñandú', MIE, 600); const t = C.empaca(s, 'x'); assert.deepEqual(C.abre(t).s.cit, s.cit);
  for (const n of [0, 5, t.length >> 1, t.length - 1]) assert.equal(C.abre(t.slice(0, n)), null); assert.equal(C.abre(t.replace('150', '151')), null);
});
test('dos personas atienden a la misma hora sin chocar', () => {
  const s = base(); s.eq = [{ id: 'e1', n: 'Mirna' }, { id: 'e2', n: 'Hija' }]; pon(s, 'A', MIE, 540, 540, { eq: 'e1' });
  assert.deepEqual(C.inicios(s, MIE, 60, { eq: 'e1' }), []); assert.equal(C.inicios(s, MIE, 60)[0], 540); assert.equal(C.quienPuede(s, { d: MIE, h: 600, dur: 60 }), 'e2');
  const b = pon(s, 'B', MIE, 600, 60, { eq: 'e2' }); assert.equal(C.choca(s, b).length, 0); assert.equal(C.choca(s, { d: MIE, h: 600, dur: 30, eq: 'e2' }).length, 1);
  C.guardaCita(s, { d: MIE, h: 780, dur: 60, cli: '', srv: [], blk: 1 }); assert.ok(!C.inicios(s, MIE, 60).includes(780)); assert.equal(C.lleno(s, MIE), (1 + 120 / 540) / 2);
  s.eq[1].off = true; assert.equal(C.equipo(s).length, 0);
});
test('almuerzo y días cerrados: no se ofrecen, y una cita encima avisa', () => {
  const s = C.nuevo(), d = '2026-12-23'; s.cfg.comida = [780, 840]; assert.deepEqual(C.libres(s, d), [[540, 780], [840, 1080]]); assert.ok(!C.inicios(s, d, 60).some(h => h > 720 && h < 840));
  assert.equal(C.choca(s, { id: 'q', d, h: 750, dur: 60 }).length, 1); assert.equal(C.choca(s, { id: 'q', d, h: 840, dur: 60 }).length, 0); assert.equal(C.lleno(s, d), 0);
  s.cfg.no = [d]; assert.deepEqual(C.libres(s, d), []); assert.equal(C.lleno(s, d), null); assert.equal(C.diasConLugar(s, { d, h: 0 }, 60)[0][0], '2026-12-24'); assert.equal(C.choca(s, { id: 'q', d, h: 780, dur: 60 }).length, 0);
});

const conGente = () => { const s = C.nuevo(); s.srv = [{ id: 'a', n: 'Gel', dur: 60, q: 150, vuelve: 21 }, { id: 'b', n: 'Mani', dur: 45, q: 75, vuelve: 14 }]; const [k, m] = ['Karla', 'Marta'].map(n => C.ponCliente(s, n)); return { s, k, m, hoy: { d: '2026-12-23', h: 600 } }; };
test('lista de espera: sale primero, respeta el día, y al apuntarla cuenta como espacio lleno', () => {
  const { s, k, m, hoy } = conGente(); C.guardaCita(s, { d: '2026-12-01', h: 600, dur: 60, cli: m.id, srv: ['a'], e: '' });
  C.espera(s, { cli: k.id, srv: ['b'], dur: 45, d: '2026-12-24', t: hoy.d }); C.espera(s, { cli: k.id, srv: ['b'], dur: 45, d: '2026-12-24', t: hoy.d }); assert.equal(s.esp.length, 1);
  assert.deepEqual(C.candidatos(s, hoy, '2026-12-24').map(q => [q.c.n, q.m]), [['Karla', 'espera'], ['Marta', 'toca']]); assert.deepEqual(C.candidatos(s, hoy, '2026-12-26').map(q => q.c.n), ['Marta']);
  s.esp[0].av = hoy.d; assert.equal(C.candidatos(s, hoy, '2026-12-24')[0].c.n, 'Marta'); assert.equal(C.enEspera(s, { d: '2026-12-25' }).length, 0);
  const c = C.guardaCita(s, { d: '2026-12-24', h: 600, dur: 45, cli: k.id, srv: ['b'], q: 75, e: '', hoy: hoy.d }); assert.equal(c.gan, 1); assert.equal(c.hoy, undefined); assert.equal(s.esp.length, 0); assert.equal(C.ganadas(s, '2026-12').length, 1);
  m.esc = '2026-12-20'; assert.equal(C.guardaCita(s, { d: '2026-12-26', h: 600, dur: 60, cli: m.id, srv: ['a'], e: '', hoy: hoy.d }).gan, 1); assert.equal(C.guardaCita(s, { d: '2027-01-26', h: 600, dur: 60, cli: m.id, srv: ['a'], e: '', hoy: hoy.d }).gan, undefined);
});
test('serie: misma hora si se puede, nunca encima de otra ni en día cerrado', () => {
  const { s, k, m } = conGente(), c = { d: '2026-12-23', h: 600, dur: 60, cli: k.id, srv: ['a'] };
  C.guardaCita(s, { d: '2026-12-30', h: 600, dur: 60, cli: m.id, srv: ['a'], e: '' }); s.cfg.no = ['2027-01-06'];
  const l = C.serie(s, c, 1, 4); assert.equal(l.length, 3); assert.deepEqual([l[0].d, l[0].igual], ['2026-12-30', false]); assert.notEqual(l[1].d, '2027-01-06'); assert.deepEqual(l[2], { d: '2027-01-13', h: 600, igual: true });
  for (const q of l) assert.equal(C.choca(s, { ...c, ...q }).length, 0); s.cfg.horas = s.cfg.horas.map(() => null); assert.deepEqual(C.serie(s, c, 1, 3), [null, null]);
});
test('cuánto cabe en un rato y a qué hora empieza', () => {
  const { s } = conGente(); assert.equal(C.cabe(s, 30), 0); assert.equal(C.cabe(s, 60), 150); assert.equal(C.cabe(s, 105), 225); assert.equal(C.cabe(s, 0), 0);
  assert.equal(C.horaEn(610, 720, 60, 700), 660); assert.equal(C.horaEn(610, 660, 60), null);
});

test('la tabla de horas dice qué está libre, cuánto queda y quién ocupa', () => {
  const s = base(); pon(s, 'Ana', MIE, 660, 75); const l = C.tabla(s, { d: MIE, dur: 60 }, hoy), en = h => l.find(q => q.h === h);
  assert.equal(l[0].h, 600); assert.equal(en(600).min, 60); assert.equal(en(630).min, 30); assert.equal(en(660).con.h, 660); assert.equal(en(660).fin, 735); assert.equal(en(690), undefined); assert.equal(en(720), undefined); assert.equal(en(735).min, 345); assert.equal(C.tabla(s, { d: '2026-12-27', dur: 60 }, hoy).length, 0);
  s.eq = [{ id: 'a', n: 'A' }, { id: 'b', n: 'B' }]; s.cit[0].eq = 'a'; assert.equal(C.tabla(s, { d: MIE, dur: 60 }, hoy).find(q => q.h === 660).min, 420); assert.ok(C.tabla(s, { d: MIE, dur: 60, eq: 'a' }, hoy).find(q => q.h === 660).con);
});
test('los ratos para mandar no callan ninguna hora en que se puede empezar', () => {
  const s = base(); pon(s, 'Ana', MIE, 720, 60); pon(s, 'Bea', MIE, 960, 60); assert.deepEqual(C.ratos(s, MIE, 60), [[540, 660], [780, 900], 1020]); assert.deepEqual(C.ratos(s, MIE, 60, 850), [855, 885, 1020]);
});
test('una cita que pasa la medianoche ocupa el día siguiente', () => {
  const s = base(); s.cfg.horas = Array(7).fill([0, 1440]); pon(s, 'Ana', '2026-12-31', 1380, 120); assert.equal(C.choca(s, { d: '2027-01-01', h: 15, dur: 45 }).length, 1); assert.equal(C.libres(s, '2027-01-01')[0][0], 60);
  const z = base(); pon(z, 'Bea', '2027-01-01', 15, 45); assert.equal(C.choca(z, { d: '2026-12-31', h: 1380, dur: 120 }).length, 1);
});
test('esperar dos días distintos son dos esperas, y una cita solo quita la suya', () => {
  const s = base(), c = C.ponCliente(s, 'Sofi'); for (const d of ['2026-12-28', '2026-12-29', '2026-12-29']) C.espera(s, { cli: c.id, srv: [], dur: 60, d }); assert.equal(s.esp.length, 2);
  pon(s, 'Sofi', '2027-02-10', 600, 60, { hoy: MIE }); assert.equal(s.esp.length, 2); pon(s, 'Sofi', '2026-12-29', 600, 60, { hoy: MIE }); assert.deepEqual(s.esp.map(q => q.d), ['2026-12-28']);
});
test('al cambiar de día una cita de quien no llegó, vuelve a estar pendiente', () => { const s = base(), c = pon(s, 'K', MIE, 600, 60, { e: 'falto' }); C.guardaCita(s, { ...c, d: C.mas(MIE, 2) }); assert.equal(s.cit[0].e, ''); });

test('el dinero de un día cerrado no cambia después', () => {
  const s = base(), ayer = C.mas(MIE, -1), man = C.mas(MIE, 7), tot = d => C.cierre(s, d, { d: MIE, h: 1000 }).total, mes = () => C.mes(s, MIE.slice(0, 7), { d: MIE, h: 1000 }).total;
  const boda = pon(s, 'Boda', man, 600, 60, { q: 600 }), a = pon(s, 'Ana', ayer, 600, 60, { q: 150, e: 'vino' }); C.ponAnticipo(boda, 100, ayer); assert.equal(tot(ayer), 250);
  C.ponAnticipo(boda, 150, MIE); assert.deepEqual([tot(ayer), tot(MIE), boda.ant], [250, 50, 150]); assert.equal(mes(), 300); // la cuenta del mes es la suma de los cierres
  C.ponAnticipo(a, 50, MIE); assert.deepEqual([tot(ayer), tot(MIE)], [250, 50]); // lo que faltó apuntar en una cita ya cobrada
  C.ponAnticipo(boda, 120, MIE); assert.deepEqual([tot(ayer), tot(MIE)], [250, 20]);
  C.apartaDep(s, [boda]); s.cit = s.cit.filter(c => c !== boda); assert.deepEqual([tot(ayer), tot(MIE), C.aFavor(s, boda.cli)], [250, 20, 120]);
  const n = { d: man, h: 600, dur: 60, cli: boda.cli, srv: [], q: 600 }; assert.equal(C.usaDep(s, n), 120); C.guardaCita(s, n); assert.deepEqual([tot(ayer), tot(MIE), C.aFavor(s, boda.cli)], [250, 20, 0]);
  n.e = 'vino'; assert.equal(C.cierre(s, man, { d: man, h: 1200 }).total, 480); n.e = 'falto'; assert.deepEqual([tot(ayer), tot(MIE)], [250, 20]);
  C.apartaDep(s, [n]); s.cit = s.cit.filter(c => c !== n); C.devuelveDep(s, n.cli, MIE); assert.deepEqual([tot(ayer), tot(MIE), C.aFavor(s, n.cli)], [250, -100, 0]);
  C.borraCli(s, a.cli, MIE, 'Sin nombre'); assert.equal(tot(ayer), 250); assert.ok(!s.cli.some(c => c.n === 'Ana')); assert.equal(C.buscar(s, '').some(c => c.paso), false);
});
test('un anticipo sin precio cuenta igual al marcar que vino, y corregir la hora no desmarca lo cobrado', () => {
  const s = base(), c = pon(s, 'Ana', MIE, 600, 60, { q: 0 }), t = { d: MIE, h: 1000 }; C.ponAnticipo(c, 50, MIE); assert.equal(C.cierre(s, MIE, t).total, 50); c.e = 'vino'; assert.equal(C.cierre(s, MIE, t).total, 50);
  C.guardaCita(s, { ...c, h: 570 }); assert.equal(s.cit[0].e, 'vino'); C.guardaCita(s, { ...s.cit[0], d: C.mas(MIE, 1) }); assert.equal(s.cit[0].e, '');
});
test('el dinero escrito con comas o puntos', () => { for (const [t, n] of [['45.000', 45000], ['1,500', 1500], ['1.500,50', 1500.5], ['50.5', 50.5], ['Q 75', 75], ['', 0], ['1,234,567', 1234567]]) assert.equal(C.plata(t), n, t); });

test('nadie recibe un servicio que no hace, y si nadie lo hace no se queda sin quien', () => {
  const s = base(); s.eq = [{ id: 'a', n: 'Yo' }, { id: 'b', n: 'Paola', no: ['p'] }]; pon(s, 'A', MIE, 540, 540, { eq: 'a' });
  assert.deepEqual(C.inicios(s, MIE, 45, { srv: ['p'] }), []); assert.ok(C.inicios(s, MIE, 60, { srv: ['g'] }).length); assert.equal(C.quienPuede(s, { d: MIE, h: 600, dur: 45, srv: ['p'] }), ''); assert.equal(C.quienPuede(s, { d: MIE, h: 600, dur: 45, srv: ['g'] }), 'b'); assert.equal(C.hacen(s, ['p', 'g']).length, 1); s.eq[0].no = ['p']; assert.equal(C.hacen(s, ['p']).length, 2);
});
test('Año Nuevo y Navidad no se ofrecen solos', () => { const s = base(), l = C.diasConLugar(s, { d: '2026-12-31', h: 600 }, 60, 3).map(q => q[0]); assert.deepEqual(l, ['2026-12-31', '2027-01-02', '2027-01-04']); });
