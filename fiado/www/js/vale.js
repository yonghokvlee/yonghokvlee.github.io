// De lo que se dice en el mostrador a un vale: qué cosas, cuántas, a cómo y de quién.
import { entender, conocida, NUMERO, lev, partir, montos, numero, norm, PRODUCTO, MEDIDA, TITULO, FIO, PAGO } from './parse.js';
import { cosa } from './medida.js';
import { esIngles, deIngles, esCoreano } from './idiomas.js';

const num = t => t && (t.num || !!numero([t], 0));
const pal = t => t && !t.num && /\p{L}/u.test(t.k);
const SEPARA = new Set([',', '.', ';', ':', '\n', 'y', 'mas']);
const UNO = new Set(['un', 'una', 'uno']);
// Nombre de producto sin plural, para reconocer "agua" en "dos aguas"
export const raiz = s => norm(s).split(' ').filter(w => !['un', 'una', 'de', 'el', 'la', 'los', 'las'].includes(w)).map(w => w.length < 4 ? w : w.replace(/([aeiou])s$/, '$1').replace(/e$/, '').replace(/z$/, 'c')).join(' ');
// "2 jabones 3 cocas 1 aceite", "3 coca", "2 aguas 1 pan de 5": un número antes de una cosa es siempre cuántas.
// Se pone una coma donde empieza cada cosa; un número que no lleva cosa después es dinero y se queda con lo anterior.
const NOCOSA = new Set(['a', 'de', 'por', 'cada', 'son', 'en', 'q', 'quetzal', 'quetzales', 'quetzalitos', 'varas', 'pesos', 'centavos', 'len', 'total', 'con', 'y', 'mas', 'la', 'el', 'los', 'las', 'para', 'vale', 'cuesta', 'menos', 'dias', 'dia', 'semanas', 'semana', 'meses', 'mes', 'veces']);
export function separa(s) {
  const T = partir(s), verbo = t => PAGO.has(t.k) || FIO.has(t.k), cuenta = i => { if (/^(medi[oa]|half|docena|dozen)$/.test(T[i].k) && !/^(medi[oa]|half)$/.test(T[i - 1]?.k || '') && pal(T[i + 1]) && !(numero(T, i - 1) || T[i - 1]?.k === 'y') && !NOCOSA.has(T[i + 1].k === 'de' ? '' : T[i + 1].k)) return i + 1; const n = numero(T, i); return n && Number.isInteger(n.v) && n.v > 0 && n.v <= 100 && pal(T[n.fin]) && (!numero(T, n.fin) || /^una?$/.test(T[n.fin].k)) && !NOCOSA.has(T[n.fin].k) && !verbo(T[n.fin]) && T[i - 1]?.k !== 'q' ? n.fin : 0; };
  const i0 = T.findIndex((t, i) => i && cuenta(i)); if (i0 < 0 || T.slice(0, i0).some((t, i) => numero(T, i) || i && PRODUCTO.has(t.k))) return s;
  const C = [i0]; let i = cuenta(i0);
  while (i < T.length && !PAGO.has(T[i].k)) { const f = cuenta(i); if (f && pal(T[i - 1]) && ['a', 'de', 'por', 'son', 'en', 'talla', 'etapa', 'numero', 'del'].includes(T[i - 1].k)) { i = f; continue; } if (f) { C.push(i); i = f; } else i = numero(T, i)?.fin || i + 1; }
  if (C.length < 2) return s;
  return T.map((t, i) => (C.includes(i) && !SEPARA.has(T[i - 1].k) ? ', ' : i && !/^[,.;:]$/.test(t.o) ? ' ' : '') + t.o).join('');
}
// Lee "3 Cocas de a 12 y una docena de huevos a 18". Devuelve [{n, q, u, c, a}] o null si algo no calza.
// a: el precio se dijo con "a" y sin "cada uno"; casi siempre es por unidad, pero se confirma.
export function cosas(T) {
  const G = montos(T), en = i => G.find(g => g.ini === i && !(UNO.has(T[i].k) && !g.moneda && g.fin === i + 1)), out = []; let i = 0;
  if (T.some(t => PAGO.has(t.k))) return null;
  while (i < T.length) {
    if (SEPARA.has(T[i].k)) { i++; continue; }
    let q = null, dicho = '', words = [], deP = false; const g0 = en(i);
    // "quince quetzales de pan", "5 de queso"
    if (g0 && (g0.moneda || T[g0.fin]?.k === 'de') && T[g0.fin]?.k === 'de' && pal(T[g0.fin + 1])) {
      let j = g0.fin + 1; while (j < T.length && pal(T[j]) && !SEPARA.has(T[j].k) && !en(j)) words.push(T[j++].o);
      if (j < T.length && !SEPARA.has(T[j].k)) { if (g0.moneda) return null; words = []; } else { out.push({ n: words.join(' '), q: 1, c: g0.c, valor: true }); i = j; continue; }
    }
    if (['medio', 'media', 'half'].includes(T[i].k)) { q = .5; dicho = T[i].o; i++; }
    else if (UNO.has(T[i].k)) { q = 1; dicho = T[i].o; i++; }
    else if (g0) { if (g0.moneda || g0.c % 100 && !MEDIDA.has(T[g0.fin]?.k)) return null; q = g0.c / 100; dicho = T.slice(g0.ini, g0.fin).map(t => t.o).join(' '); i = g0.fin; if (T[i]?.k === 'de' && pal(T[i + 1])) i++; }
    if (q !== null && ['medio', 'media'].includes(T[i]?.k)) q *= .5;
    while (i < T.length && !SEPARA.has(T[i].k)) {
      const k = T[i].k, g = en(i);
      if (g || k === 'q') break;
      if (['a', 'por', 'son', 'en', 'total', 'vale', 'valen', 'cuesta', 'cuestan'].includes(k) && en(i + 1)) break;
      if (k === 'de' && T[i + 1]?.k === 'a' && en(i + 2)) break;
      // "recarga de diez diez": el primer diez es parte del nombre; "recarga de diez" es el precio
      if (k === 'de' && en(i + 1)) { const h = en(i + 1); if (en(h.fin) || MEDIDA.has(T[h.fin]?.k)) { words.push(...T.slice(i, h.fin).map(t => t.o)); i = h.fin; continue; } i++; deP = true; break; }
      if (!pal(T[i])) return null;
      words.push(T[i].o); i++;
    }
    if (!words.length) return null;
    // "sopas 4 a 5": la cantidad va después
    if (q === null && en(i) && !en(i).moneda && T[en(i).fin]?.k === 'a' && en(en(i).fin + 1)) { q = en(i).c / 100; dicho = T[i].o; i = en(i).fin; }
    let porUno = false, conA = false, suelto = false, fin = false, por = false;
    if (T[i]?.k === 'de' && T[i + 1]?.k === 'a' && en(i + 2)) { porUno = true; i += 2; }
    else if (T[i]?.k === 'a' && en(i + 1)) { conA = true; i++; }
    else if (['por', 'son', 'en', 'total', 'vale', 'valen', 'cuesta', 'cuestan'].includes(T[i]?.k) && en(i + 1)) { fin = /^(son|total)$/.test(T[i].k); por = T[i].k === 'por'; i++; }
    else if (deP) conA = true; else suelto = true;
    const g = en(i), x = { n: words.join(' '), q: q ?? 1, dicho }; if (g && (suelto || fin)) x.fin = true;
    if (g) {
      i = g.fin; if (T[i]?.k === 'cada') { porUno = true; i++; if (pal(T[i]) && !SEPARA.has(T[i].k)) i++; }
      const varias = x.q > 1, parte = !Number.isInteger(x.q) && x.q < 1;
      if ((porUno || conA) && varias || porUno && parte) { x.u = g.c; x.c = Math.round(g.c * x.q); if (!porUno && Number.isInteger(x.q)) x.a = true; } else { x.c = g.c; if (varias && !g.moneda && !por && Number.isInteger(x.q)) x.j = g.c; if (conA && parte) x.alt = Math.round(g.c * x.q); }
      if (conA && !porUno && /^docenas?$/.test(norm(x.n).split(' ')[0]) && x.q <= 1) x.alt = Math.round(g.c * 12 * x.q);
      if (T[i] && !SEPARA.has(T[i].k) && !en(i) && !pal(T[i])) return null;
      // "llnva tres cervezas": un número pegado a otra palabra solo es precio si las dos cosas se conocen
      if (suelto && !g.moneda && !porUno && pal(T[i]) && !SEPARA.has(T[i].k) && !(x.n.split(' ').some(w => PRODUCTO.has(norm(w))) && PRODUCTO.has(T[i].k))) return null;
    }
    out.push(x);
  }
  return out.length ? out : null;
}

// ---------- muletillas ----------
const INI = /^(?:(?:muy buen[oa]s(?: tardes| d[ií]as| noches)?|buen[oa]s (?:tardes|d[ií]as|noches)|buenas|buen d[ií]a|qu[eé] tal|disculpe|con permiso|good (?:morning|afternoon|evening)|안녕하세요|mire|miren|m[ií]r[ae]|f[ií]jate|f[ií]jese|oiga|oye|vos|vea|pues|bueno|eh+|ah+|mm+|ey|ok|okay|este|entonces|ah[ií]|a ver|ya|hola|um+|uh+|hey|so|well|저기요?|음+|어+|아+|그)(?=[\s,.]|$)[\s,.]*(?:que(?=\s)[\s,]*)?)+/i;
const DIA = '(?:a la quincena|para la quincena|en la quincena|a fin de mes|el (?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)|ma[ñn]ana|pasado ma[ñn]ana|despu[eé]s|luego|otro d[ií]a)';
const FIN = [new RegExp(`[\\s,.]+(?:(?:que|y|pero|dice que|me|lo|la|se|los)\\s+)*(?:paga|pagar[aá]|pago|va a pagar|cancela|cancelo)\\s+(?:hasta\\s+)?${DIA}$`, 'i'), new RegExp(`[\\s,.]+(?:hasta\\s+)?${DIA.replace('|después|luego|otro d[ií]a', '')}$`, 'i'), /[\s,.]+(?:por\s?fa(?:vor)?|porfa|(?:muchas )?gracias|dios se lo pague|que dios (?:le|lo|la) bendiga|vos|vaa?|oye|no m[aá]s|nada m[aá]s|nom[aá]s|verdad|eh|please|thanks|thank you|부탁해요?|고마워요?|감사합니다)$/i];
export function limpiar(s) {
  s = s.trim().replace(/[¡!¿?]+/g, ' ').replace(/\s+/g, ' ').trim().replace(INI, '');
  s = s.replace(/([\s,])(?:eh+|mm+|este|o sea|digamos|f[ií]jate|pues|vos|uh+|um+)(?=[\s,])[\s,]*/gi, '$1').replace(/([\s,])(?:otra vez|de nuevo|again|또)(?=[\s,]|$)/gi, '$1');
  for (let k = 0; k < 3; k++) for (const r of FIN) s = s.replace(r, '');
  return s.replace(/\s+/g, ' ').replace(/^[\s,.]+|[\s,]+$/g, '') || s;
}
// "quince, no, veinte" / "quince, digo, veinte": vale lo último
function retractar(s) {
  return s.replace(/^(.*?)[\s,.]+(?:no|perd[oó]n|digo|mejor dicho|sorry|i mean|아니)[\s,.]+(.+)$/i, (todo, a, b) => {
    const A = partir(a), B = partir(b), ga = montos(A).at(-1), gb = montos(B); return ga && ga.fin === A.length && gb.length === 1 && gb[0].ini === 0 && gb[0].fin === B.length ? A.slice(0, ga.ini).map(t => t.o).join(' ') + ' ' + b : todo;
  });
}
// "Eran veinte, no quince": corrige el último apunte
const CORR = [/^(?:(?:no|perdon|ay|uy|me equivoque|esta mal|estaba mal) )*(eran|era|son|fueron|corrijalo a|corrija a|cambielo a|corregir a) (.+)$/, /^(?:(?:no|sorry|oops|wait) )*(it was|that was|make that|make it|change it to|change that to|should be) (.+)$/];
export function corrige(texto) {
  const s = norm(texto).normalize('NFC').replace(/ /g, ' ');
  const ko = /^(?:아니 |아니야 |잘못 적었어 )*(\S+?)(?: ?케찰)? ?(?:말고|아니고|아니라) (.+?)(?: ?케찰)?(?:이야|야|이에요|예요|이요|요|로 고쳐줘|로 고쳐)?$/.exec(s);
  if (ko) { const r = entender('가 ' + ko[2].replace(/ /g, '') + ' 케찰', []); return r.centavos && !r.concepto ? { centavos: r.centavos } : null; }
  for (const re of CORR) { const m = re.exec(s); if (!m) continue; let [b, no] = m[2].split(/ (?:y )?(?:no|not|en vez de|instead of) /); if (esIngles(b)) b = deIngles(b); const T = partir(b.replace(/(\d) (\d\d)$/, '$1.$2')), G = montos(T); if (G.length === 1 && G[0].ini === 0 && G[0].fin === T.length && (no || /^(?:no|perdon|ay|uy|me|esta|sorry|oops|wait|corr|camb|chan|make)/.test(s))) return { centavos: G[0].c }; }
  return null;
}
const MISMO = /[\s,]+(?:(?:se llev[oó]|llev[oó]|lleva|quiere|took|got|gets)\s+)?(?:lo mismo|lo de siempre|lo de ayer|igual que ayer|lo mismito|the usual|the same(?: thing)?|same (?:thing|as)|같은 ?거|똑같이|똑같은 ?거|늘 가져가던 ?거|지난번이랑 같이|지난번처럼)(?:\s+(?:de|que|as|el|la)?\s*(?:ayer|siempre|la vez pasada|la otra vez|la semana pasada|antes|yesterday|last time|usual|always))*(?:\s*(?:로|요|줘))?$/i;

// ---------- un apunte ----------
// memoria(raíz del producto) -> precio por unidad de la última vez, en centavos
export function leer(texto, clientes, idioma = 'es', memoria = () => 0) {
  const crudo = texto; let s = retractar(limpiar(texto));
  if (MISMO.test(s)) { const r = entender(s.replace(MISMO, ''), clientes, idioma); if ((r.cliente || r.opciones.length) && !r.centavos && !r.concepto) return { ...r, texto: crudo, mismo: true, tipo: 'fio' }; }
  const ko = esCoreano(s); if (ko) return coreano(s, clientes, crudo, memoria);
  const en = idioma === 'en' && esIngles(s) ? deIngles(s) : s; const r = { ...entender(s, clientes, idioma), texto: crudo };
  // "doe cincuenta": puede ser "doce cincuenta" mal oído
  if (r.centavos && !r.duda) { const X = partir(en), g = montos(X).find(g => g.c === r.centavos && g.ini > 1), w = g && X[g.ini - (X[g.ini - 1].k === 'con' ? 2 : 1)]; if (w && [25, 50, 75].includes(g.c / 100) && pal(w) && !['de', 'a', 'en', 'por', 'son', 'las', 'los'].includes(w.k) && !conocida(w.k) && w.k.length < 7 && !(r.dicho || '').includes(w.o) && NUMERO.some(n => lev(n, w.k) < 3)) r.duda = true; }
  // "devolvió 2 aguas", "pagó 2 aguas": el dos no es dinero
  if (r.tipo === 'pago' && !r.todo && !r.partido && (r.nombre || r.cliente) && r.concepto && (r.centavos || /^(?:un|una|la|el|las|los|\d+) \S+$/i.test(r.concepto) && cosa(r.concepto.split(' ').at(-1)))) {
    const X = partir(en), v = X.findIndex(t => PAGO.has(t.k)), f = v >= 0 && leer(`${r.dicho || r.nombre}, ${X.filter((t, i) => i !== v && !['me', 'le', 'las', 'los'].includes(t.k)).map(t => t.o).join(' ').replace(r.dicho || r.nombre, '')}`, clientes, 'es', memoria);
    if (f && f.tipo === 'fio' && (f.items?.length || !f.centavos) && f.concepto && partir(f.concepto).some(t => cosa(t.k)) && !(f.items || []).some(x => x.valor)) return f.falta || !f.centavos ? { ...r, centavos: 0, concepto: f.concepto, duda: true } : { ...r, centavos: f.centavos, concepto: f.concepto, duda: !!f.duda && !f.porA };
  }
  if (r.tipo !== 'fio' || r.todo || !(r.nombre || r.cliente) || r.partido) return r;
  // Lo que queda sin el nombre ni los verbos son las cosas
  let T = partir(en); const N = norm(r.dicho || r.nombre).split(' '); let p = T.findIndex((t, i) => N.every((w, k) => norm(T[i + k]?.o || '') === w)); if (p < 0) return r;
  T = [...T.slice(0, p), { k: ',', o: ',' }, ...T.slice(p + N.length)].filter(t => !(FIO.has(t.k) && !(t.k === 'saco')) && !['le', 'me', 'se', 'que'].includes(t.k));
  while (T.length && (SEPARA.has(T[0].k) || ['a', 'para', 'por'].includes(T[0].k) && !num(T[1]))) T.shift();
  T.forEach((t, i) => { if (['la', 'el'].includes(t.k) && MEDIDA.has(T[i + 1]?.k) && num(T[i - 1]) && T.slice(0, i).some(x => x.k === 'a')) t.k = 'cada'; });
  const C = T.length ? cosas(T) : null; if (!C) return r;
  const con = C.filter(x => x.c), sin = C.filter(x => !x.c), texto2 = C.map(x => [String(x.dicho || '').replace(/^(\d+)\.(25|50?|75)$/, (_, a, b) => (+a || '') + { 25: '¼', 5: '½', 50: '½', 75: '¾' }[b]), x.n].filter(Boolean).join(' ')).join(', ');
  const bonito = d => String(d || '').replace(/^(\d+)\.(25|50?|75)$/, (_, a, b) => (+a || '') + { 25: '¼', 5: '½', 50: '½', 75: '¾' }[b]);
  const pone = L => L.map(({ n, q, u, c, a, m, j, dicho, valor }) => ({ n: [bonito(dicho), n].filter(Boolean).join(' '), ...(valor ? { valor } : { p: raiz(n) }), q, ...(u ? { u } : {}), c, ...(a ? { a } : {}), ...(m ? { m } : {}), ...(j ? { j } : {}) }));
  if (!con.length) {
    if (r.centavos && r.duda) return r;
    // "dos aguas" sin precio: el dos no es dinero. Se propone el precio de la última vez.
    const cuenta = C.every(x => !x.dicho || x.q <= 1 || UNO.has(norm(x.dicho)) || (x.q <= (memoria(raiz(x.n)) ? 300 : 30) && (/[sx]$/.test(norm(x.n).split(' ')[0]) || x.q < 10 && (PRODUCTO.has(norm(x.n).split(' ')[0]) || MEDIDA.has(norm(x.n).split(' ')[0]) || memoria(raiz(x.n)))))); if (!cuenta) return r;
    for (const x of C) { const u = memoria(raiz(x.n)); if (u) { x.c = Math.round(u * x.q); if (x.q > 1) x.u = u; x.m = true; } }
    // "llevó huevos", sin decir cuántos: no se cobra uno solo sin avisar
    const cuantos = C.some(x => x.m && !x.dicho && x.c < 300 && /s$/.test(norm(x.n)));
    if (C.every(x => x.c)) return { ...r, centavos: C.reduce((a, x) => a + x.c, 0), concepto: texto2, items: pone(C), recordado: true, duda: cuantos };
    if (C.length > 1) return { ...r, centavos: C.reduce((a, x) => a + (x.c || 0), 0), concepto: texto2, items: pone(C.map(x => x.c ? x : { ...x, c: 0 })), recordado: C.some(x => x.m), falta: true, duda: false };
    if (C[0].q > 1) return { ...r, centavos: 0, concepto: texto2, items: pone([{ ...C[0], c: 0 }]), falta: true, duda: false };
    return { ...r, centavos: 0, concepto: texto2, duda: false };
  }
  if (sin.length) {
    // Falta el precio de una cosa: si ya se sabe, se completa; si no, manda lo que se dijo
    for (const x of sin) { const u = memoria(raiz(x.n)); if (u) { x.c = Math.round(u * x.q); if (x.q > 1) x.u = u; x.m = true; } }
    // "un pan y un café 15": un solo precio al final es por todo
    if (con.length === 1 && !con[0].u && con[0] === C.at(-1) && con[0].fin) {
      const u = con[0], ya = sin.reduce((a, x) => a + (x.c || 0), 0), todas = sin.every(x => x.c);
      if (!todas) return { ...r, centavos: u.c, concepto: texto2, duda: false };
      // Las demás ya tienen precio: lo que sobra del total es de la última
      if (u.c > ya) { delete u.j; return { ...r, centavos: u.c, concepto: texto2, items: pone([...sin, { ...u, c: u.c - ya }]), recordado: true, duda: false }; }
    }
    // A una cosa no se le dijo precio y nunca se ha apuntado: se enseña vacía para que la persona lo ponga
    return { ...r, centavos: C.reduce((a, x) => a + (x.c || 0), 0), concepto: texto2, items: pone(C.map(x => x.c ? x : { ...x, c: 0 })), recordado: sin.some(x => x.m), falta: sin.some(x => !x.c), duda: false };
  }
  for (const x of C) if (x.a && memoria(raiz(x.n)) === x.u) delete x.a;
  // "2 tortrix 1.50": ¿los dos o cada uno? El precio de la última vez lo dice; si no hay, se dejan las dos a la mano
  for (const x of C) if (x.j) { const u = memoria(raiz(x.n)), lej = v => Math.abs(Math.log(v / u)); if (!u) continue; delete x.j; if (lej(x.c) < lej(x.c / x.q)) { x.u = x.c; x.c *= x.q; x.a = true; } }
  const suma = C.reduce((a, x) => a + x.c, 0);
  // "media libra a 30", "una docena de aguas a 5": ¿eso costó, o es el precio de cada una?
  if (C.some(x => x.alt)) {
    const O = C.map(x => x.alt ? { ...x, c: x.alt } : x), una = C.find(x => x.alt), m = memoria(raiz(una.n.replace(/^docenas? (?:de )?/i, ''))), A = { centavos: suma, items: pone(C) }, B = { centavos: O.reduce((a, x) => a + x.c, 0), items: pone(O) }, alReves = m && Math.abs(Math.log(m / una.c)) < .4 && /^docena/i.test(una.n);
    return { ...r, concepto: texto2, ...(alReves ? B : A), otro: alReves ? A : B, duda: false };
  }
  if (C.length === 1 && !C[0].u) return suma === r.centavos || C[0].j ? { ...r, items: pone(C) } : r;
  if (r.duda && suma !== r.centavos && !C.some(x => x.u)) return r;
  return { ...r, centavos: suma, concepto: texto2, items: pone(C), duda: C.some(x => x.a), porA: C.some(x => x.a) };
}

const NAT = { 열한: 11, 열하나: 11, 열두: 12, 열둘: 12, 열세: 13, 열네: 14, 열다섯: 15, 스무: 20, 스물: 20, 한: 1, 하나: 1, 두: 2, 둘: 2, 세: 3, 셋: 3, 네: 4, 넷: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10 };
// "빵 다섯 개랑 우유 하나", "휴지 7케찰하고 빵 두 개": cosa, cuántas y a cómo, una tras otra. Si algo no calza, null.
const CU = '박스|상자|갑|개|병|봉지|캔|판|줄|팩|장|통|잔|봉|근|파운드|킬로|리터|알', NK = '\\d+|' + Object.keys(NAT).sort((a, b) => b.length - a.length).join('|');
function cosasKo(t, memoria) {
  t = t.replace(/[\s,.]*(?:외상으로|외상이요|외상)?[\s,]*(?:가져갔\S*|가져가셨\S*|가져감|사갔\S*|샀\S*|달아\s?\S*|적어\s?\S*|추가\S*|외상)?\s*(?:줬\S*|드렸\S*|줘|줘요|주세요|놔|놔요|둬)?[\s.]*$/, '').replace(/^\s*앞으로\s+/, '').trim();
  const re = new RegExp(`^([가-힣]+?)(?:을|를)?(?:\\s+(${NK})(?:\\s*(${CU}))?(?:이?요)?)?(?:\\s+(\\d+(?:\\.\\d+)?)\\s*(?:케찰|께찰)(?:어치)?)?(?:하고|이랑|랑|과|와)?(?:[\\s,]+|$)`), L = [];
  while (t) { const m = re.exec(t); if (!m || !m[0]) return null; let [todo, n, q, cu, p] = m; if (!q && !p && !/(?:하고|이랑|랑|과|와|,)\s*$/.test(todo) && t.length > todo.length) return null; if (!q && !p) n = n.replace(/(?:하고|이랑|랑)$/, ''); if (n in NAT || !n || /^(?:한|두|세|네)$/.test(q) && !cu || /^(?:박스|상자)$/.test(cu) && !p && !/^\d/.test(t.slice(todo.length)) || new RegExp(`^(?:${CU})(?:에|당)?$`).test(n) && L.length) return null; t = t.slice(todo.length); if (q && /\d/.test(q) && !cu && !p) { p = q; q = ''; } const k = q ? NAT[q] || +q : 1, u = p ? 0 : memoria(raiz(n)); if (!k) return null; L.push({ n: q ? `${n} ${q}${cu ? (NAT[q] ? ' ' : '') + cu : ''}` : n, p: raiz(n), q: k, ...(u ? { m: true, ...(k > 1 ? { u } : {}) } : {}), c: p ? Math.round(p * 100) : u * k, dicho: !!q, precio: !!p }); }
  return L.length ? L : null;
}
// "콜라 3개 12케찰씩 달걀 18케찰": 씩 es por unidad
const CONTADO = /([가-힣]+)\s+(\d+|열한|열두|스무|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*(개|병|봉지|캔|판|줄|팩|장|통|잔|갑)/g;
function coreano(s, clientes, crudo, memoria) {
  const re = /([가-힣]+)\s+(\d+|열한|열두|열세|열네|열다섯|스무|스물|한|하나|두|둘|세|셋|네|넷|다섯|여섯|일곱|여덟|아홉|열)\s*(개|병|봉지|캔|판|줄|팩|장|통|잔|갑)?\s*(?:에\s*)?(\d+(?:\.\d+)?)\s*(?:케찰|께찰|q)?\s*씩/gi, C = [];
  const s2 = s.replace(re, (_, n, q, cu, u) => { const k = NAT[q] || +q, c = Math.round(parseFloat(u) * 100); C.push({ n: `${n} ${q}${cu ? (NAT[q] ? ' ' : '') + cu : ''}`, p: raiz(n), q: k, u: c, c: c * k }); return ` \u0000 `; });
  if (!C.length) {
    const r = { ...entender(s, clientes), texto: crudo };
    // "콜라 3개 빵 2개": 값을 말하지 않은 물건이 둘 이상
    if (r.tipo === 'fio' && !r.todo && !r.partido && !/씩|인데|중에|덜/.test(s)) {
      const N = r.dicho || r.cliente?.nombre || r.nombre, i = N ? s.indexOf(N) : -1, K = i === 0 ? cosasKo(s.slice(N.length).replace(/^(?:님|씨)?(?:이|가|은|는|한테|에게|께)?(?=\s)/, '').trim(), memoria) : null;
      if (K && K.some(x => x.dicho || x.m) && K.some(x => !x.precio) && (K.length > 1 || K[0].c)) return { ...r, centavos: K.reduce((a, x) => a + x.c, 0), concepto: K.map(x => x.n).join(', '), items: K.map(({ dicho, precio, ...x }) => x), recordado: K.some(x => x.m), falta: K.some(x => !x.c), duda: false };
    }
    const V = !/케찰|께찰|씩/.test(s) && r.tipo === 'fio' && (r.dicho || r.nombre) ? [...s.replace(r.dicho || r.nombre, ' ').matchAll(CONTADO)] : [];
    if (V.length > 1) { const L = V.map(([t, n, q]) => { const k = NAT[q] || +q, u = memoria(raiz(n)); return { n: t, p: raiz(n), q: k, ...(u ? { u, m: true } : {}), c: u * k }; }); return { ...r, centavos: L.reduce((a, x) => a + x.c, 0), concepto: L.map(x => x.n).join(', '), items: L, recordado: L.some(x => x.m), falta: L.some(x => !x.c), duda: false }; }
    if (r.cliente && r.tipo === 'fio' && !/케찰|께찰/.test(s) && /^([가-힣]+)\s+(\d+|열한|열두|열세|열네|열다섯|스무|스물|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*(개|병|봉지|캔|판|줄|팩|장|통|잔|갑)$/.test(r.concepto)) { if (/\d|[일이삼사오육칠팔구십백]{2}/.test(s.replace(r.concepto, '').replace(r.dicho || r.nombre, ''))) return r; const [, n, q] = r.concepto.match(/^([가-힣]+)\s+(\d+|[가-힣]+?)\s*(?:개|병|봉지|캔|판|줄|팩|장|통|잔|갑)$/), u = memoria(raiz(n)), k = NAT[q] || +q; if (u && k) return { ...r, centavos: u * k, items: [{ n: r.concepto, p: raiz(n), q: k, u, c: u * k, m: true }], recordado: true, duda: false }; r.centavos = 0; }
    return r;
  }
  const resto = s2.replace(/\s*\u0000\s*(?:하고|이랑|랑|와|과|,)?\s*/g, ' ').trim(), m = /^(.*?)([가-힣][^\d]*?)\s*(\d+(?:\.\d+)?)\s*(?:케찰|께찰)?$/.exec(resto);
  const r = { ...entender(resto, clientes), texto: crudo }; if (r.tipo !== 'fio' || r.todo) return r;
  // "콜라 3개 5케찰씩 빵 2개": 값을 안 말한 물건도 빠뜨리지 않는다
  const sinP = (r.dicho || r.nombre) && !/케찰|께찰/.test(resto) ? [...resto.replace(r.dicho || r.nombre, ' ').matchAll(CONTADO)] : [];
  for (const [t, n, q] of sinP) { const k = NAT[q] || +q, u = memoria(raiz(n)); C.push({ n: t, p: raiz(n), q: k, ...(u ? { u, m: true } : {}), c: u * k }); }
  if (r.centavos && !sinP.length) C.push({ n: r.concepto || '외상', q: 1, c: r.centavos }); const L = C;
  return { ...r, centavos: L.reduce((a, x) => a + x.c, 0), concepto: L.map(x => x.n).join(', '), items: L, falta: L.some(x => !x.c), duda: false };
}

const MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], MESES = /^(.*?)(?:desde|de)\s+(?:el mes de\s+)?(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(.*)$/i;
// Pasar el cuaderno hablando: "Marta 45, Beto 120, la del taller 30"
export function dictado(texto, idioma = 'es') {
  let s = limpiar(texto); if (idioma === 'en') s = deIngles(s); if (esCoreano(s)) return [...s.matchAll(/([가-힣][가-힣 ]*?)\s*(\d+(?:\.\d{1,2})?)\s*(?:케찰|께찰)?/g)].map(m => ({ n: m[1].trim(), q: +m[2] }));
  const T = partir(s), out = []; let N = [];
  for (let i = 0; i < T.length;) { const g = montos(T.slice(i))[0]; if (g && g.ini === 0 && N.length) { out.push({ n: N.join(' '), q: g.c / 100 }); N = []; i += g.fin; continue; } if (pal(T[i]) && !(['y', 'debe', 'q'].includes(T[i].k) || !N.length && ['de', 'a'].includes(T[i].k))) N.push(T[i].o); i++; }
  // "Beto 120 desde octubre": el mes es de lo que se acaba de decir
  for (let i = 0; i < out.length; i++) { const m = MESES.exec(out[i].n); if (!m || !i && !m[1]) continue; const k = MES3.indexOf(m[2].slice(0, 3).toLowerCase()); if (m[1].trim()) out[i].mes = k; else out[i - 1].mes = k; out[i].n = (m[1] + m[3]).replace(/\s+/g, ' ').trim(); }
  const cola = MESES.exec(N.join(' ')); if (cola && out.length && !cola[1].trim()) out.at(-1).mes = MES3.indexOf(cola[2].slice(0, 3).toLowerCase());
  return out.map(x => ({ n: x.n.replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/ (De|Del|La|El) /g, m => m.toLowerCase()), q: x.q, ...(x.mes >= 0 ? { mes: x.mes } : {}) }));
}
