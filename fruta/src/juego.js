// Une el motor con la pantalla y el sonido: corre el reloj, responde a cada suceso y arma las escenas.
import { Container, Graphics, Sprite, Text } from 'pixi.js';
import { crearMundo, paso, DT, resultado, F, foto, revelar, alturaEn } from './motor/mundo.js';
import { nivelDe } from './niveles/indice.js';
import { abierta, hecho, siguiente, zonaAbierta } from './progreso.js';
import { Vigilante, FIRMA, SOMBRERO, ESTELA } from './secretos.js';
import { ponerSombrero, verduraViva, COLORES } from './vista/extras.js';
import { Escena, JUGO } from './vista/escena.js';
import { Vecino, Marioneta } from './vista/rig.js';
import { T, datos, cargarAnimal, cargarZona } from './vista/cargar.js';
import { son, nota, tocar, agachar, acelerar, compas, lazo, sinLazos } from './sonido.js';
import { toque } from './toque.js';
import { G, guardar } from './guardar.js';
import { conFantasma, leer, dejar, apuntar } from './fantasma.js';
import { L, nombreNivel } from './textos.js';
import { mundoDe } from './sinfin.js';
import { letrero, descanso, final, cuida, perdida, salvado as nombreSalvado, piso as nombrePiso } from './ui_sinfin.js';

const OSCURO = 0x4a2618;

export class Juego {
  constructor(app, control, ui) {
    this.app = app; this.control = control; this.ui = ui; control.alTocar = (x, y) => this.toca(x, y); this.escena = null; this.m = null; this.resto = 0; this.lento = 1; this.tLento = 0; this.congela = 0; this.pausa = true; this.pila = []; this.alternar = 0;
    app.ticker.add((t) => this.cuadro(Math.min(0.05, t.deltaMS / 1000)));
    app.renderer.on('resize', () => { this.escena?.medir(); this.vineta?.(); });
  }
  // Guarda el árbol a medias: `alMapa` cuando la persona salió ella misma al mapa.
  guardaMedio(alMapa) {
    const m = this.escena && this.m; if (!m || m.nivel.tipo === 'mapa') return;
    if (m.terminado || m.fallo || this.corrida || m.nivel.diario || m.nivel.ladoB || m.nivel.tipo === 'secreto') { G.medio = null; if (!this.corrida) delete G.medios?.[m.nivel.id]; return; }
    const f = foto(m), M = (G.medios ||= {}); delete M[m.nivel.id]; if (f) { M[m.nivel.id] = f; const k = Object.keys(M); if (k.length > 6) delete M[k[0]]; } // cada árbol recuerda lo suyo
    G.medio = f || !alMapa ? { id: m.nivel.id, f, mapa: !!alMapa } : null;
  }
  async abrir(id, { mundo = null, corrida = null, nuevo = false } = {}) {
    const medio = !mundo && !corrida && !nuevo && G.medios?.[id]?.a === (G.animal || 'coati') ? G.medios[id] : null; if (!mundo && nivelDe(id)?.tipo !== 'mapa') { G.medio = null; if (!corrida && G.medios) delete G.medios[id]; }
    if (corrida) mundo = null; const hecha = corrida && mundoDe(corrida, G.animal || 'coati'), nivel = hecha ? hecha.nivel : nivelDe(id), otro = nivel.rival && (['jaguar', 'rana', 'capibara', 'coati'].find((a) => a !== (G.animal || 'coati')));
    const yo = !corrida && !medio && conFantasma(nivel) && hecho(id) ? leer(id) : null;
    await Promise.all([cargarAnimal(G.animal || 'coati'), otro && cargarAnimal(otro), yo && cargarAnimal(yo.a), cargarZona(nivel.region, nivel)]);
    this.cerrar();
    const m = (this.m = mundo || hecha || crearMundo(nivel, G.animal || 'coati')); this.corrida = corrida;
    if (m.cor && !corrida && !mundo) { const f = G.fallos?.[0] === id ? G.fallos[1] : 0; m.cor = m.corTope = Math.min(6, m.cor + Math.max(0, f - 1)); } // quien pierde dos veces el mismo árbol recibe un corazón más, y otro, sin decirlo
    if (nivel.tipo === 'arbol' && !corrida) { const p = nivelDe(`r${nivel.region}m`)?.puertas.find((q) => q.destino === id); if (p) G.mapaX[nivel.region] = p.x - 60; } // al salir a medias se vuelve a la puerta de este árbol
    if (nivel.tipo === 'mapa') { G.mapa = nivel.region; const x = G.mapaX[nivel.region]; if (!mundo && x) { m.j.x = x; m.j.y = (alturaEn(m.sup[0], x) ?? -440) - 60; } m.total = 0; for (const c of m.colg) if (c.dorada && G.doradas[id + c.i]) { c.tomado = true; c.sinBrote = true; } }
    if (medio) revelar(m, medio);
    if (nivel.tipo === 'fuga') m.total = 0;
    this.vig = new Vigilante(m, (z, k) => this.secreto(z, k)); this.cuentaV = 0; this.golpeBeat = -1; sinLazos();
    this.escena = new Escena(this.app, m, { fondo: nivel.region, guiaLarga: G.op.guia, letra: 'Titulo' }); this.camino = !mundo && !medio && !corrida && conFantasma(nivel) ? [] : null; this.yo = mundo ? null : yo; if (this.yo) this.escena.ex.ponerFantasma(this.yo); this.yoLlego = 0;
    if (this.escena.colg) this.escena.colg.forEach((o) => { if (nivel.tipo === 'mapa' && o.c.sinBrote) o.g.alpha = 0; });
    this.gente(); this.ambiente(); this.cuadroCara(); this.vestir();
    this.anda = null; this.frente = null; this.freno = 0; this.perdio = 0; this.nivel = nivel; this.pausa = false; this.resto = 0; this.fin = 0; this.apura = false; this.pasoGuia = 0; this.tGuia = 0;
    tocar(nivel.musica || (this.alternar++ % 2 ? 'arbol2' : 'arbol1'));
    this.ui.hud(this); if (nivel.tipo !== 'mapa' && nivel.tipo !== 'secreto' && !mundo && id !== 'r1a1') corrida ? letrero(this.ui, corrida) : this.yo && (G.vistos.yo || 0) < 2 ? (G.vistos.yo = (G.vistos.yo || 0) + 1, this.ui.regla(nivel), this.ui.nota(L.x.contraVos, true)) : medio || this.ui.regla(nivel); if (medio) this.ui.nota(L.x.sigueAhi, true); 
    if (m.fuga.length && !mundo) this.escena.ver = { o: m.fuga[0], t: 1.7 };
    if (m.jefe && !mundo) this.escena.ver = { o: m.jefe, t: 1.9 };
    this.escena.cam.z = nivel.tipo === 'arbol' && !mundo ? 0.72 : 1; this.escena.cam.vel = 1.8;
  }
  vestir() { if (this.escena) { ponerSombrero(this.escena.jug, G.sombrero); ponerSombrero(this.cara.mar, G.sombrero); this.escena.estela = ESTELA[G.estela] || 0; } }
  cerrar() { sinLazos(); this.focos = null; if (this.escena) { this.escena.destruir(); this.escena = null; } this.cara?.cont.destroy({ children: true }); this.cara = null; this.vineta = null; this.velo = null; this.rayos = null; }
  // Vecinos, puertas y pepinos que caminan
  gente() {
    const e = this.escena, n = this.m.nivel; this.vecinos = [];
    const disfraz = [['unicejo', 'bigote'], ['unicejo', 'corbatin'], ['cascara', 'bigote', 'corbatin']];
    const pepino = (i) => new Vecino('pepinos', { sin: disfraz[i % 3] });
    const poner = (v, x, y, esc = 1) => { v.raiz.position.set(x, y); v.raiz.scale.set(esc); e.cJug.addChildAt(v.raiz, 0); return v; };
    for (const p of n.puertas) {
      const c = new Container(), q = p.destino.slice(2), jefe = q === 'c', va = q === 'v', ya = hecho(p.destino), ab = abierta(p.destino); c.position.set(p.x, p.y + 8); p.abierta = ab;
      e.cSuelo.addChildAt(c, 0); e.cTronco.addChild(c);
      if (va) { const v = new Vecino({ 1: 'balsa', 2: 'tuca_vuelo', 3: 'canoa', 4: 'hamaca', 5: 'teleferico', 6: 'vagoneta', 7: 'cohete' }[n.region]); v.raiz.scale.set(1.25); v.aplicar(); c.addChild(v.raiz); if (!ab) v.raiz.tint = 0x8a7a80; }
      else e.cosa(p.destino === 'sinfin' ? (ab ? 'puerta_reto' : 'puerta_cerrada') : jefe ? 'puerta_jefe' : !ab ? 'puerta_cerrada' : nivelDe(p.destino)?.reto ? 'puerta_reto' : 'puerta', 0, 0, jefe ? 1.25 : 1.15, c);
      if (jefe && ab && !ya && n.region === 1) [0, 1, 2].forEach((i) => this.vecinos.push({ v: poner(pepino(i), p.x - 80 + i * 80, p.y, 1), baila: 1, x: p.x - 80 + i * 80 }));
      const num = q[0] === 'a' ? q.slice(1) : ''; if (num) { const t = new Text({ text: num, style: { fontFamily: 'Titulo', fontSize: 30, fill: ya ? 0xffe14d : 0xfff4dc, stroke: { color: OSCURO, width: 7, join: 'round' } }, resolution: 2 }); t.anchor.set(0.5); t.position.set(0, -168); c.addChild(t); }
      const hojas = G.niveles[p.destino]?.hojas; if (hojas) hojas.forEach((h, i) => { const s = e.pieza('hoja_premio', (i - 1) * 40, -196 - (i === 1 ? 10 : 0), 0.75, c); if (!h) { s.tint = 0x2a1a12; s.alpha = 0.55; } });
    }
    for (const q of n.gente) {
      const v = q.quien === 'pepino' ? pepino(this.vecinos.length) : q.quien === 'verdura' ? verduraViva(q.cual) : new Vecino(q.quien);
      poner(v, q.x, q.y, q.quien === 'tortuga' ? 1.25 : q.quien === 'tuca' ? 1.1 : 1); this.vecinos.push({ v, ...q });
    }
    this.andan = this.m.andantes.map((a, i) => poner(pepino(i), a.x, a.y, 0.95));
    this.corren = this.m.fuga.map((f, i) => { const v = poner(f.tren ? new Vecino('jefe7_tren') : f.vagon ? new Vecino('jefe7_vagon') : pepino(i), f.x, f.y, f.tren ? 1.15 : 1.05); if (f.tren || f.vagon) return v; if (i === 1) { const c = e.pieza('canasta', 0, -92, 0.95, v.raiz); c.zIndex = 9; } return v; });
  }
  ambiente() {
    const a = this.m.nivel.ambiente, e = this.escena; if (!a.club && !a.sueno) return;
    for (const f of e.capasF) f.s.tint = a.club ? 0x3a2350 : 0x5a6ad0;
    for (const s of e.lejanas) { s.tint = a.club ? 0x6a3f86 : 0x5f7fd8; s.alpha = 0.55; }
    e.cTronco.tint = a.club ? 0x9a6ab0 : 0xa0a8ff; e.cHojas.tint = e.cRamas.tint = e.cRamitas.tint = a.club ? 0xb48ad0 : 0xa8b4ff; e.cSuelo.tint = a.club ? 0x9070c0 : 0x98a4ff;
    if (a.club) { this.focos = []; for (let i = 0; i < 6; i++) { const s = new Sprite(T.luz); s.anchor.set(0.5); s.blendMode = 'add'; s.scale.set(5); s.tint = [0xff4fa0, 0x4fd8ff, 0xffe14d][i % 3]; s.alpha = 0.55; e.cLejos.addChild(s); this.focos.push(s); } } else this.focos = null;
    if (a.sueno) { const l = new Sprite(T.luz); l.anchor.set(0.5); l.scale.set(6); l.tint = 0xfff2c0; l.position.set(1050, -1500); e.cLejos.addChild(l); const g = new Graphics(); g.circle(1050, -1500, 150).fill(0xfff2c8); g.circle(1000, -1540, 26).fill(0xf0dca0); g.circle(1090, -1460, 36).fill(0xf0dca0); g.circle(1100, -1560, 16).fill(0xf0dca0); e.cLejos.addChild(g); }
  }
  // Recuadro de historieta con la cara en grande
  cuadroCara() {
    const cont = new Container(), marco = new Graphics(), fondo = new Container(), masc = new Graphics(), rayos = new Graphics(), mar = new Marioneta(this.m.animal);
    this.app.stage.addChild(cont); cont.addChild(masc, fondo, marco); fondo.mask = masc; fondo.addChild(rayos, mar.raiz);
    const P = [-118, -96, 122, -112, 112, 104, -126, 92];
    masc.poly(P).fill(0xffffff); marco.poly(P).stroke({ width: 17, color: OSCURO, join: 'round' }); marco.poly(P).stroke({ width: 8, color: 0xfff4dc, join: 'round' });
    mar.raiz.scale.set(2.35); mar.raiz.position.set(-14, 172); cont.visible = false;
    this.cara = { cont, rayos, mar, t: 9, d: 1, r: null };
  }
  mostrarCara(r, color, d = 1) {
    if (this.m.nivel.id === 'r1a2' && !hecho('r1a2')) return; // la foto caía justo sobre el coco que señala la flecha
    if (this.m.frenesi > 0) return;
    const c = this.cara; if (!c || (c.t < c.d && c.r === r)) { if (c) c.t = Math.min(c.t, 0.2); return; }
    c.t = 0; c.d = d; c.r = r; c.cont.visible = true; c.rayos.clear(); c.rayos.rect(-200, -200, 400, 400).fill(color);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; c.rayos.poly([0, 20, Math.cos(a) * 300, 20 + Math.sin(a) * 300, Math.cos(a + 0.19) * 300, 20 + Math.sin(a + 0.19) * 300]).fill({ color: 0xffffff, alpha: 0.3 }); }
  }
  moverCara(dt) {
    const c = this.cara; if (!c || !c.cont.visible) return; c.t += dt; const u = c.t, e = this.escena.esc;
    if (u > c.d) { c.cont.visible = false; return; }
    const w = this.app.screen.width, lado = 1;
    if (u < dt * 2) c.lado = lado;
    const entra = u < 0.16 ? 1 - (1 - u / 0.16) ** 3 : u > c.d - 0.14 ? (c.d - u) / 0.14 : 1, k = e * 0.62;
    c.cont.scale.set(k * (u < 0.24 ? 1.12 - (u / 0.24) * 0.12 : 1)); c.cont.rotation = c.lado * -0.05;
    c.cont.position.set(c.lado > 0 ? w + (150 - 290 * entra) * k : (-150 + 290 * entra) * k, this.app.screen.height * 0.22);
    c.rayos.rotation = u * 0.5; c.mar.animar(dt, { estado: 'suelo', vx: 0, vy: 0, quieto: 0, reaccion: c.r, tr: u + 0.12, dr: 9, melena: this.m.j.efecto === 'melena' });
  }
  // En el mapa, tocar una puerta o un vecino lleva hasta allá; si ya está enfrente, lo abre.
  toca(x, y) {
    const m = this.m; if (!this.escena || this.pausa || this.ui.hablo || m.nivel.tipo !== 'mapa') return; let q = null, d = 1e9;
    for (const [l, alto, id] of [[m.nivel.puertas, 100, 'destino'], [m.nivel.gente.filter((g) => g.habla), 55, 'quien']]) for (const p of l) { const [a, b] = this.escena.aPantalla(p.x, p.y - alto), k = Math.hypot(a - x, (b - y) * 0.7); if (k < 62 && k < d) { d = k; q = [p.x, p[id]]; } }
    if (!q) return; this.control.pulso = false; if (this.ui.globo === q[1] && Math.abs(q[0] - m.j.x) < 125) return this.ui.gEl?.click(); this.anda = q[0]; this.tAnda = 0.15;
  }
  // ---- reloj ----
  cuadro(dtReal) {
    if (!this.escena) return;
    const m = this.m; let dt = this.pausa ? 0 : dtReal;
    if (this.tLento > 0) { this.tLento -= dtReal; dt *= this.lento; }
    if (this.congela > 0) { this.congela -= dtReal; dt = 0; }
    const ent = this.control.leer(); if (this.fin > 0.9 && ent.salto && !this.mostro && !this.pausa) this.fin = 2.61; /* un toque pasa de la celebración al resultado */ if (this.fin || this.ui.hablo) { ent.x = 0; ent.salto = false; } if (this.pideTuca) ent.rescate = 1; else if (this.pideJugo || this.control.teclas.has('e')) ent.rescate = 2;
    // Al pasar frente a la puerta que sigue, se detiene un momento: así se ve el botón de entrar.
    if (m.nivel.tipo === 'mapa' && !this.pausa) {
      const s = siguiente(`r${m.nivel.region}a0`), d = s && this.frente !== s && m.nivel.puertas.find((q) => q.destino === s);
      if (d && Math.abs(m.j.x - d.x) < 26 && m.j.estado === 'suelo') { this.frente = s; this.freno = 0.9; }
      if (this.freno > 0) { this.freno -= dtReal; ent.x = 0; }
    }
    if (this.anda !== null && this.anda !== undefined) { // la flecha del mapa: camina solo hasta la puerta
      const d = this.anda - m.j.x; if (this.tAnda > 0) { this.tAnda -= dtReal; ent.salto = false; } if (m.nivel.tipo !== 'mapa' || ent.x || ent.salto || this.pausa || this.hablando || Math.abs(d) < 45) this.anda = null; else { ent.x = Math.sign(d) * Math.min(1, Math.abs(d) / 160 + 0.3); this.atora = Math.abs(m.j.vx) < 30 ? (this.atora || 0) + dt : 0; if (this.atora > 0.25) { ent.salto = true; if (this.atora > 0.6) this.atora = 0; } }
    }
    if (dt) {
      const antes = m.t; this.resto += dt;
      while (this.resto >= DT) { this.resto -= DT; if (!m.rescate) this.pideTuca = 0; if (m.jugo < 1) this.pideJugo = 0; paso(m, this.cinta ? this.cinta.shift() || { x: 0, salto: false } : ent); if (this.camino && !m.terminado) apuntar(this.camino, m); for (const v of m.eventos) { this.vig.suceso(v); this.suceso(v); } m.eventos.length = 0; if (!this.escena || this.m !== m) return; }
      if (m.t !== antes) this.control.gasta(); this.vig.cuadro(dt); this.sonar(dt); if (m.nivel.tipo !== 'mapa') G.seg += dt;
    }
    if (this.cita && dt) { this.cita.t -= dtReal; if (this.cita.t <= 0) { const c = this.cita; this.cita = null; if (c.m === m) { c.f(); if (!this.escena) return; } } }
    if (this.fin && !this.pausa) { this.fin += dtReal; if (this.fin > (this.apura ? 1.3 : 2.6) && !this.mostro) { this.mostro = true; this.terminar(); if (!this.escena) return; } }
    if (m.j.viaje?.tuca && dt) this.escena.giro = 0;
    else if (m.j.viaje && dt) { this.escena.giro += dt * 13 * m.j.mira; this.escena.chispa('estrella', m.j.x + (Math.random() - 0.5) * 40, m.j.y - 40, { color: [0xffa0c0, 0xffe14d, 0xffffff][Math.floor(Math.random() * 3)], d: 0.6, e0: 1.1, vy: 60 }); }
    if (m.nivel.ambiente.lluvia && dt && m.t > 3 && (m.t + 8) % 12 < dt && !m.terminado) { m.lluvia = 3; m.lluviaDe = FIRMA[m.nivel.region]; }
    if (m.nivel.rival && dt && !m.terminado && m.t >= m.nivel.rival.t && !this.perdio) { this.perdio = 1; if (this.ui.bEl) { this.ui.bEl.dataset.tarde = L.x.perdiste; this.ui.bEl.classList.add('tarde'); } this.ui.cartel(L.x.perdiste, L.x.sigueIgual, 4.5); son('pedido_no', { v: 0.6 }); }
    if (this.yo && dt && !m.terminado && m.cor !== 0 && m.t >= this.yo.t && !this.yoLlego) { this.yoLlego = 1; this.ui.cartel(L.x.yoLlego, '', 1.8); son('pedido_no', { v: 0.4 }); }
    this.moverGente(dt);
    this.escena.dibujar(this.escena.festeja ? dtReal : this.pausa ? dtReal * 0.0001 : Math.max(dt, this.congela > 0 ? 0.0005 : dt), ent);
    this.moverCara(dtReal);
    if (!this.pausa) this.ui.cuadro(this, dtReal, ent);
    if (this.m.nivel.tipo === 'mapa' && m.j.estado === 'suelo') G.mapaX[m.nivel.region] = Math.round(m.j.x);
  }
  // El ritmo sigue a la música; el agua, el viento y la lava suenan según lo cerca que estén.
  sonar() {
    const m = this.m, j = m.j, n = m.nivel, p = n.ritmo;
    if (p) { const c = compas(); if (c !== null) { const d = (((c - m.t - (m.fase || 0)) % p) + p * 1.5) % p - p / 2; m.fase = (m.fase || 0) + (Math.abs(d) > 0.08 ? d : d * 0.1); } const b = Math.floor((m.t + (m.fase || 0)) / p); if (b !== this.golpeBeat) { this.golpeBeat = b; son('coco_golpe', { v: 0.5, varia: 0, tono: -3 }); this.escena.pulso = 1; } }
    let v = 0, a = 0; for (const z of m.zonas) { const d = Math.max(0, z.x - j.x, j.x - z.x - z.w) + Math.max(0, z.y - j.y, j.y - z.y - z.h); if (z.tipo === 'viento') v = Math.max(v, 1 - d / 320); if (z.tipo === 'agua' || z.tipo === 'rio') a = Math.max(a, 1 - d / 320); }
    lazo('viento', Math.max(0, v) * 0.35 + (n.viaje?.modo === 'vuela' ? 0.25 : 0)); lazo('lava', m.marea?.tipo === 'lava' ? Math.max(0, 1 - (m.marea.y - j.y) / 900) * 0.6 : 0); if (a > 0.3 && Math.random() < 0.012) son('agua', { v: a * 0.12 });
  }
  // Algo que pasa dentro de un rato del juego, no del reloj de la pared: en pausa espera.
  luego(t, f) { this.cita = { t, f, m: this.m }; }
  camaraLenta(k, t) { this.lento = k; this.tLento = t; }
  moverGente(dt) {
    const m = this.m, j = m.j, e = this.escena;
    this.andan.forEach((v, i) => { const a = m.andantes[i]; v.raiz.position.set(a.x, a.y + 2); v.mover(dt, { aturdido: a.aturdido > 0, boca: Math.abs(j.x - a.x) < 200 ? 'boca_grita' : 'boca_contenta', mira: [Math.sign(j.x - a.x), 0] }); });
    this.corren.forEach((v, i) => { const f = m.fuga[i]; v.raiz.position.set(f.x, f.y + 2); v.raiz.visible = !f.atrapado || m.t - f.t < 1.2; if (f.tren || f.vagon) { v.t += dt; for (const k in v.p) if (k.startsWith('rueda')) v.p[k].rot += (f.v * dt) / 22; if (v.p.cuerpo) v.p.cuerpo.dy = Math.sin(v.t * 18) * 1.5; v.raiz.rotation = f.atrapado ? Math.min(0.5, (m.t - f.t)) : 0; v.aplicar(); if (f.tren && Math.random() < dt * 9) e.chispa('humo', f.x + 60, f.y - 150, { color: 0xfff0dc, vx: -120, vy: -120, d: 0.9, e0: 0.6, e1: 1.6, a: 0.7 }); return; }
      v.mover(dt, { corre: f.v > 60 && !f.cansado, aturdido: f.atrapado, boca: f.cansado ? 'boca_nervios' : 'boca_grita', mira: [Math.sign(j.x - f.x), 0] }); if (f.cansado && Math.random() < dt * 8) e.chispa('gota', f.x + (Math.random() - 0.5) * 40, f.y - 80, { color: 0x8fdcff, vy: -90, vx: (Math.random() - 0.5) * 120, g: 600, d: 0.5, e0: 0.8 }); });
    for (const q of this.vecinos) {
      const cerca = Math.abs(j.x - q.v.raiz.x) < 170; q.cerca = cerca;
      if (q.v.bailar) { q.v.bailar(m.t * 5.9 + q.x); continue; }
      if (q.baila) { const w = m.t * 11.7; q.v.mover(dt, { corre: false, boca: 'boca_contenta', mira: [0, 0] }); q.v.p.cuerpo.rot += Math.sin(w + q.x) * 0.2; q.v.p.cuerpo.dy -= Math.abs(Math.sin(w)) * 16; q.v.p.brazo_i.rot = 2.2 + Math.sin(w) * 0.6; q.v.p.brazo_d.rot = -2.2 + Math.sin(w) * 0.6; q.v.aplicar(); }
      else q.v.mover(dt, { habla: this.hablando === q.quien, feliz: cerca });
      if (q.quien === 'tuca') q.v.raiz.scale.x = Math.abs(q.v.raiz.scale.y) * (j.x < q.x ? -1 : 1);
      if (q.quien === 'tortuga') {
        this.tz = (this.tz || 0) + dt; if (this.tz > 0.9) { this.tz = 0; if (Math.abs(q.x - e.cam.x) < e.vw / 2) e.letrero('z', q.x + 60, q.y - 90, { tam: 26, color: 0xcfe8ff, d: 1.5 }); if (cerca && j.quieto > 5) e.letrero('z', j.x + 30, j.y - 110, { tam: 26, color: 0xffffff, d: 1.5 }); }
        if (cerca && j.quieto > 8 && !this.fin) { j.quieto = 0; this.vig.dar(1); }
      }
    }
    if (this.focos) this.focos.forEach((s, i) => s.position.set(750 + Math.sin(m.t * (0.7 + i * 0.13) + i * 2) * 620, -420 + Math.cos(m.t * (0.9 + i * 0.1) + i) * 330));
  }
  // ---- sucesos ----
  suceso(v) {
    const e = this.escena, m = this.m, j = m.j, animal = m.animal; toque(v.tipo, v);
    switch (v.tipo) {
      case 'pinata': son('sombrero', { v: 0.9 }); son('voz_perezoso_yupi', { v: 0.35, tono: 9, espera: 0.25 }); this.ui.grito(L.x.pinata); if ((G.vistos.pinata = (G.vistos.pinata || 0) + 1) < 4) this.luego(1.1, () => m.pin?.golpes === 0 && this.ui.nota(L.x.pinataR)); break;
      case 'pinataGolpe': son('coco_golpe', { v: 1, tono: v.n * 3 - 3 }); son('caer', { v: 0.6, tono: 6 }); nota(v.n * 2 + 2, 0.9); e.reaccionar('banana', 0.5); e.cam.golpe = 0.55 + v.n * 0.15; this.congela = 0.05 + v.n * 0.02; if (v.n < 3) e.letrero(`${v.n}`, v.x, v.y - 60, { tam: 70, color: 0xffe14d, d: 0.7 });
        for (let i = 0; i < 9 + v.n * 5; i++) e.chispa('papelito', v.x, v.y, { color: COLORES[i % 5], vx: (Math.random() - 0.5) * 620, vy: -Math.random() * 460, g: 620, roce: 1.2, d: 1.1, e0: 1.2, e1: 0.8, giro: 10 }); break;
      case 'pinataRota': son('coco_rompe', { v: 1 }); son('secreto', { v: 0.9, tono: 3 }); son(`voz_${animal}_yupi`, { v: 1, espera: 0.12 }); this.camaraLenta(0.35, 0.55); e.cam.golpe = 1; e.cam.tz = 0.9; this.luego(1.6, () => { if (!(m.frenesi > 0)) e.cam.tz = 1; }); e.letrero(L.x.pinataSi, v.x, v.y - 80, { tam: 60, color: 0xffe14d, d: 1.3 });
        for (let i = 0; i < 46; i++) e.chispa(i % 3 ? 'papelito' : `pinata/papel${i % 9 / 3 + 1}.webp`, v.x, v.y, { color: i % 3 ? COLORES[i % 5] : 0xffffff, vx: (Math.random() - 0.5) * 1100, vy: -100 - Math.random() * 760, g: 560, roce: 1.4, d: 1.9, e0: 1.5, e1: 1, giro: 12 }); break;
      case 'dulce': son('burbuja', { v: 0.7, tono: v.n }); nota(v.n, 0.7); e.estallido('estrella', v.x, v.y, 5, 260, { color: 0xffe14d, d: 0.4, roce: 2 }); break;
      case 'dulcesTodos': son('victoria', { v: 0.5 }); e.reaccionar('fiesta', 1.3); e.letrero(L.x.dulcesT, v.x, v.y - 150, { tam: 44, color: 0xb8ffb0, d: 1.3 }); break;
      case 'salto': son('salto', { v: 0.6 }); e.estallido('humo', v.x, v.y, 5, 90, { color: 0xf6e7c8, d: 0.35, e0: 0.5, e1: 1, a: 0.7, dir: -1.57, abre: 3 }); break;
      case 'aleteo': son('viaje_salto', { v: 0.6, tono: 7 }); e.estallido('hojita', v.x, v.y - 10, 6, 220, { color: 0xffffff, d: 0.4, dir: 1.57, abre: 1.6 }); e.jug.pose.ey = 1.2; e.jug.pose.ex = 0.86; break;
      case 'doble': son('salto', { v: 0.7, tono: 5 }); e.estallido('estrella', v.x, v.y - 10, 7, 200, { color: 0xffe14d, d: 0.4 }); break;
      case 'aterriza': { const k = Math.min(1, v.vy / 1100); if (k > 0.2) { son('pasto', { v: 0.25 + k * 0.5 }); e.estallido('humo', v.x, v.y, 4 + k * 8, 160 * k + 40, { color: 0xf6e7c8, d: 0.4, e0: 0.5, e1: 1.1, a: 0.7, dir: -1.57, abre: 3.6 }); e.jug.pose.ey = 1 - k * 0.42; e.jug.pose.ex = 1 + k * 0.36; if (v.s.tipo === 'rama') { son('rama', { v: 0.35 }); e.estallido('hojita', v.x, v.y + 10, 5, 160, { color: 0x7ccb4a, g: 500, d: 0.9 }); } } break; }
      case 'agarre': if (v.brote && m.combo < 6 && m.nivel.tipo === 'arbol' && !G.vistos.brote) { G.vistos.brote = 1; this.ui.nota(L.x.tallito, true); } son('agarre', { v: 0.7 }); son('rama', { v: 0.3, varia: 0.12 }); e.estallido('hojita', v.c.x, v.c.y - 30, 6, 190, { color: 0x7ccb4a, g: 420, d: 0.9, roce: 1 }); e.reaccion = null; break;
      case 'vuelo': {
        const a = Math.atan2(j.vy, j.vx); son('pluc' + (1 + Math.floor(Math.random() * 3)), { v: v.brote ? 0.45 : 0.95 });
        e.estallido('raya', j.x, j.y - 80, 6, 420, { dir: a + Math.PI, abre: 0.9, color: 0xffffff, d: 0.25, e0: 1.1, e1: 0.3 }); e.vGiro = v.rayo ? 0 : j.mira * 11; e.giro = 0; e.jug.pose.ey = 1.3; e.jug.pose.ex = 0.78; if (!v.brote) this.congela = 0.035;
        break; }
      case 'fruta': this.comer(v); break;
      case 'zas': if (v.brote) { son('zas', { v: 0.35 }); e.estallido('estrella', v.x, v.y, 5, 320, { color: 0xffe14d, d: 0.4, e0: 0.8, roce: 2 }); break; } // en una ramita ya cortada solo ayuda a subir
        son('zas', { v: 0.8 }); e.estallido('estrella', v.x, v.y, 14, 520, { color: 0xffe14d, d: 0.55, e0: 1.2, roce: 2 }); e.cam.golpe = 0.8; this.congela = 0.07; break;
      case 'resorteListo': break;
      case 'resorte': son('salto', { v: 1, tono: -7 }); son('caer', { v: 0.5, tono: 5 }); son(`voz_${animal}_yupi`, { v: 0.7, espera: 0.1 }); e.estallido('hojita', v.x, v.y - 30, 18, 520, { color: 0xffa0c0, d: 1, dir: -1.57, abre: 1.6, g: 500 }); e.cam.golpe = 0.6; break;
      case 'rescate': son('hoja', { v: 0.8 }); son(`voz_${animal}_yupi`, { v: 0.6, espera: 0.2 }); e.estallido('hojita', v.x, v.y - 40, 10, 300, { color: 0xffffff, d: 0.8, g: 300 }); break;
      case 'geiser': if (Math.abs(v.z.y + v.z.h - j.y) < 700) son('caer', { v: 0.45, tono: -8 }); break;
      case 'hongo': son('salto', { v: 0.8, tono: -4 }); e.estallido('estrella', v.x, v.y, 8, 260, { color: 0xff8fa0, d: 0.4 }); e.vGiro = j.mira * 12; break;
      case 'entrega': son('agarre', { v: 0.6, tono: Math.min(12, v.n) }); nota(v.n - 1, 0.8); e.ex.alCesto(v); if (v.n > 1) e.letrero(`+${v.n * 100}`, v.x, v.y - 150 - v.n * 16, { tam: 22 + Math.min(v.n, 12) * 2, color: 0xffe14d, d: 0.5 }); break;
      case 'entregado': if (v.n > 2) { son('pedido_si', { v: 0.8 }); e.letrero(L.x.torreN(v.n), v.x, v.y - 230, { tam: 50, color: 0xffe14d, d: 1.3 }); e.reaccionar('fiesta', 1); if (v.n > 5) son(`voz_${animal}_yupi`, { v: 0.8, espera: 0.2 }); e.estallido('estrella', v.x, v.y - 90, 8 + v.n * 2, 420, { color: 0xffe14d, d: 0.8, roce: 1.4 }); } break;
      case 'ladronEntra': son('viaje_salto', { v: 0.7, tono: -3 }); break;
      case 'robo': son('pluc2', { v: 0.7, tono: -4 }); e.estallido('hojita', v.x, v.y, 7, 220, { color: 0x7ccb4a, g: 500, d: 0.8 }); e.letrero(L.x.robo, v.x, v.y - 60, { tam: 32, color: 0xff8a6a, d: 0.9 }); break;
      case 'atrapaLadron': son('zas', { v: 0.9 }); son('puaj', { v: 0.6, tono: 6 }); e.letrero(L.x.atrape(v.n), v.x, v.y - 90, { tam: 54, color: 0xffe14d, d: 1.2 }); e.estallido('estrella', v.x, v.y, 14 + v.n * 6, 560, { color: 0xffe14d, d: 0.8, roce: 1.5 }); e.cam.golpe = 1; this.congela = 0.08; this.camaraLenta(0.35, 0.35); this.ui.salta(); break;
      case 'plaf': son('puaj', { v: 0.7, tono: -2 }); this.mostrarCara('puaj', 0x9a7350, 0.9); e.letrero(L.x.plaf, v.x, v.y - 50, { tam: 40, color: 0xd8b48a, d: 0.9 }); e.estallido('gota', v.x, v.y, 18, 380, { color: 0x8a5a34, g: 1100, d: 0.7, e0: 1.2 }); break;
      case 'sombraSale': son('viaje_salto', { v: 0.6, tono: -8 }); e.estallido('humo', v.x, v.y - 40, 12, 180, { color: 0x4a2470, d: 0.7, e0: 0.8, e1: 1.6, a: 0.8 }); break;
      case 'sombraAlcanza': e.letrero(L.x.sombraYa, v.x, v.y - 140, { tam: 40, color: 0xd9b0ff, d: 1 }); e.estallido('humo', v.x, v.y - 40, 16, 300, { color: 0x4a2470, d: 0.7, e0: 1, e1: 1.8, a: 0.9 }); break;
      case 'remate': if ((G.vistos.remate = (G.vistos.remate || 0) + 1) <= 4) this.ui.nota(() => L.x.remate(Math.max(1, m.total - m.frutas))); break;
      case 'jugoLleno': son('hoja', { v: 0.9, tono: 5 }); break;
      case 'frenesi': son('secreto', { v: 0.8, tono: 4 }); son(`voz_${animal}_yupi`, { v: 1, espera: 0.1 }); if (!m.nivel.ritmo) acelerar(1.16); e.cam.tz = 0.84; e.cam.vel = 5; e.cam.golpe = 1; this.congela = 0.12; this.camaraLenta(0.3, 0.35); e.reaccionar('fiesta', 9); this.ui.grito(m.solo ? L.x.jugoSolo : L.x.frenesis[(v.z || 1) - 1]); e.estallido('estrella', v.x, v.y, 34, 760, { color: 0xffe14d, d: 0.9, e0: 1.5, roce: 1.6 }); break;
      case 'frenesiFin': acelerar(1); if (!this.fin) e.cam.tz = 1; e.reaccion = null; if (v.n > 2 && !m.terminado && !m.ultima && !['viene', 'esta'].includes(m.pin?.est) && !e.textos.some((o) => o.d - o.vida > 0.3 && o.tam > 40)) { son('pedido_si', { v: 0.8 }); this.ui.cEl.style.opacity = 0; this.ui.hudEl.querySelector('.grito')?.remove(); e.letrero(L.x.deUnJalon(v.n), j.x, j.y - 210, { tam: 34, color: 0xffe14d, d: 1 }); } break;
      case 'boing': son('salto', { v: 0.9, tono: 2 }); son('puaj', { v: 0.45, tono: 8 }); nota(m.combo); e.estallido('gota', v.x, v.y, 10, 420, { color: JUGO[v.verdura] || 0x6fbf4a, g: 900, d: 0.6 }); e.cam.golpe = 0.6; this.huye(v); break;
      case 'sudor': son('sudor', { v: 0.35 }); break;
      case 'puaj': {
        const t = L.puaj[v.verdura] || L.puaj.pepino; son('mordida', { v: 0.7 }); son('puaj', { v: 0.8, espera: 0.08 }); son(`voz_${animal}_puaj`, { v: 0.8, espera: 0.15 });
        e.reaccionar('puaj', 1.1); this.mostrarCara('puaj', 0x8fbf4a, 1.25); const van = G.vistos.puaj || 0; if (van < 2 && !m.terminado) { G.vistos.puaj = van + 1; this.ui.nota(L.x.verduraNo, true); } /* las dos primeras veces se explica; el chiste, después */ else if (!m.terminado) e.letrero(t[Math.min(v.seguidas - 1, t.length - 1)], v.x, v.y - 70, { tam: 25, color: 0xfff4dc, d: 1.7, ancho: 330 }); e.estallido('gota', v.x, v.y, 14, 330, { color: JUGO[v.verdura] || 0x6fbf4a, g: 900, d: 0.7 }); e.cam.golpe = 0.9; this.congela = 0.08; if (v.verdura === 'pepino') son('resbala', { v: 0.6, espera: 0.4 }); this.huye(v); agachar(0.8); break; }
      case 'golpe': son(`voz_${animal}_uy`, { v: 0.9 }); e.reaccionar('golpe', 1); e.cam.golpe = 1; this.congela = 0.07; break;
      case 'pisoton': son('pluc1', { tono: -5 }); son('puaj', { v: 0.4, tono: 6 }); nota(m.combo); e.letrero('+200', v.x, v.y - 90, { tam: 32 }); e.estallido('gota', v.x, v.y - 30, 10, 300, { color: 0x6fbf4a, g: 900, d: 0.6 }); e.vGiro = j.mira * 12; break;
      case 'cocazo': son('coco_golpe'); e.letrero(`${L.poc} +300`, v.a.x, v.a.y - 100, { tam: 36, color: 0xffe14d }); e.estallido('estrella', v.a.x, v.a.y - 70, 9, 300, { color: 0xffe14d, d: 0.6 }); break;
      case 'cocoBota': son('coco_golpe', { v: Math.min(0.8, v.v / 1000) }); e.estallido('humo', v.x, v.y, 5, 120, { color: 0xf6e7c8, d: 0.35, e0: 0.4, e1: 0.9, a: 0.6, dir: -1.57, abre: 3 }); break;
      case 'rompe': son('coco_rompe', { v: 1 }); e.cam.golpe = 1; for (let i = 0; i < 14; i++) e.chispa('punto', v.b.x + Math.random() * v.b.w, v.b.y + Math.random() * v.b.h, { color: i % 2 ? 0xb9824e : 0x8a5a34, vx: (Math.random() - 0.5) * 600, vy: -200 - Math.random() * 400, g: 1600, d: 0.9, e0: 1.6, e1: 0.8 }); break;
      case 'quiebra': son('coco_rompe', { v: 0.7, tono: 4 }); son('caer', { v: 0.3 }); break;
      case 'cruje': son('rama', { v: 0.9, tono: 3 }); break;
      case 'recoge': son('agarre', { tono: 7, v: 0.6 }); e.estallido('estrella', v.x, v.y - 20, 4, 160, { color: 0xffffff, d: 0.35, e0: 0.7 }); this.ui.salta(); break;
      case 'comboFin': if (!G.vistos.racha && !m.vigia) { G.vistos.racha = 1; this.ui.nota(L.x.rachaBaja); } if (v.combo > 4) son(`voz_${animal}_yupi`, { v: 0.6 }); break;
      case 'comboRoto': if (m.nivel.viaje && (G.vistos.sinX = (G.vistos.sinX || 0) + 1) < 3) this.ui.nota(L.x.sinX, true); if (m.nivel.torre && m.sueltas.length > 1) e.letrero(L.x.torreCae, m.j.x, m.j.y - 150, { tam: 44, color: 0xff8a6a, d: 1.1 }); else if (m.sueltas.length) e.letrero('−1', m.j.x, m.j.y - 130, { tam: 46, color: 0xff8a6a, d: 1.1 }); son('frutas_ruedan', { v: 0.7 }); break;
      case 'casi': son('viaje_salto', { v: 0.5, tono: 4 }); e.letrero(`${L.x.casi} +150`, v.x, v.y - 40, { tam: 26, color: 0xb8ffb0, d: 0.8 }); if (!G.vistos.casi && !hecho('r1a9')) { G.vistos.casi = 1; this.ui.nota(L.x.verduraNo); } break;
      case 'propina': this.apuntaGanado(); son('hoja', { v: 0.7 }); this.ui.cartel(L.x.ganado, L.x.propinaQue, 20); this.ui.eCartel.classList.add('espera', 'alto'); this.ui.cuenta(); break;
      case 'pedidoSi': son('pedido_si', { v: 0.8 }); this.ui.pedido(m, 1); break;
      case 'cansada': if (!v.era && !v.c.dorada && !m.ultima && !m.terminado && m.nivel.tipo === 'arbol' && !G.vistos.cansada) { G.vistos.cansada = 1; this.ui.nota(L.x.seLaComio, true); } break;
      case 'cocoNada': if ((G.vistos.nada || 0) < 3) { G.vistos.nada = (G.vistos.nada || 0) + 1; this.ui.nota(L.x.cocoNada); } break;
      case 'cayo': if (!G.vistos.cayo && m.cor !== 0) { G.vistos.cayo = 1; this.ui.nota(L.x.cayo); } break;
      case 'pedidoNo': son('pedido_no', { v: 0.6 }); e.letrero(L.x.noToca, m.j.x, m.j.y - 170, { tam: 30, color: 0xff8a6a, d: 0.9 }); this.ui.pedido(m, -1); break;
      case 'corazon': if (v.n > 0) { son('pedido_si', { v: 0.8 }); e.letrero('♥', v.x, v.y - 60, { tam: 60, color: 0xff6a7a, d: 1.1 }); } else { e.letrero('−♥', v.x, v.y - 70, { tam: 54, color: 0xff6a7a, d: 1 }); this.camaraLenta(0.35, 0.3); if (!G.vistos.cor && !this.corrida && m.cor) { G.vistos.cor = 1; this.ui.nota(cuida()); } } break;
      case 'ultimoSalto': son('secreto', { v: 0.9, tono: -5 }); son(`voz_${animal}_uy`, { v: 0.9 }); this.camaraLenta(0.3, 1.1); e.cam.golpe = 1; e.cam.tz = 0.86; e.cam.vel = 5; e.estallido('estrella', v.x, v.y - 40, 22, 620, { color: 0xff6a7a, d: 0.9, roce: 1.4 }); break;
      case 'salva': son('zas', { v: 0.8, tono: v.n * 3 }); this.camaraLenta(0.45, 0.25); break;
      case 'salvado': son('flor', { v: 1 }); son(`voz_${animal}_yupi`, { v: 1, espera: 0.1 }); e.cam.tz = 1; e.letrero(nombreSalvado(), v.x, v.y - 90, { tam: 62, color: 0xffe14d, d: 1.4 }); e.estallido('estrella', v.x, v.y, 34, 700, { color: 0xffe14d, d: 1, roce: 1.4 }); break;
      case 'cascara': son('coco_rompe', { v: 0.8 }); e.estallido('punto', v.x, v.y, 16, 420, { color: 0xffe14d, g: 900, d: 0.7 }); break;
      case 'estalla': e.cam.golpe = Math.max(e.cam.golpe || 0, 0.45); e.estallido('punto', v.x, v.y, 9, 520, { color: 0xff7a3d, d: 0.45, e0: 1.5, roce: 2 }); e.estallido('estrella', v.x, v.y, 5, 420, { color: 0xffd84a, d: 0.5, roce: 2 }); break;
      case 'cadena': e.cam.golpe = 0.5; for (let i = 1; i < 9; i++) e.chispa('estrella', v.x + (v.x1 - v.x) * i / 9, v.y + (v.y1 - v.y) * i / 9, { color: 0xffe14d, d: 0.35 + i * 0.03, e0: 1.1, e1: 0.2 }); break;
      case 'iman': son('agarre', { v: 0.3, tono: 7 }); break;
      case 'falla': if (this.corrida) { const c = this.corrida; son(`voz_${animal}_uy`, { v: 1 }); tocar(null); this.camaraLenta(0.25, 0.9); this.luego(1.2, () => final(this.ui, c, m)); break; }
        G.fallos = [m.nivel.id, (G.fallos?.[0] === m.nivel.id ? G.fallos[1] : 0) + 1]; guardar(); if (m.cor === 0) this.camaraLenta(0.3, 0.5);
        son(`voz_${animal}_uy`, { v: 0.9 }); if (m.cor !== 0) this.ui.cartel(L.x.seAcabo[m.nivel.ladoB] || L.x.otraVez, '', 1.2); this.luego(1.1, () => perdida(this.ui, m, () => this.abrir(m.nivel.id, { nuevo: true }))); break;
      case 'marea': son(m.marea.tipo === 'lava' ? 'jefe_golpe' : 'agua', { v: 0.8 }); son(`voz_${animal}_uy`, { v: 0.9 }); e.reaccionar('golpe', 0.9); e.cam.golpe = 1; e.estallido(m.marea.tipo === 'agua' ? 'gota' : 'humo', v.x, v.y, 18, 420, { color: { agua: 0xbfeaff, lava: 0xffb04a, niebla: 0xf4ffff }[m.marea.tipo], g: 700, d: 0.8, dir: -1.57, abre: 2.2 }); break;
      case 'nada': son('burbuja', { v: 0.6 }); e.estallido('zonas/burbuja.webp', v.x, v.y - 40, 4, 120, { d: 0.7, e0: 0.4, e1: 0.8, a: 0.8 }); break;
      case 'jefeListo': son('hoja', { v: 0.8 }); { const [x, y] = e.aPantalla(v.x, v.y); if (m.jefe.oculto || x < 20 || x > innerWidth - 20 || y < 60 || y > innerHeight) break; } e.letrero(L.x.ahora, v.x, v.y - 60, { tam: 46, color: 0xb8ffb0, d: 1.1 }); break;
      case 'vigiaMira': son('sudor', { v: 0.9, tono: -5 }); this.ui.cartel(L.x.vigiaYa, '', 0.9); break;
      case 'ruge': son('sudor', { v: 1, tono: -10 }); e.reaccionar('puaj', 0.5); if ((G.vistos.ruge = (G.vistos.ruge || 0) + 1) < 6) e.letrero(L.x.ruge, v.x, v.y - 40, { tam: 30, color: 0xffb04a, d: 0.9 }); break;
      case 'hambre': son(`voz_${animal}_uy`, { v: 0.9 }); e.reaccionar('golpe', 0.9); e.cam.golpe = 0.7; e.letrero(L.x.hambre, v.x, v.y - 90, { tam: 46, color: 0xff8a6a, d: 1.1 }); break;
      case 'collar': son('pedido_si', { v: 1 }); [0, 2, 4, 7].forEach((q, i) => setTimeout(() => nota(q + v.n, 0.8), 70 * i)); e.reaccionar('fiesta', 1.2); e.estallido('estrella', v.x, v.y, 26, 560, { color: 0xffe14d, d: 0.9, roce: 1.4 }); if (v.n < v.de) e.letrero(L.x.collar(v.n, v.de), v.x, v.y - 60, { tam: 46, color: 0xffe14d, d: 1.4 }); break;
      case 'cuentas': son('frutas_ruedan', { v: 0.9 }); son(`voz_${animal}_uy`, { v: 0.5 }); e.letrero(L.x.cuentas(v.n), v.x, v.y - 70, { tam: 40, color: 0xff8a6a, d: 1.2 }); for (let i = 0; i < v.n * 3; i++) e.chispa('punto', v.x, v.y, { color: [0xff5a4a, 0xffc928, 0x7fd64a, 0x5cc4c0, 0xff8ac0][i % 5], vx: (Math.random() - 0.5) * 520, vy: -260 - Math.random() * 300, g: 1100, d: 0.9, e0: 1.8, e1: 1.2 }); break;
      case 'repetida': son('boton', { v: 0.6, tono: -6 }); e.letrero(L.x.repetida, v.x, v.y - 50, { tam: 30, color: 0xffd8a0, d: 0.9 }); break;
      case 'antojo': son('mordida', { v: 0.9 }); nota(9, 0.8); e.letrero(L.x.antojo, v.x, v.y - 60, { tam: 40, color: 0xb8ffb0, d: 1 }); break;
      case 'nubeMarca': son('sudor', { v: 0.8, tono: 4 }); break;
      case 'rayo': son('jefe_golpe', { v: v.da ? 1 : 0.75, tono: -7 }); son('coco_rompe', { v: 0.6, tono: -5, espera: 0.03 }); e.cam.golpe = v.da ? 1 : 0.6; e.estallido('punto', v.x, v.y, 14, 460, { color: 0xfff0a0, g: 700, d: 0.5 }); break;
      case 'verduraRayo': son('puaj', { v: 0.7, tono: 8 }); e.letrero(`${L.x.susto} +${v.pts}`, v.x, v.y - 60, { tam: 34, color: 0xffe14d, d: 1.1 }); e.estallido('hojita', v.x, v.y, 12, 420, { color: 0x9be36a, d: 0.7, e0: 1.1 }); break;
      case 'vigiaDuerme': son('boton', { v: 0.4, tono: 5 }); break;
      case 'pillado': this.ui.cartel(v.suave ? L.x.avisado : L.x.cachado, '', v.suave ? 1.6 : 1); break;
      case 'jefeTira': son('viaje_salto', { v: 0.5, tono: -6 }); break;
      case 'jefeGolpe': son(v.vidas ? 'jefe_golpe' : 'jefe_fin', { v: 1 }); e.letrero(L.poc, v.x, v.y - 50, { tam: 70, color: 0xffe14d, d: 0.9 }); e.estallido('estrella', v.x, v.y, 26, 620, { color: 0xffe14d, d: 0.9, roce: 1.4 }); e.cam.golpe = 1; this.congela = 0.1; this.camaraLenta(0.3, v.vidas ? 0.4 : 1.1); if (!v.vidas && m.jefe) e.ver = { o: m.jefe, t: 0.9 }; break;
      case 'jefeRebota': son('salto', { v: 0.8, tono: -6 }); break;
      case 'verde': son('rama', { v: 0.5, tono: 5 }); break;
      case 'encarama': son('pasto', { v: 0.3 }); break;
      case 'viajeSalto': son('viaje_salto', { v: 0.6 }); e.estallido('humo', v.x, v.y, 5, 110, { color: 0xffffff, d: 0.35, e0: 0.5, e1: 1, a: 0.7 }); break;
      case 'toc': son('coco_golpe', { v: 0.9, tono: v.n * 3 }); break;
      case 'aLaDorada': son('zas', { v: 0.6, tono: 3 }); e.estallido('estrella', v.x, v.y, 12, 420, { color: 0xffe14d, d: 0.5, roce: 2 }); break;
      case 'jefeAvisa': son('sudor', { v: 0.8, tono: -4 }); if ((G.vistos.pisa = (G.vistos.pisa || 0) + 1) < 5) e.letrero(L.x.pisa, v.x, v.y - 40, { tam: 44, color: 0xffb04a, d: 0.9 }); break;
      case 'sueltaCoco': son('coco_rompe', { v: 0.6, tono: 3 }); if (v.n < 3) e.letrero(L.x.pisa, v.x - 60, v.y - 40, { tam: 34, color: 0xffb04a, d: 1 }); break;
      case 'jefePisa': son('jefe_golpe', { v: 0.9, tono: -6 }); toque('golpe', v); e.cam.golpe = 1; e.estallido('humo', v.x, v.y, 16, 420, { color: 0xf6e7c8, d: 0.6, e0: 0.9, e1: 2, a: 0.7, dir: -1.57, abre: 3.4 }); break;
      case 'pinataAdios': son('viento', { v: 0.3 }); break;
      case 'cansancio': son('sudor', { v: 0.6 }); e.letrero(L.x.seCanso, v.f.x, v.f.y - 150, { tam: 34, color: 0xffe14d, d: 1.5 }); break;
      case 'atrapa': son('zas', { v: 0.9 }); son('puaj', { v: 0.6, tono: 5 }); e.letrero(`${v.n}!`, v.x, v.y - 140, { tam: 80, color: 0xffe14d, d: 1 }); e.estallido('estrella', v.x, v.y - 50, 20, 520, { color: 0xffe14d, d: 0.8, roce: 1.5 }); e.cam.golpe = 1; this.camaraLenta(0.3, 0.5); break;
      case 'completo': this.completar(); break;
    }
  }
  // El vegetal sale corriendo sin disfraz
  huye(v) {
    const e = this.escena, s = e.frutaSprite(v.verdura); s.position.set(v.x, v.y); e.cFx.addChild(s); let t = 0, vy = -500, dir = this.m.j.x < v.x ? 1 : -1;
    const f = (tk) => { const dt = Math.min(0.05, tk.deltaMS / 1000); t += dt; vy += 1700 * dt; if (s.destroyed || t > 1.5) { this.app.ticker.remove(f); if (!s.destroyed) s.destroy(); return; } s.x += dir * 330 * dt; s.y += vy * dt; s.rotation += dir * 9 * dt; }; this.app.ticker.add(f);
  }
  comer(v) {
    const e = this.escena, m = this.m, j = m.j, f = v.fruta, col = JUGO[f];
    son('mordida', { v: 0.55, espera: 0.09 }); nota(v.combo - 1, 0.75);
    if (v.c.rebrote) { if (v.c.comida1 && (G.vistos.rebrote || 0) < 2) { G.vistos.rebrote = (G.vistos.rebrote || 0) + 1; this.ui.nota(L.x.yaLaTenias, true); } v.c.comida1 = true; }
    e.estallido('gota', v.x, v.y, 12, 380, { color: col, g: 1100, d: 0.6, e0: 1.1 });
    if (v.pts && !(m.terminado && m.nivel.pedido) && (!(m.frenesi > 0) || v.dorada)) e.letrero(v.justo && !v.c.dorada && v.pts > 20 ? `${L.zas} ×2 +${v.pts}` : `+${v.pts}`, v.x + (m.nivel.viaje ? -110 : 40), v.y - 10, { tam: 24 + Math.min(v.combo, 10) * (m.nivel.viaje ? 0.6 : 2), color: v.justo ? 0xffe14d : 0xffffff });
    if (v.c.dorada) { son('hoja', { v: 0.8 }); e.estallido('estrella', v.x, v.y, 24, 480, { color: 0xffe14d, d: 0.9, roce: 1.4 }); if (m.nivel.tipo === 'mapa') { G.doradas[m.nivel.id + v.c.i] = 1; guardar(); } this.ui.dorada(m.doradas, v); if (m.nivel.tipo === 'mapa' && m.colg.every((c) => !c.dorada || c.tomado)) setTimeout(() => this.escena === e && this.vig.dar(5), 900); }
    const dur = { limon: 1.25, coco: 0.9, mango: 1.3 }[f] || 0.8; e.reaccionar(f, dur);
    if (m.frenesi > 0) { e.reaccionar('fiesta', 9); this.ui.salta(); return; }
    if (f === 'limon') { son('acido', { v: 0.6, espera: 0.05 }); this.mostrarCara('limon', 0xd7ee4a, 1.15); const calla = m.t - (this.tAcido ?? -9) < 3; this.tAcido = m.t; if (!calla && !(this.ui.tCartel > 0)) e.letrero(L.comer.limon, j.x - j.mira * 120, j.y - 30, { tam: 42, color: 0xeaff6a, d: 0.9 }); }
    if (!G.probadas[f] && m.nivel.tipo === 'arbol') {
      // La primera vez que se prueba una fruta, el mundo se detiene a mirar la cara
      G.probadas[f] = 1; guardar(); this.camaraLenta(0.22, 1); e.cam.vel = 9; e.cam.tz = 1.55; setTimeout(() => { if (this.escena === e) { e.cam.tz = 1; e.cam.vel = 5; } }, 950);
      if (f !== 'limon') this.mostrarCara(f, col, 1.5);
      if (L.comer[f] && f !== 'limon' && !v.justo) e.letrero(L.comer[f], j.x - j.mira * 130, j.y - 20, { tam: 40, color: col, d: 0.7 });
    }
    // La fruta vuela a la boca
    const o = { fruta: f, x: v.x, y: v.y, rot: 0, esc: 1 }; (e.volando ||= []).push(o); let t = 0;
    const g = (tk) => { t += tk.deltaMS / 1000; const u = Math.min(1, t / 0.16); o.x += (j.x + j.mira * 14 - o.x) * 0.45; o.y += (j.y - 55 - o.y) * 0.45; o.esc = 1 - u * 0.75; o.rot += 0.3; if (u >= 1 || this.escena !== e) { this.app.ticker.remove(g); e.volando = (e.volando || []).filter((q) => q !== o); } }; this.app.ticker.add(g);
    this.ui.salta();
  }
  secreto(z, k) {
    if (this.corrida) return; const id = `${z}_${k}`, nuevo = !G.secretos[id], m = this.m, e = this.escena; if (this.fin && k < 3) return; G.secretos[id] = (G.secretos[id] || 0) + 1; guardar();
    if (k === 0 && !zonaAbierta(z)) return; const cuarto = k === 0 ? `r${z}s1` : k === 1 ? `r${z}s2` : null; if (!nuevo && k > 2) return;
    son('secreto', { v: 1 }); agachar(1.6, 0.2); e.estallido('estrella', m.j.x, m.j.y - 60, 30, 620, { color: 0xd9a0ff, d: 1, roce: 1.2 });
    const h = SOMBRERO[id]; if (h && nuevo) { G.sombreros[h] = 1; G.sombrero = h; guardar(); this.vestir(); son('sombrero', { v: 0.8, espera: 0.5 }); } if (k === 5 && nuevo) { G.estelas[z] = 1; G.estela = z; guardar(); this.vestir(); }
    if (m.terminado) this.espera = 1; this.ui.secreto(L.secretos[z][k][0], nuevo, h && nuevo ? `${L.x.nuevoSombrero}: ${L.sombreros[h]}` : k === 5 ? L.x.estela : '', h);
    if (k === 2) { m.lluvia = 9; m.lluviaDe = FIRMA[z]; if (z === 1) { e.jug.trabada = 9; this.mostrarCara('limon', 0xd7ee4a, 2.4); } return; }
    if (!cuarto || m.nivel.tipo === 'secreto') return;
    this.camaraLenta(0.25, 1.4); m.j.invul = 9;
    setTimeout(() => { if (this.m !== m) return; m.j.invul = 1; this.pila.push(m); this.ui.telon(() => this.abrir(cuarto)); }, 1300);
  }
  // Ganado desde ya: si la aplicación se cierra durante el tiempo extra o el festejo, el árbol cuenta igual al volver.
  apuntaGanado() {
    const m = this.m, n = m.nivel; if (!this.corrida && !n.diario && n.tipo !== 'secreto') { const r = resultado(m); if (n.rival) r.hojas[2] = m.tFin <= n.rival.t; if (n.tipo === 'viaje') r.hojas[2] = r.puntos >= n.meta; G.pend = { id: n.id, a: m.animal, r: { puntos: r.puntos, segundos: r.segundos, hojas: r.hojas } }; G.medio = null; delete G.medios?.[n.id]; guardar(); }
  }
  completar() {
    this.ui.hudEl.classList.add('fin');
    this.apuntaGanado();
    this.fin = this.espera ? -1.6 : this.corrida ? 1 : 0.001; this.espera = 0; this.mostro = false; const e = this.escena, m = this.m; e.textos.forEach((o) => { o.vida = o.d; }); son('flor', { v: 1 }); son(`voz_${m.animal}_yupi`, { v: 0.9, espera: 0.3 }); tocar(null); son('hoja', { espera: 0.5 });
    this.camaraLenta(0.35, 0.8); e.cam.tz = 1.35; e.cam.vel = 3; e.florece = 0.01; e.sinGuia = true; e.letrero({ fuga: L.x.vencido, jefe: L.x.vencido, viaje: L.x.llegaste }[m.nivel.tipo] || { cima: this.corrida ? nombrePiso(this.corrida.piso) : L.x.llegaste, cajas: L.x.rotas, pedido: L.x.servido, racha: L.x.collares }[m.nivel.objetivo] || L.hecho, m.j.x, m.j.y - 170, { tam: 56, color: 0xffe14d, d: 1.8 }); e.callado = true;
    const llover = () => { if (this.escena !== e || this.mostro) return; for (let i = 0; i < 4; i++) e.chispa('hojita', e.cam.x + (Math.random() - 0.5) * 700, e.cam.y - 480, { color: [0xffa0c0, 0xffe14d, 0xffffff, 0x9be36a][i], vx: (Math.random() - 0.5) * 120, vy: 180 + Math.random() * 120, d: 2.6, e0: 1.3, e1: 1, giro: 5 }); if (m.j.estado === 'suelo') { e.reaccionar('fiesta', 9); } setTimeout(llover, 90); }; llover();
  }
  terminar() {
    const m = this.m, id = m.nivel.id; delete G.pend;
    if (this.corrida) { this.pausa = true; return descanso(this.ui, this.corrida, m); }
    if (m.nivel.tipo === 'secreto') { const r = resultado(m), viejo = this.pila.pop(); this.ui.telon(async () => { if (viejo) { viejo.puntos += 2000; await this.abrir(viejo.nivel.id, { mundo: viejo }); } else await this.abrir(`r${m.nivel.region}m`); }); return r; }
    this.pausa = true; if (innerHeight >= 700 && innerHeight > innerWidth) { const e = this.escena; e.festeja = { hoja: 0.6 }; e.cam.tz = 1.55; e.cam.vel = 4; e.reaccionar('fiesta', 1e9); e.textos.forEach((o) => { o.vida = o.d; }); } const r = resultado(m); r.comidas = m.colg.filter((c) => c.clase === 'fruta' && (c.tomado || c.rebrote) && !c.perdida).length; if (this.camino) { const f = dejar(id, m.animal, m.tFin, this.camino); if (f && this.yo) r.contraMi = Math.round((f.t - m.tFin) * 10) / 10; } if (m.nivel.rival) { r.gano = m.tFin <= m.nivel.rival.t; r.hojas[2] = r.gano; } if (m.nivel.tipo === 'viaje') r.hojas[2] = r.puntos >= m.nivel.meta; this.ui.resultado(id, r, m.animal);
  }
}
