import * as C from './calculo.js';
import { t, poner, ponerPais, palabras, LENGUAS, textos } from './i18n.js';
import { icono } from './iconos.js';
import { dibujar, cargar, olvidar, encuadre, asa, carasDe } from './escena.js';
import { F, USA, REF } from './fuentes.js';
import * as K from './cuarto.js';
import { imagen } from './hoja.js';
import { repartir, comprado, crudo } from './etapas.js';
import { vale, sinValor, gasto, cosas, reunir, desmarcar, ponerPrecio, alDia } from './libro.js';

const $ = s => document.querySelector(s), app = $('#app'), hoja = $('#hoja'), CLAVE = 'alhilo1';
const TIPOS = Object.keys(C.NUEVO), LIM = { largo: [0.4, 60], alto: [0.2, 12], ancho: [0.4, 60] };
// es-MX o es-CO dicen otro país; "es", es-US y es-419 no dicen nada y se quedan en Guatemala
const paisDe = l => (/^es-(?!GT|US|419)/i.test(l) ? 'otro' : 'gt');
const inicial = () => ({ modo: 'cuarto', ed: {}, pais: paisDe(navigator.language || ''), saco: /^es-MX/i.test(navigator.language || '') ? 50 : 42.5, lang: LENGUAS.find(l => (navigator.language || '').startsWith(l)) || 'es', activo: 'cuarto', t: Object.fromEntries(TIPOS.map(k => [k, C.NUEVO[k]()])), lista: [], precio: {}, pide: {}, mezcla: 'm13', sacos: 1, jalo: false });
let S = inicial();
try {
  const g = JSON.parse(localStorage.getItem(CLAVE));
  if (g && Array.isArray(g.lista)) { S = { ...S, ...g, t: { ...S.t, ...g.t } }; S.lista = S.lista.filter(x => x && TIPOS.includes(x.t?.tipo)); }
} catch { /* datos dañados: se empieza limpio */ }
// Lo que alguien revisó vale para esas medidas: si cambian, el tramo vuelve a ser de ejemplo hasta preguntar otra vez
const huella = o => { const b = S.lista.find(x => x.id === o.para), { a, b: b2, largo, piezas, varilla, varillas, estribo, cada, traslape, forma } = o; return [a, b2, largo, piezas / (b?.n || 1), varilla, varillas, estribo, cada, traslape, forma || 'recto', o.que === 'cimiento' ? b?.t.bajo : 0, (o.que || 'columna') === 'columna' && b ? [b.t.largo, b.t.ancho] : ''].join(); };
const marcar = (o, v) => { if (v) { delete o.ej; o.vio = v; o.visto = huella(o); } else { o.ej = true; delete o.vio; delete o.visto; } delete o.vuelve; };
function caducar() { let n = 0; for (const x of S.lista) if (x.t.vuelve?.visto === huella(x.t)) { marcar(x.t, x.t.vuelve.vio); if (S.ed.columna === x.id) marcar(S.t.columna, x.t.vio); } else if (x.t.vio && x.t.visto !== huella(x.t)) { const { vio, visto } = x.t; marcar(x.t); x.t.vuelve = { vio, visto }; n++; if (S.ed.columna === x.id) { marcar(S.t.columna); const c = document.querySelector('[data-c=mia]'); if (c) c.checked = false; } } if (n) setTimeout(() => { if (!$('#aviso').querySelector('button') || !$('#aviso').className) aviso(t('caduco')); }, 60); }
const guardar = () => { const x = enlazado(); if (x) { const antes = x.t; x.t = structuredClone(T()); seguir(x, antes); } caducar(); const ob = S.obras?.find(o => o.id === S.obra); if (ob) Object.assign(ob, { lista: S.lista, pide: S.pide }); try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { /* sin espacio */ } };
S.ed ??= {}; poner(S.lang); ponerPais(S.pais); C.ponerSaco(S.saco);

let vista = 'inicio', prog = 0, vibra = 0, cuadro = null, Q = null;
const T = () => S.t[S.activo];
// Lo que ya está en la lista se sigue ajustando solo: no hay que volver a agregarlo
function enlazado() { const id = S.ed?.[S.activo]; return id && S.lista.find(x => x.id === id); }
// Al volver a abrir la app o cambiar de obra, el cuarto y la pared en pantalla son los de la lista: así no se cuentan dos veces
function retomar() { for (const k of ['cuarto', 'pared']) { const x = S.lista.find(q => q.id === S.ed[k]) || S.lista.findLast(q => q.t.tipo === k); if (x) { S.ed[k] = x.id; S.t[k] = structuredClone(x.t); } else delete S.ed[k]; } }
// Si cambia el cuarto, cambian con él su cimiento, sus soleras y sus columnas, menos lo que la persona escribió a mano
function seguir(x, antes, n0 = x.n) {
  if (!esBase(x)) return; for (const o of S.lista.filter(q => esTramo(q) && q.t.para === x.id)) { o.t = seguido(o.t, x, antes, x.t, n0); if (S.ed.columna === o.id) S.t.columna = structuredClone(o.t); }
  // El repello que salió de esta pared cambia con ella, menos lo que la persona le haya puesto aparte
  const antesR = repelloDe(antes), r = repelloDe(x.t); for (const o of S.lista.filter(q => q.t.de === x.id)) { for (const k in r) if (o.t[k] === antesR[k]) o.t[k] = r[k]; if (o.t.sinRepello > o.t.largo * o.t.alto - 1e-6) { o.t.sinRepello = r.sinRepello < o.t.largo * o.t.alto ? r.sinRepello : 0; setTimeout(() => aviso(t('sindesc3', num(o.t.sinRepello))), 1500); } if (o.n === n0) o.n = x.n; if (S.ed.repello === o.id) S.t.repello = structuredClone(o.t); }
}
const repelloDe = j => ({ largo: j.largo, alto: j.alto, sinRepello: +(j.vanos || []).reduce((a, v) => a + v.ancho * v.alto, 0).toFixed(2) });
function seguido(o, x, antes, ahora, n0 = x.n) {
  const q = o.que || 'columna', a = tramoPara(q, { id: x.id, t: antes }), b = tramoPara(q, { id: x.id, t: ahora }), v = o.piezas / n0, r = { ...o, piezas: Math.round((v === a.piezas ? b.piezas : v) * x.n) || 1 };
  if (o.largo === a.largo) r.largo = b.largo; for (const k of ['a', 'b']) if (o[k] === a[k]) r[k] = b[k]; return r;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (n, d = 2) => String(+n.toFixed(d));
const miles = n => { const [e, d] = String(n).split('.'); return e.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d ? '.' + d : ''); };
const medio = n => (n % 1 ? (n > 1 ? Math.floor(n) : '') + '½' : miles(n));
const cuarto = n => { const r = Math.round(n * 4) / 4, e = Math.floor(r), f = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[r - e] || ''; return (e || !f ? e : '') + f; };

const esLam = id => /^l\d/.test(id), nom = id => (esLam(id) ? t('lam', id.slice(1)) : t(id === 'costanera' ? 'costaneras' : id));
const esBlock = id => id[0] === 'b', base = id => id.replace('m', ''), esVar = id => /^v\d$/.test(id);
function unidad(id, n) {
  if (esBlock(id)) return t(n === 1 ? 'u_block1' : 'u_block');
  if (id === 'arena' || id === 'piedrin') return t('u_m3');
  if (id === 'ceramica') return t('u_m2');
  const k = 'u_' + (esVar(id) ? 'varilla' : esLam(id) ? 'lam' : id); return t(n === 1 ? k + '1' : k);
}
const cajasDe = n => (esp().caja ? Math.ceil(n / esp().caja - 1e-6) : 0), enCajas = n => t(cajasDe(n) === 1 ? 'u_caja1' : 'u_caja');
const cantidad = (id, n) => (id === 'arena' || id === 'piedrin' ? medio(n) : miles(+n.toFixed(1)));
const detalle = id => (esBlock(id) ? t('d_block', id.endsWith('m') ? C.BLOCKS[base(id)].medida.replace('39', '19') : C.BLOCKS[id].medida) : id === 'cemento' ? t('d_cemento', S.saco) : esVar(id) || id === 'costanera' ? t(id === 'costanera' ? 'd_costanera' : 'd_varilla') : id === 'pegamento' || id === 'tornillo' ? t('d_' + id) : id === 'ceramica' ? piezas() : esLam(id) ? `${num(id.slice(1) * 0.3048)} m, ${clase()}` : '') + especie(id);
// Lo que la ferretería siempre pregunta: calibre, medida de la costanera, grado del hierro y cuánto trae la caja de piso
const ESP = { cal: ['0.45 mm (26)', '0.31 mm (28)', '0.23 mm (28 milimétrica)'], cos: ['3 × 2"', '4 × 2"', '5 × 2"', '6 × 2"'], grado: ['40', '60'] };
const queEs = id => (esLam(id) ? 'cal' : id === 'costanera' ? 'cos' : /^v[3-6]$/.test(id) ? 'grado' : id === 'ceramica' ? 'caja' : ''), esp = () => (obra().esp ??= {});
function especie(id) { const k = queEs(id), v = k && esp()[k]; if (!v) return ''; if (k !== 'caja') return ', ' + t('e_' + k, v); const n = resta()[id] || pedido()[id] || 0; return ', ' + t('e_caja', Math.ceil(n / v - 1e-6), num(v)); }
// Ondulada o acanalada: la ferretería lo pregunta
const clase = () => [...new Set(S.lista.filter(x => x.t.techo || x.t.tipo === 'techo').map(x => t(x.t.lamina || 'ond').toLowerCase()))].join(', ');
// Cuántas piezas de cerámica son, por tamaño
function piezas() {
  // Si ya se compró una parte, las piezas y las cajas son las de lo que falta
  const tot = vista === 'lista' ? pedido('').ceramica : 0, rs = tot ? resta().ceramica : 0, parte = tot && rs && !S.verPide ? rs / tot : 1;
  const o = {}; for (const x of S.lista) if (x.t.tipo === 'ceramica' || x.t.ceramica) { const l = x.t.pieza || 45; o[l] = (o[l] || 0) + (C.calcular(x.t).m.ceramica || 0) * x.n * parte; }
  return Object.entries(o).map(([l, m2]) => t('d_piezas', miles(Math.ceil(m2 / (l / 100) ** 2 - 1e-6)), l)).join(', ');
}

// ---------- Calcular ----------
const ajustesB = () => `<button class="ic" data-a="ajustes" aria-label="${t('ajustes')}">${icono('ajustes')}</button>`;
const cabeza = titulo => `<header><button class="ic atras" data-a="ir" data-v="${vuelta ? 'lista' : 'inicio'}" aria-label="${t('volver')}">${icono('atras')}</button><h1>${titulo}</h1>${ajustesB()}</header>`;
function lienzoChico(c, j, p) { const k = Math.min(3, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (c.width !== w * k) { c.width = w * k; c.height = h * k; } const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); dibujar(g, w, h, j, encuadre(j, w, h, true), { prog: p, mudo: true }); }
const IMG = f => window.FOTOS?.[f] || `img/${f}.webp`;
const cubetas = (n, f) => { let h = ''; for (let i = 0; i < Math.ceil(n - 0.01); i++) h += `<img src="${IMG(f)}" alt="" width="54" height="54" ${n - i < 0.99 ? 'class="parte"' : ''}>`; return h; };
const FOTO = id => (esLam(id) ? 'lamina' : esBlock(id) && id.endsWith('m') ? 'medio' : id);
const foto = id => `<img src="${IMG(FOTO(id))}" alt="" width="56" height="56">`;

// ---------- Inicio ----------
// Cimiento, columnas y soleras de un cuarto no cuentan como otro trabajo
const conCemento = (id = 'cemento') => S.lista.filter(x => !(esTramo(x) && S.lista.some(b => b.id === x.t.para)) && C.calcular(x.t).m[id]).reduce((a, x) => a + x.n, 0);
const cuantosTrabajos = () => S.lista.filter(x => !(esTramo(x) && S.lista.some(b => b.id === x.t.para))).length;
const cima = () => `<header><b class="marca">Al Hilo</b>${S.obras.length > 1 ? `<button class="enobra" data-a="obras"><span>${esc(nombreObra(obra()))}</span>${icono('abajo')}</button>` : ''}<button class="ic lis" data-a="ir" data-v="lista" aria-label="${t('lista')}">${icono('lista')}${S.lista.length ? `<em>${cuantosTrabajos()}</em>` : ''}</button>${ajustesB()}</header>
  <div class="modos" role="group" aria-label="${t('que')}">${['cuarto', 'pared', 'otro'].map(m => `<button data-a="modo" data-v="${m}" aria-pressed="${m === S.modo}">${t('m_' + m)}</button>`).join('')}</div>${!S.lista.length && S.obras.length === 1 && S.modo !== 'otro' ? `<p class="lema">${t('lema')}</p>` : ''}${filaSigue()}${filaOtras()}`;
function pintarInicio() {
  if (S.modo === 'otro') pintarOtro(); else { S.activo = S.modo; if (S.modo === 'cuarto') pintarCuarto(); else pintarCalcular(); }
}
// Dónde va cada letrero sobre el dibujo, en % (arte/casa.py)
const PUNTOS = { techo: [45, 21], repello: [66, 38], ceramica: [72, 52], columna: [83, 68], solera: [70, 25], cimiento: [38, 60], piso: [57, 82], mezcla: [18, 72] };
function pintarOtro() {
  app.innerHTML = `${cima()}<p class="que2">${t('que2')}</p>
  ${S.lista.length ? `<div class="fila otrobase">${['cuarto', 'pared'].map(k => `<button data-a="otrobase" data-v="${k}">${icono('mas')}${t('otro_' + k)}</button>`).join('')}</div>` : ''}<div class="obra3"><img class="casa" data-a="casa" src="${IMG('casa')}" alt="" width="1080" height="939">${Object.entries(PUNTOS).map(([k, [x, y]]) => `<button data-a="${k === 'mezcla' ? 'ir' : 'tipo'}" data-v="${k}" style="left:${x}%;top:${y}%" aria-label="${t(PARTES.includes(k) ? 'q_' + k : k)}"><b>${t(PARTES.includes(k) ? 'q_' + k : 'c_' + k)}</b></button>`).join('')}</div><p class="nota todav">${t('todaviano')}</p>`;
  acomodar();
}
const barra = () => (enlazado() ? `<div class="accion dos"><button class="sec" data-a="otro">${t('aparte')}</button><button class="pri" data-a="agregar">${t('verlista')}</button></div>` : `<div class="accion"><button class="pri" data-a="agregar">${t(S.lista.length ? 'sumarlista' : 'hacerlista')}</button></div>`);

// ---------- El cuarto a la medida ----------
let QC = null, etapa = 4, ps = null, vezC = 0;
function pintarCuarto() {
  const j = T();
  app.innerHTML = `${cima()}<div class="plano"><canvas aria-hidden="true" data-a="medir"></canvas>${['largo', 'ancho', 'alto'].map(k => `<button class="tira" data-k="${k}"><svg viewBox="0 0 24 24" aria-hidden="true" class="f-${k}"><path d="M4 12h16M9 7l-5 5l5 5M15 7l5 5l-5 5"/></svg><b></b></button>`).join('')}</div>
  <p class="jale"></p>
  <section class="compra"><h2>${t('comprar')}</h2><div class="ops entero" role="group">${[1, 0].map(v => `<button data-a="entero" data-v="${v}"><b>${v ? t('entero') : soloQue()}</b><small></small></button>`).join('')}</div><button class="enl" id="n-cuesta" data-a="cuesta"></button><button class="sin" data-a="verfaltas"></button><button class="enl" data-a="comparar">${t('comparar')}</button><ul class="mosaico"></ul><button class="enl solouno" data-a="modo" data-v="otro">${t('solouno')}</button></section>
  <section class="campos otras"><fieldset><legend>${t('lleva')}</legend><div class="lleva">${['piso', 'techo', 'repello', 'ceramica'].map(k => `<button data-a="parte" data-v="${k}" aria-pressed="${!!j[k]}">${icono('visto')}${t('p_' + k)}</button>`).join('')}</div><label class="sino" id="c-alta"><input type="checkbox" data-c="alta" ${j.alta ? 'checked' : ''}><span></span>${t('techoluego')}</label><p class="nota" id="n-alta"></p></fieldset>
  <fieldset><legend>${t('pegado')}</legend>${opciones('pegado', [['', t('pegadono')], ['largo', t('pegadolargo')], ['ancho', t('pegadoancho')]], j.pegado || '')}<p class="nota" id="n-pegado"></p></fieldset><div class="par">${campo('puertas', j.puertas, '', 1)}${campo('ventanas', j.ventanas, '', 1)}</div><div id="c-puer"><p class="rot">${t('puerde')}</p>${opciones('puer', ['', 'd', 'p'].map(v => [v, `${met(K.PUERTAS[v].ancho)} × ${met(K.PUERTAS[v].alto)}`, 'm']), j.puer || '')}</div><div id="c-vent"><p class="rot">${t('ventde')}</p>${opciones('vent', ['c', '', 'g'].map(v => [v, `${met(K.VENTANAS[v].ancho)} × ${met(K.VENTANAS[v].alto)}`, 'm']), j.vent || '')}</div><p class="nota" id="n-atras"></p><p class="nota ojo2" id="n-caben" role="status"></p>
  <fieldset><legend>${t('tipoblock')}</legend>${opciones('block', [['b14', '14 cm'], ['b19', '19 cm']], j.block)}</fieldset>${campo('bajo', j.bajo || 0, '', 1)}<p class="nota" id="n-bajo"></p>
  <div class="faltas"></div><button class="enl" data-a="como">${t('como')}</button></section>${barra()}`;
  medirCuarto(); ponerTiras(); mosaico(); construir(0);
}
function medirCuarto() {
  const z = app.querySelector('.plano'); if (!z) return; const c = z.querySelector('canvas'), k = Math.min(2, devicePixelRatio || 1), W = z.clientWidth, H = z.clientHeight; if (!W) return;
  c.width = W * k; c.height = H * k; c.getContext('2d').setTransform(k, 0, 0, k, 0, 0); QC = K.encuadreCuarto(T(), W, H); ps = null; trazarCuarto();
}
function trazarCuarto() {
  const z = app.querySelector('.plano'); if (!z || !QC) return; const c = z.querySelector('canvas'), W = z.clientWidth, H = z.clientHeight, k = c.width / W, j = T(); ps ??= K.paredes(j);
  K.ponerBase(k); K.ponerCaras(carasDe()); K.dibujarCuarto(c.getContext('2d'), W, H, j, QC, etapa, { ps, est: estructura() });
  // Cada medida junto a su lado; en pantallas chicas o con letra grande se separan para no encimarse
  const a = K.asas(j, QC), bs = Object.fromEntries([...z.querySelectorAll('.tira')].map(b => [b.dataset.k, b])), an = {}, al = bs.largo.offsetHeight;
  for (const k in bs) { bs[k].lastChild.textContent = `${j[k].toFixed(2)} m`; bs[k].setAttribute('aria-label', `${t(k)}: ${j[k].toFixed(2)} m`); an[k] = bs[k].offsetWidth / 2; a[k] = [Math.min(W - an[k] - 6, Math.max(an[k] + 6, a[k][0])), Math.min(H - al / 2 - 4, Math.max(al / 2 + 4, a[k][1]))]; }
  const cruza = an.largo + an.ancho + 6 - (a.ancho[0] - a.largo[0]); if (cruza > 0) { a.largo[0] = Math.max(an.largo + 6, a.largo[0] - cruza / 2); a.ancho[0] = Math.min(W - an.ancho - 6, a.largo[0] + an.largo + an.ancho + 6); }
  a.alto[1] = Math.max(al / 2 + 4, Math.min(a.alto[1], a.ancho[1] - al - 4)); for (const k in bs) bs[k].style.transform = `translate(-50%,-50%) translate(${a[k][0]}px,${a[k][1]}px)`;
}
// Levanta la casa desde una etapa: piso, paredes, repello y techo
function construir(desde) {
  const yo = ++vezC, j = T(), tramos = [[0, j.piso ? 450 : 1], [1, 1100], [2, j.repello ? 600 : 1], [3, j.techo ? 700 : 1]].filter(([e]) => e >= desde); if (quieto()) { etapa = 4; trazarCuarto(); return; }
  const t0 = performance.now(); let antes = 0; const f = h => { if (yo !== vezC || !app.querySelector('.plano')) return; if (h - antes < 30) { requestAnimationFrame(f); return; } antes = h; let r = Math.max(0, h - t0); etapa = 4; for (const [e, d] of tramos) { if (r < d) { etapa = e + r / d; break; } r -= d; } trazarCuarto(); if (etapa < 4) requestAnimationFrame(f); else if (!S.visto) demostrar(yo); }; requestAnimationFrame(f);
}
// La primera vez la casa crece sola un momento: así se ve qué hacen los botones
function demostrar(yo) {
  const j = T(), l0 = j.largo, y0 = scrollY, b = app.querySelector('.tira[data-k=largo]'); b.classList.add('muestra'); const t0 = performance.now() + 350;
  const fin = () => { j.largo = l0; ps = null; b.classList.remove('muestra'); };
  const f = h => { if (yo !== vezC || !b.isConnected) return fin(); if (Math.abs(scrollY - y0) > 8) { fin(); mosaico(); trazarCuarto(); S.visto = true; return; } const s = Math.max(0, h - t0) / 1900; if (s >= 1) { fin(); mosaico(); trazarCuarto(); S.visto = true; guardar(); return; } const v = +(l0 + 0.8 * Math.sin(Math.PI * s)).toFixed(1); if (v !== j.largo) { j.largo = v; ps = null; mosaico(); trazarCuarto(); } requestAnimationFrame(f); }; requestAnimationFrame(f);
}
// El botón dice lo que de verdad lleva: si quita el piso o el techo, también cambia
const soloQue = () => { const j = T(); return t('sinestr', juntar([t('w_paredes'), j.piso && t('w_piso'), j.techo && t('w_techo')].filter(Boolean))); };
const LIMC = { largo: [1, 30], ancho: [1, 20], alto: [1, 6] };
const ponerC = (k, v) => { T().medida = true; T()[k] = +Math.min(LIMC[k][1], Math.max(LIMC[k][0], v)).toFixed(2); ps = null; };
function mosaico() {
  const u = app.querySelector('.mosaico'); if (!u) return; const xs = conjunto(), m = cuenta(xs), me = deEjemplo(xs), sola = enlazado() && compras().length && S.lista.every(x => x.id === enlazado().id || x.t.para === enlazado().id), queda = sola && porComprar('').length ? resta('') : null, ids = C.ORDEN.filter(i => m[i]), firma = ids.join();
  const h2 = app.querySelector('.compra h2'); if (h2) h2.textContent = t(queda ? 'lefalta' : sola ? 'lista' : compras().length ? 'lleva' : 'comprar');
  const es = estado(), solo = cuenta([{ id: '-', n: enlazado()?.n || 1, t: { ...T(), entero: false, bajo: es ? 0 : T().bajo } }], {}).cemento || 0, lleno = es === 1 ? m.cemento : cuenta(conjunto(true)).cemento;
  for (const b of app.querySelectorAll('.entero button')) { const n = +b.dataset.v ? lleno : solo; b.setAttribute('aria-pressed', +b.dataset.v === es); if (!+b.dataset.v) b.firstChild.textContent = soloQue(); b.lastChild.textContent = sola ? '' : t('desacos', n, unidad('cemento', n)); }
  const si = app.querySelector('.sigue'); if (si) si.outerHTML = filaSigue();
  if (u.dataset.f !== firma) { u.dataset.f = firma; u.innerHTML = ids.map(id => `<li data-id="${id}" data-a="como">${foto(id)}<b></b><span>${nom(id)}</span></li>`).join(''); }
  const e = enlazado(), con = e && [...new Set(S.lista.filter(x => x.t.para === e.id).map(x => t('q_' + (x.t.que || 'columna')).toLowerCase()))].join(', '), em = app.querySelector('.lis em'); const co = cortas()[0], ja = app.querySelector('.jale'); ja.classList.toggle('ojo2', !!co); ja.textContent = co ? t('crecio', t('el_' + co), porComprar(co).map(cosa).join(', ')) : t(con ? 'solotodo' : e ? 'solo' : 'jale', con) + (e?.n > 1 ? ' ' + t('sonvarios2', e.n) : ''); if (em) em.textContent = cuantosTrabajos();
  const nq = $('#n-cuesta'), mq = mCuesta = queda || m, rg = entreCuanto(mq), pq = ids.every(id => !mq[id] || S.precio[id]) && ids.reduce((a, id) => a + (mq[id] || 0) * (S.precio[id] || 0), 0); if (nq) nq.textContent = pq ? t('cuestasuyo', dinero(pq)) : rg ? t('cuestamas', dinero(Math.floor(rg.a / rg.paso) * rg.paso)) : t('cuantocuesta');
  avisarFalta(); const p = K.puestos(T()), j = T(), c = $('#n-caben'), al = $('#n-alta'); if (c) c.textContent = p.puertas < j.puertas || p.ventanas < j.ventanas ? t('caben', p.puertas, p.ventanas) : '';
  const cv = $('#c-vent'), na = $('#n-atras'); if (cv) { cv.hidden = !j.ventanas; $('#c-puer').hidden = !j.puertas; $('#c-puer .rot').textContent = t(j.puertas > 1 ? 'puerde1' : 'puerde'); const v = K.vanos(j), n = [...v.c, ...v.d].length; na.textContent = n ? t(n === 1 ? 'atras1' : 'atras', n) : ''; }
  const pg = $('#n-pegado'); if (pg) pg.textContent = j.pegado ? t('pegado2') : '';
  const ca = $('#c-alta'); if (ca) ca.hidden = !!j.techo;
  if (al) al.textContent = j.techo || j.alta ? t('alta', num(j.alto + K.subida(j))) + (techoLargo(j) ? ' ' + t('techolargo') : '') : '';
  for (const li of u.children) { const id = li.dataset.id; li.className = me[id] ? 'ej' : ''; const n = queda ? queda[id] || 0 : m[id], b = li.querySelector('b'), h = !n ? icono('visto') : `${cantidad(id, n)}<i> ${unidad(id, n)}</i>`; if (b.dataset.h !== h) { b.className = n > 999 ? 'mil' : ''; b.innerHTML = b.dataset.h = h; } }
}
function encajar() {
  const z = app.querySelector('.plano'); if (!z) return; const a = { ...QC }, n = K.encuadreCuarto(T(), z.clientWidth, z.clientHeight), yo = ++vezC, t0 = performance.now(); etapa = 4; if (quieto()) { QC = n; trazarCuarto(); return; }
  const f = h => { if (yo !== vezC || !z.isConnected) return; const k = Math.min(1, Math.max(0, h - t0) / 320), s = 1 - (1 - k) ** 3; for (const q in n) QC[q] = a[q] + (n[q] - a[q]) * s; trazarCuarto(); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
function ponerTiras() {
  for (const b of app.querySelectorAll('.tira')) {
    const k = b.dataset.k; let d = null, movio = false, v0 = 0;
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); vezC++; etapa = 4; S.visto = true; app.querySelector('.muestra')?.classList.remove('muestra'); trazarCuarto(); d = { x: e.clientX, y: e.clientY, v: T()[k] }; v0 = d.v; movio = false; };
    b.onpointermove = e => {
      if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!movio && Math.hypot(dx, dy) < 7) return; movio = true; b.classList.add('jala');
      const paso = k === 'alto' ? 0.2 : 0.1, v = d.v + (k === 'largo' ? dx * 0.866 + dy * 0.5 : k === 'ancho' ? dx * 0.866 - dy * 0.5 : -dy) * 0.6 / QC.e, antes = T()[k], f0 = K.punto(QC, T().largo, T().ancho); ponerC(k, Math.round(v / paso) * paso); if (T()[k] === antes) return;
      if (k === 'ancho') { const f1 = K.punto(QC, T().largo, T().ancho); QC.x0 += f0[0] - f1[0]; QC.y0 += f0[1] - f1[1]; } navigator.vibrate?.(4); mosaico(); trazarCuarto();
    };
    b.onpointerup = b.onpointercancel = () => { if (!d) return; d = null; b.classList.remove('jala'); if (movio) { guardar(); encajar(); if (enlazado() && T()[k] !== v0) { const v1 = v0; aviso(t('cambiomed', t(k), met(v1), met(T()[k])), t('deshacer'), () => { if (S.activo !== 'cuarto') return; ponerC(k, v1); mosaico(); guardar(); encajar(); }); } } };
    b.onclick = () => { if (!movio) hojaMedidas(k); };
    b.onkeydown = e => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!s) return; e.preventDefault(); ponerC(k, T()[k] + s * (k === 'alto' ? 0.2 : 0.1)); mosaico(); guardar(); encajar(); };
  }
}
// Las medidas que se escriben en cada trabajo
const ladosDe = () => (S.activo === 'cuarto' ? ['largo', 'ancho', 'alto'] : ['largo', S.activo === 'pared' || S.activo === 'repello' ? 'alto' : 'ancho']);
function hojaMedidas(k) { const j = T(); if (S.uni) { hojaVaras(S.uni, k); return; } abrir(`<div class="tresm">${['largo', 'ancho', 'alto'].map(q => campo(q, j[q].toFixed(2), 'm', q === 'alto' ? 0.2 : 0.1)).join('')}</div>${j.techo ? `<p class="nota">${t('caeancho')}</p>` : ''}<button class="pri" data-a="cerrar">${t('listo')}</button><button class="enl" data-a="varas">${t('envaras')}</button>`, t('mide')); $(`#hoja #c-${k}`).focus(); }
// Mucha gente mide en varas o en pies: se escribe así y la app lo pasa a metros
function hojaVaras(u = 'vara', foc = 'largo') {
  S.uni = u === 'metro' ? '' : u;
  const q = u === 'metro' ? 1 : u === 'vara' ? VARA : 0.3048, j = T(); hoja.innerHTML = '';
  abrir(`<div class="ops" role="group">${['metro', 'vara', 'pie'].map(v => `<button data-a="varas" data-v="${v}" aria-pressed="${v === u}"><b>${t('m_' + v)}</b></button>`).join('')}</div>${q === 1 ? '' : `<p class="nota">${t('una_' + u)}</p>`}<div class="tresm">${ladosDe().map(k => `<div class="campo"><label for="v-${k}">${t(k === 'ancho' && S.activo === 'techo' ? 'caida' : k)}</label><div class="caja sola"><input id="v-${k}" data-vara="${k}" data-u="${q}" inputmode="decimal" autocomplete="off" enterkeyhint="next" value="${q === 1 ? j[k].toFixed(2) : num(j[k] / q, 1)}"><i>${t('m_' + u).toLowerCase()}</i></div><small class="dicho equi" role="status">${q === 1 ? '' : `= ${met(j[k])} m`}</small></div>`).join('')}</div><div class="fila pega"><button class="pri" data-a="ponvaras">${t('listo')}</button></div>`, t('mide')); $('#v-' + foc).focus();
}

const enSuUnidad = () => { const u = S.uni; if (!u || u === 'metro') return t('envaras'); const q = u === 'vara' ? VARA : 0.3048; return `${ladosDe().map(k => num(T()[k] / q, 1)).join(' × ')} ${t('m_' + u).toLowerCase()} · ${t('cambiar')}`; };
const enMetros = i => { const conU = /(var|vr|pie|ft|feet|foot|met|mt|cm|cent|\dm|\d m\b)/i.test(i.value), r0 = leer(i.value, conU || i.dataset.u === '1' ? i.dataset.vara : ''), r = r0 && conU && i.dataset.u !== '1' ? { v: r0.v / i.dataset.u } : r0, [a, b] = limite(T(), i.dataset.vara); if (!r) return null; const v = r.v * i.dataset.u; return { v: +Math.min(b, Math.max(a, v)).toFixed(2), txt: v < a ? t('minimo', num(a)) : v > b + 0.005 ? t('maximo', num(b)) : '' }; };
function ponerVaras() {
  let hubo = false; for (const i of hoja.querySelectorAll('[data-vara]')) if (i.dataset.mio) { const q = enMetros(i); if (!q) { dicho = t('sigueigual', `${t(i.dataset.vara)}: ${met(T()[i.dataset.vara])} m`); continue; } T()[i.dataset.vara] = q.v; if (S.activo === 'cuarto') T().medida = true; hubo = true; }
  if (hubo) { ps = null; prog = 1; cambio(); if (vista === 'calcular' || S.activo !== 'cuarto') llenar(); }
}

// Con letra muy grande los letreros chocarían: entonces pasan a una cuadrícula debajo del dibujo.
function acomodar() {
  const o = app.querySelector('.obra3'); if (!o) return; o.classList.remove('abajo'); const w = o.clientWidth;
  const r = [...o.querySelectorAll('button b')].map(b => b.getBoundingClientRect()), x0 = o.getBoundingClientRect().left;
  if (r.some((a, i) => a.left < x0 + 4 || a.right > x0 + w - 4 || r.some((b, k) => k > i && a.left < b.right + 2 && b.left < a.right + 2 && a.top < b.bottom + 2 && b.top < a.bottom + 2))) o.classList.add('abajo');
}
function pintarCalcular() {
  app.innerHTML = `${vista === 'inicio' ? cima() : cabeza(t(S.activo === 'columna' ? 'q_' + (T().que || 'columna') : S.activo))}
  <section class="obra"><div class="lienzo"><canvas></canvas><div class="vanos"></div>
    <button class="asa" aria-label="${t('hilo')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M10.500 7H17v6.500M13.500 17H7v-6.500"/></svg></button></div>
    ${S.jalo || S.activo === 'columna' ? '' : `<p class="pista${C.NUEVO[S.activo]().alto ? '' : ' clara'}">${t('hilo')}</p>`}</section>
  ${enlazado() ? `<p class="jale">${t('solo')}${enlazado().n > 1 ? ' ' + t('sonvarios', enlazado().n) : ''}</p>` : T().para && S.lista.some(b => b.id === T().para) ? `<p class="jale">${t('parade', corta(S.lista.find(b => b.id === T().para)))}</p>` : ''}<section class="campos medidas"></section>
  <section class="compra"><h2>${t(compras().length ? 'lleva' : 'comprar')}</h2><div class="cifra" aria-live="polite"></div><p class="nota" id="n-merma"></p><p class="nota" id="n-lista"></p><div class="resto"></div></section><section class="campos otras"></section>
  ${barra()}`;
  cuadro = app.querySelector('canvas'); ponerAsa(); campos(); medir(); resultado(); animar(true);
}
const campo = (k, valor, uni, paso, rotulo = t(k)) => `<div class="campo"><label for="c-${k}">${rotulo}</label><div class="num"><button data-a="paso" data-k="${k}" data-v="${-paso}" aria-label="${t('menos')}: ${rotulo}">${icono('menos')}</button><span class="caja"><input id="c-${k}" data-k="${k}" placeholder="0" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${valor}"><i>${uni}</i></span><button data-a="paso" data-k="${k}" data-v="${paso}" aria-label="${t('mas')}: ${rotulo}">${icono('mas')}</button></div></div>`;
const opciones = (k, ls, actual) => `<div class="ops${ls.length > 4 ? ' tres' : ''}" role="group">${ls.map(([v, n, s]) => `<button data-a="pon" data-k="${k}" data-v="${v}" aria-pressed="${String(v) === String(actual)}"><b>${n}</b>${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`;
const prop = m => C.MEZCLAS[m].partes.join(':');
const mezclas = ls => `<fieldset><legend>${t('proporcion')} <small>${t(ls[0][0] === 'm' ? 'pr3' : 'pr4')}</small></legend>${opciones('mezcla', ls.map(m => [m, prop(m), t('k_' + m)]), T().mezcla)}</fieldset>`;
const varillas = (k, desde = 0) => opciones(k, [['', t('sin')], ...['v2', 'v3', 'v4', 'v5', 'v6'].slice(desde).map(v => [v, PULG[v]])], T()[k]);
let abierto = false;
const sumadas = () => (T().que === 'cimiento' && S.sumo ? S.lista.find(x => x.id === S.sumo && x.id === T().para && x.t.bajo) : null);
function campos() {
  const j = T(), m = (k, p = 0.1, r) => campo(k, j[k].toFixed(2), 'm', p, r); let med, ver = [], mas = [];
  if (S.activo === 'pared') {
    med = `<div class="par">${m('largo')}${m('alto', 0.2)}</div><p class="nota" id="n-corte"></p>${S.ed.pared ? '' : `<button class="enl" data-a="solorep">${t('solorep')}</button>`}`;
    ver = [`<div class="fila"><button data-a="vano" data-v="puerta">${icono('mas')}${t('puerta')}</button><button data-a="vano" data-v="ventana">${icono('mas')}${t('ventana')}</button></div><div class="puestos" id="n-puestos"></div><p class="nota ojo2" id="n-vanos" role="status"></p>`,
      `<fieldset><legend>${t('tipoblock')}</legend>${opciones('block', ['b14', 'b19', 'b9'].map(b => [b, { b14: '14 cm', b19: '19 cm', b9: '9 cm' }[b]]), j.block)}${j.block === 'b9' ? `<p class="nota">${t('nocarga')}</p>` : ''}</fieldset>`,
      `${campo('bajo', j.bajo || 0, '', 1)}<p class="nota" id="n-bajo"></p>`, `<div class="faltas"></div><button class="enl" data-a="repellar">${t('repellarla')}</button>`];
    mas = [mezclas(['m13', 'm14']), `<label class="sino"><input type="checkbox" data-c="medios" ${j.medios ? 'checked' : ''}><span></span>${t('medios')}</label>`];
  } else if (S.activo === 'piso') {
    med = `<div class="par">${m('largo')}${m('ancho')}${campo('grueso', num(j.grueso), 'cm', 1)}</div><p class="nota">${t('gruesoej')}</p>`;
    ver = [`<fieldset><legend>${t('hierrop')}</legend><p class="nota">${t('hierrot')}</p>${varillas('varilla')}${j.varilla ? campo('cada', j.cada || '', 'cm', 5) : ''}${j.varilla ? campo('traslape', j.traslape || 0, 'cm', 5) + `<p class="nota">${t('traslape0')}</p>` : ''}</fieldset>`]; mas = [mezclas(['c123', 'c122', 'c133'])];
  } else if (S.activo === 'columna') {
    med = `${opciones('que', ['columna', 'solera', 'cimiento'].map(q => [q, t('q_' + q)]), j.que || 'columna')}<p class="nota">${t(S.mio?.[j.que || 'columna'] ? 'comoantes' : 'ejemplo')}</p><div class="par">${campo('a', j.a, 'cm', 1, t((j.que || 'columna') === 'columna' ? 'alolargo' : 'ancho'))}${campo('b', j.b, 'cm', 1, t((j.que || 'columna') === 'columna' ? 'gruesopared' : 'alto'))}</div><div class="par">${m('largo', 0.1, t((j.que || 'columna') === 'columna' ? 'alto' : 'largo'))}${campo('piezas', j.piezas, '', 1)}</div>`;
    ver = [`<fieldset><legend>${t('hierrop')}</legend><p class="nota">${t('hierrot')}</p>${varillas('varilla', 1)}${j.varilla ? campo('varillas', j.varillas || '', '', 1, t('cuantas')) : ''}${j.varilla ? campo('traslape', j.traslape || 0, 'cm', 5) + `<p class="nota">${t('traslape0')}</p>` : ''}</fieldset><fieldset><legend>${t('estribo')}</legend>${varillas('estribo').replace(/<button[^>]*data-v="v[456]"[\s\S]*?<\/button>/g, '')}${j.estribo ? `${j.que === 'cimiento' ? opciones('forma', [['recto', t('recto')], ['cerrado', t('cerrado')]], j.forma || 'recto') : ''}${campo('cada', j.cada || '', 'cm', 1, t('estribocada'))}<p class="nota" id="n-estribo"></p>` : ''}</fieldset>${sumadas() ? `<p class="nota ojo2">${t('sumobajo', sumadas().t.bajo, conUnidad(sumadas().t.block, hilada(sumadas().t) * sumadas().t.bajo))} <button class="enl" data-a="sinbajo">${t('quitar')}</button></p>` : ''}<label class="sino"><input type="checkbox" data-c="mia" ${j.vio ? 'checked' : ''}><span></span>${t('mia')}</label>`]; mas = [mezclas(['c122', 'c123'])];
  } else if (S.activo === 'techo') {
    med = `<div class="par">${m('largo')}${m('ancho', 0.1, t('caida'))}</div><p class="nota">${t('techonota')}</p>`;
    ver = [`<fieldset><legend>${t('lamina')}</legend>${opciones('lamina', ['ond', 'aca'].map(l => [l, t(l), t('util', C.LAMINAS[l].util * 100)]), j.lamina)}</fieldset>`]; mas = [campo('cada', j.cada, 'cm', 5, t('costanera'))];
  } else if (S.activo === 'repello') {
    med = `<div class="par">${m('largo')}${m('alto')}</div><fieldset><legend>${t('caras')}</legend>${opciones('caras', [[1, t('uno')], [2, t('dos')]], j.caras)}</fieldset>`;
    ver = [`${campo('sinRepello', num(j.sinRepello || 0), 'm²', 0.5, t('sinrepello'))}<div class="fila otrobase">${[['puerta', 1.89], ['ventana', 1.2]].map(([q, n]) => `<button data-a="paso" data-k="sinRepello" data-v="${n}">${icono('mas')}${t('una' + q)}</button>`).join('')}</div><p class="nota">${t('unapv')}</p>`]; mas = [campo('grueso', num(j.grueso), 'cm', 0.5), mezclas(['m14', 'm13', 'm15'])];
  } else { med = `<div class="par">${m('largo')}${m('ancho')}</div>`; ver = [`<fieldset><legend>${t('pieza')}</legend>${opciones('pieza', [30, 45, 60].map(p => [p, `${p} × ${p}`, 'cm']), j.pieza)}</fieldset>`, `<div class="campo"><label for="c-caja">${t('t_caja')}</label><div class="caja sola"><input id="c-caja" data-esp="caja" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${esp().caja || ''}"><i>m²</i></div><p class="nota">${t('cajaej')}</p></div>`]; med += `<p class="nota" id="n-piezas"></p>`; }
  app.querySelector('.medidas').innerHTML = `<h2>${t('mide')}</h2>${med}${S.activo === 'columna' ? '' : `<button class="enl" data-a="varas">${enSuUnidad()}</button>`}`;
  app.querySelector('.otras').innerHTML = `${ver.join('')}${mas.length ? `<details ${abierto ? 'open' : ''}><summary>${t('masop')}${icono('abajo')}</summary>${mas.join('')}</details>` : ''}<button class="enl" data-a="como">${t('como')}</button>`;
}
function principal(m) { return S.activo === 'pared' ? j0(m, T().block) : S.activo === 'ceramica' ? 'ceramica' : S.activo === 'techo' ? C.ORDEN.find(id => esLam(id) && m[id]) : 'cemento'; }
const j0 = (m, b) => (m[b] ? b : b + 'm');
const renglon = (id, n) => id === 'ceramica' && cajasDe(n) ? `${foto(id)}<span>${nom(id)}<small>${soloUnidad(id, n)}</small></span><p><b>${cajasDe(n)}</b> <i>${enCajas(n)}</i></p>` : `${foto(id)}<span>${nom(id)}</span><p><b>${cantidad(id, n)}</b> <i>${unidad(id, n)}</i></p>`;
function resultado() {
  const bv = app.querySelector('.medidas [data-a=varas]'); if (bv) bv.textContent = enSuUnidad();
  const j = T(), { m, d } = C.calcular(j), p = principal(m), cif = app.querySelector('.cifra'); if (!cif) return;
  const n = C.comprar(p, m[p] || 0); cif.innerHTML = renglon(p, n).replace('<b>', '<strong>').replace('</b>', '</strong>');
  app.querySelector('.resto').innerHTML = C.ORDEN.filter(id => m[id] && id !== p).map(id => `<div>${renglon(id, C.comprar(id, m[id]))}</div>`).join('');
  const nm = $('#n-merma'), k0 = { pared: 'block', piso: 'concreto', columna: 'concreto', repello: 'repello', ceramica: 'ceramica', techo: 'techo' }[S.activo], q0 = j.merma ?? C.MERMA[k0]; if (nm) nm.textContent = q0 ? t(S.activo === 'ceramica' ? 'yaextrac' : S.activo === 'techo' ? 'yaextrat' : 'yaextra', q0, num(d.area || 0)) : '';
  if (nm && S.activo === 'pared' && j.vanos.length === 1) { const mx = segunVano(j); if (mx > n) nm.textContent += ' ' + t('segunvano', cantidad(p, mx), t(j.vanos[0].y > 0 ? 'ventana' : 'puerta').toLowerCase()); }
  const nl = $('#n-lista'), h = S.activo === 'pared' && enlazado() && descuenta(conjunto()) ? huecos(conjunto())[p] || 0 : 0; if (nl) nl.textContent = h ? t('enlista', cantidad(p, cuenta(conjunto())[p] || 0), h) : '';
  avisarFalta(); const pu = $('#n-puestos'); if (pu) pu.innerHTML = (j.vanos || []).map((v, i) => `<button data-a="editavano" data-v="${i}">${t(v.y > 0 ? 'ventana' : 'puerta')} ${met(v.ancho)} × ${met(v.alto)} m<u>${t('cambiar')}</u></button>`).join(''); const nv = $('#n-vanos'); if (nv) nv.innerHTML = j.fuera?.length ? `${t('nocaben', j.fuera.length)} <button class="enl" data-a="nofuera">${t('quitar')}</button>` : '';
  const ne = $('#n-estribo'); if (ne) ne.textContent = d.estribos ? t('largoestribo', d.estribos, Math.round(d.estriboM * 100)) : '';
  const np = $('#n-piezas'); if (np) np.innerHTML = `${t('sonpiezas', miles(Math.ceil(n / (j.pieza / 100) ** 2 - 1e-6)), `${j.pieza} × ${j.pieza}`)}${esp().caja ? '' : ` <button class="enl" data-a="porcaja">${t('ircaja')}</button>`}`;
  const nc = $('#n-corte'); if (nc) nc.textContent = d.cortado ? t('corte', (Math.floor(j.alto / 0.2 + 1e-6) * 0.2).toFixed(2), (Math.ceil(j.alto / 0.2 - 1e-6) * 0.2).toFixed(2)) : '';
}
// Los cortes cambian según dónde quede la puerta: si aún no se sabe, se dice hasta cuántos blocks pueden ser
let segunK = '', segunN = 0;
function segunVano(j) {
  const v = j.vanos[0], k = JSON.stringify([j.largo, j.alto, j.block, j.medios, j.bajo, j.merma, v.ancho, v.alto, v.y]); if (k === segunK) return segunN; segunK = k; segunN = 0; const fin = j.largo - v.ancho, paso = Math.max(0.1, fin / 30), id = j.block;
  for (let x = 0; x <= fin + 1e-6; x += paso) { const m = C.calcular({ ...j, vanos: [{ ...v, x: +x.toFixed(2) }] }).m; segunN = Math.max(segunN, C.comprar(id, m[id] || 0)); } return segunN;
}
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function medir() {
  if (!cuadro) return; const r = cuadro.parentElement.getBoundingClientRect(), k = Math.min(3, devicePixelRatio || 1);
  if (!r.width) return; cuadro.width = r.width * k; cuadro.height = r.height * k; cuadro.getContext('2d').setTransform(k, 0, 0, k, 0, 0); Q = encuadre(T(), r.width, r.height);
}
function trazar() {
  if (!cuadro?.isConnected || !Q || S.activo === 'cuarto') return; const r = cuadro.parentElement, W = r.clientWidth, H = r.clientHeight;
  dibujar(cuadro.getContext('2d'), W, H, T(), Q, { prog, vibra });
  const a = asa(T(), Q), b = app.querySelector('.asa'); b.hidden = !a; if (a) b.style.transform = `translate(${Math.min(W - 24, Math.max(24, a[0] + (S.activo === 'pared' || S.activo === 'repello' ? 13 : 0)))}px,${Math.min(H - 22, Math.max(22, a[1] - 3))}px)`;
  const v = app.querySelector('.vanos'); if (S.activo !== 'pared') { v.innerHTML = ''; return; }
  const vs = T().vanos; if (v.children.length !== vs.length) v.innerHTML = vs.map((x, i) => `<button data-i="${i}" aria-label="${t('mover', t(x.y > 0 ? 'ventana' : 'puerta'))}"></button>`).join('');
  vs.forEach((x, i) => { v.children[i].style.cssText = `left:${Q.x0 + x.x * Q.e}px;top:${Q.y0 - (x.y + x.alto) * Q.e}px;width:${x.ancho * Q.e}px;height:${x.alto * Q.e}px`; });
}
let vez = 0;
function animar(desde0) {
  const yo = ++vez; if (quieto()) { prog = 1; vibra = 0; trazar(); return; } const t0 = performance.now(); if (desde0) prog = 0;
  const f = h => { if (yo !== vez || !cuadro?.isConnected) return; const s = Math.max(0, h - t0) / 1000; if (desde0) prog = Math.min(1, s / 1.5); vibra = desde0 ? Math.max(0, s - 1.5) : s; trazar(); if (s < (desde0 ? 2.5 : 1)) requestAnimationFrame(f); else { vibra = 0; trazar(); } }; requestAnimationFrame(f);
}
const acotar = (k, v) => { const [a, b] = LIM[k] || [0, 1e4]; return Math.min(b, Math.max(a, v)); };
// Lo que la persona pidió no se pierde si la pared se achica un momento: solo se calcula lo que cabe
function ajustarVanos() {
  const j = T(); if (!j.vanos) return; j.pide ??= structuredClone(j.vanos); j.vanos = []; j.fuera = [];
  for (const p of j.pide) {
    const al = +Math.min(p.alto, p.y > 0 ? j.alto - 0.2 : j.alto).toFixed(2), v = { ...p, alto: al >= 0.3 ? al : p.alto, y: p.y > 0 ? Math.min(p.y, +(j.alto - al).toFixed(2)) : 0 }, libre = x => x >= 0 && x + v.ancho <= j.largo + 1e-6 && j.vanos.every(o => x + v.ancho <= o.x + 1e-6 || x >= o.x + o.ancho - 1e-6); let x = Math.min(p.x, j.largo - v.ancho);
    if (!libre(x)) { x = null; for (let q = 0; q + v.ancho <= j.largo + 1e-6; q += 0.05) if (libre(q)) { x = q; break; } }
    if (x === null || v.y < 0 || v.y + v.alto > j.alto + 1e-6) j.fuera.push(p); else { v.x = +x.toFixed(2); j.vanos.push(v); }
  }
}
const pedir = () => { const j = T(); if (j.vanos) j.pide = [...j.vanos.map(v => ({ ...v })), ...(j.fuera || [])]; };
let srBien = 0;
function cambio(re = true) { tocado = true; if (S.activo === 'cuarto') { const j = T(); j.bajo = Math.min(10, Math.max(0, Math.round(j.bajo || 0))); j.puertas = Math.min(9, Math.max(0, Math.round(j.puertas))); j.ventanas = Math.min(9, Math.max(0, Math.round(j.ventanas))); ps = null; guardar(); mosaico(); encajar(); return; } if (S.activo === 'repello' && T().sinRepello > T().largo * T().alto - 1e-6) { const ar = T().largo * T().alto; T().sinRepello = srBien < ar - 1e-6 ? srBien : 0; const z = $('#c-sinRepello'); if (z) z.value = num(T().sinRepello); aviso(t(T().sinRepello ? 'sindesc2' : 'sindesc', num(T().sinRepello))); } if (S.activo === 'repello' && document.activeElement?.id !== 'c-sinRepello') srBien = T().sinRepello || 0; const f0 = T().fuera?.length || 0; ajustarVanos(); if ((T().fuera?.length || 0) > f0) aviso(t('nocaben', T().fuera.length)); guardar(); if (re) medir(); resultado(); animar(false); }

function ponerAsa() {
  const b = app.querySelector('.asa'), L = app.querySelector('.lienzo'); let d = null;
  const segundo = () => (S.activo === 'pared' || S.activo === 'repello' ? 'alto' : 'ancho');
  b.onpointerdown = e => { b.setPointerCapture(e.pointerId); d = { x: e.clientX, y: e.clientY, l: T().largo, a: T()[segundo()] }; b.classList.add('jala'); prog = 1; };
  b.onpointermove = e => {
    if (!d) return; const dx = (e.clientX - d.x) / Q.e, dy = (e.clientY - d.y) / Q.e, j = T(), k = segundo(); let l, a;
    if (k === 'alto') { l = d.l + dx; a = d.a - dy; } else { const u = dx / 1.732 + dy, w = dy - dx / 1.732; l = d.l + u; a = d.a + w; }
    const r = L.getBoundingClientRect(), max = k === 'alto' ? (r.width - Q.x0 - 14) / Q.e : 60, maxA = k === 'alto' ? (Q.y0 - 20) / Q.e : 60;
    l = acotar('largo', Math.min(max, Math.round(l * 10) / 10)); a = acotar(k, Math.min(maxA, Math.round(a / (S.activo === 'pared' ? 0.2 : 0.1)) * (S.activo === 'pared' ? 0.2 : 0.1)));
    l = +l.toFixed(2); a = +a.toFixed(2); if (l === j.largo && a === j[k]) return; j.largo = l; j[k] = a; ajustarVanos(); navigator.vibrate?.(4); resultado(); trazar(); llenar();
  };
  b.onpointerup = b.onpointercancel = () => { if (!d) return; d = null; b.classList.remove('jala'); if (!S.jalo) { S.jalo = true; app.querySelector('.pista')?.remove(); } cambio(); };
  b.onkeydown = e => { const m = { ArrowRight: ['largo', 0.1], ArrowLeft: ['largo', -0.1], ArrowUp: [segundo(), 0.2], ArrowDown: [segundo(), -0.2] }[e.key]; if (!m) return; e.preventDefault(); T()[m[0]] = +acotar(m[0], T()[m[0]] + m[1]).toFixed(2); llenar(); cambio(); };
  const vs = app.querySelector('.vanos'); let v = null;
  vs.onpointerdown = e => { const x = e.target.closest('button'); if (!x) return; x.setPointerCapture(e.pointerId); v = { i: +x.dataset.i, x: e.clientX, x0: T().vanos[x.dataset.i].x, m: 0 }; };
  vs.onpointermove = e => { if (!v) return; const o = T().vanos[v.i], dx = e.clientX - v.x; v.m = Math.max(v.m, Math.abs(dx)); if (v.m < 6) return; o.x = +Math.min(T().largo - o.ancho, Math.max(0, Math.round((v.x0 + dx / Q.e) * 20) / 20)).toFixed(2); resultado(); trazar(); };
  vs.onpointerup = () => { if (v && v.m >= 6) { pedir(); cambio(false); } };
  vs.onclick = e => { const x = e.target.closest('button'); if (x && !(v && v.m >= 6)) hojaVano(+x.dataset.i); v = null; };
}
function llenar() { for (const i of app.querySelectorAll('.campos input[data-k]')) if (i !== document.activeElement) { const v = T()[i.dataset.k]; i.value = ['largo', 'alto', 'ancho'].includes(i.dataset.k) ? v.toFixed(2) : num(v || 0); } }
// 250 en una medida en metros casi siempre quiso decir centímetros
const VARA = 0.8359; // la vara guatemalteca, en metros
export function leer(txt, k) {
  // Como lo escribe la gente: 3,5 · 3½ · 3 1/2 · 3 y medio · 3.5 m · 350 cm · 1,234.50 · 1.234,50 · Q45
  let x = String(txt).trim().toLowerCase().replace(/^q\s*/, '').replace(/\s*½/, ' 1/2').replace(/\s*¼/, ' 1/4').replace(/\s*¾/, ' 3/4').replace(/\s+(y|and)\s+(medio|media|a half|half)\b/, ' 1/2').replace(/\s*반$/, ' 1/2').trim(), v, cm = false;
  const viejas = k && x.match(/^(.*?)\s*(varas?|vrs?|pies?|ft|feet|foot)\.?(\s+y\s+medi[oa])?$/); if (viejas) { const r = leer(viejas[1] + (viejas[3] ? ' 1/2' : ''), ''), q = /^v/.test(viejas[2]) ? VARA : 0.3048; return r && ['largo', 'alto', 'ancho', 'medida'].includes(k) ? { v: r.v * q, cm: 'otra' } : null; }
  if (!k) x = x.replace(/^([\d.,\/ ]*\d)\s*[a-záéíóúñ가-힣]+[²³23]?\.?$/, '$1').trim();
  const uni = x.match(/\s*(cm|cent[a-zí]*|m|mts?|mets?|metros?|meters?|미터|센티)\.?$/); if (uni && k) { x = x.slice(0, uni.index).trim(); cm = /^(c|센)/.test(uni[1]); }
  x = x.replace(/(\d)\s*([.,])\s*(?=\d)/g, '$1$2'); x = x.replace(/^(\d+)\s*(?:m|mts?|metros?)\.?\s*(?:con\s+)?(\d{2})$/, '$1.$2'); if (['largo', 'alto', 'ancho', 'medida', 'x'].includes(k)) x = x.replace(/^(\d{1,2})\s+(\d{2})$/, '$1.$2'); const fr = x.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/);
  if (fr) v = +(fr[1] || 0) + (+fr[3] ? fr[2] / fr[3] : NaN);
  else {
    x = x.replace(/^(\d{1,3})((?: \d{3})+)(?=$|[.,])/, q => q.replace(/ /g, '')); const a = x.lastIndexOf('.'), b = x.lastIndexOf(','), sep = x.replace(/[^.,]/g, '');
    // Los miles van de tres en tres: «4.3.7» o «1.2250» son un error al teclear, no un número
    if (a >= 0 && b >= 0) x = (a > b ? /^\d{1,3}(,\d{3})+\.\d*$/ : /^\d{1,3}(\.\d{3})+,\d*$/).test(x) ? x.replace(a > b ? /,/g : /\./g, '').replace(',', '.') : ''; else if (sep.length > 1) x = /^\d{1,3}(?:(?:\.\d{3})+|(?:,\d{3})+)$/.test(x) ? x.replace(/[.,]/g, '') : ''; else if (!k && /[.,]\d{4,}$/.test(x)) x = ''; else if (!k && (typeof S !== 'undefined' && S.pais === 'gt' ? /^[1-9]\d{0,2},\d{3}$/ : /^[1-9]\d{0,2}[.,]\d{3}$/).test(x)) x = x.replace(/[.,]/, ''); else x = x.replace(',', '.');
    v = /^(\d+\.?\d*|\.\d+)$/.test(x) ? parseFloat(x) : NaN;
  }
  if (!Number.isFinite(v)) return null; if (['a', 'b', 'traslape'].includes(k) && v > 0 && v < 1) return { v: +(v * 100).toFixed(1), cm: 'encm' }; const m = ['largo', 'alto', 'ancho', 'medida', 'x'].includes(k); if (m && (cm || v >= 100)) { v /= 100; cm = true; } else cm = false; return { v, cm };
}
// En dinero nadie escribe milésimas: 12.000 son doce mil
const leerQ = x => leer(/^\s*q?\s*[1-9]\d{0,2}(\.\d{3})+\s*$/i.test(x) ? x.replace(/\./g, '') : x, '');
// Si la medida se tiene que cambiar, se dice por qué junto al campo
let dicho = '';
function decir(i, txt) { const c = i.closest('.campo'); if (!c) return; let n = c.querySelector('.dicho'); if (!n) { n = document.createElement('small'); n.className = 'dicho'; n.setAttribute('role', 'status'); c.append(n); } n.textContent = txt; dicho = hoja.contains(i) ? txt : ''; }

// ---------- Hojas ----------
let foco = null;
function abrir(html, titulo) { cerrando = 0; dicho = ''; $('#aviso').className = ''; foco = document.activeElement; hoja.innerHTML = `<div class="velo" data-a="cerrar"></div><div class="papel" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><div class="tit"><h2>${titulo}</h2><button class="ic" data-a="cerrar" aria-label="${t('listo')}">${icono('cerrar')}</button></div>${html}</div>`; hoja.className = 'abierta'; if (history.state?.hoja !== 1) history.pushState({ hoja: 1 }, ''); hoja.querySelector('.papel').tabIndex = -1; hoja.querySelector('.papel').focus(); }
// Dos toques seguidos en cerrar no regresan dos pantallas
let cerrando = 0;
const cerrar = () => { if (!hoja.className || Date.now() - cerrando < 400) return; cerrando = Date.now(); history.back(); };
// Si sale sin agregar lo que escribió, se le avisa y se agrega con un toque
function sinAgregar() {
  if (hoja.className || vista !== 'calcular' || !tocado || enlazado()) return; const j = structuredClone(T()), que = t(j.tipo === 'columna' ? 'q_' + (j.que || 'columna') : j.tipo); tocado = false;
  setTimeout(() => aviso(t('sinagregar', que), t('agregarlo'), () => { S.lista.push({ id: Date.now().toString(36) + S.lista.length, n: 1, t: j }); guardar(); pintar(); }), 60);
}
// Mirar las medidas no es pedir la lista: si solo miró, no queda guardada
let provisional = '', dePaso = '';
function sinMirar() {
  if (dePaso && vista === 'calcular' && S.activo === 'columna') { const id = dePaso; dePaso = ''; if (!tocado && !S.lista.some(x => x.t.para === id)) { S.lista = S.lista.filter(x => x.id !== id); for (const k of ['cuarto', 'pared']) if (S.ed[k] === id) delete S.ed[k]; guardar(); } }
  const id = provisional; provisional = ''; if (!id || !S.lista.some(x => x.id === id) || S.lista.some(x => x.t.para === id && x.t.vio)) return; S.lista = S.lista.filter(x => x.id !== id && x.t.para !== id); delete S.ed.cuarto; guardar(); quieroScroll(); }
// Lo marcado que se abrió para cambiar vuelve si se cierra sin anotar nada
let pendiente = null;
addEventListener('popstate', () => { pendiente?.(); pendiente = null; if (hoja.querySelector('[data-vara]')) ponerVaras(); sinMirar(); sinAgregar(); if (hoja.className) { if (deEnviar && hoja.querySelector('#c-lugar')) setTimeout(enviar, 0); deEnviar = false; hoja.className = ''; hoja.innerHTML = ''; foco?.focus?.(); if (dicho) { aviso(dicho); dicho = ''; } } else if (vuelta && vista !== 'lista') { vuelta = false; history.pushState({ v: 'lista' }, ''); ir('lista', false); } else if (vista === 'lista' && S.verPide) { history.pushState({ v: 'lista' }, ''); dejarComparar(); guardar(); pintar(); } else if (vista !== 'inicio') ir('inicio', false); });
let quiso = null; // dónde estaba antes de que un ancho de más la moviera
function hojaVano(i) {
  quiso = T().vanos[i].x; const v = T().vanos[i], f = (k, val, p, r) => campo(k, val.toFixed(2), 'm', p, r).replaceAll('data-k', `data-n="${i}" data-k`);
  abrir(`<div class="par">${f('ancho', v.ancho, 0.1, t('ancho'))}${f('alto', v.alto, 0.1, t('alto'))}</div>${f('x', v.x, 0.1, t('desdeorilla'))}<div class="fila"><button data-a="sinvano" data-v="${i}">${icono('borrar')}${t('quitar')}</button><button class="pri" data-a="cerrar">${t('listo')}</button></div>`, t(v.y > 0 ? 'ventana' : 'puerta'));
}
function hojaComo() {
  // Desde la lista se explica la lista completa, con todos sus trabajos
  const L = vista === 'lista', act = L ? '' : S.activo, k = { pared: 'block', piso: 'concreto', columna: 'concreto', repello: 'repello', ceramica: 'ceramica', techo: 'techo' }[act], g = LENGUAS.indexOf(S.lang), v = T().merma ?? C.MERMA[k];
  const xs = L ? S.lista : conjunto(), sum = L || act === 'cuarto' || act === 'pared' ? cuenta(xs) : null, m = sum ? todo(xs) : C.calcular(T()).m, usa = C.ORDEN.filter(id => m[id] && /cemento|arena|piedrin/.test(id)).map(id => { const n = sum ? sum[id] : C.comprar(id, m[id]); return `<li>${t('usa', t(id), num(m[id], id !== 'cemento' || m[id] < 1 || +m[id].toFixed(1) === Math.floor(m[id]) ? 2 : 1), cantidad(id, n), unidad(id, n))}</li>`; }).join('') + (sum && Object.values(sum).length ? `<li>${t(xs.some(esBase) ? 'redondeo' : 'redondeo0')}</li>` : '');
  const hb = xs.filter(esBase).reduce((a, x) => a + (x.t.bajo || 0) * hilada(x.t) * x.n, 0), bl = sum ? Object.keys(sum).filter(id => /^b\d+$/.test(id)).map(id => { const h = huecos(xs)[id] || 0, con = sum[id] + (descuenta(xs) ? h : 0), ms = new Set(xs.filter(x => esBase(x) && x.t.block === id).map(x => x.t.merma ?? C.MERMA.block)), me = [...ms][0]; if (ms.size > 1) return ''; return `<li><b>${nom(id)}</b><br>${t('cuentablock', num(+(con / C.MODULOM2 / (1 + me / 100)).toFixed(1)), C.MODULOM2, me, miles(con))}${hb ? ' ' + t('cuentabajo', miles(hb)) : ''}${con > sum[id] ? ' ' + t('cuentablock2', miles(h), miles(sum[id])) : ''}</li>`; }).join('') : '';
  const j = T(), dc = act === 'columna' && C.calcular(j).d.sobra, hi = dc ? `<li>${t('cuentahierro', j.varillas * j.piezas, met(j.largo + (j.traslape || 0) / 100), Math.floor(C.VARILLA_M / (j.largo + (j.traslape || 0) / 100) + 1e-6), C.comprar(j.varilla, m[j.varilla] || 0), PULG[j.varilla])}</li>` : '';
  const gr = [...new Set((L ? S.lista.map(x => x.t) : [j]).map(q => (q.tipo === 'repello' ? q.grueso : q.repello ? 1.5 : 0)).filter(Boolean))].map(q => `<li>${t('cuentagrueso', num(q))}</li>`).join('');
  const usos = [...new Set(L ? S.lista.flatMap(x => USA[x.t.tipo]) : USA[act])];
  abrir(`${L && cuantosTrabajos() > 1 ? `<p><b>${t('comotodo', cuantosTrabajos())}</b></p>` : ''}<p class="seguro">${t('seguro')}</p><ul class="fuentes">${bl}${hi}${L ? C.ORDEN.filter(id => /^v\d/.test(id) && sum[id] && desgloseHierro(id)).map(id => `<li><b>${nom(id)}</b> ${t('envarillas')}<br>${desgloseHierro(id)}</li>`).join('') : ''}${usa}${gr}${usos.map(f => F[f]).map(f => `<li>${palabras(f.v[g])}<br>${f.est ? `<em>${t('estimado')}</em>` : `<a href="${f.url}" target="_blank" rel="noopener">${f.de}</a>`}</li>`).join('')}</ul>${L || act === 'cuarto' ? '' : `<fieldset><legend>${t('merma')}</legend><div class="ops tres">${[0, 3, 5, 7, 10, 15].map(n => `<button data-a="merma" data-v="${n}" aria-pressed="${n === v}"><b>${n}%</b></button>`).join('')}</div></fieldset>`}`, t('como'));
}
function hojaAjustes() { abrir(`<fieldset><legend>${t('idioma')}</legend><div class="ops">${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([v, n]) => `<button data-a="lang" data-v="${v}" aria-pressed="${v === S.lang}"><b>${n}</b></button>`).join('')}</div></fieldset><fieldset><legend>${t('pais')}</legend><div class="ops">${['gt', 'otro'].map(v => `<button data-a="pais" data-v="${v}" aria-pressed="${v === S.pais}"><b>${t(v)}</b></button>`).join('')}</div></fieldset><fieldset><legend>${t('pesosaco')}</legend><div class="ops">${C.SACOS.map(v => `<button data-a="saco" data-v="${v}" aria-pressed="${v === S.saco}"><b>${v} kg</b></button>`).join('')}</div></fieldset><p class="seguro">${t('seguro')}</p><button class="enl" data-a="priv">${t('privacidad')}</button><p class="nota">${t('licencias')}</p>`, t('ajustes')); }
let reloj;
function aviso(txt, accion, fn) { const a = $('#aviso'); a.innerHTML = `<span>${txt}</span>${accion ? `<button>${accion}</button>` : ''}`; const ba = app.querySelector('.accion'); a.style.bottom = ba ? ba.offsetHeight + 14 + 'px' : ''; a.className = 've'; yAviso = scrollY; hAviso = Date.now(); if (accion) a.querySelector('button').onclick = () => { a.className = ''; fn(); }; clearTimeout(reloj); reloj = setTimeout(() => { a.className = ''; }, txt === t('quedo') ? 5000 : accion ? 9000 : 2600); }

// ---------- Mezcla ----------
function pintarMezcla() {
  const z = C.tanda(S.mezcla, S.sacos), con = S.mezcla[0] === 'c';
  const fila = (id, n, extra = '') => `<div class="ing"><div><b>${cuarto(n)}</b><span>${t(id)}<small>${n > 0.87 && n < 1.13 ? t('cubeta1') : t('cubetas')}${extra}</small></span></div><div class="cubs">${n ? cubetas(n > 16 ? 1 : Math.round(n * 4) / 4, { arena: 'cubeta', piedrin: 'cubetap', agua: 'agua' }[id]) : ''}</div></div>`;
  const rinde = S.mezcla === 'm13' ? t('r_m13', Math.floor(S.sacos * 100 / C.calcular({ tipo: 'pared', largo: 4, alto: 2, block: 'b14', mezcla: 'm13', vanos: [] }).m.cemento / 5) * 5) : con ? t('r_c', num(z.rinde)) + ' ' + (S.mezcla === 'c122' ? t('r_col', num(z.rinde / 0.0225, 1)) : t('r_piso', num(z.rinde / 0.08, 1))) : t('r_m', num(z.rinde / 0.015, 1));
  app.innerHTML = `${cabeza(t('mezcla'))}<h2 class="sub">${t('parque')}</h2>
  <div class="uso">${['m13', 'm14', 'c123', 'c122', 'c133', 'm15'].map(m => `<button data-a="mez" data-v="${m}" aria-pressed="${m === S.mezcla}"><b>${t('k_' + m)}</b><small>${prop(m)}</small></button>`).join('')}</div>
  <section class="batea"><div class="saco"><div class="num"><button data-a="sacos" data-v="-0.5" aria-label="${t('menos')}: ${t('sacos')}">${icono('menos')}</button><button class="cuan" data-a="cuantosmez"><strong>${medio(S.sacos)}</strong></button><button data-a="sacos" data-v="0.5" aria-label="${t('mas')}: ${t('sacos')}">${icono('mas')}</button></div><span>${t('sacos')}<small>${t('d_cemento', S.saco)}</small></span></div>
  ${fila('arena', z.arena)}${con ? fila('piedrin', z.piedrin) + fila('agua', z.agua) : ''}</section>
  <p class="rinde"><span>${t('rinde')}</span><b>${rinde}</b></p><p class="nota">${t('misma')}</p><p class="nota">${t(con ? 'aguan' : 'aguam')}</p><button class="sec pregunta" data-a="mandamez">${t('mandamez')}</button>`;
  centrar();
}

// ---------- Lista ----------
const PULG = { v2: '1/4"', v3: '3/8"', v4: '1/2"', v5: '5/8"', v6: '3/4"' };
const met = n => String(+n.toFixed(2));
// corto: sin el hierro, para la lista y la hoja; completo, para revisar y preguntar
const hilBajo = q => t(+q === 1 ? 'conbajo1' : 'conbajo', q);
const enU = j => { if (!j.uni) return ''; const q = j.uni === 'vara' ? VARA : 0.3048; return ` (${[j.largo, j.ancho, j.alto].filter(Boolean).map(v => num(v / q, 1)).join(' × ')} ${t('m_' + j.uni).toLowerCase()})`; };
function nombre(x, corto) {
  const j = x.t, v = [], n = (k, q) => { if (q) v.push(S.lang === 'ko' ? `${t(k)} ${q}개` : `${q} ${t(q === 1 ? k : k + 's').toLowerCase()}`); };
  if (j.tipo === 'columna') { const q = j.que || 'columna', h = j.varilla ? `, ${t('conhierro', j.varillas, PULG[j.varilla])}` : '', e = j.estribo && j.cada ? `, ${t(q === 'cimiento' && j.forma !== 'cerrado' ? 'coneslabon' : 'conestribo', PULG[j.estribo], j.cada)}` : ''; return `${j.piezas > 1 ? t('varias_' + q, j.piezas) : t('q_' + q)} ${j.a} × ${j.b} cm, ${(j.que || 'columna') !== 'columna' && S.lista.some(b => b.id === j.para && b.t.tipo === 'cuarto') ? t('contorno', met(j.largo)) : met(j.largo) + ' m'}${corto === true ? '' : h + e}${corto !== true && j.traslape && j.varilla ? `, ${t('contraslape', j.traslape)}` : ''}${S.lista.filter(esBase).length > 1 && S.lista.some(b => b.id === j.para) ? ` (${corta(S.lista.find(b => b.id === j.para))})` : ''}`; }
  if (j.tipo === 'cuarto') { for (const k of ['piso', 'techo', 'repello', 'ceramica']) if (j[k]) v.push(t('p_' + k).toLowerCase()); if (j.bajo) v.push(hilBajo(j.bajo)); const q = K.puestos(j); n('puerta', q.puertas); n('ventana', q.ventanas); if (j.pegado) v.push(t('conpegado')); return `${t('cuarto')} ${met(j.largo)} × ${met(j.ancho)} × ${met(j.alto)} m${enU(j)}${cual(x)}${v.length ? ': ' + v.join(', ') : ''}`; }
  for (const k of ['puerta', 'ventana']) n(k, (j.vanos || []).filter(o => (o.y > 0) === (k === 'ventana')).length);
  if (j.tipo === 'pared' && j.block) v.push(t(j.block).toLowerCase()); if (j.tipo === 'pared' && j.bajo) v.push(hilBajo(j.bajo)); if (j.grueso) v.push(t('degrueso', met(j.grueso))); if (j.varilla) v.push(t('hierrocada', PULG[j.varilla], j.cada)); if (j.mezcla && j.mezcla !== C.NUEVO[j.tipo]().mezcla) v.push(prop(j.mezcla)); if (j.tipo === 'ceramica') v.push(`${j.pieza} × ${j.pieza} cm`); if (j.tipo === 'repello') { v.push(t(j.caras > 1 ? 'n2caras' : 'n1cara')); if (j.sinRepello) v.push(t('nmenos', num(j.sinRepello))); }
  return `${t(j.tipo)} ${met(j.largo)} × ${met(j.alto ?? j.ancho)} m${enU(j)}${esBase(x) ? cual(x) : ''}${v.length ? ': ' + v.join(', ') : ''}`;
}
const cuantos = x => (esTramo(x) ? x.t.piezas * x.n : x.n);
// Cada obra guarda su lista aparte; los precios son los mismos para todas
const vacia = nombre => ({ id: Date.now().toString(36), nombre, lista: [], compras: [], pide: {} });
const nombreObra = o => o.nombre || t('obra', S.obras.indexOf(o) + 1), obra = () => S.obras.find(o => o.id === S.obra);
if (!S.obras?.length) { S.obras = [vacia('')]; S.obra = S.obras[0].id; }
for (const o of S.obras) { o.compras = alDia(o); delete o.comprado; delete o.ya; } delete S.comprado;
function guardarObra() { Object.assign(obra(), { lista: S.lista, pide: S.pide }); }
function cambiarObra(id) { $('#aviso').className = ''; quitadosT = []; guardarObra(); S.obra = id; for (const k of ['cuarto', 'pared']) S.t[k] = C.NUEVO[k](); const o = obra(); Object.assign(S, { lista: o.lista, pide: o.pide, ed: {} }); retomar(); guardar(); }
function nuevaObra() { const o = vacia(''); if (S.caja) o.esp = { caja: S.caja }; S.obras.push(o); cambiarObra(o.id); S.t = Object.fromEntries(TIPOS.map(k => [k, C.NUEVO[k]()])); S.modo = S.activo = 'cuarto'; guardar(); }
function copiaObra() { guardarObra(); const de = obra(), o = { ...vacia(t('copiade', nombreObra(de))), lista: structuredClone(de.lista), pide: { ...de.pide }, ...(de.pideDe === undefined ? {} : { pideDe: de.pideDe }), esp: { ...de.esp }, ...(de.descuenta === undefined ? {} : { descuenta: de.descuenta }) }; S.obras.push(o); cambiarObra(o.id); }
function quitarObra() { const i = S.obras.indexOf(obra()), [o] = S.obras.splice(i, 1); let puesta = null; if (!S.obras.length) S.obras.push(puesta = vacia('')); const n = S.obras[Math.max(0, i - 1)]; S.obra = n.id; Object.assign(S, { lista: n.lista, pide: n.pide, ed: {} }); for (const k of ['cuarto', 'pared']) S.t[k] = C.NUEVO[k](); retomar(); guardar(); setTimeout(() => aviso(t('obraquitada', o.nombre || t('obra', i + 1)), t('deshacer'), () => { guardarObra(); if (puesta && !puesta.lista.length && !puesta.compras?.length && !puesta.recibos?.length) S.obras.splice(S.obras.indexOf(puesta), 1); S.obras.splice(i, 0, o); if (!S.obras.some(q => q.id === S.obra)) { S.obra = o.id; Object.assign(S, { lista: o.lista, pide: o.pide }); } cambiarObra(o.id); pintar(); }), 60); }
function hojaObras() {
  guardarObra(); abrir(`<div class="campo"><label for="c-obra">${t('nombreobra')}</label><div class="caja sola"><input id="c-obra" data-obra="1" autocomplete="off" maxlength="80" enterkeyhint="done" placeholder="${esc(nombreObra(obra()))}" value="${esc(obra().nombre)}"></div></div>
  <ul class="obras">${S.obras.map(o => { const [q, a] = enObra(o, () => [queFalta(), avance()]); return `<li><button data-a="obra" data-v="${o.id}" aria-pressed="${o.id === S.obra}"><b>${esc(nombreObra(o))}</b><small>${o.lista.length ? [a && q ? `${t('faltacorto')} ${q}` : q, a && `<strong>${a}</strong>`].filter(Boolean).join(' · ') : t('sintrabajos')}</small></button></li>`; }).join('')}</ul>
  ${S.obras.filter(o => o.lista.length).length > 1 ? `<button class="sec" data-a="juntas">${t('juntas')}</button>` : ''}<button class="pri" data-a="nuevaobra">${t('nuevaobra')}</button><div class="fila"><button data-a="copiaobra">${t('copiaobra')}</button><button data-a="quitaobra">${icono('borrar')}${t('quitaobra')}</button></div>`, t('misobras'));
}
const signo = () => (S.pais === 'gt' ? 'Q' : '');
// Todo junto, ya con los blocks de columnas y soleras descontados si la persona lo pidió
const juntos = xs => C.juntar(xs.map(x => ({ ...x.t, veces: x.n }))), descuenta = (xs, o = obra()) => o.descuenta ?? xs.some(x => x.t.entero || (x.t.para && x.t.que !== 'cimiento'));
const todo = (xs = S.lista, o = obra()) => { const m = juntos(xs); return descuenta(xs, o) ? restar(m, xs) : m; };
// Donde va una columna o solera no hay block ni sabieta
function restar(m, xs) {
  for (const [id, q] of Object.entries(huecos(xs))) if (m[id]) m[id] -= Math.min(q, m[id] - 1);
  const s = sinSabieta(xs); for (const id of ['cemento', 'arena']) if (m[id]) m[id] = Math.max(0.01, m[id] - s[id]); return m;
}
function sinSabieta(xs = S.lista) {
  const r = { cemento: 0, arena: 0 };
  for (const b of xs.filter(esBase)) {
    const q = huecoDe(b, xs); if (!q) continue; const { m, d } = C.calcular(b.t), w = C.calcular({ tipo: 'pared', largo: 4, alto: 2, block: b.t.block, mezcla: b.t.mezcla || 'm13', vanos: [] }).m, c = (d.cemento?.paredes ?? m.cemento) * Math.min(1, q / b.n / (m[b.t.block] || 1)) * b.n;
    r.cemento += c; r.arena += c * w.arena / w.cemento;
  } return r;
}
// Lo que la cuenta no trae: se dice en la pantalla, en la lista y en lo que se manda. Cada cuarto o pared se revisa por separado
const PARTES = ['cimiento', 'columna', 'solera'], esBase = x => ['cuarto', 'pared'].includes(x.t.tipo), esTramo = x => x.t.tipo === 'columna';
// Dos cuartos del mismo tamaño se distinguen por su número
const cual = x => { const xs = S.lista.filter(q => esBase(q) && corta0(q) === corta0(x)); return xs.length > 1 && xs.some(q => q.id === x.id) ? ` #${xs.findIndex(q => q.id === x.id) + 1}` : ''; }, corta = x => corta0(x) + (esBase(x) ? cual(x) : '');
const corta0 = x => `${t(x.t.tipo === 'pared' ? 'm_pared' : x.t.tipo).toLowerCase()} ${met(x.t.largo)} × ${met(x.t.ancho ?? x.t.alto)}`;
function carece(xs, q) { const bs = xs.filter(esBase), ts = xs.filter(x => esTramo(x) && (x.t.que || 'columna') === q); let sueltos = ts.filter(x => !bs.some(b => b.id === x.t.para)).length; return bs.filter(b => !ts.some(x => x.t.para === b.id) && !(sueltos-- > 0)); }
// Las costaneras miden 6 m: si el techo es más largo hace falta algo que las sostenga en medio, y eso no va en la cuenta
const techoLargo = j => (j.tipo === 'cuarto' && j.techo ? j.largo + 0.6 : j.tipo === 'techo' ? j.largo : 0) > C.VARILLA_M + 1e-6;
function falta(xs = S.lista, corto = false) {
  const bs = xs.filter(esBase), ts = xs.filter(esTramo), sin = ts.filter(x => !x.t.varilla), o = [];
  if (bs.length) for (const q of PARTES) { const c = carece(xs, q), n = t({ cimiento: 'f_cimiento', columna: 'f_columnas', solera: 'f_soleras' }[q]); if (c.length) o.push(c.length < bs.length ? `${n} (${c.map(corta).join(', ')})` : n); }
  if (sin.length && sin.length < ts.length) o.push(t('hierrode', [...new Set(sin.map(x => t('q_' + (x.t.que || 'columna')).toLowerCase()))].join(', '))); else if (sin.length || (bs.length && !ts.length)) o.push(xs.some(x => x.t.varilla) ? t('hierrode', [...new Set(bs.map(b => t(b.t.tipo === 'pared' ? 'm_pared' : 'cuarto').toLowerCase()))].join(', ')) : t('f_hierrof'));
  if (!corto && xs.some(x => x.t.varilla && !x.t.traslape)) o.push(t('f_traslapes'));
  if (!corto && bs.some(x => !x.t.bajo)) o.push(t('f_bajo'));
  if (xs.some(x => techoLargo(x.t))) o.push(t('f_viga'));
  if (!corto && xs.some(x => x.t.tipo === 'techo')) o.push(t('f_postes'));
  if (!corto && ts.length) o.push(t('f_formaleta'));
  if (!corto) for (const [k, q] of [['techo', 'f_fija'], ['piso', 'f_selecto'], ['ceramica', 'f_estuque']]) if (xs.some(x => x.t[k] || x.t.tipo === k)) o.push(t(q));
  if (!corto && xs.some(x => x.t.tipo === 'cuarto' ? x.t.puertas + x.t.ventanas : x.t.vanos?.length)) o.push(t('f_vanos'));
  return o.length ? t(corto ? 'sinesto' : 'noentra', o.map(x => (corto ? x.replace(/\(solera\)/, '') : x)).join(', ')) : '';
}
// Los blocks no se descuentan donde van columnas y soleras: se dice cuántos podrían sobrar
// Lo que ocupan columnas y soleras se descuenta del block de su propio cuarto
const huecoDe = (b, xs) => xs.filter(x => esTramo(x) && x.t.que !== 'cimiento' && x.t.para === b.id).reduce((a, x) => a + ((x.t.que || 'columna') === 'columna' ? x.t.a : x.t.b) / 100 * x.t.largo * x.t.piezas * x.n / 0.08, 0);
function huecos(xs = S.lista) { const r = {}; for (const b of xs.filter(esBase)) r[b.t.block] = (r[b.t.block] || 0) + huecoDe(b, xs); for (const k in r) r[k] = Math.floor(r[k]); return r; }
const sobranBlocks = (xs = S.lista) => Object.values(huecos(xs)).reduce((a, n) => a + n, 0);
function masEstructura(xs) { const f = falta(xs), qs = xs.some(esBase) ? PARTES.filter(q => carece(xs, q).length) : []; return f ? `<div class="ojo"><p>${f} ${xs.every(x => x.t.tipo === 'ceramica' || x.t.tipo === 'repello') ? t('enferre', num(xs.filter(x => x.t.tipo === 'ceramica').reduce((a, x) => a + x.t.largo * x.t.ancho * x.n, 0))) : t('segunplano')}</p>${qs.length ? `<div class="mases">${qs.map(q => `<button data-a="estructura" data-v="${q}">${icono('mas')}${t('q_' + q)}</button>`).join('')}</div>` : ''}</div>` : ''; }
// En las pantallas de cálculo solo cuenta lo que se está viendo y los tramos que se hicieron para eso
const aqui = () => { const e = enlazado(); return S.activo === 'cuarto' && !e ? conjunto() : [e || { id: '', t: T() }, ...(e ? S.lista.filter(x => esTramo(x) && (x.t.para === e.id || !S.lista.some(b => b.id === x.t.para))) : [])]; };
function avisarFalta() { const nb = $('#n-bajo'); if (nb) nb.textContent = T().bajo ? t('altobajo', num(T().bajo * 0.2)) : t('bajo0', conUnidad(T().block, hilada(T()))); const c = app.querySelector('.faltas'), k = app.querySelector('.sin'), h = masEstructura(aqui()); if (c && c.dataset.h !== h) { c.innerHTML = h; c.dataset.h = h; } if (k) { const e = S.activo === 'cuarto' && conjunto().some(x => x.t.ej); k.textContent = e ? t(conjunto().filter(x => x.t.ej).every(usual) ? 'miolinea' : 'ejlinea', juntar(PARTES.filter(q => conjunto().some(x => x.t.ej && (x.t.que || 'columna') === q)).map(q => t({ cimiento: 'f_cimiento', columna: 'f_columnas', solera: 'f_soleras' }[q])))) : falta(aqui(), true) + (S.activo === 'cuarto' && !estado() ? '. ' + t('masblock') : ''); k.classList.toggle('grises', e); k.hidden = !k.textContent; } }
// Un tramo para una pared o un cuarto: el largo sale de sus medidas, el grueso es un ejemplo
function tramoPara(q, x) { const j = x?.t, c = j?.tipo === 'cuarto', n = { ...C.NUEVO.columna(), que: q, ...MEDIDAS[q], ...(j?.block === 'b19' && q !== 'cimiento' ? { [q === 'columna' ? 'b' : 'a']: 20 } : {}), ...(!S.mio?.[q]?.bl || S.mio[q].bl === j?.block ? S.mio?.[q] : {}), ej: true, piezas: q === 'columna' ? 4 : 1 }, k = x?.n || 1; delete n.bl; delete n.vio; if (!j) return n; return { ...n, para: x.id, ...(q === 'columna' ? { largo: +(j.alto + (c ? K.subida(j) : 0) + (j.bajo || 0) * 0.2).toFixed(2), piezas: (c ? K.columnas(j) : Math.ceil(j.largo / 2 - 1e-6) + 1) * k } : { piezas: (q === 'solera' ? 2 : 1) * k, largo: +(c ? K.contorno(j) : j.largo).toFixed(2) }) }; }
// La obra completa trae desde el principio cimiento, columnas y soleras con medidas de ejemplo; quedan marcadas hasta que la persona las confirma
const parteDe = (q, b) => ({ id: Date.now().toString(36) + q[0] + S.lista.length, n: 1, t: tramoPara(q, b) });
function conjunto(entero) {
  const e = enlazado(), b = e ? { ...e, t: T() } : { id: '-', n: 1, t: T() }; if (T().tipo !== 'cuarto') return [b];
  const xs = e ? S.lista.filter(x => esTramo(x) && x.t.para === e.id).map(o => ({ ...o, t: seguido(o.t, e, e.t, T()) })) : [];
  if (entero) b.t = { ...b.t, entero: true, bajo: b.t.bajo || b.t.bajoE || BAJO }; if (entero || (!e && T().entero)) for (const q of PARTES) if (!xs.some(x => (x.t.que || 'columna') === q)) xs.push({ id: '-' + q, n: 1, t: tramoPara(q, b) });
  return [b, ...xs];
}
// 1: completa, 0: sin estructura, 2: solo una parte
const estado = () => { const n = new Set(conjunto().slice(1).map(x => x.t.que || 'columna')).size; return n === 3 ? 1 : n ? 2 : 0; };
const deEjemplo = xs => juntos(xs.filter(x => x.t.ej));
const estructura = () => { const o = {}; for (const x of conjunto().slice(1)) o[x.t.que || 'columna'] = x.t; return o; };
// Blocks que lleva una hilada completa alrededor, con lo que se quiebra
const hilada = j => Math.round((j.tipo === 'cuarto' ? K.contorno(j) - (j.pegado ? 2 : 4) * C.BLOCKS[j.block].ancho : j.largo) / 0.4 * (1 + (j.merma ?? C.MERMA.block) / 100));
// De dónde sale el cemento: sirve para comparar con lo que le pidieron
const cementoLista = () => pedido('').cemento || 0;
// Lo que suele estar en la cuenta de otro y no en esta: repello y cimiento
function aparteCemento() {
  const o = [], b = S.lista.filter(x => x.t.tipo === 'cuarto' && !x.t.repello), de = q => { const c = carece(S.lista, q)[0]; return c ? C.calcular(tramoPara(q, c)).m.cemento : 0; };
  if (de('cimiento')) o.push([t('q_cimiento').toLowerCase(), de('cimiento'), 1]);
  if (de('columna') + de('solera')) o.push([['columna', 'solera'].filter(de).map(q => t(q === 'columna' ? 'f_columnas' : 'f_soleras')).join(', '), de('columna') + de('solera'), 1]);
  if (b.length) o.push([t('g_repello'), b.reduce((a, x) => a + (C.calcular({ ...x.t, repello: true }).m.cemento - C.calcular(x.t).m.cemento) * x.n, 0)]);
  return o;
}
const dudaHierro = (id, n) => (dijo(id) && !viejo() && lineaPide(id, n) !== t('parecido') ? t('v_hierro') : '');
function desgloseHierro(id) {
  const o = PARTES.map(q => [q, juntos(S.lista.filter(x => esTramo(x) && (x.t.que || 'columna') === q))[id]]).filter(([, n]) => n > 0.5); if (!o.length) return '';
  const ahorro = +(o.reduce((a, [, n]) => a + +n.toFixed(1), 0) - C.comprar(id, todo()[id])).toFixed(1); return `<p class="desglose">${t('esta')} ${o.map(([q, n]) => `${t('q_' + q).toLowerCase()} ${num(n, 1)}`).join(' · ')}${ahorro >= 0.5 ? '. ' + t('pedazos', num(ahorro, 1)) : ''}</p>`;
}
function desglose() {
  const o = {}, suma = (k, n) => { if (n) o[k] = (o[k] || 0) + n; }, u = S.lang === 'ko' ? '포' : ''; for (const x of S.lista) { const { m, d } = C.calcular(x.t); if (d.cemento) for (const [k, n] of Object.entries(d.cemento)) suma(t('g_' + k), n * x.n); else suma(t(esTramo(x) ? 'q_' + (x.t.que || 'columna') : x.t.tipo === 'pared' ? 'g_paredes' : x.t.tipo === 'piso' || x.t.tipo === 'repello' ? 'g_' + x.t.tipo : x.t.tipo).toLowerCase(), (m.cemento || 0) * x.n); }
  const sp = descuenta(S.lista) ? sinSabieta().cemento : 0; if (o[t('g_paredes')]) o[t('g_paredes')] -= sp; suma(t(hayEtapas() ? 'g_redondeo' : 'g_redondeo0'), Math.max(0, Math.round((cementoLista() - (todo().cemento || 0)) * 10) / 10));
  return `<p class="desglose">${t('esta')} ${Object.entries(o).map(([k, n]) => `${k} ${num(n, 1)}${u}`).join(' · ')}</p><p class="veredicto" aria-live="polite">${veredicto()}</p>`;
}
// Qué quiere decir la diferencia: con qué trabajos cuadraría lo que le pidieron
function veredicto(corto) { const v = veredicto0(corto), e = deEjemplo(S.lista).cemento; return v && !corto && e ? `${v} ${t('v_ej', C.comprar('cemento', e))}` : v; }
function veredicto0(corto) {
  if (viejo()) return '';
  const p = S.pide.cemento, n = cementoLista(), ex = aparteCemento(); if (!p || !n || (corto && (!ex.length || p <= n))) return '';
  const N = k => C.comprar('cemento', k), suma = q => q.reduce((a, [, c]) => a + c, n), los = q => { const k = q.flatMap(x => x[0].split(', ')); return k.length > 1 ? k.slice(0, -1).join(', ') + t('y') + k.at(-1) : k[0]; }, ej = q => (q.some(x => x[2]) ? ' ' + t('v_ejemplo') : '');
  const sobra = q => { const d = p - N(suma(q)); return d > Math.max(1, N(suma(q)) * 0.03) ? ' ' + t('b_quedan', conUnidad('cemento', d)) : ''; }, lejos = q => Math.abs(p - N(suma(q))), cerca = q => lejos(q) <= Math.max(1, N(suma(q)) * 0.07); if (cerca([])) { if (corto) return ''; const f = PARTES.filter(q => carece(S.lista, q).length).map(q => t({ cimiento: 'f_cimiento', columna: 'f_columnas', solera: 'f_soleras' }[q])); return f.length ? t('v_igualfalta', f.join(', ')) : t('v_igual'); }
  const grupos = [...Array(2 ** ex.length).keys()].slice(1).map(b => ex.filter((_, i) => b >> i & 1)), g = grupos.filter(cerca).sort((a, b) => a.length - b.length || lejos(a) - lejos(b))[0];
  if (corto) return g || p > n ? t('p_con', los(g || ex), N(suma(g || ex))) + (sobra(g || ex) ? ' ' + t('p_quedan', conUnidad('cemento', p - N(suma(g || ex)))) : '') : '';
  if (g) return t(sobra(g) ? 'v_con' : 'v_cuadra', los(g), N(suma(g))) + sobra(g) + ej(g); if (p < n) { const de = dentroCemento(), r = q => n - q.reduce((a, [, c]) => a + c, 0), h = [...Array(2 ** de.length).keys()].slice(1).map(b => de.filter((_, i) => b >> i & 1)).filter(q => r(q) > 0.5 && Math.abs(p - N(r(q))) <= Math.max(1, N(r(q)) * 0.07)).sort((a, b) => a.length - b.length || Math.abs(p - r(a)) - Math.abs(p - r(b)))[0]; return h ? t('v_fuera', los(h), N(r(h))) : t('v_poco'); } if (!ex.length) { const x = S.lista[0]; return S.lista.length === 1 && x.t.tipo === 'piso' && p > n ? t('v_piso', N(p), num(x.t.grueso * p / (todo().cemento || p), 1), num(x.t.grueso)) : t('v_mas'); }
  return t(p < suma(ex) ? 'v_entre' : 'v_mucho', los(ex), N(suma(ex))) + ej(ex);
}
const aCasillas = k => { const i = app.querySelector(`[data-${k}]`), m = app.querySelector(viejo() ? '.ejs + .ejs, .ejs' : '.marque'); scrollTo(0, i && m ? m.getBoundingClientRect().top + scrollY - (app.querySelector('header')?.offsetHeight || 64) - 8 : 0); i?.focus({ preventScroll: true }); };
const basesDe = id => S.lista.filter(x => esBase(x) && x.t.block === id);
const hils = k => t(k === 1 ? 'hil1' : 'hils', k);
// Muchos no descuentan el espacio de columnas y soleras: si con eso cuadra, la diferencia no es de paredes
const sinDescontar = (id, n) => { const o = obra(), d = o.descuenta, et = o.pideEt || '', p = S.pide[id]; if (!p || !descuenta(S.lista)) return 0; const con = pedido(et)[id] || 0; o.descuenta = false; const q = n + (pedido(et)[id] || 0) - con; if (d === undefined) delete o.descuenta; else o.descuenta = d; return q - n > 4 && p >= q * 0.93 ? q : 0; };
// Lo que ni así se explica, en hiladas si son bastantes
const restoBlock = (id, q) => { const d = S.pide[id] - q, h = basesDe(id).reduce((a, x) => a + hilada(x.t) * x.n, 0), k = Math.round(d / h * 2) / 2; return d > Math.max(4, q * 0.02) ? [conUnidad(id, d), k === 1 ? hils(1) : k > 1 ? hils(medio(k)) : ''] : null; };
// Los blocks de más casi siempre son hiladas: las que van bajo el piso o una pared más alta
function veredictoBlock(id, n) { const p = S.pide[id], bs = basesDe(id); if (!p || viejo() || lineaPide(id, n) === t('parecido') || !bs.length) return ''; const h = bs.reduce((a, x) => a + hilada(x.t) * x.n, 0), k = Math.max(1, Math.round(Math.abs(p - n) / h)), sc = sinDescontar(id, n); if (sc) { const re = restoBlock(id, sc); return t(re ? 'b_hasta' : 'b_columnas', conUnidad(id, sc), conUnidad(id, n)) + (re ? ' ' + t('b_quedan', re[0]) + (re[1] ? ' ' + t('b_quehil', re[1]) : '') : ''); } if (obra().pideEt || !contraTodo()) return ''; return p > n ? t('b_mas', hils(k), h) + (descuenta(S.lista) && huecos()[id] > 4 ? ' ' + t('b_quitados', huecos()[id]) : '') + (bs.some(x => !x.t.bajo) ? ' ' + t('b_bajo') : '') : t('b_menos', hils(k), h) + (bs.some(x => x.t.bajo && Math.abs(n - p - hilada(x.t) * x.t.bajo * x.n) < hilada(x.t) * x.n) ? ' ' + t('b_sinbajo') : '') + (n - p <= n * 0.1 ? ' ' + t('b_quiebre', C.MERMA.block) : ''); }
// Con compras hechas, la cuenta ajena puede ser de todo o solo de lo que falta: la persona dice cuál
const contraTodo = () => !compras().length || (obra().pideTodo ?? !obra().pideEt), contra = () => (contraTodo() ? pedido(obra().pideEt || '') : resta(obra().pideEt || ''));
// Una pregunta ya escrita, en el idioma de quien hizo la cuenta
// Si se comparó una etapa o lo que falta, la pregunta lleva esos mismos números
const columnasPreg = (id, n) => { const q = sinDescontar(id, n), re = restoBlock(id, q); return '. ' + t('p_columnas', cantidad(id, q)) + (re ? ' ' + t('p_quedan', re[0]) : ''); }, antesPreg = id => { const d = dichoAntes(id); return d ? ' ' + t('p_antes', dia(d.f), conUnidad(id, d.n)) : ''; };
const preguntaEtapa = () => { const et = obra().pideEt || '', m = contra(), partes = S.lista.filter(esTramo), ids = C.ORDEN.filter(id => m[id] && dijo(id) && lineaPide(id, m[id]) !== t('parecido')); return [t('p_hola', S.lista.filter(x => !esTramo(x)).map(nombre).join('; ')), et ? t(contraTodo() ? 'p_etapa' : 'p_etapaf', t('et_' + et).toLowerCase()) : t('p_falta'), '', ...ids.map(id => `${nom(id)}: ${t('usteddijo', conUnidad(id, S.pide[id]), conUnidad(id, m[id]))}${esBlock(id) && sinDescontar(id, m[id]) ? columnasPreg(id, m[id]) : antesPreg(id) ? '.' : ''}${antesPreg(id)}`), '', ...(ids.some(id => S.pide[id] > m[id]) ? [t('p_resto')] : []), ...(ids.some(id => S.pide[id] < m[id]) ? [t('p_fuera')] : []), ...(partes.length ? ['', t(partes.some(x => x.t.ej) ? 'p_use' : 'p_use2'), ...partes.map(x => `• ${nombre(x)}${x.t.ej ? ` (${t('ejemplo1').toLowerCase()})` : ''}`)] : [])].join('\n'); };
const textoPregunta = () => en(() => { if (!contraTodo() || obra().pideEt) return preguntaEtapa(); const m = pedido(''), ls = C.ORDEN.filter(id => m[id] && dijo(id) && lineaPide(id, C.comprar(id, m[id])) !== t('parecido')).map(id => { const n = C.comprar(id, m[id]); return `${nom(id)}: ${t('usteddijo', conUnidad(id, S.pide[id]), conUnidad(id, n))}${sinDescontar(id, n) ? columnasPreg(id, n) : basesDe(id).length ? ` (${t(S.pide[id] > n ? 'p_hmas' : 'p_hmenos', hils(Math.max(1, Math.round(Math.abs(S.pide[id] - n) / basesDe(id).reduce((a, x) => a + hilada(x.t) * x.n, 0)))))})` : ''}${antesPreg(id) && !sinDescontar(id, n) ? '.' : ''}${antesPreg(id)}`; }), ex = aparteCemento().map(([k]) => k), dif = S.pide.cemento && lineaPide('cemento', C.comprar('cemento', m.cemento || 0)) !== t('parecido') ? S.pide.cemento - m.cemento : C.ORDEN.reduce((a, id) => a + (m[id] && dijo(id) ? Math.sign(S.pide[id] - C.comprar(id, m[id])) : 0), 0); if (obra().monto) ls.push(t('p_monto', dinero(obra().monto))); if (S.lista.some(x => esBase(x) && !x.t.bajo)) ex.push(t('f_bajo')); const partes = S.lista.filter(x => esTramo(x)), sinN = Object.keys(S.pide).length > 1 ? C.ORDEN.filter(id => m[id] && !dijo(id)).map(id => nom(id).toLowerCase()) : []; return [t('p_hola', S.lista.filter(x => !esTramo(x)).map(nombre).join('; ')), '', ...ls, ...(veredicto(true) ? [veredicto(true)] : []), '', ...(porRevisar().length || new Set(C.ORDEN.filter(id => m[id] && dijo(id)).map(id => Math.sign(S.pide[id] - C.comprar(id, m[id]))).filter(Boolean)).size > 1 ? [t('p_medidas')] : []), dif < 0 ? t('p_fuera') : ex.length ? t('p_incluye', ex.join(', ')) : t('p_resto'), ...(sinN.length ? [t('p_sinhierro', sinN.join(', '))] : []), ...(partes.length ? ['', t(porRevisar().length ? 'p_use' : 'p_use2'), ...partes.map(x => `• ${nombre(x)}${x.t.ej ? ` (${t('ejemplo1').toLowerCase()})` : ''}`)] : [])].join('\n'); });
// Cemento que sí está en esta cuenta y que el otro pudo dejar fuera
function dentroCemento() {
  const o = [], c = xs => juntos(xs).cemento || 0, ts = q => S.lista.filter(x => esTramo(x) && q.includes(x.t.que || 'columna')), a = c(ts(['cimiento'])), b = c(ts(['columna', 'solera'])); if (a) o.push([t('q_cimiento').toLowerCase(), a]); if (b) o.push([['columna', 'solera'].filter(q => ts([q]).length).map(q => t(q === 'columna' ? 'f_columnas' : 'f_soleras')).join(', '), b]);
  for (const k of ['piso', 'repello']) { const n = S.lista.reduce((s, x) => s + (x.t.tipo === 'cuarto' ? C.calcular(x.t).d.cemento[k] || 0 : 0) * x.n, 0); if (n) o.push([t('g_' + k), n]); } return o;
}
const hayDiferencia = () => { if (viejo()) return false; if (obra().monto) return true; const m = pedido(''); if (S.pide.cemento && aparteCemento().length) return true; return C.ORDEN.some(id => m[id] && dijo(id) && lineaPide(id, C.comprar(id, m[id])) !== t('parecido')); };
const medidas = () => S.lista.filter(esBase).map(({ t: j, n }) => [j.largo, j.ancho, j.alto, j.block, n].join()).join('|');
const viejo = () => Object.keys(S.pide).length > 0 && obra().pideDe !== undefined && obra().pideDe !== medidas();
const dijo = id => S.pide[id] !== undefined;
const lineaPide = (id, n) => {
  const p = S.pide[id]; if (p === undefined || viejo()) return ''; const d = p - n, u = `${cantidad(id, Math.abs(d))}`;
  // En lo que se compra contado, uno menos ya hace falta; en lo que se riega, la cuenta de cada quien varía un poco
  if (Math.abs(d) <= Math.max(n * 0.07, id === 'arena' || id === 'piedrin' ? 0.3 : id === 'cemento' ? 1 : 0)) return t('parecido');
  if (esBlock(id) && d > 0) { const sc = sinDescontar(id, n); if (sc && !restoBlock(id, sc)) return t('sincolumna', u); }
  return t(d > 0 ? 'demas' : 'demenos', u, unidad(id, Math.abs(d)));
};
// «Parecido» también dice por cuánto
const lineaVe = (id, n) => { const l = lineaPide(id, n), d = +(S.pide[id] - n).toFixed(2); if (l && !d) return t('igualito'); return l !== t('parecido') || !d ? l : `${l} (${d > 0 ? '+' : '−'}${cantidad(id, Math.abs(d))})`; };
const lineaPrecio = (id, n) => { const p = S.precio[id]; return p && n ? signo() + miles(cent(p * n).toFixed(2)) : ''; };
// Se cambia solo si dice otra cosa: si no, el toque sobre «Van 9 de 10» se perdía al salir del campo
let dichoTotal = '';
function ponerTotal() { const q = app.querySelector('.total'), h = q && sumar(); if (q && h !== dichoTotal) q.innerHTML = dichoTotal = h; const z = app.querySelector('.alcz'); if (z) { const nu = paraQueAlcanza(); if (z.dataset.h !== nu) { const h0 = z.offsetHeight, y = z.getBoundingClientRect().bottom; z.innerHTML = z.dataset.h = nu; if (y < innerHeight / 2) scrollBy(0, z.offsetHeight - h0); } } const ce = app.querySelector('.etapa p'), et = etapaVista(); if (ce && et) { const re = resumenEtapa(et); if (ce.innerHTML !== re) ce.innerHTML = re; } }
const barraPide = () => (hayDiferencia() ? `<div class="fila parb"><button class="sec" data-a="salircomparar">${t('volver1')}</button><button class="pri" data-a="preguntar">${t('preguntar')}</button></div>` : `<button class="pri" data-a="salircomparar">${t('sincomparar')}</button>`), ponerBarra = () => { const b = app.querySelector('.accion'); if (b && S.verPide && b.querySelector('[data-a=salircomparar]')) b.innerHTML = barraPide(); };
function sumar() {
  const m = resta(), sin = Object.keys(m).filter(id => !S.precio[id]).length, tot = Object.keys(m).length, q = porComprar().reduce((a, [id, n]) => a + cent(n * (S.precio[id] || 0)), 0), g = gastado() + (recibido() ? Math.round(gastoSin()) : 0);
  const eq = sin && sin < tot && entreCuanto(m); const et = etapaVista(), debe = recibido() - g < 0, previas = et ? nombresEtapas().slice(0, nombresEtapas().indexOf(et)).filter(k => !hecha(k) && costoV(k).q) : [], apartado = previas.reduce((a, k) => a + costoV(k).q, 0), libre = recibido() - g - apartado; if (previas.length && !debe && recibido() && (q || eq)) return `<span>${t('faltaet', t('et_' + et))}${sin ? ` (${t('sinp', sin)})` : ''}<small data-a="compras">${t(libre >= (eq ? eq.b : q) && (!sin || eq) ? 'despuessi' : libre > 0 ? 'despuesde' : 'despuesno', juntar(previas.map(k => t('et_' + k))), dinero(Math.max(0, libre)))}</small></span><b${sin ? ' class="va"' : ''}>${eq ? t('masde', dinero(Math.floor(eq.a / eq.paso) * eq.paso)) : dinero(q)}</b>`; return `<span>${et ? t('faltaet', t('et_' + et)) + (sin ? ` (${t('sinp', sin)})` : '') : sin ? (tot - sin ? `<button data-a="sinprecio">${g ? t('parcialf', sin) : t(eq ? (sin === 1 ? 'aproxt1' : 'aproxt') : sin === 1 ? 'parcial1' : 'parcial', sin)}</button>` : t('ponprecios')) : t(g ? 'faltacosto' : falta() ? 'totalsin' : 'total')}${recibido() && q ? `<small data-a="compras">${sin && recibido() - g >= q ? eq ? eq.b <= recibido() - g && eq.sin.length ? t('tienesinc', dinero(recibido() - g), eq.corto(eq.sin)) : t(eq.b <= recibido() - g ? 'tieneparece' : eq.a > recibido() - g ? 'faltamas' : 'tienejusto', dinero(recibido() - g), dinero(Math.floor((eq.a - recibido() + g) / 10) * 10)) : t('tienesin', dinero(recibido() - g), sin) : recibido() - g >= q ? t(S.lista.some(esBase) && PARTES.some(z => carece(S.lista, z).length) ? 'alcanzasin' : 'alcanza', dinero(recibido() - g)) : debe ? `${t('debe')}: ${dinero(g - recibido())}` : eq ? t('faltamas', dinero(recibido() - g), dinero(Math.floor((eq.a - recibido() + g) / 10) * 10)) : t(sin ? 'faltamas' : 'noalcanza', dinero(recibido() - g), dinero(sin ? Math.floor((q - recibido() + g) / 10) * 10 : q - recibido() + g))}</small>` : g ? `<small>${t('llevag', dinero(gastado()))}</small>` : ''}</span><b${sin ? ' class="va"' : ''}>${sin === tot && tot ? '' : eq ? t('masde', dinero(Math.floor(eq.a / eq.paso) * eq.paso)) : dinero(q)}</b>`;
}
// Con el dinero que hay, qué se puede comprar ya, en el orden de la obra. El cemento va de último porque guardado se endurece
const turno = id => (id === 'costanera' ? -1 : id === 'cemento' ? 1 : id === 'tornillo' ? 2 : id === 'pegamento' ? 3 : id === 'ceramica' ? 4 : 0);
const gastoSin = () => compras().filter(c => !c.ya && sinValor(c)).flatMap(c => c.xs).filter(x => x.p === undefined).reduce((a, x) => a + x.n * (S.precio[x.id] || refDe(x.id)?.[1] || 0), 0);
function paraQueAlcanza(siempre) {
  const gs = recibido() ? Math.round(gastoSin()) : 0; let hay = recibido() - gastado() - gs; if ((!siempre && S.verPide) || !recibido() || !S.lista.length) return ''; if (hay <= 0) return porComprar('').length ? `<div class="nota alcl">${gs ? `<p>${t('apartado', dinero(gs))}</p>` : ''}<b>${t('nadaqueda')}</b>${siempre ? '' : `<button class="enl" data-a="compras">${t('cambiardin')}</button>`}</div>` : ''; const ks = etapaVista() ? [etapaVista()] : hayEtapas() ? nombresEtapas().filter(k => !hecha(k)) : [''], todas = [];
  const vp = id => S.precio[id] || refDe(id)?.[1] || 0, fuera = []; if (porComprar().every(([id]) => S.precio[id]) && porComprar().reduce((a, [id, n]) => a + n * S.precio[id], 0) <= hay) return siempre && porComprar().length ? `<p class="nota"><b>${t('alcanzaetapa', t('et_todo'))}</b></p>` : '';
  const dudoso = () => (ks.some(k => porComprar(k).some(([id]) => !S.precio[id])) ? ' ' + t(!ks.some(k => porComprar(k).some(([id]) => !S.precio[id] && refDe(id))) ? 'sincontars' : fuera.length ? 'sincontarn' : 'sincontar0', nombres(fuera)) : '');
  let sinPropio = false; const listas = () => todas.length ? t(sinPropio ? 'alcanzaetapa2' : 'alcanzaetapa', juntar(todas)) + ' ' : '';
  for (const k of ks) {
    const de = porComprar(k); for (const [id] of de) if (!vp(id) && !fuera.includes(id)) fuera.push(id); const c = { q: de.reduce((a, [id, n]) => a + n * vp(id), 0) }; if (c.q <= hay) { hay -= c.q; sinPropio ||= de.some(([id]) => !S.precio[id]); todas.push(t('et_' + (k || 'todo'))); continue; }
    if (!fuera.length && c.q - hay <= Math.max(5, c.q * 0.005)) return `<p class="nota"><b>${listas()}${t('casitodo', dinero(c.q - hay), t('et_' + (k || 'todo')))}</b>${dudoso()}</p>`;
    const xs = []; for (const [id, n] of porComprar(k).filter(([id]) => vp(id)).sort((a, b) => turno(a[0]) - turno(b[0]))) { const medios = id === 'arena' || id === 'piedrin' ? 2 : 1, cj = id === 'ceramica' && esp().caja, m = Math.min(n, cj ? +(Math.floor(hay / vp(id) / cj + 1e-6) * cj).toFixed(2) : Math.floor(hay / vp(id) * medios + 1e-6) / medios); if (m > 0 && !(id === 'tornillo' && de.some(q => esLam(q[0])) && !xs.some(q => esLam(q[0])))) { xs.push([id, m, m < n - 1e-6]); hay -= m * vp(id); } }
    return `<div class="nota alcl">${gs ? `<p>${t('apartado', dinero(gs))}</p>` : ''}<b>${listas()}${xs.length ? t(k ? 'alcanzapara' : 'alcanzapara0', t('et_' + (k || 'todo'))) : ''}</b>${xs.length ? `<ul>${xs.map(([id, m, p]) => `<li>${foto(id)}<span>${nom(id)}</span><b>${conUnidad(id, m)}${p ? ` <small>${t('deunos', cantidad(id, de.find(q => q[0] === id)[1]))}</small>` : ''}</b></li>`).join('')}</ul>` : ''}${de.some(([id]) => vp(id) && !xs.some(q => q[0] === id)) ? `<p>${t('noalcanzan', nombres(de.filter(([id]) => vp(id) && !xs.some(q => q[0] === id)).map(q => q[0])))}</p>` : ''}${de.some(([id, n]) => id === 'cemento' && !xs.some(q => q[0] === id && !q[2])) ? `<p>${t('cementoult')}</p>` : ''}${dudoso()}${siempre ? '' : `<button class="enl" data-a="compras">${t('cambiardin')}</button>`}</div>`;
  } return todas.length ? `<p class="nota"><b>${t(fuera.length ? 'alcanzafalta' : porComprar().some(([id]) => !S.precio[id]) ? 'alcanzaetapa2' : 'alcanzaetapa', juntar(todas), nombres(fuera), dinero(Math.floor(hay / 10) * 10))}</b>${fuera.length ? '' : dudoso()}</p>` : '';
}
// Sin saber precios, un aproximado con los de tienda que se vieron publicados. No se escriben en la lista ni en las cuentas
let mCuesta = {};
function hojaCuesta() {
  const m = mCuesta, q = entreCuanto(m), ids = C.ORDEN.filter(id => m[id]), uno = id => (S.precio[id] ? [S.precio[id], S.precio[id]] : refDe(id)), ent = (a, b) => (dinero(a) === dinero(b) ? dinero(a) : `${dinero(a)}–${dinero(b)}`), red = n => Math.round(n), nada = ids.filter(id => !uno(id));
  abrir(`<p><b>${q ? t('entre', dinero(Math.floor(q.a / q.paso) * q.paso), dinero(Math.ceil(q.b / q.paso) * q.paso)) + (q.sin.length ? ` <small>${t('sincontars', q.corto(q.sin))}</small>` : '') : t('cuestasuyo0', dinero(ids.reduce((a, id) => a + cent(m[id] * (S.precio[id] || 0)), 0)))}</b></p><ul class="obras compras">${ids.map(id => { const u = uno(id); return `<li><p><b>${nom(id)}</b><small>${conUnidad(id, m[id])}${u ? ` × ${ent(...u)}` : ''}</small></p><strong>${u ? ent(red(u[0] * m[id]), red(u[1] * m[id])) : t('sinpre')}</strong></li>`; }).join('')}</ul><p class="nota">${q ? notaRef(q) : ''}</p><button class="pri" data-a="cuestalista">${t('cuestalista')}</button>`, t('cuestatit'));
}
const notaRef = q => `${q.mio ? t('aproxmio') + ' ' : ''}${t(q.sin.length ? 'aprox2' : 'aprox3', q.corto(q.sin))}${q.con.some(id => REF.w[id] && !S.precio[id]) ? ' ' + t('aproxw') : ''}`;
function aproximado() {
  const q = entreCuanto(resta()); if (!q) return ''; const { a, b, paso, corto, con } = q;
  return `<div class="ojo ejs aprox"><p><b>${t('aprox', dinero(Math.floor(a / paso) * paso), dinero(Math.ceil(b / paso) * paso), corto(con))}</b></p><details><summary>${t('dequeprecios')}${icono('abajo')}</summary><p>${notaRef(q)}</p></details><div class="mases"><button data-a="pedirprecios">${t('pedirprecios')}</button><button data-a="compararmonto">${t('montocobran')}</button></div></div>`;
}
const refDe = id => (S.pais !== 'gt' || id === 'cemento' && S.saco !== 42.5 ? null : esLam(id) ? (!clase() || clase() === t('ond').toLowerCase() ? [REF.pie[0] * id.slice(1), REF.pie[1] * id.slice(1)] : null) : REF.p[id] || REF.w[id]);
const refTxt = id => { const q = refDe(id), p = S.precio[id], raro = q && p && (p > q[1] * 2 || p < q[0] / 2); const pc = id === 'ceramica' ? ` <button class="enl" data-a="porcaja">${esp().caja ? t('cajade', num(esp().caja)) : t(p ? 'espcaja' : 'dancaja')}</button>` : ''; if (pc && p && !raro) return `<small class="ref">${pc}</small>`; if (!q && !p && S.pais === 'gt') return `<small class="ref">${t('sinref')}</small>`; const cj = porCaja(id); return q && (!p || raro) ? `<small class="ref${raro ? ' mal' : ''}">${raro ? t('refraro') + ' ' : ''}${t(REF.w[id] ? 'refw' : 'refp', q[0] === q[1] ? dinero(q[0] * cj) : `${dinero(q[0] * cj)}–${dinero(q[1] * cj)}`)}${pc}</small>` : ''; };
function entreCuanto(m) {
  if (S.pais !== 'gt') return null; const de = id => (S.precio[id] ? [S.precio[id], S.precio[id]] : refDe(id)), con = Object.keys(m).filter(de), sin = Object.keys(m).filter(id => !de(id)); if (!con.some(id => !S.precio[id])) return null;
  const [a, b] = [0, 1].map(k => con.reduce((q, id) => q + de(id)[k] * m[id], 0)), paso = b > 3000 ? 100 : 10, corto = xs => juntar([...new Set(xs.map(id => (esBlock(id) ? t('w_block') : esLam(id) ? t('w_lamina') : esVar(id) ? t('w_hierro') : nom(id).toLowerCase())))]);
  return { a, b, paso, corto, con, sin, mio: con.some(id => S.precio[id]) };
}
// ---------- Por etapas ----------
// Casi nadie compra la obra entera: se compra el cimiento, después las paredes, y así según alcance el dinero
const guardadas = new Map();
const conVeces = lista => lista.map(x => { const b = lista.find(q => q.id === x.t.para); return { ...x.t, veces: x.n, ...(b ? { cuartos: b.n, enterrado: (b.t.bajo || 0) * 0.2 } : {}) }; });
// Los blocks y las láminas se cuentan enteros en cada trabajo: así la lista da lo mismo que sumarlos uno por uno
function porPieza(lista, o) {
  const m = todo(lista, o), des = { ...o, descuenta: descuenta(lista, o) }, gs = lista.filter(x => !(esTramo(x) && lista.some(b => esBase(b) && b.id === x.t.para))).map(b => todo([b, ...lista.filter(x => x !== b && esTramo(x) && x.t.para === b.id)], des));
  if (gs.length > 1) for (const id in m) if (esBlock(id) || esLam(id)) m[id] = gs.reduce((a, g) => a + (g[id] ? C.comprar(id, g[id]) : 0), 0); return m;
}
function porEtapa(lista, o = obra()) {
  const k = JSON.stringify([lista.map(x => [x.id, x.t, x.n]), descuenta(lista, o), S.saco, esp().caja]); if (guardadas.has(k)) return guardadas.get(k);
  // Sin cuarto ni pared no hay etapas: se suma todo y se redondea una vez
  const xs = conVeces(lista), r = !lista.length ? {} : lista.some(esBase) ? repartir(xs, porPieza(lista, o)) : { base: Object.fromEntries(Object.entries(porPieza(lista, o)).filter(([, n]) => n > 1e-6).map(([id, n]) => [id, C.comprar(id, n)])) };
  // El piso se vende por caja cerrada: si se sabe cuánto trae, se cuenta y se paga la caja entera
  if (esp().caja) for (const e of Object.values(r)) if (e.ceramica) e.ceramica = +(cajasDe(e.ceramica) * esp().caja).toFixed(2);
  if (guardadas.size > 40) guardadas.clear(); guardadas.set(k, r); return r;
}
const enLista = () => crudo(conVeces(S.lista)), etapas = () => porEtapa(S.lista), enOrden = m => Object.fromEntries(C.ORDEN.filter(id => m[id] > 1e-6).map(id => [id, +m[id].toFixed(2)]));
const sumarEtapas = es => { const m = {}; for (const e of es) for (const [id, n] of Object.entries(e)) m[id] = (m[id] || 0) + n; return enOrden(m); };
// La lista completa es siempre la suma de sus etapas: así no cambia cuando se empieza a comprar por partes
const cuenta = (xs, o) => sumarEtapas(Object.values(porEtapa(xs, o)));
const nombresEtapas = () => Object.keys(etapas()), hayEtapas = () => S.lista.some(esBase) && nombresEtapas().length > 1;
// Al comparar con lo que pidió el albañil se ve toda la obra: su cuenta no viene por etapas
const etapaVista = () => (!S.verPide && hayEtapas() && etapas()[obra().et] ? obra().et : '');
const compras = () => (obra().compras ??= []), deEstaObra = () => reunir(cosas(compras(), S.saco));
const pedido = (et = etapaVista()) => (et ? etapas()[et] || {} : cuenta(S.lista));
const yaTiene = et => (et ? comprado(cosas(compras(), S.saco), etapas())[et] || {} : deEstaObra());
// Si cambió el peso del saco, lo comprado ya no da sacos enteros: menos de un saco no se vuelve a pedir
const otroSaco = () => compras().some(c => c.xs.some(x => x.kg && x.kg !== S.saco));
const resta = (et = etapaVista()) => {
  const m = pedido(et), ya = yaTiene(et), r = Object.fromEntries(Object.entries(m).map(([id, n]) => [id, n - (ya[id] || 0)]));
  if (r.cemento && otroSaco()) r.cemento = !et && hayEtapas() ? nombresEtapas().reduce((a, k) => a + (resta(k).cemento || 0), 0) : r.cemento < 1 ? 0 : Math.ceil(r.cemento - 0.05);
  if (r.ceramica > 0 && esp().caja) r.ceramica = +(cajasDe(r.ceramica) * esp().caja).toFixed(2);
  return enOrden(r);
};
const hecha = et => !porComprar(et).length, empezada = et => Object.keys(yaTiene(et)).length > 0;
// A una etapa a la que le faltan pocas piezas no se vuelve: se sigue con la otra y el resto se avisa aparte
const casi = et => { const m = pedido(et), q = porComprar(et); return q.length > 0 && !(obra().hechas || []).includes(et) && q.every(([id, n]) => n <= m[id] * 0.1); };
const siguiente = () => nombresEtapas().find(k => !hecha(k) && !casi(k)) || nombresEtapas().find(k => !hecha(k)), rezagadas = () => nombresEtapas().filter(k => k !== siguiente() && casi(k));
const hoy = () => new Date().toLocaleDateString('sv'), comoCompra = (id, n, et, p = S.precio[id]) => ({ id, n, et, ...(p ? { p } : {}), ...(id === 'cemento' ? { kg: S.saco } : {}) });
// Qué etapas quedaron completas: si después cambia el tamaño, se avisa que a esas les falta algo
// Al quitar una compra se va también el precio que trajo: queda el de la compra anterior
const precioAnterior = c => { for (const x of c.xs) if (x.p && S.precio[x.id] === x.p) { const a = compras().findLast(q => q.xs.some(z => z.id === x.id && z.p)); if (a) S.precio[x.id] = a.xs.find(z => z.id === x.id && z.p).p; } };
const completas = () => { obra().hechas = nombresEtapas().filter(hecha); };
// Deshacer una compra devuelve solo esa: lo que se marcó o escribió después se queda
function soloEso(antes) {
  const ahora = conNumero(), eran = new Map(antes.map(c => [c.i, c])), son = new Map(ahora.map(c => [c.i, c]));
  return () => {
    const cs = compras().filter(c => !son.has(c.i) || eran.has(c.i)).map(c => (son.has(c.i) && JSON.stringify(eran.get(c.i)) !== JSON.stringify(son.get(c.i)) ? eran.get(c.i) : c));
    antes.forEach((c, k) => { if (!son.has(c.i)) cs.splice(Math.min(k, cs.length), 0, c); }); deshacibles = []; obra().compras = cs; completas(); guardar(); if (vista === 'lista') quieroScroll();
  };
}
// Con otra compra anotada, el «deshacer» que quedaba a la vista ya no aplica: repetiría lo quitado
const sinDeshacer = () => { $('#aviso').className = ''; deshacibles = []; };
const anotar = (k, et, xs, pago) => { sinDeshacer(); compras().push({ f: hoy(), k, et, xs, ...(pago === undefined ? {} : { pago }) }); completas(); };
const gastado = () => gasto(compras()), sinPrecio = () => compras().filter(sinValor).length;
const recibido = () => (obra().recibos || []).reduce((a, r) => a + r.q, 0);
const cortas = () => (hayEtapas() ? (obra().hechas || []).filter(k => etapas()[k] && !hecha(k)) : []);
// Material que ya se compró y que la lista ya no pide, porque cambió el tamaño
const deMas = () => { const m = pedido(''), ya = deEstaObra(); return C.ORDEN.filter(id => ya[id] > (m[id] || 0) + (/^(arena|piedrin)$/.test(id) ? 0.4 : 0.9)).map(id => [id, +(ya[id] - (m[id] || 0)).toFixed(2)]); };
const enObra = (o, f) => { const yo = S.obra, v = S.verPide; guardarObra(); S.obra = o.id; S.lista = o.lista; S.verPide = false; try { return f(); } finally { S.obra = yo; S.lista = obra().lista; S.verPide = v; } };
const avance = () => (!compras().length || !hayEtapas() ? '' : siguiente() ? t('sigue', t('et_' + siguiente())) : t('etfin'));
const queFalta = () => { const m = resta(''), n = ['b14', 'b19', 'b9'].reduce((a, id) => a + (m[id] || 0), 0); const xs = [n && `${miles(n)} ${unidad('b14', n)}`, m.cemento && conUnidad('cemento', m.cemento)].filter(Boolean), otros = Object.keys(m).filter(id => !(n && esBlock(id)) && id !== 'cemento'); if (!n && !m.cemento) return otros.length ? masCosas(porComprar(''), 2) : ''; return xs.join(' · ') + (otros.length === 1 ? ' · ' + cosa([otros[0], m[otros[0]]]) : otros.length ? t('ymasn', otros.length) : ''); };
const masCosas = (xs, k) => (xs.length <= k + 1 ? xs.map(cosa).join(' · ') : xs.slice(0, k).map(cosa).join(' · ') + t('ymasn', xs.length - k));
// Los trabajos que tocan en cada etapa
const deEtapa = (et = etapaVista()) => (!et ? S.lista : S.lista.filter(x => { const q = x.t.que || 'columna', k = x.t.tipo; return esTramo(x) ? (et === 'base' ? q !== 'solera' : et === 'paredes' && q !== 'cimiento') : k === 'cuarto' ? C.calcular(x.t).d.etapas[et] : k === 'pared' ? et === 'paredes' || (et === 'base' && x.t.bajo) : k === et; }));
const tiraEtapas = () => (hayEtapas() ? `<div class="etapas" role="group" aria-label="${t('etapas')}">${['', ...nombresEtapas()].map(k => `<button data-a="etapa" data-v="${k}" aria-pressed="${k === (S.verPide ? obra().pideEt || '' : etapaVista())}" class="${k && hecha(k) ? 'lista' : ''}"><b>${t('et_' + (k || 'todo'))}</b>${k && hecha(k) ? `<span class="solo">${t('etcomprada')}</span>` : ''}</button>`).join('')}</div>${etapaVista() || S.verPide ? '' : `<p class="nota pista2">${t('poretapas')}</p>`}` : '');
// Con precios a medias, la suma de abajo basta: dos montos distintos confunden
const resumenEtapa = et => { const n = porComprar(et).length, c = costo(et); return n ? (n === 1 ? t('faltacosa1') : t(empezada(et) ? 'faltacosasm' : 'faltacosas', n)) + (c.q && !c.sin.length ? `<br>${t('porpagar')} <b>${dinero(c.q)}</b>` : '') : t('etcomprada'); };
const cabezaEtapa = et => { const ks = nombresEtapas(), n = porComprar(et).length; return `<div class="etapa">${obraDibujo() ? '<canvas aria-hidden="true"></canvas>' : ''}<div><small>${t('etapade', ks.indexOf(et) + 1, ks.length)}</small><h2>${t('et_' + et)}</h2><p>${resumenEtapa(et)}</p></div></div>${textos['n_' + et] && n && (et !== 'base' || S.lista.some(x => esTramo(x) && (x.t.que || 'columna') === 'columna')) ? `<p class="nota pista2">${t('n_' + et)}</p>` : ''}`; };
const notasEtapa = et => { const o = { base: S.lista.some(x => x.t.que === 'solera') ? ['f_formaleta'] : [], paredes: [...(S.lista.some(esTramo) ? ['f_formaleta'] : []), 'f_vanos', ...(S.lista.some(x => x.t.techo) ? ['f_fija'] : [])], piso: ['f_selecto'], techo: ['f_fija', ...(S.lista.some(x => techoLargo(x.t)) ? ['f_viga'] : [])], ceramica: ['f_estuque'] }[et] || []; const debe = { base: ['cimiento', 'columna'], paredes: ['columna', 'solera'] }[et] || [], bs = S.lista.filter(esBase).length, f = debe.map(q => [q, carece(S.lista, q)]).filter(([, c]) => c.length).map(([q, c]) => t({ cimiento: 'f_cimiento', columna: 'f_columnas', solera: 'f_soleras' }[q]) + (c.length < bs ? ` (${c.map(corta).join(', ')})` : '')), xs = [...f, ...o.map(k => t(k))]; return xs.length ? t('noentra', xs.join(', ')) : ''; };
// Por medios metros, la arena y el piedrín de la última etapa pueden venir ya en la anterior: se dice, para que no parezca que faltan
const deAntes = et => { const usa = enLista()[et] || {}, hay = pedido(et), xs = ['arena', 'piedrin'].filter(id => usa[id] > 0.005 && !hay[id]); return xs.length ? t('deantesmat', juntar(xs.map(id => nom(id).toLowerCase()))) : ''; };
let verTrab = false;
const titulosTrabajos = () => {
  const bs = S.lista.filter(esBase), partes = b => PARTES.filter(q => S.lista.some(x => x.t.para === b.id && (x.t.que || 'columna') === q)).map(q => t({ cimiento: 'f_cimiento', columna: 'f_columnas', solera: 'f_soleras' }[q])), sueltos = S.lista.filter(x => !esBase(x) && !(esTramo(x) && bs.some(b => b.id === x.t.para)));
  return [...bs, ...sueltos].map(x => { const ps = esBase(x) ? partes(x) : []; return `<b>${x.n > 1 ? `${x.n} × ` : ''}${esTramo(x) ? nombre(x, true) : `${t(x.t.tipo)} ${met(x.t.largo)} × ${met(x.t.ancho ?? x.t.alto)} m${esBase(x) ? cual(x) : ''}`}</b>${ps.length ? ` ${t('conpartes', juntar(ps))}` : ''}`; }).join('; ');
};
// La obra dibujada hasta donde llega esa etapa
const obraDibujo = () => [...S.lista].sort((a, b) => pesoTrabajo(b) - pesoTrabajo(a)).find(x => x.t.tipo === 'cuarto' && pesoTrabajo(x));
function pintarObra(g, w, h, x, et) {
  const j = { ...x.t, ...(et === 'base' ? { piso: false, ceramica: false } : et === 'paredes' || et === 'techo' ? { piso: false, ceramica: false, repello: false } : et === 'piso' ? { ceramica: false, repello: false } : {}) };
  K.ponerCaras(carasDe()); K.dibujarCuarto(g, w, h, j, K.encuadreCuarto(j, w, h), { base: 0.9, paredes: 2.99, piso: 2.99, ceramica: 3.5 }[et] || 4, { base: et === 'base', est: Object.fromEntries(S.lista.filter(q => esTramo(q) && q.t.para === x.id).map(q => [q.t.que || 'columna', { ...q.t, piezas: q.t.piezas / x.n }])) });
}
function dibujarEtapa(et) { const c = app.querySelector('.etapa canvas'), x = c && obraDibujo(); if (!x) return; const k = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d'); c.width = w * k; c.height = h * k; g.setTransform(k, 0, 0, k, 0, 0); K.ponerBase(k); pintarObra(g, w, h, x, et); }
// Al abrir la app con algo ya comprado, lo primero es en qué quedó la obra
const filaOtras = () => { const os = S.obras.filter(o => o.id !== S.obra && o.lista?.length && enObra(o, () => porComprar('').length)); return os.length ? `<button class="sigue deotras" data-a="obras"><b>${t('faltaen', juntar(os.map(o => esc(nombreObra(o)))))}</b>${icono('sigue')}</button>` : ''; };
const filaSigue = () => { if (!hayEtapas() || !compras().length) { const q = S.modo === 'otro' && S.lista.length && vista === 'inicio' ? queFalta() : ''; return q ? `<button class="sigue" data-a="ir" data-v="lista"><b>${t('lefalta')}: ${q}</b>${icono('sigue')}</button>` : ''; } const k = siguiente(); return `<button class="sigue" data-a="sigue" data-v="${k || ''}"><span class="hilo" aria-hidden="true">${nombresEtapas().map(q => `<i class="${hecha(q) || casi(q) ? 'lista' : ''}"></i>`).join('')}</span><b>${t('lista')} · ${(k ? t('sigue', t('et_' + k)) : t('etfin')).toLowerCase()}${recibido() ? `<small>${t(recibido() >= gastado() ? 'queda' : 'debe')} ${dinero(Math.abs(recibido() - gastado()))}</small>` : ''}${rezagadas().map(q => `<small>${rezago(q)}</small>`).join('')}</b>${k ? icono('sigue') : ''}</button>`; };

// ---------- Lo que se va comprando ----------
const dia = f => (f ? new Date(f + 'T12:00').toLocaleDateString({ es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[S.lang], { day: 'numeric', month: 'short' }) : '');
const conPeso = x => conUnidad(x.id, x.n) + (x.kg && x.kg !== S.saco ? ` (${x.kg} kg)` : '');
const unSolo = c => c.xs.every(x => x.id === c.xs[0].id), junta = c => Object.values(c.xs.reduce((m, x) => { const k = x.id + (x.kg || ''); (m[k] ??= { ...x, n: 0 }).n = +(m[k].n + x.n).toFixed(2); return m; }, {}));
const deQue = c => (!unSolo(c) ? junta(c).map(x => cosa([x.id, x.n]) + (x.kg && x.kg !== S.saco ? ` (${x.kg} kg)` : '')).join(', ') : conPeso(junta(c)[0]));
const filaCompra = (c, i) => `<li><button data-a="corregir" data-v="${i}"><b>${!unSolo(c) ? t('et_' + (c.et || 'todo')) : nom(c.xs[0].id)}</b><small>${[dia(c.f), unSolo(c) && c.et && t('et_' + c.et), deQue(c)].filter(Boolean).join(' · ')}</small><u>${t('cambiar')}</u></button><button class="valor" data-a="corregir" data-v="${i}" tabindex="-1" aria-hidden="true"><strong>${c.ya && !vale(c) ? t('yatenia') : sinValor(c) && !vale(c) ? t('sinpre') : dinero(vale(c)) + (sinValor(c) ? ' +' : '')}</strong></button><button class="ic" data-a="nocompra" data-v="${i}" aria-label="${t('quitar')}: ${nom(c.xs[0].id)}">${icono('borrar')}</button></li>`;
const filasCompras = cs => `<ul class="obras compras">${cs.map(([c, i]) => filaCompra(c, i)).join('')}</ul>`;
function hojaCompra(id, cual) {
  const et = etapaVista(), c = compras()[cual], x = c?.xs[0], falta = resta(et)[id] || 0, hay = pedido(et)[id] || 0, cs = c ? [] : compras().map((q, i) => [q, i]).filter(([q]) => q.xs.some(z => z.id === id)).reverse(), u = unidad(id, 2), n0 = c ? x.n : falta, p0 = c ? x.p : S.precio[id];
  abrir(`<p>${c ? [dia(c.f), c.et && t('et_' + c.et)].filter(Boolean).join(' · ') : falta ? t(falta < hay ? 'c_falta' : 'c_nec', conUnidad(id, hay), conUnidad(id, falta)) : t('etcomprada')}</p>${!c && /^v\d/.test(id) ? desgloseHierro(id) : ''}
  <div class="par"><div class="campo"><label for="c-compro">${t('cuantocompro')}</label><div class="caja sola"><input id="c-compro" maxlength="8" inputmode="decimal" autocomplete="off" enterkeyhint="next" value="${(c ? x.n : falta) ? +((c ? x.n : falta) / porCaja(id)).toFixed(2) : ''}"><i>${porCaja(id) !== 1 ? t('u_caja') : u}</i></div></div>
  <div class="campo"><label for="c-costo">${t('preciode', unaDe(id))}</label><div class="caja sola"><i>${signo()}</i><input id="c-costo" maxlength="12" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${p0 ? +(p0 * porCaja(id)).toFixed(2) : ''}"></div></div></div>
  <div class="campo"><label for="c-total">${t('totalde', nom(id).toLowerCase())}</label><div class="caja sola"><i>${signo()}</i><input id="c-total" maxlength="12" inputmode="decimal" autocomplete="off" enterkeyhint="done" data-manda="${c?.pago !== undefined ? 1 : ''}" value="${c?.pago ?? (p0 ? +(p0 * n0).toFixed(2) || '' : '')}"></div></div>
  <button class="pri" data-a="anotar" data-v="${id}" data-n="${c ? cual : ''}">${t(c ? 'listo' : 'anotar')}</button>${!c && falta ? `<button class="enl" data-a="anotar" data-v="${id}" data-n="" data-ya="1">${t('yalotenia')}</button>` : ''}${c && deLista && !resta()[id] ? `<button class="enl" data-a="compra" data-v="${id}" data-otra="1">${t('otracompra')}</button>` : ''}${cs.length ? filasCompras(cs) : ''}`, nom(id));
}
// Precio y total van juntos: el que se escribe manda y el otro se calcula, para copiar el recibo tal como viene
function cuadrarCompra(i) {
  if (i.dataset.si) { delete i.dataset.si; const b = hoja.querySelector('.pri[data-a=anotar]'); if (b) b.textContent = t(b.dataset.n ? 'listo' : 'anotar'); }
  const v = q => (q === '#c-compro' ? leer($(q).value, '') : leerQ($(q).value))?.v || 0, tot = $('#c-total'), pre = $('#c-costo'), n = v('#c-compro'), txt = q => (q > 0 ? String(+q.toFixed(2)) : '');
  if (i === tot) tot.dataset.manda = tot.value.trim() ? 1 : ''; if (i === pre) tot.dataset.manda = '';
  if (tot.dataset.manda) pre.value = n ? txt(v('#c-total') / n) : ''; else tot.value = txt(v('#c-costo') * n);
}
// Un recibo con varias cosas: el total y cuánto de cada una
function hojaRecibo(i) {
  const c = compras()[i]; abrir(`<p>${dia(c.f)}</p>
  <ul class="obras compras">${c.xs.map((x, k) => `<li><label for="r-${k}">${nom(x.id)}${x.et && c.xs.filter(z => z.id === x.id).length > 1 ? `<small>${t('et_' + x.et)}</small>` : ''}</label><span class="caja"><input id="r-${k}" data-r="${k}" inputmode="decimal" autocomplete="off" value="${x.n}"><i>${unidad(x.id, 2)}</i></span></li>`).join('')}</ul><div class="campo"><label for="c-pago">${t('pago3')}</label><div class="caja sola"><i>${signo()}</i><input id="c-pago" maxlength="12" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${c.pago ?? (sinValor(c) ? '' : +vale(c).toFixed(2))}"></div></div><button class="pri" data-a="recibo" data-v="${i}">${t('listo')}</button>${unSolo(c) && deLista && !resta()[c.xs[0].id] ? `<button class="enl" data-a="compra" data-v="${c.xs[0].id}" data-otra="1">${t('otracompra')}</button>` : ''}`, unSolo(c) ? nom(c.xs[0].id) : t('et_' + (c.et || 'todo')));
}
// Un recibo trae varias cosas y un solo total: vienen marcadas las de la etapa y se quita lo que no se compró
function hojaPago() {
  const et = etapaVista(); abrir(`<div data-hoja="pago"><p>${t('pago1')}</p><ul class="obras compras elige">${porComprar(et).map(([id, n]) => `<li><button class="chq" role="checkbox" aria-checked="true" data-a="enrecibo" aria-label="${nom(id)}">${icono('visto')}</button><label for="t-${id}">${nom(id)}</label><span class="caja"><input id="t-${id}" data-t="${id}" inputmode="decimal" autocomplete="off" value="${n}"><i>${unidad(id, 2)}</i></span></li>`).join('')}</ul><div class="campo"><label for="c-pago">${t('pago2')}</label><div class="caja sola"><i>${signo()}</i><input id="c-pago" maxlength="12" inputmode="decimal" autocomplete="off" enterkeyhint="done"></div></div><button class="pri" data-a="pago" data-v="1">${t('anotar')}</button><button class="enl" data-a="pago">${t('pagonose')}</button></div>`, t('recibode', t('et_' + et))); estimarRecibo();
}
const delRecibo = () => [...hoja.querySelectorAll('[data-t]')].filter(i => i.closest('li').querySelector('.chq').getAttribute('aria-checked') === 'true').map(i => [i.dataset.t, +(leer(i.value, '')?.v || 0).toFixed(2)]).filter(([, n]) => n);
// Mientras no se escriba lo pagado, se propone lo que darían los precios
function estimarRecibo() { const i = $('#c-pago'), xs = delRecibo(); if (!i.dataset.mio) i.value = xs.length && xs.every(([id]) => S.precio[id]) ? +xs.reduce((a, [id, n]) => a + n * S.precio[id], 0).toFixed(2) : ''; }
// Las cuentas: lo que mandaron, lo que se gastó y lo que queda
// Lo que se quitó o corrigió se puede deshacer, de lo último a lo primero, aunque se cierre la hoja. Vuelve solo eso: lo anotado después no se toca
let deshacibles = []; const conDeshacer = (k, lista, i) => { const c = obra()[lista][i], copia = structuredClone(c), sinP = Object.fromEntries((c.xs || []).map(x => [x.id, S.precio[x.id]])); deshacibles.push({ k, de: k === 'corregida' ? (unSolo(copia) ? nom(copia.xs[0].id).toLowerCase() : '') : lista === 'compras' ? deQue1(copia) : dinero(copia.q), o: obra().id, fn: () => { const xs = obra()[lista], esta = xs.includes(c); for (const id in sinP) if (S.precio[id] && S.precio[id] !== sinP[id] && c.xs?.some(x => x.id === id && x.p === S.precio[id])) { if (sinP[id]) S.precio[id] = sinP[id]; else delete S.precio[id]; } for (const q of Object.keys(c)) delete c[q]; Object.assign(c, copia); if (!esta) xs.splice(Math.min(i, xs.length), 0, c); } }); };
const enlazadoA = x => x && esTramo(x) && S.lista.some(b => b.id === x.t.para);
const conLista = () => compras().filter(c => !c.ya && sinValor(c)).flatMap(c => c.xs).filter(x => x.p === undefined && S.precio[x.id]);
function hojaCompras() {
  const quitada = deshacibles.findLast(d => d.o === obra().id);
  const cs = compras().map((c, i) => [c, i]).reverse(), g = gastado(), s = sinPrecio(), re = recibido(), porv = S.lista.length ? porComprar('') : [], qv = porv.reduce((a, [id, n]) => a + cent(n * (S.precio[id] || 0)), 0), sv = porv.filter(([id]) => !S.precio[id]).length;
  abrir(`${quitada ? `<p class="ojo quit">${t(quitada.k)}${quitada.de ? ` (${quitada.k === 'recibicambiado' ? t('antesera', quitada.de) : quitada.de})` : ''} <button class="enl" data-a="devolver">${t('deshacer')}</button></p>` : ''}<dl class="cuentas">${re ? `<div><dt>${t('recibido')}</dt><dd>${dinero(re)}</dd></div>` : ''}<div><dt>${t('gastado')}${s ? `<small>${t('faltanpre', s)}</small>` : ''}</dt><dd>${dinero(g)}</dd></div>${re ? `<div class="q"><dt>${t(re >= g ? 'queda' : 'debe')}</dt><dd>${dinero(Math.abs(re - g))}</dd></div>` : ''}${(() => { const eq = sv && entreCuanto(resta('')), a = eq && Math.floor(eq.a / eq.paso) * eq.paso; return porv.length && (qv || a) ? `<div><dt>${t('faltacosto')}${sv ? `<small>${t(eq ? 'aproxd' : 'ysin', sv)}</small>` : ''}</dt><dd>${a ? t('masde', dinero(a)) : dinero(qv)}</dd></div>` : ''; })()}</dl>
  ${conLista().length ? `<p class="ojo ejs">${t('sinprecom', juntar([...new Set(conLista().map(x => nom(x.id).toLowerCase()))]))} <button class="enl" data-a="preciolista">${t('preciolista')}</button></p>` : ''}${paraQueAlcanza(true)}${porv.length && (sv || qv > re - g) ? `<div class="campo"><label for="c-mes">${t('cuantomes')}</label><div class="fila recibi"><span class="caja"><i>${signo()}</i><input id="c-mes" data-mes="1" maxlength="9" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${obra().mes || ''}"></span><button data-a="ponmes">${t('listo')}</button></div></div>` : ''}${otrosPagos(re - g - (re ? Math.round(gastoSin()) : 0), qv, sv)}${g || re ? `<button class="sec pregunta" data-a="enviar" data-v="1">${icono('enviar')}${t('mandaraquien')}</button>` : ''}
  <div class="campo"><label for="c-recibi">${t(re ? 'otrodinero' : g ? 'dinerotot' : 'dineroque')}</label><div class="fila recibi"><span class="caja"><i>${signo()}</i><input id="c-recibi" maxlength="12" inputmode="decimal" autocomplete="off" enterkeyhint="done" aria-label="${t('recibi')}" placeholder="0"></span><button data-a="recibi">${t('recibi')}</button></div></div>
  ${cs.length ? filasCompras(cs) : `<p>${t('sincompras')}</p>${S.lista.length ? `<button class="enl" data-a="compararmonto">${t('montocobran')}</button>` : ''}${sv ? `<button class="enl" data-a="verprecioya">${t('cuantocuesta')}</button>` : ''}`}${obra().recibos?.length ? `<ul class="obras compras">${obra().recibos.map((r, i) => `<li><button data-a="cambiarecibi" data-v="${i}"><b>${t('recibido')}</b><small>${dia(r.f)}</small><u>${t('cambiar')}</u></button><strong>${dinero(r.q)}</strong><button class="ic" data-a="norecibi" data-v="${i}" aria-label="${t('quitar')}: ${dinero(r.q)}">${icono('borrar')}</button></li>`).reverse().join('')}</ul>` : ''}`, t('miscompras'));
}
// Quien junta poco a poco quiere saber cuántas veces más
function otrosPagos(hay, falta1, sin) { hay = Math.max(0, hay); const mes = obra().mes, q = mes || obra().recibos?.at(-1)?.q, vp = id => S.precio[id] || refDe(id)?.[1] || 0, xs = porComprar(''), nada = xs.filter(([id]) => !vp(id)).map(([id]) => nom(id).toLowerCase()); if (sin) falta1 = xs.reduce((a, [id, n]) => a + n * vp(id), 0); const n = q && Math.ceil((falta1 - hay) / q - 1e-6); if (!q || !(n > 0 && n < 200)) return ''; const pm = mes ? `<p class="nota meses"><b>${t(n === 1 ? 'enmes1' : 'enmeses', n)}</b></p>` : ''; let va = -hay; const ks = hayEtapas() && n > 1 ? nombresEtapas().filter(k => !hecha(k)).map(k => { va += porComprar(k).reduce((a, [id, n]) => a + cent(n * vp(id)), 0); return [k, Math.max(0, Math.ceil(va / q - 1e-6))]; }) : []; return `${pm}<p class="nota">${mes ? t(sin ? 'mesalto' : 'mesfalta', dinero(sin ? Math.ceil((falta1 - hay) / 10) * 10 : falta1 - hay)) : t(n === 1 ? (sin ? 'otropagoa' : 'otropago') : 'otrospagos', n, dinero(n === 1 ? (sin ? Math.ceil((falta1 - hay) / 10) * 10 : falta1 - hay) : q))}${ks.length > 1 ? ' ' + t('pagosetapa', ks.map(([k, m]) => `${t('et_' + k)}: ${m ? t(m === 1 ? 'vez1' : 'vecesn', m) : t('yaalcanza')}`).join(' · ')) : ''}${sin ? ' ' + t(nada.length ? 'sincontarn' : 'sincontar0', juntar(nada)) : ''}</p>`; }
// Varias obras a la vez: lo que sigue en cada una, en un solo pedido
// De cada obra se elige qué entra: la etapa que sigue, otra, todo o nada
let elegidas = {};
const queSigue = o => enObra(o, () => { const ks = hayEtapas() ? nombresEtapas().filter(k => !hecha(k)) : [], e = elegidas[o.id], k = e === 'no' || e === 'todo' ? '' : ks.includes(e) ? e : ks.length && compras().length ? siguiente() : ''; return { o, ks, e: e === 'no' || e === 'todo' ? e : k || 'todo', nombre: nombreObra(o), k, xs: e === 'no' ? [] : porComprar(k) }; });
function juntarObras() { const todas = S.obras.filter(o => o.lista.length).map(queSigue).filter(q => q.xs.length || q.e === 'no'), os = todas.filter(q => q.xs.length), m = {}; for (const { xs } of os) for (const [id, n] of xs) m[id] = (m[id] || 0) + n; return { todas, os, total: Object.entries(enOrden(m)) }; }
const textoJuntas = () => en(() => { const { os, total } = juntarObras(); return [t('s_fin'), '', `*${os.length > 1 ? t('juntas1') : os[0].nombre}*`, ...total.map(([id, n]) => `${nom(id)}: ${conUnidad(id, n)}${vende(id) ? ` (${vende(id).replace(/^de /, '')})` : ''}`), '', ...os.map(({ o, nombre: q, k, xs }) => `${q}${k ? ` (${t('et_' + k)})` : ''}${o.lugar ? `, ${t('entrega', o.lugar)}` : ''}: ${xs.map(cosa).join(', ')}`)].join('\n'); });
function hojaJuntas() {
  const { todas, total } = juntarObras(), alto = hoja.querySelector('.papel')?.scrollTop || 0; hoja.innerHTML = '';
  abrir(`<p class="nota">${t('juntaselige')}</p><ul class="obras compras eligeobra">${todas.map(q => `<li><label for="j-${q.o.id}">${esc(q.nombre)}</label><select id="j-${q.o.id}" data-j="${q.o.id}">${[...q.ks.map(k => [k, t('et_' + k)]), ['todo', t('et_todo')], ['no', t('juntasno')]].map(([k, x]) => `<option value="${k}" ${k === q.e ? 'selected' : ''}>${x}</option>`).join('')}</select></li>`).join('')}</ul>${total.length ? `<ul class="obras compras">${total.map(([id, n]) => `<li><p><b>${nom(id)}</b></p><strong>${conUnidad(id, n)}</strong></li>`).join('')}</ul><button class="pri" data-a="copiajuntas">${t('copiar')}</button><button class="sec pregunta" data-a="comprejuntas">${icono('visto')}${t('juntasya')}</button>` : `<p>${t('juntasnada')}</p>`}`, t('juntas')); const p = hoja.querySelector('.papel'); if (p) p.scrollTop = alto;
}
// Se compró el pedido completo: cada obra se queda con lo suyo
function compreJuntas() {
  const { os } = juntarObras(), antes = os.map(({ o }) => [o, structuredClone(o.compras || []), o.hechas]);
  for (const { o, k } of os) enObra(o, () => anotar('etapa', k, k || !hayEtapas() ? porComprar(k).map(([id, n]) => comoCompra(id, n, k)) : nombresEtapas().flatMap(e => porComprar(e).map(([id, n]) => comoCompra(id, n, e)))));
  guardar(); quieroScroll(); cerrar(); setTimeout(() => aviso(t(os.length > 1 ? 'juntaslisto' : 'anotado', os.length), t('deshacer'), () => { for (const [o, c, h] of antes) { o.compras = c; o.hechas = h; } guardar(); if (vista === 'lista') quieroScroll(); else pintar(); }), 90);
}

// ---------- Para la familia que paga ----------
let paraFam = false;
const costo = et => { const xs = porComprar(et); return { q: xs.reduce((a, [id, n]) => a + cent(n * (S.precio[id] || 0)), 0), sin: xs.filter(([id]) => !S.precio[id]).map(([id]) => id) }; };
const cent = n => Math.round(n * 100 + 1e-6) / 100;
const dinero = n => { const q = cent(n); return signo() + miles(q % 1 ? q.toFixed(2) : q); };
const GRANDES = /^(b\d+|cemento|l\d+|ceramica|v3)$/;
const porCaja = id => (id === 'ceramica' && esp().caja) || 1, unaDe = id => (porCaja(id) !== 1 ? t('u_caja1') : unidad(id, 1) || t('pieza1')), precioVe = id => { const v = S.precio[id] ? (S.precio[id] * porCaja(id)).toFixed(2) : ''; return v.endsWith('.00') ? v.slice(0, -3) : v; };
const soloUnidad = (id, n) => `${cantidad(id, n)}${S.lang === 'ko' ? '' : ' '}${unidad(id, n)}`.trim(), conUnidad = (id, n) => soloUnidad(id, n) + (id === 'ceramica' && cajasDe(n) ? ` (${cajasDe(n)}${S.lang === 'ko' ? '' : ' '}${enCajas(n)})` : ''), cosa = ([id, n]) => `${esBlock(id) && S.lang !== 'ko' ? '' : nom(id).toLowerCase() + ' '}${conUnidad(id, n)}`, varias = ids => { const k = ids.map(id => nom(id).toLowerCase()); return k.length > 4 ? k.slice(0, 4).join(', ') + t('ymas') : juntar(k); };
const resumen = xs => { const g = xs.filter(([id]) => GRANDES.test(id)); const k = (g.length ? g : xs).slice(0, 3); return k.map(cosa).join(', ') + (xs.length > k.length ? t('ymas') : ''); };
const porCuanto = (id, n) => id === 'ceramica' && cajasDe(n) && S.precio[id] ? `${cajasDe(n)} ${enCajas(n)} × ${dinero(precioVe(id))}` : `${conUnidad(id, n)}${S.precio[id] ? ` × ${signo()}${miles(S.precio[id] % 1 ? S.precio[id].toFixed(2) : S.precio[id])}` : ''}`;
// Lo que toca ahora va renglón por renglón, con su precio, para que se pueda revisar; las otras etapas, en una línea
const toca = () => { const v = etapaVista(); return hayEtapas() ? (v && !hecha(v) ? v : !v && !compras().length && !obra().recibos?.length ? '' : siguiente()) : ''; };
function filasFamilia() {
  const sig = toca(), ks = nombresEtapas(), o = []; const parte = k => o.push({ parte: t(k) }); if (porComprar('').length) parte('p_ahora'); if (porComprar('').length) for (const [id, n] of porComprar(sig || '')) o.push({ img: FOTO(id), nom: nom(id), det: porCuanto(id, n), n: S.precio[id] ? dinero(n * S.precio[id]) : refDe(id) ? t('desdeq', dinero(Math.round(refDe(id)[0] * n))) : t('sinpre') });
  if (sig && ks.some(k => k !== sig && !hecha(k))) parte('p_luego'); if (sig) for (const et of ks) if (et !== sig && !hecha(et)) { const c = costoV(et); o.push({ img: ICONO_ET[et], nom: t('et_' + et), det: resumen(porComprar(et)), n: c.q ? (c.sin.length ? t('masde', dinero(c.q)) : dinero(c.q)) : t('sinpre') }); }
  if (compras().length) parte('p_comprado'); for (const c of compras()) o.push({ ya: true, img: !unSolo(c) ? ICONO_ET[c.et || ''] : FOTO(c.xs[0].id), nom: dia(c.f), det: deQue1(c), n: c.ya && !vale(c) ? t('yatenia') : vale(c) || !sinValor(c) ? dinero(vale(c)) : t('sinpre') });
  if (obra().recibos?.length) parte('p_recibido'); for (const r of obra().recibos || []) o.push({ ya: true, img: '', nom: dia(r.f), det: '', n: dinero(r.q) });
  return o;
}
const deQue1 = c => [!unSolo(c) && c.et && t('et_' + c.et), !unSolo(c) ? junta(c).map(x => cosa([x.id, x.n])).join(', ') : cosa([junta(c)[0].id, junta(c)[0].n])].filter(Boolean).join(': ');
const nombresBase = () => S.lista.filter(x => !esTramo(x) || !S.lista.some(q => !esTramo(q))).map(x => (x.n > 1 ? `${x.n} × ` : '') + nombre(x, true)).join('; ');
// Lo primero que quiere saber quien manda el dinero: cuánto hace falta ahora, para qué, y cuánto se ha gastado
// Lo comprado sin precio también se gastó: si se sabe cuánto cuesta, se descuenta un aproximado y se dice
function sinAnotar() { const cs = compras().filter(sinValor), xs = cs.flatMap(c => c.xs).filter(x => x.p === undefined); return { cs, q: xs.reduce((a, x) => a + x.n * (S.precio[x.id] || 0), 0), sin: [...new Set(xs.filter(x => !S.precio[x.id]).map(x => x.id))] }; }
const nombres = ids => juntar(ids.map(id => nom(id).toLowerCase()));
const costoV = et => { const xs = porComprar(et), c = costo(et), con = xs.filter(([id]) => !S.precio[id] && refDe(id)); if (!con.length) return { ...c, nada: c.sin }; const q = c.q + con.reduce((a, [id, n]) => a + n * refDe(id)[0], 0); const e = entreCuanto(resta(et)); return { q: e ? Math.floor(e.a / e.paso) * e.paso : Math.floor(q / 10) * 10, sin: c.sin, nada: c.sin.filter(id => !refDe(id)), ref: true }; };
function ahoraFamilia() {
  const costo = costoV;
  const et = toca(), c = costo(et), g = gastado(), re = recibido(), nota = sinAnotar(), queda = re - g - nota.q, v = laVezPasada(), saldo = (q, antes = '') => `${t((q >= 0 ? 'fam_quedan' : 'fam_deben') + antes)} ${dinero(Math.abs(q))}`;
  const ks = hayEtapas() ? nombresEtapas() : [''], para = et ? t('el_' + et) : t('fam_todo'), manda = re ? c.q - queda : c.q, luego = ks.reduce((a, k) => a + costo(k).q, 0) - c.q, neto = luego - Math.max(0, -manda), despues = [...new Set(ks.filter(k => k !== et).flatMap(k => costo(k).sin))].filter(id => !c.sin.includes(id));
  // Si ya se le había mandado una cuenta, esta empieza donde terminó aquella: saldo + recibido − gastado ± correcciones = saldo
  const nuevo = v?.cs ? gasto(conNumero().filter(c => !v.cs.some(a => a.i === c.i))) : g - (v?.g || 0), ajuste = v ? nuevo - (g - v.g) : 0;
  const cuentas = re ? [v ? (v.r === re && v.g === g ? t('fam_igual', dia(v.f), saldo(re - g)) : [t('fam_desde', dia(v.f), saldo(v.r - v.g, 'a')), t('fam_entro', dinero(re - v.r), dinero(nuevo)), Math.abs(ajuste) > 0.004 && t(ajuste > 0 ? 'fam_ajuste' : 'fam_ajustem', dinero(Math.abs(ajuste))), t('fam_ya', saldo(re - g)), t('fam_total', dinero(re), dinero(g))].filter(Boolean).join(' ')) : t('fam_caja', dinero(re), dinero(g), saldo(re - g))] : g ? [t('fam_gasto', dinero(g))] : [];
  if (nota.cs.length) cuentas.push(t(nota.q ? 'fam_unos' : 'fam_mudas', juntar(nota.cs.map(c => `${c.xs.length > 1 && c.et ? t('el_' + c.et) : nom(c.xs[0].id).toLowerCase()} (${dia(c.f)})`)), dinero(nota.q), saldo(queda)));
  if (!porComprar('').length) return [re && queda < -0.004 ? t('fam_manda', dinero(-queda), t('fam_bolsa')) : t('fam_fin'), ...cuentas];
  const k2 = ks.find(k => k !== et && !hecha(k)), prox = manda < 0 && k2 ? costo(k2).q + manda : 0;
  // Primero cuánto mandar; debajo, la resta que lo explica
  const faltan = [...new Set([...c.sin, ...nota.sin])], menudo = faltan.every(id => /alambre|tornillo/.test(id)), cabeza = !c.q ? t('fam_sinp', para) + (g > re ? ' ' + t('fam_puse', dinero(g - re)) : '') : manda > 0.004 ? t((re ? 'fam_manda' : 'fam_para') + (c.sin.length ? 'p' : ''), dinero(manda), para) : !faltan.length ? (prox > 0.004 ? t('fam_alcanzaprox', t('el_' + k2), dinero(prox)) : t('fam_alcanza')) : t(menudo ? 'fam_casi' : 'fam_nose', nombres(faltan));
  const resta1 = !c.q ? '' : !re ? '' : manda > 0.004 ? (Math.abs(queda) < 0.005 ? '' : t(queda > 0 ? 'fam_menos' : 'fam_mas', para, dinero(c.q), dinero(Math.abs(queda)), dinero(manda))) : t(c.sin.length ? 'fam_sobra' : 'fam_sobra2', para, dinero(c.q), dinero(queda), dinero(-manda));
  const aparteDe = t('fam_sincontar', '\u0000').split('\u0000')[0];
  return [cabeza, resta1, v?.pedi > 0.004 && c.q ? t('fam_pedi', dia(v.f), dinero(v.pedi)) : '', ...cambios(), c.q && c.nada.length && manda > 0.004 ? t('fam_sincontar', nombres(c.nada)) : '', prox > 0.004 && faltan.length ? t('fam_prox', t('el_' + k2), dinero(prox)) : '', ...cuentas, (c.sin.length || despues.length) && entreCuanto(resta('')) ? (q => t('fam_aprox', dinero(Math.floor(q.a / q.paso) * q.paso), q.corto(q.sin)) + (q.sin.length ? ' ' + t('fam_sincontar', q.corto(q.sin)) : ''))(entreCuanto(resta(''))) : luego > 0.004 ? t(despues.length ? 'fam_final' : 'fam_final2', dinero(luego)) + (manda < -0.004 ? ' ' + (neto > 0.004 ? t('fam_neto', dinero(neto)) : t('fam_neto0')) : c.q ? ' ' + t('fam_todoq', dinero(c.q + luego)) : '') : '', despues.length ? t('fam_luegosin', nombres(despues)) : ''].filter(Boolean).reduce((a, x) => { for (const y of a) { const i = y.indexOf(aparteDe); if (i >= 0 && aparteDe && x.includes(y.slice(i))) x = x.replace(y.slice(i), '').trim(); } return x ? [...a, x] : a; }, []);
}
// Lo que se le contó la última vez que se mandó la cuenta; lo del mismo día no cuenta como otra vez
const laVezPasada = () => { const v = obra().visto; return v?.m ? (v.f === hoy() ? v.antes : v) : null; };
// Todo lo que cuesta el material de la obra: lo pagado más lo que falta, a los precios de hoy
function costoObra() { const cs = (hayEtapas() ? nombresEtapas() : ['']).map(costo), n = sinAnotar(); return { q: gastado() + n.q + cs.reduce((a, c) => a + c.q, 0), sin: [...new Set([...n.sin, ...cs.flatMap(c => c.sin)])] }; }
const conNumero = () => { for (const c of compras()) c.i ??= Math.random().toString(36).slice(2); return structuredClone(compras()); };
const contado = () => { const { antes, ...v } = obra().visto?.m ? obra().visto : {}; obra().visto = { f: hoy(), r: recibido(), g: gastado(), x: en(partesObra), m: pedido(''), p: { ...S.precio }, cs: conNumero(), t: costoObra(), pedi: Math.max(0, costoV(toca()).q - (recibido() ? recibido() - gastado() - sinAnotar().q : 0)), antes: v.f === hoy() ? antes : v.m ? v : null }; };
// Todo lo que cambió desde la última cuenta: tamaño, precios y compras corregidas
function cambios() {
  const v = laVezPasada(), o = []; if (!v?.t) return o; const ahora = partesObra(), m = pedido(''), cs = conNumero(), cuanto = c => (sinValor(c) && !vale(c) ? t('sinpre') : dinero(vale(c))), que = c => (!unSolo(c) ? t('et_' + (c.et || 'todo')) : cosa([junta(c)[0].id, junta(c)[0].n]));
  if (v.x.join() !== ahora.join()) {
    // Cuánto más (o menos) hay que comprar por el tamaño: lo que ya se compró no se ahorra
    const ya = deEstaObra(), dif = [...new Set([...Object.keys(m), ...Object.keys(v.m)])].map(id => [id, Math.max(0, (m[id] || 0) - (ya[id] || 0)) - Math.max(0, (v.m[id] || 0) - (ya[id] || 0))]).filter(([, n]) => Math.abs(n) > 0.004), q = dif.reduce((a, [id, n]) => a + n * (S.precio[id] || 0), 0), sin = dif.filter(([id]) => !S.precio[id] && m[id]).map(([id]) => id);
    o.push([t('fam_cambio', juntar(v.x.filter(x => !ahora.includes(x))) || t('fam_nada'), juntar(ahora.filter(x => !v.x.includes(x))) || t('fam_nada')), q > 0.004 || (q < -0.004 && !sin.length) ? t(q > 0 ? 'fam_sube' : 'fam_baja', dinero(Math.abs(q))) : '', sin.length ? t('fam_sincontar', nombres(sin)) : ''].filter(Boolean).join(' '));
  }
  const tocadas = new Set();
  for (const a of v.cs) {
    const c = cs.find(q => q.i === a.i); if (!c) { o.push(t('fam_quito', dia(a.f), que(a), cuanto(a))); continue; } if (JSON.stringify([c.xs, c.pago]) === JSON.stringify([a.xs, a.pago])) continue;
    for (const x of a.xs) tocadas.add(x.id); o.push(sinValor(a) && que(a) === que(c) ? t('fam_puso', dia(a.f), que(c), cuanto(c)) : t('fam_corrigio', dia(a.f), `${que(a)} = ${cuanto(a)}`, `${que(c)} = ${cuanto(c)}`));
  }
  const ps = Object.keys(m).filter(id => !tocadas.has(id) && v.p[id] && S.precio[id] && v.p[id] !== S.precio[id]).map(id => `${nom(id).toLowerCase()} ${dinero(v.p[id])} → ${dinero(S.precio[id])}`); if (ps.length) o.push(t('fam_precios', ps.join(', ')));
  // Lo pagado distinto de lo calculado se dice: es lo que quien paga no puede adivinar
  for (const c of cs) if (c.e && c.pago && Math.abs(c.pago - c.e) >= 1 && !v.cs.some(a => a.i === c.i && a.pago === c.pago)) o.push(t(c.pago > c.e ? 'fam_costomas' : 'fam_costomenos', que(c), dinero(c.pago), dinero(Math.abs(c.pago - c.e)), dinero(c.e)));
  const k = costoObra(), nuevo = k.sin.filter(id => !v.t.sin.includes(id)), ya = v.t.sin.filter(id => !k.sin.includes(id) && S.precio[id]);
  if (v.t.sin.length < 4 && (Math.abs(k.q - v.t.q) > 0.004 || nuevo.length || ya.length)) o.push(t('fam_obra', dinero(v.t.q), dinero(k.q)) + (ya.length ? ' ' + t('fam_yaprecio', juntar(ya.map(id => m[id] ? `${nom(id).toLowerCase()} (${dinero(m[id] * S.precio[id])})` : nom(id).toLowerCase()))) : '') + (k.sin.length ? ' ' + t('fam_sincontar', nombres(k.sin)) : ''));
  return o;
}
const partesObra = () => S.lista.map(x => (x.n > 1 ? `${x.n} × ` : '') + (x.t.tipo === 'cuarto' ? corta0(x) : x.t.para && esTramo(x) ? `${x.t.piezas > 1 ? t('varias_' + (x.t.que || 'columna'), x.t.piezas) : t('q_' + (x.t.que || 'columna')).toLowerCase()} ${x.t.a} × ${x.t.b} cm` : nombre(x, true)));
function notasFamilia() {
  const abiertas = nombresEtapas().filter(k => !hecha(k)), ej = S.lista.filter(x => deMuestra(x) && (!hayEtapas() || abiertas.some(k => deEtapa(k).includes(x)))), hay = porComprar('').length;
  const ex = [['techo', 'f_fija'], ['piso', 'f_selecto'], ['ceramica', 'f_estuque']].filter(([k]) => S.lista.some(x => x.t[k] || x.t.tipo === k)).map(([, q]) => t(q)); return [hay && ex.length ? t('noentra', juntar(ex)) : '', hay ? t('fam_solo') : '', hay && ej.length ? t('fam_ej', partesEj(ej)) : ''].filter(Boolean);
}
const textoFamilia = () => en(() => { const [uno, ...mas] = ahoraFamilia(); return [`*${uno}*`, '', t('fam_hola', rotulo() || nombresBase()), ...mas.map(x => `- ${x}`), ...filasFamilia().map(f => (f.parte ? `\n*${f.parte}*` : `${f.ya ? '✓' : '•'} ${f.nom}${f.det ? `: ${f.det}` : ''}${f.n ? ` = ${f.n.replace(' +', ' ' + t('omas'))}` : ''}`)), '', ...notasFamilia()].join('\n').trim(); });
const ICONO_ET = { base: 'piedrin', paredes: 'b14', techo: 'lamina', piso: 'cemento', repello: 'arena', ceramica: 'ceramica', '': 'b14' };

const ligaCuentas = () => `<button class="enl" data-a="compras">${t('miscompras')}${recibido() ? `: ${t(recibido() >= gastado() ? 'queda' : 'debe').toLowerCase()} ${dinero(Math.abs(recibido() - gastado()))}` : gastado() ? ': ' + dinero(gastado()) : ''}</button>`;
function pintarLista() {
  const cab = cabeza(`<button class="nomobra" data-a="obras" aria-label="${t('misobras')}: ${esc(nombreObra(obra()))}"><span>${S.obras.length > 1 || obra().nombre ? esc(nombreObra(obra())) : t('lista')}</span>${icono('abajo')}</button>`);
  if (!S.lista.length) { app.innerHTML = `${cab}<section class="vacia"><div class="trio">${['b14', 'cemento', 'arena'].map(foto).join('')}</div><h2>${t('vacia')}</h2><p>${t('vacia2')}</p><button class="pri" data-a="ir" data-v="inicio">${t('empezar')}</button>${compras().length || obra().recibos?.length ? ligaCuentas() : ''}</section>`; return; }
  const acabo = compras().length && !S.verPide && !porComprar('').length, sinP = porComprar().some(([id]) => !S.precio[id]);
  const et = etapaVista(), m = todo(), aparte = S.verPide && (!contraTodo() || obra().pideEt), pide = S.verPide ? contra() : pedido(et), tiene = S.verPide ? {} : yaTiene(et), queda = S.verPide ? pide : resta(et), mios = S.lista.filter(x => x.t.ej).every(propia), gris = deEjemplo(S.lista), me = et || aparte ? {} : gris, ids = C.ORDEN.filter(id => pide[id]), elige = [...new Set(ids.map(queEs).filter(Boolean))];
  const filas = ids.map((id, i) => {
    const n = pide[id], ya = tiene[id] || 0, f = queda[id] || 0, hecho = !f;
    return `<li class="${hecho ? 'hecho' : ''}"><button class="chq" role="checkbox" aria-checked="${hecho}" data-a="tengo" data-v="${id}" data-n="${n}" aria-label="${t('comprado')}: ${nom(id)}">${icono('visto')}</button>${foto(id)}<button class="mat" ${S.verPide ? 'disabled' : ''} data-a="compra" data-v="${id}" aria-label="${t('anotarde', nom(id))}"><span>${nom(id)}</span><small>${detalle(id)}${menos(id)}${id === 'cemento' && !et && !S.verPide && S.lista.some(esBase) && carece(S.lista, 'cimiento').length ? `. <b>${carece(S.lista, 'cimiento').length < S.lista.filter(esBase).length ? t('sincimiento2') : t('sincimiento')}</b>` : ''}${me[id] && !ya && (id === 'cemento' || mios) ? ` <em>${t(mios ? 'pormio' : me[id] > m[id] - 0.01 ? 'todoej' : 'parteej', cantidad(id, C.comprar(id, me[id])), unidad(id, C.comprar(id, me[id])))}</em>` : ''}${ya && !hecho ? ` <i class="pto">·</i> <mark>${S.verPide ? t(f === 1 ? 'falta1' : 'faltan', cantidad(id, f) + (S.lang === 'ko' ? unidad(id, f) : '')) : t('yatiene', cantidad(id, id === 'cemento' ? Math.floor(ya + 1e-6) : ya) + (S.lang === 'ko' ? unidad(id, ya) : ''), cantidad(id, n) + (S.lang === 'ko' ? unidad(id, n) : ''))}</mark>` : hecho && ya > n + 1e-6 ? ` <mark>${t(ya - n === 1 ? 'sobra1' : 'sobran', cantidad(id, id === 'cemento' ? Math.floor(ya - n + 1e-6) : ya - n) + (S.lang === 'ko' ? unidad(id, ya - n) : ''))}</mark>` : ''}</small></button><div class="cant${gris[id] ? ' ej' : ''}"${S.verPide ? '' : ` data-a="compra" data-v="${id}"`}>${id === 'ceramica' && !S.verPide && esp().caja ? `<b>${cajasDe(hecho ? n : f)}</b><i>${enCajas(hecho ? n : f)}<br>${soloUnidad(id, hecho ? n : f)}</i>` : `<b>${cantidad(id, hecho || S.verPide ? n : f)}</b><i>${unidad(id, hecho || S.verPide ? n : f)}</i>`}</div>${S.verPide ? `<div class="pre"><label for="q-${id}">${t('lepidieron')}</label><span class="caja"><input id="q-${id}" maxlength="8" data-q="${id}" data-n="${n}" inputmode="decimal" autocomplete="off" enterkeyhint="${i < ids.length - 1 ? 'next' : 'done'}" value="${S.pide[id] ?? ''}"></span><b>${lineaVe(id, n)}</b>${dichoAntes(id) ? `<p class="antes">${t('antesdijo', dia(dichoAntes(id).f), conUnidad(id, dichoAntes(id).n))}</p>` : ''}${aparte ? (esBlock(id) ? `<p class="veredicto" data-b="${id}" aria-live="polite">${veredictoBlock(id, n)}</p>` : '') : id === 'cemento' ? desglose() : esBlock(id) ? `<p class="veredicto" data-b="${id}" aria-live="polite">${veredictoBlock(id, n)}</p>` : /^v\d/.test(id) ? `${desgloseHierro(id)}<p class="veredicto" data-h="${id}" aria-live="polite">${dudaHierro(id, n)}</p>` : ''}</div>` : ''}${S.verPrecio ? `<div class="pre din"><label for="p-${id}">${t('preciode', unaDe(id))}</label><span class="caja"><i>${signo()}</i><input id="p-${id}" maxlength="9" data-p="${id}" data-n="${f}" inputmode="decimal" autocomplete="off" enterkeyhint="${i < ids.length - 1 ? 'next' : 'done'}" value="${precioVe(id)}"></span><b>${lineaPrecio(id, f)}</b>${hecho ? '' : refTxt(id)}</div>` : ''}</li>`;
  }).join('');
  app.innerHTML = `${cab}${tiraEtapas()}${et ? cabezaEtapa(et) : `${S.lista.length > 1 ? `<details class="trabs" ${verTrab ? 'open' : ''}><summary><span>${titulosTrabajos()}</span>${icono('abajo')}</summary>` : ''}<ul class="trab">${S.lista.map(x => `<li><button data-a="editar" data-v="${x.id}">${nombre(x, true)}${deMuestra(x) ? ` <mark>${t(propia(x) ? 'deantes' : 'ejemplo1')}</mark>` : ''}</button><div class="num chico"><button data-a="veces" data-v="${x.id}" data-n="-1" aria-label="${t(cuantos(x) > 1 ? 'menos' : 'quitar')}: ${nombre(x)}">${icono(cuantos(x) > 1 ? 'menos' : 'borrar')}</button><button class="cuan" data-a="cuantos" data-v="${x.id}" aria-label="${t('cuantosson')}: ${nombre(x)}">${cuantos(x)}</button><button data-a="veces" data-v="${x.id}" data-n="1" aria-label="${t('mas')}: ${nombre(x)}">${icono('mas')}</button></div></li>`).join('')}</ul>${S.lista.length > 1 ? '</details>' : ''}`}
  ${otroLargo(deEtapa()) ? `<p class="ojo ejs">${otroLargo(deEtapa())}</p>` : ''}${S.verPrecio && !S.verPide ? '' : cajaEjemplo()}${S.verPide && viejo() ? `<div class="ojo ejs"><p>${t('viejo')}</p><div class="mases"><button data-a="pidesirve">${t('viejo_si')}</button><button data-a="pideborra">${t('viejo_no')}</button></div></div>` : ''}${S.verPide ? `<button class="enl marque" data-a="salircomparar">${t('sincomparar')}</button>${compras().length ? `<fieldset class="cuentade marque"><legend>${t('cuentade')}</legend><div class="ops"><button data-a="contra" data-v="1" aria-pressed="${contraTodo()}">${t(obra().pideEt ? 'c_etapa' : 'c_todo')}</button><button data-a="contra" data-v="" aria-pressed="${!contraTodo()}">${t('c_resto')}</button></div></fieldset>` : ''}${obra().pideEt ? '' : `<div class="campo monto"><label for="c-monto">${t('monto')}</label><div class="caja sola"><i>${signo()}</i><input id="c-monto" data-monto="1" maxlength="12" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${obra().monto || ''}"></div><p class="veredicto" aria-live="polite">${dichoMonto()}</p><p class="nota sinm">${t('montosin')}</p>${costoObra().sin.length ? `<button class="enl" data-a="verprecio">${t('cuantocuesta')}</button>` : ''}</div>`}<p class="nota marque">${t('ojopide')}</p>` : '<p class="marque"></p>'}${!S.verPide && !S.verPrecio && !Object.keys(S.precio).length && !acabo ? `<button class="enl cuesta" data-a="verprecio">${t('cuantocuesta')}</button>` : ''}${S.verPrecio && !S.verPide && !acabo ? aproximado() : ''}${S.verPrecio && !S.verPide && (acabo || !aproximado()) && ids.filter(id => !S.precio[id]).length > 2 ? `<div class="ojo ejs"><p>${t('nosabeprecio')}</p><div class="mases"><button data-a="pedirprecios">${t('pedirprecios')}</button></div></div>` : ''}<div class="alcz">${paraQueAlcanza()}</div>${S.verPrecio && !S.verPide && !acabo && !recibido() ? `<button class="enl alc marque" data-a="compras">${t('quealcanza')}</button>` : ''}<ul class="mats${S.verPrecio ? ' conp' : ''}${S.verPide ? ' compara' : ''}">${filas}</ul>${!et && !aparte && ['cemento', 'arena', 'piedrin', 'pegamento'].some(id => pide[id] && conCemento(id) > 1) ? `<p class="nota">${t('sumauna')}</p>` : ''}${S.verPrecio && !S.verPide ? cajaEjemplo() : ''}${et && !S.verPide ? notaRezago(et) + (deAntes(et) ? `<p class="nota"><b>${deAntes(et)}</b></p>` : '') : ''}${S.verPrecio && !S.verPide && pide.ceramica && new Set(S.lista.filter(x => x.t.tipo === 'ceramica' || x.t.ceramica).map(x => x.t.pieza || 45)).size > 1 ? `<p class="nota">${t('dospisos')}</p>` : ''}${S.verPide ? '' : `<p class="nota">${t(S.verPrecio ? 'solomat' : 'marque')}</p>`}${(xs => (xs.length ? `<p class="nota">${t('demasya', xs.map(cosa).join(', '))}</p>` : ''))(deMas().filter(([id]) => !et || (pedido('')[id] ? pedido(et)[id] : et === 'techo')))}${et ? `${porComprar().length ? `<button class="sec pregunta" data-a="yacompre">${icono('visto')}${t('yacompre')}</button>` : ''}` : ''}
  ${!et && !(S.verPide && obra().pideEt) && sobranBlocks() > 4 ? `<label class="sino"><input type="checkbox" data-c="descuenta" ${descuenta(S.lista) ? 'checked' : ''}><span></span>${t('nodescuenta', sobranBlocks())}</label>` : ''}${S.verPide ? `<button class="sec pregunta" data-a="preguntar" ${hayDiferencia() ? '' : 'hidden'}>${t('preguntar')}</button>` : ''}${et || (S.verPide && obra().pideEt) ? '' : masEstructura(S.lista)}${elige.length ? `<button class="sec pregunta" data-a="ferre">${t(elige.some(k => !esp()[k]) ? 'ferre' : 'ferre2')}</button>` : ''}${pesoHierro() ? `<p class="nota">${pesoHierro()}</p>` : ''}${et && notasEtapa(et) ? `<p class="nota">${notasEtapa(et)}</p>` : ''}${S.lista.some(x => x.t.tipo === 'cuarto' && !x.t.pegado && x.n > 1) ? `<p class="nota">${t(S.lista.some(x => x.t.pegado) ? 'pegados2' : 'pegados')}</p>` : ''}
  <div class="enlaces">${ligaCuentas()}${pide.cemento && !S.verPide ? `<button class="enl" data-a="averme">${t('vermezcla')}</button>` : ''}<button class="enl" data-a="como">${t('como')}</button><button class="enl" data-a="otrotrabajo">${t('otrotrabajo')}</button><button class="enl" data-a="verpide">${t(S.verPide ? 'sincomparar' : 'comparar')}</button><button class="enl" data-a="verprecio">${t(S.verPrecio ? 'sinprecios' : 'conprecio')}</button></div>${et ? '' : `<button class="borra" data-a="borrar">${icono('borrar')}${t('borrar')}</button>`}<div class="accion">${S.verPrecio && !acabo && !(et && hecha(et)) ? `<p class="total" aria-live="polite">${sumar()}</p>` : ''}${et && hecha(et) && siguiente() ? `<button class="pri" data-a="sigue" data-v="${siguiente()}">${t('sigue', t('et_' + siguiente()))}${icono('sigue')}</button>` : S.verPide ? barraPide() : `<button class="pri" data-a="enviar" data-v="${acabo ? 1 : ''}">${icono('enviar')}${t(acabo ? 'mandarcuentas' : et || (S.verPide && obra().pideEt) ? 'enviaretapa' : 'enviar')}</button>`}</div>`;
  dichoTotal = ''; dibujarEtapa(et);
}
const notaRezago = et => rezagadas().filter(q => q !== et).map(q => `<p class="nota"><b>${rezago(q)}</b></p>`).join('');
const rezago = q => t('rezago', t('et_' + q), porComprar(q).map(([id, n]) => `${conUnidad(id, n)} (${nom(id).toLowerCase()})`).join(', '));
// Lo que va con medidas de ejemplo: se revisa en una sola hoja
const porRevisar = () => S.lista.filter(x => x.t.ej), deEstructura = () => S.lista.filter(x => x.t.ej || x.t.vio);
// El cuarto con que abre la app también es un ejemplo hasta que alguien lo toca o dice que es el suyo
const sinMedir = x => x.t.tipo === 'cuarto' && !x.t.medida && x.t.largo === 4 && x.t.ancho === 3 && x.t.alto === 2.4, deMuestra = x => x.t.ej || sinMedir(x);
// Si ya le cambió las medidas a esa parte, no es un ejemplo de la app: solo falta confirmarla
const suya = x => { if (!esTramo(x) || !x.t.ej) return false; const b = S.lista.find(q => q.id === x.t.para), z = tramoPara(x.t.que || 'columna', b); return !!z && ['a', 'b', 'varilla', 'varillas', 'estribo', 'cada'].some(k => String(x.t[k] ?? '') !== String(z[k] ?? '')); };
// El largo escrito a mano no sigue al cuarto: si ya no es el contorno, se dice
const otroLargo = (xs = S.lista) => xs.filter(x => esTramo(x) && (x.t.que || 'columna') !== 'columna').map(x => [x, S.lista.find(b => b.id === x.t.para && b.t.tipo === 'cuarto')]).filter(([x, b]) => b && Math.abs(x.t.largo - K.contorno(b.t)) > 0.05).map(([x, b]) => t('nocontorno', t('q_' + x.t.que), met(x.t.largo), met(K.contorno(b.t)), corta(b))).join(' ');
const juntar = k => (k.length > 1 ? k.slice(0, -1).join(', ') + t('y') + k.at(-1) : k[0] || '');
// Al confirmar se dice cuántas columnas son: ese número no puede pasar sin verse
const conCuantas = xs => juntar(xs.map(x => (x.t.tipo === 'cuarto' ? t('f_medcuarto') : nombre(x, true))));
function partesEj(xs = S.lista.filter(deMuestra)) {
  const de = ys => juntar([...(ys.some(esBase) ? [t('f_medcuarto')] : []), ...PARTES.filter(q => ys.some(x => esTramo(x) && (x.t.que || 'columna') === q)).map(q => t({ cimiento: 'f_cimiento', columna: 'f_columnas', solera: 'f_soleras' }[q]))]), bs = S.lista.filter(esBase);
  if (bs.length < 2) return de(xs);
  const suelto = xs.filter(x => esTramo(x) && !bs.some(b => b.id === x.t.para));
  return [...bs.map(b => [corta(b), xs.filter(x => x === b || x.t.para === b.id)]).filter(([, y]) => y.length).map(([k, y]) => `${k} (${de(y)})`), ...(suelto.length ? [de(suelto)] : [])].join('; ');
}
// Las medidas que la persona ya confirmó en otra obra: basta con decir que sirven también para esta
const usual = x => { const q = x.t.que || 'columna', m = S.mio?.[q]; return !!(x.t.ej && m?.vio && ['a', 'b', 'varilla', 'varillas', 'estribo', 'cada'].every(k => m[k] === x.t[k])); };
// Muchos albañiles dan un solo monto, no cantidades: se compara con lo que cuesta el material de la lista
function dichoMonto() {
  const m = obra().monto; if (!m) return ''; const c = contraTodo() ? costoObra() : costo(''), q2 = +c.q.toFixed(2); if (c.sin.length) { const deTodo = contraTodo() && compras().some(sinValor), q = entreCuanto(deTodo ? pedido('') : resta('')), ya = contraTodo() && !deTodo ? gastado() : 0; if (!q) return t('monto_sin', dinero(m), c.sin.length); const a = q.a + ya, b = q.b + ya, red = n => dinero(Math.round(n / 100) * 100); return t('monto_ref', q.corto(q.con), dinero(Math.floor(a / q.paso) * q.paso), dinero(Math.ceil(b / q.paso) * q.paso)) + ' ' + (m < a ? t('monto_poco') : q.sin.length ? t(m <= b ? 'monto_justo' : 'monto_queda', q.corto(q.sin), dinero(Math.max(0, m - Math.ceil(b / q.paso) * q.paso)), dinero(m - Math.floor(a / q.paso) * q.paso)) : m <= Math.ceil(b / q.paso) * q.paso ? t('monto_cabe') : t('monto_arriba', dinero(m - Math.ceil(b / q.paso) * q.paso))); } c.q = q2; const d = m - q2; return Math.abs(d) <= c.q * 0.03 ? t('monto_igual', dinero(c.q)) : t(d > 0 ? 'monto_mas' : 'monto_menos', dinero(Math.abs(d)), dinero(c.q));
}
const cajaEjemplo = () => { const de = deEtapa(), ej = de.filter(deMuestra), mio = ej.filter(usual); return mio.length && mio.length === ej.filter(esTramo).length ? `<div class="ojo ejs"><p>${t(mio.some(x => x.t.vuelve) ? 'cambiocaja' : 'miocaja', conCuantas(mio))}</p><div class="mases"><button data-a="miosi">${t('miosi')}</button><button data-a="revisar">${t('revisar')}</button></div></div>` : ej.length ? `<div class="ojo ejs"><p>${t(etapaVista() && hecha(etapaVista()) ? 'ejcaja2' : S.soyAlb || ej.every(propia) ? 'ejcajaa' : 'ejcaja', partesEj(ej))}</p><button class="enl" data-a="revisar">${t('revisar')}</button></div>` : deEstructura().some(x => de.includes(x)) ? `<div class="ojo ejs"><p>${sello()}</p><button class="enl" data-a="revisar">${t('revisar')}</button></div>` : ''; };
// Lo que la ferretería lee arriba: de ejemplo, o quién dijo que esas son
// Lo que la persona ya cambió a sus medidas no es un ejemplo de la app: solo falta que lo confirmen
const propia = x => usual(x) || suya(x);
const sello = (de = deEtapa()) => S.sinSaludo && de.some(deMuestra) ? t('s_solo', partesEj(de.filter(deMuestra))) : [de.some(x => deMuestra(x) && !propia(x)) ? t('s_ejemplo', partesEj(de.filter(x => deMuestra(x) && !propia(x)))) : '', de.some(x => deMuestra(x) && propia(x)) ? t(de.some(x => deMuestra(x) && !propia(x)) ? 's_porconf2' : 's_porconf', partesEj(de.filter(x => deMuestra(x) && propia(x)))) : '', ...['alb', 'ing'].map(v => { const xs = de.filter(x => x.t.vio === v); return xs.length ? t('s_vio_' + v, partesEj(xs)) : ''; })].filter(Boolean).join(' ');
const tieneEjemplo = x => { const b = S.lista.find(q => q.id === x.t.para), q = x.t.que || 'columna'; if (!b) return true; const m = S.mio; S.mio = {}; const e = tramoPara(q, b); S.mio = m; return ['a', 'b', 'varilla', 'varillas', 'estribo', 'cada'].every(k => e[k] === x.t[k]); };
const renglonTrabajo = x => (x.n > 1 ? `${x.n} × ` : '') + nombre(x, true) + (deMuestra(x) ? ` (${t(propia(x) ? 'deantes' : 'ejemplo1').toLowerCase()})` : '');
const hierroDe = x => { const c = nombre(x, true), k = c.match(/ \([^()]*\)$/)?.[0].length || 0, l = nombre(x); return l.slice(c.length - k, l.length - k).replace(/^, /, ''); };
const bajoDe = x => { if (x.t.que !== 'cimiento') return ''; const b = S.lista.find(q => q.id === x.t.para); return b?.t.bajo ? `, ${hilBajo(b.t.bajo)}` : ''; };
// Quien no es del oficio no conoce estas palabras, y son las que usa el albañil
const palabrasObra = () => (S.lista.some(esTramo) ? `<details class="glosa"><summary>${t('glosa')}${icono('abajo')}</summary><dl>${['solera', 'estribo', 'traslape', 'costanera'].map(k => `<dt>${t('gl_' + k)}</dt><dd>${t('gd_' + k)}</dd>`).join('')}</dl></details>` : '');
let verUna = false;
// La pregunta «¿es tal cual?» que quedó abierta en una parte sigue ahí aunque se confirme otra
let porDecir = {};
const talCual = (x, v) => `<legend>${t('talcual_' + v)}</legend><div class="mases"><button data-a="quien" data-si="1" data-k="${x.id}" data-v="${v}">${t('talcual_si')}</button><button data-a="cambiarla" data-v="${x.id}">${t('talcual_no')}</button></div>`;
function hojaRevisar() {
  if (!hoja.className) porDecir = {}; const ej = porRevisar(), y = hoja.querySelector('.glosa') ? hoja.querySelector('.papel').scrollTop : 0, sabe = S.soyAlb || !ej.length || ej.every(usual) || deEstructura().some(x => x.t.vio), quien = x => porDecir[x.id] && x.t.ej ? `<fieldset>${talCual(x, porDecir[x.id])}</fieldset>` : `<fieldset><legend>${t('quien')}</legend><div class="ops" role="group">${['', 'alb', 'ing'].map(v => `<button data-a="quien" data-k="${x.id}" data-v="${v}" aria-pressed="${v === (x.t.vio || '')}"><b>${t('vio_' + v)}</b></button>`).join('')}</div></fieldset>`;
  const fila = (x, det, pie) => `<li><p><b>${nombre(x, true)}</b>${det}</p><button class="enl" data-a="cambiarla" data-v="${x.id}" aria-label="${t('cambiar')}: ${nombre(x, true)}">${t('cambiar')}</button>${pie}</li>`;
  abrir(`${ej.length ? (S.soyAlb || ej.every(usual) ? `<button class="pri" data-a="soyalb">${t('confirmatodas')}</button>` : `<p>${t(ej.every(propia) ? 'revisar3' : 'revisar2', juntar(PARTES.filter(q => ej.some(x => (x.t.que || 'columna') === q)).map(q => t({ cimiento: 'f_cimiento', columna: 'f_columnas', solera: 'f_soleras' }[q]))))}</p><button class="pri" data-a="consulta">${t('consulta')}</button>${ej.length ? `<button class="enl" data-a="soyalb">${t('soyalb')}</button>` : ''}`) : ''}${otroLargo() ? `<p class="ojo ejs">${otroLargo()}</p>` : ''}<ul class="revs">${S.lista.filter(sinMedir).map(x => fila(x, t('demuestra'), `<button class="sec" data-a="esmia" data-v="${x.id}">${t('esmia')}</button>`)).join('')}</ul>${sabe ? '' : `<details class="una" ${verUna || ej.length === 1 ? 'open' : ''}><summary>${t('unaporuna')}${icono('abajo')}</summary>`}<ul class="revs">${deEstructura().map(x => fila(x, hierroDe(x) + bajoDe(x), quien(x))).join('')}</ul>${sabe ? '' : '</details>'}${palabrasObra()}<button class="sec" data-a="cerrar">${t('listo')}</button>`, t('revisar')); if (y) hoja.querySelector('.papel').scrollTop = y;
}
const textoConsulta = () => en(() => [t('c_hola', S.lista.filter(b => porRevisar().some(x => x.t.para === b.id)).map(nombre).join('; ')), '', ...porRevisar().map(x => `• ${nombre(x)}${bajoDe(x)}`), '', t('c_fin')].join('\n'));
const menos = id => (esBlock(id) && descuenta(S.lista) && huecos()[id] > 4 ? ', ' + t('yamenos') : '');
const vende = id => detalle(id) + menos(id) + (queEs(id) && !esp()[queEs(id)] ? ', ' + t('nose_' + queEs(id)) : '');
const notas = () => [pesoHierro(), ...(etapaVista() ? [t('s_etapa', t('et_' + etapaVista()).toLowerCase()), notasEtapa(etapaVista())] : [falta()])].filter(Boolean), tituloLista = () => t('s_titulo') + (etapaVista() ? ` · ${t('et_' + etapaVista())}` : '');
const pesoHierro = () => { const q = C.quintales(Object.fromEntries(porComprar(S.verPide ? obra().pideEt || '' : undefined))); return q && S.pais === 'gt' ? t(num(q, 1) === '1' ? 'quintal1' : 'quintales', num(q, 1)) : ''; };
// La pregunta se lee antes de copiarla; quien no usa español ve también lo que dice en su idioma
let pregunta = '';
const textoMezcla = () => en(() => { const z = C.tanda(S.mezcla, S.sacos), con = S.mezcla[0] === 'c', l = (k, n) => `• ${t(k)}: ${cuarto(n)} ${t(n > 0.87 && n < 1.13 ? 'cubeta1' : 'cubetas')}`; return [`${t('mezcla')}: ${t('k_' + S.mezcla).toLowerCase()} (${prop(S.mezcla)})`, `• ${t('cemento')}: ${medio(S.sacos)} ${t(S.sacos > 1 ? 'sacos' : 'saco1')} (${S.saco} kg)`, l('arena', z.arena), ...(con ? [l('piedrin', z.piedrin), l('agua', z.agua)] : []), '', t('misma')].join('\n'); });
function hojaPregunta(f, tit = 'consulta') {
  paraFam = false;  pregunta = f(); const q = paraQuien(), e = S.envio; S.envio = S.lang; const propia = f(); S.envio = e; hoja.innerHTML = '';
  abrir(`${q === S.lang ? '' : `<p>${t('enespanol')}</p>`}<blockquote lang="${q}">${esc(pregunta)}</blockquote>${q === S.lang ? '' : `<details><summary>${t('quedice')}${icono('abajo')}</summary><blockquote>${esc(propia)}</blockquote></details>`}<button class="pri" data-a="copiapreg">${t(tit === 'consulta' ? 'copiarpreg' : 'copiar')}</button>`, t(tit));
}
let deEnviar = false;
function hojaFerre(v) { deEnviar = v === 'enviar'; hoja.innerHTML = '';
  const ks = [...new Set(Object.keys(pedido()).map(queEs).filter(Boolean))];
  abrir(`<p class="nota">${t('ferre1')}</p><div class="campo"><label for="c-lugar">${t('lugar')}</label><div class="caja sola"><input id="c-lugar" data-lugar="1" autocomplete="off" maxlength="300" enterkeyhint="done" placeholder="${t('lugarej')}" value="${esc(obra().lugar || '')}"></div></div>${ks.map(k => (k === 'caja' ? `<div class="campo"><label for="c-caja">${t('t_caja')}</label><div class="caja sola"><input id="c-caja" data-esp="caja" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${esp().caja || ''}"><i>m²</i></div></div>` : `<fieldset><legend>${t('t_' + k)}</legend><div class="ops${ESP[k].length > 2 ? ' dosc' : ''}" role="group">${ESP[k].concat('').map(v => `<button data-a="esp" data-k="${k}" data-v="${esc(v)}" aria-pressed="${(esp()[k] || '') === v}"><b>${v || t('nose')}</b></button>`).join('')}</div></fieldset>`)).join('')}<button class="pri" data-a="${deEnviar ? 'enviar' : 'cerrar'}">${t('listo')}</button>`, t('ferre'));
}
const rotulo = () => (S.obras.length > 1 ? nombreObra(obra()) : obra().nombre);
const porComprar = et => Object.entries(resta(et));
const renglonTexto = ([id, n]) => { const d = vende(id), u = unidad(id, n); return `${cantidad(id, n)} ${u ? u + ' · ' : ''}${nom(id)}${d ? ` (${d.replace(/^de /, '')})` : ''}`; };
// Si ya mandó una lista de esta obra y cambió, el mensaje lo dice: así la ferretería no cotiza las dos
// Cada etapa se manda por su lado: pedir las paredes no corrige lo que se pidió para el cimiento
const firma = () => JSON.stringify(Object.entries(pedido())), mandados = () => (typeof obra().mandado === 'object' && obra().mandado) || {}, saludo = () => S.sinSaludo ? t('s_neutro') : (mandados()[etapaVista()] && mandados()[etapaVista()] !== firma() ? t('s_corr') : t('s_fin')) + (obra().lugar ? ' ' + t('entrega', obra().lugar) : '');
const mandado = () => { if (paraFam) contado(); else obra().mandado = { ...mandados(), [etapaVista()]: firma() }; guardar(); };
const textoLista = () => en(() => [saludo(), '', `*${tituloLista()}${rotulo() ? ': ' + rotulo() : ''}*`, ...(sello() ? [sello(), ''] : []), ...deEtapa().map(renglonTrabajo), '', ...(Object.keys(yaTiene(etapaVista())).length ? [t('faltacomprar')] : []), ...porComprar().map(renglonTexto), '', ...notas()].join('\n').trim());
// En Guatemala la ferretería lee español, aunque la app esté en otro idioma
const paraQuien = () => (S.lang === 'es' ? 'es' : paraFam ? S.envioFam || S.lang : S.envio || (S.pais === 'gt' ? 'es' : S.lang));
function en(f) { const l = S.lang; S.lang = paraQuien(); poner(S.lang); try { return f(); } finally { S.lang = l; poner(l); } }
// La hoja que recibe la ferretería: primero se ve, después se manda
let archivo = null, dibujoHoja = null;
const pesoTrabajo = x => { const m = C.calcular(x.t).m; return x.t.tipo === 'cuarto' || x.t.tipo === 'pared' ? (m.b14 || m.b19 || m.b9 || 0) * x.n : 0; };
const fecha = () => new Date().toLocaleDateString({ es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[S.lang], { day: 'numeric', month: 'long' });
const dibujoHojaDe = (x, et) => (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; K.ponerBase(1); pintarObra(c.getContext('2d'), w, h, x, et); return c; };
async function enviar() {
  if (S.verPide) { obra().et = obra().pideEt || ''; dejarComparar(); guardar(); quieroScroll(); }
  if (!paraFam && !porComprar().length) { if (!compras().length) { aviso(t('todocomprado')); return; } paraFam = true; } const x = [...S.lista].sort((a, b) => pesoTrabajo(b) - pesoTrabajo(a)).find(pesoTrabajo);
  await Promise.all(['800 40px "Big Shoulders"', '400 34px "Hanken Grotesk"', '700 40px "Hanken Grotesk"'].map(f => document.fonts?.load(f)));
  const lienzo = await imagen(en(() => (paraFam ? {
    titulo: t('fam_tit'), obra: rotulo(), fecha: fecha(), trabajos: [nombresBase()], grande: ahoraFamilia()[0], sello: ahoraFamilia().slice(1), filas: filasFamilia().map(f => ({ ...f, img: f.img && IMG(f.img), u: '' })), notas: notasFamilia(), pie: 'Al Hilo', altoDibujo: 400, dibujo: x?.t.tipo === 'cuarto' && dibujoHojaDe(x, toca() || ''),
  } : {
    titulo: etapaVista() ? t('et_' + etapaVista()) : t('s_titulo'), obra: rotulo(), fecha: fecha(), trabajos: deEtapa().map(renglonTrabajo),
    filas: porComprar().map(([id, n]) => ({ img: IMG(FOTO(id)), nom: nom(id), det: vende(id), n: cajasDe(n) && id === 'ceramica' ? cajasDe(n) : cantidad(id, n), u: cajasDe(n) && id === 'ceramica' ? enCajas(n) : unidad(id, n) })), notas: [...notas(), obra().lugar && t('entrega', obra().lugar)].filter(Boolean), sello: sello(), pie: 'Al Hilo',
    altoDibujo: x?.t.tipo === 'pared' ? 300 : 380, dibujo: x && ((w, h) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; if (x.t.tipo === 'cuarto') return dibujoHojaDe(x, etapaVista())(w, h); else { g.scale(2.6, 2.6); dibujar(g, w / 2.6, h / 2.6, x.t, encuadre(x.t, w / 2.6, h / 2.6), { prog: 1, mudo: true }); } return c; }),
  })));
  dibujoHoja = lienzo.toDataURL('image/jpeg', 0.9); archivo = new File([bytes(dibujoHoja)], 'materiales.jpg', { type: 'image/jpeg' });
  const puede = window.Capacitor?.isNativePlatform?.() || navigator.share, q = paraQuien(), completa = paraFam || !([...new Set(porComprar().map(([id]) => queEs(id)))].some(k => k && !esp()[k]) || !obra().lugar);
  abrir(`<div class="ops" role="group" ${porComprar('').length ? '' : 'hidden'}>${[0, 1].map(k => `<button data-a="parafam" data-v="${k}" aria-pressed="${paraFam === !!k}"><b>${t(k ? 'para_c' : 'para_f')}</b></button>`).join('')}</div>${S.lang === 'es' ? '' : `<div class="ops" role="group" aria-label="${t('idiomalista')}">${[['es', 'Español'], S.lang === 'ko' ? ['ko', '한국어'] : ['en', 'English']].map(([v, n]) => `<button data-a="envio" data-v="${v}" aria-pressed="${v === q}"><b>${n}</b></button>`).join('')}</div>`}${paraFam || q === 'es' || S.pais !== 'gt' ? '' : `<p class="nota">${t('nolee')}</p>`}<div class="previa${completa ? '' : ' corta'}" tabindex="0" data-a="ampliar"><img src="${dibujoHoja}" alt="${esc(paraFam ? textoFamilia() : textoLista())}" width="${lienzo.width}" height="${lienzo.height}"></div>${paraFam ? '' : `<p class="nota">${t('conmensaje')} ${S.lang === 'es' ? '«' : '“'}${en(saludo)}${S.lang === 'es' ? '»' : '”'}${q === S.lang ? '' : ` (${saludo()})`} <button class="enl" data-a="saludo">${t(S.sinSaludo ? 'conferre' : 'sinferre')}</button></p>`}${!paraFam && !costo().sin.length ? `<button class="enl" data-a="parafam" data-v="1">${t('totalen', dinero(costo().q))}</button>` : ''}${paraFam ? '' : `<button class="enl" data-a="ferre" data-v="enviar">${t(completa ? 'completado' : 'completar')}</button>`}<div class="fila pega"><button data-a="copiar">${t('copiar')}</button>${puede ? `<button class="pri" data-a="mandar">${icono('enviar')}${t('mandar')}</button>` : `<a class="btn" href="${dibujoHoja}" download="materiales.jpg" data-a="bajado">${t('bajar')}</a>`}${puede ? '' : `<a class="pri wa" href="https://wa.me/?text=${encodeURIComponent(paraFam ? textoFamilia() : textoLista())}" target="_blank" rel="noopener">${icono('enviar')}${t('porwa')}</a>`}</div>`, t(paraFam ? 'fam_asi' : 'asisale'));
}
const bytes = d => Uint8Array.from(atob(d.split(',')[1]), x => x.charCodeAt(0));
const copiar = async (x = paraFam ? textoFamilia() : textoLista(), bien = 'copiado') => {
  try { await navigator.clipboard.writeText(x); } catch { const a = document.createElement('textarea'); a.value = x; a.style.cssText = 'position:fixed;opacity:0'; hoja.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) { aviso(t('nocopia')); return; } }
  if (paraFam && bien === 'copiado') { contado(); guardar(); } aviso(t(paraFam && bien === 'copiado' ? 'cuentascopia' : bien));
};
async function mandar() {
  const text = paraFam ? textoFamilia() : textoLista(), cap = window.Capacitor;
  try {
    if (cap?.isNativePlatform?.()) { const { uri } = await cap.nativePromise('Filesystem', 'writeFile', { path: 'materiales.jpg', data: dibujoHoja.split(',')[1], directory: 'CACHE' }); await cap.nativePromise('Share', 'share', { text, files: [uri] }); mandado(); return; }
    await navigator.share(navigator.canShare?.({ files: [archivo] }) ? { text, files: [archivo] } : { text }); mandado();
  } catch (e) { if (!/abort|cancel/i.test(e?.name + e?.message)) copiar(); }
}

// ---------- Navegación y toques ----------
// La opción elegida siempre queda a la vista en las filas que se deslizan.
function centrar() { const b = app.querySelector('.uso [aria-pressed=true]'), f = b?.parentElement; if (f) f.scrollLeft = b.offsetLeft - f.offsetLeft - (f.clientWidth - b.offsetWidth) / 2; }
function pintar() { if (vista === 'calcular' && S.activo === 'cuarto') vista = 'inicio'; ({ inicio: pintarInicio, calcular: pintarCalcular, mezcla: pintarMezcla, lista: pintarLista })[vista](); for (const q of app.querySelectorAll('.pto')) if (!q.previousSibling?.textContent.trim()) q.remove(); centrar(); app.dataset.v = vista; }
let vuelta = false;
function ir(v, h = true) { if (v === vista) return; if (v === 'lista') { h = h && !vuelta; vuelta = false; } else alEntrar = JSON.stringify(T()); $('#aviso').className = ''; if (h && vista === 'inicio') history.pushState({ v }, ''); if (vista === 'lista') dejarComparar(); vista = v; S.donde = v; S.cuando = Date.now(); guardar(); scrollTo(0, 0); pintar(); app.classList.remove('entra'); void app.offsetWidth; app.classList.add('entra'); }
// Al comparar se esconden los precios; al salir vuelven como estaban
function entrarComparar() { compararEtapa(); S.verPide = true; S.vp = S.verPrecio; S.verPrecio = false; }
function dejarComparar() { if (S.verPide || S.vp) { S.verPide = false; if (S.vp) S.verPrecio = true; } delete S.vp; }
const quieroScroll = () => { const y = scrollY; pintar(); scrollTo(0, y); };
const otraVez = () => { guardar(); pintar(); hoja.innerHTML = ''; hojaAjustes(); };
// Medidas de ejemplo para empezar: las de verdad van según el plano
// Salen de la norma guatemalteca para vivienda pequeña y del manual de AGIES (fuentes.js), no de una cuenta de esta app
const BAJO = 3, MEDIDAS = { columna: { a: 15, b: 15, varilla: 'v3', varillas: 4, estribo: 'v2', cada: 15, traslape: 40 }, solera: { a: 15, b: 20, varilla: 'v3', varillas: 4, estribo: 'v2', cada: 20, traslape: 40 }, cimiento: { a: 40, b: 20, varilla: 'v3', varillas: 3, estribo: 'v3', cada: 20, traslape: 40, forma: 'recto' } };
// El grueso y el hierro que la persona usa: el próximo tramo igual ya los trae puestos
const recordar = () => { if (S.activo === 'columna' && !T().ej) aprender(T()); };
function aprender(j) { const { que = 'columna', a, b, varilla, varillas, estribo, cada, traslape, forma } = j, bl = S.lista.find(x => x.id === j.para)?.t.block; S.mio = { ...S.mio, [que]: { ...(bl ? { bl } : {}), a, b, varilla, varillas, estribo, cada, ...(traslape ? { traslape } : {}), ...(forma ? { forma } : {}), ...(j.vio ? { vio: j.vio } : {}) } }; guardar(); }
function meter() { quitadosT = []; if (enlazado()) return; const igual = !S.nueva && S.lista.find(x => JSON.stringify(x.t) === JSON.stringify(T())); S.nueva = false; if (igual) { S.ed[S.activo] = igual.id; guardar(); return; } const id = Date.now().toString(36) + S.lista.length; S.lista.push({ id, n: (S.activo === 'repello' && T().de && S.lista.find(x => x.id === T().de)?.n) || 1, t: structuredClone(T()) }); S.ed[S.activo] = id; if (S.activo === 'cuarto' && T().entero) for (const q of PARTES) S.lista.push(parteDe(q, S.lista.find(x => x.id === id))); guardar(); recordar(); }
// Lo que se cambió y todavía no está en la lista
let tocado = false, alEntrar = '';
function meterTramos() {
  const mio = S.t.columna.que || 'columna'; for (const [q, g] of Object.entries(S.tramos || {})) if (q !== mio && g.tocado && !S.lista.some(x => x.id === g.ed)) { const j = structuredClone(g.t); if (!j.varillas) j.varilla = ''; if (!j.cada) j.estribo = ''; g.ed = Date.now().toString(36) + S.lista.length; S.lista.push({ id: g.ed, n: 1, t: j }); }
}
const irA = k => { tocado = false; S.activo = k; alEntrar = JSON.stringify(T()); abierto = false; guardar(); scrollTo(0, 0); if (vista === 'calcular') pintar(); else ir('calcular'); };
// El hierro se cotiza mucho por quintal: si el precio por varilla no puede ser, se ofrece repartirlo
function porQuintal(id, v) {
  if (S.pais !== 'gt' || !C.HIERRO[id]) return false; const kg = C.HIERRO[id] * C.VARILLA_M, n = C.QUINTAL_KG / kg; if (v / kg < 25) return false; const uno = +(v / n).toFixed(2);
  aviso(t('porquintal', num(n, 1)), t('usarprecio', dinero(uno)), () => { S.precio[id] = uno; guardar(); quieroScroll(); }); return true;
}
// Lo comprado sin precio se queda sin precio hasta que la persona diga que costó lo mismo
function corregirCompra(id, v) { const xs = compras().filter(c => c.pago === undefined && !c.ya).flatMap(c => c.xs).filter(x => x.id === id && x.p && (x.p > v * 3 || x.p < v / 3)); if (!xs.length) return false; aviso(t('compradoa', dinero(xs[0].p * porCaja(id)), dinero(v * porCaja(id))), t('si'), () => { for (const x of xs) x.p = v; guardar(); quieroScroll(); }); return true; }
function preguntarPrecio(id) { const p = S.precio[id], xs = compras().filter(c => c.pago === undefined).flatMap(c => c.xs).filter(x => x.id === id && x.p === undefined); if (!p || !xs.length) return false; aviso(t('tambien', conUnidad(id, xs.reduce((a, x) => a + x.n, 0)), dinero(p)), t('si'), () => { ponerPrecio(compras(), id, p); guardar(); if (vista === 'lista') quieroScroll(); }); return true; }
// Se compara la etapa que se estaba viendo; lo escrito para otra se guarda aparte
function compararEtapa(et = etapaVista()) {
  const o = obra(), de = o.pideEt || ''; if (de === et) return;
  (o.pides ??= {})[de] = { ...S.pide }; for (const k of Object.keys(S.pide)) delete S.pide[k]; Object.assign(S.pide, o.pides[et]); o.pideEt = et; delete o.pideTodo;
}
// Lo que le dijeron cada día, para ver si la cuenta cambió
function apuntarDicho(id) { const o = obra(), et = o.pideEt || '', f = hoy(), n = S.pide[id]; o.dichos = (o.dichos || []).filter(d => !(d.f === f && d.et === et && d.id === id)); if (n !== undefined) o.dichos.push({ f, et, id, n }); }
const dichoAntes = id => { const d = (obra().dichos || []).findLast(q => q.id === id && q.et === (obra().pideEt || '') && q.f < hoy() && q.n !== S.pide[id]); return d || null; };
// Los sacos que le dijeron eran de otro peso: se guardan aparte y vuelven si se vuelve a ese peso
function apartarDicho(de, a) { let n = 0; for (const o of S.obras) for (const p of new Set([o.id === S.obra ? S.pide : o.pide, ...Object.values(o.pides || {})])) { if (!p) continue; const g = (o.pideKg ??= {}); if (p.cemento !== undefined) { if (p === S.pide || p === o.pide) { g[de] = p.cemento; n++; } delete p.cemento; } if ((p === S.pide || p === o.pide) && g[a] !== undefined) p.cemento = g[a]; } return n; }
let deLista = false;
// Si se quitan varios trabajos seguidos, se pueden devolver uno por uno
let quitadosT = [];
const decirQuitado = () => { const q = quitadosT.at(-1); if (q) aviso(q.txt, t('deshacer'), () => { quitadosT.pop(); q.fn(); decirQuitado(); }); };
const A = {
  ir: v => { if (v === 'inicio') sinAgregar(); ir(v); }, obras: hojaObras, obra: v => { cambiarObra(v); if (!S.lista.length) { cerrar(); pintar(); return; } const b = S.lista.find(esBase); if (b) S.modo = S.activo = b.t.tipo; guardar(); addEventListener('popstate', () => setTimeout(() => (vista === 'lista' ? pintar() : ir('lista')), 0), { once: true }); cerrar(); }, nuevaobra: () => { nuevaObra(); cerrar(); setTimeout(() => (vista === 'inicio' ? pintar() : ir('inicio')), 0); }, copiaobra: () => { copiaObra(); cerrar(); pintar(); }, quitaobra: () => { quitarObra(); cerrar(); pintar(); }, ajustes: hojaAjustes, cerrar, como: hojaComo, priv: () => { hoja.innerHTML = ''; abrir(`<p>${t('priv1')}</p><p>${t('priv2')}</p>`, t('privacidad')); }, enviar: v => { paraFam = !!(v === '1' || (S.conp && v !== undefined && porComprar().length > 0)); hoja.innerHTML = ''; enviar(); }, mandar, copiar: () => copiar(), preguntar: () => hojaPregunta(textoPregunta), copiapreg: () => copiar(pregunta, 'copiada'), envio: v => { S[paraFam ? 'envioFam' : 'envio'] = v; guardar(); enviar(); },
  pais: v => { S.pais = v; ponerPais(v); otraVez(); }, saco: v => { const antes = S.saco; S.saco = +v; C.ponerSaco(S.saco); S.porSaco = { ...S.porSaco, [antes]: S.precio.cemento }; if (S.porSaco[v]) S.precio.cemento = S.porSaco[v]; else delete S.precio.cemento; const dichoS = apartarDicho(antes, S.saco); otraVez(); if (dichoS) aviso(t('pidesaco', antes)); else if (S.porSaco[antes] && !S.precio.cemento) aviso(t('sacoprecio', S.saco)); },
  tipo: v => { if (v === 'pared' || v === 'cuarto') { S.modo = v; S.activo = v; guardar(); if (vista === 'inicio') pintar(); else { vista = 'inicio'; pintar(); } return; } if (PARTES.includes(v)) { S.tramos = {}; S.base = ''; delete S.ed.columna; const de = carece(S.lista, v)[0]; S.base = de?.id || ''; S.t.columna = tramoPara(v, de); const c = S.t.cuarto; if (!de && c.medida) S.t.columna.largo = v === 'columna' ? c.alto : +(2 * (c.largo + c.ancho)).toFixed(2); irA('columna'); if (!de && c.medida) aviso(v === 'columna' ? t('delcuartoalto', met(c.alto)) : t('delcuarto', `${met(c.largo)} × ${met(c.ancho)}`)); return; } delete S.ed[v]; const nuevo = JSON.stringify(S.t[v]) === JSON.stringify(C.NUEVO[v]?.()), c = S.t.cuarto.medida ? S.t.cuarto : { medida: 0, ...S.lista.findLast(x => ['piso', 'techo', 'ceramica'].includes(x.t.tipo))?.t }; c.medida ||= !!c.largo; if (nuevo && c.medida && ['piso', 'techo', 'ceramica'].includes(v)) { S.t[v].largo = c.largo; S.t[v].ancho = c.ancho; } if (v === 'repello') { if (nuevo) S.t.repello.caras = S.caras || 1; S.t.repello.sinRepello = 0; } irA(v); if (nuevo && c.medida && ['piso', 'techo', 'ceramica'].includes(v)) aviso(t(c === S.t.cuarto ? 'delcuarto' : 'delotro', `${met(c.largo)} × ${met(c.ancho)}`)); },
  otrotrabajo: () => { S.modo = 'otro'; guardar(); vuelta = false; ir('inicio'); }, comparar: () => { meter(); obra().et = ''; entrarComparar(); ir('lista'); aCasillas('q'); },
  pon: (v, b) => { const k = b.dataset.k, j = T(); if (k === 'que') {
      // Cada tramo guarda lo suyo: al ir y volver no se pierde ni se suelta de la lista
      const de = j.que || 'columna'; if (v === de) return; S.tramos = { ...S.tramos, [de]: { t: { ...j }, ed: S.ed.columna, tocado } }; const g = S.tramos[v]; tocado = !!g?.tocado; delete S.ed.columna; const ya = !g && j.para && S.lista.find(x => esTramo(x) && x.t.para === j.para && (x.t.que || 'columna') === v); S.t.columna = g?.t || (ya ? structuredClone(ya.t) : tramoPara(v, S.lista.find(x => x.id === (S.base || j.para)))); if (g?.ed || ya) S.ed.columna = g?.ed || ya.id; guardar(); pintar(); return; } j[k] = typeof j[k] === 'number' ? +v : v; if (k === 'caras') S.caras = +v; if (S.activo === 'cuarto') { app.querySelectorAll(`[data-a=pon][data-k=${k}]`).forEach(q => q.setAttribute('aria-pressed', q === b)); cambio(); return; }  campos(); cambio(); app.querySelector(`[data-a=pon][data-k=${k}][data-v="${v}"]`)?.focus({ preventScroll: true });
    // La casilla que se abre al escoger hierro queda más abajo: se lleva hasta ella
    const nueva = v && (k === 'varilla' && $('#c-varillas') || ['varilla', 'estribo'].includes(k) && $('#c-cada')); if (nueva && !+nueva.value) nueva.closest('.campo').scrollIntoView({ block: 'center', behavior: quieto() ? 'auto' : 'smooth' }); },
  paso: (v, b) => { const k = b.dataset.k, n = b.dataset.n, o = n !== undefined ? T().vanos[n] : T(); if (!o) { cerrar(); return; } let x = +(((o[k] || 0) + +v)).toFixed(2); const min = { bajo: 0, traslape: 0, puertas: 0, ventanas: 0, sinRepello: 0, varillas: 0, cada: 0, piezas: 1, grueso: 0.5, a: 5, b: 5 }[k]; if (k === 'cada' && S.activo === 'techo') x = Math.max(20, x); if (['puertas', 'ventanas'].includes(k)) x = Math.min(9, x); x = k === 'x' ? Math.max(0, x) : n !== undefined ? Math.max(0.3, x) : min !== undefined ? Math.max(min, x) : acotar(k, x); fijar(o, k, x); },
  ponmes: () => { hoja.innerHTML = ''; hojaCompras(); hoja.querySelector('.meses')?.scrollIntoView({ block: 'center' }); }, editavano: v => { if (T().vanos[v]) hojaVano(+v); }, solorep: () => { const { largo, alto, vanos } = T(), sr = repelloDe({ largo, alto, vanos }); delete S.ed.pared; tocado = false; delete S.ed.repello; A.tipo('repello'); Object.assign(T(), sr); guardar(); pintar(); scrollTo(0, 0); },
  vano: v => { const j = T(), d = v === 'puerta' ? { y: 0, ancho: 0.9, alto: 2.1 } : { y: 1, ancho: 1.2, alto: 1 }; if (d.y ? d.y + d.alto > j.alto : d.alto > j.alto) { if (d.y) { d.alto = +Math.min(1, j.alto - 0.4).toFixed(2); d.y = 0.2; } else d.alto = j.alto; } d.ancho = Math.min(d.ancho, j.largo); let x = null; for (let q = 0.4; q + d.ancho <= j.largo + 1e-6; q += 0.2) if (j.vanos.every(o => q + d.ancho <= o.x - 0.15 || q >= o.x + o.ancho + 0.15)) { x = q; break; } if (x === null || d.alto < 0.3) { aviso(d.alto < 0.3 ? t('nocabealto', t(v), '0.7', met(j.alto)) : t('nocabe', t(v))); return; } j.vanos.push({ x: +x.toFixed(2), ...d }); pedir(); prog = 1; cambio(); const nuevoV = j.vanos.length - 1; aviso(t('vanode', t(v), met(d.ancho), met(d.alto)), t('cambiar'), () => { if (T() === j && j.vanos[nuevoV]) hojaVano(nuevoV); }); app.querySelector('.obra').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
  sinvano: v => { const j = T(), antes = structuredClone(j.vanos), que = t(j.vanos[v].y > 0 ? 'ventana' : 'puerta'); j.vanos.splice(+v, 1); pedir(); app.querySelector('.vanos').innerHTML = ''; cerrar(); cambio(); setTimeout(() => aviso(t('vanofuera', que), t('deshacer'), () => { if (T() !== j) return; j.vanos = antes; pedir(); app.querySelector('.vanos').innerHTML = ''; cambio(); }), 90); },
  compararmonto: () => { const va = () => { obra().et = ''; if (!S.verPide) entrarComparar(); obra().pideEt = ''; guardar(); if (vista === 'lista') pintar(); else ir('lista'); $('#c-monto')?.scrollIntoView({ block: 'center' }); $('#c-monto')?.focus({ preventScroll: true }); }; if (!hoja.className) { va(); return; } addEventListener('popstate', () => setTimeout(va, 0), { once: true }); cerrar(); },
  cuesta: hojaCuesta, cuestalista: () => { addEventListener('popstate', () => setTimeout(() => { A.agregar(); obra().et = ''; S.verPrecio = true; guardar(); pintar(); scrollTo(0, 0); }, 0), { once: true }); cerrar(); },
  sinprecio: () => { const i = [...app.querySelectorAll('[data-p]')].find(q => !q.value); i?.scrollIntoView({ block: 'center' }); i?.focus({ preventScroll: true }); },
  ampliar: (v, b) => { const z = hoja.querySelector('.zoom'); if (z) { z.classList.toggle('mas'); if (z.classList.contains('mas')) z.scrollLeft = 0; return; } hoja.insertAdjacentHTML('beforeend', `<div class="zoom" data-a="ampliar">${b.innerHTML}<button class="ic" data-a="cierrazoom" aria-label="${t('listo')}">${icono('cerrar')}</button></div>`); }, cierrazoom: () => hoja.querySelector('.zoom')?.remove(),
  varas: v => { ponerVaras(); if (v === 'metro') { S.uni = ''; guardar(); hoja.innerHTML = ''; if (S.activo === 'cuarto') hojaMedidas('largo'); else hojaVaras('metro'); } else hojaVaras(v || S.uni || 'vara'); }, ponvaras: () => { ponerVaras(); dicho = ''; T().uni = S.uni || ''; const bv = app.querySelector('.medidas [data-a=varas]'); if (bv) bv.textContent = enSuUnidad(); cerrar(); },
  nofuera: () => { T().fuera = []; pedir(); cambio(); }, medir: () => hojaMedidas('largo'),
  merma: v => { T().merma = +v; hoja.querySelectorAll('[data-a=merma]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); cambio(false); },
  entero: v => {
    const j = T(), e = enlazado(); if (+v === estado()) return; const antes = structuredClone(S.lista), t0 = structuredClone(j); if (+v) { j.entero = true; j.bajo = j.bajo || j.bajoE || BAJO; } else { j.entero = false; j.bajoE = j.bajo; j.bajo = 0; if (e) { S.lista = S.lista.filter(x => x.t.para !== e.id); e.tr = { t: t0, n: e.n, xs: antes.filter(x => x.t.para === e.id) }; } }
    guardar(); if (e && +v) { $('#aviso').className = ''; for (const o of e.tr?.xs || []) { o.t = seguido(o.t, e, e.tr.t, e.t, e.tr.n); S.lista.push(o); } delete e.tr; for (const q of PARTES) if (!S.lista.some(x => esTramo(x) && x.t.para === e.id && (x.t.que || 'columna') === q)) S.lista.push(parteDe(q, e)); S.lista = S.lista.filter(x => !(esTramo(x) && S.lista.some(b => esBase(b) && b.id === x.t.para))).flatMap(b => [b, ...S.lista.filter(x => esTramo(x) && esBase(b) && x.t.para === b.id)]); }
    else if (e) { aviso(t('quitoestr'), t('deshacer'), () => { S.lista = antes; S.t.cuarto = t0; guardar(); if (vista === 'inicio') pintar(); }); }
    const i = $('#c-bajo'); if (i) i.value = j.bajo; ps = null; guardar(); mosaico(); encajar();
  },
  revisar: hojaRevisar, soyalb: (v, b) => { if (!v) { b.outerHTML = `<fieldset><legend>${t('todastal', conCuantas(porRevisar()))}</legend><div class="mases"><button data-a="soyalb" data-v="1">${t('talcual_si')}</button><button data-a="revisar">${t('todasno')}</button></div></fieldset>`; return; } S.soyAlb = true; for (const x of S.lista.filter(sinMedir)) { x.t.medida = true; if (S.ed.cuarto === x.id) S.t.cuarto.medida = true; } for (const x of porRevisar()) { marcar(x.t, 'alb'); if (S.ed.columna === x.id) S.t.columna = structuredClone(x.t); aprender(x.t); } guardar(); quieroScroll(); hojaRevisar(); }, esmia: v => { provisional = ''; const x = S.lista.find(q => q.id === v); x.t.medida = true; if (S.ed.cuarto === v) S.t.cuarto.medida = true; guardar(); quieroScroll(); hojaRevisar(); }, quien: (v, b) => { const x = S.lista.find(q => q.id === b.dataset.k); if (v && x.t.ej && !b.dataset.si && tieneEjemplo(x)) { porDecir[x.id] = v; b.closest('fieldset').innerHTML = talCual(x, v); return; } delete porDecir[x.id]; if (b.dataset.si) setTimeout(hojaRevisar, 0); marcar(x.t, v); if (S.ed.columna === x.id) S.t.columna = structuredClone(x.t); if (v) aprender(x.t); b.parentElement.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === b)); guardar(); quieroScroll(); },
  cambiarla: v => { provisional = ''; addEventListener('popstate', () => { const x = S.lista.find(q => q.id === v); if (!esTramo(x)) { A.editar(v); return; } vuelta = vista === 'lista'; tocado = false; S.tramos = {}; S.base = x.t.para || ''; S.t.columna = structuredClone(x.t); S.ed.columna = v; irA('columna'); }, { once: true }); cerrar(); },
  consulta: () => hojaPregunta(textoConsulta), mandamez: () => hojaPregunta(textoMezcla, 'mandamez'), ferre: hojaFerre,
  esp: (v, b) => { esp()[b.dataset.k] = v; b.parentElement.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === b)); guardar(); quieroScroll(); },
  verfaltas: () => { if (conjunto().some(x => x.t.ej)) { const nuevo = !enlazado(); meter(); if (nuevo) provisional = enlazado().id; quieroScroll(); hojaRevisar(); return; } const c = app.querySelector('.faltas'); c.scrollIntoView({ block: 'center', behavior: quieto() ? 'auto' : 'smooth' }); c.querySelector('button')?.focus({ preventScroll: true }); },
  modo: v => { $('#aviso').className = ''; S.modo = v; if (v !== 'otro') S.activo = v; abierto = false; guardar(); scrollTo(0, 0); pintar(); },
  parte: (v, b) => { const y0 = b.getBoundingClientRect().top; setTimeout(() => scrollBy(0, b.getBoundingClientRect().top - y0), 0); const m0 = cuenta(conjunto()); T()[v] = !T()[v]; b.setAttribute('aria-pressed', T()[v]); ps = null; guardar(); mosaico(); QC = K.encuadreCuarto(T(), app.querySelector('.plano').clientWidth, app.querySelector('.plano').clientHeight); const m1 = cuenta(conjunto()), dif = C.ORDEN.map(id => [id, (m1[id] || 0) - (m0[id] || 0)]).filter(([, n]) => Math.abs(n) > 0.004).sort((x, y) => (m0[x[0]] ? 1 : 0) - (m0[y[0]] ? 1 : 0)).slice(0, 3); if (scrollY > 120) aviso(`${t('p_' + v)}: ${dif.map(([id, n]) => `${n > 0 ? '+' : '−'} ${cosa([id, Math.abs(n)])}`).join(', ')}`); construir({ piso: 0, ceramica: 0, repello: 2, techo: 3 }[v]); },
  estructura: v => { if (vista === 'lista') vuelta = true; else { const nuevo = !enlazado(); meter(); if (nuevo) dePaso = enlazado().id; } const de = vista === 'lista' ? carece(S.lista, v)[0] : enlazado(); delete S.ed.columna; S.tramos = {}; if (v === 'cimiento' && de?.t.tipo === 'cuarto' && !de.t.bajo && de.t.bajoE) { const tb = de.t; de.t = { ...tb, bajo: tb.bajoE }; seguir(de, tb); if (S.ed.cuarto === de.id) S.t.cuarto = structuredClone(de.t); S.sumo = de.id; } if (v === 'cimiento' && de.t.tipo === 'pared' && !de.t.bajo) { de.t.bajo = BAJO; if (S.ed.pared === de.id) S.t.pared.bajo = BAJO; S.sumo = de.id; } S.t.columna = tramoPara(v, de); S.base = de.id; guardar(); irA('columna'); },
  preciolista: () => { for (const x of conLista()) x.p = S.precio[x.id]; guardar(); hoja.innerHTML = ''; hojaCompras(); if (vista === 'lista') quieroScroll(); }, cuantosmez: () => { abrir(`<div class="campo"><label for="c-smez">${t('sacosdecem')}</label><div class="caja sola"><input id="c-smez" inputmode="decimal" maxlength="12" autocomplete="off" enterkeyhint="done" value="${S.sacos}"><i>${t('sacos')}</i></div></div><button class="pri" data-a="ponmez">${t('listo')}</button>`, t('mezcla')); $('#c-smez').focus(); }, ponmez: () => { const n = leer($('#c-smez').value, ''); if (!n?.v || n.v > 50) { decir($('#c-smez'), t('sacosrango')); $('#c-smez').focus(); return; } dicho = ''; S.sacos = Math.max(0.5, Math.round(n.v * 2) / 2); guardar(); addEventListener('popstate', () => setTimeout(pintar, 0), { once: true }); cerrar(); }, porcaja: () => { abrir(`<div class="campo"><label for="c-mcaja">${t('t_caja')}</label><div class="caja sola"><input id="c-mcaja" inputmode="decimal" maxlength="8" autocomplete="off" enterkeyhint="done" value="${esp().caja || ''}"><i>m²</i></div></div><p class="nota">${t('cajaej')}${esp().caja ? ' ' + t('cajanada') : ''}</p>${esp().caja ? '' : `<button class="sec pregunta" data-a="cajacomun">${t('cajacomun')}</button>`}<button class="pri" data-a="poncaja">${t('listo')}</button>`, nom('ceramica')); $('#c-mcaja').focus(); }, cajacomun: () => { $('#c-mcaja').value = '1.9'; A.poncaja(); }, poncaja: () => { const n = leer($('#c-mcaja').value, ''); const pc = precioVe('ceramica'), nada = !$('#c-mcaja').value.trim() && esp().caja; if (!nada && (!n || n.v < 0.3 || n.v > 10)) { decir($('#c-mcaja'), t('cajarango')); $('#c-mcaja').focus(); return; } dicho = ''; esp().caja = S.caja = nada ? '' : n.v; if (pc && !nada) S.precio.ceramica = pc / porCaja('ceramica'); guardar(); if (vista === 'lista') quieroScroll(); else resultado(); cerrar(); }, averme: () => { const x = S.lista.find(q => /^[cm]\d/.test(q.t.mezcla || '')); if (x) S.mezcla = x.t.mezcla; const n = pedido().cemento; if (n) S.sacos = Math.min(50, S.lista.length === 1 && x ? n : 1); guardar(); vuelta = true; ir('mezcla'); }, saludo: () => { S.sinSaludo = !S.sinSaludo; guardar(); hoja.innerHTML = ''; enviar(); }, ircaja: () => { const i = $('#c-caja'); i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); }, sinbajo: () => { const de = sumadas(); if (!de) return; de.t.bajo = 0; if (S.ed.pared === de.id) S.t.pared.bajo = 0; S.sumo = ''; guardar(); campos(); }, casa: () => {}, cuantos: v => { const x = S.lista.find(q => q.id === v); abrir(`<div class="campo"><label for="c-cuan">${t('cuantosson')}</label><div class="caja sola"><input id="c-cuan" inputmode="numeric" maxlength="4" autocomplete="off" enterkeyhint="done" value="${cuantos(x)}"></div></div><button class="pri" data-a="cuantosya" data-v="${v}">${t('listo')}</button>`, nombre(x, true)); $('#c-cuan').focus(); }, cuantosya: v => { const i = $('#c-cuan'), x = S.lista.find(q => q.id === v), n = Math.round(leer(i.value, '')?.v || 0); if (n < 1 || n > 500) { i.focus(); decir(i, t(n > 500 ? 'maximo0' : 'minimo0')); return; } const d = Math.round((n - cuantos(x)) / (esTramo(x) ? x.n : 1)); if (d) A.veces(v, { dataset: { n: d } }); cerrar(); }, otrobase: v => { S.modo = S.activo = v; S.t[v] = C.NUEVO[v](); A.otro(); scrollTo(0, 0); },
  otro: () => { delete S.ed[S.activo]; if (S.activo === 'cuarto' || S.activo === 'pared') S.t[S.activo] = { ...C.NUEVO[S.activo](), block: T().block }; S.nueva = true; if (S.activo !== 'cuarto' && S.activo !== 'pared') { A.modo('otro'); return; } guardar(); pintar(); aviso(t('nuevo'), t('otraobra'), () => A.nuevaobra()); },
  lang: v => { S.lang = v; poner(v); otraVez(); },
  agregar: () => {
    // Hierro elegido sin cantidad: antes se perdía callado
    if (!Object.values(C.calcular(T()).m).some(n => n > 0)) { aviso(t('nadaque')); return; }
    const j = T(), falta = j.varilla && 'varillas' in j && !j.varillas ? 'varillas' : (j.estribo || (S.activo === 'piso' && j.varilla)) && !j.cada ? 'cada' : '';
    if (falta) { const i = $(`#c-${falta}`); i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); decir(i, t(falta === 'varillas' ? 'faltavar' : 'faltacada')); aviso(t('nosabe'), t(falta === 'cada' && S.activo !== 'piso' ? 'sinestribo' : 'sinhierro'), () => { if (falta === 'varillas' || S.activo === 'piso') j.varilla = ''; if (falta === 'cada') j.estribo = ''; A.agregar(); }); return; }
    // Lo recién agregado se tiene que ver: con otro trabajo se abre la lista completa, no la etapa que seguía
    const habia = S.lista.length, ids0 = new Set(S.lista.map(x => x.id)), cambio = tocado && JSON.stringify(T()) !== alEntrar, igual = !vuelta && !cambio && !enlazado() && S.activo !== 'cuarto' && !S.nueva && S.lista.find(x => JSON.stringify(x.t) === JSON.stringify(T())), que = nombre({ t: T(), n: 1 }, true);
    const sb = sumadas(), quedo = t('quedo', que) + (sb ? '. ' + t('sumobajo', sb.t.bajo, conUnidad(sb.t.block, hilada(sb.t) * sb.t.bajo * sb.n)) : ''); S.sumo = '';
    meter(); recordar(); if (S.activo === 'columna') meterTramos(); S.visto = true; const nuevo = habia && S.lista.length > habia;
    if (nuevo || igual) obra().et = ''; else if (cambio) obra().et = cortas()[0] || ''; else if (compras().length && hayEtapas()) obra().et = cortas()[0] || siguiente() || ''; guardar(); ir('lista');
    if (igual) setTimeout(() => aviso(t('yaesta', nombre(igual, true)), t('otromas'), () => A.veces(igual.id, { dataset: { n: 1 } })), 60); else if (nuevo && S.activo !== 'cuarto' && !enlazadoA(S.lista.at(-1)) && !compras().length && S.lista.some(sinMedir)) setTimeout(() => { const cu = S.lista.find(sinMedir), copia = structuredClone(S.lista); aviso(t('quitoej'), t('quitarej'), () => { S.lista = S.lista.filter(x => x !== cu && x.t.para !== cu.id); if (S.ed.cuarto === cu.id) delete S.ed.cuarto; obra().et = ''; guardar(); quieroScroll(); aviso(t('quitado'), t('deshacer'), () => { S.lista = copia; guardar(); quieroScroll(); }); }); }, 60); else if (nuevo) setTimeout(() => aviso(quedo, t('otraobra'), () => { const nn = S.lista.filter(x => !ids0.has(x.id)); S.lista = S.lista.filter(x => ids0.has(x.id)); for (const k in S.ed) if (nn.some(x => x.id === S.ed[k])) delete S.ed[k]; guardarObra(); nuevaObra(); S.lista = nn; guardarObra(); retomar(); guardar(); pintar(); }), 60); else if (!habia && compras().length) setTimeout(() => aviso(t('yacompro'), t('otraobra'), () => { const l = S.lista, e = S.ed, a = S.activo, j = structuredClone(S.t[a]); if (!l.length) return; S.lista = []; S.ed = {}; guardarObra(); nuevaObra(); S.lista = l; S.ed = e; S.activo = a; S.modo = a === 'cuarto' || a === 'pared' ? a : 'otro'; S.t[a] = j; guardarObra(); guardar(); pintar(); }), 60);
  },
  editar: v => { vuelta = true; tocado = false; S.tramos = {}; S.base = S.lista.find(q => q.id === v).t.para || ''; const x = S.lista.find(q => q.id === v), k = x.t.tipo; S.activo = k; S.t[k] = structuredClone(x.t); S.ed[k] = v; if (k === 'cuarto' || k === 'pared') { S.modo = k; ir('inicio'); } else ir('calcular'); },
  mez: v => { S.mezcla = v; guardar(); quieroScroll(); }, sacos: v => { S.sacos = Math.min(50, Math.max(0.5, S.sacos + +v)); guardar(); quieroScroll(); },
  // Marcar anota lo que faltaba; desmarcar quita solo la última compra
  tengo: (v, b) => {
    const et = etapaVista(), q = resta(et)[v], antes = conNumero(), cs = compras(); sinDeshacer();
    if (q) { const xs = et ? [comoCompra(v, q, et)] : hayEtapas() ? nombresEtapas().filter(k => resta(k)[v]).map(k => comoCompra(v, resta(k)[v], k)) : [comoCompra(v, q, '')]; compras().push({ f: hoy(), k: 'marca', et, xs }); completas(); const vuelve = soloEso(antes), nueva = compras().at(-1); setTimeout(() => aviso(t(S.precio[v] ? 'marcado' : 'marcadosin', conUnidad(v, q)) + (S.precio[v] ? ' · ' + dinero(q * S.precio[v]) : ''), t('cambiar'), () => { if (!compras().includes(nueva)) return; const o = obra(); vuelve(); pendiente = () => { if (obra() !== o) return; compras().push(nueva); completas(); guardar(); quieroScroll(); }; hojaCompra(v); }), 30); }
    else { const de = desmarcar(cs, v, et); if (de === cs) { const i = cs.findLastIndex(c => c.xs.length > 1 && c.xs.some(x => x.id === v)); if (i < 0) hojaCompra(v); else A.corregir(i, null, true); return; } obra().compras = de; completas(); const vuelve = soloEso(antes); setTimeout(() => aviso(t('compraquitada'), t('deshacer'), vuelve), 30); }
    navigator.vibrate?.(8); guardar(); quieroScroll();
  },
  // Si ya está comprado y no se sabe cuánto costó, al tocarlo se completa esa compra en vez de anotar otra
  compra: (v, b) => { const suyas = c => c.xs.some(x => x.id === v), i = resta()[v] || b?.dataset.otra ? -1 : Math.max(compras().findLastIndex(c => sinValor(c) && c.xs.some(x => x.id === v && x.p === undefined)), -1), j = i < 0 && !resta()[v] && !b?.dataset.otra ? compras().findLastIndex(c => suyas(c) && unSolo(c)) : i; if (b?.dataset.otra) hoja.innerHTML = ''; deLista = true; if (j < 0) hojaCompra(v); else A.corregir(j, null, true); }, corregir: (v, b, lista) => { deLista = !!lista; const c = compras()[v]; hoja.innerHTML = ''; if (c.xs.length > 1) hojaRecibo(+v); else hojaCompra(c.xs[0].id, +v); }, compras: () => hojaCompras(),
  anotar: (v, b) => {
    const i = $('#c-compro'), n = leer(i.value, ''), p = leerQ($('#c-costo').value), c = compras()[b.dataset.n], q0 = resta()[v] || 0, ya = b.dataset.ya, pago = ya ? 0 : $('#c-total').dataset.manda ? leerQ($('#c-total').value)?.v : undefined; if (n) n.v = +(n.v * porCaja(v)).toFixed(2); if (p) p.v /= porCaja(v); if (!n || !n.v) { i.focus(); decir(i, t(c ? 'faltacantc' : 'faltacant')); return; }
    if (!c && q0 && n.v > q0 * 2 && i.dataset.si !== String(n.v)) { i.dataset.si = String(n.v); decir(i, t('segurocompro', conUnidad(v, q0))); if (!ya) b.textContent = t('sicompre', conUnidad(v, n.v)); return; }
    if (ya && q0 > 1 && b.classList.contains('enl')) { i.closest('.campo').querySelector('label').textContent = t('cuantostenia'); for (const q of ['#c-costo', '#c-total']) $(q).closest('.campo').hidden = true; const pb = hoja.querySelector('.pri'); pb.dataset.ya = 1; pb.textContent = t('listo'); b.remove(); i.focus(); i.select(); return; }
    const pa = S.precio[v], ip = $('#c-costo'); if (!ya && p && p.v > 0 && pa && (p.v > pa * 1.6 || p.v < pa * 0.6) && ip.dataset.si !== String(p.v)) { ip.dataset.si = String(p.v); decir(ip, t('seguroprecio', dinero(pa))); b.textContent = t('siprecio', dinero(p.v)); return; }
    const antes = conNumero(), aCuentas = c && !deLista; if (aCuentas) conDeshacer('corregida', 'compras', +b.dataset.n);
    if (c) { const x = c.xs[0]; x.n = +n.v.toFixed(2); if (p && p.v > 0) x.p = p.v; else delete x.p; if (pago !== undefined) c.pago = pago; else delete c.pago; if (x.p && (!S.precio[v] || compras().findLast(k => k.xs.some(z => z.id === v)) === c)) S.precio[v] = x.p; completas(); } else { if (p && p.v > 0) S.precio[v] = p.v; anotar('parte', etapaVista(), [comoCompra(v, +n.v.toFixed(2), etapaVista(), p && p.v > 0 && !ya ? p.v : null)], pago); if (ya) compras().at(-1).ya = 1; pendiente = null; }
    guardar(); const q = resta()[v], vuelve = soloEso(antes), pn = S.precio[v]; quieroScroll(); if (aCuentas) { hoja.innerHTML = ''; hojaCompras(); return; } cerrar();
    setTimeout(() => { if (!preguntarPrecio(v)) aviso(ya ? t(q ? 'teniaf' : 'tenia1', conUnidad(v, n.v), q && conUnidad(v, q)) : t(q ? (c ? 'corregidaf' : 'anotadof') : c ? 'corregida' : 'anotado', q && conUnidad(v, q)), t('deshacer'), () => { if (S.precio[v] === pn) { if (pa) S.precio[v] = pa; else delete S.precio[v]; } vuelve(); }); }, 90);
  },
  recibo: v => { conDeshacer('corregida', 'compras', +v); const c = compras()[v], pg = $('#c-pago'), p = leerQ(pg.value), auto = c.pago === undefined && !pg.dataset.mio && c.xs.every(x => x.p); if (p && !auto) c.pago = p.v; else delete c.pago; hoja.querySelectorAll('[data-r]').forEach(i => { const n = leer(i.value, ''); if (n) c.xs[i.dataset.r].n = +n.v.toFixed(2); }); c.xs = c.xs.filter(x => x.n); if (!c.xs.length) compras().splice(+v, 1); else if (c.pago && unSolo(c)) { const p1 = +(c.pago / c.xs.reduce((a, x) => a + x.n, 0)).toFixed(2); for (const x of c.xs) x.p = p1; S.precio[c.xs[0].id] ||= p1; } completas(); guardar(); quieroScroll(); if (deLista) { cerrar(); setTimeout(() => aviso(t('corregida'), t('deshacer'), () => { const d = deshacibles.pop(); d?.fn(); completas(); guardar(); if (vista === 'lista') quieroScroll(); }), 90); return; } hoja.innerHTML = ''; hojaCompras(); },
  nocompra: v => { conDeshacer('compraquitada', 'compras', +v); const [c0] = compras().splice(+v, 1); precioAnterior(c0); completas(); guardar(); quieroScroll(); hoja.innerHTML = ''; hojaCompras(); },
  devolver: () => { const d = deshacibles.findLast(q => q.o === obra().id); d?.fn(); deshacibles = deshacibles.filter(q => q !== d); completas(); guardar(); quieroScroll(); hoja.innerHTML = ''; hojaCompras(); },
  recibi: () => { const q = leerQ($('#c-recibi').value); if (!q || !q.v) { $('#c-recibi').focus(); decir($('#c-recibi'), t('faltarecibi')); return; } (obra().recibos ??= []).push({ f: hoy(), q: q.v }); guardar(); quieroScroll(); hoja.innerHTML = ''; hojaCompras(); }, norecibi: v => { conDeshacer('recibiquitado', 'recibos', +v); obra().recibos.splice(+v, 1); guardar(); quieroScroll(); hoja.innerHTML = ''; hojaCompras(); },
  cambiarecibi: v => { const q = obra().recibos[v]; hoja.innerHTML = ''; abrir(`<p>${dia(q.f)}</p><div class="campo"><label for="c-recibo">${t('recibido')}</label><div class="caja sola"><i>${signo()}</i><input id="c-recibo" inputmode="decimal" maxlength="10" autocomplete="off" enterkeyhint="done" value="${q.q}"></div></div><button class="pri" data-a="guardarecibi" data-v="${v}">${t('listo')}</button>`, t('recibido')); },
  guardarecibi: v => { const i = $('#c-recibo'), q = leerQ(i.value); if (!q?.v) { i.focus(); decir(i, t('faltarecibi')); return; } conDeshacer('recibicambiado', 'recibos', +v); obra().recibos[v].q = q.v; guardar(); quieroScroll(); hoja.innerHTML = ''; hojaCompras(); },
  pedirprecios: () => { paraFam = false; enviar(); }, salircomparar: () => A.verpide(), juntas: hojaJuntas, comprejuntas: compreJuntas, copiajuntas: () => copiar(textoJuntas(), 'pedidoya'),
pidesirve: () => { obra().pideDe = medidas(); guardar(); quieroScroll(); }, pideborra: () => { for (const k of Object.keys(S.pide)) delete S.pide[k]; delete obra().pides; delete obra().pideDe; guardar(); quieroScroll(); }, verpide: () => { if (S.verPide) dejarComparar(); else entrarComparar(); guardar(); pintar(); aCasillas('q'); }, verprecioya: () => { addEventListener('popstate', () => setTimeout(() => { dejarComparar(); S.verPrecio = true; guardar(); if (vista === 'lista') pintar(); else ir('lista'); aCasillas('p'); }, 0), { once: true }); cerrar(); }, verprecio: () => { const v = !S.verPrecio; dejarComparar(); S.verPrecio = v; guardar(); pintar(); aCasillas('p'); },
  repellar: () => { const j = T(); meter(); const ya = S.lista.find(x => x.t.tipo === 'repello' && x.t.de === S.ed.pared); if (ya) { A.editar(ya.id); aviso(t('yarepello')); return; } aviso(t('quedo', t('pared'))); delete S.ed.repello; const rr = { ...C.NUEVO.repello(), ...repelloDe(j), de: S.ed.pared }; S.t.repello = { ...rr }; A.tipo('repello'); Object.assign(T(), rr); guardar(); pintar(); scrollTo(0, 0); },
  veces: (v, b) => { const i = S.lista.findIndex(q => q.id === v), x = S.lista[i]; if (!x) return; if (+b.dataset.n > 0 && cuantos(x) + +b.dataset.n > 500) { aviso(t('maximo0')); return; } if (esTramo(x) && x.t.piezas + +b.dataset.n > 0) { x.t.piezas += +b.dataset.n; if (S.ed.columna === x.id) S.t.columna.piezas = x.t.piezas; guardar(); quieroScroll(); return; } const n0 = x.n; if (+b.dataset.n > 0) quitadosT = []; x.n += +b.dataset.n; if (x.n > 0) seguir(x, x.t, n0); if (x.n < 1) {
      x.n = 1; const copia = structuredClone(S.lista), van = S.lista.filter(q => q !== x && esBase(x) && q.t.para === x.id), b = x.t.que === 'cimiento' && S.lista.find(q => q.id === x.t.para), bajo = b && b.t.bajo;
      S.lista = S.lista.filter(q => q !== x && !van.includes(q));
      // Las hiladas bajo el piso entraron con el cimiento: salen con él
      if (bajo && !S.lista.some(q => q.t.para === b.id && q.t.que === 'cimiento')) { const tb = b.t; b.t = { ...tb, bajo: 0, bajoE: bajo }; seguir(b, tb); if (S.ed[b.t.tipo] === b.id) S.t[b.t.tipo] = structuredClone(b.t); }
      quitadosT.push({ txt: van.length ? t('quitados', nombre({ t: x.t, n: 1 }, true).split(':')[0], juntar(PARTES.filter(q => van.some(z => (z.t.que || 'columna') === q)).map(q => t({ cimiento: 'f_cimiento', columna: 'f_columnas', solera: 'f_soleras' }[q])))) : bajo && !b.t.bajo ? t('quitadocim', bajo) : t('quitado'), fn: () => {
        // Vuelve solo lo que se quitó, a la medida que tenga ahora su cuarto; lo demás que cambió se queda
        for (const [k, q] of copia.entries()) if ((q.id === x.id || van.some(z => z.id === q.id)) && !S.lista.some(z => z.id === q.id)) { const de = S.lista.find(z => z.id === q.t.para), era = copia.find(z => z.id === q.t.para); if (de && era && esTramo(q)) q.t = seguido(q.t, de, era.t, de.t, era.n); S.lista.splice(Math.min(k, S.lista.length), 0, q); }
        const b2 = bajo && S.lista.find(z => z.id === x.t.para); if (b2 && !b2.t.bajo) { const tb = b2.t; b2.t = { ...tb, bajo }; seguir(b2, tb); if (S.ed[b2.t.tipo] === b2.id) S.t[b2.t.tipo] = structuredClone(b2.t); }
        guardar(); if (vista === 'lista') pintar(); } }); decirQuitado();
    }
    guardar(); quieroScroll(); },
  etapa: v => { if (S.verPide) { obra().et = v; compararEtapa(v); guardar(); pintar(); return; } obra().et = v; guardar(); quieroScroll(); const f = app.querySelector('.etapas'), b = f?.querySelector('[aria-pressed=true]'); if (b) f.scrollLeft = b.offsetLeft - (f.clientWidth - b.offsetWidth) / 2; },
  sigue: v => { obra().et = v; dejarComparar(); guardar(); ir('lista'); const f = app.querySelector('.etapas'), b = f?.querySelector('[aria-pressed=true]'); if (b) f.scrollLeft = b.offsetLeft - (f.clientWidth - b.offsetWidth) / 2; },
  contra: v => { obra().pideTodo = v === '1'; guardar(); quieroScroll(); },
  bajado: () => { mandado(); aviso(t('bajado')); }, yacompre: () => hojaPago(), enrecibo: (v, b) => { const si = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', si); b.closest('li').classList.toggle('fuera', !si); estimarRecibo(); },
  pago: v => {
    const et = etapaVista(), antes = conNumero(), r = v ? leerQ($('#c-pago').value) : null, xs = delRecibo(); if (!xs.length) { aviso(t('reciboN')); return; } if (v && !r) { const i = $('#c-pago'); i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); decir(i, t('faltapago')); return; }
    const listaP = xs.every(([id]) => S.precio[id]) ? +xs.reduce((a, [id, n]) => a + n * S.precio[id], 0).toFixed(2) : 0;
    anotar('etapa', et, xs.map(([id, n]) => comoCompra(id, n, et, v ? undefined : 0)), r?.v); if (listaP && r?.v > 0) compras().at(-1).e = listaP; const vuelve = soloEso(antes);
    addEventListener('popstate', () => { const pasa = hecha(et) || casi(et), k = siguiente(); obra().et = pasa && k ? k : et; guardar(); navigator.vibrate?.(12); pintar(); scrollTo(0, 0); aviso(!k ? t('etfin') : hecha(et) ? t('etlista', t('et_' + et), t('et_' + k)) : t('anotadof', porComprar(et).map(([id, n]) => `${conUnidad(id, n)} (${nom(id).toLowerCase()})`).join(', ')), t('deshacer'), () => { obra().et = et; vuelve(); }); }, { once: true }); guardar(); cerrar();
  },
  miosi: () => { provisional = ''; for (const x of deEtapa().filter(usual)) { marcar(x.t, S.mio[x.t.que || 'columna'].vio); if (S.ed.columna === x.id) S.t.columna = structuredClone(x.t); } guardar(); quieroScroll(); },
  parafam: v => { paraFam = v === '1'; S.conp = paraFam; guardar(); enviar(); },
  borrar: v => { if (!v && (compras().length || obra().recibos?.length)) { abrir(`<p>${t('borrar2')}</p><button class="pri" data-a="borrar" data-v="1">${t('borrar')}</button>`, t('borrar1')); return; } const a = S.lista, e = S.ed, h = obra().hechas; S.lista = []; S.ed = {}; delete obra().hechas; guardarObra(); guardar(); if (v) cerrar(); pintar(); setTimeout(() => aviso(t('borrado'), t('deshacer'), () => { S.lista = a; S.ed = e; obra().hechas = h; guardar(); pintar(); }), 80); },
};
const RANGO = { a: [5, 200], b: [5, 200], varillas: [0, 40], cada: [0, 100], piezas: [1, 500], bajo: [0, 10], puertas: [0, 9], ventanas: [0, 9], traslape: [0, 150], grueso: [0.5, 50] }, rango = k => (k === 'cada' && S.activo === 'techo' ? [20, 300] : RANGO[k]);
const ENTEROS = ['bajo', 'piezas', 'varillas', 'puertas', 'ventanas'], limite = (o, k) => (k === 'x' ? [0, +Math.max(0, T().largo - o.ancho).toFixed(2)] : o !== T() && T().vanos ? [0.3, Math.min(LIM[k][1], k === 'ancho' ? T().largo : +(T().alto - (o.y > 0 ? 0.2 : 0)).toFixed(2))] : k === 'ancho' && S.activo === 'columna' ? LIM.ancho : k === 'largo' && S.activo === 'columna' && (T().que || 'columna') === 'columna' ? [0.4, 12] : k === 'sinRepello' ? [0, +(o.largo * o.alto).toFixed(2)] : S.activo === 'cuarto' ? LIMC[k] : LIM[k]);
// Una puerta que se mueve no empuja a las otras: queda en el lugar libre más cercano
function lugarLibre(o, x) {
  const otros = T().vanos.filter(q => q !== o), cabe = q => q >= -1e-6 && q + o.ancho <= T().largo + 1e-6 && otros.every(v => q + o.ancho <= v.x + 1e-6 || q >= v.x + v.ancho - 1e-6); if (cabe(x)) return x;
  const xs = [0, T().largo - o.ancho, ...otros.flatMap(v => [v.x - o.ancho, v.x + v.ancho])].map(q => +q.toFixed(2)).filter(cabe); return xs.length ? xs.reduce((a, q) => (Math.abs(q - x) < Math.abs(a - x) ? q : a)) : x;
}
function fijar(o, k, x) { const l = limite(o, k); if (ENTEROS.includes(k)) x = Math.round(x); if (l) x = Math.min(l[1], Math.max(l[0], x)); else if (rango(k)) x = Math.min(rango(k)[1], Math.max(rango(k)[0], x)); o[k] = x; const i = document.querySelector(`${o === T() && !hoja.className ? '#app' : '#hoja'} input[data-k=${k}]`); if (i) i.value = ['largo', 'alto', 'ancho', 'x'].includes(k) ? x.toFixed(2) : num(x); if (o !== T()) { if (k === 'x') quiso = x; o.x = lugarLibre(o, Math.min(quiso ?? o.x, Math.max(0, T().largo - o.ancho))); const ix = hoja.querySelector('input[data-k=x]'); if (ix) ix.value = o.x.toFixed(2); if (o.y > 0) o.y = Math.max(0.2, Math.min(1, +(2.1 - o.alto).toFixed(2))); } if (S.activo === 'cuarto' && o === T() && LIMC[k]) o.medida = true; if (o !== T()) pedir(); prog = 1; cambio(); }
document.addEventListener('toggle', e => { if (e.target.matches?.('.otras details')) abierto = e.target.open; if (e.target.matches?.('.una')) verUna = e.target.open; if (e.target.matches?.('.trabs')) verTrab = e.target.open; }, true);
// Toda la caja sirve para escribir, no solo donde está el número
// Al tocar un botón con un campo abierto, el aviso del campo movía el botón y el toque se perdía: el campo se cierra al hacer el clic
document.addEventListener('click', e => { const g = e.target.closest?.('img.casa'); if (!g) return; const c = g.getBoundingClientRect(), x = (e.clientX - c.left) / c.width * 100, y = (e.clientY - c.top) / c.height * 100, k = Object.keys(PUNTOS).reduce((a, q) => (Math.hypot(PUNTOS[q][0] - x, PUNTOS[q][1] - y) < Math.hypot(PUNTOS[a][0] - x, PUNTOS[a][1] - y) ? q : a)); app.querySelector(`.obra3 [data-v=${k}]`)?.click(); });
let campoAbierto = null;
document.addEventListener('mousedown', e => { campoAbierto = null; const a = document.activeElement; if (a?.matches?.('input') && e.target.closest('button, a') && !e.target.closest('.asa, .tira, .vanos')) { e.preventDefault(); campoAbierto = a; } });
document.addEventListener('click', () => { const a = campoAbierto; campoAbierto = null; if (a && a === document.activeElement) a.blur(); }, true);
document.addEventListener('click', e => { const j = e.target.closest('.caja'); if (j && e.target.tagName !== 'INPUT') { j.querySelector('input')?.focus(); return; } const b = e.target.closest('[data-a]'); if (b && hoja.contains(b) && b.classList.contains('pri')) { if (Date.now() - (b.toque || 0) < 600) return; b.toque = Date.now(); } if (b) A[b.dataset.a]?.(b.dataset.v, b); });
// Se selecciona al instante: con un retraso, en un teléfono lento se borraba lo ya escrito
let recien = null;
document.addEventListener('focusin', e => { recien = null; if (e.target.id === 'c-sinRepello') srBien = T().sinRepello || 0; if (e.target.matches?.('input[inputmode]')) { e.target.select(); recien = e.target; const k = e.target.dataset.k, o = k && (e.target.dataset.n !== undefined ? T().vanos?.[e.target.dataset.n] : T()); if (o && o[k] !== undefined) e.target.dataset.era = o[k]; } });
document.addEventListener('beforeinput', () => { recien = null; });
document.addEventListener('mouseup', e => { if (recien === e.target) { e.preventDefault(); recien.select(); } else if (e.target.matches?.('.num input, .tresm input, .medidas input') && document.activeElement === e.target && e.target.selectionStart === e.target.selectionEnd && e.target.value !== (e.target.dataset.toco ?? null)) { e.target.dataset.toco = e.target.value; e.target.select(); } recien = null; });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && hoja.contains(e.target) && e.target.matches('#c-cuan, #c-smez, #c-mcaja, #c-recibi, #c-recibo, #c-pago, #c-costo, #c-total')) { const b = e.target.id === 'c-recibi' ? hoja.querySelector('[data-a=recibi]') : hoja.querySelector('.pri'); if (e.target.id === 'c-costo') $('#c-total').focus(); else b?.click(); return; } if (e.key === 'Enter' && e.target.matches?.('input[inputmode]')) { const ls = e.target.dataset.p || e.target.dataset.q ? [...app.querySelectorAll(e.target.dataset.p ? '[data-p]' : '[data-q]')] : [...hoja.querySelectorAll('.tresm input')], sig = ls[ls.indexOf(e.target) + 1]; if (sig) { sig.focus({ preventScroll: true }); sig.scrollIntoView({ block: 'center' }); } else { e.target.blur(); if (e.target.dataset.vara) A.ponvaras(); else if (e.target.closest('.tresm')) cerrar(); } } if (e.key === 'Escape' && hoja.className) cerrar(); });
document.addEventListener('input', e => {
  const i = e.target; if (/^c-(recib|pago|compro|costo|total)/.test(i.id) && i.closest('.campo')?.querySelector('.dicho')?.textContent) decir(i, ''); if (['c-compro', 'c-costo', 'c-total'].includes(i.id)) { cuadrarCompra(i); return; } if (i.dataset.t) { estimarRecibo(); return; } if (i.dataset.vara) { i.dataset.mio = 1; const q = enMetros(i); decir(i, q ? q.txt || `= ${met(q.v)} m` : ''); if (!q?.txt) dicho = ''; i.closest('.campo').querySelector('.dicho').classList.toggle('equi', !q?.txt); return; } if (i.id === 'c-pago') { i.dataset.mio = 1; return; } if (i.dataset.lugar) { obra().lugar = i.value.trim(); guardar(); return; } if (i.dataset.esp) { const r = leer(i.value, ''); esp().caja = S.caja = r && r.v >= 0.3 && r.v <= 10 ? r.v : ''; guardar(); if (vista === 'lista') quieroScroll(); else if (!hoja.className) resultado(); return; } if (i.dataset.obra) { obra().nombre = i.value.trim(); guardar(); (app.querySelector('.nomobra, .enobra') || {}).firstChild.textContent = nombreObra(obra()); hoja.querySelector('.obras [aria-pressed=true] b').textContent = nombreObra(obra()); return; }
  if (i.dataset.mes) { const r = leerQ(i.value); if (r?.v) obra().mes = r.v; else delete obra().mes; guardar(); return; } if (i.dataset.r) { const c = compras()[hoja.querySelector('[data-a=recibo]')?.dataset.v], pg = $('#c-pago'); if (c && c.pago === undefined && !pg.dataset.mio && c.xs.every(x => x.p)) pg.value = +c.xs.reduce((a, x, n) => a + (leer(hoja.querySelector(`[data-r="${n}"]`).value, '')?.v || 0) * x.p, 0).toFixed(2); } if (i.dataset.monto) { const r = leerQ(i.value); if (r?.v) obra().monto = r.v; else delete obra().monto; guardar(); ponerBarra(); i.closest('.campo').querySelector('.veredicto').textContent = dichoMonto(); return; }
  if (i.dataset.q) { const r = leer(i.value, ''); if (!viejo()) obra().pideDe = medidas(); if (r) S.pide[i.dataset.q] = r.v; else delete S.pide[i.dataset.q]; guardar(); i.closest('.pre').querySelector('b').textContent = lineaVe(i.dataset.q, +i.dataset.n); const y0 = i.getBoundingClientRect().top, vb = app.querySelector(`[data-b="${i.dataset.q}"]`), v = app.querySelector('.desglose + .veredicto'), p = app.querySelector('.pregunta'); if (v) v.textContent = veredicto(); if (vb) vb.textContent = veredictoBlock(i.dataset.q, +i.dataset.n); if (p) p.hidden = !hayDiferencia(); ponerBarra(); const vh = i.closest('.pre').querySelector('[data-h]'); if (vh) vh.textContent = dudaHierro(i.dataset.q, +i.dataset.n); scrollBy(0, i.getBoundingClientRect().top - y0); return; }
  if (i.dataset.p) { $('#aviso').className = ''; const r = leerQ(i.value); if (r && r.v > 0) S.precio[i.dataset.p] = r.v / porCaja(i.dataset.p); else if (!i.value.trim()) delete S.precio[i.dataset.p]; guardar(); const bq = i.closest('.pre').querySelector('b'); bq.classList.remove('mal'); bq.textContent = lineaPrecio(i.dataset.p, +i.dataset.n); ponerTotal(); const ap = app.querySelector('.aprox'); if (ap) { const y = i.getBoundingClientRect().top, ha = aproximado(); if (ha) ap.outerHTML = ha; else if (scrollY > ap.offsetHeight) ap.remove(); else { ap.style.minHeight = ap.offsetHeight + 'px'; ap.classList.add('vacio'); ap.innerHTML = `<p>${t(porComprar().some(([id]) => !S.precio[id]) ? 'faltasinref' : 'yasusprecios')}</p>`; } scrollBy(0, i.getBoundingClientRect().top - y); } return; }
  const k = i.dataset.k; if (k) { $('#aviso').className = ''; for (const n of document.querySelectorAll('.campo .dicho')) if (!i.closest('.campo').contains(n)) n.textContent = ''; } if (!k || k === 'x') return; const r = leer(i.value, k); if (!r || !r.v) return; const o = i.dataset.n !== undefined ? T().vanos[i.dataset.n] : T(), l = limite(o, k); if (!o) return; decir(i, l && r.v > l[1] ? t(k === 'sinRepello' ? 'topesr' : 'maximo', num(l[1])) : '');
  o[k] = l ? Math.min(l[1], Math.max(S.activo === 'cuarto' ? l[0] : 0.05, r.v)) : ENTEROS.includes(k) ? Math.min(999, Math.round(r.v)) : Math.min(500, r.v); if (S.activo === 'techo') T().cada = Math.max(20, T().cada); if (S.activo === 'cuarto' && o === T() && LIMC[k]) o.medida = true; if (o !== T()) { if (k === 'ancho') { o.x = lugarLibre(o, Math.min(quiso ?? o.x, Math.max(0, T().largo - o.ancho))); const ix = hoja.querySelector('input[data-k=x]'); if (ix) ix.value = o.x.toFixed(2); } pedir(); } prog = 1; cambio();
});
document.addEventListener('change', e => {
  if (e.target.dataset.j) { elegidas[e.target.dataset.j] = e.target.value; hojaJuntas(); return; }
  const i = e.target; if (i.dataset.mes) { A.ponmes(); return; } if (i.dataset.p || i.dataset.q) { const v = (i.dataset.p ? S.precio : S.pide)[i.dataset.p || i.dataset.q]; if (i.dataset.q && i.value.trim() && !leer(i.value, '')) i.dataset.malo = 1; const mal = i.dataset.p && i.value.trim() && !(leerQ(i.value)?.v > 0); i.value = (i.dataset.p && v ? precioVe(i.dataset.p) : v) ?? ''; if (mal) { const bp = i.closest('.pre').querySelector('b'); bp.textContent = t('precioN'); bp.classList.add('mal'); } if (i.dataset.p) { i.closest('.pre').querySelector('.ref')?.remove(); i.closest('.pre').insertAdjacentHTML('beforeend', refTxt(i.dataset.p)); if (mal && v) i.closest('.pre').querySelector('b').textContent = lineaPrecio(i.dataset.p, +i.dataset.n); } if (i.dataset.p && v && corregirCompra(i.dataset.p, v)) return; if (i.dataset.p && v && porQuintal(i.dataset.p, v)) return; if (i.dataset.q && i.dataset.malo) { i.closest('.pre').querySelector('b').textContent = t('solonum'); delete i.dataset.malo; return; } if (i.dataset.q) { apuntarDicho(i.dataset.q); guardar(); } if (i.dataset.p) { guardar(); const id = i.dataset.p; if (!preguntarPrecio(id) && !mal && v && i.defaultValue !== String(v) && !resta()[id] && yaTiene(etapaVista())[id]) aviso(t('yacomprado'), t('cambiar'), () => A.compra(id)); ponerTotal(); } return; }
  if (i.dataset.monto) { i.value = obra().monto || ''; return; }
  if (i.dataset.lugar || i.closest('#hoja [data-hoja=pago]')) return; if (i.dataset.esp) { i.value = esp().caja || ''; return; }
  if (i.dataset.c === 'mia') { marcar(T(), i.checked ? 'alb' : ''); cambio(false); recordar(); return; }
  if (i.dataset.c === 'descuenta') { obra().descuenta = i.checked; guardar(); quieroScroll(); return; }
  if (i.dataset.c) { T()[i.dataset.c] = i.checked; cambio(false); return; }
  const k = i.dataset.k; if (!k) return; const lados = i.dataset.n === undefined && ['largo', 'ancho'].includes(k) && i.value.match(/^\s*([\d.,]+)\s*m?\s*(?:x|×|\*|por)\s*([\d.,]+)\s*m?(?:\s*(?:x|×|\*|por)\s*([\d.,]+)\s*m?)?\s*$/i);
  if (lados && T().ancho + 1 || lados && S.activo === 'pared') { ladosDe().forEach((q, n) => { const z = lados[n + 1] && leer(lados[n + 1], q); if (!z?.v) return; const [a, b] = limite(T(), q) || [0.1, 100]; fijar(T(), q, +Math.min(b, Math.max(a, z.v)).toFixed(2)); }); for (const z of document.querySelectorAll('input[data-k]')) if (z.dataset.n === undefined && ladosDe().includes(z.dataset.k)) z.value = T()[z.dataset.k].toFixed(2); decir(i, ''); return; }
  const r = leer(i.value, k), o = i.dataset.n !== undefined ? T().vanos[i.dataset.n] : T(), l = limite(o, k), cero = ['x', 'bajo', 'traslape', 'cada', 'varillas', 'sinRepello', 'puertas', 'ventanas'].includes(k) && S.activo !== 'techo', pide = r?.v, neg = /^\s*[-−]\s*\d/.test(i.value);
  if (!o) { cerrar(); return; } if (!r && i.dataset.era) o[k] = +i.dataset.era; if (r && !r.v && l) r.v = 1e-9; fijar(o, k, r && (r.v || cero) ? l ? +Math.min(l[1], Math.max(l[0], r.v)).toFixed(2) : r.v : o[k] || 0); if (i.dataset.n !== undefined && !T().vanos[i.dataset.n]) { cerrar(); return; }
  if (k === 'x') { decir(i, r && Math.abs(o.x - Math.min(l[1], pide)) > 0.004 ? t('choca', num(o.x)) : pide > l[1] ? t('maximo', num(l[1])) : ''); return; }
  setTimeout(() => i.closest('.campo')?.querySelector('.dicho')?.classList.toggle('equi', r?.cm === 'otra')); decir(i, r?.cm && o[k] === +r.v.toFixed(2) ? t(r.cm === 'otra' ? 'enmetros' : r.cm === 'encm' ? 'encm' : 'cm', num(o[k])) : l && pide > l[1] ? t(k === 'sinRepello' ? 'topesr' : 'maximo', num(l[1])) : l && pide < l[0] ? t('minimo', num(l[0])) : rango(k) && pide > rango(k)[1] ? t('tope', num(o[k])) : neg || (rango(k) && pide === 0 && !cero) ? t('debesermas', num(l ? l[0] : rango(k)?.[0] ?? 0), num(o[k])) : rango(k) && pide && pide < rango(k)[0] ? t('piso_', num(o[k])) : !r || (!r.v && !cero) ? t('sigueigual', num(o[k])) : '');
});
// Si ya va bajando por la lista, el aviso estorba
let yAviso = 0, hAviso = 0; addEventListener('scroll', () => { const a = $('#aviso'); if (Date.now() - hAviso < 900) { yAviso = scrollY; return; } if (a.className && !hoja.className && Math.abs(scrollY - yAviso) > 90) a.className = ''; }, { passive: true });
let anchoI = innerWidth;
new ResizeObserver(() => { if (cuadro?.isConnected) { medir(); trazar(); } else if (vista === 'inicio' && innerWidth !== anchoI) { acomodar(); vezC++; etapa = 4; medirCuarto(); } anchoI = innerWidth; }).observe(document.body);
cargar(IMG, () => { trazar(); trazarCuarto(); });
dejarComparar(); if (!S.nueva) retomar(); if (S.modo === 'otro' && S.lista.length) { const b = S.lista.find(esBase); if (b) S.modo = S.activo = b.t.tipo; } history.scrollRestoration = 'manual'; history.replaceState({}, ''); pintar(); if (S.donde === 'lista' && S.lista.length && Date.now() - S.cuando < 216e5) ir('lista'); document.fonts?.ready.then(() => { olvidar(); trazar(); trazarCuarto(); acomodar(); });
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor?.isNativePlatform?.()) navigator.serviceWorker.register('sw.js').catch(() => {});
export { S, textos };
