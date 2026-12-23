// Motor de Pasito: elige actividades. Sin red, sin DOM. Lo usan la app y la simulación.
import { A } from "./data-a.js";
import { B } from "./data-b.js";
import { C } from "./data-c.js";
import { EN } from "./data-en.js";
export const AREAS = ["len", "sen", "aba", "soc", "mot", "auto"];
export const MATS = ["ropa", "cuchara", "vasos", "cobija", "calcetin", "caja", "papel", "crayon", "almohada", "silla", "olla", "palangana", "fruta", "masa", "botella", "tapitas", "ganchos", "cepillo"];
export const BASIC = ["ropa", "cuchara", "vasos", "cobija"];
export const ACTS = [...A, ...B, ...C].map(([id, area, step, icon, min, mats, tags, es, ko, en]) => ({
  id, area, step, icon, min, mats, tags: tags.filter(t => t[0] !== "+"), likes: tags.filter(t => t[0] === "+").map(t => t.slice(1)), es, ko, en: en || EN[id],
}));
export const BY = Object.fromEntries(ACTS.map(a => [a.id, a]));

// Pesos ajustables: la simulación larga los busca.
export const W = {
  prio: 1.87, gap: 0.6, floor: 0.9, stepOk: 4.1, stepNear: 1.3, like: 0.6, enjoyed: 0.6, refused: 1.5,
  fresh: 4.8, practice: 1.4, practiceMin: 2, practiceMax: 8, fun: .5, funFirst: 4, easyStart: 0.6, trust: 0.5, grow: 0.01,
};
// Diversión, leída actividad por actividad (docs/재미.md): 3 da risa o ganas de repetir, 1 se siente tarea. Las demás, 2.
const FUN3 = "len-animales len-calcetin len-adivina sen-taquito sen-masa sen-agua sen-camino sen-espalda sen-oso aba-imita aba-semaforo aba-simon soc-cucu soc-cosquillas soc-pausa soc-tienda soc-torre soc-espejo soc-comidita mot-rasga mot-tunel mot-tira mot-animales mot-linea mot-baila mot-estatua auto-calcetines auto-refa auto-sirvo".split(" ");
const FUN1 = "len-masuna aba-primero aba-termina soc-gracias auto-manos auto-cuchara auto-orden mot-sigue".split(" ");
export const fun = id => FUN3.includes(id) ? 3 : FUN1.includes(id) ? 1 : 2;
const COND = {
  delay: { len: .5 }, autism: { len: .4, soc: .6, sen: .3 }, adhd: { aba: .6, sen: .5, mot: .3 }, dd: { auto: .6, mot: .4, len: .2 },
};

export const dayNum = iso => Math.round(Date.parse(iso + "T00:00:00Z") / 864e5);
export const isoOf = n => new Date(n * 864e5).toISOString().slice(0, 10);
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

// Seguridad primero: estas reglas nunca se relajan.
export function safe(a, c) {
  const t = a.tags, f = c.flags || {};
  if (t.includes("small") && (c.ageM < 36 || f.mouth)) return false;
  if (t.includes("water") && f.seizure) return false;
  if ((t.includes("walk") || t.includes("jump")) && f.nowalk) return false;
  if (t.includes("crawl") && f.nowalk) return false;
  if (t.includes("hear") && f.nohear) return false;
  if (t.includes("see") && f.nosee) return false;
  if (t.includes("hands") && f.nohands) return false;
  if (t.includes("face") && c.ageM < 18) return false;
  return true;
}
// Perfil inicial con solo edad y meta: un paso prudente que el motor corrige con cada resultado.
export function startChild(ageM, prio, flags) {
  const s = ageM < 36 ? 1 : 2, start = Object.fromEntries(AREAS.map(k => [k, s]));
  return { ageM, cond: ["delay"], start, prio, flags, mats: DEFAULT_MATS.slice(), min: 5, when: null, likes: [], name: "" };
}
export const DEFAULT_MATS = ["calcetin", "caja", "papel", "crayon", "almohada", "silla", "olla", "palangana", "fruta", "masa", "cepillo", "botella"];
export const extraMats = a => a.mats.filter(m => !BASIC.includes(m));
export const hasMats = (a, c) => a.mats.every(m => BASIC.includes(m) || c.mats.includes(m));

export function need(c, w = W) {
  const exp = c.ageM < 24 ? 1.3 : c.ageM < 42 ? 2 : 3;
  const s = {};
  for (const k of AREAS) {
    s[k] = w.floor + w.gap * Math.max(0, exp - (c.start[k] ?? 2));
    for (const d of c.cond) s[k] += (COND[d] || {})[k] || 0;
    if (c.prio === k) s[k] += w.prio;
  }
  const sum = AREAS.reduce((n, k) => n + s[k], 0);
  for (const k of AREAS) s[k] = Math.max(.085, s[k] / sum);
  return s;
}

// Paso actual por área: parte de lo que dijo la familia (creencia inicial) y lo corrige con cada resultado.
// r: 0 no quiso, 1 mucha ayuda, 2 poca ayuda, 3 solito. LIK[distancia][r]: qué tan probable es cada resultado (supuesto).
const LIK = { "-2": [.1, .05, .15, .7], "-1": [.12, .08, .25, .55], 0: [.15, .25, .4, .2], 1: [.3, .45, .2, .05], 2: [.5, .4, .08, .02] };
export function steps(c, log, w = W) {
  const out = {};
  for (const k of AREAS) {
    const s0 = c.start[k] ?? 2;
    let p = [1, 2, 3].map(s => s === s0 ? w.trust : (1 - w.trust) / (Math.abs(s - s0) === 1 ? 1.5 : 4));
    for (const e of log) {
      if (e.chk === k) { p = p.map((v, i) => v * (i + 1 === e.lv ? .74 : .13)); const z = p[0] + p[1] + p[2]; p = p.map(v => v / z); continue; }
      const a = BY[e.id];
      if (!a || a.area !== k || e.r == null || e.micro) continue;
      p = p.map((v, i) => v * Math.pow(LIK[a.step - (i + 1)][e.r], e.r === 0 ? .4 : 1));
      const z = p[0] + p[1] + p[2]; p = p.map(v => v / z);
      p = [p[0] * (1 - w.grow), p[1] * (1 - w.grow) + p[0] * w.grow, p[2] + p[1] * w.grow];
    }
    out[k] = p.indexOf(Math.max(...p)) + 1;
  }
  return out;
}

// Repaso: cada 4 días con actividad, una pregunta de un toque sobre el área que lleva más tiempo sin revisar.
export function checkDue(c, log, today) {
  const ch = log.filter(e => e.chk), last = ch.length ? ch[ch.length - 1].d : -1;
  if (new Set(log.filter(e => e.r != null && e.d > last).map(e => e.d)).size < 4 || last === today) return null;
  const ks = ["len", "soc", "aba", "mot", "auto"], when = k => { const h = ch.filter(e => e.chk === k); return h.length ? h[h.length - 1].d : 0; };
  return ks.sort((a, b) => when(a) - when(b) || (b === c.prio) - (a === c.prio))[0];
}

// Días difíciles: tras dos días sin abrir, o dos de las últimas cinco en versión corta, la de 2 minutos pasa a ser la principal.
export function shortDay(log, today) {
  const l = log.filter(e => e.r != null && e.d < today); if (!l.length) return false;
  return today - l[l.length - 1].d >= 3 || l.slice(-5).filter(e => e.micro).length >= 2;
}

function rank(area, c, log, today, st, ban, w, salt) {
  const list = ACTS.filter(a => a.area === area && !ban.has(a.id) && safe(a, c) && hasMats(a, c) && a.min <= Math.max(5, c.min));
  const first = log.filter(e => e.r != null).length < 3;
  return list.map(a => {
    const h = log.filter(e => e.id === a.id), last = h[h.length - 1];
    const ago = last ? today - last.d : 99, gap = Math.abs(a.step - st[area]);
    let s = gap === 0 ? w.stepOk : gap === 1 ? w.stepNear * (a.step < st[area] ? 1 : .5) : -2;
    s += w.fresh * Math.min(1, ago / 14);
    s += w.like * a.likes.filter(l => (c.likes || []).includes(l)).length;
    if (a.tags.includes("loud") && c.flags?.noise) s -= 2;
    if (a.tags.includes("messy") && c.flags?.touch) s -= 2;
    if (last) {
      if (last.r === 0) s -= w.refused;
      if ((last.r === 1 || last.r === 2) && ago >= w.practiceMin && ago <= w.practiceMax) s += w.practice;
      if (last.r === 3 && a.step < st[area]) s -= 1;
      if (last.fun) s += w.enjoyed;
    }
    s += (fun(a.id) - 2) * (first ? w.funFirst ?? 4 : w.fun ?? .5);
    if (first) s += w.easyStart * ((a.min <= 5 ? 1 : 0) + (a.mats.every(m => BASIC.includes(m)) ? .7 : 0));
    return { a, s: s + hash(a.id + today + salt) * .8 };
  }).sort((x, y) => y.s - x.s);
}

export function planDay(c, log, today, w = W, salt = "") {
  const st = steps(c, log, w), share = need(c, w);
  const mains = log.filter(e => e.main && e.d < today).slice(-13);
  const off = Object.entries(c.no || {}).filter(([, d]) => d >= today).map(([id]) => id); // lo que la familia pidió cambiar, hasta esa fecha
  const ban = new Set([...off, ...log.filter(e => e.d >= today - 1 && e.d < today).map(e => e.id)]);
  const n = mains.length + 1;
  const lastArea = mains.length ? BY[mains[mains.length - 1].id]?.area : null;
  const order = AREAS.map(k => {
    const cnt = mains.filter(e => BY[e.id]?.area === k).length;
    return { k, v: share[k] * n - cnt - (k === lastArea ? .6 : 0) + hash(k + today + salt) * .05 };
  }).sort((x, y) => y.v - x.v).map(x => x.k);
  let main = null;
  for (const tol of [1, 9]) {
    for (const k of order) {
      const r = rank(k, c, log, today, st, ban, w, salt).filter(x => Math.abs(x.a.step - st[k]) < tol + (tol === 1 ? .1 : 0));
      if (r.length) { main = r[0].a; break; }
    }
    if (main) break;
  }
  if (!main) { ban.clear(); for (const k of order) { const r = rank(k, c, log, today, st, ban, w, salt); if (r.length) { main = r[0].a; break; } } }
  // Extra 1: algo que ya practicó con ayuda. Extra 2: otra área.
  ban.add(main.id);
  const due = [...new Set(log.filter(e => e.r === 1 || e.r === 2).map(e => e.id))]
    .map(id => { const h = log.filter(e => e.id === id); return { a: BY[id], last: h[h.length - 1] }; })
    .filter(x => x.a && !ban.has(x.a.id) && x.last.r !== 3 && x.last.r !== 0 && today - x.last.d >= w.practiceMin && today - x.last.d <= 10 && safe(x.a, c) && hasMats(x.a, c))
    .sort((x, y) => x.last.d - y.last.d);
  const extra = [];
  const flojo = () => [main, ...extra].some(a => fun(a.id) === 1); // como mucho una tarea sin gracia al día
  const d0 = due.find(x => !flojo() || fun(x.a.id) > 1); if (d0) { extra.push(d0.a); ban.add(d0.a.id); }
  // Los juegos que siguen usan solo lo básico de la casa: nadie se levanta a buscar cosas a medio juego.
  for (const k of order) {
    if (extra.length >= 2) break;
    if (k === main.area || extra.some(e => e.area === k)) continue;
    const g = rank(k, c, log, today, st, ban, w, salt).filter(x => !extraMats(x.a).length && (!flojo() || fun(x.a.id) > 1));
    if (g.length) { extra.push(g[0].a); ban.add(g[0].a.id); }
  }
  for (const k of [...order, ...order]) { if (extra.length >= 2) break; const r = rank(k, c, log, today, st, ban, w, salt), g = r.find(x => !extraMats(x.a).length) || r[0]; if (g) { extra.push(g.a); ban.add(g.a.id); } } // siempre hay tres juegos
  if (extra.length === 2 && extra[1].likes.includes("move") && !extra[0].likes.includes("move")) extra.reverse(); // el cierre, más tranquilo
  return { main: main.id, extra: extra.map(a => a.id), steps: st };
}

// Semana de muestra: supone que cada día sale "con poca ayuda".
export function planWeek(c, log, today, w = W) {
  const l = log.slice(), out = [];
  for (let i = 0; i < 7; i++) {
    const p = planDay(c, l, today + i, w);
    out.push({ d: today + i, ...p });
    l.push({ d: today + i, id: p.main, r: 2, main: true });
  }
  return out;
}

export function stats(log, today) {
  const done = log.filter(e => e.r != null);
  const days = [...new Set(done.map(e => e.d))];
  const week = done.filter(e => e.d > today - 7);
  return {
    total: done.length, days: days.length,
    weekDays: new Set(week.map(e => e.d)).size, weekMin: week.reduce((n, e) => n + (e.min || 0), 0),
  };
}
// Racha: cuenta días con actividad. Un día perdido no la rompe; dos seguidos sí.
export function streak(log, today) {
  const days = [...new Set(log.filter(e => e.r != null).map(e => e.d))].sort((a, b) => b - a);
  let n = 0, prev = today;
  for (const d of days) { if (prev - d > 2) break; n++; prev = d; }
  return n;
}
// Compara la primera semana con la última: señales vistas por actividad.
export function change(log, today) {
  const done = log.filter(e => e.r != null && !e.micro); if (!done.length) return null;
  const f = done[0].d; if (today - f < 10) return null;
  const A1 = done.filter(e => e.d < f + 7), B1 = done.filter(e => e.d > today - 7); if (A1.length < 3 || B1.length < 3) return null;
  const alone = l => l.filter(e => e.r >= 2).length, sg = l => l.reduce((n, e) => n + (e.signs || []).length, 0);
  return { a: [alone(A1), A1.length, sg(A1)], b: [alone(B1), B1.length, sg(B1)] };
}
// Juegos que hoy salen con menos ayuda que la primera vez.
export function mejoras(log) {
  const m = {};
  for (const e of log) if (e.r != null && !e.micro && BY[e.id]) (m[e.id] ||= []).push(e);
  return Object.entries(m).filter(([, l]) => l.length > 1 && l[l.length - 1].r > l[0].r).map(([id, l]) => ({ id, de: l[0].r, a: l[l.length - 1].r, d: l[l.length - 1].d })).sort((x, y) => y.d - x.d);
}
// Señales que aparecieron por primera vez en los últimos 7 días.
export function firsts(log, today) {
  const seen = {};
  for (const e of log) for (const s of e.signs || []) if (!(s in seen)) seen[s] = e.d;
  return Object.entries(seen).filter(([, d]) => d > today - 7).map(([s]) => s);
}
