import { TEXTOS, IDIOMAS } from './textos.js';
import { REFRANES } from './refranes.js';
import { PASOS } from './pasos.js';
import { suena } from './sonido.js';
import { NOVELA, ESTAMPAS } from './novela.js';
import { dibujo } from './objetos.js';
import { LUGARES, TELAS } from './cuadra.js';
import { mantel, muestra, tela, listas, espera, prepara, ANCHO, ALTO, POR_MANTEL, ORILLA, servilleta } from './bordado.js';
import { JUEGOS, MONEDAS, nuevoJuego, actual, toca, avanza, ajusta, suma, tresDeHoy, gancho, sirven, pareja, otroJuego, tapada, tramo } from './juegos.js';
import { SOPAS } from './sopas.js';
import { PRIVACIDAD, CORREO, FECHA } from './privacidad.js';
import * as tel from './telefono.js';

const CLAVE = 'mantelito', app = document.getElementById('app');
const lengua = () => { const l = (navigator.language || 'es').slice(0, 2); return TEXTOS[l] ? l : 'es'; };
const plata = () => { const l = navigator.language || ''; return l.startsWith('ko') ? 'KRW' : l === 'es-MX' ? 'MXN' : l.startsWith('en') ? 'USD' : 'GTQ'; };
const inicial = () => ({ v: 2, idioma: lengua(), moneda: plata(), letra: 1, nivel: {}, recientes: {}, manteles: [{ tela: 0, puestos: [], orilla: 0 }], hecho: null, dias: 0, extras: 0, sesion: null, aviso: null, preguntado: false, sonido: true, capitulo: 0, corazonada: null, conocido: false, vistos: {}, servilletas: [], labor: null });
let recien = null; // lo último que se tocó, para animar solo eso
let S, pantalla = 'inicio', hoja = 0, postal = null, frase = 0, dicho = '', listoDesde = 0;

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
// Cuántas letras de al menos 48 px caben en este teléfono.
const cabe = () => { const libre = x => Math.floor((innerHeight - 380 * S.letra) / x); return [Math.min(7, Math.floor(Math.min(600, innerWidth) / 50)), Math.max(5, Math.min(9, libre(48))), Math.max(3, libre(50) + 2)]; }; // columnas y filas de letras; filas de fichas y tarjetas
function pon() {
  const s = S.sesion, j = s.juegos[s.k], cl = j + S.idioma;
  s.juego = nuevoJuego(j, S.nivel[j] || 1, Math.floor(Math.random() * 2 ** 31), S.idioma, S.moneda, S.recientes[cl] ||= [], !S.dias && s.tipo === 'hoy' && j === 'refran' ? gancho(S.idioma) : undefined, !S.dias && s.tipo === 'hoy', cabe());
  s.fase = 'juego';
}
function terminaJuego() {
  const s = S.sesion, e = s.juego, era = Math.floor(S.nivel[e.j] || 1); S.nivel[e.j] = ajusta(S.nivel[e.j] || 1, e);
  if (s.tipo === 'extra') { // cada juego extra borda un tercio de una servilleta
    s.fase = 'servilleta'; S.extras++; S.labor ||= { k: motivo(), van: 0 }; S.labor.van++; const ya = Math.floor(S.nivel[e.j]); s.subio = ya > era ? ya : 0;
    s.servi = { ...S.labor, tela: S.servilletas.length + 1 }; if (S.labor.van >= PASADAS) { S.servilletas.push(S.labor.k); S.labor = null; }
  }
  else if (s.k + 1 < s.juegos.length) { s.fase = 'entre'; }
  else {
    if (cose().puestos.length >= POR_MANTEL) S.manteles.push({ tela: S.manteles.length % TELAS.length, puestos: [], orilla: 0 });
    s.opciones = LUGARES[cose().puestos.length].op; s.fase = 'escoge';
  }
}
const MOTIVOS = LUGARES.flatMap((_, i) => LUGARES[i * 7 % LUGARES.length].op[0]).concat(LUGARES.map((_, i) => LUGARES[i * 7 % LUGARES.length].op[1])), PASADAS = 3;
const motivo = () => { const v = S.servilletas.length % MOTIVOS.length, tiene = S.servilletas.slice(S.servilletas.length - v); return MOTIVOS.find(k => !tiene.includes(k)) || MOTIVOS[v]; };
const sigue = () => otroJuego(S.extras, S.sesion?.juegos?.[0]), faltaServi = () => PASADAS - (S.labor?.van || 0);
const otroExtra = () => abre('extra', [sigue()]);

const hayCapitulo = () => S.capitulo < NOVELA[S.idioma].length;
// ---------- pantallas ----------
const cabeza = (centro = '', voz = false, abajo = '') => `<header class="cab"><div class="tira"><button class="txt" data-a="inicio">${X().volver}</button><span>${esc(centro)}</span>${voz && tel.hayVoz() ? `<button class="txt" data-a="oir">${X().escuchar}</button>` : '<i></i>'}</div>${abajo}</header>`;
const florcita = si => `<svg viewBox="0 0 24 24" class="${si}">${[0, 72, 144, 216, 288].map(g => `<ellipse cx="12" cy="6.2" rx="3.7" ry="5" transform="rotate(${g} 12 12)"/>`).join('')}<circle cx="12" cy="12" r="2.8"/></svg>`;
const cruces = (van, n, nueva) => `<div class="cruces" aria-hidden="true">${Array.from({ length: n }, (_, i) => florcita(`${i < van ? 'si' : ''} ${nueva && i === van - 1 ? 'nueva' : ''}`)).join('')}</div>`;

// El primer día se dice qué es y qué se hace; después, la pregunta que dejó la novela.
function gana(hecho, media) {
  const cap = NOVELA[S.idioma][S.capitulo - 1], espera = cap && S.corazonada != null && hayCapitulo();
  if (!S.dias && !media) return `<p class="antes">${X().nombre}</p><h1>${esc(X().invita)}</h1><p class="lead">${esc(X().saluda)}</p>`;
  if (espera) return `<p class="antes">${hecho ? X().mananaSe : X().hoySe}: ${esc(cap.titulo)}</p><h1>${esc(cap.pregunta)}</h1><p class="lead">${esc(hecho ? (X().servi(faltaServi())) : X().tresYCap(S.capitulo + 1))}</p>`;
  return `<h1>${esc(hecho ? X().hechoHoy : bordados() ? X().van(bordados()) : X().hoyTres)}</h1>${bordados() ? `<p class="lead">${esc(hecho ? (X().servi(faltaServi())) : X().hoyTres)}</p>` : ''}`;
}

// Bienvenida: tres hojas, solo la primera vez. En la segunda se ven los juegos; en la tercera, la aguja.
const EMPEZADO = ['casaCielo', 'gato', 'sol', 'naranjo', 'tienda', 'senora', 'geranio', 'volcan'];
const TROZO = { // un vistazo de cada juego: sale en la presentación y antes de jugarlo por primera vez
  refran: () => `<p>${esc(REFRANES[S.idioma][gancho(S.idioma)][0])}…</p>`,
  pasos: () => '<p class="cuenta">1, 2, 3…</p>',
  cartas: () => `<div class="par">${naipe(6)}${naipe(45)}</div>`,
  vuelto: () => `<p class="cuenta">${MONEDAS[S.moneda].pone(MONEDAS[S.moneda].piezas[2])} + ${MONEDAS[S.moneda].pone(MONEDAS[S.moneda].piezas[1])}</p>`,
  mandado: () => `<div class="mesa c3">${['pan', 'cafe', 'aguacate'].map(quieta).join('')}</div>`,
};
TROZO.fichas = () => `<div class="par igual">${['guitarra', 'guitarra'].map(k => `<i>${dibujo(k)}</i>`).join('')}</div>`;
TROZO.parejas = () => `<div class="par igual"><i>${dibujo('taza')}</i><i class="reves">${florcita('si')}</i><i class="reves">${florcita('si')}</i></div>`;
TROZO.sopa = () => `<p class="cuenta suelta">${[...X().cosas.pan[0].toUpperCase()].join(' ')}</p>`;
TROZO.alacena = TROZO.cambio = TROZO.mandado;
const probadita = (...j) => `<div class="probadita" aria-hidden="true">${j.map(x => TROZO[x]()).join('')}</div>`;
const P = {
  intro() {
    const [t, d] = X().intro[hoja], fin = hoja === 2;
    return `<main class="inicio intro"><div class="pano"><nav>${hoja ? '<span></span>' : `<span>${Object.entries(IDIOMAS).map(([k, n]) => `<button lang="${k}" data-a="idioma" data-v="${k}" aria-pressed="${k === S.idioma}">${n}</button>`).join('')}</span>`}<button data-a="saltar">${X().saltar}</button></nav>${hoja === 1 ? probadita('refran', 'fichas', 'mandado') : '<canvas id="mantel" aria-hidden="true"></canvas>'}</div>
    <section class="abajo"><h1>${esc(t)}</h1><p>${esc(d)}</p><div class="hojas" aria-label="${hoja + 1} / 3">${[0, 1, 2].map(i => florcita(i <= hoja ? 'si' : '')).join('')}</div>${boton(fin ? 'probar' : 'hoja', fin ? X().probar : X().siguiente, 'pri')}</section></main>`;
  },
  inicio() {
    const s = S.sesion, hecho = S.hecho === hoy(), media = s && s.fase !== 'visto';
    return `<main class="inicio"><div class="pano"><nav><span>${Object.entries(IDIOMAS).map(([k, n]) => `<button lang="${k}" data-a="idioma" data-v="${k}" aria-pressed="${k === S.idioma}">${n}</button>`).join('')}</span><button data-a="ajustes">${X().ajustes}</button></nav><canvas id="mantel" role="img" aria-label="${esc(X().van(bordados()))}"></canvas></div>
    <section class="abajo">${gana(hecho, media)}
    ${media ? boton('seguir', X().seguir, 'pri') : hecho ? boton('otra', X().seguirCon(X().juegos[sigue()]), 'pri') + `<div class="dos">${boton('lista', X().escoger)}${boton('servilletas', X().misBordados)}</div>` : boton('empezar', S.dias ? X().empezar : X().jugar, 'pri')}</section></main>`;
  },
  juego() {
    const s = S.sesion;
    if (s.fase === 'entre') return `${cabeza(X().juegoDe(s.k + 1, s.juegos.length))}<main class="medio">${cruces(s.k + 1, s.juegos.length)}<h1>${X().finJuego}</h1><p class="lead">${esc(X().falta(s.juegos.length - s.k - 1))}</p></main><footer class="pie">${boton('proximo', X().siguiente, 'pri')}</footer>`;
    if (s.fase === 'escoge') return `${cabeza()}<main class="medio arriba"><h1>${X().escogeDibujo}</h1><p class="lead">${X().escogeSub}</p><div class="opciones">${s.opciones.map((k, i) => `<button data-a="borda" data-v="${i}" aria-label="${i + 1}"><canvas class="muestra" data-k="${k}"></canvas></button>`).join('')}</div></main>`;
    if (s.fase === 'bordando') {
      const lleno = cose().puestos.length === POR_MANTEL;
      return `<main class="inicio fin"><div class="pano"><canvas id="mantel" data-anima="dibujo"></canvas></div><section class="abajo"><h1>${lleno ? X().completo : X().bordado}</h1>
      <p class="lead">${esc(lleno ? X().completoSub : X().van(bordados()))}</p>${boton('novela', X().siguiente, 'pri')}${boton('postal', X().postal, '', 'data-v="mantel"')}</section></main>`;
    }
    if (s.fase === 'servilleta') {
      const lista = s.servi.van >= PASADAS;
      return `<main class="inicio fin"><div class="pano"><canvas id="servi" data-anima="1"></canvas></div><section class="abajo"><h1>${lista ? X().serviLista : X().bien[S.extras % 5]}</h1>
      <p class="lead">${esc((s.subio ? X().subio(X().juegos[s.juego.j], s.subio) + ' ' : '') + (lista ? X().serviVan((S.servilletas.length - 1) % MOTIVOS.length + 1, MOTIVOS.length) : X().servi(faltaServi())))}</p>
      ${boton('otra', X().seguirCon(X().juegos[sigue()]), 'pri')}<div class="dos">${lista ? boton('postal', X().postal, '', `data-v="${S.servilletas.length - 1}"`) : boton('uno', X().repetir, '', `data-v="${s.juegos[0]}"`)}${boton('inicio', X().listoHoy)}</div></section></main>`;
    }
    if (s.fase === 'novela') {
      const c = NOVELA[S.idioma][s.cap], h = Math.min(20, Math.max(8, new Date().getHours())), ya = s.corazonada != null, preg = ya && tel.nativo && !S.preguntado && S.aviso == null;
      return `${cabeza(X().novela, true)}<main class="novela"><div class="estampa"><b>${X().capitulo(s.cap + 1)}</b><canvas class="muestra" data-k="${ESTAMPAS[s.cap % ESTAMPAS.length]}"></canvas></div>${s.antes != null ? `<p class="dijo">${esc(X().dijo(NOVELA[S.idioma][s.cap - 1].op[s.antes]))}</p>` : ''}<h1>${esc(c.titulo)}</h1><p class="cuento">${esc(c.texto)}</p><h2>${esc(c.pregunta)}</h2>
      <div class="renglones">${c.op.map((o, i) => `<button data-a="corazonada" data-v="${i}" class="${ya && s.corazonada === i ? 'si' : ''}" aria-pressed="${s.corazonada === i}">${esc(o)}</button>`).join('')}</div></main>
      <footer class="pie ${ya ? '' : 'vacio'}">${ya ? `<p class="lead">${esc(preg ? X().aviso(hora(h)) : X().manana2)}</p>${preg ? boton('avisoSi', X().avisoSi, 'pri', `data-v="${h}"`) + boton('avisoNo', X().avisoNo) : boton('otra', X().masJuegos, 'pri') + boton('inicio', X().listoHoy)}` : ''}</footer>`;
    }
    if (!S.vistos[s.juego.j]) return `${cabeza(s.tipo === 'extra' ? '' : X().juegoDe(s.k + 1, s.juegos.length))}<main class="medio como">${probadita(s.juego.j)}<h1>${esc(X().juegos[s.juego.j])}</h1><p>${esc(X().como[s.juego.j])}</p></main><footer class="pie">${boton('entendido', X().entendido, 'pri')}</footer>`;
    const e = s.juego, q = actual(e), v = V[e.j](e, q), t = s.tipo === 'extra' ? X().juegos[e.j] : X().juegoDe(s.k + 1, s.juegos.length);
    return `${cabeza(t, true, cruces(e.i + (q.hecho ? 1 : 0), e.rondas.length, q.hecho))}<main class="juego ${e.j}">${v.p ? `<h1>${esc(v.p)}</h1>` : ''}${e.j === 'refran' ? '' : `<p class="dicho" aria-live="assertive">${esc(q.hecho ? '' : dicho)}</p>`}${v.h}</main>
    <footer class="pie ${q.hecho ? 'ok' : ''}">${q.hecho ? `<strong>${X().bien[(e.i + S.dias) % 5]}</strong>${boton('ronda', X().siguiente, 'pri')}` : v.pie || ''}</footer>`;
  },
  lista: () => `${cabeza(X().escoger)}<main class="filas">${JUEGOS.map(j => `<button data-a="uno" data-v="${j}">${X().juegos[j]}<i aria-hidden="true">${Array.from({ length: 8 }, (_, i) => florcita(i < Math.floor(S.nivel[j] || 1) ? 'si' : '')).join('')}</i></button>`).join('')}</main>`,
  servilletas: () => `${cabeza(X().misBordados)}<main class="cajon"><p class="lead">${esc(S.servilletas.length ? X().serviVan((S.servilletas.length - 1) % MOTIVOS.length + 1, MOTIVOS.length) : X().bordadosSub)}</p>${boton('postal', X().postal, '', 'data-v="mantel"')}${boton('manteles', X().verManteles)}<div class="monton">${MOTIVOS.map((k, i) => { const u = S.servilletas.lastIndexOf(k); return u < 0 ? `<i class="falta"><img src="${rutaFoto(k)}" alt=""></i>` : `<button data-a="postal" data-v="${u}" style="background:${TELAS[(u + 1) % TELAS.length].fondo}" aria-label="${i + 1}"><img src="${rutaFoto(k)}" alt=""></button>`; }).join('')}</div></main>`,
  postal: () => `${cabeza(X().postal)}<main class="postal"><div class="foto"><canvas id="postal"></canvas></div><h2>${esc(X().postalSub)}</h2><div class="renglones">${X().frases.map((f, i) => `<button data-a="frase" data-v="${i}" class="${frase === i ? 'si' : ''}" aria-pressed="${frase === i}">${esc(f)}</button>`).join('')}</div></main><footer class="pie">${tel.puedeMandar ? boton('compartir', X().mandar, 'pri') : `<p class="lead">${esc(X().sinMandar)}</p>`}</footer>`,
  manteles: () => `${cabeza(X().guardados)}<main class="galeria">${S.manteles.map((m, i) => `<figure><canvas class="guardado" data-i="${i}"></canvas><figcaption>${X().guardado(i + 1)}</figcaption></figure>`).reverse().join('')}</main>`,
  privacidad() { const t = PRIVACIDAD[S.idioma]; return `${cabeza(t.titulo)}<main class="privacidad"><p>${t.fecha}: ${FECHA}</p>${t.partes.map(([a, b]) => `<h2>${esc(a)}</h2><p>${esc(b)}</p>`).join('')}<h2>${t.contacto}</h2><p>${CORREO || `(${t.falta})`}</p></main>`; },
  ajustes() {
    const grupo = (t, a, ops, val) => `<fieldset class="${ops.length === 3 ? 'tres' : ''}"><legend>${t}</legend>${ops.map(([k, n]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${String(k) === String(val)}">${esc(n)}</button>`).join('')}</fieldset>`;
    return `${cabeza(X().ajustes)}<main class="ajustes">${grupo(X().idioma, 'idioma', Object.entries(IDIOMAS), S.idioma)}${grupo(X().letra, 'letra', [[1, X().grande], [1.18, X().masGrande]], S.letra)}${grupo(X().sonido, 'sonido', [[true, X().si], [false, X().no]], S.sonido)}${grupo(X().dinero, 'moneda', Object.entries(MONEDAS).map(([k, m]) => [k, m.nombre]), S.moneda)}
    ${tel.nativo ? grupo(X().recordar, 'aviso', [['', X().no], ...[9, 12, 15, 18].map(h => [h, hora(h)])], S.aviso ?? '') : ''}${boton('bienvenida', X().otraVez)}<p class="nota">${X().privacidad}</p>${boton('privacidad', PRIVACIDAD[S.idioma].titulo)}<p class="nota">${X().letras}: Atkinson Hyperlegible, Alegreya, Gowun Batang, IBM Plex Sans KR (SIL OFL 1.1).</p></main>`;
  },
};

// ---------- cada juego ----------
const ficha = (k, cl = '', a = 'toca') => `<button class="cosa ${cl} ${recien === k ? 'recien' : ''}" data-a="${a}" data-v="${k}" ${/ya|no/.test(cl) ? 'aria-disabled="true"' : ''}>${dibujo(k)}<b>${esc(cosa(k)[0])}</b></button>`;
const hueco = (n, c) => '<div class="cosa"></div>'.repeat((c - n % c) % c);
const quieta = k => `<div class="cosa">${dibujo(k)}<b>${esc(cosa(k)[0])}</b></div>`;
const col = n => n <= 4 ? 2 : 3;
const PALO = ['M12 21C2 13 3 5 8 5q3 0 4 3q1-3 4-3c5 0 6 8-4 16z', 'M12 2l8 10-8 10-8-10z', 'M12 2C16 8 21 10 21 15q-1 5-7 3l2 4H8l2-4q-6 2-7-3C3 10 8 8 12 2z', 'M12 2a4.5 4.5 0 0 1 4 7a4.5 4.5 0 1 1-2.5 8l2 5h-7l2-5A4.5 4.5 0 1 1 8 9a4.5 4.5 0 0 1 4-7z'];
const naipe = (c, cl = '', a = '') => `<${a ? 'button' : 'div'} class="naipe ${c % 52 < 26 ? 'rojo' : ''} ${cl}" ${a}><b>${c % 13 + 1}</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PALO[Math.floor(c / 13)]}"/></svg></${a ? 'button' : 'div'}>`;
const premio = e => `<div class="premio"><canvas class="muestra" data-k="${LUGARES[(S.extras + S.dias + e.i) % POR_MANTEL].op[1]}" aria-hidden="true"></canvas></div>`;
const V = {
  fichas(e, q) {
    const t = X().fichas; if (q.hecho) return { p: t.fin, h: premio(e) };
    const w = 100 / q.ancho, h = 100 / q.alto, pista = q.pista || [];
    return { p: q.toma != null ? t.sigue(cosa(q.fichas[q.toma].k)[0]) : t.ayuda, h: `<div class="pila" style="--a:${q.ancho};--l:${q.alto}">${q.fichas.map((f, i) => q.fuera.includes(i) ? '' : `<button data-a="toca" data-v="${i}" aria-label="${esc(cosa(f.k)[0])}" class="${tapada(q, i) ? 'tapada' : ''} ${q.toma === i ? 'tomada' : ''} ${pista.includes(i) ? 'sirve' : ''}" style="left:calc(${f.x / 2 * w}% - ${f.z * 3}px);top:calc(${f.y / 2 * h}% - ${f.z * 4}px);z-index:${f.z}">${dibujo(f.k)}</button>`).join('')}</div>`, pie: boton('pista', t.pista) };
  },
  sopa(e, q) {
    const t = X().sopa, T = SOPAS[e.idioma][q.tema], en = new Map(); q.halladas.forEach(([a, b], n) => tramo(q, a, b).forEach(c => en.set(c, n % 4)));
    return { p: q.hecho ? t.fin : q.toma != null ? t.sigue : t.ayuda, h: `<div class="lista"><b>${esc(T[0])}</b>${q.palabras.map((p, i) => `<span class="${q.halladas.some(h => h[2] === i) ? 'ya' : ''}">${esc(p)}</span>`).join('')}</div><div class="letras" style="--a:${q.ancho};--l:${q.alto}">${q.letras.map((c, i) => `<button data-a="toca" data-v="${i}" class="${en.has(i) ? 'h' + en.get(i) : ''} ${q.toma === i ? 'tomada' : ''} ${q.pista === i ? 'sirve' : ''}">${c}</button>`).join('')}</div>`, pie: boton('pista', t.pista) };
  },
  parejas(e, q) {
    const t = X().parejas, n = q.cartas.length; if (q.hecho) return { p: t.fin, h: premio(e) };
    return { p: q.arriba.length === 1 ? t.sigue : t.ayuda, h: `<div class="voltea" style="--a:${q.ancho};--l:${n / q.ancho}">${q.cartas.map((k, i) => q.arriba.includes(i) || q.fuera.includes(i) ? `<div class="${q.fuera.includes(i) ? 'ya' : ''} ${recien === i ? 'recien' : ''}">${dibujo(k)}</div>` : `<button data-a="toca" data-v="${i}" aria-label="${i + 1}">${florcita('si')}</button>`).join('')}</div>` };
  },
  cartas(e, q) {
    const t = X().cartas, n = Math.floor(S.nivel.cartas || 1), v = sirven(q), pista = q.hecho ? [] : q.toma != null ? n < 3 ? [pareja(q, q.toma)] : [] : n < 2 && v.length ? [v[0], pareja(q, v[0])] : []; // al principio se señala la pareja
    if (q.hecho) return { p: t.fin, h: premio(e) };
    return { p: q.toma != null ? t.sigue(q.cols[q.toma].at(-1) % 13 + 1) : t.ayuda, h: `<div class="mesaCartas k${q.cols.length}">${q.cols.map((c, i) => `<div>${c.map((x, k) => k < c.length - 1 ? naipe(x) : naipe(x, q.toma === i ? 'tomada' : pista.includes(i) ? 'sirve' : '', `data-a="toca" data-v="${i}"`)).join('')}</div>`).join('')}</div>` };
  },
  refran(e, q) {
    const L = REFRANES[e.idioma];
    const falla = !q.hecho && dicho && q.mal.length ? q.mal.at(-1) : null, fin = q.hecho ? q.i : falla;
    return { p: q.hecho ? '' : X().refran.ayuda, h: `<blockquote class="${falla != null ? 'falla' : q.hecho ? 'lleno' : ''}"><p>${esc(L[q.i][0])}${fin == null ? '…' : ` <em>${esc(L[fin][1])}</em>`}</p>${falla != null ? `<small aria-live="assertive">${esc(dicho)}</small>` : ''}${q.hecho ? `<canvas class="muestra" data-k="${LUGARES[q.i % POR_MANTEL].op[q.i >> 5 & 1]}" aria-hidden="true"></canvas>` : ''}</blockquote>${q.hecho ? '' : `<div class="renglones">${q.op.map(k => `<button data-a="toca" data-v="${k}" class="${q.mal.includes(k) ? 'no' : ''}" ${q.mal.includes(k) ? 'aria-disabled="true"' : ''}>${esc(L[k][1])}</button>`).join('')}</div>`}` };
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
  if (e.j === 'cartas') { const t = X().cartas; return q.toma == null ? t.tapada : t.casi(q.cols[q.toma].at(-1) % 13 + 1, q.cols[que].at(-1) % 13 + 1); }
  const t = X()[e.j];
  if (e.j === 'fichas') return tapada(q, que) ? t.tapada : t.casi(cosa(q.fichas[que].k)[0]);
  if (e.j === 'mandado') return t.casi(cosa(que)[0]);
  if (e.j === 'alacena') { const k = q.puertas[que]; if (!k) return t.nada; const c = cosa(k), a = c[3] || c[1]; return t.casi(S.idioma === 'en' ? a[0].toUpperCase() + a.slice(1) : a, c[2]); }
  if (e.j === 'vuelto') return t.pasa(MONEDAS[e.moneda].pone(suma(q) - q.total));
  return t.casi;
}
const enVoz = () => { if (S.sesion.fase === 'novela') { const c = NOVELA[S.idioma][S.sesion.cap]; return `${c.titulo}. ${c.texto} ${c.pregunta} ${c.op.join('. ')}.`; } const e = S.sesion.juego, q = actual(e), v = V[e.j](e, q); let t = v.p; if (e.j === 'refran') t = `${REFRANES[e.idioma][q.i][0]}… ${q.hecho ? REFRANES[e.idioma][q.i][1] : q.op.map(k => REFRANES[e.idioma][k][1]).join('. ')}`; if (e.j === 'pasos') t += '. ' + q.op.filter(k => !q.orden.slice(0, q.van).includes(k)).map(k => PASOS[e.idioma][q.i].pasos[k]).join('. '); if (e.j === 'mandado' && q.fase === 'mira') t += ' ' + q.lista.map(k => cosa(k)[0]).join(', '); if (e.j === 'sopa') t += ' ' + q.palabras.join(', '); if (e.j === 'vuelto') t += ` ${X().vuelto.cuenta}: ${MONEDAS[e.moneda].pone(q.total)}`; return t; };

// ---------- dibujar ----------
let cuadro = 0, mueve = matchMedia('(prefers-reduced-motion: reduce)');
function pinta(nueva = true) {
  cancelAnimationFrame(cuadro); document.documentElement.lang = S.idioma; document.documentElement.style.setProperty('--z', S.letra); document.body.classList.toggle('quieto', !nueva);
  document.documentElement.style.setProperty('--tela', TELAS[cose().tela % TELAS.length].fondo);
  app.innerHTML = P[pantalla](); document.title = X().nombre;
  if (nueva) { scrollTo(0, 0); listoDesde = performance.now() + 350; } // un toque doble no se salta la pantalla siguiente
  lienzos();
}
// La primera vez se ve una cuadra casi terminada y la aguja borda lo que falta.
const VITRINA = [1, 8, 18];
function borda(c, m, ancho, lista, dura, k = 0) {
  if (k >= lista.length) { delete c.dataset.anima; return; }
  const cual = lista[k], puestos = m.puestos.map((x, i) => lista.indexOf(i) > k ? null : x), turno = cuadro = -1 - Math.random(); // por hacer: a lápiz
  mantel(c, { ...m, puestos: puestos.map((x, i) => i === cual ? null : x) }, ancho);
  prepara(m.puestos[cual]).then(() => { if (cuadro !== turno || !c.isConnected) return; const t0 = performance.now(), paso = t => { const f = Math.min(1, Math.max(0, (t - t0) / dura)); mantel(c, { ...m, puestos }, ancho, { cual, progreso: f }); cuadro = requestAnimationFrame(f < 1 ? paso : () => borda(c, m, ancho, lista, dura, k + 1)); }; paso(t0); });
}
function lienzos(sobra) { // sobra: solo hace falta si cambió el espacio
  const c = document.getElementById('mantel'), usa = !c ? [] : pantalla === 'intro' && hoja ? EMPEZADO : pantalla === 'intro' || pantalla === 'inicio' && !bordados() && !S.sesion ? LUGARES.map(q => q.op[0]) : cose().puestos;
  if (sobra === true && c?.caja === c?.parentElement.clientHeight) return; cancelAnimationFrame(cuadro);
  if (!listas(usa)) espera(usa).then(() => c === document.getElementById('mantel') && lienzos()); // primero se ven el texto y el botón
  else if (c) {
    const caja = c.parentElement; c.caja = caja.clientHeight; const e = getComputedStyle(caja), ancho = Math.floor(Math.min(caja.clientWidth, (caja.clientHeight - parseFloat(e.paddingTop) - parseFloat(e.paddingBottom)) * ANCHO / ALTO, 560)), vitrina = pantalla === 'intro' || pantalla === 'inicio' && !bordados() && !S.sesion, m = cose(), a = c.dataset.anima;
    if (vitrina) { const medio = pantalla === 'intro' && hoja, v = { tela: 0, puestos: medio ? EMPEZADO : LUGARES.map(q => q.op[0]), orilla: medio ? 4 : ORILLA }; mueve.matches ? mantel(c, v, ancho) : borda(c, v, ancho, medio ? [5, 1] : VITRINA, 2400); }
    else if (!a || mueve.matches) mantel(c, m, ancho, { siguiente: pantalla === 'inicio' && S.hecho !== hoy() });
    else if (a === 'dibujo') borda(c, m, ancho, [m.puestos.length - 1], 3000);
    else { const t0 = performance.now(), paso = t => { const f = Math.min(1, Math.max(0, (t - t0) / 900)); mantel(c, m, ancho, { progOrilla: f }); if (f < 1) cuadro = requestAnimationFrame(paso); else delete c.dataset.anima; }; paso(t0); }
  }
  const sv = document.getElementById('servi'), po = document.getElementById('postal');
  if (sv) { const { k, van, tela } = S.sesion.servi, lado = Math.floor(Math.min(sv.parentElement.clientWidth - 24, sv.parentElement.clientHeight - 40, 420)), va = sv.dataset.anima && !mueve.matches; delete sv.dataset.anima; const paso = servilleta(sv, k, lado, TELAS[tela % TELAS.length], va ? (van - 1) / PASADAS : van / PASADAS, van / PASADAS, va ? 1500 : 0), anda = t => { if (sv.isConnected && paso(t)) cuadro = requestAnimationFrame(anda); }; anda(performance.now()); }
  if (po) pintaPostal(po, Math.min(po.parentElement.clientWidth - 24, innerHeight * (innerHeight < 700 ? .3 : .4)));
  document.querySelectorAll('.muestra').forEach(c => { const p = c.parentElement, est = c.closest('.estampa'), op = c.closest('.opciones'), w = est ? 130 : op ? p.clientWidth : Math.min(150, innerHeight * .19); muestra(c, c.dataset.k, w, est ? p.clientHeight - 14 : op ? p.clientHeight : w, null); });
  document.querySelectorAll('.guardado').forEach(c => { const m = S.manteles[+c.dataset.i]; espera(m.puestos).then(() => c.isConnected && mantel(c, m, Math.min(480, c.parentElement.clientWidth))); });
}
const rutaFoto = k => globalThis.MANTELITO_FOTOS?.[k] || `estampas/${k}.webp`;
async function pintaPostal(f, lado, grande) { // el mantel entero o una servilleta, con la frase escrita debajo
  const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1), a = Math.round((grande ? 1080 : lado * d)), T = TELAS[cose().tela % TELAS.length];
  if (postal === 'mantel') { await espera(cose().puestos); mantel(c, cose(), a * .84 / d); } else servilleta(c, S.servilletas[+postal], a * .84 / d, TELAS[(+postal + 1) % TELAS.length], 1, 1, 0);
  await document.fonts?.ready; f.width = Math.round(c.width * 1.06); const alto = c.width * .2; f.height = Math.round(c.height + c.width * .03 + alto); const g = f.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, f.width, f.height); g.drawImage(c, c.width * .03, c.width * .03); g.fillStyle = '#38241F'; g.textAlign = 'center'; const t = X().frases[frase]; let l = c.width * .075; g.font = `800 ${l}px Alegreya, Gowun`; const w = g.measureText(t).width; if (w > c.width * .96) { l *= c.width * .96 / w; g.font = `800 ${l}px Alegreya, Gowun`; }
  g.fillText(t, f.width / 2, c.height + c.width * .03 + alto * .48); g.fillStyle = '#7A5B52'; g.font = `400 ${c.width * .04}px Atk, sans-serif`; g.fillText(X().nombre, f.width / 2, c.height + c.width * .03 + alto * .84);
  if (!grande) { const e = Math.min(1, lado / (f.height / d)); f.style.width = f.width / d * e + 'px'; f.style.height = f.height / d * e + 'px'; }
}
const ve = p => { pantalla = p; dicho = ''; pinta(); };
const programa = () => tel.avisar(S.aviso, X().avisoTitulo, X().avisoCuerpo, S.hecho === hoy());

const A = {
  inicio() { if (pantalla === 'privacidad') return ve('ajustes'); if (pantalla === 'postal') return ve(S.sesion && /bordando|servilleta/.test(S.sesion.fase) ? 'juego' : 'servilletas'); if (S.sesion?.fase === 'servilleta' || S.sesion?.fase === 'novela' && S.sesion.corazonada != null) S.sesion = null; ve('inicio'); },
  hoja() { hoja++; ve('intro'); }, saltar() { S.conocido = true; ve('inicio'); }, probar() { S.conocido = true; if (S.dias || S.sesion) return ve('inicio'); A.empezar(); }, bienvenida() { hoja = 0; ve('intro'); },
  entendido() { S.vistos[S.sesion.juego.j] = 1; ve('juego'); },
  empezar() { abre('hoy', tresDeHoy(S.dias)); ve('juego'); }, seguir() { ve('juego'); }, otra() { otroExtra(); ve('juego'); },
  lista() { ve('lista'); }, uno(v) { abre('extra', [v]); ve('juego'); }, ajustes() { ve('ajustes'); }, privacidad() { ve('privacidad'); }, manteles() { ve('manteles'); },
  proximo() { S.sesion.k++; pon(); ve('juego'); },
  fase() { toca(S.sesion.juego, 'fase'); dicho = ''; pinta(); },
  pista() { toca(S.sesion.juego, 'pista'); dicho = ''; pinta(false); },
  quitar() { toca(S.sesion.juego, 'quitar'); dicho = ''; pinta(false); },
  toca(v) {
    const e = S.sesion.juego, q = actual(e), que = /^\d+$/.test(v) ? +v : v, r = toca(e, que); if (r === 'nada') return;
    recien = que; if (S.sonido) suena(q.hecho ? 'ronda' : r);
    dicho = r === 'mal' ? respuesta(e, q, que) : ''; if (q.hecho) listoDesde = performance.now() + 350; pinta(false); recien = null;
  },
  ronda() { if (avanza(S.sesion.juego)) terminaJuego(); ve('juego'); },
  borda(v) { const s = S.sesion; if (s.fase !== 'escoge') return; { const m = cose(); m.puestos.push(s.opciones[+v]); m.orilla = Math.max(m.orilla, Math.floor(m.puestos.length * ORILLA / POR_MANTEL)); } S.hecho = hoy(); S.dias++; s.fase = 'bordando'; if (S.sonido) suena('final'); programa(); ve('juego'); },
  novela() {
    const s = S.sesion; if (!hayCapitulo()) { S.sesion = null; return ve('inicio'); }
    if (s.fase !== 'novela') { s.fase = 'novela'; s.cap = S.capitulo++; s.antes = S.corazonada; s.corazonada = null; S.corazonada = null; } ve('juego');
  },
  corazonada(v) { S.sesion.corazonada = S.corazonada = +v; pinta(false); app.querySelector('.pie .btn')?.scrollIntoView({ block: 'end' }); },
  async avisoSi(v) { S.preguntado = true; if (await tel.permiso()) { S.aviso = +v; programa(); } guarda(); pinta(false); }, avisoNo() { S.preguntado = true; pinta(false); },
  idioma(v) { S.idioma = v; if (S.sesion?.fase === 'juego') pon(); programa(); pinta(); }, sonido(v) { S.sonido = v === 'true'; if (S.sonido) suena('bien'); pinta(false); }, letra(v) { S.letra = +v; pinta(false); }, moneda(v) { S.moneda = v; if (S.sesion?.fase === 'juego' && S.sesion.juego.j === 'vuelto') pon(); pinta(false); },
  async aviso(v) { if (v === '') S.aviso = null; else if (await tel.permiso()) S.aviso = +v; S.preguntado = true; programa(); guarda(); pinta(false); },
  oir() { tel.decir(enVoz(), S.idioma); },
  servilletas() { ve('servilletas'); }, postal(v) { postal = v; ve('postal'); }, frase(v) { frase = +v; pinta(false); },
  async compartir() { const f = document.createElement('canvas'); await pintaPostal(f, 0, true); tel.compartir(f.toDataURL('image/png'), X().frases[frase] + ' https://yonghokvlee.github.io/mantelito/www/').catch(() => { }); },
};
app.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b || b.getAttribute('aria-disabled') || performance.now() < listoDesde) return;
  if (b.dataset.a !== 'oir') tel.callar(); A[b.dataset.a](b.dataset.v); guarda();
});
tel.atras(() => pantalla === 'intro' && hoja ? (hoja--, ve('intro')) : pantalla === 'inicio' ? tel.cerrar() : pantalla === 'manteles' ? ve('servilletas') : pantalla === 'privacidad' ? ve('ajustes') : (A.inicio(), guarda()));
let ancho = innerWidth; addEventListener('resize', () => { if (Math.abs(innerWidth - ancho) > 8 || /inicio|intro/.test(pantalla)) { ancho = innerWidth; if (S) lienzos(); } });
document.addEventListener('visibilitychange', () => { if (!S) return; if (document.hidden) { tel.callar(); guarda(); } else if (pantalla === 'inicio') pinta(); });

const valida = s => s && s.v === 2 && Array.isArray(s.manteles) && s.manteles.length && TEXTOS[s.idioma] && MONEDAS[s.moneda] && (!s.sesion || JUEGOS.includes(s.sesion.juegos?.[s.sesion.k]));
(async () => {
  let s = null; try { s = JSON.parse(localStorage[CLAVE] || 'null'); } catch { } if (!valida(s)) s = await tel.leer();
  S = valida(s) ? { ...inicial(), ...s } : inicial(); if (/orilla|servilleta/.test(S.sesion?.fase)) S.sesion = null; if (S.sesion?.juego?.j === 'cartas' && !('toma' in S.sesion.juego.rondas[0])) pon(); if (!S.conocido && !S.dias && !S.sesion) pantalla = 'intro';
  pinta(); document.fonts?.ready.then(() => /inicio|intro/.test(pantalla) && lienzos(true)); programa();
  if (!tel.nativo && 'serviceWorker' in navigator && location.protocol === 'https:' && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
