import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'fs';
globalThis.document = { documentElement: {} };
const { _D } = await import('../www/js/i18n.js');
test('tres idiomas completos y con los mismos datos', () => { for (const [k, v] of Object.entries(_D)) { assert.equal(v.length, 3, k); const h = v.map(x => (x.match(/\{\w+\}/g) || []).sort().join()); assert.ok(v.every(x => x.trim()) && h[0] === h[1] && h[1] === h[2], k); assert.ok(/[가-힣]/.test(v[2]) || k === 'horasN' || /^\{/.test(v[2]), k); } });
test('la app no usa textos que no existen', () => { const s = fs.readFileSync(new URL('../www/js/app.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('../www/js/telefono.js', import.meta.url), 'utf8'); for (const [, k] of s.matchAll(/\bt\('(\w+)'(?! \+)/g)) assert.ok(_D[k], k); });
test('no aparecen marcas de otras empresas', () => assert.doesNotMatch(JSON.stringify(_D), /pedidos ?ya|uber|rappi|didi|glovo|hugo/i));
test('la política de privacidad está completa y la página al día', async () => { const { POLITICA } = await import('../www/js/privacidad.js'), { pagina } = await import('../scripts/privacidad.mjs'); for (const x of Object.values(POLITICA)) assert.equal(x.P.length, POLITICA.es.P.length); assert.equal(fs.readFileSync(new URL('../www/privacidad.html', import.meta.url), 'utf8'), pagina()); });
