// Menús y marcadores en HTML, encima del lienzo.
import { balanceo, guardable, util, pideViaje } from './motor/mundo.js';
import { toque } from './toque.js';
import { turno } from './motor/mundo.js';
import { L, cod, ponerIdioma, IDIOMAS, NOMBRE, nombreNivel } from './textos.js';
import { G, guardar, borrar, anotar } from './guardar.js';
import { son, tocar, volumen, ajustar, nota } from './sonido.js';
import { nivelDe, cambioDe, ladoB, origenDe, arboles } from './niveles/indice.js';
import { siguiente, abierta, falta, hecho, zonas, zonaAbierta, hojasDe, hojasTotal, conLadoB, orden, cuantos, deHoy, hoyHecho, marcarHoy, ANIMALES_LISTA } from './progreso.js';
import { platoDe } from './platos.js';
import { ESTELA, SOMBRERO } from './secretos.js';
import * as SF from './ui_sinfin.js';
import { CREDITOS, LICENCIAS } from './creditos.js';

const IMG = import.meta.glob(['../arte/frutas/*.webp', '../arte/tortuga/cabeza.webp', '../arte/arbol/{hoja_premio,canasta}.webp', '../arte/{coati,capibara,rana,jaguar,armadillo,perezoso}/{cabeza,cara_feliz}.webp', '../arte/sombreros/*.webp', '../arte/bloques/fragil.webp'], { eager: true, query: '?url', import: 'default' });
import TUCA from '../arte/retratos/tuca.webp?url';
const POSTAL = import.meta.glob('../arte/postales/*.webp', { eager: true, query: '?url', import: 'default' });
export const img = (r) => IMG[`../arte/${r}.webp`];
const $ = (s, p = document) => p.querySelector(s);
const svg = (d, w = 2.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const SONIDO = svg('<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9.500q2 2.500 0 5M18.500 7q4 5 0 10"/>'), MUDO = svg('<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>');
const PAUSA = svg('<path d="M7 5v14M17 5v14"/>', 5), LIBRO = svg('<path d="M4 5.500C7 4 10 4.500 12 6.500c2-2 5-2.500 8-1V19c-3-1.200-6-1-8 1-2-2-5-2.200-8-1zM12 6.500V20"/>'),
  MAPA = svg('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>'), CALEN = svg('<path d="M4 7h16v13H4zM4 11h16M8 4v4M16 4v4"/><path d="M9 15.500l2 2 4-3.500"/>'), GORRO = svg('<path d="M3 17c4 2.500 14 2.500 18 0M6 16c0-7 2-10 6-10s6 3 6 10"/>'), CANDADO = svg('<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3"/>');
// El vaso de jugo: se llena con cada fruta; lleno, viene el frenesí.
const VASO = `<svg class="vaso" viewBox="0 0 44 56"><defs><clipPath id="vaso"><path d="M6 14h32l-4 36q-.6 4-4.600 4H14.600Q10.600 54 10 50z"/></clipPath></defs><path d="M27 15L33 2l7 1" fill="none" stroke="#4a2618" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 15L33 2l7 1" fill="none" stroke="#ff8ac0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 14h32l-4 36q-.6 4-4.600 4H14.600Q10.600 54 10 50z" fill="#fff4dc" fill-opacity=".45"/><g clip-path="url(#vaso)"><path class="jugo" d="M-20 14q8-5 16 0t16 0 16 0 16 0 16 0v50H-20z" fill="#ff9a2e"/></g><path d="M6 14h32l-4 36q-.6 4-4.600 4H14.600Q10.600 54 10 50z" fill="none" stroke="#4a2618" stroke-width="4" stroke-linejoin="round"/><path d="M13 22l1.500 14" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/></svg>`;
// La regla de las cajas nombra la fruta pesada que hay en ese árbol.
const reglaDe = (n) => (n.colgantes.some((c) => c.fruta === 'coco') ? L.reglas.cajas : L.x.cajasSandia);
// Lo que hay que hacer en un árbol, en una línea: lo dice el cartel del principio y también la pausa.
const queHacer = (n) => { const R = L.reglas; if (n.id === 'r1a3') return L.x.limonYa; if (n.id === 'r2a1') return L.x.vientoSube; return n.objetivo === 'jefe' ? SF.comoJefe(n.region) || R.jefe : n.tipo === 'fuga' ? (n.region === 7 ? R.fugaTren : R.fuga) : n.viaje ? (n.viaje.modo === 'vuela' ? R.viajeVuela : R.viajeSalta) : n.modo === 'vuelos' ? R.vuelos(n.vuelos) : n.modo === 'cajas' ? reglaDe(n) : n.modo === 'marea' && L.x.subeQ[n.marea?.tipo] ? L.x.subeQ[n.marea.tipo] : R[n.modo + (n.giro ? '2' : '')] || R[n.modo] || (n.tipo === 'arbol' ? R.normal : ''); };
const num = (n) => n.toLocaleString(cod === 'es' ? 'es-GT' : cod), reloj = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

// Cabeza con cara feliz, para botones y tablas
const cabezas = {};
export async function prepararCabezas(datos) {
  await Promise.all(['coati', 'capibara', 'rana', 'jaguar', 'armadillo', 'perezoso'].map(async (a) => {
    const r = datos[a + '/rig'], h = r.partes.cabeza, f = r.caras.feliz, c = document.createElement('canvas'); c.width = h.w * 2; c.height = h.h * 2; const g = c.getContext('2d'); g.scale(2, 2);
    const cg = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = s; }), [x, y] = await Promise.all([cg(img(a + '/cabeza')), cg(img(a + '/cara_feliz'))]);
    g.drawImage(x, 0, 0, h.w, h.h); g.drawImage(y, h.px - f.px, h.py - f.py, f.w, f.h); cabezas[a] = c.toDataURL();
  }));
}

export class UI {
  constructor(control) { this.hudEl = $('#hud'); this.capa = $('#capa'); this.av = $('#aviso'); this.control = control;
    const pal = $('#pal'); control.alMover = (p, u) => { if (!p) { pal.style.display = 'none'; return; } if (!control.usoTactil) return; pal.style.display = 'block'; pal.style.left = p.x0 + 'px'; pal.style.top = p.y0 + 'px'; pal.firstElementChild.style.transform = `translateX(${u * 25}px)`; }; }
  limpiar() { this.capa.innerHTML = ''; this.control.activo = true; }
  poner(html, activo = false) { this.capa.innerHTML = html; this.control.soltar(); this.control.activo = activo; return this.capa.firstElementChild; }
  al(sel, f, p = this.capa) { p.querySelectorAll(sel).forEach((b) => b.addEventListener('click', (e) => { son('boton', { v: 0.6 }); f(b, e); })); }
  telon(f) { if (this.enTelon) return; this.enTelon = 1; const t = $('#telon'); t.classList.add('cierra'); const lento = setTimeout(() => t.classList.add('lento'), 1100); setTimeout(async () => { try { await f(); } finally { clearTimeout(lento); t.classList.remove('lento'); this.enTelon = 0; requestAnimationFrame(() => setTimeout(() => t.classList.remove('cierra'), 60)); } }, 420); }

  cabeza(a) { return cabezas[a] || ''; }
  portada() {
    this.hudEl.innerHTML = ''; const o = G.op, suena = () => o.musica || o.efectos;
    this.poner(`<div class="portada"><div style="display:flex;flex-direction:column;align-items:center"><h1 class="logo" aria-label="${NOMBRE}"><span>P</span><span>l</span><span>u</span><span>c</span><img src="${img('frutas/coco')}" alt=""><span>c</span><img src="${img('frutas/limon')}" alt=""></h1><p class="lema">${L.lema}</p></div>
      <div class="pie"><button class="b" id="j">${hecho('r1a1') ? L.seguir : L.jugar}</button><div class="idiomas">${Object.entries(IDIOMAS).map(([k, v]) => `<button data-i="${k}" aria-pressed="${k === cod}">${v.idioma}</button>`).join('')}<button id="mudo" aria-pressed="${!suena()}" aria-label="${L.x.sonido}">${suena() ? SONIDO : MUDO}</button></div></div></div>`);
    this.al('#mudo', (b) => { const v = suena() ? 0 : 1; if (!v) o.antes = [o.musica, o.efectos]; [o.musica, o.efectos] = v ? o.antes || [1, 1] : [0, 0]; volumen.musica = o.musica; volumen.efectos = o.efectos; ajustar(); guardar(); b.innerHTML = v ? SONIDO : MUDO; b.setAttribute('aria-pressed', !v); });
    this.al('#j', () => this.alJugar()); this.al('[data-i]', (b) => { ponerIdioma(b.dataset.i); G.idioma = b.dataset.i; guardar(); this.portada(); });
  }
  elegir(actual, cambia, listo) {
    let a = actual; const lista = ANIMALES_LISTA();
    const pinta = () => { const [n, d] = L.animales[a]; $('.quien .t', this.capa).textContent = n; $('.quien p', this.capa).textContent = d; this.capa.querySelectorAll('.cuatro button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.a === a)); };
    this.poner(`<div class="elige"><h1>${L.elegir}</h1><div class="quien"><div class="t"></div><p></p><div class="cuatro${lista.length > 4 ? ' muchos' : ''}">${lista.map((k) => `<button data-a="${k}" aria-label="${L.animales[k][0]}"><img src="${cabezas[k]}" alt=""></button>`).join('')}</div><button class="b" id="ok">${L.listo}</button></div></div>`);
    pinta(); this.al('[data-a]', (b) => { a = b.dataset.a; pinta(); son(`voz_${a}_yupi`, { v: 0.8 }); cambia(a); }); this.al('#ok', () => listo(a));
  }

  // ---- marcadores ----
  hud(juego) {
    this.limpiar(); this.hablo = false; juego.hablando = null; this.hudEl.classList.remove('fin'); this.juego = juego; const m = juego.m, n = m.nivel, t = n.tipo, mapa = t === 'mapa', ob = n.objetivo; this.modo = mapa ? 'mapa' : t === 'fuga' ? 'fuga' : ob === 'jefe' ? 'jefe' : ob === 'cajas' ? 'cajas' : ob === 'cima' ? 'cima' : ob === 'pedido' ? 'pedido' : ob === 'racha' ? 'racha' : t === 'viaje' ? 'viaje' : 'frutas';
    const total = { fuga: m.fuga.length, cajas: m.bloques.filter((b) => b.fragil).length, frutas: m.total, racha: n.racha?.[0], viaje: pideViaje(m) }[this.modo], ico = { fuga: n.region === 1 ? 'frutas/pepino' : 'frutas/zanahoria', cajas: 'bloques/fragil', racha: 'arbol/canasta' }[this.modo] || 'arbol/canasta';
    const cuenta = n.sinfin ? SF.placa(m, juego.corrida) : this.modo === 'jefe' ? `<div class="vidas"><img src="${img('frutas/' + [0, 'pepino', 'brocoli', 'cebolla', 'remolacha', 'berenjena', 'chile', 'zanahoria', 'repollo'][n.region])}" alt="">${'<i></i>'.repeat(m.jefe.vidas)}</div>` : this.modo === 'pedido' ? '<div class="pedido"></div>' : `<div class="cuenta"><img src="${img(ico)}" alt=""><span class="n">0</span>${total ? `<small>&thinsp;/&thinsp;${total}</small>` : ''}</div>`;
    const barra = this.modo === 'cima' || t === 'viaje' || n.rival ? `<div class="barra"><i class="yo" style="background-image:url(${cabezas[m.animal]})"></i>${n.rival ? `<i class="el" style="background-image:url(${cabezas[juego.escena.ex.rivalN]})"></i>` : ''}</div>` : '';
    const compacta = m.cor !== undefined && !n.sinfin; const placa = mapa ? `<div class="placa zona"><b>${L.regiones[n.region]}</b><span class="hj"><img src="${img('arbol/hoja_premio')}" alt="">${hojasDe(n.region)}/${hojasTotal(n.region)}</span></div>` : `<div class="placa${compacta ? ' compacta' : ''}">${m.cor && !n.sinfin ? SF.corazones(m.cor, m.corTope) : ''}${cuenta}<div class="pts${compacta && !n.meta ? ' oculto' : ''}"><span></span>${n.rival || n.objetivo === 'jefe' || t === 'fuga' || !n.meta ? '' : n.sinfin ? `<img src="${img('arbol/canasta')}" alt=""><i class="met cor"><b></b></i>` : `<i class="met"><b></b></i><img src="${img('arbol/hoja_premio')}" alt="">`}</div>${m.totalDoradas && !n.sinfin ? `<div class="dor">${`<img src="${img('frutas/carambola')}" alt="">`.repeat(m.totalDoradas)}</div>` : ''}${n.vuelos || n.limite || n.caidas ? '<div class="vue"></div>' : ''}${barra}${t === 'arbol' && !n.pedido ? VASO : ''}</div>`;
    this.hudEl.innerHTML = `<div class="arriba${mapa ? '' : ' franja'}">${placa}<div class="bots">${mapa && deHoy() ? `<button class="ico${hoyHecho() ? '' : ' nuevo'}" id="hoy" aria-label="${L.x.diaria}">${CALEN}</button>` : ''}${mapa ? `${cuantos(1) > 2 || Object.keys(G.secretos).length ? `<button class="ico" id="lib" aria-label="${L.libreta}">${LIBRO}</button>` : ''}<button class="ico" id="via" aria-label="${L.x.islas}">${MAPA}</button>` : ''}<button class="ico" id="pau" aria-label="${L.pausa}">${PAUSA}</button></div></div><div class="combo"></div>`;
    if (juego.escena) juego.escena.franja = !mapa && innerHeight > innerWidth ? 62 : 0; this.dorada(m.doradas); this.al('#pau', () => this.pausa(), this.hudEl); this.al('#lib', () => this.libreta(), this.hudEl); this.al('#via', () => this.viajar(), this.hudEl); this.al('#hoy', () => this.diario(), this.hudEl);
    this.nEl = $('.cuenta .n', this.hudEl); this.pEl = $('.pts span', this.hudEl); this.cEl = $('.combo', this.hudEl); this.bEl = $('.barra', this.hudEl); this.vEl = $('.vue', this.hudEl); this.vN = this.vP = this.vC = this.vV = this.vCo = -1; this.globo = null; this.gEl = null; this.fEl = null; this.sEl = null; this.zEl = null; this.notaP = null; this.vivos = []; if (this.avisando) { this.av.innerHTML = ''; this.avisando = false; } this.cEl.classList.toggle('bajo', !!this.bEl); this.gTxt = ''; this.tCartel = 0; this.espera = null;
    this.jEl = $('.vaso', this.hudEl); this.vJ = -1; this.barrida = false; this.vCor = m.cor; this.vCC = -1; if (this.modo === 'pedido') this.pedido(m, 0);
  }
  // Una palabra enorme que cruza la pantalla.
  // Los avisos viven en el tiempo del juego: en pausa también esperan.
  dura(e, seg, fin) { (this.vivos ||= []).push({ e, t: seg, fin }); return e; }
  nota(t, firme) { if (this.juego?.m?.terminado) return; if (this.avisando || this.juego?.m?.frenesi > 0 || this.tCartel > 0) { this.notaP = t; this.notaF = firme; return; } this.hudEl.querySelector('.nota')?.remove(); this.decir(''); this.hudEl.insertAdjacentHTML('beforeend', `<div class="nota">${typeof t === 'function' ? t() : t}</div>`); this.dura(this.hudEl.lastElementChild, 1.9); }
  grito(t) { this.hudEl.querySelector('.nota')?.remove(); this.hudEl.insertAdjacentHTML('beforeend', `<div class="grito"${t.length > 12 ? ' style="font-size:min(10.2vw,72px)"' : ''}>${t}</div>`); this.dura(this.hudEl.lastElementChild, 0.75); }
  salta() { const c = $('.cuenta', this.hudEl); if (c) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } }
  // Las hojas del marcador se llenan; la que se acaba de ganar llega volando desde la fruta.
  dorada(n, v) {
    const hs = [...this.hudEl.querySelectorAll('.dor img')]; hs.forEach((i, k) => i.classList.toggle('si', k < n)); const d = hs[n - 1]; if (!v || !d) return;
    const [x, y] = this.juego.escena.aPantalla(v.x, v.y), q = d.getBoundingClientRect(); d.animate([{ transform: `translate(${x - q.left}px, ${y - q.top}px) scale(1.5) rotate(-200deg)` }, { transform: `translate(${(x - q.left) * 0.4}px, ${(y - q.top) * 0.5}px) scale(1.4) rotate(-60deg)`, offset: 0.55 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.4,0,.5,1)' });
  }
  pedido(m, s) {
    const c = $('.pedido', this.hudEl); if (!c) return; const P = m.nivel.pedido, k = m.pedido;
    c.innerHTML = P.slice(k, k + 4).map((f, i) => `<img src="${img('frutas/' + f)}" alt="${f}" class="${i ? '' : 'ya'}">`).join('') + `<small>${k}/${P.length}</small>`; if (s) { c.classList.remove('bien', 'mal'); void c.offsetWidth; c.classList.add(s > 0 ? 'bien' : 'mal'); }
  }
  // Los botones de un resumen esperan un momento: quien venía tocando rápido no lo cierra sin verlo.
  calma(ms) { const c = [...this.capa.querySelectorAll('.b')]; for (const b of c) b.classList.add('calma'); setTimeout(() => { for (const b of c) b.classList.remove('calma'); }, ms); }
  // La política va aquí adentro: abrirla no saca a nadie de su árbol.
  async privacidad() {
    const d = new DOMParser().parseFromString(await (await fetch('privacidad.html')).text(), 'text/html').querySelector(`section[lang=${cod}]`); d.querySelector('h1')?.remove();
    this.hoja(L.privacidad, '<div class="cred priv"></div>'); $('.cred', this.capa).append(...d.childNodes); this.al('#v', () => this.creditos());
  }
  // Letrero corto del principio: cómo se llama el árbol y qué tiene de raro.
  // Con `espera`, el cartel se queda hasta que la persona se mueve (doce segundos a lo más).
  cartel(t, d = '', seg = 2.6, espera = false) { if (this.avisando && !this.juego?.m?.terminado) { this.av.innerHTML = ''; this.avisando = false; this.vivos = (this.vivos || []).filter((o) => o.e !== this.av); } $('.cartel', this.hudEl)?.remove(); this.hudEl.insertAdjacentHTML('beforeend', `<div class="cartel${this.juego?.m?.jefe || this.juego?.m?.nivel.viaje ? ' alto' : ''}" style="--d:${seg}s"><div class="t">${t}</div>${d ? `<p>${d}</p>` : ''}</div>`); const e = this.hudEl.lastElementChild; this.tCartel = seg; this.eCartel = e; this.espera = espera && { t: 0, ya: false }; if (espera) e.classList.add('espera'); else setTimeout(() => e.remove(), seg * 1000); }
  regla(n) {
    if (n.ladoB) { const o = n.modo === 'cajas' ? reglaDe(n) : L.reglas[n.modo]; return this.cartel(`${nombreNivel(n.id)}`, `${L.x.ladoB}: ${L.x.ladoR[n.ladoB]}${typeof o === 'string' ? '. ' + o : ''}`, 2.8); }
    if (n.diario) { const o = n.modo === 'cajas' ? reglaDe(n) : L.reglas[n.modo]; return this.cartel(nombreNivel(n.id), (typeof o === 'function' ? o(n.vuelos) : o ? o + '. ' : '') + L.x.hoyR[n.diario], 2.8); }
    const d = queHacer(n); this.cartel((n.reto ? `${L.reglas.reto}: ` : '') + nombreNivel(n.id), d, n.objetivo === 'jefe' ? ((G.vistos['j' + n.id] = (G.vistos['j' + n.id] || 0) + 1) > 1 ? 2 : 4) : d ? 2.6 : 1.6, !!d);
  }
  // Diez segundos de propina: un anillo que se vacía, para que se entienda cuándo y por qué termina el árbol.
  cuenta() { this.hudEl.insertAdjacentHTML('beforeend', `<button class="extra" aria-label="${L.x.yaEsta}"><span class="aro10"><b></b></span><i>${L.x.yaEsta}</i></button>`); this.kEl = this.hudEl.lastElementChild; this.kEl.addEventListener('click', () => { const m = this.juego.m; if (m.ultima > 0.05) { m.ultima = 0.05; this.juego.apura = true; } }); this.vK = 0; }
  cuadro(jg, dt, ent) {
    const m = jg.m, n = m.nivel, j = m.j; if (this.kEl && this.eCartel?.isConnected && (m.ultima < 5.8 || m.terminado)) { this.eCartel.remove(); this.tCartel = 0; } /* la explicación dura la mitad del reloj, según el reloj del juego */ if (this.kEl) { if (!m.ultima || m.terminado || !this.kEl.isConnected) { this.kEl.remove(); this.kEl = null; } else { const q = Math.ceil(m.ultima); this.kEl.style.setProperty('--u', m.ultima / 8); if (this.vK !== q) this.kEl.querySelector('b').textContent = this.vK = q; } } if (this.espera) { const q = this.espera; q.t += dt; if (ent && (ent.salto || Math.abs(ent.x) > 0.2)) q.ya = q.ya || q.t || 0.01; if ((q.ya && q.t > Math.max(1.3, q.ya + 0.7)) || q.t > 12) { this.espera = null; this.tCartel = 0.25; this.eCartel?.classList.add('va'); } } else if (this.tCartel > 0 && (this.tCartel -= dt) <= 0) this.eCartel?.remove();
    if (n.tipo !== 'mapa' && this.modo !== 'pedido' && (this.nT = (this.nT || 0) + 1) % 12 === 0) { const [px, py] = jg.escena.aPantalla(j.x, j.y - 60), q = this.hudEl.querySelector('.placa')?.getBoundingClientRect(); if (q) this.hudEl.querySelector('.placa').classList.toggle('tenue', (px < q.right + 40 && py < q.bottom + 70) || m.colg.some((c) => c.clase === 'fruta' && !c.tomado && !c.fuera && (([x, y]) => x > q.left - 10 && x < q.right + 10 && y > q.top - 10 && y < q.bottom + 10)(jg.escena.aPantalla(c.x, c.y)))); }
    if (m.cor !== undefined) SF.cuadro(this, m);
    if (this.nEl) { const v = { fuga: () => m.fuga.filter((f) => f.atrapado).length, cajas: () => m.bloques.filter((b) => b.fragil && b.roto).length, frutas: () => m.frutas, racha: () => m.combo, cima: () => (n.hambre ? m.comidas || 0 : undefined) }[this.modo]?.() ?? m.colg.filter((c) => c.clase === 'fruta' && !(n.viaje && c.dorada) && (c.tomado || c.rebrote) && !c.perdida).length; if (v !== this.vN) this.nEl.textContent = this.vN = v; if (this.modo === 'viaje' && !m.enMeta && v >= pideViaje(m)) { m.enMeta = 1; this.nEl.parentNode.classList.add('meta'); son('pedido_si', { v: 1 }); this.nota(L.x.meta, true); } }
    if (this.modo === 'racha' && m.collares !== this.vCo) { this.vCo = m.collares; const q = this.hudEl.querySelector('.cuenta small'); if (q) q.innerHTML = `&thinsp;/&thinsp;${n.racha[Math.min(m.collares, n.racha.length - 1)]}<span class="collares">${n.racha.map((_, i) => `<i class="${i < m.collares ? 'si' : ''}"></i>`).join('')}</span>`; }
    if (this.pEl && m.puntos !== this.vP) { this.vP = m.puntos; this.pEl.textContent = m.puntos ? num(m.puntos) : ''; this.pEl.closest('.pts')?.classList.toggle('cero', !m.puntos); const k = !n.sinfin && this.hudEl.querySelector('.met b'); if (k) { const u = Math.min(1, m.puntos / n.meta); k.style.width = u * 100 + '%'; k.parentNode.parentNode.classList.toggle('lleno', u >= 1); } }
    if (this.jEl) { const q = m.frenesi > 0 ? m.frenesi / 4.4 : m.jugo, k = Math.round(Math.min(1, q) * 60); if (k !== this.vJ) { if (k > this.vJ && this.vJ >= 0 && !(m.frenesi > 0)) { this.jEl.classList.remove('sorbo'); void this.jEl.getBoundingClientRect(); this.jEl.classList.add('sorbo'); } this.vJ = k; this.jEl.style.setProperty('--j', k / 60); this.jEl.classList.toggle('lleno', m.jugo >= 1 || m.frenesi > 0); } }
    if (this.vivos?.length && dt) this.vivos = this.vivos.filter((o) => { if ((o.t -= dt) > 0) return true; if (o.fin) o.fin(); else o.e.remove(); return false; });
    // Lo de los corazones se dice cuando la primera verdura asoma cerca, no antes.
    if (m.cor && n.tipo === 'arbol' && !G.vistos.unCorazon && !hecho('r1a9') && !(this.tCartel > 0) && m.colg.some((c) => c.clase === 'verdura' && !c.fuera && Math.abs(c.x - j.x) < 260 && Math.abs(c.y - j.y) < 380)) { G.vistos.unCorazon = 1; this.nota(L.x.unCorazon, true); }
    if (m.terminado && !this.barrida) { this.barrida = true; this.hudEl.querySelector('.nota')?.remove(); this.decir(''); } // un consejo ya no sirve cuando el árbol terminó
    if (this.cola?.length && !(this.tCartel > 0) && !m.terminado) this.sacaAviso(); if (this.notaP && !this.avisando && !(m.frenesi > 0) && !(this.tCartel > 0)) { if (m.ultima || m.terminado) this.notaP = null; else if ((this.tNota = (this.tNota || 0) + dt) > 0.8) { const q = this.notaP; this.notaP = null; this.tNota = 0; if (m.solo || this.notaF) this.nota(q); this.notaF = false; } }
    { const hay = m.jugo >= 1 && !m.solo && !m.ultima && !jg.fin && !(m.frenesi > 0); if (hay !== !!this.zEl) { this.zEl?.remove(); this.zEl = null; if (hay) { this.hudEl.insertAdjacentHTML('beforeend', `<button class="zumo" aria-label="${L.x.frenesi}">${VASO.split('id="vaso"').join('id="vasoG"').split('#vaso').join('#vasoG').replace('class="vaso"', 'style="--j:1"')}</button>`); this.zEl = this.hudEl.lastElementChild; this.zEl.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); jg.pideJugo = 1; G.vistos.zumo = 1; }); } } }
    if ((!!m.rescate && !m.salva && !(m.frenesi > 0) && !(m.solo && m.rescate.fruta) && !m.rescate.sola && !m.ultima && !m.fallo && !jg.fin && !(this.tCartel > 0)) !== !!this.sEl) { const poner = !this.sEl; this.sEl?.remove(); this.sEl = null; if (poner) { this.hudEl.insertAdjacentHTML('beforeend', `<button class="b sube"><img src="${TUCA}" alt="">${m.rescate.fruta ? `<img src="${img('frutas/' + m.rescate.fruta)}" alt="">` : ''}${m.rescate.fruta ? L.x.llevame : L.x.sube}</button>`); this.sEl = this.hudEl.lastElementChild; const q = this.sEl; this.dura(q, 3, () => q.classList.add('chica')); this.sEl.addEventListener('pointerdown', (e) => { e.stopPropagation(); jg.pideTuca = 1; }); } }
    if (this.vEl) { const v = Math.max(0, n.limite ? Math.ceil(n.limite - m.t) : n.caidas ? n.caidas - (m.caidas || 0) : n.vuelos - m.vuelos); if (v !== this.vV) { this.vV = v; if (n.limite || n.caidas) this.vEl.textContent = n.limite ? reloj(v) : v; else this.vEl.innerHTML = `${v} <small>${L.x.saltosQ}</small>`; this.vEl.classList.toggle('poco', v < (n.limite ? 11 : n.caidas ? 1 : 4)); } }
    if (this.modo === 'jefe' && m.jefe.vidas !== this.vV) { this.vV = m.jefe.vidas; this.hudEl.querySelectorAll('.vidas i').forEach((i, k) => i.classList.toggle('no', k >= m.jefe.vidas)); }
    if (this.bEl) { const alto = Math.abs(n.y0 - n.inicio[1]) - 400, p = n.viaje ? j.x / (n.x1 - 500) : n.rival ? m.frutas / m.total : (n.inicio[1] - j.y) / alto; this.bEl.children[0].style.left = Math.max(0, Math.min(1, p)) * 100 + '%'; if (n.rival) this.bEl.children[1].style.left = Math.min(1, m.t / n.rival.t) * 100 + '%'; }
    if ((this.nC = (this.nC || 0) + 1) % 30 === 1) { const p = this.hudEl.querySelector('.placa'), q = p?.getBoundingClientRect(); if (q) { p.classList.toggle('ancha', q.right + 212 > innerWidth); const r = (this.jEl || p).getBoundingClientRect(); this.cEl.style.top = r.top + 2 + 'px'; this.cEl.style.left = Math.min(r.right + (this.jEl ? 3 : 32), innerWidth - 66 - this.cEl.offsetWidth * 1.25) + 'px'; } }
    if (m.combo > 1 && this.rEl && this.vR !== Math.round(m.racha * 40)) { this.vR = Math.round(m.racha * 40); this.rEl.style.width = Math.max(0, m.racha) * 100 + '%'; this.cEl.classList.toggle('apura', m.racha < 0.45); }
    if (m.combo !== this.vC) { this.vC = m.combo; const c = this.cEl; if (m.combo > 1) { c.innerHTML = `x${n.viaje ? Math.min(10, m.combo) : m.combo}<i><b></b></i>`; this.rEl = c.querySelector('b'); c.style.opacity = 1; c.animate([{ transform: 'scale(1.5) rotate(-6deg)' }, { transform: 'scale(1)' }], { duration: 200 }); } else c.style.opacity = 0; }
    this.guias(jg, dt, ent); this.flecha(jg); if (n.tipo === 'mapa') this.puertas(jg);
  }
  decir(txt, manos = '') {
    if (this.juego?.m?.j.viaje) txt = manos = ''; // montado en Tuca no hay nada que apuntar
    if (txt && this.hudEl.querySelector('.nota')) txt = ''; // nunca dos letreros en el mismo lugar
    if (txt === this.gTxt) return; this.gTxt = txt; this.hudEl.querySelectorAll('.guia,.mano').forEach((x) => x.remove()); if (!txt) return;
    this.hudEl.insertAdjacentHTML('beforeend', `<div class="guia${this.juego.m.j.estado === 'colgado' && this.juego.m.nivel.tipo !== 'mapa' && !manos.includes('d') ? ' baja' : ''}">${txt}</div>${manos.includes('i') ? '<div class="mano izq"></div>' : ''}${manos.includes('d') ? '<div class="mano der"></div>' : ''}`);
  }
  // Una sola frase a la vez, solo mientras hace falta, y nunca vuelve cuando ya se aprendió.
  guias(jg, dt, ent) {
    const m = jg.m, j = m.j, id = m.nivel.id, g = L.guia, V = G.vistos; jg.tGuia += dt;
    if (jg.fin || this.hablo || m.salva || jg.cara?.cont.visible || this.tCartel > 0) return this.decir('');
    if (j.estado === 'colgado' && m.mismo >= 1 && m.ramita === j.colg && !(m.frenesi > 0)) return this.decir(g.inclina, 'i'); // toca y toca sin apuntar
    this.tFlota = j.estado === 'aire' && Math.abs(ent.x) < 0.2 && !m.nivel.viaje && !(m.frenesi > 0) ? (this.tFlota || 0) + dt : 0; if (this.tFlota > 2.5) return this.decir(g.inclina, 'i'); // flota en el viento sin saber que puede moverse
    if (m.nivel.tipo === 'mapa' && id === 'r1m' && !hecho('r1a2') && !this.globo && !jg.anda && ((this.tPu = (this.tPu || 0) + dt) < 7 || j.quieto > 5)) return this.decir(this.fEl && this.fEl.style.display !== 'none' ? L.x.alaPuerta : L.x.esaPuerta);
    if (!V.aleteo && !(this.tAle > 0) && (V.avisoAla || 0) < 3 && j.estado === 'aire' && j.vy > 700 && !m.solo && !m.nivel.viaje && m.nivel.tipo !== 'mapa' && !m.adios && !m.ultima && m.combo < 6 && hecho('r1a1')) { this.tAle = 2.4; V.avisoAla = (V.avisoAla || 0) + 1; }
    if (m.adios || m.ultima || j.aleteo) { if (j.aleteo) V.aleteo = 1; this.tAle = 0; } if (j.estado !== 'aire' && this.tAle < 1.1) this.tAle = 0; if (this.tAle > 0) { this.tAle -= dt; return this.decir(L.x.otraEnAire); }
    if (id === 'r1a2' && !hecho(id) && j.estado === 'colgado' && j.colg.fruta === 'coco' && !j.colg.tomado && !m.bloques.some((b) => b.fragil && b.roto)) return this.decir(L.x.botalo, 'd');
    if (this.zEl && !V.zumo && (this.tVaso = (this.tVaso || 0) + dt) < 3.5) return this.decir(L.x.tocaVaso);
    if (m.jefe) { // si pasa un rato sin acertarle al jefe, se dice cómo
      if (this.jV !== m.jefe.vidas || this.jM !== m) { this.jV = m.jefe.vidas; this.jM = m; this.jT = 0; } this.jT += dt; const como = SF.comoJefe(m.nivel.region);
      return this.decir(como && this.jT > 9 && this.jT < 14 && m.jefe.vidas === m.jefe.vidas0 ? como : ''); }
    if (this.modo === 'cajas' && !V.cajas) { if (m.bloques.some((b) => b.fragil && b.roto)) { V.cajas = 1; guardar(); } else return this.decir(m.t < 14 || this.tCartel > 0 || (j.estado === 'colgado' && !j.colg.tomado) ? '' : reglaDe(m.nivel)); }
    if (id === 'r1a1' && !V.casi && m.frutas >= 3 && j.estado === 'colgado' && m.colg.some((c) => c.clase === 'verdura' && Math.hypot(c.x - j.x, c.y - j.y) < 420)) { V.casi = 1; this.nota(L.x.verduraNo); }
    if (j.estado === 'colgado' && Math.abs(ent.x) > 0.4 && (this.tI = (this.tI || 0) + dt) > 0.25) V.inclina = 1; // ya sabe apuntar
    if (id === 'r1a1' && !V.guia) {
      if (j.estado === 'colgado' && !j.colg.tomado) { if (m.frutas < 3) { this.decir(g.suelta, 'd'); const d = $('.mano.der', this.hudEl), ya = balanceo(m, j.colg).justo; d?.classList.toggle('ya', ya); d?.classList.toggle('aun', !ya); return; } if (m.frutas >= 5 && !V.inclina && j.tColg > 0.5) { return this.decir(g.inclina, 'i'); } return this.decir(''); }
      if (m.frutas >= 8) { V.guia = 1; guardar(); }
      if (m.frutas === 0) { if (j.estado === 'aire' && !this.volaba) this.nSalta = (this.nSalta || 0) + 1; this.volaba = j.estado === 'aire'; const x = m.colg.filter((c) => c.clase === 'fruta').sort((a, b) => Math.abs(a.x - j.x) + Math.abs(a.y - j.y) - Math.abs(b.x - j.x) - Math.abs(b.y - j.y))[0]?.x || 300; if (Math.abs(ent.x) > 0.4) this.anduvo = true; if (this.nSalta > 1 && this.anduvo && Math.abs(j.x - x) > 60) return this.decir(L.x.haciaBanana, 'id'); if (Math.abs(j.x - x) < 60) V.camina = 1; const cerca = V.camina; return this.decir(cerca ? g.salta : g.mueve, cerca ? 'd' : 'i'); }
      return this.decir('');
    }
    this.decir('');
  }
  // En el primer árbol, una flecha brinca sobre la banana más a mano hasta que se cuelga de la primera.
  dedo(jg) {
    const m = jg.m, j = m.j, util = (c) => m.bloques.some((b) => b.fragil && !b.roto && c.x > b.x - 20 && c.x < b.x + b.w + 20 && c.y < b.y), coco = m.nivel.id === 'r1a2' && !hecho('r1a2') && !jg.fin && !(j.colg?.fruta === 'coco' && util(j.colg)), pide = m.nivel.id === 'r1a4' && !hecho('r1a4') && !jg.fin && m.nivel.pedido[m.pedido], ver = coco || (pide && !(j.colg?.fruta === pide && !j.colg.tomado)) || m.nivel.id === 'r1a1' && !G.vistos.guia && (m.frutas === 0 || (m.frutas < 8 && j.estado === 'suelo' && m.t - m.ultimaFruta > 1.6)) && j.estado !== 'colgado' && m.t > 0.8 && !jg.fin;
    if (!ver) { this.dEl?.remove(); this.dEl = null; return; }
    const c = coco && j.estado === 'aire' && this.dC && !this.dC.tomado && util(this.dC) ? this.dC : this.dC = m.colg.filter((c) => c.clase === 'fruta' && (coco ? c.fruta === 'coco' && util(c) : pide ? c.fruta === pide && !c.dorada : !c.extra) && !c.tomado).sort((a, b) => Math.hypot(a.x - j.x, a.y - j.y) - Math.hypot(b.x - j.x, b.y - j.y))[0]; if (!c) { this.dEl?.remove(); this.dEl = null; return; }
    if (!this.dEl?.isConnected) { this.hudEl.insertAdjacentHTML('beforeend', '<div class="dedo"><svg viewBox="0 0 40 46"><path d="M13 4h14v18h10L20 42 3 22h10z"/></svg></div>'); this.dEl = this.hudEl.lastElementChild; }
    const [x, y] = jg.escena.aPantalla(c.x, c.y - 46); this.dEl.style.transform = `translate(${x}px,${y}px)`; const h = this.hudEl.firstElementChild.getBoundingClientRect(); this.dEl.style.opacity = y < h.bottom + 6 && x < h.right + 60 ? 0 : 1; // no tapa el marcador
  }
  flecha(jg) {
    this.dedo(jg); if ((this.nTapa = (this.nTapa || 0) + 1) % 10 === 0) { const h = $('.placa', this.hudEl)?.getBoundingClientRect(), [ax, ay] = jg.escena.aPantalla(jg.m.j.x, jg.m.j.y - 60); if (h) this.hudEl.classList.toggle('tapa', (ax < h.right + 60 && ay < h.bottom + 20) || jg.m.colg.some((c) => { if (!c.dorada || c.tomado) return false; const [x, y] = jg.escena.aPantalla(c.x, c.y); return x > -20 && x < h.right + 20 && y > 0 && y < h.bottom + 24; })); if (this.zEl) { const z = this.zEl.getBoundingClientRect(); this.zEl.classList.toggle('claro', jg.m.colg.some((c) => { if (!c.dorada || c.tomado) return false; const [x, y] = jg.escena.aPantalla(c.x, c.y); return x > z.left - 34 && x < z.right + 34 && y > z.top - 34 && y < z.bottom + 34; })); } } // el marcador y el vaso se aclaran si tapan un sol
    const m = jg.m, j = m.j, n = m.nivel; let meta = null; const cerca = (l, f) => { let d = 1e9; for (const c of l) { const q = Math.hypot(c.x - j.x, c.y - j.y); if (q < d) { d = q; meta = f(c); } } };
    if (n.tipo === 'fuga') cerca(m.fuga.filter((f, i) => !f.atrapado && (n.region === 1 || !m.fuga.slice(i + 1).some((q) => !q.atrapado))), (f) => ({ x: f.x, y: f.y - 60, i: n.region === 1 ? 'pepino' : 'zanahoria' }));
    else if (m.jefe) { if (!m.jefe.oculto) meta = { x: m.jefe.x, y: m.jefe.y - m.jefe.alto * 0.5, i: ['', '', 'brocoli', 'cebolla', 'remolacha', 'berenjena', 'chile', 'zanahoria', 'repollo'][n.region] }; }
    else if (n.tipo === 'mapa') { const s = siguiente(`r${n.region}a0`), p = s && n.puertas.find((q) => q.destino === s); if (p) meta = { x: p.x, y: p.y - 60, i: 'banana' }; }
    else if (m.ultima > 0) { cerca(m.colg.filter((c) => c.dorada && !c.tomado && !c.fuera), (c) => ({ x: c.x, y: c.y, i: 'carambola' })); this.tFl = 9; } // en el tiempo extra se señala el sol que falta
    else if (m.antojo) cerca(m.colg.filter((c) => c.fruta === m.antojo && !c.tomado && !c.dorada), (c) => ({ x: c.x, y: c.y, i: m.antojo }));
    else if (n.id === 'r1a2' && !hecho('r1a2')) { if (m.j.colg?.fruta !== 'coco') cerca(m.colg.filter((c) => util(m, c)), (c) => ({ x: c.x, y: c.y, i: 'coco' })); }
    else if (n.objetivo === 'cajas') { if (m.t - m.ultimaFruta > 6 || m.combo > 6) cerca(m.bloques.filter((b) => b.fragil && !b.roto), (b) => ({ x: b.x + b.w / 2, y: b.y, i: 'caja' })); }
    else if (n.objetivo === 'pedido') { const f = n.pedido[m.pedido]; cerca(m.colg.filter((c) => c.fruta === f && !c.tomado && !c.dorada), (c) => ({ x: c.x, y: c.y, i: f })); }
    else if (m.torre && m.torre.length && (m.torre.length > 5 || !m.frutas || !m.colg.some((c) => c.clase === 'fruta' && !c.extra && !c.tomado))) cerca(m.sup.filter((s) => s.cesto).map((s) => ({ x: (s.p[0][0] + s.p.at(-1)[0]) / 2, y: s.p[0][1] })), (c) => ({ x: c.x, y: c.y - 40, i: 'canasta' }));
    else if (m.ladrones?.some((l) => l.saco.length > 1 && l.est !== 'fuera')) cerca(m.ladrones.filter((l) => l.saco.length > 1 && l.est !== 'fuera'), (l) => ({ x: l.x, y: l.y, i: 'pepino' }));
    else if (m.maxOrden) { cerca([turno(m)].filter(Boolean), (c) => ({ x: c.x, y: c.y, i: c.fruta })); }
    else if (!n.viaje && n.objetivo !== 'cima' && n.objetivo !== 'jefe') { const falta = m.colg.filter((c) => c.clase === 'fruta' && !c.extra && !c.tomado); if (falta.length && (falta.length <= 8 || m.t - m.ultimaFruta > (n.id === 'r1a1' ? 4 : 10))) cerca(falta, (c) => ({ x: c.x, y: c.y, i: c.fruta })); }
    let oc = true;
    if (meta && !jg.fin) { const [x, y] = jg.escena.aPantalla(meta.x, meta.y), w = innerWidth, h = innerHeight, M = 38, arriba = (m.combo > 1 && x < 200 ? this.cEl : this.hudEl.firstElementChild).getBoundingClientRect().bottom + (h > w && n.tipo !== 'mapa' ? 74 : 40); oc = x > 10 && x < w - 10 && y > 60 && y < h - 20;
      if (!oc && (this.tFl = (this.tFl || 0) + 1 / 60) > (n.tipo === 'mapa' ? 0.1 : n.id === 'r1a2' ? 0.3 : 1.2)) { const cx = Math.max(M, Math.min(w - M, x)), cy = n.tipo === 'mapa' ? Math.max(h * 0.36, (this.hudEl.querySelector('.guia:not(.baja)')?.getBoundingClientRect().bottom || 0) + 98) : Math.max(arriba, Math.min(h - (this.hudEl.querySelector('.nota,.cartel') ? 170 : 60), y)); if (!this.fEl?.isConnected) { this.hudEl.insertAdjacentHTML('beforeend', `<div class="flecha"><img alt="">${n.tipo === 'mapa' ? `<i>${siguiente(`r${n.region}a0`)?.[2] === 'v' ? L.x.otraIsla : L.sig}</i>` : ''}</div>`); this.fEl = this.hudEl.lastElementChild; if (n.tipo === 'mapa') { this.fEl.classList.add('toca'); this.fEl.addEventListener('click', () => { const s = siguiente(`r${n.region}a0`), p = n.puertas.find((q) => q.destino === s); if (p) { jg.anda = p.x; son('boton', { v: 0.6 }); } }); } } const f = this.fEl, choca = m.ultima > 0 && cx > w - 130 && cy < 270; f.style.display = ''; f.classList.toggle('oro', m.ultima > 0); f.style.transform = `translate(${cx}px,${choca ? 270 : cy}px)`; /* no tapa el reloj del tiempo extra */ if (n.tipo === 'mapa') f.style.setProperty('--lado', cx < w / 2 ? '24%' : '0%'); f.style.setProperty('--a', Math.atan2(y - cy, x - cx) + 'rad'); const s = img(meta.i === 'canasta' ? 'arbol/canasta' : meta.i === 'caja' ? 'bloques/fragil' : 'frutas/' + meta.i); if (f.firstElementChild.getAttribute('src') !== s) f.firstElementChild.src = s; return; } }
    if (oc) this.tFl = 0; if (this.fEl) this.fEl.style.display = 'none';
  }

  // ---- mapa ----
  puertas(jg) {
    const m = jg.m, j = m.j, n = m.nivel; if (this.hablo) return; let q = null;
    if (j.estado === 'suelo') { for (const p of n.puertas) if (Math.abs(p.x - j.x) < (this.globo === p.destino ? 125 : 82) && Math.abs(p.y - j.y) < 90 && !(q && Math.abs(q.x - j.x) < Math.abs(p.x - j.x))) q = { id: p.destino, x: p.x, y: p.y - 215, puerta: 1 }; if (!q) for (const g of n.gente) if (g.habla && Math.abs(g.x - j.x) < (this.globo === g.quien ? 150 : 110)) q = { id: g.quien, x: g.x, y: g.y - 150 }; }
    if (!q && j.estado === 'suelo' && cuantos(n.region)) { const c = n.cosas?.find((k) => k.cosa === 'canasta'); if (c && Math.abs(c.x - j.x) < (this.globo === 'mesa' ? 95 : 60)) q = { id: 'mesa', x: c.x, y: c.y - 110, mesa: 1 }; }
    if (q?.id !== this.globo) { this.globo = q?.id; this.gEl?.remove(); this.gEl = null; if (q) { const ab = !q.puerta || abierta(q.id); let t; if (q.mesa) t = L.x.mesaVer; else if (!q.puerta) t = L.hablar; else if (ab && q.id === 'sinfin') t = SF.etiqueta(); else if (ab) t = `<small>${nombreNivel(q.id)}</small>${q.id[2] === 'v' ? L.x.zarpa : q.id[2] === 'c' ? L.x.reta : G.medios?.[q.id] ? L.seguir : L.entrar}`; else { const [k, c] = falta(q.id); t = `<small>${nombreNivel(q.id)}</small>${CANDADO}${k === 'jefe' ? L.x.faltaJefe : L.x.faltan(c)}`; }
      this.hudEl.insertAdjacentHTML('beforeend', `<button class="b globo ${ab ? (q.puerta ? 'verde' : '') : 'papel'}">${t}</button>`); this.gEl = this.hudEl.lastElementChild; if (q.puerta && conLadoB(q.id)) { const b = ladoB(q.id), hs = (G.niveles[b]?.hojas || []).filter(Boolean).length, d = document.createElement('span'); d.className = 'lado'; d.setAttribute('role', 'button'); d.innerHTML = `${L.x.ladoB} <img src="${img('arbol/hoja_premio')}" alt="">${hs}/3`; this.gEl.append(d); d.addEventListener('click', (e) => { e.stopPropagation(); son('boton', { v: 0.6 }); guardar(); this.telon(() => jg.abrir(b)); }); }
      if (ab) this.gEl.addEventListener('click', () => { son('boton', { v: 0.6 }); if (q.id === 'sinfin') SF.puerta(this); else if (q.puerta) { guardar(); this.telon(() => jg.abrir(q.id)); } else if (q.mesa) { guardar(); const z = n.region, s = siguiente(`r${z}a0`); this.telon(() => this.verMesa({ z, sigue: platoDe(s) ? s : null, va: null }, () => jg.abrir(`r${z}m`))); } else this.charla(jg, q.id); }); } }
    if (this.gEl && q) { const [x, y] = jg.escena.aPantalla(q.x, q.y), w = this.gEl.offsetWidth / 2 + 10; this.gEl.style.left = Math.max(w, Math.min(innerWidth - w, x)) + 'px'; this.gEl.style.top = Math.max(this.hudEl.firstElementChild.getBoundingClientRect().bottom + this.gEl.offsetHeight + 6, y) + 'px'; }
  }
  charla(jg, quien) {
    const z = jg.m.nivel.region, T = L.tuca[z], n = cuantos(z), jefe = hecho(`r${z}c`), k = z + quien, V = G.vistos; let l;
    if (quien === 'tuca') l = jefe ? [T[3]] : n >= 8 ? [T[2]] : n >= 3 ? [T[1]] : [T[0]]; else { const i = (V[k] = (V[k] ?? -1) + 1) % 3; l = [L.vecino[z][i]]; }
    if (quien === 'tuca' && !V['t' + z + l[0].length]) V['t' + z + l[0].length] = 1; else if (quien === 'tuca') { const p = L.secretos[z].map((s, i) => [s, i]).filter(([, i]) => !G.secretos[`${z}_${i}`]); V.pista = (V.pista || 0) + 1; if (p.length) l = [p[V.pista % p.length][0][2]]; }
    guardar(); this.decirDe(jg, quien, quien === 'tuca' ? { es: 'Abuela Tuca', en: 'Grandma Tuca', ko: '투카 할머니' }[cod] : L.vecinos[quien], l);
  }
  decirDe(jg, quien, nombre, l, alFin) {
    l = l.flatMap((t) => (t.match(/[^.!?…]+[.!?…]+[»”’]?\s*/g) || [t]).reduce((a, f) => { if (a.length && (a.at(-1) + f).length < (cod === 'ko' ? 50 : 85)) a[a.length - 1] += f; else a.push(f); return a; }, [])); // de a poquito: nadie lee cuatro renglones
    let i = 0; this.hablo = true; jg.hablando = quien; this.gEl?.remove(); this.gEl = null; this.globo = null; jg.escena.cam.tz = 1.25; jg.m.charla = quien; { const q = jg.vecinos?.find((v) => v.quien === quien), j = jg.m.j; if (q && Math.abs(j.x - q.x) < 110 && j.estado === 'suelo') { j.x = q.x + (j.x < q.x ? -120 : 120); j.mira = Math.sign(q.x - j.x); } } // que no le tape la cara
    const fin = () => { this.hablo = false; jg.hablando = null; jg.m.charla = null; jg.escena.cam.tz = 1; this.limpiar(); alFin?.(); };
    const pon = () => { const e = this.poner(`<button class="dicho${quien === 'tuca' ? ' tuca' : ''}">${quien === 'tuca' ? `<img src="${TUCA}" alt="">` : ''}<b>${nombre}</b><span></span><em>${L.x.tocaSigue}</em></button>`); const s = $('span', e), t = l[i]; let k = 0; const id = setInterval(() => { k += 1; s.textContent = t.slice(0, k); if (k % 3 === 0) son('boton', { v: 0.16, tono: 7 + Math.random() * 5 }); if (k >= t.length) { clearInterval(id); jg.hablando = null; } }, cod === 'ko' ? 40 : 26);
      e.addEventListener('click', () => { if (k < t.length) { k = t.length; s.textContent = t; return; } clearInterval(id); if (++i < l.length) { jg.hablando = quien; pon(); } else fin(); }); }; pon();
  }
  // Esperan su turno: nunca dos juntos, ni en pleno frenesí, ni encima de la regla del árbol.
  secreto(...d) { (this.cola ||= []).push(d); const m = this.juego?.m; if (!m || (m.terminado && (this.juego.corrida || $('.res', this.capa)))) this.sacaAviso(true); } // al ganar, el secreto espera al resultado para no tapar la palabra grande
  sacaAviso(ya) {
    const m = this.juego?.m; if (!this.cola?.length || this.avisando || (!ya && (m.frenesi > 0 || this.tCartel > 0 || this.gTxt || this.hudEl.querySelector('.nota')))) return; const [nombre, nuevo, premio = '', sombrero] = this.cola.shift(), fin = m?.terminado; this.avisando = true; if (fin) { this.eCartel?.remove(); this.tCartel = 0; }
    this.av.innerHTML = `<div class="sec${fin && innerHeight > innerWidth ? ($('.res', this.capa) ? ' cima' : ' cima bajo') : fin ? ' abajo' : ' chico'}">${sombrero && nuevo ? `<img src="${img('sombreros/' + sombrero)}" alt="">` : ''}<div><small>${L.secreto}</small><div class="t">${nombre}</div>${premio ? `<small>${premio}</small>` : ''}</div></div>`;
    const acaba = () => { this.av.innerHTML = ''; this.avisando = false; if (this.juego?.m?.terminado) this.sacaAviso(true); }; if (fin || !m) setTimeout(acaba, premio ? 2800 : 1900); else this.dura(this.av, premio ? 2.8 : 1.9, acaba);
  }

  // ---- menús ----
  vuelve() { document.activeElement?.blur?.(); this.limpiar(); this.juego.pausa = false; }
  // Abrir otra ventana corta la charla; Tuca la repite después si quedó a medias.
  callar() { if (!this.hablo) return; const jg = this.juego; this.hablo = false; jg.hablando = null; if (jg.m) jg.m.charla = null; if (jg.escena) jg.escena.cam.tz = 1; }
  hoja(titulo, cuerpo, pie = `<button class="b" id="v">${L.ok}</button>`, cls = '') { this.callar(); this.juego.pausa = true; this.poner(`<div class="velo"><div class="papel-g ${cls}"><h2>${titulo}</h2>${cuerpo}${pie}</div></div>`); }
  pausa() {
    const jg = this.juego; if (jg.fin) return; const mapa = jg.m.nivel.tipo === 'mapa', o = G.op;
    const aj = (k, t, on) => `<button class="ajuste" data-k="${k}" aria-pressed="${!!on}">${t}<i></i></button>`;
    const que = !mapa && jg.m.nivel.id !== 'r1a1' && jg.m.nivel.tipo !== 'secreto' && !jg.corrida ? queHacer(jg.m.nivel) : '';
    this.hoja(L.pausa, `${que ? `<p class="viene">${que}</p>` : ''}<button class="b" id="v">${L.volver}</button>${mapa ? `<div class="fila"><button class="b papel" id="a">${L.elegir}</button>${cuantos(1) > 2 || Object.keys(G.secretos).length ? `<button class="b papel" id="g">${L.x.sombreros}</button>` : ''}</div>` : `<div class="fila par"><button class="b papel" id="r">${L.reiniciar}</button>${hecho('r1a1') ? `<button class="b papel" id="m">${L.mapa}</button>` : ''}</div>${!jg.corrida && jg.m.nivel.tipo !== 'secreto' && (!guardable(jg.m) || jg.m.nivel.ladoB || jg.m.nivel.diario) ? `<small class="deNuevo">${L.x.deNuevo}</small>` : ''}`}
      <div class="ajustes">${aj('musica', L.musica, o.musica)}${aj('efectos', L.efectos, o.efectos)}${navigator.vibrate ? aj('vibra', L.x.vibra, o.vibra) : ''}${aj('guia', L.guiaLarga, o.guia)}</div><div class="lenguas">${Object.entries(IDIOMAS).map(([k, v]) => `<button data-i="${k}" aria-pressed="${k === cod}">${v.idioma}</button>`).join('')}</div>
      <div class="enlaces"><button id="c">${L.creditos}</button>${mapa ? `<button id="b" class="peligro">${L.borrar}</button>` : ''}</div>`, '');
    this.al('#v', () => this.vuelve()); this.al('#r', (b) => { if (!jg.corrida && !b.dataset.ya && (jg.m.frutas > 1 || jg.m.puntos > 500)) { b.dataset.ya = 1; b.textContent = L.x.deCero; b.classList.add('ojo'); return; } if (jg.corrida) return SF.entrar(this, true); jg.pila = []; this.telon(() => jg.abrir(jg.m.nivel.id, { nuevo: true })); }); this.al('#m', () => { jg.pila = []; jg.guardaMedio(true); guardar(); if (jg.corrida) SF.dejar(jg.corrida, jg.m); this.telon(() => jg.abrir(`r${jg.corrida || jg.m.nivel.diario ? G.mapa || 1 : jg.m.nivel.region}m`)); }); this.al('#a', () => this.telon(() => this.alElegir())); this.al('#g', () => this.gorros());
    this.al('[data-k]', (b) => { const k = b.dataset.k; o[k] = o[k] ? 0 : 1; b.setAttribute('aria-pressed', !!o[k]); if (k === 'vibra') navigator.vibrate?.(o.vibra ? 40 : 0); else if (k !== 'guia') { volumen[k] = o[k]; ajustar(); } else jg.escena.op.guiaLarga = !!o[k]; guardar(); });
    this.al('[data-i]', (b) => { ponerIdioma(b.dataset.i); G.idioma = cod; guardar(); if (mapa) this.hud(jg); else if (this.tCartel > 0) this.regla(jg.m.nivel); this.pausa(); const q = this.capa.querySelector('.papel-g'); q.style.pointerEvents = 'none'; setTimeout(() => { q.style.pointerEvents = ''; }, 700); }); // la hoja cambió de alto: que un segundo toque no caiga en Borrar
    this.al('#c', () => this.creditos()); this.al('#b', () => { this.hoja(L.seguro, `<div class="fila"><button class="b papel" id="s">${L.si}</button><button class="b" id="n">${L.no}</button></div>`, ''); this.al('#n', () => this.pausa()); this.al('#s', () => { borrar(); location.reload(); }); });
  }
  creditos(largo) { this.hoja(largo ? L.licencias : L.creditos, `<div class="cred"></div>${largo ? '' : `<div class="enlaces"><button id="l">${L.licencias}</button><button id="pr">${L.privacidad}</button></div>`}`); $('.cred').textContent = largo ? LICENCIAS : CREDITOS.replace(/^(Music|Sounds|Fonts|Engine)/gm, (q) => L.x.cred[['Music', 'Sounds', 'Fonts', 'Engine'].indexOf(q)]); this.al('#v', () => (largo ? this.creditos() : this.pausa())); this.al('#l', () => this.creditos(1)); this.al('#pr', () => this.privacidad()); }
  gorros() {
    const S = Object.keys(L.sombreros), E = Object.keys(ESTELA).filter((z) => G.estelas[z]);
    this.hoja(L.x.sombreros, `<p class="hoyr">${L.x.gorroQue}</p><div class="gorros"><button data-g="" aria-pressed="${!G.sombrero}" aria-label="${L.x.ninguno}"><img src="${cabezas[G.animal]}" alt=""></button>${S.map((s) => (G.sombreros[s] ? `<button data-g="${s}" aria-pressed="${G.sombrero === s}" aria-label="${L.sombreros[s]}"><img src="${img('sombreros/' + s)}" alt=""></button>` : `<button class="no${zonaAbierta(+Object.keys(SOMBRERO).find((k) => SOMBRERO[k] === s)?.[0] || 1) ? ' ya' : ''}" data-q="${s}" aria-label="?"><img src="${img('sombreros/' + s)}" alt=""></button>`)).join('')}</div>${E.length ? `<div class="estelas"><button data-e="0" aria-pressed="${!G.estela}"></button>${E.map((z) => `<button data-e="${z}" aria-pressed="${G.estela == z}" style="--c:#${ESTELA[z].toString(16).padStart(6, '0')}"></button>`).join('')}</div>` : ''}`);
    this.al('#v', () => this.vuelve()); this.al('[data-g]', (b) => { G.sombrero = b.dataset.g || null; guardar(); this.juego.vestir(); son('sombrero', { v: 0.7 }); this.gorros(); }); this.al('[data-q]', (b) => { const z = Object.keys(SOMBRERO).find((k) => SOMBRERO[k] === b.dataset.q)?.[0]; son('pedido_no', { v: 0.5 }); $('.hoyr', this.capa).textContent = zonaAbierta(+z) ? L.x.gorroDe(L.regiones[z]) : L.x.gorroLejos; }); this.al('[data-e]', (b) => { G.estela = +b.dataset.e; guardar(); this.juego.vestir(); this.gorros(); });
  }
  // De a dos: una lista larga de frases nadie la lee. Los cumplidos quedan abajo, solo con su nombre.
  rumores(z, nada) {
    const l = L.secretos[z].map((s, i) => ({ s, k: `${z}_${i}` })), ya = l.filter((o) => G.secretos[o.k]), no = l.filter((o) => !G.secretos[o.k]), ver = no.slice(0, 2); // siempre se dice claro qué hacer: las adivinanzas no se entendían
    const dib = (k) => `${{ 0: `<span class="tri"><img src="${img('frutas/' + ['', 'pepino', 'brocoli', 'cebolla', 'remolacha', 'berenjena', 'chile', 'zanahoria', 'repollo'][k[0]])}" alt=""><i>×3</i></span>`, 1: `<span class="tri"><img src="${img('tortuga/cabeza')}" alt=""><i>z z</i></span>`, 2: `<span class="tri"><img src="${img('frutas/' + ['', 'limon', 'pina', 'sandia', 'pitaya', 'papaya', 'guayaba', 'carambola', 'guanabana'][k[0]])}" alt=""><i>×3</i></span>`, 5: `<span class="tri sol"><img src="${img('frutas/carambola')}" alt=""></span>` }[k[2]] || `<img src="${img('sombreros/' + SOMBRERO[k])}" alt="">`}`;
    return ver.map((o, i) => `<div class="rumor ic">${dib(o.k)}<div><b>${nada && !i ? `${L.x.rumorYa}: ` : ''}${o.s[0]}</b>${o.s[1]}</div></div>`).join('') + (no.length > 2 ? `<p class="hoyr">${L.x.rumorMas(no.length - 2)}</p>` : '') + ya.map((o) => `<div class="rumor ic si">${dib(o.k)}<div><b>${o.s[0]}</b>${o.s[1]}</div></div>`).join('');
  }
  libreta(z = this.juego.m.nivel.region) {
    const zs = zonas(), nada = !Object.keys(G.secretos).length; this.hoja(L.libreta, `${zs.length > 1 ? `<div class="pest">${zs.map((k) => `<button data-z="${k}" aria-pressed="${k === z}">${k}</button>`).join('')}</div>` : ''}<h3 class="sub">${L.regiones[z]}</h3><p class="hoyr">${L.x.rumorQue}</p><div class="rumores">${this.rumores(z, nada)}</div>`);
    this.al('#v', () => this.vuelve()); this.al('[data-z]', (b) => this.libreta(+b.dataset.z));
  }
  // El árbol de hoy: un calendario del mes que solo suma. Faltar no quita nada.
  diario() {
    const jg = this.juego, id = deHoy(), h = new Date(), Y = h.getFullYear(), M = h.getMonth(), D = G.hoy.dias || {}, n = new Date(Y, M + 1, 0).getDate(), hueco = new Date(Y, M, 1).getDay(), ya = hoyHecho();
    const sem = [...{ es: 'DLMMJVS', en: 'SMTWTFS', ko: '일월화수목금토' }[cod]].map((x) => `<b>${x}</b>`).join('');
    const dias = Array.from({ length: n }, (_, i) => { const f = Y * 10000 + (M + 1) * 100 + i + 1; return `<span class="${D[f] ? 'si' : ''}${i + 1 === h.getDate() ? ' hoy' : ''}"${i ? '' : ` style="grid-column:${hueco + 1}"`}>${D[f] ? `<img src="${img('arbol/hoja_premio')}" alt="">` : i + 1}</span>`; }).join('');
    this.hoja(L.x.diaria, `<h3 class="sub">${new Intl.DateTimeFormat({ es: 'es-GT', ko: 'ko-KR', en: 'en-US' }[cod], { month: 'long', day: 'numeric' }).format(h)} · ${nombreNivel(id)}</h3><p class="hoyr">${L.x.hoyR[cambioDe(id)]}</p><div class="mes">${sem}${dias}</div><p class="hoyn">${ya ? L.x.hoyYa + ' ' + L.x.hoyDias(Object.keys(D).length) : L.x.hoyPremio}</p>`, `<button class="b" id="j">${ya ? L.otra : L.jugar}</button><button class="enlace" id="v">${L.mapa}</button>`);
    this.al('#v', () => this.vuelve()); this.al('#j', () => this.telon(() => jg.abrir(id)));
  }
  viajar() {
    const jg = this.juego, aqui = jg.m.nivel.region;
    this.hoja(L.x.islas, `${zonaAbierta(8) ? '' : `<p class="hoyr" id="cerrada">${L.x.islaNo}</p>`}<div class="islas">${Object.keys(L.regiones).map((z) => { const ab = zonaAbierta(+z); return `<button data-z="${z}" class="${ab ? '' : 'no'}" aria-current="${+z === aqui}"><em style="background-image:url(${POSTAL[`../arte/postales/r${z}.webp`]})"></em><span>${ab ? L.regiones[z] : '???'}</span>${ab ? `<small><img src="${img('arbol/hoja_premio')}" alt="">${hojasDe(+z)}/${hojasTotal(+z)}</small>` : CANDADO}</button>`; }).join('')}</div>`);
    $('.islas [aria-current=true]')?.scrollIntoView({ block: 'center' });
    this.al('#v', () => this.vuelve()); this.al('[data-z]', (b) => { const z = +b.dataset.z; if (!zonaAbierta(z)) { son('pedido_no', { v: 0.5 }); b.classList.remove('tiembla'); void b.offsetWidth; b.classList.add('tiembla'); const q = $('#cerrada'); q.classList.remove('no'); void q.offsetWidth; q.classList.add('no'); return; } if (z === aqui) return this.vuelve(); this.telon(() => jg.abrir(`r${z}m`)); });
  }
  resultado(id, r, animal) {
    const nuevo = !hecho(id), g = anotar(id, r, animal), n = nivelDe(id), z = n.region, va = n.tipo === 'viaje' && z <= 8, hoy = n.diario && marcarHoy(L.secretos), sig = va || n.diario || n.ladoB ? null : siguiente(id), hojaT = [n.tipo === 'arbol' || n.tipo === 'viaje' ? (n.objetivo && n.objetivo !== 'todas') || n.tipo === 'viaje' ? (n.viaje ? L.x.comidas(r.pide) : { cajas: L.x.rotas, pedido: L.x.servido, racha: L.x.collares }[n.objetivo] || L.x.llegaste) : L.hojas[0] : L.x.vencido, n.doradas || r.tieneDoradas || nivelDe(id).colgantes.some((c) => c.dorada) ? L.hojas[1] : L.x.limpio, n.rival ? L.x.ganaste : L.hojas[2](num(n.meta))];
    const titulo = n.rival ? (r.gano ? L.x.ganaste : L.x.perdiste) : n.tipo === 'arbol' && (!n.objetivo || n.objetivo === 'todas') ? L.hecho : { cima: L.x.llegaste, cajas: L.x.rotas, pedido: L.x.servido, racha: L.x.collares }[n.objetivo] || (va ? L.x.llegaste : L.x.vencido);
    tocar('victoria');
    this.av.querySelector('.bajo')?.classList.remove('bajo'); // la hoja del resultado empieza donde estaba el aviso
    const baila = this.juego.escena?.festeja; this.poner(`<div class="velo${baila ? ' baila' : ''}"><div class="papel-g res"><img class="gana" src="${cabezas[animal]}" alt=""><h2>${titulo}</h2><div class="hojas">${hojaT.map((t, i) => `<div class="${g.hojas[i] ? 'si' : 'no'}" style="--i:${i}"><img src="${img('arbol/hoja_premio')}" alt="">${t}</div>`).join('')}</div>
      <div class="total">0</div>${g.record ? `<div class="record">${L.record}</div>` : ''}${r.contraMi !== undefined ? `<div class="contra${r.contraMi > 0 ? ' si' : ''}">${r.contraMi ? L.x.contraMi(Math.abs(r.contraMi), r.contraMi > 0) : L.x.empate}</div>` : ''}<div><div class="desg"><span>${L.puntos}</span><b>${num(r.puntos - r.tiempo - (r.limpio || 0))}</b></div><div class="desg"><span>${L.tiempo} · ${reloj(r.segundos)}</span><b>+${num(r.tiempo)}</b></div>${r.limpio ? `<div class="desg"><span>${L.limpio}</span><b>+${num(r.limpio)}</b></div>` : ''}</div>
      ${hoy?.length ? `<div class="rumor si"><b>${L.x.hoyPista}</b>${hoy[1][1]}</div>` : ''}<ol class="tabla"><h3>${L.mejor}</h3>${g.mejores.slice(0, hoy || (innerHeight < 700 && (g.record || r.contraMi !== undefined)) ? 1 : innerHeight < 700 ? 3 : 5).map((m, i) => `<li class="${i === g.puesto ? 'yo' : ''}"><i>${i + 1}</i><img src="${cabezas[m.a] || ''}" alt=""><span>${num(m.p)}</span>${reloj(m.s)}</li>`).join('')}</ol>
      <div class="fila"><button class="b papel" id="o">${L.otra}</button>${sig || va ? '' : `<button class="b" id="m">${L.mapa}</button>`}${sig || va ? `<button class="b" id="s">${L.sig}</button>` : ''}</div></div></div>`);
    const t = $('.total', this.capa); let k = 0; const f = () => { k = Math.min(1, k + 0.14); t.textContent = num(Math.round(r.puntos * (1 - (1 - k) ** 3))); if (k < 1 && t.isConnected) requestAnimationFrame(f); }; setTimeout(f, 300);
    g.hojas.forEach((h, i) => { if (h) setTimeout(() => { if (!t.isConnected) return; nota(i * 2 + 2, 0.8); toque('zas'); if (baila) { const e = this.juego.escena, o = this.juego.m.j; e.estallido('estrella', o.x + (i - 1) * 110, o.y - 130, 10, 420, { color: 0xffe14d, d: 0.8, e0: 1.2, roce: 1.5 }); } }, 300 + i * 320); });
    if (baila) { const alto = innerHeight - $('.res', this.capa).offsetHeight; baila.sube = Math.max(0.12, 0.5 - (alto * 0.66) / innerHeight); this.hudEl.innerHTML = ''; }
    const jg = this.juego, mapa = async () => { const Z = n.diario ? G.mapa || z : z, de = n.ladoB || n.diario ? origenDe(id) : id, p = nivelDe(`r${Z}m`).puertas.find((q) => q.destino === de); if (p) G.mapaX[Z] = p.x + 110; guardar(); await jg.abrir(`r${Z}m`); if (Z === z) this.alLlegar(jg, id, nuevo); };
    setTimeout(() => this.sacaAviso(true), 500);
    this.calma(600); setTimeout(() => $('.tabla', this.capa)?.classList.add('ya'), 1150); this.al('#o', () => this.telon(() => jg.abrir(id, { nuevo: true }))); this.al('#m,#s', () => {
      if (id === 'r8c' && nuevo) return this.telon(() => this.alFinal()); if (!nuevo || !(platoDe(id) || id === `r${z}c`)) return this.telon(mapa);
      this.telon(() => this.verMesa({ z, nuevo: platoDe(id) ? id : null, sigue: platoDe(sig) ? sig : null, va: this.recado(z, id) && id !== 'r1a1' ? null : sig }, (directo) => { if (directo && this.recado(z, id)) { G.recado = id; guardar(); } return directo ? jg.abrir(sig) : mapa(); }));
    });
  }
  pieMesa({ va, sigue }, sale) {
    const p = sigue && L.x.plato(...platoDe(sigue));
    this.poner(`<div class="pieMesa">${p ? `<p>${L.x.mesaSigue(p, sigue.match(/\d+$/)[0])}</p>` : ''}<div class="fila">${va ? `<button class="b papel" id="m">${L.mapa}</button><button class="b" id="s">${va[2] === 'c' ? L.x.reta : L.x.sigueA}</button>` : `<button class="b" id="m">${L.mapa}</button>`}</div></div>`);
    this.al('#m', () => sale(false)); this.al('#s', () => sale(true));
  }
  // Lo que Tuca tiene que decir en el mapa después de este árbol, si algo.
  recado(z, id) { const T = L.tuca[z]; return id[2] === 'v' ? [T[0]] : id === `r${z}c` ? [T[3], L.x.estrenan, ...(z === '1' || z === 1 ? [SF.aviso()] : [])] : cuantos(z) === 8 && !hecho(`r${z}c`) ? [T[2]] : cuantos(z) === 3 ? [T[1]] : id === 'r1a1' ? [T[0]] : null; }
  // Lo que pasa en el mapa después de algo importante: quién habla, quién se une.
  alLlegar(jg, id, nuevo) {
    if (!nuevo) return; const z = jg.m.nivel.region, N = { es: 'Abuela Tuca', en: 'Grandma Tuca', ko: '투카 할머니' }[cod]; if (id[2] === 'v') G.mapaX[z] = null; const l = this.recado(z, id);
    if (l) { G.recado = id; G.vistos['t' + z + l[0].length] = 1; guardar(); } // si cierra a media charla, Tuca la repite al volver
    if (l) setTimeout(() => { if (jg.m.nivel.id === `r${z}m` && !jg.pausa) this.decirDe(jg, 'tuca', N, l, () => { G.recado = null; guardar(); if (id === 'r3c' || id === 'r5c') { const a = id === 'r3c' ? 'armadillo' : 'perezoso'; son(`voz_${a}_yupi`, { v: 0.9 }); this.secreto(L.animales[a][0], 1, L.x.nadie); } }); }, 700);
  }
}
