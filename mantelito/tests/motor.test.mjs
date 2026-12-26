import test from 'node:test'; import assert from 'node:assert/strict';
import { JUEGOS, NIVEL_MAX, MONEDAS, nuevoJuego, actual, toca, avanza, ajusta, suma, azar, tresDeHoy, sirven, pareja, libres, gemela, limpia, tramo } from '../www/js/juegos.js';
import { REFRANES } from '../www/js/refranes.js'; import { PASOS } from '../www/js/pasos.js'; import { NOVELA, ESTAMPAS } from '../www/js/novela.js'; import { PRIVACIDAD } from '../www/js/privacidad.js'; import { SOPAS } from '../www/js/sopas.js'; import { TEXTOS } from '../www/js/textos.js'; import { DIBUJOS } from '../www/js/objetos.js'; import { DIBUJOS as BORDADOS, LUGARES } from '../www/js/cuadra.js';
const L = ['es', 'en', 'ko'];
test('todo juego se puede terminar, a cualquier nivel, guardando tras cada toque', () => {
  const r = azar(7);
  for (const j of JUEGOS) for (let n = 1; n <= NIVEL_MAX; n++) for (const i of L) for (const m of Object.keys(MONEDAS)) for (let s = 0; s < 6; s++) {
    let e = nuevoJuego(j, n, s * 97 + n, i, m), fin = false, t = 0;
    while (!fin) {
      e = JSON.parse(JSON.stringify(e)); const q = actual(e); assert.ok(t++ < 5000, j);
      if (q.hecho) { fin = avanza(e); continue; }
      if (j === 'cartas') { const v = sirven(q), i = v[Math.floor(r() * v.length)]; assert.ok(v.length, 'mesa sin salida'); if (r() < .1) { toca(e, i); toca(e, q.cols.findIndex((c, k) => c.length && k !== i && k !== pareja(q, i))); if (q.toma != null) toca(e, q.toma); continue; } const k = pareja(q, i); toca(e, i); toca(e, k); continue; }
      if (j === 'fichas') { const l = libres(q), i = l.find(i => l.includes(gemela(q, i))); assert.ok(i != null, 'mesa sin salida'); if (r() < .1) { toca(e, 'pista'); toca(e, l[0]); toca(e, l[1]); if (q.toma != null) toca(e, q.toma); continue; } toca(e, i); toca(e, gemela(q, i)); continue; }
      if (j === 'sopa') { const i = q.palabras.findIndex((_, i) => !q.halladas.some(h => h[2] === i)), [a, b] = q.sitios[i]; assert.equal(tramo(q, a, b).map(c => q.letras[c]).join(''), limpia(q.palabras[i])); if (r() < .1) { toca(e, 'pista'); assert.equal(q.pista, a); toca(e, 0); toca(e, 1); if (q.toma != null) toca(e, q.toma); continue; } toca(e, a); toca(e, b); continue; }
      if (j === 'parejas') { const i = q.cartas.findIndex((_, i) => !q.fuera.includes(i)); if (r() < .3) { toca(e, i); toca(e, q.cartas.findIndex((k, x) => !q.fuera.includes(x) && k !== q.cartas[i])); continue; } toca(e, i); toca(e, q.cartas.findIndex((k, x) => x !== i && k === q.cartas[i])); continue; }
      if (r() < .15 && j !== 'vuelto') toca(e, 'fase' in q && r() < .2 && j !== 'alacena' ? 'fase' : [q.op, q.puesto, q.puertas?.map((_, k) => k), q.despues].find(Boolean)[0]);
      else if (q.fase === 'mira') toca(e, 'fase');
      else if (j === 'refran') toca(e, q.i); else if (j === 'pasos') toca(e, q.orden[q.van]); else if (j === 'mandado') toca(e, q.lista.find(k => !q.tiene.includes(k)));
      else if (j === 'alacena') toca(e, q.puertas.indexOf(q.pide[q.van])); else if (j === 'cambio') toca(e, q.nuevo);
      else { const f = q.total - suma(q); f < 0 ? toca(e, 'quitar') : toca(e, MONEDAS[m].piezas.filter(x => x <= f).at(-1)); }
    }
    const v = ajusta(n, e); assert.ok(v >= 1 && v <= NIVEL_MAX);
  }
});
test('las opciones nunca tienen dos respuestas correctas', () => { for (const i of L) for (let s = 0; s < 400; s++) for (const q of nuevoJuego('refran', 1 + s % 8, s, i, 'GTQ').rondas) { const f = q.op.map(k => REFRANES[i][k][1]); assert.equal(new Set(f).size, f.length); assert.ok(q.op.includes(q.i)); } });
test('los tres idiomas traen lo mismo', () => {
  const forma = o => Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'cosas').map(([k, v]) => [k, v && typeof v === 'object' && !Array.isArray(v) ? forma(v) : typeof v]).sort());
  for (const i of L) assert.equal(PRIVACIDAD[i].partes.length, PRIVACIDAD.es.partes.length);
  for (const i of L) { assert.deepEqual(forma(TEXTOS[i]), forma(TEXTOS.es)); assert.deepEqual(Object.keys(TEXTOS[i].cosas).sort(), Object.keys(DIBUJOS).sort()); assert.equal(PASOS[i].length, PASOS.es.length); assert.equal(NOVELA[i].length, NOVELA.es.length);
    for (const c of NOVELA[i]) { assert.equal(c.op.length, 2, c.titulo); assert.ok(c.texto && c.pregunta); } for (const p of PASOS[i]) assert.ok(p.pasos.length >= 4 && new Set(p.pasos).size === p.pasos.length, p.titulo); for (const x of REFRANES[i]) assert.ok(x.length === 2 && x[0] && x[1], x.join()); assert.equal(new Set(REFRANES[i].map(x => x[0])).size, REFRANES[i].length); }
  assert.equal(ESTAMPAS.length, NOVELA.es.length); for (const k of ESTAMPAS) assert.ok(BORDADOS[k], k); assert.equal(LUGARES.length, 20); for (const q of LUGARES) for (const k of q.op) assert.ok(BORDADOS[k], k);
});
test('las sopas caben en la cuadrícula', () => { for (const i of L) { assert.equal(SOPAS[i].length, SOPAS.es.length); for (const [t, p] of SOPAS[i]) { assert.ok(p.length === 10 && new Set(p).size === 10, t); assert.ok(p.filter(x => x.length <= (i === 'ko' ? 5 : 6)).length >= 5, t); } } });
test('no se promete salud en ninguna parte', () => { const t = JSON.stringify([TEXTOS, NOVELA, PASOS, SOPAS], (k, v) => typeof v === 'function' ? v.toString() : v); assert.doesNotMatch(t, /alzh|demenc|dementia|치매|cognitiv|인지|entren[ae]|brain|cerebro|두뇌|preven|예방|mejora su memoria|기억력/i); });
test('cada día trae tres juegos distintos y en dos semanas salen los diez', () => { const v = new Set(); for (let d = 0; d < 60; d++) { const t = tresDeHoy(d); assert.equal(new Set(t).size, 3, d + ' ' + t); if (d < 14) t.forEach(x => v.add(x)); } assert.equal(v.size, 10); });
