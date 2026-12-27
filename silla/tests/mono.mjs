// Toques al azar durante N minutos: node tests/mono.mjs [minutos=1] [semilla=1]. Falla si hay un error de JavaScript o si lo guardado queda mal.
import { createRequire } from 'node:module'; import { sirve } from './servidor.mjs'; import { ejemplo } from './ejemplo.mjs'; import * as C from '../www/js/core.js';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const [MIN = 1, SEM = 1] = process.argv.slice(2).map(Number), sv = await sirve(process.env.WWW || 'www'), b = await pw.chromium.launch(), fin = Date.now() + MIN * 6e4; let n = 0, ses = 0; const mal = new Map();
while (Date.now() < fin) {
  const k = SEM * 1000 + ses++, cx = await b.newContext({ viewport: [{ width: 320, height: 568 }, { width: 360, height: 720 }, { width: 1280, height: 800 }][k % 3], timezoneId: 'America/Guatemala', locale: 'es-GT' }), p = await cx.newPage(); const no = t => mal.set(t, (mal.get(t) || 0) + 1); p.on('pageerror', e => no('JS ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 6).map(l => l.trim().replace(/http.*js\//, '')).join(' ')));
  await p.addInitScript(() => { window.open = () => null; HTMLInputElement.prototype.click = function () { if (this.type !== 'file') HTMLElement.prototype.click.call(this); }; });
  await p.goto(sv.url); if (k % 3) { const s = ejemplo(C.ahora().d, ['es', 'en', 'ko'][k % 3]); if (k % 4 === 1) { s.eq = [{ id: 'a', n: 'M' }, { id: 'b', n: 'R' }, { id: 'c', n: 'T' }]; s.cit.forEach((c, i) => { if (c.cli) c.eq = 'abc'[i % 3]; }); } await p.evaluate(t => localStorage.setItem('silla-a', t), C.empaca(s, '')); await p.reload(); }
  for (let v = 0; v < 5; v++) {
    const r = await p.evaluate(async ([sem, N]) => {
      let r = sem * 7919 + 13; const az = m => (r = r * 48271 % 2147483647) % m, tx = ['Ana', 'Ñoño 李', '', '  ', '💅', '0', '-5', '99999', '12:30', '2027-02-29', '2026-12-31', '<b>', 'a'.repeat(300)], c = new MessageChannel(); let ok; c.port1.onmessage = () => ok();
      for (let i = 0; i < N; i++) {
        for (const a of document.getAnimations()) if (Number.isFinite(a.effect?.getComputedTiming().endTime)) a.finish(); const base = document.querySelector('#hoja:not(.baja) .papel') || document.querySelector('#app'), l = [...base.querySelectorAll('[data-a], input, textarea, select'), ...document.querySelectorAll('#aviso.si [data-a]')].filter(e => !['mandaCopia', 'traer'].includes(e.dataset.a)); if (!l.length) return 'pantalla sin salida: ' + base.className; const e = l[az(l.length)];
        if (/INPUT|TEXTAREA|SELECT/.test(e.tagName)) { e.focus(); e.value = e.tagName === 'SELECT' ? e.options[az(e.options.length)].value : tx[az(tx.length)]; for (const k of ['input', 'change']) e.dispatchEvent(new Event(k, { bubbles: true })); } else { const q = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: q.left + 5, clientY: q.top + az(Math.max(1, Math.floor(q.height))) })); }
        await new Promise(f => { ok = f; c.port2.postMessage(0); });
      }
      return /undefined|NaN|\[object/.exec(document.body.innerText)?.[0] || '';
    }, [k * 10 + v, 300]).catch(e => 'se cayó: ' + e.message.split('\n')[0]); n += 300; if (r) no(r);
    const s = await p.evaluate(() => ['a', 'b'].map(k => localStorage.getItem('silla-' + k)).filter(Boolean)); for (const t of s) { const o = C.abre(t); if (!o) { no('guardado roto'); continue; } for (const c of o.s.cit) if (!Number.isFinite(c.h) || !(c.dur > 0) || !/^\d{4}-\d\d-\d\d$/.test(c.d) || !Number.isFinite(+c.q || 0) || (c.cli ? !C.cliente(o.s, c.cli) : !c.blk)) no('cita mala: ' + JSON.stringify(c)); if (new Set(o.s.cit.map(c => c.id)).size !== o.s.cit.length) no('cita repetida'); }
    await p.reload(); await p.waitForTimeout(30); const listo = s.map(t => C.abre(t)).filter(Boolean).sort((a, b) => b.s.rev - a.s.rev)[0]?.s.cfg.listo; if (!await p.locator(listo === false ? '.portada' : '#app header').count()) no('no abre después de recargar');
  }
  await cx.close();
}
await b.close(); sv.cierra(); console.log(`${ses} sesiones, ${n} toques, ${mal.size} problemas`); for (const [k, v] of mal) console.log(v, k.slice(0, 300)); process.exit(mal.size ? 1 : 0);
