// 2000 cuerpos al azar; van en tres archivos para que corran a la vez
import test from 'node:test'; import { cuerpos } from './revisar.mjs';
test('cuerpos distintos a la talla (±15 %), 2 de 3', () => cuerpos(1007));
