// Solo para la página de prueba en la web: guardar la imagen del vale y un cuaderno de ejemplo.
window.guardarArchivo = async (filename, data) => { const d = await window.claude?.use?.('downloads'); if (!d) throw new Error('sin descarga'); await d.save({ filename, data }); };
window.ejemploListo = { es: 'Ver un cuaderno ya lleno (ejemplo)', en: 'See a filled-in notebook (sample)', ko: '이미 쓰고 있는 장부 보기 (예시)' };
window.datosEjemplo = () => {
  const D = 864e5, h = new Date(); if (h.getHours() >= 9) h.setHours(9, 0, 0, 0); // antes de las 9, lo de «hoy» no puede quedar en el futuro
   let n = 0; const clientes = [], movs = [], t = (d, m = 0) => h.getTime() - d * D + m * 6e4;
  const c = (nombre, paga = 'quincena') => { const x = { id: 'e' + clientes.length, nombre, tel: '', paga }; clientes.push(x); return x.id; };
  const fio = (cid, d, m, ...I) => { const items = I.map(([n, q, u]) => ({ n, p: n.replace(/^(\d+|un|una|dos|tres|media) /, '').replace(/s$/, ''), q, ...(q > 1 ? { u } : {}), c: Math.round(q * u) })); movs.push({ id: 'm' + ++n, no: n, cid, tipo: 'fio', c: items.reduce((a, x) => a + x.c, 0), nota: items.map(x => x.n).join(', '), items, t: t(d, m) }); };
  const pago = (cid, d, m, q) => movs.push({ id: 'm' + ++n, no: n, cid, tipo: 'pago', c: q * 100, nota: '', t: t(d, m) });
  const marta = c('Doña Marta'), chepe = c('Don Chepe', 'semana'), lupe = c('la Lupita del 3'), beto = c('Beto el del taller', 'semana'), wendy = c('Seño Wendy'), otto = c('Don Otto', 'mes'), ana = c('Ana López');
  fio(otto, 38, 5, ['un cilindro de gas', 1, 12500]); fio(marta, 33, 0, ['2 libras de frijol', 2, 900], ['un cartón de huevos', 1, 3800]); fio(wendy, 26, 0, ['pañales', 1, 4500]); pago(marta, 20, 10, 56); fio(chepe, 19, 0, ['3 jugos', 3, 1200]); fio(ana, 15, 0, ['recarga', 1, 2500]); pago(chepe, 13, 0, 36); fio(marta, 12, 0, ['3 jugos', 3, 1200]); pago(wendy, 10, 0, 20); fio(beto, 9, 0, ['3 cervezas', 3, 1200]); pago(ana, 8, 0, 25); fio(lupe, 6, 0, ['2 aguas', 2, 500], ['pan', 1, 500]); pago(marta, 5, 0, 36); fio(beto, 4, 0, ['tortillas', 1, 500]); fio(marta, 3, 0, ['un cartón de huevos', 1, 3800]); fio(chepe, 2, 0, ['jabón', 1, 650], ['2 jugos', 2, 1200]); fio(lupe, 1, 0, ['2 aguas', 2, 500]); fio(marta, 0, -40, ['2 aguas', 2, 500], ['pan', 1, 500]); pago(beto, 0, -20, 20);
  return { tienda: 'Tienda Rosita', clientes, movs, avisos: false };
};
