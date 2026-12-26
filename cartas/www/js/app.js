import * as M from './motor.js';
import { privado } from './privado.js';
import { gente, figura, lista, leer } from './gente.js';
import { textos } from './ui.js';
import { aTu, sinGuardas, VOSEO, deAfuera } from './trato.js';
import { annotate } from './lib/rough-notation.js';
import * as tel from './telefono.js';

const $ = document.getElementById('app'), URLBASE = 'https://yonghokvlee.github.io/cartas/www/';
const h = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// En los títulos, lo que va entre comillas no se parte en dos renglones.
const tit = s => h(s.replace(/“[^”]{1,14}”\S*/g, x => x.replace(/ /g, '\u00a0').replace('”', '”\u2060')));
let Pv; const TINTA = '#17150F', LENGUAS = [['es', 'Español'], ['en', 'English'], ['ko', '한국어']];
let S, X, C, L, hoy; // estado, interfaz, contenido, idioma, fecha
let V = { v: 'hoy' };

// ---- estado
const pais = (navigator.language || '').split('-')[1]?.toUpperCase();
// Fuera de Guatemala, la tabla sobre Guatemala va al final.
const orden = () => (pais && pais !== 'GT' && L === 'es' ? [...M.ORDEN.filter(x => x !== 'chapin'), 'chapin'] : M.ORDEN).filter(x => C.T[x]);
const guardar = () => { try { localStorage.cartas = JSON.stringify(S); } catch { } tel.guardar(S); };
function idiomaInicial() { let e; try { e = JSON.parse(localStorage.id || 'null'); } catch { } const n = (e || navigator.language || 'es').toLowerCase(); return n.startsWith('ko') ? 'ko' : n.startsWith('en') ? 'en' : 'es'; }
function tratoInicial() { return pais && !VOSEO.includes(pais) && idiomaInicial() === 'es' ? 'tu' : 'vos'; }
async function cargar() {
  L = S.idioma; const [t, m, n] = await Promise.all([import(`./tests-${L}.js`), import(`./mas-${L}.js`), import(`./hondo-${L}.js`)]);
  const comillas = s => s.replace(/"([^"\n]*)"/g, '“$1”'), local = L === 'es' && pais && pais !== 'GT' ? deAfuera : s => s, f = L === 'es' && S.trato === 'tu' ? s => comillas(sinGuardas(aTu(local(s)))) : s => comillas(sinGuardas(local(s)));
  C = M.leer(f(t.default), { tablas: f(m.tablas), azar: f(m.azar), dias: f(m.dias), pref: f(m.pref), hondo: f(n.hondo), presenta: f(n.presenta) }, L); X = textos(L, f); Pv = privado[L].map(x => x.map(f));
  document.documentElement.lang = L; document.title = X.app;
}
const T = (k, o = {}) => (X[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => o[x] ?? '');

// ---- piezas
const fotos = new Map();
const foto = (k, alto = 0) => { const c = k + '|' + alto; if (!fotos.has(c)) fotos.set(c, URL.createObjectURL(new Blob([figura(k, alto)], { type: 'image/svg+xml' }))); return fotos.get(c); };
// Un hueco del mismo tamaño mientras se lee el dibujo; se lee al acercarse a la pantalla.
const hueco = (k, alto) => { const [, [, , w, a]] = gente[k]; return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " + (alto ? `100 ${100 * alto}` : `${w + 16} ${a + 16}`) + "'/%3E"; };
const poner = (im, k, alto = 0) => { im.dataset.f = k + '|' + alto; if (lista(k)) { im.src = foto(k, alto); return; } im.src = hueco(k, alto); leer(k).then(() => { if (im.dataset.f === k + '|' + alto) im.src = foto(k, alto); }, () => { }); };
const cerca = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { cerca.unobserve(x.target); const [k, alto] = x.target.dataset.f.split('|'); poner(x.target, k, +alto); } }), { rootMargin: '500px' });
const dib = (k, alto = 0, cl = '') => { const [, [, , w, a]] = gente[k]; return `<img class="${cl}" ${lista(k) ? `src="${foto(k, alto)}"` : `src="${hueco(k, alto)}" data-f="${k}|${alto}"`} alt="" draggable="false" ${alto ? `width="100" height="${100 * alto}"` : `width="${w}" height="${a}"`}>`; };
// Cada test tiene su color plano, y lo lleva de la portada a la imagen que se manda.
const COLORES = ['#CDEB45', '#8FC1FF', '#FFC02E', '#FF8466'], color = id => COLORES[(id === 'chapin' ? 18 : M.ORDEN.indexOf(id)) % 4], pinta = id => `style="--c:${color(id)}"`;
const PORTADA = { tarde: 'tarde0', familia: 'familia3', toxico: 'toxico0', amor: 'amor0', vida: 'vida3', espantos: 'espantos4', boda: 'boda5', pisto: 'pisto4', buenagente: 'buenagente5', dicen: 'dicen3', ex: 'ex0', senora: 'senora0' };
const DELDIA = Object.keys(gente).filter(k => /^\D+[0-5]$/.test(k) && M.TESTS.includes(k.slice(0, -1)));
const mios = () => M.ORDEN.filter(x => S.tests[x] && C.T[x]?.tipo === 'test');
const elDe = s => DELDIA[M.semilla(s) % DELDIA.length];
const portada = id => PORTADA[id] || (gente[id] ? id : id + '1');
const I = { x: 'M5 6 Q12 12 19 19 M19 5 Q12 11 5 19', a: 'M15 4 Q10 8 7 12 Q11 16 15 20', p: 'M4 13 Q7 15 9 19 Q13 9 20 4', h: 'M4 12 Q8 8 12 4 Q16 8 20 12 M6.5 10.500 Q6 15 6.500 20 Q12 19.500 17.500 20 Q18 15 17.500 10.500' };
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 L5.300 15.800 A8.500 8.500 0 1 1 8.500 19 Z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/><path d="M9 8.500 Q9 15 15.500 15.500 L16 13.500 L13.800 12.800 L12.800 13.600 Q11.200 12.800 10.800 11.400 L11.600 10.400 L10.900 8.300 Z" fill="currentColor"/></svg>';
const bt = (a, txt, cl = '', d = '') => `<button class="bt ${cl}" data-a="${a}" ${d}>${txt}</button>`;
const bwa = (a, txt = X.mandar) => bt(a, WA + h(txt), 'wa');
const enl = (a, txt, d = '') => `<button class="en" data-a="${a}" ${d}>${h(txt)}</button>`;
const arriba = (medio = '') => `<div class="barra"><button class="ico" data-a="atras" aria-label="${h(X.atras)}">${ico('a')}</button>${medio}</div>`;
const prog = (n, de) => `<div class="prog" role="progressbar" aria-valuenow="${n}" aria-valuemax="${de}">${Array.from({ length: de }, (_, i) => `<i class="${i < n ? 'ya' : i === n ? 'va' : ''}"></i>`).join('')}</div>`;
const sinq = s => s.replace(/^[«"“]|[»"”.]$/g, '');
const calma = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function aviso(t) { const a = document.getElementById('aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('on'), 3200); }

// ---- navegación
function ir(v, reemplaza) { V = v; history[reemplaza ? 'replaceState' : 'pushState'](v, '', location.pathname); pintar(); scrollTo(0, 0); }
addEventListener('popstate', e => { V = e.state || { v: 'hoy' }; if (V.v === 'revela') V = { v: 'res', id: V.id }; pintar(); });
function volver() { if (history.state?.v && history.length > 1 && V.v !== 'hoy' && !V.raiz) history.back(); else ir({ v: 'hoy' }, true); }

// ---- pantallas
const P = {
  // Solo la primera vez: qué es, cómo se juega y para qué se manda.
  intro() {
    const n = V.n, d = [() => `<p class="globo">${h(X.i1g)}</p>${dib('juego')}`, () => `<div class="muestra">${C.T.tarde.q[0].o.slice(0, 2).map(x => `<span>${h(x)}</span>`).join('')}</div><div class="fig">${dib('tarde0')}</div>`, () => `<div class="par2">${dib('familia3')}${dib('tarde2')}</div>`][n]();
    return `<header class="barra">${LENGUAS.map(([v, t]) => `<button class="lg" data-a="lengua" data-i="${v}" lang="${v}" ${v === L ? 'aria-current="true"' : ''}>${t}</button>`).join('')}<button class="en" data-a="entrar">${h(X.salta)}</button></header>
    <div class="esc i${n} entra">${d}</div><h1>${h(X[`i${n + 1}`])}</h1><p class="ex">${h(X[`i${n + 1}s`])}</p><div class="ptos" aria-hidden="true">${[0, 1, 2].map(i => `<i class="${i === n ? 'va' : ''}"></i>`).join('')}</div>${n < 2 ? bt('sigIntro', h(X.sigi)) : bt('entrar', h(X.empezar))}`;
  },
  privado() { return `${arriba(`<span class="t">${h(X.priv)}</span>`)}<div class="cue leer">${Pv.map(([a, b]) => `<h2>${h(a)}</h2><p>${h(b)}</p>`).join('')}</div>`; },
  hoy() {
    const i = M.preguntaDe(hoy), d = C.dias[i], ya = S.dias[hoy], k = M.racha(S, hoy), ab = orden().slice(0, M.abiertos(S.usos.length));
    const vuelve = M.regresan(S, hoy), pend = ab.filter(x => !S.tests[x] || (C.T[x].diario && S.tests[x].f !== hoy)), hechos = M.ORDEN.filter(x => S.tests[x] && !pend.includes(x) && !vuelve.includes(x)), [uno, ...resto] = pend;
    const op = M.mezclar([0, 1], M.rng('o' + hoy)), t = uno && C.T[uno];
    return `<header class="barra"><h1 class="t"><a href="./" style="color:inherit">${h(X.app)}</a></h1>${k ? `<span class="racha">${h(k === 1 ? X.racha1 : T('racha', { n: k }))}</span>` : ''}<button class="len" data-a="ajustes" aria-label="${h(X.idioma)}, ${h(X.ajustes)}">${h(X.lengua)}</button></header>
    ${t ? grande(t) : ''}<section class="dia">${ya ? `<div class="sal"><div><p class="yo">${h(d.o[ya.r])}</p><p class="que">${h(d.r[ya.r])}</p></div>${dib(elDe(i + '|' + ya.r), 1.1, S.recien ? 'salta' : '')}</div><div class="pied"><small>${h(S.nota || X.manana)}</small><button class="en" data-a="wdia">${WA}${h(X.mandarc)}</button></div>`
      : `<div class="preg"><h2>${h(d.q)}</h2>${dib(elDe('q' + i), 1.1)}</div><div class="dos">${op.map(o => `<button class="op" data-a="dia" data-i="${o}">${h(d.o[o])}</button>`).join('')}</div>`}</section>
    ${franjaPref()}<div class="rejas">${fichas(resto)}</div><div class="lista">${hechos.length && S.juego[hoy] == null ? filaJuego() : ''}${vuelve.map(filaVuelve).join('')}${filaConoce()}${S.juego[hoy] != null ? filaJuego() : ''}</div>
    ${ab.length < M.ORDEN.length ? `<p class="cand">${h(X.manabre)}</p>` : ''}
    ${hechos.length ? `<h2 class="sec">${h(X.hechos)}</h2><div class="lista">${hechos.map(fila).join('')}</div>` : ''}${lenguas()}${pie('hoy')}`;
  },
  // Antes de empezar: qué va a ver uno de sí mismo, cuántas preguntas son y cuántos resultados hay.
  previa() {
    const t = C.T[V.id]; return `<div class="cab">${arriba()}<p class="mide">${h(t.mide)}</p>${dib(portada(t.id), 0, 'heroe')}<h1>${tit(t.t)}</h1></div><div class="cue"><p class="intro">${h(t.intro)}</p><p class="datos"><b>${h(T(t.q.length > 1 ? 'nq' : 'nq1', { n: t.q.length }))}</b><b>${h(T(t.q.length > 1 ? 'minu' : 'segu', { n: Math.max(1, Math.round(t.q.length / 5)) }))}</b><b>${h(T('nr', { n: t.r.length }))}</b></p><p class="pq">${h(X.risa)}</p></div>${fijo(bt('comenzar', h(X.empezar)))}`;
  },
  test() {
    const t = C.T[V.id], n = V.resp.length, q = t.q[n], or = M.mezclar([0, 1, 2, 3], M.rng(t.id + n)), quien = M.mezclar([...t.r.keys()], M.rng('p' + t.id));
    return `${arriba(prog(n, t.q.length) + `<button class="ico" data-a="salir" aria-label="×">${ico('x')}</button>`)}
    <div class="q entra"><h2>${h(q.q)}</h2><div class="asoma">${dib(t.id + quien[n % quien.length], .72)}</div><div class="ops">${or.map(o => `<button class="op" data-a="resp" data-i="${o}">${h(q.o[o])}</button>`).join('')}</div></div>`;
  },
  // Entre la última pregunta y el resultado: pasan los seis personajes, cada vez más despacio, y se detiene en el tuyo.
  revela() { return `<div class="revela" data-a="yaver"><div class="gira">${dib(V.id + '0')}</div><p class="t" id="esp">${h(X.espera1)}</p></div>`; },
  juego() {
    const J = M.juego(V.f, V.ronda), n = V.r.length;
    if (n >= 5) { const k = V.r.filter((x, i) => x === J[i].r).length; return `<div class="cab">${arriba()}${dib('juego', 0, 'heroe')}<h1>${h(T('acerto', { k }))}</h1><p class="dice">${h(X['j' + ac(k)])}</p></div><div class="cue">${J.map((j, i) => `<div class="fila2"><div class="mini">${dib(j.id + j.r, 1)}</div><p><b>${h(C.T[j.id].r[j.r].n)}</b><br>${h(C.T[j.id].r[j.r].h[j.h])}</p></div>`).join('')}</div>${fijo(bwa('wjuego'), siguiente() ? `<div class="abajo">${otroTest()}${casa()}</div>` : `<div class="abajo">${enl('ronda', X.ronda)}${casa()}</div>`)}`; }
    const j = J[n], t = C.T[j.id]; return `${arriba(prog(n, 5))}<div class="q entra"><p class="pide">${h(X.juego)}</p><h2>${h(t.r[j.r].h[j.h])}</h2><div class="cua">${j.orden.map(o => `<button class="quien" data-a="jug" data-i="${o}"><span class="mini">${dib(j.id + o, 1)}</span><b>${h(t.r[o].n)}</b></button>`).join('')}</div></div>`;
  },
  // Dos mitades y un dedo. La que no escogés se vuelve la respuesta.
  prefiere() {
    const l = M.tanda(V.f, V.ronda), n = V.r.length;
    if (n >= l.length && !V.ve) { const u = C.pref[l.at(-1)]; return `<div class="cab lleno">${arriba()}${dib('duelo', 0, 'heroe')}<h1>${h(X.preffin)}</h1><p class="dice">${h(X.preffin2)}</p></div>${fijo(bwa('wpref'), `<div class="abajo">${enl('masPref', X.ronda)}${casa()}</div>`)}`; }
    const i = V.ve ? n - 1 : n, d = C.pref[l[i]], s = V.ve ? V.r[i] : -1, quien = dib(elDe('p' + l[i] + s), .7);
    const mitad = o => V.ve && o !== s ? `<button class="mitad dicho" data-a="sigPref"><b>${h(d.r[s])}</b><span class="en">${h(X.sigue)}</span></button>` : `<button class="mitad m${o}" data-a="${V.ve ? 'sigPref' : 'pref'}" data-i="${o}"><b>${h(d.o[o])}</b></button>`;
    return `${arriba(prog(i, l.length))}<div class="pre"><h1>${h(X.pref)}</h1>${mitad(0)}<div class="raya">${quien}<i>${h(X.o)}</i></div>${mitad(1)}</div>`;
  },
  tabla() {
    const t = C.T[V.id]; return `${arriba(`<h1 class="t">${h(t.t)}</h1>`)}<div class="tab">${t.c.map((c, i) => `<button class="cas" data-a="casilla" data-i="${i}" aria-pressed="${V.m.includes(i)}"><i>${ico('p')}</i><span>${h(c)}</span></button>`).join('')}</div>
    <div class="fijo">${bt('vertabla', `${h(X.ver)} <span id="cu">(${V.m.length})</span>`)}</div>`;
  },
  azar() {
    const t = C.T[V.id]; return `<div class="cab">${arriba()}${dib(portada(t.id), 0, 'heroe')}<h1>${h(t.t)}</h1><p class="dice">${h(t.sub)}</p></div>
    <form class="cue"><div><label for="n1">${h(X.nombre)}</label><input id="n1" maxlength="18" autocomplete="off" value="${h(S.nombre)}"></div>${t.duo ? `<div><label for="n2">${h(X.nombre2)}</label><input id="n2" maxlength="18" autocomplete="off"></div>` : ''}<button class="bt">${h(X.abrir)}</button></form>`;
  },
  res() {
    const t = C.T[V.id], z = S.tests[V.id]; if (!z) return P.hoy();
    if (t.tipo === 'tabla') { const n = M.nivel(z.m.length), r = t.n[n]; return resBase(t.id + n, r.n, r.x, `<ul class="pru">${z.m.slice(0, 12).map(i => `<li>${ico('p')}<span>${h(t.c[i])}</span></li>`).join('')}</ul>`, 'wres', `${t.t} ${T('marcadas', { n: z.m.length })}`, false); }
    if (t.tipo === 'azar') { const s = M.sorteo(t, z.n, z.f); return resBase(portada(t.id), z.n.join(' + '), '', `<div class="sor">${s.map(x => x.p != null ? `<div><b>${x.p}%</b><span>${h(x.x)}</span><i style="width:${x.p}%"></i></div>` : `<div><small>${h(x.n)}</small><span>${h(x.x)}</span></div>`).join('')}</div><p class="pq">${h(X.azar)}</p>`, 'wres', t.t); }
    if (t.hondo) return resHondo(t, z);
    const r = t.r[z.r], par = (k, tit, x) => `<div class="par1"><div class="mini">${dib(t.id + k, 1)}</div><div><h3>${h(tit)}</h3><p><b>${h(t.r[k].n)}.</b> ${h(x)}</p></div></div>`;
    return resBase(t.id + z.r, r.n, r.dice, `${z.antes != null && z.otra ? `<p class="nota">${h(z.antes === z.r ? X.igual1 : T('antes1', { c: t.r[z.antes].n }))}</p>` : ''}<h2>${h(X.prueba)}</h2><ul class="pru">${r.h.map(x => `<li>${ico('p')}<span>${h(x)}</span></li>`).join('')}</ul>
    ${par(r.amor, X.bien, r.amorx)}${par(r.caos, X.mal, r.caosx)}<h2>${h(X.gente)}</h2><p class="pq" style="margin-top:-10px">${h(X.gentesub)}</p><div class="todos">${t.r.map((x, i) => i === z.r ? '' : `<button data-a="cual" data-i="${i}"><span class="mini">${dib(t.id + i, 1)}</span><b>${h(x.n)}</b></button>`).join('')}</div>`, 'wres', t.t);
  },
  yo() {
    const l = mios(), ab = orden().slice(0, M.abiertos(S.usos.length)); return `<header class="barra"><h1 class="t">${h(X.yo)}</h1></header><p class="cand" style="padding-top:0">${h(l.length ? T('yosub', { n: l.length }) : X.yonada)}</p>
    <div class="todos muro">${[...l, ...M.ORDEN.filter(x => C.T[x]?.tipo === 'test' && !S.tests[x])].map(x => S.tests[x] ? `<button data-a="abrirRes" data-i="${x}"><span class="mini">${dib(x + S.tests[x].r, 1)}</span><b>${h(C.T[x].r[S.tests[x].r].n)}</b></button>` : `<button class="falta" data-a="hacer" data-i="${x}" ${ab.includes(x) ? '' : 'disabled'}><span class="mini">${dib(portada(x), 1)}</span><b>${tit(C.T[x].t)}</b></button>`).join('')}</div>${l.length ? `<div class="cue">${bwa('wyo')}</div>` : ''}${pie('yo')}`;
  },
  reto() { // llega un enlace: alguien te manda su resultado
    const l = V.l, r = C.T[l.id].r[l.r]; return `<div class="cab lleno"><div class="barra"><span class="t">${h(X.app)}</span></div><p class="de">${h(T('es', { n: l.n || X.alguien }))}</p>${dib(l.id + l.r, 0, 'heroe')}<h1><span class="marca">${h(r.n)}</span></h1><p class="dice">“${h(sinq(r.dice))}”</p><div class="cue">${bt('aceptar', h(C.T[l.id].t))}<p>${h(X.yvos)}</p></div></div>`;
  },
  pareja() {
    const l = V.l, t = C.T[l.id], a = t.r[l.r], b = t.r[l.r2], p = M.pareja(t, l.r, l.r2), na = l.n || X.alguien, nb = V.mio ? X.vos : l.n2 || X.alguien, tit = { amor: X.p_amor, caos: X.p_caos, igual: X.p_i, otro: X.p_o }[p.k];
    return `<div class="cab">${arriba()}<div class="dosg"><div>${dib(l.id + l.r, .95)}<b>${h(na)}</b><span>${h(a.n)}</span></div><div class="vuelta">${dib(l.id + l.r2, .95)}<b>${h(nb)}</b><span>${h(b.n)}</span></div></div><h1><span class="marca">${h(tit)}</span></h1><p class="dice">${h(p.x || X['p_' + p.k])}</p></div>
    ${V.mio ? `<div class="cue">${enl('miraMio', X.ver)}</div>` + fijo(firma() + bwa('wpar', T('mandarle', { n: na }))) : `<div class="cue">${bt('hacer', h(X.hacer), '', `data-i="${l.id}"`)}</div>`}`;
  },
  conoce() { // el dueño contesta cinco preguntas
    const n = V.r.length; if (n >= 5) return `<div class="cab">${arriba()}${dib('conoce', 0, 'heroe')}<h1>${h(X.listo)}</h1><p class="dice">${h(X.listosub)}</p></div><div class="cue">${firma()}${bwa('wquiz')}</div>`;
    const d = C.dias[V.l[n]]; return `${arriba(prog(n, 5))}<div class="q entra"><h2>${h(d.q)}</h2><div class="asoma">${dib(elDe('q' + V.l[n]), .72)}</div><div class="ops">${[0, 1].map(o => `<button class="op" data-a="conR" data-i="${o}">${h(d.o[o])}</button>`).join('')}</div></div>`;
  },
  adivina() {
    const l = V.l, n = V.r.length, q = l.n || X.alguien;
    if (V.r0) return `<div class="cab lleno"><div class="barra"><span class="t">${h(X.app)}</span></div>${dib('conoce', 0, 'heroe')}<h1>${h(T('adivina', { n: q }))}</h1><p class="dice">${h(X.adivinasub)}</p><div class="cue">${bt('adEmpieza', h(X.empezar))}</div></div>`;
    if (n >= 5) { const k = V.r.filter((x, i) => x === l.l[i][1]).length; return `<div class="cab">${arriba()}${dib(['dicen1', 'pisto5', 'dicen0', 'dicen4'][ac(k)], 0, 'heroe')}<h1>${h(T('acerto', { k }))}</h1><p class="dice">${h(X['ac' + ac(k)])}</p></div><div class="cue">${bwa('wacerto')}${bt('conoce', h(X.ahora), 'cl')}${l.l.map(([i, a], j) => `<div class="fila2"><span class="sino">${ico(V.r[j] === a ? 'p' : 'x')}</span><p><b>${h(C.dias[i].q)}</b><br>${h(T('real', { x: C.dias[i].o[a] }))}</p></div>`).join('')}</div>`; }
    const d = C.dias[l.l[n][0]]; return `${arriba(prog(n, 5))}<div class="q entra"><h2>${h(d.q)}</h2><div class="asoma">${dib(elDe('q' + l.l[n][0]), .72)}</div><p class="pide">${h(T('diria', { n: q }))}</p><div class="ops" style="margin-top:0">${[0, 1].map(o => `<button class="op" data-a="adR" data-i="${o}">${h(d.o[o])}</button>`).join('')}</div></div>`;
  },
};
const ac = k => k < 2 ? 0 : k < 3 ? 1 : k < 5 ? 2 : 3;
const pie = k => `<nav class="pie">${[['hoy', X.tests], ['yo', X.yo]].map(([v, t]) => `<button data-a="tab" data-i="${v}" ${v === k ? 'aria-current="page"' : ''}>${h(t)}</button>`).join('')}</nav>`;
const lenguas = () => `<div class="lenguas">${LENGUAS.map(([v, t]) => `<button data-a="lengua" data-i="${v}" lang="${v}" ${v === L ? 'aria-current="true"' : ''}>${t}</button>`).join('')}</div>`;
const renglon = (a, i, k, t, s = '') => `<button data-a="${a}" data-i="${i}"><span class="mini">${dib(k, 1)}</span><span class="t">${h(t)}${s ? `<small>${h(s)}</small>` : ''}</span></button>`;
// Portada: uno de los seis personajes a tamaño grande, diciendo lo que siempre dice. Van pasando mientras uno mira.
const elenco = t => t.tipo === 'test' ? [[portada(t.id), t.sub], ...t.r.map((r, i) => [t.id + i, r.dice]).filter(([k]) => k !== portada(t.id))] : t.tipo === 'tabla' ? [[portada(t.id), t.sub], ...t.n.map((n, i) => [t.id + i, n.n]).filter(([k]) => k !== portada(t.id))] : [[portada(t.id), t.sub]];
const grande = t => `<section class="gran" ${pinta(t.id)}><h2>${tit(t.t)}</h2><p class="lema">${h(t.mide ? T('lmide', { x: t.mide, n: t.q.length }) : X['l_' + t.tipo])}</p><div class="escena" data-a="hacer" data-i="${t.id}"><p class="globo">${h(sinq(elenco(t)[0][1]))}</p>${dib(elenco(t)[0][0])}</div>${bt('hacer', h(X.ir), '', `data-i="${t.id}"`)}</section>`;
// Dos fichas que se tocan nunca llevan el mismo color.
const fichas = l => { const c = []; return l.map((id, i) => { const no = [c[i - 1], c[i - 2]], v = [color(id), ...COLORES].find(x => !no.includes(x)); c.push(v); return `<button class="ficha" data-a="hacer" data-i="${id}" style="--c:${v}"><span class="t">${tit(C.T[id].t)}</span>${dib(portada(id), 1)}</button>`; }).join(''); };
function desfile() {
  const e = $.querySelector('.escena'); if (!e || calma()) return; const l = elenco(C.T[e.dataset.i]), im = e.querySelector('img'), g = e.querySelector('.globo'); let i = 0; if (l.length < 2) return; leer(l[1][0]).catch(() => { });
  const sig = () => { if (!e.isConnected) return; if (!document.hidden && !document.querySelector('.velo')) { const [k, x] = l[i = (i + 1) % l.length], [, [, , w, a]] = gente[k]; poner(im, k); leer(l[(i + 1) % l.length][0]).catch(() => { }); im.width = w; im.height = a; g.textContent = sinq(x); for (const n of [im, g]) { n.classList.remove('salta'); n.offsetWidth; n.classList.add('salta'); } } desfila = setTimeout(sig, 2600); }; desfila = setTimeout(sig, 2600);
}
function fila(id) {
  const t = C.T[id], z = S.tests[id]; if (!z || (t.diario && z.f !== hoy)) return renglon('hacer', id, portada(id), t.t);
  return t.tipo === 'test' ? renglon('abrirRes', id, id + z.r, t.r[z.r].n, t.t) : t.tipo === 'tabla' ? renglon('abrirRes', id, id + M.nivel(z.m.length), t.n[M.nivel(z.m.length)].n, t.t) : renglon('abrirRes', id, portada(id), t.t, z.n.join(' + '));
}
const filaJuego = () => { const k = S.juego[hoy]; return renglon('juego', '', 'juego', X.juego, k == null ? X.juegosub : T('juegoya', { k })); };
const franjaPref = () => `<button class="doble" data-a="prefiere"><span class="t">${h(X.pref)}<small>${h(X.prefsub)}</small></span>${dib('duelo', .8)}</button>`;
const filaVuelve = id => renglon('hacer', id, id + S.tests[id].r, T('sigues', { c: C.T[id].r[S.tests[id].r].n }), C.T[id].t);
const filaConoce = () => renglon('conoce', '', 'conoce', X.conoce, X.conocesub);
const firma = () => S.nombre ? '' : `<input id="fi" maxlength="18" autocomplete="given-name" aria-label="${h(X.firma)}" placeholder="${h(X.firma)}">`;
const siguiente = () => orden().slice(0, M.abiertos(S.usos.length)).find(x => !S.tests[x] && x !== V.id);
const otroTest = () => { const n = siguiente(); return n ? `<button class="prox" data-a="hacer" data-i="${n}"><span class="mini">${dib(portada(n), 1)}</span><span><small>${h(X.siguiente)}</small>${h(C.T[n].t)}</span></button>` : enl('seguir', X.seguir); };
const fijo = (a, b = '') => `<div class="fijo">${a}${b}</div>`;
const casa = () => `<button class="ini" data-a="seguir">${ico('h')}<span>${h(X.inicio)}</span></button>`;
// Resultado largo: qué sos, en qué respuestas se notó, cómo te ven, qué te sale bien y con quién.
function resHondo(t, z) {
  const r = t.r[z.r], sec = (tt, x) => `<section><h2>${h(tt)}</h2>${x}</section>`, li = (l, k) => `<ul class="pru ${k}">${l.map(x => `<li>${ico(k === 'no' ? 'x' : 'p')}<span>${h(x)}</span></li>`).join('')}</ul>`;
  const par = (k, tt, x) => `<button class="par1" data-a="cual" data-i="${k}"><span class="mini">${dib(t.id + k, 1)}</span><span><small>${h(tt)}</small><b>${h(t.r[k].n)}</b>${h(x)}</span></button>`;
  const ej = t.ejes && z.resp ? `<div class="ejes">${M.ejes(t, z.resp).map((x, i) => { const p = Math.round(50 + x / 8 * 45), a = Math.max(p, 100 - p); return `<div><p><span class="${x > 0 ? 'mas' : ''}">${h(t.ejes[i][0])}</span><span class="${x < 0 ? 'mas' : ''}">${h(t.ejes[i][1])}</span></p><i><b style="${x > 0 ? 'left' : 'right'}:0;width:${a}%"></b></i></div>`; }).join('')}</div>` : '';
  const se = z.resp ? M.senales(t, z.resp, z.r) : [];
  return resBase(t.id + z.r, r.n, r.dice, `${z.antes != null && z.otra ? `<p class="nota">${h(z.antes === z.r ? X.igual1 : T('antes1', { c: t.r[z.antes].n }))}</p>` : ''}${r.dato ? `<p class="dato"><small>${h(r.dato[0])}</small><b>${h(r.dato[1])}</b></p>` : ''}<p class="largo">${h(r.d)}</p>${ej}
  ${se.length ? sec(X.senal, se.map(x => `<div class="sen"><p>${h(t.q[x.i].o[x.o])}</p><p>${h(x.nota)}</p></div>`).join('')) : ''}
  ${sec(X.caras, `<div class="caras"><p><small>${h(X.fuera)}</small>${h(r.fuera)}</p><p><small>${h(X.dentro)}</small>${h(r.dentro)}</p></div>`)}
  ${r.bien ? sec(X.fuerte, li(r.bien, 'si')) : ''}${r.mal ? sec(X.flojo, li(r.mal, 'no')) : ''}${sec(X.manual, `<p class="largo">${h(r.manual)}</p>`)}
  ${sec(X.pares, par(r.amor, X.bien, r.amorx) + par(r.caos, X.mal, r.caosx))}`, 'wres', t.t);
}
const resBase = (k, nombre, dice, cue, wa, arr, cita = true) => `<div class="cab">${arriba()}<p class="de">${h(arr)}</p>${dib(k, 0, 'heroe' + (V.nuevo ? ' salta' : ''))}<h1><span class="marca">${h(nombre)}</span></h1>${dice ? `<p class="dice">${cita ? `“${h(sinq(dice))}”` : h(dice)}</p>` : ''}</div><div class="cue">${cue}<div class="ens">${enl('imagen', X.imagen)}${enl('otravez', X.denuevo)}</div>${bt('seguir', ico('h') + h(X.inicio), 'cl')}</div>${fijo(bwa(wa), `<div class="abajo">${otroTest()}${casa()}</div>`)}`;

let trazo, giro, desfila;
const observar = e => e.querySelectorAll('img[data-f]').forEach(x => cerca.observe(x));
function pintar() {
  trazo?.remove(); trazo = null; clearTimeout(giro); clearTimeout(desfila); $.className = 'v-' + V.v; $.style.setProperty('--c', color(V.id || V.l?.id || 'tarde')); $.innerHTML = (P[V.v] || P.hoy)(); observar($); if (V.v === 'test' && C.T[V.id].r) C.T[V.id].r.forEach((_, i) => leer(V.id + i).catch(() => { })); desfile();
  const m = $.querySelector('.marca'), con = V.nuevo || V.v === 'reto' || V.v === 'pareja'; delete V.nuevo;
  if (m) document.fonts.ready.then(() => { if (!m.isConnected) return; const corto = m.getClientRects().length === 1 && m.offsetWidth < 215; trazo = annotate(m, { type: corto ? 'circle' : 'underline', color: TINTA, strokeWidth: 3, padding: corto ? [8, 26] : 2, iterations: corto ? 2 : 1, multiline: true, animate: con && !calma(), animationDuration: 700 }); setTimeout(() => m.isConnected && trazo.show(), con && !calma() ? 350 : 0); });
  if (V.v === 'revela') girar();
}
function girar() {
  const im = $.querySelector('.gira img'), esp = document.getElementById('esp'), fin = S.tests[V.id].r, de = C.T[V.id].r.length, pasos = [...Array(13).keys()].map(i => (fin + 13 - i + de * 9) % de).map((x, i) => [x, 70 + i * i * 1.9]); let i = 0;
  const paso = () => { if (V.v !== 'revela') return; if (i >= pasos.length) { giro = setTimeout(A.yaver, 120); return; } const [x, ms] = pasos[i++], [, [, , w, a]] = gente[V.id + x]; poner(im, V.id + x); im.width = w; im.height = a; if (i === 5) esp.textContent = X.espera2; if (i === 11) esp.textContent = X.espera3; giro = setTimeout(paso, ms); }; paso();
}
function hoja(html) { const v = document.createElement('div'); v.className = 'velo'; v.innerHTML = `<div class="hoja" role="dialog" aria-modal="true">${html}</div>`; v.addEventListener('click', e => { if (e.target === v) v.remove(); }); document.querySelector('.velo')?.remove(); $.append(v); observar(v); v.querySelector('button')?.focus({ preventScroll: true }); return v; }

// ---- acciones
const enlace = a => URLBASE + '?v=' + M.codificar(a);
const tomarNombre = () => { const i = document.getElementById('fi'); if (i && M.limpio(i.value)) { S.nombre = M.limpio(i.value); guardar(); } return S.nombre; };
const wa = t => tel.whatsapp(t);
const lineas = l => l.map(x => '• ' + x).join('\n');
function empezar(id, extra = {}) {
  const t = C.T[id], sigue = ['res', 'juego', 'pareja', 'reto'].includes(V.v); if (V.v === 'res' || V.v === 'juego') M.pausaVale(S, V.v === 'juego' ? 'juego' : 'resultado', Date.now());
  const resp = S.medio?.id === id ? S.medio.resp : [];
  ir(t.tipo === 'test' ? { v: t.intro && !resp.length ? 'previa' : 'test', id, resp, ...extra } : t.tipo === 'tabla' ? { v: 'tabla', id, m: [] } : { v: 'azar', id }, sigue);
}
function terminar(id, z, reto) {
  const v = S.tests[id]; S.tests[id] = { ...z, f: hoy, ...(v ? { otra: 1, antes: v.r } : {}) }; delete S.medio; guardar();
  if (reto) ir({ v: 'pareja', l: { ...reto, r2: z.r }, mio: true }, true); else ir(z.r != null && !calma() ? { v: 'revela', id } : { v: 'res', id, nuevo: true }, true);
}
const quizde = r => M.juego(V.f, V.ronda).map((j, i) => r[i] === j.r);
const A = {
  atras() { if ((V.v === 'test' && V.resp.length) || (['conoce', 'adivina'].includes(V.v) && V.r.length && V.r.length < 5) || (V.v === 'prefiere' && V.r.length && (V.ve || V.r.length < M.TANDA))) { delete V.ve; (V.resp || V.r).pop(); pintar(); } else volver(); },
  salir: volver, yaver() { if (V.v === 'revela') ir({ v: 'res', id: V.id, nuevo: true }, true); },
  tab(i) { ir({ v: i }, true); },
  dia(i) {
    const r = M.contestar(S, hoy, +i); S.nota = r.gano ? X.gano : r.antes != null ? (r.antes === +i ? X.antes : X.antesno) : X.manana; S.recien = 1; guardar(); pintar(); delete S.recien; tel.recordar(S, C.dias, X);
    if (tel.nativo && !S.aviso && S.usos.length === 2) A.ajustes();
  },
  hacer(i) { empezar(i); }, comenzar() { ir({ ...V, v: 'test' }, true); }, abrirRes(i) { ir({ v: 'res', id: i }); }, otravez() { empezar(V.id); },
  resp(i, b) { if (V.oc) return; const en = V; V.oc = 1; b.classList.add('si'); setTimeout(() => { delete en.oc; if (V !== en) return; V.resp.push(+i); if (V.resp.length < C.T[V.id].q.length) { S.medio = { id: V.id, resp: V.resp }; guardar(); history.replaceState(V, ''); pintar(); scrollTo(0, 0); } else terminar(V.id, { r: M.resultado(C.T[V.id], V.resp), resp: V.resp }, V.reto); }, 190); },
  juego() { ir({ v: 'juego', f: hoy, ronda: 0, r: S.juego[hoy] != null && S.jr ? S.jr : [] }); },
  ronda() { ir({ v: 'juego', f: hoy, ronda: V.ronda + 1, r: [] }, true); },
  jug(i, b) { if (V.oc) return; const en = V; V.oc = 1; const j = M.juego(V.f, V.ronda)[V.r.length], bien = +i === j.r; document.querySelectorAll('.quien').forEach(x => x.classList.add(+x.dataset.i === j.r ? 'bien' : 'no')); if (!bien) b.classList.add('err');
    setTimeout(() => { delete en.oc; if (V !== en) return; V.r.push(+i); if (V.r.length === 5 && !V.ronda && S.juego[V.f] == null) { S.juego[V.f] = quizde(V.r).filter(Boolean).length; S.jr = V.r; guardar(); } history.replaceState(V, ''); pintar(); scrollTo(0, 0); }, bien ? 700 : 1300); },
  sigIntro() { ir({ v: 'intro', n: V.n + 1 }); },
  entrar() { S.visto = 1; guardar(); ir({ v: 'hoy' }, true); },
  priv() { ir({ v: 'privado' }); },
  prefiere() { ir({ v: 'prefiere', f: hoy, ronda: S.pref?.f === hoy ? S.pref.n : 0, r: [] }); },
  pref(i) { V.r.push(+i); V.ve = 1; history.replaceState(V, ''); pintar(); },
  sigPref() { delete V.ve; if (V.r.length >= M.TANDA) { S.pref = { f: hoy, n: V.ronda + 1 }; guardar(); } history.replaceState(V, ''); pintar(); },
  masPref() { M.pausaVale(S, 'juego', Date.now()); ir({ v: 'prefiere', f: hoy, ronda: V.ronda + 1, r: [] }, true); },
  wpref() { const l = M.tanda(V.f, V.ronda), i = l.length - 1, d = C.pref[l[i]]; wa(T('wpref', { a: d.o[0], b: d.o[1], x: d.o[V.r[i]] }) + '\n' + URLBASE); },
  wjuego() { const r = quizde(V.r); wa(T('wjuego', { k: r.filter(Boolean).length, m: r.map(x => x ? '🟢' : '⚪').join('') }) + '\n' + URLBASE); },
  casilla(i, b) { i = +i; V.m = V.m.includes(i) ? V.m.filter(x => x !== i) : [...V.m, i]; b.setAttribute('aria-pressed', V.m.includes(i)); document.getElementById('cu').textContent = `(${V.m.length})`; history.replaceState(V, ''); },
  vertabla() { terminar(V.id, { m: V.m }); },
  aceptar() { const z = S.tests[V.l.id]; if (z) ir({ v: 'pareja', l: { ...V.l, r2: z.r }, mio: true }, true); else empezar(V.l.id, { reto: V.l }); },
  miraMio() { ir({ v: 'res', id: V.l.id }); },
  seguir() { M.pausaVale(S, 'resultado', Date.now()); ir({ v: 'hoy' }, true); },
  cual(i) { const t = C.T[V.id], r = t.r[+i]; hoja(`${dib(t.id + i, 0, 'heroe')}<h2 style="text-align:center">${h(r.n)}</h2><ul class="pru">${r.h.map(x => `<li>${ico('p')}<span>${h(x)}</span></li>`).join('')}</ul>${bt('weres', WA + h(X.eres), 'wa', `data-i="${i}"`)}${bt('cerrar', h(X.atras), 'cl')}`); },
  weres(i) { const t = C.T[V.id], r = t.r[+i]; wa(T('weres', { c: r.n, x: lineas(r.h.slice(0, 2)) }) + '\n' + enlace(['t', M.ORDEN.indexOf(t.id)])); },
  conoce() { const l = [...new Set([...Object.keys(S.dias).sort().reverse().map(f => S.dias[f].q), ...M.mezclar([...Array(M.DIAS).keys()], M.rng('c' + hoy))])].slice(0, 5); ir({ v: 'conoce', l, r: [] }); },
  conR(i, b) { paso(+i, b); }, adR(i, b) { paso(+i, b); }, adEmpieza() { delete V.r0; pintar(); },
  wquiz() { tomarNombre(); wa(X.wquiz + '\n' + enlace(['q', S.nombre, V.l.map((q, i) => q + '-' + V.r[i]).join('.')])); },
  wacerto() { const k = V.r.filter((x, i) => x === V.l.l[i][1]).length; wa(T('wacerto', { k, n: V.l.n || X.alguien }) + '\n' + enlace(['q', V.l.n, V.l.l.map(x => x.join('-')).join('.')])); },
  wdia() { const d = C.dias[M.preguntaDe(hoy)]; wa(T('wdia', { q: d.q, x: sinq(d.o[S.dias[hoy].r]) }) + '\n' + URLBASE); },
  wpar() { tomarNombre(); const l = V.l, t = C.T[l.id], p = M.pareja(t, l.r, l.r2); wa(T('wpar', { a: l.n || X.alguien, b: S.nombre || X.alguien, c: t.r[l.r].n, d: t.r[l.r2].n, x: p.x || X['p_' + p.k] }) + '\n' + enlace(['p', M.TODOS.indexOf(l.id), l.r, l.n, l.r2, S.nombre])); },
  wyo() { const l = mios(); wa(T('wyo', { n: l.length }) + '\n' + lineas(l.map(x => C.T[x].r[S.tests[x].r].n)) + '\n' + URLBASE); },
  wres() { wa(textoRes()); },
  async imagen() { try { await tel.compartirImagen(await lamina(), textoRes()); } catch { } },
  cerrar() { document.querySelector('.velo')?.remove(); },
  async lengua(i) { S.idioma = i; guardar(); await cargar(); const y = scrollY; pintar(); scrollTo(0, y ? document.body.scrollHeight : 0); tel.recordar(S, C.dias, X); },
  ajustes() {
    const o = (l, s) => l.map(([v, t]) => `<option value="${v}" ${v === s ? 'selected' : ''}>${h(t)}</option>`).join('');
    const v = hoja(`<h2>${h(X.idioma)}</h2><div class="tresl">${LENGUAS.map(([v, t]) => `<button data-a="lenguaS" data-i="${v}" lang="${v}" aria-pressed="${v === L}">${t}</button>`).join('')}</div>${L === 'es' ? `<div><label for="tr">${h(X.trato)}</label><select id="tr">${o([['vos', 'Vos'], ['tu', 'Tú']], S.trato)}</select></div>` : ''}
    ${tel.nativo ? `<div><label for="av">${h(X.avisar)}</label><select id="av">${o([['', X.noavisar], ...[7, 12, 19, 21].map(n => [String(n), T('hora', { h: `${n}:00` })])], S.aviso || '')}</select></div>` : ''}
    <p class="pq">${h(X.risa)} ${h(X.privado)}</p><p class="pq">${h(X.creditos)}</p>${bt('cerrar', h(X.atras))}<div class="ens">${enl('priv', X.priv)}${enl('borrar', X.borrar)}</div>`);
    v.addEventListener('change', async e => { const x = e.target.value; if (e.target.id === 'av') { S.aviso = x; if (x && !await tel.permiso()) S.aviso = ''; guardar(); tel.recordar(S, C.dias, X); if (!S.aviso) e.target.value = ''; return; } if (e.target.id === 'tr') S.trato = x; guardar(); await cargar(); pintar(); tel.recordar(S, C.dias, X); A.ajustes(); });
  },
  async lenguaS(i) { S.idioma = i; guardar(); await cargar(); pintar(); tel.recordar(S, C.dias, X); A.ajustes(); },
  borrar(_, b) { if (!b.dataset.s) { b.dataset.s = 1; b.textContent = X.borrarsi; return; } const { idioma, trato } = S; S = { ...M.nuevo(hoy), idioma, trato }; M.entrar(S, hoy); guardar(); tel.recordar(S, C.dias, X); ir({ v: 'hoy' }, true); },
};
function paso(i, b) { if (V.oc) return; const en = V; V.oc = 1; b.classList.add('si'); setTimeout(() => { delete en.oc; if (V !== en) return; V.r.push(i); history.replaceState(V, ''); pintar(); scrollTo(0, 0); }, 190); }
function textoRes() {
  const t = C.T[V.id], z = S.tests[V.id], u = enlace(['t', M.ORDEN.indexOf(t.id)]);
  if (t.tipo === 'tabla') return T('wtab', { k: z.m.length, t: t.t, c: t.n[M.nivel(z.m.length)].n }) + '\n' + u;
  if (t.tipo === 'azar') return `${t.t} (${z.n.join(' + ')})\n` + M.sorteo(t, z.n, z.f).map(x => x.p != null ? `${x.p}% ${x.x}` : `${x.n}: ${x.x}`).join('\n') + '\n' + u;
  return T('wres', { c: t.r[z.r].n, x: lineas(t.r[z.r].h.slice(0, 2)) }) + '\n' + enlace(['c', M.TODOS.indexOf(t.id), z.r, S.nombre]);
}
// Imagen para compartir: el personaje grande, su nombre encerrado a mano y lo que siempre dice.
async function lamina() {
  const t = C.T[V.id], z = S.tests[V.id], W = 1080, H = 1350, k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d'); await document.fonts.ready;
  const ko = L === 'ko', ff = ko ? 'Han, sans-serif' : 'Sansita, Han, sans-serif', fb = 'Albert, "Noto Sans KR", sans-serif', r = M.rng(t.id + W);
  g.fillStyle = color(t.id); g.fillRect(0, 0, W, H); g.fillStyle = g.strokeStyle = TINTA; g.textAlign = 'center'; g.lineCap = 'round';
  const texto = (s, y, tam, ancho, peso, fam, max = 3) => { let l; for (; ; tam -= 4) { g.font = `${peso} ${tam}px ${fam}`; l = []; let a = ''; for (const p of s.split(' ')) { if (a && g.measureText(a + ' ' + p).width > ancho) { l.push(a); a = p; } else a = a ? a + ' ' + p : p; } l.push(a); if ((l.length <= max && l.every(x => g.measureText(x).width <= ancho)) || tam < 30) break; } const w = Math.max(...l.map(x => g.measureText(x).width)); l.forEach((x, i) => g.fillText(x, W / 2, y + (i + .8) * tam * 1.08)); return { y: y + l.length * tam * 1.08, w, tam, n: l.length }; };
  const n = t.tipo === 'tabla' ? M.nivel(z.m.length) : 0, quien = t.tipo === 'test' ? t.id + z.r : t.tipo === 'tabla' ? t.id + n : portada(t.id);
  await leer(quien); const im = new Image(); im.src = foto(quien); await im.decode(); const [, [, , iw, ih]] = gente[quien], az = t.tipo === 'azar', alto = az ? 330 : 560, e = Math.min(alto / ih, 820 / iw);
  let y = texto(t.t, 56, 44, 940, 600, fb, 2).y + 20; g.drawImage(im, W / 2 - iw * e / 2, y + alto - ih * e, iw * e, ih * e); y += alto;
  g.lineWidth = 7; g.beginPath(); g.moveTo(90, y); g.quadraticCurveTo(W / 2, y + 8, W - 90, y - 3); g.stroke(); y += 50;
  if (az) { y = texto(z.n.join(' + '), y, 84, 940, ko ? 400 : 700, ff, 1).y + 26; for (const x of M.sorteo(t, z.n, z.f)) { if (x.p == null) y = texto(x.n, y, 32, 940, 600, fb, 1).y; y = texto(x.p != null ? `${x.p}%  ${x.x}` : x.x, y, 48, 960, 800, fb, 2).y + 24; } }
  else { const a = texto(t.tipo === 'test' ? t.r[z.r].n : t.n[n].n, y + 24, 104, 800, ko ? 400 : 700, ff, 2), cy = (y + 24 + a.y) / 2 + 4, rx = Math.min(505, a.w * .6 + 34), ry = (a.y - y - 24) * .72 + 8;
    g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath();
    if (a.n > 1) { g.moveTo(W / 2 - a.w / 2, a.y + 14); g.quadraticCurveTo(W / 2, a.y + 4, W / 2 + a.w / 2, a.y + 10); g.quadraticCurveTo(W / 2 + 40, a.y + 20, W / 2 - a.w / 3, a.y + 30); }
    else for (let i = 0; i <= 150; i++) { const q = -2.2 + i * .0925, d = 1 + Math.sin(q * 1.5) * .012 + i * .0004, X0 = W / 2 + Math.cos(q) * rx * d, Y0 = cy + Math.sin(q) * ry * d; i ? g.lineTo(X0, Y0) : g.moveTo(X0, Y0); }
    g.stroke();
    const d = texto(t.tipo === 'test' ? `“${sinq(t.r[z.r].dice)}”` : t.n[n].x, a.y + 60, 46, 900, 600, fb, 3); if (t.tipo === 'test' && d.y < 1170) texto(t.r[z.r].h[0], d.y + 14, 40, 880, 400, fb, 2); }
  texto(X.app, 1262, 46, 900, ko ? 400 : 700, ff, 1); return k.toDataURL('image/png');
}
$.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b.dataset.i, b); });
$.addEventListener('submit', e => { e.preventDefault(); const a = M.limpio(document.getElementById('n1').value), b = document.getElementById('n2'); if (!a || (b && !M.limpio(b.value))) { (a ? b : document.getElementById('n1')).focus(); return; } if (!S.nombre) S.nombre = a; terminar(V.id, { n: b ? [a, M.limpio(b.value)] : [a] }); });

// ---- arranque
function nuevoDia() { const f = M.fecha(); if (f === hoy) return false; hoy = f; delete S.nota; delete S.jr; M.entrar(S, hoy); if (M.cubrir(S, hoy)) setTimeout(() => aviso(X.tapado), 600); guardar(); return true; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && S && nuevoDia() && V.v === 'hoy') pintar(); });
function abrirEnlace(s) {
  const l = M.decodificar(s); if (!l) { ir({ v: 'hoy' }, true); aviso(X.errorenlace); return; }
  if (l.k === 'c') ir({ v: 'reto', l }, true); else if (l.k === 'p') ir({ v: 'pareja', l, raiz: 1 }, true); else if (l.k === 'q') ir({ v: 'adivina', l, r: [], r0: 1 }, true); else { ir({ v: 'hoy' }, true); empezar(l.id); }
}
(async () => {
  let g = null; try { g = JSON.parse(localStorage.cartas || 'null'); } catch { } g ||= await tel.leer();
  hoy = M.fecha(); S = g?.v === 2 ? g : { ...M.nuevo(hoy), idioma: idiomaInicial(), trato: tratoInicial() }; hoy = ''; await cargar(); nuevoDia();
  const s = new URLSearchParams(location.search).get('v'); s ? abrirEnlace(s) : ir(g ? { v: 'hoy' } : { v: 'intro', n: 0 }, true);
  tel.atras(() => document.querySelector('.velo') ? A.cerrar() : V.v === 'hoy' || (V.v === 'intro' && !V.n) ? location.assign('./') : V.v === 'yo' ? A.tab('hoy') : A.atras());
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !tel.nativo) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
