// Puntaje a partir de pruebas/ultima.json. Lo que solo puede decir una persona de verdad queda en cero, a la vista.
import fs from 'fs'; import { REFRANES } from '../www/js/refranes.js'; import { PASOS } from '../www/js/pasos.js'; import { NOVELA } from '../www/js/novela.js'; import { PERSONAS } from './personas.mjs';
const T = JSON.parse(fs.readFileSync(process.argv[2] || 'pruebas/ultima.json')), D = T.flatMap(t => t.dias), J = T.flatMap(t => t.juegos), med = l => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)] || 0, pct = (l, f) => l.length ? l.filter(f).length / l.length : 0, r1 = x => Math.round(x * 10) / 10;
const dias = Math.max(...T.map(t => t.dias.length)), extras = D.reduce((a, d) => a + d.extra, 0) / D.length;
const porTipo = Object.fromEntries([...new Set(J.map(x => x.j))].map(j => { const l = J.filter(x => x.j === j && x.d >= 3); return [j, r1(l.reduce((a, x) => a + x.fallos, 0) / l.reduce((a, x) => a + x.n, 0) * 100) / 100]; }));
const justo = pct(J.filter(x => x.d >= 3), x => x.fallos >= 1 && x.fallos / x.n <= 1.5), pesado = pct(J, x => x.fallos / x.n > 1.5), sorpresa = T.reduce((a, t) => a + t.sorpresas, 0) / D.length;
const jr = J.filter(x => x.j === 'refran').length / D.length * 6, jp = J.filter(x => x.j === 'pasos').length / D.length * 3, dura = { dichos: Math.round(REFRANES.es.length / jr), pasos: Math.round(PASOS.es.length / jp), novela: NOVELA.es.length };
const fallas = T.reduce((a, t) => a + t.errores.length, 0), corta = new Set(T.flatMap(t => t.cortado)).size, chico = new Set(T.flatMap(t => t.chicos)).size, largo = new Set(T.flatMap(t => Object.keys(t.largo || {}).filter(k => !/novela/.test(k) && / (360|412)$/.test(k) && t.largo[k] > 8))).size;
const primero = med(T.map(t => t.dias[0]?.aha || 99)), base = med(D.map(d => d.base)), total = med(D.map(d => d.total)), f = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
const filas = [
  ['재미', 20, 6 * f(sorpresa, 0, 2) + 6 * f(justo, 0, .5), `하루 뜻밖의 장면 ${r1(sorpresa)}개, 적당히 어려운 판 ${Math.round(justo * 100)}%. 나머지 8점은 실제 사람만 줄 수 있음`],
  ['완성도', 15, 15 - 5 * Math.min(1, fallas) - 4 * Math.min(1, corta) - 2 * Math.min(1, chico) - 4 * f(largo, 0, 4), `오류 ${fallas}, 잘린 글자 ${corta}, 작은 단추 ${chico}, 넘치는 화면 ${largo}`],
  ['매력', 10, 0, '첫인상은 실제 사람만 줄 수 있음'],
  ['체류시간', 15, 15 * f(total, 1, 8), `기본 ${r1(base)}분, 더 하기 포함 ${r1(total)}분, 더 하기 ${r1(extras)}판`],
  ['매일 접속', 15, 5 * f(dura.novela, 0, 40) + 5 * f(dura.dichos, 0, 30) + 5 * f(dura.pasos, 0, 30), `새 내용이 떨어지는 날: 연속극 ${dura.novela}일, 속담 ${dura.dichos}일, 차례 ${dura.pasos}일`],
  ['아하 모먼트', 10, 10 * (1 - f(primero, 3, 8)), `첫 자수까지 ${r1(primero)}분`],
  ['쉬움', 15, 15 * (1 - f(pesado, 0, .2)), `지나치게 틀린 판 ${Math.round(pesado * 100)}%`],
];
console.log(`가상 사용자 ${T.length}명, ${dias}일, 하루 기록 ${D.length}건, 놀이 ${J.length}판`); for (const [n, m, p, c] of filas) console.log(`| ${n} | ${r1(p)} / ${m} | ${c} |`);
console.log(`합계 ${r1(filas.reduce((a, x) => a + x[2], 0))} / 100 (실제 사람 확인 전 최대 82)`); console.log('한 판당 틀린 횟수', JSON.stringify(porTipo));
console.log('사흘 뒤 난이도', JSON.stringify(Object.fromEntries(['reto', 'refran', 'novela'].map(g => [g, r1(med(J.filter(x => x.d >= dias - 2 && PERSONAS[T.findIndex(t => t.juegos.includes(x))].gusta === g).map(x => x.nivel)))]))));
