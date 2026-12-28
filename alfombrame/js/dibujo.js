/* Convierte una foto en el plano de una alfombra: qué color de aserrín va en cada punto.
   Todo ocurre en el teléfono. */
const Dibujo = (() => {
  const AN = 800, AL = 1280;                       // tamaño del plano
  const FOTO = { x: 72, y: 72, an: 656, al: 820 };  // ventana de la foto (4:5)
  const FAJA = { x: 72, y: 956, an: 656, al: 252 }; // franja de abajo, para el nombre
  const TONOS = 10;

  /* fondo de la foto, orilla, figura de la orilla, centro de las flores */
  const COMBOS = {
    turquesa: ['#10A7A2', '#5C1F7C', '#FFC01E', '#EF3E7E'],
    morado: ['#6B2A96', '#F5B400', '#C5174F', '#FFF3DC'],
    amarillo: ['#FBB800', '#C2181E', '#FFF0D2', '#17803F'],
    rosado: ['#EA2F80', '#0B7A88', '#FFCF33', '#FFFFFF'],
    azul: ['#1C4FB0', '#EE5F1C', '#FFF4E0', '#FFC61A'],
    verde: ['#2C8F3F', '#7C1B5B', '#FF9CBD', '#FFD23F'],
  };

  const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lin = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const LIN = Float32Array.from({ length: 256 }, (_, i) => lin(i));
  function lab(r, g, b) {
    r = LIN[r | 0]; g = LIN[g | 0]; b = LIN[b | 0];
    const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0815 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
    return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s];
  }
  function rgbDeLab(L, a, b) {
    const l = (L + 0.3963 * a + 0.2158 * b) ** 3, m = (L - 0.1056 * a - 0.0639 * b) ** 3, s = (L - 0.0895 * a - 1.2915 * b) ** 3;
    return [4.0767 * l - 3.3077 * m + 0.231 * s, -1.2685 * l + 2.6098 * m - 0.3413 * s, -0.0042 * l - 0.7034 * m + 1.7076 * s]
      .map(v => (v = Math.min(1, Math.max(0, v)), Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055))));
  }

  function lienzo(an, al) { const c = document.createElement('canvas'); c.width = an; c.height = al; return c; }

  /* media en caja, separable, O(n) */
  function caja(f, an, al, r) {
    const t = new Float32Array(f.length), o = new Float32Array(f.length);
    for (let y = 0; y < al; y++) {
      let s = 0, n = 0;
      for (let x = -r; x < an; x++) {
        if (x + r < an) { s += f[y * an + x + r]; n++; }
        if (x - r - 1 >= 0) { s -= f[y * an + x - r - 1]; n--; }
        if (x >= 0) t[y * an + x] = s / n;
      }
    }
    for (let x = 0; x < an; x++) {
      let s = 0, n = 0;
      for (let y = -r; y < al; y++) {
        if (y + r < al) { s += t[(y + r) * an + x]; n++; }
        if (y - r - 1 >= 0) { s -= t[(y - r - 1) * an + x]; n--; }
        if (y >= 0) o[y * an + x] = s / n;
      }
    }
    return o;
  }

  /* suaviza sin borrar los bordes (filtro guiado por la luz de la misma foto) */
  function alisar(canal, guia, an, al, r, eps) {
    const n = guia.length, mg = caja(guia, an, al, r), mc = caja(canal, an, al, r);
    const gg = new Float32Array(n), gc = new Float32Array(n);
    for (let i = 0; i < n; i++) { gg[i] = guia[i] * guia[i]; gc[i] = guia[i] * canal[i]; }
    const mgg = caja(gg, an, al, r), mgc = caja(gc, an, al, r), a = new Float32Array(n), b = new Float32Array(n);
    for (let i = 0; i < n; i++) { a[i] = (mgc[i] - mg[i] * mc[i]) / (mgg[i] - mg[i] * mg[i] + eps); b[i] = mc[i] - a[i] * mg[i]; }
    const ma = caja(a, an, al, r), mb = caja(b, an, al, r);
    for (let i = 0; i < n; i++) a[i] = ma[i] * guia[i] + mb[i];
    return a;
  }

  function mascara(foto, c) {
    const t = lienzo(256, 256), g = t.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#888'; g.fillRect(0, 0, 256, 256);
    g.imageSmoothingQuality = 'high';
    g.drawImage(foto, c.x, c.y, c.an, c.al, 0, 0, 256, 256);
    const d = g.getImageData(0, 0, 256, 256).data, e = new Float32Array(256 * 256 * 3);
    for (let i = 0, j = 0; i < d.length; i += 4) { e[j++] = d[i] / 255; e[j++] = d[i + 1] / 255; e[j++] = d[i + 2] / 255; }
    return Recorte.persona(e);
  }

  /* la foto entera se mira una sola vez */
  const enteras = new WeakMap(), entera = foto => { let m = enteras.get(foto); if (!m) enteras.set(foto, m = mascara(foto, { x: 0, y: 0, an: foto.width, al: foto.height })); return m; };

  /* ¿coinciden los dos modelos en dónde hay gente? Si uno ve gente que el otro borraría, o recorta algo que no es gente
     (un cuadro, una multitud), es mejor no quitar el fondo sin preguntar */
  function acuerdo(foto, quien) {
    const m = entera(foto); let q = 0, falta = 0, s = 0, sobra = 0;
    for (let y = 0; y < 33; y++) for (let x = 0; x < 33; x++) {
      const v = m[Math.min(255, (y + 0.5) / 33 * 256 | 0) * 256 + Math.min(255, (x + 0.5) / 33 * 256 | 0)], w = quien[y * 33 + x];
      if (w) { q++; if (v < 0.5) falta++; } if (v > 0.6) { s++; if (!w) sobra++; }
    }
    return { falta: falta / (q || 1), sobra: sobra / (s || 1), q: q / 1089, s: s / 1089 };
  }

  /* ¿en qué orillas de la foto está cortada la figura? [izquierda, derecha, arriba, abajo] */
  function cortes(foto, cosa) {
    if (cosa) { const b = cosa.caja, W = foto.width, H = foto.height; return [b.x < W * 0.03, b.x + b.an > W * 0.97, b.y < H * 0.03, b.y + b.al > H * 0.97]; }
    const m = entera(foto), s = [0, 0, 0, 0]; for (let i = 0; i < 256; i++) { s[0] += m[i * 256 + 2] > 0.6; s[1] += m[i * 256 + 253] > 0.6; s[2] += m[512 + i] > 0.6; s[3] += m[253 * 256 + i] > 0.6; }
    return s.map(v => v > 10);
  }

  /* Busca a la persona y propone el encuadre: cara y hombros, no el cuerpo entero. */
  function encuadre(foto, cosa, nadie) {
    const W = foto.width, H = foto.height;
    if (cosa && cosa.ave && nadie) {
      /* un ave se ve de cerca, pero con su rama */
      const b = cosa.caja, al = Math.min(H, W * 1.25, Math.max(b.an * 1.25, b.al, H * 0.2) * 1.35), an = al * 0.8;
      return { an, al, x: Math.min(W - an, Math.max(0, b.x + b.an / 2 - an / 2)), y: Math.min(H - al, Math.max(0, b.y + b.al / 2 - al / 2)) };
    }
    if (cosa) {
      /* mascota o vehículo entero, con aire alrededor. Si es ancho, el marco puede pasarse de la foto: ahí va el fondo liso */
      const b = cosa.caja, orillas = (b.x < W * 0.03) + (b.y < H * 0.03) + (b.x + b.an > W * 0.97) + (b.y + b.al > H * 0.97);
      let al = Math.max(b.an * 1.14 * 1.25, b.al * 1.14, H * 0.1);
      /* si la foto le cortó dos lados, mejor un retrato que llene el marco: así no se ven los cortes rectos */
      if (orillas > 1) { al = Math.min(al, H, W * 1.25); const an = al * 0.8; return { an, al, x: Math.min(W - an, Math.max(0, b.x + b.an / 2 - an / 2)), y: Math.min(H - al, Math.max(0, b.y + b.al / 2 - al / 2)) }; }
      /* cortado por un lado, media alfombra quedaría vacía y el animal pegado a la orilla: se le toma un retrato que llene el ancho */
      if ((b.x < W * 0.03 || b.x + b.an > W * 0.97) && b.al > b.an * 0.9) al = Math.min(al, b.an * 1.04 * 1.25);
      const an = al * 0.8;
      /* si la foto lo cortó, el corte va contra la orilla de la alfombra */
      const poner = (d, largo, marco, total) => { const a = d < total * 0.03, z = d + largo > total * 0.97; return a && !z ? 0 : z && !a ? total - marco : d + largo / 2 - marco / 2; };
      return { an, al, x: poner(b.x, b.an, an, W), y: b.y + b.al > H * 0.97 ? H - al : poner(b.y, b.al, al, H) };
    }
    const m = nadie ? new Float32Array(65536) : entera(foto);
    let total = 0, x0 = 256, x1 = 0, y0 = 256;
    const fila = new Float32Array(256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) if (m[y * 256 + x] > 0.6) { total++; fila[y]++; }
    const maxAl = Math.min(H, W * 1.25);
    let c = { al: maxAl, an: maxAl * 0.8 }; c.x = (W - c.an) / 2; c.y = (H - c.al) * 0.42;
    if (total > 0.03 * 65536) {
      while (y0 > 0 && fila[256 - y0] < 3) y0--;
      y0 = 256 - y0;
      /* ancho de los hombros: mirar sólo la parte de arriba */
      let y1 = 255; while (y1 > 0 && fila[y1] < 3) y1--;
      const alto = (y1 - y0) / 256 * H, hasta = Math.min(y1, y0 + Math.max(24, (alto > 1.7 * W * 0.4 ? 0.42 : 0.75) * (y1 - y0)));
      for (let y = y0; y <= hasta; y++) for (let x = 0; x < 256; x++) if (m[y * 256 + x] > 0.6) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
      /* de cuerpo entero la cara quedaría de unos pocos granos: se toma de la cintura para arriba y el ancho lo pone el bulto, no un brazo estirado */
      if (alto > 1.7 * (x1 - x0) / 256 * W || alto > 0.6 * H) {
        const col = new Float32Array(256); let s = 0; for (let y = y0; y <= y0 + 0.5 * (y1 - y0); y++) for (let x = 0; x < 256; x++) if (m[y * 256 + x] > 0.6) { col[x]++; s++; }
        let a = 0, i = 0, j = 255; while (a < s * 0.03) a += col[i++]; a = 0; while (a < s * 0.03) a += col[j--];
        const cabe = (j - i) / 256 * W * 1.12 * 1.25, al = Math.max(cabe, alto * 0.5), an = al * 0.8;
        if (al < Math.min(maxAl, (x1 - x0) / 256 * W * 1.45)) { c = { an, al, x: (i + j) / 512 * W - an / 2, y: y0 / 256 * H - al * 0.07 }; c.x = Math.min(W - c.an, Math.max(0, c.x)); c.y = Math.min(H - c.al, Math.max(0, c.y)); return c; }
      }
      const px = x0 / 256 * W, pan = (x1 - x0) / 256 * W, py = y0 / 256 * H;
      let al = Math.min(maxAl, Math.max(pan * 1.16 * 1.25, H * 0.12));
      const an = al * 0.8;
      c = { an, al, x: px + pan / 2 - an / 2, y: py - al * 0.09 };
    }
    else interes(foto, c);
    c.x = Math.min(W - c.an, Math.max(0, c.x)); c.y = Math.min(H - c.al, Math.max(0, c.y));
    return c;
  }

  /* Sin personas: corre el marco hacia lo que se distingue del resto (una mascota a la orilla de la foto). */
  function interes(foto, c) {
    const W = foto.width, H = foto.height, e = 64 / Math.max(W, H), an = Math.max(8, W * e | 0), al = Math.max(8, H * e | 0), n = an * al;
    const t = lienzo(an, al), g = t.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(foto, 0, 0, an, al);
    const d = g.getImageData(0, 0, an, al).data, P = [0, 1, 2].map(() => new Float32Array(n)), s = new Float32Array(n);
    for (let i = 0; i < n; i++) lab(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]).forEach((v, q) => { P[q][i] = v; });
    for (const f of P) { const fino = caja(f, an, al, 1), lejos = caja(f, an, al, 14); for (let i = 0; i < n; i++) s[i] += (fino[i] - lejos[i]) ** 2; }
    const v = caja(s.map(Math.sqrt), an, al, 2), w = c.an * e, h = c.al * e; let top = -1, x0 = c.x, y0 = c.y;
    for (let y = 0; y <= al - h + 0.5; y++) for (let x = 0; x <= an - w + 0.5; x++) {
      let q = 0;
      /* lo del centro del marco cuenta más, y también que el marco no se aleje sin razón */
      for (let b = 0; b < al; b++) for (let a = 0; a < an; a++) { const u = (a + 0.5 - x - w / 2) / w, z = (b + 0.5 - y - h / 2) / h; q += v[b * an + a] * Math.exp(-9 * (u * u + z * z)); }
      q *= 1 - 0.22 * Math.abs(x + w / 2 - an / 2) / (an / 2) - 0.22 * Math.abs(y + h / 2 - al / 2) / (al / 2);
      if (q > top) { top = q; x0 = x / e; y0 = y / e; }
    }
    c.x = x0; c.y = y0;
  }

  function azar(s) { return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296; }

  /* k-medias sobre los puntos elegidos */
  function agrupar(P, cuales, k, color = 2.2) {
    const r = azar(7), C = [], paso = Math.max(1, cuales.length / 9000 | 0), M = [];
    for (let i = 0; i < cuales.length; i += paso) M.push(cuales[i]);
    const d2 = (i, c) => 1.5 * (P[0][i] - c[0]) ** 2 + color * ((P[1][i] - c[1]) ** 2 + (P[2][i] - c[2]) ** 2);
    const D = new Float32Array(M.length).fill(1e9);
    let i = M[r() * M.length | 0];
    for (let q = 0; q < k; q++) {
      C.push([P[0][i], P[1][i], P[2][i]]);
      let s = 0;
      for (let j = 0; j < M.length; j++) { D[j] = Math.min(D[j], d2(M[j], C[q])); s += D[j]; }
      let u = r() * s; for (let j = 0; j < M.length; j++) { u -= D[j]; i = M[j]; if (u <= 0) break; }
    }
    for (let v = 0; v < 14; v++) {
      const S = C.map(() => [0, 0, 0, 0]);
      for (const j of M) {
        let b = 0, m = 1e9; for (let q = 0; q < k; q++) { const e = d2(j, C[q]); if (e < m) { m = e; b = q; } }
        S[b][0] += P[0][j]; S[b][1] += P[1][j]; S[b][2] += P[2][j]; S[b][3]++;
      }
      S.forEach((s, q) => { if (s[3]) C[q] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
    }
    C.sort((a, b) => b[0] - a[0]);
    return { C, d2 };
  }

  /* un color vivo que ocupa poco (la punta roja de un pico) se pierde entre los demás:
     se le da su propio tono y, a cambio, se juntan los dos tonos más parecidos */
  function acentos(P, dentro, C, d2) {
    for (let v = 0; v < 3; v++) {
      const B = Array.from({ length: 12 }, () => [0, 0, 0, 0]), A = new Float32Array(C.length);
      for (const i of dentro) {
        let q = 0, m = 1e9; for (let j = 0; j < C.length; j++) { const e = d2(i, C[j]); if (e < m) { m = e; q = j; } }
        A[q]++;
        const a = P[1][i], b = P[2][i]; if (Math.hypot(a, b) < 0.075 || Math.hypot(a - C[q][1], b - C[q][2]) < 0.08) continue;
        const h = B[Math.floor((Math.atan2(b, a) / Math.PI + 1) * 6) % 12]; h[0] += P[0][i]; h[1] += a; h[2] += b; h[3]++;
      }
      const h = B.reduce((x, y) => y[3] > x[3] ? y : x); if (h[3] < dentro.length * 0.0012) break;
      let x = 0, y = 1, m = 1e9;
      for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
        const e = (1.5 * (C[i][0] - C[j][0]) ** 2 + 4 * ((C[i][1] - C[j][1]) ** 2 + (C[i][2] - C[j][2]) ** 2)) * Math.min(A[i], A[j]); if (e < m) { m = e; x = i; y = j; }
      }
      const s = A[x] + A[y] || 1; C[x] = C[x].map((c, z) => (c * A[x] + C[y][z] * A[y]) / s); C[y] = [h[0] / h[3], h[1] / h[3], h[2] / h[3]];
    }
    C.sort((a, b) => b[0] - a[0]);
  }

  /* el modelo ve en grueso y se come orejas y dedos: en la franja de la orilla decide también el color,
     según se parezca más a la figura o al fondo */
  function afinar(M, P, an, al, grueso) {
    const n = an * al, D = new Float32Array(n); for (let i = 0; i < n; i++) D[i] = M[i] > 0.5 ? 1 : 0;
    const B = caja(D, an, al, 20), si = [], no = [];
    for (let i = 0; i < n; i++) { if (M[i] > 0.93) si.push(i); else if (M[i] < 0.07 && B[i] > 0) no.push(i); }
    if (si.length < 400 || no.length < 400) return;
    const F = agrupar(P, si, 7), G = agrupar(P, no, 7), cerca = (A, i) => { let m = 1e9; for (const c of A.C) m = Math.min(m, A.d2(i, c)); return m + 0.0012; };
    for (let i = 0; i < n; i++) {
      if (B[i] <= 0.02 || B[i] >= 0.995) continue;
      const p = Math.min(0.985, Math.max(grueso ? 0.09 : 0.015, M[i])), g = Math.log(cerca(G, i) / cerca(F, i));
      M[i] = 1 / (1 + Math.exp(-Math.log(p / (1 - p)) - 1.4 * Math.max(M[i] > 0.93 ? -1.6 : -3, Math.min(3, g))));
    }
  }

  /* quita del recorte los pedazos sueltos: gente u objetos del fondo que quedaron a medias */
  function sinPedazos(m, an, al) {
    const n = an * al, de = new Int32Array(n), cola = new Int32Array(n), areas = [0];
    for (let s = 0; s < n; s++) {
      if (de[s] || m[s] <= 0.5) continue;
      const id = areas.length; let a = 0, b = 0; cola[b++] = s; de[s] = id;
      while (a < b) {
        const i = cola[a++], x = i % an;
        for (const j of [x ? i - 1 : -1, x < an - 1 ? i + 1 : -1, i - an, i + an]) if (j >= 0 && j < n && !de[j] && m[j] > 0.5) { de[j] = id; cola[b++] = j; }
      }
      areas.push(b);
    }
    const mayor = Math.max(...areas); for (let i = 0; i < n; i++) if (de[i] && areas[de[i]] < mayor * 0.08) m[i] = 0;
  }

  /* Lo caro: se hace una vez por encuadre. */
  function leer(foto, c, fondoLiso, { gente, cosa } = {}) {
    const an = 492, al = 615, n = an * al, t = lienzo(an, al), g = t.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, an, al);
    g.drawImage(foto, c.x, c.y, c.an, c.al, 0, 0, an, al);
    const d = g.getImageData(0, 0, an, al).data, P = [0, 1, 2].map(() => new Float32Array(n));
    for (let i = 0; i < n; i++) { const v = lab(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); P[0][i] = v[0]; P[1][i] = v[1]; P[2][i] = v[2]; }

    /* el recorte se busca sólo en la parte que sí tiene foto */
    const qx = Math.max(0, c.x), qy = Math.max(0, c.y), q = { x: qx, y: qy, an: Math.min(foto.width, c.x + c.an) - qx, al: Math.min(foto.height, c.y + c.al) - qy };
    const m = cosa ? null : mascara(foto, q), E = !cosa && q.an * q.al < 0.8 * foto.width * foto.height ? entera(foto) : null, M = new Float32Array(n);
    let hay = 0, duda = 0;
    for (let y = 0; y < al; y++) for (let x = 0; x < an; x++) {
      const fx = (c.x + x / (an - 1) * c.an - q.x) / q.an * 255, fy = (c.y + y / (al - 1) * c.al - q.y) / q.al * 255; if (fx < 0 || fy < 0 || fx > 255 || fy > 255) continue;
      if (cosa) { const w = Objetos.en(cosa, c.x + x / an * c.an, c.y + y / al * c.al); M[y * an + x] = w; if (w > 0.5) hay++; continue; }
      const a = fx | 0, b = fy | 0, a1 = Math.min(255, a + 1), b1 = Math.min(255, b + 1), u = fx - a, v = fy - b;
      const w = (m[b * 256 + a] * (1 - u) + m[b * 256 + a1] * u) * (1 - v) + (m[b1 * 256 + a] * (1 - u) + m[b1 * 256 + a1] * u) * v;
      if (w > 0.5) hay++; if (w > 0.12 && w < 0.88) duda++;
      /* de lejos se distinguen un brazo estirado o un sombrero que de cerca se toman por fondo */
      let l = 0; if (E) { const X = Math.min(254.99, (c.x + x / (an - 1) * c.an) / foto.width * 255), Y = Math.min(254.99, (c.y + y / (al - 1) * c.al) / foto.height * 255), i = X | 0, j = Y | 0, s = X - i, t = Y - j; l = 0.95 * ((E[j * 256 + i] * (1 - s) + E[j * 256 + i + 1] * s) * (1 - t) + (E[j * 256 + 256 + i] * (1 - s) + E[j * 256 + 257 + i] * s) * t); }
      M[y * an + x] = Math.max(w, Math.min(0.9, (l - 0.56) * 5));
    }
    /* si el recorte no está claro, mejor usar la foto entera */
    const claro = cosa ? false : gente === undefined ? hay > 0.1 * n && duda < 0.42 * hay : gente;
    const persona = fondoLiso === undefined ? claro || !!cosa : fondoLiso && hay > 0.02 * n;
    if (persona) afinar(M, P, an, al, !!cosa);
    const Ms = persona ? alisar(M, P[0], an, al, 8, 0.002) : null;
    if (persona) sinPedazos(Ms, an, al);

    /* si el marco es más grande que la foto, alrededor va el color de fondo */
    const x0 = Math.ceil(-c.x / c.an * an), x1 = Math.floor((foto.width - c.x) / c.an * an), y0 = Math.ceil(-c.y / c.al * al), y1 = Math.floor((foto.height - c.y) / c.al * al);
    const sobra = x0 > 0 || y0 > 0 || x1 < an || y1 < al, fondo = persona || sobra;
    const es = i => { const x = i % an, y = i / an | 0; return x >= x0 && x < x1 && y >= y0 && y < y1 && (!persona || Ms[i] > 0.5); };

    const G = P[0].slice();
    let L = alisar(P[0], G, an, al, 4, 0.0012);
    const rc = claro ? 7 : 3; P[1] = alisar(P[1], G, an, al, rc, 0.0012); P[2] = alisar(P[2], G, an, al, rc, 0.0012);
    /* resalta ojos, boca y nariz: luz menos la luz de alrededor */
    /* la persona se compara con la persona y el fondo con el fondo: si se mezclan, queda un filo blanco alrededor */
    const W = !claro && !cosa ? null : Ms || alisar(M, G, an, al, 8, 0.002);
    const zona = (f, r) => {
      if (!W) return caja(caja(f, an, al, r), an, al, r);
      const lado = k => { const w = new Float32Array(n), v = new Float32Array(n); for (let i = 0; i < n; i++) { w[i] = (W[i] > 0.5) === k ? 1 : 0; v[i] = w[i] * f[i]; } const a = caja(caja(v, an, al, r), an, al, r), b = caja(caja(w, an, al, r), an, al, r); for (let i = 0; i < n; i++) a[i] = b[i] > 0.001 ? a[i] / b[i] : f[i]; return a; };
      const s = lado(true), o = lado(false); for (let i = 0; i < n; i++) if (W[i] <= 0.5) s[i] = o[i]; return s;
    };
    const cerca = zona(L, 24);
    const dif = new Float32Array(n); for (let i = 0; i < n; i++) dif[i] = Math.abs(L[i] - cerca[i]);
    const fuerza = caja(dif, an, al, 30);
    for (let i = 0; i < n; i++) {
      /* las caras oscuras traen los rasgos muy juntos: ahí se separan más y se aclara un poco */
      const osc = Math.min(1, Math.max(0, (0.5 - cerca[i]) / 0.2));
      L[i] += Math.min(1.5 + 4 * osc, Math.max(0.45, (0.035 + 0.045 * osc) / (fuerza[i] + 0.004))) * (L[i] - cerca[i]) + 0.07 * osc;
    }
    /* las caras chicas (cuerpo entero, grupos) tienen los rasgos más finos: un segundo paso, más de cerca */
    if (claro) {
      const f1 = zona(L, 7), d1 = new Float32Array(n); for (let i = 0; i < n; i++) d1[i] = Math.abs(L[i] - f1[i]);
      const f2 = caja(d1, an, al, 9); for (let i = 0; i < n; i++) L[i] += Math.min(1.3, 0.03 / (f2[i] + 0.004)) * (L[i] - f1[i]);
    }
    const dentro = [], fuera = [];
    for (let i = 0; i < n; i++) (es(i) ? dentro : fuera).push(i);
    /* foto con velo azul (sombra, noche): se le quita, o la cara sale celeste */
    if (claro) {
      const med = (f, l = dentro) => Float32Array.from(l.filter((_, j) => j % 13 === 0), i => f[i]).sort(), A = med(P[1]), B = med(P[2]), Z = med(P[2], fuera), z = Z.length ? Z[Z.length >> 1] : 0, a = A[A.length >> 1], b = B[B.length >> 1];
      if (z < -0.012 && b < -0.012 && b > -0.045 && Math.hypot(a, b) < 0.05) {
      for (let i = 0; i < n; i++) { P[1][i] -= 0.9 * a; P[2][i] -= 0.9 * b - 0.004; }
      /* la piel que brilla con luz fría queda gris a parches: toma el tono de la piel que la rodea */
      const piel = new Float32Array(n), pa = new Float32Array(n), pb = new Float32Array(n);
      for (let i = 0; i < n; i++) if (es(i) && L[i] > 0.3 && P[1][i] > 0.012 && P[2][i] > 0.004) { piel[i] = 1; pa[i] = P[1][i]; pb[i] = P[2][i]; }
      const r = Math.round(an / 14), s = caja(piel, an, al, r), sa = caja(pa, an, al, r), sb = caja(pb, an, al, r);
      for (let i = 0; i < n; i++) if (es(i) && s[i] > 0.45 && L[i] > 0.3) {
        const q = Math.min(1, (s[i] - 0.45) / 0.1), v = 1.35 / s[i], A = sa[i] * v, B = sb[i] * v;
        if (Math.hypot(P[1][i], P[2][i]) < Math.hypot(A, B)) { P[1][i] += q * (A - P[1][i]); P[2][i] += q * (B - P[2][i]); }
      }
      }
    }
    /* estira la luz de la persona de negro a blanco */
    const h = Float32Array.from(dentro, i => L[i]).sort(), lo = h[h.length * 0.02 | 0], hi = h[h.length * 0.985 | 0], e = Math.min(2.2, 0.74 / Math.max(0.05, hi - lo));
    const centro = (hi + lo) / 2, meta = 0.5 * centro + 0.5 * 0.6;
    for (let i = 0; i < n; i++) L[i] = Math.min(1, Math.max(0.05, meta + (L[i] - centro) * e));
    /* al aclarar una foto oscura, el color sube igual que la luz: si no, lo rojo queda café */
    const sube = Math.min(1.9, Math.max(1, 0.5 / Math.max(0.05, centro))); if (sube > 1) for (let i = 0; i < n; i++) { P[1][i] *= sube; P[2][i] *= sube; }
    /* un paisaje de día nublado quedaría gris: sus colores se avivan. Una foto en blanco y negro se queda como es */
    if (!claro) {
      const cs = Float32Array.from(dentro.filter((_, j) => j % 11 === 0), i => Math.hypot(P[1][i], P[2][i])).sort(), alto = cs[cs.length * 0.85 | 0];
      if (alto > 0.025) { const f = Math.min(cosa ? 1.2 : 1.8, Math.max(1, 0.085 / alto)); for (const i of dentro) { /* lo negro sigue negro */ const q = 1 + (f - 1) * Math.min(1, Math.max(0, (L[i] - 0.2) / 0.3)); P[1][i] *= q; P[2][i] *= q; } }
    }
    P[0] = L;
    const k = fondo ? TONOS : TONOS + 1, arriba = [];
    /* la cara pesa más que la ropa */
    if (persona) {
      let y0 = al, y1 = 0; for (const i of dentro) { const y = i / an | 0; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const corte = (y0 + (y1 - y0) * 0.5 | 0) * an; for (const i of dentro) if (i < corte) arriba.push(i);
    }
    /* una cara morena o en sombra junta todos sus rasgos en poca luz: se le reservan más tonos y se abre la luz ahí */
    if (persona && claro) {
      const piel = arriba.filter(i => L[i] < 0.52 && P[1][i] > 0.002 && P[2][i] > -0.004 && P[2][i] < 0.12);
      if (piel.length > 0.05 * dentro.length) {
        const v = Float32Array.from(piel, i => L[i]).sort(), a = v[v.length * 0.06 | 0], b = v[v.length * 0.94 | 0], f = Math.min(1.7, 0.36 / Math.max(0.08, b - a));
        if (f > 1) for (const i of dentro) if (L[i] < 0.52) { const q = Math.min(1, (0.52 - L[i]) / 0.08); L[i] = Math.max(0.05, L[i] + q * (f - 1) * (L[i] - (a + b) / 2)); }
        for (const i of piel) arriba.push(i, i);
      }
    }
    /* sin personas, los colores que se salen de lo común pesan más: las flores entre las hojas o las manchas de un gato son pocas y son lo que se reconoce */
    let ma = 0, mb = 0; for (const i of dentro) { ma += P[1][i] / dentro.length; mb += P[2][i] / dentro.length; }
    const raro = i => Math.hypot(P[1][i] - ma, P[2][i] - mb), rs = Float32Array.from(dentro.filter((_, j) => j % 7 === 0), raro).sort(), corteR = Math.max(0.05, rs[rs.length * 0.9 | 0] || 0);
    let vivos = claro ? [] : dentro.filter(i => Math.hypot(P[1][i], P[2][i]) > 0.075); if (vivos.length > n * 0.3) vivos = [];
    if (!claro) vivos = vivos.concat(dentro.filter(i => raro(i) > corteR));
    const { C, d2 } = agrupar(P, dentro.concat(arriba, arriba, vivos, vivos, vivos), k, claro ? 2.2 : 4);
    if (!claro) acentos(P, dentro, C, d2);
    const clase = new Uint8Array(n);
    for (const i of dentro) { let b = 0, q2 = 1e9; for (let q = 0; q < k; q++) { const v = d2(i, C[q]); if (v < q2) { q2 = v; b = q; } } clase[i] = b; }
    if (fondo) for (const i of fuera) clase[i] = 255;
    const area = C.map((_, q) => { let s = 0; for (let i = 0; i < n; i++) if (clase[i] === q) s++; return s / dentro.length; });
    return { an, al, clase, C, area, persona, claro, fondo, pelo: !!cosa && (persona || cosa.cortada), hueco: sobra && !persona ? [Math.max(0, x0) / an, Math.min(an, x1) / an, Math.max(0, y0) / al, Math.min(al, y1) / al] : null };
  }

  /* color de la foto → color de aserrín teñido */
  function tenir([L, a, b], gente = true, pelo) {
    /* la piel rosada o gris se ve enferma en aserrín: se lleva hacia el tono madera.
       Sin gente sólo se corrige el pelo anaranjado; lo blanco y lo gris se quedan como son */
    const c0 = Math.hypot(a, b), g0 = Math.atan2(b, a) * 180 / Math.PI;
    if (c0 < 0.1 && g0 > -50 && g0 < 52 && L > (gente ? 0.2 : 0.3)) { const m = Math.min(1, Math.max(0, (c0 - (gente ? 0.016 : 0.036)) / 0.016)), q = 58 * Math.PI / 180, v = Math.max(c0, 0.05); a += m * (Math.cos(q) * v - a); b += m * (Math.sin(q) * v - b); }
    /* la piel morena y el pelo café claro traen muy poco color y quedarían grises: se les da su café */
    if ((gente || pelo) && c0 > 0.009 && c0 < 0.05 && g0 > 14 && g0 < 80 && L > 0.24 && L < (gente ? 0.62 : 0.74)) {
      const m = Math.min(1, (c0 - 0.009) / 0.006), v = Math.max(c0, gente ? 0.039 : Math.min(0.055, c0 * 2.1)), q = (g0 + (55 - g0) * 0.6) * Math.PI / 180; a += m * (Math.cos(q) * v - a); b += m * (Math.sin(q) * v - b);
    }
    const c = Math.hypot(a, b), f = c < 0.012 ? 1 : gente ? Math.min(1.7, Math.max(1, 0.15 / c)) : 1 + Math.min(1, Math.max(0, (c - 0.02) / 0.03)) * (Math.min(1.7, Math.max(1, 0.15 / c)) - 1);
    /* el amarillo oscuro se lee verde oliva: se aclara */
    if (!gente && c > 0.11 && g0 > 84 && g0 < 114 && L > 0.4) L += 0.7 * Math.max(0, 0.86 - L);
    return rgbDeLab(Math.min(0.97, 0.14 + L * 0.85), a * f, b * f);
  }

  function comboPara(lect) {
    let mejor = 'turquesa', top = -1;
    for (const [n, c] of Object.entries(COMBOS)) {
      const f = lab(...hexRgb(c[0])); let s = 0;
      lect.C.forEach((q, i) => { const v = lab(...tenir(q, lect.claro, lect.pelo)); s += lect.area[i] * Math.min(0.32, Math.hypot(1.2 * (v[0] - f[0]), v[1] - f[1], v[2] - f[2])); });
      if (s > top) { top = s; mejor = n; }
    }
    return mejor;
  }

  /* ---- la orilla: cada figura es un molde ---- */
  function flor(g, x, y, r, petalos, giro) {
    for (let i = 0; i < petalos; i++) {
      const a = giro + i / petalos * Math.PI * 2;
      g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(r * 0.62, 0, r * 0.42, r * 0.27, 0, 0, 7); g.fill(); g.restore();
    }
  }
  function hoja(g, x, y, l, a, w = 0.3) {
    g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l / 2, -l * w, l, 0); g.quadraticCurveTo(l / 2, l * w, 0, 0); g.fill(); g.restore();
  }
  function punto(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }

  function moldeOrilla(figura, centros, texto, hueco, tinta = '#fff') {
    figura.fillStyle = tinta; centros.fillStyle = '#fff';
    const m = 36, lados = [];
    const nx = 9, ny = 15;
    for (let i = 0; i < nx; i++) { const x = m + (AN - 2 * m) * i / (nx - 1); lados.push([x, m, 0, i], [x, AL - m, 0, i]); }
    for (let i = 1; i < ny - 1; i++) { const y = m + (AL - 2 * m) * i / (ny - 1); lados.push([m, y, 1, i], [AN - m, y, 1, i]); }
    for (const [x, y, v, i] of lados) {
      if (i % 2 === 0) { flor(figura, x, y, 31, 8, 0); punto(centros, x, y, 8.5); }
      else for (const s of [-1, 1]) for (const d of [-1, 1]) hoja(figura, x, y, 27, (v ? Math.PI / 2 : 0) + (d > 0 ? 0 : Math.PI) + s * 0.5, 0.26);
    }
    /* foto acostada: lo que sobra arriba y abajo (o a los lados) lleva flores, como en la calle */
    if (hueco) {
      const F = FOTO, banda = (x, y, an, al) => {
        const h = Math.min(an, al), l = Math.max(an, al); if (h < 46) return;
        const r = Math.min(40, h * 0.3), n = Math.max(1, Math.round((l - r) / (r * 3.6))) | 1;
        for (let i = 0; i < n; i++) {
          const t = l * (i + 0.5) / n, cx = an > al ? x + t : x + an / 2, cy = an > al ? y + al / 2 : y + t;
          if (i % 2 === 0) { flor(figura, cx, cy, r, 8, 0); punto(centros, cx, cy, r * 0.27); }
          else for (const s of [-1, 1]) for (const d of [-1, 1]) hoja(figura, cx, cy, r * 1.05, (an > al ? 0 : Math.PI / 2) + (d > 0 ? 0 : Math.PI) + s * 0.5, 0.26);
        }
      };
      const [x0, x1, y0, y1] = [hueco[0] * F.an, hueco[1] * F.an, hueco[2] * F.al, hueco[3] * F.al];
      banda(F.x, F.y, F.an, y0); banda(F.x, F.y + y1, F.an, F.al - y1); banda(F.x, F.y + y0, x0, y1 - y0); banda(F.x + x1, F.y + y0, F.an - x1, y1 - y0);
    }
    const f = FAJA, cy = f.y + f.al / 2;
    figura.strokeStyle = '#fff'; figura.lineWidth = 9;
    if (texto) {
      figura.textAlign = 'center'; figura.textBaseline = 'alphabetic';
      const letra = s => `${s}px "Saira Stencil One","Black Han Sans",sans-serif`;
      const partes = partir(texto, figura, letra);
      const s = partes.s, alto = partes.r.length * s * 1.0;
      partes.r.forEach((r, i) => {
        figura.font = letra(s); const q = figura.measureText(r);
        const sub = q.actualBoundingBoxAscent, des = q.actualBoundingBoxDescent;
        const y = cy - alto / 2 + s * (i + 0.5) + (sub - des) / 2;
        figura.fillText(r, AN / 2, y);
      });
    } else {
      flor(figura, AN / 2, cy, 104, 12, 0); punto(centros, AN / 2, cy, 27);
      for (const s of [-1, 1]) {
        const b = s < 0 ? Math.PI : 0;
        for (const a of [-0.55, 0, 0.55]) hoja(figura, AN / 2 + s * 112, cy + a * 30, 118, b + s * a, 0.2);
        flor(figura, AN / 2 + s * 268, cy, 46, 8, 0); punto(centros, AN / 2 + s * 268, cy, 12);
        for (const v of [-1, 1]) { flor(figura, AN / 2 + s * 205, cy + v * 84, 30, 6, 0); punto(centros, AN / 2 + s * 205, cy + v * 84, 8); }
      }
    }
  }
  function partir(t, g, letra) {
    t = t.trim().replace(/\s+/g, ' ');
    const cabe = (r, s) => { g.font = letra(s); return Math.max(...r.map(x => g.measureText(x).width)) <= FAJA.an - 34 && r.length * s <= FAJA.al - 22; };
    const p = t.split(' '), ops = [[t]];
    for (let i = 1; i < p.length; i++) ops.push([p.slice(0, i).join(' '), p.slice(i).join(' ')]);
    for (let i = 1; i < p.length - 1; i++) for (let j = i + 1; j < p.length; j++) ops.push([p.slice(0, i).join(' '), p.slice(i, j).join(' '), p.slice(j).join(' ')]);
    /* una sola palabra larguísima: se parte */
    if (p.length === 1 && t.length > 11) for (const n of [2, 3]) { const l = [...t], q = Math.ceil(l.length / n); ops.push(Array.from({ length: n }, (_, i) => l.slice(i * q, i * q + q).join('')).filter(Boolean)); }
    let mejor = { s: 0, r: [t], v: 0 };  /* a casi igual tamaño, renglones parejos: que no quede una palabra sola */
    for (const r of ops) { let s = 190; while (s > 14 && !cabe(r, s)) s -= 4; const w = r.map(x => g.measureText(x).width), v = s + 12 * Math.min(...w) / Math.max(...w); if (v > mejor.v) mejor = { s, r, v }; }
    return mejor;
  }

  const bits = (f) => { const c = lienzo(AN, AL), g = c.getContext('2d', { willReadFrequently: true }); f(g); return g.getImageData(0, 0, AN, AL).data; };

  /* Capas: 0 cama, 1 orilla, 2 figura, 3 fondo, 4…13 tonos (claro → oscuro), 14 centros, 15…17 colores de los emojis */
  function plano(lect, { combo, texto }) {
    combo = combo || comboPara(lect);
    const cols = COMBOS[combo], idx = new Uint8Array(AN * AL).fill(1);
    const { an, al, clase, C, fondo } = lect, F = FOTO;
    /* cada tono se suaviza por separado y gana el más fuerte: bordes de molde, sin píxeles */
    const usos = fondo ? [255, ...C.keys()] : [...C.keys()];
    const mejor = new Float32Array(F.an * F.al).fill(-1);
    const oscuro = C.length - 1;
    for (const u of usos) {
      const v = new Float32Array(an * al); for (let i = 0; i < v.length; i++) v[i] = clase[i] === u ? 1 : 0;
      const fino = caja(caja(v, an, al, 1), an, al, 1), ancho = caja(caja(v, an, al, 2), an, al, 2);
      const peso = u === oscuro ? 1.25 : 1; // no perder pupilas ni cejas
      const capa = u === 255 ? 3 : fondo ? 4 + u : u === 0 ? 3 : 3 + u;
      for (let y = 0; y < F.al; y++) {
        const fy = Math.min(al - 1.001, y / F.al * al), b = fy | 0, w = fy - b;
        for (let x = 0; x < F.an; x++) {
          const fx = Math.min(an - 1.001, x / F.an * an), a = fx | 0, q = fx - a, j = b * an + a;
          const s = (o) => (o[j] * (1 - q) + o[j + 1] * q) * (1 - w) + (o[j + an] * (1 - q) + o[j + an + 1] * q) * w;
          const z = (0.5 * s(fino) + 0.5 * s(ancho)) * peso, k = y * F.an + x;
          if (z > mejor[k]) { mejor[k] = z; idx[(y + F.y) * AN + x + F.x] = capa; }
        }
      }
    }
    let cen;
    const fig = bits(g => { cen = bits(h => moldeOrilla(g, h, texto, lect.hueco)); });
    /* la letra cambia con la tinta; el emoji trae sus colores: lo que sale igual con dos tintas es emoji */
    const emoji = [], otra = texto && /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(texto) ? bits(g => bits(h => moldeOrilla(g, h, texto, lect.hueco, '#000'))) : null;
    for (let i = 0; i < idx.length; i++) {
      if (cen[i * 4 + 3] > 127) { idx[i] = 14; continue; } if (fig[i * 4 + 3] <= 127) continue;
      idx[i] = 2; if (otra && Math.abs(fig[i * 4] - otra[i * 4]) + Math.abs(fig[i * 4 + 1] - otra[i * 4 + 1]) + Math.abs(fig[i * 4 + 2] - otra[i * 4 + 2]) < 90) emoji.push(i);
    }
    /* los emojis llevan sus propios colores (tres aserrines) y un borde del color de la letra para que se despeguen del fondo */
    const extra = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    if (emoji.length) {
      const Q = [0, 1, 2].map(() => new Float32Array(emoji.length)); emoji.forEach((i, j) => { const v = lab(fig[i * 4], fig[i * 4 + 1], fig[i * 4 + 2]); Q[0][j] = v[0]; Q[1][j] = v[1]; Q[2][j] = v[2]; });
      const e = agrupar(Q, emoji.map((_, j) => j), 3); e.C.forEach((c, q) => { extra[q] = rgbDeLab(...c); });
      emoji.forEach((i, j) => { let b = 0, m = 1e9; for (let q = 0; q < 3; q++) { const v = e.d2(j, e.C[q]); if (v < m) { m = v; b = q; } } idx[i] = 15 + b; });
      for (const i of emoji) for (let y = -4; y <= 4; y += 2) for (let x = -4; x <= 4; x += 2) { const j = i + y * AN + x; if (x * x + y * y < 21 && idx[j] === 1) idx[j] = 2; }
    }
    const colores = [[222, 184, 128], hexRgb(cols[1]), hexRgb(cols[2]), hexRgb(cols[0])];
    const tonos = C.map(c => tenir(c, lect.claro, lect.pelo));
    if (!fondo) colores[3] = tonos.shift();
    colores.push(...tonos, hexRgb(cols[3]), ...extra);
    /* caja que ocupa cada capa, para saber por dónde pasa el colador */
    const cajas = colores.map(() => [AN, AL, 0, 0]);
    for (let y = 0; y < AL; y += 4) for (let x = 0; x < AN; x += 4) {
      const c = cajas[idx[y * AN + x]]; if (x < c[0]) c[0] = x; if (y < c[1]) c[1] = y; if (x > c[2]) c[2] = x; if (y > c[3]) c[3] = y;
    }
    return { idx, colores, cajas, combo };
  }

  return { acuerdo, cortes, AN, AL, FOTO, COMBOS, encuadre, leer, plano, lienzo, azar };
})();
