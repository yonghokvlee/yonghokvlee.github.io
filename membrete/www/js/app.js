import { MONEDAS, plata, crudo, casilla, porMedida, llave, porMon, miles, leeMonto, leeCant, cant, palabras as dichos, importe, totales, letras, leeLista, memoria, busca, recibido, vacia, normal, entero } from './core.js';
import { UI, HOJA, OFICIOS, MODELOS, UNIDADES, conUnidad, DE_QUE, plazo, impuesto, pct, fecha, fechaCorta, mesAnio } from './textos.js';
import { cuadra, TINTAS, acomodar, cargar, lienzo, pdf, tramoSvg, queToco, rotulo, tramos, opcional } from './hoja.js';
import { ico } from './iconos.js';
import SignaturePad from '../vendor/signature_pad.min.js';
import { sana, abrirLibro } from './libro.js';
import { leer, guardar, leerAparte, guardarAparte, compartir, whats, mandaTexto, leerFoto, guardarFoto, borrarFoto } from './telefono.js';

const $ = s => document.querySelector(s), app = $('#app'), capa = $('#capa');
const h = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const zona = Intl.DateTimeFormat().resolvedOptions(), REG = (navigator.language.split('-')[1] || '').toUpperCase();
const E = { v: 1, idioma: ['es', 'en', 'ko'].find(l => navigator.language.startsWith(l)) || 'es', mon: /Guatemala/.test(zona.timeZone) ? 'GTQ' : { GT: 'GTQ', US: 'USD', SV: 'USD', EC: 'USD', PA: 'USD', MX: 'MXN', HN: 'HNL', NI: 'NIO', CR: 'CRC', PE: 'PEN', CO: 'COP' }[REG] || (/Seoul/.test(zona.timeZone) ? 'KRW' : 'GTQ'), neg: { nombre: '', giro: '', of: '', tel: '', dir: '', letra: 'T1', tinta: 'azul' }, docs: [], precios: {}, sig: { cot: 1, rec: 1 }, copia: 0 };
const F = {}; // fotos ya leídas
let t = UI[E.idioma], V = { p: 'inicio' }, q = '', turno = 0;
const doc = () => E.docs.find(d => d.id === V.id), $$ = (c, m = E.mon) => plata(c, m);

// ---- Guardar: a cada cambio, sin botón
let reloj, cola = Promise.resolve();
let cerrado = false, relojC, ultima = ''; // cerrado: no se pudo ni leer lo guardado, así que no se escribe encima
function salvar() { clearTimeout(reloj); reloj = setTimeout(ya, 200); }
function ya() { clearTimeout(reloj); if (cerrado) return cola; const { v, sig, ...r } = E, s = JSON.stringify({ v, sig, ...r }); cola = cola.then(() => guardar('membrete', s)).then(() => { falla(false); ultima = s; clearTimeout(relojC); relojC = setTimeout(apartar, 1500); }, () => falla(true)); return cola; }
// Una segunda copia en otro archivo, por si el principal se daña
async function apartar() { clearTimeout(relojC); const s = ultima; ultima = ''; if (s && E.listo) try { await guardarAparte('ahora', s); } catch (e) { console.warn(e); } }
// Mientras no se pueda guardar, se dice todo el tiempo, no solo un instante
function falla(si) { const x = $('#malo'); x.hidden = !si; if (si) { x.innerHTML = `<span>${h(t.noGuardo)}</span><button data-a="reintenta">${h(t.otraVez)}</button>`; } }
// Al salir de la app, el renglón que se estaba escribiendo también se guarda
const sale = () => { const r = leerR(); if (r && (r.d || r.p != null)) { poner(r); if (R.i < 0) R.i = doc().lineas.length - 1; } ya().then(apartar); };
document.addEventListener('visibilitychange', () => document.hidden && sale()); addEventListener('pagehide', sale);
// El aviso sale encima de los botones: medio segundo deja pasar el toque que ya venía, y después un toque lo quita
$('#aviso').addEventListener('click', e => { if (!e.target.closest('button')) $('#aviso').innerHTML = ''; });
let ra; function aviso(s, accion, que, fijo) { clearTimeout(ra); $('#aviso').innerHTML = `<span>${h(s)}</span>` + (accion ? `<button>${h(que || t.deshacer)}</button>` : ''); if (accion) $('#aviso button').onclick = () => { $('#aviso').innerHTML = ''; accion(); }; const pie = $('.pie')?.getBoundingClientRect(); const arriba = V.p === 'editar' && !capa.innerHTML; $('#aviso').style.bottom = arriba ? 'auto' : (pie ? Math.max(0, innerHeight - pie.top) : 0) + 12 + 'px'; $('#aviso').style.top = arriba ? Math.max(8, ($('.barra')?.getBoundingClientRect().bottom || 0) + 4) + 'px' : 'auto'; if (!fijo) ra = setTimeout(() => $('#aviso').innerHTML = '', accion ? V.p === 'inicio' ? 10000 : 6500 : 3500); }

// ---- Pantallas con botón Atrás del teléfono
// history.back() tarda un instante. Lo que toque el historial mientras tanto espera su turno, para que los toques rápidos no lo enreden
let listaY = 0, ignora = 0; const pend = [], historia = f => { if (ignora || pend.length) pend.push(f); else f(); };
const ir = (v, reemplaza) => { cerrarCapa(); $('#aviso').innerHTML = ''; v.n = (V.n || 0) + (reemplaza ? 0 : 1); historia(() => history[reemplaza ? 'replaceState' : 'pushState'](v, '')); V = v; pintar(); scrollTo(0, 0); };
const ENTRADA = ['bienvenida']; // solo la primera vez: después, Atrás se las salta
let alCerrar = null;
let freno = ''; // por qué todavía no se puede dar «Listo»
const abrir = (html, fin) => { freno = ''; $('#aviso').innerHTML = ''; if (!capa.innerHTML) { const v = { ...V, capa: 1 }; historia(() => history.pushState(v, '')); } capa.innerHTML = `<div class="cajon" role="dialog" aria-modal="true">${html}</div>`; alCerrar = fin || null; };
function cerrarCapa() { if (capa.innerHTML) { capa.innerHTML = ''; alCerrar = null; } }
// Cierra al instante y luego limpia el historial, para que un toque rápido no pierda lo escrito
const cierra = () => { if (!capa.innerHTML) return; alCerrar?.(); cerrarCapa(); pintar(true); historia(() => { ignora++; history.back(); }); };
addEventListener('popstate', e => { if (ignora) { ignora--; while (pend.length && !ignora) pend.shift()(); return; } if (capa.innerHTML) { alCerrar?.(); cerrarCapa(); pintar(true); return; } const v = e.state || { p: 'inicio' }; if (v.capa || E.listo && ENTRADA.includes(v.p)) return history.back(); if (V.p === 'inicio' && v.p !== 'inicio' && (v.n || 0) <= (V.n || 0)) return history.back(); /* desde la lista, Atrás sale; no vuelve a una hoja ya vista */ $('#aviso').innerHTML = ''; if (V.p === 'editar') dejar(); V = v; if (V.id && !doc()) V = { p: 'inicio' }; pintar(); scrollTo(0, V.p === 'inicio' ? listaY : 0); listaY = 0; });
let desdeNeg = null, noLeido = {}, montoEra = null, grande = {}; // grande: el monto que se escribió y no se pudo leer
function dejar() { const d = doc(); if (d?.tipo === 'rec' && (d.hecho || d.env) && !d.monto && montoEra) { d.monto = montoEra; conc(d); tocar(d); const m = $$(d.monto, d.mon); setTimeout(() => aviso(t.noCero(m))); } if (d && !d.env && (!d.ed && !acabada(d) || vacia(d))) E.docs = E.docs.filter(x => x !== d); salvar(); }

const idiomas = () => `<div class="op idis">${Object.keys(UI).map(l => `<button data-a="idioma" data-i="${l}" lang="${l}" aria-pressed="${E.idioma === l}">${{ es: 'Español', en: 'English', ko: '한국어' }[l]}</button>`).join('')}</div>`;
const barra = (der = '') => `<div class="barra"><button class="vol" data-a="atras">${ico('atras')}${t.atras}</button>${der}</div>`;
const L = () => HOJA[doc()?.idioma || E.idioma];
const tinta = () => `style="--ink:${TINTAS[E.neg.tinta]}"`;
function pintar(quieto) {
  if (cerrado) return void (app.innerHTML = `<div class="papel" style="margin-top:20vh"><h1 style="font-size:22px">${t.noAbre}</h1><p style="margin:10px 0 20px">${t.noAbreP}</p><button class="bot lleno" style="width:100%" data-a="recarga">${t.otraVez}</button></div>`);
  t = UI[E.idioma]; document.documentElement.lang = E.idioma; if (V.p !== 'inicio') $('#app').classList.remove('busco'); const y = scrollY; clearInterval(vuelta);
  app.innerHTML = { inicio, bienvenida, editar, hoja: vista, membrete, precios, portada }[V.p === 'inicio' && !E.listo ? 'portada' : V.p]();
  if (V.p === 'hoja') mostrar(); else if (V.p === 'editar') cargarFotos(doc()).then(() => document.querySelectorAll('[data-foto]').forEach(x => { x.src ||= F[x.dataset.foto]?.src; })); if (quieto) scrollTo(0, y); crecer(); encajar(); mirar(); ejemplo(); armarPortada(); color();
}
document.fonts?.ready.then(() => encajar()); // el nombre se mide con su propia letra, no con la que había mientras cargaba
// Hojas de verdad en pequeño, dibujadas solo cuando se asoman
// Lo que ya se mandó o se firmó no cambia aunque después cambien el teléfono, el logo o la firma del negocio.
// Con cada versión se guardan los datos de ese día; logo y firma, una sola vez, en E.piezas
const ids = new WeakMap(), pid = o => { if (!o) return ''; if (!ids.has(o)) { let a = 7, b = 11; for (const c of JSON.stringify(o)) { a = Math.imul(a ^ c.charCodeAt(0), 16777619); b = Math.imul(b + c.charCodeAt(0), 1540483477); } ids.set(o, (a >>> 0).toString(36) + (b >>> 0).toString(36)); } return ids.get(o); };
const deHoy = () => { const { logo, firma, ...n } = E.neg; return { ...n, conLogo: !!logo, conFirma: !!firma, logoId: pid(logo), firmaId: pid(firma) }; };
const arma = n => ({ ...n, logo: n.conLogo ? E.piezas?.[n.logoId] || E.neg.logo : undefined, firma: n.conFirma ? E.piezas?.[n.firmaId] || E.neg.firma : undefined });
const quieto = d => { if (!d.env || cambio(d)) return null; const x = d.hist?.find(y => y.rev === d.rev); if (!x) return null; const n = JSON.parse(x.h).neg; return n && TINTAS[n.tinta] ? n : null; };
// El oficio elegido de la lista sale en el idioma de cada hoja, no en el de la app
const giroEn = (g, l) => Object.values(OFICIOS).find(o => Object.values(o).some(v => v[0] === g))?.[l][0] || g;
const negDe = d => { const n = quieto(d); return n ? arma(n) : { ...E.neg, giro: giroEn(E.neg.giro, d.idioma) }; };
const otrosDatos = d => { const n = quieto(d), y = deHoy(); return !!n && (giroEn(n.giro, d.idioma) !== giroEn(y.giro, d.idioma) || ['nombre', 'tel', 'dir', 'cuenta', 'letra', 'tinta', 'conLogo', ...(n.firmaId ? ['conFirma'] : [])].some(k => (n[k] || '') !== (y[k] || '')) || ['logoId', ...(n.firmaId ? ['firmaId'] : [])].some(k => n[k] !== undefined && n[k] !== y[k])); };
const buenaPieza = o => o && typeof o === 'object' && (/^data:image\/(png|jpeg);base64,[\w+/=]+$/.test(o.src) || Array.isArray(o.tr) && o.tr.every(a => Array.isArray(a) && a.every(Number.isFinite)));
const juntaPiezas = x => { for (const [k, o] of Object.entries(x || {})) if (/^\w+$/.test(k) && buenaPieza(o) && !E.piezas?.[k]) (E.piezas ||= {})[k] = o; };
const minis = new Map(), ojo = new IntersectionObserver(es => es.forEach(async e => { if (!e.isIntersecting) return; ojo.unobserve(e.target); const x = e.target, d = E.docs.find(y => y.id === x.dataset.mini); if (!d) return; const k = clave(d); try { let c = minis.get(k); if (!c) { const g = negDe(d); await cargar(JSON.stringify([d, g.nombre])); c = await lienzo(acomodar(d, g), 0, 150); minis.set(k, c); } x.replaceChildren(c); } catch (y) { console.warn(y); } }), { rootMargin: '200px' });
const mirar = () => document.querySelectorAll('[data-mini]').forEach(x => ojo.observe(x));
async function ejemplo() {
  const x = $('#ejemplo'); if (!x) return; const o = (OFICIOS[E.neg.of] || OFICIOS.carp)[E.idioma], k = { CRC: 100, COP: 1000, KRW: 1000, USD: .2 }[E.mon] || 1;
  const d = { tipo: 'cot', num: 1, fecha: hoy(), cli: { n: { es: 'Doña Marta Estrada', en: 'Martha Evans', ko: '김민수' }[E.idioma] }, trabajo: o[2], lineas: [{ d: o[1], c: 2, p: 85000 * k }, { d: o[2], c: 1, p: 140000 * k }, { d: o[5], c: 1, p: null }], c: { ant: 50, ent: { n: 8, u: 'd' } }, idioma: E.idioma, mon: E.mon };
  const neg = { ...E.neg, nombre: E.neg.nombre || t.letra0 }; await cargar(JSON.stringify([d, neg.nombre]) + (E.idioma === 'ko' ? '가' : '')); const c = await lienzo(acomodar(d, neg), 0, 1000); if (x.isConnected) x.replaceChildren(c);
}
// Baja la letra hasta que quepa la palabra más larga (nombres) o todo el renglón (casillas)
function encajar() { document.querySelectorAll('.nom,.neg span,.tot b,.par b').forEach(x => { x.style.fontSize = ''; x.style.overflowWrap = 'normal'; let n = parseFloat(getComputedStyle(x).fontSize); const alto = x.matches('.neg span') ? 2.6 : x.matches('.gr') ? 3.6 : 9; while ((x.scrollWidth > x.clientWidth + 1 || x.offsetHeight > n * alto) && n > 14) x.style.fontSize = --n + 'px'; x.style.overflowWrap = ''; }); }
const crecer = () => document.querySelectorAll('textarea').forEach(x => { x.style.height = 'auto'; x.style.height = x.scrollHeight + 2 + 'px'; });

// ---- Portada: solo antes de la primera hoja. Hojas de verdad, dibujadas aquí mismo, de tres oficios distintos.
let vuelta = 0;
const color = () => { const x = V.p === 'inicio' ? E.listo ? TINTAS[E.neg.tinta] : TINTAS[MUESTRAS[0].tinta] : '#CBD3D6'; $('meta[name=theme-color]').content = x; };
const MUESTRAS = [
  { letra: 'T2', tinta: 'azul', of: 'carp', n: { es: 'Muebles Ávila', en: 'Avila Woodwork', ko: '한결 목공방' }, c: { es: 'Doña Marta Estrada', en: 'Martha Evans', ko: '김민수' }, p: [1850, 6400, 900] },
  { letra: 'T3', tinta: 'vino', of: 'herr', n: { es: 'Herrería El Quetzal', en: 'Quetzal Metalworks', ko: '대한 철공소' }, c: { es: 'Colegio Santa Lucía', en: 'St. Lucy School', ko: '한빛 유치원' }, p: [7850, 1200, 485] },
  { letra: 'T1', tinta: 'verde', of: 'even', n: { es: 'Banquetes Sandra', en: 'Sandra’s Catering', ko: '정가네 출장뷔페' }, c: { es: 'Boda Pérez Xicará', en: 'Pérez Wedding', ko: '박지훈 결혼식' }, p: [65, 1400, 950] },
];
function portada() {
  return `<div class="portada">${MUESTRAS.map((m, i) => `<div class="fondo${i ? '' : ' ve'}" style="background:${TINTAS[m.tinta]}"></div>`).join('')}<div class="barra">${idiomas()}</div><h1>${t.lema}</h1><ol>${[1, 2, 3].map(i => `<li>${t['paso' + i]}</li>`).join('')}</ol>
  <div class="mesa" aria-hidden="true">${MUESTRAS.map((_, i) => `<div class="juego${i ? '' : ' ve'}"><i class="cotz"></i><i class="recb"></i></div>`).join('')}</div>
  <div class="abajo"><button class="bot claro" data-a="poner">${t.empezar}</button><button class="lisa" data-a="traer">${t.yaTengo}</button></div></div>`;
}
function muestra(m, i) {
  const l = E.idioma, k = { CRC: 100, COP: 1000, KRW: 1000, USD: .2 }[E.mon] || 1;
  const neg = { nombre: m.n[l], giro: OFICIOS[m.of][l][0], tel: '5555 0100', dir: '', letra: m.letra, tinta: m.tinta }, base = { fecha: hoy(), cli: { n: m.c[l] }, idioma: l, mon: E.mon }, li = m.p.map((x, j) => ({ d: OFICIOS[m.of][l][j + 1], c: m.of === 'even' && !j ? 80 : j ? 1 : 2, p: x * 100 * k }));
    const cot = { ...base, tipo: 'cot', num: 12 + i, trabajo: OFICIOS[m.of][l][1], lineas: li, c: { ant: 50, ent: { n: 8, u: 'd' } } };
  return { cot, neg, base };
}
async function armarPortada() {
  const P = $('.portada'); if (!P) return; const l = E.idioma, js = [...P.querySelectorAll('.juego')], fs = [...P.querySelectorAll('.fondo')], an = Math.min(1000, Math.round(P.clientWidth * .64 * Math.min(2, devicePixelRatio || 1)));
  const respiro = () => new Promise(o => (window.requestIdleCallback || setTimeout)(o, { timeout: 400 })); // entre dibujo y dibujo, deja libre la pantalla
  await cargar(l === 'ko' ? '가' : '');
  const hacer = async (m, i) => {
    const { cot, neg, base } = muestra(m, i), T = totales(cot).total, rec = acomodar({ ...base, tipo: 'rec', num: 31 + i, monto: T - Math.round(T / 2), tot: T, antes: Math.round(T / 2), concepto: HOJA[l].concSal(cot.trabajo), forma: 'tr', lineas: [] }, neg);
    if (i) await respiro(); const a = await lienzo(acomodar(cot, neg), 0, an); if (i) await respiro(); const r = await lienzo(rec, 0, an, false), s = await lienzo(rec, 0, an, true); s.className = 'sello';
    js[i].children[0].replaceChildren(a); js[i].children[1].replaceChildren(r, s); js[i].hecho = 1; if (!i) P.classList.add('armada');
  };
  await hacer(MUESTRAS[0], 0);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; let v = 0; clearInterval(vuelta);
  vuelta = setInterval(() => { if (!P.isConnected) return clearInterval(vuelta); const w = (v + 1) % js.length; if (document.hidden || !js[w].hecho) return; for (const g of [js, fs]) { g[v].classList.remove('ve'); g[w].classList.add('ve'); } v = w; $('meta[name=theme-color]').content = TINTAS[MUESTRAS[v].tinta]; }, 4200);
  await new Promise(o => setTimeout(o, 1700)); // las otras dos, cuando el sello ya cayó
  for (const i of [1, 2]) { if (!P.isConnected) return; await hacer(MUESTRAS[i], i); }
}

// ---- Primera vez: ver su nombre impreso, y de ahí directo a la primera hoja
function bienvenida() {
  const n = E.neg;
  return barra(idiomas()) + `<div class="papel" ${tinta()}><div class="cab"><div class="nom gr ${n.letra}" id="muestra">${h(n.nombre || t.letra0)}</div></div>
  <h1 class="preg">${t.bien1}</h1><label class="campo"><textarea class="gr" id="nombre" data-n="nombre" rows="1" placeholder="${t.bien1p}" aria-label="${t.bien1}" autocomplete="organization" autocapitalize="words" enterkeyhint="next" maxlength="110">${h(n.nombre)}</textarea></label>
  <label class="campo"><span>${t.telO}</span><input id="tel" data-n="tel" type="tel" value="${h(n.tel)}" autocomplete="tel" maxlength="40"></label></div>${pieNuevo('margin-top:20px')}<p class="queson">${t.queSon}</p>`;
}
const pieNuevo = (x = '') => `<div class="pie" style="${x}"><button class="bot lleno" data-a="nuevo" data-i="cot">${t.cotizar}</button><button class="bot" data-a="nuevo" data-i="rec">${t.darRec}</button></div>`;
const letrasBot = () => `<div class="campo"><span>${t.letra}</span></div><div class="letra">${Object.keys(t.letras).map(k => `<button class="${k}" data-a="letra" data-i="${k}" aria-pressed="${E.neg.letra === k}">${t.letras[k]}</button>`).join('')}</div>`;

// ---- Inicio
const dia = d => d.revF || d.fecha; // la fecha que lleva la hoja
const orden = () => [...E.docs].sort((a, b) => dia(b).localeCompare(dia(a)) || (b.id < a.id ? -1 : 1));
const cambio = d => d.env && (d.tocado || d.envRev && d.envRev !== d.rev);
// «Ya aceptó» vale para el total de ese momento: si el precio cambia, hay que volver a preguntarle
const acepto = d => d.acepta || d.si && d.si === totales(d).total;
// Lo que falta cobrar de una cotización: solo cuenta si el cliente ya dijo que sí o ya dio algo
// Un recibo suelto que es parte de un total: falta el resto, salvo que ya haya otro que lo continúe
// Los que se hicieron uno tras otro llevan la misma raíz: lo de antes se suma siempre de nuevo, no se copia
const grupo = d => E.docs.filter(x => x.raiz === d.raiz && !x.de && x.id !== d.id && (x.env || x.hecho)), previo = (a, d) => a.fecha < d.fecha || a.fecha === d.fecha && a.num < d.num;
const antesDe = d => d.de ? recibido(E.docs, { id: d.de }, d) : d.raiz ? (d.ini || 0) + grupo(d).filter(x => previo(x, d)).reduce((a, x) => a + (x.monto || 0), 0) : d.antes || 0;
const enCadena = c => { c.raiz ||= c.id; c.ini ??= c.antes || 0; return { raiz: c.raiz, ini: c.ini }; };
const sigueEn = d => d.raiz ? grupo(d).some(x => previo(d, x)) : E.docs.some(x => x !== d && x.tipo === 'rec' && !x.de && x.tot === d.tot && x.mon === d.mon && (x.env || x.hecho) && (x.antes || 0) > (d.antes || 0) && normal(x.cli.n) === normal(d.cli.n));
const porCobrar = d => { if (d.tipo === 'rec') return !d.de && d.tot && (d.env || d.hecho) ? sigueEn(d) ? 0 : Math.max(0, (d.meta ?? d.tot) - antesDe(d) - (d.monto || 0)) : 0; const r = recibido(E.docs, d); if (!d.env && !r) return 0; const T = totales(d).total; return Math.max(0, (r || d.si || acepto(d) ? T : 0) - r); }; // el total de hoy, el mismo que enseña la fila; si el cliente aceptó otro, la fila lo dice
const subio = d => d.si && !acepto(d) && d.si < totales(d).total, otroSi = d => d.si && !acepto(d);
// Un recibo se corrigió o se borró después: lo que tiene el cliente ya no dice la verdad, aunque la persona no haya abierto esta hoja
const callada = d => d.tipo === 'cot' && d.elige && d.eligeT === totales(d).total && recibido(E.docs, d) > 0 && !d.acepta;
const atrasada = d => { if (!d.env || cambio(d)) return false; if (d.tipo === 'cot') return d.reciDe ? Object.entries(d.reciDe).some(([k, m]) => { const x = E.docs.find(y => y.id === k); return !x || x.monto !== m || x.de !== d.id; }) : recibido(E.docs, d) < (d.reciEnv || 0); return antesDe(d) !== (d.antes || 0); };
const vencio = d => { const v = d.c.val; if (!v?.n || !v.u) return false; const f = new Date((d.revF || d.fecha) + 'T12:00'); if (v.u === 'm') f.setMonth(f.getMonth() + v.n); else if (v.u === 'a') f.setFullYear(f.getFullYear() + v.n); else f.setDate(f.getDate() + v.n * (v.u === 's' ? 7 : 1)); return f < new Date(hoy() + 'T00:00'); };
const acabada = d => d.env || d.hecho || d.listo && d.lineas.length;
function estado(d) {
  if (d.tipo === 'rec' && !V.cob && porCobrar(d)) return `${h(t.queda1($$(porCobrar(d), d.mon)))}${d.env && !cambio(d) ? '' : `, <span class="falta">${(d.env ? t.cambio : t.borrador).toLowerCase()}</span>`}`;
  if (V.cob && !recibido(E.docs, d) && otroSi(d)) return h(t.aceptoPor($$(d.si, d.mon))); if (V.cob) return h(t.totalDe($$(d.tipo === 'rec' ? d.meta ?? d.tot : totales(d).total, d.mon))) + ((cambio(d) || atrasada(d)) && !callada(d) ? `, <span class="falta">${t.cambio.toLowerCase()}</span>` : ''); if (!d.env && !(d.tipo === 'cot' && recibido(E.docs, d))) return `<span class="falta">${acabada(d) ? t.borrador : t.sinTerminar}</span>`; if ((cambio(d) || atrasada(d)) && !callada(d)) { const r = d.tipo === 'cot' && recibido(E.docs, d), T = r && totales(d).total; if (r && r === T) return t.pagada; /* ya le pagaron todo: no queda nada que mandar */ const s = d.tipo !== 'cot' ? '' : r ? r > T ? t.demas1($$(r - T, d.mon)) : r === T ? t.pagada : t.queda1($$(T - r, d.mon)) : d.si ? t.aceptoPor($$(d.si, d.mon)) : ''; return `${s ? h(s) + ', ' : ''}<span class="falta">${s ? t.cambio.toLowerCase() : t.cambio}</span>`; } if (d.tipo === 'rec') return t.recEnv;
  const r = recibido(E.docs, d), T = totales(d).total; return !r ? (acepto(d) ? t.aceptada : otroSi(d) ? h(t.aceptoFalta($$(d.si, d.mon))) : vencio(d) ? `<span class="falta">${t.vencida}</span>` : t.espera) : r > T ? `<span class="falta">${h(t.demas1($$(r - T, d.mon)))}</span>` : r === T ? t.pagada : h(t.queda1($$(T - r, d.mon)));
}
const cuanto = d => d.tipo === 'rec' ? d.monto || 0 : totales(d).total;
const palabras = d => normal([d.cli.n, d.trabajo, d.concepto, ...(d.lineas || []).map(l => l.d)].join(' '));
const halla = (d, k) => !k || normal([d.cli.n, d.trabajo, d.concepto, `${HOJA[E.idioma][d.tipo]} ${d.num}`, $$(cuanto(d), d.mon), crudo(cuanto(d)), mesAnio(dia(d), E.idioma), ...(d.lineas || []).map(l => l.d)].join(' ')).includes(k);
// Si nadie tiene la frase tal cual, se buscan las palabras por separado
const buscador = k => !k.includes(' ') || E.docs.some(d => halla(d, k)) ? d => halla(d, k) : d => { const s = palabras(d); return k.split(' ').every(w => s.includes(w)); };
// Una suma por moneda: nunca se mezclan ni se esconde una
const porMoneda = (ds, f) => { const s = {}; for (const d of ds) { const c = f(d); if (c) s[d.mon] = (s[d.mon] || 0) + c; } return Object.keys(s).sort((a, b) => (b === E.mon) - (a === E.mon)).map(m => $$(s[m], m)).join(' + '); };
// Con un nombre en el buscador, el total por cobrar es solo el de ese cliente
const cobrarDe = () => q.trim() ? t.cobrarDe(q.trim().slice(0, 14)) : t.cobrar;
const debe = () => porMoneda(E.docs.filter(buscador(normal(q))), porCobrar) || $$(0);
function filas() {
  const cb = $('[data-a=vercob] b'); if (cb) { cb.textContent = debe(); cb.previousSibling.textContent = cobrarDe(); }
  const k = normal(q); if ($('.mes.rm')) $('.mes.rm').hidden = !!k && !V.rec; const va = buscador(k); let ds = orden().filter(d => va(d) && (!V.cob || porCobrar(d)) && (!V.rec || delMesR(d))); const todo = ds.length; ds = ds.slice(0, V.mas ? 1e9 : 60);
  let m = ''; return ds.map(d => { const x = mesAnio(dia(d), E.idioma), c = x !== m ? `<h2>${m = x}${!V.cob && !k && dia(d).slice(0, 7) !== hoy().slice(0, 7) && delMes(dia(d).slice(0, 7)) ? `<span>${h(t.recMes(delMes(dia(d).slice(0, 7))))}</span>` : ''}</h2>` : '', que = d.cli.n && (d.oi && d.oi === E.idioma ? d.o : d.trabajo) || (d.base && !d.suyo ? concEn(d, E.idioma) : d.concepto) || (d.lineas || []).filter(l => !l.op).sort((a, b) => importe(b) - importe(a)).map(l => l.d).join(', '); return c + `<button class="fila" data-a="abre" data-i="${d.id}"><i class="mini" data-mini="${d.id}"></i><div><span><span class="n">${h(d.cli.n || d.trabajo || t.sinNombre)}</span><span class="m${acabada(d) || d.tipo === 'cot' && recibido(E.docs, d) ? '' : ' medio'}">${$$(V.cob ? porCobrar(d) : cuanto(d), d.mon)}</span></span>${que ? `<small class="q">${h(que)}</small>` : ''}<span><small>${HOJA[E.idioma][d.tipo]} ${d.num}, ${fechaCorta(d.revF || d.fecha, E.idioma)}</small><small>${estado(d)}</small></span></div></button>`; }).join('') + (todo > ds.length ? `<button class="fila" data-a="mas">+ ${todo - ds.length}</button>` : '') || `<div class="vacio"><p>${t.nada}</p></div>`;
}
const delMesR = d => d.tipo === 'rec' && (d.env || d.hecho) && d.fecha.startsWith(hoy().slice(0, 7));
const delMes = m => porMoneda(E.docs.filter(d => d.tipo === 'rec' && (d.env || d.hecho) && d.fecha.startsWith(m)), d => d.monto);
const sinCopia = () => E.docs.filter(d => d.mod > E.copia).length;
function inicio() {
  for (const d of E.docs) if (d.tipo === 'rec' && (d.de || d.raiz)) { const an = antesDe(d); if (an !== (d.antes || 0)) { d.antes = an; conc(d); if (d.env) tocar(d); d.sinc = Date.now(); salvar(); } } // al mover o borrar un recibo, sus hermanos se ponen al día sin abrirlos
  const n = E.neg, s = sinCopia();
  const rm = delMes(hoy().slice(0, 7));
  const cob = E.docs.some(porCobrar), np = memoria(E.docs, E.precios).renglones.filter(x => x.p != null).length;
  return `<div class="techo" ${tinta()}><div class="barra">${idiomas()}</div><button class="neg" data-a="membrete"><span class="${n.letra}">${h(n.nombre || t.letra0)}</span><small>${t.membrete}</small>${ico('ajuste')}</button></div>
  <div class="papel lista">${E.res ? `<div class="rescate" role="alert"><b>${t.resT}</b><p>${h(t.resP(E.res.n, E.res.f))}</p><div class="lin">${E.res.k ? `<button class="azul" data-a="sacaroto">${t.resG}</button>` : ''}<button class="azul" data-a="resya">${t.resOk}</button></div></div>` : ''}${s >= 15 ? `<div class="recado"><span>${t.copiaAviso(s)}</span><button class="lisa" data-a="sacar">${t.sacar}</button></div>` : ''}${E.docs.length ? `<div class="par">${cob ? `<button data-a="vercob" aria-pressed="${!!V.cob}"><small>${h(cobrarDe())}</small><b>${debe()}</b></button>` : ''}<button data-a="verprecios"><small>${t.precios}</small><b class="ve2">${np || 0}${ico('ajuste')}</b></button></div>` + (V.cob ? `<p class="mes"><button class="lisa" data-a="vercob">${t.verTodo}</button>${t.soloCob}</p>` : rm ? V.rec ? `<p class="mes rm"><button class="lisa" data-a="vercob">${t.verTodo}</button>${h(t.mesRec(mesAnio(hoy(), E.idioma), rm))}</p>` : `<button class="mes rm" data-a="verrec"${normal(q) ? ' hidden' : ''}>${h(t.mesRec(mesAnio(hoy(), E.idioma), rm))}</button>` : '') + (E.docs.length > 7 || q.trim() ? `<input class="busca" id="busca" type="search" value="${h(q)}" placeholder="${t.buscar}" aria-label="${t.buscar}">` : '') + `<div id="filas">${filas()}</div>` : `<div class="vacio"><h1 style="font-size:20px">${t.vacio}</h1><p>${t.vacio2}</p></div>${np ? `<div class="par"><button data-a="verprecios"><small>${t.precios}</small><b class="ve2">${np}${ico('ajuste')}</b></button></div>` : ''}<div class="ejemplo" id="ejemplo" aria-hidden="true"></div>`}</div>
  ${pieNuevo()}`;
}
// Cada cliente recibe sus hojas en el idioma de la última que se le hizo
const suIdioma = d => { const u = [...E.docs].sort((a, b) => b.mod - a.mod).find(x => x !== d && normal(x.cli.n) === normal(d.cli.n)); if (u && !d.env && !d.de && !d.lineas.length && !d.trabajo && d.idioma !== u.idioma) { d.idioma = u.idioma; salvar(); } if (u && u.mon !== d.mon && !d.env && !d.monto && !d.tot && !d.lineas.length && puedeMon(d) && !d.monSuya && !(E.monF > u.mod)) { const era = d.mon, pon = m => { d.mon = m; d.monSuya = 1; salvar(); if (doc() !== d) return; const s = MONEDAS[m].s.trim(), et = $('#monto')?.previousElementSibling; if (et) et.textContent = `${t.cantidad} (${s})`; if ($('.tot b')) $('.tot b').textContent = $$(0, m); document.querySelectorAll('[data-a=monedah]').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === m)); }; pon(u.mon); aviso(t.cliMon(MONEDAS[u.mon].s.trim()), () => pon(era), t.monVuelve(MONEDAS[era].s.trim())); } };
document.addEventListener('change', e => { if (e.target.id === 'cli' && doc()) suIdioma(doc()); });
const siguiente = tipo => Math.max(E.sig[tipo], ...E.docs.filter(d => d.tipo === tipo).map(d => d.num + 1));
// Las reglas del negocio (anticipo, vigencia, impuesto) de la última cotización enviada. No se ponen solas: se ofrecen
const reglas = () => { const u = E.docs.filter(d => d.tipo === 'cot' && d.env).sort((a, b) => b.env - a.env)[0]; return Object.fromEntries(['ant', 'val', 'gar', 'imp'].filter(k => u?.c[k] && !u.c[k].m).map(k => [k, u.c[k]])); };
function crear(tipo, base = {}) {
  const d = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tipo, num: siguiente(tipo), fecha: hoy(), mod: Date.now(), cli: { n: '' }, trabajo: '', lineas: [], c: {}, desc: 0, nota: '', idioma: E.hojaIdioma || E.idioma, mon: E.mon, rev: 1, ...base };
  E.docs.push(d); salvar(); return d;
}

// ---- Mis precios: lo que ya cobró antes, y lo que quiera dejar fijo
let PM = ''; // la moneda del precio que se está tocando
const lista = (m = PM || E.mon) => memoria(E.docs, E.precios).renglones.filter(x => x.p != null && x.mon === m).sort((a, b) => a.d.localeCompare(b.d, E.idioma));
function precios() {
  const otras = [...new Set(memoria(E.docs, E.precios).renglones.filter(x => x.p != null && x.mon !== E.mon).map(x => x.mon))], fila = x => `<button class="r pr" data-a="precio" data-i="${h(x.d)}" data-m="${x.mon}"><span>${h(x.d)}</span><span class="v">${$$(x.p, x.mon)}${x.u && UNIDADES[E.idioma][x.u] ? ` / ${UNIDADES[E.idioma][x.u]}` : ''}</span></button>`;
  return barra() + `<div class="papel lista"><div class="vacio" style="padding:22px 20px 16px"><h1 style="font-size:22px">${t.precios}</h1><p>${t.preciosP}</p></div>${lista(E.mon).map(fila).join('')}${otras.map(m => `<h2 class="otm">${t.otrasMon(MONEDAS[m].s.trim())}</h2>${lista(m).map(fila).join('')}`).join('')}<button class="mas pr" data-a="precio" data-i="">${ico('mas')}${t.precioN}</button></div><div style="height:28px"></div>`;
}
let viejo = '', dicho = '', confirma = '';
// Quitar un precio vale también para las hojas que ya lo tenían
const lapida = k => ({ x: Date.now(), en: Object.fromEntries(E.docs.flatMap(d => (d.lineas || []).filter(l => llave(l.d, d.mon) === k).map(l => [d.id, l.p]))) });
// Ese nombre ya está en la lista con otro precio: no se pisa sin decirlo
const choca = (d, p) => { const y = lista().find(z => normal(z.d) === normal(d)); return y && normal(d) !== normal(viejo) && y.p !== p ? y : null; };
function precio(i, b) {
  PM = b?.dataset?.m || E.mon;
  const x = lista().find(y => y.d === i); viejo = i;
  dicho = confirma = ''; abrir(`<button class="nada" data-a="rnada">${i ? t.cancelar : t.noAgrega}</button><label class="campo" style="padding-top:0"><span>${t.desc}</span><textarea id="pd" rows="1" maxlength="300" autocapitalize="sentences">${h(i)}</textarea></label><label class="campo"><span>${t.precio}</span><input id="pp" inputmode="decimal" value="${casilla(x?.p)}" placeholder="${MONEDAS[PM].s.trim()}" maxlength="15" autocomplete="off" enterkeyhint="done"></label><label class="campo"><span>${t.uni}</span><select id="pu">${Object.entries(UNIDADES[E.idioma]).map(([k, n]) => `<option value="${k}"${(x?.u || '') === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label><p class="aj" id="pmal" role="alert"></p><div class="bots">${i ? `<button class="bot" data-a="pquita">${t.quitarL}</button>` : ''}<button class="bot lleno" data-a="plisto">${t.listo}</button></div>`, guardaPrecio);
  crecer(); $(i ? '#pp' : '#pd').focus(); if (i) $('#pp').select();
  crecer();
}
function plisto() {
  const d = $('#pd').value.trim(), s = $('#pp').value, p = /%/.test(s) ? null : leeMonto(s), c = d && p && choca(d, p); if (!d && !s.trim()) return cierra();
  const m = !d ? t.faltaDesc : !s.trim() ? t.faltaP : p === 0 ? t.faltaP : !p ? t.malP : c && dicho !== d + p ? t.yaTiene(c.d, $$(c.p), $$(p)) : otraMon(s, PM) && dicho !== d + p ? t.monLista(MONEDAS[PM].s.trim(), $$(p)) : ''; if (!m) { confirma = dicho; return cierra(); }
  $('#pmal').textContent = m; if (c || p && d && otraMon(s, PM)) dicho = d + p; else $(d ? '#pp' : '#pd').focus();
}
function guardaPrecio() { const d = $('#pd')?.value.replace(/\s+/g, ' ').trim(), p = entero(leeMonto($('#pp')?.value), PM), u = $('#pu')?.value || '', x = lista().find(y => y.d === viejo); if (!d || !p || (choca(d, p) || otraMon($('#pp').value, PM)) && confirma !== d + p || x && x.d === d && x.p === p && (x.u || '') === u) return; // mirar no es cambiar
  const era = { ...E.precios }, junta = viejo && normal(viejo) !== normal(d) && lista().some(y => normal(y.d) === normal(d));
  if (viejo && normal(viejo) !== normal(d)) E.precios[llave(viejo, PM)] = lapida(llave(viejo, PM)); E.precios[llave(d, PM)] = { d, p, mon: PM, ...(u && { u }) }; salvar(); if (junta) setTimeout(() => aviso(t.junto(corto(viejo), corto(d)), () => { E.precios = era; salvar(); pintar(true); })); }

// ---- La hoja que se llena
const nombres = (d, id) => { const s = busca(memoria(E.docs.filter(x => x !== d)).clientes, d.cli.n, 'n').sort((a, b) => (normal(b.n) === normal(d.deCli)) - (normal(a.n) === normal(d.deCli))).slice(0, 3); return s.length ? s.map(c => `<button data-a="cliente" data-i="${h(c.n)}">${h(c.n)}</button>`).join('') : ''; };
const cabeza = d => `<button class="cab" data-a="membrete"><span class="nom ${E.neg.letra}">${h(E.neg.nombre || t.letra0)}</span><span class="num"><b>${t[d.tipo === 'cot' ? 'nuevaCot' : 'nuevoRec']}</b>${HOJA[E.idioma].no} ${d.num}${d.idioma !== E.idioma ? `<br>${{ es: 'en ', en: 'in ', ko: '' }[E.idioma]}${t.lenguas[d.idioma]}` : ''}</span></button>`;
const quien = (d, et) => `<label class="campo"><span>${et}</span><textarea class="gr" id="cli" data-c="n" rows="1" placeholder="${t.clienteP}" autocomplete="off" autocapitalize="words" maxlength="120" enterkeyhint="next">${h(d.cli.n)}</textarea></label><div class="sug" id="sugcli">${d.cli.n.trim() ? '' : nombres(d)}</div>`;
function editar() {
  const d = doc(); if (d.tipo === 'rec') return editarRec(d); const T = totales(d), mas = V.masc, ks = ['ant', 'ent', 'val', 'gar', 'imp'].filter(k => k !== 'ant' || !recibido(E.docs, d));
  const cs = k => `<button data-a="cond" data-i="${k}"><span>${t[k] || impuesto(d.mon, E.idioma)}</span>${valor(d, k)}</button>`, trab = `<label class="campo"><span>${t.trabajo}</span><textarea class="gr" id="trabajo" data-d="trabajo" rows="1" placeholder="${h(OFICIOS[E.neg.of] ? t.ej(OFICIOS[E.neg.of][E.idioma][1]) : t.trabajoP)}" autocapitalize="sentences" maxlength="120">${h(d.trabajo)}</textarea></label>`, nota = `<label class="campo"><span>${t.nota}</span><textarea data-d="nota" rows="1" placeholder="${t.notaP}" maxlength="900">${h(d.nota)}</textarea></label>`, fecho = `<label class="fecha"><span>${t.fecha}</span><span>${fecha(dia(d), E.idioma)}<input type="date" data-f="1" value="${dia(d)}" aria-label="${t.fecha}"></span></label>`;
  return barra() + `<div class="papel" ${tinta()}>${cabeza(d)}${quien(d, t.para)}${d.trabajo ? trab : ''}
  <div class="reng">${d.lineas.map((l, i) => `<button class="r" data-a="renglon" data-i="${i}"><span>${h(l.d)}${(l.c ?? 1) !== 1 || l.u ? `<small>${conUnidad(cant(l.c), l.c, l.u, E.idioma)}${l.p == null ? '' : ` × ${$$(l.p, d.mon)}`}</small>` : ''}${l.op ? `<small>${h(opcional({ ...d, idioma: E.idioma }, l))}</small>` : ''}</span><span class="v${l.op ? ' g' : ''}">${l.p == null ? `<span class="${l.x && !l.ok ? 'azulito' : 'g'}">${l.x && !l.ok ? t.ponP : t.incluido}</span>` : $$(importe(l, d.mon), d.mon)}</span></button>`).join('')}
  <button class="mas" data-a="renglon" data-i="-1">${ico('mas')}${t.agregar}${d.lineas.length ? '' : `<small>${t.agregarP}</small>`}</button></div>${modelos(d)}
  ${T.desc ? `<button class="r" data-a="cond" data-i="desc"><span>${t.descuento}${d.descp ? ` (${pct(d.descp, E.idioma)})` : ''}</span><span class="v">${$$(-T.desc, d.mon)}</span></button>` : ''}<button class="tot" data-a="dejar"><span>${t.total}</span><b>${$$(T.total, d.mon)}</b></button>
  ${!mas && ks.some(k => d.c[k]) ? `<div class="cond">${ks.filter(k => d.c[k]).map(cs).join('')}</div>` : ''}${!d.env && d.lineas.length && Object.keys(reglas()).some(k => !d.c[k]) ? `<button class="mas mism" data-a="mismas">${ico('otra')}${t.mismas}<small>${h(Object.entries(reglas()).filter(([k]) => !d.c[k]).map(([k, v]) => `${t[k] || impuesto(d.mon, E.idioma)} ${k === 'ant' ? pct(v, E.idioma) : plazo(v, E.idioma)}`).join(', '))}</small></button>` : ''}${d.nota ? nota : ''}${d.fotos?.length ? `<div class="fotos">${d.fotos.map(k => `<div><img data-foto="${k}" src="${F[k]?.src || ''}" alt="${t.fotos}"><button data-a="quitafoto" data-i="${k}" aria-label="${t.quitarL}"><i aria-hidden="true">×</i></button></div>`).join('')}</div>` : ''}
  <button class="mas plega" data-a="masc" aria-expanded="${!!mas}">${ico(mas ? 'atras' : 'mas')}${mas ? t.menosC : t.masC}<small>${mas ? '' : t.masCp}</small></button>${mas ? `${d.trabajo ? '' : trab}<div class="cond">${ks.map(cs).join('')}${T.desc ? '' : `<button data-a="cond" data-i="desc"><span>${t.descuento}</span><span class="no">+</span></button>`}<button data-a="foto1"><span>${t.fotos}</span><span class="no">+</span></button>${fecho}</div>${filaMon(d)}${d.nota ? '' : nota}` : ''}</div>
  ${acabada(d) || vacia(d) ? '' : `<button class="rojo tira" data-a="borrar">${ico('borrar')}${t.borrar}</button>`}<div class="aire"></div><div class="pie"><button class="bot lleno" data-a="ver">${acabada(d) ? t.verDoc : t.ver}</button></div>`;
}
// Lo que ya hizo sirve de base, con sus precios
const comoEra = o => o.opDe?.length === o.lineas.length ? { ...o, lineas: o.lineas.map((l, k) => { const x = { ...l }; ponOp(x, o.opDe[k]); return x; }) } : o; // con sus opciones, como la ofreció
const propios = () => { const v = new Set(); return E.docs.filter(d => d.tipo === 'cot' && d.env && d.lineas.length > 1 && d.mon === E.mon).sort((a, b) => b.env - a.env).filter(d => { const k = normal(deQue(d)); return !v.has(k) && v.add(k); }).slice(0, 2); };
// Trabajos ya armados, sin precios: primero el de su oficio
// Sin oficio elegido, se adivina por lo que ya cotizó
const suOficio = () => E.neg.of || Object.keys(DE_QUE).find(k => E.docs.some(d => d.tipo === 'cot' && acabada(d) && DE_QUE[k].test(normal([d.trabajo, ...d.lineas.map(l => l.d)].join(' '))))) || '';
const modelos = d => { if (d.lineas.length || d.trabajo) return ''; const ofi = suOficio(); if (!ofi && !V.otros && !propios().length) return `<div class="modelos"><p>${t.queHace}</p><div class="op">${Object.entries(OFICIOS).map(([k, o]) => `<button data-a="dedica" data-i="${k}">${h(o[E.idioma][0])}</button>`).join('')}</div></div>`; return `<div class="modelos"><p>${propios().length ? t.modelos.split('. ')[0] + '.' : t.modelos}</p>${propios().map(comoEra).map(o => `<button data-a="como" data-i="${o.id}">${h(t.como(o.oi && o.oi === E.idioma ? o.o : deQue(o)))}<small>${h([o.cli.n, $$(totales(o).total, o.mon)].filter(Boolean).join(', '))}</small></button>`).join('')}${MODELOS.map((m, i) => [m, i]).sort((a, b) => (b[0].of === ofi) - (a[0].of === ofi)).slice(0, V.otros ? 99 : propios().length ? 1 : MODELOS.filter(m => m.of === ofi).length || 3).map(([m, i]) => `<button data-a="modelo" data-i="${i}">${h(m[E.idioma][0])}<small>${h(m[E.idioma].slice(1).join(', '))}</small></button>`).join('')}${V.otros ? '' : `<button class="mas mism" data-a="otros">${t.otrosT}</button>`}</div>`; };
const valor = (d, k) => { const s = k === 'ant' ? (d.c.ant?.m ? $$(totales(d).total ? totales(d).anticipo : d.c.ant.m, d.mon) : d.c.ant ? pct(d.c.ant, E.idioma) + (totales(d).total ? `, ${$$(totales(d).anticipo, d.mon)}` : '') : '') : plazo(d.c[k], E.idioma); return s ? `<span>${h(s)}</span>` : '<span class="no">+</span>'; };
const deuda = d => d.hecho || d.env || d.tot || d.cli.n.trim().length < 2 ? '' : abiertas(d, true).slice(-2).concat(d.de ? [] : E.docs.filter(c => c.tipo === 'rec' && c !== d && mismo(c.cli.n, d.cli.n) && porCobrar(c)).slice(-2)).map(c => c.tipo === 'rec' ? `<button class="mas mism" data-a="sigue" data-i="${c.id}">${ico('hoja')}${h(t.esPor(corto(c.concepto || `${t.nuevoRec} ${c.num}`)))}<small>${h(t.queda1($$(porCobrar(c), c.mon)))}</small></button>` : `<button class="mas mism" data-a="poresta" data-i="${c.id}">${ico('hoja')}${h(t.esPor(corto(deQue(c))))}<small>${h(t.queda1($$(totales(c).total - recibido(E.docs, c), c.mon)))}</small></button>`).join('');
const viejoTotal = d => { const co = d.tipo === 'rec' && d.de && d.tot && E.docs.find(x => x.id === d.de); return co && (!d.env || cambio(d)) && totales(co).total !== d.tot ? `<button class="falta viejot" data-a="totalhoy">${h(t.otroTotal($$(d.tot, d.mon), $$(totales(co).total, d.mon)))}</button>` : ''; };
function editarRec(d) {
  const co = d.de && E.docs.find(x => x.id === d.de), si = co && subio(co) && d.tot === totales(co).total && co.si > (d.antes || 0) ? co.si - (d.antes || 0) : 0, s = d.tot && d.de ? d.tot - (d.antes || 0) : 0, resta = co && s ? Math.max(0, d.tot - recibido(E.docs.filter(x => x !== d), co)) : s, ant = d.ant && !d.antes ? d.ant : 0;
  return barra() + `<div class="papel" ${tinta()}>${cabeza(d)}${quien(d, t.recibi)}<div id="deuda">${deuda(d)}</div>
  <label class="campo"><span>${t.cantidad} (${MONEDAS[d.mon].s.trim()})</span><input id="monto" data-m="monto" inputmode="decimal" style="font-size:30px;min-height:58px" value="${h(grande.d === d.id && !d.monto ? grande.v : casilla(d.monto))}" placeholder="0" autocomplete="off" maxlength="15"></label>
  ${s > 0 ? `<div class="op">${[ant && ant < s ? [ant, t.elAnt] : 0, resta && [resta, d.antes || resta < s ? t.elSaldo : t.todo], si ? [si, t.loAcepto] : 0].filter(Boolean).map(([c, n]) => `<button data-a="monto" data-i="${c}" aria-pressed="${d.monto === c}">${n}: ${$$(c, d.mon)}</button>`).join('')}</div>` : ''}
  ${si ? `<p class="gris" id="subio">${h(t.subio($$(co.si, d.mon), $$(d.tot, d.mon)))}</p>` : ''}<div class="letras" id="letras">${d.monto ? h(letras(d.monto, d.mon, E.idioma)) : ''}</div><div class="aj" id="pasa">${grande.d === d.id && !d.monto ? t.malM : pasa(d)}</div>${viejoTotal(d)}
  <label class="campo"><span>${t.concepto}</span><textarea class="gr" id="concepto" data-d="concepto" rows="1" placeholder="${t.conceptoP}" autocapitalize="sentences" maxlength="160">${h(d.concepto || '')}</textarea></label>
  <div class="campo"><span>${t.forma}</span></div><div class="op">${Object.entries(HOJA[E.idioma].formas).map(([k, n]) => `<button data-a="forma" data-i="${k}" aria-pressed="${d.forma === k}">${n}</button>`).join('')}</div>
  <div class="cond" style="border-bottom:1px solid var(--raya)"><label class="fecha"><span>${t.fecha}</span><span>${fecha(d.fecha, E.idioma)}<input type="date" data-f="1" value="${d.fecha}" aria-label="${t.fecha}"></span></label></div>${!d.de ? `<details class="ofs parte"${d.tot ? ' open' : ''}><summary><span>${t.parte}</span><b>+</b></summary>${parte(d)}</details>` : d.tot ? `<div class="cond" style="margin-top:0"><button disabled><span>${t.total}</span><span style="color:inherit">${$$(d.tot, d.mon)}</span></button>${d.antes ? `<button disabled><span>${t.yaRec}</span><span style="color:inherit">${$$(d.antes, d.mon)}</span></button>` : ''}<button disabled><span>${t.queda}</span><span style="color:inherit" id="queda">${$$(Math.max(0, s - (d.monto || 0)), d.mon)}</span></button></div>` : ''}</div>
  ${acabada(d) || vacia(d) ? '' : `<button class="rojo tira" data-a="borrar">${ico('borrar')}${t.borrar}</button>`}<div class="aire"></div><div class="pie"><button class="bot lleno" data-a="ver">${acabada(d) ? t.verDoc : t.ver}</button></div>`;
}
const quedaDe = d => d.tot ? $$(Math.max(0, d.tot - (d.antes || 0) - (d.monto || 0)), d.mon) : '';
const parte = d => `${[['tot', t.parteT], ['antes', t.antesDe]].map(([k, n]) => `<label class="campo"><span>${n} (${MONEDAS[d.mon].s.trim()})</span><input data-t="${k}" inputmode="decimal" value="${h(noLeido.d === d.id && noLeido[k] || casilla(d[k] || null))}" autocomplete="off" maxlength="15"></label>`).join('')}<div class="cond"><button disabled><span>${t.queda}</span><span style="color:inherit" id="queda">${quedaDe(d)}</span></button></div><div class="aj" id="pasa2">${noLeido.d === d.id && (noLeido.tot || noLeido.antes) ? t.malM : pasa(d)}</div>`;
const pasa = d => { const x = d.tot ? (d.monto || 0) + (d.antes || 0) - d.tot : 0; return x > 0 ? (d.antes ? t.sepasaS : t.sepasa)($$(x, d.mon)) : ''; };
// ¿Volvió a quedar como se mandó? Entonces no hay nada que avisar
const igual = d => { const x = d.envRev === d.rev && d.hist?.find(y => y.rev === d.envRev), v = x && JSON.parse(x.h), f = o => JSON.stringify([o.cli, o.trabajo, o.lineas?.map(({ ok, x, ...l }) => l), Object.entries(o.c || {}).sort(), o.desc || 0, o.descp || 0, o.nota, o.fotos || [], o.fecha, o.monto, o.concepto, o.forma, o.idioma, o.antes || 0, o.tot || 0]); return !!v && f(v) === f(d); };
// Deja la hoja tal como estaba: un toque que quita la firma del cliente se tiene que poder deshacer.
// Los trabajos que propone la app se traducen con la hoja; lo que escribió la persona se queda igual
const traduce = (s, a, b) => { for (const o of [...Object.values(OFICIOS), ...MODELOS]) { const j = o[a].findIndex(x => normal(x) === normal(s)); if (j >= 0) return o[b][j]; } return s; };
const regreso = d => { const s = JSON.stringify(d); return () => { const x = E.docs.find(y => y.id === d.id); if (!x) return; for (const k in x) delete x[k]; Object.assign(x, JSON.parse(s)); hechaClave = ''; ya(); pintar(true); }; };
function tocar(d) { delete d.descEra; if (d.de || d.raiz) { const an = antesDe(d); if (an !== (d.antes || 0)) { d.antes = an; conc(d); } } if (d.env && d.rev > d.envRev && (d.cita !== d.rev || !E.docs.some(x => x.de === d.id)) && igual({ ...d, rev: d.envRev })) { d.rev = d.envRev; const v = JSON.parse(d.hist.find(y => y.rev === d.rev).h); for (const k of ['revF', 'acepta', 'reci', 'reciF']) if (v[k]) d[k] = v[k]; else delete d[k]; }  d.mod = Date.now(); d.ed = 1; if (d.env || d.acepta) d.tocado = igual(d) ? 0 : 1; if (d.acepta && d.tocado) { d.acepta = null; const u = d.hist?.at(-1); if (u) { d.si = u.total; d.siRev = u.rev; } aviso(t.sinFirma); } hechaClave = ''; salvar(); }

// ---- Renglón
const SERVICIO = /mano de obra|instalac|transporte|flete|envio|entrega|visita|labor|install|deliver|transport|인건비|공임|설치|배달|운송|출장/; // no se venden por libra
const porGente = l => l.u === 'p' || /por persona|per person|1인/.test(normal(l.d));
let R = null;
function renglon(i, pide = '', v = null) {
  const d = doc(), l = d.lineas[i]; R = { i, pide: !!pide, v: v && { p: v.p, u: v.u || '' }, d: l?.d || '', c: l?.c ?? 1, p: l?.p ?? v?.p ?? null, u: l?.u || v?.u || '', op: l?.op || 0, vez: l?.op ? l.vez || '' : undefined }; if (i < 0 && !v && d.lineas.length) { const w = d.lineas.at(-1), conP = d.lineas.filter(x => x.p != null); if (w.u && w.p != null && conP.length > 1 && conP.every(x => x.u === w.u)) R.u = w.u; /* con dos seguidos en la misma medida ya es costumbre; con uno, el que sigue pueden ser piezas */ } if (l && l.p == null && R.c === 1 && porGente(l)) R.c = d.lineas.find(x => x !== l && porGente(x) && x.c > 1)?.c || 1;
  abrir(`${i < 0 && d.lineas.length ? `<span class="van">${h(t.van(d.lineas.length, $$(totales(d).total, d.mon)))}</span>` : ''}<button class="nada" data-a="rnada">${i < 0 ? t.noAgrega : t.cancelar}</button>${pide && `<p class="pide" role="alert">${h(pide)}</p>`}<label class="campo" style="padding-top:0"><span>${t.desc}</span><textarea id="rd" rows="1" maxlength="300" autocapitalize="sentences" placeholder="${t.agregarP}">${h(R.d)}</textarea></label><div class="sug" id="sug"></div>
  <div class="dos"><div class="campo cu"><span>${t.cant}</span><div><input id="rc" inputmode="decimal" value="${cant(R.c)}" maxlength="18" autocomplete="off" aria-label="${t.cant}"><select id="ru" aria-label="${t.uni}">${Object.entries(UNIDADES[E.idioma]).map(([k, n]) => `<option value="${k}"${R.u === k ? ' selected' : ''}>${n}</option>`).join('')}</select></div></div><label class="campo"><span id="etp">${R.c === 1 ? t.precio : t.precioU}</span><input id="rp" inputmode="decimal" value="${casilla(R.p)}" placeholder="${MONEDAS[d.mon].s.trim()}" maxlength="15" autocomplete="off" enterkeyhint="done"></label></div>
  <div class="imp"><span id="rn">${t.sinPrecio}</span><b id="ri"></b></div><p class="aj" id="rm"></p>${l?.op || d.lineas.some(x => x !== l && x.p && !x.op) ? `<button class="mism opc" data-a="rop" aria-pressed="${!!R.op}"><i aria-hidden="true"></i>${t.opcion}</button><div class="cuales vez" id="vez">${deVez()}</div>` : ''}
  <div class="bots">${i < 0 ? `<button class="bot" data-a="rotro">${t.otro}</button>` : `<button class="bot" data-a="rquita">${t.quitar}</button>`}<button class="bot lleno" data-a="rlisto">${t.listo}</button></div>`, meter);
  crecer(); sugerir(); sumar(); if (i < 0) $('#rd').focus(); else if (l.x && l.p == null) { $('#rp').focus(); $('#rp').select(); }
}
// «Filtro 2 x 45.00» escrito de corrido: se ofrece repartirlo; si no, queda marcado para preguntar el precio
const conPrecio = v => { const x = /\d/.test(v) ? leeLista(v.replace(/\s+/g, ' '))[0] : null; return x?.p ? x : null; };
const ponUnidad = ({ w, ...l }) => { const u = w && unidadEn('1 ' + w); return !w ? l : u ? { ...l, u } : { ...l, d: `${l.d} (${w})` }; };
// Lo que la app propuso en otro idioma se ofrece en el de esta hoja, con su precio
const PROPIO = new Map(), enIdioma = (s, i) => {
  if (!PROPIO.size) for (const o of [...Object.values(OFICIOS), ...MODELOS]) for (const l in HOJA) o[l].forEach((x, j) => typeof x === 'string' && !PROPIO.has(normal(x)) && PROPIO.set(normal(x), [o, j]));
  const k = normal(s), y = PROPIO.get(k); return !y || normal(y[0][i][y[1]]) === k ? s : y[0][i][y[1]];
};
function sugerir() {
  const d = doc(), v = $('#rd').value, m = memoria(E.docs, E.precios).renglones.map(x => ({ ...x, d: enIdioma(x.d, d.idioma) })).sort((a, b) => (b.mon === d.mon) - (a.mon === d.mon) || b.v - a.v).filter((v => x => { const k = normal(x.d) + '|' + (x.u || ''); return !v.has(k) && v.add(k); })(new Set())), of = (OFICIOS[E.neg.of] || OFICIOS.serv)[d.idioma].slice(1).filter(s => !m.some(x => normal(x.d) === normal(s))).map(s => ({ d: s, p: null }));
  const s = R.i >= 0 && normal(v) === normal(R.d) ? [] : busca([...m, ...of].filter(x => !d.lineas.some(l => normal(l.d) === normal(x.d))), v, 'd').slice(0, innerHeight < 520 ? 2 : 4); // con el teclado abierto, que no tapen la cantidad y el precio
  const junto = R.i < 0 && v && !$('#rp').value ? conPrecio(v) : null, ju = junto && ponUnidad(junto);
  $('#sug').innerHTML = (ju ? `<button data-a="separa">${h(ju.d)}<small>${(ju.c ?? 1) !== 1 || ju.u ? `${conUnidad(cant(ju.c), ju.c, ju.u, E.idioma)} × ` : ''}${$$(ju.p, d.mon)}</small></button>` : '') + s.map(x => `<button data-a="pon" data-i="${h(x.d)}" data-p="${x.mon === d.mon && x.p != null ? x.p : ''}" data-u="${x.u || ''}">${h(x.d)}<small>${x.mon === d.mon && x.p != null ? $$(x.p, d.mon) + (x.u ? ` / ${UNIDADES[E.idioma][x.u] || ''}` : '') : ''}</small></button>`).join('');
}
// Lo que no se entiende se dice ahí mismo; nunca pasa callado como «incluido»
// «12 varas»: el número a la cantidad y la palabra a la unidad. undefined si no hay palabra, null si no se conoce
const unidadEn = s => { const w = normal(dichos(s)).match(/^[\d.,/\s½¼¾⅓⅔⅛]+([a-z가-힣]+[23]?)\.?$/)?.[1]; if (!w) return undefined; if (/^m[23]$/.test(w)) return w; if (/^(m|mt|mts)$/.test(w)) return 'm'; for (const l in UNIDADES) for (const [k, n] of Object.entries(UNIDADES[l])) { const z = normal(n); if ([z, z + 's', z + 'es', normal(conUnidad('', 2, k, l))].includes(w)) return k; } return /^(u|c|un|x)$/.test(w) ? '' : null; };
// Un $ escrito en una hoja en quetzales (o al revés) no se cambia por el otro sin decirlo
const otraMon = (v, mon) => /\$|\busd\b|d[oó]lar/i.test(v) && !MONEDAS[mon].s.includes('$') ? (MONEDAS[E.mon].s.includes('$') ? E.mon : 'USD') : /(^|\d|\s)Q/i.test(v) && mon !== 'GTQ' ? 'GTQ' : /₩|\d\s*원/.test(v) && mon !== 'KRW' ? 'KRW' : '';
const puedeMon = d => !d.de && !d.raiz && !E.docs.some(x => x.de === d.id || x.raiz === d.id);
const filaMon = d => puedeMon(d) ? `<div class="idi"><span>${t.monedaHoja}</span><div class="op">${[...new Set(['GTQ', 'USD', E.mon, d.mon])].map(m => `<button data-a="monedah" data-i="${m}" aria-pressed="${d.mon === m}">${MONEDAS[m].s.trim()} ${m}</button>`).join('')}</div></div>` : '';
const malo = () => { const p = $('#rp').value, c = $('#rc').value, pp = /%/.test(p) ? null : leeMonto(p), cc = unidadEn(c) === null ? null : leeCant(c); return /[-−–]\s*\D{0,3}\d/.test(p) ? t.malN : p.trim() && pp == null || pp && importe({ p: pp, c: cc || 1 }) > 1e13 ? t.malP : c.trim() && !cc ? t.malC : ''; };
function sumar() { const m = malo(), p = leeMonto($('#rp').value), c = leeCant($('#rc').value) || 1; $('#etp').textContent = c === 1 && !R.u ? t.precio : R.u ? `${t.precio} / ${UNIDADES[E.idioma][R.u] || ''}` : t.precioU; $('#ri').textContent = p == null || m ? '' : $$(importe({ p: entero(p, doc().mon), c }, doc().mon), doc().mon); const mil = !MONEDAS[doc().mon].p && /^\D*\d{1,3}\.\d{3}\D*$/.test($('#rp').value); $('#rm').textContent = m ? '' : mil ? t.comoMil($$(p, doc().mon)) : /^\D*[1-9]\d{0,2}\.\d{3}\D*$/.test($('#rc').value) ? t.comoCant(cant(c), miles($('#rc').value.replace(/\D/g, ''), ',')) : ''; if (!m) { const om = otraMon($('#rp').value, doc().mon); if (om) $('#rm').innerHTML = `${h(t.monOtra(MONEDAS[doc().mon].s.trim()))}${puedeMon(doc()) ? ` <button class="lisa" data-a="rmoneda" data-i="${om}">${h(t.monCambia(MONEDAS[om].s.trim()))}</button>` : ''}`; } $('#rn').textContent = m || (porMedida($('#rc').value) ? `${$('#rc').value.trim()} = ${conUnidad(cant(c), c, R.u, E.idioma)}` : p == null ? t.sinPrecio : t.total); $('#rn').className = m ? 'aj' : ''; if (R?.pide && R.i >= 0) $('[data-a=rlisto]').textContent = p == null && !m ? t.dejaInc : t.listo; }
// Un descuento en dinero sigue puesto aunque cambien los renglones: se dice, y si ya se come todo, se quita
const cuidaDesc = d => { const a = d.c?.ant?.m && totales(d).total ? d.c.ant.m > totales(d).total ? t.antTope($$(d.c.ant.m, d.mon), $$(totales(d).total, d.mon)) : t.sigueAnt($$(totales(d).anticipo, d.mon)) : ''; if (!d.desc || d.descp) return a; const m = $$(d.desc, d.mon); if (d.desc < totales(d).sub) return [t.sigueDesc(m), a].filter(Boolean).join(' '); d.desc = 0; return t.fueDesc(m); };
// Los dibujitos no están en las letras de la hoja: se dice debajo de ella
let nomEra = '';
const sinLetra = s => [...String(s || '')].some(c => !/[\s\p{C}\p{M}]/u.test(c) && !tramos(c, 'R').length);
const dibujos = d => [E.neg.nombre, E.neg.giro, d.cli.n, d.trabajo, d.concepto, d.nota, ...d.lineas.map(l => l.d)].some(s => [...String(s || '')].some(c => !/[\s\p{C}\p{M}]/u.test(c) && !tramos(c, 'R').length));
// Al cerrar de cualquier forma (Listo, Atrás o tocar afuera) lo escrito pasa a la hoja
function meter() { const r = leerR(), d = doc(), medio = r && r.i < 0 && r.d && r.p == null && !r.x && r.c === 1 && !R.fin; if (r && !medio) poner(r); R = null; if (medio) setTimeout(() => aviso(t.sinP(corto(r.d)), () => { poner(r); pintar(true); }, t.ponlo)); }
// Un renglón opcional se agrega a lo demás o entra en lugar de otro
const ponOp = (l, si) => { const v = l.vez; delete l.op; delete l.vez; if (si) l.op = 1; if (v !== undefined) l.vez = v; }; // en el mismo orden, para que volver atrás dé la misma hoja
const mismaCant = () => { const x = R.op && R.vez && fijos().find(y => y.d === R.vez); if (x && x.c > 1 && $('#rc').value.trim() === '1') { $('#rc').value = cant(x.c); $('#ru').value = R.u = x.u || ''; sumar(); } };
const fijos = () => doc().lineas.filter((x, k) => k !== R.i && x.p && !x.op);
const parecido = s => { const w = normal(s).split(' ')[0]; return w.length > 3 && fijos().find(x => normal(x.d).split(' ')[0] === w)?.d || ''; };
const deVez = () => !R.op ? '' : ['', ...fijos().map(x => x.d)].map(n => `<button class="opc" data-a="rvez" data-i="${h(n)}" aria-pressed="${(R.vez || '') === n}"><i class="r"></i><span>${h(n ? t.opcEn(corto(n)) : t.opcAde)}</span></button>`).join('');
function leerR() { const x = $('#rd'); return x && R ? { i: R.i, d: x.value.replace(/\s+/g, ' ').trim(), c: leeCant($('#rc').value) || 1, p: malo() ? null : leeMonto($('#rp').value) || null, u: R.u, op: R.op, vez: R.vez, x: malo() || R.i < 0 && !$('#rp').value.trim() && conPrecio(x.value) ? 1 : 0 } : null; }
function poner(r) { const d = doc(); if (!d) return; if (!r.d && r.p == null) return; const l = { d: r.d || d.trabajo || HOJA[d.idioma].trabajo, c: r.c, p: entero(r.p, d.mon), ...(r.u && { u: r.u }), ...(r.op && { op: 1, vez: r.vez || '' }), ...(r.x && { x: 1 }) }; if (r.i < 0) d.lineas.push(l); else { const a = d.lineas[r.i]; if (a.p && l.p == null) l.x = 1; if (a.d === l.d && a.c === l.c && a.p === l.p && (a.u || '') === (l.u || '') && !a.op === !l.op && (a.vez || '') === (l.vez || '')) return; if (a.d !== l.d) for (const x of d.lineas) if (x.vez === a.d) x.vez = l.d; d.lineas[r.i] = l; const m = cuidaDesc(d); if (m) aviso(m); } tocar(d); }

let dichoPasa = '', dichoMon = ''; const otraYa = () => { const x = $('#capa #monto') || $('#rp') || $('#monto'), d = doc(); if (!x || !d || !leeMonto(x.value) || !otraMon(x.value, d.mon)) return true; const k = d.id + x.value; if (dichoMon === k) return true; dichoMon = k; const p = $(x.id === 'rp' ? '#rm' : '#pasa'); p.classList.remove('ojo'); void p.offsetWidth; p.classList.add('ojo'); p.scrollIntoView({ block: 'nearest' }); return false; };
const bien = () => { if (!malo() && !otraYa()) return false; if (!malo()) return true; $(malo() === t.malC ? '#rc' : '#rp').focus(); return false; };
// Antes de crear la hoja se pregunta, una vez por renglón, lo que parece un descuido
let cadena = false;
const revisa = d => sinPrecio(d) || raro(d);
function raro(d, solo = -1) {
  if (d.tipo !== 'cot') return false; const m = memoria(E.docs.filter(x => x !== d), E.precios).renglones;
  for (const [i, l] of d.lineas.entries()) {
    if (l.p == null || l.ok || solo >= 0 && i !== solo) continue; const c = l.c ?? 1, v = m.find(x => x.p && x.mon === d.mon && (x.u || '') === (l.u || '') && normal(x.d) === normal(l.d));
    const s = c >= 10 && leeMonto(String(c)) === l.p ? t.raroC(cant(c), $$(l.p, d.mon), $$(importe(l, d.mon), d.mon)) : v && (l.p >= v.p * 5 || l.p * 5 <= v.p) ? t.raroP($$(v.p, d.mon), $$(l.p, d.mon)) : '';
    if (s) { renglon(i, s); $('#rp').focus(); return true; }
  }
  return false;
}
// Cantidad sin precio: casi siempre es un olvido. Se pregunta una vez; si lo deja así, sale como incluido
const cobroAntes = (d, l) => memoria(E.docs.filter(y => y !== d), E.precios).renglones.find(x => x.p && x.mon === d.mon && normal(x.d) === normal(l.d));
function sinPrecio(d) { const i = d.tipo === 'cot' ? d.lineas.findIndex(l => l.p == null && ((l.c ?? 1) !== 1 || l.x || !totales(d).sub) && !l.ok) : -1; if (i < 0) return false; const l = d.lineas[i], v = l.x && cobroAntes(d, l); renglon(i, v ? t.mismoP($$(v.p, d.mon), UNIDADES[E.idioma][v.u || ''] && v.u ? UNIDADES[E.idioma][v.u] : '') : t.faltaPrecio(l.d), v); const c = $(v?.u ? '#rc' : '#rp'); c.focus(); c.select(); return true; }

// ---- Condiciones
const PLAZOS = { ent: ['1d', '3d', '5d', '8d', '15d', '1m'], val: ['8d', '15d', '1m'], gar: ['1m', '3m', '6m', '1a'], imp: ['1i', '0i'] };
const corto = (s, n = 40) => s.length > n ? s.slice(0, n - 2).trim() + '…' : s;
const $cx = v => v?.m || v?.t; // con una casilla llena hay algo que aceptar; si no, el botón solo cierra
let previa = null; const guardaPrevia = d => { previa = JSON.stringify({ desc: d.desc, descp: d.descp, c: d.c }); };
function cond(k) {
  if (k === 'ant' && recibido(E.docs, doc())) return aviso(t.yaPago);
  const d = doc(), v = d.c[k]; guardaPrevia(d);
  if (k === 'desc') { abrir(`<h2>${t.descuento}</h2><label class="campo"><input id="cx" data-k="desc" inputmode="decimal" placeholder="${MONEDAS[d.mon].s.trim()} 0" value="${d.descp ? '' : casilla(d.desc || null)}" autocomplete="off" aria-label="${t.descuento}" maxlength="15"></label><p class="aj" id="dj" role="alert"></p><div class="op">${[5, 10, 15].map(p => `<button data-a="descp" data-i="${p}" aria-pressed="${d.descp === p}">${pct(p, E.idioma)}</button>`).join('')}<button data-a="descp" data-i="0" aria-pressed="${!d.descp && !d.desc}">${t.sinDesc}</button></div><div class="bots"><button class="bot lleno" data-a="cierra">${d.desc && !d.descp ? t.listo : t.cancelar}</button></div>`, () => { const o = JSON.parse(previa), T = totales(d); if (V.p === 'editar' && T.desc && ((o.desc || 0) !== (d.desc || 0) || (o.descp || 0) !== (d.descp || 0))) setTimeout(() => aviso(`${t.descuento}: ${$$(-T.desc, d.mon)}. ${t.total}: ${$$(T.total, d.mon)}.`)); }); return $('#cx').focus(); }
  const ops = k === 'ant' ? [30, 40, 50, 60, 70, 100].map(p => [p, pct(p, E.idioma), v === p]) : (E.idioma === 'en' && { ent: ['1d', '3d', '5d', '1s', '2s', '1m'], val: ['1s', '2s', '1m'] }[k] || PLAZOS[k]).map(s => { const x = { n: parseInt(s), u: s.at(-1) }; return [s, plazo(x, E.idioma), v?.n === x.n && v?.u === x.u]; });
  abrir(`<h2>${t[k] || impuesto(d.mon, E.idioma)}</h2><div class="op" style="margin-top:8px">${ops.map(([i, s, on]) => `<button data-a="ponc" data-k="${k}" data-i="${i}" aria-pressed="${!!on}">${s}</button>`).join('')}<button data-a="ponc" data-k="${k}" data-i="" aria-pressed="${!v}">${t.no}</button></div>
  ${k === 'imp' ? '' : k === 'ant' ? `<label class="campo"><span>${t.cantM}</span><input id="cx" data-k="ant" inputmode="decimal" value="${casilla(v?.m && (totales(d).total ? Math.min(v.m, totales(d).total) : v.m))}" placeholder="${MONEDAS[d.mon].s.trim()}" maxlength="15" autocomplete="off"></label><p class="aj" id="dj" role="alert"></p>` : `<label class="campo"><span>${t.otroTexto}</span><input id="cx" data-k="${k}" value="${h(v?.t || '')}" maxlength="60" autocomplete="off"></label>`}${k === 'ent' ? `<div class="cond"><label class="fecha"><span>${t.entDia}</span><span>${v?.f ? fecha(v.f, E.idioma) : '+'}<input type="date" data-e="1" value="${v?.f || ''}" min="${hoy()}" aria-label="${t.entDia}"></span></label></div>` : k === 'ant' ? `<p class="gris">${t.antP}</p>` : ''}<div class="bots"><button class="bot lleno" data-a="cierra">${$cx(v) ? t.listo : t.cancelar}</button></div>`);
}

// Cambiar una sola cosa sin salir de la hoja terminada
function cambiar(z) {
  const d = doc(), fin = `<div class="bots"><button class="bot lleno" data-a="cierra">${t.listo}</button></div>`;
  if (z === 'neg') return A.membrete(); if (z === 'tot') return A.dejar(); if (z === 'firma') return firmar(); if (/^r\d+$/.test(z)) return renglon(+z.slice(1)); if (['ant', 'ent', 'val', 'gar', 'imp', 'desc'].includes(z)) return cond(z);
  const ops = z === 'monto' && d.tot && d.de ? [[d.tot - (d.antes || 0), d.antes ? t.elSaldo : t.todo]].map(([c, n]) => `<button data-a="monto" data-i="${c}" aria-pressed="${d.monto === c}">${n}: ${$$(c, d.mon)}</button>`).join('') : '';
  const x = {
    parte: () => parte(d),
    cli: () => quien(d, d.tipo === 'rec' ? t.recibi : t.para),
    trabajo: () => `<label class="campo"><span>${t.trabajo}</span><textarea class="gr" id="trabajo" data-d="trabajo" rows="1" autocapitalize="sentences" maxlength="120">${h(d.trabajo)}</textarea></label>`,
    concepto: () => `<label class="campo"><span>${t.concepto}</span><textarea class="gr" id="concepto" data-d="concepto" rows="1" autocapitalize="sentences" maxlength="160">${h(d.concepto || '')}</textarea></label>`,
    nota: () => `<label class="campo"><span>${t.nota}</span><textarea data-d="nota" rows="1" maxlength="900">${h(d.nota)}</textarea></label>`,
    monto: () => `<label class="campo"><span>${t.cantidad}</span><input id="monto" data-m="monto" inputmode="decimal" style="font-size:30px;min-height:58px" value="${casilla(d.monto)}" autocomplete="off" maxlength="15"></label><div class="op">${ops}</div><div class="letras" id="letras">${h(letras(d.monto || 0, d.mon, E.idioma))}</div><div class="aj" id="pasa">${pasa(d)}</div>`,
    forma: () => `<div class="campo"><span>${t.forma}</span></div><div class="op">${Object.entries(HOJA[E.idioma].formas).map(([k, n]) => `<button data-a="forma" data-i="${k}" aria-pressed="${d.forma === k}">${n}</button>`).join('')}</div>`,
    fecha: () => `<div class="cond"><label class="fecha"><span>${t.fecha}</span><span>${fecha(dia(d), E.idioma)}<input type="date" data-f="1" value="${dia(d)}" aria-label="${t.fecha}"></span></label></div>`,
  }[z];
  if (!x) return A.editar(); const era = d.monto; abrir(x() + fin, z === 'monto' && (() => { if (d.monto || !era) return; d.monto = era; conc(d); tocar(d); setTimeout(() => aviso(t.noCero($$(era, d.mon)))); })); crecer(); const c = $('#capa input:not([type=date]), #capa textarea'); if (c) { c.focus(); if (c.inputMode === 'decimal') c.select(); else c.setSelectionRange?.(c.value.length, c.value.length); }
}
document.addEventListener('click', async e => {
  const c = e.target.closest('#vista canvas'); if (!c || capa.innerHTML) return; const r = c.getBoundingClientRect(), n = [...c.parentNode.children].indexOf(c), id = V.id, p = await preparar(doc()); if (V.p !== 'hoja' || V.id !== id || capa.innerHTML) return;
  const k = p.a.W / r.width; cambiar(queToco(p.a, n, (e.clientX - r.left) * k, (e.clientY - r.top) * k));
});

// ---- Hoja terminada
let hecha = null, hechaClave = '';
const clave = d => [d.id, d.mod, d.antes, d.tot, d.concepto, d.env, d.rev, d.envRev, d.tocado, d.reci, d.reciF, d.idioma, JSON.stringify({ ...E.neg, logo: E.neg.logo?.src.length })].join('|');
// Si ya se había mandado y cambió, la hoja lleva «Versión 2»
function version(d) {
  if (d.tipo === 'cot' && !d.acepta && atrasada(d)) d.tocado = 1;
  if (d.tocado) { d.envRev ||= d.rev || 1; d.rev = Math.max(d.envRev, d.cita || 0) + 1; d.tocado = 0; d.mod = Date.now(); if (d.tipo === 'cot' && !d.fsuya) d.revF = hoy(); salvar(); } // con la fecha que eligió la persona no se mete
  // Lo recibido se pone al día cada vez que se abre, con su fecha. La que el cliente firmó no se toca; lo que se mandó antes queda en sus versiones
  if (d.tipo === 'cot' && !d.acepta) { const r = recibido(E.docs, d), f = r ? E.docs.filter(x => x.de === d.id && (x.env || x.hecho)).map(x => x.fecha).sort().at(-1) : ''; if (r !== (d.reci || 0) || f !== (d.reciF || '')) { d.reci = r; d.reciF = f; hechaClave = ''; salvar(); } }
}
function vista() {
  if (porElegir?.id === doc().id && !capa.innerHTML) { const { vuelta } = porElegir, d = doc(); porElegir = null; if (!acepto(d) && !recibido(E.docs, d)) setTimeout(() => aviso(t.quedoElegido($$(totales(d).total, d.mon)), vuelta)); }
  const d = doc(), co = d.de && E.docs.find(x => x.id === d.de), an = antesDe(d);
  if (d.tipo === 'rec' && an !== (d.antes || 0)) { d.antes = an; conc(d); tocar(d); } // se corrigió o se borró un recibo anterior: este ya no dice la verdad
  version(d); if (desdeNeg?.id === d.id) { const era = desdeNeg.era; desdeNeg = null; if (era !== JSON.stringify(deHoy()) && otrosDatos(d)) setTimeout(() => aviso(t.datosHoy.split('. ')[0] + '.', () => A.datoshoy(), t.usarHoy)); } // cambió la letra o el color y esta hoja, ya enviada, sigue igual: se dice al volver
  const r = d.tipo === 'cot' ? recibido(E.docs, d) : 0, pend = d.tipo === 'cot' && r < totales(d).total;
  const falta = E.neg.nombre.trim() && !E.neg.tel.trim() && !E.docs.some(x => x.env) ? t.faltaTel : '', ant = (d.hist || []).filter(x => x.rev !== d.rev);
  // Cómo va y lo que sigue, arriba: con fotos, los botones de abajo quedan muy lejos
  const recs = d.tipo === 'cot' ? E.docs.filter(x => x.de === d.id && (x.env || x.hecho)).sort((a, b) => a.fecha.localeCompare(b.fecha) || a.num - b.num) : co ? [co] : [];
  return barra(`<span class="tip">${t.tocaCambia}</span>`) + `<div class="est"><span>${estado(d)}</span>${d.tipo === 'rec' && porCobrar(d) ? `<button class="azul" data-a="duplicar">${t.otroRec}</button>` : ''}${(d.env || r) && pend ? `<button class="azul" data-a="cobrar">${r ? t.otroRec : t.aceptoRec}</button>` : ''}</div><div class="vista" id="vista"><div class="hueco"></div></div>
  <div class="hechos">${E.neg.nombre.trim() ? '' : `<button class="falta" data-a="membrete">${ico('ajuste')}<span>${t.faltaNombre}</span></button>`}${dibujos(d) ? `<p class="falta">${t.sinDibujo}</p>` : ''}${sobra(d) ? `<p class="falta">${t.demas($$(sobra(d), d.mon))}</p>` : ''}${otrosDatos(d) ? `<button class="falta" data-a="datoshoy">${ico('ajuste')}<span>${t.datosHoy}</span></button>` : ''}${co && d.tot && (!d.env || cambio(d)) && totales(co).total !== d.tot ? `<button class="falta" data-a="totalhoy">${ico('ajuste')}<span>${h(t.otroTotal($$(d.tot, d.mon), $$(totales(co).total, d.mon)))}</span></button>` : ''}${!d.de && d.meta && d.meta !== d.tot ? `<button class="falta" data-a="totalmeta">${ico('ajuste')}<span>${h(t.otroTotal($$(d.tot, d.mon), $$(d.meta, d.mon)))}</span></button>` : ''}${co && d.tipo === 'rec' && co.cli.n.trim() && normal(co.cli.n) !== normal(d.cli.n) && normal(co.cli.n) !== normal(d.cliDe) ? `<button class="falta" data-a="nombrehoy">${ico('ajuste')}<span>${h(t.otroNombre(corto(co.cli.n)))}</span></button>` : ''}${d.tipo === 'cot' && d.c.ent?.f && d.c.ent.f < dia(d) ? `<button class="falta" data-a="cond" data-i="ent">${ico('ajuste')}<span>${t.entAntes}</span></button>` : ''}${dudas(d)}${cambio(d) && !callada(d) && !(r && r === totales(d).total) ? `<p class="falta">${t.cambioP}</p>` : d.acepta && atrasada(d) ? `<button class="falta" data-a="datoshoy">${ico('ajuste')}<span>${t.reciFirma($$(d.reciEnv, d.mon), $$(r, d.mon))} ${t.reciFirma2}</span></button>` : ''}${d.tipo === 'rec' && abiertas({ ...d, preg: 0 }).length ? `<button data-a="ligar">${ico('hoja')}${t.ligar}</button>` : ''}${co && d.tipo === 'rec' ? `<button data-a="suelta">${ico('hoja')}${t.separar(co.num)}</button>` : ''}${falta ? `<button class="falta" data-a="membrete">${ico('ajuste')}<span>${falta}</span></button>` : ''}${d.bajo && d.bajo === d.mod && (!d.env || cambio(d)) ? `<button data-a="yamande">${ico('listo')}${t.yaMande}</button>` : ''}${d.tipo === 'cot' && !d.env && pend && !r && !d.acepta ? `<button data-a="cobrarya">${ico('cobro')}${t.aceptoRec}</button>` : ''}${d.env && pend && !r && !d.acepta && (!cambio(d) || d.si) ? `<button class="${acepto(d) || cambio(d) ? '' : 's'}" data-a="acepto">${ico('listo')}${acepto(d) || cambio(d) ? t.noAcepto : t.yaAcepto}</button><button data-a="cobrarya">${ico('cobro')}${t.aceptoRec}</button>` : ''}${recs.map(x => `<button data-a="abre" data-i="${x.id}">${ico(x.tipo === 'rec' ? 'cobro' : 'hoja')}<span>${HOJA[E.idioma][x.tipo]} ${x.num}, ${$$(cuanto(x), x.mon)}, ${fechaCorta(dia(x), E.idioma)}</span></button>`).join('')}${d.tipo === 'cot' && !d.acepta ? `<button data-a="firmacli">${ico('firma')}${t.firmaCli}</button>` : ''}<button data-a="duplicar">${ico('otra')}${t.duplicar}</button>${ant.map(x => `<button data-a="anterior" data-i="${x.rev}">${ico('hoja')}<span>${h(t.version(x.rev, $$(x.total, JSON.parse(x.h).mon || d.mon), fechaCorta(x.f, E.idioma)))}${d.siRev === x.rev || JSON.parse(x.h).acepta ? `, ${t.aceptada.toLowerCase()}` : ''}</span></button>`).join('')}
  <div class="idi"><span>${t.idiomaHoja}</span><div class="op">${Object.keys(UI).map(l => `<button data-a="hojai" data-i="${l}" aria-pressed="${d.idioma === l}">${t.lenguas[l]}</button>`).join('')}</div></div>${filaMon(d)}<button class="rojo" data-a="borrar">${ico('borrar')}${t.borrar}</button></div>
  <div class="pie"><button class="bot" data-a="editar">${ico('cambiar')}${t.editar}</button><button class="bot lleno" data-a="mandar">${ico('enviar')}${t.mandar}</button></div>`;
}
// Lo que el cliente siempre pregunta y la hoja todavía no dice. Se ofrece; nunca se pone solo
const sobra = d => d.tipo === 'cot' ? Math.max(0, recibido(E.docs, d) - totales(d).total) : d.tot ? Math.max(0, d.monto + (d.antes || 0) - d.tot) : 0;
const dudas = d => { const q = d.env || d.acepta || d.cli.n.trim() ? '' : `<button data-a="quien"><span>${t.duQuien}</span>${ico('mas')}</button>`; const qc = d.concepto?.trim() ? '' : `<button data-a="queconc"><span>${t.du_conc}</span>${ico('mas')}</button>`; if (d.tipo === 'rec') return d.env || E.neg.firma && !q && !qc ? '' : `<div class="dudas">${q}${qc}${E.neg.firma ? '' : `<button data-a="firmar"><span>${t.firmeRec}</span>${ico('firma')}</button>`}</div>`; const f = d.tipo !== 'cot' || d.env || d.acepta ? [] : ['ent', 'ant', 'val'].filter(k => !d.c[k]); return f.length || q ? `<div class="dudas">${q}${f.length ? `<p>${t.dudas}</p>` : ''}${f.map(k => `<button data-a="cond" data-i="${k}"><span>${t['du_' + k]}</span>${ico('mas')}</button>`).join('')}</div>` : ''; };
// Lo que ya se le mandó al cliente no se pierde aunque la hoja cambie después
// Los datos del negocio de ese día: si después cambió el teléfono o firmó, la versión vieja no cambia
async function vieja(rev) { const d = doc(), x = d.hist.find(y => y.rev === +rev), v = JSON.parse(x.h), n = v.neg ? arma(v.neg) : E.neg; await cargar(x.h + n.nombre + (v.idioma === 'ko' ? '가' : '')); return { d, x, v, n, a: acomodar({ ...v, fotosV: await cargarFotos(v) }, n) }; }
async function anterior(rev) { const d = doc(), x = d.hist.find(y => y.rev === +rev); abrir(`<h2>${h(t.version(x.rev, $$(x.total, JSON.parse(x.h).mon || d.mon), fechaCorta(x.f, E.idioma)))}</h2><div class="vista" style="padding:14px 0 0"></div><div class="bots"><button class="bot" data-a="reenvia" data-i="${x.rev}">${t.reenvia}</button><button class="bot lleno" data-a="cierra">${t.listo}</button></div>`); const { a } = await vieja(rev), cs = []; for (let i = 0; i < a.pags.length; i++) cs.push(await lienzo(a, i, 900)); $('#capa .vista')?.replaceChildren(...cs); }
function archiva(d) { const { hist, ...x } = d, q = quieto(d); x.neg = q || { ...deHoy(), giro: giroEn(E.neg.giro, d.idioma) }; if (!q) for (const o of [E.neg.logo, E.neg.firma]) if (o) (E.piezas ||= {})[pid(o)] = o; d.hist = [...(hist || []).filter(y => y.rev !== d.rev), { rev: d.rev, f: hoy(), total: d.tipo === 'rec' ? d.monto : totales(d).total, h: JSON.stringify(x) }].slice(-8); }
function enviada(d) { archiva(d); d.env ||= Date.now(); d.envRev = d.rev; d.reciEnv = d.reci || 0; if (d.tipo === 'cot') d.reciDe = Object.fromEntries(E.docs.filter(x => x.de === d.id && (x.env || x.hecho)).map(x => [x.id, x.monto])); d.sinc = Date.now(); d.tocado = 0; E.sig[d.tipo] = Math.max(E.sig[d.tipo], d.num + 1); }
const leerUna = async k => { try { const v = JSON.parse(await leerFoto(k)); return v?.src ? v : null; } catch { return null; } };
async function cargarFotos(d) { for (const k of d?.fotos || []) if (!F[k]) { const v = await leerUna(k); if (v) F[k] = v; } return (d?.fotos || []).map(k => F[k]).filter(Boolean); }
function preparar(d) {
  const k = clave(d); if (hechaClave === k) return hecha; hechaClave = k;
  return hecha = (async () => { const g = negDe(d); await cargar(JSON.stringify([d, g.nombre, g.giro, g.dir, g.cuenta]) + (d.idioma === 'ko' ? '가' : '')); const a = acomodar({ ...d, fotosV: await cargarFotos(d) }, g); if (!cuadra(a, d)) throw new Error('cuadra'); return { a, g, pdf: null }; })();
}
async function mostrar() {
  const d = doc(), yo = ++turno;
  try {
    const p = await preparar(d), an = Math.min(1600, Math.max(900, innerWidth * devicePixelRatio)), cs = []; for (let i = 0; i < p.a.pags.length; i++) cs.push(await lienzo(p.a, i, an));
    if (yo !== turno || V.p !== 'hoja') return; const et = `${HOJA[d.idioma][d.tipo]} ${d.num}, ${d.cli.n}, ${$$(d.tipo === 'rec' ? d.monto || 0 : totales(d).total, d.mon)}`; cs.forEach(c => { c.setAttribute('role', 'img'); c.setAttribute('aria-label', et); }); $('#vista').replaceChildren(...cs);
    p.pdf ||= pdf(p.a, d, p.g); p.pdf.catch(() => { hechaClave = ''; });
  } catch (e) { hechaClave = ''; console.warn(e); if (yo === turno) aviso(e.message === 'cuadra' ? t.noCuadra : t.noPdf); }
}
const archivo = d => [HOJA[d.idioma][d.tipo], d.num, d.rev > 1 && 'v' + d.rev, d.cli.n].filter(Boolean).join(' ').normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60);
let ocupado = false;
let WA = []; const verWA = async () => { WA = await whats(); }; verWA(); document.addEventListener('visibilitychange', () => { if (!document.hidden) verWA(); });
async function mandar(como, wa) {
  const d = doc(); if (ocupado) return; ocupado = true; const b = $(wa ? `#capa [data-i="${wa}"]` : `#capa [data-a=${como}]`), s = b?.innerHTML; if (b) { b.disabled = true; b.textContent = t.preparando; }
  try {
    const p = await preparar(d), T = $$(d.tipo === 'rec' ? d.monto : totales(d).total, d.mon), L = HOJA[d.idioma]; let blob, ext = 'pdf', r;
    if (como === 'texto') r = await mandaTexto(enTexto(d));
    else {
      if (como === 'foto') { const cs = []; for (let i = 0; i < p.a.pags.length; i++) cs.push(await lienzo(p.a, i, 1200)); const c = document.createElement('canvas'); c.width = cs[0].width; c.height = cs.reduce((a, x) => a + x.height, 0); let y = 0; for (const x of cs) { c.getContext('2d').drawImage(x, 0, y); y += x.height; } blob = await new Promise(o => c.toBlob(o, 'image/png')); ext = 'png'; }
      else blob = new Blob([await (p.pdf ||= pdf(p.a, d, p.g))], { type: 'application/pdf' });
      r = await compartir(blob, `${archivo(d)}.${ext}`, d.tipo === 'rec' ? L.msjRec(d.cli.n, '', T) : L.msjCot(d.cli.n, d.trabajo, T, d.c.ent && `${rotulo(d.c.ent, p.g, L)}: ${plazo(d.c.ent, d.idioma)}`), wa);
    }
    if (capa.innerHTML && r !== 'no') cierra();
    if (['descargado', 'copiado'].includes(r) && (!d.env || cambio(d))) { d.bajo = d.mod; await ya(); if (V.p === 'hoja' && V.id === d.id) pintar(true); aviso(r === 'copiado' ? t.copiado : como === 'texto' ? t.descargado : t.bajado, () => marca(d), t.yaMande, 1); } // guardar el archivo todavía no es mandarlo: lo dice la persona
    else if (r !== 'no') marca(d, { descargado: t.bajado, vista: t.soloVista, copiado: t.copiado }[r], r === 'vista');
  } catch (e) { console.warn(e); hechaClave = ''; aviso(e.message === 'cuadra' ? t.noCuadra : t.noPdf); } finally { ocupado = false; if (b?.isConnected) { b.disabled = false; b.innerHTML = s; } }
}
async function marca(d, dice, fijo) {
  const { env, envRev, hist, reciEnv, reciDe, tocado } = d, antes = { env, envRev, hist, reciEnv, reciDe, tocado }; enviada(d); await ya(); if (V.p === 'hoja' && V.id === d.id) { navigator.vibrate?.(18); pintar(true); $('#vista').classList.add('sale'); } aviso(dice || t.yaPuesta, !fijo ? () => { Object.assign(d, antes, { sinc: Date.now() }); ya(); pintar(true); } : undefined); // volver de WhatsApp sin mandar no es haber enviado: se puede deshacer
}
// La misma hoja escrita como mensaje, para quien prefiere leerla en el chat. Los asteriscos son las negritas de WhatsApp
function enTexto(d) {
  const g = negDe(d), L = HOJA[d.idioma], m = c => $$(c, d.mon), o = [g.nombre && `*${g.nombre.trim()}*`, `${L[d.tipo]} ${L.no} ${d.num}${d.rev > 1 ? `, ${L.ver} ${d.rev}` : ''}, ${fecha(d.revF || d.fecha, d.idioma)}`, d.cli.n && `${d.tipo === 'rec' ? L.recibi : L.para}: ${d.cli.n}`];
  if (d.tipo === 'rec') { o.push('', `*${m(d.monto)}*`, d.concepto && `${L.concepto}: ${d.concepto}`, d.forma && `${L.forma}: ${L.formas[d.forma]}`, d.ref && `${L.cot} ${L.no} ${d.ref}${d.refV > 1 ? `, ${L.ver} ${d.refV}` : ''}`, d.tot && `${L.total}: ${m(d.tot)}`, !!d.antes && `${L.antes}: ${m(d.antes)}`); const s = d.tot ? d.tot - (d.antes || 0) - d.monto : 0; if (s > 0) o.push(`${L.saldo}: ${m(s)}`); }
  else { const T = totales(d), c = d.c; o.push(d.trabajo && `${L.trabajo}: ${d.trabajo}`, '', ...d.lineas.map(l => `- ${l.d}${(l.c ?? 1) !== 1 || l.u ? ` (${conUnidad(cant(l.c), l.c, l.u, d.idioma)}${l.p == null ? '' : ` × ${m(l.p)}`})` : ''}: ${l.p == null ? L.incluido : m(importe(l, d.mon))}${l.op ? ` (${opcional(d, l)})` : ''}`), ''); if (T.desc) o.push(`${L.sub}: ${m(T.sub)}`, `${L.descu}${d.descp ? ` (${pct(d.descp, d.idioma)})` : ''}: ${m(-T.desc)}`); o.push(`*${L.total}: ${m(T.total)}*`, ...(d.reci ? [`${d.reciF ? L.reciAl(fecha(d.reciF, d.idioma)) : L.antes}: ${m(d.reci)}`, T.total !== d.reci && `${T.total > d.reci ? L.saldo : L.favor}: ${m(Math.abs(T.total - d.reci))}`] : []), !d.reci && c.ant && `${L.ant}${c.ant.m ? '' : ` (${pct(c.ant, d.idioma)})`}: ${m(T.anticipo)}`, !!T.anticipo && T.anticipo < T.total && !d.reci && `${L.resto}: ${m(T.total - T.anticipo)}`, ...['ent', 'val', 'gar', 'imp'].map(k => c[k] && `${k === 'ent' ? rotulo(c.ent, g, L) : L[k === 'imp' ? '' : k] || impuesto(d.mon, d.idioma)}: ${plazo(c[k], d.idioma)}`), d.nota?.trim() && '\n' + d.nota.trim(), d.acepta?.f && `${L.acepta} ${d.cli.n}, ${fecha(d.acepta.f, d.idioma)}`, !(d.reci && d.reci >= T.total) && g.cuenta?.trim() && `\n${L.cuenta}:\n${g.cuenta.trim()}`); }
  return [...o, '', `_${d.tipo === 'rec' ? L.pieRec : L.pieCot}_`].filter(x => x != null && x !== false && (x !== '' || 1) && x !== undefined).filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n');
}

// ---- Membrete y ajustes
function membrete() {
  const n = E.neg, c = (k, et, x = '') => `<label class="campo"><span>${et}</span><input data-n="${k}" value="${h(n[k])}" maxlength="90" ${x}></label>`;
  return barra(`<span class="tip">${t.solo}</span>`) + `<div class="papel" ${tinta()}><div class="cab"><div class="nom gr ${n.letra}" id="muestra">${h(n.nombre || t.letra0)}</div>${n.logo ? `<img src="${n.logo.src}" alt="" style="max-width:96px;max-height:56px">` : ''}</div>
  <label class="campo"><span>${t.negocio}</span><textarea class="gr" data-n="nombre" rows="1" autocapitalize="words" maxlength="110">${h(n.nombre)}</textarea></label><p class="gris" style="margin-top:8px">${t.datosP}</p>${c('giro', t.giro)}${c('tel', t.tel, 'type="tel"')}${c('dir', t.dir)}<label class="campo"><span>${t.cuenta}</span><textarea data-n="cuenta" rows="1" placeholder="${t.cuentaP}" maxlength="160">${h(n.cuenta || '')}</textarea></label>${letrasBot()}
  <div class="campo"><span>${t.tinta}</span></div><div class="tinta">${Object.entries(TINTAS).map(([k, v]) => `<button data-a="tinta" data-i="${k}" aria-pressed="${n.tinta === k}" aria-label="${t.tintas[k]}"><i style="background:${v}"></i></button>`).join('')}</div>
  <div class="campo"><span>${t.logo}</span></div><div class="lin">${n.logo ? `<img src="${n.logo.src}" alt="${t.logo}">` : ''}<button class="azul" data-a="logo">${n.logo ? t.cambiar : t.poner}</button>${n.logo ? `<button class="azul" data-a="sinlogo">${t.quitarL}</button>` : ''}</div>
  <div class="campo"><span>${t.firma}</span></div><div class="lin">${n.firma ? dibujo(n.firma) : ''}<button class="azul" data-a="firmar">${n.firma ? t.cambiar : t.firmar}</button>${n.firma ? `<button class="azul" data-a="sinfirma">${t.quitarL}</button>` : ''}</div>
  <details class="ofs"><summary><span>${t.bien2}</span><b>${n.of ? OFICIOS[n.of][E.idioma][0] : t.elegir}</b></summary><div class="oficios">${Object.entries(OFICIOS).map(([k, v]) => `<button data-a="oficio" data-i="${k}" aria-pressed="${n.of === k}">${v[E.idioma][0]}</button>`).join('')}</div></details>
  <div class="sec"><h2>${t.copia}</h2><p>${t.copiaP}</p><div class="lin"><button class="azul" data-a="sacar">${t.sacar}</button><button class="azul" data-a="traer">${t.traer}</button></div></div>
  <div class="sec"><span class="s">${t.moneda}</span><div class="op">${Object.keys(MONEDAS).map(m => `<button data-a="moneda" data-i="${m}" aria-pressed="${E.mon === m}">${MONEDAS[m].s.trim()} ${m}</button>`).join('')}</div>
  <div class="dos"><label class="campo"><span>${t.proxC}</span><input data-s="cot" inputmode="numeric" value="${siguiente('cot')}" maxlength="7"></label><label class="campo"><span>${t.proxR}</span><input data-s="rec" inputmode="numeric" value="${siguiente('rec')}" maxlength="7"></label></div>
  <div class="campo"><span>${t.idioma}</span></div>${idiomas()}</div>
  <div class="sec"><p>${t.aviso}</p><p class="cred">Public Sans, Libre Caslon, Barlow, Pretendard (OFL). Phosphor Icons, pdf-lib, fontkit, signature_pad, Capacitor (MIT).</p><a class="lisa" href="privacidad.html#${E.idioma}">${t.privacidad}</a></div></div><div style="height:28px"></div>`;
}
const dibujo = f => `<svg viewBox="-4 -4 ${f.w + 8} ${f.h + 8}" style="height:56px;max-width:150px" role="img" aria-label="${t.firma}"><g fill="none" stroke="#1B2A55" stroke-linecap="round">${f.tr.map(a => `<path d="${tramoSvg(a)}" stroke-width="${a[8]}"/>`).join('')}</g></svg>`;
let paraCli = false, lapiz = null;
// signature_pad (MIT) da el trazo de lapicero: más fino al correr la mano, más grueso al frenar
// El cliente firma en el idioma de su hoja
const E0 = cli => cli ? UI[doc().idioma] : UI[E.idioma];
function firmar(cli) {
  paraCli = cli === true; const t = E0(paraCli), idi = paraCli ? doc().idioma : E.idioma; abrir(`<button class="nada" data-a="cierra">${t.cancelar}</button>${paraCli ? `<h2>${h(doc().cli.n || t.firmaCli)}</h2><p class="gris">${h(t.acepta(HOJA[idi].cot, doc().num))} <b>${$$(totales(doc()).total, doc().mon)}</b></p>` : `<h2>${t.firma}</h2><p class="gris">${t.firmaTodas}</p>`}<div class="lzc"><span aria-hidden="true">✕</span><small>${t.firmaP}</small><canvas id="lz"></canvas></div><div class="bots"><button class="bot" data-a="limpia">${t.limpiar}</button><button class="bot lleno" data-a="fguarda">${t.guardar}</button></div>`);
  const c = $('#lz'), r = c.getBoundingClientRect(), k = Math.max(1, devicePixelRatio || 1); c.width = r.width * k; c.height = r.height * k; c.getContext('2d').scale(k, k);
  c.addEventListener('pointerdown', () => { const s = $('.lzc small'); s.textContent = E0(paraCli).firmaP; s.className = ''; }); lapiz = new SignaturePad(c, { penColor: '#1B2A55', minWidth: .7, maxWidth: 2.4, minDistance: 3 });
}
function guardaFirma() {
  const svg = lapiz.toSVG(), n = v => v.map(Number), tr = [...svg.matchAll(/ d="M ([-\d.]+),([-\d.]+) C ([-\d.]+),([-\d.]+) ([-\d.]+),([-\d.]+) ([-\d.]+),([-\d.]+)" stroke-width="([\d.]+)"/g)].map(m => n(m.slice(1, 10)));
  for (const m of svg.matchAll(/<circle r="([\d.]+)" cx="([-\d.]+)" cy="([-\d.]+)"/g)) { const [z, x, y] = n(m.slice(1, 4)); tr.push([x, y, x, y, x, y, x + .1, y, z * 2]); }
  if (tr.length < 4) { const s = $('.lzc small'); s.textContent = E0(paraCli).faltaFirma; s.className = 'mal'; return; } const X = tr.flatMap(a => [a[0], a[6]]), Y = tr.flatMap(a => [a[1], a[7]]), x = Math.min(...X), y = Math.min(...Y), r = v => Math.round(v * 100) / 100;
  const f = { w: r(Math.max(...X) - x) || 1, h: r(Math.max(...Y) - y) || 1, tr: tr.map(a => a.map((v, i) => r(i === 8 ? v : i % 2 ? v - y : v - x))) };
  if (paraCli) { const d = doc(); d.acepta = { ...f, f: hoy() }; hechaClave = ''; d.mod = Date.now(); enviada(d); /* lo firmó viéndolo: ya es un trato, aunque el PDF se mande después */ } else E.neg.firma = f; const suya = !paraCli && V.p === 'hoja' && quieto(doc()); ya(); cierra(); if (suya && !suya.firmaId) A.datoshoy(); if (paraCli) { scrollTo(0, 0); aviso(t.firmada); }
}
const elegir = (tipo, fn, varios) => { const i = document.createElement('input'); i.type = 'file'; i.accept = tipo; i.id = 'archivo'; i.hidden = true; i.multiple = !!varios; $('#archivo')?.remove(); document.body.append(i); i.onchange = async () => { const fs = [...i.files]; i.remove(); for (const f of fs) await fn(f); }; i.click(); };
async function ponLogo(f) {
  try {
    const b = await createImageBitmap(f), k = Math.min(1, 700 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, b.width * k); c.height = Math.max(1, b.height * k); const g = c.getContext('2d'); g.drawImage(b, 0, 0, c.width, c.height);
    // Recorta el margen vacío (transparente o blanco) para que el logo quede alineado
    const D = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1, alfa = false;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; if (D[i + 3] < 250) alfa = true; if (D[i + 3] > 12 && (D[i] < 244 || D[i + 1] < 244 || D[i + 2] < 244)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    if (x1 < 0) { x0 = y0 = 0; x1 = c.width - 1; y1 = c.height - 1; } const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0);
    E.neg.logo = { src: alfa ? o.toDataURL('image/png') : o.toDataURL('image/jpeg', .9), w: o.width, h: o.height }; ya(); pintar(true);
  } catch { aviso(t.noPdf); }
}
async function ponFoto(f) {
  const d = doc(); if ((d.fotos?.length || 0) >= 6) return aviso(t.maxFotos);
  try { const b = await createImageBitmap(f), k = Math.min(1, 1100 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height);
    const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), v = { src: c.toDataURL('image/jpeg', .74), w: c.width, h: c.height }; await guardarFoto(id, JSON.stringify(v)); F[id] = v; (d.fotos ||= []).push(id); tocar(d); pintar(true);
  } catch (e) { console.warn(e); aviso(t.noGuardo); }
}
const fotosDe = d => [...new Set([...(d.fotos || []), ...(d.hist || []).flatMap(x => JSON.parse(x.h).fotos || [])])]; // también las de versiones ya mandadas
async function sacar() { const s = { ...E, copia: Date.now(), membrete: 1, fotos: {} }; for (const d of E.docs) for (const k of fotosDe(d)) { const v = F[k] || (await leerUna(k)); if (v) s.fotos[k] = v; } try { const r = await compartir(new Blob([JSON.stringify(s)], { type: 'application/json' }), `Hoja-Firmada-${hoy()}.json`, `Hoja Firmada ${hoy()}`); if (r === 'vista') aviso(t.soloVista); else if (r !== 'no') { E.copia = s.copia; await ya(); pintar(true); if (r === 'descargado') aviso(t.descargado); } } catch { aviso(t.noGuardo); } }
async function traer(f) {
  try {
    const x = JSON.parse(await f.text()); if (!x.membrete || !Array.isArray(x.docs) || !x.docs.every(sana)) throw 0;
    // Se juntan: lo que ya está en el teléfono no se pisa, salvo que la copia sea más nueva
    const m = new Map(E.docs.map(d => [d.id, d])); for (const d of x.docs) if (!m.has(d.id) || m.get(d.id).mod < d.mod) m.set(d.id, d); E.docs = [...m.values()]; juntaPiezas(x.piezas); for (const [k, v] of Object.entries(x.fotos || {})) if (/^\w+$/.test(k) && /^data:image\/jpeg;base64,[\w+/=]+$/.test(v?.src)) { F[k] = v; await guardarFoto(k, JSON.stringify(v)); } if (!E.neg.nombre && x.neg) { E.neg = { ...E.neg, ...x.neg }; if (E.neg.logo && !/^data:image\/(png|jpeg);base64,[\w+/=]+$/.test(E.neg.logo.src)) delete E.neg.logo; if (!TINTAS[E.neg.tinta]) E.neg.tinta = 'negro'; if (!t.letras[E.neg.letra]) E.neg.letra = 'T1'; if (MONEDAS[x.mon]) E.mon = x.mon; }
    for (const [k, v] of Object.entries(porMon(x.precios, x.docs))) if (!E.precios[k] && v && (v.x || typeof v.d === 'string' && Number.isInteger(v.p) && MONEDAS[v.mon])) E.precios[k] = v; for (const k of ['cot', 'rec']) E.sig[k] = Math.max(E.sig[k], x.sig?.[k] | 0); E.copia = Math.max(E.copia, x.copia | 0); E.listo = 1; await ya(); if (ENTRADA.includes(V.p)) ir({ p: 'inicio' }, 1); else pintar(true); aviso(t.traida(x.docs.length));
  } catch { aviso(t.copiaMala); }
}

const sinEso = k => { const a = E.neg[k]; delete E.neg[k]; ya(); pintar(true); aviso(t.quitado(t[k]), () => { E.neg[k] = a; ya(); pintar(true); }); };
// ---- Toques
const A = {
  reenvia: async rev => { try { const { v, n, a } = await vieja(rev), r = await compartir(new Blob([await pdf(a, v, n)], { type: 'application/pdf' }), `${archivo(v)}.pdf`, ''); if (r !== 'no') { cierra(); aviso(r === 'vista' ? t.soloVista : r === 'descargado' ? t.bajado : t.reenviada); } } catch (e) { console.warn(e); aviso(t.noPdf); } },
  recarga: () => location.reload(), reintenta: () => ya(), resya: () => { delete E.res; salvar(); pintar(true); },
  sacaroto: async () => { try { const s = await leerAparte(E.res.k), r = s ? await compartir(new Blob([s], { type: 'application/json' }), `Hoja-Firmada-archivo-danado-${hoy()}.json`, 'Hoja Firmada') : 'no'; aviso(!s ? t.noPdf : { vista: t.soloVista, descargado: t.descargado }[r] || ''); } catch { aviso(t.noPdf); } },
  atras: () => historia(() => history.back()), cierra: () => { if (freno) { $('#dj').textContent = freno; return $('#cx')?.focus(); } if ($('#capa #monto') && !otraYa()) return; cierra(); },
  idioma: i => { E.idioma = i; E.hojaIdioma = ''; if (E.neg.of) { const o = OFICIOS[E.neg.of]; if (Object.values(o).some(v => v[0] === E.neg.giro)) E.neg.giro = o[i][0]; } salvar(); pintar(true); },
  letra: i => { E.neg.letra = i; salvar(); pintar(true); }, tinta: i => { E.neg.tinta = i; salvar(); pintar(true); }, moneda: i => { E.mon = i; E.monF = Date.now(); salvar(); pintar(true); if (E.docs.length) aviso(t.monNuevas(MONEDAS[i].s.trim())); },
  oficio: i => { const era = E.neg.giro; E.neg.of = i; if (!E.neg.giro.trim() || Object.values(OFICIOS).some(o => Object.values(o).some(v => v[0] === E.neg.giro))) E.neg.giro = i === 'serv' ? '' : OFICIOS[i][E.idioma][0]; salvar(); pintar(true); if (E.neg.giro && E.neg.giro !== era) aviso(t.giroYa(E.neg.giro), () => { E.neg.giro = era; salvar(); pintar(true); }); },
  poner: () => { ir({ p: 'bienvenida' }); $('#nombre').focus(); }, masc: () => { V.masc = !V.masc; pintar(true); if (V.masc) scrollBy(0, $('.plega').getBoundingClientRect().top - 12); },
  yamande: () => marca(doc()), cobrarya: () => A.cobrar(), verrec: () => ir({ p: 'inicio', rec: 1 }), vercob: () => V.cob || V.rec ? A.atras() : ir({ p: 'inicio', cob: 1 }), verprecios: () => ir({ p: 'precios' }), precio, plisto, pquita: () => { const k = llave(viejo, PM), a = E.precios[k]; E.precios[k] = lapida(k); alCerrar = null; salvar(); cierra(); aviso(t.quitado(viejo), () => { if (a) E.precios[k] = a; else delete E.precios[k]; salvar(); pintar(true); }); }, acepto: () => { const d = doc(); if (!acepto(d) && !(d.si && cambio(d)) && eligio(d, 'acepto')) return; const ya = acepto(d) || d.si && cambio(d), o = d.eraOp; if (ya && d.cita && !E.docs.some(x => x.de === d.id)) delete d.cita; // nadie llegó a citar esa versión
     if (ya && o) { delete d.eraOp; delete d.opDe; if (o.op.length === d.lineas.length) { d.lineas.forEach((l, k) => ponOp(l, o.op[k])); d.desc = o.desc; tocar(d); } } /* si fue un error, vuelve a ofrecer las opciones */ d.si = ya ? 0 : totales(d).total; d.siRev = d.si ? d.rev : 0; d.sinc = Date.now(); salvar(); pintar(true); if (d.si) aviso(t.aceptoP, A.cobrar, t.darRec); }, anterior,
  membrete: () => { desdeNeg = V.p === 'hoja' ? { id: V.id, era: JSON.stringify(deHoy()) } : null; ir({ p: 'membrete' }); }, mas: () => { V.mas = 1; pintar(true); },
  nuevo: i => { listaY = 0; q = ''; const uno = !E.listo; E.listo = 1; E.neg.of ||= Object.keys(DE_QUE).find(k => DE_QUE[k].test(normal(E.neg.nombre))) || ''; ir({ p: 'editar', id: crear(i).id }, uno); if (uno) ya(); $('#cli').focus(); }, abre: i => { const d = E.docs.find(x => x.id === i); if (V.p === 'inicio') listaY = scrollY; ir({ p: acabada(d) ? 'hoja' : 'editar', id: i }); },
  cliente: i => { const d = doc(); d.cli.n = i; suIdioma(d); tocar(d); $('#cli').value = i; $('#sugcli').innerHTML = ''; if ($('#deuda')) $('#deuda').innerHTML = deuda(d); crecer(); },
  renglon: i => { cadena = false; const d = doc(), l = d.lineas[i]; renglon(+i, '', l?.x && l.p == null && !l.ok && cobroAntes(d, l) || null); }, cond, editar: () => { montoEra = doc().monto; ir({ p: 'editar', id: V.id }, 1); },
  separa: () => { const om = otraMon($('#rd').value, doc().mon), x = ponUnidad(conPrecio($('#rd').value)); $('#rd').value = x.d; $('#rc').value = cant(x.c ?? 1); $('#rp').value = (om ? MONEDAS[om].s.trim() : '') + casilla(x.p); if (x.u) $('#ru').value = R.u = x.u; crecer(); $('#sug').innerHTML = ''; sumar(); $('#rp').focus(); },
  rop: () => { R.op = R.op ? 0 : 1; $('[data-a=rop]').setAttribute('aria-pressed', !!R.op); if (R.op && R.vez === undefined) R.vez = parecido($('#rd').value); $('#vez').innerHTML = deVez(); mismaCant(); if (R.op) $('#vez').scrollIntoView({ block: 'nearest' }); }, rvez: i => { R.vez = i; $('#vez').innerHTML = deVez(); mismaCant(); }, rmoneda: i => { const d = doc(); d.mon = i; tocar(d); if ($('#rp')) { $('#rp').placeholder = MONEDAS[i].s.trim(); if ($('.van')) $('.van').textContent = t.van(d.lineas.length, $$(totales(d).total, d.mon)); sumar(); alCerrar && (R.pinta = 1); } else pintar(true); aviso(t.monYa(MONEDAS[i].s.trim())); },
  monedah: (i, b) => { const d = doc(), vuelta = regreso(d); d.monSuya = 1; if (d.mon === i) return; if (!b?.dataset.si && (d.monto || d.lineas?.some(l => l.p))) return abrir(`<h2>${t.monCambia(MONEDAS[i].s.trim())}</h2><p>${t.monSeg}</p><div class="bots"><button class="bot" data-a="cierra">${t.cancelar}</button><button class="bot lleno" data-a="monedah" data-i="${i}" data-si="1">${t.monSi}</button></div>`); if (capa.innerHTML) cierra(); d.mon = i; tocar(d); hechaClave = ''; pintar(true); aviso(t.monYa(MONEDAS[i].s.trim()), vuelta); }, nombrehoy: () => { const d = doc(), vuelta = regreso(d), c = E.docs.find(x => x.id === d.de); d.cli = { ...c.cli }; d.cliDe = c.cli.n; tocar(d); pintar(true); aviso(t.yaNombre, vuelta); },
  pon: (i, b) => { const me = !b.dataset.p && !b.dataset.u && i.match(/\s*\((m²|㎡|metro|meter|m|por persona|per person|1인)\)$/); if (me) { i = i.slice(0, me.index); b.dataset.u = /²|㎡/.test(me[1]) ? 'm2' : /^m/.test(me[1]) ? 'm' : 'p'; } $('#rd').value = i; if (b.dataset.p) $('#rp').value = casilla(+b.dataset.p); $('#ru').value = R.u = b.dataset.u; R.v = b.dataset.p ? { p: +b.dataset.p, u: R.u } : null; crecer(); $('#sug').innerHTML = ''; sumar(); const c = $(R.u || R.v ? '#rc' : '#rp'); c.focus(); c.select(); },
  // Solo «Listo» contesta la pregunta. Si cambió algo, lo nuevo también se revisa
  rlisto: () => { if (!bien()) return; const { i, pide } = R, d = doc(), l0 = d.lineas[i], de0 = d.desc, fi = d.acepta, a = JSON.stringify(l0); R.fin = 1; cierra(); const l = d.lineas[i]; if (d.env && l0?.p && l?.p && l0.p !== l.p && normal(l0.d) === normal(l.d) && (l0.u || '') === (l.u || '') && d.desc === de0 && d.acepta === fi && memoria(E.docs, E.precios).renglones.find(x => x.mon === d.mon && normal(x.d) === normal(l.d))?.p === l.p) { (d.vi ||= {})[normal(l.d)] = l.p; avisaPrecio(d, { ...l0, va: l.p }); } const gente = l0 && l && l0.c > 1 && l.c > 1 && l0.c !== l.c && (porGente(l) || l0.c >= 10) ? d.lineas.filter(x => x !== l && x.c === l0.c && (porGente(x) && porGente(l) || l0.c >= 10)) : []; if (gente.length && !cadena) aviso(t.genteQueda(gente.map(x => corto(x.d)).join(', '), cant(l0.c)), () => { for (const x of gente) x.c = l.c; tocar(d); pintar(true); }, t.genteCambia(cant(l.c))); if (pide && l && (l.p == null || JSON.stringify(l) === a)) { l.ok = 1; salvar(); } if (cadena) return A.ver(); if (l0?.p && l && l.p == null && !pide) { renglon(i, t.faltaPrecio(corto(l.d))); return $('#rp').focus(); } if (i >= 0 && !pide && !d.env && l) raro(d, i); },
  como: i => { const d = doc(), idi = d.idioma, o = E.docs.find(x => x.id === i); d.trabajo = o.trabajo; if (o.cli.n.trim()) d.deCli = o.cli.n; if (!d.idiSuyo) d.idioma = o.idioma; d.lineas = structuredClone(comoEra(o).lineas); const nota = !d.nota && o.nota || ''; if (nota) d.nota = nota; const hoyP = []; { const m = memoria(E.docs, E.precios).renglones; for (const l of d.lineas) { if (l.p != null) delete l.ok; const x = l.p != null && m.find(y => y.p != null && y.mon === d.mon && (y.u || '') === (l.u || '') && normal(y.d) === normal(l.d)); if (x && x.p !== l.p) { l.p = x.p; hoyP.push(`${corto(l.d)} ${$$(l.p, d.mon)}`); } } } d.c = Object.fromEntries(Object.entries(structuredClone(o.c)).filter(([k, v]) => !(k === 'ent' && (v.f || v.t) || k === 'ant' && v?.m))); d.desc = o.desc || 0; d.descp = o.descp || 0; const m = totales(d).desc; tocar(d); pintar(true); aviso((m ? t.comoDesc(corto(deQue(comoEra(o))), $$(m, d.mon)) : t.como(corto(deQue(comoEra(o)))) + (hoyP.length || d.c.ant ? '.' : '')) + (d.c.ant ? ' ' + t.sigueAnt(pct(d.c.ant, E.idioma)) : '') + (nota || o.c?.ent?.f || o.c?.ent?.t ? (/\.$/.test(m || hoyP.length || d.c.ant ? '.' : '') ? '' : '.') + (nota ? ' ' + t.sigueNota : '') + (o.c?.ent?.f || o.c?.ent?.t ? ' ' + t.sinFecha : '') : '') + (o.c?.ant?.m ? (nota || o.c?.ent?.f || o.c?.ent?.t || /\.$/.test(m ? '.' : hoyP.length ? '.' : '') ? '' : '.') + ' ' + t.sinAnt($$(o.c.ant.m, o.mon)) : '') + (hoyP.length ? ' ' + t.precioHoy(hoyP.slice(0, 2).join(', ') + (hoyP.length > 2 ? '…' : '')) : ''), () => { d.idioma = idi; d.trabajo = ''; d.lineas = []; d.c = {}; d.desc = d.descp = 0; if (nota) d.nota = ''; tocar(d); pintar(true); }); },
  dedica: i => { E.neg.of = i; salvar(); pintar(true); },
  otros: () => { V.otros = 1; pintar(true); },
  modelo: i => { const d = doc(), m = MODELOS[i][d.idioma]; d.trabajo = m[0]; d.lineas = m.slice(1).map((s, j) => ({ d: s, c: 1, p: null, ...(MODELOS[i].inc?.includes(j) ? { ok: 1 } : { x: 1 }) })); tocar(d); pintar(true); aviso(m[0], () => { d.trabajo = ''; d.lineas = []; tocar(d); pintar(true); }); }, rotro: () => { if (!bien()) return; poner(leerR()); renglon(-1); }, rnada: () => { cadena = false; alCerrar = null; R = null; cierra(); },
  rquita: () => { const d = doc(), i = R.i, l = d.lineas[i], vuelta = d.env && regreso(d); const ls = structuredClone(d.lineas); d.lineas.splice(i, 1); const qs = queSume(d); R = null; if (d.env && l.p && !memoria(E.docs, E.precios).renglones.some(x => x.p != null && x.mon === d.mon && normal(x.d) === normal(l.d))) E.precios[llave(l.d, d.mon)] = { d: l.d, p: l.p, mon: d.mon, s: 1, ...(l.u && { u: l.u }) }; const f = d.acepta, ds = d.desc, m = cuidaDesc(d); tocar(d); cierra(); aviso(f ? t.sinFirma : [t.quitado(corto(l.d)), qs, m].filter(Boolean).join(' '), vuelta || (() => { d.lineas = ls; d.desc = ds; tocar(d); pintar(true); })); },
  ponc: (i, b) => { const d = doc(), k = b.dataset.k; if (!i) delete d.c[k]; else d.c[k] = k === 'ant' ? +i : { n: parseInt(i), u: i.at(-1) }; tocar(d); cierra(); },
  dejar: () => { const d = doc(), T = totales(d); if (!T.sub) return; guardaPrevia(d); abrir(`<h2>${t.dejar}</h2><label class="campo"><input id="cx" data-k="dejar" inputmode="decimal" value="${casilla(T.total)}" aria-label="${t.dejar}" autocomplete="off" maxlength="15"></label><p class="gris" id="dj" style="margin-top:10px">${t.dejarP($$(T.sub, d.mon))}</p><div class="bots"><button class="bot lleno" data-a="cierra">${t.listo}</button></div>`); $('#cx').focus(); $('#cx').select(); },
  descp: i => { const d = doc(); d.descp = +i; d.desc = 0; tocar(d); cierra(); },
  monto: i => { const d = doc(); d.monto = +i; conc(d); tocar(d); capa.innerHTML ? cierra() : pintar(true); }, forma: i => { const d = doc(); d.forma = d.forma === i ? null : i; tocar(d); capa.innerHTML ? cierra() : pintar(true); },
  ver: () => { cadena = false; const d = doc(); if (d.tipo === 'cot' && !d.lineas.length) return renglon(-1, t.faltaReng); if (d.tipo === 'rec' && !d.monto) { $('#monto').focus(); setTimeout(() => $('#pasa')?.scrollIntoView({ block: 'center' })); return $('#pasa').textContent = /[1-9]/.test($('#monto').value) ? t.malM : t.faltaMonto; } if (d.tipo === 'rec' && !otraYa()) return; if (d.tipo === 'rec' && !d.env && pasa(d) && dichoPasa !== d.id + d.monto) { dichoPasa = d.id + d.monto; const p = $('#pasa'); p.textContent = `${pasa(d)} ${t.sepasaYa}`; p.classList.remove('ojo'); void p.offsetWidth; p.classList.add('ojo'); return p.scrollIntoView({ block: 'center' }); } const mal = d.tipo === 'rec' && !d.de && noLeido.d === d.id && (noLeido.tot ? 'tot' : noLeido.antes ? 'antes' : ''); if (mal) { $('.parte').open = true; $(`[data-t=${mal}]`).focus(); $('#pasa2').textContent = t.malM; return setTimeout(() => $('#pasa2')?.scrollIntoView({ block: 'center' })); } cadena = revisa(d); if (cadena) return; const qs = d.tipo === 'cot' && queSume(d); if (qs) { tocar(d); setTimeout(() => aviso(qs), 400); } if (d.tipo === 'rec' && elegirCot(d, !d.tot)) return; if (d.tipo === 'rec') { d.hecho = 1; d.ed = 1; const c = d.de && E.docs.find(x => x.id === d.de); if (c?.si && d.tot === totales(c).total && c.si !== d.tot) { d.siEra = [c.si, c.siRev]; c.si = d.tot; c.siRev = d.refV; } } else { d.listo = d.ed = 1; if (!d.env) for (const l of d.lineas) if (l.p != null) l.ok = 1; } const era = d.tipo === 'cot' && !d.env && precioEra(d); version(d); ya(); ir({ p: 'hoja', id: d.id }, 1); if (era) avisaPrecio(d, era); },
  // El idioma de la hoja se queda para las siguientes si nunca mandó una en el idioma de la app, o si lo eligió en dos seguidas; con cada cliente se recuerda el suyo
  hojai: i => { const d = doc(), a = E.hojaPrev, antes = d.idioma, vuelta = regreso(d); d.idioma = i; d.idiSuyo = 1; let queda = 0; if (i !== antes && d.tipo === 'cot') { const cambia = (y, k) => { const de = y.oi || antes, base = y.oi ? y.o : y[k], x = i === de ? base : traduce(base, de, i); delete y.o; delete y.oi; if (i !== de) Object.assign(y, { o: base, oi: de }); y[k] = x; return x !== base || i === de; }; const nom = d.lineas.map(l => l.d); for (const l of d.lineas) if (!cambia(l, 'd')) queda = 1; for (const l of d.lineas) if (l.vez && nom.includes(l.vez)) l.vez = d.lineas[nom.indexOf(l.vez)].d; if (d.trabajo) cambia(d, 'trabajo'); } if (d.tipo === 'rec') conc(d); if (i === E.idioma) E.hojaIdioma = ''; else if (a?.i === i && a.d !== d.id) E.hojaIdioma = i; E.hojaPrev = { i, d: d.id }; hechaClave = ''; if (d.idioma !== antes && (d.env || d.acepta)) { const f = d.acepta; tocar(d); pintar(true); if (f || d.tocado) aviso(f ? t.sinFirma : t.cambio, vuelta); return; } salvar(); pintar(true); if (d.idioma !== antes && queda) aviso(t.suyoIgual, vuelta); },
  mandar: () => doc().tipo === 'rec' && !doc().monto ? (cambiar('monto'), $('#pasa').textContent = t.faltaMonto) : revisa(doc()) || abrir(`<h2>${t.mandarT}</h2><p class="gris">${t.mandarP}</p>${viejoTotal(doc())}${E.neg.nombre.trim() ? '' : `<div class="cuales"><button data-a="membrete"><b>${t.faltaNombre}</b></button></div>`}${doc().tipo === 'rec' && !negDe(doc()).firma ? `<div class="bots col"><button class="bot" data-a="firmar">${ico('firma')}${t.firmaAntes}</button></div>` : ''}<div class="bots col">${WA.map((p, i) => `<button class="bot${i ? '' : ' lleno'}" data-a="wa" data-i="${p}">${ico('chat')}${p.endsWith('w4b') ? t.porWAB : t.porWA}</button>`).join('')}<button class="bot${WA.length ? '' : ' lleno'}" data-a="enviar">${ico('enviar')}${WA.length ? t.otraApp : t.enviar}</button><button class="bot" data-a="foto">${ico('foto')}${t.comoFoto}</button><button class="bot" data-a="texto">${ico('chat')}${t.comoTexto}</button></div>`),
  enviar: () => mandar('enviar'), wa: i => mandar('enviar', i), foto: () => mandar('foto'), texto: () => mandar('texto'),
  datoshoy: () => { const d = doc(), a = d.acepta, vuelta = regreso(d); if (a) { d.acepta = null; d.si = totales(d).total; d.siRev = d.rev; } tocar(d); d.tocado = 1; pintar(true); aviso(a ? t.sinFirma : t.datosYa, vuelta); },
  totalmeta: () => { const d = doc(), vuelta = regreso(d); d.tot = d.meta; delete d.meta; conc(d); tocar(d); pintar(true); aviso(t.yaTotal, vuelta); },
  totalhoy: () => { if (capa.innerHTML) cierra(); const d = doc(), c = E.docs.find(x => x.id === d.de), vuelta = regreso(d), T = totales(c); Object.assign(d, { refV: cita(c), tot: T.total, ant: T.anticipo, base: deQue(c) }); conc(d); tocar(d); pintar(true); aviso(t.yaTotal, vuelta); }, quien: () => cambiar('cli'), queconc: () => cambiar('concepto'),
  sigue: i => { const d = doc(), c = E.docs.find(x => x.id === i); Object.assign(d, { cli: { ...c.cli }, mon: c.mon, tot: c.meta ?? c.tot, monto: porCobrar(c), ...enCadena(c), preg: 1, concepto: c.concepto, base: c.base, forma: d.forma || c.forma, suyo: c.suyo, idioma: d.idiSuyo ? d.idioma : c.idioma }); conc(d); tocar(d); pintar(true); },
  poresta: i => { const d = doc(), c = E.docs.find(x => x.id === i), m = d.mon === c.mon && d.monto; une(d, c); if (!m) d.monto = !d.antes && d.ant ? d.ant : d.tot - d.antes; conc(d); tocar(d); pintar(true); },
  suelta: () => { const d = doc(), vuelta = regreso(d); if (!d.suyo && d.base) d.autoC = d.concepto; for (const k of ['de', 'ref', 'refV', 'ant', 'tot', 'antes', 'base']) delete d[k]; d.suyo = 1; d.preg = 1; tocar(d); pintar(true); aviso(t.separado, vuelta); },
  ligar: () => { doc().preg = 0; elegirCot(doc()); },
  liga: i => { const d = doc(), c = E.docs.find(x => x.id === i); d.preg = 1; const era = [d.tot, d.antes || 0]; if (c) { une(d, c); conc(d); tocar(d); } salvar(); cierra(); A.ver(); if (c && era[0] && (era[0] !== d.tot || era[1] !== (d.antes || 0))) aviso(t.ahoraCuenta($$(d.tot, d.mon), $$(d.antes || 0, d.mon))); else if (c && pasa(d)) aviso(pasa(d)); },
  mismas: () => { const d = doc(); d.c = { ...structuredClone(reglas()), ...d.c }; tocar(d); pintar(true); },
  cobrar: () => { if (eligio(doc(), 'cobrar')) return; const c = doc(), rv = cita(c), T = totales(c), antes = recibido(E.docs, c); const r = crear('rec', { refV: rv, de: c.id, cli: { ...c.cli }, cliDe: c.cli.n, idioma: c.idioma, mon: c.mon, tot: T.total, antes, ant: T.anticipo, base: deQue(c), ref: c.num }); r.monto = !antes && r.ant ? r.ant : r.tot - antes; conc(r); ir({ p: 'editar', id: r.id }); },
  duplicar: () => { const o = structuredClone(doc()); if (o.meta) o.tot = o.meta; delete o.meta; if (o.tipo === 'cot') o.lineas = comoEra(o).lineas; delete o.elige; delete o.eligeT; delete o.opDe; delete o.eraOp; delete o.descEra; delete o.autoC; if (o.tipo === 'rec' && !o.de && o.tot) { enCadena(doc()); enCadena(o); } const { id, num, fecha, mod, env, rev, tocado, ed, suyo, acepta, fotos, si, siRev, hist, envRev, reciEnv, reciDe, sinc, listo, hecho, idiSuyo, vi, reci, reciF, revF, fsuya, cita, preg, ...x } = structuredClone(o); const falta = o.tipo === 'rec' && !o.de && o.tot ? o.tot - o.ini - o.monto - grupo(o).reduce((a, r) => a + r.monto, 0) : 0, d = crear(o.tipo, { ...x, ...(falta > 0 ? { antes: o.tot - falta, monto: falta } : o.tipo === 'rec' ? { raiz: undefined, ini: undefined, de: undefined, tot: undefined, antes: undefined, ant: undefined, ref: undefined, refV: undefined } : { cli: { n: '' }, c: Object.fromEntries(Object.entries(x.c || {}).filter(([k, v]) => !(k === 'ent' && (v.f || v.t)))) }) }); if (falta > 0) { if (suyo && !d.base && d.concepto) d.base = d.concepto; else if (suyo) d.suyo = 1; conc(d); } ir({ p: 'editar', id: d.id }, 1); if (o.tipo === 'cot') { d.deCli = o.cli.n; $('#sugcli').innerHTML = nombres(d); $('#cli').focus(); aviso(t.menosCliente + (o.c?.ent?.f || o.c?.ent?.t ? ' ' + t.sinFecha : '')); } },
  borrar: () => abrir(`<h2>${t.borrarSeg}</h2>${doc().tipo === 'cot' && E.docs.some(x => x.de === doc().id) ? `<p>${t.borrarRec}</p>` : ''}<div class="bots"><button class="bot" data-a="cierra">${t.cancelar}</button><button class="bot lleno" data-a="borraya">${t.si}</button></div>`),
  borraya: () => { const d = doc(), suT = d.tipo === 'cot' ? totales(d).total : 0, suya = d.siEra && E.docs.find(x => x.id === d.de && x.si === d.tot), pago = suya && [suya.si, suya.siRev]; if (suya) [suya.si, suya.siRev] = d.siEra; /* sin ese pago, vuelve a contar lo que el cliente aceptó */ const m = () => memoria(E.docs, E.precios).renglones.filter(x => x.p != null), a = m(), hijos = E.docs.filter(x => x.de === d.id); E.docs = E.docs.filter(x => x !== d); if (d.env || d.hecho || hijos.length) E.sig[d.tipo] = Math.max(E.sig[d.tipo], d.num + 1); // el cliente ya tiene un papel con ese número
     for (const x of hijos) { delete x.de; x.raiz = d.id; x.ini = 0; if (suT !== x.tot) x.meta = suT; x.sinc = Date.now(); } // si el total había cambiado, lo que falta se cuenta con el último
     // Se borra la hoja, no los precios que la persona ya tenía
     const b = new Set(m().map(x => llave(x.d, x.mon))), nuevos = a.map(x => [llave(x.d, x.mon), x]).filter(([k]) => !b.has(k)), eran = nuevos.map(([k]) => [k, E.precios[k]]); if (acabada(d) || hijos.length) for (const [k, x] of nuevos) E.precios[k] = { d: x.d, p: x.p, mon: x.mon, s: 1, ...(x.u && { u: x.u }) }; ya(); cerrarCapa(); 
     ir({ p: 'inicio' }, 1); aviso(t.borrada, () => { for (const [k, x] of eran) if (x) E.precios[k] = x; else delete E.precios[k]; E.docs.push(d); if (suya) [suya.si, suya.siRev] = pago; for (const x of hijos) { x.de = d.id; delete x.raiz; delete x.ini; delete x.meta; x.sinc = Date.now(); } ya(); pintar(); }); },
  logo: () => elegir('image/*', ponLogo), sinlogo: () => sinEso('logo'), firmar: () => firmar(), firmacli: () => eligio(doc(), 'firmacli') || firmar(true), elige: (i, b) => { const si = b.getAttribute('aria-pressed') !== 'true', d = doc(), l = d.lineas[i], pone = (k, v) => $(`[data-a=elige][data-i="${k}"]`)?.setAttribute('aria-pressed', v); pone(i, si); if (si) d.lineas.forEach((x, k) => { if (k !== +i && (l.vez && (x.d === l.vez || x.vez === l.vez) || x.vez && x.vez === l.d)) pone(k, false); }); sumaElige(); }, eligeya: i => { const d = doc(), si = elegidos(); if (!d.lineas.some((l, k) => si.has(k) && l.p)) return $('#elnota').textContent = t.eligeUno; let otra = 0; const vuelta = regreso(d), era = { op: d.lineas.map(l => !!l.op), desc: d.desc }; d.lineas.forEach((l, k) => { if (l.p == null || !l.op === si.has(k)) return; otra = 1; ponOp(l, !si.has(k)); }); if (otra) { const tenia = d.desc || d.descEra || 0; d.desc = tenia; cuidaDesc(d); tocar(d); if (tenia && !d.desc) d.descEra = tenia; } d.elige = 1; if (otra) d.opDe = era.op; d.eligeT = totales(d).total; if (otra && i === 'acepto') d.eraOp = era; salvar(); cierra(); eligiendo = 1; A[i](); eligiendo = 0; porElegir = otra && i !== 'acepto' ? { id: d.id, vuelta } : null; }, sinfirma: () => sinEso('firma'), limpia: () => firmar(paraCli), fguarda: guardaFirma,
  foto1: () => (doc().fotos?.length || 0) >= 6 ? aviso(t.maxFotos) : elegir('image/*', ponFoto, true), quitafoto: i => { const d = doc(); d.fotos = d.fotos.filter(k => k !== i); tocar(d); pintar(true); if (!fotosDe(d).includes(i)) borrarFoto(i); aviso(t.sinFoto, () => { guardarFoto(i, JSON.stringify(F[i])); d.fotos.push(i); tocar(d); pintar(true); }); },
  sacar, traer: () => elegir('.json,application/json,text/plain,application/octet-stream', traer),
};
// Un recibo suelto de un cliente que tiene algo por pagar: se pregunta una vez de cuál es, para que la cuenta baje
const mismo = (a, b) => { a = normal(a); b = normal(b); return a === b || Math.min(a.length, b.length) > 2 && (a.startsWith(b) || b.startsWith(a)); };
const abiertas = (d, otra) => d.de || d.preg || !d.cli.n.trim() ? [] : E.docs.filter(c => c.tipo === 'cot' && acabada(c) && (otra || c.mon === d.mon) && (mismo(c.cli.n, d.cli.n) || d.tot && d.mon === c.mon && d.tot === totales(c).total) && totales(c).total > recibido(E.docs, c)).slice(-4);
// Con «otra opción» en la hoja, antes de aceptar o cobrar hay que saber qué eligió el cliente
const elegidos = () => new Set([...document.querySelectorAll('[data-a=elige][aria-pressed=true]')].map(b => +b.dataset.i));
const sumaElige = () => { const d = doc(), si = elegidos(), x = { ...d, desc: d.desc || d.descEra || 0, lineas: d.lineas.map((l, k) => ({ ...l, op: l.p != null && !si.has(k) })) }, tenia = x.desc, m = d.lineas.some((l, k) => si.has(k) && l.p) ? cuidaDesc(x) : '', T = totales(x); $('#eltot').textContent = $$(T.total, d.mon); $('#elnota').textContent = [T.desc ? `${t.descuento}: ${$$(-T.desc, d.mon)}.` : '', x.desc === tenia ? '' : m].filter(Boolean).join(' '); };
let eligiendo = 0, porElegir = null; // eligió, pero todavía no hay recibo ni firma: si se arrepiente, la hoja vuelve a como estaba
function eligio(d, luego) {
  if (eligiendo) return false;
  const n = d.lineas?.filter(l => l.op).length; if (d.tipo !== 'cot' || !n && !d.elige || acepto(d) || recibido(E.docs, d)) return false;
  abrir(`<h2>${t.queEligio}</h2><p class="gris">${t.queEligioP}</p>${d.lineas.map((l, i) => l.p == null ? '' : `<button class="opc" data-a="elige" data-i="${i}" aria-pressed="${!l.op}"><i></i><span>${h(l.d)}</span><b>${$$(importe(l, d.mon), d.mon)}</b></button>`).join('')}<p class="gris" id="elnota"></p><div class="opc eltot"><span>${t.total}</span><b id="eltot"></b></div><div class="bots"><button class="bot" data-a="cierra">${t.cancelar}</button><button class="bot lleno" data-a="eligeya" data-i="${luego}">${t.listo}</button></div>`);
  sumaElige(); return true;
}
// Si todo lo que queda es «otra opción», el total sería cero: la primera vuelve a sumar
const queSume = d => { const p = d.lineas.filter(l => l.p); if (!p.length || p.some(l => !l.op)) return ''; delete p[0].op; delete p[0].vez; return t.unaSuma(corto(p[0].d)); };
function elegirCot(d, otra) { const ab = abiertas(d, otra); if (!ab.length) return false; abrir(`<h2>${t.deCual}</h2><div class="cuales">${ab.map(c => `<button data-a="liga" data-i="${c.id}"><span>${h(deQue(c))}</span><small>${h(c.cli.n)}, ${t.nuevaCot} ${c.num}, ${h(t.queda1($$(totales(c).total - recibido(E.docs, c), c.mon)))}</small></button>`).join('')}<button data-a="liga" data-i=""><span>${t.aparte}</span></button></div>`); return true; }
// Un precio distinto en esta hoja cambia el de la lista: se dice una vez, y se puede dejar el de antes
function precioEra(d) { const a = memoria(E.docs.filter(x => x !== d), E.precios).renglones, z = memoria(E.docs, E.precios).renglones, es = (x, l) => x.mon === d.mon && normal(x.d) === normal(l.d); for (const l of d.lineas) { const k = normal(l.d); if (!l.p || d.vi?.[k] === l.p) continue; (d.vi ||= {})[k] = l.p; const y = a.find(x => es(x, l)), w = z.find(x => es(x, l)); if (y?.p && w?.p === l.p && y.p !== l.p && (y.u || '') === (l.u || '')) return { ...y, va: l.p }; } return null; }
function avisaPrecio(d, era) { aviso(t.otroPrecio(corto(era.d, 22), $$(era.va, d.mon)), () => { E.precios[llave(era.d, d.mon)] = { d: era.d, p: era.p, mon: d.mon, ...(era.u && { u: era.u }) }; salvar(); aviso(t.sigueEn($$(era.p, d.mon))); }, t.dejaEn($$(era.p, d.mon))); }
// Un recibo suelto pasa a ser de esa cotización
function une(d, c) { if (d.autoC && d.autoC === d.concepto) delete d.suyo; delete d.autoC; if (c.mon !== d.mon) { d.mon = c.mon; d.monto = null; } const rv = cita(c); if (c.cli.n.trim() && (!d.cli.n.trim() || mismo(c.cli.n, d.cli.n))) d.cli = { ...c.cli }; d.cliDe = c.cli.n; if (!d.env && !d.idiSuyo) d.idioma = c.idioma; const T = totales(c); delete d.raiz; delete d.ini; Object.assign(d, { preg: 1, refV: rv, de: c.id, tot: T.total, antes: recibido(E.docs, c, d), ant: T.anticipo, base: deQue(c), ref: c.num }); }
// El recibo nombra esta versión: se guarda, y la siguiente lleva otro número
// Si el total no cambió, nombra la que el cliente sí tiene
const cita = c => { if (!cambio(c)) return c.rev; const u = c.hist?.find(x => x.rev === c.envRev); if (u && u.total === totales(c).total) return u.rev; c.cita = c.rev; archiva(c); return c.rev; };
const deQue = c => { const x = c.lineas.filter(l => !l.op).map(l => l.d).join(', '); return c.trabajo || (x.length <= 70 ? x : '') || HOJA[c.idioma].ref(c.num); };
// El concepto se escribe solo mientras la persona no lo cambie
function conc(d) { if (!d.base || d.suyo) return; d.concepto = concEn(d, d.idioma); }
function concEn(d, l) { const L = HOJA[l], s = d.tot - (d.antes || 0), base = d.ref && Object.values(HOJA).some(H => H.ref(d.ref) === d.base) ? L.ref(d.ref) : d.base; return (d.monto >= s ? (d.antes ? L.concSal : L.concTot) : !d.antes && d.monto === d.ant ? L.concAnt : L.concAbo)(base); }
document.addEventListener('click', e => { const s = e.target.closest('.parte summary'); if (s) setTimeout(() => { if (s.parentNode.open) s.parentNode.scrollIntoView({ block: 'center' }); }); });
// Un doble toque no le da también a lo que apareció debajo del dedo
let ultimo = null; document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (e.detail > 1 && b !== ultimo) return; ultimo = b; if (b && !b.disabled) A[b.dataset.a](b.dataset.i, b); else if (e.target === capa) cierra(); });
// Total, descuento y anticipo se escriben cifra por cifra: lo que no vale no deja nada a medias, vuelve lo que había y se dice por qué
function dinero(d, k, v) {
  const o = JSON.parse(previa), s = v.trim(), g = s.match(/^(\d+(?:[.,]\d+)?)\s*%/), p = g && +g[1].replace(',', '.'), m = g ? null : entero(leeMonto(s), d.mon), T = totales({ ...d, desc: k === 'ant' ? d.desc : 0, descp: k === 'ant' ? d.descp : 0 }), tope = T.total;
  Object.assign(d, { desc: o.desc, descp: o.descp, c: { ...d.c } }); if (k === 'ant') { if (o.c.ant) d.c.ant = o.c.ant; else delete d.c.ant; }
  freno = !s ? '' : g ? (p > 100 || k === 'dejar' && p >= 100 ? t.malPct : '') : m == null ? t.malP : m > tope && tope ? (k === 'dejar' ? t.dejarN : t.pasaTope($$(tope, d.mon))) : '';
  if (!freno) {
    if (k === 'ant') { if (p || m) d.c.ant = p || { m }; else delete d.c.ant; }
    else if (k === 'desc') { d.descp = p || 0; d.desc = m || 0; }
    else if (s) { d.descp = p || 0; d.desc = p ? 0 : tope - m; }
  }
  if (k === 'desc') document.querySelectorAll('[data-a=descp]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i ? d.descp === +b.dataset.i : !d.descp && !d.desc && !s));
  if (k === 'ant') document.querySelectorAll('[data-a=ponc]').forEach(b => b.setAttribute('aria-pressed', b.dataset.i ? d.c.ant === +b.dataset.i : !d.c.ant && !s));
  $('#dj').textContent = freno || (k === 'dejar' ? t.dejarP($$(tope, d.mon)) : ''); if (k === 'dejar') $('#dj').className = freno ? 'aj' : 'gris'; tocar(d);
}
document.addEventListener('change', e => {
  const x = e.target, k = x.dataset?.s; if (k) { const n = parseInt(x.value.replace(/\D/g, '')), s = siguiente(k); if (n && s !== n) aviso(t.numUsado(s)); x.value = s; }
});
// Las comas de miles se acomodan al borrar o agregar una cifra: 12,500 sin un cero es 1,250, no 12.50
document.addEventListener('beforeinput', e => { e.target.previo = e.target.value; }, true);
document.addEventListener('input', e => {
  const x = e.target, a = x.previo, b = x.value; x.previo = null; if (x.inputMode !== 'decimal' || x.id === 'rc' && b.length >= (a || '').length || !/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(a || '') || !b.includes(',') || !e.isComposing && ((e.data || '').length > 1 || /Paste|Drop|Replacement/.test(e.inputType))) return;
  let i = 0, j = 0; const n = Math.min(a.length, b.length); while (i < n && a[i] === b[i]) i++; while (j < n - i && a.at(-1 - j) === b.at(-1 - j)) j++;
  if (!/^\d?$/.test(b.slice(i, b.length - j))) return; const [ent, dec] = b.replace(/,/g, '').split('.'), z = miles(ent, ',') + (dec == null ? '' : '.' + dec); if (z === b) return;
  let c = b.slice(0, x.selectionStart).replace(/,/g, '').length, k = 0; x.value = z; while (c > 0) if (z[k++] !== ',') c--; x.setSelectionRange(k, k);
}, true);
document.addEventListener('input', e => {
  const x = e.target, D = x.dataset, v = x.value, d = doc();
  if (x.id === 'cx' && D.k !== 'dejar') $('#capa .bot.lleno').textContent = t.listo;
  if (x.id === 'ru') { R.mio = 1; if (R.v && leeMonto($('#rp').value) === R.v.p && v !== R.v.u) $('#rp').value = ''; else if (R.v && v === R.v.u && !$('#rp').value) $('#rp').value = casilla(R.v.p); R.u = v; return sumar(); } // el precio recordado es de esa medida, no de otra
  if (D.n) { E.neg[D.n] = D.n === 'cuenta' ? v : v.replace(/\n/g, ' '); if (D.n === 'nombre') { $('#muestra').textContent = v || t.letra0; encajar(); if (sinLetra(v) && !sinLetra(nomEra)) aviso(t.sinDibujo); nomEra = v; } salvar(); }
  else if (D.s) { const n = parseInt(v.replace(/\D/g, '')); if (n > 0) { E.sig[D.s] = n; salvar(); } }
  else if (D.c) { d.cli.n = v.replace(/\n/g, ' '); tocar(d); $('#sugcli').innerHTML = nombres(d); if ($('#deuda')) $('#deuda').innerHTML = deuda(d); }
  else if (D.d) { d[D.d] = D.d === 'nota' ? v : v.replace(/\n/g, ' '); if (D.d === 'concepto') d.suyo = v.trim() ? 1 : 0; tocar(d); }
  else if (D.e) { if (/^\d{4}-\d\d-\d\d$/.test(v)) { d.c.ent = { f: v }; tocar(d); cierra(); } }
  else if (D.f) { if (/^\d{4}-\d\d-\d\d$/.test(v)) { d.fecha = v; delete d.revF; d.fsuya = 1; tocar(d); x.previousSibling.textContent = fecha(v, E.idioma); } }
  else if (D.m) { d.monto = entero(leeMonto(v), d.mon); grande = d.monto || !/[1-9]/.test(v) ? {} : { d: d.id, v: v.trim() }; conc(d); tocar(d); if (!d.suyo && d.base && $('#concepto')) { $('#concepto').value = d.concepto; crecer(); } $('#letras').textContent = d.monto ? letras(d.monto, d.mon, E.idioma) : ''; { const om = otraMon(v, d.mon); $('#pasa').innerHTML = !d.monto && /[1-9]/.test(v) ? h(t.malM) : om ? `${h(t.monOtra(MONEDAS[d.mon].s.trim()))}${puedeMon(d) ? ` <button class="lisa" data-a="rmoneda" data-i="${om}">${h(t.monCambia(MONEDAS[om].s.trim()))}</button>` : ''}` : h(pasa(d)); } document.querySelectorAll('[data-a=monto]').forEach(b => b.setAttribute('aria-pressed', d.monto === +b.dataset.i)); if ($('#queda')) $('#queda').textContent = quedaDe(d); if ($('#pasa2')) $('#pasa2').textContent = noLeido.d === d.id && (noLeido.tot || noLeido.antes) ? t.malM : pasa(d); }
  else if (D.t) { const m = entero(leeMonto(v), d.mon); noLeido = { ...(noLeido.d === d.id && noLeido), d: d.id, [D.t]: !m && /[1-9]/.test(v) ? v.trim() : '' }; if (D.t === 'antes' && d.raiz) { const ini = Math.max(0, (m || 0) - antesDe(d) + (d.ini || 0)); for (const y of [d, ...grupo(d)]) y.ini = ini; } else if (m) d[D.t] = m; else delete d[D.t]; if (D.t === 'tot') delete d.meta; tocar(d); $('#queda').textContent = quedaDe(d); if ($('#pasa')) $('#pasa').textContent = pasa(d); $('#pasa2').textContent = noLeido.d === d.id && (noLeido.tot || noLeido.antes) ? t.malM : pasa(d); }
  else if (D.k === 'dejar' || D.k === 'desc' || D.k === 'ant') dinero(d, D.k, v);
  else if (D.k) { if (v.trim()) d.c[D.k] = { t: v.trim() }; else delete d.c[D.k]; tocar(d); }
  else if (x.id === 'busca') { q = v; $('#filas').innerHTML = filas(); mirar(); }
  else if (x.id === 'rd') { if (R.i < 0 && !R.mio && R.u && SERVICIO.test(normal(v))) { $('#ru').value = R.u = ''; sumar(); } const por = R.i < 0 && !R.mio && normal(v).match(/ (?:por|per|a la|al) ([a-z]+)$/), pu = por && unidadEn('1 ' + por[1]); if (pu && pu !== 'p') { $('#ru').value = R.u = pu; sumar(); } const w = normal(v).split(' ')[0], l = R.i < 0 && !R.mio && !/ (?:por|per|a la|al) |mensual|quincena/.test(normal(v)) && w.length > 3 && d.lineas.find(y => y.u && normal(y.d).split(' ')[0] === w); if (l && !R.u) { $('#ru').value = R.u = l.u; sumar(); } sugerir(); $('.pide')?.remove(); } else if (x.id === 'rc' || x.id === 'rp') { const u = x.id === 'rc' && unidadEn(v); if (u) { $('#ru').value = R.u = u; R.mio = 1; } sumar(); }
  if (x.tagName === 'TEXTAREA') crecer();
});
document.addEventListener('paste', e => { if (e.target.id !== 'rd') return; const s = e.clipboardData.getData('text'); const ls = leeLista(s); if (ls.length < 2) return; e.preventDefault(); const d = doc(); const sin = ls.filter(l => l.p == null && /\d/.test(l.d) && (l.x = 1)).length; d.lineas.push(...ls.map(ponUnidad)); R = null; tocar(d); cierra(); const om = s.split('\n').map(x => otraMon(x, d.mon)).find(Boolean); aviso(t.pegadas(ls.length) + (sin ? ' ' + t.sinLeer(sin) : '') + (om ? ' ' + t.monOtra(MONEDAS[d.mon].s.trim()) : ''), om && puedeMon(d) ? () => A.rmoneda(om) : undefined, om && t.monCambia(MONEDAS[om].s.trim())); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') return cierra(); if (e.key !== 'Enter' || e.isComposing) return; const i = e.target.id; if (['nombre', 'cli'].includes(i) || e.target.dataset.n === 'nombre') e.preventDefault(); if (i === 'nombre' && V.p === 'bienvenida') return $('#tel').focus(); if (i === 'cli' && !capa.innerHTML && doc().tipo === 'cot' && !doc().lineas.length) return renglon(-1); if (!capa.innerHTML && doc()?.tipo === 'rec' && (i === 'cli' || i === 'monto')) { e.preventDefault(); return $(i === 'cli' ? '#monto' : '#concepto').focus(); } if (i === 'pd') { e.preventDefault(); return $('#pp').focus(); } if (i === 'rd') { e.preventDefault(); $('#rc').focus(); $('#rc').select(); } else if (i === 'trabajo' || i === 'concepto') { e.preventDefault(); e.target.closest('#capa') ? cierra() : e.target.blur(); } else if (i === 'rc') $('#rp').focus(); else if (i === 'rp') { e.preventDefault(); A.rlisto(); } else if (e.target.tagName === 'INPUT' || i === 'cli' || e.target.dataset.n === 'nombre') e.target.closest('#capa') ? $('#capa .bot.lleno').click() : e.target.blur(); });
// Al entrar a una casilla de número se selecciona todo, en el mismo toque: lo que se escribe reemplaza lo que había, no se le pega detrás. Con un temporizador, en un teléfono lento la selección llegaba tarde y el precio caía en la cantidad
// Si ya estaba seleccionado, Chrome lo suelta después del toque: por eso se suelta antes, al apoyar el dedo.
// Al buscar con el teclado abierto queda poca pantalla: se esconde lo demás
document.addEventListener('focusin', e => { if (e.target.id === 'busca') $('#app').classList.add('busco'); });
let entro = null; document.addEventListener('focusin', e => { entro = e.target; }); document.addEventListener('mousedown', e => { if (entro === e.target && e.target.inputMode === 'decimal') e.target.setSelectionRange(0, 0); }); document.addEventListener('click', e => { if (entro !== e.target) return; if (e.target.inputMode === 'decimal') e.target.select(); entro = null; }); document.addEventListener('input', e => { entro = null; if (e.target.maxLength >= 40 && e.target.value.length >= e.target.maxLength) aviso(t.tope(e.target.maxLength)); });

// La versión web en dos pestañas: lo que hizo la otra se junta con lo de esta
addEventListener('storage', e => {
  if (e.key !== 'membrete' || !e.newValue || cerrado) return; let x, y; try { const z = JSON.parse(e.newValue); x = z.docs.filter(sana); juntaPiezas(z.piezas); y = JSON.parse(e.oldValue || '{}').docs || []; } catch { return; }
  const n = new Map(x.map(d => [d.id, d])), a = new Map(y.map(d => [d.id, d])), act = capa.innerHTML || V.p === 'editar' ? V.id : ''; let c = 0, suya = 0;
  for (const [i, d] of E.docs.entries()) { const o = n.get(d.id); if (o && (o.mod > d.mod || o.mod === d.mod && (o.sinc || 0) > (d.sinc || 0))) { E.docs[i] = o; c = 1; if (d.id === act) suya = 1; } }
  E.docs = E.docs.filter(d => n.has(d.id) || !a.has(d.id) || a.get(d.id).mod < d.mod || d.id === act || !(c = 1)); for (const d of x) if (!E.docs.some(o => o.id === d.id)) { E.docs.push(d); c = 1; }
  const m = doc(); if (m && !m.env && x.some(o => o.id !== m.id && o.tipo === m.tipo && o.num === m.num)) { m.num = siguiente(m.tipo); hechaClave = ''; salvar(); } if (!c) return;
  hechaClave = ''; if (suya && capa.innerHTML) { alCerrar = null; R = null; cierra(); } else if (suya || !capa.innerHTML && V.p !== 'editar') pintar(true);
});
history.scrollRestoration = 'manual';
(async () => {
  let s = null, mal = null; for (let i = 0; i < 3; i++) try { s = await leer('membrete'); mal = null; break; } catch (e) { mal = e; await new Promise(o => setTimeout(o, 250)); }
  const ap = async k => { try { return await leerAparte(k); } catch { return null; } }, r = abrirLibro(s, [await ap('ahora'), await ap('ayer')]);
  // No se pudo leer y tampoco hay copia: lo guardado puede estar bien, así que no se toca
  if (mal && !r) { console.warn(mal); cerrado = true; return pintar(); }
  if (r) { const { neg, sig, ...x } = r.x; Object.assign(E, x, { neg: { ...E.neg, ...neg }, sig: { ...E.sig, ...sig } }); E.precios = porMon(E.precios, E.docs); { const z = E.piezas; delete E.piezas; juntaPiezas(z); } for (const d of E.docs) if (d.tipo === 'cot' && d.acepta && !d.env) { d.env = d.mod; d.envRev = d.rev || 1; d.reciEnv = d.reci || 0; } if (!TINTAS[E.neg.tinta]) E.neg.tinta = 'azul'; if (!UI.es.letras[E.neg.letra]) E.neg.letra = 'T1'; }
  if (r && !r.bien) {
    let k = ''; if (s) for (const i of [1, 2, 3]) if (i === 3 || !await ap('roto' + i)) { try { await guardarAparte('roto' + i, s); k = 'roto' + i; } catch (e) { console.warn(e); } break; }
    E.listo = 1; E.res = { n: r.n, f: r.faltan, k }; await ya();
  } else if (s && E.docs.length) guardarAparte('ayer', s).catch(e => console.warn(e)); // la última que abrió bien
  // Al volver de la página de privacidad se sigue donde estaba; si no, se empieza en el inicio
  const v = performance.getEntriesByType('navigation')[0]?.type === 'back_forward' && history.state; if (v?.p && !v.capa && (!v.id || E.docs.some(d => d.id === v.id))) V = v; else history.replaceState({ p: 'inicio', n: 0 }, '');
  E.docs = E.docs.filter(d => d.env || d.id === V.id || ((d.ed || acabada(d)) && !vacia(d))); pintar();
  navigator.storage?.persist?.().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor?.isNativePlatform?.()) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
