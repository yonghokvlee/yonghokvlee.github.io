import { entender, mejor, norm, filas, renglon } from './parse.js';
import * as K from './core.js';
import * as AD from './anuncios.js';
import { t as tr, IDIOMAS } from './i18n.js';

// En el teléfono, conecta con las piezas nativas (voz, cámara, guardado, anuncios)
if (window.Capacitor?.isNativePlatform?.() && window.capacitorExports) for (const n of ['Preferences', 'App', 'SpeechRecognition', 'Camera', 'TextRecognition', 'Filesystem', 'Share', 'LocalNotifications', 'AdMob']) window.capacitorExports.registerPlugin(n);
const N = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
const CLAVE = 'apuntemelo';
let db, filtro = '', P = null, oyendo = false, topeLista = 60;
const $ = s => document.querySelector(s);
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const t = (k, v) => tr(db.idioma, k, v), et = (k, v) => e(t(k, v));
const Q = c => db.oculto ? 'Q•••' : K.dinero(c);
const cl = i => db.clientes.find(c => c.id === i);

// ---------- guardar ----------
let cola = Promise.resolve();
function guardar() {
  programar();
  const s = JSON.stringify(db), n = N();
  if (n?.Preferences) cola = cola.then(() => n.Preferences.set({ key: CLAVE, value: s })).catch(() => {});
  else try { localStorage.setItem(CLAVE, s); } catch { }
}
// Reprograma los avisos: se borran los viejos y se ponen los de los próximos días.
let relojAv;
function programar() { clearTimeout(relojAv); relojAv = setTimeout(async () => {
  const L = N()?.LocalNotifications; if (!L) return;
  try {
    await L.cancel({ notifications: [...Array(10).keys()].flatMap(d => [{ id: 100 + d }, { id: 200 + d }]) });
    if (!db.avisos || (await L.checkPermissions()).display !== 'granted') return;
    await L.schedule({ notifications: K.avisos(db).map(a => ({ id: a.id, title: t(a.que === 'cobro' ? 'avCobro' : 'avCierre'), body: t(a.que === 'cobro' ? 'avCobroS' : 'avCierreS', { n: a.n }), schedule: { at: new Date(a.t), allowWhileIdle: true }, smallIcon: 'ic_aviso', iconColor: '#0B5D3B' })) });
  } catch { }
}, 1500); }
async function pedirAvisos(si) { const L = N()?.LocalNotifications; db.avisos = si; if (si && L) try { db.avisos = (await L.requestPermissions()).display === 'granted'; } catch { db.avisos = false; } guardar(); }
async function cargar() {
  let s = null; const n = N();
  try { s = n?.Preferences ? (await n.Preferences.get({ key: CLAVE })).value : localStorage.getItem(CLAVE); } catch { }
  db = s ? { ...K.nuevo(), ...JSON.parse(s) } : K.nuevo();
  if (!s) { const l = (navigator.language || 'es').slice(0, 2); if (IDIOMAS[l]) db.idioma = l; }
}

// ---------- iconos ----------
const I = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
const IC = {
  mic: I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'), ojo: I('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'), ojoN: I('<path d="M4 4l16 16M9.500 5.300A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.700M6 7.500A17 17 0 0 0 2 12s4 7 10 7a10 10 0 0 0 4-.8"/>'),
  aj: I('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'), x: I('<path d="M6 6l12 12M18 6L6 18"/>'), wa: I('<path d="M4 20l1.300-4A8 8 0 1 1 8.500 19z"/><path d="M9 10h6M9 13h4"/>'), ok: I('<path d="M5 12l5 5 9-10"/>'), foto: I('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>'), lib: I('<path d="M6 3h13v18H6zM6 3v18M10 8h6M10 12h6"/>'), nube: I('<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>'), del: I('<path d="M21 5H9l-6 7 6 7h12zM12 9l5 6M17 9l-5 6"/>')
};

// ---------- pantalla principal ----------
const cuando = x => { const d = Math.round((K.hoy0() - K.hoy0(new Date(x))) / K.DIA); return d <= 0 ? t('hoy') : d === 1 ? t('ayer') : t('dias', { n: d }); };
function pintar() {
  document.documentElement.lang = db.idioma;
  if (!db.listo) return inicio();
  const r = K.resumen(db), S = K.saldos(db), toca = K.tocaHoy(db);
  const ult = {}; for (const m of db.movs) if (!m.anulado) ult[m.cid] = Math.max(ult[m.cid] || 0, m.t);
  $('#app').innerHTML = `<header><div class="cab"><span>${e(db.tienda || '¡Apúntemelo!')}</span>
    <button class="ico" data-a="ocultar" aria-label="${et('ocultar')}" aria-pressed="${db.oculto}">${db.oculto ? IC.ojoN : IC.ojo}</button><button class="ico" data-a="ajustes" aria-label="${et('ajustes')}">${IC.aj}</button></div>
    <div>${et('leDeben')}</div><div class="total rot" data-t="total">${Q(r.total)}</div><div class="dia">${et('hoyFio')} <b>${Q(r.fio)}</b>, ${et('hoyCobro')} <b>${Q(r.cobro)}</b></div>${K.racha(db) > 1 ? `<div class="dia ra">${et('racha', { n: K.racha(db) })}</div>` : ''}<div class="toldo"></div></header>
    <main>${cobros(toca, S)}${aviso()}${cierre(r)}<div id="lista"></div></main>
    <div class="barra"><form id="f"><input id="q" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="${et('ph')}" placeholder="${oyendo ? et('escucho') : et('ph')}" value="${e(filtro)}"><button type="button" class="mic ${oyendo ? 'on' : ''}" data-a="mic" aria-label="${et('hable')}">${filtro.trim() ? IC.ok : IC.mic}</button></form></div>`;
  $('#f').onsubmit = ev => { ev.preventDefault(); enviar(); };
  $('#q').oninput = ev => { filtro = ev.target.value; topeLista = 60; lista(S, ult); $('.mic').innerHTML = filtro.trim() ? IC.ok : IC.mic; $('.mic').setAttribute('aria-label', filtro.trim() ? t('apuntar') : t('hable')); };
  lista(S, ult);
}
function cobros(toca, S) {
  if (toca.length) return `<section class="cobro"><h2 class="rot">${et('cobrar')}</h2><ul>${toca.slice(0, 5).map(x => `<li><button data-a="cli" data-i="${e(x.c.id)}"><span class="nom">${e(x.c.nombre)}</span><span class="sub"><b class="rojo">${Q(x.s)}</b> ${et(x.por, { n: x.dias })}</span></button><button class="wa" data-a="recordar" data-i="${e(x.c.id)}">${IC.wa}${et('escribir')}</button></li>`).join('')}</ul></section>`;
  const h = Date.now(), F = {};
  for (const c of db.clientes) if (S[c.id] > 0) { const f = c.promesa > h ? c.promesa : K.pagos(c.paga || 'quincena').sigue; if (f) { (F[f] ??= { n: 0, q: 0 }).n++; F[f].q += S[c.id]; } }
  const f = Object.keys(F).map(Number).sort((a, b) => a - b)[0];
  return f ? `<div class="prox">${et('proxima', { d: K.fechaCorta(f), n: F[f].n, q: Q(F[f].q) })}</div>` : '';
}
// Al final de la tarde invita a cerrar el día, una vez
function cierre(r) { return r.n && new Date().getHours() >= 17 && (db.cerrado || 0) < K.hoy0() ? `<button class="tira" data-a="cierre">${IC.ok.replace('<svg', '<svg width="26"')}<span>${et('cierre')}<span class="sub">${et('cierreS')}</span></span></button>` : ''; }
function aviso() {
  const n = db.movs.filter(m => m.t > db.respaldo).length;
  if (n >= 10 && Date.now() - db.respaldo > 7 * K.DIA) return `<button class="tira" data-a="respaldo">${IC.nube.replace('<svg', '<svg width="26"')}<span>${et(db.respaldo ? 'copiaVieja' : 'copiaNunca')}</span></button>`;
  return '';
}
function lista(S, ult) {
  const caja = $('#lista'); let L = [...db.clientes];
  if (filtro.trim()) {
    const r = entender(filtro, db.clientes), k = norm(filtro).split(' ')[0];
    const ids = new Set([r.cliente, ...r.opciones].filter(Boolean).map(c => c.id));
    L = L.filter(c => ids.has(c.id) || norm(c.nombre).split(' ').some(w => w.startsWith(k)) && (norm(filtro).split(' ').length === 1 || norm(c.nombre).includes(norm(filtro).split(' ').slice(0, 2).join(' '))));
  }
  L.sort((a, b) => (S[b.id] > 0) - (S[a.id] > 0) || (ult[b.id] || 0) - (ult[a.id] || 0));
  if (!db.clientes.length) { caja.innerHTML = `<div class="hoja vacio"><h2 class="rot">${et('vacio')}</h2><p>${et('vacioS')}<br><b>${et('ejemplo')}</b></p><button class="bt g" data-a="pasar">${IC.lib}${et('pasar')}</button></div>`; return; }
  caja.innerHTML = `<h2 class="rot">${et('clientes')}</h2>` + (L.length ? `<ul class="hoja">${L.slice(0, topeLista).map(c => { const s = S[c.id] || 0; return `<li><button data-a="cli" data-i="${e(c.id)}"><span><span class="nom">${e(c.nombre)}</span><span class="sub">${ult[c.id] ? e(cuando(ult[c.id])) : ''}</span></span><span class="mon rot ${s > 0 ? 'rojo' : 'verde'}">${s === 0 ? et('alDia') : s > 0 ? Q(s) : `${Q(-s)} ${et('aFavor')}`}</span></button></li>`; }).join('')}</ul>${L.length > topeLista ? `<button class="bt g" style="margin-top:10px" data-a="mas">${et('ver')}</button>` : ''}` : `<p>${et('nada')}</p>`);
}

function inicio() {
  $('#app').innerHTML = `<form class="ini" id="ini"><img src="icono.svg" alt=""><h1 class="rot">¡Apúntemelo!</h1><p>${et('bienvenida')}</p><div class="fich">${idiomas()}</div>
  <label class="campo">${et('tienda')}<input id="tn" autocomplete="off" maxlength="40" placeholder="Tienda Rosita" value="${e(db.tienda)}"></label><button class="bt m">${et('empezar')}</button></form>`;
  $('#ini').onsubmit = ev => { ev.preventDefault(); db.tienda = $('#tn').value.trim(); db.listo = true; guardar(); pintar(); };
}
const idiomas = () => Object.entries(IDIOMAS).map(([k, v]) => `<button type="button" class="${k === db.idioma ? 'si' : ''}" data-a="idioma" data-i="${k}">${v}</button>`).join('');

// ---------- apuntar ----------
function enviar() { const q = filtro.trim(); if (!q) return; $('#q').blur(); confirmar({ ...entender(q, db.clientes), texto: q }); }
async function hablar() {
  if (filtro.trim()) return enviar();
  if (oyendo) return;
  const n = N()?.SpeechRecognition;
  const fin = v => { oyendo = false; pintar(); if (v?.length) confirmar(mejor(v, db.clientes)); else decir(t('noOi')); };
  try {
    if (n) {
      if (!(await n.available()).available) throw 0;
      let p = await n.checkPermissions(); if (p.speechRecognition !== 'granted') p = await n.requestPermissions(); if (p.speechRecognition !== 'granted') throw 0;
      const r = await n.start({ language: 'es-GT', maxResults: 4, popup: true, partialResults: false, prompt: t('ejemplo') }).catch(() => ({ matches: [] }));
      return fin(r.matches);
    }
    const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) throw 0;
    const r = new R(); r.lang = 'es-GT'; r.maxAlternatives = 4; let ya = false;
    r.onresult = ev => { ya = true; fin([...ev.results[0]].map(a => a.transcript)); };
    r.onerror = ev => { if (ya) return; ya = true; if (ev.error === 'no-speech' || ev.error === 'aborted') fin([]); else sinVoz(); };
    r.onend = () => { if (!ya) { ya = true; fin([]); } };
    r.start(); oyendo = true; pintar();
  } catch { sinVoz(); }
}
function sinVoz() { oyendo = false; pintar(); decir(t('noVoz')); $('#q')?.focus(); }

function confirmar(r) {
  if (r.opciones.length) return abrir({ v: 'cual', r });
  if (!r.nombre && !r.cliente) return abrir({ v: 'conf', r, cif: r.centavos ? String(r.centavos / 100) : '', editar: true });
  if (r.todo && r.cliente) r.centavos = Math.max(0, K.saldo(db, r.cliente.id));
  if (r.cliente && !r.centavos && !r.concepto) return abrir({ v: 'cli', i: r.cliente.id, cif: '', que: '', tipo: r.tipo });
  abrir({ v: 'conf', r, cif: r.centavos ? String(r.centavos / 100) : '', editar: !r.centavos || r.duda, duda: r.duda });
}
function crear(nombre, x = {}) { const c = { id: K.id(), nombre: nombre.trim().slice(0, 60), tel: '', paga: 'quincena', ...x }; db.clientes.push(c); return c; }
function apuntar(c, tipo, centavos, nota, nuevoCli) {
  const m = { id: K.id(), cid: c.id, tipo, c: centavos, nota: (nota || '').slice(0, 80), t: Date.now() };
  db.movs.push(m);
  const antes = { promesa: c.promesa, avisos: c.avisos };
  if (tipo === 'pago') { c.avisos = 0; delete c.promesa; }
  guardar(); filtro = ''; navigator.vibrate?.(30); cerrarTodo(); pintar();
  const s = K.saldo(db, c.id);
  decir(`<b>${e(c.nombre)}</b>: ${tipo === 'fio' ? et('fio') : et('pagoB')} ${K.dinero(centavos)}. ${s > 0 ? et('quedan', { q: K.dinero(s) }) : et('enCero')}`, [
    [t('deshacer'), () => { db.movs = db.movs.filter(x => x !== m); Object.assign(c, antes); if (nuevoCli && !db.movs.some(x => x.cid === c.id)) db.clientes = db.clientes.filter(x => x !== c); guardar(); pintar(); decir(et('deshecho')); }],
    ...(tipo === 'pago' ? [[t('recibo'), () => abrir({ v: 'msj', i: c.id, cual: 'recibo' })]] : [])], 7000);
}
let reloj;
function decir(html, bot = [], ms = 4000) {
  clearTimeout(reloj); const a = $('#aviso'); a.innerHTML = `<div><span>${html}</span>${bot.map((b, i) => `<button data-n="${i}">${e(b[0])}</button>`).join('')}</div>`;
  a.querySelectorAll('button').forEach((b, i) => b.onclick = () => { a.innerHTML = ''; bot[i][1](); }); reloj = setTimeout(() => a.innerHTML = '', ms);
}

// ---------- pliegos ----------
function abrir(p) { const ya = !!P; P = p; if (!ya) history.pushState({ p: 1 }, ''); $('#aviso').innerHTML = ''; pliego(); }
function cerrarTodo() { if (!P) return; P = null; $('#capa').innerHTML = ''; if (history.state?.p) history.back(); }
addEventListener('popstate', () => { if (P) { P = null; $('#capa').innerHTML = ''; pintar(); } });
const cent = s => Math.round(parseFloat(s || '0') * 100) || 0;
const teclado = () => `<div class="tec">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '<'].map(k => `<button class="rot" data-a="tec" data-i="${k}" aria-label="${k === '<' ? et('deshacer') : k}">${k === '<' ? IC.del.replace('<svg', '<svg width="28"') : k}</button>`).join('')}</div>`;
const cifra = () => `<div class="cif rot ${P.cif ? '' : 'vac'}" id="cif">${P.cif ? 'Q' + e(P.cif) : et('falta')}</div>`;
const cab = (a, b = '') => `<div class="ph"><div><h2 class="rot">${a}</h2>${b}</div><button class="ico" data-a="cerrar" aria-label="${et('cerrar')}">${IC.x}</button></div>`;
function pliego() { if (P) $('#capa').innerHTML = `<div class="velo"><div class="pliego" role="dialog" aria-modal="true">${V[P.v]()}</div></div>`; }
// Lo que esta persona suele llevar y después lo que más se fía en la tienda
function conceptos(cid) { const F = {}; for (const m of db.movs.slice(-400)) if (m.tipo === 'fio' && m.nota && !m.inicial && !m.anulado) F[m.nota] = (F[m.nota] || 0) + (m.cid === cid ? 20 : 1); return Object.keys(F).sort((a, b) => F[b] - F[a]).slice(0, 6); }
const V = {
  cual() { const r = P.r; return cab(et('cual', { n: r.nombre || '' }), `<span class="gr rot ${r.tipo === 'fio' ? 'rojo' : 'verde'}">${r.centavos ? `${r.tipo === 'fio' ? et('fio') : et('pagoB')} ${K.dinero(r.centavos)}` : ''}</span><span class="sub">${e(r.concepto)}</span>`) + `<ul class="hoja">${r.opciones.map(c => `<li><button data-a="elige" data-i="${e(c.id)}"><span class="nom">${e(c.nombre)}</span><span class="mon rot rojo">${Q(K.saldo(db, c.id))}</span></button></li>`).join('')}</ul><button class="bt g" style="margin-top:12px" data-a="otro">${et('otro')}</button>`; },
  conf() {
    const r = P.r, c = r.cliente, s = c ? K.saldo(db, c.id) : 0, m = cent(P.cif), d = r.tipo === 'fio' ? s + m : s - m;
    return cab(c ? e(c.nombre) : r.nombre ? e(r.nombre) : et('faltaN'), `<span class="sub">${c ? et('yaDebia', { q: Q(s) }) : et('nuevoC')}</span>`)
      + (P.editar && !c ? `<label class="campo">${et('nombre')}<input id="cn" value="${e(r.nombre)}" autocomplete="off" autocapitalize="words"></label>` : '')
      + (P.duda ? `<div class="aviso">${et('revisaM')}</div>` : '') + (P.editar ? cifra() + teclado() + `<label class="campo">${et('que')}<input id="cq" value="${e(r.concepto)}" autocomplete="off"></label>` : `<div class="gr rot ${r.tipo === 'fio' ? 'rojo' : 'verde'}">${r.tipo === 'fio' ? et('fio') : et('pagoB')} ${K.dinero(m)}</div>${r.concepto ? `<div style="font-size:20px">${e(r.concepto)}</div>` : ''}`)
      + `<div class="sub" id="qd">${m ? (d > 0 ? et('quedan', { q: Q(d) }) : et('enCero')) : ''}</div>${tope(c, r.tipo, m)}`
      + (P.editar ? `<div class="fich"><button data-a="tipo" data-i="fio" class="${r.tipo === 'fio' ? 'si' : ''}">${et('fio')}</button><button data-a="tipo" data-i="pago" class="${r.tipo === 'pago' ? 'si' : ''}">${et('pagoB')}</button></div>` : '')
      + `<div class="dos">${P.editar ? `<button class="bt g" data-a="cerrar">${et('cancelar')}</button>` : `<button class="bt g" data-a="editar">${et('cambiar')}</button>`}<button class="bt ${r.tipo === 'fio' ? 'r' : 'v'}" data-a="apuntar">${IC.ok}${et('apuntar')}</button></div>`;
  },
  cli() {
    const c = cl(P.i), s = K.saldo(db, c.id), M = K.movsDe(db, c.id).reverse(), rec = conceptos(c.id);
    return cab(e(c.nombre), `<span class="gr rot ${s > 0 ? 'rojo' : 'verde'}">${s > 0 ? Q(s) : s < 0 ? `${Q(-s)} ${et('aFavor')}` : et('alDia')}</span>`)
      + cifra() + teclado() + (rec.length ? `<div class="fich fila">${rec.map(x => `<button data-a="que" data-i="${e(x)}" class="${P.que === x ? 'si' : ''}">${e(x)}</button>`).join('')}</div>` : '')
      + `<div class="dos fijo"><button class="bt r" data-a="mov" data-i="fio">${et('fio')}</button><button class="bt v" data-a="mov" data-i="pago">${P.cif || s <= 0 ? et('pagoB') : et('todo')}</button></div>`
      + `<div class="dos">${s > 0 ? `<button class="bt g" data-a="recordar" data-i="${e(c.id)}">${IC.wa}${et('recordar')}</button>` : '<span></span>'}<button class="bt g" data-a="datos">${et('datos')}</button></div>`
      + (M.length ? `<h2 class="rot" style="margin-top:18px">${et('historial')}</h2><ul class="hoja" style="border:1.500px solid var(--raya)">${M.slice(0, 60).map(m => `<li><button data-a="anular" data-i="${e(m.id)}"><span><span class="nom" style="font-weight:700">${e(m.inicial ? t('saldoC') : m.nota || (m.tipo === 'fio' ? t('fio') : t('pagoB')))}</span><span class="sub">${K.fechaCorta(m.t)}, ${e(cuando(m.t))}</span></span><span class="mon rot ${m.tipo === 'fio' ? 'rojo' : 'verde'}">${m.tipo === 'fio' ? '' : '-'}${Q(m.c)}</span></button></li>`).join('')}</ul>` : '');
  },
  anular() { const m = db.movs.find(x => x.id === P.m); return cab(et('anular') + '?', `<span class="gr rot">${K.dinero(m.c)}</span><span class="sub">${e(m.nota)} ${K.fechaCorta(m.t)}</span>`) + `<div class="dos"><button class="bt g" data-a="cli" data-i="${e(m.cid)}">${et('cancelar')}</button><button class="bt r" data-a="anularSi">${et('anular')}</button></div>`; },
  datos() {
    const c = cl(P.i), pr = c.promesa ? new Date(c.promesa - new Date(c.promesa).getTimezoneOffset() * 6e4).toISOString().slice(0, 10) : '';
    return cab(et('datos')) + `<form id="fd"><label class="campo">${et('nombre')}<input id="dn" value="${e(c.nombre)}" required autocomplete="off"></label><label class="campo">${et('tel')}<input id="dt" type="tel" inputmode="tel" value="${e(c.tel)}" placeholder="5555 1234" autocomplete="off"></label>
    <div class="campo">${et('cuandoPaga')}</div><div class="fich">${['quincena', 'mes', 'semana', 'nose'].map(k => `<button type="button" data-a="paga" data-i="${k}" class="${(P.paga || c.paga) === k ? 'si' : ''}">${et(k)}</button>`).join('')}</div>
    <label class="campo">${et('prometio')}<input id="dp" type="date" value="${pr}"></label><label class="campo">${et('limiteL')}<input id="dl" inputmode="decimal" value="${c.limite ? c.limite / 100 : ''}" placeholder="Q200"></label>
    <button class="bt m" style="margin-top:16px">${et('guardar')}</button></form><div class="dos"><button class="bt g" data-a="cuenta">${et('cuenta')}</button><button class="bt t" data-a="borrar">${et('borrar')}</button></div>`;
  },
  borrar() { const c = cl(P.i); return cab(et('borrarS', { n: c.nombre }), `<span class="gr rot rojo">${K.dinero(K.saldo(db, c.id))}</span>`) + `<div class="dos"><button class="bt g" data-a="cli" data-i="${e(c.id)}">${et('cancelar')}</button><button class="bt r" data-a="borrarSi">${et('borrar')}</button></div>`; },
  msj() {
    const c = cl(P.i); P.txt ??= K.mensaje(db, c, P.cual); const tono = P.cual ?? Math.min(c.avisos || 0, 2);
    return cab(e(c.nombre)) + (typeof tono === 'number' ? `<div class="fich">${[0, 1, 2].map(n => `<button data-a="tono" data-i="${n}" class="${n === tono ? 'si' : ''}">${et('tono' + n)}</button>`).join('')}</div>` : '')
      + `<textarea class="msj" id="mt" lang="es" aria-label="WhatsApp">${e(P.txt)}</textarea>` + (K.telefono(c.tel) ? '' : `<label class="campo">${et('faltaTel')}<input id="mn" type="tel" inputmode="tel" placeholder="5555 1234" autocomplete="off"></label>`)
      + `<button class="bt v" style="margin-top:12px" data-a="mandar">${IC.wa}${et('abrirW')}</button><p class="sub" style="white-space:normal">${et('nota')}</p>`;
  },
  pasar() {
    return cab(et('pasar')) + (P.foto ? `<img class="foto" src="${e(P.foto)}" alt="">` : `<p style="margin:0 0 10px">${et('pasarS')}</p>`)
      + (P.leyendo ? `<p><b>${et('leyendo')}</b></p>` : '') + (P.malo ? `<div class="aviso">${et('sinLeer')}</div>` : P.foto && !P.leyendo ? `<b>${et('revise')}</b>` : '')
      + `<div id="ls">${P.L.map((l, i) => linea(l, i)).join('')}</div><button class="bt g" style="margin-top:12px" data-a="fotoCuad">${IC.foto}${et('foto')}</button><button class="bt m" style="margin-top:10px" data-a="agregar">${et('agregar', { n: P.L.filter(vale).length })}</button>`;
  },
  ajustes() {
    return cab(et('ajustes')) + `<button class="bt g" data-a="mes"><span>${et('mesT')}${AD.hay() ? `<span class="sub">${et('mesS')}</span>` : ''}</span></button>` + `<div class="campo">${et('idioma')}</div><div class="fich">${idiomas()}</div><label class="campo">${et('tienda')}<input id="at" value="${e(db.tienda)}" maxlength="40" autocomplete="off"></label>
    <label class="inter"><input type="checkbox" id="av" ${db.avisos ? 'checked' : ''}>${et('avisosL')}</label>
    <button class="bt g" style="margin-top:16px" data-a="pasar">${IC.lib}${et('pasar')}</button><button class="bt m" style="margin-top:16px" data-a="respaldo">${IC.nube}${et('respaldo')}</button><p style="margin:6px 2px">${et('respaldoS')}</p>
    <button class="bt g" data-a="restaurar">${et('restaurar')}</button><p style="margin:14px 2px;color:var(--gris)">${et('privado')}</p>`;
  },
  cierre() {
    const r = K.resumen(db), S = K.saldos(db), top = [...db.clientes].sort((a, b) => (S[b.id] || 0) - (S[a.id] || 0))[0], m = K.tocaHoy(db, Date.now() + K.DIA).length;
    const ra = (Math.round((K.hoy0() - K.hoy0(new Date(db.cerrado || 0))) / K.DIA) <= 2 ? db.racha || 0 : 0) + ((db.cerrado || 0) < K.hoy0() ? 1 : 0);
    return cab(et('hoyT')) + `<div class="racha"><b class="rot">${ra}</b><span>${ra > 1 ? et('racha', { n: ra }) : et('racha1')}</span></div><ul class="hoja cuenta">${[[t('fiado'), Q(r.fio), 'rojo'], [t('cobrado'), Q(r.cobro), 'verde'], [t('apuntes'), r.n, ''], ...(top && S[top.id] > 0 ? [[`${t('masDebe')}: ${top.nombre}`, Q(S[top.id]), 'rojo']] : []), [t('leDeben'), Q(r.total), '']].map(([a, b, c]) => `<li><span>${e(a)}</span><span class="mon rot ${c}">${b}</span></li>`).join('')}</ul>${m ? `<p><b>${et('manana', { n: m })}</b></p>` : ''}
    <button class="bt v" style="margin-top:12px" data-a="cierreSi">${IC.ok}${et('listo')}</button><button class="bt g" style="margin-top:10px" data-a="mes"><span>${et('mesT')}${AD.hay() ? `<span class="sub">${et('mesS')}</span>` : ''}</span></button>`;
  },
  mes() {
    const m = K.mes(db);
    return cab(et('mesT')) + `<ul class="hoja cuenta">${[[t('fiado'), Q(m.fio), 'rojo'], [t('cobrado'), Q(m.cobro), 'verde'], [t('cobroP'), m.fio ? Math.round(m.cobro / m.fio * 100) + '%' : '0%', ''], [`${t('viejas')}: ${m.viejas}`, Q(m.viejasQ), 'rojo'], ...m.deben.map(x => [x.c.nombre, Q(x.s), 'rojo'])].map(([a, b, c]) => `<li><span>${e(a)}</span><span class="mon rot ${c}">${b}</span></li>`).join('')}</ul><button class="bt g" style="margin-top:12px" data-a="cerrar">${et('listo')}</button>`;
  },
  restaurar() { return cab(et('restaurar')) + `<p>${et('restaurarS')}</p><p><b>${P.d.clientes.length} ${et('clientes')}, ${K.dinero(K.resumen(P.d).total)}</b></p><div class="dos"><button class="bt g" data-a="cerrar">${et('cancelar')}</button><button class="bt r" data-a="restaurarSi">${et('restaurar')}</button></div>`; }
};
const tope = (c, tipo, m) => c?.limite && tipo === 'fio' && K.saldo(db, c.id) + m > c.limite ? `<div class="aviso" id="tp">${et('limite', { q: K.dinero(c.limite) })}</div>` : '';
const vale = l => l.n.trim() && cent(l.q) > 0;
const linea = (l, i) => { const y = l.n.trim() && exacto(l.n); return `<div class="lin"><input data-l="${i}" data-c="n" value="${e(l.n)}" placeholder="${et('nombre')}" aria-label="${et('nombre')}" class="${l.q && !l.n.trim() ? 'mal' : ''}" autocomplete="off" autocapitalize="words"><input data-l="${i}" data-c="q" value="${e(l.q)}" placeholder="Q" aria-label="Q" inputmode="decimal" class="${l.n.trim() && !cent(l.q) ? 'mal' : ''}" autocomplete="off"><button class="ico" data-a="quitaL" data-i="${i}" aria-label="${et('cancelar')}">${IC.x}</button>${y ? `<small>${et('yaEsta')}</small>` : ''}</div>`; };
const exacto = n => db.clientes.find(c => norm(c.nombre) === norm(n));
function leerCampos() { if ($('#cn')) P.r.nombre = $('#cn').value; if ($('#cq')) P.r.concepto = $('#cq').value; }

// Foto del cuaderno: en el teléfono la lee ML Kit sin internet; en la web solo se muestra.
async function fotoCuad() {
  const n = N(); let ruta, ver;
  try {
    if (n?.Camera) { const r = await n.Camera.getPhoto({ resultType: 'uri', source: 'CAMERA', quality: 90, width: 2000, saveToGallery: false, correctOrientation: true }); ruta = r.path; ver = r.webPath; }
    else { const f = await archivo('image/*'); if (!f) return; ver = URL.createObjectURL(f); }
  } catch { return; }
  P.foto = ver; P.leyendo = !!n?.TextRecognition; P.malo = false; pliego();
  let F = [];
  if (n?.TextRecognition) { try { const r = await n.TextRecognition.processImage({ path: ruta }); F = filas(r.blocks.flatMap(b => b.lines)); } catch { } if (P?.v !== 'pasar') return; P.leyendo = false; }
  recibir(F);
}
export function recibir(F) {
  const L = F.map(renglon).filter(r => r.nombre || r.centavos).map(r => ({ n: r.nombre, q: r.centavos ? String(r.centavos / 100) : '' }));
  P.malo = L.filter(vale).length < Math.max(1, L.length / 2); P.L = [...P.L.filter(l => l.n || l.q), ...L, { n: '', q: '' }]; pliego();
}
const archivo = acc => new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = acc; i.onchange = () => ok(i.files[0]); i.oncancel = () => ok(null); i.click(); });

async function respaldo() {
  const s = JSON.stringify(db), f = `apuntemelo-${new Date().toISOString().slice(0, 10)}.json`, n = N();
  try {
    if (n?.Filesystem) { const r = await n.Filesystem.writeFile({ path: f, data: s, directory: 'CACHE', encoding: 'utf8' }); await n.Share.share({ files: [r.uri], title: f }); }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'application/json' })); a.download = f; a.click(); }
    db.respaldo = Date.now(); guardar(); cerrarTodo(); pintar();
  } catch { }
}

// ---------- toques ----------
const A = {
  ocultar() { db.oculto = !db.oculto; guardar(); pintar(); }, mic: hablar, cerrar: () => { cerrarTodo(); pintar(); }, mas() { topeLista += 200; pintar(); },
  ajustes: () => abrir({ v: 'ajustes' }), pasar: () => abrir({ v: 'pasar', L: [{ n: '', q: '' }] }), respaldo, fotoCuad,
  idioma(i) { if ($('#tn')) db.tienda = $('#tn').value; db.idioma = i; guardar(); pintar(); if (P) pliego(); },
  cli: i => abrir({ v: 'cli', i, cif: '', que: '' }), datos: () => abrir({ v: 'datos', i: P.i }), borrar: () => abrir({ v: 'borrar', i: P.i }), cuenta: () => abrir({ v: 'msj', i: P.i, cual: 'cuenta' }),
  recordar: i => abrir({ v: 'msj', i }), tono(i) { P.cual = +i; P.txt = null; pliego(); },
  elige(i) { const r = { ...P.r, cliente: cl(i), opciones: [] }, c = r.cliente, a = norm(r.nombre); if (a && a !== norm(c.nombre)) { for (const o of db.clientes) if (o.alias) o.alias = o.alias.filter(z => z !== a); (c.alias ??= []).push(a); c.alias = c.alias.slice(-5); } r.nombre = c.nombre; if (r.centavos) apuntar(c, r.tipo, r.centavos, r.concepto); else confirmar(r); }, otro() { abrir({ v: 'conf', r: { ...P.r, cliente: null, opciones: [] }, cif: P.r.centavos ? String(P.r.centavos / 100) : '', editar: true }); },
  editar() { P.editar = true; pliego(); }, tipo(i) { leerCampos(); P.r.tipo = i; pliego(); },
  tec(k) { let s = P.cif || ''; if (k === '<') s = s.slice(0, -1); else if (k === '.') { if (!s.includes('.')) s = (s || '0') + '.'; } else if (!/\.\d\d$/.test(s) && s.replace('.', '').length < 7) s = s === '0' ? k : s + k; P.cif = s; leerCampos(); const y = $('.pliego').scrollTop; pliego(); $('.pliego').scrollTop = y; $('.pliego').style.animation = 'none'; },
  que(i) { P.que = P.que === i ? '' : i; pliego(); },
  mov(tipo) { const c = cl(P.i), s = K.saldo(db, c.id); const m = cent(P.cif) || (tipo === 'pago' && !P.cif ? Math.max(0, s) : 0); if (!m) return sacudir(); apuntar(c, tipo, m, tipo === 'fio' ? P.que : ''); },
  apuntar() { leerCampos(); const r = P.r, m = cent(P.cif); if (!m) { P.editar = true; pliego(); return sacudir(); } if (!r.cliente && !r.nombre.trim()) { P.editar = true; pliego(); $('#cn').focus(); return; } const ya = r.cliente || exacto(r.nombre); apuntar(ya || crear(r.nombre), r.tipo, m, r.concepto, !ya); },
  anular(i) { abrir({ v: 'anular', m: i }); }, anularSi() { const m = db.movs.find(x => x.id === P.m); m.anulado = Date.now(); guardar(); cerrarTodo(); pintar(); decir(et('deshecho'), [[t('deshacer'), () => { delete m.anulado; guardar(); pintar(); }]], 7000); },
  borrarSi() { const c = cl(P.i); db.clientes = db.clientes.filter(x => x !== c); db.movs = db.movs.filter(m => m.cid !== c.id); guardar(); cerrarTodo(); pintar(); },
  paga(i) { P.paga = i; document.querySelectorAll('[data-a=paga]').forEach(b => b.classList.toggle('si', b.dataset.i === i)); },
  mandar() { const c = cl(P.i), P0 = P.cual; if ($('#mn')) { if (!K.telefono($('#mn').value)) return $('#mn').focus(); c.tel = $('#mn').value.trim(); } const txt = $('#mt').value; if (P.cual === undefined || typeof P.cual === 'number') { c.aviso = Date.now(); c.avisos = (c.avisos || 0) + 1; if (c.promesa && c.promesa <= Date.now()) delete c.promesa; } guardar(); const u = K.enlace(c.tel, txt); cerrarTodo(); pintar(); window.open(u, '_blank'); if (typeof P0 !== 'string') { const s = K.tocaHoy(db)[0]; if (s) decir('', [[t('seguir', { n: s.c.nombre }), () => abrir({ v: 'msj', i: s.c.id })]], 60000); else decir(et('yaTodos')); } },
  cierre() { AD.preparar(db); abrir({ v: 'cierre' }); },
  // Pausa natural: el día ya se cerró y no hay nada a medias. Solo aquí puede salir un anuncio de pantalla completa.
  async cierreSi() { const primera = db.avisos === undefined; K.cerrar(db); guardar(); cerrarTodo(); pintar(); if (primera) await pedirAvisos(true); if (await AD.pausa(db)) guardar(); },
  // Anuncio con premio: la persona lo pide. Si no hay anuncio, el reporte se abre igual.
  async mes() { await AD.premio(); abrir({ v: 'mes' }); },
  quitaL(i) { P.L.splice(+i, 1); if (!P.L.length) P.L.push({ n: '', q: '' }); pliego(); },
  agregar() { const L = P.L.filter(vale); if (!L.length) return; for (const l of L) { const c = exacto(l.n) || crear(l.n); db.movs.push({ id: K.id(), cid: c.id, tipo: 'fio', c: cent(l.q), nota: 'Saldo del cuaderno', inicial: true, t: Date.now() }); } guardar(); cerrarTodo(); pintar(); },
  async restaurar() { const f = await archivo('.json,application/json'); if (!f) return; try { abrir({ v: 'restaurar', d: K.leerRespaldo(await f.text()) }); } catch { decir(et('malCopia')); } },
  restaurarSi() { db = { ...P.d, listo: true, respaldo: Date.now() }; guardar(); cerrarTodo(); pintar(); decir(et('recuperado')); }
};
const sacudir = () => { $('#cif')?.animate?.([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 180); };
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b) { ev.preventDefault(); A[b.dataset.a](b.dataset.i); } else if (ev.target.classList.contains('velo')) A.cerrar(); });
document.addEventListener('submit', ev => { if (ev.target.id !== 'fd') return; ev.preventDefault(); const c = cl(P.i); const n = $('#dn').value.trim(); if (n) c.nombre = n; c.tel = $('#dt').value.trim(); if (P.paga) c.paga = P.paga; const d = $('#dp').value; if (d) { const [y, m, x] = d.split('-').map(Number); c.promesa = new Date(y, m - 1, x).getTime(); } else delete c.promesa; const l = cent($('#dl').value.replace(/[^\d.]/g, '')); if (l) c.limite = l; else delete c.limite; guardar(); pintar(); abrir({ v: 'cli', i: c.id, cif: '', que: '' }); });
document.addEventListener('input', ev => { const l = ev.target.dataset?.l; if (l !== undefined) { P.L[l][ev.target.dataset.c] = ev.target.value.replace(ev.target.dataset.c === 'q' ? /[^\d.]/g : /$^/, ''); ev.target.classList.remove('mal'); if (+l === P.L.length - 1) { P.L.push({ n: '', q: '' }); $('#ls').insertAdjacentHTML('beforeend', linea(P.L.at(-1), P.L.length - 1)); } $('[data-a=agregar]').textContent = t('agregar', { n: P.L.filter(vale).length }); } if (ev.target.id === 'av') pedirAvisos(ev.target.checked).then(() => { if ($('#av')) $('#av').checked = db.avisos; }); if (ev.target.id === 'mt') P.txt = ev.target.value; if (ev.target.id === 'at') { db.tienda = ev.target.value.trim(); guardar(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && db && !P && !oyendo && document.activeElement?.id !== 'q') pintar(); });

await cargar(); db.desde ??= Date.now(); pintar(); programar(); AD.iniciar(db);
N()?.App?.addListener('backButton', () => { if (P) history.back(); else if (filtro) { filtro = ''; pintar(); } else N().App.exitApp(); });
if (!N() && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
