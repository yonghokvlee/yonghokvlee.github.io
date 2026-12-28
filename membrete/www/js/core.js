// Dinero, cantidades en letras, cálculo de hojas. Sin pantalla: todo se prueba con node.
// Los montos se guardan en centavos enteros.
export const MONEDAS = {
  GTQ: { s: 'Q', d: 2, es: ['quetzal', 'quetzales'], en: ['quetzal', 'quetzales'], ko: '케찰' },
  USD: { s: '$', d: 2, es: ['dólar', 'dólares'], en: ['dollar', 'dollars'], ko: '달러' },
  MXN: { s: '$', d: 2, es: ['peso', 'pesos'], en: ['peso', 'pesos'], ko: '페소' },
  HNL: { s: 'L ', d: 2, es: ['lempira', 'lempiras'], en: ['lempira', 'lempiras'], ko: '렘피라' },
  NIO: { s: 'C$', d: 2, es: ['córdoba', 'córdobas'], en: ['córdoba', 'córdobas'], ko: '코르도바' },
  CRC: { s: '₡', d: 0, es: ['colón', 'colones'], en: ['colón', 'colones'], ko: '콜론' },
  PEN: { s: 'S/ ', d: 2, es: ['sol', 'soles'], en: ['sol', 'soles'], ko: '솔' },
  COP: { s: '$ ', d: 0, p: 1, es: ['peso', 'pesos'], en: ['peso', 'pesos'], ko: '페소' },
  KRW: { s: '₩', d: 0, es: ['won', 'wones'], en: ['won', 'won'], ko: '원' },
};
export const miles = (n, sep) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
export function plata(c, mon = 'GTQ') {
  const m = MONEDAS[mon], neg = c < 0, a = Math.abs(Math.round(c)), sep = m.p ? '.' : ',';
  const ent = Math.floor(a / 100), cen = a % 100;
  return (neg ? '−' : '') + m.s + miles(ent, sep) + (m.d || cen ? (m.p ? ',' : '.') + String(cen).padStart(2, '0') : '');
}
// Texto para volver a escribir en una casilla: sin símbolo ni ceros de más
export const crudo = c => c == null ? '' : c % 100 ? (c / 100).toFixed(2) : String(c / 100);
// Lo mismo, con comas de miles, para mostrarlo ya puesto en una casilla
export const casilla = c => crudo(c).replace(/^\d+/, n => miles(n, ','));
// Un número escrito a mano, con coma, punto, espacio o apóstrofo, pasa a "1234.5". Los miles van de tres en tres y hay un solo decimal; lo que no cumple da null:
// se avisa y no se adivina. Una sola coma o un solo punto con tres cifras detrás es dudoso: en dinero son miles; en cantidades la coma es de miles y el punto, decimal.
const ancho = x => String(x ?? '').replace(/[\uFF0B-\uFF19]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
function numero(x, dinero) {
  const s = ancho(x).replace(/[^\d\s.,'’]\s*\.(?=\s*\d)/g, ' ').replace(/[^\d\s.,'’]/g, '').replace(/\s+/g, ' ').replace(/ ?([.,'’]) ?/g, '$1').replace(/’/g, "'").trim().replace(/[.,']$/, '');
  if (/^\d+$/.test(s)) return s;
  let m = s.match(/^(\d*)([.,])(\d+)$/); // un solo signo
  if (m) { const [, e, g, r] = m; if (r.length === 3 && +e && (dinero || g === ',')) return /^[1-9]\d{0,2}$/.test(e) ? e + r : null; return r.length > (dinero || g === ',' ? 3 : 9) ? null : `${e || 0}.${r}`; }
  // «1,250,50»: la app puso la coma de miles y la persona escribe la suya para los centavos
  m = s.match(/^([1-9]\d{0,2})([., '])(\d{3}(?:\2\d{3})*)(?:([.,])(\d{1,3}))?$/);
  return m && (m[2] !== m[4] || m[5].length < 3) ? (m[1] + m[3]).replace(/\D/g, '') + (m[5] ? '.' + m[5] : '') : null;
}
// Números dichos con palabras: «2 y medio», «media», «dos y cuarto»
const UNOS = { un: 1, una: 1, uno: 1, one: 1, dos: 2, two: 2, tres: 3, three: 3, cuatro: 4, four: 4, cinco: 5, five: 5, seis: 6, six: 6, siete: 7, seven: 7, ocho: 8, eight: 8, nueve: 9, nine: 9, diez: 10, ten: 10 };
const HANG = { 한: 1, 하나: 1, 두: 2, 둘: 2, 세: 3, 셋: 3, 네: 4, 넷: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10 };
export const palabras = x => ancho(x).toLowerCase().replace(/^\s*(한|하나|두|둘|세|셋|네|넷|다섯|여섯|일곱|여덟|아홉|열)(?=\s|$|개|장|명|켤레)/, (s, w) => HANG[w]).replace(/(^|\s)(?:una? |an? )?(?:medi[oa]|half|반)(?![\p{L}])/gu, '$11/2').replace(/((?:\sy|\sand)\s)(?:(?:un |a )?cuarto|(?:a |one )?quarter)(?![\p{L}])/gu, '$11/4').replace(/((?:\sy|\sand)\s)(?:tres cuartos|three quarters)(?![\p{L}])/gu, '$13/4')
  .replace(/^\s*(\d+)\s*[가-힣]{1,3}\s+(?=1\/2)/, '$1 ').replace(/^\s*(\p{L}+)(?=\s|$)/u, (s, w) => UNOS[w] || s).replace(/(\d)\s+(?:y|and|con)\s+(?=\d+\/\d)/g, '$1 ');
// "1,500.50", "1.500,50", "Q 1500", "1.500" → centavos. null si no se entiende.
export function leeMonto(x, tope = 1e12) {
  const kr = /\d\s*[만천백]/.test(ancho(x)) && ancho(x).match(/^\D*?(?:([\d.,]+)\s*만)?\s*(?:(\d)\s*천)?\s*(?:(\d)\s*백)?\s*(\d{1,4})?\s*원?\s*$/); if (kr) { const v = kr[1] == null ? 0 : leeMonto(kr[1], tope), n = v == null ? null : v * 1e4 + ((+kr[2] || 0) * 1000 + (+kr[3] || 0) * 100 + (+kr[4] || 0)) * 100; return n != null && n <= tope ? n : null; } // 3만 5천
  const mil = ancho(x).match(/^(.*\d)\s*(mil|k|thousand|천|만|mill[oó]n(?:es)?|millions?)(?![\p{L}\d])\D*$/iu); if (mil) { const v = leeMonto(mil[1], tope), n = v * (/^mill/i.test(mil[2]) ? 1e6 : mil[2] === '만' ? 1e4 : 1e3); return v != null && n <= tope ? n : null; } // «15 mil» no son 15
  if (/[-−–]\s*(?:Q|L|C?\$|S\/|[₡₩])?\s*\d/i.test(String(x ?? ''))) return null; // un menos no se ignora: no es lo que la persona quiso
  const suma = String(x ?? '').split('+'); if (suma.length > 1) { const v = suma.map(y => leeMonto(y, tope)), n = v.reduce((a, b) => a + b, 0); return v.every(y => y != null) && n <= tope ? n : null; } // 85+340
  const por = String(x ?? '').match(/^\s*(\d{1,5})\s*[x×*]\s*([^x×*]+)$/i); if (por) { const v = leeMonto(por[2], tope), n = v * por[1]; return v != null && +por[1] && n <= tope ? n : null; } // 10x115
  if (/\d\s*[^\d.,\s'’][^\d]*\d/.test(String(x ?? ''))) return null; // dos números sueltos no se pegan en uno
  const s = numero(x, true); if (s == null) return null;
  const n = Math.round(parseFloat(s) * 100);
  return Number.isFinite(n) && n <= tope ? n : null;
}
// Cantidad: el punto siempre es decimal; la coma con tres cifras detrás son miles
// Una medida escrita como «1.80 x 2.10» (o por tres) se multiplica
const medida = s => { const m = String(s).toLowerCase().replace(/m[²³23]|(?<=\d)\s*(?:mts?|m)\b/g, ' ').match(/^\s*([\d.,]+)\s*[x×*]\s*([\d.,]+)\s*(?:[x×*]\s*([\d.,]+)\s*)?$/); return m && m.slice(1).filter(Boolean); };
export const porMedida = s => !!medida(s);
export function leeCant(x) {
  const me = medida(x); if (me) { const v = me.map(y => leeCant(y)); return v.every(Boolean) ? Math.round(v.reduce((a, b) => a * b) * 1000) / 1000 || null : null; }
  let s = palabras(x).replace(/[½¼¾⅓⅔⅛]/g, c => ` ${{ '½': '1/2', '¼': '1/4', '¾': '3/4', '⅓': '1/3', '⅔': '2/3', '⅛': '1/8' }[c]}`).trim(); const f = s.match(/^(?:(\d+)(?:\s+|[-+]))?(\d+)\s*\/\s*(\d+)(?:\s*[^\d\s/.,-][^\d/]*)?$/); if (f && +f[3]) return (+f[1] || 0) + f[2] / f[3] || null; // 1/3 se guarda entero, no como 0.333
  s = s.replace(/m[²³23]/gi, ''); if (/\/|[-−–]\s*\d|\d[\d.,\s]*[^\d.,\s]+[^\d]*\d|\d\s*(?:y|e|and|con|más|mas|plus)(?![\p{L}])/u.test(s)) return null; // tampoco aquí, ni «2 y pico»
  s = numero(s); if (s == null) return null;
  const n = Math.round(parseFloat(s) * 1000) / 1000; return Number.isFinite(n) && n < 1e7 ? n : null;
}
// Los decimales van con punto; un tercio, que no cabe en decimales, se escribe 1/3
export const cant = n => { const e = Math.floor(n + 1e-9), x = n - e; if (Math.abs(x) < 1e-9) return miles(e, ','); if (Math.abs(x * 1000 - Math.round(x * 1000)) < 1e-6) return miles(e, ',') + String(Math.round(x * 1000) / 1000).slice(1); for (let q = 3; q < 65; q++) if (Math.abs(x * q - Math.round(x * q)) < 1e-9) return `${e ? miles(e, ',') + ' ' : ''}${Math.round(x * q)}/${q}`; return miles(e, ',') + String(Math.round(x * 1000) / 1000).slice(1); };
// El won no tiene decimales
export const entero = (c, mon) => mon === 'KRW' && c != null ? Math.round(c / 100) * 100 : c;
export const importe = (l, mon) => l.p == null ? 0 : entero(Math.round(l.p * (l.c ?? 1)), mon);
// Total si el cliente elige el renglón opcional i: se agrega, o entra en lugar de otro (vez)
export const conEste = (d, i) => totales({ ...d, lineas: d.lineas.map((l, k) => k === i ? { ...l, op: 0 } : d.lineas[i].vez && l.d === d.lineas[i].vez ? { ...l, op: 1 } : l) }).total;
// Total con todo lo opcional a la vez. Nada si solo hay uno, o si dos opciones entran en lugar del mismo renglón
export const conTodo = d => { const o = d.lineas.filter(l => l.op && l.p != null), v = o.map(l => l.vez).filter(Boolean); return o.length < 2 || o.some(l => l.vez === undefined) || new Set(v).size < v.length ? 0 : totales({ ...d, lineas: d.lineas.map(l => ({ ...l, op: l.p != null && !l.op && v.includes(l.d) ? 1 : 0 })) }).total; };
export function totales(d) {
  const sub = d.lineas.reduce((a, l) => a + (l.op ? 0 : importe(l, d.mon)), 0), desc = Math.min(d.descp ? entero(Math.round(sub * d.descp / 100), d.mon) : d.desc || 0, sub), total = sub - desc, a = d.c?.ant;
  return { sub, desc, total, anticipo: !a ? 0 : a.m ? Math.min(a.m, total) : entero(Math.round(total * a / 100), d.mon) };
}

// ---- Cantidad en letras
const ES1 = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const ES10 = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const ES100 = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
// Delante de un sustantivo masculino: "un quetzal", "veintiún mil"
const apoc = s => s.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un');
function es(n) {
  if (n === 0) return 'cero'; if (n === 100) return 'cien';
  if (n < 30) return ES1[n];
  if (n < 100) return ES10[Math.floor(n / 10)] + (n % 10 ? ' y ' + ES1[n % 10] : '');
  if (n < 1000) return ES100[Math.floor(n / 100)] + (n % 100 ? ' ' + es(n % 100) : '');
  if (n < 1e6) { const m = Math.floor(n / 1000); return (m === 1 ? 'mil' : apoc(es(m)) + ' mil') + (n % 1000 ? ' ' + es(n % 1000) : ''); }
  const m = Math.floor(n / 1e6); return (m === 1 ? 'un millón' : apoc(es(m)) + ' millones') + (n % 1e6 ? ' ' + es(n % 1e6) : '');
}
const EN1 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN10 = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function en(n) {
  if (n < 20) return EN1[n]; if (n < 100) return EN10[Math.floor(n / 10)] + (n % 10 ? '-' + EN1[n % 10] : '');
  for (const [v, p] of [[1e6, 'million'], [1000, 'thousand'], [100, 'hundred']]) if (n >= v) return en(Math.floor(n / v)) + ' ' + p + (n % v ? ' ' + en(n % v) : '');
}
const KO = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
function ko(n) {
  if (!n) return '영'; let s = '';
  const g4 = x => { let r = ''; for (const [v, p] of [[1000, '천'], [100, '백'], [10, '십'], [1, '']]) { const k = Math.floor(x / v) % 10; if (k) r += KO[k] + p; } return r; };
  for (const [v, p] of [[1e8, '억'], [1e4, '만'], [1, '']]) { const k = Math.floor(n / v) % 10000; if (k) s += g4(k) + p; } return s;
}
export function letras(c, mon, lang) {
  const n = Math.floor(c / 100), cen = c % 100, m = MONEDAS[mon], may = s => s[0].toUpperCase() + s.slice(1), cc = String(cen).padStart(2, '0') + '/100';
  if (lang === 'ko') return `금 ${ko(n)} ${m.ko}` + (cen ? ` ${cc}` : ' 정');
  if (lang === 'en') return may(en(n)) + ' ' + m.en[n === 1 ? 0 : 1] + (cen ? ' and ' + cc : ' and 00/100');
  return may(apoc(es(n))) + (n >= 1e6 && n % 1e6 === 0 ? ' de ' : ' ') + m.es[n === 1 ? 0 : 1] + (cen ? ' con ' + cc : ' exactos').replace('exactos', n === 1 ? 'exacto' : 'exactos');
}

// ---- Pegar una lista entera (por ejemplo, de un mensaje): un renglón por línea
// Copiado de una hoja de cálculo: las celdas vienen separadas por tabulador. El número que va con el texto es la cantidad y el último, el precio
const tabla = s => {
  const v = s.split('\t').map(x => x.trim()).filter(Boolean); if (v.length < 3) return null;
  const num = x => /^(?:[QL$₡₩]|C\$|S\/)?\.?\s*\d[\d.,]*$/u.test(x), i = v.findIndex(x => !num(x) && /\p{L}{2}/u.test(x)), n = v.filter(num), w = v.find((x, k) => k !== i && !num(x)); if (i < 0 || n.length < 2 || n.length > 3) return null;
  const c = leeCant(n[0]), p = leeMonto(n[1]), z = n[2] && leeMonto(n[2]); if (!c || p == null || n[2] && Math.abs(Math.round(c * p) - z) > 1) return null; return { d: v[i][0].toUpperCase() + v[i].slice(1), c, p, ...(w && { w }) };
};
export function leeLista(txt) {
  return String(txt).split(/\r?\n/).map(s => tabla(s) || s.replace(/^\s*(?:[-*•·–]|\d+[.)](?=\s))\s*/, '').trim()).filter(Boolean).map(s => {
    if (s.d) return s;
    // Si el número del final se puede leer de dos formas (hierro 1 250, tabla 2 x 4, cola 1/2, silla 1..5), no se adivina: queda escrito como venía y sin precio, y la app lo pide
    let p = null, c = 1, d = s;
    if (/(?:^|\s)(?:zona|calle|avenida|av\.?|km|n[uú]mero|n\.?º|no\.|lote|casa|apto\.?|apartamento|piso|bloque|grado|cal(?:ibre|\.)?|zone|street|unit|apt\.?|lot|room|gauge|iphone|galaxy|redmi|note|moto|modelo|model|talla|size|tipo|serie|versi[oó]n|windows)\s*\d+$/iu.test(s)) return { d: d[0].toUpperCase() + d.slice(1), c: 1, p: null }; // «Flete a la zona 7»: el 7 no es el precio
    if (/(^|\s)[-−–][QL$₡₩]?\d[\d.,]*$|\d\p{L}+[.,]\d+$|\p{L}\d+$/u.test(s) && !/(^|[^\p{L}])(?:[QL$₡₩]|C\$|S\/)\.?\d[\d.,]*$/u.test(s.replace(/[-−–][QL$₡₩]?\d.*$/, '-'))) return { d: d[0].toUpperCase() + d.slice(1), c: 1, p: null }; // «-100», «12O.5», «Tabla4»: no es un precio claro
    const S = '(?:[QL$₡₩]|C\\$|S\\/)\\.?', fin = '\\s*(?:quetzales|pesos|c\\/u|cada un[oa]|each|원)?\\.?$', por = d.match(new RegExp(`^(.*?\\S)[\\s:=–-]+(\\d[\\d.,]*)\\s*(\\p{L}{1,9}[23²³]?)?\\s*[x×*]\\s*(${S}\\s*\\d[\\d.,]*|\\d[\\d.,]*[.,]\\d\\d)${fin}`, 'iu'));
    if (por && !/[x×*]$/.test(por[1]) && (/[QL$₡₩]/.test(por[4]) || (por[3] ? !/^(m|mts?|cm|mm|pulg|ft|in)$/i.test(por[3]) : !/[.,]/.test(por[2]))) && leeCant(por[2]) && leeMonto(por[4]) && /\p{L}/u.test(por[1])) return { d: por[1][0].toUpperCase() + por[1].slice(1).replace(/[\s:=–-]+$/, ''), c: leeCant(por[2]), p: leeMonto(por[4]), ...(por[3] && { w: por[3] }) };
    // «Sand 40 sacks x 35»: con una medida que se cuenta, lo de después de la x es el precio aunque no tenga centavos
    const con = d.match(/^(.*?\p{L})[\s:=–-]+(\d[\d.,]*)\s*(sacos?|sacks?|bags?|bolsas?|cajas?|box(?:es)?|quintal(?:es)?|libras?|pounds?|galon(?:es)?|gal[oó]n|gallons?|docenas?|dozen|horas?|hours?|d[ií]as?|days?|semanas?|weeks?|mes(?:es)?|months?|viajes?|loads?|personas?|pcs|piezas?|unidades|units?|포대|상자|개월|개|장|명|시간|일|주)\s*[x×*]\s*(\d[\d.,]*)(?:\s*(?:quetzales|c\/u|each|원))?\.?$/iu);
    if (con && leeCant(con[2]) && leeMonto(con[4])) return { d: con[1][0].toUpperCase() + con[1].slice(1), c: leeCant(con[2]), p: leeMonto(con[4]), ...(!/^(pcs|piezas?|unidades|units?|장|개)$/i.test(con[3]) && { w: con[3] }) };
    const f = d.match(new RegExp(`^(.*?\\D)[\\s:=–-]*(${S}\\s*[1-9]\\d{0,2}(?: \\d{3})+(?:[.,]\\d{1,2})?|(?:${S})?\\s*\\d[\\d.,]*)${fin}`, 'iu'));
    if (f && f[1].trim().length > 1 && !(/\d\s*(?:m|mts?|cm|mm|pulg|ft|in)\s*[x×*]\s*$/i.test(f[1]) && !/[QL$₡₩]/.test(f[2])) && !(/[\d/x×*]\s*$/i.test(f[1]) && !/[QL$₡₩]/.test(f[2]) && (/(^|[^\d.,\p{L}])\d{1,3}\s+$/u.test(f[1]) && /^\s*\d{3}(\D|$)/.test(f[2]) || /[/×*]\s*$|\dx?\s*x\s*$/i.test(f[1])))) { p = / (?:de|talla|size|no\.?|n[uú]mero|modelo|calibre|dise[nñ]o|사이즈)\s*$/i.test(f[1]) && !/[QL$₡₩.,]/.test(f[2]) ? null : leeMonto(f[2]); /* «Block de 15» es la medida, no el precio */ if (p != null) d = f[1].replace(/[\s:=–-]+$/, '').replace(/\s+(a|de|at|@)$/i, '').replace(/(\p{L})\s+[x×*]$/u, '$1'); }
    const q = d.match(/^(\d+(?:[.,]\d+)?)\s*(?:x\s+)?(?=\p{L}{2})(.+)$/iu);
    if (q && p != null) { c = leeCant(q[1]) || 1; d = q[2].trim(); }
    // «3 months Office cleaning», «10 m2 alfombra»: la medida va aparte. «2 cajas de registro» no: ahí la caja es la cosa
    const w = p != null && (q ? d : d.replace(/^\d+(?:[.,]\d+)?\s*/, '')).match(/^(m[23²³]|㎡|metros?|meters?|horas?|hours?|d[ií]as?|days?|semanas?|weeks?|mes(?:es)?|months?|personas?|people|docenas?|dozen|libras?|pounds?|galon(?:es)?|gal[oó]n|gallons?|quintal(?:es)?|cajas?|box(?:es)?|시간|일|주|개월|명|상자|포대)\s+(?!de\s+registro)(?:de\s+|of\s+)?(\p{L}.+)$/iu);
    const n = w && d.match(/^(\d+(?:[.,]\d+)?)\s*\S/);
    if (w && (q || n)) return { d: w[2][0].toUpperCase() + w[2].slice(1), c: q ? c : leeCant(n[1]) || 1, p, w: /^people$/i.test(w[1]) ? 'person' : w[1].replace('²', '2').replace('³', '3').replace('㎡', 'm2') };
    return { d: d[0].toUpperCase() + d.slice(1), c, p };
  });
}
export const normal = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/\s+/g, ' ').trim();

// ---- Memoria: sale de las hojas ya hechas, de la más nueva a la más vieja. fijos: precios que la persona dejó puestos ({d, p, mon}) o quitó ({x: cuándo})
// Cada precio vale para su moneda: el mismo trabajo puede estar en quetzales y en dólares
export const llave = (d, mon) => normal(d) + '|' + mon;
// Las listas guardadas antes no llevaban la moneda en la llave
export function porMon(fijos, docs) {
  const o = {}; for (const [k, f] of Object.entries(fijos || {})) if (!f) continue; else if (k.includes('|') && MONEDAS[k.split('|').at(-1)]) o[k] = f; else for (const m of f.mon ? [f.mon] : new Set(docs.map(d => d.mon))) o[`${k}|${m}`] ??= f; return o;
}
export function memoria(docs, fijos = {}) {
  const reng = new Map(), cli = new Map();
  for (const d of [...docs].sort((a, b) => b.fecha?.localeCompare(a.fecha) || b.num - a.num || b.mod - a.mod)) {
    if (d.cli?.n) { const k = normal(d.cli.n), v = cli.get(k); if (!v) cli.set(k, { n: d.cli.n }); }
    for (const l of d.lineas || []) if (l.d) { const ld = l.oi ? l.o : l.d, k = llave(ld, d.mon), v = reng.get(k); if (fijos[k]?.x > d.mod || fijos[k]?.x && fijos[k].en?.[d.id] === l.p) continue; if (v) { v.v++; if (v.p == null && l.p != null) { v.p = l.p; v.mon = d.mon; v.u = l.u; } else if (l.p != null && (l.u || '') !== (v.u || '') && !fijos[k] && !reng.has(k + '|' + (l.u || ''))) reng.set(k + '|' + (l.u || ''), { d: ld, p: l.p, mon: d.mon, u: l.u, v: 0, otra: 1 }); } else reng.set(k, { d: ld, p: l.p, mon: d.mon, u: l.u, v: 1 }); }
  }
  // s: precio de un renglón que se quitó de una hoja; vale mientras no haya otro más nuevo
  for (const [k, f] of Object.entries(fijos)) if (f.d && !(f.s && reng.get(k)?.p != null)) reng.set(k, { ...f, u: f.u, v: (reng.get(k)?.v || 0) + 1 });
  return { renglones: [...reng.values()], clientes: [...cli.values()] };
}
export const busca = (lista, q, campo) => { q = normal(q); if (!q) return lista; const a = [], b = [], junto = s => s.replace(/[^\p{L}\p{N}]/gu, ''), qj = /\d/.test(q) && junto(q).length > 3 ? junto(q) : ''; for (const x of lista) { const s = normal(x[campo]); if (s === q) continue; if (s.startsWith(q)) a.push(x); else if (s.includes(' ' + q) || qj && junto(s).includes(qj)) b.push(x); } return [...a, ...b]; };

// Un recibo cuenta desde que se crea, aunque no se mande: el dinero ya se recibió. antes: solo los anteriores a ese número
// Con un recibo en «antes», lo que se recibió hasta ese recibo: por fecha, y el mismo día por número
export const recibido = (docs, cot, antes) => docs.filter(r => r.tipo === 'rec' && r.de === cot.id && (r.env || r.hecho) && (!antes || r.fecha < antes.fecha || r.fecha === antes.fecha && r.num < antes.num)).reduce((a, r) => a + (r.monto || 0), 0);
export const vacia = d => !d.cli.n.trim() && !(d.lineas || []).length && !d.trabajo?.trim() && !d.monto && !d.concepto?.trim() && !d.nota?.trim();

export const mismo = (a, b) => { a = normal(a); b = normal(b); return a === b || Math.min(a.length, b.length) > 2 && (a.startsWith(b) || b.startsWith(a)); };
// Pagó otra persona, no el cliente de la cotización (un equipo, una familia): su recibo no lleva la cuenta de todos
export const ajeno = d => d.tipo === 'rec' && !!d.de && !!d.cliDe?.trim() && !!d.cli.n.trim() && !mismo(d.cliDe, d.cli.n);
