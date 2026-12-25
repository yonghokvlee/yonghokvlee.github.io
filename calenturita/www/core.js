// Reglas de Calenturita. Sin pantalla ni red: todo se puede probar con node.
// Las fuentes de cada regla están en docs/fuentes.md.
export const H = 36e5, DAY = 24 * H;
export const WHERE = ["axila", "frente", "oido", "boca", "recto"];
export const RED = ["conv", "dorm", "beber", "vomita", "resp", "cuello", "piel", "manchas", "seco", "sangre", "barriga", "irrit", "defensas", "manda"]; // manda: el médico los mandó a la emergencia
export const AMB = ["orina", "ronchas", "dolor", "peor", "preocupa"];

// Axila 37.5 (OPS, AIEPI). Recto, oído y frente 38, boca 37.8 (HealthyChildren).
export const feverAt = w => ({ axila: 37.5, boca: 37.8 })[w] || 38;
export const isTemp = e => e.k === "t";
export const isFever = e => isTemp(e) && (e.hot || e.v >= feverAt(e.w));

// Edad en meses. Solo se conoce el mes, así que se cuenta como si hubiera nacido el último día (la edad más baja posible).
export function ageMonths(b, now) {
  const [y, m] = b.split("-").map(Number), n = new Date(now);
  const last = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate();
  return Math.max(0, (n.getFullYear() - y) * 12 + n.getMonth() + 1 - m - (n.getDate() < last ? 1 : 0));
}

// "385" → 38.5 °C, "1013" → 101.3 °F → 38.5 °C. Devuelve null mientras falten números y {err} si no es posible.
export function parseTemp(d) {
  if (!/^\d{2,4}$/.test(d)) return null;
  const f = d[0] === "9" || d[0] === "1";
  if (d.length < (d[0] === "1" ? 3 : 2)) return null;
  let v = d[0] === "1" ? +d.slice(0, 3) + (d[3] ? d[3] / 10 : 0) : +d.slice(0, 2) + (d[2] ? d[2] / 10 : 0);
  if (d[0] !== "1" && d.length > 3) return { err: 1 };
  const shown = v;
  if (f) v = Math.round((v - 32) / 1.8 * 10) / 10;
  if (v < 33 || v > 43) return { err: 1 };
  return { v, f, shown };
}

const NORM = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
// Reconoce el ingrediente aunque escriban la marca.
export function ingredient(name) {
  const s = NORM(name || "");
  if (/aspirin|acetilsalic|아스피린/.test(s) || /아스피린/.test(name)) return "asp";
  if (/dipiron|metamizol|melubrina/.test(s)) return "dip";
  if (/acetamin|paracetam|panadol|tempra|tylenol|winasorb/.test(s) || /아세트아미노펜|타이레놀/.test(name)) return "ace";
  if (/ibuprof|advil|motrin/.test(s) || /이부프로펜|부루펜/.test(name)) return "ibu";
  // Mal escrito también cuenta ("asetaminofen", "ibuprofreno"): si no, se perdería el aviso de doble dosis.
  for (const p of s.split(/[^a-z]+/).map(SUENA)) for (const [m, l] of PARECE) if (l.some(x => p.length > 4 && lejos(p, x) <= (x.length < 8 ? 1 : 2))) return m;
  return "otra";
}
const SUENA = s => s.replace(/ph/g, "f").replace(/h/g, "").replace(/c(?=[ei])|z/g, "s").replace(/v/g, "b").replace(/y/g, "i").replace(/(.)\1/g, "$1");
const PARECE = [["ace", ["asetaminofen", "parasetamol", "panadol", "tempra", "tilenol", "winasorb"]], ["ibu", ["ibuprofeno", "adbil", "motrin"]], ["asp", ["aspirina"]], ["dip", ["dipirona", "metamisol"]]];
function lejos(a, b) {
  let r = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j - 1] + 1, r[j] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = n; }
  return r[b.length];
}
const AINE = /diclof|catafla|voltar|naprox|ketopro|ketorol|nimesul|piroxic|meloxic|mefenam/;
export const aine = n => AINE.test(NORM(n || ""));
const sameMed = (a, b) => a.m === b.m && (a.m !== "otra" || NORM(a.n || "") === NORM(b.n || ""));
export const medKey = e => (e.m === "otra" ? "otra:" + NORM(e.n || "") : e.m);

export const sorted = log => [...log].sort((a, b) => a.t - b.t);
// Un episodio termina cuando la familia lo cierra o tras 72 horas sin anotar nada.
export function episodes(log) {
  const out = []; let cur = null;
  for (const e of sorted(log)) {
    if (!cur || e.t - cur[cur.length - 1].t > 72 * H) { cur = []; out.push(cur); }
    cur.push(e); if (e.k === "fin") cur = null;
  }
  return out.filter(x => x.some(e => e.k !== "fin"));
}
export function current(log, now) {
  const ep = episodes(log.filter(e => e.t <= now + 6e4)).pop();
  return !ep || ep[ep.length - 1].k === "fin" || now - ep[ep.length - 1].t > 72 * H ? null : ep;
}

// Desde cuándo tiene calentura. Solo se corta si pasó más de 24 horas sin calentura y hay una medida que lo muestre: un día sin anotar no es un día sin calentura.
export function feverSpan(ep, now) {
  const f = ep.filter(isFever); if (!f.length) return null;
  let a = f.length - 1; while (a > 0 && !(f[a].t - f[a - 1].t > DAY && ep.some(e => isTemp(e) && !isFever(e) && e.t > f[a - 1].t && e.t < f[a].t))) a--;
  const last = f[f.length - 1], temps = ep.filter(isTemp), open = temps[temps.length - 1] === last && now - last.t <= DAY;
  const since = ep.filter(e => e.k === "since").pop();
  const from = since && a === 0 ? Math.min(since.from, f[0].t) : f[a].t;
  return { from, first: f[a].t, aprox: from < f[a].t, last: last.t, hours: ((open ? now : last.t) - from) / H };
}

// Se le había quitado más de 24 horas (con una medida sin calentura o el episodio cerrado) y le volvió en menos de una semana.
export function volvio(log, t, now) {
  const l = sorted(log).filter(e => e.t < t && e.t <= now), f = l.filter(isFever).pop();
  return !!f && t - f.t > DAY && t - f.t <= 7 * DAY && l.some(e => e.t > f.t && (e.k === "fin" || (isTemp(e) && !isFever(e))));
}
// Horas que anotó la familia. El ibuprofeno nunca baja de 6 (HealthyChildren: cada 6 a 8 horas).
export const horas = (kid, key) => { const h = kid.iv?.[key] || 0; return h && key === "ibu" ? Math.max(6, h) : h; };
// Veces en 24 horas: acetaminofén 4, ibuprofeno 3 (NHS).
export const TOPE = { ace: 4, ibu: 3 };

// Lo mínimo entre dos dosis de lo mismo: acetaminofén 4 horas (NHS), ibuprofeno 6 (HealthyChildren), y lo que anotó la familia para las demás.
const MIN = { ace: 4, ibu: 6 };
// ¿Esta dosis se dio antes de tiempo o pasó de las veces que caben en 24 horas?
export function pronto(kid, e) {
  const x = kid.log.filter(o => o !== e && o.k === "m" && sameMed(o, e) && o.t <= e.t && e.t - o.t < DAY && (o.t < e.t || o.i < e.i)), min = MIN[e.m] || horas(kid, medKey(e)) || 0;
  return x.some(o => e.t - o.t < min * H - 10 * 6e4) || x.length >= (TOPE[e.m] || 99);
}
// Mililitros escritos, si se entienden ("5 ml", "7.5", "10cc").
export const ml = q => { const m = (q || "").replace(",", ".").match(/(\d+(?:\.\d+)?)\s*(?:ml|cc|밀리|$)/i); return m && !/mg/i.test(q) ? +m[1] : 0; };
// Medicinas que ya se dieron de más o que no debían darse. La alerta sigue en pantalla hasta que lo vea el médico, se corrija o termine el episodio.
export function deMas(kid, desde, now) {
  const l = kid.log.filter(e => e.k === "m" && e.t > desde && e.t <= now + 6e4 && now - e.t < 3 * DAY), age = ageMonths(kid.b, now), w = new Set();
  for (const e of l) {
    if (pronto(kid, e)) w.add("demas");
    if (["ace", "ibu"].includes(e.m) && ml(e.q) > 30) w.add("mucho");
    if (desde) continue; // Ya lo vio un médico: pudo recetarla.
    if (age < 3) w.add("medbebe"); else if (e.m === "ibu" && age < 6) w.add("ibu6");
    if (e.m === "asp") w.add("aspirina");
  }
  return [...w];
}

// Nivel: rojo (vaya ya), ambar (consulte hoy), verde (cuidado en casa), bajo (bajó: 48 h de vigilancia), nada.
export function assess(kid, now) {
  const ep = current(kid.log, now); if (!ep) return { level: "nada", why: [] };
  const age = ageMonths(kid.b, now), doc = ep.filter(e => e.k === "doc").pop(), after = doc ? ep.filter(e => e.t > doc.t) : ep;
  const red = [], amb = [], temps = after.filter(isTemp), day = temps.filter(e => now - e.t <= DAY), last = temps[temps.length - 1];
  const checks = after.filter(e => e.k === "s"), chk = checks[checks.length - 1];
  if (chk) for (const s of chk.s) (RED.includes(s) ? red : amb).push(s);
  // Una convulsión sigue siendo motivo de consulta aunque ya haya pasado.
  if (checks.some(c => c.s.includes("conv")) && !red.includes("conv")) red.push("conv");
  // Lo del bebé no caduca solo: sigue hasta que lo vea un médico o termine el episodio.
  if (age < 3 && after.some(isFever)) red.push("bebe");
  if (age < 60 && last && !last.hot && last.v < 36 && now - last.t <= DAY) red.push("frio"); else if (age < 3 && day.some(e => !e.hot && e.v < 36)) red.push("frio");
  // La consulta no borra los 40 de antes: si después vuelve a llegar, es "varias veces".
  const high = day.filter(e => e.v >= 40).length, todas = ep.filter(e => isTemp(e) && e.v >= 40 && now - e.t <= DAY).length;
  if (high && todas > 1) red.push("alta2"); else if (high) amb.push("alta1");
  if (age >= 3 && age < 6) { if (after.some(e => e.v >= 39)) red.push("bebe39"); else if (after.some(isFever)) amb.push("bebe6"); }
  const span = feverSpan(ep, now);
  if (span && !doc) { if (age < 24 ? span.hours >= 24 : span.hours > 72) amb.push(age < 24 ? "dur24" : "dur72"); }
  if (span && doc && span.last > doc.t + 48 * H) amb.push("sigue");
  const lastAll = ep.filter(isTemp).pop(), vuelve = lastAll && isFever(lastAll) && span && volvio(kid.log, span.first, now);
  if (vuelve && !(doc && doc.t >= span.first)) amb.push("volvio");
  amb.unshift(...deMas(kid, doc?.t || 0, now));
  const low = lastAll && !isFever(lastAll) && span && now - span.last <= 72 * H;
  return { level: red.length ? "rojo" : amb.length ? "ambar" : low ? "bajo" : lastAll && isFever(lastAll) ? "verde" : "nada", why: [...red, ...amb], low: !!low, doc: !!doc, chk, docT: doc?.t || 0, hosp: !!doc && doc.r === 3 && !after.some(e => e.t > doc.t), antes: doc ? (ep.filter(e => e.k === "s" && e.t <= doc.t).pop()?.s || []).filter(s => RED.includes(s) && s !== "manda") : [], span, age, last: lastAll, ep };
}

// Última dosis de cada medicina en el episodio, con el tiempo pasado y las veces en 24 horas corridas (no desde medianoche).
export function meds(kid, now) {
  const m = new Map();
  for (const e of sorted(kid.log)) if (e.k === "m" && e.t <= now + 6e4 && now - e.t <= 72 * H) m.set(medKey(e), e);
  return [...m].map(([key, e]) => {
    const iv = horas(kid, key);
    return { key, e, ago: now - e.t, iv, next: iv ? e.t + iv * H : 0, n24: kid.log.filter(x => x.k === "m" && medKey(x) === key && x.t <= now + 6e4 && now - x.t < DAY).length };
  }).sort((a, b) => b.e.t - a.e.t);
}

// Avisos ANTES de anotar una medicina. "alto" pide confirmar; "ojo" solo informa.
export function medWarnings(kid, d, now) {
  const w = [], t = d.t ?? now, age = ageMonths(kid.b, now), iv = horas(kid, medKey(d));
  const others = kid.log.filter(e => e.k === "m" && e.i !== d.i);
  const near = others.filter(e => sameMed(e, d)).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0];
  if (near) { const gap = Math.abs(near.t - t); if (gap < (iv || 24) * H - 6e4) w.push({ id: iv ? "antes" : "reciente", hi: 1, gap, at: near.t, iv }); }
  const n = others.filter(e => sameMed(e, d) && e.t <= t && t - e.t < DAY).length; if (n >= TOPE[d.m]) w.push({ id: "tope", hi: 1, n });
  if (d.m === "asp") w.push({ id: "aspirina", hi: 1 });
  if (d.m === "dip") w.push({ id: "dipirona", hi: 1 });
  if (age < 3) w.push({ id: "bebe", hi: 1 });
  else if (d.m === "ibu" && age < 6) w.push({ id: "ibu6", hi: 1 });
  if (d.m === "ibu") w.push({ id: "dengue", hi: 1 });
  const cerca = f => others.filter(e => f(e) && Math.abs(e.t - t) < DAY).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0], alt = ["ace", "ibu"].includes(d.m) && cerca(e => ["ace", "ibu"].includes(e.m) && e.m !== d.m);
  if (alt) w.push({ id: "alternar", hi: 1, con: alt, at: alt.t });
  // Diclofenaco, naproxeno y parecidos: de la familia del ibuprofeno.
  const esAine = d.m === "otra" && aine(d.n), par = esAine && cerca(e => e.m === "ibu"); if (esAine) w.push({ id: "aine", hi: 1, ...(par ? { con: par, at: par.t } : {}) });
  const con = !esAine && cerca(e => (d.m === "otra" ? e.m === "ace" : d.m === "ace" && e.m === "otra" && !aine(e.n)));
  if (con) w.push({ id: "mezcla", hi: 1, con, at: con.t }); else if (d.m === "otra" && !esAine) w.push({ id: "mezcla" });
  return w;
}

// Paquete para pasar el registro a otra persona. Va después de # y no llega a ningún servidor.
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const un64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
export const pack = (kid, now) => b64(JSON.stringify({ id: kid.id, n: kid.n, b: kid.b, r: kid.r, rt: kid.rt, iv: kid.iv, log: (current(kid.log, now) || []) }));
const num = (x, a, b) => typeof x === "number" && isFinite(x) && x >= a && x <= b, str = (x, n) => (typeof x === "string" ? x.slice(0, n) : "");
export function cleanEntry(e, now) {
  if (!e || typeof e !== "object" || !/^[a-z0-9]{1,24}$/.test(e.i) || !num(e.t, 1.5e12, now + 6e5)) return null;
  const o = { i: e.i, t: e.t, k: e.k }; if (num(e.u, 1.5e12, now + 6e5)) o.u = e.u;
  if (e.k === "t") { o.w = WHERE.includes(e.w) ? e.w : "axila"; if (e.hot === 1) o.hot = 1; else if (num(e.v, 33, 43)) o.v = e.v; else return null; }
  else if (e.k === "m") { if (!["ace", "ibu", "asp", "dip", "otra"].includes(e.m)) return null; o.m = e.m; o.n = str(e.n, 40); o.q = str(e.q, 40); }
  else if (e.k === "s") { if (!Array.isArray(e.s)) return null; o.s = e.s.filter(x => RED.includes(x) || AMB.includes(x)); }
  else if (e.k === "since") { if (!num(e.from, 1.5e12, now + 6e5)) return null; o.from = e.from; if (num(e.q, 0, 4)) o.q = Math.round(e.q); }
  else if (e.k === "n") o.x = str(e.x, 200);
  else if (e.k === "doc") { if (e.r === 0 || e.r === 3) o.r = e.r; }
  else if (!["fin"].includes(e.k)) return null;
  return o;
}
export function unpack(s, now) {
  try {
    const k = JSON.parse(un64(s)); if (!/^[a-z0-9]{1,24}$/.test(k.id) || !/^20\d\d-(0[1-9]|1[0-2])$/.test(k.b) || !Array.isArray(k.log)) return null;
    const iv = {}; for (const [m, h] of Object.entries(k.iv || {}).slice(0, 20)) if (num(h, 1, 48)) iv[m.slice(0, 60)] = h;
    return { id: k.id, n: str(k.n, 24), b: k.b, ...(num(k.r, 0, 4) && num(k.rt, 1.5e12, now + 6e5) ? { r: Math.round(k.r), rt: k.rt } : {}), iv, log: k.log.slice(0, 500).map(e => cleanEntry(e, now)).filter(Boolean) };
  } catch { return null; }
}
// Última cantidad anotada de la misma medicina, para no escribirla otra vez.
export const lastQty = (log, m, n = "") => sorted(log).filter(e => e.k === "m" && e.q && medKey(e) === medKey({ m, n })).pop()?.q || "";
export function merge(kids, k) {
  const old = kids.find(x => x.id === k.id); if (!old) return [...kids, k];
  // La misma anotación corregida en dos teléfonos: queda la corrección más reciente.
  const m = new Map(old.log.map(e => [e.i, e])); for (const e of k.log) if (!m.has(e.i) || (e.u || 0) > (m.get(e.i).u || 0)) m.set(e.i, e);
  return kids.map(x => (x === old ? { ...old, iv: { ...k.iv, ...old.iv }, log: sorted([...m.values()]) } : x));
}
