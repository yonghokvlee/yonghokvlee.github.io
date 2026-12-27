import { gente as dibuja, TIPOS, piel } from './animales.js'; import * as musica from './musica.js'; import { ROPAS } from './cara.js'; import * as tel from '../telefono.js';
import { T, POR } from './textos.js'; import { TIPOS_X } from './tipos.js'; import * as juntos from './juntos.js'; import { grupo, G } from './grupo.js'; import { privado, CORREO } from '../privado.js';
for (const l in T) Object.assign(T[l], TIPOS_X[l], { j: juntos.J[l], g: G[l] });
const $ = document.getElementById('app'), q = s => $.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Si el teléfono no deja guardar (bloqueado o lleno), la partida sigue con lo que hay en memoria. Lo guardado que llegue dañado se ignora.
const aparte = {}, LISTAS = ['presos', 'giros', 'penas', 'amor', 'salvas', 'vistas', 'vistasYo', 'grupo', 'penasG', 'mimo', 'orden', 'yoD'], mem = {
  lee: k => { let v = null; try { v = k in aparte ? aparte[k] : JSON.parse(localStorage.getItem(k)); } catch { } return LISTAS.includes(k) && !Array.isArray(v) || k === 'yo' && typeof v !== 'string' || k === 'curso' && !v?.d?.d || k === 'soplo' && !v?.d || k === 'fiesta' && !(Array.isArray(v?.g) && v.reyes) || k === 'cursoJ' && !v?.s?.pts || k === 'cursoG' && !(Array.isArray(v?.v) && Array.isArray(v.g)) || k === 'grupo' && !v.every(p => p?.d?.length === 4) ? null : v; },
  pon: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); delete aparte[k]; } catch { aparte[k] = v; } },
};
let L = mem.lee('id') || mem.lee('cartas')?.idioma || ({ ko: 'ko', en: 'en' }[navigator.language.slice(0, 2)] || 'es'); if (!T[L]) L = 'es'; let X = T[L];
const COL = ['#CDEB45', '#8FC1FF', '#FFC02E', '#FF8064'], K = '#17150F', al = a => a[Math.floor(Math.random() * a.length)], baraja = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const SOLA = window.self === window.top, PROPIA = 99, ANTES = -2, clase = i => i === PROPIA ? 3 : Math.floor(i / POR) % 4, cosa = (d, i) => i === PROPIA ? [d.x, X.propiaExc, d.x, `“${d.x}”`, f(X.propiaLee, d)] : X.c[i], espera = ms => new Promise(r => setTimeout(r, ms)), 
  // {n} es el nombre; {N}, el nombre como se dice en coreano antes de una partícula (지훈 → 지훈이); con apellido no cambia.
  conI = n => { const c = n.charCodeAt(n.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 && n.length < 3 ? n + '이' : n; }, f = (s, d) => s.replace(/\{(\w)\}/g, (_, k) => d[k] ?? conI(d[k.toLowerCase()]));

// ---- sonido: todo sintetizado, sin archivos
let ac; const nota = (a, b, d, v, tipo = 'sine') => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = tipo; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(); o.stop(t + d); } catch { } };
const son = { tic: () => nota(520, 380, .06, .12, 'triangle'), sello: () => { nota(150, 45, .28, .6); nota(900, 120, .07, .18, 'square'); navigator.vibrate?.(50); }, pasa: () => { nota(420, 640, .12, .12); }, foto: () => { nota(2200, 300, .05, .25, 'square'); setTimeout(() => nota(1400, 200, .08, .2, 'square'), 90); navigator.vibrate?.([30, 60, 30]); } };

// ---- música de fondo: empieza con el primer toque; el botón de la portada la apaga y se recuerda
const suena = () => mem.lee('musica') !== 0;
document.addEventListener('click', () => { if (suena()) musica.pon(true); }, { once: true, capture: true });
const NOTA = si => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>${si ? '' : '<path d="M3 3l18 18"/>'}</svg>`;

// ---- el personaje: animal, adorno, color y ropa que escoge quien juega
const PARTES = [TIPOS, ['', 'lentes', 'gorra', 'moño', 'flor', 'audífonos', 'lentes de sol'], ROPAS, ['camisa', 'rayas', 'puntos', 'overol', 'chumpa', 'capucha']];
const CAJA = { cuerpo: [0, -30, 800, 1058], cara: [25, 35, 750, 750], ropa: [90, 640, 620, 460] }, gente = (d, cara, caja = CAJA.cuerpo) => dibuja(d, cara, caja);
const SUSTO = ['Explaining', 'ConcernedFear', 'Concerned', 'Tired'], ALIVIO = ['Cheeky', 'LoveGrin', 'SmileLol', 'Cute'], QUIETO = ['Suspicious', 'Calm', 'Blank', 'Smile'];
// La cara de la foto depende de la maña que ganó.
const CARAS = 'Cheeky Smile Tired ConcernedFear EyesClosed SmileTeeth Driven Cute Suspicious Blank Explaining Blank Concerned Explaining Contempt SmileBig Cheeky SmileTeeth Contempt Suspicious ConcernedFear SmileBig Explaining Cute LoveGrin Cheeky VeryAngry Explaining LoveGrinTeeth SmileLol Solemn Explaining Tired Cheeky SmileBig Driven SmileTeeth Contempt Smile EyesClosed Suspicious SmileBig Calm Explaining Blank SmileLol LoveGrin Concerned Cheeky Contempt Suspicious Calm ConcernedFear Smile Explaining Driven Blank Tired Cute Explaining Cheeky Angry ConcernedFear SmileLol'.split(' '), rostro = d => d.g.length ? CARAS[d.t] || 'Contempt' : 'Cute';

// ---- la foto que se manda, dibujada en un lienzo para que sea una sola imagen
const imagen = s => new Promise((r, e) => { const i = new Image(); i.onload = () => r(i); i.onerror = e; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
function parte(g, t, w) { const o = []; let l = ''; for (const p of t.split(' ')) { if (l && g.measureText(l + ' ' + p).width > w) { o.push(l); l = p; } else l = l ? l + ' ' + p : p; } o.push(l); return o; }
// Cómo terminó la partida de dos: el castigo, dicho por quien ganó, o el empate.
const remate = d => d.j.x ? f(X.j.pie, { x: d.j.x, y: d.j.y, p: X.penas[d.p] }) : `${X.j.empate} ${X.j.nada}`;
async function foto(d) {
  const W = 1080, H = 1440, c = document.createElement('canvas'), g = c.getContext('2d'), tit = L === 'ko' ? 'Lat,Han' : 'Sansita', pes = L === 'ko' ? 400 : 700, cuer = 'Albert,"Apple SD Gothic Neo","Noto Sans KR",sans-serif', col = d.g.length ? COL[clase(d.t)] : COL[0];
  await Promise.all([document.fonts.load(`${pes} 90px ${tit}`, X.marca + d.n), document.fonts.load('800 40px Albert'), document.fonts.load('400 40px Albert')]); c.width = W; c.height = H;
  g.fillStyle = col; g.fillRect(0, 0, W, H); const A = 905;
  g.fillStyle = '#17150f2b'; for (let y = 0; y < A; y += 18) for (let x = (y / 18 % 2) * 9; x < W; x += 18) { const r = 2 + 5.4 * (y / A); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const y = 190 + i * 180; g.fillRect(0, y, W, 7); }
  g.drawImage(await imagen(gente(d.d, rostro(d)).replace('<svg ', '<svg width="800" height="1058" ')), 215, 2, 690, 912);
  // cartel con el nombre
  g.save(); g.translate(560, 800); g.rotate(-.045); let t = 104; g.font = `${pes} ${t}px ${tit}`; while (g.measureText(d.n).width > 620) g.font = `${pes} ${--t}px ${tit}`; const sel = d.dia || (!d.g.length ? X.limpioSello : d.yo ? X.sello : X.marca), w = Math.max(430, g.measureText(d.n).width + 110); const caja = (m, k) => { g.fillStyle = k; g.beginPath(); g.roundRect(-w / 2 - m, -78 - m, w + 2 * m, 156 + 2 * m, 14 + m); g.fill(); }; caja(20, K); caja(11, '#fff'); caja(0, K); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d.n, 0, 6); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * (w / 2 - 62), -84, 44, 36, 0, 0, 7); g.fillStyle = piel(d.d); g.fill(); g.lineWidth = 10; g.strokeStyle = '#3A2116'; g.stroke(); g.beginPath(); for (const k of [-13, 13]) { g.moveTo(s * (w / 2 - 62) + k, -72); g.lineTo(s * (w / 2 - 62) + k, -56); } g.lineWidth = 7; g.lineCap = 'round'; g.stroke(); } g.restore();
  // sello
  g.save(); g.translate(1030, 96); g.rotate(.09); g.font = `${pes} ${d.dia ? 92 : 66}px ${tit}`; const sw = g.measureText(sel).width + 60; g.translate(-sw / 2, 0); g.fillStyle = K; g.beginPath(); g.roundRect(-sw / 2 - 8, -64, sw + 16, 128, 26); g.fill(); g.fillStyle = col === COL[3] ? COL[0] : COL[3]; g.beginPath(); g.roundRect(-sw / 2, -56, sw, 112, 20); g.fill(); g.fillStyle = K; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sel, 0, 4); g.restore();
  g.fillStyle = K; g.fillRect(0, A, W, 9); g.fillStyle = '#fff'; g.fillRect(0, A + 9, W, H - A - 9); g.fillStyle = K; g.textBaseline = 'alphabetic';
  if (d.dia) { let z = 132, l; do { g.font = `${pes} ${z -= 4}px ${tit}`; l = parte(g, X.c[d.t][0], 980); } while (l.length * z * 1.08 > 470 || l.some(x => g.measureText(x).width > 980)); l.forEach((x, i) => g.fillText(x, 50, A + 270 + (i - (l.length - 1) / 2) * z * 1.08 + z * .34)); return c; }
  const ap = d.g.length ? cosa(d, d.t)[2] : X.limpio; let z = 112, l; const corto = d.g.length > 1; do { g.font = `${pes} ${z}px ${tit}`; l = parte(g, ap, 970); z -= 4; } while (l.length > 2 || l.length === 2 && z > (corto ? 70 : 88) || l.some(x => g.measureText(x).width > 970)); let y = A + 40; for (const x of l) { y += z * 1.02; g.fillText(x, 52, y); }
  y += 26; const resto = d.g.filter(i => i !== d.t), linea = d.g.length ? (d.t === PROPIA ? f(X.propiaDesc, d) : X.c[d.t][0]) : f(X.limpioTxt, d); g.font = `600 50px ${cuer}`; for (const x of parte(g, linea, 970).slice(0, 3)) { y += 58; g.fillText(x, 54, y); }
  if (resto.length && y < H - 215) { y += 64; g.font = `800 44px ${cuer}`; g.fillText(X.otras(resto.length), 54, y); }
  { const pie = d.j ? remate(d) : !d.g.length ? X.pieLimpio : d.yo ? X.pieYo : X.castigo + ': ' + X.penas[d.p]; g.fillStyle = col; g.fillRect(0, H - 128, W, 128); g.fillStyle = K; g.fillRect(0, H - 136, W, 9); let s = 46; do g.font = `800 ${--s}px ${cuer}`; while (g.measureText(pie).width > 970); g.fillText(pie, 54, H - 48); }
  return c;
}

// ---- pantallas
// El cartel con el nombre: uno largo lleva letra más chica para que las manos no lo tapen.
const medida = n => Math.max(.36, Math.min(1, 7 / [...n].reduce((s, c) => s + (c > '\u1100' ? 1.5 : 1), 0))).toFixed(2);
const placa = d => `<div class="pla" style="--p:${piel(d.d)}"><span style="font-size:${Math.max(.5, medida(d.n))}em">${esc(d.n)}</span></div>`;
// Salir a media partida pide un segundo toque; si no llega, el botón vuelve a ser el de antes.
const seguro = b => { b.onclick = () => { if (b.dataset.s) return inicio(); b.dataset.s = 1; b.textContent = X.g.salir; aviso(X.sale); setTimeout(() => { delete b.dataset.s; b.textContent = X.inicio; }, 8000); }; };
const pregunta = () => { const b = q('.seguro'); if (!b || b.dataset.s) return false; b.click(); return true; };
// Tras cambiar de pantalla se ignoran los toques un instante: el segundo de un doble toque no debe elegir nada.
let cambio = 0, vuelta = null; // vuelta: a dónde lleva el botón atrás desde esta pantalla; sin ella, al inicio
$.addEventListener('click', e => { if (Date.now() - cambio < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
const pinta = (h, c = 0) => { cambio = Date.now(); if (casa && SOLA && !tel.nativo && history.state !== 1) history.pushState(1, ''); casa = false; vuelta = null; $.innerHTML = h; $.style.transform = ''; $.style.setProperty('--c', COL[c]); document.documentElement.lang = L; document.title = X.marca; };
// Las fotos guardadas antes de los animales traían números más altos: se acomodan a los de ahora.
const cabe = d => d.map((x, i) => x % PARTES[i].length), presos = () => (mem.lee('presos') || []).map(p => ({ ...p, d: cabe(p.d) })), quienSoy = () => mem.lee('yo') || '', color = d => d.g.length ? clase(d.t) : 0, repite = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
// Cada día una maña distinta en la portada; tocarla empieza con esa.
const deHoy = () => { const h = new Date(); return Math.floor(Date.UTC(h.getFullYear(), h.getMonth(), h.getDate()) / 864e5) * 29 % X.c.length; };
let casa = false;
async function inicio() {
  if (location.hash) history.replaceState(history.state, '', location.pathname);
  // Quien toca un dibujo de la portada sigue con ese mismo animal.
  const ya = presos(), soplo = mem.lee('soplo'), hoy = soplo ? soplo.i : deHoy(), deHoyA = [hoy * 7 % TIPOS.length, 0, hoy * 3 % ROPAS.length, hoy % 6], alb = album(), cursos = [['curso', c => f(X.sigueCon, c.d), c => { c.d.g = []; c.d.d = cabe(c.d.d); caza(c.d, null, c); }], ['cursoJ', c => f(X.sigueJ, c.d), c => duo(c.d, null, c.frente, c.s)], ['cursoG', () => X.sigueG, c => enGrupo(c)]].flatMap(([k, t, fn]) => { const c = mem.lee(k); return c ? [[t(c), () => fn(c)]] : []; });
  pinta(`<div class="top"><span class="idi">${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([k, n]) => `<button data-l="${k}" aria-pressed="${k === L}">${n}</button>`).join('')}</span><button class="mus" aria-label="${X.musica}" aria-pressed="${suena()}">${NOTA(suena())}</button></div><div class="casa"><div class="por"><h1>${X.marca}</h1><p>${X.lema}</p></div><div class="ej"><button class="mues hoy" aria-label="${esc(X.hoyEs + ': ' + X.c[hoy][0])}"><span>${X.mira}</span></button><ol>${X.pasos.map(t => `<li>${t}</li>`).join('')}</ol></div>${cursos.map(([t]) => `<button class="bt cu2">${esc(t)}</button>`).join('')}<button class="bt em ${cursos.length ? 'cl' : ''}">${dosLineas([X.empezar, X.empezarSub])}</button><button class="bt cl gr3"><span class="trio">${[[8, 0, 5, 1], [10, 4, 3, 0], [2, 1, 1, 5]].map(d => gente(d, 'Smile', CAJA.cara)).join('')}</span>${dosLineas(X.g.boton)}</button><button class="bt cl yo">${dosLineas([X.yo, X.yoSub])}</button><h2>${X.elige}</h2><div class="temas">${X.temas.map((t, c) => `<button data-c="${c}" style="--m:${COL[c]}"><i>${gente(...CARTEL[c], CAJA.cara)}</i><b>${t}</b><small>${X.temaEj[c]}</small></button>`).join('')}</div>${ya.length ? `<h2>${X.lista}</h2><div class="fila">${ya.map((d, i) => `<button class="mini" data-p="${i}" style="--m:${COL[color(d)]}"><i>${gente(d.d, rostro(d), CAJA.cara)}</i>${esc(d.n)}</button>`).join('')}</div>` : ''}${Object.keys(alb).length ? `<button class="bt cl alb">${dosLineas([X.album, X.de(Object.keys(alb).length, X.c.length)])}</button>` : ''}<button class="bt tx priv">${X.privado}</button></div>`); casa = true;
  q('.mus').onclick = e => { const si = !suena(), b = e.currentTarget; mem.pon('musica', si ? 1 : 0); musica.pon(si); b.innerHTML = NOTA(si); b.setAttribute('aria-pressed', si); };
  q('.gr3').onclick = () => { son.tic(); enGrupo(); }; q('.priv').onclick = () => { son.tic(); privacidad(); };
  $.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { L = b.dataset.l; X = T[L]; mem.pon('id', L); son.tic(); inicio(); });
  $.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { son.tic(); resultado(ya[+b.dataset.p], false); }); q('.em').onclick = () => { son.tic(); arma(); }; if (q('.alb')) q('.alb').onclick = () => { son.tic(); verAlbum(); }; $.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { son.tic(); arma({ tema: +b.dataset.c, dibujo: CARTEL[+b.dataset.c][0] }); }); q('.hoy').onclick = () => { son.tic(); if (soplo) mem.pon('soplo', null); arma({ primero: hoy, n: soplo?.n, dibujo: soplo?.d || deHoyA }); }; $.querySelectorAll('.cu2').forEach((b, i) => b.onclick = () => { son.tic(); cursos[i][1](); }); q('.yo').onclick = () => { son.tic(); arma({ yo: 1, n: quienSoy() }); };
  const m = q('.mues'), c = await foto({ n: soplo?.n || X.quienEs, d: soplo ? cabe(soplo.d) : deHoyA, g: [hoy], t: hoy, p: 0, dia: soplo ? X.soploEs : X.hoyEs }); m.prepend(c);
}
// Un aviso corto que se quita solo.
const aviso = t => { q('.aviso')?.remove(); const e = document.createElement('div'); e.className = 'aviso'; e.setAttribute('role', 'status'); e.textContent = t; $.append(e); setTimeout(() => e.remove(), 2400); };
$.addEventListener('beforeinput', e => { const i = e.target; if (i.maxLength > 0 && /^insert/.test(e.inputType) && i.value.length + (e.data?.length || 1) - (/Composition/.test(e.inputType) ? e.data.length - 1 : 0) > i.maxLength + i.selectionEnd - i.selectionStart) aviso(f(X.tope, { n: i.maxLength })); });
// Tocar la foto la muestra en grande.
const grande = src => { const v = document.createElement('div'); v.className = 'velo gra'; v.innerHTML = `<img alt="" src="${src}">`; v.onclick = () => v.remove(); $.append(v); };
$.addEventListener('click', e => { if (e.target.matches('.res .afi img, .env img')) { son.tic(); grande(e.target.src); } });
// Un botón que borra pide un segundo toque.
const dosToques = (b, seguro, fn) => { b.onclick = () => { son.tic(); if (b.dataset.s) return fn(); b.dataset.s = 1; b.textContent = seguro; }; };
const flash = () => { son.foto(); const x = document.createElement('div'); x.className = 'flash'; $.append(x); setTimeout(() => x.remove(), 600); };
const enGrupo = previo => grupo({ $, X: () => X, mem, f, esc, gente, piel, COL, clase, son, al, baraja, espera, repite, placa, seguro, TIPOS, ROPAS, CAJA, pinta, inicio, imagen, saca, escoge, manda, flash, reparte: () => reparte(null, 'vistas'), fuente: () => L === 'ko' ? [400, 'Lat,Han'] : [700, 'Sansita'], idioma: () => L, vuelve: fn => { vuelta = fn; } }, previo);
// Aquí no hay recordatorio, y el contacto sale cuando exista la dirección pública.
function privacidad() {
  const l = privado[L].filter((_, i) => i !== 5 && (i !== 8 || CORREO));
  pinta(`<div class="top"><h2>${X.privado}</h2><button class="in">${X.inicio}</button></div><div class="casa leer">${l.map(([t, p]) => `<h3>${t}</h3><p>${p}</p>`).join('')}<button class="bt cl bor">${X.borrar[0]}</button></div>`); $.style.setProperty('--c', '#fff'); q('.in').onclick = inicio;
  dosToques(q('.bor'), X.borrar[1], () => { try { localStorage.clear(); } catch { } for (const k in aparte) delete aparte[k]; mem.pon('id', L); inicio(); aviso(X.borrado); });
}
// Al borrar un test se van sus apodos, salvo los que también sacó otra persona.
function olvida(d, k) { const l = presos().filter((_, i) => i !== k), alb = album(), ap = apuestas(); for (const i of d.g) if (alb[i] === d.n) { const o = l.find(x => x.g.includes(i)); if (o) alb[i] = o.n; else delete alb[i]; } delete ap[llave(d)]; mem.pon('apuestas', ap); mem.pon('album', alb); mem.pon('presos', l); }
// Los apodos que ya salieron: { número de la maña: nombre de quien la tenía }.
const album = () => mem.lee('album') || Object.fromEntries(presos().flatMap(d => d.g.filter(i => i !== PROPIA).map(i => [i, d.n]))), lleva = (alb, c) => [Object.keys(alb).filter(i => clase(+i) === c).length, X.c.length / 4];
// La cara de cada tema en la portada: [personaje, gesto].
const CARTEL = [[[6, 0, 1, 1], 'Tired'], [[1, 5, 0, 0], 'Blank'], [[11, 0, 3, 5], 'Cheeky'], [[7, 0, 5, 2], 'ConcernedFear']];
function verAlbum(volver) {
  const alb = album();
  pinta(`<div class="top"><h2>${X.album}</h2><button class="in">${X.inicio}</button></div><div class="casa"><p>${X.albumP}</p>${X.temas.map((t, c) => `<section style="--m:${COL[c]}"><h3>${t}<small>${X.de(...lleva(alb, c))}</small></h3><ul>${X.c.map((x, i) => clase(i) === c && alb[i] ? `<li><b>${esc(x[2])}</b>${esc(alb[i])}</li>` : '').join('')}</ul><div class="fal" aria-hidden="true">${'<i>?</i>'.repeat(lleva(alb, c)[1] - lleva(alb, c)[0])}</div><button class="bt cl" data-c="${c}">${X.probar}</button></section>`).join('')}</div>`);
  vuelta = volver; q('.in').onclick = () => { son.tic(); inicio(); }; $.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { son.tic(); arma({ tema: +b.dataset.c }); });
}
function arma({ yo = 0, n: previo = '', primero, dibujo, tema, ultimo, v } = {}) {
  if (yo) dibujo ??= mem.lee('yoD')?.length === 4 ? mem.lee('yoD') : null;
  const d = dibujo ? cabe(dibujo) : [0, 0, 2, 3].map((k, i) => i === 1 ? 0 : Math.floor(Math.random() * PARTES[i].length)), pista = yo ? X.nombreYo : X.nombre; let tab = 0;
  pinta(`<div class="top"><h2>${primero != null ? `<small>${esc(X.c[primero][yo ? 3 : 0])}</small>` : tema != null ? `<small>${X.temas[tema]}</small>` : ''}${yo ? X.quienYo : X.quien}</h2><button class="in">${X.inicio}</button></div><div class="cam"><div class="fig"></div><label class="pla"><input maxlength="40" autocomplete="off" aria-label="${pista}" placeholder="${pista}" value="${esc(previo)}"></label></div><div class="arma ${tema != null || primero != null ? "te" : ""}"><p>${yo ? X.parecidoYo : X.parecido}</p><div class="tabs" role="tablist">${X.tabs.slice(0, 3).map((t, i) => `<button role="tab" data-t="${i}">${t}</button>`).join('')}</div><div class="tira"></div><div class="pie">${yo || ultimo ? `<button class="bt ok ${ultimo ? 'ju2' : ''}">${yo ? X.listoYo : X.listo}</button>` : `<div class="dos ca"><button class="bt cl ok ju2">${dosLineas(X.j.aqui)}</button><button class="bt cl ok">${dosLineas(X.j.lejos)}</button></div>${tema != null || primero != null ? `<button class="bt tx mio">${X.yo}</button>` : ''}`}</div></div>`);
  const fig = () => { q('.fig').innerHTML = gente(d, 'Smile'); q('.pla').style.setProperty('--p', piel(d)); }, tira = () => { $.querySelectorAll('.tabs button').forEach((b, i) => b.setAttribute('aria-selected', i === tab)); const t = q('.tira'); t.innerHTML = PARTES[tab].map((n, i) => `<button class="cu" data-i="${i}" aria-label="${tab === 2 ? X.tabs[2] + ' ' + (i + 1) : n || X.sin}" aria-pressed="${d[tab] === i}">${tab === 2 ? `<i style="background:${n}"></i>` : n ? gente(d.map((x, j) => j === tab ? i : x), 'Calm', tab === 3 ? CAJA.ropa : CAJA.cara) : X.sin}</button>`).join(''); { const e = t.querySelector('[aria-pressed=true]'); t.scrollLeft = e ? e.offsetLeft - t.offsetLeft - 110 : 0; } t.querySelectorAll('button').forEach(b => b.onclick = () => { d[tab] = +b.dataset.i; son.tic(); fig(); t.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); repite(q('.fig'), 'brinca'); }); };
  fig(); tira(); if (q('.mio')) q('.mio').onclick = () => { son.tic(); arma({ yo: 1, n: quienSoy(), tema, primero }); }; $.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { tab = +b.dataset.t; son.tic(); tira(); }); q('.in').onclick = inicio;
  const inp = q('input'), ancho = () => { inp.style.fontSize = `${medida(inp.value)}em`; }; inp.oninput = () => { ancho(); if (inp.value.trim()) q('.pla').classList.remove('mal'); }; ancho(); inp.onkeydown = e => { if (e.key === 'Enter') inp.blur(); };
  $.querySelectorAll('.ok').forEach(b => b.onclick = () => { const n = inp.value.trim(); if (!n) { inp.value = ''; ancho(); inp.focus(); inp.placeholder = X.falta; q('.pla').classList.add('mal'); repite(q('.pla'), 'susto'); return; } son.tic(); if (yo) { mem.pon('yo', n); mem.pon('yoD', d); } (ultimo ? (x, y) => duo(x, y, mem.lee('frente') !== 0) : b.matches('.ju2') ? prepara : caza)({ n, d, g: [], ...(ultimo && { a: ultimo === n ? ultimo + ' (2)' : ultimo, v }), ...(yo && { yo }), ...(tema != null && { m: tema }) }, primero); });
}
// ---- las dos personas con un solo teléfono: cómo ponerlo, la partida, el castigo y la foto
function prepara(d, primero) {
  const t = X.j; let frente = mem.lee('frente') !== 0;
  const di = (s, a) => esc(f(s, { ...d, a: a || t.vos }));
  pinta(`<div class="top"><h2>${t.pon}</h2><button class="in">${X.inicio}</button></div><div class="casa pre"><div class="mesa" style="--p:${piel(d.d)}"><b class="de n">${esc(d.n)}</b><i>${gente(d.d, 'Cheeky', CAJA.cara)}</i><b class="de a"></b></div><div class="seg">${t.silla.map((x, i) => `<button data-f="${i}">${x}</button>`).join('')}</div><label class="fir">${t.soy}<input maxlength="40" autocomplete="off" value="${esc(quienSoy())}"></label><ol class="reg"></ol></div><div class="pie"><button class="bt va">${t.ya}</button></div>`);
  const i = q('.fir input'), ve = () => { const a0 = i.value.trim(), a = a0 && a0 === d.n ? a0 + ' (2)' : a0; q('.de.a').textContent = a || t.soy; q('.reg').innerHTML = t.reglas.map(x => `<li>${di(x, a)}</li>`).join(''); q('.mesa').classList.toggle('fr', frente); $.querySelectorAll('.seg button').forEach((b, k) => b.setAttribute('aria-pressed', !k === frente)); };
  ve(); i.oninput = ve; i.onkeydown = e => { if (e.key === 'Enter') i.blur(); }; q('.in').onclick = inicio; $.querySelectorAll('.seg button').forEach(b => b.onclick = () => { frente = b.dataset.f === '0'; mem.pon('frente', frente ? 1 : 0); son.tic(); ve(); });
  vuelta = () => arma({ n: d.n, dibujo: d.d, tema: d.m, primero });
  q('.va').onclick = () => { const a = i.value.trim(); if (!a) { i.placeholder = t.falta; i.focus(); return; } son.tic(); mem.pon('yo', a); duo({ ...d, a: a === d.n ? a + ' (2)' : a }, primero, frente); };
}
async function duo(d, primero, frente, previo) {
  const t = X.j, di = (s, m) => esc(f(s, { ...d, ...m })), lista = previo ? [] : [...reparte(primero, 'vistas', d.m), ...reparte(null, 'vistas', d.m)].filter((x, i, l) => l.indexOf(x) === i).slice(0, juntos.cuantas), { pts: [i, j], g, h } = await juntos.juega(d, lista, { $, X, f, esc, gente, piel, COL, clase, son, seguro, frente, mem, pinta, espera, repite, CARA: CAJA.cara, previo, guarda: s => mem.pon('cursoJ', { d, frente, s }) });
  const [x, y] = i > j ? [d.a, d.n] : i < j ? [d.n, d.a] : [], marcador = `${esc(d.a)} ${i} : ${j} ${esc(d.n)}`;
  // Si hay empate no hay castigo: se queda para la próxima. Los tres que salen se guardan para que no cambien al volver.
  let pen;
  const p = x ? await escoge(di(t.gana, { x }), (pen = previo?.pen || saca('penas', X.penas.length, 3), mem.pon('cursoJ', { ...mem.lee('cursoJ'), s: { ...mem.lee('cursoJ')?.s, pen } }), pen).map(k => [k, X.penas[k]]), { d, c: g.length ? clase(g[0]) : 0, cara: x === d.n ? 'SmileLol' : 'ConcernedFear', sub: `${marcador}. ${di(t.ganaP, { y })}`, gira: frente && (x === d.n) === !d.v }) : null;
  const r = { n: d.n, d: d.d, g, t: g.length ? al(g) : 0, p, j: { a: d.a, i, j, x, y, h, ...(d.v && { v: 1 }) }, ...(d.m != null && { m: d.m }) };
  mem.pon('cursoJ', null); mem.pon('presos', [r, ...presos()].slice(0, 30)); resultado(r, true);
}
// Escenario común: la persona arriba y una frase abajo con dos respuestas. "otro": quien contesta es la persona que cachó.
// Un botón de respuesta: arriba lo que se contesta, abajo lo que pasa si se toca.
const dosLineas = ([t, s], d) => `<b>${esc(f(t, d))}</b>${s ? `<small>${esc(f(s, d))}</small>` : ''}`;
async function escenas(d, lista, { si, no, preg, cara, alSi, alNo, feliz, sello, otro, giro, curso, guarda, salir = inicio }) {
  pinta(`<div class="cam"><div class="fig"></div>${placa(d)}<div class="paso" role="progressbar" aria-valuemax="${lista.length}">${lista.map(() => '<i></i>').join('')}</div><button class="sal">${X.inicio}</button><button class="sal ant iz" hidden>${X.anterior}</button></div><div class="caso"></div><div class="pie bl"><div class="dos"><button class="bt gr cl b0">${dosLineas(no, d)}</button><button class="bt gr si b1">${dosLineas(si, d)}</button></div></div>`);
  q('.sal').onclick = salir; if (salir !== inicio) q('.sal').textContent = X.volver; const cam = q('.cam'), fig = q('.fig'), pasos = $.querySelectorAll('.paso i'), dichos = curso?.dichos || [], desde0 = curso?.k || 0;
  for (let j = 0; j < desde0; j++) pasos[j].className = dichos.includes(lista[j]) ? 'si' : 'no';
  const sigue = () => cam.isConnected ? 0 : new Promise(() => { }); // si se fue al inicio, la partida se queda ahí
  const borra = k => { const j = dichos.indexOf(lista[k]); if (j >= 0) dichos.splice(j, 1); pasos[k].className = ''; if (giro?.ya && k === giro.k) { giro.ya = 0; delete d.y; if (giro.t === 'soplo') mem.pon('soplo', null); } guarda?.(k, dichos); };
  let pide = 0; q('.ant').onclick = () => { son.tic(); if (vuelta) vuelta(); else pide = 1; };
  // La escena de en medio que quedó a medias sale otra vez al volver.
  const enMedio = async k => { if (giro && k === giro.k && !giro.ya) { giro.ya = 1; await sigue(); await GIROS[dichos.length ? giro.t : 'fuga']({ d, cam, fig, dichos, pasos, lista, sigue, o: giro.o, g: giro }); guarda?.(k + 1, dichos); } };
  if (desde0) { $.style.setProperty('--c', COL[clase(lista[desde0 - 1])]); fig.innerHTML = gente(d.d, QUIETO[0]); await enMedio(desde0 - 1); }
  let fue = curso?.fue ?? null; // al regresar se marca lo que se había contestado
  for (let k = desde0; k < lista.length; k++) {
    const i = lista[k]; await sigue(); q('.ant').hidden = !k;
    $.style.setProperty('--c', COL[clase(i)]); q('.caso').innerHTML = `<h2>${esc(cosa(d, i)[cara])}</h2><p class="preg">${esc(preg)}</p>`; fig.innerHTML = gente(d.d, QUIETO[k % 4]); pasos[k].className = 'va';
    await espera(k ? 180 : 0); await sigue(); q('.dos').classList.remove('ya'); [0, 1].forEach(n => q('.b' + n).classList.toggle('fue', fue === n)); fue = null; const v = await new Promise(r => { q('.b0').onclick = () => r(0); q('.b1').onclick = () => r(1); vuelta = k ? () => r(-1) : salir === inicio ? null : salir; if (pide && k) r(-1); pide = 0; }); q('.b0').onclick = q('.b1').onclick = null;
    if (v < 0) { pasos[k].className = ''; fue = +dichos.includes(lista[k - 1]); borra(k - 1); k -= 2; continue; }
    // El botón de regresar, desde aquí, deja contestar otra vez la misma.
    let otraVez = false, acaba = null; vuelta = () => { otraVez = true; acaba?.(); }; q('.ant').hidden = false; q('.dos').classList.add('ya');
    const b = document.createElement('div'); b.className = 'dice' + (otro ? ' otro' : ''); pasos[k].className = v ? 'si' : 'no';
    if (v) dichos.push(i); guarda?.(k + 1, dichos); if (v) { son.sello(); if (sello) { const s = document.createElement('div'); s.className = 'sel'; s.textContent = sello; cam.append(s); } } else son.pasa();
    fig.innerHTML = gente(d.d, al(feliz(v) ? ALIVIO : SUSTO)); repite(fig, v ? 'susto' : 'brinca'); await espera(v && sello ? 340 : 100); await sigue(); q('.sel')?.remove(); b.innerHTML = esc(v ? alSi(i) : alNo(k)); cam.append(b);
    // Un toque adelanta la respuesta, pero nunca contesta la siguiente.
    await new Promise(r => { const fin = () => { clearTimeout(t); $.removeEventListener('click', salta, true); r(); }, t = setTimeout(fin, otraVez ? 0 : 400 + b.textContent.length * 22), desde = Date.now(), salta = e => { if (e.target.matches('.sal')) return; e.stopPropagation(); if (Date.now() - desde > 220) fin(); }; acaba = fin; $.addEventListener('click', salta, true); }); vuelta = null; b.remove(); fig.className = 'fig'; if (otraVez) { fue = v; borra(k); k--; continue; }
    await enMedio(k);
  }
  return dichos;
}
// ---- a media partida la persona hace algo: se escapa, ofrece un café o contraataca. Uno por partida, y va rotando.
const siguienteGiro = d => { const o = presos().find(x => !x.yo && x.n.toLowerCase() !== d.n.toLowerCase()), [i] = saca('giros', 4, 1), t = ['contra', 'soborno', 'fuga', 'soplo'][mem.lee('giros').length === 1 && !o ? 0 : i]; return { t: t === 'soplo' && !o ? 'contra' : t, o, k: 2 + Math.floor(Math.random() * 4) }; };
const globo = async (cam, t) => { const b = document.createElement('div'); b.className = 'dice'; b.textContent = t; cam.append(b); await new Promise(r => { const fin = () => { clearTimeout(tope); $.removeEventListener('click', salta, true); r(); }, tope = setTimeout(fin, 1300 + t.length * 30), desde = Date.now(), salta = e => { if (e.target.matches('.sal')) return; e.stopPropagation(); if (Date.now() - desde > 220) fin(); }; $.addEventListener('click', salta, true); }); b.remove(); };
async function plantea({ d, cam, fig, sigue }, [t, si, no, trasSi, trasNo], cara, [subSi, subNo], extra) {
  q('.dos').classList.remove('ya'); const b0 = q('.b0'), b1 = q('.b1'), antes = [b0.innerHTML, b1.innerHTML]; cam.classList.add('giro'); son.pasa(); fig.innerHTML = gente(d.d, cara); repite(fig, 'brinca'); q('.caso').innerHTML = `${extra ? `<small>${esc(extra)}</small>` : ''}<h2>${esc(t)}</h2>`; b0.className = b0.className.replace(' fue', ''); b1.className = b1.className.replace(' fue', ''); b0.innerHTML = dosLineas([si, subSi], d); b1.innerHTML = dosLineas([no, subNo], d); $.querySelector('.dos').classList.add('largo'); q('.caso').classList.add('gi');
  await espera(420); await sigue(); const v = await new Promise(r => { b0.onclick = () => r(1); b1.onclick = () => r(0); }); b0.onclick = b1.onclick = null; v ? son.sello() : son.tic(); q('.dos').classList.add('ya');
  fig.innerHTML = gente(d.d, v ? 'SmileLol' : 'Contempt'); repite(fig, 'brinca'); await globo(cam, v ? trasSi : trasNo); await sigue(); cam.classList.remove('giro'); [b0.innerHTML, b1.innerHTML] = antes; $.querySelector('.dos').classList.remove('largo'); q('.caso').classList.remove('gi'); return v;
}
// Si se regresó a cambiar una respuesta, la escena vuelve a hablar de la misma maña mientras siga marcada.
const sobre = o => o.g.i = o.dichos.includes(o.g.i) ? o.g.i : o.dichos.at(-1);
const suelta = o => { const i = o.dichos.pop(); if (i != null) o.pasos[o.lista.indexOf(i)].className = 'no'; };
const GIROS = {
  async soplo(o) { const i = sobre(o); if (await plantea(o, X.giro.soplo.map(x => f(x, { o: o.o.n })), 'Driven', X.giro.subs.soplo, X.c[i][0])) mem.pon('soplo', { n: o.o.n, d: o.o.d, i }); },
  async soborno(o) { if (await plantea(o, X.giro.soborno, 'Cute', X.giro.subs.soborno, X.c[o.dichos.at(-1)][0])) suelta(o); },
  async contra(o) { const i = sobre(o); if (await plantea(o, X.giro.contra, 'Driven', X.giro.subs.contra, X.c[i][0])) o.d.y = i; },
  async fuga(o) {
    const { d, cam, fig, sigue } = o;
    const [t, pista, ay, burla] = X.giro.fuga, d0 = o.dichos.length, dos = q('.dos'), pla = q('.cam .pla'); cam.classList.add('giro'); dos.style.visibility = pla.style.visibility = 'hidden'; q('.caso').innerHTML = `<h2>${esc(f(t, d))}</h2><small>${pista} <span class="van"><i></i><i></i></span></small>`; son.pasa(); fig.innerHTML = gente(d.d, 'Cheeky'); fig.classList.add('huye');
    let n = 0, x = 50; const mueve = () => { x = x < 50 ? 62 + Math.random() * 18 : 20 + Math.random() * 18; fig.style.left = x + '%'; fig.style.bottom = -4 - Math.random() * 26 + '%'; }; mueve(); const vaiven = setInterval(mueve, 900);
    const gano = await new Promise(r => { const fin = g => { clearTimeout(tope); r(g); }, tope = setTimeout(() => fin(false), 6000); fig.onpointerdown = () => { son.tic(); q('.van i:not(.si)').className = 'si'; if (++n >= 2) fin(true); else { fig.innerHTML = gente(d.d, al(SUSTO)); mueve(); } }; });
    clearInterval(vaiven); fig.onpointerdown = null; await sigue(); fig.classList.remove('huye'); fig.style.left = fig.style.bottom = ''; pla.style.visibility = ''; if (gano) son.sello(); else son.pasa(); const nada = !gano && !d0; fig.innerHTML = gente(d.d, gano ? 'ConcernedFear' : 'SmileLol'); await globo(cam, gano ? ay : nada ? burla : X.escapo); await sigue(); dos.style.visibility = ''; cam.classList.remove('giro');
  },
};
// Saca n de una lista sin repetir hasta que hayan salido todas.
function saca(clave, total, n, menos = []) { let v = (mem.lee(clave) || []).filter(i => i < total); const libres = () => baraja([...Array(total).keys()].filter(i => !v.includes(i) && !menos.includes(i))); let l = libres().slice(0, n); if (l.length < n) { v = l; l = [...l, ...libres()].slice(0, n); } mem.pon(clave, [...v, ...l]); return l; }
// Primero salen las que nunca han salido: con ocho por persona, no se repite nada hasta la novena.
function reparte(primero, clave, tema) { let v = mem.lee(clave) || []; const cu = tema == null ? 2 : POR, o = baraja((tema == null ? [0, 1, 2, 3] : [tema]).flatMap(c => { const de = v => baraja([...X.c.keys()].filter(i => clase(i) === c && !v.includes(i))); let l = de(v).slice(0, cu); if (l.length < cu) { v = v.filter(i => clase(i) !== c || l.includes(i)); l = [...l, ...de(v).slice(0, cu - l.length)]; } return l; })); if (primero != null) { const j = o.indexOf(primero); o.splice(j < 0 ? o.findIndex(i => clase(i) === clase(primero)) : j, 1); o.unshift(primero); } mem.pon(clave, [...new Set([...v, ...o])]); return o; }
async function caza(d, primero, curso) {
  const yo = d.yo, sal = saca('salvas', X.salva.length, POR).map(i => X.salva[i]), lista = curso?.lista || reparte(primero, yo ? 'vistasYo' : 'vistas', d.m), giro = curso ? curso.giro : yo ? null : siguienteGiro(d), guarda = (k, dichos) => mem.pon('curso', { d, lista, giro, k, dichos }); if (!curso) guarda(0, []);
  for (let c = curso; ;) {
  d.g = await escenas(d, lista, { giro, curso: c, guarda, si: yo ? X.soyYo : X.hace, no: yo ? X.noSoyYo : X.nohace, preg: yo ? X.pregYo : f(X.preg, d), cara: yo ? 3 : 0, alSi: i => X.c[i][1], alNo: k => yo ? X.niegoYo[k % 4] : sal[k], feliz: v => !v, sello: yo ? X.sello : X.si });
  if (!d.g.length) { d.t = 0; mem.pon('presos', [d, ...presos()].slice(0, 30)); return resultado(d, true); }
  d.t = await escoge(yo ? X.peorYo : X.peor, d.g.map(i => [i, X.c[i][yo ? 3 : 0]]), { d, propia: 1, sub: X.peorSub, ultima: 1 }); if (d.t !== ANTES) break;
    const k = lista.length - 1, si = d.g.includes(lista[k]); c = { k, dichos: d.g.filter(i => i !== lista[k]), fue: +si }; if (giro?.k === k) giro.ya = 0; guarda(k, c.dichos);
  }
  if (d.t === PROPIA) d.g.push(PROPIA);
  if (!yo) {
    const usadas = mem.lee('penas') || [], suya = [[5, 9], [1, 12], [6, 8], [7, 15]][clase(d.t)].find(i => !usadas.includes(i));
    d.p = suya ?? saca('penas', X.penas.length, 1)[0]; if (suya != null) mem.pon('penas', [...usadas, suya]); d.b = saca('amor', X.amor.length, 1)[0];
  }
  mem.pon('album', album()); mem.pon('presos', [d, ...presos()].slice(0, 30)); resultado(d, true);
}
const escoge = (t, o, { d, c = 0, cara, propia, sub, gira, arriba, ultima }) => new Promise(r => {
  pinta(`${cara && !arriba ? `<div class="cam"><div class="fig">${gente(d.d, cara)}</div>${placa(d)}<button class="sal">${X.inicio}</button></div>` : `<div class="top">${ultima ? `<button class="ult">${X.anterior}</button>` : '<span></span>'}<button class="sal">${X.inicio}</button></div>${arriba || ''}`}<div class="esc ${cara ? 'baja' : ''}"><h2>${t}</h2><p class="sub">${sub}</p>${o.map(([i, x]) => `<button class="op" data-i="${i}">${esc(x)}</button>`).join('')}${propia ? `<form class="op prp"><label>${X.propia}<input maxlength="80" autocomplete="off" placeholder="${d.yo ? X.propiaPhYo : X.propiaPh}"></label><button class="bt" hidden>${X.seguir}</button></form>` : ''}</div>`, c);
  if (gira) $.style.transform = 'rotate(180deg)'; // quien ganó está sentado del otro lado
  if (ultima) { vuelta = () => r(ANTES); q('.ult').onclick = () => { son.tic(); r(ANTES); }; }
  q('.sal').onclick = inicio; $.querySelectorAll('button.op').forEach(b => b.onclick = () => { son.sello(); r(+b.dataset.i); });
  if (propia) { const i = q('.prp input'); i.oninput = () => { q('.prp .bt').hidden = !i.value.trim(); q('.prp').scrollIntoView({ block: 'end' }); }; q('.prp').onsubmit = e => { e.preventDefault(); if (!i.value.trim()) return; d.x = i.value.trim(); son.sello(); r(PROPIA); }; }
});
// Qué tipo es: manda el tema con más mañas (en empate, el de la peor) y cuántas fueron.
function tipo(d) {
  const g = d.g.filter(i => i !== PROPIA), por = [0, 1, 2, 3].map(c => g.filter(i => clase(i) === c).length), max = Math.max(...por), t0 = d.q ?? d.t, c = por[clase(t0)] === max ? clase(t0) : por.indexOf(max);
  return { c, por, empate: por.filter(n => n === max).length > 1, t: X.tipos[c][g.length > 6 ? 2 : g.length > 3 || !d.j && d.m == null && por[c] > 1 ? 1 : 0][t0 % 2] };
}
const ficha = d => {
  const { c, por, t, empate } = tipo(d), temas = (d.m == null ? [0, 1, 2, 3] : [d.m]).filter(k => !d.j || d.j.h[k]), de = k => d.j ? d.j.h[k] : d.m == null ? 2 : POR;
  return `<div class="ti" style="--m:${COL[c]}">${d.m == null && !empate ? `<small>${X.masDe}: ${X.temas[c]}</small>` : ''}<h2>${t[0]}</h2><p>${t[1]}</p></div>${d.j ? '' : `<div class="bar">${temas.map(k => `<div style="--m:${COL[k]}"><b>${X.temas[k]}</b><i style="--n:${de(k)}"><u style="width:${por[k] / de(k) * 100}%"></u></i><small>${X.de(por[k], de(k))}</small></div>`).join('')}</div>`}<dl>${d.t === PROPIA ? '' : `<dt>${X.truco}</dt><dd>${X.trucos[d.t]}</dd>`}<dt>${X.choque}</dt><dd>${X.choques[c]}</dd></dl><h3>${d.yo ? X.todasYo : X.todas}</h3><ul class="cos">${d.g.map(i => i === PROPIA ? `<li><b>${esc(d.x)}</b></li>` : `<li><b>${esc(X.c[i][2])}</b>${esc(X.c[i][d.yo ? 3 : 0])}</li>`).join('')}</ul>`;
};
const bonito = (d, mio) => d.b == null ? '' : `<p class="am"><small>${mio ? X.dije : X.dijo}</small>${X.amor[d.b]}</p>`;
const tambien = (d, t) => d.y == null ? '' : `<p class="tb"><b>${esc(t)}:</b> ${esc(X.c[d.y][0])}</p>`;
// Todo cabe en el enlace: no hay servidor. En la versión de prueba dentro de Claude no se pone, porque nadie más podría abrirlo.
// a: lo que aceptó quien contesta; sin eso, el enlace es la acusación (o la confesión, si d.yo).
const liga = (d, a) => SOLA ? (tel.nativo ? 'https://yonghokvlee.github.io/cartas/www/' : location.href.split(/[?#]/)[0]) + (d ? '#c=' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([L, d.n, d.d, d.g, d.t, d.p ?? null, d.b ?? null, d.x || '', d.yo ? '' : quienSoy(), d.y ?? null, d.yo ? 1 : 0, a || null])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : '') : '';
function abre() {
  try {
    const [l, n, ds, g, t, p, b, x, s, y, yo, a] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(location.hash.slice(3).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))), ent = (v, m) => Number.isInteger(v) && v >= 0 && v < m, val = i => i === PROPIA ? !!x : ent(i, X.c.length);
    if (!T[l] || !n || ds.length !== 4 || !ds.every((v, i) => ent(v, PARTES[i].length)) || !g.length || g.length > 9 || !g.every(val) || !g.includes(t) || !(yo || ent(p, X.penas.length) && ent(b, X.amor.length)) || a && !a.every(i => g.includes(i))) return null;
    return { d: { n: String(n).slice(0, 40), d: ds, g, t, ...(yo ? { yo: 1 } : { p, b }), x: String(x).slice(0, 80), ...(ent(y, X.c.length) && { y }) }, de: String(s || '').slice(0, 40), l, a };
  } catch { return null; }
}
const apuestas = () => mem.lee('apuestas') || {}, llave = d => d.n + '|' + d.g.join();
async function resultado(d, nuevo, nuevos = 0) {
  if (nuevo) { mem.pon('curso', null); const alb = album(); for (const i of d.g) if (i !== PROPIA && !alb[i]) { alb[i] = d.n; nuevos++; } mem.pon('album', alb); }
  const c = await foto(d), hay = d.g.length, img = c.toDataURL('image/jpeg', .9);
  const guardado = presos().findIndex(x => llave(x) === llave(d)), quita = guardado < 0 ? '' : `<button class="bt tx bor1">${X.borraUno[0]}</button>`;
  const marca = d.j ? `<p class="mar"><span>${esc(d.j.a)}</span><b>${d.j.i} : ${d.j.j}</b><span>${esc(d.n)}</span></p>` : '', bajo = esc(f(X.j.apuestaP, d));
  pinta(`<div class="res ${hay ? '' : 'solo'}"><div class="top"><span></span><button class="in">${X.inicio}</button></div><div class="afi"><img alt="${esc(d.n)}: ${esc(hay ? cosa(d, d.t)[2] : X.limpio)}" src="${img}"></div>${hay ? `<div class="txt">${marca}${d.yo ? `<small>${X.espalda}</small>` : ''}${d.j || d.yo ? '' : `<fieldset><legend>${esc(f(X.j.apuesta, d))}</legend><small class="apu">${bajo}</small>${[...Array(hay + 1).keys()].map(k => `<button data-k="${k}" aria-pressed="${apuestas()[llave(d)] === k}">${k}</button>`).join('')}</fieldset>`}<p>${esc(cosa(d, d.t)[4])}</p>${ficha(d)}${d.j || hay < 2 ? '' : `<button class="bt cl peo">${X.otraPeor}</button>`}${d.j || d.yo ? '' : `<p class="am pe"><small>${X.castigo}</small>${X.penas[d.p]}<button data-o="p">${X.j.otraPena}</button></p>${bonito(d, true).replace('</p>', `<button data-o="b">${X.j.otroAmor}</button></p>`)}`}${tambien(d, f(X.yoTambien, d)).replace('</p>', ` <button class="quy">${X.g.quita}</button></p>`)}${nuevos ? `<button class="bt cl alb">${X.nuevos(nuevos)}</button>` : ''}${quita}</div>` : `<div class="txt">${marca}${quita}</div>`}</div><div class="pie bl">${d.j ? `<button class="bt ot">${esc(f(X.j.otra, d.j))}</button>` : ''}<button class="bt ${d.j ? 'cl' : ''} ma">${esc(d.yo || d.j ? X.mandarYo : f(X.mandar, d))}</button>${d.j ? '' : d.yo || !hay ? `<button class="bt tx em">${X.empezar}</button>` : `<button class="bt tx ve">${esc(f(X.ver, d))}</button>`}</div>`, color(d));
  if (nuevo) flash(); if (quita) dosToques(q('.bor1'), X.borraUno[1], () => { olvida(d, guardado); inicio(); aviso(X.borrado); });
  q('.in').onclick = inicio; const al2 = q('.alb'); if (al2) al2.onclick = () => { son.tic(); verAlbum(() => resultado(d, false, nuevos)); }; const ve = q('.ve'); if (ve) ve.onclick = () => { son.tic(); recibe(d, undefined, nuevos); }; const em = q('.em'); if (em) em.onclick = () => { son.tic(); arma(); };
  const ot = q('.ot'); if (ot) ot.onclick = () => { son.tic(); arma({ n: d.j.a, ultimo: d.n, v: !d.j.v, tema: d.m }); };
  $.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { son.tic(); mem.pon('apuestas', { ...apuestas(), [llave(d)]: +b.dataset.k }); $.querySelectorAll('[data-k]').forEach(o => o.setAttribute('aria-pressed', o === b)); });
  // Cambiar el castigo o el mensaje: se guarda y se vuelve a dibujar la foto en el mismo lugar.
  $.querySelectorAll('[data-o]').forEach(b => b.onclick = async () => { son.tic(); const l = presos(), k = l.findIndex(x => llave(x) === llave(d)), o = b.dataset.o, y = q('.res').scrollTop; d[o] = saca(o === 'p' ? 'penas' : 'amor', X[o === 'p' ? 'penas' : 'amor'].length, 1, [d[o]])[0]; if (k >= 0) { l[k] = d; mem.pon('presos', l); } await resultado(d, false, nuevos); q('.res').scrollTop = y; });
  if (q('.peo')) q('.peo').onclick = async () => {
    son.tic(); const l = presos(), k = l.findIndex(x => llave(x) === llave(d)), t = await escoge(d.yo ? X.peorYo : X.peor, d.g.map(i => [i, i === PROPIA ? d.x : X.c[i][d.yo ? 3 : 0]]), { d, sub: X.peorSub, ultima: 1 });
    if (t !== ANTES) { d.q ??= d.t; d.t = t; // el tipo sale de las respuestas: no cambia con la foto
      if (k >= 0) { l[k] = d; mem.pon('presos', l); } } resultado(d, false, nuevos);
  };
  if (q('.quy')) q('.quy').onclick = () => { son.tic(); const l = presos(), k = l.findIndex(x => llave(x) === llave(d)); delete d.y; if (k >= 0) { l[k] = d; mem.pon('presos', l); } q('.tb').remove(); };
  const frase = i => { if (i === PROPIA) return `“${d.x}”`; const x = cosa(d, i)[3]; return x[0].toUpperCase() + x.slice(1); };
  q('.ma').onclick = () => { son.tic(); manda(() => d.j ? f(X.j.msj, { n: d.n, ...d.j, r: remate(d) }) : d.yo && hay ? f(X.msjYo, { a: cosa(d, d.t)[2] }) : hay ? f(X.msj, { n: d.n, y: frase(d.t), p: X.penas[d.p].replace(/^./, c => c.toLowerCase()) }) : d.yo ? X.msjYoLimpio : f(X.msjLimpio, d), img, !d.yo && !d.j, hay && !d.j ? d : null); };
}
function manda(texto, img, firma, d, a) {
  let archivo; if (img) { const b = atob(img.split(',')[1]); archivo = new File([Uint8Array.from(b, c => c.charCodeAt(0))], 'foto.jpg', { type: 'image/jpeg' }); } const compartir = archivo && (tel.nativo || SOLA && navigator.canShare?.({ files: [archivo] }));
  const v = document.createElement('div'); v.className = 'velo'; cambio = Date.now(); v.innerHTML = `<div class="hoja"><div class="env">${img ? `<img alt="" src="${img}">` : ''}<blockquote></blockquote></div>${img ? `<small>${compartir ? (d && !d.yo ? X.liga : '') : SOLA ? '' : X.guarda}</small>` : ''}${firma ? `<label class="fir">${X.firma}<input maxlength="40" autocomplete="off" placeholder="${X.firmaPh}" value="${esc(quienSoy())}"></label>` : ''}${compartir ? `<button class="bt fo">${X.foto}</button>` : img && SOLA ? `<a class="bt cl gu" download="${esc(X.marca.replace(/[¡!]/g, ''))}.jpg" href="${img}">${X.guardaFoto}</a>` : ''}<a class="bt ${compartir ? 'cl' : ''}" target="_blank" rel="noopener">${X.wa}</a><button class="bt cl co">${X.copiar}</button><button class="bt tx ce">${X.cerrar}</button></div>`; $.append(v);
  const t = () => texto() + (firma && quienSoy() ? ` - ${quienSoy()}` : '') + (SOLA ? '\n' + liga(d, a) : ''), pon = () => { const [txt, url] = t().split('\n'), bq = v.querySelector('blockquote'); bq.textContent = txt; if (url) { const u = document.createElement('u'); u.textContent = url.replace(/^https?:\/\//, ''); bq.append(u); } v.querySelector('a[target]').href = 'https://wa.me/?text=' + encodeURIComponent(t()); }; pon(); const i = v.querySelector('input'); if (i) i.oninput = () => { mem.pon('yo', i.value.trim()); v.querySelector('.co').textContent = X.copiar; pon(); };
  v.onclick = async e => { if (e.target === v || e.target.matches('.ce')) v.remove(); else if (e.target.matches('.gu')) e.target.textContent = X.guardada; else if (e.target.matches('.fo')) (tel.nativo ? tel.compartirFoto(img, t()) : navigator.share({ files: [archivo], text: t() })).catch(() => { }); else if (e.target.matches('.co')) { let ok = true; try { await navigator.clipboard.writeText(t()); } catch { const a = document.createElement('textarea'); a.value = t(); v.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); } if (ok) e.target.textContent = X.copiado; } };
}
// Lo que ve quien recibe la foto: quién lo cachó, la foto, contesta una por una y se desquita.
async function recibe(d, de, nuevos) {
  const quien = de ?? quienSoy(), s = quien || X.anon, vuelve = () => { if (de == null) vuelta = () => resultado(d, false, nuevos); q('.in').onclick = () => { son.tic(); de != null ? inicio() : resultado(d, false, nuevos); }; }, arr = `<div class="top"><span></span><button class="in">${de != null ? X.inicio : X.volver}</button></div>`, c = await foto(d);
  pinta(`${arr}<div class="por lle"><h1>${esc(f(X.llega, { s })).replace('\n', '<br>')}</h1></div><div class="mues"><img alt="" src="${c.toDataURL('image/jpeg', .9)}"></div><p class="lp">${esc(f(X.llegaP, d))}</p><div class="pie"><button class="bt ab">${X.defender}</button></div>`, color(d)); vuelve(); son.foto(); await new Promise(r => q('.ab').onclick = r);
  const a = baraja([0, 1, 2, 3]); let k = 0; const dichas = await escenas(d, [...d.g.filter(i => i !== d.t), d.t], { si: X.admito, no: X.noAdmito, preg: f(X.pregLe, { s }), cara: 3, alSi: () => X.alAceptar[a[k++ % 4]], alNo: () => X.alNegar[a[k++ % 4]], feliz: v => v, otro: s, ...(de == null && { salir: () => resultado(d, false, nuevos) }) }), n = dichas.length, m = d.g.length;
  pinta(`${arr}<div class="cam"><div class="fig">${gente(d.d, n ? 'Cheeky' : 'Angry')}</div>${placa(d)}</div><div class="caso fin"><h2>${X.fin(n, m)}</h2><p>${X.finT[n === m ? 0 : n ? 1 : 2]}</p>${bonito(d)}${tambien(d, f(X.tambien, { s }))}</div><div class="pie bl"><button class="bt vg">${esc(quien ? f(X.venganza, { s }) : X.toca)}</button><button class="bt tx re">${X.responder}</button></div>`, color(d)); vuelve(); son.sello();
  q('.vg').onclick = () => { son.tic(); arma({ n: quien }); }; q('.re').onclick = () => { son.tic(); manda(() => X.resp(n, m), null, false, d, dichas); };
}
// Los enlaces de los tests de antes llegaban a esta misma dirección.
if (new URLSearchParams(location.search).has('v')) location.replace('tests.html' + location.search);
// Atrás: cierra la hoja, pregunta si hay partida, vuelve a la pantalla de antes o al inicio.
const regresa = () => { const v = [...$.querySelectorAll('.velo')].pop(); if (v) v.remove(); else if (!pregunta()) (vuelta || inicio)(); };
tel.atras(() => casa && !q('.velo') ? tel.cerrar() : regresa());
if ('serviceWorker' in navigator && location.protocol === 'https:' && SOLA && !tel.nativo) navigator.serviceWorker.register('sw.js').catch(() => { });
// Quien mandó la foto abre la respuesta: qué aceptó y qué no, una por una.
function respuesta(d, a) {
  pinta(`<div class="res"><div class="top"><span></span><button class="in">${X.inicio}</button></div><div class="por lle"><h1>${esc(f(X.llegaR, d)).replace('\n', '<br>')}</h1></div><div class="cam rs"><div class="fig">${gente(d.d, a.length ? 'Cheeky' : 'Angry')}</div>${placa(d)}</div>${apuestas()[llave(d)] == null ? '' : `<p class="lp">${apuestas()[llave(d)] === a.length ? X.j.acerto : X.j.fallo(apuestas()[llave(d)], a.length)}</p>`}<ul class="lis">${d.g.map(i => `<li class="${a.includes(i) ? 'si' : ''}"><span>${esc(cosa(d, i)[0])}</span><b>${a.includes(i) ? X.acepta : X.niega}</b></li>`).join('')}</ul></div><div class="pie bl"><button class="bt em">${X.empezar}</button><button class="bt tx yo">${X.yo}</button></div>`, color(d)); son.sello();
  q('.in').onclick = inicio; q('.em').onclick = () => { son.tic(); arma(); }; q('.yo').onclick = () => { son.tic(); arma({ yo: 1, n: quienSoy() }); };
}
async function confesion(d) {
  const c = await foto(d); pinta(`<div class="top"><span></span><button class="in">${X.inicio}</button></div><div class="por lle"><h1>${esc(f(X.confeso, d)).replace('\n', '<br>')}</h1></div><div class="mues"><img alt="" src="${c.toDataURL('image/jpeg', .9)}"></div><div class="pie"><button class="bt yo">${X.yoTb}</button><button class="bt cl ca">${esc(f(X.cazaA, d))}</button></div>`, color(d));
  q('.in').onclick = inicio; q('.yo').onclick = () => { son.tic(); arma({ yo: 1, n: quienSoy() }); }; q('.ca').onclick = () => { son.tic(); arma({ n: d.n, dibujo: d.d }); };
}
// El botón atrás del navegador regresa al inicio en vez de sacar de la página.
if (SOLA && !tel.nativo) addEventListener('popstate', () => { if (!casa || q('.velo')) regresa(); if (!casa) history.pushState(1, ''); });
addEventListener('hashchange', () => { if (location.hash.startsWith('#c=')) location.reload(); });
const llego = location.hash.startsWith('#c=') && abre();
if (llego) { if (!mem.lee('id')) { L = llego.l; X = T[L]; } llego.a ? respuesta(llego.d, llego.a) : llego.d.yo ? confesion(llego.d) : recibe(llego.d, llego.de); } else inicio();
