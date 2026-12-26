// Frases escritas a mano, con otras palabras que las del simulador. Formato: frase | nombre | concepto | centavos | tipo
import { entender } from '../www/js/parse.js';
const C = ['Doña Marta', 'Don Chepe', 'Seño Lucky', 'Kevin', 'Juan el del taller', 'Doña Mari', 'La Chinita', 'Doña Concha', 'Los del bus', 'Beto', 'Profe Carlos', 'Mama de Diego', 'Don Neto Tzoc', 'Nayeli'].map((nombre, i) => ({ id: '' + i, nombre }));
export const F = `Doña Marta se lleva un jugo del frutal y unos chicharrones, son dieciséis|Doña Marta||1600|fio
Don Chepe me quedó debiendo veinte quetzales|Don Chepe||2000|fio
Don Chepe quedó a deber 8|Don Chepe||800|fio
póngale a Doña Marta doce quetzales de tortillas|Doña Marta|tortillas|1200|fio
ponle 5 a Kevin de una coca|Kevin|coca|500|fio
apúntame diez de Beto|Beto||1000|fio
Beto dejó cincuenta quetzales|Beto||5000|pago
Beto dejó 20 a cuenta|Beto||2000|pago
Doña Marta ya me pagó los 45|Doña Marta||4500|pago
Doña Mari vino a dejar cien quetzales|Doña Mari||10000|pago
recibí treinta de Don Chepe|Don Chepe||3000|pago
Kevin me canceló los veinticinco|Kevin||2500|pago
Kevin me debe 35 quetzales de la semana pasada|Kevin||3500|fio
La Chinita dos libras de masa nueve quetzales|La Chinita|dos libras de masa|900|fio
Los del bus cuatro aguas y dos tortrix veintiséis quetzales|Los del bus|cuatro aguas|2600|fio
mama de Diego pañales y leche ciento diez quetzales|Mama de Diego|pañales|11000|fio
Profe Carlos un café con pan ocho cincuenta|Profe Carlos|un café|850|fio
Nayeli paquete de galletas y un yogurt Q 13.50|Nayeli|paquete de galletas|1350|fio
Nayeli, 3 tostadas, 9|Nayeli|3 tostadas|900|fio
Seño Lucky una candela 1 quetzal|Seño Lucky|una candela|100|fio
Seño Lucky queso fresco 18 quetzales y pan 5 quetzales|Seño Lucky|queso|2300|fio
Kevin pan 5 y leche 9|Kevin|pan|1400|fio
Don Neto Tzoc un saco de concentrado doscientos treinta y cinco|Don Neto Tzoc|un saco de concentrado|23500|fio
juan el del taller un tambo de gas ciento cuarenta y cinco quetzales|Juan el del taller|un tambo de gas|14500|fio
Doña Concha 2 lb de azúcar 11|Doña Concha|azúcar|1100|fio
Doña Concha 12 huevos 20|Doña Concha|12 huevos|2000|fio
Doña Concha una docena de huevos veintidós|Doña Concha|una docena de huevos|2200|fio
Doña Concha media docena de huevos once|Doña Concha|media docena de huevos|1100|fio
don chepe un sixpack cuarenta y cinco|Don Chepe|un sixpack|4500|fio
don chepe un octavo de quetzalteca 15|Don Chepe|quetzalteca|1500|fio
cóbrele quince a Beto|Beto||1500|fio
Beto quince|Beto||1500|fio
quince Beto|Beto||1500|fio
Beto recarga Tigo 25|Beto|recarga|2500|fio
Beto recarga de 10 paga 11|Beto|recarga|1100|fio
Doña Marta abona 30 y queda debiendo 15|Doña Marta||3000|pago
Kevin dio un abono de veinte|Kevin||2000|pago
Kevin mandó a pagar con su hijo 50 quetzales|Kevin||5000|pago
Doña Marta me pagó por transferencia ciento veinte|Doña Marta||12000|pago
fíado a Nayeli 7.75|Nayeli||775|fio
Nayeli lleva fiado un shampoo de dieciocho|Nayeli|shampoo|1800|fio
Nayeli lapicero a dos quetzales|Nayeli|lapicero|200|fio
Don Chepe tres panes a uno cincuenta cada uno|Don Chepe|tres panes|450|fio
Don Chepe 2 aguas a 7 cada una|Don Chepe|2 aguas|1400|fio
Doña Mari mil quinientos quetzales|Doña Mari||150000|fio
Doña Mari dos mil|Doña Mari||200000|fio
Doña Mari 1,500.00|Doña Mari||150000|fio
kevin 12 con 25|Kevin||1225|fio
kevin tortrix 3.5|Kevin|tortrix|350|fio
kevin setenta y cinco len|Kevin||75|fio`.split('\n').map(l => l.split('|'));
let ok = 0; const mal = [];
for (const [f, n, c, m, t] of F) { const r = entender(f, C); const b = r.cliente?.nombre === n && r.centavos === +m && r.tipo === t && r.concepto.toLowerCase().includes(c.toLowerCase()); b ? ok++ : mal.push(`${f} => ${r.cliente?.nombre || '?' + r.nombre}|${r.concepto}|${r.centavos}|${r.tipo}${r.duda ? '|duda' : ''}`); }
console.log(`${ok}/${F.length}`); if (mal.length) console.log(mal.join('\n'));
import fs from 'fs';
const cl = L => L.map((nombre, i) => ({ id: '' + i, nombre })), mal2 = [];
for (const [arch, cs] of [['frases2.txt', cl(['Seño Vicky', 'Don Rafa', 'Lupita', 'El chino', 'Doña Tere', 'Walter', 'Familia Batz', 'Don Walter Coc'])], ['frases3.txt', cl(['Doña Julia', 'Don Meme', 'Jeimy', 'La vecina de enfrente', 'Oscar mi primo', 'Seño Paty', 'Oscar Pérez'])]])
  for (const l of fs.readFileSync(new URL(arch, import.meta.url), 'utf8').trim().split('\n')) { const [f, n, c, m, t] = l.split('|'), r = entender(f, cs); if (!(r.cliente?.nombre === n && (m ? r.centavos === +m : r.todo) && r.tipo === t && r.concepto.toLowerCase().includes(c.toLowerCase()))) mal2.push(f + ' => ' + JSON.stringify([r.nombre, r.concepto, r.centavos, r.tipo])); }
console.log('listas 2 y 3, fallas:', mal2.length, mal2.join(' / '));
if (mal.length + mal2.length) process.exit(1);
