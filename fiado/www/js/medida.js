// Antes de buscar el dinero se aparta lo que tiene números y no es dinero: fechas, medias libras, docenas, "3 por 5".
// Después de leer, cada número de la frase tiene que aparecer en el vale; si uno sobra, se le pregunta a la persona.
import { norm, partir, montos, numero, conocida, PRODUCTO, MEDIDA, NOMBRES } from './parse.js';
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|sept?iembre|octubre|noviembre|diciembre', MONTHS = 'january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec';
const NUM = 'un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|\\d+', LB = 'libras?|lbs?|kilos?|litros?|onzas?|pounds?';
const G = s => new RegExp(s.replace(/B</g, '(?<![\\p{L}\\d.])').replace(/>B/g, '(?![\\p{L}\\d]|\\.\\d)'), 'giu');
const v = x => numero(partir(x), 0)?.v ?? (/^un[oa]?$/i.test(x) ? 1 : 0), DIA = 864e5;
// Días que han pasado desde el 24, el 15/11 o el 15 de noviembre más reciente
function hace(d, m, hoy) {
  const h = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()); let f = m === undefined ? new Date(h.getFullYear(), h.getMonth(), d) : new Date(h.getFullYear(), m, d);
  if (f > h) f = m === undefined ? new Date(h.getFullYear(), h.getMonth() - 1, d) : new Date(h.getFullYear() - 1, m, d);
  return f.getDate() === +d ? Math.round((h - f) / DIA) : -1;
}
export function fechas(s, X, hoy) {
  const pon = (re, f) => { const m = G(re).exec(s); if (!m || X.hace !== undefined) return; const k = f(m); if (!(k >= 0) || !montos(partir(s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length))).length && !/\d/.test(s.replace(m[0], ''))) return; X.hace = k; s = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim(); };
  const mes = x => MES.indexOf(norm(x).slice(0, 3).replace('jan', 'ene').replace('apr', 'abr').replace('aug', 'ago').replace('dec', 'dic'));
  pon(`[\\s,]*(?:B<(?:desde |del? |el |al )+(?:d[ií]a )?|\\s)(\\d{1,2}|${NUM}) de (${MESES})>B`, m => hace(v(m[1]), mes(m[2]), hoy));
  pon(`[\\s,]*B<(?:(?:from|on|since) )?(?:the )?(${MONTHS})\\.? (\\d{1,2})(?:st|nd|rd|th)?>B`, m => hace(+m[2], mes(m[1]), hoy));
  pon('[\\s,]*B<(?:desde |del? |el )+(?:d[ií]a )?(\\d{1,2})/(\\d{1,2})(?:/\\d{2,4})?>B', m => m[2] <= 12 ? hace(+m[1], m[2] - 1, hoy) : -1);
  pon('[\\s,]*B<(?:from |on |since )?the (\\d{1,2})(?:st|nd|rd|th)>B', m => hace(+m[1], undefined, hoy));
  pon('(?<=\\d.*)[\\s,]*B<(?:(?:desde |del? )?el d[ií]a|del d[ií]a|(?:desde )?el|del) (\\d{1,2})>B(?=[\\s,.]*$)', m => m[1] <= 31 ? hace(+m[1], undefined, hoy) : -1);
  if (X.hace === undefined) s = s.replace(G('[\\s,]*B<(?:(?:de )?la semana pasada|last week)>B[\\s,]*'), () => { X.hace = 7; return ' '; }).trim();
  s = s.replace(/\bon (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, (_, d) => 'el ' + { monday: 'lunes', tuesday: 'martes', wednesday: 'miércoles', thursday: 'jueves', friday: 'viernes', saturday: 'sábado', sunday: 'domingo' }[d.toLowerCase()]);
  if (!X.hace) delete X.hace; return s;
}
const ENP = /^(?:beans?|rice|sugar|chicken|meat|beef|pork|cheese|potato(?:es)?|tomato(?:es)?|onions?|flour|coffee|salt|sodas?|bread|milk|eggs?|soap|beers?|chips|juices?|oil|water)$/i, medida = w => MEDIDA.has(norm(w)) && !/^medi[oa]$/i.test(w);
export const cosa = w => PRODUCTO.has(norm(w)) || ENP.test(w);
// "2 agaus", "1 javon": una letra cambiada o dos volteadas en una cosa de tienda, justo después de un número
const casiIgual = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.slice(i), y = b.slice(i); return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || x.length > 1 && x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2); };
const letras = s => s.replace(G(`(?<=B<(?:${NUM}|medi[ao]) )\\p{L}{5,}`), w => { const k = norm(w); if (conocida(k) || cosa(k) || MEDIDA.has(k) || NOMBRES.has(k)) return w; const b = k.replace(/v/g, 'b').replace(/z/g, 's'), S = [...PRODUCTO].filter(p => p.replace(/v/g, 'b').replace(/z/g, 's') === b), L = S.length ? S : [...PRODUCTO].filter(p => casiIgual(k, p)); return L.length === 1 ? L[0] : w; });
// Medias libras y precios por varios, escritos como los lee el resto
export function medidas(s) {
  s = letras(s.replace(/(\d)\s*x\s+(?=\p{L}{3})/giu, '$1 ').replace(G(`B<(${NUM}|media|medio|\\d+\\.\\d+) lbs?\\.?(?=\\s)`), (_, n) => `${n} libra${v(n) > 1 ? 's' : ''}`));
  s = s.replace(/(\d)?\s*([½¼¾])/g, (_, a, f) => `${+(a || 0) + { '½': .5, '¼': .25, '¾': .75 }[f]}`)
    .replace(/(?<![\d./])(\d{1,2}) (1\/2|1\/4|3\/4)(?![\d/])/g, (_, a, f) => String(+a + { '1/2': .5, '1/4': .25, '3/4': .75 }[f]))
    .replace(G(`B<(${NUM}) (${LB}) y (media|medio|un cuarto|cuarto)>B`), (_, a, l, m) => `${v(a) + (/^m/i.test(m) ? .5 : .25)} ${l}`).replace(G(`B<(${NUM}) (?:y (?:media|medio)|and a half) (${LB})>B`), (_, a, l) => `${v(a) + .5} ${l}`)
    .replace(G(`B<(?:tres cuartos|3/4)(?: de)? (${LB})>B`), '0.75 $1').replace(G(`B<(?:un )?(?:cuarto|1/4)(?: de)? (${LB})>B`), '0.25 $1');
  s = s.replace(G(`B<(${NUM}) (?:medi[ao]s?|half) (${LB})>B`), (_, a, l) => `${v(a) * .5} ${l}`);
  // "papa 2 libras a 4": dos libras de papa
  s = s.replace(G(`(\\p{L}+) (${NUM}|\\d+\\.\\d+) (\\p{L}+)(?=\\s+(?:a|at|por|for|son|q)?\\s*\\d|[\\s,.]*$|\\s*,|\\s+y\\s)`), (x, n, q, m, i) => cosa(n) && !medida(n) && medida(m) && !/(?:\d|\bde|\bof)\s*$/i.test(s.slice(0, i)) ? `${q} ${m} de ${n}` : x);
  s = s.replace(G('B<(\\d+) for (\\d+(?:\\.\\d+)?) (\\p{L}+)$'), (x, q, p, n) => cosa(n) ? `${q} ${n} por ${p}` : x);
  // "6 tomates a 3 x 5"
  s = s.replace(G('B<(\\d+) (\\p{L}+(?: de \\p{L}+)?) (?:a |at )?(\\d+) ?(?:x|por|for) ?(?:q ?)?(\\d+(?:\\.\\d+)?)>B'), (x, q, n, k, p) => k > 1 && q % k === 0 ? `${q} ${n} por ${+(q / k * p).toFixed(2)}` : x);
  // "2 aguas a 5 y 3 más", "2 aguas, una a 5 y otra a 6"
  s = s.replace(G(`B<(${NUM}) (\\p{L}+) (a|at) (\\d+(?:\\.\\d+)?) (?:y|and) (${NUM}) (?:m[aá]s|more)>B`), (_, a, n, c, p, b) => `${v(a) + v(b)} ${n} ${c} ${p}`);
  s = s.replace(G('B<(?:dos|2) (\\p{L}+)[\\s,]+un[ao] (?:a|de) (\\S+?) y (?:la )?otr[ao] (?:a|de) (\\S+)'), (_, n, a, b) => { const u = n.replace(/([aeiou])s$/i, '$1').replace(/([lnr])es$/i, '$1'); return `1 ${u} a ${a}, 1 ${u} a ${b}`; });
  // "recarga de 10 a 11": se cobra once
  s = s.replace(G('B<((?:recarga|saldo) de \\d+) (?:a|en|por|son|at) (?=\\d)'), '$1 ');
  // "agua 5 pan 1 cartón 38": tras cada cosa viene su precio
  const m = /^(\p{L}+(?: \p{L}+)??) ((?:\p{L}+(?: de \p{L}+)? \d+(?:\.\d+)?[\s,]*){3,})$/iu.exec(s); if (m) { const L = [...m[2].matchAll(/(\p{L}+(?: de \p{L}+)?) (\d+(?:\.\d+)?)/giu)]; if (L.every(x => cosa(x[1].split(' ')[0]))) s = `${m[1]}, ` + L.map(x => `1 ${x[1]} ${x[2]}`).join(', '); }
  return s;
}
// Pagar, devolver y llevar en la misma frase
export function verbos(s, X) {
  const cant = `(?=(?:${NUM})\\s+\\p{L})`;
  s = s.replace(/(^|\s)(mrs?|ms|dra?|sra?)\.\s*/gi, '$1$2 ').replace(/\b(on|to) (\p{L}+)['’]s (?:tab|account|bill)\b/giu, '$1 $2');
  // "Mary's son": es otra persona, no es Mary
  s = s.replace(/(^|\s)(\p{L}+)['’]s (son|daughter|mom|mother|dad|father|wife|husband|brother|sister)\b/iu, (x, a, n, p) => { X.pariente = `${n[0].toUpperCase() + n.slice(1)}'s ${p.toLowerCase()}`; return `${a}${/^(son|dad|father|husband|brother)$/i.test(p) ? 'el' : 'la'} ${{ son: 'hijo', daughter: 'hija', mom: 'mamá', mother: 'mamá', dad: 'papá', father: 'papá', wife: 'esposa', husband: 'esposo', brother: 'hermano', sister: 'hermana' }[p.toLowerCase()]} de ${n}`; });
  // "Marta no, Rosa 2 leches"; "2 aguas, perdón 3"; "pagó 25 y 25"; "llevó 60, dejó la mitad"
  s = s.replace(/^\p{L}+(?: \p{L}+)? no, (?=\p{L}{3,} \S)/iu, '').replace(G(`B<(?:${NUM}) (\\p{L}{3,})[\\s,]+(?:no[\\s,]+)?(?:perd[oó]n|digo|mejor|sorry|i mean)[\\s,]+(${NUM})[\\s.]*$`), '$2 $1');
  s = s.replace(G('B<(pag[oó]|abon[oó]|dio|dej[oó]|paid) (\\d+(?:\\.\\d+)?) (?:y|and) (\\d+(?:\\.\\d+)?)[\\s.]*$'), (_, p, a, b) => { X.suma = true; return `${p} ${+(+a + +b).toFixed(2)}`; });
  if ((s.match(/\d+(?:\.\d+)?/g) || []).length === 1) s = s.replace(G('B<((?:llev[oó]|debe|sac[oó]|compr[oó]) (\\d+(?:\\.\\d+)?))[\\s,]+(?:y |pero )?(dej[oó]|pag[oó]|dio|abon[oó]) (?:solo )?la mitad[\\s.]*$'), (_, a, n, p) => `${a} y ${p} ${n / 2}`);
  s = s.replace(G('B<mand[oó] a (?:su|la|el) \\p{L}+ (?:por|a traer|a comprar)>B'), 'llevó').replace(G(`B<((?:y )?paga (?:el (?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)|ma[ñn]ana|a la quincena))[\\s,]+((?:${NUM}) \\p{L}.*)$`), '$2 $1');
  s = s.replace(/[\s,]+(?:hoy|today)[\s.]*$/i, '').replace(G('(?<=\\p{L} \\p{L}+|\\d \\p{L}+)[\\s,]+(?:al )?fiad[oa]s?[\\s.]*$'), '');
  s = s.replace(/\bbrought back\b|\breturned\b/gi, 'devolvió').replace(/\b(?:put|puts) (\d+(?:\.\d+)?) down\b/gi, 'abonó $1').replace(/\b(?:put) down (?=\d+(?:\.\d+)?\s*$)/gi, 'abonó ');
  s = s.replace(G(`B<(?:regres[oó]|trajo de vuelta)>B(?= (?:${NUM})>B)`), 'devolvió').replace(G(`B<trajo ((?:${NUM}) (\\p{L}+))`), (x, r, n) => cosa(n) ? 'devolvió ' + r : x);
  s = s.replace(G(`B<sac[oó] ${cant}`), 'llevó ').replace(G(`B<y (?:le |les )?(?:di|dimos|vend[ií]|fi[eé]) ${cant}(?!\\S+ (?:quetzal|de vuelto|de cambio))`), 'y llevó ');
  s = s.replace(G(`(B<(?:pag[oó]|abon[oó]|dio|dej[oó]) (?:q ?)?\\d+(?:\\.\\d+)?(?: quetzales)?) y (?=(?:${NUM}) (\\p{L}+))`), (x, a, n) => cosa(n) ? a + ' y llevó ' : x);
  s = s.replace(G('[\\s,]+(?:y )?(?:pagad[oa]s?|ya (?:me )?(?:lo |la |los |las )?pag[oó]|ya (?:est[aá] )?pagad[oa]s?|al contado|en efectivo|already paid|paid already)[\\s.]*$'), x => { X.saldado = true; return ''; });
  s = s.replace(G('B<(?:le |les )(?:qued[oó] )?(?:debo|debiendo yo) (?=(?:q ?)?\\d)'), () => { X.nota = 'Le debo'; return 'abonó '; }).replace(G('(?<=abonó (?:q ?)?\\d\\S*) de (?:vuelto|cambio)>B'), '');
  if (!montos(partir(s.replace(G('B<(?:descuento|rebaja).*$'), ''))).length) s = s.replace(G('B<(?:(?:le )?(?:hice|di|con) )?(?:un |una )?(descuento|rebaja) (?:de )?(?=(?:q ?)?\\d)'), (_, d) => { X.nota = d[0].toUpperCase() + d.slice(1).toLowerCase(); return 'abonó '; });
  return s;
}
// ¿Quedó algún número de la frase sin explicar en el vale?
export function sobra(s, r, X = {}) {
  const T = partir(s), I = r.items || [], ok = new Set([r.centavos, r.dijoQueda, r.menos, r.otro?.centavos, ...I.flatMap(i => [i.u, i.c, i.j, (i.q || 1) * 100, i.q === .5 ? 1200 : 0])]), nombres = ' ' + norm([r.dicho, r.nombre, r.concepto, ...I.map(i => i.n)].join(' ')) + ' ';
  for (let i = 0; i < T.length; i++) { const n = numero(T, i); if (!n || T[i - 1]?.k === 'cada') continue; const g = montos(T.slice(i))[0], c = Math.round(n.v * 100); if (!c) return true; if (ok.has(c) || g?.ini === 0 && ok.has(g.c) || nombres.includes(` ${norm(T.slice(i, n.fin).map(t => t.o).join(' '))} `)) { i = Math.max(n.fin, g?.ini === 0 && ok.has(g.c) ? i + g.fin : 0) - 1; continue; } return true; }
  return false;
}
