import test from 'node:test'; import assert from 'node:assert/strict'; import { inflateSync } from 'node:zlib';
import { comprime } from '../www/js/comprime.js';
test('lo comprimido vuelve a ser igual', () => {
  let s = 7; const az = () => (s = (s * 48271) % 2147483647) / 2147483647;
  for (const n of [0, 1, 2, 3, 257, 258, 259, 5000, 70000]) for (const q of [0, 0.02, 0.5, 1]) {
    const d = Uint8Array.from({ length: n }, () => az() < q ? Math.floor(az() * 256) : 0);
    assert.deepEqual(new Uint8Array(inflateSync(comprime(d))), d);
  }
});
