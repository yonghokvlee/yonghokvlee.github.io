// Quinta vuelta: frases escritas a ciegas por otra persona. Lo que no se dice como orden sino como se cuenta.
import test from 'node:test'; import assert from 'node:assert/strict';
import { oirTodo } from '../www/js/mostrador.js'; import { precioRaro } from '../www/js/oreja.js'; import { llaveDe } from '../www/js/estante.js';
const N = ['Doña Marta', 'Don Chepe', 'Seño Lucky', 'Juan', 'Juan Carlos', 'Kevin', 'Rosa López', 'Beto', 'Mary', 'Peter', '마르타', '영희'].map((nombre, i) => ({ id: 'c' + i, nombre })), P = {};
for (const [k, v] of Object.entries({ agua: 5, pan: 1, leche: 9, 'libra frijol': 8, 'carton huevos': 38, jabon: 7.5, cerveza: 12, tortrix: 2, soda: 5, bread: 1, milk: 9, eggs: 1.5, 콜라: 5, 빵: 1, 우유: 9 })) P[llaveDe(k)] = v * 100;
const mem = k => P[llaveDe(k)] || 0, lee = (x, l) => { const r = precioRaro(oirTodo([x], N, l, mem, new Date(2026, 11, 26, 10)), mem); return r.que !== 'apunte' ? r.que : r.R.map(r => `${r.cliente?.nombre || '+' + r.nombre} ${(r.tipo === 'pago' ? -1 : 1) * r.centavos / 100}${r.hace ? ' h' + r.hace : ''}${r.duda && !r.porA ? ' ?' : ''}`).join(', '); };
const casos = (l, s) => { for (const y of s.trim().split('\n')) { const [x, e] = y.split('|').map(z => z.trim()); test(x, () => assert.equal(lee(x, l), e)); } };
casos('es', `
Don Chepe hoy llevó dos cervezas y pagó 100|Don Chepe 24, Don Chepe -100
Hoy Rosa López se llevó cuatro aguas|Rosa López 20
Juan Carlos me debía 30 y ya me los pagó|Juan Carlos -30
doña marta debia 50 pago 30 quedan 20|Doña Marta -30
Don Chepe debe 50 y pagó 30|Don Chepe 50, Don Chepe -30
Juan Carlos llevó leche, pan y huevos|Juan Carlos 11.5 ?
don chepe dijo que manana paga 50|nada
Kevin dijo que me paga mañana 2 aguas|Kevin 10
el 15 de este mes juan carlos abono 75|Juan Carlos -75 h11
doña marta un veinticinco de queso|Doña Marta 25
beto llevo cinco pero pago tres cervezas|Beto 60, Beto -36
Seño Lucky llevó dos leches pero pagó una|Seño Lucky 18, Seño Lucky -9
beto trajo los 20 de ayer|Beto -20
antier beto llevo dos cervezas y hoy pago 12|Beto 24 h2 ?, Beto -12 h2 ?
Doña Marta hizo un abono de cincuenta quetzales|Doña Marta -50
Mary devolvió una leche|Mary -9
Mary pagó la leche|Mary -9
Kevin se llevó un par de aguas|Kevin 10
don Chepe se llevó otra cerveza|Don Chepe 12
Al Juan apúntele una cerveza|Juan 12
Doña Marta mandó al niño por una leche y tres panes|Doña Marta 12
rosa lopez libra y media de frijol|Rosa López 12
seño lucky un carton y medio de huevos|Seño Lucky 57
marta dos libras y media de frijol a 8|Doña Marta 20
seño lucky dos docenas de panes|Seño Lucky 24
Seño Lucky, 2 leches y media docena de panes|Seño Lucky 24
beto una docena de tortrix|Beto 24
Doña Marta llevó 5 cervezas y pagó 30|Doña Marta 60, Doña Marta -30
Buenos días, doña Marta quiere fiadas dos libras de frijol|Doña Marta 16
Don Chepe le bajo 50 a su cuenta|Don Chepe -50
el 15 doña marta pago 80|Doña Marta -80 h11
kevin devolvio 2 aguas y pago 10|Kevin -10, Kevin -10
marta dice que le apunte cuatro huevos a uno cincuenta|Doña Marta 6
ponele a don chepe tres cervezas ah no solo dos|Don Chepe 24
rosa lopez no pago nada llevo una leche|Rosa López 9
juan iba a pagar 50 pero solo pago 30|Juan -30
Fiame dos aguas para Beto|Beto 10
Le vendí a Mary tres jabones|Mary 22.5
Póngale otras dos cervezas a don Chepe|Don Chepe 24
Kevin va a llevar un jaboncito|Kevin 7.5
Doña Marta lleva dos pancitos y una lechita|Doña Marta 11
Doña Marta trajeron raras dos libras de frijol|Doña Marta 2 ?
Cincuenta quetzales abonó Beto|Beto -50
Vino Juan y se llevó un jabón|Juan 7.5
doña marta abono 100 quedo debiendo 50|Doña Marta -100
Don Chepe se llevó una cerveza y pagó la de ayer|Don Chepe 12 ?
Beto canceló su cuenta y se llevó dos tortrix|Beto 0, Beto 4
Mary cambió una leche por dos panes|Mary 3 ?
El 24 Doña Marta llevó dos cervezas|Doña Marta 24 h2
Beto llevó tres cervezas, no, cuatro|Beto 48
Poneme dos tortrix a la cuenta de Beto|Beto 4
Al Kevin le di dos cervezas|Kevin 24
fijate que Doña Marta tres Cocas de a doce y una docena de huevos a dieciocho|Doña Marta 54
Peter pagó 25 de los 60 que debe|Peter -25`);
casos('en', `
Mary paid 30 and took a milk|Mary -30, Mary 9
Kevin took a soda and paid 5|Kevin 5, Kevin -5
Juan put 40 towards his bill|Juan -40
Mary owes me for two milks|Mary 18
Write down five breads for Seño Lucky|Seño Lucky 5
Lend Beto 50|Beto 50
A guy named Tony took two beers for 24|+Tony 24
Beto took bread, milk and eggs|Beto 11.5 ?
Give Peter two sodas and put it on his account|Peter 10
Mary took two milks but paid for one|Mary 18, Mary -9
Peter bought a dozen eggs|Peter 18
Mary half a dozen eggs|Mary 9
Juan got a couple of sodas|Juan 10
Peter returned a milk|Peter -9
Peter had a soda, a bread and four eggs|Peter 12
Seño Lucky bought a carton of eggs for 38|Seño Lucky 38
Tom from the hostel took two sodas|+Tom 10
Marta sent her son for a milk|Doña Marta 9
Mary took a soda, no wait, two sodas|Mary 10
Kevin put down 10 on his tab|Kevin -10
Don Chepe wants a beer, I'll charge him 12|Don Chepe 12
I lent Kevin 50|Kevin 50`);
casos('ko', `
마르타 내일 50 준대|nada
영희 휴지 7케찰하고 빵 두 개|영희 9
영희 콜라 한 개랑 과자 5케찰|영희 10
마르타 계란 열 개 한 개에 1.5|마르타 15
영희 빵 다섯 개랑 우유 하나|영희 14
영희가 어제 우유 하나 가져갔어|영희 9 h1
마르타 콜라 두 캔이요|마르타 10
마르타한테 빵 열 개 달아 놔|마르타 10
영희 앞으로 콜라 한 병 적어줘|영희 5
케빈 콜라 두 개|+케빈 10
마르타 콜라 5 빵 1 계란 38|마르타 44 ?
마르타 맥주 세 병에 36|마르타 36
마르타 우유 하나 반품|마르타 -9
마르타 50 내고 콜라 두 개 가져갔어|마르타 -50, 마르타 10
피터 우유 하나 20 갚고|+피터 9, +피터 -20
마르타 식용유 28 우유 하나|마르타 37
영희가 라면 두 개 개당 12|영희 24
후안 카를로스 20 갚음|+후안 카를로스 -20
케빈이 콜라 하나 빵 두 개 가져갔어|+케빈 7
메리 콜라 한 박스 60|+메리 60
철수가 우유 한 개 가져갔어요|+철수 9
김 사장님 콜라 네 개|+김 사장님 20
오늘 아침에 영희가 빵 두 개 가져갔어요|영희 2`);
