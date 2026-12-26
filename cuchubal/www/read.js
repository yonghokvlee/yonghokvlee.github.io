// Lee la lista como la gente ya la tiene: pegada del grupo de WhatsApp, de una nota o escrita a mano.
// Devuelve lo que entendió y lo que no usó. Quien organiza siempre lo confirma en la pantalla siguiente.
import { isoDate, turnDate, toNumber, daysBetween } from "./logic.js";

const MONTHS = [["ene", "jan"], ["feb"], ["mar"], ["abr", "apr"], ["may"], ["jun"], ["jul"], ["ago", "aug"], ["sep", "set"], ["oct"], ["nov"], ["dic", "dec"]];
const MES = "(ene(?:ro)?|jan(?:uary)?|feb(?:rero|ruary)?|mar(?:zo|ch)?|abr(?:il)?|apr(?:il)?|may(?:o)?|jun(?:io|e)?|jul(?:io|y)?|ago(?:sto)?|aug(?:ust)?|sep(?:t|tiembre|tember)?|set(?:iembre)?|oct(?:ubre|ober)?|nov(?:iembre|ember)?|dic(?:iembre)?|dec(?:ember)?)\\b\\.?";
const mon = s => MONTHS.findIndex(a => a.includes(s.slice(0, 3).toLowerCase()));
const B = "(?<![\\p{L}\\d])"; // el \b de JavaScript no conoce las letras con tilde
const re = (s, f = "iu") => new RegExp(s, f);
const DATES = [
  [re(`${B}(\\d{1,2})\\s*[°ºo]?\\s*(?:de\\s+|-\\s*)?${MES}(?:\\s*(?:de\\s+|del\\s+|,\\s*|-\\s*)?(20\\d\\d))?`), m => [+m[1], mon(m[2]), m[3]]],
  [re(`${B}${MES}\\s+(\\d{1,2})(?:st|nd|rd|th)?${"(?![\\d.])"}(?:,?\\s*(20\\d\\d))?`), m => [+m[2], mon(m[1]), m[3]]],
  [re(`${B}(\\d{1,2})[/-](\\d{1,2})(?:[/-](\\d{2,4}))?(?!\\d)`), m => [+m[1], m[2] - 1, m[3]]],
  [/(\d{1,2})월\s*(\d{1,2})일?/u, m => [+m[2], m[1] - 1, 0]],
];
const DIA = /(?:los|cada|every)\s+(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?|(?:mon|tues|wednes|thurs|fri|satur|sun)days?)/iu;
const FREQ = [["s", /(?:los|cada|every)\s+(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?|(?:mon|tues|wednes|thurs|fri|satur|sun)days?)|semanal|(?:cada|por|x|a la|\/)\s*semana(?!s)|a week|per week|cada ocho d[ií]as|weekly|every week|매주/iu], ["q", /quincena|cada quince|bi-?weekly|every two weeks|twice a month|격주|보름/iu], ["m", /mensual|(?:cada|por|x|al|\/)\s*mes(?!\p{L})|a month|per month|monthly|every month|매달|매월|월\s*1회/iu]];
const TICK = /[✅✔☑🗸👍]|\((?:x|ok)\)|(?<!\p{L})(?:ya\s+)?(?:pag[oó]|pagad[oa]|deposit[oó]|transfiri[oó]|cancel[oó]|cancelad[oa]|paid|냈음|납부)(?!\p{L})|(?<!\p{L})ya\s+(?:puso|di[oó]|est[aá])(?!\p{L})/iu;
const CROSS = /[❌✖⏳🚫❗]|(?<!\p{L})(?:no ha pagado|(?:todav[ií]a|a[uú]n)(?:\s+no)?|sin pagar|no ha (?:puesto|dado|depositado)|unpaid|not yet|미납)(?!\p{L})/iu;
const PHONE = /(\+\d[\d\s-]{8,}\d|(?<!\d)(?:502[\s-]?)?\d{4}[\s-]?\d{4}(?!\d))/;
const AMOUNT = /(?<![\p{L}\d])Q\.?\s*(\d[\d,]*(?:\.\d{1,2})?)|(?<![\d/])(\d[\d,]*(?:\.\d{1,2})?)\s*(?:quetzales|q\b|gtq|케찰)/iu;
/** Una cuota sin la Q: "500 c/u", "son 500 cada quincena", "cuota 500", "250 semanal", "250 x semana". */
const BARE = /(?<![\d/])(\d{2,}[\d,]*(?:\.\d{1,2})?)\s*(?=(?:(?:x|por|a la|al|cada|\/)\s*)?(?:semanal|semana(?!s)|quincenal|quincena(?!s)|quince(?!\p{L})|ocho d[ií]as|mensual|mes(?!\p{L}))|weekly|a week|per week|biweekly|monthly|a month|per month|매주|격주|매달|매월)|(?<![\d/])(\d[\d,]*(?:\.\d{1,2})?)\s*(?:c\/u|cada|por persona|each|per person|씩)|(?:cuota|aporte|ponemos|son|amount|share)\s*(?:es|son|de|:)*\s*(?:de\s*)?(\d{2,}[\d,]*(?:\.\d{1,2})?)(?!\s*(?:personas|n[uú]meros|people|turnos))/iu;
const PART = /(?:pag[oó]|puso|abon[oó]|di[oó]|paid)\s*(?:Q\.?\s*)?(\d[\d,]*(?:\.\d{1,2})?)|(?:Q\.?\s*)?(\d[\d,]*(?:\.\d{1,2})?)\s*냄/iu, GOT = /(?<!\p{L})(?:ya\s+)?(?:recibid[oa]|re[cs]i[bv]i[oó]?|re[cs]ibí|entregad[oa]|cobr[oó]|cobrad[oa]|received|got it|받음|받았음)(?!\p{L})/iu;
const NUM = /^\s*(?:#|n[°ºo]\.?\s*)?(\d{1,2})\s*(?:\uFE0F?\u20E3|[.)°º-]|:)?\s*(?=[^\d\s/월])/iu;
/** "4 y 7 Carmen": una persona con dos números. */
const DOS = re(`^\\s*(\\d{1,2})\\s*(?:y|e|&|,|and|와|과)\\s*(\\d{1,2})\\s*[.):-]*\\s*(?=\\p{L})(?!${MES}|de\\s)`);
const YO = /\(\s*(?:yo|me|나|저)\s*\)|(?<!\p{L})(?:yo merit[oa]|soy yo|mi turno|my turn)(?!\p{L})|(?<=\p{L}.*[\s,-])yo\s*$/iu;
const COLA = /[\s,(-]+(?:lo\s+)?(?:de?l?\s+)?(?:la\s+)?(?:semana|quincena|mes|vez|cuota|turno)\s+(?:pasad[ao]|anterior)\)?\s*/iu;
const META = /cuch[uú]|쿠추발|tanda|quiniela|junta|(?<!\p{L})(?:lista|turnos?|cuotas?|aportes?|empieza|empezamos|empez[oó]|iniciamos|inicia|inicio|fechas?|total|participantes|integrantes|somos|le toca|toca a|sigue|recuerd|grupo|para pagar|pagar a|cuenta|dep[oó]sito|ya pagaron|pagaron|cada quien|cada uno|gracias|buen[oa]s|hola|savings|members|starts?|begins?|turns?|pay to|their turn|list|each)(?!\p{L})|명단|모임|순서|시작|받는|보낼 곳|냈어요/iu;
const LATER = /[.,;:–-]?\s*(?:\(?\s*)(?:todav[ií]a\s+|me\s+|nos\s+)*(de antes debe|debe de antes|de[bv]e|falta(?:n)?|pendiente|pend\.?(?!\p{L})|pd?te\.?(?!\p{L})|owes(?: from before)?|still owes|due|short|missing|지난 회차 밀림|밀린 돈|밀림|안 낸 돈|남은 돈|남음)(?!\p{L})[\s:]*(?:(una|dos|tres|cuatro|one|two|three|\d)\s*(?:cuotas?|turnos?|quincenas?|semanas?|mes(?:es)?|pagos?|shares?|회차?)(?!\p{L})|(?:Q\.?\s*)?(\d[\d,]*(?:\.\d+)?))?(?:\s+(?:del?|d|desde|from|since|of)\s+[^.,;()]*|\s*\((?!rec|받)[^)]*\))?/iu;

/** "debe dos cuotas": un número negativo son cuotas completas, no quetzales. */
const CUANTAS = s => ({ una: 1, one: 1, dos: 2, two: 2, tres: 3, three: 3, cuatro: 4 })[s.toLowerCase()] || +s;
const DIAS = [["dom", "sun"], ["lun", "mon"], ["mar", "tue"], ["mié", "mie", "wed"], ["jue", "thu"], ["vie", "fri"], ["sáb", "sab", "sat"]];
const clean = s => s.replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, "").replace(/[*_~`]/g, "").replace(/\s+/g, " ").trim();
/** "[15/12/26, 10:32] Edgar: " o "15/12/26, 10:32 - Edgar: " al pegar mensajes copiados. */
const chatHead = /^\s*\[?\d{1,2}\/\d{1,2}(?:\/\d{2,4})?,?\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]\.?\s*m\.?)?\]?\s*(?:-\s*)?[^:]{1,40}:\s*/i;

function takeDate(s) {
  for (const [rx, f] of DATES) { const m = s.match(rx); if (!m) continue; const [d, mo, y] = f(m); if (d >= 1 && d <= 31 && mo >= 0 && mo < 12) return { i: m.index, d, m: mo, y: y ? +y + (+y < 100 ? 2000 : 0) : 0, rest: s.replace(m[0], " ") }; }
}
const tidy = s => s.replace(/[✅✔☑🗸👍❌✖⏳🚫❗⬅➡👉🎉💰\uFE0F]/gu, " ").replace(/\([\s,]*\)/g, " ").replace(/\s+/g, " ").replace(/^[\s\-–—:.,;•·|#()]+|[\s\-–—:,;•·|(]+$/g, "").replace(/\.$/, "").trim();

export function readList(text, now = new Date()) {
  const r = { name: "", amount: 0, freq: "", turn: null, rows: [], skipped: [], marks: 0, mismos: [], huecos: [], dudas: [] }; let dates = [], startDate = null;
  const lines = text.split(/\n+/).map(l => l.replace(chatHead, "")).map(clean).filter(Boolean);
  let va = 0; const conNum = lines.map(l => { const k = +(l.match(NUM)?.[1] || 0), solo = k === va + 1 && va && !/\p{L}/u.test(takeDate(l)?.rest || "x"); if (!k || (startsWithDate(l) && !solo && !DOS.test(l))) return false; va = k; return true; }); // "5 Mar" después del 4 es Mar, no el 5 de marzo
  const nums = lines.filter((l, i) => conNum[i]).map(l => +l.match(NUM)[1]);
  for (const [i, l] of lines.entries()) { const k = +(l.match(NUM)?.[1] || 0); if (!conNum[i] && k && (k < Math.max(0, ...nums) || (conNum[i + 1] && +lines[i + 1].match(NUM)[1] === k - 1)) && !nums.includes(k) && !/\p{L}/u.test(takeDate(l)?.rest || "x") && nums.length > 2) { conNum[i] = true; nums.push(k); } } // en una lista de mayor a menor, "5 Mar" también es Mar
  const useNum = nums.length >= 2 && (nums.length * 2 >= lines.length || nums.every((n, i) => n === i + 1)); // una lista numerada manda: lo demás son avisos
  for (const [i, raw] of lines.entries()) {
    const hasNum = conNum[i];
    const dos = hasNum && raw.match(DOS); if (dos) { const n = r.rows.length; addRow(raw.replace(DOS, ""), raw, +dos[1]); if (r.rows.length > n) { const x = r.rows.at(-1); r.rows.push({ ...x, late: 0, short: 0, part: 0, num: +dos[2] }); r.mismos.push(x.name.toLowerCase()); if (x.paid) r.marks++; } continue; }
    const num = hasNum ? +raw.match(NUM)[1] : 0;
    let l = hasNum ? raw.replace(NUM, "") : raw.replace(/^[-•·]\s*/, "");
    const meta = !hasNum && (useNum || META.test(l) || FREQ.some(([, x]) => x.test(l)));
    if (meta) readMeta(l, i); else if (!useNum && l.includes(",") && l.replace(AMOUNT, "").includes(",") && !hasNum) l.split(/\s*,\s*|\s+[ye]\s+(?=\p{Lu})/u).forEach(x => addRow(x, raw)); else l.split(/\s*;\s*/).forEach(x => addRow(x, raw, num));
  }
  function readMeta(l, i) {
    let hit = false, s = l;
    const a = s.match(AMOUNT) || s.match(BARE); if (a) { if (!r.amount) r.amount = toNumber(a[1] || a[2] || a[3]); s = s.replace(a[0], " "); hit = true; }
    const f = FREQ.find(([, x]) => x.test(l)); if (f) { r.freq ||= f[0]; s = s.replace(/(?:(?:x|por|a la|al|cada|\/)\s*(?:semana|quincena|quince(?: d[ií]as)?|ocho d[ií]as|mes)(?!\p{L})|a week|per week|a month|per month)/iu, " ").replace(/(?:pago\s+)?(?:semanal(?:es)?|quincenal(?:es)?|mensual(?:es)?|weekly|biweekly|monthly|매주|격주|보름마다|매달)/iu, " ").replace(DIA, " "); hit = true; }
    const k = s.match(/turno\s+(\d{1,2})\s+de\s+\d{1,2}|turn\s+(\d{1,2})\s+of\s+\d{1,2}|\d{1,2}번 중 (\d{1,2})번째|(?:turno|turn)\s+([1-9]\d?)\s*$/iu); if (k) { r.turn = (k[1] || k[2] || k[3] || k[4]) - 1; s = s.replace(k[0], " "); hit = true; }
    const d = !k && takeDate(s); if (d) { if (/empie|empez|inici|start|begin|desde|시작/iu.test(s) || !startDate) startDate = d; s = d.rest; hit = true; }
    const list = s.match(/(?:participantes|integrantes|somos|members|명단)\s*:?\s*(.+)/iu);
    if (list && /,|\sy\s/.test(list[1])) return list[1].split(/\s*,\s*|\s+[ye]\s+/u).forEach(x => addRow(x, l));
    const t = tidy(s.replace(/[,.\s]+(?:empie[zc]|empe[zc]|inici)\p{L}*.*$/iu, " ").replace(/\d{1,2}\s+(?:personas|participantes|integrantes|people|members|명)(?!\p{L})|(?:cuota|aporte)s?(?:\s+de)?|cada (?:quien|uno)(?: pone)?|^\s*lista(?: del?)?(?=\s)|(?<!\p{L})(?:starts?|begins?|시작)(?!\p{L}).*$|\bde\s*$/giu, " ")); // lo que queda puede ser el nombre del cuchubal
    if (!useNum && t.split(",").length > 2) return t.split(/\s*,\s*|\s+[ye]\s+(?=\p{Lu})/u).forEach(x => addRow(x, l));
    if (!r.name && (!k || k[4]) && (i === 0 || /cuch[uú]|tanda/iu.test(t)) && !/hola|buen[oa]s|empie|empez|somos|le toca|pagar/iu.test(t) && t.length > 2 && t.length <= 60) r.name = t[0].toUpperCase() + (t === t.toUpperCase() ? t.slice(1).toLowerCase() : t.slice(1)); else if (!hit && !r.rows.length) r.skipped.push(l);
  }
  function addRow(s, raw, num = 0) {
    const row = { name: "", phone: "", paid: false, late: 0, short: 0, part: 0, got: false, num }, note = /^(?:ojo|nota|pd|p\.d\.|note|참고)\s*[:,.]?\s*/iu.test(s); s = s.replace(/^(?:ojo|nota|pd|p\.d\.|note|참고)\s*[:,.]?\s*/iu, "");
    let m; while ((m = s.match(LATER))) { const n = m[2] ? -CUANTAS(m[2]) : toNumber(m[3] || ""); if (/falta|pend|pd?te|due|short|missing|안 낸|남/iu.test(m[1]) && !/pasad[ao]|anterior|last/iu.test(m[0])) row.short = n || -1; else row.late = (n > 0 && n < 10 && !/q/iu.test(m[0]) ? -n : n) || -1; s = s.replace(m[0], " "); }
    if ((m = s.match(/(?:dio|puso|pag[oó]|abon[oó]|paid|gave)\s+(?:la\s+)?(?:mitad|half)|(?:mitad|half)(?=\s*$)|절반(?:만)?\s*냄?/iu))) { row.part = -.5; s = s.replace(m[0], " "); }
    if ((m = s.match(PART))) { row.part = toNumber(m[1] || m[2]); s = s.replace(m[0], " ").replace(TICK, " "); }
    s = s.replace(/(?:por recibir|still to receive|받을 돈)\s*(?:Q\.?\s*)?[\d,.]*|le toc[oó](?!\p{L})/giu, " ");
    if (!/re[cs]i[bv]i[oó]\s+\d/iu.test(s) && GOT.test(s)) { row.got = true; s = s.replace(GOT, " "); }
    if (CROSS.test(s)) s = s.replace(CROSS, " "); else if (TICK.test(s)) { row.paid = true; s = s.replace(TICK, " "); }
    s = s.replace(/^.*\(\s*(?:sigue|now|이후)\s+([^)]+)\)/iu, "$1");
    if (YO.test(s) && /\p{L}/u.test(tidy(s.replace(YO, " ")))) { row.yo = true; s = s.replace(YO, " "); }
    const cola = s.match(COLA); if (cola && /\p{L}/u.test(s.slice(0, cola.index))) { r.dudas.push(clean(raw)); s = s.replace(cola[0], " "); } // "Brayan d la semana pasada": no se sabe si debe o si pagó, así que se pregunta
    const p = s.match(PHONE); if (p) { row.phone = p[0].replace(/\D/g, ""); s = s.replace(p[0], " "); }
    const a = s.match(AMOUNT); if (a) { r.amount ||= toNumber(a[1] || a[2]); s = s.replace(a[0], " "); }
    const d = takeDate(s); if (d) { row.date = d; s = d.rest; }
    s = tidy(s.replace(/(?<!\p{L})(?:ya )?(?:recibe|recibi[oó]|le toca|receives|received|받을 차례)(?!\p{L})(?:\s+el)?|(?<!\p{L})el\s*$/giu, " "));
    if (!s && LATER.test(raw) && (NUM.test(raw) || row.date)) { s = "Pendiente"; row.late = row.short = 0; }
    const veces = s.match(/\s*\(?\s*(?:[x×]\s*([2-4])|([2-4]|dos|tres|two|three)\s+(?:n[uú]meros|turnos|numbers|turns))\s*\)?$/iu); if (veces) s = s.replace(veces[0], "");
    const base = s.replace(/\s*\(?\s*(?:2|bis|segundo(?: n[uú]mero)?|2do\.?)\s*\)?$/iu, ""), twin = r.rows.find(x => x.name.toLowerCase() === base.toLowerCase()); if (twin) s = twin.name;
    if (twin && (row.late || row.short || row.part) && (note || !NUM.test(raw)) && !row.date) return void Object.assign(twin, { late: row.late || twin.late, short: row.short || twin.short, part: row.part || twin.part }); // una nota sobre alguien que ya está en la lista
    if (!/\p{L}/u.test(s)) return void (row.date && !startDate && (startDate = row.date));
    if (s.length > 40) s = s.replace(/\s*\(.*$/, ""); if (NUM.test(raw)) s = s.slice(0, 60).trim(); // con número, es una persona aunque el renglón sea largo
    if (!NUM.test(raw) && s.split(" ").filter(w => !/^(de|del|la|las|los|y)$/i.test(w)).length > 5 || s.length > 60) return void r.skipped.push(raw);
    if (row.paid && !row.part) r.marks++; if (row.part) row.paid = false; row.name = s; r.rows.push(row);
    if (veces) for (let k = (r.mismos.push(s.toLowerCase()), CUANTAS(veces[1] || veces[2])); k > 1; k--) r.rows.push({ ...row, late: 0, short: 0, part: 0 });
  }

  // El número escrito manda sobre el orden de los renglones: en el chat la gente se agrega donde puede.
  const ns = r.rows.map(x => x.num); if (r.rows.length > 1 && ns.every(Boolean)) {
    const unicos = new Set(ns).size === ns.length; if (unicos && ns.some((n, i) => i && n < ns[i - 1])) { r.rows.sort((a, b) => a.num - b.num); r.orden = true; }
    if (unicos) for (let k = 1; k < Math.max(...ns) && r.huecos.length < 4; k++) if (!ns.includes(k)) r.huecos.push(k);
    if (!unicos) r.repetido = ns.find((n, i) => ns.indexOf(n) !== i);
  }
  for (const x of r.rows) delete x.num;
  // Los que ya traen fecha mandan sobre lo demás.
  const dated = r.rows.filter(x => x.date); if (dated.length === r.rows.length && dated.length > 1) dates = dated.map(x => x.date); else if (r.rows[0]?.date) startDate = r.rows[0].date;
  if (!dates.length && !startDate && r.freq === "s") { const m = text.match(DIA)?.[0].match(/\s(\p{L}{3})/u)?.[1].toLowerCase(), w = DIAS.findIndex(x => x.includes(m)); if (w >= 0) r.start = isoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + (w - now.getDay() + 7) % 7, 12)); }
  const seq = years(dates.length ? dates : startDate ? [startDate] : [], now);
  if (dates.length > 1) {
    const order = seq.map((d, i) => [d, i]).sort((a, b) => a[0] - b[0]); if (order.some(([, i], k) => i !== k) && new Set(seq.map(Number)).size === seq.length) r.rows = order.map(([, i]) => r.rows[i]);
    const gap = daysBetween(order[0][0], order.at(-1)[0]) / (seq.length - 1); r.freq ||= gap < 10 ? "s" : gap < 22 ? "q" : "m";
  }
  if (seq.length) r.start = isoDate(new Date(Math.min(...seq)));
  for (const x of r.rows) delete x.date;
  return r;
}
const startsWithDate = l => { const d = takeDate(l); return !!d && d.i < 2 && !/\p{L}/u.test(l.slice(0, l.indexOf(String(d.d))).replace(/[^\p{L}]/gu, "")) && NUM.exec(l) && +NUM.exec(l)[1] === d.d && !/^\s*\d{1,2}\s*[.)]\s*\p{L}{4,}\s+\p{L}/u.test(l); };
/** Pone año a las fechas que no lo traen: el que deja a hoy dentro de la ronda o, si no, el más cercano. */
function years(ds, now) {
  const make = y0 => { let y = y0, prev = null; return ds.map(d => { if (d.y) return new Date(d.y, d.m, d.d, 12); if (prev !== null && d.m < prev - 6) y++; else if (prev !== null && d.m > prev + 6) y--; prev = d.m; return new Date(y, d.m, d.d, 12); }); };
  const far = s => { const a = Math.min(...s), b = Math.max(...s); return now >= a && now <= b ? 0 : Math.min(Math.abs(now - a), Math.abs(now - b)); };
  return ds.length ? [0, -1, 1].map(k => make(now.getFullYear() + k)).sort((a, b) => far(a) - far(b))[0] : [];
}
/** El turno que va hoy según las fechas: el primero que todavía no pasa. */
export function turnToday(g, n, now = new Date()) { let k = 0; while (k < n - 1 && daysBetween(turnDate(g, k), now) > 0) k++; return k; }
