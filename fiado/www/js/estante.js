// El estante: lo que esta tienda fía, con su último precio, para tocarlo en vez de decirlo. Primero lo de ese cliente.
import { raiz } from './vale.js';
import { sinNum, may } from './papel.js';
import { PRODUCTO, norm } from './parse.js';
export const MEDIOS = /^(media|medio|half)\b/i;
export const solo = n => n.replace(/^(?:un|una|a|an|1)\s+/i, '');
// "chiles" es chile, "jabones" es jabón; lo que se conoce manda sobre la regla
const singular = w => { const k = norm(w), a = w.slice(0, -1), b = w.slice(0, -2); if (!/^\p{L}{4,}$/u.test(w) || !/[aeiouáéíóú]s$/i.test(w) || /^(tres|arroz|seis|lunes|glass)$/i.test(w)) return w; if (!/es$/i.test(w)) return a; if (PRODUCTO.has(k.slice(0, -1))) return a; if (PRODUCTO.has(k.slice(0, -2))) return b; return /ces$/i.test(w) && !/(?:dul|on|en)ces$/i.test(w) ? w.slice(0, -3) + 'z' : /[aeiou][rlndj]es$/i.test(k) ? b : a; };
// "aguas puras", "panes franceses": lo que describe a la cosa va con ella, hasta el "de"
const ADJ = /^(?:pur|frí|fresc|roj|blanc|negr|amarill|pequeñ|median|crud|entera?|cocid|tostad|molid|rellen|líquid|instantáne|higiénic|desechabl|grand|dulc|verd|chic|suelt|surtid|salad|congelad|integral|natural|francés|frances|inglés|ingles)(?:o|a|e|es|s|os|as)?$/i;
const enCada = (n, f) => { const W = n.split(' '), c = W.findIndex((w, i) => i && !ADJ.test(w)); return W.map((w, i) => i && (c < 0 || i < c) ? f(w) : w).join(' '); };
export const uno = n => enCada(solo(n), w => /franceses$|ingleses$/i.test(w) ? w.slice(0, -4) + 'és' : /[ln]es$/i.test(w) && !/bles$/i.test(w) ? w.slice(0, -2) : w.replace(/(?<=[aeo])s$/i, '')).replace(/^(\S+)/, w => singular(w).replace(/on$/i, v => /ones$/i.test(w) ? 'ón' : v)).replace(/^(\S+ \S*[aeiouí]d[oa])s\b/i, '$1');
// La misma cosa se llama igual dicha en inglés o en español
const EN = { breads: 'panes', milks: 'leches', egg: 'huevo', soaps: 'jabones', cheeses: 'quesos', coffees: 'cafés', cartons: 'cartones', pounds: 'libras', bread: 'pan', soda: 'agua', sodas: 'aguas', milk: 'leche', eggs: 'huevos', carton: 'cartón', pound: 'libra', beans: 'frijol', sugar: 'azúcar', rice: 'arroz', oil: 'aceite', juice: 'jugo', juices: 'jugos', soap: 'jabón', cheese: 'queso', beer: 'cerveza', beers: 'cervezas', coffee: 'café', salt: 'sal', of: 'de' };
export const llaveDe = n => raiz(solo(n).replace(/^\d+\s+(?=\p{L}{3})/u, '').replace(/[a-z]+/gi, w => Object.hasOwn(EN, w.toLowerCase()) ? EN[w.toLowerCase()] : w));
const quita = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };
// "cartón de huevos" x 2: "cartones de huevos"
export function varios(n, idioma) {
  if (!/^\p{L}{2}/u.test(n)) return n;
  // "parchar llanta": un trabajo no lleva plural
  if (idioma !== 'en' && /^\p{L}+[aei]r\s/iu.test(n) && !ADJ.test(n.split(' ')[1]) && !/^\S+\s+de\b/i.test(n)) return n;
  if (idioma === 'en') return / of /.test(n) ? n.replace(/^(\S+)/, w => /s$/.test(w) ? w : w + 's') : /s$/.test(n) ? n : n + 's';
  n = enCada(n, w => /és$/i.test(w) ? w.slice(0, -2) + 'eses' : /[aeo]$/i.test(w) ? w + 's' : /l$/i.test(w) ? w + 'es' : w);
  return n.replace(/^(\S+)/, w => /és$/i.test(w) ? w.slice(0, -2) + 'eses' : /s$/i.test(w) ? w : /z$/i.test(w) ? w.slice(0, -1) + 'ces' : /[aeiouáéó]$/i.test(w) ? w + 's' : w.replace(/[áéíóú](?=[nrls]$)/i, v => quita[v.toLowerCase()] || v) + 'es');
}
// "12.5 cable", pero "2.5 libras de queso"
export const enPlural = (n, k, idioma) => Number.isInteger(k) || /^(libra|kilo|litro|onza|metro|yarda|gal[oó]n|quintal|pound|meter|yard|gallon|ounce)/i.test(n) ? varios(n, idioma) : n;
export function linea(x, k, idioma) {
  if (k === 1) return { n: x.n, q: 1, c: x.u, p: x.p };
  return { n: /[가-힣]/.test(x.n) ? `${x.n} ${k}개` : `${k} ${enPlural(x.n, k, idioma)}`, q: k, u: x.u, c: Math.round(x.u * k), p: x.p };
}
// Con qué empieza cada negocio, mientras no se sabe qué vende. El orden es el mismo en los tres idiomas.
export const GIROS = {
  tienda: { es: ['agua', 'pan', 'leche', 'cartón de huevos', 'libra de frijol', 'libra de azúcar', 'tortillas', 'recarga'], en: ['soda', 'bread', 'milk', 'carton of eggs', 'pound of beans', 'pound of sugar', 'tortillas', 'phone credit'], ko: ['음료수', '빵', '우유', '달걀 한 판', '콩 1파운드', '설탕 1파운드', '토르티야', '휴대폰 충전'] },
  comedor: { es: ['almuerzo', 'desayuno', 'cena', 'refresco', 'café', 'agua', 'tortillas', 'caldo'], en: ['lunch', 'breakfast', 'dinner', 'fruit drink', 'coffee', 'soda', 'tortillas', 'soup'], ko: ['점심', '아침', '저녁', '과일 음료', '커피', '음료수', '토르티야', '국물 요리'] },
  fruta: { es: ['libra de tomate', 'libra de cebolla', 'libra de papa', 'aguacate', 'banano', 'sandía', 'piña', 'manojo de cilantro'], en: ['pound of tomatoes', 'pound of onions', 'pound of potatoes', 'avocado', 'banana', 'watermelon', 'pineapple', 'bunch of cilantro'], ko: ['토마토 1파운드', '양파 1파운드', '감자 1파운드', '아보카도', '바나나', '수박', '파인애플', '고수 한 단'] },
  ferreteria: { es: ['bolsa de cemento', 'libra de clavo', 'galón de pintura', 'brocha', 'varilla', 'foco', 'tubo de PVC', 'lámina'], en: ['bag of cement', 'pound of nails', 'gallon of paint', 'paint brush', 'steel bar', 'light bulb', 'PVC pipe', 'roofing sheet'], ko: ['시멘트 한 포', '못 1파운드', '페인트 1갤런', '붓', '철근', '전구', 'PVC 파이프', '함석판'] },
  taller: { es: ['aceite', 'filtro', 'llanta', 'bujía', 'pastillas de freno', 'batería', 'parchar llanta', 'mano de obra'], en: ['oil change', 'filter', 'tire', 'spark plug', 'brake pads', 'battery', 'tire patch', 'labor'], ko: ['엔진 오일', '필터', '타이어', '점화 플러그', '브레이크 패드', '배터리', '타이어 때우기', '공임'] },
  salon: { es: ['corte de pelo', 'tinte', 'peinado', 'uñas acrílicas', 'manicure', 'pestañas', 'cejas', 'planchado de pelo'], en: ['haircut', 'hair color', 'hairstyle', 'acrylic nails', 'manicure', 'eyelashes', 'eyebrows', 'hair straightening'], ko: ['머리 자르기', '염색', '머리 손질', '아크릴 네일', '매니큐어', '속눈썹', '눈썹', '머리 펴기'] },
  otro: { es: [], en: [], ko: [] },
};
// El papel que recibe el cliente va en español aunque la app esté en otro idioma
export function alEs(x) {
  for (const G of Object.values(GIROS)) for (const l of ['en', 'ko']) { const i = G[l].findIndex(s => llaveDe(s) === (x.p || llaveDe(x.n)) || raiz(s) === raiz(uno(x.n.replace(/^\d+ |\s*\d+개$/g, '')))); if (i >= 0) return { ...x, n: x.q > 1 ? `${x.q} ${varios(G.es[i], 'es')}` : G.es[i] }; }
  return x;
}
// "pastillas D1210": el número es de la pieza, no una cantidad
const sinCod = s => s.replace(/(?<![\p{L}\d])(?=[\p{L}\d-]*\d)(?=[\p{L}\d-]*\p{L})(?!q\d)[\p{L}\d-]{3,}/giu, 'x');
export function surtido(db, cid, n = 8) {
  const INICIO = GIROS[db.giro] || GIROS.tienda, F = new Map(), V = new Map(), pon = (nom, u, q, m, p) => {
    const medio = MEDIOS.test(nom), k = medio ? 'm ' + raiz(nom) : llaveDe(p || nom); if (!k || !u || nom.length > 60) return;
    const x = F.get(k) || { k, v: 0, mio: 0 }; x.v += m.cid === cid ? 12 : 1; if (m.cid === cid) x.mio++;
    if (!x.n || q === 1 || !x.firme) { x.n = q === 1 || medio ? solo(nom) : uno(sinNum(nom)); x.n = x.n[0].toLowerCase() + x.n.slice(1); x.firme ||= q === 1; }
    Object.assign(x, { u, p: medio ? k : p || k, t: m.t }); F.delete(k); F.set(k, x);
  };
  for (const m of db.movs.slice(-2000)) {
    if (m.anulado || m.inicial || m.tipo !== 'fio') continue;
    if (m.items) for (const x of m.items) if (x.valor || x.solo) { const k = llaveDe(x.n), y = F.get(k); if (y) { y.v += m.cid === cid ? 12 : 1; if (m.cid === cid) y.mio++; } else V.set(k, { k, p: k, n: x.q > 1 ? uno(sinNum(x.n)) : solo(x.n), u: 0, v: .4, mio: 0, t: m.t }); } else if (x.q > 1 && !x.u && x.c % x.q) { const k = llaveDe(x.p || x.n); V.set(k, { k, p: k, n: uno(sinNum(x.n)), u: 0, v: .4, mio: 0, t: m.t }); } // "6 aguacates por 20": eso no dice a cómo da uno
      else if (x.u && x.q > 1 && !Number.isInteger(x.q)) pon(uno(x.n.replace(/^[\d.,½¼¾]+\s+/, '')), x.u, 1, m, x.p);
      else x.q > 0 && Number.isInteger(x.q) ? pon(x.n, x.u || Math.round(x.c / x.q), x.q, m, x.p) : pon(x.n, x.c, 1, m);
    // Un monto con una sola cosa anotada; si se puso con "Solo el monto" no se sabe cuántas eran
    else if (m.nota && !m.suelto && !/[\d,]|\s(y|and)\s/.test(sinCod(m.nota)) && sinNum(m.nota).toLowerCase() === solo(m.nota).toLowerCase()) pon(m.nota, m.c, 1, m);
  }
  for (const [k0, x] of Object.entries(db.precios || {})) { const k = MEDIOS.test(x.n) ? 'm ' + raiz(solo(x.n)) : k0; const y = F.get(k); if (y) { if (x.t > y.t) y.u = x.u; } else F.set(k, { k, p: k, n: x.n, u: x.u, v: .5, mio: 0, t: x.t }); }
  for (const [k, x] of V) if (!F.has(k)) F.set(k, x); // "15 de frijol": se sabe que lo vende, no a cómo
  const O = db.ocultas || {}, fuera = k => k in O; for (const [k, x] of F) if (fuera(k) && !(x.t > O[k])) F.delete(k);
  const L = [...F.values()].sort((a, b) => b.v - a.v || b.t - a.t).slice(0, n);
  // Quien ya apuntó varias cosas suyas y ninguna de estas no vende abarrotes
  const deCasa = INICIO.es.some((_, i) => ['es', 'en', 'ko'].some(l => F.get(llaveDe(INICIO[l][i]))?.v >= 1)), otraT = [...F.values()].filter(x => x.v >= 1).length > 2 && !deCasa;
  const min = n > 20 ? n : otraT ? 0 : n > 8 ? 8 : 6; if (L.length < min) for (const [i, s] of (INICIO[db.idioma] || INICIO.es).entries()) { const k = llaveDe(s); if (L.length < min && !fuera(k) && !['es', 'en', 'ko'].some(l => F.has(llaveDe(INICIO[l][i])))) L.push({ k, p: k, n: s, u: 0, v: 0, mio: 0 }); }
  return L;
}
export const nombreE = x => may(x.n);
