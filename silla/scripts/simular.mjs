// Usa la app de verdad (Chromium) como lo harían 36 personas durante varias semanas y compara con lo que debería haber guardado.
// node scripts/simular.mjs [días=28] [semilla=1] [solo=nombre]
// Los segundos salen de contar toques y letras reales por la velocidad supuesta de cada persona. El cuaderno también es un supuesto (ver docs/기준.md).
import { createRequire } from 'node:module'; import { sirve } from '../tests/servidor.mjs'; import { personas } from './personas.mjs'; import * as C from '../www/js/core.js';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const [DIAS = 28, SEM = 1, SOLO] = process.argv.slice(2), INI = '2027-01-04', sv = await sirve(process.env.WWW || 'www'), b = await pw.chromium.launch();
const NOM = { es: 'Ana Karla Marta Sofía Gaby Lucía Paola Andrea Mónica Ingrid Rosa Jenny Vilma Brenda Claudia Dulce Evelyn Flor Glenda Ivonne Julia Lesly Melany Nancy Olga Patricia Rocío Sandra Tania Wendy'.split(' '), en: 'Amy Beth Carol Dana Emma Faye Grace Holly Iris Jane Kate Laura Megan Nora Olivia Paige Quinn Rose Sarah Tess Uma Vera Wren Zoe Abby Bree Cora Dee Elle Fran'.split(' '), ko: '서연 지우 민서 하은 예은 수빈 지민 채원 다은 유진 은지 혜진 미정 영희 정숙 순자 경희 은영 현정 소영 지혜 보람 아름 나래 가영 선미 윤아 태희 주연 보영'.split(' ') };
const APE = { es: 'López García Pérez Cruz Morales Ramírez Tzoc Méndez'.split(' '), en: 'Hill Moore Clark Young King Wright Scott Green'.split(' '), ko: '김 이 박 최 정 강 조 윤'.split(' ') };

// Todo esto corre dentro de la página: reloj propio, toques que fallan si el botón está tapado o fuera de la pantalla, y conteo de letras.
function ayuda() {
  const D = Date; let base = +(sessionStorage.reloj || 0) || D.now(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(base); } static now() { return base; } };
  window.hora = (d, h) => { base = D.parse(`${d}T${String(Math.floor(h / 60)).padStart(2, '0')}:${String(h % 60).padStart(2, '0')}:00-06:00`); sessionStorage.reloj = base; };
  window.open = u => { (window.wa ||= []).push(u); return null; };
  const q$ = q => document.querySelector(q), err = window.errores = [];
  let t = 0, l = 0;
  const limpia = () => { if (q$('#hoja.baja')) { q$('#hoja').innerHTML = ''; q$('#hoja').className = ''; } };
  const U = window.U = {
    hay: q => { limpia(); return !!q$(q); }, tic: () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); }),
    async tap(q, i = 0) {
      t++; limpia(); for (const a of document.getAnimations()) if (Number.isFinite(a.effect?.getComputedTiming().endTime)) a.finish(); if (!q.startsWith('#aviso')) q$('#aviso').className = '';
      const e = [...document.querySelectorAll(q)].at(i); if (!e) { err.push('no está: ' + q); return false; }
      e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 20), z = document.elementFromPoint(x, y);
      if (!z || !(e.contains(z) || z.contains(e))) { err.push(`tapado: ${q} por ${z?.className || z?.tagName}`); return false; }
      if (r.width < 24 || r.height < 20) err.push('muy chico: ' + q);
      z.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y })); await U.tic(); return true;
    },
    pon(q, v, n = v.length) { l += n; const e = q$(q); if (!e) return err.push('no está: ' + q); e.focus(); e.value = v; for (const k of ['input', 'change']) e.dispatchEvent(new Event(k, { bubbles: true })); },
    lee: () => ['a', 'b'].map(k => localStorage.getItem('silla-' + k)).filter(Boolean).map(x => JSON.parse(JSON.parse(x).datos)).sort((a, b) => b.rev - a.rev)[0],
    async mide(p, f) { t = l = 0; await f(); if (U.hay('.papel') && !U.hay('.oficios')) { err.push('quedó abierta: ' + q$('.papel').className + ' ' + (q$('.accion .ojo')?.textContent || '')); q$('.cabeza [data-a=cerrar]')?.click(); } return t * p.mano + l * p.tecla + 1.5; },
    async aHoy(p, m) { if (U.hay('.semana .es-hoy.si')) return; m.volver++; m.seg += await U.mide(p, async () => { if (U.hay('[data-a=hoy]')) await U.tap('[data-a=hoy]'); else { await U.tap('.titulo'); await U.tap('.fin [data-a=irDia]'); } }); },
  };
}
async function alta({ p, gente, migra, INI, descansa }) {
  const { hay, tap, pon, mide } = U; hora(INI, 450); let alta = await mide(p, async () => { if (hay('[data-a=paso]')) { await tap('[data-a=paso]'); } await tap(`.oficios [data-v=${p.oficio}]`); await tap('[data-a=empezar]'); }), mig = 0, mig2 = false;
  if (p.sillas > 1) { await tap('[data-a=ajustes]'); if (hay('[data-a=hoja][data-v=equipo]')) { await tap('[data-a=hoja][data-v=equipo]'); for (const n of ['Mirna', 'Rosa', 'Beto'].slice(0, p.sillas)) { pon('#eq', n); await tap('[data-a=eqOk]'); } } await tap('.cabeza [data-a=cerrar]'); }
  // La mitad aparta la hora de almuerzo y cierra un día, desde la pantalla
  if (descansa) { await tap('[data-a=ajustes]'); await tap('[data-a=hoja][data-v=horario]'); await tap('[data-a=comida]'); pon('[data-m=noDia]', descansa, 0); await tap('.cabeza [data-a=cerrar]'); }
  if (migra) { await tap('[data-a=clientela]'); if (hay('[data-a=pasar]')) { mig = await mide(p, async () => { await tap('[data-a=pasar]'); for (const c of gente.slice(0, 12)) { pon('#pasa', c.n); await tap(`[data-a=pasaSem][data-v="${Math.min(6, Math.max(1, Math.round(-c.ult / 7)))}"]`); await tap('[data-a=pasaOk]'); c.en = true; } await tap('.cabeza [data-a=cerrar]'); }); } await tap('[data-a=agenda]'); if (mig) mig2 = hay('.toca'); }
  return { alta: alta + 4, mig, mig2, gente, errores };
}
async function undia({ p, i, d, dias, gente, m, r, esp, dom }) {
  const { hay, tap, pon, lee, mide, aHoy } = U, az = () => (r = r * 48271 % 2147483647) / 2147483647, ent = n => Math.floor(az() * n); errores.length = 0; const raz = {};
  hora(d, 490); document.dispatchEvent(new Event('visibilitychange')); m.abre++; await aHoy(p, m); let s = lee();
  if (hay('.toca:not(.pasa)') && az() < p.avisa) { m.aha2 ??= i; await tap('.toca'); const n = document.querySelector('.h-llenar li b')?.textContent, c = gente.find(x => x.n === n); await tap('.cabeza [data-a=cerrar]'); m.seg += await mide(p, async () => { await tap('.toca'); await tap('[data-a=ofrece]'); await tap('[data-a=wa]'); if (hay('.papel')) await tap('.cabeza [data-a=cerrar]'); }); raz.llenar = 1; if (c && az() < 0.3) { c.ult = -99; c.llamada = true; } }
  let n = Math.max(1, Math.round(p.carga * (0.7 + az() * 0.6))); const piden = gente.filter(c => (c.llamada || i - c.ult >= c.cada) && !c.cita).slice(0, n);
  while (piden.length < n) { const c = gente[ent(gente.length)]; if (c.cita || piden.includes(c)) { n--; continue; } piden.push(c); }
  for (const c of piden) {
    hora(d, 500 + ent(560)); m.abre += 0.6; m.pedidas++; s = lee(); const act = s.srv.filter(q => !q.off), suele = c.suele ??= ent(Math.min(3, act.length)), sr = act[az() < 0.8 ? suele : ent(act.length)];
    if (az() < 0.6) { raz.texto = 1; const q = await mide(p, async () => { await tap('.pie [data-a=espacios]'); if (!hay(`[data-a=dur][data-v="${sr.id}"].si`)) await tap(`[data-a=dur][data-v="${sr.id}"]`); if (hay('[data-a=copiarMsj]')) await tap('[data-a=copiarMsj]'); if (hay('.papel')) await tap('.cabeza [data-a=cerrar]'); }); m.espacio.push(q); m.seg += q; m.aha1 ??= m.alta + q; }
    const quiere = 1 + ent(5); let puso = false, z;
    const q = await mide(p, async () => {
      const LIBRE = '.hr:not(.oc):not(.poco)', antes = lee().cit.length, nombre = async () => {
        const tarjeta = () => [...document.querySelectorAll('.personas button b')].findIndex(b => b.textContent === c.n), corto = c.en ? c.n.slice(0, p.l === 'ko' ? 3 : 4) : c.n;
        if (c.en && tarjeta() >= 0) { raz.sabe = 1; m.sinLetras++; return tap('.personas button', tarjeta()); }
        pon('#nom', corto); if (!c.en) { if (az() < 0.7) pon('[data-m=tel]', c.tel); return; }
        if (tarjeta() >= 0) { raz.sabe = 1; return tap('.personas button', tarjeta()); } pon('#nom', c.n, c.n.length - corto.length);
      };
      await tap('footer [data-a=nueva]'); if (!c.en || c.vino !== sr.id || sr.dur > 60) await tap(`[data-a=srv][data-v="${sr.id}"]:not(.si)`);
      for (let k = 0; k < 6 && !puso; k++) { const dd = dias[quiere + k]; if (!hay(`[data-a=cDia][data-v="${dd}"].si`)) await tap(`[data-a=cDia][data-v="${dd}"]`); const hs = document.querySelectorAll(LIBRE).length; if (!hs) { if (!dom[quiere + k]) m.sinLugar++; continue; } await tap(LIBRE, ent(hs)); puso = true; }
      if (puso && az() < 0.15 * p.proxima) { raz.serie = 1; m.series++; await tap('[data-a=mas]'); await tap('[data-a=rep][data-v="3"]'); }
      await nombre();
      if (!puso && az() < 0.7) { raz.espera = 1; m.enEspera++; await tap('.fin [data-a=aEspera]'); c.en = true; if (!lee().esp.some(q => s.cli.find(k => k.id === q.cli)?.n === c.n || lee().cli.find(k => k.id === q.cli)?.n === c.n)) errores.push('no quedó en espera'); }
      if (puso && hay('.accion [data-a=guardar]')) { if (document.querySelector('.accion [data-v=encima]')) errores.push('hora libre que chocó: ' + document.querySelector('.accion .ojo')?.textContent); await tap('.accion [data-a=guardar]'); } else if (puso) m.deUna++;
      z = lee().cit; if (puso && z.length === antes) { errores.push('no guardó: ' + document.querySelector('.accion .ojo')?.textContent); puso = false; } if (puso) c.vino = sr.id; if (hay('.papel')) await tap('.cabeza [data-a=cerrar]');
    });
    m.seg += q; if (!puso) continue; m[c.en ? 'vuelve' : 'nueva'].push(q); for (const y of z.filter(y => !s.cit.some(v => v.id === y.id))) esp[y.id] = [y.d, y.h]; z = z.filter(y => !s.cit.some(v => v.id === y.id))[0]; c.en = true; c.cita = z.id; if (c.llamada) { m.retorno++; c.llamada = false; }
  }
  // Alguien cancela una cita de esta semana: la app muestra a quién ofrecerle el espacio
  s = lee(); const van = s.cit.filter(z => z.cli && z.d > d && hay(`[data-a=dia][data-d="${z.d}"]`));
  if (van.length && az() < p.falta * 3) {
    const z = van[ent(van.length)]; m.cancelan++; m.abre += 0.5; delete esp[z.id]; for (const q of gente) if (q.cita === z.id) q.cita = null;
    m.seg += await mide(p, async () => {
      await tap(`[data-a=dia][data-d="${z.d}"]`); await tap(`.cita[data-c="${z.id}"]`); await tap('.hace [data-a=quitar]'); if (!hay('#aviso [data-v="1"]')) return; await tap('#aviso [data-v="1"]');
      raz.cancela = 1; m.ofrecen++; if (!hay('[data-a=ofrece]')) { await tap('[data-a=alEstado]'); await tap('[data-a=wa]'); return tap('.cabeza [data-a=cerrar]'); } await tap('[data-a=ofrece]'); await tap('[data-a=wa]'); if (az() > 0.35) return tap('.cabeza [data-a=cerrar]');
      const li = [...document.querySelectorAll('.h-llenar li')], n = li.at(-1).querySelector('b').textContent; await tap('[data-a=llena]', li.length - 1); await tap('.accion [data-a=guardar]'); if (hay('.accion .ojo')) return errores.push('el espacio ofrecido chocó');
      const y = lee().cit.at(-1); esp[y.id] = [y.d, y.h]; m.llenos++; if (!y.gan) errores.push('no contó como lleno'); const c = gente.find(q => q.n === n); if (c) c.cita = y.id;
    });
    await aHoy(p, m);
  }
  hora(d, 1085); m.abre++; await aHoy(p, m); s = lee();
  for (const z of s.cit.filter(z => z.cli && z.d === d)) {
    const c = gente.find(x => x.cita === z.id); m.llegan++;
    if (az() < p.falta * (z.e ? 0.6 : 1)) { m.faltas++; raz.falto = 1; m.seg += await mide(p, async () => { if (await tap(`.cita[data-c="${z.id}"]`)) { await tap('[data-a=estado][data-v=falto]'); await tap('.cabeza [data-a=cerrar]'); } }); if (c) c.cita = null; continue; }
    if (c) { c.ult = i; c.cita = null; }
    if (az() < p.proxima) { let ok = false; const a = s.cit.length, q = await mide(p, async () => { if (await tap(`.cita[data-c="${z.id}"]`) && await tap('[data-a=prox]')) { await tap('.accion [data-a=guardar]'); ok = true; } }); s = lee(); m.seg += q; if (ok && s.cit.length > a) { m.prox.push(q); const y = s.cit.at(-1); esp[y.id] = [y.d, y.h]; if (c) c.cita = y.id; } else if (ok) errores.push('próxima no guardó'); await aHoy(p, m); }
  }
  if (az() < p.avisa && hay('.tira')) { raz.avisar = 1; const x = await mide(p, async () => { await tap('.tira'); for (let z = 0; z < 25 && hay('[data-a=avisa1]'); z++) { await tap('[data-a=avisa1]'); await tap('[data-a=wa]'); } await tap('.cabeza [data-a=cerrar]'); }); m.avisar.push(x); m.seg += x; }
  const k = Object.keys(raz), viejas = k.filter(q => !['espera', 'cancela', 'serie'].includes(q)); m.raz += k.length; m.razAntes += viejas.length; if (k.length < 2) m.sobra++; if (viejas.length < 2) m.sobraAntes++;
  return { gente, m, r, esp, errores: [...errores] };
}

async function vive(p, k) {
  const cx = await b.newContext({ viewport: k % 3 ? { width: 360, height: 720 } : { width: 320, height: 640 }, timezoneId: 'America/Guatemala', locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[p.l] }), g = await cx.newPage(); let err = []; g.on('pageerror', e => err.push('JS ' + e.message)); await g.addInitScript(ayuda);
  let r = (k + 1) * 7919 + SEM * 104729; const ent = n => Math.floor((r = r * 48271 % 2147483647) / 2147483647 * n); await g.goto(sv.url); await g.waitForSelector('.portada');
  let gente = Array.from({ length: p.clientela }, (_, i) => ({ n: p.l === 'ko' ? APE.ko[i % 8] + NOM.ko[(i * 7 + (i >> 3)) % 30] : `${NOM[p.l][i % 30]} ${APE[p.l][(i * 3 + Math.floor(i / 30)) % 8]}`, tel: '5' + String(1000000 + i * 1373), ult: -ent(40) - 1, cada: 14 + ent(25), en: false, cita: null }));
  const a = await g.evaluate(alta, { p, gente, migra: process.env.MIGRA !== '0', INI, descansa: k % 2 ? C.mas(INI, 9) : '' }); gente = a.gente; err.push(...a.errores);
  let m = { espacio: [], nueva: [], vuelve: [], prox: [], avisar: [], dias: 0, abre: 0, seg: 0, volver: 0, pedidas: 0, sinLugar: 0, retorno: 0, faltas: 0, llegan: 0, series: 0, sinLetras: 0, deUna: 0, enEspera: 0, cancelan: 0, ofrecen: 0, llenos: 0, raz: 0, razAntes: 0, sobra: 0, sobraAntes: 0, alta: a.alta, migra: a.mig, ...(a.mig2 && { aha2: 0 }) }, esp = {};
  for (let i = 0; i < DIAS; i++) {
    const d = C.mas(INI, i); if (!C.diaSem(d)) continue; m.dias++; if (ent(10) < 3) { await g.reload(); await g.waitForSelector('.semana'); }
    const dias = Array.from({ length: 12 }, (_, n) => C.mas(d, n)), x = await g.evaluate(undia, { p, i, d, dias, dom: dias.map(q => !C.diaSem(q)), gente, m, r, esp }); ({ gente, m, r, esp } = x); err.push(...x.errores);
  }
  const s = await g.evaluate(() => U.lee()); m.perdidas = Object.entries(esp).filter(([id, [d, h]]) => { const z = s.cit.find(x => x.id === id); return !z || z.d !== d || z.h !== h; }).length;
  m.enDescanso = s.cit.filter(z => z.cli && z.id in esp && (s.cfg.no?.includes(z.d) || C.choca(s, z).some(q => q.com))).length; if (!!s.cfg.comida !== k % 2 > 0 || (s.cfg.no?.length || 0) !== k % 2) err.push('almuerzo o día cerrado no quedó');
  m.choques = s.cit.filter(z => z.cli && C.choca(s, z).some(q => !q.com)).length; m.citas = s.cit.length; m.max = Math.max(...Object.values(Object.groupBy(s.cit, z => z.d)).map(l => l.length)); m.err = err; await cx.close(); return m;
}

const med = l => { if (!l.length) return null; l = [...l].sort((a, b) => a - b); return l[l.length >> 1]; }, R = [], lista = personas.filter(p => !SOLO || p.n === SOLO); let sig = 0; const t0 = Date.now();
await Promise.all(Array.from({ length: 4 }, async () => { while (sig < lista.length) { const p = lista[sig++]; R.push([p, await vive(p, personas.indexOf(p))]); } }));
await b.close(); sv.cierra(); R.sort((a, b) => personas.indexOf(a[0]) - personas.indexOf(b[0]));
// Cuaderno: abrir y hallar la página, mirar días, escribir a mano (0.45 s por letra) o contestar a mano en WhatsApp.
const cuad = p => ({ espacio: 5 + 3 * 3 + 55 * p.tecla, cita: 5 + 3 * 1.5 + 16 * 0.45 }), f = n => n == null ? '-' : n.toFixed(1);
console.log('persona | citas (máx/día) | "¿tiene espacio?" app/cuaderno | cita nueva | cita de quien vuelve | cuaderno | próxima | aha1 s | aha2 día | veces/día | min/día | sin lugar | errores');
for (const [p, m] of R) { const c = cuad(p); console.log([p.n, `${m.citas} (${m.max})`, `${f(med(m.espacio))}/${f(c.espacio)}`, f(med(m.nueva)), f(med(m.vuelve)), f(c.cita), f(med(m.prox)), f(m.aha1), m.aha2 ?? '-', f(m.abre / m.dias), f(m.seg / 60 / m.dias), m.sinLugar, m.err.length].join(' | ')); }
const T = R.map(r => r[1]), S = k => T.reduce((t, m) => t + (m[k] || 0), 0), n = R.length;
console.log(JSON.stringify({ personas: n, dias: +DIAS, semilla: +SEM, citas: S('citas'), perdidas: S('perdidas'), choques: S('choques'), enDescanso: S('enDescanso'), max: Math.max(...T.map(m => m.max)), espacioMasRapido: R.filter(([p, m]) => med(m.espacio) < cuad(p).espacio).length, espacio: med(T.flatMap(m => m.espacio)), vuelveMasRapido: R.filter(([p, m]) => med(m.vuelve) < cuad(p).cita).length, vuelve: med(T.flatMap(m => m.vuelve)), nueva: med(T.flatMap(m => m.nueva)), prox: med(T.flatMap(m => m.prox)), aha1: med(T.map(m => m.aha1).filter(Boolean)), aha2: med(T.map(m => m.aha2 ?? 99)), volver: S('volver'), migra: med(T.map(m => m.migra || 0)), aha2nunca: T.filter(m => m.aha2 == null).length, abre: S('abre') / S('dias'), razonesPorDia: S('raz') / S('dias'), razonesAntes: S('razAntes') / S('dias'), bastaCalendario: S('sobra') / S('dias'), bastaCalendarioAntes: S('sobraAntes') / S('dias'), series: S('series'), sinLetras: S('sinLetras'), deUna: S('deUna'), enEspera: S('enEspera'), cancelan: S('cancelan'), ofrecen: S('ofrecen'), llenos: S('llenos'), min: S('seg') / 60 / S('dias'), retorno: S('retorno'), faltas: +(S('faltas') / S('llegan')).toFixed(3), sinLugar1: R.filter(r => r[0].sillas === 1).reduce((t, r) => t + r[1].sinLugar, 0) / R.filter(r => r[0].sillas === 1).reduce((t, r) => t + r[1].pedidas, 0), sinLugarVarias: R.filter(r => r[0].sillas > 1).reduce((t, r) => t + r[1].sinLugar, 0) / Math.max(1, R.filter(r => r[0].sillas > 1).reduce((t, r) => t + r[1].pedidas, 0)), segundos: Math.round((Date.now() - t0) / 1000) }, null, 1));
const er = {}; for (const m of T) for (const e of m.err) er[e.replace(/x[0-9a-z]+|\d{4}-\d\d-\d\d/g, '*')] = (er[e.replace(/x[0-9a-z]+|\d{4}-\d\d-\d\d/g, '*')] || 0) + 1; console.log('errores', Object.entries(er).sort((a, b) => b[1] - a[1]).slice(0, 12));
