import { ORDEN, PRENDAS, TIPOS, TALLAS, crear, medidasIniciales, avisos, tela, puntos, RANGO } from './moldes.js';
import { caja } from './geom.js';
import { repartir, pdfMolde, pdfPrueba, pdfPliego, escalaDe, escalaValida, PRUEBA } from './hojas.js';
import { t, T, pasos, poner, idioma, IDIOMAS } from './i18n.js';
import { DIB, figura } from './dibujos.js';
import { imprimir, enviar, letras } from './salida.js';

const $ = s => document.querySelector(s), app = $('#app'), hoja = $('#hoja');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CLAVE = 'moldecabal';
const region = (navigator.language || '').split('-')[1] || '';
let G = { idioma: { ko: 'ko', en: 'en' }[(navigator.language || 'es').slice(0, 2)] || 'es', un: region === 'US' ? 'in' : 'cm', papel: /^(KR|ES|AR|UY|PY|BR|PE|EC|BO|DE|FR|GB|IT)$/.test(region) ? 'a4' : 'carta', esc: {}, moldes: [], ult: { tipo: 'nino', v: 110 } };
try { G = { ...G, ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch { /* datos dañados: empezar limpio */ }
const guardarG = () => { try { localStorage.setItem(CLAVE, JSON.stringify(G)); } catch { /* sin espacio */ } };
poner(G.idioma);

// ---- números ----
const frac = v => { let e = Math.floor(v), o = Math.round((v - e) * 8); if (o === 8) { e++; o = 0; } const F = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'][o]; return (e || !F ? e : '') + F; };
const num = (cm, dec = 1) => G.un === 'in' ? frac(cm / 2.54) : String(Math.round(cm * 10 ** dec) / 10 ** dec);
const med = cm => num(cm) + (G.un === 'in' ? ' in' : ' cm');
const mmT = v => med(v / 10);

let P = null; // {pant, prenda, tipo, v, m, o, id, nombre, r, plan}
const papelEsc = () => G.esc[G.papel] || null;
function recalcular() {
  P.r = crear(P.prenda, P.m, P.o, P); P.av = avisos(P.prenda, P.m, P.r); P.tela = tela(P.r);
  P.plan = repartir(P.r.piezas, G.papel, papelEsc()?.s || [1, 1]);
  const g = P.id && G.moldes.find(x => x.id === P.id); // un molde guardado se actualiza solo
  if (g) { const n = { v: P.v, m: { ...P.m }, o: { ...P.o }, medidas: [...P.medidas] }; if (JSON.stringify([g.m, g.medidas]) !== JSON.stringify([n.m, n.medidas])) n.fecha = Date.now(); Object.assign(g, n); guardarG(); }
}
const personas = () => { const v = new Map(); for (const m of G.moldes) if (m.nombre && !v.has(m.nombre)) v.set(m.nombre, m); return [...v.values()]; };
const medidasPersona = n => { const r = {}; for (const m of [...G.moldes].reverse()) if (m.nombre === n) for (const k of m.medidas || []) if (k !== 'largo' && k !== 'manga') r[k] = m.m[k]; return r; };

function abrir(prenda, g = null) {
  const pre = PRENDAS[prenda];
  if (g) P = { medidas: [], ...structuredClone(g), pant: 'prenda' };
  else {
    const tipo = pre.tipos.includes(G.ult.tipo) ? G.ult.tipo : pre.tipos[0], v = tipo === G.ult.tipo ? G.ult.v : tipo === 'nino' ? 110 : 'M';
    const o = Object.fromEntries(Object.entries(pre.opciones).map(([k, a]) => [k, a.includes('normal') ? 'normal' : k === 'paleton' ? '4' : a[0]]));
    P = { pant: 'prenda', medidas: [], prenda, tipo, v, o, m: medidasIniciales(prenda, tipo, v, o), nombre: '', id: null };
  }
  recalcular(); pintar(); history.pushState({ p: 1 }, '');
}
function cambiarCuerpo(tipo, v) { if (tipo !== P.tipo) { P.nombre = ''; P.id = null; P.medidas = []; }
  P.tipo = tipo; P.v = v; P.m = { ...medidasIniciales(P.prenda, tipo, v, P.o), ...Object.fromEntries((P.medidas || []).map(k => [k, P.m[k]])) }; // lo ya medido manda sobre la talla
  G.ult = { tipo, v }; guardarG(); recalcular(); }

// ---- mesa de corte ----
function mesa(r, alto = 250) {
  const it = [...r.piezas.map(p => ({ p, w: p.caja.w, h: p.caja.h })), ...r.rects.filter(q => !r.piezas.length || q.h > 90).map(q => ({ q, w: Math.min(q.w, 1100), h: q.h }))];
  if (!it.length) return '';
  const A = 25, H0 = Math.max(...it.map(i => i.h)); let mejor = null;
  for (const W of [500, 700, 900, 1200, 1600, 2000, 2600]) {
    if (it.some(i => i.w + 2 * A > W)) continue; let x = A, y = A, f = 0; const L = [];
    for (const i of [...it].sort((a, b) => b.h - a.h)) { if (x + i.w + A > W) { x = A; y += f + A; f = 0; } L.push({ ...i, x, y }); x += i.w + A; f = Math.max(f, i.h); }
    const H = y + f + A, k = Math.min(360 / W, alto / H); if (!mejor || k > mejor.k) mejor = { k, W, H, L };
  }
  const { L } = mejor; const b = Math.max(...L.map(i => i.x + i.w)) + A; const W = Math.max(b, mejor.H * 1.05), H = mejor.H, dx = (W - b) / 2;
  let s = `<svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" class="mesa" style="aspect-ratio:${(W / H).toFixed(3)}" role="img" aria-label="${esc(t('piezas'))}"><defs><pattern id="c" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" class="cuad"/></pattern></defs><rect width="100%" height="100%" fill="url(#c)"/>`;
  const fs = Math.max(13, W / 26);
  for (const i of L) {
    const X = i.x + dx, pt = a => a.map(q => `${(q[0] - i.p.caja.x0 + X).toFixed(1)},${(q[1] - i.p.caja.y0 + i.y).toFixed(1)}`).join(' ');
    if (i.p) {
      s += `<polygon class="pz" points="${pt(i.p.corte)}"/><polygon class="cs" points="${pt(i.p.costura)}"/>`;
      for (const k of i.p.marcas) s += k.t === 'boton' ? `<circle class="bt" cx="${pt(k.p).split(',')[0]}" cy="${pt(k.p).split(',')[1]}" r="6"/>` : `<poly${k.t === 'bolsa' ? 'gon' : 'line'} class="mk" points="${pt(k.p)}"/>`;
      const h = i.p.hilo, c = pt([[(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2]]).split(','), nom = T.pieza(i.p.id), f = Math.min(fs, i.w * 1.5 / Math.max(nom.length, 4));
      if (f > W / 60) s += `<text x="${(X + i.w / 2).toFixed(0)}" y="${c[1]}" font-size="${f.toFixed(0)}">${esc(nom)}</text>`;
    } else {
      s += `<rect class="pz" x="${X}" y="${i.y}" width="${i.w}" height="${i.h}"/>`;
      if (i.q.id === 'telaPaletones') { const n = r.pal, e = i.w / i.q.w * n.paso * Math.ceil(i.q.w / i.w), v = e / 3; for (let x = X; x < X + i.w - 2; x += e) s += `<rect class="pl" x="${x + v}" y="${i.y}" width="${Math.max(0, Math.min(2 * v, X + i.w - x - v))}" height="${i.h}"/>`; }
      s += `<text x="${X + i.w / 2}" y="${i.y + i.h / 2 + fs * 0.35}" font-size="${fs.toFixed(0)}">${esc(mmT(i.q.w))} × ${esc(mmT(i.q.h))}</text>`;
    }
  }
  return s + '</svg>';
}

// ---- cinta métrica ----
const cinta = (id, val, min, max, paso = 0.5) => `<div class="cinta" data-cinta="${id}" data-min="${min}" data-max="${max}" data-paso="${paso}" data-val="${val}"><button data-a="paso" data-d="-1" aria-label="-">−</button><div class="ventana"><div class="tira"></div><i></i></div><button data-a="paso" data-d="1" aria-label="+">+</button></div>`;
const PX = 14; // px por paso
let alMover = {};
function montarCintas(raiz) {
  for (const c of raiz.querySelectorAll('.cinta')) {
    const min = +c.dataset.min, max = +c.dataset.max, paso = +c.dataset.paso, v = c.querySelector('.ventana'), tira = c.querySelector('.tira'), n = Math.round((max - min) / paso);
    tira.style.width = n * PX + 'px';
    // marca mayor: cada cm (o 10 cm en la estatura); en pulgadas, cada pulgada (o pie)
    const inU = G.un === 'in', pu = inU ? paso / 2.54 : paso, est = c.dataset.cinta === 'v', cada = est ? (inU ? 12 : 10) : Math.round(1 / pu); let h = '';
    for (let i = 0; i <= n; i++) { const k = Math.round((inU ? (min + i * paso) / 2.54 : min + i * paso) / pu), mayor = k % cada === 0; h += `<b class="${mayor ? 'm' : k % (cada / 2) === 0 ? 'd' : ''}" style="left:${i * PX}px">${mayor ? `<span>${Math.round(k * pu)}</span>` : ''}</b>`; }
    tira.innerHTML = h;
    let prog = -1; // última posición puesta por la app: ese desplazamiento no cuenta como gesto
    const ir = x => { prog = Math.round((x - min) / paso) * PX; v.scrollLeft = prog; };
    ir(+c.dataset.val);
    c.mover = d => { const x = Math.min(max, Math.max(min, +c.dataset.val + d * paso)); ir(x); poner1(x); };
    c.fijar = x => { x = Math.min(max, Math.max(min, x)); ir(x); c.dataset.val = x; };
    const poner1 = x => { x = Math.round(x * 1000) / 1000; if (x === +c.dataset.val) return; c.dataset.val = x; alMover[c.dataset.cinta]?.(x); };
    v.addEventListener('scroll', () => { if (Math.abs(v.scrollLeft - prog) < 1.5) return; prog = -1; poner1(Math.min(max, Math.max(min, min + Math.round(v.scrollLeft / PX) * paso))); }, { passive: true });
    v.tabIndex = 0; v.setAttribute('role', 'slider'); v.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); c.mover(d); } };
  }
}

// ---- pantallas ----
const cab = (tit, der = '') => `<header><button class="ic" data-a="atras" aria-label="${t('atras')}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h1>${esc(tit)}</h1>${der}</header>`;
const chips = (a, lista, sel, nom) => `<div class="chips">${lista.map(x => `<button data-a="${a}" data-v="${esc(x)}" aria-pressed="${x === sel}">${esc(nom(x))}</button>`).join('')}</div>`;
const nHojas = n => n === 1 ? t('hoja1') : t('hojas', { n });
const tituloDe = p => p.prenda === 'pantalon' ? t(p.o.corte === 'corto' ? 'o_corto' : 'o_largo') : t('p_' + p.prenda);
const cuerpoTxt = p => p.tipo === 'nino' ? med(p.v) : `${t(p.tipo)} ${p.v}`;

function inicio() {
  const g = G.moldes;
  app.className = 'inicio';
  const cintaN = Array.from({ length: 12 }, (_, i) => `<b>${i + 1}</b>`).join('');
  app.innerHTML = `<header class="portada"><h1>Molde Cabal</h1><button class="ic" data-a="ajustes" aria-label="${t('ajustes')}"><svg viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/></svg></button></header><div class="metro" aria-hidden="true">${cintaN}</div>
  ${g.length ? `<h2>${t('misMoldes')}</h2><div class="guardados">${g.map(m => { const me = Math.floor((Date.now() - m.fecha) / 2629800000); return `<button data-a="abrirG" data-v="${m.id}">${DIB[m.prenda]}<span><b>${esc(m.nombre || tituloDe(m))}</b><small>${esc(m.nombre ? tituloDe(m) : cuerpoTxt(m))}</small>${m.tipo === 'nino' && me >= 4 ? `<em>${t('crecio', { n: me })}</em>` : ''}</span></button>`; }).join('')}</div>` : ''}
  <h2>${t('queCoser')}</h2><div class="prendas">${ORDEN.map(p => { const c = PRENDAS[p]; return `<button data-a="prenda" data-v="${p}">${DIB[p]}<b>${t('p_' + p)}</b><small>${t('nivel' + c.nivel)}</small></button>`; }).join('')}</div>`;
}
function resumen() {
  const n = P.plan.hojas.length, L = P.tela;
  return `<div class="datos"><span><b>${n ? nHojas(n + 1) : t('sinImprimir')}</b></span><span><b>${t('telaDe')} ${G.un === 'in' ? (L.largo / 914.4).toFixed(1).replace('.0', '') + ' yd' : (L.largo / 1000).toFixed(2) + ' m'}</b><small>${L.cabe ? t('telaAprox') : t('telaAncha')}</small></span></div>`;
}
const listaMed = () => PRENDAS[P.prenda].medidas.map(k => `<button data-a="medida" data-v="${k}"${P.av.some(a => a.k === k) ? ' class="ojo"' : ''}><span>${t(k)}<small>${t(P.medidas?.includes(k) ? 'medido' : 'tipica')}</small></span><b>${med(P.m[k])}</b></button>`).join('');
const listaAv = () => P.av.map(a => `<p class="aviso">${t('a_' + a.t, { k: t(a.k) })}</p>`).join('');
function refrescar() { recalcular(); const q = (s, h) => { const e = $(s); if (e) e.innerHTML = h; }; q('#mesa', mesa(P.r)); q('#res', resumen()); q('#meds', listaMed()); q('#avs', listaAv()); }
function prenda() {
  const C = PRENDAS[P.prenda], per = personas().filter(x => C.tipos.includes(x.tipo));
  app.className = 'detalle';
  app.innerHTML = cab(P.nombre ? `${tituloDe(P)} · ${P.nombre}` : tituloDe(P), `<button class="tx" data-a="guardar">${t('guardar')}</button>`) + `
  <div id="mesa">${mesa(P.r)}</div><div id="res">${resumen()}</div>
  <section>${per.length || C.tipos.length > 1 ? `<h2>${t('paraQuien')}</h2>` : ''}${per.length ? chips('persona', per.map(x => x.nombre), P.nombre, x => x) : ''}${C.tipos.length > 1 ? chips('tipo', C.tipos, P.nombre ? '' : P.tipo, x => t(x)) : ''}
  ${P.tipo === 'nino' ? `<div class="fila"><h3>${t('estatura')}</h3><output id="vtxt">${med(P.v)}</output></div>${G.un === 'in' ? cinta('v', Math.round(P.v / 2.54) * 2.54, 30 * 2.54, 65 * 2.54, 2.54) : cinta('v', P.v, 75, 165, 1)}` : `<h3>${t('talla')}</h3>${chips('talla', TALLAS, P.v, x => x)}`}</section>
  ${Object.entries(C.opciones).length ? `<section>${Object.entries(C.opciones).map(([k, a]) => `<h3>${t('o_' + k)}</h3>${chips('op:' + k, a, P.o[k], x => k === 'paleton' ? med(+x) : t('o_' + x))}`).join('')}</section>` : ''}
  <footer><button class="pri" data-a="aMedidas">${t('seguir')}</button></footer>`;
  montarCintas(app);
  alMover.v = v => { cambiarCuerpo('nino', v); $('#vtxt').textContent = med(v); refrescar(); };
}
function medidas() {
  app.className = 'detalle';
  app.innerHTML = cab(t('medidas')) + `<p class="intro">${t('medidasAyuda')}</p><div id="avs">${listaAv()}</div><div id="meds" class="meds">${listaMed()}</div>${P.medidas.length ? `<button class="lk" data-a="medirTodas">${t('medir')}</button>` : `<button class="lk" data-a="sacar">${t('sacarTipicas')}</button>`}
  <footer>${P.medidas.length ? `<button class="pri" data-a="sacar">${t('sacar')}</button>` : `<button class="pri" data-a="medirTodas">${t('medir')}</button>`}</footer>`;
}
const quePedir = () => P.r.piezas.length === 0;
function salida() {
  if (quePedir()) return trazo();
  app.className = 'detalle';
  const op = (a, x, y, ic) => `<button class="opcion" data-a="${a}"><svg viewBox="0 0 24 24">${ic}</svg><span><b>${t(x)}</b><small>${y}</small></span></button>`;
  app.innerHTML = cab(tituloDe(P)) + `<h2>${t('comoSacar')}</h2>${P.prenda === 'circular' ? `<p>${t('pliegoCampana')}</p>` : ''}
  ${op('irImprimir', 'imprimir', `${t('imprimirSub')}. ${nHojas(P.plan.hojas.length + 1)}`, '<path d="M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z"/>')}
  ${op('irTrazo', 'trazar', t('trazarSub'), '<path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4"/>')}
  ${op('pliego', 'pliego', t('pliegoSub'), '<path d="M5 3h12v15a3 3 0 003 3H8a3 3 0 01-3-3zM17 18a3 3 0 003 3"/>')}
  <button class="sec" data-a="pasos">${t('verPasos')}</button>`;
}
// Una cosa por pantalla: 1 hoja de prueba, 2 medirla, 3 imprimir el molde.
function impresion() {
  const E = papelEsc(), un = G.un, W = PRUEBA[un].map(x => x / 10), paso = E && !P.medir ? 3 : P.paso === 2 ? 2 : 1;
  if (!P.med) { P.med = [...W]; P.vio = [false, false]; }
  app.className = 'detalle';
  app.innerHTML = cab(t('imprimir')) + [``, `
  <h3>${t('papel')}</h3>${chips('papel', ['carta', 'a4', 'oficio'], G.papel, x => t(x))}
  <h2>${t('paso1')}</h2><p>${t('paso1b')}</p><div class="dos"><button class="sec" data-a="impPrueba">${t('bImprimir')}</button><button class="sec" data-a="envPrueba">${t('bEnviar')}</button></div>
  <footer><button class="pri" data-a="aMedirPrueba">${t('yaImpresa')}</button></footer>`, `
  <h2>${t('paso2')}</h2><p>${t('paso2b')}</p>
  ${[0, 1].map(i => `<div class="fila"><h3>${t('linea' + (i + 1))}</h3><output id="l${i}"></output></div>${cinta('l' + i, P.med[i], ...(un === 'in' ? [Math.round(W[i] * 0.84 / 0.15875) * 0.15875, W[i] + 0.15875 * 12, 0.15875] : [Math.floor(W[i] * 0.84), Math.ceil(W[i] * 1.12), 0.1]))}<button class="sec conf" data-a="confLinea" data-v="${i}"></button>`).join('')}
  <p id="res2" class="ok"></p><footer><button class="pri" data-a="usarMedida">${t('seguir')}</button></footer>`, E ? `
  <p class="ok intro">${msgEsc(E.s)}</p><h2>${t('paso3')}</h2><p>${t('hojaMas', { n: P.plan.hojas.length })}. ${t('mismaImpresora')}</p><button class="lk" data-a="medirOtra">${t('otraImpresora')}</button>
  <footer class="dos"><button class="pri" data-a="impMolde">${t('bImprimir')}</button><button class="pri b" data-a="envMolde">${t('bEnviar')}</button></footer>` : ''][paso];
  if (paso === 2) { montarCintas(app); const f = P.fmed = () => { [0, 1].forEach(i => { $('#l' + i).textContent = med2(P.med[i]); const b = document.querySelectorAll('.conf')[i]; b.textContent = P.vio[i] ? '✓ ' + med2(P.med[i]) : t('siMide', { v: med2(P.med[i]) }); b.className = 'sec conf' + (P.vio[i] ? ' hecho' : ''); }); verEsc(); }; [0, 1].forEach(i => { alMover['l' + i] = x => { P.med[i] = x; P.vio[i] = true; f(); }; }); f(); }
}
const med2 = cm => G.un === 'in' ? (() => { const n = Math.round(cm / 2.54 * 16), e = Math.floor(n / 16), r = n % 16; if (!r) return e + ' in'; let a = r, b = 16; while (a % 2 === 0) { a /= 2; b /= 2; } return `${e} ${a}/${b} in`; })() : cm.toFixed(1) + ' cm';
const msgEsc = s => { const p = Math.round((s[0] + s[1]) * 500) / 10; return Math.abs(s[0] - 1) < 0.004 && Math.abs(s[1] - 1) < 0.004 ? t('cabal') : t('corrige', { p }); };
function verEsc() { const s = escalaDe(...P.med, G.un), vio = P.vio.every(Boolean), bien = escalaValida(s), ok = vio && bien; $('#res2').textContent = !vio ? '' : bien ? msgEsc(s) : t('raro'); $('#res2').className = bien ? 'ok' : 'aviso'; $('footer .pri').disabled = !ok; }

const extras = () => P.r.extra.map(e => e.t === 'botones' ? t('e_botones', { n: e.v }) : t('e_' + e.t, { v: mmT(e.v) }));
const rectTxt = q => `${T.pieza(q.id)}: ${mmT(q.w)} × ${mmT(q.h)}, ${t('cortar').toLowerCase()} ${q.copias}`;
const palTxt = () => { const p = P.r.pal; return p ? [t('palU'), t('palT', { n: p.n, a: mmT(p.vis), b: mmT(p.fondo * 2) }), t('palC', { c: mmT(p.visC) })] : []; };
function trazo() {
  const u = v => num(v / 10);
  app.className = 'detalle';
  const pz = P.r.piezas.map(p => {
    const q = puntos(p), k = 1000 / Math.max(q.w, 600), vb = `-14 -26 ${q.w + 40} ${q.h + 44}`, f = Math.max(q.w, 260) / 17;
    const svg = `<svg class="mesa" viewBox="${vb}"><defs><pattern id="d" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" class="cuad"/></pattern></defs><rect width="${q.w}" height="${q.h}" fill="url(#d)" class="cuad"/><polygon class="pz" points="${p.corte.map(a => `${a[0] - q.x0},${a[1] - q.y0}`).join(' ')}"/><polygon class="cs" points="${p.costura.map(a => `${a[0] - q.x0},${a[1] - q.y0}`).join(' ')}"/>${q.pts.map((a, i) => { const cx = q.w / 2 - a.x, cy = q.h / 2 - a.y, n = Math.hypot(cx, cy) || 1; return `<circle class="pt" cx="${a.x}" cy="${a.y}" r="${f * 0.28}"/><text x="${a.x + cx / n * f * 1.1}" y="${a.y + cy / n * f * 1.1 + f * 0.35}" font-size="${f}">${i + 1}</text>`; }).join('')}</svg>`;
    const mar = p.marcas.filter(m => m.t === 'pinza'); void k;
    return `<section><h2>${T.pieza(p.id)} <small>${t('cortar').toLowerCase()} ${p.copias}${p.doblez ? ' ' + t('enDoblez') : ''}</small></h2>${svg}<p>${t('mAyuda1', { w: mmT(q.w), h: mmT(q.h) })} ${t('mAyuda2')}</p>${p.id === 'panelCircular' ? `<p>${t('mCordel', { a: mmT(P.r.radio - 10), b: mmT(P.r.radio + P.m.largo * 10 + 15) })}</p>` : ''}
    <table><thead><tr><th>${t('punto')}</th><th>→ ${t('derecha')}</th><th>↓ ${t('abajo')}</th></tr></thead><tbody>${q.pts.map((a, i) => `<tr><td>${i + 1}${a.esquina ? '' : ` <small>${t('curvaT')}</small>`}</td><td>${u(a.x)}</td><td>${u(a.y)}</td></tr>`).join('')}${mar.map(m => m.p.map((a, i) => `<tr><td>${'◁▽▷'[i]}</td><td>${u(a[0] - q.x0)}</td><td>${u(a[1] - q.y0)}</td></tr>`).join('')).join('')}</tbody></table></section>`;
  }).join('');
  const re = P.r.rects.length ? `<section><h2>${t('regla')}</h2>${pz ? '' : `<div id="mesa">${mesa(P.r)}</div>`}<ul>${P.r.rects.map(q => `<li>${esc(rectTxt(q))}</li>`).join('')}</ul>${palTxt().map(x => `<p>${x}</p>`).join('')}<p><small>${t('conCostura')}</small></p></section>` : '';
  app.innerHTML = cab(tituloDe(P)) + pz + re + secPasos();
}
const secPasos = () => `${P.r.extra.length ? `<section><h2>${t('materiales')}</h2><ul>${extras().map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}<section><h2>${t('pasos')}</h2><p>${t('incluye')}</p><ol>${pasos(P.prenda).map(x => `<li>${x}</li>`).join('')}</ol></section><p class="nota">${t('probar')}</p>`;
function verPasos() { app.className = 'detalle'; app.innerHTML = cab(t('verPasos')) + (P.r.rects.length ? `<section><h2>${t('regla')}</h2><ul>${P.r.rects.map(q => `<li>${esc(rectTxt(q))}</li>`).join('')}</ul></section>` : '') + secPasos(); }

const datosPdf = () => ({
  titulo: tituloDe(P) + (P.nombre ? ` · ${P.nombre}` : ''), sub: PRENDAS[P.prenda].medidas.map(k => `${t(k)} ${med(P.m[k]).replace(/[⅛¼⅜½⅝¾⅞]/g, c => ' ' + { '⅛': '1/8', '¼': '1/4', '⅜': '3/8', '½': '1/2', '⅝': '5/8', '¾': '3/4', '⅞': '7/8' }[c])}`).join(' · '), info: (P.nombre || cuerpoTxt(P)).replace(/[⅛¼⅜½⅝¾⅞]/g, ''),
  bloques: [[t('piezas'), [t('incluye'), t('probar')]], ...(P.r.rects.length ? [[t('regla'), P.r.rects.map(rectTxt)]] : []), ...(P.r.extra.length ? [[t('materiales'), extras()]] : []), [t('pasos'), pasos(P.prenda)]].map(([a, b]) => [a, b.map(x => x.replace(/[⅛¼⅜½⅝¾⅞]/g, c => ' ' + { '⅛': '1/8', '¼': '1/4', '⅜': '3/8', '½': '1/2', '⅝': '5/8', '¾': '3/4', '⅞': '7/8' }[c]).replace(/×/g, 'x'))]),
});
const archivo = () => ('molde-' + tituloDe(P) + '-' + (P.nombre || cuerpoTxt(P))).normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase().replace(/-$/, '');
async function mandar(f, crearB, nombre) { try { await f(crearB(), nombre, G.papel); return true; } catch (e) { if (e?.name !== 'AbortError') { console.error(e); decir(t('noLetras')); } return false; } }
function fijarEscala() { const s = escalaDe(...P.med, G.un); G.esc[G.papel] = { s, med: [...P.med] }; P.medir = false; P.paso = 1; guardarG(); recalcular(); }
async function molde(f) {
  const s = papelEsc().s;
  if (await mandar(f, () => pdfMolde(P.r, G.papel, s, T, datosPdf(), letras).bytes, archivo())) { if (!P.id) guardarMolde(P.nombre); impresion(); }
}
// ---- hojas inferiores ----
function abrirHoja(h, monta) { hoja.innerHTML = `<div class="velo" data-a="cerrar"></div><div class="panel" role="dialog" aria-modal="true"><button class="cx" data-a="cerrar" aria-label="${t('cerrar')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${h}</div>`; hoja.className = 'ab'; monta?.(); }
const cerrarHoja = () => { if (P?.pant === 'medidas' && hoja.className) setTimeout(() => P?.pant === 'medidas' && !hoja.className && medidas()); hoja.className = ''; hoja.innerHTML = ''; };
const ayudaDe = k => k === 'largo' ? t('c_largo_' + (P.prenda === 'gabacha' ? 'gabacha' : ['camisa', 'playera', 'bata'].includes(P.prenda) ? 'arriba' : 'abajo')) : t('c_' + k);
function hojaMedida(k) {
  const orden = PRENDAS[P.prenda].medidas, sig = orden[orden.indexOf(k) + 1], pa = G.un === 'in' ? 0.3175 : 0.5, [a, b] = RANGO[k], a2 = G.un === 'in' ? Math.ceil(a / 2.54) * 2.54 : a;
  abrirHoja(`<div class="fila"><h2>${t(k)}</h2><label class="campo"><input id="vm" inputmode="decimal" value="${G.un === 'in' ? Math.round(P.m[k] / 2.54 * 8) / 8 : P.m[k]}" aria-label="${t(k)}">${G.un}</label></div><div class="como">${figura(k, P.tipo, P.prenda)}<p>${ayudaDe(k)}</p></div>${cinta('m', P.m[k], a2, b, pa)}<p><small>${t('deCuerpo')}</small></p><button class="pri" data-a="medidaOk" data-v="${k}">${sig ? t('siguiente', { k: t(sig).toLowerCase() }) : t('listo')}</button>`, () => {
    montarCintas(hoja); const i = $('#vm'), f = v => { P.m[k] = v; refrescar(); };
    alMover.m = v => { i.value = G.un === 'in' ? Math.round(v / 2.54 * 8) / 8 : v; f(v); };
    i.onfocus = () => i.select(); i.oninput = () => { const v = parseFloat(i.value.replace(',', '.')) * (G.un === 'in' ? 2.54 : 1); if (v >= a && v <= b) { hoja.querySelector('.cinta').fijar(v); f(Math.round(v * 100) / 100); } }; i.onkeydown = e => { if (e.key === 'Enter') acc.medidaOk(k); };
  });
}
function guardarMolde(nombre) {
  const g = { id: P.id || Date.now().toString(36), prenda: P.prenda, tipo: P.tipo, v: P.v, m: { ...P.m }, o: { ...P.o }, medidas: P.medidas || [], nombre: nombre.trim(), fecha: Date.now() };
  G.moldes = [g, ...G.moldes.filter(x => x.id !== g.id)]; P.id = g.id; P.nombre = g.nombre; guardarG();
}
function hojaGuardar() {
  const per = personas(); abrirHoja(`<h2>${t('nombre')}</h2><input id="nom" maxlength="24" autocomplete="off" value="${esc(P.nombre)}" aria-label="${t('nombre')}">${per.length ? chips('nomDe', per.map(x => x.nombre), '', x => x) : ''}<button class="pri" data-a="guardarYa">${t('guardar')}</button>${P.id ? `<button class="lk rojo" data-a="borrar">${t('borrar')}</button>` : ''}`, () => { const n = $('#nom'); n.onkeydown = e => { if (e.key === 'Enter') acc.guardarYa(); }; });
}
let tAv; function decir(s, deshacer) { const a = $('#aviso'); a.innerHTML = `<span>${esc(s)}</span>${deshacer ? `<button data-a="deshacer">${t('deshacer')}</button>` : ''}`; a.className = 'ab'; clearTimeout(tAv); tAv = setTimeout(() => { a.className = ''; }, deshacer ? 6000 : 2600); }
function hojaAjustes() { abrirHoja(`<h2>${t('idioma')}</h2>${chips('idioma', IDIOMAS, idioma(), x => ({ es: 'Español', en: 'English', ko: '한국어' }[x]))}<h2>${t('unidad')}</h2>${chips('unidad', ['cm', 'in'], G.un, x => t(x))}<h2>${t('papel')}</h2>${chips('papel', ['carta', 'a4', 'oficio'], G.papel, x => t(x))}<button class="pri" data-a="cerrar">${t('listo')}</button>`); }

let borrado = null;
const PANT = { prenda, medidas, salida, impresion, trazo, pasos: verPasos };
function pintar() { alMover = {}; if (!P) inicio(); else PANT[P.pant](); document.documentElement.lang = idioma(); }
const ir = p => { P.pant = p; pintar(); scrollTo(0, 0); history.pushState({ p }, ''); };
function atras() { if (hoja.className) { cerrarHoja(); history.pushState({}, ''); return; } if (!P) return; const de = P.pant; if (de === 'impresion' && P.paso === 2) { P.paso = 1; impresion(); history.pushState({ p: de }, ''); return; } P.medir = false; if (de === 'prenda') P = null; else if (de === 'medidas') P.pant = 'prenda'; else if (de === 'salida' || quePedir()) P.pant = 'medidas'; else P.pant = 'salida'; pintar(); scrollTo(0, 0); }
const acc = {
  prenda: v => { abrir(v); scrollTo(0, 0); }, abrirG: v => { const g = G.moldes.find(x => x.id === v); abrir(g.prenda, g); scrollTo(0, 0); }, atras: () => history.back(), cerrar: cerrarHoja, ajustes: hojaAjustes,
  tipo: v => { cambiarCuerpo(v, v === 'nino' ? 110 : 'M'); prenda(); }, talla: v => { cambiarCuerpo(P.tipo, v); prenda(); },
  persona: n => { const g = personas().find(x => x.nombre === n); P.id = null; P.medidas = []; cambiarCuerpo(g.tipo, g.v); const mp = medidasPersona(n); for (const k in P.m) if (mp[k]) { P.m[k] = mp[k]; P.medidas.push(k); } P.nombre = n; recalcular(); prenda(); },
  medidaOk: k => { if (!P.medidas.includes(k)) P.medidas.push(k); const o = PRENDAS[P.prenda].medidas, sig = o[o.indexOf(k) + 1]; refrescar(); if (sig) hojaMedida(sig); else { cerrarHoja(); medidas(); } }, medida: hojaMedida, paso: (v, b) => b.closest('.cinta').mover(+b.dataset.d), guardar: hojaGuardar, nomDe: v => { $('#nom').value = v; acc.guardarYa(); },
  guardarYa: () => { guardarMolde($('#nom').value); cerrarHoja(); pintar(); decir(t('guardado')); }, borrar: () => { borrado = G.moldes.find(x => x.id === P.id); G.moldes = G.moldes.filter(x => x !== borrado); guardarG(); cerrarHoja(); P = null; pintar(); decir(t('borrado'), true); }, deshacer: () => { if (borrado) { G.moldes.unshift(borrado); borrado = null; guardarG(); $('#aviso').className = ''; if (!P) pintar(); } },
  aMedidas: () => ir('medidas'), medirTodas: () => hojaMedida(PRENDAS[P.prenda].medidas[0]), sacar: () => ir('salida'), irImprimir: () => ir('impresion'), irTrazo: () => ir('trazo'), pasos: () => ir('pasos'),
  papel: v => { G.papel = v; guardarG(); if (P) { P.med = null; P.medir = false; recalcular(); if (P.pant === 'impresion') return impresion(); if (P.pant === 'prenda') refrescar(); } if (hoja.className) hojaAjustes(); },
  confLinea: v => { P.vio[v] = true; P.fmed(); }, aMedirPrueba: () => { P.paso = 2; P.med = null; impresion(); scrollTo(0, 0); }, usarMedida: () => { fijarEscala(); impresion(); scrollTo(0, 0); }, medirOtra: () => { P.medir = true; P.paso = 1; P.med = null; impresion(); }, impPrueba: () => mandar(imprimir, () => pdfPrueba(G.papel, T, letras, G.un), 'hoja-de-prueba'), envPrueba: () => mandar(enviar, () => pdfPrueba(G.papel, T, letras, G.un), 'hoja-de-prueba'),
  impMolde: () => molde(imprimir), envMolde: () => molde(enviar), pliego: () => mandar(enviar, () => { let a = 900, o = pdfPliego(P.r, T, datosPdf(), letras, a); while (!o && a < 2000) o = pdfPliego(P.r, T, datosPdf(), letras, a += 100); return o.bytes; }, archivo() + '-pliego'),
  idioma: v => { G.idioma = v; poner(v); guardarG(); pintar(); hojaAjustes(); }, unidad: v => { G.un = v; if (P) P.med = null; guardarG(); pintar(); hojaAjustes(); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [a, k] = b.dataset.a.split(':');
  if (a === 'op') { const v = b.dataset.v, antes = medidasIniciales(P.prenda, P.tipo, P.v, P.o); P.o[k] = v; const nue = medidasIniciales(P.prenda, P.tipo, P.v, P.o); for (const x of ['largo', 'manga']) if (antes[x] !== nue[x]) { P.m[x] = nue[x]; P.medidas = P.medidas.filter(q => q !== x); } recalcular(); const y = scrollY; prenda(); scrollTo(0, y); return; }
  const y = scrollY; acc[a](b.dataset.v, b); if (['tipo', 'talla', 'persona'].includes(a)) scrollTo(0, y);
});
addEventListener('popstate', atras);
pintar();
if ('serviceWorker' in navigator && location.protocol === 'https:' && !globalThis.Capacitor) navigator.serviceWorker.register('sw.js').catch(() => {});
