// Agenda inventada para pruebas y capturas. Ningún nombre ni número es de una persona real.
import * as C from '../www/js/core.js'; import { T } from '../www/js/textos.js';
export function ejemplo(hoy, l = 'es', { ahoraMin = 600 } = {}) {
  const s = C.nuevo(); Object.assign(s.cfg, { lang: l, listo: true, negocio: l === 'ko' ? '루시 네일' : 'Uñas Lucy', msj: l });
  const precio = { gel: 150, acrilico: 275, retoque: 180, mani: 75, pedi: 125 };
  for (const [k, m, v, col] of C.OFICIOS.unas) s.srv.push({ id: k, k, n: T[l].srv[k], dur: m, vuelve: v, col, q: precio[k] });
  const n = { es: ['Karla Méndez', 'Doña Marta', 'Andrea Solís', 'Paola', 'Gaby Morales', 'Lucía Paz', 'Sofi', 'Mónica Reyes', 'Ingrid', 'Rosario Tun', 'Jennifer', 'Vilma Cruz'], ko: ['김서연', '박지현', '최수민', 'Paola', '이은지', 'Lucía Paz', '정하나', '한유리', 'Ingrid', '오민정', 'Jennifer', '윤다혜'], en: ['Karla', 'Martha Hill', 'Andrea', 'Paola', 'Gabby Moore', 'Lucy', 'Sophie', 'Monica Reyes', 'Ingrid', 'Rosie', 'Jennifer', 'Vilma'] }[l];
  const cl = n.map((x, i) => C.ponCliente(s, x, '5555 ' + String(1000 + i * 37)));
  const pon = (i, d, h, k, x = {}) => C.guardaCita(s, { d: C.mas(hoy, d), h, dur: C.servicio(s, k).dur, cli: cl[i].id, srv: [k], q: precio[k], e: '', nota: '', ...x });
  [[0, -21, 600, 'gel'], [0, -42, 600, 'gel'], [0, -63, 600, 'gel'], [9, -22, 840, 'gel'], [10, -23, 900, 'retoque'], [11, -31, 660, 'pedi'], [4, -21, 540, 'mani'], [4, -7, 540, 'mani', { e: 'falto' }], [7, -30, 660, 'pedi']].forEach(a => pon(...a));
  pon(1, 0, 540, 'mani', { e: 'ok' }); pon(2, 0, 600, 'gel', { e: 'ok' }); pon(3, 0, 660, 'retoque', { e: 'aviso', nota: { es: 'Francesa, punta corta', ko: '프렌치, 짧게', en: 'French, short' }[l] });
  C.guardaCita(s, { d: hoy, h: 750, dur: 45, cli: '', srv: [], e: '', blk: 1, txt: { es: 'Almuerzo', ko: '점심', en: 'Lunch' }[l] });
  pon(5, 0, 795, 'pedi'); pon(6, 0, 960, 'acrilico');
  pon(7, 1, 540, 'pedi'); pon(8, 1, 600, 'gel', { e: 'aviso' }); pon(4, 1, 690, 'mani'); pon(1, 1, 840, 'acrilico');
  pon(2, 2, 540, 'gel'); pon(5, 2, 600, 'gel'); pon(3, 2, 660, 'acrilico'); pon(6, 2, 780, 'retoque'); pon(8, 2, 870, 'pedi'); pon(4, 2, 930, 'acrilico'); pon(1, 3, 600, 'acrilico');
  pon(3, -1, 540, 'acrilico'); pon(8, -1, 660, 'gel'); pon(2, -2, 600, 'gel'); C.espera(s, { cli: cl[6].id, srv: ['mani'], dur: C.servicio(s, 'mani').dur, d: C.mas(hoy, 2), t: hoy }); C.espera(s, { cli: cl[8].id, srv: ['pedi'], dur: C.servicio(s, 'pedi').dur, d: '', t: hoy }); s.rev = 1; return s;
}
