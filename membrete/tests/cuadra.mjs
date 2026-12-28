// La segunda cuenta de la hoja: acepta miles de hojas buenas y rechaza las alteradas. Uso: node tests/cuadra.mjs [cuántas]
import { chromium, abrir, srv } from './base.mjs';
const b = await chromium.launch(), p = await abrir(b), r = await p.evaluate(async n => {
  const { acomodar, cuadra, cargar } = await import('/js/hoja.js'), { MONEDAS, totales } = await import('/js/core.js'); await cargar('가');
  const az = k => Math.floor(Math.random() * k), mon = Object.keys(MONEDAS), neg = { nombre: 'Taller', letra: 'T1', tinta: 'azul', giro: '', tel: '', dir: '' }; let buenas = 0, malas = 0, pasaron = 0; const ej = [];
  for (let i = 0; i < n; i++) {
    const m = mon[az(mon.length)], lineas = Array.from({ length: 1 + az(i % 9 ? 6 : 40) }, (_, k) => ({ d: 'Cosa ' + k, c: az(3) ? 1 + az(30) : (1 + az(9000)) / 1000, p: az(8) ? az(MONEDAS[m].d ? 900000 : 9000) * (MONEDAS[m].d ? 1 : 100) : null }));
    const d = { id: 'x', tipo: 'cot', num: 1, fecha: '2026-12-23', idioma: ['es', 'en', 'ko'][i % 3], mon: m, cli: { n: 'Ana' }, trabajo: 'Obra', nota: '', c: { ant: 50 }, lineas, desc: az(3) ? 0 : az(50000), descp: az(4) ? 0 : 1 + az(100) }, a = acomodar(d, neg);
    if (cuadra(a, d)) buenas++; else ej.push(JSON.stringify([m, lineas, d.desc]));
    // Se quita un renglón, se cambia un precio o se cambia el total impreso
    const con = lineas.filter(l => l.p != null && Math.round(l.p * l.c) > 100); if (!con.length) continue; const l = con[az(con.length)]; let a2 = structuredClone(a), d2 = structuredClone(d); const q = 'r' + lineas.indexOf(l);
    if (i % 3 === 0) a2.pags = a2.pags.map(g => g.filter(o => o.q !== q)); else if (i % 3 === 1) d2.lineas[lineas.indexOf(l)].p += Math.ceil(200 / Math.min(1, l.c)); // que de verdad cambie el importe
    else a2.pags.flat().find(o => o.f === 'TN').s += '7';
    malas++; if (cuadra(a2, d2)) { pasaron++; ej.push('pasó: ' + i % 3 + JSON.stringify([m, l])); }
    const rec = { ...d, tipo: 'rec', monto: totales(d).total, lineas: [], concepto: 'Obra', forma: 'tr' }, ar = acomodar(rec, neg); if (!cuadra(ar, rec)) ej.push('recibo ' + m + rec.monto); if (cuadra(ar, { ...rec, monto: rec.monto + 100 })) ej.push('recibo alterado');
  }
  return { buenas, malas, pasaron, ej: ej.slice(0, 5), mal: ej.length };
}, +process.argv[2] || 3000);
console.log(JSON.stringify(r)); await b.close(); srv.close(); process.exit(r.mal ? 1 : 0);
