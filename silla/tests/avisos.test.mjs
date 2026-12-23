// Guardar una cita no debe sacar a nadie de la app hacia los ajustes de Android.
import test from 'node:test'; import assert from 'node:assert/strict'; import * as C from '../www/js/core.js';
let exacta = 'denied', puestos = [];
globalThis.Capacitor = { isNativePlatform: () => true, isPluginAvailable: () => false, registerPlugin: () => ({ checkPermissions: async () => ({ display: 'granted' }), getPending: async () => ({ notifications: [] }), createChannel: async () => {}, checkExactNotificationSetting: async () => { if (!exacta) throw new Error('no'); return { exact_alarm: exacta }; }, schedule: async o => { puestos = o.notifications; } }) };
const N = await import('../www/js/avisos.js');
test('la alarma exacta se pide solo si la persona ya dio ese permiso', async () => {
  const s = C.nuevo(), t = C.ahora(); s.cfg.lang = 'es'; s.cfg.listo = true; s.srv = [{ id: 'a', n: 'Gel', dur: 60 }]; const c = C.ponCliente(s, 'Ana', ''); s.cit.push({ id: 'z', d: C.mas(t.d, 3), h: 600, dur: 60, srv: ['a'], cli: c.id, e: '' });
  for (const [e, v] of [['denied', false], ['prompt', false], ['', false], ['granted', true]]) { exacta = e; puestos = []; await N.programa(s); assert.ok(puestos.length >= 1); assert.ok(puestos.every(n => n.isExactNotification === v), e); }
});
