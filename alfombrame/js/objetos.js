/* Encuentra mascotas y vehículos en la foto, dentro del teléfono, para poder quitarles el fondo.
   Modelo: MediaPipe DeepLab v3 (Google, Apache-2.0), convertido con scripts/convertir_objetos.py. */
const Objetos = (() => {
  const LADO = 257;
  /* clases de Pascal VOC que sirven de protagonista: avión, bici, pájaro, bote, bus, carro, gato, vaca, perro, caballo, moto, oveja, tren */
  const COSAS = [1, 2, 3, 4, 6, 7, 8, 10, 12, 13, 14, 17, 19], GENTE = 15, AVE = 3, VEHICULOS = [1, 2, 4, 6, 7, 14, 19];
  let red = null;

  function cargar(modelo, bytes) {
    const reales = new Float32Array(bytes, 0, modelo.reales), enteros = new Int8Array(bytes, modelo.reales * 4);
    red = { ...modelo, reales, enteros, listos: false };
  }
  /* los pesos se pasan a decimales la primera vez que se usan */
  function preparar() {
    if (red.listos) return; red.listos = true;
    for (const o of red.ops) {
      if (!o.k) continue;
      const [n, h, a, c] = o.k, t = n * h * a * c, W = new Float32Array(t), porCanal = o.t === 'DEPTHWISE_CONV_2D', C = porCanal ? c : n, bloque = t / n;
      for (let i = 0; i < t; i++) W[i] = red.enteros[o.w + i] * red.reales[o.q + (porCanal ? i % C : i / bloque | 0)];
      o.W = W; o.B = red.reales.subarray(o.b, o.b + C);
    }
  }

  const activa = (y, a) => { if (a === 1) for (let i = 0; i < y.length; i++) { if (y[i] < 0) y[i] = 0; } else if (a === 3) for (let i = 0; i < y.length; i++) { if (y[i] < 0) y[i] = 0; else if (y[i] > 6) y[i] = 6; } return y; };
  const relleno = (dentro, fuera, k, paso, sep) => Math.max(0, (fuera - 1) * paso + (k - 1) * sep + 1 - dentro) >> 1;

  function conv(x, [H, W, C], o) {
    const [h, a, c] = o.f, [, kh, kw] = o.k, y = new Float32Array(h * a * c), w = o.W, B = o.B;
    if (kh === 1) {
      /* de cuatro en cuatro canales de salida: menos vueltas sobre la entrada */
      for (let p = 0, n = h * a; p < n; p++) {
        const px = p * C, py = p * c; let q = 0;
        for (; q + 3 < c; q += 4) {
          let v0 = B[q], v1 = B[q + 1], v2 = B[q + 2], v3 = B[q + 3]; const i0 = q * C, i1 = i0 + C, i2 = i1 + C, i3 = i2 + C;
          for (let i = 0; i < C; i++) { const e = x[px + i]; v0 += e * w[i0 + i]; v1 += e * w[i1 + i]; v2 += e * w[i2 + i]; v3 += e * w[i3 + i]; }
          y[py + q] = v0; y[py + q + 1] = v1; y[py + q + 2] = v2; y[py + q + 3] = v3;
        }
        for (; q < c; q++) { let v = B[q]; const iw = q * C; for (let i = 0; i < C; i++) v += x[px + i] * w[iw + i]; y[py + q] = v; }
      }
      return activa(y, o.act);
    }
    const s = o.paso, pt = relleno(H, h, kh, s, 1), pl = relleno(W, a, kw, s, 1);
    for (let r = 0; r < h; r++) for (let t = 0; t < a; t++) for (let q = 0; q < c; q++) {
      let v = B[q];
      for (let i = 0; i < kh; i++) {
        const yy = r * s + i - pt; if (yy < 0 || yy >= H) continue;
        for (let j = 0; j < kw; j++) {
          const xx = t * s + j - pl; if (xx < 0 || xx >= W) continue;
          const px = (yy * W + xx) * C, iw = ((q * kh + i) * kw + j) * C;
          for (let z = 0; z < C; z++) v += x[px + z] * w[iw + z];
        }
      }
      y[(r * a + t) * c + q] = v;
    }
    return activa(y, o.act);
  }

  function porCanal(x, [H, W, C], o) {
    const [h, a] = o.f, [, kh, kw] = o.k, s = o.paso, d = o.sep, w = o.W, y = new Float32Array(h * a * C);
    const pt = relleno(H, h, kh, s, d), pl = relleno(W, a, kw, s, d);
    for (let r = 0; r < h; r++) for (let t = 0; t < a; t++) {
      const py = (r * a + t) * C; y.set(o.B, py);
      for (let i = 0; i < kh; i++) {
        const yy = r * s + i * d - pt; if (yy < 0 || yy >= H) continue;
        for (let j = 0; j < kw; j++) {
          const xx = t * s + j * d - pl; if (xx < 0 || xx >= W) continue;
          const px = (yy * W + xx) * C, iw = (i * kw + j) * C;
          for (let q = 0; q < C; q++) y[py + q] += x[px + q] * w[iw + q];
        }
      }
    }
    return activa(y, o.act);
  }

  /* rgb: 257×257×3 con valores −1..1 → 33×33×21 */
  function correr(rgb) {
    preparar();
    const T = { [red.entrada]: rgb }, F = { [red.entrada]: [LADO, LADO, 3] };
    for (const o of red.ops) {
      const x = T[o.e[0]], f = F[o.e[0]]; let y;
      if (o.t === 'CONV_2D') y = conv(x, f, o);
      else if (o.t === 'DEPTHWISE_CONV_2D') y = porCanal(x, f, o);
      else if (o.t === 'ADD') { const z = T[o.e[1]]; y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] + z[i]; }
      else if (o.t === 'AVERAGE_POOL_2D') { const [H, W, C] = f; y = new Float32Array(C); for (let i = 0; i < x.length; i++) y[i % C] += x[i] / (H * W); }
      else if (o.t === 'RESIZE_BILINEAR') { const [h, a, C] = o.f; y = new Float32Array(h * a * C); if (f[0] === 1) for (let i = 0; i < h * a; i++) y.set(x, i * C); else y.set(x); }
      else if (o.t === 'CONCATENATION') { const [h, a, C] = o.f; y = new Float32Array(h * a * C); let de = 0; for (const e of o.e) { const z = T[e], c = F[e][2]; for (let p = 0; p < h * a; p++) for (let q = 0; q < c; q++) y[p * C + de + q] = z[p * c + q]; de += c; } }
      T[o.s] = y; F[o.s] = o.f;
    }
    return T[red.salida];
  }

  function mirar(foto, r) {
    const c = document.createElement('canvas'); c.width = c.height = LADO; const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high'; g.drawImage(foto, r.x, r.y, r.an, r.al, 0, 0, LADO, LADO);
    const d = g.getImageData(0, 0, LADO, LADO).data, e = new Float32Array(LADO * LADO * 3);
    for (let i = 0, j = 0; i < d.length; i += 4) for (let q = 0; q < 3; q++) e[j++] = d[i + q] / 127.5 - 1;
    return juzgar(correr(e));
  }
  /* cuánto le gana la mejor mascota o vehículo a todo lo demás, en cada casilla */
  function juzgar(y) {
    const n = 33 * 33, cosa = new Float32Array(n), quien = new Uint8Array(n); let gente = 0, cosas = 0, ruedas = 0, aves = 0;
    for (let p = 0; p < n; p++) {
      let a = -1e9, b = -1e9, k = 0, m = -1e9;
      for (let q = 0; q < 21; q++) { const v = y[p * 21 + q]; if (v > m) { m = v; k = q; } if (COSAS.includes(q)) { if (v > a) a = v; } else if (v > b) b = v; }
      cosa[p] = a - b; if (a > b) { cosas++; if (VEHICULOS.includes(k)) ruedas++; if (k === AVE) aves++; } else if (k === GENTE) { gente++; quien[p] = 1; }
    }
    return { cosa, quien, gente: gente / n, cosas: cosas / n, ruedas: ruedas / n, aves: aves / n };
  }

  /* Devuelve null, o dónde está el protagonista y su recorte: {caja, marco, m} con m de 33×33 sobre `marco` */
  const vistas = new WeakMap(), vista = foto => { let v = vistas.get(foto); if (!v) vistas.set(foto, v = mirar(foto, { x: 0, y: 0, an: foto.width, al: foto.height })); return v; };
  /* dónde ve gente este modelo, en 33×33: sirve para saber si el recorte de personas es de fiar */
  const gente = foto => vista(foto).quien;
  function buscar(foto) {
    const W = foto.width, H = foto.height, uno = vista(foto);
    if (uno.cosas < 0.006 || uno.gente > uno.cosas * 0.7) return null;
    const c = cajaDe(uno.cosa); if (!c) return null;
    /* segunda mirada, de cerca: el borde sale mejor y lo chico se ve grande */
    const px = v => v / 33, an = (c[2] - c[0] + 1) / 33 * W, al = (c[3] - c[1] + 1) / 33 * H, lado = Math.max(an, al) * 1.35, cx = px((c[0] + c[2] + 1) / 2) * W, cy = px((c[1] + c[3] + 1) / 2) * H;
    const marco = { an: Math.min(W, Math.max(lado, 64)), al: Math.min(H, Math.max(lado, 64)) };
    marco.x = Math.min(W - marco.an, Math.max(0, cx - marco.an / 2)); marco.y = Math.min(H - marco.al, Math.max(0, cy - marco.al / 2));
    let m = marco.an * marco.al < 0.8 * W * H ? mirar(foto, marco).cosa : null, r = marco;
    let d = m && cajaDe(m);
    if (!d) { m = uno.cosa; r = { x: 0, y: 0, an: W, al: H }; d = c; }
    /* sin seguridad no se recorta: en 24 fotos de prueba, los aciertos pasan de 2.6 y los errores (un muro, monedas, una rama) no llegan a 2 */
    let s = 0, k = 0; for (const v of m) if (v > 0) { s += v; k++; } if (s / k < 2.3) return null;
    /* si alguien posa junto al carro, recortar sólo el carro lo borraría */
    /* un carro chico casi siempre es parte de la foto de una casa o una calle: se ofrece recortarlo, pero no se hace solo */
    const conGente = uno.ruedas >= uno.cosas / 2 && uno.gente > 0.0035, 
      /* si la foto le corta la cabeza o dos lados, sin el fondo se vería cortado a regla */
      toca = (d[0] / 33 * r.an + r.x < W * 0.02) + ((d[2] + 1) / 33 * r.an + r.x > W * 0.98) + 2 * (d[1] / 33 * r.al + r.y < H * 0.02), 
      /* un ave casi siempre está entre ramas: sin ellas pierde la cola y no se entiende */
      solo = !conGente && uno.aves < uno.cosas / 2 && toca < 2 && d.lleno > 0.44 && (uno.ruedas < uno.cosas / 2 || uno.cosas > 0.12);
    return { solo, ave: uno.aves >= uno.cosas / 2, cortada: toca > 1 && uno.ruedas < uno.cosas / 2, marco: r, m, caja: { x: r.x + d[0] / 33 * r.an, y: r.y + d[1] / 33 * r.al, an: (d[2] - d[0] + 1) / 33 * r.an, al: (d[3] - d[1] + 1) / 33 * r.al } };
  }
  /* la mancha más grande; las demás se borran si son chicas */
  function cajaDe(m) {
    const de = new Uint8Array(1089), g = [];
    for (let s = 0; s < 1089; s++) {
      if (de[s] || m[s] <= 0) continue; const l = [s]; de[s] = 1;
      for (let a = 0; a < l.length; a++) { const i = l[a], x = i % 33; for (const j of [x ? i - 1 : -1, x < 32 ? i + 1 : -1, i - 33, i + 33]) if (j >= 0 && j < 1089 && !de[j] && m[j] > 0) { de[j] = 1; l.push(j); } }
      g.push(l);
    }
    if (!g.length) return null; g.sort((a, b) => b.length - a.length); if (g[0].length < 6) return null;
    /* qué tanto llena su caja la mancha principal: una mascota medio tapada sale como tira y no se entiende sin el fondo */
    const xs = g[0].map(i => i % 33), ys = g[0].map(i => i / 33 | 0), c = [33, 33, 0, 0]; c.lleno = g[0].length / ((Math.max(...xs) - Math.min(...xs) + 1) * (Math.max(...ys) - Math.min(...ys) + 1));
    for (const l of g) { if (l.length < g[0].length * 0.25) { for (const i of l) m[i] = -4; continue; } for (const i of l) { const x = i % 33, y = i / 33 | 0; c[0] = Math.min(c[0], x); c[1] = Math.min(c[1], y); c[2] = Math.max(c[2], x); c[3] = Math.max(c[3], y); } }
    return c;
  }
  /* probabilidad de protagonista en un punto de la foto */
  function en(o, x, y) {
    const r = o.marco, fx = (x - r.x) / r.an * 33 - 0.5, fy = (y - r.y) / r.al * 33 - 0.5; if (fx < -0.5 || fy < -0.5 || fx > 32.5 || fy > 32.5) return 0;
    const X = Math.min(32, Math.max(0, fx)), Y = Math.min(32, Math.max(0, fy)), a = Math.min(31, X | 0), b = Math.min(31, Y | 0), u = X - a, v = Y - b, m = o.m;
    return 1 / (1 + Math.exp(-0.8 - ((m[b * 33 + a] * (1 - u) + m[b * 33 + a + 1] * u) * (1 - v) + (m[b * 33 + 33 + a] * (1 - u) + m[b * 33 + 34 + a] * u) * v)));
  }
  return { cargar, correr, juzgar, buscar, en, gente };
})();
if (typeof module !== 'undefined') module.exports = Objetos;
