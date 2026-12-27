import { annotate } from './trazo.js';
import { entender, norm, filas, renglon, pregunta, PRODUCTO } from './parse.js';
import { corrige, dictado, raiz } from './vale.js';
import { oirTodo, NOMBRES } from './mostrador.js';
import { dibujar, operacion, cosa, sinNum, may } from './papel.js';
import { MEDIOS, GIROS, alEs, surtido, linea as renglonE, llaveDe, nombreE, uno, solo, varios, enPlural } from './estante.js';
import { oirVoz, precioRaro, porDiminutivo } from './oreja.js';
import * as LL from './llave.js';
import * as K from './core.js';
import * as AD from './anuncios.js';
import { t as tr, IDIOMAS } from './i18n.js';

// En el teléfono, conecta con las piezas nativas (voz, cámara, guardado, anuncios)
if (window.Capacitor?.isNativePlatform?.() && window.capacitorExports) for (const n of ['Preferences', 'App', 'SpeechRecognition', 'Camera', 'TextRecognition', 'Filesystem', 'Share', 'LocalNotifications', 'AdMob']) window.capacitorExports.registerPlugin(n);
const N = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
const VOZ = { es: 'es-GT', en: 'en-US', ko: 'ko-KR' };
const CLAVE = 'apuntemelo', ANTES = 'apuntemelo-antes', ROTO = 'apuntemelo-roto';
let volvio = false, quitada = false, saldado = null, rescate = null, sinGuardar = false, cola2 = [];
let db, filtro = '', P = null, oyendo = false, topeLista = 60;
const $ = s => document.querySelector(s);
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const t = (k, v) => tr(db.idioma, k, v), et = (k, v) => e(t(k, v));
// Clave: con la app cerrada se puede apuntar, pero no se ve ninguna cuenta
let llave = null, cerrada = false, pin = '', despues = null, pidio = 0, salio = 0;
const CL = 'apuntemelo-clave';
function guardarLlave() { const s = JSON.stringify(llave), n = N(); if (n?.Preferences) n.Preferences.set({ key: CL, value: s }).catch(() => { }); else try { localStorage.setItem(CL, s); } catch { } }
const conClave = f => { if (!cerrada) return f(); despues = f; pidio = Date.now(); cerrarTodo(); pintar(); decir(et('pideV')); };
const Q = c => db.oculto || cerrada ? 'Q•••' : K.dinero(c);
const cl = i => db.clientes.find(c => c.id === i);

// ---------- guardar ----------
let cola = Promise.resolve(), ultimoS = null;
// Si el teléfono no deja guardar (sin espacio, por ejemplo) se avisa: nadie debe creer que quedó apuntado.
const noGuardo = mal => { if (mal === sinGuardar) return; sinGuardar = mal; if (!P) pintar(); if (mal) decir(et('noGuarda'), [], 12000); };
function guardar() {
  franja = null;
  programar();
  const s = JSON.stringify(db), n = N();
  if (n?.Preferences) cola = cola.then(() => n.Preferences.set({ key: CLAVE, value: s })).then(() => noGuardo(false), () => noGuardo(true));
  else try { localStorage.setItem(CLAVE, s); ultimoS = s; noGuardo(false); } catch { noGuardo(true); }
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
  const n = N(), lee = async k => { try { return n?.Preferences ? (await n.Preferences.get({ key: k })).value : localStorage.getItem(k); } catch { return null; } }, pon = async (k, v) => { try { n?.Preferences ? await n.Preferences.set({ key: k, value: v }) : localStorage.setItem(k, v); } catch { } };
  const copia = async () => { try { const d = (await n.Filesystem.readFile(COPIA)).data; K.leerRespaldo(d); return d; } catch { return null; } };
  const s = await lee(CLAVE); ultimoS = s;
  if (s) {
    const r = K.rescatar([s, await lee(ANTES), n?.Filesystem ? await copia() : null]);
    db = r?.db || K.nuevo(); if (!r) { const l = /"idioma":"(es|en|ko)"/.exec(s)?.[1] || (navigator.language || 'es').slice(0, 2); if (IDIOMAS[l]) db.idioma = l; }
    // Lo dañado no se bota: queda aparte por si se puede arreglar a mano
    if (!r || r.cual || r.perdidos) { await pon(ROTO, s); rescate = r ? r.cual ? 'rescateC' : 'rescateP' : 'rescateN'; guardar(); }
    else if (db.movs.length) pon(ANTES, s); // la última versión que abrió bien
  } else {
    const c = n?.Filesystem ? await copia() : null; // teléfono nuevo: Android ya trajo la copia al instalar
    db = c ? K.leerRespaldo(c) : K.nuevo(); if (c) { volvio = true; guardar(); } else { const l = (navigator.language || 'es').slice(0, 2); if (IDIOMAS[l]) db.idioma = l; }
  }
  try { llave = JSON.parse(await lee(CL)); } catch { }
  if (LL.vencida(llave)) { llave = null; guardarLlave(); quitada = true; } cerrada = !!llave;
}

// ---------- iconos ----------
const I = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
// Iconoir (MIT), ver licencias.txt
const IC = {
  menos: I('<path d="M6 12H18"/>'),
  va: I(' <path d="M9 6L15 12L9 18"/> '),
  mic: I(' <rect x="9" y="2" width="6" height="12" rx="3"/> <path d="M5 10V11C5 14.866 8.13401 18 12 18V18V18C15.866 18 19 14.866 19 11V10"/> <path d="M12 18V22M12 22H9M12 22H15"/> '),
  ojo: I(' <path d="M3 13C6.6 5 17.4 5 21 13"/> <path d="M12 17C10.3431 17 9 15.6569 9 14C9 12.3431 10.3431 11 12 11C13.6569 11 15 12.3431 15 14C15 15.6569 13.6569 17 12 17Z"/> '),
  ojoN: I(' <path d="M19.5 16L17.0248 12.6038"/> <path d="M12 17.5V14"/> <path d="M4.5 16L6.96895 12.6124"/> <path d="M3 8C6.6 16 17.4 16 21 8"/> '),
  aj: I(' <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"/> <path d="M19.6224 10.3954L18.5247 7.7448L20 6L18 4L16.2647 5.48295L13.5578 4.36974L12.9353 2H10.981L10.3491 4.40113L7.70441 5.51596L6 4L4 6L5.45337 7.78885L4.3725 10.4463L2 11V13L4.40111 13.6555L5.51575 16.2997L4 18L6 20L7.79116 18.5403L10.397 19.6123L11 22H13L13.6045 19.6132L16.2551 18.5155C16.6969 18.8313 18 20 18 20L20 18L18.5159 16.2494L19.6139 13.598L21.9999 12.9772L22 11L19.6224 10.3954Z"/> '),
  llave: I('<path d="M16 12H17.4C17.7314 12 18 12.2686 18 12.6V19.4C18 19.7314 17.7314 20 17.4 20H6.6C6.26863 20 6 19.7314 6 19.4V12.6C6 12.2686 6.26863 12 6.6 12H8M16 12V8C16 6.66667 15.2 4 12 4C8.8 4 8 6.66667 8 8V12M16 12H8"/>'),
  x: I(' <path d="M6.75827 17.2426L12.0009 12M17.2435 6.75736L12.0009 12M12.0009 12L6.75827 6.75736M12.0009 12L17.2435 17.2426"/> '),
  wa: I(' <path d="M7 12L17 12"/> <path d="M7 8L13 8"/> <path d="M3 20.2895V5C3 3.89543 3.89543 3 5 3H19C20.1046 3 21 3.89543 21 5V15C21 16.1046 20.1046 17 19 17H7.96125C7.35368 17 6.77906 17.2762 6.39951 17.7506L4.06852 20.6643C3.71421 21.1072 3 20.8567 3 20.2895Z"/> '),
  ok: I(' <path d="M5 13L9 17L19 7"/> '),
  foto: I(' <path d="M2 19V9C2 7.89543 2.89543 7 4 7H4.5C5.12951 7 5.72229 6.70361 6.1 6.2L8.32 3.24C8.43331 3.08892 8.61115 3 8.8 3H15.2C15.3889 3 15.5667 3.08892 15.68 3.24L17.9 6.2C18.2777 6.70361 18.8705 7 19.5 7H20C21.1046 7 22 7.89543 22 9V19C22 20.1046 21.1046 21 20 21H4C2.89543 21 2 20.1046 2 19Z"/> <path d="M12 17C14.2091 17 16 15.2091 16 13C16 10.7909 14.2091 9 12 9C9.79086 9 8 10.7909 8 13C8 15.2091 9.79086 17 12 17Z"/> '),
  lib: I(' <path d="M6 6L18 6"/> <path d="M6 10H18"/> <path d="M13 14L18 14"/> <path d="M13 18L18 18"/> <path d="M2 21.4V2.6C2 2.26863 2.26863 2 2.6 2H21.4C21.7314 2 22 2.26863 22 2.6V21.4C22 21.7314 21.7314 22 21.4 22H2.6C2.26863 22 2 21.7314 2 21.4Z"/> <path d="M6 18V14H9V18H6Z"/> '),
  nube: I(' <path d="M8 18L11 21L16 16"/> <path d="M20 17.6073C21.4937 17.0221 23 15.6889 23 13C23 9 19.6667 8 18 8C18 6 18 2 12 2C6 2 6 6 6 8C4.33333 8 1 9 1 13C1 15.6889 2.50628 17.0221 4 17.6073"/> '),
  hoja: I(' <path d="M4 21.4V2.6C4 2.26863 4.26863 2 4.6 2H16.2515C16.4106 2 16.5632 2.06321 16.6757 2.17574L19.8243 5.32426C19.9368 5.43679 20 5.5894 20 5.74853V21.4C20 21.7314 19.7314 22 19.4 22H4.6C4.26863 22 4 21.7314 4 21.4Z"/> <path d="M8 10L16 10"/> <path d="M8 18L16 18"/> <path d="M8 14L12 14"/> '),
  per: I(' <path d="M5 20V19C5 15.134 8.13401 12 12 12V12C15.866 12 19 15.134 19 19V20"/> <path d="M12 12C14.2091 12 16 10.2091 16 8C16 5.79086 14.2091 4 12 4C9.79086 4 8 5.79086 8 8C8 10.2091 9.79086 12 12 12Z"/> '),
  del: I(' <path d="M21 21L9 21"/> <path d="M15.889 14.8891L8.46436 7.46448"/> <path d="M2.8934 12.6066L12.0858 3.41421C12.8668 2.63317 14.1332 2.63317 14.9142 3.41421L19.864 8.36396C20.645 9.14501 20.645 10.4113 19.864 11.1924L10.6213 20.435C10.2596 20.7968 9.76894 21 9.25736 21C8.74577 21 8.25514 20.7968 7.8934 20.435L2.8934 15.435C2.11235 14.654 2.11235 13.3877 2.8934 12.6066Z"/> ')
};

// ---------- pantalla principal ----------
const local = (x, o) => new Date(x).toLocaleDateString({ es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[db.idioma], o);
// "15/3" en español, "Mar 15" en inglés, "3/15" en coreano
const fcorta = x => Date.now() - x > 330 * K.DIA ? fcorta1(x) + (db.idioma === 'en' ? ', ' + new Date(x).getFullYear() : db.idioma === 'ko' ? ` (${new Date(x).getFullYear()})` : '/' + new Date(x).getFullYear()) : fcorta1(x);
const fcorta1 = x => db.idioma === 'en' ? local(x, { month: 'short', day: 'numeric' }) : db.idioma === 'ko' ? `${new Date(x).getMonth() + 1}/${new Date(x).getDate()}` : K.fechaCorta(x);
const diaF = x => db.idioma === 'es' ? `${diaSem(x)} ${K.fechaCorta(x)}` : db.idioma === 'en' ? local(x, { weekday: 'long', month: 'short', day: 'numeric' }) : local(x, { month: 'long', day: 'numeric', weekday: 'long' });
const conQ = (k, q) => db.idioma === 'ko' ? `${q} ${et(k)}` : `${et(k)} ${q}`;
const cuando = x => { const d = Math.round((K.hoy0() - K.hoy0(new Date(x))) / K.DIA); return d <= 0 ? t('hoy') : d === 1 ? t('ayer') : d < 30 ? t('haceD', { n: d }) : fcorta(x); };
// La inicial de cada quien, con uno de los colores del lapicero de siempre
const sinTitulo = n => { const W = n.split(/\s+/), i = W.findIndex(w => !['don', 'doña', 'seño', 'la', 'el', 'del', 'de', 'señora', 'señor', 'sr', 'sra', 'tia', 'tio'].includes(norm(w))); return W[Math.max(0, i)] || n; };
const inicial = c => { let h = 7; for (const k of norm(sinTitulo(c.nombre))) h = (h * 31 + k.codePointAt(0)) >>> 0; return `<span class="ini i${h % 5}" aria-hidden="true">${e([...sinTitulo(c.nombre)][0].toUpperCase())}</span>`; };
const queEs = m => m.ajuste ? t('ajuste') : m.inicial ? t('saldoC') : m.tipo === 'pago' && m.nota && !m.devol ? `${t('pagoB')} (${m.nota})` : may(m.nota) || (m.tipo === 'fio' ? t('fio') : t('pagoB'));
const saldoT = s => s < 0 ? `${Q(-s)} ${et('aFavor')}` : Q(s);
const quedaT = s => s > 0 ? et('quedan', { q: Q(s) }) : s < 0 ? et('quedaF', { q: Q(-s) }) : et('enCero');
const hoyL = (q, k) => db.idioma === 'ko' ? `${et(k)} <i>${Q(q)}</i>` : `<i>${Q(q)}</i> ${et(k)}`;
function pintar() {
  document.documentElement.lang = db.idioma;
  if (cerrada) return candado();
  const r = K.resumen(db), S = K.saldos(db), toca = K.tocaHoy(db);
  const ult = {}; for (const m of db.movs) if (!m.anulado && !(ult[m.cid]?.t > m.t)) ult[m.cid] = m;
  // Sin clientes todavía: la pasta del cuaderno, un vale que se escribe solo y un botón
  const nadie = !db.clientes.length;
  document.body.className = nadie ? 'nuevo' : '';
  $('#app').innerHTML = (nadie ? portada() : `<header><div class="cab"><span class="tienda">${e(db.tienda || '¡Apúntemelo!')}</span>
    ${llave ? `<button class="ico" data-a="cierraYa" aria-label="${et('cierraYa')}">${IC.llave}</button>` : ''}<button class="ico" data-a="ocultar" aria-label="${et('ocultar')}" aria-pressed="${db.oculto}">${db.oculto ? IC.ojoN : IC.ojo}</button><button class="ico" data-a="ajustes" aria-label="${et('ajustes')}">${IC.aj}</button></div>
    <div class="cuanto"><div><span class="lede">${et(db.oculto ? 'tapado' : 'leDeben')}</span>${db.oculto ? `<button class="total num" data-t="total" data-a="ocultar">${Q(0)}</button>` : `<div class="total num ${Q(r.total).length > 8 ? 'lar' : ''}" data-t="total">${Q(r.total)}</div>`}</div>
    <button class="dia num" data-a="hoy">${r.n ? `${r.fio || !r.cobro ? `<span>${hoyL(r.fio, 'hoyF')}</span>` : ''}${r.cobro ? `<span>${hoyL(r.cobro, 'hoyP')}</span>` : ''}` : `<span>${et('hoyN')}</span>`}</button></div></header>
    <main>${db.esEj ? `<div class="enEj"><span>${et('enEj')}</span><button data-a="salEj">${et('salEj')}</button></div>` : ''}${sinGuardar ? `<div class="tira mala">${et('noGuarda')}</div>` : ''}${sinGuardar ? '' : cierre(r) + (toca.length ? `<button class="tira cobra" data-a="cobrar">${IC.wa}<span>${et(toca.length > 1 ? 'cobrarN' : 'cobrar1', { n: toca.length > 1 ? toca.length : toca[0].c.nombre })}</span><b class="num">${Q(toca.reduce((a, x) => a + x.s, 0))}</b></button>` : cierre(r) ? '' : aviso())}${db.clientes.length > 7 ? `<div class="orden" role="group">${['', 'mas', 'viejo'].map(k => `<button data-a="orden" data-i="${k}" class="${(db.orden || '') === k ? 'si' : ''}">${et('orden' + k)}</button>`).join('')}</div>` : ''}${db.clientes.length > 7 ? '' : `<h2 class="aquien">${et('aQuien')}</h2>`}<div id="lista"></div><div class="rayas"></div></main>`)
    + barra(nadie ? 'phN' : 'phB');
  if (nadie) muestra();
  $('#f').onsubmit = ev => { ev.preventDefault(); enviar(); };
  $('#q').onfocus = () => { $('#aviso').innerHTML = ''; clearTimeout(reloj); }; $('#q').onblur = () => setTimeout(() => { if (!P && !oyendo && !$('#aviso').innerHTML) franja?.(); }, 250);
  $('#q').oninput = ev => { callar(); filtro = ev.target.value; topeLista = 60; lista(S, ult); $('.mic').innerHTML = caraMic(); $('.mic').classList.toggle('pon', !!filtro.trim()); $('.mic').setAttribute('aria-label', filtro.trim() ? t('apuntar') : t('hable')); };
  lista(S, ult);
}
const barra = ph => `<div class="barra${!cerrada ? ' busca' : ''}${filtro.length > 16 ? ' larga' : ''}"><form id="f"><input id="q" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="${et('ph')}" placeholder="${oyendo ? et('diga') : et(ph)}" value="${e(filtro)}"><button type="button" class="ico limp" data-a="limpia" aria-label="${et('borraB')}">${IC.x}</button><button type="button" class="mic ${oyendo ? 'on' : ''}${filtro.trim() ? ' pon' : ''}" data-a="mic" aria-label="${et('hable')}">${caraMic()}</button></form>${db.clientes.length || cerrada ? '' : `<div class="abajo"><button class="liga" data-a="pasar">${et('yaTengo')}</button></div>`}</div>`;
const puntos = () => `<div class="puntos" role="status" aria-label="${pin.length}/4">${[0, 1, 2, 3].map(i => `<i class="${i < pin.length ? 'si' : ''}"></i>`).join('')}</div>`;
const pinpad = () => `<div class="tec">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '<'].map(k => k === '' ? '<span></span>' : `<button class="num" data-a="pin" data-i="${k}" aria-label="${k === '<' ? et('borraB') : k}">${k === '<' ? IC.del.replace('<svg', '<svg width="26"') : k}</button>`).join('')}</div>`;
function candado() {
  document.body.className = 'candado';
  $('#app').innerHTML = `<header class="pasta"><div class="etiqueta"><div><b>${e(db.tienda || '¡Apúntemelo!')}</b><span>${et('clavePon')}</span></div></div></header><main>${puntos()}${pinpad()}<button class="liga" data-a="olvide">${et('olvide')}</button></main>` + barra('sinVer');
  $('#f').onsubmit = ev => { ev.preventDefault(); enviar(); };
  $('#q').oninput = ev => { filtro = ev.target.value; $('.mic').innerHTML = caraMic(); };
}
const caraMic = () => { const y = filtro.trim(); return (y ? IC.ok : IC.mic) + `<span>${et(y ? !db.clientes.length && !cerrada && !/\d/.test(y) ? 'seguir' : 'apuntar' : oyendo ? 'oigo' : 'hable')}</span>`; };
const portada = () => `<header class="pasta"><div class="cab"><div class="leng">${idiomas()}</div><button class="ico" data-a="ajustes" aria-label="${et('ajustes')}">${IC.aj}</button></div>
    <div class="etiqueta"><div class="${db.tienda ? 'con' : ''}"><b>¡Apúntemelo!</b><input id="pt" value="${e(db.tienda)}" maxlength="70" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="${et('tienda')}" placeholder="${et('suTienda')}"></div></div></header>
    <main><h1>${et('promesaA')}</h1><div class="prueba" role="group" aria-label="${et('muestraA')}">${pz ? muestraH(...pz) : muestraH(3, 1)}</div>${window.ejemploListo ? `<button class="liga pasa" data-a="ejemplo">${window.ejemploListo[db.idioma]}</button>` : ''}</main>`;
// La muestra enseña la app en segundos: se toca lo que lleva y el vale hace la cuenta.
const EJ = [500, 0, 3800, 100], ejemploU = k => (db.giro || 'tienda') === 'tienda' && db.movs.filter(m => m.tipo === 'fio' && !m.inicial).length < 3 && EJ[MUESTRA[db.idioma].slice(1).findIndex(n => llaveDe(n) === k)] || 0;
const MUESTRA = { es: ['Doña Marta', 'Agua', 'Aguas', 'Cartón de huevos', 'Pan'], en: ['Martha', 'Soda', 'Sodas', 'Carton of eggs', 'Bread'], ko: ['마르타', '음료수', '음료수', '달걀 한 판', '빵'] };
// Los cuadros de la muestra se pueden tocar: quien los toca ya está armando su primer fiado
let pz = null;
function muestraH(a, h, p = 0) {
  const [quien, agua, aguas, huevos, pan] = MUESTRA[db.idioma], cu = (n, q, k, i) => `<div class="${k ? 'si' : ''}"><button data-a="prueba" data-i="${i}"><span>${n}</span><b class="num">Q${q}</b></button>${k ? `<i class="van num" aria-hidden="true">${k}</i>` : ''}</div>`, f = (n, q, ver) => `<div class="vf ${ver ? '' : 'no'}"><span>${n}</span><span class="num">Q${q}</span></div>`;
  return `<div class="est">${cu(agua, 5, a, 0)}${cu(huevos, 38, h, 1)}${cu(pan, 1, p, 2)}</div><div class="vale"><div class="vc">${pz ? `<button data-a="pzQuien">${et('quienLleva')}</button><button class="no" data-a="pzNo">${et('quitar')}</button>` : `<b>${quien}</b><span class="no">${et('muestraT')}</span>`}</div>${f(a > 1 ? `${aguas} <small class="num">${a} × Q5</small>` : agua, a * 5, a)}${f(h > 1 ? `${huevos} <small class="num">${h} × Q38</small>` : huevos, 38 * (h || 1), h)}${p ? f(p > 1 ? `${pan} <small class="num">${p} × Q1</small>` : pan, p, p) : ''}<div class="vtot"><span>${et('total')}</span><b class="num rojo">Q${a * 5 + h * 38 + p}</b></div></div>`;
}
const deMuestra = i => { if (!pz) return {}; const E = surtido(db, i, 11), sel = {}; MUESTRA[db.idioma].filter((_, k) => [1, 3, 4].includes(k)).forEach((n, k) => { const x = pz[k] && E.find(y => y.k === llaveDe(n)); if (x) { x.u = [500, 3800, 100][k]; x.nuevoP = true; sel[x.k] = pz[k]; } }); pz = null; return { E, sel }; };
let vuelta = 0;
async function muestra() {
  const yo = ++vuelta, caja = $('.prueba'), espera = ms => new Promise(ok => setTimeout(ok, ms)); if (oyendo || quieto || pz) return;
  // Se ve lista desde el principio; después se arma una vez, toque por toque
  await espera(1600); for (const [a, h] of [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1]]) { if (yo !== vuelta || !caja.isConnected || oyendo || P) return; caja.innerHTML = muestraH(a, h); await espera(a || h ? 650 : 900); }
}
// Al final de la tarde invita a cerrar el día, una vez
function cierre(r) { return r.n && new Date().getHours() >= 17 && ((db.cerrado || 0) < K.hoy0() || db.movs.some(m => !m.anulado && !m.inicial && m.t > db.cerrado || m.t >= K.hoy0() && (m.anulado > db.cerrado || m.mod > db.cerrado))) ? `<button class="tira" data-a="cierre">${IC.ok}<span>${et('cierre')}</span></button>` : ''; }
function aviso() {
  if (db.pasando || db.movs.length && db.clientes.length < 25 && Date.now() - (db.desde || 0) < 7 * K.DIA) return `<button class="tira" data-a="pasar">${IC.lib}<span>${et(db.pasando ? 'pasaSigue' : 'pasaMas')}</span></button>`;
  const n = db.movs.filter(m => m.t > db.respaldo).length;
  if (N()?.Filesystem) return !db.nube && n >= 10 && Date.now() - (db.nubeNo || 0) > 30 * K.DIA ? `<button class="tira" data-a="verNube">${IC.nube}<span>${et('nubeT')}</span></button>` : '';
  if (n >= 10 && Date.now() - db.respaldo > 7 * K.DIA) return `<button class="tira" data-a="respaldo">${IC.nube}<span>${et(db.respaldo ? 'copiaVieja' : 'copiaNunca')}</span></button>`;
  return '';
}
const sinE = s => norm(s).replace(/ñ/g, 'n');
let loLlevo = null;
function lista(S, ult) {
  const caja = $('#lista'); if (!caja) return; let L = [...db.clientes], punt = null, frase = false, pares = false; loLlevo = null;
  if (filtro.trim()) {
    const W = sinE(filtro).split(' '), por = c => { const N = sinE(c.nombre).split(' '); return W.every(w => N.some(x => x.startsWith(w))) ? N[0].startsWith(W[0]) || sinE(sinTitulo(c.nombre)).startsWith(W[0]) ? 2 : 1 : 0; };
    punt = new Map(L.map(c => [c.id, por(c)])); const H = L.filter(c => punt.get(c.id));
    const B = W.join(' '); if (!H.length && B.length > 2) {
      // "clutch", "PH3614": quién lo llevó
      const M = new Map(), kb = llaveDe(filtro.trim()), va = n => (' ' + sinE(n).replace(/[^\p{L}\p{N}]+/gu, ' ')).includes(' ' + B) || kb.length > 2 && (' ' + llaveDe(sinNum(n))).includes(' ' + kb);
      for (const m of db.movs) if (!m.anulado && m.tipo === 'fio' && !m.inicial && !(M.get(m.cid)?.t > m.t)) { const n = (m.items?.map(x => x.n) || [m.nota || '']).find(va); if (n) M.set(m.cid, { t: m.t, nota: n }); } if (M.size) loLlevo = M;
    }
    if (H.length) L = H; else if (loLlevo) L = L.filter(c => loLlevo.has(c.id)); else {
      const pr = pregunta(filtro, db.clientes, db.idioma), R = pr?.nombre ? [pr] : oirTodo([filtro], db.clientes, db.idioma, memoria).R || [], ids = new Set(R.flatMap(r => [r.cliente, ...(r.opciones || [])]).filter(Boolean).map(c => c.id));
      L = L.filter(c => ids.has(c.id)); frase = R.some(r => r.centavos || r.falta || r.items?.length || r.todo); pares = !frase && !pr;
    }
  }
  L.sort((a, b) => (punt ? punt.get(b.id) - punt.get(a.id) : 0) || (b.id === saldado?.id) - (a.id === saldado?.id) || (!db.orden ? 0 : (S[b.id] > 0) - (S[a.id] > 0) || db.orden === 'mas' ? (S[b.id] || 0) - (S[a.id] || 0) : (S[a.id] > 0 ? K.debeDesde(db, a.id) : 9e15) - (S[b.id] > 0 ? K.debeDesde(db, b.id) : 9e15)) || (ult[b.id]?.t || 0) - (ult[a.id]?.t || 0));
  const viejo = c => S[c.id] > 0 ? Math.round((K.hoy0() - K.hoy0(new Date(K.debeDesde(db, c.id)))) / K.DIA) : 0;
  const que = c => { const ll = loLlevo?.get(c.id); if (ll) return `<span class="una">${e(may(ll.nota))}</span><span>, ${e(cuando(ll.t))}</span>`; const b = borr[c.id]; if (b) return `<b class="falta">${et('aMedias', { q: Q(sumaB(b)) })}</b>`; const m = ult[c.id], n = viejo(c); if (n > 30 || n > 1 && db.orden === 'viejo') return `<b class="rojo">${antesDe(c) || et('viejo', { n })}</b>`; return m ? `<span class="una">${e(queEs(m))}${m.tipo === 'pago' && !m.inicial ? ' ' + Q(m.c) : ''}</span><span>, ${e(cuando(m.t))}</span>` : ''; };
  caja.innerHTML = L.length ? `${loLlevo || pares ? `<p class="nota pares">${et(loLlevo ? 'loLlevo' : 'pares')}</p>` : ''}<ul>${L.slice(0, topeLista).map(c => { const s = S[c.id] || 0; return `<li><button class="fila" data-a="cli" data-i="${e(c.id)}">${inicial(c)}<span class="cu"><span class="nom">${e(c.nombre)}</span><span class="sub lin2">${que(c)}</span></span><span class="mon num ${s > 0 ? '' : 'verde'}">${c.id === saldado?.id ? `<span class="tach">${Q(saldado.q)}</span>` : s === 0 ? et('alDia') : s > 0 ? Q(s) : `${Q(-s)} ${et('aFavor')}`}</span></button></li>`; }).join('')}</ul>${L.length > topeLista ? `<button class="bt mas" data-a="mas">${et('ver')}</button>` : ''}` : `<p class="nota">${et(frase ? 'toqueA' : 'nada')}</p>`;
  const n = filtro.trim(); if (!frase && n.length > 1 && !/\d/.test(n) && n.split(/\s+/).length < 13 && (n.split(/\s+/).length < 6 || !vende(n)) && !db.clientes.some(c => sinE(c.nombre) === sinE(n)) && !pregunta(n, db.clientes, db.idioma)) caja.insertAdjacentHTML('beforeend', `<button class="nuevoN" data-a="nuevoN">${et('nuevoN', { n: nomP(n) })}</button>`);
}

const idiomas = () => Object.entries(IDIOMAS).map(([k, v]) => `<button type="button" class="${k === db.idioma ? 'si' : ''}" data-a="idioma" data-i="${k}">${v}</button>`).join('');

// ---------- apuntar ----------
// El precio de la última vez; también de lo que se apuntó con el teclado ("pan 5")
const memoria = p0 => { const p = llaveDe(p0); return K.precio(db, p, llaveDe) || db.movs.findLast(m => !m.anulado && !m.items && m.tipo === 'fio' && !m.inicial && !m.suelto && m.nota && !/\d|,/.test(m.nota) && llaveDe(m.nota) === p)?.c || 0; };
// "jueves", "ayer": se abre lo que se apuntó ese día
const DSEM = [['domingo', 'sunday', '일요일'], ['lunes', 'monday', '월요일'], ['martes', 'tuesday', '화요일'], ['miercoles', 'wednesday', '수요일'], ['jueves', 'thursday', '목요일'], ['viernes', 'friday', '금요일'], ['sabado', 'saturday', '토요일']];
function diaDicho(q) { const k = norm(q).replace(/^(?:el|on|지난|지난주) /, '').replace(/ (?:pasado)$/, ''), h = new Date(), i = DSEM.findIndex(D => D.includes(k)), n = /^(ayer|yesterday|어제)$/.test(k) ? 1 : /^(antier|anteayer|그저께)$/.test(k) ? 2 : i < 0 ? 0 : (h.getDay() - i + 7) % 7 || 7; return n && !exacto(q) ? new Date(h.getFullYear(), h.getMonth(), h.getDate() - n).getTime() : 0; }
// Solo unas letras del nombre y una sola persona posible: se abre su cuenta
const varios1 = q => { const W = sinE(q).split(' '), H = /\d/.test(q) || exacto(q) ? [] : db.clientes.filter(c => { const N = sinE(c.nombre).split(' '); return W.every(w => N.some(x => x.startsWith(w))); }); return cerrada ? [] : H; };
function enviar() { const q = separa(filtro); if (!q) return pz && $('#q').focus(); if (muyG(q)) return decir(et('muyG'), [], 7000); if (pz?.some(x => x) && /^q?\.?\s*[\d.,]+$/i.test(q)) { filtro = ''; $('#q').value = ''; return decir(et('faltaNo'), [], 5000); } $('#q').blur(); aliasClaros(); const H = varios1(q), u = H.length === 1 && H[0]; if (H.length > 1 && !PRODUCTO.has(norm(q))) { filtro = ''; pintar(); return abrir({ v: 'cual', r: { tipo: 'fio', nombre: '', dicho: nomP(q), cliente: null, opciones: H.slice(0, 12), concepto: '', centavos: 0, texto: q } }); } if (u) { filtro = ''; pintar(); return abrir({ v: 'cli', i: u.id }); } const d = diaDicho(q); if (d) { filtro = ''; return conClave(() => { pintar(); abrir({ v: 'hoy', dia: d }); }); } entro([q]); }
// Nada entra al cuaderno sin que la persona lo vea y toque Apuntar.
function entro(V, voz) {
  // "y una gaseosa de 8", "también un queso": sigue siendo de quien se acaba de apuntar
  const u = K.deHoy(db)[0]; if (u && !cerrada && Date.now() - u.t < 6e5) V = V.map(v => { const m = /^\s*(?:(?:ah|y|e|tambi[eé]n|adem[aá]s|and|also)[\s,]+)+(.+)$/i.exec(v); if (!m) return v; const x = oirTodo([m[1]], db.clientes, db.idioma, memoria); return x.que === 'apunte' && x.R.length === 1 && !x.R[0].cliente && !x.R[0].nombre && !x.R[0].opciones.length ? `${cl(u.cid).nombre}, ${m[1]}` : v; });
  if (/^(?:yo\s+)?(?:(?:le|les)\s+)?debo\s/i.test(V[0].trim()) || /^i owe\s/i.test(V[0].trim())) { filtro = ''; pintar(); return decir(et('yoDebo'), [], 8000); }
  aliasClaros(); if (responder(V) || corregir(V)) return; const igualito = q => { const k = q.trim().toLowerCase(); return db.clientes.filter(c => (k + ' ').startsWith(c.nombre.toLowerCase() + ' ')).sort((a, b) => b.nombre.length - a.nombre.length)[0]; }; const x = (voz ? oirVoz : oirTodo)(V, db.clientes, db.idioma, memoria); cola2 = [];
  // Con "Dona Marta" y "Doña Marta" en la lista, manda la que está escrita igual
  if (!voz && x.R?.length === 1) { const c = igualito(V[0]), y = x.R[0]; if (c && y.cliente && c !== y.cliente && sinE(c.nombre) === sinE(y.cliente.nombre)) { y.cliente = c; y.nombre = c.nombre; } }
  precioRaro(x, memoria); for (const r of x.R || []) if (!r.cliente && !r.opciones.length && r.nombre) { const c = porDiminutivo(r.nombre, db.clientes), k = norm(r.nombre), F = k.length > 2 ? db.clientes.filter(c => norm(c.nombre).split(' ').includes(k)) : []; if (F.length) r.opciones = F.slice(0, 6); else if (c) r.opciones = [c]; }
  for (const r of x.R || []) { if (db.idioma === 'en') { r.concepto = (r.concepto || '').replace(/ de /g, ' of '); } for (const y of r.items || []) { if (db.idioma === 'en') y.n = y.n.replace(/ de /g, ' of '); const m = db.idioma === 'es' && y.q > 1 && /^(\d+) (\p{L}.*)$/u.exec(y.n); if (m && +m[1] === y.q) { const v = `${m[1]} ${varios(m[2])}`; r.concepto = (r.concepto || '').replace(y.n, v); y.n = v; } } }
  if (x.que !== 'apunte') { filtro = ''; return conClave(() => { pintar(); if (x.que === 'corrige') return arreglar(x); if (x.cliente) abrir({ v: 'cli', i: x.cliente.id, nota: t('noApunte', { q: x.dicho }) }); else decir(et('noApunte', { q: x.dicho }), [], 7000); }); }
  const R = x.R; if (cerrada && R.some(delicado)) return conClave(() => reparte(R)); reparte(R);
}
// Con la app cerrada se apunta lo que fía y lo que paga, sin enseñar saldos; "pagó todo", "lo mismo" y "debe" necesitan la clave
const delicado = r => r.tipo === 'pago' && !r.centavos || r.todo || r.mismo || r.debe;
function reparte(R) { if (R.length === 1) return confirmar(R[0]); if (R.every(r => (r.cliente || r.nombre) && (r.centavos || r.todo) && !r.opciones.length && !r.debe && !r.falta && !r.otro && !(r.duda && !r.items))) { R.forEach(completa); if (R.every(r => r.centavos)) return abrir({ v: 'varios', R }); } cola2 = R.slice(1); confirmar(R[0]); }
// "Pagó todo", "la mitad", "todo menos 10", "lo mismo": la cantidad sale del cuaderno
function completa(r) {
  if (r.mismo && r.cliente) { const m = K.ultimoFio(db, r.cliente.id); if (m) Object.assign(r, { centavos: m.c, concepto: m.nota, items: m.items }); }
  if (r.todo && r.cliente) { const s = Math.max(0, K.saldo(db, r.cliente.id)); r.centavos = r.mitad ? Math.round(s / 2) : Math.max(0, s - (r.menos || 0)); }
}
// "Me equivoqué", "bórreme eso": enseña lo último de esa persona para escoger qué se corrige
function arreglar(x) { const L = (x.cliente ? K.movsDe(db, x.cliente.id).reverse() : K.deHoy(db)).slice(0, 5); if (!L.length) return decir(et('nadaQue')); abrir({ v: 'arregla', L: L.map(m => m.id), c: x.cliente, q: x.centavos }); }
const itemsDe = r => r.items?.map(y => y.antes && !r.todos ? { ...y, solo: true } : y);
const deR = r => ({ c: r.cliente || exacto(r.nombre), nombre: r.nombre, tipo: r.tipo, centavos: r.centavos, nota: r.concepto, items: itemsDe(r), extra: extra(r) });
const extra = r => ({ hace: r.hace, dia: r.dia, paga: r.paga, promete: r.promete, devol: r.devol, vieja: r.vieja, aprende: r.aprende });
// "Eran veinte, no quince": cambia el último apunte de hoy, enseñándolo antes
function corregir(V) {
  let x = null; for (const v of V) if ((x = corrige(v))) break; if (!x) return false; const m = K.deHoy(db)[0]; if (!m) return false; filtro = ''; pintar();
  conClave(() => abrir({ v: 'conf', m, r: { tipo: m.tipo, nombre: cl(m.cid).nombre, cliente: cl(m.cid), opciones: [], concepto: m.nota, centavos: x.centavos }, cif: cifraDe(x.centavos) })); return true;
}
const cifraDe = c => c ? c % 100 ? (c / 100).toFixed(2) : String(c / 100) : '';
// Preguntas: "¿cuánto debe Marta?" abre su cuenta; "¿cuánto me deben?" abre el reporte
function responder(V) {
  let r = null; for (const v of V) if ((r = pregunta(v, db.clientes, db.idioma))) break; if (!r) return false; filtro = '';
  conClave(() => { pintar(); if (r.total) A.mes(); else if (r.cliente || r.opciones.length) confirmar(r); else decir(et('nada')); }); return true;
}
// Escucha y devuelve lo que oyó (varias versiones), o null si este teléfono no puede
let turno = 0, rec = null;
function callar() { if (!oyendo) return; turno++; oyendo = false; try { rec?.abort(); } catch { } rec = null; }
async function escuchar(pista) {
  const n = N()?.SpeechRecognition;
  if (n) {
    if (!(await n.available()).available) return null;
    let p = await n.checkPermissions(); if (p.speechRecognition !== 'granted') p = await n.requestPermissions(); if (p.speechRecognition !== 'granted') return null;
    return (await n.start({ language: VOZ[db.idioma], maxResults: 4, popup: true, partialResults: false, prompt: pista }).catch(() => ({}))).matches || [];
  }
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return null;
  return new Promise(ok => { const r = rec = new R(); r.lang = VOZ[db.idioma]; r.maxAlternatives = 4; r.onresult = ev => ok([...ev.results[0]].map(a => a.transcript)); r.onerror = ev => ok(['no-speech', 'aborted'].includes(ev.error) ? [] : null); r.onend = () => ok([]); try { r.start(); } catch { ok(null); } });
}
// Al abrir se avisa de los pagos que alguien apuntó sin la clave, una sola vez
function pagosSolos() {
  const L = db.movs.filter(m => m.sinClave && m.tipo === 'pago' && !m.anulado && !m.visto); if (!L.length) return; for (const m of L) m.visto = true; guardar();
  decir(et(L.length > 1 ? 'pagosS' : 'pagoS', { n: L.length > 1 ? L.length : cl(L[0].cid).nombre, q: K.dinero(L.reduce((a, m) => a + m.c, 0)) }), [[t('verlos'), () => L.length > 1 ? A.hoy() : abrir({ v: 'cli', i: L[0].cid })]], 12000);
}
async function hablar() {
  if (filtro.trim()) return enviar(); if (oyendo) { if (performance.now() - micT < 700) return; callar(); return pintar(); }
  micT = performance.now(); oyendo = true; const yo = ++turno; $('#aviso').innerHTML = ''; pintar(); let V = null; try { V = await escuchar(t(!cerrada && db.movs.length > 4 && db.movs.length % 3 === 0 ? 'ejemplo2' : 'ejemplo')); } catch { }
  if (yo !== turno) return; oyendo = false; pintar(); if (!V) { decir(t('noVoz')); $('#q')?.focus(); } else if (V.length) entro(V, true); else decir(t('noOi'));
}

// ¿Hay en la frase algo que esta tienda (o cualquiera) venda?
const vende = q => { const W = norm(q).split(' '), mias = new Set(surtido(db, '', 300).flatMap(x => norm(x.n).split(' ')).filter(w => w.length > 3)); return W.some((w, i) => i && (PRODUCTO.has(w) || PRODUCTO.has(w.replace(/e?s$/, '')) || mias.has(w)) && !NOMBRES.has(w)) || /\s(?:un|una|unos|unas|dos|tres|cuatro|cinco|seis|media|medio|libras?|a|two|three|some)\s/i.test(q); };
function confirmar(r) {
  if (!r.cliente && !r.centavos && !r.falta && /^(hola|buen[oa]s|gracias|adios|que tal|hello|hi|hey|good|thanks|안녕|감사)/.test(norm(r.texto || ''))) { filtro = ''; pintar(); return decir(et('noEntendi'), [], 7000); }
  if (r.opciones.length) return abrir({ v: 'cual', r });
  // "José María López", "chepe mecanico": sin cantidad y sin nada que se venda, todo es el nombre
  const T0 = (r.texto || '').trim(); if (!r.cliente && r.nombre && (r.concepto || T0.split(/\s+/).length > 4) && !r.centavos && r.tipo === 'fio' && !r.debe && !r.todo && !/\d|,(?!\s*\p{Lu})/u.test(T0) && T0.split(/\s+/).length < 13 && !vende(T0)) Object.assign(r, { nombre: T0.replace(/\s*,\s*/g, ' '), concepto: '', falta: false, items: undefined, duda: false });
  if (!cerrada && !r.cliente && r.nombre && !r.centavos && !r.concepto && !r.falta && !r.items?.length && r.tipo === 'fio' && !r.debe && !r.todo && !/\d/.test(r.texto || '')) { filtro = ''; const c = exacto(r.nombre) || crear(nomP(r.nombre), { prueba: true }); const z = deMuestra(c.id); pintar(); return abrir({ v: 'cli', i: c.id, ...z }); }
  if (!r.nombre && !r.cliente) return abrir({ v: 'conf', r, cif: cifraDe(r.centavos), editar: true });
  if (cerrada && (delicado(r) || r.cliente && !r.centavos && !r.concepto)) return conClave(() => confirmar(r));
  completa(r); if (r.todo && r.cliente && !r.centavos) { filtro = ''; pintar(); return decir(et('frCero', { n: r.cliente.nombre })); }
  if (r.cliente && !r.centavos && !r.concepto) return abrir({ v: 'cli', i: r.cliente.id });
  // "Marta debe 80": si ya tiene cuenta, puede ser el total o algo más. Se pregunta.
  if (r.debe && r.centavos) { const s = r.cliente ? K.saldo(db, r.cliente.id) : 0; if (s && s === r.centavos) { filtro = ''; pintar(); return abrir({ v: 'cli', i: r.cliente.id, nota: t('yaDebe', { q: Q(s) }) }); } if (s) return abrir({ v: 'total', r }); if (!r.cliente) r.vieja = true; }
  abrir({ v: 'conf', r, cif: cifraDe(r.centavos), editar: !r.centavos && !r.falta || r.duda && !r.porA && !r.items && !(r.vuelto || r.distinto), duda: r.duda && !r.porA || r.distinto });
}
function crear(nombre, x = {}) { const c = { id: K.id(), nombre: nombre.trim().slice(0, 90), tel: '', paga: 'nose', ...x }; db.clientes.push(c); return c; }
const apuntar = (c, tipo, centavos, nota, items, precios) => apuntarV([{ c, tipo, centavos, nota, items }], precios);
// La fecha del apunte: hoy, o el día que se dijo
const cuandoFue = y => { const d = y?.dia ? new Date(y.dia) : new Date(K.hoy0() - (y?.hace || 0) * K.DIA), h = new Date(); return Math.min(Date.now(), new Date(d.getFullYear(), d.getMonth(), d.getDate(), h.getHours(), h.getMinutes(), h.getSeconds(), h.getMilliseconds()).getTime()); };
const numero = () => db.no = Math.max(db.no || 0, ...db.movs.slice(-50).map(m => m.no || 0), db.movs.length) + 1;
// Apunta uno o varios a la vez; Deshacer los quita juntos.
let cambP = null;
// El precio que se cambió para todos no se regresa callado al deshacer: se dice y se ofrece
const avisaP = (C, txt, mas = []) => { const L = Object.entries(C || {}).filter(([k, x]) => db.precios?.[k]?.u === x.a && x.u !== x.a); if (!L.length) return decir(txt, mas, mas.length ? 9000 : 4000); const [k, x] = L[0]; decir(`${txt}. ${et('sigueP', { n: may(x.n), q: K.dinero(x.a) })}`, [[t('regresaP', { q: K.dinero(x.u) }), () => { for (const [k, x] of L) db.precios[k] = { n: x.n, u: x.u, t: Date.now() }; guardar(); pintar(); }]], 12000); };
function apuntarV(L, precios) {
  const camb = cambP; cambP = null;
  const antes = JSON.stringify(db.clientes), M = []; let tras = false;
  for (const x of L) {
    const c = x.c && db.clientes.includes(x.c) ? x.c : exacto(x.nombre) || crear(x.nombre), m = { id: K.id(), cid: c.id, tipo: x.tipo, c: x.centavos, nota: (x.nota || '').slice(0, 120), t: x.extra?.hace || x.extra?.dia ? cuandoFue(x.extra) : Date.now(), no: numero() };
    delete c.prueba;
    if (x.items?.length) m.items = x.items.map(limpiaI);
    const y = x.extra || {}; if (y.vieja) { m.inicial = true; m.nota ||= 'Saldo del cuaderno'; } if (y.devol) m.devol = true; if (y.suelto) m.suelto = true; if (y.aprende) aprende(c, y.aprende); if (cerrada) m.sinClave = true;
    if (y.paga) c.paga = y.paga; if (y.promete) c.promesa = K.hoy0() + y.promete * K.DIA + 36e5;
    if (x.tipo === 'pago') { if (c.aviso && Date.now() - c.aviso < 10 * K.DIA) m.tras = tras = !cerrada; c.avisos = 0; delete c.promesa; }
    db.movs.push(m); M.push(m); if (x.tipo === 'pago' && K.saldo(db, c.id) === 0) saldado = { id: c.id, q: x.centavos };
  }
  if (cerrada) saldado = null; const cero = !!saldado; filtro = ''; guardar(); navigator.vibrate?.(cero ? [30, 60, 30] : 30); cerrarTodo(); pintar(); saldado = null;
  const tachado = $('.tach'); if (tachado) trazo(tachado, { type: 'strike-through', strokeWidth: 2.5, iterations: 1 });
  const quita = () => { const I = new Set(M.map(m => m.id)), cs = JSON.stringify(db.clientes), ps = JSON.stringify(db.precios || {}), vuelve = [t('volver'), () => { db.clientes = JSON.parse(cs); db.precios = JSON.parse(ps); db.movs = [...db.movs, ...M].sort((a, b) => a.t - b.t); guardar(); pintar(); }]; db.movs = db.movs.filter(x => !I.has(x.id)); db.clientes = JSON.parse(antes); if (precios) db.precios = JSON.parse(precios); cola2 = []; guardar(); if (P) cerrarTodo(); pintar(); avisaP(camb, et('deshecho'), [vuelve]); };
  const uno = M.length === 1 && M[0];
  decirVale(M.map((m, i) => valeH({ ...datosV(m), corta: true, ...(M.slice(i + 1).some(y => y.cid === m.cid) ? { queda: undefined } : {}) })).join('') + (tras ? `<p class="tras">${et('tras')}</p>` : ''), [[t('deshacer'), quita], ...(uno && !cerrada ? [[t('cambiar'), () => cambiar(uno)], [t('mandar'), () => mandarV(uno)]] : [])], M.map(m => `${cl(m.cid).nombre} ${m.tipo === 'pago' ? t('pagoB') + ' ' : ''}${K.dinero(m.c)}`).join(', '));
  if (cola2.length) { const r = cola2.shift(); setTimeout(() => confirmar(r), 700); }
}
const limpiaI = ({ a, m, j, antes, fin, k, van, nom, ...y }) => { if (y.u && Math.round(y.u * y.q) !== y.c) delete y.u; return y; };
const cambiaN = m => abrir({ v: 'conf', m, r: { tipo: m.tipo, nombre: cl(m.cid).nombre, cliente: cl(m.cid), opciones: [], concepto: m.nota, centavos: m.c, items: m.items?.map(x => ({ ...x })) }, cif: cifraDe(m.c), editar: true, vol: volA() });
// Adonde regresa Cambiar: el día o la cuenta desde donde se abrió el apunte
const volA = () => P?.v === 'ver' && ['hoy', 'cli'].includes(P.de?.v) ? P.de : P?.v === 'conf' ? P.vol : undefined;
const fresco = v => { if (v?.v === 'cli' && !aMedias(v)) { delete v.E; delete v.sel; } return v; };
// Cambiar un fiado es volver a la misma cuenta con lo que llevó ya tocado: se quita, se agrega o se corrige el precio
function cambiar(m) {
  if (m.tipo !== 'fio' || m.inicial || !m.items?.length) return cambiaN(m);
  const E = surtido(db, m.cid), sel = {};
  for (const [i, x] of m.items.entries()) {
    const ent = Number.isInteger(x.q) && x.q > 0 && !(x.c % x.q) || x.u > 0 && x.q > 1, kx = MEDIOS.test(x.n) ? `m ${raiz(solo(sinNum(x.n)))}` : llaveDe(x.p || x.n), y = ent ? { k: kx, n: x.q > 1 ? uno(sinNum(x.n).replace(/^[\d.½¼¾]+\s+/, '')) : solo(x.n), u: x.u || x.c / x.q, p: x.p || kx } : { k: `=${i}`, n: x.n, u: x.c, p: x.p, q: x.q, fijo: true }, z = E.findIndex(e => e.k === y.k || !ent && e.k === `m ${raiz(x.n)}` && e.u === y.u);
    if (z >= 0) y.k = E[z].k;
    if (sel[y.k]) { y.k = `=${i}`; } else if (z >= 0) { E[z] = { ...E[z], u: y.u, ...(E[z].u && E[z].u !== y.u ? { solo: true, uT: E[z].u } : {}) }; sel[y.k] = ent ? x.q : 1; continue; }
    E.unshift(y); sel[y.k] = ent ? x.q : 1;
  }
  abrir({ v: 'cli', i: m.cid, ed: m.id, E, sel, sel0: JSON.stringify(sel), vol: volA() });
}
const ponItems = (x, I) => { x.items = I.map(limpiaI); x.c = I.reduce((a, y) => a + y.c, 0); x.nota = I.map(y => y.n).join(', ').slice(0, 120); };
// Guarda el cambio en el apunte y deja a la mano Deshacer, Cambiar y Mandar
function corrigeM(x, f) {
  const camb = cambP, vol = P?.vol; cambP = null;
  const antes = { ...x }, k0 = !x.items && x.tipo === 'fio' && x.nota && Date.now() - x.t > K.DIA && llaveDe(x.nota), u0 = k0 && !db.precios?.[k0] && surtido(db, '', 300).find(y => y.k === k0); f(x);
  // Corregir algo de otro día no cambia lo que la tienda cobra hoy
  if (u0?.u && x.c !== antes.c) (db.precios ||= {})[k0] = { n: u0.n, u: u0.u, t: Date.now() };
  if ((x.c !== antes.c || x.tipo !== antes.tipo) && (x.mandado || Date.now() - x.t > 6e5)) { x.era ??= antes.c; x.corr = Date.now(); }
  if (x.ajuste && x.c !== antes.c) delete x.ajuste; x.mod = Date.now(); guardar(); const listo = `${e(cl(x.cid).nombre)} ${K.dinero(x.c)}. ${et('cambiado')}`, regresa = () => { for (const k in x) delete x[k]; Object.assign(x, antes); guardar(); pintar(); if (P) igualP(); avisaP(camb, et('cambioNo', { q: K.dinero(x.c) })); };
  if (vol && (vol.v !== 'cli' || cl(vol.i))) { pintar(); abrir(fresco(vol)); return decir(listo, [[t('deshacer'), regresa]], 9000); }
  cerrarTodo(); pintar();
  decirVale(valeH({ ...datosV(x), corta: true }), [[t('deshacer'), regresa], [t('cambiar'), () => cambiar(x)], [t('mandar'), () => mandarV(x)]], `${cl(x.cid).nombre} ${K.dinero(x.c)}`);
}
// ---------- el vale ----------
const datosV = m => { const c = cl(m.cid); return { nombre: c.nombre, items: m.items, nota: m.ajuste ? t('ajuste') : m.inicial ? t('saldoC') : m.nota, c: m.c, tipo: m.tipo, ajuste: m.ajuste, devol: m.devol, no: m.no || db.movs.indexOf(m) + 1, t: m.t, dia: K.hoy0(new Date(m.t)) < K.hoy0() ? cuando(m.t) : '', queda: cerrada ? undefined : K.saldo(db, c.id) }; };
function valeH(v) {
  const I = v.items?.length ? v.items : [{ n: v.nota || t(v.tipo === 'fio' ? 'fio' : 'pagoB'), c: v.c }], tot = v.c ?? I.reduce((a, x) => a + x.c, 0), pago = v.tipo === 'pago', corta = v.corta && I.length > 4;
  const linea = (x, i) => `<div class="vf"><span>${e(cosa(x))}${x.u ? ` <small class="num">${operacion(x)}</small>` : ''}${x.m ? ` <small>${et('ultPrecio')}</small>` : x.antes && v.grande ? ` <small>${et('antesQ', { q: K.dinero(x.antes) })}</small>` : ''}${v.pide && !x.c && x.q > 1 ? ` <small>${et('cuCada')}</small>` : ''}</span>${v.pide && !x.c ? `<input data-falta="${i}" inputmode="decimal" placeholder="Q" aria-label="${e(x.n)} Q" autocomplete="off">` : `<span class="num">${K.dinero(x.c)}</span>`}</div>`;
  return `<div class="vale ${pago ? 'pagado abono' : ''} ${pago && v.queda === 0 ? 'cero' : ''}"><div class="vc"><b>${e(v.nombre)}</b><span class="no num">${v.no ? 'No. ' + String(v.no).padStart(4, '0') : ''}</span></div>
    ${pago && !v.nota ? '' : pago ? `<div class="vf"><span>${e(v.nota)}</span></div>` : (corta ? I.slice(0, 3) : I).map(linea).join('')}${corta ? `<div class="vf"><span>${et('yMas', { n: I.length - 3 })}</span><span class="num">${K.dinero(I.slice(3).reduce((a, x) => a + x.c, 0))}</span></div>` : ''}
    ${pago || I.length > 1 || I[0].u || v.grande ? `<div class="vtot"><span>${pago ? et(v.ajuste ? 'ajusteQ' : v.devol ? 'devolvio' : 'pagoB') : et('total')}</span><b class="num ${pago ? 'verde' : 'rojo'}" ${v.pide ? 'id="vt"' : ''}>${K.dinero(tot)}</b></div>` : ''}${v.dia ? `<div class="vd">${e(v.dia)}</div>` : ''}<div class="vq ${v.queda === undefined ? 'sin' : ''}"><span ${v.pide ? 'id="vqd"' : ''}>${v.queda === undefined ? '' : quedaT(v.queda)}</span><span class="sello" aria-hidden="true">${et('sello')}</span></div></div>`;
}
// La foto que se manda va en español, porque la lee el cliente
async function mandarV(m) {
  m.mandado = true; guardar();
  const c = cl(m.cid), s = K.saldo({ movs: db.movs.filter(x => x.t < m.t || x === m || x.t === m.t && db.movs.indexOf(x) < db.movs.indexOf(m)) }, c.id), pago = m.tipo === 'pago', I = m.items || [{ n: m.nota || 'Fiado', c: m.c }];
  abrirPapel(c, await dibujar({ tienda: db.tienda, titulo: pago ? 'Recibo' : 'Vale', no: 'No. ' + String(m.no || db.movs.indexOf(m) + 1).padStart(4, '0'), fecha: K.fechaLarga(m.t), corr: m.corr ? `Corregido el ${K.fechaCorta(m.corr)}. Antes decía ${K.dinero(m.era)}.` : '', nombre: K.seña(c.nombre), filas: pago ? [] : I.map(x => ({ a: cosa(x), b: operacion(x), c: K.dinero(x.c) })), total: [m.devol ? 'Devolvió' : pago ? 'Pagó' : 'Total', K.dinero(m.c)], verde: pago, pie: s > 0 ? `Con este ${pago ? 'pago' : 'vale'}, su cuenta ${saldoHoy(c, s) ? 'quedó' : 'queda'} en ${K.dinero(s)}.${saldoHoy(c, s)}` : s < 0 ? `${saldoHoy(c, s) ? 'Le quedaron' : 'Le quedan'} ${K.dinero(-s)} a favor.${saldoHoy(c, s)}` : saldoHoy(c, s) ? `Su cuenta quedó en cero.${saldoHoy(c, s)}` : 'Su cuenta queda en cero. ¡Muchas gracias!', sello: pago && s === 0 ? 'CANCELADO' : '' }));
}
// Si después hubo más apuntes, el papel dice las dos cosas: cómo quedó ese día y cuánto debe hoy
const saldoHoy = (c, s) => { const h = K.saldo(db, c.id); return h === s ? '' : h > 0 ? ` Hoy debe ${K.dinero(h)}.` : h < 0 ? ` Hoy tiene ${K.dinero(-h)} a favor.` : ' Hoy su cuenta está en cero.'; };
async function mandarC(c, de) {
  const M = K.movsDe(db, c.id), s = K.saldo(db, c.id), U = M.slice(-10), antes = K.saldo({ movs: M.slice(0, -10) }, c.id);
  abrirPapel(c, await dibujar({ tienda: db.tienda, titulo: 'Su cuenta', fecha: K.fechaLarga(Date.now()), nombre: K.seña(c.nombre), filas: [...(antes ? [{ a: 'Saldo anterior', c: K.dinero(antes) }] : []), ...U.flatMap(m => m.tipo === 'fio' && m.items?.length > 1 ? m.items.map(alEs).map((x, i) => ({ a: cosa(x), b: [i ? '' : K.fechaCorta(m.t), operacion(x)].filter(Boolean).join('   '), c: K.dinero(x.c) })) : [{ a: m.items?.[0]?.u ? cosa(alEs(m.items[0])) : m.ajuste ? `Se corrigió: quedó en ${K.dinero(K.saldo({ movs: M.slice(0, M.indexOf(m) + 1) }, c.id))}` : m.inicial ? 'Saldo del cuaderno' : may(m.nota) || (m.tipo === 'fio' ? 'Fiado' : 'Su pago'), b: [K.fechaCorta(m.t), m.items?.[0]?.u ? operacion(m.items[0]) : ''].filter(Boolean).join('   '), c: (m.tipo === 'fio' ? '' : '-') + K.dinero(m.c), v: m.tipo === 'pago' }])], total: [s < 0 ? 'A favor' : 'Total', K.dinero(Math.abs(s))], verde: s <= 0, pie: '¡Gracias por su preferencia!' }), de);
}
const abrirPapel = (c, k, de) => abrir({ v: 'papel', c, de, img: k.toDataURL('image/png') });
async function compartir() {
  const n = N(), f = `${norm(P.c.nombre).replace(/ /g, '-')}.png`;
  try {
    if (n?.Filesystem) { const r = await n.Filesystem.writeFile({ path: f, data: P.img.split(',')[1], directory: 'CACHE' }); await n.Share.share({ files: [r.uri] }); }
    else { const b = await (async () => { const s = atob(P.img.split(',')[1]); return new Blob([Uint8Array.from(s, x => x.charCodeAt(0))], { type: 'image/png' }); })(), a = new File([b], f, { type: 'image/png' }); if (window.guardarArchivo) await window.guardarArchivo(f, b); else if (navigator.canShare?.({ files: [a] })) await navigator.share({ files: [a] }); else { const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = f; l.click(); } }
  } catch (x) { if (x?.name !== 'AbortError' && !/cancel/i.test(x?.message || '')) decir(et('noMando'), [], 6000); return; }
  cerrarTodo(); pintar();
}
// Lapicero rojo (rough-notation, MIT)
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
function trazo(el, x) { annotate(el, { color: '#B3271E', animate: !quieto, animationDuration: 450, padding: 2, ...x }).show(); }
let reloj, franja = null, micT = 0;
// El vale se achica a los 5 segundos o al tocarlo, pero Deshacer se queda hasta el siguiente apunte: a veces uno lo ve después de despachar.
function decirVale(html, bot, corto) {
  decir('', []); clearTimeout(reloj); const a = $('#aviso'), pon = () => a.querySelectorAll('.vb button,.mini button').forEach((b, i) => b.onclick = () => { a.innerHTML = ''; clearTimeout(reloj); bot[i][1](); });
  a.innerHTML = `<div class="con">${html}<div class="vb">${bot.map(b => `<button>${e(b[0])}</button>`).join('')}</div><button class="ico cierraV" aria-label="${et('cerrar')}">${IC.x}</button></div>`; pon();
  // Si se abre algo encima, la franja se quita y regresa al cerrarlo: nunca tapa un botón
  franja = () => { if (P) return; a.innerHTML = `<div class="mini"><button>${e(bot[0][0])}</button><span>${e(db.oculto ? corto.replace(/Q[\d.,]+/g, 'Q•••') : corto).replace(new RegExp(`^(.*?)((?: ${t('pagoB')})?) (Q[\\d.,•]+)$`), (_, n, g, q) => `<i>${n}</i> <b>${g.trim()} ${q}</b>`)}</span>${bot.slice(1, 2).map(b => `<button>${e(b[0])}</button>`).join('')}</div>`; pon(); a.firstChild.style.pointerEvents = 'none'; setTimeout(() => { if (a.firstChild?.className === 'mini') a.firstChild.style.pointerEvents = ''; }, 700); };
  a.querySelector('.cierraV').onclick = () => franja?.(); const nace = performance.now(); a.querySelector('.con').addEventListener('click', ev => { if (performance.now() - nace > 700 && !ev.target.closest('button')) franja?.(); });
  reloj = setTimeout(() => franja?.(), 9000);
}
function decir(html, bot = [], ms = 4000) {
  clearTimeout(reloj); const a = $('#aviso'); a.innerHTML = `<div><span>${html}</span>${bot.map((b, i) => `<button data-n="${i}">${e(b[0])}</button>`).join('')}</div>`;
  a.querySelectorAll('button').forEach((b, i) => b.onclick = () => { a.innerHTML = ''; clearTimeout(reloj); franja = null; bot[i][1](); });
  // Deshacer no se pierde por tocar la casilla de buscar o abrir otra cosa: al cerrarla, vuelve
  if (bot.length) franja = () => { if (!P) decir(html, bot, ms); };
  reloj = setTimeout(() => { a.innerHTML = ''; if (bot.length) franja = null; }, ms);
}

// ---------- pliegos ----------
let cambio = 0, dedo = { x: 0, y: 0, t: 0 }; history.scrollRestoration = 'manual';
// El segundo toque de un botón que ya cerró la hoja no cae en la casilla de abajo ni quita el vale
document.addEventListener('mousedown', ev => { if (!P && performance.now() - cambio < 600 && Math.hypot(ev.clientX - dedo.x, ev.clientY - dedo.y) < 60) ev.preventDefault(); }, true);
// Lo que se estaba tocando para alguien se guarda si hay que atender a otro primero
let borr = {}; const aMedias = p => p.v === 'cli' && !p.ed && !p.listo && Object.keys(p.sel || {}).length > 0;
// Quedan en el cuaderno para que cerrar la app no los borre: solo lo tocado, y el resto del estante se arma de nuevo
const guardaB = () => { const f = franja, antes = JSON.stringify(db.medias), o = {}; for (const [i, b] of Object.entries(borr)) o[i] = { sel: b.sel, E: b.E.filter(x => b.sel[x.k]) }; if (Object.keys(o).length) db.medias = o; else delete db.medias; if (JSON.stringify(db.medias) !== antes) { guardar(); franja = f; } };
const dejaB = () => { const p = P?.v === 'cli' ? P : P?.de; if (db && p?.sel && aMedias(p)) { borr[p.i] = { sel: p.sel, E: p.E, ult: p.ult }; guardaB(); } if (P?.v === 'pasar') guardaP(P); };
const leeB = () => { borr = {}; for (const [i, b] of Object.entries(db.medias && typeof db.medias === 'object' ? db.medias : {})) { if (!cl(i) || !Array.isArray(b?.E) || !b.sel) continue; const E = b.E.filter(x => x && typeof x.n === 'string' && x.k && Number.isInteger(x.u) && x.u > 0 && b.sel[x.k] > 0); if (E.length) borr[i] = { sel: Object.fromEntries(E.map(x => [x.k, b.sel[x.k]])), E: [...E, ...surtido(db, i, 11).filter(y => !E.some(x => x.k === y.k))] }; } };
const sumaB = p => p.E.reduce((a, x) => a + (p.sel[x.k] || 0) * (x.u || 0), 0);
const firmaG = () => { if (db && P?.firma && !db.tienda) { db.tienda = P.firma; guardar(); } };
function abrir(p) { firmaG(); if (p.v === 'cli' && !p.sel && !p.ed && borr[p.i]) Object.assign(p, borr[p.i]); if (oyendo) { callar(); pintar(); } const ya = !!P; cambio = performance.now(); if (p.cif) p.fresca = true; if (P && P !== p) P.alt = $('.pliego')?.scrollTop || 0; P = p; if (!ya) history.pushState({ p: 1 }, ''); clearTimeout(reloj); $('#aviso').innerHTML = ''; pliego(); if (p.alt) { $('.pliego').scrollTop = p.alt; p.alt = 0; } }
function cerrarTodo() { if (!P) return; firmaG(); cambio = performance.now(); P = null; $('#capa').innerHTML = ''; $('#app').inert = false; document.documentElement.classList.remove('hoja'); if (history.state?.p) history.back(); }
addEventListener('popstate', () => { if (P) { firmaG(); const p = P; if (vuelveA(p)) { P = null; return; } P = null; $('#capa').innerHTML = ''; $('#app').inert = false; document.documentElement.classList.remove('hoja'); pintar(); nada1(p); } });
// Escogiendo de quién es, cerrar regresa al vale; y un vale cerrado sin apuntar se puede recuperar
const alPadre = p => p.vol && (p.v === 'conf' || p.ed && !p.listo && JSON.stringify(p.sel) === p.sel0) ? fresco(p.vol) : p.v === 'precio' && p.b ? { v: 'busca', i: p.i, de: p.de, b: p.b } : p.v === 'msj' && p.de ? { v: 'cobrar' } : p.i && cl(p.i) && ['num', 'datos', 'msj'].includes(p.v) ? { v: 'cli', i: p.i } : null;
const vuelveA = p => { const a = alPadre(p); if (a) { setTimeout(() => { abrir(a); if (p.ed && p.camb) avisaP(p.camb, et('sinCambio')); }); return true; } if (p.paso) { setTimeout(() => { abrir(p); A.paganT('nose'); }); return true; } if (['precio', 'busca', 'cuantos'].includes(p.v) || ['papel', 'ver', 'mes', 'privacidad', 'licencias', 'anular', 'quien', 'fecha'].includes(p.v) && p.de) { setTimeout(() => abrir(p.de)); return true; } if (p.v !== 'quien' || !p.r) return false; setTimeout(() => confirmar(p.r)); return true; };
// Se escribió un nombre nuevo y no se le apuntó nada: no queda en la lista
const sobra = c => c.prueba && !c.tel && !db.movs.some(m => m.cid === c.id);
const guardaP = p => { const L = p.L.filter(l => l.n.trim() || l.q); if (L.length) db.pasando = L; else delete db.pasando; guardar(); return L.length; };
function nada1(p) { if (p.v === 'pasar' && guardaP(p)) return decir(et('pasaG'), [[t('volver'), () => A.pasar()]], 9000); if (p.v === 'cli' && !p.ed) { if (aMedias(p)) borr[p.i] = { sel: p.sel, E: p.E, ult: p.ult }; else delete borr[p.i]; guardaB(); filtro = p.q || ''; pintar(); } if (filtro && ['conf', 'varios', 'cual', 'total'].includes(p.v)) { filtro = ''; pintar(); } if (p.v === 'cli' && !Object.keys(p.sel || {}).length && cl(p.i) && sobra(cl(p.i))) { const c = cl(p.i); db.clientes = db.clientes.filter(x => x !== c); guardar(); pintar(); return decir(et('noGuardoC', { n: c.nombre }), [[t('guardarC'), () => { delete c.prueba; db.clientes.push(c); guardar(); pintar(); }]], 9000); } if (p.v === 'conf' && p.r.texto && !p.m && !p.padre || p.v === 'varios' || p.v === 'cual' && p.r.centavos || p.v === 'total' || aMedias(p) && !p.ed || p.v === 'cli' && p.ed && !p.listo && JSON.stringify(p.sel) !== p.sel0) decir(et(p.ed || p.m ? 'sinCambio' : 'noQuedo'), [[t('volver'), () => { cola2 = p.cola || []; abrir(p); }]], 9000); else franja?.(); }
function cierra1() { const p = P; if (p) p.cola = cola2; cola2 = []; if (!p) return; const a = alPadre(p); if (a) { abrir(a); if (p.ed && p.camb) avisaP(p.camb, et('sinCambio')); return; } if (p.paso) { P = p; return A.paganT('nose'); } if (['precio', 'busca', 'cuantos'].includes(p.v) || ['papel', 'ver', 'mes', 'privacidad', 'licencias', 'anular', 'quien', 'fecha'].includes(p.v) && p.de) return abrir(p.de); if (p.padre) return abrir({ v: 'varios', R: p.padre.R }); if (p.v === 'quien' && p.r) return confirmar(p.r); cerrarTodo(); pintar(); nada1(p); }
const alto = () => { const m = $('#mt'); if (m) { m.style.height = 'auto'; m.style.height = m.scrollHeight + 4 + 'px'; } };
// "7,50" es siete cincuenta, no 750
const lee = s => cent(s.replace(/[^\d.,]/g, ''));
// "1.250" y "1,250" son mil doscientos cincuenta; "12,50" es doce cincuenta
const cent = s => { s = String(s || '0').trim(); if (/^\d{1,3}(?:,\d{3})+\.\d{1,2}$/.test(s)) s = s.replace(/,/g, ''); else if (/^\d{1,3}(?:\.\d{3})+,\d{1,2}$/.test(s)) s = s.replace(/\./g, ''); return Math.round(parseFloat(/^\d{1,3}(?:[.,]\d{3})+$/.test(s) ? s.replace(/[.,]/g, '') : s.replace(/,(?=\d{1,2}$)/, '.')) * 100) || 0; };
const mide = x => /\b(libras?|kilos?|litros?|onzas?|metros?|yardas?|gal[oó]n(es)?|quintal(es)?|pounds?|meters?|yards?|gallons?|ounces?)\b|파운드|미터|리터|킬로/i.test(x?.n || '') || /\b(cable|alambre|tela|manguera|queso|carne|pollo|wire|cloth|hose|cheese|meat|chicken)\b/i.test(x?.n || '');
const teclado = () => `<div class="tec">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '<'].map(k => k === '.' && P.v === 'cuantos' && !mide(P.x) ? '<span></span>' : `<button class="num" data-a="tec" data-i="${k}" aria-label="${k === '<' ? et('borraB') : k}">${k === '<' ? IC.del.replace('<svg', '<svg width="26"') : k}</button>`).join('')}</div>`;
const cifra = () => `<div class="cif num ${P.cif ? '' : 'vac'}" id="cif">${P.cif ? (P.v === 'cuantos' ? '' : 'Q') + e(P.cif.replace(/^\d+/, n => n.replace(/\B(?=(\d{3})+$)/g, ','))) : P.v === 'cuantos' ? '0' : 'Q0'}</div>${P.mal ? `<div class="aviso">${et(P.v === 'precio' ? 'aComo' : P.v === 'num' && P.tipo === 'pago' ? 'cuantoP' : 'ponCant')}</div>` : ''}`;
const cab = (a, b = '') => `<div class="ph"><div><h2>${a}</h2>${b}</div><button class="ico" data-a="cerrar" aria-label="${et('cerrar')}">${IC.x}</button></div>`;
function pliego() { $('#app').inert = !!P; document.documentElement.classList.toggle('hoja', !!P); if (P) $('#capa').innerHTML = `<div class="velo"><div class="pliego p-${P.v}" role="dialog" aria-modal="true">${V[P.v]()}</div></div>`; const u = P?.ult && $('.lleva .ult'); if (u) u.parentNode.scrollTop = u.offsetTop - u.parentNode.offsetTop - 24; alto(); }
// Lo que un cuaderno de papel no dice: desde cuándo debe y en cuántos días suele pagar
const tarda = (c, antes = '. ') => { const n = K.sueleTardar(db, c.id); return n === null ? '' : antes + et(n ? n === 1 ? 'tarda1' : 'tarda' : 'tarda0', { n }); };
// De una cuenta pasada del cuaderno solo se sabe que ya se debía ese día
const antesDe = c => { const x = K.debeDesde(db, c.id), m = x && db.movs.find(m => m.cid === c.id && m.t === x && !m.anulado); return m?.antes ? et('desdeAntes', { d: fcorta(x) }) : ''; };
const desde = c => { const a = antesDe(c); if (a) return a; const n = Math.round((K.hoy0() - K.hoy0(new Date(K.debeDesde(db, c.id)))) / K.DIA); return n > 1 ? et('viejo', { n }) : ''; };
const hora = x => { const d = new Date(x); return db.idioma === 'en' ? local(x, { hour: 'numeric', minute: '2-digit' }).replace(/^.*?, /, '') : `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
function barras(W, i = W.length - 1) {
  const max = Math.max(...W.map(w => w.q), 1);
  return `<h2 class="titulo">${et('semT')}</h2><div class="lee"><b class="num">${Q(W[i].q)}</b> <span class="sub">${i === W.length - 1 ? et('hoy') : fcorta(W[i].t)}</span></div><div class="barras">${W.map((w, k) => `<button data-a="semana" data-i="${k}" class="${k === i ? 'si' : ''}" aria-label="${k === W.length - 1 ? et('hoy') : fcorta(w.t)}: ${Q(w.q)}"><i style="height:${db.oculto ? 50 : Math.max(2, Math.round(w.q / max * 100))}%"></i></button>`).join('')}</div><div class="eje"><span>${fcorta(W[0].t)}</span><span>${et('hoy')}</span></div>`;
}
const V = {
  hoy() {
    const h = K.hoy0(), d = P.dia || h, aj = db.movs.filter(m => (m.ajuste || m.inicial) && !m.anulado && K.hoy0(new Date(m.t)) === d), M0 = K.delDia(db, d).filter(m => !m.ajuste), M = [...M0, ...aj], r = { fio: 0, cobro: 0 }, a = K.otroDia(db, d, -1), z = d < h ? K.otroDia(db, d, 1) || h : 0; const ido = (db.idos || []).filter(m => K.hoy0(new Date(m.t)) === d); for (const m of [...M0, ...ido]) if (m.tipo === 'fio') r.fio += m.c; else if (!m.devol) r.cobro += m.c;
    return cab(et(d === h ? 'hoyT' : 'eseDia')) + (a || z ? `<div class="cualmes"><button class="ico" data-a="otroD" data-i="${a}" ${a ? '' : 'disabled'} aria-label="${et('diaAntes')}">${IC.va.replace('<svg', '<svg style="transform:scaleX(-1)"')}</button><label class="salta"><b>${d === h ? et('hoy') : e(diaF(d))}</b><input id="dd" type="date" max="${iso(h)}" value="${iso(d)}" aria-label="${et('otroDia')}"></label><button class="ico" data-a="otroD" data-i="${Math.min(z, h)}" ${z ? '' : 'disabled'} aria-label="${et('diaSigue')}">${IC.va}</button></div>` : '') + `<ul class="cuenta">${[[t('fiado'), Q(r.fio), 'rojo'], [t('cobrado'), Q(r.cobro), 'verde']].map(([a, b, c]) => `<li><span>${e(a)}</span><span class="mon num ${c}">${b}</span></li>`).join('')}</ul>${ido.length ? `<p class="chico">${et('deIdos')}</p>` : ''}`
      + (M.length ? `<ul class="libro">${M.map(m => `<li><button class="fila" data-a="ver" data-i="${e(m.id)}"><span class="fe">${hora(m.t)}</span><span class="cu"><span class="nom">${e(cl(m.cid)?.nombre)}</span><span class="sub">${e(queEs(m))}</span>${m.sinClave ? `<span class="sub falta">${et('sinClave')}</span>` : ''}</span><span class="mon num ${m.tipo === 'fio' ? '' : 'verde'}">${m.tipo === 'fio' ? '' : '-'}${Q(m.c)}</span></button></li>`).join('')}</ul>${aj.length ? `<p class="chico">${et('ajusteD')}</p>` : ''}` : ido.length ? '' : `<p>${et(d === h ? 'hoyV' : 'diaV')}</p>`)
      + `<button class="bt" style="margin-top:16px" data-a="mes">${et('mesT')}${AD.hay() ? `<span class="sub">${et('mesS')}</span>` : ''}</button>`;
  },
  clave() { return cab(et(P.uno ? 'claveR' : 'claveN')) + (P.no ? `<div class="aviso">${et('claveNo')}</div>` : '') + puntos() + pinpad() + `<p class="chico">${et('claveS')}</p>`; },
  olvide() { return cab(et('olvide')) + `<p>${llave?.quitar ? et('olvideYa', { d: hora(llave.quitar) + ', ' + fcorta(llave.quitar) }) : et('olvideS')}</p>${llave?.quitar ? `<button class="bt v" style="margin-top:14px" data-a="cerrar">${et('listo')}</button>` : ''}<div class="dos" ${llave?.quitar ? 'style="display:none"' : ''}><button class="bt" data-a="cerrar">${et('cancelar')}</button><button class="bt v" data-a="olvideSi">${et('olvideB')}</button></div>`; },
  cual() { const r = P.r; return cab(et(r.opciones.length > 1 && r.nombre ? 'cualDe' : 'cual', { n: r.nombre || '' }), `<span class="gr num ${r.tipo === 'fio' ? 'rojo' : 'verde'}">${r.centavos ? `${r.tipo === 'fio' ? et('fio') : et('pagoB')} ${K.dinero(r.centavos)}` : ''}</span><span class="sub">${e(r.concepto)}</span>`) + `<ul class="libro">${r.opciones.map(c => `<li><button class="fila" data-a="elige" data-i="${e(c.id)}">${inicial(c)}<span class="cu nom">${e(c.nombre)}</span><span class="mon num">${saldoT(K.saldo(db, c.id))}</span></button></li>`).join('')}</ul><button class="bt" style="margin-top:12px" data-a="otro">${et('otro')}</button>`.replace('class="bt" style="margin-top:12px"', 'class="liga"'); },
  conf() {
    const r = P.r, c = r.cliente, s = (c ? K.saldo(db, c.id) : 0) - (P.m ? P.m.tipo === 'fio' ? P.m.c : -P.m.c : 0), m = cent(P.cif), d = r.tipo === 'fio' ? s + m : s - m, J = r.items?.filter(i => i.j) || [], x = r.porA && !r.otro && r.items.find(i => i.u && i.a) || (P.el >= 0 && r.items?.[P.el]?.j ? r.items[P.el] : J.length === 1 && !r.otro && !r.falta ? J[0] : null), junto = P.junto ?? !!x?.j; if (x) P.el = r.items.indexOf(x);
    const e0 = K.dinero, avisos = P.m ? '' : (P.duda ? `<div class="aviso" ${P.duda === 'fue' ? 'style="visibility:hidden"' : ''}>${et(r.vuelto ? 'revisaV' : 'revisaM')}</div>` : '') + (r.futura ? `<div class="aviso">${et('futura')}</div>` : '') + (r.falta ? `<div class="aviso falP">${et('faltaP')}</div>` : '') + (r.dijoQueda && !cerrada && d !== r.dijoQueda ? `<div class="aviso">${et('dijoQ', { q: e0(r.dijoQueda), d: d > 0 ? e0(d) : 'Q0' })}</div>` : '');
    const sigue = !P.m && !P.padre && cola2[0] ? `<p class="sub">${et('luego', { n: cola2[0].cliente?.nombre || cola2[0].nombre || cola2[0].concepto || '' })}</p>` : '';
    const oido = r.texto && !P.m ? `<p class="oido">“${e(r.texto)}”</p>` : '', cp = !P.m && r.tipo === 'fio' && !cerrada && !c && !r.vieja ? `<div class="campo">${et('cuandoPaga')}</div><div class="fich tresf">${['quincena', 'mes', 'semana'].map(k => `<button data-a="pagaR" data-i="${k}" class="${r.paga === k ? 'si' : ''}">${et(k)}</button>`).join('')}</div>${r.paga && !db.avisos ? `<p class="chico">${et('avisaS')}</p>` : ''}` : '';
    const dia = [r.hace ? t('fueD', { d: cuando(cuandoFue(r)) }) : '', r.promete ? t('pagaD', { d: fcorta(K.hoy0() + r.promete * K.DIA + 36e5) }) : ''].filter(Boolean).join('. ');
    const pie = `<div class="dos">${P.editar || P.m ? `<button class="bt" data-a="cerrar">${et('cancelar')}</button>` : `<button class="bt" data-a="editar">${et('cambiar')}</button>`}<button class="bt v" data-a="apuntar">${et(P.m || P.padre ? 'guardar' : 'apuntar')}</button></div>`;
    if (!P.editar) return cab(et(P.m ? 'corrigeT' : 'bienT'), P.m ? `<span class="sub">${et('decia', { q: K.dinero(P.m.c) })}</span>` : c ? '' : `<span class="nuevoC">${et('nuevoC')}</span>`)
      + oido + sigue + avisos + valeH({ dia, devol: r.devol, pide: r.falta, nombre: c?.nombre || r.nombre, items: r.items, nota: r.concepto, c: m, tipo: r.tipo, grande: true, queda: cerrada ? undefined : d })
      + (x ? `<div class="fich">${[1, 0].map(k => `<button data-a="cadaUno" data-i="${k}" class="${+!junto === k ? 'si' : ''}">${et(k ? 'cadaU' : 'porTodo', { q: K.dinero(x.j || x.u) })}</button>`).join('')}</div>` : '')
      + (r.otro ? `<div class="aviso">${r.otro.ant ? et('antesC', { n: r.otro.ant, q: K.dinero(r.otro.u) }) : et(r.otro.todo ? 'cualT' : 'cualQ', { q: K.dinero(r.otro.todo || 0) })}</div><div class="fich">${[r.centavos, r.otro.centavos].sort((a, b) => a - b).map(q => `<button data-a="otroM" data-i="${q}" class="${q === r.centavos && !r.otro.pide ? 'si' : ''}">${r.otro.todo ? et(q === r.otro.todo ? 'esTodo' : 'esCosa', { n: r.otro.cosa, q: K.dinero(r.otro.todo), t: K.dinero(q) }) : K.dinero(r.otro.ant ? q === r.otro.seria ? r.otro.u : r.otro.dice : q)}</button>`).join('')}</div>` : '')
      + (r.tipo === 'fio' && !P.m && r.items?.some(y => y.antes) ? `<div class="fich">${[0, 1].map(k => `<button data-a="paraT" data-i="${k}" class="${+!!r.todos === k ? 'si' : ''}">${et(k ? 'desdeYa' : 'soloHoy')}</button>`).join('')}</div>` : '')
      + tope(c, r.tipo, m) + cp + pie + (P.m || P.padre ? '' : `<button class="liga ${r.parecido ? 'fuerte' : ''}" data-a="quien">${c ? et('noEs', { n: c.nombre }) : et('yaCliente')}</button>`);
    return cab(c ? e(c.nombre) : r.nombre ? e(r.nombre) : et('faltaN'), `<span class="sub">${P.m ? et('decia', { q: K.dinero(P.m.c) }) : c ? cerrada ? '' : s > 0 ? et('yaDebia', { q: Q(s) }) + tarda(c) : s < 0 ? et('teniaF', { q: Q(-s) }) : tarda(c, '') : et('nuevoC')}</span>`)
      + (P.m ? '' : oido + sigue) + (c ? '' : `<label class="campo">${et('nombre')}<input id="cn" value="${e(r.nombre)}" autocomplete="off" autocapitalize="words"></label><div id="sg">${sugiere()}</div>`)
      + avisos + `<div class="fich"><button data-a="tipo" data-i="fio" class="${r.tipo === 'fio' ? 'si' : ''}">${et('fio')}</button><button data-a="tipo" data-i="pago" class="${r.tipo === 'pago' ? 'si' : ''}">${et('pagoB')}</button></div>`
      + (porCosas(r) ? cosasH(r) : cifra() + teclado()) + (r.tipo === 'fio' && !porCosas(r) ? `<label class="campo">${et('que')}<input id="cq" value="${e(r.concepto)}" autocomplete="off"></label>` : '') + `<div class="sub resto" id="qd">${m && !cerrada && !P.padre ? quedaT(d) : ''}</div>${cerrada ? '' : tope(c, r.tipo, m)}${P.m?.id && !P.padre ? `<button class="liga" data-a="deOtra" data-i="${e(P.m.id)}">${et('deOtra')}</button>` : ''}` + pie.replace('"dos"', '"dos fijo"');
  },
  // Varias cosas en una frase: cada vale se puede tocar para cambiarlo antes de apuntar
  varios() { const S = {}; return cab(et('variosT', { n: P.R.length })) + `<p class="oido">“${e(P.R[0].texto || '')}”</p>` + P.R.map((r, i) => { const k = r.cliente?.id || norm(r.nombre); S[k] = (S[k] ?? (r.cliente ? K.saldo(db, k) : 0)) + (r.tipo === 'fio' ? r.centavos : -r.centavos); return `<button class="toca" data-a="uno" data-i="${i}" aria-label="${et('cambiar')}">${valeH({ nombre: r.cliente?.nombre || r.nombre, items: r.items, nota: r.concepto, c: r.centavos, tipo: r.tipo, grande: true, queda: cerrada ? undefined : S[k], devol: r.devol, dia: r.cliente || exacto(r.nombre) ? '' : t('nuevoC') })}<span class="lapiz">${et('cambiar')}</span></button>`; }).join('') + `<div class="dos fijo"><button class="bt" data-a="cerrar">${et('cancelar')}</button><button class="bt v" data-a="variosSi">${et('apuntarT')}</button></div>`; },
  total() { const r = P.r, s = K.saldo(db, r.cliente.id), q = K.dinero(r.centavos); return cab(e(r.cliente.nombre), `<span class="sub">${s > 0 ? et('yaDebia', { q: Q(s) }) : et('teniaF', { q: Q(-s) })}</span>`) + `<p class="oido">“${e(r.texto || '')}”</p><div class="dosop"><button data-a="totalSi"><b>${et('enTotal', { q })}</b><span class="sub">${et('enTotalS')}</span></button><button data-a="sumaSi"><b>${et('esMas', { q })}</b><span class="sub">${et('esMasS', { q: Q(s + r.centavos) })}</span></button></div>`; },
  arregla() { return cab(P.q ? et('cualArregloQ', { q: K.dinero(P.q) }) : et('cualArreglo'), P.c ? `<span class="sub">${e(P.c.nombre)}</span>` : '') + `<ul class="libro">${P.L.map(i => db.movs.find(m => m.id === i)).filter(Boolean).map(m => `<li><button class="fila" data-a="arreglaM" data-i="${e(m.id)}"><span class="fe">${fcorta(m.t)}</span><span class="cu"><span class="nom">${e(P.c ? queEs(m) : cl(m.cid).nombre)}</span>${P.c ? '' : `<span class="sub">${e(queEs(m))}</span>`}</span><span class="mon num ${m.tipo === 'fio' ? '' : 'verde'}">${m.tipo === 'fio' ? '' : '-'}${Q(m.c)}</span></button></li>`).join('')}</ul>`; },
  quien() { return cab(et('deQuien')) + `<label class="campo" style="margin-top:4px"><input id="qb" value="${e(P.b || '')}" placeholder="${et('nombre')}" aria-label="${et('nombre')}" autocomplete="off" autocapitalize="words"></label><div id="ql">${quienes()}</div>`; },
  fecha() { const m = db.movs.find(x => x.id === P.m), k = Math.round((K.hoy0() - K.hoy0(new Date(m.t))) / K.DIA); return cab(et('cambiaF'), `<span class="sub">${e(cl(m.cid).nombre)}, ${K.dinero(m.c)}</span>`) + `<div class="dias">${[0, 1, 2, 3, 4, 5, 6].map(d => `<button data-a="fechaSi" data-i="${d}" class="${d === k ? 'si' : ''}"><b>${d === 0 ? et('hoy') : d === 1 ? et('ayer') : e(diaSem(K.hoy0() - d * K.DIA + 36e5))}</b><span>${fcorta(K.hoy0() - d * K.DIA + 36e5)}</span></button>`).join('')}</div><label class="campo">${et('otroDia')}<input id="fx" type="date" max="${iso(Date.now())}" value="${iso(m.t)}"></label><div id="fe"></div><button class="bt v" style="margin-top:14px" data-a="fechaOtra">${et('guardar')}</button>`; },
  unir() { const o = cl(P.o), c = cl(P.i); return cab(et('unirT', { n: o.nombre })) + `<p>${et('unirS', { q: saldoT(K.saldo(db, o.id) + K.saldo(db, c.id)) })}</p><button class="bt v" style="margin-top:14px" data-a="unirSi">${et('unirSi')}</button><button class="bt" style="margin-top:10px" data-a="unirNo">${et('unirNo')}</button>`; },
  cli() {
    const c = cl(P.i), s = K.saldo(db, c.id), M = K.movsDe(db, c.id).reverse(), E = estante(), I = armado(), tot = I.reduce((a, x) => a + x.c, 0);
    return `<div class="quien">${inicial(c)}<div><h2>${e(c.nombre)}</h2><span class="sub">${[c.limite && s > 0 ? et(s >= c.limite ? 'yaLimite' : 'quedaLim', { q: K.dinero(s >= c.limite ? c.limite : c.limite - s) }) : '', s > 0 ? desde(c) : '', s > 0 && c.promesa ? et(K.hoy0(new Date(c.promesa)) < K.hoy0() ? 'promesaV' : 'pagaD', { d: fcorta(c.promesa) }) : '', tarda(c, '')].filter(Boolean).join('. ')}</span></div><button class="ico" data-a="cerrar" aria-label="${et('cerrar')}">${IC.x}</button></div>${P.nota ? `<div class="aviso">${e(P.nota)}</div>` : ''}
      ${P.ed ? `<div class="aviso calma">${et('corrigeT')}. ${et('decia', { q: K.dinero(db.movs.find(m => m.id === P.ed).c) })}</div>` : ''}${P.ed || !M.length ? '' : `<div class="debe">${M.length ? `<div>${s > 0 ? `<span class="lede">${et('debeL')}</span>` : ''}<span class="gr num ${s > 0 ? 'rojo' : 'verde'}">${s > 0 ? Q(s) : s < 0 ? `${Q(-s)} ${et('aFavor')}` : et('alDia')}</span></div>` : ''}<div class="tres">${s > 0 ? `<button data-a="recordar" data-i="${e(c.id)}">${IC.wa}${et('recordar')}</button>` : ''}${M.length ? `<button data-a="cuenta">${IC.hoja}${et('cuenta')}</button>` : ''}<button data-a="datos">${IC.per}${et('datos')}</button></div></div>`}
      ${!P.ed && (P.giroV || !db.giro && db.movs.filter(m => m.tipo === 'fio' && !m.inicial && !m.anulado).length < 1) ? `<div class="giro" role="group" aria-label="${et('queVende')}"><span>${et('queVende')}</span>${Object.keys(GIROS).map(k => `<button data-a="giro" data-i="${k}" class="${(db.giro || 'tienda') === k ? 'si' : ''}">${et('giro' + k)}</button>`).join('')}</div>` : ''}<h3>${et('toqueQ')}</h3><div class="est">${E.map(x => { const k = P.sel[x.k] || 0; return `<div class="${k ? 'si' : ''}"><button data-a="toma" data-i="${e(x.k)}"><span>${e(corto(x, E))}</span><b class="num">${x.u ? K.dinero(x.u) : `<small>${ejemploU(x.k) ? `¿${K.dinero(ejemploU(x.k))}?` : et('sinPrecio')}</small>`}</b></button>${k ? `<i class="van num" aria-hidden="true">${k}</i>` : ''}</div>`; }).join('')}<div><button class="otra" data-a="otraCosa"><span>${et('otraCosa')}</span></button></div></div>
      ${P.ed ? `<button class="liga" data-a="deOtra" data-i="${e(P.ed)}">${et('deOtra')}</button>` : M.length ? '' : `<button class="liga" data-a="datos">${et('datos')}</button>`}`
      + (M.length && !P.ed ? `<h3>${et('historial')}</h3><ul class="libro">${M.slice(0, 60).map((m, i) => `<li><button class="fila" data-a="ver" data-i="${e(m.id)}"><span class="fe">${i && fcorta(M[i - 1].t) === fcorta(m.t) ? '' : fcorta(m.t)}</span><span class="cu"><span class="nom">${e(queEs(m))}</span></span><span class="mon num ${m.tipo === 'fio' ? '' : 'verde'}">${m.tipo === 'fio' ? '' : '-'}${Q(m.c)}</span></button></li>`).join('')}</ul>` : '')
      + (tot ? `<div class="fijo">${tope(c, 'fio', tot)}${I.length > 3 ? `<div class="cuantas">${et('cuantas', { n: I.length })}</div>` : ''}<div class="lleva">${I.map(x => `<div${x.k === P.ult ? ' class="ult"' : ''}><button class="ico" data-a="deja" data-i="${e(x.k)}" aria-label="${et('quitar')} ${e(x.n)}">${IC.menos}</button>${x.van ? `<button class="cua num" data-a="cuantos" data-i="${e(x.k)}" aria-label="${et('cuantosL', { n: x.nom })}: ${x.van}">${x.van}</button>` : ''}<button data-a="aComo" data-i="${e(x.k)}" aria-label="${e(x.n)}, ${et('cambiar')}"><span>${e(may(x.van ? x.nom : x.n))}</span><b class="num pre">${K.dinero(x.c)}</b></button></div>`).join('')}</div><div class="dos"><button class="bt" data-a="${P.ed ? 'cerrar' : 'nada'}">${et('cancelar')}</button><button class="bt v" data-a="llevaSi">${conQ(P.ed ? 'guardar' : 'apuntar', K.dinero(tot))}</button></div></div>` : P.ed ? `<div class="dos fijo"><button class="bt" data-a="cerrar">${et('cancelar')}</button><button class="bt r" data-a="anular" data-i="${e(P.ed)}">${et('anular')}</button></div>` : `<div class="dos fijo"><button class="bt" data-a="nuevo" data-i="fio">${et('soloC')}</button><button class="bt" data-a="nuevo" data-i="pago">${et('recibe')}</button></div>`);
  },
  busca() { return cab(et('otraCosa'), `<span class="sub">${e(cl(P.i).nombre)}</span>`) + `<label class="campo bq"><input id="bq" value="${e(P.b)}" placeholder="${et('buscaQ')}" aria-label="${et('buscaQ')}" autocomplete="off" enterkeyhint="done"></label><div id="br">${hallados()}</div>`; },
  precio() {
    const nv = P.k && !P.b && !P.x.solo; return cab(P.k ? (nv ? `<span class="ed" contenteditable="plaintext-only" role="textbox" data-nk aria-label="${et('nombreC')}" spellcheck="false">${e(nombreE({ ...P.x, n: P.nk || P.x.n }))}</span>` : e(nombreE(P.x))) + (P.q > 1 ? ` <span class="por num">× ${P.q}</span>` : '') : et('otraCosa'), P.k ? `<span class="sub">${P.x.u ? (P.q > 1 ? et('cadaP') + '. ' : '') + et('teniaP', { q: K.dinero(P.x.uT || P.x.u) }) : et(P.q > 1 ? 'aComoU' : 'aComo')}${!P.b && ejemploU(P.k) ? ' ' + et('esEjemplo') : ''}</span>` : '') + (P.k ? '' : `<label class="campo">${et('que')}<input id="cq" value="${e(P.que)}" autocomplete="off"></label>`) + cifra() + teclado() + (P.k && !P.x.fijo && !P.b && !P.de.ed ? `<button class="liga" data-a="quitaC">${et('quitaC')}</button>` : '') + (P.x?.u && !P.x.nuevoP ? `<div class="dos fijo"><button class="bt" data-a="precioSi" data-i="todos">${et('desdeYa')}</button><button class="bt v" data-a="precioSi" data-i="solo">${et('soloHoy')}</button></div>` : `<div class="dos fijo una1"><button class="bt v" data-a="precioSi">${et('listo')}</button></div>`);
  },
  cuantos() { return cab(e(nombreE(P.x)), `<span class="sub">${et('cuantosS')}</span>`) + cifra() + teclado() + `<div class="dos fijo una1"><button class="bt v" data-a="cuantosSi">${et('listo')}</button></div>`; },
  num() {
    const c = cl(P.i), s = K.saldo(db, c.id), pago = P.tipo === 'pago', m = cent(P.cif);
    return cab(et(pago ? 'pagoDe' : 'fiadoA', { n: c.nombre }), `<span class="sub">${s > 0 ? et('yaDebia', { q: Q(s) }) : s < 0 ? et('teniaF', { q: Q(-s) }) : ''}</span>`) + cifra() + (pago && s > 0 ? `<div class="fich"><button data-a="todo" class="${m === s ? 'si' : ''}">${et('todo')} <b class="num">${Q(s)}</b></button></div>` : '') + teclado()
      + (pago ? '' : `<label class="campo">${et('que')}<input id="cq" value="${e(P.que)}" autocomplete="off"></label>`) + `<div class="resto ${pago && s > 0 && m > s ? 'ojo' : ''}">${m ? quedaT(pago ? s - m : s + m) : ''}</div>` + (m ? tope(c, P.tipo, m) : '') + `<div class="dos fijo una1"><button class="bt v" data-a="mov">${m ? conQ('apuntar', et(pago ? 'pagoM' : 'fioM', { q: K.dinero(m) })) : et('apuntar')}</button></div>`;
  },
  ver() { const m = db.movs.find(x => x.id === P.m), d = datosV(m); delete d.queda; return cab(fcorta(m.t) + ', ' + hora(m.t)) + (h => db.oculto ? h.replace(/Q\d[\d.,]*/g, 'Q•••') : h)(valeH({ ...d, grande: true })) + `<div class="dos"><button class="bt" data-a="cambia">${et('cambiar')}</button><button class="bt v" data-a="mandaV">${et('mandar')}</button></div>${m.corr ? `<p class="chico">${et('corregido', { d: fcorta(m.corr), q: K.dinero(m.era) })}</p>` : ''}${m.sinClave ? `<p class="chico">${et('sinClave')}</p>` : ''}<div class="ops"><button data-a="fecha" data-i="${e(m.id)}">${et('cambiaF')}</button><button data-a="deOtra" data-i="${e(m.id)}">${et('deOtra')}</button><button class="rojo" data-a="anular" data-i="${e(m.id)}">${et('anular')}</button></div>`; },
  papel() { return cab(e(P.c.nombre)) + `<img class="papel" src="${P.img}" alt=""><button class="bt v" data-a="compartir">${IC.wa}${et('mandar')}</button>${enEs()}`; },
  cobrar() {
    const L = K.tocaHoy(db), h = K.hoy0(), ya = db.clientes.filter(c => (c.aviso || 0) >= h && K.saldo(db, c.id) > 0 && !L.some(x => x.c === c));
    const fila = (c, q, por, hecho) => `<li class="fila ${hecho ? 'hecho' : ''}">${inicial(c)}<button class="cu" data-a="cli" data-i="${e(c.id)}"><span class="nom">${e(c.nombre)}</span><span class="sub">${por}</span></button><b class="mon num">${Q(q)}</b><button class="wa" data-a="recordar" data-i="${e(c.id)}" aria-label="${et('escribir')}">${IC.wa}</button></li>`;
    return cab(et('cobrar')) + `<ul class="libro">${L.map(x => fila(x.c, x.s, et(x.por === 'viejo' ? 'viejoC' : x.por, { n: x.dias, d: x.f ? `${diaF(x.f)}` : '' }))).join('')}${ya.map(c => fila(c, K.saldo(db, c.id), et('yaEscribio'), true)).join('')}</ul>`;
  },
  anular() { const m = db.movs.find(x => x.id === P.m); return cab(et('anularP'), `<span class="sub">${e(cl(m.cid).nombre)}. ${et(m.ajuste ? 'ajuste' : m.tipo === 'pago' ? 'pagoB' : 'fio')}</span><span class="gr num">${K.dinero(m.c)}</span><span class="sub">${e(m.nota)} ${fcorta(m.t)}</span>`) + `<div class="dos"><button class="bt" data-a="${P.de ? 'cerrar' : 'ver'}" data-i="${e(m.id)}">${et('cancelar')}</button><button class="bt r" data-a="anularSi">${et('anular')}</button></div>`; },
  datos() {
    const c = cl(P.i), pr = c.promesa ? new Date(c.promesa - new Date(c.promesa).getTimezoneOffset() * 6e4).toISOString().slice(0, 10) : '';
    return cab(et('datos')) + (P.nota ? `<div class="aviso">${e(P.nota)}</div>` : '') + `<form id="fd"><label class="campo">${et('nombre')}<input id="dn" value="${e(P.nom ?? c.nombre)}" required autocomplete="off"></label><label class="campo">${et('tel')}<input id="dt" type="tel" inputmode="tel" value="${e(c.tel)}" placeholder="5555 1234" autocomplete="off"></label>
    <div class="campo">${et('cuandoPaga')}</div><div class="fich">${['quincena', 'mes', 'semana', 'nose'].map(k => `<button type="button" data-a="paga" data-i="${k}" class="${(P.paga || c.paga || 'nose') === k ? 'si' : ''}">${et(k)}</button>`).join('')}</div>
    <details ${c.promesa || c.limite ? 'open' : ''}><summary>${et('mas')}</summary><label class="campo">${et('prometio')}<input id="dp" type="date" value="${pr}"></label><label class="campo">${et('limiteL')}<input id="dl" inputmode="decimal" value="${c.limite ? c.limite / 100 : ''}" placeholder="Q200"></label></details>
    <button class="bt v" style="margin-top:16px">${et('guardar')}</button></form><button class="bt t" data-a="borrar">${et('borrar')}</button>`;
  },
  borrar() { const c = cl(P.i); return cab(et('borrarS', { n: c.nombre }), `<span class="gr num ${K.saldo(db, c.id) > 0 ? 'rojo' : 'verde'}">${saldoT(K.saldo(db, c.id))}</span>`) + `<div class="dos"><button class="bt" data-a="cli" data-i="${e(c.id)}">${et('cancelar')}</button><button class="bt r" data-a="borrarSi">${et('borrar')}</button></div>`; },
  msj() {
    const c = cl(P.i); P.txt ??= K.mensaje(db, c, P.cual);
    return cab(e(c.nombre))
      + `<textarea class="msj" id="mt" lang="es" aria-label="WhatsApp">${e(P.txt)}</textarea>`
      + (db.tienda ? '' : `<label class="campo">${et('faltaTienda')}<input id="mti" value="${e(P.firma)}" autocomplete="off" maxlength="70" placeholder="Tienda Rosita"></label>`) + `<button class="bt v" style="margin-top:12px" data-a="mandar">${IC.wa}${et('abrirW')}</button>` + (K.telefono(c.tel) ? '' : `<label class="campo">${et('faltaTel')}<input id="mn" type="tel" inputmode="tel" value="${e(P.nt)}" placeholder="${et('eligeW')}" autocomplete="off"></label>`) + enEs();
  },
  pasar() {
    const n = P.L.filter(vale).length;
    if (P.paso) return cab(et('pagan')) + `<p style="margin:0 0 8px">${et('pagan1')}</p><div class="ops">${['quincena', 'mes', 'semana', 'nose'].map(k => `<button data-a="paganT" data-i="${k}">${et(k)}</button>`).join('')}</div><p class="chico">${et('paganS')}</p>`;
    return cab(et('pasar')) + (P.foto ? `<img class="foto" src="${e(P.foto)}" alt="">` : `<p class="chico" style="margin:0">${et('pasarS')}</p>`)
      + (P.leyendo ? `<p><b>${et('leyendo')}</b></p>` : '') + (P.malo ? `<div class="aviso">${et('sinLeer')}</div>` : P.foto && !P.leyendo ? `<b>${et('revise')}</b>` : '')
      + `<div class="dos"><button class="bt" data-a="dictar">${IC.mic}${P.oye ? et('escucho') : et('dictar')}</button><button class="bt" data-a="fotoCuad">${IC.foto}${et('foto')}</button></div><p class="chico">${et('dictarS')}</p>`
      + `<div id="ls">${P.L.map((l, i) => linea(l, i)).join('')}</div><div class="dos fijo una1"><button class="bt v" data-a="agregar">${et('agregar', { n })}</button></div>`;
  },
  ajustes() {
    return cab(et('ajustes')) + `<div class="campo">${et('idioma')}</div><div class="fich">${idiomas()}</div><label class="campo">${et('tienda')}<input id="at" value="${e(db.tienda)}" maxlength="70" autocomplete="off"></label><div class="giro" role="group" aria-label="${et('queVende')}"><span>${et('queVende')}</span>${Object.keys(GIROS).map(k => `<button data-a="giro" data-i="${k}" class="${(db.giro || 'tienda') === k ? 'si' : ''}">${et('giro' + k)}</button>`).join('')}</div>
    <label class="inter"><span>${et('avisosL')}</span><input type="checkbox" id="av" ${db.avisos ? 'checked' : ''}></label>
    <label class="inter"><span>${et('clave')}<span class="sub">${et('claveS')}</span></span><input type="checkbox" id="cv" ${llave ? 'checked' : ''}></label>
    ${N()?.Filesystem ? `<label class="inter"><span>${et('nubeT')}<span class="sub">${et('nubeC')}</span></span><input type="checkbox" id="nu" ${db.nube ? 'checked' : ''}></label>` : ''}
    <div class="ops"><button data-a="pasar">${et('pasar')}</button><button data-a="mes">${et('mesT')}${AD.hay() ? `<span class="sub">${et('mesS')}</span>` : ''}</button><button data-a="respaldo">${et('respaldo')}<span class="sub">${et('respaldoS')}</span></button><button data-a="restaurar">${et('restaurar')}</button></div><p class="chico">${et(db.nube ? 'privadoN' : 'privado')}</p><div class="ligas"><button class="liga" data-a="privacidad">${et('privacidad')}</button><button class="liga" data-a="licencias">${et('licencias')}</button></div><p class="chico">${et('gratis')}</p>`;
  },
  cierre() {
    const r = K.resumen(db), ya = new Set(K.tocaHoy(db).map(x => x.c.id)), M = K.tocaHoy(db, Date.now() + K.DIA).filter(x => !ya.has(x.c.id)), m = M.length;
    const ra = (Math.round((K.hoy0() - K.hoy0(new Date(db.cerrado || 0))) / K.DIA) <= 2 ? db.racha || 0 : 0) + ((db.cerrado || 0) < K.hoy0() ? 1 : 0);
    const med = Object.keys(borr).filter(i => cl(i));
    return cab(et('hoyT')) + (med.length ? `<div class="aviso">${et('medias')}</div><ul class="libro">${med.map(i => `<li><button class="fila" data-a="cli" data-i="${e(i)}">${inicial(cl(i))}<span class="cu nom">${e(cl(i).nombre)}</span><span class="mon num">${Q(sumaB(borr[i]))}</span></button></li>`).join('')}</ul>` : '') + `<p class="frase">${med.length && K.frase(db)[0] === 'frTodo' ? '' : db.oculto && K.frase(db)[0] === 'frBaja' ? et('frTodo') : et(...K.frase(db))}</p>${ra > 1 ? `<p class="racha">${et('racha', { n: ra })}</p>` : ''}<ul class="cuenta">${[[t('fiado'), Q(r.fio), 'rojo'], [t('cobrado'), Q(r.cobro), 'verde'], ...(K.trasMensaje(db) ? [[t('trasMes'), Q(K.trasMensaje(db)), 'verde']] : []), [t('leDeben'), Q(r.total), '']].map(([a, b, c]) => `<li><span>${e(a)}</span><span class="mon num ${c}"><span>${b}</span></span></li>`).join('')}</ul>${m ? `<p class="chico">${et('manana', { n: lista3(M.map(x => x.c.nombre)) })}</p>` : ''}
    <button class="bt v" style="margin-top:12px" data-a="cierreSi">${et('cierre')}</button>`;
  },
  mes() {
    const h = new Date(), k = P.mes || 0, fin = k ? new Date(h.getFullYear(), h.getMonth() + k + 1, 1).getTime() - 1 : Date.now(), m = K.mes(k ? { ...db, movs: db.movs.filter(x => x.t <= fin) } : db, fin), W = k ? [] : K.semanas(db), prim = Math.min(...db.movs.map(x => x.t), ...(db.idos || []).map(x => x.t), Date.now()), hay = new Date(h.getFullYear(), h.getMonth() + k, 1).getTime() > prim;
    return cab(et('mesT')) + `<div class="cualmes"><button class="ico" data-a="otroMes" data-i="${k - 1}" ${hay ? '' : 'disabled'} aria-label="${et('mesAntes')}">${IC.va.replace('<svg', '<svg style="transform:scaleX(-1)"')}</button><b>${e(new Date(fin).toLocaleDateString({ es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[db.idioma], { month: 'long', year: 'numeric' }))}</b><button class="ico" data-a="otroMes" data-i="${k + 1}" ${k ? '' : 'disabled'} aria-label="${et('mesSigue')}">${IC.va}</button></div><ul class="cuenta">${[[t('fiado'), Q(m.fio), 'rojo'], [t('cobrado'), Q(m.cobro), 'verde'], ...(m.viejas ? [[t('viejas', { n: m.viejas }), Q(m.viejasQ), 'rojo']] : [])].map(([a, b, c]) => `<li><span>${e(a)}</span><span class="mon num ${c}">${b}</span></li>`).join('')}</ul>${db.movs.some(m => (m.ajuste || m.inicial) && !m.anulado && m.t <= fin && m.t >= new Date(h.getFullYear(), h.getMonth() + k, 1).getTime()) ? `<p class="chico">${et('ajusteD')}</p>` : ''}${(db.idos || []).some(x => x.t <= fin && x.t >= new Date(h.getFullYear(), h.getMonth() + k, 1).getTime()) ? `<p class="chico">${et('deIdos')}</p>` : ''}${W.length > 1 ? barras(W, P.sem) : ''}${m.deben.length ? `<h3>${et(k ? 'debian' : 'quienes')}</h3><ul class="cuenta">${m.deben.map(x => `<li><span>${e(x.c.nombre)}</span><span class="mon num">${Q(x.s)}</span></li>`).join('')}</ul>` : ''}`;
  },
  nube() { return cab(et('nubeT')) + `<p>${et('nubeS')}</p><p class="chico">${et('nubeN')}</p><div class="dos"><button class="bt" data-a="nubeNo">${et('ahoraNo')}</button><button class="bt v" data-a="nubeSi">${et('activar')}</button></div>`; },
  privacidad() { return cab(et('privacidad')) + `<div class="priv">${P.html || ''}</div>`; },
  licencias() { return cab(et('licencias')) + `<pre class="lic">${e(P.txt || '')}</pre>`; },
  restaurar() { return cab(et('restaurar')) + `<p>${et('restaurarS')}</p><p><b>${P.d.clientes.length} ${et('clientes')}, ${K.dinero(K.resumen(P.d).total)}</b></p><div class="dos"><button class="bt" data-a="cerrar">${et('cancelar')}</button><button class="bt r" data-a="restaurarSi">${et('restaurar')}</button></div>`; }
};
const tope = (c, tipo, m) => c?.limite && tipo === 'fio' && K.saldo(db, c.id) + m > c.limite ? `<div class="aviso" id="tp">${cerrada ? et('limiteC') : et('limite', { q: K.dinero(c.limite) })}</div>` : '';
const vale = l => l.n.trim() && cent(l.q) && Math.abs(cent(l.q)) <= TOPE;
const leeS = s => (/^\s*-/.test(s) ? -1 : 1) * lee(s);
// "NiñaRosa120" en la casilla del nombre: el número era la cantidad ("Lupita del 3" no)
function parte(l) { l.n = separa(l.n); const m = !l.q && /^(.*\p{L}\.?)[\s,:=]*(-?)\s*q?\s*(\d[\d.,]*)$/iu.exec(l.n); if (m && !/(?:^|\s)(?:del|de la|casa|no|n[uú]mero|lote|zona|local|puesto|sector|manzana)\.?$/i.test(m[1]) && lee(m[3])) { l.n = m[1].trim(); l.q = cifraDe(leeS(m[2] + m[3])); } }
// Si aquí solo hay ventas nuevas, lo del cuaderno se suma; la persona puede decir que ya iban incluidas
const sumaA = (l, y) => l.modo === 'suma' ? K.saldo(db, y.id) : 0;
// Si ya debe algo aquí, el dueño dice si lo del cuaderno se suma o lo reemplaza: nunca se escoge por él
const sumaN = l => P.L.reduce((a, x) => a + (norm(x.n) === norm(l.n) && vale(x) ? cent(x.q) : 0), 0);
const porDecir = l => { const y = l.n.trim() && exacto(l.n), s = y ? K.saldo(db, y.id) : 0; return s && s !== sumaN(l) ? s : 0; };
const notas = (l, i) => { const falta = P.faltan && !l.n.trim() && l.q ? `<small class="rojo">${et('faltaNo')}</small>` : P.faltan && l.n.trim() && !vale(l) ? `<small class="rojo">${et(cent(l.q) ? 'muyG' : /^q?\s*0+(?:[.,]0*)?$/i.test(l.q || '') ? 'ceroNo' : 'faltaQ')}</small>` : cent(l.q) < 0 ? `<small>${K.dinero(-cent(l.q))} ${et('aFavor')}</small>` : ''; return falta + notas1(l, i); };
const notas1 = (l, i) => { const an = P.L.slice(0, i).reduce((a, x) => a + (l.n.trim() && norm(x.n) === norm(l.n) && vale(x) ? cent(x.q) : 0), 0), y = l.n.trim() && exacto(l.n), o = !y && !l.no && l.n.trim().length > 2 && casi(l.n); return `${P.L.findIndex(x => x.n.trim() && norm(x.n) === norm(l.n)) < i && l.n.trim() ? `<small>${et('seSuma', { n: l.n.trim() })}</small>` : ''}${l.mes >= 0 && !y ? `<small>${et('debeDe', { m: fcorta(desdeMes(l.mes)) })}</small>` : ''}${y ? !cent(l.q) ? '' : porDecir(l) ? P.L.findIndex(x => vale(x) && norm(x.n) === norm(l.n)) < i ? '' : `<small>${et('masLoDeAqui', { a: saldoT(K.saldo(db, y.id)) })}</small><div class="fich dosQ" role="group">${['suma', 'deja'].map(k => `<button data-a="yaIba" data-i="${i}|${k}" class="${l.modo === k ? 'si' : ''}">${et(k === 'suma' ? 'noIba' : 'yaIba', { q: (s => s < 0 ? `${K.dinero(-s)} ${t('aFavor')}` : K.dinero(s))(sumaN(l) + (k === 'suma' ? K.saldo(db, y.id) : 0)) })}</button>`).join('')}</div>${P.elige && !l.modo ? `<small class="rojo">${et('eligeS')}</small>` : ''}` : K.saldo(db, y.id) ? `<small>${et('yaEsta', { a: saldoT(K.saldo(db, y.id)) })}</small>` : '' : o ? `<button class="liga" data-a="esEse" data-i="${i}">${et('esEse', { n: o.nombre })}</button>${P.duda ? `<div class="aviso">${et('ladosDuda', { n: o.nombre })}</div>` : ''}<button class="liga otro" data-a="esOtro" data-i="${i}">${et('unirNo')}</button>` : ''}`; };
const linea = (l, i) => { return `<div class="lin"><input data-l="${i}" data-c="n" value="${e(l.n)}" placeholder="${et('nombre')}" aria-label="${et('nombre')}" class="${l.q && !l.n.trim() ? 'mal' : ''}" autocomplete="off" autocapitalize="words" enterkeyhint="next"><input data-l="${i}" data-c="q" value="${e(l.q)}" placeholder="Q" aria-label="Q" inputmode="decimal" enterkeyhint="next" class="${l.n.trim() && !cent(l.q) ? 'mal' : ''}" autocomplete="off"><button class="ico" data-a="quitaL" data-i="${i}" aria-label="${et('cancelar')}">${IC.x}</button><div class="nt" data-nt="${i}">${notas(l, i)}</div></div>`; };
// "Marta" cuando ya hay una Doña Marta: se propone, no se junta solo
const casi = n => { const d = porDiminutivo(n, db.clientes); if (d) return d; const r = entender(n, db.clientes, db.idioma), o = r.parecido ? r.cliente : r.opciones.length === 1 ? r.opciones[0] : null, k = norm(sinTitulo(n)).split(' ')[0]; return o && NOMBRES.has(k) && !norm(o.nombre).split(' ').includes(k) ? null : o; };
const desdeMes = k => { const h = new Date(); return new Date(h.getFullYear() - (k > h.getMonth() ? 1 : 0), k, 1, 12).getTime(); };
const enEs = () => db.idioma === 'es' ? '' : `<p class="chico">${et('enEs')}</p>`;
const lista3 = N => { const L = N.slice(0, 3), mas = N.length - 3; return mas > 0 ? `${L.join(', ')} +${mas}` : L.length > 1 && db.idioma !== 'ko' ? `${L.slice(0, -1).join(', ')} ${db.idioma === 'es' ? 'y' : 'and'} ${L.at(-1)}` : L.join(', '); };
const iso = x => { const d = new Date(x); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const diaSem = x => new Date(x).toLocaleDateString({ es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[db.idioma], { weekday: 'long' });
function quienes() {
  const b = norm(P.b || ''), S = K.saldos(db), base = P.r ? norm(P.r.dicho || P.r.nombre || '').split(' ') : [], no = P.r?.cliente?.id || (P.m && db.movs.find(x => x.id === P.m)?.cid), ult = {}; for (const m of db.movs) ult[m.cid] = m.t;
  const L = db.clientes.filter(c => (c.id !== no || b && !P.m) && (!b || norm(c.nombre).includes(b))).sort((x, y) => base.some(w => w.length > 2 && norm(y.nombre).includes(w)) - base.some(w => w.length > 2 && norm(x.nombre).includes(w)) || (ult[y.id] || 0) - (ult[x.id] || 0)).slice(0, 30), nuevo = nomP(P.b || '') || (P.r ? nomP(P.r.dicho || P.r.nombre || '') : '');
  const N1 = `${nuevo && !exacto(nuevo) || !P.m ? `<li><button class="fila" data-a="esNuevo"><span class="ini mas1">+</span><span class="cu nom">${nuevo ? et('nuevoN', { n: nuevo }) : et('nuevoC')}</span><span></span></button></li>` : ''}`; return `<ul class="libro">${b && L.length ? '' : N1}${L.map(c => `<li><button class="fila" data-a="esDe" data-i="${e(c.id)}">${inicial(c)}<span class="cu nom">${e(c.nombre)}</span><span class="mon num">${cerrada ? '' : saldoT(S[c.id] || 0)}</span></button></li>`).join('')}${b && L.length ? N1 : ''}</ul>`;
}
// "DoñaRosa", "6champurradas", "pan15": hay quien escribe sin espacios
const separa = s => s.trim().replace(/(\p{Ll})(?<!\b(?:Mc|Mac))(\p{Lu})/gu, '$1 $2').replace(/(\p{Ll}{3})(\d)/gu, '$1 $2').replace(/(\d)(\p{Ll}{3})/gu, '$1 $2');
const TOPE = 99999999, muyG = q => (q.match(/\d[\d.,]*/g) || []).some(x => cent(x) > TOPE);
const exacto = n => db.clientes.find(c => norm(c.nombre) === norm(n));
// Con varias cosas en el vale se cambia el precio de cada una; el total se hace solo
// Todo lo que vende la tienda, por sus primeras letras. "2 aguas" son dos; "chorizo 5" ya trae su precio.
const pide = b0 => { const b = b0.replace(/^(\p{L}.*\s)(\d{1,3})\s+(a|at)\s+(?=q?\.?\s*\d[\d.,]*$)/iu, '$2 $1$3 '); const m = /^(?:(\d{1,3})\s+(?=\p{L}))?(.*?)(?:\s+(?:(por|for)\s+|(a|at)\s+)?(?:q\.?\s*)?(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?|\d{1,6}(?:[.,]\d{1,2})?)(?:\s*(?:quetzal(?:es)?|varas|pesos|q))?)?$/iu.exec(separa(b)), q = Math.max(1, +m[1] || 1), v = m[5] ? lee(m[5]) : 0, dos = q > 1 && v > 0 && !m[3] && !m[4], T = m[3] || dos; return { q, n: m[2].trim().slice(0, 60), u: T ? Math.round(v / q) : v, tot: T && q > 1 && v % q ? v : 0, cada: dos ? v : 0, varias: /,|\s[ye]\s|\sand\s/i.test(m[2]) }; };
const loQueHay = d => { const E = d.E || [], ya = new Set(E.map(x => x.k)); return [...E.filter(x => !x.fijo && !x.suelta), ...surtido(db, d.i, 300).filter(x => !ya.has(x.k))]; };
function halla() {
  const { q, n, u, tot, cada, varias } = pide(P.b), b = norm(n), k = b && llaveDe(n), T = P.T ||= loQueHay(P.de), en = x => { const a = norm(x.n); return x.k === k ? 0 : a.startsWith(b) ? 1 : a.split(' ').some(w => w.startsWith(b)) ? 2 : b.length > 2 && a.includes(b) ? 3 : 9; };
  const L = b ? T.map(x => [en(x), x]).filter(x => x[0] < 9).sort((x, y) => x[0] - y[0]).map(x => x[1]).slice(0, 12) : T.filter(x => !P.de.E.includes(x)).slice(0, 60), igual = L.find(x => x.k === k);
  // "media libra de queso" sale del precio de la libra
  const h = /^(media|medio|half)\s+(\p{L}.*)$/iu.exec(n), y = h && !u && T.find(x => x.u && x.k[1] !== ' ' && (x.k === llaveDe(h[2]) || norm(x.n).startsWith(norm(h[2])))), medio = y && !igual && { k: `m ${llaveDe(y.n)}`, p: `m ${llaveDe(y.n)}`, n: `${h[1].toLowerCase()} ${solo(y.n)}`, u: Math.round(y.u / 2) };
  return { q, n, u, tot, cada, varias, L, medio, lejos: q > 1 && L.length > 0 && en(L[0]) > 1, nueva: !!b && !medio && (!igual || !!u && igual.u !== u) };
}
function hallados() {
  const { q, n, u, tot, cada, varias, L, nueva, medio, lejos } = halla(), por = q > 1 ? ` <small class="por num">× ${q}</small>` : '', cuadro = (a, x, u, c = '', pp = por) => `<div><button ${a} class="${c}"><span>${e(x)}${pp}</span><b class="num">${u ? K.dinero(u * q) : `<small>${et('sinPrecio')}</small>`}</b></button></div>`;
  const nv = nueva ? cuadro('data-a="traeN"', nombreE({ n }), tot ? tot / q : u, 'otra') + (cada ? cuadro('data-a="traeN" data-i="cada"', nombreE({ n }), cada, 'otra', ` <small class="por num">${q} × ${K.dinero(cada)}</small>`) : '') : '';
  return `<div class="est">${lejos || u ? nv : ''}${L.map(x => cuadro(`data-a="traeE" data-i="${e(x.k)}"`, nombreE(x), x.u)).join('')}${medio ? cuadro('data-a="traeM"', nombreE(medio), medio.u) : ''}${lejos || u ? '' : nv}</div>${cada && nueva ? `<p class="chico">${et('todoOcada', { q: K.dinero(cada) })}</p>` : ''}${varias && nueva ? `<p class="chico">${et('unaVez')}</p>` : ''}${n ? '' : `<button class="liga" data-a="sinNom">${et('sinNom')}</button>`}`;
}
// Lo que se va tocando en la cuenta de alguien. El estante se queda quieto mientras se toca.
const estante = () => (P.sel ||= {}, P.E ||= surtido(db, P.i, 11));
// Dos cosas de nombre largo que empiezan igual: en el cuadro se ve en qué terminan
const corto = (x, E) => { const n = nombreE(x), W = n.split(' '); return n.length > 26 && W.length > 3 && E.some(y => y !== x && nombreE(y).slice(0, 16) === n.slice(0, 16)) ? `${W[0]}… ${W.slice(-2).join(' ')}` : n; };
const armado = () => estante().filter(x => P.sel[x.k] && x.u).map(x => ({ ...(x.fijo && P.sel[x.k] === 1 ? { n: x.n, q: x.q || 1, c: x.u, p: x.p } : renglonE(x, P.sel[x.k], db.idioma)), k: x.k, ...(x.fijo ? {} : { van: P.sel[x.k], nom: P.sel[x.k] > 1 && !/[가-힣]/.test(x.n) ? enPlural(x.n, P.sel[x.k], db.idioma) : x.n }), ...(x.solo ? { solo: true } : {}) }));
const porCosas = r => r.tipo === 'fio' && r.items?.length > 1;
const cosasH = r => `<div class="cosas">${r.items.map((x, i) => `<div><span><span class="ed" contenteditable="plaintext-only" role="textbox" data-in="${i}" aria-label="${et('que')}" spellcheck="false">${e(cosa(x))}</span>${x.u ? ` <small class="num">${operacion(x)}</small>` : ''}</span><input data-it="${i}" inputmode="decimal" value="${cifraDe(x.c)}" placeholder="Q" aria-label="${e(x.n)} Q" autocomplete="off"><button class="ico" data-a="quitaI" data-i="${i}" aria-label="${et('quitar')}">${IC.x}</button></div>`).join('')}<div class="ct"><span>${et('total')}</span><b class="num rojo" id="ct">${K.dinero(r.items.reduce((a, x) => a + x.c, 0))}</b></div></div>`;
function leerCosas() { document.querySelectorAll('[data-in]').forEach(s => { const x = P.r.items[+s.dataset.in], n = s.textContent.replace(/\s+/g, ' ').trim().slice(0, 60); if (x && n && n !== cosa(x)) { x.n = x.u && x.q > 1 && !/^\d/.test(n) ? `${x.q} ${n}` : n; delete x.p; P.r.concepto = P.r.items.map(y => y.n).join(', '); } }); const L = document.querySelectorAll('[data-it]'); if (!L.length) return; L.forEach(i => { const q = lee(i.value), x = P.r.items[+i.dataset.it]; if (q !== x.c) { x.c = q; delete x.u; delete x.m; delete x.a; } }); P.r.centavos = P.r.items.reduce((a, x) => a + x.c, 0); P.cif = cifraDe(P.r.centavos); }
function leerCampos() { leerCosas(); const nk = document.querySelector('[data-nk]'); if (nk) { const n = nk.textContent.replace(/\s+/g, ' ').trim().slice(0, 60); P.nk = n && n !== nombreE(P.x) ? n : ''; } if ($('#cn')) P.r.nombre = $('#cn').value; if ($('#cq')) P.r ? P.r.concepto = $('#cq').value : P.que = $('#cq').value; }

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
  const L = F.map(renglon).filter(r => r.nombre || r.centavos).map(r => ({ n: r.nombre, q: cifraDe(r.centavos) }));
  P.malo = L.filter(vale).length < Math.max(1, L.length / 2); P.L = llenas([...P.L.filter(l => l.n || l.q), ...L]); pliego();
}
// Siempre quedan renglones en blanco abajo, para que nada se corra mientras se escribe
const llenas = L => [...L, ...Array.from({ length: Math.max(2, 7 - L.length) }, () => ({ n: '', q: '' }))];
const archivo = acc => new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = acc; i.onchange = () => ok(i.files[0]); i.oncancel = () => ok(null); i.click(); });

async function respaldo() {
  const s = JSON.stringify(db), f = `apuntemelo-${iso(Date.now())}.json`, n = N();
  try {
    if (n?.Filesystem) { const r = await n.Filesystem.writeFile({ path: f, data: s, directory: 'CACHE', encoding: 'utf8' }); await n.Share.share({ files: [r.uri], title: f }); }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'application/json' })); a.download = f; a.click(); }
    db.respaldo = Date.now(); guardar(); cerrarTodo(); pintar(); decir(et('copiaOk'));
  } catch { }
}

// ---------- toques ----------
const A = {
  prueba(i) { vuelta++; pz ||= [0, 0, 0]; pz[i] = Math.min(99, pz[i] + 1); $('.prueba').innerHTML = muestraH(...pz); navigator.vibrate?.(8); }, pzQuien() { $('#q').focus(); }, pzNo() { pz = null; $('.prueba').innerHTML = muestraH(3, 1); },
  cierraYa() { cerrada = true; pin = filtro = ''; franja = null; $('#aviso').innerHTML = ''; pintar(); },
  limpia() { filtro = ''; pintar(); $('#q').focus(); }, ocultar() { const f = franja; db.oculto = !db.oculto; guardar(); franja = f; pintar(); if ($('#aviso .mini') || db.oculto && $('#aviso .con')) f?.(); }, mic: hablar, cerrar: cierra1, mas() { topeLista += 200; pintar(); }, orden(i) { const f = franja; db.orden = i; guardar(); franja = f; pintar(); },
  hoy: () => abrir({ v: 'hoy' }), otroD(d) { P.dia = +d; pliego(); $('.pliego').style.animation = 'none'; }, semana(i) { P.sem = +i; const y = $('.pliego').scrollTop; pliego(); $('.pliego').style.animation = 'none'; $('.pliego').scrollTop = y; },
  salEj() { db = { ...K.nuevo(), idioma: db.idioma, desde: db.desde }; borr = {}; franja = null; filtro = ''; guardar(); if (P) cerrarTodo(); pintar(); scrollTo(0, 0); },
  ejemplo() { pz = null; db = { ...K.nuevo(), ...window.datosEjemplo(), idioma: db.idioma, desde: db.desde }; for (const m of db.movs) for (const x of m.items || []) x.p = llaveDe(x.n); db.tienda += ` (${t('muestraT').toLowerCase()})`; db.esEj = true; guardar(); pintar(); scrollTo(0, 0); },
  cobrar: () => abrir({ v: 'cobrar' }), ver: i => abrir({ v: 'ver', m: i, de: P?.v === 'hoy' || P?.v === 'cli' && !P.ed ? P : undefined }), cambia: () => cambiar(db.movs.find(x => x.id === P.m)), mandaV: () => mandarV(db.movs.find(x => x.id === P.m)), compartir,
  // Tocar arma el vale; nada queda apuntado hasta el botón verde
  // Un cliente nuevo nace al escribir su nombre; si no se le apunta nada, no queda en la lista
  nuevoN() { db.clientes = db.clientes.filter(c => !sobra(c)); const n = filtro.trim(), c = crear(nomP(n), { prueba: true }); filtro = ''; $('#q').blur(); pintar(); abrir({ v: 'cli', i: c.id }); },
  toma(k) { const x = estante().find(x => x.k === k); if (!x.u) return A.aComo(k); if (x.fijo && P.sel[k]) return; P.sel[k] = (P.sel[k] || 0) + 1; P.ult = k; igualP(); navigator.vibrate?.(8); },
  deja(k) { if ((P.sel[k] = Math.ceil(P.sel[k]) - 1) < 1) delete P.sel[k]; igualP(); }, nada() { const p = P, { sel, E } = P; P.E = E.filter(x => !x.fijo).map(x => x.solo ? { ...x, u: x.uT, solo: undefined, uT: undefined } : x); P.sel = {}; P.mas = []; delete borr[P.i]; guardaB(); igualP(); decir(et('noQuedo'), [[t('volver'), () => { Object.assign(p, { sel, E }); P === p ? igualP() : abrir(p); }]], 9000); },
  cuantos(k) { const x = estante().find(x => x.k === k); abrir({ v: 'cuantos', k, x, i: P.i, de: P, cif: String(P.sel[k]) }); }, cuantosSi() { const n = Math.round((parseFloat(P.cif) || 0) * 100) / 100, d = P.de; if (n) d.sel[P.k] = n; else delete d.sel[P.k]; d.ult = P.k; abrir(d); },
  aComo(k) { const x = estante().find(x => x.k === k); abrir({ v: 'precio', k, x, q: P.sel[k] || 1, i: P.i, de: P, cif: cifraDe(x.u || ejemploU(k)) }); }, otraCosa() { abrir({ v: 'busca', i: P.i, de: P, b: '' }); $('#bq').focus(); },
  // Lo encontrado se suma al vale y queda a la vista con los demás cuadros
  traeE(k) { const d = P.de, { q } = halla(), x = P.T.find(x => x.k === k); if (!d.E.some(y => y.k === k)) d.E.push(x); if (!x.u) return abrir({ v: 'precio', k, x, q, i: d.i, de: d, cif: '', b: P.b }); d.sel[k] = (d.sel[k] || 0) + q; d.ult = k; abrir(d); },
  traeN(modo) {
    const d = P.de, h = halla(), { q, n, L } = h, u = modo === 'cada' ? h.cada : h.u, tot = modo === 'cada' ? 0 : h.tot, k = MEDIOS.test(n) ? `m ${raiz(solo(n))}` : llaveDe(n) || norm(n), de = L.find(x => x.k === k), hay = de?.u;
    // "3 sopas por 10": diez por las tres
    if (tot) { const f = { k: `=${Date.now()}`, n: `${q} ${varios(uno(n), db.idioma)}`, q, p: k, u: tot, fijo: true, solo: true }; d.E.push(f); d.sel[f.k] = 1; d.ult = f.k; return abrir(d); }
    if (!u) return abrir({ v: 'precio', k, x: { k, p: k, n: q > 1 ? uno(n) : solo(n), u: 0 }, q, i: d.i, de: d, cif: '', b: P.b });
    if (!hay) { P = { v: 'precio', i: d.i, de: d, que: q > 1 ? `${q} ${n}` : n, cif: cifraDe(u * q) }; return A.precioSi(); }
    // Ya se vende a otro precio: este vale va con el que se escribió y el de la tienda queda igual
    if (!d.sel[k]) { const x = { ...de, u, uT: de.uT || de.u, solo: true }; if (x.uT === u) { delete x.solo; delete x.uT; } d.E.some(y => y.k === k) ? d.E = d.E.map(y => y.k === k ? x : y) : d.E.push(x); d.sel[k] = q; d.ult = k; return abrir(d); }
    const f = { k: `=${Date.now()}`, n: q > 1 ? `${q} ${varios(uno(n), db.idioma)}` : solo(n), q, p: k, u: u * q, fijo: true, solo: true }; d.E.push(f); d.sel[f.k] = 1; d.ult = f.k; abrir(d);
  },
  traeM() { const d = P.de, { q, medio } = halla(); d.E.push(medio); d.sel[medio.k] = q; d.ult = medio.k; abrir(d); },
  giro(k) { db.giro = k; guardar(); if (P.v === 'ajustes') return igualP(); P.giroV = true; const E = (P.E || []).filter(x => P.sel?.[x.k]); P.E = [...E, ...surtido(db, P.i, 11).filter(x => !E.some(y => y.k === x.k))]; igualP(); },
  // Lo que no vende, o quedó mal escrito, se quita de los cuadros; si se vuelve a apuntar, regresa solo
  quitaC() { const d = P.de, k = P.k, n = P.x.n, E = d.E, sel = { ...d.sel }; const ks = new Set([k]); for (const G of Object.values(GIROS)) G.es.forEach((_, i) => { const T = ['es', 'en', 'ko'].map(l => llaveDe(G[l][i])); if (T.includes(k)) T.forEach(z => ks.add(z)); }); for (const z of ks) (db.ocultas ||= {})[z] = Date.now(); d.E = E.filter(x => x.k !== k); delete d.sel[k]; guardar(); abrir(d); decir(et('quitada', { n: may(n) }), [[t('deshacer'), () => { for (const z of ks) delete db.ocultas[z]; d.E = E; d.sel = sel; guardar(); if (P === d) igualP(); }]], 7000); },
  sinNom() { abrir({ v: 'precio', i: P.i, de: P.de, cif: '', que: '' }); },
  precioSi(modo) {
    leerCampos(); const u = cent(P.cif), p = P, d = p.de; if (!u) { P.mal = true; igualP(); return sacudir(); }
    // Con otro nombre es otra cosa: la de antes sale de este vale, y si acababa de nacer mal escrita, también de la tienda
    if (p.k && p.nk && llaveDe(p.nk) !== p.k) { const v = p.k, n = p.nk[0].toLowerCase() + p.nk.slice(1), k = llaveDe(n) || n, c = d.sel[v] || p.q || 1; if (p.x.nuevoP && !db.movs.some(m => m.items?.some(y => llaveDe(y.p || y.n) === v))) delete db.precios?.[v]; delete d.sel[v]; d.E = d.E.filter(y => y.k !== k && (y.k !== v || !p.x.nuevoP && !p.x.fijo)); if (p.x.fijo) p.x = { ...p.x, n: p.x.q > 1 ? `${p.x.q} ${n.replace(/^\d+ /, '')}` : n, p: k }; else { const u0 = memoria(k) || 0; p.k = k; p.x = { k, p: k, n, u: u0 }; if (u0 && u0 !== u) modo ||= 'solo'; } d.sel[p.x.k] = c; if (!d.E.some(y => y.k === p.x.k)) d.E.push(p.x); }
    // Se corrige el único apunte de donde salió ese precio: el equivocado no se queda para los demás
    if (modo === 'solo' && d.ed && p.k && !db.precios?.[p.k] && !db.movs.some(m => m.id !== d.ed && !m.anulado && m.items?.some(y => !y.solo && llaveDe(y.p || y.n) === p.k))) modo = 'todos';
    let x = p.x, q = 1, u1 = u; const dicho = (p.que || '').trim().slice(0, 60);
    if (!x) {
      // "2 aguas" por Q10 son dos de a cinco; sin nombre, cada cosa suelta va en su propio renglón
      const mm = /^(\d{1,2})\s+(\p{L}.*)$/u.exec(dicho); if (mm && +mm[1] > 1 && !(u % +mm[1])) { q = +mm[1]; u1 = u / q; }
      if (mm && +mm[1] > 1 && q === 1) { x = { k: `=${Date.now()}`, n: dicho, q: +mm[1], p: llaveDe(mm[2]), fijo: true }; }
      const n = q > 1 ? uno(mm[2]) : solo(dicho || t('algo')), k = dicho ? llaveDe(n) || n : `algo${Date.now()}`, ya = d.E.find(y => y.k === k); if (!x && ya && d.sel[k] && ya.u !== u1) x = { k: `=${Date.now()}`, n: q > 1 ? dicho : ya.n, q, p: ya.p || k, u: u, fijo: true }; x ||= { ...ya, k, n: ya?.n || n[0].toLowerCase() + n.slice(1), suelta: !dicho };
    }
    // Un precio nuevo se queda en la tienda hasta que se apunta; "solo esta vez" no lo cambia para los demás
    x = { ...x, p: x.p || x.k, u: x.fijo ? u : u1 }; if (p.x?.u && !p.x.nuevoP) { const uT = p.x.uT || p.x.u; delete x.solo; delete x.uT; delete x.nuevoP; if (modo === 'solo' && u1 !== uT) Object.assign(x, { solo: true, uT }); }
    const nace = p.x && !x.suelta && !x.fijo && !x.solo && (!p.x.u || p.x.nuevoP); if (modo === 'todos' && !(d.camb ||= {})[x.k]) d.camb[x.k] = { n: x.n, u: p.x.uT || p.x.u, a: u1 }; else if (modo === 'todos') d.camb[x.k].a = u1;
    if (modo === 'todos' || nace) { (db.precios ||= {})[x.k] = { n: x.n, u: u1, t: Date.now() }; guardar(); if (nace) x.nuevoP = true; } else if (!x.suelta && !x.fijo && !x.solo && p.x?.u !== u1) x.nuevoP = true;
    if (d.E.some(y => y.k === x.k)) d.E = d.E.map(y => y.k === x.k ? { ...x } : y); else d.E.push(x); d.sel[x.k] = p.x ? d.sel[x.k] || p.q || 1 : (d.sel[x.k] || 0) + (x.fijo ? 1 : q); d.ult = x.k; abrir(d);
  },
  llevaSi() { const c = cl(P.i), I = armado(), ed = P.ed && db.movs.find(m => m.id === P.ed), pr = JSON.stringify(db.precios || {}); for (const x of estante()) if (x.solo && x.uT && P.sel[x.k] && !db.precios?.[x.k]) (db.precios ||= {})[x.k] = { n: x.n, u: x.uT, t: Date.now() }; else if (x.nuevoP && P.sel[x.k]) (db.precios ||= {})[x.k] = { n: x.n, u: x.u, t: Date.now() }; delete borr[c.id]; guardaB(); P.listo = true; cambP = P.camb; if (ed) return corrigeM(ed, x => ponItems(x, I)); apuntar(c, 'fio', I.reduce((a, x) => a + x.c, 0), I.map(x => x.n).join(', '), I, pr); },
  otroM(q) { const r = P.r, o = r.otro; if (o.pide) { o.pide = P.eligeO = false; igualP(); } if (+q === r.centavos) return; r.otro = { ...o, centavos: r.centavos, items: r.items }; r.centavos = o.centavos; r.items = o.items; P.cif = cifraDe(r.centavos); igualP(); },
  uno(i) { const r = P.R[i]; abrir({ v: 'conf', padre: { R: P.R, i: +i, era: r.nombre }, r: { ...r }, cif: cifraDe(r.centavos), editar: true }); },
  totalSi() { const r = P.r, c = r.cliente, d = r.centavos - K.saldo(db, c.id); db.movs.push({ id: K.id(), no: numero(), cid: c.id, tipo: d > 0 ? 'fio' : 'pago', c: Math.abs(d), nota: 'Ajuste de cuenta', inicial: true, ajuste: true, t: Date.now() }); const m = db.movs.at(-1); filtro = ''; guardar(); cerrarTodo(); pintar(); if (cola2.length) { const y = cola2.shift(); return void setTimeout(() => confirmar(y), 300); } decir(et('quedoEn', { n: c.nombre, q: K.dinero(r.centavos) }), [[t('deshacer'), () => { db.movs = db.movs.filter(x => x !== m); guardar(); pintar(); }]], 12000); },
  sumaSi() { const r = { ...P.r, debe: false }; abrir({ v: 'conf', r, cif: cifraDe(r.centavos) }); },
  arreglaM(i) { const m = db.movs.find(x => x.id === i); P.q ? abrir({ v: 'conf', m, r: { tipo: m.tipo, nombre: cl(m.cid).nombre, cliente: cl(m.cid), opciones: [], concepto: m.nota, centavos: P.q }, cif: cifraDe(P.q) }) : abrir({ v: 'ver', m: i }); },
  quien() { leerCampos(); abrir({ v: 'quien', r: P.r, b: '' }); }, deOtra(i) { const ed = P.ed && db.movs.find(m => m.id === P.ed), I = ed ? armado() : []; if (I.length) { ponItems(ed, I); guardar(); } abrir({ v: 'quien', m: i, b: '', de: P.v === 'ver' ? P : undefined }); },
  esDe(i) {
    if (P.m) return pasarA(P.m, cl(i)); if (P.v === 'conf') { leerCampos(); P.r.centavos = cent(P.cif); if (P.padre) { Object.assign(P.r, { cliente: cl(i), nombre: cl(i).nombre }); return igualP(); } } const r = { ...P.r, cliente: cl(i), nombre: cl(i).nombre, opciones: [], parecido: false }, a = norm(P.r.dicho || P.r.nombre || ''); if (a && a !== norm(r.nombre)) r.aprende = a; confirmar(r);
  },
  esNuevo() { const n = nomP(P.b || '') || nomP(P.r?.dicho || P.r?.nombre || ''); if (P.m) return n ? exacto(n) ? pasarA(P.m, exacto(n)) : pasarA(P.m, crear(n), true) : $('#qb').focus(); abrir({ v: 'conf', r: { ...P.r, nombre: n, cliente: null, parecido: false, opciones: [], nueva: true }, cif: cifraDe(P.r.centavos), editar: true }); if (exacto(n)) $('#cn')?.focus(); },
  fecha: i => abrir({ v: 'fecha', m: i, de: P.v === 'ver' ? P : undefined }), fechaSi(d) { ponFecha(P.m, K.hoy0() - d * K.DIA + 36e5); }, fechaOtra() { const v = $('#fx').value; const mal = k => { $('#fx').classList.add('mal'); $('#fe').innerHTML = `<div class="aviso">${et(k)}</div>`; }; if (!v) return mal('faltaF'); if (v > iso(Date.now()) || v < '2000') return mal('noLlega'); const [y, m, d] = v.split('-').map(Number); ponFecha(P.m, new Date(y, m - 1, d, 1).getTime()); },
  unirSi() { const viejo = P.viejo, o = cl(P.o), c = cl(P.i), ac = JSON.stringify(db.clientes), am = new Map(db.movs.map(m => [m.id, m.cid])); for (const m of db.movs) if (m.cid === c.id) m.cid = o.id; o.tel ||= c.tel; if (o.paga === 'nose') o.paga = c.paga; o.limite ||= c.limite; o.promesa ||= c.promesa; o.alias = [...new Set([...(o.alias || []), ...(c.alias || []), norm(P.viejo)])].filter(a => a !== norm(o.nombre)).slice(-5); db.clientes = db.clientes.filter(x => x !== c);
    // Lo que faltaba apuntar de una cuenta sigue en la otra
    const bc = borr[c.id], bo = borr[o.id]; if (bc) { if (bo) { const sel = { ...bo.sel }, E = [...bo.E]; for (const k in bc.sel) { const x = bc.E.find(y => y.k === k), z = E.findIndex(y => y.k === k); if (z >= 0 && sel[k] && E[z].u === x.u && !x.fijo) sel[k] += bc.sel[k]; else if (z >= 0 && !sel[k]) { E[z] = x; sel[k] = bc.sel[k]; } else { const k2 = `=${K.id()}`, q = bc.sel[k]; E.push(x.fijo ? { ...x, k: k2 } : { k: k2, n: q > 1 ? `${q} ${varios(x.n, db.idioma)}` : x.n, q, p: x.p, u: x.u * q, fijo: true, solo: true }); sel[k2] = 1; } } borr[o.id] = { sel, E }; } else borr[o.id] = bc; delete borr[c.id]; guardaB(); }
    guardar(); cerrarTodo(); pintar(); decir(et('unidas', { n: o.nombre }), [[t('deshacer'), () => { db.clientes = JSON.parse(ac); cl(c.id).nombre = viejo; for (const m of db.movs) if (am.has(m.id)) m.cid = am.get(m.id); if (bc) { borr[c.id] = bc; if (bo) borr[o.id] = bo; else delete borr[o.id]; guardaB(); } guardar(); pintar(); }]], 15000); }, unirNo() { const n = P.n; abrir({ v: 'datos', i: P.i, nom: n, nota: t('distinga', { n }) }); },
  paganT(i) { P.pagan = db.pagan = i; A.agregar(); },
  pagaR(i) { leerCampos(); P.r.paga = P.r.paga === i ? undefined : i; igualP(); }, otroMes(k) { if (+k > 0) return; P.mes = +k; pliego(); $('.pliego').style.animation = 'none'; }, esEse(i) { const o = casi(P.L[i].n); if (o) { P.L[i].n = o.nombre; igualP(); } },
  nuevo: tipo => abrir({ v: 'num', i: P.i, tipo, cif: '', que: '' }), todo() { P.cif = cifraDe(K.saldo(db, P.i)); P.fresca = true; P.mal = false; igualP(); },
  variosSi() { apuntarV(P.R.map(deR)); }, paraT(k) { P.r.todos = k === '1'; igualP(); }, cadaUno(k) { P.junto = k === '0'; P.r.items = P.r.items.map((x, i) => { const v = x.j || x.a && x.u; if (!v || i !== P.el) return x; const { u, ...y } = x; return P.junto ? { ...y, j: v, c: v } : { ...y, j: v, u: v, c: v * x.q }; }); P.r.centavos = P.r.items.reduce((a, x) => a + x.c, 0); P.cif = cifraDe(P.r.centavos); pliego(); },
  async dictar() { if (P.oye) return; const p = P; P.oye = true; pliego(); let V = null; try { V = await escuchar(t('dictarS')); } catch { } if (P !== p) return; P.oye = false; const R = (V || []).map(v => dictado(v, db.idioma)).sort((a, b) => b.length - a.length)[0] || []; P.L = llenas([...P.L.filter(l => l.n || l.q), ...R.map(x => ({ n: x.n, q: String(x.q), mes: x.mes }))]); pliego(); if (!V) decir(et('noVoz')); else if (!R.length) decir(et('noOi')); },
  olvide: () => abrir({ v: 'olvide' }), olvideSi() { LL.olvidar(llave); guardarLlave(); cerrarTodo(); pintar(); decir(et('olvideOk')); },
  async pin(k) {
    if (pin.length > 3) return; pin = k === '<' ? pin.slice(0, -1) : pin + k; const caja = $(P ? '.pliego .puntos' : '.puntos'); if (caja) caja.outerHTML = puntos(); if (pin.length < 4) return;
    const x = pin; await new Promise(ok => setTimeout(ok, 90)); pin = '';
    if (P?.v === 'clave') { if (!P.uno) { P.uno = x; P.no = false; return pliego(); } if (P.uno !== x) { P.uno = ''; P.no = true; return pliego(); } llave = await LL.nueva(x); guardarLlave(); cerrarTodo(); pintar(); return decir(et('claveOk')); }
    const r = await LL.probar(llave, x); guardarLlave(); if (!r.bien) { pintar(); navigator.vibrate?.(60); return decir(r.espera ? et('claveEsp', { n: r.espera }) : et('claveMal')); }
    cerrada = false; const f = Date.now() - pidio < 6e4 ? despues : null; despues = null; $('#aviso').innerHTML = ''; pintar(); if (r.cancelada) decir(et('olvideNo'), [], 9000); else if (!f) pagosSolos(); f?.();
  },
  ajustes: () => abrir({ v: 'ajustes' }), pasar: () => abrir({ v: 'pasar', L: llenas(Array.isArray(db.pasando) ? db.pasando.filter(l => typeof l?.n === 'string' && typeof l.q === 'string') : []) }), respaldo, fotoCuad,
  idioma(i) { db.idioma = i; guardar(); pintar(); if (P) pliego(); },
  cli(i) {
    // Si ya se escribió lo que lleva, tocar a la persona lo apunta a su nombre
    const R = !P && !loLlevo && filtro.trim() && varios1(filtro).length !== 1 && !/^\D*$/.test(filtro) ? oirTodo([filtro], db.clientes, db.idioma, memoria).R || [] : [];
    if (R.length === 1 && (R[0].centavos || R[0].falta) && (!R[0].cliente || R[0].cliente.id === i)) return $('#q').blur(), confirmar({ ...R[0], cliente: cl(i), nombre: cl(i).nombre, opciones: [], parecido: false });
    abrir({ v: 'cli', i, q: P ? undefined : filtro });
  }, datos: () => abrir({ v: 'datos', i: P.i }), borrar: () => abrir({ v: 'borrar', i: P.i }), cuenta: () => mandarC(cl(P.i), P),
  recordar: i => abrir({ v: 'msj', i, de: P?.v === 'cobrar' }), 
  elige(i) { const c = cl(i), a = norm(P.r.nombre), r = { ...P.r, cliente: c, nombre: c.nombre, opciones: [] }; if (a && a !== norm(c.nombre)) r.aprende = a; confirmar(r); },
  otro() { abrir({ v: 'conf', r: { ...P.r, nombre: nomP(P.r.dicho || P.r.nombre), cliente: null, parecido: false, opciones: [], nueva: true }, cif: cifraDe(P.r.centavos), editar: !!exacto(P.r.dicho || P.r.nombre) }); },
  editar() { P.editar = true; P.fresca = true; leerFalta(); pliego(); }, tipo(i) { leerCampos(); P.r.tipo = i; pliego(); },
  tec(k) { if (P.v === 'conf' && P.duda) P.duda = 'fue'; let s = P.fresca && k !== '<' ? '' : P.cif || ''; if (P.v === 'cuantos' && (k === '.' && !mide(P.x) || k !== '<' && k !== '.' && s.replace('.', '').length > 3 - !s.includes('.'))) return; P.fresca = P.mal = false; if (k === '<') s = s.slice(0, -1); else if (k === '.') { if (!s.includes('.')) s = (s || '0') + '.'; } else if (!/\.\d\d$/.test(s) && s.replace('.', '').length < 7) s = s === '0' ? k : s + k; P.cif = s; leerCampos(); const y = $('.pliego').scrollTop; pliego(); $('.pliego').scrollTop = y; $('.pliego').style.animation = 'none'; },
  mov() { leerCampos(); const c = cl(P.i), m = cent(P.cif); if (!m) { P.mal = true; igualP(); return sacudir(); } apuntarV([{ c, tipo: P.tipo, centavos: m, nota: P.tipo === 'fio' ? P.que : '', extra: { suelto: P.tipo === 'fio' } }]); },
  apuntar() {
    leerCampos(); const vacia = document.querySelector('[data-it]') && P.r.items.findIndex(x => !x.c); if (vacia >= 0 && vacia !== null) { const i = $(`[data-it="${vacia}"]`); i.classList.add('mal'); return i.focus(); } if (!P.editar && P.r.falta && !leerFalta()) return; if (P.r.otro?.pide && !P.editar) { P.eligeO = true; igualP(); return sacudir(); } const r = P.r, m = cent(P.cif); if (!m) { P.editar = P.mal = true; pliego(); return sacudir(); } if (!r.cliente && !r.nombre.trim()) { P.editar = true; pliego(); const i = $('#cn'); i.classList.add('mal'); i.insertAdjacentHTML('afterend', `<small class="rojo">${et('faltaNo')}</small>`); i.focus(); return sacudir(); }
    // El nombre que se escribió ya existe, o se parece a alguien: no se abre otra cuenta sin preguntar
    if (!r.cliente) { const y = exacto(r.nombre); if (y && r.nueva) { P.editar = true; pliego(); $('#cn').focus(); return; } if (y) { r.cliente = y; r.nombre = y.nombre; if ($('#cn')) { P.editar = false; r.centavos = m; if (r.items?.reduce((a, x) => a + x.c, 0) !== m) delete r.items; return pliego(); } } else if (!r.nueva && $('#cn') && !P.padre) { const L = parecidos(r.nombre); if (L.length) return abrir({ v: 'cual', r: { ...r, dicho: r.nombre, centavos: m, opciones: L }, padre: P.padre }); } }
    if (P.padre) { const { R, i, era } = P.padre; if (r.nombre !== era) R.forEach((y, j) => { if (j !== i && y.nombre === era) Object.assign(y, { nombre: r.nombre, cliente: r.cliente }); }); R[i] = { ...r, centavos: m, duda: false, items: r.items && r.items.reduce((a, x) => a + x.c, 0) === m ? r.items : undefined }; return abrir({ v: 'varios', R }); }
    if (P.m) return corrigeM(P.m, x => { const n0 = x.nota, c0 = x.c, I = x.items; Object.assign(x, { c: m, tipo: r.tipo, nota: r.tipo === 'fio' ? r.concepto : '' }); if (r.tipo === 'fio' && r.items?.length > 1 && r.items.reduce((a, y) => a + y.c, 0) === m) x.items = r.items.map(limpiaI); else if (r.tipo === 'fio' && I?.length === 1 && r.concepto === n0) { const y = { ...I[0], c: m }; if (y.u) { if (y.q && m % y.q === 0) y.u = m / y.q; else delete y.u; } x.items = [y]; } else if (m !== c0 || r.concepto !== n0) delete x.items; });
    const mismas = r.items && r.items.reduce((a, x) => a + x.c, 0) === m && (!P.editar || !$('#cq') || $('#cq').value === r.items.map(x => x.n).join(', ')); apuntarV([{ c: r.cliente, nombre: r.nombre, tipo: r.tipo, centavos: m, nota: r.concepto, items: mismas ? itemsDe(r) : undefined, extra: { ...extra(r), suelto: !!r.items && !mismas } }]);
  },
  anular(i) { abrir({ v: 'anular', m: i, de: P.v === 'ver' ? P : undefined }); }, anularSi() {
    const m = db.movs.find(x => x.id === P.m), c = cl(m.cid); m.anulado = Date.now();
    // Era lo único de alguien que nació con ese apunte: tampoco queda la persona en la lista
    const sola = !c.tel && !c.limite && !c.promesa && !borr[c.id] && !db.movs.some(x => x.cid === c.id && !x.anulado), M = sola ? db.movs.filter(x => x.cid === c.id) : [];
    if (sola) { db.clientes = db.clientes.filter(x => x !== c); db.movs = db.movs.filter(x => x.cid !== c.id); } guardar(); const base = P.de?.de, sigue = base && !(base.v === 'cli' && sola); if (sigue) { pintar(); abrir(fresco(base)); } else { cerrarTodo(); pintar(); }
    decir(et(sola ? 'borradoC' : 'deshecho', { n: c.nombre }), [[t('deshacer'), () => { delete m.anulado; if (sola) { db.clientes.push(c); db.movs = [...db.movs, ...M].sort((a, b) => a.t - b.t); } guardar(); pintar(); if (P) { fresco(P); igualP(); } decir(et('regreso', { q: K.dinero(m.c) })); }]], 12000);
  },
  borrarSi() { const c = cl(P.i); db.clientes = db.clientes.filter(x => x !== c); const M = db.movs.filter(m => m.cid === c.id); db.movs = db.movs.filter(m => m.cid !== c.id); const I = M.filter(m => !m.anulado && !m.inicial).map(({ tipo, c, t, devol }) => ({ tipo, c, t, ...(devol ? { devol } : {}) })), i0 = db.idos; db.idos = [...(i0 || []), ...I]; delete borr[c.id]; guardaB(); guardar(); cerrarTodo(); pintar(); decir(et('borrado', { n: c.nombre }), [[t('deshacer'), () => { db.idos = (db.idos || []).filter(x => !I.includes(x)); db.clientes.push(c); db.movs = [...db.movs, ...M].sort((a, b) => a.t - b.t); guardar(); pintar(); decir(et('sinCambio')); }]], 15000); },
  paga(i) { P.paga = i; document.querySelectorAll('[data-a=paga]').forEach(b => b.classList.toggle('si', b.dataset.i === i)); },
  mandar() { const c = cl(P.i), de = P.de; const nt = $('#mn')?.value.trim(); if (nt) { if (!K.telefono(nt)) return $('#mn').focus(); c.tel = nt; } if ($('#mti')?.value.trim()) db.tienda = $('#mti').value.trim(); const txt = $('#mt').value; if (P.cual === undefined || typeof P.cual === 'number') { c.aviso = Date.now(); c.avisos = (c.avisos || 0) + 1; } guardar(); const u = K.enlace(c.tel, txt); if (!de) cerrarTodo(); pintar(); if (de) abrir({ v: 'cobrar' }); const l = document.createElement('a'); l.href = u; l.target = '_blank'; l.rel = 'noopener'; l.click(); },
  cierre() { AD.preparar(db); abrir({ v: 'cierre' }); setTimeout(() => { const x = $('.cuenta li:last-child .mon span'); if (!x) return; trazo(x, { type: 'underline', padding: 2, strokeWidth: 1.8, iterations: 1 }); trazo(x, { type: 'underline', padding: 6, strokeWidth: 1.8, iterations: 1, animationDuration: 700 }); }, 220); },
  // Pausa natural: el día ya se cerró y no hay nada a medias. Solo aquí puede salir un anuncio de pantalla completa.
  async cierreSi() { const primera = db.avisos === undefined; K.cerrar(db); guardar(); cerrarTodo(); pintar(); decir(et('racha1')); if (primera) { await pedirAvisos(true); if (db.avisos) decir(`${et('racha1')} ${et('avisoOn')}`, [], 7000); } if (await AD.pausa(db)) guardar(); },
  // Anuncio con premio: la persona lo pide. Si no hay anuncio, el reporte se abre igual.
  async mes() { const de = ['ajustes', 'hoy'].includes(P?.v) ? P : undefined; await AD.premio(); abrir({ v: 'mes', de }); },
  quitaI(i) { leerCampos(); P.duda = false; P.r.items.splice(+i, 1); P.r.concepto = P.r.items.map(x => x.n).join(', '); P.r.centavos = P.r.items.reduce((a, x) => a + x.c, 0); P.cif = cifraDe(P.r.centavos); P.r.falta = P.r.items.some(x => !x.c); igualP(); },
  quitaL(i) { const p = P, L = [...P.L], l = L[+i]; P.L.splice(+i, 1); P.L = llenas(P.L.filter(l => l.n || l.q)); igualP(); if (l.n || l.q) decir(et('filaNo', { n: l.n || `Q${l.q}` }), [[t('deshacer'), () => { p.L = L; if (P === p) igualP(); }]], 9000); },
  esOtro(i) { P.L[i].no = true; igualP(); },
  yaIba(d) { const [i, k] = d.split('|'); P.L[i].modo = k; igualP(); },
  agregar() {
    P.pagan ||= db.pagan;
    P.L.forEach(parte); const du = P.L.findIndex(l => vale(l) && !l.no && !exacto(l.n) && casi(l.n)); if (du >= 0) { P.duda = true; igualP(); return document.querySelectorAll('.lin')[du].scrollIntoView({ block: 'center' }); }
    const el = P.L.findIndex((l, i) => vale(l) && !l.modo && porDecir(l) && P.L.findIndex(x => vale(x) && norm(x.n) === norm(l.n)) === i); if (el >= 0) { P.elige = true; igualP(); document.querySelectorAll('.lin')[el].scrollIntoView({ block: 'center' }); return sacudir(); }
    const L = [], mal = P.L.filter(l => (l.n.trim() || l.q) && !vale(l));
    if (mal.length && !P.faltan) { P.faltan = true; igualP(); return document.querySelectorAll('.lin')[P.L.indexOf(mal[0])].scrollIntoView({ block: 'center' }); }
    for (const l of P.L.filter(vale)) { const y = L.find(x => norm(x.n) === norm(l.n)); if (y) y.q = cifraDe(cent(y.q) + cent(l.q)); else L.push({ ...l }); } if (!L.length) return $('[data-l]')?.focus();
    if (!P.pagan && L.some(l => (exacto(l.n)?.paga || 'nose') === 'nose')) { P.paso = true; return pliego(); }
    const antes = JSON.stringify(db.clientes), I = new Set(), filas = P.L.filter(l => l.n.trim() || l.q);
    for (const l of L) { const ya = exacto(l.n); if (ya && P.pagan && (ya.paga || 'nose') === 'nose') ya.paga = P.pagan; const c = ya || crear(nomP(l.n), P.pagan ? { paga: P.pagan } : {}), mas = ya ? sumaA(l, ya) : 0, aj = !!ya && !mas && !!K.saldo(db, ya.id), d = cent(l.q) + mas - (ya ? K.saldo(db, c.id) : 0); if (d) { const m = { id: K.id(), no: numero(), cid: c.id, tipo: d > 0 ? 'fio' : 'pago', c: Math.abs(d), nota: aj ? 'Ajuste de cuenta' : 'Saldo del cuaderno', inicial: true, ...(aj ? { ajuste: true } : {}), ...(l.mes >= 0 || aj ? {} : { antes: true }), t: l.mes >= 0 && !aj ? desdeMes(l.mes) : Date.now() }; db.movs.push(m); I.add(m.id); } }
    // A lo que le faltó la cantidad no se pierde: queda para seguir después
    if (mal.length) db.pasando = mal; else delete db.pasando; guardar(); cerrarTodo(); pintar(); scrollTo(0, 0);
    decir(et(L.length > 1 ? 'pasaron' : 'paso1', { n: L.length > 1 ? L.length : L[0].n.trim() }) + [mal.filter(l => muyG(l.q || '')), mal.filter(l => !muyG(l.q || ''))].map((M, i) => M.length ? ' ' + et(i ? 'pasaF' : 'pasaG1', { n: lista3(M.map(l => l.n.trim() || `Q${l.q}`)) }) : '').join(''), [[t('deshacer'), () => { db.movs = db.movs.filter(m => !I.has(m.id)); db.clientes = JSON.parse(antes); db.pasando = filas; guardar(); pintar(); }]], 12000);
  },
  verNube: () => abrir({ v: 'nube' }), async nubeSi() { await nube(true); cerrarTodo(); pintar(); decir(et('nubeOk')); }, nubeNo() { db.nubeNo = Date.now(); guardar(); cerrarTodo(); pintar(); },
  // El mismo texto que se publica en la web, en el idioma de la persona
  async privacidad() { const de = P?.v === 'ajustes' ? P : undefined, d = await fetch('privacidad.html').then(r => r.text()).then(x => new DOMParser().parseFromString(x, 'text/html').getElementById(db.idioma)).catch(() => null); d?.querySelector('h1')?.remove(); abrir({ v: 'privacidad', de, html: d?.innerHTML }); },
  async licencias() { const de = P?.v === 'ajustes' ? P : undefined; abrir({ v: 'licencias', de, txt: await fetch('licencias.txt').then(r => r.text()).catch(() => '') }); },
  async restaurar() { const f = await archivo('.json,application/json'); if (!f) return; try { abrir({ v: 'restaurar', d: K.leerRespaldo(await f.text()) }); } catch { decir(et('malCopia')); } },
  restaurarSi() { db = { ...P.d, respaldo: Date.now() }; guardar(); cerrarTodo(); pintar(); decir(et('recuperado')); }
};
// Mientras se escribe el nombre se proponen los clientes que ya están
const parecidos = n => { const k = norm(n); if (k.length < 2) return []; const o = casi(n); return [...new Set([o, ...db.clientes.filter(c => norm(c.nombre).split(' ').some(w => w.startsWith(k)) || norm(c.nombre).startsWith(k))])].filter(Boolean).slice(0, 3); };
const sugiere = () => { if (P.r.cliente) return ''; const y = exacto(P.r.nombre); if (y && P.r.nueva) return `<div class="aviso">${et('distinga', { n: y.nombre })}</div>`; if (P.r.nueva) return ''; return parecidos(P.r.nombre).map(c => `<button class="sug" data-a="esDe" data-i="${e(c.id)}">${inicial(c)}<span>${e(c.nombre)}</span><b class="num">${cerrada ? '' : Q(K.saldo(db, c.id))}</b></button>`).join(''); };
const igualP = () => { const y = $('.pliego').scrollTop; pliego(); $('.pliego').style.animation = 'none'; $('.pliego').scrollTop = y; };
// "Marta" no se aprende como otro nombre de Juana si ya hay una Doña Marta
const sinTit = n => norm(n).replace(/^(don|doña|dona|seño|seno|señora|señor|la|el) /, '');
const deOtro = (c, a) => db.clientes.some(o => o !== c && ` ${norm(o.nombre)} `.includes(` ${norm(a)} `));
const aliasClaros = () => { for (const c of db.clientes) if (c.alias?.some(a => deOtro(c, a))) c.alias = c.alias.filter(a => !deOtro(c, a)); };
const aprende = (c, a) => { if (deOtro(c, a)) return; if (db.clientes.some(o => o !== c && sinTit(o.nombre) === sinTit(a))) return; for (const o of db.clientes) if (o.alias) o.alias = o.alias.filter(z => z !== a); (c.alias ??= []).push(a); c.alias = c.alias.slice(-5); };
// Cambios en un apunte ya hecho: de persona o de fecha, siempre con Deshacer
function mueve(x, f, txt, nuevo) { const antes = { ...x }, vol = P?.de?.v === 'ver' && ['hoy', 'cli'].includes(P.de.de?.v) ? P.de.de : null; f(x); guardar(); if (!vol) cerrarTodo(); pintar(); if (vol) abrir(vol); decir(txt, [[t('deshacer'), () => { Object.assign(x, antes); if (nuevo) db.clientes = db.clientes.filter(c => c !== nuevo || db.movs.some(m => m.cid === c.id)); guardar(); pintar(); if (P) igualP(); decir(et('sinCambio')); }]], 12000); }
const pasarA = (i, c, nuevo) => mueve(db.movs.find(x => x.id === i), x => { x.cid = c.id; }, et('pasado', { n: c.nombre }), nuevo && c);
const ponFecha = (i, d) => K.hoy0(new Date(db.movs.find(x => x.id === i).t)) === K.hoy0(new Date(d)) ? cierra1() : mueve(db.movs.find(x => x.id === i), x => { const h = new Date(x.t), f = new Date(d); x.t = Math.min(Date.now(), new Date(f.getFullYear(), f.getMonth(), f.getDate(), h.getHours(), h.getMinutes(), h.getSeconds(), h.getMilliseconds()).getTime()); }, et('fechaOk', { d: fcorta(d) }));
// Lo que no traía precio se llena en el mismo vale
function leerFalta() { const r = P.r; if (!r.falta || !r.items) return true; let bien = true; document.querySelectorAll('[data-falta]').forEach(i => { const q = lee(i.value), x = r.items[+i.dataset.falta]; if (q) { if (x.q > 1 && Number.isInteger(x.q)) { x.u = q; x.c = q * x.q; } else { x.c = Math.round(q); delete x.u; } } else { if (bien) i.focus(); bien = false; i.classList.add('mal'); } }); r.centavos = r.items.reduce((a, x) => a + x.c, 0); P.cif = cifraDe(r.centavos); if (bien) r.falta = false; return bien; }
const nomP = s => s.trim().replace(/(^|\s)(\p{L})(\p{L}*)/gu, (x, a, b, c) => a && /^(el|la|los|las|de|del|y|viuda|vda)$/i.test(b + c) ? x : a + b.toUpperCase() + c);
const firma = () => { const m = $('#mt'); if (!m || db.tienda) return; const n = K.trato(cl(P.i).nombre), v = m.value.replace(/ ?Le saludamos de .*?\.(?= |$)/, ''), h = (n ? v.indexOf(n) + n.length : v.indexOf('.')) + 1; m.value = P.txt = P.firma && h ? `${v.slice(0, h)} Le saludamos de ${P.firma}.${v.slice(h)}` : v; alto(); };
const sacudir = () => { $('#cif')?.animate?.([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 180); };
// Tocar un precio lo escoge entero: lo que se escribe reemplaza, no se pega
document.addEventListener('focusout', ev => { const d = ev.target.dataset; if (d?.l === undefined || P?.v !== 'pasar' || !P.L[d.l]) return; const l = P.L[d.l], q = l.q; if (d.c === 'n') { parte(l); ev.target.value = l.n; if (l.q !== q) { const c = $(`[data-l="${d.l}"][data-c="q"]`); c.value = l.q; c.dispatchEvent(new Event('input', { bubbles: true })); } } guardaP(P); });
document.addEventListener('focusin', ev => { const i = ev.target; if (i.inputMode === 'decimal') setTimeout(() => { if (document.activeElement === i) i.select?.(); }, 60); });
// Un segundo toque en el mismo lugar, justo cuando la pantalla cambió, iba para el botón anterior: no se toma en cuenta.
document.addEventListener('click', ev => {
  const n = performance.now(), doble = n - dedo.t < (P ? 300 : 600) && Math.abs(ev.clientX - dedo.x) < 30 && Math.abs(ev.clientY - dedo.y) < 30 && cambio >= dedo.t; if (ev.detail) dedo = { x: ev.clientX, y: ev.clientY, t: n };
  const g = ev.detail && P?.v === 'cli' && P.tocado, b0 = ev.target.closest('[data-a]');
  if (g && n - g.t < 900 && Math.hypot(ev.clientX - g.x, ev.clientY - g.y) < 24 && !(b0?.dataset.a === 'toma' && b0.dataset.i === g.k)) { ev.preventDefault(); ev.stopPropagation(); P.tocado = { ...g, t: n }; return A.toma(g.k); }
  if (ev.detail && P?.v === 'cli') P.tocado = b0?.dataset.a === 'toma' ? { k: b0.dataset.i, x: ev.clientX, y: ev.clientY, t: n } : null;
  if (doble && ev.detail) { ev.preventDefault(); ev.stopPropagation(); }
}, true);
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b) { ev.preventDefault(); A[b.dataset.a](b.dataset.i); } else if (ev.target.classList.contains('velo') && !['conf', 'varios', 'num', 'pasar', 'datos', 'total', 'cual', 'quien'].includes(P?.v)) A.cerrar(); });
document.addEventListener('submit', ev => { if (ev.target.id !== 'fd') return; ev.preventDefault(); const c = cl(P.i); const n = $('#dn').value.trim(), viejo = c.nombre, otra = n && db.clientes.find(x => x !== c && norm(x.nombre) === norm(n)); delete c.prueba; if (n && !otra) c.nombre = n; const tl = $('#dt').value.trim(); if (tl && !K.telefono(tl) && tl !== P.malT) { P.malT = tl; $('#dt').classList.add('mal'); $('#dt').closest('label').querySelector('.aviso')?.remove(); $('#dt').closest('label').insertAdjacentHTML('beforeend', `<div class="aviso">${et('telMal')}</div>`); return $('#dt').focus(); } c.tel = tl; if (P.paga) c.paga = P.paga; const d = $('#dp').value; if (d) { const [y, m, x] = d.split('-').map(Number); c.promesa = new Date(y, m - 1, x).getTime(); } else delete c.promesa; if (/-/.test($('#dl').value) || $('#dl').value.trim() && !lee($('#dl').value) && !/^q?\s*0*$/i.test($('#dl').value.trim())) { $('#dl').classList.add('mal'); $('#dl').closest('label').querySelector('.aviso')?.remove(); $('#dl').closest('label').insertAdjacentHTML('beforeend', `<div class="aviso">${et('limMal')}</div>`); return $('#dl').focus(); } const l = lee($('#dl').value); if (l) c.limite = l; else delete c.limite; guardar(); pintar(); abrir(otra ? { v: 'unir', i: c.id, o: otra.id, viejo, n } : { v: 'cli', i: c.id }); });
// El nombre escrito en la etiqueta de la pasta queda guardado sin más pasos
for (const q of ['focusin', 'focusout']) document.addEventListener(q, ev => ev.target.id === 'pt' && ev.target.parentNode.classList.toggle('con', q === 'focusout' && !!ev.target.value));
document.addEventListener('keydown', ev => { if (ev.target.id === 'bq' && ev.key === 'Enter' && P.b.trim()) { ev.preventDefault(); return $('#br button')?.click(); } if (ev.target.id === 'qb' && ev.key === 'Enter' && P.b?.trim()) { ev.preventDefault(); return $('#ql [data-a=esNuevo], #ql button')?.click(); } if (ev.target.id === 'pt' && ev.key === 'Enter') ev.target.blur(); if (ev.target.dataset?.l !== undefined && ev.key === 'Enter') { ev.preventDefault(); const T = [...document.querySelectorAll('[data-l]')]; T[T.indexOf(ev.target) + 1]?.focus(); } });
document.addEventListener('input', ev => { if (ev.target.id === 'q') $('.barra').classList.toggle('larga', ev.target.value.length > 16); if (ev.target.dataset?.falta && $('.falP')) $('.falP').hidden = [...document.querySelectorAll('[data-falta]')].every(i => lee(i.value)); if (ev.target.id === 'cn' && $('#sg')) { P.r.nombre = ev.target.value; $('#sg').innerHTML = sugiere(); }
  if (ev.target.dataset?.it) { ev.target.classList.remove('mal'); leerCosas(); $('#ct').textContent = K.dinero(P.r.centavos); const c = P.r.cliente, s = (c ? K.saldo(db, c.id) : 0) - (P.m ? P.m.tipo === 'fio' ? P.m.c : -P.m.c : 0); if (!cerrada && !P.padre) $('#qd').innerHTML = quedaT(s + P.r.centavos); }
  if (ev.target.id === 'dd' && ev.target.value > '2000' && ev.target.value <= iso(Date.now())) { const [y, m, d] = ev.target.value.split('-').map(Number); return A.otroD(new Date(y, m - 1, d).getTime()); }
  if (ev.target.id === 'bq') { P.b = ev.target.value; $('#br').innerHTML = hallados(); }
  if (ev.target.id === 'qb') { P.b = ev.target.value; $('#ql').innerHTML = quienes(); }
  if (ev.target.dataset?.falta) { ev.target.classList.remove('mal'); const r = P.r, c = r.cliente, m = r.items.reduce((a, x, i) => { const y = $(`[data-falta="${i}"]`); return a + (y ? lee(y.value) * (x.q > 1 && Number.isInteger(x.q) ? x.q : 1) : x.c); }, 0); $('#vt').textContent = K.dinero(m); if (!cerrada) $('#vqd').innerHTML = quedaT((c ? K.saldo(db, c.id) : 0) + m); }
  const l = ev.target.dataset?.l; if (l !== undefined) { P.L[l][ev.target.dataset.c] = ev.target.dataset.c === 'q' ? cifraDe(leeS(ev.target.value)) || (/^\s*q?\s*0/i.test(ev.target.value) ? '0' : '') : ev.target.value; if (ev.target.dataset.c === 'n') delete P.L[l].modo; ev.target.classList.remove('mal'); if (l !== undefined) P.L.forEach((x, i) => { const d = $(`[data-nt="${i}"]`), h = notas(x, i); if (d && d.dataset.h !== h) d.innerHTML = d.dataset.h = h; }); if (+l === P.L.length - 1) { P.L.push({ n: '', q: '' }); $('#ls').insertAdjacentHTML('beforeend', linea(P.L.at(-1), P.L.length - 1)); } const b = $('[data-a=agregar]'), n = P.L.filter(vale).length; b.textContent = t('agregar', { n }); } if (ev.target.id === 'cv') { if (ev.target.checked) { ev.target.checked = false; pin = ''; abrir({ v: 'clave', uno: '' }); } else { const v = llave; llave = null; guardarLlave(); decir(et('claveFue'), [[t('deshacer'), () => { llave = v; guardarLlave(); if (P?.v === 'ajustes') igualP(); }]], 7000); } } if (ev.target.id === 'fx') document.querySelectorAll('.dias button').forEach((b, i) => b.classList.toggle('si', iso(K.hoy0() - i * K.DIA + 36e5) === ev.target.value)); if (ev.target.id === 'nu') nube(ev.target.checked); if (ev.target.id === 'av') pedirAvisos(ev.target.checked).then(() => { if ($('#av')) $('#av').checked = db.avisos; }); if (ev.target.id === 'mti') { P.firma = ev.target.value.trim(); firma(); } if (ev.target.id === 'pt') { db.tienda = ev.target.value.trim(); guardar(); } if (ev.target.id === 'mt') { P.txt = ev.target.value; alto(); } if (ev.target.id === 'at') { db.tienda = ev.target.value.trim(); guardar(); } });
// La misma tienda abierta en dos ventanas: cada una toma lo que guardó la otra antes de seguir
function alDia() {
  if (N() || !db) return; let s = null; try { s = localStorage.getItem(CLAVE); } catch { } if (!s || s === ultimoS) return;
  let r = null; try { r = K.sanar(JSON.parse(s)); } catch { } if (!r) return; ultimoS = s; db = r.db;
  if (P?.r?.cliente) P.r.cliente = cl(P.r.cliente.id) || P.r.cliente; if (!P && !oyendo && !['q', 'pt'].includes(document.activeElement?.id)) pintar();
}
addEventListener('storage', ev => { if (ev.key === CLAVE) alDia(); }); addEventListener('focus', alDia);
// Salirse en la última pregunta no pierde las cuentas: ya había tocado Agregar
addEventListener('pagehide', () => { if (P?.paso) A.paganT('nose'); dejaB(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && P?.paso) A.paganT('nose'); if (document.hidden) dejaB(); if (!document.hidden) alDia();
  if (document.hidden) salio = Date.now(); else if (llave && !cerrada && salio && Date.now() - salio > LL.FUERA) { if (P) { leerCampos(); if (P.v === 'conf' && P.r.falta) leerFalta(); } const p = ['precio', 'cuantos', 'busca'].includes(P?.v) ? P.de : P, cola = cola2; if (P) cerrarTodo(); if (p && (p.v === 'cli' && Object.keys(p.sel || {}).length || ['conf', 'varios', 'num', 'quien', 'total', 'cual'].includes(p.v))) { pidio = Infinity; despues = () => { cola2 = cola; abrir(p); }; } cerrada = true; pin = ''; franja = null; $('#aviso').innerHTML = ''; return pintar(); }
  if (!document.hidden && db && !P && !oyendo && !['q', 'pt'].includes(document.activeElement?.id)) pintar(); });

await cargar(); db.desde ??= Date.now(); leeB(); pintar(); if (volvio) decir(et('recuperado')); if (rescate) decir(et(rescate), [], 20000); if (quitada) decir(et('claveFuera')); programar(); AD.iniciar(db);
N()?.App?.addListener('backButton', () => { if (P) history.back(); else if (filtro) { filtro = ''; pintar(); } else N().App.exitApp(); });
if (!N() && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
