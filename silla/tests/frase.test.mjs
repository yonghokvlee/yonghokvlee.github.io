import { mes } from '../www/js/core.js';
import test from 'node:test'; import assert from 'node:assert/strict';
import { lee } from '../www/js/frase.js'; import * as C from '../www/js/core.js'; import { T } from '../www/js/textos.js';
const t = { d: '2026-12-23', h: 680 }, salon = l => { const s = C.nuevo(); for (const [k, m] of C.OFICIOS.unas) s.srv.push({ id: k, n: T[l].srv[k], dur: m }); return s; };
const casos = {
  es: [['Karla jueves 3 gel', 'Karla', '2026-12-24', 900, 'gel'], ['doña Marta mañana a las 10 de la mañana acrílico', 'Doña Marta', '2026-12-24', 600, 'acrilico'], ['cita para Ana López el viernes a las tres y media', 'Ana López', '2026-12-25', 930], ['Marta de León el 28 a las 2', 'Marta de León', '2026-12-28', 840], ['Karla lunes 28 a las 9', 'Karla', '2026-12-28', 540], ['Gaby 28 de diciembre 3pm acrílico', 'Gaby', '2026-12-28', 900, 'acrilico'], ['Gaby 28/12 a las 3', 'Gaby', '2026-12-28', 900], ['Julia el 5 de marzo a las 10', 'Julia', '2027-03-05', 600], ['Ana el 30 de enero 10', 'Ana', '2027-01-30', 600], ['Pilar lunes 4 menos cuarto', 'Pilar', '2026-12-28', 945], ['Pilar lunes cuarto para las 4', 'Pilar', '2026-12-28', 945], ['Tita sábado 3 gel 2 horas', 'Tita', '2026-12-26', 900, 'gel'], ['Lucia 2:15 acrílico Q350', 'Lucia', '2026-12-23', 855, 'acrilico'], ['Mercedes viernes 25 5pm', 'Mercedes', '2026-12-25', 1020], ['Domingo viernes 3', 'Domingo', '2026-12-25', 900], ['Lucía sábado 11 acri', 'Lucía', '2026-12-26', 660, 'acrilico'], ['Sofi hoy 4:30 pm', 'Sofi', '2026-12-23', 990], ['Ana miércoles 9', 'Ana', '2026-12-30', 540], ['Karla jueves, 3 pm, gel', 'Karla', '2026-12-24', 900, 'gel'], ['Karla jue. 3 pm', 'Karla', '2026-12-24', 900], ['Sra. Paz jueves 2 y media acrílicas', 'Sra. Paz', '2026-12-24', 870, 'acrilico'], ['Ana este jueves 3', 'Ana', '2026-12-24', 900], ['Karla jueves gel', 'Karla', '2026-12-24', null, 'gel']],
  en: [['Karla Thursday 3 gel', 'Karla', '2026-12-24', 900, 'gel'], ['Amy tomorrow at 10:30 fill', 'Amy', '2026-12-24', 630, 'retoque'], ['Beth on Friday at 2 pm', 'Beth', '2026-12-25', 840], ['Beth December 28 at 2', 'Beth', '2026-12-28', 840], ['Karla on Thu at 3', 'Karla', '2026-12-24', 900], ['May tomorrow 10', 'May', '2026-12-24', 600]],
  ko: [['김서연 목요일 3시 젤네일', '김서연', '2026-12-24', 900, 'gel'], ['박지현 내일 오후 2시 반', '박지현', '2026-12-24', 870], ['정하나 28일 오전 10시 보수', '정하나', '2026-12-28', 600, 'retoque'], ['김서연 목요일에 3시 젤', '김서연', '2026-12-24', 900, 'gel'], ['정하나 1월 5일 3시', '정하나', '2027-01-05', 900]],
};
test('una línea se entiende en los tres idiomas', () => { for (const [l, x] of Object.entries(casos)) for (const [f, n, d, h, k] of x) { const r = lee(salon(l), f, t.d, t); assert.deepEqual([r.n, r.d, r.h, r.srv[0]], [n, d, h, k], f); } });
test('un nombre solo no se toma por otra cosa', () => { for (const n of ['Karla', 'Man', 'María del Mar', 'Ana López', '김서연', 'Karla 2', 'Karla 10', 'Julio', 'Abril López', '', '  ', '💅']) assert.equal(lee(salon('es'), n, t.d, t), null, n); });
test('lo que no se entiende no se adivina', () => { for (const f of ['Karla ayer 3 gel', 'Luz miércoles 23 a las 8', 'Ana el 31 de febrero a las 3', 'Ana martes 24 a las 3', 'Rosa el próximo jueves 3', 'Karla jueves 3 gel 45', 'Karla jueves a las 12 de la noche', '김서연 목요일 밤 12시', 'Ana 22 de diciembre a las 3']) assert.ok(lee(salon('es'), f, t.d, t)?.duda, f); });
test('precio, duración y quién atiende', () => { const s = salon('es'); s.eq = [{ id: 'a', n: 'Lola' }, { id: 'b', n: 'Mimi' }]; const r = lee(s, 'Doña Marta hoy 3 gel Q1,100.50 con Mimi 1 hora y media', t.d, t); assert.deepEqual([r.n, r.d, r.h, r.srv[0], r.q, r.eq, r.dur], ['Doña Marta', t.d, 900, 'gel', 1100.5, 'b', 90]); });

import { leeVarias } from '../www/js/frase.js'; import { nuevo as vacia } from '../www/js/core.js';
const LIBRO = (l = 'es') => { const s = vacia(); s.cfg.lang = l; s.srv = (l === 'ko' ? ['젤네일', '발 케어'] : ['Gel', 'Pedicure']).map((n, i) => ({ id: 's' + i, n, dur: 60, col: i, q: 0 })); return s; }, VA = (txt, l, h = 600) => leeVarias(LIBRO(l), txt, '2026-12-23', { d: '2026-12-23', h }).map(c => c.falta || `${c.d.slice(5)} ${c.h / 60} ${c.n} ${c.srv.join()} ${c.dur}`.trim());
test('varias citas pegadas', () => {
  // 23 de diciembre de 2026: miércoles
  assert.deepEqual(VA('Lunes 28:\n9 Karla gel\n- 10:30 Andrea pedicure\n\nMartes\n3 pm Paola\n4-5:30 Doña Marta gel'), ['12-28 9 Karla s0 0', '12-28 10.5 Andrea s1 0', '12-29 15 Paola  0', '12-29 16 Doña Marta s0 90']);
  assert.deepEqual(VA('Lunes\n9 Karla\nMiércoles\n9 Ana\nViernes\n2 Eva'), ['12-21 9 Karla  0', '12-23 9 Ana  0', '12-25 14 Eva  0']);
  assert.deepEqual(VA('mañana: 9 Karla gel, 10:30 Andrea, 2 pm Paola'), ['12-24 9 Karla s0 0', '12-24 10.5 Andrea  0', '12-24 14 Paola  0']);
  assert.deepEqual(VA('[23/12/26, 10:31:02] Lucy: viernes 3 pm Karla gel\n24/12/26, 9:05 - Lucy: sábado 10 Ana'), ['12-25 15 Karla s0 0', '12-26 10 Ana  0']);
  assert.deepEqual(VA('Karla gel\n3 pm\nviernes 11 am Rosa 5555 1234'), ['hora', 'nombre', '12-25 11 Rosa  0']);
  assert.deepEqual(VA('Monday 28\n9 Karla gel\n10:30am Andrea\n1 to 2:30 Bea', 'en'), ['12-28 9 Karla s0 0', '12-28 10.5 Andrea  0', '12-28 13 Bea  90']);
  assert.deepEqual(VA('12월 28일 월요일\n9시 김서연 젤네일\n10시 반 최수민 발 케어\n화요일\n오후 3시 박지현', 'ko'), ['12-28 9 김서연 s0 0', '12-28 10.5 최수민 s1 0', '12-29 15 박지현  0']);
  for (const q of ['', '\n\n', '((((', '9', 'lunes', 'a,b,c', '12/45', '99:99 x', '🙂 3']) VA(q);
});

test('un cuaderno escrito a la carrera: el día nunca se adivina', () => {
  const LU = (txt, l) => leeVarias(LIBRO(l), txt, '2026-12-28', { d: '2026-12-28', h: 490 }).map(c => c.falta || `${c.d.slice(5)} ${c.h / 60} ${c.n}`), dias = [
    ['Lunes\n9 Ana\nViernes\n9 Eva\nSabado\n9 Fer\nLunes\n10 Tere', ['12-28 9 Ana', '01-01 9 Eva', '01-02 9 Fer', '01-04 10 Tere']],
    ['Viernes\n9 Ana\nMiercoles\n9 Bea', ['01-01 9 Ana', '12-30 9 Bea']], ['Lunes 28 dic\n9 Ana\nMartes 29 dic\n4 Rosa', ['12-28 9 Ana', '12-29 16 Rosa']],
    ['Viernes 1\n9 Ana\nsab 2\n9 Bea\nMier 30\n9 Dora\nJuebes\n9 Eva\nJueves 31 - Fin de año\n9 Hu', ['01-01 9 Ana', '01-02 9 Bea', '12-30 9 Dora', '12-31 9 Eva', '12-31 9 Hu']],
    ['martes 30\n9 Ivo\nM\n9 Ana', ['dia', 'dia', 'dia', 'dia']], ['sab 2 Caro gel', ['hora']], ['Martes 9 Karla gel, 11 Sofi', ['12-29 9 Karla', '12-29 11 Sofi']],
    ['Sofi: cancelo la de mañana a las 9\nAndrea Gomez: Hola, quiero cita jueves 10am gel\n[25/12/26, 10:31:02] Tere: mañana 10am gel', ['nada', '12-31 10 Andrea Gomez', '12-26 10 Tere']],
    ['3y30 Ana\n430 Ana\n0900 Ana\n3:30p Ana\n15h Ana\nmediodia Ana\n10am-12 Ana\nde 1 a 3 Ana', ['12-28 15.5 Ana', '12-28 16.5 Ana', '12-28 9 Ana', '12-28 15.5 Ana', '12-28 15 Ana', '12-28 12 Ana', '12-28 10 Ana', '12-28 13 Ana']],
    ['월\n세시 최수민\n1월 4일\n열시 반 박지현\n다음주 화요일 2시 이영희', ['12-28 15 최수민', '01-04 10.5 박지현', '01-05 14 이영희'], 'ko'], ['Tuesday next week 4pm Cara\nJan 4\n10 Dee', ['01-05 16 Cara', '01-04 10 Dee'], 'en'],
  ]; for (const [t, q, l] of dias) assert.deepEqual(LU(t, l), q, t);
});

test('otras maneras de escribir el cuaderno: ninguna línea desaparece ni cae en otro día', () => {
  const s = LIBRO(); s.srv.push({ id: 'c', n: 'Corte', dur: 45, col: 4, q: 0 }); s.eq = [{ id: 'y', n: 'Yo' }, { id: 'w', n: 'Wendy' }];
  const V = txt => leeVarias(s, txt, '2026-12-30', { d: '2026-12-30', h: 795 }).map(c => c.falta || [c.d.slice(5), c.h / 60, c.n, c.eq && '@' + c.eq, c.q && 'Q' + c.q, c.ant && 'a' + c.ant, c.nota].filter(Boolean).join(' '));
  for (const [t, q] of [
    ['Lunes 4 - 9 Karla gel\nVie 8 - 3:30 Rosa', ['01-04 9 Karla', '01-08 15.5 Rosa']], ['*Lunes 4 de enero*\n9 Karla gel', ['01-04 9 Karla']], ['5-1-27\n10 Bety', ['01-05 10 Bety']], ['Lunes 4\n9 Ana\nMartez5\n10 Eva', ['01-04 9 Ana', '01-05 10 Eva']],
    ['Lunes 5 de enero\n9 Karla', ['dia', 'dia']], ['Lunes pasado\n9 Karla', ['12-28 9 Karla']], ['Miercoles 6\n9 Ana\n7\n2 pm Rosa', ['01-06 9 Ana', 'dia', 'dia']], ['Lunes 21\n9 Ana', ['12-21 9 Ana']], ['Lunes 21 de diciembre\n9 Ana', ['12-21 9 Ana']],
    ['[30/12/26 08:03] Lety: Viernes 8\n[30/12/26 08:04] Lety: 3 pm Karla gel', ['01-08 15 Karla']], ['[30/12/26 08:03] Lety: Para mañana\n[30/12/26 08:04] Lety: 3 pm Karla', ['12-31 15 Karla']], ['2027-01-06 15:00 Luz\n06-01-2027 5 pm Marta corte', ['01-06 15 Luz', '01-06 17 Marta']],
    ['Lunes 4\n9 ~Karla gel~\n❌ 5 pm Paty\n1 pm X Luisa', ['tacha', 'tacha', 'tacha']], ['Lunes 11\n11 mañana Marta\n3 tarde Ana', ['01-11 11 Marta', '01-11 15 Ana']], ['Viernes 15\nMañana:\n10 Luz\nTarde:\n2 Ana', ['01-15 10 Luz', '01-15 14 Ana']], ['Hoy\n3 Ana\nMañana\n9 Eva', ['12-30 15 Ana', '12-31 9 Eva']],
    ['Lunes 4\n4 1/2 Flor\n12 md Eva\n9 | Marta | corte', ['01-04 16.5 Flor', '01-04 12 Eva', '01-04 9 Marta']], ['WENDY:\n9 Marta', ['12-30 9 Marta @w']], ['Lunes 4\n2 pm Wendy: Rosa gel\nSilla 1\n3 - Karla\n3 Bea: gel', ['01-04 14 Rosa @w', 'nada', '01-04 15 Karla', '01-04 15 Bea']],
    ['Lunes 4\n11 Domingo Pérez corte\n9 Julio corte\n4 pm Gelsy corte', ['01-04 11 Domingo Pérez', '01-04 9 Julio', '01-04 16 Gelsy']], ['Lunes 4\n9 Ana gel (trae diseño)\n10 Eva gel, confirmar\n11 Bea mechas', ['01-04 9 Ana Trae diseño', '01-04 10 Eva Confirmar', '01-04 11 Bea Mechas']],
    ['Lunes 4\n9 Ana gel 85 quetzales\n10 Eva Q.60.00\n11 Bea gel abonó Q50\n2 Sol 150 pagado', ['01-04 9 Ana Q85', '01-04 10 Eva Q60', '01-04 11 Bea a50', '01-04 14 Sol Q150 Pagado']], ['Próxima semana\nLunes\n9 Ana', ['01-04 9 Ana']], ['martes 5 10 am Marta\n3 pm Ana', ['01-05 10 Marta', 'dia']],
  ]) assert.deepEqual(V(t), q, t);
});

test('canceladas, anticipos, quién atiende y letras de los días', () => {
  const s = LIBRO(); s.srv = [['gel', 'Gel'], ['corte', 'Corte'], ['pedi', 'Pedicure']].map(([k, n]) => ({ id: k, k, n, dur: 45, col: 4, q: 0 })); s.eq = [{ id: 'y', n: 'Yo' }, { id: 'k', n: 'Karina' }];
  const V = (txt, l = 'es') => { s.cfg.lang = l; return leeVarias(s, txt, '2026-12-30', { d: '2026-12-30', h: 795 }).map(c => c.falta || [c.d.slice(5), c.h / 60, c.n, c.srv.join('+'), c.eq && '@' + c.eq, c.q && 'Q' + c.q, c.ant && 'a' + c.ant, c.nota].filter(Boolean).join(' ')); };
  for (const [t, q, l] of [
    ['Lunes 4\n9 Karla gel (Karina)\n10 Marta (yo)\n11 Eva corte c/ Karina\n12 Sol - Karina\n2 Ana gel conmigo\n3 Karina gel', ['01-04 9 Karla gel @k', '01-04 10 Marta @y', '01-04 11 Eva corte @k', '01-04 12 Sol @k', '01-04 14 Ana gel @y', '01-04 15 Karina gel']],
    ['Martes 5 - Karina\n9 Paola\nLunes 4\n9 Ana', ['01-05 9 Paola @k', '01-04 9 Ana']], ['L 4\n9 Karla\nM 5\n9 Eva\nV 15\n10 Ana\nL 5\n9 Sol', ['01-04 9 Karla', '01-05 9 Eva', '01-15 10 Ana', 'dia', 'dia']], ['Lunes 4 y Martes 5\n9 Ana', ['dia', 'dia']], ['semana del 4 al 9 de enero\njue\n9 Ana', ['01-07 9 Ana']],
    ['Lunes 4\n2:00 Silvia (cancelada)\n1:00 Lidia NO VINO\n3 Paola (movida al martes)\n3:00 pm cerrado\n12 Almuerzo\n10 -----\n11 Bea', ['tacha', 'tacha', 'nada', 'tacha', 'tacha', 'tacha', '01-04 11 Bea']],
    ['Lunes 4\n9 Ana gel Q350 pagó 100 resta 250\n10 Eva ya pagó Q60\n11 Sol 150q\n4 pm - Mirna: gel; dejó Q50', ['01-04 9 Ana gel Q350 a100', '01-04 10 Eva a60', '01-04 11 Sol Q150', '01-04 16 Mirna gel a50']], ['Lunes 4\n9 Vero quitar gel\n10 Dany barba\n11 Wendy esmaltado permanente', ['01-04 9 Vero Quitar gel', '01-04 10 Dany Barba', '01-04 11 Wendy gel']],
    ['Tomorrow\n11 Wednesday Addams\nnoon Mia cut\n230p Ann\n10a-12p Bea\nquarter to 6 Cat w/ Karina\nFri the 8th\n11 Lucy gel 555 123 4567', ['12-31 11 Wednesday Addams', '12-31 12 Mia corte', '12-31 14.5 Ann', '12-31 10 Bea', '12-31 17.75 Cat @k', '01-08 11 Lucy gel'], 'en'],
    ['1월 6일 수\n10시 김지현 젤 (취소)\n14:00 이수진 선불 200\n2027. 1. 8.\n9시 김하나\n담주 화\n3시 송가은', ['tacha', '01-06 14 이수진 a200', '01-08 9 김하나', '01-05 15 송가은'], 'ko'],
  ]) assert.deepEqual(V(t, l), q, t);
});

test('día entre paréntesis, quien atiende antes del día, fichas y mensajes copiados: nada desaparece', () => {
  const s = LIBRO(); s.srv = [['gel', 'Gel'], ['corte', 'Corte'], ['mani', 'Manicure'], ['acrilico', 'Acrílico'], ['r', 'Retiro']].map(([k, n]) => ({ id: k, k, n, dur: 45, col: 4, q: 0 })); s.eq = [{ id: 'y', n: 'Yesi' }, { id: 'k', n: 'Karina' }];
  const V = (txt, l = 'es') => { s.cfg.lang = l; return leeVarias(s, txt, '2026-12-30', { d: '2026-12-30', h: 795 }).map(c => c.falta || [c.d.slice(5), c.h / 60, c.n, c.srv.join('+'), c.eq && '@' + c.eq, c.q && 'Q' + c.q, c.ant && 'a' + c.ant, c.tel, c.nota].filter(Boolean).join(' ')); };
  for (const [t, q, l] of [
    ['1/4(월) 10시 강소라 담당 Karina 12만원\n1/5(화) 11시 백지영', ['01-04 10 강소라 @k Q120000', '01-05 11 백지영'], 'ko'], ['Jue 7/1 (jueves) 11am Ana corte', ['01-07 11 Ana corte']],
    ['YESI\nLunes\n9 Ana\nMartes\n10 Eva\n<KARINA>\nLunes\n11 Sol\nMartes\n9 Luz', ['01-04 9 Ana @y', '01-05 10 Eva @y', '01-04 11 Sol @k', '01-05 9 Luz @k']],
    ['Lunes 4\nYESI\n9 Ana\nKARINA\n9 Eva\nMartes 5\n9 Sol', ['01-04 9 Ana @y', '01-04 9 Eva @k', '01-05 9 Sol']],
    ['[8:15 p. m., 30/12/2026] Mi salón: mañana 4pm Brenda acrílicas', ['12-31 16 Brenda acrilico']], ['Nombre: Alba Morataya\nTel: 5530-7712\nServicio: acrílicas\nDía: lunes 4 de enero\nHora: 10:00 am\nPrecio: Q250', ['01-04 10 Alba Morataya acrilico Q250 55307712']],
    ['Lunes 4\n9 Ana gel mani\n10 Eva acrilcas 250\n11 Sol retiro de acrilicas\n12 Karina atiende a Luz corte\n1 Bea gel, total 280, dejó 100, resta 180\n2 Isa corte 75.00\n3 Ana Cortez gel', ['01-04 9 Ana gel', '01-04 10 Eva acrilico Q250', '01-04 11 Sol r Retiro de acrilicas', '01-04 12 Luz corte @k', '01-04 13 Bea gel Q280 a100', '01-04 14 Isa corte Q75', '01-04 15 Ana Cortez gel']],
    ['Mon Jan 4\n9am Vanessa gel mani no show last time\n10am Erin fill cxl\n11 Jo cut $60, $20 deposit paid\n3pm Whitney gel $160 dep $40 owes $120\nOFF', ['01-04 9 Vanessa gel No show last time', 'tacha', '01-04 11 Jo corte Q60 a20', '01-04 15 Whitney gel Q160 a40', 'tacha'], 'en'],
  ]) assert.deepEqual(V(t, l), q, t);
});
test('el mes explica los anticipos sin fecha y los de quien no llegó', () => {
  const s = LIBRO(); const c = (id, x) => ({ id, d: '2026-12-10', h: 600, dur: 60, cli: id, srv: [], q: 150, e: 'vino', ...x }); s.cli = ['a', 'b'].map(id => ({ id, n: id, tel: '' })); s.cit = [c('a', { ant: 40, ab: [{ d: '', q: 40 }] }), c('b', { h: 700, e: 'falto', ant: 80, ab: [{ d: '2026-12-02', q: 80 }] })];
  const m = mes(s, '2026-12', { d: '2026-12-30', h: 795 }); assert.deepEqual([m.total, m.viejo, m.queda, m.ant], [190, 40, 80, 0]);
});

test('lo que sobra y no confunde va a la nota, a la vista', () => { const r = lee(salon('es'), 'Doña Marta hoy 3 gel tía de Rosa', t.d, t); assert.deepEqual([r.n, r.h, r.srv.length, r.nota], ['Doña Marta', 900, 1, 'Tía de Rosa']); });

test('hoja de cálculo, un día de corrido, dictado y listas con guiones', () => {
  const s = LIBRO(); s.srv = [['gel', 'Gel'], ['corte', 'Corte'], ['mani', 'Manicure'], ['pedi', 'Pedicure'], ['acrilico', 'Acrílico'], ['tinte', 'Tinte']].map(([k, n]) => ({ id: k, k, n, dur: 45, col: 4, q: 0 })); s.eq = [{ id: 'y', n: 'Yesi' }, { id: 'k', n: 'Karina' }];
  const V = (txt, l = 'es') => { s.cfg.lang = l; return leeVarias(s, txt, '2026-12-30', { d: '2026-12-30', h: 795 }).map(c => c.falta || [c.d.slice(5), c.h / 60, c.n, c.srv.join('+'), c.eq && '@' + c.eq, c.q && 'Q' + c.q, c.ant && 'a' + c.ant, c.tel, c.nota].filter(Boolean).join(' ')); };
  for (const [t, q, l] of [
    ['Fecha\tHora\tCliente\tServicio\tPrecio\tAnticipo\tTeléfono\n04/01/2027\t09:00\tFernanda Arriaza\tAcrílicas\t275\t100\t5561-3380\n04/01/2027\t14:30\tLucrecia Méndez\tCorte\t60\t\t4733-0192', ['01-04 9 Fernanda Arriaza acrilico Q275 a100 55613380', '01-04 14.5 Lucrecia Méndez corte Q60 47330192']],
    ['Lunes 4: a las 9 viene Verónica para gelish, a las 11 Flor pedicure Q120, después del almuerzo a las 2 Corina tinte Q280 y a las 5 Sheny gel.', ['01-04 9 Verónica gel', '01-04 11 Flor pedi Q120', '01-04 14 Corina tinte Q280', '01-04 17 Sheny gel']],
    ["Friday the 8th I've got Marissa at 9 for a pedicure ($70), Joy at 11:30 for a manicure, and Corinne at 3 for a gel mani with Yesi.", ['01-08 9 Marissa pedi Q70', '01-08 11.5 Joy mani', '01-08 15 Corinne gel @y'], 'en'],
    ['el lunes cuatro a las tres de la tarde Sonia corte\nel jueves siete de enero a las nueve de la mañana viene Catalina para un pedicure\nel viernes 8 a las 10 Norma tinte le cobro trescientos quetzales', ['01-04 15 Sonia corte', '01-07 9 Catalina pedi', '01-08 10 Norma tinte Q300 Le cobro']],
    ['Gelish – Luz Marina – martes 5 de enero – 3:00 p.m. – Q140', ['01-05 15 Luz Marina gel Q140']], ['CITAS LUNES 4\n09:00 hrs / Rebeca / Corte de cabello / Karina / 4209-6633\n13:00 hrs / ALMUERZO', ['01-04 9 Rebeca corte @k 42096633', 'tacha']],
    ['Con Karina:\nLunes 4\n9 Zulma gel color vino\n10 Ana acrilicas cortas 300 tel 4417 0926\n11 Miriam tinte 1/2 cabello Q400', ['01-04 9 Zulma gel @k Color vino', '01-04 10 Ana acrilico @k Q300 44170926 Cortas', '01-04 11 Miriam tinte @k Q400 Medio cabello']],
  ]) assert.deepEqual(V(t, l), q, t);
});

test('un encabezado con fecha que no se entiende detiene lo de abajo, no lo manda a otro día', () => {
  const s = LIBRO(), V = (x, l) => { s.cfg.lang = l; return leeVarias(s, x, '2026-12-30', { d: '2026-12-30', h: 795 }).map(c => c.falta || c.d.slice(5)); };
  assert.deepEqual(V('2027년 1월 6일 (수) 예약 현황\n09:00 / 강지영 / 010-3150-8824\n10:00 윤미선', 'ko'), ['01-06', '01-06']);
  assert.deepEqual(V('Lo del salón nuevo miércoles 6 de enero turno largo\n9 Ana\n10 Eva', 'es'), ['dia', 'dia', 'dia']);
});
test('con ayudantes: quién atiende puede ir antes del servicio o al final, y lo que debe no se borra', () => {
  const s = C.nuevo(); s.cfg.lang = 'es'; s.srv = [['mani', 'Manicure'], ['gel', 'Gel'], ['corte', 'Corte']].map(([k, n]) => ({ id: k, k, n, dur: 60, q: 0, vuelve: 21, col: 0 })); s.eq = [{ id: 'a', n: 'Marisol' }, { id: 'b', n: 'Yesenia' }, { id: 'c', n: 'Dulce' }];
  const u = t => { const [r] = leeVarias(s, t, '2027-01-13', { d: '2027-01-12', h: 600 }); return [r.n, r.eq, r.q, r.nota, r.falta]; };
  assert.deepEqual(u('9 Dulce manicure Ana Lucia'), ['Ana Lucia', 'c', 0, undefined, undefined]); assert.deepEqual(u('11 Nora gel 150 Yesenia'), ['Nora', 'b', 150, undefined, undefined]);
  assert.deepEqual(u('3 Luz corte debe 50'), ['Luz', '', 0, 'Debe 50', undefined]); assert.equal(u('12 Brenda gel - canceló')[4], 'tacha');
});
