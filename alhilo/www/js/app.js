import * as C from './calculo.js';
import { t, poner, ponerPais, palabras, LENGUAS, textos } from './i18n.js';
import { icono } from './iconos.js';
import { dibujar, cargar, olvidar, encuadre, asa } from './escena.js';
import { F, USA } from './fuentes.js';

const $ = s => document.querySelector(s), app = $('#app'), hoja = $('#hoja'), CLAVE = 'alhilo1';
const TIPOS = Object.keys(C.NUEVO), LIM = { largo: [0.4, 60], alto: [0.2, 12], ancho: [0.4, 60] };
// es-MX o es-CO dicen otro país; "es", es-US y es-419 no dicen nada y se quedan en Guatemala
const paisDe = l => (/^es-(?!GT|US|419)/i.test(l) ? 'otro' : 'gt');
const inicial = () => ({ pais: paisDe(navigator.language || ''), saco: /^es-MX/i.test(navigator.language || '') ? 50 : 42.5, lang: LENGUAS.find(l => (navigator.language || '').startsWith(l)) || 'es', activo: 'pared', t: Object.fromEntries(TIPOS.map(k => [k, C.NUEVO[k]()])), lista: [], comprado: {}, precio: {}, mezcla: 'm13', sacos: 1, jalo: false });
let S = inicial();
try {
  const g = JSON.parse(localStorage.getItem(CLAVE));
  if (g && Array.isArray(g.lista)) { S = { ...S, ...g, t: { ...S.t, ...g.t } }; S.lista = S.lista.filter(x => x && TIPOS.includes(x.t?.tipo)); }
} catch { /* datos dañados: se empieza limpio */ }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { /* sin espacio */ } };
poner(S.lang); ponerPais(S.pais); C.ponerSaco(S.saco);

let vista = S.visto || S.lista.length ? 'inicio' : 'intro', editando = null, prog = 0, vibra = 0, cuadro = null, Q = null, anterior = {};
const T = () => S.t[S.activo];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (n, d = 2) => String(+n.toFixed(d));
const miles = n => { const [e, d] = String(n).split('.'); return e.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d ? '.' + d : ''); };
const medio = n => (n % 1 ? (n > 1 ? Math.floor(n) : '') + '½' : miles(n));
const cuarto = n => { const r = Math.round(n * 4) / 4, e = Math.floor(r), f = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[r - e] || ''; return (e || !f ? e : '') + f; };

const esLam = id => /^l\d/.test(id), nom = id => (esLam(id) ? t('lam', id.slice(1)) : t(id));
const esBlock = id => id[0] === 'b', base = id => id.replace('m', ''), esVar = id => /^v\d$/.test(id);
function unidad(id, n) {
  if (esBlock(id)) return t('u_block');
  if (id === 'arena' || id === 'piedrin') return t('u_m3');
  if (id === 'ceramica') return t('u_m2');
  const k = 'u_' + (esVar(id) ? 'varilla' : esLam(id) ? 'lam' : id); return t(n === 1 ? k + '1' : k);
}
const cantidad = (id, n) => (id === 'arena' || id === 'piedrin' ? medio(n) : miles(+n.toFixed(1)));
const detalle = id => (esBlock(id) ? t('d_block', id.endsWith('m') ? C.BLOCKS[base(id)].medida.replace('39', '19') : C.BLOCKS[id].medida) : id === 'cemento' ? t('d_cemento', S.saco) : esVar(id) ? t('d_varilla') : id === 'pegamento' || id === 'tornillo' ? t('d_' + id) : '');

// ---------- Calcular ----------
const ajustesB = () => `<button class="ic" data-a="ajustes" aria-label="${t('ajustes')}">${icono('ajustes')}</button>`;
const cabeza = titulo => `<header><button class="ic atras" data-a="ir" data-v="inicio" aria-label="${t('volver')}">${icono('atras')}</button><h1>${titulo}</h1>${ajustesB()}</header>`;
function lienzoChico(c, j, p) { const k = Math.min(3, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (c.width !== w * k) { c.width = w * k; c.height = h * k; } const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); dibujar(g, w, h, j, encuadre(j, w, h, true), { prog: p, mudo: true }); }
const IMG = f => window.FOTOS?.[f] || `img/${f}.webp`;
const cubetas = (n, f) => { let h = ''; for (let i = 0; i < Math.ceil(n - 0.01); i++) h += `<img src="${IMG(f)}" alt="" width="54" height="54" ${n - i < 0.99 ? 'class="parte"' : ''}>`; return h; };
const FOTO = id => (esLam(id) ? 'lamina' : esBlock(id) && id.endsWith('m') ? 'medio' : id);
const foto = id => `<img src="${IMG(FOTO(id))}" alt="" width="56" height="56">`;

// ---------- Presentación: solo la primera vez ----------
function pintarIntro() {
  const j = C.NUEVO.pared(), m = C.calcular(j).m, trio = ['b14', 'cemento', 'arena'].map(id => `<li>${foto(id)}<span>${nom(id)}</span><p><b>${cantidad(id, C.comprar(id, m[id]))}</b> ${unidad(id, C.comprar(id, m[id]))}</p></li>`).join('');
  app.innerHTML = `<div class="lang" role="group" aria-label="${t('idioma')}">${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([v, n]) => `<button data-a="langi" data-v="${v}" aria-pressed="${v === S.lang}">${n}</button>`).join('')}</div>
  <div class="hojas" tabindex="0"><section><div class="vista"><img class="casa" src="${IMG('casa')}" alt="" width="1080" height="939"></div><h1>${t('i1')}</h1><p>${t('i1b')}</p></section>
  <section><div class="vista dos"><canvas></canvas><ul>${trio}</ul></div><h1>${t('i2')}</h1><p>${t('i2b')}</p></section>
  <section><div class="vista tres"><img src="${IMG('cemento')}" alt="" width="224" height="224"><img src="${IMG('lamina')}" alt="" width="224" height="224"><img src="${IMG('b14')}" alt="" width="224" height="224"><img src="${IMG('v3')}" alt="" width="224" height="224"><img src="${IMG('arena')}" alt="" width="224" height="224"><img src="${IMG('piedrin')}" alt="" width="224" height="224"></div><h1>${t('i3')}</h1><p>${t('i3b')}</p></section></div>
  <div class="pie"><div class="puntos" aria-hidden="true"><i></i><i></i><i></i></div><button class="pri" data-a="sigue"></button><button class="enl" data-a="salta">${t('saltar')}</button></div>`;
  const h = app.querySelector('.hojas'), ver = () => { if (!h.isConnected) return; const n = Math.round(h.scrollLeft / h.clientWidth); app.querySelectorAll('.puntos i').forEach((e, i) => e.classList.toggle('va', i === n)); app.querySelector('[data-a=sigue]').textContent = t(n > 1 ? 'empezar' : 'sigue'); app.querySelector('[data-a=salta]').style.visibility = n > 1 ? 'hidden' : ''; };
  h.addEventListener('scroll', ver, { passive: true }); ver(); lienzoChico(app.querySelector('canvas'), j, 1);
}
const entrar = () => { S.visto = true; guardar(); vista = 'inicio'; scrollTo(0, 0); pintar(); };

// ---------- Inicio: la casa en obra ----------
// Dónde va cada letrero sobre el dibujo, en % (arte/casa.py)
const PUNTOS = { techo: [45, 21], repello: [66, 38], ceramica: [80, 53], pared: [43, 47], columna: [70, 66], piso: [57, 82], mezcla: [27, 69] };
function pintarInicio() {
  const n = S.lista.length;
  app.innerHTML = `<header><b class="marca">Al Hilo</b>${ajustesB()}</header><h1>${t('que')}</h1><p class="que2">${t('que2')}</p>
  <div class="obra3"><img class="casa" src="${IMG('casa')}" alt="" width="1080" height="939">${Object.entries(PUNTOS).map(([k, [x, y]]) => `<button data-a="${k === 'mezcla' ? 'ir' : 'tipo'}" data-v="${k}" style="left:${x}%;top:${y}%" aria-label="${t(k)}"><b>${t('c_' + k)}</b></button>`).join('')}</div>
  ${n ? `<button class="sigo" data-a="ir" data-v="lista"><span>${t('sigo')}<small>${S.lista.slice(-2).map(nombre).join(', ')}${n > 2 ? ' …' : ''}</small></span>${icono('seguir')}</button>` : ''}`;
  acomodar();
}
// Con letra muy grande los letreros chocarían: entonces pasan a una cuadrícula debajo del dibujo.
function acomodar() {
  const o = app.querySelector('.obra3'); if (!o) return; o.classList.remove('abajo'); const w = o.clientWidth;
  const r = [...o.querySelectorAll('button b')].map(b => b.getBoundingClientRect()), x0 = o.getBoundingClientRect().left;
  if (r.some((a, i) => a.left < x0 + 4 || a.right > x0 + w - 4 || r.some((b, k) => k > i && a.left < b.right + 2 && b.left < a.right + 2 && a.top < b.bottom + 2 && b.top < a.bottom + 2))) o.classList.add('abajo');
}
function pintarCalcular() {
  app.innerHTML = `${cabeza(t(S.activo))}
  ${editando ? `<p class="edita">${t('editando')}<button data-a="noeditar">${t('cancelar')}</button></p>` : ''}
  <section class="obra"><div class="lienzo"><canvas></canvas><div class="vanos"></div>
    <button class="asa" aria-label="${t('hilo')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M10.500 7H17v6.500M13.500 17H7v-6.500"/></svg></button></div>
    ${S.jalo || S.activo === 'columna' ? '' : `<p class="pista${C.NUEVO[S.activo]().alto ? '' : ' clara'}">${t('hilo')}</p>`}</section>
  <section class="campos medidas"></section>
  <section class="compra"><h2>${t('comprar')}</h2><div class="cifra" aria-live="polite"></div><div class="resto"></div></section><section class="campos otras"></section>
  <div class="accion"><button class="pri" data-a="${editando ? 'guardar' : 'agregar'}">${editando ? t('guardar') : icono('mas') + t('agregar')}</button></div>`;
  cuadro = app.querySelector('canvas'); ponerAsa(); campos(); medir(); resultado(); animar(true);
}
const campo = (k, valor, uni, paso, rotulo = t(k)) => `<div class="campo"><label for="c-${k}">${rotulo}</label><div class="num"><button data-a="paso" data-k="${k}" data-v="${-paso}" aria-label="${t('menos')}: ${rotulo}">${icono('menos')}</button><span class="caja"><input id="c-${k}" data-k="${k}" placeholder="0" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${valor}"><i>${uni}</i></span><button data-a="paso" data-k="${k}" data-v="${paso}" aria-label="${t('mas')}: ${rotulo}">${icono('mas')}</button></div></div>`;
const opciones = (k, ls, actual) => `<div class="ops${ls.length > 4 ? ' tres' : ''}" role="group">${ls.map(([v, n, s]) => `<button data-a="pon" data-k="${k}" data-v="${v}" aria-pressed="${String(v) === String(actual)}"><b>${n}</b>${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`;
const prop = m => C.MEZCLAS[m].partes.join(':');
const mezclas = ls => `<fieldset><legend>${t('proporcion')} <small>${t(ls[0][0] === 'm' ? 'pr3' : 'pr4')}</small></legend>${opciones('mezcla', ls.map(m => [m, prop(m), t('k_' + m)]), T().mezcla)}</fieldset>`;
const varillas = (k, desde = 0) => opciones(k, [['', t('sin')], ...['v2', 'v3', 'v4', 'v5', 'v6'].slice(desde).map(v => [v, { v2: '1/4"', v3: '3/8"', v4: '1/2"', v5: '5/8"', v6: '3/4"' }[v]])], T()[k]);
let abierto = false;
function campos() {
  const j = T(), m = (k, p = 0.1, r) => campo(k, j[k].toFixed(2), 'm', p, r); let med, ver = [], mas = [];
  if (S.activo === 'pared') {
    med = `<div class="par">${m('largo')}${m('alto', 0.2)}</div><p class="nota" id="n-corte"></p>`;
    ver = [`<div class="fila"><button data-a="vano" data-v="puerta">${icono('mas')}${t('puerta')}</button><button data-a="vano" data-v="ventana">${icono('mas')}${t('ventana')}</button></div>`,
      `<fieldset><legend>${t('tipoblock')}</legend>${opciones('block', ['b14', 'b19', 'b9'].map(b => [b, { b14: '14 cm', b19: '19 cm', b9: '9 cm' }[b]]), j.block)}${j.block === 'b9' ? `<p class="nota">${t('nocarga')}</p>` : ''}</fieldset>`,
      `<p class="nota">${t('noincluye')}</p><button class="enl" data-a="solera">${t('ponersolera', j.largo.toFixed(2))}</button>`];
    mas = [mezclas(['m13', 'm14']), `<label class="sino"><input type="checkbox" data-c="medios" ${j.medios ? 'checked' : ''}><span></span>${t('medios')}</label>`];
  } else if (S.activo === 'piso') {
    med = `<div class="par">${m('largo')}${m('ancho')}${campo('grueso', num(j.grueso), 'cm', 1)}</div>`;
    ver = [`<fieldset><legend>${t('hierrop')}</legend><p class="nota">${t('hierrot')}</p>${varillas('varilla')}${j.varilla ? campo('cada', j.cada || '', 'cm', 5) : ''}</fieldset>`]; mas = [mezclas(['c123', 'c122', 'c133'])];
  } else if (S.activo === 'columna') {
    med = `<p class="nota">${t('ejemplo')}</p><div class="par">${campo('a', j.a, 'cm', 1, t('ancho'))}${campo('b', j.b, 'cm', 1, t('alto'))}</div><div class="par">${m('largo')}${campo('piezas', j.piezas, '', 1)}</div>`;
    ver = [`<fieldset><legend>${t('hierrop')}</legend><p class="nota">${t('hierrot')}</p>${varillas('varilla', 1)}${j.varilla ? campo('varillas', j.varillas || '', '', 1, t('cuantas')) : ''}</fieldset><fieldset><legend>${t('estribo')}</legend>${varillas('estribo').replace(/<button[^>]*data-v="v[456]"[\s\S]*?<\/button>/g, '')}${j.estribo ? campo('cada', j.cada || '', 'cm', 1) : ''}</fieldset>`]; mas = [mezclas(['c122', 'c123'])];
  } else if (S.activo === 'techo') {
    med = `<div class="par">${m('largo')}${m('ancho', 0.1, t('caida'))}</div><p class="nota">${t('techonota')}</p>`;
    ver = [`<fieldset><legend>${t('lamina')}</legend>${opciones('lamina', ['ond', 'aca'].map(l => [l, t(l), t('util', C.LAMINAS[l].util * 100)]), j.lamina)}</fieldset>`]; mas = [campo('cada', j.cada, 'cm', 5, t('costanera'))];
  } else if (S.activo === 'repello') {
    med = `<div class="par">${m('largo')}${m('alto')}</div><fieldset><legend>${t('caras')}</legend>${opciones('caras', [[1, t('uno')], [2, t('dos')]], j.caras)}</fieldset>`;
    ver = [campo('sinRepello', num(j.sinRepello || 0), 'm²', 0.5, t('sinrepello'))]; mas = [campo('grueso', num(j.grueso), 'cm', 0.5), mezclas(['m14', 'm13', 'm15'])];
  } else { med = `<div class="par">${m('largo')}${m('ancho')}</div>`; ver = [`<fieldset><legend>${t('pieza')}</legend>${opciones('pieza', [30, 45, 60].map(p => [p, `${p} × ${p}`, 'cm']), j.pieza)}</fieldset>`]; }
  app.querySelector('.medidas').innerHTML = `<h2>${t('mide')}</h2>${med}`;
  app.querySelector('.otras').innerHTML = `${ver.join('')}${mas.length ? `<details ${abierto ? 'open' : ''}><summary>${t('masop')}${icono('abajo')}</summary>${mas.join('')}</details>` : ''}<button class="enl" data-a="como">${t('como')}</button>`;
}
function principal(m) { return S.activo === 'pared' ? j0(m, T().block) : S.activo === 'ceramica' ? 'ceramica' : S.activo === 'techo' ? C.ORDEN.find(id => esLam(id) && m[id]) : 'cemento'; }
const j0 = (m, b) => (m[b] ? b : b + 'm');
const renglon = (id, n) => `${foto(id)}<span>${nom(id)}</span><p><b>${cantidad(id, n)}</b> <i>${unidad(id, n)}</i></p>`;
function resultado() {
  const j = T(), { m, d } = C.calcular(j), p = principal(m), cif = app.querySelector('.cifra'); if (!cif) return;
  const n = C.comprar(p, m[p] || 0); cif.innerHTML = renglon(p, n).replace('<b>', '<strong>').replace('</b>', '</strong>'); contar(cif.querySelector('strong'), p, n);
  app.querySelector('.resto').innerHTML = C.ORDEN.filter(id => m[id] && id !== p).map(id => `<div>${renglon(id, C.comprar(id, m[id]))}</div>`).join('');
  const nc = $('#n-corte'); if (nc) nc.textContent = d.cortado ? t('corte', (Math.floor(j.alto / 0.2 + 1e-6) * 0.2).toFixed(2), (Math.ceil(j.alto / 0.2 - 1e-6) * 0.2).toFixed(2)) : '';
  const en = app.querySelector('[data-a=solera]'); if (en) en.textContent = t('ponersolera', j.largo.toFixed(2));
}
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let cuenta = 0;
function contar(el, id, n) {
  const a = anterior.tipo === S.activo ? anterior.n : prog < 1 ? 0 : n; anterior = { tipo: S.activo, n }; const yo = ++cuenta;
  if (a === n || quieto()) return; const t0 = performance.now(), dur = a ? 220 : 1300;
  const f = h => { if (yo !== cuenta || !el.isConnected) return; const k = Math.min(1, (h - t0) / dur), v = a + (n - a) * (1 - (1 - k) ** 3); el.textContent = cantidad(id, k < 1 ? Math.round(v) : n); if (k < 1) requestAnimationFrame(f); }; el.textContent = cantidad(id, Math.round(a)); requestAnimationFrame(f);
}
function medir() {
  if (!cuadro) return; const r = cuadro.parentElement.getBoundingClientRect(), k = Math.min(3, devicePixelRatio || 1);
  if (!r.width) return; cuadro.width = r.width * k; cuadro.height = r.height * k; cuadro.getContext('2d').setTransform(k, 0, 0, k, 0, 0); Q = encuadre(T(), r.width, r.height);
}
function trazar() {
  if (!cuadro?.isConnected || !Q) return; const r = cuadro.parentElement, W = r.clientWidth, H = r.clientHeight;
  dibujar(cuadro.getContext('2d'), W, H, T(), Q, { prog, vibra });
  const a = asa(T(), Q), b = app.querySelector('.asa'); b.hidden = !a; if (a) b.style.transform = `translate(${Math.min(W - 24, Math.max(24, a[0] + (S.activo === 'pared' || S.activo === 'repello' ? 13 : 0)))}px,${Math.min(H - 22, Math.max(22, a[1] - 3))}px)`;
  const v = app.querySelector('.vanos'); if (S.activo !== 'pared') { v.innerHTML = ''; return; }
  const vs = T().vanos; if (v.children.length !== vs.length) v.innerHTML = vs.map((x, i) => `<button data-i="${i}" aria-label="${t('mover', t(x.y > 0 ? 'ventana' : 'puerta'))}"></button>`).join('');
  vs.forEach((x, i) => { v.children[i].style.cssText = `left:${Q.x0 + x.x * Q.e}px;top:${Q.y0 - (x.y + x.alto) * Q.e}px;width:${x.ancho * Q.e}px;height:${x.alto * Q.e}px`; });
}
let vez = 0;
function animar(desde0) {
  const yo = ++vez; if (quieto()) { prog = 1; vibra = 0; trazar(); return; } const t0 = performance.now(); if (desde0) prog = 0;
  const f = h => { if (yo !== vez) return; const s = Math.max(0, h - t0) / 1000; if (desde0) prog = Math.min(1, s / 1.5); vibra = desde0 ? Math.max(0, s - 1.5) : s; trazar(); if (s < (desde0 ? 2.5 : 1)) requestAnimationFrame(f); else { vibra = 0; trazar(); } }; requestAnimationFrame(f);
}
const acotar = (k, v) => { const [a, b] = LIM[k] || [0, 1e4]; return Math.min(b, Math.max(a, v)); };
function ajustarVanos() { const j = T(); if (!j.vanos) return; for (const v of j.vanos) { v.ancho = Math.min(v.ancho, j.largo); v.x = Math.min(v.x, j.largo - v.ancho); } }
function cambio(re = true) { ajustarVanos(); guardar(); if (re) medir(); resultado(); animar(false); }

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
  vs.onpointerup = () => { if (v && v.m >= 6) guardar(); };
  vs.onclick = e => { const x = e.target.closest('button'); if (x && !(v && v.m >= 6)) hojaVano(+x.dataset.i); v = null; };
}
function llenar() { for (const i of app.querySelectorAll('.campos input[data-k]')) if (i !== document.activeElement) { const v = T()[i.dataset.k]; i.value = ['largo', 'alto', 'ancho'].includes(i.dataset.k) ? v.toFixed(2) : num(v || 0); } }
// 250 en una medida en metros casi siempre quiso decir centímetros
export function leer(txt, k) { let v = parseFloat(String(txt).replace(',', '.').replace(/[^\d.]/g, '')); if (!Number.isFinite(v)) return null; let cm = false; if (['largo', 'alto', 'ancho'].includes(k) && v > (k === 'alto' ? 12 : 60)) { v /= 100; cm = true; } return { v, cm }; }

// ---------- Hojas ----------
let foco = null;
function abrir(html, titulo) { foco = document.activeElement; hoja.innerHTML = `<div class="velo" data-a="cerrar"></div><div class="papel" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><div class="tit"><h2>${titulo}</h2><button class="ic" data-a="cerrar" aria-label="${t('listo')}">${icono('cerrar')}</button></div>${html}</div>`; hoja.className = 'abierta'; if (history.state?.hoja !== 1) history.pushState({ hoja: 1 }, ''); hoja.querySelector('.papel').tabIndex = -1; hoja.querySelector('.papel').focus(); }
const cerrar = () => { if (hoja.className) history.back(); };
addEventListener('popstate', () => { if (hoja.className) { hoja.className = ''; hoja.innerHTML = ''; foco?.focus?.(); } else if (vista !== 'inicio') ir('inicio', false); });
function hojaVano(i) {
  const v = T().vanos[i], f = (k, val, p, r) => campo(k, val.toFixed(2), 'm', p, r).replaceAll('data-k', `data-n="${i}" data-k`);
  abrir(`<div class="par">${f('ancho', v.ancho, 0.1, t('ancho'))}${f('alto', v.alto, 0.1, t('alto'))}</div><div class="fila"><button data-a="sinvano" data-v="${i}">${icono('borrar')}${t('quitar')}</button><button class="pri" data-a="cerrar">${t('listo')}</button></div>`, t(v.y > 0 ? 'ventana' : 'puerta'));
}
function hojaComo() {
  const k = { pared: 'block', piso: 'concreto', columna: 'concreto', repello: 'repello', ceramica: 'ceramica', techo: 'techo' }[S.activo], g = LENGUAS.indexOf(S.lang), v = T().merma ?? C.MERMA[k];
  const { m } = C.calcular(T()), usa = C.ORDEN.filter(id => m[id] && /cemento|arena|piedrin/.test(id)).map(id => { const n = C.comprar(id, m[id]); return `<li>${t('usa', t(id), num(m[id], m[id] < 1 ? 2 : 1), cantidad(id, n), unidad(id, n))}</li>`; }).join('');
  abrir(`<p class="seguro">${t('seguro')}</p><ul class="fuentes">${usa}${USA[S.activo].map(f => F[f]).map(f => `<li>${palabras(f.v[g])}<br>${f.est ? `<em>${t('estimado')}</em>` : `<a href="${f.url}" target="_blank" rel="noopener">${f.de}</a>`}</li>`).join('')}</ul><fieldset><legend>${t('merma')}</legend><div class="ops tres">${[0, 3, 5, 7, 10, 15].map(n => `<button data-a="merma" data-v="${n}" aria-pressed="${n === v}"><b>${n}%</b></button>`).join('')}</div></fieldset>`, t('como'));
}
function hojaAjustes() { abrir(`<fieldset><legend>${t('idioma')}</legend><div class="ops">${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([v, n]) => `<button data-a="lang" data-v="${v}" aria-pressed="${v === S.lang}"><b>${n}</b></button>`).join('')}</div></fieldset><fieldset><legend>${t('pais')}</legend><div class="ops">${['gt', 'otro'].map(v => `<button data-a="pais" data-v="${v}" aria-pressed="${v === S.pais}"><b>${t(v)}</b></button>`).join('')}</div></fieldset><fieldset><legend>${t('pesosaco')}</legend><div class="ops">${C.SACOS.map(v => `<button data-a="saco" data-v="${v}" aria-pressed="${v === S.saco}"><b>${v} kg</b></button>`).join('')}</div></fieldset><p class="seguro">${t('seguro')}</p><button class="enl" data-a="intro">${t('verintro')}</button><button class="enl" data-a="priv">${t('privacidad')}</button><p class="nota">${t('licencias')}</p>`, t('ajustes')); }
let reloj;
function aviso(txt, accion, fn) { const a = $('#aviso'); a.innerHTML = `<span>${txt}</span>${accion ? `<button>${accion}</button>` : ''}`; a.className = 've'; if (accion) a.querySelector('button').onclick = () => { a.className = ''; fn(); }; clearTimeout(reloj); reloj = setTimeout(() => { a.className = ''; }, 4000); }

// ---------- Mezcla ----------
function pintarMezcla() {
  const z = C.tanda(S.mezcla, S.sacos), con = S.mezcla[0] === 'c';
  const fila = (id, n, extra = '') => `<div class="ing"><div><b>${cuarto(n)}</b><span>${t(id)}<small>${n > 0.87 && n < 1.13 ? t('cubeta1') : t('cubetas')}${extra}</small></span></div><div class="cubs">${n <= 16 ? cubetas(Math.round(n * 4) / 4, { arena: 'cubeta', piedrin: 'cubetap', agua: 'agua' }[id]) : ''}</div></div>`;
  const rinde = S.mezcla === 'm13' ? t('r_m13', Math.floor(z.rinde / (0.14 * 0.01 * 0.59) / 5) * 5) : con ? t('r_c', num(z.rinde)) : t('r_m', num(z.rinde / 0.015, 1));
  app.innerHTML = `${cabeza(t('mezcla'))}<h2 class="sub">${t('parque')}</h2>
  <div class="uso">${['m13', 'm14', 'c123', 'c122', 'c133', 'm15'].map(m => `<button data-a="mez" data-v="${m}" aria-pressed="${m === S.mezcla}"><b>${t('k_' + m)}</b><small>${prop(m)}</small></button>`).join('')}</div>
  <section class="batea"><div class="saco"><div class="num"><button data-a="sacos" data-v="-0.5" aria-label="${t('menos')}: ${t('sacos')}">${icono('menos')}</button><strong>${medio(S.sacos)}</strong><button data-a="sacos" data-v="0.5" aria-label="${t('mas')}: ${t('sacos')}">${icono('mas')}</button></div><span>${t('sacos')}<small>${t('d_cemento', S.saco)}</small></span></div>
  ${fila('arena', z.arena)}${con ? fila('piedrin', z.piedrin) + fila('agua', z.agua) : ''}</section>
  <p class="rinde"><span>${t('rinde')}</span><b>${rinde}</b></p><p class="nota">${t('misma')}</p><p class="nota">${t(con ? 'aguan' : 'aguam')}</p>`;
  centrar();
}

// ---------- Lista ----------
const nombre = x => { const j = x.t, d = j.tipo === 'columna' ? `${j.a} × ${j.b} cm · ${j.largo.toFixed(2)} m` : `${j.largo.toFixed(2)} × ${(j.alto ?? j.ancho).toFixed(2)} m`; return `${t(j.tipo)} ${d}`; };
const signo = () => (S.pais === 'gt' ? 'Q' : '');
const trabajos = () => S.lista.map(x => ({ ...x.t, veces: x.n }));
function pintarLista() {
  const cab = `<header><h1>${t('lista')}</h1>${ajustesB()}</header>`;
  if (!S.lista.length) { app.innerHTML = `${cab}<section class="vacia"><canvas></canvas><h2>${t('vacia')}</h2><p>${t('vacia2')}</p><button class="pri" data-a="ir" data-v="inicio">${t('empezar')}</button></section>`; const c = app.querySelector('canvas'), k = Math.min(3, devicePixelRatio || 1), w = c.clientWidth, h = 200; c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); const j = { ...C.NUEVO.pared(), largo: 4, alto: 0.8 }; dibujar(g, w, h, j, { ...encuadre(j, w, h), e: Math.min(90, (w - 76) / 4) }, { prog: 1, mudo: true }); return; }
  const m = C.juntar(trabajos()), ids = C.ORDEN.filter(id => m[id]); let total = 0, sin = 0;
  const filas = ids.map(id => {
    const n = C.comprar(id, m[id]), ya = S.comprado[id] || 0, hecho = ya >= n - 1e-6, p = S.precio[id]; if (p) total += p * n; else sin++;
    return `<li class="${hecho ? 'hecho' : ''}"><button class="chq" role="checkbox" aria-checked="${hecho}" data-a="tengo" data-v="${id}" data-n="${n}" aria-label="${t('comprado')}: ${nom(id)}">${icono('visto')}</button>${foto(id)}<div class="mat"><span>${nom(id)}</span><small>${detalle(id)}${ya && !hecho ? ` <mark>${t('faltan', cantidad(id, n - ya))}</mark>` : ''}</small></div><div class="cant"><b>${cantidad(id, n)}</b><i>${unidad(id, n)}</i></div>${S.verPrecio ? `<button class="pre" data-a="precio" data-v="${id}" aria-label="${t('preciode', nom(id), unidad(id, 1))}">${p ? signo() + miles((p * n).toFixed(2)) : t('precio')}</button>` : ''}</li>`;
  }).join('');
  const q = C.quintales(m);
  app.innerHTML = `${cab}<ul class="mats${S.verPrecio ? ' conp' : ''}">${filas}</ul>${S.verPrecio && total ? `<p class="total"><span>${t('total')}${sin ? `<small>${t('sinprecio', sin)}</small>` : ''}</span><b>${signo()}${miles(total.toFixed(2))}</b></p>` : ''}${q && S.pais === 'gt' ? `<p class="nota">${t('quintales', num(q, 1))}</p>` : ''}<button class="enl" data-a="verprecio">${t(S.verPrecio ? 'sinprecios' : 'conprecio')}</button>
  <h2 class="sub">${t('trabajos')}</h2><ul class="trab">${S.lista.map(x => `<li><button data-a="editar" data-v="${x.id}">${nombre(x)}</button><div class="num chico"><button data-a="veces" data-v="${x.id}" data-n="-1" aria-label="${t('menos')}: ${nombre(x)}">${icono(x.n > 1 ? 'menos' : 'borrar')}</button><span>${x.n}</span><button data-a="veces" data-v="${x.id}" data-n="1" aria-label="${t('mas')}: ${nombre(x)}">${icono('mas')}</button></div></li>`).join('')}</ul>
  <button class="enl" data-a="borrar">${t('borrar')}</button><div class="accion dos"><button class="sec" data-a="mostrar">${t('mostrar')}</button><button class="pri" data-a="enviar">${icono('enviar')}${t('enviar')}</button></div>`;
}
const porComprar = () => { const m = C.juntar(trabajos()); return C.ORDEN.filter(id => m[id]).map(id => [id, C.comprar(id, m[id]) - (S.comprado[id] || 0)]).filter(([, n]) => n > 1e-6); };
const textoLista = () => `*${t('s_titulo')}*\n${porComprar().map(([id, n]) => `${cantidad(id, n)} ${unidad(id, n)} · ${nom(id)} ${detalle(id)}`.trim()).join('\n')}\n\n${t('s_fin')}`;
// Letra grande para enseñar el teléfono en el mostrador
function hojaMostrar() { abrir(`<ul class="grande">${porComprar().map(([id, n]) => `<li>${foto(id)}<b>${cantidad(id, n)}</b><div><span>${nom(id)}</span><small>${[unidad(id, n), detalle(id)].filter(Boolean).join(' · ')}</small></div></li>`).join('')}</ul>`, t('s_titulo')); }
async function enviar() {
  const text = textoLista(), cap = window.Capacitor;
  try {
    if (cap?.isNativePlatform?.()) return await cap.nativePromise('Share', 'share', { text });
    if (navigator.share) return await navigator.share({ text });
    await navigator.clipboard.writeText(text); aviso(t('copiado'));
  } catch (e) { if (!/abort|cancel/i.test(e?.name + e?.message)) try { await navigator.clipboard.writeText(text); aviso(t('copiado')); } catch { hojaMostrar(); } }
}
function hojaPrecio(id) { abrir(`<p class="nota">${t('preciode', nom(id), unidad(id, 1))}</p><div class="caja sola"><i>${signo()}</i><input id="c-precio" data-p="${id}" inputmode="decimal" value="${S.precio[id] || ''}"></div><button class="pri" data-a="cerrar">${t('listo')}</button>`, t('precio')); $('#c-precio').focus(); }

// ---------- Navegación y toques ----------
// La opción elegida siempre queda a la vista en las filas que se deslizan.
function centrar() { const b = app.querySelector('.uso [aria-pressed=true]'), f = b?.parentElement; if (f) f.scrollLeft = b.offsetLeft - f.offsetLeft - (f.clientWidth - b.offsetWidth) / 2; }
function pintar() { ({ intro: pintarIntro, inicio: pintarInicio, calcular: pintarCalcular, mezcla: pintarMezcla, lista: pintarLista })[vista](); centrar(); app.dataset.v = vista; nav(); }
function nav() { $('#nav').hidden = vista === 'intro'; $('#nav').innerHTML = ['inicio', 'lista'].map(v => `<button data-a="ir" data-v="${v}" ${(v === 'lista') === (vista === 'lista') ? 'aria-current="page"' : ''}>${icono(v === 'inicio' ? 'calcular' : v)}<span>${t(v === 'inicio' ? 'calcular' : v)}</span>${v === 'lista' && S.lista.length ? `<em>${S.lista.length}</em>` : ''}</button>`).join(''); }
function ir(v, h = true) { if (v === vista) return; $('#aviso').className = ''; if (h && vista === 'inicio') history.pushState({ v }, ''); vista = v; scrollTo(0, 0); pintar(); }
const quieroScroll = () => { const y = scrollY; pintar(); scrollTo(0, y); };
const otraVez = () => { guardar(); pintar(); hoja.innerHTML = ''; hojaAjustes(); };
const A = {
  ir: v => ir(v), ajustes: hojaAjustes, cerrar, como: hojaComo, priv: () => { hoja.innerHTML = ''; abrir(`<p>${t('priv1')}</p><p>${t('priv2')}</p>`, t('privacidad')); }, enviar, mostrar: hojaMostrar,
  pais: v => { S.pais = v; ponerPais(v); otraVez(); }, saco: v => { S.saco = +v; C.ponerSaco(S.saco); delete S.comprado.cemento; delete S.precio.cemento; otraVez(); },
  tipo: v => { S.activo = v; editando = null; abierto = false; guardar(); if (vista === 'calcular') pintar(); else ir('calcular'); },
  pon: (v, b) => { const k = b.dataset.k, j = T(); j[k] = typeof j[k] === 'number' ? +v : v; if (k === 'varilla' && v && !j.cada && S.activo === 'piso') j.cada = 0; campos(); cambio(); app.querySelector(`[data-a=pon][data-k=${k}][data-v="${v}"]`)?.focus({ preventScroll: true }); },
  paso: (v, b) => { const k = b.dataset.k, n = b.dataset.n, o = n !== undefined ? T().vanos[n] : T(); let x = +(((o[k] || 0) + +v)).toFixed(2); const min = { sinRepello: 0, varillas: 0, cada: 0, piezas: 1, grueso: 0.5, a: 5, b: 5 }[k]; if (k === 'cada' && S.activo === 'techo') x = Math.max(20, x); x = n !== undefined ? Math.max(0.3, x) : min !== undefined ? Math.max(min, x) : acotar(k, x); fijar(o, k, x); },
  vano: v => { const j = T(), d = v === 'puerta' ? { y: 0, ancho: 0.9, alto: 2.1 } : { y: 1, ancho: 1.2, alto: 1 }; d.ancho = Math.min(d.ancho, j.largo); let x = null; for (let q = 0.4; q + d.ancho <= j.largo + 1e-6; q += 0.2) if (j.vanos.every(o => q + d.ancho <= o.x - 0.15 || q >= o.x + o.ancho + 0.15)) { x = q; break; } j.vanos.push({ x: +(x ?? Math.max(0, (j.largo - d.ancho) / 2)).toFixed(2), ...d }); prog = 1; cambio(); app.querySelector('.obra').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
  sinvano: v => { T().vanos.splice(+v, 1); app.querySelector('.vanos').innerHTML = ''; cerrar(); cambio(); },
  solera: () => { const l = T().largo; S.t.columna.largo = l; S.t.columna.piezas = 1; A.tipo('columna'); scrollTo(0, 0); },
  merma: v => { T().merma = +v; hoja.querySelectorAll('[data-a=merma]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); cambio(false); },
  langi: v => { S.lang = v; poner(v); guardar(); pintar(); }, salta: entrar, intro: () => { hoja.className = ''; hoja.innerHTML = ''; vista = 'intro'; scrollTo(0, 0); pintar(); },
  sigue: () => { const h = app.querySelector('.hojas'), n = Math.round(h.scrollLeft / h.clientWidth); if (n > 1) entrar(); else h.scrollTo({ left: (n + 1) * h.clientWidth, behavior: quieto() ? 'auto' : 'smooth' }); },
  lang: v => { S.lang = v; poner(v); otraVez(); },
  agregar: () => { S.lista.push({ id: Date.now().toString(36) + S.lista.length, n: 1, t: structuredClone(T()) }); guardar(); nav(); aviso(t('agregado'), t('ver'), () => ir('lista')); },
  editar: v => { const x = S.lista.find(q => q.id === v); S.activo = x.t.tipo; S.t[S.activo] = structuredClone(x.t); editando = v; ir('calcular'); },
  noeditar: () => { editando = null; ir('lista'); },
  guardar: () => { const x = S.lista.find(q => q.id === editando); if (x) x.t = structuredClone(T()); editando = null; guardar(); ir('lista'); },
  mez: v => { S.mezcla = v; guardar(); quieroScroll(); }, sacos: v => { S.sacos = Math.min(10, Math.max(0.5, S.sacos + +v)); guardar(); quieroScroll(); },
  tengo: (v, b) => { if ((S.comprado[v] || 0) >= +b.dataset.n - 1e-6) delete S.comprado[v]; else S.comprado[v] = +b.dataset.n; navigator.vibrate?.(8); guardar(); quieroScroll(); },
  precio: v => hojaPrecio(v), verprecio: () => { S.verPrecio = !S.verPrecio; guardar(); quieroScroll(); },
  veces: (v, b) => { const i = S.lista.findIndex(q => q.id === v), x = S.lista[i]; x.n += +b.dataset.n; if (x.n < 1) { S.lista.splice(i, 1); aviso(t('quitado'), t('deshacer'), () => { x.n = 1; S.lista.splice(i, 0, x); guardar(); if (vista === 'lista') pintar(); else nav(); }); } guardar(); quieroScroll(); },
  borrar: () => { const a = S.lista, c = S.comprado; S.lista = []; S.comprado = {}; editando = null; guardar(); pintar(); aviso(t('borrado'), t('deshacer'), () => { S.lista = a; S.comprado = c; guardar(); pintar(); }); },
};
function fijar(o, k, x) { o[k] = x; const i = document.querySelector(`${o === T() ? '#app' : '#hoja'} input[data-k=${k}]`); if (i) i.value = ['largo', 'alto', 'ancho'].includes(k) ? x.toFixed(2) : num(x); if (o !== T()) { o.x = Math.min(o.x, Math.max(0, T().largo - o.ancho)); if (o.y > 0) o.y = Math.max(0.2, Math.min(1, +(2.1 - o.alto).toFixed(2))); } prog = 1; cambio(); }
document.addEventListener('toggle', e => { if (e.target.matches?.('.otras details')) abierto = e.target.open; }, true);
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b.dataset.v, b); });
document.addEventListener('focusin', e => { if (e.target.matches?.('input[inputmode]')) setTimeout(() => e.target.select?.(), 0); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches?.('input[inputmode]')) e.target.blur(); if (e.key === 'Escape' && hoja.className) cerrar(); });
document.addEventListener('input', e => {
  const i = e.target; if (i.dataset.p) { const r = leer(i.value, ''); if (r && r.v > 0) S.precio[i.dataset.p] = r.v; else delete S.precio[i.dataset.p]; guardar(); if (vista === 'lista') { const y = scrollY; pintarLista(); scrollTo(0, y); } return; }
  const k = i.dataset.k; if (!k) return; const r = leer(i.value, k); if (!r || !r.v) return; const o = i.dataset.n !== undefined ? T().vanos[i.dataset.n] : T(); o[k] = LIM[k] ? Math.min(LIM[k][1], Math.max(0.05, r.v)) : ['piezas', 'varillas'].includes(k) ? Math.min(999, Math.round(r.v)) : Math.min(500, r.v); if (S.activo === 'techo') T().cada = Math.max(20, T().cada); prog = 1; cambio();
});
document.addEventListener('change', e => {
  const i = e.target; if (i.dataset.c) { T()[i.dataset.c] = i.checked; cambio(false); return; }
  const k = i.dataset.k; if (!k) return; const r = leer(i.value, k), o = i.dataset.n !== undefined ? T().vanos[i.dataset.n] : T(), cero = ['cada', 'varillas', 'sinRepello'].includes(k) && S.activo !== 'techo';
  fijar(o, k, r && (r.v || cero) ? LIM[k] ? +acotar(k, r.v).toFixed(2) : cero && !r.v ? 0 : o[k] : o[k]); if (r?.cm) aviso(t('cm', o[k].toFixed(2)));
});
let anchoI = innerWidth;
new ResizeObserver(() => { if (vista === 'calcular' && cuadro?.isConnected) { medir(); trazar(); } else if (vista === 'inicio') acomodar(); else if (vista === 'intro' && innerWidth !== anchoI) pintar(); anchoI = innerWidth; }).observe(document.body);
cargar(IMG, () => { trazar(); const c = app.querySelector('.vista canvas'); if (c) lienzoChico(c, C.NUEVO.pared(), 1); });
history.replaceState({}, ''); pintar(); document.fonts?.ready.then(() => { olvidar(); trazar(); acomodar(); });
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor?.isNativePlatform?.()) navigator.serviceWorker.register('sw.js').catch(() => {});
export { S, textos };
