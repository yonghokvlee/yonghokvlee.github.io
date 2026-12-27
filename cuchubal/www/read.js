// Lee la lista como la gente ya la tiene: pegada del grupo de WhatsApp, de una nota o escrita a mano.
// Devuelve lo que entendió y lo que no usó. Quien organiza siempre lo confirma en la pantalla siguiente.
import { isoDate, turnDate, toNumber, daysBetween } from "./logic.js";

const MONTHS = [["ene", "jan"], ["feb"], ["mar"], ["abr", "apr"], ["may"], ["jun"], ["jul"], ["ago", "aug"], ["sep", "set"], ["oct"], ["nov"], ["dic", "dec"]];
const MES = "(ene(?:ro)?|jan(?:uary)?|feb(?:rero|ruary)?|mar(?:zo|ch)?|abr(?:il)?|apr(?:il)?|may(?:o)?|jun(?:io|e)?|jul(?:io|y)?|ago(?:sto)?|aug(?:ust)?|sep(?:t|tiembre|tember)?|set(?:iembre)?|oct(?:ubre|ober)?|nov(?:iembre|ember)?|dic(?:iembre)?|dec(?:ember)?)(?![\\p{L}\\d])\\.?";
const mon = s => MONTHS.findIndex(a => a.includes(s.slice(0, 3).toLowerCase()));
const B = "(?<![\\p{L}\\d])"; // el \b de JavaScript no conoce las letras con tilde
const re = (s, f = "iu") => new RegExp(s, f);
const DATES = [
  [re(`${B}(\\d{1,2})\\s*[°ºo]?\\s*(?:de\\s+|[-/]\\s*)?${MES}(?:\\s*(?:de\\s+|del\\s+|,\\s*|-\\s*)?(20\\d\\d))?`), m => [+m[1], mon(m[2]), m[3]]],
  [re(`${B}${MES}\\s+(\\d{1,2})(?:st|nd|rd|th)?${"(?![\\d.])"}(?:,?\\s*(20\\d\\d))?`), m => [+m[2], mon(m[1]), m[3]]],
  [re(`${B}(\\d{1,2})[/-](\\d{1,2})(?:[/-](\\d{2,4}))?(?!\\d)`), m => [+m[1], m[2] - 1, m[3]]],
  [/(?:(20\d\d)년\s*)?(\d{1,2})월\s*(\d{1,2})일?/u, m => [+m[3], m[2] - 1, m[1]]],
];
const DIA = /(?:semanal(?:es)?|weekly|bi-?weekly|quincenal)\s*,?\s+(?:(?:los|el|on)\s+)?(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?|(?:mon|tues|wednes|thurs|fri|satur|sun)days?)(?!\s+\d)|(?:매주|격주|2주마다)\s*(?:[일월화수목금토]요일)|[일월화수목금토]요일\s*마다|(?:los|cada|every)\s+(?:(?:2|dos|otro|other|two|second)\s+)?(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?|(?:mon|tues|wednes|thurs|fri|satur|sun)days?)/iu;
const FREQ = [["d", /cada\s+(?:14\s+d[ií]as|(?:dos|2)\s+semanas)|every\s+(?:14\s+days|(?:two|2)\s+weeks|other\s+week)|(?:cada\s+(?:2|dos|otro)|every\s+(?:2|two|other|second))\s+(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?|(?:mon|tues|wednes|thurs|fri|satur|sun)days?)|bi-?weekly|격주|(?:14일|2주|이\s*주)\s*마다/iu], ["s", /(?:los|cada|every)\s+(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?|(?:mon|tues|wednes|thurs|fri|satur|sun)days?)|semanal|(?:cada|por|x|a la|c?\/)\s*semana(?!s)|a week|per week|cada ocho d[ií]as|(?<!bi-?)weekly|every week|매주/iu], ["q", /(?:15|quince)\s*(?:y|e|&|and|,)\s*(?:el\s+)?(?:30|31|fin|[uú]ltimo|last)|quincena|cada (?:quince|15)(?!\d)|twice a month|15th (?:and|&) last|보름/iu], ["m", /mensual|(?<!\p{L})(?:cada|por|x|al|\/)\s*mes(?!\p{L})|a month|per month|monthly|every month|매달|매월|월\s*1회|(?<!\p{L})(?:fin(?:es)?\s+de\s+mes|[uú]ltimo\s+d[ií]a\s+de(?:l)?\s+(?:cada\s+)?mes|end\s+of\s+(?:the\s+|each\s+|every\s+)?month)|말일/iu]];
const TICK = /[✅✔☑🗸👍]|\((?:x|ok)\)|(?<!\p{L})(?:ya\s+)?(?:pag[oó]|pagad[oa]|deposit[oó]|transfiri[oó]|cancel[oó]|cancelad[oa]|paid|냈(?:음|어요|습니다|다)|냄|납부(?:함|완료)?|(?:입금|송금)(?:\s*완료|함|했(?:음|어요|습니다))|완료)(?!\p{L})|(?<!\p{L})ya\s+(?:puso|di[oó]|est[aá]|(?:me\s+|lo\s+)?(?:deposit|transfer|pag)[a-zéíó]{1,3})(?!\p{L})/iu;
const CROSS = /[❌✖⏳🚫❗]|(?<!\p{L})(?:no ha pagado|(?:todav[ií]a|a[uú]n)(?:\s+no)?|sin pagar|no ha (?:puesto|dado|depositado)|no\s+(?:me\s+|lo\s+)?(?:pag[oóa]|pagad[oa]|puso|pus[ei]|di[oó]|deposit[oó]|cancel[oó]|cancelad[oa]|transfiri[oó])|pago\s+pendiente|not\s+paid|has\s*n['’]?t\s+paid|did\s*n['’]?t\s+pay|안\s*(?:냈|냄|낸)(?:음|어요|습니다)?(?!\s*돈)|못\s*냄|unpaid|not yet|미납)(?!\p{L})/iu;
const PHONE = /(\+?502[\s-]?\d{4}[\s-]?\d{4}(?!\d)|(?<!\d)01[016-9][\s-]?\d{3,4}[\s-]?\d{4}(?!\d)|\+\d[\d\s-]{8,}\d|(?<!\d)(?:502[\s-]?)?\d{4}[\s-]?\d{4}(?!\d))/;
const AMOUNT = /(?<![\p{L}\d])Q\.?\s*(\d+(?:[.,]\d+)*)|(?<![\d/])(\d+(?:[.,]\d+)*)\s*(?:quetzales|q\b|gtq|케찰)/iu;
/** Una cuota sin la Q: "500 c/u", "son 500 cada quincena", "cuota 500", "250 semanal", "250 x semana". */
const BARE = /(?:(?:semanal|quincenal|mensual|(?:cada|por)\s+(?:semana|quincena|mes)|weekly|monthly|매주|격주|매달)(?!\p{L})\s*(?:de\s+)?((?:\d{2,}(?:[.,]\d+)*|\d(?:[.,]\d+)+))(?![\d/]|\s*(?:de\s|personas|n[uú]meros|people|명)))|(?<![\d/])((?:\d{2,}(?:[.,]\d+)*|\d(?:[.,]\d+)+))\s*(?=(?:(?:x|por|a la|al|cada|c?\/)\s*)?(?:semanal|semana(?!s)|quincenal|quincena(?!s)|quince(?!\p{L})|ocho d[ií]as|mensual|mes(?!\p{L}))|weekly|a week|per week|bi-?weekly|every two weeks|monthly|a month|per month|매주|격주|매달|매월)|(?<![\d/])(\d+(?:[.,]\d+)*)\s*(?:c\/u|cada|por persona|each|per person|씩)|(?:cuota|aporte|ponemos|son|amount|share)\s*(?:es|son|de|:)*\s*(?:de\s*)?((?:\d{2,}(?:[.,]\d+)*|\d(?:[.,]\d+)+))(?!\s*(?:personas|n[uú]meros|people|turnos))/iu;
const PART = /(?:(?<=\s)(?:ya|solo|s[oó]lo|apenas|nada m[aá]s)\s+)?(?:me\s+)?(?:pag[oó]|puso|abon[oó]|di[oó]|paid)\s*(?:Q\.?\s*)?(\d+(?:[.,]\d+)*)|(?:Q\.?\s*)?(\d+(?:[.,]\d+)*)\s*(?:냄|abon[oó](?!\p{L}))/iu, GOT = /(?<!\p{L})(?:ya\s+)?(?:recibid[oa]|re[cs]i[bv]i[oó]?|re[cs]ibí|entregad[oa]|cobr[oó]|cobrad[oa]|received|got it|일부만 받음|받음|받았음)(?!\p{L})/iu;
const COMPARTE = /[\s,(–-]*(?<!\p{L})(?:(?:van\s+)?(?:la\s+)?mitad\s+(?:y\s+(?:la\s+)?(?:otra\s+)?mitad|cada\s+(?:un[oa]?|quien)(?!\p{L})|una?\s+y\s+mitad\s+(?:la\s+)?otr[ao])|media\s+(?:mano|cuota|parte)(?:\s+cada\s+(?:un[oa]?|quien))?(?!\p{L})|a\s+medias|half\s+and\s+half|half\s+each|반반|절반씩)\)?/iu;
const NUM = /^\s*(?:#|n[°ºo]\.?\s*)?(\d{1,2})(?:(?:[1-3]?(?:ro|do|er|ra|da|to|ta|mo|ma|vo|va|no|na|st|nd|rd|th))(?=[\s.)-]+\p{L})|번(?:째)?(?=[\s.):-]))?\s*(?:\uFE0F?\u20E3|[.)°º-]|:)?\s*(?=[^\d\s/월])/iu;
/** "4 y 7 Carmen": una persona con dos números. */
const DOS = re(`^\\s*(\\d{1,2})\\s*(?:y|e|&|,|and|와|과)\\s*(\\d{1,2})\\s*[.):-]*\\s*(?=\\p{L})(?!${MES}|de\\s)`);
const YO = /^\s*(?:\d{1,2}[.):-]*\s*)?yo[\s,:-]+(?=\p{L}{3})(?!entro|tambi|quier|merit|jueg|partic|voy)|\(\s*(?:yo|me|나|저)\s*\)|(?<!\p{L})(?:yo merit[oa]|soy yo|mi turno|my turn)(?!\p{L})|(?<=\p{L}.*[\s,-])yo\s*$/iu;
const COLA = /[\s,(-]+(?:lo\s+)?(?:de?l?\s+)?(?:la\s+)?(?:semana|quincena|mes|vez|cuota|turno)\s+(?:pasad[ao]|anterior)\)?\s*/iu;
/** "Ingrid transferencia", "Mynor (depósito)": cómo pagó no es parte del nombre. */
const via = l => { const x = l.replace(/(?<!(?:^|\s)ya)[\s(,-]+(?:por\s+|en\s+|con\s+)?(?:transferencia|transf\.?|dep[oó]sito|efectivo|boleta(?:\s+\d+)?)\)?(?=\s*(?:$|[^\p{L}\d\s:]))/iu, " "); return x !== l && !/:/.test(l) && tidy(x.replace(NUM, "")).split(" ").length <= 4 ? x.trim() : l; };
/** Notas que la gente deja junto al nombre. Van en minúscula: "Paga" con mayúscula puede ser un apellido. */
const NOTA = /[\s,(–-]+(?:(?:me\s+|ya\s+)?(?:pagar?[aá]?|cambi[oóaá]|cambia|viene|trae|(?:tal\s+vez|quiz[aá]s?|a\s+lo\s+mejor|puede\s+que|creo\s+que)(?=\s)|se\s+(?:sale|va|retira)|dice|dijo|avis[oó]|manda|queda|qued[oó]|entra|sale|est[aá]\s+(?:fuera|enferm[oa]|de viaje))|est[ae]\s+(?:semana|quincena|vez|mes)|la\s+(?:pasada|pr[oó]xima|otra)(?!\s+\p{Lu})|(?:para\s+)?(?:el|los)\s+(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|fin)|ma[nñ]ana|hoy|pendiente de)(?!\p{L}).*$/u;
const AQUI = /👉|⬅|(?<!\p{L})(?:est[ae]\s+(?:semana|quincena|vez|mes)|le toca(?:\s+(?:hoy|ahora))?)(?!\p{L})/iu;
/** "dice q ya deposito, falta ver": avisó, pero nadie ha visto el dinero. No es un pago. */
const PORVER = /[,:;]?\s*(?:por confirmar|to be confirmed|확인 중)(?!\p{L})/iu, DICE = /[\s,(–-]*(?<!\p{L})(?:(?:me\s+)?(?:dice|dijo|avis[oó])\s+(?:(?:que|q|k)\s+)?ya\s+(?:(?:me|lo|la|los)\s+)?(?:pag|dep|puso|trans|mand|abon|di[oó])|(?:falta|sin)\s+(?:ver(?:lo|la)?|confirmar|revisar)(?!\p{L})|(?:todav[ií]a\s+)?no me (?:ha\s+)?(?:aparece|ca[eí]|entr)|says\s+(?:(?:they|he|she)\s+)?(?:already\s+)?paid)[^(]*/iu;
/** Listas partidas en dos: "Pagaron:", "Faltan:", "Ya recibieron:". */
const PARTE = /^(?:(?:los\s+que\s+)?(?:ya\s+)?(pagaron|pusieron|pagado|pagados|han pagado|paid)|(?:los\s+que\s+)?(faltan(?: de pagar| por pagar)?|pendientes|no han pagado|no pagaron|no pusieron|deben|unpaid|not paid)|(?:los\s+que\s+)?(?:ya\s+)?(recibieron|recibidos|received))\s*:\s*(.*)$/iu;
const CUENTA = /(?<!\p{L})(?:deposit(?:ar|en)|transferir|g\s?(?:&|y)?\s?t\s+(?:continental|\d)|banrural|bac|banco|industrial|g&t|bantrab|promerica|monetaria|ahorros?|cuenta|cta\.?|a nombre de)(?!\p{L})/iu;
const META = /cuch[uú]|쿠추발|tanda|quiniela|junta|(?<!\p{L})(?:lista|turnos?|cuotas?|aportes?|empieza|empezamos|empez[oó]|iniciamos|inicia|inicio|fechas?|total|participantes|integrantes|somos|le toca|toca a|sigue|recuerd|grupo|para pagar|pagar a|cuenta|(?<!ya\s+)dep[oó]sito|ya pagaron|pagaron|cada quien|cada uno|gracias|buen[oa]s|buen d[ií]a|hola|savings|members|starts?|begins?|turns?|pay to|their turn|list|each)(?!\p{L})|명단|모임|순서|시작|받는|보낼 곳|냈어요/iu;
const LATER = /[.,;:–-]?\s*(?:\(?\s*)(?:todav[ií]a\s+|me\s+|nos\s+)*(de antes debe|debe de antes|se pone al d[ií]a con|catching up|지난 몫 채우는 중|qued[oó]\s+debiendo|debiendo|de[bv]e|falta(?:n)?|pendiente|pend\.?(?!\p{L})|pd?te\.?(?!\p{L})|owes(?: from before)?|still owes|due|short|missing|지난 회차 밀림|밀린 돈|밀림|안 낸 돈|남은 돈|남음)(?!\p{L})[\s:]*(?:(una|dos|tres|cuatro|one|two|three|\d)\s*(?:cuotas?|turnos?|quincenas?|semanas?|mes(?:es)?|pagos?|shares?|회차?)(?!\p{L})|(?:Q\.?\s*)?(\d+(?:[.,]\d+)*))?(?:\s+(?:del?|d|desde|from|since|of)\s+[^.,;()]*(?:,\s*20\d\d(?:\s+on)?)?|\s*\((?!rec|받)[^)]*\))?/iu;

/** "debe dos cuotas": un número negativo son cuotas completas, no quetzales. */
const CUANTAS = s => ({ una: 1, one: 1, dos: 2, two: 2, tres: 3, three: 3, cuatro: 4 })[s.toLowerCase()] || +s;
const DIAS = [["dom", "sun"], ["lun", "mon"], ["mar", "tue"], ["mié", "mie", "wed"], ["jue", "thu"], ["vie", "fri"], ["sáb", "sab", "sat"]];
const clean = s => s.replace(/[\u200B\u200C\u200E\u200F\u202A-\u202E\u2060\uFEFF]/g, "").replace(/[*_~`]/g, "").replace(/\s+/g, " ").trim();
/** En el chat, "yo entro" quiere decir que entra quien lo escribió; "va pues" no dice nada. */
const VOY = /^(?:yo(?:\s+(?:tambi[eé]n|le\s+entro|entro|quiero|juego|participo|voy|me\s+(?:apunto|anoto|uno)|merit[oa]))*|me\s+(?:apunto|anoto|uno)|an[oó]t[ea](?:n)?me|ap[uú]nt[ea](?:n)?me|cuent[ea]n?\s+conmigo|le\s+entro|count me in|i'm in|me too|저요|저도요?)(?:\s+(?:porfa|por favor|tambi[eé]n))?[^\p{L}\d]*$/iu, NADA = /^(?:va(?:\s+pues)?|ok|okay|dale|gracias|listo|bueno|sale|perfecto|ja(?:ja)+|sí|si)?[^\p{L}\d✅✔]*$/iu;
const delChat = l => { const m = l.match(chatHead); if (!m) return l; const s = l.slice(m[0].length).trim(), de = m[0].replace(/^\s*\[[^\]]*\]\s*/, "").replace(/^.*?\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]\.?\s*m\.?)?\]?\s*(?:-\s*)?/i, "").replace(/:\s*$/, "").trim(); return VOY.test(s) && /\p{L}/u.test(de) ? de : NADA.test(s) ? "" : s; };
/** "Enero: Lic. Ovalle", una lista sin números donde el mes dice el turno; "1. Wendy - febrero". */
const MESINI = re(`^\\s*${MES}\\s*[-–:]\\s*(?=\\p{L})`), MESFIN = re(`(?<!\\d\\s*)[-–(,:]\\s*${MES}\\)?\\s*$`);
const MESCOLA = /(?<=\p{L}{2}|\s[x×]\d)(?<!\d\s*[°ºo]?\s*(?:de|-|\/))\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|january|february|march|april|june|july|august|september|october|november|december)(?=[^\p{L}\d]*$)/iu;
/** "los 5 de cada mes": el día acordado. */
const DIAMES = /[,.]?\s*(?:(?:los|el|cada)\s+)?(?:d[ií]as?\s+)?(?<!\d)(\d{1,2})\s+(?:de\s+cada|del|cada)\s+mes(?!\p{L})/iu;
/** "mensual, fin de mes": se entrega el último día. */
const FINMES = /(?:(?<!\p{L})(?:cada|a|al|los|el|at\s+the)\s+)?(?<!\p{L})(?:fin(?:es|al(?:es)?)?\s+de(?:l)?\s+mes|[uú]ltimo\s+d[ií]a\s+de(?:l)?\s+(?:cada\s+)?mes|end\s+of\s+(?:the\s+|each\s+|every\s+)?month)(?!\p{L})|(?:매달|매월)?\s*말일(?:에|마다)?/iu;
/** "empezamos el viernes 8", "arranca este lunes". */
const EMPIEZA = /(?:empie|empez|inici|arran[cq]|start|begin)\p{L}*\s(?:.*?(?<!\p{L}))?(dom|lun|mar(?!zo|ch)|mi[eé]|jue|vie|s[aá]b|sun|mon|tue|wed|thu|fri|sat)\p{L}*(?:\s+(\d{1,2})(?![\d/]))?/iu;
/** "empieza en enero", sin decir el día. */
const EMPIEZAMES = re(`(?:empie|empez|inici|arran|start|begin|desde)\\p{L}*\\s+(?:en\\s+|in\\s+)?${MES}`);
function diaDe(m, now) {
  const w = DIAS.findIndex(x => x.includes(m[1].toLowerCase())), n = +m[2] || 0, d = k => new Date(now.getFullYear(), now.getMonth(), now.getDate() + k, 12), hay = []; for (let k = 0; k < 75; k++) hay.push(d(k), d(-k));
  const x = hay.find(y => y.getDay() === w && (n ? y.getDate() === n : y >= d(0))); return x && { d: x.getDate(), m: x.getMonth(), y: x.getFullYear() };
}
/** Todo en un solo renglón: "1 Maira ✅ 2 Lupe 3 Chita", o "Cuchubal clientas 200 quincenal Marta, Lety, Irma". */
function corrido(l) {
  const c = []; for (const m of l.matchAll(/(?<![^\s,;])(\d{1,2})\s*[.):-]*\s*(?=\p{L})/gu)) if (+m[1] === c.length + 1) c.push(m.index);
  if (c.length > 2) return [l.slice(0, c[0]), ...c.map((x, i) => l.slice(x, c[i + 1]).replace(/[\s,;]+$/, ""))].filter(x => /\p{L}/u.test(x));
  const t = l.split(",").length > 2 && l.match(/^(\s*(?:cuch[uú]|tanda)[^,]*?(?:\s+(?:de\s+)?(?:Q\.?\s*\d[\d.,]*|\d{2,}(?:[.,]\d+)*|c\/u|semanal|quincenal|mensual|weekly|biweekly|monthly|(?:cada|por|a la|al)\s+(?:semana|quincena|mes)))+)\s*[:,.-]?\s+(\p{L}.*)$/iu);
  return t ? [t[1], t[2]] : [l];
}
/** "Ana, Beto, Caro y Dani": con comas, el último "y" también separa. */
const partir = s => { const a = s.split(/\s*,\s*/), u = a.length > 2 ? a.pop().split(/\s+[ye]\s+/iu) : []; return [...a.flatMap(x => x.split(/\s+[ye]\s+(?=\p{Lu})/u)), ...u]; };
/** "[15/12/26, 10:32] Edgar: " o "15/12/26, 10:32 - Edgar: " al pegar mensajes copiados. */
const chatHead = /^\s*\[\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]\.?\s*m\.?)?,\s*\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\]\s*[^:]{1,40}:\s*|^\s*\[?\d{1,2}\/\d{1,2}(?:\/\d{2,4})?,?\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]\.?\s*m\.?)?\]?\s*(?:-\s*)?[^:]{1,40}:\s*/i;

/** "CUCHUBAL FAMILIA LÓPEZ" pasa a "Cuchubal Familia López": los apellidos no quedan en minúscula. */
const titulo = s => s.toLowerCase().replace(/(?<!\p{L})\p{L}+/gu, (w, i) => (i && /^(?:de|del|la|las|los|el|y|of|the|and)$/.test(w) ? w : w[0].toUpperCase() + w.slice(1)));
function takeDate(s) {
  for (const [rx, f] of DATES) { const m = s.match(rx); if (!m) continue; const [d, mo, y] = f(m); if (d >= 1 && d <= 31 && mo >= 0 && mo < 12) return { i: m.index, d, m: mo, y: y ? +y + (+y < 100 ? 2000 : 0) : 0, rest: s.replace(m[0], " ") }; }
}
const tidy = s => s.replace(/[✅✔☑🗸👍❌✖⏳🚫❗⬅➡👉🎉💰💵💸🤑\uFE0F]/gu, " ").replace(/\([\s,]*\)/g, " ").replace(/\s+/g, " ").replace(/^[\s\-–—:.,;•·|#()]+|[\s\-–—:,;•·|(]+$/g, "").replace(/^([^()]*)\)+/, "$1").replace(/\.$/, "").trim();

const NORMA = /(?<!\p{L})(?:multas?|recargos?|sanci[oó]n|penalty|late fee)(?!\p{L})|벌금|^\s*(?:el|la|los|quien)\s+que\s+no(?!\p{L})|^\s*(?:(?:la|el)\s+)?(?:encargad[oa]|administrador[a]?|tesorer[oa]|organizador[a]?|responsable|recaudador[a]?|coordinador[a]?|organi[sz]er|treasurer|총무|계주)\s*[:–-]/iu;
/** Un renglón sin número en una lista numerada: "- Rosa" o "Nando Bravo" son personas; "Feliz Navidad a todas" es un aviso. */
const AVISO = /(?<!\p{L})(?:encargad|administrad|tesorer|organizador|responsable|recaudador|coordinador|feliz|bendici|salud|gracias|suerte|[aá]nimo|atte|atentamente|todos|todas|ojo|nota|importante|favor|disculp|perd[oó]n|dios|am[eé]n|urgente|aviso|puntual|no\s|hay|ya|si\s|que\s|cuando|please|thanks|happy|everyone|note)|님들|여러분|감사|부탁|주세요|합니다|해요/iu;
const nombreSolo = l => { const g = /^\s*[-•·]\s*/.test(l), s = l.replace(/^\s*[-•·]\s*/, "").replace(/\([^)]*\)|\s*[:,].*$/g, " ").replace(TICK, " ").replace(CROSS, " ").replace(PART, " ").replace(LATER, " ").replace(AMOUNT, " ").replace(PHONE, " ").replace(/[\p{Extended_Pictographic}\uFE0F]/gu, " ").trim(); return s.length > 1 && s.split(/\s+/).length <= 4 && /^\p{L}[\p{L}.'’ ]*$/u.test(s) && !AVISO.test(s) && !META.test(s) && !FREQ.some(([, x]) => x.test(s)) && !CUENTA.test(s) && (g || /[가-힣]/.test(s) || s.split(/\s+/).every(w => /^\p{Lu}/u.test(w) || /^(?:de|del|la|las|los|y|don|do[nñ]a)$/i.test(w))); };

/** "Entrega: el 15 de enero", "Aviso: pagar puntual": un dato o un recado, no una persona. */
const RENGLON = /^\s*(?:aviso|nota|ojo|importante|recordatorio|entrega|fecha|hora|lugar|note|notice|reminder|payout|date|공지|참고|날짜|장소)\s*:\s*/iu;
const ENCABEZADO = /^[^\S\n]*(?=[^\n]*(?:nombre|name|이름))(?:(?:no|n[°ºo]|#|n[uú]m(?:ero)?|nombres?(?:[ ]+completos?)?|names?|pag[oó]|paid|tel[eé]fono|phone|cuota|fecha|date|turno|turn|persona|이름|번호|순서|전화)\.?[^\S\n]*[:,;|]?[^\S\n]*)+(?:\n|$)/iu;
export function readList(text, now = new Date()) {
  const r = { name: "", amount: 0, freq: "", turn: null, rows: [], skipped: [], marks: 0, mismos: [], huecos: [], dudas: [], partidas: [], how: "" }; let dates = [], startDate = null;
  // Copiado de una hoja de cálculo: el encabezado no es una persona, y la última columna dice sí o no.
  text = text.replace(/\t[ ]*(s[ií]|yes|x|ok)[ ]*$/gimu, " ✅").replace(/\t[ ]*no[ ]*$/gimu, "").replace(ENCABEZADO, "").replace(/(\d)[ ]+ok[ ]*$/gimu, "$1 ✅").replace(/[ ](?:transferencia|dep[oó]sito|efectivo)(?=[ ]+\d)/giu, "").replace(/,\s*(?=(?:Q\.?\s*)?\d[\d.,]*\s*abon[oó])/giu, " ");
  const lines = text.replace(/🔟/gu, "10. ").replace(/(?:US)?\$\s*(?=\d)/g, "Q").replace(/\(\+?(\d{2,3})\)\s*(?=\d{4})/g, "+$1 ").replace(/(?:\d\uFE0F?\u20E3)+/gu, x => x.replace(/\D/g, "") + ". ").split(/\n+/).map(l => l.replace(/~([^~\n]+)~/g, (x, a, i, todo) => (/\p{L}/u.test(todo.replace(x, " ").replace(/^\s*\d+/, "")) ? (r.skipped.push(a.trim()), " ") : a))).flatMap(corrido).map(delChat).map(clean).map(l => l.replace(/^(?:(?!\d|👉)[\p{Extended_Pictographic}\uFE0F\u200D]\s*)+(?=.*\p{L})/u, "")).map(via).filter(Boolean);
  // "Turno 1 - Rosa", "Número 2: Paco": es el número del turno. Una sola línea así es un aviso.
  const TN = /^\s*(?:turno|n[uú]mero|n[uú]m\.?|turn|number)\s*#?\s*(\d{1,2})\s*[-–:.)]+\s*(?=\p{L})/iu; if (lines.filter(l => TN.test(l)).length > 1) for (const [i, l] of lines.entries()) lines[i] = l.replace(TN, "$1. ");
  const conMes = lines.filter(l => MESINI.test(l)).length > 2, esMes = lines.map(l => conMes && MESINI.test(l));
  for (const [i, l] of lines.entries()) {
    if (esMes[i]) { const m = l.match(MESINI); (r.meses ??= []).push(mon(m[1])); lines[i] = l.slice(m[0].length); }
    else { const m = !NUM.test(l.replace(DIAMES, "")) && l.match(DIAMES); if (m && +m[1] >= 1 && +m[1] <= 31) { r.dia = +m[1]; r.freq ||= "m"; lines[i] = l.replace(m[0], " ").trim() || "mensual"; } }
  }
  const finMes = lines.filter(l => MESFIN.test(l) && !NUM.test(l)).length; // "Marta - enero", sin números
  // "Lety noviembre", "Carlos diciembre ✅": con tres o más así, el mes dice el turno.
  const colas = lines.filter(l => MESCOLA.test(l)).length; for (const [i, l] of lines.entries()) { const x2 = /\s[x×]\d\s+\p{L}+[^\p{L}\d]*$/u.test(l); if (colas > 2 || x2) lines[i] = l.replace(MESCOLA, x2 ? "" : " - $1"); }
  /** ¿Queda un nombre después de quitar la fecha? "4 Julio debe Q300" y "3 April paid" son personas, no días. */
  const conNombre = l => /\p{L}/u.test((takeDate(l)?.rest ?? "x").replace(LATER, " ").replace(CROSS, " ").replace(PART, " ").replace(AMOUNT, " ").replace(TICK, " ").replace(GOT, " "));
  let va = 0; const conNum = lines.map(l => { const k = +(l.match(NUM)?.[1] || 0), solo = k === va + 1 && va && !conNombre(l); if (!k || (startsWithDate(l) && !solo && !DOS.test(l))) return false; va = k; return true; }); // "5 Mar" después del 4 es Mar, no el 5 de marzo
  const nums = lines.filter((l, i) => conNum[i]).map(l => +l.match(NUM)[1]);
  for (const [i, l] of lines.entries()) { const k = +(l.match(NUM)?.[1] || 0); if (!conNum[i] && k && (k < Math.max(0, ...nums) || (conNum[i + 1] && +lines[i + 1].match(NUM)[1] === k - 1)) && !nums.includes(k) && !conNombre(l) && nums.length > 2) { conNum[i] = true; nums.push(k); } } // en una lista de mayor a menor, "5 Mar" también es Mar
  const useNum = nums.length >= 2 && (nums.length * 2 >= lines.length || nums.every((n, i) => n === i + 1)); // una lista numerada manda: lo demás son avisos
  const conDia = lines.filter((l, i) => !conNum[i] && takeDate(l)?.i < 3).length, soloDias = !useNum && conDia > 2 && conDia * 2 >= lines.length - 2; // si casi todos traen fecha, lo que no la trae es un saludo o un aviso
  let parte = 0; const llano = x => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\d ]/gu, "").replace(/\s+/g, " ").trim().toLowerCase();
  /** El renglón que ya está en la lista y al que se refiere una línea suelta: "Tía Chela 500 ✅". */
  const quien = l => { const x = llano(l) + " "; return r.rows.filter(y => llano(y.name) && x.startsWith(llano(y.name) + " ")).sort((a, b) => b.name.length - a.name.length)[0]; };
  const marca = (l, k) => { const s = tidy(l.replace(/^[-•·]\s*/, "").replace(NUM, "")); if (!s) return; let x = quien(s); if (!x) { const n = r.rows.length; addRow(s, l); x = r.rows[n]; if (!x) return; } if (k === 1 && !x.part) { if (!x.paid) r.marks++; x.paid = true; } if (k === 3) x.got = true; };
  for (const [i, raw] of lines.entries()) {
    const sec = raw.match(PARTE); if (sec) { parte = sec[1] ? 1 : sec[2] ? 2 : 3; sec[4].split(/\s*,\s*|\s+[ye]\s+(?=\p{Lu})/u).filter(Boolean).forEach(x => marca(x, parte)); continue; }
    if (parte && !conNum[i] && (!META.test(raw) || LATER.test(raw)) && !AMOUNT.test(raw) && !CUENTA.test(raw)) { raw.split(/\s*,\s*|\s+[ye]\s+(?=\p{Lu})/u).forEach(x => marca(x, parte)); continue; }
    if (parte && conNum[i] && !useNum) { marca(raw, parte); continue; }
    if (!conNum[i] && NORMA.test(raw)) { r.skipped.push(raw); continue; } // una regla del grupo o quién lo lleva, no una persona
    if (!conNum[i] && /^(?:para\s+pagar|pay\s+to|(?:돈\s*)?보낼\s*곳)\s*:\s*\S/iu.test(raw)) { r.how ||= raw.replace(/^[^:]*:\s*/, "").slice(0, 120); continue; }
    if (CUENTA.test(raw) && !conNum[i] && /\d{5,}/.test(raw.replace(/(?<=\d)[-\s](?=\d)/g, ""))) { r.how ||= raw.replace(/^[^\d]*?[!.]+\s+(?=\p{L})/u, x => (CUENTA.test(x) ? x : "")).replace(/^(?:nota|ojo|para\s+pagar|pagar\s+(?:a|en)|pay(?:ment)?\s+to|(?:돈\s*)?보낼\s*곳)\s*:\s*/iu, "").replace(/^(?:por\s+)?favor\s+(?:de\s+)?(\p{L})/iu, (_, x) => x.toUpperCase()).slice(0, 120); continue; }
    const suelto = useNum && !conNum[i] && r.rows.length > 1 && quien(raw); if (suelto) { const n = r.rows.length; addRow(raw.replace(/^[-•·]\s*/, ""), raw, 0, suelto); r.rows.length = n; continue; }
    const hasNum = conNum[i];
    const dos = hasNum && raw.match(DOS); if (dos) { const n = r.rows.length; addRow(raw.replace(DOS, ""), raw, +dos[1]); if (r.rows.length > n) { const x = r.rows.at(-1); r.rows.push({ ...x, late: 0, short: 0, part: 0, num: +dos[2] }); r.mismos.push(x.name.toLowerCase()); if (x.paid) r.marks++; } continue; }
    const num = hasNum ? +raw.match(NUM)[1] : 0;
    let l = hasNum ? raw.replace(NUM, "") : raw.replace(/^[-•·]\s*/, "");
    if (useNum && !hasNum && i > conNum.indexOf(true) && nombreSolo(raw)) { const n = r.rows.length; addRow(l, raw); if (r.rows.length > n) (r.sinNum ??= []).push(r.rows.at(-1).name); continue; }
    const renglonDe = l.match(RENGLON); if (renglonDe && !hasNum && !esMes[i] && !quien(l.slice(renglonDe[0].length))) { if (takeDate(l)) readMeta(l, i); else r.skipped.push(raw); continue; }
    const meta = !hasNum && !esMes[i] && (useNum || conMes || (soloDias && !(takeDate(l)?.i < 3) && !LATER.test(l) && !TICK.test(l)) || (META.test(l.replace(LATER, " ")) && !DICE.test(l) && !PORVER.test(l)) || FREQ.some(([, x]) => x.test(l)));
    if (meta) readMeta(l, i); else if (!useNum && l.includes(",") && l.replace(AMOUNT, "").includes(",") && !hasNum && !DICE.test(l)) renglon(l, raw); else l.split(/\s*;\s*/).forEach(x => addRow(x, raw, num));
  }
  /** "Sandra Xiquin, la Negra" en una lista de un nombre por renglón es un apodo; "Ana, Beto" ahí mismo son dos, y se avisa. */
  function renglon(l, raw) {
    const p = partir(l), solos = lines.filter(x => !x.includes(",") && !META.test(x)).length;
    if (p.length !== 2 || solos < 3) return p.forEach(x => addRow(x, raw)); if (/^(?:la|el|los|las)\s|^\p{Ll}/u.test(p[1]) && /^\p{Lu}/u.test(p[0]) && !/\d/.test(l)) return addRow(`${p[0]} (${p[1]})`, raw);
    const n = r.rows.length; p.forEach(x => addRow(x, raw)); if (r.rows.length === n + 2) r.partidas.push(clean(raw));
  }
  function readMeta(l, i) {
    const toca = l.match(/(?:(?:le\s+)?toca(?:\s+el\s+\d+(?:\s+de\s+\p{L}+)?)?\s+a|turno de|sigue)\s*:?\s*(\p{Lu}[\p{L} ]{1,30}?)\s*(?=[.,:(!]|$)/iu); if (toca) r.toca ||= toca[1];
    let hit = !!toca, s = l;
    const a = s.match(AMOUNT) || s.match(BARE) || (i < 2 && s.match(/(?:cuch\p{L}*|tanda).*?\sde?\s+(\d{2,}[\d,]*)(?!\d|\s*(?:de\s|personas|n[uú]meros|turnos))/iu)); if (a && /cuch|tanda/i.test(a[0]) && a[1]) a[0] = a[0].match(/de?\s+[\d,]+$/)?.[0] ?? a[0]; if (a) { if (!r.amount) r.amount = toNumber(a.slice(1).find(Boolean)); s = s.replace(a[0], " "); hit = true; }
    s = s.replace(/(?:(?:los|el|cada)\s+)?(?<!\d)(?:15|quince)\s*(?:y|e|&|and|,)\s*(?:el\s+)?(?:30|31|fin(?:es)?|[uú]ltimo(?:\s+d[ií]a)?|last)(?!\d)(?:\s+de(?:l)?\s+(?:cada\s+)?mes)?/iu, " "); const son = l.match(/(?<!\d)(\d{1,2})\s+(?:personas|participantes|integrantes|people|members|명)(?!\p{L})/iu); if (son && +son[1] > 2) r.son ??= +son[1];
    const fm = s.match(FINMES); if (fm && !FREQ.slice(0, 3).some(([, x]) => x.test(l))) { r.dia = 31; s = s.replace(fm[0], " "); hit = true; }
    const f = FREQ.find(([, x]) => x.test(l)); if (f) { r.freq ||= f[0]; s = s.replace(re(`(?:todos\\s+)?(?:${DIA.source})`), " ").replace(/(?:(?<!\p{L})(?:x|por|a la|al|cada|c?\/)\s*(?:semana|quincena|quince(?: d[ií]as)?|ocho d[ií]as|mes)(?!\p{L})|a week|per week|(?:twice\s+)?a month|per month)/iu, " ").replace(/(?:pago\s+)?(?:semanal(?:es)?|cada\s+(?:14|15)\s+d[ií]as|cada\s+(?:dos|2)\s+semanas|every\s+(?:14\s+days|(?:two|2)\s+weeks|other\s+week)|twice a month|(?:14일|2주)마다|quincenal(?:es)?|mensual(?:es)?|weekly|biweekly|monthly|매주|격주|보름마다|매달)/iu, " ").replace(re(`(?:todos\\s+)?(?:${DIA.source})`), " ").replace(/(?<!\p{L}|cuchubal\s+)(?:cada\s+)?(?:semana|quincena|mes)\s*$/iu, " "); hit = true; }
    const elDia = r.freq === "m" && r.dia === undefined && s.match(/(?:^|[\s,])(?:el|los|on\s+the)\s+(?:d[ií]as?\s+)?(\d{1,2})(?:st|nd|rd|th)?\s*[.,]?\s*$/iu); if (elDia && +elDia[1] >= 1 && +elDia[1] <= 31) { r.dia = +elDia[1]; s = s.replace(elDia[0], " "); }
    const k = s.match(/turno\s+(\d{1,2})\s+de\s+\d{1,2}|turn\s+(\d{1,2})\s+of\s+\d{1,2}|\d{1,2}번 중 (\d{1,2})번째|(?:turno|turn)\s+([1-9]\d?)[^\p{L}\d]*$/iu); if (k) { r.turn = (k[1] || k[2] || k[3] || k[4]) - 1; s = s.replace(k[0], " "); hit = true; }
    const e = !k && !takeDate(s) && s.match(EMPIEZA), ed = e && diaDe(e, now), em = !k && !ed && !takeDate(s) && s.match(EMPIEZAMES); if (em) { r.empieza = mon(em[1]); r.empezo = /empez[oó](?!\p{L})|empezamos|started|began/iu.test(em[0]); s = s.replace(em[0], " "); hit = true; } if (ed) { startDate = ed; if (e[2]) s = s.replace(e[0], " "); hit = true; }
    const d = !k && takeDate(s); if (d) { if (/empie|empez|inici|start|begin|desde|시작/iu.test(s) || !startDate) startDate = d; s = d.rest; hit = true; }
    const list = s.match(/(?:participantes|integrantes|somos|members|명단)\s*:?\s*(.+)/iu);
    if (list && /,|\sy\s/.test(list[1])) return list[1].split(/\s*,\s*|\s+[ye]\s+/u).forEach(x => addRow(x, l));
    const limpio = x => tidy(x.replace(/(?:ya\s+)?(?<!\p{L})vamos\s+(?:por|en|con)(?:\s+(?:el|la))?\s*$/iu, " ").replace(/(?:\s*,)+\s*(?=,|$)/g, "").replace(/^.{0,30}?(?<!\p{L})(?:les\s+(?:paso|dejo|mando|comparto)|aqu[ií]\s+(?:est[aá]|va|les\s+dejo)|(?:est[ae]|[eé]sta)\s+es)\s+(?:la\s+)?lista\s+(?:del?|para)\s+(?:el\s+)?/iu, "").replace(/[,.\s]+(?:empie[zc]|empe[zc]|inici)\p{L}*.*$/iu, " ").replace(/\d{1,2}\s+(?:personas|participantes|integrantes|n[uú]meros|turnos|cupos|people|members|명)(?!\p{L})|(?:cuota|aporte)s?(?:\s+de)?|cada (?:quien|uno)(?: pone)?|^\s*lista(?: del?)?(?=\s)|(?<!\p{L})(?:starts?|begins?|시작)(?!\p{L}).*$|(?<!\p{L})(?:부터|까지)(?!\p{L})|(?<!\p{L})(?:desde|a partir de|from|since|on)(?:\s+(?:el|del))?(?:\s+(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|\p{L}+day))?\s*$|\bde?\s*$/giu, " ")), trozos = partir(limpio(s)).filter(x => /\p{L}{2}/u.test(x) && !/^(?:el|los|on|the)\s+\d/iu.test(x)); let t = limpio(s.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, " ")); // lo que queda puede ser el nombre del cuchubal
    if (!useNum && t.split(",").length > 2) { if (trozos.length > 1) return trozos.forEach(x => addRow(x, l)); t = trozos[0] || ""; } // "familia, Q1,000 cada mes, el 15": solo hay un nombre, y es el del grupo
    if (hit && i && !useNum && r.rows.length && r.rows.at(-1).name && l.toLowerCase().startsWith(t.toLowerCase()) && (nombreSolo(t) || (r.rows.some(x => /^\p{Ll}/u.test(x.name)) && t.split(" ").length < 3 && nombreSolo(titulo(t)))) && !/^(?:pag[aou]|son|es|somos|monto|precio|valor|suma|pon[eg]|junt|dam|dan|aport|deposit|turno|ronda|dinero|quetzales|de|los|las|un|una|cada|todos|cuota|total|grupo|entre|familia|amig[oa]s|compañer[oa]s|vecin[oa]s|empez|empie|inici)/iu.test(t)) { addRow(t, l); r.dudas.push(clean(l)); return; } // "magda 200 al mes" al final: es una persona con la cuota al lado
    if (!r.name && (!k || k[4]) && (i === 0 || /cuch[uú]|tanda/iu.test(t)) && !/hola|buen[oa]s|buen d[ií]a|\?|qui[eé]n|empie|empez|somos|le toca|pagar/iu.test(t) && (t.length > 2 || /^[가-힣]{2}$/.test(t)) && t.length <= 60) r.name = t === t.toUpperCase() ? titulo(t) : t[0].toUpperCase() + t.slice(1); else if (!hit && (!r.rows.length || /\d|[✅✔]/u.test(l))) r.skipped.push(l);
  }
  function addRow(s, raw, num = 0, de = null) {
    const row = { name: "", phone: "", paid: false, late: 0, short: 0, part: 0, got: false, num }, note = /^(?:ojo|nota|pd|p\.d\.|note|참고)\s*[:,.]?\s*/iu.test(s); s = s.replace(/^(?:ojo|nota|pd|p\.d\.|note|참고)\s*[:,.]?\s*/iu, "");
    s = s.replace(/turno\s+del\s+(?=[^,()]*,\s*recibi)|\s+turn(?=,\s*received)/giu, "");
    s = s.replace(/(?<=recibi[oó])\s+el\s+\d{1,2}\s+(?:de\s+)?\p{L}+\.?(?:\s+(?:de\s+)?20\d\d)?|(?<=received)\s+on\s+\p{L}+\s+\d{1,2}(?:,\s*20\d\d)?|(?<=[,(])\s*(?:20\d\d년\s*)?\d{1,2}월\s*\d{1,2}일에(?=\s*받음)/giu, ""); // el día en que de verdad recibió no es la fecha del turno
    if (PORVER.test(s)) { row.dice = 1; s = s.replace(PORVER, " "); } const avisa = s.match(DICE); if (avisa && /\p{L}/u.test(s.slice(0, avisa.index))) { row.dice = 1; s = s.replace(avisa[0], " "); }
    const cruz = CROSS.test(s); if (/pago\s+pendiente/iu.test(s)) s = s.replace(/pago\s+pendiente(?!\p{L})/iu, " ");
    let m; while ((m = s.match(LATER))) { const n = m[2] ? -CUANTAS(m[2]) : toNumber(m[3] || ""); if (/falta|pend|pd?te|due|short|missing|안 낸|남/iu.test(m[1]) && !/pasad[ao]|anterior|last|(?:del|desde el|from)\s+\p{L}*\s*\d|de antes|\d\((?:20\d\d년\s*)?\d+월/iu.test(m[0])) row.short = n || -1; else row.late = (n > 0 && n < 10 && !/q/iu.test(m[0]) ? -n : n) || -1; if (!/(?<!\p{L})(?:del?|desde|antes|from|since)(?!\p{L})|지난|밀린|밀림/iu.test(m[0])) row.mismo = 1; s = s.replace(m[0], " "); }
    const pagoEl = s.match(re(`(?<!\\p{L})(?:ya\\s+)?(?:pag[oó]|puso|deposit[oó]|transfiri[oó]|paid)\\s+(?:el\\s+|on\\s+)?(?:\\d{1,2}\\s*(?:de\\s+|[-/]\\s*)?${MES}|${MES}\\s+\\d{1,2}(?!\\d)|\\d{1,2}/\\d{1,2}(?:/\\d{2,4})?|(?<=el\\s+)\\d{1,2}(?!\\d))`)); if (pagoEl) { row.paid = true; s = s.replace(pagoEl[0], " "); } // "pagó 15 dic": el día, no Q15
    s = s.replace(COMPARTE, " "); // "Brenda y su hermana, mitad y mitad": comparten el número; no es que hayan puesto la mitad
    if ((m = s.match(/(?:dio|puso|pag[oó]|abon[oó]|paid|gave)\s+(?:la\s+)?(?:mitad|half)|(?:mitad|half)(?=\s*$)|절반(?:만)?\s*냄?/iu))) { row.part = -.5; s = s.replace(m[0], " "); }
    if ((m = s.match(PART))) { const k = s.slice(m.index + m[0].length).match(/^\s*(?:cuotas?|turnos?|quincenas?|semanas?|mes(?:es)?|veces|pagos?|shares?|payments?)(?!\p{L})/iu); row.part = toNumber(m[1] || m[2]); if (k || (row.part < 7 && !/q/iu.test(m[0]) && !/냄/.test(m[0]))) row.cuantas = k ? 2 : 1; s = s.replace(m[0] + (k?.[0] || ""), " ").replace(TICK, " "); }
    s = s.replace(/(?:por recibir|still to receive|받을 돈)\s*(?:Q\.?\s*)?[\d,.]*|le toc[oó](?!\p{L})/giu, " ");
    if (!/re[cs]i[bv]i[oó]\s+\d/iu.test(s) && GOT.test(s)) { row.got = true; s = s.replace(GOT, " ").replace(/(?<!\p{L})(?:una parte|part)\s*(?=\)|(?:el|on)\s)/iu, ""); }
    if (cruz) s = s.replace(CROSS, " "); else if (TICK.test(s)) { row.paid = true; for (let k = 0; k < 4 && TICK.test(s); k++) s = s.replace(TICK, " "); }
    s = s.replace(/^.*\(\s*(?:sigue|now|이후)\s+([^)]+)\)/iu, "$1");
    if (YO.test(s) && /\p{L}/u.test(tidy(s.replace(YO, " ")))) { row.yo = true; s = s.replace(YO, " "); }
    const cola = s.match(COLA); if (cola && /\p{L}/u.test(s.slice(0, cola.index))) { row.cola = 1; if (!row.late && !row.short) r.dudas.push(clean(raw)); s = s.replace(cola[0], " "); } // "Brayan d la semana pasada": no se sabe si debe o si pagó, así que se pregunta
    if (AQUI.test(s) && !/debe|falta/iu.test(s)) row.aqui = 1;
    const mes = num && !MESFIN.test(s) && s.match(re(`^\\s*${MES}\\s*[-–:]\\s*(?=\\p{L})`)); if (mes) { s = s.slice(mes[0].length); (r.meses ??= []).push(mon(mes[1])); }
    const nota = s.match(NOTA); if (nota && /\p{L}{2}/u.test(s.slice(0, nota.index))) { if (!AQUI.test(nota[0])) r.dudas.push(clean(raw)); s = s.slice(0, nota.index); }
    const fin = (num || finMes > 1) && s.match(MESFIN); if (fin && /\p{L}{2}/u.test(s.slice(0, fin.index))) { (r.meses ??= []).push(mon(fin[1])); if (!r.rows.length) r.mes1 = 1; s = s.slice(0, fin.index); }
    const p = s.match(PHONE); if (p) { row.phone = p[0].replace(/\D/g, ""); s = s.replace(p[0], " "); }
    const a = s.match(AMOUNT); if (a) { r.amount ||= toNumber(a[1] || a[2]); row.suyo = toNumber(a[1] || a[2]); row.solido = clean(raw); s = s.replace(a[0], " "); }
    if (/\s(?:y|e)\s/i.test(s)) s = s.replace(/(?<=\p{L})\s+(?:1\/2|½)(?=\s|$)/gu, "");
    const d = takeDate(s); if (d) { row.date = d; s = d.rest.replace(/\(\s*(?:el|on)\s*\)/iu, " "); }
    s = s.replace(/\s(?:le toca\s+|recibe\s+|cobra\s+)?(?:est[ae]|el|para el)\s+(?:d[ií]a\s+)?\d{1,2}(?!\d)/iu, " "); if (row.dice) row.paid = false; // "le toca este 31" es un día, no Q31
    const solo = s.match(/^(.*\p{L}.*?)[\s,:=-]+(\d{2,5}(?:\.\d{1,2})?)[\s\p{Extended_Pictographic}\uFE0F]*$/u); if (solo && !row.part) { if (!(num && +solo[2] === num)) { row.solo = toNumber(solo[2]); row.solido = clean(raw); } s = solo[1]; } // "10. Ana Gómez 10" repite su número
    s = tidy(s.replace(/(?<!\p{L})(?:ya )?(?:recibe|recibi[oó]|le toca|receives|received|받을 차례)(?!\p{L})(?:\s+el)?|(?<!\p{L})el\s*$/giu, " "));
    if (!s && LATER.test(raw) && (NUM.test(raw) || row.date)) { s = "Pendiente"; row.late = row.short = 0; }
    const veces = s.match(/\s*\(?\s*(?:[x×]\s*([2-4])|([2-4]|dos|tres|two|three)\s+(?:n[uú]meros|turnos|partes|puestos|cupos|lugares|manos|cuotas|numbers|turns|shares|spots|parts|몫|구좌))\s*\)?$/iu); if (veces) s = s.replace(veces[0], "");
    const base = s.replace(/(?<!\d)\s*\(?\s*(?:2|bis|segundo(?: n[uú]mero)?|2do\.?(?: n[uú]mero)?|otro n[uú]mero|otra vez)\s*\)?$/iu, ""), twin = de || r.rows.find(x => x.name.toLowerCase() === base.toLowerCase()); if (twin) s = twin.name;
    if (de) { if (row.paid && !de.paid) { de.paid = true; r.marks++; } return void Object.assign(de, { late: row.late || de.late, short: row.short || de.short, part: row.part || de.part, dice: row.dice || de.dice, solo: row.solo || de.solo }); }
    if (twin && (row.late || row.short || row.part) && (note || !NUM.test(raw)) && !row.date && (note || !twin.paid || row.part || row.late > 0 || row.short > 0 || row.late < -1)) return void Object.assign(twin, { late: row.late || twin.late, short: row.short || twin.short, part: row.part || twin.part }); // una nota sobre alguien que ya está en la lista
    if (!/\p{L}/u.test(s) && num && row.phone) r.sinNombre = Math.max(r.sinNombre || 0, num);
    if (!/\p{L}/u.test(s)) return void (row.date && !startDate && (startDate = row.date));
    if (s.split(" ").length > 5) s = s.replace(/\s*\([^)]*\)/, ""); if (s.length > 40) s = s.replace(/\s*\(.*$/, ""); if (NUM.test(raw)) s = s.slice(0, 80).trim(); // con número, es una persona aunque el renglón sea largo
    if (!NUM.test(raw) && s.split(" ").filter(w => !/^(de|del|la|las|los|y)$/i.test(w)).length > 5 || s.length > 80) return void r.skipped.push(raw);
    if (row.paid && !row.part) r.marks++; if (row.part) row.paid = false; row.name = s; r.rows.push(row);
    if (veces) for (let k = (r.mismos.push(s.toLowerCase()), CUANTAS(veces[1] || veces[2])); k > 1; k--) r.rows.push({ ...row, late: 0, short: 0, part: 0, copia: 1 });
  }

  // "Nancy x2" y además Nancy en dos renglones: son dos números, no tres.
  r.rows = r.rows.filter(x => !x.copia || r.rows.filter(y => y.name.toLowerCase() === x.name.toLowerCase() && !y.copia).length < 2); r.marks = r.rows.filter(x => x.paid).length;
  // El número escrito manda sobre el orden de los renglones: en el chat la gente se agrega donde puede.
  const ns = r.rows.filter(x => !x.copia && !(r.sinNum && !x.num)).map(x => x.num); if (r.rows.length > 1 && ns.every(Boolean)) {
    const unicos = new Set(ns).size === ns.length; if (unicos && !r.sinNum && ns.some((n, i) => i && n < ns[i - 1])) { r.rows.sort((a, b) => a.num - b.num); r.orden = true; }
    if (unicos) for (let k = 1; k < Math.max(...ns) && r.huecos.length < 12; k++) if (!ns.includes(k)) r.huecos.push(k); if (unicos && r.sinNombre > Math.max(...ns)) r.huecos.push(r.sinNombre); // un teléfono sin nombre al final de la lista
    if (!unicos) r.repetido = ns.find((n, i) => ns.indexOf(n) !== i);
  }
  // Una cantidad suelta junto al nombre: si es igual en todos, es la cuota; si no, es lo que esa persona puso.
  const sol = r.rows.filter(x => x.solo); if (!r.amount && sol.length > 1 && sol.length === r.rows.length && sol.every(x => x.solo === sol[0].solo)) r.amount = sol[0].solo;
  else for (const x of sol) if (!r.amount || x.solo < r.amount) { x.part = x.solo; if (x.paid) { x.paid = false; r.marks--; } } else if (!x.paid && [1, 2, 3].some(k => x.solo === r.amount * k)) { x.paid = true; r.marks++; } else if (!x.paid) r.dudas.push(x.solido);
  for (const x of r.rows) if (x.suyo && r.amount && !x.copia && Math.abs(x.suyo - r.amount * r.rows.filter(y => y.name === x.name).length) > .01 && x.suyo !== r.amount && !r.dudas.includes(x.solido)) r.dudas.push(x.solido); // "Tito Q800" con cuota de Q400: no se sabe qué quiere decir
  // "puso 100 debe 100" con cuota de 200 es la misma cuota partida en dos, no una deuda aparte.
  for (const x of r.rows) if (x.mismo && x.part > 0 && x.late > 0 && (!r.amount || x.part + x.late <= r.amount + .01)) x.late = 0;
  // "pagó 2 cuotas" son dos cuotas; "pagó 2" con cuota de Q300, también.
  for (const x of r.rows) { if (x.cuantas && x.part > 0 && x.part < 30 && (x.cuantas > 1 || r.amount >= 20)) { if (r.amount) x.part *= r.amount; else { x.part = 0; x.paid = true; } } if (x.mismo && x.cola && (x.late < 0 || x.late <= r.amount)) delete x.mismo; delete x.cuantas; delete x.cola; }
  for (const x of r.rows) if (r.amount && x.part === r.amount && !x.paid) { x.part = 0; x.paid = true; } // puso la cuota completa
  if (r.turn === null && r.rows.filter(x => x.aqui).length === 1) r.turn = r.rows.findIndex(x => x.aqui);
  if (r.toca && r.turn === null) { const k = r.rows.findIndex(x => llano(x.name) === llano(r.toca) || llano(r.toca).startsWith(llano(x.name) + " ")); if (k >= 0) r.turn = k; }
  if (r.empieza !== undefined && !startDate && !dates.length && !r.rows.some(x => x.date)) { const y = now.getFullYear() + (r.empezo ? (r.empieza > now.getMonth() ? -1 : 0) : r.empieza < now.getMonth() && now.getMonth() - r.empieza >= Math.min(6, r.rows.length) ? 1 : 0); /* "inicia en noviembre", en diciembre: ya empezó */ r.start = isoDate(new Date(y, r.empieza + (r.freq === "m" ? 1 : 0), r.freq === "m" ? 0 : r.freq === "q" ? 15 : 7, 12)); if (r.dia) r.start = isoDate(new Date(y, r.empieza, r.dia, 12)); }
  if (r.meses?.length > 1) r.freq ||= "m"; if ((r.meses?.length === r.rows.length || (r.mes1 && r.meses.length > 1)) && r.rows.length > 1 && !r.rows.some(x => x.date)) { const y = now.getFullYear() + (r.meses[0] - now.getMonth() > 6 ? -1 : now.getMonth() - r.meses[0] > 6 ? 1 : 0); const fin = new Date(y, r.meses[0] + 1, 0, 12); if (r.dia) fin.setDate(Math.min(r.dia, fin.getDate())); r.start = isoDate(fin); }
  r.suelta = !conNum.some(Boolean) && !r.meses && r.turn === null && !r.rows.some(x => x.date || x.paid || x.got || x.late); // solo nombres: nadie ha dicho en qué orden reciben
  for (const x of r.rows) { delete x.num; delete x.solo; delete x.solido; delete x.suyo; delete x.aqui; if (!x.late || !x.mismo) delete x.mismo; delete x.copia; }
  // Los que ya traen fecha mandan sobre lo demás.
  const dated = r.rows.filter(x => x.date); if (dated.length > 1 && r.rows.slice(0, dated.length).every(x => x.date)) dates = dated.map(x => x.date); else if (r.rows[0]?.date) startDate = r.rows[0].date;
  if (!dates.length && !startDate && (r.freq === "s" || r.freq === "d")) { const m = text.match(DIA)?.[0].toLowerCase() || "", w = DIAS.findIndex((x, i) => x.some(y => re(B + y).test(m)) || m.includes("일월화수목금토"[i] + "요일")); if (w >= 0) r.start = isoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + (w - now.getDay() + 7) % 7 - (r.turn || 0) * (r.freq === "s" ? 7 : 14), 12)); } // el próximo sábado es el del turno que va, no el del primero
  const seq = years(dates.length ? dates : startDate ? [startDate] : [], now);
  if (dates.length > 1) {
    const order = seq.map((d, i) => [d, i]).sort((a, b) => a[0] - b[0]); if (order.some(([, i], k) => i !== k) && new Set(seq.map(Number)).size === seq.length) r.rows = [...order.map(([, i]) => r.rows[i]), ...r.rows.slice(seq.length)];
    const gap = daysBetween(order[0][0], order.at(-1)[0]) / (seq.length - 1); if (!r.freq) r.infer = 1; r.freq ||= gap < 10 ? "s" : gap < 22 ? "q" : "m";
  }
  if (seq.length) r.start = isoDate(new Date(Math.min(...seq)));
  // "Quincenal" desde el 8 es cada 14 días: la quincena solo cae el 15 y el último día.
  if (r.freq === "q" && seq.length) { const d = new Date(Math.min(...seq)), n = d.getDate(); if (n !== 15 && n < 29 && n !== new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()) r.freq = "d"; }
  const con = r.rows.filter(x => x.date); if (con.length) years(con.map(x => x.date), now).forEach((d, i) => { if (!con.slice(0, i).some(y => y.name === con[i].name && y.fecha === isoDate(d))) con[i].fecha = isoDate(d); });
  for (const x of r.rows) delete x.date;
  delete r.mes1; delete r.sinNombre; return r;
}
const startsWithDate = l => { const d = takeDate(l); return !!d && d.i < 2 && !/\p{L}/u.test(l.slice(0, l.indexOf(String(d.d))).replace(/[^\p{L}]/gu, "")) && NUM.exec(l) && +NUM.exec(l)[1] === d.d && !/^\s*\d{1,2}\s*[.)]\s*\p{L}{4,}\s+\p{L}/u.test(l); };
/** Pone año a las fechas que no lo traen: el que deja a hoy dentro de la ronda o, si no, el más cercano. */
function years(ds, now) {
  const c = ds.findIndex(d => d.y); if (c >= 0) { // si una fecha trae el año, las demás se cuentan desde esa
    const out = []; for (const paso of [1, -1]) for (let i = c, y = ds[c].y, m = ds[c].m; ds[i]; i += paso) { if (ds[i].y) y = ds[i].y; else if (ds[i].m < m - 6) y++; else if (ds[i].m > m + 6) y--; m = ds[i].m; out[i] = new Date(y, m, ds[i].d, 12); }
    return out;
  }
  const make = y0 => { let y = y0, prev = null; return ds.map(d => { if (prev !== null && d.m < prev - 6) y++; else if (prev !== null && d.m > prev + 6) y--; prev = d.m; return new Date(y, d.m, d.d, 12); }); };
  const far = s => { const a = Math.min(...s), b = Math.max(...s); return now >= a && now <= b ? 0 : Math.min(Math.abs(now - a), Math.abs(now - b)); };
  return ds.length ? [0, -1, 1].map(k => make(now.getFullYear() + k)).sort((a, b) => far(a) - far(b))[0] : [];
}
/** El turno que va hoy según las fechas: el primero que todavía no pasa. */
export function turnToday(g, n, now = new Date()) { let k = 0; while (k < n - 1 && daysBetween(turnDate(g, k), now) > 0) k++; return k; }
