// Convierte lo que dice o escribe el tendero en un apunte.
// "Doña Marta, dos aguas, quince quetzales" -> {tipo:'fio', nombre:'Doña Marta', concepto:'dos aguas', centavos:1500}
import { esIngles, deIngles, esCoreano, deCoreano } from './idiomas.js';
const UNI = { cero: 0, un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiun: 21, veintiuno: 21, veintiuna: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29 };
const DEC = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };
const CEN = { cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500, seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900 };
const MONEDA = new Set(['quetzal', 'quetzales', 'quetzalitos', 'q', 'varas', 'pesos', 'gtq']);
const CENTAVO = new Set(['centavo', 'centavos', 'len', 'lenes']);
export const PAGO = new Set(['pago', 'pagó', 'abono', 'abonó', 'abona', 'paga', 'pagaron', 'cancelo', 'canceló', 'dio', 'trajo', 'pagando', 'abonando', 'pagar', 'abonar', 'cancelar', 'cancelando', 'pagado', 'abonado', 'pego', 'abon', 'abno', 'dejo', 'dejar', 'recibi', 'deposito', 'transfirio', 'dejando', 'dejandome', 'pagandome', 'entrego', 'devolvio']);
export const FIO = new Set(['fiale', 'fiamele', 'fiemele', 'fio', 'fie', 'fiele', 'fiado', 'fiar', 'apunte', 'apuntale', 'apuntele', 'apuntame', 'apunta', 'anote', 'anotale', 'anotele', 'anota', 'debe', 'llevo', 'lleva', 'agregue', 'agregale', 'agreguele', 'sacó', 'saco', 'pidio', 'quiere', 'deben', 'compro', 'pide', 'llevando', 'llevar', 'agarro', 'ponga', 'pongale', 'ponle', 'pon', 'poneme', 'cobrele', 'cargue', 'carguele', 'sumele', 'fiame', 'fieme', 'ponele', 'sacale', 'sacame', 'echele', 'echale', 'dele', 'deme', 'demele', 'saquele']);
const TODO = new Set(['todo', 'toda', 'completo']);
export const TITULO = new Set(['don', 'doña', 'seño', 'sr', 'sra', 'señora', 'señor', 'nia', 'niña', 'tia', 'tio', 'la', 'el', 'compadre', 'comadre', 'dona', 'seno', 'profe', 'maestro', 'doctor', 'doctora', 'hermano', 'hermana', 'canche', 'mi', 'mrs', 'mr', 'ms']);
const RELLENO = new Set(['a', 'le', 'por', 'favor', 'me', 'que', 'se', 'son', 'total', 'para', 'su', 'cuenta', 'de', 'en', 'y', 'con', 'fueron', 'seria', 'serian']);
export const PRODUCTO = new Set(('pan panes agua aguas gaseosa gaseosas coca cocas cocacola pepsi leche leches huevo huevos carton cartones medio media libra libras frijol frijoles arroz azucar aceite sal cafe jabon jabones papel tortilla tortillas tortrix chucherias chucheria recarga recargas saldo cigarro cigarros cerveza cervezas gallo queso quesos crema jamon salchicha salchichas pollo carne masa maiz candela candelas fosforos detergente cloro pañal pañales galleta galletas dulce dulces helado helados atol sopa sopas maruchan consome tomate tomates cebolla cebollas papa papas fruta verdura verduras bolsa bolsas libreta cuaderno lapicero shampoo pasta gas hielo jugo jugos rapidito fideos espagueti margarina mantequilla mosh incaparina avena chile chiles limon limones platano platanos banano bananos aguacate aguacates suavitel desodorante veladora veladoras tigo claro movistar pavo pala tamal tamales chuchito chuchitos mango mangos fresa fresas piña melon sandia naranja naranjas manzana manzanas chicle chicles mayonesa ketchup salsa vela velas escoba trapeador fosforo encendedor bombillo baterias pilas toalla toallas afeitadora').split(' '));

// Apellidos frecuentes en Guatemala: separan "Rosa Cifuentes" de "Rosa champurradas"
const APELLIDO = new Set('lopez garcia perez hernandez morales mendez cux tzoc chavez ramirez castillo aju xicay barrios leon coc choc juarez cifuentes sical gonzalez rodriguez martinez vasquez velasquez gomez diaz reyes cruz flores estrada ruiz ortiz alvarez castro ramos aguilar mejia ajanel tzul batz ixcoy caal chub pop tot xol tum tzunun chuc cumez guzman santos soto rivera orellana monterroso arriola marroquin montenegro pineda salazar solares lemus franco guerra contreras escobar figueroa fuentes gutierrez herrera jimenez lima maldonado mazariegos medina molina monzon najera ochoa oliva ordoñez pacheco paz portillo quiñonez recinos rosales salguero samayoa sandoval sosa toledo torres trujillo valdez vargas vega villatoro yac yos zepeda zamora quiej quino sacalxot sis tuy toj tujab ical ixchop camey canel calel calderon cabrera carrera cano chacon corado cordon dubon duarte enriquez espinoza funes galindo godinez granados ixcot jerez linares lux macario miranda muñoz nij osorio palencia patzan peralta poou raxon rosas rojas simon son suarez sul tecun tiu valenzuela veliz vicente yoc zapeta'.split(' '));
export const MEDIDA = new Set('medio media libra libras lb lbs onza onzas oz litro litros lt ml gramo gramos g kilo kilos kg bolsa bolsas carton cartones caja cajas unidad unidades docena docenas paquete paquetes botella botellas lata latas pounds pound liters liter ounces ounce bags bag packs pack boxes box cans can bottles bottle dozen gallon gallons galon galones metro metros yarda yardas pie pies quintal quintales meter meters yard yards foot feet'.split(' '));
export const NOMBRES = new Set('ana maria marta martha rosa carmen juana lucia luz vilma sandra wendy heidy aura elsa gloria irma blanca mirna yesenia karla carla ingrid floridalma candelaria petrona telma dora zoila olga silvia brenda mayra lupe lupita guadalupe claudia patricia paty sonia norma nora lidia lesbia leticia lety miriam ericka erika evelyn jessica yesica karina karen katy monica veronica vero gabriela gaby andrea sofia isabel chabela elena estela esther ester delia delmy dina doris edith elvira emilia flor francisca concepcion concha chonita josefa julia laura lorena magda magdalena marina marleny mercedes meches nancy natalia ofelia pamela paola paula petronila raquel rebeca reina ruth sara susana teresa tere tomasa valeria virginia yolanda yoli jose juan carlos luis pedro mynor byron otto selvin nery julio mario victor edgar hugo rolando chepe beto neto paco kevin brandon brayan bryan elmer wilson erick erik fredy rigoberto tomas cristian danilo marvin miguel manuel jorge francisco antonio alberto roberto ricardo raul oscar pablo ramon rafael ruben samuel santiago sergio walter william wilmer josue jonathan henry gerson gustavo felipe fernando esteban ernesto enrique edwin eduardo diego david daniel cesar arturo armando angel andres alex alejandro abel tino toño tono quique lencho moncho nando memo peter john mary john mike susan linda james robert michael ann anne jane lucy tom kate sarah emily jennifer joe paul mark steve lisa karen nancy betsy bob bill jim tim emma olivia helen laura'.split(' '));
const ARTICULO = new Set(['un', 'una', 'unos', 'unas', 'lo']);

const quitar = s => s.toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ').normalize('NFC');
export const norm = s => quitar(s).replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim();

export function partir(texto) {
  const t = texto
    .replace(/\d+\s*%/g, ' ').replace(/(\d):(\d\d)(?!\d)/g, '$1.$2').replace(/[$]/g, 'Q').replace(/\bQ\.?\s*(?=\d)/gi, ' Q ')
    .replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2')
    .replace(/(\d)([a-zñ])/gi, '$1 $2');
  const L = (t.match(/\d+(?:\.\d+)?|[\p{L}]+|[,;:.\n]/gu) || []).map(o => ({ o, k: /\d/.test(o) ? o : quitar(o), num: /^\d/.test(o) }));
  for (const x of L) if (!x.num) { if (/^[qkc]u?et[sz]a/.test(x.k)) x.k = 'quetzales'; else if (x.k === 'dona') { x.k = 'doña'; x.o = 'Doña'; } else if (x.k === 'seno') { x.k = 'seño'; x.o = 'Seño'; } else if (x.k.length >= 5 && !conocida(x.k)) { const c = CORREGIBLE.filter(w => Math.abs(w.length - x.k.length) < 2 && lev(w, x.k) === 1); if (c.length === 1) x.k = c[0]; } }
  // "la Lupita del 3": ese 3 es de la dirección, no una cantidad
  L.forEach((x, i) => { if (x.k === 'del' && i && i < 4 && !PRODUCTO.has(L[i - 1].k) && L[i + 1] && (L[i + 1].num || L[i + 1].k in UNI) && L.length > i + 2) { L[i + 1].num = false; L[i + 1].k = 'n' + L[i + 1].k; L[i + 1].piso = true; } });
  return L;
}
// Palabras clave que el teléfono pudo oír con una letra mal
const CORREGIBLE = [...Object.keys(DEC), ...Object.keys(CEN).filter(w => w.length > 6), 'quince', 'veinte', 'veinticinco', 'catorce', 'quetzales', 'quetzal', 'abono'];
export const NUMERO = Object.keys(UNI).filter(w => UNI[w] > 1);
export const conocida = k => k in UNI || k in DEC || k in CEN || MONEDA.has(k) || CENTAVO.has(k) || PAGO.has(k) || FIO.has(k) || TITULO.has(k) || PRODUCTO.has(k) || APELLIDO.has(k) || k === 'panes';

// Lee un número que empieza en i. Devuelve {v, fin} o null.
export function numero(T, i) {
  const t = T[i]; if (!t) return null;
  if (t.num) {
    let v = parseFloat(t.k), fin = i + 1;
    if (T[fin]?.k === 'mil') { v *= 1000; fin++; const r = numero(T, fin); if (r && r.v < 1000) { v += r.v; fin = r.fin; } }
    return { v, fin };
  }
  let v = 0, fin = i, hubo = false;
  const bajo = () => {
    let s = 0, algo = false;
    if (T[fin]?.k in CEN) { const k = T[fin].k; s += CEN[k]; fin++; algo = true; if (k === 'cien') return s; }
    if (T[fin]?.k in DEC) {
      if (algo || true) { s += DEC[T[fin].k]; fin++; algo = true; }
      if (T[fin]?.k === 'y' && UNI[T[fin + 1]?.k] >= 1 && UNI[T[fin + 1]?.k] <= 9) { s += UNI[T[fin + 1].k]; fin += 2; }
    } else if (T[fin]?.k in UNI) { s += UNI[T[fin].k]; fin++; algo = true; }
    return algo ? s : null;
  };
  if (T[fin]?.k === 'mil') { v = 1000; fin++; hubo = true; const r = bajo(); if (r) v += r; }
  else {
    const a = bajo(); if (a === null) return null;
    v = a; hubo = true;
    if (T[fin]?.k === 'mil') { v *= 1000; fin++; const r = bajo(); if (r) v += r; }
  }
  return hubo ? { v, fin } : null;
}

// Encuentra todos los grupos numéricos con su moneda y centavos.
export function montos(T) {
  const G = [];
  for (let i = 0; i < T.length;) {
    if (['talla', 'etapa', 'numero', 'marca'].includes(T[i].k)) { const n = numero(T, i + 1); if (n) { i = n.fin; continue; } }
    if (ARTICULO.has(T[i].k) && T[i + 1]?.k === 'ciento' && T[i + 2]?.k === 'de') { G.push({ ini: i, fin: i + 2, c: 10000, moneda: false, cantidad: true }); i += 2; continue; }
    if (T[i].k === 'choca') { G.push({ ini: i, fin: i + 1, c: 25, moneda: true }); i++; continue; }
    const n = numero(T, i);
    if (!n) { i++; continue; }
    let ini = i, fin = n.fin, c = Math.round(n.v * 100), moneda = false;
    if (T[i - 1]?.k === 'q') { ini = i - 1; moneda = true; }
    if (CENTAVO.has(T[fin]?.k)) { G.push({ ini, fin: fin + 1, c: Math.round(n.v), moneda: true }); i = fin + 1; continue; }
    if (MONEDA.has(T[fin]?.k)) { moneda = true; fin++; }
    // "quince con cincuenta", "quince cincuenta", "quince quetzales y medio"
    let j = fin; const une = T[j]?.k === 'con' || T[j]?.k === 'y'; if (une) j++;
    if (T[j]?.k === 'medio' && une && !PRODUCTO.has(T[j + 1]?.k)) { c += 50; fin = j + 1; moneda = moneda || MONEDA.has(T[fin]?.k); if (MONEDA.has(T[fin]?.k)) fin++; }
    else {
      const m = numero(T, j);
      const esCent = m && Number.isInteger(m.v) && Number.isInteger(n.v) && m.v < 100 && (CENTAVO.has(T[m.fin]?.k) || (une && T[j - 1].k === 'con' && m.v >= 5) || (!une && [25, 50, 75].includes(m.v) && n.v >= 1));
      if (esCent) { c += m.v; fin = m.fin; if (CENTAVO.has(T[fin]?.k)) fin++; if (MONEDA.has(T[fin]?.k)) fin++; moneda = true; }
    }
    G.push({ ini, fin, c, moneda }); i = fin;
  }
  return G;
}

export function lev(a, b) {
  if (a === b) return 0;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; }
  return p[b.length];
}
const genero = k => ['doña', 'dona', 'seño', 'sra', 'señora', 'tia', 'la', 'comadre', 'niña', 'nia', 'doctora', 'hermana'].includes(k) ? 'f' : ['don', 'sr', 'señor', 'tio', 'el', 'compadre', 'doctor', 'hermano'].includes(k) ? 'm' : '';
// Como suena, no como se escribe: Lucky/Luki, Wendy/Güendi, Bictor/Víctor
const suena = w => w.replace(/ck|qu|c(?=[aou]|$|[lrt])/g, 'k').replace(/c(?=[ei])|z/g, 's').replace(/ph/g, 'f').replace(/v/g, 'b').replace(/^j(?=[aeiou]i|e)/g, 'y').replace(/^(gu|hu|w)(?=[aei])/g, 'w').replace(/h/g, '').replace(/ll/g, 'y').replace(/y$/g, 'i').replace(/(.)\1/g, '$1');
const parecida = (a0, b0) => { if (a0 === b0) return 1; const a = suena(a0), b = suena(b0); if (a === b) return 0.95; const L = Math.max(a.length, b.length); const d = lev(a, b); return L >= 4 && d === 1 ? 0.85 : L >= 7 && d === 2 ? 0.7 : 0; };

const Tit = s => s.replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/\b(De|La|El|Del|Los|Las|Y)\b/g, (m, _, i) => i ? m.toLowerCase() : m);

// ¿Cuál número es el dinero? El que lleva "quetzales"; si no, "7 de un cuarto" es 7 y "dos libras de azúcar 10" es 10.
function elegir(G, T) {
  const m = G.filter(g => g.moneda); if (m.length) return m.at(-1);
  for (let i = 0; i < G.length - 1; i++) if (T[G[i].fin]?.k === 'de' && G[i + 1].ini === G[i].fin + 1 && !G.slice(i + 2).length) return G[i];
  // "10.50 de una recarga de diez"
  if (G.length > 1 && T[G[0].fin]?.k === 'de' && T[G.at(-1).ini - 1]?.k === 'de' && T[G.at(-1).fin] === undefined && !G[0].cantidad) return G[0];
  const u = G.filter(g => !g.cantidad && !ARTICULO.has(T[g.ini].k)); return u.at(-1) || null;
}
const suenaIgual = (a, b) => norm(a).split(' ').map(suena).join(' ') === norm(b).split(' ').map(suena).join(' ');
const igual = (a, b) => { const x = norm(a).split(' '), y = norm(b).split(' '); return x.length === y.length && x.every((w, i) => parecida(w, y[i])); };

export function entender(texto, clientes = [], idioma = 'es') {
  if (esCoreano(texto)) return deCoreano(texto, clientes, norm);
  if (idioma === 'en' && esIngles(texto)) texto = deIngles(texto);
  // "3 cocas 21 y pagó 20": se llevó 21 y dejó 20; se apunta la diferencia y se pide revisar
  const mitad = /^(.+?\d.*?|.+?)[\s,;.]+(?:(?:y|pero|solo|s[oó]lo|me|and|but|only)\s+)*(?:pag[oó]|abon[oó]|dej[oó]|dio)\s+(.+)$/i.exec(texto);
  if (mitad) {
    const A = partir(mitad[1]), B = montos(partir(mitad[2]));
    if ((idioma === 'en' || A.some((t, i) => i && PRODUCTO.has(t.k))) && B.length === 1) { const a = entender(mitad[1], clientes); if (a.concepto && !/\b(owe|debt|tab|balance|deb[ií]a|the|he|she|los)\b/i.test(a.concepto) && a.tipo === 'fio' && a.centavos && (a.cliente || a.nombre)) { const d = a.centavos - B[0].c; return { ...a, tipo: d < 0 ? 'pago' : 'fio', partido: true, centavos: Math.abs(d), concepto: `${a.concepto} ${a.centavos / 100}, ${idioma === 'en' ? 'paid' : 'pagó'} ${B[0].c / 100}`, duda: true }; } }
  }
  let T = partir(texto).map((t, i) => ({ ...t, i }));
  // "abona 30 y queda debiendo 15": lo que queda no es el pago
  const q = T.findIndex((t, i) => (['queda', 'quedan', 'resta', 'restan'].includes(t.k) || (t.k === 'quedo' && ['debiendo', 'a'].includes(T[i + 1]?.k))) && i > 2 && T.slice(0, i).some(x => PAGO.has(x.k)));
  if (q > 0) T = T.slice(0, q);
  // Una letra mal oída: "total cuetro cincuenta" es 4.50, no 50; "vino a pagr 20" es pago. Se corrige, pero la persona lo revisa.
  // "mandó cincuenta" es pago; "mandó a traer pan" no. "a cuatro la libra" es por cada una.
  T.forEach((t, i) => { if (['mando', 'envio'].includes(t.k) && (numero(T, i + 1) || (T[i + 1]?.k === 'q' && numero(T, i + 2)))) t.k = 'pago'; if (['la', 'el'].includes(t.k) && MEDIDA.has(T[i + 1]?.k) && (T[i - 1]?.num || MONEDA.has(T[i - 1]?.k) || T[i - 1]?.k in UNI) && T.slice(0, i).some(x => x.k === 'a')) t.k = 'cada'; });
  let oido = false; const deCliente = new Set(clientes.flatMap(c => norm(c.nombre).split(' ')));
  const casi = (k, L) => { const c = L.filter(w => Math.abs(w.length - k.length) < 2 && lev(w, k) === 1); return c.length === 1 ? c[0] : ''; };
  const soloMonto = R => { const m = montos(R); return m.length === 1 && m[0].ini === 0 && m[0].fin === R.length; };
  T.forEach((t, i) => {
    if (i < 1 || t.num || t.k.length < 3 || ['los', 'las', 'del', 'mas'].includes(t.k) || RELLENO.has(t.k) || ARTICULO.has(t.k) || (conocida(t.k) && !(APELLIDO.has(t.k) && MONEDA.has(T[i + 1]?.k))) || deCliente.has(t.k) || !/^\p{L}+$/u.test(t.k)) return;
    const s = T[i + 1]?.k, n = !s || MONEDA.has(s) || s === 'con' || (s === 'y' && T[i + 2]?.k in UNI) || ['cincuenta', 'veinticinco', 'setenta', '25', '50', '75'].includes(s) ? casi(t.k, s === 'y' ? Object.keys(DEC) : NUMERO) : '';
    if (n) { t.k = n; oido = true; return; }
    if (t.k.length < 7 && !T.some(x => PAGO.has(x.k) || PRODUCTO.has(x.k)) && soloMonto(T.slice(i + 1)) && ['pago', 'pagar', 'abono'].some(w => lev(w, t.k) === 1)) { t.k = 'pago'; oido = true; }
  });
  const r = { tipo: 'fio', nombre: '', cliente: null, opciones: [], concepto: '', centavos: 0, todo: false, duda: false };
  const pal = t => t && !t.num && /\p{L}/u.test(t.k);
  const G = montos(T).filter(x => T[x.ini - 1]?.k !== 'cada'); let g = elegir(G, T), dudaSuma = false; const otros = [];
  const dl = g && G.findIndex(x => T[x.fin]?.k === 'de' && T[x.fin + 1]?.k === 'los' && G.some(y => y.ini === x.fin + 2)); if (dl >= 0 && g) { g = G[dl]; T = T.slice(0, g.fin); }
  const cada = T.findIndex(t => t.k === 'cada');
  if (g && cada >= g.fin && G[0] !== g && G[0].c % 100 === 0 && G[0].c <= 10000) { g = { ...g, c: g.c * (G[0].c / 100), fin: Math.min(T.length, cada + 2) }; }
  // "sopas 4 a 5 quetzales": cuatro, a cinco cada una; se multiplica y se pide revisar
  else if (g && G.length === 2 && G[0].fin === g.ini - 1 && T[G[0].fin]?.k === 'a' && !G[0].moneda && G[0].c % 100 === 0 && G[0].c <= 5000) { g = { ...g, c: g.c * (G[0].c / 100) }; dudaSuma = true; }
  else if (g) {
    // Varios precios en una frase se suman: "pan 5 y leche 9"
    const precio = x => x !== g && !x.cantidad && x.fin < g.ini && x.ini > 0 && (T[x.fin]?.k === 'y' || [',', '.', ';'].includes(T[x.fin]?.k)) && !['de', ',', '.', ';'].includes(T[x.ini - 1].k) && (x.moneda || (['y', ','].includes(T[x.fin]?.k) && !numero(T, x.fin + 1)) || PRODUCTO.has(T[x.ini - 1].k) || PRODUCTO.has(T[x.ini - 2]?.k));
    // "cinco quetzales de queso y tres de crema"
    const extra = x => g.moneda && x !== g && x.ini > g.fin && T[x.ini - 1].k === 'y' && T[x.fin]?.k === 'de';
    // "1 café 5.50 1 pan 2": tras el precio empieza otra cantidad con su producto
    const suelto = x => x !== g && !x.cantidad && x.fin < g.ini && G.some(y => y !== g && y.ini === x.fin && y.fin < g.ini && pal(T[y.fin])) && (PRODUCTO.has(T[x.ini - 1]?.k) || PRODUCTO.has(T[x.ini - 2]?.k) || G.some(y => y.fin < x.ini));
    // "jabón 7.50 cloro 9.50": precios seguidos, sin "y". Con enteros puede ser "cigarros, 5 fósforos 2": se suma y se pide revisar
    const cosa = i => PRODUCTO.has(T[i - 1]?.k) || (PRODUCTO.has(T[i - 2]?.k) && pal(T[i - 1])), entero = x => x.c % 100 === 0 && !x.moneda;
    const pegado = x => { const s = T[x.fin]; if (x === g || x.cantidad || x.fin >= g.ini || g.fin !== T.length || !pal(s) || MEDIDA.has(s.k) || RELLENO.has(s.k) || MEDIDA.has(T[x.ini - 1]?.k) || !pal(T[x.ini - 1]) || RELLENO.has(T[x.ini - 1].k) || x.ini < 2 || PAGO.has(s.k)) return false; const claro = cosa(x.ini) && PRODUCTO.has(s.k); if (!claro && (idioma === 'es' || x.c < 500)) return false; if (entero(x) || !claro) dudaSuma = true; return true; };
    for (const x of G) if (precio(x) || extra(x) || suelto(x) || pegado(x)) { otros.push(x); g = { ...g, c: g.c + x.c }; }
  }
  if (g) r.centavos = g.c;
  // "treinta y …" sin entender lo que sigue: mejor que lo confirme la persona
  if (g) { const a = T[g.ini - 1]?.k, b = T[g.fin]?.k, c = T[g.fin + 1]?.k; r.duda = a === 'con' || (b === 'y' && !!c && !(c in UNI)) || dudaSuma; }
  if (oido) r.duda = true;
  const enMonto = t => g && t.i >= g.ini && t.i < g.fin;
  const enOtro = t => otros.some(x => t.i >= x.ini && t.i < x.fin);
  if (!g) for (const t of T) if (['saldo', 'liquido'].includes(t.k) && t.i > 0) { t.k = 'cancelo'; }
  const pago = T.find(t => PAGO.has(t.k) && !enMonto(t) && !(t.k === 'paga' && T.some(x => PRODUCTO.has(x.k))));
  if (pago) { r.tipo = 'pago'; if (!g && (T.some(t => TODO.has(t.k)) || pago.k === 'cancelo')) r.todo = true; }
  // Se parte en trozos: el monto, los verbos y la puntuación cortan.
  const Z = [[]];
  for (const t of T) {
    if (enMonto(t)) { if (t.i === g.ini) Z.push([]); continue; }
    if (enOtro(t)) continue;
    if (t === pago || t.k === 'paga' || (FIO.has(t.k) && !(t.k === 'saco' && T[t.i - 1] && T[t.i - 1].k in UNI)) || (r.tipo === 'pago' && ['vino', 'paso'].includes(t.k)) || (r.todo && TODO.has(t.k)) || (!pal(t) && !t.num)) { Z.push([]); continue; }
    Z.at(-1).push(t);
  }
  const limpio = z => { let a = 0, b = z.length; while (a < b && RELLENO.has(z[a].k)) a++; while (b > a && (RELLENO.has(z[b - 1].k) || TITULO.has(z[b - 1].k) && b - a === 1 && z.length > 1)) b--; return z.slice(a, b); };
  const trozos = Z.map(limpio).filter(z => z.length && pal(z[0]) || z.length > 1);
  if (!trozos.length) return r;
  // El nombre: el trozo que empieza con título o con un cliente; si no, el primero.
  let zi = trozos.findIndex(z => TITULO.has(z[0].k) || clientes.some(c => igual(c.nombre, z.slice(0, c.nombre.split(' ').length).map(t => t.k).join(' '))));
  if (zi < 0) zi = 0;
  const z = trozos[zi], K = z.map(t => t.piso ? t.o : t.k);
  const n = largoNombre(z, clientes);
  r.nombre = Tit(z.slice(0, n).map(t => t.o).join(' '));
  if (n) {
    const dicho = K.slice(0, n).join(' '); r.dicho = z.slice(0, n).map(t => t.o).join(' ');
    const ex = clientes.filter(c => norm(c.nombre) === norm(dicho)); const E = ex.length ? ex : clientes.filter(c => suenaIgual(c.nombre, dicho) || (c.alias || []).some(a => norm(a) === norm(dicho)));
    // "el hijo de Marta" es "El Hijo de Doña Marta"
    if (!E.length) { const f = s => norm(s).split(' ').filter(w => !TITULO.has(w) && w !== 'de' && w !== 'del').join(' '), a = f(dicho), L = a.includes(' ') && / del? /.test(` ${norm(dicho)} `) ? clientes.filter(c => f(c.nombre) === a) : []; if (L.length === 1) { E.push(L[0]); r.parecido = true; } }
    // "Ana chic huevos" cuando existen Ana y Ana Choc: mejor preguntar
    const w = K[n], otras = E.length === 1 && w && !conocida(w) ? clientes.filter(c => { const N = norm(c.nombre).split(' '), M = norm(E[0].nombre).split(' '); return N.length > M.length && M.every((x, i) => x === N[i]) && lev(N[M.length], w) < 2; }) : [];
    if (otras.length) r.opciones = [...otras, E[0]];
    // "Brenda chc comida": parece un apellido que no conocemos todavía
    else if (idioma === 'es' && E.length === 1 && norm(E[0].nombre).split(' ').length === 1 && w?.length > 2 && !conocida(w) && !RELLENO.has(w) && [...APELLIDO].some(a => a.length > 3 && lev(a, w) === 1)) r.opciones = E;
    else if (E.length === 1) { r.cliente = E[0]; r.nombre = E[0].nombre; }
    else r.opciones = E.length ? E : posibles(K.slice(0, n), clientes);
    // "marta 5" con Doña Marta y María: la que se llama así va antes que las que solo se parecen
    if (!E.length && r.opciones.length > 1 && /^\S{4,}$/.test(norm(dicho))) { const X = r.opciones.filter(c => norm(c.nombre).split(' ').includes(norm(dicho))); if (X.length) r.opciones = X; }
    // Un solo parecido y la única diferencia es el "Doña": es esa persona, pero se enseña antes de apuntar
    if (!E.length && r.opciones.length === 1) { const o = r.opciones[0], sin = s => norm(s).split(' ').filter((w, i) => i || !TITULO.has(w)).join(' '), solo = sin(dicho).split(' ').length === 1 && new RegExp(`^${sin(dicho)} (la|el|del|de) `).test(sin(o.nombre)); if (sin(o.nombre) === sin(dicho) || solo) { r.cliente = o; r.nombre = o.nombre; r.opciones = []; r.parecido = true; } }
  }
  r.concepto = [z.slice(n), ...trozos.filter((_, i) => i !== zi)].map(limpio).filter(q => q.length).map(q => q.map(t => t.o).join(' ')).join(' ');
  return r;
}
const casiApellido = k => k?.length >= 5 && !conocida(k) && !RELLENO.has(k) && [...APELLIDO].some(a => a.length >= 5 && lev(a, k) === 1);
const DELOS = /^(angeles|cruz|rosa|luz|paz|o|garza|vega|torre|roca|rosas|santos|reyes|rios|remedios|dolores|mercedes|nieves|esquina|tienda|vuelta|iglesia|escuela|cuadra|colonia|farmacia|panaderia|ferreteria|libreria|tortilleria|terminal|calle|par|loma|orilla)$/;
// Cuántas palabras del trozo son nombre.
function largoNombre(z, clientes) {
  const K = z.map(t => t.k);
  let mejorN = 0;
  for (const c of clientes) for (const nom of [c.nombre, ...(c.alias || [])]) { const m = nom.split(/\s+/).length; if (m > mejorN && m <= K.length && igual(nom, z.slice(0, m).map(t => t.piso ? t.o : t.k).join(' '))) mejorN = m; }
  // "Juan Carlos Pérez" no es el Juan Carlos que ya está
  const otroN = k => NOMBRES.has(k) && !PRODUCTO.has(k) && !['luz', 'flor', 'tono', 'reina'].includes(k);
  if (mejorN > 1 && !TITULO.has(K[0]) && APELLIDO.has(K[mejorN]) && !PRODUCTO.has(K[mejorN])) return mejorN + 1;
  // "juan carlos" cuando solo está Juan
  if (mejorN === 1 && otroN(K[0]) && otroN(K[1])) return APELLIDO.has(K[2]) && !PRODUCTO.has(K[2]) ? 3 : 2;
  let i = TITULO.has(K[0]) ? 1 : 0;
  const corta = k => !k || PRODUCTO.has(k) || k in UNI || k in DEC || k in CEN || ARTICULO.has(k) || /^\d/.test(k);
  // "vecina de enfrente 2 leches"
  if (PARIENTE.test(K[0]) && ['de', 'del'].includes(K[1])) { let j = 2; if (['la', 'el', 'don', 'doña', 'seño'].includes(K[j])) j++; if (K[j] && !corta(K[j])) return Math.max(mejorN, j + 1); }
  if (['los', 'las'].includes(K[0]) && PARIENTE.test((K[1] || '').replace(/s$/, ''))) return Math.max(mejorN, seña(K, 2, corta));
  // "los de la obra", "la seño de los tamales"
  if (['los', 'las'].includes(K[0]) && ['de', 'del'].includes(K[1])) { let j = 2; if (['la', 'el', 'los', 'las'].includes(K[j])) j++; if (K[j] && !/^\d/.test(K[j])) return Math.max(mejorN, j + 1); }
  { const j = ['la', 'el'].includes(K[0]) ? 1 : 0; if ((TITULO.has(K[j]) || PARIENTE.test(K[j] || '')) && K[j + 1] === 'de' && ['los', 'las'].includes(K[j + 2]) && K[j + 3] && !/^\d/.test(K[j + 3])) return Math.max(mejorN, j + 4); }
  if (K[0] === 'la' || K[0] === 'el') { i = apodo(K, 0) || i; i = Math.max(seña(K, i, corta), pariente(K, 0, corta)); }
  else { if (corta(K[i])) return Math.max(mejorN, i ? 0 : 0); i++; }
  if (K[i] === 'del' && K[i + 1] && !corta(K[i + 1]) && i) i += 2;
  const par = pariente(K, i, corta); if (par > i) return Math.max(mejorN, par);
  let dosN = false;
  // "Rosa Elena Pérez", "Juan Carlos Fernández López"
  if (i && otroN(K[i]) && otroN(K[i - 1]) && (APELLIDO.has(K[i + 1]) || casiApellido(K[i + 1]) || K[i + 1] === undefined || /^\p{Lu}/u.test(z[i].o))) { i++; dosN = true; }
  for (let v = 0; v < 3; v++) {
    if (APELLIDO.has(K[i]) || casiApellido(K[i])) i++;
    // "María de los Ángeles Hernández", "Carmen de la Cruz", "Marta de la esquina"
    else if (K[i] === 'de' && ['la', 'las', 'los', 'el'].includes(K[i + 1]) && DELOS.test(K[i + 2] || '')) i += 3;
    else if (K[i] === 'de' && /^(dios|jesus|maria|leon|paz)$/.test(K[i + 1] || '')) i += 2;
    else if (K[i] === 'de' && APELLIDO.has(K[i + 1])) i += 2;
    else if (apodo(K, i)) { i = apodo(K, i); break; }
    else if (/^(viuda|vda)$/.test(K[i] || '') && K[i + 1] === 'de' && K[i + 2]) { i += ['la', 'los', 'las'].includes(K[i + 2]) ? 4 : 3; }
    // Apellido raro: viene con mayúscula y lo que sigue no
    else if (z[i] && !corta(K[i]) && !RELLENO.has(K[i]) && /^\p{Lu}/u.test(z[i].o) && (z[i + 1] ? !/^\p{Lu}/u.test(z[i + 1].o) : v === 0) && i === (TITULO.has(K[0]) ? 2 : 1) + dosN) i++;
    else break;
  }
  return Math.max(mejorN, Math.min(i, K.length));
}
// "el chino" + "de la refa": la seña es parte de quién es, si después ya vienen las cosas
function seña(K, i, corta) {
  let j = i; if (K[j] === 'del') j++; else if (K[j] === 'de' && ['la', 'los', 'las', 'el'].includes(K[j + 1])) j += 2; else return i;
  return K[j] && !corta(K[j]) && (j + 1 >= K.length || corta(K[j + 1])) ? j + 1 : i;
}
// "doña Mari la mamá del Kevin"
const PARIENTE = /^(nen[ae]|niñ[oa]|muchach[oa]|patoj[oa]|señora|hij[oa]|espos[oa]|mama|papa|herman[oa]|nuera|yerno|niet[oa]|vecin[oa]|prim[oa]|sobrin[oa]|cuñad[oa]|suegr[oa])$/;
function pariente(K, i, corta) {
  if (!['la', 'el'].includes(K[i]) || !PARIENTE.test(K[i + 1] || '') || !['de', 'del'].includes(K[i + 2])) return i;
  let j = i + 3; if (['la', 'el', 'don', 'doña', 'seño'].includes(K[j])) j++; return K[j] && !corta(K[j]) ? j + 1 : i;
}
// "la de la esquina", "el del taller", "el del segundo nivel", "la seca"
function apodo(K, i) {
  if (K[i] !== 'la' && K[i] !== 'el') return 0;
  let j = i + 1;
  if (K[j] === 'del') j++; else if (K[j] === 'de') { j++; if (['la', 'el', 'los', 'las'].includes(K[j])) j++; }
  if (['segundo', 'primer', 'tercer', 'numero', 'puesto'].includes(K[j])) j++;
  return K[j] ? j + 1 : 0;
}
// Parecidos que hay que preguntar: "Wilson" cuando existe "Wilson el del callejón".
function posibles(K, clientes) {
  const sin = a => TITULO.has(a[0]) && a.length > 1 && !['del', 'de'].includes(a[1]) ? a.slice(1) : a, k = sin(K), g = genero(K[0]);
  return clientes.map(c => { const N = norm(c.nombre).split(' '), n = sin(N), gn = genero(N[0]); if (g && gn && g !== gn && K.length > 1) return null; const m = Math.min(n.length, k.length); let p = 0; for (let i = 0; i < m; i++) { const q = parecida(n[i], k[i]); if (!q) return i && n.length > 1 && k.length > 1 ? null : null; p += q; } return m ? { c, p } : null; }).filter(Boolean).sort((a, b) => b.p - a.p).slice(0, 5).map(x => x.c);
}

// El reconocedor da varias versiones; se queda con la que mejor se entiende.
export function mejor(versiones, clientes, idioma) {
  let b = null, bp = -1;
  versiones.forEach((v, i) => { const r = entender(v, clientes, idioma); const p = (r.cliente ? 3 : r.opciones.length ? 2 : r.nombre ? 1 : 0) + (r.centavos || r.todo ? 3 : 0) - (r.duda ? 2 : 0) - i * 0.1; if (p > bp) { bp = p; b = { ...r, texto: v }; } });
  return b;
}

// Une las líneas de la foto que están a la misma altura: nombre a la izquierda, cantidad a la derecha.
export function filas(lineas) {
  const L = lineas.filter(l => l.boundingBox).map(l => ({ t: l.text, x: l.boundingBox.left, y: (l.boundingBox.top + l.boundingBox.bottom) / 2, h: l.boundingBox.bottom - l.boundingBox.top })).sort((a, b) => a.y - b.y);
  const F = [];
  for (const l of L) { const f = F.at(-1); if (f && Math.abs(f.y - l.y) < Math.min(f.h, l.h) * 0.6) f.p.push(l); else F.push({ y: l.y, h: l.h, p: [l] }); }
  return F.map(f => f.p.sort((a, b) => a.x - b.x).map(l => l.t).join(' ')).filter(t => /\p{L}{2}/u.test(t));
}

// Un renglón de cuaderno es "nombre ... cantidades". Las cantidades se suman; fechas, numeración y totales no cuentan.
export function renglon(l) {
  let s = ' ' + l + ' ';
  s = s.replace(/\b\d{1,2}[/-]\d{1,2}([/-]\d{2,4})?\b(?!\s*[-+]\s*\d)/g, ' ').replace(/^\s*\d{1,2}\s*[.)]\s+(?=\p{L})/u, ' ')
    .replace(/(?<=\d)[Oo](?=[\dOo\s.]|$)/g, '0').replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2');
  if (/^\s*(total|suma|fecha|van|vienen)\b/i.test(s)) return { nombre: '', centavos: 0 };
  s = s.replace(/^\s*(do?ña|dña|da|d[ñn]a)\.?\s+/i, 'Doña ').replace(/^\s*(don|dn|d)\.?\s+/i, 'Don ').replace(/^\s*(sra)\.?\s+/i, 'Señora ').replace(/^\s*(sr)\.?\s+/i, 'Señor ').replace(/^\s*(fam)\.?\s+/i, 'Familia ');
  const c = (s.match(/\d+(?:\.\d{1,2})?/g) || []).reduce((a, n) => a + Math.round(parseFloat(n) * 100), 0);
  const P = (s.split(/\d/)[0].match(/\p{L}+/gu) || []).filter(w => !/^q$/i.test(w)); const corte = P.findIndex((w, i) => i && PRODUCTO.has(quitar(w)));
  return { nombre: Tit((corte > 0 ? P.slice(0, corte) : P).slice(0, 5).join(' ')), centavos: c };
}

// "¿Cuánto debe Doña Marta?": una pregunta en el mostrador, no un apunte. Con una cantidad de por medio ya no es pregunta.
const PREGUNTA = [
  /^(?:y )?cuanto(?: es lo que| dinero| pisto| plata)?(?: me| nos| le)? (?:debe|deben|tiene|lleva|va|queda|esta debiendo|anda debiendo|queda debiendo|va debiendo)(?: (?:pendiente|debiendo|fiado))?(?: (.*))?$/, /^(.+?) cuanto(?: me| nos)? (?:debe|deben|tiene|lleva|va|queda debiendo|va debiendo)(?: pendiente| fiado)?$/,
  /^(?:cuanto es )?(?:la cuenta|el saldo|saldo|la deuda|lo) del? (.+)$/, /^(?:how much|what) (?:does|do|did) (.+?) owe(?: me| us)?(?: now)?$/, /^how much am i owed$/, /^(?:whats |what is )?(.+?) ?s? (?:tab|balance)$/,
  /^(.+?)(?: 지금| 총| 모두| 다)*(?: 외상| 빚| 갚을 돈| 줄 돈)?(?:이|은|가)? (?:얼마\S*|얼마나 (?:있어|돼|되|남았|밀렸)\S*)(?: \S+)?$/, /^(.+?) (?:잔액|외상값)(?:은|이)?$/];
const TODOS = /^(?:(?:todos|todas|la gente|en total|total|mis clientes|everyone|everybody|they|people|전체|전부|모두|총|외상|다들|다) ?)*$/;
export function pregunta(texto, clientes, idioma) {
  const s = norm(texto).normalize('NFC'); if (/\d/.test(s)) return null;
  for (const re of PREGUNTA) {
    const m = s.match(re); if (!m) continue; const n = (m[1] || '').trim(); if (TODOS.test(n)) return { total: true };
    const r = entender(n, clientes, idioma); if (r.centavos) return null;
    return { nombre: r.nombre || n, cliente: r.cliente, opciones: r.opciones, tipo: 'fio', centavos: 0, concepto: '' };
  }
  return null;
}
