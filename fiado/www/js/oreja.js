// El teléfono oye "Don Chepes", "Teño ahora" o "Tombeto" donde alguien dijo Don Chepe, Seño Aura o Don Beto.
// Antes de leer la frase se compara cómo suena con los nombres del cuaderno. Solo para lo dictado, nunca para lo escrito.
import { norm, lev } from './parse.js';
const TIT = /^(don|doña|dona|seño|seno|señor|señora|la|el) /;
const son = s => norm(s).replace(/\bbyron\b/g, 'bairon').replace(/ñ/g, 'n').replace(/ph/g, 'f').replace(/qu(?=[ei])/g, 'k').replace(/gu(?=[ei])/g, 'g').replace(/ch/g, 'C').replace(/c(?=[ei])|z|x/g, 's').replace(/[cq]/g, 'k').replace(/g(?=[ei])/g, 'j').replace(/h/g, '').replace(/v|w/g, 'b').replace(/ll|y(?=[aeiou])/g, 'Y').replace(/y/g, 'i').replace(/ /g, '').replace(/(.)\1+/g, '$1');
const VOC = /[aeiou]/, PARES = ['td', 'pb', 'kg', 'mn', 'bm', 'bg', 'rl', 'dr', 'dl', 'nl', 'sf', 'st', 'YC', 'Yi', 'jg', 'pt', 'pk', 'tC'];
const costo = (a, b) => a === b ? 0 : VOC.test(a) && VOC.test(b) ? .5 : PARES.some(p => p.includes(a) && p.includes(b)) ? .5 : 1;
// Distancia entre dos sonidos; comerse o agregar una letra débil (vocal, s, n, r, d) cuesta menos
export function lejos(a, b) {
  const F = c => /[aeiousnrdj]/.test(c) ? .6 : 1; let D = [0]; for (const c of b) D.push(D.at(-1) + F(c));
  for (const x of a) { const N = [D[0] + F(x)]; for (let j = 1; j <= b.length; j++) N.push(Math.min(D[j] + F(x), N[j - 1] + F(b[j - 1]), D[j - 1] + costo(x, b[j - 1]))); D = N; }
  return D.at(-1) / Math.max(a.length, b.length, 1);
}
// "Púntele a", "Fíjela a", "Piele a": antes del nombre solo iba la orden, mal oída
const sinOrden = (W, i) => i && i < 4 && /^(a|para)$/i.test(W[i - 1]) && !W.slice(0, i).some(w => /\d/.test(w) || PAGO.has(norm(w))) ? W.slice(i) : W;
// "Lupita" puede ser Doña Lupe y "Don Beto" es Alberto o Roberto: se pregunta antes de abrir otra cuenta
const RAIZ = { lupita: 'lupe', guadalupe: 'lupe', panchito: 'pancho', francisco: 'pancho', chepito: 'chepe', jose: 'chepe', tonito: 'tono', antonio: 'tono', betito: 'beto', carmencita: 'carmen', conchita: 'concha', concepcion: 'concha', mercedes: 'meche', mercedita: 'meche', meches: 'meche', chelita: 'chela', chayito: 'chayo', rosario: 'chayo', memito: 'memo', guillermo: 'memo', quiquito: 'quique', enrique: 'quique', luisito: 'luis', carlitos: 'carlos', marquitos: 'marcos' };
const base = n => { const k = norm(n).replace(/ñ/g, 'n').replace(TIT, '').split(' '); if (k.length > 1) return ''; const w = k[0]; return Object.hasOwn(RAIZ, w) ? RAIZ[w] : /^\p{L}{3,}it[oa]$/u.test(w) ? w.replace(/it([oa])$/, '$1') : w; };
export function porDiminutivo(n, clientes) { const b = base(n), k = norm(n).replace(TIT, ''); if (!b) return null; const L = clientes.filter(c => base(c.nombre) === b && norm(c.nombre).replace(TIT, '') !== k); return L.length === 1 ? L[0] : null; }
const variantes = c => [c.nombre, ...(c.alias || [])];
// Nombres de verdad que faltan en la otra lista: si se oyó uno de estos, no es un conocido mal oído
const OTROS = new Set('pepe mirta tito tita nicolas nico kike pancho chus chusita toña chayo chema chepa chepita rene renato saul simon teo teofilo ulises victoria zulma minor erwin elder eswin freddy hector humberto ismael ivan jaime jairo jeronimo joel leonel lorenzo lucas marcos marco mateo mauricio milton moises neftali nelson noe pascual rodolfo romeo rudy sebastian santos vicente yahir domingo dario bernardo benito benjamin axel anibal amilcar alvaro alfredo adan adolfo agustin berta betty bety carolina catalina cecilia celeste celia chata clara cristina damaris debora deysi dominga dulce eugenia eva fabiola fatima fidelia flora flory gladys glenda graciela griselda hilda ines iris juanita keila lilian liliana lisbeth lourdes lucrecia luisa maribel maricela marisol maritza matilde maura melida melvin milagro nidia nineth noemi olimpia rita rocio rosario rosalia rosita santa thelma mina mino lalo lola lolita mama nena nene seco chino colocha canche gordo flaco anselmo baudilio celso clementina delfina eliseo encarnacion esperanza eusebio evaristo fausto feliciana filomena florencio gaspar gilberto gregoria hermelinda hilario ignacio jacinta jesus leandro leonor librada macario manuela marcelino margarita martina maximo micaela nazario nicolasa obdulia pantaleon paulina perfecto placido porfirio reyna rigoberto rosendo rufina salome secundino serapio severiana tiburcio toribio trinidad valentin venancio wenceslao yadira yulissa dayana britany estefany kimberly brandon bryan steven emerson anderson jefferson denilson wilfredo osman martin martinez marcelo macaria pepa'.split(' '));
export function afina(texto, clientes, nombres = new Set()) {
  const W = texto.trim().split(/\s+/), limpia = W.map(w => w.replace(/^[¿¡"(]+|[,.;:!?")]+$/g, '')); if (W.length < 2 || !clientes.length) return { texto };
  const frase = ` ${norm(texto)} `; for (const c of clientes) for (const v of variantes(c)) { const p = frase.indexOf(` ${norm(v)} `); if (p >= 0) return { texto: sinOrden(W, frase.slice(0, p).trim().split(' ').filter(Boolean).length).join(' ') }; }
  const inicios = [0]; for (let i = 1; i < Math.min(W.length, 5); i++) if (/^(a|le|para|pago|pagó|abono|abonó|de)$/i.test(limpia[i - 1])) inicios.push(i);
  let b = []; const N = clientes.map(c => variantes(c).map(v => [son(v), v.split(/\s+/).length]));
  for (const i of inicios) for (let n = 1; n <= 6 && i + n <= W.length; n++) {
    const t = limpia.slice(i, i + n); if (n > 1 && /^\d/.test(t.at(-1)) || /^\d/.test(t[0])) break; const s = son(t.join(' ')); if (s.length < 3) { if (/[,.;:]$/.test(W[i + n - 1])) break; continue; }
    N.forEach((V, k) => { for (const [v] of V) b.push({ d: lejos(s, v) + (i ? .02 : 0), i, n, k }); });
    if (/[,.;:]$/.test(W[i + n - 1])) break;
  }
  b.sort((x, y) => x.d - y.d); const m = b[0], o = b.find(x => x.k !== m?.k); if (!m || m.d > .3 || o && o.d - m.d < .07) return { texto };
  // "Seño Brenda" no es "Seño Wendy": si lo que se oyó es un nombre de verdad y es otro, no se toca
  const c = clientes[m.k], [dicho, ...ape] = norm(limpia.slice(m.i, m.i + m.n).join(' ')).replace(TIT, '').split(' '), [suyo, ...apeS] = norm(c.nombre).replace(TIT, '').split(' ');
  // El tratamiento no cuenta como parecido: "Seño Rocío" y "Seño Aura" solo comparten "Seño"
  const oTit = norm(limpia[m.i]), sexo = t => /^(doña|dona|la)$/.test(t) ? 'f' : /^(don|el)$/.test(t) ? 'm' : '', x0 = sexo(oTit), x1 = sexo(norm(c.nombre).split(' ')[0]);
  if (x0 && x1 && x0 !== x1 && lejos(son(dicho), son(suyo)) > .12) return { texto };
  if (TIT.test(norm(limpia.slice(m.i, m.i + m.n).join(' ')) + ' ') && lejos(son(dicho), son(suyo)) > .34) return { texto };
  // "Rosa Pérez" tampoco es "Rosa López"
  if (ape.length && apeS.length && lejos(son(ape.join(' ')), son(apeS.join(' '))) > .3) return { texto };
  if ((nombres.has(dicho) || OTROS.has(dicho)) && dicho !== suyo && son(dicho) !== son(suyo)) return { texto };
  const fin = W[m.i + m.n - 1].match(/[,.;:]+$/)?.[0] || '';
  return { texto: sinOrden([...W.slice(0, m.i), c.nombre + (fin || (m.i + m.n < W.length ? ',' : '')), ...W.slice(m.i + m.n)], m.i).join(' '), cliente: c, dicho: limpia.slice(m.i, m.i + m.n).join(' ') };
}

import { oirTodo, NOMBRES } from './mostrador.js';
import { PRODUCTO, PAGO, partir } from './parse.js';
// Lo que el dictado junta mal después del nombre: "Medio 20" es "me dio 20"; "a unos 50" es "a uno cincuenta"
const arregla = s => s.replace(/(^|[\s,])medio,?\s+(?=\d|veinte|treinta|cuarenta|cincuenta|cien)/i, '$1me dio ').replace(/(^|[\s,])(?:a|se me a|me a)pagó(?=[\s,.]|$)/i, '$1pagó').replace(/(^|[\s,])a bon[oó](?=[\s,.])/i, '$1abonó').replace(/(\sa) unos (?=\d\d\b)/gi, '$1 uno ').replace(/(^|[\s,])db\s*(?=\d)/i, '$1debe ');
// "seis cincuenta" llega como "650". Con una cosa de tienda casi siempre es Q6.50; se propone y se deja escoger el otro
const JUNTO = /(?<![\d.,:Qq$]|Q )\b([2-9]|1\d)(25|50|75)\b(?!\s*(?:quetzal|gramo|mililitro|ml|[.,:]\d))/g;
export function oirVoz(V, clientes, idioma = 'es', memoria = () => 0, hoy = new Date()) {
  if (idioma === 'ko') return oirTodo(V, clientes, idioma, memoria, hoy);
  const A = V.map(v => { const a = afina(v, clientes, NOMBRES); return { ...a, texto: arregla(a.texto), v }; }), x = leeV(A.map(a => a.texto)); if (x.que !== 'apunte') return x;
  function leeV(T) {
    const cosa = t => { const L = partir(t); return L.some(y => PRODUCTO.has(y.k)) && !L.some(y => PAGO.has(y.k)); };
    const S = T.map(t => cosa(t) ? t.replace(JUNTO, '$1.$2') : t), y = oirTodo(S, clientes, idioma, memoria, hoy);
    if (S.some((s, i) => s !== T[i]) && y.que === 'apunte') { const z = oirTodo(T, clientes, idioma, memoria, hoy); if (z.R?.length === y.R.length) y.R.forEach((r, i) => { const o = z.R[i]; if (o.centavos && o.centavos !== r.centavos) r.otro = { centavos: o.centavos, items: o.items }; }); }
    return y;
  }
  precioRaro(x, memoria);
  // En el vale se lee lo que el teléfono oyó de verdad, y si el nombre se acomodó se pregunta "¿no es?"
  for (const r of x.R) { const a = A.find(a => a.texto === r.texto || r.texto?.replace(/(\d+)\.(25|50|75)/g, '$1$2') === a.texto.replace(/(\d+)\.(25|50|75)/g, '$1$2')); if (a) { r.texto = a.v; if (a.cliente && r.cliente === a.cliente) { r.parecido = true; r.dicho = a.dicho; } } }
  return x;
}
// "Detergente de tres" cuando siempre costó 13, o "3 cocas" leído como Q1 cada una: se enseña el precio de siempre junto al nuevo
const leeFin = t => { const m = /(\d+)(?:[.,](\d{1,2}))?$/.exec(t.replace(/(\d)[.,](?=\d{3}(?!\d))/g, '$1')); return m ? +m[1] * 100 + (m[2] ? +m[2].padEnd(2, '0') : 0) : 0; };
export function precioRaro(x, memoria) {
  // "45,50 pan": una sola cosa que la tienda ya vende a otro precio; se apunta así, pero no cambia el de siempre
  for (const r of x.R || []) if (r.tipo === 'fio' && !r.items && r.centavos && r.concepto && !/[\d,]|\s(y|and)\s/.test(r.concepto) && memoria(r.concepto)) r.items = [{ n: r.concepto, q: 1, c: r.centavos, p: r.concepto }];
  for (const r of x.R || []) if (r.tipo === 'fio') for (const y of r.items || []) { const m = y.p && y.c && !y.m ? memoria(y.p) : 0; if (m && Math.round(y.u || y.c / (y.q || 1)) !== m) y.antes = m; }
  // "3 panes y 1 leche 9": el 9 puede ser todo o solo la leche; se enseñan los dos totales
  for (const r of x.R || []) { const I = r.items || [], z = I.at(-1); if (r.otro || r.tipo !== 'fio' || I.length < 2 || !z.c || z.u || (z.q || 1) !== 1 || memoria(z.p || z.n) || !I.slice(0, -1).every(y => y.c && memoria(y.p || y.n)) || r.centavos <= z.c || !/\p{L}{3}\s+[\d.,]+$/u.test(r.texto || '') || /\s(?:son|total|por|todo|serían)\s+[\d.,]+$/i.test(r.texto) || I.reduce((a, y) => a + y.c, 0) !== r.centavos || leeFin(r.texto) !== r.centavos) continue; const J = [...I.slice(0, -1), { ...z, c: r.centavos }]; r.otro = { centavos: J.reduce((a, y) => a + y.c, 0), items: J, pide: true, todo: r.centavos, cosa: z.n.replace(/^(?:un|una|1)\s+/i, '') }; }
  for (const r of x.R || []) { if (r.otro || r.tipo !== 'fio') continue; for (const [i, y] of (r.items || []).entries()) { const m = y.p && y.c && !y.m ? memoria(y.p) : 0, u = y.u || y.c / (y.q || 1); if (!m || u / m < 1.6 && u / m > .62) continue; const I = r.items.map((z, k) => { if (k !== i) return z; const { j, a, antes, ...q } = z; return { ...q, c: Math.round(m * (z.q || 1)), ...(z.u || z.q > 1 ? { u: m } : {}) }; }); r.otro = { centavos: I.reduce((a, z) => a + z.c, 0), items: I, ant: y.n.replace(/^(?:un|una|\d+)\s+/i, ''), u: m, dice: Math.round(u), seria: I.reduce((a, z) => a + z.c, 0) }; break; } }
  return x;
}
