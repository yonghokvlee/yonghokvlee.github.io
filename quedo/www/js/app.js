import { POLITICA, CORREO, FECHA } from './privacidad.js';
import * as C from './cuentas.js';
import { t, poner, idioma, IDIOMAS, dia, diaPl, fechaT, fechaC, mesT, horaT } from './i18n.js';
import * as Tel from './telefono.js';
import { svgMoto, lienzoMoto, odometro, paisaje, trazos, I } from './dibujo.js';

const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let S, V = { p: 'hoy' };
// El día de trabajo cierra a las 4 de la mañana: quien sale de noche y apunta a la una sigue en el mismo día
const CIERRE = 4, ahora = () => new Date(), hoy = () => C.fecha(new Date(ahora() - CIERRE * 36e5));
const guardar = () => Tel.guardar(S);

// ---- números ----
function dinero(n, { ver = false, dec = false } = {}) {
  const m = C.MONEDAS[S.moneda]; if (S.oculto && !ver) return m.s + ' ···';
  const v = dec && n % 1 ? n.toFixed(2) : String(Math.round(Math.abs(n))), [e, d] = v.replace('-', '').split('.');
  return (n <= -0.5 ? '−\u2060' : '') + m.s + e.replace(/\B(?=(\d{3})+$)/g, m.p ? '.' : ',') + (d ? (m.p ? ',' : '.') + d : '');
}
const largo = x => { const n = x.length + (/₩|RD/.test(x) ? 1 : 0); return n > 8 ? ' xl' : n > 5 ? ' lg' : ''; };
const base100 = () => C.MONEDAS[S.moneda].f >= 50 ? 1000 : 100;
const km = n => Math.round(n).toLocaleString(C.MONEDAS[S.moneda].p ? 'de-DE' : 'en-US');
const hm = m => `${Math.floor(m / 60) || ''}${m % 60 ? '½' : ''}` || '0'; // 210 min → 3½
const h1 = n => hm(Math.round(n * 2) * 30), coma = x => C.MONEDAS[S.moneda].p ? x.replace('.', ',') : x;
const cielo = h => h >= 18.5 || h < 5 ? 'noche' : h >= 16.5 ? 'tarde' : 'dia';
const horaYa = () => { const h = ahora().getHours() + ahora().getMinutes() / 60; return h < CIERRE ? h + 24 : h; };
const horizonte = () => `<div class="suelo">${paisaje}${svgMoto()}</div>`;
const uni = () => idioma() === 'ko' ? '' : ' '; const nDias = n => n === 1 ? t('dias1') : t('diasN', { n });

// Cuatro ratos del día, cada uno con su cielo
const fr = (k, c = '') => t(`fr_${k}${c}`), porH = n => t('porHs', { q: dinero(n) });
const colum = (L, { anima = false } = {}) => { const mx = Math.max(1, ...L.map(x => x.hora || 0)); return `<div class="columnas${anima ? ' sube' : ''}">${L.map((x, i) => `<div class="co${x.hora === undefined ? ' vacia' : x.viejo ? ' vieja' : ''}" style="--i:${i}">${x.hora === undefined ? '<em>?</em>' : `<em class="n">${dinero(x.hora)}<small>${t('porHc')}</small></em>`}<i class="f-${x.k}" style="--h:${x.hora === undefined ? .14 : Math.max(.05, x.hora / mx).toFixed(3)}"></i><span>${fr(x.k)}${L.some(q => q.viejo) ? `<small>${x.hora === undefined ? '' : t(x.viejo ? 'antes' : 'ahoraB')}</small>` : ''}</span></div>`).join('')}</div>`; };
// Requisito para comparar: el mejor rato contra el peor, de hoy o de antes
function compara(L) {
  const c = L.filter(x => x.hora !== undefined).sort((a, b) => b.hora - a.hora); if (c.length < 2) return null; const a = c[0], b = c.at(-1); return { a, b, dif: Math.round(a.hora) - Math.round(b.hora), veces: b.hora > 0 ? a.hora / b.hora : 0 };
}

// ---- moverse ----
let empuja = false, saltar = false; // al guardar desde la pregunta de los km, ese paso atrás no mueve la pantalla
const callar = () => { if (!$('#aviso').dataset.queda) $('#aviso').className = ''; };
function ir(v, { atras = false } = {}) { if (!atras) history.pushState(1, ''); if (v.p === 'privacidad') $('#aviso').className = ''; callar(); $('#aviso').className = ''; /* en una pantalla nueva taparía lo que se vino a ver */ V = v; pintar(); }
const casa = (p = 'hoy') => { callar(); V = { p }; pintar(); };
function volver() {
  if (V.p === 'res') return A.fin(), true;
  if (V.duda) { if (V.pide) V.pide = false; else V.duda = null; history.pushState(1, ''); return pintar(), true; }
  if (V.sub) { const x = V.x, n = Math.round(C.sumar(x.kmT)); if (V.sub === 'km' && !V.cierra && n && n <= 1000) x.km = n; V.sub = ''; V.cierra = false; return pintar(), true; }
  if (V.vuelve) { const v = V, x = escrito(); callar(); V = V.vuelve; pintar(); if (v.hecho && v.luego) { dicho = null; v.luego(); return true; } if (x) dejar(v); else if (v.tocado) aviso(t('sinGuardarN'), t('guardar'), () => { if (v.ok(C.sumar(v.txt)) !== false) { guardar(); pintar(); aviso(t('guardado')); } else { history.pushState(1, ''); V = v; pintar(); } }); else if (dicho) aviso(...dicho); dicho = null; return true; }
  if (V.primero && V.x?.a) { V.x.a = null; V.retomo = false; if (V.x.junto) A.junto(); V.x.a = null; return pintar(), true; }
  if (V.p !== 'hoy' && V.p !== 'intro' && !V.primero) { casa(); return true; } return false;
}
// Lo que está escribiendo se guarda aparte a cada toque: una llamada o el teléfono que cierra la app no lo borra
const BORRADOR = 'mequedo.borrador', mirado = x => x.junto && x.fr.tot.auto ? { ...x, junto: false } : !x.junto && x.tot0 && x.fr.tot.t === x.tot0 && !C.FR.some(k => x.fr[k].t) ? { ...x, junto: true } : x /* ver el día de la otra forma no es cambiarlo */, escrito = () => V.p === 'flujo' && (firma(mirado(V.x)) !== (V.x.ini ?? VACIA) || !V.x.junto && V.x.fr.tot.t !== (V.x.tot0 || '') && !V.x.fr.tot.auto || !!V.sub && !!V.x[V.sub + 'T'] && V.sub === 'km'); // hay algo distinto de lo que ya estaba guardado
const VACIA = '[[],0,0,0]', firma = x => JSON.stringify([filas(x).filter(k => x.fr[k].t).map(k => [k, C.sumar(x.fr[k].t), x.fr[k].min]), C.sumar(x.echT) ? [C.sumar(x.echT), x.dura] : 0, C.sumar(x.otroT), x.km ? x.km : 0]);
// Uno por fecha: abrir otro día no borra lo que quedó a medias en el primero
const borradores = () => { try { const o = JSON.parse(localStorage.getItem(BORRADOR)) || {}; return o.f ? { [o.f]: o } : o; } catch { return {}; } };
const borrador = f => { try { const B = borradores(), x = B[f || Object.keys(B).filter(k => !B[k].dejado).sort((a, b) => (B[b].h || 0) - (B[a].h || 0))[0]]; return x && /^\d{4}-\d\d-\d\d$/.test(x.f) && x.f <= hoy() && filas(x).every(k => typeof x.fr[k].t === 'string') ? x : null; } catch { return null; } };
const tirar = f => { try { const B = borradores(); delete B[f]; Object.keys(B).length ? localStorage.setItem(BORRADOR, JSON.stringify(B)) : localStorage.removeItem(BORRADOR); } catch { } };
const anotar = (x = V.x) => { try { escrito() || x !== V.x ? localStorage.setItem(BORRADOR, JSON.stringify({ ...borradores(), [x.f]: { ...x, h: Date.now(), ...(x === V.x && V.sub ? { sub: V.sub, cierra: V.cierra } : {}) } })) : V.p === 'flujo' && tirar(V.x.f); } catch { } };
// Salir a medias no pierde nada: queda guardado y vuelve a salir al tocar ese mismo día
const dejar = v => { anotar({ ...v.x, dejado: true }); const q = filas(v.x).reduce((a, k) => a + C.sumar(v.x.fr[k].t), 0) - (S.dias.find(d => d.f === v.x.f)?.ent || 0); if (V.p === 'dia' && V.f === v.x.f) return; /* el botón de ese día ya dice que quedó a medias */ aviso(q > 0 && !S.oculto ? t('sinGuardarQ', { q: dinero(q) }) : t('sinGuardar'), t('seguir'), () => { history.pushState(1, ''); V = v; pintar(); }); };
function retomar() {
  const x = borrador(); if (!x || Date.now() - (x.h || 0) > 2592e5) return; const { sub, cierra, h, ...y } = x;
  const v = flujoDe(x.f), n = S.dias.length; V = { ...v, x: { ...v.x, ...y }, ...(n ? { vuelve: { p: 'hoy' } } : x.f === hoy() ? { primero: true } : { vuelve: { ...flujoDe(hoy()), primero: true } }), ...(sub ? { sub, cierra } : {}) }; pintar(); if (n || x.f !== hoy()) history.pushState(1, ''); if (sub) history.pushState(1, ''); V.retomo = true; pintar();
}
const arriba = () => ['flujo', 'num'].includes(V.p); // donde hay teclado, el aviso va arriba
let borrados = [], tAviso, dicho = null; // dicho: lo que hay que avisar cuando la pantalla de antes ya esté a la vista
function aviso(x, boton, f, queda) {
  const a = $('#aviso'); if (queda) a.dataset.queda = 1; else delete a.dataset.queda; a.innerHTML = `<span>${esc(x)}</span>${boton ? `<button>${esc(boton)}</button>` : ''}`; a.onclick = () => { a.className = ''; delete a.dataset.queda; }; /* tocarlo lo quita */ a.className = 'ab' + (arriba() ? ' alto' : '');
  if (boton) a.querySelector('button').onclick = e => { e.stopPropagation(); a.className = ''; delete a.dataset.queda; f(); }; clearTimeout(tAviso); tAviso = setTimeout(() => { a.className = ''; delete a.dataset.queda; }, queda ? 9000 : boton ? 7000 : Math.max(3200, x.length * 80));
}

// ---- piezas de pantalla ----
const nav = p => `<nav>${['hoy', 'semana', 'moto'].map(x => `<button data-a="tab" data-v="${x}"${x === p ? ' aria-current="page"' : ''}>${t(x)}</button>`).join('')}</nav>`;
const cabeza = (x, { atras = true, paso = '' } = {}) => `<div class="cab" style="${atras ? 'padding-left:6px' : ''}">${atras ? `<button class="bic" data-a="volver" aria-label="${t('atras')}">${I.atras}</button>` : ''}<b>${esc(x)}</b>${paso ? `<span class="paso">${paso}</span>` : ''}${S.dias.length ? `<button class="bic" data-a="inicio" aria-label="${t('alInicio')}">${I.casa}</button>` : ''}</div>`;
const sinCent = () => C.MONEDAS[S.moneda].f >= 50 && !V.un && V.sub !== 'km'; // donde nadie usa centavos, el punto cede su lugar a los tres ceros
const entero = () => !!V.un || V.sub === 'km'; // km y días van sin decimales
const teclas = (texto, listo = true) => `<div class="teclas">${['1', '2', '3', 'x', '4', '5', '6', '+', '7', '8', '9', sinCent() ? '000' : entero() ? '' : '.', '0'].map(k => !k ? '<button disabled aria-hidden="true"></button>' : `<button data-a="tecla" data-v="${k}"${k === 'x' ? ` aria-label="${t('borrarNum')}"` : ''}>${k === 'x' ? I.borrar : k}</button>`).join('')}<button class="pri" data-a="${listo === true ? 'sig' : listo}">${esc(texto)}</button></div>`;
const cifra = (x, unidad) => { const n = C.sumar(x), s = unidad ? km(n) + ' ' + unidad : dinero(n, { ver: true, dec: true }); return `<div class="cifra"><small>${x.includes('+') ? esc(x.replaceAll('+', ' + ')) : ''}</small><output class="n${largo(s)}${x ? '' : ' cero'}">${s}</output></div>`; };

// El cielo es lo que queda; el camino, lo que se gastó. Las dos partes ocupan la pantalla en su proporción real.
function cuadro(d, { titulo, pie = '', abajo = '', cab = '', anima = false }) {
  const F = [['gas', 'gas'], ['moto', 'motoC'], ['fijo', 'fijoC'], ['otro', 'otroC']].filter(([k]) => d[k] >= algo());
  const zi = S.dias.findIndex(x => x.f === d.f), zg = C.tanque(S)[zi], deG = zg?.g && (zg.n > 1 || zg.ant >= .5) ? t(zg.ant >= .5 ? 'deLosQMas' : 'deLosQ', { q: dinero(S.dias[zg.pri].ech), r: dinero(zg.ant), n: nDias(zg.n) }) : '';
  const ver = C.exactas(d), restoC = Math.max(0, ...S.dias.filter(x => x.f < d.f && x.f.startsWith(d.f.slice(0, 7)) && x.cuota === d.cuota).map(x => x.fijo)) - d.fijo >= 1.5;
  const parte = Math.min(d.fr ? .66 : .5, Math.max(d.ent ? d.costo / d.ent : 1, .06 + F.length * .078)), neto = dinero(d.neto);
  return `<div class="vista cuentad${d.fr ? ' condet' : ''}${d.fr && Object.keys(d.fr).length > 2 ? ' tres' : ''} hora-${cielo(d.fin)}${anima ? ' cuenta' : ''}" style="--alto:${Math.round(parte * 100)}vh">${cab}<div class="cielo"><h1>${esc(titulo)}</h1><output class="n gran${largo(neto)}" id="neto">${neto}</output>${pie}${horizonte()}</div>
  <div class="camino cuenta-c" style="min-height:${F.length * 44 + 10}px;height:${(parte * 78).toFixed(1)}%">${F.map(([k, x]) => `<button class="franja" data-a="porque" data-v="${k}|${d.f}" style="flex-grow:${(d[k] / d.costo).toFixed(3)}"><span>${t(x)}${k === 'moto' ? ` <small>${t(d.mano ? 'kmEx' : 'kmEst', { n: km(d.km) })}</small>` : k === 'otro' && deQue([d]) ? ` <small>${deQue([d])}</small>` : ''}${k === 'gas' && deG ? ` <small>${deG}</small>` : k === 'fijo' && d.cuota && d.fijo > d.cuota / 32 ? ` <small>${restoC ? t('cuotaResto', { q: dinero(d.cuota) }) : t('cuotaEntre', { q: dinero(d.cuota), n: nDias(Math.round(d.cuota / d.fijo)) })}</small>` : ''}</span><span class="n">${dinero(ver[k], { dec: true })}</span></button>`).join('')}</div></div>${abajo}`;
}
const algo = () => C.MONEDAS[S.moneda].f < .3 ? .05 : .5; // en dólares también cuentan los centavos
const resta = d => { const L = [!d.gas && 'gasolinaT', d.fijo >= algo() && 'laCuota', d.otro >= algo() && 'otroC'].filter(Boolean); return L.length ? '. ' + t('sinRestar', { a: L.map(k => t(k).toLowerCase()).join(', ') }) : ''; };
// Junto a un total va lo que de verdad queda por hora, y al lado lo que se usa para comparar horarios
const falta2 = d => [d.fijo >= algo() && 'laCuota', d.otro >= algo() && 'otroC'].filter(Boolean).map(k => t(k).toLowerCase()).join(S.idioma === 'ko' ? '·' : t('yLista')).replace('&', 'and');
const horaDe = (d, k) => `<${k} class="hh">${t('porHora', { q: dinero(d.real) })}</${k}>` + (Math.round(d.hora) - Math.round(d.real) >= 1 ? ` <span class="gr2">${t('antesDe', { q: dinero(d.hora), a: falta2(d) })}</span>` : '');
const HORASMES = 208; // jornada completa: 8 horas, 26 días
const contraOtra = w => S.otraMes && w.n ? (n => t(Math.abs(w.neto / w.n * n - S.otraMes) < S.otraMes * .02 ? 'otraIgualM' : w.neto / w.n * n > S.otraMes ? 'otraMasM' : 'otraMenosM', { q: dinero(w.neto / w.n * n), n, r: dinero(S.otraMes), d: dinero(Math.abs(Math.round(w.neto / w.n * n) - Math.round(S.otraMes))) }))(S.diasMes || HORASMES / 8) : S.otraDia && w.n ? t(Math.abs(w.neto / w.n - S.otraDia) < 1 ? 'otraIgualD' : w.neto / w.n > S.otraDia ? 'otraMasD' : 'otraMenosD', { q: dinero(w.neto / w.n), h: hm(Math.round(w.min / w.n / 30) * 30), r: dinero(S.otraDia), d: dinero(Math.abs(Math.round(w.neto / w.n) - Math.round(S.otraDia))) }) : t(Math.abs(w.real - S.otra) < 1 ? 'otraIgual' : w.real > S.otra ? 'otraMas' : 'otraMenos', { q: dinero(w.real), r: dinero(S.otra), d: dinero(Math.abs(Math.round(w.real) - Math.round(S.otra))) });
const enQueFue = w => { const l = C.lineas(w); return [['gas', 'gas'], ['moto', 'motoCc'], ['fijo', 'laCuota'], ['otro', 'otroC']].filter(([k]) => l[k]).map(([k, x]) => `<span class="hh">${t(x).toLowerCase()} ${dinero(l[k])}</span>`).join(', '); };
// El día que más dejó en total y el que mejor pagó la hora no siempre son el mismo
const masDejo = L => { const H = L.filter(d => d.min), a = [...L].sort((x, y) => y.neto - x.neto)[0], b = [...H].sort((x, y) => y.real - x.real)[0]; if (S.oculto || L.length < 2 || a.neto <= 0) return ''; const n = d => dia(C.aFecha(d.f), 'long'); return `<p class="nota arr">${t(H.length < L.length || !b || b.f === a.f ? 'masDejo' : 'masDejoH', { d: n(a), q: dinero(a.neto), e: b ? n(b) : '', r: b ? dinero(b.real) : '' })}</p>`; };
const tituloDia = d => d.neto < 0 ? t(d.f === hoy() ? 'puso' : 'pusoDia') : d.f === hoy() ? t('quedoHoy') : t('quedo');
function pieDia(d) {
  if (d.neto < 0) return `<p>${t('entro')}: ${dinero(d.ent)}</p>`;
  const v = C.novedad(S, d.f), x = !v ? '' : v.k === 'comp' ? S.oculto ? '' : Math.abs(v.c) < Math.max(1, v.base * .06) ? t('igualHora') : t(v.c > 0 ? 'masHora' : 'menosHora', { q: dinero(Math.abs(v.c)) }) : t(v.k, { q: dinero(v.q || 0), m: dinero(v.m || 0) });
  return `<p>${t('deEntro', { q: dinero(d.ent, { dec: true }) })}${d.gas ? '' : t('sinGasC')}${d.min && !d.sup ? `. ${horaDe(d, 'span')}` : ''}</p>${x ? `<p${v.k === 'comp' ? '' : ' class="rec"'}>${esc(x)}</p>` : ''}`;
}

// Cuánto rinde la gasolina. Es para cuidar la moto, no para comparar gasolineras
function gasto() {
  const r = C.rinde(S), gal = C.GALON.includes(S.moneda), u = t(gal ? 'galon' : 'litro'), c = r?.cambio, hay = Math.abs(c || 0) >= .05;
  return `<h2>${t('gasT')}</h2>${r ? `<div class="reng" style="border:0"><span>${t('porKm')}<small>${c === null ? t('rindeEsp') : hay ? t(c > 0 ? 'rindeMas' : 'rindeMenos', { n: Math.round(Math.abs(c) * 100) }) : t('rindeIgual')}</small></span><span class="n">${S.oculto ? '···' : C.MONEDAS[S.moneda].s + (r.xkm >= 10 ? Math.round(r.xkm) : coma(r.xkm.toPrecision(2)))}</span></div>${c > .12 ? `<p class="nota">${t('rindeOjo')}</p>` : ''}` : `<p class="gr">${t('rindeFalta', { n: nDias(Math.max(1, 5 - S.dias.length)) })}</p>`}
    ${r ? `<button class="reng" data-a="litro"><span>${t('rindeT')}<small>${S.litro ? t('precioDe', { u, q: dinero(S.litro, { dec: true }) }) : t('rindeA', { u })}</small></span>${r.rinde ? `<span class="n">${Math.round(r.rinde)} km/${gal ? 'gal' : 'L'}</span>` : `<u>${t('agregar')}</u>`}</button>` : ''}<div style="height:22px"></div>`;
}
const lenguas = () => `<div class="len" role="group" aria-label="${t('idioma')}">${Object.entries(IDIOMAS).map(([k, n]) => `<button data-a="idioma" data-v="${k}" lang="${k}" aria-pressed="${k === S.idioma}">${n}</button>`).join('')}</div>`;
// Cifra sobre cada barra de la semana: sin símbolo, y 55.6k cuando no cabe
const corto = n => { if (S.idioma === 'ko' && Math.abs(n) >= 1e4) return (n / 1e4).toLocaleString('ko', { maximumSignificantDigits: 3 }) + '만'; const f = (x, o) => x.toLocaleString(C.MONEDAS[S.moneda].p ? 'de' : 'en', o); return Math.abs(n) < 1e4 ? f(Math.round(n)) : Math.abs(n) < 1e6 ? f(n / 1e3, { maximumSignificantDigits: 3 }) + 'k' : f(n / 1e6, { maximumSignificantDigits: 3 }) + 'M'; };

// Desde cuánto conviene un pedido, para tres distancias. Es lo que se mira antes de salir
const pedidos = (pe, k, tag = 'div') => `<${tag} class="pedidos"${tag === 'button' ? ' data-a="minimo"' : ''}><p>${cap(t('valen', { a: k ? fr(k, 'E') + (S.idioma === 'ko' ? '에는 ' : ', ') : '' }))}</p><div>${[3, 5, 10].map(n => `<span><b class="n">${dinero(pe(n).q)}</b><small>${n} km, ${t('minutos', { n: pe(n).min })}</small></span>`).join('')}</div></${tag}>`;
// En qué parte del día se hizo el dinero, para pintar cada barra y cada cuadro del mes con el color de sus horarios
const mezcla = d => d.fr && d.ent > 0 ? C.FR.filter(k => d.fr[k]?.e).map(k => [k, d.fr[k].e / d.ent]) : [['tot', 1]];
const aFechaDia = f => C.aFecha(f).getDay();
const enCelda = n => S.oculto ? '·' : Math.abs(n) > 999 ? Math.round(n / 1000) + 'k' : (n <= -.5 ? '−' : '') + Math.round(Math.abs(n));
// ---- pantallas ----
const P = {
  hoy() {
    const f = hoy(), T = C.todos(S), d = T.find(x => x.f === f), g = d ? C.mas(f, 1) : f, q = C.consejo(S, g), px = C.proxima(S), M = C.mapa(S), mx = Math.max(1, ...M.flat().map(x => x.hora || 0));
    const cab = `<div class="cab"><b>Me Quedó</b><button class="bic" data-a="ojo" aria-label="${t(S.oculto ? 'ver1' : 'ocultar')}">${S.oculto ? I.ojoNo : I.ojo}</button><button class="bic" data-a="ajustes" aria-label="${t('ajustes')}">${I.ajustes}</button></div>`, dd = dia(C.aFecha(g), 'long');
    const lin = (a, v, l, x) => `<button class="lin" data-a="${a}" data-v="${v}"><span>${esc(l)}</span><b class="n">${x}</b></button>`;
    const dow = i => (i + 1) % 7, hoyD = C.aFecha(g).getDay();
    q.dif = (q.hora - q.horaOtra) / Math.max(1, Math.abs(q.hora)); const cd = cap(t(d ? 'manana' : 'esteDia', { d: dd })), mn = q.vacio || q.probar ? 0 : Math.min(q.n, q.nOtra), tie = mn && !q.parejo && !q.seguro && q.hora > 0 && Math.round(q.hora / base100() * 100) === Math.round(q.horaOtra / base100() * 100), gr = !q.propio ? '' : q.dias.length < (q.finde ? 3 : 4) ? cap(t('soloDias', { d: q.dias.sort((a, b) => (a || 7) - (b || 7)).map(diaPl).join(', ').replace(/, (?=[^,]*$)/, t('yLista')) })) + ' ' : t(q.finde ? 'finde' : 'entreS') + ' ', arr = q.vacio ? [t('cual'), t('noSe'), t('sinRatos')] : q.probar ? [t('cadaH', { a: cap(fr(q.k, 'E')) }), dinero(q.hora), q.dos ? t('dosG', { q: dinero(q.dos[0]), r: dinero(q.dos[1]) }) : q.n < 3 ? t('otroRato') : t('soloUno', { n: nDias(q.n) })]
      : q.parejo ? [cd + t('daIgual'), t('uno', { a: cap(fr(q.k, 'E')), b: fr(q.otra, 'E') }), cap(gr + t('igualA', { q: dinero(q.hora), r: dinero(q.horaOtra) }))]
      : tie ? [t('vanIgual'), t('uno', { a: cap(fr(q.k, 'E')), b: fr(q.otra, 'E') }), cap(gr + t('igualA', { q: dinero(q.hora), r: dinero(q.horaOtra) })) + ' ' + t(mn === 1 ? 'unaDe' : 'pocas')]
      : [q.hora <= 0 ? t('sinGanar') : q.seguro && !q.reves ? cd + t('salga') : t('vaGanando'), cap(fr(q.k, 'E')), cap(gr + t('contra', { q: porH(q.hora) + (falta2(C.juntar(T)) ? t('sinCuotaC', { a: falta2(C.juntar(T)) }) : ''), r: dinero(q.horaOtra), b: fr(q.otra, 'E') })) + ' ' + (q.reves ? t('reves', { d: diaPl(hoyD) }) : q.seguro ? '' : q.n + q.nOtra === 2 ? t('una') : mn === 1 ? t('unaDe') : t(q.dif < .15 ? 'suerte' : 'pocas'))];
    const gm = q.vacio ? undefined : q.k, pe = C.hayMinimo(S) && C.minimo(S, gm), w = C.semana(S, C.lunes(f)), pas = !w.n && C.semana(S, C.mas(C.lunes(f), -7)), ay = C.mas(f, -1), olvido = !T.some(x => x.f === ay) && (S.dias.length < 3 || S.dias.some(x => x.f <= C.mas(ay, -1))) && (S.dias.length < 6 || T.some(x => aFechaDia(x.f) === aFechaDia(ay))) && !S.libres[ay];
    const cf = S.dias.filter(x => x.fr).length, sg = S.dias.length < 15 && T.some(x => x.gas >= .5) ? T.filter(x => x.fr && x.gas < .5).length : 0, solos = {}; T.forEach(x => { if (!x.fr) solos[aFechaDia(x.f)] = x; }); const tapados = cf && S.dias.length < 15 ? T.filter(x => !x.fr && (solos[aFechaDia(x.f)] !== x || M[aFechaDia(x.f)].some(c => c.n))).length : 0, nueva = cf < 2, u = T.at(-1), mj = nueva && C.mejorDia(S), pd = C.porDia(S), xd = nueva && pd.filter(x => x.n > 1).length > 2, md = Math.max(1, ...pd.map(x => x.hora || 0));
    // con un día no hay qué comparar: se enseña lo que quedó y qué falta
    const H = nueva ? [u.f === f || u.neto < 0 ? tituloDia(u) : t('quedoEl', { d: u.f > C.mas(f, -7) ? dia(C.aFecha(u.f), 'long') : fechaC(C.aFecha(u.f)) }), dinero(u.neto), `${u.min ? horaDe(u, 'span') : t('deEntro', { q: dinero(u.ent) })}${u.gas ? '' : t('sinGasC')}. ${mj ? t('mejorD', { a: diaPl(mj.mejor.dia), q: porH(mj.mejor.hora) }) : u.fr || S.dias.length < 3 && u.min ? t(u.fr ? 'faltaDia' : 'sinRatos') : ''}`] : [esc(arr[0]), arr[1], arr[2]];
    // Cuando ya sabe qué horario le conviene y lo trabaja, repetírselo cada día no sirve: arriba va la semana, que sí cambia
    const ur = S.dias.filter(x => x.fr).slice(-4), yaSabe = !nueva && cf >= 7 && !q.probar && ur.filter(x => x.fr[q.k] || q.parejo && x.fr[q.otra]).length >= 3, ws = w.n ? w : pas?.n ? pas : null, porSem = yaSabe && ws;
    if (porSem) {
      const cp = w.n && !S.oculto ? C.contraPasada(S, C.lunes(f), d ? f : ay) : null, Ln = C.semana(S, C.mas(C.lunes(f), -7)).n, quedan = Math.min(Ln - w.n, (d ? 7 : 8) - (aFechaDia(f) || 7)), m = S.meta && !S.oculto, L = [];
      if (m && w.n) L.push(w.neto >= S.meta ? t('cumplida', { m: dinero(S.meta) }) : t('faltan', { q: dinero(S.meta - w.neto), m: dinero(S.meta) }) + (quedan > 1 ? t('porDiaM', { q: dinero((S.meta - w.neto) / quedan), n: nDias(quedan) }) : '') + '.');
      if (m && !w.n) L.push(t(ws.neto >= S.meta ? 'metaSi' : 'metaNo', { m: dinero(S.meta), q: dinero(S.meta - ws.neto) }));
      if (cp !== null) L.push(cap(t(cp >= 0 ? 'masSem' : 'menosSem', { q: dinero(Math.abs(cp)) })) + '.');
      if (L.length < 2) L.push(!w.n ? cap(gr) + t(q.parejo ? 'sigueIgual' : q.seguro && !q.reves ? 'sigueMas' : 'vaMas', { a: q.propio && S.idioma !== 'en' ? fr(q.k, 'E') : cap(fr(q.k, S.idioma === 'en' ? '' : 'E')), b: S.idioma === 'en' && q.parejo ? fr(q.otra).toLowerCase() : fr(q.otra, 'E'), q: dinero(q.hora), r: dinero(q.horaOtra) }) : nDias(ws.n) + (ws.min ? ', ' + porH(ws.real) : '') + '.');
      H[0] = t(w.n ? 'semVa' : 'semFue'); H[1] = dinero(ws.neto); H[2] = L.join(' ');
    }
    const tabla = xd ? `<div class="mt1"><b>${t('porDiaT')}</b><span>${t('porHs', { q: C.MONEDAS[S.moneda].s })}</span></div><div class="dias7">${Array.from({ length: 7 }, (_, i) => pd[dow(i)]).map(x => `<div${x.dia === mj?.mejor?.dia ? ' class="ya"' : ''}${x.n > 1 && x.n < 3 ? ' data-pocas' : ''}><em class="n">${x.n > 1 && !S.oculto ? enCelda(x.hora) : ''}</em><i style="--h:${x.n > 1 ? Math.max(.04, Math.max(0, x.hora) / md).toFixed(3) : .02}"></i><span>${dia(new Date(2026, 1, 1 + x.dia), 'narrow')}</span></div>`).join('')}</div>`
      : cf ? `<div class="mt1"><b>${t('mapa')}</b><span>${t('porHs', { q: C.MONEDAS[S.moneda].s })}${falta2(C.juntar(T)) ? t('sinCuotaC', { a: (z => z.fijo >= algo() && z.otro >= algo() ? t('cuotaYotros') : falta2(z))(C.juntar(T)) }) : ''}</span></div><div class="cuad7"><span></span>${Array.from({ length: 7 }, (_, i) => { const x = solos[dow(i)]; return x && M[dow(i)].every(c => !c.n) ? `<button class="solot" style="grid-area:2/${i + 2}/6" data-a="dia" data-v="${x.f}" aria-label="${dia(C.aFecha(x.f), 'long')}, ${t('todoDia')}">${x.min ? enCelda(x.hora) : '✓'}</button>` : ''; }).join('')}${Array.from({ length: 7 }, (_, i) => `<button class="dl${dow(i) === C.aFecha(f).getDay() ? ' ya' : ''}" style="grid-area:1/${i + 2}" data-a="undia" data-v="${dow(i)}" aria-label="${dia(new Date(2026, 1, 2 + i), 'long')}">${dia(new Date(2026, 1, 2 + i), 'narrow')}</button>`).join('')}${C.FR.map((k, y) => `<span class="fl" style="grid-area:${y + 2}/1">${fr(k)}</span>${Array.from({ length: 7 }, (_, i) => { const c = M[dow(i)][y]; return solos[dow(i)] && M[dow(i)].every(c => !c.n) ? '' : `<button data-a="celda" data-v="${dow(i)}|${y}" class="f-${k}${c.n ? ' si' : ''}${!nueva && !porSem && (q.seguro && !q.reves || q.parejo) && dow(i) === hoyD && (k === q.k || q.parejo && k === q.otra) ? ' reco' : ''}" aria-label="${dia(new Date(2026, 1, 2 + i), 'long')}, ${fr(k)}${c.n ? ', ' + porH(c.hora) : ''}" style="grid-area:${y + 2}/${i + 2};--q:${c.n ? (1 - Math.max(.18, c.hora / mx)).toFixed(2) : 1}">${c.n ? enCelda(c.hora) : ''}</button>`; }).join('')}`).join('')}</div>` : '';
    return `<div class="vista inicio${nueva ? ' nueva' : ''} f-${nueva ? u.fr ? C.FR.filter(k => u.fr[k]).at(-1) : 'd' : q.k}">${cab}<div class="cielo"><h1>${H[0]}</h1><p class="lug${(q.parejo || tie) && !nueva && !porSem ? ' dos' : ''}">${H[1]}</p><p>${H[2]}</p>${nueva && u.f === f ? `<button class="lk" data-a="dia" data-v="${f}">${t('verGastos')}</button>` : ''}</div>
    <div class="mapa">${d && !nueva ? `<div class="hoyv">${lin('dia', f, tituloDia(d) + (d.gas ? '' : t('sinGasC')), dinero(d.neto))}</div>` : ''}${tabla}${tapados && !xd ? `<p class="nota sint">${t('sinHor', { n: nDias(tapados) })}</p>` : ''}${sg ? `<p class="nota sint">${t('sinGasH', { n: nDias(sg) })}</p>` : ''}${olvido ? lin('nuevo', ay, t('ayer', { d: dia(C.aFecha(ay), 'long') }), t(borradores()[ay] ? 'seguir' : 'agregar')) : ''}${pe ? `<button class="lin" data-a="minimo"><span>${t('desdeP')}<small>${t('desdeK', { a: pe.propio && gm ? cap(fr(gm, 'E')) : t('todoDia'), q: dinero(pe(3).q), r: dinero(pe(10).q) })}</small></span>${I.sig}</button>` : ''}${!nueva && C.hayPlan(S) && !q.probar ? `<button class="lin" data-a="plan"><span>${t('plan')}</span>${I.sig}</button>` : ''}${nueva && !cf || u.f !== f && nueva ? lin('dia', u.f, cap(fechaT(C.aFecha(u.f))), dinero(u.neto)) : ''}${porSem ? '' : w.n > (d ? 1 : 0) ? lin('tab', 'semana', t('sem0'), dinero(w.neto)) : pas?.n ? lin('pasada', '', t('sem1'), dinero(pas.neto)) : ''}${px && px.dias <= 5 && !d && (px.p.km0 !== 0 || px.p.desde) ? lin('tab', 'moto', t(px.p.id), px.dias ? t('enN', { n: nDias(px.dias) }) : t('yaToca')) : ''}${nueva && w.min && !S.otra ? lin('otra', '', t('otraT'), t('comparar')) : ''}</div>
    <div class="acc blanca"><button class="pri" data-a="apuntar">${t(borradores()[f] ? 'terminarHoy' : d ? d.fr ? 'otraSalida' : 'corrigeT' : 'apuntarHoy')}</button>${d?.fr && !borradores()[f] ? `<button class="sec" data-a="corregirya">${t('corrigeYa')}</button>` : ''}</div></div>${nav('hoy')}`;
  },
  // El registro se dañó: se dice qué pasó, qué se salvó y qué se puede hacer. Nunca se empieza de cero sin avisar
  danado() {
    const n = V.dias, u = n && S.dias.at(-1);
    return `<div class="vista danado"><div class="cab"><b>Me Quedó</b></div><div class="pag"><h1>${t(n ? 'salvado' : 'danadoT')}</h1><p>${n ? t('salvadoA', { n: nDias(n), d: fechaC(C.aFecha(u.f)) }) + ' ' + (V.falta ? t('salvadoF', { n: nDias(V.falta) }) : t('salvadoR')) : t('danadoA')}</p>${n ? '' : `<button class="reng" data-a="traer"><span>${t('traer')}</span>${I.sig}</button><button class="reng" data-a="mandaroto"><span>${t('mandaRoto')}</span>${I.sig}</button><button class="reng" data-a="decero"><span>${t('deCero')}</span>${I.sig}</button><input type="file" id="arch" accept=".json,application/json" hidden>`}</div>${n ? `<div class="acc blanca"><button class="pri" data-a="verdias">${t('verDias')}</button></div>` : ''}</div>`;
  },
  // Quién la usa, qué hace y una hoja ya llena: lo que va a tener al terminar el primer día
  intro() {
    const f = C.MONEDAS[S.moneda].f, q = n => dinero(n * f, { ver: true }), H = [['d', 61], ['n', 91]];
    return `<div class="vista intro f-d">${V.vuelve ? cabeza('Me Quedó') : `<div class="cab"><b>Me Quedó</b>${lenguas()}</div>`}
    <div class="cielo"><p class="frase">${t('intro')}</p><p class="ejl">${t('introA')}</p>${horizonte()}</div>
    <div class="camino"><div class="muestra" role="img" aria-label="${t('ejemploA', { q: q(456) })}"><em>${t('ejemploT')}</em>
      <p><span>${t('entro')}</span><b class="n">${q(490)}</b></p><p><span>${t('gas')}</span><b class="n">−${q(20)}</b></p><p><span>${t('motoC')}</span><b class="n">−${q(14)}</b></p>
      <p class="queda"><span>${t('quedo')}</span><b class="n">${q(456)}</b></p>
      <div class="ho2">${H.map(([k, n]) => `<div class="f-${k}" style="flex-grow:${n}"><span>${fr(k)}</span><b class="n">${t('porHs', { q: q(n) })}</b></div>`).join('')}</div><p class="rinde">${t('ejRinde')}</p></div>
    <div class="acc"><button class="pri" data-a="introfin">${t(V.vuelve ? 'listo' : 'empezar')}</button>${V.vuelve ? '' : `<button class="lk" data-a="traer">${t('yaTengo')}</button><input type="file" id="arch" accept=".json,application/json" hidden>`}</div></div></div>`;
  },
  como() {
    const kg = C.MONEDAS[S.moneda].s + coma((C.porKm(S)).toPrecision(2));
    return `<div class="pag">${cabeza(t('verIntro'))}${[['comoQ', 'comoQA'], ['comoG', 'comoGA'], ['comoM', 'comoMA'], ['comoC', 'comoCA'], ['comoH', 'comoHA']].map(([a, b]) => `<h2 style="margin-top:22px">${t(a)}</h2><p>${t(b, { q: S.oculto ? '···' : kg, n: Math.round(S.km / (S.kmH || 8)) })}</p>`).join('')}</div>`;
  },
  privacidad() {
    const x = POLITICA[S.idioma];
    return `<div class="pag">${cabeza(x.tit)}<p class="gr">${x.pie.replace('{f}', C.aFecha(FECHA).toLocaleDateString(S.idioma, { day: 'numeric', month: 'long', year: 'numeric' }))}</p>${x.P.map(([a, b]) => `<h2 style="margin-top:22px">${a}</h2><p>${b}</p>`).join('')}${CORREO ? `<p style="margin-top:22px">${x.contacto.replace('{c}', CORREO)}</p>` : ''}</div>`;
  },
  // Todo el día en una sola hoja: se toca un rato, se teclea y ya
  flujo() {
    const x = V.x, a = x.a; if (V.sub) return `<div class="flujo f-n">${cabeza(V.sub === 'otro' ? t('otroC') : x.f === hoy() ? t('hoy') : fechaT(C.aFecha(x.f)))}<div class="preg"><h1>${t(V.sub === 'km' ? 'qKm' : 'qOtro')}</h1>${V.sub === 'otro' ? `<p>${t('qOtroA')}</p>` : V.cierra ? `<p>${t('qKmA')} ${t(filas(x).some(k => x.fr[k].t && x.fr[k].min) ? 'qKmNo' : 'qKmNoH', { n: km(kmX(x)) })}</p>` : ''}${V.sub === 'otro' ? `<div class="op ques">${QUE.map(k => `<button data-a="que" data-v="${k}" aria-pressed="${x.que.includes(k)}">${t('que_' + k)}</button>`).join('')}</div>` : ''}${cifra(x[V.sub + 'T'], V.sub === 'km' && 'km')}</div>${teclas(t(V.cierra && !x.kmT ? 'noSeKm' : 'listo'), 'subfin')}</div>`;
    if (V.duda) {
      const k = V.duda, z = C.sumar(x.fr[k].t), m = n => dinero(n, { ver: true }), q = z - otros(x), M = medios(x), ya = x.habia.map(k => fr(k)).join(', ').toLowerCase(), b = (v, a, c) => `<button class="opcion" data-a="esde" data-v="${v}"><b>${a}</b><small>${c}</small></button>`;
      if (V.pide) return `<div class="flujo f-${M.at(-1)}">${cabeza(t('hoy'))}<div class="preg duda"><h1>${t('qHorasM', { a: M.map(k => fr(k, 'E')).join(', ') })}</h1><div class="op horasm">${Array.from({ length: Math.min(8, M.reduce((a, k) => a + C.LARGO[k], 0)) }, (_, i) => `<button data-a="medioh" data-v="${i + 1}">${i + 1}</button>`).join('')}</div></div></div>`;
      return `<div class="flujo f-${k}">${cabeza(t('hoy'))}<div class="preg duda"><h1>${t('qEsDe', { q: dinero(z, { ver: true, dec: true }) })}</h1>${b('total', t('esDia'), t('esDiaA', { ya, r: m(otros(x)), q: m(q), a: fr(k, 'E') }))}${M.length ? b('mezcla', t('esMezcla', { a: M.map(k => fr(k, 'E')).join(', ') }), t('esMezclaA')) : ''}${b('solo', t('esSolo', { a: fr(k, 'D') }), t('esSoloA', { q: m(z + otros(x)) }))}</div></div>`;
    }
    const n = C.sumar(x.echT), o = C.sumar(x.otroT), sug = x.dura || C.sugerirDura(S, n, x.f), q = C.quedaGas(S, x.f), num = v => { const z = dinero(C.sumar(v), { ver: true, dec: true }); return `<output class="n${largo(z)}${v ? '' : ' cero'}">${z}</output>`; }, suma = v => v.includes('+') ? `<small class="sum">${esc(v.replaceAll('+', ' + '))}</small>` : '', sg = siguiente();
    // sumó plata a un horario que ya estaba: las horas se preguntan ahí mismo, y el botón dice qué pasa si no las cambia
    const mis = (k, z) => x.sigue && z.t && !z.toco && x.habia.includes(k) && C.sumar(z.t) !== S.dias.find(d => d.f === x.f)?.fr?.[k]?.e;
    const fila = (k, nom, z) => `<div class="f-${k}${a === k ? ' act' : z.t ? ' si' : ''}"><button data-a="rato" data-v="${k}" aria-pressed="${a === k}"><span><b>${nom}</b><small>${a === k || z.nose ? '' : z.t ? z.min ? t('horasN', { n: hm(z.min) }) : t('sinH') : k === 'tot' ? '' : t('frh_' + k)}</small></span>${a === k || z.t ? num(z.t) : '<i>+</i>'}</button>${a === k ? `<div class="det ho${V.falta === k || mis(k, z) ? ' pide' : ''}"><div class="sumas">${suma(z.t)}${nuevoDe(x, k) ? `<button class="lk solo1" data-a="solonuevo" data-v="${k}">${t('solonuevo', { q: dinero(C.sumar(nuevoDe(x, k)), { ver: true }) })}</button>` : ''}</div><div class="qh"><small${V.falta === k || mis(k, z) ? ' class="ojo"' : ''}>${t(V.falta === k ? 'faltaH' : mis(k, z) ? 'horasTot' : z.prev && z.min ? 'horasAntes' : 'cuantasH')}</small>${k !== 'tot' && V.falta === k ? `<button class="lk" data-a="sinhoras">${t('noSeKm')}</button>` : ''}${k === 'tot' ? `<button class="lk" data-a="nose" aria-pressed="${!!z.nose}">${t('noSeKm')}</button>` : ''}</div><div class="op siete">${(k === 'tot' ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : [1, 2, 3, 4, 5, 6]).map(h => `<button data-a="hora" data-v="${h}" aria-pressed="${Math.floor(z.min / 60) === h}">${h}</button>`).join('')}<button data-a="media" aria-label="${t('mediaH')}" aria-pressed="${z.min % 60 > 0}">+½</button></div></div>` : ''}</div>`;
    const solo = !a && !C.FR.some(k => x.fr[k].t);
    return `<div class="flujo hoja${x.junto ? ' junto' : ''}${solo ? ' solo' : ''}">${V.primero && x.f === hoy() ? `<div class="cab sinb"><b>Me Quedó</b><button class="bic" data-a="ajustes" aria-label="${t('ajustes')}">${I.ajustes}</button></div>` : cabeza(x.f === hoy() ? t('hoy') : fechaT(C.aFecha(x.f)))}<div class="eh"${V.retomo ? ' hidden' : ''}><h1>${t(!a ? x.sigue ? 'qSigue' : x.f === hoy() ? 'qCuando' : 'qCuandoD' : x.f === hoy() ? 'qHoja' : 'qHojaD')}</h1>${solo ? `<p>${t('escojaA')}</p>` : x.sigue ? `<button class="lk" data-a="corregirhoy">${t('cambiarYa')}</button>` : `<button class="lk" data-a="junto">${t(x.junto ? 'separar' : 'soloTotal')}</button>`}</div>
    ${V.retomo ? `<button class="habia" data-a="descarta"><span>${t('retomo')}</span><u>${t('descartar')}</u></button>` : S.quitados[x.f] && !escrito() ? `<button class="habia" data-a="recupera"><span>${t('habiaDia', { q: dinero(S.quitados[x.f].ent, { ver: true, dec: true }) })}</span><u>${t('recuperar')}</u></button>` : libre(x) && S.libres[x.f] ? `<button class="habia" data-a="sisali"><span>${t('esLibre')}</span><u>${t('borrarNum')}</u></button>` : !solo && x.f !== hoy() && S.dias.length && !S.dias.some(d => d.f === x.f) ? `<button class="habia" data-a="nosali"><span>${t('qNoSali')}</span><u>${t('noSali')}</u></button>` : ''}${falTot(x) ? `<p class="habia">${t(falTot(x) > 0 ? 'faltaTot' : 'sobraTot', { q: dinero(x.tot1, { ver: true, dec: true }), r: dinero(Math.abs(falTot(x)), { ver: true, dec: true }) })}</p>` : ''}<div class="bandas">${x.junto ? fila('tot', t('todoDia'), x.fr.tot) : C.FR.map(k => fila(k, fr(k), x.fr[k])).join('')}${solo ? '' : `
    <div class="gas${a === 'gas' ? ' act' : x.echT ? ' si' : ''}"><button data-a="rato" data-v="gas" aria-pressed="${a === 'gas'}"><span><b>${t('gasolinaT')}</b>${a === 'gas' ? `<small>${n ? t('dura') : q ? t(x.f === hoy() ? 'gasAntes' : 'gasAntesD', { q: dinero(q, { ver: true }) }) : t('qGas')}</small>` : o ? `<small>${t('otroC')}: ${dinero(o, { ver: true, dec: true })}</small>` : ''}</span>${a === 'gas' || x.echT ? num(x.echT) : '<i>+</i>'}</button>${a === 'gas' ? suma(x.echT).replace('sum', 'sum sg') : ''}${a === 'gas' && n ? `<div class="det op siete">${[1, 2, 3, 4, 5, 6, 7].map(k => `<button data-a="dura" data-v="${k}" aria-pressed="${k === sug}">${k}</button>`).join('')}<small>${t('dias')}</small></div>` : ''}${a === 'gas' ? `<div class="det mas"><button class="lk" data-a="sub" data-v="km">${t(x.km ? 'kmHoy' : S.kmOk && !S.kmSup ? 'kmUnos' : 'kmPon', { n: km(kmX(x)) })}</button><button class="lk" data-a="sub" data-v="otro">${o ? t('otroC') + ': ' + dinero(o, { ver: true, dec: true }) : t('otroG')}</button></div>` : ''}</div>`}</div>${solo ? `<div class="pie"><button class="lk" data-a="junto">${t('soloTotal')}</button>${V.primero && x.f === hoy() ? `<button class="lk" data-a="ayer">${t('fueAyer')}</button>` : ''}${libre(x) && !S.libres[x.f] ? `<button class="lk" data-a="nosali">${t('noSaliL')}</button>` : ''}</div>` : teclas(!a ? t('sig') : V.falta && V.falta === a ? t(x.junto ? 'sinHb' : 'faltaHb') : a !== 'gas' && x.fr[a] && mis(a, x.fr[a]) ? t('mismasHs', { n: hm(x.fr[a].min) }) : sg ? t('sigA', { x: (sg === 'gas' ? t('gasolinaT') : fr(sg)).toLowerCase() }) : t(!S.kmOk && !x.km ? n && !sug ? 'sigDura' : 'sigKm' : n ? sug ? 'listo' : 'faltaDuraB' : x.f === hoy() ? 'noEche' : 'noEcheD'))}</div>`;
  },
  // Armar la semana tocando ratos: cuánto quedaría, contra cómo trabaja ahora
  plan() {
    const E = C.espera(S), us = C.planUsual(S), n = C.sumaPlan(S, E, V.sel), u = C.sumaPlan(S, E, us), dif = Math.round(n.neto) - Math.round(u.neto), dh = Math.round(n.horas * 2) / 2 - Math.round(u.horas * 2) / 2, pierde = n.neto < 0 && n.fijo >= 1, M = C.mapa(S), dow = i => (i + 1) % 7, nuevos = V.sel.filter(c => !us.includes(c) && !M[c[0]][c[2]].n), igual = V.sel.join() === us.join(), g = dinero(n.neto), tope = !V.sel.length || C.sumaPlan(S, E, C.planMejor(S, V.sel.length ? V.sel : us)).neto - n.neto < 1, sh = C.sinHorario(S), fin = S.dias.filter(d => d.fr).at(-1).f;
    return `<div class="vista planea">${cabeza(t('planT'))}<div class="cielo"><h1>${t(igual ? 'asiQuedo' : 'quedarian')}</h1><output class="n gran lg${largo(g)}" id="neto">${g}</output><p>${t('horasN', { n: h1(n.horas) })}${n.horas ? ', ' + porH(n.neto / n.horas) : ''}</p><p class="dif">${igual ? t('planYa', { a: fechaC(C.aFecha(C.mas(fin, -6))), b: fechaC(C.aFecha(fin)) }) + (sh ? ' ' + t('planSin', { n: nDias(sh) }) : '') : Math.abs(dif) < 1 ? t('planIgual') : t(dif > 0 ? 'planMas' : 'planMenos', { q: `<b>${dinero(Math.abs(dif))}</b>`, h: !dh ? t('mismasH') : (dh > 0 ? '+' : '−') + t('horasN', { n: h1(Math.abs(dh)) }) }) + (pierde ? '. ' + t('planFijo', { q: dinero(n.fijo) }) : nuevos.length ? '. ' + t('planSi', { a: nuevos.slice(0, 2).map(c => `${dia(new Date(2026, 1, 1 + +c[0]), 'long')} ${fr(C.FR[c[2]], 'E')}`).join(', ') + (nuevos.length > 2 ? '…' : '') }) : '')}</p></div>
    <div class="mapa"><div class="cuad7 gr7"><span></span>${Array.from({ length: 7 }, (_, i) => `<span>${dia(new Date(2026, 1, 2 + i), 'narrow')}</span>`).join('')}${C.FR.map((k, y) => `<span class="fl">${fr(k)}</span>${Array.from({ length: 7 }, (_, i) => { const w = dow(i), e = E[w][y], c = `${w}|${y}`; return `<button data-a="pon" data-v="${c}" class="f-${k}${us.includes(c) !== V.sel.includes(c) ? ' camb' : ''}" aria-pressed="${V.sel.includes(c)}" aria-label="${dia(new Date(2026, 1, 2 + i), 'long')}, ${fr(k)}"${e === null ? ' data-no' : ''}>${e === null ? '?' : (M[w][y].n >= 3 ? '' : '~') + enCelda(e)}</button>`; }).join('')}`).join('')}</div><p class="gr">${t('planA')} ${t('planDe', { d: nDias(S.dias.filter(d => d.fr).length) })}${S.fijo || S.fijoD || S.dias.some(d => d.otro) ? ' ' + t('horSinCuota') : ''}</p></div>
    <div class="camino"><div class="acc">${tope ? V.sel.length ? `<p class="tope">${t('planTope')}</p>` : '' : `<button class="pri" data-a="mejorplan">${t('planMejor')}</button>`}${igual ? '' : `<button class="lk" data-a="usual">${t('planUsual')}</button>`}</div></div></div>`;
  },
  // El resultado: cuánto dejó cada rato por hora y desde cuánto le conviene un pedido
  res() {
    const d = C.todos(S).find(x => x.f === V.f), L = C.ratos(S, V.f), hoyL = L.filter(x => x.hora !== undefined && !x.viejo), deHoy = hoyL.length > 1, c = d.fr && compara(deHoy ? hoyL : L), neto = dinero(d.neto), n = C.novedadRato(S, V.f), u = C.contraSiempre(S, V.f), pk = c ? c.a.k : d.fr && hoyL[0]?.k, pe = C.hayMinimo(S) && C.minimo(S, pk || undefined), ay = d.fr && C.todos(S).filter(x => x.f < d.f && x.fr).at(-1), cy = ay && compara(C.ratos(S, ay.f).filter(x => x.hora !== undefined && !x.viejo)), repite = c && u && (cy?.a.k === c.a.k && cy.b.k === c.b.k || Math.abs(u.dif) > c.dif); // si ayer ya dijo lo mismo, hoy cuenta otra cosa
    const masU = u && t(Math.abs(u.dif) <= u.base * .08 ? 'igualSiempre' : u.dif > 0 ? 'masSiempre' : 'menosSiempre', { a: cap(fr(u.k, 'E')), q: `<b>${dinero(Math.abs(u.dif))}</b>`, n: u.n });
    const fuerte = repite ? masU : !d.fr || !hoyL.length && !c ? d.min ? t('unaHora', { q: `<b>${dinero(d.real)}</b>` }) + (Math.round(d.hora) - Math.round(d.real) >= 1 ? ` <span class="gr2">${t('antesDe', { q: dinero(d.hora), a: falta2(d) })}</span>` : '') : t('deCada', { c: dinero(base100(), { ver: true }), q: `<b>${dinero(Math.max(0, d.parte) * base100(), { ver: true })}</b>` }) : (deHoy ? t(d.f === hoy() ? 'soloHoy' : 'eseDia') + ' ' : '') + (!c ? t('unRato', { a: fr(pk, 'E'), q: `<b>${dinero(hoyL[0].hora)}</b>` }) : c.dif < c.a.hora * .08 ? t(deHoy ? 'parejoH' : 'parejo') : t('valeMas', { a: fr(c.a.k, 'E'), b: fr(c.b.k, 'E'), q: `<b>${dinero(c.dif)}</b>` }));
    const poco = c && !repite && Math.min(c.a.n, c.b.n), unico = poco === 1 ? t(S.dias.filter(x => x.fr).length < 2 ? 'unDia' : deHoy ? 'pocas' : 'unaDe') : '';
    const luego = V.mov ? V.mov : unico ? unico : d.fr && Object.values(d.fr).some(q => q.x) ? t('mezclado') : n?.k === 'mejorRato' && !(repite && n.f === u.k) ? t(n.k, { q: porH(n.q), a: fr(n.f, 'E') }) : u && !repite && Math.abs(u.dif) > u.base * .08 ? masU : !d.fr ? S.dias.length < 3 && d.min ? t('separeA') : '' : !c ? C.porRato(S).filter(z => z.n).length > 1 && hoyL[0]?.n < 3 ? '' : t(hoyL[0]?.n > 2 ? 'soloUnoR' : 'otroRato', { q: porH(C.porRato(S, d.f).find(z => z.k === hoyL[0]?.k)?.hora || 0), a: fr(hoyL[0]?.k || 'd', 'D'), n: nDias(hoyL[0]?.n || 0) }) : poco && poco < C.VECES ? t('pocas') : '';
    const ln = C.exactas(d), D2 = n => dinero(n, { dec: true }), sale = ['gas', 'otro'].filter(k => ln[k]), aparta = ['moto', 'fijo'].filter(k => ln[k]), repa = d.gas >= .5 && Math.abs(d.gas - d.ech) >= .5, zg = repa && C.tanque(S)[S.dias.findIndex(x => x.f === d.f)], mano = Math.round((d.ent - sale.reduce((a, k) => a + ln[k], 0)) * 100) / 100;
    // primero lo que de verdad trae en la mano; debajo, lo que no se gastó hoy pero hay que guardar
    const fila = (a, b, n) => `<p><span>${a}${b ? ` <small>${b}</small>` : ''}</span><b class="n">${n}</b></p>`, cuenta = `${D2(d.ent)} ${sale.map(k => `<span class="hh">− ${t('sf_' + k, { q: D2(ln[k]) })}</span>${k === 'gas' && zg ? ` (${t(zg.ant >= .5 ? 'deLosQMas' : 'deLosQ', { q: dinero(S.dias[zg.pri].ech), r: dinero(zg.ant), n: nDias(zg.n) })})` : ''}`).join(' ')}`;
    const des = `<div class="hojita">${fila(t(!sale.length ? 'entro' : repa ? 'menosGas' : 'enMano'), sale.length ? cuenta : d.gas ? '' : t('sinGasC').replace(/^, /, ''), D2(sale.length ? mano : d.ent))}${aparta.map(k => fila(t('guarde_' + k), k === 'moto' ? t(d.mano ? 'kmEx' : 'kmEst', { n: km(d.km) }) : d.cuota && S.dias.length < 4 ? t('cuotaEntre', { q: dinero(d.cuota), n: nDias(Math.round(d.cuota / d.fijo)) }) : '', '−' + D2(ln[k]))).join('')}</div>`;
    const unica = d.fr && hoyL.length + L.filter(x => x.viejo).length < 2;
    return `<div class="vista resu${d.fr && (d.fijo || d.otro || !d.gas) ? ' larga' : ''}${d.fr ? unica ? ' entera unica' : '' : ' entera'} f-${d.fr ? C.FR.filter(k => d.fr[k]).at(-1) : 'd'}"><div class="cab"><b>${tituloDia(d)}</b><button class="lk" data-a="dia" data-v="${d.f}">${t('verGastos')}</button></div><div class="cielo"><output class="n gran lg" id="neto">${neto}</output>${d.ent ? des : `<p>${t('entro')}: ${dinero(d.ent)}</p>`}${d.fr && !unica ? '' : horizonte()}</div>
    <div class="camino">${d.fr ? `<p class="porh">${t(d.gas ? 'porRato' : 'porRatoSG')}${resta(d)}${deHoy && Math.round(d.hora) - Math.round(d.real) >= 1 ? `. <b class="hh">${t('conTodo', { q: dinero(d.real) })}</b>` : ''}</p>${colum(L, { anima: true })}` : ''}${d.neto < 0 && !d.fr ? '' : `<p class="fuerte">${fuerte.replace(/^./, x => x.toUpperCase())}</p>`}${luego ? `<p class="luego">${luego}</p>` : ''}
    ${pe && !V.mov ? pedidos(pe, pe.propio && pk) : ''}</div>
    <div class="acc fijo"><button class="pri" data-a="fin">${t('listo')}</button>${!S.fijo && !S.fijoD && S.dias.length <= 2 ? `<button class="lk" data-a="fijo">${t('sumarCuota')}</button>` : d.fr ? `<button class="lk" data-a="compratos">${t('mandarR')}</button>` : ''}</div></div>`;
  },
  // Desde cuánto conviene un pedido. Se mira antes de salir: aquí no hay nada que teclear en la calle
  minimo() {
    const K = C.porRato(S).filter(x => x.n >= C.PROBADO && x.hora > 0).map(x => x.k), H = K.length ? K : [undefined], F = H.map(k => C.minimo(S, k)).filter(Boolean), b = F[0].base, cp = S.oculto ? '···' : C.MONEDAS[S.moneda].s + (b.km >= 10 ? Math.round(b.km) : coma(b.km.toPrecision(2)));
    return `<div class="pag">${cabeza(t('minP'))}<p class="fr2">${t('minA')}</p><table class="tmin"><tr><th></th>${H.map(k => `<th class="f-${k || 'd'}">${k ? fr(k) : t('todoDia')}</th>`).join('')}</tr>${[2, 3, 5, 7, 10, 15].map(k => `<tr><td>${k} km<small>${t('minutos', { n: F[0](k).min })}</small></td>${F.map(f => `<td class="n">${dinero(f(k).q)}</td>`).join('')}</tr>`).join('')}</table>
    <div class="vuelta"><b>${t('qVacio')}</b><div class="op">${[0, 1].map(v => `<button data-a="vacio" data-v="${v}" aria-pressed="${!!v === !!S.vacio}">${t(v ? 'vacioSi' : 'vacioNo')}</button>`).join('')}</div></div><p class="nota">${t('minNo')}</p><h2>${t('minDe')}</h2><p>${t('minDeA', { k: cp })}${S.vacio ? ' ' + t('minVuelta') : ''}${S.dias.some(d => d.ech) ? '' : ' ' + t('minSinGas')}${S.kmSup ? ' ' + t('minKmSup') : ''}</p></div>`;
  },
  semana() {
    const f = hoy(), ini = C.mas(C.lunes(f), -7 * (V.a || 0)), w = C.semana(S, ini), T = C.todos(S), D = Array.from({ length: 7 }, (_, i) => { const x = C.mas(ini, i); return { f: x, d: T.find(q => q.f === x) }; });
    const todoYa = C.juntar(T.slice(-24)); // para un mes entero cuenta todo lo reciente, no solo esta semana
    const max = Math.max(1, ...D.map(x => x.d ? Math.max(x.d.ent, 1) : 0)), g = dinero(w.neto), mj = !V.a && C.mejorDia(S), mv = (V.a ? D.filter(x => x.d).at(-1)?.f || C.mas(ini, 6) : f).slice(0, 7), mes = C.juntar(T.filter(d => d.f.startsWith(mv))), hay = (V.a || 0) < 8 || S.dias.some(d => d.f < ini), cp = S.oculto ? null : C.contraPasada(S, ini, S.dias.some(x => x.f === f) ? f : C.mas(f, -1)), ph = C.porHorario(S, ini, C.mas(ini, 6)), bo = C.bomba(S, ini, C.mas(ini, 6)), bs = !V.a && bo.queda >= 1 && bo.echo - w.gas >= 1.5 ? t('enTanque', { q: dinero(bo.echo), r: dinero(bo.queda) }) : '', sg = w.gas >= .5 ? D.filter(x => x.d && x.d.gas < .5).length : 0;
    return `<div class="pag"><div class="cab"><b>${V.a ? V.a === 1 ? t('sem1') : t('semDe', { d: fechaC(C.aFecha(ini)) }) : t('sem0')}</b><button class="bic" data-a="sem" data-v="1" aria-label="${t('atras')}" ${hay ? '' : 'disabled style="opacity:.25"'}>${I.atras}</button><button class="bic" data-a="sem" data-v="-1" aria-label="${t('sig')}" ${V.a ? '' : 'disabled style="opacity:.25"'}>${I.sig}</button></div>
    ${w.n ? `<output class="n tot${largo(g)}" style="display:block">${g}</output><p>${t('deEntro', { q: dinero(w.ent) })}${w.gas >= .5 ? '' : t('sinGasC')}</p>${sg ? `<p>${t('sinGasH', { n: nDias(sg) })}</p>` : ''}<p>${nDias(w.n)}${w.min ? `, ${t('horasN', { n: h1(w.min / 60) })}. ${horaDe(w, 'b')}${T.some(x => x.f >= ini && x.f <= C.mas(ini, 6) && !x.min) && Math.round(w.hora) - Math.round(w.real) < 1 ? t('conHoras') : ''}` : ''}</p>${cp === null ? '' : `<p>${t(V.a ? cp >= 0 ? 'masSemC' : 'menosSemC' : cp >= 0 ? 'masSem' : 'menosSem', { q: dinero(Math.abs(cp)) })}</p>`}` : `<p class="gr" style="margin-bottom:12px">${t(V.a ? 'vacia' : 'vaciaYa')}</p>${!V.a && C.semana(S, C.mas(ini, -7)).n ? `<button class="reng" data-a="sem" data-v="1"><span>${t('sem1')}</span><span class="n">${dinero(C.semana(S, C.mas(ini, -7)).neto)}</span></button>` : ''}`}
    ${w.min && !V.a ? `<button class="reng otr" data-a="otra"><span>${S.otra && !S.oculto ? contraOtra(S.otraMes ? todoYa : w) + ((S.otraMes ? todoYa : w).n < 3 ? ` <small>${t('conPocos', { n: nDias((S.otraMes ? todoYa : w).n) })}</small>` : '') : t('otraT')}</span><u>${t(S.otra ? 'cambiaM' : 'comparar')}</u></button>` : ''}
    <div class="cols">${D.map(({ f: x, d }) => { const c = d ? Math.min(d.costo, d.ent) : 0; return `<button data-a="${d ? 'dia' : x <= f ? 'nuevo' : ''}" data-v="${x}" class="${x === f ? 'hoy' : ''}" aria-label="${fechaT(C.aFecha(x))}${d ? ', ' + dinero(d.neto) : ''}">${d ? `<em class="n${d.neto < 0 ? ' mal' : ''}">${S.oculto ? '' : corto(d.neto)}</em>${mezcla(d).map(([k, p]) => `<i class="f-${k}" style="height:${(d.neto < 0 ? 0 : Math.max(0, d.ent - c) / max * 140 * p).toFixed(1)}px"></i>`).join('')}<i class="gx${d.neto < 0 ? ' mal' : ''}" style="height:${d.neto < 0 ? 8 : Math.max(3, c / max * 140)}px"></i>` : x <= f ? `<em class="masd">${borradores()[x] ? '…' : S.libres[x] ? '–' : '+'}</em>` + '<i class="vac"></i>' : '<i class="vac"></i>'}<span>${dia(C.aFecha(x)).replace('.', '')}</span></button>`; }).join('')}</div>
    ${masDejo(D.map(x => x.d).filter(Boolean))}
    ${S.dias.length ? `<button class="reng" data-a="mes" data-v="${mv}" style="margin-top:20px"><span>${esc(cap(mesT(C.aFecha(mv + '-15'))))}<small><u>${t('verMes')}</u></small></span><span class="n">${dinero(mes.neto)}</span></button>` : ''}
    ${bs ? `<p class="nota">${bs}</p>` : ''}
    ${ph.F.length ? `<div class="hors"><h2>${t('cadaHor')}</h2>${w.fijo + w.otro >= 1 ? `<p class="nota arr">${t('horNoLleva', { q: dinero(w.fijo + w.otro), a: falta2(w) })}</p>` : ''}${ph.F.map(x => `<div><i class="f-${x.k}"></i><span>${fr(x.k)}<small>${t('horasN', { n: hm(x.min) })}, ${nDias(x.n)}</small></span><b class="n">${dinero(x.hora)}</b><small>${t('porHs', { q: '' }).trim()}</small></div>`).join('')}<div class="gt"><i class="gx"></i><span>${t('gastos')}<small>${enQueFue(w)}</small></span><b class="n">${dinero(w.costo)}</b></div></div>${ph.resto ? `<p class="nota" style="margin-top:8px">${t('sinHor', { n: nDias(ph.resto) })}</p>` : ''}` : w.n ? `<div class="ley"><span class="sinh">${t('quedo')} <b class="n">${dinero(w.neto)}</b></span><span>${t('gastos')} <b class="n">${dinero(w.costo)}</b></span></div>${w.costo ? `<p class="nota arr">${t('gastos')}: ${enQueFue(w)}</p>` : ''}` : ''}
    ${V.a ? '' : S.meta ? `<button class="reng" data-a="meta" style="display:block;margin-top:20px"><span class="mtl"><b>${t('meta')}</b><u>${t('cambiaM')}</u></span><div class="barra b2"><i style="width:${Math.min(100, Math.max(0, w.neto / S.meta * 100))}%"></i></div><small>${S.oculto ? '' : w.neto >= S.meta ? t('cumplida', { m: dinero(S.meta) }) : t('faltan', { q: dinero(S.meta - w.neto), m: dinero(S.meta) })}</small></button>` : S.dias.length ? `<button class="reng" data-a="meta" style="margin-top:20px"><span>${t('meta')}</span><u>${t('ponerMeta')}</u></button>` : ''}
    ${mj ? `<div class="reng"><span>${esc(cap(t('mejor', { a: diaPl(mj.mejor.dia), b: diaPl(mj.peor.dia), q: dinero(mj.mejor.hora), r: dinero(mj.peor.hora) })))}</span></div>` : ''}
    ${w.n >= 2 && w.parte > 0 ? `<button class="sec" data-a="compartir" style="margin-top:20px">${t('compartir')}</button><p class="nota" style="margin-top:8px">${t('sinMontos')}</p>` : ''}
    <button class="lk" data-a="qdia" style="margin-top:12px">${t('apuntarOtro')}</button></div>${nav('semana')}`;
  },
  // El mes: un calendario donde cada día es un cuadrito de cielo y camino
  mes() {
    const m = V.m, f = hoy(), L = C.delMes(S, m), j = C.totalMes(S, m, f), ln = C.lineas(j), g = dinero(j.neto), p1 = C.aFecha(m + '-01'), hueco = (p1.getDay() + 6) % 7, N = new Date(p1.getFullYear(), p1.getMonth() + 1, 0).getDate(), cm = S.oculto ? null : C.contraMes(S, m, f), bo = C.bomba(S, m, m + '-99'), ant = C.otroMes(m, -1);
    const G = [['gas', 'gas'], ['moto', 'motoC'], ['fijo', 'fijoC'], ['otro', 'otroC']].filter(([k]) => j[k] >= .5).sort((a, b) => j[b[0]] - j[a[0]]), gt = G.reduce((a, [k]) => a + ln[k], 0) || 1, rec = L.length >= 5 && [...L].sort((a, b) => b.neto - a.neto)[0];
    const ms = Array.from({ length: 6 }, (_, i) => C.otroMes(m, i - 5)).map(x => ({ x, n: C.totalMes(S, x, f).neto })).filter((x, i, A) => A.slice(0, i + 1).some(y => y.n)), mm = Math.max(1, ...ms.map(x => x.n)), nom = x => cap(mesT(C.aFecha(x + '-01')));
    return `<div class="pag">${cabeza(nom(m) + (m.slice(0, 4) === f.slice(0, 4) ? '' : ' ' + m.slice(0, 4)))}<div class="mesn"><button class="bic" data-a="otromes" data-v="-1" aria-label="${nom(ant)}" ${m > C.otroMes(f.slice(0, 7), -2) || S.dias.some(d => d.f < m) ? '' : 'disabled style="opacity:.25"'}>${I.atras}</button><button class="bic" data-a="otromes" data-v="1" aria-label="${nom(C.otroMes(m, 1))}" ${m < f.slice(0, 7) ? '' : 'disabled style="opacity:.25"'}>${I.sig}</button></div>
    ${j.n ? `<output class="n tot${largo(g)}" style="display:block">${g}</output><p>${t('deEntro', { q: dinero(j.ent) })}. ${nDias(j.n)}</p>${cm ? `<p><b>${t(cm.dif >= 0 ? 'masMes' : 'menosMes', { q: dinero(Math.abs(cm.dif)), m: mesT(C.aFecha(ant + '-01')) })}</b>${cm.parcial ? ' ' + t('mismoDia') : ''}</p>` : ''}` : `<p class="gr">${t('mesVacio')}</p>`}
    ${L.length && m === f.slice(0, 7) && j.falta >= 1 ? `<p>${t('cuotaRestan', { q: dinero(j.cuota), a: dinero(j.cuota - j.falta), n: nDias(L.filter(d => d.cuota).length) })}</p>` : ''}
    ${ln.gas && L.some(d => d.gas < .5) ? `<p>${t('sinGasH', { n: nDias(L.filter(d => d.gas < .5).length) })}</p>` : ''}
    <div class="cal">${Array.from({ length: 7 }, (_, i) => `<span>${dia(new Date(2026, 1, 2 + i), 'narrow')}</span>`).join('')}${'<i></i>'.repeat(hueco)}${Array.from({ length: N }, (_, i) => { const x = `${m}-${String(i + 1).padStart(2, '0')}`, d = L.find(q => q.f === x); return `<button data-a="${d ? 'dia' : x <= f ? 'nuevo' : ''}" data-v="${x}" ${x > f ? 'disabled' : ''} class="${d ? 'si' : ''}${x === f ? ' hoy' : ''}" aria-label="${fechaT(C.aFecha(x))}${d ? ', ' + dinero(d.neto) : ''}"><small>${i + 1}</small>${d ? `<b class="n${d.neto < 0 ? ' mal' : ''}">${S.oculto ? '·' : corto(d.neto)}</b><u>${mezcla(d).map(([k, p]) => `<i class="f-${k}" style="flex-grow:${p.toFixed(3)}"></i>`).join('')}</u>` : x <= f && (borradores()[x] || S.libres[x]) ? `<b class="n">${borradores()[x] ? '…' : '–'}</b>` : ''}</button>`; }).join('')}</div>
    ${L.length ? `<p class="nota" style="margin-top:8px">${t('calA')}</p>` : ''}
    ${G.length ? `${bo.queda >= 1 && m === f.slice(0, 7) ? `<p class="nota">${t(ln.gas + bo.queda - bo.echo >= 1.5 ? 'enTanqueA' : 'enTanque', { a: dinero(ln.gas + bo.queda - bo.echo), q: dinero(bo.echo), r: dinero(Math.abs(bo.echo - ln.gas - bo.queda) < 1.5 ? bo.echo - ln.gas : bo.queda) })}</p>` : ''}<h2>${t('enQue')}</h2><div class="parte">${G.map(([k]) => `<i class="g-${k}" style="flex-grow:${(ln[k] / gt).toFixed(3)}"></i>`).join('')}</div>${G.map(([k, x]) => `<div class="gst"><i class="g-${k}"></i><span>${t(x)}${k === 'fijo' && j.cuota ? `<small>${m === f.slice(0, 7) ? t('cuotaVa', { q: dinero(j.cuota) }) : j.falta >= 1 ? t('cuotaFalta', { q: dinero(j.cuota), r: dinero(j.falta) }) : ''}</small>` : k === 'moto' && S.piezas.every(p => !p.propio) ? `<small>${t('estimado')}</small>` : k === 'otro' && deQue(L) ? `<small>${deQue(L)}</small>` : ''}</span><span class="n">${dinero(ln[k])}</span></div>`).join('')}` : ''}
    ${rec ? `<button class="reng" data-a="dia" data-v="${rec.f}" style="margin-top:16px"><span>${t('mejorMes')}<small>${esc(fechaT(C.aFecha(rec.f)))}</small></span><span class="n">${dinero(rec.neto)}</span></button>` : ''}
    ${ms.length > 1 ? `<h2>${t('porMes')}</h2><div class="cols meses" style="grid-template-columns:repeat(${ms.length},1fr)">${ms.map(({ x, n }) => `<button data-a="mes" data-v="${x}" class="${x === m ? 'hoy' : ''}"><em class="n">${S.oculto ? '' : corto(n)}</em><i style="height:${Math.max(2, n / mm * 90)}px"></i><span>${C.aFecha(x + '-01').toLocaleDateString(S.idioma, { month: 'short' }).replace('.', '')}</span></button>`).join('')}</div>` : ''}</div>`;
  },
  moto() {
    const sabe = p => p.desde > 0 || p.km0 !== 0, chica = C.MONEDAS[S.moneda].f < .3, ju = C.juntado(S), L = S.piezas.map(p => ({ p, sabe: sabe(p), ...C.pieza(S, p), apartado: ju.de[p.id] })).sort((a, b) => b.sabe - a.sabe || a.dias - b.dias), q = dinero(ju.total);
    return `<div class="pag"><div class="cab"><b>${t('apartado')}</b></div><output class="n tot${largo(q)}" style="display:block">${q}</output><p class="gr" style="margin-bottom:20px"${!C.porKm(S) && !ju.total ? ' hidden' : ''}>${S.dias.length ? t('desdeEl', { d: fechaC(C.aFecha(S.dias[0].f)) }) + ' ' : ''}${t('apartadoA')}</p>${!C.porKm(S) ? `<p class="pista">${t('sinPiezas')}</p>` : L.some(x => !x.sabe) ? `<p class="pista">${t('cuandoFue')}</p>` : ''}
    ${L.map(({ p, sabe, parte, dias, apartado }) => `<button class="reng pz${dias || !sabe ? '' : ' ya'}" data-a="pieza" data-v="${p.id}"><span><b>${t(p.id)}</b>${sabe ? `<div class="barra"><i style="width:${(parte * 100).toFixed(1)}%"></i></div><small>${dias ? enDias(dias) : t('yaToca')}</small>` : ''}</span><span class="n">${dinero(apartado, { dec: apartado < 20 && chica })}<small>${t(p.propio ? 'cuesta' : 'cuestaEj', { q: dinero(p.costo) })}</small></span>${I.sig}</button>`).join('')}
    ${gasto()}
    <button class="reng" data-a="kmdia"><span>${t('kmDia')}${!S.kmOk || S.kmSup || S.km === 100 && S.kmH === 8 ? `<small>${t('kmSup')}</small>` : `<small>${t('kmEn', { h: h1(S.kmH) })}</small>`}</span><span class="n">${km(S.km)}</span></button>
    <button class="reng" data-a="fijo"><span>${t(S.fijoD ? 'cuotaD' : 'cuota')}</span>${S.fijo || S.fijoD ? `<span class="n">${dinero(S.fijo || S.fijoD, { dec: true })}</span>` : `<u>${t('agregar')}</u>`}</button>${S.fijo ? `<button class="reng" data-a="diasmes"><span>${t('diasMesT')}<small>${t('diasMesA')}</small></span><span class="n">${C.diasCuota(S, hoy())}</span></button>${C.conCuota(S).length ? `<button class="reng" data-a="pasacuota"><span><small>${avisoCuota()}</small></span><u>${t('cambiarlos')}</u></button>` : ''}` : ''}<p class="nota">${t('intervalo')}</p></div>${nav('moto')}`;
  },
  pieza() {
    const p = S.piezas.find(q => q.id === V.id), x = { ...C.pieza(S, p), apartado: C.juntado(S).de[p.id] }, c = S.cambios.filter(q => q.id === p.id).slice(0, 5), f = (k, l, v, n = '') => `<button class="reng" data-a="edit" data-v="${k}"><span>${t(l)}${n ? `<small>${n}</small>` : ''}</span><span class="n">${v}</span></button>`;
    return `<div class="pag">${cabeza(t(p.id))}<p class="gr">${t('toca')}</p><output class="n tot${largo(dinero(x.apartado))}" style="display:block">${dinero(x.apartado)}</output>${p.desde > 0 || p.km0 !== 0 ? `<p>${t(x.aprox ? 'kmDeE' : 'kmDe', { a: km(x.km), b: km(p.cada) })}. ${x.dias ? enDias(x.dias) : t('yaToca')}.</p><div class="barra" style="margin:16px 0 20px"><i style="width:${x.parte * 100}%"></i></div>` : `<p style="margin:0 0 20px">${x.km > p.cada ? t('cuandoPasa', { a: km(x.km), b: km(p.cada) }) : t('cuandoA')}</p>`}
    <button class="pri" data-a="cambie">${t('yaCambie')}</button><div style="height:20px"></div>${f('costo', 'precio', dinero(p.costo, { dec: true }), p.propio ? '' : t('ejemplo'))}${f('cada', 'cada', km(p.cada))}${p.desde > 0 || p.km0 !== 0 ? f('km0', 'lleva', km(x.km)) : `<button class="reng" data-a="edit" data-v="km0"><span>${t('lleva')}</span><u>${t('agregar')}</u></button><button class="reng" data-a="hace"><span>${t('sinKm')}</span><u>${t('porSemanas')}</u></button>`}${c.map((q, i) => `<div class="reng"><span>${t('cambioEl', { d: fechaC(C.aFecha(q.f)) })}<small>${t('cubierto', { a: dinero(q.apartado), b: dinero(q.costo) })}</small></span>${!i && q.de ? `<button class="lk" data-a="quitacambio">${t('borrarNum')}</button>` : ''}</div>`).join('')}</div>`;
  },
  num() { return `<div class="flujo hora-${cielo(horaYa())}">${cabeza(V.tit || '')}<div class="preg"><h1>${t(V.q === 'qFijo' && V.por ? 'qFijoD' : V.q)}</h1>${V.nota ? `<p>${t(V.q === 'qOtra' ? ['qOtraA', 'qOtraD', 'qOtraM'][V.por] : V.q === 'qFijo' && V.por ? 'qFijoDA' : V.nota)}</p>` : ''}${V.q === 'qOtra' || V.q === 'qFijo' ? `<div class="op ques">${(V.q === 'qFijo' ? [0, 1] : [0, 1, 2]).map(v => `<button data-a="otrapor" data-v="${v}" aria-pressed="${v === V.por}">${t((V.q === 'qFijo' ? ['alMes', 'alDia'] : ['laHora', 'alDia', 'alMes'])[v])}</button>`).join('')}</div>` : ''}${cifra(V.txt, V.un)}</div>${teclas(t(sigueDias() ? 'sig' : 'guardar'), 'numok')}</div>`; },
  dia() {
    const d = C.todos(S).find(x => x.f === V.f); if (!d) return V = { p: 'semana' }, P.semana();
    return cuadro(d, { titulo: tituloDia(d), cab: cabeza(fechaT(C.aFecha(d.f))), pie: pieDia(d) + (d.fr ? `<div class="detr">${C.FR.filter(k => d.fr[k]).map(k => `<button data-a="ratode" data-v="${k}"><span>${fr(k)}, ${t('horasN', { n: hm(d.fr[k].min) })}</span><b class="n">${dinero(d.fr[k].e, { dec: true })}</b></button>`).join('')}</div>` : ''), abajo: `<div class="pie" style="padding-bottom:calc(12px + var(--sab))"><button class="pri" data-a="corregir">${t(borradores()[d.f] ? 'terminarDia' : 'corregir')}</button><button class="lk${V.seguro ? ' rojo2' : ''}" data-a="borrar" style="width:100%;text-align:center">${t(V.seguro ? 'borrarSi' : 'borrar')}</button></div>` });
  },
  qdia() { return `<div class="pag">${cabeza(t('apuntarOtro'))}<h1 style="font-size:30px">${t('qDia')}</h1><input type="date" id="fecha" max="${hoy()}" value="${V.fd || (V.vuelve?.p === 'semana' && V.vuelve.a ? C.mas(C.lunes(hoy()), -7 * V.vuelve.a + 6) : C.mas(hoy(), -1))}" aria-label="${t('qDia')}"><button class="pri" data-a="nuevafecha" style="margin-top:16px">${t('sig')}</button></div>`; },
  todo() {
    return `<div class="pag">${cabeza(t('borrarTodo'))}<p class="frase" style="margin:12px 0 14px">${t('borrarTodoQ')}</p><p style="margin-bottom:26px">${t('borrarTodoA', { n: nDias(S.dias.length) })}</p>
    <button class="sec" data-a="copia">${t('copia')}</button><button class="pri rojo" data-a="siborrar" style="margin-top:12px">${t('siBorrar')}</button><button class="lk" data-a="volver" style="width:100%;text-align:center;margin-top:8px">${t('noBorrar')}</button></div>`;
  },
  ajustes() {
    const op = (k, L, v) => `<div class="op">${L.map(([x, n]) => `<button data-a="${k}" data-v="${x}" aria-pressed="${x === v}">${n}</button>`).join('')}</div>`;
    return `<div class="pag">${cabeza(t('ajustes'))}<h2 style="margin-top:8px">${t('idioma')}</h2>${op('idioma', Object.entries(IDIOMAS), S.idioma)}
    <label class="reng" style="margin-top:24px"><span>${t('moneda')}</span><select id="moneda">${Object.entries(C.MONEDAS).map(([k, m]) => `<option value="${k}"${k === S.moneda ? ' selected' : ''}>${m.s} ${k}</option>`).join('')}</select></label>
    <button class="reng" data-a="fijo"><span>${t(S.fijoD ? 'cuotaD' : 'cuota')}</span>${S.fijo || S.fijoD ? `<span class="n">${dinero(S.fijo || S.fijoD, { dec: true })}</span>` : I.sig}</button>
    ${[['hoja', 'hoja'], ['copia', 'copia'], ['traer', 'traer'], ['verintro', 'verIntro'], ['privacidad', 'politica']].map(([a, k]) => `<button class="reng" data-a="${a}"><span>${t(k)}</span>${I.sig}</button>`).join('')}<input type="file" id="arch" accept=".json,application/json" hidden><p class="nota">${t('privado')}</p>
    ${S.dias.length ? `<button class="reng peli" data-a="todo"><span>${t('borrarTodo')}</span></button>` : ''}
    <details class="nota"><summary>${t('creditos')}</summary><p>Sofia Sans, Sofia Sans Extra Condensed © The Sofia Sans Project Authors, SIL OFL 1.1.<br>Phosphor Icons © 2023 Phosphor Icons, MIT.<br>Capacitor © Drifty Co., MIT.</p></details></div>`;
  },
};
const enDias = n => cap(t(n === 1 ? 'enDia1' : 'enDias', { n }));
const cap = x => x[0].toUpperCase() + x.slice(1);
function pintar() {
  if (V.p === 'hoy' && !S.dias.length) V = S.visto ? { ...flujoDe(hoy()), primero: true } : { p: 'intro', i: 0 }; // sin nada apuntado, la app abre en la primera pregunta
  const av = $('#aviso'); if (av.className) av.className = 'ab' + (arriba() ? ' alto' : '');
  const y = V.y || 0; app.innerHTML = P[V.p](); const s = app.querySelector('.pag'); if (s) s.scrollTop = y; app.querySelector('.bandas .act')?.scrollIntoView({ block: 'nearest' }); // con letra grande, el horario abierto queda a la vista
  const c = V.p === 'hoy' || V.p === 'res' || V.p === 'dia' || V.p === 'postal' || V.p === 'intro' ? getComputedStyle($('.vista')).getPropertyValue('--cielo').trim() : '#FFFFFF'; $('meta[name=theme-color]')?.setAttribute('content', c); anotar();
}

// ---- apuntar un día ----
const QUE = ['comida', 'moto', 'parqueo', 'otro'], deQue = L => QUE.filter(k => L.some(d => d.que?.includes(k))).map(k => t('que_' + k)).join(', ');
const campoYa = () => V.sub ? [V.x, V.sub + 'T'] : V.x.a === 'gas' ? [V.x, 'echT'] : [V.x.fr[V.x.a], 't'];
const libre = x => x.f !== hoy() && S.dias.length > 0 && !S.dias.some(d => d.f === x.f) && !escrito(); // un día pasado del que todavía no hay nada
const falTot = x => !x.junto && x.tot1 ? Math.round((x.tot1 - C.FR.reduce((a, k) => a + C.sumar(x.fr[k].t), 0)) * 100) / 100 : 0; // separó un total: cuánto falta por poner en los horarios
const kmX = x => { const min = filas(x).reduce((a, k) => a + (x.fr[k].t ? x.fr[k].min : 0), 0), d = S.dias.find(q => q.f === x.f); return x.km || (d?.km && d.min === min ? d.km : C.kmDe(S, min)); }; // mientras no cambien las horas, el día conserva sus km
const filas = x => x.junto ? ['tot'] : C.FR;
// A dónde lleva el botón: el próximo rato de siempre que falte, luego la gasolina, y al final guarda
const EMPIEZA = { m: 0, d: 11, t: 15, n: 18 }; // un horario que todavía no llega no se ofrece
function siguiente() { const x = V.x, i = C.FR.indexOf(x.a); return x.a === 'gas' ? null : x.junto ? 'gas' : C.FR.find((k, j) => j > i && x.usual.includes(k) && !x.fr[k].t && !(x.f === hoy() && horaYa() < EMPIEZA[k])) || 'gas'; }
const aCambiar = (f, sub) => { empezar(f); if (V.p !== 'flujo') return; V.x.a = 'gas'; V.x.limpio = !!V.x.echT; if (sub) { A.sub(sub); V.directo = true; } else pintar(); }; // vino a cambiar una sola cosa: al terminar se guarda, sin pasar por la hoja
function empezar(f, sigue) {
  const z = borrador(f); if (z) { const { dejado, sub, cierra, h, ...y } = z, v = flujoDe(f), antes = { ...V }; ir({ ...v, x: { ...v.x, ...y }, vuelve: antes, retomo: true }); return; }
  const v = flujoDe(f), x = v.x; if (sigue && !x.junto && S.dias.some(d => d.f === f)) { x.sigue = true; x.habia = C.FR.filter(k => x.fr[k].t); x.base = Object.fromEntries(x.habia.map(k => [k, x.fr[k].t])); x.usual = []; x.a = null; /* lo elige la persona: si no, lo de la noche acaba en la tarde */ }
  if (S.quitados[f]) $('#aviso').className = ''; ir({ ...v, vuelve: { ...V } });
}
// Lo borrado se guarda un tiempo: al tocar ese día otra vez, se puede recuperar
const devolver = L => { for (const { medias, ...d } of L) { if (medias) try { localStorage.setItem(BORRADOR, JSON.stringify({ ...borradores(), [d.f]: medias })); } catch { } if (!S.dias.some(q => q.f === d.f)) S.dias.push(d); delete S.quitados[d.f]; } S.dias.sort((a, b) => a.f < b.f ? -1 : 1); for (const d of L) C.ajustarCuota(S, d.f.slice(0, 7)); guardar(); };
const avisoCuota = f => { const L = C.conCuota(S, f), Q = [...new Set(L.map(d => d.cuota))]; return t(Q.length > 1 ? 'cuotasViejas' : 'cuotaVieja', { n: nDias(L.length), q: dinero(Q[0]) }); };
// La app de reparto enseña el total del día. Si ya apuntó otro rato, se le puede quitar en vez de hacer la resta de memoria
const medios = x => { const i = Math.max(...x.habia.map(k => C.FR.indexOf(k))); return C.FR.filter((k, j) => j > i && j < C.FR.indexOf(V.duda || x.a) && !x.fr[k].t); };
// Si a lo que ya había le escribió otra cantidad, esto es solo lo nuevo
const nuevoDe = (x, k) => { const b = x.base?.[k], v = x.fr[k]?.t; return b && v.startsWith(b + '+') && C.sumar(v.slice(b.length + 1)) ? v.slice(b.length + 1) : ''; };
const otros = x => x.junto || !C.FR.includes(x.a) ? 0 : C.FR.reduce((a, k) => a + (k === x.a ? 0 : C.sumar(x.fr[k].t)), 0);
function flujoDe(f) {
  const d = S.dias.find(q => q.f === f), H = {}, ult = S.dias.at(-1)?.fr, usual = !d && ult ? C.FR.filter(k => ult[k]) : [], junto = d ? !d.fr : S.dias.length > 0 && S.dias.slice(-2).every(q => !q.fr) && !(f === hoy() && horaYa() < 17), // quien solo sabe el total y abre antes de la noche está apuntando lo que lleva: se le pregunta de qué horario
     x = { f, usual, junto, fr: {}, echT: d?.ech ? String(d.ech) : '', dura: d?.ech ? d.dura : 0, otroT: d?.otro ? String(d.otro) : '', kmT: '', km: d?.mano ? d.km : 0 }; // si los km se calcularon por horas, se vuelven a calcular al sumar otro rato
  for (const q of S.dias) if (q.fr) for (const k in q.fr) H[k] = q.fr[k].min; else H.tot = q.min;
  for (const k of C.FR) { const q = d?.fr?.[k]; x.fr[k] = { t: q ? q.t && C.sumar(q.t) === q.e ? q.t : String(q.e) : '', min: q ? q.min : H[k] || 0, prev: !q, limpio: !!q, x: q?.x }; }
  x.fr.tot = { t: junto && d ? String(d.ent) : '', min: junto && d ? d.min : H.tot || 0, nose: junto && d ? !d.min : H.tot === 0, prev: !d, limpio: junto && !!d };
  x.a = junto ? 'tot' : d ? C.FR.find(k => x.fr[k].t) : usual[0] || null; x.ini = firma(x); x.tot0 = x.fr.tot.t; x.que = d?.que || []; x.yaEch = !!x.echT; x.yaOtro = !!x.otroT; return { p: 'flujo', x };
}
// Después de guardar o borrar se vuelve a donde estaba: el mismo mes, o la semana de ese día
function deDonde(f) { let o = V.vuelve; while (o && !['mes', 'semana', 'hoy'].includes(o.p)) o = o.vuelve; return o?.p === 'mes' ? o : f === hoy() && o?.p !== 'semana' ? { p: 'hoy' } : { p: 'semana', a: Math.round((C.aFecha(C.lunes(hoy())) - C.aFecha(C.lunes(f))) / 6048e5) }; }
function cerrarDia() {
  tirar(V.x.f); callar(); if (V.primero) saltar ? empuja = true : history.pushState(1, ''); // el primer resultado también tiene a dónde volver
  const x = V.x, L = filas(x).filter(k => x.fr[k].t), ech = C.sumar(x.echT), z = x.fr.tot, F = L.reduce((r, k) => { const q = x.fr[k], w = { ...r, [k]: { e: C.sumar(q.t), min: q.min, ...(/\+\d/.test(q.t) && !q.medio ? { t: q.t } : {}), ...(q.x ? { x: 1 } : {}) } }; return q.medio?.length ? C.repartir(w, k, q.medio, q.medioMin) : w; }, {}), v = S.dias.find(d => d.f === x.f);
  const antes = Object.fromEntries(C.todos(S).map(d => [d.f, d.neto])), viejo = v && JSON.stringify(v);
  S.junto = x.junto; C.apuntar(S, { f: x.f, ...(x.junto ? { ent: C.sumar(z.t), min: z.min, fin: v?.fin } : { fr: F }), ech, dura: x.dura || C.sugerirDura(S, ech, x.f), km: kmX(x), mano: !!x.km, que: x.que, otro: C.sumar(x.otroT) }, { ahora: v?.t || Date.now() });
  if (x.km && S.dias.length === 1 && S.dias[0].min) { S.km = x.km; S.kmH = S.dias[0].min / 60; } delete S.quitados[x.f]; // con un solo día, lo normal es lo de ese día completo
  guardar(); V = { p: 'res', desde: toque, f: x.f, sig: deDonde(x.f), antes: viejo && viejo !== JSON.stringify(S.dias.find(d => d.f === x.f)) ? viejo : '' }; const mov = C.todos(S).filter(d => d.f !== x.f && Math.abs(d.neto - antes[d.f]) >= 2); if (mov.length && !S.oculto) { V.mov = t(mov.length === 1 ? 'movio1' : 'movioN', { d: dia(C.aFecha(mov[0].f), 'long'), q: dinero(mov[0].neto), n: mov.length > 3 ? t('otrosN', { n: mov.length }) : mov.map(d => dia(C.aFecha(d.f), 'long')).join(', ').replace(/, (?=[^,]*$)/, t('yLista')) }); } pintar(); contar(x.f);
}
// Las cifras ruedan de lo que entró a lo que quedó mientras sube el camino
function contar(f) {
  const d = C.todos(S).find(x => x.f === f), o = $('#neto'); if (S.oculto || d.neto < 0 || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const fin = o.textContent; o.setAttribute('aria-label', fin); o.innerHTML = odometro(fin, dinero(d.ent)); setTimeout(() => { if (o.isConnected) o.textContent = fin; }, 2100);
}
// Después del monto del mes viene otra pregunta: entre cuántos días
const sigueDias = () => V.q === 'qFijo' && !V.por && C.sumar(V.txt) > 0 && (!S.diasMes || V.vuelve?.p === 'ajustes');
function pedirNum(q, txt, ok, o = {}) { ir({ p: 'num', q, txt: txt ? String(txt) : '', limpio: true, ini: txt, ok, vuelve: { ...V }, ...o }); }

// El número corre de lo que había a lo nuevo
function subeA(de, a) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || S.oculto || Math.abs(a - de) < 1) return; const e = $('#neto'), t0 = performance.now();
  const paso = z => { const q = Math.min(1, (z - t0) / 700); if (!e.isConnected) return; e.textContent = dinero(de + (a - de) * (1 - (1 - q) ** 3)); if (q < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso);
}

// ---- imagen para compartir ----
async function imagen() {
  await document.fonts.load('700 100px Alta'); await document.fonts.load('600 40px Sofia');
  const ini = C.mas(C.lunes(hoy()), -7 * (V.a || 0)), w = C.semana(S, ini), W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const base = base100(), q = Math.max(1, Math.round(w.parte * base)), y = Math.round(H * Math.min(.86, Math.max(.52, w.parte))), h = C.horaFin(S), noche = cielo(h) === 'noche';
  g.fillStyle = { dia: '#A9D6E5', tarde: '#F0B79A', noche: '#22344F' }[cielo(h)]; g.fillRect(0, 0, W, H); { const e = 2.9; g.save(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); g.translate(0, y - 160 * e); g.scale(e, e); g.fillStyle = noche ? '#fff' : '#16191C'; trazos.forEach((d, i) => { g.globalAlpha = i ? .17 : .1; g.fill(new Path2D(d)); }); g.restore(); } g.fillStyle = '#25292D'; g.fillRect(0, y, W, H - y); g.fillStyle = '#16191C'; g.fillRect(0, y, W, 8);
  g.fillStyle = noche ? '#fff' : '#16191C'; const K = '"Noto Sans KR",sans-serif'; g.font = `600 54px Sofia,${K}`; g.fillText(t('cien', { c: dinero(base, { ver: true }) }), 72, 140);
  g.font = `760 420px Alta,${K}`; g.fillText(dinero(q, { ver: true }), 60, 480); lienzoMoto(g, W - 72 - 130 * 2.2, y, 2.2, noche ? '#fff' : '#16191C');
  g.fillStyle = '#fff'; g.font = `500 40px Sofia,${K}`; g.fillText(t('cienPie'), 72, y + 86); for (let x = 0; x < W; x += 140) g.fillRect(x, H - 92, 70, 6); g.font = `700 34px Sofia,${K}`; g.fillText('Me Quedó', 72, H - 34);
  return c.toDataURL('image/png');
}

// Sin cantidades: solo cuánto vale un rato frente a otro
async function imagenRatos(f) {
  await document.fonts.load('700 100px Alta'); await document.fonts.load('600 40px Sofia');
  const L = C.ratos(S, f).filter(x => x.hora !== undefined), c = compara(L), W = 1080, H = 1350, y = 1120, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), K = '"Noto Sans KR",sans-serif', mx = Math.max(1, ...L.map(x => x.hora)), w = (W - 144 + 24) / L.length;
  g.fillStyle = '#25292D'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = `600 46px Sofia,${K}`; g.fillText(t('imgA'), 72, 130); g.fillStyle = '#FFB400'; g.font = `760 250px Alta,${K}`; g.fillText(fr((c?.a || L[0]).k), 64, 350);
  g.fillStyle = '#fff'; g.font = `600 44px Sofia,${K}`; if (c && c.veces >= 1.1 && c.veces < 10) g.fillText(t('imgB', { n: c.veces.toFixed(1), b: fr(c.b.k, 'D') }), 72, 430);
  L.forEach((x, i) => { const h = Math.max(30, x.hora / mx * 540); g.fillStyle = { m: '#F6D58E', d: '#A9D6E5', t: '#F0A987', n: '#4C74B0' }[x.k]; g.fillRect(72 + i * w, y - h, w - 24, h); g.fillStyle = '#fff'; g.font = `600 38px Sofia,${K}`; g.fillText(fr(x.k), 72 + i * w, y + 56); });
  g.font = `700 34px Sofia,${K}`; g.fillText('Me Quedó', 72, H - 54); lienzoMoto(g, W - 72 - 130 * 1.1, H - 46, 1.1, '#fff'); return cv.toDataURL('image/png');
}
// ---- toques ----
const bajado = x => { if (x) aviso(t('enDescargas')); };
const A = {
  // De dónde sale cada gasto
  porque(v) {
    const [k, f] = v.split('|'), i = S.dias.findIndex(d => d.f === f), d = S.dias[i], m = n => dinero(n, { dec: true });
    if (k === 'otro') return aCambiar(f, 'otro'); if (k === 'gas') { const z = C.tanque(S)[i], x = S.dias[z.pri]; aviso(t('deGas', { q: m(x.ech), d: x.f > C.mas(f, -7) ? dia(C.aFecha(x.f), 'long') : fechaC(C.aFecha(x.f)), n: nDias(z.n) }) + (z.ant >= .5 ? ' ' + t('deGasMas', { q: m(z.ant) }) : ''), t('cambiaM'), () => aCambiar(x.f, '')); }
    else aviso(k === 'moto' ? t(d.mano ? 'deMoto' : 'deMotoE', { n: km(d.km), q: S.oculto ? '···' : C.MONEDAS[S.moneda].s + coma((d.moto / d.km).toPrecision(2)) }) + (S.piezas.every(p => !p.propio) ? ' ' + t('preciosEj') : '') : k === 'fijo' ? !d.cuota ? t('deFijoD', { q: m(d.fijo) }) : d.cuota && d.fijo <= d.cuota / 32 ? t('deFijoC', { q: m(d.cuota) }) : t('deFijo', { q: m(d.cuota || S.fijo), n: Math.round((d.cuota || S.fijo) / d.fijo) || 26 }) : '', t(k === 'moto' ? 'cambiarKm' : 'cambiaM'), () => { if (k === 'moto') return aCambiar(f, 'km'); casa('moto'); const g = app.querySelector('.pag'); g.scrollTop = g.scrollHeight; });
  },
  tab(v) { casa(v); }, pasada() { V = { p: 'semana', a: 1 }; pintar(); }, inicio() { const v = V, x = escrito(); casa(); if (x) dejar(v); }, volver() { history.back(); }, ajustes() { ir({ p: 'ajustes', vuelve: V.primero ? { ...V } : { p: 'hoy' } }); },
  ojo() { S.oculto = !S.oculto; guardar(); pintar(); aviso(t(S.oculto ? 'tapado' : 'destapado')); },
  verintro() { ir({ p: 'como', vuelve: { ...V } }); }, privacidad() { ir({ p: 'privacidad', vuelve: { ...V } }); },
  introfin() { if (V.vuelve) return history.back(); S.visto = true; guardar(); casa(); },
  mes(v) { V.p === 'mes' ? (V.m = v, V.y = 0, pintar()) : ir({ p: 'mes', m: v, vuelve: { ...V, y: app.querySelector('.pag')?.scrollTop } }); }, otromes(v) { V.m = C.otroMes(V.m, +v); pintar(); },
  litro() { pedirNum(C.GALON.includes(S.moneda) ? 'qGalon' : 'qLitro', Math.round(S.litro * 100) / 100, n => S.litro = n, { nota: 'qLitroA' }); },
  solonuevo(k) { const z = V.x.fr[k], q = nuevoDe(V.x, k); if (q) { z.t = q; z.toco = true; } pintar(); },
  corregirhoy() { const x = V.x; x.sigue = false; for (const k of C.FR) x.fr[k].limpio = !!x.fr[k].t; if (!x.fr[x.a]?.t) x.a = x.habia[0] || x.a; pintar(); },
  // ¿Lo que puso es el total del día o solo este rato? De eso depende toda la comparación, así que se pregunta
  vacio(v) { S.vacio = v === '1'; guardar(); pintar(); },
  medioh(v) { const x = V.x, z = x.fr[V.duda]; z.medioMin = v * 60; V.pide = false; A.esde('mezcla'); },
  esde(v) {
    const x = V.x, k = V.duda, z = x.fr[k]; if (v === 'mezcla' && !z.medioMin) { V.pide = true; return pintar(); } V.duda = null; z.ok = z.t; z.medio = null;
    if (v !== 'solo') { z.t = z.ok = String(Math.round((C.sumar(z.t) - otros(x)) * 100) / 100); if (v === 'mezcla') z.medio = medios(x); } A.sig();
  },
  apuntar() { empezar(hoy(), true); }, corregirya() { empezar(hoy()); }, nuevo(v) { empezar(v); }, corregir() { empezar(V.f); }, ratode(k) { empezar(V.f); if (V.x.fr[k].t) { V.x.a = k; pintar(); } },
  tecla(k) {
    if (V.p === 'flujo' && !V.sub && !V.x.a) return aviso(t('escoja'));
    const [o, c] = V.p === 'num' ? [V, 'txt'] : campoYa(); let x = o[c]; V.tocado = V.p === 'num';
    if (k === 'x') x = x.slice(0, -1); else {
      if (o.limpio) x = k === '+' ? x : V.x?.sigue && (V.sub === 'otro' ? V.x.yaOtro : V.x.a === 'gas' ? V.x.yaEch : V.x.habia.includes(V.x.a)) ? x + '+' : ''; const u = x.split('+').at(-1);
      if (k === '+') { if (!x || x.endsWith('+')) return; } else if (k === '.') { if (u.includes('.') || sinCent() || entero()) return; if (!u) x += '0'; } else if (u.split('.')[1]?.length >= 2) return; else if (!u.includes('.') && +(u + k) > (V.un ? 99999 : 9999 * Math.max(1, C.MONEDAS[S.moneda].f) * (V.p === 'num' ? 10 : 1))) return aviso(t('mucho')); else if (k === '000' && !+u) return; else if (u === '0') x = x.slice(0, -1);
      if (x.length > 60) return; x += k;
    }
    if (!$('#aviso button')) $('#aviso').className = '';
    if (V.x?.yaEch && V.x.a === 'gas' && !V.sub && !V.x.duraM) { const z = V.x, d = S.dias.find(q => q.f === z.f), r = d?.ech ? C.sumar(x) / d.ech : 1; if (d?.ech) z.dura = r > .6 && r < 1.7 ? d.dura : 0; } // si el monto era otro, los días de antes ya no valen
    V.falta = null; V.retomo = false; o.limpio = o.auto = false; o.x = o.medio = o.medioMin = null; o[c] = x; pintar();
  },
  sig() {
    if (V.x.junto && V.falta === 'tot' && !V.x.fr.tot.min) { V.x.fr.tot.nose = true; V.falta = null; }
    const x = V.x, sg = siguiente(), e = filas(x).reduce((a, k) => a + C.sumar(x.fr[k].t), 0), falta = filas(x).find(k => x.fr[k].t && !x.fr[k].min && !x.fr[k].nose), z = x.fr[x.a]; if (!x.a && !e) return aviso(t('escoja')); if (!e && !filas(x).some(k => /\d/.test(x.fr[k].t))) return aviso(t(C.sumar(x.echT) ? 'soloGas' : 'nadaEnt')); if (x.sigue && z?.t && x.habia.includes(x.a) && C.sumar(z.t) !== S.dias.find(d => d.f === x.f)?.fr?.[x.a]?.e && !z.toco) z.toco = true; if (falta && falta === x.a) { V.falta = falta; return pintar(); } if (x.sigue && z?.t && z.t !== z.ok && !x.habia.includes(x.a) && otros(x) && C.sumar(z.t) >= otros(x)) { V.duda = x.a; $('#aviso').className = ''; return pintar(); } V.falta = falta; if (falta) { x.a = falta; return pintar(); } if (sg) { x.a = sg; x.limpio = sg === 'gas' && !!x.echT; return pintar(); }
    if (!e && !C.sumar(x.echT) && !C.sumar(x.otroT) && !x.km && x.f !== hoy() && S.dias.length && !S.dias.some(d => d.f === x.f) && !filas(x).some(k => x.fr[k].t && x.fr[k].min && !x.fr[k].prev)) return A.nosali();
    if (falTot(x) && V.dudoT !== falTot(x)) { V.dudoT = falTot(x); return aviso(t(falTot(x) > 0 ? 'faltaTotG' : 'sobraTotG', { q: dinero(x.tot1, { ver: true, dec: true }) })); }
    const g = C.sumar(x.echT), igual = firma(x) === x.ini; $('#aviso').className = ''; if (!igual) { if (e >= 2000 * C.MONEDAS[S.moneda].f * (['USD', 'KRW'].includes(S.moneda) ? 3 : 1) && V.dudoE !== e) { V.dudoE = e; V.siH = 1; return aviso(t('hizoMucho', { q: dinero(e, { ver: true }) })); } { const M = S.dias.slice(-10).map(d => d.ent).sort((a, b) => a - b), m = M[M.length >> 1]; if (M.length >= 5 && !x.sigue && x.f !== V.pocoF && e < m / 5) { V.pocoF = x.f; return aviso(t('hizoPoco', { q: dinero(e, { ver: true }) })); } } { const M = filas(x).find(k => x.fr[k].t && x.fr[k].min && !(x.sigue && x.habia.includes(k) && !x.fr[k].toco) && C.sumar(x.fr[k].t) / (x.fr[k].min / 60) > 250 * C.MONEDAS[S.moneda].f * (['USD', 'KRW'].includes(S.moneda) ? 2 : 1)); if (M && !V.siH && V.dudoH !== x.fr[M].t) { V.dudoH = x.fr[M].t; return aviso(t('horaMucho', { q: dinero(C.sumar(x.fr[M].t), { ver: true }), n: hm(x.fr[M].min) })); } } } if (g && !x.dura && !C.sugerirDura(S, g, x.f)) x.dura = 1; if (!igual && g / (x.dura || C.sugerirDura(S, g, x.f)) > e && V.dudo !== g) { V.dudo = g; return aviso(t('gasMucho', { q: dinero(g, { ver: true }) })); } if (!S.kmOk && !x.km) { x.kmT = x.kmT || ''; x.limpio = !!x.kmT; V.sub = 'km'; V.cierra = true; history.pushState(1, ''); return pintar(); } cerrarDia();
  },
  // Un día que no salió: no es lo mismo que uno sin apuntar
  nosali() { const f = V.x.f; tirar(f); S.libres[f] = 1; guardar(); V = deDonde(f); pintar(); aviso(t('libreOk', { d: fechaC(C.aFecha(f)) }), t('deshacer'), () => { delete S.libres[f]; guardar(); pintar(); }, true); },
  sisali() { delete S.libres[V.x.f]; guardar(); pintar(); },
  descarta() { const v = V, { vuelve, primero, x } = V; tirar(x.f); V = { ...flujoDe(x.f), vuelve, primero }; pintar(); aviso(t('descartado'), t('deshacer'), () => { if (V.p !== 'flujo') history.pushState(1, ''); V = v; pintar(); }); },
  recupera() { const f = V.x.f, v = V.vuelve; tirar(f); devolver([S.quitados[f]]); V = V.primero || !v ? { p: 'hoy' } : { p: 'dia', f, vuelve: v.primero ? { p: 'hoy' } : v }; pintar(); },
  ayer() { ir({ ...flujoDe(C.mas(hoy(), -1)), vuelve: { ...V } }); },
  rato(k) { if (V.primero && !V.x.a && !V.sub) history.pushState(1, ''); V.x.a = k; V.x.limpio = k === 'gas' && !!V.x.echT; if (V.x.fr[k]) V.x.fr[k].limpio = !!V.x.fr[k].t; pintar(); }, junto() { const x = V.x; x.junto = !x.junto; { const L = C.FR.filter(k => x.fr[k].t), z = x.fr.tot; if (x.junto && !z.t && L.length) Object.assign(z, { t: String(L.reduce((a, k) => a + C.sumar(x.fr[k].t), 0)), min: L.reduce((a, k) => a + x.fr[k].min, 0), nose: false, prev: false, limpio: true, auto: true }); x.tot1 = !x.junto && z.t && !z.auto && C.sumar(z.t) !== L.reduce((a, k) => a + C.sumar(x.fr[k].t), 0) ? C.sumar(z.t) : 0; } x.a = x.junto ? 'tot' : null; pintar(); }, minimo() { ir({ p: 'minimo', vuelve: { ...V } }); },
  // Sin horas no hay horario que comparar: lo que puso pasa a ser el total del día
  sinhoras() { A.junto(); const z = V.x.fr.tot; z.min = 0; z.nose = true; V.falta = null; A.sig(); aviso(t('sinHorasA')); },
  sub(v) { if (v === 'km') V.x.kmT = V.x.km ? String(V.x.km) : ''; V.x.limpio = !!V.x[v + 'T']; V.sub = v; history.pushState(1, ''); pintar(); }, subfin() {
    const x = V.x, n = Math.round(C.sumar(x.kmT)); if (V.sub === 'km' && n > 1000) return aviso(t('mucho')); if (V.sub === 'km' && !n && x.kmT) return aviso(t('masDeCero')); const min = filas(x).reduce((a, k) => a + (x.fr[k].t ? x.fr[k].min : 0), 0); if (V.sub === 'km' && !n && !V.cierra) x.km = 0; /* los borró: vuelve a lo calculado */ if (V.sub === 'km' && n) { x.km = n; S.kmSup = false; if (!S.kmOk && min) { S.km = n; S.kmH = min / 60; } }
    if (V.cierra) { S.kmOk = true; S.kmSup = !n; V.sub = ''; saltar = true; history.back(); return cerrarDia(); } if (V.directo) { V.sub = ''; saltar = true; history.back(); return cerrarDia(); } history.back();
  },
  que(k) { const x = V.x; if (!x.que.includes(k) && x.que.length && /\d$/.test(x.otroT)) { x.otroT += '+'; x.limpio = false; } // otra clase: lo que siga se suma
    x.que = x.que.includes(k) ? x.que.filter(q => q !== k) : [...x.que, k]; pintar(); },
  plan() { ir({ p: 'plan', sel: C.planGuardado(S), vuelve: { ...V } }); }, usual() { V.sel = C.planUsual(S); S.plan = null; guardar(); pintar(); },
  pon(v) { const [w, y] = v.split('|'); if (C.espera(S)[w][y] === null) return aviso(t('planNo', { a: fr(C.FR[y], 'E') })); V.sel = V.sel.includes(v) ? V.sel.filter(x => x !== v) : [...V.sel, v].sort(); S.plan = V.sel; S.planU = C.planUsual(S); guardar(); pintar(); },
  mejorplan() { const de = +C.sumaPlan(S, C.espera(S), V.sel).neto; V.sel = C.planMejor(S, V.sel.length ? V.sel : C.planUsual(S)); S.plan = V.sel; S.planU = C.planUsual(S); guardar(); pintar(); subeA(de, C.sumaPlan(S, C.espera(S), V.sel).neto); },
  // Al tocar la letra: cuánto deja ese día de la semana, contando también los que solo tienen el total
  undia(v) { const L = C.todos(S).filter(d => aFechaDia(d.f) === +v), H = L.filter(d => d.min), j = C.juntar(H); aviso(cap(diaPl(+v)) + ': ' + (L.length ? H.length ? `${porH(j.hora)}. ${t('undiaQ', { q: dinero(C.juntar(L).neto / L.length), n: nDias(L.length) })}` : t('sinH') : t('sinProbar'))); },
  celda(v) { const [d, y] = v.split('|').map(Number), c = C.mapa(S)[d][y], a = `${cap(diaPl(d))}, ${fr(C.FR[y]).toLowerCase()}`; { const u = S.dias.filter(q => q.fr?.[C.FR[y]] && aFechaDia(q.f) === d).at(-1); if (c.n === 1 && u) return A.dia(u.f); if (c.n) return aviso(`${a}: ${porH(c.hora)} (${t('veces', { n: c.n })})`, t('verEl', { d: fechaC(C.aFecha(u.f)) }), () => A.dia(u.f)); } const h = hoy(), f = C.mas(h, -((C.aFecha(h).getDay() - d + 7) % 7)), y0 = S.dias.find(q => q.f === f), k = C.FR[y], b = !y0 || y0.fr && !y0.fr[k]; aviso(`${a}: ${t('sinProbar')}`, b && !(f === h && horaYa() < EMPIEZA[k]) ? t('apuntarEl', { d: fechaC(C.aFecha(f)) }) : '', () => { empezar(f); if (!V.x.junto) { V.x.a = k; pintar(); } }); },
  async compratos() { bajado(await Tel.compartir('me-quedo-horas.png', 'image/png', await imagenRatos(V.f))); },
  dura(v) { V.x.dura = +v; V.x.duraM = true; pintar(); }, hora(v) { const z = V.x.fr[V.x.a]; z.toco = true; z.min = v * 60 + (z.prev ? 0 : z.min % 60); z.prev = z.nose = false; V.falta = null; pintar(); }, nose() { const z = V.x.fr.tot; z.min = 0; z.nose = !z.nose; V.falta = null; pintar(); }, media() { const z = V.x.fr[V.x.a]; z.toco = true; z.nose = z.prev = false; z.min += z.min % 60 ? -30 : 30; pintar(); },
  cerrar: cerrarDia, fin() { callar(); const { antes, f } = V; V = V.sig; pintar(); if (antes) aviso(t('cambiado'), t('deshacer'), () => { S.dias = S.dias.map(d => d.f === f ? JSON.parse(antes) : d); guardar(); pintar(); }, true); },
  dia(v) { if (borrador(v) && !S.dias.some(d => d.f === v)) return empezar(v); ir({ p: 'dia', f: v, vuelve: { ...V } }); },
  verdias() { casa('semana'); }, decero() { guardar(); casa(); }, async mandaroto() { Tel.compartir('me-quedo-danado.txt', 'text/plain', await Tel.roto()); },
  todo() { ir({ p: 'todo', vuelve: { ...V } }); },
  siborrar() {
    const v = JSON.stringify(S), B = borradores(); S = { ...C.nuevo(S.idioma, S.moneda), visto: !!S.visto }; Tel.limpiar(); Tel.olvidar(); try { localStorage.removeItem(BORRADOR); } catch { } guardar(); casa();
    aviso(t('todoBorrado'), t('deshacer'), () => { S = JSON.parse(v); try { if (Object.keys(B).length) localStorage.setItem(BORRADOR, JSON.stringify(B)); } catch { } guardar(); casa(); }, true);
  },
  borrar() { if (!V.seguro) { V.seguro = true; return pintar(); } const f = V.f, d = S.dias.find(q => q.f === f), N = Object.fromEntries(C.todos(S).map(q => [q.f, q.neto])); S.dias = S.dias.filter(d => d.f !== f); const mov = C.todos(S).some(q => Math.abs(q.neto - N[q.f]) >= 2); const medias = borradores()[f]; tirar(f); S.quitados = Object.fromEntries([...Object.entries(S.quitados).filter(([k]) => k !== f), [f, d]].slice(-10)); if (medias) d.medias = medias; C.ajustarCuota(S, f.slice(0, 7)); guardar(); if (!$('#aviso').dataset.queda) borrados = []; borrados.push(d); const L = borrados; V = deDonde(f); pintar(); if (V.primero) return $('#aviso').className = ''; /* la hoja vacía ya ofrece recuperarlo */ aviso(L.length > 1 ? t('borradosN', { n: nDias(L.length) }) : (d.ech ? t('borradoG', { q: dinero(d.ech, { dec: true }) }) : t('borrado')) + (mov ? t('borradoM') : ''), t('deshacer'), () => { devolver(L); borrados = []; V.primero || V.p === 'hoy' ? casa() : pintar(); }, true); },
  sem(v) { V.a = Math.max(0, (V.a || 0) + +v); V.y = 0; pintar(); }, qdia() { ir({ p: 'qdia', vuelve: { ...V } }); },
  nuevafecha() { const f = $('#fecha').value; if (!f || f > hoy()) return aviso(t('fechaMal')); if (f < C.mas(hoy(), -400)) return aviso(t('fechaVieja')); V.fd = f; S.dias.some(d => d.f === f) ? A.dia(f) : empezar(f); },
  otra() { pedirNum('qOtra', S.otraMes || S.otraDia || S.otra, n => {
    const f = C.MONEDAS[S.moneda].f * (['USD', 'KRW'].includes(S.moneda) ? 2 : 1); if (V.por < 2 && n > 1000 * f) { V.por = 2; pintar(); return aviso(t('otraEsMes')), false; } if (n && (!V.por && n > 100 * f || V.por === 2 && n < 300 * f)) { V.por = 1; pintar(); return aviso(t('otraEsDia')), false; }
    if (n && V.por === 2 && !S.diasMes) V.luego = A.diasmes;
    S.otraMes = V.por === 2 ? n : 0; S.otraDia = V.por === 1 ? n : 0; S.otra = V.por === 2 ? n / HORASMES : V.por ? n / 8 : n;
  }, { nota: 'qOtraA', por: S.otraMes ? 2 : S.otraDia ? 1 : 0 }); }, otrapor(v) { V.por = +v; pintar(); },
  meta() { pedirNum('qMeta', S.meta, n => S.meta = n, { nota: 'qMetaA' }); },
  fijo() { const f = V.p === 'res' ? V.f : hoy(); pedirNum('qFijo', S.fijo || S.fijoD, n => {
    // los días al mes que se ven son los que se usan: cambiar el monto no los mueve
    if (n && S.fijo && !V.por && !S.diasMes) S.diasMes = C.diasCuota(S, hoy()); if (sigueDias()) V.luego = A.diasmes; const era = S.fijoD; S.fijo = V.por ? 0 : n; S.fijoD = V.por ? n : 0; { const d = S.dias.find(q => q.f === f); if (d && S.fijoD && d.otro === n && d.que?.includes('moto')) { d.otro = 0; delete d.que; } } /* ya lo había puesto como otro gasto: no se cobra dos veces */ C.recalcularHoy(S, f);
    if (S.fijoD && !era && C.porKm(S)) V.deja = [t('qDueno'), t('delDueno'), A.deldueno, true]; else if (C.conCuota(S, f).length) V.deja = [avisoCuota(f), t('cambiarlos'), A.pasacuota, true];
  }, { nota: 'qFijoA', por: S.fijoD ? 1 : 0 }); },
  // Moto alquilada o prestada: los repuestos no le tocan, así que no se le resta desgaste
  deldueno() { const v = JSON.stringify([S.piezas, S.dias]); for (const p of S.piezas) { p.costo = 0; p.propio = true; } for (const d of S.dias) d.moto = 0; guardar(); pintar(); aviso(t('duenoOk'), t('deshacer'), () => { [S.piezas, S.dias] = JSON.parse(v); guardar(); pintar(); }); },
  pasacuota() { const v = JSON.stringify(S.dias); C.pasarCuota(S); guardar(); pintar(); aviso(t('cuotaLista'), t('deshacer'), () => { S.dias = JSON.parse(v); guardar(); pintar(); }); },
  diasmes() { pedirNum('qDiasMes', S.diasMes || S.dias.length > 11 ? C.diasCuota(S, hoy()) : '', n => { if (n > 31) return aviso(t('max31')), false; const v = JSON.stringify([S.dias, S.diasMes]); S.diasMes = Math.round(n); C.pasarCuota(S); if (S.dias.length > 1) V.deshace = () => { [S.dias, S.diasMes] = JSON.parse(v); guardar(); pintar(); }; }, { nota: 'qDiasMesA', un: t('diasU'), pos: true }); },
  kmdia() { pedirNum('kmDia', S.km, n => { if (n > 1000) return aviso(t('mucho')), false; S.kmSup = false; S.km = Math.max(1, Math.round(n)); const L = S.dias.filter(x => x.min).slice(-14); S.kmH = L.length ? L.reduce((a, x) => a + x.min, 0) / L.length / 60 : 8; S.kmOk = true; S.kmT = Date.now(); }, { un: 'km', pos: true }); },
  pieza(v) { ir({ p: 'pieza', id: v, vuelve: { ...V } }); },
  cambie() { const p = S.piezas.find(q => q.id === V.id); pedirNum('qCosto', p.costo, n => { const v = JSON.stringify([S.piezas, S.cambios]); C.cambiar(S, p.id, n, hoy()); V.deshace = () => { [S.piezas, S.cambios] = JSON.parse(v); guardar(); pintar(); }; }, { nota: 'qCostoA', tit: t(p.id), pos: p.costo > 0 }); },
  hace() { const p = S.piezas.find(q => q.id === V.id); pedirNum('qSemanas', '', n => { if (n > 300) return aviso(t('mucho')), false; C.ponerKm(S, p.id, Math.round(n * 7 * C.diasPorMes(S, hoy()) / 30.4 * S.km / 10) * 10); }, { des: true, req: 'ponSem', nota: 'qSemanasA', tit: t(p.id), un: t('semanasU') }); },
  quitacambio() { const a = $('#aviso'), v = a.className && V.pzAntes || JSON.stringify([S.piezas, S.cambios]); V.pzAntes = v; C.quitarCambio(S, V.id); guardar(); pintar(); aviso(t('cambioFuera'), t('deshacer'), () => { [S.piezas, S.cambios] = JSON.parse(v); guardar(); pintar(); }); },
  edit(k) {
    const p = S.piezas.find(q => q.id === V.id), x = C.pieza(S, p);
    pedirNum({ costo: 'precio', cada: 'cada', km0: 'lleva' }[k], k === 'km0' ? p.desde > 0 || p.km0 !== 0 ? Math.round(x.km) : '' : p[k], n => { if (k === 'km0') { if (V.txt) C.ponerKm(S, p.id, n); else p.km0 = p.desde = 0; /* borrado: ya no se sabe */ } else if (k === 'cada' && n < 100) return aviso(t('cadaPoco')), false; else C.precioPieza(S, p.id, k, n, hoy()); }, { pos: k === 'cada', nota: k === 'costo' ? 'qPrecioA' : '', listo: k === 'km0' ? '' : 'guardadoHoy', un: k === 'costo' ? '' : 'km', tit: t(p.id), des: true });
  },
  numok() { const n = C.sumar(V.txt); if (V.req && !V.txt) return aviso(t(V.req)); if (!V.txt && !V.ini && !V.pos) { V.tocado = false; return history.back(); } if (V.pos && !n) return aviso(t('masDeCero')); const v = JSON.stringify(S); if (V.ok(n) === false) return; if (V.des || !V.deshace && !V.deja && !V.luego) V.deshace = () => { S = JSON.parse(v); guardar(); pintar(); }; V.tocado = false; V.hecho = true; guardar(); dicho = V.deja ? V.deja : V.vuelve?.p === 'res' ? null : V.deshace ? [t(V.listo || 'guardado'), t('deshacer'), V.deshace] : [t(V.listo || 'guardado')]; history.back(); },
  idioma(v) { S.idioma = v; poner(v); $('#aviso').className = ''; guardar(); pintar(); },
  async compartir() { bajado(await Tel.compartir('mi-semana.png', 'image/png', await imagen())); },
  async hoja() { bajado(await Tel.compartir('me-quedo.csv', 'text/csv', C.csv(S, t('cab')))); }, async copia() { bajado(await Tel.compartir(`me-quedo-${hoy()}.json`, 'application/json', JSON.stringify(S))); }, traer() { $('#arch').click(); },
};
const enQue = () => [V.p, V.sub, V.x?.a, V.x?.junto, V.duda, V.pide, V.q].join(); let salto = { t: -1e4 }; // un toque doble cae dos veces en el mismo sitio: si el primero ya cambió la pantalla, el segundo no cuenta
let toque = 0, freno = -1e4; // quien toca dos veces seguidas al guardar no debe apretar lo que sale después en ese mismo lugar
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && b.dataset.a) { if (V.p === 'res' && V.desde === toque && e.timeStamp - toque < 500 || e.timeStamp - freno < 500) return; if (e.detail && b.dataset.a !== 'tecla' && e.timeStamp - salto.t < 450 && Math.hypot(e.clientX - salto.x, e.clientY - salto.y) < 40) return; const era = enQue(); if (b.dataset.a === 'borrar') freno = e.timeStamp; toque = e.timeStamp; if (app.querySelector('.pag')) V.y = app.querySelector('.pag').scrollTop; A[b.dataset.a](b.dataset.v); salto = enQue() !== era ? { t: e.timeStamp, x: e.clientX, y: e.clientY } : { t: -1e4 }; } });
app.addEventListener('change', async e => {
  if (e.target.id === 'moneda') { const m = e.target.value, f = C.MONEDAS[m].f / C.MONEDAS[S.moneda].f; if (S.litro && C.GALON.includes(m) !== C.GALON.includes(S.moneda)) S.litro = C.GALON.includes(m) ? Math.round(S.litro * 378.5) / 100 : Math.round(S.litro / 3.785 * 1e4) / 1e4; /* con decimales de más, para que al regresar dé lo mismo */ S.moneda = m; // los precios de ejemplo solo cambian si la app empezó con otra moneda: que el desgaste no se coma un día que ya está bien
    if (S.dias.length < 2) { const n = C.piezasNuevas(m), Z = JSON.parse(JSON.stringify(S)); Z.piezas.forEach(p => { if (!p.propio) p.costo = n.find(q => q.id === p.id).costo; }); C.recalcularHoy(Z, Z.dias[0]?.f); if (!Z.dias[0] || Z.dias[0].moto < Z.dias[0].ent * .3) { S.piezas = Z.piezas; S.dias = Z.dias; } } guardar(); pintar(); if (S.dias.length) aviso(t('soloSigno')); }
  if (e.target.id === 'arch' && e.target.files[0]) {
    let N; try { N = C.leerCopia(await e.target.files[0].text()); } catch { return aviso(t('copiaMala')); }
    const poner_ = () => { S = N; poner(S.idioma); guardar(); casa(); aviso(t('copiaOk', { n: S.dias.length })); };
    S.dias.length ? aviso(t('traerSeguro', { a: S.dias.length, b: N.dias.length }), t('cambiarla'), poner_) : poner_();
  }
});
document.addEventListener('keydown', e => { if (V.p !== 'num' && V.p !== 'flujo' || e.ctrlKey) return; const k = e.key === 'Backspace' ? 'x' : e.key === ',' ? '.' : e.key; if (/^[0-9+.x]$/.test(k) && app.querySelector('.teclas')) { e.preventDefault(); A.tecla(k); } });
addEventListener('popstate', () => { if (saltar) { saltar = false; if (empuja) { empuja = false; history.pushState(1, ''); } } else volver(); });
Tel.alAtras(() => { if (V.p === 'hoy' || V.p === 'danado' || (V.primero && !V.x?.a || V.p === 'intro' && !V.vuelve) && !V.sub) Tel.minimizar(); else if (V.p === 'semana' || V.p === 'moto') casa(); else volver(); });
// Al volver después de un rato, se empieza en Hoy; lo que estaba escribiendo no se pierde
let ultimo = Date.now(); document.addEventListener('pointerdown', () => ultimo = Date.now());
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (V.p === 'hoy') pintar(); else if (V.p === 'flujo' && escrito()) pintar(); else if (V.primero && V.x?.f !== hoy() && !escrito() && V.x?.f !== C.mas(hoy(), -1)) casa(); else if (Date.now() - ultimo > 6e5 && !['flujo', 'num'].includes(V.p)) casa(); });

const loc = (navigator.language || 'es-GT').split('-'), I0 = { ko: 'ko', en: 'en' }[loc[0]] || 'es';
const leido = await Tel.leer(); S = leido.S || C.nuevo(I0, C.monedaDe(loc[1], Intl.DateTimeFormat().resolvedOptions().timeZone)); poner(S.idioma);
Tel.alFallar(() => aviso(t('noGuardo'), t('copia'), () => A.copia()));
if (leido.mal === 'nada') V = { p: 'danado' }; else if (leido.mal) { guardar(); V = { p: 'danado', dias: S.dias.length, falta: leido.falta }; } else if (S.visto) retomar(); if (V.p !== 'flujo' || !V.x) pintar();
if ('serviceWorker' in navigator && !Tel.esApp && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
