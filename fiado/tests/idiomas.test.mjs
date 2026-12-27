import test from 'node:test'; import assert from 'node:assert/strict'; import { entender } from '../www/js/parse.js';
const C = ['Martha', 'Doña Marta', 'Don Chepe', '마르타', '김 사장님', '호세', '이가영', '카를로스'].map((nombre, i) => ({ id: '' + i, nombre }));
const f = `en|Martha, two waters, fifteen|Martha|1500|fio
en|Martha two waters fifteen quetzales|Martha|1500|fio
en|Don Chepe paid twenty|Don Chepe|2000|pago
en|Martha paid it all|Martha|0|pago
en|Don Chepe owes me thirty-five|Don Chepe|3500|fio
en|Martha took bread for five fifty|Martha|550|fio
en|Doña Marta a hundred and twenty five quetzales|Doña Marta|12500|fio
en|Martha gave me fifty bucks|Martha|5000|pago
en|Martha 3 beers 36|Martha|3600|fio
en|Doña Marta dos aguas quince|Doña Marta|1500|fio
ko|마르타 물 두 개 15케찰|마르타|1500|fio
ko|마르타 물 2개 십오 케찰|마르타|1500|fio
ko|마르타가 빵 5케찰 외상|마르타|500|fio
ko|마르타 20 갚았어|마르타|2000|pago
ko|김 사장님이 맥주 세 병 36|김 사장님|3600|fio
ko|김 사장님 전부 갚았어요|김 사장님|0|pago
ko|호세는 계란 한 판 삼십팔 케찰|호세|3800|fio
ko|호세 백이십오 케찰 갚음|호세|12500|pago
ko|이가영 우유 9.50|이가영|950|fio
ko|카를로스 충전 10 케찰|카를로스|1000|fio
ko|호세 쌀 1,250케찰|호세|125000|fio
ko|호세 라면 오 케찰|호세|500|fio
ko|Doña Marta 물 15|Doña Marta|1500|fio`.split('\n').map(l => l.split('|'));
for (const [i, t, n, c, tipo] of f) test(`${i}: ${t}`, () => { const r = entender(t, C, i); assert.deepEqual([r.cliente?.nombre, r.centavos, r.tipo], [n, +c, tipo]); if (+c === 0) assert.ok(r.todo); });
test('nombres coreanos distintos no se confunden', () => { const r = entender('이가은 물 5케찰', C, 'ko'); assert.equal(r.cliente, null); assert.equal(r.nombre, '이가은'); });
