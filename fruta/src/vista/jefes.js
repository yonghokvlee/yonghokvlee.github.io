// Actuación de los jefes: preparan el salto, se estiran en el aire, aplastan al caer, lanzan con todo el cuerpo.
// Todo sale del estado del motor (ruta, tiro, golpe, guardia): aquí no se decide nada del juego.
const S = Math.sin, PI = Math.PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), mezcla = (a, b, t) => a + (b - a) * t;
const sube = (u, a, b) => { const v = lim((u - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const SUELTAS = { pelo: 1.5, hojas: 1.3, copete: 1.4, lazo: 1.2, boina: 0.7, caliz: 0.5, corona: 0.4, chupete: 0.5, bigote: 0.6, cuchara: 0.8, punta: 1.1 }; // cuánto se retrasa cada adorno

// Postura del cuerpo según la ruta. `inclina` va en coordenadas del mundo (positivo = hacia la derecha).
function postura(q, dir) {
  const o = { sy: 1, inclina: 0, piernas: 0, brazos: 0, aire: false };
  if (q.ruta === 'brinca') {
    const p = 1.7, u = ((q.t - 0.13 + p) % p) / p, e = (u - 0.35) / 0.65; // el dibujo sigue a la ruta con un poco de retraso
    if (e < 0) { o.sy = 1 - 0.3 * Math.exp(-u * 22) * Math.cos(u * 48) - 0.26 * sube(u, 0.17, 0.33); o.brazos = 0.7 * Math.exp(-u * 14) - 0.6 * sube(u, 0.17, 0.33); o.inclina = -dir * 0.1 * sube(u, 0.17, 0.33); }
    else { const v = Math.cos(e * PI); o.aire = true; o.sy = 1 + 0.2 * Math.abs(v) - 0.05; o.inclina = dir * 0.2 * v; o.piernas = 0.25 + 0.45 * S(e * PI); o.brazos = 0.5 + 1.1 * S(e * PI); }
  } else if (q.ruta === 'salta') {
    const u = q.t % 2.6, a = u - 0.5; // aparece de golpe y se agacha antes de esfumarse
    if (a > 0 && u < 2.3) { o.sy = 1 + 0.38 * Math.exp(-a * 6) * Math.cos(a * 17) - 0.32 * sube(u, 1.95, 2.2) + 0.5 * sube(u, 2.2, 2.3); o.brazos = 1.3 * Math.exp(-a * 4) + 1.2 * sube(u, 2.15, 2.3); }
  }
  return o;
}

// v: Vecino · q: jefe del motor · f: hacia dónde mira el dibujo (1 o -1) · mio: es el que pelea · hacia: lado donde está la jugadora
export function animarJefe(v, q, { dt, t, i, z, mio, f, hacia, pulso, abierto }) {
  const p = v.p, c = p.cuerpo, A = (v.act ||= { lanza: 0, tiro: q.tiro, giro: 0, vg: 0, x: q.x, vx: 0 }), k = 1 - Math.exp(-20 * dt);
  const golpe = mio ? Math.max(0, q.golpe) : 0, furia = mio && q.guardia > 0 && golpe <= 0;
  if (mio && q.tiro > A.tiro + 0.5) A.lanza = 1;
  A.tiro = q.tiro; A.lanza = Math.max(0, A.lanza - dt * 3.2);
  const vx = mio ? (q.x - A.x) / Math.max(dt, 0.004) : 0; A.x = q.x; A.vx = mezcla(A.vx, lim(vx, -900, 900), k);
  const o = mio ? postura(q, Math.sign(A.vx)) : postura({}, 0), carga = mio && !q.oculto ? sube(0.45 - q.tiro, 0, 0.35) : 0;

  let { sy, inclina, brazos, piernas } = o, dy = 0, paso = 0;
  const w = t * (furia ? 13 : 4.4) + i * 2.1;
  if (!o.aire) { sy += S(w) * (furia ? 0.045 : 0.03); inclina += S(w * 0.5) * (furia ? 0.1 : 0.05); }
  if (furia && !o.aire) paso = S(w) * 0.5; // pataleta
  if (!mio) { // los demás de la banda animan desde su sitio
    if (z === 6) { sy = 1 - 0.1 * pulso; inclina = S((t * PI) / 0.9524 + i) * 0.12; paso = pulso * 0.35; }
    else { const b = Math.abs(S(t * 3.3 + i * 1.3)); dy = -b * 9; sy = 0.9 + b * 0.14; inclina = S(t * 3.3 + i * 1.3) * 0.1; brazos = b * 0.9; }
  }
  sy += carga * -0.12 + A.lanza * 0.12 * S(A.lanza * PI);
  inclina += -hacia * 0.2 * carga + hacia * 0.34 * S(A.lanza * PI);
  if (golpe > 0) { // aplastado, y luego mareado
    if (golpe > 1) { sy = 0.5; inclina = 0; } else { sy = 1 + S(golpe * 26) * 0.12 * golpe; inclina = S(golpe * 15) * 0.26 * golpe; }
    brazos = golpe > 0.75 ? 1.6 : 0.2; piernas = golpe > 1 ? 0.7 : 0;
  }
  sy = z === 8 ? 1 + (sy - 1) * 0.4 : z === 2 ? 1 + (sy - 1) * 0.6 : sy; if (z === 8) inclina *= 0.25; // el castillo pesa y el globo flota
  if (z === 2) { inclina = inclina * 0.6 + lim(A.vx * 0.0009, -0.16, 0.16); dy = S(t * 1.6) * 5; }
  const kc = golpe > 1 ? 1 - Math.exp(-40 * dt) : k;
  c.sy = mezcla(c.sy, sy, kc); c.sx = mezcla(c.sx, 1 / Math.sqrt(lim(sy, 0.45, 1.6)), kc); c.rot = mezcla(c.rot, inclina * f, kc); c.dy = mezcla(c.dy, dy, kc);

  // Adornos sueltos: un resorte que persigue al cuerpo y siempre llega tarde
  const meta = lim(-c.rot * 1.1 - A.vx * f * 0.0006 + (c.sy - 1) * 0.35, -0.5, 0.5); A.vg += ((meta - A.giro) * 210 - A.vg * 11) * Math.min(dt, 0.033); A.giro += A.vg * Math.min(dt, 0.033);
  for (const n in SUELTAS) if (p[n]) { p[n].rot = A.giro * SUELTAS[n] * 0.7; if (n === 'pelo' || n === 'hojas' || n === 'copete') p[n].sy = 1 + (c.sy - 1) * 0.6; }
  if (p.cola_cinta) p.cola_cinta.rot = S(t * 9) * 0.16 + A.giro * 1.6;
  if (p.lagrimas) p.lagrimas.sy = 1 + S(t * 11) * 0.12;
  if (p.flotador) { p.flotador.dy = -Math.abs(c.sy - 1) * 14; p.flotador.rot = -c.rot * 0.5; }
  if (p.sogas) { p.sogas.rot = lim(-c.rot * 0.8 + A.giro * 0.5 + S(t * 1.7) * 0.04, -0.13, 0.13); p.sogas.sy = 1 + (1 - c.sy) * 0.4; }
  if (p.pasajero) p.pasajero.dy = -Math.abs(S(t * (carga || furia ? 12 : 3))) * (carga || furia ? 9 : 4);

  // Piernas y brazos
  for (const [n, s] of [['pierna_i', 1], ['pierna_d', -1]]) if (p[n]) { p[n].rot = mezcla(p[n].rot, piernas * s * (s > 0 ? 1 : 0.7) + paso * s, k); p[n].dy = mezcla(p[n].dy, paso * s > 0 ? -paso * s * 8 : 0, k); }
  for (const [n, s] of [['brazo_i', 1], ['brazo_d', -1]]) if (p[n]) {
    const lanza = s > 0 ? 1.5 * carga - 1.1 * S(A.lanza * PI) : 0.5 * carga + 0.4 * S(A.lanza * PI); let b = S(t * 3.1 + i + (s > 0 ? 0 : 1.2)) * 0.18 + brazos + lanza + (furia ? 0.7 + S(t * 22 + s) * 0.3 : 0);
    if (z === 4 && s < 0) b *= 0.35; // el pincel ya está en alto
    if (z === 6 && golpe <= 0) b = p.guitarra?.s.visible !== false && p.guitarra ? (s < 0 ? 0.25 + S((t * 4 * PI) / 0.9524) * 0.3 : S(t * 2) * 0.12) + lanza * 0.4 : p.tambor ? 0.15 + Math.max(0, S((t * 2 * PI) / 0.9524 + (s > 0 ? 0 : PI))) * 0.9 : 0.5 + S((t * 4 * PI) / 0.9524 + s) * 0.4;
    b = lim(b, -0.9, 1.5); // nunca cruza por delante de la cara
    p[n].rot = mezcla(p[n].rot, b * s, 1 - Math.exp(-28 * dt));
  }

  if (z === 8) { // las hojas de la muralla respiran, y se abren al perderlas
    for (let n = 1; n <= 3; n++) { const h = 3 - n < abierto ? 1 : 0; for (const [l, s] of [['i', -1], ['d', 1]]) { const w8 = p[`capa${n}_${l}`]; if (!w8) continue; w8.rot = mezcla(w8.rot, s * (h * 0.9 + (0.012 + 0.03 * A.lanza + 0.02 * carga) * (1 + S(t * 2 + n))), 0.08 + 0.2 * A.lanza); w8.dx = mezcla(w8.dx, h * s * 46, 0.08); } }
    for (const n of ['puerta', 'bandera_i', 'bandera_d']) if (p[n]) p[n].s.alpha = mezcla(p[n].s.alpha, abierto ? 0 : 1, 0.1);
    for (const n of ['bandera_i', 'bandera_d']) if (p[n]) { p[n].rot = S(t * 5 + (n === 'bandera_i' ? 0 : 1.4)) * 0.09; p[n].sx = 1 + S(t * 7) * 0.07; }
  }
  if (z === 5) { v.cara.boca.visible = false; p.cuchara.s.visible = !q.oculto; } // el antifaz tapa la boca; medio transparente se vería todo encimado
  v.bocaA(golpe > 0.75 || A.lanza > 0.35 || (furia && S(t * 5) > -0.3) ? 'boca_grita' : golpe > 0 || carga > 0.3 ? 'boca_nervios' : 'boca_contenta');
}
