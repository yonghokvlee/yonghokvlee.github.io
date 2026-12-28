/* Separa a la persona del fondo, dentro del teléfono.
   Modelo: MediaPipe Selfie Segmenter (Google, Apache-2.0), convertido con scripts/convertir_modelo.py.
   La foto nunca sale del aparato. */
const Recorte = (() => {
  let red = null;

  function mediaPrecision(u16) {
    const f = new Float32Array(u16.length);
    for (let i = 0; i < u16.length; i++) {
      const h = u16[i], s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, m = h & 1023;
      f[i] = e === 0 ? s * m * 2 ** -24 : s * (1 + m / 1024) * 2 ** (e - 15);
    }
    return f;
  }

  function cargar(modelo, bytes) {
    red = { ...modelo, w: mediaPrecision(new Uint16Array(bytes)) };
  }

  const relleno = (dentro, fuera, k, paso) => Math.max(0, (fuera - 1) * paso + k - dentro) >> 1;

  function conv(x, [H, W, C], o, w) {
    const [h, a, c] = o.f, [, kh, kw] = o.k, y = new Float32Array(h * a * c), s = o.paso;
    if (kh === 1 && kw === 1) {
      for (let p = 0, n = h * a; p < n; p++) {
        const px = p * C, py = p * c;
        for (let q = 0; q < c; q++) {
          let v = w[o.b + q], iw = o.w + q * C;
          for (let i = 0; i < C; i++) v += x[px + i] * w[iw + i];
          y[py + q] = v;
        }
      }
      return y;
    }
    const pt = relleno(H, h, kh, s), pl = relleno(W, a, kw, s);
    for (let r = 0; r < h; r++) for (let t = 0; t < a; t++) for (let q = 0; q < c; q++) {
      let v = w[o.b + q];
      for (let i = 0; i < kh; i++) {
        const yy = r * s + i - pt; if (yy < 0 || yy >= H) continue;
        for (let j = 0; j < kw; j++) {
          const xx = t * s + j - pl; if (xx < 0 || xx >= W) continue;
          const px = (yy * W + xx) * C, iw = o.w + ((q * kh + i) * kw + j) * C;
          for (let z = 0; z < C; z++) v += x[px + z] * w[iw + z];
        }
      }
      y[(r * a + t) * c + q] = v;
    }
    return y;
  }

  function porCanal(x, [H, W, C], o, w) {
    const [h, a] = o.f, [, kh, kw] = o.k, s = o.paso, y = new Float32Array(h * a * C);
    const pt = relleno(H, h, kh, s), pl = relleno(W, a, kw, s);
    for (let r = 0; r < h; r++) for (let t = 0; t < a; t++) {
      const py = (r * a + t) * C;
      for (let q = 0; q < C; q++) y[py + q] = w[o.b + q];
      for (let i = 0; i < kh; i++) {
        const yy = r * s + i - pt; if (yy < 0 || yy >= H) continue;
        for (let j = 0; j < kw; j++) {
          const xx = t * s + j - pl; if (xx < 0 || xx >= W) continue;
          const px = (yy * W + xx) * C, iw = o.w + (i * kw + j) * C;
          for (let q = 0; q < C; q++) y[py + q] += x[px + q] * w[iw + q];
        }
      }
    }
    return y;
  }

  function agrandar(x, [H, W, C], o) {
    const [h, a] = o.f, y = new Float32Array(h * a * C), d = o.centro ? 0.5 : 0;
    const ey = o.esquinas ? (H - 1) / (h - 1) : H / h, ex = o.esquinas ? (W - 1) / (a - 1) : W / a;
    for (let r = 0; r < h; r++) {
      const fy = Math.max(0, (r + d) * ey - d), y0 = Math.min(H - 1, fy | 0), y1 = Math.min(H - 1, y0 + 1), ay = fy - y0;
      for (let t = 0; t < a; t++) {
        const fx = Math.max(0, (t + d) * ex - d), x0 = Math.min(W - 1, fx | 0), x1 = Math.min(W - 1, x0 + 1), ax = fx - x0;
        for (let q = 0; q < C; q++) {
          const v = (i, j) => x[(i * W + j) * C + q];
          y[(r * a + t) * C + q] = (v(y0, x0) * (1 - ax) + v(y0, x1) * ax) * (1 - ay) + (v(y1, x0) * (1 - ax) + v(y1, x1) * ax) * ay;
        }
      }
    }
    return y;
  }

  function traspuesta(x, [H, W, C], o, w) {
    const y = new Float32Array(H * 2 * W * 2).fill(w[o.b]);
    for (let r = 0; r < H; r++) for (let t = 0; t < W; t++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      let v = 0; const px = (r * W + t) * C, iw = o.w + (i * 2 + j) * C;
      for (let q = 0; q < C; q++) v += x[px + q] * w[iw + q];
      y[(r * 2 + i) * W * 2 + t * 2 + j] += v;
    }
    return y;
  }

  const punto = {
    RELU: v => (v > 0 ? v : 0),
    HARD_SWISH: v => v * Math.min(6, Math.max(0, v + 3)) / 6,
    LOGISTIC: v => 1 / (1 + Math.exp(-v)),
  };

  /* rgb: Float32Array 256×256×3 con valores 0..1. Devuelve 256×256 con la probabilidad de persona. */
  function persona(rgb) {
    const T = { [red.entrada]: rgb }, F = { [red.entrada]: [256, 256, 3] }, w = red.w;
    for (const o of red.ops) {
      const x = T[o.e[0]], f = F[o.e[0]]; let y;
      if (o.t === 'CONV_2D') y = conv(x, f, o, w);
      else if (o.t === 'DEPTHWISE_CONV_2D') y = porCanal(x, f, o, w);
      else if (o.t === 'CUSTOM') y = traspuesta(x, f, o, w);
      else if (o.t === 'RESIZE_BILINEAR') y = agrandar(x, f, o);
      else if (o.t === 'AVERAGE_POOL_2D') {
        const [H, W, C] = f; y = new Float32Array(C);
        for (let i = 0; i < x.length; i++) y[i % C] += x[i];
        for (let q = 0; q < C; q++) y[q] /= H * W;
      } else if (o.t === 'ADD') {
        const z = T[o.e[1]]; y = new Float32Array(x.length);
        for (let i = 0; i < x.length; i++) y[i] = x[i] + z[i];
      } else if (o.t === 'MUL') {
        const z = T[o.e[1]], C = z.length; y = new Float32Array(x.length);
        for (let i = 0; i < x.length; i++) y[i] = x[i] * z[i % C];
      } else {
        const fn = punto[o.t]; y = new Float32Array(x.length);
        for (let i = 0; i < x.length; i++) y[i] = fn(x[i]);
      }
      T[o.s] = y; F[o.s] = o.f;
    }
    return T[red.salida];
  }
  return { cargar, persona };
})();
if (typeof module !== 'undefined') module.exports = Recorte;
