// El teléfono se apaga a medio escribir, 2 000 veces: la agenda siempre abre con el último o el penúltimo guardado.
import test from 'node:test'; import assert from 'node:assert/strict';
const caja = new Map(); let corta = null;
globalThis.localStorage = { getItem: k => caja.get(k) ?? null, setItem: (k, t) => { if (corta !== null) { caja.set(k, t.slice(0, Math.floor(t.length * corta))); throw new Error('apagón'); } caja.set(k, t); } };
const nace = async n => import(`../www/js/almacen.js?${n}`);
test('apagones al azar', async () => {
  let r = 11; const az = () => (r = r * 48271 % 2147483647) / 2147483647; let A = await nace(0), { s, estado } = await A.carga(), firmes = 0; assert.equal(estado, 'nueva');
  for (let i = 1; i <= 2000; i++) {
    s.cit.push({ id: 'c' + i, d: '2027-01-04', h: 600, dur: 30, cli: 'x', srv: [], e: '' }); if (s.cit.length > 60) s.cit.shift();
    if (az() < 0.35) { corta = az(); await assert.rejects(A.guarda(s)); corta = null; A = await nace(i); ({ s } = await A.carga()); const u = +s.cit.at(-1)?.id.slice(1) || 0; assert.ok(u === firmes, `abrió ${u}, lo último guardado era ${firmes}`); }
    else { await A.guarda(s); firmes = i; }
  }
});
test('dos archivos dañados: no se confunde con una agenda nueva, y lo dañado queda aparte', async () => {
  let A = await nace('d1'), { s } = await A.carga(); s.cfg.listo = true; await A.guarda(s); await A.guarda(s); const a = caja.get('silla-a').slice(0, -30), b = caja.get('silla-b').slice(0, -90); caja.set('silla-a', a); caja.set('silla-b', b);
  A = await nace('d2'); const r = await A.carga(); assert.equal(r.estado, 'danada'); assert.equal(r.crudo.length, 2); assert.equal(caja.get('silla-rota-a'), a); assert.ok(r.leido.s.cit.length > 30);
  await A.guarda(r.leido.s); await A.guarda(r.leido.s); assert.equal(caja.get('silla-rota-b'), b); A = await nace('d3'); assert.equal((await A.carga()).estado, 'bien');
  caja.delete('silla-a'); caja.delete('silla-b'); A = await nace('d4'); assert.equal((await A.carga()).estado, 'danada');
});
test('si el guardado falla, avisa', async () => { const A = await nace('z'), { s } = await A.carga(); corta = 0.5; await assert.rejects(A.guarda(s)); corta = null; });
