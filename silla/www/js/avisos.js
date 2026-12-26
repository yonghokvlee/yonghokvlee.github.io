// Avisos del teléfono: antes de cada cita y la noche anterior. Sin citas no hay avisos.
import { avisos, ahora, cliente, fechaLocal } from './core.js';
import { T, fHora, nomSrv } from './textos.js';

const cap = globalThis.Capacitor, L = cap?.isNativePlatform?.() && cap.registerPlugin('LocalNotifications');
export const hayAvisos = !!L;
export const permiso = async pedir => { if (!L) return 'no'; try { return (await (pedir ? L.requestPermissions() : L.checkPermissions())).display; } catch { return 'no'; } };
export const exactos = async () => { try { return (await L.checkExactNotificationSetting()).exact_alarm === 'granted'; } catch { return false; } };
export const pideExactos = () => L.changeExactNotificationSetting().catch(() => {});

export function lista(s, t) {
  const x = T[s.cfg.lang], l = s.cfg.lang, nom = c => cliente(s, c.cli)?.n || '';
  return avisos(s, t).map((a, i) => a.tipo === 'cita'
    ? { id: i + 1, title: x.nCita(fHora(l, a.c.h), nom(a.c)), body: [nomSrv(s, a.c), a.c.nota].filter(Boolean).join('. '), d: a.d, h: a.h, dia: a.c.d }
    : { id: i + 1, title: x.nNoche(a.l.length), body: x.nNocheFalta(`${fHora(l, a.l[0].h)}, ${nom(a.l[0])}`), d: a.d, h: a.h, dia: a.l[0].d, avisar: true });
}

let cola = Promise.resolve();
export function programa(s) {
  if (!L || !s.cfg.listo) return cola;
  return cola = cola.then(async () => {
    if (await permiso() !== 'granted') return;
    const p = await L.getPending(); if (p.notifications.length) await L.cancel({ notifications: p.notifications.map(n => ({ id: n.id })) });
    await L.createChannel({ id: 'citas', name: T[s.cfg.lang].dia, importance: 4, visibility: 0 });
    const n = lista(s, ahora()); if (!n.length) return;
    // Sin el permiso de alarmas exactas, pedir una exacta manda a los ajustes de Android en cada guardada. Se usa solo si ya lo dieron.
    const isExactNotification = await exactos();
    await L.schedule({ notifications: n.map(a => ({ id: a.id, title: a.title, body: a.body || ' ', channelId: 'citas', smallIcon: 'ic_aviso', isExactNotification, schedule: { at: fechaLocal(a.d, a.h), allowWhileIdle: true }, extra: { dia: a.dia, avisar: !!a.avisar } })) });
  }).catch(e => console.error('avisos', e));
}
export const alTocar = f => L && L.addListener('localNotificationActionPerformed', e => f(e.notification.extra || {}));

// Un solo contacto, elegido por la persona en la pantalla del teléfono. No hace falta permiso para leer la libreta.
const K = L && cap.isPluginAvailable('Contacto') && cap.registerPlugin('Contacto');
export const hayContactos = !!K;
export const contacto = () => K.elegir().then(c => c.nombre || c.tel ? c : null).catch(() => null);
const V = L && cap.registerPlugin('Haptics');
export const toque = () => V && V.impact({ style: 'LIGHT' }).catch(() => {});
