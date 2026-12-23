// 가상 부모 시뮬레이션. 활동 선택은 실제 앱 엔진이 하고, 부모와 아이의 행동만 가정(TH)을 씁니다.
import * as E from "../www/engine.js";
import { CORE, randomFamily } from "./personas.mjs";
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// 모두 추정값입니다. b0는 "일반 앱"의 4주차 주 4일 이상 비율이 EDL 앱 연구의 24%(25명 중 6명)에 가깝도록 맞춥니다.
export const TH = { b0: .4, habit: 1.5, use: 1.6, ease: .8, quit: .012, crisis: .012, remind: .7, remindDecay: 7, anchor: .55, chaos: 1.6, noise: .8, gain: .075, sign: .045, refuse: .06, bored: .05, habUp: .13, habDown: .9, micro: .5, other: .2, matFail: .04, appeal: .8, novel: .035, dull: .05, lead: .12, sigue: .4, sigueU: .4, viaje: .1, cansa: .8, tarde: .25 };
export const APP = { engine: true, anchor: true, micro: true, signs: true, why: true, audio: true, rounds: true, proof: true, check: true, chain: true, share: true, back: true, tryFirst: true, reward: true, short: true, viaje: true };
export const GENERIC = { engine: false, anchor: false, micro: false, signs: false, why: false, audio: false, rounds: false, proof: false, check: false, chain: false, share: false, back: false, tryFirst: false, reward: false, short: false, viaje: false };
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sig = x => 1 / (1 + Math.exp(-x));
// La primera vez la app solo pregunta edad, meta y seguridad. FULL = el inicio largo de antes, para comparar.
export const FULL = p => ({ ageM: p.ageM, cond: p.cond, start: { ...p.said, sen: Math.max(1, Math.round((p.said.len + p.said.aba) / 2)) }, prio: p.prio, flags: p.flags, mats: p.mats, min: p.min, likes: [] });
export const child = p => { const f = { ...p.flags }; delete f.noise; delete f.touch; return E.startChild(p.ageM, p.prio, f); };
// La familia toca "No tengo eso" hasta que sale algo que sí hay en casa.
export function pick(c, p, log, T, W) { for (let n = 0; ; n++) { const pl = E.planDay(c, log, T, W), miss = E.extraMats(E.BY[pl.main]).filter(m => !p.mats.includes(m)); if (!miss.length || n > 15) return { pl, n }; const x = E.extraMats(E.BY[pl.main]); c.mats = c.mats.filter(m => !x.includes(m)); } }
export const truthOf = (p, a) => p.truth[a] ?? Math.max(1, Math.round((p.truth.len + p.truth.aba) / 2));
function outcome(p, a, R) {
  const g = a.step - truthOf(p, a.area); let w = g < 0 ? [.08, .05, .17, .7] : g === 0 ? [.1, .2, .45, .25] : g === 1 ? [.3, .5, .17, .03] : [.6, .35, .05, 0];
  w = w.slice(); if ((a.tags.includes("loud") && p.flags.noise) || (a.tags.includes("messy") && p.flags.touch)) w[0] += .45;
  const s = w.reduce((x, y) => x + y); let u = R() * s; for (let i = 0; i < 4; i++) if ((u -= w[i]) <= 0) return i; return 2;
}
// Al repasar después de practicar, la familia acierta el paso 7 de cada 10 veces (supuesto).
const observe = (p, k, R) => R() < .7 ? p.truth[k] : Math.max(1, Math.min(3, p.truth[k] + (R() < .5 ? -1 : 1)));
export function simulate(p, seed, { app = APP, W = E.W, th = TH, days = 28, ad = AD.fin, setup = child } = {}) {
  const Q = rng(seed ^ 0x5bd1); let pen = 0, ads = 0;
  const R = rng(seed), G = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.283 * R()), c = setup(p), log = [], T0 = 20000;
  let out = 0, gone = false, H = .1, U = cl(.5 - p.skeptic * .3 + G() * .07), Z = cl(.55 - (1 - p.lit) * .3 + G() * .07), L = cl(.5 - p.skeptic * .12 + G() * .07), L7 = null;
  const act = Array(days).fill(0), opened = Array(days).fill(0), mins = [], plays = [], mains = []; let aha = null;
  if (app.tryFirst && R() < .7) { const resp = R() < .8; U = cl(U + (resp ? .17 : .02)); Z = cl(Z + .12); }
  for (let d = 0; d < days; d++) {
    // Abandono definitivo (cambio de teléfono, desánimo) y semanas malas (enfermedad, trabajo).
    if (d > 0 && R() < th.quit * (1.8 - 1.2 * U) * (.6 + p.chaos)) gone = true;
    if (d > 0 && R() < th.crisis * (.5 + p.chaos)) out = 3 + Math.floor(R() * 5);
    pen *= .7;
    if (d === 7) L7 = L;
    if (gone) { H *= th.habDown; continue; }
    if (out > 0) { out--; if (app.share && R() < th.other) { act[d] = 1; opened[d] = 1; mins.push(p.min * .8 + 1); mains.push({ d }); } else H *= th.habDown; continue; }
    const x = th.b0 + th.habit * H + th.use * (U - .5) + th.ease * (Z - .5) + th.appeal * (L - .5) + th.remind * Math.exp(-d / th.remindDecay) + (app.anchor ? th.anchor : 0) - pen - th.chaos * (p.chaos - .4) + G() * th.noise + (app.back && d > 3 && !act[d - 1] && !act[d - 2] && !act[d - 3] ? .4 : 0);
    if (d > 0 && R() > sig(x)) { H *= th.habDown; continue; }
    opened[d] = 1;
    const on = Q() < ONLINE, show = n => { ads += n; pen += n * ad.cost; };
    if (on && ad?.at === "antes") show(1);
    let a;
    if (app.engine) { const q = pick(c, p, log, T0 + d, W); a = E.BY[q.pl.main]; Z = cl(Z - .01 * q.n); }
    else { const s = p.ageM < 30 ? 1 : p.ageM < 54 ? 2 : 3, l = E.ACTS.filter(q => q.step === s); a = l[Math.floor(R() * l.length)]; }
    mains.push({ d, id: a.id });
    const time = p.min * Math.exp(G() * .35 - p.chaos * .25), lacks = a.mats.some(m => (!E.BASIC.includes(m) && !p.mats.includes(m)) || R() < th.matFail), late = a.min > time * 1.25;
    let r = null, micro = false;
    if (!lacks && !late && E.safe(a, c) && R() < .95) r = outcome(p, a, R);
    else if (app.micro && R() < th.micro + (app.back ? .12 : 0) + (app.short && E.shortDay(log, T0 + d) ? th.lead : 0) + .3 * U) { r = Math.max(1, outcome(p, a, R)); micro = true; }
    if (r == null) { H *= .96; U = cl(U - .03); Z = cl(Z - .05); L = cl(L - .04); if (d === 0) aha = [Z, U]; continue; }
    act[d] = 1; H = cl(H + th.habUp * (1 - H));
    const signs = r === 0 ? 0 : R() < (r === 1 ? .55 : .85) ? 1 : 0, rep = log.filter(e => e.id === a.id && e.d > T0 + d - 7).length;
    U = cl(U + (r >= 2 ? th.gain : r === 1 ? th.gain * .35 : -th.refuse) * (r > 0 ? 1 - U * .6 : 1) + (app.signs && signs ? th.sign : 0) + (app.why && d < 7 ? .02 : 0) - (rep > 1 ? th.bored : 0));
    Z = cl(Z + (r >= 2 ? .06 : r === 1 ? .015 : -.03) + (a.mats.length ? 0 : .02) + (app.audio && p.lit < .6 ? .04 : 0));
    // 매력: 새 놀이, 아이가 즐긴 날, 눈에 보이는 보상이 올리고 반복이 내린다(모두 가정).
    L = cl(L + ((rep ? -th.dull * rep : th.novel) + (r >= 2 ? .04 : r === 1 ? .01 : -.05) + (app.reward && !micro ? .015 + ([3, 7, 14, 21].includes(log.length + 1) ? .05 : 0) : 0)) * (1 - L * .55));
    if (d === 0) { if (app.proof) U = cl(U + .06 + .14 * p.skeptic * (r === 0 ? .4 : 1)); U = cl(U + (app.why ? .08 : 0) + (r >= 2 ? .08 : 0)); Z = cl(Z + .08 + (a.min <= 5 ? .05 : 0) + (r >= 2 ? .06 : 0)); aha = [Z, U]; }
    // 체류시간: 읽기 + 함께 노는 시간(타이머) + 기록 + 그날의 팁
    if (app.proof && (d === 10 || d === 17 || d === 24)) U = cl(U + .03);
    let extra = 0; const round = app.rounds && !micro && r >= 1 && time > a.min * 1.3 && R() < .15 + .2 * U, play = micro ? 2 : a.min * (.75 + R() * .5) * (round ? 1.6 : 1), read = (micro ? .5 : 1.6) / Math.max(.5, p.lit), seguidos = [];
    // Juegos seguidos: cada uno necesita tiempo de la familia y ganas. El viaje ofrece dos más; antes solo uno (supuestos: sigue, viaje, cansa).
    if (!micro && r > 0 && app.engine) { let t0 = play + 2, rato = time, vuelve = false; const pl = E.planDay(c, log.filter(e => e.d < T0 + d), T0 + d, W).extra;
      for (let k = 0; k < (app.viaje ? 2 : 1) && k < pl.length; k++) { const e = E.BY[pl[k]]; if (rato < t0 && app.viaje && !vuelve && R() < th.tarde * (1.4 - p.chaos)) { vuelve = true; t0 = 0; rato = p.min * Math.exp(G() * .35 - p.chaos * .25); } // otro rato del mismo día
        if (rato < Math.min(t0, 99) || R() > (app.chain ? th.sigue + th.sigueU * U + (app.viaje ? th.viaje : 0) : .25 + .4 * U) * th.cansa ** k) break; const q = outcome(p, e, R), m = e.min * (q ? .75 + R() * .5 : .4); seguidos.push({ d: T0 + d, id: e.id, r: q, min: Math.round(m) }); t0 += m; extra += m; if (!q) break; } }
    if (on && ad?.at === "cada") show(1 + (extra ? 1 : 0));
    if (on && ad?.at === "fin" && r > 0 && !micro && act.slice(0, d + 1).reduce((x, y) => x + y, 0) >= 3) show(1);
    plays.push(play + extra); mins.push(play + read + 1.1 + (R() < .4 ? .5 : 0) + extra);
    log.push({ d: T0 + d, id: a.id, r, main: true, min: Math.round(play), ...(micro ? { micro: 1 } : {}) });
    if (app.check && app.engine) { const k = E.checkDue(c, log, T0 + d); if (k && R() < .8) log.push({ d: T0 + d, chk: k, lv: observe(p, k, R) }); }
    log.push(...seguidos);
  }
  const rate = v => cl(Math.round(1 + 4 * (v * 1.12) + G() * .35), 1, 5);
  const w4 = act.slice(21, 28).reduce((x, y) => x + y, 0), op = opened.reduce((x, y) => x + y, 0), ac = act.reduce((x, y) => x + y, 0);
  mins.sort((x, y) => x - y); plays.sort((x, y) => x - y);
  let sig1 = 0, sigN = 0; for (let d = 0; d < days - 1; d++) if (act[d]) { sigN++; sig1 += act[d + 1]; } // ¿vuelve al día siguiente?
  return { ads, w4, op, ac, ease: rate(aha[0]), use: rate(aha[1]), like: rate(L7 ?? L), med: mins.length ? mins[mins.length >> 1] : 0, play: plays.length ? plays[plays.length >> 1] : 0, sig1, sigN, log, mains, steps: E.steps(c, log, W), H, U, Z };
}
const pct1 = x => (x * 100).toFixed(1) + "%";
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
export function summary(rs) {
  const m = rs.map(r => r.med).filter(Boolean).sort((a, b) => a - b);
  const pl = rs.map(r => r.play).filter(Boolean).sort((a, b) => a - b);
  return { play: pl[pl.length >> 1], manana: rs.reduce((n, r) => n + r.sig1, 0) / rs.reduce((n, r) => n + r.sigN, 0), ads: mean(rs.map(r => r.ads)), w4: mean(rs.map(r => r.w4 >= 4)), days: mean(rs.map(r => r.ac)), done: rs.reduce((n, r) => n + r.ac, 0) / rs.reduce((n, r) => n + r.op, 0), ease: mean(rs.map(r => r.ease >= 4)), use: mean(rs.map(r => r.use >= 4)), like: mean(rs.map(r => r.like >= 4)), both: mean(rs.map(r => r.ease >= 4 && r.use >= 4)), min: m[m.length >> 1] };
}
export const run = (ps, reps, o = {}, s0 = 1) => { const out = []; ps.forEach((p, i) => { for (let k = 0; k < reps; k++) out.push(simulate(p, s0 + i * 7919 + k * 104729, o)); }); return out; };
export const population = (n, seed) => { const R = rng(seed); return Array.from({ length: n }, (_, i) => randomFamily(R, i)); };
// 광고 위치 비교. cost는 광고 한 번이 다음 날 돌아올 마음(로짓)을 깎는 정도이며 근거 자료가 없는 추정값입니다. 온라인 비율 63.7%는 과테말라 인터넷 사용률.
export const AD = { fin: { at: "fin", cost: .1 }, cada: { at: "cada", cost: .15 }, antes: { at: "antes", cost: .3 } };
export const ONLINE = .637;
// 엔진만 재는 값: 매일 빠짐없이 하는 가족
export function engineCheck(ps, { W = E.W, days = 28, seeds = 5, setup = child } = {}) {
  const o = { swaps: 0, viol: 0, nomat: 0, late: 0, consec: 0, minDistinct: 99, near: 0, exact: 0, n: 0, cover: 0, prio: 0, fams: 0, fix: 0, fixN: 0, prac: 0, pracN: 0, bad: {} };
  ps.forEach((p, pi) => { for (let s = 0; s < seeds; s++) {
    const R = rng(pi * 31 + s * 977 + 5), c = setup(p), log = [], ids = [], s0 = { ...c.start }; o.fams++;
    for (let d = 0; d < days; d++) {
      const T = 20000 + d, q = pick(c, p, log, T, W), pl = q.pl, a = E.BY[pl.main]; o.swaps += q.n;
      for (const id of [pl.main, ...pl.extra]) if (!E.safe(E.BY[id], { ...c, flags: p.flags })) o.viol++;
      if (!E.hasMats(a, p)) o.nomat++; if (a.min > Math.max(5, p.min)) o.late++;
      if (ids[ids.length - 1] === a.id) { o.consec++; o.bad[p.n] = (o.bad[p.n] || 0) + 1; }
      const g = Math.abs(a.step - truthOf(p, a.area)); o.n++; if (g <= 1) o.near++; if (g === 0) o.exact++;
      for (const h of log.filter(e => (e.r === 1 || e.r === 2) && e.d === T - 10)) { o.pracN++; if (log.some(e => e.id === h.id && e.d > h.d) || [pl.main, ...pl.extra].includes(h.id) || log.shown?.some(e => e.id === h.id && e.d > h.d)) o.prac++; }
      (log.shown ||= []).push(...[pl.main, ...pl.extra].map(id => ({ id, d: T })));
      ids.push(a.id); log.push({ d: T, id: a.id, r: outcome(p, a, R), main: true });
      const k = E.checkDue(c, log, T); if (k) log.push({ d: T, chk: k, lv: observe(p, k, R) });
    }
    const dist = new Set(ids).size; if (dist < o.minDistinct) { o.minDistinct = dist; o.who = p.n; }
    const ar = ids.map(i => E.BY[i].area); if (new Set(ar.slice(0, 14)).size === 6) o.cover++; else o.bad["cover " + p.n] = 1;
    if (ar.filter(k => k === c.prio).length / days >= .2) o.prio++; else o.bad["prio " + p.n] = 1;
    const st = E.steps(c, log, W); for (const k of ["len", "soc", "aba", "mot", "auto"]) if (s0[k] !== p.truth[k]) { o.fixN++; if (st[k] === p.truth[k]) o.fix++; }
  } });
  return { ...o, near: o.near / o.n, exact: o.exact / o.n, cover: o.cover / o.fams, prio: o.prio / o.fams, fix: o.fix / Math.max(1, o.fixN), prac: o.prac / Math.max(1, o.pracN) };
}
if (process.argv[1]?.endsWith("sim.mjs")) {
  if (process.argv[2] === "inicio") { for (const [n, s] of [["inicio largo", FULL], ["tres preguntas", child]]) { console.log(n, JSON.stringify(summary(run(CORE, 200, { setup: s })))); console.log(JSON.stringify(engineCheck(CORE, { seeds: 20, setup: s }))); } process.exit(); }
  const f = s => Object.entries(s).map(([k, v]) => `${k} ${typeof v === "number" ? +v.toFixed(2) : JSON.stringify(v)}`).join("  "), pop = population(1000, 42);
  console.log("일반 앱   ", f(summary(run(pop, 3, { app: GENERIC })))); console.log("Pasito    ", f(summary(run(pop, 3)))); console.log("핵심 32명 ", f(summary(run(CORE, 200))));
  for (const k of Object.keys(APP)) if (process.argv[2] === "quitar") console.log("빼면", k.padEnd(9), f(summary(run(pop, 2, { app: { ...APP, [k]: false } }))));
  console.log("엔진 핵심 ", f(engineCheck(CORE, { seeds: 20 }))); console.log("엔진 2000 ", f({ ...engineCheck(population(2000, 7), { seeds: 1 }), bad: 0 }));
  if (process.argv[2] === "anuncios") for (const k of [1, 2, 4]) for (const [n, a] of [["없음", null], ["마칠 때 1회", AD.fin], ["활동마다", AD.cada], ["열 때", AD.antes]]) { const x = summary(run(pop, 3, { ad: a && { ...a, cost: a.cost * k } })); console.log(`비용×${k}`, n.padEnd(8), `W4 ${pct1(x.w4)}  28일 활동일 ${x.days.toFixed(1)}  가족당 광고 ${x.ads.toFixed(1)}회/28일`); }
  if (process.argv[2] === "each") for (const p of CORE) console.log(p.n.padEnd(12), f(summary(run([p], 200))));
}
