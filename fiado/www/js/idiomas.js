// Entrada en inglés y coreano. El inglés se pasa a las palabras del lector en español; el coreano tiene su propio orden.
const EN = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const FRASE = [[/^\s*i (?:lent|gave|sold|loaned) (?=\p{L})/iu, ''], [/[\s,]*(?:and )?\bi(?:['’ ]?ll| will)? (?:charge|charged|put|add) (?:him|her|them|it)(?: for)?\b/gi, ' '], [/\b(?:sent|sends) (?:his|her|their|the) \p{L}+ (?:for|to get|to buy) /giu, 'debe '], [/(?<=\d) (?:an?|per|the) (?:pound|bag|bottle|can|box|carton|dozen|piece|pack|one)\b/gi, ' each'], [/\bno,? wait\b/gi, 'no'], [/^(\p{L}{3,}) from (?:the )?\p{L}+ (?=took|got|bought|wants|had)/iu, '$1 '], [/^\s*(?:a|an|the|this|some) (?:guy|man|lady|woman|kid|girl|boy|customer|neighbou?r) (?:named|called) /i, ''], [/[\s,]+and (?:put|add) (?:it|that|them) (?:on|to) (?:his|her|their|the) (?:account|tab|bill)[\s.]*$/i, ''], [/\bput (\d+(?:\.\d+)?) (?:toward|towards|against) (?:his|her|their|the) (?:account|tab|bill|debt)\b/gi, 'pagó $1'], [/\bpaid for (?=\d|an? )/gi, 'pagó '], [/\b(?:owes?(?: me)?|had) for (?=\d|an? )/gi, 'debe '], [/^\s*(?:give|sell) (.+?) to (.+)$/i, '$2 $1'], [/^\s*(?:write down|note|mark down) (.+?) (?:for|to) (.+)$/i, '$2 $1'], [/^\s*(?:lend|loan|give|sell) (?=\p{L})/iu, ''], [/\bhalf a dozen (?:of )?/gi, '6 '], [/\ba couple(?: of)? /gi, '2 '], [/\ban? (?=dozen\b)/gi, '1 '], [/(\d+) dozens? (?:of )?(\p{L}+)(?=[\s.]*$|,| and )/giu, (_, n, c) => `${n * 12} ${c}`], [/(?<=\b(?:took|takes|bought|got|gets|had|wants|needs|returned|brought back|picked up|grabbed|owes|and|devolvió|pagó|debe) |, |^\p{L}+ )an? (?=\p{L}{3})/giu, '1 '], [/\bhad (?=\d)/gi, 'debe '], [/\bbut\b/gi, 'pero'], [/\b(mrs?|ms|dr)\./gi, '$1'], [/\b(\d+(?:\.\d+)?) (?:out )?of the \d+(?:\.\d+)?(?: (?:he|she|they) owe[sd]?)?/gi, '$1'], [/\b(?:got|received|collect(?:ed)?) (.+?) from ([^,]+).*$/gi, '$2 pagó $1'], [/\bgave (?:back )?(?=\d)/gi, 'pagó '], [/\b(settled( up)?|cleared (his|her|their) (tab|account))\b/gi, 'canceló'], [/\b(paid|(?:is )?paying|pays|sent|transferred|gave me|brought|dropped off|handed me|handed over)\b/gi, 'pagó'], [/\b(all of it|everything|in full|it all)\b/gi, 'todo'], [/(?<=pagó )(all|off)\b/gi, 'todo'], [/^\s*charge (.+?) (?=\d)/i, '$1 '], [/^\s*(?:add|put|charge) (.+?) (?:to|on) (.+)$/i, '$2 $1'], [/\b(\d) (30|35|40|45|55|60|65|70|80|85|90|95)(?=\s*$)/, (_, a, b) => String(+a * 100 + +b)], [/\b(picked up|grabbed|borrowed|needs|wants|still owes|owes( me)?|took|takes|bought|got|on credit|credit|add|put down|write down)\b/gi, 'debe'], [/\b(quetzals?|quetzales|bucks)\b/gi, 'quetzales'], [/\bcents?\b/gi, 'centavos'], [/\band a half\b/gi, 'y medio'], [/(?<=\p{L} )for (?=\d)/giu, 'por '], [/\b(of|for)\b/gi, 'de'], [/\beach\b/gi, 'cada uno'], [/\b(at)\b/gi, 'a'], [/\band\b/gi, 'y']];
export const esIngles = s => new RegExp(`\\b(${Object.keys(EN).join('|')}|hundred|dozen|lent|lend|loan|give|paid|settled|cleared|got|add|paying|sent|picked|charge|grabbed|dropped|handed|received|collect|collected|put|gave|mrs?|ms|dr|owes|took|bought|each|at|and|of|for|credit|cents?)\\b`, 'i').test(s.replace(/\bonce\b/gi, '')) || /devolvió an? /i.test(s);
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
const SEGUNDO = /^(?:사장|엄마|아빠|할머니|할아버지|이모|삼촌|아주머니|아저씨|선생|언니|오빠|형|누나|카를로스|로페스|가르시아|페레스|에르난데스|곤살레스|곤잘레스|마르티네스|로드리게스|라미레스|모랄레스|멘데스|고메스|디아스|바스케스|카스티요|레예스|플로레스|루이스|크루스|마리아|호세|안토니오)(?:님|씨)?(?:이|가|은|는|한테|에게|께서?)?$/;
const PAGO = /^(냄|보냈|보냄|보내|받았|받음|갚|냈|내고|입금|상환|결제|지불|계산|정리|정산|완납|청산)/, FIN = /^(외상|외상이야|외상이요|외상으로|달아|달아줘|적어|적어줘|추가|가져갔|가져감|샀|사갔|했|줘|요|이요)/;
const junto = s => s.replace(/ /g, '').replace(/(?<=[가-힣]{2})(님|씨)$/, '');
export function deCoreano(s, clientes, norm) {
  const r = { tipo: 'fio', nombre: '', cliente: null, opciones: [], concepto: '', centavos: 0, todo: false, duda: false };
  // "콜라 21케찰인데 20케찰 냄": se apunta la diferencia y se pide revisar
  const mit = /^(.+?\d+(?:\.\d+)?\s*케찰)\s*(?:인데|이고|중에서|에서|,)?\s+(?:현금\s+)?(\d+(?:\.\d+)?)\s*케찰만?\s*(?:냄|냈|갚|줬|줌|받)\S*$/.exec(s);
  if (mit && !/중에/.test(s)) { const a = deCoreano(mit[1], clientes, norm); if (a.concepto && !/외상|빚|돈/.test(a.concepto) && a.centavos) { const d = a.centavos - Math.round(parseFloat(mit[2]) * 100); return { ...a, tipo: d < 0 ? 'pago' : 'fio', centavos: Math.abs(d), concepto: `${a.concepto} ${a.centavos / 100}, ${mit[2]} 냄`, duda: true }; } }
  let T = s.replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/[,;]/g, ' ').replace(/(\d)\s*(케찰|께찰|퀘찰|캐찰|게찰|개찰|q)/gi, '$1 케찰 ').replace(/([일이삼사오육칠팔구십백천만]+)(케찰|께찰|퀘찰|캐찰|게찰|개찰)/g, '$1 케찰 ').replace(/(케찰|께찰|퀘찰|캐찰|게찰|개찰)(을|를|어치|만)?/g, '케찰').replace(/\bQ\s*(?=\d)/gi, '').replace(/([일이삼사오육칠팔구십]+)\s*센타보/g, (_, w) => numCoreano(w) + '센타보').replace(/케찰\s*(이랑|하고|랑|와|과)(?=\s)/g, '케찰').trim().split(/\s+/);
  // "15케찰 호세 물": el monto primero
  if (/^[\d.]+$/.test(T[0]) && T[1] === '케찰' && T.length > 2) T = [...T.slice(2), T[0], T[1]];
  // "45케찰 중에 20케찰 냄": solo cuenta lo segundo
  const de = T.findIndex(w => /^(중에|중에서|중)$/.test(w)); if (de > 1 && T[de - 1] === '케찰') T.splice(de - 2, 3);
  // "마리아가 50케찰 줬어": dio dinero
  // pero "마리아한테 50케찰 줬어" es darle a ella, o sea fiado
  const dio = /^(줬|주셨|줌)/.test(T.at(-1)), aEl = T.slice(0, 4).some(w => /.(한테|에게|께)$/.test(w));
  if (dio && T.length > 2 && /^(먼저|다|방금|오늘|일단|또)$/.test(T.at(-2))) T.splice(-2, 1);
  if (dio && !aEl && T.at(-2) === '케찰' && T.length <= 7) T[T.length - 1] = '갚음';
  // "15케찰 덜 냈어": pagó de menos; no es un pago de 15, que lo confirme la persona
  const menos = T.findIndex((w, i) => /^(덜|못|안)$/.test(w) && PAGO.test(T[i + 1] || '')); if (menos > 0) { T.splice(menos, 2); r.duda = true; }
  // "40케찰 주고 가셨어": también dejó dinero
  if (T.at(-2) === '주고' && /^(가|갔)/.test(T.at(-1)) && T.includes('케찰')) T.splice(-2, 2, '갚음');
  const quita = w => w.replace(/(님|씨)?(께서|한테서|한테|에게|은|는)$/, '$1').replace(/(님|씨)(이|가)$/, '$1');
  const v = T.findIndex((w, i) => i && PAGO.test(w)); if (v > 0) { r.tipo = 'pago'; if (/^(정리|정산|완납|청산)/.test(T[v]) && !T.some(w => /\d/.test(w))) { r.todo = true; T.splice(v); } else if (/^(다|전부|모두|싹|전액)$/.test(T[v - 1])) { r.todo = true; T.splice(v - 1, 2); } else T.splice(v, 1); }
  // Cliente: el nombre conocido más largo al principio, con o sin partícula
  let n = 0; for (let k = Math.min(5, T.length); k > 0 && !n; k--) { const d = T.slice(0, k), L = [d.join(' '), [...d.slice(0, -1), quita(d.at(-1))].join(' '), [...d.slice(0, -1), d.at(-1).replace(/(이|가|이가)$/, '')].join(' ')]; const c = clientes.filter(c => L.some(x => x && junto(norm(x)) === junto(norm(c.nombre))) || (c.alias || []).some(a => L.some(x => norm(x) === a))); if (c.length) { n = k; if (c.length === 1) { r.cliente = c[0]; r.nombre = c[0].nombre; } else { r.opciones = c; r.nombre = L[1]; } } }
  if (!n && T.length && !/^\d/.test(T[0])) { n = /^(도냐|돈|세뇨|돈나)$/.test(T[0]) && T[1] ? 2 : 1; if (T.length > n + 1 && SEGUNDO.test(T[n])) n++; const u = T[n - 1]; r.nombre = [...T.slice(0, n - 1), /은$/.test(u) && u.length < 4 ? u : quita(u)].join(' '); { const m = /^(.*[가-힣])이$/.exec(r.nombre), c = m && m[1].charCodeAt(m[1].length - 1) - 0xac00; if (m && m[1].length > 1 && c % 28) r.nombre = m[1]; else if (/^[가-힣]{2,}가$/.test(r.nombre)) r.nombre = r.nombre.slice(0, -1); } // 하은, 지은: ahí 은 es parte del nombre
    const b = norm(r.nombre); r.opciones = b.length > 1 ? clientes.filter(c => { const a = norm(c.nombre); return a.startsWith(b + ' ') || b.startsWith(a + ' ') || a.split(' ').includes(b); }).slice(0, 5) : []; }
  T = T.slice(n);
  const val = w => /^\d+(\.\d{1,2})?$/.test(w) ? parseFloat(w) : w.length > 1 || /^[십백천]$/.test(w) ? numCoreano(w) : null;
  let k = T.findIndex((w, i) => T[i + 1] === '케찰' && (val(w) !== null || numCoreano(w) !== null)); const mon = k >= 0;
  if (!mon) for (let i = T.length - 1; i >= 0; i--) if (val(T[i]) !== null && !CUENTA.test(T[i + 1] || '')) { k = i; break; }
  // "샴푸 28 비누 7": precios seguidos sin 케찰. Puede ser "콜라 2개, 빵 10": se suma y se pide revisar
  if (!mon && k === T.length - 1) for (let i = k - 2; i > 0; i--) if (/^\d+(\.\d{1,2})?$/.test(T[i]) && !/\d/.test(T[i - 1] + T[i + 1]) && !CUENTA.test(T[i + 1])) { r.centavos += Math.round(parseFloat(T[i]) * 100); r.duda = true; T.splice(i, 1); k--; }
  if (k >= 0) { r.centavos += Math.round((val(T[k]) ?? numCoreano(T[k])) * 100); T.splice(k, mon ? 2 : 1); const c = T[k] && T[k].match(/^(\d{1,2}|오십|이십오|칠십오)센타보/); if (c) { r.centavos += /^\d/.test(c[1]) ? +c[1] : numCoreano(c[1]); T.splice(k, 1); } else if (T[k] === '반') { r.centavos += 50; T.splice(k, 1); } }
  // Varios precios en una frase
  if (mon) for (let i; (i = T.findIndex((w, q) => /^\d+(\.\d{1,2})?$/.test(w) && (T[q + 1] === '케찰' || q === T.length - 1))) >= 0;) { r.centavos += Math.round(parseFloat(T[i]) * 100); T.splice(i, T[i + 1] === '케찰' ? 2 : 1); }
  r.concepto = T.filter(w => !FIN.test(w) && w !== '케찰').join(' ');
  // "마리아 빵 10케찰 줬어": ¿dio dinero o le dieron pan?
  if (dio && !aEl && r.concepto && !/돈|외상|값|빚|거$/.test(r.concepto)) r.duda = true;
  return r;
}
