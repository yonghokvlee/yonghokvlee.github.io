// Lo que de verdad se dice en un mostrador, antes de leerlo: se paga y se lleva en la misma frase, se corrige,
// se dice "ayer", se cuenta quién no pagó. Aquí se separa cada cosa y se marca lo que no quedó claro.
// Nada de esto apunta solo: la app siempre enseña el vale y la persona lo confirma.
import { NOMBRES, entender, norm, partir, montos, numero, PRODUCTO, PAGO, FIO, TITULO } from './parse.js';
import { leer, limpiar, raiz, separa } from './vale.js';
import { esIngles, deIngles, esCoreano } from './idiomas.js';
import { fechas, medidas, rodeos, verbos, sobra, pegado, raro } from './medida.js';

export { NOMBRES };
const CANT = 'dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce|\\d+';
const DEC = 'treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa', UNID = 'uno|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve';
const PAR = 'hij[oa]|espos[oa]|mam[aá]|pap[aá]|herman[oa]|nuera|yerno|niet[oa]|vecin[oa]|prim[oa]|sobrin[oa]|cu[ñn]ad[oa]|suegr[oa]|muchach[oa]|patoj[oa]';
// Palabras que distinguen a dos personas con el mismo nombre: "Marta vecina" no es "Marta"
const CALIF = new RegExp(`^(?:${PAR}|grande|chiquit[oa]|gord[oa]|flac[oa]|viej[oa]|joven|chaparr[oa]|colochos?|chin[oa]|s son|s daughter|딸|아들|엄마|아빠|남편|아내|언니|동생|s hij[oa])(?=\\s|$)`, 'i');
const I = s => new RegExp(s.replace(/B</g, '(?<![\\p{L}\\d])').replace(/>B/g, '(?![\\p{L}\\d])'), 'giu');

// Números y abreviaturas como se escriben o se dicen de verdad
const TIT = 'nia|ni[ñn]a|se[ñn]o|se[ñn]ora|se[ñn]or|do[ñn]a|don|profe|doctora|doctor|t[ií]a|t[ií]o|comadre|compadre';
// "Karla 20 pan y 15 leche": un número con la cosa en singular es dinero, no cantidad
function sinDe(s) {
  const m = /^(.*?\p{L}[\s,]+)((?:\d+(?:\.\d+)?\s+\p{L}+(?:\s*,\s*|\s+y\s+|\s+|$)){2,})$/iu.exec(s); if (!m) return s;
  const L = [...m[2].matchAll(/(\d+(?:\.\d+)?)\s+(\p{L}+)/gu)]; if (!L.every(x => PRODUCTO.has(norm(x[2]))) || !L.some(x => +x[1] >= 10 && !/s$/i.test(x[2]))) return s;
  return m[1] + L.map(x => `${x[1]} de ${x[2]}`).join(' y ');
}
const orden = s => s.replace(/^(?:f[ií][ae](?:le|me|mele)|ap[uú]nt[ae](?:le|me|mele)?|an[oó]t[ae](?:le|me|mele)?|p[oó]ng[ae](?:le|me)|p[oó]n(?:le|me|ele|eme)|agr[eé]g[au]e?(?:le|me)|c[aá]rg[au]e?(?:le|me)|s[uú]m[ae](?:le|me)|[eé]ch[ae](?:le|me))(?:\s+(?:ah[ií]|por favor|porfa))*[\s,]+(?=\S)/i, '').replace(/^ah[ií][\s,]+(?=al?\s)/i, '').replace(/^al\s+(?=\p{L})/iu, 'el ').replace(/^a\s+(?=\p{L})/iu, '');
export const pulir = s => { const y = pulir1(s); return esCoreano(y) ? y : separa(y); };
function pulir1(s) {
  // "tres aguas, quince las tres": quince es por todo
  s = s.replace(I(`[\\s,]+(?:a |por |son |en )?((?:q\\s?)?\\d+(?:\\.\\d+)?|(?:(?:${DEC})(?: y (?:${UNID}))?|\\p{L}+)(?: (?:quetzales|cincuenta|veinticinco|setenta y cinco))?) (?:por )?(?:l[oa]s|ambos) (${CANT})(?=[\\s,.]*$|\\s*,|\\s+y\\s|\\s+para\\s)`), (x, n) => numero(partir(n), 0) || /^q/i.test(n) ? ' ' + n : x);
  // "vino por cinco de tortillas", "mi primo Wicho"
  s = s.replace(I('B<(?:vino|pas[oó]) a (?:pagar|abonar|dejar|cancelar)(?:me|le)?>B'), 'pagó');
  s = s.replace(I('B<(?:vino|pas[oó]) (?:a )?(?:por|traer|llevar|comprar)>B'), 'llevó');
  { const m = I(`^((?:\\p{L}+[\\s,]+){0,3}?)mi (?:${PAR}|amig[oa]|cuate) (\\p{L}{3,})`).exec(s); if (m && !PRODUCTO.has(norm(m[2])) && !numero(partir(m[2]), 0) && !esPago(m[2]) && !esFio(m[2]) && !FIO.has(norm(m[2]))) s = m[1] + s.slice(m[0].length - m[2].length); }
  s = s.replace(/(^|\s)1\/2(?=\s)/g, '$1media'); s = sinDe(s.replace(I(`B<(?:la|el) (?=(?:${TIT})\\s+(?!del?\\s)\\p{L}{3})`), '').replace(I('B<a un[oa](?=[\\s,.]*$|\\s*,|\\s+y\\s|\\s+quetzal)'), 'a 1'));
  return s.replace(/\bc\/\s?u\b/gi, 'cada uno').replace(/(?<!\p{L})(?:al?\s+)?(?:(?:tel[eé]?fono|tel|n[uú]mero|cel)\.?\s+)?(?<!\d)(?:\d{4}[- ]\d{4}|\d{8,})(?!\d)/giu, ' ')
    .replace(/(^|\s)\.(\d)/g, '$10.$2').replace(/(\d)\s*\+\s*(?=\d)/g, '$1 y ').replace(/(?<![\d.])(\d{1,3})[ .](\d{3})(?![\d.])/g, '$1$2')
    .replace(I(`B<(${DEC}) (${UNID})(?=[\\s,.]*$|\\s+quetzal|\\s+varas|\\s+pesos)`), '$1 y $2').replace(I(`B<veinte (${UNID})(?=[\\s,.]*$|\\s+quetzal)`), (_, u) => 20 + ({ un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9 })[u.toLowerCase()] + '')
    // "a dos cincuenta y un su Tortrix": ahí empieza otra cosa, no es cincuenta y uno
    .replace(I(`B<(${DEC}) y (un|una)(?: sus?)? (?!quetzal|varas|pesos|centavo|len)(?=\\p{L})`), '$1, $2 ').replace(I('B<(un|una|unos|unas) sus? (?=\\p{L})'), '$1 ')
    .replace(I('B<llevaron>B'), 'llevó').replace(I('B<pagaron>B'), 'pagó').replace(I('B<dejaron>B|B<me deja(?= [\\d\\p{L}])'), 'dejó').replace(I('[\\s,.]+(?:que )?(?:no se (?:le|te|me) (?:vaya a )?olvid[ea]r?|acu[eé]rdese)>B'), '').replace(I('B<(?:le |les )?cobr[eé]>B(?!le)'), ' pagó').replace(/\s+/g, ' ').trim();
}
const DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const DOW = '(domingo|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado)';
// "...y paga el sábado", "que paga a la quincena"
function promesa(s, X, hoy) {
  const re = I(`[\\s,.]+(?:(?:que|y|pero|dice que|me|lo|la|se|los|las|mañana)\\s+)*(?:paga|pagar[aá]|va a pagar|cancela|viene a pagar)\\s+(?:hasta\\s+|para\\s+)?(?:(?:a|en|para) la (quincena)|(?:a |en )?(?:el )?(fin) de mes|el ${DOW}|(ma[ñn]ana)|despu[eé]s|luego|otro d[ií]a)[\\s,.]*$`), m = re.exec(s);
  if (!m) { const n = I(`[\\s,.]+(?:a|para) la quincena$`); if (n.test(s)) { X.paga = 'quincena'; return s.replace(I(`[\\s,.]+(?:a|para) la quincena$`), ''); } return s; }
  if (m[1]) X.paga = 'quincena'; else if (m[2]) X.paga = 'mes'; else if (m[3]) X.promete = ((DIAS.indexOf(norm(m[3])) - hoy.getDay() + 7) % 7) || 7; else if (m[4]) X.promete = 1;
  return s.slice(0, m.index);
}
// "ayer", "antier", "el lunes": el apunte lleva esa fecha
function fecha(s, X, hoy) {
  if (/lo mismo|igual que|same/i.test(s)) return s;
  // "...y me debe tres de ayer": lo de hoy no fue ayer
  if (I('B<deb(?:e|ía|ia)>B.+ de (?:ayer|antier)[\\s.]*$').test(s) && montos(partir(s)).length > 1) { X.mezcla = true; return s.replace(I('B<(?:y )?(?:me )?deb(?:e|ía|ia)>B(.+) de (?:ayer|antier)[\\s.]*$'), ', $1 de antes'); }
  const pon = (re, f) => { const r = I(re), m = r.exec(s); if (m) { X.hace = f(m); s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length); } return !!m; };
  pon('[\\s,]*B<(?:desde )?hace (\\d+|una?|dos|tres|cuatro|cinco|seis|ocho|quince) (d[ií]as?|semanas?|mes(?:es)?)>B', m => { const n = numero(partir(m[1]), 0)?.v || 1; return Math.round(n * (/^d/i.test(m[2]) ? 1 : /^s/i.test(m[2]) ? 7 : 30)); }) ||
  pon('B<(?:antes de ayer|anteayer|antier|그저께)>B[\\s,]*', () => 2) || pon('B<(?:ayer|anoche|yesterday)>B[\\s,]*|어제\\s*', () => 1) || pon('(?<![가-힣])(?:지난\\s?(?:주\\s)?)?([일월화수목금토])요일(?:에)?(?=\\s)\\s*', m => ((hoy.getDay() - '일월화수목금토'.indexOf(m[1]) + 7) % 7) || 7) || pon(`B<(?:del?|el) ${DOW}(?: pasado)?>B[\\s,]*`, m => ((hoy.getDay() - DIAS.indexOf(norm(m[1])) + 7) % 7) || 7);
  s = s.replace(I('[\\s,]*B<(?:hoy )?(?:esta|(?:en|por|de) la) mañana>B[\\s,]*'), ' ');
  // "Víctor mañana 10 de pan": ese día no ha llegado y no es parte de lo que llevó
  if (X.hace === undefined) s = s.replace(I('(?<!B<(?:la|esta|de|cada|hasta|para|por|hoy) )[\\s,]*B<(?:pasado )?(?:mañana|manana|tomorrow)>B[\\s,]*'), (m, ...x) => { X.futura = true; return ' '; });
  return s.trim().replace(/^[\s,.]+/, '');
}
const NIEGA = [I('B<(?:no|ni|nunca|tampoco) (?:(?:me|le|nos|se|lo|la|ha|han|va|a|ya|quiere|quiso) )*(?:pag|abon|dio|dej[oó]|trajo|cancel|llev[oó])\\p{L}*'), I('B<(?:va a|van a|quiere|quieren|quer[ií]a|iba a|puede|podr[ií]a) (?:pagar|abonar|dejar|cancelar|venir)\\p{L}*'), I('B<(?:dijo|dice|dicen|quedó|quedo) (?:que|de) (?:\\S+ ){0,2}(?:paga|pagar[aá]?|abona|abonar[aá]?|cancela|trae)>B|^\\S+(?: \\S+)?,? (?:ma[ñn]ana|el (?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)) (?:me )?(?:paga|abona|trae|cancela)>B'), I("B<(?:did ?n['’ ]?t|has ?n['’ ]?t|have ?n['’ ]?t|wo ?n['’ ]?t|never|not|will|wants to|going to) (?:pay|paid|give|gave|take|took)\\p{L}*"), /(?:^|\s)(?:안|못)\s?(?:갚|냈|냄|줬|가져)|갚는대|갚겠|갚을\s?거|갚는다고|안\s?갚|(?:준|낸|준다|낸다|주겠|내겠)(?:대|다고|다고\s?함|다고\s?했)|내일.*(?:줄게|줄 거|준다|준대|낼게|낸다|갚)/];
const CORRIGE = I('B<(?:me equivoqu[eé]|equivocad[oa]|equivocaci[oó]n|b[oó]rr[ea](?:me|le|lo|la|melo|mela|selo)?|borrar|qu[ií]te(?:le|lo|me|selo)?|qu[ií]ta(?:le|lo|me|selo)|quitar|r[eé]st[ea](?:le|me|lo)?|restar|corrij\\p{L}*|corr[ií]g\\p{L}*|cambi[eé](?:le|lo)|c[aá]mbi[ea](?:le|lo)|no eran?|est[aá] mal|estaba mal|minus|delete|undo|remove|erase|wrong)>B|빼\\s?줘|빼기|지워|취소|잘못');

const pal = t => t && !t.num && /\p{L}/u.test(t.k);
const recorta = s => { let y = s; do { s = y; y = recorta1(s); } while (y !== s); return y; };
const recorta1 = s => s.replace(/^[\s,.;]+|[\s,.;]+$/g, '').replace(/^(?:y|pero|e|and|entonces|luego|después|ya)\s+/i, '').replace(/[\s,.;]+(?:y|pero|e|and|que|se|me|le|ya|solo|sólo|nada más)$/i, '').replace(/[\s,.;]+(?:y|pero|e)$/i, '');
const CORTE_P = /^(pag|abon|dej[oó]|dejar|dejando|dej[aá]ndo|dio|trajo|cancel|recib|entreg|deposit|transfiri|mand[oó]$|devolvi)/i;
const esPago = w => PAGO.has(norm(w)) && CORTE_P.test(w), esFio = w => /^(llev[oó]|lleva|llevando|llevar|sac[oó]|pidi[oó]|compr[oó]|agarr[oó]|quiere|pide|debe|debía|debia)$/i.test(w);

// Una sola persona: puede pagar y llevar en la misma frase
function partes(s, clientes, idioma, memoria) {
  const uno = x => leer(x, clientes, idioma, memoria), r = uno(s), W = s.split(/\s+/), limpia = w => w.replace(/[,.;:]+$/, '');
  const V = W.map((w, i) => ({ i, t: esPago(limpia(w)) && !/^(la|el|una|su|de|del)$/i.test(W[i - 1] || '') ? /^devolvi/i.test(w) ? 'dev' : 'pago' : esFio(limpia(w)) ? 'fio' : '' })).filter(v => v.t);
  if (!V.length || !(r.nombre || r.cliente)) return [r];
  // Se saca el nombre y cada trozo se lee aparte con él
  const D = norm(r.dicho || r.nombre).split(' '); let p = W.findIndex((_, i) => D.every((d, k) => norm(W[i + k] || '') === d)); if (p < 0) return [r];
  const L = D.length, SV = W.map((w, i) => i >= p && i < p + L ? '' : w), nombre = r.dicho || r.nombre;
  const T = []; let ini = 0, tipo = null; const antes = SV.slice(0, V[0].i).join(' '), hay = montos(partir(antes)).length > 0;
  if (hay && V[0].t !== 'fio') { tipo = 'fio'; } else tipo = V[0].t;
  for (const v of V) if (v.t !== tipo) { T.push([tipo, SV.slice(ini, v.i).join(' ')]); ini = v.i; tipo = v.t; }
  T.push([tipo, SV.slice(ini).join(' ')]); if (T.length < 2) return [r];
  const R = [];
  for (const [t, x] of T) {
    const y = recorta(x.replace(/\s+/g, ' ').trim()); if (!y || !/\d/.test(y) && !montos(partir(y)).length && !/\b(todo|la mitad)\b/i.test(y) && !partir(y).some(z => PRODUCTO.has(z.k))) continue;
    const z = especial(`${nombre}, ${y}`, clientes, idioma, memoria); const p = t === 'dev' ? 'pago' : t; if (z.tipo !== p && !z.todo) z.duda = true; z.tipo = p; if (t === 'dev') z.devol = true; if (/\bdeb(?:e|ía|ia)\b/i.test(y) && !z.concepto) z.debe = true; R.push(z);
  }
  if (R.length < 2) return R.length && R[0].centavos ? R : [r];
  return R;
}
// Una persona, una cosa: lo que se lee distinto a como suena
function especial(s, clientes, idioma, memoria) {
  let duda = false, desc = 0, mitad = false, menos = 0; const mira = (re, f) => { const m = I(re).exec(s); if (m) { f(m); s = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).trim(); } };
  const cant = x => montos(partir(x))[0]?.c || 0;
  mira('[\\s,]+menos (.+?) de (?:descuento|rebaja)', m => { desc = cant(m[1]); duda = true; });
  mira('(?<=B<tod[oa]) menos ([^,]+)$', m => { menos = cant(m[1]); });
  mira('B<la mitad>B(?: de (?:la cuenta|lo que debe|su cuenta))?', () => { mitad = true; }); if (mitad) s += ' todo';
  const r = leer(s, clientes, idioma, memoria);
  if (mitad && r.todo) r.mitad = true; if (menos) { r.menos = menos; r.todo = true; r.centavos = 0; r.tipo = 'pago'; }
  if (desc && r.centavos > desc) { r.centavos -= desc; delete r.items; }
  if (duda) r.duda = true; return r;
}

const TOTAL = I('B<(?:me |nos )?(?:debe|deben|deb[ií]an?|qued[oó] debiendo|queda debiendo|est[aá] debiendo|owes?|still owes)>B');
// Una persona completa: devuelve uno o varios apuntes
function persona(s, orig, clientes, idioma, memoria) {
  let queda = 0, m;
  // "...y me queda debiendo siete": no es otro fiado, sirve para revisar la cuenta
  if ((m = I('[\\s,.]+(?:y |ya |entonces )*(?:me |le |nos )?(?:queda|qued[oó]|resta|restan|quedan)(?: a)?(?: debiendo| pendientes?)?(?: (.+))?$').exec(s)) && (!m[1] || montos(partir(m[1]))[0]?.ini === 0) && (montos(partir(s.slice(0, m.index))).length || !m[1])) {
    // "se llevó cuatro cervezas y me quedó debiendo 48": sin otro precio, eso es lo que cuesta
    const antes = s.slice(0, m.index), r = m[1] && leer(antes, clientes, idioma, memoria);
    if (r && r.tipo === 'fio' && !r.centavos && !r.todo && r.concepto) s = `${antes} ${m[1]}`; else { queda = m[1] ? montos(partir(m[1]))[0].c : 0; s = antes; }
  }
  s = s.replace(I('[\\s,.]+(?:y |pero )(?:me lo |me la |me los |me )?(?:debe|no (?:me )?(?:lo )?pag[oó](?: nada)?|no (?:me )?dio nada|qued[oó] debiendo)$'), '');
  // "no debe 330, debe 80"
  let otra = false; const nd = I('B<(?:ya )?no (?:me )?debe>B(.+?)(?:debe|son|eran?|es)>B').exec(s); if (nd) { s = s.slice(0, nd.index) + ' debe ' + s.slice(nd.index + nd[0].length); otra = true; }
  let vuelto = false; s = s.replace(I('[\\s,]*(?:y )?(?:le |se )?(?:di|dimos|dio|d[ií]) (?:\\S+ ){1,4}?(?:de )?(?:vuelto|vueltos|cambio)>B'), () => { vuelto = true; return ''; }).replace(I('[\\s,]*(?:con|de) (?:un |el )?billete de \\S+(?: quetzales)?'), () => { vuelto = true; return ''; });
  const R = partes(s, clientes, idioma, memoria);
  if (R.length === 1 && !R[0].items) { const e = especial(s, clientes, idioma, memoria); if (e.mitad || e.menos || e.centavos !== R[0].centavos) R[0] = e; }
  for (const r of R) {
    if (queda) r.dijoQueda = queda; if (vuelto) r.duda = r.vuelto = true;
    if (r.tipo === 'fio' && !r.concepto && !r.todo && TOTAL.test(' ' + (idioma === 'en' ? orig : s))) r.debe = true; TOTAL.lastIndex = 0; if (otra) r.debe = r.otra = true;
    if (/devolvi[oó]|regres[oó]/i.test(s) && r.tipo === 'pago' && r.concepto) r.devol = true;
    if (/(^|\s)-\d/.test(s)) r.duda = true; if (idioma === 'en' && !/\bowe/i.test(orig)) delete r.debe; r.varias = R.length > 1;
  }
  return R;
}

// La última versión de lo dicho: "dos cervezas, no, tres cervezas de a quince"
function retracta(s) {
  const m = I('^(.*?)[\\s,.]+(?:(?:no|digo|perd[oó]n|mejor dicho|mejor|sorry|i mean)[\\s,.]+)+(.+)$').exec(s); if (!m) return s;
  const A = m[1].split(/\s+/), B = partir(m[2]); const n = numero(B, 0) || (/^(un|una)$/.test(B[0]?.k) ? { fin: 1 } : null), p = n && B[n.fin]; if (!pal(p)) return s;
  for (let i = A.length - 1; i > 0; i--) if (raiz(A[i]) === raiz(p.o)) { let j = i; while (j > 0 && numero(partir(A[j - 1]), 0)) j--; const cola = montos(B).some(g => g.ini > n.fin) ? '' : A.slice(i + 1).join(' '); return [...A.slice(0, j), m[2], cola].filter(Boolean).join(' '); }
  return s;
}
// "3 leches a 10 para Don Otto": el nombre al final pasa adelante
function alFrente(s, clientes) {
  const T = partir(s); if (!(numero(T, 0) || PRODUCTO.has(T[0]?.k) || /^(un|una|unos|unas|media|medio)$/.test(T[0]?.k || ''))) return s;
  // "3 panes Lupe"
  { const k = ' ' + norm(s), q = c => { const L = [norm(c.nombre), norm(c.nombre).split(' ').filter((w, i) => i || !TITULO.has(w)).join(' ')]; return L.find(n => n.length > 2 && k.endsWith(' ' + n)); }, H = clientes.map(c => [c, q(c)]).filter(x => x[1]).sort((a, b) => b[1].length - a[1].length); if (H.length) { const W = s.split(/\s+/), n = H[0][1].split(' ').length; if (W.length > n && !/^(?:para|a|de|del)$/i.test(W[W.length - n - 1])) return `${W.slice(-n).join(' ')}, ${W.slice(0, -n).join(' ')}`; } }
  const m = I('^(.+?)[\\s,]+(?:para|a|de)\\s+(?:la cuenta de )?(\\S+(?:\\s+\\S+){0,4})$').exec(s); if (!m) return s;
  const W = s.split(/\s+/);
  for (let i = 1; i < W.length; i++) { if (!/^(para|a|de)$/i.test(W[i - 1])) continue; const cola = W.slice(i).join(' '), r = entender(cola, clientes); if (!r.centavos && !r.concepto && (r.cliente || TITULO.has(norm(W[i])) || NOMBRES.has(norm(W[i])))) return `${cola}, ${W.slice(0, i - 1).join(' ')}`; }
  return s;
}

// Corta la frase donde empieza otra persona
function personas(s, clientes, idioma, memoria) {
  const W = s.split(/\s+/), lim = w => norm(w || ''), propios = clientes.map(c => norm(c.nombre).split(' ')).filter(n => n.join('').length > 2);
  const empieza = i => { const k = lim(W[i]), sig = lim(W[i + 1]); if (['don', 'doña', 'seño', 'dona', 'seno'].includes(k) && sig && !PRODUCTO.has(sig) && !numero(partir(W[i + 1]), 0)) return true; if (NOMBRES.has(k) && !PRODUCTO.has(k) && !(k === 'luz' && !/^L/.test(W[i]))) return true; return propios.some(n => n.every((w, j) => lim(W[i + j]) === w)); };
  const noCorta = new Set(['a', 'de', 'para', 'del', 'con', 'hijo', 'hija', 'la', 'el', 'don', 'dona', 'doña', 'seno', 'seño', 'esposa', 'esposo', 'mama', 'papa', 'hermana', 'hermano', 'vecina', 'jose', 'maria', 'ana', 'juan', 'luis', 'rosa', 'carlos', 'marta']);
  const C = []; let u = 0;
  for (let i = 1; i < W.length; i++) {
    if (!empieza(i)) continue; const ant = lim(W[i - 1]); let j = i; if (['la', 'el'].includes(ant) && i > 1) j = i - 1; else if (noCorta.has(ant)) continue; if (j <= u) continue;
    const a = recorta(W.slice(u, j).join(' ')), r = leer(a, clientes, idioma, memoria);
    if (!(r.cliente || r.nombre || r.opciones.length)) continue;
    // "Juan y Rosa pagaron 5": dos personas y una sola cantidad
    if (!r.centavos && !r.todo && !r.concepto && /^(y|e|and)$/.test(lim(W[j - 1])) && !C.length) { const resto = W.slice(j).join(' '), n2 = entender(resto, clientes, idioma), d = n2.dicho && resto.toLowerCase().startsWith(n2.dicho.toLowerCase()) ? n2.dicho : W[j], cola = resto.slice(d.length).replace(I('B<(?:cada un[oa]|cada quien)>B'), '').trim(); if (montos(partir(cola)).length) return { pares: [`${a} ${cola}`, `${d} ${cola}`], cada: I('B<cada (?:un[oa]|quien)>B').test(resto) }; }
    if (!r.centavos && !r.todo && !r.mismo && !(r.concepto && /\d|^(?:un|una|dos|tres|cuatro|cinco|seis)\s/i.test(r.concepto) && partir(r.concepto).some(t => PRODUCTO.has(t.k)))) continue; C.push(a); u = j; i = Math.max(i, j);
  }
  return { L: [...C, W.slice(u).join(' ')] };
}

const pide = r => ({ ...r, duda: true });
export function atender(texto, clientes, idioma = 'es', memoria = () => 0, hoy = new Date()) {
  const X = {}; let s = limpiar0(texto); if (!esCoreano(s)) s = verbos(medidas(rodeos(fechas(s, X, hoy), X, memoria)), X); s = pulir1(s); const base = { dicho: texto };
  if (esCoreano(s)) return coreano(s, texto, clientes, memoria, X, hoy);
  // "casa blanca pagó 20": son dos palabras del nombre de una sola clienta, Señora Casa Blanca
  { const W = s.split(' '), nm = clientes.map(c => ` ${norm(c.nombre)} `); for (let n = Math.min(4, W.length); n > 1; n--) { const a = ` ${norm(W.slice(0, n).join(' '))} `; if (/\d|,/.test(W.slice(0, n).join(' ')) || a.length < 8) continue; const L = clientes.filter((c, i) => nm[i].endsWith(a)); if (nm.includes(a)) break; if (L.length === 1) { s = `${L[0].nombre} ${W.slice(n).join(' ')}`.trim(); X.apodo = W.slice(0, n).join(' '); } if (L.length) break; } }
  // "Cooperativa Santa Ana 3 rebozos a 275": todo lo que va con mayúscula antes del número es el nombre
  { const m = /^(\p{Lu}[\p{L}.]+(?:\s+(?:(?:de|del|la|las|los|y|viuda|vda\.?)\s+){0,3}\p{Lu}[\p{L}.]+)+)\s+(?=\d[\d.,]*(?:\s+\p{Ll}|$)|(?!(?:de|del|la|las|los|el|y|e)\s)\p{Ll}+\s)/u.exec(s); if (m && idioma === 'es' && !/ y (?=(\p{L}+))/u.test(m[1].replace(/ y (\p{L}+)/gu, (x, w) => NOMBRES.has(norm(w)) ? x : ' ' + w)) && m[1].split(' ').length > 2 && !m[1].split(' ').slice(1).some(w => PRODUCTO.has(norm(w)) && !NOMBRES.has(norm(w))) && !clientes.some(c => `${norm(s)} `.startsWith(norm(c.nombre) + ' '))) X.largo = m[1]; }
  // "C. L. 50" son iniciales; "Prueba Uno" sin otro número es un nombre
  { const m = /^((?:\p{Lu}\.\s*){2,3})(?=\s|$)/u.exec(s) || !/\d/.test(s) && /^(\p{Lu}\p{L}+ Uno)$/u.exec(s); if (m) X.largo = m[1].trim(); }
  // "12 varas 240": con otro número atrás, las varas son medida y no quetzales
  if (/\d\s+varas(?:\s+de\s+\p{L}+)?\s+(?:a\s+|por\s+)?q?\s*\d[\d.,]*$/iu.test(s)) { X.varas = true; s = s.replace(/varas/i, 'yardas'); }
  if (X.largo) s = s.replace(X.largo, 'Zutana');
  // "Chepe 20 y chino pagó 50": chino es El Chino, si no hay otro
  { const pelado = c => norm(c.nombre).replace(/^(?:el|la|don|dona|seno|nia|senora|senor|sr|sra) /, ''); s = s.replace(/(\sy\s+)(\p{L}{3,})(?=\s+(?:(?:me|ya)\s+)*(?:pag|abon|di[oó]\s|dej|debe\s|llev|\d))/giu, (x, y, w) => { const L = clientes.filter(c => pelado(c) === norm(w)); return L.length === 1 ? y + L[0].nombre : x; }); }
  s = s.replace(I('B<(\\d[\\d.]*) (litros?|libras?|metros?|galones|gal[oó]n|yardas?|quintal(?:es)?|onzas?|kilos?)( de \\p{L}+)?$'), (x, n, u, d) => montos(partir(s)).length === 1 ? (X.sinQ = `${n} ${u}${d || ''}`, x) : x);
  const crudo = s, en = idioma === 'en' && esIngles(s); if (!en) s = separa(s); else s = pulir(verbos(medidas(rodeos(deIngles(s), X, memoria)), X));
  s = promesa(s, X, hoy); if (X.hace === undefined) s = fecha(s, X, hoy); s = recorta(limpiar(s)) || s; s = orden(s);
  // "Al Juan apúntele": es Juan, si no hay otro "el Juan"
  s = s.replace(/^(?:el|la) (\p{L}{3,})(?=[\s,])/iu, (x, n) => clientes.filter(c => norm(c.nombre) === norm(n)).length === 1 && !clientes.some(c => norm(c.nombre) === norm(x)) ? n : x);
  s = s.replace(I(`,\\s*(?:la|el|es)\\s+(?:(?:${PAR}|se[ñn]ora)(?: del?(?: la| el)? [^,\\d]+?)?|del?(?: la| el)? \\p{L}+)\\s*,(?=.*\\S)`), ', ');
  s = s.replace(I('[\\s,]+(?:y |pero )?(?:todav[ií]a )?no (?:me )?(?:pag[oó]|dio|dej[oó])(?: nada)?$'), x => montos(partir(s)).length ? '' : x);
  const quien = z => { const r = entender(z.replace(CORRIGE, ' ').replace(I('B<(?:ay|uy|no|eso|esa|ese|lo|la cuenta|perd[oó]n|a|de|eran?|es|fue|son|sorry|that|it was)>B(?=\\s)'), ' ').replace(/\s+/g, ' ').trim(), clientes, idioma); const c = r.cliente || buscado(z, clientes); return { cliente: c, nombre: c?.nombre || '', opciones: c ? [] : r.opciones }; };
  if (NIEGA.some((re, i) => { re.lastIndex = 0; return re.test(i === 3 ? crudo : s); }) && !/quiere\s+\d|no debe/i.test(s)) return { ...base, que: 'nada', ...quien(s) };
  CORRIGE.lastIndex = 0; if (CORRIGE.test(s) || I('^(?:(?:ay|uy|no|perd[oó]n|disculpe)[\\s,]+)+.*B<(?:eran?|es|son|fue|fueron)>B').test(s) || I('B<menos \\d').test(s) && !I('B<(?:tod[oa]|descuento|rebaja)>B').test(s) || idioma === 'en' && I('B<(?:minus|wrong|delete|undo)>B').test(crudo)) { const G = montos(partir(s)); return { ...base, que: 'corrige', ...quien(s), centavos: G.at(-1)?.c || 0 }; }
  if (I('B<no debe (?:ya |nada)|B<ya no (?:me )?debe>B').test(s) && !I('debe>B.+debe>B').test(s)) return { ...base, que: 'nada', ...quien(s) };
  s = alFrente(retracta(s), clientes);
  const P = personas(s, clientes, idioma, memoria);
  let R = P.pares ? P.pares.flatMap(x => persona(x, crudo, clientes, idioma, memoria)).map(r => P.cada ? r : pide(r)) : P.L.reduce((L, x) => {
    const Y = persona(x, crudo, clientes, idioma, memoria), a = L.at(-1);
    // "Marta pagó 50 y Rosa 30": las dos pagaron
    if (a?.tipo === 'pago' && Y.length === 1 && Y[0].tipo === 'fio' && Y[0].centavos && !Y[0].concepto && !partir(x).some(t => FIO.has(t.k))) Y[0].tipo = 'pago';
    return [...L, ...Y];
  }, []);
  // "tres cocas", sin decir quién: el tres no es dinero
  if (R.length === 1 && !R[0].nombre && !R[0].cliente && !R[0].opciones.length && (numero(partir(s), 0) || PRODUCTO.has(partir(s)[0]?.k))) { const y = leer(`Zutana, ${s}`, [], idioma, memoria); if (y.nombre === 'Zutana') R = [{ ...y, nombre: '', dicho: '' }]; }
  if (R.length > 1) R = R.filter(r => r.centavos || r.todo || r.mismo || r.cliente || r.concepto);
  // "...y don Chepe lo mismo": lo mismo que se acaba de decir
  R.forEach((r, i) => { const a = R[i - 1]; if (i && r.mismo && a.centavos && a.tipo === 'fio') { delete r.mismo; Object.assign(r, { centavos: a.centavos, concepto: a.concepto, items: a.items }); } });
  if (X.saldado) R = R.flatMap(r => r.tipo === 'fio' && r.centavos && r.concepto ? [r, { ...r, tipo: 'pago', concepto: '', items: undefined, falta: false }] : [r]);
  // "2 aguas a 5, devolvió 1": devuelve una de esas
  R.forEach((r, i) => { const a = R[i - 1], y = a?.items?.length === 1 && a.items[0], k = r.centavos / 100; if (r.tipo === 'pago' && y && !r.concepto && /devolvi[oó]/i.test(s) && Number.isInteger(k) && k > 0 && k <= y.q) { r.centavos = Math.round(y.c / y.q) * k; r.concepto = `${k} ${y.n.replace(/^\S+ (?=\S)/, '')}`; r.devol = true; } });
  // "coca 18, pagó 13, debe 5": ese 5 es lo que queda, no otro fiado
  if (R.length > 2 && R.at(-1).debe && R.at(-2).tipo === 'pago') { const u = R.pop(); R.at(-1).dijoQueda = u.centavos; }
  if (X.suma) R.at(-1).duda = true;
  if (X.pariente) for (const r of R) if (!r.cliente && / de /i.test(r.dicho || '')) { const c = clientes.find(c => norm(c.nombre) === norm(X.pariente)); r.nombre = r.dicho = X.pariente; r.opciones = []; if (c) r.cliente = c; }
  if (X.nota) for (const r of R) if (r.tipo === 'pago') { r.concepto = X.nota; r.duda = true; }
  // "cervezas 24 y hielo 7, total 31": el total ya dicho no se suma otra vez
  const tt = /^(.+?\d.*?\d.*?)[\s,]+(?:en )?total (?:de )?(\d+(?:\.\d+)?)$/i.exec(s);
  if (tt && !X.tot) { const y = atender(tt[1], clientes, idioma, memoria, hoy); if (y.R?.length === 1 && y.R[0].centavos === Math.round(tt[2] * 100)) return { ...y, dicho: texto, R: y.R.map(r => ({ ...r, texto })) }; }
  if (X.largo) for (const r of R) if (norm(r.nombre) === 'zutana') { r.nombre = r.dicho = X.largo; r.opciones = []; r.cliente = clientes.find(c => norm(c.nombre) === norm(X.largo)) || null; }
  if (X.sinQ && R.length === 1 && R[0].tipo === 'fio' && R[0].centavos === Math.round(parseFloat(X.sinQ) * 100)) Object.assign(R[0], { centavos: 0, debe: false, falta: true, duda: false, concepto: X.sinQ, items: [{ n: X.sinQ, q: parseFloat(X.sinQ), c: 0, p: X.sinQ.replace(/^\S+ /, '') }] });
  // "Hotel San José" y ya hay un "Hotel San José de la Montaña": puede ser el mismo, se pregunta
  for (const r of R) if (!r.cliente && !r.opciones.length && r.nombre && / /.test(r.nombre)) r.opciones = clientes.filter(c => norm(c.nombre).startsWith(norm(r.nombre) + ' ')).slice(0, 5);
  if (X.varas) for (const r of R) { const v = z => z?.replace(/yarda/gi, 'vara'); r.concepto = v(r.concepto); for (const y of r.items || []) { y.n = v(y.n); if (y.p) y.p = v(y.p); } }
  if (X.apodo) for (const r of R) if (r.cliente) r.parecido = true;
  X.solo = P.pares || P.L.length > 1 ? 2 : 1;
  return { ...base, que: 'apunte', R: R.map(r => cierra(r, s, X, clientes, texto)) };
}
const limpiar0 = s => s.replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
const buscado = (z, clientes) => { const N = ` ${norm(z)} `, sin = n => norm(n).split(' ').filter((w, i) => i || !TITULO.has(w)).join(' '), L = clientes.filter(c => N.includes(` ${norm(c.nombre)} `)); if (L.length) return L.sort((a, b) => b.nombre.length - a.nombre.length)[0]; const M = clientes.filter(c => sin(c.nombre) && N.includes(` ${sin(c.nombre)} `)); return M.length === 1 ? M[0] : null; };

// Últimas revisiones: lo que no calza se marca para que la persona lo vea
function cierra(r, s, X, clientes, texto) {
  r = { ...r, texto }; for (const k of ['paga', 'promete']) if (X[k] !== undefined && r.tipo === 'fio') r[k] = X[k]; if (X.hace) r.hace = X.hace; if (X.futura) r.futura = true; if (X.mezcla) r.duda = true;
  if (r.tipo === 'pago' && /^(?:ya|me|y|que|\s)+$/i.test(r.concepto || '')) r.concepto = '';
  const c = r.cliente;
  if (c && r.dicho && norm(r.dicho) !== norm(c.nombre) && !(c.alias || []).includes(norm(r.dicho))) r.parecido = true;
  // "Marta vecina 5": puede ser otra Marta
  if (c && r.concepto && CALIF.test(r.concepto) && !norm(c.nombre).split(' ').includes(norm(r.concepto).split(' ')[0])) { const q = r.concepto.match(CALIF)[0]; r.opciones = [c]; r.cliente = null; r.nombre = r.dicho = `${r.dicho || r.nombre} ${q}`; r.concepto = r.concepto.slice(q.length).trim(); delete r.items; delete r.parecido; }
  // El nombre de otra persona quedó entre las cosas
  if (r.concepto && norm(r.concepto).split(' ').some(w => NOMBRES.has(w) && !PRODUCTO.has(w) && w !== 'luz')) r.duda = true;
  const TT = partir(s), G = montos(TT).filter(g => g.moneda || g.c % 100 || !(pal(TT[g.fin]) && (PRODUCTO.has(TT[g.fin].k) || /s$/.test(TT[g.fin].k)))), solo = X.solo > 1; if (!r.items && G.length > 1 && !r.debe && !r.todo && !r.dijoQueda && !r.varias && !solo && r.tipo === 'fio' && !r.falta) r.duda = true;
  // Solo cantidades: "Marta 10 y 20" se suma
  const n = r.dicho && norm(s).startsWith(norm(r.dicho)) ? partir(s).slice(norm(r.dicho).split(' ').length) : null;
  if (n && montos(n).length > 1 && !solo && !r.varias && /^[\d\s.,y]*$/.test(r.concepto) && r.tipo === 'fio' && !r.debe && n.every(t => t.num || !pal(t) || t.k === 'y' || numero([t], 0))) { r.centavos = montos(n).reduce((a, g) => a + g.c, 0); r.duda = true; r.concepto = ''; delete r.items; }
  if (/\d\s*-\s*\d|\dx\d/i.test(texto)) r.duda = true;
  if (!X.nota && !r.todo && !r.mismo && !solo && !r.varias && !X.saldado && !r.falta && r.centavos && !(r.items && r.duda) && (sobra(s, r) || pegado(s, r))) { r.duda = true; r.sobra = true; }
  if (!X.nota && !X.saldado && !r.todo && !r.mismo && r.centavos && !(r.items && r.duda) && raro(r)) r.duda = true;
  // "El", "Vino", "New" no son nombres: se pregunta de quién es
  if (!r.cliente && !r.opciones.length && /^(?:el|la|vino|era|cliente|new|how|hoy|i|the|otra|otras|otro|오늘)$/i.test(norm(r.nombre || ''))) r.nombre = r.dicho = '';
  if (/\b(?:vueltos?|cambio)\b/i.test(s) && !X.nota) r.duda = true;
  // Los envases no son dinero
  if (/\b(?:envases?|cascos?)\b/i.test(texto) && !r.items) { r.centavos = 0; r.duda = true; }
  if (r.centavos > 1e8) { r.centavos = 0; delete r.items; r.duda = true; } else if (r.centavos > 2e6) r.duda = true;
  return r;
}

function coreano(s, texto, clientes, memoria, X, hoy) {
  s = fecha(s.replace(/^(.{0,8}?)(?:오늘|방금)(?:\s*(?:아침|점심|저녁|오전|오후))?(?:에)?\s+/, '$1'), X, hoy).replace(/(\S+)\s*다스/g, (x, n) => ({ 반: '6개', 한: '12개', 두: '24개', 세: '36개' })[n] || (/^\d+$/.test(n) ? n * 12 + '개' : x)).replace(/(?:(?:개|병|캔|봉지|판|팩|통)당|(?:하나|한\s*(?:개|병|캔|봉지|판|팩|통))(?:에|당))\s*(\d+(?:\.\d+)?)\s*(?:케찰)?/g, '$1씩'); const base = { dicho: texto };
  const quien = () => { const c = buscado(s, clientes); return { cliente: c, nombre: c?.nombre || '', opciones: [] }; };
  if (NIEGA[4].test(s) && !/덜/.test(s)) return { ...base, que: 'nada', ...quien() };
  CORRIGE.lastIndex = 0; if (CORRIGE.test(s)) return { ...base, que: 'corrige', ...quien(), centavos: montos(partir(s)).at(-1)?.c || 0 };
  const a = s.replace(/^(\S+)\s+(?:아주머니|아줌마|아저씨|할머니|할아버지|사장님)(?=\s)/, (t, n) => !clientes.some(c => norm(c.nombre) === norm(n)) || clientes.some(c => norm(c.nombre).startsWith(norm(t))) ? t : n), uno = x => leer(x, clientes, 'ko', memoria);
  const m = /^(\S+(?:\s+\S+)?)\s+(\d+(?:\.\d+)?)\s*(?:케찰)?(?:을|를)?\s*(?:갚고|내고|주고|갚았고|냈고)[\s,]+(.+)$/.exec(a);
  let L = m && (/\d|[일이삼사오육칠팔구십]/.test(m[3]) || uno(`${m[1]} ${m[3]}`).items) ? [uno(`${m[1]} ${m[2]}케찰 갚음`), uno(`${m[1]} ${m[3].replace(/\s*(가져감|가져갔어요?|가져갔음|외상)$/, '')}`)] : null;
  // "콜라 2개 5씩 가져가고 5 냄": se lo llevó y pagó
  const lp = !L && /^(.+?)\s*(?:을|를)?\s*(?:가져가고|가져갔고|외상하고|사고|사가고)[\s,]+(\d+(?:\.\d+)?)\s*(?:케찰)?(?:을|를|만)?\s*(?:냄|냈|갚|줌|줬)\S*$/.exec(a);
  if (lp) { const f = uno(lp[1]); if ((f.cliente || f.nombre) && f.tipo === 'fio') L = [f, uno(`${f.dicho || f.nombre} ${lp[2]}케찰 갚음`)]; }
  // "우유 하나 20 갚고": se llevó una y pagó 20
  const cp = !L && /^(.+?(?:하나|둘|셋|(?:\d+|한|두|세|네|다섯|여섯)\s*(?:개|병|캔|봉지|판|팩|통|갑)))[\s,]+(\d+(?:\.\d+)?)\s*(?:케찰)?(?:을|를|만)?\s*(?:갚|냄|냈|내고)\S*$/.exec(a);
  if (cp) { const f = uno(cp[1]); if (f.items && f.tipo === 'fio' && (f.cliente || f.nombre)) L = [f, uno(`${f.dicho || f.nombre} ${cp[2]}케찰 갚음`)]; }
  // "콜라 2개 5씩 반품": lo devolvió
  if (!L && /(?:반품\S*|반납\S*|돌려\s?줌|돌려\s?줬\S*|환불\S*)\s*$/.test(a)) { const f = uno(a.replace(/\s*(?:반품\S*|반납\S*|돌려\s?줌|돌려\s?줬\S*|환불\S*)\s*$/, '')); L = [{ ...f, tipo: 'pago', devol: true, items: undefined, duda: !f.centavos || !f.items }]; }
  if (!L) { const W = a.split(/\s+/), cortes = []; let u = 0; for (let i = 2; i < W.length; i++) { const c = clientes.some(c => W.slice(i, i + norm(c.nombre).split(' ').length).map(w => norm(w).replace(/(이|가|은|는)$/, '')).join(' ') === norm(c.nombre)); if (!c) continue; const x = W.slice(u, i).join(' ').replace(/[\s,]*(?:이고|하고|그리고)$/, ''), r = uno(x); if ((r.cliente || r.nombre) && (r.centavos || r.todo)) { cortes.push(x); u = i; } } L = [...cortes, W.slice(u).join(' ')].map(uno); }
  return { ...base, que: 'apunte', R: L.map(r => { const y = cierra({ ...r, varias: L.length > 1 }, a, X, clientes, texto); if (/\d/.test(y.concepto || '') && !y.items) y.duda = true; return y; }) };
}

// El reconocedor da varias versiones: gana la que mejor se entiende; si las demás dicen otra cosa, se pide revisar.
// "pastillas D1210", "bujías BKR5E": el código de la pieza viaja tapado para que nadie lo parta ni lo cuente
const COD = /(?<![\p{L}\d.,-])(?!q\d)(?=[\p{L}\d/-]*\d)(?=[\p{L}\d/-]*\p{L})(?:(?=[A-Z\d/-]*[A-Z])[A-Z\d][A-Z\d/-]{2,}|[a-z]{1,2}-?\d{3,}[a-z]?)(?![\p{L}\d]|[.,]\d)/gu;
const letra = i => 'zq' + String.fromCharCode(97 + i) + 'x';
export function oirTodo(V, clientes, idioma, memoria, hoy) {
  const C = [], M = V.map(v => v.replace(COD, c => /^Q\d|^\d+(?:X|KG|LB|ML|L|G|OZ|C\/U)$/.test(c) || clientes.some(y => y.nombre.includes(c)) ? c : letra(C.push(c) - 1)));
  // "clavo 2 1/2 a 8.50", "varilla 3/8 40": es la medida de la cosa
  M.forEach((v, i) => { M[i] = v.replace(/(?<=\p{L}+\s+(?:\S+\s+)*\p{L}{3,}\s+(?:de\s+)?)(\d{1,2}(?:\s+\d\/\d{1,2}|\/\d{1,2})?\s*(?:pulgadas?|pulg)|\d{1,2}\s+\d\/\d{1,2}|\d{1,3}\/\d{1,3})(?=\s*(?:["”,]|$|q?\d|(?:a|por|x|en)\s+q?\d))/giu, c => letra(C.push(c) - 1)); });
  if (!C.length) return oirTodo0(V, clientes, idioma, memoria, hoy);
  const pon = s => s.replace(/zq([a-z])x/gi, (_, l) => C[l.toLowerCase().charCodeAt(0) - 97] ?? _), x = oirTodo0(M, clientes, idioma, memoria, hoy);
  const abre = o => { for (const k in o) if (typeof o[k] === 'string') o[k] = pon(o[k]); return o; }; abre(x); for (const r of x.R || []) { abre(r); r.items = r.items?.map(y => abre({ ...y })); } return x;
}
// "filtro 125 aceite 90": son dos cosas con su precio, no una sola de 90
const UNI2 = /^(?:de|del|en|a|al|por|x|con|para|y|e|o|cada|libras?|onzas?|litros?|gramos?|metros?|pulgadas?|varas?|yardas?|galon(?:es)?|cajas?|bolsas?|unidades|docenas?|quetzales|varas|pesos|centavos|horas?|dias?|días?|hojas|capsulas|cápsulas|tabletas|pastillas|mililitros|kilos?|menos|mas|más|debe|queda|pagó|pago|dio|son|es|era|abon[oó])$/i;
const dosCosas = s => s.replace(/(\p{L}{4,})\s+(\d+(?:[.,]\d{1,2})?)\s+(\p{L}{4,})(?=(?:\s+\p{L}+){0,3}\s+q?\d+(?:[.,]\d+)?\s*$)/giu, (t0, a, q, b, i) => !i || +q.replace(',', '.') < 5 || UNI2.test(a) || UNI2.test(b) || /^(?:talla|numero|número|modelo|calibre|tamaño|canal|ruta|serie)$/i.test(a) || NOMBRES.has(norm(a)) || NOMBRES.has(norm(b)) || /(?:es|os|as)$/i.test(b) ? t0 : `${a} ${q}, ${b}`);
function oirTodo0(V, clientes, idioma, memoria, hoy) {
  if (idioma === 'es') V = V.map(dosCosas);
  const L = V.map((v, i) => { const x = atender(v, clientes, idioma, memoria, hoy); return { x, p: x.que === 'apunte' ? x.R.reduce((a, r) => a + (r.cliente ? 3 : r.opciones.length ? 2 : r.nombre ? 1 : 0) + (r.centavos || r.todo || r.mismo ? 3 : 0) - (r.duda ? 2 : 0), 0) / x.R.length - i * .1 : (i ? 1 : 7) }; });
  const b = L.reduce((a, y) => y.p > a.p ? y : a).x; if (b.que !== 'apunte') return b;
  const k = R => R.map(r => [r.cliente?.id || norm(r.nombre), r.tipo, r.centavos].join()).join(';'), claras = L.filter(y => y.x.que === 'apunte' && y.x.R.every(r => (r.cliente || r.nombre) && (r.centavos || r.todo)));
  const lios = claras.some(y => k(y.x.R) !== k(b.R)); return { ...b, R: b.R.map(r => lios ? { ...r, distinto: true } : r) };
}
export const oir = (V, clientes, idioma, memoria, hoy) => { const x = oirTodo(V, clientes, idioma, memoria, hoy); return x.R || [{ ...x, tipo: x.que, centavos: 0, concepto: '', opciones: x.opciones || [] }]; };
