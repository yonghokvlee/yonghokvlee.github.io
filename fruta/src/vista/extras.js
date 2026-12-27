// Lo que cambia de un árbol a otro: agua, viento, niebla que sube, guardias, rivales, jefes, oscuridad.
import { Container, Sprite, TilingSprite, NineSliceSprite, Graphics, AlphaFilter, Texture, Rectangle } from 'pixi.js';
import { T, datos } from './cargar.js';
import { Marioneta, Vecino } from './rig.js';
import { animarJefe } from './jefes.js';
import { alturaEn, fase, RAYO, CUERDA } from '../motor/mundo.js';
import { donde } from '../fantasma.js';

const lerp = (a, b, t) => a + (b - a) * t, S = Math.sin;
export const COLORES = [0xff4f7a, 0xffc928, 0x36b6e8, 0x6fc94a, 0xb06be0];
export const VECINO = { 1: 'cangrejo', 2: 'cabra', 3: 'nutria', 4: 'murcielago', 5: 'colibri', 6: 'tapir', 7: 'iguana', 8: 'buho' };
export const JEFE = { 2: 'jefe2_brocoli', 3: 'jefe3_cebollas', 4: 'jefe4_remolacha', 5: 'jefe5_berenjena', 6: 'jefe6_chiles', 7: 'jefe7_tren', 8: 'jefe8_repollo' };
const BANDA = [['bigote'], ['lazo', 'lagrimas'], ['chupete', 'flotador']], MUSICOS = [['guitarra', 'gafas'], ['tambor'], ['maraca_i', 'maraca_d']];

// Sombrero sobre la cabeza de una marioneta
export function ponerSombrero(mar, id) {
  mar.sombrero?.destroy(); mar.sombrero = null; const d = datos['sombreros/sombreros'], p = d.piezas[id], c = d.cabezas[mar.id]; if (!p || !c) return;
  const s = new Sprite(T['sombreros/' + p.img]); s.pivot.set(p.px, p.py); s.zIndex = 9; mar.cont.addChild(s); s.pivot0 = s.pivot.clone(); mar.sombrero = s; mar.sombreroEn = c;
}

// Franja de colores que se funden de arriba abajo; `lados` desvanece también los bordes.
const degrada = (ancho, alto, paradas, lados = 0) => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'), d = g.createLinearGradient(0, 0, 0, 256); paradas.forEach(([u, col]) => d.addColorStop(u, col)); g.fillStyle = d; g.fillRect(0, 0, 64, 256);
  if (lados) { g.globalCompositeOperation = 'destination-in'; const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(lados, '#000'); h.addColorStop(1 - lados, '#000'); h.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = h; g.fillRect(0, 0, 64, 256); }
  const s = new Sprite(Texture.from(c)); s.scale.set(ancho / 64, alto / 256); return s;
};
export class Extras {
  constructor(e) {
    this.e = e; const m = (this.m = e.m), n = m.nivel, Z = datos['zonas/zonas'].piezas; this.t = 0; this.zonas = [];
    const cola = (nombre, x, w, y, cont) => { const p = Z[nombre], s = new TilingSprite({ texture: T[`zonas/${nombre}.webp`], width: w, height: p.h - 1 }); s.pivot.y = p.py; s.position.set(x, y); cont.addChild(s); return s; };
    this.cola = cola;
    for (const z of m.zonas) {
      const o = { z, sale: 0 }; this.zonas.push(o);
      if (z.tipo === 'agua') { o.fondo = new Graphics().rect(z.x, z.y + 70, z.w, z.h - 66).fill({ color: 0x2696be, alpha: 0.55 }); e.cCosas.addChildAt(o.fondo, 0); e.cFrente.addChild(new Graphics().rect(z.x, z.y + 70, z.w, z.h - 66).fill({ color: 0x9fe6ff, alpha: 0.1 })); o.s = cola('agua', z.x, z.w, z.y, e.cFrente); o.s.alpha = 0.85; }
      if (z.tipo === 'rio') { e.cSuelo.visible = false; e.cSuelo.y = 0; e.cCosas.visible = false; for (const c of [...e.cTronco.children]) c.visible = false; const h = new Graphics(); [0x2391ba, 0x1e83ae, 0x19749f, 0x15668f, 0x115880].forEach((col, i) => { const y = z.y + 60 + i * 95, P = [z.x, y + 900]; for (let x = z.x; x <= z.x + z.w; x += 60) P.push(x, y + (i ? S(x * 0.006 + i * 1.7) * 13 : 0)); P.push(z.x + z.w, y + 900); h.poly(P).fill({ color: col }); }); e.cFrente.addChild(h); o.s = cola('agua', z.x, z.w, z.y + 6, e.cFrente); o.rio = 1; }
      if (z.tipo === 'burbuja') { o.fondo = degrada(z.w, z.h + 60, [[0, 'rgba(214,248,255,0)'], [0.18, 'rgba(214,248,255,.42)'], [0.85, 'rgba(190,240,255,.5)'], [1, 'rgba(190,240,255,0)']], 0.3); o.fondo.position.set(z.x, z.y - 30); e.cRamitas.addChildAt(o.fondo, 0); }
      if (z.geiser) { const b = new Graphics().ellipse(z.x + z.w / 2, z.y + z.h + 6, z.w * 0.46, 15).fill(0x4a2618).ellipse(z.x + z.w / 2, z.y + z.h + 5, z.w * 0.36, 9).fill(0xff7a3d); e.cCosas.addChild(b); }
      if (z.tipo === 'espina') { e.cCosas.addChild(new Graphics().roundRect(z.x - 9, z.y + z.h - 31, z.w + 18, 37, 17).fill({ color: 0xffe9c2, alpha: 0.9 })); cola('espina', z.x, z.w, z.y + z.h + 4, e.cCosas); } // un filo claro detrás: que la zarza no se pierda contra el tronco
    }
    if (m.marea) {
      const q = m.marea.tipo === 'niebla' ? 'niebla' : m.marea.tipo === 'lava' ? 'lava' : 'agua', w = n.ancho + 1400; this.mar = new Container(); e.cFrente.addChild(this.mar);
      this.mar.addChild(new Graphics().rect(-700, 70, w, n.alto + 2400).fill({ agua: { color: 0x2696be, alpha: 0.8 }, lava: { color: 0xd8321e }, niebla: { color: 0xe2f0f0, alpha: 0.98 } }[q])); if (q === 'lava') { const g = degrada(w, 520, [[0, '#d8331b'], [0.2, '#d8331b'], [0.6, '#b3221c'], [1, '#7d1420']]); g.position.set(-700, 66); this.mar.addChild(g, new Graphics().rect(-700, 580, w, n.alto + 2000).fill(0x7d1420)); const M = new Graphics(); for (let x = -650, i = 0; x < w - 800; x += 170 + Math.random() * 150, i++) { const y = 150 + (i % 3) * 95 + Math.random() * 40, r = 26 + Math.random() * 34; M.ellipse(x, y, r * 1.5, r * 0.42).fill({ color: 0x6a1420, alpha: 0.4 }); } this.mar.addChild(M); } this.marS = cola(q, -700, w, 0, this.mar); this.marQ = q;
    }
    if (n.ambiente.oscuro) {
      this.osc = new Container(); this.osc.filters = [new AlphaFilter({ alpha: 1 })]; this.oscF = new Graphics(); this.osc.addChild(this.oscF); this.luces = []; e.raiz.addChild(this.osc); e.sobre = new Container(); e.raiz.addChild(e.sobre); e.sobre.addChild(e.cTexto); // los letreros no se oscurecen
    }
    if (m.panza !== undefined || n.racha) { this.pan = new Graphics(); (e.sobre || e.cFrente).addChild(this.pan); this.pv = 1; }
    if (m.nube) { this.ray = new Graphics(); this.ray.blendMode = 'add'; this.nub = this.pintarNube(); e.sobre.addChildAt(this.ray, 0); e.sobre.addChild(this.nub); this.nub.visible = false; }
    if (n.rival) { const L = ['jaguar', 'rana', 'capibara', 'coati'], id = n.rival.quien || L.find((a) => a !== m.animal); this.rival = new Marioneta(id); this.rival.raiz.alpha = 0.82; e.cJug.addChildAt(this.rival.raiz, 0); this.rivalN = id; }
    if (m.vigia) { const v = (this.guardia = new Vecino(VECINO[n.region])); this.gC = new Container(); this.gLuz = new Graphics(); this.gC.addChild(this.gLuz, v.raiz); e.raiz.addChild(this.gC); }
    if (m.jefe) this.armarJefe(n.region);
    if (n.ambiente.paraguas) { this.par = new Vecino('paraguas'); this.par.raiz.visible = false; e.cJug.addChildAt(this.par.raiz, 0); }
    if (n.tipo === 'arbol') { this.tuc = new Vecino('tuca_vuelo'); this.tuc.raiz.visible = false; e.cJug.addChildAt(this.tuc.raiz, 0); }
    if (n.viaje) { this.carro = new Vecino(n.viaje.en); this.carro.raiz.sortableChildren = true; if (n.viaje.en === 'teleferico') { this.cable = new Graphics(); e.cJug.addChildAt(this.cable, 0); } if (n.viaje.en === 'vagoneta') { const g = new Graphics(); for (let x = -600; x < n.ancho + 600; x += 58) g.rect(x, 3, 22, 15).fill(0x6a3a22).stroke({ width: 3, color: 0x3a1a10 }); g.rect(-700, -3, n.ancho + 1400, 8).fill(0xb9b0c4).stroke({ width: 3, color: 0x3a1a10 }); e.cCosas.addChild(g); } e.cJug.addChildAt(this.carro.raiz, 0); }
    this.tir = [];
    if (m.torre) { this.torre = new Container(); e.cJug.addChild(this.torre); this.pila = []; this.vuelan = []; for (const s of m.sup) if (s.cesto) { const x = (s.p[0][0] + s.p.at(-1)[0]) / 2, c = e.pieza('canasta', x, (alturaEn(s, x) ?? s.p[0][1]) + 6, 1.35, e.cCosas); s.vista = c; c.e0 = c.scale.x; } }
    if (m.ladrones) this.ladr = m.ladrones.map(() => { const v = verduraViva('pepino'), g = new Graphics(), c = v.raiz.children[0], I = datos['frutas/frutas'].items.pepino, ro = I.rostro; if (ro) { const ox = I.px - I.w / 2, oy = I.py - I.h, a = ro.ojos[0], b = ro.ojos[1]; g.roundRect(Math.min(a[0], b[0]) + ox - 13, Math.min(a[1], b[1]) + oy - 9, Math.abs(a[0] - b[0]) + 26, 18, 9).fill(0x2a1a30); c.addChildAt(g, 1); } const saco = new Container(); saco.addChild(new Graphics().poly([-9, -46, 9, -46, 13, -36, 28, -12, 20, 6, -20, 6, -28, -12, -13, -36]).fill(0xc99a5b).stroke({ width: 5, color: 0x4a2618, join: 'round' }).moveTo(-13, -36).lineTo(13, -36).stroke({ width: 5, color: 0x7a4526 })); saco.position.set(-34, -26); v.raiz.addChildAt(saco, 0); v.raiz.visible = false; e.cJug.addChild(v.raiz); return { v, saco }; });
    if (m.rastro) { this.som = new Marioneta(m.animal); this.som.raiz.visible = false; this.som.cont.tint = 0x7a3fc0; const h = new Sprite(T.luz); h.anchor.set(0.5); h.y = -48; h.scale.set(170 / h.texture.width * 1.4); h.tint = 0xb06aff; h.alpha = 0.7; this.som.raiz.addChildAt(h, 0); e.cJug.addChildAt(this.som.raiz, 0); }
  }
  armarJefe(z) {
    const e = this.e, id = JEFE[z]; this.jefe = []; const sin = (q, l) => l.flat().filter((k) => !q.includes(k));
    if (z === 3) for (const q of BANDA) this.jefe.push(new Vecino(id, { sin: sin(q, BANDA) }));
    else if (z === 6) for (const q of MUSICOS) this.jefe.push(new Vecino(id, { sin: sin(q, MUSICOS) }));
    else this.jefe.push(new Vecino(id));
    for (const v of this.jefe) { e.cJug.addChildAt(v.raiz, 0); }
    // La flecha sale solo cuando se le puede caer encima; el halo lo despega de un fondo oscuro.
    if (z === 4) { this.halo = new Sprite(T.brillo || e.brillo.texture); this.halo.anchor.set(0.5); this.halo.tint = 0xffe2b0; this.halo.scale.set(520 / this.halo.texture.width); e.cJug.addChildAt(this.halo, 0); }
    this.flecha = new Graphics().poly([-17, -40, 17, -40, 17, -12, 36, -12, 0, 26, -36, -12, -17, -12]).fill(0xffd83a).stroke({ width: 8, color: 0x4a2618, join: 'round' }); e.cFrente.addChild(this.flecha);
  }
  // ---- cada cuadro ----
  dibujar(dt) {
    this.t += dt; const { e, m } = this, t = this.t, j = m.j, n = m.nivel, az = Math.random;
    for (const o of this.zonas) {
      const z = o.z, cerca = Math.abs(z.y + z.h / 2 - e.cam.y) < e.vh / 2 + z.h / 2 + 200; if (!cerca) continue;
      if (o.s) o.s.tilePosition.x = t * 34;
      o.sale -= dt; if (o.sale > 0) continue;
      if (z.geiser) { // chorro que sale y se apaga; antes de salir, burbujea
        const k = fase(m, z.pulso), falta = (1 - k) * z.pulso.per; o.sale = 0.03; const x = z.x + 20 + az() * (z.w - 40), y = z.y + z.h;
        if (!z.apagado) { for (let i = 0; i < 2; i++) e.chispa('humo', z.x + 30 + az() * (z.w - 60), y - az() * z.h * 0.75, { color: [0xffffff, 0xffd9a0, 0xffa45c][Math.floor(az() * 3)], vy: -900, vx: (az() - 0.5) * 70, d: 0.38, e0: 1.5 + az(), e1: 2.6, a: 0.5 }); e.chispa('gota', x, y - 20, { color: 0xff8a3d, vy: -900 - az() * 300, vx: (az() - 0.5) * 200, g: 900, d: 0.8, e0: 1 }); }
        else if (falta < 0.9 && az() < 0.6) e.chispa('punto', x, y, { color: 0xffb04a, vy: -120 - az() * 160, g: 500, d: 0.5, e0: 0.9 });
        continue; }
      if (z.tipo === 'viento') { o.sale = 0.1; const arriba = !!z.vy, w = arriba ? z.w : Math.min(z.w, e.vw), y0 = Math.max(z.y, e.cam.y - e.vh * 0.6), y1 = Math.min(z.y + z.h, e.cam.y + e.vh * 0.6); if (y1 > y0) e.chispa('zonas/viento.webp', arriba ? z.x + az() * w : e.cam.x + (az() - 0.5) * e.vw, y0 + az() * (y1 - y0), { vx: arriba ? 0 : (z.vx || 0) * 1.7, vy: arriba ? -620 : 0, rot: arriba ? -1.57 : z.vx < 0 ? Math.PI : 0, d: 0.7, e0: 0.7, e1: 1.1, a: 0.75 }); }
      if (z.tipo === 'burbuja') { o.sale = 0.08; e.chispa('zonas/burbuja.webp', z.x + az() * z.w, z.y + az() * z.h, { vy: -230, vx: (az() - 0.5) * 40, d: 1.1, e0: 0.4 + az() * 0.6, e1: 1.1, a: 0.9 }); }
      if (z.tipo === 'agua') { o.sale = 0.35; e.chispa('zonas/burbuja.webp', z.x + az() * z.w, z.y + z.h * (0.4 + az() * 0.6), { vy: -90, d: 1.1, e0: 0.25, e1: 0.5, a: 0.7 }); }
    }
    if (this.mar) { const q = m.marea; this.mar.y = q.y + S(t * 2) * 5; this.marS.tilePosition.x = t * (this.marQ === 'niebla' ? 22 : 45); if (this.marQ === 'lava' && az() < dt * 14) e.chispa('punto', e.cam.x + (az() - 0.5) * e.vw, q.y + 6, { color: 0xffc04a, vy: -240 - az() * 220, g: 500, d: 0.9, e0: 0.9 }); }
    if (this.rival) this.moverRival(dt); if (this.fan) this.moverFantasma(dt);
    if (this.guardia) this.moverGuardia(dt);
    if (this.jefe) this.moverJefe(dt, t);
    if (this.par) { const v = this.par; v.raiz.visible = !!j.plana; if (j.plana) { v.raiz.position.set(j.x, j.y - 40 + (v.r.asiento ? 0 : 0)); v.raiz.rotation = -j.vx * 0.0004; v.aplicar(); } }
    if (this.tuc) { const v = this.tuc, va = !!j.viaje?.tuca; this.tq = lerp(this.tq || 0, va ? 1 : 0, 1 - Math.exp((va ? -14 : -3) * dt)); v.raiz.visible = this.tq > 0.03; if (va) this.td = [j.x, j.y, j.mira]; if (v.raiz.visible) { const [x, y, d] = this.td; for (const k of ['ala_cerca', 'ala_lejos']) if (v.p[k]) v.p[k].rot = S(t * 26) * 0.7; v.raiz.position.set(x + (va ? 0 : d * (1 - this.tq) * 700), y + (va ? 14 : -(1 - this.tq) * 500)); v.raiz.scale.set(d * 0.95, 0.95); v.aplicar(); } }
    if (this.carro) this.moverCarro(dt, t);
    this.dibujarTiros();
    if (this.torre) this.dibujarTorre(dt, t); if (this.ladr) this.dibujarLadrones(dt, t); if (this.som) this.dibujarSombra(dt, t);
    if (this.pan) this.dibujarPanza(dt); if (this.ray) this.dibujarNube(dt);
    if (m.pin && m.pin.est !== 'fin') this.dibujarPinata(dt); else if (this.pi) { this.pi.destroy({ children: true }); this.pi = null; }
    if (this.osc) this.dibujarNoche(t);
  }
  // Tuca, la cuerda y la piñata; después, los dulces que caen girando.
  dibujarPinata(dt) {
    const { m, e } = this, p = m.pin, t = this.t;
    if (!this.pi) {
      const c = (this.pi = new Container()), v = (c.tuca = new Vecino('tuca_vuelo')), g = (c.cuerda = new Graphics()), q = datos['pinata/pinata'][['estrella', 'burro', 'pez'][p.forma]], s = (c.s = new Sprite(T['pinata/' + q.img])); s.anchor.set(q.px / q.w, q.py / q.h); c.tam = 205 / Math.max(s.texture.width, s.texture.height); c.lado = p.dir; c.alza = q.py / q.h * 0.6; c.dulces = []; c.addChild(g, s, v.raiz); (this.osc ? e.cFrente : e.cJug).addChildAt(c, 0); v.raiz.scale.set(0.95 * p.dir, 0.95);
    }
    const c = this.pi, v = c.tuca, cansada = p.golpes ? S(t * 40) * Math.max(0, 0.5 - (m.t - p.tG)) * 14 : 0, tx = p.x + cansada, ty = p.y + S(t * 5) * 7; for (const k of ['ala_cerca', 'ala_lejos']) if (v.p[k]) v.p[k].rot = S(t * 24) * 0.7; v.raiz.position.set(tx, ty + 40); v.aplicar();
    const viva = p.est !== 'rota', u = p.tG ? Math.min(1, (m.t - p.tG) / 0.35) : 1, k = 1 + S(u * Math.PI) * 0.28; c.s.visible = viva; c.cuerda.clear();
    if (viva) { const X = p.cx, Y = p.cy - 70; c.s.position.set(X, Y); c.s.rotation = p.ang * 1.4; c.s.scale.set(c.tam * k * c.lado, c.tam * (2 - k)); c.cuerda.moveTo(tx, ty + 6).quadraticCurveTo((tx + X) / 2 + p.va * 3, (ty + Y) / 2, X, Y).stroke({ width: 9, color: 0x4a2618, cap: 'round' }).moveTo(tx, ty + 6).quadraticCurveTo((tx + X) / 2 + p.va * 3, (ty + Y) / 2, X, Y).stroke({ width: 4, color: 0xf2d9a0, cap: 'round' }); if (p.golpes && Math.random() < dt * 9 * p.golpes) e.chispa('papelito', X + (Math.random() - 0.5) * 90, Y + 60, { color: COLORES[Math.floor(Math.random() * 5)], g: 300, vx: (Math.random() - 0.5) * 120, d: 1, giro: 8, e1: 0.8 }); }
    for (const q of p.dulces) { let s = c.dulces[q.i]; if (!s) { s = c.dulces[q.i] = new Sprite(T[`pinata/dulce${(q.i % 4) + 1}.webp`]); s.anchor.set(0.5); s.tam = 58 / Math.max(s.texture.width, s.texture.height); c.addChild(s); } s.position.set(q.x, q.y); s.rotation = S(t * 3 + q.i) * 0.6; const f = Math.min(1, q.t * 5) * (q.t > 6.5 ? 0.6 + 0.4 * S(q.t * 18) : 1); s.scale.set(s.tam * f); s.vivo = t; }
    for (const s of c.dulces) if (s) s.visible = s.vivo === t;
  }
  ponerFantasma(f) { const q = (this.fan = new Marioneta(f.a)); this.fanD = f; q.raiz.alpha = 0.42; q.raiz.tint = 0xbfe8ff; this.e.cJug.addChildAt(q.raiz, 0); }
  moverFantasma(dt) {
    const q = this.fan, p = donde(this.fanD, this.m.t), vx = (p.x - (this.fx ?? p.x)) / (dt || 1), vy = (p.y - (this.fy ?? p.y)) / (dt || 1); this.fx = p.x; this.fy = p.y; if (Math.abs(vx) > 30) this.fd = Math.sign(vx);
    q.animar(dt, { estado: p.estado, vx, vy, quieto: 0, reaccion: p.fin ? 'fiesta' : null, tr: this.t, dr: 1e9 }); q.raiz.position.set(p.x, p.y); q.raiz.scale.x = this.fd || 1; q.raiz.alpha = Math.min(0.42, Math.hypot(p.x - this.m.j.x, p.y - this.m.j.y) / 260); // encima de uno mismo no estorba
  }
  moverRival(dt) {
    const { m } = this, r = m.nivel.rival, k = Math.min(r.p.length / 3 - 1.001, (m.t * (r.v || 1) * 120) / 15), i = Math.floor(k), u = k - i, p = r.p, x = lerp(p[i * 3], p[i * 3 + 3] ?? p[i * 3], u), y = lerp(p[i * 3 + 1], p[i * 3 + 4] ?? p[i * 3 + 1], u), q = this.rival, vx = (x - (this.rx ?? x)) / (dt || 1), vy = (y - (this.ry ?? y)) / (dt || 1);
    this.rx = x; this.ry = y; const est = ['aire', 'suelo', 'colgado'][p[i * 3 + 2]], fin = k >= r.p.length / 3 - 1.1; if (Math.abs(vx) > 30) this.rd = Math.sign(vx);
    q.animar(dt, { estado: est, vx, vy, quieto: 0, reaccion: fin ? 'fiesta' : null, tr: this.t, dr: 1e9 }); q.raiz.position.set(x, y); q.raiz.scale.x = this.rd || 1;
  }
  // La panza, o lo que aguanta la cadena: un aro junto a la cabeza que se vacía; al final se pone rojo y tiembla.
  dibujarPanza(dt) {
    const { m, e } = this, j = m.j, g = this.pan, ca = m.panza === undefined, val = ca ? Math.max(0, m.racha ?? 1) : m.panza; g.visible = !m.terminado && !m.fallo && !(ca && !m.combo); if (!g.visible) return; this.pv = lerp(this.pv, val, 1 - Math.exp(-14 * dt));
    const mal = val < (ca ? 0.45 : 0.32), u = Math.max(0.01, Math.min(1, this.pv)), a0 = -Math.PI / 2, k = mal ? 1.2 + S(this.t * 16) * 0.13 : 1, col = mal ? 0xff4a2a : u < 0.6 ? 0xffc928 : 0x7fd64a, [x, y] = e.aPantalla ? [j.x - j.mira * 74, j.y - 132] : [0, 0];
    this.gx = lerp(this.gx ?? x, x, 1 - Math.exp(-18 * dt)); g.position.set(this.gx + (mal ? S(this.t * 43) * 2.5 : 0), y); g.scale.set(k);
    g.clear().circle(0, 0, 34).fill(0x4a2618).circle(0, 0, 28.5).fill(0xfff4dc).moveTo(0, 0).arc(0, 0, 28.5, a0, a0 + u * Math.PI * 2).lineTo(0, 0).fill(col).circle(0, 0, 18).fill(0xfff4dc);
    if (m.antojo !== this.anV) { this.anV = m.antojo; this.anS?.destroy(); this.anS = null; if (m.antojo) { const s = (this.anS = e.frutaSprite(m.antojo)); s.scale.set(0.36); s.pivot.y += 30; g.addChild(s); this.anT = this.t; } } // lo que se le antoja
    if (this.anS) { const q = this.t - this.anT; this.anS.scale.set(0.36 * (q < 0.4 ? 1 + S((q / 0.4) * Math.PI) * 0.8 : 1)); return; }
    if (ca) { // el collar: una cuenta por fruta enlazada, alrededor del aro
      const N = m.nivel.racha[Math.min(m.collares, m.nivel.racha.length - 1)], C = [0xff5a4a, 0xffc928, 0x7fd64a, 0x5cc4c0, 0xff8ac0]; for (let i = 0; i < N; i++) { const a = a0 + (i / N) * Math.PI * 2, si = i < m.combo; g.circle(Math.cos(a) * 46, Math.sin(a) * 46, si ? 8 : 5).fill(si ? C[i % 5] : { color: 0xfff4dc, alpha: 0.55 }); if (si) g.stroke({ width: 3, color: 0x4a2618 }); }
      for (let i = 0; i < 5; i++) { const a = 0.35 + i * 0.61; g.circle(Math.cos(a) * 10, Math.sin(a) * 9 - 3, 3.6).fill([0xff5a4a, 0xffc928, 0x7fd64a, 0x5cc4c0, 0xff8ac0][i]); } return; }
    g.moveTo(-4.500, -3).lineTo(-4.500, 6).moveTo(-7, -6).lineTo(-7, -3).lineTo(-2, -3).lineTo(-2, -6).moveTo(4.500, 6).lineTo(4.500, -6).stroke({ width: 2.4, color: 0x4a2618, cap: 'round', join: 'round' }); // tenedor y cuchillo
  }
  pintarNube() {
    const c = new Container(), g = new Graphics(), B = [[-62, 6, 30], [-28, -14, 38], [18, -18, 42], [58, 4, 32], [0, 14, 40]]; for (const [x, y, r] of B) g.circle(x, y, r + 5); g.fill(0x2a1a4a); for (const [x, y, r] of B) g.circle(x, y, r); g.fill(0x8f86c8); for (const [x, y, r] of B.slice(0, 4)) g.circle(x - 4, y - 6, r * 0.7); g.fill(0xb4acdf);
    const f = new Graphics().ellipse(-20, 4, 6, 9).ellipse(24, 4, 6, 9).fill(0x2a1a4a).circle(-18, 1, 2.2).circle(26, 1, 2.2).fill(0xffffff).moveTo(-36, -13).lineTo(-12, -5).moveTo(40, -13).lineTo(16, -5).stroke({ width: 5, color: 0x2a1a4a, cap: 'round' }).moveTo(-8, 24).quadraticCurveTo(2, 15, 12, 24).stroke({ width: 4, color: 0x2a1a4a, cap: 'round' }); c.addChild(g, f); return c;
  }
  // La nube apunta con una columna de luz que se cierra; luego cae el rayo y se ve todo el árbol.
  dibujarNube(dt) {
    const { m, e } = this, q = m.nube, g = this.ray, y0 = e.cam.y - e.vh * 0.5, y1 = e.cam.y + e.vh * 0.6; g.clear(); this.nx = lerp(this.nx ?? m.j.x, q.marca || q.cae > 0 ? q.x : m.j.x, 1 - Math.exp(-(q.marca ? 16 : 1.6) * dt)); this.ny = lerp(this.ny ?? 0, q.marca || q.cae > 0.3 ? 1 : 0, 1 - Math.exp(-7 * dt));
    this.nub.visible = this.ny > 0.02; this.nub.position.set(this.nx + (q.marca ? S(this.t * 38) * 3 : 0), y0 + e.vh * (this.ny * 0.235 - 0.04)); const yn = this.nub.y + 40;
    const X = q.x2 === undefined ? [q.x] : [q.x, q.x2];
    if (q.marca) for (const qx of X) { const u = Math.min(1, (q.t - (m.nivel.tormenta - RAYO.avisa)) / RAYO.avisa), w = RAYO.ancho, p = 0.16 + 0.1 * S(this.t * (14 + u * 22)); g.rect(qx - w, yn, w * 2, y1 - yn).fill({ color: 0xffe14d, alpha: p * 0.55 }); for (const s of [-1, 1]) g.rect(qx + s * w - 2.5, yn, 5, y1 - yn).fill({ color: 0xfff0a0, alpha: 0.75 }); const c = w * (1 - Math.max(0, u)); g.rect(qx - c, yn, c * 2, y1 - yn).fill({ color: 0xffa02a, alpha: 0.12 }); }
    if (q.cae > 0.55) { // el rayo, uno por columna
      this.zig ||= X.map((x) => { const l = [[x, yn]]; for (let y = yn; y < y1; y += 70) l.push([x + (Math.random() - 0.5) * 110, y + 50]); return l; }); const a = (q.cae - 0.55) / 0.45;
      for (const l of this.zig) for (const [w, c] of [[46, 0x8f7fff], [20, 0xffe98a], [8, 0xffffff]]) { g.moveTo(...l[0]); for (const p of l.slice(1)) g.lineTo(...p); g.stroke({ width: w * a, color: c, alpha: w > 40 ? 0.45 * a : a, join: 'round' }); }
    } else this.zig = null;
  }
  // El guardia asoma arriba; cuando abre los ojos, todo se tiñe y hay que colgar quieto.
  moverGuardia(dt) {
    const { e, m } = this, v = m.vigia, g = this.gC, k = e.esc; this.gA = lerp(this.gA || 0, v.mira ? 1 : v.aviso ? 0.45 : 0, 1 - Math.exp(-12 * dt));
    g.scale.set(k * 1.5); g.position.set(e.app.screen.width / 2, (70 + this.gA * 62) * k + 40); this.guardia.cara2(v.mira ? 'guau' : v.aviso ? 'normal' : 'dormido'); this.guardia.mover(dt, { fija: 1 });
    this.guardia.raiz.rotation = v.aviso ? S(this.t * 40) * 0.05 : 0;
    this.gLuz.clear(); if (v.mira) this.gLuz.poly([-30, -60, 30, -60, 420, 1100, -420, 1100]).fill({ color: 0xffe36a, alpha: 0.24 });
  }
  moverJefe(dt, t) {
    const { e, m } = this, q = m.jefe, z = m.nivel.region, vs = this.jefe, vivo = Math.max(0, q.vidas), esc = q.esc || 1.5;
    this.flecha.visible = !q.oculto && q.vidas > 0 && !(q.guardia > 0) && !(q.golpe > 0); this.flecha.position.set(q.x, q.y - q.alto - 62 + S(t * 7) * 12); if (this.halo) { this.halo.position.set(q.x, q.y - q.alto * 0.5); this.halo.alpha = q.vidas > 0 ? 0.5 : 0; }
    vs.forEach((v, i) => {
      const juntos = vs.length > 1, mio = !juntos || i === Math.min(2, Math.floor((q.vidas0 - vivo) / 2)); v.raiz.visible = !(juntos && i < Math.floor((q.vidas0 - vivo) / 2)) && !(q.vidas <= 0 && q.golpe <= 0.2);
      const x = mio ? q.x : q.cx + (i - 1) * 300, y = mio ? q.y : (alturaEn(m.sup[0], q.cx + (i - 1) * 300) ?? q.cy);
      v.raiz.position.set(x, y); { const k = esc * (mio ? 1 : 0.72); v.raiz.scale.set(k * (m.j.x < x || z === 2 || z === 8 ? 1 : -1), k); }
      v.raiz.alpha = q.oculto ? 0.12 : 1; v.raiz.tint = mio && q.guardia > 0 && q.golpe <= 0 ? (S(t * 18) > 0 ? 0xff9a80 : 0xffd0b8) : mio ? 0xffffff : 0x8f7f9c; if (mio && q.mareo && Math.random() < dt * 9) e.chispa('estrella', x + S(t * 6) * 70, y - q.alto - 10 + Math.cos(t * 6) * 14, { color: 0xffe14d, vy: -30, d: 0.5, e0: 0.9, giro: 5 }); if (mio && q.guardia > 0 && q.golpe <= 0 && Math.random() < dt * 8) e.chispa('humo', x + (Math.random() - 0.5) * 80, y - q.alto, { color: 0xffffff, vy: -170, d: 0.5, e0: 0.5, e1: 1, a: 0.8 }); v.t += dt;
      const f = m.j.x < x || z === 2 || z === 8 ? 1 : -1, r = m.nivel.ritmo, pulso = r ? Math.max(0, 1 - ((m.t + (m.fase || 0)) % r) / 0.3) : 0;
      animarJefe(v, q, { dt, t, i, z, mio, f, hacia: Math.sign(m.j.x - x) || 1, pulso, abierto: Math.floor((q.vidas0 - vivo) / 2) });
      if (z === 2) { if (v.p.parche) v.p.parche.s.visible = vivo < 4; if (v.p.parche_2) v.p.parche_2.s.visible = vivo < 2; }
      v.aplicar([Math.sign(m.j.x - x) * (m.j.x < x || z === 2 || z === 8 ? 1 : -1), S(t) * 0.4]);
    });
  }
  moverCarro(dt, t) {
    const v = this.carro, j = this.m.j, a = v.r.asiento, c = v.p.cuerpo, cy = c.p.y; v.t += dt; const incl = j.estado === 'suelo' ? S(t * 8) * 0.03 : Math.max(-0.35, Math.min(0.35, j.vy * 0.0005)); this.inc = lerp(this.inc || 0, incl, 0.2);
    if (v.id === 'vagoneta') { v.raiz.scale.set(1.5); const p = v.raiz.parent; if (p.children.at(-1) !== v.raiz) p.setChildIndex(v.raiz, p.children.length - 1); } // se viaja metido en la vagoneta
    v.raiz.position.set(j.x, j.y); v.raiz.rotation = this.inc; for (const k in v.p) if (k.startsWith('rueda')) v.p[k].rot += dt * 9; if (v.id === 'sandia') c.rot += dt * 6;
    for (const k of ['ala_cerca', 'ala_lejos']) if (v.p[k]) v.p[k].rot = j.vy < 0 ? S(t * 26) * 0.7 : S(t * 5) * 0.2; if (v.p.fuego) { v.p.fuego.sx = 0.8 + S(t * 40) * 0.25; if (Math.random() < dt * 20) this.e.chispa('humo', j.x - 70, j.y - 30, { color: 0xffe0b0, vx: -160, d: 0.5, e0: 0.5, e1: 1 }); }
    if (this.cable) { this.cable.clear(); const top = j.y - 150; this.cable.moveTo(j.x - 900, top - 90).quadraticCurveTo(j.x - 300, top, j.x, top).quadraticCurveTo(j.x + 300, top, j.x + 900, top - 90).stroke({ width: 6, color: 0x4a2618 }); }
    v.aplicar(); this.asiento = [a.x, cy + a.y - (v.id === 'vagoneta' ? 38 : 0)];
  }
  // La torre se bambolea: cada fruta sigue a la de abajo con un poco de retraso.
  dibujarTorre(dt, t) {
    const { m, e } = this, T = m.torre, P = this.pila, j = m.j; while (P.length > T.length) { P.pop().destroy(); }
    while (P.length < T.length) { const s = e.frutaSprite(T[P.length].fruta); const q = datos['frutas/frutas'].items[T[P.length].fruta]; s.pivot.set(q.w / 2, q.h); s.e = Math.min(0.62, 44 / q.h); s.k = 1.7; s.alto = q.h * s.e * 0.74; s.dx = 0; this.torre.addChild(s); P.push(s); }
    let y = j.y - (j.estado === 'colgado' ? 92 : 96), x = j.x; const f = -j.vx * 0.016; P.forEach((s, i) => { s.dx = lerp(s.dx, (f + S(t * 4 + i * 0.6) * 0.9) * Math.min(6, i + 1) * 0.55, 1 - Math.exp(-(11 - Math.min(8, i)) * dt)); x += s.dx * 0.42; s.k = lerp(s.k, 1, 1 - Math.exp(-12 * dt)); s.position.set(x, y); s.scale.set(s.e * s.k); s.rotation = s.dx * 0.02; y -= s.alto; });
    for (const s of m.sup) if (s.vista) { const cerca = T.length && Math.abs(j.y - s.p[0][1]) < 700; s.vista.golpe = Math.max(0, (s.vista.golpe || 0) - dt * 5); s.vista.scale.set(s.vista.e0 * (1 + s.vista.golpe * 0.16 + (cerca ? Math.max(0, S(t * 5)) * 0.06 : 0)), s.vista.e0 * (1 - s.vista.golpe * 0.12 + (cerca ? Math.max(0, S(t * 5)) * 0.06 : 0))); }
    for (let i = this.vuelan.length - 1; i >= 0; i--) { const o = this.vuelan[i]; o.u += dt * 4.5; if (o.u >= 1) { o.s.destroy(); this.vuelan.splice(i, 1); o.c.golpe = 1; continue; } o.s.position.set(lerp(o.x, o.c.x, o.u), lerp(o.y, o.c.y - 50, o.u) - S(o.u * Math.PI) * 110); o.s.rotation += dt * 9; }
  }
  alCesto(v) { const s = this.e.frutaSprite(v.fruta); s.scale.set(0.6); this.e.cFx.addChild(s); this.vuelan.push({ s, x: v.x, y: v.y - 120, u: 0, c: v.s.vista }); }
  dibujarLadrones(dt, t) {
    this.m.ladrones.forEach((l, i) => { const { v, saco } = this.ladr[i], r = v.raiz; r.visible = l.est !== 'fuera'; if (!r.visible) return; r.scale.set(1.2); const apuro = l.est === 'cuelga' && l.t < 1.1 && !l.c?.tomado; v.bailar(l.est === 'cuelga' ? (apuro ? t * 26 : t * 3) : 0); r.position.set(l.x, l.y + 108); r.rotation = l.est === 'cae' ? t * 9 : l.est === 'vuela' ? S(t * 9) * 0.15 : 0; saco.scale.set(0.7 + l.saco.length * 0.22); if (apuro && Math.random() < dt * 9) this.e.chispa('hojita', l.x, l.y - 10, { color: 0x7ccb4a, vy: -60, g: 500, d: 0.6, e0: 0.8 }); });
  }
  dibujarSombra(dt, t) {
    const s = this.m.sombra, q = this.som; q.raiz.visible = !!s; if (!s) return; q.animar(dt, { estado: s.est, vx: s.vx, vy: s.vy, quieto: 0, reaccion: null, tr: t, dr: 1e9 }); q.raiz.position.set(s.x, s.y); q.raiz.scale.x = s.mira || 1; const d = Math.hypot(s.x - this.m.j.x, s.y - this.m.j.y); q.raiz.alpha = d < 260 ? 0.95 : 0.74; if (Math.random() < dt * 16) this.e.chispa('humo', s.x + (Math.random() - 0.5) * 40, s.y - 40 - Math.random() * 40, { color: 0x4a2470, vy: -60, d: 0.6, e0: 0.7, e1: 1.3, a: 0.6 });
  }
  dibujarTiros() {
    const { m, e } = this; m.tiros.forEach((o, i) => {
      let s = this.tir[i]; if (!s) { s = this.tir[i] = new Container(); e.cFrutas.addChild(s); }
      if (s.tipo !== o.tipo) { s.removeChildren().forEach((c) => c.destroy()); s.tipo = o.tipo; const x = { mancha: 'jefe4_remolacha/mancha.webp', hoja: 'jefe5_berenjena/estrella_hoja.webp', nota: 'jefe6_chiles/nota.webp' }[o.tipo]; if (o.tipo === 'mancha') s.addChild(new Graphics().circle(0, 0, 44).fill({ color: 0xfff1f6, alpha: 0.35 }).circle(0, 0, 32).fill({ color: 0xfff1f6, alpha: 0.75 })); const q = x ? new Sprite(T[x]) : e.frutaSprite(o.tipo); if (x) q.anchor.set(0.5); else q.pivot.y += 24; q.scale.set(o.tipo === 'hoja' ? 1.6 : 1.1); if (o.tipo === 'hoja') s.addChild(new Graphics().circle(0, 0, 34).fill({ color: 0xfff1a0, alpha: 0.55 })); s.addChild(q); }
      s.visible = true; s.position.set(o.x, o.y); s.rotation = o.rueda ? o.x / 34 : o.g < 800 ? S(this.t * 3 + i) * 0.4 : this.t * 7;
    }); for (let i = m.tiros.length; i < this.tir.length; i++) this.tir[i].visible = false;
  }
  dibujarNoche(t) {
    const { e, m } = this, w = e.app.screen.width, h = e.app.screen.height, R = m.nivel.ambiente.oscuro * (m.j.luz > 0 ? 1.8 : 1) * (1 + S(t * 3) * 0.02); this.r = lerp(this.r || R, R, 0.08);
    this.oscF.clear().rect(0, 0, w, h).fill({ color: 0x1a1140, alpha: m.nube ? 0.58 * (1 - Math.min(1, m.nube.cae * 1.6) * 0.9) : 0.8 }); const puntos = [[m.j.x, m.j.y - 55, this.r, 1], ...m.luces.map((l) => [l.x, l.y, 230, Math.min(1, l.t)])]; let i = 0;
    for (const c of m.colg) if (c.fruta === 'pitaya' && !c.tomado) puntos.push([c.x, c.y + 10, 110, 0.8]); for (const c of m.colg) if (c.dorada && !c.tomado) puntos.push([c.x, c.y + 10, 90, 0.7]);
    const cerca = m.colg.filter((c) => c.clase === 'fruta' && !c.tomado && !c.dorada && c.fruta !== 'pitaya' && Math.hypot(c.x - m.j.x, c.y - m.j.y) < 760).sort((a, b) => Math.hypot(a.x - m.j.x, a.y - m.j.y) - Math.hypot(b.x - m.j.x, b.y - m.j.y)).slice(0, 4); if (m.nube) for (const c of m.colg) if (c.clase === 'verdura' && !c.fuera && Math.hypot(c.x - m.j.x, c.y - m.j.y) < 620) puntos.push([c.x, c.y + 12, 85, 0.6]); for (const c of cerca) puntos.push([c.x, c.y + 12, m.nube ? 105 : 80, m.nube ? 0.85 : 0.5]); // las cuatro más cercanas se insinúan
    if (m.jefe && !m.jefe.oculto) puntos.push([m.jefe.x, m.jefe.y - m.jefe.alto * 0.5, 190, 0.85]);
    for (const [x, y, r, a] of puntos) { const [px, py] = e.aPantalla(x, y); if (px < -200 || px > w + 200 || py < -200 || py > h + 200) continue; let s = this.luces[i]; if (!s) { s = this.luces[i] = new Sprite(T.luz); s.anchor.set(0.5); s.blendMode = 'erase'; this.osc.addChild(s); } s.visible = true; s.position.set(px, py); s.scale.set((r * 2.5 * e.esc) / 128); s.alpha = a; i++; }
    for (; i < this.luces.length; i++) this.luces[i].visible = false;
  }
}
export function caja(nombre, w, h) { const p = datos['bloques/bloques'].piezas[nombre], b = p.borde; return new NineSliceSprite({ texture: T[`bloques/${nombre}.webp`], leftWidth: b, rightWidth: b, topHeight: b, bottomHeight: b, width: w, height: h }); }

// Una verdura suelta, con cara, que baila: para los clubes y la fiesta.
export function verduraViva(cual) {
  const I = datos['frutas/frutas'], G = I.gestos, raiz = new Container(), p = I.items[cual], ro = p.rostro, c = new Container(), s = new Sprite(T['frutas/' + p.img]); s.position.set(-p.w / 2, -p.h); raiz.addChild(c); c.addChild(s); c.scale.set(1.6);
  const pon = (k, x, y) => { const q = G[k], t = new Sprite(T['frutas/' + q.img]); t.pivot.set(q.px, q.py); t.position.set(x + p.px - p.w / 2, y + p.py - p.h); t.scale.set(ro.escala * 1.15); c.addChild(t); };
  if (ro) { ro.ojos.forEach((o) => pon('ojo', ...o)); ro.ojos.forEach((o) => pon('pupila', ...o)); pon(G.boca_contenta ? 'boca_contenta' : 'boca_disimula', ...ro.boca); }
  return { raiz, mover: () => {}, aplicar: () => {}, bailar: (t) => { c.y = -Math.abs(S(t)) * 22; c.rotation = S(t) * 0.22; c.scale.y = 1.6 * (1 + Math.cos(t * 2) * 0.06); } };
}
