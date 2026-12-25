// ¡Al piso!: empuje su piedra y bote las del otro. Una sola acción.
import { Quaternion, Vector3 } from 'three';
import { VMAX, R, borde, corre, copia, nueva, paso, quedan, quieta, sobreDisco } from './piso-fisica.js';
import { MESAS } from './piso-mesas.js'; import { piensa } from './piso-rival.js'; import { ALTO, Caida } from './piso-cuerpo.js'; import * as E from './piso-escena.js'; import * as S from './piso-sonido.js'; import { LG, X } from './piso-textos.js';
const $ = i => document.getElementById(i), vibra = p => { try { navigator.vibrate?.(p); } catch { } };
const guarda = JSON.parse(localStorage.getItem('piso1') || '{"n":0,"max":0}'), salva = () => localStorage.setItem('piso1', JSON.stringify(guarda));
let est = 'inicio', m, vis = [], caen = [], M, turno = 0, dos = false, tira = null, mano = null, idea = null, t = 0, tEst = 0, lento = 1, foco = null, cuenta = null, perdidas = 0, mia = 0, primera = !guarda.ya, giro = null, quietoDesde = 0, salta = [], hits = 0;
const pasa = e => { est = e; tEst = 0; };
function pon(n, k = {}) {
  M = MESAS[n % MESAS.length]; vis.forEach(v => v.quita()); m = { mesa: M, piedras: [...M.yo.map(p => nueva(p[0], p[1], 0, p[2])), ...M.el.map(p => nueva(p[0], p[1], 1, p[2]))] };
  E.encuadra(E.ponMesa(M), k.ini ? 1.0 : 1.12, k.ini ? 1 : 0); vis = m.piedras.map(p => { const v = E.ponPiedra(p, p.de ? (dos ? 'marfil' : M.piedra) : 'jade'); v.alto = 0; v.ix = v.iz = v.vix = v.viz = 0; v.cae = null; return v; }); caen = []; giro = tira = idea = mano = null; foco = null; mia = 0; turno = k.turno || 0; E.apunta(null); vis.forEach((v, i) => { v.entra = i * .05; v.alto = 5; v.va = 0; });
}
const q0 = new Quaternion(), ej = new Vector3();
function evento(e) {
  if (e.t === 'choque') { const a = m.piedras[e.i], b = m.piedras[e.j], x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; S.choque(e.v, x); if (e.v > 3) { E.polvo(x, .3, -y, Math.min(1, e.v / 18)); vibra(Math.min(28, 4 + e.v | 0)); } if (e.v > 10) { E.sacude(e.v * .008); hits = .045; } const k = Math.min(3, e.v * .16); vis[e.i].viz += e.nx * k; vis[e.i].vix += e.ny * k; vis[e.j].viz -= e.nx * k; vis[e.j].vix -= e.ny * k; if (e.v > 9) vis[e.j].va = 1.1; }
  if (e.t === 'taza') { S.barro(e.v, e.taza.x); vibra(12); if (e.taza.obj) e.taza.sac = Math.min(.3, e.v * .02); }
  if (e.t === 'cae') {
    const p = m.piedras[e.i], v = vis[e.i], sp = Math.hypot(p.fx, p.fy), fuera = p.fx * e.nx + p.fy * e.ny; let vx = p.fx, vy = p.fy; if (fuera < 1.7) { vx += e.nx * (1.7 - fuera); vy += e.ny * (1.7 - fuera); } const k = Math.min(1, 9 / (Math.hypot(vx, vy) || 1)); vx *= k; vy *= k; const g = 2.4 + sp * .22;
    v.g.updateMatrixWorld(); q0.setFromAxisAngle(ej.set(0, 1, 0), v.o.rotation.y); v.cae = new Caida(p.r, new Vector3(p.x, p.r * ALTO, -p.y), new Vector3(vx, .3, -vy), q0, new Vector3(-e.ny * g, (Math.random() - .5) * 3, -e.nx * g)); v.g.rotation.set(0, 0, 0); v.o.rotation.set(0, 0, 0); v.hoyo = e.hoyo; v.s.visible = true; caen.push(v); v.x0 = p.x;
    if (cuenta) { cuenta[p.de]++; if (est !== 'inicio' && p.de !== turno && cuenta[p.de] > 1) letra(cuenta[p.de] === 2 ? X.doble : cuenta[p.de] === 3 ? X.triple : X.muchas(cuenta[p.de])), S.acorde(cuenta[p.de]); } vibra(18);
  }
}
let lt; function letra(s, k = 1200) { const l = $('letra'); l.textContent = s; l.classList.remove('si'); void l.offsetWidth; l.classList.add('si'); clearTimeout(lt); lt = setTimeout(() => l.classList.remove('si'), k); }
const aviso = (s, k = '') => { const a = $('aviso'); if (a.textContent !== s) a.textContent = s; a.className = (s ? 'si ' : '') + k; };
function lanza(i, a, f) { const p = m.piedras[i]; p.vx = Math.cos(a) * f * VMAX; p.vy = Math.sin(a) * f * VMAX; cuenta = [0, 0]; S.dedo(f, p.x); vibra(10); E.apunta(null); vis[i].alto = 0; pasa('vuela'); aviso(''); }
// Lo que va a pasar con este empujón: hasta dónde llega y a quién toca primero
function mira(p, a) {
  const c = Math.cos(a), s = Math.sin(a); let d = 30, g = null; for (let u = .3; u < 30; u += .25) if (borde(M, p.x + c * u, p.y + s * u).d <= 0) { d = u; break; }
  const mide = (o, x) => { const dx = o.x - p.x, dy = o.y - p.y, u = dx * c + dy * s, h = Math.abs(dx * s - dy * c), r = o.r + p.r; if (u <= 0 || h >= r) return; const k = u - Math.sqrt(r * r - h * h); if (k < d) { d = Math.max(0, k); const X = p.x + c * d, Y = p.y + s * d; g = x ? { x: X, y: Y, a: Math.atan2(o.y - Y, o.x - X), r: o.r, x2: o.x, y2: o.y } : null; } };
  m.piedras.forEach(o => o !== p && o.viva && mide(o, 1)); (M.tazas || []).forEach(o => mide(o, 0)); return { d, golpe: g };
}
function ayuda(p, a) { let k = 0, b = .15; for (const o of m.piedras) if (o.viva && o.de !== p.de) { let d = Math.atan2(o.y - p.y, o.x - p.x) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < b) { b = Math.abs(d); k = d; } } return a + k * (.75 - Math.abs(k) * 3); }
const c = $('c'), toque = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
c.addEventListener('pointerdown', e => {
  S.abre(); if (est !== 'tu') return; const [x, y] = toque(e); let b = null, q = 62; m.piedras.forEach((p, i) => { if (!p.viva || p.de !== turno) return; const s = E.enPantalla(p.x, .3, -p.y), d = Math.hypot(s.x - x, s.y - y); if (d < q) { q = d; b = i; } });
  if (b === null) { m.piedras.forEach((p, i) => { if (p.viva && p.de === turno) vis[i].va = 2.6; }); return; } const o = E.enMesa(x, y); tira = { i: b, x: o.x, y: o.y, a: 0, f: 0 }; try { c.setPointerCapture(e.pointerId); } catch { } S.toma(m.piedras[b].x); vibra(6);
});
c.addEventListener('pointermove', e => { if (!tira) return; const o = E.enMesa(...toque(e)); if (!o) return; const p = m.piedras[tira.i], dx = o.x - tira.x, dy = o.y - tira.y, L = Math.hypot(dx, dy); tira.f = Math.max(0, Math.min(1, (L - .3) / 3.9)); if (tira.f) { tira.f = .16 + tira.f * .84; tira.a = ayuda(p, Math.atan2(dy, dx)); E.apunta(p, tira.a, tira.f, mira(p, tira.a)); } else E.apunta(null); });
const suelta = () => { if (!tira) return; const { i, a, f } = tira; tira = null; E.apunta(null); if (est !== 'tu') return; if (!f) { vis[i].va = 3; tEst = Math.max(tEst, 2.2); return; } if (primera) { primera = false; guarda.ya = 1; salva(); } lanza(i, a, f); }; c.addEventListener('pointerup', suelta); c.addEventListener('pointercancel', () => { tira = null; E.apunta(null); });

function siguiente() {
  const a = quedan(m, 0), b = quedan(m, 1);
  if (!a || !b) { if (est === 'inicio') return; const g = !a && !b ? 1 - turno : a ? 0 : 1; pasa('fin'); aviso(''); const bien = dos || g === 0; if (!dos) { if (bien) { perdidas = 0; guarda.n++; guarda.max = Math.max(guarda.max, guarda.n); salva(); } else perdidas++; } setTimeout(() => { bien ? S.gana() : S.pierde(); $('t1').textContent = dos ? (g ? X.ganaC : X.ganaV) : bien ? X.gano : X.perdio; $('t2').textContent = !dos && bien && !mia ? X.limpio : ''; $('bs').textContent = dos ? X.revancha : bien ? X.sig : X.otra; $('fin').className = 'si'; }, 650); return; }
  turno = 1 - turno; vaTurno();
}
function vaTurno() { if (turno && !dos) { pasa('rival'); idea = null; const k = M.tino * 1.35 ** Math.min(4, perdidas); mano = piensa(copia(m), 1, k); aviso(X.rival, 'otro'); } else { pasa('tu'); aviso(dos ? (turno ? X.claro : X.verde) : primera ? X.empuje : X.toca, dos && turno ? 'arriba' : ''); } }
function empieza(n, d) { dos = d; $('ini').className = ''; $('fin').className = ''; $('barra').className = 'si'; pon(n); $('mesa').textContent = d ? X.mesas[M.id] : `${X.mesa(n + 1)} · ${X.mesas[M.id]}`; pasa('entra'); aviso(''); }
function inicio() { dos = false; $('fin').className = $('barra').className = ''; aviso(''); $('ini').className = 'si'; $('bj').textContent = guarda.n ? X.seguir : X.jugar; $('nmesa').textContent = guarda.n ? `${X.mesa(guarda.n + 1)} · ${X.mesas[MESAS[guarda.n % MESAS.length].id]}` : ''; pon(demo++ % 2 ? 2 : 1, { ini: 1 }); pasa('inicio'); }
let demo = 0, ndos = 2; const boton = (i, f) => $(i).addEventListener('click', () => { S.abre(); S.toma(); f(); });
boton('bj', () => empieza(guarda.n, false)); boton('b2', () => empieza(ndos = 2, true)); boton('bs', () => empieza(dos ? ++ndos % MESAS.length : guarda.n, dos)); boton('casa', inicio); boton('son', () => { S.calla(!S.mudo); $('son').classList.toggle('no', S.mudo); });

let acum = 0; const DT = 1 / 240;
function avanza(dt) {
  t += dt; tEst += dt; const real = dt; if (hits > 0) { hits -= dt; dt *= .08; }
  // Cámara lenta cuando una piedra se va a quedar en la orilla: ahí está la emoción
  let duda = null; if (est === 'vuela' || est === 'inicio') for (const p of m.piedras) { if (!p.viva) continue; const v = Math.hypot(p.vx, p.vy); if (!v || v > 4.2) continue; const b = borde(M, p.x, p.y), s = v * v / (23 * (M.freno || 1)), h = b.d - s * (p.vx * b.nx + p.vy * b.ny) / v; if (b.d < .75 && Math.abs(h) < .34) duda = p; }
  const q = duda && est !== 'inicio' ? .26 : 1; lento += (q - lento) * Math.min(1, real * (q < 1 ? 14 : 6)); if (duda) foco = duda; dt *= lento;
  acum += dt; while (acum >= DT) { acum -= DT; if (est !== 'entra') paso(m, DT, evento); for (const v of caen) { const k = v.cae; if (k.quieta) continue; k.paso(DT, E.PISO, f => { S.loseta(f, k.p.x); if (f > 4) E.polvo(k.p.x, E.PISO + .1, k.p.z, Math.min(.8, f / 16)); if (f > 7) E.sacude(.05); });
      const b = borde(M, k.p.x, -k.p.z), lim = v.hoyo ? .1 : k.p.y > -1 ? k.r * .35 : k.r * 1.1 + Math.max(0, b.ny) * 1.25; if (b.d > -lim) { const w = (v.hoyo ? 6 : 26) * DT; k.v.x += b.nx * w; k.v.z -= b.ny * w; }
      const s = E.enPantalla(k.p.x, k.p.y, k.p.z); if (Math.abs(s.nx) > .86 && s.nx * k.v.x > 0) k.v.x *= -.35; if (s.ny > .76 && k.v.z < 0 || s.ny < -.8 && k.v.z > 0) k.v.z *= -.35; }
    for (let i = 0; i < caen.length; i++) for (let j = i + 1; j < caen.length; j++) { const a = caen[i].cae, b = caen[j].cae; if (a.p.y > -1.2 || b.p.y > -1.2) continue; const dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, d = Math.hypot(dx, dz) || .01, s = a.r + b.r; if (d < s) { const nx = dx / d, nz = dz / d, v = (a.v.x - b.v.x) * nx + (a.v.z - b.v.z) * nz; const h = (s - d) * .08; a.p.x -= nx * h; a.p.z -= nz * h; b.p.x += nx * h; b.p.z += nz * h; if (v > 0) { a.v.x -= v * .7 * nx; a.v.z -= v * .7 * nz; b.v.x += v * .7 * nx; b.v.z += v * .7 * nz; if (v > 1) S.choque(v, a.p.x); a.quieta = b.quieta = false; a.t = Math.min(a.t, 7); b.t = Math.min(b.t, 7); } } }
  }
  let vel = 0; m.piedras.forEach(p => { if (p.viva) vel = Math.max(vel, Math.hypot(p.vx, p.vy)); }); S.raspa(est === 'inicio' ? 0 : vel);
  m.piedras.forEach((p, i) => { const v = vis[i]; if (v.cae) { const k = v.cae; v.g.position.copy(k.p); v.g.quaternion.copy(k.q); v.o.rotation.y = 0; const h = k.p.y - k.r * ALTO; if (h > -.1 && borde(M, k.p.x, -k.p.z).d > -.2) v.s.visible = false; else { v.s.visible = true; v.s.position.set(k.p.x, E.PISO + .02, k.p.z); v.s.material.opacity = Math.max(.1, .75 - (k.p.y - E.PISO) * .25); } v.h.material.opacity = 0; return; }
    if (v.entra > 0) { v.entra -= dt; v.g.visible = v.s.visible = false; } else { v.g.visible = v.s.visible = true; const toma = tira?.i === i || idea?.i === i ? .16 : 0; if (toma) v.alto += (toma - v.alto) * Math.min(1, dt * 16); else if (v.alto > 0 || v.va > 0) { v.va -= 30 * dt; v.alto += v.va * dt; if (v.alto <= 0) { const g = -v.va; v.alto = 0; v.va = g > 2 ? g * .28 : 0; if (g > 2) { S.choque(g * .8, p.x); v.vix += (Math.random() - .5) * 2; } } } }
    v.vix += (-v.ix * 420 - v.vix * 16) * dt; v.viz += (-v.iz * 420 - v.viz * 16) * dt; v.ix += v.vix * dt; v.iz += v.viz * dt; const b = borde(M, p.x, p.y), al = !vel && b.d < p.r * .45 ? (1 - b.d / (p.r * .45)) * (.07 + .05 * Math.sin(t * 5 + i)) : 0; v.g.position.set(p.x, p.r * ALTO + v.alto, -p.y); v.g.rotation.set(v.ix - b.ny * al, 0, v.iz - b.nx * al); v.s.position.set(p.x, M.gira ? .02 : .014, -p.y); v.s.material.opacity = .85 / (1 + v.alto * 2);
    const mio = est === 'tu' && p.de === turno && (!tira || tira.i === i) || idea?.i === i; v.h.material.opacity += ((mio ? .55 + .35 * Math.sin(t * 4) : 0) - v.h.material.opacity) * Math.min(1, real * 9); v.h.position.set(p.x, .03, -p.y); });
  for (const z of M.tazas || []) if (z.obj) { z.sac = (z.sac || 0) * Math.exp(-dt * 7); z.obj.rotation.z = Math.sin(t * 38) * z.sac; z.obj.rotation.x = Math.cos(t * 33) * z.sac * .6; }
  // Turnos
  if (est === 'entra' && tEst > .95) { m.piedras.forEach((_, i) => { vis[i].entra = 0; }); vaTurno(); }
  if (est === 'inicio') { if (quieta(m) && !tira) { if (!mano && tEst > 1.5) { if (!quedan(m, 0) || !quedan(m, 1)) { pon(demo++ % 2 ? 2 : 4, { ini: 1 }); tEst = 0; } else { mano = piensa(copia(m), turno, .05); } } if (mano && !idea) { const r = mano.next(); if (r.done) { idea = { ...r.value, t: 0 }; } } if (idea) { idea.t += dt; const p = m.piedras[idea.i]; if (idea.t > .4) E.apunta(p, idea.a, idea.f * Math.min(1, (idea.t - .4) * 1.7), mira(p, idea.a)); if (idea.t > 1.15) { const { i, a, f } = idea; idea = mano = null; E.apunta(null); vis[i].alto = 0; m.piedras[i].vx = Math.cos(a) * f * VMAX; m.piedras[i].vy = Math.sin(a) * f * VMAX; turno = 1 - turno; tEst = 0; } } } }
  if (est === 'rival') { if (!idea) { for (let k = 0; k < 2; k++) { const r = mano.next(); if (r.done) { idea = { ...r.value, t: 0 }; break; } } } else { idea.t += real; const p = m.piedras[idea.i]; if (idea.t > .3) E.apunta(p, idea.a, idea.f * Math.min(1, (idea.t - .3) * 2.2), mira(p, idea.a)); if (idea.t > .95) { const i = idea; idea = null; lanza(i.i, i.a, i.f); } } }
  if (est === 'vuela' && quieta(m)) { const falta = caen.some(v => v.cae.t < .75); if (!falta) { if (cuenta) { mia += cuenta[0]; if (!dos && turno === 0 && cuenta[0] && !cuenta[1]) aviso(X.uy); cuenta = null; } if (M.gira && !giro && quedan(m, 0) && quedan(m, 1)) { giro = { t: 0, l: sobreDisco(m).map(p => ({ p, x: p.x - M.gira.x, y: p.y - M.gira.y })), r0: E.disco.rotation.y }; pasa('gira'); } else siguiente(); } }
  if (est === 'gira') { giro.t = Math.min(1, giro.t + dt / 1.1); const e = giro.t < .5 ? 2 * giro.t ** 2 : 1 - (2 - 2 * giro.t) ** 2 / 2, a = e * Math.PI / 2; E.disco.rotation.y = giro.r0 + a; for (const { p, x, y } of giro.l) { p.x = M.gira.x + x * Math.cos(a) - y * Math.sin(a); p.y = M.gira.y + x * Math.sin(a) + y * Math.cos(a); } S.raspa(3 * Math.sin(giro.t * Math.PI)); if (giro.t >= 1) { giro = null; siguiente(); } }
  guia(); E.polvoPaso(dt); E.mueveCam(real, foco, duda && est !== 'inicio' ? .55 : 0, est === 'inicio' ? Math.sin(t * .2) * .2 : 0);
}
// La manita enseña el gesto, sin palabras, la primera vez o si la persona se queda pensando
function guia() { const h = $('mano'); if (est !== 'tu' || tira || tEst < (primera ? .5 : 9)) { h.style.opacity = 0; return; } let b = null, q = 1e9; m.piedras.forEach((p, i) => { if (p.viva && p.de === turno) m.piedras.forEach(o => { if (o.viva && o.de !== turno) { const d = Math.hypot(o.x - p.x, o.y - p.y), g = mira(p, Math.atan2(o.y - p.y, o.x - p.x)).golpe; if (g && g.x2 === o.x && g.y2 === o.y && d - (borde(M, o.x, o.y).d < 1.4 ? 5 : 0) < q) { q = d - (borde(M, o.x, o.y).d < 1.4 ? 5 : 0); b = [p, o]; } } }); }); if (!b) return; const [p, o] = b, k = (tEst % 2.1) / 2.1, u = Math.max(0, Math.min(1, (k - .22) / .42)), e = 1 - (1 - u) ** 3, a = Math.atan2(o.y - p.y, o.x - p.x), s = E.enPantalla(p.x + Math.cos(a) * e * 3.2, .3, -(p.y + Math.sin(a) * e * 3.2)); h.style.opacity = k < .1 ? k * 10 : k > .78 ? Math.max(0, 1 - (k - .78) * 7) : 1; h.style.transform = `translate(${s.x - 21}px,${s.y - 6}px) scale(${k < .16 ? 1.18 - k : 1})`; if (u > .02 && k < .78) E.apunta(p, a, .16 + e * .7, mira(p, a)); else E.apunta(null); }
$('titulo').textContent = X.nombre; $('b2').textContent = X.dos; $('casa').ariaLabel = X.casa; $('son').ariaLabel = X.son; document.documentElement.lang = LG; document.title = X.nombre;
addEventListener('resize', E.tam); E.tam(); inicio();
let ant = 0, malos = 0, ncuadro = 0; function cuadro(a) { requestAnimationFrame(cuadro); const d = (a - ant) / 1000; ant = a; if (document.hidden) return; if (++ncuadro > 40 && d < .5) { malos += d > .027 ? 1 : -.5; malos = Math.max(0, malos); if (malos > 24) { malos = 0; ncuadro = 0; E.baja(); } } avanza(Math.min(.05, d || .016)); E.pinta(); }
if (new URLSearchParams(location.search).has('paso')) window.JUEGO = { avanza, pinta: E.pinta, get s() { return { est, turno, m, E, dos, tEst, caen }; }, empieza, lanza, guarda }; else E.lista.then(() => { document.body.classList.add('ya'); requestAnimationFrame(cuadro); });
if (window.PRUEBA) window.JUEGO = { get s() { return { est, turno, m, E }; } };
