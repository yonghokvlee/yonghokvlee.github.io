(() => {
  const $ = id => document.getElementById(id), app = $('app'), D = DATOS;
  const bytes = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
  const memoria = { lee(k) { try { return localStorage.getItem('alfombrame.' + k); } catch (e) { return null; } }, pon(k, v) { try { localStorage.setItem('alfombrame.' + k, v); } catch (e) { /* sin memoria */ } } };
  let idioma = memoria.lee('idioma') || (navigator.language || 'es').slice(0, 2); if (!TEXTOS[idioma]) idioma = idioma === 'ko' ? 'ko' : 'es';
  const T = k => TEXTOS[idioma][k];
  const est = { foto: null, corte: null, lect: null, combo: null, auto: null, texto: '', liso: undefined, video: null, haciendo: null, ejemplo: true };
  let calle, reloj = 0, antes = 0, corriendo = true, puestaEn = 0;

  /* ---------- textos ---------- */
  function traducir() {
    document.documentElement.lang = idioma;
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = T(e.dataset.t); });
    document.querySelectorAll('[data-i]').forEach(e => e.setAttribute('aria-pressed', e.dataset.i === idioma));
    $('nombre').placeholder = T('nombre'); $('nombre').setAttribute('aria-label', T('nombre')); $('sonido').setAttribute('aria-label', T('sonido'));
    $('idiomas').setAttribute('aria-label', T('idioma')); $('colores').setAttribute('aria-label', T('colores'));
    if (!est.haciendo) $('textoHacer').textContent = T(est.vale ? 'verVideo' : 'hacer');
    if (est.foto && !est.ejemplo) rotulo(); ideas();
  }
  /* si había un mensaje de la foto anterior, queda a un toque */
  function ideas() {
    $('ideas').classList.toggle('mas', !!est.antes); $('ideas').scrollLeft = 0;
    $('ideas').replaceChildren(...[...(est.antes ? [est.antes] : []), ...T('ideas')].map(t => { const b = document.createElement('button'); const l = [...t]; b.textContent = l.length > 16 ? l.slice(0, 15).join('').trim() + '…' : t; b.onclick = () => { $('nombre').value = t; cambiaTexto(); }; return b; }));
  }
  $('idiomas').onclick = e => { const i = e.target.dataset.i; if (i) { idioma = i; memoria.pon('idioma', i); traducir(); } };
  let quita; function avisar(t) { $('aviso').textContent = t; $('aviso').hidden = false; clearTimeout(quita); quita = setTimeout(() => { $('aviso').hidden = true; }, 4500); }

  /* ---------- doble toque ----------
     Cuando cambia lo que hay en pantalla, el segundo toque de un doble toque caería en el botón nuevo
     que quedó en el mismo lugar. Se ignoran los toques hechos hasta 350 ms después del cambio,
     y también mientras se lee la foto. Cuenta la hora del toque, no la hora en que llega. */
  let quietoHasta = 0;
  const partes = ['portada', 'panel', 'encuadre', 'final', 'filaCancelar', 'espera'].map($);
  const cambio = new MutationObserver(() => { quietoHasta = $('espera').hidden ? performance.now() + 350 : Infinity; });
  partes.forEach(e => cambio.observe(e, { attributes: true, attributeFilter: ['hidden'] }));
  addEventListener('click', e => { if (e.isTrusted && e.target.id !== 'archivo' && e.timeStamp < quietoHasta) { e.preventDefault(); e.stopPropagation(); } }, true);

  /* ---------- sonido ---------- */
  const son = { ctx: null, buffer: null, fuente: null, on: false };
  async function abreSonido() {
    if (son.ctx) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    son.ctx = new C(); try { son.buffer = await son.ctx.decodeAudioData(bytes(D.pista).buffer); } catch (e) { son.buffer = null; }
  }
  function callar() { if (son.fuente) { try { son.fuente.stop(); } catch (e) { /* ya paró */ } son.fuente = null; } }
  function sonar() {
    callar(); if (!son.on || !son.buffer || !corriendo) return;
    const f = son.ctx.createBufferSource(); f.buffer = son.buffer; f.loop = true; f.loopEnd = Calle.DURA; f.connect(son.ctx.destination); f.start(0, (reloj - Calle.EMPIEZA + Calle.DURA) % Calle.DURA); son.fuente = f;
  }
  async function ponSonido(v) { son.on = v; $('sonido').setAttribute('aria-pressed', v); if (v) { await abreSonido(); if (son.ctx) await son.ctx.resume().catch(() => {}); } sonar(); }
  $('sonido').onclick = () => { memoria.pon('sonido', son.on ? '0' : '1'); ponSonido(!son.on); };
  const quiereSonido = () => memoria.lee('sonido') !== '0';

  /* ---------- vista previa ---------- */
  function medida() {
    const ini = app.classList.contains('inicio'), v = $('vista'), h = v.clientHeight, w = v.clientWidth, c = calle.canvas;
    let W, H; if (ini) { W = Math.max(w, h * 9 / 16); H = W * 16 / 9; c.style.cssText = ''; } else { H = Math.min(h, w * 16 / 9); W = H * 9 / 16; c.style.width = W + 'px'; c.style.height = H + 'px'; }
    const d = Math.min(devicePixelRatio || 1, 2) * (nitida ? 1 : calidad), a = Math.min(720, Math.round(W * d)) & ~1;
    if (c.width !== a) { c.width = a; c.height = Math.round(a * 16 / 9) & ~1; }
  }
  let quieta = 0, nitida = false, calidad = 1, lentos = 0, dtProm = 16;
  function cuadro(ahora) {
    requestAnimationFrame(cuadro);
    const dt = Math.min(100, ahora - antes); antes = ahora; if (!corriendo || est.haciendo || document.hidden) return;
    /* en un teléfono lento, la alfombra terminada se pinta una sola vez, pero con toda la nitidez: así se leen las letras */
    const posa = calidad < 1 && ahora < quieta && reloj > 12; if (posa && nitida) return;
    if (posa !== nitida) { nitida = posa; medida(); if (posa) return calle.pinta(reloj, est.ejemplo); }
    dtProm += (dt - dtProm) * 0.05;
    /* teléfono lento: menos puntos en la vista previa, el video sale igual */
    if (dtProm > 34 && calidad > 0.5 && ++lentos > 25) { calidad *= 0.8; lentos = 0; dtProm = 20; medida(); }
    /* recién cambiado algo, la alfombra terminada se queda quieta un rato antes de que la barran */
    if (!(ahora < quieta && reloj > 12)) { const r = reloj; reloj = (reloj + dt / 1000) % Calle.DURA; if (r < 12 && reloj >= 12) quieta = Math.max(quieta, ahora + 4000); }
    calle.pinta(reloj, est.ejemplo);
  }
  function irA(t) { reloj = t; sonar(); }

  /* ---------- la última foto se queda en el teléfono ----------
     Si se cierra la página o entra una llamada, no hay que empezar otra vez. */
  const almacen = {
    abre() { return new Promise((s, n) => { const p = indexedDB.open('alfombrame', 1); p.onupgradeneeded = () => p.result.createObjectStore('x'); p.onsuccess = () => s(p.result); p.onerror = p.onblocked = n; }); },
    async lee(que = 'ultima') { try { const d = await this.abre(); return await new Promise((s, n) => { const q = d.transaction('x').objectStore('x').get(que); q.onsuccess = () => { d.close(); s(q.result); }; q.onerror = n; }); } catch (e) { return null; } },
    async pon(v, que = 'ultima') { try { const d = await this.abre(), t = d.transaction('x', 'readwrite'); t.objectStore('x').put(v, que); t.oncomplete = () => d.close(); } catch (e) { /* sin memoria */ } },
  };
  let anota, blob = null;
  function recordar() {
    if (est.ejemplo) return; clearTimeout(anota);
    anota = setTimeout(async () => {
      const f = est.foto; if (!blob || blob.de !== f) { const b = await new Promise(s => f.toBlob(s, 'image/jpeg', 0.92)); if (!b || est.foto !== f) return; blob = { de: f, b: await b.arrayBuffer() }; }
      almacen.pon({ foto: blob.b, corte: est.corte, liso: est.liso, gente: est.gente, cosa: est.cosa, combo: est.combo || est.auto, elegido: est.elegido, texto: est.texto, hecho: est.hecho, antes: est.antes, vale: est.vale && est.sello });
    }, 120);
  }
  async function ofrecer() { const u = await almacen.lee(); $('seguir').hidden = !u; }
  $('seguir').onclick = async () => {
    /* si sólo se salió al inicio, todo sigue ahí, también el video ya hecho */
    if (est.foto && !est.ejemplo) { ponSonido(quiereSonido()); app.classList.remove('inicio'); $('portada').hidden = true; $('panel').hidden = false; $('sonido').hidden = false; medida(); entrar(); corriendo = true; return irA(10.9); }
    const u = await almacen.lee(); if (u) { ponSonido(quiereSonido()); abrir(new Blob([u.foto], { type: 'image/jpeg' }), u); } };

  /* ---------- foto → alfombra ---------- */
  function polaroid() {
    const c = Dibujo.lienzo(464, 560), g = c.getContext('2d'), k = est.corte; g.fillStyle = '#F5F2EB'; g.fillRect(0, 0, 464, 560); g.imageSmoothingQuality = 'high';
    g.drawImage(est.foto, k.x, k.y, k.an, k.an * 560 / 464, 0, 0, 464, 560);
    /* una foto de noche se vería como un cuadro negro: se aclara */
    const m = Dibujo.lienzo(8, 8).getContext('2d'); m.drawImage(c, 0, 0, 8, 8); const q = m.getImageData(0, 0, 8, 8).data; let s = 0; for (let i = 0; i < 256; i += 4) s += (q[i] * 0.3 + q[i + 1] * 0.59 + q[i + 2] * 0.11) / 64;
    if (s < 85) { g.globalCompositeOperation = 'screen'; g.globalAlpha = Math.min(1, (85 - s) / 40); const o = Dibujo.lienzo(464, 560); o.getContext('2d').drawImage(c, 0, 0); g.drawImage(o, 0, 0); }
    return c;
  }
  async function tender() {
    await document.fonts.load('40px "Saira Stencil One"', 'A'); if (/[^\x00-\xff]/.test(est.texto)) await document.fonts.load('40px "Black Han Sans"', est.texto);
    const p = Dibujo.plano(est.lect, { combo: est.combo, texto: est.texto }); est.auto = p.combo; calle.poner(p, polaroid()); if (nitida) { nitida = false; medida(); }
    est.vale = false; if (!est.haciendo) $('textoHacer').textContent = T('hacer');
    const [fondo, orilla] = Dibujo.COMBOS[p.combo], claro = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * 0.3 + (n >> 8 & 255) * 0.59 + (n & 255) * 0.11 > 150; };
    const b = claro(orilla) ? (claro(fondo) ? orilla : fondo) : orilla;
    document.documentElement.style.setProperty('--tinte', b); document.documentElement.style.setProperty('--sobre', claro(b) ? '#1B1C1F' : '#fff');
    document.querySelectorAll('#colores button').forEach(e => { e.setAttribute('aria-pressed', e.dataset.c === p.combo); }); recordar();
  }
  /* sin persona ni mascota no hay fondo que quitar: el botón no lo promete */
  const rotulo = () => { $('encuadrar').textContent = T(est.gente || est.cosa ? 'encuadrar' : 'soloEncuadre'); };
  const leyendo = v => { $('espera').hidden = !v; app.classList.toggle('leyendo', v); };
  const respira = () => new Promise(s => requestAnimationFrame(() => setTimeout(s, 20)));
  async function abrir(archivo, u) {
    let img;
    try { img = await createImageBitmap(archivo, { imageOrientation: 'from-image' }); } catch (e) {
      try { const u = URL.createObjectURL(archivo); img = await new Promise((s, n) => { const i = new Image(); i.onload = () => s(i); i.onerror = n; i.src = u; }); } catch (e2) { return avisar(T('noFoto')); }
    }
    const f = Math.min(1, 2200 / Math.max(img.width, img.height)), c = Dibujo.lienzo(Math.max(1, img.width * f | 0), Math.max(1, img.height * f | 0)), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height); if (img.close) img.close();
    app.classList.remove('inicio'); $('portada').hidden = true; $('panel').hidden = false; $('sonido').hidden = false; $('final').hidden = true; $('encuadre').hidden = true; medida(); entrar();
    $('espera').textContent = T('leyendo'); leyendo(true); corriendo = false; callar(); await respira();
    /* después de un video hecho, otra foto es para otra persona: el mensaje empieza vacío */
    if (u) { est.elegido = u.elegido; $('nombre').value = est.texto = u.texto; est.antes = est.antes || u.antes; ideas(); } else if (est.hecho) { if (est.texto) est.antes = est.texto; $('nombre').value = est.texto = ''; ideas(); } est.hecho = !!(u && u.hecho); contar();
    est.foto = c; est.movido = !!u; est.liso = u ? u.liso : undefined; est.ejemplo = false; est.combo = u ? u.combo : est.elegido || null; est.cosa = u ? u.cosa : Objetos.buscar(c); const solo = est.cosa && est.cosa.solo; if (!u && est.cosa) est.liso = solo;
    const a = !u && !est.cosa && Dibujo.acuerdo(c, Objetos.gente(c)), duda = a && a.s > 0.02 && a.sobra > 0.45; if (duda) est.liso = false;
    est.corte = u ? u.corte : Dibujo.encuadre(c, solo || (est.cosa && (est.cosa.cortada || est.cosa.ave)) ? est.cosa : null, est.cosa || duda);
    /* mucha gente en una foto acostada: que salgan todos */
    if (duda && a.sobra < 0.8 && c.width > c.height * 0.85) { const al = c.width * 1.25; est.corte = { an: c.width, al, x: 0, y: (c.height - al) / 2 }; } est.lect = Dibujo.leer(c, est.corte, est.liso, { gente: u ? u.gente : undefined, cosa: est.cosa }); est.gente = est.lect.claro; rotulo(); if (est.liso === undefined) est.liso = est.lect.persona;
    await tender(); if (u && u.vale) { const v = await almacen.lee('video'); if (v && v.sello === u.vale) { est.video = new Blob([v.datos], { type: v.tipo }); est.sello = v.sello; listo(); } }
    leyendo(false); corriendo = true; quieta = performance.now() + 5000; irA(10.9);
  }
  const pedir = () => { ponSonido(quiereSonido()); $('archivo').value = ''; $('archivo').click(); };
  $('elegir').onclick = $('otra').onclick = pedir;
  $('archivo').onchange = e => { const f = e.target.files[0]; if (f) abrir(f); };

  /* al cambiar algo, se muestra la alfombra ya terminada */
  const ver = () => { quieta = performance.now() + 6000; if (reloj < 10.2 || reloj > 12) irA(10.9); };
  $('colores').replaceChildren(...Object.entries(Dibujo.COMBOS).map(([n, c]) => { const b = document.createElement('button'), i = document.createElement('i'); b.dataset.c = n; b.setAttribute('aria-label', n);  /* el color grande es el de la orilla y el nombre, que siempre se ve; el de adentro, el del fondo */ i.style.background = `radial-gradient(circle,${c[2]} 0 16%,${c[0]} 17% 38%,${c[1]} 39%)`; b.append(i); b.onclick = async () => { est.combo = est.elegido = n; await tender(); ver(); }; return b; }));
  function contar() { const n = $('nombre').value.length; $('cuenta').hidden = n < 40; $('cuenta').textContent = n + '/60'; $('cuenta').classList.toggle('lleno', n >= 60); }
  let espera; function cambiaTexto() { contar(); clearTimeout(espera); espera = setTimeout(async () => { const t = $('nombre').value.trim(); if (t === est.texto) return; est.texto = t; est.combo = est.auto; await tender(); ver(); }, 220); }
  $('nombre').oninput = cambiaTexto; $('nombre').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };

  /* ---------- encuadre ---------- */
  const R = $('recorte'), rg = R.getContext('2d'); let k = null, pausa = 0;
  /* grano de viruta: sin él, los colores planos se ven como manchas y engañan */
  let trama; function grano() {
    if (trama) return trama; const c = Dibujo.lienzo(256, 256), g = c.getContext('2d'), r = Dibujo.azar(3);
    for (let i = 0; i < 16000; i++) { const v = r() * 255 | 0; g.strokeStyle = `rgba(${v},${v},${v},.5)`; const x = r() * 256, y = r() * 256, a = r() * 6.3, l = 2 + r() * 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    return (trama = rg.createPattern(c, 'repeat'));
  }
  /* lo que ya se calculó para la vista previa sirve al aceptar */
  let hecha = null; function lectura() { const c = [k.x, k.y, k.an, $('liso').checked].join(); if (!hecha || hecha.c !== c || hecha.f !== est.foto) hecha = { c, f: est.foto, l: Dibujo.leer(est.foto, k, $('liso').checked, est) }; return hecha.l; }
  /* al soltar la foto se ve cómo quedará en aserrín */
  function previa() {
    if ($('encuadre').hidden || dedos.size) return;
    const l = lectura(), p = Dibujo.plano(l, { combo: est.combo || est.auto, texto: '' }), F = Dibujo.FOTO, d = rg.createImageData(F.an, F.al), c = Dibujo.lienzo(F.an, F.al);
    for (let y = 0; y < F.al; y++) for (let x = 0; x < F.an; x++) { const v = p.colores[p.idx[(y + F.y) * Dibujo.AN + x + F.x]], i = (y * F.an + x) * 4; d.data[i] = v[0]; d.data[i + 1] = v[1]; d.data[i + 2] = v[2]; d.data[i + 3] = 255; }
    c.getContext('2d').putImageData(d, 0, 0); rg.drawImage(c, 0, 0, 640, 800);
    rg.globalCompositeOperation = 'overlay'; rg.fillStyle = grano(); rg.fillRect(0, 0, 640, 800); rg.globalCompositeOperation = 'source-over';
  }
  /* el recorte sabe de personas, mascotas y vehículos: si al abrir la foto no vio nada de eso, no se ofrece. No cambia al mover el marco. */
  $('liso').onchange = () => { if (est.cosa && !movido) { k = Dibujo.encuadre(est.foto, $('liso').checked ? est.cosa : null, est.cosa); centrar(); pintaMarco(); } else pintaMarco(); };
  /* alejando del todo entra la foto completa, con el color de la alfombra alrededor */
  const maxAl = () => Math.max(est.foto.height, est.foto.width * 1.25), minAl = () => Math.min(est.foto.height, est.foto.width * 1.25) * 0.16;
  /* con fondo liso la figura se puede poner donde sea; con la foto completa, el marco no se sale */
  const dentroDe = (v, marco, total, ini, fin) => $('liso').checked ?
    /* donde la foto ya cortó la figura, el corte se queda en la orilla de la alfombra: adentro se vería recto, como a regla */
    ini && fin && marco > total ? (total - marco) / 2 : Math.min(fin ? total - marco : total - marco * 0.5, Math.max(ini ? 0 : -marco * 0.5, v)) : (marco > total ? (total - marco) / 2 : Math.min(total - marco, Math.max(0, v)));
  let deQuien = null, bordes, arrastra = false; const orillas = () => { if (deQuien !== est.foto) { deQuien = est.foto; bordes = Dibujo.cortes(est.foto, est.cosa); } return bordes; };
  function fija() { k.al = Math.min(maxAl(), Math.max(minAl(), k.al)); k.an = k.al * 0.8; const o = arrastra ? [] : orillas(); k.x = dentroDe(k.x, k.an, est.foto.width, o[0], o[1]); k.y = dentroDe(k.y, k.al, est.foto.height, o[2], o[3]); }
  function pintaMarco() { fija(); rg.fillStyle = Dibujo.COMBOS[est.auto][0]; rg.fillRect(0, 0, 640, 800); rg.drawImage(est.foto, k.x, k.y, k.an, k.al, 0, 0, 640, 800); $('zoom').value = 1 - Math.log(k.al / minAl()) / Math.log(maxAl() / minAl()); clearTimeout(pausa); pausa = setTimeout(previa, 450); }
  /* el centro elegido se recuerda: alejar y volver a acercar regresa al mismo lugar */
  let centro = null, movido = false, tocado = false; const centrar = () => { centro = [k.x + k.an / 2, k.y + k.al / 2, k.al]; };
  function acerca(al) { movido = tocado = true; arrastra = false; k.al = Math.min(maxAl(), Math.max(minAl(), al)); k.an = k.al * 0.8; 
    /* al alejar, la foto vuelve poco a poco al centro */
    const q = Math.min(1, Math.max(0, (k.al - centro[2]) / Math.max(1, maxAl() - centro[2])));
    k.x = centro[0] + (est.foto.width / 2 - centro[0]) * q - k.an / 2; k.y = centro[1] + (est.foto.height / 2 - centro[1]) * q - k.al / 2; pintaMarco(); }
  $('encuadrar').onclick = () => { arrastra = est.movido; k = { ...est.corte }; movido = est.movido; tocado = false; centrar(); $('liso').checked = est.lect.persona; $('llaveFondo').style.visibility = est.gente || est.cosa ? '' : 'hidden'; $('encuadre').hidden = false; corriendo = false; callar(); pintaMarco(); };
  $('zoom').oninput = e => acerca(minAl() * (maxAl() / minAl()) ** (1 - e.target.value));
  const dedos = new Map();
  $('marco').onpointerdown = e => { dedos.set(e.pointerId, e); $('marco').setPointerCapture(e.pointerId); };
  $('marco').onpointerup = $('marco').onpointercancel = e => { dedos.delete(e.pointerId); clearTimeout(pausa); pausa = setTimeout(previa, 250); };
  $('marco').onpointermove = e => {
    const a = dedos.get(e.pointerId); if (!a) return; const esc = k.an / R.clientWidth;
    if (dedos.size === 1) { movido = tocado = arrastra = true; k.x -= (e.clientX - a.clientX) * esc; k.y -= (e.clientY - a.clientY) * esc; pintaMarco(); centrar(); } else {
      const b = [...dedos.values()].find(d => d.pointerId !== e.pointerId), d0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), d1 = Math.hypot(e.clientX - b.clientX, e.clientY - b.clientY); if (d1 > 8) acerca(k.al * d0 / d1);
    }
    dedos.set(e.pointerId, e);
  };
  $('marco').onwheel = e => { e.preventDefault(); acerca(k.al * (e.deltaY > 0 ? 1.08 : 0.93)); };
  $('bien').onclick = async () => {
    $('encuadre').hidden = true; $('espera').textContent = T('leyendo'); leyendo(true); await respira();
    clearTimeout(pausa); est.corte = k; est.movido = movido; est.liso = $('liso').checked;
    est.lect = lectura(); est.combo = est.auto; await tender(); leyendo(false); corriendo = true; irA(10.9);
  };

  /* ---------- video ---------- */
  let descargas = null; if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { descargas = d; });
  const nombreArchivo = () => 'alfombrame.' + (est.video.type.includes('webm') ? 'webm' : 'mp4');
  $('botonHacer').onclick = async () => {
    if (est.haciendo) return;
    clearTimeout(espera); const t = $('nombre').value.trim(); if (t !== est.texto) { est.texto = t; est.combo = est.auto; await tender(); }
    if (est.vale) return mostrar();
    est.haciendo = { ya: false }; callar(); $('panel').querySelectorAll('button:not(#cancelar),input').forEach(e => { e.disabled = true; }); $('encuadrar').parentNode.hidden = true; $('filaCancelar').hidden = false;
    const c = calle.canvas, avance = v => { $('barra').style.width = v * 100 + '%'; $('textoHacer').textContent = `${T('haciendo')} ${Math.floor(v * 100)}%`; }; avance(0);
    let candado; try { candado = await navigator.wakeLock.request('screen'); } catch (e) { /* no es indispensable */ }
    c.width = est.ancho || 720; c.height = Math.round(c.width * 8 / 9) * 2;
    try {
      est.video = await Video.hacer({ calle, dura: Calle.DURA, aac: bytes(D.pista), son, avance, corte: est.haciendo });
      est.hecho = true; est.sello = Date.now(); listo(); mostrar();
      const s = est.sello, video = est.video; video.arrayBuffer().then(datos => almacen.pon({ sello: s, tipo: video.type, datos }, 'video')).then(recordar).catch(() => {});
    } catch (e) { if (e.name !== 'AbortError') { console.error(e); avisar(T('noVideo')); } }
    if (candado) candado.release().catch(() => {});
    est.haciendo = null; $('barra').style.width = 0; $('textoHacer').textContent = T(est.vale ? 'verVideo' : 'hacer'); $('panel').querySelectorAll('button,input').forEach(e => { e.disabled = false; }); $('encuadrar').parentNode.hidden = false; $('filaCancelar').hidden = true;
    medida(); if (corriendo) irA(10.9);
  };
  /* hay video: queda en el teléfono aunque se cierre la página */
  function listo() {
    const v = $('peli'); if (v.src) URL.revokeObjectURL(v.src); v.src = URL.createObjectURL(est.video);
    const puede = navigator.canShare && navigator.canShare({ files: [new File([est.video], nombreArchivo(), { type: est.video.type })] });
    $('mandar').hidden = !puede; $('guardar').classList.toggle('solo', !puede); est.vale = true; if (!est.haciendo) $('textoHacer').textContent = T('verVideo');
  }
  function mostrar() { const v = $('peli'); $('final').hidden = false; entrar(); corriendo = false; callar(); v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); }
  $('cancelar').onclick = () => { if (est.haciendo) est.haciendo.ya = true; };
  $('mandar').onclick = async () => { try { await navigator.share({ files: [new File([est.video], nombreArchivo(), { type: est.video.type })], text: est.texto || T('frase') }); } catch (e) { if (e.name !== 'AbortError') guardar(); } };
  async function guardar() {
    try {
      if (descargas) await descargas.save({ filename: nombreArchivo(), data: est.video });
      else { const a = document.createElement('a'); a.href = $('peli').src; a.download = nombreArchivo(); document.body.append(a); a.click(); a.remove(); }
      avisar(T('guardado'));
    } catch (e) { /* la persona dijo que no */ }
  }
  $('guardar').onclick = guardar;
  $('editar').onclick = () => { cerrarFinal(); };

  function cerrarFinal() { $('peli').pause(); $('final').hidden = true; corriendo = true; irA(10.9); }
  /* el botón Atrás del teléfono cierra lo que está abierto, no la aplicación */
  let dentro = false;
  function entrar() { if (dentro) return; dentro = true; try { history.pushState(null, ''); } catch (e) { dentro = false; } }
  addEventListener('popstate', () => {
    dentro = false;
    /* mientras se hace el video, Atrás no lo pierde: para eso está Cancelar */
    if (est.haciendo) entrar(); else if (!$('final').hidden) { cerrarFinal(); entrar(); } else if (!$('encuadre').hidden) { if (tocado) $('bien').onclick(); else { $('encuadre').hidden = true; corriendo = true; irA(10.9); } entrar(); } else if (!$('panel').hidden) { $('panel').hidden = true; $('portada').hidden = false; $('sonido').hidden = true; app.classList.add('inicio'); ponSonido(false); medida(); ofrecer(); }
  });

  /* ---------- arranque ---------- */
  async function empezar() {
    traducir(); ofrecer();
    Recorte.cargar(D.modelo, bytes(D.pesos).buffer);
    Objetos.cargar(D.objetos, bytes(D.pesosObjetos).buffer);
    calle = Calle.crear($('calle')); if (!calle) { $('elegir').disabled = true; return avisar(T('noWeb')); }
    $('calle').addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
    medida(); addEventListener('resize', medida); new ResizeObserver(medida).observe($('vista'));
    const i = new Image(); i.src = D.ejemplo; await i.decode();
    const c = Dibujo.lienzo(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0);
    est.foto = c; est.corte = Dibujo.encuadre(c); est.lect = Dibujo.leer(c, est.corte); est.texto = 'Luna'; await tender(); est.texto = '';
    reloj = 9.2; requestAnimationFrame(t => { antes = t; cuadro(t); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) callar(); else sonar(); });
    window.__alfombrame = { est, calle, abrir, irA, pausa: v => { corriendo = !v; } };
  }
  empezar();
})();
