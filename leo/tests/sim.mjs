// Juega la lógica real de la app con 32 lectores inventados y la califica. node tests/sim.mjs [días] [repeticiones] [semilla]
// Los porcentajes de regreso salen de supuestos: sirven para comparar versiones, no para predecir el mercado.
import fs from "fs"; import { Worker, isMainThread, parentPort, workerData } from "worker_threads"; import { Lector, prom } from "./lector.mjs"; import * as M from "../www/js/motor.js"; import { UNIDADES } from "../www/js/datos.js"; import { PERSONAS } from "./personas.mjs";
const DIAS = +(process.argv[2] || 60), REP = +(process.argv[3] || 20), SEM = +(process.argv[4] || 1), ver = process.argv.includes("detalle");
const med = l => { l = l.filter(x => x != null).sort((a, b) => a - b); return l.length ? l[l.length >> 1] : null; }, pct = l => Math.round(100 * prom(l));

// Segundos de audio y animación que la app agrega a cada ejercicio, medidos en la pantalla real (tests/pantalla.mjs).
const EXTRA = JSON.parse(fs.readFileSync(new URL("tiempos.json", import.meta.url)));
function vive(P, sem) {
  const N = new Lector(P, sem * 1000 + P.i * 17 + 5), r = N.r; let S = M.nuevo(), hoy = 20000; const visto = {}, chiste = new Set();
  const o = { aha: null, vuelve: [], ses: [], min: [], fin: 0, abiertas: 0, acierto: [], tipos: [], racha: [], risas: [], nov: [], temprano: 0 };
  if (P.sabe >= 2) { M.ubica(S, N.sondeo()); o.nivel = S.u - P.sabe; } // los que saben algo hacen la prueba corta
  for (let d = 0; d < DIAS; d++, hoy++) {
    if (d) { N.noche(); if (r() > o.p) { o.vuelve.push(0); o.p *= .97; continue; } }
    o.vuelve.push(1); let seg = 0, animo = .5, sesiones = 0;
    do {
      const L = M.leccion(S, hoy), t0 = seg, tip = new Set(), l0 = S.leidas.length, cola = [...L.ej]; let b = 0, q = 0, risas = 0, seco = 0, maxSeco = 0, salio = false, malSeg = 0, previo, igual = 1, maxI = 1; o.abiertas++;
      for (let i = 0; i < cola.length; i++) { if (i) M.ritmo(S, L, cola, i - 1);
        const e = cola[i], a = N.responde(e); tip.add(e.tipo); igual = e.tipo === previo ? igual + 1 : 1; maxI = Math.max(maxI, igual); previo = e.tipo;
        seg += a.seg + EXTRA[e.tipo] + (a.bien ? 0 : EXTRA.error) + (a.ayuda ? EXTRA.ayuda : 0);
        // Estricto a propósito: acertar otra pregunta igual cada vez alegra menos; solo lo nuevo o disparatado sube el ánimo de verdad.
        visto[e.tipo] = (visto[e.tipo] || 0) + 1; const gracia = 1 / (1 + visto[e.tipo] / 60); if (e.tipo === "haz" || e.tipo === "cuento") { if (!chiste.has(e.id)) { chiste.add(e.id); risas++; seco = 0; animo += .05; } else animo -= .03; } if (e.tipo !== "haz" && e.tipo !== "cuento") maxSeco = Math.max(maxSeco, ++seco);
        if (e.tipo === "conoce" || e.tipo === "traza" || e.tipo === "cuento") { animo += .02 * gracia; if (e.tipo === "cuento") { M.anota(S, e, true, hoy); o.cuentos = (o.cuentos || 0) + 1; } continue; }
        if (a.bien && a.seguro && e.tipo === "lee" && o.aha === null && d === 0) o.aha = seg / 60;
        if (!e.otra) { q++; b += a.bien; M.anota(S, e, a.bien, hoy, a.ayuda); if (!a.bien && cola.length < 36) cola.splice(Math.min(cola.length, i + 5), 0, { ...e, otra: true }); }
        malSeg = a.bien ? 0 : malSeg + 1; animo += a.bien ? .022 * gracia - .004 : P.n === "Iker" ? -.09 : -.045; if (malSeg >= 3) animo -= .08; if (igual > 3) animo -= .02;
        if (seg / 60 > P.atencion * (.75 + animo * .6) || animo < .05) { salio = true; break; }
      }
      sesiones++; o.tipos.push(tip.size); o.racha.push(maxI);
      if (salio) { M.deja(S); animo -= .1; if (d === 0) o.temprano = 1; break; }
      o.fin++; (o.pos ||= []).push((L.u < 9 ? "0" : "") + (L.repaso ? 99 : L.u) + "." + L.l); o.risas.push(risas); o.nov.push(maxSeco); o.acierto.push(q ? b / q : 1); const res = M.cierra(S, L, b, q, hoy); o.ses.push((seg - t0) / 60); animo += .12 + Math.min(.12, (S.leidas.length - l0) * .03) + (res === "letra" ? .05 : 0);
    } while (sesiones < 3 && r() < (animo - .45) * .7 && seg / 60 < P.atencion * .7);
    o.min.push(seg / 60); animo = Math.max(0, Math.min(1, animo));
    o.p = Math.max(.03, Math.min(.96, P.ganas * .55 + animo * .38 + Math.min(.2, S.dias.length * .015) + P.apoyo * .08 + (d === 0 && o.aha !== null ? .06 : 0)));
  }
  o.domina = N.domina(S.u); o.u = S.u; o.leidas = S.leidas.length; return o;
}
if (!isMainThread) { parentPort.postMessage(workerData.map(([i, k]) => [i, vive(PERSONAS[i], SEM * 100 + k)])); process.exit(); }
const tareas = PERSONAS.flatMap((P, i) => Array.from({ length: REP }, (_, k) => [i, k])), NH = 4, X = PERSONAS.map(P => ({ P, o: [] }));
await Promise.all(Array.from({ length: NH }, (_, h) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: tareas.filter((_, i) => i % NH === h), argv: process.argv.slice(2) }); w.on("message", l => { l.forEach(([i, o]) => X[i].o.push(o)); ok(); }); w.on("error", no); })));
const todo = X.flatMap(x => x.o);
const D = n => pct(todo.map(o => o.vuelve[n] || 0)), D7 = pct(todo.map(o => prom(o.vuelve.slice(5, 9)))), D30 = pct(todo.map(o => prom(o.vuelve.slice(27, 33))));
const R = {
  aha: { v: pct(todo.map(o => o.aha !== null && o.aha <= 4 ? 1 : 0)), meta: 90, peso: 15, n: "아하: 첫날 4분 안에 도움 없이 첫 낱말을 읽은 비율(%)" },
  termina: { v: pct(todo.map(o => o.fin / o.abiertas)), meta: 88, peso: 15, n: "매력: 시작한 수업을 끝까지 한 비율(%)" },
  variedad: { v: pct(todo.map(o => prom(o.racha.map((m, i) => m <= 3 && o.tipos[i] >= 4 ? 1 : 0)))), meta: 90, peso: 10, n: "매력: 활동 4종 이상, 같은 활동 3번 이하인 수업(%)" },
  estancia: { v: +med(todo.map(o => med(o.min))).toFixed(1), meta: 5, peso: 15, n: "체류: 하루 이용 시간 중앙값(분)" },
  acierto: { v: pct(todo.flatMap(o => o.acierto.map(a => a >= .7 ? 1 : 0))), meta: 85, peso: 10, n: "쉬움: 첫 시도 정답률 70% 이상인 수업(%)" },
  domina: { v: pct(todo.map(o => o.domina)), meta: 80, peso: 15, n: "효과: 배운 음절 중 실제로 읽는 비율(%)" },
  risa: { v: pct(todo.map(o => prom(o.risas.map((x, i) => x >= 2 && o.nov[i] <= 7 ? 1 : 0)))), meta: 85, peso: 15, n: "재미: 처음 보는 우스운 장면·이야기 2개 이상, 문제만 8개 이상 이어지지 않는 수업(%)" },
  d7: { v: D7, meta: 50, peso: 5, n: "매일: 7일째 이용(%), 가정" }
};
const nota = Object.values(R).reduce((a, x) => a + x.peso * Math.min(1, x.v / x.meta), 0);
for (const x of Object.values(R)) console.log(`${x.v >= x.meta ? "✓" : "✗"} ${x.n}: ${x.v} (기준 ${x.meta})`);
console.log(`  참고: 첫 낱말 ${med(todo.map(o => o.aha))?.toFixed(1)}분, 수업 ${med(todo.flatMap(o => o.ses)).toFixed(1)}분, D1 ${D(1)}%, D30 ${D30}%, 첫날 중단 ${pct(todo.map(o => o.temprano))}%, ${DIAS}일 뒤 단계 ${med(todo.map(o => o.u))}/26, 읽은 낱말·문장 ${med(todo.map(o => o.leidas))}`);
console.log(`점수 ${nota.toFixed(1)}/100 (${PERSONAS.length}명 × ${REP}회 × ${DIAS}일)`);
if (ver) { const g = {}; todo.forEach(o => o.risas.forEach((x, i) => { const k = (o.pos || [])[i]; (g[k] ||= []).push([x >= 2 ? 1 : 0, o.nov[i] <= 7 ? 1 : 0, x, o.nov[i], o.acierto[i], o.ses[i]]); })); console.table(Object.fromEntries(Object.entries(g).map(([k, l]) => [k, [0, 1, 2, 3, 4, 5].map(j => +prom(l.map(x => x[j])).toFixed(2)).concat(l.length)]))); }
const flojos = X.map(x => ({ n: x.P.n, q: x.P.q, aha: pct(x.o.map(o => o.aha !== null && o.aha <= 4 ? 1 : 0)), fin: pct(x.o.map(o => o.fin / o.abiertas)), ac: pct(x.o.flatMap(o => o.acierto)), dom: pct(x.o.map(o => o.domina)), d7: pct(x.o.map(o => prom(o.vuelve.slice(5, 9)))), min: med(x.o.map(o => med(o.min)))?.toFixed(1), u: med(x.o.map(o => o.u)), nivel: med(x.o.map(o => o.nivel)) })).sort((a, b) => a.fin + a.dom + a.d7 + a.aha - b.fin - b.dom - b.d7 - b.aha);
console.table(ver ? flojos : flojos.slice(0, 8));
if (process.argv.includes("json")) fs.writeFileSync("/tmp/sim.json", JSON.stringify({ R, nota }));
