import * as M from './motor.js';
import { cartas, ids, color, dibujo } from './cartas.js';
import { textos, EJE } from './ui.js';
import { aTu, sinGuardas, VOSEO } from './trato.js';
import * as tel from './telefono.js';

const $ = document.getElementById('app'), URLBASE = 'https://yonghokvlee.github.io/cartas/www/';
const h = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
let S, X, C, L, hoy; // estado, interfaz, contenido, idioma, fecha
let V = { v: 'hoy' };

// ---- estado
const pais = (navigator.language || '').split('-')[1]?.toUpperCase();
// Fuera de Guatemala, la tabla sobre Guatemala va al final.
const orden = () => pais && pais !== 'GT' && L === 'es' ? [...M.ORDEN.filter(x => x !== 'chapin'), 'chapin'] : M.ORDEN;
const guardar = () => { try { localStorage.cartas = JSON.stringify(S); } catch { } tel.guardar(S); };
function idiomaInicial() { const n = (navigator.language || 'es').toLowerCase(); return n.startsWith('ko') ? 'ko' : n.startsWith('en') ? 'en' : 'es'; }
function tratoInicial() { const r = (navigator.language || '').split('-')[1]?.toUpperCase(); return r && !VOSEO.includes(r) && idiomaInicial() === 'es' ? 'tu' : 'vos'; }
async function cargar() {
  L = S.idioma; const [t, m] = await Promise.all([import(`./tests-${L}.js`), import(`./mas-${L}.js`)]);
  const f = L === 'es' && S.trato === 'tu' ? s => sinGuardas(aTu(s)) : sinGuardas;
  C = M.leer(f(t.default), { tablas: f(m.tablas), azar: f(m.azar), dias: f(m.dias) }, L); X = textos(L, f);
  document.documentElement.lang = L; document.title = X.app;
}
const T = (k, o = {}) => (X[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => o[x] ?? '');
const nom = c => cartas[c][{ es: 0, en: 1, ko: 2 }[L]];
const frase = (s, c) => s.replace(/\{n\}/g, nom(c));
const claro = f => ['y', 'c', 'o', 'l', 'w'].includes(f);
const fondo = c => { const f = cartas[c][3]; return `background:${color[f]};color:${claro(f) ? color.k : '#fff'}`; };
const PORTADA = { grupo: 'bocina', enojo: 'olla', amor: 'anillo', quincena: 'globo', viaje: 'mapa', equipo: 'rayo', amistad: 'fogata', decidir: 'moneda', fiesta: 'trompo', secreto: 'loro', familia: 'gallina', domingo: 'barrilete', chapin: 'camioneta', tia: 'cobija', telefono: 'fantasma', sueno: 'almohada', despiste: 'mochila', codo: 'alcancia', mama: 'escoba', intenso: 'volcan', vida: 'luciernaga', cabeza: 'buho', poder: 'cohete', manual: 'llave', novela: 'pinata', isla: 'hamaca', adulto: 'cafe', chisme: 'semaforo', lagrima: 'hielo', comida: 'tamal', oficina: 'silbato', mayor: 'puente', trafico: 'reloj', pila: 'vela', duelo: 'balanza', apodo: 'machete', excusa: 'tijera', negocio: 'cofre', villano: 'gato', banda: 'marimba' };
const NIVEL = ['pelota', 'cafe', 'machete', 'volcan'];

// ---- piezas
const I = { x: 'M5 5 L19 19 M19 5 L5 19', a: 'M15 4 L7 12 L15 20', g: 'M4 7 H20 M4 12 H20 M4 17 H20', c: 'M6 11 H18 V20 H6 Z M8.500 11 V8 A3.500 3.500 0 0 1 15.500 8 V11', i: 'M12 15 V4 M8 8 L12 4 L16 8 M5 12 V20 H19 V12' };
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 L5.300 15.800 A8.500 8.500 0 1 1 8.500 19 Z" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round"/><path d="M9 8.500 Q9 15 15.500 15.500 L16 13.500 L13.800 12.800 L12.800 13.600 Q11.200 12.800 10.800 11.400 L11.600 10.400 L10.900 8.300 Z" fill="currentColor"/></svg>';
const carta = (c, cl = '', pista = '') => `<div class="carta ${cl}"><div class="d" style="background:${color[cartas[c][3]]}">${dibujo(c)}</div><div class="t">${h(nom(c))}</div>${pista ? `<small>${h(pista)}</small>` : ''}</div>`;
const bt = (a, txt, cl = '', d = '') => `<button class="bt ${cl}" data-a="${a}" ${d}>${txt}</button>`;
const bwa = (a, txt = X.mandar) => bt(a, WA + h(txt), 'wa');
const arriba = (st = '', medio = '') => `<div class="barra" style="${st}"><button class="ico" data-a="atras" aria-label="${h(X.atras)}">${ico('a')}</button>${medio}</div>`;
const fechaBonita = f => new Date(f + 'T12:00').toLocaleDateString({ es: 'es-GT', en: 'en', ko: 'ko' }[L], { day: 'numeric', month: 'long' });
function aviso(t) { const a = document.getElementById('aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('on'), 3200); }

// ---- navegación
function ir(v, reemplaza) { V = v; history[reemplaza ? 'replaceState' : 'pushState'](v, '', location.pathname); pintar(); scrollTo(0, 0); }
addEventListener('popstate', e => { V = e.state || { v: 'hoy' }; if (V.v === 'test' && S.tests[V.id]?.f === hoy && V.fin) V = { v: 'hoy' }; pintar(); });
function volver() { if (history.state?.v && history.length > 1 && V.v !== 'hoy' && !V.raiz) history.back(); else ir({ v: 'hoy' }, true); }

// ---- pantallas
const P = {
  hoy() {
    const i = M.cartaDe(hoy), d = C.dias[i], ya = S.dias[hoy], k = M.racha(S, hoy), ab = orden().slice(0, M.abiertos(S.usos.length));
    const vuelve = M.regresan(S, hoy), pend = ab.filter(x => !S.tests[x] || (C.T[x].diario && S.tests[x].f !== hoy)), hechos = M.ORDEN.filter(x => S.tests[x] && !pend.includes(x) && !vuelve.includes(x)), faltan = Math.min(M.ABRE.pordia, M.ORDEN.length - ab.length);
    const op = M.mezclar([0, 1], M.rng('o' + hoy));
    return `<div style="${fondo(d.carta)}"><div class="barra"><div class="t">${h(X.app)}</div>${k ? `<span class="racha" aria-label="${h(k === 1 ? X.racha1 : T('racha', { n: k }))}">${dibujo('barrilete')}${k}</span>` : ''}<button class="ico" data-a="ajustes" aria-label="${h(X.ajustes)}">${ico('g')}</button></div>
    <div class="dia">${ya ? `<div class="sal">${carta(d.carta, S.recien ? 'cae' : '')}<div><p class="yo">${h(d.o[ya.r])}</p><p>${h(d.r[ya.r])}</p></div></div>${S.nota ? `<p class="nota">${h(S.nota)}</p>` : ''}<div style="margin-top:14px">${bwa('wdia')}</div>`
      : `<h1>${h(d.q)}</h1><div class="dos">${op.map(o => `<button class="op" data-a="dia" data-i="${o}">${h(d.o[o])}</button>`).join('')}</div>`}</div></div>
    <div style="height:16px"></div><div class="lista">${/* primero algo nuevo, después el reto: quien tiene poco tiempo también avanza */ pend.slice(0, 1).map(fila).join('')}${hechos.length && S.juego[hoy] == null ? filaJuego() : ''}${pend.slice(1).map(fila).join('')}${vuelve.map(filaVuelve).join('')}${filaConoce()}${S.juego[hoy] != null ? filaJuego() : ''}</div>
    ${faltan ? `<p class="cand">${ico('c')}${h(T('manabre', { n: faltan }))}</p>` : ''}
    ${hechos.length ? `<h2 class="sec">${h(X.hechos)}</h2><div class="lista" style="padding-bottom:20px">${hechos.map(fila).join('')}</div>` : ''}${pie('hoy')}`;
  },
  test() {
    const t = C.T[V.id], n = V.resp.length, q = t.q[n], or = M.mezclar([0, 1, 2, 3], M.rng(t.id + n));
    return `${arriba('', `<div class="prog" role="progressbar" aria-valuenow="${n}" aria-valuemax="7"><i style="width:${100 * (n + .5) / 7}%"></i></div><button class="ico" data-a="salir" aria-label="×">${ico('x')}</button>`)}
    <div class="q"><h2>${h(q.q)}</h2><div class="ops">${or.map(o => `<button class="op" data-a="resp" data-i="${o}">${h(q.o[o])}</button>`).join('')}</div></div>`;
  },
  juego() {
    const J = M.juego(V.f, V.ronda), n = V.r.length;
    if (n >= 5) { const k = V.r.filter((x, i) => x === J[i].o).length; return resBaseJ(k, V.r.map((x, i) => x === J[i].o ? '●' : '○').join(' ')); }
    const j = J[n], t = C.T[j.id]; return `${arriba('', `<div class="prog"><i style="width:${100 * (n + .5) / 5}%"></i></div>`)}<div class="q"><p style="font-weight:600;font-size:18px">${h(t.q[j.q].q)}</p><h2 style="margin-top:6px">${h(t.q[j.q].o[j.o])}</h2><p class="pide">${h(X.quien)}</p><div class="cua">${j.orden.map(o => `<button class="fic" data-a="jug" data-i="${o}">${carta(M.DE[j.id][o], '', t.ejes.map((e, k) => X[EJE[e][k ? o & 1 : o >> 1]]).join(' + '))}</button>`).join('')}</div></div>`;
  },
  tabla() {
    const t = C.T[V.id]; return `${arriba('', `<div class="t">${h(t.t)}</div>`)}<div style="padding:0 16px;flex:1;display:flex"><div class="tab">${t.c.map((x, i) => `<button class="cas" data-a="casilla" data-i="${i}" aria-pressed="${V.m.includes(i)}">${h(x)}</button>`).join('')}</div></div>
    <div class="fijo">${bt('vertabla', `${h(X.ver)} <span id="cu">(${V.m.length})</span>`)}</div>`;
  },
  azar() {
    const t = C.T[V.id]; return `${arriba()}<form class="q" data-f="azar"><div style="width:110px;margin:0 auto 10px">${dibujo(PORTADA[t.id])}</div><h2 style="text-align:center">${h(t.t)}</h2><p style="text-align:center;margin-bottom:22px">${h(t.sub)}</p>
    <label for="n1">${h(X.nombre)}</label><input id="n1" maxlength="18" autocomplete="given-name" value="${h(S.nombre)}" required>${t.duo ? `<label for="n2" style="margin-top:14px">${h(X.nombre2)}</label><input id="n2" maxlength="18" autocomplete="off" required>` : ''}<div style="margin-top:18px">${`<button class="bt">${h(X.abrir)}</button>`}</div></form>`;
  },
  res() {
    const t = C.T[V.id], z = S.tests[V.id]; if (!z) return P.hoy();
    if (t.tipo === 'tabla') { const n = t.n[M.nivel(z.m.length)], c = NIVEL[M.nivel(z.m.length)]; return resBase(PORTADA[t.id], `<div class="t" style="font-size:88px;line-height:.9">${z.m.length}<span style="font-size:34px"> / 12</span></div><h1>${h(n.n)}</h1><p style="margin-top:10px;font-size:18px">${h(n.x)}</p>`, ''); }
    if (t.tipo === 'azar') { const r = M.sorteo(t, z.n, z.f); return resBase(PORTADA[t.id], `<h1>${h(z.n.join(' + '))}</h1><p style="margin:4px 0 12px">${h(t.t)}</p>${r.map(x => x.p != null ? `<div class="fila"><span>${h(x.x)}</span><div class="bar"><i style="width:${x.p}%"></i></div><b>${x.p}%</b></div>` : `<div class="fila"><b>${h(x.n)}</b><span>${h(x.x)}</span></div>`).join('')}`, `<p class="pq">${h(X.azar)}</p>`); }
    const r = t.r[z.r], c = M.DE[t.id][z.r], vec = M.vecina(z.p), pr = M.pruebas(z.resp);
    return resBase(c, `${carta(c, V.nuevo ? 'cae' : '')}<h1>${h(frase(r.frase, c))}</h1>${z.antes != null ? `<p style="margin-top:8px;font-weight:600">${h(z.antes === z.r ? T('igual1', { c: nom(c) }) : T('antes1', { c: nom(M.DE[t.id][z.antes]) }))}</p>` : ''}`, `<p style="font-size:18px">${h(r.texto)}</p>
      ${pr.length ? `<div><h3>${h(X.porque)}</h3>${pr.map(i => `<p class="cita">${h(t.q[i].o[z.resp[i]])}</p>`).join('')}</div>` : ''}
      <div><h3>${h(X.bien)}</h3><p>${h(r.bien)}</p></div><div><h3>${h(X.ojo)}</h3><p>${h(r.ojo)}</p></div>
      ${vec != null ? `<div class="casi"><div class="d" style="${fondo(M.DE[t.id][vec])}">${dibujo(M.DE[t.id][vec])}</div><p>${h(X.casi)} <b>${h(nom(M.DE[t.id][vec]))}</b></p></div>` : ''}`);
  },
  reto() { // abrieron un enlace: "Ana es La Olla. ¿Y vos?"
    const l = V.l, c = M.DE[l.id][l.r], t = C.T[l.id], q = l.n || X.alguien;
    return `<div style="${fondo(c)};flex:1;display:flex;flex-direction:column"><div class="barra"><div class="t">${h(X.app)}</div></div><div class="res"><div class="cab"><p style="font-weight:800;font-size:20px;margin-bottom:10px">${h(T('es', { n: q }))}</p>${carta(c, 'cae')}<h1>${h(t.t)}</h1><p style="margin-top:10px">${h(X.yvos)}</p></div></div><div style="padding:0 16px 24px">${bt('aceptar', h(X.empezar))}</div></div>`;
  },
  pareja() {
    const l = V.l, t = C.T[l.id], a = M.DE[l.id][l.r], b = M.DE[l.id][l.r2], na = l.n || X.alguien, nb = V.mio ? X.vos : l.n2 || X.alguien;
    return `<div class="res"><div style="${fondo(b)}">${arriba()}<div class="cab"><div class="par"><div><b>${h(na)}</b>${carta(a)}</div><div><b>${h(nb)}</b>${carta(b, 'cae')}</div></div><h1 style="font-size:27px">${h(t.p[M.pareja(l.r, l.r2)])}</h1></div></div>
    <div class="cue">${V.mio ? firma() + bwa('wpar', T('mandarle', { n: l.n || X.alguien })) + bt('miraMio', h(X.ver), 'cl') : ''}${!V.mio ? bt('hacer', h(X.hacer), '', `data-i="${l.id}"`) : ''}</div></div>`;
  },
  conoce() { // el dueño contesta cinco preguntas
    const n = V.r.length; if (n >= 5) return `${arriba()}<div class="q" style="text-align:center"><div style="width:150px;margin:0 auto">${dibujo('espejo')}</div><h1 style="font-size:36px;margin:12px 0">${h(X.listo)}</h1><p>${h(X.listosub)}</p><div class="cue" style="text-align:left;padding:24px 0 0">${firma()}${bwa('wquiz')}</div></div>`;
    const d = C.dias[V.l[n]]; return `${arriba('', `<div class="prog"><i style="width:${100 * (n + .5) / 5}%"></i></div>`)}<div class="q"><h2>${h(d.q)}</h2><div class="ops">${[0, 1].map(o => `<button class="op" data-a="conR" data-i="${o}">${h(d.o[o])}</button>`).join('')}</div></div>`;
  },
  adivina() {
    const l = V.l, n = V.r.length, q = l.n || X.alguien;
    if (V.r0) return `<div style="${fondo('espejo')};flex:1;display:flex;flex-direction:column"><div class="barra"><div class="t">${h(X.app)}</div></div><div class="q" style="text-align:center;justify-content:center"><div style="width:170px;margin:0 auto">${dibujo('espejo')}</div><h1 style="font-size:40px;margin:16px 0 8px">${h(T('adivina', { n: q }))}</h1><p style="margin-bottom:24px">${h(X.adivinasub)}</p>${bt('adEmpieza', h(X.empezar))}</div></div>`;
    if (n >= 5) { const k = V.r.filter((x, i) => x === l.l[i][1]).length; return `<div class="res"><div style="${fondo('espejo')}">${arriba()}<div class="cab"><div class="t" style="font-size:64px">${h(T('acerto', { k }))}</div><h1 style="font-size:28px">${h(X['ac' + (k < 2 ? 0 : k < 3 ? 1 : k < 5 ? 2 : 3)])}</h1></div></div><div class="cue">${bwa('wacerto')}${bt('conoce', h(X.ahora), 'cl')}${l.l.map(([i, a], j) => `<div><h3>${V.r[j] === a ? '✓' : '✗'} ${h(C.dias[i].q)}</h3><p>${h(T('real', { x: C.dias[i].o[a] }))}</p></div>`).join('')}</div></div>`; }
    const d = C.dias[l.l[n][0]]; return `${arriba('', `<div class="prog"><i style="width:${100 * (n + .5) / 5}%"></i></div>`)}<div class="q"><h2>${h(d.q)}</h2><p style="font-weight:600">${h(T('diria', { n: q }))}</p><div class="ops">${[0, 1].map(o => `<button class="op" data-a="adR" data-i="${o}">${h(d.o[o])}</button>`).join('')}</div></div>`;
  },
  mazo() {
    const n = Object.keys(S.dias).length, e = M.ejes(S, C.dias), hay = n >= 5 && Object.values(e).every(x => x != null), h7 = M.num(hoy);
    let sem = ''; if (hay && n >= 10) { const a = M.ejes(S, C.dias, h7 - 6), b = M.ejes(S, C.dias, 0, h7 - 7); let m = 0, q; for (const k of M.EJES) if (a[k] != null && b[k] != null && Math.abs(a[k] - b[k]) > Math.abs(m)) { m = a[k] - b[k]; q = k; } if (Math.abs(m) > .25) sem = T('semana', { x: X[EJE[q][m > 0 ? 0 : 1]] }); }
    return `<div class="barra"><div class="t">${h(X.mazo)}</div><b>${Object.keys(S.mazo).length} / 48</b></div>
    <div style="padding:6px 16px 20px"><h2 style="font-size:28px">${h(X.retrato)}</h2>${hay ? `<p style="margin-top:6px">${h([...M.EJES].map(k => X['r' + k + M.lado(e[k])]).join(' '))} ${h(sem)}</p>${[...M.EJES].map(k => `<div class="eje"><div><span>${h(X[EJE[k][1]])}</span><span>${h(X[EJE[k][0]])}</span></div><div class="via"><i style="left:${50 + 45 * e[k]}%"></i></div></div>`).join('')}<div style="margin-top:18px">${bwa('wretrato')}</div>` : `<p style="margin-top:6px">${h(T('retfalta', { n: Math.max(1, 5 - n) }))}</p>`}</div>
    <div class="maz">${ids.map((c, i) => S.mazo[c] ? `<button class="fic" data-a="ver" data-i="${c}">${carta(c)}</button>` : `<button class="fic" data-a="ver" data-i="${c}" aria-label="${i + 1}"><div class="carta sin"><div class="d">?</div><div class="t">&nbsp;</div></div></button>`).join('')}</div>${pie('mazo')}`;
  },
};
const resBaseJ = (k, m) => `<div class="res"><div style="${fondo('dado')}">${arriba()}<div class="cab"><div style="width:130px;margin:0 auto">${dibujo('dado')}</div><div class="t" style="font-size:60px;margin-top:8px">${h(T('acerto', { k }))}</div><p style="font-size:30px;letter-spacing:4px">${m}</p></div></div><div class="cue">${bwa('wquien')}${siguiente() ? btSeguir() : bt('ronda', h(X.ronda), 'cl')}</div></div>`;
const pie = k => `<nav class="pie">${[['hoy', X.tests], ['mazo', X.mazo]].map(([v, t]) => `<button data-a="tab" data-i="${v}" ${v === k ? 'aria-current="page"' : ''}>${h(t)}</button>`).join('')}</nav>`;
function fila(id) {
  const t = C.T[id], z = S.tests[id]; let c = PORTADA[id], s = '';
  if (z) { if (t.tipo === 'test') { c = M.DE[id][z.r]; s = nom(c); } else if (t.tipo === 'tabla') s = `${z.m.length} / 12. ${t.n[M.nivel(z.m.length)].n}`; else s = z.n.join(' + '); }
  return `<button data-a="${z && !(t.diario && z.f !== hoy) ? 'abrirRes' : 'hacer'}" data-i="${id}"><div class="d" style="${fondo(c)}">${dibujo(c)}</div><div class="t">${h(t.t)}${s ? `<small>${h(s)}</small>` : ''}</div></button>`;
}
const filaJuego = () => { const k = S.juego[hoy]; return `<button data-a="juego"><div class="d" style="${fondo('dado')}">${dibujo('dado')}</div><div class="t">${h(X.quien)}<small>${h(k == null ? X.quiensub : T('quienya', { k }))}</small></div></button>`; };
const filaVuelve = id => { const c = M.DE[id][S.tests[id].r]; return `<button data-a="hacer" data-i="${id}"><div class="d" style="${fondo(c)}">${dibujo(c)}</div><div class="t">${h(T('sigues', { c: nom(c) }))}<small>${h(C.T[id].t)}</small></div></button>`; };
const filaConoce = () => `<button data-a="conoce"><div class="d" style="${fondo('espejo')}">${dibujo('espejo')}</div><div class="t">${h(X.conoce)}</div></button>`;
const firma = () => S.nombre ? '' : `<input id="fi" maxlength="18" autocomplete="given-name" aria-label="${h(X.firma)}" placeholder="${h(X.firma)}">`;
const siguiente = () => orden().slice(0, M.abiertos(S.usos.length)).find(x => !S.tests[x] && x !== V.id);
const btSeguir = () => { const n = siguiente(); return n ? bt('hacer', `${h(T('otro', { t: C.T[n].t }))}`, 'cl', `data-i="${n}"`) : bt('seguir', h(X.seguir), 'cl'); };
const resBase = (c, cab, cue) => `<div class="res"><div style="${fondo(c)}">${arriba()}<div class="cab">${cab}</div></div><div class="cue">${bwa('wres')}${btSeguir()}${cue}<div><button class="en" data-a="imagen">${h(X.imagen)}</button> <button class="en" data-a="otravez">${h(X.denuevo)}</button></div></div></div>`;
function pintar() { $.innerHTML = (P[V.v] || P.hoy)(); }
function hoja(html) { const v = document.createElement('div'); v.className = 'velo'; v.innerHTML = `<div class="hoja" role="dialog" aria-modal="true">${html}</div>`; v.addEventListener('click', e => { if (e.target === v) v.remove(); }); document.querySelector('.velo')?.remove(); $.append(v); v.querySelector('button')?.focus({ preventScroll: true }); return v; }

// ---- acciones
const enlace = a => URLBASE + '?v=' + M.codificar(a);
const tomarNombre = () => { const i = document.getElementById('fi'); if (i && M.limpio(i.value)) { S.nombre = M.limpio(i.value); guardar(); } return S.nombre; };
const wa = t => tel.whatsapp(t);
function empezar(id, extra = {}) {
  const t = C.T[id], sigue = ['res', 'juego', 'pareja', 'reto'].includes(V.v); if (V.v === 'res' || V.v === 'juego') M.pausaVale(S, V.v === 'juego' ? 'juego' : 'resultado', Date.now());
  const resp = S.medio?.id === id ? S.medio.resp : [];
  ir(t.tipo === 'test' ? { v: 'test', id, resp, ...extra } : t.tipo === 'tabla' ? { v: 'tabla', id, m: [] } : { v: 'azar', id }, sigue);
}
function terminar(id, z, reto) {
  const v = S.tests[id]; S.tests[id] = { ...z, f: hoy, ...(v ? { otra: 1, antes: v.r } : {}) }; S.n = (S.n || 0) + 1;
  delete S.medio; if (z.r != null) { const c = M.DE[id][z.r]; M.darCarta(S, c, hoy); }
  if (reto) M.darCarta(S, M.DE[id][reto.r], hoy);
  guardar(); reto ? ir({ v: 'pareja', l: { ...reto, r2: z.r }, mio: true }, true) : ir({ v: 'res', id, nuevo: true }, true);
}
const A = {
  atras() { if ((V.v === 'test' && V.resp.length) || (['conoce', 'adivina'].includes(V.v) && V.r.length && V.r.length < 5)) { (V.resp || V.r).pop(); pintar(); } else volver(); },
  salir: volver,
  tab(i) { ir({ v: i }, true); },
  dia(i) {
    const r = M.contestar(S, hoy, +i), d = C.dias[M.cartaDe(hoy)]; M.darCarta(S, d.carta, hoy);
    S.nota = r.gano ? X.gano : r.antes != null ? (r.antes === +i ? X.antes : X.antesno) : X.manana; S.recien = 1; guardar(); pintar(); delete S.recien; tel.recordar(S, C.dias, X);
    if (tel.nativo && !S.aviso && S.usos.length === 2) A.ajustes();
  },
  hacer(i) { empezar(i); }, abrirRes(i) { ir({ v: 'res', id: i }); }, otravez() { empezar(V.id); },
  resp(i, b) { b.classList.add('si'); if (V.oc) return; V.oc = 1; setTimeout(() => { delete V.oc; V.resp.push(+i); if (!M.seguro(V.resp)) { S.medio = { id: V.id, resp: V.resp }; guardar(); history.replaceState(V, ''); pintar(); scrollTo(0, 0); } else { const p = M.puntos(V.resp); terminar(V.id, { p, r: M.tipo(p), resp: V.resp }, V.reto); } }, 160); },
  juego() { ir({ v: 'juego', f: hoy, ronda: 0, r: S.juego[hoy] != null && S.jr ? S.jr : [] }); },
  ronda() { ir({ v: 'juego', f: hoy, ronda: V.ronda + 1, r: [] }, true); },
  jug(i, b) { if (V.oc) return; V.oc = 1; const J = M.juego(V.f, V.ronda), j = J[V.r.length], bien = +i === j.o; document.querySelectorAll('.cua .fic').forEach(x => { x.classList.add(+x.dataset.i === j.o ? 'bien' : 'mal'); }); if (!bien) b.classList.add('err');
    setTimeout(() => { delete V.oc; V.r.push(+i); if (V.r.length === 5 && !V.ronda && S.juego[V.f] == null) { S.juego[V.f] = V.r.filter((x, k) => x === J[k].o).length; S.jr = V.r; guardar(); } history.replaceState(V, ''); pintar(); scrollTo(0, 0); }, bien ? 650 : 1200); },
  wquien() { const J = M.juego(V.f, V.ronda), k = V.r.filter((x, i) => x === J[i].o).length; wa(T('wquien', { k, m: V.r.map((x, i) => x === J[i].o ? '🟢' : '⚪').join('') }) + '\n' + URLBASE); },
  casilla(i, b) { i = +i; V.m = V.m.includes(i) ? V.m.filter(x => x !== i) : [...V.m, i]; b.setAttribute('aria-pressed', V.m.includes(i)); document.getElementById('cu').textContent = `(${V.m.length})`; history.replaceState(V, ''); },
  vertabla() { terminar(V.id, { m: V.m }); },
  aceptar() { const z = S.tests[V.l.id]; if (z) { M.darCarta(S, M.DE[V.l.id][V.l.r], hoy); guardar(); ir({ v: 'pareja', l: { ...V.l, r2: z.r }, mio: true }, true); } else empezar(V.l.id, { reto: V.l }); },
  miraMio() { ir({ v: 'res', id: V.l.id }); },
  seguir() { M.pausaVale(S, 'resultado', Date.now()); ir({ v: 'hoy' }, true); },
  conoce() { const l = [...new Set([...Object.keys(S.dias).sort().reverse().map(f => S.dias[f].q), ...M.mezclar([...Array(96).keys()], M.rng('c' + hoy))])].slice(0, 5); ir({ v: 'conoce', l, r: [] }); },
  conR(i, b) { paso(+i, b); }, adR(i, b) { paso(+i, b); }, adEmpieza() { delete V.r0; pintar(); },
  wquiz() { tomarNombre(); wa(X.wquiz + '\n' + enlace(['q', S.nombre, V.l.map((q, i) => q + '-' + V.r[i]).join('.')])); },
  wacerto() { const k = V.r.filter((x, i) => x === V.l.l[i][1]).length; wa(T('wacerto', { k, n: V.l.n || X.alguien }) + '\n' + enlace(['q', V.l.n, V.l.l.map(x => x.join('-')).join('.')])); },
  wdia() { const i = M.cartaDe(hoy), d = C.dias[i]; wa(T('wdia', { c: nom(d.carta), q: d.q, x: d.o[S.dias[hoy].r].replace(/^"|"$/g, '') }) + '\n' + URLBASE); },
  wpar() { tomarNombre(); const l = V.l; wa(T('wpar', { a: l.n || X.alguien, b: S.nombre || X.alguien, t: C.T[l.id].t, c: nom(M.DE[l.id][l.r]), d: nom(M.DE[l.id][l.r2]), x: C.T[l.id].p[M.pareja(l.r, l.r2)] }) + '\n' + enlace(['p', M.TESTS.indexOf(l.id), l.r, l.n, l.r2, S.nombre])); },
  wretrato() { const e = M.ejes(S, C.dias); wa(T('wretrato', { x: [...M.EJES].map(k => X['r' + k + M.lado(e[k])]).join(' ') }) + '\n' + URLBASE); },
  wres() { wa(textoRes()); },
  async imagen() { try { await tel.compartirImagen(await lamina(), textoRes()); } catch { } },
  ver(c) { const f = S.mazo[c], dd = Object.keys(S.dias).sort().reverse().find(x => C.dias[S.dias[x].q].carta === c), j = dd && S.dias[dd].q;
    hoja(f ? `${carta(c)}<p>${h(T('salio', { f: fechaBonita(f) }))}</p>${dd ? `<p>${h(C.dias[j].q)}<br><b>${h(T('dijiste', { x: C.dias[j].o[S.dias[dd].r] }))}</b></p>` : ''}${bt('cerrar', h(X.atras), 'cl')}` : `<p style="text-align:center">${h(X.falta)}</p>${bt('cerrar', h(X.atras), 'cl')}`); },
  cerrar() { document.querySelector('.velo')?.remove(); },
  ajustes() {
    const o = (l, s) => l.map(([v, t]) => `<option value="${v}" ${v === s ? 'selected' : ''}>${h(t)}</option>`).join('');
    const v = hoja(`<h2 style="font-size:30px">${h(X.ajustes)}</h2>${tel.nativo ? `<div><label for="av">${h(X.avisar)}</label><select id="av">${o([['', X.noavisar], ...[7, 12, 19, 21].map(n => [String(n), T('hora', { h: `${n}:00` })])], S.aviso || '')}</select></div>` : ''}
    <div><label for="id">${h(X.idioma)}</label><select id="id">${o([['es', 'Español'], ['en', 'English'], ['ko', '한국어']], L)}</select></div>${L === 'es' ? `<div><label for="tr">${h(X.trato)}</label><select id="tr">${o([['vos', 'Vos'], ['tu', 'Tú']], S.trato)}</select></div>` : ''}
    <p class="pq">${h(X.juego)}</p><p class="pq">${h(X.privado)}</p>${bt('cerrar', h(X.atras))}<button class="en" data-a="borrar">${h(X.borrar)}</button>`);
    v.addEventListener('change', async e => { const x = e.target.value; if (e.target.id === 'av') { S.aviso = x; if (x && !await tel.permiso()) S.aviso = ''; guardar(); tel.recordar(S, C.dias, X); if (!S.aviso) e.target.value = ''; return; } if (e.target.id === 'id') S.idioma = x; if (e.target.id === 'tr') S.trato = x; guardar(); await cargar(); pintar(); tel.recordar(S, C.dias, X); A.ajustes(); });
  },
  borrar(_, b) { if (!b.dataset.s) { b.dataset.s = 1; b.textContent = X.borrarsi; return; } const { idioma, trato } = S; S = { ...M.nuevo(hoy), idioma, trato }; M.entrar(S, hoy); guardar(); tel.recordar(S, C.dias, X); ir({ v: 'hoy' }, true); },
};
function paso(i, b) { b.classList.add('si'); if (V.oc) return; V.oc = 1; setTimeout(() => { delete V.oc; V.r.push(i); history.replaceState(V, ''); pintar(); scrollTo(0, 0); }, 160); }
function textoRes() {
  const t = C.T[V.id], z = S.tests[V.id], u = enlace(['t', M.ORDEN.indexOf(t.id)]);
  if (t.tipo === 'tabla') return T('wtab', { k: z.m.length, t: t.t, c: t.n[M.nivel(z.m.length)].n }) + '\n' + u;
  if (t.tipo === 'azar') return T('wazar', { t: `${t.t} (${z.n.join(' + ')})` }) + '\n' + M.sorteo(t, z.n, z.f).map(x => x.p != null ? `${x.p}% ${x.x}` : `${x.n}: ${x.x}`).join('\n') + '\n' + u;
  const c = M.DE[t.id][z.r]; return T('wres', { c: nom(c), t: t.t, f: frase(t.r[z.r].frase, c) + '.' }) + '\n' + enlace(['c', M.TESTS.indexOf(t.id), z.r, S.nombre]);
}
// Lámina para compartir: la carta grande con su frase.
async function lamina() {
  const t = C.T[V.id], z = S.tests[V.id], W = 1080, H = 1350, k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d'); await document.fonts.ready;
  const c = t.tipo === 'test' ? M.DE[t.id][z.r] : PORTADA[t.id], f = cartas[c][3], tinta = claro(f) ? color.k : '#fff', ko = L === 'ko', ff = ko ? '"Noto Sans KR", sans-serif' : 'Passion, sans-serif';
  g.fillStyle = color[f]; g.fillRect(0, 0, W, H);
  const caja = (x, y, w, hh, r, rel) => { g.beginPath(); g.roundRect(x, y, w, hh, r); g.fillStyle = rel; g.fill(); g.lineWidth = 7; g.strokeStyle = color.k; g.stroke(); };
  const texto = (s, y, tam, ancho, col, peso = ko ? 800 : 400, fam = ff) => { g.textAlign = 'center'; g.fillStyle = col; let L2; for (; ; tam -= 4) { g.font = `${peso} ${tam}px ${fam}`; L2 = []; let a = ''; for (const p of s.split(' ')) { if (a && g.measureText(a + ' ' + p).width > ancho) { L2.push(a); a = p; } else a = a ? a + ' ' + p : p; } L2.push(a); if ((L2.length <= 3 && L2.every(x => g.measureText(x).width <= ancho)) || tam < 30) break; } for (const l of L2) { g.fillText(l, W / 2, y); y += tam * 1.08; } return y; };
  const im = new Image(); im.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(dibujo(c).replace('<svg ', '<svg width="600" height="600" ')); await im.decode();
  if (t.tipo === 'azar') { let y = texto(z.n.join(' + '), 130, 96, 960, tinta); y = texto(t.t, y - 14, 44, 960, tinta, 600, 'Albert, "Noto Sans KR"'); g.drawImage(im, 420, y - 20, 240, 240); y += 240;
    for (const x of M.sorteo(t, z.n, z.f)) { const alto = t.b ? 140 : 190; caja(70, y, 940, alto, 28, '#fff'); if (x.p == null) texto(x.n, y + 58, 36, 880, '#5B5B78', 600, 'Albert, "Noto Sans KR"'); texto(x.p != null ? `${x.p}% ${x.x}` : x.x, y + (x.p != null ? 90 : 124), 50, 880, color.k, 800, 'Albert, "Noto Sans KR"'); y += alto + 22; } }
  else { g.beginPath(); g.roundRect(230, 80, 620, 780, 90); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(540, 405, 275, 0, 7); g.fillStyle = color[f]; g.fill(); g.drawImage(im, 355, 220, 370, 370); texto(t.tipo === 'test' ? nom(c) : `${z.m.length} / 12`, 812, 112, 560, color.k);
    const y = texto(t.tipo === 'test' ? frase(t.r[z.r].frase, c) : t.n[M.nivel(z.m.length)].n, 985, 92, 960, tinta); texto(t.t, y + 14, 46, 960, tinta, 600, 'Albert, "Noto Sans KR"'); }
  texto(X.app, 1300, 52, 960, tinta); return k.toDataURL('image/png');
}
$.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b.dataset.i, b); });
$.addEventListener('submit', e => { e.preventDefault(); const a = M.limpio(document.getElementById('n1').value), b = document.getElementById('n2'); if (!a || (b && !M.limpio(b.value))) return; if (!S.nombre) S.nombre = a; terminar(V.id, { n: b ? [a, M.limpio(b.value)] : [a] }); });

// ---- arranque
function nuevoDia() { const f = M.fecha(); if (f === hoy) return false; hoy = f; delete S.nota; delete S.jr; M.entrar(S, hoy); if (M.cubrir(S, hoy)) setTimeout(() => aviso(X.tapado), 600); guardar(); return true; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && S && nuevoDia() && V.v === 'hoy') pintar(); });
function abrirEnlace(s) {
  const l = M.decodificar(s); if (!l) { ir({ v: 'hoy' }, true); aviso(X.errorenlace); return; }
  if (l.k === 'c') ir({ v: 'reto', l }, true); else if (l.k === 'p') ir({ v: 'pareja', l, raiz: 1 }, true); else if (l.k === 'q') ir({ v: 'adivina', l, r: [], r0: 1 }, true); else { ir({ v: 'hoy' }, true); empezar(l.id); }
}
(async () => {
  let g = null; try { g = JSON.parse(localStorage.cartas || 'null'); } catch { } g ||= await tel.leer();
  hoy = M.fecha(); S = g?.v === 1 ? g : { ...M.nuevo(hoy), idioma: idiomaInicial(), trato: tratoInicial() }; hoy = ''; await cargar(); nuevoDia();
  const s = new URLSearchParams(location.search).get('v'); s ? abrirEnlace(s) : ir({ v: 'hoy' }, true);
  tel.atras(() => document.querySelector('.velo') ? A.cerrar() : V.v === 'hoy' ? tel.cerrar() : V.v === 'mazo' ? A.tab('hoy') : A.atras());
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !tel.nativo) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
