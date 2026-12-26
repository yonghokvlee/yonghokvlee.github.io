import { PLATOS } from './platos.js';
import { ING, CASA, DE_CAJON } from './ingredientes.js';
import { T } from './textos.js';
import { ico } from './iconos.js';
import { CREDITOS } from './creditos.js';
import { clave, sumar, ordenar, semana, faltan, usados, tiene, cantidad, paraComprar, necesita } from './menu.js';

const LLAVE = 'hoyhay1';
const S = { idioma: null, casa: [], gente: 4, plan: {}, hechos: [], vistos: {}, quitados: [], gustan: [], pedidos: [], despensa: {}, otros: [], ...leer() };
function leer() { try { return JSON.parse(localStorage.getItem(LLAVE)) || {}; } catch { return {}; } }
function guardar() { try { localStorage.setItem(LLAVE, JSON.stringify(S)); } catch { /* sin espacio: la app sigue funcionando */ } }
// Lo que hay en casa cambia: a los tres días se vuelve a preguntar.
if (S.casa.length && Date.now() - (S.casaCuando || 0) > 3 * 864e5) S.casa = [];
if (!T[S.idioma]) S.idioma = { en: 'en', ko: 'ko' }[(navigator.language || 'es').slice(0, 2)] || 'es';

const app = document.getElementById('app');
const N = () => ['es', 'en', 'ko'].indexOf(S.idioma);
const t = () => T[S.idioma];
const LIC = { 'CC BY 2.0': 'by/2.0', 'CC BY-SA 4.0': 'by-sa/4.0' };
const credito = (c) => `${esc(c.autor)}, <a href="${c.url}" target="_blank" rel="noopener">${c.url.includes('flickr') ? 'Flickr' : 'Wikimedia Commons'}</a>, <a href="https://creativecommons.org/licenses/${LIC[c.lic]}/" target="_blank" rel="noopener">${c.lic}</a>`;
const nombre = (id) => PLATOS[id].n[N()];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ahora = () => new Date();

// Después de las 8 de la noche ya se piensa en el almuerzo de mañana.
function momento() {
  const h = ahora().getHours();
  return { comida: h < 8 ? 'd' : h < 15 || h >= 20 ? 'a' : 'n', manana: h >= 20, cuando: clave(ahora()) + (h < 8 ? 'd' : h < 15 ? 'a' : h < 20 ? 'n' : 'm') };
}
const V = { tab: 'hoy', ...momento(), i: 0, otras: 0, mas: false, rapido: false, plato: null, elegir: null, pasos: [], tengo: [], cierre: '', toco: false };
// Si el teléfono recarga la página a media receta, se vuelve a la misma receta con lo ya marcado.
try { const g = JSON.parse(sessionStorage.getItem(LLAVE)); if (g?.cuando === V.cuando && (!g.plato || PLATOS[g.plato])) Object.assign(V, g); } catch { /* sin sesión previa */ }

const dia = () => sumar(ahora(), V.manana ? 1 : 0);
const ing = (x, varios = true) => ING[x][N() * 2 + (N() < 2 && varios ? 1 : 0)];
const suelto = (id) => (x) => { const [, q, u] = PLATOS[id].i.find((y) => y[0] === x); return ing(x, !!u || cantidad(x, q, u, S.gente) > 1); };
const juntar = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + t().y + l.at(-1));
const recientes = () => S.hechos.filter((h) => h.d >= clave(sumar(ahora(), -7))).map((h) => h.id);

// Lo primero que se le mostró para esa comida en los últimos días, para no repetir la misma idea.
function vistos(d) {
  const lim = clave(sumar(ahora(), -6));
  return Object.entries(S.vistos).filter(([k]) => k.slice(0, 10) >= lim && k.slice(0, 10) < d && k.at(-1) === V.comida).sort().map((x) => x[1]);
}
function opciones() {
  const f = dia(), d = clave(f);
  const r = ordenar({ fecha: f, comida: V.comida, casa: S.casa, quitados: S.quitados, gustan: S.gustan, recientes: recientes(), vistos: vistos(d), ayer: S.plan[clave(sumar(f, -1))], rapido: V.rapido });
  // Si ya hizo la lista de la semana, hoy toca lo planeado, hasta que diga otra cosa.
  if (V.comida === 'a' && !V.rapido && !V.toco && (!S.casa.length || planeado(d))) { const p = laSemana()[d] || S.plan[d]; if (p) return [p, ...r.filter((x) => x !== p)]; }
  if (S.casa.length && !usados(r[0], S.casa).length) return [];
  return r;
}
// Después de las 3 de la tarde, o si ya cocinaron, el almuerzo de hoy ya pasó: la semana empieza mañana.
const yaAlmorzaron = () => S.hechos.some((h) => h.a && h.d === clave(ahora()));
const inicio = () => sumar(ahora(), ahora().getHours() >= 15 || yaAlmorzaron() ? 1 : 0);
const planeado = (d) => S.pedidos.some((p) => !p.plato && p.d === d);
function laSemana() {
  if (!Object.keys(S.plan).length) S.plan[clave(inicio())] = 'enchiladas'; // la primera vez, un plato que cualquiera aquí reconoce
  const r = semana({ desde: inicio(), plan: S.plan, quitados: S.quitados, gustan: S.gustan, recientes: recientes() });
  const ayer = clave(sumar(ahora(), -1));
  S.plan = { ...Object.fromEntries(Object.entries(S.plan).filter(([d]) => d >= ayer)), ...r }; guardar(); return r;
}

// 0.5 → ½, 1.25 → 1¼
function num(x) { const e = Math.floor(x), f = { .25: '¼', .5: '½', .75: '¾' }[x - e] || ''; return e ? e + f : f; }
function medir(id, q, u) {
  if (u === 'lb' && S.idioma === 'ko') return `${Math.round(q * 450 / 10) * 10}g`;
  if (!u) return num(q) + (S.idioma === 'ko' ? '개' : '');
  const m = t().medida[u][q > 1 ? 1 : 0];
  return S.idioma === 'ko' ? num(q) + m : `${num(q)} ${m}`;
}

const foto = (id, clase = '') => `<img class="${clase}" src="fotos/${id}.jpg" alt="">`;

// La lista no guarda cantidades: es lo que piden los platos que faltan por hacer, menos lo ya comprado
// (S.despensa, en la medida de la receta). Así cambia sola con la semana y con las personas, y lo comprado
// sirve para cualquier plato. Un pedido sin plato es "lo que toque ese día".
const suPlato = (p) => p.plato || S.plan[p.d];
function gastar(p) { // el plato ya se hizo
  for (const x of Object.values(necesita([{ id: suPlato(p), fuera: p.fuera }], S.gente))) if (S.despensa[x.id]) S.despensa[x.id].q = Math.max(0, S.despensa[x.id].q - x.q);
}
function laLista() {
  const desde = clave(inicio()), viejo = clave(sumar(ahora(), -3)), vence = (p) => !PLATOS[suPlato(p)] || p.d < (p.plato ? viejo : desde);
  // Lo comprado se queda aunque no hayan cocinado ese día; a los ocho días ya no se cuenta con ello.
  for (const [x, y] of Object.entries(S.despensa)) if (Date.now() - y.cuando > 8 * 864e5) delete S.despensa[x];
  S.pedidos = S.pedidos.filter((p) => !vence(p));
  const n = necesita(S.pedidos.map((p) => ({ id: suPlato(p), fuera: p.fuera })), S.gente), l = [];
  for (const x of Object.values(n)) {
    const hay = S.despensa[x.id]?.q || 0;
    if (x.q - hay > .01) l.push({ clave: x.id, id: x.id, u: x.u, q: x.q - hay });
    if (x.casa) l.push({ clave: `${x.id}/casa`, id: x.id, u: x.u, q: x.casa, fuera: true });
  }
  for (const [id, y] of Object.entries(S.despensa)) if (y.visto) l.push({ clave: `${id}/ok`, id, u: y.u, q: y.ultimo, ok: true });
  return [...l, ...S.otros.map((o, k) => ({ clave: `otro/${k}`, txt: o.txt, ok: o.ok, otro: k }))];
}
const comprado = () => Object.keys(S.despensa).filter((x) => S.despensa[x].q > .2);
const pedido = (id) => S.pedidos.find((p) => suPlato(p) === id);
const cuantasFaltan = () => laLista().filter((x) => !x.ok && !x.fuera).length;
function nav() {
  const n = cuantasFaltan();
  return `<nav>${[['hoy', 'cooking-pot', t().hoyTab], ['semana', 'calendar-blank', t().semana], ['lista', 'basket', t().lista]].map(([k, i, x]) =>
    `<button data-a="tab" data-v="${k}" ${V.tab === k ? 'aria-current="page"' : ''}>${ico(i)}${x}${k === 'lista' && n ? `<i>${n}</i>` : ''}</button>`).join('')}</nav>`;
}

function hoy(entra) {
  const l = opciones(), id = l[V.i % (l.length || 1)];
  V.hoy = id;
  const fichas = V.mas ? CASA : CASA.slice(0, innerHeight < 640 ? 6 : 7);
  for (const x of S.casa) if (!fichas.includes(x)) fichas.push(x);
  let frase = '';
  if (id && S.hechos.some((h) => h.id === id && h.d === clave(dia()))) frase = `<b>${t().hecho}</b>`;
  else if (id && !V.i && !V.toco && !V.rapido && V.comida === 'a' && planeado(clave(dia())) && id === S.plan[clave(dia())]) frase = `<b>${t().planeado}</b>`;
  else if (id && S.casa.length) {
    const hay = [...S.casa, ...comprado()], f = faltan(id, hay).map(suelto(id)), u = usados(id, hay).map(suelto(id));
    frase = f.length ? `${u.length ? t().tenes(juntar(u)) : ''} <b>${t().falta(juntar(f), f.length > 1 || f[0].endsWith('s'))}</b>` : `<b>${t().completo}</b>`;
  } else if (id) frase = t().lleva(juntar(PLATOS[id].i.map((x) => x[0]).filter((x) => !DE_CAJON.includes(x)).slice(0, 5).map(suelto(id))));
  if (id && !V.i && S.vistos[clave(dia()) + V.comida] !== id) { S.vistos = { ...Object.fromEntries(Object.entries(S.vistos).slice(-20)), [clave(dia()) + V.comida]: id }; guardar(); }
  return `<div class="vista"><div class="foto" ${id ? 'data-a="ver"' : ''}>${id ? foto(id, entra ? 'entra' : '') : ''}
    <div class="sobre"><div class="comidas" role="group">${['d', 'a', 'n'].map((c) => `<button data-a="comida" data-v="${c}" aria-pressed="${V.comida === c}">${t().comida[c]}</button>`).join('')}</div>
    <button class="redondo" data-a="todos" aria-label="${t().todos}">${ico('squares-four')}</button></div></div>
    <div class="dice" aria-live="polite"><div class="hoyhay"><b>${V.manana ? t().manana : t().hoy}</b>${id ? `<span>${t().min(PLATOS[id].t)}</span>` : ''}<button class="ficha rapido" data-a="rapido" aria-pressed="${V.rapido}">${ico('clock')}${t().rapido}</button></div>
    <h1>${id ? nombre(id) : '…'}</h1><p class="lleva">${id ? frase : t().nada}</p></div>
    ${V.otras >= 3 && id ? `<div class="grupo"><button data-a="todos">${t().todos}</button><button data-a="grupo">${t().grupo}</button></div>` : ''}
    <div class="casa"><h2>${t().casa}</h2><div class="fichas">${fichas.map((x) => `<button class="ficha" data-a="casa" data-v="${x}" aria-pressed="${S.casa.includes(x)}">${ing(x)}</button>`).join('')}
    <button class="ficha mas" data-a="mas">${V.mas ? t().menos : t().mas}</button></div></div>
    <div class="botones"><button class="boton suave" data-a="otra">${t().otra}</button><button class="boton fuerte" data-a="elegir" ${id ? '' : 'disabled'}>${t().cocinar}</button></div></div>${nav()}`;
}

const genteBotones = () => `<button data-a="gente" data-v="-1" aria-label="−1">${ico('minus')}</button><b>${t().personas(S.gente)}</b><button data-a="gente" data-v="1" aria-label="+1">${ico('plus')}</button>`;
function verPlato() {
  const id = V.plato, p = PLATOS[id];
  const falta = p.i.filter((x) => !V.tengo.includes(x[0]));
  const enLista = !!pedido(id);
  const c = CREDITOS[id];
  return `<div class="vista plato"><div class="foto">${foto(id)}<div class="sobre"><button class="redondo" data-a="atras" aria-label="${t().atras}">${ico('arrow-left')}</button></div></div>
    <div class="cuerpo"><h1>${nombre(id)}</h1>
    <div class="gente"><span>${t().min(p.t)}</span>${genteBotones()}</div>
    <button class="enlace" data-a="aPasos">${t().aPasos}</button>
    <h3>${t().ingredientes}</h3><p class="nota">${t().marca}</p>
    ${p.i.map(([x, q, u]) => { const n = cantidad(x, q, u, S.gente); return `<button class="cosa" data-a="tengo" data-v="${x}" aria-pressed="${V.tengo.includes(x)}"><span>${ing(x, n > 1 || !!u)}</span><em>${medir(x, n, u)}</em></button>`; }).join('')}
    <p class="nota" style="margin-top:10px">${t().siempre}</p>
    ${enLista || falta.length ? (enLista ? `<button class="boton quieto" data-a="tab" data-v="lista">${ico('check')}${t().enlista}</button>` : `<button class="boton quieto" data-a="alista">${ico('basket')}${t().alista(falta.length)}</button>`) : ''}
    <h3 id="pasos">${t().pasos}</h3><p class="nota">${t().tocaPaso}${S.gente === 4 ? '' : ` ${t().agua}`}</p>
    <ol>${p.p.map((x, k) => `<li><button data-a="paso" data-v="${k}" aria-pressed="${V.pasos.includes(k)}">${x[N()]}</button></li>`).join('')}</ol>
    ${V.cierre === 'gusto' ? `<div class="gusto"><b>${t().gusto}</b><button class="boton si" data-a="gusto" data-v="1">${t().si}</button><button class="boton" data-a="gusto" data-v="0">${t().no}</button></div>` : `<button class="boton fuerte" data-a="listo">${t().listo}</button>`}
    <p class="credito">${t().foto}: ${credito(c)}</p></div></div>`;
}

const queDia = (d) => (d === clave(ahora()) ? t().diaHoy : d === clave(sumar(ahora(), 1)) ? t().diaManana : t().dias[new Date(d + 'T12:00').getDay()]);

function verSemana() {
  const p = laSemana(), dias = Object.keys(p), n = dias.filter((d) => S.pedidos.some((x) => !x.plato && x.d === d)).length;
  return `<div class="vista"><div class="pagina"><div class="arribaq"><h1>${t().tSemana}</h1><button class="redondo" data-a="ajustes" aria-label="${t().ajustes}">${ico('gear-six')}</button></div>${Object.entries(p).map(([d, id]) =>
    `<div class="dia"><button data-a="abrir" data-v="${id}">${foto(id)}<span><small>${queDia(d)} · ${t().min(PLATOS[id].t)}</small><strong>${nombre(id)}</strong></span></button><button class="cambia" data-a="cambiar" data-v="${d}">${ico('arrows-clockwise')}${t().cambiar}</button></div>`).join('')}</div></div>
    <div class="pie">${n === 7 ? `<button class="boton quieto" data-a="tab" data-v="lista">${ico('check')}${t().listaHecha}</button>` : `<button class="boton fuerte" data-a="listaSemana">${n ? t().listaNueva : t().listaSemana}</button>`}</div>${nav()}`;
}

// Todos los platos: para un día de la semana (se escoge) o solo para ver.
function verTodos() {
  const d = V.elegir, dia = d === 'todos' ? '' : queDia(d), semana = dia ? laSemana() : {}, otrosDias = Object.keys(semana).filter((x) => x !== d);
  const l = dia ? ordenar({ fecha: new Date(d + 'T12:00'), comida: 'a', gustan: S.gustan, quitados: S.quitados }).filter((id) => !Object.values(semana).includes(id)) : Object.keys(PLATOS);
  const grupo = (titulo, ids) => (ids.length ? `<h3>${titulo}</h3><div class="platos">${ids.map((id) => `<button data-a="${dia ? 'poner' : 'abrir'}" data-v="${id}">${foto(id).replace('<img', '<img loading="lazy"')}<strong>${nombre(id)}</strong><small>${t().min(PLATOS[id].t)}</small></button>`).join('')}</div>` : '');
  const ricos = l.filter((x) => S.gustan.includes(x)), otros = l.filter((x) => !S.gustan.includes(x) && !S.quitados.includes(x));
  return `<div class="vista"><div class="pagina"><div class="arribaq"><h1>${dia ? t().elegirPara.replace('{d}', dia[0].toUpperCase() + dia.slice(1)) : t().todos}</h1><button class="redondo" data-a="atras" aria-label="${t().cerrar}">${ico('x')}</button></div>
    ${dia ? `<h3>${t().trueque}</h3>${otrosDias.map((x) => `<div class="dia"><button data-a="trocar" data-v="${x}">${foto(semana[x])}<span><small>${queDia(x)}</small><strong>${nombre(semana[x])}</strong></span></button></div>`).join('')}` : ''}
    ${grupo(t().gustados, ricos)}${dia ? grupo(t().resto, otros) : ['a', 'n', 'd'].map((c) => grupo(t().comida[c], otros.filter((x) => (c === 'a' ? PLATOS[x].c.includes('a') : c === 'n' ? PLATOS[x].c.includes('n') && !PLATOS[x].c.includes('a') : PLATOS[x].c === 'd')))).join('')}</div></div>`;
}

// Un renglón de la lista: [nombre, cuánto comprar]
function renglon(x) {
  if (!x.id) return [x.txt, ''];
  const { q, u } = paraComprar(x);
  return [ing(x.id, q > 1 || !!u), q ? medir(x.id, q, u) : ''];
}

function verLista() {
  const l = laLista();
  const fila = (x) => `<button class="cosa" data-a="compra" data-v="${x.clave}" aria-pressed="${!!x.ok}"><span>${esc(renglon(x)[0])}</span><em>${renglon(x)[1]}</em></button>`;
  const agregar = `<form class="agrega"><input name="x" maxlength="40" placeholder="${t().agregar}" aria-label="${t().agregar}" autocomplete="off" enterkeyhint="done" value="${esc(V.escrito || '')}"><button aria-label="${t().agregar}">${ico('plus')}</button></form>`;
  if (!l.length) return `<div class="vista"><div class="vacio"><h1>${t().vacia}</h1><p>${t().vaciaTxt}</p><button class="boton fuerte" data-a="tab" data-v="semana">${t().irSemana}</button>${agregar}</div></div>${nav()}`;
  const orden = (a, b) => !!a.ok - !!b.ok, otros = l.filter((x) => x.txt), casa = l.filter((x) => x.fuera);
  return `<div class="vista"><div class="pagina lista"><h1>${t().tLista}</h1><div class="gente"><span></span>${genteBotones()}</div>${casa.length ? `<p class="nota tenia">${t().yaTenes}</p><div class="fichas">${casa.map((x) => `<button class="ficha" data-a="faltaba" data-v="${x.id}">${renglon(x).filter(Boolean).join(' ')}</button>`).join('')}</div>` : ''}${['m', 'c', 't'].map((g) => { const k = l.filter((x) => x.id && !x.fuera && ING[x.id][5] === g).sort(orden); return k.length ? `<h3>${t().donde[g]}</h3>${k.map(fila).join('')}` : ''; }).join('')}
    ${otros.length ? `<h3>${t().otros}</h3>${otros.map(fila).join('')}` : ''}${agregar}
    ${l.some((x) => x.ok) ? `<button class="enlace" data-a="limpiar">${t().borrar}</button>` : ''}</div></div>
    <div class="pie"><button class="boton fuerte" data-a="mandar" ${l.every((x) => x.ok || x.fuera) ? 'disabled' : ''}>${ico('whatsapp-logo')}${t().mandar}</button></div>${nav()}`;
}

function verAjustes() {
  return `<div class="vista"><div class="pagina"><div class="arribaq"><h1>${t().ajustes}</h1><button class="redondo" data-a="atras" aria-label="${t().cerrar}">${ico('x')}</button></div>
    <h3>${t().idioma}</h3><div class="idiomas">${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([k, x]) => `<button data-a="idioma" data-v="${k}" aria-pressed="${S.idioma === k}">${x}</button>`).join('')}</div>
    <p>${t().privado}</p>
    ${S.quitados.length ? `<h3>${t().quitados}</h3><p>${juntar(S.quitados.map(nombre))}</p><button class="enlace" data-a="regresar">${t().regresar}</button>` : ''}
    <h3>${t().creditos}</h3><p class="nota">${t().recorte}</p>${Object.entries(CREDITOS).map(([k, c]) => `<p class="credito" style="margin-top:8px">${nombre(k)}: ${credito(c)}</p>`).join('')}
    <p class="credito">Overlock, Gothic A1 (SIL OFL 1.1) · Phosphor Icons (MIT)</p></div></div>`;
}

function pintar({ entra = false, arriba = false } = {}) {
  const escribe = document.activeElement?.name === 'x';
  V.escrito = app.querySelector('.agrega input')?.value || '';
  document.documentElement.lang = S.idioma;
  const y = app.querySelector('.vista')?.scrollTop || 0;
  app.innerHTML = V.tab === 'ajustes' ? verAjustes() : V.plato ? verPlato() : V.elegir ? verTodos() : { hoy: () => hoy(entra), semana: verSemana, lista: verLista }[V.tab]();
  app.querySelector('.vista').scrollTop = arriba ? 0 : y;
  if (escribe) app.querySelector('.agrega input')?.focus();
  if (arriba) nuevo = Date.now();
  try { sessionStorage.setItem(LLAVE, JSON.stringify({ cuando: V.cuando, tab: V.tab, plato: V.plato, elegir: V.elegir, pasos: V.pasos, tengo: V.tengo, cierre: V.cierre })); } catch { /* sin sesión */ }
  despierto();
}

// Con una receta abierta la pantalla no se apaga: las manos están ocupadas.
let luz = null;
async function despierto() {
  if (!navigator.wakeLock) return;
  if (V.plato && !luz) { luz = 1; try { luz = await navigator.wakeLock.request('screen'); luz.addEventListener('release', () => { luz = null; }); } catch { luz = null; } }
  else if (!V.plato && luz?.release) luz.release();
}

let nuevo = 0; // cuándo apareció la pantalla actual, para ignorar el segundo toque de un doble toque
function whatsapp(texto) { window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank', 'noopener'); }
function abrir(id) { const p = pedido(id); Object.assign(V, { plato: id, pasos: [], cierre: '', tengo: PLATOS[id].i.map((x) => x[0]).filter((x) => (p ? p.fuera.includes(x) : tiene([...S.casa, ...comprado()], x))) }); history.pushState({}, ''); pintar({ arriba: true }); }
const alternar = (l, x) => { const k = l.indexOf(x); if (k < 0) l.push(x); else l.splice(k, 1); };

const A = {
  tab(v) { if (V.tab === 'hoy' && !V.plato && !V.elegir && v !== 'hoy') history.pushState({}, ''); Object.assign(V, { tab: v, plato: null, elegir: null }); pintar({ arriba: true }); },
  comida(v) { Object.assign(V, { comida: v, i: 0, otras: 0, mas: false }); pintar({ entra: true }); },
  casa(v) {
    const antes = V.hoy;
    alternar(S.casa, v); S.casaCuando = Date.now(); Object.assign(V, { i: 0, otras: 0, toco: true });
    const l = opciones(), d = clave(dia());
    if (V.comida === 'a' && l[0] && !planeado(d)) S.plan[d] = l[0]; // sin lista hecha, la semana sigue a esta idea
    guardar(); pintar({ entra: l[0] !== antes });
  },
  rapido() { const antes = V.hoy; Object.assign(V, { rapido: !V.rapido, i: 0, otras: 0 }); pintar({ entra: opciones()[0] !== antes }); },
  todos() { V.elegir = 'todos'; history.pushState({}, ''); pintar({ arriba: true }); },
  mas() { V.mas = !V.mas; pintar(); },
  otra() { V.i++; V.otras++; pintar({ entra: true }); },
  ver() { abrir(V.hoy); },
  elegir() { abrir(V.hoy); },
  aPasos() { document.getElementById('pasos').scrollIntoView({ behavior: 'smooth' }); },
  abrir,
  atras() { history.back(); },
  ajustes() { V.antes = V.tab; V.tab = 'ajustes'; history.pushState({}, ''); pintar({ arriba: true }); },
  idioma(v) { S.idioma = v; guardar(); pintar(); },
  regresar() { S.quitados = []; guardar(); pintar(); },
  gente(v) { S.gente = Math.min(12, Math.max(1, S.gente + Number(v))); guardar(); pintar(); },
  tengo(v) { alternar(V.tengo, v); const p = pedido(V.plato); if (p) { p.fuera = [...V.tengo]; guardar(); } pintar(); },
  alista() {
    const d = clave(dia()), semanal = V.tab === 'hoy' && V.comida === 'a' && S.pedidos.find((p) => !p.plato && p.d === d);
    if (semanal) { S.plan[d] = V.plato; semanal.fuera = [...V.tengo]; } // cambia el almuerzo de hoy, no compra para dos
    else S.pedidos.push({ d, plato: V.plato, fuera: [...V.tengo] });
    guardar(); pintar();
  },
  paso(v) { alternar(V.pasos, Number(v)); pintar(); },
  listo() {
    const d = clave(ahora()), id = V.plato, almuerzo = PLATOS[id].c.includes('a') && ahora().getHours() < 17;
    S.hechos = [...S.hechos.slice(-60), { d, id, a: almuerzo }];
    const suyo = pedido(id); // ya no hay que comprarlo; si hoy tocaba otra cosa, eso tampoco
    if (suyo) gastar(suyo);
    S.pedidos = S.pedidos.filter((p) => p !== suyo && !(almuerzo && !p.plato && p.d === d));
    if (almuerzo) S.plan[d] = id;
    V.cierre = 'gusto'; guardar(); pintar();
  },
  gusto(v) {
    const id = V.plato, hoy = clave(ahora());
    if (v === '1') { if (!S.gustan.includes(id)) S.gustan.push(id); } else {
      S.quitados.push(id); S.gustan = S.gustan.filter((x) => x !== id);
      for (const d of Object.keys(S.plan)) if (d > hoy && S.plan[d] === id) delete S.plan[d];
    }
    Object.assign(V, { i: 0, otras: 0 }); guardar(); history.back();
  },
  cambiar(d) { V.elegir = d; history.pushState({}, ''); pintar({ arriba: true }); },
  poner(id) {
    S.plan[V.elegir] = id;
    const p = S.pedidos.find((x) => !x.plato && x.d === V.elegir);
    if (p) p.fuera = [];
    guardar(); history.back();
  },
  trocar(d) { const a = V.elegir; [S.plan[a], S.plan[d]] = [S.plan[d], S.plan[a]]; guardar(); history.back(); },
  listaSemana() {
    for (const y of Object.values(S.despensa)) y.visto = false;
    for (const d of Object.keys(laSemana())) if (!S.pedidos.some((p) => !p.plato && p.d === d)) {
      S.pedidos = S.pedidos.filter((p) => !(p.plato === S.plan[d] && p.d === d));
      S.pedidos.push({ d, fuera: [] });
    }
    guardar(); A.tab('lista');
  },
  compra(v) {
    const x = laLista().find((y) => y.clave === v);
    if (x.txt) S.otros[x.otro].ok = !x.ok;
    else if (x.ok) { const y = S.despensa[x.id]; y.q = Math.max(0, y.q - y.rinde); y.visto = false; }
    else { const y = S.despensa[x.id], c = paraComprar(x); S.despensa[x.id] = { q: (y?.q || 0) + c.rinde, rinde: c.rinde + (y?.visto ? y.rinde : 0), ultimo: x.q + (y?.visto ? y.ultimo : 0), u: x.u, visto: true, cuando: Date.now() }; }
    guardar(); pintar();
  },
  faltaba(v) { for (const p of S.pedidos) p.fuera = p.fuera.filter((x) => x !== v); guardar(); pintar(); },
  limpiar() { S.otros = S.otros.filter((x) => !x.ok); for (const y of Object.values(S.despensa)) y.visto = false; guardar(); pintar(); },
  mandar() {
    const l = laLista().filter((x) => !x.ok && !x.fuera), linea = (x) => `- ${renglon(x).filter(Boolean).join(': ')}`;
    whatsapp([`*${t().paraMandar}*`, ...['m', 'c', 't'].flatMap((g) => { const k = l.filter((x) => x.id && ING[x.id][5] === g); return k.length ? ['', `*${t().donde[g]}*`, ...k.map(linea)] : []; }), ...(l.some((x) => !x.id) ? ['', ...l.filter((x) => !x.id).map(linea)] : [])].join('\n'));
  },
  grupo() { const l = opciones(); whatsapp([`*${t().votoIni}*`, ...[0, 1, 2].map((k) => `${k + 1}. ${nombre(l[(V.i + k) % l.length])}`), t().votoFin].join('\n')); },
};

app.addEventListener('click', (e) => {
  if (Date.now() - deslizo < 400 || Date.now() - nuevo < 350) return;
  const b = e.target.closest('[data-a]');
  if (b && b.tagName !== 'FORM' && !e.target.closest('a')) A[b.dataset.a](b.dataset.v);
});
app.addEventListener('submit', (e) => {
  e.preventDefault();
  const c = e.target.x, x = c.value.trim();
  const ya = S.otros.find((y) => y.txt.toLowerCase() === x.toLowerCase());
  if (ya) ya.ok = false; else if (x) S.otros.push({ txt: x });
  guardar();
  c.value = ''; c.focus(); pintar();
});
window.addEventListener('popstate', () => {
  if (V.tab === 'ajustes') V.tab = V.antes || 'hoy';
  else if (V.plato) V.plato = null;
  else if (V.elegir) V.elegir = null;
  else V.tab = 'hoy';
  pintar({ arriba: true });
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  const m = momento();
  if (m.cuando !== V.cuando) { Object.assign(V, m, { i: 0, otras: 0, toco: false }); pintar(); } else despierto();
});

// Deslizar la foto hacia la izquierda también trae otra idea.
let x0 = null, deslizo = 0;
app.addEventListener('pointerdown', (e) => { x0 = V.tab === 'hoy' && !V.plato && e.target.closest('.foto') ? e.clientX : null; });
app.addEventListener('pointerup', (e) => { if (x0 !== null && x0 - e.clientX > 50) { deslizo = Date.now(); A.otra(); } x0 = null; });

pintar();
