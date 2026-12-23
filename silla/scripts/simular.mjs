// Usa la app de verdad (Chromium) como lo harían 36 personas durante varias semanas y compara con lo que debería haber guardado.
// node scripts/simular.mjs [días=28] [semilla=1] [solo=nombre]
// Los segundos salen de contar toques y letras reales por la velocidad supuesta de cada persona. El cuaderno también es un supuesto (ver docs/기준.md).
import { createRequire } from 'node:module'; import { sirve } from '../tests/servidor.mjs'; import { personas } from './personas.mjs'; import * as C from '../www/js/core.js';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const [DIAS = 28, SEM = 1, SOLO] = process.argv.slice(2), INI = '2027-01-04', sv = await sirve(process.env.WWW || 'www'), b = await pw.chromium.launch();
const NOM = { es: 'Ana Karla Marta Sofía Gaby Lucía Paola Andrea Mónica Ingrid Rosa Jenny Vilma Brenda Claudia Dulce Evelyn Flor Glenda Ivonne Julia Lesly Melany Nancy Olga Patricia Rocío Sandra Tania Wendy'.split(' '), en: 'Amy Beth Carol Dana Emma Faye Grace Holly Iris Jane Kate Laura Megan Nora Olivia Paige Quinn Rose Sarah Tess Uma Vera Wren Zoe Abby Bree Cora Dee Elle Fran'.split(' '), ko: '서연 지우 민서 하은 예은 수빈 지민 채원 다은 유진 은지 혜진 미정 영희 정숙 순자 경희 은영 현정 소영 지혜 보람 아름 나래 가영 선미 윤아 태희 주연 보영'.split(' ') };
const APE = { es: 'López García Pérez Cruz Morales Ramírez Tzoc Méndez'.split(' '), en: 'Hill Moore Clark Young King Wright Scott Green'.split(' '), ko: '김 이 박 최 정 강 조 윤'.split(' ') };

const ayuda = () => { window.tap = (q, i = 0) => { const l = [...document.querySelectorAll(q)], e = l[i < 0 ? l.length + i : i]; if (!e) return 'no está: ' + q; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 20), t = document.elementFromPoint(x, y); if (!t || !(e.contains(t) || t.contains(e))) return 'tapado: ' + q + ' por ' + (t?.className || t?.tagName); if (r.width < 24 || r.height < 20) return 'muy chico: ' + q; t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y })); return ''; }; window.pon = (q, v) => { const e = document.querySelector(q); if (!e) return 'no está: ' + q; e.focus(); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return ''; }; window.open = u => { (window.wa ||= []).push(u); return null; }; window.lee = () => { const l = ['a', 'b'].map(k => localStorage.getItem('silla-' + k)).filter(Boolean).map(t => JSON.parse(JSON.parse(t).datos)); return l.sort((a, b) => b.rev - a.rev)[0]; }; };

async function vive(p, k) {
  let r = (k + 1) * 7919 + SEM * 104729; const az = () => (r = r * 48271 % 2147483647) / 2147483647, ent = n => Math.floor(az() * n);
  const cx = await b.newContext({ viewport: k % 3 ? { width: 360, height: 720 } : { width: 320, height: 640 }, timezoneId: 'America/Guatemala', locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[p.l], permissions: ['clipboard-write'] });
  const g = await cx.newPage(), err = []; g.on('pageerror', e => err.push('JS ' + e.message)); await g.addInitScript(ayuda); await g.clock.install({ time: new Date(INI + 'T07:30:00-06:00') });
  const hora = (d, h) => g.clock.setSystemTime(new Date(`${d}T${C.hhmm(h)}:00-06:00`));
  let toques = 0, letras = 0; const tap = async (q, i) => { toques++; const e = await g.evaluate(([q, i]) => tap(q, i), [q, i]); if (e) err.push(e); return !e; }, pon = async (q, v, n = v.length) => { letras += n; const e = await g.evaluate(([q, v]) => pon(q, v), [q, v]); if (e) err.push(e); }, hay = q => g.evaluate(q => !!document.querySelector(q), q);
  const mide = async f => { toques = letras = 0; const n = err.length; await f(); const o = { t: toques, l: letras, s: toques * p.mano + letras * p.tecla + 1.5 }; if (err.length > n) { await g.evaluate(() => document.querySelector('.cabeza [data-a=cerrar]')?.click()); } return o; };
  const m = { espacio: [], nueva: [], vuelve: [], prox: [], avisar: [], dias: 0, abre: 0, seg: 0, pedidas: 0, sinLugar: 0, otraSilla: 0, choques: 0, perdidas: 0, aha1: null, aha2: null, retorno: 0, faltas: 0, llegan: 0, lleno: [] };
  await g.goto(sv.url); await g.waitForSelector('.oficios');
  let q = await mide(async () => { await tap(`.oficios [data-v=${p.oficio}]`); await tap('[data-a=empezar]'); }); const alta = q.s + 4;
  const gente = Array.from({ length: p.clientela }, (_, i) => ({ n: p.l === 'ko' ? APE.ko[i % 8] + NOM.ko[(i * 7 + (i >> 3)) % 30] : `${NOM[p.l][i % 30]} ${APE[p.l][(i * 3 + Math.floor(i / 30)) % 8]}`, tel: '5' + String(1000000 + i * 1373), ult: -ent(40) - 1, cada: 14 + ent(25), en: false, cita: null }));
  const esp = new Map(), alterna = () => p.sillas > 1;
  if (process.env.MIGRA !== '0' && await g.evaluate(() => !!document.querySelector('[data-a=clientela]')) ) { await tap('[data-a=clientela]'); if (await hay('[data-a=pasar]')) { const q = await mide(async () => { await tap('[data-a=pasar]'); for (const c of gente.slice(0, Math.min(12, p.clientela))) { await pon('#pasa', c.n); const sem = Math.min(6, Math.max(1, Math.round(-c.ult / 7))); await tap(`[data-a=pasaSem][data-v="${sem}"]`); await tap('[data-a=pasaOk]'); c.en = true; } await tap('.cabeza [data-a=cerrar]'); }); m.migra = q.s; } await tap('[data-a=agenda]'); if (m.migra) m.mig2 = await g.evaluate(() => !!document.querySelector('.toca')); }
  if (m.mig2) m.aha2 = 0;

  const aHoy = async () => { if (await hay('.semana .es-hoy.si')) return; const x = await mide(async () => { if (await hay('[data-a=hoy]')) await tap('[data-a=hoy]'); else { await tap('.titulo'); await tap('.fin [data-a=irDia]'); } }); m.seg += x.s; m.volver = (m.volver || 0) + 1; };
  for (let i = 0; i < DIAS; i++) {
    const d = C.mas(INI, i), dow = C.diaSem(d); if (!dow) continue; m.dias++;
    let s = await g.evaluate(() => lee()); const inicioSeg = m.seg;
    if (az() < 0.3) { await hora(d, 480); await g.reload(); await g.waitForSelector('.semana'); }
    await hora(d, 490); await g.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); m.abre++;
    await aHoy();
    // A quien ya le toca, se le escribe
    if (await hay('.toca') && az() < p.avisa) { if (m.aha2 === null) m.aha2 = i; const id = await g.evaluate(() => document.querySelector('.toca').dataset.c), c = gente.find(x => x.id === id || x.n === s.cli.find(y => y.id === id)?.n); m.seg += (await mide(async () => { await tap('.toca'); await tap('[data-a=wa]'); })).s; if (c && az() < 0.3) { c.ult = -99; c.llamada = true; } }
    let n = Math.max(1, Math.round(p.carga * (0.7 + az() * 0.6)));
    const piden = gente.filter(c => (c.llamada || i - c.ult >= c.cada) && !c.cita).slice(0, n); while (piden.length < n) { const c = gente[ent(gente.length)]; if (c.cita || piden.includes(c)) { n--; continue; } piden.push(c); }
    for (const c of piden) {
      const h = 500 + ent(560); await hora(d, h); m.abre += 0.6; m.pedidas++; s = await g.evaluate(() => lee()); const sr = s.srv[ent(Math.min(3, s.srv.length))];
      if (az() < 0.6) { q = await mide(async () => { await tap('footer [data-a=espacios]'); await tap(`[data-a=dur][data-v="${sr.id}"]`); if (await hay('[data-a=copiarMsj]')) await tap('[data-a=copiarMsj]'); await tap('.cabeza [data-a=cerrar]'); }); m.espacio.push(q.s); m.seg += q.s; if (m.aha1 === null) m.aha1 = alta + q.s; }
      const quiere = 1 + ent(5); let puso = false;
      q = await mide(async () => {
        await tap('footer [data-a=nueva]'); const corto = c.en ? c.n.slice(0, p.l === 'ko' ? 3 : 4) : c.n; await pon('#nom', corto);
        if (c.en) { const k = await g.evaluate(n => [...document.querySelectorAll('.sug b')].findIndex(b => b.textContent === n), c.n); if (k >= 0) await tap('.sug', k); else await pon('#nom', c.n, c.n.length - corto.length); } else if (az() < 0.7) await pon('[data-m=tel]', c.tel);
        if (!await hay(`[data-a=srv][data-v="${sr.id}"].si`)) { for (let z = 0; z < 4 && await hay('[data-a=srv].si'); z++) await tap('[data-a=srv].si'); await tap(`[data-a=srv][data-v="${sr.id}"]`); }
        for (let k = 0; k < 6 && !puso; k++) { const dd = C.mas(d, quiere + k); await tap(`[data-a=cDia][data-v="${dd}"]`); const hs = await g.evaluate(() => [...document.querySelectorAll('[data-a=cHora]')].map(x => +x.dataset.v)); if (!hs.length) { if (C.diaSem(dd)) { m.sinLugar++; if (alterna()) m.otraSilla++; } continue; } await tap('[data-a=cHora]', ent(hs.length)); puso = true; }
        if (puso) await tap('.accion [data-a=guardar]'); if (await hay('.accion .ojo')) { err.push('no deja guardar: ' + await g.evaluate(() => document.querySelector('.accion .ojo').textContent)); }
        if (await hay('.papel')) await tap('.cabeza [data-a=cerrar]');
      });
      if (!puso) continue; m[c.en ? 'vuelve' : 'nueva'].push(q.s); m.seg += q.s; const z = (await g.evaluate(() => lee())).cit.at(-1); esp.set(z.id, [z.d, z.h]); c.en = true; c.cita = z.id; c.id = z.cli; if (c.llamada) { m.retorno++; c.llamada = false; }
    }
    // Fin del día: quién vino, próxima cita y avisos de mañana
    await hora(d, 1085); m.abre++; await aHoy(); s = await g.evaluate(() => lee());
    for (const z of C.delDia(s, d).filter(z => z.cli)) {
      const c = gente.find(x => x.cita === z.id); m.llegan++; const prob = p.falta * (z.e ? 0.6 : 1);
      if (az() < prob) { m.faltas++; m.seg += (await mide(async () => { await tap(`.cita[data-c="${z.id}"]`); await tap('[data-a=estado][data-v=falto]'); await tap('.cabeza [data-a=cerrar]'); })).s; if (c) c.cita = null; continue; }
      if (c) { c.ult = i; c.cita = null; }
      if (az() < p.proxima) { let ok; q = await mide(async () => { await tap(`.cita[data-c="${z.id}"]`); await tap('[data-a=prox]'); ok = await tap('.accion [data-a=guardar]'); if (await hay('.papel')) { err.push('próxima no guardó: ' + await g.evaluate(() => document.querySelector('.accion .ojo')?.textContent)); await tap('.cabeza [data-a=cerrar]'); } }); if (ok) { m.prox.push(q.s); const y = (await g.evaluate(() => lee())).cit.at(-1); esp.set(y.id, [y.d, y.h]); if (c) c.cita = y.id; } m.seg += q.s; await aHoy(); }
    }
    if (az() < p.avisa && await hay('.tira')) { const x = await mide(async () => { await tap('.tira'); for (let z = 0; z < 20 && await hay('[data-a=avisa1]'); z++) { await tap('[data-a=avisa1]'); await tap('[data-a=wa]'); } await tap('.cabeza [data-a=cerrar]'); }); m.avisar.push(x.s); m.seg += x.s; }
    m.lleno.push(C.lleno(s, d) || 0); void inicioSeg;
  }
  const s = await g.evaluate(() => lee()); for (const [id, [d, h]] of esp) { const z = s.cit.find(x => x.id === id); if (!z || z.d !== d || z.h !== h) m.perdidas++; }
  for (const z of s.cit) if (z.cli && C.choca(s, z).length) m.choques++;
  m.citas = s.cit.length; m.max = Math.max(...Object.values(Object.groupBy(s.cit, z => z.d)).map(l => l.length)); m.err = err; await cx.close(); return m;
}

const med = l => { if (!l.length) return null; l = [...l].sort((a, b) => a - b); return l[l.length >> 1]; }, R = [], lista = personas.filter(p => !SOLO || p.n === SOLO); let sig = 0; const t0 = Date.now();
await Promise.all(Array.from({ length: 4 }, async () => { while (sig < lista.length) { const p = lista[sig++]; R.push([p, await vive(p, personas.indexOf(p))]); } }));
await b.close(); sv.cierra(); R.sort((a, b) => personas.indexOf(a[0]) - personas.indexOf(b[0]));
// Cuaderno: abrir y hallar la página, mirar días, escribir a mano (0.45 s por letra) o contestar a mano en WhatsApp.
const cuad = p => ({ espacio: 5 + 3 * 3 + 55 * p.tecla, cita: 5 + 3 * 1.5 + 16 * 0.45 }), f = n => n == null ? '-' : n.toFixed(1);
console.log('persona | citas (máx/día) | "¿tiene espacio?" app/cuaderno | cita nueva | cita de quien vuelve | cuaderno | próxima | aha1 s | aha2 día | veces/día | min/día | sin lugar | errores');
for (const [p, m] of R) { const c = cuad(p); console.log([p.n, `${m.citas} (${m.max})`, `${f(med(m.espacio))}/${f(c.espacio)}`, f(med(m.nueva)), f(med(m.vuelve)), f(c.cita), f(med(m.prox)), f(m.aha1), m.aha2 ?? '-', f(m.abre / m.dias), f(m.seg / 60 / m.dias), m.sinLugar, m.err.length].join(' | ')); }
const T = R.map(r => r[1]), S = k => T.reduce((t, m) => t + (m[k] || 0), 0), n = R.length;
console.log(JSON.stringify({ personas: n, dias: +DIAS, semilla: +SEM, citas: S('citas'), perdidas: S('perdidas'), choques: S('choques'), max: Math.max(...T.map(m => m.max)), espacioMasRapido: R.filter(([p, m]) => med(m.espacio) < cuad(p).espacio).length, espacio: med(T.flatMap(m => m.espacio)), vuelveMasRapido: R.filter(([p, m]) => med(m.vuelve) < cuad(p).cita).length, vuelve: med(T.flatMap(m => m.vuelve)), nueva: med(T.flatMap(m => m.nueva)), prox: med(T.flatMap(m => m.prox)), aha1: med(T.map(m => m.aha1).filter(Boolean)), aha2: med(T.map(m => m.aha2 ?? 99)), aha2nunca: T.filter(m => m.aha2 == null).length, abre: S('abre') / S('dias'), min: S('seg') / 60 / S('dias'), retorno: S('retorno'), faltas: +(S('faltas') / S('llegan')).toFixed(3), sinLugar1: R.filter(r => r[0].sillas === 1).reduce((t, r) => t + r[1].sinLugar, 0) / R.filter(r => r[0].sillas === 1).reduce((t, r) => t + r[1].pedidas, 0), sinLugarVarias: R.filter(r => r[0].sillas > 1).reduce((t, r) => t + r[1].sinLugar, 0) / Math.max(1, R.filter(r => r[0].sillas > 1).reduce((t, r) => t + r[1].pedidas, 0)), segundos: Math.round((Date.now() - t0) / 1000) }, null, 1));
const er = {}; for (const m of T) for (const e of m.err) er[e.replace(/x[0-9a-z]+|\d{4}-\d\d-\d\d/g, '*')] = (er[e.replace(/x[0-9a-z]+|\d{4}-\d\d-\d\d/g, '*')] || 0) + 1; console.log('errores', Object.entries(er).sort((a, b) => b[1] - a[1]).slice(0, 12));
