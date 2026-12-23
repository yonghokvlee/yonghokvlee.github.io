import test from 'node:test'; import assert from 'node:assert/strict'; import { entender } from '../www/js/parse.js';
// Seis listas en coreano e inglés escritas después de hacer el lector. Primer intento: 14/24, 15/20, 14/20, 25/30, 13/20 y 24/30 (esta con español).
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
en|Diego water 7, bread 5|Diego|1200|fio`],
[['파블로','카르멘','이 부장','앞집 할머니','Rosa','Luis','Mrs. Perez','Tony'], `ko|파블로 음료수 두 개 14케찰 외상|파블로|1400|fio
ko|카르멘이 방금 25케찰 입금했어|카르멘|2500|pago
ko|이부장님 소주 한 병이랑 안주 해서 95케찰|이 부장|9500|fio
ko|앞집 할머니 계란 열 개 십팔 케찰|앞집 할머니|1800|fio
ko|앞집 할머니께서 40케찰 주고 가셨어|앞집 할머니|4000|pago
ko|파블로 오늘도 외상 12케찰|파블로|1200|fio
ko|카르멘 설탕 1킬로 9케찰 50센타보|카르멘|950|fio
ko|파블로 앞으로 30케찰 달아놔|파블로|3000|fio
ko|이 부장 담배값 28케찰 냈습니다|이 부장|2800|pago
ko|카르멘 전액 갚음|카르멘|0|pago
ko|파블로 충전 카드 50|파블로|5000|fio
ko|카르멘한테 이십오 케찰 빌려줬어|카르멘|2500|fio
ko|파블로 절반만 갚았어 35케찰|파블로|3500|pago
ko|카르멘 쌀 콩 기름 다 해서 63케찰|카르멘|6300|fio
ko|이 부장 백오십 케찰 갚았습니다|이 부장|15000|pago
en|Rosa gave 30|Rosa|3000|pago
en|Rosa three pounds of sugar fifteen quetzales|Rosa|1500|fio
en|Luis owes me 45 for beer|Luis|4500|fio
en|Mrs. Perez paid everything she owed|Mrs. Perez|0|pago
en|Tony just paid 60 bucks|Tony|6000|pago
en|Tony cigarettes twenty five|Tony|2500|fio
en|put 18 on Luis's tab|Luis|1800|fio
en|Luis is taking two waters for 10|Luis|1000|fio
en|Rosa bread 5, cheese 18 and cream 8|Rosa|3100|fio
en|Mrs. Perez a hundred and twenty for gas|Mrs. Perez|12000|fio
en|Tony gave me fifty towards his debt|Tony|5000|pago
en|Rosa phone credit 25|Rosa|2500|fio
en|Luis paid 20 of the 50 he owes|Luis|2000|pago
en|Tony tortillas 3.75|Tony|375|fio
en|collect 40 from Rosa, she paid|Rosa|4000|pago`],
[['안드레아','루벤','정 과장','꽃집 언니','Andrea','Ruben','Miss Lopez','Steve'], `ko|안드레아 물티슈 하나 11케찰이요|안드레아|1100|fio
ko|루벤 이번 주 외상값 85케찰 받음|루벤|8500|pago
ko|정과장 라면이랑 김치 42케찰 외상 추가|정 과장|4200|fio
ko|꽃집 언니 사이다 세 캔 이십일 케찰|꽃집 언니|2100|fio
ko|꽃집 언니가 10케찰 먼저 줬어요|꽃집 언니|1000|pago
ko|루벤 맥주 두 병에 24케찰|루벤|2400|fio
ko|안드레아가 15케찰 덜 냈어|안드레아|1500|fio
ko|정 과장 오늘 다 정산했어|정 과장|0|pago
ko|루벤 외상 빵 6케찰 치즈 14케찰|루벤|2000|fio
ko|안드레아 남은 돈 35케찰 다 줬어|안드레아|3500|pago
en|Andrea wants a soda, seven quetzales|Andrea|700|fio
en|Ruben came by and paid 35|Ruben|3500|pago
en|Miss Lopez two bags of rice at 9 each|Miss Lopez|1800|fio
en|Steve will pay Friday, 22 for beer|Steve|2200|fio
en|Andrea's tab, add 16|Andrea|1600|fio
en|Steve paid in full|Steve|0|pago
en|Ruben diapers eighty five|Ruben|8500|fio
en|Miss Lopez still has to pay 40|Miss Lopez|4000|fio
en|Steve handed over 100|Steve|10000|pago
en|Ruben one coffee 5.50 one bread 2|Ruben|750|fio`],
[['Doña Irma','Don Tono','Seño Vicky','Walter','Doña Chayo','El Canche','마르코','엘레나','윤 대리','Emma','George','Mrs. Ruiz'], `es|Doña Irma 2 libras de frijol 14 1 aceite 22|Doña Irma|3600|fio
es|Don Tono un litro de leche 12 y media libra de queso 16|Don Tono|2800|fio
es|Seño Vicky llevó 3 gaseosas a 6 cada una|Seño Vicky|1800|fio
es|Walter cigarros 5 fósforos 2 dulces 3|Walter|1000|fio
es|Doña Chayo me trajo veinticinco quetzales|Doña Chayo|2500|pago
es|El Canche se llevó una libra de carne, treinta y cinco|El Canche|3500|fio
es|Doña Irma sopas maruchan 4 a 5 quetzales|Doña Irma|2000|fio
es|Walter canceló todo lo que debía|Walter|0|pago
es|Don Tono jabón 7.50 cloro 9.50|Don Tono|1700|fio
es|Seño Vicky pasó dejando 15|Seño Vicky|1500|pago
es|El Canche cincuenta de gasolina|El Canche|5000|fio
es|Doña Chayo aguacates cuatro por diez|Doña Chayo|1000|fio
ko|마르코 과자 세 봉지 십오 케찰|마르코|1500|fio
ko|엘레나 샴푸 28 비누 7|엘레나|3500|fio
ko|윤대리님 저녁에 50케찰 갚으심|윤 대리|5000|pago
ko|마르코 물 4케찰 빵 6케찰 우유 10케찰|마르코|2000|fio
ko|엘레나 외상 갚으러 와서 45케찰 냈어|엘레나|4500|pago
ko|윤 대리 치킨 백이십 케찰 달아줘|윤 대리|12000|fio
ko|마르코 콜라 큰 거 16케찰|마르코|1600|fio
ko|엘레나가 전부 계산했어요|엘레나|0|pago
en|Emma shampoo 28, soap 7|Emma|3500|fio
en|George ran up 65 in beer|George|6500|fio
en|Mrs. Ruiz sent 80 with her son|Mrs. Ruiz|8000|pago
en|Emma has paid 25|Emma|2500|pago
en|George four eggs six quetzales|George|600|fio
en|Mrs. Ruiz corn flour thirteen fifty|Mrs. Ruiz|1350|fio
en|Emma chicken 32 rice 9|Emma|4100|fio
en|George owes nothing now, he paid 90|George|9000|pago
en|Mrs. Ruiz a bag of charcoal twenty|Mrs. Ruiz|2000|fio
en|Emma three sodas at 6 each|Emma|1800|fio`],
// Como escribe los números el dictado del teléfono (formatos supuestos)
[['Doña Marta','Don Chepe','Kevin','마리아','Mary'], `es|doña marta 2 aguas Q15|Doña Marta|1500|fio
es|doña marta 2 aguas 15:50|Doña Marta|1550|fio
es|doña marta 2 aguas $15|Doña Marta|1500|fio
es|doña marta 2 aguas 15 quetzales con 50 centavos|Doña Marta|1550|fio
es|doña marta 2 aguas Q15.50|Doña Marta|1550|fio
es|doña marta 2 aguas 15,50|Doña Marta|1550|fio
es|don chepe huevos Q1,250|Don Chepe|125000|fio
es|don chepe huevos Q1,250.50|Don Chepe|125050|fio
es|don chepe pagó Q200.00|Don Chepe|20000|pago
es|don chepe pagó 1000 quetzales|Don Chepe|100000|pago
es|kevin 1/2 libra de queso 16|Kevin|1600|fio
es|kevin media libra de queso 16 quetzales.|Kevin|1600|fio
es|Kevin. Coca. 7.|Kevin|700|fio
es|Kevin 1 L de leche 12|Kevin|1200|fio
es|kevin 2 lb de frijol Q 14|Kevin|1400|fio
es|kevin una coca 7 GTQ|Kevin|700|fio
es|Kevin Tigo 25|Kevin|2500|fio
es|kevin 7 up 6|Kevin|600|fio
es|kevin una 7up 6 quetzales|Kevin|600|fio
ko|마리아 물 2개 15 케찰|마리아|1500|fio
ko|마리아 물 두 개 15 K 찰|마리아|1500|fio
ko|마리아 물 2개 15 캐찰|마리아|1500|fio
ko|마리아 물 2개 십오캐찰|마리아|1500|fio
ko|마리아 물 2개 Q15|마리아|1500|fio
ko|마리아 물 2개 15 게찰|마리아|1500|fio
ko|마리아 물 2개 1,250케찰|마리아|125000|fio
en|mary 2 waters $15|Mary|1500|fio
en|mary 2 waters 15 ketchals|Mary|1500|fio
en|mary 2 waters 15 kettles|Mary|1500|fio
en|mary 2 waters 15:50|Mary|1550|fio
en|mary paid $20.00|Mary|2000|pago
en|mary paid 20 quid sales|Mary|2000|pago
es|Kevin total cuetro cincuenta|Kevin|450|fio
es|Kevin vino a pagr 20|Kevin|2000|pago
es|Kevin abno 30 con 50|Kevin|3050|pago
es|Kevin cuatro huevos total sis quetzales|Kevin|600|fio
es|Kevin pavo 50|Kevin|5000|fio
es|Kevin cuatro aguas y dos tortrix veintiséis quetzales|Kevin|2600|fio
es|Don Chepe 3 cocas 21 y pagó 20|Don Chepe|100|fio
es|Kevin pan 12 y dejó 20|Kevin|800|pago
es|Kevin debía 50 pagó 20|Kevin|2000|pago
es|Kevin de los 50 pagó 20|Kevin|2000|pago
es|Kevin llevó leche quince pero solo dio diez|Kevin|500|fio
en|Mary 3 beers 36 and paid 30|Mary|600|fio
en|Mary bread 12 but only gave me 10|Mary|200|fio
en|Mary of the 50 paid 20|Mary|2000|pago
ko|마리아 콜라 21케찰인데 20케찰 냄|마리아|100|fio
ko|마리아 외상 45케찰 중에 20케찰 냄|마리아|2000|pago`],
[['Doña Tere','Don Rigo','Seño Paola','Wilmer','Los Pérez','La Güera','Ingrid','루이스','파트리샤','강 이사','Brenda','Mr. Lee','Oscar'], `es|Doña Tere un atado de leña quince quetzales|Doña Tere|1500|fio
es|Don Rigo se llevó dos cubetazos de cerveza ciento veinte|Don Rigo|12000|fio
es|apunte a Seño Paola una maizena y dos jabones, veintitrés|Seño Paola|2300|fio
es|Wilmer me entregó cuarenta quetzales|Wilmer|4000|pago
es|Los Pérez cinco libras de papa a cuatro quetzales la libra|Los Pérez|2000|fio
es|La Güera una bolsa de churritos 3.50|La Güera|350|fio
es|Ingrid mandó cincuenta con su hija|Ingrid|5000|pago
es|Don Rigo quiere fiado un galón de agua, doce|Don Rigo|1200|fio
es|Doña Tere pagó la mitad, treinta y cinco|Doña Tere|3500|pago
es|Wilmer una gaseosa de tres litros veinticuatro|Wilmer|2400|fio
es|Ingrid tamales 20 y ponche 10|Ingrid|3000|fio
es|Seño Paola ya no debe nada, pagó todo|Seño Paola|0|pago
es|Los Pérez un quintal de maíz doscientos diez|Los Pérez|21000|fio
es|La Güera quedó debiendo seis de unas curitas|La Güera|600|fio
ko|루이스 달걀 한 판 38케찰|루이스|3800|fio
ko|파트리샤가 60케찰 보냈어|파트리샤|6000|pago
ko|강 이사 담배 한 갑 외상 28|강 이사|2800|fio
ko|루이스 타말 네 개 20케찰하고 음료 10케찰|루이스|3000|fio
ko|파트리샤 남은 외상 전부 냈습니다|파트리샤|0|pago
ko|강이사님 맥주 한 박스 백팔십 케찰|강 이사|18000|fio
ko|루이스 장작 15케찰어치|루이스|1500|fio
ko|파트리샤 절반 35케찰 갚음|파트리샤|3500|pago
en|Brenda firewood fifteen|Brenda|1500|fio
en|Mr. Lee a case of beer one hundred eighty|Mr. Lee|18000|fio
en|Oscar came in and gave 40|Oscar|4000|pago
en|Brenda five pounds of potatoes at 4 each|Brenda|2000|fio
en|Oscar tamales 20 and punch 10|Oscar|3000|fio
en|Mr. Lee doesn't owe anything, paid it all|Mr. Lee|0|pago
en|Brenda took a gallon of water, twelve|Brenda|1200|fio
en|Oscar gave back 35, half of it|Oscar|3500|pago
es|Ingrid mandó a traer pan 5|Ingrid|500|fio`]];
for (const [N, F] of L) { const C = N.map((nombre, i) => ({ id: '' + i, nombre })); for (const l of F.split('\n')) { const [i, t, n, c, tipo] = l.split('|'); test(t, () => { const r = entender(t, C, i); assert.deepEqual([r.cliente?.nombre, r.tipo, +c ? r.centavos : r.todo], [n, tipo, +c || true]); }); } }
