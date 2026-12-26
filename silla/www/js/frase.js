// Entiende una línea como «Karla jueves 3 gel», escrita o dictada con el teclado, en español, inglés o coreano.
// Si sobra algo que no se entiende, no adivina: devuelve { duda: true } y el día se escoge en la pantalla.
import { normal, mas, entre, diaSem, jornada, equipo } from './core.js';

const SEMANA = [/^(domingo|dom|sunday|sun|일요일)$/, /^(lunes|lun|monday|mon|월요일)$/, /^(martes|tuesday|tues?|화요일)$/, /^(miercoles|mie|wednesday|wed|수요일)$/, /^(jueves|jue|thursday|thurs?|thu|목요일)$/, /^(viernes|vie|friday|fri|금요일)$/, /^(sabado|sab|saturday|sat|토요일)$/];
const MESES = ['enero|january|jan', 'febrero|february|feb', 'marzo|march|mar', 'abril|april|apr', 'mayo|may', 'junio|june|jun', 'julio|july|jul', 'agosto|august|aug', 'septiembre|setiembre|september|sept?', 'octubre|october|oct', 'noviembre|november|nov', 'diciembre|december|dec'];
const MES = MESES.join('|'), numMes = w => MESES.findIndex(m => new RegExp(`^(${m})$`).test(w)) + 1;
const LUEGO = [[/\b(pasado manana|day after tomorrow)\b|모레/, 2], [/\b(manana|tomorrow)\b|내일/, 1], [/\b(hoy|today)\b|오늘/, 0]];
const NUM = { una: 1, one: 1, dos: 2, two: 2, tres: 3, three: 3, cuatro: 4, four: 4, cinco: 5, five: 5, seis: 6, six: 6, siete: 7, seven: 7, ocho: 8, eight: 8, nueve: 9, nine: 9, diez: 10, ten: 10, once: 11, eleven: 11, doce: 12, twelve: 12 };
const N = `(\\d{1,2}|${Object.keys(NUM).join('|')})`, MED = '(am|pm|a\\. ?m\\.?|p\\. ?m\\.?|(?:de|en|por) la (?:manana|tarde|noche)|in the (?:morning|afternoon|evening))';
const FALTAN = [new RegExp(`(?:\\ba las? )?\\b${N} menos (cuarto|\\d{1,2})(?: ${MED})?(?![a-z\\d])`), new RegExp(`\\b(?:a )?(cuarto|\\d{1,2}) para las? ${N}(?: ${MED})?(?![a-z\\d])`)];
const HORAS = [new RegExp(`(?:\\ba las?|\\bat|@) ?${N}(?:[:.](\\d{2})| y (media|cuarto))?(?: ?${MED})?(?![a-z\\d/])`), new RegExp(`\\b${N}[:.](\\d{2})()(?: ?${MED})?(?![a-z\\d])`), new RegExp(`\\b${N}(?: y (media|cuarto))? ?${MED}(?![a-z\\d])`), new RegExp(`\\b${N} y (media|cuarto)(?![a-z\\d])`)];
const COREANA = /(오전|오후|아침|낮|저녁|밤)? ?(\d{1,2})시(?!간)(?: ?(반)| ?(\d{1,2})분)?(에)?/;
const SOBRA = /^(este|esta|this|이번|이번주|para|con|cita|unas|nails|de|del|el|la|a|y|por|for|with|on|book|the|예약|님|에)$/, NOSE = /\b(ayer|antier|anteayer|yesterday|proximo|proxima|siguiente|que viene|que entra|next|menos|horas?|hours?|cada|every|semanas?|weeks?)\b|어제|다음|지난/;

/** Sin comas, sin el punto de «jue.» y sin la partícula coreana pegada al día. */
const limpia = t => normal(t).replace(/[,;](?!\d)/g, ' ').replace(/(^| )(\p{L}{3,6})\.(?= |$)/gu, (m, a, w) => SEMANA.some(r => r.test(w)) ? a + w : m).replace(/(요일|오늘|내일|모레)(에는|에|날)(?= |$)/g, '$1').replace(/\s+/g, ' ').trim();
/** «acrílicas» y «acrílico» son lo mismo; «pedicura» y «pedicure», también. */
const raiz = w => w.replace(/[aeo]?s?$/, '');

/** Con el día sabido, la hora que cae dentro del horario; si no hay forma de saber, de 7 de la mañana a 6 de la tarde. */
function acomoda(s, d, h, m, med) {
  if (h > 12 || h === 0) return h * 60 + m;
  if (med) return (h % 12 + (/^(p|오후|낮|저녁|밤)|tarde|noche|afternoon|evening/.test(med) ? 12 : 0)) * 60 + m;
  const a = (h % 12) * 60 + m, j = jornada(s, d); if (j) for (const q of [a, a + 720]) if (q >= j[0] && q < j[1]) return q;
  return h < 7 || h === 12 ? a + 720 : a;
}

/** { n, d, h, srv, tel, q, dur, eq }, { duda } si hay algo de fecha u hora que no se entiende, o null si es solo un nombre. `d` es el día que se está viendo. */
export function lee(s, texto, d, t) { const r = analiza(s, texto, d, t); return r?.duda ? { duda: true, n: comienzo(texto) } : r; }
/** Aunque el día no se entienda, el nombre es lo que va antes de la primera fecha u hora. */
function comienzo(texto) {
  const l = texto.trim().split(/\s+/), f = l.findIndex(w => /\d/.test(w) || SEMANA.some(r => r.test(normal(w).replace(/[.,]/g, ''))) || NOSE.test(normal(w)) || LUEGO.some(([r]) => r.test(limpia(w))) || SEMANA.some(r => r.test(limpia(w)))), n = f < 0 ? l : l.slice(0, f);
  while (n.length && SOBRA.test(normal(n[0]))) n.shift(); while (n.length && SOBRA.test(normal(n.at(-1)))) n.pop(); return n.join(' ').replace(/[.,]+$/, '');
}
function analiza(s, texto, d, t) {
  let q = ' ' + limpia(texto) + ' ', h = null, m = 0, med = '', dia = null, dicho = false, tel = '', precio = 0, dur = 0, eq = '';
  const quita = r => { const k = r.exec(q); if (k) q = q.slice(0, k.index) + ' · ' + q.slice(k.index + k[0].length); return k; };
  const num = v => NUM[v] || +v, min = v => v === 'media' ? 30 : v === 'cuarto' ? 15 : +v || 0, duda = { duda: true };
  const fecha = (dd, mm) => { const a = +t.d.slice(0, 4); for (const y of [a, a + 1]) { const f = `${y}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`; if (Number.isNaN(Date.parse(f)) || new Date(f + 'T00:00:00Z').getUTCDate() !== +dd) continue; if (f >= t.d) return entre(t.d, f) > 330 ? null : f; } return null; };
  const delMes = n => { for (let z = 0; z < 62; z++) if (+mas(t.d, z).slice(8) === n) return mas(t.d, z); return null; };
  let k = quita(/\+?\d[\d-]*(?: \d{4})?(?= )(?<=\d[\d -]{6,})/); if (k) tel = k[0].replace(/\D/g, '');
  if ((k = quita(/(?<= )(?:c\$|q|\$|₩|₡) ?(\d[\d,]*(?:\.\d{1,2})?)(?= )/))) precio = +k[1].replace(/,/g, '');
  for (const p of equipo(s)) if (!eq && quita(new RegExp(` (?:con|with) ${normal(p.n).replace(/[^\p{L}\p{N} ]/gu, '.')}(?= )`, 'u'))) eq = p.id;
  // Fechas con mes: «28 de diciembre», «December 28», «12월 28일», «28/12»
  if ((k = quita(/(\d{1,2})월 ?(\d{1,2})일/))) { dia = fecha(+k[2], +k[1]); if (!dia) return duda; } else if ((k = quita(new RegExp(`(?:\\b(?:el|dia) )?\\b(\\d{1,2})(?:st|nd|rd|th)? (?:de |of )?(${MES})\\b`)))) { dia = fecha(+k[1], numMes(k[2])); if (!dia) return duda; } else if ((k = quita(new RegExp(`(?:\\bon )?\\b(${MES}) (\\d{1,2})(?:st|nd|rd|th)?\\b(?![:.]\\d| ?[ap]m)`)))) { dia = fecha(+k[2], numMes(k[1])); if (!dia) return duda; } else if ((k = quita(/(?<= )(\d{1,2})\/(\d{1,2})(?= )/))) { dia = s.cfg.lang === 'en' || s.cfg.lang === 'ko' ? fecha(+k[2], +k[1]) : fecha(+k[1], +k[2]); if (!dia) return duda; }
  if ((k = quita(FALTAN[0]))) { h = num(k[1]); m = -min(k[2]); med = k[3] || ''; } else if ((k = quita(FALTAN[1]))) { h = num(k[2]); m = -min(k[1]); med = k[3] || ''; } else if ((k = quita(COREANA))) { h = +k[2]; m = k[3] ? 30 : +k[4] || 0; med = k[1] || ''; } else if ((k = quita(HORAS[0]))) { h = num(k[1]); m = min(k[2] || k[3]); med = k[4] || ''; } else if ((k = quita(HORAS[1]))) { h = num(k[1]); m = min(k[2]); med = k[4] || ''; } else if ((k = quita(HORAS[2]))) { h = num(k[1]); m = min(k[2]); med = k[3]; } else if ((k = quita(HORAS[3]))) { h = num(k[1]); m = min(k[2]); }
  if ((k = quita(/(?<= )(\d{1,2})(?:[.,](5))? ?(?:horas?|hours?|hrs?|시간)( y media)?(?= )/))) dur = +k[1] * 60 + (k[2] || k[3] ? 30 : 0); if ((k = quita(/(?<= )(\d{1,3}) ?(?:min|minutos|minutes|mins|분)(?= )/))) dur += +k[1];
  if (h !== null) dicho = true;
  for (const [r, n] of LUEGO) if (dia === null && quita(r)) dia = mas(t.d, n);
  let p = q.split(' ').filter(Boolean); const nums = p.filter(w => /^\d{1,2}$/.test(w)).length, i = p.findLastIndex(w => SEMANA.some(r => r.test(w))); let exacto = dia !== null;
  if (i >= 0) {
    const w = SEMANA.findIndex(r => r.test(p[i])); if (dia) { if (diaSem(dia) === w) p[i] = '·'; else if (i) return duda; } else {
      dia = mas(t.d, (w - diaSem(t.d) + 7) % 7); p[i] = '·';
      if (/^\d{1,2}$/.test(p[i + 1]) && (h !== null || nums > 1)) { const e = delMes(+p[i + 1]); if (!e || diaSem(e) !== w) return duda; dia = e; exacto = true; p[i + 1] = '·'; }
    }
  } else if (!dia) { const e = p.findIndex((w, z) => /^(el|dia|on)$/.test(w) && /^\d{1,2}$/.test(p[z + 1])), z = p.findIndex(w => /^\d{1,2}일$/.test(w)); if (e >= 0) { dia = delMes(+p[e + 1]); p[e] = p[e + 1] = '·'; if (!dia) return duda; exacto = true; } else if (z >= 0) { dia = delMes(parseInt(p[z], 10)); p[z] = '·'; if (!dia) return duda; exacto = true; } }
  // Un número suelto es la hora solo si también se dijo el día: «Karla 2» puede ser un nombre
  if (h === null && dia) { const z = p.findIndex((w, y) => y && /^\d{1,2}$/.test(w) && +w < 24 && +w > 0); if (z > 0) { h = +p[z]; p[z] = '·'; } }
  if (!dia && !dicho) return NOSE.test(q) && /\d/.test(q) ? duda : null;
  if (h !== null && (h > 23 || m > 59 || m < -59) || NOSE.test(' ' + p.join(' ') + ' ')) return duda;
  // Servicios: el nombre completo en cualquier lugar, o su comienzo si no es la primera palabra
  const srv = []; let r = ' ' + p.join(' ') + ' ';
  for (const v of s.srv.filter(v => !v.off).sort((a, b) => b.n.length - a.n.length)) { const n = normal(v.n), en = r.indexOf(' ' + n + ' '); if (en >= 0) { srv.push(v.id); r = r.slice(0, en) + ' · ' + r.slice(en + n.length + 1); } }
  p = r.split(' ').filter(Boolean); p.forEach((w, z) => { if (!z || w.length < (/[가-힣]/.test(w) ? 1 : 3) || srv.length) return; const v = s.srv.find(v => !v.off && normal(v.n).startsWith(w)) || w.length > 4 && s.srv.find(v => !v.off && raiz(normal(v.n)) === raiz(w)); if (v) { srv.push(v.id); p[z] = '·'; } });
  // Lo que queda junto es el nombre, tal como se escribió. Si quedan dos pedazos, algo no se entendió
  const tramos = p.join(' ').split('·').map(z => { const w = z.trim().split(' ').filter(Boolean); while (w.length && SOBRA.test(w[0])) w.shift(); while (w.length && SOBRA.test(w.at(-1))) w.pop(); return w.join(' ').replace(/^[.,]+|[.,]+$/g, ''); }).filter(Boolean), nn = tramos[0] || '';
  if (tramos.length > 1 || /\d/.test(nn)) return duda;
  if (nn.split(' ').slice(1).some(w => SEMANA.some(r => r.test(w.replace(/[^\p{L}]/gu, ''))) || LUEGO.some(([r]) => r.test(w)))) return duda;
  if (h === 12 && /noche|저녁|밤/.test(med)) return duda; // ¿la de ese día o la del siguiente?
  const orig = texto.trim().split(/\s+/), larg = nn.split(' ').length; let n = nn; for (let z = 0; z + larg <= orig.length; z++) { const w = orig.slice(z, z + larg).join(' '); if (normal(w).replace(/[.,]/g, '') === nn.replace(/[.,]/g, '')) { n = w; break; } }
  n = n.replace(/[.,]+$/, '').replace(/^\p{Ll}/u, c => c.toUpperCase());
  let D = dia || d, H = h === null ? null : m < 0 ? acomoda(s, D, h, 0, med) + m : acomoda(s, D, h, m, med);
  if (H !== null && D === t.d && H < t.h - 5) { if (exacto) return duda; D = dia ? mas(D, 7) : mas(t.d, 1); }
  return D < t.d ? duda : { n, d: D, h: H, srv, tel, q: precio, dur, eq };
}

/* ---- Varias citas pegadas de un cuaderno o de WhatsApp ---- */
const VIENE = /^\s*(?:\[[^\]]{6,30}\]\s*[^:]{1,40}:|\d{1,2}[/.]\d{1,2}[/.]\d{2,4},?\s+\d{1,2}:\d{2}[^-]{0,8}-\s*[^:]{1,40}:)\s*/, VINETA = /^\s*(?:[-–•*·✓✅]+|\d{1,2}[).](?=\s))\s*/;
const RANGO = /^(\d{1,2})(?:[:.](\d{2}))?\s*(?:-|–|~|a|to)\s*(\d{1,2})(?:[:.](\d{2}))?(?=\s)(?!\s+de\s)/i;
/**
 * Una fila por cita, en el orden en que venían: { txt, d, h, n, srv, tel, q, dur } o { txt, falta: 'hora' | 'nombre' | 'nada' }.
 * Una línea que solo dice un día («Lunes 28») vale para las que siguen. `d` es el día si no se dice ninguno.
 */
export function leeVarias(s, texto, d, t) {
  const l = [], dias = []; let hoy = null;
  const titulo = f => { if (!/\p{L}|\//u.test(f) || lee(s, f, d, t)?.h != null) return null; const r = lee(s, `${f} 10:00`, d, { d: t.d, h: 0 }); return r && !r.duda && !r.n && !r.srv.length && !r.tel ? r : null; };
  const partes = texto.split(/\r?\n/).flatMap(q => { const w = q.replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(VIENE, '').replace(VINETA, '').trim(); return w.split(/[,;]\s*(?=\d{1,2}(?:[:.]\d\d)?\s*(?:[ap]\.?m\.?\s+)?(?!\s*(?:[ap]\.? ?m\b|de |y |h\b|hrs?\b|horas?\b|min))\s*\p{L}{2})/iu).reduce((a, z) => { if (a.length && !/\d/.test(a.at(-1))) a[a.length - 1] += ', ' + z; else a.push(z); return a; }, []); }).flatMap(q => { const k = /^([^:]{2,30}):\s+(?=\S)/.exec(q); return k && titulo(k[1]) ? [k[1], q.slice(k[0].length)] : [q]; }).map(q => q.trim()).filter(Boolean);
  for (const txt of partes) {
    const f = txt.replace(/\s*:$/, ''), tit = titulo(f);
    if (tit) {
      const suelto = !/\d/.test(f) && SEMANA.some(r => limpia(f).split(' ').some(w => r.test(w))); hoy = { d: tit.d, suelto };
      // «Lunes, martes, miércoles» escritos a media semana: los que quedan antes de hoy ya pasaron
      if (dias.length && hoy.d < dias.at(-1).d) for (const q of dias) if (q.suelto) q.d = mas(q.d, -7);
      dias.push(hoy); continue;
    }
    let q = f, dur = 0; const g = RANGO.exec(q);
    if (g) { const a = +g[1] * 60 + +(g[2] || 0), z = +g[3] * 60 + +(g[4] || 0), n = (z - a + 1440) % 720; if (n >= 10 && n <= 480 && +g[1] < 24 && +g[3] < 25) { dur = n; q = `${g[1]}:${g[2] || '00'}${q.slice(g[0].length)}`; } }
    const D = hoy?.d || d, T = hoy ? { d: D < t.d ? D : t.d, h: 0 } : t; let r = lee(s, q, D, T);
    if (!r) { const nums = q.match(/(?<![\d:./$])\b\d{1,2}\b(?![:./]?\d)/g) || []; if (nums.length === 1 && +nums[0] < 24) r = lee(s, q.replace(/(?<![\d:./$])\b(\d{1,2})\b(?![:./]?\d)/, '$1:00'), D, T); }
    if (!r || r.h == null && !r.duda) l.push({ txt, falta: 'hora' }); else if (r.duda) l.push({ txt, falta: 'nada' }); else if (!r.n) l.push({ txt, falta: 'nombre' });
    else l.push({ txt, ...r, dur: r.dur || dur, de: hoy && r.d === D ? hoy : null });
  }
  for (const c of l) if (c.de) { c.d = c.de.d; delete c.de; }
  return l;
}
