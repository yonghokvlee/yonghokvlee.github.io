// El estante: lo que esta tienda fía, con su último precio, para tocarlo en vez de decirlo. Primero lo de ese cliente.
import { raiz } from './vale.js';
import { sinNum, may } from './papel.js';
const MEDIOS = /^(media|medio|half)\b/i;
export const solo = n => n.replace(/^(?:un|una|a|an)\s+/i, '');
const uno = n => solo(n).replace(/^(\S+)/, w => /^(tres|gas|arroz|seis|mes|lunes|glass)$/i.test(w) ? w : /[^s]s$/i.test(w) ? /(?:[rlndj])es$/i.test(w) && !/^(tomates|aguacates|chocolates)$/i.test(w) ? w.slice(0, -2) : w.slice(0, -1) : w);
export const llaveDe = n => raiz(sinNum(solo(n)));
const quita = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };
// "cartón de huevos" x 2: "cartones de huevos"
export function varios(n, idioma) {
  if (idioma === 'en') return / of /.test(n) ? n.replace(/^(\S+)/, w => /s$/.test(w) ? w : w + 's') : /s$/.test(n) ? n : n + 's';
  return n.replace(/^(\S+)/, w => /s$/i.test(w) ? w : /z$/i.test(w) ? w.slice(0, -1) + 'ces' : /[aeiouáéó]$/i.test(w) ? w + 's' : w.replace(/[áéíóú](?=[nrls]$)/i, v => quita[v.toLowerCase()] || v) + 'es');
}
export function linea(x, k, idioma) {
  if (k === 1) return { n: x.n, q: 1, c: x.u, p: x.p };
  return { n: /[가-힣]/.test(x.n) ? `${x.n} ${k}개` : `${k} ${varios(x.n, idioma)}`, q: k, u: x.u, c: x.u * k, p: x.p };
}
const INICIO = { es: ['agua', 'pan', 'leche', 'cartón de huevos', 'libra de frijol', 'libra de azúcar', 'tortillas', 'recarga'], en: ['soda', 'bread', 'milk', 'carton of eggs', 'pound of beans', 'pound of sugar', 'tortillas', 'phone credit'], ko: ['음료수', '빵', '우유', '달걀 한 판', '콩 1파운드', '설탕 1파운드', '토르티야', '휴대폰 충전'] };
export function surtido(db, cid, n = 8) {
  const F = new Map(), pon = (nom, u, q, m) => {
    const medio = MEDIOS.test(nom), k = medio ? 'm ' + raiz(nom) : llaveDe(nom); if (!k || !u || nom.length > 40) return;
    const x = F.get(k) || { k, v: 0, mio: 0 }; x.v += m.cid === cid ? 12 : 1; if (m.cid === cid) x.mio++;
    if (!x.n || q === 1 || !x.firme) { x.n = q === 1 || medio ? solo(nom) : uno(sinNum(nom)); x.n = x.n[0].toLowerCase() + x.n.slice(1); x.firme ||= q === 1; }
    Object.assign(x, { u, p: k, t: m.t }); F.delete(k); F.set(k, x);
  };
  for (const m of db.movs.slice(-2000)) {
    if (m.anulado || m.inicial || m.tipo !== 'fio') continue;
    if (m.items) for (const x of m.items) x.q > 0 && Number.isInteger(x.q) ? pon(x.n, x.u || Math.round(x.c / x.q), x.q, m) : pon(x.n, x.c, 1, m);
    else if (m.nota && !/[\d,]|\s(y|and)\s/.test(m.nota)) pon(m.nota, m.c, 1, m);
  }
  for (const [k, x] of Object.entries(db.precios || {})) { const y = F.get(k); if (y) { if (x.t > y.t) y.u = x.u; } else F.set(k, { k, p: k, n: x.n, u: x.u, v: .5, mio: 0, t: x.t }); }
  const L = [...F.values()].sort((a, b) => b.v - a.v || b.t - a.t).slice(0, n);
  if (L.length < 6) for (const s of INICIO[db.idioma] || INICIO.es) { const k = llaveDe(s); if (L.length < 6 && !F.has(k)) L.push({ k, p: k, n: s, u: 0, v: 0, mio: 0 }); }
  return L;
}
export const nombreE = x => may(x.n);
