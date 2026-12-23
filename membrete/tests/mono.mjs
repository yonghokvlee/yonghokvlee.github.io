// Mono al azar: toca y escribe sin sentido durante N segundos. Nada debe fallar, salirse ni perderse. Uso: node tests/mono.mjs [segundos] [semilla]
import { chromium, abrir, srv, U } from './base.mjs';
const seg = +process.argv[2] || 50, sem = +process.argv[3] || 1, b = await chromium.launch(); let total = 0, malas = 0;
const RARO = ['', 'Doña Ñusta <b>&"\'', '🙂 Mesa 🙂', '한글 고객님', 'x'.repeat(280), 'Pedido\t№ 5 — «prueba» ½ ㎡ ①', '1.500,75', '-5', '999999999', '0', '3/4', 'العربية 中文', 'W'.repeat(60)];
await Promise.all([0, 1, 2].map(async k => {
  let s = sem * 1000 + k + 1; const az = n => { s = (s * 1664525 + 1013904223) >>> 0; return Math.floor(s / 2 ** 32 * n); };
  const p = await abrir(b, { l: ['es-GT', 'en-US', 'ko-KR'][k], w: [320, 360, 412][k], h: 640 }), fin = Date.now() + seg * 1000; p.on('filechooser', () => {}); p.on('download', d => d.cancel().catch(() => {})); let docs = 0; const rastro = [];
  while (Date.now() < fin) {
    if (!p.url().startsWith('http')) { await p.goto(U); await p.waitForSelector('.barra'); p.fallas.length = 0; } // atrás hasta salir de la app
    const r = await p.evaluate(([a, c, v, borrar]) => { const cap = document.querySelector('#capa').innerHTML ? '#capa' : 'body', x = [...document.querySelectorAll(`${cap} button:not([disabled]), ${cap} input:not([type=date]), ${cap} textarea`)].filter(e => e.getClientRects().length && !e.hidden && (borrar || !/^(borraya|sacar|traer|logo|foto1)$/.test(e.dataset.a || ''))); if (!x.length) return 'sin botones'; const e = x[a % x.length]; if (e.tagName === 'BUTTON') { e.click(); return 'toca ' + e.dataset.a + ' ' + (e.dataset.i || ''); } e.focus(); e.value = v.slice(0, e.maxLength > 0 ? e.maxLength : 500); e.dispatchEvent(new Event('input', { bubbles: true })); return 'escribe ' + (e.id || Object.values(e.dataset)[0]) + ' ' + v.slice(0, 12); }, [az(1e6), 0, RARO[az(RARO.length)], az(12) === 0]).catch(e => { if (/context|null/.test(e.message)) return 'salió'; throw e; });
    rastro.push(r); total++; if (az(9) === 0) { await p.goBack({ timeout: 800 }).catch(() => {}); rastro.push('atrás'); }
    await p.waitForTimeout(az(5) ? 12 : 130); if (!p.url().startsWith('http')) continue;
    const m = await p.evaluate(() => { const o = []; if (!document.querySelector('#app').children.length) o.push('pantalla vacía'); if (document.documentElement.scrollWidth > innerWidth + 1) o.push('se sale a lo ancho: ' + [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 2).map(e => e.className + ' ' + e.textContent.slice(0, 30)).join(' & ')); if (/undefined|NaN|\[object|null/.test(document.body.innerText)) o.push('texto roto: ' + document.body.innerText.match(/.{0,20}(undefined|NaN|\[object|null).{0,20}/)[0]); return o; }).catch(e => /context|null/.test(e.message) ? [] : ['no responde ' + e.message]);
    const f = [...p.fallas.splice(0), ...m].filter(x => !/vibrate/.test(x)); if (f.length) { malas++; if (malas < 9) console.log(k, f.slice(0, 3).join(' | ').slice(0, 300), '←', rastro.slice(-5).join(', ')); if (malas > 30) break; }
  }
}));
console.log(JSON.stringify({ acciones: total, malas })); await b.close(); srv.close();
