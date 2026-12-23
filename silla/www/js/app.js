import * as C from './core.js';
import { T, fDia, fMes, fCorta, fLarga, fHora, fHoras, fDur, fMon, inicial, nomSem, nomSrv, mensaje, idiomaCli } from './textos.js';
import * as A from './almacen.js';
import * as N from './avisos.js';
import * as F from './fotos.js';
import { I } from './iconos.js';
import { portada, trazo } from './portada.js';

/* Esmaltes: [fondo, texto] */
export const COLORES = [['#F2643F', '#1B181A'], ['#F1C3BC', '#1B181A'], ['#4B2A24', '#fff'], ['#DCC3AC', '#1B181A'], ['#26314F', '#fff'], ['#93AABA', '#1B181A'], ['#55603F', '#fff'], ['#DDA63A', '#1B181A']];
const MIT = 'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.';
const PX = 1.5, $ = q => document.querySelector(q);
let recien = '', s, L = 'es', x = T.es, dia, vista = 'dia', hoja = null, aviso = null, filtro = '', relojAviso = 0;

const e = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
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
const quien = c => C.cliente(s, c.cli)?.n || '';

async function guarda() {
  try { await A.guarda(s); } catch { avisa(x.noGuarda, null, 9000); }
  N.programa(s);
}
function idioma(l) { L = T[l] ? l : 'es'; x = T[L]; s.cfg.lang = L; document.documentElement.lang = L; }

/* ---------- Primera vez ---------- */
// El nombre del salón va como letrero: tan grande como quepa
const letra = t => { const n = [...t].reduce((a, c) => a + (c > '\u1100' ? 1 : /[A-ZÁÉÍÓÚÑMWmw]/.test(c) ? .72 : /[ iljtf.,']/.test(c) ? .3 : .56), 0); return `font-size:min(${(82 / Math.max(n, 2.2)).toFixed(1)}vw,42px)`; };
let port = { v: ['unas'], toco: false, p: 0 };
// Tres pantallas, solo hasta abrir la agenda: qué es, para qué sirve, y el nombre y los servicios del salón
function pintaPortada() {
  const { p, v } = port, h = C.ahora().d; vista = 'portada';
  $('#app').innerHTML = `<section class="portada p${p}"><nav>${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([k, n]) => `<button data-a="lang" data-v="${k}" aria-pressed="${L === k}">${n}</button>`).join('')}</nav>
    <h1 tabindex="-1">${x.intro[p][0]}</h1><p class="sub">${x.intro[p][1]}</p>
    ${p === 0 ? portada(L, v, COLORES) : p === 1 ? `<div class="charla"><p>${x.pregunta}</p><p>${e(mensaje(s, 'espacios', { dias: [[C.mas(h, 1), [600, 870]], [C.mas(h, 2), [540, 960]]] }, L)).replace(/\n/g, '<br>')}</p></div>` : `
    <label class="letrero"><svg viewBox="0 0 360 76" preserveAspectRatio="none" aria-hidden="true">${trazo(338, 72, 3, '#fff')}</svg><input data-m="letrero" value="${e(s.cfg.negocio)}" placeholder="${x.letrero}" aria-label="${x.negocio}" maxlength="40" autocomplete="organization" autocapitalize="words" enterkeyhint="done" style="${letra(s.cfg.negocio || x.letrero)}"></label>
    <div class="oficios" role="group" aria-labelledby="of"><h2 id="of">${x.oficio}</h2>${Object.keys(C.OFICIOS).map(o => `<button data-a="oficio" data-v="${o}" aria-pressed="${v.includes(o)}">${x[o]}${v.includes(o) ? I.ok : ''}</button>`).join('')}</div>`}
    <button class="b" data-a="${p < 2 ? 'paso' : 'empezar'}">${p < 2 ? x.sigue : x.empezar}</button>${p < 2 ? `<button class="liga" data-a="paso" data-v="2">${x.saltar}</button>` : `<button class="liga" data-a="traer">${x.traerCopia}</button>`}</section>`;
}
const paso = n => { port.p = Math.max(0, Math.min(2, n)); pintaPortada(); $('.portada h1').focus({ preventScroll: true }); };

/* ---------- Agenda ---------- */
function pintaDia() {
  const t = C.ahora(), j = C.jornada(s, dia), l = C.delDia(s, dia), lun = C.lunes(dia);
  const citas = l.filter(c => c.cli), total = C.suma(citas), man = C.mas(t.d, 1);
  const falta = C.porAvisar(s, man).filter(c => !c.e).length, pide = falta && (dia === man || (dia === t.d && t.h >= Math.min(960, s.cfg.noche || 960)));
  const semana = Array.from({ length: 7 }, (_, i) => C.mas(lun, i));
  $('#app').innerHTML = `
  <header>
    <div class="alto"><button class="titulo" data-a="mes" aria-label="${e(fLarga(L, dia))}. ${x.cuando}"><h1>${dia === t.d ? `<i>${x.hoy}</i> ` : ''}${e(L === 'en' && dia === t.d ? fCorta(L, dia).split(',')[0] + ' ' + +dia.slice(8) : fDia(L, dia))}</h1><span>${s.cfg.negocio.trim() ? `<b>${e(s.cfg.negocio.trim())}</b> ` : ''}${e(fMes(L, dia))}</span></button>${dia === t.d ? '' : `<button class="liga hoy" data-a="hoy">${x.irHoy}</button>`}
    <button class="ico" data-a="clientela" aria-label="${x.clientela}">${I.gente}</button><button class="ico" data-a="ajustes" aria-label="${x.ajustes}">${I.ajustes}</button></div>
    <nav class="semana">${semana.map(d => { const n = C.lleno(s, d); return `<button data-a="dia" data-d="${d}" class="${d === dia ? 'si' : ''} ${d === t.d ? 'es-hoy' : ''} ${n === null ? 'cerrado' : ''}" aria-label="${e(fLarga(L, d))}${n === null ? '' : ', ' + x.llena(Math.round(n * 100))}"${d === dia ? ' aria-current="date"' : ''}><small>${inicial(L, C.diaSem(d))}</small><b>${+d.slice(8)}</b>${mapa(d)}</button>`; }).join('')}</nav>
  </header>
  ${pide ? `<button class="tira" data-a="avisar" data-d="${man}"><span>${x.faltanAvisar(falta)}</span><b>${x.avisarles}</b></button>` : ''}
  ${s.cfg.no?.includes(dia) && l.length ? `<button class="tira" data-a="noDia" data-v="${dia}"><span>${dia === t.d ? x.cerrado : x.cerradoOtro}</span><b>${x.reabrir}</b></button>` : ''}
  <section class="rueda" id="rueda">${j || l.length ? tramo(l, j, t) : `<div class="vacio"><p>${dia === t.d ? x.cerrado : x.cerradoOtro}</p><button class="liga" data-a="nueva" data-d="${dia}">${x.abrirDia}</button>${s.cfg.no?.includes(dia) ? `<button class="liga" data-a="noDia" data-v="${dia}">${x.reabrir}</button>` : ''}</div>`}
    ${citas.length ? `<button class="pie" data-a="numeros"><span>${dia === t.d && citas.every(c => C.pasada(c, t)) ? `<b>${x.listoHoy}</b>` : ''}${x.citas(citas.length)}${total ? ' · ' + mon(total) : ''}</span><span>${x.semana}: ${x.llena(pctSemana(semana))}</span></button>` : ''}
  </section>
  <footer><button class="b" data-a="espacios">${x.mandarEspacios}</button><button class="b fuerte" data-a="nueva">${x.nueva}</button></footer>`;
}
function pctSemana(sem) { let o = 0, n = 0; for (const d of sem) { const j = C.jornada(s, d); if (!j) continue; n += j[1] - j[0]; o += C.lleno(s, d) * (j[1] - j[0]); } return n ? Math.round(o / n * 100) : 0; }

function tramo(l, j, t) {
  const ini = Math.floor(Math.min(j ? j[0] : 1440, ...l.map(c => c.h)) / 60) * 60, fin = Math.ceil(Math.max(j ? j[1] : 0, ...l.map(c => c.h + c.dur)) / 60) * 60, y = h => (h - ini) * PX;
  let r = ''; for (let h = ini; h <= fin; h += 60) r += `<span class="hora" style="top:${y(h)}px">${fHora(L, h).replace(':00', '').replace(/ ([ap])m$/, '<small> $1m</small>')}</span>`;
  const g = C.equipo(s), N1 = Math.max(1, g.length), usadas = []; let primera = true;
  const vivas = N1 < 3 && dia >= t.d ? C.candidatos(s, t, dia).filter(q => !q.ya && (q.m === 'espera' || dia <= C.mas(t.d, 6))) : [];
  for (let k = 0; k < N1; k++) {
    const eq = g[k]?.id, col = `--x:${k / N1};--w:${1 / N1};`;
    for (const [a, b] of C.libres(s, dia, { eq })) {
      const util = b - Math.max(a, dia === t.d ? t.h : 0), viva = dia > t.d || (dia === t.d && b > t.h);
      const v = viva && usadas.length < 2 && vivas.find(q => !usadas.includes(q) && q.dur <= util); if (v) usadas.push(v);
      const alto = (b - a) * PX, arriba = dia === t.d && t.h > a && t.h < b ? (t.h - a) * PX : 0;
      r += `<button class="libre ${viva ? '' : 'ido'}" data-a="libre" data-h="${a}" data-b="${b}" data-q="${eq || ''}" style="${col}top:${y(a)}px;height:${alto}px" aria-label="${g[k] ? e(g[k].n) + ', ' : ''}${fHora(L, a)}, ${fDur(L, b - a)} ${x.libre}">${viva && util >= 30 && alto - arriba >= 40 ? `<span style="margin-top:${arriba}px">${fDur(L, util)}${N1 > 2 ? '' : ' ' + x.libre}${N1 === 1 && s.cit.length && C.cabe(s, util) ? ' · ' + x.hasta(mon(C.cabe(s, util))) : ''}</span>` : ''}${viva && primera && !s.cit.length && alto - arriba > 170 ? `<em><svg viewBox="0 0 250 58" aria-hidden="true">${trazo(244, 54, 5, '#F2643F')}</svg><b>${x.primera}</b></em>` : ''}</button>`;
      if (viva && primera && !s.cli.length && alto - arriba > 190) r += `<button class="toca pasa" data-a="pasar" style="${col}top:${y(a) + arriba + 118}px">${x.pasar}</button>`;
      if (v && alto - arriba >= 80) r += `<button class="toca" data-a="llenar" data-h="${Math.max(a, dia === t.d ? t.h : 0)}" data-b="${b}" data-q="${eq || ''}" style="${col}top:${y(a) + arriba + 32}px">${e(v.m === 'espera' ? x.espero(v.c.n) : x.yaToca(v.c.n))}</button>`;
      if (viva) primera = false;
    }
  }
  if (j && s.cfg.comida) { const [a, b] = s.cfg.comida; r += `<div class="comida" style="top:${y(a)}px;height:${(b - a) * PX - 2}px"><span>${x.comida}</span></div>`; }
  const pon = (l, X, W) => C.carriles(l).forEach(([c, k, n]) => {
    const alto = Math.max(c.dur * PX, 22) - 2, [f, tx] = c.cli ? color(c) : ['#ECEAEB', '#1B181A'], nom = c.cli ? quien(c) : c.txt || x.bloqueo, corto = alto < 44;
    r += `<button class="cita ${c.id === recien ? 'pinta' : ''} ${corto ? 'corta' : ''} ${c.e === 'falto' ? 'falto' : ''} ${c.cli ? '' : 'bloq'}" data-a="cita" data-c="${c.id}" style="top:${y(c.h)}px;height:${alto}px;--f:${f};--t:${tx};--x:${X + W * k / n};--w:${W / n}${dia === t.d && t.h > c.h && t.h < c.h + c.dur ? `;--va:${(t.h - c.h) * PX}px` : ''}"><b>${e(nom)}</b><span>${[fHora(L, c.h), c.cli && nomSrv(s, c)].filter(Boolean).map(e).join(' · ')}</span>${c.e === 'falto' ? `<em>${x.falto}</em>` : c.e === 'ok' ? `<em aria-label="${x.confirmo}">${I.okok}</em>` : c.e === 'aviso' ? `<em aria-label="${x.yaAvise}">${I.ok}</em>` : ''}${corto || c.e === 'falto' ? '' : '<i></i>'}</button>`;
  });
  if (N1 === 1) pon(l, 0, 1); else { g.forEach((q, k) => pon(l.filter(c => c.eq === q.id), k / N1, 1 / N1)); pon(l.filter(c => !g.some(q => q.id === c.eq)), 0, 1); }
  if (dia === t.d && t.h >= ini && t.h <= fin) r += `<div class="ahora" id="ahora" style="top:${y(t.h)}px"></div>`;
  return `${g.length ? `<div class="nombres">${g.map(q => `<b>${e(q.n)}</b>`).join('')}</div>` : ''}<div class="dia" style="height:${(fin - ini) * PX}px">${r}</div>`;
}
function alAhora() { const r = $('#rueda'), a = $('#ahora'), c = document.querySelector('.cita'); if (r) r.scrollTop = a ? Math.max(0, a.offsetTop - r.clientHeight * .3) : c ? Math.max(0, c.offsetTop - 120) : 0; }

/* ---------- Clientela ---------- */
function pintaGente() {
  const t = C.ahora(), toca = C.leToca(s, t), esp = C.enEspera(s, t), l = C.buscar(s, filtro);
  const fila = (c, sub) => `<li><button data-a="persona" data-c="${c.id}"><b>${e(c.n)}</b><span>${sub}</span></button></li>`;
  const sub = c => { const h = C.historial(s, c.id), p = h.find(q => q.d > t.d || (q.d === t.d && !C.pasada(q, t))), u = h.filter(q => C.pasada(q, t) && q.e !== 'falto').pop(); return p ? x.siguiente(fCorta(L, p.d)) : u ? x.ultima(fCorta(L, u.d)) : ''; };
  $('#app').innerHTML = `<header><div class="alto"><button class="ico" data-a="agenda" aria-label="${x.volver}">${I.izq}</button><h1 class="solo">${x.clientela}</h1></div>${s.cli.length ? `<input class="busca" id="busca" type="search" placeholder="${x.buscar}" aria-label="${x.buscar}" value="${e(filtro)}">` : ''}</header>
  <section class="rueda lista" id="rueda">${s.cli.length < 30 && !filtro ? `<button class="liga" data-a="pasar">${x.pasar}</button>` : ''}${!s.cli.length ? `<div class="vacio"><p>${x.sinClientela}</p></div>` : `
    ${esp.length && !filtro ? `<h2>${x.enEspera}</h2><ul>${esp.map(q => { const c = C.cliente(s, q.cli); return `<li class="dos"><button data-a="persona" data-c="${c.id}"><b>${e(c.n)}</b><span>${e([nomSrv(s, q), q.d ? x.soloDia(fCorta(L, q.d)) : x.cualquierDia].filter(Boolean).join(' · '))}</span></button><button class="ico" data-a="noEspera" data-c="${c.id}" aria-label="${x.quitarEspera}: ${e(c.n)}">${I.x}</button><button class="b chico" data-a="darCita" data-c="${c.id}">${x.apuntarle}</button></li>`; }).join('')}</ul>` : ''}
    ${toca.length && !filtro ? `<h2>${x.toca}</h2><ul>${toca.map(q => `<li class="dos"><button data-a="persona" data-c="${q.c.id}"><b>${e(q.c.n)}</b><span>${x.ultima(fCorta(L, q.u.d))}</span></button><button class="b chico" data-a="escribir" data-c="${q.c.id}">${x.escribir}</button></li>`).join('')}</ul>` : ''}${(toca.length || esp.length) && !filtro ? `<h2>${x.todos}</h2>` : ''}
    ${l.length ? `<ul>${l.slice(0, 200).map(c => fila(c, sub(c))).join('')}</ul>` : `<div class="vacio"><p>${x.nadie}</p></div>`}`}</section>`;
}

/* ---------- Hojas ---------- */
/** El mes en esmaltes: una columna por día, un tramo por cita. */
function muestrario(m) {
  const r = []; let mayor = 480; const dias = []; for (let d = m + '-01'; d.startsWith(m); d = C.mas(d, 1)) { const l = C.delDia(s, d).filter(c => c.cli && c.e !== 'falto'); mayor = Math.max(mayor, l.reduce((t, c) => t + c.dur, 0)); dias.push(l); }
  dias.forEach((l, i) => r.push(`<span>${l.map(c => `<i style="height:${c.dur / mayor * 100}%;background:${color(c)[0]}"></i>`).join('')}<small>${(i + 1) % 5 ? '' : i + 1}</small></span>`));
  return `<div class="muestrario" aria-hidden="true">${r.join('')}</div>`;
}
const chip = (a, v, si, t, ex = '') => `<button class="chip ${si ? 'si' : ''}" data-a="${a}" data-v="${v}" aria-pressed="${!!si}" ${ex}>${t}</button>`;
const campo = (r, h) => `<label class="campo"><span>${r}</span>${h}</label>`;
const entra = (m, v, ph = '', ex = '') => `<input data-m="${m}" value="${e(v)}" placeholder="${e(ph)}" ${ex}>`;
const idiomas = () => `<div class="tres">${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([k, n]) => chip('lang', k, L === k, n)).join('')}</div>`;
const swatch = c => `<i class="esm" style="background:${COLORES[c ?? 4][0]}"></i>`;

const H = {

  nueva: h => {
    const c = h.c, t = C.ahora(), cl = C.cliente(s, c.cli), f = cl ? C.faltas(s, cl.id) : 0;
    if (c.blk) return { t: x.bloqueo, c: `${cuandoHTML(h)}${campo(x.motivo, entra('c.txt', c.txt || '', x.motivoPh))}${campo(x.minutos, entra('c.dur', c.dur, '', 'type="number" inputmode="numeric" min="5" max="900"'))}`, p: `<button class="b fuerte" data-a="guardar">${x.guardarBloqueo}</button>`, f: c.id ? `<button class="liga rojo" data-a="quitar">${x.quitarBloqueo}</button>` : `<button class="liga" data-a="aCita">${x.volverCita}</button><button class="liga" data-a="noDia" data-v="${c.d}">${x.cerrarDia}</button>` };
    return {
      t: c.id ? x.cambiar : x.nueva,
      c: `<div class="quien">${campo(x.quien, entra('n', h.n, x.quienPh, 'id="nom" autocomplete="off" autocapitalize="words" enterkeyhint="done"'))}<div id="sug">${sugeridos(h)}</div></div>
      ${f ? `<p class="ojo">${x.falto1(f)}</p>` : ''}
      <h3>${x.que}</h3><div class="chips">${s.srv.filter(q => !q.off || c.srv.includes(q.id)).map(q => chip('srv', q.id, c.srv.includes(q.id), swatch(q.col) + e(q.n))).join('')}</div>
      ${C.equipo(s).length ? `<h3>${x.atiende}</h3><div class="chips">${chip('cEq', '', !c.eq, x.cualquiera)}${C.equipo(s).map(q => chip('cEq', q.id, c.eq === q.id, e(q.n))).join('')}</div>` : ''}
      ${cuandoHTML(h)}
      <details ${h.mas ? 'open' : ''}><summary data-a="mas">${x.mas}<span>${fDur(L, c.dur)}${c.q ? ' · ' + mon(c.q) : ''}</span></summary><div class="par">${campo(x.minutos, entra('c.dur', c.dur, '', 'type="number" inputmode="numeric" min="5" max="900"'))}${campo(`${x.precio} (${sim()})`, entra('c.q', c.q || '', '', 'type="number" inputmode="decimal" min="0"'))}</div>${campo(`${x.anticipo} (${sim()})`, entra('c.ant', c.ant || '', x.anticipoPh, 'type="number" inputmode="decimal" min="0"'))}${campo(x.nota, entra('c.nota', c.nota || '', x.notaPh))}</details>${c.id ? '' : repite(h)}`,
      p: `${h.err ? `<p class="ojo" role="alert">${e(h.err)}</p>` : ''}<button class="b fuerte" data-a="guardar">${c.id ? x.guardarCambio : x.guardar}</button>`,
      f: c.id ? '' : `<button class="liga" data-a="aEspera" data-v="">${x.ponEspera}</button><button class="liga" data-a="aBloqueo">${x.bloquear}</button>`,
    };
  },

  cita: h => {
    const c = s.cit.find(q => q.id === h.id), cl = C.cliente(s, c.cli), t = C.ahora(), ya = C.pasada(c, t) || (c.d === t.d && c.h <= t.h), f = C.faltas(s, c.cli), ant = C.historial(s, c.cli).filter(q => q.e !== 'falto' && (q.d < c.d || q.d === c.d && q.h < c.h)).pop(), sig = c.ser ? s.cit.filter(q => q.ser === c.ser && q.d > c.d) : [];
    return {
      t: cl.n, sub: `${fCorta(L, c.d)}, ${fHora(L, c.h)}. ${[C.equipo(s).find(q => q.id === c.eq)?.n, nomSrv(s, c), fDur(L, c.dur), c.q && mon(c.q)].filter(Boolean).map(e).join(' · ')}${c.ant ? `<br>${x.dejo(mon(c.ant), c.q > c.ant ? mon(c.q - c.ant) : '')}` : ''}`,
      c: `${[c.nota, cl.nota].filter(Boolean).map(n => `<p class="nota">${e(n)}</p>`).join('')}${f && c.e !== 'falto' ? `<p class="ojo">${x.falto1(f)}</p>` : ''}${ant ? `<p class="antes"><b>${x.laUltima}</b> ${e([fCorta(L, ant.d), nomSrv(s, ant), ant.nota].filter(Boolean).join(' · '))}</p>` : ''}${tira(cl.id)}
      <h3>${x.estado}</h3><div class="tres">${(ya ? [['', x.vino], ['falto', x.falto]] : [['', x.sinAvisar], ['aviso', x.yaAvise], ['ok', x.confirmo]]).map(([v, n]) => chip('estado', v, ya ? (c.e === 'falto') === (v === 'falto') : c.e === v, n)).join('')}</div>`,
      p: ya ? `<button class="b fuerte" data-a="prox">${x.proxima}</button>` : `<button class="b fuerte" data-a="msj" data-v="${h.cambio ? 'cambio' : 'recordar'}">${h.cambio ? x.avisarCambio : x.recordar}</button>`,
      f: `<button class="liga" data-a="editar">${x.cambiar}</button>${ya ? '' : `<button class="liga" data-a="prox">${x.proxima}</button>`}${cl.tel ? `<a class="liga" href="tel:+${C.telWa(s, cl.tel)}">${x.llamar}</a>` : ''}<button class="liga rojo" data-a="quitar">${x.quitar}</button>${sig.length ? `<button class="liga rojo" data-a="quitar" data-v="serie">${x.quitarSerie(sig.length)}</button>` : ''}`,
    };
  },

  msj: h => {
    const cl = C.cliente(s, h.cli), l = h.l || idiomaCli(s, cl);
    if (h.txt == null) h.txt = mensaje(s, h.tipo, { cit: h.cit, cli: cl, hoy: C.ahora().d, dias: h.dias, dur: h.dur, sigue: h.sigue }, l);
    return {
      t: cl?.n || x.mensaje, c: `<textarea data-m="txt" rows="${Math.max(6, h.txt.split('\n').length + 3)}" aria-label="${x.mensaje}">${e(h.txt)}</textarea>
      ${cl && !cl.tel ? campo(x.tel, entra('tel', h.tel || '', x.telPh, 'type="tel" inputmode="tel" autocomplete="off"')) : ''}
      <div class="ops"><span>${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([k, n]) => `<button class="liga ${l === k ? 'si' : ''}" data-a="msjL" data-v="${k}">${n}</button>`).join('')}</span></div>`,
      p: `<button class="b" data-a="copiarMsj">${x.copiar}</button><button class="b fuerte" data-a="wa">${I.wa}${x.whatsapp}</button>`,
    };
  },

  avisar: h => {
    const l = C.porAvisar(s, h.d), man = h.d === C.mas(C.ahora().d, 1);
    return { t: man ? x.manana : x.avisarDe(fCorta(L, h.d)), sub: l.length && l.every(c => c.e) ? x.listos : '', c: l.length ? `<ul class="avisar">${l.map(c => `<li><time>${fHora(L, c.h)}</time><div><b>${e(quien(c))}</b><span>${e(nomSrv(s, c))}</span></div>${c.e ? `<button class="hecho" data-a="ciclo" data-c="${c.id}">${c.e === 'ok' ? I.okok : I.ok}${c.e === 'ok' ? x.confirmo : x.yaAvise}</button>` : `<button class="b chico" data-a="avisa1" data-c="${c.id}">${x.avisarles}</button>`}</li>`).join('')}</ul><p class="gris">${x.avisarSub}</p>` : `<p class="gris">${x.nadieManana}</p>` };
  },

  /** A quién ofrecerle un rato libre: quien espera primero y luego a quien ya le toca. */
  llenar: h => {
    const t = C.ahora(), l = C.candidatos(s, t, h.d).map(q => ({ ...q, h: C.horaEn(h.a, h.b, q.dur, q.u?.h ?? h.a) })).filter(q => q.h !== null).slice(0, 12), r = `${fCorta(L, h.d)}, ${fHora(L, h.a)} – ${fHora(L, h.b)}`;
    return { t: h.libero ? x.seLibero(fHora(L, h.libero)) : x.quienLlena, sub: h.libero ? x.quienLlena : r, c: l.length ? `<ul class="avisar">${l.map(q => `<li><div><button class="nom" data-a="llena" data-c="${q.c.id}" data-h="${q.h}"><b>${e(q.c.n)}</b><span>${q.ya ? x.yaEscribio : q.m === 'espera' ? `${x.enEspera} · ${e(nomSrv(s, q.e))}` : x.ultima(fCorta(L, q.u.d))}</span></button></div><button class="b chico" data-a="ofrece" data-c="${q.c.id}" data-h="${q.h}">${x.escribir}</button></li>`).join('')}</ul>` : `<p class="gris">${x.sinQuien}</p>`, p: `<button class="b ${l.length ? '' : 'fuerte'}" data-a="alEstado">${x.alEstado}</button>` };
  },
  foto: h => ({ t: x.fotoDe(fCorta(L, h.f.d)), c: `<img class="foto" src="${h.f.url}" alt="${x.fotoDe(fCorta(L, h.f.d))}">`, f: `<button class="liga rojo" data-a="fotoNo">${x.borrarFoto}</button>` }),

  espacios: h => {
    const t = C.ahora(); h.dias = C.diasConLugar(s, t, h.dur).map(([d, l]) => [d, C.repartir(l, 4)]);
    h.txt = h.dias.length ? mensaje(s, 'espacios', { hoy: t.d, dias: h.dias, dur: h.dur }, h.l || s.cfg.msj || (L === 'en' ? 'en' : 'es')) : '';
    return { t: x.espacios, sub: x.espaciosSub, c: `<div class="chips">${s.srv.filter(q => !q.off).map(q => chip('dur', q.id, h.srv === q.id, swatch(q.col) + e(q.n))).join('')}</div>${h.txt ? `<blockquote>${e(h.txt).replace(/\n/g, '<br>')}</blockquote>` : `<p class="gris">${x.sinEspacios}</p>`}`, f: `<button class="liga" data-a="precios">${x.precios}</button>`, p: h.txt ? `<button class="b" data-a="copiarMsj">${x.copiar}</button><button class="b fuerte" data-a="wa">${I.wa}${x.whatsapp}</button>` : '' };
  },

  persona: h => {
    const c = C.cliente(s, h.id), t = C.ahora(), hi = C.historial(s, c.id), v = hi.filter(q => C.pasada(q, t) && q.e !== 'falto'), f = C.faltas(s, c.id), cada = C.cadaCuanto(s, c.id);
    return {
      t: c.n, sub: [v.length && x.visitas(v.length), v.length > 1 && cada && x.cada(cada), f && x.falto1(f)].filter(Boolean).join(' · '),
      c: `${campo(x.quien, entra('p.n', c.n))}${campo(x.tel, entra('p.tel', c.tel, x.telPh, 'type="tel" inputmode="tel"'))}${campo(x.nota, entra('p.nota', c.nota || '', x.notaPh))}
      <h3>${x.fotos}</h3>${tira(c.id, 1)}
      ${hi.length ? `<h3>${x.historial}</h3><ul class="hist">${hi.slice().reverse().slice(0, 40).map(q => `<li>${swatch(C.servicio(s, q.srv[0])?.col)}<time>${fCorta(L, q.d)}</time><span>${e([nomSrv(s, q), q.nota].filter(Boolean).join('. '))}</span>${q.e === 'falto' ? `<em>${x.falto}</em>` : ''}</li>`).join('')}</ul>` : ''}`,
      p: `<button class="b" data-a="escribir" data-c="${c.id}">${x.escribir}</button><button class="b fuerte" data-a="darCita" data-c="${c.id}">${x.apuntarle}</button>`,
      f: `<button class="liga" data-a="noToca">${c.no ? x.siToca : x.noToca}</button><button class="liga rojo" data-a="borrarCli">${x.borrarCli}</button>${h.seguro ? `<p class="ojo" role="alert">${x.borrarCliOk}</p>` : ''}`,
    };
  },

  pasar: h => ({
    t: x.pasar, sub: x.pasarSub, c: `${campo(x.quien, entra('n', h.n, x.quienPh, 'id="pasa" autocomplete="off" autocapitalize="words"'))}${N.hayContactos ? `<button class="liga" data-a="contacto">${x.deContactos}</button>` : ''}
    ${s.srv.filter(q => !q.off).length > 1 ? `<h3>${x.que}</h3><div class="chips">${s.srv.filter(q => !q.off).map(q => chip('pasaSrv', q.id, h.srv === q.id, swatch(q.col) + e(q.n))).join('')}</div>` : ''}
    <h3>${x.haceCuanto}</h3><div class="chips">${[1, 2, 3, 4, 5, 6].map(n => chip('pasaSem', n, h.sem === n, x.semanas(n))).join('')}</div>`,
    p: `${h.van ? `<p class="gris van" role="status">${x.pasadas(h.van)}</p>` : ''}<button class="b fuerte" data-a="pasaOk">${x.pasaOk}</button>`,
  }),

  mes: h => {
    const p = h.m + '-01', n = (C.diaSem(p) + 6) % 7, t = C.ahora().d, fin = C.mas(C.mas(p, 32).slice(0, 7) + '-01', -1), r = [];
    for (let d = p; d <= fin; d = C.mas(d, 1)) { const q = C.lleno(s, d); r.push(`<button data-a="irDia" data-d="${d}" class="${d === dia ? 'si' : ''} ${d === t ? 'es-hoy' : ''} ${q === null ? 'cerrado' : ''}" aria-label="${e(fLarga(L, d))}"><b>${+d.slice(8)}</b><u><i style="width:${Math.round((q || 0) * 100)}%"></i></u></button>`); }
    return { t: fMes(L, p), nav: 'mesA', c: `<div class="mes"><div class="cab">${[1, 2, 3, 4, 5, 6, 0].map(k => `<span>${inicial(L, k)}</span>`).join('')}</div><div class="rej" style="--n:${n + 1}">${r.join('')}</div></div>`, f: `<button class="liga" data-a="irDia" data-d="${t}">${x.irHoy}</button>` };
  },

  numeros: h => {
    const m = C.mes(s, h.m, C.ahora()), g = C.ganadas(s, h.m);
    return { t: x.numeros, sub: fMes(L, h.m + '-01'), nav: 'numA', c: `<p class="grande">${mon(m.total)}</p>${muestrario(h.m)}<dl>${g.length ? `<div class="gana"><dt>${x.llenados}</dt><dd>${g.length}${C.suma(g) ? ' · ' + mon(C.suma(g)) : ''}</dd></div>` : ''}<div><dt>${x.atendidas}</dt><dd>${m.citas}</dd></div><div><dt>${x.faltaron}</dt><dd>${m.faltas}</dd></div>${m.por.map(([i, n]) => { const q = C.servicio(s, i); return q ? `<div><dt>${swatch(q.col)}${e(q.n)}</dt><dd>${n}</dd></div>` : ''; }).join('')}</dl><p class="gris">${x.sinPrecio}</p>` };
  },

  ajustes: () => ({
    t: x.ajustes, c: `${idiomas()}<ul class="menu">${[['servicios', x.servicios, s.srv.filter(q => !q.off).length], ['horario', x.horario, ''], ['equipo', x.equipo, C.equipo(s).length || ''], ['negocio', x.mensaje, s.cfg.negocio], ['avisos', x.avisos, s.cfg.antes ? s.cfg.antes + ' ' + x.min : x.no], ['copia', x.copia, ''], ['pais', x.pais, sim()]].map(([a, n, v]) => `<li><button data-a="hoja" data-v="${a}"><b>${n}</b><span>${e(v)}</span>${I.der}</button></li>`).join('')}</ul><p class="gris">${x.privado}</p>`, f: `<button class="liga" data-a="privacidad">${x.privacidad}</button><button class="liga" data-a="hoja" data-v="fuentes">${x.fuentes}</button>`,
  }),
  privacidad: h => ({ t: x.privacidad, atras: 'ajustes', c: `<div class="ley">${h.html}</div>` }),
  fuentes: () => ({ t: x.fuentes, atras: 'ajustes', c: `<ul class="fuentes"><li><b>Phosphor Icons</b> MIT. Copyright (c) 2023 Phosphor Icons<br>github.com/phosphor-icons/core</li><li><b>Schibsted Grotesk</b> SIL Open Font License 1.1<br>github.com/schibsted/schibsted-grotesk</li><li><b>Capacitor</b> MIT. Copyright (c) 2017-present Drifty Co.<br>github.com/ionic-team/capacitor</li></ul><pre>${MIT}</pre>` }),
  servicios: () => ({ t: x.servicios, atras: 'ajustes', c: `<ul class="menu">${s.srv.filter(q => !q.off).map(q => `<li><button data-a="srvEd" data-v="${q.id}">${swatch(q.col)}<b>${e(q.n)}</b><span>${fDur(L, q.dur)}${q.q ? ' · ' + mon(q.q) : ''}</span>${I.der}</button></li>`).join('')}</ul>`, p: `<button class="b" data-a="precios">${x.precios}</button><button class="b fuerte" data-a="srvEd" data-v="">${x.agregarSrv}</button>` }),
  srvEd: h => ({ t: h.q.id ? h.q.n : x.agregarSrv, atras: 'servicios', c: `${campo(x.nombreSrv, entra('q.n', h.q.n))}<div class="par">${campo(x.minutos, entra('q.dur', h.q.dur, '', 'type="number" inputmode="numeric" min="5" max="900"'))}${campo(`${x.precio} (${sim()})`, entra('q.q', h.q.q || '', '', 'type="number" inputmode="decimal" min="0"'))}</div>${campo(x.vuelve, entra('q.vuelve', h.q.vuelve || '', '', 'type="number" inputmode="numeric" min="0" max="365"'))}<h3>${x.color}</h3><div class="colores">${COLORES.map((c, i) => `<button data-a="col" data-v="${i}" aria-label="${x.color} ${i + 1}" aria-pressed="${h.q.col === i}" style="background:${c[0]};color:${c[1]}">${h.q.col === i ? I.ok : ''}</button>`).join('')}</div>`, p: `<button class="b fuerte" data-a="srvOk">${x.guardarBloqueo}</button>`, f: h.q.id ? `<button class="liga rojo" data-a="srvNo">${x.borrarSrv}</button><span class="gris">${x.srvUso}</span>` : '' }),
  equipo: h => ({ t: x.equipo, sub: x.equipoSub, atras: 'ajustes', c: `<ul class="menu gente">${s.eq.filter(q => !q.off).map(q => `<li><input data-eq="${q.id}" value="${e(q.n)}" aria-label="${x.quien}"><button class="ico" data-a="eqNo" data-v="${q.id}" aria-label="${x.quitarBloqueo}: ${e(q.n)}">${I.x}</button></li>`).join('')}</ul>${campo(x.quien, entra('n', h.n || '', x.quienPh, 'id="eq" autocomplete="off" autocapitalize="words"'))}`, p: `<button class="b fuerte" data-a="eqOk">${x.agregarEq}</button>` }),
  horario: () => ({ t: x.horario, atras: 'ajustes', c: `<ul class="horas">${[1, 2, 3, 4, 5, 6, 0].map(n => { const j = s.cfg.horas[n]; return `<li><button data-a="abre" data-v="${n}" role="switch" aria-checked="${!!j}"><i></i>${nomSem(L, n)}</button>${j ? `<input type="time" data-j="${n},0" value="${C.hhmm(j[0])}" aria-label="${x.de}"><input type="time" data-j="${n},1" value="${C.hhmm(j[1])}" aria-label="${x.a}">` : `<span class="gris">${x.noAtiende}</span>`}</li>`; }).join('')}<li><button data-a="comida" role="switch" aria-checked="${!!s.cfg.comida}"><i></i>${x.comida}</button>${s.cfg.comida ? `<input type="time" data-j="c,0" value="${C.hhmm(s.cfg.comida[0])}" aria-label="${x.comida}, ${x.de}"><input type="time" data-j="c,1" value="${C.hhmm(s.cfg.comida[1])}" aria-label="${x.comida}, ${x.a}">` : ''}</li></ul>
    <h3>${x.diasNo}</h3><div class="chips">${(s.cfg.no || []).filter(d => d >= C.ahora().d).map(d => `<button class="chip" data-a="noDia" data-v="${d}" aria-label="${x.reabrir}: ${e(fLarga(L, d))}">${fCorta(L, d)} ${I.x}</button>`).join('')}<label class="chip otro">${x.agregarDia}<input type="date" data-m="noDia" min="${C.ahora().d}"></label></div>` }),
  negocio: () => ({ t: x.mensaje, atras: 'ajustes', c: `${campo(x.negocio, entra('cfg.negocio', s.cfg.negocio, x.negocioPh))}<h3>${x.trato} (Español)</h3><div class="tres">${[['usted', x.tratoUsted], ['tu', x.tratoTu], ['vos', x.tratoVos]].map(([v, n]) => chip('trato', v, s.cfg.tono === v, n)).join('')}</div><h3>${x.idiomaMsj}</h3><div class="tres">${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([v, n]) => chip('msjDef', v, (s.cfg.msj || idiomaCli(s)) === v, n)).join('')}</div><blockquote>${e(mensaje(s, 'recordar', { cit: { d: C.mas(C.ahora().d, 1), h: 600, srv: [s.srv[0]?.id] }, cli: { n: 'Ana' }, hoy: C.ahora().d }, s.cfg.msj || idiomaCli(s)))}</blockquote>` }),
  avisos: h => ({ t: x.avisos, atras: 'ajustes', c: `${h.perm && h.perm !== 'granted' ? `<p class="ojo">${x.avisosOff}</p><button class="b" data-a="permiso">${x.activar}</button>` : ''}<h3>${x.antes}</h3><div class="chips">${[0, 15, 30, 60, 120].map(n => chip('antes', n, s.cfg.antes === n, n ? n + ' ' + x.min : x.no)).join('')}</div><h3>${x.noche}</h3><div class="chips">${[0, 1020, 1080, 1140, 1200].map(n => chip('noche', n, s.cfg.noche === n, n ? fHora(L, n) : x.no)).join('')}</div>${h.lento ? `<p class="gris">${x.exactos}</p><button class="b" data-a="exactos">${x.aTiempo}</button>` : ''}` }),
  copia: h => ({ t: x.copia, atras: s.cfg.listo ? 'ajustes' : '', c: h.otra ? `<p>${x.copiaLista(h.otra.s.cit.length, h.otra.s.cli.length, fCorta(L, h.otra.cuando.slice(0, 10)))}</p>` : `<p>${A.enTelefono ? x.copiaSub : x.copiaWeb}</p><dl>${A.enTelefono ? `<div><dt>${x.ultimaCopia(A.estadoCopia.dia ? fCorta(L, A.estadoCopia.dia) : x.nunca)}</dt></div>` : ''}<div><dt>${x.copiaFuera(s.cfg.fuera ? fCorta(L, s.cfg.fuera) : x.nunca)}</dt></div></dl>${h.err ? `<p class="ojo" role="alert">${h.err}</p>` : ''}`, p: h.otra ? `<button class="b" data-a="cancelaCopia">${x.cancelar}</button><button class="b fuerte" data-a="usaCopia">${x.reemplazar}</button>` : `<button class="b" data-a="traer">${x.traerCopia}</button><button class="b fuerte" data-a="mandaCopia">${x.mandarCopia}</button>` }),
  pais: () => ({ t: x.pais, atras: 'ajustes', c: `${campo(x.pais, `<select data-m="cfg.pais">${Object.keys(C.PAISES).map(p => `<option value="${p}" ${s.cfg.pais === p ? 'selected' : ''}>${e(new Intl.DisplayNames([L], { type: 'region' }).of(p))} (${C.PAISES[p][0]}, +${C.PAISES[p][1]})</option>`).join('')}</select>`)}` }),
  pideAvisos: () => ({ t: x.pideAvisos, c: `<p>${x.pideAvisosSub}</p>`, p: `<button class="b" data-a="cerrar">${x.ahoraNo}</button><button class="b fuerte" data-a="permiso">${x.siAvisar}</button>` }),
};

/** Fotos de una persona en una fila. Si faltan de leer, la fila se llena sola. */
function tira(i, todo) {
  const l = F.vistasDe(i); if (!l) F.de(i).then(() => { const v = $('#fotos'); if (v?.dataset.c === i) v.outerHTML = tira(i, todo); });
  return `<div id="fotos" class="fotos" data-c="${i}">${(l || []).map((f, n) => `<button data-a="foto" data-c="${i}" data-v="${n}" aria-label="${x.fotoDe(fCorta(L, f.d))}"><img src="${f.url}" alt=""></button>`).join('')}<button class="liga" data-a="fotoMas" data-c="${i}" data-v="1">${x.tomarFoto}</button><button class="liga" data-a="fotoMas" data-c="${i}">${x.elegirFoto}</button>${todo && !l?.length ? `<p class="gris">${x.fotosSub}</p>` : ''}</div>`;
}
function repite(h) {
  const r = h.rep || 0, n = h.veces || 4, l = r && h.c.h != null ? C.serie(s, h.c, r, n) : [];
  return `<details ${h.repAbre ? 'open' : ''}><summary data-a="repAbre">${x.repetir}<span>${r ? `${x.cadaSem(r)} · ${n}` : x.unaVez}</span></summary><div class="chips">${chip('rep', 0, !r, x.unaVez)}${[1, 2, 3, 4].map(k => chip('rep', k, r === k, x.cadaSem(k))).join('')}</div>${r ? `<h3>${x.veces}</h3><div class="chips">${[2, 3, 4, 6, 8].map(k => chip('veces', k, n === k, k)).join('')}</div>` : ''}${l.length ? `<ul class="serie">${l.map((q, i) => `<li>${q ? `${fCorta(L, q.d)}, ${fHora(L, q.h)}${q.igual ? '' : ` <em>${x.conCambio}</em>`}` : `${fCorta(L, C.mas(h.c.d, 7 * r * (i + 1)))} <em>${x.sinCupo}</em>`}</li>`).join('')}</ul>` : ''}</details>`;
}
function sugeridos(h) {
  const n = h.n.trim(); if (h.c.cli) return '';
  const l = C.buscar(s, n).slice(0, 4);
  return (N.hayContactos && !n ? `<button class="liga" data-a="contacto">${x.deContactos}</button>` : '') + l.map(c => { const u = C.historial(s, c.id).pop(); return `<button class="sug" data-a="elige" data-c="${c.id}"><b>${e(c.n)}</b><span>${u ? e(nomSrv(s, u)) : ''}</span></button>`; }).join('')
    + (n ? `<p class="gris">${e(x.nuevoCli(n))}</p>${campo(x.tel, entra('tel', h.tel || '', x.telPh, 'type="tel" inputmode="tel" autocomplete="off"'))}` : '');
}
function cuandoHTML(h) {
  const c = h.c, t = C.ahora();
  if (h.fijo && c.h != null) return `<h3>${x.cuando}</h3><button class="fijo" data-a="suelta"><b>${fCorta(L, c.d)}, ${fHora(L, c.h)}</b><span>${x.cambiar}</span></button>`;
  const op = { desde: c.d === t.d ? t.h : 0, sin: c.id, eq: c.eq }, hs = c.d < t.d ? [] : C.inicios(s, c.d, c.dur, op); if (c.h != null && !hs.includes(c.h)) { hs.push(c.h); hs.sort((a, b) => a - b); }
  const desde = c.d < t.d ? C.lunes(c.d) : t.d, van = Math.min(90, Math.max(28, C.entre(desde, c.d) + 8));
  return `<h3>${x.cuando}</h3><div class="dias">${Array.from({ length: van }, (_, i) => { const d = C.mas(desde, i), n = C.lleno(s, d); return `<button data-a="cDia" data-v="${d}" class="${d === c.d ? 'si' : ''} ${n === null ? 'cerrado' : ''}" aria-label="${e(fLarga(L, d))}" aria-pressed="${d === c.d}"><small>${inicial(L, C.diaSem(d))}</small><b>${+d.slice(8)}</b>${mapa(d)}</button>`; }).join('')}<label class="otro">${x.masDias}<input type="date" data-m="c.d" value="${c.d}"></label></div>
  <div class="chips hs">${hs.map(q => chip('cHora', q, q === c.h, fHora(L, q))).join('')}${hs.length ? '' : `<p class="gris">${C.jornada(s, c.d) ? x.sinLugar : x.cierraDia}</p>${C.jornada(s, c.d) && !c.id && !c.blk ? `<button class="chip" data-a="aEspera" data-v="${c.d}">${x.ponEspera}</button>` : ''}`}<label class="chip otro">${x.otraHora}<input type="time" data-m="hora" value="${c.h == null ? '' : C.hhmm(c.h)}" step="300"></label></div>`;
}

let antesFoco = null;
function abre(k, d = {}) { if (aviso?.[2]) { $('#aviso').className = ''; aviso = null; } if (!hoja) antesFoco = document.activeElement; hoja = { k, ...d }; pintaHoja(true); }
function cierra() { if (!hoja) return; hoja = null; const v = $('#hoja .papel'); if (v) { v.parentElement.classList.add('baja'); v.style.transform = ''; setTimeout(() => { if (!hoja) { $('#hoja').innerHTML = ''; $('#hoja').className = ''; } }, 230); } document.body.classList.remove('con-hoja'); $('#app').inert = false; antesFoco?.isConnected && antesFoco.focus?.(); }
// Cerrar a medias una cita nueva no bota lo escrito: se puede seguir
function deja() { const h = hoja; cierra(); if (h?.k === 'nueva' && !h.c.id && (h.n || h.c.cli)) avisa(x.sinGuardar, [x.seguir, () => { antesFoco = document.activeElement; hoja = h; pintaHoja(true); }, true], 8000); }
function pintaHoja(nueva) {
  if (!hoja) return; const r = H[hoja.k](hoja), v = $('#hoja .cuerpo'), y = v?.scrollTop || 0, dx = $('#hoja .dias')?.scrollLeft;
  $('#hoja').className = ''; $('#hoja').innerHTML = `<div class="velo ${nueva ? 'sube' : ''}" data-a="${r.sinX ? '' : 'cerrar'}"></div><div class="papel ${nueva ? 'sube' : ''} h-${hoja.k}" role="dialog" aria-modal="true" aria-labelledby="ht">
    <div class="cabeza">${r.atras ? `<button class="ico" data-a="hoja" data-v="${r.atras}" aria-label="${x.volver}">${I.izq}</button>` : ''}<div><h2 id="ht" tabindex="-1">${e(r.t)}</h2>${r.sub ? `<p>${r.sub}</p>` : ''}</div>${r.nav ? `<button class="ico" data-a="${r.nav}" data-v="-1" aria-label="${x.atras}">${I.izq}</button><button class="ico" data-a="${r.nav}" data-v="1" aria-label="${x.sigue}">${I.der}</button>` : ''}${r.sinX ? '' : `<button class="ico" data-a="cerrar" aria-label="${x.cerrar}">${I.x}</button>`}</div>
    <div class="cuerpo">${r.c}${r.f ? `<div class="fin">${r.f}</div>` : ''}</div>${r.p ? `<div class="accion">${r.p}</div>` : ''}</div>`;
  document.body.classList.add('con-hoja'); $('#app').inert = true;
  if (nueva) $('#ht').focus({ preventScroll: true }); else { $('#hoja .cuerpo').scrollTop = y; if (dx) $('#hoja .dias').scrollLeft = dx; }
  const si = $('#hoja .dias .si'); if (si && !dx) si.parentElement.scrollLeft = Math.max(0, si.offsetLeft - 100);
}
function avisa(t, bot, dura = 6000) {
  aviso = bot; clearTimeout(relojAviso); const [n, f] = bot || [];
  $('#aviso').innerHTML = `<div><span>${e(t)}</span>${n ? `<button data-a="aviso">${e(n)}</button>` : ''}</div>`; $('#aviso').className = 'si'; relojAviso = setTimeout(() => { $('#aviso').className = ''; aviso = null; }, dura);
}
const pinta = () => { if (vista === 'portada') return pintaPortada(); const y = $('#rueda')?.scrollTop; vista === 'dia' ? pintaDia() : pintaGente(); if (y != null && $('#rueda')) $('#rueda').scrollTop = y; };
function ve(d) { dia = d; vista = 'dia'; pintaDia(); alAhora(); }

/* ---------- Acciones ---------- */
const dur = l => l.reduce((t, i) => t + (C.servicio(s, i)?.dur || 0), 0), costo = l => l.reduce((t, i) => t + (C.servicio(s, i)?.q || 0), 0);
/** Desde el día que se está viendo, el primero donde cabe: al cerrar, «Nueva cita» no debe abrir en un día sin lugar. */
const primero = c => { const t = C.ahora(); for (let i = 0; i < 28; i++) { const d = C.mas(c.d, i); if (C.inicios(s, d, c.dur, { desde: d === t.d ? t.h : 0, eq: c.eq }).length) return d; } return c.d; };
function borrador(o = {}) {
  const t = C.ahora(), d = o.d || (dia >= t.d ? dia : t.d), c = { d, h: o.h ?? null, dur: 60, cli: '', srv: [], q: 0, e: '', nota: '' };
  const h = { c, n: '', fijo: o.h != null };
  if (o.eq) c.eq = o.eq;
  if (o.cli) eligeCli(h, o.cli);
  if (!c.srv.length && s.srv.filter(q => !q.off).length === 1) ponSrv(h, [s.srv.find(q => !q.off).id]);
  if (o.dur && !c.srv.length) c.dur = Math.min(60, o.dur);
  if (!o.d && c.h == null) c.d = primero(c); return h;
}
const ahiNo = c => C.equipo(s).length && !c.eq ? !C.quienPuede(s, c) : C.choca(s, c).length > 0;
function ponSrv(h, l) { const c = h.c; c.srv = l; if (l.length) { c.dur = dur(l); c.q = costo(l); } if (!h.fijo && c.h != null && !h.propia && ahiNo(c)) c.h = null; }
function eligeCli(h, i) {
  const k = C.cliente(s, i), u = C.historial(s, i).pop(); h.c.cli = i; h.n = k.n;
  if (!h.c.srv.length && u) { const v = u.srv.filter(q => C.servicio(s, q) && !C.servicio(s, q).off); if (v.length) { ponSrv(h, v); h.c.dur = u.dur; h.c.q = u.q || h.c.q; } }
}
function guardaCita() {
  const h = hoja, c = h.c, t = C.ahora(); h.err = '';
  c.dur = Math.min(900, Math.max(5, Math.round(+c.dur) || 60)); c.q = Math.max(0, Math.round((+c.q || 0) * 100) / 100); c.ant = Math.max(0, Math.round((+c.ant || 0) * 100) / 100); if (!c.ant) delete c.ant;
  if (!c.blk && !h.n.trim()) h.err = x.faltaNombre; else if (c.h == null) h.err = x.faltaHora;
  if (h.err) { pintaHoja(); if (!h.n?.trim()) $('#nom')?.focus(); return; }
  if (!c.eq && !c.blk && c.h != null && C.equipo(s).length) c.eq = C.quienPuede(s, c) || C.equipo(s)[0].id;
  const o = C.choca(s, c), marca = [c.d, c.h, c.dur].join();
  if (o.length && h.sabe !== marca && !c.blk) { h.sabe = marca; h.err = `${x.choca(o[0].cli ? quien(o[0]) : o[0].com ? x.comida : o[0].txt || x.bloqueo, fHora(L, o[0].h))}. ${x.chocaOk}`; return pintaHoja(); }
  if (!c.blk && !c.cli) { const ig = s.cli.find(k => C.normal(k.n) === C.normal(h.n)); c.cli = (ig || C.ponCliente(s, h.n, h.tel)).id; if (ig && h.tel && !ig.tel) ig.tel = h.tel.replace(/\D/g, ''); }
  if (c.blk) { c.cli = ''; c.srv = []; c.q = 0; delete c.nota; delete c.ant; }
  const sr = c.srv.length === 1 && C.servicio(s, c.srv[0]); if (sr && !sr.q && c.q) sr.q = c.q;
  const v = c.id && s.cit.find(q => q.id === c.id), cambio = v && (v.d !== c.d || v.h !== c.h), nueva = !c.id;
  delete c.blk; if (!c.cli) c.blk = 1; const otras = nueva && c.cli && h.rep ? C.serie(s, c, h.rep, h.veces || 4).filter(Boolean) : []; if (nueva && c.cli) c.hoy = t.d; C.guardaCita(s, c);
  if (otras.length) { c.ser = c.id; for (const q of otras) C.guardaCita(s, { ...c, id: '', d: q.d, h: q.h, e: '', ant: undefined, gan: undefined }); }
  guarda(); cierra(); recien = c.id; setTimeout(() => { recien = ''; }, 600); N.toque(); if (h.queda) { pinta(); } else ve(c.d); const bl = document.querySelector(`[data-c="${c.id}"]`); if (!h.queda) bl?.scrollIntoView({ block: 'center' });
  if (!c.cli) return;
  if (c.d > t.d || (c.d === t.d && c.h > t.h)) avisa(otras.length ? x.apuntadas(otras.length + 1) : nueva && c.gan ? x.llenoUno(C.ganadas(s, c.d.slice(0, 7)).length) : h.queda ? `${fCorta(L, c.d)}, ${fHora(L, c.h)}` : nueva ? x.apuntada : x.movida, nueva || cambio ? [nueva ? x.confirmar : x.avisarCambio, () => abre('msj', { tipo: nueva ? 'confirmar' : 'cambio', cit: c, cli: c.cli, sigue: otras })] : null, 8000); else avisa(x.apuntada);
  if (N.hayAvisos && !s.cfg.pidio && s.cit.length >= 2) { s.cfg.pidio = true; N.permiso().then(p => { if (p !== 'granted') setTimeout(() => hoja || abre('pideAvisos'), 900); else N.programa(s); }); }
}
function copia(t) {
  const viejo = () => { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } finally { a.remove(); } };
  (navigator.clipboard ? navigator.clipboard.writeText(t).catch(viejo) : Promise.resolve(viejo())).then(() => avisa(x.copiado, null, 2500));
}
const abreWa = u => { const w = window.open(u, '_blank', 'noopener'); return w; };
function escribirA(i) {
  const cl = C.cliente(s, i), t = C.ahora(), h = C.historial(s, i), u = h.filter(q => q.e !== 'falto' && C.pasada(q, t)).pop(), f = h.find(q => !C.pasada(q, t));
  if (f) return abre('msj', { tipo: 'recordar', cit: f, cli: i });
  if (!u) return abre('msj', { tipo: 'espacios', cli: i, dias: C.diasConLugar(s, t, 60).map(([d, l]) => [d, C.repartir(l, 3)]) });
  const pref = l => l.reduce((m, q) => Math.abs(q - u.h) < Math.abs(m - u.h) ? q : m);
  abre('msj', { tipo: 'toca', cit: u, cli: i, dias: C.diasConLugar(s, t, u.dur, 2).map(([d, l]) => [d, [pref(l)]]) });
}
const camb = (m, n) => C.mas(m + '-15', n * 30).slice(0, 7);

const Q = {
  dia: d => ve(d.d), irDia: d => { cierra(); ve(d.d); }, mes: () => abre('mes', { m: dia.slice(0, 7) }), mesA: d => { hoja.m = camb(hoja.m, +d.v); pintaHoja(); },
  hoy: () => ve(C.ahora().d), clientela: () => { vista = 'gente'; filtro = ''; pintaGente(); }, agenda: () => ve(dia),
  // El mismo texto que se publica en la web
  privacidad: async () => { const d = new DOMParser().parseFromString(await (await fetch('privacidad.html')).text(), 'text/html'), a = d.getElementById(L); a.querySelector('h1').remove(); abre('privacidad', { html: a.innerHTML }); },
  ajustes: () => abre('ajustes'), cerrar: deja, hoja: d => { if (d.v === 'avisos') revisaAvisos(); if (d.v === 'copia') A.miraCopia().then(() => hoja?.k === 'copia' && pintaHoja()); abre(d.v); },
  numeros: () => abre('numeros', { m: dia.slice(0, 7) }), numA: d => { hoja.m = camb(hoja.m, +d.v); pintaHoja(); },
  nueva: d => { abre('nueva', borrador({ d: d.d })); },
  libre: (d, ev) => { const a = +d.h, b = +d.b, r = ev.target.closest('.libre').getBoundingClientRect(); let h = ev.detail ? a + (ev.clientY - r.top) / PX : a; h = h - a < 30 ? a : Math.floor(h / 15) * 15; const t = C.ahora(); if (dia === t.d && h < t.h && b > t.h && t.h - h < 15) h = Math.floor(t.h / 5) * 5; abre('nueva', borrador({ d: dia, h, dur: b - h, eq: d.q })); },
  cita: d => { const c = s.cit.find(q => q.id === d.c); c.cli ? abre('cita', { id: c.id }) : abre('nueva', { c: { ...c, blk: 1 }, n: '', fijo: true }); },
  editar: () => { const c = s.cit.find(q => q.id === hoja.id); abre('nueva', { c: { ...c, srv: [...c.srv] }, n: quien(c), propia: true, mas: true }); },
  estado: d => { const c = s.cit.find(q => q.id === hoja.id); c.e = d.v; guarda(); pinta(); pintaHoja(); },
  prox: () => { const c = s.cit.find(q => q.id === hoja.id), p = C.proxima(s, c), h = borrador({ d: p?.d || C.mas(c.d, 21), cli: c.cli }); ponSrv(h, c.srv.filter(q => C.servicio(s, q))); Object.assign(h.c, { h: p?.h ?? null, dur: c.dur, q: c.q, ...(c.eq && { eq: c.eq }) }); h.fijo = !!p; h.queda = true; abre('nueva', h); },
  quitar: v => {
    const i = hoja.id || hoja.c.id, c = s.cit.find(q => q.id === i), fuera = s.cit.filter(q => q === c || v.v === 'serie' && q.ser === c.ser && q.d > c.d), t = C.ahora();
    s.cit = s.cit.filter(q => !fuera.includes(q)); guarda(); cierra(); pinta();
    // Se acaba de abrir un rato: mostrar de una vez a quién ofrecérselo
    const r = c.cli && (c.d > t.d || c.d === t.d && c.h + c.dur > t.h + 15) && C.libres(s, c.d, { desde: c.d === t.d ? t.h : 0, eq: C.equipo(s).length ? c.eq : '' }).find(([a, b]) => a < c.h + c.dur && b > c.h);
    if (r && r[1] - r[0] >= 30 && c.d <= C.mas(t.d, 14)) abre('llenar', { d: c.d, a: r[0], b: r[1], eq: c.eq, libero: c.h });
    avisa(fuera.length > 1 ? x.quitadas(fuera.length) : x.quitada, [x.deshacer, () => { s.cit.push(...fuera); guarda(); if (hoja?.k === 'llenar') cierra(); pinta(); }], 8000);
  },
  llenar: d => abre('llenar', { d: dia, a: +d.h, b: +d.b, eq: d.q }),
  alEstado: () => { const h = hoja; abre('msj', { tipo: 'estado', cit: { d: h.d, h: C.horaEn(h.a, h.b, 15, h.libero ?? h.a), srv: [] }, vuelve: h }); },
  ofrece: d => { const h = hoja, c = C.cliente(s, d.c), q = C.candidatos(s, C.ahora(), h.d).find(k => k.c === c); abre('msj', { tipo: q?.m === 'toca' ? 'toca' : 'libre', cit: q?.m === 'toca' ? q.u : { d: h.d, h: +d.h, srv: [], cli: c.id }, cli: c.id, dias: [[h.d, [+d.h]]], esp: q?.m === 'espera', vuelve: h }); },
  llena: d => { const h = hoja, e = (s.esp || []).find(q => q.cli === d.c), n = borrador({ d: h.d, h: +d.h, cli: d.c, eq: h.eq }); if (e?.srv.length) { ponSrv(n, e.srv.filter(q => C.servicio(s, q))); n.c.dur = e.dur; } n.c.gan = 1; abre('nueva', n); },
  aEspera: d => {
    const h = hoja, c = h.c; if (!h.n.trim()) { h.err = x.faltaNombre; pintaHoja(); $('#nom')?.focus(); return; }
    const k = C.cliente(s, c.cli) || s.cli.find(q => C.normal(q.n) === C.normal(h.n)) || C.ponCliente(s, h.n, h.tel), antes = s.esp || []; if (h.tel && !k.tel) k.tel = h.tel.replace(/\D/g, '');
    C.espera(s, { cli: k.id, srv: [...c.srv], dur: Math.max(5, +c.dur || 60), d: d.v, t: C.ahora().d }); guarda(); cierra(); pinta(); avisa(`${x.esperaOk(k.n)}. ${d.v ? x.soloDia(fCorta(L, d.v)) : x.cualquierDia}`, [x.deshacer, () => { s.esp = antes; guarda(); pinta(); }], 8000);
  },
  noEspera: d => { const antes = s.esp; s.esp = s.esp.filter(q => q.cli !== d.c); guarda(); pinta(); avisa(x.borrado, [x.deshacer, () => { s.esp = antes; guarda(); pinta(); }], 8000); },
  repAbre: () => { hoja.repAbre = !hoja.repAbre; pintaHoja(); }, rep: d => { hoja.rep = +d.v; pintaHoja(); }, veces: d => { hoja.veces = +d.v; pintaHoja(); },
  foto: async d => { const f = (await F.de(d.c))[+d.v]; abre('foto', { f, cli: d.c, vuelve: hoja }); }, fotoNo: async () => { const h = hoja; await F.quita(h.cli, h.f.id); abre(h.vuelve.k, h.vuelve); },
  fotoMas: d => { const i = document.createElement('input'), h = hoja; i.type = 'file'; i.accept = 'image/*'; if (d.v) i.capture = 'environment'; i.id = 'archivo'; i.hidden = true; document.body.append(i); i.onchange = async () => { const a = i.files[0]; i.remove(); if (!a) return; const c = h.k === 'cita' && s.cit.find(q => q.id === h.id); try { await F.pon(d.c, c ? c.d : C.ahora().d, a); } catch { avisa(x.fotoMal); } if (hoja === h) pintaHoja(); }; i.click(); },
  cEq: d => { if (d.v) hoja.c.eq = d.v; else delete hoja.c.eq; hoja.err = ''; if (!hoja.fijo && hoja.c.h != null && d.v && C.choca(s, hoja.c).length) hoja.c.h = null; pintaHoja(); },
  elige: d => { eligeCli(hoja, d.c); pintaHoja(); }, srv: d => { const l = hoja.c.srv; ponSrv(hoja, l.includes(d.v) ? l.filter(q => q !== d.v) : [...l, d.v]); hoja.err = ''; pintaHoja(); },
  mas: () => { hoja.mas = !hoja.mas; pintaHoja(); }, suelta: () => { hoja.fijo = false; pintaHoja(); },
  cDia: d => { hoja.c.d = d.v; hoja.err = ''; if (hoja.c.h != null && (ahiNo(hoja.c) || (d.v === C.ahora().d && hoja.c.h < C.ahora().h))) hoja.c.h = null; pintaHoja(); }, cHora: d => { hoja.c.h = +d.v; hoja.err = ''; pintaHoja(); },
  guardar: guardaCita, aBloqueo: () => { hoja.c.blk = 1; hoja.err = ''; pintaHoja(); }, aCita: () => { delete hoja.c.blk; pintaHoja(); },
  avisar: d => abre('avisar', { d: d.d }), avisa1: d => { const c = s.cit.find(q => q.id === d.c); abre('msj', { tipo: 'recordar', cit: c, cli: c.cli, vuelve: { k: 'avisar', d: c.d } }); },
  ciclo: d => { const c = s.cit.find(q => q.id === d.c); c.e = c.e === 'aviso' ? 'ok' : ''; guarda(); pinta(); pintaHoja(); },
  msj: d => { const c = s.cit.find(q => q.id === hoja.id); abre('msj', { tipo: d.v, cit: c, cli: c.cli }); },
  msjL: d => { hoja.l = d.v; hoja.txt = null; const c = C.cliente(s, hoja.cli); if (c) { c.lang = d.v; guarda(); } pintaHoja(); },
  copiarMsj: () => { copia(hoja.txt); }, escribir: d => escribirA(d.c),
  wa: () => {
    const h = hoja, c = C.cliente(s, h.cli); if (c && h.tel?.trim()) c.tel = h.tel.replace(/\D/g, '');
    abreWa(C.enlace(s, c?.tel, h.txt)); const r = h.cit && s.cit.find(q => q.id === h.cit.id);
    if (h.tipo === 'recordar' && r && !r.e) r.e = 'aviso'; if (h.tipo === 'toca' && c) c.esc = C.ahora().d; if (h.esp) { const q = s.esp.find(k => k.cli === h.cli); if (q) q.av = C.ahora().d; }
    guarda(); pinta(); h.vuelve ? abre(h.vuelve.k, h.vuelve) : cierra();
  },
  espacios: () => { const q = s.srv.find(q => !q.off); abre('espacios', { srv: s.cfg.ult && C.servicio(s, s.cfg.ult) ? s.cfg.ult : q?.id, dur: C.servicio(s, s.cfg.ult)?.dur || q?.dur || 60 }); }, dur: d => { hoja.srv = d.v; hoja.dur = C.servicio(s, d.v).dur; s.cfg.ult = d.v; pintaHoja(); },
  persona: d => { const c = C.cliente(s, d.c); abre('persona', { id: c.id, p: c }); }, darCita: d => { vista = 'dia'; pintaDia(); abre('nueva', borrador({ cli: d.c })); },
  pasar: () => abre('pasar', { n: '', tel: '', srv: s.srv.find(q => !q.off)?.id, sem: 3, van: 0 }), pasaSrv: d => { hoja.srv = d.v; pintaHoja(); }, pasaSem: d => { hoja.sem = +d.v; pintaHoja(); },
  pasaOk: () => {
    const h = hoja, n = h.n.trim(); if (!n) return $('#pasa').focus();
    const c = s.cli.find(k => C.normal(k.n) === C.normal(n)) || C.ponCliente(s, n, h.tel), t = C.ahora(), q = C.servicio(s, h.srv);
    if (h.tel && !c.tel) c.tel = h.tel.replace(/\D/g, '');
    if (!C.historial(s, c.id).length) c.antes = { d: C.mas(t.d, -7 * h.sem), srv: [h.srv].filter(Boolean), dur: q?.dur || 60 };
    guarda(); pinta(); Object.assign(h, { n: '', tel: '', van: h.van + 1 }); pintaHoja(); $('#pasa').focus();
  },
  contacto: async () => { const c = await N.contacto(); if (!c || !hoja) return; hoja.n = c.nombre; hoja.tel = c.tel; if (hoja.k === 'nueva') { const ya = s.cli.find(k => (k.tel && C.telWa(s, k.tel) === C.telWa(s, c.tel)) || C.normal(k.n) === C.normal(c.nombre)); hoja.c.cli = ''; if (ya) eligeCli(hoja, ya.id); } pintaHoja(); },
  noToca: () => { const c = C.cliente(s, hoja.id); c.no = !c.no; guarda(); pinta(); pintaHoja(); },
  borrarCli: () => { if (!hoja.seguro) { hoja.seguro = true; pintaHoja(); $('#hoja .cuerpo').scrollTop = 1e5; return; } s.cit = s.cit.filter(c => c.cli !== hoja.id); s.cli = s.cli.filter(c => c.id !== hoja.id); s.esp = (s.esp || []).filter(q => q.cli !== hoja.id); F.borraDe(hoja.id); guarda(); cierra(); pinta(); avisa(x.borrado); },
  srvEd: d => { const q = C.servicio(s, d.v); abre('srvEd', { q: q ? { ...q } : { n: '', dur: 60, q: 0, vuelve: 21, col: s.srv.length % 8 } }); }, col: d => { hoja.q.col = +d.v; pintaHoja(); },
  srvOk: () => { const q = hoja.q; if (!q.n.trim()) return; q.n = q.n.trim(); q.dur = Math.min(900, Math.max(5, Math.round(+q.dur) || 60)); q.q = Math.max(0, +q.q || 0); q.vuelve = Math.min(365, Math.max(0, Math.round(+q.vuelve) || 0)); if (q.id) Object.assign(C.servicio(s, q.id), q); else s.srv.push({ ...q, id: C.id(s) }); guarda(); pinta(); abre('servicios'); },
  srvNo: () => { C.servicio(s, hoja.q.id).off = true; guarda(); abre('servicios'); },
  eqOk: () => { const n = (hoja.n || '').trim(); if (!n) return $('#eq').focus(); const sola = !s.eq.length; s.eq.push({ id: C.id(s), n }); if (sola) for (const c of s.cit) if (c.cli && !c.eq) c.eq = s.eq[0].id; hoja.n = ''; guarda(); pinta(); pintaHoja(); $('#eq').focus(); },
  eqNo: d => { s.eq.find(q => q.id === d.v).off = true; guarda(); pinta(); pintaHoja(); },
  comida: () => { s.cfg.comida = s.cfg.comida ? null : [780, 840]; guarda(); pinta(); pintaHoja(); },
  noDia: d => { const l = s.cfg.no || [], ya = l.includes(d.v), n = C.delDia(s, d.v).filter(c => c.cli).length; s.cfg.no = ya ? l.filter(q => q !== d.v) : [...l, d.v].sort(); guarda(); if (hoja?.k === 'nueva') cierra(); pinta(); pintaHoja(); if (!ya) avisa(n ? x.cerradoCon(fCorta(L, d.v), n) : x.cerradoOk(fCorta(L, d.v)), [x.deshacer, () => Q.noDia(d)], 8000); },
  precios: () => { if (!s.srv.some(q => !q.off && q.q)) return hoja?.k === 'servicios' ? avisa(x.faltanPrecios) : (abre('servicios'), avisa(x.faltanPrecios)); abre('msj', { tipo: 'precios' }); },
  abre: d => { const n = +d.v; s.cfg.horas[n] = s.cfg.horas[n] ? null : [540, 1080]; guarda(); pinta(); pintaHoja(); }, trato: d => { s.cfg.tono = d.v; guarda(); pintaHoja(); }, msjDef: d => { s.cfg.msj = d.v; guarda(); pintaHoja(); },
  antes: d => { s.cfg.antes = +d.v; guarda(); pintaHoja(); }, noche: d => { s.cfg.noche = +d.v; guarda(); pintaHoja(); }, permiso: async () => { const p = await N.permiso(true); N.programa(s); hoja?.k === 'avisos' ? revisaAvisos() : cierra(); if (p !== 'granted') avisa(x.avisosOff); }, exactos: async () => { await N.pideExactos(); revisaAvisos(); N.programa(s); },
  lang: d => { const antes = T[L]; idioma(d.v); for (const q of s.srv) if (q.k && q.n === antes.srv[q.k]) q.n = x.srv[q.k]; if (s.cfg.listo) guarda(); pinta(); pintaHoja(); },
  oficio: d => { const v = port.v; port = { ...port, toco: true, v: !port.toco ? [d.v] : v.includes(d.v) ? (v.length > 1 ? v.filter(q => q !== d.v) : v) : [...v, d.v] }; pintaPortada(); $(`.oficios [data-v=${d.v}]`).focus({ preventScroll: true }); },
  paso: d => paso(d.v ? +d.v : port.p + 1),
  empezar: () => { for (const o of port.v) for (const [k, m, v, col] of C.OFICIOS[o]) if (!s.srv.some(q => q.n === x.srv[k])) s.srv.push({ id: C.id(s), k, n: x.srv[k], dur: m, vuelve: v, col, q: 0 }); s.cfg.listo = true; guarda(); ve(C.ahora().d); },
  traer: () => { const i = document.createElement('input'); i.type = 'file'; i.id = 'archivo'; i.hidden = true; document.body.append(i); i.onchange = async () => { const o = i.files[0] && C.abre(await i.files[0].text()); i.remove(); abre('copia', o ? { otra: o } : { err: x.copiaMala }); }; i.click(); },
  cancelaCopia: () => s.cfg.listo ? abre('copia') : cierra(), usaCopia: () => { const r = s.rev || 0; s = hoja.otra.s; s.rev = Math.max(r, s.rev || 0); s.cfg.listo = true; idioma(s.cfg.lang); guarda(); cierra(); ve(C.ahora().d); avisa(x.recuperada); },
  mandaCopia: async () => { if (await A.mandaCopia(s, x.copiaTexto)) { s.cfg.fuera = C.ahora().d; guarda(); hoja?.k === 'copia' && pintaHoja(); } },
  aviso: () => { const f = aviso?.[1]; $('#aviso').className = ''; aviso = null; f?.(); },
};
async function revisaAvisos() { if (!N.hayAvisos) return; const p = await N.permiso(), l = p === 'granted' && !await N.exactos(); if (hoja?.k === 'avisos') { hoja.perm = p; hoja.lento = l; pintaHoja(); } }

document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b || !b.dataset.a) return; if (b.tagName === 'SUMMARY') ev.preventDefault(); Q[b.dataset.a]?.(b.dataset, ev); });
document.addEventListener('input', ev => {
  const i = ev.target; if (i.id === 'busca') { filtro = i.value; const p = i.selectionStart; pintaGente(); const n = $('#busca'); n.focus(); try { n.setSelectionRange(p, p); } catch { /* algunos teclados */ } return; }
  if (i.dataset.j && i.value) { const [n, k] = i.dataset.j.split(','); if (n === 'c') { const j = [...s.cfg.comida]; j[k] = C.deHhmm(i.value); if (j[1] > j[0]) { s.cfg.comida = j; guarda(); pinta(); } return; } const j = [...s.cfg.horas[n]]; j[k] = C.deHhmm(i.value); if (j[1] > j[0]) { s.cfg.horas[n] = j; guarda(); pinta(); } return; }
  if (i.dataset.eq) { if (i.value.trim()) { s.eq.find(q => q.id === i.dataset.eq).n = i.value.trim(); guarda(); pinta(); } return; }
  const m = i.dataset.m; if (m === 'letrero') { s.cfg.negocio = i.value; i.style = letra(i.value || x.letrero); return; } if (!m || !hoja) return;
  if (m === 'n') { hoja.n = i.value; if (!hoja.c) return; const id = hoja.c.cli; hoja.c.cli = ''; if (!hoja.c.id || id) $('#sug').innerHTML = sugeridos(hoja); return; }
  if (m === 'hora') { const h = C.deHhmm(i.value); if (h != null) { hoja.c.h = h; hoja.propia = true; } return; }
  if (m === 'noDia') { if (i.value && !s.cfg.no?.includes(i.value)) Q.noDia({ v: i.value }); return; }
  if (m === 'c.d') { if (i.value) Q.cDia({ v: i.value }); return; }
  const [a, b] = m.split('.'), o = a === 'cfg' ? s.cfg : b ? hoja[a] : hoja; o[b || a] = b === 'tel' ? i.value.replace(/[^\d+ -]/g, '') : i.type === 'number' ? Math.max(0, +i.value || 0) : i.value;
});
document.addEventListener('change', ev => { const m = ev.target.dataset?.m; if (m === 'hora') pintaHoja(); if (/^(p|cfg)\./.test(m || '')) { if (m === 'p.n' && !hoja.p.n.trim()) hoja.p.n = ev.target.defaultValue; if (hoja.p) { hoja.p.n = hoja.p.n.trim(); hoja.p.tel = hoja.p.tel.replace(/\D/g, ''); } guarda(); pinta(); if (m !== 'p.nota') pintaHoja(); } });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && hoja) deja(); if (ev.key === 'Enter' && (ev.target.id === 'nom' || ev.target.dataset.m === 'letrero')) { ev.preventDefault(); ev.target.blur(); } });

/* Mantener apretada una cita la levanta para moverla de hora o de persona; desde el borde de abajo, la alarga o la acorta */
let arr = null; const suelta = () => { clearTimeout(arr?.r); arr?.b.classList.remove('alzada', 'estira'); $('#rueda')?.classList.remove('moviendo'); arr = null; };
document.addEventListener('touchstart', ev => {
  const b = ev.target.closest('.cita'), c = b && s.cit.find(q => q.id === b.dataset.c); if (!c || hoja || ev.touches.length > 1 || c.e === 'falto') return suelta();
  const t = ev.touches[0], alto = b.offsetHeight, abajo = b.getBoundingClientRect().bottom - t.clientY;
  arr = { b, c, alto, x: t.clientX, y: t.clientY, fx: t.clientX, fy: t.clientY, s0: $('#rueda').scrollTop, estira: abajo < Math.min(28, alto * .36), r: setTimeout(() => { if (!arr) return; arr.va = true; tx = null; b.classList.add('alzada'); b.classList.toggle('estira', arr.estira); $('#rueda').classList.add('moviendo'); N.toque(); corre(); }, 380) };
}, { passive: true });
document.addEventListener('touchmove', ev => {
  if (!arr) return; const t = ev.touches[0]; if (!arr.va) { if (Math.hypot(t.clientX - arr.x, t.clientY - arr.y) > 9) suelta(); return; }
  ev.preventDefault(); arr.fx = t.clientX; arr.fy = t.clientY; lleva();
}, { passive: false });
// Cerca del borde la lista corre sola, más rápido cuanto más cerca está el dedo (como dragScroll de vkurko/calendar)
function corre() {
  if (!arr?.va) return; const rd = $('#rueda'), q = rd.getBoundingClientRect(), a = q.top + 50 - arr.fy, z = arr.fy - q.bottom + 50, v = a > 0 ? -Math.min(10, a / 3) : z > 0 ? Math.min(10, z / 3) : 0;
  if (v && Math.abs(arr.fy - arr.y) > 9) { const s0 = rd.scrollTop; rd.scrollTop += v; if (rd.scrollTop !== s0) lleva(); }
  requestAnimationFrame(corre);
}
const encima = (c, m) => C.choca(s, { ...c, ...m }).some(q => !q.com);
function lleva() {
  const { b, c } = arr, rd = $('#rueda'), rr = rd.getBoundingClientRect(), g = C.equipo(s), dy = arr.fy - arr.y + rd.scrollTop - arr.s0;
  if (arr.estira) {
    const dur = Math.max(15, Math.min(1440, Math.round((c.h + c.dur + dy / PX) / 15) * 15) - c.h); if (dur === arr.dur) return;
    arr.dur = dur; b.style.height = Math.max(dur * PX, 22) - 2 + 'px'; b.querySelector('span').textContent = `${fHora(L, c.h)} – ${fHora(L, c.h + dur)}`; b.classList.toggle('mal', dur > c.dur && encima(c, { dur })); return;
  }
  const h = Math.min(1440 - c.dur, Math.max(0, Math.round((c.h + dy / PX) / 15) * 15));
  if (g.length && c.eq) { const w = rr.width - 58, k = Math.min(g.length - 1, Math.max(0, Math.floor((arr.fx - rr.left - 58) / w * g.length))); arr.eq = g[k].id; b.style.setProperty('--x', k / g.length); b.style.setProperty('--w', 1 / g.length); }
  if (h !== arr.h) { arr.h = h; b.style.transform = `translateY(${(h - c.h) * PX}px)`; b.querySelector('span').textContent = fHora(L, h); }
  b.classList.toggle('mal', encima(c, { h, eq: arr.eq || c.eq }));
}
document.addEventListener('touchend', ev => {
  const a = arr; if (!a) return; suelta(); if (!a.va) return; ev.preventDefault(); const c = a.c, h = a.h ?? c.h, eq = a.eq || c.eq, dur = a.dur ?? c.dur;
  if (h === c.h && eq === c.eq && dur === c.dur) return pinta();
  if (!(a.estira && dur < c.dur) && encima(c, { h, eq, dur })) { pinta(); return avisa(x.noCabe); }
  const antes = { ...c }, n = { ...c, h, dur, ...(eq && { eq }) }; C.guardaCita(s, n); guarda(); N.toque(); pinta();
  avisa(`${n.cli ? quien(n) : n.txt || x.bloqueo}: ${a.estira ? fDur(L, dur) : fHora(L, h)}`, h !== antes.h && C.fechaLocal(n.d, h) > new Date() && n.cli ? [x.avisarCambio, () => abre('msj', { tipo: 'cambio', cit: n, cli: n.cli })] : [x.deshacer, () => { C.guardaCita(s, antes); guarda(); pinta(); }], 8000);
}, { passive: false });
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
let tx = null; document.addEventListener('touchstart', ev => { tx = !hoja && (vista === 'dia' || vista === 'portada') && ev.touches.length === 1 ? [ev.touches[0].clientX, ev.touches[0].clientY, !!ev.target.closest('.semana')] : null; }, { passive: true });
document.addEventListener('touchend', ev => { if (!tx) return; const dx = ev.changedTouches[0].clientX - tx[0], dy = ev.changedTouches[0].clientY - tx[1]; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) vista === 'portada' ? paso(port.p + (dx < 0 ? 1 : -1)) : ve(C.mas(dia, (dx < 0 ? 1 : -1) * (tx[2] ? 7 : 1))); tx = null; }, { passive: true });

let ultimo = '', salio = Date.now();
setInterval(() => { const t = C.ahora(); if (hoja || vista !== 'dia') return; if (ultimo && ultimo !== t.d && dia === ultimo) dia = t.d; ultimo = t.d; pinta(); }, 60000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { salio = Date.now(); A.alSalir(); } else { const t = C.ahora().d; if (!hoja && vista !== 'portada' && ((ultimo && ultimo !== t) || Date.now() - salio > 12e5)) ve(t); ultimo = t; N.programa(s); } });

(async () => {
  const r = await A.carga(); s = r.s; const n = (navigator.language || 'es').slice(0, 2); idioma(s.cfg.lang || (T[n] ? n : 'es')); dia = ultimo = C.ahora().d; s.cfg.listo ? ve(dia) : pintaPortada();
  if (r.estado === 'recuperada') avisa(x.recuperoSola, null, 9000);
  const App = globalThis.Capacitor?.isNativePlatform?.() && globalThis.Capacitor.registerPlugin('App');
  App?.addListener('backButton', () => { if (hoja) { const a = H[hoja.k](hoja).atras; a ? Q.hoja({ v: a }) : cierra(); } else if (vista === 'portada') port.p ? paso(port.p - 1) : App.minimizeApp(); else if (vista === 'gente') Q.agenda(); else if (dia !== C.ahora().d) ve(C.ahora().d); else App.minimizeApp(); });
  N.alTocar(d => { cierra(); ve(d.dia || C.ahora().d); if (d.avisar) abre('avisar', { d: d.dia }); });
  A.miraCopia(); N.programa(s);
  if (!A.enTelefono && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
