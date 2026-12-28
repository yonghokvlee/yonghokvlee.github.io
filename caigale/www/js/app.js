(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var PRUEBA = document.documentElement.hasAttribute('data-prueba');
  var BASE = 'https://yonghokvlee.github.io/caigale/';
  if (/^http/.test(location.protocol) && !PRUEBA && location.hostname !== 'localhost') BASE = location.origin + location.pathname;
  var ui = $('#app'), D = Datos, E = Enlace, X = Textos;
  var b = null;          /* borrador de la invitación */
  var fotoImg = {};      /* fotos ya abiertas */
  var invitado = null;   /* lo que contesta el invitado */
  var chat = null;       /* solo en la prueba */
  var TIPO_DIS = { cumple: 'numero', xv: 'rosas', bautizo: 'agua', comunion: 'trigo', baby: 'tendedero', boda: 'rosas', aniv: 'rosas', comida: 'mantel', otra: 'serpentina' };
  var ORDEN = {
    cumple: ['numero', 'foto', 'dino', 'futbol', 'rosas', 'picado', 'serpentina', 'disco', 'mantel'], xv: ['rosas', 'foto', 'disco', 'picado'], bautizo: ['agua', 'rosas', 'foto', 'picado'], comunion: ['trigo', 'agua', 'rosas', 'foto'],
    baby: ['tendedero', 'picado', 'serpentina', 'foto'], boda: ['rosas', 'foto', 'picado', 'serpentina'], aniv: ['rosas', 'foto', 'disco', 'picado', 'serpentina'], comida: ['mantel', 'picado', 'serpentina'], otra: ['serpentina', 'picado', 'disco', 'mantel', 'futbol', 'foto']
  };
  var PAISES = [['502', 'Guatemala', 8, 8, 'GT'], ['1', 'USA / Canadá', 10, 10, 'US'], ['52', 'México', 10, 10, 'MX'], ['503', 'El Salvador', 8, 8, 'SV'], ['504', 'Honduras', 8, 8, 'HN'], ['505', 'Nicaragua', 8, 8, 'NI'], ['506', 'Costa Rica', 8, 8, 'CR'], ['507', 'Panamá', 7, 8, 'PA'], ['57', 'Colombia', 10, 10, 'CO'], ['34', 'España', 9, 9, 'ES'], ['82', '대한민국', 9, 11, 'KR'], ['', '+', 8, 15]];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function myong() { return IDIOMA === 'ko' ? '<i>명</i>' : ''; }
  function hoy() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dias(d) { return Math.round((new Date(d + 'T12:00:00') - new Date(hoy() + 'T12:00:00')) / 864e5); }
  function claro(h) { return (parseInt(h.substr(1, 2), 16) * .299 + parseInt(h.substr(3, 2), 16) * .587 + parseInt(h.substr(5, 2), 16) * .114) > 165; }
  function lista(a, i) { var y = i === 'en' ? ' and ' : ' y '; if (i === 'ko' || a.length < 2) return a.join(', '); return a.slice(0, -1).join(', ') + (y === ' y ' && /^h?i(?![ae])/i.test(a[a.length - 1]) ? ' e ' : y) + a[a.length - 1]; }
  function min1(s) { return s.replace(/^([A-ZÁÉÍÓÚÑ])(?=[a-záéíóúñ])/, function (c) { return c.toLowerCase(); }); }
  function gente(a, k, i) { var o = []; if (a) o.push(a === 1 ? t('adulto', 0, i) : t('adultos', { n: a }, i)); if (k) o.push(k === 1 ? t('nino', 0, i) : t('ninos', { n: k }, i)); return o.join(', '); }

  /* ---------- cartel ---------- */
  function textoCartel(f, ejemplo) {
    var i = f.idioma, n = f.nombre || (ejemplo ? t('ej_' + f.tipo, 0, i) : ''), ed = f.tipo === 'cumple' ? f.edad || (ejemplo && !f.nombre ? '7' : '') : '';
    var cu = [X.dia(f.dia, i), X.hora(f.hora, i)].filter(Boolean).join(', ');
    if (!cu && ejemplo) cu = X.dia(ejDia(), i) + ', ' + X.hora('15:00', i);
    return { arriba: f.frase || (f.tipo === 'xv' && f.dis !== 'rosas' ? { es: 'Acompáñenos a los XV años de', en: 'Join us for the quinceañera of', ko: '열다섯 살 잔치에 초대합니다' }[i] : t('f_' + f.tipo, 0, i)), nombre: n, edad: ed, edadTxt: ed ? t('cumple_n', { n: ed }, i) : '', grande: f.tipo === 'xv' ? 'XV' : '', cuando: cu, lugar: f.lugar || (ejemplo ? t('ej_lugar', 0, i) : ''), misa: f.misa ? t('misa', 0, i) + ': ' + f.misa : '', fy: f.fy, pideFoto: ejemplo && f === b && f.dis === 'foto' && !D.foto(f.id) ? t('pon_foto') : '' };
  }
  function ejDia() { var d = new Date(); d.setDate(d.getDate() + 14 + (6 - d.getDay() + 7) % 7); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function abreFoto(f, listo) {
    if (f.dis !== 'foto' || f.sinFoto) return null; var k = f.id, s = D.foto(k); if (!s) return null;
    if (fotoImg[k] && fotoImg[k].src === s) return fotoImg[k].complete ? fotoImg[k] : null;
    var im = new Image(); im.onload = function () { if (listo) listo(); }; im.src = s; fotoImg[k] = im; return im.complete && im.naturalWidth ? im : null;
  }
  function cartel(c, f, ejemplo, ancho) {
    if (!c) return; var d = textoCartel(f, ejemplo), w = ancho || Math.min(1080, Math.round((c.clientWidth || 320) * Math.min(2.5, window.devicePixelRatio || 1)));
    var img = abreFoto(f, function () { cartel(c, f, ejemplo, ancho); });
    Carteles.pintar(c, d, f.dis, f.v, w, img);
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', [d.arriba, d.grande, d.nombre, d.edadTxt, d.cuando, d.lugar].filter(Boolean).join('. '));
  }
  var turno = 0;
  function pintaTodo() {
    var mio = ++turno, cs = $$('canvas[data-c]').map(function (c) { return [c, porClave(c.getAttribute('data-c')), c.hasAttribute('data-ej')]; }).filter(function (x) { return x[1]; });
    var txt = cs.map(function (x) { var d = textoCartel(x[1], x[2]); return d.arriba + d.nombre + d.cuando + d.lugar + d.misa; }).join('');
    function va() { var i = 0; (function uno() { if (mio !== turno || i >= cs.length) return; var x = cs[i++]; cartel(x[0], x[1], x[2]); if (i < cs.length) setTimeout(uno, 0); })(); }
    if (pintaTodo.listas !== txt) { Carteles.letras(txt).then(function () { pintaTodo.listas = txt; va(); }); } else va();
  }
  var claves = {};
  function porClave(k) { return claves[k]; }
  function lien(k, f, ej, extra) { claves[k] = f; return '<canvas data-c="' + k + '"' + (ej ? ' data-ej' : '') + ' width="8" height="10" ' + (extra || '') + '></canvas>'; }
  function pone(f) { var c = Carteles.tono(f.dis, f.v); return 'style="--tono:' + c + ';--sobre:' + (claro(c) ? '#1f1720' : '#fff') + '"'; }

  /* ---------- navegación ---------- */
  var pila = [], ruta = { p: 'inicio' };
  /* El historial del navegador tiene siempre un paso por pantalla y uno más por cada hoja
     abierta, así el botón de atrás del teléfono hace lo mismo que la flecha. */
  var hn = 0, espera = 0;
  try { hn = (history.state || {}).n || 0; } catch (_) {}
  function cuadra() {
    if (espera) return; var q = pila.length + ($('.hoja') ? 1 : 0);
    try {
      if (q < hn) { var d = q - hn; hn = q; espera = setTimeout(function () { espera = 0; cuadra(); }, 600); history.go(d); }
      else while (hn < q) { hn++; history.pushState({ n: hn }, ''); }
    } catch (_) { espera = 0; }
  }
  window.addEventListener('popstate', function (e) {
    var n = (e.state || {}).n || 0; if (espera) { clearTimeout(espera); espera = 0; hn = n; cuadra(); return; }
    var antes = hn; hn = n; if (n < antes) atras(); cuadra();
  });
  function ir(p, d) { callaAviso(); guardaScroll(); pila.push(ruta); ruta = Object.assign({ p: p }, d); pinta(); }
  function guardaScroll() { ruta.y = window.scrollY; }
  function sinGuardar() { if (!b || !b._ed || !/^(crear|traer)$/.test(ruta.p)) return false; var v = D.una(b.id); return !!v && ['nombre', 'edad', 'dia', 'hora', 'lugar', 'misa', 'ropa', 'nota', 'frase', 'antes', 'mapa', 'idioma', 'dis', 'v', 'cosas'].some(function (k) { return JSON.stringify(v[k] || '') !== JSON.stringify(b[k] || ''); }); }
  function atras() {
    if ($('.hoja')) { cierra(); return; } if (!pila.length) return;
    if (sinGuardar() && pila[pila.length - 1].p === 'fiesta') { hoja(t('cambios'), '<button class="grande" data-a="ed-si">' + t('guardar') + '</button><button class="grande claro" data-a="ed-no">' + t('cambios_no') + '</button>'); return; }
    ruta = pila.pop(); if (/^(fiesta|inicio)$/.test(ruta.p)) { if (b && b._ed) D.borrador(null); if (ruta.p === 'fiesta') b = null; else if (b && !b._ed && (b.nombre || b.lugar || b.dia)) { clearTimeout(esp); D.borrador({ b: b, fuera: 1 }); } } pinta(); window.scrollTo(0, ruta.y || 0);
  }
  function vuelve() { atras(); cuadra(); }
  window.caigaleAtras = function () { if ($('.hoja') || pila.length) { vuelve(); return true; } return false; };
  function inicio() { callaAviso(); D.borrador(null); pila = []; ruta = { p: 'inicio' }; b = null; pinta(); window.scrollTo(0, 0); }

  var V = {};
  function pinta() {
    claves = {}; clearTimeout(anima); document.documentElement.lang = ruta.p === 'invitado' ? (invitado && invitado.idi) || IDIOMA : IDIOMA;
    ui.className = 'v-' + ruta.p; ui.innerHTML = V[ruta.p](); window.scrollTo(0, 0); pintaTodo(); lugarAviso(); if (D2[ruta.p]) D2[ruta.p](); cuadra(); try { sessionStorage.setItem('caigale.en', ruta.p === 'fiesta' ? ruta.id : ''); } catch (_) {}
  }
  function barra(tit, der) { return '<header class="barra"><button data-a="vuelve" class="redondo" aria-label="' + t('atras') + '">' + icono('atras') + '</button><h1>' + tit + '</h1>' + (der || '') + '</header>'; }
  function idiomas() { return '<div class="idiomas" role="group" aria-label="' + t('idioma') + '">' + [['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(function (l) { return '<button data-a="idioma" data-v="' + l[0] + '" lang="' + l[0] + '"' + (IDIOMA === l[0] ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' + l[1] + '</button>'; }).join('') + '</div>'; }

  /* ---------- inicio ---------- */
  var anima = 0;
  function ejemplo() { return { id: 'ej', tipo: 'cumple', dis: 'numero', v: 0, idioma: IDIOMA, nombre: t('ej_cumple'), edad: '7', dia: ejDia(), hora: '15:00', lugar: t('ej_lugar'), inv: [], cosas: [] }; }
  var EJ = {
    es: [['Tía Rosa', 'Sí vamos, somos 4', 4], ['Luis', '¡Sí voy! Llevo el hielo', 1], ['Familia Paz', 'Ahí llegamos los 5', 5]],
    en: [['Aunt Rose', 'We’re in, 4 of us', 4], ['Luis', 'I’m in! Bringing ice', 1], ['The Paz family', 'All 5 of us, yes', 5]],
    ko: [['로사 이모', '갈게요, 네 명이에요', 4], ['루이스', '갈게요! 얼음 가져갈게요', 1], ['파스네 가족', '다섯 명 모두 가요', 5]]
  };
  function recu() { return borradas.length ? '<p><button class="liga" data-a="rec-fiesta">' + t('devuelve', { x: esc(nombreF(borradas[borradas.length - 1].f)) }) + '</button></p>' : ''; }
  V.inicio = function () {
    var fs = D.todo().fiestas;
    if (!fs.length) {
      return '<main class="portada"><div class="cima"><b class="marca">Cáigale</b>' + idiomas() + '</div><h1>' + t('lema') + '</h1>' +
        '<div class="escena" aria-hidden="true"><div class="papel">' + lien('ej', ejemplo()) + '</div><div class="burbujas">' + EJ[IDIOMA].map(function (e, i) { return '<p class="burb b' + i + '"><b>' + e[0] + '</b>' + e[1] + '</p>'; }).join('') + '</div>' +
        '<p class="total"><b><span id="total">10</span>' + myong() + '</b><span>' + t('ej_vienen') + '</span></p></div>' +
        '<div class="pie"><button class="grande" data-a="nueva">' + t('empezar') + '</button>' + (recu() || '<p>' + t('gratis') + ' <button class="liga" data-a="priv">' + t('priv') + '</button></p>') + '</div></main>';
    }
    var h = hoy(), ord = fs.slice().sort(function (a, b) { return a.dia + a.hora < b.dia + b.hora ? -1 : 1; }), fut = ord.filter(function (f) { return f.dia >= h; }), pas = ord.filter(function (f) { return f.dia < h; }).reverse();
    function fila(f) { var c = D.cuenta(f), d = dias(f.dia); return '<li><button data-a="fiesta" data-id="' + f.id + '">' + lien(f.id, f) + '<span class="info"><b>' + esc(nombreF(f)) + '</b><span>' + X.dia(f.dia, IDIOMA) + '</span><span class="cuando">' + (d < 0 ? t('paso') : d === 0 ? t('hoy') : d === 1 ? t('manana') : t('faltan_d', { n: d })) + '</span>' + ((f.rev || []).length ? '<span class="prev">' + t(f.rev.length === 1 ? 'fp1' : 'fp', { n: f.rev.length }) + '</span>' : '') + '</span><span class="n"><b>' + c.n + myong() + '</b>' + t('ej_vienen') + '</span></button></li>'; }
    return '<main class="casa"><div class="cima"><b class="marca">Cáigale</b></div><h1>' + t('mis') + '</h1><ul class="fiestas">' + fut.map(fila).join('') + '</ul>' + (pas.length ? '<h2>' + t('pasadas') + '</h2><ul class="fiestas pasadas">' + pas.map(fila).join('') + '</ul>' : '') +
      recu() + '<div class="fin">' + idiomas() + '<button class="liga" data-a="priv">' + t('priv') + '</button></div></main><div class="abajo"><button class="grande" data-a="nueva">' + icono('mas') + t('nueva') + '</button></div>';
  };
  var D2 = {
    crear: function () { var x = $('.tira [aria-pressed=true]'), c = $('.tira'); if (x) c.scrollLeft = x.offsetLeft - c.clientWidth / 2 + 36; },
    chat: function () { var x = $('.entra'); if (x) setTimeout(function () { x.scrollIntoView({ block: 'end' }); window.scrollBy(0, 60); }, 60); },
    inicio: function () {
      var n = $('#total'); if (!n || D2.visto || matchMedia('(prefers-reduced-motion:reduce)').matches) return; D2.visto = 1;
      var bs = $$('.burb'), s = 0, i = 0, e = EJ[IDIOMA]; bs.forEach(function (x) { x.classList.add('espera'); }); n.textContent = '0';
      (function paso() { anima = setTimeout(function () { if (!bs[i]) return; bs[i].classList.remove('espera'); s += e[i][2]; n.textContent = s; var q = n.parentNode.parentNode; q.classList.remove('salta'); void n.offsetWidth; q.classList.add('salta'); if (++i < bs.length) paso(); }, i ? 850 : 700); })();
    }
  };
  function nombreF(f, i) { i = i || IDIOMA; if (f.tipo === 'comida' || f.tipo === 'otra') return f.nombre; if (f.tipo === 'xv') return i === 'ko' ? f.nombre + ' 열다섯 살 잔치' : i === 'en' ? f.nombre + '’s quinceañera' : 'XV años de ' + f.nombre; var n = t('t_' + f.tipo, 0, i); return i === 'es' ? n + ' de ' + f.nombre : i === 'en' ? f.nombre + (/s$/.test(f.nombre) ? '’ ' : '’s ') + n.toLowerCase() : f.nombre + ' ' + n; }

  /* ---------- crear ---------- */
  V.tipos = function () {
    return barra(t('que')) + '<main class="tipos">' + ['cumple', 'xv', 'bautizo', 'comunion', 'baby', 'boda', 'aniv', 'comida', 'otra'].map(function (k) { var f = { id: 't', tipo: k, dis: TIPO_DIS[k], v: { boda: 1, aniv: 2 }[k] || 0, idioma: IDIOMA, edad: k === 'cumple' ? '7' : '' }; return '<button data-a="tipo" data-v="' + k + '">' + lien('t' + k, f, 1) + '<span>' + t('t_' + k) + '</span></button>'; }).join('') + '</main>';
  };
  function campo(id, et, inp, op) { return '<div class="campo" id="c-' + id + '"><label for="' + id + '">' + et + (op ? ' <small>' + t('opcional') + '</small>' : '') + '</label>' + inp + '<p class="mal" id="m-' + id + '" hidden></p></div>'; }
  function entra(id, extra) { return '<input id="' + id + '" data-f="' + id + '" value="' + esc(b[id]) + '" ' + (extra || '') + '>'; }
  V.crear = function () {
    var et = b.tipo === 'cumple' ? 'l_nombre' : b.tipo === 'baby' ? 'l_baby' : b.tipo === 'boda' ? 'l_boda' : b.tipo === 'aniv' ? 'l_aniv' : (b.tipo === 'comida' || b.tipo === 'otra') ? 'l_comida' : 'l_festejado';
    var formal = /^(xv|bautizo|comunion|boda)$/.test(b.tipo), det = b.nota || b.ropa || b.antes || b.mapa || b.frase || ruta.det;
    return barra(t('t_' + b.tipo), '<div class="chiquita" data-a="ver-grande" aria-hidden="true">' + lien('b2', b, 1) + '</div>') + '<main class="crear"><div class="vista"' + (b.dis === 'foto' ? ' data-a="abre-foto"' : ' data-a="ir-datos"') + '>' + lien('b', b, 1) + '</div><div class="forma">' +
      '<div class="tira" role="group" aria-label="' + t('diseno') + '">' + ORDEN[b.tipo].map(function (d) { return '<button data-a="dis" data-v="' + d + '" aria-pressed="' + (b.dis === d) + '">' + lien('d-' + d, Object.assign({}, b, { id: 'x', dis: d, v: b.tipo === 'boda' && d === 'rosas' ? 1 : 0, nombre: '', lugar: '', dia: '', hora: '', frase: '', edad: b.tipo === 'cumple' ? '7' : '' }), 1) + '<span>' + t('d_' + d) + '</span></button>'; }).join('') + '</div><div id="disenos">' + disenos() + '</div>' +
      '<div class="' + (b.tipo === 'cumple' ? 'dos edad' : '') + '">' + campo('nombre', t(et), entra('nombre', 'maxlength="80" autocomplete="off" placeholder="' + t('ej_' + b.tipo) + '"')) + (b.tipo === 'cumple' ? campo('edad', t('l_edad'), entra('edad', 'inputmode="numeric" maxlength="3" autocomplete="off" placeholder="7"')) : '') + '</div>' +
      '<div class="dos fh">' + campo('dia', t('l_dia'), entra('dia', 'type="date" min="' + hoy() + '"')) + campo('hora', t(formal ? 'l_hora2' : 'l_hora'), entra('hora', 'type="time"')) + '</div>' +
      campo('lugar', t(formal ? 'l_lugar2' : 'l_lugar'), entra('lugar', 'maxlength="120" list="lugares" autocomplete="off" placeholder="' + t('ej_lugar') + '"')) +
      (formal ? campo('misa', t('l_misa'), entra('misa', 'maxlength="120" autocomplete="off" placeholder="' + t('ej_misa') + '"'), 1) : '') +
      (det ? (formal ? campo('ropa', t('l_ropa'), entra('ropa', 'maxlength="60" placeholder="' + t('ej_ropa') + '"'), 1) : '') + campo('nota', t('l_nota'), '<textarea id="nota" data-f="nota" rows="3" maxlength="200" placeholder="' + t(formal ? 'ej_nota2' : 'ej_nota') + '">' + esc(b.nota) + '</textarea>', 1) + campo('frase', t('l_frase'), entra('frase', 'maxlength="80" placeholder="' + esc(textoCartel(Object.assign({}, b, { frase: '' })).arriba) + '"'), 1) + campo('antes', t('l_antes'), entra('antes', 'type="date" min="' + hoy() + '"'), 1) + campo('mapa', t('l_mapa'), entra('mapa', 'inputmode="url" maxlength="200" placeholder="https://"'), 1) +
        campo('idioma', t('l_idioma'), '<select id="idioma" data-f="idioma">' + [['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(function (l) { return '<option value="' + l[0] + '"' + (b.idioma === l[0] ? ' selected' : '') + '>' + l[1] + '</option>'; }).join('') + '</select>') : '<button class="liga mas" data-a="detalles">' + t('mas_det') + '</button>') +
      (b._ed ? '<button class="fila" data-a="ed-cosas"><span>' + t('cosas_ed') + '<small>' + (b.pide && b.cosas.length ? esc(lista(b.cosas.map(function (c) { return tc(c.n); }), IDIOMA)) : t('nada')) + '</small></span>' + icono('flecha') + '</button>' : '') +
      '<datalist id="lugares">' + D.todo().fiestas.map(function (f) { return f.lugar; }).filter(function (x, i, l) { return x && l.indexOf(x) === i; }).map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>' +
      '</div></main><div class="abajo"><button class="grande" data-a="crear-ok">' + t(b._ed ? 'guardar' : 'seguir') + '</button></div>';
  };
  function disenos() {
    return '<div class="colores" role="group" aria-label="' + t('color') + '">' + [0, 1, 2].map(function (v) { var m = Carteles.muestra(b.dis, v); return '<button data-a="col" data-v="' + v + '" aria-pressed="' + (b.v === v) + '" aria-label="' + t('color') + ' ' + (v + 1) + '"><i style="background:linear-gradient(135deg,' + m[0] + ' 50%,' + m[1] + ' 50%)"></i></button>'; }).join('') +
      (b.dis === 'foto' ? '<label class="chico" for="arch">' + icono('foto') + t(D.foto(b.id) ? 'cambia_foto' : 'pon_foto') + '</label><input type="file" id="arch" accept="image/*" class="oculto">' : '') + '</div>' +
      (b.dis === 'foto' ? (D.foto(b.id) ? '<div class="mueve"><button class="chico" data-a="fy" data-v="-1">' + t('foto_sube') + '</button><button class="chico" data-a="fy" data-v="1">' + t('foto_baja') + '</button></div>' : '') + '<p class="nota">' + t('foto_nota') + '</p>' : '');
  }
  /* El aviso se borra pero deja su lugar: así el dedo no cae en otra casilla. */
  function apaga(m) { if (m && !m.hidden) m.style.visibility = 'hidden'; }
  function valida() {
    var m = {}; b.nombre = E.limpio(b.nombre, 80); b.lugar = E.limpio(b.lugar, 120);
    if (!b.nombre) m.nombre = 'falta_nombre'; if (!b.dia) m.dia = 'falta_dia'; else if (b.dia < hoy() && !(b._ed && b.dia === b._diaAntes)) m.dia = 'dia_paso'; if (!b.hora) m.hora = 'falta_hora'; else if (b.dia === hoy() && !m.dia && !(b._ed && b.dia === b._diaAntes) && b.hora < ('0' + new Date().getHours()).slice(-2) + ':' + ('0' + new Date().getMinutes()).slice(-2)) m.hora = 'hora_paso'; if (!b.lugar) m.lugar = 'falta_lugar';
    if (b.antes && b.dia && b.antes > b.dia) m.antes = 'antes_mal';
    if (b.mapa && !/^https:\/\/\S+$/i.test(b.mapa.trim())) m.mapa = 'mapa_mal';
    $$('.mal').forEach(function (x) { x.hidden = true; }); $$('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
    var k = Object.keys(m); k.forEach(function (i) { var p = $('#m-' + i); if (p) { p.textContent = t(m[i]); p.hidden = false; p.style.visibility = ''; $('#' + i).setAttribute('aria-invalid', 'true'); } });
    if (k[0]) { var c = $('#c-' + k[0]); if (c) { c.scrollIntoView({ block: 'start' }); if (!/dia|hora/.test(k[0])) $('#' + k[0]).focus({ preventScroll: true }); } return false; }
    return true;
  }
  V.traer = function () {
    var i = X.I[b.idioma], sug = X.COSAS[b.tipo].map(function (c) { return c[i]; }), propias = (b._prop || []).concat(b.cosas.map(function (c) { return c.n; })).filter(function (n, k, l) { return sug.indexOf(n) < 0 && l.indexOf(n) === k; });
    return barra(t('traer')) + '<main class="traer"><p class="lead">' + t(b.cosas.length ? 'traer_n2' : 'traer_n') + '</p><ul class="cosas">' + sug.concat(propias).map(function (n) {
      var c = b.cosas.filter(function (x) { return x.n === n; })[0];
      return '<li class="' + (c ? 'on' : '') + '"><button class="que" data-a="cosa" data-v="' + esc(n) + '" aria-pressed="' + !!c + '"><i>' + icono('check') + '</i><span>' + esc(tc(n)) + '</span></button>' + (c ? contador('cc', n, c.c, t(c.c === 1 ? 'pers_1' : 'pers_n')) : '') + '</li>';
    }).join('') + '</ul><form class="enlinea" data-s="otra"><label class="oculto" for="otra">' + t('otra_cosa') + '</label><input id="otra" maxlength="60" autocomplete="off" placeholder="' + t('ej_cosa') + '"><button class="chico">' + t('agregar') + '</button></form></main>' +
      '<div class="abajo">' + (b.cosas.length ? '<button class="grande" data-a="traer-si">' + t(b._ed ? 'guardar' : 'si_traer') + '</button>' : '<button class="grande" data-a="traer-no">' + t('nada') + '</button>') + '</div>';
  };
  function contador(a, v, n, et, min, cas, max) { return '<span class="cont"><button type="button" data-a="' + a + '" data-v="' + esc(v) + '" data-d="-1"' + (n <= (min == null ? 1 : min) ? ' disabled' : '') + ' aria-label="' + t('menos') + '">' + icono('menos') + '</button>' + (cas ? '<input class="num" inputmode="numeric" maxlength="6" data-num="' + a + '" data-v="' + esc(v) + '" id="num-' + a + '-' + esc(v) + '" aria-label="' + (cas === true ? t('cuantos') : cas) + '" value="' + n + '">' : '<output aria-live="polite">' + n + (et ? '<small> ' + et + '</small>' : '') + '</output>') + '<button type="button" data-a="' + a + '" data-v="' + esc(v) + '" data-d="1"' + (max != null && n >= max ? ' disabled' : '') + ' aria-label="' + t('mas') + '">' + icono('mas') + '</button></span>'; }

  /* ---------- mandar ---------- */
  function corto(u) { return esc(u.replace('https://', '').slice(0, 34)) + '…'; }
  function enlaceDe(f) { return BASE + '#i=' + E.invitacion(faltantes(f)); }
  /* Lo que ya tiene quien lo traiga no se vuelve a pedir en las invitaciones que faltan mandar. */
  function faltantes(f) { if (!f.pide) return f; var q = D.cosas(f).filter(function (x) { return x.pedida && x.c <= x.quien.length; }).map(function (x) { return x.n; }), o = Object.assign({}, f); o.cosas = f.cosas.filter(function (c) { return q.indexOf(c.n) < 0; }); o.pide = o.cosas.length > 0; return o; }
  /* Quien ya mandó un mensaje que falta revisar no está "sin responder". */
  function enRev(f, p) { return (f.rev || []).some(function (r) { return r.n && (r.pid ? r.pid === p.id : r.pid === 0 ? false : D.parecido(p.n, r.n)); }); }
  function callados(f) { return f.inv.filter(function (p) { return p.r === '?' && !enRev(f, p); }); }
  function salio(f) { if (f.antesDe) { f.antesDe = null; f.inv.forEach(function (p) { delete p.nv; }); guarda(); } }
  function mensaje(f) { return textoMsg(f) + '\n' + enlaceDe(f); }
  function i_(f) { return f.idioma; }
  function titulo(f) { var d = textoCartel(f); return f.idioma === 'ko' || (f.tipo === 'otra' && !f.frase && f.idioma !== 'es') ? d.arriba + (d.nombre ? ': ' + d.nombre : '') : [d.arriba, d.grande && f.dis === 'rosas' ? (i_(f) === 'es' ? 'XV años ·' : 'quinceañera ·') : '', d.nombre].filter(Boolean).join(' ').replace(/^(¡Nos casamos!|We’re getting married) /, '$1 · '); }
  function queCambio(f) { var q = f.que || [], i = f.idioma; if (!q.length) return t('msg_cambio', 0, i); return t(q.length > 1 ? 'cambio2' : 'cambio1', { x: lista(q.map(function (k) { return t('c_' + k, 0, i); }), i) }, i).replace(/^./, function (c) { return c.toUpperCase(); }).replace(/(날짜|장소)이 /, '$1가 '); }
  function textoMsg(f) {
    var i = f.idioma, d = textoCartel(f);
    return (f.cambio ? queCambio(f) + '\n' : '') + titulo(f) + (d.edadTxt ? ', ' + t(+f.edad === 1 ? 'edad_1' : 'edad_m', { n: f.edad }, i) : '') + '\n' + (d.misa ? d.misa + '\n' : '') + d.cuando + '\n' + d.lugar + (f.ropa ? '\n' + t('l_ropa', 0, i) + ': ' + f.ropa : '') + (E.limpio(f.nota, 200) ? '\n' + E.limpio(f.nota, 200) : '') + '\n\n' + t(f.cambio ? f.suave ? 'msg3' : 'msg2' : 'msg', 0, i);
  }
  V.mandar = function () {
    var f = D.una(ruta.id), d = D.todo(), p = f.tel ? paisDe(f.tel) : [d.pais, d.tel];
    return barra(t('mandar')) + '<main class="mandar"><div class="mensaje"><div>' + lien('m', f) + '</div><p>' + esc(textoMsg(f)).replace(/\n+/g, '<br>') + ' <span>' + corto(enlaceDe(f)) + '</span></p></div>' +
      '<fieldset class="campo" id="c-tel"><legend>' + t('a_donde') + '</legend><div class="tel"><select id="pais" aria-label="' + t('pais') + '">' + PAISES.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === p[0] ? ' selected' : '') + '>' + (x[0] ? '+' + x[0] : '+ …') + '</option>'; }).join('') + '</select><input id="tel" type="tel" inputmode="tel" autocomplete="tel-national" aria-label="WhatsApp" placeholder="5555 1234" value="' + esc(p[1]) + '"></div><p class="mal" id="m-tel" hidden></p><p class="nota">' + t('tel_nota') + '</p></fieldset>' +
      '<div class="otros"><button class="chico" data-a="ver-inv">' + icono('ojo') + t('ver_inv') + '</button><button class="chico" data-a="bajar">' + icono('bajar') + t('bajar') + '</button><button class="chico" data-a="copia-msg">' + icono('copiar') + t('copiar_t') + '</button></div></main>' +
      '<div class="abajo"><button class="grande" data-a="mandar-wa">' + icono('enviar') + t('por_wa') + '</button></div>';
  };
  function paisDe(tel) { var o = PAISES.filter(function (p) { return p[0] && tel.indexOf(p[0]) === 0; }).sort(function (a, b) { return b[0].length - a[0].length; }).filter(function (p) { var l = tel.length - p[0].length; return l >= p[2] && l <= p[3]; })[0]; return o ? [o[0], tel.slice(o[0].length)] : ['', tel]; }
  function tomaTel(f) {
    var pa = $('#pais').value, p = PAISES.filter(function (x) { return x[0] === pa; })[0], n = $('#tel').value.replace(/\D/g, '');
    if (pa && n.indexOf(pa) === 0 && n.length > p[3]) n = n.slice(pa.length);
    if (pa === '82') n = n.replace(/^0/, '');
    var ok = n.length >= p[2] && n.length <= p[3], m = $('#m-tel'); m.hidden = ok; m.textContent = t(n ? 'tel_mal' : 'tel_falta'); $('#tel')[ok ? 'removeAttribute' : 'setAttribute']('aria-invalid', 'true');
    if (!ok) { $('#c-tel').scrollIntoView({ block: 'center' }); $('#tel').focus({ preventScroll: true }); return false; }
    f.tel = pa + n; var d = D.todo(); d.tel = n; d.pais = pa; f.mandada = true; guarda(); salio(f); return true;
  }
  var bien = true;
  function guarda() { bien = D.guarda(); if (!bien) aviso(t('no_guarda')); return bien; }
  function exito(s) { aviso(bien ? s : t('no_guarda')); }
  function imagen(f) {
    var c = document.createElement('canvas'), d = textoCartel(f);
    return Carteles.letras(d.arriba + d.nombre + d.lugar + d.cuando + d.misa).then(function () {
      return new Promise(function (r) { var s = f.dis === 'foto' && D.foto(f.id); if (!s) return r(null); var i = new Image(); i.onload = function () { r(i); }; i.onerror = function () { r(null); }; i.src = s; });
    }).then(function (im) { Carteles.pintar(c, d, f.dis, f.v, 1080, im); return c.toDataURL('image/jpeg', .9); });
  }
  function archivo(u, n) { var x = atob(u.split(',')[1]), a = new Uint8Array(x.length); for (var i = 0; i < a.length; i++) a[i] = x.charCodeAt(i); return new File([a], n, { type: 'image/jpeg' }); }
  function abre(u) { var a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
  function wa(tel, txt) { return 'https://wa.me/' + (tel || '') + '?text=' + encodeURIComponent(txt); }
  function mandaTexto(txt) {
    if (PRUEBA) { copia(txt); setTimeout(function () { aviso(t('demo_wa')); }, 60); return; }
    abre(wa('', txt));
  }
  function mandaInvitacion(f) {
    if (PRUEBA) { chat = { f: f.id, r: null }; pila = [{ p: 'inicio' }, { p: 'fiesta', id: f.id }]; ruta = { p: 'chat', id: f.id }; pinta(); return; }
    imagen(f).then(function (u) {
      var a = null; try { a = archivo(u, 'invitacion.jpg'); } catch (_) {}
      if (window.caigaleComparte) return window.caigaleComparte(u, mensaje(f));
      if (a && navigator.canShare && navigator.canShare({ files: [a] })) return navigator.share({ files: [a], text: mensaje(f) }).catch(function (e) { if (e && e.name !== 'AbortError') abre(wa('', mensaje(f))); });
      abre(wa('', mensaje(f)));
    }).then(function () { if (ruta.p === 'mandar') aFiesta(f.id); });
  }
  function aFiesta(id) { pila = [{ p: 'inicio' }]; ruta = { p: 'fiesta', id: id }; b = null; pinta(); }
  function copia(txt) {
    function ok() { aviso(t('copiado')); } function no() { aviso(t('no_copia')); }
    function viejo() { var a = document.createElement('textarea'); a.value = txt; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); var r = false; try { r = document.execCommand('copy'); } catch (_) {} a.remove(); r ? ok() : no(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, viejo); else viejo();
  }

  /* ---------- fiesta ---------- */
  V.fiesta = function () {
    var f = D.una(ruta.id); if (!f) { return V.inicio(); }
    var c = D.cuenta(f), d = dias(f.dia), co = D.cosas(f), nada = !f.inv.length; c.g.rv = c.g['?'].filter(function (p) { return enRev(f, p); }); c.g['?'] = callados(f);
    var llega = d === 0 || d === -1, vj = c.g.si.filter(function (p) { return p.viejo; }).reduce(function (s, p) { return s + p.a + p.k; }, 0), ya = c.g.si.filter(function (p) { return p.ya; }).reduce(function (s, p) { return s + p.a + p.k; }, 0);
    function grupo(k, et) { var g = c.g[k].slice().sort(function (a, b) { return a.n.localeCompare(b.n, IDIOMA); }); if (!g.length) return ''; return '<section class="grupo"><h2>' + t(et) + (k === 'si' ? '' : ' <span>' + (k === 'tal' ? c.tal : g.length) + (IDIOMA === 'ko' ? '명' : '') + '</span>') + '</h2>' + (k === 'si' && llega ? '<p class="nota">' + t('llegada') + '</p>' : '') + '<ul class="gente">' + g.map(function (p) { var s = [p.viejo ? t('reconf') : '',  /si|tal/.test(k) && p.a + p.k > 1 && !p.u ? gente(p.a, p.k) : k === 'si' && p.u && c.k ? t('k_falta') : '', p.t && p.t.length && /si|tal/.test(k) ? t('trae', { x: lista(p.t.map(tcm()), IDIOMA) }) : ''].filter(Boolean).join(' · '); return '<li data-n="' + esc(Leer.llano(p.n)) + '">' + (/si|tal/.test(k) && llega ? '<button class="ya" data-a="ya" data-id="' + p.id + '" aria-pressed="' + !!p.ya + '" aria-label="' + esc(t('llego', { x: p.n })) + '"><i>' + icono('check') + '</i></button>' : '') + '<button data-a="persona" data-id="' + p.id + '"><span><b>' + esc(p.n) + '</b>' + (s ? '<span>' + esc(s) + '</span>' : '') + (p.nota ? '<q>' + esc(p.nota) + '</q>' : '') + '</span>' + (k === 'si' || k === 'tal' ? '<em>' + Math.max(1, p.a + p.k) + '</em>' : icono('flecha')) + '</button></li>'; }).join('') + '</ul></section>'; }
    return '<div class="tope" ' + pone(f) + '><header class="barra"><button data-a="casa" class="redondo" aria-label="' + t('inicio') + '">' + icono('atras') + '</button><span></span><button class="redondo" data-a="editar" aria-label="' + t('editar') + '">' + icono('lapiz') + '</button></header>' +
      '<div class="res"><div><h1>' + esc(nombreF(f)) + '</h1><p>' + X.dia(f.dia, IDIOMA) + ', ' + X.hora(f.hora, IDIOMA) + '<br>' + (d < 0 ? t('paso') : d === 0 ? t('hoy') : d === 1 ? t('manana') : t('faltan_d', { n: d })) + '</p></div><button data-a="a-mandar" aria-label="' + t('mandar') + '">' + lien('f', f) + '</button></div>' +
      '<p class="cuantos' + (c.n > 999 ? ' muchos' : '') + (c.n > 99 ? ' ancho' : '') + '"><b>' + c.n + myong() + '</b><span>' + t(c.n === 1 ? 'personas_1' : 'personas') + (c.n ? '<small>' + (c.k ? c.u ? (c.a ? gente(c.a, c.k) : gente(0, c.k)) + ', ' + t('u_n', { n: c.u }) : gente(c.a, c.k) : '') + '</small>' : '') + (c.tal ? '<small>' + t('y_tal', { n: c.tal }) + '</small>' : '') + (vj ? '<small><b>' + t('reconf_n', { n: c.n - vj, m: c.n }) + '</b></small>' : '') + (llega && c.n ? '<small><b>' + t('llegaron', { n: ya, m: c.n }) + '</b></small>' : '') + '</span></p>' +
      '<div class="acc"><button data-a="a-mandar">' + icono('enviar') + t('mandar') + '</button><button data-a="pegar">' + icono('mas') + t('ag_resp') + '</button></div></div>' +
      '<main class="cuerpo">' + (f.antesDe && (f.suave || !f.inv.length || f.inv.some(function (p) { return p.viejo || p.r === '?'; })) ? '<button class="pend aviso2" data-a="a-mandar"><span>' + t(f.suave ? 'reenviar2' : 'reenviar') + '</span>' + icono('flecha') + '</button>' : '') + pend(f, c, co) + (nada && !(f.rev || []).length ? '<div class="vacio"><h2>' + t('vacio_t') + '</h2><p>' + t('vacio') + '</p><p>' + t('vacio_2') + '</p><button class="chico" data-a="nombres">' + t('lista_n') + '</button></div>' : '') +
      (f.inv.length > 11 ? '<label class="oculto" for="busca">' + t('busca') + '</label><input id="busca" type="search" autocomplete="off" placeholder="' + t('busca') + '"><p class="nota" id="nadie" hidden>' + t('nadie') + '</p>' : '') +
      grupo('si', 'vienen') +
      (co.length ? '<section class="llevan"><h2>' + t('traen') + ' <button class="liga" data-a="ed-pide">' + t('cambiar_q') + '</button></h2><ul class="lleva">' + co.map(function (x) { var fa = x.c - x.quien.length; return '<li class="' + (fa > 0 ? 'falta' : '') + '"><b>' + esc(tc(x.n)) + '</b><span>' + esc(lista(x.quien.concat(x.tal.map(function (n) { return n + ' (' + t('talvez').toLowerCase() + ')'; })), IDIOMA)) + (fa > 0 ? '<em>' + (fa === 1 ? t(x.c === 1 ? 'falta' : 'falta_1') : t(x.quien.length ? 'falta_n' : 'falta_n0', { n: fa })) + '</em>' : x.pedida && fa < 0 ? '<em class="sobra">' + t('sobra', { n: x.quien.length }) + '</em>' : '') + '</span></li>'; }).join('') + '</ul></section>' : '') +
      grupo('tal', 'talvez') + grupo('no', 'nopueden') + grupo('rv', 'por_rev') + grupo('?', 'sinresp') +
      (nada && !(f.rev || []).length ? '' : '<div class="otros"><button class="chico" data-a="grupo">' + icono('campana') + t('aviso') + '</button><button class="chico" data-a="nombres">' + icono('persona') + t('lista_mas') + '</button></div>') +
      (function () { var l = idos(f); return l.slice(-3).reverse().map(function (q) { return '<p class="fin"><button class="liga" data-a="devuelve" data-id="' + q.p.id + '">' + t('devuelve', { x: esc(q.p.n) }) + '</button></p>'; }).join(''); })() +
      '<p class="fin"><button class="liga" data-a="borrar">' + t('borrar') + '</button></p></main>';
  };
  /* Lo que falta, arriba y de un toque. */
  function pend(f, c, co) {
    if (dias(f.dia) < -1) return '';
    var a = callados(f).length, v0 = f.inv.filter(function (p) { return p.viejo; }), v1 = v0.filter(function (p) { return p.r === 'si'; }), v = (v1.length ? v1 : v0).reduce(function (s, p) { return s + Math.max(1, p.a + p.k); }, 0), q = co.filter(function (x) { return x.c > x.quien.length; }).length, o = [];
    if (v) o.push(t(v === 1 ? 'fv1' : 'fv', { n: v })); if (a) o.push(t(a === 1 ? 'fr1' : 'fr', { n: a })); if (q && f.inv.length) o.push(t(q === 1 ? 'fc1' : 'fc', { n: q }));
    var pr = (f.rev || []).length;
    return (pr ? '<button class="pend rev" data-a="revisar"><span><b>' + t('por_rev') + '</b>' + t(pr === 1 ? 'fp1' : 'fp', { n: pr }) + '</span>' + icono('flecha') + '</button>' : '') + (o.length ? '<button class="pend" data-a="pendiente"><span><b>' + t('pendiente') + '</b>' + o.join(' · ') + '</span>' + icono('flecha') + '</button>' : '');
  }
  function avisos(f) {
    var c = D.cuenta(f), i = f.idioma, o = [], fa = D.cosas(f).filter(function (x) { return x.c > x.quien.length; }), link = '\n\n' + t('m_resp', 0, i) + '\n' + enlaceDe(f);
    var conf = c.g.si.filter(function (p) { return !p.viejo; }), re = conf.length < c.g.si.length, nc = conf.reduce(function (s, p) { return s + p.a + p.k; }, 0);
    if (nc) o.push([re ? 'a_lista2' : 'a_lista', t(re ? 'm_lista2' : 'm_lista', { n: nc }, i) + '\n' + conf.map(function (p) { return '• ' + p.n + (p.a + p.k > 1 ? ' (' + (p.a + p.k) + ')' : '') + (p.t.length ? ': ' + p.t.map(tcm(i)).join(', ') : ''); }).join('\n')]);
    if (fa.length) o.push(['a_falta', t('m_falta', 0, i) + '\n' + fa.map(function (x) { var n = x.c - x.quien.length; return '• ' + tc(x.n, i) + (x.c > 1 ? ' (' + t(n > 1 ? 'falta_ps' : 'falta_p', { n: n }, i) + ')' : ''); }).join('\n') + link]);
    if (f.cambio) o.unshift(['a_cambio', mensaje(f), !f.antesDe && !re]);
    if (callados(f).length) o.push(['recordar', t('m_record', { x: lista(callados(f).map(function (p) { return p.n; }), i) }, i) + '\n' + enlaceDe(f)]);
    o.push(['a_dia', nombreF(f, i).replace(/[!.]?$/, '. ') + t('m_dia', { c: X.dia(f.dia, i) + ', ' + X.hora(f.hora, i), l: f.lugar }, i)]);
    return o;
  }

  /* ---------- hojas ---------- */
  var foco = null;
  function hoja(tit, html) { callaAviso();
    callaAviso(); var y = $('.hoja'); if (y) y.remove(); else foco = document.activeElement;
    var h = document.createElement('div'); h.className = 'hoja'; h.innerHTML = '<div class="fondo" data-a="cierra"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="htit"><header><h2 id="htit">' + tit + '</h2><button class="redondo" data-a="cierra" aria-label="' + t('cerrar') + '">' + icono('equis') + '</button></header><div class="adentro">' + html + '</div></div>';
    document.body.appendChild(h); document.body.classList.add('quieto'); pintaTodo(); $('.panel button', h).focus({ preventScroll: true }); cuadra(); return h;
  }
  function cierra() {
    var h = $('.hoja'); if (h && h.dataset.persona && per && $('#pn', h) && !h.dataset.listo && guardaAlSalir(h)) return; if (h) h.remove(); quieto = Date.now() + 350;
    /* Cerrar no bota lo que se leyó: queda en "Por revisar". */
    if (h && h.dataset.leidas && leidas) { var f = D.una(ruta.id); if (f) { f.rev = (leidas.deRev ? [] : f.rev || []).concat(limpiaRev(leidas, true)); leidas.forEach(function (r) { visto(f, r); }); guarda(); } leidas = null; sueltaRespaldo(); if (ruta.p === 'fiesta') repinta(); } document.body.classList.remove('quieto'); if (foco && foco.isConnected) foco.focus({ preventScroll: true }); cuadra(); }
  document.addEventListener('keydown', function (e) {
    var h = $('.hoja'); if (!h) return; if (e.key === 'Escape') cierra();
    if (e.key === 'Tab') { var q = $$('button,input,textarea,select,a', h).filter(function (x) { return !x.disabled && x.offsetParent; }), a = q[0], z = q[q.length - 1]; if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); } }
  });
  var ta = 0, quieto = 0, ult = null, deshace = null;
  function lugarAviso() { $('#aviso').style.bottom = $('.hoja') ? ($('.hoja .pega') ? '96px' : '') : $('.abajo') ? '98px' : ''; }
  function callaAviso() { clearTimeout(ta); $('#aviso').className = ''; deshace = null; }
  function aviso(s, deshacer) { var a = $('#aviso'); deshace = deshacer || null; a.innerHTML = '<span>' + esc(s) + (deshacer ? '<button data-a="deshacer">' + t('deshacer') + '</button>' : '') + '</span>'; lugarAviso(); a.className = 've'; clearTimeout(ta); ta = setTimeout(function () { var q = $('span', a).getBoundingClientRect(); if (deshacer) ido = { t: q.top, h: Date.now() + 900 }; a.className = ''; deshace = null; }, deshacer ? 6000 : 3200); }
  var ido = null;

  /* A quién se puede devolver: se guarda con la fiesta, también si se cierra la app. */
  function idos(f) { return (f.qui || []).filter(function (q) { return !f.inv.some(function (p) { return p.id === q.p.id || D.nombreN(p.n) === D.nombreN(q.p.n); }); }); }
  var quitados = [];
  /* Si quitó a varios seguidos, cada "Deshacer" devuelve al último. */
  var borradas = [];
  function avisaQuitado() {
    var l = quitados.filter(function (x) { return x.id === ruta.id; }), q = l[l.length - 1]; if (!q || Date.now() - q.ts > 3e4) return;
    aviso(t('quitado', { x: q.p.n }), function () { quitados.splice(quitados.indexOf(q), 1); D.una(q.id).inv.splice(q.i, 0, q.p); q.p.fir && q.p.fir.forEach(function (k) { D.una(q.id).vistos.push(k); }); setTimeout(avisaQuitado, 0); });
  }
  var per = null;
  /* Cerrar la hoja de una persona no bota lo que se cambió; se puede deshacer. */
  function guardaAlSalir(h) {
    var f = D.una(ruta.id), p = per, nv = p._nueva, i = f.inv.findIndex(function (x) { return x.id === p.id; }), v = f.inv[i], ot = $('#pot'); p.n = E.limpio($('#pn').value, 80); h.dataset.listo = 1;
    if (nv) { if (p.n) setTimeout(function () { aviso(t('no_anot', { x: p.n }), function () { setTimeout(function () { hojaPersona(p, 1); }, 0); }); }, 0); return false; }
    if (!v) return false; if (!p.n) $('#pn').value = p.n = v.n; var dif = ['n', 'r', 'a', 'k'].some(function (k) { return p[k] !== v[k]; }) || JSON.stringify(p.t) !== JSON.stringify(v.t || []) || p._rec || (ot && ot.value.trim()); if (!dif) return false;
    p._es = 'otra'; A['p-ok'](); return true;
  }
  var iguales = [];
  function hojaIguales() {
    var f = D.una(ruta.id), h = iguales[0]; if (!h) { cierra(); repinta(); return; }
    var p = f.inv.filter(function (x) { return x.id === h[0]; })[0], q = f.inv.filter(function (x) { return x.id === h[1]; })[0]; if (!p || !q) { iguales.shift(); hojaIguales(); return; }
    hoja(t('rep_t'), '<p>' + t('rep_n', { x: esc(q.n), y: esc(p.n) }) + '</p><button class="grande" data-a="ig-si">' + t('rep_si') + '</button><button class="grande claro" data-a="ig-no">' + t('misma_no') + '</button>');
  }
  function hojaPersona(p, nueva) {
    per = p; per._nueva = nueva; if (per._tot === undefined) per._tot = !!(p.u && p.a + p.k > 1); var f = D.una(ruta.id), op = [['si', 'viene1'], ['tal', 'talvez'], ['no', 'nopuede1'], ['?', 'sinresp']];
    var disp = D.cosas(f).map(function (c) { return c.n; }); p.t.forEach(function (x) { if (!disp.some(function (y) { return D.igual(x, y); })) disp.push(x); });
    hoja(nueva ? t('uno') : esc(p.n), '<div class="campo"><label for="pn">' + t('nombre') + '</label><input id="pn" maxlength="80" autocomplete="off" value="' + esc(p.n) + '"><p class="mal" id="m-pn" hidden></p><div id="iguales"></div></div>' + (p.viejo ? '<button class="chico rec" data-a="p-rec" aria-pressed="' + !!p._rec + '">' + icono('check') + t('reconf_ya') + '</button>' : '') + '<div class="resp" role="group">' + op.map(function (o) { return '<button data-a="p-r" data-v="' + o[0] + '" aria-pressed="' + (p.r === o[0]) + '">' + t(o[1]) + '</button>'; }).join('') + '</div>' + (nueva ? '' : '<p class="saca"><button class="liga" data-a="p-quita">' + t('quitar') + '</button></p>') +
      (p.r === 'si' || p.r === 'tal' ? '<div class="filas"><p>' + (p._tot ? t('en_total') + contador('p-n', 'n', p.a + p.k, '', 1, true) + '</p><p>' + t('son_ninos') + contador('p-n', 'k', p.u ? '?' : p.k, '', 0, true, p.a + p.k) : t('g_adultos') + contador('p-n', 'a', p.a, '', p.k ? 0 : 1, true) + '</p><p>' + t('g_ninos') + contador('p-n', 'k', p.k, '', 0, true)) + '</p></div><p class="et">' + t('que_trae') + '</p>' + (disp.length ? '<div class="fichas">' + disp.map(function (n) { return '<button data-a="p-t" data-v="' + esc(n) + '" aria-pressed="' + p.t.some(function (x) { return D.igual(x, n); }) + '">' + esc(tc(n)) + '</button>'; }).join('') + '</div>' : '') + '<form class="enlinea" data-s="p-otra"><label class="oculto" for="pot">' + t('otra_cosa') + '</label><input id="pot" maxlength="60" autocomplete="off" placeholder="' + t('otra_cosa') + '"><button class="chico">' + t('agregar') + '</button></form>' : '') +
      '<button class="grande" data-a="p-ok">' + t('guardar') + '</button>').dataset.persona = 1;
  }
  var leidas = null;
  /* Cambiar los niños nunca cambia el total; cambiar el total nunca inventa niños. */
  function pon(p, k, v) {
    var tot = p.a + p.k; if (p === per && !p._tot) { p[k] = Math.max(0, Math.min(999, v)); p.u = 0; if (!(p.a + p.k)) p.a = 1; return; }
    if (k === 'k') { p.k = Math.max(0, Math.min(tot, v)); p.a = tot - p.k; p.u = 0; }
    else { tot = Math.max(1, Math.min(999, v)); if (!p.k && tot > 1) p.u = 1; if (tot === 1) p.u = 0; p.k = Math.min(p.k, tot); p.a = tot - p.k; }
  }
  /* Lo que se escribe en una casilla de número: "2.5" no es 25 ni "1,000" es 1. */
  function entero(s) { s = String(s).trim(); if (/^-/.test(s)) return -1; s = s.replace(/[.,](?=\d{3}(?:\D|$))/g, ''); var v = parseInt(s, 10); return isNaN(v) ? -1 : v; }
  function estado(q) { return q.r === 'si' ? String(q.a + q.k) : t({ tal: 'talvez', no: 'nopuede1', '?': 'sinresp' }[q.r]).toLowerCase(); }
  function hojaPegar(txt, mal) {
    hoja(t('pegar_t'), '<p class="nota">' + t('pegar_n') + '</p><label class="oculto" for="peg">' + t('pegar_t') + '</label><textarea id="peg" rows="6" placeholder="' + esc(t('ej_pegar')) + '">' + esc(txt || '') + '</textarea>' + (mal ? '<p class="mal" role="alert">' + mal + '</p>' : '') + '<button class="grande" data-a="leer">' + t('leer') + '</button><p class="fin"><button class="liga" data-a="uno">' + t('uno') + '</button></p>');
  }
  function dup(f, r) { var l = r.es ? [] : D.posibles(f, r); return l.length ? l : null; }
  function quienEs(f, r) { return r.pid ? f.inv.filter(function (x) { return x.id === r.pid; })[0] : r.pid === 0 ? null : D.quien(f, r); }
  /* Si ya estaba anotado y el mensaje no dice cuántos son, se propone el número que ya tenía. */
  function suelta(r) {
    if (r.a0 && !r.tocada) { r.a = r.a0[0]; r.k = r.a0[1]; r.u = r.a0[2]; r.duda = r.a0[3]; } else if (r.quek) { r.a += r.k; r.k = 0; r.u = r.a > 1 ? 1 : 0; }
    r.a0 = null; r.igualq = 0; r.quek = 0;
  }
  function encaja(f, r) { var q = r.n && quienEs(f, r); if (q && r.sin && !r.tocada && /si|tal/.test(r.r) && q.a + q.k > 0) { if (!r.a0) r.a0 = [r.a, r.k, r.u, r.duda]; r.a = q.a; r.k = q.k; r.u = q.u; r.igualq = 1; if (r.solo) r.duda = false; }
    else if (q && r.u && !r.k && !r.tocada && q.k > 0 && !q.u && r.r !== 'no' && r.a > q.k) { if (!r.a0) r.a0 = [r.a, r.k, r.u, r.duda]; r.quek = r.k = q.k; r.a -= q.k; r.u = 0; } }
  /* Lo que se está revisando se guarda aparte: si el teléfono cierra la app, vuelve en "Por revisar". */
  /* Al decir a mano si viene: vuelve a lo que ya se sabía de esa persona; si el número no calza, se pregunta. */
  function eligeR(x, v) {
    var f = D.una(ruta.id), antes = x.r, q; x.r = v; if (v && v !== 'no' && !(x.a + x.k)) x.a = 1; suelta(x); if (x.n) encaja(f, x);
    q = x.n && quienEs(f, x); if (!antes && q && /si|tal/.test(v) && !x.tocada && q.a + q.k > 1 && q.a + q.k !== x.a + x.k) x.duda = true;
    if (!antes && x.dn && !x.tocada) x.duda = true; if (v === 'no') x.duda = false; x.ok = !!x.r && !!x.n && !x.duda; manten(function () { hojaLeidas(D.una(ruta.id)); });
  }
  function respalda(f) { try { localStorage.setItem('caigale.l', JSON.stringify({ id: f.id, de: !!leidas.deRev, l: limpiaRev(leidas, true) })); } catch (_) {} }
  function rescata() {
    var x = null; try { x = JSON.parse(localStorage.getItem('caigale.l')); localStorage.removeItem('caigale.l'); } catch (_) {}
    var f = x && D.una(x.id); if (!f || !x.l.length) return; f.rev = (x.de ? [] : f.rev || []).concat(x.l); x.l.forEach(function (r) { visto(f, r); }); D.guarda();
  }
  function sueltaRespaldo() { try { localStorage.removeItem('caigale.l'); } catch (_) {} }
  function hojaLeidas(f) {
    respalda(f); leidas.forEach(function (r) { r._enc = 0; });
    leidas.forEach(function (r) { r._d = r.r && dup(f, r); if (r._d) { r.ok = false; if (!r._g) r._g = 1; } });
    var n = leidas.filter(function (r) { return r.ok; }).length;
    function fila(r, i) {
      var q = r.n && r.r && quienEs(f, r), sino = [['si', 'viene1'], ['tal', 'talvez'], ['no', 'nopuede1']];
      return '<li class="' + (r.ok ? 'on' : r.r ? '' : 'elige') + '"><button class="marca2" data-a="l-ok" data-v="' + i + '" aria-pressed="' + !!r.ok + '" aria-label="' + esc(r.n || t('sin_nombre')) + '"><i>' + icono('check') + '</i></button><div>' + (r.dice ? '<q>' + esc(r.dice) + '</q>' : '') + '<input data-l="' + i + '" id="l' + i + '" aria-label="' + t('nombre') + '" value="' + esc(r.n) + '" placeholder="' + (r._tel ? esc(r._tel) + ' · ' : '') + t('sin_nombre') + '" maxlength="80">' +
        (r.r ? '<div class="mini"><select data-lr="' + i + '" id="lr' + i + '" aria-label="' + t('viene_q') + '">' + sino.map(function (o) { return '<option value="' + o[0] + '"' + (r.r === o[0] ? ' selected' : '') + '>' + t(o[1]) + '</option>'; }).join('') + '</select>' : '<p class="misma">' + t('viene_q') + '</p><div class="dosb tres" id="lr' + i + '" tabindex="-1">' + sino.map(function (o) { return '<button class="chico" data-a="l-r" data-v="' + i + '" data-d="' + o[0] + '">' + t(o[1]) + '</button>'; }).join('') + '</div><div class="mini">') + (r.r === 'si' || r.r === 'tal' ? contador('l-n', i, r.cero ? '?' : (r.a + r.k) + (r.duda ? '?' : ''), '', 1, true) : '') + '</div>' + (/si|tal/.test(r.r) && !r.duda && !r.cero && r.a + r.k > 1 && (r.u || r._k) ? r._k ? '<div class="mini kk"><span>' + t('son_ninos') + '</span>' + contador('l-k', i, r.u ? '?' : r.k, '', 0, false, r.a + r.k) + '</div>' : '<button class="liga" data-a="l-kk" data-v="' + i + '">' + t('cuantos_k') + '</button>' : '') +
        (r._falta && !(r._falta === 'elija_r' ? r.r : r.n) ? '<small class="ojo fa">' + t(r._falta) + '</small>' : '') + (r._d ? '<p class="misma">' + t('misma') + '</p><div class="dosb">' + r._d.map(function (q) { return '<button class="chico" data-a="l-es" data-v="' + i + '" data-d="' + q.id + '">' + esc(q.n) + ' (' + estado(q) + ')</button>'; }).join('') + '<button class="chico" data-a="l-es" data-v="' + i + '" data-d="0">' + t('misma_no') + '</button></div>' : '') +
        (r.duda && r.r && r.r !== 'no' ? '<small class="ojo">' + t(r.cero ? 'raro' : r.a + r.k > 60 ? 'muchos_q' : 'cuantos_son') + '</small>' + (r.cero || r._d || !r.n ? '' : '<button class="chico son" data-a="l-ok" data-v="' + i + '">' + icono('check') + t('si_son', { n: r.a + r.k }) + '</button>') : '') + (q && D.atrasada(q, r) ? '<small class="ojo">' + t('mas_vieja') + '</small>' : '') + (q && q.man && !r.ok && !r.duda && !r._d && !r.cero ? '<button class="chico son" data-a="l-ok" data-v="' + i + '">' + icono('check') + t('si_cambia') + '</button>' : '') + (r.igualq && !r.tocada ? '<small>' + t('sinc') + '</small>' : '') + (r.k && !r.u ? '<small>' + gente(r.a, r.k) + (r.quek ? '. ' + t(r.quek === 1 ? 'se_queda1' : 'se_queda', { n: r.quek }) : '') + '</small>' : '') + (r.t.length ? '<small>' + esc(t('trae', { x: lista(r.t.map(tcm()), IDIOMA) })) + '</small>' : '') + (r.es ? '<small>' + (r.pid && q ? t('es_q', { x: esc(q.n) + ' (' + estado(q) + ')' }) : t('es_nueva')) + '</small><button class="liga" data-a="l-otra" data-v="' + i + '">' + t('cambiar_q') + '</button>' : q && Leer.nombre(q.n) !== Leer.nombre(r.n) ? '<small>' + t('es_q', { x: esc(q.n) }) + '</small>' + (r.pid ? '' : '<button class="liga" data-a="l-es" data-v="' + i + '" data-d="0">' + t('no_es') + '</button>') : q && q.r !== '?' && !r.enlace ? '<button class="liga" data-a="l-es" data-v="' + i + '" data-d="0">' + t('no_es') + '</button>' : '') + (q && q.r !== '?' ? '<small>' + t(q.man ? 'corregida' : 'ya_esta') + ' (' + estado(q) + ')' + '</small>' : '') + (r.ok ? '' : '<button class="liga" data-a="l-x" data-v="' + i + '">' + t('descarta') + '</button>') + '</div></li>';
    }
    var g = [[], [], []]; leidas.forEach(function (r, i) { g[r._g].push(fila(r, i)); }); var hay = g[1].length + g[2].length;
    hoja(t('encontre'), (leidas.quitada && leidas.quitada.length ? '<p class="quitada">' + t('quitada') + (leidas.quitada.length > 1 ? ' (' + leidas.quitada.length + ')' : '') + ' <button class="liga" data-a="l-vuelve">' + t('deshacer') + '</button></p>' : '') + (leidas.ya ? '<p class="nota">' + t('ya_leidas', { n: leidas.ya }) + '</p>' : '') + [[1, 'dudosos'], [2, 'no_entendi'], [0, 'claras']].map(function (k) { return g[k[0]].length ? (hay ? '<h3>' + t(k[1]) + ' <span>' + g[k[0]].length + '</span></h3>' : '') + '<ul class="leidas">' + g[k[0]].join('') + '</ul>' : ''; }).join('') + (leidas.preguntas && leidas.preguntas.length ? '<p class="nota">' + t('preg') + '<br>' + leidas.preguntas.map(esc).join('<br>') + '</p>' : '') + (hay ? '<p class="nota">' + t('y_quedan') + '</p>' : '') + '<div class="pega"><p class="mal" id="sinmarca" role="alert" hidden>' + t('marque') + '</p><button class="grande" data-a="l-todo">' + (n ? t(n === 1 ? 'anotar_1' : 'anotar_n', { n: n }) : t(leidas.length ? 'anotar' : 'listo')) + '</button></div>').dataset.leidas = 1;
  }

  /* ---------- invitado ---------- */
  function nuevoInvitado(f, vista) {
    var m = D.mia(f.id) || {}; f.sinFoto = true; invitado = { f: f, vista: vista, idi: f.idioma, r: m.r || '', n: m.n || '', a: m.a == null ? 1 : m.a, k: m.k || 0, t: (m.t || []).map(function (x) { return tc(x, f.idioma); }), otra: m.otra || '', nota: m.nota || '', g: m.g || E.id(5), hecho: !!m.hecho && !vista }; if (m.ver && m.ver !== E.version(f) && !vista) { invitado.hecho = false; invitado.r = ''; invitado.cambio = 1; }
  }
  V.invitado = function () {
    var g = invitado, f = g.f, i = g.idi, T = function (k, v) { return t(k, v, i); }, map = f.mapa || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(f.lugar);
    var ini = f.dia.replace(/-/g, '') + 'T' + f.hora.replace(':', '') + '00', fin = (function () { var x = new Date(f.dia + 'T' + f.hora + ':00'); x.setHours(x.getHours() + 3); function z(n) { return ('0' + n).slice(-2); } return x.getFullYear() + z(x.getMonth() + 1) + z(x.getDate()) + 'T' + z(x.getHours()) + z(x.getMinutes()) + '00'; })();
    var cal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(titulo(f)) + '&dates=' + ini + '/' + fin + '&location=' + encodeURIComponent(f.lugar) + (/^502/.test(f.tel) ? '&ctz=America/Guatemala' : '');
    var abajo = g.hecho ? '<section class="hecho"><h2>' + T('g_listo') + '</h2><p class="dice">' + esc(textoResp(g)).replace(/\n/g, '<br>') + '</p><button class="grande" data-a="g-otra">' + T('g_otravez') + '</button><div class="otros"><button class="chico" data-a="g-cambia">' + icono('lapiz') + T('g_cambiar') + '</button><button class="chico" data-a="g-nuevo">' + icono('persona') + T('g_otrap') + '</button></div></section>'
      : '<section><h2 id="gv">' + T('g_viene') + '</h2>' + (g.cambio ? '<p class="cambioi">' + T('g_cambio') + '</p>' : '') + (f.antes ? '<p class="nota">' + T('g_antes', { d: (i === 'es' ? min1 : String)(X.dia(f.antes, i)) }) + '</p>' : '') + '<div class="viene" role="group" aria-labelledby="gv">' + [['si', 'g_si'], ['tal', 'g_tal'], ['no', 'g_no']].map(function (o) { return '<button data-a="g-r" data-v="' + o[0] + '" aria-pressed="' + (g.r === o[0]) + '">' + T(o[1]) + '</button>'; }).join('') + '</div>' +
        (g.r ? '<div class="campo"><label for="gn">' + T('g_nombre') + '</label><input id="gn" data-g="n" maxlength="60" autocomplete="name" value="' + esc(g.n) + '"><p class="mal" id="m-gn" hidden></p></div>' +
          (g.r !== 'no' ? '<div class="filas"><p>' + T('g_adultos') + contador('g-n', 'a', g.a, '', g.k ? 0 : 1, true) + '</p><p>' + T('g_ninos') + contador('g-n', 'k', g.k, '', 0, true) + '</p></div>' +
            (f.pide && f.cosas.length ? '<p class="et">' + T('g_trae') + '</p><p class="nota">' + T('g_trae_n') + '</p><div class="fichas">' + f.cosas.map(function (c) { return '<button data-a="g-t" data-v="' + esc(c.n) + '" aria-pressed="' + (g.t.indexOf(c.n) >= 0) + '">' + esc(tc(c.n, i)) + '</button>'; }).join('') + '</div><div class="campo"><label for="go">' + T('g_otra') + ' <small>' + T('opcional') + '</small></label><input id="go" data-g="otra" maxlength="60" value="' + esc(g.otra) + '"></div>' : '') : '') +
          '<div class="campo"><label for="gm">' + T('g_msg') + ' <small>' + T('opcional') + '</small></label><input id="gm" data-g="nota" maxlength="140" value="' + esc(g.nota) + '"></div>' +
          '<button class="grande" data-a="g-manda"' + (g.vista ? ' disabled' : '') + '>' + icono('enviar') + T('g_enviar') + '</button><p class="nota cen">' + T('g_enviar_n') + '</p>' : '') + '</section>';
    return (g.vista ? '<div class="vistab"><span>' + t('vista') + '</span><button data-a="vuelve">' + t('cerrar') + '</button></div>' : '') + '<main class="inv" ' + pone(f) + '><div class="lam">' + lien('i', f) + '</div><div class="ficha">' +
      (i !== f.idioma ? '<p class="cuandog"><b>' + X.dia(f.dia, i) + ', ' + X.hora(f.hora, i) + '</b><br>' + esc(f.lugar) + '</p>' : '') +
      (f.nota || f.misa || f.ropa ? '<div class="notag">' + (f.misa ? '<p><small>' + T('misa') + '</small>' + esc(f.misa) + '</p>' : '') + (f.ropa ? '<p><small>' + T('l_ropa') + '</small>' + esc(f.ropa) + '</p>' : '') + (f.nota ? '<p>' + esc(f.nota) + '</p>' : '') + '</div>' : '') + abajo +
      '<div class="otros"><a class="chico" target="_blank" rel="noopener" href="' + esc(map) + '">' + icono('mapa') + T('g_llegar') + '</a><a class="chico" target="_blank" rel="noopener" href="' + esc(cal) + '">' + icono('calendario') + T('g_cal') + '</a></div>' +
      '<p class="nota priv">' + T('g_priv') + '</p><div class="idiomas">' + [['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(function (l) { return '<button data-a="g-idi" data-v="' + l[0] + '" aria-pressed="' + (i === l[0]) + '" lang="' + l[0] + '">' + l[1] + '</button>'; }).join('') + '</div></div></main>';
  };
  V.mala = function () { return '<main class="mala"><b class="marca">Cáigale</b><p>' + t('g_mala') + '</p></main>'; };
  function trae(g) { return g.r === 'no' ? [] : g.t.concat(E.limpio(g.otra, 60) ? [E.limpio(g.otra, 60)] : []); }
  function textoResp(g) {
    var i = g.f.idioma, n = g.a + g.k, l = trae(g);
    return [g.r === 'no' ? t('r_no', 0, i) : g.r === 'tal' ? (n > 1 ? t('r_tal_n', { n: n }, i) : t('r_tal', 0, i)) : n > 1 && !g.k ? t('r_si_s', { n: n }, i) : n > 1 ? t('r_si_n', { n: n, d: gente(g.a, g.k, i) }, i) : t('r_si', 0, i), l.length ? t('r_llevo', { x: lista(l.map(tcm(i)), i) }, i) : '', E.limpio(g.nota, 140), '– ' + g.n].filter(Boolean).join('\n');
  }
  function enlaceResp(g) { return BASE + '#r=' + E.respuesta({ ev: g.f.id, g: g.g, r: g.r, n: g.n, a: g.r === 'no' ? 0 : g.a, k: g.r === 'no' ? 0 : g.k, t: trae(g), nota: g.nota, v: E.version(g.f) }); }
  function mandaResp(g) {
    if (PRUEBA) { chat.r = { txt: textoResp(g), url: enlaceResp(g) }; pila = [{ p: 'inicio' }, { p: 'fiesta', id: g.f.id }]; ruta = { p: 'chat', id: g.f.id }; g.hecho = false; pinta(); return; }
    abre(wa(g.f.tel, textoResp(g) + '\n\n' + t('r_link', 0, g.f.idioma) + '\n' + enlaceResp(g)));
  }

  /* ---------- prueba (solo en la página de demostración) ---------- */
  V.chat = function () {
    var f = D.una(ruta.id), r = chat && chat.r;
    return barra(t('p_chat')) + '<main class="chat"><p class="guia">' + t(r ? 'p_2' : 'p_1') + '</p><button class="mens sale" data-a="p-abre">' + lien('p', f) + '<span>' + esc(textoMsg(f)).replace(/\n/g, '<br>') + '<u>' + corto(enlaceDe(f)) + '</u></span></button>' +
      (r ? '<button class="mens entra" data-a="p-anota"><span>' + esc(r.txt).replace(/\n/g, '<br>') + '<br><br>' + t('r_link', 0, f.idioma) + '<u>' + corto(r.url) + '</u></span></button>' : '') + '<p class="nota cen">' + t('p_nota') + '</p></main>';
  };

  /* ---------- recibir enlaces ---------- */
  function recibe(h) {
    D.pone_al_dia();
    var m = /[#&]([ir])=([A-Za-z0-9_-]+)/.exec(h); if (!m) return false;
    if (m[1] === 'i') { var f = E.leerInvitacion(m[2]); if (!f || !f.dia || !f.hora || !f.nombre) { ruta = { p: 'mala' }; pinta(); return true; } nuevoInvitado(f); IDIOMA = f.idioma; ruta = { p: 'invitado' }; pinta(); return true; }
    var r = E.leerRespuesta(m[2]); if (!r) { inicio(); aviso(t('r_mala')); return true; }
    var g = D.una(r.ev); if (!g) { inicio(); aviso(t('otra_fiesta')); return true; }
    r.enlace = true; var par = D.posibles(g, r).length; if (par) { aFiesta(g.id); r._g = 1; r.dice = ''; leidas = [r]; hojaLeidas(g); return true; }
    var an = JSON.stringify(g.inv), nu = D.anota(g, r); if (nu) guarda(); aFiesta(g.id); if (nu && bien) aviso(t(r.r === 'no' ? 'anot_no' : 'anotado', { n: r.n, x: r.n }), function () { D.una(g.id).inv = JSON.parse(an); }); else if (nu) exito(''); else aviso(t('r_vieja')); return true;
  }
  window.caigaleRecibe = recibe;

  /* ---------- acciones ---------- */
  function nueva(tipo) { var a = b && !b._ed && b.id && !D.una(b.id) ? b : null; b = { id: E.id(6), tipo: tipo, dis: TIPO_DIS[tipo], v: { boda: 1, aniv: 2 }[tipo] || 0, idioma: IDIOMA, nombre: '', edad: '', dia: '', hora: '', lugar: '', mapa: '', misa: '', ropa: '', nota: '', antes: '', frase: '', pide: false, cosas: [], tel: '', inv: [], fy: .3 };
    /* Si volvió a escoger el tipo de fiesta, lo que ya había escrito sigue ahí. */
    if (a) { ['nombre', 'dia', 'hora', 'lugar', 'mapa', 'ropa', 'nota', 'antes', 'idioma'].concat(a.tipo === tipo ? ['edad', 'misa', 'frase', 'dis', 'v', 'cosas', 'pide', 'fy', 'id'] : []).forEach(function (k) { if (a[k] !== undefined) b[k] = a[k]; }); } }
  function borra() { if (b && (b.nombre || b.lugar || b.dia)) D.borrador({ b: b }); }
  function guardaB() {
    clearTimeout(esp); D.borrador(null);
    var f = D.una(b.id), n = {}; Object.keys(b).forEach(function (k) { if (k[0] !== '_') n[k] = b[k]; });
    if (f) { n.inv = f.inv; Object.assign(f, n); } else { n.creada = Date.now(); D.todo().fiestas.push(n); } guarda(); return D.una(b.id);
  }
  function grandes() { if (!b) return; ['b', 'b2'].forEach(function (k) { cartel($('[data-c=' + k + ']'), b, 1); }); var d = textoCartel(b, 1); Carteles.letras(d.nombre + d.lugar).then(function () { if (b) ['b', 'b2'].forEach(function (k) { cartel($('[data-c=' + k + ']'), b, 1); }); }); }
  function refresca() {
    $('#disenos').innerHTML = disenos(); $$('.tira button').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.v === b.dis); });
    var v = $('.vista'); if (b.dis === 'foto') v.setAttribute('data-a', 'abre-foto'); else v.removeAttribute('data-a'); borra(); grandes();
  }
  function listo() { var h = $('.hoja'); if (h) h.dataset.listo = 1; cierra(); }
  var A = {
    'ver-grande': function () { window.scrollTo({ top: 0, behavior: 'smooth' }); },
    'ir-datos': function () { var c = $('#c-nombre'); c.scrollIntoView({ block: 'start', behavior: 'smooth' }); $('#nombre').focus({ preventScroll: true }); },
    'ed-pide': function () { A.editar(); ruta = pila.pop(); ir('traer'); },
    deshacer: function () { var d = deshace; callaAviso(); if (d) { d(); guarda(); repinta(); } },
    pendiente: function () { hojaAvisos(t('pendiente'), true); },
    vuelve: vuelve, casa: inicio, cierra: cierra,
    idioma: function (e) { IDIOMA = e.dataset.v; D.todo().idioma = IDIOMA; guarda(); pinta(); },
    priv: function () { hoja(t('priv'), '<p>' + t('priv_t') + '</p><details class="nota"><summary>' + t('licencias') + '</summary>' + t('creditos') + '</details>'); },
    nueva: function () { ir('tipos'); }, tipo: function (e) { nueva(e.dataset.v); ir('crear'); },
    dis: function (e) { b.dis = e.dataset.v; refresca(); }, col: function (e) { b.v = +e.dataset.v; refresca(); },
    fy: function (e) { b.fy = Math.max(0, Math.min(1, (b.fy == null ? .3 : b.fy) - e.dataset.v * .15)); refresca(); },
    detalles: function () { var y = scrollY, e = $('.campo .mal:not([hidden])'); ruta.det = 1; pinta(); if (e) valida(); scrollTo(0, y); },
    'crear-ok': function () {
      /* Si todavía no llegó a los datos, primero se los enseña; los avisos en rojo vienen después. */
      if (!b._ed && !b.nombre && !b.dia && !b.hora && !b.lugar && !ruta.baja && $('#c-nombre').getBoundingClientRect().top > innerHeight * .55) { ruta.baja = 1; $('#c-nombre').scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
      if (!valida()) return; if (b._ed) sigue(); else ir('traer');
    },
    'ed-cosas': function () { if (valida()) ir('traer'); }, 'ed-si': function () { cierra(); if (ruta.p === 'traer') vuelcaOtra(); if (ruta.p === 'traer' || valida()) sigue(); }, 'ed-no': function () { D.borrador(null); b = null; cierra(); while (pila.length && ruta.p !== 'fiesta') ruta = pila.pop(); pinta(); },
    cosa: function (e) { var n = e.dataset.v, i = b.cosas.findIndex(function (c) { return c.n === n; }); var otro = i < 0 && b.cosas.filter(function (c) { return D.igual(c.n, n); })[0]; if (otro) { aviso(t('ya_cosa', { x: otro.n })); return; } if (i < 0) b.cosas.push({ n: n, c: 1 }); else { b.cosas.splice(i, 1); (b._prop = b._prop || []).push(n); } borra(); var y = scrollY; pinta(); scrollTo(0, y); },
    cc: function (e) { var c = b.cosas.filter(function (x) { return x.n === e.dataset.v; })[0]; c.c = Math.max(1, Math.min(20, c.c + +e.dataset.d)); var y = scrollY; pinta(); scrollTo(0, y); },
    'traer-si': function () { vuelcaOtra(); b.pide = b.cosas.length > 0; sigue(); }, 'traer-no': function () { vuelcaOtra(); b.pide = b.cosas.length > 0; sigue(); },
    'ver-inv': function () { var f = D.una(ruta.id); nuevoInvitado(E.leerInvitacion(E.invitacion(f)), true); ir('invitado'); },
    bajar: function () { var f = D.una(ruta.id); imagen(f).then(function (u) { if (window.caigaleComparte) return window.caigaleComparte(u, ''); hoja(t('bajar'), (PRUEBA ? '<p class="nota">' + t('mant') + '</p>' : '') + '<img class="sola" alt="" src="' + u + '">' + (PRUEBA ? '' : '<a class="grande" download="invitacion.jpg" href="' + u + '">' + t('bajar') + '</a>')); }); },
    'copia-msg': function () { var f = D.una(ruta.id); if (tomaTel(f)) copia(mensaje(f)); },
    'mandar-wa': function () { var f = D.una(ruta.id); if (tomaTel(f)) mandaInvitacion(f); },
    fiesta: function (e) { ir('fiesta', { id: e.dataset.id }); }, 'a-fiesta': function (e) { aFiesta(e.dataset.id); }, 'a-mandar': function () { ir('mandar', { id: ruta.id }); },
    editar: function () { b = JSON.parse(JSON.stringify(D.una(ruta.id))); b._ed = 1; b._diaAntes = b.dia; ir('crear'); },
    pegar: function () { hojaPegar(); }, uno: function () { hojaPersona({ n: '', r: 'si', a: 1, k: 0, t: [] }, 1); },
    nombres: function () { hoja(t('lista_n'), '<p class="nota">' + t('lista_n2') + '</p><label class="oculto" for="noms">' + t('lista_n') + '</label><textarea id="noms" rows="8"></textarea><p class="mal" id="m-noms" role="alert" hidden>' + t('ponga_n') + '</p><button class="grande" data-a="nombres-ok">' + t('agregar') + '</button>'); $('#noms').focus(); },
    'nombres-ok': function () {
      var f = D.una(ruta.id), ya = [], nus = [], n = 0, tx = $('#noms').value; if (!E.limpio(tx, 80)) { var m = $('#m-noms'); m.hidden = false; $('#noms').focus(); return; }
      /* Si lo que pegó son mensajes copiados del chat, se leen como respuestas. */
      if (Leer.mensajes(tx).some(function (m) { return m.h; })) { hojaPegar(tx); A.leer(); return; }
      /* "Toño, Lencho y Mincho": en una lista con comas, la "y" también separa. */
      var lin = tx.split(/\n/).filter(function (l) { return l.trim(); }), unoPorLinea = lin.length > 1 && lin.some(function (l) { return !/[,;]/.test(l); });
      tx.split(/\n/).map(function (l) { return unoPorLinea && /^[^,;]*\p{Lu}[^,;]*[,;]\s*\p{Ll}[^,;]*$/u.test(l) ? l.replace(/[,;]/, '\u0002') : /[,;]/.test(l) ? l.split(/[,;]/).map(function (q) { return /^\s*(?:(?:la|los|las) )?(?:familia|fam\b|los|las)/i.test(q) ? q : q.replace(/\s+(?:y|e|and)\s+(?!(?:su|sus|mi|mis|her|his) |(?:la |los |las )?(?:familia|fam\b|hij|niñ|nin|espos|novi|compañ|señora|family|kids))/gi, ', '); }).join(',') : l; }).join('\n').split(/[\n,;]+/).forEach(function (l) { l = E.limpio(l.replace('\u0002', ',').replace(/^[\s\-•*\d.)]+/, ''), 80); var nu = /^(.*\p{L}\S*)\s+\(?(\d{1,2})\)?$/u.exec(l), cu = nu && (/\(\d+\)$/.test(l) || /^(?:la |los |las )?(?:familia|fam\b|flia)|^(?:los|las) /i.test(l)) ? +nu[2] : 0; if (cu) l = nu[1]; if (!l) return; if (f.inv.some(function (p) { return D.nombreN(p.n) === D.nombreN(l); })) { ya.push(l); return; } n++; var ni = E.id(6); nus.push(ni); f.inv.push({ id: ni, n: l, r: '?', a: cu, u: cu > 1 ? 1 : 0, k: 0, t: [] }); });
      guarda(); cierra(); repinta(); if (!bien) return;
      /* "Berta" cuando Berta Velásquez ya contestó: se pregunta. */
      iguales = nus.map(function (id) { var p = f.inv.filter(function (x) { return x.id === id; })[0], q = f.inv.filter(function (x) { return x.r !== '?' && D.parecido(x.n, p.n); }); return q.length === 1 ? [id, q[0].id] : null; }).filter(Boolean); if (iguales.length) { hojaIguales(); return; }
      aviso([n ? t(n > 1 ? 'agregados' : 'agregado1', { n: n }) : '', ya.length ? t(ya.length > 1 ? 'ya_listas' : 'ya_lista', { x: lista(ya, IDIOMA) }) : ''].filter(Boolean).join('. '), n ? function () { var x = D.una(f.id); x.inv = x.inv.filter(function (p) { return nus.indexOf(p.id) < 0; }); } : null);
    },
    'ig-si': function () { var h = iguales.shift(), f = D.una(ruta.id); f.inv = f.inv.filter(function (p) { return p.id !== h[0]; }); guarda(); hojaIguales(); }, 'ig-no': function () { iguales.shift(); hojaIguales(); },
    leer: function () {
      function anotada(f, k) { return f.inv.some(function (p) { return p.r !== '?' && (p.fir || []).indexOf(k) >= 0; }); }
      var x = $('#peg').value, f = D.una(ruta.id), todas = Leer.leer(x), v = f.vistos || [], ya = 0;
      leidas = todas.filter(function (r) { return !r.enlace || r.ev === f.id; }).filter(function (r) { var k = D.firma(r); if (k && v.indexOf(k) >= 0) { ya++; return false; } return true; });
      if (!leidas.some(function (r) { return r.r || r.n; })) { leidas = null; if (ya && (f.rev || []).some(function (r) { return todas.some(function (q) { return D.firma(q) && D.firma(q) === D.firma(r); }); })) { var enr = f.rev.map(D.firma), mas = todas.filter(function (r) { var k = D.firma(r); return k && r.r && enr.indexOf(k) < 0 && !anotada(f, k); }); mas.forEach(prepara); f.rev = f.rev.concat(limpiaRev(mas, true)); guarda(); A.revisar(); return; } leidas = ya ? todas.filter(function (r) { var k = D.firma(r); return k && r.r && !anotada(f, k); }) : null; if (leidas && leidas.length) { leidas.forEach(prepara); hojaLeidas(f); return; } leidas = null; hojaPegar(x, ya ? t('todas_ya') : todas.some(function (r) { return r.enlace && r.ev !== f.id; }) ? t('otra_fiesta') : t('nada_leido')); return; }
      leidas.forEach(prepara); leidas.ya = ya; leidas.preguntas = todas.preguntas; hojaLeidas(f);
      function prepara(r) { r.n0 = r.n; var nom = !!r.n && !/^\+?[\d\s()-]+$/.test(r.n), q; if (!nom) { r._tel = r.n; r.n = ''; } q = nom && D.quien(f, r); encaja(f, r); if (!r.enlace && r.a + r.k > 60) r.duda = true; r._g = !r.r ? 2 : r.duda || !nom || (q && (q.man || D.atrasada(q, r))) ? 1 : 0; r.ok = !r._g; }
    },
    revisar: function () { var f = D.una(ruta.id); leidas = JSON.parse(JSON.stringify(f.rev || [])); leidas.deRev = true; hojaLeidas(f); },
    'l-es': function (e) { var r = leidas[e.dataset.v], f = D.una(ruta.id); suelta(r); r.es = 1; r.pid = e.dataset.d === '0' ? 0 : e.dataset.d; encaja(f, r); r.ok = !r.duda && !!r.n && !r.cero && !D.atrasada(quienEs(f, r), r); manten(function () { hojaLeidas(f); }); },
    'l-x': function (e) {
      var i = +e.dataset.v, r = leidas.splice(i, 1)[0], f = D.una(ruta.id), deRev = leidas.deRev; visto(f, r); if (deRev) f.rev = limpiaRev(leidas, true); guarda();
      if (leidas.length) { (leidas.quitada = leidas.quitada || []).push([i, r]); manten(function () { hojaLeidas(f); }); return; }
      leidas = null; sueltaRespaldo(); cierra(); repinta(); aviso(t('quitada'), function () { f = D.una(f.id); f.rev = (f.rev || []).concat(limpiaRev([r])); });
    },
    'l-otra': function (e) { var r = leidas[e.dataset.v]; delete r.es; delete r.pid; r.ok = false; suelta(r); manten(function () { hojaLeidas(D.una(ruta.id)); }); },
    'l-vuelve': function () { var q = leidas.quitada.pop(); leidas.splice(Math.min(q[0], leidas.length), 0, q[1]); manten(function () { hojaLeidas(D.una(ruta.id)); }); },
    ya: function (e) { var f = D.una(ruta.id), p = f.inv.filter(function (x) { return x.id === e.dataset.id; })[0], q = ($('#busca') || {}).value; p.ya = !p.ya; callaAviso(); if (p.ya) { p.eraV = p.viejo; p.eraR = p.r; p.r = 'si'; if (!(p.a + p.k)) p.a = 1; delete p.viejo; } else { if (p.eraV) p.viejo = true; if (p.eraR) p.r = p.eraR; delete p.eraV; delete p.eraR; } guarda(); repinta(); if (q) { $('#busca').value = q; filtra(q); } },
    'l-ok': function (e) { var r = leidas[e.dataset.v]; if (r._d) return; if (r.cero && !r.ok) { $('#sinmarca').hidden = true; $('#num-l-n-' + e.dataset.v).focus(); return; } if (!r.ok && (!r.n || !r.r)) { r._falta = r.n ? 'elija_r' : 'falta_nombre'; manten(function () { hojaLeidas(D.una(ruta.id)); }); $((r.n ? '#lr' : '#l') + e.dataset.v).focus(); return; } r.ok = !r.ok; if (r.ok) r.duda = false; manten(function () { hojaLeidas(D.una(ruta.id)); }); },
    'l-n': function (e) { var r = leidas[e.dataset.v], d = +e.dataset.d, cero = r.cero; r.tocada = 1; r.cero = false; r.duda = false; r.ok = !!r.n && !!r.r; pon(r, 'n', cero ? 1 : r.a + r.k + d); var alto = e.closest('li').offsetHeight; manten(function () { hojaLeidas(D.una(ruta.id)); var x = $('#num-l-n-' + e.dataset.v); if (x) x.closest('li').style.minHeight = alto + 'px'; }); }, /* el renglón no se encoge: el segundo toque cae en el mismo botón */
    'l-kk': function (e) { leidas[e.dataset.v]._k = 1; manten(function () { hojaLeidas(D.una(ruta.id)); }); },
    'l-k': function (e) { var r = leidas[e.dataset.v], n = r.a + r.k; r.k = Math.max(0, Math.min(n, (r.u ? 0 : r.k) + +e.dataset.d)); r.a = n - r.k; r.u = 0; r.tocada = 1; r.quek = 0; manten(function () { hojaLeidas(D.una(ruta.id)); }); },
    'l-r': function (e) { eligeR(leidas[e.dataset.v], e.dataset.d); },
    'l-todo': function () {
      var f = D.una(ruta.id); if (leidas.some(function (r) { return r.ok && (r._enc || dup(f, r)); })) { leidas.forEach(function (r) { r._enc = 0; }); hojaLeidas(f); return; }
      var l = leidas.filter(function (r) { return r.ok && r.n && r.r; }), antes = JSON.stringify({ i: f.inv, r: f.rev || [] }), deRev = leidas.deRev; if (!l.length && leidas.length && leidas.some(function (r) { return !r.n || !r.r; })) { leidas.forEach(function (r) { r._falta = !r.r && r.n ? 'elija_r' : !r.n ? 'falta_nombre' : ''; }); hojaLeidas(f); var pr = $('.fa') || $('.ojo'); if (pr) pr.closest('li').scrollIntoView({ block: 'center' }); return; } if (!l.length && leidas.length) { var np = $('#sinmarca'); np.hidden = false; np.scrollIntoView({ block: 'nearest' }); return; } var q = leidas.filter(function (r) { return l.indexOf(r) < 0; });
      var todas = limpiaRev(leidas, true), usados = [];
      l.forEach(function (r) { var p = quienEs(f, r); if (p && usados.indexOf(p.id) >= 0) p = r.pid = 0; p = D.anota(f, r, p || (r.pid === 0 ? 0 : undefined)); if (p) usados.push(p.id); visto(f, r); if (p && D.firma(r)) p.fir = (p.fir || []).concat(D.firma(r)); }); q.forEach(function (r) { visto(f, r); });
      f.rev = (leidas.deRev ? [] : f.rev || []).concat(limpiaRev(q)); leidas = null; sueltaRespaldo(); guarda(); cierra(); repinta(); if (l.length) { var id = f.id; if (bien) aviso((l.length === 1 ? (l[0].r === 'no' ? t('anot_no', { x: l[0].n }) : t('anotado', { n: l[0].n })) : t('anotados', { n: l.length })) + (q.length ? '. ' + t('quedan_r', { n: q.length }) : ''), function () { var x = D.una(id), y = JSON.parse(antes); x.inv = y.i; x.rev = (deRev ? [] : y.r).concat(todas); }); }
    },
    persona: function (e) { var p = D.una(ruta.id).inv.filter(function (x) { return x.id === e.dataset.id; })[0]; hojaPersona(JSON.parse(JSON.stringify(p))); },
    'p-r': function (e) { per.n = $('#pn').value; if (per.r !== e.dataset.v) per.nota = ''; per.r = e.dataset.v; per._toc = 1; if (/si|tal/.test(per.r) && !(per.a + per.k)) per.a = 1; manten(function () { hojaPersona(per, per._nueva); }); },
    'p-n': function (e) { per.n = $('#pn').value; pon(per, e.dataset.v, (e.dataset.v === 'k' ? per.k : e.dataset.v === 'a' ? per.a : per.a + per.k) + +e.dataset.d); manten(function () { hojaPersona(per, per._nueva); }); },
    'p-t': function (e) { per.n = $('#pn').value; var n = e.dataset.v, i = per.t.findIndex(function (x) { return D.igual(x, n); }); if (i < 0) per.t.push(n); else per.t.splice(i, 1); manten(function () { hojaPersona(per, per._nueva); }); },
    'p-rec': function () { per._rec = true; per._es = 'otra'; A['p-ok'](); },
    'p-es': function (e) { var f = D.una(ruta.id), v = e.dataset.v; per._es = v; if (v !== 'otra') { var q = f.inv.filter(function (x) { return x.id === v; })[0]; per.id = q.id; per.g = q.g; per.ts = q.ts; per.nota = per.nota || q.nota || ''; if (!per.t.length) per.t = (q.t || []).slice(); per._nueva = 0; per._era = 1; if (D.nombreN(per.n) === D.nombreN(q.n) || per.n.length < q.n.length) { per.n = q.n; $('#pn').value = q.n; } } A['p-ok'](); },
    'p-ok': function () {
      per.n = E.limpio($('#pn').value, 80); if (!per.n) { var m = $('#m-pn'); m.textContent = t('falta_nombre'); m.hidden = false; $('#pn').focus({ preventScroll: true }); $('#pn').scrollIntoView({ block: 'center' }); return; }
      var ot = $('#pot'), x = ot ? E.limpio(ot.value, 60) : ''; if (x && !per.t.some(function (z) { return D.igual(z, x); })) per.t.push(x);
      var f = D.una(ruta.id), nv = per._nueva, yo = f.inv.filter(function (x) { return x.id === per.id; })[0];
      var ig = f.inv.filter(function (x) { return x.id !== per.id && (nv ? D.parecido(x.n, per.n) : Leer.nombre(x.n) === Leer.nombre(per.n) && yo && yo.n !== per.n); });
      if (ig.length && !per._es) {
        if (!nv) { per._es = 'otra'; $('#m-pn').textContent = t('mismo_n'); $('#m-pn').hidden = false; $('#pn').scrollIntoView({ block: 'center' }); return; }
        $('#iguales').innerHTML = '<p class="misma">' + t('misma') + '</p><div class="dosb">' + ig.slice(0, 4).map(function (q) { return '<button class="chico" data-a="p-es" data-v="' + q.id + '">' + esc(q.n) + ' (' + estado(q) + ')</button>'; }).join('') + '<button class="chico" data-a="p-es" data-v="otra">' + t('misma_no') + '</button></div>'; $('#iguales').scrollIntoView({ block: 'center' }); return;
      }
      if (/si|tal/.test(per.r) && !(per.a + per.k)) per.a = 1; if (per.r !== 'si') D.noVino(per);
      if (yo && yo.viejo && (per._rec || per.r !== yo.r || per.a !== yo.a || per.k !== yo.k)) delete per.viejo;
      var rec = per._rec; Object.keys(per).forEach(function (k) { if (k[0] === '_') delete per[k]; }); per.man = 1;
      var rv = f.rev || []; if (yo && per.r !== '?') f.rev = rv.filter(function (r) { return !(r.n && quienEs(f, r) === yo); });
      if (yo) f.inv = f.inv.map(function (x) { return x.id === per.id ? per : x; }); else { per.id = E.id(6); f.inv.push(per); }
      guarda(); listo(); repinta(); if (!bien) return; var cp = yo && JSON.stringify(yo), fid = f.id, pid = per.id; aviso(nv ? t('anotado', { n: per.n }) : rec ? t('reconfd', { x: per.n }) : t('guardado'), function () { var x = D.una(fid); x.rev = rv; x.inv = cp ? x.inv.map(function (y) { return y.id === pid ? JSON.parse(cp) : y; }) : x.inv.filter(function (y) { return y.id !== pid; }); });
    },
    'p-quita': function () { var f = D.una(ruta.id), i = f.inv.findIndex(function (x) { return x.id === per.id; }), p = f.inv[i], id = f.id, vi = f.vistos || []; f.inv.splice(i, 1);
      /* Sin esa persona, su mensaje se puede volver a leer. */
      f.vistos = vi.filter(function (k) { return (p.fir || []).indexOf(k) < 0; }); f.qui = (f.qui || []).concat({ i: i, p: p }).slice(-5); guarda(); listo(); repinta();
      quitados.push({ id: id, i: i, p: p, ts: Date.now() }); avisaQuitado(); },
    grupo: function () { hojaAvisos(t('aviso')); },
    av: function (e) { var f = D.una(ruta.id), a = avisos(f)[e.dataset.v]; if (a[0] === 'a_cambio') salio(f); mandaTexto(a[1]); },
    'av-c': function (e) { var f = D.una(ruta.id), a = avisos(f)[e.dataset.v]; if (a[0] === 'a_cambio') salio(f); copia(a[1]); }, 'abre-foto': function () { var a = $('#arch'); if (a) a.click(); },
    borrar: function () { hoja(t('borrar'), '<p>' + t('borrar_s', { x: esc(nombreF(D.una(ruta.id))), n: D.una(ruta.id).inv.length }) + '</p><button class="grande peligro" data-a="borrar-si">' + t('borrar_si') + '</button><button class="grande claro" data-a="cierra">' + t('cancelar') + '</button>'); },
    devuelve: function (e) { var f = D.una(ruta.id), q = idos(f).filter(function (x) { return x.p.id === e.dataset.id; })[0]; if (!q) return; callaAviso(); quitados = quitados.filter(function (x) { return x.p.id !== q.p.id; }); f.qui.splice(f.qui.indexOf(q), 1); f.inv.push(q.p); (q.p.fir || []).forEach(function (k) { (f.vistos = f.vistos || []).push(k); }); guarda(); repinta(); exito(t('de_vuelta', { x: q.p.n })); },
    'rec-fiesta': function () { var q = borradas.pop(); if (!q) return; callaAviso(); D.todo().fiestas.push(q.f); if (q.fo) D.foto(q.f.id, q.fo); guarda(); repinta(); exito(t('de_vuelta', { x: nombreF(q.f) })); },
    'borrar-si': function () { var d = D.todo(), id = ruta.id, fb = D.una(id), fo = D.foto(id); d.fiestas = d.fiestas.filter(function (f) { return f.id !== id; }); D.foto(id, ''); borradas.push({ f: fb, fo: fo }); guarda(); cierra(); inicio(); aviso(t('borrada'), function () { setTimeout(A['rec-fiesta'], 0); }); },
    'g-r': function (e) { var p = !invitado.r; invitado.r = e.dataset.v; manG(); if (p) window.scrollTo({ top: $('#gv').getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }); }, 'g-n': function (e) { var g = invitado, k = e.dataset.v; g[k] = Math.max(0, Math.min(60, g[k] + +e.dataset.d)); if (!(g.a + g.k)) g.a = 1; manG(); },
    'g-t': function (e) { var g = invitado, i = g.t.indexOf(e.dataset.v); if (i < 0) g.t.push(e.dataset.v); else g.t.splice(i, 1); manG(); }, 'g-idi': function (e) { invitado.idi = e.dataset.v; manG(); },
    'g-manda': function () { var g = invitado; g.n = E.limpio(g.n, 60); if (!g.n) { var m = $('#m-gn'); m.textContent = t('g_falta', 0, g.idi); m.hidden = false; $('#gn').setAttribute('aria-invalid', 'true'); $('#gn').focus(); return; } mandaRespGuarda(g); },
    'g-nuevo': function () { var g = invitado; invitado = { f: g.f, vista: g.vista, idi: g.idi, r: '', n: '', a: 1, k: 0, t: [], otra: '', nota: '', g: E.id(5), hecho: false }; manG(); },
    'g-otra': function () { mandaResp(invitado); }, 'g-cambia': function () { invitado.hecho = false; manG(); },
    'p-abre': function () { nuevoInvitado(E.leerInvitacion(E.invitacion(D.una(ruta.id)))); if (chat && chat.r) invitado.hecho = false; ir('invitado'); }, 'p-anota': function () { recibe(chat.r.url.replace(/^[^#]*/, '')); }
  };
  function hojaAvisos(tit, solo) {
    var f = D.una(ruta.id); hoja(tit, avisos(f).map(function (a, i) { if (solo && (!/a_cambio|a_falta|recordar/.test(a[0]) || a[2])) return ''; return '<div class="avi"><h3>' + t(a[0]) + '</h3><p id="av' + i + '">' + esc(a[1]).replace(/https:\/\/\S+/g, function (u) { return '<u>' + u.slice(8, 40) + '…</u>'; }) + '</p><button class="chico" data-a="av" data-v="' + i + '">' + icono('enviar') + t('por_wa') + '</button>' + ' <button class="chico" data-a="av-c" data-v="' + i + '">' + icono('copiar') + t('copiar_t') + '</button>' + '</div>'; }).join(''));
  }
  function visto(f, r) { var k = D.firma(r); f.vistos = f.vistos || []; if (k && f.vistos.indexOf(k) < 0) f.vistos.push(k); }
  function limpiaRev(l, deja) { return l.map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (!/^_(?:d|falta|enc|k)$/.test(k)) o[k] = r[k]; }); o.ok = !!(deja && r.ok); return o; }); }
  function filtra(v) { v = Leer.llano(v).replace(/\s+/g, ' ').trim(); $$('.gente li').forEach(function (l) { l.hidden = !!v && l.dataset.n.indexOf(v) < 0; }); $$('.grupo').forEach(function (g) { g.hidden = !!v && !$('li:not([hidden])', g); }); var ll = $('.llevan'); if (ll) ll.hidden = !!v; $('main').classList.toggle('busca', !!v); var nd = $('#nadie'), fr = D.una(ruta.id); nd.hidden = !v || !!$('.gente li:not([hidden])'); nd.textContent = t(fr && (fr.rev || []).some(function (r) { return Leer.llano(r.n).indexOf(v) >= 0; }) ? 'nadie_rev' : 'nadie'); }
  function mandaRespGuarda(g) { var m0 = D.mia(g.f.id); if (m0 && m0.n && !D.parecido(m0.n, g.n)) g.g = E.id(5); D.mia(g.f.id, { r: g.r, n: g.n, a: g.a, k: g.k, t: g.t, otra: g.otra, nota: g.nota, g: g.g, ver: E.version(g.f), hecho: true }); g.hecho = true; if (!PRUEBA) manG(); mandaResp(g); }
  /* Lo que propone la app ("Hielo") se ve en el idioma de quien mira; lo escrito a mano queda igual. */
  function tc(n, i) {
    var k = X.I[i || IDIOMA], q = Leer.llano(n).trim(), r = n; Object.keys(X.COSAS).some(function (tp) { return X.COSAS[tp].some(function (c) { if (c.some(function (x) { return Leer.llano(x).trim() === q; })) { r = c[k]; return true; } return false; }); }); return r;
  }
  function tcm(i) { return function (n) { return min1(tc(n, i)); }; }
  function vuelcaOtra() {
    var o = $('#otra'), n = o ? E.limpio(o.value.replace(/^\s*-+\s*/, ''), 60) : ''; if (o) o.value = ''; if (!n) return;
    /* "frijoles, arroz y 20 sillas" son tres cosas; "Arroz, 2 ollas" es una. */
    var par = /^\d/.test(n) ? [n] : n.split(/,(?!\s*\d)\s*/); if (par.length > 1) par = par.join('\n').replace(/\s+(?:y|and)\s+(?=[^\n]*$)/i, '\n').split('\n');
    par.forEach(function (x) { x = x.trim(); if (x) unaCosa(x); });
  }
  function unaCosa(n) {
    /* Lo que ya está en la lista de ideas se marca ahí, no en otro renglón. */
    var su = X.COSAS[b.tipo].map(function (c) { return c[X.I[b.idioma]]; }).filter(function (c) { return !/\d/.test(n) && Leer.llano(c).trim() === Leer.llano(n).trim(); })[0]; if (su) n = su;
    /* "10 sillas" con Sillas ya marcada: se queda el renglón que dice cuántas. */
    var ya = b.cosas.filter(function (c) { return D.igual(c.n, n); })[0]; if (ya) { if (/\d/.test(n)) ya.n = n; else setTimeout(function () { aviso(t('ya_cosa', { x: ya.n })); }, 0); return; } b.cosas.push({ n: n, c: 1 });
  }
  function sigue() { callaAviso();
    /* Si cambió el día, la hora o el lugar, quienes ya dijeron que sí tienen que volver a confirmar. */
    var ed = b._ed, v = ed && D.una(b.id), era = v && JSON.stringify(v), clave = function (x) { return [x.dia, x.hora, x.lugar].join('|'); }, cam = v && v.mandada && clave(v) !== clave(b);
    if (cam && v.antesDe && clave(v.antesDe) === clave(b)) {
      /* Volvió a lo que ya se había mandado: nadie tiene que reconfirmar. */
      cam = false; b.cambio = v.antesDe.cambio; b.suave = v.antesDe.suave; b.cambioTs = v.antesDe.ts; b.que = v.antesDe.que; b.antesDe = null; v.inv.forEach(function (p) { if (p.nv) delete p.viejo; delete p.nv; });
    }
    /* Con otro día, quien ya había llegado todavía no ha llegado. */
    if (v && v.dia !== b.dia) v.inv.forEach(function (p) {
      if (p.yaD && p.yaD.d === b.dia) { p.ya = true; p.eraR = p.yaD.r; p.eraV = p.yaD.v; p.r = 'si'; delete p.viejo; delete p.yaD; return; }
      if (p.ya) { p.yaD = { d: v.dia, r: p.eraR || p.r, v: p.eraV }; p.ya = false; if (p.eraR) p.r = p.eraR; delete p.eraR; delete p.eraV; } });
    if (cam) {
      b.antesDe = v.antesDe || { dia: v.dia, hora: v.hora, lugar: v.lugar, cambio: !!v.cambio, suave: !!v.suave, ts: v.cambioTs || 0, que: v.que || [] };
      var de = b.antesDe, min = function (h) { return h.split(':')[0] * 60 + +h.split(':')[1]; };
      b.que = ['dia', 'hora', 'lugar'].filter(function (k) { return de[k] !== b[k]; }); b.cambio = true; b.cambioTs = Date.now();
      /* Con otro día u otra hora muy distinta hay que volver a preguntar. Si es el mismo día, basta con avisar. */
      var fuerte = de.dia !== b.dia || Math.abs(min(de.hora) - min(b.hora)) > 120; b.suave = !fuerte && !(de.cambio && !de.suave);
      v.inv.forEach(function (p) { if (!fuerte) { if (p.nv) delete p.viejo; delete p.nv; } else if ((p.r === 'si' || p.r === 'tal') && !p.viejo && !p.ya) { p.viejo = true; p.nv = 1; } });
    }
    var f = guardaB(); if (ed) { aFiesta(f.id); if (bien) aviso(t('guardado'), function () { var l = D.todo().fiestas, i = l.findIndex(function (x) { return x.id === f.id; }); l[i] = JSON.parse(era); }); } else { pila = [{ p: 'inicio' }, { p: 'fiesta', id: f.id }]; ruta = { p: 'mandar', id: f.id }; b = null; pinta(); } }
  function repinta() { var y = scrollY, q = ($('#busca') || {}).value; pinta(); if (q && $('#busca')) { $('#busca').value = q; filtra(q); } scrollTo(0, y); }
  function manG() { var y = scrollY, a = document.activeElement, k = a && a.dataset ? [a.dataset.a, a.dataset.v, a.dataset.d] : 0; var c = $('.lam canvas'), hecho = invitado.hecho; ui.innerHTML = V.invitado(); if (c) { $('.lam').innerHTML = ''; $('.lam').appendChild(c); } scrollTo(0, y); if (a && a.id && document.getElementById(a.id)) document.getElementById(a.id).focus({ preventScroll: true }); else enfoca(ui, k); if (hecho) { var h = $('.hecho'); if (h) h.scrollIntoView({ block: 'nearest' }); } }
  function enfoca(r, k) { if (!k || !k[0]) return; var x = $$('[data-a="' + k[0] + '"]', r).filter(function (e) { return e.dataset.v === k[1] && e.dataset.d === k[2]; })[0]; if (x) x.focus({ preventScroll: true }); }
  function manten(fn) { var p = $('.panel'), y = p ? p.scrollTop : 0, a = document.activeElement, k = a && a.dataset ? [a.dataset.a, a.dataset.v, a.dataset.d] : 0, id = a && a.id, s0 = null, v0 = a && a.value; try { s0 = a.selectionStart; } catch (_) {} fn(); $('.hoja').classList.add('sin'); $('.panel').scrollTop = y; var z = id && document.getElementById(id); if (z && z !== a) { if (/pot|pn/.test(id)) z.value = v0; z.focus({ preventScroll: true }); try { if (s0 != null) z.setSelectionRange(s0, s0); } catch (_) {} if (z.className === 'num') z.select(); } else enfoca($('.hoja'), k); }

  document.addEventListener('click', function (ev) { var e = ev.target.closest && ev.target.closest('[data-a]'); if (!e || e.disabled) return;
    /* Si "Deshacer" se acaba de ir, el toque no debe caer en lo que había debajo. */
    if (ido && ev.detail && Date.now() < ido.h && ev.clientY >= ido.t) { ido = null; return; }

    /* Un doble toque en el botón de una hoja no debe abrir lo que quedó debajo. */
    /* Dos toques seguidos en el mismo lugar cuentan como uno: el segundo no debe caer en lo que apareció ahí. Solo los + y − se repiten. */
    var cl = [e.dataset.a, e.dataset.v, e.dataset.d, e.dataset.id].join('|'), mismo = ult && Math.abs(ev.clientX - ult[0]) < 30 && Math.abs(ev.clientY - ult[1]) < 30, seg = ev.timeStamp - (ult ? ult[2] : 0);
    if (mismo && ev.detail && (Date.now() < quieto || seg < 400 && !(cl === ult[3] && /^(?:cc|g-n|l-k|l-n|p-n)$/.test(e.dataset.a)))) { ult[2] = ev.timeStamp; return; }
    ult = [ev.clientX, ev.clientY, ev.timeStamp, cl]; var f = A[e.dataset.a]; if (f) { D.pone_al_dia(); ev.preventDefault(); f(e); } });
  document.addEventListener('submit', function (ev) {
    ev.preventDefault(); var s = ev.target.dataset.s;
    if (s === 'otra') { vuelcaOtra(); borra(); var y = scrollY; pinta(); scrollTo(0, y); $('#otra').focus(); }
    if (s === 'p-otra') { per.n = $('#pn').value; var x = E.limpio($('#pot').value, 60); if (x && !per.t.some(function (z) { return D.igual(z, x); })) per.t.push(x); manten(function () { hojaPersona(per, per._nueva); }); }
  });
  var esp = 0;
  document.addEventListener('input', function (ev) {
    var e = ev.target, d = e.dataset; if (e.maxLength >= 40 && e.value.length >= e.maxLength) aviso(t('tope', { n: e.maxLength }));
    if (d.f && b) { b[d.f] = d.f === 'edad' ? (e.value = e.value.replace(/^\s*-.*|[^\d].*$/g, '').slice(0, 3).replace(/^0+/, '')) : e.value; var m = $('#m-' + d.f); apaga(m); e.removeAttribute('aria-invalid'); if (d.f === 'idioma') { b.cosas.forEach(function (c) { c.n = tc(c.n, b.idioma); }); } clearTimeout(esp); esp = setTimeout(function () { grandes(); borra(); }, 60); }
    if (e.className === 'num') { var bn = entero(e.value); e.previousElementSibling.disabled = !(bn > 0); var fl = d.num === 'l-n' && e.closest('li'); if (fl) $$('.son,.ojo', fl).forEach(function (x) { x.hidden = true; }); }
    if (e.id === 'pn') $('#m-pn').hidden = true; if (/^(dia|hora)$/.test(e.id)) ['dia', 'hora', 'antes'].forEach(function (k) { var q = $('#m-' + k); apaga(q); $('#' + k) && $('#' + k).removeAttribute('aria-invalid'); });
    if (e.id === 'busca') filtra(e.value); if (e.id === 'tel' && $('#m-tel')) { $('#m-tel').hidden = true; e.removeAttribute('aria-invalid'); }
    if (d.g && invitado) { invitado[d.g] = e.value; if (d.g === 'n') { $('#m-gn').hidden = true; e.removeAttribute('aria-invalid'); } }
    if (d.l && leidas) { var r = leidas[d.l], antes = r.ok, fa = $('.fa', e.closest('li')); if (fa && e.value.trim()) fa.hidden = true; r.n = E.limpio(e.value, 80); r.ok = !!r.n && !!r.r && !r.duda; if (antes !== r.ok) { var li = e.closest('li'); li.className = r.ok ? 'on' : ''; $('.marca2', li).setAttribute('aria-pressed', r.ok); var n = leidas.filter(function (x) { return x.ok; }).length, bt = $('[data-a=l-todo]'); bt.textContent = n ? t(n === 1 ? 'anotar_1' : 'anotar_n', { n: n }) : t('anotar'); if (r.ok) $('#sinmarca').hidden = true;  } }
  });
  document.addEventListener('focusin', function (ev) { if (ev.target.className === 'num') ev.target.select(); });
  document.addEventListener('change', function (ev) {
    var q = ev.target; if (q.dataset.num) {
var v = entero(q.value), k = q.dataset.v; var gm = q.dataset.num === 'g-n', max = gm ? 60 : 999, pasa = v > max; if (pasa) { v = max; setTimeout(function () { aviso(t('max_n', { n: max }, gm && invitado ? invitado.idi : 0)); }, 300); }
      if (q.dataset.num === 'l-n') { if (v > 0) { var l = leidas[k]; l.tocada = 1; l.cero = l.duda = false; if (v !== l.a + l.k) pon(l, 'n', v); l.ok = !!l.n && !!l.r; } var fz = D.una(ruta.id); setTimeout(function () { if (leidas) manten(function () { hojaLeidas(fz); }); }, 260); return; }
      if (q.dataset.num === 'p-n') { per.n = $('#pn').value; if (v >= 0) pon(per, k, v); setTimeout(function () { if ($('#pn') && per) manten(function () { per.n = $('#pn').value; hojaPersona(per, per._nueva); }); }, 260); return; }
      if (v >= 0) invitado[k] = v; if (!(invitado.a + invitado.k)) invitado.a = 1; setTimeout(function () { if (invitado && ruta.p === 'invitado') manG(); }, 260); return;
    }
    var ln = ev.target.dataset.l;
    if (ln && leidas) {
      /* Al decir quién es, se ve de una vez cuántos quedarían. */
      var y = leidas[ln], yf = D.una(ruta.id), yn = y.a + y.k; suelta(y); if (y.n) encaja(yf, y); y._enc = yn !== y.a + y.k || !!(y.n && quienEs(yf, y)); y.ok = !!y.n && !!y.r && !y.duda;
      setTimeout(function () { if (leidas) manten(function () { hojaLeidas(yf); }); }, 260); return;
    }
    var lr = ev.target.dataset.lr;
    if (lr && leidas) { eligeR(leidas[lr], ev.target.value); return; }
    if (ev.target.id === 'tel' || ev.target.id === 'pais') { D.todo().tel = $('#tel').value; D.todo().pais = $('#pais').value; guarda(); }
    if (ev.target.id !== 'arch') return; var a = ev.target.files[0]; if (!a) return; var u = URL.createObjectURL(a), im = new Image();
    im.onload = function () { var k = Math.min(1, 1300 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); if (!D.foto(b.id, c.toDataURL('image/jpeg', .82))) aviso(t('no_guarda')); URL.revokeObjectURL(u); refresca(); };
    im.onerror = function () { aviso(t('foto_mal')); }; im.src = u;
  });
  var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(pintaTodo, 150); });
  window.addEventListener('hashchange', function () { if (recibe(location.hash)) limpiaUrl(); });
  function limpiaUrl() { if (!PRUEBA && /#r=/.test(location.hash)) try { history.replaceState({ n: hn }, '', location.pathname); } catch (_) {} }
  function alDia() { if (D.pone_al_dia() && /^(inicio|fiesta)$/.test(ruta.p) && !$('.hoja')) repinta(); }
  window.addEventListener('storage', alDia); document.addEventListener('visibilitychange', function () { if (!document.hidden) alDia(); });
  window.addEventListener('scroll', function () { var c = $('.chiquita'); if (c) c.classList.toggle('ve', $('.vista').getBoundingClientRect().bottom < 90); }, { passive: true });

  var g0 = D.todo().idioma, nav = (navigator.language || 'es').slice(0, 2);
  IDIOMA = g0 || (nav === 'ko' || nav === 'en' ? nav : 'es');
  rescata();
  /* Al recargar se queda en la misma fiesta. */
  var sigueEn = ''; try { var ne = performance.getEntriesByType('navigation')[0]; if (ne && ne.type === 'reload') sigueEn = sessionStorage.getItem('caigale.en') || ''; } catch (_) {}
  if (recibe(location.hash)) limpiaUrl();
  else {
    var bo = D.borrador();
    /* Si salió a la lista, el borrador espera en "Nueva invitación". */
    if (bo && bo.fuera && bo.b) { b = bo.b; bo = null; }
    if (bo && bo.b && bo.b.id && (!bo.b._ed || D.una(bo.b.id))) { b = bo.b; pila = b._ed ? [{ p: 'inicio' }, { p: 'fiesta', id: b.id }] : [{ p: 'inicio' }, { p: 'tipos' }]; ruta = { p: 'crear' }; }
    else if (sigueEn && D.una(sigueEn)) { pila = [{ p: 'inicio' }]; ruta = { p: 'fiesta', id: sigueEn }; }
    pinta();
  }
})();
