// Usa la app de verdad en Chromium con cada persona. node scripts/simular.mjs [minutos] [semilla]
// El tiempo por toque, tecla y lectura es un modelo; que las cuentas cuadren y que nada se trabe se comprueba de verdad.
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
import { PERSONAS } from './personas.mjs';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = req(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
const minutos = +(process.argv[2] || 0), W = new URL('../www/', import.meta.url).pathname; let semilla = +(process.argv[3] || 11);
const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
const TIPO = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', webmanifest: 'application/json', webp: 'image/webp', png: 'image/png' };
const srv = http.createServer((q, r) => { let f = path.join(W, q.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TIPO[f.split('.').pop()] || 'x' }); r.end(d); }); }); await new Promise(r => srv.listen(0, r));
const URLB = `http://localhost:${srv.address().port}/`, abrirNav = () => pw.chromium.launch(); let nav = await abrirNav();

// Cuenta aparte, a mano, sin usar calculo.js
const BL = 12.5, esperado = j => {
  if (j.tipo === 'pared') { const a = j.largo * j.alto - (j.puertas || 0) * 0.9 * Math.min(2.1, j.alto) - (j.ventanas || 0) * 1.2 * Math.min(1, Math.max(0, j.alto - 1)); return { v: a * BL * 1.05, tol: 0.03 * a * BL + (j.largo / 0.4 + 2) * 1.05 + 4 * ((j.puertas || 0) + (j.ventanas || 0)) + 2 }; }
  if (j.tipo === 'piso') return { v: j.largo * j.ancho * j.grueso / 100 * 1.05 * 8.4, tol: 1.05 };
  if (j.tipo === 'columna') return { v: j.a * j.b / 1e4 * j.largo * j.piezas * 1.05 * 9.8, tol: 1.05 };
  if (j.tipo === 'repello') return { v: j.largo * j.alto * j.caras * 0.015 * 1.1 * 8.565, tol: 1.05 };
  if (j.tipo === 'techo') return null;
  return { v: j.largo * j.ancho * 1.1, tol: 0.11 };
};
async function sesion(p) {
  const r = { nombre: p.nombre, aha: null, total: 0, toques: 0, fallos: [], errores: 0 }, falla = m => r.fallos.push(m);
  const ctx = await nav.newContext({ viewport: { width: p.w, height: p.w < 340 ? 568 : 760 }, locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[p.lang], hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { window.__env = []; navigator.share = async d => { window.__env.push(d); }; navigator.canShare = d => !!d.files; });
  const g = await ctx.newPage(); g.setDefaultTimeout(4000); g.on('pageerror', e => falla('error JS: ' + e.stack));
  const lento = p.edad > 54 ? 1.6 : p.edad > 40 ? 1.2 : 1; let seg = 2.5 * lento;
  const tocar = async s => { const l = typeof s === 'string' ? g.locator(s).first() : s; if (azar() < p.torpe) { r.errores++; seg += 1.6 * lento; } await l.scrollIntoViewIfNeeded(); const b = await l.boundingBox(); if (!b || b.width < 32 || b.height < 40) falla(`botón chico ${s} ${b && Math.round(b.width) + 'x' + Math.round(b.height)}`); await l.click(); r.toques++; seg += 1.15 * lento; };
  const valor = k => g.locator(`#c-${k}`).inputValue().then(Number);
  const escribir = async (k, v, met = 'teclas') => { const s = { teclas: String(v), cm: ['largo', 'alto', 'ancho'].includes(k) ? String(Math.round(v * 100)) : String(v), coma: String(v).replace('.', ',') }[met] || String(v); const l = g.locator(`#c-${k}`); await l.scrollIntoViewIfNeeded(); await l.click(); await l.fill(s); await l.press('Enter'); r.toques += 1; seg += (1.3 + s.length * 0.35) * lento; if (Math.abs(await valor(k) - v) > 0.011) falla(`${k}: escribió ${s} y quedó ${await valor(k)}`); };
  const poner = async (k, v, paso) => { if (Math.abs(await valor(k) - v) < 0.001) return; const n = Math.round((v - await valor(k)) / paso); if (p.metodo === 'pasos' && Math.abs(n) <= 14 && Math.abs(n * paso - (v - await valor(k))) < 0.001) { for (let i = 0; i < Math.abs(n); i++) await tocar(g.locator(`[data-a=paso][data-k=${k}]`).nth(n > 0 ? 1 : 0)); if (Math.abs(await valor(k) - v) > 0.011) falla(`${k}: pasos llevan a ${await valor(k)}, quería ${v}`); } else await escribir(k, v, p.metodo); };
  const jalar = async j => { const a = g.locator('.asa'), otro = j.alto ? 'alto' : 'ancho'; for (let i = 0; i < 5 && (Math.abs(await valor('largo') - j.largo) > 0.05 || Math.abs(await valor(otro) - j[otro]) > 0.05); i++) { const b = await a.boundingBox(), x = b.x + 24, y = b.y + 24, e = await g.evaluate(() => { const c = document.querySelector('.lienzo').getBoundingClientRect(); return [c.width, c.height]; }); const L = await valor('largo'), A = await valor(otro), esc = j.alto ? Math.min((e[0] - 76) / L, (e[1] - 66) / A, 120) : Math.min((e[0] - 76) / ((L + A) * 0.866), (e[1] - 84) / ((L + A) * 0.5), 90); const dl = j.largo - L, da = j[otro] - A, dx = j.alto ? dl * esc : (dl - da) * 0.866 * esc, dy = j.alto ? -da * esc : (dl + da) * 0.5 * esc; await g.mouse.move(x, y); await g.mouse.down(); await g.mouse.move(x + dx / 2, y + dy / 2); await g.mouse.move(x + dx, y + dy); await g.mouse.up(); r.toques++; seg += 2.2 * lento; } if (Math.abs(await valor('largo') - j.largo) > 0.051 || Math.abs(await valor(otro) - j[otro]) > 0.051) { r.jaloCorto = true; await escribir('largo', j.largo); await escribir(otro, j[otro]); } };
  // Texto cortado, encimado o partido donde no debe
  const revisar = async d => { const m = await g.evaluate(() => { const o = []; if (document.documentElement.scrollWidth > innerWidth + 1) o.push('se sale de lado'); for (const e of document.querySelectorAll('.obra3 b,.tira b,.mosaico b,.lleva button,.modos button,summary,.resto b,.uso b,.cifra strong,.caja i,.ops button,.ops b,.fila button,.pri,.sec,.cant b,.pre b,.enl,.campo label')) { if (!e.offsetParent || !e.innerText) continue; const a = document.createRange(); a.selectNodeContents(e); const q = a.getBoundingClientRect(), b = e.getBoundingClientRect(), z = parseFloat(getComputedStyle(e).fontSize); if (q.right > b.right + 2 || q.left < b.left - 2) o.push(`cortado: ${e.innerText.slice(0, 20)}`); if (e.matches('strong,.mosaico b,.tira b,.cant b,.pre b,.pri') && q.height > z * 1.9) o.push(`partido: ${e.innerText.slice(0, 20)}`); } for (const e of document.querySelectorAll('.mosaico span,.cifra span,.resto span,.mat span,.obra3 b,header h1')) { const n = [...e.childNodes].find(x => x.nodeType === 3); if (!e.offsetParent || !n) continue; let i = 0; for (const w of n.data.split(/\s+/)) { const k = n.data.indexOf(w, i); if (!w || /[가-힣]/.test(w)) continue; i = k + w.length; const a = document.createRange(); a.setStart(n, k); a.setEnd(n, i); if (a.getClientRects().length > 1) o.push('palabra partida: ' + w); } } const pri = document.querySelector('.accion .pri'); if (pri && pri.getBoundingClientRect().bottom > innerHeight + 1) o.push('botón fuera de la pantalla'); const pl = document.querySelector('.plano'); if (pl) { const z = pl.getBoundingClientRect(), ts = [...document.querySelectorAll('.tira')].map(b => b.getBoundingClientRect()); if (ts.some(b => b.left < 0 || b.right > innerWidth || b.top < z.top || b.bottom > z.bottom)) o.push('medida fuera del dibujo'); if (ts.some((a, i) => ts.some((b, k) => k > i && a.left < b.right - 12 && b.left < a.right - 12 && a.top < b.bottom - 12 && b.top < a.bottom - 12))) o.push('medidas encimadas'); } for (const e of document.querySelectorAll('.caja input')) if (e.offsetParent && e.scrollWidth > e.clientWidth + 1) o.push('número cortado: ' + e.id); const ls = [...document.querySelectorAll('.obra3 button b')].map(b => [b.innerText, b.getBoundingClientRect()]); ls.forEach(([n, a], i) => { if (a.left < 0 || a.right > innerWidth) o.push('letrero fuera: ' + n); ls.slice(i + 1).forEach(([m, b]) => { if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) o.push(`letreros encimados: ${n}, ${m}`); }); }); return o; }); for (const x of m) falla(`${d}: ${x}`); };
  const cifra = async () => +(await g.locator('.cifra strong').innerText()).replace(/,/g, '');
  // Letra grande del teléfono: crece el texto, no los botones
  const abrir = async (otra) => { await (otra ? g.reload() : g.goto(URLB)); if (p.letra) await g.evaluate(k => { for (const h of document.styleSheets) for (const r of h.cssRules) for (const x of [r, ...(r.cssRules || [])]) if (x.style?.fontSize.endsWith('px')) x.style.fontSize = parseFloat(x.style.fontSize) * k + 'px'; }, p.letra); if (otra && await g.locator('.mats, .vacia').count()) await tocar('.atras'); await g.waitForSelector('.plano, .obra, .obra3'); await g.setViewportSize({ width: p.w - 1, height: p.w < 340 ? 568 : 760 }); await g.waitForTimeout(60); await g.setViewportSize({ width: p.w, height: p.w < 340 ? 568 : 760 }); await g.waitForTimeout(60); };
  const elegir = async k => { if (await g.locator('.atras').count()) await tocar('.atras'); if (k === 'pared' || k === 'cuarto') return tocar(`.modos [data-v=${k}]`); await tocar('.modos [data-v=otro]'); await tocar(`.obra3 [data-v=${k}]`); };
  const lista = () => tocar(g.locator('.lis')), cerrada = () => g.waitForSelector('#hoja:not(.abierta)', { state: 'attached' });
  const opcion = async s => { const l = g.locator(s).first(); if (!await l.isVisible()) await tocar('.otras summary'); await tocar(s); };
  try {
    await abrir();
    // Meta: de abrir la app a mandar la lista de un cuarto a la medida, en 20 segundos
    await revisar('cuarto'); const c0 = { largo: 3 + Math.round(azar() * 50) / 10, ancho: 2.4 + Math.round(azar() * 30) / 10 };
    if (p.metodo === 'jalar') for (const k of ['largo', 'ancho']) { const b = await g.locator(`.tira[data-k=${k}]`).boundingBox(), a = await g.locator(`.tira[data-k=${k}] b`).innerText(); await g.mouse.move(b.x + 30, b.y + 20); await g.mouse.down(); await g.mouse.move(b.x + 55, b.y + (k === 'largo' ? 34 : 6), { steps: 4 }); await g.mouse.up(); r.toques++; seg += 2 * lento; if (await g.locator(`.tira[data-k=${k}] b`).innerText() === a) falla(`jalar ${k} no cambió nada`); c0[k] = parseFloat(await g.locator(`.tira[data-k=${k}] b`).innerText()); }
    else { await tocar('.tira[data-k=largo]'); for (const k of ['largo', 'ancho']) { await g.locator(`#hoja #c-${k}`).fill(String(c0[k])); await g.locator(`#hoja #c-${k}`).press('Enter'); r.toques++; seg += 2.4 * lento; } await tocar('#hoja .pri'); await cerrada(); }
    for (const k of ['largo', 'ancho']) if (Math.abs(parseFloat(await g.locator(`.tira[data-k=${k}] b`).innerText()) - c0[k]) > 0.011) falla(`cuarto: ${k} quedó mal`);
    r.aha = seg + 1; await revisar('cuarto a la medida');
    const lee = async id => +(await g.locator(`.mosaico [data-id=${id}] b`).innerText()).replace(/½/, '.5').replace(/[^\d.]/g, ''), seg0 = seg; let lleno = null;
    if (!await g.locator('.mosaico [data-id=v3]').count()) falla('la obra completa no trae hierro'); lleno = [await lee('b14'), await lee('cemento'), await lee('v3')]; await tocar('.entero [data-v="0"]'); if (await g.locator('.mosaico [data-id=v3]').count()) falla('sin estructura y todavía hay hierro');
    const nb = +(await g.locator('.mosaico [data-id=b14] b').innerText()).replace(/[^\d]/g, ''), s0 = c0.ancho * 0.15, m0 = (2 * c0.largo + 2 * (c0.ancho - 0.28)) * 2.4 + s0 * (c0.largo + c0.ancho - 0.28) - 0.9 * 2.1 - 1.2; if (Math.abs(nb - m0 * 13.125) > m0 * 0.9 + 14) falla(`cuarto ${c0.largo}×${c0.ancho}: salió ${nb}, a mano ${(m0 * 13.125).toFixed(0)}`);
    { // La obra completa, a mano: 3 hiladas bajo el piso, cimiento 40×20, columnas 15×15 a 2 m y dos soleras 15×20
      const { largo: L, ancho: A } = c0, per = 2 * (L + A), nc = 4 + 2 * (Math.ceil(L / 2 - 1e-6) - 1) + 2 * (Math.ceil(A / 2 - 1e-6) - 1), hc = 2.4 + s0 + 0.6, solo = await lee('cemento');
      const eb = nb + (per - 0.56) / 0.4 * 3 * 1.05 - (nc * 0.15 * hc + 2 * per * 0.2) / 0.08, ec = solo + (per * 0.08 + nc * 0.0225 * hc + 2 * per * 0.03) * 1.05 * 9.8 + per * 0.6 * 0.1265 - (nc * 0.15 * hc + 2 * per * 0.2) * 0.1265, ev = nc * 4 + (per * 3 + per * 8) * 1.12 / 6;
      if (Math.abs(lleno[0] - eb) > eb * 0.02 + 4) falla(`completa ${L}×${A}: ${lleno[0]} blocks, a mano ${eb.toFixed(0)}`); if (Math.abs(lleno[1] - ec) > 2.5) falla(`completa ${L}×${A}: ${lleno[1]} sacos, a mano ${ec.toFixed(1)}`); if (Math.abs(lleno[2] - ev) > ev * 0.08 + 2) falla(`completa ${L}×${A}: ${lleno[2]} varillas, a mano ${ev.toFixed(1)}`);
      await tocar('.entero [data-v="1"]'); if (await lee('cemento') !== lleno[1]) falla('ir y volver cambió la cuenta'); seg = seg0; }
    await tocar('[data-a=agregar]'); await revisar('lista del cuarto'); await tocar('[data-a=enviar]'); await g.waitForSelector('.previa img'); await tocar('[data-a=mandar]'); r.meta = seg; seg += 1;
    const d0 = await g.evaluate(() => { const d = window.__env[0]; return d && [d.text, d.files?.[0]?.size || 0]; }); if (!d0 || d0[0].split('\n').length < 6 || d0[1] < 30000 || /undefined|NaN/.test(d0[0])) falla('lo enviado está mal: ' + d0); if (d0 && !/ejemplo|example|예시/.test(d0[0])) falla('se mandó sin decir que lleva medidas de ejemplo'); await tocar('.papel [data-a=cerrar]'); await cerrada();
    if (p.edad % 2) { await tocar('[data-a=revisar]'); await revisar('revisar'); if (await g.locator('.una:not([open])').count()) await tocar('.una summary'); for (let i = 0; i < 3; i++) { await tocar(g.locator('[data-a=quien][data-v=alb]').nth(i)); if (await g.locator('[data-si]').count()) { await tocar('[data-si]'); await g.waitForTimeout(60); } } await tocar('.papel [data-a=cerrar]'); await cerrada(); if (await g.locator('.trab mark').count()) falla('confirmó y sigue diciendo ejemplo'); { const m0 = await g.locator('.mats').innerText(); await tocar('.atras'); await tocar('.entero [data-v="0"]'); await tocar('.entero [data-v="1"]'); await lista(); if (await g.locator('.trab mark').count() || await g.locator('.mats').innerText() !== m0) falla('ir y volver a solo paredes cambió lo confirmado'); } if (/ejemplo|example|예시/i.test(await g.locator('.mats').innerText())) falla('confirmó y un material sigue de ejemplo'); await tocar('[data-a=ferre]'); await revisar('ferretería'); await tocar('[data-k=cal]'); await tocar('.papel [data-a=cerrar]'); await cerrada(); if (!/0\.45/.test(await g.locator('.mats').innerText())) falla('el calibre no llegó a la lista'); }
    for (const k of ['repello', 'ceramica', 'techo', 'piso']) { await elegir('cuarto'); await tocar(`[data-a=parte][data-v=${k}]`); await revisar('cuarto con ' + k); }
    for (const j of p.trabajos) {
      await elegir(j.tipo); await g.waitForSelector('.cifra strong');
      if (await g.locator('[data-a=otro]').count()) await tocar('[data-a=otro]');
      if (j.tipo === 'pared') while (await g.locator('.vanos button').count()) { await g.locator('.vanos button').first().click(); await tocar('[data-a=sinvano]'); await g.waitForSelector('#hoja:not(.abierta)', { state: 'attached' }); }
      if (p.metodo === 'jalar' && j.largo <= 8) await jalar(j);
      else { await poner('largo', j.largo, 0.1); if (j.alto) await poner('alto', j.alto, j.tipo === 'pared' ? 0.2 : 0.1); if (j.ancho) await poner('ancho', j.ancho, 0.1); }
      if (j.grueso) { if (!await g.locator('#c-grueso').isVisible()) await tocar('.otras summary'); await poner('grueso', j.grueso, 1); } for (const k of ['a', 'b', 'piezas']) if (j[k]) await poner(k, j[k], 1);
      if (j.caras && j.caras !== 2) await tocar(`[data-k=caras][data-v="${j.caras}"]`); if (j.pieza && j.pieza !== 45) await tocar(`[data-k=pieza][data-v="${j.pieza}"]`);
      if (j.tipo === 'pared') await tocar(`[data-k=block][data-v=${j.block || 'b14'}]`);
      if (r.aha === null) { seg += 1.2 * lento; r.aha = seg; }
      for (let i = 0; i < (j.puertas || 0); i++) await tocar('[data-a=vano][data-v=puerta]'); for (let i = 0; i < (j.ventanas || 0); i++) await tocar('[data-a=vano][data-v=ventana]');
      if (j.lamina) await tocar(`[data-k=lamina][data-v=${j.lamina}]`);
      if (j.varilla) { await tocar(`[data-k=varilla][data-v=${j.varilla}]`); if (j.varillas) await escribir('varillas', j.varillas); if (j.estribo) await tocar(`[data-k=estribo][data-v=${j.estribo}]`); await escribir('cada', j.cada); }
      const e = esperado(j), c = await cifra();
      if (!e) { // Techo: lo que se compra tiene que cubrir el ancho y la caída con 20 cm de traslape
        const util = j.lamina === 'aca' ? 0.76 : 0.7, col = Math.ceil(j.largo / util - 1e-6), pie = s => { const n = s.match(/(\d+)(?: pies| ft|피트)/); return n ? +n[1] : 0; };
        let pies = pie(await g.locator('.cifra span').innerText()) * c; for (const d of await g.locator('.resto div').all()) { const p = pie(await d.locator('span').innerText()); if (p) pies += p * +(await d.locator('b').innerText()).replace(/,/g, ''); }
        const m = pies * 0.3048 / col, n = Math.max(1, Math.ceil((j.ancho - 0.2) / (16 * 0.3048 - 0.2) - 1e-6)), nec = j.ancho + (n - 1) * 0.2; if (m < nec - 0.01 || m > nec + 0.62) falla(`techo ${j.largo}×${j.ancho}: ${m.toFixed(2)} m por fila, hacen falta ${nec.toFixed(2)}`);
      } else if (Math.abs(c - e.v) > e.tol + 0.5) falla(`${j.tipo} ${j.largo}×${j.alto || j.ancho}: salió ${c}, a mano ${e.v.toFixed(1)} ± ${e.tol.toFixed(1)}`);
      await revisar(j.tipo);
      seg += 2.5 * lento; await tocar('[data-a=agregar]');
    }
    if (!await g.locator('.trab').count()) await lista(); if (await g.locator('.trab li').count() !== p.trabajos.length + 4) falla(`faltan trabajos en la lista: ${await g.locator('.trab li').count()} de ${p.trabajos.length + 4}`); await revisar('lista');
    r.total = seg;
    // Precios seguidos con Enter, y el total a mano
    await tocar('[data-a=verprecio]'); const np = await g.locator('.pre input').count(); let mano = 0; for (let i = 0; i < np; i++) { const v = 5 + i * 3.25; await g.keyboard.type(String(v)); mano += v * await g.locator('.pre input').nth(i).evaluate(e => +e.dataset.n); await g.keyboard.press('Enter'); }
    const tot0 = +(await g.locator('.total b').innerText()).replace(/[Q,]/g, ''); if (Math.abs(tot0 - mano) > 0.02) falla(`total ${tot0}, a mano ${mano}`); await revisar('precios'); await tocar('[data-a=verprecio]');
    // Otra obra aparte y de vuelta: nada se mezcla
    { const n = await g.locator('.trab li').count(); await tocar('[data-a=obras]'); await tocar('[data-a=nuevaobra]'); await cerrada(); await g.waitForSelector('.plano'); await tocar('[data-a=modo][data-v=pared]'); await tocar('[data-a=obras]'); await tocar('[data-a=nuevaobra]'); await cerrada(); await g.waitForSelector('.plano'); await tocar('[data-a=agregar]'); if (await g.locator('.trab li').count() !== 4) falla('la obra nueva no empezó limpia'); await tocar('[data-a=obras]'); await revisar('obras'); await tocar('.obras li:first-child button'); await cerrada(); if (await g.locator('.trab li').count() !== n) falla('la primera obra cambió'); }
    // Vaciar un campo no cambia la cuenta
    { await elegir('pared'); if (await g.locator('[data-a=otro]').count()) await tocar('[data-a=otro]'); const a = await cifra(); await g.locator('#c-largo').fill(''); await g.locator('#c-largo').press('Enter'); if (await cifra() !== a) falla('vaciar el largo cambió la cuenta'); await lista(); }
    // Otro día: compró lo primero, vuelve, sigue todo ahí
    await tocar('.mats [data-a=compra]'); { const c = g.locator('#c-compro'), n = +(await c.inputValue()); await c.fill(String(Math.max(1, Math.floor(n / 3)))); await revisar('anotar compra'); await tocar('[data-a=anotar]'); await cerrada(); if (n > 1.5 && !await g.locator('.mats mark').count()) falla('compró una parte y no dice cuánto falta'); }
    await tocar('[data-a=tengo]'); await abrir(true); await lista(); if (await g.locator('.mats .hecho').count() < 1) falla('olvidó lo comprado');
    // Semanas después: compra por etapas, cierra la app entre una y otra, y al final lo tiene todo
    if (await g.locator('.etapas').count()) {
      const cifras = () => g.$$eval('.mats li', ls => ls.map(l => [l.querySelector('.chq').dataset.v, +l.querySelector('.chq').dataset.n])), todo = Object.fromEntries(await cifras()), suma = {}, ks = await g.$$eval('.etapas button', bs => bs.map(b => b.dataset.v).filter(Boolean));
      for (const k of ks) { await tocar(`.etapas [data-v=${k}]`); for (const [id, n] of await cifras()) suma[id] = (suma[id] || 0) + n; }
      for (const id in todo) if ((suma[id] || 0) < todo[id] - 0.02 || suma[id] > todo[id] + ks.length) falla(`etapas: ${id} suma ${suma[id]}, la lista dice ${todo[id]}`);
      await revisar('etapa'); await tocar('[data-a=enviar]'); await g.waitForSelector('.previa img'); await tocar('[data-a=parafam][data-v="1"]'); await g.waitForTimeout(200); await g.waitForSelector('.previa img'); await revisar('para la familia'); await tocar('#hoja .tit [data-a=cerrar]'); await cerrada();
      for (let i = 0; i < ks.length; i++) { await abrir(true); if (!await g.locator('.sigue').count()) { falla('no dice en qué quedó la obra'); break; } await revisar('inicio con obra empezada'); if (!await g.locator('.sigue svg').count()) break; await tocar('.sigue'); await tocar('[data-a=yacompre]'); if (i % 2) await g.locator('#c-pago').fill('1500'); await revisar('pago de la etapa'); await tocar(`#hoja [data-a=pago]${i % 2 ? '[data-v="1"]' : ':not([data-v])'}`); await cerrada(); }
      await tocar('.etapas button >> nth=0'); if (await g.locator('.mats li:not(.hecho)').count()) falla('compró todas las etapas y la lista dice que falta');
    }
    await elegir('mezcla'); await tocar('[data-a=sacos] >> nth=1'); if (/NaN|undefined/.test(await g.locator('#app').innerText())) falla('mezcla con texto roto'); await revisar('mezcla'); await tocar('.atras'); await lista();
    const sacos = async () => { const f = g.locator('.mats li', { has: g.locator('[data-v=cemento]') }); return await f.count() ? +(await f.locator('.cant b').innerText()) : null; }, s1 = await sacos();
    await tocar('[data-a=ajustes]'); await tocar('[data-a=saco][data-v="50"]'); await tocar('[data-a=pais][data-v=otro]'); await revisar('ajustes'); await tocar('.papel [data-a=cerrar]'); await cerrada();
    const s2 = await sacos(); if (s1 !== null && (s2 > s1 || s2 * 50 < (s1 - 5) * 42.5 - 0.01)) falla(`sacos de 50: ${s2}, de 42.5: ${s1}`); await revisar('lista, otro país');
    // Toques al azar: nada debe romperse
    for (let i = 0; i < 14; i++) { const n = await g.locator('button:visible').count(); if (!n) { falla('sin botones'); break; } const b = g.locator('button:visible').nth(Math.floor(azar() * n)); await b.click({ timeout: 700, force: true }).catch(() => {}); }
    const tx = await g.locator('body').innerText(); if (/NaN|undefined|Infinity/.test(tx)) falla('texto roto tras toques al azar');
  } catch (e) { falla('se trabó: ' + e.message.split('\n')[0]); }
  await ctx.close().catch(() => {}); return r;
}
const fin = Date.now() + minutos * 6e4, t0 = Date.now(), tot = { rondas: 0, sesiones: 0, uso: 0, fallos: {} }; let ult;
do {
  const cola = [...PERSONAS], out = []; await Promise.all([1, 2, 3].map(async () => { while (cola.length) out.push(await sesion(cola.shift())); }));
  if (tot.rondas % 20 === 19) { await nav.close().catch(() => {}); nav = await abrirNav(); }
  tot.rondas++; tot.sesiones += out.length; ult = out; for (const r of out) { tot.uso += r.total; for (const f of r.fallos) { const k = `${r.nombre}: ${f}`; if (!tot.fallos[k]) console.log('NUEVO', k); tot.fallos[k] = (tot.fallos[k] || 0) + 1; } }
  const med = k => { const a = out.map(r => r[k]).filter(x => x).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; };
  console.log(JSON.stringify({ ronda: tot.rondas, min: +((Date.now() - t0) / 6e4).toFixed(1), sinFallo: out.filter(r => !r.fallos.length).length, de: out.length, ahaMediana: +med('aha').toFixed(1), ahaPeor: +Math.max(...out.map(r => r.aha || 0)).toFixed(1), metaMediana: +med('meta').toFixed(1), metaPeor: +Math.max(...out.map(r => r.meta || 0)).toFixed(1), listaMediana: +med('total').toFixed(1), toques: med('toques'), usoHoras: +(tot.uso / 3600).toFixed(2) }));
} while (Date.now() < fin);
for (const [k, n] of Object.entries(tot.fallos)) console.log('FALLO', n, k);
if (process.env.DETALLE) for (const r of ult) console.log(r.nombre, r.aha?.toFixed(0), r.total.toFixed(0), r.toques, r.jaloCorto ? 'jaló corto' : '');
await nav.close(); srv.close(); process.exit(Object.keys(tot.fallos).length ? 1 : 0);
