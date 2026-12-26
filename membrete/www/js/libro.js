// El libro: todo lo que la persona ha escrito. Si el archivo se daña, se rescata lo que se pueda leer y lo dañado se guarda aparte.
import { MONEDAS } from './core.js';
import { HOJA } from './textos.js';

export const sana = d => !!(d && typeof d.id === 'string' && /^\w+$/.test(d.id) && ['cot', 'rec'].includes(d.tipo) && Number.isInteger(d.num) && /^\d{4}-\d\d-\d\d$/.test(d.fecha) && d.cli && typeof d.cli.n === 'string' && Array.isArray(d.lineas) && d.lineas.every(l => l && typeof l.d === 'string' && (l.p == null || Number.isInteger(l.p) && l.p >= 0) && (l.c === undefined || typeof l.c === 'number' && l.c > 0)) && (Number.isInteger(d.monto) || d.monto == null && !(d.tipo === 'rec' && (d.env || d.hecho))) && (d.desc == null || typeof d.desc === 'number' && d.desc >= 0) && d.c && typeof d.c === 'object' && HOJA[d.idioma] && MONEDAS[d.mon]);
const plazoSano = (k, v) => k === 'ant' ? typeof v === 'number' && v > 0 && v <= 100 || Number.isInteger(v?.m) && v.m > 0 : v && (typeof v.t === 'string' || typeof v.f === 'string' && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v.f) || Number.isInteger(v.n) && 'dsmai'.includes(v.u) && v.u);
// Lo secundario que no se entienda se quita, para que la hoja abra. Devuelve si quitó algo que sale en la hoja
function alisar(d) {
  let toco = false; for (const k of Object.keys(d.c)) if (d.c[k] != null && !plazoSano(k, d.c[k])) { delete d.c[k]; toco = true; }
  if (d.hist) { const n = d.hist.length; d.hist = Array.isArray(d.hist) ? d.hist.filter(x => { try { return sana(JSON.parse(x.h)); } catch { return false; } }) : []; if (d.hist.length !== n) toco = true; }
  if (d.fotos && !(Array.isArray(d.fotos) && d.fotos.every(k => typeof k === 'string'))) delete d.fotos;
  if (d.acepta && !Array.isArray(d.acepta.tr)) d.acepta = null;
  return toco;
}
// Dónde termina el objeto que empieza en i, sin confundirse con las llaves que van dentro de un texto; -1 si está cortado
function hasta(s, i) {
  let n = 0, txt = false;
  for (let k = i; k < s.length; k++) { const c = s[k]; if (txt) { if (c === '\\') k++; else if (c === '"') txt = false; } else if (c === '"') txt = true; else if (c === '{' || c === '[') n++; else if ((c === '}' || c === ']') && !--n) return k + 1; }
  return -1;
}
const pieza = (s, i) => { const f = i < 0 ? -1 : hasta(s, i); if (f < 0) return null; try { return JSON.parse(s.slice(i, f)); } catch { return null; } };
const parte = (s, k) => { const i = s.indexOf(`"${k}":{`); return i < 0 ? null : pieza(s, i + k.length + 3); };
const INICIO = /\{"id":"(\w+)","tipo":"(?:cot|rec)"/g;
// Un archivo cortado o con un pedazo ilegible: se sacan una por una las hojas que siguen enteras
function pescar(s) {
  const docs = [...s.matchAll(INICIO)].map(m => pieza(s, m.index)).filter(Boolean), x = { docs };
  for (const k of ['neg', 'sig', 'precios']) { const v = parte(s, k); if (v) x[k] = v; }
  for (const k of ['idioma', 'mon']) { const m = s.match(new RegExp(`^.{0,200}?"${k}":"(\\w+)"`)); if (m) x[k] = m[1]; }
  return x;
}
function leerlo(s) {
  if (!s) return null; let x = null, entero = true; try { x = JSON.parse(s); } catch { entero = false; }
  if (!entero) x = pescar(s); if (!x || typeof x !== 'object' || !Array.isArray(x.docs)) { if (!entero) return null; x = { ...(x && typeof x === 'object' ? x : {}), docs: [] }; entero = false; }
  const vistos = new Map(); let malas = 0; for (const d of x.docs) if (!sana(d)) malas++; else { if (alisar(d)) malas++; const o = vistos.get(d.id); if (o) malas++; if (!o || o.mod < d.mod) vistos.set(d.id, d); } const docs = [...vistos.values()];
  const neg = x.neg && typeof x.neg === 'object' && typeof x.neg.nombre === 'string' ? x.neg : null;
  return { x, docs, neg, entero, bien: entero && !malas && !!neg };
}
// s: lo guardado. copias: las versiones que se guardan aparte, de la más nueva a la más vieja.
// Devuelve null si no hay nada, o { x, bien, n, faltan }: bien = el archivo abrió completo; faltan = hojas que se sabe que no volvieron
export function abrirLibro(s, copias = []) {
  const p = leerlo(s); if (p?.bien) return { x: p.x, bien: true };
  const cs = copias.map(leerlo).filter(Boolean); if (!s && !cs.length) return null;
  const todas = [p, ...cs].filter(Boolean), m = new Map(p?.docs.map(d => [d.id, d])), nombradas = new Set(s ? [...s.matchAll(INICIO)].map(a => a[1]) : []);
  // Si el archivo principal abrió, él manda: de la copia solo vuelven las hojas que en él salieron dañadas. Si no abrió, vuelve la copia más nueva entera
  let primera = !p?.entero;
  for (const c of cs) { for (const d of c.docs) if ((primera || nombradas.has(d.id)) && (!m.has(d.id) || m.get(d.id).mod < d.mod)) m.set(d.id, d); if (c.entero) primera = false; }
  const de = k => todas.find(a => a.x[k] != null)?.x[k], x = { docs: [...m.values()] }; for (const k of ['idioma', 'hojaIdioma', 'mon', 'listo', 'v']) if (de(k) != null) x[k] = de(k);
  if (!HOJA[x.idioma]) delete x.idioma; if (!HOJA[x.hojaIdioma]) delete x.hojaIdioma; if (!MONEDAS[x.mon]) delete x.mon;
  x.neg = todas.find(a => a.neg?.nombre)?.neg || {}; const pr = de('precios'); x.precios = pr && typeof pr === 'object' ? pr : {};
  x.sig = {}; for (const k of ['cot', 'rec']) x.sig[k] = Math.max(1, ...todas.map(a => a.x.sig?.[k] | 0), ...x.docs.filter(d => d.tipo === k).map(d => d.num + 1));
  if (x.docs.length || x.neg.nombre) x.listo = 1;
  return { x, bien: false, n: x.docs.length, faltan: [...nombradas].filter(i => !m.has(i)).length };
}
