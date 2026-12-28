// Cada persona usa la app de verdad en Chromium: primer documento, cobro y segundo documento otro día.
// Uso: node scripts/simular.mjs [semilla] [carpeta]. Los segundos son un modelo (toques, letras y lectura), no gente real.
import { chromium, abrir, srv, U } from '../tests/base.mjs'; import { PERSONAS } from './personas.mjs'; import { OFICIOS, HOJA, impuesto, plazo } from '../www/js/textos.js'; import { plata, leeMonto, MONEDAS } from '../www/js/core.js';
import { revisarPdf, pintar, compararTinta } from '../tests/pdf.mjs'; import fs from 'fs';
const seed0 = +process.argv[2] || 1, sal = process.argv[3] || '/tmp/sim'; fs.mkdirSync(sal, { recursive: true });
const PNG = fs.readFileSync(new URL('../www/icono-192.png', import.meta.url));
const b = await chromium.launch(), res = [], todas = [];
async function una(P, i) {
  let s = (seed0 * 7919 + i * 104729) >>> 0; const az = n => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32 * n; }, ent = (a, z) => a + Math.floor(az(z - a + 1));
  const l = P.l.slice(0, 2), z = { SV: 'El_Salvador', HN: 'Tegucigalpa', MX: 'Mexico_City', CR: 'Costa_Rica', CO: 'Bogota', PE: 'Lima', US: 'Chicago' }[P.l.slice(3)], p = await abrir(b, { z: z && !/Antigua/.test(P.n) && 'America/' + z, l: P.l, w: P.w, h: P.w < 340 ? 568 : 740 }); let seg = 0, toques = 0; const F = p.fallas, hitos = {}, mal = x => F.push(x);
  const TT = [0, 1.1, 1.6, 2.6][P.v], TL = [0, .22, .34, .6][P.v]; // segundos por toque y por letra
  const toca = async sel => { await p.locator(sel).first().click({ timeout: 4000 }); toques++; seg += TT; await p.waitForTimeout(25); };
  const escribe = async (sel, x) => { x = String(x); const e = p.locator(sel); if (!await e.evaluate(n => n === document.activeElement)) { toques++; seg += TT; } await e.fill(x); seg += x.length * TL; };
  const L0 = HOJA[P.hoja || l], idi = () => p.evaluate(() => document.documentElement.lang);
  const bajar = async (sel, n) => { if (!sel.includes('sacar')) await toca('[data-a=mandar]'); const [d] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), toca(sel)]); const f = `${sal}/${i}-${n}`; await d.saveAs(f); await p.waitForTimeout(60);
    if (n.endsWith('.pdf')) { await p.waitForFunction(() => document.querySelector('#vista canvas') && !document.querySelector('.hueco')); const cs = await p.evaluate(() => [...document.querySelectorAll('#vista canvas')].map(c => { const o = document.createElement('canvas'); o.width = 900; o.height = Math.round(c.height * 900 / c.width); const g = o.getContext('2d'); g.drawImage(c, 0, 0, o.width, o.height); const q = g.getImageData(0, 0, o.width, o.height).data; let s = ''; for (let i = 0; i < q.length; i += 4) s += String.fromCharCode(Math.round(q[i] * .3 + q[i + 1] * .59 + q[i + 2] * .11)); return { w: o.width, h: o.height, s: btoa(s) }; })); cs.forEach((c, k) => { const m = compararTinta({ w: c.w, h: c.h, d: Buffer.from(c.s, 'base64') }, pintar(f, k + 1, 900)); if (m > 3) mal(`${n} hoja ${k + 1}: el PDF no se ve como la pantalla (${m} cuadros)`); }); }
    return f; };
  const mon = { GT: 'GTQ', SV: 'USD', HN: 'HNL', MX: 'MXN', CR: 'CRC', CO: 'COP', PE: 'PEN', US: 'USD', KR: 'GTQ' }[/Antigua/.test(P.n) ? 'GT' : P.l.slice(3)], K = { GTQ: 1, USD: .3, HNL: 3, MXN: 2.5, CRC: 60, COP: 500, PEN: .5 }[mon];
  const NOM = { es: ['Doña Marta Estrada', 'Ing. Carlos Xicará', 'Colegio Santa Lucía', 'Lic. Peña'], en: ['Mrs. O’Neill', 'Grace Chen', 'St. Mary School', 'Bob'], ko: ['김민수', '과테말라 한인교회', '㈜대성무역', 'Sr. Pérez'] }[P.hoja || l], TRA = { es: ['Reparación de cocina', 'Portón principal', 'Pedido de noviembre', 'Mantenimiento'], en: ['Kitchen repair', 'Front gate', 'November order', 'Maintenance'], ko: ['주방 수리', '대문 교체', '11월 주문', '정기 점검'] }[P.hoja || l];
  const EXTRA = { es: ', incluye materiales de primera, herrajes, transporte y limpieza final del área de trabajo', en: ', including first-quality materials, hardware, transport and final cleanup of the work area', ko: ', 고급 자재와 부속, 운송, 작업 구역 마무리 청소까지 모두 포함한 금액입니다' }[P.hoja || l];
  const pr = () => mon === 'CRC' || mon === 'COP' ? Math.round(ent(5, 400) * K) * 100 : Math.round(ent(25, 4500) * K * (az(1) < .2 ? 1.005 : 1) * 4) / 4;
  const otro = async () => { await p.evaluate(() => { document.querySelector('#rd').viejo = 1; }); await toca('[data-a=rotro]'); await p.waitForFunction(() => { const x = document.querySelector('#rd'); return x && !x.viejo; }); };
  let olvidos = 0; const espera = []; // lo que debe decir la hoja, calculado aquí aparte
  async function renglones(n, nuevo) {
    let sub = 0; if (P.pega && nuevo) { const it = [[2, 'puertas de cedro', 850], [1, 'Barniz', 120], [3, 'galones de pintura', 95]]; await toca('[data-a=renglon][data-i="-1"]'); await p.evaluate(x => { const d = new DataTransfer(); d.setData('text', x); document.querySelector('#rd').dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, it.map(x => `- ${x[0]} ${x[1]} ${x[2]}`).join('\n')); seg += 5; await p.waitForTimeout(60); return it.reduce((a, x) => a + x[0] * x[2] * 100, 0); }
    await toca('[data-a=renglon][data-i="-1"]');
    for (let k = 0; k < n; k++) {
      const s = p.locator('#sug button'), hay = await s.count(); let d;
      if (hay && (P.v === 3 || az(1) < .6)) { const b = s.nth(Math.min(k % 4, hay - 1)); d = (await b.evaluate(x => x.dataset.i)); const pp = await b.evaluate(x => x.dataset.p); toques++; seg += TT + .8; await b.click(); if (pp && az(1) < .8) { const c = 1; sub += +pp; espera.push(d.split(' ')[0]); if (k < n - 1) await otro(); else await toca('[data-a=rlisto]'); continue; } }
      else { d = OFICIOS[P.of][P.hoja || l][1 + ent(0, 4)] + ' ' + (k + 1) + (P.largo ? EXTRA : ''); await escribe('#rd', d); }
      const c = az(1) < .35 ? ent(2, 24) : 1, x = k && az(1) < .1 ? null : pr(); if (x == null) { await p.fill('#rp', ''); if (c !== 1) olvidos++; } if (c !== 1) await escribe('#rc', c); if (x != null) { await escribe('#rp', x); sub += Math.round(Math.round(x * 100) * c); } espera.push(d.split(' ')[0]);
      if (k < n - 1) await otro(); else if (P.volver && k === n - 1) { await p.goBack(); seg += TT; await p.waitForTimeout(60); } else await toca('[data-a=rlisto]');
    } await p.waitForTimeout(60); return sub;
  }
  async function cotizar(vez) {
    const t0 = seg; olvidos = 0; espera.length = 0; await toca('[data-a=nuevo][data-i=cot]'); const cli = NOM[ent(0, 3)], tra = TRA[ent(0, 3)]; seg += 1.5;
    if (vez && az(1) < .5) { const u = await p.evaluate(() => JSON.parse(localStorage.membrete).docs[0].cli.n); await escribe('#cli', u.slice(0, 3)); if (u.length < 4) ; else if (await p.locator('#sugcli button').count()) await toca('#sugcli button'); else mal('no recordó al cliente ' + u); espera.push(u.split(' ')[0]); } else { await escribe('#cli', cli); espera.push(cli.split(' ')[0]); }
    const mas = !vez && (P.desc || P.fotos || P.largo || az(1) < .7); if (mas) { await toca('[data-a=masc]'); if (az(1) < .7) { await escribe('#trabajo', tra); espera.push(tra.split(' ')[0]); } }
    const sub = await renglones(P.muchos ? ent(12, 34) : ent(1, 5), !vez); let desc = 0; const hayC = await p.locator('[data-a=cond][data-i=ent]').count();
    if (P.desc && !vez) { await toca('[data-a=cond][data-i=desc]'); await toca(`[data-a=descp][data-i="${P.desc}"]`); desc = Math.round(sub * P.desc / 100); await p.waitForTimeout(50); }
    if (hayC && !vez && az(1) < .7) { await toca('[data-a=cond][data-i=ant]'); await toca('[data-a=ponc][data-i="50"]'); await p.waitForTimeout(50); }
    if (hayC && !vez && az(1) < .6) { await toca('[data-a=cond][data-i=ent]'); await toca(`[data-a=ponc][data-i="${l === 'en' ? '1s' : '8d'}"]`); await p.waitForTimeout(50); }
    if (hayC && !vez && az(1) < .4) { const si = az(1) < .5; await toca('[data-a=cond][data-i=imp]'); await toca(`[data-a=ponc][data-i="${si ? '1i' : '0i'}"]`); espera.push(impuesto(mon, P.hoja || l), plazo({ n: +si, u: 'i' }, P.hoja || l).split(' ')[0]); await p.waitForTimeout(50); }
    if (P.largo && !vez) await escribe('[data-d=nota]', EXTRA.slice(2).repeat(3));
    if (hayC && !vez && az(1) < .3) { await p.fill('[data-f]', '2026-12-20'); toques += 2; seg += 2 * TT; espera.push({ es: '20 de diciembre', en: 'December 20', ko: '12월 20일' }[P.hoja || l]); }
    if (P.fotos && !vez) for (let k = 0; k < P.fotos; k++) { const [f] = await Promise.all([p.waitForEvent('filechooser'), toca('[data-a=foto1]')]); await f.setFiles({ name: 'a.png', mimeType: 'image/png', buffer: PNG }); await p.waitForFunction(n => document.querySelectorAll('.fotos img').length === n, k + 1, { timeout: 4000 }); seg += 6; }
    if (P.recarga && !vez) { await p.waitForTimeout(260); await p.reload(); await p.waitForSelector('.fila'); await toca('.fila'); }
    const tot = await p.textContent('.tot b'); if (tot !== plata(sub - desc, mon)) mal(`total ${tot}, debía ser ${plata(sub - desc, mon)}`);
    let pidio = 0; await toca('[data-a=ver]'); while (await p.locator('#rp').count() && pidio < 40) { if (!await p.inputValue('#rp')) pidio++; seg += 1; await toca('[data-a=rlisto]'); await p.waitForTimeout(120); } if (pidio !== olvidos) mal(`preguntó ${pidio} veces por el precio, debían ser ${olvidos}`); await p.waitForSelector('#vista canvas'); seg += 3; if (!vez) { hitos.aja = seg; hitos.toques = toques; }
    if (P.hoja && !vez) { await toca(`[data-a=hojai][data-i=${P.hoja}]`); await p.waitForTimeout(250); }
    if (P.foto) { const f = await bajar('[data-a=foto]', 'foto.png'); if (fs.statSync(f).size < 20000) mal('foto vacía'); }
    if (P.firmacli && !vez) { await toca('[data-a=firmacli]'); await garabato(); await p.waitForTimeout(250); }
    const f = await bajar('[data-a=enviar]', `cot${vez}.pdf`); const r = revisarPdf(f, [...espera, plata(sub - desc, mon), HOJA[P.hoja || l].cot, HOJA[P.hoja || l].pieCot.split(' ')[0]]); r.forEach(x => mal(`cot${vez}: ${x}`));
    return { t: seg - t0, tot: sub - desc };
  }
  async function garabato() { const c = await p.locator('#lz').boundingBox(); await p.mouse.move(c.x + 40, c.y + 90); await p.mouse.down(); for (let k = 0; k < 26; k++) await p.mouse.move(c.x + 40 + k * 7, c.y + 90 + Math.sin(k * .9) * 34); await p.mouse.up(); seg += 5; await toca('[data-a=fguarda]'); await p.waitForTimeout(80); }
  async function recibo(tot) {
    const t0 = seg; await toca('[data-a=cobrar]'); await p.waitForSelector('#monto'); const m = Math.round(tot * (await p.evaluate(() => { const E = JSON.parse(localStorage.membrete); return E.docs.find(d => d.tipo === 'cot').c.ant || 100; })) / 100);
    if (leeMonto(await p.inputValue('#monto')) !== m) mal(`anticipo ${await p.inputValue('#monto')} y no ${m / 100}`); await toca('[data-a=forma][data-i=ef]'); await toca('[data-a=ver]'); await p.waitForSelector('#vista canvas'); seg += 2;
    const L = HOJA[P.hoja || l]; revisarPdf(await bajar('[data-a=enviar]', 'rec.pdf'), [plata(m, mon), ...(tot > m ? [plata(tot - m, mon)] : []), L.rec, L.formas.ef]).forEach(x => mal('rec: ' + x)); hitos.recibo = seg - t0;
    await toca('[data-a=atras]'); await p.waitForSelector('#vista canvas'); if (tot > m) { await toca('[data-a=cobrar]'); await p.waitForSelector('#monto'); if (leeMonto(await p.inputValue('#monto')) !== tot - m) mal('saldo del segundo recibo'); await toca('[data-a=atras]'); } else if (await p.locator('[data-a=cobrar]').count()) mal('pagada y ofrece cobrar'); await p.waitForSelector('#vista'); await toca('[data-a=atras]'); await p.waitForSelector('[data-a=nuevo]');
  }
  try {
    seg += 5; await toca('[data-a=poner]'); // lee la portada y entra
    if (!P.sinnombre) { await escribe('#nombre', P.neg); hitos.nombre = seg; if (await p.textContent('#muestra') !== P.neg) mal('membrete sin nombre'); if (az(1) < .6) await escribe('#tel', '5555 1234'); }
    seg += 1;
    if (P.logo || P.banco || P.firma) { await toca('[data-a=nuevo][data-i=cot]'); await toca('[data-a=atras]'); await p.waitForSelector('.neg'); if (await p.locator('.fila').count()) mal('hojas de más al empezar'); await toca('.neg'); await toca(`[data-a=letra][data-i=T${ent(1, 3)}]`); await escribe('[data-n=tel]', '5555 1234'); if (P.banco) await escribe('[data-n=cuenta]', 'Banrural, monetaria 3-123-45678-9\nJuan Pérez'); if (P.logo) { const [f] = await Promise.all([p.waitForEvent('filechooser'), toca('[data-a=logo]')]); await f.setFiles({ name: 'l.png', mimeType: 'image/png', buffer: PNG }); await p.waitForSelector('.lin img', { timeout: 4000 }); seg += 6; } if (P.firma) { await toca('[data-a=firmar]'); await garabato(); } await toca('[data-a=atras]'); await p.waitForSelector('[data-a=nuevo]'); }
    if (P.directo) { // solo quiere un recibo suelto
      await toca('[data-a=nuevo][data-i=rec]'); const n = NOM[ent(0, 3)], m = pr(); await escribe('#cli', n); await escribe('#monto', m); await escribe('#concepto', TRA[0]); await toca('[data-a=forma][data-i=tr]'); await toca('[data-a=ver]'); await p.waitForSelector('#vista canvas'); hitos.aja = seg += 3;
      revisarPdf(await bajar('[data-a=enviar]', 'suelto.pdf'), [n.split(' ')[0], plata(Math.round(m * 100), mon), HOJA[P.hoja || l].formas.tr.split(' ')[0]]).forEach(x => mal('suelto: ' + x)); await toca('[data-a=atras]'); await p.waitForSelector('[data-a=nuevo]');
    }
    const c1 = await cotizar(0); hitos.primera = c1.t;
    if (P.cambia) { await toca('[data-a=editar]'); await toca('[data-a=renglon][data-i="0"]'); await escribe('#rp', 777); await toca('[data-a=rlisto]'); await p.waitForTimeout(60); c1.tot = leeMonto(await p.textContent('.tot b')); await toca('[data-a=ver]'); if (await p.locator('.pide').count()) await toca('[data-a=rlisto]'); await p.waitForSelector('#vista canvas'); revisarPdf(await bajar('[data-a=enviar]', 'v2.pdf'), [`${HOJA[P.hoja || l].ver} 2`, plata(c1.tot, mon)]).forEach(x => mal('v2: ' + x)); }
    await recibo(c1.tot);
    await p.waitForTimeout(260); const antes = await p.evaluate(() => localStorage.membrete); await p.waitForTimeout(260); await p.reload(); await p.waitForSelector('.fila'); if (await p.evaluate(() => JSON.parse(localStorage.membrete).docs.length) !== JSON.parse(antes).docs.length) mal('se perdieron hojas al cerrar');
    const c2 = await cotizar(1); hitos.segunda = c2.t; await toca('[data-a=atras]'); await p.waitForSelector('.fila'); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) mal('se sale a lo ancho');
    // La copia: a otro teléfono y de vuelta
    await toca('.neg'); const f = await bajar('[data-a=sacar]', 'copia.json'); const o = await abrir(b, { l: P.l, w: P.w }); const [ch] = await Promise.all([o.waitForEvent('filechooser'), o.click('[data-a=traer]')]); await ch.setFiles(f); await o.waitForFunction(() => /\d/.test(document.querySelector('#aviso').textContent), null, { timeout: 4000 }).catch(() => mal('la copia no volvió'));
    const n = await o.evaluate(() => JSON.parse(localStorage.membrete).docs.length), n0 = await p.evaluate(() => JSON.parse(localStorage.membrete).docs.length); if (n !== n0) mal(`copia: ${n} de ${n0}`); await o.context().close();
  } catch (e) { mal('se atoró: ' + e.message.split('\n').slice(0, 3).join(' ')); await p.screenshot({ path: `${sal}/${i}-atorado.png` }).catch(() => {}); }
  await p.context().close(); return { P, hitos, toques, seg, F: [...new Set(F)] };
}
let k = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (k < PERSONAS.length) { const i = k++; res[i] = await una(PERSONAS[i], i); } }));
await b.close(); srv.close();
const med = a => { a = a.filter(x => x != null).sort((x, y) => x - y); return a.length ? Math.round(a[a.length >> 1]) : 0; }, pct = f => Math.round(res.filter(f).length / res.length * 100);
for (const r of res) if (r.F.length) console.log(`✗ ${r.P.n}: ${r.F.slice(0, 4).join(' | ')}`);
console.log(JSON.stringify({ personas: res.length, sinFallas: pct(r => !r.F.length), nombre_s: med(res.map(r => r.hitos.nombre)), aja_s: med(res.map(r => r.hitos.aja)), aja_toques: med(res.map(r => r.hitos.toques)), aja_menos_3min: pct(r => r.hitos.aja <= 180), primera_s: med(res.filter(r => !r.P.muchos).map(r => r.hitos.primera)), segunda_s: med(res.filter(r => !r.P.muchos).map(r => r.hitos.segunda)), recibo_s: med(res.map(r => r.hitos.recibo)), uso_total_s: med(res.map(r => r.seg)) }));
