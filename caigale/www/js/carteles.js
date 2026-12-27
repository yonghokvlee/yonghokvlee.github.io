/* Los carteles de invitación. Todo se dibuja en un canvas de 1080 x 1350:
   el mismo dibujo sirve para la pantalla y para la imagen que se manda. */
(function (raiz) {
  'use strict';
  var W = 1080, H = 1350, TAU = Math.PI * 2;

  var L = {
    gorda: 'Shrikhand, Gasoek, "Noto Sans KR", sans-serif',
    fina: 'Bodoni, SongMyung, "Noto Serif KR", serif',
    pluma: 'Pinyon, SongMyung, "Noto Serif KR", cursive',
    noche: 'Limelight, Gasoek, "Noto Sans KR", sans-serif',
    redonda: 'Corben, Gasoek, "Noto Sans KR", sans-serif',
    texto: 'Redhat, "Noto Sans KR", "Apple SD Gothic Neo", sans-serif'
  };

  /* Azar con semilla: el mismo cartel sale igual en todos los teléfonos. */
  function azar(s) {
    return function () {
      s |= 0; s = s + 0x6D2B79F5 | 0;
      var t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function lienzo(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function mezcla(a, b, t) {
    function n(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
    var x = n(a), y = n(b);
    return '#' + x.map(function (v, i) { return ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2); }).join('');
  }
  function hangul(s) { return /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/.test(s); }

  function partir(ctx, txt, ancho, max) {
    var pal = String(txt).split(/ +/), lin = [], act = '';
    for (var i = 0; i < pal.length; i++) {
      var p = act ? act + ' ' + pal[i] : pal[i];
      if (ctx.measureText(p).width <= ancho || !act) act = p; else { lin.push(act); act = pal[i]; }
    }
    if (act) lin.push(act);
    /* Dos líneas parejas: "María Fernanda / de los Ángeles", no "… de los / Ángeles". */
    if (lin.length === 2) {
      var mejor = 1e9; for (i = 1; i < pal.length; i++) { var u = pal.slice(0, i).join(' '), v = pal.slice(i).join(' '), an = Math.max(ctx.measureText(u).width, ctx.measureText(v).width) + (/^(de|del|la|las|los|el|y|the|of|&)$/i.test(pal[i - 1]) ? ancho * .3 : 0); if (an < mejor) { mejor = an; lin = [u, v]; } }
    }
    for (i = 0; i < lin.length; i++) if (ctx.measureText(lin[i]).width > ancho * 1.002) return null;
    return lin.length <= max ? lin : null;
  }
  /* Escribe el texto lo más grande que quepa. Devuelve la y donde termina. */
  function texto(ctx, txt, o) {
    if (!txt) return o.y;
    var t = o.tam, lin = null, min = o.min || 22, est = o.estilo || '';
    for (; t >= min; t -= 2) {
      ctx.font = est + ' ' + t + 'px ' + o.letra;
      var una = ctx.measureText(txt).width <= o.ancho;
      /* Prefiere una línea mientras no quede chica; después parte en dos. */
      if (una) { lin = [txt]; break; }
      if (t <= o.tam * (o.parte || .72)) { lin = partir(ctx, txt, o.ancho, o.lineas || 2); if (lin && lin.length * t * (o.inter || 1.05) <= (o.alto || 1e9)) break; lin = null; }
    }
    /* Un nombre muy largo entra en más líneas y más chico antes que cortado. */
    for (var tt = min * 1.3; !lin && !o.unaLinea && tt >= min * .62; tt -= 2) { ctx.font = est + ' ' + tt + 'px ' + o.letra; lin = partir(ctx, txt, o.ancho, 4); if (lin && lin.length * tt * (o.inter || 1.05) > (o.alto || min * 3)) lin = null; if (lin) t = tt; }
    if (!lin) {
      t = min; ctx.font = est + ' ' + t + 'px ' + o.letra;
      var s = String(txt); while (s.length > 1 && ctx.measureText(s + '…').width > o.ancho) s = s.slice(0, -1);
      lin = [s + '…'];
    }
    var paso = t * (o.inter || 1.05), alto = paso * lin.length;
    var y = o.ancla === 'abajo' ? o.y - alto : o.ancla === 'medio' ? o.y - alto / 2 : o.y;
    ctx.textAlign = o.al || 'center'; ctx.textBaseline = 'alphabetic';
    for (var i = 0; i < lin.length; i++) {
      var by = y + paso * i + t * .84;
      if (o.sombra) { ctx.fillStyle = o.sombra; ctx.fillText(lin[i], o.x + t * .045, by + t * .05); }
      ctx.fillStyle = o.color; ctx.fillText(lin[i], o.x, by);
    }
    return y + alto;
  }

  /* Fecha, hora y lugar: siempre legibles, siempre en el mismo orden. */
  function datos(ctx, d, o) {
    var y = o.y, tm = d.misa ? 44 : o.tam || 54;
    if (d.misa) y = texto(ctx, d.misa, { x: o.x, y: y - 8, ancho: o.ancho, tam: 36, min: 24, letra: o.letra2 || L.texto, estilo: o.suave || '500', color: o.color, al: o.al, inter: 1.2, parte: .1 }) + 4;
    y = texto(ctx, d.cuando, { x: o.x, y: y, ancho: o.ancho, tam: tm, min: 30, letra: o.letra || L.texto, estilo: o.fuerte || '700', color: o.color, al: o.al, inter: 1.15 });
    y = texto(ctx, d.lugar, { x: o.x, y: y + (d.misa ? 6 : 12), ancho: o.ancho, tam: tm * .84, min: 28, letra: o.letra2 || L.texto, estilo: o.suave || '500', color: o.color, al: o.al, inter: 1.2, parte: .94 });
    return y;
  }

  function papelitos(ctx, r, n, col, zona) {
    for (var i = 0; i < n; i++) {
      var x = r() * W, y = r() * H; if (zona && !zona(x, y)) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(r() * TAU); ctx.fillStyle = col[i % col.length];
      var a = 14 + r() * 20, b = a * (.35 + r() * .5);
      if (i % 5 === 0) { ctx.beginPath(); ctx.arc(0, 0, a * .5, 0, TAU); ctx.fill(); }
      else { ctx.transform(1, 0, r() * .8 - .4, 1, 0, 0); ctx.fillRect(-a / 2, -b / 2, a, b); }
      ctx.restore();
    }
  }

  /* 1. Número gigante: los años que cumple, o la inicial si no se dice la edad. */
  function numero(ctx, d, c) {
    ctx.fillStyle = c[0]; ctx.fillRect(0, 0, W, H);
    var r = azar(11);
    papelitos(ctx, r, 90, [c[2], c[3], c[4]], function (x, y) { return y > 330 && y < 1050 || y < 50; });
    var n = d.edad || (d.nombre || '?').trim().charAt(0).toUpperCase();
    var let_ = L.gorda, tam = 860;
    ctx.font = tam + 'px ' + let_; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    var m = ctx.measureText(n), an = m.width, al = (m.actualBoundingBoxAscent || tam * .72) + (m.actualBoundingBoxDescent || 0);
    var k = Math.min(960 / an, 590 / al, 1.15); tam *= k;
    ctx.font = tam + 'px ' + let_; m = ctx.measureText(n);
    var izq = m.actualBoundingBoxLeft || 0, der = m.actualBoundingBoxRight || m.width;
    var asc = m.actualBoundingBoxAscent || tam * .72, desc = m.actualBoundingBoxDescent || 0;
    var x = W / 2 - (der - izq) / 2, y = 690 + (asc - desc) / 2;
    ctx.fillStyle = c[1];
    for (var i = 34; i > 0; i -= 2) ctx.fillText(n, x + i, y + i);
    /* Relleno de rayas dentro del número. */
    var o = lienzo(W, H), q = o.getContext('2d');
    q.font = ctx.font; q.textBaseline = 'alphabetic'; q.fillStyle = c[2]; q.fillText(n, x, y);
    q.globalCompositeOperation = 'source-atop'; q.fillStyle = c[3];
    q.save(); q.translate(W / 2, 690); q.rotate(-.42);
    for (i = -14; i < 14; i++) q.fillRect(-1000, i * 92, 2000, 40);
    q.restore();
    ctx.drawImage(o, 0, 0);
    var y0 = texto(ctx, d.arriba, { x: W / 2, y: 74, ancho: 900, tam: 44, letra: L.texto, estilo: '600', color: c[5], inter: 1.2 });
    texto(ctx, d.nombre, { x: W / 2, y: y0 + 8, ancho: 960, alto: 250, tam: 196, min: 54, letra: let_, color: c[5], sombra: c[6] ? '#ffffff' : c[1], inter: .98 });
    ctx.fillStyle = c[1]; ctx.fillRect(0, 1086, W, H - 1086);
    datos(ctx, d, { x: W / 2, y: 1126, ancho: 960, color: c[6] ? '#ffffff' : c[5], tam: 58 });
  }

  /* 2. Papel picado colgado en tres hileras. */
  function hojita(w, h, color, tipo) {
    var c = lienzo(w, h + 26), x = c.getContext('2d'), i, j;
    x.fillStyle = color; x.fillRect(0, 0, w, h);
    var n = 6, p = w / n;
    for (i = 0; i < n; i++) { x.beginPath(); x.arc(p * (i + .5), h, p / 2, 0, Math.PI); x.fill(); }
    x.globalCompositeOperation = 'destination-out';
    function pet(cx, cy, r0, r1, k, a) {
      for (var g = 0; g < k; g++) { x.save(); x.translate(cx, cy); x.rotate(g * TAU / k); x.beginPath(); x.moveTo(0, -r0); x.quadraticCurveTo(a, -(r0 + r1) / 2, 0, -r1); x.quadraticCurveTo(-a, -(r0 + r1) / 2, 0, -r0); x.fill(); x.restore(); }
    }
    function rombo(cx, cy, a, b) { x.beginPath(); x.moveTo(cx, cy - b); x.lineTo(cx + a, cy); x.lineTo(cx, cy + b); x.lineTo(cx - a, cy); x.fill(); }
    var cx = w / 2, cy = h * .47;
    for (i = 0; i < n; i++) { x.beginPath(); x.arc(p * (i + .5), h, p * .2, 0, TAU); x.fill(); rombo(p * (i + .5), h * .1, p * .2, p * .32); }
    for (i = 1; i < 7; i++) { rombo(w * .075, h * (.14 + i * .108), 5, 10); rombo(w * .925, h * (.14 + i * .108), 5, 10); }
    if (tipo === 0) { pet(cx, cy, w * .07, w * .2, 8, w * .1); pet(cx, cy, w * .22, w * .35, 16, w * .055); x.beginPath(); x.arc(cx, cy, w * .035, 0, TAU); x.fill(); }
    else if (tipo === 1) { for (j = 0; j < 3; j++) for (i = 0; i < 4; i++) { var a = w * (.2 + i * .2), b = h * (.25 + j * .22); pet(a, b, 3, w * .085, 4, w * .06); } for (j = 0; j < 2; j++) for (i = 0; i < 3; i++) rombo(w * (.3 + i * .2), h * (.36 + j * .22), 6, 11); }
    else { for (i = 0; i < 5; i++) { x.lineWidth = w * .022; x.beginPath(); for (var g = 0; g < 9; g++) { x.moveTo(cx + Math.cos(Math.PI + g * Math.PI / 9 + .05) * (w * (.09 + i * .062)), cy + h * .2 + Math.sin(Math.PI + g * Math.PI / 9 + .05) * (w * (.09 + i * .062))); x.arc(cx, cy + h * .2, w * (.09 + i * .062), Math.PI + g * Math.PI / 9 + .05, Math.PI + (g + 1) * Math.PI / 9 - .05); } x.stroke(); } pet(cx, h * .83, 2, w * .07, 6, w * .035); }
    /* Un poco de luz a través del papel. */
    x.globalCompositeOperation = 'source-atop';
    var l = x.createLinearGradient(0, 0, w, h); l.addColorStop(0, 'rgba(255,255,255,.22)'); l.addColorStop(.5, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(0,0,0,.12)');
    x.fillStyle = l; x.fillRect(0, 0, w, h + 26);
    return c;
  }
  function picado(ctx, d, c) {
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var r = azar(5), hs = [];
    for (var i = 0; i < 6; i++) hs.push(hojita(236, 190, c[2 + i % 4], i % 3));
    var k = 0;
    [[-70, 40, 60], [150, 330, 95], [400, 545, 60]].forEach(function (f, fi) {
      if (fi === 2) return;
      var y0 = f[0], y1 = f[0] + (fi ? -50 : 60), caida = f[2] + 60;
      function cur(t) { return [-60 + t * (W + 120), (1 - t) * y0 + t * y1 + Math.sin(Math.PI * t) * caida + 40]; }
      ctx.strokeStyle = c[6]; ctx.lineWidth = 4; ctx.beginPath(); for (var t = 0; t <= 1.001; t += .02) { var p = cur(t); ctx.lineTo(p[0], p[1]); } ctx.stroke();
      for (var i = 0; i < 5; i++) {
        var a = (i + (fi ? .18 : .02)) / 5, p0 = cur(a), p1 = cur(a + .19), an = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
        var im = hs[(k++ * 5 + fi) % 6];
        ctx.save(); ctx.translate(p0[0], p0[1]); ctx.rotate(an); ctx.transform(1, 0, (r() - .5) * .1, 1, 0, 0);
        ctx.globalAlpha = .16; ctx.save(); ctx.translate(14, 20); ctx.filter = 'none'; ctx.drawImage(sombra(im), 0, 0); ctx.restore();
        ctx.globalAlpha = 1; ctx.drawImage(im, 0, 0); ctx.restore();
      }
    });
    var y = texto(ctx, d.arriba, { x: W / 2, y: 610, ancho: 900, tam: 46, letra: L.texto, estilo: '600', color: c[6], inter: 1.2 });
    y = texto(ctx, d.nombre, { x: W / 2, y: y + 14, ancho: 980, alto: 320, tam: 230, min: 54, lineas: 3, letra: L.gorda, color: c[6], inter: 1 });
    if (d.edadTxt) texto(ctx, d.edadTxt, { x: W / 2, y: y + 26, ancho: 900, tam: 72, letra: L.gorda, color: c[7] });
    datos(ctx, d, { x: W / 2, y: 1128, ancho: 960, color: c[6], tam: 56 });
  }
  function sombra(im) { var s = lienzo(im.width, im.height), x = s.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#000'; x.fillRect(0, 0, s.width, s.height); return s; }

  /* 3. Serpentinas: una cinta que gira sobre sí misma, con luz por un lado. */
  function cinta(ctx, pts, ancho, vueltas, fase, claro, oscuro) {
    function P(t) {
      var n = pts.length - 1, a = Math.min(n - 1, Math.floor(t * n)), u = t * n - a;
      var p0 = pts[Math.max(0, a - 1)], p1 = pts[a], p2 = pts[a + 1], p3 = pts[Math.min(n, a + 2)];
      return [0, 1].map(function (i) { return .5 * (2 * p1[i] + (p2[i] - p0[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u * u + (3 * p1[i] - p0[i] - 3 * p2[i] + p3[i]) * u * u * u); });
    }
    var N = 520, ant = null;
    for (var i = 0; i <= N; i++) {
      var t = i / N, p = P(t), q = P(Math.min(1, t + .002)), o = P(Math.max(0, t - .002));
      var dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, f = t * vueltas * TAU + fase;
      var cx = p[0] + Math.cos(f) * ancho * .55 * (-dy / l), cy = p[1] + Math.cos(f) * ancho * .55 * (dx / l);
      var vx = dx / l * ancho * .42, vy = dy / l * ancho * .42;
      var e = [cx - vx, cy - vy, cx + vx, cy + vy, Math.sin(f)];
      if (ant) {
        var s = (e[4] + 1) / 2, col = mezcla(oscuro, claro, Math.max(0, Math.min(1, s * 1.25 - .1)));
        ctx.fillStyle = ctx.strokeStyle = col; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ant[0], ant[1]); ctx.lineTo(ant[2], ant[3]); ctx.lineTo(e[2], e[3]); ctx.lineTo(e[0], e[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ant = e;
    }
  }
  function serpentina(ctx, d, c) {
    ctx.fillStyle = c[0]; ctx.fillRect(0, 0, W, H);
    papelitos(ctx, azar(23), 46, [c[2], c[4], c[6]], function (x, y) { return y < 470 || y > 1240; });
    cinta(ctx, [[-60, 330], [200, 130], [430, 330], [700, 130], [1140, 300]], 74, 9, 0, c[2], c[3]);
    cinta(ctx, [[-60, 60], [250, 260], [560, 60], [820, 290], [1140, 60]], 84, 8, 2, c[4], c[5]);
    cinta(ctx, [[90, -60], [170, 170], [60, 330], [190, 520]], 60, 6, 1, c[6], c[7]);
    cinta(ctx, [[930, -60], [1000, 150], [900, 320], [1020, 480]], 62, 6, 3, c[6], c[7]);
    cinta(ctx, [[-60, 1290], [240, 1360], [560, 1290], [840, 1370], [1140, 1270]], 70, 9, 1, c[4], c[5]);
    var y = texto(ctx, d.arriba, { x: W / 2, y: 560, ancho: 760, tam: 48, letra: L.texto, estilo: '600', color: c[1], inter: 1.2 });
    y = texto(ctx, d.nombre, { x: W / 2, y: y + 14, ancho: 960, alto: 280, tam: 240, min: 54, lineas: 3, letra: L.gorda, color: c[1], inter: 1 });
    if (d.edadTxt) y = texto(ctx, d.edadTxt, { x: W / 2, y: y + 24, ancho: 900, tam: 72, letra: L.gorda, color: c[1] });
    datos(ctx, d, { x: W / 2, y: 1040, ancho: 900, color: c[1], tam: 58 });
  }

  /* 4. Bola de espejos. */
  function disco(ctx, d, c) {
    ctx.fillStyle = c[0]; ctx.fillRect(0, 0, W, H);
    var r = azar(77), cx = W / 2, cy = 365, R = 262, i, j;
    var g = ctx.createRadialGradient(cx, cy, 60, cx, cy, 900); g.addColorStop(0, c[1]); g.addColorStop(1, c[0]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    /* Manchas de luz en la pared. */
    for (i = 0; i < 150; i++) {
      var a = r() * TAU, di = 330 + r() * 900, x = cx + Math.cos(a) * di, y = cy + Math.sin(a) * di * .95;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = (.12 + r() * .4) * Math.max(.18, 1 - di / 1250); ctx.fillStyle = c[2 + i % 3];
      var s = 12 + di * .022; ctx.beginPath(); ctx.ellipse(0, 0, s * 1.5, s * .8, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    ctx.strokeStyle = c[5]; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, cy - R); ctx.stroke();
    ctx.fillStyle = c[5]; ctx.fillRect(cx - 26, cy - R - 18, 52, 26);
    ctx.fillStyle = '#0b0a10'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
    var filas = 19;
    for (i = 0; i < filas; i++) {
      var la0 = -Math.PI / 2 + Math.PI * i / filas, la1 = -Math.PI / 2 + Math.PI * (i + .93) / filas, lm = (la0 + la1) / 2;
      var n = Math.max(6, Math.round(44 * Math.cos(lm)));
      for (j = 0; j < n; j++) {
        var lo0 = -Math.PI + TAU * j / n + .06, lo1 = lo0 + TAU / n * .93, lo = (lo0 + lo1) / 2; if (Math.cos(lo) < .02) continue;
        var nx = Math.cos(lm) * Math.sin(lo), ny = Math.sin(lm), nz = Math.cos(lm) * Math.cos(lo);
        var luz = Math.max(0, nx * -.45 + ny * -.62 + nz * .64), br = Math.min(1, .1 + luz * .55 + Math.pow(r(), 3) * .75);
        var base = mezcla(c[6], '#ffffff', br); if (r() < .3) base = mezcla(base, c[2 + Math.floor(r() * 3)], .55);
        ctx.fillStyle = base; ctx.beginPath();
        [[la0, lo0], [la0, lo1], [la1, lo1], [la1, lo0]].forEach(function (p) { ctx.lineTo(cx + R * Math.cos(p[0]) * Math.sin(Math.max(-1.57, Math.min(1.57, p[1]))), cy + R * Math.sin(p[0])); });
        ctx.closePath(); ctx.fill();
      }
    }
    [[-96, -120, 78], [120, -30, 46], [-30, 128, 38]].forEach(function (s) {
      ctx.save(); ctx.translate(cx + s[0], cy + s[1]); ctx.fillStyle = '#fff';
      for (var k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -s[2]); ctx.quadraticCurveTo(2, -4, s[2] * .12, 0); ctx.lineTo(-s[2] * .12, 0); ctx.quadraticCurveTo(-2, -4, 0, -s[2]); ctx.fill(); }
      ctx.restore();
    });
    y = texto(ctx, d.arriba, { x: cx, y: 690, ancho: 900, tam: 46, letra: L.texto, estilo: '500', color: c[7], inter: 1.2 });
    y = texto(ctx, d.nombre, { x: cx, y: y + 14, ancho: 980, alto: 280, tam: 200, min: 54, lineas: 3, letra: L.noche, color: c[7], inter: 1.02 });
    if (d.edadTxt) texto(ctx, d.edadTxt, { x: cx, y: y + 8, ancho: 900, tam: 66, letra: L.noche, color: c[2] });
    datos(ctx, d, { x: cx, y: 1130, ancho: 960, color: c[7], tam: 56 });
  }

  /* 5. Mantel de cuadros y plato. */
  function mantel(ctx, d, c) {
    ctx.fillStyle = '#fffdf8'; ctx.fillRect(0, 0, W, H);
    var p = 90, i; ctx.fillStyle = c[0]; ctx.globalAlpha = .52;
    for (i = 0; i < W / p; i += 2) ctx.fillRect(i * p, 0, p, H);
    for (i = 0; i < H / p; i += 2) ctx.fillRect(0, i * p, W, p);
    ctx.globalAlpha = 1;
    /* Trama de la tela. */
    ctx.globalAlpha = .05; ctx.fillStyle = '#000'; for (i = 0; i < W; i += 6) ctx.fillRect(i, 0, 2, H); for (i = 0; i < H; i += 6) ctx.fillRect(0, i, W, 2); ctx.globalAlpha = 1;
    var cx = W / 2, cy = 520, R = 386;
    function circ(r, f, dx, dy) { ctx.beginPath(); ctx.arc(cx + (dx || 0), cy + (dy || 0), r, 0, TAU); ctx.fillStyle = f; ctx.fill(); }
    circ(R, 'rgba(40,10,10,.12)', 26, 34); circ(R + 4, 'rgba(40,10,10,.16)', 12, 16);
    var g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e9e6e1'); circ(R, g);
    ctx.lineWidth = 12; ctx.strokeStyle = c[1]; ctx.beginPath(); ctx.arc(cx, cy, R - 22, 0, TAU); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R - 38, 0, TAU); ctx.stroke();
    g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); g.addColorStop(0, '#dedad4'); g.addColorStop(.5, '#fbfaf7'); circ(R - 64, g); circ(R - 72, '#fdfcfa', 3, 3);
    /* Cubiertos. */
    function tenedor(q) { q.moveTo(-34, -300); q.lineTo(-24, -300); q.lineTo(-20, -190); q.lineTo(-13, -190); q.lineTo(-10, -300); q.lineTo(10, -300); q.lineTo(13, -190); q.lineTo(20, -190); q.lineTo(24, -300); q.lineTo(34, -300); q.bezierCurveTo(44, -130, 20, -130, 12, -96); q.lineTo(20, 270); q.quadraticCurveTo(0, 312, -20, 270); q.lineTo(-12, -96); q.bezierCurveTo(-20, -130, -44, -130, -34, -300); q.closePath(); }
    function cuchillo(q) { q.moveTo(-14, -20); q.lineTo(-14, -300); q.bezierCurveTo(40, -270, 34, -90, 20, -20); q.lineTo(20, 270); q.quadraticCurveTo(2, 312, -16, 270); q.closePath(); }
    [[84, tenedor], [992, cuchillo]].forEach(function (u) {
      ctx.save(); ctx.translate(u[0] + 9, cy + 12); ctx.beginPath(); u[1](ctx); ctx.fillStyle = 'rgba(40,10,10,.2)'; ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(u[0], cy); ctx.beginPath(); u[1](ctx); var m = ctx.createLinearGradient(-30, 0, 34, 0); m.addColorStop(0, '#f7f8f9'); m.addColorStop(.45, '#c3c8cd'); m.addColorStop(.6, '#eef0f2'); m.addColorStop(1, '#8f969d'); ctx.fillStyle = m; ctx.fill(); ctx.restore();
    });
    /* Se escribe una vez aparte para saber el alto y centrarlo en el plato. */
    function escribe(q, y) {
      y = texto(q, d.arriba, { x: cx, y: y, ancho: 440, tam: 40, letra: L.texto, estilo: '600', color: c[2], inter: 1.2, lineas: 3 });
      y = texto(q, d.nombre, { x: cx, y: y + 12, ancho: 570, alto: 280, tam: 170, min: 54, letra: L.gorda, color: c[1], inter: 1, lineas: 3 });
      return d.edadTxt ? texto(q, d.edadTxt, { x: cx, y: y + 8, ancho: 430, tam: 50, letra: L.gorda, color: c[2] }) : y;
    }
    var alto = escribe(lienzo(4, 4).getContext('2d'), 0); escribe(ctx, cy - alto / 2);
    ctx.fillStyle = 'rgba(40,10,10,.18)'; ctx.fillRect(100, 1034, 896, 230);
    ctx.fillStyle = c[2]; ctx.fillRect(90, 1020, 900, 230);
    var qd = lienzo(4, 4).getContext('2d'), ad = datos(qd, d, { x: cx, y: 0, ancho: 820, color: '#ffffff', tam: 54 });
    datos(ctx, d, { x: cx, y: 1135 - ad / 2, ancho: 820, color: '#ffffff', tam: 54 });
  }

  /* 6. Rosas para XV años y bodas. */
  function rosa(ctx, x, y, R, tonos, r) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r() * TAU);
    var capas = [[1, 7], [.84, 7], [.67, 6], [.5, 5], [.35, 4], [.21, 3]];
    capas.forEach(function (cp, ci) {
      var rr = R * cp[0], n = cp[1], des = r() * TAU;
      for (var i = 0; i < n; i++) {
        ctx.save(); ctx.rotate(des + i * TAU / n + (r() - .5) * .16);
        var w = rr * (1.1 + r() * .12), h = rr * .98;
        var g = ctx.createRadialGradient(0, -rr * .12, rr * .1, 0, -rr * .34, rr * .82);
        g.addColorStop(0, tonos[0]); g.addColorStop(.62, tonos[1]); g.addColorStop(.93, tonos[2]); g.addColorStop(1, tonos[3]);
        ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = R * .07; ctx.shadowOffsetY = 0;
        ctx.beginPath(); ctx.moveTo(0, rr * .1);
        ctx.bezierCurveTo(-w * .62, -h * .1, -w * .6, -h * .92, -w * .12, -h * (1 + r() * .04));
        ctx.quadraticCurveTo(0, -h * .95, w * .1, -h * (1 + r() * .04));
        ctx.bezierCurveTo(w * .6, -h * .92, w * .62, -h * .1, 0, rr * .1);
        ctx.fillStyle = g; ctx.fill(); ctx.restore();
      }
    });
    ctx.restore();
  }
  function hoja(ctx, x, y, l, an, col, col2) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(an);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(l * .25, -l * .3, l * .75, -l * .25, l, 0); ctx.bezierCurveTo(l * .75, l * .25, l * .25, l * .3, 0, 0); ctx.fill();
    ctx.fillStyle = col2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(l * .25, -l * .3, l * .75, -l * .25, l, 0); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function rosas(ctx, d, c) {
    ctx.fillStyle = c[0]; ctx.fillRect(0, 0, W, H);
    var r = azar(41), t1 = [c[3], c[4], c[5], c[6]], t2 = [c[4], c[5], c[6], '#ffffff'];
    function ramo(lista) {
      lista.forEach(function (f) { for (var i = 0; i < 6; i++) { var a = r() * TAU; hoja(ctx, f[0] + Math.cos(a) * f[2] * .6, f[1] + Math.sin(a) * f[2] * .6, f[2] * (1 + r() * .35), a, c[7], c[8]); } });
      lista.forEach(function (f, i) { rosa(ctx, f[0], f[1], f[2], i % 3 === 1 ? t2 : t1, r); });
    }
    ramo([[20, 210, 104], [300, 26, 110], [186, 218, 84], [120, 66, 150], [452, 28, 72], [30, 372, 66]]);
    ramo([[1062, 170, 104], [800, 20, 96], [960, 52, 134], [928, 208, 72], [1056, 316, 58]]);
    ramo([[30, 1180, 92], [210, 1330, 100], [70, 1310, 134]]);
    ramo([[1056, 1170, 96], [860, 1334, 96], [1010, 1310, 136]]);
    var cx = W / 2, y;
    if (d.grande) {
      y = texto(ctx, d.arriba, { x: cx, y: 316, ancho: 640, tam: 44, letra: L.fina, estilo: 'italic 500', color: c[2], inter: 1.25 });
      y = texto(ctx, d.grande, { x: cx, y: y - 8, ancho: 800, tam: 380, min: 120, letra: L.fina, estilo: '600', color: c[1], inter: .96 });
      texto(ctx, d.nombre, { x: cx, y: y + 4, ancho: 900, alto: 220, tam: 176, min: 60, letra: L.pluma, color: c[2], inter: .92 });
    } else {
      var grupo = function (q, y) {
        y = texto(q, d.arriba, { x: cx, y: y, ancho: 620, tam: 54, letra: L.fina, estilo: 'italic 500', color: c[2], inter: 1.25 });
        y = texto(q, d.nombre, { x: cx, y: y + 34, ancho: 880, alto: 460, tam: 270, min: 70, parte: .74, letra: L.pluma, color: c[1], inter: .92, lineas: 3 });
        return d.edadTxt ? texto(q, d.edadTxt, { x: cx, y: y + 14, ancho: 800, tam: 64, letra: L.fina, estilo: 'italic 500', color: c[2] }) : y;
      };
      grupo(ctx, 655 - grupo(lienzo(4, 4).getContext('2d'), 0) / 2);
    }
    datos(ctx, d, { x: cx, y: 1010, ancho: 760, color: c[2], tam: 50, letra: L.fina, letra2: L.fina, fuerte: '600', suave: 'italic 500' });
  }

  /* 7. Agua: la gota y las ondas del bautizo. */
  function agua(ctx, d, c) {
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c[0]); g.addColorStop(.42, c[1]); g.addColorStop(1, c[2]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var cx = W / 2, cy = 452, i;
    /* Pocas ondas, cada vez más separadas y más suaves. */
    [92, 196, 336, 520, 760].forEach(function (rx, j) {
      ctx.save(); ctx.lineWidth = 9 - j; ctx.globalAlpha = .5 - j * .08; ctx.strokeStyle = c[3]; ctx.beginPath(); ctx.ellipse(cx, cy + 8, rx, rx * .2, 0, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1 - j * .12; ctx.lineWidth = 6 - j * .7; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, rx * .2, 0, 0, TAU); ctx.stroke(); ctx.restore();
    });
    /* La concha del bautizo, inclinada, y tres gotas que caen de ella. */
    ctx.save(); ctx.translate(cx + 18, 62); ctx.rotate(.2);
    var n = 9, R = 214, ab = 1.12, bor = [];
    for (i = 0; i <= n; i++) { var an = -ab + 2 * ab * i / n; bor.push([Math.sin(an) * R, Math.cos(an) * R * .98]); }
    for (i = 0; i < n; i++) {
      var p = bor[i], q = bor[i + 1], me = -ab + 2 * ab * (i + .5) / n, mx = Math.sin(me) * R * 1.17, my = Math.cos(me) * R * 1.15;
      var gr = ctx.createLinearGradient(p[0], p[1], q[0], q[1]); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.55, mezcla('#ffffff', c[3], .16)); gr.addColorStop(1, mezcla('#ffffff', c[3], .52));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(p[0], p[1]); ctx.quadraticCurveTo(mx, my, q[0], q[1]); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = mezcla(c[3], c[4], .25); ctx.lineWidth = 3; for (i = 1; i < n; i++) { ctx.beginPath(); ctx.moveTo(bor[i][0] * .12, bor[i][1] * .12); ctx.lineTo(bor[i][0], bor[i][1]); ctx.stroke(); }
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(bor[0][0], bor[0][1]); for (i = 0; i < n; i++) { me = -ab + 2 * ab * (i + .5) / n; ctx.quadraticCurveTo(Math.sin(me) * R * 1.17, Math.cos(me) * R * 1.15, bor[i + 1][0], bor[i + 1][1]); } ctx.closePath(); ctx.stroke();
    ctx.fillStyle = mezcla('#ffffff', c[3], .3); ctx.beginPath(); ctx.moveTo(-58, -22); ctx.quadraticCurveTo(0, -44, 58, -22); ctx.lineTo(34, 20); ctx.quadraticCurveTo(0, 34, -34, 20); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    [[-34, 330, 15], [14, 372, 19], [-8, 424, 13]].forEach(function (o) { ctx.save(); ctx.translate(cx + o[0], o[1]); ctx.fillStyle = mezcla(c[3], c[4], .15); ctx.beginPath(); ctx.moveTo(0, -o[2] * 2.1); ctx.bezierCurveTo(o[2] * .3, -o[2], o[2], -o[2] * .4, o[2], o[2] * .3); ctx.arc(0, o[2] * .3, o[2], 0, Math.PI); ctx.bezierCurveTo(-o[2], -o[2] * .4, -o[2] * .3, -o[2], 0, -o[2] * 2.1); ctx.fill(); ctx.restore(); });
    var y = texto(ctx, d.arriba, { x: cx, y: 640, ancho: 760, tam: 50, letra: L.fina, estilo: 'italic 500', color: c[4], inter: 1.25 });
    y = texto(ctx, d.nombre, { x: cx, y: y + 26, ancho: 940, alto: 300, tam: 220, min: 60, letra: L.pluma, color: c[4], inter: .95 });
    if (d.edadTxt) texto(ctx, d.edadTxt, { x: cx, y: y + 6, ancho: 800, tam: 54, letra: L.fina, estilo: 'italic 500', color: c[4] });
    datos(ctx, d, { x: cx, y: 1100, ancho: 920, color: c[4], tam: 52, letra: L.fina, letra2: L.fina, fuerte: '600', suave: 'italic 500' });
  }

  /* 8. Tendedero con ropa de bebé. */
  function tendedero(ctx, d, c) {
    ctx.fillStyle = c[0]; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = c[1]; ctx.beginPath(); ctx.arc(860, 170, 118, 0, TAU); ctx.fill();
    function cuerda(x) { return 150 + Math.sin(Math.PI * (x + 40) / (W + 80)) * 92; }
    ctx.strokeStyle = c[7]; ctx.lineWidth = 6; ctx.beginPath(); for (var x = -10; x <= W + 10; x += 20) ctx.lineTo(x, cuerda(x)); ctx.stroke();
    function prenda(x, an, f, col, col2) {
      ctx.save(); ctx.translate(x, cuerda(x) - 4); ctx.rotate(an);
      ctx.save(); ctx.beginPath(); f(ctx); ctx.fillStyle = col; ctx.fill(); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,.07)'; ctx.fillRect(34, -20, 400, 600); if (col2) col2(ctx); ctx.restore(); ctx.restore();
    }
    function pinza(x) { ctx.save(); ctx.translate(x, cuerda(x)); ctx.fillStyle = c[8]; ctx.fillRect(-8, -30, 16, 62); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(1, -30, 7, 62); ctx.restore(); }
    function calcetin(q) { q.moveTo(-36, 0); q.lineTo(36, 0); q.lineTo(36, 110); q.bezierCurveTo(36, 140, 78, 134, 92, 160); q.bezierCurveTo(106, 192, 70, 208, 36, 204); q.lineTo(0, 200); q.bezierCurveTo(-40, 194, -36, 150, -36, 120); q.closePath(); }
    function mameluco(q) {
      q.moveTo(-78, 0); q.quadraticCurveTo(0, 62, 78, 0); q.lineTo(150, 46); q.lineTo(118, 122); q.lineTo(86, 104); q.lineTo(90, 250);
      q.quadraticCurveTo(64, 262, 44, 318); q.lineTo(-44, 318); q.quadraticCurveTo(-64, 262, -90, 250); q.lineTo(-86, 104); q.lineTo(-118, 122); q.lineTo(-150, 46); q.closePath();
    }
    function gorro(q) { q.moveTo(-84, 150); q.bezierCurveTo(-90, 40, -40, 6, 0, 0); q.bezierCurveTo(40, 6, 90, 40, 84, 150); q.closePath(); }
    function babero(q) { q.moveTo(-54, 0); q.quadraticCurveTo(0, 74, 54, 0); q.bezierCurveTo(130, 40, 104, 190, 0, 190); q.bezierCurveTo(-104, 190, -130, 40, -54, 0); }
    prenda(110, .07, calcetin, c[2], function (q) { q.fillStyle = c[3]; q.fillRect(-60, 0, 120, 30); q.fillRect(-60, 60, 120, 16); });
    prenda(236, -.03, calcetin, c[2], function (q) { q.fillStyle = c[3]; q.fillRect(-60, 0, 120, 30); q.fillRect(-60, 60, 120, 16); });
    prenda(500, .02, mameluco, c[4], function (q) { q.fillStyle = c[5]; for (var a = -5; a < 6; a++) for (var b = 1; b < 9; b++) { q.beginPath(); q.arc(a * 38 + (b % 2) * 19, b * 38, 7, 0, TAU); q.fill(); } });
    prenda(762, -.04, babero, '#ffffff', function (q) { q.strokeStyle = c[3]; q.lineWidth = 12; q.beginPath(); babero(q); q.stroke(); q.fillStyle = c[3]; q.beginPath(); q.moveTo(0, 150); q.bezierCurveTo(-52, 112, -34, 80, 0, 104); q.bezierCurveTo(34, 80, 52, 112, 0, 150); q.fill(); });
    prenda(968, .05, gorro, c[6], function (q) { q.fillStyle = c[4]; q.fillRect(-100, 112, 200, 50); });
    [82, 138, 208, 264, 428, 572, 716, 808, 968].forEach(pinza);
    var y = texto(ctx, d.arriba, { x: W / 2, y: 636, ancho: 880, tam: 48, letra: L.texto, estilo: '600', color: c[7], inter: 1.2 });
    y = texto(ctx, d.nombre, { x: W / 2, y: y + 32, ancho: 960, alto: 300, tam: 184, min: 50, lineas: 3, letra: L.redonda, estilo: hangul(d.nombre) ? '' : '700', color: c[7], inter: 1.08 });
    if (d.edadTxt) texto(ctx, d.edadTxt, { x: W / 2, y: y + 8, ancho: 860, tam: 60, letra: L.redonda, estilo: hangul(d.edadTxt) ? '' : '700', color: c[3] });
    datos(ctx, d, { x: W / 2, y: 1118, ancho: 940, color: c[7], tam: 56 });
  }

  /* 9. Su foto. Sin foto (el invitado abre el enlace) queda el nombre a todo lo alto. */
  function foto(ctx, d, c, img) {
    ctx.fillStyle = c[0]; ctx.fillRect(0, 0, W, H);
    var corte = 880, iw = img && (img.naturalWidth || img.width), ih = img && (img.naturalHeight || img.height);
    if (iw) {
      var k = Math.max(W / iw, corte / ih), w = iw * k, h = ih * k, py = d.fy == null ? .3 : d.fy;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, corte); ctx.clip(); ctx.drawImage(img, (W - w) / 2, (corte - h) * py, w, h); ctx.restore();
      ctx.fillStyle = c[0]; ctx.beginPath(); ctx.moveTo(0, corte + 2); ctx.lineTo(0, corte - 40); ctx.quadraticCurveTo(W / 2, corte - 150, W, corte - 40); ctx.lineTo(W, corte + 2); ctx.fill();
    } else {
      /* Abanicos en un solo tono: se ve terminado aunque no haya foto. */
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, corte - 40); ctx.quadraticCurveTo(W / 2, corte - 150, 0, corte - 40); ctx.closePath(); ctx.clip();
      ctx.fillStyle = c[1]; ctx.fillRect(0, 0, W, corte);
      for (var fi = -1; fi < 13; fi++) for (var co = -1; co < 8; co++) {
        var ax = co * 180 + (fi % 2 ? 90 : 0), ay = fi * 78;
        [90, 68, 46, 24].forEach(function (ra, k) { ctx.fillStyle = k % 2 ? c[1] : mezcla(c[1], c[0], .08); ctx.beginPath(); ctx.arc(ax, ay, ra, 0, TAU); ctx.fill(); });
      }
      ctx.restore();
      if (d.pideFoto) {
        ctx.fillStyle = c[0]; ctx.beginPath(); ctx.arc(W / 2, 360, 190, 0, TAU); ctx.fill(); ctx.strokeStyle = ctx.fillStyle = c[2]; ctx.lineWidth = 14; ctx.lineJoin = 'round';
        ctx.strokeRect(W / 2 - 84, 290, 168, 112); ctx.beginPath(); ctx.moveTo(W / 2 - 40, 290); ctx.lineTo(W / 2 - 24, 262); ctx.lineTo(W / 2 + 24, 262); ctx.lineTo(W / 2 + 40, 290); ctx.stroke(); ctx.beginPath(); ctx.arc(W / 2, 346, 32, 0, TAU); ctx.stroke();
        texto(ctx, d.pideFoto, { x: W / 2, y: 430, ancho: 270, tam: 42, letra: L.texto, estilo: '700', color: c[2] });
      } else if (d.grande || d.edad || d.nombre) {
        ctx.fillStyle = c[0]; ctx.beginPath(); ctx.arc(W / 2, 370, 250, 0, TAU); ctx.fill();
        texto(ctx, d.grande || d.edad || d.nombre.charAt(0).toUpperCase(), { x: W / 2, y: 384, ancla: 'medio', ancho: 370, tam: 330, min: 120, letra: L.fina, estilo: '600', color: c[2] });
      }
    }
    var y = texto(ctx, d.arriba, { x: W / 2, y: 846, ancho: 760, tam: 42, letra: L.texto, estilo: '600', color: c[2], inter: 1.2, parte: .95 });
    y = texto(ctx, d.nombre, { x: W / 2, y: y + 6, ancho: 980, alto: d.edadTxt ? 140 : 190, tam: d.edadTxt ? 140 : 170, min: 54, letra: L.fina, estilo: 'italic 500', color: c[2], inter: 1 });
    if (d.edadTxt) y = texto(ctx, d.edadTxt, { x: W / 2, y: y + 14, ancho: 900, tam: 46, letra: L.fina, estilo: '600', color: c[2] });
    datos(ctx, d, { x: W / 2, y: Math.max(y + 24, 1130), ancho: 960, color: c[2], tam: 50 });
  }

  /* 10. Cáliz, hostia y trigo, en línea de un solo color: primera comunión. */
  function trigo(ctx, d, c) {
    ctx.fillStyle = c[0]; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = c[1]; ctx.lineWidth = 3; ctx.strokeRect(44, 44, W - 88, H - 88); ctx.lineWidth = 8; ctx.strokeRect(60, 60, W - 120, H - 120);
    var cx = W / 2, i, k; ctx.lineCap = ctx.lineJoin = 'round';
    /* Rayos y hostia. */
    ctx.lineWidth = 5; for (i = 0; i < 36; i++) { var a = i * TAU / 36, r1 = i % 2 ? 132 : 148; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 104, 226 + Math.sin(a) * 104); ctx.lineTo(cx + Math.cos(a) * r1, 226 + Math.sin(a) * r1); ctx.stroke(); }
    ctx.fillStyle = c[3]; ctx.beginPath(); ctx.arc(cx, 226, 88, 0, TAU); ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = c[1]; ctx.fillRect(cx - 5, 176, 10, 100); ctx.fillRect(cx - 34, 206, 68, 10);
    /* Cáliz. */
    var g = ctx.createLinearGradient(cx - 120, 0, cx + 120, 0); g.addColorStop(0, mezcla(c[1], '#ffffff', .35)); g.addColorStop(.35, mezcla(c[1], '#ffffff', .6)); g.addColorStop(.6, c[1]); g.addColorStop(1, mezcla(c[1], '#000000', .25)); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(cx - 112, 330); ctx.bezierCurveTo(cx - 108, 450, cx - 50, 480, cx - 18, 488); ctx.lineTo(cx - 14, 520); ctx.bezierCurveTo(cx - 44, 526, cx - 44, 552, cx - 14, 558); ctx.lineTo(cx - 16, 592); ctx.bezierCurveTo(cx - 30, 622, cx - 84, 622, cx - 96, 648); ctx.lineTo(cx + 96, 648);
    ctx.bezierCurveTo(cx + 84, 622, cx + 30, 622, cx + 16, 592); ctx.lineTo(cx + 14, 558); ctx.bezierCurveTo(cx + 44, 552, cx + 44, 526, cx + 14, 520); ctx.lineTo(cx + 18, 488); ctx.bezierCurveTo(cx + 50, 480, cx + 108, 450, cx + 112, 330); ctx.closePath(); ctx.fill();
    ctx.fillStyle = mezcla(c[1], '#000000', .3); ctx.beginPath(); ctx.ellipse(cx, 330, 112, 20, 0, 0, TAU); ctx.fill();
    /* Espigas. */
    [-1, 1].forEach(function (s) {
      [[330, 646, 60, .30], [250, 652, 0, .12], [400, 640, 130, .46]].forEach(function (e, ei) {
        ctx.save(); ctx.translate(cx + s * 96, 648); ctx.scale(s, 1); ctx.rotate(e[3] + .12);
        ctx.strokeStyle = c[1]; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(18, -160, 0, -300 + ei * 26); ctx.stroke(); ctx.translate(4, -300 + ei * 26);
        for (k = 0; k < 7; k++) [-1, 1].forEach(function (l) { ctx.save(); ctx.translate(k * 1.6, k * 23); ctx.rotate(l * .5); ctx.fillStyle = l < 0 ? c[1] : mezcla(c[1], '#ffffff', .3); ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(l * 20, -4, l * 16, -30, 0, -40); ctx.bezierCurveTo(-l * 6, -24, -l * 6, -8, 0, 6); ctx.fill(); ctx.restore(); });
        ctx.restore();
      });
    });
    var y = texto(ctx, d.arriba, { x: cx, y: 706, ancho: 800, tam: 48, letra: L.fina, estilo: 'italic 500', color: c[2], inter: 1.25 });
    y = texto(ctx, d.nombre, { x: cx, y: y + 18, ancho: 880, alto: 270, tam: 210, min: 60, letra: L.pluma, color: c[2], inter: .95 });
    if (d.edadTxt) texto(ctx, d.edadTxt, { x: cx, y: y + 6, ancho: 800, tam: 52, letra: L.fina, estilo: 'italic 500', color: c[2] });
    datos(ctx, d, { x: cx, y: 1110, ancho: 860, color: c[2], tam: 50, letra: L.fina, letra2: L.fina, fuerte: '600', suave: 'italic 500' });
  }

  /* 11. Cancha y pelota. Los parches salen de un icosaedro, para que la pelota sea de verdad. */
  function futbol(ctx, d, c) {
    var i, j; if (c[4]) for (i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? c[0] : c[1]; ctx.fillRect(i * 120, 0, 120, H); } else for (i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? c[0] : c[1]; ctx.fillRect(0, i * 150, W, 150); }
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(W / 2, 330, 278, 0, TAU); if (!c[4]) { ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 330); ctx.lineTo(W, 330); ctx.stroke(); }
    var cx = W / 2, cy = 330, R = 204, f = (1 + Math.sqrt(5)) / 2, V = [];
    [[0, 1, f], [0, -1, f], [0, 1, -f], [0, -1, -f]].forEach(function (v) { V.push(v, [v[1], v[2], v[0]], [v[2], v[0], v[1]]); });
    var le = Math.sqrt(1 + f * f), ax = .42, ay = .5;
    V = V.map(function (v) { var x = v[0] / le, y = v[1] / le, z = v[2] / le, y1 = y * Math.cos(ax) - z * Math.sin(ax), z1 = y * Math.sin(ax) + z * Math.cos(ax); return [x * Math.cos(ay) + z1 * Math.sin(ay), y1, -x * Math.sin(ay) + z1 * Math.cos(ay)]; });
    ctx.fillStyle = 'rgba(0,30,10,.28)'; ctx.beginPath(); ctx.ellipse(cx + 34, cy + 40, R, R * .98, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip(); ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    function uni(a, b, t) { var p = [0, 1, 2].map(function (k) { return a[k] + (b[k] - a[k]) * t; }), l = Math.hypot(p[0], p[1], p[2]); return p.map(function (q) { return q / l; }); }
    function X(p) { return [cx + p[0] * R, cy + p[1] * R]; }
    ctx.strokeStyle = '#2a2f36'; ctx.lineWidth = 6; ctx.lineJoin = 'round';
    V.forEach(function (v, vi) {
      var ve = V.filter(function (u, ui) { var e = v[0] * u[0] + v[1] * u[1] + v[2] * u[2]; return ui !== vi && e > .4 && e < .5; });
      ve.forEach(function (u) { if (v[2] + u[2] < -.1) return; ctx.beginPath(); for (j = 0; j <= 8; j++) { var p = uni(v, u, .33 + j * .34 / 8); if (p[2] > -.05) ctx.lineTo.apply(ctx, X(p)); } ctx.stroke(); });
      if (v[2] < -.25) return;
      var e1 = uni(ve[0], v, 0), n = v, t1 = [e1[0], e1[1], e1[2]], dp = t1[0] * n[0] + t1[1] * n[1] + t1[2] * n[2]; t1 = t1.map(function (q, k) { return q - dp * n[k]; });
      var t2 = [n[1] * t1[2] - n[2] * t1[1], n[2] * t1[0] - n[0] * t1[2], n[0] * t1[1] - n[1] * t1[0]];
      var pe = ve.map(function (u) { return { p: uni(v, u, .33), a: Math.atan2(u[0] * t2[0] + u[1] * t2[1] + u[2] * t2[2], u[0] * t1[0] + u[1] * t1[1] + u[2] * t1[2]) }; }).sort(function (a, b) { return a.a - b.a; });
      ctx.fillStyle = '#22262d'; ctx.beginPath(); pe.forEach(function (q, k) { var z = pe[(k + 1) % pe.length].p; for (j = 0; j <= 5; j++) { var p = uni(q.p, z, j / 5); if (p[2] < 0) { var l = Math.hypot(p[0], p[1]) || 1; p = [p[0] / l * 1.02, p[1] / l * 1.02, 0]; } ctx.lineTo.apply(ctx, X(p)); } }); ctx.closePath(); ctx.fill();
    });
    var g = ctx.createRadialGradient(cx - 80, cy - 100, 40, cx, cy, R * 1.08); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(10,25,40,.42)'); ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R); ctx.restore();
    var y = texto(ctx, d.arriba, { x: cx, y: 652, ancho: 900, tam: 46, letra: L.texto, estilo: '600', color: '#ffffff', inter: 1.2 });
    y = texto(ctx, d.nombre, { x: cx, y: y + 8, ancho: 980, alto: 260, tam: 220, min: 54, letra: L.gorda, color: '#ffffff', sombra: c[2], inter: .98 });
    if (d.edadTxt) texto(ctx, d.edadTxt, { x: cx, y: y + 26, ancho: 900, tam: 62, letra: L.gorda, color: c[3] });
    ctx.fillStyle = c[2]; ctx.fillRect(0, 1108, W, H - 1108); datos(ctx, d, { x: cx, y: 1144, ancho: 960, color: '#ffffff', tam: 56 });
  }

  /* 12. Dinosaurio de cuello largo entre hojas. */
  function dino(ctx, d, c) {
    ctx.fillStyle = c[0]; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = c[1]; ctx.beginPath(); ctx.arc(800, 210, 128, 0, TAU); ctx.fill();
    /* Volcán con humo. */
    ctx.fillStyle = c[2]; ctx.beginPath(); ctx.moveTo(-60, 690); ctx.quadraticCurveTo(130, 560, 214, 330); ctx.lineTo(318, 330); ctx.quadraticCurveTo(410, 560, 640, 690); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c[6]; ctx.beginPath(); ctx.moveTo(214, 330); ctx.lineTo(318, 330); ctx.lineTo(338, 384); ctx.quadraticCurveTo(312, 440, 296, 392); ctx.quadraticCurveTo(272, 470, 250, 396); ctx.quadraticCurveTo(222, 420, 196, 384); ctx.closePath(); ctx.fill();
    ctx.fillStyle = mezcla(c[0], '#ffffff', .6); [[270, 268, 44], [318, 216, 56], [262, 164, 50], [330, 116, 40]].forEach(function (q) { ctx.beginPath(); ctx.arc(q[0], q[1], q[2], 0, TAU); ctx.fill(); });
    ctx.fillStyle = c[3]; ctx.beginPath(); ctx.moveTo(0, 660); ctx.bezierCurveTo(260, 590, 700, 700, W, 620); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    /* El dinosaurio: una sola silueta recortada, con sombra adentro. */
    var o = lienzo(W, 800), q = o.getContext('2d'); q.lineCap = q.lineJoin = 'round'; q.strokeStyle = q.fillStyle = c[4];
    function pata(x, y, w, h) { q.beginPath(); q.moveTo(x, y); q.lineTo(x + w, y); q.lineTo(x + w, y + h - 18); q.quadraticCurveTo(x + w, y + h, x + w - 18, y + h); q.lineTo(x + 12, y + h); q.quadraticCurveTo(x - 6, y + h, x, y + h - 18); q.fill(); }
    q.fillStyle = mezcla(c[4], '#000000', .2); pata(474, 540, 70, 152); pata(694, 540, 70, 152); q.fillStyle = c[4];
    q.beginPath(); q.moveTo(300, 690); q.bezierCurveTo(330, 640, 372, 500, 470, 440); q.bezierCurveTo(560, 384, 660, 400, 716, 384); q.bezierCurveTo(770, 366, 764, 300, 748, 232); q.bezierCurveTo(736, 176, 772, 138, 838, 146); q.bezierCurveTo(884, 150, 930, 170, 930, 200); q.bezierCurveTo(930, 230, 880, 238, 842, 236);
    q.bezierCurveTo(850, 320, 862, 420, 830, 510); q.bezierCurveTo(800, 600, 690, 612, 600, 606); q.bezierCurveTo(500, 604, 450, 590, 420, 610); q.bezierCurveTo(380, 640, 344, 690, 300, 690); q.fill();
    pata(560, 560, 76, 140); pata(748, 540, 74, 160);
    q.globalCompositeOperation = 'source-atop'; q.fillStyle = mezcla(c[4], '#ffffff', .3); q.beginPath(); q.moveTo(420, 620); q.bezierCurveTo(520, 540, 720, 580, 790, 470); q.bezierCurveTo(826, 400, 800, 300, 800, 236); q.lineTo(900, 236); q.lineTo(900, 640); q.lineTo(420, 640); q.fill(); q.fillStyle = mezcla(c[4], '#000000', .2); q.fillRect(474, 606, 70, 100); q.fillRect(694, 606, 54, 100); q.fillStyle = c[4]; q.fillRect(560, 560, 76, 150); q.fillRect(748, 540, 74, 170);
    q.fillStyle = c[5]; [[500, 470, 24], [566, 436, 30], [640, 440, 24], [540, 510, 18], [612, 500, 20], [706, 440, 22], [768, 330, 16], [762, 380, 20], [770, 282, 13], [420, 540, 18], [372, 610, 12]].forEach(function (p) { q.beginPath(); q.arc(p[0], p[1], p[2], 0, TAU); q.fill(); });
    q.fillStyle = 'rgba(0,0,0,.16)'; for (var i = 0; i < 3; i++) { q.beginPath(); q.arc(572 + i * 26, 700, 11, Math.PI, 0); q.fill(); q.beginPath(); q.arc(760 + i * 25, 700, 11, Math.PI, 0); q.fill(); }
    q.globalCompositeOperation = 'source-over'; q.fillStyle = '#ffffff'; q.beginPath(); q.arc(830, 184, 17, 0, TAU); q.fill(); q.fillStyle = '#1c1c22'; q.beginPath(); q.arc(834, 185, 10, 0, TAU); q.fill();
    q.strokeStyle = mezcla(c[4], '#000000', .45); q.lineWidth = 6; q.beginPath(); q.moveTo(924, 208); q.quadraticCurveTo(894, 222, 868, 210); q.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(620, 700, 270, 20, 0, 0, TAU); ctx.fill(); ctx.drawImage(o, 0, 0);
    /* Gorrito de fiesta. */
    ctx.save(); ctx.translate(806, 150); ctx.rotate(-.12); ctx.fillStyle = c[6]; ctx.beginPath(); ctx.moveTo(-40, 2); ctx.lineTo(2, -96); ctx.lineTo(42, 2); ctx.quadraticCurveTo(0, 16, -40, 2); ctx.fill(); ctx.clip(); ctx.fillStyle = '#ffffff'; ctx.rotate(-.5); for (i = -3; i < 4; i++) ctx.fillRect(-90, i * 30, 190, 11); ctx.restore();
    ctx.fillStyle = c[1]; ctx.beginPath(); ctx.arc(797, 54, 15, 0, TAU); ctx.fill();
    /* Hojas al frente. */
    function palma(x, y, l, a, n) { for (var k = 0; k < n; k++) hoja(ctx, x, y, l * (.8 + .2 * Math.sin(k * 2.1)), a + (k - (n - 1) / 2) * .42, k % 2 ? c[7] : mezcla(c[7], '#ffffff', .14), 'rgba(255,255,255,.12)'); }
    palma(-10, 760, 250, -.75, 5); palma(1090, 770, 230, -2.45, 5);
    var y = texto(ctx, d.arriba, { x: W / 2, y: 758, ancho: 800, tam: 44, letra: L.texto, estilo: '600', color: c[8], inter: 1.2 });
    y = texto(ctx, d.nombre, { x: W / 2, y: y + 8, ancho: 980, alto: d.edadTxt ? 200 : 240, tam: 176, min: 54, letra: L.gorda, color: c[8], inter: .98 });
    if (d.edadTxt) texto(ctx, d.edadTxt, { x: W / 2, y: y + 18, ancho: 900, tam: 54, letra: L.gorda, color: c[9] });
    datos(ctx, d, { x: W / 2, y: 1132, ancho: 960, color: c[8], tam: 56 });
  }

  var D = {
    numero: { f: numero, col: [
      ['#d93b16', '#7d1030', '#ffd23f', '#fff4d6', '#2fb8ac', '#ffffff'],
      ['#1f6fe0', '#0c2c70', '#ff8fb8', '#ffffff', '#ffd23f', '#ffffff'],
      ['#ffc928', '#5a1a63', '#ff5fa2', '#ffffff', '#2aa86f', '#5a1a63', 1]] },
    picado: { f: picado, col: [
      ['#0f8f8a', '#0a5f6b', '#ff4f86', '#ffc53d', '#ff7a2f', '#fff6e4', '#ffffff', '#ffd66b'],
      ['#f2467d', '#c11d5e', '#ffd23f', '#22b8b0', '#ffffff', '#ff8a3c', '#ffffff', '#ffe08a'],
      ['#3a56c5', '#22347f', '#ff6f91', '#ffd23f', '#5fd0c5', '#ffffff', '#ffffff', '#ffd66b']] },
    serpentina: { f: serpentina, col: [
      ['#ffe9d2', '#5b1230', '#ff5c7a', '#b3123f', '#ffc247', '#d67a12', '#3fb7b0', '#12706f'],
      ['#173f35', '#fff3df', '#ffb347', '#c45f12', '#ff7e9d', '#b32454', '#f7f0df', '#b9a98a'],
      ['#dcecff', '#18306b', '#4c8dff', '#1d3f9c', '#ff7f5c', '#b93b1d', '#ffd04d', '#c08a12']] },
    disco: { f: disco, col: [
      ['#120d1d', '#3b1748', '#ff5fae', '#6fd8ff', '#ffd36b', '#8d8799', '#3b3650', '#ffffff'],
      ['#04191c', '#0b4a50', '#5df2d0', '#ffd36b', '#ff8d6b', '#7e9a9b', '#22484c', '#ffffff'],
      ['#230709', '#7a1220', '#ffb347', '#ff6f61', '#ffe3a3', '#a08084', '#532a30', '#ffffff']] },
    mantel: { f: mantel, col: [['#d8262f', '#c3202a', '#3a2420'], ['#2f7d4f', '#22683f', '#4a2417'], ['#2c62b8', '#244f9a', '#8f2436']] },
    rosas: { f: rosas, col: [
      ['#3d0f22', '#f3cf9f', '#ffeedd', '#7d1230', '#c23a5c', '#e98aa0', '#fbd7dc', '#24452f', '#38613f'],
      ['#fbf1ec', '#a8455d', '#4a2430', '#b5566f', '#e59aab', '#f4c5cd', '#fdeaea', '#6d8a6a', '#8aa684'],
      ['#12243f', '#e9cf9c', '#f4f1ea', '#4a6ea8', '#86a7d6', '#bcd2ee', '#eef5ff', '#2b4a4c', '#3f6663']] },
    agua: { f: agua, col: [
      ['#eaf6fb', '#c4e3ef', '#f8fcfd', '#5b9fbd', '#17435a'],
      ['#fdf3ea', '#f6dcc8', '#fffaf5', '#d49a78', '#5f3522'],
      ['#eef6ec', '#cfe5cd', '#fafdf8', '#79a977', '#24482c']] },
    tendedero: { f: tendedero, col: [
      ['#ffe3a1', '#fff3d0', '#ffffff', '#ef6a4c', '#5fb7b2', '#e8fbf8', '#ef8f7a', '#42302a', '#c98f4e'],
      ['#bfe3ee', '#e6f6fa', '#ffffff', '#2f7fb0', '#ffc94f', '#fff3cf', '#f2917c', '#173a4c', '#c98f4e'],
      ['#f9cfd3', '#fde8ea', '#ffffff', '#c93f63', '#7dbf9f', '#e9f7ef', '#ffc65c', '#4b1f33', '#c98f4e']] },
    foto: { f: foto, col: [['#5a1430', '#f0b8a6', '#fff3ea'], ['#f7ede2', '#c98a5e', '#3a231a'], ['#113a3c', '#e7c078', '#fdf6e9']] },
    trigo: { f: trigo, col: [['#fbf6ea', '#b98a35', '#4a3514', '#ffffff'], ['#e9f1f7', '#5c86ad', '#1c3853', '#ffffff'], ['#17382f', '#d9b566', '#fbf3df', '#fbf3df']] },
    futbol: { f: futbol, col: [['#23803f', '#1e7338', '#0e3d22', '#ffe14d'], ['#2368b4', '#17508f', '#0c2748', '#ffd23f', 1], ['#c7322b', '#9c1f22', '#430c10', '#ffe14d', 1]] },
    dino: { f: dino, col: [
      ['#ffe0b0', '#ffb23e', '#e0834f', '#2f7f5f', '#7ac04c', '#4f9a35', '#e2412f', '#1f5c45', '#ffffff', '#ffd76b'],
      ['#bfe6ee', '#ffd95a', '#7fb1bf', '#3a5fa8', '#ff9a52', '#e2702c', '#e23d62', '#263f7a', '#ffffff', '#ffd95a'],
      ['#ffd3de', '#fff1a8', '#d58aa9', '#6a3f8f', '#5cc5b4', '#2f9c8d', '#ff6a3d', '#46276a', '#ffffff', '#ffe27a']] }
  };

  var guardados = {};
  /* d: {arriba,nombre,edad,edadTxt,grande,cuando,lugar,fy}; dis: nombre del diseño; v: combinación de color. */
  function pintar(canvas, d, dis, v, ancho, img) {
    var e = D[dis] || D.numero, col = e.col[v] || e.col[0], esc = ancho / W;
    canvas.width = Math.round(W * esc); canvas.height = Math.round(H * esc);
    var ctx = canvas.getContext('2d'); ctx.setTransform(esc, 0, 0, esc, 0, 0);
    e.f(ctx, d, col, img);
    return canvas;
  }
  /* Color de fondo del cartel y del texto encima: el resto de la pantalla lo usa. */
  function tono(dis, v) {
    var e = D[dis] || D.numero, c = e.col[v] || e.col[0];
    var m = { numero: c[1], picado: c[1], serpentina: c[1], disco: c[0], mantel: c[1], rosas: v === 1 ? c[1] : c[0], agua: c[4], tendedero: c[7], foto: v === 1 ? c[2] : c[0], trigo: v === 2 ? c[0] : c[2], futbol: c[2], dino: c[7] };
    if (dis === 'serpentina' && v === 1) return c[0];
    return m[dis] || c[0];
  }
  function muestra(dis, v) { var c = (D[dis] || D.numero).col[v]; return dis === 'numero' ? [c[0], c[2]] : dis === 'picado' ? [c[0], c[2]] : dis === 'serpentina' ? [c[0], c[2]] : dis === 'disco' ? [c[1], c[2]] : dis === 'mantel' ? [c[0], c[2]] : dis === 'rosas' ? [c[0], c[4]] : dis === 'agua' ? [c[1], c[3]] : dis === 'tendedero' ? [c[0], c[4]] : dis === 'futbol' ? [c[0], '#ffffff'] : dis === 'dino' ? [c[3], c[4]] : [c[0], c[1]]; }
  function letras(txt) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var t = 'Aé14' + (txt || '');
    var q = ['60px Shrikhand', '600 60px Bodoni', 'italic 500 60px Bodoni', '60px Pinyon', '60px Limelight', '700 60px Corben', '600 60px Redhat'];
    if (hangul(t)) q.push('60px Gasoek', '60px SongMyung');
    return Promise.all(q.map(function (f) { return document.fonts.load(f, t).catch(function () {}); }));
  }
  raiz.Carteles = { pintar: pintar, tono: tono, muestra: muestra, letras: letras, lista: Object.keys(D), variantes: function (d) { return D[d].col.length; }, W: W, H: H };
})(window);
