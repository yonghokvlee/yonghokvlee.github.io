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
// El mes en cuadritos: los primeros días pagan la moto, los demás son suyos
function tira({ solo = false } = {}) {
  const x = C.mesMoto(S, hoy()); if (!x) return ''; const m = mesT(C.aFecha(hoy())), n = x.faltan, hasta = x.celdas.length + n, tope = Math.max(x.dias, hasta);
  const f = x.libre === hoy() ? t('libreHoy', { m }) : x.libre ? t('suyo', { q: `<b>${dinero(x.suyo)}</b>`, m }) : t('faltaQ', { q: `<b>${dinero(x.falta)}</b>`, m, d: nDias(n) });
  return `<button class="tira" data-a="mes" data-v="${x.m}">${solo ? '' : `<span>${f}</span>`}<span class="tr">${Array.from({ length: tope }, (_, i) => { const c = x.celdas[i]; return `<i class="${c === undefined ? i < hasta && n ? 'pend' : '' : 'si'}"${c === undefined ? '' : ` style="--c:${Math.round(c * 100)}%"`}></i>`; }).join('')}</span></button>`;
}
const lenguaN = () => ({ es: 0, en: 1, ko: 2 })[idioma()], sitio = p => p[1][lenguaN()];
const postalDe = v => { const [a, i] = v.split('|').map(Number), L = R.llegadas(C.todos(S)); return L.find(x => x.vuelta === a && x.i === i) || L.at(-1); };
const uni = () => idioma() === 'ko' ? '' : ' '; const nDias = n => n === 1 ? t('dias1') : t('diasN', { n });

// ---- moverse ----
function ir(v, { atras = false } = {}) { if (!atras) history.pushState(1, ''); V = v; pintar(); }
const casa = (p = 'hoy') => { V = { p }; pintar(); };
function volver() {
  if (V.p === 'flujo' && V.i > 0) { if (V.i === 3) V.pasos.pop(); V.i--; return pintar(), true; }
  if (V.p === 'intro' && V.i) { V.i = 0; return pintar(), true; }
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
  return { hasta: +C.aFecha(C.mas(l, 7)), tit: t('wTit'), val: w.n || S.oculto ? dinero(w.neto) : dinero(0), sub: t('wSub', { l: sitio(r.sig), n: km(r.falta) }), nada: dinero(0) };
}

function ruta() {
  const k = C.kmTotal(S), r = R.lugar(k);
  return `<button class="ruta" data-a="viaje"><span class="reng"><span>${t('ruta')}</span><span class="n">${km(k)} km</span></span><span class="suelo va hora-${cielo(C.horaFin(S) ?? 12)}">${R.paisaje(r.aqui[2])}<div style="left:${(2 + r.parte * 60).toFixed(1)}%">${svgMoto()}</div></span><span class="tramo"><span>${esc(sitio(r.aqui))}</span><span>${esc(sitio(r.sig))}</span></span><u>${t('verViaje')}</u></button>`;
}

// ---- primera vez: la cuenta de un día de ejemplo, contada sola ----
const EJ = [['gas', 45], ['motoC', 14], ['fijoC', 25]];
const ejemplo = () => { const f = C.MONEDAS[S.moneda].f, r = n => { const e = 10 ** Math.max(0, Math.floor(Math.log10(n * f)) - 1); return Math.max(1, Math.round(n * f / e) * e); }; const ent = r(390), G = EJ.map(([k, n]) => [k, r(n)]); return { ent, G }; };
const lenguas = () => `<div class="len" role="group" aria-label="${t('idioma')}">${Object.entries(IDIOMAS).map(([k, n]) => `<button data-a="idioma" data-v="${k}" lang="${k}" aria-pressed="${k === S.idioma}">${n}</button>`).join('')}</div>`;
let relojes = [];
function contarEjemplo() {
  relojes.forEach(clearTimeout); relojes = []; const o = $('#ej'); if (!o) return;
  const { ent, G } = ejemplo(), F = [...app.querySelectorAll('.ej')], quieto = matchMedia('(prefers-reduced-motion:reduce)').matches; let v = ent;
  const fin = () => { $('#ejl').textContent = t('ejQueda'); };
  if (quieto) { v -= G.reduce((a, g) => a + g[1], 0); o.textContent = dinero(v); F.forEach(x => x.classList.add('ya')); return fin(); }
  G.forEach(([, n], i) => relojes.push(setTimeout(() => { if (!o.isConnected) return; const de = dinero(v); v -= n; o.setAttribute('aria-label', dinero(v)); o.innerHTML = odometro(dinero(v), de); F[i].classList.add('ya'); if (i === 2) fin(); }, 900 + i * 800)));
}

// Cifra sobre cada barra de la semana: sin símbolo, y 55.6k cuando no cabe
const corto = n => new Intl.NumberFormat(S.idioma === 'ko' ? 'en' : S.idioma, Math.abs(n) >= 1e4 ? { notation: 'compact', maximumSignificantDigits: 3 } : { maximumFractionDigits: 0 }).format(n).replace(/\s/g, '').replace('mil', 'k');

// ---- pantallas ----
const P = {
  hoy() {
    const f = hoy(), L = C.todos(S), d = L.find(x => x.f === f);
    const cab = `<div class="cab"><b>Me Quedó</b>${S.dias.length ? `<button class="bic" data-a="ojo" aria-label="${t(S.oculto ? 'ver1' : 'ocultar')}">${S.oculto ? I.ojoNo : I.ojo}</button>` : ''}<button class="bic" data-a="ajustes" aria-label="${t('ajustes')}">${I.ajustes}</button></div>`;
    if (S.turno) {
      const ini = new Date(S.turno.ini), viejo = ahora() - ini > 18 * 36e5;
      return `<div class="vista hora-${cielo(horaYa())}">${cab}<div class="cielo"><p class="frase">${t('rodando', { h: viejo ? fechaC(ini) : horaT(ini) })}</p><p style="margin-top:14px">${t(viejo ? 'viejo' : 'guarde')}</p>${horizonte()}</div><div class="camino anda"><div class="franja"></div><div class="acc"><button class="pri" data-a="termine">${t(viejo ? 'apuntarEse' : 'termine')}</button><button class="lk" data-a="nosali">${t(viejo ? 'descartar' : 'noSali')}</button></div></div></div>${nav('hoy')}`;
    }
    if (d) return cuadro(d, { titulo: tituloDia(d), cab, pie: pieDia(d) + tira() + `<div class="lks"><button class="lk" data-a="corregirhoy">${t('corregirHoy')}</button><button class="lk" data-a="otra">${t('otraSalida')}</button></div>`, abajo: nav('hoy') });
    const w = C.semana(S, C.lunes(f)), px = C.proxima(S), x = C.mesMoto(S, f), mm = mesT(C.aFecha(f)), g = dinero(x.suyo);
    const mj = C.mejorDia(S), gf = dinero(x.falta), lin = (a, v, l, q) => `<button class="lin" data-a="${a}" data-v="${v}"><span>${esc(l)}</span><b class="n">${q}</b></button>`;
    const N = [lin('mes', x.m, t('cuestaMes', { m: mm }), dinero(x.costo)), lin('tab', 'semana', t('sem0'), dinero(w.neto))]; if (px && px.dias <= 5) N.push(lin('tab', 'moto', t(px.p.id), px.dias ? t('enN', { n: nDias(px.dias) }) : t('yaToca'))); else if (mj) N.push(lin('tab', 'semana', t('mejorL', { d: diaPl(mj.mejor.dia) }), t('porH', { q: dinero(mj.mejor.hora) })));
    return `<div class="vista hora-${cielo(horaYa())}">${cab}<div class="cielo">${x.libre ? `<h1>${t('suyoT', { m: mm })}</h1><output class="n gran${largo(g)}">${g}</output><p>${t('suyoA')}</p>` : `<h1>${t('faltaT', { m: mm })}</h1><output class="n gran${largo(gf)}">${gf}</output><p class="exp">${t('faltaA', { d: nDias(x.faltan) })}</p>`}${tira({ solo: true })}
    ${N.join('')}${horizonte()}</div>
    <div class="camino"><div class="acc"><button class="pri" data-a="apuntar">${t('apuntarHoy')}</button><button class="lk" data-a="salgo">${t('salgo')}</button></div></div></div>${nav('hoy')}`;
  },
  // Solo la primera vez: qué es la app, en dos pantallas
  intro() {
    if (V.i) return P.ejemplo();
    return `<div class="vista intro hora-${cielo(horaYa())}">${V.vuelve ? cabeza('Me Quedó') : `<div class="cab"><b>Me Quedó</b>${lenguas()}</div>`}
    <div class="cielo"><p class="frase">${t('intro')}</p>${horizonte()}</div>
    <div class="camino"><div class="anual ola" aria-hidden="true">${Array.from({ length: 312 }, (_, i) => `<i style="--i:${i % 26 + Math.floor(i / 26) * 3}"></i>`).join('')}</div><p class="ano">${t('introA')}</p><div class="acc"><button class="pri" data-a="introfin">${t('averiguar')}</button><button class="lk" data-a="intro2">${t('verEj')}</button></div></div></div>`;
  },
  privacidad() {
    const x = POLITICA[S.idioma];
    return `<div class="pag">${cabeza(x.tit)}<p class="gr">${x.pie.replace('{f}', FECHA)}</p>${x.P.map(([a, b]) => `<h2 style="margin-top:22px">${a}</h2><p>${b}</p>`).join('')}${CORREO ? `<p style="margin-top:22px">${x.contacto.replace('{c}', CORREO)}</p>` : ''}</div>`;
  },
  ejemplo() {
    const { ent, G } = ejemplo(), x = dinero(ent);
    return `<div class="vista ini hora-${cielo(horaYa())}">${cabeza(t('ejemploD'))}
    <div class="cielo"><p class="frase">${t('primera')}</p><p class="ejl" id="ejl">${t('ejEntra')}</p><output class="n gran${largo(x)}" id="ej">${x}</output>${horizonte()}</div>
    <div class="camino"><div class="ejs">${G.map(([k, n]) => `<div class="franja ej"><span>${t(k)}</span><span class="n">−${dinero(n)}</span></div>`).join('')}</div><div class="acc"><button class="pri" data-a="${V.p === 'intro' ? 'introfin' : 'volver'}">${t(V.p === 'intro' ? 'empezar' : 'miDia')}</button></div></div></div>`;
  },
  flujo() {
    const x = V.x, paso = V.pasos[V.i], sk = `flujo hora-${cielo(x.fin)}`, va = `<div class="suelo va">${R.paisaje(R.lugar(C.kmTotal(S, C.mas(x.f, -1))).aqui[2])}<div style="left:${[2, 30, 58, 58][V.i]}%">${svgMoto()}</div></div>`, cab = cabeza(x.f === hoy() ? t('hoy') : fechaT(C.aFecha(x.f)), { paso: V.i < 3 && `${V.i + 1} / ${V.primero ? 2 : 3}` });
    if (paso === 'ent' && V.primero) return `<div class="${sk} primero"><div class="cab"><b>Me Quedó</b>${lenguas()}</div><div class="preg"><h1>${t('qEnt1')}</h1><p>${t(x.entT ? 'qEntA' : 'qEnt1A')}</p><div class="lks"><button class="lk" data-a="ejemplo">${t('verEj')}</button><button class="lk" data-a="traer">${t('yaTengo')}</button><input type="file" id="arch" accept=".json,application/json" hidden></div>${cifra(x.entT)}</div>${va}${teclas(t('sig'))}</div>`;
    if (paso === 'ent') return `<div class="${sk}">${cab}<div class="preg"><h1>${t(V.junta ? 'qMas' : 'qEnt')}</h1><p>${V.junta ? t('qMasA', { q: dinero(S.dias.find(d => d.f === x.f)?.ent || 0, { ver: true }) }) : t('qEntA')}</p>${cifra(x.entT)}</div>${va}${teclas(t('sig'))}</div>`;
    if (paso === 'gas') {
      const n = C.sumar(x.echT), q = V.junta ? 0 : C.quedaGas(S, x.f), sug = x.dura || C.sugerirDura(S, n, x.f);
      return `<div class="${sk}">${cab}<div class="preg"><h1>${t('qGas')}</h1>${n ? `<p>${t('dura')}</p><div class="op siete">${[1, 2, 3, 4, 5, 6, 7].map(k => `<button data-a="dura" data-v="${k}" aria-pressed="${k === sug}">${k}</button>`).join('')}</div>` : q ? `<p>${t('gasAntes', { q: dinero(q, { ver: true }) })}</p>` : ''}${cifra(x.echT)}</div>${va}${teclas(t(n ? V.primero ? 'ver' : 'sig' : 'noEche'))}</div>`;
    }
    if (paso === 'otro' || paso === 'km') return `<div class="${sk}">${cab}<div class="preg"><h1>${t(paso === 'km' ? 'qKm' : 'qOtro')}</h1>${paso === 'otro' ? `<p>${t('qOtroA')}</p>` : ''}${cifra(paso === 'km' ? x.kmT : x.otroT, paso === 'km' && 'km')}</div>${va}${teclas(t('listo'), 'subpaso')}</div>`;
    const K = [['poco', .6], ['normal', 1], ['mucho', 1.5]].map(([k, z]) => [k, Math.round(S.km * z / 5) * 5]), o = C.sumar(x.otroT);
    return `<div class="${sk}">${cab}<div class="preg"><h1>${t('qJor')}</h1><div class="lab">${t('horas')}</div><div class="cont"><button data-a="hora" data-v="-30" aria-label="${t('menos')}">−</button><output class="n">${t('horasN', { n: h1(x.min / 60) })}</output><button data-a="hora" data-v="30" aria-label="${t('mas')}">+</button></div>
    <div class="lab">${t('rodo')}</div><div class="op igual">${K.map(([k, n]) => `<button data-a="km" data-v="${n}" aria-pressed="${n === x.km}">${t(k)}<small>${n} km</small></button>`).join('')}</div><div class="lks"><button class="lk" data-a="kmexacto">${K.some(k => k[1] === x.km) ? t('exacto') : km(x.km) + ' km'}</button><button class="lk" data-a="otro">${o ? t('otroC') + ': ' + dinero(o, { ver: true }) : t('otroG')}</button></div></div>${va}<div class="pie asf"><button class="pri" data-a="cerrar">${t('ver')}</button></div></div>`;
  },
  // El primer resultado: lo que le quedó hoy y cuántos días del año trabaja para la moto
  primer(d) {
    const m = C.diasMoto(d), F = [['gas', 'gas'], ['moto', 'motoC'], ['fijo', 'cuotaMoto']], neto = dinero(Math.max(0, d.neto)), q = F.flatMap(([k]) => Array(m[k]).fill(k));
    return `<div class="vista primer hora-${cielo(d.fin)}"><div class="cab"><b>Me Quedó</b></div><div class="cielo"><h1>${tituloDia(d)}</h1><output class="n gran${largo(neto)}" id="neto">${d.neto < 0 ? dinero(d.neto) : neto}</output><p>${t('deEntro', { q: dinero(d.ent) })}</p><div class="suelo">${R.paisaje('agua')}${svgMoto()}</div></div>
    <div class="camino">${F.filter(([k]) => k !== 'fijo' || d.fijo).map(([k, x]) => `<button class="franja c-${k}" data-a="${{ gas: 'porque', moto: 'jornada', fijo: 'fijo' }[k]}" data-v="${k}|${d.f}"><span>${t(x)}<small>${k === 'moto' ? t('contamos', { k: km(d.km) }) : k === 'fijo' ? t('entre', { q: dinero(S.fijo) }) : ''}</small></span><span class="n">−${dinero(d[k])}</span></button>`).join('')}
    <div class="anual" data-n="${m.n}" aria-hidden="true">${Array.from({ length: m.total }, (_, i) => `<i${q[i] ? ` class="c-${q[i]}"` : ''}></i>`).join('')}</div><p class="ano">${t('alAno', { n: `<b><span id="reloj">${m.n}</span>${uni()}${t('dias')}</b>` })}</p>
    <div class="acc">${S.fijo || S.sinCuota ? `<button class="pri" data-a="fin">${t('listo')}</button><button class="lk" data-a="compano">${t('mandar')}</button>` : `<button class="pri" data-a="fijo">${t('sumarCuota')}</button><button class="lk" data-a="sincuota">${t('noPago')}</button>`}</div></div></div>`;
  },
  res() {
    const d = C.todos(S).find(x => x.f === V.f); if (S.dias.length === 1) return P.primer(d); const de = R.lugar(C.kmTotal(S, V.f) - d.km), ll = R.lugar(C.kmTotal(S, V.f)).aqui !== de.aqui, cuota = !S.fijo && S.dias.length <= 3;
    
    const pide = Tel.puedeAvisar && S.aviso === null && S.dias.length >= 2;
    return cuadro(d, { anima: true, hor: { desde: ll && de.aqui }, titulo: tituloDia(d), cab: '<div class="cab"></div>', pie: pieDia(d) + tira() + (cuota ? `<p><button class="lk" data-a="fijo">${t('sumarCuota')}</button></p>` : ''), abajo: `<div class="pie" style="padding-bottom:calc(16px + var(--sab))">${pide ? `<p style="margin-bottom:8px">${t('pedirAviso')}</p><div class="op igual" style="margin:0 0 10px"><button data-a="aviso" data-v="1">${t('si')}</button><button data-a="aviso" data-v="">${t('no')}</button></div>` : ''}<button class="pri" data-a="fin">${t('listo')}</button></div>` });
  },
  // Una vez al mes: el día en que termina de pagar la moto
  libre() {
    const x = C.mesMoto(S, hoy()), m = mesT(C.aFecha(hoy()));
    return `<div class="vista libre"><div class="cab"><b>Me Quedó</b></div><div class="cielo"><p class="frase">${t('libreT')}</p><p class="luego">${t('libreA', { m, d: fechaT(C.aFecha(hoy())) })}</p><div class="tr grande">${x.celdas.map((c, i) => `<i class="si" style="--c:${Math.round(c * 100)}%;--i:${i}"></i>`).join('')}${Array.from({ length: Math.max(0, x.dias - x.celdas.length) }, (_, i) => `<i class="mio" style="--i:${i + x.celdas.length}"></i>`).join('')}</div><p class="luego">${t('libreB', { n: nDias(Math.max(1, x.dias - x.celdas.length)) })}</p><div class="suelo">${R.paisaje(R.lugar(C.kmTotal(S)).aqui[2])}${svgMoto()}</div></div>
    <div class="camino"><div class="acc"><button class="pri" data-a="fin">${t('listo')}</button><button class="lk" data-a="mandalibre">${t('mandar')}</button></div></div></div>`;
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
    ${m === f.slice(0, 7) && S.dias.length ? (x => `<h2>${esc(t('cuestaMes', { m: mesT(p1) }))}</h2><p class="gr">${t('cuestaA', { n: x.dias })}</p>${[['gas', 'gas'], ['moto', 'motoC'], ['fijo', 'fijoC']].filter(([k]) => x[k]).map(([k, l]) => `<div class="reng fina"><span>${t(l)}</span><span class="n">${dinero(x[k])}</span></div>`).join('')}<div class="reng fina"><b>${t(x.libre ? 'pagadaEl' : 'yaLleva', { d: x.libre ? fechaC(C.aFecha(x.libre)) : '' })}</b><span class="n">${dinero(Math.min(x.hecho, x.costo))} / ${dinero(x.costo)}</span></div>`)(C.mesMoto(S, f)) : ''}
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
    return cuadro(d, { titulo: tituloDia(d), cab: cabeza(fechaT(C.aFecha(d.f))), pie: pieDia(d), abajo: `<div class="pie" style="padding-bottom:calc(12px + var(--sab))"><button class="pri" data-a="corregir">${t('corregir')}</button><button class="lk" data-a="borrar" style="width:100%;text-align:center">${t('borrar')}</button></div>` });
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
    ${Tel.puedeAvisar ? `<div class="reng" style="display:block"><b>${t('recordar')}</b><small>${t('recordarA')}</small>${op('aviso', [['1', t('si')], ['', t('no')]], S.aviso ? '1' : '')}</div>` : ''}
    ${Tel.hayWidget() ? `<button class="reng" data-a="widget"><span><u>${t('wPoner')}</u><small>${t('wPonerA')}</small></span></button>` : ''}<button class="reng" data-a="hoja"><u>${t('hoja')}</u></button><button class="reng" data-a="copia"><u>${t('copia')}</u></button><button class="reng" data-a="traer"><u>${t('traer')}</u></button><input type="file" id="arch" accept=".json,application/json" hidden>${S.dias.length ? `<button class="reng" data-a="todo"><u>${t('borrarTodo')}</u></button>` : ''}<button class="reng" data-a="verintro"><u>${t('verIntro')}</u></button><button class="reng" data-a="privacidad"><u>${t('politica')}</u></button><p class="nota">${t('privado')}</p>
    <details class="nota"><summary>${t('creditos')}</summary><p>Sofia Sans, Sofia Sans Extra Condensed © The Sofia Sans Project Authors, SIL OFL 1.1.<br>Phosphor Icons © 2023 Phosphor Icons, MIT.<br>Capacitor © Drifty Co., MIT.</p></details></div>`;
  },
};
const cap = x => x[0].toUpperCase() + x.slice(1);
// Los días se van pintando uno por uno, cada gasto con su color
function correr(espera, de = 0) {
  const v = $('.anual'); if (!v || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const n = +v.dataset.n, o = $('#reloj'), L = [...v.children], t0 = performance.now(); L.forEach((x, i) => i >= de && x.classList.add('no')); o.textContent = de; if (!de) v.parentNode.classList.add('va1'); v.parentNode.style.setProperty('--e', espera + 'ms');
  (function paso(a) { if (!o.isConnected) return; const p = Math.min(1, Math.max(0, (a - t0 - espera) / 2200)), k = Math.round(de + (n - de) * p); o.textContent = k; L.forEach((x, i) => (i < k || i >= n) && x.classList.remove('no')); if (p < 1) requestAnimationFrame(paso); })(t0);
}
function pintar() {
  if (V.p === 'hoy' && !S.dias.length && !S.turno) V = S.visto ? { ...flujoDe(hoy()), pasos: ['ent', 'gas'], primero: true } : { p: 'intro', i: 0 }; // sin nada apuntado, la app abre en la primera pregunta
  const y = V.y || 0; app.innerHTML = P[V.p](); const s = app.querySelector('.pag'); if (s) s.scrollTop = y;
  if (V.p !== 'intro' || V.i) contarEjemplo(); { const a = $('.primer .anual'); if (a && V.van && a.dataset.n !== V.van) { correr(300, +V.van); V.van = a.dataset.n; } }
  const c = V.p === 'hoy' || V.p === 'res' || V.p === 'dia' || V.p === 'postal' || V.p === 'libre' || V.p === 'ejemplo' || V.p === 'intro' ? getComputedStyle($('.vista')).getPropertyValue('--cielo').trim() : '#FFFFFF'; $('meta[name=theme-color]')?.setAttribute('content', c);
}

// ---- apuntar un día ----
function empezar(f, { junta = false } = {}) { ir({ ...flujoDe(f, junta), vuelve: { ...V } }); }
function flujoDe(f, junta) {
  const v = S.dias.find(d => d.f === f), e = v && !junta, ini = S.turno && new Date(S.turno.ini), pasado = ini && (ahora() - ini) / 6e4;
  const x = { f, entT: e ? String(v.ent) : '', echT: e && v.ech ? String(v.ech) : '', dura: e && v.ech ? v.dura : 0, otroT: e && v.otro ? String(v.otro) : '', kmT: '', km: e ? v.km : Math.round(S.km / 5) * 5,
    min: e ? v.min : pasado && pasado < 18 * 60 ? Math.max(30, Math.round(pasado / 30) * 30) : S.horas * 60, fin: e ? v.fin : f === hoy() || pasado && pasado < 18 * 60 ? ahora().getHours() : C.horaFin(S) ?? 18 };
  return { p: 'flujo', i: 0, pasos: ['ent', 'gas', 'jor'], x, junta };
}
function cerrarDia() {
  const x = V.x, junta = V.junta; const ech = C.sumar(x.echT); if (!junta) S.dias = S.dias.filter(d => d.f !== x.f || (x.t = d.t, false));
  C.apuntar(S, { f: x.f, ent: C.sumar(x.entT), ech, dura: x.dura || C.sugerirDura(S, ech, x.f), min: x.min, km: x.km, otro: C.sumar(x.otroT), fin: x.fin }, { sumar: junta, ahora: x.t || Date.now() });
  if (S.turno && x.f === C.fecha(new Date(S.turno.ini))) { S.turno = null; Tel.avisar(null); }
  if (V.primero) S.dias[0].sup = true; // las horas y los km del primer día son supuestos hasta que los corrija
  guardar(); V = { p: 'res', f: x.f, sig: x.f === hoy() ? 'hoy' : 'semana' }; pintar(); contar(x.f);
}
// Las cifras ruedan de lo que entró a lo que quedó mientras sube el camino
function contar(f) {
  const d = C.todos(S).find(x => x.f === f), o = $('#neto'); if (S.oculto || d.neto < 0 || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  correr(1900); V.van = $('.anual')?.dataset.n; const fin = o.textContent; o.setAttribute('aria-label', fin); o.innerHTML = odometro(fin, dinero(d.ent)); setTimeout(() => { if (o.isConnected) o.textContent = fin; }, 2100);
}
function pedirNum(q, txt, ok, o = {}) { ir({ p: 'num', q, txt: txt ? String(txt) : '', limpio: true, ok, vuelve: { ...V }, ...o }); }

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

async function imagenLibre() {
  await document.fonts.load('700 100px Alta'); await document.fonts.load('600 40px Sofia');
  const W = 1080, H = 1350, y = 1130, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), K = '"Noto Sans KR",sans-serif', x = C.mesMoto(S, hoy()), w = (W - 144) / Math.max(x.dias, x.celdas.length), T = t('libreT'); g.fillStyle = '#FFB400'; g.fillRect(0, 0, W, H); g.fillStyle = '#16191C';
  let z = 230; const L = T.split(' ').reduce((a, p) => { if (a.length && (a.at(-1) + ' ' + p).length <= 11) a[a.length - 1] += ' ' + p; else a.push(p); return a; }, []); do g.font = `760 ${z -= 6}px Alta,${K}`; while (L.some(l => g.measureText(l).width > W - 140)); L.forEach((l, i) => g.fillText(l, 66, 260 + i * z * .95)); const Y = 260 + L.length * z * .95;
  g.font = `600 44px Sofia,${K}`; g.fillText(fechaT(C.aFecha(hoy())), 72, Y); for (let i = 0; i < Math.max(x.dias, x.celdas.length); i++) { g.fillStyle = i < x.celdas.length && x.celdas[i] > .5 ? '#16191C' : '#fff'; g.fillRect(72 + i * w, Y + 50, w - 6, 90); }
  lienzoMoto(g, W - 72 - 130 * 2.2, y, 2.2, '#16191C'); g.fillStyle = '#25292D'; g.fillRect(0, y, W, H - y); g.fillStyle = '#fff'; for (let q = 0; q < W; q += 140) g.fillRect(q, H - 112, 70, 6); g.font = `700 34px Sofia,${K}`; g.fillText('Me Quedó', 72, H - 44); return c.toDataURL('image/png');
}
async function imagenAno() {
  await document.fonts.load('700 100px Alta'); await document.fonts.load('600 40px Sofia');
  const m = C.diasMoto(C.todos(S)[0]), W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), K = '"Noto Sans KR",sans-serif', q = ['gas', 'moto', 'fijo'].flatMap(k => Array(m[k]).fill(k)), col = { gas: '#FFB400', moto: '#F07A3A', fijo: '#E9503E' };
  g.fillStyle = '#25292D'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = `600 46px Sofia,${K}`; g.fillText(t('anoImg'), 72, 130); g.fillStyle = '#FFB400'; g.font = `760 300px Alta,${K}`; g.fillText(`${m.n}${uni()}${t('dias')}`, 62, 390); g.fillStyle = '#fff'; g.font = `600 46px Sofia,${K}`; g.fillText(t('anoImg2'), 72, 480);
  const w = (W - 144 + 6) / 26; for (let i = 0; i < m.total; i++) { g.fillStyle = col[q[i]] || '#4A5259'; g.fillRect(72 + i % 26 * w, 550 + Math.floor(i / 26) * 48, w - 6, 40); }
  g.fillStyle = '#C9CED2'; g.font = `500 34px Sofia,${K}`; g.fillText(t('cuadros'), 72, 1172); lienzoMoto(g, W - 72 - 130 * 1.1, H - 40, 1.1, '#fff'); g.fillStyle = '#fff'; g.font = `700 34px Sofia,${K}`; g.fillText('Me Quedó', 72, H - 48);
  return c.toDataURL('image/png');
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
  tab(v) { casa(v); }, inicio() { const v = V, x = V.p === 'flujo' && V.x.entT; casa(); if (x) aviso(t('sinGuardar'), t('seguir'), () => { V = v; pintar(); }); }, volver() { history.back(); }, ajustes() { ir({ p: 'ajustes', vuelve: { p: 'hoy' } }); },
  ojo() { S.oculto = !S.oculto; guardar(); pintar(); },
  salgo() { S.turno = { ini: Date.now() }; guardar(); if (S.aviso) Tel.avisar(new Date(Date.now() + (S.horas + 1) * 36e5)); pintar(); },
  nosali() { const v = S.turno; S.turno = null; Tel.avisar(null); guardar(); pintar(); aviso(t('borrado'), t('deshacer'), () => { S.turno = v; guardar(); pintar(); }); },
  termine() { const f = C.fecha(new Date(S.turno.ini)); empezar(f, { junta: S.dias.some(d => d.f === f) }); },
  intro2() { ir({ ...V, i: 1 }); }, verintro() { ir({ p: 'intro', i: 0, vuelve: { ...V } }); }, privacidad() { ir({ p: 'privacidad', vuelve: { ...V } }); },
  introfin() { S.visto = true; guardar(); casa(); },
  mes(v) { V.p === 'mes' ? (V.m = v, V.y = 0, pintar()) : ir({ p: 'mes', m: v, vuelve: { ...V, y: app.querySelector('.pag')?.scrollTop } }); }, otromes(v) { V.m = C.otroMes(V.m, +v); pintar(); },
  viaje() { ir({ p: 'viaje', vuelve: { ...V, y: app.querySelector('.pag')?.scrollTop } }); }, todasp() { V.todas = true; V.y = app.querySelector('.pag').scrollTop; pintar(); },
  postal(v) { ir({ p: 'postal', v, vuelve: { ...V, y: app.querySelector('.pag')?.scrollTop } }); }, async mandapostal() { Tel.compartir('me-quedo-postal.png', 'image/png', await imagenPostal(postalDe(V.v))); },
  litro() { pedirNum(C.GALON.includes(S.moneda) ? 'qGalon' : 'qLitro', S.litro, n => S.litro = n, { nota: 'qLitroA' }); }, widget() { Tel.ponerWidget(); },
  corregirhoy() { empezar(hoy()); },
  ejemplo() { ir({ p: 'ejemplo', vuelve: { ...V } }); }, apuntar() { empezar(hoy()); }, otra() { empezar(hoy(), { junta: true }); }, nuevo(v) { empezar(v); }, corregir() { empezar(V.f); },
  tecla(k) {
    const campo = V.p === 'num' ? [V, 'txt'] : [V.x, { ent: 'entT', gas: 'echT', otro: 'otroT', km: 'kmT' }[V.pasos[V.i]]], [o, c] = campo; let x = o[c];
    if (k === 'x') x = o.limpio ? '' : x.slice(0, -1); else {
      if (o.limpio) x = k === '+' ? x : ''; const u = x.split('+').at(-1);
      if (k === '+') { if (!x || x.endsWith('+')) return; } else if (k === '.') { if (u.includes('.')) return; if (!u) x += '0'; } else if (u.split('.')[1]?.length >= 2 || !u.includes('.') && u.length >= 8) return; else if (u === '0') x = x.slice(0, -1);
      if (x.length > 60) return; x += k;
    }
    o.limpio = false; o[c] = x; if (c === 'echT') V.x.dura = 0; pintar();
  },
  sig() { if (V.pasos[V.i] === 'ent' && !V.x.entT) return aviso(t('nadaEnt')); { const g = C.sumar(V.x.echT); if (V.pasos[V.i] === 'gas' && !V.junta && g / (V.x.dura || C.sugerirDura(S, g, V.x.f)) > C.sumar(V.x.entT) && V.dudo !== g) { V.dudo = g; return aviso(t('gasMucho', { q: dinero(g, { ver: true }) })); } } if (V.primero && V.i) return cerrarDia(); if (V.primero) history.pushState(1, ''); V.i++; pintar(); },
  sincuota() { S.sinCuota = true; guardar(); pintar(); }, async mandalibre() { Tel.compartir('me-quedo-libre.png', 'image/png', await imagenLibre()); },
  jornada() { empezar(V.f); V.i = 2; pintar(); }, async compano() { Tel.compartir('me-quedo-dias.png', 'image/png', await imagenAno()); },
  dura(v) { V.x.dura = +v; pintar(); }, hora(v) { V.x.min = Math.min(20 * 60, Math.max(30, V.x.min + +v)); pintar(); }, km(v) { V.x.km = +v; pintar(); },
  kmexacto() { V.x.kmT = ''; V.pasos.push('km'); V.i = 3; pintar(); }, otro() { V.pasos.push('otro'); V.i = 3; pintar(); },
  subpaso() { const p = V.pasos.pop(); if (p === 'km' && C.sumar(V.x.kmT)) V.x.km = Math.min(1000, Math.round(C.sumar(V.x.kmT))); V.i = 2; pintar(); },
  cerrar: cerrarDia, fin() { if (V.p === 'res' && S.dias.length > 1 && V.f === hoy() && C.mesMoto(S, hoy()).libre === hoy()) { V = { p: 'libre', sig: V.sig }; return pintar(); } casa(V.sig); },
  dia(v) { ir({ p: 'dia', f: v, vuelve: { ...V } }); },
  todo() { ir({ p: 'todo', vuelve: { ...V } }); },
  siborrar() {
    const v = JSON.stringify(S); S = { ...C.nuevo(S.idioma, S.moneda), visto: !!S.visto }; Tel.avisar(null); Tel.limpiar(); guardar(); casa();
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
  async aviso(v) { S.aviso = !!v && await Tel.permiso(); if (S.turno) Tel.avisar(S.aviso ? new Date(S.turno.ini + (S.horas + 1) * 36e5) : null); guardar(); if (V.p === 'res') casa(V.sig); else pintar(); },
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
addEventListener('popstate', () => { if (V.p === 'flujo' && V.i > 0 && !(V.primero && V.i === 1)) history.pushState(1, ''); volver(); });
Tel.alAtras(() => { if (V.p === 'hoy' || (V.primero || V.p === 'intro' && !V.vuelve) && !V.i) Tel.minimizar(); else if (V.p === 'semana' || V.p === 'moto' || V.p === 'res' || V.p === 'libre') casa(); else volver(); });
// Al volver después de un rato, se empieza en Hoy; lo que estaba escribiendo no se pierde
let ultimo = Date.now(); document.addEventListener('pointerdown', () => ultimo = Date.now());
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (V.p === 'hoy') pintar(); else if (V.primero && !V.i && (!V.x.entT || V.x.f !== hoy())) casa(); else if (Date.now() - ultimo > 6e5 && !['flujo', 'num'].includes(V.p)) casa(); });

const loc = (navigator.language || 'es-GT').split('-'), I0 = { ko: 'ko', en: 'en' }[loc[0]] || 'es';
S = await Tel.leer() || C.nuevo(I0, C.monedaDe(loc[1], Intl.DateTimeFormat().resolvedOptions().timeZone)); poner(S.idioma); pintar();
if ('serviceWorker' in navigator && !Tel.puedeAvisar && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
