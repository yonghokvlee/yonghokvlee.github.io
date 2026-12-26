import { PLATOS } from './platos.js';
import { ING, CASA, DE_CAJON } from './ingredientes.js';
import { T } from './textos.js';
import { ico } from './iconos.js';
import { CREDITOS } from './creditos.js';
import { clave, sumar, ordenar, semana, faltan, usados, tiene, cantidad, paraComprar } from './menu.js';

const LLAVE = 'hoyhay1';
const S = { idioma: null, casa: [], gente: 4, plan: {}, hechos: [], quitados: [], gustan: [], lista: [], ...leer() };
function leer() { try { return JSON.parse(localStorage.getItem(LLAVE)) || {}; } catch { return {}; } }
function guardar() { try { localStorage.setItem(LLAVE, JSON.stringify(S)); } catch { /* sin espacio: la app sigue funcionando */ } }
if (!T[S.idioma]) S.idioma = { en: 'en', ko: 'ko' }[(navigator.language || 'es').slice(0, 2)] || 'es';

const app = document.getElementById('app');
const N = () => ['es', 'en', 'ko'].indexOf(S.idioma);
const t = () => T[S.idioma];
const nombre = (id) => PLATOS[id].n[N()];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ahora = () => new Date();
const hora = ahora().getHours();

// Después de las 8 de la noche ya se piensa en mañana.
const V = { tab: 'hoy', comida: hora < 8 ? 'd' : hora < 14 || hora >= 20 ? 'a' : 'n', manana: hora >= 20, i: 0, otras: 0, mas: false, plato: null, pasos: [], tengo: [], cierre: '' };

const dia = () => sumar(ahora(), V.manana ? 1 : 0);
const ing = (x, varios = true) => ING[x][N() * 2 + (N() < 2 && varios ? 1 : 0)];
const suelto = (id) => (x) => { const [, q, u] = PLATOS[id].i.find((y) => y[0] === x); return ing(x, !!u || cantidad(q, u, S.gente) > 1); };
const juntar = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + t().y + l.at(-1));
const recientes = () => S.hechos.filter((h) => h.d >= clave(sumar(ahora(), -7))).map((h) => h.id);

function opciones() {
  const f = dia(), d = clave(f);
  const r = ordenar({ fecha: f, comida: V.comida, casa: S.casa, quitados: S.quitados, gustan: S.gustan, recientes: recientes(), ayer: S.plan[clave(sumar(f, -1))] });
  if (S.casa.length && !usados(r[0], S.casa).length) return [];
  if (V.comida === 'a' && !S.casa.length) { const p = laSemana()[d]; return [p, ...r.filter((x) => x !== p)]; }
  return r;
}
function laSemana() {
  const r = semana({ desde: ahora(), plan: S.plan, quitados: S.quitados, gustan: S.gustan, recientes: recientes() });
  S.plan = r; guardar(); return r;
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
const cuantasFaltan = () => S.lista.filter((x) => !x.ok).length;
function nav() {
  const n = cuantasFaltan();
  return `<nav>${[['hoy', 'cooking-pot', t().hoyTab], ['semana', 'calendar-blank', t().semana], ['lista', 'basket', t().lista]].map(([k, i, x]) =>
    `<button data-a="tab" data-v="${k}" ${V.tab === k ? 'aria-current="page"' : ''}>${ico(i)}${x}${k === 'lista' && n ? `<i>${n}</i>` : ''}</button>`).join('')}</nav>`;
}

function hoy(entra) {
  const l = opciones(), id = l[V.i % (l.length || 1)];
  V.hoy = id;
  const fichas = V.mas ? CASA : CASA.slice(0, 7);
  for (const x of S.casa) if (!fichas.includes(x)) fichas.push(x);
  let frase = '';
  if (id && S.casa.length) {
    const f = faltan(id, S.casa).map(suelto(id)), u = usados(id, S.casa).map(suelto(id));
    frase = f.length ? `${u.length ? t().tenes(juntar(u)) : ''} <b>${t().falta(juntar(f))}</b>` : `<b>${t().completo}</b>`;
  } else if (id) frase = t().lleva(juntar(PLATOS[id].i.map((x) => x[0]).filter((x) => !DE_CAJON.includes(x)).slice(0, 5).map(suelto(id))));
  return `<div class="vista"><div class="foto" ${id ? 'data-a="ver"' : ''}>${id ? foto(id, entra ? 'entra' : '') : ''}
    <div class="sobre"><div class="comidas" role="group">${['d', 'a', 'n'].map((c) => `<button data-a="comida" data-v="${c}" aria-pressed="${V.comida === c}">${t().comida[c]}</button>`).join('')}</div>
    <button class="redondo" data-a="ajustes" aria-label="${t().ajustes}">${ico('gear-six')}</button></div></div>
    <div class="dice" aria-live="polite"><div class="hoyhay">${V.manana ? t().manana : t().hoy}${id ? `<span>${t().min(PLATOS[id].t)}</span>` : ''}</div>
    <h1>${id ? nombre(id) : '…'}</h1>${V.otras < 4 || !id ? `<p class="lleva">${id ? frase : t().nada}</p>` : ''}</div>
    ${V.otras >= 4 && id ? `<button class="grupo" data-a="grupo">${t().grupo}</button>` : ''}
    <div class="casa"><h2>${t().casa}</h2><div class="fichas">${fichas.map((x) => `<button class="ficha" data-a="casa" data-v="${x}" aria-pressed="${S.casa.includes(x)}">${ing(x)}</button>`).join('')}
    <button class="ficha mas" data-a="mas">${V.mas ? t().menos : t().mas}</button></div></div>
    <div class="botones"><button class="boton suave" data-a="otra">${t().otra}</button><button class="boton fuerte" data-a="elegir" ${id ? '' : 'disabled'}>${t().cocinar}</button></div></div>${nav()}`;
}

function verPlato() {
  const id = V.plato, p = PLATOS[id];
  const falta = p.i.filter((x) => !V.tengo.includes(x[0]));
  const enLista = falta.length && falta.every((x) => S.lista.some((y) => y.id === x[0]));
  const c = CREDITOS[id];
  return `<div class="vista plato"><div class="foto">${foto(id)}<div class="sobre"><button class="redondo" data-a="atras" aria-label="${t().atras}">${ico('arrow-left')}</button></div></div>
    <div class="cuerpo"><h1>${nombre(id)}</h1>${p.nota ? `<p class="nota">${p.nota[N()]}</p>` : ''}
    <div class="gente"><span>${t().min(p.t)}</span><button data-a="gente" data-v="-1" aria-label="−1">${ico('minus')}</button><b>${t().personas(S.gente)}</b><button data-a="gente" data-v="1" aria-label="+1">${ico('plus')}</button></div>
    <h3>${t().ingredientes}</h3><p class="nota">${t().marca}</p>
    ${p.i.map(([x, q, u]) => { const n = cantidad(q, u, S.gente); return `<button class="cosa" data-a="tengo" data-v="${x}" aria-pressed="${V.tengo.includes(x)}"><span>${ing(x, n > 1 || !!u)}</span><em>${medir(x, n, u)}</em></button>`; }).join('')}
    <p class="nota" style="margin-top:10px">${t().siempre}</p>
    ${falta.length ? (enLista ? `<button class="boton quieto" data-a="tab" data-v="lista">${ico('check')}${t().enlista}</button>` : `<button class="boton quieto" data-a="alista">${ico('basket')}${t().alista(falta.length)}</button>`) : ''}
    <h3>${t().pasos}</h3><p class="nota">${t().tocaPaso}</p>
    <ol>${p.p.map((x, k) => `<li><button data-a="paso" data-v="${k}" aria-pressed="${V.pasos.includes(k)}">${x[N()]}</button></li>`).join('')}</ol>
    ${V.cierre === 'gusto' ? `<div class="gusto"><b>${t().gusto}</b><button class="boton si" data-a="gusto" data-v="1">${t().si}</button><button class="boton" data-a="gusto" data-v="0">${t().no}</button></div>` : `<button class="boton fuerte" data-a="listo">${t().listo}</button>`}
    <p class="credito">${t().foto}: ${esc(c.autor)}, <a href="${c.url}" target="_blank" rel="noopener">Flickr</a>, ${c.lic}</p></div></div>`;
}

function verSemana() {
  const p = laSemana(), h = clave(ahora()), m = clave(sumar(ahora(), 1));
  const completa = Object.keys(p).every((d) => S.lista.some((x) => x.de?.includes(d + p[d])));
  return `<div class="vista"><div class="pagina"><h1>${t().tSemana}</h1>${Object.entries(p).map(([d, id]) => {
    const f = new Date(d + 'T12:00'), n = d === h ? t().diaHoy : d === m ? t().diaManana : t().dias[f.getDay()];
    return `<div class="dia"><button data-a="abrir" data-v="${id}">${foto(id)}<span><small>${n} · ${t().min(PLATOS[id].t)}</small><strong>${nombre(id)}</strong></span></button><button class="cambia" data-a="cambiar" data-v="${d}" aria-label="${t().cambiar}">${ico('arrows-clockwise')}</button></div>`;
  }).join('')}</div></div><div class="pie">${completa ? `<button class="boton quieto" data-a="tab" data-v="lista">${ico('check')}${t().listaHecha}</button>` : `<button class="boton fuerte" data-a="listaSemana">${t().listaSemana}</button>`}</div>${nav()}`;
}

// Un renglón de la lista: [nombre, cuánto comprar]
function renglon(x) {
  if (!x.id) return [x.txt, ''];
  const { q, u } = paraComprar(x);
  return [ing(x.id, q > 1 || !!u), q ? medir(x.id, q, u) : ''];
}

function verLista() {
  if (!S.lista.length) return `<div class="vista"><div class="vacio"><h1>${t().vacia}</h1><p>${t().vaciaTxt}</p><button class="boton fuerte" style="margin:auto" data-a="tab" data-v="semana">${t().irSemana}</button></div></div>${nav()}`;
  const fila = (x) => `<button class="cosa" data-a="compra" data-v="${esc(x.id || x.txt)}" aria-pressed="${!!x.ok}"><span>${esc(renglon(x)[0])}</span><em>${renglon(x)[1]}</em></button>`;
  const otros = S.lista.filter((x) => !x.id);
  return `<div class="vista"><div class="pagina lista"><h1>${t().tLista}</h1>${['m', 'c', 't'].map((g) => { const l = S.lista.filter((x) => x.id && ING[x.id][5] === g); return l.length ? `<h3>${t().donde[g]}</h3>${l.map(fila).join('')}` : ''; }).join('')}
    ${otros.length ? `<h3>${t().otros}</h3>${otros.map(fila).join('')}` : ''}
    <form class="agrega" data-a="agrega"><input name="x" maxlength="40" placeholder="${t().agregar}" aria-label="${t().agregar}" autocomplete="off"><button aria-label="${t().agregar}">${ico('plus')}</button></form>
    ${S.lista.some((x) => x.ok) ? `<button class="enlace" data-a="limpiar">${t().borrar}</button>` : ''}</div></div>
    <div class="pie"><button class="boton fuerte" data-a="mandar">${ico('whatsapp-logo')}${t().mandar}</button></div>${nav()}`;
}

function verAjustes() {
  return `<div class="vista"><div class="pagina"><div class="arribaq"><h1>${t().ajustes}</h1><button class="redondo" data-a="atras" aria-label="${t().cerrar}">${ico('x')}</button></div>
    <h3>${t().idioma}</h3><div class="idiomas">${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([k, x]) => `<button data-a="idioma" data-v="${k}" aria-pressed="${S.idioma === k}">${x}</button>`).join('')}</div>
    <p>${t().privado}</p>
    ${S.quitados.length ? `<h3>${t().quitados}</h3><p>${juntar(S.quitados.map(nombre))}</p><button class="enlace" data-a="regresar">${t().regresar}</button>` : ''}
    <h3>${t().creditos}</h3><p class="nota">${t().recorte}</p>${Object.entries(CREDITOS).map(([k, c]) => `<p class="credito" style="margin-top:8px">${nombre(k)}: ${esc(c.autor)}, <a href="${c.url}" target="_blank" rel="noopener">Flickr</a>, <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">${c.lic}</a></p>`).join('')}
    <p class="credito">Overlock, Gothic A1 (SIL OFL 1.1) · Phosphor Icons (MIT)</p></div></div>`;
}

function pintar({ entra = false, arriba = false } = {}) {
  document.documentElement.lang = S.idioma;
  const y = app.querySelector('.vista')?.scrollTop || 0;
  app.innerHTML = V.tab === 'ajustes' ? verAjustes() : V.plato ? verPlato() : { hoy: () => hoy(entra), semana: verSemana, lista: verLista }[V.tab]();
  app.querySelector('.vista').scrollTop = arriba ? 0 : y;
}

// Junta en la lista lo que lleva un plato, sumando si el ingrediente ya estaba.
function aLaLista(id, cuales, marca) {
  for (const [x, q, u] of PLATOS[id].i) {
    if (!cuales(x)) continue;
    const n = cantidad(q, u, S.gente), y = S.lista.find((z) => z.id === x && z.u === u);
    if (!y) S.lista.push({ id: x, q: n, u, de: [marca] });
    else if (y.ok) Object.assign(y, { ok: false, q: n, de: [marca] });
    else if (!y.de?.includes(marca)) { y.q += n; y.de = [...(y.de || []), marca]; }
  }
}
function whatsapp(texto) { window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank', 'noopener'); }
function abrir(id) { Object.assign(V, { plato: id, pasos: [], cierre: '', tengo: PLATOS[id].i.map((x) => x[0]).filter((x) => tiene(S.casa, x)) }); history.pushState({}, ''); pintar({ arriba: true }); }
const alternar = (l, x) => { const k = l.indexOf(x); if (k < 0) l.push(x); else l.splice(k, 1); };

const A = {
  tab(v) { Object.assign(V, { tab: v, plato: null }); pintar({ arriba: true }); },
  comida(v) { Object.assign(V, { comida: v, i: 0, otras: 0, manana: hora >= 20 }); pintar({ entra: true }); },
  casa(v) { const antes = V.hoy; alternar(S.casa, v); Object.assign(V, { i: 0, otras: 0 }); guardar(); pintar({ entra: opciones()[0] !== antes }); },
  mas() { V.mas = !V.mas; pintar(); },
  otra() { V.i++; V.otras++; pintar({ entra: true }); },
  ver() { abrir(V.hoy); },
  elegir() { if (V.comida === 'a') { S.plan[clave(dia())] = V.hoy; guardar(); } abrir(V.hoy); },
  abrir,
  atras() { history.back(); },
  ajustes() { V.antes = V.tab; V.tab = 'ajustes'; history.pushState({}, ''); pintar({ arriba: true }); },
  idioma(v) { S.idioma = v; guardar(); pintar(); },
  regresar() { S.quitados = []; guardar(); pintar(); },
  gente(v) { S.gente = Math.min(12, Math.max(1, S.gente + Number(v))); guardar(); pintar(); },
  tengo(v) { alternar(V.tengo, v); pintar(); },
  alista() { aLaLista(V.plato, (x) => !V.tengo.includes(x), clave(ahora()) + V.plato); guardar(); pintar(); },
  paso(v) { alternar(V.pasos, Number(v)); pintar(); },
  listo() { S.hechos = [...S.hechos.slice(-60), { d: clave(ahora()), id: V.plato }]; V.cierre = 'gusto'; guardar(); pintar(); },
  gusto(v) {
    const id = V.plato;
    if (v === '1') { if (!S.gustan.includes(id)) S.gustan.push(id); } else { S.quitados.push(id); S.gustan = S.gustan.filter((x) => x !== id); }
    Object.assign(V, { i: 0, otras: 0 }); guardar(); history.back();
  },
  cambiar(d) {
    const s = laSemana(), viejo = s[d], f = new Date(d + 'T12:00');
    V.vistos = { ...V.vistos, [d]: [...(V.vistos?.[d] || []), viejo] };
    const l = ordenar({ fecha: f, comida: 'a', quitados: S.quitados, gustan: S.gustan, recientes: [...recientes(), ...Object.values(s)], ayer: s[clave(sumar(f, -1))] });
    let n = l.find((x) => !V.vistos[d].includes(x) && !Object.values(s).includes(x));
    if (!n) { V.vistos[d] = [viejo]; n = l.find((x) => x !== viejo); }
    S.plan[d] = n; guardar(); pintar();
  },
  listaSemana() { for (const [d, id] of Object.entries(laSemana())) aLaLista(id, (x) => !tiene(S.casa, x), d + id); guardar(); A.tab('lista'); },
  compra(v) { const x = S.lista.find((y) => (y.id || y.txt) === v); x.ok = !x.ok; guardar(); pintar(); },
  limpiar() { S.lista = S.lista.filter((x) => !x.ok); guardar(); pintar(); },
  mandar() {
    const l = S.lista.filter((x) => !x.ok), linea = (x) => `- ${renglon(x).filter(Boolean).join(': ')}`;
    whatsapp([`*${t().paraMandar}*`, ...['m', 'c', 't'].flatMap((g) => { const k = l.filter((x) => x.id && ING[x.id][5] === g); return k.length ? ['', `*${t().donde[g]}*`, ...k.map(linea)] : []; }), ...(l.some((x) => !x.id) ? ['', ...l.filter((x) => !x.id).map(linea)] : [])].join('\n'));
  },
  grupo() { const l = opciones(); whatsapp([`*${t().votoIni}*`, ...[0, 1, 2].map((k) => `${k + 1}. ${nombre(l[(V.i + k) % l.length])}`), t().votoFin].join('\n')); },
};

app.addEventListener('click', (e) => {
  if (Date.now() - deslizo < 400) return;
  const b = e.target.closest('[data-a]');
  if (b && b.tagName !== 'FORM' && !e.target.closest('a')) A[b.dataset.a](b.dataset.v);
});
app.addEventListener('submit', (e) => {
  e.preventDefault();
  const x = e.target.x.value.trim();
  if (x && !S.lista.some((y) => y.txt === x)) { S.lista.push({ txt: x }); guardar(); }
  pintar();
});
window.addEventListener('popstate', () => { if (V.tab === 'ajustes') V.tab = V.antes || 'hoy'; else V.plato = null; pintar({ arriba: true }); });

// Deslizar la foto hacia la izquierda también trae otra idea.
let x0 = null, deslizo = 0;
app.addEventListener('pointerdown', (e) => { x0 = V.tab === 'hoy' && !V.plato && e.target.closest('.foto') ? e.clientX : null; });
app.addEventListener('pointerup', (e) => { if (x0 !== null && x0 - e.clientX > 50) { deslizo = Date.now(); A.otra(); } x0 = null; });

pintar();
