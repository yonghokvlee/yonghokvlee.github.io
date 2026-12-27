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
  A = await nace('d2'); const r = await A.carga(); assert.equal(r.estado, 'danada'); assert.equal(r.crudo.length, 2); assert.equal(caja.get('silla-rota-a'), a); assert.ok(r.leido[0].s.cit.length > 30);
  await A.guarda(r.leido[0].s); assert.equal(caja.get('silla-rota-b'), b); A = await nace('d3'); assert.equal((await A.carga()).estado, 'bien');
  caja.delete('silla-a'); caja.delete('silla-b'); A = await nace('d4'); assert.equal((await A.carga()).estado, 'danada');
});
test('si el guardado falla, avisa', async () => { const A = await nace('z'), { s } = await A.carga(); corta = 0.5; await assert.rejects(A.guarda(s)); corta = null; });
test('si lo más nuevo se dañó, se abre lo anterior y lo dañado se aparta antes de que otro guardado lo pise', async () => {
  caja.clear(); let A = await nace('n1'), { s } = await A.carga(); s.cfg.listo = true; for (const i of [1, 2]) { s.cli.push({ id: 'p' + i, n: 'Ana ' + i, tel: '', nota: '' }); s.cit.push({ id: 'c' + i, d: '2027-01-0' + i, h: 600, dur: 30, cli: 'p' + i, srv: [], e: '' }); await A.guarda(s); }
  const k = JSON.parse(caja.get('silla-a')).cuando > JSON.parse(caja.get('silla-b')).cuando || !caja.get('silla-b').includes('Ana 2') ? 'silla-a' : 'silla-b'; caja.set(k, caja.get(k).slice(0, -20));
  A = await nace('n2'); const r = await A.carga(); assert.equal(r.estado, 'recuperada'); assert.equal(r.s.cit.length, 1); for (let i = 0; i < 3; i++) await A.guarda(r.s); const l = await A.apartadas(); assert.equal(l.length, 1); assert.equal(l[0].s.cit.length, 2);
});
