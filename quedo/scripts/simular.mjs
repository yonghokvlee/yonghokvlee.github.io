// Cada persona usa la app de verdad en un navegador, día por día, con su propia gasolina y desgaste "reales".
// Lo medido: toques, tiempo estimado, exactitud frente a la verdad, errores y pantallas cortadas.
// Lo supuesto: cuánto tarda cada toque y cuándo alguien se cansa. Sirve para comparar versiones, no para predecir la calle.
// Uso: node scripts/simular.mjs [minutos=0 (una ronda)] [días=35] [semilla=1]
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { PERSONAS } from './personas.mjs'; import { MONEDAS, piezasNuevas } from '../www/js/cuentas.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), MIN = +(process.argv[2] || 0), DIAS = +(process.argv[3] || 35), SEM = +(process.argv[4] || 1);
const TIPO = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(RAIZ, 'www', q.url === '/' ? 'index.html' : q.url.split('?')[0]); try { r.setHeader('content-type', TIPO[f.split('.').pop()] || 'text/plain'); r.end(fs.readFileSync(f)); } catch { r.statusCode = 404; r.end(); } }).listen(0); await new Promise(r => srv.on('listening', r));
const URL0 = `http://localhost:${srv.address().port}/`, navegador = await chromium.launch();
const azar = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const med = (L, q = .5) => { const s = [...L].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : 0; }, media = L => L.reduce((a, b) => a + b, 0) / (L.length || 1);
const n2 = n => String(n).padStart(2, '0');

async function vida(q, semilla) { let p, ctx; try { return await vida_(q, semilla, x => [p, ctx] = x); } catch (e) { e.message += ' || ' + await p.evaluate(() => document.querySelector('#app').innerText.replace(/\s+/g, ' ').slice(0, 160)).catch(() => ''); await ctx.close().catch(() => { }); throw e; } }
async function vida_(q, semilla, dame) {
  const R = azar(semilla * 1000 + q.i), g = () => (R() + R() + R() - 1.5) / 1.5, ctx = await navegador.newContext({ viewport: { width: q.pant[0], height: q.pant[1] }, locale: q.loc, timezoneId: q.zona, reducedMotion: 'reduce', serviceWorkers: 'block' }), p = await ctx.newPage(); dame([p, ctx]);
  const o = { q, errores: [], cortes: new Set(), cierres: [], primera: null, dias: 0, apuntados: 0, tarde: 0, seg: 0, visitas: 0, sorpresa: 0, vio: { semana: 0, moto: 0, mejor: 0, meta: 0 }, notas: [], tocoManejando: 0 };
  p.on('pageerror', e => o.errores.push(e.message)); p.on('console', m => m.type() === 'error' && o.errores.push(m.text()));
  let toques = 0, seg = 0; const visto = {};
  const lento = 1 + Math.max(0, q.edad - 35) * .018 + q.torpe * 2;
  const leer = async () => { // tiempo de leer lo nuevo de la pantalla y revisión de que todo se vea
    const r = await p.evaluate(() => {
      const W = innerWidth, H = innerHeight, mal = []; for (const e of document.querySelectorAll('#app *')) { const b = e.getBoundingClientRect(); if (!b.width || e.closest('svg') && e.tagName !== 'svg') continue; const n = e.className?.baseVal ?? e.className, id = e.tagName + '.' + n + ' ' + (e.textContent || '').slice(0, 24);
        if (b.right > W + 1.5 || b.left < -6) mal.push('ancho ' + id); if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth && /BUTTON|OUTPUT|SPAN/.test(e.tagName) && getComputedStyle(e).display !== 'inline') mal.push('texto ' + id);
        if (e.tagName === 'BUTTON' && !e.disabled && !e.closest(".cuad7") && b.height < (H < 600 ? 36 : 43)) mal.push('chico ' + id); if (!e.closest('.pag') && !e.closest('.preg') && b.bottom > H + 1.5) mal.push('abajo ' + id); }
      const c = document.querySelector('.camino'), s = document.querySelector('.suelo'); if (c && s && s.getBoundingClientRect().bottom > c.getBoundingClientRect().top + 2) mal.push('cielo encimado');
      const pr = document.querySelector('.preg'); if (pr && pr.scrollHeight > pr.clientHeight + 2) mal.push('pregunta con desplazamiento ' + pr.querySelector('h1').textContent + ' ' + (pr.scrollHeight - pr.clientHeight)); return { mal, txt: document.querySelector('#app').innerText.replace(/^[\d.+]$/gm, '') };
    });
    r.mal.forEach(x => o.cortes.add(`${q.pant.join('x')} ${q.idioma}: ${x}`)); const k = r.txt.replace(/[\d.,]+/g, '#').slice(0, 60), v = visto[k] = (visto[k] || 0) + 1;
    seg += (v === 1 ? 1 + (r.txt.match(/\p{L}{2,}/gu) || []).length / 4.5 : v < 4 ? 1.6 : 1) * lento; return r.txt;
  };
  // Se toca con click(), que la app no toma por toque doble; antes se comprueba que el botón se ve y que nada lo tapa
  const toca = async (a, v) => { toques++; seg += (a === 'tecla' ? .42 : .75) * lento; const q = `[data-a="${a}"]${v !== undefined ? `[data-v="${v}"]` : ''}`, m = await p.evaluate(q => { const b = document.querySelector(q); if (!b) return 'no está'; b.scrollIntoView({ block: 'nearest' }); let r = b.getBoundingClientRect(), z = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!b.contains(z)) { b.scrollIntoView({ block: 'center' }); r = b.getBoundingClientRect(); z = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); } if (!b.contains(z) && !z?.closest('#aviso')) return 'tapado'; b.click(); return ''; }, q); if (m) throw Error(`${m} ${q} || ${(await p.innerText('#app')).replace(/\s+/g, ' ').slice(0, 160)}`); await p.waitForTimeout(5); };
  const teclea = async s => { for (const k of String(s)) { if (R() < q.torpe) { await toca('tecla', '5'); await toca('tecla', 'x'); } await toca('tecla', k); } };
  const estado = () => p.evaluate(() => JSON.parse(localStorage.mequedo || '{"dias":[],"turno":null}')), hay = s => p.locator(s).count();
  const f = q.zona === 'Asia/Seoul' ? 1 : 1, dia0 = new Date(2026, 10, 2), cuando = (d, h) => { const x = new Date(dia0); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${n2(x.getMonth() + 1)}-${n2(x.getDate())}T${n2(Math.floor(h))}:${n2(Math.floor(h % 1 * 60))}:00${{ 'Asia/Seoul': '+09:00', 'America/New_York': '-05:00', 'America/Santo_Domingo': '-04:00', 'America/Bogota': '-05:00', 'America/Lima': '-05:00' }[q.zona] || '-06:00'}`; };
  await p.clock.install({ time: new Date(cuando(0, 7)) }); await p.goto(URL0); await p.waitForSelector('[data-a=introfin]');
  const libres = new Set(); while (libres.size < q.libres) libres.add(Math.floor(R() * 7));
  let S = await estado(), mon = null, F, precio, tanque = 0, pend = [], animo = .82 + (q.salta > .2 ? -.12 : 0); const verdad = [], real = {}; let vivo = true;
  const abre = async (d, h) => { await p.evaluate(() => document.dispatchEvent(new Event('pointerdown'))); await p.clock.setFixedTime(new Date(cuando(d, h))); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); toques = 0; seg = 0; o.visitas++; };
  // Lo que de verdad paga cada rato frente a su promedio: es supuesto y distinto por persona
  const rate = { m: .7 + R() * .3, d: .95 + R() * .3, t: .65 + R() * .3, n: 1.05 + R() * .4 }, franja = h => h % 24 >= 5 && h % 24 < 11 ? 'm' : h % 24 >= 11 && h % 24 < 15 ? 'd' : h % 24 >= 15 && h % 24 < 18 ? 't' : 'n'; o.rate = rate;
  async function cierra(j) { // j: jornada real
    const t0 = toques, s0 = seg; await leer(); const partes = q.quien.includes('tres') ? 3 : q.quien.includes('dos') ? 2 : 1, primera = !o.cierres.length, B = {};
    for (let h = 0; h < j.min / 60; h += .5) { const k = franja(j.ini + h); B[k] = (B[k] || 0) + 30; } for (const k in B) if (B[k] < 60) { const z = B[k]; delete B[k]; const w = Object.keys(B)[0]; if (w) B[w] += z; else B[k] = 60; }
    const peso = Object.entries(B).reduce((a, [k, m]) => a + rate[k] * m, 0); if (await hay('.junto')) { await toca('junto'); await leer(); }
    const L = Object.entries(B).map(([k, m]) => [k, Math.min(390, m), Math.round(j.ent * rate[k] * m / peso)]); L[0][2] += Math.round(j.ent) - L.reduce((a, x) => a + x[2], 0);
    for (const [k, m, e] of L) {
      if (await p.locator(`[data-a=rato][data-v=${k}]`).getAttribute('aria-pressed') !== 'true') await toca('rato', k); if (o.cierres.length < 2) await leer();
      let r = e; const T = []; for (let i = 1; i < partes; i++) { const x = Math.round(r * (.3 + R() * .3)); T.push(x); r -= x; } T.push(r); await teclea(T.join('+'));
      const H = Math.floor(m / 60); if (await p.locator(`[data-a=hora][data-v="${H}"]`).getAttribute('aria-pressed') !== 'true') await toca('hora', H); if ((await p.locator('[data-a=media]').getAttribute('aria-pressed') === 'true') !== m % 60 > 0) await toca('media');
    }
    await toca('rato', 'gas'); if (o.cierres.length < 2) await leer();
    if (q.quien.includes('Excel')) { await toca('sub', 'km'); await teclea(Math.round(j.km)); await toca('subfin'); await p.waitForTimeout(25); } if (j.otro) { await toca('sub', 'otro'); await leer(); await teclea(Math.round(j.otro)); await toca('subfin'); await p.waitForTimeout(25); }
    if (j.ech) { await teclea(Math.round(j.ech)); const Q = p.locator('[data-a=dura][aria-pressed=true]'), sug = await Q.count() ? await Q.getAttribute('data-v') : 0, quiere = Math.min(7, Math.max(1, Math.round(j.dura + g() * .6))); if (+sug !== quiere && (!sug || R() < .8)) await toca('dura', quiere); }
    await toca('sig'); if (await hay('.hoja')) await toca('sig'); if (await hay('[data-a=subfin]')) { await leer(); if (R() < .8) await teclea(Math.round(j.km / 10) * 10 || 10); await toca('subfin'); await p.waitForTimeout(25); } const seg1 = seg - s0; const x = await leer(); if (primera || /Hasta ahora no|menos por hora|más por hora que|mejor marca|less an hour|more an hour than|best yet|더 남았어요|덜 남았어요|최고 기록/.test(x)) o.nuevas = (o.nuevas || 0) + 1; o.cierres.push({ toques: toques - t0, seg: seg1, d: j.d });
    await p.waitForTimeout(510); if (q.fijo && await hay('.vista [data-a=fijo]')) { await toca('fijo'); await leer(); await teclea(Math.round(q.fijo * F)); await toca('numok'); await p.waitForTimeout(40); if (await hay('[data-a=numok]')) { await leer(); await teclea(26); await toca('numok'); } await p.waitForTimeout(25); } await toca('fin'); return x;
  }
  for (let d = 0; d < DIAS && vivo; d++) {
    const trabaja = !libres.has(d % 7); if (d % 7 === 6 && q.quien.includes('domingo') || !trabaja && !pend.length) { if (!pend.length) continue; }
    if (trabaja) {
      o.dias++; const fin = d % 7 >= 4, h = Math.max(2, q.horas + g() * 2), ini = q.quien.includes('noche') || q.quien.includes('저녁') ? 17 : 9 + g() * 1.5, km = q.horas * 11 * (h / q.horas) * (1 + g() * .35);
      if (!mon) { S = await estado(); await abre(d, ini); mon = await p.evaluate(async () => { const C = await import('./js/cuentas.js'), l = navigator.language.split('-'); return C.monedaDe(l[1], Intl.DateTimeFormat().resolvedOptions().timeZone); }); F = MONEDAS[mon].f; precio = 8.7 * F; for (const x of piezasNuevas(mon)) real[x.id] = { costo: x.costo * q.real * (.85 + R() * .3), cada: x.cada, km: x.cada * (R() * .5) }; }
      const lit = km / q.kml, gas = q.llena ? lit * precio : 0; const des = Object.values(real).reduce((a, x) => a + x.costo / x.cada, 0) * km, ent = q.bruto * F * h * (fin ? 1.18 : .96) * (1 + g() * .25);
      let ech = 0, dura = 1; tanque -= lit; if (q.llena && tanque < 0) { dura = q.llena; ech = Math.ceil(lit * q.llena * precio / (5 * F)) * 5 * F; tanque += ech / precio; }
      const j = { d, ent: Math.round(ent), ech, dura, ini, min: h * 60, km, otro: R() < .12 ? 25 * F : 0, gas, des, fijo: q.fijo * F / (30.4 * (7 - q.libres) / 7) }; verdad.push(j); for (const k in real) real[k].km += km;
            const hf = ini + h, dd = d + Math.floor(hf / 24); if (R() < q.salta || R() > animo + .15) { pend.push(j); continue; }
      await abre(dd, hf % 24); if (d === 0 || !o.primera) { const t0 = toques; if (await hay('[data-a=introfin]')) { await leer(); await toca('introfin'); } await cierra(j); o.primera = { seg, toques }; { const e = await estado(), z = e.dias[0]; o.sorpresa = z ? (z.moto + z.fijo + (z.ech / z.dura) + z.otro) / z.ent : 0; } o.apuntados++; j.ap = 1; }
      else { if (dd > d) { await toca('tab', 'semana'); if (!await hay(`[data-a=nuevo][data-v="${cuando(d, 12).slice(0, 10)}"]`)) await toca('sem', 1); await toca('nuevo', cuando(d, 12).slice(0, 10)).catch(() => { }); if (!await hay('.teclas')) throw new Error('día de ayer no se deja apuntar'); } else await toca('apuntar'); await cierra(j); o.apuntados++; j.ap = 1; }
      o.seg += seg; seg = 0;
      if (q.ajusta && o.apuntados === 3) { await toca('tab', 'moto'); await leer(); o.vio.moto++; for (const id of ['aceite', 'trasera', 'servicio', 'cadena']) { await toca('pieza', id); await toca('edit', 'costo'); await teclea(Math.round(real[id].costo)); await toca('numok'); await p.waitForTimeout(25); await toca('volver'); await p.waitForTimeout(25); } if (q.fijo && !(await estado()).fijo) { await toca('fijo'); await teclea(Math.round(q.fijo * F)); await toca('numok'); await p.waitForTimeout(25); } o.seg += seg; seg = 0; }
      S = await estado(); // cambios de piezas reales
      for (const k in real) if (real[k].km >= real[k].cada) { real[k].km = 0; if (R() < .8) { await toca('tab', 'moto'); await toca('pieza', k); await toca('cambie'); await teclea(Math.round(real[k].costo)); await toca('numok'); await p.waitForTimeout(25); await toca('volver'); await p.waitForTimeout(25); o.vio.moto++; o.seg += seg; } }
    }
    // Días atrasados: los recupera desde Semana si se acuerda (sobre todo el fin de semana)
    if (pend.length && (d % 7 === 6 || R() < .5) && o.primera) {
      await abre(d, 21); await toca('tab', 'semana'); await leer(); for (const j of pend.splice(0)) { if (d - j.d > 13 || R() < .2) continue; const fx = cuando(j.d, 12).slice(0, 10); if (await p.locator(`[data-a=nuevo][data-v="${fx}"]`).count()) await toca('nuevo', fx); else { if (!await hay('[data-a=qdia]')) await toca('tab', 'semana'); await toca('qdia'); await p.fill('#fecha', fx); await toca('nuevafecha'); if (!await hay('.teclas')) { await toca('tab', 'semana').catch(() => p.goto(URL0)); continue; } } await cierra(j); j.ap = 1; o.tarde++; } o.seg += seg;
    } else if (d % 7 === 6 && o.primera) { await abre(d, 20); await toca('tab', 'semana'); const x = await leer(); o.vio.semana++; if (d > 20 && /mejor día|best day|가장 좋아요/.test(x)) o.vio.mejor = 1; if (d === 13 && R() < .5) { await toca('meta'); await teclea(Math.round(q.bruto * F * q.horas * 3)); await toca('numok'); await p.waitForTimeout(25); o.vio.meta = 1; } o.seg += seg; }
    // Ánimo (supuesto): baja con el roce, sube cuando la app le enseña algo
    const u = o.cierres.at(-1); if (u) animo += ((u.seg < 25 ? .012 : u.seg < 40 ? 0 : -.02) + (o.sorpresa > .15 ? .004 : -.002) + (d % 7 === 6 ? .01 : 0)); animo = Math.min(.97, animo); if (animo < .35) { vivo = false; o.dejo = d; }
  }
  S = await estado(); const C = await import('../www/js/cuentas.js'), T = C.todos(S), ap = verdad.filter(j => j.ap), sum = (L, k) => L.reduce((a, x) => a + x[k], 0);
  const vNeto = sum(ap, 'ent') - sum(ap, 'gas') - sum(ap, 'des') - sum(ap, 'otro') - (q.fijo ? sum(ap, 'fijo') : 0); const aNeto = C.juntar(T).neto;
  o.exacto = Math.abs(aNeto - vNeto) / sum(ap, 'ent'); o.sesgo = (aNeto - vNeto) / sum(ap, 'ent'); o.nApp = T.length; o.nVerdad = ap.length;
  o.gasErr = q.llena ? C.juntar(T).gas / (sum(ap, 'gas') || 1) - 1 : 0; o.motoErr = C.juntar(T).moto / sum(ap, 'des') - 1; o.fijoErr = q.fijo ? C.juntar(T).fijo / sum(ap, 'fijo') - 1 : 0;
  o.cortes = [...o.cortes]; { const F2 = C.fecha(new Date(dia0.getTime() + DIAS * 864e5)), cs = C.consejo(S, F2), si = Object.keys(rate).filter(k => C.porRato(S).find(x => x.k === k).n >= 4); if (cs.seguro) o.acierto = si.reduce((a, b) => rate[a] > rate[b] ? a : b) === cs.k; const u = C.planUsual(S), E = C.espera(S); if (S.dias.length > 5) o.plan = C.sumaPlan(S, E, C.planMejor(S, u)).neto / C.sumaPlan(S, E, u).neto - 1; }
  await ctx.close(); return o;
}

async function ronda(sem) {
  const cola = PERSONAS.filter(q => !process.env.SOLO || process.env.SOLO.split(',').includes(q.nombre)), res = []; await Promise.all(Array.from({ length: 4 }, async () => { for (let q; q = cola.shift();) try { res.push(await vida(q, sem)); } catch (e) { res.push({ q, roto: e.message.replace(/\s+/g, ' ').replace(/ - (retrying|waiting|\d+ ×|element is|scrolling|done).*?(?= - |\|\|)/g, '').slice(0, 420), errores: [], cortes: [], cierres: [] }); } }));
  const B = res.filter(r => !r.roto), tarde = B.flatMap(r => r.cierres.filter(c => c.d >= 7)), pts = (v, bien, mal) => Math.max(0, Math.min(1, (v - mal) / (bien - mal)));
  const m = { sem, personas: res.length, rotos: res.filter(r => r.roto).map(r => r.q.nombre + ': ' + r.roto), dias: B.reduce((a, r) => a + r.dias, 0), primeraSeg: med(B.map(r => r.primera?.seg || 99)), primeraP90: med(B.map(r => r.primera?.seg || 99), .9), cierreSeg: med(tarde.map(c => c.seg)), cierreP90: med(tarde.map(c => c.seg), .9), toques: med(tarde.map(c => c.toques)),
    sorpresa: med(B.map(r => r.sorpresa)), apuntado: media(B.map(r => r.nVerdad / r.dias)), exacto: med(B.map(r => r.exacto)), exactoP90: med(B.map(r => r.exacto), .9), gasErr: med(B.map(r => Math.abs(r.gasErr))), motoErr: med(B.map(r => Math.abs(r.motoErr))), fijoErr: med(B.filter(r => r.q.fijo).map(r => Math.abs(r.fijoErr))),
    novedad: med(B.map(r => (r.nuevas || 0) / (r.cierres.length || 1))), segDia: med(B.map(r => r.seg / r.dias)), consejoSeguro: B.filter(r => r.acierto !== undefined).length, acierta: B.filter(r => r.acierto).length, planMas: med(B.filter(r => r.plan !== undefined).map(r => r.plan)), siguen: B.filter(r => !r.dejo).length, errores: [...new Set(B.flatMap(r => r.errores))], cortes: [...new Set(B.flatMap(r => r.cortes))], notas: Object.entries(B.flatMap(r => r.notas || []).reduce((a, x) => (a[x.replace(/\d+/, 'N')] = (a[x.replace(/\d+/, 'N')] || 0) + 1, a), {})), descuadre: B.filter(r => r.nApp !== r.nVerdad).map(r => `${r.q.nombre} ${r.nApp}/${r.nVerdad}`), peores: [...B].sort((a, b) => b.exacto - a.exacto).slice(0, 6).map(r => `${r.q.nombre} ${(r.sesgo * 100).toFixed(1)}% (gas ${(r.gasErr * 100).toFixed(0)}%, moto ${(r.motoErr * 100).toFixed(0)}%, fijo ${(r.fijoErr * 100).toFixed(0)}%)`), lentos: [...B].sort((a, b) => med(b.cierres.map(c => c.seg)) - med(a.cierres.map(c => c.seg))).slice(0, 4).map(r => `${r.q.nombre} ${med(r.cierres.map(c => c.seg)).toFixed(0)} s`) };
  const n = { 'aha (25)': 25 * (.6 * pts(m.primeraSeg, 35, 90) + .4 * pts(m.sorpresa, .15, .02)), 'uso diario (20)': 20 * (.5 * pts(m.cierreSeg, 15, 45) + .5 * pts(m.apuntado, .9, .5)), 'exactitud (20)': 20 * (.6 * pts(m.exacto, .02, .12) + .4 * pts(m.exactoP90, .06, .25)), 'gusto: cierres con algo nuevo que contar (10)': 10 * pts(m.novedad, .3, .05), 'permanencia (5)': 5 * pts(m.segDia, 45, 10), 'acabado: pantallas sin cortes ni encimados (10)': 10 * pts(m.cortes.length, 0, 12), 'sin fallos (10)': m.rotos.length || m.errores.length || m.descuadre.length ? 0 : 10 };
  m.nota = Object.fromEntries(Object.entries(n).map(([k, v]) => [k, +v.toFixed(1)])); m.total = +Object.values(n).reduce((a, b) => a + b, 0).toFixed(1); return m;
}
const t0 = Date.now(), H = []; let sem = SEM; fs.mkdirSync(path.join(RAIZ, 'pruebas'), { recursive: true });
do { const m = await ronda(sem++); H.push(m); fs.writeFileSync(path.join(RAIZ, 'pruebas/simulacion.json'), JSON.stringify({ minutos: (Date.now() - t0) / 6e4, rondas: H }, null, 1)); console.log(H.length === 1 && !MIN ? JSON.stringify(m, null, 1) : `${((Date.now() - t0) / 6e4).toFixed(1)} min · semilla ${m.sem} · ${m.total} · primera ${m.primeraSeg.toFixed(0)} s · cierre ${m.cierreSeg.toFixed(0)}/${m.cierreP90.toFixed(0)} s · exacto ${(m.exacto * 100).toFixed(1)}/${(m.exactoP90 * 100).toFixed(1)}% · rotos ${m.rotos.length} · errores ${m.errores.length} · cortes ${m.cortes.length} · descuadre ${m.descuadre.length}`); } while (Date.now() - t0 < MIN * 6e4);
if (MIN) { const c = k => med(H.map(m => m[k])); console.log(JSON.stringify({ rondas: H.length, minutos: (Date.now() - t0) / 6e4, dias: H.reduce((a, m) => a + m.dias, 0), total: c('total'), primeraSeg: c('primeraSeg'), cierreSeg: c('cierreSeg'), exacto: c('exacto'), exactoP90: c('exactoP90'), apuntado: c('apuntado'), segDia: c('segDia'), rotos: [...new Set(H.flatMap(m => m.rotos))].slice(0, 20), errores: [...new Set(H.flatMap(m => m.errores))], cortes: [...new Set(H.flatMap(m => m.cortes))].slice(0, 30), descuadre: [...new Set(H.flatMap(m => m.descuadre))].slice(0, 20) }, null, 1)); }
await navegador.close(); srv.close();
