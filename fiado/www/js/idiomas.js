// Entrada en inglés y coreano. El inglés se pasa a las palabras del lector en español; el coreano tiene su propio orden.
const EN = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const FRASE = [[/\b(paid|paying|pays|gave me|brought)\b/gi, 'pagó'], [/\b(all of it|everything|in full|it all)\b/gi, 'todo'], [/(?<=pagó )(all|off)\b/gi, 'todo'], [/\b(owes( me)?|took|takes|bought|got|on credit|credit|add|put down|write down)\b/gi, 'debe'], [/\b(quetzals?|quetzales|bucks)\b/gi, 'quetzales'], [/\bcents?\b/gi, 'centavos'], [/\band a half\b/gi, 'y medio'], [/\b(of|for)\b/gi, 'de'], [/\beach\b/gi, 'cada uno'], [/\b(at)\b/gi, 'a'], [/\band\b/gi, 'y']];
export const esIngles = s => new RegExp(`\\b(${Object.keys(EN).join('|')}|hundred|paid|owes|took|bought|each|and|of|for|credit|cents?)\\b`, 'i').test(s.replace(/\bonce\b/gi, ''));
export function deIngles(s) {
  const W = s.split(/(\s+|[,;])/).filter(w => w !== undefined), out = [];
  for (let i = 0; i < W.length;) {
    const pal = j => (W[j] || '').toLowerCase(); let v = null, j = i, dec = false;
    const lee = () => { const p = pal(j).split('-'); if (p.length === 2 && EN[p[0]] >= 20 && EN[p[1]] < 10) { j++; return EN[p[0]] + EN[p[1]]; } if (!(pal(j) in EN)) return null; let n = EN[pal(j)]; j++; if (n >= 20 && /^\s+$/.test(W[j] || '') && EN[pal(j + 1)] > 0 && EN[pal(j + 1)] < 10) { n += EN[pal(j + 1)]; j += 2; } return n; };
    if ((pal(i) === 'a' || pal(i) in EN) && pal(i + 2) === 'hundred') { v = (pal(i) === 'a' ? 1 : EN[pal(i)]) * 100; j = i + 3; let k = j; if (/^\s+$/.test(W[j] || '')) { j++; if (pal(j) === 'and') j += 2; const n = lee(); if (n === null) j = k; else v += n; } }
    else v = lee();
    if (v === null) { out.push(W[i]); i++; } else { out.push(String(v)); i = j; }
  }
  let t = out.join(''); for (const [a, b] of FRASE) t = t.replace(a, b); return t;
}

// ---------- coreano: "마르타 물 두 개 십오 케찰", "마르타 20 갚았어" ----------
const D = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 }, U = { 십: 10, 백: 100, 천: 1000 };
export const esCoreano = s => /[가-힣]/.test(s);
export function numCoreano(w) { if (!/^[일이삼사오육칠팔구십백천만]+$/.test(w)) return null; let t = 0, s = 0, n = 0; for (const c of w) { if (c === '만') { t += (s + n || 1) * 10000; s = n = 0; } else if (c in D) { if (n) return null; n = D[c]; } else { s += (n || 1) * U[c]; n = 0; } } return t + s + n; }
const CUENTA = /^(개|병|봉지|봉|캔|판|줄|킬로|키로|파운드|리터|팩|장|명|번|통|묶음|알|잔|마리|상자|박스|그램|일|월)/;
const PAGO = /^(갚|냈|내고|입금|상환|결제|지불|계산)/, FIN = /^(외상|외상이야|외상이요|외상으로|달아|달아줘|적어|적어줘|추가|가져갔|가져감|샀|사갔|했|줘|요|이요)/;
export function deCoreano(s, clientes, norm) {
  const r = { tipo: 'fio', nombre: '', cliente: null, opciones: [], concepto: '', centavos: 0, todo: false, duda: false };
  let T = s.replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/[,;]/g, ' ').replace(/(\d)\s*(케찰|께찰|퀘찰|q)/gi, '$1 케찰 ').replace(/([일이삼사오육칠팔구십백천만]+)(케찰|께찰|퀘찰)/g, '$1 케찰 ').replace(/(케찰|께찰|퀘찰)(을|를|어치|만)?/g, '케찰').replace(/\bQ\s*(?=\d)/gi, '').trim().split(/\s+/);
  const quita = w => w.replace(/(님|씨)?(께서|한테서|한테|에게|은|는)$/, '$1').replace(/(님|씨)(이|가)$/, '$1');
  const v = T.findIndex((w, i) => i && PAGO.test(w)); if (v > 0) { r.tipo = 'pago'; if (/^(다|전부|모두|싹)$/.test(T[v - 1])) { r.todo = true; T.splice(v - 1, 2); } else T.splice(v, 1); }
  // Cliente: el nombre conocido más largo al principio, con o sin partícula
  let n = 0; for (let k = Math.min(5, T.length); k > 0 && !n; k--) { const d = T.slice(0, k), L = [d.join(' '), [...d.slice(0, -1), quita(d.at(-1))].join(' '), [...d.slice(0, -1), d.at(-1).replace(/(이|가|이가)$/, '')].join(' ')]; const c = clientes.filter(c => L.some(x => x && norm(x) === norm(c.nombre)) || (c.alias || []).some(a => L.some(x => norm(x) === a))); if (c.length) { n = k; if (c.length === 1) { r.cliente = c[0]; r.nombre = c[0].nombre; } else { r.opciones = c; r.nombre = L[1]; } } }
  if (!n && T.length && !/^\d/.test(T[0])) { n = /^(도냐|돈|세뇨|돈나)$/.test(T[0]) && T[1] ? 2 : 1; const u = T[n - 1]; r.nombre = [...T.slice(0, n - 1), /은$/.test(u) && u.length < 4 ? u : quita(u)].join(' '); // 하은, 지은: ahí 은 es parte del nombre
    const b = norm(r.nombre); r.opciones = b.length > 1 ? clientes.filter(c => { const a = norm(c.nombre); return a.startsWith(b + ' ') || b.startsWith(a + ' ') || a.split(' ').includes(b); }).slice(0, 5) : []; }
  T = T.slice(n);
  const val = w => /^\d+(\.\d{1,2})?$/.test(w) ? parseFloat(w) : w.length > 1 || /^[십백천]$/.test(w) ? numCoreano(w) : null;
  let k = T.findIndex((w, i) => T[i + 1] === '케찰' && (val(w) !== null || numCoreano(w) !== null)); const mon = k >= 0;
  if (!mon) for (let i = T.length - 1; i >= 0; i--) if (val(T[i]) !== null && !CUENTA.test(T[i + 1] || '')) { k = i; break; }
  if (k >= 0) { r.centavos = Math.round((val(T[k]) ?? numCoreano(T[k])) * 100); T.splice(k, mon ? 2 : 1); const c = T[k] && T[k].match(/^(\d{1,2}|오십|이십오|칠십오)센타보/); if (c) { r.centavos += /^\d/.test(c[1]) ? +c[1] : numCoreano(c[1]); T.splice(k, 1); } else if (T[k] === '반') { r.centavos += 50; T.splice(k, 1); } }
  r.concepto = T.filter(w => !FIN.test(w) && w !== '케찰').join(' '); return r;
}
