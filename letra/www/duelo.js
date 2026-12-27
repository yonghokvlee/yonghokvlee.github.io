// Un duelo: qué vuela, quién come y quién va ganando. No dibuja nada; avisa con `ev`.
import { antojo, clase, COSAS } from "./reglas.js";
const M = Math, R = M.random, el = a => a[R() * a.length | 0], lim = (v, a, b) => M.max(a, M.min(b, v)), mez = (a, b, t) => a + (b - a) * t;
const RICOS = () => COSAS.filter(o => ["1f354", "1f355", "1f369", "1f370", "1f349", "1f33d", "1f36a", "1f9c0", "1f32e"].includes(o.k)); // premios del jalón
export const recientes = [], vistas = [];
/** v: vecino · ayuda 0..1 frena al vecino tras perder · mano 0..1 lo apura si se viene ganando fácil · ev(nombre, dato) */
export const crea = (v, { nivel = 1, ayuda = 0, mano = 0, primera = false, enseña = false, ev = () => {} } = {}) => {
  const d = { v, t: 0, fase: "juega", p: 0, dientes: 3, cosas: [], lenguas: [], orden: null, viejo: null, nAnt: 0, com: 0, racha: 0, sig: 9, chile: 0, comidas: 0, total: 0, robos: 0, sale: 0, cambio: 0, tOrden: 0, nubes: [], tiros: [], tb: 5, gracia: 0, nMal: 0, jalon: null, nJalon: 0, tJalon: 8 + R() * 5, sinLetrero: 0, mira: { f: 0, t: 5 }, riv: { t: primera || enseña ? 99 : 2.2, obj: null, prep: 0, asco: 0, turno: 0, ja: 0 }, ultimo: [], fallo: null, primera, pausa: 0, quieto: 0 };
  const dif = lim((nivel - 1) / 7, 0, 1), ritmo = v.ritmo * mez(1.3, .6, dif ** .7) * (1 + ayuda * .7) * (1 - mano * .46), con = q => v.truco === q || v.truco2 === q || (q === "lluvia" && v.llueve) || (q === "iman" && v.iman);
  const buena = c => d.chile > 0 || (d.gracia > 0 && !c.bomba) || c.chile || (d.orden.tipo === "grande" ? c.gr : clase(d.orden, c.o) === 1);
  const nueva = () => { d.nAnt++; const g = antojo(d.nAnt === 1 && v.pide.length > 1 ? [v.pide[0]] : v.pide.length > 2 && d.tipoA ? v.pide.filter(p => p !== d.tipoA) : v.pide, recientes, v.id === "pelusa" || primera); recientes.push(g.id); if (g.tipo === "letra" || g.tipo === "menos") recientes.push(g.l); while (recientes.length > 14) recientes.shift(); d.orden = g; d.tipoA = g.tipo; d.com = 0; d.tOrden = 0; d.meta = con("cambia") ? 2 : g.tipo === "nombre" ? 1 : 4; d.sinLetrero = 0; d.ultimo = []; d.riv.obj = null; if (!d.primera) d.riv.t = M.max(d.riv.t, nivel < 4 && d.nAnt > 1 ? 1.9 : 1.15); ev("orden", g); };
  const cambia = () => { d.viejo = d.orden; d.cambio = .42; const queda = c => c.cogida || c.bomba || c.chile, viejas = d.cosas.filter(c => !queda(c) && !(c.espera > d.t)); d.cosas = d.cosas.filter(queda); ev("cambia", viejas); };
  const lanza = (o, bien, chile) => {
    const suya = ["sube", "rebota", "banda"].find(con), tipo = chile ? "arco" : suya || con("lluvia") ? suya || "lluvia" : con("remolino") ? "giro" : "arco", izq = R() < .5; let mx = .5; for (let i = 0; i < 16; i++) { mx = .16 + R() * .68; if (d.cosas.every(c => c.bomba || M.abs(c.mx - mx) > .26 || c.v > .55)) break; }
    const c = { o, chile, k: chile ? "1f336" : o.k, v: 0, dur: (tipo === "banda" ? 4.2 : tipo === "rebota" ? 3.8 : tipo === "lluvia" || tipo === "sube" ? 3.2 : tipo === "giro" ? 5 : mez(3.5, 2.7, lim(d.nivel / 24, 0, 1))) * (d.chile > 0 ? .62 : 1) * (1 + ayuda * .2) * (1 - mano * .3), tipo, izq, mx, alto: .1 + R() * .55, fase: R() * 7, g: R() * .4 - .2, vg: (R() - .5) * .55, tam: chile ? 1.1 : 1, nace: d.t, hielo: !chile && con("hielo") && d.chile <= 0 ? 1 : 0, caja: !chile && con("caja") && d.chile <= 0, ox: 0, oy: 0 };
    if (d.orden.tipo === "grande" && !chile && d.chile <= 0) { c.gr = bien; c.tam = bien ? 1.5 : .66; } d.cosas.push(c); return c; };
  const saca = fuerza => {
    if (d.chile > 0) { const p = R() < .24 && !d.cosas.some(c => c.popo && c.v < .5); if (!p) return lanza(el(COSAS.filter(o => o.k !== "1f4a9")), true); const c = lanza(COSAS.find(o => o.k === "1f4a9"), true); c.popo = true; return c; }
    const viva = d.cosas.filter(c => !c.cogida && !c.bomba && c.v < .6), hay = viva.filter(buena).length, mala = viva.length - hay, ok = fuerza ?? ((hay < 1 && (dif < .3 || R() < .65 || d.t - (d.tBuena || 0) > 1.1)) || (hay < 2 && mala > 0 && R() < .55)), b = ok ? d.orden.si : d.orden.no, l0 = b.filter(o => !d.ultimo.includes(o.k)), l1 = l0.filter(o => !vistas.includes(o.k)), l = l1.length ? l1 : l0; const o = el(l.length ? l : b); if (ok) d.tBuena = d.t; d.ultimo.push(o.k); if (d.ultimo.length > 6) d.ultimo.shift(); vistas.push(o.k); if (vistas.length > 30) vistas.shift(); return lanza(o, ok); };
  const empuja = n => { d.p = lim(d.p + n * (1 + M.max(0, d.t - 45) / 40), -1, 1); };
  const coge = (c, de) => { c.cogida = de; d.lenguas.push({ c, de, v: 0, turno: d.riv.turno }); ev("lengua", { de, c }); };
  const nCab = v.cara.cabezas || 1;
  const come = l => {
    const c = l.c;
    if (l.de === "el") { if (buena(c)) { empuja(-mez(.75, 1.05, dif) * (1 + mano * .35 - ayuda * .2) / v.m); d.riv.ja = .7; ev("suya", c); if (d.orden.tipo !== "grande") d.total++; } else { d.riv.asco = 1; empuja(.5 / v.m); ev("ascoSuyo", c); } return; }
    if (c.chile) { d.chile = 3.2; d.racha = 0; d.nChile = 1; d.nubes.forEach(n => n.sopla = .01); d.cosas = []; d.riv.obj = null; ev("chile"); return; }
    if (c.popo && d.chile > 0) { d.chile = .001; empuja(-.8 / v.m); d.pausa = .3; d.tJalon = M.max(d.tJalon, d.t + 2); ev("popo", c); return; }
    if (buena(c)) { d.comidas++; d.com++; d.racha++; empuja((d.chile > 0 ? .3 : 1 + (l.robo ? .3 : 0)) / v.m * (1 - mano * .36)); if (l.robo) d.robos++; ev("mia", { c, robo: l.robo }); if (d.primera && d.comidas >= 2 && d.riv.t > 50) d.riv.t = .6; }
    else muerde(c); };
  const muerde = c => { const salva = c.bomba && d.dientes === 1, libre = d.perdon > 0; if (libre) d.perdon--; else if (!salva) d.dientes--; d.nMal++; d.racha = 0; if (!libre) empuja((salva ? -2.2 : -1.3) / v.m); // el último diente solo se pierde por comer mal
     d.fallo = { c, g: d.orden, t: d.t }; d.pausa = .45; ev("mal", c); };
  const pega = q => { const c = q.c; // lo que aventaste llega a la boca del vecino
    if (r0().asco > 0) return ev("esquiva", c); if (!c.bomba && buena(c)) { empuja(-.6 / v.m); d.riv.ja = .7; ev("suya", c); return ev("regalo", c); }
    const punto = c.bomba || !!q.punto; d.riv.asco = punto ? 1.7 : 1.15; d.riv.obj = null; d.riv.t = M.max(d.riv.t, .5); d.nTiros++; if (enseña && d.riv.t > 50) { d.riv.t = 1.4; d.enseña = false; d.cosas = []; d.sale = 1; d.tOrden = 0; } empuja((punto ? 1.35 : .8) / v.m); ev("pum", { c, punto }); }, r0 = () => d.riv; d.nTiros = 0;
  const acaba = gana => { d.fase = gana ? "gana" : "pierde"; d.fin = 0; d.cosas = []; d.lenguas = []; d.tiros = []; d.chile = 0; d.riv.obj = null; ev(d.fase); };
  d.nivel = nivel; d.enseña = enseña; d.perdon = primera || ayuda > 0 ? 1 : 0; // un error gratis al empezar y después de perder
  d.toca = (c, desde) => { // el dedo cayó sobre c
    if (d.fase !== "juega" || c.cogida === "yo" || c.espera > d.t) return false;
    if (d.mira.f === 2) { d.mira.f = 3; d.mira.t = .8; empuja(-.8 / v.m); d.dientes--; d.fallo = { mira: 1, t: d.t }; d.racha = 0; d.pausa = .3; ev("pillo"); return true; }
    if (d.enseña && !buena(c)) { ev("asi", c); return false; } if (c.bomba) return d.tira(c); if (c.abierta && d.t - c.abierta < .3 && !buena(c)) return false; if (c.hielo) { c.hielo = 0; c.mio = d.t + 3; c.quieta = 2.2; if (d.riv.obj === c) { d.riv.obj = null; d.riv.t = M.max(d.riv.t, .8); } ev("rompe", c); return true; } if (c.caja && c.v < .34) { c.caja = false; ev("abre", c); return true; }
    const robo = d.riv.obj === c; if (robo) { d.riv.obj = null; d.riv.t = ritmo * (.4 + R() * .3); d.riv.asco = 0; d.riv.chasco = .6; }
    d.nToques = 1; coge(c, "yo"); d.lenguas.at(-1).robo = robo && buena(c); return true; };
  d.tira = c => { if (d.fase !== "juega" || c.cogida || c.chile) return false; if (d.mira.f === 2) return d.toca(c); if (d.riv.obj === c) d.riv.obj = null; c.cogida = "tiro"; d.tiros.push({ c, v: 0, punto: !!d.riv.obj || d.lenguas.some(l => l.de === "el") }); ev("tira", c); return true; };
  d.jala = () => { const j = d.jalon; if (!j || j.t < .35) return false; j.v += .15; ev("jala"); return true; };
  d.recuerda = () => { d.sinLetrero = 0; };
  d.paso = dt => {
    d.t += dt; if (d.fase !== "juega") { d.fin += dt; return; }
    if (d.enseña && d.t > 14) { d.enseña = false; d.cosas = []; d.sale = 1; d.tOrden = 0; d.riv.t = 1.4; } // si no le sale, que igual juegue
    if (d.pausa > 0) { d.pausa -= dt; dt *= .2; }
    const r = d.riv; for (const k of ["asco", "ja", "chasco"]) r[k] = M.max(0, (r[k] || 0) - dt); d.gracia = M.max(0, d.gracia - dt); if (!d.jalon) { d.sinLetrero += dt; d.tOrden += dt; }
    for (const l of d.lenguas) { l.v += dt / (l.de === "yo" ? .19 : .24); if (l.v >= 1) come(l); } d.lenguas = d.lenguas.filter(l => l.v < 1);
    for (const q of d.tiros) if ((q.v += dt / .3) >= 1) pega(q); d.tiros = d.tiros.filter(q => q.v < 1); if (d.p >= 1) return acaba(true); if (d.p <= -1 || d.dientes <= 0) return acaba(false);
    if (d.jalon) { const j = d.jalon; j.t += dt; if (j.t > .7) j.v -= dt * mez(.18, .3, dif) * (1 + mano * .4) * (1 - ayuda * .4); if (j.v >= 1 || j.v <= -1) { const g = j.v > 0; d.jalon = null; empuja((g ? 3.4 : -2.4) / v.m); d.sale = .3; r.t = 1.3; ev(g ? "jalonSi" : "jalonNo", j.o); } return; }
    if (v.jala && d.t > d.tJalon && d.tOrden > 2 && d.nJalon < (v.jefe ? 2 : 1) && d.cambio <= 0 && d.chile <= 0 && d.mira.f === 0 && r.asco <= 0 && !r.obj && !d.lenguas.length && !d.tiros.length && !d.cosas.some(c => c.bomba)) { d.nJalon++; d.tJalon = d.t + 14; d.cosas = []; d.jalon = { o: el(RICOS()), v: 0, t: 0 }; ev("jalon", d.jalon.o); return; }
    if (d.cambio > 0) { if ((d.cambio -= dt) <= 0) { d.viejo = null; nueva(); const n = d.orden.tipo === "nombre"; const a0 = saca(n ? false : R() < .5); a0.v = -.92 / a0.dur; const a = saca(n ? R() < .35 : undefined); a.v = -1.35 / a.dur; d.sale = n ? 1.5 : 1.3; } return; }
    if (d.chile > 0 && (d.chile -= dt) <= 0) { d.cosas = d.cosas.filter(c => c.cogida); d.gracia = .7; d.sale = .35; ev("finChile"); }
    if (con("mira") && d.chile <= 0) { const m = d.mira; m.t -= dt; if (m.t <= 0) { if (m.f === 0 && d.cosas.some(c => c.bomba)) m.t = .3; else if (m.f === 0) { m.f = 1; m.t = .95; r.obj = null; ev("avisa"); } else if (m.f === 1) { m.f = 2; m.t = v.id === "ninja" ? 1.3 : 1.7; ev("mira"); } else { if (m.f === 2 && d.nToques) empuja(.3 / v.m); d.nToques = 0; m.f = 0; m.t = 4 + R() * 3; ev("yaNo"); } } }
    if (v.tira && d.chile <= 0 && d.mira.f === 0 && r.asco <= 0 && d.tOrden > 1.1 && (d.tb -= dt) <= 0) { d.tb = 5 + R() * 3; const o = el(d.orden.no); d.cosas.push({ o, k: o.k, bomba: true, v: 0, dur: mez(2, 1.5, dif), g: 0, vg: 5, tam: 1.05, nace: d.t, fase: R() * 7, mx: .5, izq: R() < .5, ox: 0, oy: 0 }); ev("bomba"); }
    if (con("gas")) { if (d.nubes.length < 3 && R() < dt * .8) d.nubes.push({ x: R() < .5 ? -.2 : 1.2, y: .1 + R() * .8, vx: .1 + R() * .08, r: .8 + R() * .5, v: 0, f: R() * 7 }); for (const n of d.nubes) { if (n.dir == null) n.dir = n.x < 0 ? 1 : -1; n.x += n.dir * n.vx * dt; n.v = M.min(1, n.v + dt * 2); if (n.sopla) n.sopla += dt * 3; } d.nubes = d.nubes.filter(n => n.x > -.4 && n.x < 1.4 && !(n.sopla > 1)); }
    d.sale -= dt; const max = d.chile > 0 ? 9 : 4 + (nCab > 1), tope = d.cosas.filter(c => !c.cogida && !c.bomba).length;
    if (d.sale <= 0 && tope < max) { if (nivel > 3 && !d.nChile && d.racha >= d.sig && d.chile <= 0 && !d.cosas.some(c => c.chile)) { d.sig = d.racha + 5; lanza(null, true, true); ev("hayChile"); } else saca(); d.sale = d.chile > 0 ? .16 : mez(.72, .5, lim(d.nivel / 24, 0, 1)); }
    if (d.chile <= 0 && r.asco <= 0 && d.mira.f === 0) {
      if (r.obj) { r.prep -= dt; if (r.obj.cogida || r.obj.v > .93) { r.obj = null; r.t = .4; } else if (r.prep <= 0) { if (r.obj.hielo) { r.obj.hielo = 0; r.prep = .5; ev("rompe", r.obj); } else { coge(r.obj, "el"); r.obj = null; r.turno = (r.turno + 1) % nCab; r.t = ritmo * (.75 + R() * .5) * (d.p < -.6 ? 1.4 : d.p > .6 ? .55 : d.p > .25 ? .72 : 1); } } }
      else if ((r.t -= dt) <= 0) { const vis = d.cosas.filter(c => !c.cogida && !c.chile && !c.bomba && !(c.mio > d.t) && !(c.caja && c.v < .34) && c.v > .16 && c.v < .66), bien = vis.filter(buena), yerra = R() < lim(.24 - nivel * .005 - mano * .06 + ayuda * .1, .06, .34); const c = el(yerra ? vis.filter(c => !buena(c)) : bien); if (c) { r.obj = c; r.prep = r.prep0 = mez(.72, .5, lim(d.nivel / 24, 0, 1)) + ayuda * .25 - mano * .12; ev("apunta", c); } else r.t = .15; } }
    if (con("iman") && d.chile <= 0 && r.asco <= 0) for (const c of d.cosas) if (!c.cogida && !c.chile && c.v > .97 && buena(c)) { coge(c, "el"); }
    for (const c of d.cosas) if (!c.cogida) { if (c.espera > d.t) { c.nace = d.t; continue; } if (d.enseña && c.v > .5) continue; if (c.quieta > 0) { c.quieta -= dt; continue; } c.v += dt / c.dur * (d.mira.f === 2 ? .2 : 1); c.g += c.vg * dt; if (c.caja && c.v > .34) { c.caja = false; c.abierta = d.t; ev("abre", c); } }
    for (const c of d.cosas) if (c.bomba && !c.cogida && c.v >= 1) muerde(c); d.cosas = d.cosas.filter(c => !c.cogida && c.v < 1);
    if (d.chile <= 0 && !d.lenguas.length && !d.tiros.length && (d.com >= d.meta || d.tOrden > (con("cambia") ? 7 : 12)) && !r.obj && !d.cosas.some(c => c.bomba)) cambia();
  };
  d.buena = buena; d.con = con; d.empieza = () => { nueva(); const a = primera ? lanza(el(d.orden.si.filter(o => o.l[0] === d.orden.l && o.n.length === 1 && o.k !== "1f4a9")), true) : saca(true); a.v = primera ? .28 : -.9 / a.dur; if (primera) a.espera = 1.85; if (primera) a.dur = 9; const b = saca(false); b.v = primera ? 0 : -1.3 / b.dur; if (primera) b.espera = 2.3; if (primera) b.dur = 9; if (enseña) { d.cosas = []; const c = saca(false); c.v = .3; c.dur = 14; c.mx = .5; d.sale = 99; d.tOrden = -99; } d.sale = primera ? 1.5 : 1.3; };
  return d;
};
/** Lugar de una cosa dentro de la franja de juego: x 0..1, y 0 (arriba) .. 1 (abajo) */
export const lugar = (c, t, iman) => {
  const v = c.v; if (c.bomba) return [.5 + M.sin(v * M.PI) * (c.izq ? -.27 : .27), mez(-.3, 1.3, v)]; if (c.tipo === "lluvia") return [c.mx + M.sin(v * 6 + c.fase) * .05, mez(-.1, 1.15, v)];
  if (c.tipo === "sube") return [c.mx + M.sin(v * 9 + c.fase) * .09, mez(1.2, -.12, v)];
  if (c.tipo === "rebota") return [c.izq ? mez(-.15, 1.15, v) : mez(1.15, -.15, v), .98 - M.abs(M.sin(v * 9 + (c.izq ? 0 : .6))) * (.45 + c.alto * .6)];
  if (c.tipo === "banda") return [c.izq ? mez(-.15, 1.15, v) : mez(1.15, -.15, v), c.izq ? .16 : .78];
  if (c.tipo === "giro") { const a = c.fase + v * 9 * (c.izq ? 1 : -1), r = mez(.62, .3, M.sin(M.min(1, v * 1.6) * M.PI / 2)) * (v > .85 ? 1 + (v - .85) * 5 : 1); return [.5 + M.cos(a) * r * .74, .52 + M.sin(a) * r * .85]; }
  const s = c.izq ? -.16 : 1.16, f = 1.32 - s + -.16, e = v < .5 ? 1 - (1 - v * 2) ** 1.6 : (v * 2 - 1) ** 1.6, X = v < .5 ? mez(s, c.mx, e) : mez(c.mx, c.izq ? 1.16 : -.16, e), a = 1 - (v * 2 - 1) ** 2; let x = X, y = .98 - a * (.98 - c.alto);
  if (iman && v > .6) { const q = ((v - .6) / .4) ** 1.7; x = mez(X, .5, q); y = mez(y, -.3, q); } return [x, y];
};
