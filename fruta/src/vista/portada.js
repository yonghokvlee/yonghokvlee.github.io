// Escenas cortas sin reglas: la portada, el cuarto del pepino y la elección de animal.
import { Container, Sprite, TilingSprite, Text, Graphics } from 'pixi.js';
import { T, datos, cargarAnimal, cargarFondo, cargarInicio, cargarFinal } from './cargar.js';
import { Cinta } from './malla.js';
import { Marioneta, Vecino } from './rig.js';
import { verduraViva } from './extras.js';
import { son } from '../sonido.js';
import { L } from '../textos.js';

const S = Math.sin;
class Base {
  constructor(app) { this.app = app; this.raiz = new Container(); app.stage.addChildAt(this.raiz, 0); this.t = 0; this.f = (k) => { const dt = Math.min(0.05, k.deltaMS / 1000); this.t += dt; this.cuadro(dt); }; app.ticker.add(this.f); this.r = () => this.medir(); app.renderer.on('resize', this.r); }
  medir() { const w = this.app.screen.width, h = this.app.screen.height; this.e = w / 440 * (w > h ? 0.55 : 1); this.e = Math.min(this.e, h / 700); if (w <= h) this.e = Math.max(w / 440, h / 1000) * 0.98; this.vw = w / this.e; this.vh = h / this.e; this.raiz.scale.set(this.e); }
  destruir() { this.app.ticker.remove(this.f); this.app.renderer.off('resize', this.r); this.raiz.destroy({ children: true }); }
  fondo(n = 1) { this.capas = []; const k = [['cielo', 0], ['mar', 0.42], ['selva', 0.36]]; for (const [c, y] of k) { const t = T[`fondo${n}/${c}.webp`], s = new TilingSprite({ texture: t, width: 2000, height: t.height }); s.tilePosition.x = -340; this.raiz.addChild(s); this.capas.push([s, y, c]); } }
  ponFondo() { for (const [s, y, c] of this.capas) { s.y = this.vh * y; if (c === 'cielo') { const k = Math.max(1, this.vh / 1024); s.height = 1024 * k; s.tileScale.set(k); } } }
}

// Portada: el animal colgado de un banano; al lado, un pepino que disimula mal.
export class Portada extends Base {
  static async abrir(app, animal) { await Promise.all([cargarAnimal(animal), cargarFondo(1)]); return new Portada(app, animal); }
  constructor(app, animal) {
    super(app); this.fondo(); const A = datos['arbol/arbol'].piezas, p = (n, x, y, e, c = this.raiz, esp) => { const q = A[n], s = new Sprite(T['arbol/' + q.img]); s.pivot.set(q.px, q.py); s.position.set(x, y); s.scale.set(esp ? -e : e, e); c.addChild(s); return s; };
    this.esc = new Container(); this.raiz.addChild(this.esc);
    this.rama = new Cinta(T['arbol/rama.webp'], 16, { alReves: false }); this.rama2 = new Cinta(T['arbol/rama.webp'], 10, {}); this.esc.addChild(this.rama2.malla, this.rama.malla);
    const tr = new TilingSprite({ texture: T['arbol/tronco.webp'], width: 160, height: 1500 }); tr.position.set(-300, -900); this.esc.addChild(tr);
    [['hojas6', -150, -150, 1.3], ['hojas3', -190, -60, 1.1], ['hojas5', -215, 130, 1]].forEach((h) => p(...h, this.esc)); this.punta = p('hojas2', 0, 0, 1.15, this.esc); this.media = p('hojas1', 0, 0, 0.7, this.esc);
    const F = datos['frutas/frutas'].items, fr = (n) => { const s = new Sprite(T['frutas/' + F[n].img]); s.pivot.set(F[n].px, F[n].py); this.esc.addChild(s); return s; };
    this.ban = fr('banana'); this.ban.scale.set(1.75); this.mar = new Marioneta(animal); this.mar.raiz.scale.set(1.75); this.esc.addChild(this.mar.raiz);
    this.pep = new Container(); this.esc.addChild(this.pep); const d = new Sprite(T['frutas/pepino_disfraz.webp']), pi = F.pepino_disfraz; d.pivot.set(pi.px, pi.py); this.pep.addChild(d); this.pep.scale.set(1.9);
    const G = datos['frutas/frutas'].gestos, pon = (k, x, y) => { const q = G[k], s = new Sprite(T['frutas/' + q.img]); s.pivot.set(q.px, q.py); s.position.set(x, y); s.scale.set(pi.rostro.escala * 1.2); this.pep.addChild(s); return s; };
    pi.rostro.ojos.forEach((o) => pon('ojo', ...o)); this.pup = pi.rostro.ojos.map((o) => pon('pupila', ...o)); pon('boca_disimula', ...pi.rostro.boca); this.sud = pon('sudor', 12, 8); this.ro = pi.rostro;
    this.pie = new Container(); this.raiz.addChild(this.pie); const c = T['fondo1/cerca_abajo.webp']; this.cer = new TilingSprite({ texture: c, width: 2000, height: c.height }); this.pie.addChild(this.cer);
    this.medir();
  }
  medir() { super.medir(); this.ponFondo(); this.esc.position.set(this.vw * 0.5, this.vh * 0.36); this.esc.scale.set(Math.min(1.1, this.vh / 820)); this.cer.y = this.vh - 105; this.cer.tilePosition.x = -100; }
  cuadro(dt) {
    const t = this.t, b = S(t * 2.6) * 13, p = [], q = []; for (let i = 0; i < 16; i++) { const u = i / 15; p.push(-260 + u * 520, -20 - 78 * S(u * 2.2) + (b + 60) * u * u); } this.rama.poner(p, (u) => 15 * (1 - u * 0.65), (u) => 15 * (1 - u * 0.65));
    const en = (u) => { const k = u * 15, i = Math.min(14, Math.floor(k)), f = k - i; return [p[i * 2] + (p[i * 2 + 2] - p[i * 2]) * f, p[i * 2 + 1] + (p[i * 2 + 3] - p[i * 2 + 1]) * f]; };
    const [x, y] = en(0.6), [x2, y2] = en(0.87), [x3, y3] = en(1), gi = S(t * 1.3) * 0.12; this.punta.position.set(x3, y3); this.punta.rotation = S(t) * 0.05; const [x4, y4] = en(0.36); this.media.position.set(x4, y4 - 6);
    this.ban.position.set(x, y); this.ban.rotation = gi; const lx = x - S(gi) * 260, ly = y + Math.cos(gi) * (45 + 112) * 1.75 - 26; this.mar.raiz.position.set(lx + 4, ly); this.mar.raiz.rotation = gi; this.mar.animar(dt, { estado: 'colgado', vx: 0, vy: S(t * 2.6) * 60, ex: 0, cara: t % 6 > 4.6 ? 'guau' : t % 3 > 2.86 ? 'parpadeo' : 'feliz' });
    this.pep.position.set(x2, y2); this.pep.rotation = -gi * 0.5; const m = t % 6, px = m > 4.6 ? -1 : m > 2.4 ? 1 : -1; this.pup.forEach((s, i) => { s.x += (this.ro.ojos[i][0] + px * 2 - s.x) * 0.2; s.y = this.ro.ojos[i][1] + 0.6; }); const u = (t * 0.8) % 1; this.sud.y = 6 + u * 18; this.sud.alpha = 1 - u;
    for (let i = 0; i < 10; i++) { const u2 = i / 9; q.push(-260 + u2 * 330, 150 - 40 * S(u2 * 2)); } this.rama2.poner(q, (v) => 12 * (1 - v * 0.7), (v) => 12 * (1 - v * 0.7));
  }
}

// La noche anterior: un pepino decide ser banano.
export class Intro extends Base {
  static async abrir(app, fin) { await cargarInicio(); return new Intro(app, fin); }
  constructor(app, fin) {
    super(app); this.fin = fin; const I = datos['inicio/inicio'].piezas; this.I = I; this.sc = new Container(); this.raiz.addChild(this.sc);
    const p = (n, x, y, e = 1) => { const q = I[n], s = new Sprite(T['inicio/' + q.img]); s.pivot.set(q.px, q.py); s.position.set(x, y); s.scale.set(e); this.sc.addChild(s); return s; };
    const c = p('cuarto', -470, -786); c.scale.set(1.05); p('espejo', 108, -4, 1.35); const b = this.ref = new Sprite(T['frutas/banana.webp']); b.pivot.set(18, 3); b.position.set(108, -142); b.scale.set(1.7); b.alpha = 0; this.sc.addChild(b); p('cubo', -112, 24, 1.1); p('vela', 160, 40, 1.05); this.lla = p('llama', 160, 21, 1.05);
    this.luz = new Sprite(T.luz); this.luz.anchor.set(0.5); this.luz.position.set(160, 8); this.luz.tint = 0xffc060; this.luz.blendMode = 'add'; this.sc.addChild(this.luz);
    this.v = new Vecino('pepinos', { sin: ['cascara', 'bigote', 'unicejo', 'corbatin'] }); this.v.raiz.scale.set(1.55); this.v.raiz.position.set(-22, 14); this.sc.addChild(this.v.raiz); this.v.bocaA('boca_contenta');
    const q = I.brocha; this.bro = new Sprite(T['inicio/' + q.img]); this.bro.pivot.set(q.px, q.py); this.bro.zIndex = 8; this.v.raiz.addChild(this.bro); this.etapa = -1;
    this.txt = new Text({ text: '', style: { fontFamily: 'Titulo', fontSize: 27, fill: 0xfff4dc, stroke: { color: 0x4a2618, width: 7, join: 'round' }, align: 'center', wordWrap: true, wordWrapWidth: 350 }, resolution: 2 }); this.txt.anchor.set(0.5); this.raiz.addChild(this.txt);
    this.neg = new Graphics(); this.neg.rect(0, 0, 4000, 4000).fill(0x2a1410); this.raiz.addChild(this.neg); this.medir();
  }
  medir() { super.medir(); this.sc?.position.set(this.vw / 2, this.vh * 0.7); this.txt?.position.set(this.vw / 2, this.vh * 0.37); }
  cuadro(dt) {
    const t = this.t, v = this.v; if (this.ido) return; this.neg.alpha = t < 0.4 ? 1 - t / 0.4 : t > 5.3 ? Math.min(1, (t - 5.3) / 0.35) : 0; if (t > 5.7) { this.ido = 1; this.fin(); return; }
    this.lla.scale.y = 1.05 + S(t * 17) * 0.12; this.luz.scale.set(2.4 + S(t * 13) * 0.12); this.luz.alpha = 0.5;
    const e = t < 1 ? 0 : t < 1.6 ? 1 : t < 2.2 ? 2 : 3; if (e !== this.etapa) { this.etapa = e; v.p.cuerpo.s.texture = T[`inicio/cuerpo_${e}.webp`]; const q = this.I['cuerpo_' + e]; v.p.cuerpo.p = { ...v.p.cuerpo.p, px: q.px, py: q.py }; if (e) son('resbala', { v: 0.35, tono: e * 2 }); }
    const tx = L.intro[t < 2.7 ? 0 : 1]; if (this.txt.text !== tx) { this.txt.text = tx; this.tt = t; } this.txt.scale.set(Math.min(1, 0.7 + (t - this.tt) * 2.4));
    v.t += dt; const pinta = t > 0.7 && t < 2.5, B = v.p, w = S(t * 15); B.brazo_d.rot = pinta ? -0.7 + w * 0.7 : t > 2.7 ? -1.5 : -0.4; B.brazo_i.rot = t > 2.7 ? 1.5 + S(t * 8) * 0.25 : 0.1; B.cuerpo.rot = pinta ? w * 0.04 : t > 2.7 ? S(t * 8) * 0.09 : 0; B.cuerpo.dy = t > 2.7 ? -Math.abs(S(t * 8)) * 7 : 0; v.aplicar([t > 2.6 && t < 3.6 ? 1 : pinta ? -0.4 : 0.7, 0]);
    const m = B.brazo_d.m, h = 24; this.bro.position.set(m.a * 0 + m.c * h + m.tx, m.b * 0 + m.d * h + m.ty); this.bro.rotation = Math.atan2(m.b, m.a) + 3.3; this.ref.alpha = Math.max(0, Math.min(0.9, (t - 2.5) * 3)); this.ref.rotation = B.cuerpo.rot; if (!this.v3 && t > 2.7) { this.v3 = 1; son('hoja', { v: 0.6 }); }
  }
}

// Escaparate para elegir animal: baila cuando lo tocan.
export class Elegir extends Base {
  static async abrir(app, animal) { await Promise.all([cargarAnimal(animal), cargarFondo(1)]); return new Elegir(app, animal); }
  constructor(app, animal) { super(app); this.fondo(); this.g = new Container(); this.raiz.addChild(this.g); const l = new Sprite(T.luz); l.anchor.set(0.5); l.scale.set(4.4); l.tint = 0xfff0b0; l.y = -120; this.g.addChild(l); const A = datos['arbol/arbol'].piezas; const p = new TilingSprite({ texture: T['arbol/pasto.webp'], width: 1600, height: 80 }); p.position.set(-800, -26); const ti = new TilingSprite({ texture: T['arbol/tierra.webp'], width: 1600, height: 800 }); ti.position.set(-800, 26); this.g.addChild(ti, p); this.poner(animal); this.medir(); }
  medir() { super.medir(); this.ponFondo(); this.g?.position.set(this.vw / 2, this.vh * (this.vw > this.vh ? 0.52 : 0.6)); this.g?.scale.set(Math.min(1, this.vh / 760)); }
  async cambiar(a) { await cargarAnimal(a); if (!this.raiz.destroyed) this.poner(a); }
  poner(a) { this.mar?.raiz.destroy({ children: true }); this.mar = new Marioneta(a); this.mar.raiz.scale.set(2.7); this.mar.raiz.y = 4; this.g.addChild(this.mar.raiz); this.tb = 0; }
  cuadro(dt) { this.tb += dt; this.mar.animar(dt, { estado: 'suelo', vx: 0, vy: 0, quieto: 0, reaccion: this.tb % 6 < 3.3 ? 'fiesta' : null, tr: this.tb % 6, dr: 3.3 }); }
}

// La Gran Merienda: una sola mesa larga y nadie afuera. La cámara la recorre de punta a punta.
export class Final extends Base {
  static async abrir(app, animal, fin) { await cargarFinal(); return new Final(app, animal, fin); }
  constructor(app, animal, fin) {
    super(app); this.fin = fin; this.capas = [];
    for (const [c, f] of [['cielo', 0], ['lejos', 0.09], ['medio', 0.25]]) { const t = T[`fondo8/${c}.webp`]; if (!t) continue; const s = new TilingSprite({ texture: t, width: 3000, height: t.height }); this.raiz.addChild(s); this.capas.push([s, f, c]); }
    this.g = new Container(); this.raiz.addChild(this.g); this.bailan = []; const F = datos['frutas/frutas'].items, W = (this.W = 2360);
    const ti = new TilingSprite({ texture: T['arbol8/tierra.webp'], width: W + 1200, height: 700 }), pa = new TilingSprite({ texture: T['arbol8/pasto.webp'], width: W + 1200, height: 80 }); ti.position.set(-600, 26); pa.position.set(-600, -26); this.g.addChild(ti, pa);
    const L1 = [['v', 'tortuga'], ['a', 'coati'], ['h', 'pepino'], ['v', 'cangrejo'], ['h', 'brocoli'], ['v', 'cabra'], ['a', 'capibara'], ['h', 'cebolla'], ['v', 'nutria'], ['a', 'armadillo'], ['h', 'remolacha'], ['v', 'murcielago'], ['v', 'tuca'], ['h', 'repollo'], ['a', 'rana'], ['v', 'tapir'], ['h', 'berenjena'], ['a', 'perezoso'], ['v', 'colibri'], ['h', 'chile'], ['a', 'jaguar'], ['v', 'iguana'], ['h', 'zanahoria'], ['v', 'buho']];
    L1.forEach(([k, id], i) => { const x = 90 + (i * (W - 180)) / (L1.length - 1), y = i % 2 ? -34 : -4; let o; if (k === 'a') { const m = new Marioneta(id); o = { raiz: m.raiz, f: (dt, t) => m.animar(dt, { estado: 'suelo', vx: 0, vy: 0, quieto: 0, reaccion: (t + i) % 5 < 3 ? 'fiesta' : null, tr: (t + i) % 5, dr: 3 }) }; } else if (k === 'v') { const v = new Vecino(id); o = { raiz: v.raiz, f: (dt) => v.mover(dt, { feliz: true }) }; } else { const v = verduraViva(id); o = { raiz: v.raiz, f: (dt, t) => v.bailar(t * 5.9 + i) }; } o.raiz.position.set(x, y); this.g.addChild(o.raiz); this.bailan.push(o); });
    // La mesa, con mantel y fruta de todas las regiones
    const m = new Graphics(); for (let x = 60; x < W; x += 240) m.roundRect(x, -6, 20, 66, 6).fill(0x7a4526).stroke({ width: 5, color: 0x4a2618 }); m.roundRect(0, -46, W, 42, 14).fill(0xfff4dc).stroke({ width: 6, color: 0x4a2618 }); for (let x = 20; x < W - 30; x += 48) m.poly([x, -7, x + 48, -7, x + 24, 16]).fill(x % 96 < 48 ? 0xff9a2e : 0x55b85c).stroke({ width: 4, color: 0x4a2618, join: 'round' }); this.g.addChild(m);
    const fr = ['banana', 'coco', 'limon', 'mango', 'pina', 'maracuya', 'sandia', 'pitaya', 'papaya', 'guayaba', 'carambola', 'guanabana']; for (let i = 0; i < 34; i++) { const n = fr[(i * 5) % 12], p = F[n], s = new Sprite(T['frutas/' + p.img]); s.pivot.set(p.w / 2, p.h); s.position.set(40 + i * 68, -38); s.rotation = S(i * 7) * 0.16; s.scale.set(0.95); this.g.addChild(s); }
    this.petalos = []; for (let i = 0; i < 26; i++) { const s = new Sprite(T.hojita); s.tint = [0xffa0c0, 0xffffff, 0xffe14d][i % 3]; this.raiz.addChild(s); this.petalos.push({ s, x: Math.random(), y: Math.random(), v: 0.06 + Math.random() * 0.08 }); }
    this.txt = new Text({ text: '', style: { fontFamily: 'Titulo', fontSize: 27, fill: 0xfff4dc, stroke: { color: 0x4a2618, width: 7, join: 'round' }, align: 'center', wordWrap: true, wordWrapWidth: 390 }, resolution: 2 }); this.txt.anchor.set(0.5); this.raiz.addChild(this.txt); this.medir();
  }
  medir() { super.medir(); this.g?.position.set(0, this.vh * 0.68); this.txt?.position.set(this.vw / 2, this.vh * 0.24); for (const [s, , c] of this.capas || []) s.y = c === 'cielo' ? 0 : this.vh * 0.72 - s.height; for (const [s, , c] of this.capas || []) if (c === 'cielo') { const k = Math.max(1, this.vh / 1024); s.height = 1024 * k; s.tileScale.set(k); } }
  cuadro(dt) {
    const t = this.t, u = Math.min(1, t / 17), e = u * u * (3 - 2 * u), x = 30 + (this.W - this.vw - 60) * e; this.g.x = -x; for (const [s, f] of this.capas) s.tilePosition.x = -x * f; for (const o of this.bailan) o.f(dt, t);
    const k = Math.min(3, Math.floor(t / 5)), tx = k < 3 ? L.x.final[k] : L.x.fin; if (this.txt.text !== tx) { this.txt.text = tx; this.tt = t; if (k === 3) { this.txt.style.fontSize = 44; son('flor', { v: 0.9 }); this.fin(); } } this.txt.scale.set(Math.min(1, 0.7 + (t - this.tt) * 2.2));
    for (const p of this.petalos) { p.y = (p.y + p.v * dt) % 1; p.s.position.set((p.x + S(t + p.x * 9) * 0.03) * this.vw, p.y * this.vh); p.s.rotation = t * 2 + p.x * 9; }
  }
}
