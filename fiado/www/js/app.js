import { annotate } from './trazo.js';
import { entender, mejor, norm, filas, renglon, pregunta } from './parse.js';
import * as LL from './llave.js';
import * as K from './core.js';
import * as AD from './anuncios.js';
import { t as tr, IDIOMAS } from './i18n.js';

// En el teléfono, conecta con las piezas nativas (voz, cámara, guardado, anuncios)
if (window.Capacitor?.isNativePlatform?.() && window.capacitorExports) for (const n of ['Preferences', 'App', 'SpeechRecognition', 'Camera', 'TextRecognition', 'Filesystem', 'Share', 'LocalNotifications', 'AdMob']) window.capacitorExports.registerPlugin(n);
const N = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
const VOZ = { es: 'es-GT', en: 'en-US', ko: 'ko-KR' };
const CLAVE = 'apuntemelo';
let volvio = false, quitada = false, saldado = null;
let db, filtro = '', P = null, oyendo = false, topeLista = 60;
const $ = s => document.querySelector(s);
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const t = (k, v) => tr(db.idioma, k, v), et = (k, v) => e(t(k, v));
// Clave: con la app cerrada se puede apuntar, pero no se ve ninguna cuenta
let llave = null, cerrada = false, pin = '', despues = null, salio = 0;
const CL = 'apuntemelo-clave';
function guardarLlave() { const s = JSON.stringify(llave), n = N(); if (n?.Preferences) n.Preferences.set({ key: CL, value: s }).catch(() => { }); else try { localStorage.setItem(CL, s); } catch { } }
const conClave = f => { if (!cerrada) return f(); despues = f; cerrarTodo(); pintar(); decir(et('pideV')); };
const Q = c => db.oculto || cerrada ? 'Q•••' : K.dinero(c);
const cl = i => db.clientes.find(c => c.id === i);

// ---------- guardar ----------
let cola = Promise.resolve();
function guardar() {
  programar();
  const s = JSON.stringify(db), n = N();
  if (n?.Preferences) cola = cola.then(() => n.Preferences.set({ key: CLAVE, value: s })).catch(() => {});
  else try { localStorage.setItem(CLAVE, s); } catch { }
  if (db.nube) copiar();
}
// Copia automática: Android sube solo la carpeta respaldo/ a la cuenta de Google de la persona, y solo si ella la enciende.
const COPIA = { path: 'respaldo/cuaderno.json', directory: 'DATA', encoding: 'utf8' };
let relojCopia;
function copiar(ya) { clearTimeout(relojCopia); const f = () => N()?.Filesystem?.writeFile({ ...COPIA, data: db.nube ? JSON.stringify(db) : '{}', recursive: true }).catch(() => { }); return ya ? f() : void (relojCopia = setTimeout(f, 1500)); }
// Al apagarla se escribe un archivo vacío, para que la siguiente copia reemplace a la anterior.
async function nube(si) { db.nube = si; guardar(); await copiar(true); }
// Reprograma los avisos: se borran los viejos y se ponen los de los próximos días.
let relojAv;
function programar() { clearTimeout(relojAv); relojAv = setTimeout(async () => {
  const L = N()?.LocalNotifications; if (!L) return;
  try {
    await L.cancel({ notifications: [...Array(10).keys()].flatMap(d => [{ id: 100 + d }, { id: 200 + d }]) });
    if (!db.avisos || (await L.checkPermissions()).display !== 'granted') return;
    await L.schedule({ notifications: K.avisos(db).map(a => ({ id: a.id, title: t(a.que === 'cobro' ? 'avCobro' : 'avCierre'), body: t(a.que === 'cobro' ? 'avCobroS' : 'avCierreS', { n: a.n }), schedule: { at: new Date(a.t), allowWhileIdle: true }, isExactNotification: false, smallIcon: 'ic_aviso', iconColor: '#173F30' })) });
  } catch { }
}, 1500); }
async function pedirAvisos(si) { const L = N()?.LocalNotifications; db.avisos = si; if (si && L) try { db.avisos = (await L.requestPermissions()).display === 'granted'; } catch { db.avisos = false; } guardar(); }
async function cargar() {
  let s = null; const n = N();
  try { s = n?.Preferences ? (await n.Preferences.get({ key: CLAVE })).value : localStorage.getItem(CLAVE); } catch { }
  db = s ? { ...K.nuevo(), ...JSON.parse(s) } : K.nuevo();
  // Teléfono nuevo: Android ya trajo la copia al instalar
  if (!s && n?.Filesystem) try { db = K.leerRespaldo((await n.Filesystem.readFile(COPIA)).data); s = 'copia'; volvio = true; guardar(); } catch { }
  try { llave = JSON.parse(n?.Preferences ? (await n.Preferences.get({ key: CL })).value : localStorage.getItem(CL)); } catch { }
  if (LL.vencida(llave)) { llave = null; guardarLlave(); quitada = true; } cerrada = !!llave;
  if (!s) { const l = (navigator.language || 'es').slice(0, 2); if (IDIOMAS[l]) db.idioma = l; }
}

// ---------- iconos ----------
const I = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
// Iconoir (MIT), ver licencias.txt
const IC = {
  va: I(' <path d="M9 6L15 12L9 18"/> '),
  mic: I(' <rect x="9" y="2" width="6" height="12" rx="3"/> <path d="M5 10V11C5 14.866 8.13401 18 12 18V18V18C15.866 18 19 14.866 19 11V10"/> <path d="M12 18V22M12 22H9M12 22H15"/> '),
  ojo: I(' <path d="M3 13C6.6 5 17.4 5 21 13"/> <path d="M12 17C10.3431 17 9 15.6569 9 14C9 12.3431 10.3431 11 12 11C13.6569 11 15 12.3431 15 14C15 15.6569 13.6569 17 12 17Z"/> '),
  ojoN: I(' <path d="M19.5 16L17.0248 12.6038"/> <path d="M12 17.5V14"/> <path d="M4.5 16L6.96895 12.6124"/> <path d="M3 8C6.6 16 17.4 16 21 8"/> '),
  aj: I(' <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"/> <path d="M19.6224 10.3954L18.5247 7.7448L20 6L18 4L16.2647 5.48295L13.5578 4.36974L12.9353 2H10.981L10.3491 4.40113L7.70441 5.51596L6 4L4 6L5.45337 7.78885L4.3725 10.4463L2 11V13L4.40111 13.6555L5.51575 16.2997L4 18L6 20L7.79116 18.5403L10.397 19.6123L11 22H13L13.6045 19.6132L16.2551 18.5155C16.6969 18.8313 18 20 18 20L20 18L18.5159 16.2494L19.6139 13.598L21.9999 12.9772L22 11L19.6224 10.3954Z"/> '),
  x: I(' <path d="M6.75827 17.2426L12.0009 12M17.2435 6.75736L12.0009 12M12.0009 12L6.75827 6.75736M12.0009 12L17.2435 17.2426"/> '),
  wa: I(' <path d="M7 12L17 12"/> <path d="M7 8L13 8"/> <path d="M3 20.2895V5C3 3.89543 3.89543 3 5 3H19C20.1046 3 21 3.89543 21 5V15C21 16.1046 20.1046 17 19 17H7.96125C7.35368 17 6.77906 17.2762 6.39951 17.7506L4.06852 20.6643C3.71421 21.1072 3 20.8567 3 20.2895Z"/> '),
  ok: I(' <path d="M5 13L9 17L19 7"/> '),
  foto: I(' <path d="M2 19V9C2 7.89543 2.89543 7 4 7H4.5C5.12951 7 5.72229 6.70361 6.1 6.2L8.32 3.24C8.43331 3.08892 8.61115 3 8.8 3H15.2C15.3889 3 15.5667 3.08892 15.68 3.24L17.9 6.2C18.2777 6.70361 18.8705 7 19.5 7H20C21.1046 7 22 7.89543 22 9V19C22 20.1046 21.1046 21 20 21H4C2.89543 21 2 20.1046 2 19Z"/> <path d="M12 17C14.2091 17 16 15.2091 16 13C16 10.7909 14.2091 9 12 9C9.79086 9 8 10.7909 8 13C8 15.2091 9.79086 17 12 17Z"/> '),
  lib: I(' <path d="M6 6L18 6"/> <path d="M6 10H18"/> <path d="M13 14L18 14"/> <path d="M13 18L18 18"/> <path d="M2 21.4V2.6C2 2.26863 2.26863 2 2.6 2H21.4C21.7314 2 22 2.26863 22 2.6V21.4C22 21.7314 21.7314 22 21.4 22H2.6C2.26863 22 2 21.7314 2 21.4Z"/> <path d="M6 18V14H9V18H6Z"/> '),
  nube: I(' <path d="M8 18L11 21L16 16"/> <path d="M20 17.6073C21.4937 17.0221 23 15.6889 23 13C23 9 19.6667 8 18 8C18 6 18 2 12 2C6 2 6 6 6 8C4.33333 8 1 9 1 13C1 15.6889 2.50628 17.0221 4 17.6073"/> '),
  del: I(' <path d="M21 21L9 21"/> <path d="M15.889 14.8891L8.46436 7.46448"/> <path d="M2.8934 12.6066L12.0858 3.41421C12.8668 2.63317 14.1332 2.63317 14.9142 3.41421L19.864 8.36396C20.645 9.14501 20.645 10.4113 19.864 11.1924L10.6213 20.435C10.2596 20.7968 9.76894 21 9.25736 21C8.74577 21 8.25514 20.7968 7.8934 20.435L2.8934 15.435C2.11235 14.654 2.11235 13.3877 2.8934 12.6066Z"/> ')
};

// ---------- pantalla principal ----------
// En el margen va corto: hoy, ayer, 12 d
const cuandoC = x => { const d = Math.round((K.hoy0() - K.hoy0(new Date(x))) / K.DIA); return d <= 0 ? t('hoy') : t('dc', { n: d }); };
function pintar() {
  document.documentElement.lang = db.idioma;
  if (cerrada) return candado();
  const r = K.resumen(db), S = K.saldos(db), toca = K.tocaHoy(db);
  const ult = {}; for (const m of db.movs) if (!m.anulado) ult[m.cid] = Math.max(ult[m.cid] || 0, m.t);
  // Sin clientes todavía: la pasta del cuaderno, una muestra que se escribe sola y un botón
  const nadie = !db.clientes.length;
  document.body.className = nadie ? 'nuevo' : '';
  $('#app').innerHTML = (nadie ? portada() : `<header><div class="cab"><span class="tienda">${e(db.tienda || '¡Apúntemelo!')}</span>
    <button class="ico" data-a="ocultar" aria-label="${et('ocultar')}" aria-pressed="${db.oculto}">${db.oculto ? IC.ojoN : IC.ojo}</button><button class="ico" data-a="ajustes" aria-label="${et('ajustes')}">${IC.aj}</button></div>
    <div class="lede">${et('leDeben')}</div><div class="total num" data-t="total">${Q(r.total)}</div>
    <button class="dia num" data-a="hoy">${et(r.n ? 'hoyL' : 'hoyN', { a: Q(r.fio), b: Q(r.cobro) })}${IC.va}</button></header>
    <main>${cobros(toca, S)}${aviso()}${cierre(r)}<div id="lista"></div><div class="rayas"></div></main>`)
    + barra(nadie ? 'phN' : 'ph');
  if (nadie) muestra();
  $('#f').onsubmit = ev => { ev.preventDefault(); enviar(); };
  $('#q').oninput = ev => { filtro = ev.target.value; topeLista = 60; lista(S, ult); $('.mic').innerHTML = caraMic(); $('.mic').setAttribute('aria-label', filtro.trim() ? t('apuntar') : t('hable')); };
  lista(S, ult);
}
const barra = ph => `<div class="barra"><form id="f"><input id="q" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="${et('ph')}" placeholder="${oyendo ? et('escucho') : et(ph)}" value="${e(filtro)}"><button type="button" class="mic ${oyendo ? 'on' : ''}" data-a="mic" aria-label="${et('hable')}">${caraMic()}</button></form></div>`;
const puntos = () => `<div class="puntos" role="status" aria-label="${pin.length}/4">${[0, 1, 2, 3].map(i => `<i class="${i < pin.length ? 'si' : ''}"></i>`).join('')}</div>`;
const pinpad = () => `<div class="tec">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '<'].map(k => k === '' ? '<span></span>' : `<button class="num" data-a="pin" data-i="${k}" aria-label="${k === '<' ? et('deshacer') : k}">${k === '<' ? IC.del.replace('<svg', '<svg width="26"') : k}</button>`).join('')}</div>`;
function candado() {
  document.body.className = 'candado';
  $('#app').innerHTML = `<header class="pasta"><div class="etiqueta"><div><b>${e(db.tienda || '¡Apúntemelo!')}</b><span>${et('clavePon')}</span></div></div></header><main>${puntos()}${pinpad()}<button class="liga" data-a="olvide">${et('olvide')}</button></main>` + barra('sinVer');
  $('#f').onsubmit = ev => { ev.preventDefault(); enviar(); };
  $('#q').oninput = ev => { filtro = ev.target.value; $('.mic').innerHTML = caraMic(); };
}
const caraMic = () => { const y = filtro.trim(); return (y ? IC.ok : IC.mic) + (db.clientes.length ? '' : `<span>${et(y ? 'apuntar' : oyendo ? 'escucho' : 'toque')}</span>`); };
const portada = () => `<header class="pasta"><div class="cab"><div class="leng">${idiomas()}</div><button class="ico" data-a="ajustes" aria-label="${et('ajustes')}">${IC.aj}</button></div>
    <div class="etiqueta"><div><b>¡Apúntemelo!</b><input id="pt" value="${e(db.tienda)}" maxlength="40" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="${et('tienda')}" placeholder="${et('suTienda')}"></div></div></header>
    <main><h1>${et('promesaA')}</h1><div class="dice" aria-hidden="true">${IC.mic}<span id="dice"></span></div>
    <ul class="prueba" aria-label="${et('ejemplo')}">${MUESTRA[db.idioma].filas.map(f => `<li class="fila"><span></span><span class="cu"><span class="nom">${e(f[0])}</span><span class="sub">${e(f[1])}</span></span><span class="mon num"><span>${e(f[2])}</span></span></li>`).join('')}</ul>
    <button class="liga pasa" data-a="pasar">${et('yaTengo')}</button><div class="rayas"></div></main>`;
// La muestra enseña la app en tres segundos: se dice, queda apuntado, y al pagar se tacha.
const MUESTRA = {
  es: { filas: [['Doña Marta', 'dos aguas', 'Q15'], ['Don Chepe', 'huevos', 'Q30']], voz: ['Doña Marta, dos aguas, quince', 'Don Chepe, huevos, treinta', 'Doña Marta pagó quince'] },
  en: { filas: [['Martha', 'two waters', 'Q15'], ['Joe', 'eggs', 'Q30']], voz: ['Martha, two waters, fifteen', 'Joe, eggs, thirty', 'Martha paid fifteen'] },
  ko: { filas: [['마르타', '물 두 개', 'Q15'], ['호세', '달걀', 'Q30']], voz: ['마르타 물 두 개 15케찰', '호세 달걀 30케찰', '마르타 15케찰 갚았어'] }
};
let vuelta = 0;
async function muestra() {
  const yo = ++vuelta, M = MUESTRA[db.idioma], F = [...document.querySelectorAll('.prueba li')], d = $('#dice'), espera = ms => new Promise(ok => setTimeout(ok, ms)), sigue = () => yo === vuelta && d.isConnected;
  const tacha = () => trazo(F[0].querySelector('.mon span'), { type: 'strike-through', strokeWidth: 2.5, iterations: 1 });
  if (quieto) { d.textContent = M.voz[2]; F.forEach(f => f.classList.add('ya')); return tacha(); }
  for (let n = 0; n < 3; n++) {
    F.forEach(f => { f.classList.remove('ya'); f.querySelectorAll('svg').forEach(x => x.remove()); });
    for (let i = 0; i < 3; i++) {
      for (let k = 1; k <= M.voz[i].length; k++) { d.textContent = M.voz[i].slice(0, k); await espera(26); if (!sigue()) return; }
      await espera(250); if (!sigue()) return;
      if (i < 2) F[i].classList.add('ya'); else tacha();
      await espera(i < 2 ? 1100 : 3200); if (!sigue()) return;
    }
  }
}
function cobros(toca, S) {
  if (toca.length) return `<section class="cobro"><h2>${et('cobrar')}</h2><ul>${toca.slice(0, 3).map(x => `<li class="fila"><span></span><button class="cu" data-a="cli" data-i="${e(x.c.id)}"><span class="nom">${e(x.c.nombre)}</span><span class="sub"><b class="num rojo">${Q(x.s)}</b> ${et(x.por, { n: x.dias })}</span></button><button class="wa" data-a="recordar" data-i="${e(x.c.id)}">${IC.wa}${et('escribir')}</button></li>`).join('')}</ul></section>`;
  const h = Date.now(), F = {};
  for (const c of db.clientes) if (S[c.id] > 0) { const f = c.promesa > h ? c.promesa : K.pagos(c.paga || 'quincena').sigue; if (f) { (F[f] ??= { n: 0, q: 0 }).n++; F[f].q += S[c.id]; } }
  const f = Object.keys(F).map(Number).sort((a, b) => a - b)[0];
  return f ? `<div class="nota">${et('proxima', { d: K.fechaCorta(f), n: F[f].n, q: Q(F[f].q) })}</div>` : '';
}
// Al final de la tarde invita a cerrar el día, una vez
function cierre(r) { return r.n && new Date().getHours() >= 17 && (db.cerrado || 0) < K.hoy0() ? `<button class="tira" data-a="cierre">${IC.ok}<span>${et('cierre')}</span></button>` : ''; }
function aviso() {
  const n = db.movs.filter(m => m.t > db.respaldo).length;
  if (N()?.Filesystem) return !db.nube && n >= 10 && Date.now() - (db.nubeNo || 0) > 30 * K.DIA ? `<button class="tira" data-a="verNube">${IC.nube}<span>${et('nubeT')}</span></button>` : '';
  if (n >= 10 && Date.now() - db.respaldo > 7 * K.DIA) return `<button class="tira" data-a="respaldo">${IC.nube}<span>${et(db.respaldo ? 'copiaVieja' : 'copiaNunca')}</span></button>`;
  return '';
}
function lista(S, ult) {
  const caja = $('#lista'); if (!caja) return; let L = [...db.clientes];
  if (filtro.trim()) {
    const pr = pregunta(filtro, db.clientes, db.idioma), r = pr?.nombre ? pr : entender(filtro, db.clientes, db.idioma), k = norm(filtro).split(' ')[0];
    const ids = new Set([r.cliente, ...r.opciones].filter(Boolean).map(c => c.id));
    L = L.filter(c => ids.has(c.id) || norm(c.nombre).split(' ').some(w => w.startsWith(k)) && (norm(filtro).split(' ').length === 1 || norm(c.nombre).includes(norm(filtro).split(' ').slice(0, 2).join(' '))));
  }
  L.sort((a, b) => (b.id === saldado?.id) - (a.id === saldado?.id) || (S[b.id] > 0) - (S[a.id] > 0) || (ult[b.id] || 0) - (ult[a.id] || 0));
  caja.innerHTML = `<h2>${et('clientes')}</h2>` + (L.length ? `<ul>${L.slice(0, topeLista).map((c, i, X) => { const s = S[c.id] || 0, f = c => ult[c.id] ? cuandoC(ult[c.id]) : ''; return `<li><button class="fila" data-a="cli" data-i="${e(c.id)}"><span class="fe">${i && f(X[i - 1]) === f(c) ? '' : e(f(c))}</span><span class="cu nom">${e(c.nombre)}</span><span class="mon num ${s > 0 ? '' : 'verde'}">${c.id === saldado?.id ? `<span class="tach">${Q(saldado.q)}</span>` : s === 0 ? et('alDia') : s > 0 ? Q(s) : `${Q(-s)} ${et('aFavor')}`}</span></button></li>`; }).join('')}</ul>${L.length > topeLista ? `<button class="bt mas" data-a="mas">${et('ver')}</button>` : ''}` : `<p class="nota">${et('nada')}</p>`);
}

const idiomas = () => Object.entries(IDIOMAS).map(([k, v]) => `<button type="button" class="${k === db.idioma ? 'si' : ''}" data-a="idioma" data-i="${k}">${v}</button>`).join('');

// ---------- apuntar ----------
function enviar() { const q = filtro.trim(); if (!q) return; $('#q').blur(); if (responder([q])) return; confirmar({ ...entender(q, db.clientes, db.idioma), texto: q }); }
// Preguntas: "¿cuánto debe Marta?" abre su cuenta; "¿cuánto me deben?" abre el reporte
function responder(V) {
  let r = null; for (const v of V) if ((r = pregunta(v, db.clientes, db.idioma))) break; if (!r) return false; filtro = '';
  conClave(() => { pintar(); if (r.total) A.mes(); else if (r.cliente || r.opciones.length) confirmar(r); else decir(et('nada')); }); return true;
}
async function hablar() {
  if (filtro.trim()) return enviar();
  if (oyendo) return;
  const n = N()?.SpeechRecognition;
  const fin = v => { oyendo = false; pintar(); if (v?.length) responder(v) || confirmar(mejor(v, db.clientes, db.idioma)); else decir(t('noOi')); };
  try {
    if (n) {
      if (!(await n.available()).available) throw 0;
      let p = await n.checkPermissions(); if (p.speechRecognition !== 'granted') p = await n.requestPermissions(); if (p.speechRecognition !== 'granted') throw 0;
      const r = await n.start({ language: VOZ[db.idioma], maxResults: 4, popup: true, partialResults: false, prompt: t(!cerrada && db.movs.length > 4 && db.movs.length % 3 === 0 ? 'ejemplo2' : 'ejemplo') }).catch(() => ({ matches: [] }));
      return fin(r.matches);
    }
    const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) throw 0;
    const r = new R(); r.lang = VOZ[db.idioma]; r.maxAlternatives = 4; let ya = false;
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
  if (cerrada && r.cliente && (r.todo || !r.centavos && !r.concepto)) return conClave(() => confirmar(r));
  if (r.todo && r.cliente) r.centavos = Math.max(0, K.saldo(db, r.cliente.id));
  if (r.cliente && !r.centavos && !r.concepto) return abrir({ v: 'cli', i: r.cliente.id, cif: '', que: '', tipo: r.tipo });
  abrir({ v: 'conf', r, cif: r.centavos ? String(r.centavos / 100) : '', editar: !r.centavos || r.duda, duda: r.duda });
}
function crear(nombre, x = {}) { const c = { id: K.id(), nombre: nombre.trim().slice(0, 60), tel: '', paga: 'quincena', ...x }; db.clientes.push(c); return c; }
function apuntar(c, tipo, centavos, nota, nuevoCli) {
  const m = { id: K.id(), cid: c.id, tipo, c: centavos, nota: (nota || '').slice(0, 80), t: Date.now() };
  const tras = tipo === 'pago' && c.aviso && Date.now() - c.aviso < 10 * K.DIA; if (tras) m.tras = true;
  db.movs.push(m);
  const antes = { promesa: c.promesa, avisos: c.avisos };
  if (tipo === 'pago') { c.avisos = 0; delete c.promesa; }
  const s = K.saldo(db, c.id); if (tipo === 'pago' && s === 0) saldado = { id: c.id, q: centavos };
  guardar(); filtro = ''; navigator.vibrate?.(s === 0 ? [30, 60, 30] : 30); cerrarTodo(); pintar(); saldado = null;
  const tachado = $('.tach'); if (tachado) trazo(tachado, { type: 'strike-through', strokeWidth: 2.5, iterations: 1 });
  decir(`<b>${e(c.nombre)}</b><br>${tipo === 'fio' ? et('fio') : et('pagoB')} ${K.dinero(centavos)}${cerrada ? '' : `. ${s > 0 ? et('quedan', { q: K.dinero(s) }) : et('enCero')}`}${tras ? `<br><b class="tras">${et('tras')}</b>` : ''}`, [
    [t('deshacer'), () => { db.movs = db.movs.filter(x => x !== m); Object.assign(c, antes); if (nuevoCli && !db.movs.some(x => x.cid === c.id)) db.clientes = db.clientes.filter(x => x !== c); guardar(); pintar(); decir(et('deshecho')); }],
    ...(tipo === 'pago' && !cerrada ? [[t('recibo'), () => abrir({ v: 'msj', i: c.id, cual: 'recibo' })]] : [])], 7000);
}
// Lapicero rojo (rough-notation, MIT)
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
function trazo(el, x) { annotate(el, { color: '#B3271E', animate: !quieto, animationDuration: 450, padding: 2, ...x }).show(); }
let reloj;
function decir(html, bot = [], ms = 4000) {
  clearTimeout(reloj); const a = $('#aviso'); a.innerHTML = `<div><span>${html}</span>${bot.map((b, i) => `<button data-n="${i}">${e(b[0])}</button>`).join('')}</div>`;
  a.querySelectorAll('button').forEach((b, i) => b.onclick = () => { a.innerHTML = ''; bot[i][1](); }); reloj = setTimeout(() => a.innerHTML = '', ms);
}

// ---------- pliegos ----------
function abrir(p) { const ya = !!P; P = p; if (!ya) history.pushState({ p: 1 }, ''); $('#aviso').innerHTML = ''; pliego(); }
function cerrarTodo() { if (!P) return; P = null; $('#capa').innerHTML = ''; $('#app').inert = false; if (history.state?.p) history.back(); }
addEventListener('popstate', () => { if (P) { P = null; $('#capa').innerHTML = ''; $('#app').inert = false; pintar(); } });
const cent = s => Math.round(parseFloat(s || '0') * 100) || 0;
const teclado = () => `<div class="tec">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '<'].map(k => `<button class="num" data-a="tec" data-i="${k}" aria-label="${k === '<' ? et('deshacer') : k}">${k === '<' ? IC.del.replace('<svg', '<svg width="26"') : k}</button>`).join('')}</div>`;
const cifra = () => `<div class="cif num ${P.cif ? '' : 'vac'}" id="cif">${P.cif ? 'Q' + e(P.cif) : et('falta')}</div>`;
const cab = (a, b = '') => `<div class="ph"><div><h2>${a}</h2>${b}</div><button class="ico" data-a="cerrar" aria-label="${et('cerrar')}">${IC.x}</button></div>`;
function pliego() { $('#app').inert = !!P; if (P) $('#capa').innerHTML = `<div class="velo"><div class="pliego" role="dialog" aria-modal="true">${V[P.v]()}</div></div>`; }
// Lo que esta persona suele llevar y después lo que más se fía en la tienda
function conceptos(cid) { const F = {}; for (const m of db.movs.slice(-400)) if (m.tipo === 'fio' && m.nota && !m.inicial && !m.anulado) F[m.nota] = (F[m.nota] || 0) + (m.cid === cid ? 20 : 1); return Object.keys(F).sort((a, b) => F[b] - F[a]).slice(0, 6); }
// Lo que un cuaderno de papel no dice: desde cuándo debe y en cuántos días suele pagar
const tarda = (c, antes = '. ') => { const n = K.sueleTardar(db, c.id); return n === null ? '' : antes + et(n ? n === 1 ? 'tarda1' : 'tarda' : 'tarda0', { n }); };
const desde = c => { const n = Math.round((K.hoy0() - K.hoy0(new Date(K.debeDesde(db, c.id)))) / K.DIA); return n > 1 ? et('viejo', { n }) : ''; };
const hora = x => { const d = new Date(x); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
function barras(W, i = W.length - 1) {
  const max = Math.max(...W.map(w => w.q), 1);
  return `<h2 class="titulo">${et('semT')}</h2><div class="lee"><b class="num">${Q(W[i].q)}</b> <span class="sub">${i === W.length - 1 ? et('hoy') : K.fechaCorta(W[i].t)}</span></div><div class="barras">${W.map((w, k) => `<button data-a="semana" data-i="${k}" class="${k === i ? 'si' : ''}" aria-label="${k === W.length - 1 ? et('hoy') : K.fechaCorta(w.t)}: ${Q(w.q)}"><i style="height:${db.oculto ? 50 : Math.max(2, Math.round(w.q / max * 100))}%"></i></button>`).join('')}</div><div class="eje"><span>${K.fechaCorta(W[0].t)}</span><span>${et('hoy')}</span></div>`;
}
const V = {
  hoy() {
    const r = K.resumen(db), M = K.deHoy(db);
    return cab(et('hoyT')) + `<ul class="cuenta">${[[t('fiado'), Q(r.fio), 'rojo'], [t('cobrado'), Q(r.cobro), 'verde']].map(([a, b, c]) => `<li><span>${e(a)}</span><span class="mon num ${c}">${b}</span></li>`).join('')}</ul>`
      + (M.length ? `<ul class="libro">${M.map(m => `<li><button class="fila" data-a="anular" data-i="${e(m.id)}"><span class="fe">${hora(m.t)}</span><span class="cu"><span class="nom">${e(cl(m.cid)?.nombre)}</span><span class="sub">${e(m.nota || (m.tipo === 'fio' ? t('fio') : t('pagoB')))}</span></span><span class="mon num ${m.tipo === 'fio' ? '' : 'verde'}">${m.tipo === 'fio' ? '' : '-'}${Q(m.c)}</span></button></li>`).join('')}</ul>` : `<p>${et('hoyV')}</p>`)
      + `<button class="bt" style="margin-top:16px" data-a="mes">${et('mesT')}${AD.hay() ? `<span class="sub">${et('mesS')}</span>` : ''}</button>`;
  },
  clave() { return cab(et(P.uno ? 'claveR' : 'claveN')) + puntos() + pinpad() + `<p class="chico">${et('claveS')}</p>`; },
  olvide() { return cab(et('olvide')) + `<p>${et('olvideS')}</p><div class="dos"><button class="bt" data-a="cerrar">${et('cancelar')}</button><button class="bt v" data-a="olvideSi">${et('olvideB')}</button></div>`; },
  cual() { const r = P.r; return cab(et('cual', { n: r.nombre || '' }), `<span class="gr num ${r.tipo === 'fio' ? 'rojo' : 'verde'}">${r.centavos ? `${r.tipo === 'fio' ? et('fio') : et('pagoB')} ${K.dinero(r.centavos)}` : ''}</span><span class="sub">${e(r.concepto)}</span>`) + `<ul class="libro">${r.opciones.map(c => `<li><button class="fila" data-a="elige" data-i="${e(c.id)}"><span></span><span class="cu nom">${e(c.nombre)}</span><span class="mon num">${Q(K.saldo(db, c.id))}</span></button></li>`).join('')}</ul><button class="bt" style="margin-top:12px" data-a="otro">${et('otro')}</button>`; },
  conf() {
    const r = P.r, c = r.cliente, s = c ? K.saldo(db, c.id) : 0, m = cent(P.cif), d = r.tipo === 'fio' ? s + m : s - m;
    return cab(c ? e(c.nombre) : r.nombre ? e(r.nombre) : et('faltaN'), `<span class="sub">${c ? cerrada ? '' : et('yaDebia', { q: Q(s) }) + tarda(c) : et('nuevoC')}</span>`)
      + (P.editar && !c ? `<label class="campo">${et('nombre')}<input id="cn" value="${e(r.nombre)}" autocomplete="off" autocapitalize="words"></label>` : '')
      + (P.duda ? `<div class="aviso">${et('revisaM')}</div>` : '') + (P.editar ? cifra() + teclado() + `<label class="campo">${et('que')}<input id="cq" value="${e(r.concepto)}" autocomplete="off"></label>` : `<div class="gr num ${r.tipo === 'fio' ? 'rojo' : 'verde'}">${r.tipo === 'fio' ? et('fio') : et('pagoB')} ${K.dinero(m)}</div>${r.concepto ? `<div style="font-size:19px">${e(r.concepto)}</div>` : ''}`)
      + `<div class="sub" id="qd">${m && !cerrada ? (d > 0 ? et('quedan', { q: Q(d) }) : et('enCero')) : ''}</div>${cerrada ? '' : tope(c, r.tipo, m)}`
      + (P.editar ? `<div class="fich"><button data-a="tipo" data-i="fio" class="${r.tipo === 'fio' ? 'si' : ''}">${et('fio')}</button><button data-a="tipo" data-i="pago" class="${r.tipo === 'pago' ? 'si' : ''}">${et('pagoB')}</button></div>` : '')
      + `<div class="dos">${P.editar ? `<button class="bt" data-a="cerrar">${et('cancelar')}</button>` : `<button class="bt" data-a="editar">${et('cambiar')}</button>`}<button class="bt v" data-a="apuntar">${et('apuntar')}</button></div>`;
  },
  cli() {
    const c = cl(P.i), s = K.saldo(db, c.id), M = K.movsDe(db, c.id).reverse(), rec = conceptos(c.id);
    return cab(e(c.nombre), `<span class="gr num ${s > 0 ? 'rojo' : 'verde'}">${s > 0 ? Q(s) : s < 0 ? `${Q(-s)} ${et('aFavor')}` : et('alDia')}</span><span class="sub">${[s > 0 ? desde(c) : '', tarda(c, '')].filter(Boolean).join('. ')}</span>`)
      + cifra() + teclado() + (rec.length ? `<div class="fich fila1">${rec.map(x => `<button data-a="que" data-i="${e(x)}" class="${P.que === x ? 'si' : ''}">${e(x)}</button>`).join('')}</div>` : '')
      + `<div class="dos fijo"><button class="bt r" data-a="mov" data-i="fio">${et('fio')}</button><button class="bt v" data-a="mov" data-i="pago">${P.cif || s <= 0 ? et('pagoB') : et('todo')}</button></div>`
      + `<div class="enl">${s > 0 ? `<button data-a="recordar" data-i="${e(c.id)}">${et('recordar')}</button>` : ''}<button data-a="datos">${et('datos')}</button></div>`
      + (M.length ? `<h2 class="titulo">${et('historial')}</h2><ul class="libro">${M.slice(0, 60).map((m, i) => `<li><button class="fila" data-a="anular" data-i="${e(m.id)}"><span class="fe">${i && K.fechaCorta(M[i - 1].t) === K.fechaCorta(m.t) ? '' : K.fechaCorta(m.t)}</span><span class="cu nom">${e(m.inicial ? t('saldoC') : m.nota || (m.tipo === 'fio' ? t('fio') : t('pagoB')))}</span><span class="mon num ${m.tipo === 'fio' ? '' : 'verde'}">${m.tipo === 'fio' ? '' : '-'}${Q(m.c)}</span></button></li>`).join('')}</ul>` : '');
  },
  anular() { const m = db.movs.find(x => x.id === P.m); return cab(et('anular') + '?', `<span class="gr num">${K.dinero(m.c)}</span><span class="sub">${e(m.nota)} ${K.fechaCorta(m.t)}</span>`) + `<div class="dos"><button class="bt" data-a="cli" data-i="${e(m.cid)}">${et('cancelar')}</button><button class="bt r" data-a="anularSi">${et('anular')}</button></div>`; },
  datos() {
    const c = cl(P.i), pr = c.promesa ? new Date(c.promesa - new Date(c.promesa).getTimezoneOffset() * 6e4).toISOString().slice(0, 10) : '';
    return cab(et('datos')) + `<form id="fd"><label class="campo">${et('nombre')}<input id="dn" value="${e(c.nombre)}" required autocomplete="off"></label><label class="campo">${et('tel')}<input id="dt" type="tel" inputmode="tel" value="${e(c.tel)}" placeholder="5555 1234" autocomplete="off"></label>
    <div class="campo">${et('cuandoPaga')}</div><div class="fich">${['quincena', 'mes', 'semana', 'nose'].map(k => `<button type="button" data-a="paga" data-i="${k}" class="${(P.paga || c.paga) === k ? 'si' : ''}">${et(k)}</button>`).join('')}</div>
    <details ${c.promesa || c.limite ? 'open' : ''}><summary>${et('mas')}</summary><label class="campo">${et('prometio')}<input id="dp" type="date" value="${pr}"></label><label class="campo">${et('limiteL')}<input id="dl" inputmode="decimal" value="${c.limite ? c.limite / 100 : ''}" placeholder="Q200"></label></details>
    <button class="bt v" style="margin-top:16px">${et('guardar')}</button></form><div class="dos"><button class="bt" data-a="cuenta">${et('cuenta')}</button><button class="bt t" data-a="borrar">${et('borrar')}</button></div>`;
  },
  borrar() { const c = cl(P.i); return cab(et('borrarS', { n: c.nombre }), `<span class="gr num rojo">${K.dinero(K.saldo(db, c.id))}</span>`) + `<div class="dos"><button class="bt" data-a="cli" data-i="${e(c.id)}">${et('cancelar')}</button><button class="bt r" data-a="borrarSi">${et('borrar')}</button></div>`; },
  msj() {
    const c = cl(P.i); P.txt ??= K.mensaje(db, c, P.cual); const tono = P.cual ?? Math.min(c.avisos || 0, 2);
    return cab(e(c.nombre)) + (typeof tono === 'number' ? `<div class="fich">${[0, 1, 2].map(n => `<button data-a="tono" data-i="${n}" class="${n === tono ? 'si' : ''}">${et('tono' + n)}</button>`).join('')}</div>` : '')
      + `<textarea class="msj" id="mt" lang="es" aria-label="WhatsApp">${e(P.txt)}</textarea>` + (K.telefono(c.tel) ? '' : `<label class="campo">${et('faltaTel')}<input id="mn" type="tel" inputmode="tel" placeholder="${et('eligeW')}" autocomplete="off"></label>`)
      + (db.tienda ? '' : `<label class="campo">${et('faltaTienda')}<input id="mti" autocomplete="off" maxlength="40" placeholder="Tienda Rosita"></label>`) + `<button class="bt v" style="margin-top:12px" data-a="mandar">${IC.wa}${et('abrirW')}</button><p class="chico">${et('nota')}</p>`;
  },
  pasar() {
    return cab(et('pasar')) + (P.foto ? `<img class="foto" src="${e(P.foto)}" alt="">` : `<p class="chico" style="margin:0">${et('pasarS')}</p>`)
      + (P.leyendo ? `<p><b>${et('leyendo')}</b></p>` : '') + (P.malo ? `<div class="aviso">${et('sinLeer')}</div>` : P.foto && !P.leyendo ? `<b>${et('revise')}</b>` : '')
      + `<div id="ls">${P.L.map((l, i) => linea(l, i)).join('')}</div><button class="bt" style="margin-top:12px" data-a="fotoCuad">${IC.foto}${et('foto')}</button><button class="bt v" style="margin-top:10px" data-a="agregar">${et('agregar', { n: P.L.filter(vale).length })}</button>`;
  },
  ajustes() {
    return cab(et('ajustes')) + `<div class="campo">${et('idioma')}</div><div class="fich">${idiomas()}</div><label class="campo">${et('tienda')}<input id="at" value="${e(db.tienda)}" maxlength="40" autocomplete="off"></label>
    <label class="inter"><span>${et('avisosL')}</span><input type="checkbox" id="av" ${db.avisos ? 'checked' : ''}></label>
    <label class="inter"><span>${et('clave')}<span class="sub">${et('claveS')}</span></span><input type="checkbox" id="cv" ${llave ? 'checked' : ''}></label>
    ${N()?.Filesystem ? `<label class="inter"><span>${et('nubeT')}<span class="sub">${et('nubeC')}</span></span><input type="checkbox" id="nu" ${db.nube ? 'checked' : ''}></label>` : ''}
    <div class="ops"><button data-a="pasar">${et('pasar')}</button><button data-a="mes">${et('mesT')}${AD.hay() ? `<span class="sub">${et('mesS')}</span>` : ''}</button><button data-a="respaldo">${et('respaldo')}<span class="sub">${et('respaldoS')}</span></button><button data-a="restaurar">${et('restaurar')}</button></div><p class="chico">${et(db.nube ? 'privadoN' : 'privado')} <button class="liga" data-a="privacidad">${et('privacidad')}</button> <button class="liga" data-a="licencias">${et('licencias')}</button></p>`;
  },
  cierre() {
    const r = K.resumen(db), m = K.tocaHoy(db, Date.now() + K.DIA).length;
    const ra = (Math.round((K.hoy0() - K.hoy0(new Date(db.cerrado || 0))) / K.DIA) <= 2 ? db.racha || 0 : 0) + ((db.cerrado || 0) < K.hoy0() ? 1 : 0);
    return cab(et('hoyT')) + `<p class="frase">${db.oculto && K.frase(db)[0] === 'frBaja' ? et('frTodo') : et(...K.frase(db))}</p><p class="racha">${ra > 1 ? et('racha', { n: ra }) : et('racha1')}</p><ul class="cuenta">${[[t('fiado'), Q(r.fio), 'rojo'], [t('cobrado'), Q(r.cobro), 'verde'], ...(K.trasMensaje(db) ? [[t('trasMes'), Q(K.trasMensaje(db)), 'verde']] : []), [t('leDeben'), Q(r.total), '']].map(([a, b, c]) => `<li><span>${e(a)}</span><span class="mon num ${c}"><span>${b}</span></span></li>`).join('')}</ul>${m ? `<p class="chico">${et('manana', { n: m })}</p>` : ''}
    <button class="bt v" style="margin-top:12px" data-a="cierreSi">${et('listo')}</button>`;
  },
  mes() {
    const m = K.mes(db), W = K.semanas(db);
    return cab(et('mesT')) + (W.length > 1 ? barras(W, P.sem) : '') + `<ul class="cuenta">${[[t('fiado'), Q(m.fio), 'rojo'], [t('cobrado'), Q(m.cobro), 'verde'], [t('cobroP'), m.fio ? Math.round(m.cobro / m.fio * 100) + '%' : '0%', ''], ...(m.viejas ? [[`${t('viejas')}: ${m.viejas}`, Q(m.viejasQ), 'rojo']] : []), ...m.deben.map(x => [x.c.nombre, Q(x.s), ''])].map(([a, b, c]) => `<li><span>${e(a)}</span><span class="mon num ${c}">${b}</span></li>`).join('')}</ul><button class="bt" style="margin-top:12px" data-a="cerrar">${et('listo')}</button>`;
  },
  nube() { return cab(et('nubeT')) + `<p>${et('nubeS')}</p><p class="chico">${et('nubeN')}</p><div class="dos"><button class="bt" data-a="nubeNo">${et('ahoraNo')}</button><button class="bt v" data-a="nubeSi">${et('activar')}</button></div>`; },
  privacidad() { return cab(et('privacidad')) + `<div class="priv">${P.html || ''}</div>`; },
  licencias() { return cab(et('licencias')) + `<pre class="lic">${e(P.txt || '')}</pre>`; },
  restaurar() { return cab(et('restaurar')) + `<p>${et('restaurarS')}</p><p><b>${P.d.clientes.length} ${et('clientes')}, ${K.dinero(K.resumen(P.d).total)}</b></p><div class="dos"><button class="bt" data-a="cerrar">${et('cancelar')}</button><button class="bt r" data-a="restaurarSi">${et('restaurar')}</button></div>`; }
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
  hoy: () => abrir({ v: 'hoy' }), semana(i) { P.sem = +i; const y = $('.pliego').scrollTop; pliego(); $('.pliego').style.animation = 'none'; $('.pliego').scrollTop = y; },
  olvide: () => abrir({ v: 'olvide' }), olvideSi() { LL.olvidar(llave); guardarLlave(); cerrarTodo(); pintar(); decir(et('olvideOk')); },
  async pin(k) {
    if (pin.length > 3) return; pin = k === '<' ? pin.slice(0, -1) : pin + k; const caja = $(P ? '.pliego .puntos' : '.puntos'); if (caja) caja.outerHTML = puntos(); if (pin.length < 4) return;
    const x = pin; await new Promise(ok => setTimeout(ok, 90)); pin = '';
    if (P?.v === 'clave') { if (!P.uno) { P.uno = x; return pliego(); } if (P.uno !== x) { P.uno = ''; pliego(); return decir(et('claveNo')); } llave = await LL.nueva(x); guardarLlave(); cerrarTodo(); pintar(); return decir(et('claveOk')); }
    const r = await LL.probar(llave, x); guardarLlave(); if (!r.bien) { pintar(); navigator.vibrate?.(60); return decir(r.espera ? et('claveEsp', { n: r.espera }) : et('claveMal')); }
    cerrada = false; const f = despues; despues = null; $('#aviso').innerHTML = ''; pintar(); if (r.cancelada) decir(et('olvideNo'), [], 9000); f?.();
  },
  ajustes: () => abrir({ v: 'ajustes' }), pasar: () => abrir({ v: 'pasar', L: [{ n: '', q: '' }] }), respaldo, fotoCuad,
  idioma(i) { db.idioma = i; guardar(); pintar(); if (P) pliego(); },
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
  mandar() { const c = cl(P.i), P0 = P.cual; const nt = $('#mn')?.value.trim(); if (nt) { if (!K.telefono(nt)) return $('#mn').focus(); c.tel = nt; } if ($('#mti')?.value.trim()) db.tienda = $('#mti').value.trim(); const txt = $('#mt').value; if (P.cual === undefined || typeof P.cual === 'number') { c.aviso = Date.now(); c.avisos = (c.avisos || 0) + 1; if (c.promesa && c.promesa <= Date.now()) delete c.promesa; } guardar(); const u = K.enlace(c.tel, txt); cerrarTodo(); pintar(); window.open(u, '_blank'); if (typeof P0 !== 'string') { const s = K.tocaHoy(db)[0]; if (s) decir('', [[t('seguir', { n: s.c.nombre }), () => abrir({ v: 'msj', i: s.c.id })]], 60000); else decir(et('yaTodos')); } },
  cierre() { AD.preparar(db); abrir({ v: 'cierre' }); setTimeout(() => { const x = $('.cuenta li:last-child .mon span'); if (!x) return; trazo(x, { type: 'underline', padding: 2, strokeWidth: 1.8, iterations: 1 }); trazo(x, { type: 'underline', padding: 6, strokeWidth: 1.8, iterations: 1, animationDuration: 700 }); }, 220); },
  // Pausa natural: el día ya se cerró y no hay nada a medias. Solo aquí puede salir un anuncio de pantalla completa.
  async cierreSi() { const primera = db.avisos === undefined; K.cerrar(db); guardar(); cerrarTodo(); pintar(); if (primera) await pedirAvisos(true); if (await AD.pausa(db)) guardar(); },
  // Anuncio con premio: la persona lo pide. Si no hay anuncio, el reporte se abre igual.
  async mes() { await AD.premio(); abrir({ v: 'mes' }); },
  quitaL(i) { P.L.splice(+i, 1); if (!P.L.length) P.L.push({ n: '', q: '' }); pliego(); },
  agregar() { const L = P.L.filter(vale); if (!L.length) return; for (const l of L) { const c = exacto(l.n) || crear(l.n); db.movs.push({ id: K.id(), cid: c.id, tipo: 'fio', c: cent(l.q), nota: 'Saldo del cuaderno', inicial: true, t: Date.now() }); } guardar(); cerrarTodo(); pintar(); },
  verNube: () => abrir({ v: 'nube' }), async nubeSi() { await nube(true); cerrarTodo(); pintar(); decir(et('nubeOk')); }, nubeNo() { db.nubeNo = Date.now(); guardar(); cerrarTodo(); pintar(); },
  // El mismo texto que se publica en la web, en el idioma de la persona
  async privacidad() { const d = await fetch('privacidad.html').then(r => r.text()).then(x => new DOMParser().parseFromString(x, 'text/html').getElementById(db.idioma)).catch(() => null); d?.querySelector('h1')?.remove(); abrir({ v: 'privacidad', html: d?.innerHTML }); },
  async licencias() { abrir({ v: 'licencias', txt: await fetch('licencias.txt').then(r => r.text()).catch(() => '') }); },
  async restaurar() { const f = await archivo('.json,application/json'); if (!f) return; try { abrir({ v: 'restaurar', d: K.leerRespaldo(await f.text()) }); } catch { decir(et('malCopia')); } },
  restaurarSi() { db = { ...P.d, respaldo: Date.now() }; guardar(); cerrarTodo(); pintar(); decir(et('recuperado')); }
};
const sacudir = () => { $('#cif')?.animate?.([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 180); };
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b) { ev.preventDefault(); A[b.dataset.a](b.dataset.i); } else if (ev.target.classList.contains('velo')) A.cerrar(); });
document.addEventListener('submit', ev => { if (ev.target.id !== 'fd') return; ev.preventDefault(); const c = cl(P.i); const n = $('#dn').value.trim(); if (n) c.nombre = n; c.tel = $('#dt').value.trim(); if (P.paga) c.paga = P.paga; const d = $('#dp').value; if (d) { const [y, m, x] = d.split('-').map(Number); c.promesa = new Date(y, m - 1, x).getTime(); } else delete c.promesa; const l = cent($('#dl').value.replace(/[^\d.]/g, '')); if (l) c.limite = l; else delete c.limite; guardar(); pintar(); abrir({ v: 'cli', i: c.id, cif: '', que: '' }); });
// El nombre escrito en la etiqueta de la pasta queda guardado sin más pasos
document.addEventListener('keydown', ev => { if (ev.target.id === 'pt' && ev.key === 'Enter') ev.target.blur(); });
document.addEventListener('input', ev => { const l = ev.target.dataset?.l; if (l !== undefined) { P.L[l][ev.target.dataset.c] = ev.target.value.replace(ev.target.dataset.c === 'q' ? /[^\d.]/g : /$^/, ''); ev.target.classList.remove('mal'); if (+l === P.L.length - 1) { P.L.push({ n: '', q: '' }); $('#ls').insertAdjacentHTML('beforeend', linea(P.L.at(-1), P.L.length - 1)); } $('[data-a=agregar]').textContent = t('agregar', { n: P.L.filter(vale).length }); } if (ev.target.id === 'cv') { if (ev.target.checked) { ev.target.checked = false; pin = ''; abrir({ v: 'clave', uno: '' }); } else { llave = null; guardarLlave(); } } if (ev.target.id === 'nu') nube(ev.target.checked); if (ev.target.id === 'av') pedirAvisos(ev.target.checked).then(() => { if ($('#av')) $('#av').checked = db.avisos; }); if (ev.target.id === 'mti') { const v = ev.target.value.trim(); const mt = $('#mt'); const viejo = P.firma || 'la tienda'; P.firma = v || 'la tienda'; mt.value = mt.value.replace(`Le saludamos de ${viejo}.`, `Le saludamos de ${P.firma}.`); P.txt = mt.value; } if (ev.target.id === 'pt') { db.tienda = ev.target.value.trim(); guardar(); } if (ev.target.id === 'mt') P.txt = ev.target.value; if (ev.target.id === 'at') { db.tienda = ev.target.value.trim(); guardar(); } });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) salio = Date.now(); else if (llave && !cerrada && salio && Date.now() - salio > LL.FUERA) { if (P) cerrarTodo(); cerrada = true; pin = ''; $('#aviso').innerHTML = ''; return pintar(); }
  if (!document.hidden && db && !P && !oyendo && !['q', 'pt'].includes(document.activeElement?.id)) pintar(); });

await cargar(); db.desde ??= Date.now(); pintar(); if (volvio) decir(et('recuperado')); if (quitada) decir(et('claveFuera')); programar(); AD.iniciar(db);
N()?.App?.addListener('backButton', () => { if (P) history.back(); else if (filtro) { filtro = ''; pintar(); } else N().App.exitApp(); });
if (!N() && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
