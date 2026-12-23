import { T, CUENTOS } from './textos.js';
import { HORAS, COCIDOS, BASES, SUELTOS, VECINOS, RECUERDOS, diaReal } from './datos.js';
import { Turno, partidaNueva, alDia, menuDe, novedades, siguientes, comprar, tipoDia, gusto, estrellas, esPrimero, clave, retoDia, vueltos, adivina, MONEDAS } from './motor.js';
import * as S from './sonido.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], img = n => window.ARTE?.[n] || `arte/${n}.webp`, url = n => `url("${img(n)}")`;
const LLAVE = 'siempre.v1', lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, guarda = () => { try { localStorage.setItem(LLAVE, JSON.stringify(p)); } catch {} };
let p = alDia(lee(LLAVE)) || partidaNueva(Date.now() % 1e6), idi = lee('siempre.idioma') || ({ ko: 'ko', en: 'en' }[(navigator.language || 'es').slice(0, 2)] || 'es'), t = T[idi], turno = null, ult = 0, vel = 1;
const vib = n => { try { navigator.vibrate?.(n); } catch {} };
const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
const foto = (k, c = '') => `<img src="${img(k)}" alt="" class="${c}">`;

$('#rejas').style.backgroundImage = url('reja'); $('#mos').style.backgroundImage = url('mostrador'); $('#per').style.backgroundImage = url('persiana'); $('#lumbre').style.backgroundImage = url('parrilla'); $('#mesa').style.backgroundImage = url('tabla');
$('#mar').innerHTML = '<i></i>'.repeat(12);

// ---------- la comida se dibuja por capas ----------
const ORDEN = ['pan', 'tostada', 'elote', 'huevo', 'salchicha', 'frijol', 'guacamol', 'repollo', 'queso', 'salsa', 'mayonesa', 'mostaza', 'ketchup'];
const capa = (base, k) => foto((base === 'tostada' ? 'r-' : 'l-') + k);
const plato = o => `<span class="plato">${[o.base, ...o.con].sort((a, b) => ORDEN.indexOf(a) - ORDEN.indexOf(b)).map(k => capa(o.base, k)).join('')}</span>`;
const tina = k => (SUELTOS.includes(k) ? 'c-' : 't-') + k;

// ---------- la cocina ----------
function cocina() {
  const m = turno ? turno.menu : menuDe(p), fuego = m.some(k => COCIDOS.includes(k)), na = p.mejoras.includes('parrilla') ? 4 : 3, nm = p.mejoras.includes('mesa') ? 3 : 2;
  $('#puesto').className = (fuego ? '' : 'frio ') + 'a' + na + ' m' + nm; $('#lumbre').innerHTML = '<button class="asa"></button>'.repeat(na); $('#mesa').innerHTML = '<button class="pla"></button>'.repeat(nm);
  const mitad = Math.ceil(m.length / 2); $('#tinas').innerHTML = [m.slice(0, mitad), m.slice(mitad)].map(f => `<div>${f.map(k => `<button class="tina ${SUELTOS.includes(k) ? 'su' : COCIDOS.includes(k) ? 'co' : k in BASES ? 'ba' : ''}" data-k="${k}">${foto(tina(k))}<span>${t.comida[k]}</span></button>`).join('')}</div>`).join('');
}
const asa = i => $('#lumbre').children[i], pla = i => $('#mesa').children[i], tinaDe = k => $(`.tina[data-k="${k}"]`);
$('#est').addEventListener('pointerdown', e => {
  const b = e.target.closest('button'); if (!b || !turno) return; e.preventDefault(); S.despertar(); quitaGuia();
  if (b.dataset.k) { b.classList.remove('to'); void b.offsetWidth; b.classList.add('to'); turno.tocar(b.dataset.k); } else if (b.classList.contains('asa')) turno.tocarParrilla([...b.parentNode.children].indexOf(b)); else turno.tocarMesa([...b.parentNode.children].indexOf(b));
});
const rect = n => { const a = $('#app').getBoundingClientRect(), r = n.getBoundingClientRect(); return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, w: r.width, h: r.height }; };
// Todo lo que se toca vuela hasta donde va.
function vuela(html, de, a, { w = 90, w2 = w, d = 260, alto = 50, gira = 0, fin } = {}) {
  if (calma) { fin?.(); return; } const A = rect(de), B = rect(a), n = document.createElement('div'); n.className = 'vuelo'; n.innerHTML = html; n.style.width = w + 'px'; $('#aire').append(n); const q = (x, y, s, g) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s}) rotate(${g}deg)`;
  n.animate([{ transform: q(A.x, A.y, 1, 0), easing: 'cubic-bezier(.2,.7,.5,1)' }, { transform: q((A.x + B.x) / 2, Math.min(A.y, B.y) - alto, (1 + w2 / w) / 2 * 1.12, gira / 2), easing: 'cubic-bezier(.5,0,.8,.4)' }, { transform: q(B.x, B.y, w2 / w, gira) }], { duration: d }).onfinish = () => { n.remove(); fin?.(); };
}
const pop = (n, k = 1.18, d = 220) => n?.animate([{ transform: `scale(${2 - k})` }, { transform: `scale(${k})` }, { transform: 'none' }], { duration: d, easing: 'ease-out' });
function chispas(n, col, cu = 8) { if (calma) return; const r = rect(n); for (let i = 0; i < cu; i++) { const c = document.createElement('i'), g = i / cu * 6.28 + Math.random(), d = 28 + Math.random() * 34; c.className = 'chi'; c.style.cssText = `left:${r.x}px;top:${r.y}px;background:${Array.isArray(col) ? col[i % col.length] : col}`; $('#aire').append(c); c.animate([{ transform: 'translate(-50%,-50%) scale(1.3)' }, { transform: `translate(${Math.cos(g) * d}px,${Math.sin(g) * d}px) scale(0)` }], { duration: 420 + Math.random() * 160, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => c.remove(); } }
const letrero = (n, x, col, c = '') => { const r = rect(n), W = $('#app').clientWidth, d = document.createElement('div'); d.className = 'dice rot ' + c; d.textContent = x; if (col) d.style.color = col; $('#aire').append(d); const m = d.offsetWidth / 2 + 6; d.style.left = Math.max(m, Math.min(W - m, r.x)) + 'px'; d.style.top = r.y - r.h * .3 + 'px'; d.animate([{ transform: 'translate(-50%,0) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-16px) scale(1.1)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-26px)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-46px)', opacity: 0 }], 1000).onfinish = () => d.remove(); };

// ---------- vecinos en la ventana ----------
const nodos = new Map(), X = [18, 50, 82];
const OJO = '<svg class="ojo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.800" fill="currentColor"/></svg>'; // tocar el globo enseña el pedido
const ingredientes = o => `<div class="ing">${o.con.map(k => foto('t-' + k)).join('')}</div>`;
function globo(c) {
  const tapado = c.modo === 'siempre' && !c.vio, tit = c.modo === 'antojo' ? '' : `<div class="t rot">${t.siempre}</div>`;
  if (tapado) return tit + OJO + '<div class="pa"><i></i></div>';
  return `${tit}<div class="pide">${c.plato ? `<div class="co">${plato(c.o)}${ingredientes(c.o)}</div>` : ''}${c.suelto ? `<div class="su">${foto('c-' + c.suelto)}</div>` : ''}</div><div class="pa"><i></i></div>`;
}
function ponGlobo(c) { const n = nodos.get(c.id); if (!n) return; let g = n.querySelector('.glo'); if (!g) { g = document.createElement('button'); g.className = 'glo'; g.onpointerdown = () => turno?.mirar(c); n.append(g); } g.innerHTML = globo(c); }
const cara = (n, v, e) => { n.querySelector('.f').src = img(`g-${v}-${e}`); };
function sale(c, n, espera = 480) { nodos.delete(c.id); n.querySelector('.glo')?.remove(); const d = c.lugar === 0 ? -1 : 1; n.style.zIndex = 0; n.animate([{ transform: 'none' }, { transform: `translateX(${d * 100}cqw)` }], { duration: calma ? 1 : 750, delay: espera, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }).onfinish = () => n.remove(); }
let visto = 0; // el dinero en pantalla sube cuando llegan las monedas
function hud() { $('#q').textContent = 'Q' + visto; if (!turno) return; const m = turno.metas, pct = x => { let a = 0; for (let i = 0; i < 3; i++) { if (x < m[i]) return (i + (x - a) / (m[i] - a)) / 3; a = m[i]; } return 1; }; $('#meta i').style.transform = `scaleX(${pct(turno.plata)})`; $$('#meta b').forEach((b, i) => b.classList.toggle('si', turno.medallas > i)); }
function monedas(de, n) { const k = Math.max(3, Math.min(9, Math.round(n / 6))), parte = n / k; let da = 0; for (let i = 0; i < k; i++) setTimeout(() => vuela(foto('moneda'), de, $('#q'), { w: 34, w2: 22, d: 420, alto: 30 + Math.random() * 50, gira: 200, fin() { const v = Math.round(parte * (i + 1)); visto += v - da; da = v; $('#q').textContent = 'Q' + visto; pop($('#q'), 1.12, 120); if (i % 2 === 0) S.moneda(); } }), i * 55); }
function llama() { const k = $$('#mar i'), n = turno ? (turno.loca ? Math.ceil(turno.loca / 10 * 12) : Math.round(turno.fuego * 12)) : 0; k.forEach((x, i) => x.classList.toggle('ok', i < n)); }

// ---------- las primeras veces, una mano enseña ----------
let guiado = null; const quitaGuia = () => { $$('.guia').forEach(x => x.classList.remove('guia')); $('#pista')?.remove(); };
function guia(s) {
  quitaGuia(); const n = s.tipo === 'tocar' ? tinaDe(s.k) : s.tipo === 'parrilla' ? asa(s.i) : pla(s.i); if (!n) return; n.classList.add('guia');
  if (p.jornada > 1) return; const g = t.guia, x = s.tipo === 'parrilla' ? g.saca : s.tipo === 'mesa' ? g.sirve : COCIDOS.includes(s.k) ? g.asar : s.k in BASES ? g.base : SUELTOS.includes(s.k) ? g.suelto : g.pon; if (p.dia > 1 && s.tipo === 'tocar') return; aviso(x);
}
function aviso(x) { $('#pista')?.remove(); const d = document.createElement('div'); d.id = 'pista'; d.innerHTML = `<span>${x}</span>`; $('#calle').append(d); }

let toques = 0;
const oir = {
  entra(c) { const n = document.createElement('div'); n.className = 'cli'; n.style.left = X[c.lugar] + '%'; n.innerHTML = `<div class="cu"><img class="f" src="${img(`g-${c.v}-normal`)}" alt="${t.n[c.v]}"></div>`; $('#gente').append(n); nodos.set(c.id, n); const d = c.lugar === 0 ? -1 : 1; n.animate([{ transform: `translateX(${d * 90}cqw)` }, { transform: 'none' }], { duration: calma ? 1 : 400, easing: 'cubic-bezier(.2,.9,.3,1)' }); ponGlobo(c); S.toc(); },
  mira(c) { ponGlobo(c); S.poner(); }, ayuda: guia,
  asa(i, k) { const a = asa(i); a.className = 'asa cruda'; vib(8); vuela(foto(`p-${k}-cruda`), tinaDe(k), a, { w: a.offsetWidth * 1.25, d: 210, fin() { S.echar(); } }); a.innerHTML = `<span class="an"></span>${foto(`p-${k}-cruda`, 'com')}<span class="hu"><i></i><i></i><i></i></span>`; if (!calma) a.querySelector('.com').animate([{ opacity: 0 }, { opacity: 0, offset: .95 }, { opacity: 1 }], 210); },
  asado(i, x) { const a = asa(i); a.className = 'asa ' + x.e; a.querySelector('.com').src = img(`p-${x.k}-${x.e}`); if (x.e === 'lista') { S.lista(); pop(a.querySelector('.com'), 1.25); chispas(a, '#ffd23f', 6); if (p.dia === 1) guia({ tipo: 'parrilla', i }); } else S.mal(); },
  crudo(i) { S.poner(); pop(asa(i), 1.06); if (p.jornada === 1) aviso(t.guia.espera); },
  saca(i, m, x, punto) { const a = asa(i), b = pla(m), w = b.offsetHeight * 1.35; a.className = 'asa'; a.innerHTML = ''; vib(10); S.nota(toques++); pintaPla(m, x.k); vuela(foto(`p-${x.k}-lista`), a, b, { w, d: 200, alto: 34, fin() { S.poner(); } }); if (punto) letrero(a, t.punto, '#ffd23f', 'ch'); llama(); },
  pone(m, k) { const b = pla(m); vib(7); S.nota(toques++); vuela(foto(k in BASES ? (k === 'tostada' ? 'r-' : 'l-') + k : 't-' + k), tinaDe(k), b, { w: k in BASES ? b.offsetHeight * 1.3 : 58, d: 170, alto: 26, fin: S.poner }); pintaPla(m, k); },
  suelto(c, k) { const n = nodos.get(c.id); vib(8); S.nota(toques++); vuela(foto('c-' + k), tinaDe(k), n, { w: 64, d: 280 }); n.querySelector('.su')?.classList.add('ok'); },
  sirve(m, c, s) { const b = pla(m), n = nodos.get(c.id); b.className = 'pla'; b.innerHTML = ''; vib([8, 20, 12]); S.nota(toques++); vuela(plato(s), b, n, { w: b.offsetHeight * 1.4, w2: 80, d: 300, alto: 40 }); n.querySelector('.glo .co')?.classList.add('ok'); },
  falta(m) { S.poner(); const b = pla(m); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); },
  bota(donde, i, x) { const b = donde === 'mesa' ? pla(i) : asa(i), h = donde === 'mesa' ? plato(x) : foto(`p-${x.k}-quemada`), g = $('#gato'); if (g) { vuela(h, b, g, { w: 90, w2: 26, d: 420, fin() { pop(g, 1.2); S.miau(); } }); } else { S.poner(); vuela(h, b, $('#reloj'), { w: 90, w2: 20, d: 360, gira: 260 }); } b.className = donde === 'mesa' ? 'pla' : 'asa'; b.innerHTML = ''; },
  lleno(que) { S.poner(); const n = que === 'mesa' ? $('#mesa') : $('#lumbre'); n.classList.remove('no'); void n.offsetWidth; n.classList.add('no'); letrero(n, t.lleno, '#fff', 'ch'); },
  faltapan() { S.poner(); letrero($('#mesa'), t.faltapan, '#fff', 'ch'); },
  error(que, k) { S.mal(); vib([18, 30, 18]); const n = tinaDe(k); n.classList.remove('no'); void n.offsetWidth; n.classList.add('no'); llama(); },
  ayudante(k) { pop(tinaDe(k)); },
  listo(c) { const n = nodos.get(c.id), q = c.cobro + c.propina; cara(n, c.v, 'feliz'); n.classList.remove('apuro'); setTimeout(() => { n.classList.add('si'); chispas(n, ['#ffd23f', '#fff', '#e8392c'], 10); monedas(n, q); letrero(n, c.estrella ? '★'.repeat(c.estrella) : c.mem ? t.acordo : '+Q' + q, '#ffd23f'); if (c.estrella || c.mem) S.adornar(); if (c.estrella) colgar(); }, calma ? 0 : 260); sale(c, n, 900); hud(); llama(); quitaGuia(); },
  apuro(c) { const n = nodos.get(c.id); cara(n, c.v, 'apuro'); n.classList.add('apuro'); },
  sefue(c) { const n = nodos.get(c.id); letrero(n, t.ido); S.mal(); sale(c, n, 200); llama(); },
  loca(si) { $('#app').classList.toggle('loca', si); S.animar(si); llama(); if (!si) return; S.fiesta(); vib([20, 30, 20, 30, 60]); const d = document.createElement('div'); d.className = 'gran rot'; d.innerHTML = `${t.loca}<small>${t.loca2}</small>`; $('#aire').append(d); d.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(-14deg)' }, { transform: 'translate(-50%,-50%) scale(1.15) rotate(-5deg)', offset: .16 }, { transform: 'translate(-50%,-50%) scale(1) rotate(-5deg)', offset: .25 }, { transform: 'translate(-50%,-50%) scale(1.03) rotate(-4deg)', opacity: 1, offset: .82 }, { transform: 'translate(-50%,-50%) scale(1.5) rotate(-4deg)', opacity: 0 }], 1500).onfinish = () => d.remove(); papelitos(); },
  medalla(n) { S.adornar(); hud(); const b = $$('#meta b')[n - 1]; pop(b, 1.7, 420); chispas(b, '#ffd23f', 10); },
  cierra(r) { guarda(); quitaGuia(); setTimeout(() => cierre(r), 1500); },
};
function pintaPla(m, nuevo) { const b = pla(m), s = turno.mesa[m]; b.innerHTML = plato(s); b.className = 'pla' + (turno.completo(m) ? ' lista' : ''); const capas = b.querySelectorAll('img'), k = [s.base, ...s.con].sort((a, z) => ORDEN.indexOf(a) - ORDEN.indexOf(z)).indexOf(nuevo); if (!calma) capas[k]?.animate([{ opacity: 0, transform: 'translateY(-14px) scale(1.15)' }, { opacity: 0, transform: 'translateY(-14px) scale(1.15)', offset: .55 }, { opacity: 1, transform: 'scale(1.05,.9)', offset: .85 }, { opacity: 1, transform: 'none' }], 300); if (turno.completo(m)) { setTimeout(S.lista, 220); if (p.dia === 1) guia({ tipo: 'mesa', i: m }); } }
function papelitos() { if (calma) return; const W = $('#app').clientWidth, H = $('#app').clientHeight, C = ['#ffd23f', '#e8392c', '#3d63e8', '#e0427f', '#fff', '#2fa897']; for (let i = 0; i < 46; i++) { const c = document.createElement('i'); c.className = 'pap'; c.style.cssText = `left:${Math.random() * W}px;background:${C[i % 6]}`; $('#aire').append(c); c.animate([{ transform: 'translateY(-20px) rotate(0)' }, { transform: `translate(${Math.random() * 90 - 45}px,${H + 20}px) rotate(${Math.random() * 900 - 450}deg)` }], { duration: 1500 + Math.random() * 1700, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.2,.8,.9)', fill: 'backwards' }).onfinish = () => c.remove(); } }

// ---------- persiana: el único menú ----------
let modo = 'inicio'; const per = $('#per'), ALTO = 'auto';
const baja = async () => { S.persiana(false); per.hidden = false; per.style.height = ALTO; await per.animate([{ transform: 'translateY(-105%)' }, { transform: 'translateY(2%)', offset: .85 }, { transform: 'none' }], { duration: calma ? 1 : 460, easing: 'cubic-bezier(.4,0,.6,1)' }).finished; };
async function abrir() { if (modo === 'abriendo') return; modo = 'abriendo'; $('#app').classList.remove('ini'); S.despertar(); S.persiana(true); vib([8, 20, 8, 20, 8]); await per.animate([{ transform: 'none' }, { transform: 'translateY(-108%)' }], { duration: calma ? 1 : 480, easing: 'cubic-bezier(.5,0,.4,1)' }).finished; per.hidden = true; empezar(); }
const SVG = { mus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500" fill="currentColor"/><circle cx="16.500" cy="16" r="2.500" fill="currentColor"/>X</svg>', sube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 14l7-7 7 7"/></svg>', son: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500z" fill="currentColor"/>X</svg>' };
const titulo = () => idi === 'es' ? 'Lo de<br>siempre' : idi === 'en' ? 'The<br>usual' : '늘 먹던<br>걸로';
const diaN = n => idi === 'ko' ? n + t.dia : t.dia + ' ' + n;
function inicio() {
  modo = 'inicio'; limpia(); per.hidden = false; per.style.height = ''; $('#app').classList.add('ini'); $('#hud').style.opacity = 0;
  per.innerHTML = `<div class="sons"><button class="son" aria-label="${t.sonido}" aria-pressed="${!S.mudo}">${SVG.son.replace('X', S.mudo ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11"/>')}</button><button class="son mus" aria-label="${t.musica}" aria-pressed="${!S.sinMusica}">${SVG.mus.replace('X', S.sinMusica ? '<path d="M3 3l18 18"/>' : '')}</button></div><div class="idi">${[['es', 'ES'], ['en', 'EN'], ['ko', '한']].map(([k, n]) => `<button data-l="${k}" class="${k === idi ? 'si' : ''}">${n}</button>`).join('')}</div><h1 class="rot">${titulo()}</h1><p>${p.dia > 1 ? `${diaN(p.jornada)} · ${t.horas[HORAS[p.hora]]}` : t.lema}</p><button class="jala" aria-label="${t.subir}">${SVG.sube}</button>`;
  per.querySelectorAll('.idi button').forEach(b => b.onclick = e => { e.stopPropagation(); idi = b.dataset.l; t = T[idi]; try { localStorage.setItem('siempre.idioma', JSON.stringify(idi)); } catch {} document.documentElement.lang = idi; cocina(); inicio(); });
  per.querySelector('.son').onclick = e => { e.stopPropagation(); S.callar(!S.mudo); S.toc(); inicio(); };
  per.querySelector('.mus').onclick = e => { e.stopPropagation(); S.despertar(); S.musica(S.sinMusica); inicio(); };
  // la fila espera debajo de la persiana, y cada quien ya sabe qué quiere
  const ids = p.dia > 1 ? ['kevin', 'mirna', 'tono'] : ['kevin', 'mirna', 'chente'], antoja = [{ base: 'pan', con: ['salchicha', 'guacamol', 'repollo', 'mostaza', 'ketchup'] }, { base: 'tostada', con: ['frijol', 'guacamol', 'queso', 'salsa'] }, { base: 'elote', con: ['mayonesa', 'queso', 'ketchup'] }];
  ids.forEach((v, i) => { const n = document.createElement('div'); n.className = 'cli esp'; n.style.left = X[i] + '%'; n.innerHTML = `<div class="cu" style="animation-delay:-${i * .7}s"><img class="f" src="${img(`g-${v}-${i === 1 ? 'feliz' : 'normal'}`)}" alt=""></div><div class="glo" style="animation-delay:${.25 + i * .18}s">${plato(antoja[i])}</div>`; $('#gente').append(n); });
}
let y0 = null; per.addEventListener('pointerdown', e => { if (modo !== 'inicio' || e.target.closest('.idi,.sons')) return; y0 = e.clientY; try { per.setPointerCapture(e.pointerId); } catch {}; });
per.addEventListener('pointermove', e => { if (y0 == null) return; per.style.transform = `translateY(${Math.min(0, e.clientY - y0)}px)`; });
per.addEventListener('pointerup', e => { if (y0 == null) return; const d = y0 - e.clientY; y0 = null; per.style.transform = ''; if (d > 24 || Math.abs(d) < 8) { S.despertar(); if (p.dia > 1) { $('#app').classList.remove('ini'); limpia(); baja(); p.pausa ? pausa() : manana(); } else if (p.visto) abrir(); else { $('#app').classList.remove('ini'); limpia(); per.style.height = ALTO; intro(() => { p.visto = 1; guarda(); abrir(); }); } } });
// Solo la primera vez (y desde «¿Cómo se juega?»)
function intro(sigue) { modo = 'intro'; const [a, b, c, d, e] = t.intro; per.onclick = null;
  per.innerHTML = `<h2 class="rot">${a}</h2><ol class="pasos"><li><span class="f">${foto('p-salchicha-lista')}</span><p>${b}</p></li><li><span class="q">${plato({ base: 'pan', con: ['salchicha', 'guacamol', 'mostaza'] })}</span><p>${c}</p></li><li><span class="g">${foto('moneda')}</span><p>${d}</p></li></ol><div class="bts"><button class="bt rot">${e}</button></div>`;
  per.querySelector('.bt').onclick = x => { x.stopPropagation(); S.despertar(); sigue(); }; }
function limpia() { $('#gente').innerHTML = ''; $('#aire').innerHTML = ''; nodos.clear(); quitaGuia(); $('#app').classList.remove('loca'); $('#fondo').className = HORAS[p.hora]; $('#gotas').className = ''; }
function empezar() {
  limpia(); modo = 'venta'; $('#hud').style.opacity = 1; turno = new Turno(p, (k, ...a) => oir[k]?.(...a), new Date()); $('#fondo').className = HORAS[p.hora] + (turno.tipo === 'lluvia' ? ' lluvia' : ''); $('#gotas').className = turno.tipo === 'lluvia' ? 'si' : ''; $('#gente').className = turno.max === 1 ? 'uno' : ''; cocina(); visto = p.dinero; hud(); llama(); ult = performance.now(); requestAnimationFrame(paso);
}
function paso(a) {
  if (!turno) return; const dt = Math.min(.1, (a - ult) / 1000) * vel; ult = a; for (let q = dt; q > 0; q -= .1) turno.tic(Math.min(.1, q)); if (!turno) return;
  for (const c of turno.v) if (c) { const b = nodos.get(c.id)?.querySelector('.pa i'); if (b) b.style.transform = `scaleX(${Math.max(0, c.queda / c.max)})`; }
  turno.parrilla.forEach((x, i) => { if (!x) return; const n = asa(i)?.querySelector('.an'); if (!n) return; const c = x.e === 'cruda' ? x.t / 2.6 : x.e === 'lista' && p.jornada > 1 ? 1 - Math.max(0, x.t - 2.6) / 10.4 : 1; n.style.setProperty('--v', c); if (x.e === 'lista' && x.t > 9 && p.jornada > 1) asa(i).classList.add('ojo'); });
  $('#reloj').style.setProperty('--v', Math.max(0, 1 - turno.t / turno.dura)); if (turno.loca || turno.fuego) llama(); S.asar(turno.parrilla.filter(x => x).length); if (!turno.fin) requestAnimationFrame(paso); else S.asar(0);
}
const boton = (x, f) => { const b = per.querySelector('.bt:not(.s)'); b.onclick = e => { e.stopPropagation(); S.moneda(); f(); }; };
async function cierre(r) {
  const jor = r.jornada; turno = null; modo = 'cierre'; $('#hud').style.opacity = 0; S.animar(false);
  const e = r.estrellas.find(x => x[1] === 1) || r.estrellas.find(x => x[1] !== 4), cu = e && CUENTOS[e[0]][idi][[1, 2, 3, 5].indexOf(e[1])];
  per.innerHTML = `<h2 class="rot">${r.idos === 0 && r.medallas === 3 ? t.gracias : t.cerrado}</h2><div class="med">${[0, 1, 2].map(i => `<b class="${r.medallas > i ? 'si' : ''}" style="animation-delay:${.45 + i * .28}s">★</b>`).join('')}</div><div class="num"><div><b class="rot" data-n="${r.ventas + r.propinas}">Q0</b>${r.record ? `<em>${t.record}</em>` : t.ventas}</div><div><b class="rot">${r.servidos}</b>${t.servidos}</div><div><b class="rot">${r.deMemoria}</b>${t.memoria}</div></div>${r.reto?.ok ? `<p><span class="dob ok">${t.logrado} +Q${r.reto.pr}</span></p>` : ''}`
    + (e ? `<div class="cto"><span class="c">${foto(`g-${e[0]}-feliz`)}</span><p><b>${t.n[e[0]]}</b> <i class="est">${'★'.repeat(e[1])}</i><br>${cu}</p>${e[1] === 1 ? `<img class="reg" src="${img('r-' + RECUERDOS[e[0]])}" alt="${t.regalo}">` : ''}</div>` : '')
    + `<div class="bts"><button class="bt rot">${t.seguir}</button></div>`;
  boton(0, () => jor ? findia(jor) : p.pausa ? pausa() : manana()); await baja(); limpia(); cocina(); for (let i = 0; i < r.medallas; i++) setTimeout(() => S.nota(i * 2 + 2), i * 280);
  const b = per.querySelector('[data-n]'), N = +b?.dataset.n, t0 = performance.now(); if (b) (function sube(a) { const k = Math.min(1, (a - t0) / 700); b.textContent = 'Q' + Math.round(N * k); if (k < 1) requestAnimationFrame(sube); else S.moneda(); })(t0);
}
function findia(j) {
  modo = 'findia'; const man = new Date(Date.now() + 864e5);
  per.innerHTML = `<p class="rot">${diaN(j.n)}</p><h2 class="rot">${t.findia}</h2><div class="num"><div><b class="rot">Q${j.ventas + j.propinas}</b>${t.ventas}</div><div><b class="rot">${j.servidos}</b>${t.servidos}</div><div><b class="rot">${j.medallas}/12</b>${t.estrellas}</div></div>${semana()}<p>${t.manana}: ${t.dias[diaReal(man)]}</p><div class="bts"><button class="bt rot">${t.seguir}</button></div>`; papelitos(); S.fiesta(); boton(0, manana);
}
function semana() { const h = new Date(), l = [...Array(7)].map((_, i) => new Date(h.getFullYear(), h.getMonth(), h.getDate() - h.getDay() + i)); return `<div class="sem">${l.map((d, i) => `<span class="${p.abiertos?.includes(clave(d)) ? 'si' : ''} ${clave(d) === clave(h) ? 'hoy' : ''}">${t.semana[i]}</span>`).join('')}<b>${p.seguidos}${idi === 'ko' ? '' : ' '}${p.seguidos > 1 ? t.seg : t.seg1}</b></div>`; }
function colgar() { const g = $('#cuelga'), l = Object.keys(RECUERDOS).filter(v => estrellas(p.vecinos[v]) > 0); g.innerHTML = l.map((v, i) => { const x = (i + 0.5) / Math.max(6, l.length); return `<img src="${img('r-' + RECUERDOS[v])}" alt="" style="left:${x * 100}%;top:${Math.sin(x * Math.PI) * 26}%;animation-delay:-${i * .6}s">`; }).join(''); }

// ---------- entre turnos: el vuelto y adivinar, sin reloj ----------
function pausa() { const cual = p.pausa, l = cual === 'vuelto' ? vueltos(p) : adivina(p); if (!l.length) { p.pausa = null; return manana(); } (cual === 'vuelto' ? darVuelto : adivinar)(l, 0, 0); }
function finPausa(g) { p.dinero += g; p.pausa = null; guarda(); if (!g) return manana(); modo = 'pausa'; S.adornar(); per.innerHTML = `<div class="bolsa">${foto('moneda')}</div><h2 class="rot">${t.ganado} Q${g}</h2><div class="bts"><button class="bt rot">${t.seguir}</button></div>`; chispas(per, ['#ffd23f', '#fff'], 14); boton(0, manana); }
const saltar = () => { const b = per.querySelector('.rep'); b.onclick = e => { e.stopPropagation(); finPausa(0); }; }, rondas = (l, i) => `<div class="ron">${l.map((_, k) => `<i class="${k < i ? 'si' : k === i ? 'ya' : ''}"></i>`).join('')}</div>`;
const quien = i => { const l = Object.keys(p.vecinos); return l.length ? l[(p.dia * 5 + i * 3) % l.length] : 'mirna'; };
function darVuelto(l, i, g) {
  if (i >= l.length) return finPausa(g); modo = 'pausa'; const { vale, con, da } = l[i], v = quien(i); let dado = [], mal = false; const suma = () => dado.reduce((a, b) => a + b, 0);
  per.innerHTML = `${rondas(l, i)}<h2 class="rot">${t.vuelto}</h2><div class="cob"><span class="c">${foto(`g-${v}-normal`)}</span><div><p>${t.son} <b>Q${vale}</b></p><p>${t.paga}</p>${foto('m' + con, 'bi')}</div></div><button class="mano"><span class="rot">Q0</span><div></div></button><div class="caj">${MONEDAS.map(m => `<button data-m="${m}" aria-label="Q${m}">${foto('m' + m)}</button>`).join('')}</div><button class="rep">${t.saltar}</button>`;
  const mano = per.querySelector('.mano'), pinta = () => { mano.lastElementChild.innerHTML = dado.map(m => foto('m' + m, m > 5 ? 'bi' : '')).join(''); mano.firstElementChild.textContent = 'Q' + suma(); }; saltar(); let fin = false;
  mano.onclick = e => { e.stopPropagation(); if (fin || !dado.length) return; dado.pop(); S.poner(); pinta(); };
  per.querySelectorAll('.caj button').forEach(b => b.onclick = e => { e.stopPropagation(); if (fin) return; const m = +b.dataset.m; if (suma() + m > da) { S.mal(); mal = true; mano.classList.remove('no'); void mano.offsetWidth; mano.classList.add('no'); return; } dado.push(m); S.nota(dado.length + 3); vib(6); vuela(foto('m' + m), b, mano, { w: m > 5 ? 74 : 44, d: 200, alto: 20 }); pinta(); if (suma() === da) { fin = true; mano.classList.add('ok'); per.querySelector('.cob .c img').src = img(`g-${v}-feliz`); S.adornar(); letrero(mano, t.exacto, '#ffd23f'); setTimeout(() => modo === 'pausa' && darVuelto(l, i + 1, g + (mal ? 3 : 6)), 850); } });
}
function adivinar(l, i, g) {
  if (i >= l.length) return finPausa(g); modo = 'pausa'; const { v, bien, op } = l[i], bi = op.indexOf(bien);
  per.innerHTML = `${rondas(l, i)}<h2 class="rot">${t.adivina}</h2><div class="cob solo"><span class="c">${foto(`g-${v}-normal`)}</span><p><b>${t.n[v]}</b></p></div><div class="ops">${op.map(o => `<button>${plato(o)}${ingredientes(o)}${o.suelto ? foto('c-' + o.suelto, 'be') : ''}</button>`).join('')}</div><button class="rep">${t.saltar}</button>`; saltar();
  const b = [...per.querySelectorAll('.ops button')]; b.forEach((x, k) => x.onclick = e => { e.stopPropagation(); if (b.some(y => y.className)) return; const ok = k === bi; b[bi].className = 'ok'; if (!ok) x.className = 'mal'; ok ? S.adornar() : S.mal(); if (ok) { per.querySelector('.cob img').src = img(`g-${v}-feliz`); chispas(x, ['#ffd23f', '#fff'], 10); } letrero(b[bi], ok ? t.bien : t.era, '#ffd23f'); setTimeout(() => modo === 'pausa' && adivinar(l, i + 1, g + (ok ? 8 : 0)), ok ? 900 : 1700); });
}

// ---------- antes de abrir ----------
function manana() {
  modo = 'manana'; per.hidden = false; per.style.height = ALTO; $('#hud').style.opacity = 0; cocina(); const hoy = new Date(), tipo = tipoDia(p, hoy), rt = retoDia(p), pri = p.dia > 2 && esPrimero(p, hoy), sg = siguientes(p), h = HORAS[p.hora], nv = novedades(p); $('#fondo').className = h;
  per.innerHTML = `<span class="caja">Q${p.dinero}</span><div class="hrs">${HORAS.map((x, i) => `<i class="${i < p.hora ? 'si' : i === p.hora ? 'ya' : ''}"></i>`).join('')}</div><p class="rot">${diaN(p.jornada)}</p><h2 class="rot">${t.horas[h]}</h2><p>${t.carta[h]}</p>${nv.length ? `<div class="nue"><span class="dob">${t.nuevo}</span>${nv.map(k => `<span>${foto(tina(k))}${t.comida[k]}</span>`).join('')}</div>` : ''}${tipo !== 'normal' ? `<p>${t.dias[tipo]}</p>` : ''}${pri ? `<p><span class="dob">${t.doble}</span></p>` : ''}${rt ? `<p class="rto">${t.reto}: ${t.retos[rt.k].replace('#', rt.n)} <b>+Q${rt.pr}</b></p>` : ''}${sg.length ? `<div class="mejs">${sg.map(m => `<button class="mej ${p.dinero >= m.q ? 'si' : 'no'}" data-m="${m.id}"><b class="rot">${t.mejoras[m.id][0]}</b><span>${t.mejoras[m.id][1]}</span><em>Q${m.q}</em></button>`).join('')}</div>` : ''}<div class="bts"><button class="bt s rot" data-a="cua">${t.repasar}</button><button class="bt rot" data-a="abrir">${t.abrir}</button></div>`;
  per.onclick = e => { const m = e.target.closest('.mej'), b = e.target.closest('[data-a]'); if (modo !== 'manana') return; if (m) { if (comprar(p, m.dataset.m)) { S.adornar(); vib(20); tienda(); guarda(); manana(); papelitos(); } else S.mal(); } if (!b) return; if (b.dataset.a === 'abrir') { guarda(); abrir(); } else cuaderno(); };
}
function cuaderno() { modo = 'cuaderno'; const l = Object.keys(p.vecinos).filter(v => p.vecinos[v].visto > 0); per.innerHTML = `<h3 class="rot">${t.cuaderno}</h3>${l.length ? `<div class="cua">${l.map(v => { const g = gusto(p, v); return `<div><span class="c">${foto(`g-${v}-normal`)}</span><span class="p"><i class="est">${'★'.repeat(estrellas(p.vecinos[v]))}</i>${plato(g)}${ingredientes(g)}</span></div>`; }).join('')}</div>` : `<p>${t.nadie}</p>`}<div class="bts"><button class="bt rot">${t.volver}</button></div><div class="pie"><button class="rep">${t.como}</button>${window.ARTE ? '' : `<a class="rep" href="privacidad.html?${idi}">${t.privacidad}</a>`}<button class="rep" data-cr>${t.creditos}</button></div>`; per.querySelector('[data-cr]').onclick = e => { e.stopPropagation(); creditos(); }; boton(0, manana); per.querySelector('.pie button').onclick = e => { e.stopPropagation(); intro(manana); }; }
function creditos() { modo = 'creditos'; per.innerHTML = `<h3 class="rot">${t.creditos}</h3><div class="lic"><p>${t.hecho}</p><p>Poetsen One · Pablo Impallari, Rodrigo Fuenzalida<br>Asap Condensed · Omnibus-Type<br>Do Hyeon · Woowa Brothers<br>Chicle · Sudtipos<br>three.js · Capacitor · AndroidX</p><pre lang="en"></pre></div><div class="bts"><button class="bt rot">${t.volver}</button></div>`; per.querySelector('pre').textContent = LICENCIAS; per.querySelector('.bt').onclick = e => { e.stopPropagation(); cuaderno(); }; }
function tienda() { $('#fondo').style.backgroundImage = url('calle' + (p.lugar ? '-' + p.lugar : '')); per.style.backgroundColor = { lago: '#e0427f', puerto: '#f0642a', arco: '#1f9a6a' }[p.lugar] || ''; S.pieza(p.mejoras.includes('radio') ? 1 : 0); colgar(); $('#gato')?.remove(); if (p.mejoras.includes('gato')) $('#calle').insertAdjacentHTML('beforeend', `<div id="gato">${foto('gato')}</div>`); }
window.__j = { get p() { return p; }, get turno() { return turno; }, get modo() { return modo; }, vel: v => vel = v, manana, abrir, cierre, pausa, findia, cuaderno, set: x => { p = x; tienda(); cocina(); } };
document.documentElement.lang = idi; cocina(); tienda(); inicio();
// Lo demás se va trayendo sin estorbar, para que nadie llegue a la ventana sin dibujo.
if (!window.ARTE) setTimeout(async () => { const l = [...Object.keys(VECINOS).flatMap(v => ['normal', 'feliz', 'apuro'].map(e => `g-${v}-${e}`)), ...ORDEN.map(k => 'l-' + k).filter(k => k !== 'l-tostada'), ...COCIDOS.flatMap(k => ['cruda', 'lista', 'quemada'].map(e => `p-${k}-${e}`)), ...['tostada', 'frijol', 'guacamol', 'salsa', 'queso', 'repollo'].map(k => 'r-' + k), ...ORDEN.map(k => 't-' + k), ...SUELTOS.map(k => 'c-' + k), 'moneda', 'gato', ...Object.values(RECUERDOS).map(r => 'r-' + r)]; window.__g = []; for (const n of l) { const i = new Image(); i.src = img(n); window.__g.push(i); await i.decode().catch(() => {}); await new Promise(r => setTimeout(r, 15)); } }, 1200);
