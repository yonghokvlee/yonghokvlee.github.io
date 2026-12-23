import { T, CUENTOS } from './textos.js';
import { COSAS, FILAS, VECINOS, MEJORAS, RECUERDOS, diaReal } from './datos.js';
import { Turno, partidaNueva, enVenta, costoSurtir, surtir, siguientes, comprar, tipoDia, gusto, estrellas, esPrimero, clave, giroDia, retoDia } from './motor.js';
import * as S from './sonido.js';
const $ = s => document.querySelector(s), img = n => window.ARTE?.[n] || `arte/${n}.webp`, url = n => `url("${img(n)}")`;
const LLAVE = 'siempre.v1', lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, guarda = () => { try { localStorage.setItem(LLAVE, JSON.stringify(p)); } catch {} };
let p = lee(LLAVE) || partidaNueva(Date.now() % 1e6), idi = lee('siempre.idioma') || ({ ko: 'ko', en: 'en' }[(navigator.language || 'es').slice(0, 2)] || 'es'), t = T[idi], turno = null, ult = 0, vel = 1;
const vib = n => { try { navigator.vibrate?.(n); } catch {} };
const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;

$('#rejas').style.backgroundImage = url('reja'); $('#mos').style.backgroundImage = url('mostrador'); $('#per').style.backgroundImage = url('persiana');
$('#mar').innerHTML = '<i></i>'.repeat(12);

// ---------- estantes ----------
function estantes(orden) {
  const e = $('#est'); e.innerHTML = '';
  for (const c of orden || enVenta(p)) { const b = document.createElement('button'); b.className = 'cel'; b.dataset.c = c; b.style.backgroundImage = url('casilla'); b.setAttribute('aria-label', c); b.innerHTML = '<div class="pr"></div><span class="n"></span>'; e.append(b); pinta(c); }
  if (p.filas < 4) { const m = MEJORAS.find(m => m.id === 'fila' + (p.filas + 1)), d = document.createElement('div'); d.className = 'vacio'; d.style.backgroundImage = url('casilla'); d.innerHTML = `<b>${t.mejoras[m.id][0]} · Q${m.q}</b>`; e.append(d); }
  e.style.gridTemplateRows = `repeat(${Math.min(4, p.filas)},1fr)` + (p.filas < 4 ? ' .5fr' : '');
}
const celda = c => $(`.cel[data-c="${c}"]`);
function pinta(c) { const b = celda(c); if (!b) return; const n = p.stock[c] || 0, k = n > 4 ? 3 : n > 1 ? 2 : 1; const pr = b.firstChild; if (pr.children.length !== k) pr.innerHTML = (k === 2 ? '<i hidden></i>' : '') + `<img src="${img('c-' + c)}" alt="">`.repeat(k); if (k === 2) pr.lastChild.previousSibling.style = 'transform:translate(-13%,-5%) scale(.9);filter:brightness(.87)'; b.lastElementChild.classList.contains('gato') || (b.querySelector('.n').textContent = n); b.classList.toggle('cero', !n); }
$('#est').addEventListener('pointerdown', e => { const b = e.target.closest('.cel'); if (!b) return; S.despertar(); const c = b.dataset.c; if (turno) turno.tocar(c); else if (p.dia > 1 && modo === 'manana' && surtir(p, c)) { S.moneda(); vib(6); pinta(c); manana(); } });

// ---------- vecinos en la ventana ----------
const nodos = new Map(), X = [18, 50, 82];
const icono = (c, n) => `<span data-c="${c}"><img src="${img('c-' + c)}" alt="">${n > 1 ? `<b>${n}</b>` : ''}</span>`;
const iconos = o => `<div class="i">${Object.entries(o).map(([c, n]) => icono(c, n)).join('')}</div>`;
const caraDe = v => `<div class="cara"><img src="${img(`g-${v}-normal`)}" alt=""></div>`;
const puntos = n => `<div class="pt">${'<i></i>'.repeat(n)}</div>`;
const OJO = '<svg class="ojo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.800" fill="currentColor"/></svg>'; // tocar el globo enseña el pedido
function globo(c) {
  let h; const s = x => `<div class="t rot">${x}</div>`;
  if (c.modo === 'pista') h = s(t.pistas[c.pista]);
  else if (c.tapado && !c.vio) h = s('…') + puntos(c.dado.length + turno.falta(c));
  else if (c.modo === 'nuevo') h = s(t.nuevo) + iconos(c.falta);
  else if (c.modo === 'cambio' || c.modo === 'muestra') h = (c.modo === 'cambio' ? (c.cambia ? '' : s(t.cambio)) : c.ensena ? s(t.siempre) : c.antojo ? s(t.antojo) : '') + iconos(c.falta);
  else if (c.vio) h = iconos(c.falta);
  else if (c.modo === 'siempre') h = s(t.siempre) + puntos(c.n);
  else if (c.modo === 'mismo') h = s(t.mismo) + caraDe(c.igual);
  else h = s(t[c.modo]) + `<div class="i ${c.modo}">${icono(c.cosa, 1)}</div>`;
  return h + (!c.vio && c.modo !== 'pista' ? OJO : '') + '<div class="pa"><i></i></div>';
}
const marca = (c, g) => { if (!c.vio && (c.tapado || c.modo === 'siempre')) g.querySelectorAll('.pt i').forEach((x, i) => i < c.dado.length && x.classList.add('ok')); };
function ponGlobo(c) { const n = nodos.get(c.id); if (!n) return; n.querySelector('.glo')?.remove(); const g = document.createElement('button'); g.className = 'glo'; g.innerHTML = globo(c); marca(c, g); g.onpointerdown = () => turno?.mirar(c); n.append(g); }
const cara = (n, v, e) => { n.querySelector('.f').src = img(`g-${v}-${e}`); };
function flota(n, txt, col, bajo) { n.querySelectorAll('.dice').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'dice rot' + (bajo ? ' bajo' : ''); d.textContent = txt; if (col) d.style.color = col; n.append(d); { const r = $('#calle').getBoundingClientRect(), c = n.parentNode.getBoundingClientRect().left + parseFloat(n.style.left) / 100 * r.width, w = d.offsetWidth / 2 + 6; d.style.marginLeft = Math.max(0, r.left + w - c) - Math.max(0, c + w - r.right) + 'px'; } d.animate([{ transform: 'translateX(-50%) scale(.4)', opacity: 0 }, { transform: 'translateX(-50%) translateY(-14px) scale(1.08)', opacity: 1, offset: .2 }, { transform: 'translateX(-50%) translateY(-22px)', opacity: 1, offset: .75 }, { transform: 'translateX(-50%) translateY(-46px)', opacity: 0 }], 1100).onfinish = () => d.remove(); }
function sale(c, n) { nodos.delete(c.id); n.querySelector('.glo')?.remove(); const d = c.lugar === 0 ? -1 : 1; n.style.zIndex = 0; n.animate([{ transform: 'none' }, { transform: `translateX(${d * 100}cqw)` }], { duration: calma ? 1 : 900, delay: 420, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }).onfinish = () => n.remove(); document.querySelectorAll(`#dados img[data-i="${c.id}"]`).forEach(x => x.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-26px) scale(.5)' }], { duration: 240, delay: 300, fill: 'forwards' }).onfinish = () => x.remove()); }
function vuela(cosa, c) {
  const a = celda(cosa).getBoundingClientRect(), z = $('#dados'), r = z.getBoundingClientRect(), k = c.dado.length - 1, i = document.createElement('img'); i.src = img('c-' + cosa); i.dataset.i = c.id; z.append(i);
  const w = i.offsetWidth, x = r.width * X[c.lugar] / 100 - w / 2 + ((k % 4) - Math.min(3, Math.max(0, c.n - 1)) / 2) * w * 0.52, y = r.height * 0.885 - w * 0.9; i.style.left = x + 'px'; i.style.top = y + 'px';
  const dx = a.left + a.width / 2 - r.left - x - w / 2, dy = a.top + a.height / 2 - r.top - y - w / 2;
  if (!calma) i.animate([{ transform: `translate(${dx}px,${dy}px) scale(1.5)` }, { transform: `translate(${dx * .4}px,${dy * .25 - 60}px) scale(1.25) rotate(12deg)`, offset: .55, easing: 'ease-in' }, { transform: 'scale(1.12,.84)', offset: .88 }, { transform: 'none' }], { duration: 270, easing: 'ease-out' });
}
function hud() { $('#q').textContent = 'Q' + p.dinero; $('#quedan').textContent = turno ? `${Math.min(turno.i, turno.plan.length)} ${t.de} ${turno.plan.length}` : ''; }
function guia() { document.querySelectorAll('.guia').forEach(x => x.classList.remove('guia')); $('.pista')?.remove(); if (!turno || p.dia > 3) return; const c = turno.v.filter(Boolean).sort((a, b) => a.id - b.id)[0]; if (!c) return; if (p.dia > 1) { if (c.modo === 'siempre' && !c.vio && !c.dado.length) aviso(t.olvido); return; } if (turno.i <= 1) { const k = Object.keys(c.falta)[0]; k && celda(k).classList.add('guia'); aviso(t.toque); } else if (c.modo === 'siempre' && !c.vio) aviso(t.recuerda); }
function aviso(x) { const d = document.createElement('div'); d.className = 'pista'; d.innerHTML = `<span>${x}</span>`; $('#calle').append(d); }

const oir = {
  entra(c) { const n = document.createElement('div'); n.className = 'cli'; n.style.left = X[c.lugar] + '%'; n.innerHTML = `<div class="cu"><img class="f" style="width:100%" src="${img(`g-${c.v}-normal`)}" alt="${t.n[c.v]}"></div>`; $('#gente').append(n); nodos.set(c.id, n); const d = c.lugar === 0 ? -1 : 1; n.animate([{ transform: `translateX(${d * 90}cqw)` }, { transform: 'none' }], { duration: calma ? 1 : 420, easing: 'cubic-bezier(.2,.9,.3,1)' }); ponGlobo(c); S.toc(); hud(); guia(); },
  bien(c, cosa) { const r = turno.racha; S.nota(r - 1); vib(9); pinta(cosa); vuela(cosa, c); const n = nodos.get(c.id), g = n?.querySelector('.glo'); if (g) { if (!c.vio && (c.tapado || c.modo === 'siempre')) g.querySelectorAll('.pt i')[c.dado.length - 1]?.classList.add('ok'); else { const s = g.querySelector(`.i:not(.mas):not(.sin) [data-c="${cosa}"]`); if (s) { const q = c.falta[cosa] || 0, b = s.querySelector('b'); if (!q) { s.classList.add('ok'); b?.remove(); } else if (b) q > 1 ? b.textContent = q : b.remove(); } } n.classList.remove('si'); void n.offsetWidth; n.classList.add('si'); }
    const m = [...$('#mar').children], k = (r - 1) % 12; m.forEach((x, i) => x.classList.toggle('ok', i <= k)); if (k === 11) { $('#mar').classList.add('todo'); S.adornar(); setTimeout(() => { $('#mar').classList.remove('todo'); m.forEach(x => x.classList.remove('ok')); }, 520); }
    const luz = celda(cosa); luz.classList.add('luz'); setTimeout(() => luz.classList.remove('luz'), 700); $('#q').animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], 160); hud(); guia(); },
  error(c) { S.mal(); vib([18, 30, 18]); [...$('#mar').children].forEach(x => x.classList.remove('ok')); const n = nodos.get(c.id); n.classList.remove('no'); void n.offsetWidth; n.classList.add('no'); },
  nohay(c, cosa) { S.mal(); const n = nodos.get(c.id); flota(n, t.nohay, '#ffb3a8', true); if (turno.v.includes(c)) ponGlobo(c); },
  listo(c) { const n = nodos.get(c.id); cara(n, c.v, c.nohubo ? 'normal' : 'feliz'); if (c.estrella) { flota(n, '★'.repeat(c.estrella), '#ffd23f'); S.adornar(); colgar(); } else if (c.memoria) { flota(n, t.acordo, '#ffd23f'); S.adornar(); } else if (c.propina) flota(n, '+Q' + c.propina, '#ffd23f'); else flota(n, t.adios[c.id % 4]); S.moneda(); sale(c, n); guia(); },
  mira(c) { ponGlobo(c); guia(); }, ayuda(c, cosa) { document.querySelectorAll('.guia').forEach(x => x.classList.remove('guia')); celda(cosa)?.classList.add('guia'); }, tapa(c) { ponGlobo(c); }, cambia(c) { document.querySelectorAll(`#dados img[data-i="${c.id}"]`).forEach(x => x.remove()); ponGlobo(c); },
  apuro(c) { const n = nodos.get(c.id); cara(n, c.v, 'apuro'); n.classList.add('apuro'); },
  sefue(c) { const n = nodos.get(c.id); flota(n, t.ido); S.mal(); [...$('#mar').children].forEach(x => x.classList.remove('ok')); sale(c, n); },
  calma(c) { const n = nodos.get(c.id); cara(n, c.v, 'normal'); n.classList.remove('apuro'); },
  gato(c, espantado) { document.querySelectorAll('.gato').forEach(x => x.remove()); if (espantado) { S.miau(); vib(12); return; } if (c) { const d = document.createElement('div'); d.className = 'gato'; d.innerHTML = `<img src="${img('gato')}" alt="">`; celda(c).append(d); } },
  cierra(r) { guarda(); setTimeout(() => cierre(r), 1300); },
};

// ---------- persiana: el único menú ----------
let modo = 'inicio'; const per = $('#per');
const baja = async (alto = 100) => { S.persiana(false); per.hidden = false; const de = per.getBoundingClientRect().height ? per.style.height : '0%'; per.style.height = alto + '%'; await per.animate([{ transform: 'translateY(-105%)' }, { transform: 'translateY(2%)', offset: .85 }, { transform: 'none' }], { duration: calma ? 1 : 460, easing: 'cubic-bezier(.4,0,.6,1)' }).finished; };
async function abrir() { if (modo === 'abriendo') return; modo = 'abriendo'; $('#app').classList.remove('ini'); S.despertar(); S.persiana(true); vib([8, 20, 8, 20, 8]); await per.animate([{ transform: 'none' }, { transform: 'translateY(-108%)' }], { duration: calma ? 1 : 480, easing: 'cubic-bezier(.5,0,.4,1)' }).finished; per.hidden = true; empezar(); }
const SVG = { mus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500" fill="currentColor"/><circle cx="16.500" cy="16" r="2.500" fill="currentColor"/>X</svg>', sube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 14l7-7 7 7"/></svg>', son: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500z" fill="currentColor"/>X</svg>' };
function titulo(x) { return idi === 'es' ? 'Lo de<br>siempre' : idi === 'en' ? 'The<br>usual' : '늘 먹던<br>걸로'; }
function inicio() {
  modo = 'inicio'; limpia(); per.hidden = false; per.style.height = '52%'; $('#app').classList.add('ini'); $('#hud').style.opacity = 0;
  per.innerHTML = `<div class="sons"><button class="son" aria-label="${t.sonido}" aria-pressed="${!S.mudo}">${SVG.son.replace('X', S.mudo ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11"/>')}</button><button class="son mus" aria-label="${t.musica}" aria-pressed="${!S.sinMusica}">${SVG.mus.replace('X', S.sinMusica ? '<path d="M3 3l18 18"/>' : '')}</button></div><div class="idi">${[['es', 'ES'], ['en', 'EN'], ['ko', '한']].map(([k, n]) => `<button data-l="${k}" class="${k === idi ? 'si' : ''}">${n}</button>`).join('')}</div><h1 class="rot" style="margin-top:26px">${titulo()}</h1><p style="margin-top:12px">${p.dia > 1 ? (idi === 'ko' ? p.dia + t.dia : t.dia + ' ' + p.dia) : t.lema}</p><button class="jala" aria-label="${t.subir}">${SVG.sube}</button>`;
  per.querySelectorAll('.idi button').forEach(b => b.onclick = e => { e.stopPropagation(); idi = b.dataset.l; t = T[idi]; try { localStorage.setItem('siempre.idioma', JSON.stringify(idi)); } catch {} document.documentElement.lang = idi; estantes(); inicio(); });
  per.querySelector('.son').onclick = e => { e.stopPropagation(); S.callar(!S.mudo); S.toc(); inicio(); };
  per.querySelector('.mus').onclick = e => { e.stopPropagation(); S.despertar(); S.musica(S.sinMusica); inicio(); };
  // la fila espera debajo de la persiana
  const ids = p.dia > 1 ? ['kevin', 'mirna', 'tono'] : ['kevin', 'mirna', 'chente'];
  ids.forEach((v, i) => { const n = document.createElement('div'); n.className = 'cli esp'; n.style.left = X[i] + '%'; n.style.bottom = '9%'; n.innerHTML = `<div class="cu" style="animation-delay:-${i * .7}s"><img class="f" style="width:100%" src="${img(`g-${v}-${i === 1 ? 'feliz' : 'normal'}`)}" alt=""></div>`; $('#gente').append(n); });
}
let y0 = null; per.addEventListener('pointerdown', e => { if (modo !== 'inicio' || e.target.closest('.idi,.sons')) return; y0 = e.clientY; per.setPointerCapture(e.pointerId); });
per.addEventListener('pointermove', e => { if (y0 == null) return; per.style.transform = `translateY(${Math.min(0, e.clientY - y0)}px)`; });
per.addEventListener('pointerup', e => { if (y0 == null) return; const d = y0 - e.clientY; y0 = null; per.style.transform = ''; if (d > 24 || Math.abs(d) < 8) { if (p.dia > 1) { $('#app').classList.remove('ini'); baja().then(manana); per.style.height = '100%'; } else if (p.visto) abrir(); else { $('#app').classList.remove('ini'); per.style.height = '100%'; intro(() => { p.visto = 1; guarda(); abrir(); }); } } });
// Solo la primera vez (y desde «¿Cómo se juega?»)
function intro(sigue) { modo = 'intro'; const [a, b, c, d, e] = t.intro, ic = k => `<img src="${img(k)}" alt="">`; per.onclick = null;
  per.innerHTML = `<h2 class="rot">${a}</h2><ol class="pasos"><li><span class="c">${ic('g-mirna-feliz')}</span><p>${b}</p></li><li><span class="q">${ic('c-pan')}</span><p>${c}</p></li><li><span class="g">${OJO}</span><p>${d}</p></li></ol><div class="bts"><button class="bt rot">${e}</button></div>`;
  per.querySelector('.bt').onclick = x => { x.stopPropagation(); S.despertar(); sigue(); }; }
function limpia() { $('#gente').innerHTML = ''; $('#dados').innerHTML = ''; nodos.clear(); $('.pista')?.remove(); document.querySelectorAll('.gato,.guia').forEach(x => x.classList.contains('gato') ? x.remove() : x.classList.remove('guia')); }
function empezar() {
  limpia(); modo = 'venta'; $('#hud').style.opacity = 1; [...$('#mar').children].forEach(x => x.classList.remove('ok'));
  turno = new Turno(p, (k, ...a) => oir[k]?.(...a), new Date()); $('#fondo').className = ['lluvia', 'apagon'].includes(turno.tipo) ? turno.tipo : ''; $('#gotas').className = turno.tipo === 'lluvia' ? 'si' : ''; $('#est').classList.toggle('oscuro', !!turno.oscuro); if (turno.orden) estantes(turno.orden);
  p.enCurso = null; hud(); ult = performance.now(); requestAnimationFrame(paso);
}
function paso(a) { if (!turno) return; const dt = Math.min(.1, (a - ult) / 1000) * vel; ult = a; turno.tic(dt); for (const c of turno.v) if (c) { const b = nodos.get(c.id)?.querySelector('.pa i'); if (b) b.style.transform = `scaleX(${Math.max(0, c.queda / c.max)})`; } if (!turno.fin) requestAnimationFrame(paso); }
async function cierre(r) {
  turno = null; modo = 'cierre'; $('#est').classList.remove('oscuro'); $('#hud').style.opacity = 0; $('.pista')?.remove();
  const e = r.estrellas.find(x => x[1] === 1) || r.estrellas.find(x => x[1] !== 4), cu = e && CUENTOS[e[0]][idi][[1, 2, 3, 5].indexOf(e[1])], man = new Date(Date.now() + 864e5), otras = r.estrellas.filter(x => x !== e);
  per.innerHTML = `<h2 class="rot">${r.idos === 0 && r.errores === 0 ? t.gracias : t.cerrado}</h2><div class="num"><div><b class="rot" data-n="${r.ventas + r.propinas}">Q0</b>${t.ventas}</div><div><b class="rot">${r.deMemoria}</b>${t.memoria}</div><div><b class="rot">${r.mejorRacha}</b>${t.racha}</div></div>${r.reto?.ok ? `<p><span class="dob ok">${t.logrado} +Q${r.reto.pr}</span></p>` : ''}`
    + (e ? `<div class="cto"><span class="c"><img src="${img(`g-${e[0]}-feliz`)}" alt=""></span><p><b>${t.n[e[0]]}</b> <i class="est">${'★'.repeat(e[1])}</i><br>${cu}</p>${e[1] === 1 ? `<img class="reg" src="${img('r-' + RECUERDOS[e[0]])}" alt="${t.regalo}">` : ''}</div>` : '')
    + (!e && otras.length ? `<div class="sello">${otras.slice(0, 6).map(([v, n]) => `<span class="c"><img src="${img(`g-${v}-feliz`)}" alt="${t.n[v]} ${n}"></span>`).join('')}</div>` : '')
    + (r.primero && p.dia > 2 ? `${semana()}<p style="font-size:17px">${t.manana}: ${t.dias[diaReal(man)]}</p>` : '') + `<div class="bts"><button class="bt rot">${t.seguir}</button></div>`;
  await baja(); limpia(); estantes(); $('#fondo').className = ''; $('#gotas').className = '';
  const b = per.querySelector('[data-n]'), N = +b.dataset.n, t0 = performance.now(); (function sube(a) { const k = Math.min(1, (a - t0) / 700); b.textContent = 'Q' + Math.round(N * k); if (k < 1) requestAnimationFrame(sube); else S.moneda(); })(t0);
  per.querySelector('.bt').onclick = () => { S.moneda(); manana(); };
}
function semana() { const h = new Date(), l = [...Array(7)].map((_, i) => new Date(h.getFullYear(), h.getMonth(), h.getDate() - h.getDay() + i)); return `<div class="sem">${l.map((d, i) => `<span class="${p.abiertos?.includes(clave(d)) ? 'si' : ''} ${clave(d) === clave(h) ? 'hoy' : ''}">${t.semana[i]}</span>`).join('')}<b>${p.seguidos}${idi === 'ko' ? '' : ' '}${p.seguidos > 1 ? t.seg : t.seg1}</b></div>`; }
function colgar() { const g = $('#cuelga'), l = Object.keys(RECUERDOS).filter(v => estrellas(p.vecinos[v]) > 0); g.innerHTML = l.map((v, i) => { const x = (i + 0.5) / Math.max(6, l.length); return `<img src="${img('r-' + RECUERDOS[v])}" alt="" style="left:${x * 100}%;top:${Math.sin(x * Math.PI) * 26}%;animation-delay:-${i * .6}s">`; }).join(''); }
function manana() {
  modo = 'manana'; per.hidden = false; per.style.height = '100%'; $('#hud').style.opacity = 1; hud(); $('#quedan').textContent = ''; const hoy = new Date(), tipo = tipoDia(p, hoy), giro = giroDia(p), rt = retoDia(p), pri = p.dia > 2 && esPrimero(p, hoy), cs = costoSurtir(p), sg = siguientes(p);
  per.innerHTML = `<span class="caja">Q${p.dinero}</span><h2 class="rot">${idi === 'ko' ? p.dia + t.dia : t.dia + ' ' + p.dia}</h2><p>${t.dias[tipo]}${giro ? `<br>${t.giros[giro]}` : ''}${pri ? `<br><span class="dob">${t.doble}</span>` : ''}</p>${rt ? `<p class="rto">${t.reto}: ${t.retos[rt.k].replace('#', rt.n)}${rt.c ? `<img src="${img('c-' + rt.c)}" alt="">` : ''} <b>+Q${rt.pr}</b></p>` : ''}${sg.length ? `<div class="mejs">${sg.map(m => `<button class="mej ${p.dinero >= m.q ? 'si' : 'no'}" data-m="${m.id}"><b class="rot">${t.mejoras[m.id][0]}</b><span>${t.mejoras[m.id][1]}</span><em>Q${m.q}</em></button>`).join('')}</div>` : ''}<div class="bts"><button class="bt s rot" data-a="surtir" ${cs ? '' : 'disabled'}>${cs ? `${t.surtir} Q${Math.min(cs, p.dinero)}` : t.lleno}</button><button class="bt rot" data-a="abrir">${t.abrir}</button></div><button data-a="cua" class="rep">${t.repasar}</button>`;
  per.onclick = e => { const m = e.target.closest('.mej'), b = e.target.closest('[data-a]'); if (modo !== 'manana') return; if (m && comprar(p, m.dataset.m)) { S.adornar(); vib(20); estantes(); tienda(); guarda(); manana(); } if (!b) return; if (b.dataset.a === 'surtir') { if (surtir(p)) { S.moneda(); enVenta(p).forEach(pinta); guarda(); manana(); } } else if (b.dataset.a === 'abrir') { guarda(); abrir(); } else cuaderno(); };
}
function cuaderno() { modo = 'cuaderno'; per.innerHTML = `<p class="rot" style="font-size:21px">${t.cuaderno}</p><div class="cua">${Object.keys(p.vecinos).map(v => `<div><span class="c"><img src="${img(`g-${v}-normal`)}" alt=""></span><span class="p"><i class="est">${'★'.repeat(estrellas(p.vecinos[v]))}</i>${Object.entries(gusto(p, v)).map(([c, n]) => `<img src="${img('c-' + c)}" alt="">`.repeat(n)).join('')}</span></div>`).join('')}</div><div class="bts"><button class="bt rot">${t.volver}</button></div><div class="pie"><button class="rep">${t.como}</button>${window.ARTE ? '' : `<a class="rep" href="privacidad.html?${idi}">${t.privacidad}</a>`}<button class="rep" data-cr>${t.creditos}</button></div>`; per.querySelector('[data-cr]').onclick = e => { e.stopPropagation(); creditos(); }; per.querySelector('.bt').onclick = e => { e.stopPropagation(); manana(); }; per.querySelector('.pie button').onclick = e => { e.stopPropagation(); intro(manana); }; }
function creditos() { modo = 'creditos'; per.innerHTML = `<p class="rot" style="font-size:21px">${t.creditos}</p><div class="lic"><p>${t.hecho}</p><p>Poetsen One · Pablo Impallari, Rodrigo Fuenzalida<br>Asap Condensed · Omnibus-Type<br>Do Hyeon · Woowa Brothers<br>Chicle · Sudtipos<br>three.js · Capacitor · AndroidX</p><pre lang="en"></pre></div><div class="bts"><button class="bt rot">${t.volver}</button></div>`; per.querySelector('pre').textContent = LICENCIAS; per.querySelector('.bt').onclick = e => { e.stopPropagation(); cuaderno(); }; }
function tienda() { $('#fondo').style.backgroundImage = url('calle' + (p.lugar ? '-' + p.lugar : '')); per.style.backgroundColor = { lago: '#e0427f', puerto: '#f0642a', arco: '#1f9a6a' }[p.lugar] || ''; S.pieza(p.mejoras.includes('radio') ? 1 : 0); colgar(); }
window.__j = { get p() { return p; }, get turno() { return turno; }, vel: v => vel = v, manana, abrir, cierre, set: x => { p = x; estantes(); tienda(); } };
document.documentElement.lang = idi; estantes(); tienda(); inicio();
// Lo demás se va trayendo sin estorbar, para que nadie llegue a la ventana sin dibujo.
if (!window.ARTE) setTimeout(async () => { const l = [...Object.keys(VECINOS).flatMap(v => ['normal', 'feliz', 'apuro'].map(e => `g-${v}-${e}`)), 'gato', ...Object.keys(COSAS).map(c => 'c-' + c), ...Object.values(RECUERDOS).map(r => 'r-' + r)]; window.__g = []; for (const n of l) { const i = new Image(); i.src = img(n); window.__g.push(i); await i.decode().catch(() => {}); await new Promise(r => setTimeout(r, 15)); } }, 2500);
