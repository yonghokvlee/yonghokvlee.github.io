// Menús y marcadores en HTML, encima del lienzo.
import { L, cod, ponerIdioma, IDIOMAS, NOMBRE } from './textos.js';
import { G, guardar, borrar, anotar } from './guardar.js';
import { son, tocar, volumen, ajustar, nota } from './sonido.js';
import { porId } from './niveles/indice.js';
import { CREDITOS } from './creditos.js';

const IMG = import.meta.glob(['../arte/frutas/*.webp', '../arte/arbol/{hoja_premio,canasta}.webp', '../arte/{coati,capibara,rana,jaguar}/{cabeza,cara_feliz}.webp'], { eager: true, query: '?url', import: 'default' });
const img = (r) => IMG[`../arte/${r}.webp`];
const $ = (s, p = document) => p.querySelector(s);
const PAUSA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M7 5v14M17 5v14"/></svg>';
const LIBRO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5C7 4 10 4.500 12 6.500c2-2 5-2.500 8-1V19c-3-1.200-6-1-8 1-2-2-5-2.200-8-1zM12 6.500V20"/></svg>';
const num = (n) => n.toLocaleString(cod === 'es' ? 'es-GT' : cod);

// Cabeza con cara feliz, para botones y tablas
const cabezas = {};
export async function prepararCabezas(datos) {
  for (const a of ['coati', 'capibara', 'rana', 'jaguar']) {
    const r = datos[a + '/rig'], h = r.partes.cabeza, f = r.caras.feliz, c = document.createElement('canvas'); c.width = h.w * 2; c.height = h.h * 2; const g = c.getContext('2d'); g.scale(2, 2);
    const cg = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = s; });
    g.drawImage(await cg(img(a + '/cabeza')), 0, 0, h.w, h.h); g.drawImage(await cg(img(a + '/cara_feliz')), h.px - f.px, h.py - f.py, f.w, f.h); cabezas[a] = c.toDataURL();
  }
}

export class UI {
  constructor(control) { this.hudEl = $('#hud'); this.capa = $('#capa'); this.av = $('#aviso'); this.control = control;
    const pal = $('#pal'); control.alMover = (p, u) => { if (!p) { pal.style.display = 'none'; return; } if (!control.usoTactil) return; pal.style.display = 'block'; pal.style.left = p.x0 + 'px'; pal.style.top = p.y0 + 'px'; pal.firstElementChild.style.transform = `translateX(${u * 25}px)`; }; }
  limpiar() { this.capa.innerHTML = ''; this.control.activo = true; }
  poner(html, activo = false) { this.capa.innerHTML = html; this.control.soltar(); this.control.activo = activo; return this.capa.firstElementChild; }
  al(sel, f, p = this.capa) { p.querySelectorAll(sel).forEach((b) => b.addEventListener('click', (e) => { son('boton', { v: 0.6 }); f(b, e); })); }
  telon(f) { const t = $('#telon'); t.classList.add('cierra'); setTimeout(async () => { await f(); requestAnimationFrame(() => setTimeout(() => t.classList.remove('cierra'), 60)); }, 420); }

  portada() {
    this.hudEl.innerHTML = '';
    this.poner(`<div class="portada"><div style="display:flex;flex-direction:column;align-items:center"><h1 class="logo" aria-label="${NOMBRE}"><span>P</span><span>l</span><span>u</span><span>c</span><img src="${img('frutas/coco')}" alt=""><span>c</span><img src="${img('frutas/limon')}" alt=""></h1><p class="lema">${L.lema}</p></div>
      <div class="pie"><button class="b" id="j">${G.animal ? L.seguir : L.jugar}</button><div class="idiomas">${Object.entries(IDIOMAS).map(([k, v]) => `<button data-i="${k}" aria-pressed="${k === cod}">${v.idioma}</button>`).join('')}</div></div></div>`);
    this.al('#j', () => this.alJugar()); this.al('[data-i]', (b) => { ponerIdioma(b.dataset.i); G.idioma = b.dataset.i; guardar(); this.portada(); });
  }
  elegir(actual, cambia, listo) {
    let a = actual; const orden = ['coati', 'capibara', 'rana', 'jaguar'];
    const pinta = () => { const [n, d] = L.animales[a]; $('.quien .t', this.capa).textContent = n; $('.quien p', this.capa).textContent = d; this.capa.querySelectorAll('.cuatro button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.a === a)); };
    this.poner(`<div class="elige"><h1>${L.elegir}</h1><div class="quien"><div class="t"></div><p></p><div class="cuatro">${orden.map((k) => `<button data-a="${k}" aria-label="${L.animales[k][0]}"><img src="${cabezas[k]}" alt=""></button>`).join('')}</div><button class="b" id="ok">${L.listo}</button></div></div>`);
    pinta(); this.al('[data-a]', (b) => { a = b.dataset.a; pinta(); son(`voz_${a}_yupi`, { v: 0.8 }); cambia(a); }); this.al('#ok', () => listo(a));
  }
  hud(juego) {
    this.limpiar(); this.juego = juego; const n = juego.m.nivel, mapa = n.tipo === 'mapa', fuga = n.tipo === 'fuga';
    this.hudEl.innerHTML = `<div class="arriba"><div>${mapa ? '' : `<div class="cuenta"><img src="${img(fuga ? 'frutas/pepino' : 'arbol/canasta')}" alt=""><span class="n">0</span><small>/${fuga ? juego.m.fuga.length : juego.m.total}</small></div><div class="pts">0</div>${juego.m.totalDoradas ? `<div class="dor">${'<img src="' + img('arbol/hoja_premio') + '" alt="">'.repeat(1)}</div>` : ''}`}</div><div style="display:flex;gap:8px">${mapa ? `<button class="ico" id="lib" aria-label="${L.libreta}">${LIBRO}</button>` : ''}<button class="ico" id="pau" aria-label="${L.pausa}">${PAUSA}</button></div></div><div class="combo"></div>`;
    const d = $('.dor', this.hudEl); if (d) d.innerHTML = Array.from({ length: juego.m.totalDoradas }, (_, i) => `<img src="${img('arbol/hoja_premio')}" alt="" class="${i < juego.m.doradas ? 'si' : ''}">`).join('');
    this.al('#pau', () => this.pausa(), this.hudEl); this.al('#lib', () => this.libreta(), this.hudEl);
    this.nEl = $('.cuenta .n', this.hudEl); this.pEl = $('.pts', this.hudEl); this.cEl = $('.combo', this.hudEl); this.vN = this.vP = this.vC = -1; this.globo = null; this.gEl = null; this.fEl = null; this.gTxt = '';
  }
  salta() { const c = $('.cuenta', this.hudEl); if (c) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } }
  dorada(n) { this.hudEl.querySelectorAll('.dor img').forEach((i, k) => i.classList.toggle('si', k < n)); }
  cuadro(jg, dt, ent) {
    const m = jg.m, n = m.nivel, j = m.j;
    if (this.nEl) { const v = n.tipo === 'fuga' ? m.fuga.filter((f) => f.atrapado).length : m.frutas; if (v !== this.vN) this.nEl.textContent = this.vN = v; if (m.puntos !== this.vP) this.pEl.textContent = num((this.vP = m.puntos)); }
    if (m.combo !== this.vC) { this.vC = m.combo; const c = this.cEl; if (m.combo > 1) { c.textContent = 'x' + m.combo; c.style.opacity = 1; c.animate([{ transform: 'scale(1.5) rotate(-6deg)' }, { transform: 'scale(1)' }], { duration: 200 }); } else c.style.opacity = 0; }
    this.guias(jg, dt, ent); this.flecha(jg); if (n.tipo === 'mapa') this.puertas(jg);
  }
  decir(txt, manos = '') {
    if (txt === this.gTxt) return; this.gTxt = txt; this.hudEl.querySelectorAll('.guia,.mano').forEach((x) => x.remove()); if (!txt) return;
    this.hudEl.insertAdjacentHTML('beforeend', `<div class="guia">${txt}</div>${manos.includes('i') ? '<div class="mano izq"></div>' : ''}${manos.includes('d') ? '<div class="mano der"></div>' : ''}`);
  }
  // Una sola frase a la vez y solo mientras hace falta
  guias(jg, dt, ent) {
    const m = jg.m, j = m.j, id = m.nivel.id, g = L.guia; jg.tGuia += dt;
    if (jg.fin) return this.decir('');
    if (id === 'r1a1' && !G.vistos.guia) {
      if (j.estado === 'colgado') { if (!jg.vColg) jg.vColg = 0; jg.vColg += dt; return this.decir(m.frutas < 2 ? g.suelta : m.frutas < 4 ? g.inclina : '', m.frutas < 2 ? 'd' : m.frutas < 4 ? 'id' : ''); }
      if (m.frutas >= 5) { G.vistos.guia = 1; guardar(); }
      if (m.frutas === 0) { const cerca = Math.abs(j.x - 400) < 60; return this.decir(cerca ? g.salta : g.mueve, cerca ? 'd' : 'i'); }
      return this.decir('');
    }
    if (id === 'r1a2' && !G.vistos.zas) { if (m.zas) { G.vistos.zas = 1; guardar(); } return this.decir(j.estado === 'colgado' || m.t < 5 ? g.zas : ''); }
    this.decir('');
  }
  flecha(jg) {
    const m = jg.m, j = m.j, faltan = m.colg.filter((c) => c.clase === 'fruta' && !c.extra && !c.tomado); let meta = null;
    if (m.nivel.tipo === 'fuga') { let d = 1e9; for (const f of m.fuga) if (!f.atrapado && Math.abs(f.x - j.x) < d) { d = Math.abs(f.x - j.x); meta = { x: f.x, y: f.y - 60, i: 'pepino' }; } }
    else if (faltan.length && (faltan.length <= 3 || m.t - m.ultimaFruta > 14)) { let d = 1e9; for (const c of faltan) { const q = Math.hypot(c.x - j.x, c.y - j.y); if (q < d) { d = q; meta = { x: c.x, y: c.y, i: c.fruta }; } } }
    let oc = true;
    if (meta && !jg.fin) { const [x, y] = jg.escena.aPantalla(meta.x, meta.y), w = innerWidth, h = innerHeight, M = 38; oc = x > 10 && x < w - 10 && y > 60 && y < h - 20;
      if (!oc) { const cx = Math.max(M, Math.min(w - M, x)), cy = Math.max(120, Math.min(h - 60, y)); if (!this.fEl) { this.hudEl.insertAdjacentHTML('beforeend', '<div class="flecha"><img alt=""></div>'); this.fEl = this.hudEl.lastElementChild; } const f = this.fEl; f.style.display = ''; f.style.transform = `translate(${cx}px,${cy}px)`; f.style.setProperty('--a', Math.atan2(y - cy, x - cx) + 'rad'); if (this.fI !== meta.i || !f.firstElementChild.src) { this.fI = meta.i; f.firstElementChild.src = img('frutas/' + meta.i); } } }
    if (oc && this.fEl) this.fEl.style.display = 'none';
  }
  puertas(jg) {
    const m = jg.m, j = m.j; let q = null;
    if (j.estado === 'suelo' && Math.abs(j.vx) < 260 && !this.hablo) { for (const p of m.nivel.puertas) if (Math.abs(p.x - j.x) < 95 && Math.abs(p.y - j.y) < 80) q = { k: p.destino, x: p.x, y: p.y - 190, p }; for (const v of jg.vecinos) if (v.quien === 'tuca' && v.cerca) q = { k: 'tuca', x: v.x, y: m.nivel.gente[0].y - 150, v }; }
    if ((q && q.k) !== (this.globo && this.globo.k)) {
      this.gEl?.remove(); this.gEl = null; this.globo = q;
      if (q) { const ab = q.k === 'tuca' || jg.abierta(q.k), b = document.createElement('button'); b.className = 'globo b ' + (ab ? (q.k === 'tuca' ? 'papel' : '') : 'papel'); b.innerHTML = q.k === 'tuca' ? L.hablar : ab ? `<span><small>${L.niveles[q.k]}</small>${L.entrar}</span>` : L.cerrado(L.niveles[jg.previo(q.k)]); this.hudEl.append(b); this.gEl = b;
        b.addEventListener('click', () => { if (!ab) { son('puaj', { v: 0.3, tono: 8 }); return; } son('boton'); if (q.k === 'tuca') this.tuca(jg); else { guardar(); this.telon(() => jg.abrir(q.k)); } }); }
    }
    if (this.gEl) { const [x, y] = jg.escena.aPantalla(q.x, q.y), w = this.gEl.offsetWidth / 2 + 8; this.gEl.style.left = Math.max(w, Math.min(innerWidth - w, x)) + 'px'; this.gEl.style.top = Math.max(130, y) + 'px'; }
  }
  tuca(jg) {
    const f = L.tuca, N = G.niveles; let l = !N.r1a1?.hecho ? [0, 1] : N.r1c?.hecho ? [6, 2, 3, 4] : N.r1a5?.hecho ? [5] : N.r1a3?.hecho ? [4, 3] : N.r1a2?.hecho ? [3, 2] : [2, 1]; let i = 0;
    this.hablo = true; jg.hablando = 'tuca'; this.gEl?.remove(); this.gEl = null; this.globo = null; jg.escena.cam.tz = 1.25;
    const fin = () => { this.hablo = false; jg.hablando = null; jg.escena.cam.tz = 1; this.limpiar(); };
    const pon = () => { const e = this.poner(`<button class="dicho" style="text-align:left"><b>Abuela Tuca</b><span></span></button>`); const s = $('span', e), t = f[l[i]]; let k = 0; const id = setInterval(() => { k += 1; s.textContent = t.slice(0, k); if (k % 3 === 0) son('boton', { v: 0.16, tono: 7 + Math.random() * 5 }); if (k >= t.length) { clearInterval(id); jg.hablando = null; } }, 26);
      e.addEventListener('click', () => { if (k < t.length) { k = t.length; s.textContent = t; return; } clearInterval(id); if (++i < l.length) { jg.hablando = 'tuca'; pon(); } else fin(); }); }; pon();
  }
  secreto(nombre, nuevo) { this.av.innerHTML = `<div class="sec"><small>${L.secreto}</small><div class="t">${nombre}</div></div>`; clearTimeout(this.tA); this.tA = setTimeout(() => { this.av.innerHTML = ''; }, 2400); }
  pausa() {
    const jg = this.juego; if (jg.fin || this.hablo) return; jg.pausa = true; const mapa = jg.m.nivel.tipo === 'mapa', o = G.op;
    const aj = (k, t, on) => `<button class="ajuste" data-k="${k}" aria-pressed="${!!on}">${t}<i></i></button>`;
    this.poner(`<div class="velo"><div class="papel-g"><h2>${L.pausa}</h2><button class="b" id="v">${L.volver}</button>${mapa ? '' : `<div class="fila"><button class="b papel" id="r">${L.reiniciar}</button><button class="b papel" id="m">${L.mapa}</button></div>`}
      <div>${aj('musica', L.musica, o.musica)}${aj('efectos', L.efectos, o.efectos)}${aj('guia', L.guiaLarga, o.guia)}</div><div class="fila idiomas">${Object.entries(IDIOMAS).map(([k, v]) => `<button data-i="${k}" style="flex:1" aria-pressed="${k === cod}">${v.idioma}</button>`).join('')}</div>
      <div class="enlaces">${mapa ? `<button id="a">${L.elegir}</button>` : ''}<button id="c">${L.creditos}</button><button id="b">${L.borrar}</button></div></div></div>`);
    const vuelve = () => { this.limpiar(); jg.pausa = false; };
    this.al('#v', vuelve); this.al('#r', () => { jg.pila = []; this.telon(() => jg.abrir(jg.m.nivel.id)); }); this.al('#m', () => { jg.pila = []; this.telon(() => jg.abrir('r1m')); }); this.al('#a', () => this.telon(() => this.alElegir()));
    this.al('[data-k]', (b) => { const k = b.dataset.k; o[k] = o[k] ? 0 : 1; b.setAttribute('aria-pressed', !!o[k]); if (k !== 'guia') { volumen[k] = o[k]; ajustar(); } else jg.escena.op.guiaLarga = !!o[k]; guardar(); });
    this.al('[data-i]', (b) => { ponerIdioma(b.dataset.i); G.idioma = cod; guardar(); this.pausa(); });
    this.al('#c', () => { this.poner(`<div class="velo"><div class="papel-g"><h2>${L.creditos}</h2><div class="cred"></div><button class="b" id="v">OK</button></div></div>`); $('.cred').textContent = CREDITOS; this.al('#v', () => this.pausa()); });
    this.al('#b', () => { this.poner(`<div class="velo"><div class="papel-g"><h2>${L.seguro}</h2><div class="fila"><button class="b papel" id="s">${L.si}</button><button class="b" id="n">${L.no}</button></div></div></div>`); this.al('#n', () => this.pausa()); this.al('#s', () => { borrar(); location.reload(); }); });
  }
  libreta() {
    const jg = this.juego; jg.pausa = true; const ks = ['pepino', 'tortuga', 'limones'];
    this.poner(`<div class="velo"><div class="papel-g"><h2>${L.libreta}</h2>${ks.map((k, i) => `<div class="rumor">${G.secretos[k] ? `<b>${L.secretos[k][0]}</b>${L.secretos[k][1]}` : `<b>???</b>${L.pista[i]}`}</div>`).join('')}<button class="b" id="v">OK</button></div></div>`); this.al('#v', () => { this.limpiar(); jg.pausa = false; });
  }
  resultado(id, r, animal) {
    const g = anotar(id, r, animal), n = porId[id], O = ['r1a1', 'r1a2', 'r1a3', 'r1a4', 'r1a5', 'r1c'], sig = O[O.indexOf(id) + 1];
    tocar('victoria');
    this.poner(`<div class="velo"><div class="papel-g"><h2>${L.hecho}</h2><div class="hojas">${L.hojas.map((t, i) => `<div class="${g.hojas[i] ? 'si' : 'no'}" style="--i:${i}"><img src="${img('arbol/hoja_premio')}" alt="">${typeof t === 'function' ? t(num(n.meta)) : t}</div>`).join('')}</div>
      <div class="total">0</div>${g.record ? `<div class="record">${L.record}</div>` : ''}<div><div class="desg"><span>${L.tiempo} · ${Math.floor(r.segundos / 60)}:${String(Math.round(r.segundos % 60)).padStart(2, '0')}</span><b>+${num(r.tiempo)}</b></div><div class="desg"><span>${L.limpio}</span><b>+${num(r.limpio)}</b></div></div>
      <ol class="tabla"><h3>${L.mejor}</h3>${g.mejores.slice(0, innerHeight < 640 ? 3 : 5).map((m, i) => `<li class="${i === g.puesto ? 'yo' : ''}"><i>${i + 1}</i><img src="${cabezas[m.a] || ''}" alt=""><span>${num(m.p)}</span>${Math.floor(m.s / 60)}:${String(m.s % 60).padStart(2, '0')}</li>`).join('')}</ol>
      <div class="fila"><button class="b papel" id="o">${L.otra}</button><button class="b papel" id="m">${L.mapa}</button></div>${sig ? `<button class="b" id="s">${L.sig}</button>` : ''}</div></div>`);
    const t = $('.total', this.capa); let k = 0; const f = () => { k = Math.min(1, k + 0.028); t.textContent = num(Math.round(r.puntos * (1 - (1 - k) ** 3))); if (k < 1 && t.isConnected) requestAnimationFrame(f); }; setTimeout(f, 300);
    g.hojas.forEach((h, i) => { if (h) setTimeout(() => t.isConnected && nota(i * 2 + 2, 0.8), 250 + i * 220); });
    const jg = this.juego; this.al('#o', () => this.telon(() => jg.abrir(id)));
    const aMapa = () => { const p = porId.r1m.puertas.find((q) => q.destino === id); if (p) G.mapaX = p.x + 130; guardar(); return jg.abrir('r1m'); };
    this.al('#m', () => this.telon(aMapa)); this.al('#s', () => this.telon(aMapa));
  }
}
