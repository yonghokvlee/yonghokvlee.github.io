import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { T, mensaje, fHoras, fDia, fCorta } from '../www/js/textos.js'; import * as C from '../www/js/core.js';
test('los tres idiomas tienen las mismas claves', () => { const k = o => Object.entries(o).flatMap(([a, b]) => [a + ':' + typeof b, ...(typeof b === 'object' ? k(b) : [])]).sort(); assert.deepEqual(k(T.en), k(T.es)); assert.deepEqual(k(T.ko), k(T.es)); });
test('no aparece la palabra ofensiva en Guatemala', () => { for (const f of ['textos', 'app']) if (fs.existsSync(`www/js/${f}.js`)) assert.ok(!/hueco/i.test(fs.readFileSync(`www/js/${f}.js`, 'utf8').replace(/^\/\/.*$/gm, ''))); });
test('mensajes', () => {
  const s = C.nuevo(); s.srv = [{ id: 'g', n: 'Gel', dur: 60 }]; const k = C.ponCliente(s, 'Karla López'), hoy = '2026-12-23', cit = { d: '2026-12-24', h: 630, dur: 60, cli: k.id, srv: ['g'] };
  assert.equal(mensaje(s, 'recordar', { cit, hoy }), 'Hola Karla. Le recuerdo su cita de mañana jueves 24 de diciembre a las 10:30 am (Gel). ¿Me confirma si viene?');
  s.cfg.tono = 'vos'; s.cfg.negocio = 'Uñas Lucy'; if (process.env.VER) for (const l of ['es', 'en', 'ko']) for (const t of ['confirmar', 'cambio', 'recordar', 'toca', 'espacios']) for (const d of ['2026-12-24', '2027-01-02']) console.log(mensaje(s, t, { cit: { ...cit, d: t === 'toca' ? '2026-12-02' : d, h: 780 }, cli: t === 'espacios' ? null : k, hoy, dias: [['2026-12-24', [600, 870, 960]], ['2026-12-26', [540]]] }, l));
  assert.equal(mensaje(s, 'confirmar', { cit: { ...cit, h: 780 }, hoy }), 'Hola Karla, te saluda Uñas Lucy. Tu cita quedó para mañana jueves 24 de diciembre a la 1:00 pm (Gel). ¡Te espero!');
  s.cfg.tono = 'usted'; s.cfg.negocio = ''; assert.equal(mensaje(s, 'recordar', { cit: { ...cit, e: 'ok' }, hoy }), 'Hola Karla. Le recuerdo su cita de mañana jueves 24 de diciembre a las 10:30 am (Gel). ¡Le espero!');
  const un = l => mensaje(s, 'espacios', { hoy, dias: [['2026-12-24', [735, [780, 900], [960, 1020]]]] }, l); assert.equal(un('es'), 'Mañana puede venir a las 12:15 pm, entre la 1:00 y las 3:00 pm o entre las 4:00 y las 5:00 pm. ¿A qué hora le queda bien?'); assert.equal(un('en'), 'Tomorrow you can come in at 12:15 pm, anytime from 1:00 to 3:00 pm or anytime from 4:00 to 5:00 pm. What time works for you?'); assert.equal(un('ko'), '내일은 오후 12시 15분, 오후 1시~오후 3시, 오후 4시~오후 5시에 자리가 있어요. 언제가 편하세요?');
  assert.equal(fHoras('es', [600, 870, 960]), '10:00 am, 2:30 y 4:00 pm'); assert.equal(fDia('es', hoy), 'Miércoles 23');
});
