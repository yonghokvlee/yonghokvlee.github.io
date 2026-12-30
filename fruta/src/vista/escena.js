// Dibuja un mundo del motor: árbol, frutas, animal, chispas y cámara.
import { Container, Sprite, TilingSprite, Graphics, Text, Texture } from 'pixi.js';
import { T, datos, arbolDe } from './cargar.js';
import { Cinta, relleno } from './malla.js';
import { Marioneta } from './rig.js';
import { Extras, caja } from './extras.js';
import { alturaEn, balanceo, apuntar, fase, turno, FRUTAS, madurez } from '../motor/mundo.js';

const lerp = (a, b, t) => a + (b - a) * t;
const alea = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
export const JUGO = { banana: 0xffd23f, coco: 0xfff3e0, limon: 0xb6e34a, mango: 0xff8a3d, pina: 0xffd84d, maracuya: 0xc05bd0, sandia: 0xff4d5e, pitaya: 0xff4fa0, papaya: 0xff8b4a, guayaba: 0xff8fa0, carambola: 0xffe55c, guanabana: 0xf2ffe0, pepino: 0x6fbf4a, brocoli: 0x3f9a44 };

// mediodía, amanecer, nublado, dorada, atardecer, casi noche · noche: luna, azul, feria, verde
const HORAS = { dia: [0xffffff, 0xffd2c0, 0xd2dcee, 0xffe8a0, 0xe8a8d0, 0x9aa8e6], ocre: [0xffffff, 0xffd2c0, 0xffe8a0, 0xe8a8d0, 0xffc8e8, 0xb8a0f0], noche: [0xffffff, 0xa8c4ff, 0xffb8d8, 0xa8f0d8] };

// El color del borde de abajo de un dibujo: con él se rellena lo que queda debajo cuando la cámara sube.
const BAJOS = new Map();
function colorBajo(t) {
  if (BAJOS.has(t)) return BAJOS.get(t); const f = t.frame, r = t.source.resolution, c = document.createElement('canvas'); c.width = 16; c.height = 1; const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(t.source.resource, f.x * r, (f.y + f.height) * r - 6, f.width * r, 3, 0, 0, 16, 1); const d = g.getImageData(0, 0, 16, 1).data; let R = 0, V = 0, A = 0, n = 0;
  for (let i = 0; i < 64; i += 4) if (d[i + 3] > 200) { R += d[i]; V += d[i + 1]; A += d[i + 2]; n++; } const k = n ? (Math.round(R / n) << 16) | (Math.round(V / n) << 8) | Math.round(A / n) : 0; BAJOS.set(t, k); return k;
}
const mezcla = (a, b) => (((((a >> 16) & 255) * ((b >> 16) & 255)) / 255) << 16) | (((((a >> 8) & 255) * ((b >> 8) & 255)) / 255) << 8) | (((a & 255) * (b & 255)) / 255);

// Cada región tiene sus colores de fiesta.
const RAYOS = [[0xffe14d, 0xff8ac0, 0xff9a2e, 0xb6e34a], [0xfff4dc, 0x6fd8ff, 0xffe14d, 0x4a9ff0], [0x7ff0d8, 0xffffff, 0x3fb8e8, 0xffd84a], [0xff5ac8, 0x8a5aff, 0x4fd8ff, 0xffe14d], [0xb8ff8a, 0xfff08a, 0x4fd0a0, 0xffffff], [0xff7a3d, 0xffd84a, 0xff4a6a, 0xfff4dc], [0xffe14d, 0xff5a2a, 0xffffff, 0xc84aff], [0xffffff, 0xffa0d8, 0x9fe6ff, 0xffe14d]];
export class Escena {
  constructor(app, mundo, op = {}) {
    this.app = app; this.m = mundo; this.op = op; this.t = 0; this.z = op.fondo || 1; this.ar = arbolDe(this.z) + '/';
    const n = mundo.nivel, az = this.az = alea(n.id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0);
    this.raiz = new Container(); app.stage.addChild(this.raiz);
    this.fondo = new Container(); this.mundo = new Container(); this.frente = new Container();
    this.raiz.addChild(this.fondo, this.mundo, this.frente);
    const capa = () => { const c = new Container(); this.mundo.addChild(c); return c; };
    this.cLejos = capa(); this.cRamitas = capa(); this.cRamas = capa(); this.cTronco = capa(); this.cHojas = capa(); this.cSuelo = capa(); this.cCosas = capa(); this.cFrutas = capa(); this.cJug = capa(); this.cFrente = capa(); this.cFx = capa(); this.cTexto = capa();
    this.cam = { x: mundo.j.x, y: mundo.j.y - 200, z: 1, tz: 1, golpe: 0 };
    this.chispas = []; this.pool = []; this.textos = [];
    this.armarFondo(); this.armarArbol(az); this.armarColgantes(az);
    this.guia = new Graphics(); this.cFx.addChild(this.guia);
    this.jug = new Marioneta(mundo.animal); this.cJug.addChild(this.jug.raiz);
    this.brillo = new Sprite(T.luz); this.brillo.anchor.set(0.5); this.brillo.visible = false; this.cJug.addChildAt(this.brillo, 0);
    this.ex = new Extras(this);
    this.reaccion = null; this.tr = 0; this.dr = 0; this.giro = 0; this.vGiro = 0;
    this.sueltas = new Map(); this.medir();
    this.camara(1, true);
  }
  medir() {
    const w = this.app.screen.width, h = this.app.screen.height;
    this.esc = Math.min(w, h) / 620; if (h > w * 1.2) this.esc = w / 620;
    this.vw = w / this.esc; this.vh = h / this.esc;
    this.fondo.scale.set(this.esc);
    for (const c of this.capasF || []) { c.s.width = this.vw + 4; if (c.n === 'cielo') { const k = Math.max(1, this.vh / 1024); c.s.height = 1024 * k; c.s.tileScale.set(k); } }
  }
  armarFondo() {
    const r = this.op.fondo || 1, b = `fondo${r}/`; this.capasF = [];
    const poner = (n, factor, y, cont) => {
      if (!T[b + n + '.webp']) return;
      const t = T[b + n + '.webp'], s = new TilingSprite({ texture: t, width: 1000, height: t.height }); cont.addChild(s);
      const f = factor < 1 && n !== 'cielo' ? new Sprite(Texture.WHITE) : null; if (f) { f.tint = 0; cont.addChild(f); }
      this.capasF.push({ n, s, f, factor, y, alto: t.height, color: f ? colorBajo(t) : 0 });
    };
    if (r === 1) { poner('cielo', 0.02, 0, this.fondo); poner('mar', 0.08, 0.4, this.fondo); poner('selva', 0.22, 0.34, this.fondo); }
    else { poner('cielo', 0.02, 0, this.fondo); poner('lejos', 0.09, 'abajo', this.fondo); poner('medio', 0.22, 'abajo', this.fondo); }
    poner(r === 1 ? 'cerca_abajo' : 'cerca', 1.35, 0, this.frente);
    // Cada árbol tiene su hora del día: dos vecinos nunca comparten la misma luz.
    const i = +(/a(\d+)/.exec(this.m.nivel.id)?.[1] || /x(\d+)/.exec(this.m.nivel.id)?.[1] || 1), H = HORAS[r === 4 || r === 6 ? 'noche' : r === 3 ? 'ocre' : 'dia']; this.hora = this.m.nivel.tipo === 'arbol' ? H[(i - 1) % H.length] : 0xffffff;
    for (const c of this.capasF) if (c.n !== 'cerca' && c.n !== 'cerca_abajo') c.s.tint = this.hora;
  }
  armarArbol(az) {
    const m = this.m, n = m.nivel, A = { ...datos['arbol/arbol'].piezas, ...datos[this.ar + 'arbol'].piezas }; this.ramas = [];
    this.pieza = (nombre, x, y, esc, cont, espejo) => { const p = A[nombre], s = new Sprite(T[this.ar + p.img] || T['arbol/' + p.img]); s.pivot.set(p.px, p.py); s.position.set(x, y); s.scale.set(esc * (espejo ? -1 : 1), esc); cont.addChild(s); return s; };
    this.cosa = (nombre, x, y, esc, cont) => { const g = datos['bloques/bloques'].piezas[nombre] ? 'bloques' : 'puertas', p = datos[`${g}/${g}`].piezas[nombre], s = new Sprite(T[`${g}/${p.img}`]); s.pivot.set(p.px, p.py); s.position.set(x, y); s.scale.set(esc); cont.addChild(s); return s; };
    const suelo = m.sup[0], ySuelo = (x) => alturaEn(suelo, Math.max(n.x0, Math.min(n.x1, x))) ?? 0;
    const cima = n.y0 - 500;
    // Copas lejanas: hojas grandes teñidas, para que el árbol no flote en el cielo vacío
    this.lejanas = [];
    for (let y = n.tipo === 'arbol' ? -500 : -760; y > n.y0 - (n.jefe ? 800 : 200); y -= 210) for (let k = 0; k < (n.troncos.length ? 3 : 0); k++) {
      const tx = n.troncos[k % n.troncos.length][0], s = this.pieza('hojas' + (1 + Math.floor(az() * 6)), tx + (k % 2 ? 1 : -1) * (30 + az() * 190), y + az() * 160, 1.7 + az() * 0.8, this.cLejos, az() > 0.5);
      s.texture = T[this.ar + 'lejos' + (1 + Math.floor(az() * 6))]; s.tint = this.hora; s.rotation = az() * 6; this.lejanas.push(s);
    }
    for (const [tx, te] of n.troncos) {
      const y0 = ySuelo(tx), alto = n.troncoAlto || y0 - cima + (n.jefe ? 700 : 0);
      const t = new TilingSprite({ texture: T[this.ar + 'tronco.webp'], width: 160, height: alto }); t.scale.set(te, 1); t.position.set(tx - 80 * te, y0 - alto + 6); t.tilePosition.y = alto % 512; this.cTronco.addChild(t);
      this.pieza('raices', tx, y0 + 10, te, this.cTronco);
    }
    const tr = (x) => n.troncos.reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a), n.troncos[0] || [n.ancho / 2, 1]);
    this.troncoDe = tr;
    // Ramas para pisar
    for (const s of m.sup) {
      if (s.tipo === 'hongo') { const sp = this.pieza('hongo', (s.p[0][0] + s.p[1][0]) / 2, s.p[0][1] + 8, 3.1, this.cCosas); this.ramas.push({ s, hongo: sp }); continue; }
      if (s.tipo !== 'rama') continue;
      const N = 13, c = new Cinta(T[this.ar + 'rama.webp'], N, {}); const g = new Container(); g.addChild(c.malla); this.cRamas.addChild(g);
      const [a, b] = [s.p[0], s.p[s.p.length - 1]], t = tr((a[0] + b[0]) / 2), desde = t[0] < (a[0] + b[0]) / 2 ? 0 : 1;
      if (s.quiebra) c.malla.tint = 0xc9a27a;
      if (s.cinta) { const q = new Graphics(); g.addChild(q); c.malla.tint = 0xb98a6a; this.cintas = [...(this.cintas || []), { q, s }]; }
      const r = { s, c, N, desde, g, hojas: [], cont: g, conecta: s.quiebra || s.pulso ? null : t }; this.ramas.push(r);
      // La raíz de la rama llega hasta el tronco aunque no se pueda pisar esa parte
      const lejos = desde ? b[0] - (t[0] - 60) : t[0] + 60 - a[0];
      if (!s.quiebra && !s.pulso && lejos < -10) { const nn = 8, cc = new Cinta(T[this.ar + 'rama.webp'], nn, {}); this.cRamas.addChildAt(cc.malla, 0); r.extra = { c: cc, n: nn, x0: t[0], y0: (desde ? b[1] : a[1]) + Math.min(170, -lejos * 0.4) }; }
      const punta = desde ? a : b, otro = desde ? b : a;
      const hojas = (x, y, e) => { const h = this.pieza('hojas' + (1 + Math.floor(az() * 6)), x, y, e, this.cHojas, az() > 0.5); r.hojas.push({ h, x, y, f: az() * 9 }); };
      if (s.pulso) { c.malla.visible = false; r.gran = [0, 1, 2, 3, 4].map((i) => { const u = (i - 2) / 2, h = this.pieza('hojas' + (1 + ((i * 2) % 6)), (a[0] + b[0]) / 2 + u * (b[0] - a[0]) * 0.4, a[1] + 26 + Math.abs(u) * 4, 1, g, i % 2); return { h, u, x: h.x, y: h.y }; }); continue; }
      if (s.cinta) continue;
      if (!s.quiebra) { hojas(punta[0], punta[1] + 8, 0.85); hojas(otro[0], otro[1] + 26, 0.8); }
      if (Math.abs(b[0] - a[0]) > 380 && !s.quiebra) hojas((a[0] + b[0]) / 2 + (az() - 0.5) * 120, (a[1] + b[1]) / 2 + 40, 0.6);
    }
    if (n.tipo === 'arbol' || n.tipo === 'mapa') this.armarSenas(m, tr);
    // Copa en la cima
    if (n.tipo === 'arbol') for (const [tx] of n.troncos) for (let i = 0; i < 12; i++) this.pieza('hojas' + (1 + (i % 6)), tx + (az() - 0.5) * 620, n.y0 - 120 - az() * 300, 1.5 + az() * 0.7, this.cHojas, az() > 0.5);
    // Suelo
    const linea = []; for (let x = n.x0 - 700; x <= n.x1 + 700; x += 32) linea.push([x, ySuelo(x)]);
    this.cSuelo.addChild(relleno(T[this.ar + 'tierra.webp'], linea, 900, 256));
    const p = new Cinta(T[this.ar + 'pasto.webp'], linea.length, { largoTex: 512 }); p.poner(linea.flat(), () => 26, () => 54, true); this.cSuelo.addChild(p.malla);
    const tapado = n.marea && !n.marea.v; // la niebla cubre el piso: nada asoma a través
    if (n.marea) this.frente.visible = false;
    for (let x = n.x0 - 300; x < n.x1 + 300 && !tapado; x += 150 + az() * 260) {
      if (m.sup.some((q) => q.tipo === 'hongo' && Math.abs((q.p[0][0] + q.p[1][0]) / 2 - x) < 130) || n.puertas.some((q) => Math.abs(q.x - x) < 130)) continue;
      const k = az() < 0.5 ? 'arbusto' : az() < 0.6 ? 'piedra' : 'hongo';
      this.pieza(k, x, ySuelo(x) + 4, 0.7 + az() * 0.6, az() < 0.7 ? this.cTronco : this.cCosas, az() > 0.5);
    }
    // Bajo tierra: raíces que duermen, piedras. La isla guarda más de lo que se ve.
    for (let x = n.x0 - 250 + az() * 300; x < n.x1 + 300; x += 170 + az() * 230) {
      const k = az(), y = ySuelo(x) + 105 + az() * 90; let q;
      if (k < 0.45) { q = this.pieza('piedra', x, y, 0.8 + az() * 0.7, this.cSuelo, az() > 0.5); } else { q = this.frutaSprite(['zanahoria', 'cebolla', 'remolacha'][Math.floor(az() * 3)]); q.position.set(x, y); q.rotation = (az() - 0.5) * 0.7; q.scale.set(1.2); this.cSuelo.addChild(q); }
      q.alpha = 0.72; q.tint = 0xc49a8c;
    }
    // Bloques
    this.bloques = m.bloques.map((b) => {
      const c = new Container(); c.position.set(b.x, b.y);
      const q = b.golpeable ? this.cosa('tocon', b.w / 2, b.h + 4, 1.1, c) : caja(b.fragil ? 'fragil' : 'bloque', Math.max(60, b.w), Math.max(60, b.h)); if (!b.golpeable) c.addChild(q); this.cCosas.addChild(c); return { b, c, sac: 0 };
    });
    if (n.resorte) { const x = n.resorte[0]; this.resorte = new Container(); this.resorte.position.set(x, ySuelo(x) + 4); this.cCosas.addChild(this.resorte); const h = this.pieza('arbusto', 0, 6, 1.05, this.resorte), f = this.pieza('flor', 0, -34, 1.5, this.resorte); this.rFlor = f; this.rAbre = 0; h.zIndex = 0; }
    if (n.cosas) for (const c of n.cosas) if (A[c.cosa]) this.pieza(c.cosa, c.x, c.y + 4, c.esc || 1, this.cCosas);
    this.flor = n.tipo === 'arbol' ? this.pieza('flor', n.troncos[0][0], n.y0 - 60, 0, this.cHojas) : null;
  }
  // Un objeto grande por árbol, en un hueco sin fruta ni verdura, para recordar cuál era.
  armarSenas(m, tr) {
    const n = m.nivel, P = Object.values(datos['senas/senas'].piezas).filter((p) => p.zona === n.region); let i = +(/[ax](\d+)/.exec(n.id)?.[1] || 1); this.senas = [];
    const lejosDe = (c, x0, y0, x1, y1) => { const ax = 45 + (c.mov?.ax || 0) + Math.abs(c.alt?.[0] || 0), ay = 50 + (c.mov?.ay || 0) + Math.abs(c.alt?.[1] || 0); return c.x < x0 - ax || c.x > x1 + ax || c.y < y0 - ay || c.y > y1 + ay; };
    const libre = (x0, y0, x1, y1) => m.colg.every((c) => lejosDe(c, x0, y0, x1, y1)) && m.bloques.every((b) => b.x > x1 || b.x + b.w < x0 || b.y > y1 || b.y + b.h < y0);
    const sinRama = (x0, y0, x1, y1) => m.sup.every((s) => s.tipo === 'suelo' || s.p.at(-1)[0] < x0 - 40 || s.p[0][0] > x1 + 40 || s.p[0][1] < y0 - 40 || s.p[0][1] > y1);
    const pon = (p, holgado) => {
      const sitios = p.modo === 'tronco' ? n.troncos.flatMap(([x]) => Array.from({ length: 80 }, (_, k) => [x, -420 - k * 80])).filter((q) => q[1] > n.y0 + 100)
        : m.sup.filter((s) => s.tipo === 'rama' && !s.quiebra && !s.alt && !s.pulso && !s.cinta && s.p.at(-1)[0] - s.p[0][0] > 200).flatMap((s) => [0.5, 0.3, 0.7].map((u) => { const x = s.p[0][0] + (s.p.at(-1)[0] - s.p[0][0]) * u; return [x, alturaEn(s, x) + 6]; }));
      const bien = sitios.filter(([x, y]) => (n.tipo !== 'mapa' || !this.senas.some((q) => Math.abs(q.f - x) < 900)) && y < (n.tipo === 'mapa' ? -560 : -330) && libre(x - p.px, y - p.py, x - p.px + p.w, y - p.py + p.h) && (holgado || sinRama(x - p.px, y - p.py + (p.modo === 'tronco' ? -20 : 30), x - p.px + p.w, y - p.py + p.h + 10))).sort((a, b) => b[1] - a[1]); if (!bien.length) return false;
      const [x, y] = bien[(i * 3) % Math.min(bien.length, 9)], s = new Sprite(T['senas/' + p.img]); s.pivot.set(p.px, p.py); s.position.set(x, y); this.cTronco.addChild(s); this.senas.push({ s, cuelga: p.modo === 'colgado', f: x }); return true;
    };
    if (n.tipo === 'mapa') { P.forEach((p, k) => { i = k * 2 + 1; pon(p, true); }); return; }
    for (let k = 0; k < P.length * 2; k++) { const p = P[(i - 1 + k) % P.length]; if (pon(p, k >= P.length) || (p.modo === 'colgado' && pon(p, true))) break; }
  }
  frutaSprite(nombre) {
    const p = datos['frutas/frutas'].items[nombre], s = new Sprite(T['frutas/' + p.img]); s.pivot.set(p.px, p.py); return s;
  }
  armarColgantes(az) {
    this.colg = this.m.colg.map((c) => {
      const t = this.troncoDe(c.x), dir = c.x < t[0] ? -1 : 1, dist = Math.abs(c.x - t[0]);
      const N = 12, r = new Cinta(T[this.ar + 'rama.webp'], N, {}); r.malla.zIndex = 0; this.cRamitas.addChild(r.malla);
      const g = new Container(); g.scale.set(1.18); this.cFrutas.addChild(g); // el dibujo es un poco mayor que el agarre: se ve mejor en pantallas chicas
      const o = { c, r, N, dir, dist, g, x0: t[0], y0: c.y + Math.min(150, 30 + dist * 0.28), pts: new Float32Array(N * 2), f: az() * 9, sal: 1, ap: 0 };
      if (dist < 100 * t[1] && this.m.nivel.troncos.length) { // sobre el tronco: un brote que nace de la corteza, delante de ella, con sus hojas
        const q = Math.abs(Math.round(c.x * 3 + c.y)), lado = dist < 20 ? (q % 2 ? -1 : 1) : -dir; o.x0 = c.x + lado * 56; o.y0 = c.y + 6; o.brote = true;
        o.mata = [[lado * 4, -30, 0.5], [lado * 54, 2, 0.4]].map(([x, y, e], i) => this.pieza('hojas' + (1 + ((q + i * 2) % 6)), c.x + x, c.y + y, e, this.cCosas, (q + i) % 3 === 0)); this.cCosas.addChild(r.malla);
      }
      if (c.clase === 'fruta') {
        if (c.dorada) { const e = new Graphics(), P = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 47 : 64; P.push(Math.cos(a) * r, Math.sin(a) * r); } e.poly(P).fill(0xffd02e).stroke({ width: 6, color: 0x4a2618, join: 'round' }); e.circle(0, 0, 40).fill(0xfff3b0); e.position.y = 24; o.sol = e; const l = new Sprite(T.luz); l.anchor.set(0.5); l.tint = 0xffe27a; l.scale.set(1.1); l.position.y = 24; g.addChild(l, e); o.luz = l; }
        o.s = this.frutaSprite(c.dorada ? 'carambola' : c.fruta); if (c.dorada) o.s.tint = 0xfff0a0; g.addChild(o.s);
        o.b = new Sprite(T.brote); o.b.anchor.set(0.5, 0.05); o.b.visible = false; g.addChild(o.b);
      } else this.verdura(o, g);
      o.h = [this.pieza('hojas' + (1 + Math.floor(az() * 6)), 0, 0, 0.34 + az() * 0.1, o.brote ? this.cCosas : this.cRamitas, az() > 0.5)];
      return o;
    });
  }
  verdura(o, g) {
    const v = o.c.verdura, I = datos['frutas/frutas'], G = I.gestos, claro = !!this.m?.nivel?.viaje; // en los viajes todo pasa volando: ahí las verduras no se disfrazan
    // Un resplandor lila pálido detrás de cada verdura: se distingue de la fruta y del follaje sin leerle la cara.
    const l = new Sprite(T.luz); l.anchor.set(0.5); l.tint = [3, 4].includes(this.m?.nivel?.region) ? 0xf0c0ff : 0x5a2a6e; l.scale.set(0.95); l.position.y = 34; l.alpha = 0.6; g.addChild(l);
    o.disf = this.frutaSprite(!claro && I.items[v + '_disfraz'] ? v + '_disfraz' : v); o.real = this.frutaSprite(v); o.real.visible = false; g.addChild(o.disf, o.real);
    const ro = (!claro && I.items[v + '_disfraz']?.rostro) || I.items[v].rostro; o.ro = ro;
    const pon = (k, x, y, e) => { const p = G[k], s = new Sprite(T['frutas/' + p.img]); s.pivot.set(p.px, p.py); s.position.set(x, y); s.scale.set(e); g.addChild(s); return s; };
    const e = ro.escala * 1.15;
    o.ojos = ro.ojos.map(([x, y]) => pon('ojo', x, y, e)); o.pup = ro.ojos.map(([x, y]) => pon('pupila', x, y, e));
    o.boca = pon('boca_disimula', ro.boca[0], ro.boca[1], e); o.sud = pon('sudor', ro.ojos[1][0] + 10, ro.ojos[1][1] - 6, e); o.sud.visible = false;
  }
  // ---- chispas ----
  chispa(tex, x, y, o) {
    let s = this.pool.pop(); if (!s) { s = new Sprite(); s.anchor.set(0.5); this.cFx.addChild(s); }
    s.texture = T[tex]; s.visible = true; s.tint = o.color ?? 0xffffff; s.position.set(x, y); s.rotation = o.rot || 0;
    this.chispas.push({ s, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, t: 0, d: o.d || 0.5, e0: o.e0 ?? 1, e1: o.e1 ?? 0, giro: o.giro || 0, a: o.a ?? 1, roce: o.roce || 0 });
    if (this.chispas.length > 260) { const v = this.chispas.shift(); v.s.visible = false; this.pool.push(v.s); }
  }
  estallido(tex, x, y, n, v, o) { for (let i = 0; i < n; i++) { const a = o.dir !== undefined ? o.dir + (Math.random() - 0.5) * (o.abre || 1.4) : Math.random() * 6.28, k = v * (0.45 + Math.random() * 0.75); this.chispa(tex, x, y, { ...o, vx: Math.cos(a) * k, vy: Math.sin(a) * k, rot: tex === 'raya' ? a : Math.random() * 6, giro: tex === 'raya' ? 0 : (Math.random() - 0.5) * 12, e0: (o.e0 ?? 1) * (0.6 + Math.random() * 0.7) }); } }
  letrero(txt, x, y, { tam = 34, color = 0xffffff, d = 0.8, borde = 0x4a2618, ancho = 0 } = {}) {
    if (this.callado) return; // ya salió el letrero del final: nada encima
    const t = new Text({ text: txt, style: { fontFamily: this.op.letra || 'Titulo', fontSize: tam, fill: color, stroke: { color: borde, width: tam * 0.2, join: 'round' }, align: 'center', wordWrap: !!ancho, wordWrapWidth: ancho || 100, lineHeight: tam * 1.05 }, resolution: 2 });
    const mitad = this.vw / Math.max(this.cam.z, this.cam.tz) / 2 - t.width * 0.56 - 12; if (mitad < 0) t.scale.set((this.vw / Math.max(this.cam.z, this.cam.tz) - 40) / (t.width * 1.12)); x = mitad > 0 ? Math.max(this.cam.x - mitad, Math.min(this.cam.x + mitad, x)) : this.cam.x;
    for (let i = 0; i < 6 && this.textos.some((q) => q.vida < q.d * 0.8 && Math.abs(q.t.x - x) < (q.t.width + t.width) / 2 && Math.abs(q.t.y - y) < (q.t.height + t.height) * 0.42); i++) y -= tam * 0.9; // dos letreros no se enciman
    const s0 = t.scale.x; t.anchor.set(0.5); t.position.set(x, y); this.cTexto.addChild(t); this.textos.push({ t, s0, tam, vida: 0, d, y, rot: (Math.random() - 0.5) * 0.2 });
  }
  reaccionar(r, d) { this.reaccion = r; this.tr = 0; this.dr = d; }
  // ---- cada cuadro ----
  dibujar(dt, entrada) {
    this.t += dt; const m = this.m, j = m.j, t = this.t;
    this.tr += dt; if (this.reaccion && this.tr > this.dr) this.reaccion = null;
    // Ramas
    for (const r of this.ramas) {
      const s = r.s;
      if (r.hongo) { const k = Math.max(-0.45, Math.min(0.45, s.hundido * 0.012)); r.hongo.scale.set(3.1 * (1 + k * 0.6), 3.1 * (1 - k)); continue; }
      if (r.gran) { // hoja gigante: se abre, tiembla antes de cerrarse y se encoge
        const k = fase(m, s.pulso), ab = s.pulso.abre, queda = (ab - k) * s.pulso.per; r.ab = lerp(r.ab ?? 1, s.cerrada ? 0 : 1, 1 - Math.exp(-14 * dt)); const tb = !s.cerrada && queda < 0.8 ? Math.sin(t * 46) * 0.09 : 0;
        for (const q of r.gran) { const e = 0.45 + r.ab * 0.6; q.h.scale.set(e * Math.sign(q.h.scale.x), e * (0.55 + r.ab * 0.35)); q.h.x = lerp((s.p[0][0] + s.p.at(-1)[0]) / 2, q.x, 0.25 + r.ab * 0.75); q.h.y = q.y + s.hundido * 0.8 + (1 - r.ab) * 46; q.h.rotation = tb - q.u * (1 - r.ab) * 0.9; q.h.alpha = 0.45 + r.ab * 0.55; q.h.tint = s.cerrada ? 0xffffff : 0xf2ff9a; }
        continue;
      }
      const a = s.p[0][0], b = s.p[s.p.length - 1][0], pts = r.pts ||= new Float32Array(r.N * 2);
      const cae = s.roto > 1 ? Math.min(1, (t - (r.tq ||= t)) * 1.4) : (r.tq = 0);
      const tiembla = s.roto && s.roto <= 1 ? Math.sin(t * 70) * 2.5 * s.roto : 0;
      for (let i = 0; i < r.N; i++) { const u = i / (r.N - 1), x = a + (b - a) * u; let y = alturaEn(s, x) + s.hundido * ((r.desde ? 1 - u : u) - 0.5) * 0.5; pts[i * 2] = x; pts[i * 2 + 1] = y + tiembla * (i % 2 ? 1 : -1) + cae * cae * 700; }
      const g = (u) => { const v = r.desde ? 1 - u : u; return 1 - v * 0.45; };
      r.c.poner(pts, () => 2, (u) => 40 * g(u)); r.g.alpha = s.roto > 1 ? 1 - cae : 1;
      if (r.extra) { const e = r.extra, q = r.desde ? r.N - 1 : 0, xa = pts[q * 2], ya = pts[q * 2 + 1], pe = e.pts ||= new Float32Array(e.n * 2); for (let i = 0; i < e.n; i++) { const u = i / (e.n - 1); pe[i * 2] = lerp(xa, e.x0, u); pe[i * 2 + 1] = ya + 2 + (e.y0 - ya) * u * u; } if (e.x0 < xa) { for (let i = 0; i < e.n / 2; i++) { const k = e.n - 1 - i; for (const d of [0, 1]) { const v = pe[i * 2 + d]; pe[i * 2 + d] = pe[k * 2 + d]; pe[k * 2 + d] = v; } } } e.c.poner(pe, () => 2, () => 42); }
      const mx = s.base ? s.p[0][0] - s.base[0][0] : 0, my = s.base ? s.p[0][1] - s.base[0][1] : 0; for (const h of r.hojas) { h.h.rotation = Math.sin(t * 1.3 + h.f) * 0.03; h.h.x = h.x + mx; h.h.y = h.y + my + s.hundido * 0.8; }
    }
    for (const { q, s } of this.cintas || []) { // flechas que corren sobre la banda
      const x0 = s.p[0][0] + 26, w = s.p.at(-1)[0] - x0 - 26, d = Math.sign(s.cinta), o = (((t * s.cinta) % 74) + 74) % 74; q.clear();
      for (let x = o; x < w; x += 74) { const X = x0 + x, Y = alturaEn(s, X) + s.hundido * 0.6 + 15, k = Math.min(1, x / 40, (w - x) / 40); q.poly([X - 11 * d, Y - 9, X + 3 * d, Y, X - 11 * d, Y + 9]).stroke({ width: 7, color: 0xffd23f, alpha: k, join: 'round', cap: 'round' }); }
    }
    for (const q of this.senas || []) if (q.cuelga) q.s.rotation = Math.sin(t * 0.9 + q.f) * 0.05;
    this.dibujarColgantes(dt, t);
    for (const b of this.bloques) if (b.b.roto && b.c.visible) { b.c.visible = false; }
    this.dibujarSueltas();
    if (this.resorte) { this.rAbre = lerp(this.rAbre, m.resorte ? 1 : 0, 1 - Math.exp(-5 * dt)); const u = m.tResorte ? t - (this.rT ||= t) : 9; if (!m.tResorte || m.tResorte !== this.rV) { this.rV = m.tResorte; this.rT = t; } const k = m.tResorte && u < 0.9 ? Math.sin(u * 22) * Math.exp(-u * 5) * 0.7 : Math.sin(t * 3) * 0.06; this.rFlor.scale.set(1.6 * this.rAbre * (1 - k * 0.5), 0.95 * this.rAbre * (1 + k)); this.rFlor.y = -36 - k * 22; }
    // Animal
    const e = { estado: m.nivel.viaje || this.festeja ? 'suelo' : j.estado, vx: m.nivel.viaje ? 0 : j.vx, vy: j.vy, ex: entrada?.x || 0, quieto: j.quieto, resbala: j.efecto === 'resbala', melena: j.efecto === 'melena', reaccion: this.reaccion, tr: this.tr, dr: this.dr };
    let suelta = 0;
    if (this.festeja) { this.giro = this.vGiro = 0; this.confeti(dt); } else if (j.estado === 'colgado') { e.justo = balanceo(m, j.colg).justo; this.giro = 0; this.vGiro = 0; }
    else if (j.estado === 'aire' && this.vGiro) { this.giro += this.vGiro * dt; if (Math.abs(this.giro) >= Math.PI * 2) { this.giro = 0; this.vGiro = 0; } }
    else { this.giro = lerp(this.giro, 0, 1 - Math.exp(-20 * dt)); if (j.estado === 'suelo') { this.vGiro = 0; this.giro = 0; } }
    e.giro = this.giro * 1;
    this.jug.animar(dt, e);
    this.dirX = lerp(this.dirX ?? 1, j.mira, 1 - Math.exp(-32 * dt));
    const sx = Math.abs(this.dirX) < 0.72 ? 0.72 * j.mira : this.dirX;
    this.jug.raiz.scale.set(sx, 1); this.jug.raiz.position.set(j.x, j.y + suelta);
    if (this.ex.asiento) { const [ax, ay] = this.ex.asiento, c = Math.cos(this.ex.inc), n = Math.sin(this.ex.inc); this.jug.raiz.position.set(j.x + ax * c - ay * n, j.y + ax * n + ay * c + 8); this.jug.raiz.rotation = this.ex.inc; }
    if (this.m.adios) { this.giroF = (this.giroF || 0) + dt * 7; this.jug.raiz.rotation = this.giroF * j.mira; const p = this.jug.raiz.parent; if (p !== this.cFrente) this.cFrente.addChild(this.jug.raiz); }
    this.jug.raiz.alpha = j.invul > 0 && !this.reaccion ? (Math.sin(t * 40) > 0 ? 1 : 0.45) : 1;
    this.jug.cont.tint = j.efecto === 'resbala' ? 0xd2ffb8 : j.efecto === 'fuego' ? 0xffb090 : 0xffffff;
    this.brillo.visible = j.luz > 0 || j.flota > 0; if (this.brillo.visible) { this.brillo.position.set(j.x, j.y - 55); this.brillo.scale.set(j.luz > 0 ? 4 : 1.6); this.brillo.alpha = 0.5; this.brillo.tint = j.luz > 0 ? 0xffb0e0 : 0xffc27a; }
    if (j.rayo > 0) this.chispa('raya', j.x - j.mira * 30, j.y - 30 - Math.random() * 60, { color: 0xe8ff8a, rot: j.mira > 0 ? 0 : Math.PI, d: 0.3, e0: 2, e1: 0.5 });
    if (j.efecto === 'resbala' && Math.random() < dt * 14) this.chispa('gota', j.x + (Math.random() - 0.5) * 40, j.y - Math.random() * 70, { color: 0xa6e07a, vy: 40, g: 500, d: 0.5, e0: 0.8 });
    if (this.estela && j.estado === 'aire' && Math.hypot(j.vx, j.vy) > 420) this.chispa('estrella', j.x + (Math.random() - 0.5) * 24, j.y - 30 - Math.random() * 40, { color: this.estela, d: 0.5, e0: 0.9, giro: 4 });
    this.dibujarGuia(entrada); this.fiesta(dt);
    // Chispas y letreros
    for (let i = this.chispas.length - 1; i >= 0; i--) {
      const p = this.chispas[i]; p.t += dt; const u = p.t / p.d;
      if (u >= 1) { p.s.visible = false; this.pool.push(p.s); this.chispas.splice(i, 1); continue; }
      p.vy += p.g * dt; if (p.roce) { p.vx *= 1 - p.roce * dt; p.vy *= 1 - p.roce * dt; } p.s.x += p.vx * dt; p.s.y += p.vy * dt; p.s.rotation += p.giro * dt;
      p.s.scale.set(lerp(p.e0, p.e1, u)); p.s.alpha = p.a * Math.min(1, (1 - u) * 2.2);
    }
    for (let i = this.textos.length - 1; i >= 0; i--) {
      const o = this.textos[i]; o.vida += dt; const u = o.vida / o.d;
      if (u >= 1) { o.t.destroy(); this.textos.splice(i, 1); continue; }
      const k = u < 0.18 ? 0.4 + (u / 0.18) * 0.85 : u < 0.3 ? 1.25 - ((u - 0.18) / 0.12) * 0.25 : 1; o.t.scale.set(k * o.s0); o.t.rotation = o.rot * (1 - u); o.t.y = o.y - u * 46; { // ni detrás del marcador ni encima del vaso de jugo
        const e = this.esc * this.cam.z, H = this.app.screen.height, W = this.app.screen.width, m2 = o.t.height / 2; o.t.y = Math.max(o.t.y, this.cam.y + (128 - H / 2) / e + m2);
        if (m.jugo >= 1 && !(m.frenesi > 0) && !m.ultima) { const X = W / 2 + (o.t.x + o.t.width / 2 - this.cam.x) * e, a = this.cam.y + (H * 0.29 - 110) / e; if (X > W - 112 && o.t.y + m2 > a && o.t.y < a + 110 / e) o.t.y = a - m2; }
        if (m.ultima > 0 || m.terminado) { const X = W / 2 + (o.t.x + o.t.width / 2 - this.cam.x) * e, a = this.cam.y + (178 - H / 2) / e; if (X > W - 104) o.t.y = Math.max(o.t.y, a + m2); } // debajo del reloj del tiempo extra
      } { const lado = this.vw / this.cam.z / 2 - o.t.width / 2 - 14; if (lado > 0) o.t.x = Math.max(this.cam.x - lado, Math.min(this.cam.x + lado, o.t.x)); } // la cámara se mueve: que no se corte
      { const j = m.j; if (Math.abs(o.t.x - j.x) < o.t.width / 2 + 34 && Math.abs(o.t.y - j.y + 55) < o.t.height / 2 + 62) o.t.y = j.y - 128 - o.t.height / 2; } // ni encima de la cara
      o.t.alpha = Math.min(1, (1 - u) * 4);
    }
    this.ex.dibujar(dt);
    if (this.flor && this.florece) { this.florece += dt; const u = Math.min(1, this.florece / 0.7), k = 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2); this.flor.scale.set(k * 5); this.flor.rotation = Math.sin(t) * 0.08; }
    this.camara(dt);
  }
  dibujarColgantes(dt, t) {
    const m = this.m, cam = this.cam, j = m.j, alto = this.vh / cam.z;
    const toca = m.maxOrden ? turno(m) : null;
    for (const o of this.colg) {
      const c = o.c, cerca = Math.abs(c.y - cam.y) < alto * 0.5 + 260;
      const suelta = !!m.nivel.viaje; o.g.visible = cerca; o.r.malla.visible = o.h[0].visible = cerca && !suelta; if (o.mata) o.mata.forEach((h, i) => { h.visible = cerca && !suelta; h.rotation = Math.sin(t * 1.5 + o.f + i) * 0.05 + c.dy * 0.0015; }); if (!cerca) continue;
      if (suelta && c.tomado) { o.g.visible = false; continue; }
      const vaiven = Math.sin(t * 1.4 + o.f) * 3, tx = c.x + c.dx + (j.colg === c ? 0 : vaiven), ty = c.y + c.dy - 26, N = o.N, p = o.pts;
      // La rama entera se dobla: más cuanto más cerca de la punta
      const izq = o.x0 < tx, x0 = o.x0, y0 = o.y0, px = lerp(x0, c.x, 0.55), py = c.y - 26 - 14 + c.dy * 0.25;
      for (let i = 0; i < N; i++) { const u = i / (N - 1), a = 1 - u, k = izq ? i : N - 1 - i; p[k * 2] = a * a * x0 + 2 * a * u * px + u * u * tx; p[k * 2 + 1] = a * a * y0 + 2 * a * u * py + u * u * ty; }
      const base = Math.min(15, 7 + o.dist * 0.018), gr = (u) => { const v = izq ? u : 1 - u; return base * (1 - v * 0.72); }; o.r.poner(p, gr, gr);
      const h = o.h[0], ku = 0.72, a = 1 - ku; h.position.set(a * a * x0 + 2 * a * ku * px + ku * ku * tx, a * a * y0 + 2 * a * ku * py + ku * ku * ty - 4); h.rotation = Math.sin(t * 1.6 + o.f) * 0.08 + c.dy * 0.002;
      const cansa = j.colg === c && !m.nivel.ritmo ? Math.max(0, j.tColg - 1.7) : 0; // la rama avisa que ya no aguanta
      o.g.position.set(tx + (cansa ? Math.sin(t * 55) * Math.min(5, cansa * 5) : 0), ty); o.g.rotation = (j.colg === c ? -c.vx * 0.0009 : Math.sin(t * 1.9 + o.f) * 0.07 - c.vx * 0.002);
      if (c.clase === 'fruta') {
        const falta = c.tomado || c.suelta; o.s.visible = !falta; o.b.visible = falta; if (o.luz) { o.luz.visible = o.sol.visible = !falta; o.sol.rotation = t * 0.5;  o.luz.scale.set(1.1 + Math.sin(t * 4) * 0.15); }
        o.sal = lerp(o.sal, 1, 1 - Math.exp(-9 * dt)); const pu = m.nivel.madura && !falta ? madurez(m, c) : null, mal = pu === 'pasada', verde = pu === 'verde' || (c.orden && c.orden > m.orden + 1), sig = c.orden && c === toca; if (pu && pu !== o.pu) { if (o.pu && Math.random() < 0.5) this.estallido(mal ? 'gota' : pu === 'lista' ? 'estrella' : 'hojita', c.x, c.y, 4, 150, { color: mal ? 0x8a5a34 : pu === 'lista' ? 0xffe14d : 0x7ccb4a, d: 0.5, e0: 0.7 }); o.pu = pu; } o.s.tint = pu === 'verde' ? 0x7fd06a : mal ? 0x8a6a4a : verde ? 0x8fc07a : c.dorada ? 0xfff0a0 : 0xffffff; o.s.alpha = verde && !pu ? 0.75 : 1; if (c.rebrote) { o.s.tint = 0xd8f0b0; o.s.alpha = 0.7; } if (mal && Math.random() < dt * 5) this.chispa('punto', c.x + (Math.random() - 0.5) * 60, c.y + (Math.random() - 0.5) * 40, { color: 0x3a2418, vx: (Math.random() - 0.5) * 120, vy: (Math.random() - 0.5) * 120, d: 0.5, e0: 0.45, e1: 0.4 });
        const late = m.nivel.ritmo ? 1 + 0.2 * Math.max(0, 1 - ((m.t + (m.fase || 0)) % m.nivel.ritmo) / 0.25) : sig ? 1.12 + Math.sin(t * 7) * 0.1  : pu === 'lista' ? 1.1 + Math.sin(t * 6 + o.f) * 0.06 : mal ? 0.94 : verde ? 0.72 : 1; o.g.scale.set(1.18 * late);
        const est = j.colg === c ? Math.max(-0.1, Math.min(0.2, c.vy * 0.0004)) : 0; o.s.scale.set((1 - est) * o.sal, (1 + est) * o.sal);
        if (falta) { o.ap = Math.min(1, o.ap + dt * 5); o.b.scale.set(o.ap); o.b.tint = FRUTAS[c.fruta].cae ? 0xffd9a8 : FRUTAS[c.fruta].rayo ? 0xffff9a : 0xffffff; } else o.ap = 0;
      } else this.gesto(o, c, j, t);
    }
  }
  // Al terminar el árbol: el animal baila en grande y llueve papel picado.
  confeti(dt) { this.tConf = (this.tConf || 0) + dt; while (this.tConf > 0.05) { this.tConf -= 0.05; const w = this.vw / this.cam.z, h = this.vh / this.cam.z; this.chispa('papelito', this.cam.x + (Math.random() - 0.5) * w, this.cam.y - h * 0.52, { color: [0xff4f7a, 0xffc928, 0x36b6e8, 0x6fc94a, 0xb06be0][Math.floor(Math.random() * 5)], vx: (Math.random() - 0.5) * 90, vy: 150 + Math.random() * 130, d: 2.6, e0: 1.1, e1: 1, giro: (Math.random() - 0.5) * 9 }); } }
  // El frenesí: el cielo da vueltas de colores y el animal deja un rastro de jugo.
  fiesta(dt) {
    const f = this.m.frenesi > 0 || !!this.festeja, j = this.m.j; this.fA = lerp(this.fA || 0, this.festeja ? 0.85 : f ? Math.min(1, this.m.frenesi * 1.5) : 0, 1 - Math.exp(-(f ? 12 : 6) * dt)); if (this.fA < 0.02) { if (this.rayos) this.rayos.visible = false; return; }
    if (!this.rayos) { const g = this.rayos = new Graphics(), N = 14; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, b = a + Math.PI / N; g.poly([0, 0, Math.cos(a) * 1500, Math.sin(a) * 1500, Math.cos(b) * 1500, Math.sin(b) * 1500]).fill(RAYOS[(this.m.nivel.region || 1) - 1][i % 4]); } this.fondo.addChild(g); }
    const [x, y] = this.aPantalla(j.x, j.y - 60), g = this.rayos; g.visible = true; g.alpha = this.fA * 0.25; g.rotation = this.t * 0.9; g.position.set(x / this.esc, y / this.esc);
    if (f && !this.festeja) { const C = [0xffe14d, 0xff8ac0, 0xffffff, 0xb6e34a, 0xff9a2e]; this.nCh = (this.nCh || 0) + 1; if (this.nCh % 2) this.chispa('estrella', j.x - j.vx * 0.06 + (Math.random() - 0.5) * 30, j.y - 40 - j.vy * 0.06, { color: C[Math.floor(Math.random() * 5)], vx: -j.vx * 0.12, vy: -j.vy * 0.12, d: 0.55, e0: 1.5, giro: 6 }); this.jug.cont.tint = 0xffffff; this.brillo.visible = true; this.brillo.position.set(j.x, j.y - 50); this.brillo.tint = 0xffffff; this.brillo.alpha = 0.95; this.brillo.scale.set(300 / this.brillo.texture.width); }
  }
  gesto(o, c, j, t) {
    o.g.visible = !c.fuera || c.fuera < 0.001;
    if (c.fuera > 0) { return; }
    const dx = j.x - c.x, dy = j.y - 60 - c.y, d = Math.hypot(dx, dy), nervio = d < 260, panico = this.m.frenesi > 0 && d < 700; if (o.disf.visible === panico) { o.disf.visible = !panico; o.real.visible = panico; }
    const cierra = Math.sin(t * 0.9 + o.f * 3) > (c.torpe ? 0.97 : 0.2) && !nervio;
    o.pup.forEach((p, i) => { const [x, y] = o.ro.ojos[i]; p.position.set(x + (dx / (d + 1)) * 2.4 * o.ro.escala, y + (dy / (d + 1)) * 2.4 * o.ro.escala); p.visible = !cierra; });
    o.ojos.forEach((p) => { p.scale.y = o.ro.escala * 1.15 * (cierra ? 0.15 : nervio ? 1.2 : 1); });
    const boca = panico ? 'boca_grita' : nervio ? 'boca_nervios' : 'boca_disimula'; if (o.nb !== boca) { o.nb = boca; const p = datos['frutas/frutas'].gestos[boca]; o.boca.texture = T['frutas/' + p.img]; o.boca.pivot.set(p.px, p.py); }
    o.sud.visible = nervio; if (nervio) { const u = (t * 1.3) % 1; o.sud.y = o.ro.ojos[1][1] - 8 + u * 22; o.sud.alpha = 1 - u; o.g.rotation = Math.sin(t * 38) * 0.05; }
  }
  dibujarSueltas() {
    const m = this.m, vivos = new Set();
    const pon = (o, x, y, rot, esc) => { let s = this.sueltas.get(o); if (!s) { s = this.frutaSprite(o.fruta); this.cFrutas.addChild(s); const p = datos['frutas/frutas'].items[o.fruta]; s.pivot.set(p.w / 2, p.h / 2); this.sueltas.set(o, s); } vivos.add(o); s.position.set(x, y); s.rotation = rot; s.scale.set(esc); return s; };
    for (const o of m.sueltas) { const s = pon(o, o.x, o.y - 24, o.vx * 0.01 + o.x * 0.02, 0.9); s.alpha = o.vida < 2 ? (Math.sin(this.t * 24) > 0 ? 1 : 0.35) : 1; }
    for (const o of m.cocos) pon(o, o.x, o.y - 26, o.giro, 1).alpha = Math.min(1, o.vida * 3);
    for (const o of this.volando || []) pon(o, o.x, o.y, o.rot, o.esc);
    for (const [o, s] of this.sueltas) if (!vivos.has(o)) { s.destroy(); this.sueltas.delete(o); }
  }
  dibujarGuia(entrada) {
    this.mira = null;
    const g = this.guia, m = this.m, j = m.j; g.clear();
    if (j.estado !== 'colgado' || this.sinGuia || m.frenesi > 0) return;
    const largo = this.op.guiaLarga || m.nivel.region === 1, { p, c, justo } = apuntar(m, entrada || { x: 0 }, largo ? 30 : 16), color = justo && (c || m.nivel.region > 1) ? 0xffe14d : 0xffffff;
    for (let i = 0; i < p.length; i += 4) g.circle(p[i], p[i + 1], (justo ? 8.5 : 6.5) - (i / p.length) * 3).fill({ color, alpha: 0.95 - (i / p.length) * 0.35 }).stroke({ width: 3, color: 0x4a2618, alpha: 0.7 });
    if (m.nivel.ritmo) { const P = m.nivel.ritmo, u = ((m.t + (m.fase || 0) + 0.09) % P) / P, h = j.colg, r = 42 + 70 * (1 - u); g.circle(h.x + h.dx, h.y + h.dy, 42).stroke({ width: 4, color: 0xfff4dc, alpha: 0.6 }).circle(h.x + h.dx, h.y + h.dy, justo ? 50 : r).stroke({ width: justo ? 12 : 6, color: justo ? 0xffe14d : 0xfff4dc, alpha: 0.95 }); } // el aro se cierra y toca justo con el tambor: también se juega sin sonido
    this.miraC = c; this.mira = p.length > 1 ? [p[p.length - 2], p[p.length - 1]] : null; // pegado a una caja no hay camino que mirar
    // Aro sobre la fruta a la que se llega
    if (c && c.clase === 'fruta' && justo) { const r = 40 + Math.sin(this.t * 9) * 4; g.circle(c.x, c.y, r).stroke({ width: 9, color: 0x4a2618, alpha: 0.5 }).circle(c.x, c.y, r).stroke({ width: 5, color }); }
  }
  camara(dt, ya) {
    const m = this.m, j = m.j, c = this.cam, n = m.nivel; let zJ = 1; const J = m.jefe && !m.terminado && m.jefe.vidas > 0 && !(this.ver?.t > 0) && !m.adios ? m.jefe : null; if (J) zJ = Math.max(0.6, Math.min(1, this.vw / (Math.abs(J.x - j.x) + 330), this.vh / (Math.abs(J.y - j.y) + 430))); c.z = lerp(c.z, c.tz * zJ, 1 - Math.exp(-(c.vel || 6) * dt));
    const vw = this.vw / c.z, vh = this.vh / c.z;
    let mx = j.x + j.mira * 50 + j.vx * 0.12, my = j.y - 90 - vh * 0.1 + Math.max(-40, Math.min(150, j.vy * 0.13));
    if (J) mx += Math.max(-1, Math.min(1, (J.x - j.x) / 400)) * vw * 0.22; // el jefe siempre a la vista
    // Al apuntar, la cámara se adelanta hacia donde se va a caer.
    const lz = this.luz2 ||= { x: 0, y: 0, z: 1 }, k3 = 1 - Math.exp(-3.5 * dt), q = this.mira, lx = q ? Math.max(-150, Math.min(150, (q[0] - j.x) * 0.38)) : 0, ly = q ? Math.max(-190, Math.min(120, (q[1] - j.y + 80) * 0.38)) : 0;
    lz.x = lerp(lz.x, lx, k3); lz.y = lerp(lz.y, ly, k3); mx += lz.x; my += lz.y;
    const abajo = this.abajo = lerp(this.abajo || 0, n.objetivo === 'cajas' && j.colg?.fruta === 'coco' && !j.colg.tomado && m.bloques.some((b) => b.fragil && !b.roto && b.y > j.y && b.y < j.y + 420 && Math.abs(b.x + b.w / 2 - j.x) < 130) ? 1 : 0, k3); my += vh * 0.27 * abajo; // que se vea la caja que se va a romper
    my -= (this.franja || 0) / (2 * this.esc * c.z); if (this.festeja) { mx = j.x; my = j.y - 70 + vh * (this.festeja.sube ?? 0.27); }
    const habla = this.habla = lerp(this.habla || 0, m.charla ? 1 : 0, 1 - Math.exp(-5 * dt)); my += vh * 0.16 * habla; // que el cuadro de quien habla no tape al animal
    if (this.ver?.t > 0) { this.ver.t -= dt; mx = this.ver.o.x; my = this.ver.o.y - 120; } // presenta al jefe
    c.x = ya ? mx : lerp(c.x, mx, 1 - Math.exp(-4.2 * dt)); c.y = ya ? my : lerp(c.y, my, 1 - Math.exp(-(j.vy > 500 ? 9 : 5) * dt));
    const lim = (v, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));
    c.x = lim(c.x, n.x0 - 40 + vw / 2, n.x1 + 40 - vw / 2);
    const bajo = (this.piso = lerp(this.piso ?? 0, alturaEn(m.sup[0], Math.max(n.x0, Math.min(n.x1, c.x))) ?? 0, ya ? 1 : 0.1)) + 205 - vh / 2 + vh * 0.16 * habla; if (!this.festeja) c.y = Math.min(bajo, Math.max(n.y0 - 420 + vh / 2 - (this.franja || 0) / (this.esc * c.z), c.y));
    c.golpe = Math.max(0, c.golpe - dt * 3); const k = c.golpe * c.golpe * 14, sx = Math.sin(this.t * 71) * k, sy = Math.cos(this.t * 83) * k;
    const e = this.esc * c.z;
    this.sobre?.scale.set(e); this.sobre?.position.set(this.app.screen.width / 2 - (c.x + sx) * e, this.app.screen.height / 2 - (c.y + sy) * e);
    this.mundo.scale.set(e); this.mundo.position.set(this.app.screen.width / 2 - (c.x + sx) * e, this.app.screen.height / 2 - (c.y + sy) * e);
    for (const f of this.capasF) {
      f.s.tilePosition.x = -c.x * f.factor;
      if (f.n === 'cielo') f.s.y = Math.min(0, (this.vh - f.s.height) * Math.max(0, 1 + c.y / 2600));
      else if (f.factor > 1) { f.s.scale.set(this.esc); f.s.width = this.vw * this.esc + 4; f.s.y = this.app.screen.height / 2 + (300 - 30 - c.y * 1.25 - this.vh * 0.02) * this.esc; f.s.visible = f.s.y < this.app.screen.height; }
      else f.s.y = (f.y === 'abajo' ? this.vh * 0.93 - f.alto : this.vh * f.y) + (-c.y - 200) * f.factor * 1.1;
      if (f.f) { const y = f.s.y + f.alto - 3; f.f.visible = !!f.color && y < this.vh; f.f.position.set(0, y); f.f.width = this.vw + 4; f.f.height = Math.max(1, this.vh - y + 4); f.f.tint = mezcla(f.color, f.s.tint); }
    }
  }
  // De coordenadas del mundo a la pantalla (para botones y flechas)
  aPantalla(x, y) { const e = this.esc * this.cam.z; return [this.app.screen.width / 2 + (x - this.cam.x) * e, this.app.screen.height / 2 + (y - this.cam.y) * e]; }
  destruir() { this.raiz.destroy({ children: true }); }
}
