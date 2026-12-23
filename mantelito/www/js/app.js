import { TEXTOS, IDIOMAS } from './textos.js';
import { REFRANES } from './refranes.js';
import { PASOS } from './pasos.js';
import { suena } from './sonido.js';
import { NOVELA, ESTAMPAS } from './novela.js';
import { dibujo } from './objetos.js';
import { NOMBRES, TELAS } from './motivos.js';
import { mantel, motivo, tela, POR_MANTEL, ORILLA } from './tela.js';
import { JUEGOS, MONEDAS, nuevoJuego, actual, toca, avanza, ajusta, suma, tresDeHoy, azar, baraja } from './juegos.js';
import * as tel from './telefono.js';

const CLAVE = 'mantelito', app = document.getElementById('app');
const lengua = () => { const l = (navigator.language || 'es').slice(0, 2); return TEXTOS[l] ? l : 'es'; };
const plata = () => { const l = navigator.language || ''; return l.startsWith('ko') ? 'KRW' : l === 'es-MX' ? 'MXN' : l.startsWith('en') ? 'USD' : 'GTQ'; };
const inicial = () => ({ v: 1, idioma: lengua(), moneda: plata(), letra: 1, nivel: {}, recientes: {}, manteles: [{ tela: 0, puestos: [], orilla: 0 }], hecho: null, dias: 0, extras: 0, sesion: null, aviso: null, preguntado: false, sonido: true, capitulo: 0, corazonada: null });
let recien = null; // lo último que se tocó, para animar solo eso
let S, pantalla = 'inicio', dicho = '', listoDesde = 0;

const X = () => TEXTOS[S.idioma];
const cose = () => S.manteles[S.manteles.length - 1];
const bordados = () => S.manteles.reduce((a, m) => a + m.puestos.length, 0);
// El día cambia a las 4 de la mañana: quien juega pasada la medianoche no pierde el siguiente.
const hoy = () => { const d = new Date(Date.now() - 4 * 36e5); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const guarda = () => { const t = JSON.stringify(S); try { localStorage[CLAVE] = t; } catch { } tel.guardar(t); };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const cosa = k => X().cosas[k];
const boton = (a, t, cl = '', d = '') => `<button class="btn ${cl}" data-a="${a}" ${d}><span>${esc(t)}</span></button>`;
const hora = h => new Date(2026, 0, 1, h).toLocaleTimeString({ es: 'es-US', en: 'en-US', ko: 'ko-KR' }[S.idioma], { hour: 'numeric' });

// ---------- sesión ----------
function abre(tipo, juegos) { S.sesion = { dia: hoy(), tipo, juegos, k: 0, fase: 'juego', juego: null }; pon(); }
function pon() {
  const s = S.sesion, j = s.juegos[s.k], cl = j + S.idioma;
  s.juego = nuevoJuego(j, S.nivel[j] || 1, Math.floor(Math.random() * 2 ** 31), S.idioma, S.moneda, S.recientes[cl] ||= []);
  s.fase = 'juego';
}
function terminaJuego() {
  const s = S.sesion, e = s.juego; S.nivel[e.j] = ajusta(S.nivel[e.j] || 1, e);
  if (s.tipo === 'extra') { s.fase = 'orilla'; S.extras++; const m = cose(); s.orilla = m.orilla < ORILLA; if (s.orilla) m.orilla++; }
  else if (s.k + 1 < s.juegos.length) { s.fase = 'entre'; }
  else {
    if (cose().puestos.length >= POR_MANTEL) S.manteles.push({ tela: S.manteles.length % TELAS.length, puestos: [], orilla: 0 });
    s.opciones = baraja(NOMBRES.filter(k => !cose().puestos.includes(k)), azar(Date.now())).slice(0, 2); s.fase = 'escoge';
  }
}
const otroExtra = () => { const orden = ['refran', 'cambio', 'vuelto', 'alacena', 'pasos', 'mandado']; abre('extra', [orden[S.extras % orden.length]]); };

const hayCapitulo = () => S.capitulo < NOVELA[S.idioma].length;
// ---------- pantallas ----------
const cabeza = (centro = '', voz = false, abajo = '') => `<header class="cab"><div class="tira"><button class="txt" data-a="inicio">${X().volver}</button><span>${esc(centro)}</span>${voz && tel.hayVoz() ? `<button class="txt" data-a="oir">${X().escuchar}</button>` : '<i></i>'}</div>${abajo}</header>`;
const cruces = (van, n, nueva) => `<div class="cruces" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<svg viewBox="0 0 20 20" class="${i < van ? 'si' : ''} ${nueva && i === van - 1 ? 'nueva' : ''}"><path d="M4 4l12 12M16 4L4 16"/></svg>`).join('')}</div>`;

const P = {
  inicio() {
    const s = S.sesion, hecho = S.hecho === hoy(), media = s && s.fase !== 'visto';
    return `<main class="inicio"><div class="pano"><nav><span>${Object.entries(IDIOMAS).map(([k, n]) => `<button lang="${k}" data-a="idioma" data-v="${k}" aria-pressed="${k === S.idioma}">${n}</button>`).join('')}</span><button data-a="ajustes">${X().ajustes}</button></nav><canvas id="mantel" role="img" aria-label="${esc(X().van(bordados()))}"></canvas></div>
    <section class="abajo"><p class="lead">${esc(hecho ? X().hechoHoy + ' ' + (cose().orilla < ORILLA ? X().orillaMas : X().manana) : bordados() ? X().van(bordados()) + ' ' + X().hoyTres : X().saluda)}</p>
    ${media ? boton('seguir', X().seguir, 'pri') : hecho ? boton('otra', X().otra, 'pri') + `<div class="dos">${boton('compartir', X().compartir)}${boton('lista', X().escoger)}</div>` : boton('empezar', X().empezar, 'pri')}</section></main>`;
  },
  juego() {
    const s = S.sesion;
    if (s.fase === 'entre') return `${cabeza(X().juegoDe(s.k + 1, s.juegos.length))}<main class="medio">${cruces(s.k + 1, s.juegos.length)}<h1>${X().finJuego}</h1><p class="lead">${esc(X().falta(s.juegos.length - s.k - 1))}</p></main><footer class="pie">${boton('proximo', X().siguiente, 'pri')}</footer>`;
    if (s.fase === 'escoge') return `${cabeza()}<main class="medio arriba"><h1>${X().escogeDibujo}</h1><p class="lead">${X().escogeSub}</p><div class="opciones">${s.opciones.map((k, i) => `<button data-a="borda" data-v="${i}" aria-label="${i + 1}"><canvas class="muestra" data-k="${k}"></canvas></button>`).join('')}</div></main>`;
    if (s.fase === 'bordando' || s.fase === 'orilla') {
      const lleno = s.fase === 'bordando' && cose().puestos.length === POR_MANTEL, extra = s.fase === 'orilla';
      return `<main class="inicio fin"><div class="pano"><canvas id="mantel" data-anima="${extra ? (s.orilla ? 'orilla' : '') : 'dibujo'}"></canvas></div><section class="abajo"><h1>${lleno ? X().completo : extra ? X().bien[S.extras % 5] : X().bordado}</h1>
      <p class="lead">${esc(lleno ? X().completoSub : extra ? (cose().orilla < ORILLA ? X().orillaMas : X().orillaLista) : X().van(bordados()))}</p>
      ${extra ? boton('otra', X().otra, 'pri') + boton('inicio', X().listoHoy) : boton('novela', X().siguiente, 'pri') + boton('compartir', X().compartir)}</section></main>`;
    }
    if (s.fase === 'novela') {
      const c = NOVELA[S.idioma][s.cap], h = Math.min(20, Math.max(8, new Date().getHours())), ya = s.corazonada != null, preg = ya && tel.nativo && !S.preguntado && S.aviso == null;
      return `${cabeza(X().novela, true)}<main class="novela"><div class="estampa"><b>${X().capitulo(s.cap + 1)}</b><canvas class="muestra" data-k="${ESTAMPAS[s.cap % ESTAMPAS.length]}"></canvas></div>${s.antes != null ? `<p class="dijo">${esc(X().dijo(NOVELA[S.idioma][s.cap - 1].op[s.antes]))}</p>` : ''}<h1>${esc(c.titulo)}</h1><p class="cuento">${esc(c.texto)}</p><h2>${esc(c.pregunta)}</h2>
      <div class="renglones">${c.op.map((o, i) => `<button data-a="corazonada" data-v="${i}" class="${ya && s.corazonada === i ? 'si' : ''}" aria-pressed="${s.corazonada === i}">${esc(o)}</button>`).join('')}</div></main>
      <footer class="pie ${ya ? '' : 'vacio'}">${ya ? `<p class="lead">${esc(preg ? X().aviso(hora(h)) : X().manana2)}</p>${preg ? boton('avisoSi', X().avisoSi, 'pri', `data-v="${h}"`) + boton('avisoNo', X().avisoNo) : boton('inicio', X().listoHoy, 'pri')}` : ''}</footer>`;
    }
    const e = s.juego, q = actual(e), v = V[e.j](e, q), t = s.tipo === 'extra' ? X().juegos[e.j] : X().juegoDe(s.k + 1, s.juegos.length);
    return `${cabeza(t, true, cruces(e.i + (q.hecho ? 1 : 0), e.rondas.length, q.hecho))}<main class="juego ${e.j}"><h1 id="pregunta">${esc(v.p)}</h1>${e.j === 'refran' ? '' : `<p class="dicho" aria-live="assertive">${esc(q.hecho ? '' : dicho)}</p>`}${v.h}</main>
    <footer class="pie ${q.hecho ? 'ok' : ''}">${q.hecho ? `<strong>${X().bien[(e.i + S.dias) % 5]}</strong>${boton('ronda', X().siguiente, 'pri')}` : v.pie || ''}</footer>`;
  },
  lista: () => `${cabeza(X().escoger)}<main class="filas">${JUEGOS.map(j => `<button data-a="uno" data-v="${j}">${X().juegos[j]}<i aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<svg viewBox="0 0 20 20" class="${i < Math.floor(S.nivel[j] || 1) ? 'si' : ''}"><path d="M4 4l12 12M16 4L4 16"/></svg>`).join('')}</i></button>`).join('')}</main>`,
  manteles: () => `${cabeza(X().guardados)}<main class="galeria">${S.manteles.map((m, i) => `<figure><canvas class="guardado" data-i="${i}"></canvas><figcaption>${X().guardado(i + 1)}</figcaption></figure>`).reverse().join('')}</main>`,
  ajustes() {
    const grupo = (t, a, ops, val) => `<fieldset><legend>${t}</legend>${ops.map(([k, n]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${String(k) === String(val)}">${esc(n)}</button>`).join('')}</fieldset>`;
    return `${cabeza(X().ajustes)}<main class="ajustes">${grupo(X().idioma, 'idioma', Object.entries(IDIOMAS), S.idioma)}${grupo(X().letra, 'letra', [[1, X().grande], [1.18, X().masGrande]], S.letra)}${grupo(X().sonido, 'sonido', [[true, X().si], [false, X().no]], S.sonido)}${grupo(X().dinero, 'moneda', Object.entries(MONEDAS).map(([k, m]) => [k, m.nombre]), S.moneda)}
    ${tel.nativo ? grupo(X().recordar, 'aviso', [['', X().no], ...[9, 12, 15, 18].map(h => [h, hora(h)])], S.aviso ?? '') : ''}${boton('manteles', X().guardados)}<p class="nota">${X().privacidad}</p><p class="nota">${X().letras}: Atkinson Hyperlegible, Alegreya, Gowun Batang, IBM Plex Sans KR, İlmek (SIL OFL 1.1).</p></main>`;
  },
};

// ---------- cada juego ----------
const ficha = (k, cl = '', a = 'toca') => `<button class="cosa ${cl} ${recien === k ? 'recien' : ''}" data-a="${a}" data-v="${k}" ${/ya|no/.test(cl) ? 'aria-disabled="true"' : ''}>${dibujo(k)}<b>${esc(cosa(k)[0])}</b></button>`;
const hueco = (n, c) => '<div class="cosa"></div>'.repeat((c - n % c) % c);
const quieta = k => `<div class="cosa">${dibujo(k)}<b>${esc(cosa(k)[0])}</b></div>`;
const col = n => n <= 4 ? 2 : 3;
const V = {
  refran(e, q) {
    const L = REFRANES[e.idioma];
    const falla = !q.hecho && dicho && q.mal.length ? q.mal.at(-1) : null, fin = q.hecho ? q.i : falla;
    return { p: X().refran.ayuda, h: `<blockquote class="${falla != null ? 'falla' : ''}"><p>${esc(L[q.i][0])}${fin == null ? '…' : ` <em>${esc(L[fin][1])}</em>`}</p>${falla != null ? `<small aria-live="assertive">${esc(dicho)}</small>` : ''}</blockquote>${q.hecho ? '' : `<div class="renglones">${q.op.map(k => `<button data-a="toca" data-v="${k}" class="${q.mal.includes(k) ? 'no' : ''}" ${q.mal.includes(k) ? 'aria-disabled="true"' : ''}>${esc(L[k][1])}</button>`).join('')}</div>`}` };
  },
  pasos(e, q) {
    const L = PASOS[e.idioma][q.i], hechos = q.orden.slice(0, q.van);
    return { p: q.hecho ? L.titulo : q.van ? X().pasos.luego : X().pasos.ayuda, h: `${q.hecho ? '' : `<p class="titulo">${esc(L.titulo)}</p>`}<ol class="hechos">${hechos.map(k => `<li>${esc(L.pasos[k])}</li>`).join('')}</ol><div class="renglones">${q.op.filter(k => !hechos.includes(k)).map(k => `<button data-a="toca" data-v="${k}" class="${q.mal === k ? 'mal' : ''}">${esc(L.pasos[k])}</button>`).join('')}</div>` };
  },
  mandado(e, q) {
    if (q.fase === 'mira') return { p: X().mandado.mira(q.lista.length), h: `<div class="mesa c${col(q.lista.length)}">${q.lista.map(quieta).join('')}${hueco(q.lista.length, col(q.lista.length))}</div>`, pie: boton('fase', X().mandado.listo, 'pri') };
    return { p: X().mandado.busca, h: `<p class="titulo">${X().mandado.van(q.tiene.length, q.lista.length)}</p><div class="mesa c3 n${q.puesto.length}">${q.puesto.map(k => ficha(k, q.tiene.includes(k) ? 'ya' : q.mal.includes(k) ? 'no' : '')).join('')}</div>`, pie: boton('fase', X().mandado.ver) };
  },
  alacena(e, q) {
    const c = q.puertas.length <= 4 ? 2 : 3;
    if (q.fase === 'mira') return { p: X().alacena.mira, h: `<div class="mesa mueble c${c}">${q.puertas.map(k => k ? quieta(k) : '<div class="cosa"></div>').join('')}</div>`, pie: boton('fase', X().alacena.listo, 'pri') };
    const pide = q.pide[Math.min(q.van, q.pide.length - 1)], x = cosa(pide);
    return { p: X().alacena.donde(x[1], x[2]), h: `<div class="mesa mueble c${c}">${q.puertas.map((k, i) => q.vistas.includes(i) || q.mal === i || q.hecho ? `<div class="cosa ${q.mal === i ? 'mal' : ''} ${recien === i ? 'recien' : ''}">${k || q.mal === i ? dibujo(k || 'gato') + `<b>${esc(cosa(k || 'gato')[0])}</b>` : ''}</div>` : `<button class="cosa puerta" data-a="toca" data-v="${i}" aria-label="${i + 1}"><i></i></button>`).join('')}</div>` };
  },
  cambio(e, q) {
    const c = col(q.antes.length);
    if (q.fase === 'mira') return { p: X().cambio.mira, h: `<div class="mesa c${c}">${q.antes.map(quieta).join('')}${hueco(q.antes.length, c)}</div>`, pie: boton('fase', X().cambio.listo, 'pri') };
    return { p: X().cambio.busca, h: `<div class="mesa c${c}">${q.despues.map(k => ficha(k, q.hecho && k === q.nuevo ? 'ya' : q.mal.includes(k) ? 'no' : '')).join('')}${hueco(q.despues.length, c)}</div>`, pie: boton('fase', X().cambio.ver) };
  },
  vuelto(e, q) {
    const M = MONEDAS[e.moneda], s = suma(q), pasa = s > q.total;
    return { p: X().vuelto.ayuda, h: `<dl class="cuenta"><div><dt>${X().vuelto.cuenta}</dt><dd>${M.pone(q.total)}</dd></div><div class="${pasa ? 'pasa' : ''}"><dt>${X().vuelto.lleva}</dt><dd>${M.pone(s)}</dd></div></dl>
      <div class="caja">${M.piezas.map(n => `<button data-a="toca" data-v="${n}" class="pieza ${n < M.piezas[M.piezas.length > 4 && e.moneda !== 'GTQ' && e.moneda !== 'USD' ? (e.moneda === 'KRW' ? 2 : 3) : 1] ? 'moneda' : 'billete'} t${M.piezas.indexOf(n)}" ${pasa || q.hecho ? 'aria-disabled="true"' : ''}><span>${M.pone(n)}</span></button>`).join('')}</div>`,
      pie: q.puso.length ? boton('quitar', X().vuelto.quitar + ' ' + M.pone(q.puso.at(-1)), pasa ? 'pri' : '') : '' };
  },
};
function respuesta(e, q, que) { // qué decir cuando no era
  const t = X()[e.j];
  if (e.j === 'mandado') return t.casi(cosa(que)[0]);
  if (e.j === 'alacena') { const k = q.puertas[que]; if (!k) return t.nada; const c = cosa(k), a = c[3] || c[1]; return t.casi(S.idioma === 'en' ? a[0].toUpperCase() + a.slice(1) : a, c[2]); }
  if (e.j === 'vuelto') return t.pasa(MONEDAS[e.moneda].pone(suma(q) - q.total));
  return t.casi;
}
const enVoz = () => { if (S.sesion.fase === 'novela') { const c = NOVELA[S.idioma][S.sesion.cap]; return `${c.titulo}. ${c.texto} ${c.pregunta} ${c.op.join('. ')}.`; } const e = S.sesion.juego, q = actual(e), v = V[e.j](e, q); let t = v.p; if (e.j === 'refran') t = `${REFRANES[e.idioma][q.i][0]}… ${q.hecho ? REFRANES[e.idioma][q.i][1] : q.op.map(k => REFRANES[e.idioma][k][1]).join('. ')}`; if (e.j === 'pasos') t += '. ' + q.op.filter(k => !q.orden.slice(0, q.van).includes(k)).map(k => PASOS[e.idioma][q.i].pasos[k]).join('. '); if (e.j === 'mandado' && q.fase === 'mira') t += ' ' + q.lista.map(k => cosa(k)[0]).join(', '); if (e.j === 'vuelto') t += ` ${X().vuelto.cuenta}: ${MONEDAS[e.moneda].pone(q.total)}`; return t; };

// ---------- dibujar ----------
let cuadro = 0, mueve = matchMedia('(prefers-reduced-motion: reduce)');
function pinta(nueva = true) {
  cancelAnimationFrame(cuadro); document.documentElement.lang = S.idioma; document.documentElement.style.setProperty('--z', S.letra); document.body.classList.toggle('quieto', !nueva);
  document.documentElement.style.setProperty('--tela', TELAS[cose().tela].fondo);
  app.innerHTML = P[pantalla](); document.title = X().nombre;
  if (nueva) { scrollTo(0, 0); listoDesde = performance.now() + 350; } // un toque doble no se salta la pantalla siguiente
  lienzos();
}
function lienzos() {
  const c = document.getElementById('mantel');
  if (c) {
    const caja = c.parentElement, e = getComputedStyle(caja), ancho = Math.min(caja.clientWidth, (caja.clientHeight - parseFloat(e.paddingTop) - 6) * 74 / 91, 560), muestra = pantalla === 'inicio' && !bordados() && !S.sesion, m = muestra ? { tela: 0, puestos: NOMBRES.slice(4), orilla: ORILLA } : cose(), a = c.dataset.anima, sig = !muestra && pantalla === 'inicio' && S.hecho !== hoy() && m.puestos.length < POR_MANTEL;
    if (!a || mueve.matches) mantel(c, m, ancho, { siguiente: sig });
    else { const t0 = performance.now(), dura = a === 'dibujo' ? 2600 : 900; const paso = t => { const f = Math.min(1, Math.max(0, (t - t0) / dura)); mantel(c, m, ancho, a === 'dibujo' ? { progreso: f } : { progOrilla: f }); if (f < 1) cuadro = requestAnimationFrame(paso); else delete c.dataset.anima; }; paso(t0); }
  }
  document.querySelectorAll('.muestra').forEach(c => { const d = devicePixelRatio || 1, l = c.closest('.estampa') ? c.parentElement.clientHeight : c.parentElement.clientWidth, p = Math.floor(l * d / 19), T = TELAS[cose().tela]; c.width = c.height = Math.round(l * d); c.style.width = l + 'px'; const g = c.getContext('2d'), o = Math.round((c.width - 15 * p) / 2); tela(g, c.width, c.height, T, p); motivo(g, c.dataset.k, o, o, p, T); });
  document.querySelectorAll('.guardado').forEach(c => mantel(c, S.manteles[+c.dataset.i], Math.min(480, c.parentElement.clientWidth)));
}
const ve = p => { pantalla = p; dicho = ''; pinta(); };
const programa = () => tel.avisar(S.aviso, X().avisoTitulo, X().avisoCuerpo, S.hecho === hoy());

const A = {
  inicio() { if (S.sesion?.fase === 'orilla' || S.sesion?.fase === 'novela' && S.sesion.corazonada != null) S.sesion = null; ve('inicio'); },
  empezar() { abre('hoy', tresDeHoy(S.dias)); ve('juego'); }, seguir() { ve('juego'); }, otra() { otroExtra(); ve('juego'); },
  lista() { ve('lista'); }, uno(v) { abre('extra', [v]); ve('juego'); }, ajustes() { ve('ajustes'); }, manteles() { ve('manteles'); },
  proximo() { S.sesion.k++; pon(); ve('juego'); },
  fase() { toca(S.sesion.juego, 'fase'); dicho = ''; pinta(); },
  quitar() { toca(S.sesion.juego, 'quitar'); dicho = ''; pinta(false); },
  toca(v) {
    const e = S.sesion.juego, q = actual(e), que = /^\d+$/.test(v) ? +v : v, r = toca(e, que); if (r === 'nada') return;
    recien = que; if (S.sonido) suena(q.hecho ? 'ronda' : r);
    dicho = r === 'mal' ? respuesta(e, q, que) : ''; if (q.hecho) listoDesde = performance.now() + 350; pinta(false); recien = null;
  },
  ronda() { if (avanza(S.sesion.juego)) terminaJuego(); ve('juego'); },
  borda(v) { const s = S.sesion; if (s.fase !== 'escoge') return; cose().puestos.push(s.opciones[+v]); S.hecho = hoy(); S.dias++; s.fase = 'bordando'; if (S.sonido) suena('final'); programa(); ve('juego'); },
  novela() {
    const s = S.sesion; if (!hayCapitulo()) { S.sesion = null; return ve('inicio'); }
    if (s.fase !== 'novela') { s.fase = 'novela'; s.cap = S.capitulo++; s.antes = S.corazonada; s.corazonada = null; S.corazonada = null; } ve('juego');
  },
  corazonada(v) { S.sesion.corazonada = S.corazonada = +v; pinta(false); app.querySelector('.pie .btn')?.scrollIntoView({ block: 'end' }); },
  async avisoSi(v) { S.preguntado = true; if (await tel.permiso()) { S.aviso = +v; programa(); } guarda(); pinta(false); }, avisoNo() { S.preguntado = true; pinta(false); },
  idioma(v) { S.idioma = v; if (S.sesion?.fase === 'juego') pon(); programa(); pinta(); }, sonido(v) { S.sonido = v === 'true'; if (S.sonido) suena('bien'); pinta(false); }, letra(v) { S.letra = +v; pinta(false); }, moneda(v) { S.moneda = v; if (S.sesion?.fase === 'juego' && S.sesion.juego.j === 'vuelto') pon(); pinta(false); },
  async aviso(v) { if (v === '') S.aviso = null; else if (await tel.permiso()) S.aviso = +v; S.preguntado = true; programa(); guarda(); pinta(false); },
  oir() { tel.decir(enVoz(), S.idioma); },
  async compartir() {
    const c = document.createElement('canvas'), f = document.createElement('canvas'), T = TELAS[cose().tela]; mantel(c, cose(), 1080 / Math.min(3, devicePixelRatio || 1));
    f.width = c.width; f.height = Math.round(c.height + c.width * .13); const g = f.getContext('2d'); tela(g, f.width, f.height, T, c.width / 74); g.drawImage(c, 0, 0);
    try { await document.fonts.load('700 40px Ilmek'); } catch { } g.fillStyle = T.b; g.textAlign = 'center'; g.font = `700 ${Math.round(c.width * .075)}px Ilmek`; g.fillText(`${X().nombre} · ${bordados()}`, f.width / 2, c.height + c.width * .075);
    tel.compartir(f.toDataURL('image/png'), X().mensaje(bordados()) + ' https://yonghokvlee.github.io/mantelito/www/').catch(() => { });
  },
};
app.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b || b.getAttribute('aria-disabled') || performance.now() < listoDesde) return;
  if (b.dataset.a !== 'oir') tel.callar(); A[b.dataset.a](b.dataset.v); guarda();
});
tel.atras(() => pantalla === 'inicio' ? tel.cerrar() : pantalla === 'manteles' ? ve('ajustes') : (A.inicio(), guarda()));
let ancho = innerWidth; addEventListener('resize', () => { if (Math.abs(innerWidth - ancho) > 8 || pantalla === 'inicio') { ancho = innerWidth; if (S) lienzos(); } });
document.addEventListener('visibilitychange', () => { if (!S) return; if (document.hidden) { tel.callar(); guarda(); } else if (pantalla === 'inicio') pinta(); });

const valida = s => s && s.v === 1 && Array.isArray(s.manteles) && s.manteles.length && TEXTOS[s.idioma] && MONEDAS[s.moneda] && (!s.sesion || JUEGOS.includes(s.sesion.juegos?.[s.sesion.k]));
(async () => {
  let s = null; try { s = JSON.parse(localStorage[CLAVE] || 'null'); } catch { } if (!valida(s)) s = await tel.leer();
  S = valida(s) ? { ...inicial(), ...s } : inicial(); if (S.sesion?.fase === 'orilla') S.sesion = null;
  pinta(); document.fonts?.ready.then(() => pantalla === 'inicio' && lienzos()); programa();
  if (!tel.nativo && 'serviceWorker' in navigator && location.protocol === 'https:' && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
