import { POLITICA, CORREO, FECHA } from './privacidad.js';
import * as C from './cuentas.js';
import { t, poner, idioma, IDIOMAS, dia, diaPl, fechaT, fechaC, mesT, horaT } from './i18n.js';
import * as Tel from './telefono.js';
import { svgMoto, lienzoMoto, odometro, I } from './dibujo.js';
import * as R from './ruta.js';

const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let S, V = { p: 'hoy' };
const ahora = () => new Date(), hoy = () => C.fecha(ahora());
const guardar = () => Tel.guardar(S, paraWidget());

// ---- números ----
function dinero(n, { ver = false, dec = false } = {}) {
  const m = C.MONEDAS[S.moneda]; if (S.oculto && !ver) return m.s + ' ···';
  const v = dec && n % 1 ? n.toFixed(2) : String(Math.round(Math.abs(n))), [e, d] = v.replace('-', '').split('.');
  return (n <= -0.5 ? '−' : '') + m.s + e.replace(/\B(?=(\d{3})+$)/g, m.p ? '.' : ',') + (d ? (m.p ? ',' : '.') + d : '');
}
const largo = x => { const n = x.length + (/₩|RD/.test(x) ? 1 : 0); return n > 8 ? ' xl' : n > 5 ? ' lg' : ''; };
const km = n => Math.round(n).toLocaleString('en-US');
const h1 = n => String(Math.round(n * 2) / 2);
const cielo = h => h >= 18.5 || h < 5 ? 'noche' : h >= 16.5 ? 'tarde' : 'dia';
const horaYa = () => ahora().getHours() + ahora().getMinutes() / 60;
// El horizonte va cambiando con los km. Al llegar a un lugar nuevo, el paisaje de antes se va y entra el otro.
function horizonte(hasta, { desde = null } = {}) {
  const r = R.lugar(C.kmTotal(S, hasta)), a = desde && desde[2] !== r.aqui[2] ? `<div class="sale">${R.paisaje(desde[2])}</div>` : '';
  return `<div class="suelo${a ? ' llega' : ''}">${a}${R.paisaje(r.aqui[2])}${svgMoto()}</div>`;
}
const lenguaN = () => ({ es: 0, en: 1, ko: 2 })[idioma()], sitio = p => p[1][lenguaN()];
const postalDe = v => { const [a, i] = v.split('|').map(Number), L = R.llegadas(C.todos(S)); return L.find(x => x.vuelta === a && x.i === i) || L.at(-1); };
const uni = () => idioma() === 'ko' ? '' : ' '; const nDias = n => n === 1 ? t('dias1') : t('diasN', { n });

// Cuatro ratos del día, cada uno con su cielo
const fr = (k, c = '') => t(`fr_${k}${c}`), porH = n => t('porHs', { q: dinero(n) });
const colum = (L, { anima = false } = {}) => { const mx = Math.max(1, ...L.map(x => x.hora || 0)); return `<div class="columnas${anima ? ' sube' : ''}">${L.map((x, i) => `<div class="co${x.hora === undefined ? ' vacia' : x.viejo ? ' vieja' : ''}" style="--i:${i}">${x.hora === undefined ? '<em>?</em>' : `<em class="n">${dinero(x.hora)}</em>`}<i class="f-${x.k}" style="height:${x.hora === undefined ? 14 : Math.max(8, x.hora / mx * 100).toFixed(1)}%"></i><span>${fr(x.k)}</span></div>`).join('')}</div>`; };
// Requisito para comparar: el mejor rato contra el peor, de hoy o de antes
function compara(L) {
  const c = L.filter(x => x.hora !== undefined).sort((a, b) => b.hora - a.hora); if (c.length < 2) return null; const a = c[0], b = c.at(-1); return { a, b, dif: a.hora - b.hora, veces: b.hora > 0 ? a.hora / b.hora : 0 };
}

// ---- moverse ----
function ir(v, { atras = false } = {}) { if (!atras) history.pushState(1, ''); V = v; pintar(); }
const casa = (p = 'hoy') => { V = { p }; pintar(); };
function volver() {
  if (V.p === 'flujo' && V.i > 0) { if (V.sub) V.sub = ''; else V.i--; return pintar(), true; }
  if (V.vuelve) { V = V.vuelve; return pintar(), true; }
  if (V.p !== 'hoy' && V.p !== 'intro' && !V.primero) { casa(); return true; } return false;
}
let tAviso;
function aviso(x, boton, f) {
  const a = $('#aviso'); a.innerHTML = `<span>${esc(x)}</span>${boton ? `<button>${esc(boton)}</button>` : ''}`; a.className = 'ab';
  if (boton) a.querySelector('button').onclick = () => { a.className = ''; f(); }; clearTimeout(tAviso); tAviso = setTimeout(() => a.className = '', boton ? 7000 : 3200);
}

// ---- piezas de pantalla ----
const nav = p => `<nav>${['hoy', 'semana', 'moto'].map(x => `<button data-a="tab" data-v="${x}"${x === p ? ' aria-current="page"' : ''}>${t(x)}</button>`).join('')}</nav>`;
const cabeza = (x, { atras = true, paso = '' } = {}) => `<div class="cab" style="${atras ? 'padding-left:6px' : ''}">${atras ? `<button class="bic" data-a="volver" aria-label="${t('atras')}">${I.atras}</button>` : ''}<b>${esc(x)}</b>${paso ? `<span class="paso">${paso}</span>` : ''}${S.dias.length ? `<button class="bic" data-a="inicio" aria-label="${t('alInicio')}">${I.casa}</button>` : ''}</div>`;
const teclas = (texto, listo = true) => `<div class="teclas">${['1', '2', '3', 'x', '4', '5', '6', '+', '7', '8', '9', '.', '0'].map(k => `<button data-a="tecla" data-v="${k}"${k === 'x' ? ` aria-label="${t('borrarNum')}"` : ''}>${k === 'x' ? I.borrar : k}</button>`).join('')}<button class="pri" data-a="${listo === true ? 'sig' : listo}">${esc(texto)}</button></div>`;
const cifra = (x, unidad) => { const n = C.sumar(x), s = unidad ? km(n) + ' ' + unidad : dinero(n, { ver: true, dec: true }); return `<div class="cifra"><small>${x.includes('+') ? esc(x.replaceAll('+', ' + ')) : ''}</small><output class="n${largo(s)}${x ? '' : ' cero'}">${s}</output></div>`; };

// El cielo es lo que queda; el camino, lo que se gastó. Las dos partes ocupan la pantalla en su proporción real.
function cuadro(d, { titulo, pie = '', abajo = '', cab = '', anima = false, hor = {} }) {
  const F = [['gas', 'gas'], ['moto', 'motoC'], ['fijo', 'fijoC'], ['otro', 'otroC']].filter(([k]) => d[k] >= 0.5);
  const parte = Math.min(.66, Math.max(d.ent ? d.costo / d.ent : 1, .06 + F.length * .078)), neto = dinero(d.neto);
  return `<div class="vista hora-${cielo(d.fin)}${anima ? ' cuenta' : ''}" style="--alto:${Math.round(parte * 100)}vh">${cab}<div class="cielo"><h1>${esc(titulo)}</h1><output class="n gran${largo(neto)}" id="neto">${neto}</output>${pie}${horizonte(d.f, hor)}</div>
  <div class="camino cuenta-c" style="min-height:${F.length * 44 + 10}px;height:${(parte * 78).toFixed(1)}%">${F.map(([k, x]) => `<button class="franja" data-a="porque" data-v="${k}|${d.f}" style="flex-grow:${(d[k] / d.costo).toFixed(3)}"><span>${t(x)}${k === 'moto' && S.piezas.every(p => !p.propio) ? ` <small>${t('estimado')}</small>` : ''}</span><span class="n">${dinero(d[k])}</span></button>`).join('')}</div></div>${abajo}`;
}
const tituloDia = d => d.neto < 0 ? t(d.f === hoy() ? 'puso' : 'pusoDia') : d.f === hoy() ? t('quedoHoy') : t('quedo');
function pieDia(d) {
  if (d.neto < 0) return `<p>${t('entro')}: ${dinero(d.ent)}</p>`;
  const v = C.novedad(S, d.f), x = !v ? '' : v.k === 'comp' ? S.oculto ? '' : Math.abs(v.c) < Math.max(1, v.base * .06) ? t('igualHora') : t(v.c > 0 ? 'masHora' : 'menosHora', { q: dinero(Math.abs(v.c)) }) : t(v.k, { q: dinero(v.q || 0), m: dinero(v.m || 0) });
  return `<p>${t('deEntro', { q: dinero(d.ent) })}${d.min && !d.sup ? `. <span class="hh">${t('porHora', { q: dinero(d.hora) })}</span>` : ''}</p>${x ? `<p${v.k === 'comp' ? '' : ' class="rec"'}>${esc(x)}</p>` : ''}`;
}

// Cuánto rinde la gasolina. Es para cuidar la moto, no para comparar gasolineras
function gasto() {
  const r = C.rinde(S), gal = C.GALON.includes(S.moneda), u = t(gal ? 'galon' : 'litro'), c = r?.cambio, hay = Math.abs(c || 0) >= .05;
  return `<h2>${t('gasT')}</h2>${r ? `<div class="reng" style="border:0"><span>${t('porKm')}<small>${c === null ? t('rindeEsp') : hay ? t(c > 0 ? 'rindeMas' : 'rindeMenos', { n: Math.round(Math.abs(c) * 100) }) : t('rindeIgual')}</small></span><span class="n">${S.oculto ? '···' : C.MONEDAS[S.moneda].s + (r.xkm >= 10 ? Math.round(r.xkm) : r.xkm.toPrecision(2))}</span></div>${c > .12 ? `<p class="nota">${t('rindeOjo')}</p>` : ''}` : `<p class="gr">${t('rindeFalta', { n: nDias(Math.max(1, 5 - S.dias.length)) })}</p>`}
    ${r ? `<button class="reng" data-a="litro"><span>${t('rindeT')}<small>${S.litro ? t('precioDe', { u, q: dinero(S.litro, { dec: true }) }) : t('rindeA', { u })}</small></span>${r.rinde ? `<span class="n">${Math.round(r.rinde)} km/${gal ? 'gal' : 'L'}</span>` : `<u>${t('agregar')}</u>`}</button>` : ''}<div style="height:22px"></div>`;
}
// Lo que se ve en la pantalla de inicio del teléfono
function paraWidget() {
  const l = C.lunes(hoy()), w = C.semana(S, l), r = R.lugar(C.kmTotal(S));
  return { hasta: +C.aFecha(C.mas(l, 7)), tit: t('wTit'), val: dinero(w.neto), sub: t('wSub', { l: sitio(r.sig), n: km(r.falta) }), nada: dinero(0) };
}

function ruta() {
  const k = C.kmTotal(S), r = R.lugar(k);
  return `<button class="ruta" data-a="viaje"><span class="reng"><span>${t('ruta')}</span><span class="n">${km(k)} km</span></span><span class="suelo va hora-${cielo(C.horaFin(S) ?? 12)}">${R.paisaje(r.aqui[2])}<div style="left:${(2 + r.parte * 60).toFixed(1)}%">${svgMoto()}</div></span><span class="tramo"><span>${esc(sitio(r.aqui))}</span><span>${esc(sitio(r.sig))}</span></span><u>${t('verViaje')}</u></button>`;
}

const lenguas = () => `<div class="len" role="group" aria-label="${t('idioma')}">${Object.entries(IDIOMAS).map(([k, n]) => `<button data-a="idioma" data-v="${k}" lang="${k}" aria-pressed="${k === S.idioma}">${n}</button>`).join('')}</div>`;
// Cifra sobre cada barra de la semana: sin símbolo, y 55.6k cuando no cabe
const corto = n => new Intl.NumberFormat(S.idioma === 'ko' ? 'en' : S.idioma, Math.abs(n) >= 1e4 ? { notation: 'compact', maximumSignificantDigits: 3 } : { maximumFractionDigits: 0 }).format(n).replace(/\s/g, '').replace('mil', 'k');

// ---- pantallas ----
const P = {
  hoy() {
    const f = hoy(), T = C.todos(S), d = T.find(x => x.f === f), g = d ? C.mas(f, 1) : f, q = C.consejo(S, g), w = C.semana(S, C.lunes(f)), px = C.proxima(S), M = C.mapa(S), mx = Math.max(1, ...M.flat().map(x => x.hora || 0)), prob = M.flat().filter(x => x.n).length;
    const cab = `<div class="cab"><b>Me Quedó</b><button class="bic" data-a="ojo" aria-label="${t(S.oculto ? 'ver1' : 'ocultar')}">${S.oculto ? I.ojoNo : I.ojo}</button><button class="bic" data-a="ajustes" aria-label="${t('ajustes')}">${I.ajustes}</button></div>`, dd = dia(C.aFecha(g), 'long');
    const lin = (a, v, l, x) => `<button class="lin" data-a="${a}" data-v="${v}"><span>${esc(l)}</span><b class="n">${x}</b></button>`;
    const dow = i => (i + 1) % 7, hoyD = C.aFecha(g).getDay();
    return `<div class="vista inicio f-${q.k}">${cab}<div class="cielo"><h1>${esc(cap(t(d ? 'manana' : 'esteDia', { d: dd })))}${q.probar ? '' : ', ' + t('salga')}</h1><p class="lug">${fr(q.k, q.probar ? 'P' : '')}</p><p>${q.probar ? t('probar', { a: fr(q.otra, 'E'), q: porH(q.horaOtra) }) : t('deja', { q: porH(q.hora) }) + (q.dif > 0.5 ? ' ' + t('masQue', { q: dinero(q.dif), b: fr(q.peor, 'E') }) : '')}</p></div>
    <div class="mapa"><div class="mt1"><b>${t('mapa')}</b><span>${t('probados', { a: prob, b: 28 })}</span></div><div class="cuad7"><span></span>${Array.from({ length: 7 }, (_, i) => `<span${dow(i) === hoyD ? ' class="ya"' : ''}>${dia(new Date(2026, 1, 2 + i), 'narrow')}</span>`).join('')}${C.FR.map((k, y) => `<span class="fl">${fr(k)}</span>${Array.from({ length: 7 }, (_, i) => { const c = M[dow(i)][y]; return `<button data-a="celda" data-v="${dow(i)}|${y}" class="f-${k}${c.n ? ' si' : ''}${dow(i) === hoyD && k === q.k ? ' reco' : ''}" aria-label="${dia(new Date(2026, 1, 2 + i), 'long')}, ${fr(k)}${c.n ? ', ' + porH(c.hora) : ''}">${c.n ? `<i style="height:${Math.max(14, c.hora / mx * 100).toFixed(0)}%"></i>` : ''}</button>`; }).join('')}`).join('')}</div>
    ${S.dias.some(x => x.fr) ? lin('plan', '', t('plan'), t('probarla')) : ''}${d ? lin('dia', f, tituloDia(d), dinero(d.neto)) : ''}${lin('tab', 'semana', t('sem0'), dinero(w.neto))}${px && px.dias <= 5 && !d ? lin('tab', 'moto', t(px.p.id), px.dias ? t('enN', { n: nDias(px.dias) }) : t('yaToca')) : ''}</div>
    <div class="camino"><div class="acc">${d ? `<button class="pri" data-a="otra">${t('otraSalida')}</button>` : `<button class="pri" data-a="apuntar">${t('apuntarHoy')}</button>`}</div></div></div>${nav('hoy')}`;
  },
  intro() {
    return `<div class="vista intro hora-dia">${V.vuelve ? cabeza('Me Quedó') : `<div class="cab"><b>Me Quedó</b>${lenguas()}</div>`}
    <div class="cielo"><p class="frase">${t('intro')}</p><p class="ejl">${t('introA')}</p>${horizonte()}</div>
    <div class="camino"><p class="porh">${t('apueste')}</p><div class="columnas duda">${C.FR.map((k, i) => `<button class="co" data-a="apuesta" data-v="${k}" style="--i:${i}"><em>?</em><i class="f-${k}"></i><span>${fr(k)}</span></button>`).join('')}</div><div class="acc">${V.vuelve ? '' : `<button class="lk" data-a="traer">${t('yaTengo')}</button><input type="file" id="arch" accept=".json,application/json" hidden>`}</div></div></div>`;
  },
  privacidad() {
    const x = POLITICA[S.idioma];
    return `<div class="pag">${cabeza(x.tit)}<p class="gr">${x.pie.replace('{f}', FECHA)}</p>${x.P.map(([a, b]) => `<h2 style="margin-top:22px">${a}</h2><p>${b}</p>`).join('')}${CORREO ? `<p style="margin-top:22px">${x.contacto.replace('{c}', CORREO)}</p>` : ''}</div>`;
  },
  flujo() {
    const x = V.x, L = ['fr', ...x.sel, 'gas'], paso = V.sub || L[V.i], k = x.fr[paso] ? paso : x.sel.at(-1) || 'd', sk = `flujo f-${k}`, u = V.i / Math.max(1, L.length - 1) * 58 + 2, va = `<div class="suelo va">${R.paisaje(R.lugar(C.kmTotal(S, C.mas(x.f, -1))).aqui[2])}<div style="left:${u.toFixed(0)}%">${svgMoto()}</div></div>`, cab = cabeza(x.f === hoy() ? t('hoy') : fechaT(C.aFecha(x.f)), { paso: !V.sub && x.sel.length && `${V.i + 1} / ${L.length}` });
    if (paso === 'fr') return `<div class="flujo eleg">${V.primero ? `<div class="cab" style="padding-left:20px"><b>Me Quedó</b>${lenguas()}</div>` : cab}<div class="eh"><h1>${t(V.junta ? 'qFrM' : x.f === hoy() ? 'qFr' : 'qFrD')}</h1><p>${t('qFrA')}</p></div><div class="bandas">${C.FR.map(q => `<button data-a="franja" data-v="${q}" class="f-${q}" aria-pressed="${x.sel.includes(q)}"><b>${fr(q)}</b><small>${t('frh_' + q)}</small>${x.sel.includes(q) ? svgMoto() : ''}</button>`).join('')}</div><div class="pie asf"><button class="pri" data-a="sig">${t('sig')}</button></div></div>`;
    if (x.fr[paso]) { const z = x.fr[paso]; return `<div class="${sk}">${cab}<div class="preg"><h1>${t('qHizo', { f: fr(paso, 'E') })}</h1><div class="cont chico"><button data-a="hora" data-v="-30" aria-label="${t('menos')}">−</button><output class="n">${t('horasN', { n: h1(z.min / 60) })}</output><button data-a="hora" data-v="30" aria-label="${t('mas')}">+</button></div>${cifra(z.t)}</div>${va}${teclas(t('sig'))}</div>`; }
    if (paso === 'gas') {
      const n = C.sumar(x.echT), q = V.junta ? 0 : C.quedaGas(S, x.f), sug = x.dura || C.sugerirDura(S, n, x.f), o = C.sumar(x.otroT);
      return `<div class="${sk}">${cab}<div class="preg"><h1>${t('qGas')}</h1>${n ? `<p>${t('dura')}</p><div class="op siete">${[1, 2, 3, 4, 5, 6, 7].map(k => `<button data-a="dura" data-v="${k}" aria-pressed="${k === sug}">${k}</button>`).join('')}</div>` : `${q ? `<p>${t('gasAntes', { q: dinero(q, { ver: true }) })}</p>` : ''}<div class="lks"><button class="lk" data-a="sub" data-v="km">${km(x.km)} km. ${t('cambiar')}</button><button class="lk" data-a="sub" data-v="otro">${o ? t('otroC') + ': ' + dinero(o, { ver: true }) : t('otroG')}</button></div>`}${cifra(x.echT)}</div>${va}${teclas(t(n ? 'ver' : 'noEche'))}</div>`;
    }
    return `<div class="${sk}">${cab}<div class="preg"><h1>${t(paso === 'km' ? 'qKm' : 'qOtro')}</h1>${paso === 'otro' ? `<p>${t('qOtroA')}</p>` : ''}${cifra(paso === 'km' ? x.kmT : x.otroT, paso === 'km' && 'km')}</div>${va}${teclas(t('listo'), 'subfin')}</div>`;
  },
  // Armar la semana tocando ratos: cuánto quedaría, contra cómo trabaja ahora
  plan() {
    const E = C.espera(S), n = C.sumaPlan(S, E, V.sel), u = C.sumaPlan(S, E, C.planUsual(S)), dif = n.neto - u.neto, dow = i => (i + 1) % 7, igual = V.sel.join() === C.planUsual(S).join(), g = dinero(n.neto);
    return `<div class="vista planea">${cabeza(t('planT'))}<div class="cielo"><h1>${t('quedarian')}</h1><output class="n gran lg${largo(g)}" id="neto">${g}</output><p>${t('horasN', { n: h1(n.horas) })}${n.horas ? ', ' + porH(n.neto / n.horas) : ''}</p><p class="dif">${igual ? t('planYa') : Math.abs(dif) < 1 ? t('planIgual') : t(dif > 0 ? 'planMas' : 'planMenos', { q: `<b>${dinero(Math.abs(dif))}</b>`, h: t('horasN', { n: h1(Math.abs(n.horas - u.horas)) }), s: n.horas > u.horas + .1 ? '+' : n.horas < u.horas - .1 ? '−' : '' })}</p></div>
    <div class="mapa"><p class="gr">${t('planA')}</p><div class="cuad7 gr7"><span></span>${Array.from({ length: 7 }, (_, i) => `<span>${dia(new Date(2026, 1, 2 + i), 'narrow')}</span>`).join('')}${C.FR.map((k, y) => `<span class="fl">${fr(k)}</span>${Array.from({ length: 7 }, (_, i) => { const w = dow(i), e = E[w][y], c = `${w}|${y}`; return `<button data-a="pon" data-v="${c}" class="f-${k}" aria-pressed="${V.sel.includes(c)}" aria-label="${dia(new Date(2026, 1, 2 + i), 'long')}, ${fr(k)}"${e === null ? ' data-no' : ''}>${e === null ? '?' : S.oculto ? '·' : Math.round(e) > 999 ? Math.round(e / 1000) + 'k' : Math.round(e)}</button>`; }).join('')}`).join('')}</div></div>
    <div class="camino"><div class="acc"><button class="pri" data-a="mejorplan">${t('planMejor')}</button><button class="lk" data-a="usual">${t('planUsual')}</button></div></div></div>`;
  },
  // El resultado: cuánto dejó cada rato por hora, y qué pasaría si cambia uno por otro
  res() {
    const d = C.todos(S).find(x => x.f === V.f), L = C.ratos(S, V.f), c = compara(L.filter(x => !x.nuevo)), neto = dinero(d.neto), solo = L.filter(x => x.hora !== undefined).length < 2, una = L.find(x => x.hora !== undefined), n = C.novedadRato(S, V.f);
    const fuerte = solo || !c ? t('unRato', { a: fr(una.k, 'E'), q: `<b>${dinero(una.hora)}</b>` }) : c.dif < c.a.hora * .08 ? t('parejo') : c.veces >= 1.5 && c.veces < 10 ? t('vale', { a: fr(c.a.k, 'E'), b: fr(c.b.k, 'D'), n: `<b>${c.veces.toFixed(1).replace('.0', '')}</b>` }) : t('valeMas', { a: fr(c.a.k, 'E'), b: fr(c.b.k, 'E'), q: `<b>${dinero(c.dif)}</b>` });
    const y = S.dias.length < 4 && S.cree, hizo = y && L.find(x => x.k === y).hora !== undefined, ap = !y ? '' : solo || !c ? hizo ? '' : t('apFalta', { a: fr(y, 'E') }) : c.dif < c.a.hora * .08 ? '' : c.a.k === y ? t('apSi') : hizo ? t('apNo', { a: fr(y, 'E') }) : t('apFalta', { a: fr(y, 'E') });
    const luego = solo || !c ? t('otroRato') : c.dif < c.a.hora * .08 ? t('parejoA') : t('cambio', { a: fr(c.a.k, 'H'), b: fr(c.b.k, 'D'), q: dinero(c.dif * 2) });
    return `<div class="vista resu f-${d.fr ? C.FR.filter(k => d.fr[k]).at(-1) : 'd'}"><div class="cab"></div><div class="cielo"><h1>${tituloDia(d)}</h1><output class="n gran lg" id="neto">${neto}</output><p>${t('deEntro', { q: dinero(d.ent) })} <button class="lk" data-a="dia" data-v="${d.f}">${t('verGastos')}</button></p></div>
    <div class="camino"><p class="porh">${t('porRato')}</p>${colum(L, { anima: true })}<p class="fuerte">${ap ? `<span>${ap}</span> ` : ''}${fuerte}</p><p class="luego">${n ? `<b>${esc(t(n.k, { q: porH(n.q), a: fr(n.f, 'E'), d: diaPl(C.aFecha(d.f).getDay()) }))}</b> ` : ''}${luego}</p><div class="acc"><button class="pri" data-a="fin">${t('listo')}</button><button class="lk" data-a="${!S.fijo && S.dias.length <= 2 ? 'fijo' : 'compratos'}">${t(!S.fijo && S.dias.length <= 2 ? 'sumarCuota' : 'mandarR')}</button></div></div></div>`;
  },
  semana() {
    const f = hoy(), ini = C.mas(C.lunes(f), -7 * (V.a || 0)), w = C.semana(S, ini), T = C.todos(S), D = Array.from({ length: 7 }, (_, i) => { const x = C.mas(ini, i); return { f: x, d: T.find(q => q.f === x) }; });
    const max = Math.max(1, ...D.map(x => x.d ? Math.max(x.d.ent, x.d.costo) : 0)), g = dinero(w.neto), mj = !V.a && C.mejorDia(S), m0 = f.slice(0, 7), mes = C.juntar(T.filter(d => d.f.startsWith(m0))), hay = S.dias.some(d => d.f < ini), cp = S.oculto ? null : C.contraPasada(S, ini, f);
    return `<div class="pag"><div class="cab"><b>${V.a ? V.a === 1 ? t('sem1') : t('semDe', { d: fechaC(C.aFecha(ini)) }) : t('sem0')}</b><button class="bic" data-a="sem" data-v="1" aria-label="${t('atras')}" ${hay ? '' : 'disabled style="opacity:.25"'}>${I.atras}</button><button class="bic" data-a="sem" data-v="-1" aria-label="${t('sig')}" ${V.a ? '' : 'disabled style="opacity:.25"'}>${I.sig}</button></div>
    ${w.n ? `<output class="n tot${largo(g)}" style="display:block">${g}</output><p>${t('deEntro', { q: dinero(w.ent) })}. ${nDias(w.n)}, ${t('horasN', { n: h1(w.min / 60) })}${w.min ? '. <b>' + t('porHora', { q: dinero(w.hora) }) + '</b>' : ''}</p>${cp === null ? '' : `<p>${t(cp >= 0 ? 'masSem' : 'menosSem', { q: dinero(Math.abs(cp)) })}</p>`}` : `<p class="gr">${t('vacia')}</p>`}
    <div class="cols">${D.map(({ f: x, d }) => { const c = d ? Math.min(d.costo, d.ent || d.costo) : 0; return `<button data-a="${d ? 'dia' : x <= f ? 'nuevo' : ''}" data-v="${x}" class="${x === f ? 'hoy' : ''}" aria-label="${fechaT(C.aFecha(x))}${d ? ', ' + dinero(d.neto) : ''}">${d ? `<em class="n">${S.oculto ? '' : corto(d.neto)}</em><i style="height:${Math.max(0, d.ent - c) / max * 140}px"></i><i style="height:${Math.max(3, c / max * 140)}px"></i>` : '<i class="vac"></i>'}<span>${dia(C.aFecha(x)).replace('.', '')}</span></button>`; }).join('')}</div>
    <div class="ley"><span>${t('quedo')} <b class="n">${dinero(w.neto)}</b></span><span>${t('gastos')} <b class="n">${dinero(w.costo)}</b></span></div>
    ${V.a ? '' : S.meta ? `<button class="reng" data-a="meta" style="display:block;margin-top:20px"><b>${t('meta')}</b><div class="barra b2"><i style="width:${Math.min(100, Math.max(0, w.neto / S.meta * 100))}%"></i></div><small>${S.oculto ? '' : w.neto >= S.meta ? t('cumplida', { m: dinero(S.meta) }) : t('faltan', { q: dinero(S.meta - w.neto), m: dinero(S.meta) })}</small></button>` : S.dias.length ? `<button class="reng" data-a="meta" style="margin-top:20px"><span>${t('meta')}</span><u>${t('ponerMeta')}</u></button>` : ''}
    ${S.dias.length && !V.a ? `<button class="reng" data-a="mes" data-v="${m0}"><span>${esc(cap(mesT(C.aFecha(f))))}<small><u>${t('verMes')}</u></small></span><span class="n">${dinero(mes.neto)}</span></button>` : ''}
    ${S.dias.length && !V.a ? ruta() : ''}
    ${mj ? `<div class="reng"><span>${esc(cap(t('mejor', { a: diaPl(mj.mejor.dia), b: diaPl(mj.peor.dia), q: dinero(mj.mejor.hora), r: dinero(mj.peor.hora) })))}</span></div>` : ''}
    ${w.n >= 2 && w.parte > 0 ? `<button class="sec" data-a="compartir" style="margin-top:20px">${t('compartir')}</button><p class="nota" style="margin-top:8px">${t('sinMontos')}</p>` : ''}
    <button class="lk" data-a="qdia" style="margin-top:12px">${t('apuntarOtro')}</button></div>${nav('semana')}`;
  },
  // El mes: un calendario donde cada día es un cuadrito de cielo y camino
  mes() {
    const m = V.m, f = hoy(), L = C.delMes(S, m), j = C.juntar(L), g = dinero(j.neto), p1 = C.aFecha(m + '-01'), hueco = (p1.getDay() + 6) % 7, N = new Date(p1.getFullYear(), p1.getMonth() + 1, 0).getDate(), cm = S.oculto ? null : C.contraMes(S, m, f), ant = C.otroMes(m, -1);
    const G = [['gas', 'gas'], ['moto', 'motoC'], ['fijo', 'fijoC'], ['otro', 'otroC']].filter(([k]) => j[k] >= .5).sort((a, b) => j[b[0]] - j[a[0]]), mx = Math.max(1, ...G.map(([k]) => j[k])), rec = L.length >= 5 && [...L].sort((a, b) => b.neto - a.neto)[0];
    const ms = Array.from({ length: 6 }, (_, i) => C.otroMes(m, i - 5)).map(x => ({ x, n: C.juntar(C.delMes(S, x)).neto })).filter((x, i, A) => A.slice(0, i + 1).some(y => y.n)), mm = Math.max(1, ...ms.map(x => x.n)), nom = x => cap(mesT(C.aFecha(x + '-01')));
    return `<div class="pag">${cabeza(nom(m) + (m.slice(0, 4) === f.slice(0, 4) ? '' : ' ' + m.slice(0, 4)))}<div class="mesn"><button class="bic" data-a="otromes" data-v="-1" aria-label="${nom(ant)}" ${S.dias.some(d => d.f < m) ? '' : 'disabled style="opacity:.25"'}>${I.atras}</button><button class="bic" data-a="otromes" data-v="1" aria-label="${nom(C.otroMes(m, 1))}" ${m < f.slice(0, 7) ? '' : 'disabled style="opacity:.25"'}>${I.sig}</button></div>
    ${j.n ? `<output class="n tot${largo(g)}" style="display:block">${g}</output><p>${t('deEntro', { q: dinero(j.ent) })}. ${nDias(j.n)}</p>${cm ? `<p><b>${t(cm.dif >= 0 ? 'masMes' : 'menosMes', { q: dinero(Math.abs(cm.dif)), m: mesT(C.aFecha(ant + '-01')) })}</b>${cm.parcial ? ' ' + t('mismoDia') : ''}</p>` : ''}` : `<p class="gr">${t('mesVacio')}</p>`}
    <div class="cal">${Array.from({ length: 7 }, (_, i) => `<span>${dia(new Date(2026, 1, 2 + i), 'narrow')}</span>`).join('')}${'<i></i>'.repeat(hueco)}${Array.from({ length: N }, (_, i) => { const x = `${m}-${String(i + 1).padStart(2, '0')}`, d = L.find(q => q.f === x), c = d && Math.min(100, Math.max(8, d.ent ? d.costo / d.ent * 100 : 100)); return `<button data-a="${d ? 'dia' : x <= f ? 'nuevo' : ''}" data-v="${x}" ${x > f ? 'disabled' : ''} class="${d ? 'si hora-' + cielo(d.fin) : ''}${x === f ? ' hoy' : ''}"${d ? ` style="--c:${c.toFixed(0)}%"` : ''} aria-label="${fechaT(C.aFecha(x))}${d ? ', ' + dinero(d.neto) : ''}">${i + 1}</button>`; }).join('')}</div>
    ${L.length ? `<p class="nota" style="margin-top:8px">${t('calA')}</p>` : ''}
    ${G.length ? `<h2>${t('enQue')}</h2>${G.map(([k, x]) => `<div class="gst"><span>${t(x)}</span><span class="n">${dinero(j[k])}</span><div class="barra"><i style="width:${(j[k] / mx * 100).toFixed(1)}%"></i></div></div>`).join('')}` : ''}
    ${rec ? `<button class="reng" data-a="dia" data-v="${rec.f}" style="margin-top:16px"><span>${t('mejorMes')}<small>${esc(fechaT(C.aFecha(rec.f)))}</small></span><span class="n">${dinero(rec.neto)}</span></button>` : ''}
    ${ms.length > 1 ? `<h2>${t('porMes')}</h2><div class="cols meses" style="grid-template-columns:repeat(${ms.length},1fr)">${ms.map(({ x, n }) => `<button data-a="mes" data-v="${x}" class="${x === m ? 'hoy' : ''}"><em class="n">${S.oculto ? '' : corto(n)}</em><i style="height:${Math.max(2, n / mm * 90)}px"></i><span>${C.aFecha(x + '-01').toLocaleDateString(S.idioma, { month: 'short' }).replace('.', '')}</span></button>`).join('')}</div>` : ''}</div>`;
  },
  // El viaje: lo que falta, y una postal por cada lugar al que ya llegó
  viaje() {
    const T = C.todos(S), k = C.kmTotal(S), r = R.lugar(k), L = R.llegadas(T).reverse(), i = R.PARADAS.indexOf(r.aqui), prox = R.PARADAS.slice(i + 1), ver = V.todas ? prox : prox.slice(0, 4), n = Math.max(1, Math.ceil(r.falta / S.km));
    return `<div class="pag viaje">${cabeza(t('viaje'))}<output class="n tot${largo(km(k) + ' km')}" style="display:block">${km(k)} km</output><p>${t('viajeA')}</p>
    <div class="suelo va hora-${cielo(horaYa())}" style="margin-top:18px!important">${R.paisaje(r.aqui[2])}<div style="left:${(2 + r.parte * 60).toFixed(1)}%">${svgMoto()}</div></div><p class="sigue"><b>${esc(sitio(r.sig))}</b><span>${t('faltaKm', { n: km(r.falta), d: nDias(n) })}</span></p>
    <h2>${t('postales', { a: new Set(L.map(x => x.i)).size, b: R.PARADAS.length })}</h2><div class="post">${L.map(x => `<button data-a="postal" data-v="${x.vuelta}|${x.i}" class="hora-${cielo(x.fin)}">${R.paisaje(x.p[2])}<span><b>${esc(sitio(x.p))}</b><small>${x.f ? fechaC(C.aFecha(x.f)) : ''}</small></span></button>`).join('')}</div>
    ${ver.length ? `<h2>${t('adelante')}</h2><ol class="adel">${ver.map(p => `<li><span>${esc(sitio(p))}</span><span>${km(p[0] - R.PARADAS[i][0] - (r.sig[0] - R.PARADAS[i][0] - r.falta))} km</span></li>`).join('')}</ol>${prox.length > ver.length ? `<button class="lk" data-a="todasp">${t('verRuta', { n: prox.length })}</button>` : ''}` : ''}</div>`;
  },
  postal() {
    const x = postalDe(V.v);
    return `<div class="vista postal hora-${cielo(x.fin)}">${cabeza('')}<div class="cielo"><h1>${x.n ? t('llegoD', { d: esc(fechaT(C.aFecha(x.f))) }) : t('salioD')}</h1><p class="lug">${esc(sitio(x.p))}</p><p class="dato">${esc(x.p[3][lenguaN()])}</p><div class="suelo">${R.paisaje(x.p[2])}${svgMoto()}</div></div>
    <div class="camino"><div class="franja"><span class="n">${km(x.vuelta * R.FIN + x.p[0])} km</span><span>${x.n ? t('enNDias', { d: nDias(x.n) }) : ''}</span></div><div class="acc"><button class="pri" data-a="mandapostal">${t('compPostal')}</button></div></div></div>`;
  },
  moto() {
    const L = S.piezas.map(p => ({ p, ...C.pieza(S, p) })).sort((a, b) => a.dias - b.dias), q = dinero(L.reduce((a, x) => a + x.apartado, 0));
    return `<div class="pag"><div class="cab"><b>${t('apartado')}</b></div><output class="n tot${largo(q)}" style="display:block">${q}</output><p class="gr" style="margin-bottom:20px">${t('apartadoA')}</p>
    ${L.map(({ p, km: k, parte, dias, apartado }) => `<button class="pz${dias ? '' : ' ya'}" data-a="pieza" data-v="${p.id}"><span><b>${t(p.id)}</b><span class="n" style="font-size:24px;font-weight:660">${dinero(apartado, { dec: apartado < 20 && C.MONEDAS[S.moneda].f < 5 })}</span></span><div class="barra"><i style="width:${(parte * 100).toFixed(1)}%"></i></div><small>${dias ? t('enDias', { n: dias }) : t('yaToca')}</small></button>`).join('')}
    ${gasto()}
    <button class="reng" data-a="kmdia"><span>${t('kmDia')}</span><span class="n">${km(S.km)}</span></button>
    <button class="reng" data-a="fijo"><span>${t('cuota')}</span>${S.fijo ? `<span class="n">${dinero(S.fijo)}</span>` : `<u>${t('agregar')}</u>`}</button><p class="nota">${t('intervalo')}</p></div>${nav('moto')}`;
  },
  pieza() {
    const p = S.piezas.find(q => q.id === V.id), x = C.pieza(S, p), c = S.cambios.filter(q => q.id === p.id).slice(0, 5), f = (k, l, v, n = '') => `<button class="reng" data-a="edit" data-v="${k}"><span>${t(l)}${n ? `<small>${n}</small>` : ''}</span><span class="n">${v}</span></button>`;
    return `<div class="pag">${cabeza(t(p.id))}<output class="n tot${largo(dinero(x.apartado))}" style="display:block">${dinero(x.apartado)}</output><p>${t('kmDe', { a: km(x.km), b: km(p.cada) })}. ${x.dias ? t('enDias', { n: x.dias }) : t('yaToca')}.</p><div class="barra" style="margin:16px 0 20px"><i style="width:${x.parte * 100}%"></i></div>
    <button class="pri" data-a="cambie">${t('yaCambie')}</button><div style="height:20px"></div>${f('costo', 'precio', dinero(p.costo), p.propio ? '' : t('ejemplo'))}${f('cada', 'cada', km(p.cada))}${f('km0', 'lleva', km(x.km))}${c.map(q => `<div class="reng"><span>${fechaC(C.aFecha(q.f))}<small>${t('cubierto', { a: dinero(q.apartado), b: dinero(q.costo) })}</small></span></div>`).join('')}</div>`;
  },
  num() { return `<div class="flujo hora-${cielo(horaYa())}">${cabeza(V.tit || '')}<div class="preg"><h1>${t(V.q)}</h1>${V.nota ? `<p>${t(V.nota)}</p>` : ''}${cifra(V.txt, V.un)}</div><div class="suelo va">${R.paisaje(R.lugar(C.kmTotal(S)).aqui[2])}</div>${teclas(t('guardar'), 'numok')}</div>`; },
  dia() {
    const d = C.todos(S).find(x => x.f === V.f); if (!d) return V = { p: 'semana' }, P.semana();
    return cuadro(d, { titulo: tituloDia(d), cab: cabeza(fechaT(C.aFecha(d.f))), pie: pieDia(d) + (d.fr ? `<p>${C.FR.filter(k => d.fr[k]).map(k => `${fr(k)}: ${dinero(d.fr[k].e)}, ${t('horasN', { n: h1(d.fr[k].min / 60) })}`).join('<br>')}</p>` : ''), abajo: `<div class="pie" style="padding-bottom:calc(12px + var(--sab))"><button class="pri" data-a="corregir">${t('corregir')}</button><button class="lk" data-a="borrar" style="width:100%;text-align:center">${t('borrar')}</button></div>` });
  },
  qdia() { return `<div class="pag">${cabeza(t('apuntarOtro'))}<h1 style="font-size:30px">${t('qDia')}</h1><input type="date" id="fecha" max="${hoy()}" value="${C.mas(hoy(), -1)}" aria-label="${t('qDia')}"><button class="pri" data-a="nuevafecha" style="margin-top:16px">${t('sig')}</button></div>`; },
  todo() {
    return `<div class="pag">${cabeza(t('borrarTodo'))}<p class="frase" style="margin:12px 0 14px">${t('borrarTodoQ')}</p><p style="margin-bottom:26px">${t('borrarTodoA', { n: nDias(S.dias.length) })}</p>
    <button class="sec" data-a="copia">${t('copia')}</button><button class="pri rojo" data-a="siborrar" style="margin-top:12px">${t('siBorrar')}</button><button class="lk" data-a="volver" style="width:100%;text-align:center;margin-top:8px">${t('noBorrar')}</button></div>`;
  },
  ajustes() {
    const op = (k, L, v) => `<div class="op">${L.map(([x, n]) => `<button data-a="${k}" data-v="${x}" aria-pressed="${x === v}">${n}</button>`).join('')}</div>`;
    return `<div class="pag">${cabeza(t('ajustes'))}<h2 style="margin-top:8px">${t('idioma')}</h2>${op('idioma', Object.entries(IDIOMAS), S.idioma)}
    <label class="reng" style="margin-top:24px"><span>${t('moneda')}</span><select id="moneda">${Object.entries(C.MONEDAS).map(([k, m]) => `<option value="${k}"${k === S.moneda ? ' selected' : ''}>${m.s} ${k}</option>`).join('')}</select></label>
    ${Tel.hayWidget() ? `<button class="reng" data-a="widget"><span><u>${t('wPoner')}</u><small>${t('wPonerA')}</small></span></button>` : ''}<button class="reng" data-a="hoja"><u>${t('hoja')}</u></button><button class="reng" data-a="copia"><u>${t('copia')}</u></button><button class="reng" data-a="traer"><u>${t('traer')}</u></button><input type="file" id="arch" accept=".json,application/json" hidden>${S.dias.length ? `<button class="reng" data-a="todo"><u>${t('borrarTodo')}</u></button>` : ''}<button class="reng" data-a="verintro"><u>${t('verIntro')}</u></button><button class="reng" data-a="privacidad"><u>${t('politica')}</u></button><p class="nota">${t('privado')}</p>
    <details class="nota"><summary>${t('creditos')}</summary><p>Sofia Sans, Sofia Sans Extra Condensed © The Sofia Sans Project Authors, SIL OFL 1.1.<br>Phosphor Icons © 2023 Phosphor Icons, MIT.<br>Capacitor © Drifty Co., MIT.</p></details></div>`;
  },
};
const cap = x => x[0].toUpperCase() + x.slice(1);
function pintar() {
  if (V.p === 'hoy' && !S.dias.length) V = S.visto ? { ...flujoDe(hoy()), primero: true } : { p: 'intro', i: 0 }; // sin nada apuntado, la app abre en la primera pregunta
  const y = V.y || 0; app.innerHTML = P[V.p](); const s = app.querySelector('.pag'); if (s) s.scrollTop = y;
  const c = V.p === 'hoy' || V.p === 'res' || V.p === 'dia' || V.p === 'postal' || V.p === 'intro' ? getComputedStyle($('.vista')).getPropertyValue('--cielo').trim() : '#FFFFFF'; $('meta[name=theme-color]')?.setAttribute('content', c);
}

// ---- apuntar un día ----
const pasoYa = () => V.sub || ['fr', ...V.x.sel, 'gas'][V.i];
function empezar(f, { junta = false } = {}) { ir({ ...flujoDe(f, junta), vuelve: { ...V } }); }
function flujoDe(f, junta) {
  const v = S.dias.find(d => d.f === f), e = v && !junta, H = S.fh || {}, ult = S.dias.at(-1)?.fr, x = { f, fr: {}, sel: [], echT: e && v.ech ? String(v.ech) : '', dura: e && v.ech ? v.dura : 0, otroT: e && v.otro ? String(v.otro) : '', kmT: '', km: e ? v.km : Math.round(S.km / 5) * 5 };
  for (const k of C.FR) { const q = e && v.fr?.[k]; x.fr[k] = { t: q ? String(q.e) : '', min: q ? q.min : H[k] || 180 }; if (e ? q : !junta && ult?.[k]) x.sel.push(k); }
  if (e && !v.fr) { const k = C.franjaDe(v.fin); x.sel = [k]; x.fr[k] = { t: String(v.ent), min: v.min }; }
  return { p: 'flujo', i: 0, x, junta };
}
function cerrarDia() {
  const x = V.x, junta = V.junta, ech = C.sumar(x.echT), F = Object.fromEntries(x.sel.map(k => [k, { e: C.sumar(x.fr[k].t), min: x.fr[k].min }])); if (!junta) S.dias = S.dias.filter(d => d.f !== x.f || (x.t = d.t, false)); S.fh = { ...S.fh, ...Object.fromEntries(x.sel.map(k => [k, x.fr[k].min])) };
  C.apuntar(S, { f: x.f, fr: F, ech, dura: x.dura || C.sugerirDura(S, ech, x.f), km: junta && !x.kmT ? 0 : x.km, otro: C.sumar(x.otroT) }, { sumar: junta, ahora: x.t || Date.now() });
  guardar(); V = { p: 'res', f: x.f, sig: x.f === hoy() ? 'hoy' : 'semana' }; pintar(); contar(x.f);
}
// Las cifras ruedan de lo que entró a lo que quedó mientras sube el camino
function contar(f) {
  const d = C.todos(S).find(x => x.f === f), o = $('#neto'); if (S.oculto || d.neto < 0 || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const fin = o.textContent; o.setAttribute('aria-label', fin); o.innerHTML = odometro(fin, dinero(d.ent)); setTimeout(() => { if (o.isConnected) o.textContent = fin; }, 2100);
}
function pedirNum(q, txt, ok, o = {}) { ir({ p: 'num', q, txt: txt ? String(txt) : '', limpio: true, ok, vuelve: { ...V }, ...o }); }

// El número corre de lo que había a lo nuevo
function subeA(de, a) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || S.oculto || Math.abs(a - de) < 1) return; const e = $('#neto'), t0 = performance.now();
  const paso = z => { const q = Math.min(1, (z - t0) / 700); if (!e.isConnected) return; e.textContent = dinero(de + (a - de) * (1 - (1 - q) ** 3)); if (q < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso);
}

// ---- imagen para compartir ----
async function imagen() {
  await document.fonts.load('700 100px Alta'); await document.fonts.load('600 40px Sofia');
  const ini = C.mas(C.lunes(hoy()), -7 * (V.a || 0)), w = C.semana(S, ini), W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const base = C.MONEDAS[S.moneda].f >= 50 ? 1000 : 100, q = Math.max(1, Math.round(w.parte * base)), y = Math.round(H * Math.min(.86, Math.max(.52, w.parte))), h = C.horaFin(S), noche = cielo(h) === 'noche';
  g.fillStyle = { dia: '#A9D6E5', tarde: '#F0B79A', noche: '#22344F' }[cielo(h)]; g.fillRect(0, 0, W, H); { const e = 2.9; g.save(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); g.translate(0, y - 160 * e); g.scale(e, e); g.fillStyle = noche ? '#fff' : '#16191C'; R.trazos(R.lugar(C.kmTotal(S)).aqui[2]).forEach((d, i) => { g.globalAlpha = i ? .17 : .1; g.fill(new Path2D(d)); }); g.restore(); } g.fillStyle = '#25292D'; g.fillRect(0, y, W, H - y); g.fillStyle = '#16191C'; g.fillRect(0, y, W, 8);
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
async function imagenPostal(x) {
  await document.fonts.load('700 100px Alta'); await document.fonts.load('600 40px Sofia');
  const W = 1080, H = 1350, y = 1090, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), h = cielo(x.fin), claro = h === 'noche' ? '#fff' : '#16191C', K = '"Noto Sans KR",sans-serif', e = 3.1;
  g.fillStyle = { dia: '#A9D6E5', tarde: '#F0B79A', noche: '#22344F' }[h]; g.fillRect(0, 0, W, H); g.fillStyle = { dia: '#FFDF7E', tarde: '#E5674A', noche: '#F1EBD3' }[h]; g.beginPath(); g.arc(800, 700, 78, 0, 7); g.fill();
  g.save(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); g.translate(0, y - 160 * e); g.scale(e, e); g.fillStyle = claro; R.trazos(x.p[2]).forEach((d, i) => { g.globalAlpha = i ? .3 : .15; g.fill(new Path2D(d)); }); g.restore();
  g.fillStyle = claro; g.font = `600 46px Sofia,${K}`; g.fillText(t('postalImg'), 72, 130); let z = 230; const n = sitio(x.p); do g.font = `760 ${z -= 6}px Alta,${K}`; while (g.measureText(n).width > W - 140); g.fillText(n, 66, 150 + z * .9);
  g.font = `500 40px Sofia,${K}`; const pal = x.p[3][lenguaN()].split(' '); let l = '', Y = 150 + z * .9 + 84; for (const w of pal) { if (g.measureText(l + w).width > W - 150) { g.fillText(l, 72, Y); Y += 52; l = ''; } l += w + ' '; } g.fillText(l, 72, Y);
  lienzoMoto(g, W - 72 - 130 * 2.2, y, 2.2, claro); g.fillStyle = '#25292D'; g.fillRect(0, y, W, H - y); g.fillStyle = '#16191C'; g.fillRect(0, y, W, 8);
  g.fillStyle = '#fff'; g.font = `760 92px Alta,${K}`; g.fillText(`${km(x.vuelta * R.FIN + x.p[0])} km`, 70, y + 118); for (let q = 0; q < W; q += 140) g.fillRect(q, H - 92, 70, 6); g.font = `700 34px Sofia,${K}`; g.fillText('Me Quedó', 72, H - 34);
  return c.toDataURL('image/png');
}

// ---- toques ----
const A = {
  // De dónde sale cada gasto
  porque(v) {
    const [k, f] = v.split('|'), i = S.dias.findIndex(d => d.f === f), d = S.dias[i], m = n => dinero(n, { dec: true });
    if (k === 'gas') { const L = S.dias.slice(0, i + 1).filter((x, j) => x.ech && i - j < x.dura); aviso(L.map(x => t('deGas', { q: m(x.ech), d: dia(C.aFecha(x.f), 'long'), n: nDias(x.dura) })).join('. '), t('listo'), () => { }); }
    else aviso(k === 'moto' ? t('deMoto', { n: km(d.km), q: S.oculto ? '···' : C.MONEDAS[S.moneda].s + (d.moto / d.km).toPrecision(2) }) : k === 'fijo' ? t('deFijo', { q: m(S.fijo), n: Math.round(S.fijo / d.fijo) || 26 }) : t('deOtro'), t('listo'), () => { });
  },
  tab(v) { casa(v); }, inicio() { const v = V, x = V.p === 'flujo' && V.x.sel.some(k => V.x.fr[k].t); casa(); if (x) aviso(t('sinGuardar'), t('seguir'), () => { V = v; pintar(); }); }, volver() { history.back(); }, ajustes() { ir({ p: 'ajustes', vuelve: { p: 'hoy' } }); },
  ojo() { S.oculto = !S.oculto; guardar(); pintar(); },
  verintro() { ir({ p: 'intro', i: 0, vuelve: { ...V } }); }, privacidad() { ir({ p: 'privacidad', vuelve: { ...V } }); },
  apuesta(k) { S.cree = k; S.visto = true; guardar(); casa(); },
  mes(v) { V.p === 'mes' ? (V.m = v, V.y = 0, pintar()) : ir({ p: 'mes', m: v, vuelve: { ...V, y: app.querySelector('.pag')?.scrollTop } }); }, otromes(v) { V.m = C.otroMes(V.m, +v); pintar(); },
  viaje() { ir({ p: 'viaje', vuelve: { ...V, y: app.querySelector('.pag')?.scrollTop } }); }, todasp() { V.todas = true; V.y = app.querySelector('.pag').scrollTop; pintar(); },
  postal(v) { ir({ p: 'postal', v, vuelve: { ...V, y: app.querySelector('.pag')?.scrollTop } }); }, async mandapostal() { Tel.compartir('me-quedo-postal.png', 'image/png', await imagenPostal(postalDe(V.v))); },
  litro() { pedirNum(C.GALON.includes(S.moneda) ? 'qGalon' : 'qLitro', S.litro, n => S.litro = n, { nota: 'qLitroA' }); }, widget() { Tel.ponerWidget(); },
  corregirhoy() { empezar(hoy()); },
  apuntar() { empezar(hoy()); }, otra() { empezar(hoy(), { junta: true }); }, nuevo(v) { empezar(v); }, corregir() { empezar(V.f); },
  tecla(k) {
    const campo = V.p === 'num' ? [V, 'txt'] : pasoYa() in V.x.fr ? [V.x.fr[pasoYa()], 't'] : [V.x, { gas: 'echT', otro: 'otroT', km: 'kmT' }[pasoYa()]], [o, c] = campo; if (!c) return; let x = o[c];
    if (k === 'x') x = o.limpio ? '' : x.slice(0, -1); else {
      if (o.limpio) x = k === '+' ? x : ''; const u = x.split('+').at(-1);
      if (k === '+') { if (!x || x.endsWith('+')) return; } else if (k === '.') { if (u.includes('.')) return; if (!u) x += '0'; } else if (u.split('.')[1]?.length >= 2 || !u.includes('.') && u.length >= 8) return; else if (u === '0') x = x.slice(0, -1);
      if (x.length > 60) return; x += k;
    }
    o.limpio = false; o[c] = x; if (c === 'echT') V.x.dura = 0; pintar();
  },
  sig() {
    const x = V.x, k = pasoYa(); if (k === 'fr' && !x.sel.length) return aviso(t('escoja')); if (x.fr[k] && !x.fr[k].t) return aviso(t('nadaEnt'));
    if (k === 'gas') { const g = C.sumar(x.echT), e = x.sel.reduce((a, q) => a + C.sumar(x.fr[q].t), 0); if (!V.junta && g / (x.dura || C.sugerirDura(S, g, x.f)) > e && V.dudo !== g) { V.dudo = g; return aviso(t('gasMucho', { q: dinero(g, { ver: true }) })); } return cerrarDia(); }
    if (V.primero && !V.i) history.pushState(1, ''); V.i++; pintar();
  },
  franja(k) { const x = V.x; x.sel = C.FR.filter(q => q === k ? !x.sel.includes(q) : x.sel.includes(q)); pintar(); },
  sub(v) { V.x[v + 'T'] = v === 'km' ? '' : V.x.otroT; V.sub = v; pintar(); }, subfin() { const n = C.sumar(V.x.kmT); if (V.sub === 'km' && n) V.x.km = Math.min(1000, Math.round(n)); V.sub = ''; pintar(); },
  plan() { ir({ p: 'plan', sel: S.plan || C.planUsual(S), vuelve: { ...V } }); }, usual() { V.sel = C.planUsual(S); S.plan = null; guardar(); pintar(); },
  pon(v) { const [w, y] = v.split('|'); if (C.espera(S)[w][y] === null) return aviso(t('planNo', { a: fr(C.FR[y], 'E') })); V.sel = V.sel.includes(v) ? V.sel.filter(x => x !== v) : [...V.sel, v].sort(); S.plan = V.sel; guardar(); pintar(); },
  mejorplan() { const de = +C.sumaPlan(S, C.espera(S), V.sel).neto; V.sel = C.planMejor(S, V.sel.length || C.planUsual(S).length); S.plan = V.sel; guardar(); pintar(); subeA(de, C.sumaPlan(S, C.espera(S), V.sel).neto); },
  celda(v) { const [d, y] = v.split('|').map(Number), c = C.mapa(S)[d][y], a = `${cap(diaPl(d))}, ${fr(C.FR[y]).toLowerCase()}`; aviso(c.n ? `${a}: ${porH(c.hora)} (${t(c.n === 1 ? 'vez' : 'veces', { n: c.n })})` : `${a}: ${t('sinProbar')}`); },
  async compratos() { Tel.compartir('me-quedo-horas.png', 'image/png', await imagenRatos(V.f)); },
  dura(v) { V.x.dura = +v; pintar(); }, hora(v) { const z = V.x.fr[pasoYa()]; z.min = Math.min(12 * 60, Math.max(30, z.min + +v)); pintar(); },
  cerrar: cerrarDia, fin() { casa(V.sig); },
  dia(v) { ir({ p: 'dia', f: v, vuelve: { ...V } }); },
  todo() { ir({ p: 'todo', vuelve: { ...V } }); },
  siborrar() {
    const v = JSON.stringify(S); S = { ...C.nuevo(S.idioma, S.moneda), visto: !!S.visto }; Tel.limpiar(); guardar(); casa();
    aviso(t('todoBorrado'), t('deshacer'), () => { S = JSON.parse(v); guardar(); casa(); });
  },
  borrar() { const f = V.f, v = JSON.stringify(S.dias); S.dias = S.dias.filter(d => d.f !== f); guardar(); casa('semana'); aviso(t('borrado'), t('deshacer'), () => { S.dias = JSON.parse(v); guardar(); pintar(); }); },
  sem(v) { V.a = Math.max(0, (V.a || 0) + +v); pintar(); }, qdia() { ir({ p: 'qdia', vuelve: { ...V } }); },
  nuevafecha() { const f = $('#fecha').value; if (!f || f > hoy()) return; S.dias.some(d => d.f === f) ? A.dia(f) : empezar(f); },
  meta() { pedirNum('qMeta', S.meta, n => S.meta = n, { nota: 'qMetaA' }); },
  fijo() { const f = V.p === 'res' ? V.f : hoy(); pedirNum('qFijo', S.fijo, n => { S.fijo = n; C.recalcularHoy(S, f); }, { nota: 'qFijoA' }); },
  kmdia() { pedirNum('kmDia', S.km, n => S.km = Math.min(600, Math.max(5, Math.round(n))), { un: 'km' }); },
  pieza(v) { ir({ p: 'pieza', id: v, vuelve: { ...V } }); },
  cambie() { const p = S.piezas.find(q => q.id === V.id); pedirNum('qCosto', p.costo, n => { if (n) { C.cambiar(S, p.id, n, hoy()); } }, { nota: 'qCostoA', tit: t(p.id) }); },
  edit(k) {
    const p = S.piezas.find(q => q.id === V.id), x = C.pieza(S, p);
    pedirNum({ costo: 'precio', cada: 'cada', km0: 'lleva' }[k], k === 'km0' ? Math.round(x.km) : p[k], n => { if (k === 'km0') p.km0 = Math.max(-x.km, n - (x.km - p.km0)); else if (n) { p[k] = n; p.propio = true; } C.recalcularHoy(S, hoy()); }, { un: k === 'costo' ? '' : 'km', tit: t(p.id) });
  },
  numok() { const n = C.sumar(V.txt); V.ok(n); guardar(); history.back(); if (V.vuelve?.p !== 'res') aviso(t('guardado')); },
  idioma(v) { S.idioma = v; poner(v); guardar(); pintar(); },
  async compartir() { Tel.compartir('mi-semana.png', 'image/png', await imagen()); },
  hoja() { Tel.compartir('me-quedo.csv', 'text/csv', C.csv(S, t('cab'))); }, copia() { Tel.compartir(`me-quedo-${hoy()}.json`, 'application/json', JSON.stringify(S)); }, traer() { $('#arch').click(); },
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && b.dataset.a) { if (app.querySelector('.pag')) V.y = app.querySelector('.pag').scrollTop; A[b.dataset.a](b.dataset.v); } });
app.addEventListener('change', async e => {
  if (e.target.id === 'moneda') { const m = e.target.value, f = C.MONEDAS[m].f / C.MONEDAS[S.moneda].f; S.moneda = m; const n = C.piezasNuevas(m); S.piezas.forEach(p => { if (!p.propio) p.costo = n.find(q => q.id === p.id).costo; }); if (S.dias.length === 1) C.recalcularHoy(S, hoy()); guardar(); pintar(); }
  if (e.target.id === 'arch' && e.target.files[0]) {
    let N; try { N = C.leerCopia(await e.target.files[0].text()); } catch { return aviso(t('copiaMala')); }
    const poner_ = () => { S = N; poner(S.idioma); guardar(); casa(); aviso(t('copiaOk', { n: S.dias.length })); };
    S.dias.length ? aviso(t('traerSeguro', { a: S.dias.length, b: N.dias.length }), t('cambiarla'), poner_) : poner_();
  }
});
document.addEventListener('keydown', e => { if (V.p !== 'num' && V.p !== 'flujo' || e.ctrlKey) return; const k = e.key === 'Backspace' ? 'x' : e.key; if (/^[0-9+.x]$/.test(k) && app.querySelector('.teclas')) { e.preventDefault(); A.tecla(k); } });
// Cada pregunta cuenta como una pantalla para el botón atrás; solo la primera pantalla de la app no tiene a dónde volver
addEventListener('popstate', () => { if (V.p === 'flujo' && V.i > 0 && (V.sub || !(V.primero && V.i === 1))) history.pushState(1, ''); volver(); });
Tel.alAtras(() => { if (V.p === 'hoy' || (V.primero || V.p === 'intro' && !V.vuelve) && !V.i) Tel.minimizar(); else if (V.p === 'semana' || V.p === 'moto' || V.p === 'res') casa(); else volver(); });
// Al volver después de un rato, se empieza en Hoy; lo que estaba escribiendo no se pierde
let ultimo = Date.now(); document.addEventListener('pointerdown', () => ultimo = Date.now());
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (V.p === 'hoy') pintar(); else if (V.primero && !V.i && V.x.f !== hoy()) casa(); else if (Date.now() - ultimo > 6e5 && !['flujo', 'num'].includes(V.p)) casa(); });

const loc = (navigator.language || 'es-GT').split('-'), I0 = { ko: 'ko', en: 'en' }[loc[0]] || 'es';
S = await Tel.leer() || C.nuevo(I0, C.monedaDe(loc[1], Intl.DateTimeFormat().resolvedOptions().timeZone)); poner(S.idioma); pintar();
if ('serviceWorker' in navigator && !Tel.esApp && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
