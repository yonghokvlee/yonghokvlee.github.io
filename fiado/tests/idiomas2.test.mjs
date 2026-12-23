import test from 'node:test'; import assert from 'node:assert/strict'; import { entender } from '../www/js/parse.js';
// Tres listas en coreano e inglés escritas después de hacer el lector. Primer intento: 14/24, 15/20 y 14/20.
const L = [[['호세','마리아','김 사장님','옆집 아주머니','Mary','Mr. Carlos','Big John'], `ko|호세가 콜라 하나 가져갔어 7케찰|호세|700|fio
ko|마리아 외상 25케찰|마리아|2500|fio
ko|마리아한테 30케찰 받았어|마리아|3000|pago
ko|마리아가 50케찰 줬어|마리아|5000|pago
ko|김사장님 맥주 여섯 병 72케찰|김 사장님|7200|fio
ko|옆집 아주머니 쌀 2킬로 18.50|옆집 아주머니|1850|fio
ko|옆집 아주머니가 외상값 다 갚으셨어요|옆집 아주머니|0|pago
ko|호세 빵 5케찰이랑 우유 9케찰|호세|1400|fio
ko|호세 담배 두 갑 40|호세|4000|fio
ko|호세 이십 케찰 오십 센타보|호세|2050|fio
ko|15케찰 호세 물|호세|1500|fio
ko|호세 10케찰만 갚고 나머지는 다음에|호세|1000|pago
ko|마리아 달걀 12개 20케찰|마리아|2000|fio
en|Mary bought milk and eggs for twenty two quetzales|Mary|2200|fio
en|Mr. Carlos 2 cokes 14|Mr. Carlos|1400|fio
en|Big John three beers thirty six fifty|Big John|3650|fio
en|Mary paid me back 40|Mary|4000|pago
en|Mary paid off her tab|Mary|0|pago
en|Mary put 15 on her tab|Mary|1500|fio
en|got 20 from Mary|Mary|2000|pago
en|Mary two quetzales of bread|Mary|200|fio
en|Big John one hundred quetzales|Big John|10000|fio
en|Mary soap 6.50 and rice 9|Mary|1550|fio
en|Mary settled up|Mary|0|pago`],
[['루시아','페드로','박 과장','Lucy','Pedro','Miss Ana'], `ko|루시아 식용유 한 병 22케찰 달아줘|루시아|2200|fio
ko|페드로는 물 세 개랑 과자 하나 사갔어 24|페드로|2400|fio
ko|박과장님 라면 다섯 봉지 삼십오 케찰|박 과장|3500|fio
ko|페드로 현금으로 60케찰 냈어|페드로|6000|pago
ko|루시아가 어제 거 십 케찰 갚음|루시아|1000|pago
ko|루시아 외상 정리 완료|루시아|0|pago
ko|페드로 팔천원 아니 80케찰|페드로|8000|fio
ko|페드로 휴지 6.5|페드로|650|fio
ko|루시아 100케찰 빌려감|루시아|10000|fio
ko|박 과장 커피 두 잔 십사 케찰|박 과장|1400|fio
en|Lucy needs oil, twenty two|Lucy|2200|fio
en|Miss Ana grabbed chips 5 and soda 7|Miss Ana|1200|fio
en|Pedro still owes 80|Pedro|8000|fio
en|Pedro dropped off 60 quetzales|Pedro|6000|pago
en|Lucy borrowed a hundred|Lucy|10000|fio
en|Lucy paid half, 30|Lucy|3000|pago
en|charge Pedro 12 for coffee|Pedro|1200|fio
en|Lucy a dozen eggs eighteen quetzales|Lucy|1800|fio
en|Miss Ana paid ten quetzales and fifty cents|Miss Ana|1050|pago
en|Pedro toilet paper six fifty|Pedro|650|fio`],
[['산드라','디에고','최 사장','Sandra','Diego','Mr. Kim'], `ko|산드라 세제 한 봉지 12.5케찰 외상으로 가져감|산드라|1250|fio
ko|디에고 아이스크림 삼 케찰|디에고|300|fio
ko|최사장님이 오늘 150케찰 갚으셨어|최 사장|15000|pago
ko|산드라 45케찰 중에 20케찰 냄|산드라|2000|pago
ko|디에고 또르띠야 5케찰, 콩 9케찰|디에고|1400|fio
ko|산드라한테 받을 돈 30케찰|산드라|3000|fio
ko|디에고 돈 다 냈어|디에고|0|pago
ko|최 사장 담배 25|최 사장|2500|fio
ko|산드라 이백 케찰|산드라|20000|fio
ko|디에고 물하고 빵 십일 케찰|디에고|1100|fio
en|Sandra picked up a gas tank one forty five|Sandra|14500|fio
en|Diego is paying 25 today|Diego|2500|pago
en|Mr. Kim two packs of ramen thirteen|Mr. Kim|1300|fio
en|Sandra sugar eleven fifty|Sandra|1150|fio
en|Diego sent 100 by transfer|Diego|10000|pago
en|Sandra owes nine for beans|Sandra|900|fio
en|add 7 to Diego|Diego|700|fio
en|Mr. Kim cleared his tab|Mr. Kim|0|pago
en|Sandra three hundred and ten quetzales|Sandra|31000|fio
en|Diego water 7, bread 5|Diego|1200|fio`]];
for (const [N, F] of L) { const C = N.map((nombre, i) => ({ id: '' + i, nombre })); for (const l of F.split('\n')) { const [i, t, n, c, tipo] = l.split('|'); test(t, () => { const r = entender(t, C, i); assert.deepEqual([r.cliente?.nombre, r.tipo, +c ? r.centavos : r.todo], [n, tipo, +c || true]); }); } }
