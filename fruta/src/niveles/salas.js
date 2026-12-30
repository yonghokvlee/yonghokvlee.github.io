// Salas: piezas de árbol con formas distintas. Cada una empieza en una rama (piso) y termina en la siguiente.
// c = { h, lado (-1 izq, 1 der: dónde está el piso), W (ancho), az (azar), d (dificultad 0..1), F (frutas de la zona), V (verduras) }
// Devuelve piezas en alturas (h hacia arriba) y { alto, lado } del piso siguiente.
const en = (az, a, b) => a + az() * (b - a);
const elige = (az, l) => l[Math.floor(az() * l.length)];

// Paso cómodo para cada fruta: cuánto sube y cuánto se corre hacia el lado s.
const PASO = {
  banana: (s, az) => [s * en(az, 110, 180), en(az, 105, 140)], coco: (s, az) => [s * en(az, 30, 110), en(az, 270, 310)],
  limon: (s) => [s * 430, 135], mango: (s, az) => (az() < 0.5 ? [s * en(az, 330, 420), en(az, -10, 40)] : [s * 150, 110]),
  pina: (s, az) => [s * en(az, 110, 200), en(az, 150, 190)], maracuya: (s, az) => [s * en(az, 140, 220), en(az, 130, 170)],
  sandia: (s, az) => [s * en(az, 60, 160), en(az, 190, 230)], pitaya: (s, az) => [s * en(az, 110, 180), en(az, 105, 140)],
  papaya: (s, az) => [s * en(az, 120, 220), en(az, 170, 210)], guayaba: (s, az) => [s * en(az, 130, 200), en(az, 95, 125)],
  carambola: (s, az) => [s * en(az, 140, 220), en(az, 110, 150)], guanabana: (s, az) => [s * en(az, 420, 520), en(az, 20, 70)],
};
const LATERAL = { limon: 1, mango: 1, guanabana: 1 };
const vacia = () => ({ ramas: [], frutas: [], doradas: [], verduras: [], hongos: [], zonas: [], bloques: [], andantes: [] });
// Piso ancho del lado que toca. Casi siempre atrapa las caídas de la sala de arriba.
function piso(c, r, h, lado, ancho = 520, op) { const x = lado < 0 ? en(c.az, 60, 120) : c.W - en(c.az, 60, 120) - ancho; r.ramas.push([x, h, x + ancho, h + 8, op]); return [x, x + ancho]; }
const X = (c, u) => c.W / 2 + c.lado * u; // u > 0: hacia el lado donde se empieza
function cadena(c, r, x, h, n, dir, filtro) {
  const F = filtro || c.F; let s = dir;
  for (let i = 0; i < n; i++) {
    const t = elige(c.az, F); r.frutas.push([t, x, h]);
    if (i === n - 1) return [x, h, t];
    let [dx, dh] = PASO[t](s, c.az); if (x + dx < 170 || x + dx > c.W - 170) { s = -s; dx = -dx; } if (x + dx < 170 || x + dx > c.W - 170) dx *= 0.35;
    if (!LATERAL[t] && c.az() < 0.45) s = -s;
    // Una verdura cerca del camino rápido, a un lado: quien arriesga pasa rozándola.
    if (c.V.length && c.az() < 0.16 + c.d * 0.3 && !LATERAL[t]) r.verduras.push([elige(c.az, c.V), x + dx * 0.4 - Math.sign(dx) * en(c.az, 95, 130), h + dh * 0.8]);
    x += dx; h += dh;
  }
}
const cierra = (c, r, h, lado, op) => { const [a, b] = piso(c, r, h, lado, en(c.az, 420, 560), op); r.alto = h - c.h; r.lado = lado; r.piso = [a, b]; return r; };
const altos = (F) => F.filter((f) => !LATERAL[f]);
const lados = (F) => { const l = F.filter((f) => LATERAL[f]); return l.length ? l : ['mango']; };

export const SALAS = {
  // Zigzag: la forma más simple.
  escalones(c) { const r = vacia(), x = X(c, en(c.az, 120, 260)); const [fx, fh] = cadena(c, r, x, c.h + 235, 3 + Math.round(c.d * 2), -c.lado, altos(c.F)); const L = fx < c.W / 2 ? -1 : 1; r.doradas.push([fx - L * 210, fh + 60]); return cierra(c, r, fh + 80, L); },
  // Pozo entre dos paredes de madera: rebotes cortos y verduras pegadas a la pared.
  pozo(c) { const r = vacia(), n = 4 + Math.round(c.d * 2), cx = X(c, 130), h0 = c.h + 230; let h = h0, s = c.lado; const f = altos(c.F).filter((q) => q !== 'coco' && q !== 'sandia'), F = f.length ? f : ['banana'];
    for (let i = 0; i < n; i++) { r.frutas.push([elige(c.az, F), cx + s * 70, h]); if (i && c.az() < 0.3 + c.d * 0.4) r.verduras.push([elige(c.az, c.V.length ? c.V : ['pepino']), cx - s * 125, h + 20]); s = -s; h += en(c.az, 130, 155); }
    r.bloques.push([cx - 250, h - 90, 60, h - h0 - 40], [cx + 190, h - 90, 60, h - h0 - 40]); r.doradas.push([cx, h + 60]); return cierra(c, r, h - 40, -c.lado); },
  // Travesía: de lado a lado del árbol, casi sin subir.
  travesia(c) { const r = vacia(), F = c.solo ? [c.solo] : lados(c.F); let x = c.lado > 0 ? c.W - 260 : 260, h = c.h + 235; r.frutas.push([elige(c.az, F), x, h]); let i = 0;
    while (Math.abs(x - (c.lado > 0 ? 0 : c.W)) > 560 && i++ < 4) { const t = r.frutas.at(-1)[0], [, dh] = PASO[t](1, c.az), dx = t === 'guanabana' && !c.solo ? 480 : 415; x -= c.lado * dx; h += t === 'limon' ? 130 : Math.max(-10, Math.min(30, dh)); r.frutas.push([elige(c.az, F), x, h]); if (c.V.length && c.az() < 0.5) r.verduras.push([elige(c.az, c.V), x + c.lado * 205, h + (t === 'limon' ? 60 : 185)]); }
    const ult = r.frutas.at(-1); ult[0] = c.solo || 'banana'; r.frutas.push(['banana', ult[1] - c.lado * 60, h + 160]); r.doradas.push([c.W / 2, h + 290]); return cierra(c, r, h + 235, -c.lado); },
  // Cajas: hay que soltar los cocos encima. El coco cae hacia el lado contrario al vuelo.
  cajas(c) { const r = vacia(), k = c.k || 'coco', h = c.h + 250; const xs = [X(c, 250), X(c, 0), X(c, -270)], F = altos(c.F).filter((f) => f !== k && f !== 'coco'), f = F.length ? elige(c.az, F) : 'banana';
    r.frutas.push([k, xs[0], h, { renace: 4 }], [f, xs[0] - c.lado * 120, h + 290], [k, xs[1], h + 420, { renace: 4 }], [f, xs[1] - c.lado * 130, h + 690], [k, xs[2], h + 660, { renace: 4 }]);
    xs.forEach((x, i) => r.bloques.push([x + en(c.az, -45, 45) - 62, h - 250 + [84, 330, 560][i], 124, 84, { fragil: true }])); r.ramas.push([xs[1] - 120, h - 4, xs[1] + 120, h - 2], [xs[2] - 120, h + 226, xs[2] + 120, h + 228]); r.doradas.push([X(c, 400), h + 330]); return cierra(c, r, h + 780, c.lado); },
  // Noria: frutas que giran alrededor de un centro. Se espera la vuelta y se suelta arriba.
  noria(c) { const r = vacia(), cx = c.W / 2 + c.lado * 60, R = en(c.az, 170, 200), cy = c.h + 235 + R, n = 4 + Math.round(c.d), per = 10 - c.d * 3; const F = altos(c.F);
    for (let i = 0; i < n; i++) r.frutas.push([elige(c.az, F), cx, cy, { mov: { ax: R, ay: R, per, giro: 1, fase: i / n } }]);
    r.doradas.push([cx, cy, 0, {}]); return cierra(c, r, cy + R + 90, -c.lado); },
  // Péndulos: frutas que van y vienen, cada una a su aire.
  pendulos(c) { const r = vacia(); let h = c.h + 235; const F = altos(c.F), n = 3 + Math.round(c.d * 2);
    for (let i = 0; i < n; i++) { const t = elige(c.az, F); r.frutas.push([t, c.W / 2 + (i % 2 ? 60 : -60), h, i ? { mov: { ax: en(c.az, 80, 150) + c.d * 40, per: en(c.az, 3.4, 5), fase: c.az() } } : undefined]); h += (PASO[t](1, c.az)[1] + 25); }
    r.frutas[0][1] = X(c, 170); r.doradas.push([c.W / 2 + c.lado * 330, h - 60]); return cierra(c, r, h - 40, -c.lado); },
  // Ascensores: frutas que suben y bajan; el truco es soltarse arriba.
  ascensores(c) { const r = vacia(); let h = c.h + 250, x = X(c, 180); const F = altos(c.F).filter((f) => f !== 'coco'), f2 = F.length ? F : ['banana'];
    for (let i = 0; i < 4; i++) { r.frutas.push([elige(c.az, f2), x, h, i % 2 ? { mov: { ay: en(c.az, 60, 90), per: en(c.az, 3, 4.4), fase: c.az() } } : undefined]); x -= c.lado * en(c.az, 90, 150); h += en(c.az, 110, 140); }
    r.doradas.push([X(c, 330), h - 80]); return cierra(c, r, h - 60, -c.lado); },
  // Hongos: no hay ramas; se rebota y se agarra de paso.
  hongos(c) { const r = vacia(), a = X(c, 200), b = X(c, -220), F = altos(c.F); r.hongos.push([a - c.lado * 250, c.h + 120, { fuerza: 1250 }], [b, c.h + 430, { fuerza: 1300 }]);
    r.frutas.push([elige(c.az, F), a, c.h + 240], [elige(c.az, F), a - c.lado * 260, c.h + 480], [elige(c.az, F), b, c.h + 720], [elige(c.az, F), b + c.lado * 170, c.h + 850]); r.doradas.push([b - c.lado * 190, c.h + 800]); if (c.V.length) r.verduras.push([elige(c.az, c.V), b + c.lado * 130, c.h + 620]); return cierra(c, r, c.h + 910, c.lado); },
  // Impostores: racimos donde casi todo miente.
  impostores(c) { const r = vacia(); let h = c.h + 235, x = X(c, 180); const V = c.V.length ? c.V : ['pepino'], n = 3 + Math.round(c.d);
    for (let i = 0; i < n; i++) { const t = PAR[V[i % V.length]] && altos([PAR[V[i % V.length]]]).length ? PAR[V[i % V.length]] : 'banana', v = V[i % V.length]; r.frutas.push([t, x, h]); const s = i % 2 ? 1 : -1; r.verduras.push([v, x + s * 125, h + 30]); if (c.d > 0.4) r.verduras.push([v, x - s * 230, h + 60]); x += -c.lado * en(c.az, 60, 110) * (i % 2 ? -0.4 : 1); h += PASO[t](1, c.az)[1] + 25; }
    r.doradas.push([X(c, -300), h - 120]); return cierra(c, r, h - 105, -c.lado); },
  // Puente viejo: ramas que se quiebran una tras otra.
  puente(c) { const r = vacia(); let x = X(c, 60), h = c.h + 200; const F = altos(c.F).filter((f) => f !== 'coco'), f2 = F.length ? F : ['banana']; r.frutas.push([elige(c.az, f2), X(c, 230), c.h + 235]);
    for (let i = 0; i < 3; i++) { r.ramas.push([x - 95, h, x + 95, h + 4, { quiebra: true }]); r.frutas.push([elige(c.az, f2), x - c.lado * 60, h + 235]); x -= c.lado * 230; h += 95; if (Math.abs(x - c.W / 2) > c.W / 2 - 160) x += c.lado * 380; }
    r.doradas.push([x + c.lado * 140, h + 330]); return cierra(c, r, h + 230, -c.lado); },
  // Chimenea de cocos: saltos enormes y cosas que se rompen al caer el coco.
  cocos(c) { const r = vacia(), x = X(c, 190), k = c.F.includes('sandia') ? 'sandia' : 'coco', p = k === 'coco' ? 300 : 215; let h = c.h + 235, q = x; for (let i = 0; i < 3; i++) { r.frutas.push([k, q, h]); q -= c.lado * (i % 2 ? -50 : 110); h += p; } r.frutas.push(['banana', q, h]);
    r.bloques.push([X(c, 330) - 70, c.h + 420, 140, 90, { fragil: true }]); r.doradas.push([X(c, 330), c.h + 480]); return cierra(c, r, h + 80, -c.lado); },
  // Bifurcación: a un lado tres frutas tranquilas; al otro, dos saltos atrevidos con la dorada.
  bifurca(c) { const r = vacia(), h = c.h + 235, x = c.W / 2; const F = altos(c.F).filter((f) => f !== 'coco'), f2 = F.length ? F : ['banana'];
    r.frutas.push([elige(c.az, f2), x + c.lado * 60, h], [elige(c.az, f2), x + c.lado * 200, h + 130], [elige(c.az, f2), x + c.lado * 330, h + 250], [elige(c.az, f2), x + c.lado * 200, h + 375]);
    r.frutas.push(['coco', x - c.lado * 110, h + 120], ['banana', x - c.lado * 190, h + 420]); r.doradas.push([x - c.lado * 330, h + 300]); for (const [dx, dh] of [[-60, 270], [-270, 390]]) r.verduras.push([elige(c.az, c.V.length ? c.V : ['pepino']), x + c.lado * dx, h + dh]); return cierra(c, r, h + 460, -c.lado); },
  // Patrulla: una rama larguísima con verduras que caminan y fruta baja.
  patrulla(c) { const r = vacia(), h = c.h + 330, a = 200, b = c.W - 200; r.frutas.push(['banana', X(c, 280), c.h + 235]); r.ramas.push([a, h, b, h + 6]); r.andan = [[0, a + 60, c.W / 2 - 60, 60 + c.d * 40], [0, c.W / 2 + 60, b - 60, 70 + c.d * 40]];
    const F = altos(c.F); for (const u of [0.2, 0.5, 0.8]) r.frutas.push([elige(c.az, F), a + (b - a) * u, h + 240]); r.frutas.push(['banana', X(c, -250), h + 375]); r.doradas.push([c.W / 2, h + 420]); return cierra(c, r, h + 455, -c.lado); },
  // Zarzas: el piso pincha en medio; hay que cruzar por arriba.
  zarzas(c) { const r = vacia(), h = c.h + 340; r.frutas.push(['banana', X(c, 260), c.h + 235]); r.ramas.push([180, h, c.W - 180, h + 6]); r.zonas.push({ tipo: 'espina', x: c.W / 2 - 120, h0: h, h1: h + 44, w: 240 }); const F = altos(c.F);
    r.frutas.push([elige(c.az, F), c.W / 2 + c.lado * 195, h + 240], [elige(c.az, F), c.W / 2 + c.lado * 30, h + 350], [elige(c.az, F), c.W / 2 - c.lado * 200, h + 470]); if (c.V.length) r.verduras.push([elige(c.az, c.V), c.W / 2 + c.lado * 40, h + 480]); r.doradas.push([c.W / 2, h + 250]); return cierra(c, r, h + 555, -c.lado); },
  // Repisas: bloques en zigzag, como subir por dentro de un ropero.
  repisas(c) { const r = vacia(); let h = c.h + 250, s = c.lado; const F = altos(c.F).filter((f) => f !== 'coco'), f2 = F.length ? F : ['banana'], cx = c.W / 2;
    for (let i = 0; i < 3; i++) { r.bloques.push([cx + (s > 0 ? 90 : -390), h - 10, 300, 60]); r.frutas.push([elige(c.az, f2), cx + s * 10, h - 15 + (i ? 0 : 0)]); r.frutas.push([elige(c.az, f2), cx + s * (i < 2 ? 220 : 110), h + 225]); s = -s; h += 250; }
    r.doradas.push([cx - s * 330, h - 170]); r.lado = s > 0 ? 1 : -1; r.piso = piso(c, r, h + 30, r.lado, c.W / 2 - 50); r.alto = h + 30 - c.h; return r; },
  // Viento que sube: flotar por la columna y agarrar a los lados.
  corriente(c) { const r = vacia(), x = X(c, 40), alto = 760; r.zonas.push({ tipo: 'viento', x: x - 120, h0: c.h + 40, h1: c.h + alto, w: 240, vy: -4300, tope: 560 }); const F = c.F; let s = c.lado;
    r.frutas.push(['banana', X(c, 250), c.h + 235]); for (let i = 0; i < 3; i++) { r.frutas.push([elige(c.az, altos(F)), x + s * -200, c.h + 330 + i * 170]); s = -s; if (c.V.length && i) r.verduras.push([elige(c.az, c.V), x + s * 20, c.h + 380 + i * 170, { mov: { ax: 70, per: 3.2 } }]); } r.doradas.push([x, c.h + alto + 110]); return cierra(c, r, c.h + alto + 20, -c.lado); },
  // Viento de lado: empuja en cada vuelo.
  vendaval(c) { const r = vacia(); const [fx, fh] = cadena(c, r, X(c, 200), c.h + 235, 4, -c.lado, altos(c.F).filter((f) => f !== 'coco').concat('banana')); r.zonas.push({ tipo: 'viento', x: 0, h0: c.h + 180, h1: fh + 60, w: c.W, vx: -c.lado * (260 + c.d * 200) }); r.doradas.push([X(c, -350), fh - 60]); return cierra(c, r, fh + 80, -c.lado); },
  // Estanque colgante: se nada a brazadas entre fruta sumergida.
  estanque(c) { const r = vacia(), a = c.W / 2 - 300, b = c.W / 2 + 300, h0 = c.h + 330, h1 = c.h + 800; r.zonas.push({ tipo: 'agua', x: a, h0, h1, w: b - a }); r.bloques.push([a - 60, h1 + 40, 60, h1 - h0 + 40], [b, h1 + 40, 60, h1 - h0 + 40]); r.ramas.push([a, h0, b, h0 + 2, { arco: 0 }]);
    r.frutas.push(['banana', X(c, 250), c.h + 235]); const F = altos(c.F); for (const [u, k] of [[-170, 150], [150, 190], [-150, 310], [150, 390]]) r.frutas.push([elige(c.az, F), c.W / 2 + u, h0 + k]); for (const [u, k] of [[0, 265], [0, 440]]) if (c.V.length) r.verduras.push([elige(c.az, c.V), c.W / 2 + u, h0 + k, { mov: { ax: 60, per: 4 } }]); r.doradas.push([c.W / 2 + 230, h0 + 290]); return cierra(c, r, h1 + 130, -c.lado); },
  // Burbujas: suben despacio; hay que esquivar.
  burbujas(c) { const r = vacia(), x = X(c, 30), alto = 820; r.zonas.push({ tipo: 'burbuja', x: x - 170, h0: c.h + 20, h1: c.h + alto, w: 340 }); const F = altos(c.F); for (let i = 0; i < 4; i++) { r.frutas.push([elige(c.az, F), x + (i % 2 ? 1 : -1) * 120, c.h + 260 + i * 160]); if (c.V.length && i < 3) r.verduras.push([elige(c.az, c.V), x + (i % 2 ? -1 : 1) * 90, c.h + 350 + i * 160]); } r.doradas.push([x + c.lado * 330, c.h + 640]); return cierra(c, r, c.h + alto - 30, -c.lado); },
  // Espiral: una vuelta completa alrededor del tronco.
  espiral(c) { const r = vacia(), n = 6; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 1.7, t = elige(c.az, altos(c.F).filter((f) => f !== 'coco').concat('banana')); r.frutas.push([t, c.W / 2 + c.lado * Math.cos(a) * 185, c.h + 235 + i * 112]); } r.doradas.push([c.W / 2, c.h + 560]); if (c.V.length) r.verduras.push([elige(c.az, c.V), c.W / 2 + c.lado * 20, c.h + 420]); return cierra(c, r, c.h + 235 + n * 112 - 30, c.lado); },
  // Cintas del mercado: dos pisos que se mueven solos, uno para cada lado, con la fruta colgada encima.
  cintas(c) { const r = vacia(), v = 150 + c.d * 90, F = altos(c.F), h = c.h + 335; r.frutas.push(['banana', X(c, 270), c.h + 235]);
    r.ramas.push([180, h, c.W - 180, h + 2, { cinta: c.lado * v, arco: 0 }]); for (const u of [200, -40, -290]) r.frutas.push([elige(c.az, F), X(c, u), h + 240]);
    if (c.V.length) r.verduras.push([elige(c.az, c.V), X(c, 80), h + 190], [elige(c.az, c.V), X(c, -165), h + 190]); r.frutas.push(['banana', X(c, -210), h + 365]);
    const h2 = h + 470; r.ramas.push([X(c, -150) - 260, h2, X(c, -150) + 260, h2 + 2, { cinta: -c.lado * v, arco: 0 }]); r.frutas.push([elige(c.az, F), X(c, -60), h2 + 240], [elige(c.az, F), X(c, 120), h2 + 350]); r.doradas.push([X(c, 390), h + 330]); return cierra(c, r, h2 + 430, c.lado); },
  // Géiseres: el chorro sale y se apaga. Se espera al borde, se entra cuando sopla y se suelta uno arriba.
  geiser(c) { const r = vacia(), F = altos(c.F), per = 3.4 - c.d * 0.6; let h = c.h, s = c.lado;
    for (let i = 0; i < 2; i++) { const x = c.W / 2 + s * 150; r.zonas.push({ tipo: 'viento', geiser: 1, x: x - 95, h0: h + 6, h1: h + 560, w: 190, vy: -5600, tope: 720, pulso: { per, abre: 0.52, fase: i * 0.5 } }); r.frutas.push(['banana', x + s * 190, h + 235], [elige(c.az, F), x - s * 180, h + 400], [elige(c.az, F), x + s * 150, h + 520]); if (c.V.length) r.verduras.push([elige(c.az, c.V), x, h + 660]);
      if (!i) { h += 610; r.ramas.push([c.W / 2 - s * 40 - 300, h, c.W / 2 - s * 40 + 300, h + 6]); s = -s; } }
    r.doradas.push([X(c, 390), c.h + 640]); return cierra(c, r, h + 590, s); },
  // Hojas gigantes que se abren y se cierran: hay que llegar cuando están abiertas.
  hojas(c) { const r = vacia(), F = altos(c.F).filter((f) => f !== 'coco'), f2 = F.length ? F : ['banana'], per = 5 - c.d; let h = c.h, s = c.lado; r.frutas.push([elige(c.az, f2), X(c, 230), h + 235]);
    for (let i = 0; i < 4; i++) { h += 285; const x = c.W / 2 + s * 90; r.ramas.push([x - 150, h, x + 150, h + 2, { arco: 0, pulso: { per, abre: 0.66, fase: (i % 2) * 0.5 } }]); s = -s; r.frutas.push([elige(c.az, f2), c.W / 2 + s * 60, h + 235]); }
    if (c.V.length) r.verduras.push([elige(c.az, c.V), X(c, 330), c.h + 620], [elige(c.az, c.V), X(c, -330), c.h + 900]); r.doradas.push([X(c, -330), c.h + 560]); return cierra(c, r, h + 300, s); },
  // Cortina: una fila de verduras que sube y baja dejando huecos.
  cortina(c) { const r = vacia(), V = c.V.length ? c.V : ['pepino'], F = altos(c.F); r.frutas.push([elige(c.az, F), X(c, 260), c.h + 235], ['mango', X(c, 170), c.h + 360], ['mango', X(c, -230), c.h + 370], [elige(c.az, F), X(c, -200), c.h + 500], [elige(c.az, F), X(c, -80), c.h + 640]);
    for (let i = 0; i < 3; i++) r.verduras.push([V[i % V.length], X(c, 70 - i * 80), c.h + 540, { mov: { ay: 110, per: 3.4, fase: i * 0.33 } }]); r.doradas.push([X(c, -380), c.h + 420]); return cierra(c, r, c.h + 720, -c.lado); },
};
export const PAR = { pepino: 'banana', brocoli: 'coco', cebolla: 'maracuya', remolacha: 'pitaya', berenjena: 'papaya', chile: 'guayaba', zanahoria: 'pina', repollo: 'guanabana' };

export const azar = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

// Junta salas en un árbol. receta = { id, region, salas: [...], F, V, d, modo, ...extras }
export function armar(rec, semilla) {
  const az = azar(semilla * 7919 + 13), W = rec.W || 1240; let h = 0, lado = rec.lado || (az() < 0.5 ? -1 : 1); const lado0 = lado;
  const d = { ramas: [], frutas: [], doradas: [], verduras: [], hongos: [], zonas: [], bloques: [], andantes: [] };
  rec.salas.forEach((n, i) => {
    const c = { h: h + (i ? 8 : 0), lado, W, az, d: Math.min(1, rec.d + i * 0.04), F: rec.F, V: rec.V || [], k: rec.k, solo: rec.solo }, r = SALAS[n](c), base = d.ramas.length;
    if (r.andan) for (const [k, a, b, v] of r.andan) d.andantes.push([(rec.V && rec.V[0]) || 'pepino', 1 + base + k, a, b, v]);
    for (const k of ['ramas', 'frutas', 'verduras', 'hongos', 'zonas', 'bloques']) d[k].push(...r[k]);
    d.posibles = [...(d.posibles || []), ...r.doradas]; h += r.alto + (i ? 8 : 0); lado = r.lado;
  });
  // Tres doradas repartidas por la altura
  const P = d.posibles.map(([x, y, , op]) => [Math.max(80, Math.min(W - 80, x)), y, 'banana', op]); const n = P.length;
  d.doradas = n <= 3 ? P : [P[Math.floor(n * 0.15)], P[Math.floor(n * 0.5)], P[n - 1]]; delete d.posibles;
  // El último piso remata el árbol; en las subidas es la meta.
  const u = d.ramas.at(-1); u[4] = { ...u[4], meta: 1 };
  return { ancho: W, alto: h + 330, inicio: [W / 2 + lado0 * 330, 0], resorte: W / 2 + lado0 * 200, lado0, ...d };
}
