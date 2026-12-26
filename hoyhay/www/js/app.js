import { PLATOS } from './platos.js';
import { CONOCIDAS, CON_FOTO, adivinar, propio } from './conocidas.js';
import { ING, DE_CAJON, SECO } from './ingredientes.js';
import { T } from './textos.js';
import { ico } from './iconos.js';
import { CREDITOS } from './creditos.js';
import { PARECE, clave, sumar, tres, rotar, semana, hace, tiene, cantidad, paraComprar, necesita } from './menu.js';

const LLAVE = 'hoyhay2';
// diario: { fecha: plato } — lo decidido; al pasar el día queda como lo que comieron.
const S = { idioma: null, comidas: [], propias: [], diario: {}, plan: {}, pasadas: {}, idos: [], probadas: [], quitados: [], listo: false, gente: 4, pedidos: [], suyosOk: [], despensa: {}, otros: [], ...leer() };
function leer() { try { return JSON.parse(localStorage.getItem(LLAVE)) || {}; } catch { return {}; } }
function guardar() { try { localStorage.setItem(LLAVE, JSON.stringify(S)); } catch { /* sin espacio: la app sigue funcionando */ } }
S.propias.forEach(propio);
if (!T[S.idioma]) S.idioma = { en: 'en', ko: 'ko' }[(navigator.language || 'es').slice(0, 2)] || 'es';

const app = document.getElementById('app');
const N = () => ['es', 'en', 'ko'].indexOf(S.idioma);
const t = () => T[S.idioma];
const LIC = { 'CC BY 2.0': 'by/2.0', 'CC BY-SA 4.0': 'by-sa/4.0' };
const credito = (c) => `${esc(c.autor)}, <a href="${c.url}" target="_blank" rel="noopener">${c.url.includes('flickr') ? 'Flickr' : 'Wikimedia Commons'}</a>, <a href="https://creativecommons.org/licenses/${LIC[c.lic]}/" target="_blank" rel="noopener">${c.lic}</a>`;
const nombre = (id) => PLATOS[id].n[N()];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ahora = () => new Date();

// Después de las 8 de la noche ya se piensa en mañana.
const momento = () => ({ cuando: clave(ahora()), noche: ahora().getHours() >= 20 });
const V = { tab: 'hoy', ...momento(), g: null, ya: [], plato: null, elegir: null, pasos: [], tengo: [], suya: null, ayer: false };
// Si el teléfono recarga la página a media receta, se vuelve a la misma receta con lo ya marcado.
try { const g = JSON.parse(sessionStorage.getItem(LLAVE)); if (g?.cuando === V.cuando && (!g.plato || PLATOS[g.plato])) Object.assign(V, g); } catch { /* sin sesión previa */ }

const hoyD = () => clave(ahora());
const ayerD = () => clave(sumar(ahora(), -1));
// Hasta las 8 de la noche se decide hoy; después, mañana.
const manana = () => ahora().getHours() >= 20;
const dia = () => sumar(ahora(), manana() ? 1 : 0);
const ing = (x, varios = true) => ING[x][N() * 2 + (N() < 2 && varios ? 1 : 0)];
const suelto = (id) => (x) => { const [, q, u] = PLATOS[id].i.find((y) => y[0] === x); return ing(x, !!u || cantidad(x, q, u, S.gente) > 1); };
const juntar = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + t().y + l.at(-1));
const nuevas = () => CON_FOTO.filter((x) => !S.comidas.includes(x) && !S.quitados.includes(x));
const planeado = (d) => S.pedidos.some((p) => !p.plato && p.d === d);
const inicio = () => sumar(ahora(), manana() ? 1 : 0);
const reglas = () => ({ comidas: S.comidas, nuevas: nuevas(), diario: S.diario, pasadas: S.pasadas, tarde: !manana() && ahora().getHours() >= 16 });
// Lo propuesto se guarda: la semana no cambia sola de un día para otro.
function laSemana() {
  const r = semana({ desde: inicio(), plan: S.plan, ...reglas() });
  S.plan = Object.fromEntries(Object.entries(r).filter(([d]) => !S.diario[d])); guardar();
  return r;
}
const candidatas = () => ({ ...reglas(), ...(V.g ? { nuevas: [...nuevas(), ...CONOCIDAS.filter((x) => !S.comidas.includes(x) && !S.quitados.includes(x))] } : {}) });
// En la tarde no se propone de primero algo de más de una hora, aunque estuviera en la semana.
const deHoy = () => { const id = laSemana()[clave(dia())]; return reglas().tarde && PLATOS[id].t > 60 ? null : id; };
function lasTres() {
  const pedir = () => tres({ fecha: dia(), g: V.g, ya: V.ya, plan: deHoy(), ...candidatas() });
  let l = pedir();
  if (V.ya.length && (V.g ? !l.length : l.length < 3 || !l.some((x) => S.comidas.includes(x)))) { V.ya = []; l = pedir(); }
  return l;
}

// 0.5 → ½, 1.25 → 1¼
function num(x) { const e = Math.floor(x), f = { .25: '¼', .5: '½', .75: '¾' }[x - e] || ''; return e ? e + f : f; }
function medir(id, q, u) {
  if (u === 'lb' && S.idioma === 'ko') return `${Math.round(q * 450 / 10) * 10}g`;
  if (!u) return num(q) + (S.idioma === 'ko' ? '개' : '');
  const m = t().medida[u][q > 1 ? 1 : 0];
  return S.idioma === 'ko' ? num(q) + m : `${num(q)} ${m}`;
}

function foto(id, clase = '') {
  const p = PLATOS[id];
  if (p.foto) return `<img class="${clase}" src="${p.foto}" alt="">`;
  return CREDITOS[id] ? `<img class="${clase}" src="fotos/${id}.jpg" alt="">` : `<div class="sinfoto de-${p.g}"><b>${esc(nombre(id))}</b>${ico('cooking-pot')}</div>`;
}

// La lista no guarda cantidades: es lo que piden los platos que faltan por hacer, menos lo ya comprado
// (S.despensa, en la medida de la receta). Así cambia sola con la semana y con las personas, y lo comprado
// sirve para cualquier plato. Un pedido sin plato es "lo que toque ese día".
const suPlato = (p) => p.plato || S.diario[p.d];
function gastar(p) { // el plato ya se hizo
  for (const x of Object.values(necesita([{ id: suPlato(p), fuera: p.fuera }], S.gente))) if (S.despensa[x.id]) S.despensa[x.id].q = Math.max(0, S.despensa[x.id].q - x.q);
}
function laLista() {
  const hoy = hoyD(), viejo = clave(sumar(ahora(), -3));
  for (const p of S.pedidos) if (!p.plato && p.d < hoy && PLATOS[suPlato(p)]) { // ese día ya se comió
    const quedo = Object.values(necesita([{ id: suPlato(p), fuera: p.fuera }], S.gente)).some((x) => !DE_CAJON.includes(x.id) && x.q - (S.despensa[x.id]?.q || 0) > .01);
    if (quedo && Object.keys(S.despensa).length && p.d === ayerD()) S.idos = [{ id: suPlato(p), d: p.d }]; // no lo compraron: se pregunta si lo dejaron para después
    gastar(p);
  }
  const vence = (p) => !PLATOS[suPlato(p)] || p.d < (p.plato ? viejo : hoy);
  // Lo comprado se queda aunque no hayan cocinado ese día. Al otro día ya no sale tachado, sino en "Ya tenés".
  for (const [x, y] of Object.entries(S.despensa)) {
    if (Date.now() - y.cuando > 14 * 864e5 || y.q < .02 && !y.visto) delete S.despensa[x];
    else if (y.visto && clave(new Date(y.cuando)) < hoy) y.visto = false;
  }
  S.pedidos = S.pedidos.filter((p) => !vence(p));
  const n = necesita(S.pedidos.map((p) => ({ id: suPlato(p), fuera: p.fuera })), S.gente), l = [];
  for (const x of Object.values(n)) {
    const hay = S.despensa[x.id]?.q || 0;
    if (x.q - hay > .01) l.push({ clave: x.id, id: x.id, u: x.u, q: x.q - hay });
    if (hay > .01 && !S.despensa[x.id].visto) l.push({ clave: `${x.id}/hay`, id: x.id, u: x.u, q: Math.min(hay, x.q), fuera: true, hay: true });
    if (x.casa) l.push({ clave: `${x.id}/casa`, id: x.id, u: x.u, q: x.casa, fuera: true });
  }
  for (const [id, y] of Object.entries(S.despensa)) if (y.visto) l.push({ clave: `${id}/ok`, id, u: y.u, q: y.ultimo, ok: true });
  const suyos = S.pedidos.flatMap((p) => (PLATOS[suPlato(p)].compra || []).map((txt) => `${p.d}/${txt}`));
  S.suyosOk = S.suyosOk.filter((x) => suyos.includes(x));
  l.push(...suyos.map((x) => ({ clave: `suyo/${x}`, suyo: x, txt: x.slice(11), de: nombre(S.pedidos.filter((p) => p.d === x.slice(0, 10)).map(suPlato).find((y) => PLATOS[y].compra?.includes(x.slice(11)))), ok: S.suyosOk.includes(x) })));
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

// Por qué le toca a este plato. Solo lo que sabemos de verdad.
function motivo(id) {
  const p = PLATOS[id], f = dia(), h = hace(id, clave(f), S.diario), finde = [0, 6].includes(f.getDay());
  if (!S.comidas.includes(id)) return t().nueva;
  if (h) return t().haceDias(h);
  if (p.dias?.includes(f.getDay())) return t().costumbre(t().dias[f.getDay()]);
  if (p.t && p.t <= 30) return t().rapida;
  return p.t > 60 && finde ? t().conTiempo : t().distinta;
}
const minutos = (id) => (PLATOS[id].t > 10 ? t().min(PLATOS[id].t) : '');
const tarjeta = (id, a, nota) => `<button class="opcion" data-a="${a}" data-v="${id}">${foto(id)}<span><strong>${esc(nombre(id))}</strong><small>${nota}</small></span></button>`;

// Lo de ayer se anota solo; aquí se corrige, y lo que probaron se queda o se va.
function deAyer() {
  const d = ayerD(), id = S.diario[d];
  if (id && !S.comidas.includes(id) && !S.quitados.includes(id) && !S.probadas.includes(d)) return `<div class="ayer pregunta"><p>${t().seQueda(esc(nombre(id)))}</p><button class="ficha" data-a="queda" data-v="1">${t().si}</button><button class="ficha" data-a="queda" data-v="0">${t().no}</button></div>`;
  return `<div class="ayer"><span>${t().ayer}: <b>${id ? esc(nombre(id)) : t().sinAnotar}</b></span><button data-a="cambiar" data-v="${d}">${id ? t().noFue : t().anotar}</button></div>`;
}

function hoy() {
  const f = dia(), d = clave(f), id = S.diario[d], m = manana();
  if (!PLATOS[id]) {
    const l = lasTres(), antes = PLATOS[S.diario[clave(sumar(f, -1))]]?.g, fam = (x) => PARECE[x] || x;
    const hubo = !V.g && !V.ya.length && !l.some((x) => fam(PLATOS[x].g) === fam(antes)) && (m ? t().hoyHubo : t().ayerHubo)[antes];
    const g = Object.keys(t().de);
    V.tres = l;
    return `<div class="vista"><div class="arribaq cabeza"><div><h1>${m ? t().pregM : t().preg}</h1><p>${hubo ? t().asiQue(hubo) : t().tocaUna}</p></div><button class="redondo" data-a="nuestras" aria-label="${t().suyas}">${ico('squares-four')}</button></div>
      <div class="opciones">${l.map((x) => tarjeta(x, 'decidir', [motivo(x), minutos(x)].filter(Boolean).join(' · '))).join('')}</div>
      <div class="tira"><b>${t().tengo}</b>${g.map((x) => `<button class="ficha" data-a="de" data-v="${x}" aria-pressed="${V.g === x}">${t().de[x]}</button>`).join('')}</div>
      <div class="botones"><button class="boton suave" data-a="otras" ${l.length < 3 ? 'disabled' : ''}>${ico('arrows-clockwise')}${t().otras}</button><button class="boton suave" data-a="grupo">${ico('whatsapp-logo')}${t().grupo}</button></div>
      ${m ? '' : deAyer()}</div>${nav()}`;
  }
  const p = PLATOS[id], faltan = laLista().filter((x) => !x.ok && !x.fuera && (x.id ? p.i.some((y) => y[0] === x.id) : x.suyo?.startsWith(d)));
  const cosas = faltan.filter((x) => !DE_CAJON.includes(x.id)).map((x) => (x.id ? suelto(id)(x.id) : esc(x.txt)));
  const compra = p.propio && !p.compra.length && !p.i.length ? `<button class="enlace verde" data-a="abrir" data-v="${id}">${t().anotaQue}</button>`
    : cosas.length ? `<p class="lleva">${t().falta(juntar(cosas.length > 6 ? [...cosas.slice(0, 5), '…'] : cosas))}</p>` : p.i.length || p.compra?.length ? `<p class="lleva">${t().todoListo}</p>` : '';
  return `<div class="vista"><div class="foto" data-a="abrir" data-v="${id}">${foto(id)}<div class="sobre"><span></span><button class="redondo" data-a="nuestras" aria-label="${t().suyas}">${ico('squares-four')}</button></div></div>
    <div class="dice"><div class="hoyhay"><b>${m ? t().manana : t().hoy}</b><span>${minutos(id)}</span><button class="ficha rapido" data-a="cambiarla">${t().cambiarla}</button></div><h1${p.foto || CREDITOS[id] ? '' : ' class="oculto"'}>${esc(nombre(id))}</h1>
    ${compra}</div>
    <div class="botones"><button class="boton suave" data-a="abrir" data-v="${id}">${p.p.length ? t().receta : t().lleva}</button><button class="boton fuerte" data-a="avisar">${ico('whatsapp-logo')}${t().avisar}</button></div>
    ${m ? '' : otroDia(clave(sumar(f, 1))) + deAyer()}</div>${nav()}`;
}
// El renglón de abajo: lo que sigue mañana.
function otroDia(d) {
  const id = S.diario[d] || laSemana()[d], carne = d > hoyD() && ['pollo', 'res', 'molida', 'cerdo', 'pescado'].includes(PLATOS[id].g);
  return `<div class="ayer sigue"><button class="opcion" data-a="abrir" data-v="${id}">${foto(id)}<span><small>${d > hoyD() ? t().luego : t().diaHoy}</small><strong>${esc(nombre(id))}</strong></span></button><button data-a="cambiar" data-v="${d}">${t().cambiar}</button></div>${carne && ahora().getHours() >= 16 ? `<p class="nota pista">${t().descongela}</p>` : ''}`;
}

// Escoger las comidas de la casa. Es la primera pantalla y también "Las comidas de su casa".
function verComidas() {
  const n = 4 - S.comidas.length, ficha = (id) => `<button class="ficha" data-a="nuestra" data-v="${id}" aria-pressed="${S.comidas.includes(id)}">${esc(nombre(id))}</button>`;
  return `<div class="vista"><div class="pagina escoger"><div class="arribaq"><h1>${S.listo ? t().suyas : t().tInicio}</h1>${S.listo ? `<button class="redondo" data-a="atras" aria-label="${t().cerrar}">${ico('x')}</button>` : ''}</div><p class="nota">${t().pInicio}</p>
    <div class="platos tresc">${CON_FOTO.map((id) => `<button data-a="nuestra" data-v="${id}" aria-pressed="${S.comidas.includes(id)}">${foto(id)}<strong>${nombre(id).replace(/ \(.*\)/, '')}</strong></button>`).join('')}</div>
    <h3>${t().tambien}</h3><div class="fichas">${[...CONOCIDAS, ...S.propias.map((x) => x.id)].map(ficha).join('')}</div>
    <form class="agrega" data-f="suya"><input name="x" maxlength="40" placeholder="${t().suya}" aria-label="${t().suya}" autocomplete="off" enterkeyhint="done"><button aria-label="${t().suya}">${ico('plus')}</button></form></div></div>
    <div class="pie"><button class="boton fuerte" data-a="sigue" ${n > 0 ? 'disabled' : ''}>${n > 0 ? t().faltan(n) : S.listo ? t().guardar : t().sigue}</button></div>`;
}
function verAyer() {
  return `<div class="vista"><div class="pagina escoger"><h1>${t().tCuantos}</h1><div class="gente cuantos">${genteBotones()}</div><h1>${t().tAyer}</h1><p class="nota">${t().pAyer}</p><div class="platos tresc">${S.comidas.map((id) => `<button data-a="fueAyer" data-v="${id}">${foto(id)}<strong>${CREDITOS[id] ? nombre(id).replace(/ \(.*\)/, '') : ''}</strong></button>`).join('')}</div></div></div>
    <div class="pie"><button class="boton suave ancho" data-a="fueAyer" data-v="">${t().otraCosa}</button></div>`;
}

const genteBotones = () => `<button data-a="gente" data-v="-1" aria-label="−1">${ico('minus')}</button><b>${t().personas(S.gente)}</b><button data-a="gente" data-v="1" aria-label="+1">${ico('plus')}</button>`;
function verPlato() {
  const id = V.plato, p = PLATOS[id];
  const falta = [...p.i.filter((x) => !V.tengo.includes(x[0])), ...(p.compra || [])];
  const enLista = !!pedido(id) && (p.i.length || p.compra?.length), c = CREDITOS[id], d = clave(dia());
  return `<div class="vista plato"><div class="foto">${foto(id)}<div class="sobre"><button class="redondo" data-a="atras" aria-label="${t().atras}">${ico('arrow-left')}</button></div></div>
    <div class="cuerpo"><h1>${esc(nombre(id))}</h1>
    ${S.diario[d] === id ? '' : `<button class="boton fuerte" data-a="hacerla">${t().haceHoy}</button>`}
    ${p.propio ? datosSuyos(p) : `<div class="gente"><span>${minutos(id)}</span>${genteBotones()}</div>
    ${p.p.length ? `<button class="enlace" data-a="aPasos">${t().aPasos}</button>` : ''}
    ${p.i.length ? `<h3>${t().ingredientes}</h3><p class="nota">${t().marca}</p>` : ''}`}
    ${p.i.map(([x, q, u]) => { const n = cantidad(x, q, u, S.gente); return `<button class="cosa" data-a="tengo" data-v="${x}" aria-pressed="${V.tengo.includes(x)}"><span>${ing(x, n > 1 || !!u)}</span><em>${medir(x, n, u)}</em></button>`; }).join('')}
    ${p.p.length ? `<p class="nota" style="margin-top:10px">${t().siempre}</p>` : ''}
    ${enLista ? `<button class="boton quieto" data-a="tab" data-v="lista">${ico('check')}${t().enlista}</button>` : falta.length ? `<button class="boton quieto" data-a="alista">${ico('basket')}${t().alista(falta.length)}</button>` : ''}
    ${p.p.length ? `<h3 id="pasos">${t().pasos}</h3><p class="nota">${t().tocaPaso}${S.gente === 4 ? '' : ` ${t().agua}`}</p>
    <ol>${p.p.map((x, k) => `<li><button data-a="paso" data-v="${k}" aria-pressed="${V.pasos.includes(k)}">${x[N()]}</button></li>`).join('')}</ol>` : p.i.length ? `<p class="nota" style="margin-top:18px">${t().sinReceta}</p>` : ''}
    ${c ? `<p class="credito">${t().foto}: ${credito(c)}</p>` : ''}${p.propio ? `<button class="enlace" data-a="borrarSuya">${t().borrarSuya}</button>` : ''}</div></div>`;
}
const datosSuyos = (p) => `<h3>${t().deQue}</h3><div class="fichas">${Object.keys(t().de).filter((x) => x !== 'sin').map((x) => `<button class="ficha" data-a="deQue" data-v="${x}" aria-pressed="${p.g === x}">${t().de[x]}</button>`).join('')}</div>
    <h3>${t().queCompra}</h3><form class="agrega" data-f="compra"><input name="x" maxlength="160" value="${esc((suya()?.compra || []).join(', '))}" placeholder="${t().ejCompra}" aria-label="${t().queCompra}" autocomplete="off" enterkeyhint="done"><button aria-label="${t().guardar}">${ico('check')}</button></form>
    <label class="enlace">${t().suFoto}<input type="file" accept="image/*" hidden></label>`;

const queDia = (d) => (d === clave(ahora()) ? t().diaHoy : d === clave(sumar(ahora(), 1)) ? t().diaManana : t().dias[new Date(d + 'T12:00').getDay()]);

function verSemana() {
  const p = laSemana(), dias = Object.keys(p), n = dias.filter(planeado).length;
  const antes = Object.keys(S.diario).filter((d) => d < dias[0] && PLATOS[S.diario[d]]).sort().reverse().slice(0, 28);
  const cuando = (d) => (d === ayerD() ? t().ayer : d === hoyD() ? t().diaHoy : `${t().dias[new Date(d + 'T12:00').getDay()].slice(0, S.idioma === 'ko' ? 1 : 3)} ${Number(d.slice(8))}`);
  return `<div class="vista"><div class="pagina"><div class="arribaq"><h1>${t().tSemana}</h1><button class="redondo" data-a="ajustes" aria-label="${t().ajustes}">${ico('gear-six')}</button></div><p class="nota">${t().pSemana}</p>${Object.entries(p).map(([d, id]) =>
    `<div class="dia"><button data-a="abrir" data-v="${id}">${foto(id)}<span><small>${[queDia(d), S.comidas.includes(id) || S.diario[d] === id ? minutos(id) : t().nueva].filter(Boolean).join(' · ')}</small><strong>${esc(nombre(id))}</strong></span></button><button class="cambia" data-a="cambiar" data-v="${d}">${ico('arrows-clockwise')}${t().cambiar}</button></div>`).join('')}
    ${antes.length ? `<h3>${t().yaComieron}</h3><div class="platos cuatro">${antes.map((d) => `<button data-a="cambiar" data-v="${d}">${foto(S.diario[d])}<small>${cuando(d)}</small></button>`).join('')}</div>` : ''}</div></div>
    <div class="pie">${n === 7 ? `<button class="boton quieto" data-a="tab" data-v="lista">${ico('check')}${t().listaHecha}</button>` : `<button class="boton fuerte" data-a="listaSemana">${n ? t().listaNueva : t().listaSemana}</button>`}</div>${nav()}`;
}

// Escoger el plato de un día, también de uno que ya pasó.
function verTodos() {
  const d = V.elegir, paso = d < hoyD(), sem = paso ? {} : laSemana(), otrosDias = Object.keys(sem).filter((x) => x !== d);
  const fecha = new Date(d + 'T12:00'), l = rotar({ fecha, comidas: S.comidas, diario: S.diario }).filter((x) => x !== S.diario[d]);
  const grupo = (titulo, ids) => (ids.length ? `<h3>${titulo}</h3><div class="platos">${ids.map((id) => `<button data-a="poner" data-v="${id}">${foto(id).replace('<img', '<img loading="lazy"')}<strong>${CREDITOS[id] || PLATOS[id].foto ? esc(nombre(id)) : ''}</strong><small>${minutos(id)}</small></button>`).join('')}</div>` : '');
  return `<div class="vista"><div class="pagina"><div class="arribaq"><h1>${d === ayerD() ? t().tAyer : t().elegirPara.replace('{d}', S.idioma === 'es' && d !== hoyD() && queDia(d) !== t().diaManana ? `el ${queDia(d)}` : S.idioma === 'es' ? queDia(d).toLowerCase() : queDia(d))}</h1><button class="redondo" data-a="atras" aria-label="${t().cerrar}">${ico('x')}</button></div>
    ${grupo(t().suyas, l)}
    ${otrosDias.length ? `<h3>${t().trueque}</h3>${otrosDias.map((x) => `<div class="dia"><button data-a="trocar" data-v="${x}">${foto(sem[x])}<span><small>${queDia(x)}</small><strong>${esc(nombre(sem[x]))}</strong></span></button></div>`).join('')}` : ''}
    ${grupo(t().todos, nuevas())}<h3>${t().tambien}</h3><div class="fichas">${CONOCIDAS.filter((x) => !S.comidas.includes(x)).map((x) => `<button class="ficha" data-a="poner" data-v="${x}">${nombre(x)}</button>`).join('')}</div>
    <form class="agrega" data-f="suya"><input name="x" maxlength="40" placeholder="${t().otraCosa}" aria-label="${t().otraCosa}" autocomplete="off" enterkeyhint="done"><button aria-label="${t().guardar}">${ico('plus')}</button></form></div></div>`;
}

// Un renglón de la lista: [nombre, cuánto comprar]
function renglon(x) {
  if (!x.id) return [x.txt, x.de ? esc(x.de) : ''];
  const { q, u } = paraComprar(x);
  return [ing(x.id, q > 1 || !!u), q ? medir(x.id, q, u) : ''];
}

function verLista() {
  const l = laLista();
  const fila = (x) => `<button class="cosa" data-a="compra" data-v="${x.clave}" aria-pressed="${!!x.ok}"><span>${esc(renglon(x)[0])}</span><em>${renglon(x)[1]}</em></button>`;
  const agregar = `<form class="agrega" data-f="otro"><input name="x" maxlength="40" placeholder="${t().agregar}" aria-label="${t().agregar}" autocomplete="off" enterkeyhint="done" value="${esc(V.escrito || '')}"><button aria-label="${t().agregar}">${ico('plus')}</button></form>`;
  const sinCompra = [...new Set(S.pedidos.map(suPlato))].filter((x) => PLATOS[x].propio && !PLATOS[x].compra.length && !PLATOS[x].i.length);
  const avisos = sinCompra.map((x) => `<button class="aviso" data-a="abrir" data-v="${x}">${t().faltaDe(esc(nombre(x)))}</button>`).join('') + S.idos.filter((x) => PLATOS[x.id] && x.d === ayerD()).map((x) => `<div class="aviso"><p>${t().seFue(esc(nombre(x.id)))}</p><button data-a="regresa" data-v="${x.id}">${t().regresa}</button><button data-a="regresa" data-v="">${t().no}</button></div>`).join('');
  if (!l.length && !avisos) return `<div class="vista"><div class="vacio"><h1>${t().vacia}</h1><p>${t().vaciaTxt}</p><button class="boton fuerte" data-a="tab" data-v="semana">${t().irSemana}</button>${agregar}</div></div>${nav()}`;
  const orden = (a, b) => !!a.ok - !!b.ok, otros = l.filter((x) => x.txt), casa = l.filter((x) => x.fuera && !x.hay), hay = l.filter((x) => x.hay);
  return `<div class="vista"><div class="pagina lista"><h1>${t().tLista}</h1><div class="gente"><span></span>${genteBotones()}</div>${avisos}${casa.length ? `<p class="nota tenia">${t().yaTenes}</p><div class="fichas">${casa.map((x) => `<button class="ficha" data-a="faltaba" data-v="${x.id}">${renglon(x).filter(Boolean).join(' ')}</button>`).join('')}</div>` : ''}${hay.length ? `<details class="hay" ${V.hay ? 'open' : ''}><summary>${t().quedo(hay.length)}</summary><p class="nota">${t().quedoTxt}</p><div class="fichas">${hay.map((x) => `<button class="ficha" data-a="seAcabo" data-v="${x.id}">${renglon(x).filter(Boolean).join(' ')}</button>`).join('')}</div></details>` : ''}${['m', 'c', 't'].map((g) => { const k = l.filter((x) => x.id && !x.fuera && ING[x.id][5] === g).sort(orden); return k.length ? `<h3>${t().donde[g]}</h3>${g === 'c' && S.pedidos.length > 2 ? `<p class="nota">${t().congelar}</p>` : ''}${k.map(fila).join('')}` : ''; }).join('')}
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

function pintar({ arriba = false } = {}) {
  const escribe = document.activeElement?.name === 'x';
  V.escrito = app.querySelector('[data-f=otro] input')?.value || '';
  document.documentElement.lang = S.idioma;
  const y = app.querySelector('.vista')?.scrollTop || 0;
  app.innerHTML = !S.listo ? (V.ayer ? verAyer() : verComidas()) : V.tab === 'ajustes' ? verAjustes() : V.plato ? verPlato() : V.elegir ? verTodos() : V.nuestras ? verComidas() : { hoy, semana: verSemana, lista: verLista }[V.tab]();
  app.querySelector('.vista').scrollTop = arriba ? 0 : y;
  if (escribe) app.querySelector('.agrega input')?.focus();
  if (arriba) nuevo = Date.now();
  try { sessionStorage.setItem(LLAVE, JSON.stringify({ cuando: V.cuando, tab: V.tab, plato: V.plato, elegir: V.elegir, pasos: V.pasos, tengo: V.tengo, nuestras: V.nuestras })); } catch { /* sin sesión */ }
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
function abrir(id) { const p = pedido(id); Object.assign(V, { plato: id, pasos: [], tengo: PLATOS[id].i.map((x) => x[0]).filter((x) => (p ? p.fuera.includes(x) : tiene(comprado(), x))) }); history.pushState({}, ''); pintar({ arriba: true }); }
const alternar = (l, x) => { const k = l.indexOf(x); if (k < 0) l.push(x); else l.splice(k, 1); };

const suya = () => S.propias.find((x) => x.id === V.plato);
const pasar = (l) => { for (const x of l) S.pasadas[x] = (S.pasadas[x] || 0) + 1; };
// Decidir un día: si ese plato estaba propuesto para otro, los dos días se cambian; y lo que falta va a la lista.
function decidir(d, id) {
  const iba = S.plan[d] || S.diario[d];
  for (const p of [S.plan, S.diario]) for (const x of Object.keys(p)) if (x !== d && x >= hoyD() && d >= hoyD() && p[x] === id) {
    if (iba && iba !== id) p[x] = iba; else { delete p[x]; S.pedidos = S.pedidos.filter((y) => y.d !== x); }
  }
  S.diario[d] = id; delete S.plan[d]; delete S.pasadas[id];
  S.pedidos = S.pedidos.filter((x) => x.d !== d);
  if (d >= hoyD()) S.pedidos.push({ d, fuera: [] });
}

const A = {
  tab(v) { if (V.tab === 'hoy' && !V.plato && !V.elegir && v !== 'hoy') history.pushState({}, ''); Object.assign(V, { tab: v, plato: null, elegir: null, nuestras: false }); pintar({ arriba: true }); },
  nuestra(v) { alternar(S.comidas, v); S.plan = {}; S.quitados = S.quitados.filter((x) => x !== v); guardar(); pintar(); },
  nuestras() { V.nuestras = true; history.pushState({}, ''); pintar({ arriba: true }); },
  sigue() { if (S.listo) history.back(); else { V.ayer = true; history.pushState({}, ''); pintar({ arriba: true }); } },
  fueAyer(v) { if (v) S.diario[ayerD()] = v; S.listo = true; V.ayer = false; guardar(); pintar({ arriba: true }); },
  de(v) { V.g = V.g === v ? null : v; V.ya = []; pintar(); },
  otras() { pasar(V.tres); V.ya = [...V.ya, ...V.tres]; guardar(); pintar(); },
  decidir(v) { pasar(V.tres.filter((x) => x !== v)); decidir(clave(dia()), v); Object.assign(V, { g: null, ya: [] }); guardar(); pintar({ arriba: true }); },
  cambiarla() { A.cambiar(clave(dia())); },
  queda(v) { const d = ayerD(), id = S.diario[d]; if (v === '1') S.comidas.push(id); else S.quitados.push(id); S.probadas = [d]; guardar(); pintar(); },
  avisar() { const m = manana(); whatsapp(t().aviso(nombre(S.diario[clave(dia())]), m)); },
  regresa(v) { if (v) { delete S.diario[S.idos[0].d]; S.pedidos.push({ d: hoyD(), plato: v, fuera: [] }); } S.idos = []; guardar(); pintar(); },
  hacerla() { decidir(clave(dia()), V.plato); V.tab = 'hoy'; guardar(); V.plato = V.elegir = null; pintar({ arriba: true }); },
  deQue(v) { const o = suya(); o.g = v; propio(o); guardar(); pintar(); },
  borrarSuya() { const id = V.plato; S.propias = S.propias.filter((x) => x.id !== id); S.comidas = S.comidas.filter((x) => x !== id); for (const d of Object.keys(S.diario)) if (S.diario[d] === id) delete S.diario[d]; delete PLATOS[id]; guardar(); history.back(); },
  aPasos() { document.getElementById('pasos').scrollIntoView({ behavior: 'smooth' }); },
  abrir,
  atras() { history.back(); },
  ajustes() { V.antes = V.tab; V.tab = 'ajustes'; history.pushState({}, ''); pintar({ arriba: true }); },
  idioma(v) { S.idioma = v; guardar(); pintar(); },
  regresar() { S.quitados = []; guardar(); pintar(); },
  gente(v) { S.gente = Math.min(12, Math.max(1, S.gente + Number(v))); guardar(); pintar(); },
  tengo(v) { alternar(V.tengo, v); const p = pedido(V.plato); if (p) { p.fuera = [...V.tengo]; guardar(); } pintar(); },
  alista() {
    const d = clave(dia());
    S.pedidos.push(S.diario[d] === V.plato ? { d, fuera: [...V.tengo] } : { d, plato: V.plato, fuera: [...V.tengo] });
    guardar(); pintar();
  },
  paso(v) { alternar(V.pasos, Number(v)); pintar(); },
  cambiar(d) { V.elegir = d; history.pushState({}, ''); pintar({ arriba: true }); },
  poner(id) { decidir(V.elegir, id); guardar(); history.back(); },
  trocar(d) { const a = V.elegir, p = laSemana(); for (const [x, y] of [[a, p[d]], [d, p[a]]]) { if (planeado(x) || S.diario[x]) S.diario[x] = y; else S.plan[x] = y; } guardar(); history.back(); },
  listaSemana() {
    // Para otra semana no se cuenta con lo fresco de hace días.
    for (const [x, y] of Object.entries(S.despensa)) { y.visto = false; if (!SECO.includes(x) && Date.now() - y.cuando > 4 * 864e5) delete S.despensa[x]; }
    for (const [d, id] of Object.entries(laSemana())) if (!planeado(d)) {
      S.diario[d] = id;
      S.pedidos = S.pedidos.filter((p) => !(p.plato === id && p.d === d));
      S.pedidos.push({ d, fuera: [] });
    }
    guardar(); A.tab('lista');
  },
  compra(v) {
    const x = laLista().find((y) => y.clave === v);
    if (x.suyo) alternar(S.suyosOk, x.suyo);
    else if (x.txt) S.otros[x.otro].ok = !x.ok;
    else if (x.ok) { const y = S.despensa[x.id]; y.q = Math.max(0, y.q - y.rinde); y.visto = false; }
    else { const y = S.despensa[x.id], c = paraComprar(x); S.despensa[x.id] = { q: (y?.q || 0) + c.rinde, rinde: c.rinde + (y?.visto ? y.rinde : 0), ultimo: x.q + (y?.visto ? y.ultimo : 0), u: x.u, visto: true, cuando: Date.now() }; }
    guardar(); pintar();
  },
  seAcabo(v) { delete S.despensa[v]; V.hay = true; guardar(); pintar(); },
  faltaba(v) { for (const p of S.pedidos) p.fuera = p.fuera.filter((x) => x !== v); guardar(); pintar(); },
  limpiar() { S.otros = S.otros.filter((x) => !x.ok); for (const y of Object.values(S.despensa)) y.visto = false; guardar(); pintar(); },
  mandar() {
    const l = laLista().filter((x) => !x.ok && !x.fuera), linea = (x) => `- ${renglon(x).filter(Boolean).join(': ')}`;
    whatsapp([`*${t().paraMandar}*`, ...['m', 'c', 't'].flatMap((g) => { const k = l.filter((x) => x.id && ING[x.id][5] === g); return k.length ? ['', `*${t().donde[g]}*`, ...k.map(linea)] : []; }), ...(l.some((x) => !x.id) ? ['', ...l.filter((x) => !x.id).map(linea)] : [])].join('\n'));
  },
  grupo() { whatsapp([`*${t().votoIni(manana())}*`, ...V.tres.map((x, k) => `${k + 1}. ${nombre(x)}`), t().votoFin].join('\n')); },
};

app.addEventListener('click', (e) => {
  if (Date.now() - nuevo < 350) return;
  const b = e.target.closest('[data-a]');
  if (b && b.tagName !== 'FORM' && !e.target.closest('a')) A[b.dataset.a](b.dataset.v);
});
app.addEventListener('submit', (e) => {
  e.preventDefault();
  const c = e.target.x, x = c.value.trim(), que = e.target.dataset.f;
  if (que === 'compra') { const o = suya(); o.compra = x.split(/[,\n]/).map((y) => y.trim()).filter(Boolean); o.gente = S.gente; propio(o); c.blur(); guardar(); pintar(); return; }
  if (que === 'suya') {
    if (x) {
      const igual = (y) => y.normalize('NFD').replace(/[\u0300-\u036f]|\s*\(.*\)/g, '').trim().toLowerCase();
      let id = Object.keys(PLATOS).find((y) => PLATOS[y].n.some((z) => igual(z) === igual(x)));
      if (!id) { const o = { id: `s${Date.now()}`, n: x, g: adivinar(x), compra: [] }; id = o.id; S.propias.push(o); propio(o); }
      if (V.elegir) { A.poner(id); return; }
      if (!S.comidas.includes(id)) S.comidas.push(id);
      S.plan = {}; guardar();
    }
    pintar(); const i = app.querySelector('.agrega input'); i.value = ''; i.focus({ preventScroll: true }); return;
  }
  const ya = S.otros.find((y) => y.txt.toLowerCase() === x.toLowerCase());
  if (ya) ya.ok = false; else if (x) S.otros.push({ txt: x });
  guardar();
  c.value = ''; c.focus(); pintar();
});
window.addEventListener('popstate', () => {
  if (V.tab === 'ajustes') V.tab = V.antes || 'hoy';
  else if (V.plato) V.plato = null;
  else if (V.elegir) V.elegir = null;
  else if (V.nuestras) V.nuestras = false;
  else if (V.ayer) V.ayer = false;
  else V.tab = 'hoy';
  pintar({ arriba: true });
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  const m = momento();
  if (m.cuando !== V.cuando || m.noche !== V.noche) { Object.assign(V, m, { ya: [], g: null }); pintar(); } else despierto();
});

// La foto de una comida suya se guarda chica, solo en este teléfono.
app.addEventListener('change', async (e) => {
  if (e.target.type !== 'file' || !e.target.files[0]) return;
  const o = suya(), img = await createImageBitmap(e.target.files[0], { imageOrientation: 'from-image' }).catch(() => null);
  if (!img || !o) return;
  const k = Math.min(1, 640 / Math.max(img.width, img.height)), c = Object.assign(document.createElement('canvas'), { width: img.width * k, height: img.height * k });
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  o.foto = c.toDataURL('image/jpeg', .72); propio(o); guardar(); pintar();
});

pintar();
