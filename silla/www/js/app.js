import * as C from './core.js';
import { T, fDia, fMes, fCorta as fCorta0, fLarga, fHora, dicha, fRatos, fDur, fMon, inicial, nomSem, nomSrv, mensaje, idiomaCli } from './textos.js';
import * as A from './almacen.js';
import * as N from './avisos.js';
import * as F from './fotos.js';
import { I } from './iconos.js';
import { portada, trazo } from './portada.js';
import { ejemplo } from './ejemplo.js';
import { lee, leeVarias, apunte } from './frase.js';

/* Esmaltes: [fondo, texto] */
export const COLORES = [['#F2643F', '#1B181A'], ['#F1C3BC', '#1B181A'], ['#4B2A24', '#fff'], ['#DCC3AC', '#1B181A'], ['#26314F', '#fff'], ['#93AABA', '#1B181A'], ['#55603F', '#fff'], ['#DDA63A', '#1B181A']];
const MIT = 'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.';
// Los mismos esmaltes, aguados sobre blanco: así el nombre se lee siempre en tinta
const TINTES = COLORES.map(([c]) => '#' + [1, 3, 5].map(i => Math.round(255 - (255 - parseInt(c.slice(i, i + 2), 16)) * .3).toString(16).padStart(2, '0')).join(''));
const PX = 1.2, $ = q => document.querySelector(q);
let recien = '', sinGuardar = false, roto = null, s, L = 'es', x = T.es, dia, vista = 'dia', hoja = null, aviso = null, filtro = '', relojAviso = 0, relojHora = 0;

const e = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** Una fecha lejana lleva su año: «20 nov» a secas parece la de este. */
const conAno = (t, d) => Math.abs(C.entre(C.ahora().d, d)) < 180 ? t : L === 'ko' ? `${d.slice(0, 4)}년 ${t}` : `${t}${L === 'en' ? ',' : ''} ${d.slice(0, 4)}`, fCorta = (l, d) => conAno(fCorta0(l, d), d);
const sim = () => (C.PAISES[s.cfg.pais] || C.PAISES.GT)[0];
const mon = n => fMon(sim(), n);
const color = (c, n) => { const k = C.servicio(s, c.srv?.[0])?.col ?? 4; return n ? k : COLORES[k]; };
/** El día en miniatura: cada cita con su color y a su hora, y en blanco lo que queda libre. */
function mapa(d) {
  const j = C.jornada(s, d), l = C.delDia(s, d); if (!j && !l.length) return '<u class="sin"></u>';
  const a = Math.min(j ? j[0] : 1440, ...l.map(c => c.h)), b = Math.max(j ? j[1] : 0, ...l.map(c => c.h + c.dur));
  const g = C.equipo(s);
  return `<u>${l.map(c => { const k = g.findIndex(q => q.id === c.eq); return `<i style="${k < 0 ? '' : `left:${k / g.length * 100}%;right:${(1 - (k + 1) / g.length) * 100}%;`}top:${(c.h - a) / (b - a) * 100}%;height:${c.dur / (b - a) * 100}%;background:${c.cli ? COLORES[color(c, 1)][0] : '#D3CED0'}"></i>`; }).join('')}</u>`;
}
const ANCHA = matchMedia('(min-width: 900px)'), SIN = ['es', 'en', 'ko'].map(l => T[l].dePaso), SOY = ['es', 'en', 'ko'].map(l => T[l].yo);
const quien = c => { const k = C.cliente(s, c.cli); return !k ? '' : k.paso && SIN.includes(k.n) ? x.dePaso : k.n; };
const precioDe = c => c.q || c.cero ? mon(c.q || 0) : '', escrito = c => c.q ? c.q % 1 ? c.q.toFixed(2) : c.q : c.cero ? 0 : '';
/** Quién atiende esta cita, si hay más de una persona o si es alguien que ya no está. */
const nomEq = c => { const q = s.eq.find(z => z.id === c.eq); return q && (q.off || C.equipo(s).length) ? q.n : ''; };
const enPunto = h => L === 'ko' ? fHora(L, h).replace(':00', '시') : fHora(L, h).replace(':00', '').replace(/ ([ap])m$/, '<small> $1m</small>');
/** «4:00 pm» y «12시 45분» no se parten en dos renglones. */
const junto = t => t.replace(/(\d) ([ap]m\b)/g, '$1\u00a0$2').replace(/(오[전후]) (\d)/g, '$1\u00a0$2').replace(/(\d시) (\d+분)/g, '$1\u00a0$2');
const corta = h => fHora(L, h).replace(/ [ap]m$|^오[전후] /, '');
const una = (c, ex = '') => `<u class="una ${ex}" style="--f:${COLORES[c ?? 4][0]}"></u>`;
/** La inicial de una persona sobre una uña del color de lo que más se hace. */
const TRATO = /^(?:(?:la|el|mi) )?(?:do[nñ]a?|comadre|compadre|se[nñ]o(?:ra?|rita)?|sra?|srta|lic(?:da|do)?|ing|dra?|prof(?:e|esora?)?|t[ií][ao]|mrs?|ms|miss)\.? (?=\S)|^(?:la|el|mi) (?=\S)/i, sinTrato = n => C.normal((n || '').trim().replace(TRATO, ''));
const cara = (c, ex = '', col) => { const h = C.historial(s, c.id).at(-1), k = col ?? C.servicio(s, (h || c.antes)?.srv[0])?.col ?? 3; return `<i class="cara ${ex}" style="--f:${COLORES[k][0]};--t:${COLORES[k][1]}" aria-hidden="true">${e([...c.n.replace(TRATO, '').replace(/^(?:del|de la|de los|de)(?: (?:primer|segundo|tercer|cuarto)?\S* ?\S*)? (?=\p{Lu})/u, '')][0]?.toUpperCase() || '')}</i>`; };

const marca = () => s.uid ||= Math.random().toString(36).slice(2, 10);
async function guarda() {
  const antes = sinGuardar; marca(); try { await A.guarda(s); sinGuardar = false; } catch { sinGuardar = true; avisa(x.noGuarda, null, 9000); }
  if (antes !== sinGuardar) { pinta(); if (antes) avisa(x.yaGuardo, null, 3000); }
  if (!s.cfg.demo) N.programa(s);
}
function idioma(l) { L = T[l] ? l : 'es'; x = T[L]; s.cfg.lang = L; document.documentElement.lang = L; }

/* ---------- Primera vez ---------- */
// El nombre del salón va como letrero: tan grande como quepa
const letra = t => { const n = [...t].reduce((a, c) => a + (c > '\u1100' ? 1 : /[A-ZÁÉÍÓÚÑMWmw]/.test(c) ? .72 : /[ iljtf.,']/.test(c) ? .3 : .56), 0); return `font-size:min(${(82 / Math.max(n, 2.2)).toFixed(1)}vw,42px)`; };
let port = { v: ['unas'], toco: false, p: 0 };
/** De qué hora a qué hora, en la portada; el detalle de cada día está en Ajustes. */
const horaSel = i => { const j = s.cfg.horas.find(q => q), l = []; for (let h = 300; h <= 1440; h += 30) if (i ? h > j[0] : h < 1410) l.push(h); return `<select data-hd="${i}" aria-label="${i ? x.a : x.de}">${l.map(h => `<option value="${h}" ${h === j[i] ? 'selected' : ''}>${fHora(L, h % 1440)}</option>`).join('')}</select>`; };
// Dos pantallas, solo hasta abrir la agenda: qué es (con una llamada para practicar) y el nombre y los servicios del salón
function pintaPortada() {
  const { p, v } = port; vista = 'portada';
  $('#app').innerHTML = `<section class="portada p${p}"><nav>${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([k, n]) => `<button data-a="lang" data-v="${k}" aria-pressed="${L === k}">${n}</button>`).join('')}</nav>
    <h1 tabindex="-1">${x.intro[p][0]}</h1><p class="sub">${x.intro[p][1]}</p>
    ${p === 0 ? `<div class="escena"><blockquote class="pide">${x.porPide}</blockquote>${portada(L, v, COLORES)}<blockquote class="da">${junto(x.porDa(dicha(L, 750), dicha(L, 1020)))}</blockquote></div>` : `
    <label class="letrero"><svg viewBox="0 0 360 76" preserveAspectRatio="none" aria-hidden="true">${trazo(338, 72, 3, '#fff')}</svg><input data-m="letrero" value="${e(s.cfg.negocio)}" placeholder="${x.letrero}" aria-label="${x.negocio}" maxlength="60" autocomplete="organization" autocapitalize="words" enterkeyhint="done" style="${letra(s.cfg.negocio || x.letrero)}"></label>
    <div class="oficios" role="group" aria-labelledby="of"><h2 id="of">${x.oficio} <small>${x.oficioSub}</small></h2>${Object.keys(C.OFICIOS).map(o => `<button data-a="oficio" data-v="${o}" aria-pressed="${!!port.ofi && v.includes(o)}">${x[o]}${port.ofi && v.includes(o) ? I.ok : ''}</button>`).join('')}</div><div class="diasT" role="group" aria-labelledby="dt"><h2 id="dt">${x.atiendeDe} ${horaSel(0)} ${L === 'ko' ? '~' : x.a} ${horaSel(1)}</h2><div>${[1, 2, 3, 4, 5, 6, 0].map(n => `<button data-a="diaT" data-v="${n}" aria-label="${nomSem(L, n)}" aria-pressed="${!!s.cfg.horas[n]}">${inicial(L, n)}</button>`).join('')}</div></div>`}
    ${p === 0 ? `<button class="b" data-a="practica">${x.practicar}</button><button class="b claro" data-a="paso">${x.alMio}</button>` : `${port.pide && !port.ofi ? `<p class="ojo pide1" role="alert">${x.oficioPide}</p>` : ''}<button class="b" data-a="empezar">${x.empezar}</button><div class="dosligas"><button class="liga" data-a="ejemplo">${x.ejemplo}</button><button class="liga" data-a="traer">${x.traerCopia}</button></div>`}</section>`;
}
const paso = n => { port.p = Math.max(0, Math.min(1, n)); pintaPortada(); $('.portada h1').focus({ preventScroll: true }); };

/* ---------- Agenda dañada ---------- */
// Nada se guarda ni se borra hasta que la persona escoge con qué seguir
async function pintaRescate() {
  vista = 'rescate'; const n = o => o.s.cit.length + o.s.cli.length, l = [...roto.leido, ...(roto.copias ||= await A.copias())], mayor = Math.max(...l.map(n));
  // Primero la más nueva, salvo que le falte buena parte
  l.sort((a, b) => (n(b) > mayor * .7) - (n(a) > mayor * .7) || b.cuando.localeCompare(a.cuando)); roto.l = l;
  const prox = o => o.s.cit.filter(c => c.cli && c.d >= C.ahora().d).length, cuando = o => { const f = new Date(o.cuando); return Number.isNaN(+f) ? '' : `${fCorta(L, C.ahora(f).d)}, ${fHora(L, C.ahora(f).h)}`; };
  $('#app').innerHTML = `<section class="rescate"><nav>${idiomas()}</nav><h1 tabindex="-1">${x.rota}</h1><p>${l.length ? x.rotaHay : x.rotaNada}</p>
    ${l.map((o, i) => `<button class="opcion ${i ? '' : 'primera'}" data-a="rescata" data-v="${i}"><b>${o.roto ? x.rotaLeido : x.rotaCopia}</b><span>${[cuando(o), x.citas(o.s.cit.filter(c => c.cli).length), x.clientes(o.s.cli.length)].filter(Boolean).join(' · ')}</span><span>${x.porVenir}: ${prox(o)}</span></button>`).join('')}
    <button class="b" data-a="traer">${x.rotaOtra}</button><div class="dosligas"><button class="liga" data-a="reintenta">${x.rotaReintenta}</button>${roto.crudo.length ? `<button class="liga" data-a="mandaRoto">${x.rotaManda}</button>` : ''}</div>
    <button class="liga ${roto.seguro ? 'rojo' : ''}" data-a="deCero">${roto.seguro ? x.rotaSeguro : x.rotaCero}</button></section>`;
}
/** Sigue con esta agenda. La que estaba se puede volver a poner. */
function pone(o) { const r = s.rev || 0, g = s.sig; s = structuredClone(o); s.rev = Math.max(r, s.rev || 0); s.sig = Math.max(g, s.sig); delete s.cfg.demo; s.cfg.listo = true; idioma(s.cfg.lang || L); vista = 'dia'; guarda(); cierra(); ve(C.ahora().d); }

/* ---------- La llamada de práctica ---------- */
// En el salón de ejemplo: 1, una clienta pregunta qué horas hay y la respuesta ya está escrita; 2, ella escoge una y se apunta. 0: sin práctica.
let guia = 0;
const llama = () => s.cli[0], GUIA_H = 960;
/** Lo que toca hacer ahora: [quién habla y qué dice, qué tocar, dónde está]. Sale de lo que se ve, así que no importa si alguien se adelanta. */
function toque1() {
  const h = hoja, man = C.mas(C.ahora().d, 1), k = llama(), abajo = q => ANCHA.matches ? q.replace(/, aquí abajo|, down here|맨 아래 |아래 /, '') : q;
  if (guia === 1) return h?.k === 'espacios' ? [x.guiaOtra, x.guiaManda, '[data-a=wa]'] : [x.guiaOtra, h ? x.guiaCierra : abajo(x.guiaEspacios), h ? '.cabeza [data-a=cerrar]' : '.pie [data-a=espacios]'];
  const dice = x.guiaPide(k.n, nomSrv(s, { srv: [s.srv[0].id] }));
  if (h?.k !== 'nueva') return [dice, h ? x.guiaCierra : abajo(x.guiaMas), h ? '.cabeza [data-a=cerrar]' : '.nav .mas'];
  if (h.c.d !== man && h.c.h == null) return [dice, x.guiaDia(+man.slice(8)), `[data-a=cDia][data-v="${man}"]`];
  if (h.c.h == null) return [dice, x.guiaHora(corta(GUIA_H)), `[data-a=cHora][data-v="${GUIA_H}"]`];
  return h.c.cli || h.n ? [dice, x.guiaGuarda, '.accion .b[data-a=guardar]'] : [dice, x.guiaNombre(k.n), `[data-a=elige][data-c="${k.id}"]`];
}
const guiaHTML = () => { const [d, q] = toque1(); return `<div class="guia" role="status">${guia === 2 && !hoja ? `<p class="hecho">${I.ok}${x.guiaListo}</p>` : ''}<blockquote>${e(d)}</blockquote><p><b>${e(q)}</b><button class="liga" data-a="sinGuia">${x.guiaDeja}</button></p></div>`; };
/** Marca en la pantalla el botón que sigue. */
let marcado = '';
function senala(nueva) {
  document.querySelector('.aqui')?.classList.remove('aqui'); if (!guia) return; const q = toque1()[2], b = $(q); if (!b) return;
  b.classList.add('aqui'); if (nueva || q !== marcado) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); marcado = q;
}

/* ---------- Agenda ---------- */
const nav = () => `<footer class="nav">${[['dia', 'agenda', I.dia, x.dia2], ['semana', 'semana', I.lista, x.semanaV], ['', 'nueva', I.mas, x.apuntar], ['gente', 'clientela', I.gente, x.clientela], ['', 'ajustes', I.ajustes, x.ajustes]].map(([v, a, i, n]) => `<button data-a="${a}" class="${a === 'nueva' ? 'mas' : v === vista ? 'si' : ''}"${v === vista ? ' aria-current="page"' : ''}>${i}<span>${n}</span></button>`).join('')}</footer>`;
const deEjemplo = () => (sinGuardar ? `<button class="tira mala" data-a="otraVez"><span>${x.sinGuardarse}</span><b>${x.reintentar}</b></button>` : '') + (guia ? (hoja ? '' : guiaHTML()) : s.cfg.demo ? `<button class="tira demo" data-a="mio"><span>${x.esEjemplo}</span><b>${x.elMio}</b></button>` : '');
function pintaDia() {
  const t = C.ahora(), j = C.jornada(s, dia), l = C.delDia(s, dia), lun = C.lunes(dia);
  for (const c of C.delDia(s, C.mas(dia, -1))) if (c.h + c.dur > 1440) l.unshift({ ...c, h: 0, dur: c.h + c.dur - 1440, ayer: 1 }); // lo que empezó anoche y pasa de medianoche
  const citas = l.filter(c => c.cli && !c.ayer), total = C.suma(citas.map(c => c.q || c.cero ? c : { ...c, q: c.ant || 0 })), sin = citas.filter(c => C.sinP(c) && c.e !== 'falto').length, man = C.mas(t.d, 1);
  const falta = C.porAvisar(s, man).filter(c => !c.e).length, pide = !guia && falta && (dia === man || (dia === t.d && t.h >= Math.min(960, s.cfg.noche || 960)));
  const paso = dia <= t.d && citas.every(c => C.pasada(c, t)), cie = C.cierre(s, dia, t), marcar = paso ? cie.sin.length : 0, cobro = dia <= t.d && (cie.total || paso) ? x.recibido(mon(cie.total)) : '';
  const semana = Array.from({ length: 7 }, (_, i) => C.mas(lun, i));
  document.body.classList.toggle('sinunas', !s.srv.some(q => C.OFICIOS.unas.some(([k]) => k === q.k)));
  $('#app').innerHTML = `
  <header>
    <div class="alto"><button class="titulo" data-a="mes" aria-label="${e(fLarga(L, dia))}. ${x.cuando}"><h1>${dia === t.d ? `<i>${x.hoy}</i> ` : ''}${e(L === 'en' && dia === t.d ? fCorta(L, dia).split(',')[0] + ' ' + +dia.slice(8) : fDia(L, dia))}</h1><span>${s.cfg.negocio.trim() ? `<b>${e(s.cfg.negocio.trim())}</b> ` : ''}${e(fMes(L, dia))}</span></button>${dia === t.d ? '' : `<button class="liga hoy" data-a="hoy">${x.irHoy}</button>`}
    <button class="ico" data-a="mes" aria-label="${x.mesTit}">${I.dia}</button></div>
    <nav class="semana">${semana.map(d => { const n = C.lleno(s, d); return `<button data-a="dia" data-d="${d}" class="${d === dia ? 'si' : ''} ${d === t.d ? 'es-hoy' : ''} ${n === null ? 'cerrado' : ''}" aria-label="${e(fLarga(L, d))}${n === null ? '' : ', ' + x.llena(Math.round(n * 100))}"${d === dia ? ' aria-current="date"' : ''}><small>${inicial(L, C.diaSem(d))}</small><b>${+d.slice(8)}</b>${mapa(d)}</button>`; }).join('')}</nav>
  </header>${deEjemplo()}
  ${pide ? `<button class="tira" data-a="avisar" data-d="${man}"><span>${x.faltanAvisar(falta)}</span><b>${x.avisarles}</b></button>` : dia === t.d && (j || l.length) ? sigueEn(t) : ''}
  ${s.cfg.no?.includes(dia) && l.length ? `<button class="tira" data-a="noDia" data-v="${dia}"><span>${dia === t.d ? x.cerrado : x.cerradoOtro}</span><b>${x.reabrir}</b></button>` : ''}
  ${!guia && dia > t.d && j && C.fiesta(s, dia) ? `<button class="tira" data-a="fiesta" data-v="${dia}"><span>${x.esFeriado}</span><b>${x.feriadoSi}</b></button>` : ''}<section class="rueda" id="rueda">${estrena() ? `<div class="estrena"><h2>${x.vacia}</h2><label for="frase1">${x.vaciaSub}</label><div class="renglon1"><input id="frase1" type="text" placeholder="${e(ejemploFrase())}" autocomplete="off" autocapitalize="words" enterkeyhint="done"><button data-a="frase1" aria-label="${x.sigue}">${I.der}</button></div><button class="brocha" data-a="nueva"><svg viewBox="0 0 250 58" preserveAspectRatio="none" aria-hidden="true">${trazo(244, 54, 5, '#F2643F')}</svg><b>${x.vaciaO}</b></button><div class="dosligas"><button class="liga" data-a="practica">${x.practicar}</button><button class="liga" data-a="pegar">${x.pasar}</button></div>${guia || s.cfg.horaVista ? '' : miHora()}</div>` : ''}${j || l.length ? tramo(l, j, t) : `<div class="vacio">${dia === t.d ? sigueEn(t, 1) : ''}<p>${dia === t.d ? x.cerrado : x.cerradoOtro}</p>${s.cfg.no?.includes(dia) && s.cfg.mot?.[dia] ? `<p class="gris">${e(s.cfg.mot[dia])}</p>` : ''}<button class="liga" data-a="nueva" data-d="${dia}">${x.abrirDia}</button>${dia < t.d ? '' : abreEse(dia)}</div>`}
    <div class="pie">${citas.length || cie.total > 0 ? `<button data-a="cierre"><span>${dia === t.d && paso && !marcar && citas.length ? `<b>${x.listoHoy}</b>` : ''}${citas.length ? x.citas(citas.filter(c => c.e !== 'falto').length) : x.citas(0)}${dia >= t.d && total ? ' · ' + mon(total) : ''}</span><small>${marcar ? `${cie.total ? cobro + '. ' : ''}${x.cierreFalta(marcar)}${cie.qSin ? `\u00a0(${mon(cie.qSin)})` : ''}` : [cobro, sin && (total || paso) && x.sinPrecioN(sin)].filter(Boolean).join('. ') || quedaLibre(t) || (pctSemana(semana) >= 10 ? `${x.semana}: ${x.llena(pctSemana(semana))}` : '')}</small></button>` : ''}${dia < t.d ? '' : `<button class="b chico" data-a="espacios">${I.wa}${x.mandarEspacios}</button>`}</div>
  </section>${nav()}`;
}
/** Hoy ya no viene nadie: dónde está la siguiente cita, para no abrir una agenda que parece vacía. */
function sigueEn(t, grande) { if (guia) return ''; const c = s.cit.filter(c => c.cli && c.e !== 'falto' && !C.pasada(c, t)).sort((a, b) => a.d.localeCompare(b.d) || a.h - b.h)[0], mas = grande && c && c.d > t.d ? s.cit.filter(q => q.cli && q.e !== 'falto' && q !== c && q.d > t.d).sort((a, b) => a.d.localeCompare(b.d) || a.h - b.h) : [], tot = mas.length + 1; mas.length = Math.min(mas.length, 4); return !c || c.d === t.d ? '' : `<button class="tira ${grande ? 'grande1' : ''}" data-a="irCita" data-c="${c.id}"><span>${x.sigueCita}: <b>${e(`${dicho(c.d)}, ${fHora(L, c.h)}`)}</b> · ${e(quien(c))}</span>${I.der}</button>${mas.length ? `<ul class="menu luego">${mas.map(q => `<li><button data-a="irCita" data-c="${q.id}"><b>${e(quien(q))}</b><span>${e(`${dicho(q.d)}, ${fHora(L, q.h)}`)}</span>${I.der}</button></li>`).join('')}${tot > 5 ? `<li><button data-a="semana"><b>${x.masEnSem(tot)}</b><span></span>${I.der}</button></li>` : ''}</ul>` : ''}`; }
/** Lo que queda sin vender de este día, en tiempo. Con equipo no se suma: cada silla es aparte. */
function quedaLibre(t) {
  if (dia < t.d || C.equipo(s).length) return ''; const l = C.libres(s, dia, { min: 15, desde: dia === t.d ? Math.ceil(t.h / 15) * 15 : 0 }), n = l.reduce((a, [i, f]) => a + f - i, 0);
  return n ? `${fDur(L, n)} ${x.libre}${L === 'es' && n !== 60 ? 's' : ''}` : '';
}
/** Un ejemplo que de verdad se puede apuntar: mañana, o el primer día que atiende. */
function ejemploFrase() { const t = C.ahora().d; let i = 1; while (i < 8 && !C.jornada(s, C.mas(t, i))) i++; return x.vaciaPh(s.srv.find(q => !q.off)?.n || '', i === 1 ? '' : nomSem(L, C.diaSem(C.mas(t, i))).toLowerCase()); }
/** Agenda recién abierta, sin nada escrito: lo primero que se ve es qué hacer. */
const estrena = () => !s.cit.length && !s.cli.length;
/** La semana escrita como en un cuaderno: quién viene cada día y qué queda libre. */
function pintaSemana() {
  const t = C.ahora(), lun = C.lunes(dia), dom = C.mas(lun, 6), g = C.equipo(s), igual = lun.slice(0, 7) === dom.slice(0, 7);
  const tit = L === 'ko' ? `${+lun.slice(5, 7)}/${+lun.slice(8)} – ${+dom.slice(5, 7)}/${+dom.slice(8)}` : L === 'en' ? `${fCorta(L, lun).split(', ')[1]} – ${igual ? +dom.slice(8) : fCorta(L, dom).split(', ')[1]}` : `${igual ? +lun.slice(8) : fCorta(L, lun).split(' ').slice(1).join(' ')} – ${fCorta(L, dom).split(' ').slice(1).join(' ')}`;
  // La misma escala para toda la semana: así los ratos libres se ven de un vistazo
  const sem = Array.from({ length: 7 }, (_, i) => C.mas(lun, i)), js = sem.map(d => C.jornada(s, d)).filter(Boolean), cs = sem.flatMap(d => C.delDia(s, d)), hay0 = js.length + cs.length, a0 = hay0 ? Math.min(...js.map(q => q[0]), ...cs.map(c => c.h)) : 540, z0 = hay0 ? Math.max(...js.map(q => q[1]), ...cs.map(c => Math.min(1440, c.h + c.dur))) : 1080;
  const regla = (l, a, z, g) => `<u class="regla" aria-hidden="true">${l.map(c => { const k = g.findIndex(q => q.id === c.eq), n = g.length || 1; return `<i style="left:${(c.h - a) / (z - a) * 100}%;width:${c.dur / (z - a) * 100}%;${k < 0 ? '' : `top:${k / n * 100}%;height:${100 / n}%;`}background:${c.cli ? COLORES[color(c, 1)][0] : '#CFC9CC'}"></i>`; }).join('')}</u>`;
  $('#app').innerHTML = `<header><div class="alto"><h1 class="titulo">${tit}</h1>${lun === C.lunes(t.d) ? '' : `<button class="liga hoy" data-a="semHoy">${x.irHoy}</button>`}<button class="ico" data-a="semA" data-v="-7" aria-label="${x.atras}">${I.izq}</button><button class="ico" data-a="semA" data-v="7" aria-label="${x.sigue}">${I.der}</button></div></header>${deEjemplo()}${lun === C.lunes(t.d) && !sem.some(d => C.delDia(s, d).some(c => c.cli && !C.pasada(c, t))) ? sigueEn(t) : ''}
  ${ANCHA.matches ? rejilla(sem, a0, z0, t, g) : `<section class="rueda sem" id="rueda">${Array.from({ length: 7 }, (_, i) => {
    const d = C.mas(lun, i), l = C.delDia(s, d).filter(c => c.cli), todo = C.delDia(s, d), j = C.jornada(s, d), lib = !j || d < t.d ? [] : g.length ? [] : C.libres(s, d, { min: 30, desde: d === t.d ? Math.ceil(t.h / 15) * 15 : 0 });
    return `<article class="${d === t.d ? 'es-hoy' : ''} ${d < t.d ? 'ido' : ''}"><button class="fecha" data-a="dia" data-d="${d}" aria-label="${e(fLarga(L, d))}"><small>${inicial(L, C.diaSem(d))}</small><b>${+d.slice(8)}</b></button><div>${todo.length ? regla(todo, a0, z0, g) : ''}${l.map(c => `<button class="renglon ${c.e === 'falto' ? 'falto' : ''}" data-a="cita" data-c="${c.id}"><time>${c.h >= 1080 || c.h < 420 ? fHora(L, c.h) : corta(c.h)}</time>${una(color(c, 1))}<b>${e(quien(c))}</b><span>${e(g.length ? g.find(q => q.id === c.eq)?.n || '' : nomSrv(s, c) || c.nota || '')}</span>${precioDe(c) ? `<em>${precioDe(c)}</em>` : ''}</button>`).join('')}${j ? d < t.d ? l.length || !s.cit.some(c => c.d < d) ? '' : `<button class="queda" data-a="dia" data-d="${d}">${x.sinCitas}</button>` : lib.length || !todo.length ? `<button class="queda" data-a="dia" data-d="${d}">${d === t.d && !lib.length && t.h > j[1] - 30 ? x.listoHoy.replace(/[. ]+$/, '') : !todo.length && !(d === t.d && lib.length) ? C.fiesta(s, d) ? x.semFer : x.nadaDia : `${x.espacios}: ${lib.map(([a, b]) => `${corta(a)}–${corta(b)}`).join(', ')}`}</button>` : '' : `<button class="queda" data-a="dia" data-d="${d}">${x.noAtiende}</button>`}</div></article>`;
  }).join('')}${pieSemana(sem, t)}</section>`}${nav()}`; if (aviso) acomodaAviso();
}
/** La semana en una pantalla ancha: horas a la izquierda y un día por columna. Tocar un rato libre apunta ahí. */
function rejilla(sem, a0, z0, t, g) {
  const ini = Math.floor(a0 / 60) * 60, fin = Math.ceil(z0 / 60) * 60, y = h => (h - ini) * PX; let hs = ''; for (let h = ini; h <= fin; h += 60) hs += `<span class="hora" style="top:${y(h)}px">${enPunto(h)}</span>`;
  const col = d => {
    const l = C.delDia(s, d), j = C.jornada(s, d);
    return `<div class="cold ${j ? '' : 'cerrado'}">${j ? `<button class="hueca" data-a="enSemana" data-d="${d}" data-h="${j[0]}" style="top:${y(j[0])}px;height:${(j[1] - j[0]) * PX}px" aria-label="${e(fLarga(L, d))}. ${x.apuntar}"></button>` : ''}${j && s.cfg.comida ? `<div class="comida" style="top:${y(s.cfg.comida[0])}px;height:${(s.cfg.comida[1] - s.cfg.comida[0]) * PX - 2}px"></div>` : ''}${C.carriles(l).map(([c, k, n]) => { const alto = Math.max(c.dur * PX, 24) - 3, k1 = color(c, 1), ya = C.pasada(c, t); return `<button class="cita fina ${alto < 34 ? 'corta' : ''} ${c.e === 'falto' ? 'falto' : ''} ${ya ? 'ya' : ''} ${c.cli ? '' : 'bloq'}" data-a="cita" data-c="${c.id}" style="top:${y(c.h)}px;height:${alto}px;--f:${COLORES[k1][0]};--s:${TINTES[k1]};--x:${k / n};--w:${1 / n}"><b>${e(c.cli ? n > 1 ? pila(quien(c)) : quien(c) : c.txt || x.bloqueo)}</b>${alto > 56 ? `<span>${e([corta(c.h), c.cli && nomSrv(s, c), g.find(q => q.id === c.eq)?.n].filter(Boolean).join(' · '))}</span>` : ''}</button>`; }).join('')}${d === t.d && t.h >= ini && t.h <= fin ? `<div class="ahora" style="top:${y(t.h)}px"></div>` : ''}</div>`;
  };
  return `<section class="rueda sem rej" id="rueda"><div class="cabs">${sem.map(d => `<button class="fecha ${d === t.d ? 'es-hoy' : ''}" data-a="dia" data-d="${d}" aria-label="${e(fLarga(L, d))}"><small>${inicial(L, C.diaSem(d))}</small><b>${+d.slice(8)}</b></button>`).join('')}</div><div class="dia" style="height:${(fin - ini) * PX}px">${hs}<div class="cols">${sem.map(col).join('')}</div></div>${pieSemana(sem, t)}</section>`;
}
/** Las citas de esos días en un mensaje, para quien atiende o para la dueña. Sin teléfonos: son de la clienta. */
const listaCitas = (ds, l, q) => ds.map(d => [d, C.delDia(s, d).filter(c => c.cli && (q || c.e !== 'falto'))]).filter(([, g]) => g.length).map(([d, g]) => `${fLarga(l, d).replace(/^./, k => k.toUpperCase())}\n${g.map(c => `${fHora(l, c.h)}  ${[quien(c), nomSrv(s, c, l), nomEq(c), q && (c.e === 'falto' ? T[l].noVinoL : precioDe(c)), q && c.e === 'vino' && T[l].yaPagoL].filter(Boolean).join(', ')}`).join('\n')}`).join('\n\n') + (q && ds.length ? (z => z > 0 ? `\n\n${T[l].cobrado}: ${mon(z)}` : '')(C.r2(ds.filter(d => d <= C.ahora().d).reduce((n, d) => n + C.cierre(s, d, C.ahora()).total, 0))) : '');
const pieSemana = (sem, t) => { const faltan = sem.flatMap(d => d > t.d ? [] : C.cierre(s, d, t).sin), sinQ = sem.flatMap(d => C.delDia(s, d)).filter(c => c.cli && c.e !== 'falto' && C.sinP(c)).length, n = sem.reduce((a, d) => a + C.delDia(s, d).filter(c => c.cli && c.e !== 'falto').length, 0), q = C.suma(sem.flatMap(d => C.delDia(s, d)).filter(c => c.cli && c.e !== 'falto')), ya = Math.max(0, sem.reduce((a, d) => a + (d <= t.d ? C.cierre(s, d, t).total : 0), 0)); return sem[6] < t.d && !n ? '' : `<div class="pie">${n ? `<button data-a="ganado" aria-label="${x.citas(n)}. ${x.numeros}">` : ''}<span>${x.citas(n)}</span><small>${q ? ya >= q ? x.recibido(mon(ya)) : ya ? ya > q ? x.recibido(mon(ya)) : x.recibidoDe(mon(ya), mon(q)) : x.enTotal(mon(q)) : !n || pctSemana(sem) ? x.llena(pctSemana(sem)) : ''}${faltan.length ? `. ${x.marcarN(faltan.length, mon(C.suma(faltan)))}` : q && sinQ ? `. ${x.sinPrecioN(sinQ)}` : ''}</small>${n ? '</button>' : ''}${sem[6] < t.d ? '' : `<button class="b chico" data-a="espacios">${I.wa}${x.mandarEspacios}</button>`}</div>`; };
function pctSemana(sem) { let o = 0, n = 0; for (const d of sem) { const j = C.jornada(s, d); if (!j) { const q = C.delDia(s, d).filter(c => c.cli && c.e !== 'falto').reduce((a, c) => a + c.dur, 0); o += q; n += q; continue; } n += j[1] - j[0]; o += C.lleno(s, d) * (j[1] - j[0]); } return n ? Math.round(o / n * 100) : 0; }

function tramo(l, j, t) {
  const ini = Math.floor(Math.min(j ? j[0] : 1440, ...l.map(c => c.h)) / 60) * 60, fin = Math.ceil(Math.max(j ? j[1] : 0, ...l.map(c => c.h + c.dur)) / 60) * 60, y = h => (h - ini) * PX;
  let r = ''; for (let h = ini; h <= fin; h += 60) r += `<span class="hora" style="top:${y(h)}px">${enPunto(h)}</span>`;
  if (dia < t.d && !l.length) r += `<p class="nadie">${x.sinCitas}</p>`;
  const g = C.columnas(s, dia), N1 = Math.max(1, g.length), usadas = []; // lo que miden las columnas, sin las horas ni el menú
  const util1 = ANCHA.matches ? innerWidth - 242 : Math.min(innerWidth, 480) - 58;
  const vivas = N1 === 1 && dia >= t.d ? C.candidatos(s, t, dia).filter(q => !q.ya && (q.m === 'espera' || dia <= C.mas(t.d, 6))) : [];
  for (let k = 0; k < N1; k++) {
    if (g[k]?.off) continue; const eq = g[k]?.id, col = `--x:${k / N1};--w:${1 / N1};`;
    for (const [a, b] of C.libres(s, dia, { eq })) {
      const util = b - Math.max(a, dia === t.d ? t.h : 0), viva = dia > t.d || (dia === t.d && b > t.h);
      const v = viva && usadas.length < 2 && vivas.find(q => !usadas.includes(q) && q.dur <= util); if (v) usadas.push(v);
      const alto = (b - a) * PX, arriba = dia === t.d && t.h > a && t.h < b ? (t.h - a) * PX : 0;
      r += `<button class="libre ${viva ? '' : 'ido'}" data-a="libre" data-h="${a}" data-b="${b}" data-q="${eq || ''}" style="${col}top:${y(a)}px;height:${alto}px" aria-label="${g[k] ? e(g[k].n) + ', ' : ''}${fHora(L, a)}, ${fDur(L, b - a)} ${x.libre}">${viva && util >= 30 && alto - arriba >= 40 ? `<span style="margin-top:${arriba}px">${fDur(L, util)}${util1 / N1 < 170 ? '' : ' ' + x.libre + (L === 'es' && util !== 60 ? 's' : '')}</span>` : ''}</button>`;
      if (v && alto - arriba >= 66) r += `<button class="toca" data-a="llenar" data-h="${Math.max(a, dia === t.d ? t.h : 0)}" data-b="${b}" data-q="${eq || ''}" style="${col}top:${y(a) + arriba + 28}px">${e(v.m === 'espera' ? x.espero(v.c.n) : x.yaToca(v.c.n))}</button>`;
    }
  }
  if (j && s.cfg.comida) { const [a, b] = s.cfg.comida; r += `<div class="comida" style="top:${y(a)}px;height:${(b - a) * PX - 2}px"><span>${x.comida}</span></div>`; }
  const pon = (l, X, W) => C.carriles(l).forEach(([c, k, n]) => {
    const alto = Math.max(c.dur * PX, 24) - 3, k1 = color(c, 1), nom = c.cli ? quien(c) : c.txt || x.bloqueo, corto = alto < 42, W1 = W / n, nom1 = W1 * util1 < 140 ? pila(nom) : nom, caben = Math.max(1, Math.min(W1 < .4 || nom1.length * 8.6 < W1 * util1 - 30 ? 1 : 2, Math.floor((alto - 20) / 17))), sub = Math.floor((alto - 20 - caben * 17) / 16), ya = C.pasada(c.ayer ? { ...c, d: dia } : c, t), sv = c.cli && (nomSrv(s, c) || c.nota), flaca = W1 < .6 && W1 * util1 < 210;
    r += `<button class="cita ${c.ayer ? 'ayer' : ''} ${c.id === recien ? 'pinta' : ''} ${corto ? 'corta' : ''} ${flaca ? 'fina' : alto > 64 ? 'alta' : ''} ${c.e === 'falto' ? 'falto' : ''} ${ya ? 'ya' : ''} ${c.cli ? '' : 'bloq'} ${c.e && c.e !== 'falto' ? 'marca' : ''}" data-a="cita" data-c="${c.id}" style="top:${y(c.h)}px;height:${alto}px;--f:${COLORES[k1][0]};--s:${TINTES[k1]};--x:${X + W * k / n};--w:${W1};--nl:${caben};--sl:${sub}${dia === t.d && t.h > c.h && t.h < c.h + c.dur ? `;--va:${(t.h - c.h) * PX}px` : ''}">${c.cli ? '<u class="una"></u>' : ''}<b>${e(flaca ? nom1 : nom)}</b><span${flaca && sub < 1 ? ' hidden' : ''}>${(flaca ? [c.ayer ? x.deAyer : corta(c.h), sv] : corto && c.e === 'vino' ? [corta(c.h), precioDe(c) || (c.ant ? mon(c.ant) : x.sinPrecio1)] : (corto || sv.length > 14) && c.cli && precioDe(c) ? [c.ayer ? x.deAyer : fHora(L, c.h), precioDe(c), sv] : [c.ayer ? x.deAyer : fHora(L, c.h), sv, c.cli && precioDe(c)]).concat(!flaca && !corto && alto <= 92 && c.nota !== sv ? c.nota : []).filter(Boolean).map(e).join(' · ')}</span>${c.nota && c.nota !== sv && alto > 92 && W1 > .6 ? `<small>${e(c.nota)}</small>` : ''}${c.e === 'falto' ? `<em>${x.falto}</em>` : c.e === 'vino' ? `<em class="pago ${C.sinP(c) ? 'vacia' : ''}" role="img" aria-label="${C.sinP(c) ? `${x.vino}. ${x.sinPrecio1}` : x.pago}">${I.ok}</em>` : flaca || ya ? '' : c.e === 'ok' ? `<em aria-label="${x.confirmo}">${I.okok}</em>` : c.e === 'aviso' ? `<em aria-label="${x.yaAvise}">${I.ok}</em>` : ''}${alto < 64 || c.e === 'falto' ? '' : `<i${caben > 1 && alto < 90 ? ' class="mudo"' : ''}></i>`}</button>`;
  });
  if (N1 === 1) pon(l, 0, 1); else { g.forEach((q, k) => pon(l.filter(c => c.eq === q.id), k / N1, 1 / N1)); pon(l.filter(c => !g.some(q => q.id === c.eq)), 0, 1); }
  if (dia === t.d && t.h >= ini && t.h <= fin) r += `<div class="ahora" id="ahora" style="top:${y(t.h)}px"></div>`;
  const ancho = g.length > 3 ? `min-width:${58 + g.length * 96}px;` : ''; // con cuatro o más, las columnas no se aprietan: se corren de lado
  return `${g.length ? `<div class="nombres" style="${ancho}">${g.map(q => `<b>${e(q.n)}</b>`).join('')}</div>` : ''}<div class="dia" style="${ancho}--hr:${60 * PX}px;height:${(fin - ini) * PX}px">${r}</div>`;
}
/** En la semana ancha, si la primera cita queda más abajo de lo que se ve, se baja hasta ella. */
function aLaCita() { const r = $('.rej'), c = r && [...r.querySelectorAll('.cita')].sort((a, b) => a.offsetTop - b.offsetTop)[0]; if (c && c.offsetTop > r.clientHeight - 160) r.scrollTop = c.offsetTop - r.clientHeight / 2; }
function alAhora() { if (estrena()) return; const r = $('#rueda'), a = $('#ahora'), c = document.querySelector('.cita'); if (r) r.scrollTop = a ? Math.max(0, a.offsetTop - r.clientHeight * .3) : c ? Math.max(0, c.offsetTop - 120) : 0; }

/* ---------- Clientela ---------- */
function pintaGente() {
  const hay = C.buscar(s, '').length, t = C.ahora(), toca = C.leToca(s, t), esp = C.enEspera(s, t), yaV = q => C.pasada(q, t) || q.d === t.d && q.e === 'vino', viene = c => C.historial(s, c.id).find(q => !yaV(q)), va = new Map(s.cli.map(c => { const q = viene(c); return [c.id, q ? q.d + C.hhmm(q.h) : '']; })), l0 = C.buscar(s, filtro), l = filtro ? l0 : [...l0.filter(c => va.get(c.id)).sort((a, b) => va.get(a.id).localeCompare(va.get(b.id))), ...l0.filter(c => !va.get(c.id))];
  const fila = (c, sub, der = '') => `<li>${cara(c)}<button class="nom" data-a="persona" data-c="${c.id}"><b>${e(c.n)}</b><span>${sub}</span></button>${der}</li>`, wa = c => `<button class="ico wa" data-a="escribir" data-c="${c.id}" aria-label="${x.escribir}: ${e(c.n)}">${I.wa}</button>`;
  const sub = c => { const h = C.historial(s, c.id), p = h.find(q => !yaV(q) && q.e !== 'falto'), u = h.filter(q => yaV(q) && q.e !== 'falto').pop(); return p ? x.siguiente(fCorta(L, p.d) + (homonimas(c.n) ? `, ${fHora(L, p.h)}` : '')) : u || c.antes ? x.ultima(fCorta(L, (u || c.antes).d)) : C.faltas(s, c.id) ? x.falto1(C.faltas(s, c.id)) : c.can ? x.canceloN(c.can) : ''; };
  $('#app').innerHTML = `<header><div class="alto"><h1 class="titulo">${x.clientela}</h1><button class="ico" data-a="pasar" data-v="1" aria-label="${x.agregarPer}">${I.mas}</button></div>${hay ? `<input class="busca" id="busca" type="search" placeholder="${x.buscar}" aria-label="${x.buscar}" value="${e(filtro)}">` : ''}</header>${deEjemplo()}
  <section class="rueda lista" id="rueda">${!hay ? `<div class="vacio"><p>${x.sinClientela}</p></div>` : ''}${hay ? '' : `<button class="b" data-a="pasar">${x.pasar}</button>`}${!hay ? '' : `
    ${esp.length && !filtro ? `<h2>${x.enEspera}</h2><ul>${esp.map((q, i) => { const c = C.cliente(s, q.cli); return fila(c, e([nomSrv(s, q), q.d ? x.soloDia(fCorta(L, q.d)) : x.cualquierDia].filter(Boolean).join(' · ')), `<button class="ico" data-a="noEspera" data-v="${(s.esp || []).indexOf(q)}" aria-label="${x.quitarEspera}: ${e(c.n)}">${I.x}</button><button class="ico wa" data-a="darCita" data-c="${c.id}" data-d="${q.d || ''}" aria-label="${x.apuntarle}: ${e(c.n)}">${I.mas}</button>`); }).join('')}</ul>` : ''}
    ${toca.length && !filtro ? `<h2>${x.toca}</h2><ul>${toca.map(q => fila(q.c, `${x.ultima(fCorta(L, q.u.d))}`, wa(q.c))).join('')}</ul>` : ''}${(toca.length || esp.length) && !filtro ? `<h2>${x.todos}</h2>` : ''}
    ${l.length ? `<ul>${l.slice(0, 200).map(c => fila(c, sub(c))).join('')}</ul>` : `<div class="vacio"><p>${x.nadie}</p>${filtro.trim() ? `<button class="b" data-a="nueva" data-n="${e(filtro.trim())}">${e(x.apuntar)} «${e(filtro.trim())}»</button>` : ''}</div>`}`}</section>${nav()}`;
}

/* ---------- Hojas ---------- */
/** El dinero de cada día: lleno lo ya atendido, claro lo que viene. */
function muestrario(m) {
  const t = C.ahora(), dias = []; for (let d = m + '-01'; d.startsWith(m); d = C.mas(d, 1)) { const r = C.cierre(s, d, t), l = r.l.filter(c => c.e !== 'falto' && c.e !== 'vino'); dias.push([Math.max(0, r.total), l.reduce((a, c) => a + C.falta(c), 0)]); }
  const mayor = Math.max(...dias.map(([a, b]) => a + b)); if (!mayor) return '';
  return `<div class="muestrario" aria-hidden="true"><em>${mon(mayor)}</em>${dias.map(([a, b], i) => `<span>${a ? `<i style="height:${a / mayor * 84}%"></i>` : ''}${b ? `<i class="viene" style="height:${b / mayor * 84}%"></i>` : ''}<small>${(i + 1) % 5 ? '' : i + 1}</small></span>`).join('')}</div><p class="clave"><span><i></i>${x.cobrado}</span><span><i class="viene"></i>${x.sinCobrar}</span></p>`;
}
/** Un anticipo recibido o devuelto: de quién y para cuándo. */
const filaAnt = a => `<li><button class="nom" data-a="${a.c.srv ? 'cita' : 'persona'}" data-c="${a.c.srv ? a.c.id : a.c.cli}"><b>${e(quien(a.c))}</b><span>${a.q < 0 ? x.antDevuelto : a.c.srv ? x.antPara(fCorta(L, a.c.d)) : x.antCancelada}</span></button><strong>${a.q < 0 ? '–' : ''}${mon(Math.abs(a.q))}</strong></li>`;
const chip = (a, v, si, t, ex = '') => `<button class="chip ${si ? 'si' : ''}" data-a="${a}" data-v="${v}" aria-pressed="${!!si}" ${ex}>${t}</button>`;
const campo = (r, h) => `<label class="campo"><span>${r}</span>${h}</label>`;
const PLATA = 'type="text" inputmode="decimal" data-plata autocomplete="off"';
const entra = (m, v, ph = '', ex = '') => `<input data-m="${m}" value="${e(v)}" placeholder="${e(ph)}" ${ex}>`;
const idiomas = () => `<div class="tres">${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([k, n]) => chip('lang', k, L === k, n)).join('')}</div>`;

/** En coreano casi nadie usa WhatsApp: el mensaje se puede mandar por la app que sea, si el aparato sabe compartir. */
const otraApp = l => l === 'ko' && A.sabeCompartir ? `<button class="b" data-a="wa" data-v="otra">${x.otraApp}</button>` : '';
const H = {

  nueva: h => {
    sigueFrase(h);
    const c = h.c, cl = C.cliente(s, c.cli), f = cl ? C.faltas(s, cl.id) : 0;
    if (c.blk && h.todo) { const b = h.hasta > c.d ? h.hasta : ''; return { t: x.cerrarDia, c: `${campo(x.desdeDia, entra('c.d', c.d, '', `type="date" min="${C.ahora().d}"`))}${campo(x.hastaDia, entra('hasta', b, '', `type="date" min="${c.d}"`))}${campo(x.motivo, entra('c.txt', c.txt || '', x.motivoDia))}`,
      p: `<button class="b fuerte" data-a="noDias">${x[b ? 'cierraVar' : 'cierraEse'](fCorta(L, c.d), b && fCorta(L, b))}</button>` }; }
    if (c.blk) return { t: x.bloqueo, c: `${cuandoHTML(h)}${campo(x.motivo, entra('c.txt', c.txt || '', x.motivoPh))}${campo(x.minutos, entra('c.dur', c.dur, '', 'type="number" inputmode="numeric" min="5" max="720"'))}`, p: pieNueva(h), f: c.id ? `<button class="liga rojo" data-a="quitar">${x.quitarBloqueo}</button>` : `<button class="liga" data-a="aCita">${x.volverCita}</button><button class="liga" data-a="todoDia">${x.cerrarDia}</button>` };
    return {
      t: c.id ? x.editar : x.nueva,
      c: `${(q => h.linea ? q[1] + q[0] : q.join('\n      '))([`${h.fijo && c.h != null ? '' : `<div class="preg2"><h3 class="preg">${x.cuandoViene}</h3>${guia || c.id || c.cli || h.linea ? '' : `<button class="liga" data-a="aNombre">${x.enLinea}</button>`}</div>`}${cuandoHTML(h)}`, `<div class="quien"><h3>${x.paraQuien}</h3>${cl ? `<div class="elegida">${cara(cl)}<div><b>${e(cl.n)}</b><span>${[!c.id && C.aFavor(s, cl.id) && x.aFavor(mon(C.aFavor(s, cl.id))), f ? x.falto1(f) : e(cl.tel)].filter(Boolean).join(' · ')}</span></div><button class="ico" data-a="otraPer" aria-label="${x.cambiar}">${I.x}</button></div>` : `${entra('n', h.n, x.frasePh(s.srv.find(q => !q.off)?.n || ''), `id="nom" aria-label="${x.quien}" autocomplete="off" autocapitalize="words" enterkeyhint="done"`)}${h.linea ? `<p class="gris">${e(x.comoLinea(ejemploFrase()))}</p>` : ''}<div id="sug">${sugeridos(h)}</div>`}</div>`])}
      <h3>${x.que} <small>${x.varios1}</small></h3><div class="chips">${s.srv.filter(q => !q.off || c.srv.includes(q.id)).map(q => chip('srv', q.id, comoQueda(h).c.srv.includes(q.id), una(q.col) + e(q.n) + (q.q || q.cero ? ` <small>${mon(q.q || 0)}</small>` : ''))).join('')}${guia ? '' : `<button class="chip" data-a="srvOtro">+ ${x.otroSrv}</button>`}</div><div class="precio" ${comoQueda(h).c.srv.length || c.id ? '' : 'hidden'}>${campo(`${x.precio} (${sim()})`, entra('c.q', escrito(comoQueda(h).c), x.precioPh, PLATA))}</div>
      ${C.equipo(s).length ? `<h3>${x.atiende}</h3><div class="chips">${chip('cEq', '', !comoQueda(h).c.eq, x.cualquiera)}${C.equipo(s).map(q => chip('cEq', q.id, comoQueda(h).c.eq === q.id, e(q.n))).join('')}</div>` : ''}
      <details ${h.mas ? 'open' : ''}><summary data-a="mas">${c.id ? x.mas : x.masOpciones}<span id="tarda">${fDur(L, comoQueda(h).c.dur)}</span></summary>${campo(x.minutos, entra('c.dur', c.dur, '', 'type="number" inputmode="numeric" min="5" max="720"'))}${campo(`${x.anticipo} (${sim()})`, entra('c.ant', c.ant || '', x.anticipoPh, PLATA))}${campo(x.nota, entra('c.nota', c.nota || '', x.notaPh))}${c.id ? '' : repite(h)}</details>`,
      p: pieNueva(h) || '<!-- -->', // el lugar queda, para llenarlo al escribir
      f: c.id || guia ? '' : `${h.fijo ? '' : `<button class="liga" data-a="aEspera" data-v="">${x.ponEspera}</button>`}<button class="liga" data-a="aBloqueo">${x.bloquear}</button>`,
    };
  },

  /** Cambiar solo el día o la hora: al tocar una hora libre, la cita ya está ahí. */
  mover: h => {
    const c = s.cit.find(q => q.id === h.id), o = h.c.h == null || h.c.d === c.d && h.c.h === c.h && h.c.eq === c.eq ? [] : choques(h.c);
    return { t: x.moverA(quien(c)), sub: `${fCorta(L, c.d)}, ${fHora(L, c.h)}`, c: `${C.equipo(s).length ? `<div class="chips quienes">${C.equipo(s).map(q => chip('cEq', q.id, h.c.eq === q.id, e(q.n))).join('')}</div>` : ''}${cuandoHTML(h)}`, p: h.c.h == null && h.c.eq !== c.eq && h.c.d === c.d && !C.choca(s, { ...h.c, h: c.h }).length ? `<button class="b fuerte" data-a="soloEq">${e(x.pasaA(C.equipo(s).find(q => q.id === h.c.eq)?.n || '', fHora(L, c.h)))}</button>` : o.length ? `<p class="ojo" role="alert">${e(x.choca(dice(o[0]), fHora(L, o[0].h)))}</p><button class="b" data-a="mueve">${x.moverEncima}</button>` : '' };
  },

  cita: h => {
    const c = s.cit.find(q => q.id === h.id), cl = C.cliente(s, c.cli), t = C.ahora(), ya = C.pasada(c, t) || (c.d === t.d && (c.h <= t.h || c.e === 'vino' || c.e === 'falto')), hoyVa = c.d === t.d && c.h <= t.h && !C.pasada(c, t) && c.e !== 'vino' && c.e !== 'falto', f = C.faltas(s, c.cli), ant = C.historial(s, c.cli).filter(q => q.id !== c.id && q.e !== 'falto' && C.pasada(q, t) && (q.d < c.d || q.d === c.d && q.h < c.h)).pop(), sig = c.ser ? s.cit.filter(q => q.ser === c.ser && q.d > c.d) : [];
    const dato = (i, v) => v ? `<li>${i}<span>${v}</span></li>` : '', hace = (a, i, n, k = '') => `<button data-a="${a}" class="${k}">${i}<span>${n}</span></button>`;
    return {
      t: cl.n, cara: cl, col: color(c, 1), sub: `${fCorta(L, c.d)}, ${fHora(L, c.h)} – ${fHora(L, (c.h + c.dur) % 1440)}`,
      c: `<div class="hace">${cl.tel ? `<a href="tel:+${C.telWa(s, cl.tel)}">${I.tel}<span>${x.llamar}</span></a>` : hace('ficha', I.gente, x.datos)}${ya && !hoyVa ? hace('escribir1', I.wa, x.mensaje) : hace('mover', I.reloj, x.mover)}${hace('editar', I.lapiz, x.editar)}${hace('quitar', I.cancela, ya ? x.quitarBloqueo : x.cancelo, 'rojo')}</div>${h.seguro ? `<p class="ojo" role="alert">${e(h.seguro)}</p>` : ''}
      <ul class="datos">${dato(una(color(c, 1)), [nomSrv(s, c), fDur(L, c.dur), nomEq(c)].filter(Boolean).map(e).join(' · ') + (precioDe(c) && `<b data-a="alPrecio" data-c="${c.id}">${precioDe(c)}</b>`))}${dato(I.ok, c.ant && x.dejo(mon(c.ant), c.e !== 'vino' && c.q > c.ant ? mon(c.q - c.ant) : ''))}${dato(I.nota, [c.nota, cl.nota !== c.nota && cl.nota].filter(Boolean).map(e).join('. '))}${dato(I.ojo, f && c.e !== 'falto' && `<em>${x.falto1(f)}</em>`)}${dato(I.dia, ant && `${x.laUltima}: ${e([fCorta(L, ant.d), nomSrv(s, ant), ant.nota].filter(Boolean).join(' · '))}`)}</ul>
      <h3>${x.estado}</h3><div class="tres">${(ya ? [['vino', x.vino], ['falto', x.falto]] : [['', x.sinAvisar], ['aviso', x.yaAvise], ['ok', x.confirmo]]).map(([v, n]) => chip('estado', v, c.e === v, n)).join('')}</div>${!ya && c.d === t.d ? `<button class="liga" data-a="estado" data-v="vino">${x.yaVinoHoy}</button> <button class="liga" data-a="estado" data-v="falto">${x.noVinoHoy}</button>` : ''}${ya && c.e !== 'falto' && (C.sinP(c) || c.e === 'vino') ? `<div class="precio">${campo(`${x.cobro} (${sim()})`, `<input data-m="cobro" value="${escrito(!c.q && !c.cero && c.ant ? { q: c.ant } : c)}" ${PLATA} enterkeyhint="done">`)}<p class="gris">${c.ant && c.q > c.ant ? x.cobroCon(mon(c.ant)) : x.cobroSolo}</p></div>` : ''}
      ${hoyVa ? `<h3>${x.tarde}</h3><div class="tres">${[10, 20, 30].map(n => chip('tarde', n, false, `+${fDur(L, n)}`)).join('')}</div>` : ''}<h3>${x.fotos}</h3>${tira(cl.id)}`,
      p: hoyVa ? `<button class="b" data-a="prox">${x.proxima}</button><button class="b fuerte" data-a="msj" data-v="tarde">${I.wa}${x.preguntar}</button>` : ya ? `<button class="b" data-a="prox">${x.proxima}</button><button class="b fuerte" data-a="cerrar">${x.cierraOk}</button>` : `<button class="b fuerte" data-a="msj" data-v="${h.cambio ? 'cambio' : 'recordar'}">${I.wa}${h.cambio ? x.avisarCambio : x.recordar}</button>`,
      f: `${ya ? '' : `<button class="liga" data-a="prox">${x.proxima}</button>`}${cl.tel ? `<button class="liga" data-a="ficha">${x.historial}</button>` : ''}${sig.length ? `<button class="liga rojo" data-a="quitar" data-v="serie">${x.quitarSerie(sig.length)}</button>` : ''}`,
    };
  },

  msj: h => {
    const cl = C.cliente(s, h.cli), l = h.l || idiomaCli(s, cl);
    if (h.txt == null) h.txt = h.tipo === 'lista' ? listaCitas(h.ds, l, h.con) : mensaje(s, h.tipo, { cit: h.cit, cli: cl, hoy: C.ahora().d, dias: h.dias, dur: h.dur, sigue: h.sigue, suele }, l);
    return {
      t: cl?.n || x.mensaje, c: `<textarea data-m="txt" rows="${Math.max(6, h.txt.split('\n').length + 3)}" aria-label="${x.mensaje}">${e(h.txt)}</textarea>
      ${cl && !cl.tel ? campo(x.tel, entra('tel', h.tel || '', x.telPh, 'type="tel" inputmode="tel" autocomplete="off"')) : ''}
      <div class="ops"><span>${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([k, n]) => `<button class="liga ${l === k ? 'si' : ''}" data-a="msjL" data-v="${k}">${n}</button>`).join('')}</span></div>`,
      p: `<button class="b" data-a="copiarMsj">${x.copiar}</button>${otraApp(l)}<button class="b fuerte" data-a="wa">${I.wa}${x.whatsapp}</button>`,
    };
  },

  avisar: h => {
    const l = C.porAvisar(s, h.d), man = h.d === C.mas(C.ahora().d, 1);
    return { t: man ? x.manana : x.avisarDe(fCorta(L, h.d)), sub: l.length && l.every(c => c.e) ? x.listos : '', c: l.length ? `<ul class="avisar">${l.map(c => `<li><time>${fHora(L, c.h)}</time><div><b>${e(quien(c))}</b><span>${e(nomSrv(s, c))}</span></div>${c.e ? `<button class="hecho" data-a="ciclo" data-c="${c.id}">${c.e === 'ok' ? I.okok : I.ok}${c.e === 'ok' ? x.confirmo : x.yaAvise}</button>` : `<button class="b chico" data-a="avisa1" data-c="${c.id}">${x.avisarles}</button>`}</li>`).join('')}</ul><p class="gris">${x.avisarSub}</p>` : `<p class="gris">${x.nadieManana}</p>` };
  },

  /** A quién ofrecerle un rato libre: quien espera primero y luego a quien ya le toca. */
  llenar: h => {
    const t = C.ahora(), l = C.candidatos(s, t, h.d).map(q => ({ ...q, h: C.horaEn(h.a, h.b, q.dur, h.libero ?? q.u?.h ?? h.a) })).filter(q => q.h !== null).slice(0, 12), r = `${fCorta(L, h.d)}, ${fHora(L, h.a)} – ${fHora(L, h.b)}`;
    return { t: h.libero ? x.seLibero(fHora(L, h.libero)) : x.quienLlena, sub: h.libero ? x.quienLlena : r, c: l.length ? `<ul class="avisar">${l.map(q => `<li><div><button class="nom" data-a="llena" data-c="${q.c.id}" data-h="${q.h}"><b>${e(q.c.n)}</b><span>${q.ya ? x.yaEscribio : q.m === 'espera' ? `${x.enEspera} · ${e(nomSrv(s, q.e))}` : x.ultima(fCorta(L, q.u.d))}</span> <span class="liga">${x.apuntarH(fHora(L, q.h))}</span></button></div><button class="b chico" data-a="ofrece" data-c="${q.c.id}" data-h="${q.h}">${x.escribir}</button></li>`).join('')}</ul>` : `<p class="gris">${x.sinQuien}</p><p class="gris">${x.comoEspera}</p>`, p: `<button class="b ${l.length ? '' : 'fuerte'}" data-a="alEstado">${x.alEstado}</button>` };
  },
  foto: h => ({ t: x.fotoDe(fCorta(L, h.f.d)), c: `<img class="foto" src="${h.f.url}" alt="${x.fotoDe(fCorta(L, h.f.d))}">`, f: `<button class="liga rojo" data-a="fotoNo">${x.borrarFoto}</button>` }),

  espacios: h => {
    const t = C.ahora(), dom = h.sem && C.mas(h.sem, 6), sv = h.varios || [h.srv], g = C.hacen(s, sv), con = C.equipo(s).length && (g.length < 2 ? g[0] : g.find(q => q.id === h.eq)), de = { srv: sv, eq: con?.id }, uno = libresDe(h.dur, 1, h.desde, de).filter(q => q[0] === h.desde); h.solo ??= !dom && h.desde > t.d && uno.length > 0; h.dias = h.solo ? uno : libresDe(h.dur, dom ? 7 : 6, dom ? h.sem : '', { ...de, fiestas: /-(01-01|12-25)$/.test(h.desde) }).filter(([d]) => !dom || d <= dom); const fu = !h.solo && h.dias.length && !/-(01-01|12-25)$/.test(h.desde) && Array.from({ length: Math.max(0, C.entre(t.d, dom || h.dias.at(-1)[0])) }, (_, i) => C.mas(t.d, i + 1)).find(d => (!dom || d >= h.sem) && C.jornada(s, d) && C.fiesta(s, d)), ml = h.l || s.cfg.msj || L, noCabe = !h.dias.length && s.cfg.horas.every(q => !q || q[1] - q[0] < h.dur);
    h.txt = h.dias.length ? mensaje(s, 'espacios', { hoy: t.d, dias: h.dias, dur: h.dur, con: con && !SOY.includes(con.n) ? con.n : '' }, ml) : '';
    return { t: x.espacios, sub: x.espaciosSub, c: `${!dom && h.desde >= t.d ? `<div class="tres ${h.desde === t.d ? 'tri' : 'dos'}">${chip('soloDia', '1', h.solo, `${x.solo} ${L === 'en' && h.desde > C.mas(t.d, 1) ? dicho(h.desde) : dicho(h.desde).replace(/^./, k => k.toLowerCase())}`)}${h.desde === t.d ? chip('soloDia', '2', false, `${x.solo} ${dicho(C.mas(t.d, 1)).split(',')[0].replace(/^./, k => k.toLowerCase())}`) : ''}${chip('soloDia', '', !h.solo, x.variosDias)}</div>` : ''}<div class="chips ${s.srv.filter(q => !q.off).length > 6 && !guia ? 'fila1' : ''}">${s.srv.filter(q => !q.off).map(q => chip('dur', q.id, sv.includes(q.id), una(q.col) + e(q.n))).join('')}</div>${guia ? '' : `<button class="liga" data-a="varios" aria-pressed="${!!h.varios}">${h.varios ? x.unoSolo : x.variosSrv}</button>`}${h.varios?.length > 1 ? `<p class="gris">${x.juntos(fDur(L, h.dur))}</p>` : guia ? '' : `<p class="gris">${x.cabenDe(fDur(L, h.dur))}</p>`}${g.length > 1 ? `<div class="chips quienes">${chip('conEq', '', !con, x.cualquiera)}${g.map(q => chip('conEq', q.id, con === q, e(q.n))).join('')}</div>` : ''}${guia || s.cfg.horaVista ? '' : miHora()}${h.txt ? `<blockquote>${junto(e(h.txt)).replace(/\n/g, '<br>')}</blockquote>` : `<p class="gris">${dom ? x.sinSemana : h.solo ? C.jornada(s, h.desde) ? x.sinEseDia : x.cierraDia : noCabe ? x.noCabeDia(e(sv.map(i => C.servicio(s, i)?.n).join(' + ')), fDur(L, h.dur)) : x.sinEspacios}</p>${noCabe && sv.length === 1 ? `<button class="liga" data-a="srvMin" data-v="${sv[0]}">${x.cambiaMin}</button>` : ''}`}${fu ? `<div class="fin"><span class="gris">${e(x.feriadoNo(fCorta(L, fu)))}</span><button class="liga" data-a="fiesta" data-v="${fu}">${x.feriadoSi}</button></div>` : ''}${dom || h.desde < t.d || C.jornada(s, h.desde) ? '' : `<div class="fin">${h.solo ? '' : `<span class="gris">${e(fCorta(L, h.desde))}: ${x.noAtiende}</span>`}${abreEse(h.desde)}</div>`}<div class="ops"><span>${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([k, n]) => `<button class="liga ${ml === k ? 'si' : ''}" data-a="msjL" data-v="${k}">${n}</button>`).join('')}</span></div>`, f: `<button class="liga" data-a="precios">${x.precios}</button>`, p: h.txt ? `<button class="b" data-a="copiarMsj">${x.copiar}</button>${otraApp(ml)}<button class="b fuerte" data-a="wa">${I.wa}${x.whatsapp}</button>` : '' };
  },

  persona: h => {
    const c = C.cliente(s, h.id), t = C.ahora(), todas = C.historial(s, c.id), hi = todas.filter(q => q.d < t.d || q.d === t.d && (q.h <= t.h || q.e === 'vino' || q.e === 'falto')), prox = todas.filter(q => !hi.includes(q)), v = hi.filter(q => (C.pasada(q, t) || q.e === 'vino') && q.e !== 'falto'), f = C.faltas(s, c.id), cada = C.cadaCuanto(s, c.id), deja = C.suma(v);
    return {
      t: c.n, cara: c, sub: [v.length && x.visitas(v.length), new Set(v.map(q => q.d)).size > 2 && cada && x.cada(cada), deja && mon(deja)].filter(Boolean).join(' · '),
      c: `${f || c.can ? `<p class="ojo">${[f && x.falto1(f), c.can && x.canceloN(c.can)].filter(Boolean).join('. ')}</p>` : ''}${c.nota ? `<p class="nota">${e(c.nota)}</p>` : ''}${C.aFavor(s, c.id) ? `<p class="favor">${x.aFavor(mon(C.aFavor(s, c.id)))}<button class="liga" data-a="devolvi" data-c="${c.id}">${x.devolvi}</button></p>` : ''}
      <div class="hace"><button data-a="escribir" data-c="${c.id}">${I.wa}<span>${x.mensaje}</span></button>${c.tel ? `<a href="tel:+${C.telWa(s, c.tel)}">${I.tel}<span>${x.llamar}</span></a>` : ''}<button data-a="edPer" aria-expanded="${!!h.ed}">${I.lapiz}<span>${x.editar}</span></button></div>
      ${h.ed ? `${campo(x.quien, entra('p.n', c.n))}${campo(x.tel, entra('p.tel', c.tel, x.telPh, 'type="tel" inputmode="tel"'))}${campo(x.nota, entra('p.nota', c.nota || '', x.notaCliPh))}<div class="fin"><button class="liga" data-a="noToca">${c.no ? x.siToca : x.noToca}</button><button class="liga rojo" data-a="borrarCli">${x.borrarCli}</button></div>${h.seguro ? `<p class="ojo" role="alert">${x.borrarCliOk}</p><button class="b" data-a="borrarCli">${x.siBorrar}</button>` : ''}` : ''}
      <h3>${x.fotos}</h3>${tira(c.id, 1)}
      ${prox.length ? `<h3>${x.porVenir}</h3><ul class="menu">${prox.map(q => `<li><button data-a="cita" data-c="${q.id}"><b>${fCorta(L, q.d)}, ${fHora(L, q.h)}</b><span>${e([nomSrv(s, q), q.ant && x.yaDejo(mon(q.ant))].filter(Boolean).join(' · '))}</span>${I.der}</button></li>`).join('')}</ul>` : ''}
      ${!prox.length && !c.no && cada && (hi.length || c.antes) ? (d => d > t.d ? `<p class="gris">${x.tocaVolver(fCorta(L, d))}</p>` : '')(C.mas((v.at(-1) || c.antes || hi.at(-1)).d, cada)) : ''}${!hi.length && c.antes ? `<p class="gris">${e([x.ultima(fCorta(L, c.antes.d)), nomSrv(s, c.antes)].filter(Boolean).join(' · '))}</p>` : ''}${hi.length ? `<h3>${x.historial}</h3><ul class="hist">${hi.slice().reverse().slice(0, 40).map(q => `<li class="${C.pasada(q, t) ? '' : 'viene'}" data-a="cita" data-c="${q.id}">${una(C.servicio(s, q.srv[0])?.col)}<time>${fCorta(L, q.d)}</time><span>${e([nomSrv(s, q), q.nota].filter(Boolean).join('. '))}</span>${q.e === 'falto' ? `<em>${x.falto}</em>` : precioDe(q) ? `<b>${precioDe(q)}</b>` : ''}</li>`).join('')}</ul>` : ''}`,
      p: h.ed ? `<button class="b fuerte" data-a="edPer">${x.guardarPer}</button>` : `<button class="b fuerte" data-a="darCita" data-c="${c.id}">${x.apuntarle}</button>`,
    };
  },

  pegar: h => ({
    t: x.pasar, sub: x.pegarSub, atras: h.de, c: `${pestanas('pegar')}<label class="campo"><span>${x.pegarAqui}</span><textarea id="pega" data-m="txt" rows="7" placeholder="${e(x.pegarEj)}" autocomplete="off" spellcheck="false">${e(h.txt)}</textarea></label><div id="pegadas">${pegadas(h)}</div>`,
    p: piePegar(h),
  }),
  pasar: h => ({
    t: h.uno ? x.agregarPer : x.pasar, sub: x.pasarSub, atras: h.de, c: `${h.uno ? '' : pestanas('pasar')}${campo(x.quien, entra('n', h.n, x.quienPh, 'id="pasa" autocomplete="off" autocapitalize="words"'))}${N.hayContactos ? `<button class="liga" data-a="contacto">${x.deContactos}</button>` : ''}
    ${s.srv.filter(q => !q.off).length > 1 ? `<h3>${x.queHizo}</h3><div class="chips">${s.srv.filter(q => !q.off).map(q => chip('pasaSrv', q.id, h.srv === q.id, una(q.col) + e(q.n))).join('')}</div>` : ''}
    <h3>${x.haceCuanto}</h3><div class="chips">${[1, 2, 3, 4, 5, 6].map(n => chip('pasaSem', n, h.sem === n, x.semanas(n))).join('')}</div>`,
    p: `${h.van ? `<p class="gris van" role="status">${x.pasadas(h.van)}</p>` : ''}<button class="b fuerte" data-a="pasaOk">${x.pasaOk}</button>`,
  }),

  mes: h => {
    const p = h.m + '-01', n = (C.diaSem(p) + 6) % 7, t = C.ahora().d, fin = C.mas(C.mas(p, 32).slice(0, 7) + '-01', -1), r = [];
    for (let d = p; d <= fin; d = C.mas(d, 1)) { const q0 = C.lleno(s, d), q = q0 !== null && q0 < .12 && C.delDia(s, d).some(c => c.cli) ? .12 : q0; r.push(`<button data-a="irDia" data-d="${d}" class="${d === dia ? 'si' : ''} ${d === t ? 'es-hoy' : ''} ${q === null ? 'cerrado' : ''}" aria-label="${e(fLarga(L, d))}"><b>${+d.slice(8)}</b><u><i style="width:${Math.round((q || 0) * 100)}%"></i></u></button>`); }
    return { t: fMes(L, p), nav: 'mesA', c: `<div class="mes"><div class="cab">${[1, 2, 3, 4, 5, 6, 0].map(k => `<span>${inicial(L, k)}</span>`).join('')}</div><div class="rej" style="--n:${n + 1}">${r.join('')}</div></div>`, f: `<button class="liga" data-a="irDia" data-d="${t}">${x.irHoy}</button>` };
  },

  cierre: h => {
    const t = C.ahora(), r = C.cierre(s, h.d, t), fila = c => `<li class="${c.e === 'falto' ? 'nofue' : ''}"><button class="nom" data-a="cita" data-c="${c.id}"><b>${e(quien(c))}</b><span>${[fHora(L, c.h), nomSrv(s, c), nomEq(c)].filter(Boolean).map(e).join(' · ')}</span></button><strong data-a="cita" data-c="${c.id}">${c.q || c.cero ? mon(C.falta(c)) : c.e === 'vino' ? `<small>${x.sinPrecio1}</small>` : ''}${c.ant ? `<small>${c.q ? x.deTotal(mon(c.q)) : ''}${x.yaDejo(mon(c.ant))}</small>` : ''}</strong>${r.ya(c) || c.e ? `<button class="mk ${c.e === 'vino' ? 'si' : ''}" data-a="marca" data-v="vino" data-c="${c.id}" aria-pressed="${c.e === 'vino'}" aria-label="${x.pago}: ${e(quien(c))}">${I.ok}</button><button class="mk no ${c.e === 'falto' ? 'si' : ''}" data-a="marca" data-v="falto" data-c="${c.id}" aria-pressed="${c.e === 'falto'}" aria-label="${x.falto}: ${e(quien(c))}">${I.x}</button>` : `<em>${x.porVenir}</em>`}</li>`;
    return { t: h.d === t.d ? x.cierreHoy : fCorta(L, h.d), c: `${!r.total && !r.l.some(r.ya) ? `<p class="gris">${x.cierreAun}` : `<p class="grande">${mon(r.total)}</p><p class="gris">${r.sin.length ? x.cierreFalta(r.sin.length) + (r.qSin ? `\u00a0(${mon(r.qSin)})` : '') : r.vino.length ? x.cierreOk(new Set(r.vino.map(c => c.cli)).size) : r.l.some(r.ya) ? x.cierreNada : ''}${r.vino.some(C.sinP) ? `<br><b>${x.sinPrecioN(r.vino.filter(C.sinP).length)}</b>` : ''}`}${r.qVan ? `<br>${x.porCobrar}: ${mon(r.qVan)}` : ''}${r.ant ? `<br>${r.ant < 0 ? `${x.antDevuelto}: –${mon(-r.ant)}` : x.conAnticipos(mon(r.ant))}` : ''}</p>${C.equipo(s).length > 1 && r.l.some(c => c.e !== 'falto') ? `<p class="porq">${C.equipo(s).map(q => [q.n, C.suma((r.vino.length ? r.vino : r.l.filter(c => c.e !== 'falto')).filter(c => c.eq === q.id))]).filter(([, v]) => v).map(([n, v]) => `<span>${e(n)} <b>${mon(v)}</b></span>`).join('')}</p>` : ''}<ul class="cierre">${r.l.map(fila).join('')}${r.mov.filter(a => a.c.d !== h.d).map(filaAnt).join('')}</ul>`,
      p: r.sin.length ? `<button class="b fuerte" data-a="todosVino">${x.todosVino(r.sin.length)}</button>` : '', f: `${r.l.length ? `<button class="liga" data-a="mandaCitas" data-d="${h.d}">${x.mandarCitas}</button>` : ''}<button class="liga" data-a="numeros">${x.numeros}</button>` };
  },

  /** La semana renglón por renglón, como en el cuaderno: quién, qué y cuánto. */
  ganado: h => {
    const t = C.ahora(), ds = Array.from({ length: 7 }, (_, i) => C.mas(h.lun, i)), rs = ds.map(d => [d, C.cierre(s, d, t)]).filter(([, r]) => r.l.length || r.mov.length), l = rs.flatMap(([, r]) => r.l).filter(c => c.e !== 'falto'), q = C.suma(l), ya = Math.max(0, C.r2(rs.reduce((n, [d, r]) => n + (d <= t.d ? r.total : 0), 0))), sin = rs.flatMap(([, r]) => r.sin);
    const fila = c => `<li class="${c.e === 'falto' ? 'nofue' : ''}"><button class="nom" data-a="cita" data-c="${c.id}"><b>${e(quien(c))}</b><span>${[fHora(L, c.h), nomSrv(s, c) || c.nota, nomEq(c)].filter(Boolean).map(e).join(' · ')}</span></button><strong data-a="cita" data-c="${c.id}">${c.q || c.cero ? mon(c.q || 0) : `<small>${x.sinPrecio1}</small>`}${c.e === 'vino' ? `<small>${C.abonos(c).some(z => !ds.includes(z.d)) ? x.yaDejo(mon(c.ant)) : x.vino}</small>` : c.e === 'falto' ? `<small>${x.falto}</small>` : c.ant ? `<small>${x.yaDejo(mon(c.ant))}</small>` : ''}</strong></li>`;
    return { t: `${fCorta(L, ds[0])} – ${fCorta(L, ds[6])}`, c: `<p class="grande">${mon(ya || q)}</p><p class="gris">${ya ? ya >= q ? x.cobrado : x.recibidoDe(mon(ya), mon(q)) : x.enTotal(mon(q))} · ${x.citas(l.length)}</p>${rs.map(([d, r]) => `<h3 class="diaG"><button data-a="cierre" data-d="${d}">${e(fLarga(L, d))}${I.der}</button></h3><ul class="cierre">${r.l.map(fila).join('')}${r.mov.filter(a => !(a.c.srv && ds.includes(a.c.d) && a.c.e !== 'falto')).map(filaAnt).join('')}</ul>`).join('')}`,
      p: sin.length ? `<button class="b fuerte" data-a="todosSem">${x.todosVino(sin.length)}</button>` : '', f: `<button class="liga" data-a="mandaCitas">${x.mandarCitas}</button><button class="liga" data-a="numeros">${x.numeros}</button>` };
  },
  numeros: h => {
    const m = C.mes(s, h.m, C.ahora()), antes1 = Math.round((m.ant - m.otros.reduce((q, z) => q + z.q, 0)) * 100) / 100, g = C.ganadas(s, h.m), nom = k => k.split('+').map(i => C.servicio(s, i)?.n).filter(Boolean).join(' + ') || x.sinSrv, fila = (a, n, q) => `<div><dt>${a}</dt><dd><small>${n}</small><span>${q ? mon(q) : '–'}</span></dd></div>`;
    return { t: x.numeros, atras: h.de, c: `<div class="mesnav"><button class="ico" data-a="numA" data-v="-1" aria-label="${x.atras}">${I.izq}</button><b>${fMes(L, h.m + '-01')}</b><button class="ico" data-a="numA" data-v="1" aria-label="${x.sigue}">${I.der}</button></div><p class="grande">${mon(!m.total && m.falta > 0 ? m.falta : m.total)}</p><p class="gris">${!m.total && m.falta > 0 ? `<b>${x.quedanN(m.van)}</b>${m.vanAnt ? ` ${x.yaRestado(mon(m.vanAnt))}` : ''}<br>${x.cobrado}: ${mon(0)}` : `${x.cobrado} · ${x.citas(m.citas)}`}${m.van && !(!m.total && m.falta > 0) ? `<br><b>${x.quedanN(m.van)}${m.falta ? `, ${mon(m.falta)}` : ''}</b>${m.vanAnt ? ` ${x.yaRestado(mon(m.vanAnt))}` : ''}` : ''}${m.sinM.length ? `<br>${x.sinMarcarN(m.sinM.length)}${m.qSinM ? `\u00a0(${mon(m.qSinM)})` : ''}` : ''}</p>${m.sinM.length ? `<button class="b" data-a="todosMes">${x.todosVino(m.sinM.length)}</button>` : ''}${muestrario(h.m)}
      <dl>${g.length ? `<div class="gana"><dt>${x.llenados}</dt><dd><small>${g.length}</small><span>${C.suma(g) ? mon(C.suma(g)) : ''}</span></dd></div>` : ''}${m.por.map(([i, n, q]) => fila(una(C.servicio(s, i.split('+')[0])?.col) + e(nom(i)), n, q)).join('')}${antes1 ? `<div><dt>${x.antAntes}</dt><dd><small></small><span>${antes1 < 0 ? '–' : ''}${mon(Math.abs(antes1))}</span></dd></div>` : ''}${m.viejo ? `<div><dt>${x.antViejo}</dt><dd><small></small><span>–${mon(m.viejo)}</span></dd></div>` : ''}${m.faltas ? fila(x.faltaron, m.faltas, m.queda) : ''}</dl>${m.otros.length ? `<h3>${x.antTit}</h3><ul class="cierre">${m.otros.map(filaAnt).join('')}</ul>` : ''}
      ${m.eq.length > 1 ? `<h3>${x.equipo}</h3><p class="gris">${x.eqSuma}</p><dl>${m.eq.map(([i, n, q]) => fila(e(s.eq.find(k => k.id === i)?.n || x.cualquiera), n, q)).join('')}</dl>` : ''}${m.sin ? `<h3>${x.sinPrecioN(m.sin)}</h3><p class="gris">${x.sinPrecio}</p><ul class="menu">${s.cit.filter(c => c.cli && C.sinP(c) && c.e !== 'falto' && c.d.startsWith(h.m)).slice(0, 8).map(c => `<li><button data-a="alPrecio" data-c="${c.id}"><b>${e(quien(c))}</b><span>${fCorta(L, c.d)}</span>${I.der}</button></li>`).join('')}</ul>` : ''}` };
  },

  ajustes: () => ({
    t: x.ajustes, c: `${idiomas()}<ul class="menu">${[['servicios', x.servicios, s.srv.filter(q => !q.off).length], ['horario', x.horario, ''], ['equipo', x.equipo, C.equipo(s).length || ''], ['numeros', x.numeros, ''], ['negocio', x.miSalon, s.cfg.negocio], ['avisos', x.avisos, [s.cfg.antes && fDur(L, s.cfg.antes), s.cfg.noche && fHora(L, s.cfg.noche)].filter(Boolean).join(', ') || x.no], ['pegar', x.pasar, s.cfg.pega?.trim() ? x.pendiente : ''], ['copia', x.copia, ''], ['pais', x.pais, `${new Intl.DisplayNames([L], { type: 'region' }).of(s.cfg.pais)}, ${sim()}`]].map(([a, n, v]) => `<li><button data-a="hoja" data-v="${a}"><b>${n}</b><span>${e(v)}</span>${I.der}</button></li>`).join('')}</ul><p class="gris">${A.enTelefono ? x.privado : x.privadoWeb}</p>`, f: `<button class="liga" data-a="privacidad">${x.privacidad}</button><button class="liga" data-a="hoja" data-v="fuentes">${x.fuentes}</button>`,
  }),
  privacidad: h => ({ t: x.privacidad, atras: 'ajustes', c: `<div class="ley">${h.html}</div>` }),
  fuentes: () => ({ t: x.fuentes, atras: 'ajustes', c: `<ul class="fuentes"><li><b>Phosphor Icons</b> MIT. Copyright (c) 2023 Phosphor Icons<br>github.com/phosphor-icons/core</li><li><b>Schibsted Grotesk</b> SIL Open Font License 1.1<br>github.com/schibsted/schibsted-grotesk</li><li><b>Capacitor</b> MIT. Copyright (c) 2017-present Drifty Co.<br>github.com/ionic-team/capacitor</li></ul><pre>${MIT}</pre>` }),
  servicios: () => ({ t: x.servicios, atras: 'ajustes', c: `<ul class="menu">${s.srv.filter(q => !q.off).map(q => `<li><button data-a="srvEd" data-v="${q.id}">${una(q.col)}<b>${e(q.n)}</b><span>${fDur(L, q.dur)} · ${precioDe(q) || (suele(q.id) ? `${mon(suele(q.id))} ${x.enCitas}` : `<em>${x.ponPrecio}</em>`)}</span>${I.der}</button></li>`).join('')}</ul>`, p: `<button class="b" data-a="precios">${x.precios}</button><button class="b fuerte" data-a="srvEd" data-v="">${x.agregarSrv}</button>` }),
  srvEd: h => ({ t: h.q.id ? h.q.n : x.agregarSrv, atras: h.vuelve ? '' : 'servicios', c: `${campo(x.nombreSrv, entra('q.n', h.q.n))}<div class="par">${campo(x.minutos, entra('q.dur', h.q.dur, '', 'type="number" inputmode="numeric" min="5" max="720"'))}${campo(`${x.precio} (${sim()})`, entra('q.q', escrito(h.q), '', PLATA))}</div>${h.vuelve ? '' : campo(x.vuelve, entra('q.vuelve', h.q.vuelve || '', '', 'type="number" inputmode="numeric" min="0" max="365"'))}<h3>${x.color}</h3><div class="colores">${COLORES.map((c, i) => `<button data-a="col" data-v="${i}" aria-label="${x.color} ${i + 1}" aria-pressed="${h.q.col === i}" style="background:${c[0]};color:${c[1]}">${h.q.col === i ? I.ok : ''}</button>`).join('')}</div>`, p: `${h.err ? `<p class="ojo" role="alert">${e(h.err)}</p>` : ''}<button class="b fuerte" data-a="srvOk">${x.guardarBloqueo}</button>`, f: h.q.id ? `<button class="liga rojo" data-a="srvNo">${x.borrarSrv}</button><span class="gris">${x.srvUso}</span>` : '' }),
  equipo: h => ({ t: x.equipo, sub: x.equipoSub, atras: h.vuelve ? '' : 'ajustes', c: `<ul class="menu gente">${s.eq.filter(q => !q.off).map(q => `<li><input data-eq="${q.id}" value="${e(q.n)}" aria-label="${x.quienAt}"><button class="ico" data-a="eqNo" data-v="${q.id}" aria-label="${x.quitarBloqueo}: ${e(q.n)}">${I.x}</button>${C.equipo(s).length ? h.ab === q.id ? `<div class="chips" role="group" aria-label="${e(x.queHace(q.n))}">${s.srv.filter(v => !v.off).map(v => chip('eqSrv', v.id, !q.no?.includes(v.id), una(v.col) + e(v.n), `data-c="${q.id}"`)).join('')}</div>` : `<button class="liga hace1" data-a="eqAbre" data-v="${q.id}">${e(haceTxt(q))}</button>` : ''}</li>`).join('')}</ul>${campo(x.quienMas, entra('n', h.n || '', '', 'id="eq" autocomplete="off" autocapitalize="words"'))}`, p: h.vuelve && C.equipo(s).length > 1 ? `<button class="b fuerte" data-a="eqListo">${x.volver}</button>` : `<button class="b fuerte" data-a="eqOk">${x.agregarEq}</button>` }),
  horario: h => ({ t: x.horario, atras: h.vuelve ? '' : 'ajustes', p: h.vuelve ? `<button class="b fuerte" data-a="cerrar">${x.volver}</button>` : '', c: `<ul class="horas">${[1, 2, 3, 4, 5, 6, 0].map(n => { const j = h.j?.[n] || s.cfg.horas[n]; return `<li><button data-a="abre" data-v="${n}" role="switch" aria-checked="${!!j}"><i></i>${nomSem(L, n)}</button>${j ? `<input type="time" data-j="${n},0" value="${C.hhmm(j[0])}" aria-label="${x.de}"><input type="time" data-j="${n},1" value="${C.hhmm(j[1] % 1440)}" aria-label="${x.a}">` : `<span class="gris">${x.noAtiende}</span>`}</li>`; }).join('')}<li><button data-a="comida" role="switch" aria-checked="${!!s.cfg.comida}"><i></i>${x.comida}</button>${s.cfg.comida ? `<input type="time" data-j="c,0" value="${C.hhmm(s.cfg.comida[0])}" aria-label="${x.comida}, ${x.de}"><input type="time" data-j="c,1" value="${C.hhmm(s.cfg.comida[1])}" aria-label="${x.comida}, ${x.a}">` : ''}</li></ul>
    <p class="ojo" id="horaMal" role="alert" ${malas(h) ? '' : 'hidden'}>${h.j?.c && h.j.c[1] <= h.j.c[0] ? x.comidaMal : x.horaMal}</p><div id="todosD">${todosD(h)}</div><p class="gris">${x.seGuarda}</p>
    <h3>${x.diasNo}</h3><div class="chips">${(s.cfg.no || []).filter(d => d >= C.ahora().d).reduce((g, d) => { const u = g.at(-1); u && C.mas(u.at(-1), 1) === d ? u.push(d) : g.push([d]); return g; }, []).flatMap(g => g.length > 2 ? [g] : g.map(d => [d])).map(g => `<button class="chip" data-a="${g.length > 1 ? 'abreNo' : 'noDia'}" data-v="${g}" aria-label="${x.reabrir}: ${e(fLarga(L, g[0]))}${g.length > 1 ? ` – ${e(fLarga(L, g.at(-1)))}` : ''}">${fCorta(L, g[0])}${g.length > 1 ? ` – ${fCorta(L, g.at(-1))}` : ''}${s.cfg.mot?.[g[0]] ? ` · ${e(s.cfg.mot[g[0]])}` : ''} ${I.x}</button>`).join('')}<label class="chip otro">${x.agregarDia}<input type="date" data-m="noDia" min="${C.ahora().d}"></label><button class="chip" data-a="variosNo">${x.variosNo}</button></div>` }),
  negocio: () => ({ t: x.miSalon, atras: 'ajustes', c: `${campo(x.negocio, entra('cfg.negocio', s.cfg.negocio, x.negocioPh))}<h3>${x.trato} (Español)</h3><div class="tres">${[['usted', x.tratoUsted], ['tu', x.tratoTu], ['vos', x.tratoVos]].map(([v, n]) => chip('trato', v, s.cfg.tono === v, n)).join('')}</div><h3>${x.idiomaMsj}</h3><div class="tres">${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([v, n]) => chip('msjDef', v, (s.cfg.msj || idiomaCli(s)) === v, n)).join('')}</div><blockquote>${e(mensaje(s, 'recordar', { cit: { d: C.mas(C.ahora().d, 1), h: 600, srv: [s.srv[0]?.id] }, cli: { n: 'Ana' }, hoy: C.ahora().d }, s.cfg.msj || idiomaCli(s)))}</blockquote>` }),
  avisos: h => ({ t: x.avisos, atras: 'ajustes', c: `${N.hayAvisos ? '' : `<p class="ojo">${x.avisosTel}</p>`}${h.perm && h.perm !== 'granted' ? `<p class="ojo">${x.avisosOff}</p><button class="b" data-a="permiso">${x.activar}</button>` : ''}<h3>${x.antes}</h3><div class="chips">${[0, 15, 30, 60, 120].map(n => chip('antes', n, s.cfg.antes === n, n ? fDur(L, n) : x.no)).join('')}</div><h3>${x.noche}</h3><div class="chips">${[0, 1020, 1080, 1140, 1200].map(n => chip('noche', n, s.cfg.noche === n, n ? fHora(L, n) : x.no)).join('')}</div>${h.lento ? `<p class="gris">${x.exactos}</p><button class="b" data-a="exactos">${x.aTiempo}</button>` : ''}` }),
  copia: h => ({ t: x.copia, atras: s.cfg.listo ? 'ajustes' : '', c: h.otra ? `<p>${x.copiaLista(h.otra.s.cit.length, h.otra.s.cli.length, Number.isNaN(Date.parse(h.otra.cuando)) ? '?' : fCorta(L, C.ahora(new Date(h.otra.cuando)).d))}</p>` : `<p>${A.enTelefono ? x.copiaSub : x.copiaWeb}</p><dl>${A.enTelefono ? `<div><dt>${x.ultimaCopia(A.estadoCopia.dia ? fCorta(L, A.estadoCopia.dia) : x.nunca)}</dt></div>` : ''}<div><dt>${x.copiaFuera(s.cfg.fuera ? fCorta(L, s.cfg.fuera) : x.nunca)}</dt></div></dl>${h.bajo ? `<p class="bajo">${x.bajo(h.bajo)}</p>` : ''}${h.err ? `<p class="ojo" role="alert">${h.err}</p>` : ''}${h.rotas?.length ? `<h3>${x.apartado}</h3><ul class="menu">${h.rotas.map((o, i) => `<li><button data-a="verRota" data-v="${i}"><b>${Number.isNaN(Date.parse(o.cuando)) ? x.rotaLeido : fCorta(L, C.ahora(new Date(o.cuando)).d) + ', ' + fHora(L, C.ahora(new Date(o.cuando)).h)}</b><span>${x.citas(o.s.cit.filter(c => c.cli).length)}</span>${I.der}</button></li>`).join('')}</ul>` : ''}`, p: h.otra ? `<button class="b" data-a="cancelaCopia">${x.cancelar}</button><button class="b fuerte" data-a="usaCopia">${x.reemplazar}</button>` : `<button class="b ${s.cfg.listo ? '' : 'fuerte'}" data-a="traer">${x.traerCopia}</button>${s.cfg.listo ? `<button class="b fuerte" data-a="mandaCopia">${x.mandarCopia}</button>` : ''}` }),
  pais: () => ({ t: x.pais, atras: 'ajustes', c: `${campo(x.pais, `<select data-m="cfg.pais">${Object.keys(C.PAISES).map(p => `<option value="${p}" ${s.cfg.pais === p ? 'selected' : ''}>${e(new Intl.DisplayNames([L], { type: 'region' }).of(p))} (${C.PAISES[p][0]}, +${C.PAISES[p][1]})</option>`).join('')}</select>`)}` }),
  dejaEj: () => ({ t: x.dejaEj, c: `<p>${x.dejaEjSub}</p>`, p: `<button class="b" data-a="cerrar">${x.cancelar}</button><button class="b fuerte" data-a="mio" data-v="1">${x.elMio}</button>` }),
  pideAvisos: () => ({ t: x.pideAvisos, c: `<p>${x.pideAvisosSub}</p>`, p: `<button class="b" data-a="cerrar">${x.ahoraNo}</button><button class="b fuerte" data-a="permiso">${x.siAvisar}</button>` }),
};

/** Horas a medio cambiar: primero se corrige abrir y luego cerrar, y entre las dos no hay por qué regañar. */
const malas = h => Object.values(h.j || {}).some(q => q[1] <= q[0]);
const todosD = h => h.dia != null && !malas(h) && s.cfg.horas[h.dia] && s.cfg.horas.some(q => q && q.join() !== s.cfg.horas[h.dia].join()) ? `<button class="b" data-a="todosDias">${e(x.todosIgual(`${fHora(L, s.cfg.horas[h.dia][0])} – ${fHora(L, s.cfg.horas[h.dia][1] % 1440)}`))}</button>` : '';
/** Lo que hace una persona, en un renglón. */
const haceTxt = q => { const l = s.srv.filter(v => !v.off), si = l.filter(v => !q.no?.includes(v.id)); return si.length === l.length ? x.haceTodo : si.map(v => v.n).join(', '); };
/** Las fotos llevan la marca de su agenda: una copia de otro teléfono no puede traer las de otra persona. */
const de = i => C.cliente(s, i)?.f || `${marca()}:${i}`; // cada persona tiene su propia marca: dos teléfonos nunca cruzan sus fotos
/** Fotos de una persona en una fila. Si faltan de leer, la fila se llena sola. */
function tira(i, todo) {
  const l = F.vistasDe(de(i)); if (!l) F.de(de(i)).then(() => { const v = $('#fotos'); if (v?.dataset.c === i) v.outerHTML = tira(i, todo); });
  return `<div id="fotos" class="fotos" data-c="${i}">${(l || []).map((f, n) => `<button data-a="foto" data-c="${i}" data-v="${n}" aria-label="${x.fotoDe(fCorta(L, f.d))}"><img src="${f.url}" alt=""></button>`).join('')}<button class="pone" data-a="fotoMas" data-c="${i}" data-v="1" aria-label="${x.tomarFoto}">${I.camara}</button><button class="pone" data-a="fotoMas" data-c="${i}" aria-label="${x.elegirFoto}">${I.imagen}</button>${todo && !l?.length ? `<p class="gris">${A.enTelefono ? x.fotosSub : x.fotosWeb}</p>` : ''}</div>`;
}
function repite(h) {
  const r = h.rep || 0, n = h.veces || 4, l = r && h.c.h != null ? C.serie(s, h.c, r, n) : [];
  return `<h3>${x.repetir}</h3><div class="chips">${chip('rep', 0, !r, x.unaVez)}${[1, 2, 3, 4].map(k => chip('rep', k, r === k, x.cadaSem(k))).join('')}</div>${r ? `<h3>${x.veces}</h3><div class="chips">${[2, 3, 4, 6, 8].map(k => chip('veces', k, n === k, k)).join('')}</div>` : ''}${l.length ? `<ul class="serie">${l.map((q, i) => `<li>${q ? `${fCorta(L, q.d)}, ${fHora(L, q.h)}${q.igual ? '' : ` <em>${x.conCambio}</em>`}` : `${fCorta(L, C.mas(h.c.d, 7 * r * (i + 1)))} <em>${x.sinCupo}</em>`}</li>`).join('')}</ul>` : ''}`;
}
/** El horario de fábrica nadie lo escogió: mientras no se haya visto, se dice cuál es y se cambia desde aquí. */
/** En un día de descanso, un toque para atender ese día de la semana, con el horario de los demás. */
const abreEse = d => { if (guia) return ''; return s.cfg.no?.includes(d) ? `<button class="liga" data-a="noDia" data-v="${d}">${x.reabrir}</button>` : `<button class="liga" data-a="atiende" data-v="${d}">${e(x.atiendeDia(nomSem(L, C.diaSem(d)).toLowerCase()))}</button>`; };
const miHora = () => { const j = s.cfg.horas.find(q => q); return j ? `<button class="liga mihora" data-a="miHorario">${e(x.miHorario(fHora(L, j[0]), fHora(L, j[1] % 1440)))}</button>` : ''; };
/** Con quién choca. Si puede atender cualquiera, solo choca cuando nadie está libre. */
function choques(c) {
  if (c.h == null) return []; c = { ...c, dur: Math.max(5, +c.dur || 60) }; const g = C.equipo(s);
  if (g.length && !c.eq && !c.blk) return C.quienPuede(s, c) ? [] : C.choca(s, { ...c, eq: C.hacen(s, c.srv)[0].id });
  return C.choca(s, c).filter(q => !(c.blk && q.com));
}
/** Al editar una cita sin moverla no hay choque nuevo que avisar. */
const cruza = c => { const v = c.id && s.cit.find(q => q.id === c.id); return v && v.d === c.d && v.h === c.h && +c.dur <= v.dur && (v.eq || '') === (c.eq || '') ? [] : choques(c); };
/** Las horas libres de los próximos días con lugar, para mandarlas. */
function libresDe(dur, n, desde = '', de = {}) { const t = C.ahora(); return C.diasConLugar(s, desde > t.d ? { d: desde, h: -15 } : t, dur, n, de).map(([d]) => [d, C.ratos(s, d, dur, d === t.d ? t.h + 15 : 0, de)]); }
/** El primer nombre, para casillas chicas; con «doña» o «sr.» va entero. */
const pila = n => { const k = TRATO.exec(n); return /^sin nombre$/i.test(n) || Object.values(T).some(z => z.dePaso === n) ? n : k ? k[0] + n.slice(k[0].length).split(' ')[0] : /^\S+ \d{1,3}(?= |$)/.exec(n)?.[0] || n.split(' ')[0]; };
const deUna = h => !h.c.id && h.fijo && h.c.h != null;
const dice = o => o.cli ? quien(o) : o.com ? x.comida : o.txt || x.bloqueo;
const dicho = d => { const t = C.ahora().d, n = C.entre(t, d); if (n > 1 && d.slice(0, 4) !== t.slice(0, 4)) return `${L === 'ko' ? `${d.slice(0, 4)}년 ` : ''}${fCorta0(L, d)}${L === 'ko' ? '' : L === 'en' ? ', ' + d.slice(0, 4) : ' ' + d.slice(0, 4)}`; return n === 0 ? x.hoy : n === 1 ? `${x.manana1}, ${L === 'ko' ? nomSem(L, C.diaSem(d)) : L === 'en' ? fCorta0(L, d).split(',')[0] : fCorta0(L, d).split(' ').slice(0, 2).join(' ')}` : fCorta0(L, d); };
/** Un mensaje pegado tal como llegó: «Hola, soy Wendy Caal, quiero lifting el martes a las 10» es la cita de Wendy Caal. */
function sinSaludo(n) {
  let z = n.replace(/^(\s*(?:hola|holi|buen[oa]s?)(?: (?:d[ií]as?|tardes?|noches?))?)[\s,]+(?:vos|mire|mir[aá]|f[ií]jese|fijate|disculpe|seño|amiga)(?=[\s,])/iu, '$1').replace(/^\s*(?:hola|holi|buen[oa]s?(?: (?:d[ií]as?|tardes?|noches?))?|hi|hello|hey|안녕하세요|안녕)(?!\p{L})[\s,.!¡]*(?:buen[oa]s?(?: (?:d[ií]as?|tardes?|noches?))?[\s,.!]*)?/iu, '').replace(/^(?:(?:yo |vos )?soy(?: (?:la|el))?|le (?:saluda|habla|escribe)|me llamo|mi nombre es|habla|i[’']?m|i am|this is|my name is|저는|저)\s+/iu, '');
  const al = z.replace(/[\s,.]+(?:soy|me llamo|mi nombre es|i[’']?m|this is|my name is)\s+(\p{L}+(?:\s\p{L}+){0,2})[\s.!]*$/iu, (m, a) => { z = a; return ''; }); if (al !== n && z !== n && al.length && !al.includes(z)) z = `${z} ${al.replace(/^\p{L}/u, k => k.toLowerCase())}`;
  if (z !== n) z = z.replace(/\s(?:a|para|y) (?:que me (?:hagan?|pongan?)|hacerme|ponerme|que me haga)(?: (?:las|los|unas|el|la))?(?=\s)/iu, ' ');
  return z === n || !z.trim() ? n : z.replace(/[\s,.]+(?:y )?(?:quiero|quisiera|quer[ií]a|necesito|me gustar[ií]a|deseo|puedo|podr[ií]a|quisiera|i want|i[’']?d like|i need|can i (?:get|have|book))(?: (?:una cita|cita|un espacio|apartar|agendar|hacerme|ponerme|ir|llegar|pasar|an appointment|to book))?(?: (?:para|de|for))?(?=\s)/iu, ' ').replace(/(\p{L})(?:인데요|이에요|예요|입니다)[\s,.]/u, '$1 ').replace(/[\s,]*(?:por favor|porfa|please|gracias|thanks|[¿?])+\s*$/iu, '');
}
/** Lo escrito en una línea, con anticipo, nota y quién atiende. Sin día ni hora («Ana gel») vale lo que ya se escogió en la pantalla. */
/** «Pedro sábado 26 11 corte»: con el número del día dicho, también vale un día de los últimos dos meses. El resumen avisa que ya pasó. */
function yaFue(n, d) {
  const t = C.ahora(), z = C.normal(n); if (/\b(hoy|manana|today|tomorrow)\b|오늘|내일|모레/.test(z)) return null; const [q, ex] = apunte(s, n);
  for (const u of [q, q.replace(/^(.*\p{L}.*\s)(\d{2,6}(?:[.,]\d{3})*(?:[.,]\d{2})?)$/u, '$1Q$2')]) for (const atras of [28, 60]) { const r = lee(s, u, d, { d: C.mas(t.d, -atras), h: 0 }); if (r && !r.duda && r.con && r.d < t.d && new RegExp(`(?<!\\d)0?${+r.d.slice(8)}(?!\\d)`).test(z)) return { ...r, ant: ex.ant, nota: [ex.nota, r.nota].filter(Boolean).join('. ') || undefined, tel: r.tel || ex.tel || '', eq: r.eq || ex.eq || '', q: r.q || ex.q || 0 }; }
  return null;
}
const PARTE = /\s(?:(?:(?:en|por|a|de) la )(?:ma[ñn]ana|tarde|noche)|tarde|tempran[oi]t?o?|(?:in the )?(?:morning|afternoon|evening)|오전에?|오후에?|저녁에?|아침에?)(?=\s|$)/iu;
const MUDA = /^\s*(?:cambi(?:ar|e|o|en)|mov(?:er|erla|erlo)|mueva|muev[eo]|pas(?:ar|e)|corr(?:er|a))(?:le)?(?: la cita)?(?: (?:a|de))? (?=\p{L}.*\s(?:para|al?|el|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|ma[ñn]ana|hoy)\s)/iu, MUDA_EN = /^\s*(?:move|reschedule) (?=\p{L}.*\s(?:to|on)\s)/iu;
const COLA = /\s(?:(?:cada|every) [^\d]*(?:\d{1,2} \p{L}+)?|(?:semanal|quincenal|mensual|weekly|biweekly|monthly)(?:mente)?|\d주(?:마다|에 ?한 ?번)|매주|격주로?|매달|(?:en (?:la )?|de la )?(?:zona|apto\.?|apartamento|lote|apt\.?) ?#?\d{1,3}(?:,? \p{L}+){0,3})$/iu;
function entiende(n, d) {
  // «gel 80 cada 15 días», «gel 80 zona 11»: lo del final se aparta para que el precio siga siendo lo último
  const co = COLA.exec(n.trim()), r0 = co && entiende(n.trim().slice(0, co.index), d), ex0 = r0 && !r0.duda && apunte(s, `Ana${co[0]}`, 1)[1]; if (ex0 && (ex0.rep || ex0.nota)) return { ...r0, rep: ex0.rep || r0.rep, nota: [r0.nota, ex0.nota].filter(Boolean).join('. ') || undefined };

  n = sinSaludo(n).replace(MUDA, '').replace(MUDA_EN, ''); const r = entiende0(n, d); if (!r?.duda) return r;
  // «Marta sábado en la mañana corte»: falta la hora, pero el día sí se dijo
  const z = PARTE.test(n) && entiende0(n.replace(PARTE, ''), d); if (z && !z.duda && z.h == null) return z;
  return yaFue(n, d) || r;
}
function entiende0(n, d) {
  const r = entiende1(n, d); if (r && !r.duda && r.h != null) return r;
  const suelto = n.trim().replace(/^(.*\p{L}.*\s)(\d{2,6}(?:[.,]\d{3})*(?:[.,]\d{2})?)$/u, '$1Q$2'), dijo = w => w && !w.duda && w.h != null && w.d === d && (w.srv.length || w.nota || w.q || w.con === false), hoy1 = /\b(hoy|manana|ayer|today|tomorrow|yesterday)\b|오늘|내일|모레|어제/.test(C.normal(n));
  // Viendo un día que ya pasó, «Marisol 11 corte» es de ese día
  if (/\d/.test(n) && d < C.ahora().d && !hoy1) for (const u of new Set([n, suelto])) for (const v of [u, `${u} ${d}`]) { const w = entiende1(v, d, { d, h: 0 }); if (dijo(w)) return w; }
  // «Mincho 11 corte»: con el día ya escogido en la pantalla y un servicio dicho, el número es la hora
  if (/\d/.test(n) && !r?.duda) { const w = entiende1(`${n} ${d}`, d); if (w && !w.duda && w.h != null && w.d === d && (w.srv.length || w.nota)) { w.puso = !r?.con; return w; } const w1 = suelto !== n.trim() && entiende1(`${suelto} ${d}`, d); if (w1 && !w1.duda && w1.h != null && w1.d === d && (w1.srv.length || w1.nota)) { w1.puso = !r?.con; return w1; } } // «puso»: el día no lo dijo la persona
  if (r && !r.duda && !(r.nota && /\d$/.test(r.n))) return r;
  // «Karla martes 3 gel 125»: con todo lo demás claro, el número del final es el precio
  const deja1 = /^(.*?\p{L}.*?\s)(0|\d{2,6}|\d{1,3}(?:[.,]\d{3})+)([.,]\d{2})?(\s+(?:con\s+|y\s+)?(?:dej[oó]|anticipo|dep[oó]sito|abon[oó]|pag[oó]|deposit|paid|예약금|debe|owes|resta|faltan?).*|\s+(?:con|with)\s+\p{L}.*)$/iu.exec(n.trim()), k = deja1 || /^(.*\p{L}.*\s)(0|\d{2,6}|\d{1,3}(?:[.,]\d{3})+)([.,]\d{2})?$/iu.exec(n.trim()), v = k && C.plata(k[2] + (k[3] || '')), ho = k && v >= 5 && v < 25 && r?.duda && entiende1(k[1].trim(), d), z = k && (v >= 25 || k[2] === '0' || ho && !ho.duda && ho.h != null && ho.srv.length && /\d|\bla una\b/.test(k[1])) && entiende1(`${k[1]}Q${k[2]}${k[3] || ''}${k[4] || ''}`, d); return z && !z.duda && (z.srv.length || z.nota) ? z : r;
}
/** Aunque el día o la hora no se entiendan, los servicios y la nota que sí se leyeron no se pierden. */
function salva(q, ex) { const k = /\p{L}\s+q?(\d{1,6}(?:[.,]\d{3})*(?:[.,]\d{1,2})?)\s*$/iu.exec(q), n = ` ${C.normal(q).replace(/[.,;]/g, ' ')} `; return { srv: s.srv.filter(v => !v.off && n.includes(` ${C.normal(v.n)} `)).map(v => v.id), nota: ex.nota, q: +(k?.[1] && C.plata(k[1]) >= 25 && C.plata(k[1])) || ex.q || 0 }; }
function entiende1(n, d, ref) {
  // «Doña Chayo ayer 10 tinte»: un trabajo que ya se hizo. Solo aquí, donde el día queda a la vista antes de guardar
  let t = ref || C.ahora(); const ay = /(?<!\p{L})(ayer|yesterday|어제)(?!\p{L})/iu; if (ay.test(n)) { d = C.mas(t.d, -1); t = { d, h: 0 }; n = n.replace(ay, ` ${d} `).replace(/\s+/g, ' ').trim(); }
  const [q, ex] = apunte(s, n, 1), apodo = ex.apodo || ''; delete ex.apodo; let r = lee(s, q, d, t); if (r?.duda) return { ...r, ...salva(q, ex), rep: ex.rep, ...(apodo && r.n && { n: r.n + apodo }) };
  if (!r) { const z = /\s/.test(q) && lee(s, `${q} 10:00`, d, { d: d < t.d ? d : t.d, h: 0 }); r = z && !z.duda && (z.srv.length || z.nota || z.q || z.cero || z.tel || z.eq) ? { ...z, d, h: null } : Object.keys(ex).length ? { n: q.trim(), d, h: null, srv: [], tel: '', q: 0, dur: 0, eq: '' } : null; }
  return r && { ...r, n: r.n + apodo, rep: ex.rep, ant: ex.ant, nota: [ex.nota, r.nota].filter(Boolean).join('. ') || undefined, tel: r.tel || ex.tel || '', eq: r.eq || ex.eq || '', q: r.q || ex.q || 0 };
}
const CIERRA = /^\s*(?:no (?:voy a |vamos a )?(?:atiend|atend|trabaj|abr|hay atenci|estoy|estar[eé])|cerrado|vacaciones|descanso|(?:day |days )?off\b|closed|vacation|휴무|휴가|쉬는 ?날)|(?:휴무|휴가|쉽니다|쉬어요|쉴게요|closed|(?<=\d.*) off)\s*$/iu;
/** «No atiendo del 11 al 23 de enero, finca»: qué días y por qué. */
function cierreDicho(n, d) {
  const t = C.ahora().d, y = t.slice(0, 4), me = '(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic|jan|apr|aug|dec)\\p{L}*', M = { ene: 1, jan: 1, feb: 2, mar: 3, abr: 4, apr: 4, may: 5, jun: 6, jul: 7, ago: 8, aug: 8, sep: 9, oct: 10, nov: 11, dic: 12, dec: 12 }, f = (dd, mm) => { const g = v => `${v}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`, k = g(y) < t ? g(+y + 1) : g(y); return +C.mas(k, 0).slice(8) === +dd ? k : null; }, q = C.normal(n);
  const sig = dd => { for (let i = 0; i < 62; i++) if (+C.mas(t, i).slice(8) === +dd) return C.mas(t, i); return null; }; let k, a = null, b = null;
  if ((k = new RegExp(`(\\d{1,2})(?: de ${me})? (?:al?|hasta(?: el)?|-|–) (\\d{1,2}) (?:de )?${me}`, 'u').exec(q))) { b = f(k[3], M[k[4]]); a = f(k[1], M[k[2] || k[4]]); }
  else if ((k = new RegExp(`${me} (\\d{1,2})(?: ?(?:to|-|–|through) ?(?:${me} )?(\\d{1,2}))?`, 'u').exec(q))) { a = f(k[2], M[k[1]]); b = k[4] ? f(k[4], M[k[3] || k[1]]) : null; }
  else if ((k = /(\d{1,2})월 ?(\d{1,2})일?(?:부터)?(?: ?(?:~|-|에서)? ?(?:(\d{1,2})월 ?)?(\d{1,2})일?(?:까지)?)?/u.exec(q))) { a = f(k[2], k[1]); b = k[4] ? f(k[4], k[3] || k[1]) : null; }
  else if ((k = new RegExp(`(?:el |dia )?(\\d{1,2}) de ${me}`, 'u').exec(q))) a = f(k[1], M[k[2]]);
  else if ((k = /(?:del?|el) (\d{1,2})(?: (?:al?|hasta(?: el)?) (\d{1,2}))?/u.exec(q))) { a = sig(k[1]); b = k[2] ? sig(k[2]) : null; }
  else if (/(^| )(manana|tomorrow)( |$)|내일/.test(q)) a = C.mas(t, 1); else if (/(^| )(hoy|today)( |$)|오늘/.test(q)) a = t;
  const mot = k ? n.slice(k.index + k[0].length).replace(/^[\s,.:]*(?:(?:por|porque|en|a|para)(?: (?:la|el|las|los))?\s+)?/iu, '').trim() : ''; return { a: a || d, b: a && b > a ? b : '', mot: /^\p{L}/u.test(mot) && mot.length < 30 ? mot.replace(/^./u, z => z.toUpperCase()) : '' };
}
/** Lee lo escrito en el nombre y lleva el tablero a ese día y esa hora. Si la frase se borra, vuelve a donde estaba. */
function sigueFrase(h) {
  const n = h.n.trim(), c = h.c; if (c.cli || c.id || c.blk) { h.fr = null; return; }
  const b = h.base || { d: c.d, h: c.h }, ape = b.h != null && !/\d/.test(n) && /^\p{Lu}\p{L}+(?: \p{L}+)* Domingo$/u.test(n) && !/ (?:el|este|pr[oó]ximo) Domingo$/iu.test(n), f = h.fr = n && !ape && !CIERRA.test(n) ? entiende(n, b.d) : null; // con la hora ya tocada, «Pedro Domingo» es un apellido
 
  if (f?.rep) { h.rep = f.rep; h.repL = 1; } else if (h.repL) { h.rep = 0; delete h.repL; }
  if (n && (MUDA.test(n) || MUDA_EN.test(n))) h.muda = 1; else if (f || !n) delete h.muda;
  if (f && !f.duda) { h.base = b; c.d = f.d; c.h = f.h ?? (f.d === b.d ? b.h : null); } else if (h.base) { Object.assign(c, h.base); h.base = null; }
}
/** Al tocar algo después de escribir una frase, lo dicho queda puesto, en la casilla queda solo el nombre y manda lo último que se tocó. */
function asienta(h) {
  if (h?.k !== 'nueva') return; const f = h.fr; if (f?.h != null) h.enLin = 1; if (f && !h.c.cli) { const q = comoQueda(h); h.c = q.c; h.n = q.n; h.tel = q.tel; if (f.q || f.cero) h.precio = true; const i = $('#nom'); if (i && i !== document.activeElement) i.value = h.n; }
  h.fr = null; h.base = null; delete h.repL;
}
/** La cita tal como quedaría: lo escogido y, si se escribió una frase, lo que la frase dice. */
function comoQueda(h) {
  const f = h.fr && !h.fr.duda && !h.c.cli ? h.fr : null, c = { ...h.c }; if (!f && h.fr?.duda && !c.cli && !c.blk) { if (!c.srv.length && h.fr.srv?.length) { c.srv = h.fr.srv; c.dur = dur(c.srv); if (!h.precio) cobra(c, c.srv); } if (h.fr.nota && !c.nota) c.nota = h.fr.nota; if (h.fr.q && !h.precio) c.q = h.fr.q; }
  if (!f) return { c, n: h.fr?.duda && !h.c.cli && h.fr.n || (h.n || '').trim(), tel: h.tel || '' };
  const u = f.srv.length || c.srv.length ? null : parecidas(f.n, f.tel)[0], l = f.srv.length ? f.srv : c.srv.length ? c.srv : (u && (C.historial(s, u.id).pop() || u.antes)?.srv || []).filter(i => C.servicio(s, i) && !C.servicio(s, i).off);
  c.srv = l; if (l.length) { c.dur = dur(l); if (!h.precio) cobra(c, l); } if (f.dur) c.dur = f.dur; if (f.q) { c.q = f.q; delete c.cero; } else if (f.cero) { c.q = 0; c.cero = 1; } if (f.eq) c.eq = f.eq; if (f.ant) c.ant = f.ant; if (f.nota && !c.nota) c.nota = f.nota;
  return { c, n: f.n, tel: f.tel || h.tel || '' };
}
/** Lo que esa persona no hace, para avisarlo sin impedirlo. */
const noHace = c => { const q = C.equipo(s).find(z => z.id === (c.eq || (c.h != null && c.srv?.length ? conQuien(c) : ''))), l = q ? c.srv.filter(i => q.no?.includes(i)) : []; return l.length ? x.noHace(q.n, l.map(i => C.servicio(s, i)?.n).join(', ')) : ''; };
/** Termina después de cerrar, aunque empiece a tiempo. */
const tarda1 = c => { const j = C.jornada(s, c.d); return j && c.h >= j[0] && c.h < j[1] && c.h + +c.dur > j[1] ? x.terminaA(fHora(L, (c.h + +c.dur) % 1440)) : ''; };
const afuera = c => { const j = C.jornada(s, c.d); return !j || c.h < j[0] || c.h >= j[1]; };
/** Para distinguir a dos con el mismo nombre: su próxima cita o la última. */
const suVisita = k => { const t = C.ahora(), l = C.historial(s, k.id), p = l.find(q => !C.pasada(q, t)), u = l.at(-1) || k.antes; return p ? x.siguiente(fCorta(L, p.d)) : u ? x.ultima(fCorta(L, u.d)) : ''; };
/** «pestañas» o «uñas» no dicen cuál servicio: se pregunta ahí mismo. Si es algo que no está en la lista, cuánto tarda. */
const GRUPO = /(?<!\p{L})(pesta[ñn]as|u[ñn]as|lashes|nails|속눈썹|네일)(?!\p{L})/iu;
function delGrupo(nota) { const w = GRUPO.exec(nota || ''), o = w && (/^(pes|las|속)/i.test(w[1]) ? 'pestanas' : 'unas'); return [w, o ? s.srv.filter(q => !q.off && q.k !== 'cejas' && C.OFICIOS[o].some(([k]) => k === q.k)) : []]; }
/** Todas las que se dijeron: «uñas y pestañas» son dos preguntas. */
const grupos = nota => (nota || '').match(new RegExp(GRUPO.source, 'giu')) || [], sinGrupo = (nota, w) => (nota || '').replace(new RegExp(`\\s*(?:(?<!\\p{L})(?:y|and) )?${w}\\s*(?:\\.\\s*)?`, 'iu'), ' ').trim().replace(/^(?:y|and) (?=\p{L})/i, '');
function pregunta(h, c) {
  if (guia || c.id || c.blk || (!h.fr || h.fr.duda) && !h.grp || !c.nota) return ''; const [w, l0] = delGrupo(c.nota), l = l0.filter(q => !c.srv.includes(q.id)).slice(0, 5);
  if (l.length) return `<div class="cuales"><p>${e(x.cualDe(w[1].toLowerCase()))} <small class="gris">${x.cualLuego}</small></p><div class="chips">${l.map(q => chip('srvCual', q.id, false, una(q.col) + e(q.n), `data-w="${e(w[1])}"`)).join('')}</div></div>`;
  return c.srv.length || !h.fr || h.fr.dur ? '' : `<div class="cuales"><p>${x.cuantoT}</p><div class="chips">${[30, 60, 90, 120, 180].map(n => chip('tarda', n, +c.dur === n && h.durMano, fDur(L, n))).join('')}</div></div>`;
}
/** Lo de abajo de la hoja: qué se va a guardar, para quién y con quién choca. */
function pieNueva(h) {
  if (!h.c.id && !h.c.blk && !h.c.cli && CIERRA.test(h.n || '')) { const z = cierreDicho(h.n, h.c.d); return `<p class="queda1">${x.esCierre}</p><button class="b fuerte" data-a="deLinea">${x[z.b ? 'cierraVar' : 'cierraEse'](fCorta(L, z.a), z.b && fCorta(L, z.b))}</button>`; }
  const q = comoQueda(h), c = q.c, o = cruza(c), l = c.blk || c.cli || !q.n ? [] : parecidas(q.n, q.tel), va = o.length ? 'encima' : '', k = o.length ? '' : 'fuerte';
  const resumen = (c.h != null || c.srv.length || h.fr && !h.fr.duda && (c.q || q.tel || c.nota)) && !c.blk && (q.n || c.cli) ? `<p class="queda1">${e([(h.fr || c.h == null) && !c.cli && q.n, c.h == null ? h.fr?.con ? dicho(c.d) : '' : `${dicho(c.d)}, ${fHora(L, c.h)}`, nomSrv(s, c) || `${x.sinSrv}, ${fDur(L, c.dur)}`, C.equipo(s).find(z => z.id === (c.eq || (C.equipo(s).length && c.h != null ? conQuien(c) : '')))?.n, precioDe(c) || c.srv.length && x.sinPrecio1.toLowerCase(), c.q > 0 && c.srv.length > 1 && c.q === costo(c.srv) && (z => z.length && x.faltaPrecio(z.map(i => C.servicio(s, i).n).join(', ')))(c.srv.filter(i => C.servicio(s, i) && !costo([i]) && !C.servicio(s, i).cero)), h.fr && q.tel, c.ant && x.yaDejo(mon(c.ant)), h.rep && !c.id && x.citas(h.veces || 4), !c.id && c.nota, c.h != null && !guia && nomSrv(s, c) && fDur(L, c.dur).replace(/ /g, '\u00a0')].filter(Boolean).join(' · ')).replace(new RegExp(` · ${e(x.sinPrecio1.toLowerCase())}(?= · |$)`), m => ` · <button class="liga enl" data-a="verPrecio">${m.slice(3)}</button>`)}${[!c.id && c.h != null && (c.d < C.ahora().d || c.d === C.ahora().d && c.h < C.ahora().h - 5) && x.yaPaso, C.jornada(s, c.d) && c.d >= C.ahora().d && C.fiesta(s, c.d) && x.esFer, c.h == null ? '' : afuera(c) ? C.jornada(s, c.d) ? x.fuera : x.cierraDia : tarda1(c), noHace(c), c.q && c.ant > c.q && x.antMas, c.id && c.e === 'vino' && c.q > 0 && h.ini && JSON.parse(h.ini).srv?.join() !== c.srv.join() && c.q === JSON.parse(h.ini).q && x.cobroSigue(mon(c.q))].filter(Boolean).map(z => `<small class="ojo">${e(z)}</small>`).join('')}</p>` : '';
  let linea = h.err ? `<p class="ojo" role="alert">${e(h.err)}</p>` : o.length ? `<p class="ojo" role="alert">${e(x.choca(dice(o[0]), fHora(L, o[0].h)))}</p>${resumen}` : h.fr?.duda && !h.fijo ? `<p class="ojo">${e(h.fr.sobra ? x.pegaSobra(h.fr.sobra) : x.noEntendi)}</p>` : resumen;
  linea += pregunta(h, c);
  const cif = C.rara(s, q.tel); if (cif && !c.blk) linea += `<p class="gris yat">${x.telRaro(cif)}</p>`;
  if (c.h == null && !h.err) return `${linea}<button class="queda1 falta" data-a="aHora">${x.tocaHora}</button>`;
  if (c.h != null && afuera(c) && !c.blk && !h.err && !o.length) linea += C.jornada(s, c.d) ? `<button class="liga" data-a="miHorario">${x.cambiaHorario}</button>` : c.d < C.ahora().d ? '' : abreEse(c.d);
  if (o.length && !guia && !c.blk) { const z = C.tabla(s, c, C.ahora()).filter(k => k.min >= c.dur && Math.abs(k.h - c.h) <= 240).sort((a, b) => Math.abs(a.h - c.h) - Math.abs(b.h - c.h))[0]; if (z) linea += `<button class="b" data-a="cHora" data-v="${z.h}">${e(x.hayA(fHora(L, z.h)))}</button>`; linea += `<button class="liga" data-a="otrasHoras">${x.otrasHoras}</button>`; }
  if (o.length && h.fijo && !c.id) linea += `<button class="liga" data-a="suelta">${x.otraHora}</button>`;
  if (o.length && !c.id && !guia && o[0].cli && !C.equipo(s).length) linea += `<button class="liga" data-a="masGente">${x.atiendenDos}</button>`;
  const suya = !c.id && !c.blk && !guia && c.h != null && !o.length && (c.cli || l.length === 1 && l[0].id), t0 = C.ahora(), pr = suya ? C.historial(s, suya).filter(z => !C.pasada(z, t0) && !/vino|falto/.test(z.e || '')) : [];
  if (pr.length === 1 && C.entre(t0.d, pr[0].d) < 15 && (pr[0].d !== c.d || pr[0].h !== c.h) && C.entre(pr[0].d, c.d) < 10 && c.d >= t0.d) { if (h.muda) return `${linea}<p class="gris yat">${e(x.yaTiene(`${dicho(pr[0].d)}, ${fHora(L, pr[0].h)}`))}</p><button class="b fuerte" data-a="mueveEsa" data-v="${pr[0].id}">${x.mueveEsa}</button><button class="liga" data-a="guardar" data-v="">${x.otraMas}</button>`; linea += `<p class="gris yat">${e(x.yaTiene(`${dicho(pr[0].d)}, ${fHora(L, pr[0].h)}`))} <button class="liga" data-a="mueveEsa" data-v="${pr[0].id}">${x.mueveEsa}</button></p>`; }
  if (l.length > 2 && !c.id) return `${linea}<p class="gris">${x.cual}</p><button class="liga" data-a="guardar" data-v="${va}" data-n="1">${e(x.esOtra(q.n))}</button>`;
  if (guia && !c.cli && !h.n.trim()) return linea;
  if (!c.blk && !c.cli && !c.id && !h.n.trim()) return `${linea}<button class="b" data-a="sinNombre" data-v="${va}">${x.sinNombre}</button>`;
  if (!l.length || c.id) return `${linea}<button class="b ${k}" data-a="guardar" data-v="${va}">${o.length ? x.encima : c.blk ? x.guardarBloqueo : c.id ? x.guardarCambio : h.salto === c.d && !C.jornada(s, C.ahora().d) ? e(x.guardaEl(dicho(c.d).replace(/^./, k => k.toLowerCase()))) : x.guardar}</button>`;
  return `${linea}<button class="liga" data-a="guardar" data-v="${va}" data-n="1">${e(x.esOtra(q.n))}</button>${l.map((z, i) => `<button class="b ${i ? '' : k}" data-a="guardar" data-v="${va}" data-c="${z.id}">${e(o.length ? x.encimaDe(z.n) : x.apuntarA(z.n))}${l.length > 1 || s.cli.some(y => y !== z && C.normal(y.n) === C.normal(z.n)) ? `<small>${e(z.tel || [x.sinTel, suVisita(z)].filter(Boolean).join(' · '))}</small>` : ''}</button>`).join('')}`;
}
function sugeridos(h) {
  const n = h.n.trim(), t = C.ahora(), c = h.c; if (c.cli) return '';
  const fr = h.fr, q = fr?.n || n, varias = parecidas(q, h.tel).length > 2;
  const va = new Set(C.delDia(s, c.d).map(k => k.cli)), l = q ? C.buscar(s, q).slice(0, 6) : [...new Set([...C.candidatos(s, t, c.d).map(k => k.c), ...C.buscar(s, '')])].filter(k => !va.has(k.id)).slice(0, 6), igual = s.cli.some(k => C.normal(k.n) === C.normal(q));
  const sv = k => { const u = C.historial(s, k.id).pop() || k.antes; return e([s.cli.some(y => y !== k && C.normal(y.n) === C.normal(k.n)) && (k.tel || x.sinTel), u && nomSrv(s, u)].filter(Boolean).join(' · ')); };
  return `${deUna(h) && l.length && !n ? `<p class="gris uno">${x.unToque}</p>` : ''}${l.length && (fr?.h == null || varias) ? `<div class="personas">${l.map(k => `<button data-a="elige" data-c="${k.id}">${cara(k)}<span><b>${e(k.n)}</b><small>${sv(k)}</small></span></button>`).join('')}</div>` : ''}
  ${N.hayContactos && !n ? `<button class="liga" data-a="contacto">${x.deContactos}</button>` : ''}${n && (fr?.h == null || q && !l.length && !fr.tel && !fr.duda) ? `${l.length ? '' : `<p class="gris">${e(x.nuevoCli(q))}</p>`}${campo(igual ? x.otraPersona : x.tel, entra('tel', h.tel || '', x.telPh, 'type="tel" inputmode="tel" autocomplete="off"'))}` : ''}`;
}
const pestanas = v => `<div class="tres pest">${[['pegar', x.citasT], ['pasar', x.clientela]].map(([k, n]) => `${chip('pesta', k, k === v, n)}`).join('')}</div>`;
/** Lo pegado, ya entendido y por día, para revisarlo antes de guardar. */
function revisa(h) {
  const l = leeVarias(s, h.txt, dia < C.ahora().d ? C.ahora().d : dia, C.ahora()); const bien = l.filter(c => !c.falta).sort((a, b) => (a.d + C.hhmm(a.h)).localeCompare(b.d + C.hhmm(b.h)));
  const g = C.equipo(s); bien.forEach((c, i) => {
    if (c.paso) c.n = x.dePaso;
    const si = h.es?.[C.normal(c.n)], k = si ? C.cliente(s, si) : c.paso ? null : parecidas(c.n, c.tel).find(q => C.normal(q.n) === C.normal(c.n)), sig = bien[i + 1]; if (si) { c.cli = si; c.n = k.n; } if (h.cual && !c.srv.length) for (const w of grupos(c.nota)) { const cs = h.cual[C.normal(w)]; if (cs) { c.grp = 1; c.srv = [...c.srv, cs]; c.nota = sinGrupo(c.nota, w); } } c.dur ||= dur(c.srv) || (sig?.d === c.d && sig.h - c.h >= 15 ? Math.min(60, sig.h - c.h) : 60); if (!c.cero) { c.q ||= costo(c.srv); if (!c.q && c.srv.length && c.srv.every(q => C.servicio(s, q)?.cero)) c.cero = 1; }
    // Si no dice quién atiende, va con la primera persona; si ella ya está ocupada y otra no, con esa, y se avisa
    if (g.length && !c.eq) { const libre = q => !C.choca(s, { ...c, id: '', eq: q.id }).length && !bien.slice(0, i).some(z => z.eq === q.id && z.d === c.d && z.h < c.h + c.dur && c.h < z.h + z.dur), u = k && C.historial(s, k.id).filter(q => q.eq).pop()?.eq, g1 = C.hacen(s, c.srv), p = g1.find(q => q.id === u) || g1[0], o = libre(p) ? p : g1.find(libre) || p; c.eq = o.id; c.supone = o !== p && o.n; }
    c.ya = s.cit.some(q => k && q.cli === k.id && q.d === c.d && q.h === c.h) || !c.paso && bien.slice(0, i).some(q => q.d === c.d && q.h === c.h && C.normal(q.n) === C.normal(c.n)); c.con = c.ya ? null : [...C.delDia(s, c.d), ...bien.slice(0, i).filter(q => q.d === c.d && !q.ya)].find(q => q.h < c.h + c.dur && q.h + q.dur > c.h && (!g.length || !q.eq || q.eq === c.eq));
  });
  const k0 = n => s.cli.some(q => C.normal(q.n) === C.normal(n)); // «Yesenia Paty» puede ser clienta, o Paty con Yesenia
  const t = C.ahora(); for (const c of bien) { const j = C.jornada(s, c.d); c.ojo = c.ya ? x.pegaYa : [homonimas(c.n, c.tel) && x.pegaDos, c.d < t.d && x.pegaPaso, !j ? x.cierraDia : c.h < j[0] || c.h >= j[1] ? x.fuera : tarda1(c), j && s.cfg.comida && c.h < s.cfg.comida[1] && c.h + c.dur > s.cfg.comida[0] && x.pegaCon(x.comida), noHace(c), !k0(c.n) && g.filter(q => C.normal(c.n).startsWith(C.normal(q.n) + ' ')).map(q => x.pegaCual(q.n, c.n.slice(q.n.length + 1)))[0], c.supone && x.pegaQuien(c.supone), c.con && x.pegaCon(c.con.n || quien(c.con) || x.bloqueo)].filter(Boolean).join('. '); }
  return h.l = { bien, mal: l.filter(c => c.falta && c.falta !== 'tacha'), tacha: l.filter(c => c.falta === 'tacha' && !c.com), com: s.cfg.comida ? [] : l.filter((c, i) => c.com && !s.cit.some(q => q.blk && q.d === c.d && q.h === c.h) && l.findIndex(q => q.com && q.d === c.d && q.h === c.h) === i), mas: s.srv.length ? [...new Set(bien.map(c => / con (\p{Lu}\p{L}{2,})\s*$/u.exec(c.txt)?.[1]).filter(n => n && !s.eq.some(q => !q.off && C.normal(q.n) === C.normal(n)) && !s.srv.some(v => C.normal(v.n).includes(C.normal(n)))))] : [], van: bien.filter(c => !c.ya) };
}
function pegadas(h) {
  const { bien, mal, tacha, com, mas } = revisa(h), g = C.equipo(s); let d = ''; const mas1 = c => [nomSrv(s, c) || x.sinSrv, g.find(q => q.id === c.eq)?.n, precioDe(c), c.ant && x.yaDejo(mon(c.ant)), c.tel, c.nota].filter(Boolean).join(' · ');
  return `${mal.length ? `<ul class="nose">${mal.map(c => `<li data-a="pegaVa" data-v="${e(c.txt)}"><b>${e(c.txt)}</b><span>${{ hora: x.pegaHora, nombre: x.pegaNombre, dia: x.pegaDia }[c.falta] || (c.sobra ? e(x.pegaSobra(c.sobra)) : x.pegaNada)}</span></li>`).join('')}</ul>` : ''}${mas.map(n => `<button class="b chico" data-a="pegaEq" data-v="${e(n)}">${e(x.pegaEq(n))}</button>`).join('')}${[...new Set(bien.filter(c => !c.ya && (!c.srv.length || c.grp)).flatMap(c => grupos(c.nota).map(C.normal)))].map(w => [w, delGrupo(w)[1], [...new Set(bien.filter(c => !c.ya && (!c.srv.length || c.grp) && grupos(c.nota).some(z => C.normal(z) === w)).map(c => pila(c.n)))]]).filter(([, l]) => l.length).map(([w, l, de]) => `<div class="cuales"><p>${e(x.cualDe(w === 'pestanas' ? 'pestañas' : w === 'unas' ? 'uñas' : w))} <small class="gris">${e(de.slice(0, 3).join(', '))}${de.length > 3 ? '…' : ''}</small></p><div class="chips">${l.map(q => chip('pegaCual', q.id, false, una(q.col) + e(q.n), `data-w="${e(w)}"`)).join('')}</div></div>`).join('')}${[...new Set(bien.filter(c => !c.ya && !c.cli).map(c => c.n))].map(n => [n, parecidas(n)]).filter(([n, l]) => l.length === 1 && C.normal(l[0].n) !== C.normal(n)).map(([n, [k]]) => `<button class="b chico" data-a="pegaEs" data-v="${e(C.normal(n))}" data-c="${k.id}"><b>${e(n)}</b>: ${e(x.esEsta(k.n))}</button>`).join('')}${bien.map(c => `${c.d !== d ? `<h3>${e(conAno(fLarga(L, d = c.d), c.d))}</h3>` : ''}<button class="renglon ${c.ya ? 'ya' : ''}" data-a="pegaVa" data-v="${e(c.txt)}"><time>${fHora(L, c.h)}</time>${una(C.servicio(s, c.srv[0])?.col)}<b>${e(c.n)}</b><span>${e(mas1(c))}</span>${c.ojo ? `<small>${e(c.ojo)}</small>` : ''}</button>`).join('')}${com.length ? `<p class="gris">${com.map(c => e(x.pegaComida(fCorta(L, c.d), fHora(L, c.h)))).join('<br>')}</p>` : ''}${tacha.length ? `<p class="gris tacha">${x.pegaTacha}: ${tacha.map(c => `<s>${e(c.txt.replace(/[~❌✗✘✖]/gu, '').trim())}</s>`).join(', ')}</p>` : ''}`;
}
const piePegar = h => h.l?.van.length ? `<button class="b fuerte" data-a="pegaOk">${x.pegaOk(h.l.van.length)}${h.l.van.some(c => c.con) ? `<small>${x.pegaCruces(h.l.van.filter(c => c.con).length)}</small>` : ''}</button>` : `<p class="gris van">${x.pegaPie}</p>`;
/** Quién de la clientela puede ser: con ese nombre, o cuyo nombre empieza así. Con otro teléfono, es otra persona. */
function parecidas(n, tel) {
  const m = C.normal(n), m1 = sinTrato(n), l = m ? C.buscar(s, m1).filter(k => ((C.normal(k.n) + ' ').startsWith(m + ' ') || (sinTrato(k.n) + ' ').startsWith(m1 + ' ')) && !(tel && k.tel && C.telWa(s, k.tel) !== C.telWa(s, tel))) : [], ig = l.filter(k => C.normal(k.n) === m); return ig.length ? ig : l;
}
const homonimas = (n, tel) => parecidas(n, tel).filter(k => C.normal(k.n) === C.normal(n)).length > 1;
/** Un nombre escrito, convertido en persona: la misma si no hay duda, o una nueva. */
function persona(n, tel, nueva) { const l = nueva ? [] : parecidas(n, tel).filter(k => C.normal(k.n) === C.normal(n)), k = l[0] || C.ponCliente(s, n, tel); if (tel && !k.tel) k.tel = tel.replace(/\D/g, ''); return k; }
function cuandoHTML(h) {
  return `<div id="cuando">${cuando1(h)}</div>`;
}
function ponCuando(h) { $('#cuando').innerHTML = cuando1(h); $('#cuando .dias .si')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }
function cuando1(h) {
  const c = h.c, t = C.ahora();
  if (h.fijo && c.h != null) return `<button class="fijo" data-a="suelta">${I.reloj}<b>${dicho(c.d)}, ${fHora(L, c.h)}</b><span>${x.cambiar}</span></button>`;
  const desde = c.d < t.d ? C.lunes(c.d) : t.d, van = Math.min(90, Math.max(28, C.entre(desde, c.d) + 8)), du = +comoQueda(h).c.dur || 60, cas = C.tabla(s, { ...c, dur: du }, t, c.d >= t.d), hay = cas.some(q => q.min);
  return `<div class="dias">${Array.from({ length: van }, (_, i) => { const d = C.mas(desde, i), n = C.lleno(s, d); return `<button data-a="cDia" data-v="${d}" class="${d === c.d ? 'si' : ''} ${d === t.d ? 'es-hoy' : ''} ${n === null ? 'cerrado' : ''}" aria-label="${e(fLarga(L, d))}" aria-pressed="${d === c.d}"><small>${inicial(L, C.diaSem(d))}</small><b>${+d.slice(8)}</b>${mapa(d)}</button>`; }).join('')}</div>
  <div class="preg2"><h3 class="dcual">${c.d === t.d ? x.hoy + ', ' : c.d === C.mas(t.d, 1) ? x.manana1 + ', ' : ''}${e(fLarga(L, c.d))}</h3><label class="otro">${x.masDias}<input type="date" data-m="c.d" value="${c.d}"></label></div>${h.salto === c.d ? C.jornada(s, t.d) ? `<p class="gris">${e(x.saltoHoy)}</p>` : `<p class="salto">${e(x.hoyCerrado)}<button class="liga" data-a="hoyMismo">${x.mejorHoy}</button></p>` : ''}${C.jornada(s, c.d) || !cas.length || h.salto === c.d ? '' : `<p class="gris">${x.cierraDia}</p>`}${cas.length ? `<div class="tabla">${cas.map(q => { const si = q.h === c.h ? 'si' : '', k = si && c.id ? null : q.con, nom = k && (k.cli ? quien(k) : k.com ? x.comida : k.txt || x.bloqueo), m = q.min && q.min < du; return `<button class="hr ${si} ${k ? 'oc' : m ? 'poco' : ''}" data-a="cHora" data-v="${q.h}" aria-pressed="${!!si}" aria-label="${fHora(L, q.h)}${k ? ', ' + e(nom) : ''}"${k ? ` style="--s:${k.cli ? TINTES[color(k, 1)] : '#ECEAEB'}"` : ''}><b>${k && q.fin ? corta(k.h) + '–' + corta(q.fin) : corta(q.h)}</b>${k ? `<small>${e(k.cli ? pila(nom) : nom)}</small>` : m ? `<small>${fDur(L, q.min)}</small>` : ''}${si && c.id && c.cli ? `<small>${e(pila(quien(c)))}</small>` : ''}</button>`; }).join('')}</div>` : ''}
  ${hay ? '' : `<p class="gris">${C.jornada(s, c.d) ? x.sinLugar : x.cierraDia}</p>`}<div class="fin">${C.jornada(s, c.d) || c.d < t.d ? '' : abreEse(c.d)}${!hay && !c.id && !c.blk ? `${C.jornada(s, c.d) ? `<button class="liga" data-a="aEspera" data-v="${c.d}">${x.ponEspera}</button>` : ''}` : ''}<label class="liga otro">${c.h != null && !cas.some(q => q.h === c.h) ? `<b>${fHora(L, c.h)}</b>&nbsp;` : ''}${x.otraHora}<input type="time" data-m="hora" value="${c.h == null ? '' : C.hhmm(c.h)}" step="300"></label></div>`;
}

/** Mientras se escribe, la casilla del nombre queda siempre a la vista, arriba de los botones y del teclado. */
function alaVista() { const i = $('#nom'), c = $('#hoja .cuerpo'); if (!i || !c || document.activeElement !== i) return; const a = i.getBoundingClientRect(), z = c.getBoundingClientRect(); if (a.bottom > z.bottom - 56 || a.top < z.top) c.scrollTop += a.top - z.top - 44; }
document.addEventListener('focusin', ev => { const nu = ev.target; if (nu.type === 'number' || 'plata' in (nu.dataset || {})) setTimeout(() => { if (document.activeElement === nu && nu.value) try { nu.select(); } catch { /* algunos teclados */ } }, 30); if (ev.target.id === 'nom') for (const q of [80, 400]) setTimeout(alaVista, q); }); addEventListener('resize', () => alaVista()); ANCHA.addEventListener('change', () => { if (vista === 'semana') pinta(); });
let antesFoco = null;
function abre(k, d = {}) { if (aviso) olvidaAviso(); if (!hoja) antesFoco = document.activeElement; hoja = { k, ...d }; if (hoja.c?.id && !hoja.ini) hoja.ini = JSON.stringify(hoja.c); pintaHoja(true); }
let cerro = -1e4;
/** Lo que se está escribiendo se guarda al salir de la casilla; al cerrar o irse de la app no hay salida, así que se fuerza. */
function suelta1() { const a = document.activeElement; if (hoja && /^(p|cfg)\./.test(a?.dataset?.m || '')) a.blur(); }
function cierra() { if (!hoja) return; suelta1(); hoja = null; const v = $('#hoja .papel'); if (v) { v.parentElement.classList.add('baja'); v.style.transform = ''; setTimeout(() => { if (!hoja) { $('#hoja').innerHTML = ''; $('#hoja').className = ''; } }, 230); } document.body.classList.remove('con-hoja'); $('#app').inert = false; if (aviso) acomodaAviso(); (antesFoco?.isConnected ? antesFoco : llave(antesFoco) && document.querySelector('#app ' + llave(antesFoco)))?.focus?.({ preventScroll: true }); if (guia) pinta(); }
const guardaTel = h => { const c = h.tel?.trim() && C.cliente(s, h.cli); if (c && !c.tel) { c.tel = h.tel.replace(/\D/g, ''); guarda(); } };
// Cerrar a medias una cita nueva no bota lo escrito: se puede seguir
function sana(h) { if (h?.k === 'horario' && malas(h)) { for (const [n, q] of Object.entries(h.j)) if (q[1] <= q[0]) { if (n === 'c') s.cfg.comida = h.h0.comida; else s.cfg.horas[n] = h.h0.horas[n]; } h.j = {}; guarda(); pinta(); avisa(x.horaMal); } }
function deja() { const h = hoja; sana(h); if (h?.k === 'msj' && h.des && borrados.includes(h.des)) { guardaTel(h); cierra(); return ofrecePila(h.des); } if (['horario', 'srvEd', 'msj', 'numeros', 'equipo', 'foto'].includes(h?.k) && h.vuelve) { if (h.k === 'msj') guardaTel(h); sueltaAviso(); hoja = h.vuelve; if (hoja.c && hoja.c.h != null) hoja.err = ''; return pintaHoja(true); } if (h?.k === 'pegar' && (s.cfg.pega || '') !== h.txt) { s.cfg.pega = h.txt; guarda(); } if (h?.k === 'msj') guardaTel(h); cierra(); if (h?.k === 'pegar' && h.txt.trim()) avisa(x.pegaDeja, [x.seguir, () => Q.pegar()], 9000); if (h?.k === 'nueva' ? h.c.id ? JSON.stringify(h.c) !== h.ini : h.n || h.c.cli || h.toc : h?.toc && ['srvEd', 'equipo', 'pasar'].includes(h.k)) avisa(h.k !== 'nueva' || h.c.id || h.c.blk ? x.sinCambio : x.sinGuardar, [x.seguir, () => { antesFoco = document.activeElement; hoja = h; pintaHoja(true); }], 8000); }
/** Al volver a pintar, el botón que tenía el foco lo conserva: con teclado no se empieza de nuevo. */
const llave = a => a?.dataset?.a ? `[data-a="${a.dataset.a}"]` + ['v', 'c', 'd'].map(k => a.dataset[k] == null ? '' : `[data-${k}="${CSS.escape(a.dataset[k])}"]`).join('') : '';
function conFoco(caja, f) { const a = document.activeElement, k = a !== document.body && $(caja).contains(a) && a.tagName === 'BUTTON' ? llave(a) : ''; f(); if (k && !$(caja).contains(document.activeElement)) (document.querySelector(`${caja} ${k}`) || (caja === '#hoja' && $('#ht')))?.focus?.({ preventScroll: true }); }
/** Escape o el botón de atrás del teléfono: a la hoja anterior, o cerrar; con algo escrito, siempre cerrar avisando. */
function regresa() { const a = H[hoja.k](hoja).atras; a && (!hoja.toc || hoja.k === 'horario' && !malas(hoja)) && !(hoja.k === 'pegar' && hoja.txt.trim()) ? Q.hoja({ v: a }) : deja(); }
function pintaHoja(nueva) { nueva ? pintaHoja1(true) : conFoco('#hoja', () => pintaHoja1()); }
function pintaHoja1(nueva) {
  if (!hoja) return; const r = H[hoja.k](hoja), v = $('#hoja .cuerpo'), y = v?.scrollTop || 0, alto = !nueva && ['numeros', 'mes', 'cierre'].includes(hoja.k) && $('#hoja .papel')?.offsetHeight, dx = $('#hoja .dias')?.scrollLeft;
  $('#hoja').className = ''; $('#hoja').innerHTML = `<div class="velo ${nueva ? 'sube' : ''}" data-a="${r.sinX ? '' : 'cerrar'}"></div><div class="papel ${nueva ? 'sube' : ''} h-${hoja.k}" role="dialog" aria-modal="true" aria-labelledby="ht">
    <div class="cabeza">${r.atras ? `<button class="ico" data-a="hoja" data-v="${r.atras}" aria-label="${x.volver}">${I.izq}</button>` : hoja.vuelve ? `<button class="ico" data-a="cerrar" aria-label="${x.volver}">${I.izq}</button>` : ''}${r.cara ? cara(r.cara, 'grande', r.col) : ''}<div><h2 id="ht" tabindex="-1">${e(r.t)}</h2>${r.sub ? `<p>${r.sub}</p>` : ''}</div>${r.nav ? `<button class="ico" data-a="${r.nav}" data-v="-1" aria-label="${x.atras}">${I.izq}</button><button class="ico" data-a="${r.nav}" data-v="1" aria-label="${x.sigue}">${I.der}</button>` : ''}${r.sinX ? '' : `<button class="ico" data-a="cerrar" ${/^(numeros|msj)$/.test(hoja.k) && hoja.vuelve && hoja.vuelve.k !== 'nueva' ? 'data-v="todo"' : ''} aria-label="${x.cerrar}">${I.x}</button>`}</div>
    ${guia ? guiaHTML() : ''}<div class="cuerpo">${r.c}${r.f ? `<div class="fin">${r.f}</div>` : ''}</div>${r.p ? `<div class="accion">${r.p}</div>` : ''}</div>`;
  if (alto) $('#hoja .papel').style.minHeight = alto + 'px'; // las flechas no se mueven debajo del dedo
  document.body.classList.add('con-hoja'); $('#app').inert = true;
  if (nueva) $('#ht').focus({ preventScroll: true }); else { $('#hoja .cuerpo').scrollTop = y; const l = $('#hoja .dias'); if (dx && l) l.scrollLeft = dx; }
  const si = $('#hoja .dias .si'); if (si && (!dx || si.offsetLeft < dx || si.offsetLeft + si.offsetWidth > dx + si.parentElement.clientWidth)) si.parentElement.scrollLeft = Math.max(0, si.offsetLeft - 100); senala(nueva); if (aviso) acomodaAviso(); const f1 = $('#hoja .fila1'), s1 = f1?.querySelector('.si'); if (s1) f1.scrollLeft = hoja.x1 ?? Math.max(0, s1.offsetLeft - f1.offsetLeft - 16);
}
/** Aviso con uno o dos botones: [texto, acción]. Al abrir otra hoja se quita. */
/** Un «Deshacer» de otra agenda no debe tocar esta. */
let ido = [-1e4, 0]; // dónde y cuándo se quitó el aviso solo: un toque que llega tarde no abre lo de abajo
function seVa() { const r = $('#aviso div')?.getBoundingClientRect(); olvidaAviso(); if (r) ido = [performance.now(), r.top, r.bottom]; }
function olvidaAviso() { aviso = null; clearTimeout(relojAviso); $('#aviso').className = ''; acomodaAviso(); }
/** Al cambiar de pantalla el aviso se va, menos si todavía sirve para deshacer. */
const sueltaAviso = () => { if (!aviso) return; if (!aviso.b.some(esDes) || aviso.breve) return olvidaAviso(); clearTimeout(relojAviso); relojAviso = setTimeout(olvidaAviso, 1500); };
/** El aviso nunca tapa un botón: se pone encima de la barra de abajo y lo demás se corre hacia arriba. */
function acomodaAviso() {
  const a = $('#aviso'), si = a.className === 'si', ac = $('#hoja .accion'), base = ANCHA.matches ? hoja ? Math.max(0, innerHeight - (ac || $('#hoja .papel')).getBoundingClientRect()[ac ? 'top' : 'bottom']) : 0 : (hoja ? ac : $('.nav'))?.offsetHeight || 0; // con el menú a la izquierda, abajo no hay barra
 
  const pie = $('.pie'), flota = si && !hoja && ANCHA.matches && innerWidth >= 1200 && pie; a.classList.toggle('flota', !!flota); if (flota) { a.style.bottom = (pie.offsetHeight - a.offsetHeight) / 2 + 'px'; return document.body.style.setProperty('--av', '0px'); } // ahí cabe en la barra de abajo, entre el total y el botón
  const papel = !ANCHA.matches && si && hoja && $('#hoja .papel'); a.style.top = a.style.bottom = ''; if (papel && innerHeight - papel.offsetHeight > a.offsetHeight + 12) { a.style.top = 'env(safe-area-inset-top)'; a.style.bottom = 'auto'; return document.body.style.setProperty('--av', '0px'); }
  if (!ANCHA.matches && (!hoja || si && aviso && !aviso.b.length)) { a.style.bottom = base + (hoja ? 0 : $('.pie')?.offsetHeight || 0) + 'px'; return document.body.style.setProperty('--av', '0px'); }
  a.style.bottom = base + 'px'; document.body.style.setProperty('--av', si ? a.offsetHeight + 'px' : '0px');
}
function avisa(t, bot, dura = 6000) {
  const b = !bot ? [] : typeof bot[0] === 'string' ? [bot] : bot.filter(Boolean); const antes = !b.length && (aviso?.b.some(esDes) ? aviso : aviso?.antes); aviso = { t, b, antes, en: Date.now() }; clearTimeout(relojAviso); // un recado sin botones no se lleva el «Deshacer» que estaba a la vista
  if (ANCHA.matches && b.some(esDes)) dura *= 2; // con ratón hay más que mirar
  $('#aviso').innerHTML = `<div class="${b.length > 1 || b.length && t.length + b[0][0].length > (L === 'ko' ? 30 : 52) ? 'dos' : ''}"><span>${e(t)}</span>${b.length ? `<p>${b.map(([n], i) => `<button data-a="aviso" data-v="${i}">${e(n)}</button>`).join('')}</p><button class="cierraA" data-a="avisoX" aria-label="${x.cerrar}">${I.x}</button>` : ''}</div>`; $('#aviso').className = 'si'; relojAviso = setTimeout(antes ? () => avisa(antes.t, antes.b, 8000) : seVa, antes ? Math.min(dura, 3500) : dura); acomodaAviso();
  if (recien && !hoja) document.querySelector(`[data-c="${recien}"]`)?.scrollIntoView({ block: 'nearest' });
}
/** Dos borrados seguidos se deshacen los dos: al regresar uno, se ofrece el anterior. */
let borrados = [];
function avisaPila(t, f, otro, ver) { const q = { t, f, otro, ver, en: Date.now() }; borrados = [...borrados.filter(z => q.en - z.en < 18e4), q]; ofrecePila(q); }
function ofrecePila(q) { avisa(q.t, [[x.deshacer, () => regresaUno(q)], q.otro], 12000); aviso.breve = !!q.ver?.t; }
/** Dice qué se deshizo; lo de antes se ofrece con otro nombre, para no tocarlo creyendo que es lo mismo. */
function regresaUno(q) { borrados = borrados.filter(z => z !== q); q.f(); if (hoja?.seguro) { hoja.seguro = ''; pintaHoja(); } borrados = borrados.filter(k => !(k.ver?.id && /vino|falto/.test(s.cit.find(c => c.id === k.ver.id)?.e || ''))); const p = borrados.at(-1), z = typeof q.ver === 'string' && s.cit.find(c => c.id === q.ver), v = z ? `${z.cli ? quien(z).length > 26 ? quien(z).split(' ').slice(0, 3).join(' ') + '…' : quien(z) : z.txt || x.bloqueo}, ${fCorta(L, z.d)}, ${fHora(L, z.h)}, ${fDur(L, z.dur)}${z.cli && precioDe(z) ? `, ${precioDe(z)}` : ''}` : typeof q.ver === 'function' ? q.ver() : ''; avisa(q.ver?.t || (v ? x.comoAntes(v) : x.deshecho(q.t)), p && Date.now() - p.en < 9e4 && deQuien(p, q) ? [deQuien(p, q), Object.assign(() => regresaUno(p), { des: 1 })] : null, p ? 9000 : 4000); }
const esDes = ([n, f]) => n === x.deshacer || f?.des;
/** Lo anterior de otra persona solo se ofrece si es del mismo tipo: tras regresar una cita cancelada, un cambio viejo de otra confunde. */
const suyo = q => { const c = s.cit.find(c => c.id === (q.ver?.id || q.ver)); return c?.cli ? c.cli : ''; }, deQuien = (p, q) => { const c = suyo(p); return !c || c === suyo(q) ? x.anterior : !p.quita === !q.quita || q.en - p.en < 25e3 ? x.antesDe(pila(C.cliente(s, c).n)) : ''; };
const pinta = () => conFoco('#app', pinta1), pinta1 = () => { if (vista === 'portada') return pintaPortada(); if (vista === 'rescate') return pintaRescate(); const y = $('#rueda')?.scrollTop, f0 = $('#frase1'), v0 = f0?.value, en = f0 && f0 === document.activeElement; vista === 'dia' ? pintaDia() : vista === 'semana' ? pintaSemana() : pintaGente(); if (y != null && $('#rueda')) $('#rueda').scrollTop = y; const f1 = v0 && $('#frase1'); if (f1 && f1 !== f0) { f1.value = v0; if (en) f1.focus({ preventScroll: true }); } if (!hoja) senala(); if (aviso) acomodaAviso(); };
function ve(d) { if (vista === 'rescate') return; dia = d; vista = 'dia'; pintaDia(); alAhora(); senala(true); if (aviso) acomodaAviso(); }

/* ---------- Acciones ---------- */
/** Un servicio sin precio en la lista propone lo que más se ha cobrado por él; si empata, lo último. Corregir la cita corrige la propuesta. */
function suele(i) { if (C.servicio(s, i)?.cero) return 0; const n = new Map(); s.cit.forEach((c, k) => { if (c.cli && c.q && c.srv.length === 1 && c.srv[0] === i) n.set(c.q, (n.get(c.q) || 0) + 1 + k * 1e-6); }); return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] || 0; }
const dur = l => l.reduce((t, i) => t + (C.servicio(s, i)?.dur || 0), 0), costo = l => l.reduce((t, i) => t + (C.servicio(s, i)?.q || suele(i)), 0);
/** Desde el día que se está viendo, el primero donde cabe: al cerrar, «Nueva cita» no debe abrir en un día sin lugar. */
const primero = c => { const t = C.ahora(); for (let i = 0; i < 28; i++) { const d = C.mas(c.d, i); if (C.inicios(s, d, c.dur, { desde: d === t.d ? t.h : 0, eq: c.eq }).length) return d; } return c.d; };
/** Sin servicio escogido, la cita dura lo que el primero de la lista, sin pasar de una hora. */
const deFabrica = () => Math.min(60, s.srv.find(q => !q.off)?.dur || 60);
let ultD = null; // desde la clientela, la siguiente cita suele ser del mismo día que la que se acaba de apuntar
const reciD = t => vista === 'gente' && ultD && ultD.d > t.d && Date.now() - ultD.en < 6e5 ? ultD.d : '';
function borrador(o = {}) {
  const t = C.ahora(), ve1 = vista === 'dia' && (!estrena() || dia !== t.d), d = o.d || (ve1 || dia >= t.d && vista !== 'gente' ? dia : reciD(t) || t.d), c = { d, h: o.h ?? null, dur: deFabrica(), cli: '', srv: [], q: 0, e: '', nota: '' };
  const h = { c, n: '', fijo: o.h != null };
  if (o.eq) c.eq = o.eq;
  if (o.cli) eligeCli(h, o.cli);
  if (!c.srv.length && s.srv.filter(q => !q.off).length === 1) ponSrv(h, [s.srv.find(q => !q.off).id]);
  if (o.n) h.n = o.n; if (o.dur && !c.srv.length) c.dur = Math.min(c.dur, o.dur);
  if (!o.d && c.h == null && !reciD(t) && (!ve1 || dia === t.d)) { c.d = primero(c); if (dia === t.d && vista === 'dia' && c.d !== t.d) h.salto = c.d; if (!C.jornada(s, t.d) && dia === t.d && C.delDia(s, t.d).some(q => q.cli)) { c.d = t.d; delete h.salto; } } return h;
}
/** «Corte y barba» ya trae «Corte»: al tocar uno se cambia por el otro, no se cobran los dos. */
const contiene = (a, b) => { const p = i => C.normal(C.servicio(s, i)?.n).split(/\s*(?:\+|\/|&|,| y | and )\s*/), [A, B] = [p(a), p(b)]; return A.length > 1 && B.length === 1 && A.includes(B[0]) || B.length > 1 && A.length === 1 && B.includes(A[0]); };
function ponSrv(h, l) { const c = h.c, antes = dur(c.srv); if (h.aj && !h.precio) h.aj0 ||= { q: c.q, l: c.srv }; c.srv = l; if (l.length) { c.dur = antes && +c.dur !== antes ? Math.max(5, +c.dur - antes + dur(l)) : dur(l); // el tiempo puesto a mano se respeta: solo se suma o se quita lo del servicio
    if (h.aj && !h.precio) { const o = h.aj0; c.q = (l.some(i => o.l.includes(i)) ? Math.max(0, C.r2(o.q - costo(o.l) + costo(l))) : costo(l)) || o.q; } else if (!h.precio) cobra(c, l); } }
/** El precio de lista de esos servicios. */
function cobra(c, l) { c.q = costo(l); if (!c.q && l.every(i => C.servicio(s, i)?.cero)) c.cero = 1; else delete c.cero; }
/** ¿Pagó la vez pasada el precio de lista de entonces? Entonces la próxima paga el de ahora. */
const deLista = u => u.q === u.srv.reduce((t, i) => { const q = C.servicio(s, i); return t + (q?.qa ?? q?.q ?? 0); }, 0);
function eligeCli(h, i) {
  const k = C.cliente(s, i), u = C.historial(s, i).pop() || k.antes; h.c.cli = i; h.n = k.n;
  if (!h.c.srv.length && u) { const v = u.srv.filter(q => C.servicio(s, q) && !C.servicio(s, q).off); if (v.length) { h.deCli = true; ponSrv(h, v); h.c.dur = u.dur; if (!h.precio && !deLista(u)) h.c.q = u.q || h.c.q; } }
}
/** Sin escoger quién atiende: la persona de la vez pasada si está libre; si no, quien pueda. */
function conQuien(c) { const u = C.historial(s, c.cli).filter(q => q.eq).pop()?.eq; return u && C.hacen(s, c.srv).some(q => q.id === u) && !C.choca(s, { ...c, eq: u }).length ? u : C.quienPuede(s, c) || C.hacen(s, c.srv)[0].id; }
/** Cómo estaba todo antes de guardar, para poder deshacerlo entero. */
const retrato = () => JSON.stringify([s.cit, s.cli, s.esp || [], s.dep || [], s.srv]);
/** Regresa solo lo que ese guardado cambió: lo que se marcó después en otras citas se queda. */
function deshaz(j) {
  const A = JSON.parse(j), B = JSON.parse(retrato()); return () => {
    ['cit', 'cli', 'esp', 'dep', 'srv'].forEach((k, i) => { if (k === 'esp' || k === 'dep') { if (JSON.stringify(A[i]) !== JSON.stringify(B[i])) s[k] = A[i]; return; }
      const va = new Map(A[i].map(q => [q.id, q])), vb = new Map(B[i].map(q => [q.id, q])); let l = s[k].filter(q => va.has(q.id) || !vb.has(q.id));
      for (const [id, q] of va) if (JSON.stringify(q) !== JSON.stringify(vb.get(id))) { const n = l.findIndex(z => z.id === id); if (n < 0) { l.push(q); continue; } const w = vb.get(id); if (!w) { l[n] = q; continue; } for (const z of new Set([...Object.keys(q), ...Object.keys(w)])) if (JSON.stringify(q[z]) !== JSON.stringify(w[z])) { if (q[z] === undefined) delete l[n][z]; else l[n][z] = q[z]; } } s[k] = l; });
    s.cli = s.cli.filter(k => !k.paso || [...s.cit, ...(s.dep || [])].some(c => c.cli === k.id)); guarda(); if (hoja) cierra(); pinta();
  };
}
/** Dos fichas de la misma persona se vuelven una: citas, espera, saldo y notas quedan en la que ya estaba. */
function junta(deI, a) {
  const p = C.cliente(s, deI), q = C.cliente(s, a); if (!p || !q) return; const antes0 = retrato(); if (p.tel && q.tel && C.telWa(s, p.tel) !== C.telWa(s, q.tel)) q.nota = [q.nota, p.tel].filter(Boolean).join('. ');
  q.tel ||= p.tel; if (p.nota && p.nota !== q.nota) q.nota = [q.nota, p.nota].filter(Boolean).join('. '); for (const l of [s.cit, s.esp || [], s.dep || []]) for (const c of l) if (c.cli === deI) c.cli = a; const fp = de(p.id), fq = de(q.id), van = F.pasa(fp, fq); s.cli = s.cli.filter(k => k !== p); guarda(); const des = deshaz(antes0); if (hoja) cierra(); pinta(); avisaPila(x.juntas(q.n), () => { des(); van.then(l => F.pasa(fq, fp, l)); }, null, { t: x.deshecho(q.n) });
}
function vuelve(j) { [s.cit, s.cli, s.esp, s.dep, s.srv] = JSON.parse(j); s.cli = s.cli.filter(k => !k.paso || [...s.cit, ...s.dep].some(c => c.cli === k.id)); guarda(); if (hoja) cierra(); pinta(); }
/** Al editar una cita y reescribir el nombre: si es casi el mismo y esa persona no tiene nada más, es una corrección, no alguien nuevo. */
function mismaPersona(i, n, cita) {
  const k = i && C.cliente(s, i), pal = z => C.normal(z).split(' ').filter(w => w.length > 2 && !/^(don|dona|del|las|los)$/.test(w)); if (!k || k.paso || k.tel || parecidas(n).some(q => C.normal(q.n) === C.normal(n)) || s.cit.some(q => q.cli === i && q.id !== cita) || (s.esp || []).some(q => q.cli === i) || C.aFavor(s, i)) return null;
  return pal(n).some(w => pal(k.n).includes(w)) ? k : null;
}
const nacio = new Map(); // citas apuntadas hace un momento: quitarlas es corregir, no que la clienta canceló
function guardaCita(encima, ts = 0, es = {}) {
  const h = hoja, t = C.ahora(), antes0 = retrato(), q0 = comoQueda(h), antesC = { ...h.c }; h.err = ''; if (!h.c.id && !h.c.blk && !guia) s.cfg.renglon = h.fr?.h != null || h.enLin ? 3 : Math.max(0, (s.cfg.renglon || 0) - 1); Object.assign(h.c, q0.c); const c = h.c; if (c.nota && c.srv.length) { const [w, l] = delGrupo(c.nota); if (w && C.normal(c.nota) === C.normal(w[1]) && l.some(q => c.srv.includes(q.id))) c.nota = ''; }
  if (es.c && !c.cli) { c.cli = es.c; h.n = C.cliente(s, es.c).n; if (!c.srv.length) { c.cli = ''; eligeCli(h, es.c); } }
  if (c.id) {
    const v = s.cit.find(q => q.id === c.id), a = JSON.parse(h.ini || '{}'); if (!v) return yaNo();
    if (v !== h.de) for (const k of new Set([...Object.keys(v), ...Object.keys(c)])) if (k !== 'h' && k !== 'd' && k !== 'cli' && JSON.stringify(c[k]) === JSON.stringify(a[k])) { if (v[k] === undefined) delete c[k]; else c[k] = v[k]; }
    if (c.d === a.d && c.h === a.h) { c.d = v.d; c.h = v.h; } if (c.cli && c.cli === a.cli) c.cli = v.cli;
    if (!c.cli && !c.blk) { const f = lee(s, h.n, c.d, t); if (f) h.n = q0.n = f.n; if (!es.n && homonimas(h.n, h.tel)) { h.err = x.cual; return pintaHoja(); } }
  }
  if (+c.dur < 5) h.err = x.minMal; else if (+c.dur > 720 && +c.dur !== +JSON.parse(h.ini || '{}').dur) h.err = x.minMax; c.dur = Math.min(900, Math.round(+c.dur) || 0); c.q = Math.max(0, Math.round((+c.q || 0) * 100) / 100);
  if (!c.blk && !h.n.trim()) h.err = x.faltaNombre; else if (c.h == null) h.err = x.faltaHora;
  if (h.menos) { h.err ||= x.sinMenos; h.menos = false; }
  if (h.err) { if (h.err === x.minMal || h.err === x.minMax) h.mas = true; pintaHoja(); if (!h.n?.trim()) $('#nom')?.focus(); return; }
  // El primer toque enseña con quién choca; apuntar encima es otro botón, y un doble toque no cuenta
  if (cruza(c).length && (!encima || ts - (h.visto || -1e4) < 600)) { h.visto ||= ts; if (es.c) { h.c = { ...antesC }; } return pintaHoja(); }
  if (!c.eq && !c.blk && C.equipo(s).length) c.eq = conQuien(c);
  let corrige = ''; if (!c.blk && !c.cli) { const k = c.id && !es.n && mismaPersona(JSON.parse(h.ini || '{}').cli, q0.n, c.id); if (k) { corrige = `${k.n} → ${q0.n}`; k.n = q0.n; if (q0.tel) k.tel = q0.tel.replace(/\D/g, ''); c.cli = k.id; } else c.cli = persona(q0.n, q0.tel, es.n).id; }
  const v0 = s.cit.find(q => q.id === c.id), quiere = Math.max(0, Math.round((+c.ant || 0) * 100) / 100); delete c.ab; delete c.ant; delete c.antD; if (v0) for (const k of ['ab', 'ant', 'antD']) if (v0[k] !== undefined) c[k] = v0[k];
  if (c.blk) { c.cli = ''; c.srv = []; c.q = 0; delete c.nota; delete c.ant; delete c.ab; } else C.ponAnticipo(c, quiere, t.d);
  const v = c.id && s.cit.find(q => q.id === c.id), cambio = v && (v.d !== c.d || v.h !== c.h), nueva = !c.id;
  delete c.blk; if (s.cfg.demo && !guia) c.mia = 1; if (!c.cli) c.blk = 1; const otras = nueva && c.cli && h.rep ? C.serie(s, c, h.rep, h.veces || 4).filter(Boolean) : []; if (nueva && c.cli) c.hoy = t.d; const tenia = nueva && c.cli ? C.usaDep(s, c) : 0; C.guardaCita(s, c);
  if (otras.length) { c.ser = c.id; for (const q of otras) C.guardaCita(s, { ...c, id: '', d: q.d, h: q.h, e: '', ant: undefined, ab: undefined, gan: undefined }); }
  if (nueva && c.cli) ultD = { d: c.d, en: Date.now() }; guarda(); cierra(); recien = c.id; setTimeout(() => { recien = ''; }, 600); N.toque(); const va0 = v && !nueva && JSON.parse(h.ini || '{}').cli, vk = va0 && va0 !== c.cli && nacio.get(c.id)?.cli && ![...s.cit, ...(s.esp || []), ...(s.dep || [])].some(q => q.cli === va0) && C.cliente(s, va0); if (vk && !vk.nota && !vk.tel) { s.cli = s.cli.filter(q => q !== vk); guarda(); }
  const enSem = v && (vista === 'semana' && C.lunes(c.d) === C.lunes(dia) || vista === 'gente' && !cambio); if (h.queda || enSem) { pinta(); } else ve(c.d); const bl = document.querySelector(`[data-c="${c.id}"]`); if (!h.queda) bl?.scrollIntoView({ block: 'center' });
  if (guia && c.cli) return finGuia();
  const al = c.cli && /al[eé]rgi|allerg|알레르기/i.test(c.nota || '') && C.cliente(s, c.cli); if (al && !C.normal(al.nota || '').includes(C.normal(c.nota))) { al.nota = [al.nota, c.nota].filter(Boolean).join('. '); guarda(); } // una alergia es de la persona, no de una cita
  const des = deshaz(antes0), qn = c.cli ? quien(c) : '', ver = nueva ? { id: c.id, t: c.cli ? otras.length ? x.quitadas(otras.length + 1) : x.seQuito(qn) : `${c.txt || x.bloqueo}: ${x.borrado.toLowerCase()}` } : c.id;
  if (nueva && c.cli) nacio.set(c.id, { en: Date.now(), cli: !JSON.parse(antes0)[1].some(k => k.id === c.cli) });
  if (!c.cli) return avisaPila(`${c.txt || x.bloqueo}: ${fCorta(L, c.d)}, ${fHora(L, c.h)}`, des, null, ver);
  const a0 = v && JSON.parse(h.ini || '{}'), toca = ['q', 'cero', 'srv', 'dur', 'eq'], sigs = v && c.ser && toca.some(k => JSON.stringify(a0[k] || 0) !== JSON.stringify(c[k] || 0)) ? s.cit.filter(z => z.ser === c.ser && z.d > c.d && !z.e) : [];
  const iguala = () => { const a1 = retrato(); for (const z of s.cit) if (sigs.some(k => k.id === z.id)) for (const k of toca) if (JSON.stringify(a0[k] || 0) !== JSON.stringify(c[k] || 0)) { if (c[k] === undefined) delete z[k]; else z[k] = structuredClone(c[k]); } guarda(); pinta(); const en = s.cit.filter(z => sigs.some(k => k.id === z.id) && choques(z).length); avisaPila(x.sigsOk(sigs.length) + (en.length ? `. ${x.sigsEn(en.map(z => fCorta(L, z.d)).join(', '))}` : ''), deshaz(a1)); };
  if (h.aNum) abre('numeros', { m: h.aNum });
  const que = [quien(c), `${fCorta(L, c.d)}, ${fHora(L, c.h)}`, nomSrv(s, c), C.equipo(s).find(q => q.id === c.eq)?.n, precioDe(c) || c.srv.length && !c.cero && x.sinPrecio1.toLowerCase(), tenia ? x.dejo(mon(tenia), '') : c.ant && x.yaDejo(mon(c.ant)), afuera(c) && (C.jornada(s, c.d) ? x.fuera : x.cierraDia)].filter(Boolean).join(' · ');
  if (c.d > t.d || (c.d === t.d && c.h > t.h)) avisaPila(otras.length ? x.apuntadas(otras.length + 1) : nueva && c.gan ? `${x.apuntada}: ${que}. ${x.llenoUno(C.ganadas(s, c.d.slice(0, 7)).length)}` : nueva ? `${x.apuntada}: ${que}` : corrige || x.movida, des, sigs.length && !cambio ? [x.yaSigs(sigs.length), iguala] : (nueva || cambio) && [nueva ? x.confirmar : x.avisarCambio, () => abre('msj', { tipo: nueva ? 'confirmar' : 'cambio', cit: c, cli: c.cli, sigue: otras })], ver); else avisaPila(nueva ? `${x.apuntada}: ${que}` : v0?.e === 'vino' && v0.d < t.d && v0.q !== c.q ? x.cambiaCierre(fCorta(L, v0.d)) : corrige || x.movida, des, sigs.length ? [x.yaSigs(sigs.length), iguala] : null, ver);
  if (N.hayAvisos && !s.cfg.demo && !s.cfg.pidio && s.cit.length >= 2) { s.cfg.pidio = true; N.permiso().then(p => { if (p !== 'granted') setTimeout(() => hoja || abre('pideAvisos'), 900); else N.programa(s); }); }
}
/** Lo que la app nombró sola (servicios de fábrica, «Yo») sigue el idioma; lo que se escribió a mano, no. */
function alIdioma(s) { for (const q of s.srv) if (q.k && Object.values(T).some(z => z.srv[q.k] === q.n)) q.n = x.srv[q.k]; for (const q of s.eq) if (Object.values(T).some(z => z.yo === q.n)) q.n = x.yo; for (const c of s.cit) if (c.blk && /^(Almuerzo|Lunch|점심)$/.test(c.txt)) c.txt = { es: 'Almuerzo', en: 'Lunch', ko: '점심' }[L]; }
/** Alguien más atiende: desde la segunda persona, la dueña también tiene su columna. */
function sumaEq(n) { const ya = s.eq.find(q => q.off && C.normal(q.n) === C.normal(n)); if (ya) delete ya.off; else { if (!s.eq.some(q => !q.off) && C.normal(n) !== C.normal(x.yo)) { const yo = s.eq.find(q => C.normal(q.n) === C.normal(x.yo)); if (yo) delete yo.off; else s.eq.push({ id: C.id(s), n: x.yo }); } s.eq.push({ id: C.id(s), n }); } const suyo = s.eq.find(q => !q.off && C.normal(q.n) === C.normal(n)), t = C.ahora().d; for (const c of [...s.cit.filter(c => c.cli && c.d >= t), ...(hoja?.vuelve?.k === 'nueva' ? [hoja.vuelve.c] : [])]) if (c.nota) { const l = c.nota.split(/\.\s+/), l1 = l.filter(z => C.normal(z).replace(/^(con|with) /, '') !== C.normal(n)); if (l1.length < l.length) { c.nota = l1.join('. '); c.eq = suyo.id; } } const a = s.eq.filter(q => !q.off); if (a.length < 3) for (const c of s.cit) if (c.cli && !c.eq) c.eq = a[0].id; }
/** Otra pestaña borró esta cita mientras estaba abierta aquí. */
function yaNo() { cierra(); pinta(); avisa(x.yaNoEsta); }
function copia(t) {
  const viejo = () => { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } finally { a.remove(); } };
  (navigator.clipboard ? navigator.clipboard.writeText(t).catch(viejo) : Promise.resolve(viejo())).then(() => avisa(x.copiado, null, 2500));
}
const abreWa = u => { const w = window.open(u, '_blank', 'noopener'); return w; };
function escribirA(i) {
  const cl = C.cliente(s, i), t = C.ahora(), h = C.historial(s, i), u = h.filter(q => q.e !== 'falto' && C.pasada(q, t)).pop() || cl.antes && { cli: i, e: '', h: 600, ...cl.antes }, f = h.find(q => !C.pasada(q, t));
  if (f) return abre('msj', { tipo: 'recordar', cit: f, cli: i });
  if (!u) return abre('msj', { tipo: 'espacios', cli: i, dias: libresDe(60, 3) });
  const pref = l => l.reduce((m, q) => Math.abs(q - u.h) < Math.abs(m - u.h) ? q : m);
  abre('msj', { tipo: 'toca', cit: u, cli: i, dias: C.diasConLugar(s, t, u.dur, 2, { srv: u.srv }).map(([d, l]) => [d, [pref(l)]]) });
}
function finGuia() { guia = 0; cierra(); pinta(); setTimeout(() => { if (!hoja && vista === 'dia' && s.cfg.demo) avisa(x.listoEj, [x.elMio, () => Q.mio({})], 12000); }, 900); } // primero se ve la cita en la agenda
/** Contestada la pregunta, la clienta escoge una hora. */
function contesta() { guia = 2; cierra(); pinta(); senala(true); }
const camb = (m, n) => C.mas(m + '-15', n * 30).slice(0, 7);

/** Marca varias visitas como cobradas. El aviso anterior ya no vale: «Deshacer» deshace esto. */
function vinieron(l) { const antes = l.map(c => [c.id, c.e]); for (const c of l) c.e = 'vino'; guarda(); pinta(); pintaHoja(); avisa(x.marcadas(l.length), [x.deshacer, () => { for (const [i, v] of antes) { const c = s.cit.find(q => q.id === i); if (c?.e === 'vino') c.e = v; } guarda(); pinta(); if (hoja) pintaHoja(); }], 9000); }
const Q = {
  dia: d => { sueltaAviso(); ve(d.d); }, irDia: d => { cierra(); ve(d.d); }, mes: () => abre('mes', { m: dia.slice(0, 7) }), mesA: d => { hoja.m = camb(hoja.m, +d.v); pintaHoja(); },
  hoy: () => ve(C.ahora().d), clientela: () => { sueltaAviso(); vista = 'gente'; filtro = ''; pintaGente(); }, agenda: () => { sueltaAviso(); ve(vista === 'dia' ? C.ahora().d : dia); }, semana: d => { sueltaAviso(); vista = 'semana'; const t = C.ahora(), lu = C.lunes(t.d); if (!d?.fija && dia >= t.d && C.lunes(dia) === lu && s.cit.some(c => c.cli && c.d > C.mas(lu, 6))) { let z = t.d, hay = false; for (; C.lunes(z) === lu; z = C.mas(z, 1)) hay ||= C.jornada(s, z) && C.entre(t.d, C.mas(lu, 6)) > 1 || C.delDia(s, z).some(c => c.cli && !C.pasada(c, t)); if (!hay) dia = z; } pintaSemana(); const a = document.querySelector('.sem .es-hoy'); if (a) $('#rueda').scrollTop = Math.max(0, a.offsetTop - $('#rueda').offsetTop - 8); aLaCita(); }, semA: d => { const n = C.lunes(C.mas(dia, +d.v)), t = C.ahora().d; dia = n === C.lunes(t) ? t : n; pintaSemana(); aLaCita(); }, semHoy: () => { dia = C.ahora().d; Q.semana({ fija: 1 }); },
  // El mismo texto que se publica en la web
  privacidad: async () => { const d = new DOMParser().parseFromString(await (await fetch('privacidad.html')).text(), 'text/html'), a = d.getElementById(L); a.querySelector('h1').remove(); abre('privacidad', { html: a.innerHTML }); },
  ajustes: () => abre('ajustes'), cerrar: d => { if (d?.v === 'todo') { if (hoja.k === 'msj') guardaTel(hoja); return cierra(); } deja(); }, hoja: d => { sana(hoja); if (hoja?.k === 'pegar' && (s.cfg.pega || '') !== hoja.txt) { s.cfg.pega = hoja.txt; guarda(); } if (hoja?.toc && hoja.k === 'srvEd') { const h = hoja; abre(d.v); return avisa(x.sinCambio, [x.seguir, () => { hoja = h; pintaHoja(true); }], 8000); } if (d.v === 'numeros') return Q.numeros({ de: 'ajustes' }); if (d.v === 'pegar') return Q.pegar({ de: 'ajustes' }); if (d.v === 'horario') s.cfg.horaVista = 1; if (d.v === 'avisos') revisaAvisos(); if (d.v === 'copia') Promise.all([A.apartadas(), A.miraCopia()]).then(([l]) => { if (hoja?.k === 'copia' && !hoja.otra) { hoja.rotas = l; pintaHoja(); } }); abre(d.v); },
  numeros: d => abre('numeros', { m: (d?.de === 'ajustes' ? C.ahora().d : hoja?.k === 'cierre' ? hoja.d : dia).slice(0, 7), de: d?.de, ...(/^(cierre|ganado)$/.test(hoja?.k) && { vuelve: hoja }) }), numA: d => { hoja.m = camb(hoja.m, +d.v); pintaHoja(); },
  nueva: d => { if ($('#frase1')?.value.trim()) return Q.frase1(); const h = borrador({ d: d.d, n: d.n }); if (s.cfg.renglon > 0 && !d.d && !guia && !h.c.cli) { abre('nueva', h); return Q.aNombre(); } abre('nueva', h); },
  frase1: () => { const n = $('#frase1').value.trim(); if (!n) return $('#frase1').focus(); abre('nueva', borrador({ n })); const h = hoja, c = comoQueda(h).c, t = C.ahora(); if (h.fr && !h.fr.duda && (h.fr.con && !h.fr.puso || c.d === dia) && c.h != null && c.srv.length && !grupos(c.nota).length && !choques(c).length && !afuera(c) && (c.d > t.d || c.d === t.d && c.h > t.h)) return guardaCita(); $('#hoja .quien')?.scrollIntoView({ block: 'nearest' }); },
  enSemana: (d, ev) => { const a = +d.h, h = ev.detail ? a + Math.floor((ev.clientY - ev.target.getBoundingClientRect().top) / PX / 30) * 30 : null, t = C.ahora(), n = borrador({ d: d.d, ...(h != null && (d.d > t.d || d.d === t.d && h >= t.h - 30) && { h }) }); if (n.c.h != null) n.deLibre = true; abre('nueva', n); },
  libre: (d, ev) => { const a = +d.h, b = +d.b, r = ev.target.closest('.libre').getBoundingClientRect(); let h = ev.detail ? a + (ev.clientY - r.top) / PX : a; h = h - a < 30 ? a : Math.max(a, Math.floor(h / 30) * 30); const t = C.ahora(); if (dia === t.d && h < t.h && b > t.h && t.h - h < 15) h = Math.floor(t.h / 5) * 5; const n = borrador({ d: dia, h, dur: b - h, eq: d.q }); n.deLibre = true; abre('nueva', n); },
  mueveEsa: d => { const q = comoQueda(hoja).c, c = s.cit.find(z => z.id === d.v); if (!c) return yaNo(); hoja = { k: 'mover', id: c.id, c: { ...c, d: q.d, h: q.h, ...(q.eq && { eq: q.eq }) } }; hazMueve(); }, verPrecio: () => { const i = $('#hoja [data-m="c.q"]'); i?.focus({ preventScroll: true }); i?.closest('.precio').scrollIntoView({ block: 'center' }); }, alPrecio: d => { const m = hoja?.k === 'numeros' && hoja.m; Q.cita(d); if (!$('[data-m=cobro]')) { Q.editar(); if (m) hoja.aNum = m; } $('[data-m=cobro], [data-m="c.q"]')?.focus(); },
  irCita: d => { const c = s.cit.find(q => q.id === d.c); if (c) { ve(c.d); document.querySelector(`.cita[data-c="${c.id}"]`)?.scrollIntoView({ block: 'center' }); } },
  cita: d => { const c = s.cit.find(q => q.id === d.c); c.cli ? abre('cita', { id: c.id }) : abre('nueva', { c: { ...c, blk: 1 }, n: '', fijo: true }); },
  editar: () => { const c = s.cit.find(q => q.id === hoja.id); abre('nueva', { c: { ...c, srv: [...c.srv] }, n: quien(c), fijo: true, mas: true, precio: c.e === 'vino' && (c.q > 0 || !!c.cero) || !!c.cero && !c.srv.every(i => C.servicio(s, i)?.cero), aj: c.q > 0 && c.q !== costo(c.srv) }); }, // lo que ya se cobró no cambia solo
 
  mover: () => { const c = s.cit.find(q => q.id === hoja.id); abre('mover', { id: c.id, c: { ...c } }); }, mueve: () => hazMueve(), soloEq: () => { hoja.c.h = s.cit.find(q => q.id === hoja.id).h; hazMueve(); }, ficha: () => { const c = C.cliente(s, s.cit.find(q => q.id === hoja.id).cli); abre('persona', { id: c.id, p: c, ed: !c.tel }); }, edPer: () => { hoja.ed = !hoja.ed; pintaHoja(); }, otraPer: () => { const c = hoja.c; c.cli = ''; hoja.n = ''; if (hoja.deCli && !c.id && !hoja.precio) { c.srv = []; c.q = 0; delete c.cero; c.dur = deFabrica(); } hoja.deCli = false; pintaHoja(); $('#nom').focus(); },

  escribir1: () => escribirA(s.cit.find(q => q.id === hoja.id).cli),
  tarde: d => {
    const c = s.cit.find(q => q.id === hoja.id), h0 = c.h; if (!c) return yaNo(); const h1 = c.h + +d.v; C.guardaCita(s, { ...c, d: h1 < 1440 ? c.d : C.mas(c.d, 1), h: h1 % 1440 }).e = c.e; const n = s.cit.find(q => q.id === c.id), o = choques(n); guarda(); cierra(); ve(n.d);
    avisa(`${quien(n)}: ${fHora(L, n.h)}${o.length ? `. ${x.pegaCon(o.map(dice).join(', '))}` : ''}`, [x.deshacer, () => { const z = s.cit.find(q => q.id === c.id); if (z) C.guardaCita(s, { ...z, d: c.d, h: h0 }).e = c.e; guarda(); pinta(); }], 9000);
  },
  avisoX: () => olvidaAviso(), cierre: d => abre('cierre', { d: d.d || dia }), marca: d => { const c = s.cit.find(q => q.id === d.c), e0 = c.e, eA = c.eA; ponE(c, c.e === d.v ? '' : d.v); guarda(); pinta(); pintaHoja(); if (e0 === 'vino' || c.e === 'falto') avisaPila(`${quien(c)}: ${c.e === 'falto' ? x.falto : x.sinMarca}`, () => { const z = s.cit.find(q => q.id === c.id); if (z) { z.e = e0; if (eA) z.eA = eA; else delete z.eA; } guarda(); pinta(); if (hoja) pintaHoja(); }, null, c.id), borrados.at(-1).est = 1; }, todosMes: () => vinieron(C.mes(s, hoja.m, C.ahora()).sinM), todosVino: () => vinieron(C.cierre(s, hoja.d, C.ahora()).sin), ganado: () => abre('ganado', { lun: C.lunes(dia) }), todosSem: () => vinieron(Array.from({ length: 7 }, (_, i) => C.cierre(s, C.mas(hoja.lun, i), C.ahora()).sin).flat()),
  sinNombre: d => { const c = C.ponCliente(s, x.dePaso); c.no = true; c.paso = 1; hoja.c.cli = c.id; hoja.n = c.n; Q.guardar(d, { timeStamp: performance.now() }); },
  estado: d => { const c = s.cit.find(q => q.id === hoja.id), e0 = c.e, eA = c.eA; if (d.v === 'vino' && c.e === 'vino' && Date.now() - (hoja.cobre || 0) < 900) return; /* el toque que cerró la casilla del cobro no quita la marca */ if (aviso) olvidaAviso(); ponE(c, c.e === d.v && (d.v === 'vino' || d.v === 'falto') ? '' : d.v); guarda(); pinta(); pintaHoja(); if (c.e === 'falto' || (e0 === 'vino' || e0 === 'falto') && c.e !== e0 && c.e !== 'vino') avisaPila(`${quien(c)}: ${c.e === 'falto' ? x.falto : x.sinMarca}`, () => { const z = s.cit.find(q => q.id === c.id); if (z) { z.e = e0; if (eA) z.eA = eA; else delete z.eA; } guarda(); pinta(); if (hoja) pintaHoja(); }, null, c.id), borrados.at(-1).est = 1; },
  prox: () => { const c = s.cit.find(q => q.id === hoja.id), p = C.proxima(s, c, C.ahora().d), h = borrador({ d: p?.d || C.mas([c.d, C.ahora().d].sort()[1], 21), cli: c.cli }); ponSrv(h, c.srv.filter(q => C.servicio(s, q))); Object.assign(h.c, { h: p?.h ?? null, dur: c.dur, q: c.q, ...(c.eq && { eq: c.eq }) }); h.fijo = !!p; h.queda = true; abre('nueva', h); },
  quitar: v => {
    const i = hoja.id || hoja.c.id, c = s.cit.find(q => q.id === i), fuera = s.cit.filter(q => q === c || v.v === 'serie' && q.ser === c.ser && q.d > c.d), t = C.ahora();
    const cobro = c.cli && c.e === 'vino' && fuera.filter(q => q.e === 'vino').reduce((a, q) => a + Math.max(q.q || 0, q.ant || 0), 0); if (cobro && !hoja.seguro) { hoja.seguro = x.borraCobro(mon(cobro)); return pintaHoja(); }
    const futuras = fuera.filter(q => q.e !== 'vino'), dep = C.apartaDep(s, futuras), na = nacio.get(c.id), fresca = na && Date.now() - na.en < 6e5, cn = !fresca && c.cli && c.d >= t.d && !C.pasada(c, t) && C.cliente(s, c.cli); if (cn) cn.can = (cn.can || 0) + 1; // queda en su ficha que canceló
    s.cit = s.cit.filter(q => !fuera.includes(q)); const nom = c.cli && quien(c); guarda(); cierra(); pinta();
    // Se acaba de abrir un rato: mostrar de una vez a quién ofrecérselo
    const r = c.cli && (c.d > t.d || c.d === t.d && c.h + c.dur > t.h + 15) && C.libres(s, c.d, { desde: c.d === t.d ? t.h : 0, eq: C.equipo(s).length ? c.eq : '' }).find(([a, b]) => a < c.h + c.dur && b > c.h);
    const of = r && r[1] - r[0] >= 30 && c.d <= C.mas(t.d, 14);
    avisaPila((fuera.length > 1 ? x.quitadas(fuera.length) : c.cli ? fresca ? x.seQuito(nom) : x.cancelada(nom) : `${c.txt || x.bloqueo}: ${x.borrado.toLowerCase()}`) + (dep.length ? `. ${x.aFavor(mon(C.aFavor(s, c.cli)))}` : ''), () => { s.cit.push(...fuera.filter(q => !s.cit.some(z => z.id === q.id))); if (cn?.can) cn.can--; s.dep = (s.dep || []).filter(q => !dep.includes(q)); guarda(); if (hoja?.k === 'llenar') cierra(); pinta(); }, of && [x.ofrecer, () => abre('llenar', { d: c.d, a: r[0], b: r[1], eq: c.eq, libero: c.h })], fuera.length > 1 ? null : c.id); borrados.at(-1).quita = 1;
  },
  llenar: d => abre('llenar', { d: dia, a: +d.h, b: +d.b, eq: d.q }),
  alEstado: () => { const h = hoja; abre('msj', { tipo: 'estado', cit: { d: h.d, h: C.horaEn(h.a, h.b, 15, h.libero ?? h.a), srv: [] }, vuelve: h }); },
  ofrece: d => { const h = hoja, c = C.cliente(s, d.c), q = C.candidatos(s, C.ahora(), h.d).find(k => k.c === c); abre('msj', { tipo: q?.m === 'toca' ? 'toca' : 'libre', cit: q?.m === 'toca' ? q.u : { d: h.d, h: +d.h, srv: [], cli: c.id }, cli: c.id, dias: [[h.d, [+d.h]]], esp: q?.m === 'espera', vuelve: h }); },
  llena: d => { const h = hoja, e = (s.esp || []).find(q => q.cli === d.c), n = borrador({ d: h.d, h: +d.h, cli: d.c, eq: h.eq }); if (e?.srv.length) { ponSrv(n, e.srv.filter(q => C.servicio(s, q))); n.c.dur = e.dur; } n.c.gan = 1; abre('nueva', n); },
  aEspera: d => {
    const h = hoja, dijoD = h.fr && !h.fr.duda && h.fr.con && h.fr.d; asienta(h); const c = h.c; if (!h.n.trim()) { h.err = x.faltaNombre; pintaHoja(); $('#nom')?.focus(); return; }
    if (!c.cli && homonimas(h.n, h.tel)) { h.err = x.cual; return pintaHoja(); }
    const k = C.cliente(s, c.cli) || persona(h.n, h.tel), antes = s.esp || [], en = d.v || dijoD || '';
    C.espera(s, { cli: k.id, srv: [...c.srv], dur: Math.max(5, +c.dur || 60), d: en, t: C.ahora().d }); guarda(); cierra(); pinta(); avisa(`${x.esperaOk(k.n)}. ${en ? x.soloDia(fCorta(L, en)) : x.cualquierDia}`, [x.deshacer, () => { s.esp = antes; guarda(); pinta(); avisa(x.enLista(k.n)); }], 8000);
  },
  noEspera: d => { const q = s.esp[+d.v], en = +d.v; s.esp = s.esp.filter(z => z !== q); guarda(); pinta(); avisaPila(x.sinEspera(C.cliente(s, q.cli).n), () => { (s.esp ||= []).splice(en, 0, q); guarda(); pinta(); }, null, () => `${C.cliente(s, q.cli).n}, ${x.enEspera.toLowerCase()}`); },
  rep: d => { asienta(hoja); hoja.rep = +d.v; pintaHoja(); if (hoja.rep) $('#hoja .serie')?.scrollIntoView({ block: 'nearest' }); }, veces: d => { hoja.veces = +d.v; pintaHoja(); },
  foto: async d => { const f = (await F.de(de(d.c)))[+d.v]; abre('foto', { f, cli: d.c, vuelve: hoja }); }, fotoNo: async () => { const h = hoja; const f = await F.quita(de(h.cli), h.f.id); abre(h.vuelve.k, h.vuelve); if (f) avisaPila(x.fotoBorrada, async () => { await F.regresa(f); if (hoja) pintaHoja(); }); },
  fotoMas: d => { const i = document.createElement('input'), h = hoja; i.type = 'file'; i.accept = 'image/*'; if (d.v) i.capture = 'environment'; i.id = 'archivo'; i.hidden = true; document.body.append(i); i.onchange = async () => { const a = i.files[0]; i.remove(); if (!a) return; const c = h.k === 'cita' && s.cit.find(q => q.id === h.id); try { await F.pon(de(d.c), c ? c.d : C.ahora().d, a); guarda(); } catch { avisa(x.fotoMal); } if (hoja === h) pintaHoja(); }; i.click(); },
  cEq: d => { asienta(hoja); if (d.v) hoja.c.eq = d.v; else delete hoja.c.eq; hoja.err = ''; if (hoja.k === 'mover') hoja.c.h = null; pintaHoja(); },
  // Con la hora ya escogida, tocar un nombre conocido deja la cita apuntada
  elige: d => { const h = hoja; asienta(h); eligeCli(h, d.c); h.err = ''; deUna(h) && h.c.srv.length && !choques(h.c).length ? guardaCita() : pintaHoja(); }, srv: d => { asienta(hoja); const l = hoja.c.srv; ponSrv(hoja, l.includes(d.v) ? l.filter(q => q !== d.v) : [...l.filter(q => !contiene(q, d.v)), d.v]); hoja.err = ''; pintaHoja(); },
  aNombre: () => { hoja.linea = true; pintaHoja(); $('#nom').focus(); alaVista(); },
  aHora: () => { const cu = $('#cuando'); cu.classList.remove('late'); void cu.offsetWidth; cu.classList.add('late'); if (!$('#cuando .avisoH') && $('#hoja .tabla')) $('#hoja .tabla').insertAdjacentHTML('beforebegin', `<p class="avisoH ojo" role="status">${x.tocaUna}</p>`); const v = $('#hoja .cuerpo'), i = $('#hoja [data-m=hora]'); v.scrollTo({ top: 0, behavior: 'smooth' }); if (!$('#hoja .tabla') && i) { i.focus({ preventScroll: true }); try { i.showPicker(); } catch { /* sin reloj propio, queda la casilla lista */ } } },
  mas: () => { asienta(hoja); hoja.mas = !hoja.mas; pintaHoja(); if (hoja.mas) $('#hoja details').scrollIntoView({ block: 'start' }); }, suelta: () => { hoja.fijo = false; pintaHoja(); },
  cDia: d => { asienta(hoja); const c = hoja.c, t = C.ahora(), fue = hoja.k === 'nueva' && c.h != null && !!C.jornada(s, c.d) && afuera(c); c.d = d.v; if (fue && !choques(c).length && (c.d > t.d || c.h > t.h)) { /* se queda */ } else if (hoja.k !== 'nueva' || c.h == null || C.jornada(s, c.d) && !C.tabla(s, c, t).some(q => q.h === c.h && q.min >= c.dur)) c.h = null; hoja.err = ''; pintaHoja(); }, cHora: d => { asienta(hoja); const c = hoja.c; c.h = +d.v; if (!c.id && !c.srv.length && !c.blk && !hoja.durMano) c.dur = Math.min(deFabrica(), C.tabla(s, c, C.ahora()).find(q => q.h === c.h)?.min || 60); ponHora(); },
  guardar: (d, ev) => guardaCita(d.v === 'encima', ev?.timeStamp, d), aBloqueo: () => { asienta(hoja); hoja.c.blk = 1; hoja.err = ''; pintaHoja(); }, aCita: () => { delete hoja.c.blk; pintaHoja(); },
  avisar: d => abre('avisar', { d: d.d }), avisa1: d => { const c = s.cit.find(q => q.id === d.c); abre('msj', { tipo: 'recordar', cit: c, cli: c.cli, vuelve: { k: 'avisar', d: c.d } }); },
  ciclo: d => { const c = s.cit.find(q => q.id === d.c); c.e = c.e === 'aviso' ? 'ok' : ''; guarda(); pinta(); pintaHoja(); },
  msj: d => { const c = s.cit.find(q => q.id === hoja.id); abre('msj', { tipo: d.v, cit: c, cli: c.cli }); },
  msjL: d => { hoja.l = d.v; hoja.txt = null; const c = C.cliente(s, hoja.cli); if (c) { c.lang = d.v; guarda(); } else if (hoja.k === 'espacios') { s.cfg.msj = d.v; guarda(); } pintaHoja(); },
  copiarMsj: () => { if (guia) return contesta(); copia(hoja.txt); }, escribir: d => escribirA(d.c),
  wa: async d => {
    if (guia) return contesta();
    const h = hoja, c = C.cliente(s, h.cli); if (c && h.tel?.trim()) c.tel = h.tel.replace(/\D/g, '');
    if (d.v === 'otra') { if (!await A.comparte(h.txt)) return; if (hoja !== h) return; } else abreWa(C.enlace(s, c?.tel, h.txt)); const r = h.cit && s.cit.find(q => q.id === h.cit.id);
    const marco = h.tipo === 'recordar' && r && !r.e; if (marco) r.e = 'aviso'; if (h.tipo === 'toca' && c) c.esc = C.ahora().d; if (h.esp) { const q = s.esp.find(k => k.cli === h.cli); if (q) q.av = C.ahora().d; }
    guarda(); pinta(); h.vuelve && h.tipo !== 'precios' ? abre(h.vuelve.k, h.vuelve) : cierra(); if (marco) avisa(x.quedoAvisada(quien(r)), [x.deshacer, () => { const z = s.cit.find(q => q.id === r.id); if (z?.e === 'aviso') z.e = ''; guarda(); pinta(); if (hoja) pintaHoja(); }], 12000);
  },
  espacios: () => { const nu = q => s.cit.filter(c => c.srv?.includes(q.id)).length, q = s.srv.filter(q => !q.off).sort((a, b) => nu(b) - nu(a))[0]; abre('espacios', { desde: vista === 'gente' ? '' : dia, sem: vista === 'semana' && C.lunes(dia) > C.ahora().d ? C.lunes(dia) : '', srv: s.cfg.ult && C.servicio(s, s.cfg.ult) ? s.cfg.ult : q?.id, dur: C.servicio(s, s.cfg.ult)?.dur || q?.dur || 60 }); }, soloDia: d => { if (d.v === '2') hoja.desde = C.mas(C.ahora().d, 1); hoja.solo = !!d.v; pintaHoja(); }, conEq: d => { hoja.eq = d.v; pintaHoja(); }, varios: () => { const h = hoja; if (h.varios) { h.srv = h.varios[0]; h.varios = null; } else h.varios = [h.srv]; h.dur = dur(h.varios || [h.srv]); pintaHoja(); }, dur: d => { hoja.x1 = $('#hoja .fila1')?.scrollLeft; const v = hoja.varios; if (v) { hoja.varios = v.includes(d.v) ? v.length > 1 ? v.filter(q => q !== d.v) : v : [...v, d.v]; hoja.dur = dur(hoja.varios); return pintaHoja(); } hoja.srv = d.v; hoja.dur = C.servicio(s, d.v).dur; s.cfg.ult = d.v; pintaHoja(); },
  persona: d => { const c = C.cliente(s, d.c); abre('persona', { id: c.id, p: c }); }, darCita: d => { const q = (s.esp || []).find(z => z.cli === d.c && (z.d || '') === (d.d || '')), n = borrador({ cli: d.c, d: d.d }), l = (q?.srv || []).filter(i => C.servicio(s, i) && !C.servicio(s, i).off); if (l.length) { n.precio = false; n.c.srv = []; ponSrv(n, l); n.c.dur = q.dur || n.c.dur; } abre('nueva', n); },
  pegar: d => abre('pegar', { de: d?.de || hoja?.de, txt: s.cfg.pega || '' }), pegaVa: d => { const p = $('#pega'), i = p.value.indexOf(d.v); if (i < 0) return; p.focus(); p.setSelectionRange(i, i + d.v.length); $('#hoja .cuerpo').scrollTop = 0; p.scrollTop = p.value.slice(0, i).split('\n').length * 24 - 60; }, pesta: d => { if (d.v !== hoja.k) Q[d.v](); },
  pegaCual: d => { (hoja.cual ||= {})[d.w] = d.v; $('#pegadas').innerHTML = pegadas(hoja); $('.accion').innerHTML = piePegar(hoja); },
  pegaEs: d => { (hoja.es ||= {})[d.v] = d.c; $('#pegadas').innerHTML = pegadas(hoja); $('.accion').innerHTML = piePegar(hoja); },
  pegaOk: () => {
    const cli0 = new Set(s.cli.map(c => c.id)), esp0 = [...(s.esp || [])], { van: l, mal, com } = hoja.l, ids = [], txt0 = hoja.txt;
    for (const c of l) { const n = { id: '', d: c.d, h: c.h, dur: c.dur, cli: c.cli || (c.paso ? Object.assign(C.ponCliente(s, x.dePaso), { no: true, paso: 1 }) : persona(c.n, c.tel)).id, srv: c.srv, q: c.q, e: '', nota: c.nota || '', ...(c.cero && { cero: 1 }) }; if (c.ant) { n.ant = c.ant; n.ab = [{ d: c.d < C.ahora().d ? c.d : '', q: c.ant }]; } /* no se sabe qué día lo dejaron: no se suma a ningún cierre */ if (s.cfg.demo) n.mia = 1; if (c.eq) n.eq = c.eq; ids.push(C.guardaCita(s, n).id); }
    for (const c of com) ids.push(C.guardaCita(s, { id: '', d: c.d, h: c.h, dur: c.dur, cli: '', srv: [], q: 0, e: '', blk: 1, txt: x.comida, ...(c.eq && { eq: c.eq }) }).id);
    const pri = (l.find(c => c.d >= C.ahora().d) || l[0]).d; guarda(); N.toque();
    const quita = () => { C.quitaCitas(s, ids, s.cli.filter(c => !cli0.has(c.id)).map(c => c.id), esp0.filter(q => l.some(c => parecidas(c.n, c.tel).some(k => k.id === q.cli)))); s.cfg.pega = txt0; guarda(); if (hoja?.k === 'pegar') { hoja.txt = txt0; pintaHoja(); } pinta(); }, n0 = l.length;
    // Lo que no se entendió se queda escrito, cada línea bajo su día, para arreglarlo
    if (mal.length) { let d = ''; hoja.txt = mal.flatMap(c => c.dia && c.dia !== d ? [fLarga(L, d = c.dia), c.txt] : [c.txt]).join('\n'); dia = pri; pinta(); pintaHoja(); avisaPila(x.pegaFaltan(l.length, mal.length), quita, null, { t: x.quitadas(n0) }); } else { delete s.cfg.pega; guarda(); cierra(); ve(pri); avisaPila(x.apuntadas(l.length), quita, null, { t: x.quitadas(n0) }); }
  },
  pasar: d => abre('pasar', { uno: d?.v === '1', de: hoja?.de, n: '', tel: '', srv: s.srv.find(q => !q.off)?.id, sem: 3, van: 0 }), pasaSrv: d => { hoja.srv = d.v; pintaHoja(); }, pasaSem: d => { hoja.sem = +d.v; pintaHoja(); },
  pasaOk: () => {
    const h = hoja, n = h.n.trim(); if (!n) { avisa(x.faltaNombre); return $('#pasa').focus(); }
    const ya = !h.otra && s.cli.find(k => C.normal(k.n) === C.normal(n)), tel0 = h.tel; h.otra = false; const c = ya || C.ponCliente(s, n, h.tel), t = C.ahora(), q = C.servicio(s, h.srv);
    if (h.tel && !c.tel) c.tel = h.tel.replace(/\D/g, '');
    if (!C.historial(s, c.id).length) c.antes = { d: C.mas(t.d, -7 * h.sem), srv: [h.srv].filter(Boolean), dur: q?.dur || 60 };
    guarda(); pinta(); Object.assign(h, { n: '', tel: '', van: h.van + (ya ? 0 : 1), toc: false }); pintaHoja(); if (ya) avisa(x.yaEsta(ya.n), [x.esOtraPer, () => { if (hoja !== h) return; Object.assign(h, { n, tel: tel0, otra: true }); Q.pasaOk(); }], 9000); else if (aviso) olvidaAviso(); $('#pasa').focus();
  },
  contacto: async () => { const c = await N.contacto(); if (!c || !hoja) return; hoja.n = c.nombre; hoja.tel = c.tel; if (hoja.k === 'nueva') { const ya = s.cli.find(k => (k.tel && C.telWa(s, k.tel) === C.telWa(s, c.tel)) || C.normal(k.n) === C.normal(c.nombre)); hoja.c.cli = ''; if (ya) eligeCli(hoja, ya.id); } pintaHoja(); },
  devolvi: d => { const antes = structuredClone(s.dep); C.devuelveDep(s, d.c, C.ahora().d); guarda(); pinta(); pintaHoja(); avisa(x.antDevuelto, [x.deshacer, () => { s.dep = antes; guarda(); pinta(); if (hoja) pintaHoja(); }], 9000); }, noToca: () => { const c = C.cliente(s, hoja.id); c.no = !c.no; guarda(); pinta(); pintaHoja(); },
  borrarCli: () => {
    if (!hoja.seguro) { hoja.seguro = true; pintaHoja(); $('#hoja .cuerpo').scrollTop = 1e5; return; }
    const i = hoja.id, k = C.cliente(s, i), copia = l => structuredClone((l || []).filter(q => q.cli === i)), [cit, esp, dep] = [s.cit, s.esp, s.dep].map(copia), n0 = s.cli.length, marcaF = de(i); C.borraCli(s, i, C.ahora().d, x.dePaso);
    const paso1 = s.cli.length === n0 ? s.cli.at(-1).id : ''; F.basura(marcaF); guarda(); cierra(); pinta();
    avisaPila(x.borradoA(k.n), () => { const sin = l => (l || []).filter(q => !paso1 || q.cli !== paso1); s.cit = [...sin(s.cit), ...cit]; s.dep = [...sin(s.dep), ...dep]; s.esp = [...(s.esp || []), ...esp]; s.cli = [...s.cli.filter(q => q.id !== paso1), k]; F.basura(marcaF, false); guarda(); if (hoja) cierra(); pinta(); });
  },
  srvEd: d => { const q = C.servicio(s, d.v); abre('srvEd', { q: q ? { ...q, ...(!q.q && !q.cero && suele(q.id) && { q: suele(q.id) }) } : { n: '', dur: 60, q: 0, vuelve: 21, col: [...COLORES.keys()].find(i => !s.srv.some(q => !q.off && q.col === i)) ?? s.srv.length % 8 } }); }, col: d => { hoja.q.col = +d.v; pintaHoja(); },
  srvMin: d => { const h = hoja, q = C.servicio(s, d.v); abre('srvEd', { q: { ...q }, vuelve: h }); $('[data-m="q.dur"]').focus(); },
  srvOtro: () => { const h = hoja; asienta(h); const n = h.c.nota || ''; abre('srvEd', { q: { n: h.c.srv.length ? '' : n, dur: h.durMano && !h.c.srv.length ? +h.c.dur : 60, q: 0, vuelve: 0, col: [...COLORES.keys()].find(i => !s.srv.some(q => !q.off && q.col === i)) ?? s.srv.length % 8 }, vuelve: h }); if (!n || h.c.srv.length) $('[data-m="q.n"]').focus(); },
  srvOk: () => { const q = hoja.q; hoja.err = !q.n.trim() ? x.faltaNombre : +q.dur < 5 ? x.minMal : +q.dur > 720 ? x.minMax : hoja.menos ? x.sinMenos : ''; const neg = hoja.err === x.sinMenos; hoja.menos = false; if (hoja.err) { pintaHoja(); return $(`[data-m="${neg ? 'q.q' : q.n.trim() ? 'q.dur' : 'q.n'}"]`).focus(); } q.n = q.n.trim(); q.dur = Math.min(900, Math.max(5, Math.round(+q.dur) || 60)); q.q = Math.max(0, +q.q || 0); const v = C.servicio(s, q.id)?.q; if (v && v !== q.q) q.qa = v; q.vuelve = Math.min(365, Math.max(0, Math.round(+q.vuelve) || 0)); if (q.id) { const v1 = C.servicio(s, q.id), v0 = { ...v1 }, c0 = s.cit.map(c => [c, c.q]); if (['n', 'dur', 'q', 'vuelve'].some(k => (v1[k] || 0) !== (q[k] || 0)) || !v1.cero !== !q.cero) setTimeout(() => avisaPila([v1.n, v1.q || v1.cero ? mon(v1.q) : '', fDur(L, v1.dur)].filter(Boolean).join(', ') + ': ' + x.sinCambios1, () => { for (const k of Object.keys(v1)) delete v1[k]; Object.assign(v1, v0); for (const [c, p] of c0) if (p !== c.q && c.srv?.includes(v0.id) && c.e !== 'vino') c.q = p; guarda(); pinta(); if (hoja) pintaHoja(); }, null, () => [v0.n, v0.q || v0.cero ? mon(v0.q) : '', fDur(L, v0.dur)].filter(Boolean).join(', '))); Object.assign(v1, q); if (!q.cero) delete v1.cero; const t = C.ahora().d; for (const c of s.cit) if (C.sinP(c) && c.d >= t && c.e !== 'vino' && c.e !== 'falto' && c.srv.includes(q.id) && c.srv.every(i => C.servicio(s, i)?.q)) c.q = costo(c.srv); } else s.srv.push({ ...q, id: C.id(s) }); guarda(); pinta(); const b = hoja.vuelve; if (!b) return abre('servicios'); hoja = b; if (!b.c) { b.dur = dur(b.varios || [b.srv]); return pintaHoja(true); } if (C.normal(b.c.nota) === C.normal(q.n)) b.c.nota = ''; ponSrv(b, [...b.c.srv, s.srv.at(-1).id]); pintaHoja(true); $('.chips .si')?.scrollIntoView({ block: 'center' }); },
  srvNo: () => { const q = C.servicio(s, hoja.q.id); q.off = true; guarda(); pinta(); abre('servicios'); avisaPila(x.srvQuitado(q.n), () => { const z = C.servicio(s, q.id); if (z) delete z.off; guarda(); pinta(); if (hoja) pintaHoja(); }); },
  eqAbre: d => { hoja.ab = d.v; pintaHoja(); }, eqSrv: d => { const q = s.eq.find(z => z.id === d.c), l = new Set(q.no || []); l.has(d.v) ? l.delete(d.v) : l.add(d.v); if (s.srv.every(v => v.off || l.has(v.id))) return avisa(x.algoHace(q.n)); q.no = [...l]; if (!q.no.length) delete q.no; guarda(); pinta(); pintaHoja(); },
  eqListo: () => { const n = (hoja.n || '').trim(); if (n && !C.equipo(s).some(q => C.normal(q.n) === C.normal(n))) { sumaEq(n); hoja.n = ''; hoja.toc = false; guarda(); pinta(); } deja(); },
  eqOk: () => { const n = (hoja.n || '').trim(); if (!n || C.equipo(s).some(q => C.normal(q.n) === C.normal(n))) { avisa(n ? x.yaAtiende(n) : x.faltaNombre); return $('#eq').focus(); } sumaEq(n); hoja.n = ''; hoja.toc = false; guarda(); pinta(); pintaHoja(); $('#eq').focus(); },
  pegaEq: d => { sumaEq(d.v); guarda(); pinta(); $('#pegadas').innerHTML = pegadas(hoja); $('.accion').innerHTML = piePegar(hoja); },
  eqNo: d => { const q = s.eq.find(q => q.id === d.v), n = s.cit.filter(c => c.eq === q.id && c.d >= C.ahora().d).length; q.off = true; guarda(); pinta(); pintaHoja(); avisaPila(x.siguenEq(q.n, n), () => { const z = s.eq.find(v => v.id === q.id); if (z) delete z.off; guarda(); pinta(); if (hoja) pintaHoja(); }, null, () => q.n); },
  atiende: d => { const n = C.diaSem(d.v), j = [...(s.cfg.horas.find(q => q) || [540, 1080])], h = hoja; if (h?.k === 'nueva') asienta(h); s.cfg.horas[n] = j; guarda(); if (h) { delete h.salto; if (h.k === 'espacios') { h.desde = d.v; delete h.solo; } } pinta(); if (h) pintaHoja(); avisa(x.yaAtiendeDia(nomSem(L, n).toLowerCase(), fHora(L, j[0]), fHora(L, j[1] % 1440)), [x.deshacer, () => { s.cfg.horas[n] = null; guarda(); pinta(); if (hoja) pintaHoja(); }], 8000); },
  srvCual: d => { const h = hoja; asienta(h); h.grp = 1; h.c.nota = sinGrupo(h.c.nota, d.w); const q0 = h.c.q; ponSrv(h, [...h.c.srv, d.v]); if (h.precio) h.c.q = q0; pintaHoja(); },
  tarda: d => { const h = hoja, n = h.n; h.c.dur = +d.v; h.durMano = true; if (h.fr) h.fr.dur = 0; pintaHoja(); h.n = n; },
  masGente: () => { const h = hoja; asienta(h); abre('equipo', { vuelve: h }); },
  mandaCitas: d => { const v = hoja; abre('msj', { tipo: 'lista', ds: d.d ? [d.d] : Array.from({ length: 7 }, (_, i) => C.mas(v?.lun || C.lunes(dia), i)), ...(v && { vuelve: v, con: 1 }) }); },
  hoyMismo: () => { const h = hoja; asienta(h); h.c.d = C.ahora().d; h.c.h = null; delete h.salto; pintaHoja(); },
  diaT: d => { const n = +d.v, j = s.cfg.horas; if (j[n] && j.filter(q => q).length < 2) return; j[n] = j[n] ? null : [...j.find(q => q)]; pintaPortada(); $(`.diasT [data-v="${n}"]`).focus({ preventScroll: true }); },
  miHorario: () => { const h = hoja; asienta(h); s.cfg.horaVista = 1; guarda(); abre('horario', { vuelve: h }); }, todosDias: () => { const j = s.cfg.horas[hoja.dia], v0 = JSON.stringify(hoja.h0?.horas || s.cfg.horas), t = C.ahora().d; s.cfg.horas = s.cfg.horas.map(q => q && [...j]); hoja.j = {}; guarda(); pinta(); pintaHoja(); const m = s.cit.filter(c => c.cli && c.d >= t && c.e !== 'falto' && (c.h < j[0] || c.h + c.dur > j[1])).length; avisa(x.todosOk.replace(/\.$/, m ? '' : '.') + (m ? `. ${x.fueraDe(m)}` : ''), [x.deshacer, () => { s.cfg.horas = JSON.parse(v0); if (hoja?.k === 'horario') { hoja.j = {}; delete hoja.h0; } guarda(); pinta(); if (hoja) pintaHoja(); avisa(x.horasAntes); }], 9000); },
  comida: () => { sueltaAviso(); delete hoja.j?.c; if (s.cfg.comida) { s.cfg.comidaA = s.cfg.comida; s.cfg.comida = null; } else s.cfg.comida = s.cfg.comidaA || [780, 840]; guarda(); pinta(); pintaHoja(); avisaComida(); },
  fiesta: d => { s.cfg.fie = [...(s.cfg.fie || []), d.v]; guarda(); pinta(); pintaHoja(); },
  noDias: () => {
    const h = hoja, a = h.c.d, b = h.hasta > a ? h.hasta : a, l = s.cfg.no || [], va = Array.from({ length: Math.min(366, C.entre(a, b) + 1) }, (_, i) => C.mas(a, i)).filter(d => !l.includes(d)), n = va.reduce((k, d) => k + C.delDia(s, d).filter(c => c.cli).length, 0), mot = (h.c.txt || '').trim();
    s.cfg.no = [...l, ...va].sort(); if (mot) s.cfg.mot = { ...s.cfg.mot, ...Object.fromEntries(va.map(d => [d, mot])) }; guarda(); cierra(); ve(a);
    avisa(a === b ? n ? x.cerradoCon(fCorta(L, a), n) : x.cerradoOk(fCorta(L, a)) : x.cerradoVar(fCorta(L, a), fCorta(L, b), n), [x.deshacer, () => { s.cfg.no = (s.cfg.no || []).filter(d => !va.includes(d)); if (s.cfg.mot) for (const d of va) delete s.cfg.mot[d]; guarda(); pinta(); }], 9000);
  }, variosNo: () => { const h = borrador({ d: C.mas(C.ahora().d, 1) }); h.c.blk = 1; h.todo = 1; abre('nueva', h); }, todoDia: () => { asienta(hoja); hoja.todo = 1; hoja.err = ''; pintaHoja(); }, abreNo: d => { const va = d.v.split(','); s.cfg.no = s.cfg.no.filter(q => !va.includes(q)); guarda(); pinta(); pintaHoja(); avisa(x.diaReabre(`${fCorta(L, va[0])} – ${fCorta(L, va.at(-1))}`), [x.deshacer, () => { s.cfg.no = [...(s.cfg.no || []), ...va].sort(); guarda(); pinta(); if (hoja) pintaHoja(); }], 8000); }, deLinea: () => {
    const h = hoja, z = cierreDicho(h.n, h.base?.d || h.c.d); h.fr = null; h.base = null; h.n = ''; h.todo = 1; h.hasta = z.b; Object.assign(h.c, { d: z.a, h: null, blk: 1, txt: z.mot }); h.err = ''; pintaHoja();
  }, otrasHoras: () => { const h = hoja; asienta(h); h.fijo = false; h.linea = false; h.c.h = null; h.err = ''; pintaHoja(); $('#hoja .cuerpo').scrollTop = 0; }, noDia: d => { const l = s.cfg.no || [], ya = l.includes(d.v), n = C.delDia(s, d.v).filter(c => c.cli).length; s.cfg.no = ya ? l.filter(q => q !== d.v) : [...l, d.v].sort(); guarda(); if (hoja?.k === 'nueva' && !ya) cierra(); if (hoja?.k === 'espacios') delete hoja.solo; pinta(); pintaHoja(); if (ya) hoja?.k === 'horario' ? avisa(x.diaReabre(fCorta(L, d.v)), [x.deshacer, () => Q.noDia(d)], 8000) : olvidaAviso(); else avisa(n ? x.cerradoCon(fCorta(L, d.v), n) : x.cerradoOk(fCorta(L, d.v)), [x.deshacer, () => Q.noDia(d)], 8000); },
  precios: () => { if (!s.srv.some(q => !q.off && (q.q || suele(q.id)))) return hoja?.k === 'servicios' ? avisa(x.faltanPrecios) : (abre('servicios'), avisa(x.faltanPrecios)); abre('msj', { tipo: 'precios', ...(hoja && { vuelve: hoja }) }); },
  abre: d => { delete hoja.j?.[d.v]; const n = +d.v, v = s.cfg.antesH ||= {}, t = C.ahora().d; if (s.cfg.horas[n]) v[n] = s.cfg.horas[n]; s.cfg.horas[n] = s.cfg.horas[n] ? null : v[n] || [540, 1080]; guarda(); pinta(); pintaHoja(); const k = s.cfg.horas[n] ? 0 : s.cit.filter(c => c.cli && c.d >= t && C.diaSem(c.d) === n).length; if (k) avisa(x.quedan(k)); }, trato: d => { s.cfg.tono = d.v; guarda(); pintaHoja(); }, msjDef: d => { s.cfg.msj = d.v; guarda(); pintaHoja(); },
  antes: d => { s.cfg.antes = +d.v; guarda(); pintaHoja(); }, noche: d => { s.cfg.noche = +d.v; guarda(); pintaHoja(); }, permiso: async () => { const p = await N.permiso(true); N.programa(s); hoja?.k === 'avisos' ? revisaAvisos() : cierra(); if (p !== 'granted') avisa(x.avisosOff); }, exactos: async () => { await N.pideExactos(); revisaAvisos(); N.programa(s); },
  lang: d => { idioma(d.v); alIdioma(s); if (s.cfg.listo) guarda(); pinta(); pintaHoja(); },
  oficio: d => { const v = port.v; port = { ...port, toco: true, ofi: 1, v: !port.ofi ? [d.v] : v.includes(d.v) ? (v.length > 1 ? v.filter(q => q !== d.v) : v) : [...v, d.v] }; pintaPortada(); $(`.oficios [data-v=${d.v}]`).focus({ preventScroll: true }); },
  paso: () => paso(port.p + 1),
  otraVez: () => guarda(), reintenta: () => location.reload(), mandaRoto: () => A.mandaRoto(roto.crudo, x.rota),
  rescata: d => { pone(roto.l[+d.v].s); avisa(x.rescatada, [x.rotaVer, () => { s.cfg.listo = false; vista = 'rescate'; pintaRescate(); }], 15000); },
  deCero: () => { if (!roto.seguro) { roto.seguro = true; return pintaRescate(); } const v = s; s = C.nuevo(); s.rev = v.rev; s.sig = v.sig; idioma(L); port.p = 1; vista = 'portada'; pintaPortada(); },
  empezar: () => { if (!port.ofi) { port.pide = 1; pintaPortada(); return $('.oficios button').focus(); } s.cfg.pais = C.paisDe(); for (const o of port.v) for (const [k, m, v, col] of C.OFICIOS[o]) if (!s.srv.some(q => q.n === x.srv[k])) s.srv.push({ id: C.id(s), k, n: x.srv[k], dur: m, vuelve: v, col, q: 0 }); s.cfg.listo = true; guarda(); ve(C.ahora().d); },
  practica: () => { Q.ejemplo(); guia = 1; ve(C.mas(C.ahora().d, 1)); }, sinGuia: () => { guia = 0; pinta(); pintaHoja(); },
  ejemplo: () => { guia = 0; olvidaAviso(); borrados = []; const suya = s.cfg.listo && !s.cfg.demo && estrena() ? s : null; const n = s.cfg.negocio.trim(), g = s.sig, v = s.rev || 0; s = ejemplo(C.ahora().d, L, port.v[0]); if (n) s.cfg.negocio = n; s.sig = Math.max(s.sig, g); s.rev = v; s.cfg.demo = true; if (suya) s.suya = suya; guarda(); ve(C.ahora().d); },
  mio: d => { if (s.cfg.demo && !guia && !d?.v && s.cit.some(c => c.mia)) return abre('dejaEj'); guia = 0; if (hoja) cierra(); olvidaAviso(); borrados = []; for (const c of s.cli) F.borraDe(de(c.id)); const g = s.sig, v = s.rev; if (s.suya) { s = { ...s.suya, sig: g, rev: v }; s.cfg.lang = L; alIdioma(s); guarda(); return ve(C.ahora().d); } const n = port.toco ? s.cfg.negocio : ''; s = C.nuevo(); s.sig = g; s.rev = v; s.cfg.lang = L; s.cfg.negocio = n; port.p = 1; guarda(); pintaPortada(); },
  traer: () => { const i = document.createElement('input'); i.type = 'file'; i.id = 'archivo'; i.hidden = true; document.body.append(i); i.onchange = async () => { const o = i.files[0] && C.abre(await i.files[0].text()); i.remove(); abre('copia', o ? { otra: o } : { err: x.copiaMala }); }; i.click(); },
  verRota: d => abre('copia', { otra: hoja.rotas[+d.v] }), cancelaCopia: () => s.cfg.listo ? abre('copia') : cierra(), usaCopia: () => { olvidaAviso(); borrados = []; const antes = s.cfg.listo && !s.cfg.demo && !estrena() ? structuredClone(s) : null; pone(hoja.otra.s); avisa(x.recuperada, antes && [x.deshacer, () => pone(antes)], 12000); },
  mandaCopia: async () => { if (await A.mandaCopia(s, x.copiaTexto)) { s.cfg.fuera = C.ahora().d; guarda(); if (hoja?.k === 'copia') { if (!A.enTelefono) hoja.bajo = `silla-llena-${C.ahora().d}.json`; pintaHoja(); } } },
  aviso: d => { const [n, f] = aviso?.b[+d.v || 0] || [], p = borrados.at(-1); olvidaAviso(); f?.(); if (n !== x.deshacer && hoja?.k === 'msj' && !hoja.vuelve) hoja.des = p; },
};
/** Hora escogida: si está libre, se cierra la tabla y sigue el nombre; al mover, queda movida de una vez. */
/** Citas que ya están a la hora del almuerzo. */
function avisaComida() { const j = s.cfg.comida, t = C.ahora().d, l = j ? s.cit.filter(c => c.cli && c.d >= t && c.e !== 'falto' && c.h < j[1] && c.h + c.dur > j[0]).sort((p, q) => p.d < q.d ? -1 : 1) : []; if (l.length && hoja?.k === 'horario') avisa(`${x.comidaCon(l.length)}: ${l.slice(0, 2).map(c => `${pila(quien(c))}, ${fCorta(L, c.d)}`).join('; ')}${l.length > 2 ? '…' : ''}`); }
/** Al quitar «vino» o «no llegó», regresa «confirmada» o «avisada» si así estaba. */
function ponE(c, v) { borrados = borrados.filter(q => !(q.est && q.ver === c.id)); if (/^(vino|falto)$/.test(v)) { if (/^(ok|aviso)$/.test(c.e)) c.eA = c.e; c.e = v; } else { c.e = v || c.eA || ''; delete c.eA; } }
function ponHora() { const h = hoja, mal = choques(h.c).length; h.err = ''; if (h.k === 'mover') return mal ? pintaHoja() : hazMueve(); h.fijo = true; pintaHoja(); if (h.fijo) $('#hoja .cuerpo').scrollTop = 0; }
function hazMueve() {
  const { d, h, eq } = hoja.c, c = s.cit.find(q => q.id === hoja.id); if (!c) return yaNo(); const antes = { ...c }; if (d === c.d && h === c.h && eq === c.eq) return cierra();
  const n = C.guardaCita(s, { ...c, d, h, ...(eq && { eq }) }); guarda(); cierra(); N.toque(); vista === 'semana' && C.lunes(d) === C.lunes(dia) ? pinta() : ve(d); document.querySelector(`[data-c="${n.id}"]`)?.scrollIntoView({ block: 'center' });
  avisaPila([`${quien(n)}: ${fCorta(L, d)}, ${fHora(L, h)}`, n.cli && noHace(n), afuera(n) ? x.fuera : tarda1(n)].filter(Boolean).join('. '), () => { const z = s.cit.find(q => q.id === antes.id); if (!z) return yaNo(); C.guardaCita(s, { ...z, d: antes.d, h: antes.h, ...(antes.eq && { eq: antes.eq }) }); s.cit.find(q => q.id === antes.id).e = antes.e; guarda(); ve(antes.d); }, C.fechaLocal(d, h) > new Date() && [x.avisarCambio, () => abre('msj', { tipo: 'cambio', cit: n, cli: n.cli })], antes.id);
}
async function revisaAvisos() { if (!N.hayAvisos) return; const p = await N.permiso(), l = p === 'granted' && !await N.exactos(); if (hoja?.k === 'avisos') { hoja.perm = p; hoja.lento = l; pintaHoja(); } }

/* Guardar al salir de una casilla puede mover la pantalla: se espera a que termine el toque que la hizo salir, para que ese toque no se pierda. */
let abajo = false, cola = [];
const luego = f => { abajo ? cola.push(f) : setTimeout(f); }, vacia = () => { abajo = false; setTimeout(() => { for (const f of cola.splice(0)) f(); }, 20); };
addEventListener('pointerdown', () => { abajo = true; }, true); addEventListener('pointerup', vacia, true); addEventListener('pointercancel', vacia, true);
/* Con teclado, una hora se escribe número por número: se usa cuando la persona termina, no en el primero. El reloj del teléfono la da completa. */
const DEDO = matchMedia('(pointer: coarse)'); let porUsar = null, relojUsar = 0;
const usa = () => { clearTimeout(relojUsar); const f = porUsar; porUsar = null; f?.(); }, alTerminar = f => { clearTimeout(relojUsar); porUsar = f; DEDO.matches ? usa() : relojUsar = setTimeout(usa, 900); };
document.addEventListener('focusout', () => { if (porUsar) luego(usa); });
/** Pinta de nuevo la hoja sin quitarle la casilla a quien ya está escribiendo en otra. */
const refresca = h => luego(() => { if (hoja !== h) return; const a = document.activeElement; if (/^(INPUT|TEXTAREA|SELECT)$/.test(a?.tagName) && $('#hoja').contains(a)) { const q = H[h.k](h), k = $('#hoja .cabeza .cara'); $('#ht').textContent = q.t; if (k && q.cara) k.outerHTML = cara(q.cara, 'grande', q.col); a.addEventListener('blur', () => refresca(h), { once: true }); } else pintaHoja(); });

document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b || !b.dataset.a || ev.detail > 1 && ev.timeStamp - cerro < 500 || ev.timeStamp - ido[0] < 400 && ev.clientY > ido[1] && ev.clientY < ido[2]) return; // el segundo toque de un doble toque no abre lo que quedó debajo
  if (b.tagName === 'SUMMARY') ev.preventDefault(); const h = hoja; Q[b.dataset.a]?.(b.dataset, ev); if (h?.k !== hoja?.k || /^(aviso|estado)$/.test(b.dataset.a)) cerro = ev.timeStamp; marcaAtras(); });
document.addEventListener('input', ev => {
  const i = ev.target; if (i.id === 'busca') { filtro = i.value; const p = i.selectionStart; pintaGente(); const n = $('#busca'); n.focus(); try { n.setSelectionRange(p, p); } catch { /* algunos teclados */ } return; }
  if (i.dataset.j) {
    if (!i.value) return; hoja.h0 ||= JSON.parse(JSON.stringify({ horas: s.cfg.horas, comida: s.cfg.comida })); const [n, k] = i.dataset.j.split(','), com = n === 'c', j = (hoja.j ||= {})[n] ||= [...(com ? s.cfg.comida : s.cfg.horas[n])]; j[k] = C.deHhmm(i.value) || (+k ? 1440 : 0);
    if (j[1] > j[0]) { if (com) s.cfg.comida = [...j]; else { s.cfg.horas[n] = [...j]; hoja.dia = +n; } guarda(); pinta(); }
    $('#horaMal').hidden = !malas(hoja); $('#horaMal').textContent = hoja.j.c && hoja.j.c[1] <= hoja.j.c[0] ? x.comidaMal : x.horaMal; $('#todosD').innerHTML = todosD(hoja); clearTimeout(relojHora);
    if (com && j[1] > j[0]) relojHora = setTimeout(avisaComida, 900);
    if (!com && j[1] > j[0]) relojHora = setTimeout(() => { const t = C.ahora().d, m = s.cit.filter(c => c.cli && c.d >= t && C.diaSem(c.d) === +n && (c.h < j[0] || c.h + c.dur > j[1])).length; if (m && hoja?.k === 'horario') { const ya = aviso && $('#aviso').className === 'si' && Date.now() - aviso.en < 1500; avisa(ya ? `${aviso.t}. ${x.fueraDe(m)}` : x.fueraDe(m), ya ? aviso.b : null); } }, 900);
    return;
  }
  if (i.dataset.eq) { if (i.value.trim()) { s.eq.find(q => q.id === i.dataset.eq).n = i.value.trim(); guarda(); pinta(); } return; }
  const m = i.dataset.m; if (m === 'letrero') { s.cfg.negocio = i.value; i.style = letra(i.value || x.letrero); return; } if (!m || !hoja) return;
  if (m === 'n') { hoja.n = i.value; if (!hoja.c) return; const id = hoja.c.cli; hoja.c.cli = ''; if (!hoja.c.id || id) { const v = JSON.stringify([hoja.c.d, hoja.c.h]); sigueFrase(hoja); if (JSON.stringify([hoja.c.d, hoja.c.h]) !== v) ponCuando(hoja); $('#sug').innerHTML = sugeridos(hoja); hoja.err = ''; $('.accion').innerHTML = pieNueva(hoja); for (const q of document.querySelectorAll('#hoja [data-a=srv]')) { const si = comoQueda(hoja).c.srv.includes(q.dataset.v); q.classList.toggle('si', si); q.setAttribute('aria-pressed', si); } for (const q of document.querySelectorAll('#hoja [data-a=cEq]')) { const si = (comoQueda(hoja).c.eq || '') === q.dataset.v; q.classList.toggle('si', si); q.setAttribute('aria-pressed', si); } const pq = $('#hoja [data-m="c.q"]'); if (pq) { const c = comoQueda(hoja).c; pq.value = escrito(c); pq.closest('.precio').hidden = !c.srv.length && !c.id; } if ($('#tarda')) $('#tarda').textContent = fDur(L, comoQueda(hoja).c.dur); alaVista(); if (guia) { $('#hoja .guia').outerHTML = guiaHTML(); senala(); } } return; }
  if (m === 'txt' && hoja.k === 'pegar') { hoja.txt = i.value; $('#pegadas').innerHTML = pegadas(hoja); $('.accion').innerHTML = piePegar(hoja); return; }
  if (m === 'hora') { const h = C.deHhmm(i.value); if (h != null) { asienta(hoja); hoja.c.h = h; } return; }
  if (m.startsWith('c.')) asienta(hoja); if (!/^(p|cfg)\./.test(m)) hoja.toc = true; if (m === 'c.q') hoja.precio = !!i.value.trim(); if (m === 'c.dur') { hoja.durMano = true; if ($('#tarda')) $('#tarda').textContent = +i.value ? fDur(L, +i.value) : ''; }
  if (m === 'noDia') { const v = i.value; if (v) alTerminar(() => { if (v >= C.ahora().d && !s.cfg.no?.includes(v)) Q.noDia({ v }); }); return; }
  if (m === 'hasta') { const v = i.value, h = hoja; alTerminar(() => { if (hoja === h && h.hasta !== v) { h.hasta = v; pintaHoja(); } }); return; }
  if (m === 'c.d') { const v = i.value, h = hoja; if (v) alTerminar(() => { if (hoja === h && Math.abs(C.entre(C.ahora().d, v)) < 1100) Q.cDia({ v }); }); return; }
  const [a, b] = m.split('.'), o = a === 'cfg' ? s.cfg : b ? hoja[a] : hoja; if (b === 'q') { if (/\d/.test(i.value) && !C.plata(i.value)) o.cero = 1; else delete o.cero; } o[b || a] = b === 'tel' ? i.value.replace(/[^\d+ -]/g, '') : 'plata' in i.dataset ? C.plata(i.value) : i.type === 'number' ? Math.max(0, +i.value || 0) : i.value;
  if (hoja.k === 'nueva' && !hoja.todo && (a === 'c' || a === 'tel')) { hoja.err = ''; $('.accion').innerHTML = pieNueva(hoja); }
});
document.addEventListener('change', ev => { const m = ev.target.dataset?.m; if (ev.target.dataset?.eq && !ev.target.value.trim()) { ev.target.value = s.eq.find(q => q.id === ev.target.dataset.eq).n; return avisa(x.faltaNombre); }
  if (ev.target.dataset?.hd) { s.cfg.horas = s.cfg.horas.map(q => { if (q) { q[+ev.target.dataset.hd] = +ev.target.value; if (q[1] <= q[0]) q[1] = Math.min(1440, q[0] + 180); } return q; }); pintaPortada(); return $(`[data-hd="${ev.target.dataset.hd}"]`).focus({ preventScroll: true }); }
  if (ev.target.dataset?.eq) { const q = s.eq.find(z => z.id === ev.target.dataset.eq); if (C.equipo(s).some(z => z !== q && C.normal(z.n) === C.normal(q.n))) { avisa(x.yaAtiende(q.n)); q.n = ev.target.value = ev.target.defaultValue; guarda(); pinta(); } else if (q.n !== ev.target.defaultValue) { const v0 = ev.target.defaultValue; ev.target.defaultValue = q.n; luego(() => avisaPila(x.eqCambio(v0, q.n), () => { q.n = v0; guarda(); pinta(); if (hoja) pintaHoja(); }, null, () => v0)); } return; }
  if ('plata' in (ev.target.dataset || {}) && /^\s*[-–−]/.test(ev.target.value)) { ev.target.value = ev.target.defaultValue; ev.target.dispatchEvent(new Event('input', { bubbles: true })); if (hoja) hoja.menos = true; return avisa(x.sinMenos); }
  if (m === 'cobro' && hoja?.id) {
  const c = s.cit.find(q => q.id === hoja.id), t = ev.target.value, v = C.plata(t), h = hoja; if (!c || !/\d/.test(t) || v === (c.q || 0) && !C.sinP(c)) return refresca(h);
  const a = { q: c.q, cero: c.cero, e: c.e }; c.q = v; if (v) delete c.cero; else c.cero = 1; c.e = 'vino'; h.cobre = Date.now(); guarda();
  luego(() => { pinta(); avisaPila(`${quien(c)}: ${mon(v)}`, () => { const z = s.cit.find(q => q.id === c.id); if (z) { Object.assign(z, a); if (!a.cero) delete z.cero; } guarda(); pinta(); if (hoja) pintaHoja(); }, null, () => `${quien(c)}, ${a.q ? mon(a.q) : x.sinPrecio1.toLowerCase()}`); }); refresca(h);
  return; } if (m === 'hora' && hoja?.c?.h != null) { const h = hoja; alTerminar(() => { if (hoja === h && !h.fijo && h.c.h != null) ponHora(); }); } if (/^(p|cfg)\./.test(m || '')) { if (m === 'p.n' && !hoja.p.n.trim()) { hoja.p.n = ev.target.value = ev.target.defaultValue; avisa(x.faltaNombre); } if (hoja.p) { hoja.p.n = hoja.p.n.trim(); hoja.p.tel = hoja.p.tel.replace(/\D/g, ''); if (hoja.p.paso && m === 'p.n' && C.normal(hoja.p.n) !== C.normal(ev.target.defaultValue)) { delete hoja.p.paso; delete hoja.p.no; } } guarda(); luego(pinta); if (m !== 'p.nota') refresca(hoja); const p = hoja.p, a = ev.target.defaultValue; if (m === 'p.n' && p && p.n !== a) { ev.target.defaultValue = p.n; const otra = s.cli.find(q => q !== p && C.normal(q.n) === C.normal(p.n)); luego(() => avisaPila(otra ? x.yaHayCli(p.n) : `${a} → ${p.n}`, () => { p.n = a; guarda(); pinta(); if (hoja) pintaHoja(); }, otra && [x.juntar, () => junta(p.id, otra.id)], () => a)); } } });
document.addEventListener('keydown', ev => {
  const escribe = /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName), n = { ArrowLeft: -1, ArrowRight: 1, PageUp: -7, PageDown: 7 }[ev.key];
  if (ev.key === 'Enter' && porUsar) usa(); if (ev.key === 'Enter' && ev.target.dataset?.m === 'cobro') ev.target.blur();
  if (ev.key === 'Escape' && arr?.va) { suelta(); document.querySelector('.semana .cae')?.classList.remove('cae'); return pinta(); }
  if (ev.key === 'Escape' && hoja) return regresa();
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z' && !escribe) { const f = aviso?.b.find(([q]) => q === x.deshacer)?.[1]; if (f) { ev.preventDefault(); olvidaAviso(); f(); } return; }
  if (n && !escribe && !arr && !ev.altKey && !ev.ctrlKey && !ev.metaKey) { // las flechas pasan de día, de semana o de mes
    if (hoja?.k === 'mes') { ev.preventDefault(); return Q.mesA({ v: Math.sign(n) }); } if (hoja) return;
    if (vista === 'dia') { ev.preventDefault(); sueltaAviso(); return ve(C.mas(dia, n)); } if (vista === 'semana') { ev.preventDefault(); return Q.semA({ v: Math.sign(n) * 7 }); }
  } if (ev.key === 'Enter' && ev.target.id === 'pasa') { ev.preventDefault(); Q.pasaOk(); } if (ev.key === 'Enter' && ev.target.id === 'eq') { ev.preventDefault(); Q.eqOk(); } if (ev.key === 'Enter' && ev.target.id === 'frase1') { ev.preventDefault(); Q.frase1(); } if (ev.key === 'Enter' && (ev.target.id === 'nom' || ev.target.dataset.m === 'letrero')) { ev.preventDefault(); const l = [...document.querySelectorAll('.accion [data-a=guardar]')].sort((a, b) => (a.dataset.n || 0) - (b.dataset.n || 0)); l[0] && hoja?.fr?.h != null && (hoja.cualV === hoja.n || !$('.accion .cuales [data-a=srvCual]') || (hoja.cualV = hoja.n, false)) && l[0].dataset.v !== 'encima' && l.length < 3 ? l[0].click() : ev.target.blur(); } });

/* Mantener apretada una cita la levanta para moverla de hora o de persona; desde el borde de abajo, la alarga o la acorta. Con ratón no hay que esperar: basta arrastrar */
let arr = null; const suelta = () => { clearTimeout(arr?.r); arr?.b.classList.remove('alzada', 'estira'); $('#rueda')?.classList.remove('moviendo'); arr = null; };
function alza() { if (!arr) return; arr.va = true; tx = null; arr.b.classList.add('alzada'); arr.b.classList.toggle('estira', arr.estira); $('#rueda').classList.add('moviendo'); N.toque(); corre(); }
function agarra(ev, x0, y0) {
  const b = ev.target.closest('.cita:not(.ayer)'), sem = vista === 'semana' && !ev.touches && !!document.querySelector('.rej'), c = b && (vista === 'dia' || sem) && s.cit.find(q => q.id === b.dataset.c); if (!c || hoja || c.e === 'falto') return suelta();
  const abajo = b.getBoundingClientRect().bottom - y0; arr = { b, c, sem, alto: b.offsetHeight, x: x0, y: y0, fx: x0, fy: y0, s0: $('#rueda').scrollTop, estira: !sem && abajo < Math.min(ev.touches ? 28 : 12, b.offsetHeight * .36) };
}
document.addEventListener('touchstart', ev => { if (ev.touches.length > 1) return suelta(); agarra(ev, ev.touches[0].clientX, ev.touches[0].clientY); if (arr) arr.r = setTimeout(alza, 380); }, { passive: true });
document.addEventListener('touchmove', ev => {
  if (!arr) return; const t = ev.touches[0]; if (!arr.va) { if (Math.hypot(t.clientX - arr.x, t.clientY - arr.y) > 9) suelta(); return; }
  ev.preventDefault(); arr.fx = t.clientX; arr.fy = t.clientY; lleva();
}, { passive: false });
let sinClic = 0; document.addEventListener('mousedown', ev => { if (!ev.button && !arr) { agarra(ev, ev.clientX, ev.clientY); if (arr) arr.raton = true; } });
document.addEventListener('mousemove', ev => { if (!arr?.raton) return; if (!ev.buttons) { suelta(); return pinta(); } if (!arr.va) { if (Math.hypot(ev.clientX - arr.x, ev.clientY - arr.y) < 6) return; alza(); } ev.preventDefault(); arr.fx = ev.clientX; arr.fy = ev.clientY; lleva(); });
document.addEventListener('mouseup', ev => { if (!arr?.raton) return; if (arr.va) sinClic = ev.timeStamp; deja1(ev); });
document.addEventListener('click', ev => { if (sinClic && ev.timeStamp - sinClic < 80) { ev.stopPropagation(); ev.preventDefault(); } sinClic = 0; }, true);
// Cerca del borde la lista corre sola, más rápido cuanto más cerca está el dedo (como dragScroll de vkurko/calendar)
function corre() {
  if (!arr?.va) return; const rd = $('#rueda'), q = rd.getBoundingClientRect(), a = q.top + 50 - arr.fy, z = arr.fy - q.bottom + 50, v = arr.dd ? 0 : a > 0 ? -Math.min(10, a / 3) : z > 0 ? Math.min(10, z / 3) : 0;
  if (v && Math.abs(arr.fy - arr.y) > 9) { const s0 = rd.scrollTop; rd.scrollTop += v; if (rd.scrollTop !== s0) lleva(); }
  requestAnimationFrame(corre);
}
const encima = (c, m) => C.choca(s, { ...c, ...m }).some(q => !q.com);
function lleva() {
  const { b, c } = arr, rd = $('#rueda'), g = C.columnas(s, dia), dy = arr.fy - arr.y + rd.scrollTop - arr.s0;
  if (arr.estira) {
    const dur = Math.max(15, Math.min(Math.max(1440, c.h + c.dur), Math.round((c.h + c.dur + dy / PX) / 15) * 15) - c.h); if (dur === arr.dur) return;
    arr.dur = dur; b.style.height = Math.max(dur * PX, 22) - 2 + 'px'; b.querySelector('span').textContent = `${fHora(L, c.h)} – ${fHora(L, c.h + dur)}`; b.classList.toggle('mal', dur > c.dur && encima(c, { dur })); return;
  }
  const tira = arr.sem ? null : [...document.querySelectorAll('.semana button')].find(q => { const r = q.getBoundingClientRect(); return arr.fx >= r.left && arr.fx < r.right && arr.fy >= r.top - 6 && arr.fy < r.bottom + 6; });
  document.querySelector('.semana .cae')?.classList.remove('cae'); arr.dd = tira && tira.dataset.d !== c.d ? tira.dataset.d : '';
  if (arr.dd) { tira.classList.add('cae'); arr.h = c.h; b.style.transform = ''; b.querySelector('span').textContent = `${fCorta(L, arr.dd)}, ${fHora(L, c.h)}`; b.classList.toggle('mal', encima(c, { d: arr.dd })); return; }
  const h = Math.min(Math.max(1440 - c.dur, c.h), Math.max(0, Math.round((c.h + dy / PX) / 15) * 15));
  if (arr.sem) {
    const r = document.querySelector('.rej .cols').getBoundingClientRect(), w = r.width / 7, k = Math.min(6, Math.max(0, Math.floor((arr.fx - r.left) / w))), lun = C.lunes(dia), d = C.mas(lun, k), z = b.querySelector('span');
    if (h !== arr.h || d !== arr.d) { arr.h = h; arr.d = d; b.style.transform = `translate(${(k - C.entre(lun, c.d)) * w}px, ${(h - c.h) * PX}px)`; if (z) z.textContent = fHora(L, h); } return b.classList.toggle('mal', encima(c, { h, d }));
  }
  if (g.length && c.eq) { const q = $('.dia').getBoundingClientRect(), w = q.width - 58, k = Math.min(g.length - 1, Math.max(0, Math.floor((arr.fx - q.left - 58) / w * g.length))); if (g[k].off) return; arr.eq = g[k].id; b.style.setProperty('--x', k / g.length); b.style.setProperty('--w', 1 / g.length); }
  if (h !== arr.h) { arr.h = h; b.style.transform = `translateY(${(h - c.h) * PX}px)`; b.querySelector('span').textContent = fHora(L, h); }
  b.classList.toggle('mal', encima(c, { h, eq: arr.eq || c.eq }));
}
document.addEventListener('touchend', ev => deja1(ev), { passive: false });
function deja1(ev) {
  const a = arr; if (!a) return; suelta(); document.querySelector('.semana .cae')?.classList.remove('cae'); if (!a.va) return; if (ev.cancelable) ev.preventDefault(); const c = a.c, h = a.h ?? c.h, d = a.dd || a.d || c.d, eq = a.eq || c.eq, dur = a.dur ?? c.dur;
  if (d === c.d && h === c.h && eq === c.eq && dur === c.dur) return pinta();
  if (!(a.estira && dur < c.dur) && encima(c, { d, h, eq, dur })) { pinta(); return avisa(x.noCabe); }
  const antes = { ...c }, n = { ...c, d, h, dur, ...(eq && { eq }) }, atras = () => { const z = s.cit.find(q => q.id === antes.id); if (!z) return yaNo(); C.guardaCita(s, { ...z, d: antes.d, h: antes.h, dur: antes.dur, ...(antes.eq && { eq: antes.eq }) }).e = antes.e; guarda(); pinta(); }; C.guardaCita(s, n); guarda(); N.toque(); pinta();
  avisaPila(`${n.cli ? quien(n) : n.txt || x.bloqueo}: ${a.estira ? fDur(L, dur) : `${d === antes.d ? '' : fCorta(L, d) + ', '}${fHora(L, h)}${n.eq !== antes.eq ? `, ${s.eq.find(q => q.id === n.eq)?.n || ''}` : ''}`}${afuera(n) && !a.estira ? `. ${C.jornada(s, d) ? x.fuera : x.cierraDia}` : ''}${n.cli && n.eq !== antes.eq && noHace(n) ? `. ${noHace(n)}` : ''}`, atras, (h !== antes.h || d !== antes.d) && C.fechaLocal(n.d, h) > new Date() && n.cli && [x.avisarCambio, () => abre('msj', { tipo: 'cambio', cit: n, cli: n.cli })], antes.id);
}
document.addEventListener('touchcancel', () => { if (arr) { suelta(); pinta(); } });
document.addEventListener('contextmenu', ev => { if (ev.target.closest('.cita')) ev.preventDefault(); });

/* Bajar una hoja con el dedo la cierra. Reglas de Vaul: vale desde cualquier parte si el contenido está arriba del todo, cierra al pasar un cuarto de su alto o con un tirón, el fondo se aclara con el dedo y hacia arriba opone resistencia. */
let ty = null; const HJ = $('#hoja');
HJ.addEventListener('touchstart', ev => {
  ty = null; const v = ev.target.closest('.papel'); if (!v || !hoja || ev.touches.length > 1 || ev.target.closest('input, textarea, select')) return;
  ty = { v, y: ev.touches[0].clientY, x: ev.touches[0].clientX, t: ev.timeStamp, d: 0, cab: !!ev.target.closest('.cabeza'), libre: v.querySelector('.cuerpo').scrollTop <= 0 };
}, { passive: true });
HJ.addEventListener('touchmove', ev => {
  if (!ty) return; const { v } = ty, d = ev.touches[0].clientY - ty.y;
  if (!ty.va) { const dx = Math.abs(ev.touches[0].clientX - ty.x); if (Math.max(Math.abs(d), dx) < 6) return; if (dx > Math.abs(d) || !ty.cab && (d < 0 || !ty.libre)) { ty = null; return; } ty.va = true; v.style.transition = 'none'; v.classList.remove('sube'); }
  if (ev.cancelable) ev.preventDefault(); ty.d = d; v.style.transform = `translateY(${d > 0 ? d : Math.min(0, -8 * (Math.log(1 - d) - 2))}px)`; v.previousElementSibling.style.opacity = 1 - Math.max(0, d) / v.offsetHeight;
}, { passive: false });
const sueltaHoja = ev => {
  if (!ty?.va) { ty = null; return; } const { v, d, t } = ty, ve0 = v.previousElementSibling; ty = null; v.style.transition = '';
  if (ev.type === 'touchend' && (d > v.offsetHeight / 4 || d > 24 && d / (ev.timeStamp - t) > .4)) { v.style.setProperty('--d', d + 'px'); ve0.style.setProperty('--o', ve0.style.opacity); deja(); } else { v.style.transform = ''; ve0.style.opacity = ''; }
};
HJ.addEventListener('touchend', sueltaHoja); HJ.addEventListener('touchcancel', sueltaHoja);

/* Deslizar cambia de día */
// Al correr las columnas de lado, las horas y la barra de abajo se quedan
document.addEventListener('scroll', ev => { if (ev.target.id === 'rueda') ev.target.style.setProperty('--sx', ev.target.scrollLeft + 'px'); }, true);
// La rueda del ratón corre los días de la tira hacia los lados
document.addEventListener('wheel', ev => { const v = ev.target.closest?.('.dias'); if (v && !ev.ctrlKey && Math.abs(ev.deltaY) > Math.abs(ev.deltaX)) { ev.preventDefault(); v.scrollLeft += ev.deltaY; } }, { passive: false });
let tx = null; document.addEventListener('touchstart', ev => { tx = !hoja && !(ev.target.closest('.dia, .nombres') && $('#rueda').scrollWidth > $('#rueda').clientWidth + 4) && vista !== 'gente' && vista !== 'rescate' && ev.touches.length === 1 ? [ev.touches[0].clientX, ev.touches[0].clientY, !!ev.target.closest('.semana')] : null; }, { passive: true });
document.addEventListener('touchend', ev => { if (!tx) return; const dx = ev.changedTouches[0].clientX - tx[0], dy = ev.changedTouches[0].clientY - tx[1]; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) vista === 'portada' ? paso(port.p + (dx < 0 ? 1 : -1)) : vista === 'semana' ? Q.semA({ v: dx < 0 ? 7 : -7 }) : ve(C.mas(dia, (dx < 0 ? 1 : -1) * (tx[2] ? 7 : 1))); tx = null; }, { passive: true });

/** El botón de atrás del teléfono: cierra la hoja, o vuelve a hoy. Falso si ya no hay a dónde volver. */
const hayAtras = () => hoja || vista === 'portada' && port.p || vista !== 'portada' && vista !== 'rescate' && (vista !== 'dia' || dia !== C.ahora().d);
function atras() { if (!hayAtras()) return false; if (hoja) { document.activeElement?.blur?.(); regresa(); } else if (vista === 'portada') paso(port.p - 1); else ve(vista !== 'dia' ? dia : C.ahora().d); return true; }
/** En el navegador hace falta un lugar en el historial para que «atrás» no se salga de la agenda. */
let enWeb = false, puesta = false;
function marcaAtras() { if (enWeb && !puesta && hayAtras()) try { history.pushState({ silla: 1 }, ''); puesta = true; } catch { /* sin permiso para usar el historial */ } }

let ultimo = '', salio = Date.now();
setInterval(() => { const t = C.ahora(); if (hoja || vista !== 'dia') return; if (ultimo && ultimo !== t.d && dia === ultimo) dia = t.d; ultimo = t.d; pinta(); }, 60000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { suelta1(); salio = Date.now(); A.alSalir(); } else if (vista !== 'rescate') { const t = C.ahora().d; if (!hoja && vista !== 'portada' && ((ultimo && ultimo !== t) || Date.now() - salio > 12e5)) ve(t); ultimo = t; if (!s.cfg.demo) N.programa(s); } });

(async () => {
  const r = await A.carga(); s = r.s; const n = (navigator.language || 'es').slice(0, 2); idioma(s.cfg.lang || r.leido?.[0]?.s.cfg.lang || r.lang || (T[n] ? n : 'es')); dia = ultimo = C.ahora().d; if (r.estado === 'danada') { roto = r; await pintaRescate(); } else s.cfg.listo ? ve(dia) : pintaPortada();
  if (r.estado === 'recuperada') avisa(x.recuperoSola, null, 9000);
  const App = globalThis.Capacitor?.isNativePlatform?.() && globalThis.Capacitor.registerPlugin('App');
  if (App) App.addListener('backButton', () => { atras() || App.minimizeApp(); });
  else { enWeb = true; puesta = !!history.state?.silla; addEventListener('popstate', () => { puesta = false; if (atras()) marcaAtras(); else history.back(); }); }
  N.alTocar(d => { if (vista === 'rescate') return; cierra(); ve(d.dia || C.ahora().d); if (d.avisar) abre('avisar', { d: d.dia }); });
  // Otra pestaña guardó: seguir desde lo último para no pisarlo
  addEventListener('storage', async ev => { if (!/^silla-[ab]$/.test(ev.key || '')) return; const o = await A.carga(); if ((o.s.rev || 0) <= (s.rev || 0)) return; s = o.s; if (vista === 'rescate') vista = 'dia'; if (hoja && !hoja.c) cierra(); idioma(s.cfg.lang || L); if (vista !== 'portada') pinta(); else if (s.cfg.listo) ve(C.ahora().d); });
  F.vacia(); A.miraCopia(); if (!s.cfg.demo && vista !== 'rescate') N.programa(s);
  if (!A.enTelefono && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
