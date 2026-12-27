// Entiende una línea como «Karla jueves 3 gel», escrita o dictada con el teclado, en español, inglés o coreano.
// Si sobra algo que no se entiende, no adivina: devuelve { duda: true } y el día se escoge en la pantalla.
import { T } from './textos.js';
import { normal, mas, entre, diaSem, jornada, equipo, plata } from './core.js';

const SEMANA = [/^(domingo|dom|sunday|sun|일요일)$/, /^(lunes|lun|monday|mon|월요일)$/, /^(martes|tuesday|tues?|화요일)$/, /^(miercoles|mierc?|mie|wednesday|wed|수요일)$/, /^(jueves|juev?|thursday|thurs?|thu|목요일)$/, /^(viernes|vier?|friday|fri|금요일)$/, /^(sabado|sab|saturday|sat|토요일)$/];
const MESES = ['enero|ene|january|jan', 'febrero|february|feb', 'marzo|march|mar', 'abril|abr|april|apr', 'mayo|may', 'junio|june|jun', 'julio|july|jul', 'agosto|ago|august|aug', 'septiembre|setiembre|september|sept?|set', 'octubre|october|oct', 'noviembre|november|nov', 'diciembre|dic|december|dec'];
const MES = MESES.join('|'), numMes = w => MESES.findIndex(m => new RegExp(`^(${m})$`).test(w)) + 1;
const LUEGO = [[/\b(pasado manana|day after tomorrow)\b|모레/, 2], [/\b(manana|tomorrow)\b|내일/, 1], [/\b(hoy|today)\b|오늘/, 0]];
const NUM = { una: 1, one: 1, dos: 2, two: 2, tres: 3, three: 3, cuatro: 4, four: 4, cinco: 5, five: 5, seis: 6, six: 6, siete: 7, seven: 7, ocho: 8, eight: 8, nueve: 9, nine: 9, diez: 10, ten: 10, once: 11, eleven: 11, doce: 12, twelve: 12 };
const N = `(\\d{1,2}|${Object.keys(NUM).join('|')})`, MED = '(am|pm|a\\. ?m\\.?|p\\. ?m\\.?|(?:de|en|por) la (?:manana|tarde|noche)|in the (?:morning|afternoon|evening))';
const FALTAN = [new RegExp(`(?:\\ba las? )?\\b${N} menos (cuarto|\\d{1,2})(?: ${MED})?(?![a-z\\d])`), new RegExp(`\\b(?:a )?(cuarto|\\d{1,2}) para las? ${N}(?: ${MED})?(?![a-z\\d])`)];
const HORAS = [new RegExp(`(?:\\ba las?|\\bat|@) ?${N}(?:[:.](\\d{2})| y (media|cuarto))?(?: ?${MED})?(?![a-z\\d/])`), new RegExp(`\\b${N}[:.](\\d{2})()(?: ?${MED})?(?![a-z\\d])`), new RegExp(`\\b${N}(?: y (media|cuarto))? ?${MED}(?![a-z\\d])`), new RegExp(`\\b${N} y (media|cuarto)(?![a-z\\d])`)];
const COREANA = /(오전|오후|아침|낮|저녁|밤)? ?(\d{1,2})시(?!간)(?: ?(반)| ?(\d{1,2})분)?(에)?/;
const SOBRA = /^(&|\+|n|un|una|d|su|w|viene|vienen|tambien|also|just|got|has|금액|지정|and|e|후|및|고객님|손님|este|esta|this|이번|이번주|para|con|cita|unas|nails|de|del|el|la|a|y|por|for|with|on|book|the|tel|cel|telefono|celular|numero|예약|님|에)$/, NOSE = /\b(ayer|antier|anteayer|yesterday|proximo|proxima|siguiente|que viene|que entra|next|menos|horas?|hours?|cada|every|semanas?|weeks?)\b|어제|다음|지난/;

/** Sin comas, sin el punto de «jue.» y sin la partícula coreana pegada al día. */
const limpia = t => normal(t).replace(/내일 ?모레/g, '모레').replace(/[,;](?!\d)/g, ' ').replace(/(^| )(\p{L}{3,6})\.(?= |$)/gu, (m, a, w) => SEMANA.some(r => r.test(w)) ? a + w : m).replace(/(요일|오늘|내일|모레)(에는|에|날)(?= |$)/g, '$1').replace(/\s+/g, ' ').trim();
/** «acrílicas» y «acrílico» son lo mismo; «pedicura» y «pedicure», también. */
const raiz = w => w.replace(/[aeo]?s?$/, '');

/** Con el día sabido, la hora que cae dentro del horario; si no hay forma de saber, de 7 de la mañana a 6 de la tarde. */
function acomoda(s, d, h, m, med) {
  if (h > 12 || h === 0) return h * 60 + m;
  if (med) return (h % 12 + (/^(p|오후|낮|저녁|밤)|tarde|noche|afternoon|evening/.test(med) ? 12 : 0)) * 60 + m;
  const a = (h % 12) * 60 + m, j = jornada(s, d) || s.cfg.horas.find(q => q), lejos = q => q < j[0] ? j[0] - q : Math.max(0, q - j[1]); if (j) { for (const q of [a, a + 720]) if (q >= j[0] && q < j[1]) return q; return lejos(a) <= lejos(a + 720) ? a : a + 720; }
  return h < 7 || h === 12 ? a + 720 : a;
}

const HANGUL = { 한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열한: 11, 열두: 12, 열: 10 };
/** Las muchas formas de escribir la hora a la carrera, llevadas a una: 3y30, 3:30p, 15h, 12 m, mediodía, 세시. */
const CIEN = { cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500, seiscientos: 600, cincuenta: 50 }, DIEZ = { ...NUM, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30 };
const alina = t => t.replace(/(20\d\d)년 ?(\d{1,2})월 ?(\d{1,2})일(?:에)?/g, '$1-$2-$3').replace(/(20\d\d)년 ?/g, '').replace(/(?<!\p{L})(?:m[ñn]{2}a?|mñna?)(?!\p{L})/giu, 'mañana').replace(/ (?:x|por) ?(?=\d{2,5}(?:[.,]\d+)?\s*$)/i, ' Q').replace(/\balas (?=\d)/gi, 'a las ').replace(/\bd (la|el|las) (?=mañana|tarde|noche)/gi, 'de $1 ').replace(/\bcn (?=\p{L})/giu, 'con ').replace(/(^|\s)낼(?=\s)/g, '$1내일').replace(/(\d+)만 ?(\d)천 ?원?/g, (m, a, b) => `Q${+a * 10000 + b * 1000}`).replace(/\b12 del? mediod[ií]a/gi, '12:00 pm').replace(/((?:^|\s)(?:sun|mon|tues?|wed|thurs?|thu|fri|sat|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|lun|mar|mi[eé]|jue|vie|s[aá]b)[a-z]*\.?) (\d{1,2})(00|15|30|45)(?= \p{L})/giu, '$1 $2:$3').replace(/ the (\d{1,2})(?:st|nd|rd|th)(?= )/gi, ' $1')
  .replace(/(?<!\p{L})((?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)) (\p{L}{3,12})(?= de \p{L}| a las|\s*$)/giu, (m, a, b) => DIEZ[normal(b)] ? `${a} ${DIEZ[normal(b)]}` : m).replace(/(?<!\p{L})(?:su |mi )?(?:cel(?:ular)?|whats(?:app)?|wsp|text|call)\.?:? ?(?=\+?[(\d][\d -]{6})/giu, '').replace(/([일월화수목금토])욜/g, '$1요일').replace(/\b(?:tmrw|tmr|tomorow)\b/gi, 'tomorrow').replace(/(\d) ?ish\b/gi, '$1').replace(/\((\d{3})\) ?(?=\d{3})/g, '$1-').replace(/(\d+)만(?: ?원)?(?=\s|$)/g, (m, n) => `Q${n}0000`).replace(/(\d)([ap])(?=\s*[-–]\s*\d)/gi, '$1$2m').replace(/([-–]\s*\d{1,2}(?::\d\d)?)([ap])(?=\s)/gi, '$1$2m').replace(/\btel(?:[eé]fono)?\.?:? ?(?=[+\d])/gi, '').replace(/\b(\d{1,2})[/-](?=(?:ene|feb|mar|abr|may|jun|jul|ago|sep|set|oct|nov|dic|jan|apr|aug|dec)[a-z]*\b)/gi, '$1 ').replace(/\bthe (?=\d)/gi, '').replace(/담주/g, '다음 주').replace(/(\d{4})\. ?(\d{1,2})\. ?(\d{1,2})\.?(?=\s|$)/g, '$1-$2-$3').replace(/(\d) ?케찰/g, '$1원').replace(/(^|\s)(\d{2,5}) ?q(?=\s|$)/gi, '$1Q$2').replace(/\b(?:como|tipo|around|about) (?=a? ?(?:las? |at )?\d)/gi, '').replace(/(^|\s)(?:at )?noon\b/gi, '$1 12:00 pm').replace(/(^|\s)(\d{1,2})([0-5]\d) ?([ap])m?(?=\s|$)/gi, '$1$2:$3 $4m').replace(/\b(quarter|20|25) to (\d{1,2})(?![:\d])/gi, (m, a, h) => `${(+h + 10) % 12 + 1}:${a.toLowerCase() === 'quarter' ? 45 : 60 - a}`).replace(/[\p{Extended_Pictographic}\u200d\ufe0f\u{1f3fb}-\u{1f3ff}]/gu, ' ').replace(/\+(\d{1,3}) (?=\d)/g, '+$1').replace(/(열한|열두|다섯|여섯|일곱|여덟|아홉|한|두|세|네|열) ?시(?=$|[\s에반,.])/g, (m, w) => HANGUL[w] + '시')
  .replace(/(^|\s)(?:al? )?medio ?d[ií]a(?=$|[\s,.])/gi, '$1a las 12:00 pm').replace(/(^|\s)12 ?(?:md?|m\.d\.)(?=$|[\s,.])/gi, '$112:00 pm').replace(/(^|\s)(\d{1,2}) ?(?:½|1\/2)(?=\s|$)/g, '$1$2:30')
  .replace(/(^|\s)(\d{1,2}(?:[:.]\d{2})?) (tarde|noche)(?=\s|$)/gi, '$1$2 de la $3').replace(/(\d{1,2}:\d{2}) ?hrs?\b\.?/gi, '$1').replace(/\bq\. ?(?=\d)/gi, 'Q').replace(/(\d[\d.,]*) ?(?:quetzal(?:es)?|lempiras?|c[oó]rdobas?|pesos?|colones|d[oó]lares|dollars|bucks|원)(?=\s|$)/gi, 'Q$1').replace(/(\d+)만 ?원/g, (m, n) => `Q${n}0000`).replace(/(^|\s)(\d{1,2}) ?y ?(15|30|45)(?=$|[\s,.])/gi, '$1$2:$3').replace(/(^|\s)(\d{1,2})(?:[:.](\d{2}))? ?([ap])(?=$|[\s,])(?! (?:las?|partir) )/gi, (m, s, h, i, q) => q.toLowerCase() === 'a' && !/\da$/i.test(m) ? m : `${s}${h}:${i || '00'} ${q}m`)
  .replace(/(^|\s)(\d{1,2})h(\d{2})(?=$|[\s,.])/gi, '$1$2:$3').replace(/(^|\s)(\d{1,2}) ?(?:h|hrs?|horas)(?=$|[\s,.])/gi, (m, s, h) => +h > 6 && +h < 24 ? `${s}${h}:00` : m).replace(/\bmani ?[/+&-]? ?pedi/gi, 'mani y pedi').replace(/\s+/g, ' ').trim();
/** «El lunes que viene», «Tuesday next week», «다음 주 화요일»: con la semana dicha no hay duda. «El próximo viernes» solo se acepta si no puede ser también el de esta semana. */
function proxima(q, t) {
  const sem = /다음 ?주|\b(?:de )?(?:la )?(?:proxima semana|otra semana|semana que (?:viene|entra))\b|\bnext week\b/, w = q.split(' ').map(z => SEMANA.findIndex(r => r.test(z))).find(z => z >= 0); if (w === undefined) return [q, null];
  const lun = mas(t.d, -((diaSem(t.d) + 6) % 7)); if (sem.test(q)) return [q.replace(sem, ' '), mas(lun, 7 + (w + 6) % 7)];
  const ot = /\b(?:el )?otro (?=(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b)/; if (ot.test(q)) { return [q.replace(ot, ' '), mas(t.d, (w - diaSem(t.d) + 7) % 7 + 7)]; } // «el martes» es el que viene; «el otro martes», el siguiente
  const pr = /\b(?:proximo|proxima|next)\b|\bque (?:viene|entra)\b/; if (pr.test(q)) { const n = (w - diaSem(t.d) + 7) % 7; if (!n || mas(t.d, n) > mas(lun, 6)) return [q.replace(pr, ' '), mas(t.d, n || 7)]; } return [q, null];
}
/** { n, d, h, srv, tel, q, dur, eq, con }, { duda } si hay algo de fecha u hora que no se entiende, o null si es solo un nombre. `d` es el día que se está viendo. */
export function lee(s, texto, d, t) {
  // «Clienta 2 martes 10»: el número pegado a «clienta» es parte del nombre, si después viene otro número
  const k = /^\s*(clienta?|client|customer|guest|se[ñn]or[a]?|muchach[ao]|손님|고객) ?(\d{1,3})(?=\s.*(?:\d|mediod|noon|정오))/iu.exec(texto); if (k) { const z = 'zq' + [...k[2]].map(c => 'abcdefghij'[c]).join(''), v = lee1(s, `${k[1]}${z}${texto.slice(k[0].length)}`, d, t); if (v?.n) v.n = v.n.replace(new RegExp(z, 'i'), ' ' + k[2]); return v; }
  return lee1(s, texto, d, t);
}
const C1 = (a, b) => normal(b).includes(normal(a || ''));
/** «José Domingo Choc Tiul» es un nombre: Domingo entre nombres con mayúscula, sin ser servicio lo que sigue. */
const nombraDomingo = (s, texto) => texto.replace(/^((?:do[nñ]a? |se[ñn]or?a? )?\p{Lu}\p{L}+ )Domingo (?=(\p{Lu}\p{L}+))/iu, (m, a, w) => /^\p{Lu}/u.test(w) && / Domingo /.test(m) && !esSrv1(s, w) && !/^(en|a|por|de|del|al|las?|el|tarde|ma[ñn]ana|noche|temprano|con|para|pr[oó]ximo|que|y|color|gel|u[ñn]as|pesta[ñn]as|cejas|barba|full|retiro|decoraci[oó]n|dise[ñn]o)$/i.test(w) ? `${a}Domingo_` : m);
const esSrv1 = (s, w) => s.srv.some(v => !v.off && (normal(v.n).split(' ').includes(normal(w)) || IGUAL[v.k] && new RegExp(`^(?:${IGUAL[v.k]})$`, 'iu').test(normal(w))));
function lee1(s, texto, d, t) { const r = lee2(s, nombraDomingo(s, texto), d, t); if (r?.n) r.n = r.n.replace('_', ' '); return r; }
function lee2(s, texto, d, t) { texto = alina(texto); const r = analiza(s, texto, d, t); if (r && !r.duda && !r.srv.length && !/uñas|nails/i.test(`${r.nota || ''} ${r.n}`)) { const k = /(?<!\p{L})(uñas|nails)(?!\p{L})(?:\s+(y|and)(?=\s))?/iu.exec(texto); if (k) r.nota = k[1][0].toUpperCase() + k[1].slice(1).toLowerCase() + (r.nota ? k[2] ? ` ${k[2]} ${r.nota.replace(/^\p{L}/u, z => z.toLowerCase())}` : `. ${r.nota}` : ''); } const g = r && !r.duda && !r.srv.length && /^(\S.*?)\s+((?:pesta[ñn]as|u[ñn]as|lashes|nails|속눈썹|네일)(?:\s.*)?)$/iu.exec(r.n); if (g) { r.n = g[1]; r.nota = [g[2].replace(/^\p{L}/u, c => c.toUpperCase()), r.nota === g[2] || C1(r.nota, g[2]) ? '' : r.nota].filter(Boolean).join('. '); } if (r?.n) r.n = r.n.replace(/\s+(?:y|and|con|with|e)$/i, ''); return r?.duda ? { duda: true, n: comienzo(texto), sobra: r.sobra || '' } : r; }
/** Aunque el día no se entienda, el nombre es lo que va antes de la primera fecha u hora. */
function comienzo(texto) {
  const l = texto.trim().split(/\s+/), f = l.findIndex(w => /\d/.test(w) || SEMANA.some(r => r.test(normal(w).replace(/[.,]/g, ''))) || NOSE.test(normal(w)) || LUEGO.some(([r]) => r.test(limpia(w))) || SEMANA.some(r => r.test(limpia(w)))), n = f < 0 ? l : l.slice(0, f);
  while (n.length && SOBRA.test(normal(n[0]))) n.shift(); while (n.length && SOBRA.test(normal(n.at(-1)))) n.pop(); return n.join(' ').replace(/[.,]+$/, '');
}
/** Esas mismas palabras como venían escritas, con sus tildes. */
function trozoDe(texto, q) { const o = texto.trim().split(/\s+/), n = q.split(' ').length; for (let z = 0; z + n <= o.length; z++) { const w = o.slice(z, z + n).join(' '); if (normal(w).replace(/[.,;]/g, '') === q.replace(/[.,;]/g, '')) return w.replace(/[.,;]+$/, ''); } return q; }
function analiza(s, texto, d, t) {
  const [q0, sem] = proxima(limpia(texto), t); let q = ' ' + q0.replace(/\s+/g, ' ').trim() + ' ', h = null, m = 0, med = '', dia = null, dicho = false, tel = '', precio = 0, cero = false, dur = 0, eq = '';
  const quita = r => { const k = r.exec(q); if (k) q = q.slice(0, k.index) + ' · ' + q.slice(k.index + k[0].length); return k; };
  const num = v => NUM[v] || +v, min = v => v === 'media' ? 30 : v === 'cuarto' ? 15 : +v || 0, duda = { duda: true }; let con2 = false;
  const fecha = (dd, mm) => { const a = +t.d.slice(0, 4); for (const y of [a, a + 1]) { const f = `${y}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`; if (Number.isNaN(Date.parse(f)) || new Date(f + 'T00:00:00Z').getUTCDate() !== +dd) continue; if (f >= t.d) return entre(t.d, f) > 330 ? null : f; } return null; };
  const delMes = n => { for (let z = 0; z < 62; z++) if (+mas(t.d, z).slice(8) === n) return mas(t.d, z); return null; };
  let k = quita(/(?<= )(?:(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})|(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2}))(?= )/) || quita(new RegExp(`(?<= )(\\d{1,2}) (?:de )?(${MES}),? (?:del? )?(20\\d\\d)(?= )`)) || quita(new RegExp(`(?<= )(${MES}) (\\d{1,2})(?:st|nd|rd|th)?,? (20\\d\\d)(?= )`));
  if (k) {
    const eu = s.cfg.lang === 'en' || s.cfg.lang === 'ko'; let [y, mm, dd] = k.length > 4 ? k[1] ? [k[1], k[2], k[3]] : eu ? [k[6], k[4], k[5]] : [k[6], k[5], k[4]] : /^\d/.test(k[1]) ? [k[3], numMes(k[2]), k[1]] : [k[3], numMes(k[1]), k[2]]; if (+mm > 12) [mm, dd] = [dd, mm];
    dia = `${+y < 100 ? 2000 + +y : y}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`; if (Number.isNaN(Date.parse(dia)) || +mas(dia, 0).slice(8) !== +dd || Math.abs(entre(t.d, dia)) > 400) return duda; con2 = true; // con el año escrito, un día pasado no es adivinanza
  }
  k = quita(/(?<![\d.,]|[q$₡₩] ?)(?:\+\d{1,3} ?)?\(?\d{3}\)?[ -]\d{3,4}[ -]\d{4}(?= )/) || quita(/(?<![\d.,]|[q$₡₩] ?)\+?\d[\d-]*(?: \d{4})?(?= )(?<=\d[\d -]{6,})/); if (k) tel = k[0].replace(/\D/g, '');
  if ((k = quita(/(?<= )(?:c\$|q|\$|₩|₡) ?(\d[\d.,]*)(?= )/))) { precio = plata(k[1]); cero = !precio; }
  for (const p of equipo(s)) if (!eq && quita(new RegExp(` (?:con|with) ${normal(p.n).replace(/[^\p{L}\p{N} ]/gu, '.')}(?= )`, 'u'))) eq = p.id;
  // Fechas con mes: «28 de diciembre», «December 28», «12월 28일», «28/12»
  if (dia) { /* ya venía con año */ } else if ((k = quita(/(\d{1,2})월 ?(\d{1,2})일/))) { dia = fecha(+k[2], +k[1]); if (!dia) return duda; } else if ((k = quita(new RegExp(`(?:\\b(?:el|dia) )?\\b(\\d{1,2})(?:st|nd|rd|th)? (?:de |of )?(${MES})\\b`)))) { dia = fecha(+k[1], numMes(k[2])); if (!dia) return duda; } else if ((k = quita(new RegExp(`(?:\\bon )?\\b(${MES}) (\\d{1,2})(?:st|nd|rd|th)?\\b(?![:.]\\d| ?[ap]m)`)))) { dia = fecha(+k[2], numMes(k[1])); if (!dia) return duda; } else if ((k = quita(/(?<= )(\d{1,2})\/(\d{1,2})(?= )/))) { dia = s.cfg.lang === 'en' || s.cfg.lang === 'ko' ? fecha(+k[2], +k[1]) : fecha(+k[1], +k[2]); if (!dia) return duda; }
  if ((k = quita(FALTAN[0]))) { h = num(k[1]); m = -min(k[2]); med = k[3] || ''; } else if ((k = quita(FALTAN[1]))) { h = num(k[2]); m = -min(k[1]); med = k[3] || ''; } else if ((k = quita(COREANA))) { h = +k[2]; m = k[3] ? 30 : +k[4] || 0; med = k[1] || ''; } else if ((k = quita(HORAS[0]))) { h = num(k[1]); m = min(k[2] || k[3]); med = k[4] || ''; } else if ((k = quita(HORAS[1]))) { h = num(k[1]); m = min(k[2]); med = k[4] || ''; } else if ((k = quita(HORAS[2]))) { h = num(k[1]); m = min(k[2]); med = k[3]; } else if ((k = quita(HORAS[3]))) { h = num(k[1]); m = min(k[2]); }
  if ((k = quita(/(?<= )(\d{1,2})(?:[.,](5))? ?(?:horas?|hours?|hrs?|시간)( y media)?(?= )/))) dur = +k[1] * 60 + (k[2] || k[3] ? 30 : 0); if ((k = quita(/(?<= )(\d{1,3}) ?(?:min|minutos|minutes|mins|분)(?= )/))) dur += +k[1];
  if (h !== null) dicho = true;
  for (const [r, n] of LUEGO) if (dia === null && quita(r)) dia = mas(t.d, n);
  let p = q.split(' ').filter(Boolean); const nums = p.filter(w => /^\d{1,2}$/.test(w)).length, i = p.findLastIndex(w => SEMANA.some(r => r.test(w))); let exacto = dia !== null;
  if (i >= 0) {
    const w = SEMANA.findIndex(r => r.test(p[i])); if (dia) { if (diaSem(dia) === w) p[i] = '·'; else if (i) return duda; } else {
      dia = sem || mas(t.d, (w - diaSem(t.d) + 7) % 7 || (jornada(s, t.d) ? 0 : 7)); if (sem) exacto = true; p[i] = '·';
      if (/^\d{1,2}$/.test(p[i + 1]) && (h !== null || nums > 1)) { const e = delMes(+p[i + 1]); if (!e || diaSem(e) !== w) return duda; dia = e; exacto = true; p[i + 1] = '·'; }
    }
  } else if (!dia) { const e = p.findIndex((w, z) => /^(el|dia|on)$/.test(w) && /^\d{1,2}$/.test(p[z + 1])), z = p.findIndex(w => /^\d{1,2}일$/.test(w)); if (e >= 0) { dia = delMes(+p[e + 1]); p[e] = p[e + 1] = '·'; if (!dia) return duda; exacto = true; } else if (z >= 0) { dia = delMes(parseInt(p[z], 10)); p[z] = '·'; if (!dia) return duda; exacto = true; } }
  // Un número suelto es la hora solo si también se dijo el día: «Karla 2» puede ser un nombre
  if (h === null && dia) { const z = p.findIndex((w, y) => y && /^\d{1,2}$/.test(w) && +w < 24 && +w > 0); if (z > 0) { h = +p[z]; p[z] = '·'; } }
  if (!dia && !dicho) return NOSE.test(q) && /\d/.test(q) ? duda : null;
  if (h !== null && (h > 23 || m > 59 || m < -59) || NOSE.test(' ' + p.join(' ') + ' ')) return duda;
  // Servicios: el nombre completo en cualquier lugar, o su comienzo si no es la primera palabra
  const srv = []; let r = ' ' + p.join(' ') + ' ';
  for (const v of s.srv.filter(v => !v.off).sort((a, b) => b.n.length - a.n.length)) { for (const n of new Set([v.n, ...(v.k ? Object.values(T).map(z => z.srv[v.k]).filter(Boolean) : [])].map(normal))) { const en = r.indexOf(' ' + n + ' '); if (en >= 0 && !srv.includes(v.id)) { srv.push(v.id); r = r.slice(0, en) + ' · ' + r.slice(en + n.length + 1); } } }
  p = r.split(' ').filter(Boolean); p.forEach((w, z) => { if (!z || w.length < (/[가-힣]/.test(w) ? 1 : 3) || srv.length && !/^(·|y|and|e|\+|con|with|랑|하고)$/.test(p[z - 1])) return; const l = s.srv.filter(v => !v.off && !srv.includes(v.id)), v = l.find(v => normal(v.n).startsWith(w)) || w.length > 3 && !/^(pestanas?|unas?|cabello|pelo|nails?|lashes|hair)$/.test(w) && l.find(v => normal(v.n).split(' ').some(k => k.startsWith(w) || k.length > 2 && w.startsWith(k) && /^(s|es|ish|era|ado|ada|한|네일|하고)$/.test(w.slice(k.length)))) || w.length > 4 && l.find(v => !/^cort[aoe]s$/.test(w) && raiz(normal(v.n)) === raiz(w)); if (v) { if (srv.length) p[z - 1] = '·'; srv.push(v.id); p[z] = '·'; } });
  // Lo que queda junto es el nombre, tal como se escribió. Si quedan dos pedazos, algo no se entendió
  const tramos = p.join(' ').split('·').map(z => { const w = z.trim().split(' ').filter(Boolean); while (w.length && SOBRA.test(w[0])) w.shift(); while (w.length && SOBRA.test(w.at(-1))) w.pop(); return w.join(' ').replace(/^[.,:;–-]+|[.,:;–-]+$/g, '').trim(); }).filter(Boolean); let nn = tramos[0] || '';
  if (!eq && s.cfg.lang === 'ko') for (const p of equipo(s)) { const w = tramos.flatMap(q => q.split(' ')), y = w.findIndex(q => q.replace(/(한테|에게|쌤|선생님|언니|실장님?|원장님?)$/, '') === normal(p.n)); if (y >= 0 && w.length > 1) { eq = p.id; const k = tramos.findIndex(q => q.split(' ').includes(w[y])); tramos[k] = tramos[k].split(' ').filter(q => q !== w[y]).join(' '); if (!tramos[k]) tramos.splice(k, 1); break; } }
  nn = tramos[0] || '';
  if (tramos.length > 1 && !eq) { const z = tramos.findIndex((q, i) => i && equipo(s).some(e => normal(e.n) === q)); if (z > 0) { eq = equipo(s).find(e => normal(e.n) === tramos[z]).id; tramos.splice(z, 1); } }
  // Con nombre, día y hora claros, lo que no se conoce («color vino», «short coffin») se guarda como nota, a la vista. Si trae números o días, no se adivina
  let extra = ''; if (tramos.length > 1 && h !== null && nn.split(' ').length < 6 && !tramos.slice(1).some(q => /\d/.test(q) || q.split(' ').length > 8 || q.split(' ').some(w => queDia(w) >= 0 || LUEGO.some(([r]) => r.test(w))) || CANCELA.test(q))) extra = tramos.splice(1).map(q => q.replace(/^[+&/·\s-]+/, '')).filter(q => /\p{L}{2}/u.test(q)).map(q => trozoDe(texto, q)).join('. ');
  if (tramos.length > 1 || /\d/.test(nn)) return { duda: true, sobra: tramos.length > 1 ? tramos.slice(1).join(' ') : '' };
  if (nn.split(' ').slice(1).some(w => SEMANA.some(r => r.test(w.replace(/[^\p{L}]/gu, ''))) || LUEGO.some(([r]) => r.test(w)))) return duda;
  if (h === 12 && /noche|저녁|밤/.test(med)) return duda; // ¿la de ese día o la del siguiente?
  const orig = texto.trim().split(/\s+/), larg = nn.split(' ').length; let n = nn; for (let z = 0; z + larg <= orig.length; z++) { const w = orig.slice(z, z + larg).join(' '); if (normal(w).replace(/[.,]/g, '') === nn.replace(/[.,]/g, '')) { n = w; break; } }
  n = n.replace(/[.,]+$/, '').replace(/^\p{Ll}/u, c => c.toUpperCase());
  let D = dia || d, H = h === null ? null : m < 0 ? acomoda(s, D, h, 0, med) + m : acomoda(s, D, h, m, med);
  if (exacto && H !== null && D === t.d && H < t.h - 5 && !med && h <= 12 && H < 720 && H + 720 >= t.h - 5) return duda; // «hoy a las 8» a media mañana: ¿ya pasó, o es en la noche?
  if (H !== null && D === t.d && H < t.h - 5 && !exacto) { D = dia ? mas(D, 7) : mas(t.d, 1); }
  return D < t.d && !con2 ? duda : { n, d: D, h: H, srv, tel, q: precio, ...(cero && { cero: 1 }), dur, eq, con: !!dia, ...(extra && { nota: extra.replace(/^\p{Ll}/u, c => c.toUpperCase()) }) };
}

/* ---- Varias citas pegadas de un cuaderno o de WhatsApp ---- */
const VIENE = /^\s*\[?(\d{1,4})[/.-](\d{1,2})[/.-](\d{2,4}),?\s+\d{1,2}:\d{2}[^\]:-]{0,3}(?::\d{2})?[^\]:-]{0,8}(?:\]|\s-)\s*([^:]{1,40}):\s*/, VIENE2 = /^\s*\[((?:오전|오후)? ?\d{1,2}:\d{2}[^,\]]{0,12}),\s*(\d{1,4})(?:[/-]|\. ?)(\d{1,2})(?:[/-]|\. ?)(\d{2,4})\.?\]\s*/, VINETA = /^\s*(?:[-–•*·✓✅>]+|\d{1,2}[).](?=\s))\s*/;
const RANGO = /^(?:de )?(\d{1,2})(?:[:.](\d{2}))?시? ?([ap]m)?\s*(?:-|–|~|a|to)\s*(\d{1,2})(?:[:.](\d{2}))?시? ?([ap]m)?(?=\s)(?!\s+de\s)/i;
const COMIDA = /^(almuerzo|comida|lunch|점심|점심시간|식사)$/;
const TACHA = /\b(cancel[oó]$|cancelad[oa]|canceled|cancelled|no vino|no llego|tachad[oa]|cxl|cxld|ya no viene|no.?show(?! (?:last|before|once|twice|\d)))\b(?! (?:la (?:vez|ultima)|una vez|\d))|취소|노쇼(?! ?(?:\d|이력|전적))/, CANCELA = /\b(cancel\w*|movid[oa]|moved|reschedul\w*|reagend\w*|cambiad[oa]|se pas[oa] (?:a|para)|paso (?:su|la) cita|ya no|no (?:voy|puedo|viene|va)|llego|llega|voy tarde|running late|can.?t make)\b|취소|변경|못 ?가|늦/, SALUDO = /^(hola|buen[oa]s?|quiero|quisiera|queria|necesito|me|puede|tiene|disculpe|cita|hi|hello|hey|can|could|i|안녕\p{L}*|혹시|저|네|넵|si|no|ok|okay|okey|gracias|puedo|podria|tendra|tiene|tendran|los|las|pero|que|cual|cuanto|thanks|yes|yeah|sure|perfecto|dale|vale|entonces|bueno)(?=$|[ ,])/u, LIBRE = /^(off|day off|almuerzo|comida|descanso|lunch|break|점심|점심시간|식사|libre|vacio|nada|open|free|비어 ?있음|빈 ?시간|휴무|cerrado|closed)$/;
const cerca = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.slice(i), y = b.slice(i); return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1) || x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2); };
const NOMBRES = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'], DIAS_L = { es: ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'], ko: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'] }, CORTOS = { mar: 2, mier: 3, juev: 4, vier: 5, 일: 0, 월: 1, 화: 2, 수: 3, 목: 4, 금: 5, 토: 6 };
const queDia = w => { const i = SEMANA.findIndex(r => r.test(w)); if (i >= 0) return i; if (w in CORTOS) return CORTOS[w]; return w.length > 4 ? NOMBRES.findIndex(n => cerca(w, n)) : -1; };


/** Lo que en el cuaderno va al lado de la cita y no es nombre, hora ni servicio: [línea sin eso, { nota, q, ant }]. Se guarda como nota, no se bota. */
const OTROS = 'trenzas|trensas|colochos|braids|full set|new set|barba|cejas|pestanas|pestañas|lifting|extensiones|unas|uñas|esmaltado|esmalte|brows|lashes|beard|nails|corte|tinte|color|manicure|pedicure|mechas|rayitos|balayage|alisado|keratina|planchado|peinado|maquillaje|relleno|despunte|puntas|decoracion|diseno|retiro|parafina|depilacion|facial|masaje|highlights|blowout|updo|waxing|makeup|펌|매직|염색|컷|커트|클리닉|케어|제거|keratin|perm|속눈썹|eyelashes|boda|앞머리만';
const JUNTO = 'pendiente de confirmar|por transferencia|en efectivo|con tarjeta|cash|입금 ?완료|입금|현금|카드|no.?show (?:last time|before|once|twice)|노쇼 ?\\d+회|노쇼 이력|ya pag[oó]|(?:para |de )?boda|complet[oa]|enter[oa]|sencill[oa]|semi ?permanentes?|permanentes?|frances[a]?|a domicilio|por confirmar|confirmar|confirmad[oa]|confirmo|pendiente|ya pago|pagad[oa]|paid|to confirm|confirmed';
const IGUAL = { gel: 'gelish|geliz|gellish|jelish|gelis|gelich|yelish|esmaltado permanente|esmaltado semi ?permanente|semi ?permanente|shellac', acrilico: 'acrylics? full set|full set (?:of )?acrylics?|acrylics?|full set|아크릴', retoque: 'relleno|retoke|retoqe|retoq|refill|fill|보수', mani: 'u[ñn]as de (?:las )?manos|(?<!발 )케어|manis|manicura|manos|매니큐어', pedi: 'u[ñn]as de (?:los )?pies|pedis|pedicura|pies|페디큐어|페디', corte: 'despunte|haircut|cut|trim|커트|컷', tinte: '(?<!(?:u[ñn]as|nails|gel|acr|mani|pedi)\\p{L}* )color|colour|teñido|염색', secado: 'blow.?out|blower|cepillado|planchado|드라이', mechas: 'rayitos|balayage|highlights?|브릿지|발레아쥬', alisado: 'alaciado|keratina|straightening|keratin|매직', peinado: 'recogido|updo|업스타일', trenza: 'trens[ai]s?|trenzas?|trenzad[oa]s?|braids?|cornrows|브레이드', corteh: 'corte de pelo|haircut|cut|커트|컷', barba: 'beard|수염', retoquep: 'retoques? (?:de )?pesta[ñn]as?|relleno (?:de )?pesta[ñn]as?|lash (?:re)?fill', ext: 'extensiones|pesta[ñn]as? pelo a pelo|extensiones? de pesta[ñn]as?|pesta[ñn]as? postizas|eyelash extensions', cejas: 'sejas|brow wax|eyebrow wax|eyebrows?|(?<!속)눈썹' };
export function apunte(s, txt, conApodo) {
  let q = txt.replace(/(\p{L}\s+)q\.?\s+(?=\d{2})/giu, '$1Q').replace(/(\d+)만 ?(\d)천 ?원?/g, (m, a, b) => `${+a * 10000 + b * 1000}원`).replace(/(\p{L}) (?:&|n) (?=\p{L})/gu, '$1 and ').replace(/(\d+)만(?: ?원)?(?=\s|$)/g, (m, n) => n + '0000원').replace(/\((\d{3})\) ?(?=\d{3})/g, '$1-').replace(/\btotal:? ?(?:q\.? ?|\$ ?)?(?=\d)/gi, 'Q').replace(/(\p{L})[/+](?=\p{L})/gu, '$1 + '); const nota = [], r = {}, saca = (re, f) => { q = q.replace(re, (m, ...a) => { const v = f(...a); if (v === null) return m; if (v) nota.push(v.trim()); return ' '; }); }, plano = z => normal(z).replace(/[.,;]/g, '').trim(), esSrv = z => { if (s.srv.some(v => !v.off && IGUAL[v.k] && new RegExp(`^(?:${IGUAL[v.k]})$`, 'iu').test(z.trim()))) return true; const p = plano(z).split(/ y | and | ?[+&] ?|\s+/).filter(Boolean); if (/^(quitar|retir|removal|soak)/.test(p[0])) return true; return p.filter(w => !/^(unas|nails|de)$/.test(w)).every(w => w.length > 2 && s.srv.some(v => !v.off && normal(v.n).split(' ').some(k => k === w || w.length > 3 && k.startsWith(w) || raiz(k) === raiz(w)))) || queDia(p[0]) >= 0 || equipo(s).some(e => normal(e.n) === plano(z).replace(/^(con|with) /, '')); };
  q = q.replace(/(\p{L}\s+)(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?)(?=\s*$)/u, '$1Q$2');
  q = q.replace(/(\d) ?q(?=\s|$)/gi, '$1Q').replace(/(^|\s)(\d{2,5})Q/g, '$1Q$2');
  q = dinero(q).replace(/(?<=\p{L} )1\/2 (?=cab|pelo|melena|head|set)/giu, 'medio ').replace(/\(((?:q|\$|₩) ?\d[\d.,]*)\)/gi, ' $1 ').replace(/\bcorte (?:de )?(?:pelo|cabello)\b/i, 'corte').replace(/^([\d:. ]+(?:hrs?|[ap]\.?m\.?)?) \/ (?=[^/]*$)/i, '$1 ');
  q = q.replace(/(\p{L}+)(\s+)(?!502\b)(\d{2,4})(?=\s+\d{4}[- ]\d{4}(?:\s|$))/u, (m, w, e, n) => +n < 25 || queDia(plano(w)) >= 0 || /^(las?|at|a|hoy|manana|today|tomorrow)$/.test(plano(w)) ? m : `${w}${e}Q${n}`);
  // El teléfono, antes que nada: «300 tel 4417 0926» no es un solo número
  q = q.replace(/(?<=\s)(?:(?:su |mi )?(?:tel(?:[eé]fono)?|cel(?:ular)?|whats(?:app)?|wsp|text|call)\.?:? ?(\+?\d[\d -]{6,}\d)|(\d{4}-\d{4}))(?=[\s,]|$)/iu, (m, a, b) => { r.tel = (a || b).replace(/\D/g, ''); return ' '; });
  const unSrv = z => esSrv(z) && !(queDia(plano(z).split(' ')[0]) >= 0) && !equipo(s).some(e => normal(e.n) === plano(z)), pri = /^([^\d–—-]{3,40}?)\s+[–—-]\s+(?=\p{L})/u.exec(q); if (pri && unSrv(pri[1])) q = `${q.slice(pri[0].length)} - ${pri[1]}`;
  const barras = q.split(/\s+\/\s+|\s+[–—-]+\s+/); let hayN = 0; if (barras.length > 2) q = barras.filter((z, i) => { const de = equipo(s).find(e => normal(e.n) === plano(z)); if (de && (hayN || i > 1)) { r.eq = de.id; return false; } if (!i && /\p{L}{3}/u.test(z.replace(/\bhrs\b/i, ''))) hayN = 1; if (!i ||  /\d/.test(z) || esSrv(z) || equipo(s).some(e => normal(z).startsWith(normal(e.n))) || s.srv.some(v => !v.off && (normal(v.n).includes(normal(z)) || IGUAL[v.k] && new RegExp(`^(?:${IGUAL[v.k]})$`, 'iu').test(z.trim())))) return true; if (hayN && plano(z).split(' ').some(w => w.length > 3 && esSrv(w))) return true; if (!hayN++) return true; nota.push(z.trim()); return false; }).join(' ');
  q = q.replace(/(\p{L})(?: ?고객님| 손님)(?=\s|$)/gu, '$1').replace(/^((?:.*\d\S*\s+)?)(?:apuntar|agendar|anotar|citar)(?: a)?\s+(?=\p{L})/iu, '$1').replace(/(?<=\p{L}{2}\s)(?:me pidi[oó]|pidi[oó]|quiere|necesita|wants)\s+(?=\p{L})/iu, '');
  // «con Wilson» también es Wilson Estuardo, si no hay otro Wilson
  const g0 = equipo(s), pri1 = e => e.n.split(' ')[0], g = [...g0, ...g0.filter(e => pri1(e) !== e.n && pri1(e).length > 2 && g0.filter(z => normal(pri1(z)) === normal(pri1(e))).length < 2).map(e => ({ ...e, n: pri1(e) }))]; for (const e of g) { const n = normal(e.n).replace(/[^\p{L}\p{N} ]/gu, '.'), k = new RegExp(`(?:^|\\s)(?:${n} (?:atiende a|le hace a|le toca)|담당(?:자)?:? ?${n}|${n} ?(?:쌤|선생님|실장님?|원장님?|디자이너))(?=\\s|$)`, 'iu').exec(normal(q).length === q.length ? normal(q) : q); if (k) { r.eq = e.id; q = q.slice(0, k.index) + ' ' + q.slice(k.index + k[0].length); break; } }
  for (const e of g) { const n = normal(e.n).replace(/[^\p{L}\p{N} ]/gu, '.'); if (r.eq) break; const re = new RegExp(`\\s*(?:\\(\\s*(?:con |with )?${n}\\s*\\)|(?<=\\s)(?:con |with |c/ ?|w/ ?|w )${n}(?=\\s|$)|\\s[-–—,]\\s*${n}$|,\\s*${n}$)`, 'iu'), k = re.exec(normal(q).length === q.length ? normal(q) : q); if (k) { r.eq = e.id; q = q.slice(0, k.index) + ' ' + q.slice(k.index + k[0].length); } }
  for (const e of g) if (!r.eq) { const k = new RegExp(`\\s(?:q\\.? ?|\\$ ?)?(\\d{1,3}(?:[.,]\\d{3})+|\\d{2,6})(?:[.,]\\d{2})?\\s+${normal(e.n).replace(/[^\p{L}\p{N} ]/gu, '.')}\\s*$`, 'iu').exec(normal(q).length === q.length ? normal(q) : q); if (k) { r.eq = e.id; q = `${q.slice(0, k.index)} Q${k[1]}`; } } // «gel 150 Yesenia»
  if (g.length && !r.eq) q = q.replace(/\s\(?(?:conmigo|with me)\)?(?=\s|$)/i, () => { r.eq = g[0].id; return ''; });
  saca(/(?<=\p{L}{2} )(y su \p{L}+)(?=[\s,]|$)/giu, z => z); q = q.replace(/\s(?:a|para) hacerse (?=\p{L})/iu, ' ');
  saca(/(?<=(?:gel|acr|mani|pedi)\p{L}* )(color \p{L}+)(?=[\s,]|$)/giu, z => z);
  saca(/\s((?:rest[ao]n?|faltan?|debe|owes|pendiente|balance) (?:q\.? ?|\$ ?)?\d[\d.,]*)(?=\s|$)/gi, z => /debe|owes/i.test(z) && !/\b(dep|antic|abon|adelant|dej|left|paid|pag)/i.test(txt) ? z.trim() : ''); // la app no lleva deudas, pero tampoco borra lo que se escribió
  const quitar = s.srv.find(v => !v.off && /^(retiro|quitar|remov|soak)|제거/.test(normal(v.n))); if (quitar) q = q.replace(/(?<=\p{L}[^]*\s)(?:para )?(?:retir[oa]r?|quitar(?:le|se)?|removal|soak.?off)(?: (?:(?:de|el|las?|los) )?(?!(?:y|and|con|with) )(\p{L}+))?(?=\s|$)/iu, (m, z) => { if (z) nota.push(m); return quitar.n; });
  if (!quitar) saca(/(?<=\s)((?:gel |acrylics? )?(?:removal|soak.?off))(?=[\s,]|$)/giu, z => z); if (!quitar) saca(/(?<=\s)((?:quitar|quitado|retir[oa]r?|remove|removal)(?: (?:de|el|la|las))*(?: (?!y )\p{L}+)?)/giu, z => z);
  if (conApodo) {
    const nu = { una: 1, un: 1, one: 1, dos: 2, two: 2, other: 2, tres: 3, three: 3, quince: 15, ocho: 8, cuatro: 4, four: 4 }, sem = (n, u) => { n = n ? nu[n] || +n || 0 : 1; return /^(mes|month|달)/.test(u) ? n * 4 : /^(d|일)/.test(u) ? Math.round(n / 7) : /^quin/.test(u) ? 2 : n; }, pon = (n, u) => m => { const k = sem(n, u); if (k > 0 && k < 5) r.rep = k; else nota.push(m.trim()); return ' '; };
    q = q.replace(/\s(?:cada|every) (?:(una?|dos|tres|cuatro|ocho|quince|one|two|three|four|other|\d{1,2}) )?(semanas?|d[ií]as|mes(?:es)?|quincena|weeks?|days|months?)(?=[\s,]|$)/iu, (m, n, u) => pon(n && plano(n), plano(u))(m))
      .replace(/\s(semanal|quincenal|mensual|weekly|biweekly|monthly)(?:mente)?(?=[\s,]|$)/iu, (m, w) => { r.rep = /^(quin|bi)/i.test(w) ? 2 : /^m/i.test(w) ? 4 : 1; return ' '; })
      .replace(/\s(?:cada|todos los|every( other)?) (?=(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?|(?:mon|tues|wednes|thurs|fri|satur|sun)days?)(?:\s|$))/iu, (m, o) => { r.rep = o ? 2 : 1; return ' '; })
      .replace(/\s(\d)주(?:마다|에 ?한 ?번)(?=\s|$)/u, (m, n) => pon(n, '주')(m)).replace(/\s(매주|격주(?:로)?|매달|매월)(?=\s|$)/u, (m, w) => { r.rep = w === '매주' ? 1 : w[0] === '격' ? 2 : 4; return ' '; });
    q = q.replace(/^((?:\p{L}[\p{L}.]*\s+){1,3})((?:la|el) del? (?:la |apartamento |apto\.? )?\d{1,3})(?=\s|$)/iu, (m, a, z) => (r.apodo = ` ${z}`, a));
  }
  saca(/(?<=\p{L}[^]*\s)((?:en (?:la )?|de la )?(?:zona|apto\.?|apartamento|lote|apt\.?) ?#?\d{1,3}(?:,? (?:casa|colonia|col\.|apto\.?|apartamento|lote)(?: (?:\d{1,3}|\p{L}+)){0,2}(?=\s*(?:,|$)))?)(?=[\s,]|$)/giu, z => z);
  if (conApodo) q = q.replace(/^((?:\p{L}[\p{L}.]*\s+){1,5})\(((?:(?:la|el) )?\p{Lu}\p{Ll}{1,14})\)(?=\s|$)/u, (m, a, z) => esSrv(z) || queDia(plano(z)) >= 0 || equipo(s).some(e => normal(e.n) === plano(z)) ? m : (r.apodo = ` (${z})`, a));
  saca(/\(([^)]{2,80})\)/g, z => plano(z).length ? z : '');
  saca(/(?<=\s)(?:paid |pag[oó] |dej[oó] )?(?:q\.? ?|\$ ?)?(\d[\d.,]*) (?:deposit|dep|de anticipo|de adelanto|adelanto)(?: paid)?(?=\s*(?:,|$)|\s+[^\d\sq$₩])/giu, z => { r.ant = plata(z); return ''; });
  saca(/(?<=\s)(?:abon[oó]|se[ñn]a|ant\.?|left|deposit[oó]|anticipo(?: de)?|adelant[oó]|(?:ya )?pag[oó]|dep[oó]sito|dep\.?|dej[oó]|deposit(?: of)?|예약금|선불|선금|계약금):? ?(?:q\.? ?|\$ ?|₩ ?)?(\d[\d.,]*)(?: ?원)?(?=\s|$)/giu, z => { r.ant = plata(z); return ''; });
  saca(/(?:q\.? ?|\$ ?)?\b(\d{2,4}) (pagad[oa]|paid)(?=\s|$)/gi, (z, w) => { r.q = plata(z); return w; });
  saca(/\s+[-–—]\s+(?=\p{L})([^\d]{3,80})$/u, z => esSrv(z) || !/\p{L}{2}/u.test(q.slice(0, q.search(/\s[-–—]\s+\p{L}/u)).replace(/[ap]\.?m/i, '')) ? null : z);
  for (let n = 0; n < 4; n++) saca(/,\s*(\p{L}[^\d,]{2,60})$/u, z => esSrv(z) || !/\p{L}{2}.*\p{L}{2}/u.test(q.slice(0, q.lastIndexOf(','))) ? null : z);
  // «Gel manicure» es un solo servicio, salvo que el salón tenga uno que se llame así
  const gel = s.srv.find(v => !v.off && v.k === 'gel'); if (gel) q = q.replace(/(?<=\s)(?:gel(?:ish)? (?:mani(?:cure)?|manicura|polish|nails)|manicur[ae] (?:de|en|con) gel(?:ish)?)(?=[\s,]|$)/iu, m => s.srv.some(v => normal(v.n) === normal(m)) ? m : gel.n);
  q = q.replace(/\bcorte (?:pelo|cabello)\b/i, 'corte'); saca(/(?<=\s)((?:con|with) (?:dise[ñn]os?|decoraci[oó]n|piedras|brillos?|flores|design|nail art))(?=\s|$)/giu, z => z);
  // En coreano el servicio va pegado: «손케어», «볼륨펌», «뿌리염색»
  if (s.cfg.lang === 'ko') q = q.replace(/패디/g, '페디').split(' ').flatMap((w, i) => { const z0 = w.replace(/,$/, ''), z1 = z0.replace(/(하고|이랑|랑|이요|이에요|요)$/, ''), p = z1 !== z0 && s.srv.some(v => !v.off && z1.length > 0 && v.n.replace(/ /g, '').endsWith(z1)) ? z1 : z0; if (!i || !/^[가-힣]{2,}$/.test(p) || s.srv.some(v => v.n === p)) return i ? p : w; const l = s.srv.filter(v => !v.off), a = l.find(v => v.n.replace(/ /g, '') === p); if (a) return a.n; if (/^속눈썹/.test(p)) { const y = l.find(v => v.n.replace(/ /g, '').startsWith(p)); if (y) return y.n; } const f = l.filter(v => p.length > v.n.length && p.endsWith(v.n)).sort((x, y) => y.n.length - x.n.length)[0]; if (f && p.length - f.n.length < 3 && p.length > 2) { nota.push(p); return f.n; } return p; }).join(' ').replace(/([가-힣]{2,})씨(?=\s|$)/, '$1');
  // Una letra de más o de menos en un servicio largo: «acrilcas», «queratina»
  q = q.split(' ').map((w, i) => { const p = plano(w); if (!i || p.length < 6 || !/^\p{L}+$/u.test(p) || s.srv.some(v => normal(v.n).split(' ').includes(p))) return w; const v = s.srv.find(v => !v.off && !v.n.includes(' ') && v.n.length > 6 && (cerca(raiz(p), raiz(normal(v.n))) || cerca(p, normal(v.n)) || p.replace(/qu/g, 'k') === normal(v.n))); return v ? v.n : w; }).join(' ');
  for (const v of s.srv) if (!v.off && IGUAL[v.k] && !(' ' + normal(q) + ' ').includes(' ' + normal(v.n) + ' ')) q = q.replace(new RegExp(`(?<=\\p{L}[^]*\\s)(?:${[...new Set(Object.values(T).map(z => z.srv[v.k]).filter(z => z && normal(z) !== normal(v.n)))].map(z => z.replace(/[^\p{L}\p{N} ]/gu, '.')).join('|') || '(?!)'}|${IGUAL[v.k]})(?=[\\s,]|$)`, 'iu'), v.n);
  saca(new RegExp(`(?<=\\S\\s+)(${JUNTO})(?=\\s*$)`, 'iu'), z => z);
  if (s.srv.some(v => !v.off && normal(v.n) === 'corte')) q = q.replace(/\bcorte de (?:pelo|cabello)\b/i, 'corte');
  // Servicios que se usan pero no están en la lista: a la nota, no al apellido
  q = q.replace(new RegExp(`(?<=\\p{L}\\s+)((?:${OTROS}) (?:y|and) (?:${OTROS}))(?=\\s|$)`, 'iu'), m => plano(m).split(/ y | and /).some(z => s.srv.some(v => !v.off && normal(v.n).split(' ').includes(z))) ? m : (nota.push(m), ' ')); const lista = s.srv.filter(v => !v.off).map(v => normal(v.n)); saca(new RegExp(`(?<=\\p{L}\\s+)(manos y pies|${OTROS})(?=\\s|$)`, 'giu'), z => lista.some(n => n.split(' ').includes(normal(z))) ? null : z); q = q.replace(/\s+(?:y|and|de)\s*$/i, '');
  if (nota.length) r.nota = nota.map(z => z.replace(/^\p{Ll}/u, c => c.toUpperCase())).join('. '); return [q.replace(/\s+/g, ' ').replace(/[,;\s–—-]+$/, '').trim(), r];
}

/** Lo que cambia antes de separar notas: dinero en palabras, medio cabello, el servicio escrito primero. */
const dinero = t => t.replace(/(?<!\p{L})(cien(?:to)?|(?:dos|tres|cuatro|seis)cientos|quinientos|cincuenta)( cincuenta)? (?:quetzales|dólares|pesos|lempiras)/giu, (m, a, b) => `Q${CIEN[normal(a)] + (b ? 50 : 0)}`);
/** Una línea con fecha, sin hora ni servicio, que no se pudo leer: parece encabezado, y lo de abajo no puede ir a otro día. */
const encabeza = (txt, r) => !r?.srv?.length && new RegExp(`\\d.*\\b(${MES})\\b|\\b(${MES})\\b.*\\d|\\d월|\\d\\/\\d`).test(normal(txt)) && !/\d[:.]\d\d(?!\d)|\d ?시|\d ?[ap]\.? ?m\b|\ba las? /i.test(txt);
/** Fichas de varios renglones («Nombre: Alba», «Hora: 10 am»): cada una se vuelve un solo renglón. */
const CASILLAS = { n: /^(nombre|client[ea]?|name|이름|성함|고객|고객명|손님)$/, tel: /^(tel|telefono|cel|celular|phone|전화|전화번호|연락처)$/, srv: /^(servicios?|service|시술)$/, d: /^(dia|fecha|day|date|날짜|일자)$/, h: /^(hora|time|시간)$/, q: /^(precio|total|costo|price|가격|금액)$/, ant: /^(anticipo|abono|deposito|sena|deposit|예약금)$/, eq: /^(atiende|con|staff|with|stylist|empleada|estilista|담당|담당자)$/, nota: /^(notas?|observaciones|note|notes|메모)$/ };
/** Lo copiado de una hoja de cálculo: la fila de títulos dice qué es cada columna. */
function deTabla(visto) {
  let k = null; return q => { if (!/\t.*\t/.test(q)) { if (q.trim()) k = null; return q; } const c = q.split('\t').map(z => z.trim()), n = c.map(z => Object.keys(CASILLAS).find(y => CASILLAS[y].test(normal(z)))); if (n.filter(Boolean).length > 2 && n.includes('n') && n.includes('h')) { k = n; return null; }
    if (!k) return q; const f = {}; k.forEach((y, i) => { if (y && c[i]) f[y] = c[i]; }); if (!f.n || !f.h) return q; const y = unaFila(f); visto.set(y, q.trim()); return y; };
}
/** «Miércoles 18: a las 9 viene Ana, a las 11 Eva»: un día entero escrito de corrido. */
function parrafo(q) {
  if (q === null) return [q]; const p = q.replace(/[.\s]+$/, ''), es = /(?:,|;| y| and)\s+(?:y |and |then |luego |despu[eé]s |despu[eé]s del? \p{L}+ )*(?=a las? \d)/iu, en = /(?:,\s*(?:and |then |and then )?| and | then )(?=\p{Lu}[\p{L}'’]+(?: \p{Lu}\p{L}+)? at \d)/u;
  const n = p.split(es), m = p.split(en); if (n.length > 1) { const k = /^(\p{L}+ \d{1,2}[^:\d]{0,20}):\s*/u.exec(n[0]); return k ? [k[1], ...[n[0].slice(k[0].length), ...n.slice(1)]] : [q]; }
  if (m.length > 1) { const k = /^(\p{L}+(?:,? (?:the )?\d{1,2}(?:st|nd|rd|th)?| \p{L}{3,9} \d{1,2}))[,:]?\s+(?:(?:I['’]?(?:ve| have)|I|we['’]?(?:ve| have)|we)(?: got| have)?|starts? with|is(?: just)?|has|there['’]?s)?\s*(?=\p{Lu})/u.exec(m[0]); return k ? [k[1], m[0].slice(k[0].length), ...m.slice(1)] : [q]; }
  return [q];
}
const unaFila = c => [c.d, c.h, c.n, c.srv, c.eq && `con ${c.eq}`, c.q && 'Q' + plata(c.q), c.ant && `anticipo ${plata(c.ant)}`, c.nota && (/\d.*\bdep|antici|abon|예약금/i.test(c.nota) ? c.nota : `(${c.nota.replace(/[()]/g, ' ')})`), c.tel].filter(Boolean).join(' ');
function juntaFichas(l, visto) {
  const r = []; let f = null; const cierra = () => { if (f) r.push(Object.keys(f.c).length > 2 && f.c.n && f.c.h ? unaFila(f.c) : f.l.join('\n')); f = null; };
  for (const q of l) { const m = /^\s*[*_]*([\p{L} ]{1,14}?)[*_]*\s*:[*_]*\s*(\S.*)$/u.exec(q), k = m && Object.keys(CASILLAS).find(z => CASILLAS[z].test(normal(m[1]).trim())); if (!k) { cierra(); r.push(q); continue; } if (f && k in f.c) cierra(); f ||= { c: {}, l: [] }; f.c[k] = m[2].trim(); f.l.push(q); }
  cierra(); return r.flatMap(q => q.split('\n')).map(deTabla(visto)).flatMap(parrafo).filter(q => q !== null);
}

/** Una línea que solo dice un día: { d } con fecha, { w } solo el día de la semana, { mal } si parece un día pero no se entiende, o null si no lo es. */
function titulo(s, txt, d, t, lejos = 62) {
  const f = limpia(alina(txt).replace(/^((?:다음|이번) ?주) ([일월화수목금토])$/, '$1 $2요일').replace(/^(?:para|citas?|agenda)(?: (?:de|del|para|el))*\s+/i, '')).replace(/\s*\([^)]*\)?$|\s*[–—].*$|\s+-\s.*$/, m => /\d.*\p{L}{2}/u.test(m) && !/^\s*\(/.test(m) ? m : '').replace(/[.:]+$/, '').replace(/(\d)(?:ro|er|do|[°ºo]|st|nd|rd|th)(?= |$)/g, '$1').trim(), p = f.split(' '); if (!f || p.length > 6 && p[0] !== 'semana') return null;
  if (/^[lmxjvsd]$/.test(f) || /^\s*\d{1,2}[.:]?\s*$/.test(txt)) return { mal: 1 };
  const letra = /^(?:el )?(lu?|ma?|mi|x|ju?|vi?|sa?|do?)\.? ?(\d{1,2})$/.exec(f); // «L 4», «M 5»: la letra y el número tienen que coincidir
  if (letra) { const w = { l: [1], m: [2, 3], ma: [2], mi: [3], x: [3], j: [4], v: [5], s: [6], d: [0] }[letra[1] in { ma: 1, mi: 1 } ? letra[1] : letra[1][0]]; for (let z = -6; z < 62; z++) { const q = mas(t.d, z); if (+q.slice(8) === +letra[2] && w.includes(diaSem(q))) return { d: q }; } return { mal: 1 }; }
  if (/^semana del? /.test(f)) { const mm = f.match(new RegExp(`\\b(${MES})\\b`))?.[0] || '', n = /\d{1,2}/.exec(f)?.[0], r = n && lee(s, `${n} ${mm ? 'de ' + mm : ''} 10:00`.replace(/^(\d+)  /, 'el $1 '), d, { d: mas(t.d, -6), h: 0 }); return r?.con ? { sem: 1, d: r.d } : { mal: 1 }; }
  const atras = { ayer: 1, yesterday: 1, 어제: 1, anteayer: 2, antier: 2, 그제: 2, 그저께: 2 }[f.trim()]; if (atras) return { d: mas(t.d, -atras) };
  if (/^(?:la )?(?:proxima semana|otra semana|semana que (?:viene|entra))$|^next week$|^다음 ?주$/.test(f)) return { sem: 1 };
  if (p.length === 3 && /^\d{1,2}월$/.test(p[0]) && queDia(p[2]) >= 0) p.unshift(p.pop()); else if (/^\d{1,2}(일|\/\d{1,2})?$/.test(p[0]) && p.length === 2 && queDia(p[1]) >= 0) p.reverse(); const pega = /^([a-z]{4,})(\d{1,2})$/.exec(p[0]); if (pega && queDia(pega[1]) >= 0) p.splice(0, 1, pega[1], pega[2]); // «martes5»
  if (p.filter(q => queDia(q) >= 0).length > 1 && !p.some(q => /^domingo$/.test(q) && p.indexOf(q))) return { mal: 1 }; // «lunes 4 y martes 5»
  const w = p[0] === 'el' ? queDia(p[1] || '') : queDia(p[0]), resto = p.slice(p[0] === 'el' ? 2 : 1);
  if (w >= 0 && /^(pasado|anterior)$/.test(resto.join(' ')) || w >= 0 && /^(last|지난 ?주?)$/.test(resto.join(' '))) return { d: mas(t.d, -((diaSem(t.d) - w + 7) % 7 || 7)) };
  if (w >= 0 && !resto.length) return { w };
  if (w >= 0 && resto.length === 1 && /^\d{1,2}(일)?$/.test(resto[0])) { for (const z of [...Array(lejos + 6).keys()].map(i => i - 6).concat(lejos > 20 ? [...Array(40).keys()].map(i => -7 - i) : [])) { const q = mas(t.d, z); if (+q.slice(8) === parseInt(resto[0], 10) && diaSem(q) === w) return { d: q }; } return { mal: 1 }; }
  const conDia = w >= 0 || new RegExp(`\\b(${MES})\\b|월|일$|/|^(hoy|manana|pasado manana|today|tomorrow|오늘|내일|모레|dia \\d)`).test(f) || /^\d{1,4}[-.]\d{1,2}[-.]\d{1,4}$/.test(f); if (!conDia || /\d[:.]\d\d|\d ?[ap]m\b|\d시/.test(f)) return null;
  const g = w >= 0 ? [NOMBRES[w], ...resto].join(' ') : f, conMes = new RegExp(`\\b(${MES})\\b|월|[/.-]\\d`).test(f), r = (conMes ? [-180, 0] : [0]).map(z => lee(s, `${g} 10:00`, d, { d: mas(t.d, z), h: 0 })).find((q, i, a) => q && !q.duda || i === a.length - 1); if (r && !r.duda && !r.n && !r.srv.length && !r.tel) return { d: r.d };
  return !r || r.n && queDia(normal(r.n)) >= 0 || r.duda && resto.every(q => /^\d|^de$|^del$/.test(q) || numMes(q) || queDia(q) >= 0) ? { mal: 1 } : null;
}
/**
 * Una fila por cita, en el orden en que venían: { txt, d, h, n, srv, tel, q, dur, nota } o { txt, falta: 'hora' | 'nombre' | 'dia' | 'nada' | 'tacha', dia }.
 * Una línea que solo dice un día («Lunes 28») vale para las que siguen. Ante la duda, la línea se devuelve: nunca se adivina el día.
 */
export function leeVarias(s, texto, d, hoy) {
  const l = [], filas = [], visto = new Map(); let T = { d: hoy.d, h: 0 };
  for (const q of juntaFichas(texto.split(/\r?\n/), visto)) {
    let w = q.replace(/[\u200e\u200f\u202a-\u202e]/g, ''), de = ''; const v = VIENE.exec(w = w.replace(VIENE2, '[$2/$3/$4, 0:00] '));
    if (v) { // el día en que se escribió el mensaje: su «mañana» cuenta desde ahí
      let [a, m, y] = [+v[1], +v[2], +v[3]]; if (a > 31) [a, y] = [y, a]; else if (s.cfg.lang === 'en' && m <= 31 && a <= 12) [a, m] = [m, a]; if (m > 12) [a, m] = [m, a]; if (y < 100) y += 2000;
      const f = `${y}-${String(m).padStart(2, '0')}-${String(a).padStart(2, '0')}`; T = { d: Number.isNaN(Date.parse(f)) || f > hoy.d ? hoy.d : f, h: 0 }; de = v[4].trim(); w = w.slice(v[0].length);
    }
    if (TACHA.test(normal(w)) || /^\S+(?: ?[ap]m)?\s*[-_.]{2,}$/.test(w) || /(^|\s)~[^~]+~|❌|✗|✘|✖|(?:^|\s)[Xx](?=\s+\p{L})/u.test(w)) { filas.push({ txt: w.trim(), T, de, nuevo: !!v, tacha: 1, grupo: {} }); continue; } // tachada en el cuaderno
    const w0 = w.trim(); w = w.replace(/^(\s*\S[^(:]{0,24}?)\s*\((\p{L}{1,10})\.?\)(?=\s)/u, (m, a, z) => /\d/.test(a) && queDia(normal(z)) >= 0 ? `${a} ${queDia(normal(a.split(/\s/)[0])) >= 0 ? '' : DIAS_L[s.cfg.lang === 'ko' ? 'ko' : 'es'][queDia(normal(z))]}` : m); if (w.trim() !== w0) visto.set(w.trim(), w0); w = w.replace(/^\s*[<\[【「(]\s*([^<>()\d]{1,30}?)\s*[>\]】」)]\s*$/, '$1').replace(/[*_]+/g, ' ').replace(/[|\t]+/g, ' '); if ((w.trim().match(/\S {2,}(?=\S)/g) || []).length > 2) w = w.trim().replace(/ {2,}/g, ' / '); w = w.replace(VINETA, '').replace(/\s+/g, ' ').trim(); if (!w) continue; if (w !== w0 && !visto.has(w)) visto.set(w, w0);
    // «Lunes 4 - 9 Karla» y «Vie 8 - 3:30 Rosa»: el día, un guion y la primera cita
    const g0 = /^(\p{L}[^:]{1,28}?)\s+[-–—]\s*(?=\d)/u.exec(w); if (g0 && titulo(s, g0[1], d, T)) w = `${g0[1]}: ${w.slice(g0[0].length)}`;
    if (/cifrad[oa]s de extremo|end-to-end encrypted|종단간 암호화/.test(normal(w))) continue; // el aviso de WhatsApp
    let k = /^([^:\d]{2,30}):\s+(?=\S)/.exec(w), grupo = {}; if (k && !titulo(s, k[1], d, T) && !NOSE.test(normal(k[1]))) { de = k[1].trim(); w = w.slice(k[0].length); } k = /^([^:]{2,30}):\s+(?=\S)/.exec(w);
    const partes = k && titulo(s, k[1], d, T) ? [k[1], w.slice(k[0].length)] : [w];
    for (const z of partes) for (const f of z.split(/[,;]\s*(?=\d{1,2}(?:[:.]\d\d)?\s*(?:[ap]\.?m\.?\s+)?(?!\s*(?:[ap]\.? ?m\b|de |y |h\b|hrs?\b|horas?\b|min))\s*\p{L}{2})/iu).reduce((a, y) => { if (a.length && !/\d/.test(a.at(-1))) a[a.length - 1] += ', ' + y; else a.push(y); return a; }, [])) filas.push({ txt: f.trim(), T, de, nuevo: !!v, grupo });
  }
  for (const f of filas) if (!f.tacha) {
    for (const e of equipo(s)) { const k = new RegExp(`[\\s,(–-]+(?:con )?${normal(e.n).replace(/[^\p{L}\p{N} ]/gu, '.')}\\)?:?$`, 'u').exec(normal(f.txt)), a = k && f.txt.slice(0, k.index).trim(), q = a && !/^\d{1,2}$/.test(a) && titulo(s, a, d, f.T); if (q && !q.mal) { f.txt = a; f.eqT = e.id; break; } }
    f.tit = titulo(s, f.txt, d, f.T); if (!f.tit) { const k = /^(?:.{2,30}?\s[–—-]\s+|(?:\p{L}+ )?(?:agenda|citas|cortes|turnos|reservas|clientas|appointments|appts|schedule|bookings|예약)(?: de| del| for| on)? )(?=\p{L})/iu.exec(limpia(alina(f.txt)).length ? alina(f.txt) : f.txt), v = k && titulo(s, alina(f.txt).slice(k[0].length), d, f.T); if (v && !v.mal && !/\d[:.]\d\d|\d ?[ap]\.?m\b/i.test(f.txt)) f.tit = v; else if (!k) { const c = alina(f.txt).replace(/\([^)]*\)/g, ' ').replace(/(?:\s+(?:예약|현황|스케줄|일정|명단|citas?|agenda|appointments?|appts|schedule|bookings|clientas))+\s*$/i, ''), y = c !== alina(f.txt) && titulo(s, c, d, f.T); if (y && !y.mal) f.tit = y; } }
    const z = normal(f.txt).replace(/[.:]+$/, ''), sin = z.replace(/^(?:en |por |de )?(?:la |las )?/, ''), eq = equipo(s).find(q => normal(q.n) === z.replace(/^(con|with|de|por) /, '') || normal(q.n) + ' 담당' === z || '담당 ' + normal(q.n) === z);
    if (/^(mananas?|tardes?|noches?|morning|afternoon|evening|오전|오후|저녁)$/.test(sin) && (sin[0] !== 'm' || sin === 'mananas' || sin === 'morning' || sin !== z || filas.slice(0, filas.indexOf(f)).some(q => q.tit?.d && q.tit.d !== q.T.d || q.tit?.w >= 0) || filas.slice(filas.indexOf(f)).some(q => /^(?:en |por )?(?:la )?tardes?:?$|^afternoon:?$/.test(normal(q.txt))))) { f.tit = null; f.turno = /^(manana|morning|오전)/.test(sin) ? 'am' : 'pm'; } else if (eq) { f.tit = null; f.eq = eq.id; } else if (/^(silla|puesto|estacion|cabina|chair|station) ?\d$/.test(z)) { f.tit = null; f.silla = 1; }
    else if (!f.tit && !/\d ?[ap]\.?m|\d[:.]\d\d/.test(z) && z.split(' ').length < 5 && (/^[\d\s/.-]+$/.test(z) || queDia(z.replace(/[\d\s].*$/, '')) >= 0 && !z.replace(/^\S+/, '').replace(/\b(que|viene|de|del|proximo|pasado|anterior|\d+)\b/g, '').trim())) f.tit = { mal: 1 };
  }
  // Los días sueltos van hacia adelante desde hoy. Solo si la lista empieza antes de hoy y llega hasta hoy o más allá, es la semana en curso
  const lun = mas(hoy.d, -((diaSem(hoy.d) + 6) % 7)), idx = w => (w + 6) % 7, hoyI = idx(diaSem(hoy.d)), sueltos = filas.map(f => f.tit).filter(q => q && q.w !== undefined).map(q => idx(q.w)), corte = sueltos.findIndex((q, i) => i && q <= sueltos[i - 1]), tanda = corte < 0 ? sueltos : sueltos.slice(0, corte);
  let esta = !filas.some(f => f.tit?.d) && tanda.length > 1 && tanda[0] < hoyI && tanda.at(-1) >= hoyI, piso = hoy.d, piso0 = piso, esta0 = esta, arriba = '', ult = '', usados = new Set(), dia = null, turno = '', quien = '', chat = '', suelto = false;
  for (const f of filas) {
    const { txt, tit, T, grupo } = f; if (f.tacha) { l.push({ txt, falta: 'tacha' }); continue; }
    if (f.nuevo) { if (chat !== f.de + T.d) { dia = null; turno = quien = ''; } chat = f.de + T.d; } // el día que escribió alguien vale para sus mensajes que siguen
    if (f.turno) { turno = f.turno; continue; } if (f.eq) { quien = f.eq; const sg = filas.slice(filas.indexOf(f) + 1).find(q => !q.tacha); arriba = sg?.tit && !sg.tit.sem ? f.eq : ''; if (arriba && ult) { piso = piso0; usados.clear(); esta = esta0; } continue; } if (f.silla) { quien = ''; l.push({ txt, falta: 'nada' }); continue; }
    if (tit) {
      turno = ''; quien = f.eqT || arriba; if (tit.sem) { piso = piso0 = tit.d || mas(lun, 7); esta0 = false; usados.clear(); esta = false; dia = { mal: 1 }; continue; }
      if (tit.mal) { dia = { mal: 1 }; l.push({ txt, falta: 'dia' }); continue; }
      if (tit.d) { dia = { d: tit.d }; piso = tit.d; usados = new Set([diaSem(tit.d)]); esta = false; } else {
        if (usados.has(tit.w)) { piso = mas(ult, 1); usados.clear(); esta = false; }
        dia = { d: esta ? mas(lun, idx(tit.w)) : mas(piso, (tit.w - diaSem(piso) + 7) % 7) }; usados.add(tit.w);
      }
      ult = dia.d; continue;
    }
    let [q, extra] = apunte(s, txt); let dur = 0; q = alina(q).replace(/[.:]+$/, '').replace(/^las? (?=\d)/i, 'a las ');
    q = q.replace(/^(\p{L}{4,10})(?= (?:a las? )?\d)/u, w => { const p = normal(w), i = SEMANA.some(r => r.test(p)) ? -1 : NOMBRES.findIndex(n => n.startsWith(p)) >= 0 ? NOMBRES.findIndex(n => n.startsWith(p)) : queDia(p); return i < 0 ? w : NOMBRES[i]; });
    q = q.replace(/^((?:a las? )?\d{1,2}(?::\d\d)?) (?:ma[nñ]ana)(?=\s)/i, (m, a) => dia ? a + ' am' : m); if (turno) q = q.replace(/^((?:a las? )?)(\d{1,2})(:\d\d)?(?= (?!am|pm|a\.|p\.|de la|[-–a] ?\d))/i, (m, a, h, i) => +h > 12 || turno === 'am' && +h === 12 ? m : `${a}${h}${i || ':00'} ${turno}`);
    let deQ = extra.eq || quien; const kq = /^(.*?\d\S*(?: ?[ap]m)?) ([^\d:]{2,20}): (?=\S)/i.exec(q), qq = kq && equipo(s).find(z => normal(z.n) === normal(kq[2])); if (qq) { deQ = qq.id; q = `${kq[1]} ${q.slice(kq[0].length)}`; } else if (kq) { const v = normal(q.slice(kq[0].length)).split(' ')[0]; if (!s.srv.some(z => !z.off && normal(z.n).startsWith(v))) { l.push({ txt, falta: 'nada', dia: dia?.d }); continue; } q = q.replace(': ', ' '); }
    // «11 Domingo Pérez», «9 Julio»: con el día ya dicho, después de la hora viene un nombre
    if (dia) q = q.replace(/^((?:a las? )?\d{1,2}(?::\d\d)?(?: ?[ap]m)?) (domingo|wednesday|julio|abril|mayo|agosto|april|may|june|august)(?=$| (?!\d|\p{L}+ \d))/iu, '$1 Qz$2'); q = q.replace(/^(\d{1,2})-(?=\p{L})/u, '$1 ').replace(/(\p{L}+)-(?=(\p{L}+))/gu, (m, a, b) => /^\p{Lu}/u.test(a) && /^\p{Lu}/u.test(b) && ![a, b].some(w => s.srv.some(v => normal(v.n).startsWith(normal(w)))) ? m : a + ' '); // Ana-María es un solo nombre
    const falta = v => l.push({ txt, falta: v, dia: dia?.d }), g = RANGO.exec(q);
    if (g) { const a = +g[1] * 60 + +(g[2] || 0), z = +g[4] * 60 + +(g[5] || 0), n = (z - a + 1440) % 720; if (n >= 10 && n <= 480 && +g[1] < 24 && +g[4] < 25) { const ap = g[3] || (g[6] && (+g[1] % 12) * 60 + +(g[2] || 0) < (+g[4] % 12) * 60 + +(g[5] || 0) ? g[6] : ''); dur = n; q = `${g[1]}:${g[2] || '00'} ${ap || ''} ${q.slice(g[0].length)}`; } }
    // «sab 2 Caro»: si el 2 es la fecha de ese sábado, falta la hora
    const wn = /^(?:el )?(\p{L}+)\.? (\d{1,2}) (?!de |y |a las? |[ap]\.?m)(?=\p{L})/u.exec(normal(q)); if (wn && queDia(wn[1]) >= 0 && !/\d/.test(q.replace(/\d/, '').replace(/\d/, wn[2].length > 1 ? '' : '$&').slice(wn[0].length))) { const v = titulo(s, `${wn[1]} ${wn[2]}`, d, T, 14); if (v?.d) { grupo.d = v.d; falta('hora'); continue; } }
    q = q.replace(/^(\d{1,2})(00|15|30|45)(?=\s+\p{L})/u, (m, h, i) => +h < 24 ? `${+h}:${i}` : m);
    const base = grupo.d || (dia?.mal ? null : dia?.d), D = base || (f.nuevo || T.d < hoy.d ? T.d : d), T1 = { d: D < T.d ? D : T.d, h: 0 }, precio = z => z.replace(/ (\d{2,6}(?:[.,]\d{2})?|\d{1,3}(?:[.,]\d{3})+)$/, (m, n) => plata(n) >= 25 ? ` q${n}` : m).replace(/ 0$/, ' q0'), en0 = z => /^\d{1,2} /.test(z) ? z.replace(/^(\d{1,2})(?= )/, '$1:00') : (z.match(/(?<![\d:./$])\b\d{1,2}\b(?![:./]?\d)/g) || []).length === 1 ? z.replace(/(?<![\d:./$])\b(\d{1,2})\b(?![:./]?\d)/, '$1:00') : z;
    let r = null; for (const z of [q, en0(q), precio(q), en0(precio(q))]) { r = lee(s, z, D, T1); if (r && !r.duda && r.h != null) break; }
    if (CANCELA.test(normal(txt))) { falta('nada'); continue; }
    if (!r || r.h == null && !r.duda) { if (LIBRE.test(normal(q))) falta('tacha'); else if (encabeza(txt, r) && !grupo.d) { dia = { mal: 1 }; l.push({ txt, falta: 'dia' }); } else falta('hora'); continue; } if (r.duda) { if (encabeza(txt, r) && !grupo.d) { dia = { mal: 1 }; l.push({ txt, falta: 'dia' }); continue; } falta('nada'); if (r.sobra) l.at(-1).sobra = r.sobra; continue; }
    if (r.con) { grupo.d ||= r.d; suelto = true; } else if ((dia?.mal || !dia && suelto && !f.nuevo) && !grupo.d) { falta('dia'); continue; } else if (base) r.d = base;
    const quienA = r.nota && equipo(s).find(e => normal(e.n) === normal(r.n)), aQ = quienA && normal(txt).includes(' a ' + normal(r.nota)) && [0, r.nota] || quienA && !r.eq && !deQ && /^\p{Lu}\p{L}+(?: \p{Lu}\p{L}+){0,2}$/u.test(r.nota) && [0, r.nota]; if (aQ) { deQ = quienA.id; r.n = aQ[1]; delete r.nota; } // «Wendy cejas a Rocío»
    if (LIBRE.test(normal(r.n))) { falta('tacha'); if (COMIDA.test(normal(r.n))) Object.assign(l.at(-1), { com: 1, d: r.d, h: r.h, dur: r.dur || 60, eq: deQ || r.eq }); continue; } if (r.n.split(' ').filter(w => !/^(de|del|la|las|los|y|e)$/i.test(w)).length > 8 || queDia(normal(r.n).split(' ')[0]) >= 0 && !/^domingo/i.test(r.n)) { falta('nada'); continue; } if (/^(sin nombre|no name|walk-?in|이름 ?(없음|없는 손님|모름))$/.test(normal(r.n)) || !r.n && !f.de && r.srv.length) { r.n = 'Sin nombre'; r.paso = 1; } if (SALUDO.test(normal(r.n)) || !r.n) { if (!f.de || /^(yo|you|me)$/i.test(f.de)) { falta('nombre'); continue; } r.n = f.de; }
    r.n = r.n.replace(/^Qz/i, '').replace(/^\p{Ll}/u, c => c.toUpperCase()); if (deQ) r.eq = deQ; delete r.con;
    l.push({ txt, ...r, dur: r.dur || dur, ...extra, ...((r.nota || extra.nota) && { nota: [extra.nota, r.nota].filter(Boolean).join('. ') }), ...(extra.q && r.q && { q: r.q }) });
  }
 for (const q of l) if (visto.has(q.txt)) q.txt = visto.get(q.txt); return l;
}
