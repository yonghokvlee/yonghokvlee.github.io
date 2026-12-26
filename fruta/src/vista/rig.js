// Marioneta: arma al animal con sus partes y lo mueve por poses.
import { Container, Sprite, Matrix } from 'pixi.js';
import { T, datos } from './cargar.js';
import { Cinta } from './malla.js';

const lerp = (a, b, t) => a + (b - a) * t;
const NC = 14;

export class Marioneta {
  constructor(id) {
    this.id = id; const r = this.r = datos[id + '/rig'];
    this.raiz = new Container(); this.cont = new Container(); this.raiz.addChild(this.cont);
    this.cont.sortableChildren = true;
    this.partes = {};
    const agrega = (k, p) => {
      if (k === 'cola') {
        const c = new Cinta(T[`${id}/cola.webp`], NC, { alReves: true }); c.volteado = true; c.malla.zIndex = p.z;
        this.cola = { c, p, ang: new Float32Array(NC), pts: new Float32Array(NC * 2) }; this.cont.addChild(c.malla); return;
      }
      const s = new Sprite(T[`${id}/${p.img}`]); s.zIndex = p.z; this.cont.addChild(s); this.partes[k] = { s, p };
    };
    for (const [k, p] of Object.entries(r.partes)) agrega(k, p);
    for (const [k, p] of Object.entries(r.altos)) agrega(k, { rot: 0, ...p });
    this.cara = new Sprite(); this.cara.zIndex = r.partes.cabeza.z + 0.1; this.cont.addChild(this.cara);
    this.permanente = new Sprite(T['frutas/permanente.webp']); this.permanente.zIndex = 20; this.permanente.visible = false; this.cont.addChild(this.permanente);
    this.pose = { cuerpo: 0, cabeza: 0, brazo_i: 0, brazo_d: 0, pierna_i: 0, pierna_d: 0, oreja_i: 0, oreja_d: 0, cola: 0, curva: 0, y: 0, ex: 1, ey: 1, cx: 1, cy: 1, giro: 0, arriba: false, cara: 'normal', cuelga: 0 };
    this.t = Math.random() * 9; this.vCola = 0; this.oCola = 0; this.parpadeo = 2;
    this.M = { cuerpo: new Matrix(), cabeza: new Matrix(), x: new Matrix() };
    this.nombreCara = '';
  }
  local(m, p, rot, sx = 1, sy = 1) {
    const c = Math.cos(rot), s = Math.sin(rot);
    return m.set(c * sx, s * sx, -s * sy, c * sy, p.x, p.y);
  }
  // Calcula el movimiento según el estado; e = { estado, vx, vy, t, reaccion, tr, ... }
  animar(dt, e) {
    const q = this.pose, t = (this.t += dt), S = Math.sin;
    const m = { cuerpo: 0, cabeza: 0, brazo_i: 0, brazo_d: 0, pierna_i: 0, pierna_d: 0, oreja_i: 0, oreja_d: 0, cola: 0, curva: -0.12, y: 0, ex: 1, ey: 1, cx: 1, cy: 1, giro: 0 };
    let cara = 'normal', arriba = false, vel = 16;
    if (e.estado === 'suelo') {
      const v = Math.min(1, Math.abs(e.vx) / 400);
      if (v > 0.12) {
        this.paso = (this.paso || 0) + dt * (6 + 11 * v);
        const w = this.paso, b = S(w);
        Object.assign(m, { pierna_i: b * 1.05 * v, pierna_d: -b * 1.05 * v, brazo_i: -b * 1.1 * v + 0.2, brazo_d: b * 1.1 * v, cuerpo: 0.13 * v, cabeza: -0.05 + S(w * 2) * 0.04, y: -Math.abs(S(w)) * 7 * v, cola: S(w) * 0.25 - 0.2, curva: 0.03 + S(w - 1) * 0.07, ey: 1 + S(w * 2) * 0.03, oreja_i: -0.18 * v + S(w * 2) * 0.1, oreja_d: -0.18 * v + S(w * 2) * 0.1 });
        vel = 30;
      } else {
        const r = S(t * 2.4); m.ey = 1 + r * 0.018; m.ex = 1 - r * 0.014; m.cabeza = S(t * 1.2) * 0.035; m.brazo_i = r * 0.05; m.brazo_d = -r * 0.05; m.cola = S(t * 1.7) * 0.22; m.curva = -0.1 + S(t * 1.7 - 0.8) * 0.08;
        if ((t % 7) > 6.2) { m.oreja_i = S(t * 30) * 0.18; }
        if (e.quieto > 5) { cara = 'dormido'; m.cabeza = 0.16 + r * 0.03; m.ey = 0.97 + r * 0.03; m.brazo_i = -0.1; }
      }
      if (e.resbala) { m.pierna_i = S(t * 34) * 0.6; m.pierna_d = -S(t * 34) * 0.6; m.brazo_i = 1.6 + S(t * 20) * 0.6; m.brazo_d = -1.6 + S(t * 23) * 0.6; m.cuerpo = S(t * 9) * 0.18; cara = 'guau'; vel = 40; }
    } else if (e.estado === 'aire') {
      const sube = e.vy < 0, k = Math.max(-1, Math.min(1, e.vy / 900));
      Object.assign(m, sube
        ? { brazo_i: 2.3, brazo_d: -2.3, pierna_i: 0.5, pierna_d: -0.35, cuerpo: 0.05, cola: 0.7, curva: 0.05, oreja_i: 0.25, oreja_d: 0.25, ey: 1.06, ex: 0.96 }
        : { brazo_i: 1.9 + S(t * 22) * 0.35, brazo_d: -1.9 - S(t * 22) * 0.35, pierna_i: 0.35 + S(t * 14) * 0.2, pierna_d: -0.35 - S(t * 14) * 0.2, cola: -0.7, curva: -0.1, oreja_i: -0.45 * k, oreja_d: 0.4 * k, ey: 1.03, ex: 0.98 });
      cara = sube ? 'feliz' : e.vy > 800 ? 'guau' : 'normal'; vel = 20;
      m.cuerpo += Math.min(0.22, Math.abs(e.vx || 0) * 0.0004); m.pierna_i += Math.min(0.4, Math.abs(e.vx || 0) * 0.0007); m.giro = e.giro || 0;
    } else if (e.estado === 'colgado') {
      arriba = true; const w = S(t * 5);
      Object.assign(m, { pierna_i: 0.25 + w * 0.3 - e.vx * 0.0012, pierna_d: -0.25 + w * 0.3 - e.vx * 0.0012, cuerpo: -e.vx * 0.0007, cabeza: w * 0.04 + (e.ex || 0) * 0.1, cola: 0.3 + w * 0.3, curva: 0.08 + w * 0.05, ey: 1 + Math.max(-0.06, Math.min(0.14, e.vy * 0.00028)), oreja_i: w * 0.12, oreja_d: w * 0.12 });
      m.ex = 2 - m.ey; m.brazo_i = m.brazo_d = -m.cuerpo * 0.8;
      cara = e.justo ? 'guau' : 'esfuerzo'; vel = 26;
    }
    // Reacciones: el baile o la mueca que toca según lo que se comió. Se mezclan con el movimiento.
    if (e.reaccion) {
      const w = e.tr, suave = Math.min(1, w * 8) * Math.min(1, Math.max(0, e.dr - w) * 6), z = (k, v) => { m[k] = lerp(m[k], v, suave); };
      const R = REACCIONES[e.reaccion]; if (R) { const c = R(w, z, S, e.estado === 'colgado'); if (c && suave > 0.3) cara = c; vel = 45; }
    }
    if (cara === 'normal' || cara === 'feliz') { this.parpadeo -= dt; if (this.parpadeo < 0) { if (cara === 'normal') cara = 'parpadeo'; if (this.parpadeo < -0.11) this.parpadeo = 1.6 + Math.random() * 2.6; } }
    const k = 1 - Math.exp(-vel * dt);
    for (const n in m) q[n] = n === 'giro' ? m[n] : lerp(q[n], m[n], k);
    q.arriba = arriba; q.cara = e.cara || cara;
    this.aplicar(dt, e);
  }
  aplicar(dt, e = {}) {
    const q = this.pose, P = this.partes, M = this.M, r = this.r;
    const cp = r.partes.cuerpo, hp = r.partes.cabeza;
    // Aplastar y estirar desde los pies; girar desde la barriga
    this.cont.pivot.set(0, q.giro ? -42 : 0); this.cont.position.set(0, (q.giro ? -42 * q.ey : 0) + q.y); this.cont.rotation = q.giro; this.cont.scale.set(q.ex, q.ey);
    this.local(M.cuerpo, cp, (cp.rot || 0) + q.cuerpo);
    this.local(M.cabeza, hp, (hp.rot || 0) + q.cabeza, q.cx, q.cy); M.cabeza.prepend(M.cuerpo);
    for (const k in P) {
      const { s, p } = P[k], alto = k.endsWith('_alto');
      if (alto || k.startsWith('brazo')) { s.visible = alto === q.arriba; if (!s.visible) continue; }
      let mm;
      if (k === 'cuerpo') mm = M.x.copyFrom(M.cuerpo);
      else if (k === 'cabeza') mm = M.x.copyFrom(M.cabeza);
      else { this.local(M.x, p, (p.rot || 0) + (q[alto ? k.slice(0, 7) : k] || 0)); mm = M.x.prepend(p.padre === 'cabeza' ? M.cabeza : M.cuerpo); }
      s.setFromMatrix(mm); s.pivot.set(p.px, p.py); s.position.set(mm.tx, mm.ty);
    }
    const f = r.caras[q.cara] || r.caras.normal, hm = M.cabeza;
    if (this.nombreCara !== q.cara) { this.nombreCara = q.cara; this.cara.texture = T[`${this.id}/${f.img}`]; }
    this.cara.setFromMatrix(hm); this.cara.pivot.set(f.px, f.py); this.cara.position.set(hm.tx, hm.ty);
    if (this.sombrero) { const c = this.sombreroEn, cr = Math.cos(c.rot), sr = Math.sin(c.rot), k = c.escala; M.x.set(cr * k, sr * k, -sr * k, cr * k, c.x, c.y).prepend(hm); this.sombrero.setFromMatrix(M.x); this.sombrero.pivot.copyFrom(this.sombrero.pivot0 ||= this.sombrero.pivot.clone()); this.sombrero.position.set(M.x.tx, M.x.ty); this.sombrero.visible = !e.melena; }
    this.permanente.visible = !!e.melena;
    if (e.melena) { const pp = datos['frutas/frutas'].gestos.permanente; this.permanente.setFromMatrix(hm); this.permanente.pivot.set(pp.px, pp.py + 42); this.permanente.position.set(hm.tx, hm.ty); }
    if (this.cola) this.moverCola(dt, q, e);
  }
  moverCola(dt, q, e) {
    const { c, p, ang, pts } = this.cola, m = this.M.cuerpo, seg = p.w / (NC - 1);
    // Cada tramo persigue al anterior: la cola llega tarde y se ve suelta.
    const empuje = Math.max(-1, Math.min(1, (e.vy || 0) / 900)) * 0.09, meta = p.rot + q.cola;
    ang[0] = lerp(ang[0], meta, 1 - Math.exp(-22 * dt));
    let x = m.a * p.x + m.c * p.y + m.tx, y = m.b * p.x + m.d * p.y + m.ty;
    pts[0] = x; pts[1] = y;
    for (let i = 1; i < NC; i++) {
      const quiere = ang[i - 1] + q.curva + empuje; ang[i] = lerp(ang[i], quiere, 1 - Math.exp(-(26 - i) * dt));
      x -= Math.cos(ang[i]) * seg; y -= Math.sin(ang[i]) * seg; pts[i * 2] = x; pts[i * 2 + 1] = y;
    }
    c.poner(pts, () => p.py, () => p.h - p.py);
  }
}

// Una función por reacción: recibe el tiempo y mezcla la pose; devuelve la cara.
export const REACCIONES = {
  banana(w, z, S) { const b = S(w * 17); z('cuerpo', b * 0.34); z('cabeza', -b * 0.3); z('brazo_i', 2.5 + S(w * 17 + 1) * 0.4); z('brazo_d', -2.5 + S(w * 17 + 1) * 0.4); z('pierna_i', b * 0.3); z('pierna_d', b * 0.3); z('cola', b * 0.9); return 'feliz'; },
  coco(w, z, S) { const b = S(w * 26); z('brazo_i', -0.75 + Math.max(0, b) * 0.9); z('brazo_d', 0.75 - Math.max(0, -b) * 0.9); z('ex', 1 + Math.abs(b) * 0.08); z('cabeza', S(w * 13) * 0.16); return 'feliz'; },
  limon(w, z, S) { const b = S(w * 60); z('cx', 1.2 + b * 0.03); z('cy', 0.8 - b * 0.03); z('cabeza', b * 0.09); z('cuerpo', S(w * 47) * 0.1); z('brazo_i', -0.7 + b * 0.1); z('brazo_d', 0.7 + b * 0.1); z('pierna_i', 0.5); z('pierna_d', -0.5); z('oreja_i', 0.6); z('oreja_d', -0.6); z('cola', 1.3); z('curva', 0.22); return 'acido'; },
  mango(w, z, S) { z('cuerpo', S(w * 6) * 0.2); z('cabeza', S(w * 6 - 0.8) * 0.26); z('brazo_i', 0.9 + S(w * 6) * 0.3); z('brazo_d', -0.9 + S(w * 6) * 0.3); z('ey', 1 + S(w * 6) * 0.05); return 'amor'; },
  puaj(w, z, S) { const b = S(w * 48); z('cabeza', w < 0.5 ? 0.3 + b * 0.05 : b * 0.13); z('cx', 0.94); z('cy', 1.07); z('cuerpo', b * 0.05); z('brazo_i', 1.2); z('brazo_d', -1.2); return 'puaj'; },
  golpe(w, z, S) { z('cabeza', S(w * 10) * 0.3); z('cuerpo', S(w * 10 + 1) * 0.12); return 'mareo'; },
  fiesta(w, z, S) { const c = Math.floor(w / 1.1) % 3, b = S(w * 11.4), h = Math.abs(S(w * 11.4)); z('y', -h * 16); if (c === 0) { z('brazo_i', 2.6 + b * 0.5); z('brazo_d', -2.6 + b * 0.5); z('cuerpo', b * 0.22); z('cabeza', -b * 0.2); } else if (c === 1) { z('brazo_i', b > 0 ? 2.7 : 0.4); z('brazo_d', b > 0 ? -0.4 : -2.7); z('pierna_i', b * 0.8); z('cabeza', b * 0.15); } else { z('brazo_i', 1.5); z('brazo_d', -1.5); z('ex', 1 + b * 0.12); z('ey', 1 - b * 0.12); z('cabeza', S(w * 22.8) * 0.12); } z('cola', b); return 'feliz'; },
};
REACCIONES.pina = REACCIONES.papaya = REACCIONES.guayaba = REACCIONES.carambola = REACCIONES.banana;
REACCIONES.maracuya = REACCIONES.limon; REACCIONES.sandia = REACCIONES.coco; REACCIONES.pitaya = REACCIONES.guanabana = REACCIONES.mango;

// Vecinos y pepinos: mismas articulaciones, sin caras intercambiables.
export class Vecino {
  constructor(id, { sin = [], rostro = null } = {}) {
    this.r = datos[id + '/rig']; this.id = id; this.raiz = new Container(); this.raiz.sortableChildren = true; this.p = {}; this.t = Math.random() * 9;
    for (const [k, p] of Object.entries(this.r.partes)) {
      if (sin.includes(k)) continue;
      const s = new Sprite(T[`${id}/${p.img}`]); s.pivot.set(p.px, p.py); s.zIndex = p.z; this.raiz.addChild(s); this.p[k] = { s, p, m: new Matrix(), rot: 0, sx: 1, sy: 1, dx: 0, dy: 0 };
    }
    if (this.r.rostro && rostro !== false) {
      const grande = id.startsWith('jefe'), G = grande ? datos['gestos_grandes/gestos'].gestos : datos['frutas/frutas'].gestos, ro = this.r.rostro, e = ro.escala * (grande ? 1 : 1.4); this.G = G; this.gd = grande ? 'gestos_grandes/' : 'frutas/';
      const pon = (k) => { const q = G[k], s = new Sprite(T[this.gd + q.img]); s.pivot.set(q.px, q.py); s.zIndex = grande ? 3.5 : 5.5; this.raiz.addChild(s); return s; };
      this.cara = { ro, e, ojos: ro.ojos.map(() => pon('ojo')), pup: ro.ojos.map(() => { const s = pon('pupila'); s.zIndex = grande ? 3.6 : 5.6; return s; }), boca: pon('boca_nervios') }; this.boca = 'boca_nervios';
    }
  }
  // Caras de los vecinos del mapa: normal, parpadeo, feliz, guau, dormido
  cara2(k) { const c = this.r.caras?.[k]; if (!c || this.nc === k) return; this.nc = k; const s = (this.cs ||= this.raiz.addChild(new Sprite())); s.texture = T[`${this.id}/${c.img}`]; s.zIndex = this.r.partes[this.r.cara_en].z + 0.05; this.csp = c; }
  bocaA(k) { if (this.boca === k || !this.cara) return; this.boca = k; const q = this.G[k]; this.cara.boca.texture = T[this.gd + q.img]; this.cara.boca.pivot.set(q.px, q.py); }
  aplicar(mira = [0, 0]) {
    for (const k in this.p) this.p[k].listo = false;
    const mat = (k) => {
      const o = this.p[k]; if (o.listo) return o.m; o.listo = true;
      const a = (o.p.rot || 0) + o.rot, c = Math.cos(a), s = Math.sin(a);
      o.m.set(c * o.sx, s * o.sx, -s * o.sy, c * o.sy, o.p.x + o.dx, o.p.y + o.dy);
      if (o.p.padre && this.p[o.p.padre]) o.m.prepend(mat(o.p.padre));
      return o.m;
    };
    for (const k in this.p) { const o = this.p[k], m = mat(k); o.s.setFromMatrix(m); o.s.pivot.set(o.p.px, o.p.py); o.s.position.set(m.tx, m.ty); }
    if (this.cs) { const m = this.p[this.r.cara_en].m; this.cs.setFromMatrix(m); this.cs.pivot.set(this.csp.px, this.csp.py); this.cs.position.set(m.tx, m.ty); }
    if (this.cara) {
      const m = this.p.cuerpo.m, { ro, e } = this.cara, pon = (s, x, y, ey = 1) => { s.position.set(m.a * x + m.c * y + m.tx, m.b * x + m.d * y + m.ty); s.rotation = Math.atan2(m.b, m.a); s.scale.set(e, e * ey); };
      const parp = this.t % 3.4 > 3.28 ? 0.12 : 1;
      ro.ojos.forEach(([x, y], i) => { pon(this.cara.ojos[i], x, y, parp); pon(this.cara.pup[i], x + mira[0] * 3, y + mira[1] * 3, parp); }); pon(this.cara.boca, ...ro.boca);
    }
  }
  mover(dt, e = {}) {
    const t = (this.t += dt), S = Math.sin, p = this.p, r = S(t * 2.2);
    if (this.id === 'tuca') { if (p.cabeza) p.cabeza.rot = S(t * 1.3) * 0.05 + (e.habla ? S(t * 9) * 0.05 : 0); if (p.pico_inferior) p.pico_inferior.rot = e.habla ? 0.12 + Math.abs(S(t * 13)) * 0.22 : 0.02; if (p.ala) p.ala.rot = e.habla ? S(t * 7) * 0.3 : r * 0.04; p.cuerpo.sy = 1 + r * 0.014; }
    else if (this.id === 'tortuga') { if (p.caparazon) p.caparazon.sy = 1.02 + r * 0.02; if (p.cabeza) p.cabeza.dy = r * 1.4; }
    else if (this.r.caras) {
      if (!e.fija) this.cara2(e.habla ? (S(t * 12) > 0 ? 'feliz' : 'normal') : e.feliz ? 'feliz' : t % 3.7 > 3.55 ? 'parpadeo' : 'normal');
      p.cuerpo.sy = 1 + r * 0.016; if (p.cabeza) p.cabeza.rot = S(t * 1.4) * 0.05 + (e.habla ? S(t * 9) * 0.06 : 0);
      for (const [k, a] of [['brazo_i', 1], ['brazo_d', -1], ['ala_i', 1], ['ala_d', -1]]) if (p[k]) p[k].rot = this.id === 'colibri' || this.id === 'murcielago' ? S(t * 24) * 0.4 * a : e.habla ? S(t * 7) * 0.3 * a : r * 0.05 * a;
      if (this.id === 'colibri') p.cuerpo.dy = -26 + S(t * 3) * 6;
    }
    else if (this.id === 'pepinos') {
      const c = p.cuerpo;
      if (e.aturdido) { c.sy = lerp(c.sy, 0.5, 0.3); c.sx = lerp(c.sx, 1.35, 0.3); this.bocaA('boca_grita'); p.brazo_i.rot = 0.7; p.brazo_d.rot = -0.7; }
      else {
        c.sy = lerp(c.sy, 1, 0.2); c.sx = lerp(c.sx, 1, 0.2); const w = t * (e.corre ? 19 : 9), a = e.corre ? 1.2 : 0.7;
        c.rot = S(w) * (e.corre ? 0.13 : 0.07); c.dy = -Math.abs(S(w)) * (e.corre ? 9 : 4); p.pierna_i.rot = S(w) * a; p.pierna_d.rot = -S(w) * a; p.brazo_i.rot = (e.corre ? 1.9 : 0.3) + S(w) * 0.5; p.brazo_d.rot = (e.corre ? -1.9 : -0.3) + S(w) * 0.5; this.bocaA(e.boca || (e.corre ? 'boca_grita' : 'boca_nervios'));
      }
    }
    this.aplicar(e.mira);
  }
}
