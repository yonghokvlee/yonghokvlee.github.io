// Toques al azar durante semanas simuladas: busca errores, pantallas vacías, textos sin rellenar y callejones sin salida.
import * as M from '../www/js/motor.js'; import { U, pagina, cierra } from './_app.mjs';
const malas = new Set(), vio = {}; const N = +(process.argv[2] || 220), sem = process.argv[3] || 'm'; let toques = 0;
async function mono(k) {
  const r = M.rng(sem + k), hist = [], ig = ['es-GT', 'es-MX', 'en-US', 'ko-KR'][k % 4]; let t = new Date('2027-02-20T20:00:00-06:00').getTime(); const g = await pagina({ n: ig, ig, px: [360, 700] }, t, e => malas.add(`${e} <- ${hist.slice(-4).join(' > ')}`)); await g.goto(U); await g.waitForSelector('.dia');
  for (let i = 0; i < N; i++) {
    const x = r();
    if (x < .04) { await g.goBack().catch(() => { }); hist.push('atrás'); if (!g.url().startsWith(U)) { await g.goto(U); } await g.waitForSelector('#app > *'); }
    else if (x < .08) { t += 864e5 * (r() < .7 ? 1 : 2); await g.clock.setFixedTime(t); await g.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); hist.push('otro día'); }
    else if (x < .1) { await g.reload(); await g.waitForSelector('#app > *'); hist.push('recarga'); }
    else { const h = await g.evaluate(z => { for (const f of document.querySelectorAll('#app input')) if (!f.value) { f.value = 'Ana <b>'; } const B = [...document.querySelectorAll(document.querySelector('.velo') ? '.velo button' : '#app button')].filter(q => q.dataset.a !== 'borrar' || z < .02); if (!B.length) return 'SIN BOTONES'; const q = B[Math.floor(z * B.length)]; const n = (q.dataset.a || 'enviar') + ':' + (q.dataset.i || ''); q.click(); return n; }, r()); hist.push(h); vio[h.split(':')[0]] = (vio[h.split(':')[0]] || 0) + 1; if (h === 'SIN BOTONES') malas.add('callejón: ' + hist.slice(-4).join(' > ')); await g.clock.runFor(1500).catch(() => { }); toques++; }
    const e = await g.evaluate(() => { const t = document.getElementById('app').innerText; return [t.trim().length < 5 ? 'vacía' : '', (t.match(/undefined|NaN|null|\{\w+\}|⟨/) || [''])[0], document.querySelector('#app b b') ? 'html ajeno' : '', wa.map(decodeURIComponent).find(x => /undefined|NaN|\{\w+\}|⟨/.test(x)) || ''].filter(Boolean).join(); }); if (e) malas.add(e + ' <- ' + hist.slice(-4).join(' > '));
  }
  const S = JSON.parse(await g.evaluate(() => localStorage.cartas)); await g.context().close(); return `${S.usos.length} días, ${Object.keys(S.tests).length} tests`;
}
console.log((await Promise.all([0, 1, 2, 3].map(mono))).join(' | ')); console.log(toques + ' toques', JSON.stringify(vio)); console.log(malas.size ? 'MALAS\n' + [...malas].slice(0, 15).join('\n') : 'sin errores'); await cierra(malas.size ? 1 : 0);
