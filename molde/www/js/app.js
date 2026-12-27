import { medidasDe, ORDEN, DEL_CUELLO, PRENDAS, TIPOS, TALLAS, crear, medidasIniciales, segunMedidas, avisos, chocan, tela, dibujoTela, puntos, deForro, hiloRect, RANGO, COSTURAS, conRegla, enPapel } from './moldes.js';
import { caja, lineaDeCoser } from './geom.js';
import { repartir, pdfMolde, pdfPrueba, pdfPliego, juntar, escalaDe, escalaValida, mapa, PRUEBA } from './hojas.js';
import { cambioContorno, aplicar, asas, cabe, cerca, descuadres, emparejar, enLado, hay, libre, medida, mitades, partir, TOPE } from './ajuste.js';
import { dxf } from './dxf.js';
import { CORREO, CONTACTO, FECHA, PRIVACIDAD } from './privacidad.js';
import { t, T, X, pasos, poner, unidades, idioma, IDIOMAS } from './i18n.js';
import { vista } from './prenda.js';
import { TELAS, COLORES, DEFECTO, patron } from './telas.js';
import { ic } from './iconos.js';
import { dibujoPaso } from './guia.js';
import { orillas, dibujo as dibujoTraza } from './traza.js';
import { figura } from './dibujos.js';
import { escribirCopia, juntarCopia } from './copia.js';
import { terminadas, senales, cambiadas, encoger, porcientoEncoge } from './terminado.js';
import { imprimir, enviar, enviarDxf, enNativo, cayoAntes, letras } from './salida.js';

const $ = s => document.querySelector(s), app = $('#app'), hoja = $('#hoja');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CLAVE = 'moldecabal';
const region = (navigator.language || '').split('-')[1] || '';
let roto = false; // lo guardado no se pudo leer
let G = { idioma: { ko: 'ko', en: 'en' }[(navigator.language || 'es').slice(0, 2)] || 'es', un: region === 'US' ? 'in' : 'cm', papel: /^(KR|ES|AR|UY|PY|BR|PE|EC|BO|DE|FR|GB|IT)$/.test(region) ? 'a4' : 'carta', costura: 10, esc: {}, moldes: [], ult: { tipo: 'nino', v: 110 } };
try { G = { ...G, ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch { roto = true; try { localStorage.setItem(CLAVE + '-roto', localStorage.getItem(CLAVE)); } catch { /* sin espacio */ } } // datos dañados: se guarda una copia y se empieza limpio
G.moldes = (Array.isArray(G.moldes) ? G.moldes : []).filter(x => x?.id && PRENDAS[x.prenda] && x.m && x.o);
for (const x of G.moldes) { for (const k in x.m) if (!Number.isFinite(x.m[k])) { delete x.m[k]; x.medidas = (x.medidas || []).filter(q => q !== k); }
  if (x.cortes && !(Array.isArray(x.cortes) && x.cortes.every(c => c?.id && [c.a, c.b].every(z => Array.isArray(z) && z.every(Number.isFinite))))) delete x.cortes; if (x.aj && (typeof x.aj !== 'object' || !Object.values(x.aj).every(q => q && typeof q === 'object' && Object.values(q).every(z => Array.isArray(z) && z.every(Number.isFinite))))) delete x.aj; }
G.ancho = +G.ancho || 1500; G.esc ??= {}; if (!G.ult?.tipo) G.ult = { tipo: 'nino', v: 110 };
let lleno = false; // el teléfono no tiene espacio: se dice en cada pantalla hasta que se arregle
const guardarG = () => { unidades(G.un); try { localStorage.setItem(CLAVE, JSON.stringify(G)); lleno = false; return true; } catch { lleno = true; return false; } }; // falso: ya no hay espacio
poner(G.idioma); unidades(G.un);

const lt = n => t('l_' + n);
// ---- números ----
const frac = v => { let e = Math.floor(v), o = Math.round((v - e) * 8); if (o === 8) { e++; o = 0; } const F = ['', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8'][o]; return (e || !F ? e : '') + (e && F ? '\u00a0' : '') + F; };
const num = (cm, dec = 1) => G.un === 'in' ? frac(cm / 2.54) : String(Math.round(cm * 10 ** dec) / 10 ** dec);
const med = cm => num(cm) + (G.un === 'in' ? '\u00a0in' : idioma() === 'ko' ? 'cm' : '\u00a0cm');
const mmT = v => med(v / 10);

// ---- probador 3D: se carga aparte para que la portada salga de inmediato ----
// Si la gráfica del teléfono cerró la app la vez pasada, ahora se abre con el dibujo plano; a la segunda, ya siempre
const memo3D = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { return null; } };
if (memo3D('mc3dprueba')) { memo3D('mc3dcaidas', +(memo3D('mc3dcaidas') || 0) + 1); }
const sin3D = !!memo3D('mc3dprueba') || +memo3D('mc3dcaidas') >= 2; memo3D('mc3dprueba', null);
let cayo = null, prob = null, cargando = null, tiene3D = !sin3D && (() => { try { const g = document.createElement('canvas').getContext('webgl2'); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch { return false; } })();
const datos3D = (p, r = enteroDe(p)) => ({ prenda: p.prenda, r: r.entero || r, m: completas(p), o: p.o, tipo: p.tipo, v: p.v, tela: telaDe(p) });
const ponerlo = d => { try { prob.poner(d); return true; } catch (e) { console.error(e); return false; } };
async function vestir(caja, d, { plan = null, gira = true, listo } = {}) { // plan: la prenda sale armándose desde las piezas de la mesa
  if (!tiene3D || !caja) return;
  try { if (!prob) { if (await (cayo ??= cayoAntes())) throw new Error('la gráfica cerró la app la vez pasada'); memo3D('mc3dprueba', 1); const ya = () => memo3D('mc3dprueba', null); setTimeout(ya, 6000); addEventListener('pagehide', ya); document.addEventListener('visibilitychange', () => { if (document.hidden) ya(); }); const m = await (cargando ??= import('./probador.js')); prob ??= m.crearProbador(); } } catch (e) { console.error(e); tiene3D = false; caja.classList.remove('espera'); return; }
  if (!caja.isConnected) return;
  prob.cierra(); if (!caja.contains(prob.lienzo) && gira) prob.girar(0.42); if (!ponerlo(d)) { caja.classList.remove('espera'); prob.lienzo.remove(); return; }
  caja.classList.remove('espera'); caja.classList.add('con3d'); caja.append(prob.lienzo); prob.solo(gira); if (plan) prob.armar(plan); listo?.();
}
const en3D = () => !!(prob && $('#mesa')?.contains(prob.lienzo));

let paraQuien = ''; // a quién se le va a coser lo próximo que se escoja
let P = null; // {pant, prenda, tipo, v, m, o, id, nombre, r, plan}
const completas = p => ({ ...medidasIniciales(p.prenda, p.tipo, p.v, p.o), ...p.m }); // un molde guardado antes puede no traer una medida nueva
const conPrueba = p => { const m = completas(p); for (const k in p.fit || {}) if (k in m) m[k] = Math.min(RANGO[k][1], Math.max(RANGO[k][0], m[k] + p.fit[k])); return m; }; // lo corregido al probar cambia el molde, no las medidas de la persona
const paraTela = p => encoger(armarMolde(p, 10), p.enc); // sin costura en el molde, la tela igual tiene que alcanzar para dejarla
const armarMolde = (p, c = 10) => partir(aplicar(crear(p.prenda, conPrueba(p), p.o, { tipo: p.tipo, v: p.v, ancho: G.ancho, enc: p.enc }, c), p.aj), p.cortes); // con los cambios hechos a mano
const enteroDe = p => { try { const r = armarMolde(p); return r.entero || r; } catch (e) { console.warn(e); return crear(p.prenda, medidasIniciales(p.prenda, p.tipo, p.v, p.o), p.o, p, 10); } }; // para dibujar la prenda: nunca debe dejar la portada en blanco
const papelEsc = () => G.esc[G.papel] || null;
const huella = x => JSON.stringify([x.v, x.m, x.o, x.aj || null, x.cortes || null, x.fit || null, x.enc || null]);
// ¿El cambio borra algo que la persona ya había medido o corregido? Agregar medidas nuevas no cuenta.
const pisa = (a, n) => (a.medidas || []).some(k => a.m[k] !== n.m[k]) || (a.v !== n.v && (a.tipo === 'nino' ? a.medidas?.length > 0 || a.nombre : a.nombre && !a.medidas?.length && !n.medidas?.length)) || (hay(a.aj) && JSON.stringify(a.aj) !== JSON.stringify(n.aj)) || (a.cortes?.length > 0 && JSON.stringify(a.cortes) !== JSON.stringify(n.cortes)) || ['o', 'fit', 'enc'].some(k => JSON.stringify(a[k] || null) !== JSON.stringify(n[k] || null));
// Lo que se guardó a propósito (una forma nueva, el encogimiento) ya es parte del molde: "volver a como estaba" no se lo lleva
const acepta = (...ks) => { const g = guardado(); if (!g) return; if (!g.antes) { P.abierto = JSON.stringify(g); return; } const a = JSON.parse(g.antes); for (const k of ks) { if (P[k] === undefined) delete a[k]; else a[k] = JSON.parse(JSON.stringify(P[k])); } delete a.antes; P.abierto = JSON.stringify(a); if (pisa(a, g)) g.antes = P.abierto; else delete g.antes; guardarG(); };
// Al pasar de pantalla, lo que se agregó sin pisar nada queda como punto de regreso (y no la mitad de un número)
const asienta = () => { const g = guardado(); if (g && !g.antes && (!P.firme || !P.abierto || !pisa(JSON.parse(P.abierto), g))) P.abierto = JSON.stringify(g); };
const guardado = () => P?.id && G.moldes.find(x => x.id === P.id);
// Franja que dice que el molde guardado cambió, con la salida a mano
const franjaCambio = () => { const g = guardado(); return (lleno ? `<p class="aviso">${t('sinEspacio')}</p>` : '') + (g?.antes ? `<div class="cambio"><p>${esc(t(P.nombre ? 'cambioDe' : 'cambioM', { n: P.nombre }))}</p><button class="lk" data-a="comoAntes">${t('comoAntes')}</button><button class="lk" data-a="dejarAsi">${t('dejarAsi')}</button>${P.nombre ? `<button class="lk" data-a="deOtra">${t('esOtro')}</button>` : `<button class="lk" data-a="aparte">${t('aparte')}</button>`}</div>` : ''); };
// Lo que no se midió se completa con la talla que le toca a lo que sí se midió
function completar() { if (!P.medidas.length) return; const z = segunMedidas(P.prenda, P.tipo, P.v, P.o, P.m, P.medidas); P.v = z.v; for (const k in z.m) if (!P.medidas.includes(k)) P.m[k] = z.m[k]; }
function recalcular() {
  T.bajo = /^(pantalon|falda|licra)/.test(P.prenda); T.dama = P.tipo === 'mujer'; T.falda = (l => l.includes('talle') && l.includes('largo'))(medidasDe(P.prenda, P.o, P.tipo)); /* en un vestido, "largo" es el de la falda */ P.r = encoger(armarMolde(P, G.costura), P.enc); P.av = avisos(P.prenda, P.m, P.r); { const r = P.r, a = G.ancho; Object.defineProperty(P, 'metros', { configurable: true, enumerable: false, get() { const v = tela(G.costura ? r : paraTela(P), a); Object.defineProperty(P, 'metros', { configurable: true, enumerable: false, value: v }); return v; } }); } // acomodar la tela tarda: solo cuando se pide
  const { r } = P, pl = G.papel, s = papelEsc()?.s || [1, 1]; // acomodar las hojas tarda: se hace solo cuando alguien pregunta
  Object.defineProperty(P, 'plan', { configurable: true, enumerable: false, get() { const v = repartir(enPapel(r), pl, s); Object.defineProperty(P, 'plan', { configurable: true, enumerable: false, value: v }); return v; } });
  const g = P.id && G.moldes.find(x => x.id === P.id); // un molde guardado se actualiza solo
  if (g && P.hecha && JSON.stringify([g.v, g.m, g.o]) !== JSON.stringify([P.v, P.m, P.o])) { P.hecha = undefined; P.hechos = []; } // con otras medidas es otra prenda, todavía sin coser
  if (g) { const n = { tela: P.tela, foto: P.foto, hechos: P.hechos, hecha: P.hecha, tz: P.tz, fotoFin: P.fotoFin, aj: P.aj, cortes: P.cortes, fit: P.fit, enc: P.enc, v: P.v, m: { ...P.m }, o: { ...P.o }, medidas: [...P.medidas] }; n.fm = fechasDe(g, n); if (huella(g) !== huella(n)) n.mod = Date.now(); /* para saber cuál copia es la más nueva */ if (JSON.stringify([g.m, g.medidas]) !== JSON.stringify([n.m, n.medidas])) n.fecha = Date.now();
    if (P.firme && P.abierto && pisa(JSON.parse(P.abierto), n)) g.antes ??= P.abierto; /* cómo estaba, para poder volver */ if (g.antes && !pisa(JSON.parse(g.antes), n)) delete g.antes; // lo volvió a dejar igual a mano
    Object.assign(g, n); guardarG(); }
}
const NOMID = { es: 'Español', en: 'English', ko: '한국어' };
const costuraTxt = c => c ? med(c / 10) : t('sinCostura').toLowerCase();
const igualNombre = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(), comoYa = n => personas().find(x => x.nombre !== P?.nombre && igualNombre(x.nombre) === igualNombre(n))?.nombre || n; // "Jose" y "José" son la misma persona
const personas = () => { const v = new Map(); for (const m of G.moldes) if (m.nombre && !v.has(m.nombre)) v.set(m.nombre, m); return [...v.values()]; };
// Cuándo se tomó cada medida: así, al empezar otra prenda, vale la última y no la del molde que esté primero en la lista
const fechasDe = (g, n) => Object.fromEntries((n.medidas || []).map(k => [k, g?.m[k] === n.m[k] && g.medidas?.includes(k) ? g.fm?.[k] ?? g.fecha ?? 0 : Date.now()]));
const medidasPersona = n => { const r = {}, f = {}; for (const m of [...G.moldes].reverse()) if (m.nombre === n) for (const k of m.medidas || []) if (k !== 'largo' && k !== 'manga') { const z = m.fm?.[k] ?? m.fecha ?? 0; if (!(f[k] > z)) { f[k] = z; r[k] = m.m[k]; } } if (r.cadera) r.panza = Math.max(r.cadera, r.panza || r.cintura || 0); /* lo más ancho nunca es menos que la cadera */ return r; };

// El largo de un pantalón se mide igual en todos: si ya se lo midió con otro, sigue valiendo
function mismoLargo() { const Q = GRUPOS.pantalones, x = Q.includes(P.prenda) && G.moldes.find(z => z.nombre === P.nombre && Q.includes(z.prenda) && z.medidas?.includes('largo') && Math.abs(z.m.largo - P.m.largo) < 12); if (x) { P.m.largo = x.m.largo; if (!P.medidas.includes('largo')) P.medidas.push('largo'); } }
// Lo último que se midió sirve para la prenda siguiente: volver a lo típico sin avisar haría cortar otra talla
function trae() {
  const u = [...G.moldes].sort((a, b) => (b.mod || b.fecha || 0) - (a.mod || a.fecha || 0))[0]; if (!u?.medidas?.length && !u?.nombre || !PRENDAS[P.prenda].tipos.includes(u.tipo)) return; u.medidas ??= [];
  const m = u.nombre ? medidasPersona(u.nombre) : Object.fromEntries(u.medidas.filter(k => k !== 'largo' && k !== 'manga').map(k => [k, u.m[k]])); if (!m.panza && m.cadera) m.panza = Math.max(m.cadera, m.cintura || 0);
  P.tipo = u.tipo; P.v = u.v; P.m = medidasIniciales(P.prenda, u.tipo, u.v, P.o); for (const k in P.m) if (m[k]) { P.m[k] = m[k]; P.medidas.push(k); } if (!P.medidas.length && !u.nombre) return;
  P.nombre = u.nombre || ''; P.trae = true; if (u.nombre) mismoLargo(); completar();
}
function abrir(prenda, g = null, seguir = false) {
  borrando = false;
  const pre = PRENDAS[prenda];
  if (g) { P = { medidas: [], ...JSON.parse(JSON.stringify(g)), pant: 'prenda' }; P.m = completas(P); try { armarMolde(P); } catch { delete P.aj; delete P.cortes; try { armarMolde(P); } catch { P.m = medidasIniciales(P.prenda, P.tipo, P.v, P.o); P.medidas = []; } } P.abierto = JSON.stringify(g); P.firme = true; }
  else {
    if (!G.ult.ya && pre.adulto) G.ult = { tipo: pre.adulto, v: 'M' };
    const tipo = pre.tipos.includes(G.ult.tipo) ? G.ult.tipo : pre.tipos[0], v = tipo === G.ult.tipo ? G.ult.v : tipo === 'nino' ? 110 : 'M';
    const o = Object.fromEntries(Object.entries(pre.opciones).map(([k, a]) => [k, a.includes('normal') ? 'normal' : k === 'paleton' ? '4' : a[0]]));
    for (const [k, x] of Object.entries(G.op?.[prenda] || {})) if (pre.opciones[k]?.includes(x)) o[k] = x; // la última forma que escogió sigue escogida
    P = { pant: 'prenda', medidas: [], prenda, tipo, v, o, m: medidasIniciales(prenda, tipo, v, o), nombre: '', id: null };
    if (seguir) trae();
  }
  cierraAviso(); recalcular(); pintar(); history.pushState({ p: 1 }, '');
}
// Empieza otro molde de la misma prenda: nada de la persona anterior pasa al nuevo
const otroMolde = () => { for (const k of ['aj', 'cortes', 'fit', 'enc', 'hechos', 'hecha', 'tz', 'fotoFin', 'abierto', 'firme']) delete P[k]; P.mide = null; P.nombre = ''; P.id = null; P.medidas = []; };
function cambiarCuerpo(tipo, v) { if (tipo !== P.tipo) otroMolde(); P.movio = P.medidas.length > 0 && v !== P.v;
  P.tipo = tipo; P.v = v; P.m = { ...medidasIniciales(P.prenda, tipo, v, P.o), ...Object.fromEntries((P.medidas || []).map(k => [k, P.m[k]])) }; // lo ya medido manda sobre la talla
  G.ult = { tipo, v, ya: 1 }; guardarG(); completar(); recalcular(); }

// ---- mesa de corte ----
function disponer(r, alto = 250) { // cómo se acomodan las piezas sobre la mesa
  const it = [...r.piezas.map(p => ({ p, w: p.caja.w, h: p.caja.h })), ...r.rects.filter(q => !r.piezas.length || q.h > 90).map(q => ({ q, w: Math.min(q.w, 1100), h: q.h }))];
  if (!it.length) return null;
  const A = 25, H0 = Math.max(...it.map(i => i.h)); let mejor = null;
  for (const W of [500, 700, 900, 1200, 1600, 2000, 2600]) {
    if (it.some(i => i.w + 2 * A > W)) continue; let x = A, y = A, f = 0; const L = [];
    for (const i of [...it].sort((a, b) => b.h - a.h)) { if (x + i.w + A > W) { x = A; y += f + A; f = 0; } L.push({ ...i, x, y }); x += i.w + A; f = Math.max(f, i.h); }
    const H = y + f + A, k = Math.min(360 / W, alto / H); if (!mejor || k > mejor.k) mejor = { k, W, H, L };
  }
  const { L } = mejor, b = Math.max(...L.map(i => i.x + i.w)) + A, W = Math.max(b, mejor.H * 1.05);
  return { L, W, H: mejor.H, dx: (W - b) / 2 };
}
const altoMesa = () => Math.max(200, ($('.tablero #mesa')?.clientHeight || 300) * 360 / innerWidth - 40);
function mesa(r, alto) {
  const plan = disponer(r, alto); if (!plan) return ''; const { L, W, H, dx } = plan;
  let s = `<svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" class="mesa" style="aspect-ratio:${(W / H).toFixed(3)}" role="img" aria-label="${esc(t('piezas'))}"><defs><pattern id="c" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" class="cuad"/></pattern></defs><rect width="100%" height="100%" fill="url(#c)"/>`;
  const fs = Math.max(13, W / 26), chico = W / 40, ley = []; // si el nombre no cabe legible, va un número y la lista abajo
  const rotula = (nom, x, y, f) => { if (f < chico) { ley.push(nom); f = Math.max(chico * 1.35, fs * 0.8); nom = String(ley.length); } return `<text x="${x.toFixed(0)}" y="${(+y).toFixed(0)}" font-size="${f.toFixed(0)}">${esc(nom)}</text>`; };
  for (const i of L) {
    const X = i.x + dx, pt = a => a.map(q => `${(q[0] - i.p.caja.x0 + X).toFixed(1)},${(q[1] - i.p.caja.y0 + i.y).toFixed(1)}`).join(' ');
    if (i.p) {
      s += `<polygon class="pz" points="${pt(i.p.corte)}"/><polygon class="cs" points="${pt(i.p.costura)}"/>`;
      for (const k of i.p.marcas) s += k.t === 'boton' ? `<circle class="bt" cx="${pt(k.p).split(',')[0]}" cy="${pt(k.p).split(',')[1]}" r="6"/>` : `<poly${k.t === 'bolsa' ? 'gon' : 'line'} class="mk" points="${pt(k.p)}"/>`;
      const h = i.p.hilo, c = pt([[(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2]]).split(','), nom = T.pieza(i.p.id), f = Math.min(fs, i.w * (/[가-힣]/.test(nom) ? 0.85 : 1.5) / Math.max(nom.length, 2));
      s += rotula(nom, X + i.w / 2, c[1], f);
    } else {
      s += `<rect class="pz" x="${X}" y="${i.y}" width="${i.w}" height="${i.h}"/>`;
      if (i.q.id === 'telaPaletones') { const n = r.pal, e = i.w / i.q.w * n.paso * Math.ceil(i.q.w / i.w), v = e / 3; for (let x = X; x < X + i.w - 2; x += e) s += `<rect class="pl" x="${x + v}" y="${i.y}" width="${Math.max(0, Math.min(2 * v, X + i.w - x - v))}" height="${i.h}"/>`; }
      const nom = T.pieza(i.q.id).replace(/ \(.*/, ''), n = `${mmT(i.q.w)} × ${mmT(i.q.h)}`, f = Math.min(fs, i.w * 1.6 / n.length, i.h * 0.4), g = Math.min(fs, i.w * 1.6 / nom.length, i.h * 0.4);
      s += i.h > 2.6 * fs && f >= chico && g >= chico ? rotula(nom, X + i.w / 2, i.y + i.h / 2 - f * 0.3, g) + rotula(n, X + i.w / 2, i.y + i.h / 2 + f * 0.95, f) : (ley.push(`${nom}: ${n}`), `<text x="${(X + i.w / 2).toFixed(0)}" y="${(i.y + i.h / 2 + fs * 0.3).toFixed(0)}" font-size="${Math.min(fs, i.h * 0.8).toFixed(0)}">${ley.length}</text>`);
    }
  }
  return s + '</svg>' + (ley.length ? `<p class="nums">${ley.map((x, i) => `<span><b>${i + 1}</b> ${esc(x)}</span>`).join('')}</p>` : '');
}

// ---- cinta métrica ----
const cinta = (id, val, min, max, paso = 0.5) => `<div class="cinta" data-cinta="${id}" data-min="${min}" data-max="${max}" data-paso="${paso}" data-val="${val}"><button data-a="paso" data-d="-1" aria-label="-">−</button><div class="ventana"><div class="tira"></div><i></i></div><button data-a="paso" data-d="1" aria-label="+">+</button></div>`;
const PX = 14; // px por paso
let alMover = {};
const nombreCinta = c => { const id = c.dataset.cinta; return id === 'x' ? t(P.mide) : id[0] === 'l' ? c.previousElementSibling?.textContent.trim() || t('medidas') : t('estatura'); };
function montarCintas(raiz) {
  for (const c of raiz.querySelectorAll('.cinta')) {
    const min = +c.dataset.min, max = +c.dataset.max, paso = +c.dataset.paso, v = c.querySelector('.ventana'), tira = c.querySelector('.tira'), n = Math.round((max - min) / paso);
    tira.style.width = n * PX + 'px';
    // marca mayor: cada cm (o 10 cm en la estatura); en pulgadas, cada pulgada (o pie)
    const inU = G.un === 'in', pu = inU ? paso / 2.54 : paso, est = max - min > 60 && paso > 0.6, cada = est ? (inU ? 12 : 10) : Math.round(1 / pu); let h = '';
    for (let i = 0; i <= n; i++) { const k = Math.round((inU ? (min + i * paso) / 2.54 : min + i * paso) / pu), mayor = k % cada === 0; h += `<b class="${mayor ? 'm' : k % (cada / 2) === 0 ? 'd' : ''}" style="left:${i * PX}px">${mayor ? `<span>${Math.round(k * pu)}</span>` : ''}</b>`; }
    tira.innerHTML = h;
    const anunciar = () => { v.setAttribute('aria-valuenow', c.dataset.val); v.setAttribute('aria-valuetext', med(+c.dataset.val)); };
    let prog = -1; // última posición puesta por la app: ese desplazamiento no cuenta como gesto
    const ir = x => { prog = Math.round((x - min) / paso) * PX; v.scrollLeft = prog; };
    ir(+c.dataset.val);
    c.mover = d => { const x = Math.min(max, Math.max(min, +c.dataset.val + d * paso)); ir(x); poner1(x); };
    c.fijar = x => { x = Math.min(max, Math.max(min, x)); ir(x); c.dataset.val = x; anunciar(); };
    const poner1 = x => { x = Math.round(x * 1000) / 1000; if (x === +c.dataset.val) return; c.dataset.val = x; anunciar(); alMover[c.dataset.cinta]?.(x); };
    v.addEventListener('scroll', () => { if (!c.isConnected || Math.abs(v.scrollLeft - prog) < 1.5) return; prog = -1; poner1(Math.min(max, Math.max(min, min + Math.round(v.scrollLeft / PX) * paso))); }, { passive: true });
    v.tabIndex = 0; v.setAttribute('role', 'slider'); v.setAttribute('aria-label', nombreCinta(c)); v.setAttribute('aria-valuemin', min); v.setAttribute('aria-valuemax', max); anunciar(); v.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); c.mover(d); } };
  }
}

// ---- pantallas ----
const cab = (tit, der = '') => `<header><button class="ic" data-a="atras" aria-label="${t('atras')}">${ic('atras')}</button><h1${der ? ' class="corto"' : ''}>${esc(tit)}</h1>${der}</header>`;
// La lista de prendas por grupo; un uniforme puede estar en dos
const GRUPOS = { todo: null, arriba: ['camisa', 'camisaVestir', 'polo', 'playera', 'blusa', 'capucha', 'chumpa', 'chaleco', 'basico', 'filipina'], pantalones: ['pantalonVestir', 'pantalon', 'licra'], faldas: ['paletones', 'faldaPisos', 'faldaElastico', 'circular', 'faldaRecta'], vestidos: ['vestidoRecto', 'vestido', 'vestidoSuelto', 'jumper'], uniformes: ['paletones', 'polo', 'camisa', 'jumper', 'pantalonVestir', 'filipina', 'bata', 'gabacha'] };
let grupo = 'todo'; const CON_REGLA = ['paletones', 'faldaElastico', 'faldaPisos']; // se marcan en la tela: no traen piezas para recortar
const prendasDe = () => (GRUPOS[grupo] || ORDEN).map(p => `<button data-a="prenda" data-v="${p}"><img src="${fotoDe(p)}" alt="" loading="lazy" width="320" height="340"><b>${t('p_' + p)}</b><small>${t('nivel' + PRENDAS[p].nivel)}${CON_REGLA.includes(p) ? `<br>${t('conRegla')}` : ''}</small></button>`).join('');
const chips = (a, lista, sel, nom) => `<div class="chips">${lista.map(x => `<button data-a="${a}" data-v="${esc(x)}" aria-pressed="${x === sel}">${esc(nom(x))}</button>`).join('')}</div>`;
const nHojas = n => n === 1 ? t('hoja1') : t('hojas', { n });
const tituloDe = p => p.prenda === 'pantalon' ? t(p.o.corte === 'corto' ? 'o_corto' : 'o_largo') : t('p_' + p.prenda);
const quienTxt = p => t('q' + p.tipo, { v: p.tipo === 'nino' ? med(p.v) : p.v });
// Dos moldes de la misma prenda se distinguen por la medida y, si hace falta, por el día
const nomMed = (m, k) => { const a = [T.dama, T.falda]; T.dama = m.tipo === 'mujer'; T.falda = false; const s = t(k); [T.dama, T.falda] = a; return s; };
const senas = (L, corto) => { const base = m => [corto || !m.nombre ? '' : tituloDe(m), m.tipo === 'nino' ? cuerpoTxt(m) : '', m.medidas?.length ? (k => `${nomMed(m, k)} ${med(m.m[k])}`)(medidasDe(m.prenda, m.o, m.tipo).find(k => k !== 'largo' && m.medidas.includes(k)) || m.medidas[0]) : m.tipo === 'nino' ? '' : cuerpoTxt(m)].filter(Boolean).slice(0, corto || !m.nombre ? 2 : 2).join(' · '), cl = m => (m.nombre || '') + tituloDe(m) + base(m), n = {}; for (const m of L) n[cl(m)] = (n[cl(m)] || 0) + 1; return m => base(m) + (n[cl(m)] > 1 ? ' · ' + new Date(m.fecha).toLocaleString(idioma(), { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : ''); };
const cuerpoTxt = p => p.tipo === 'nino' ? med(p.v) : t('t' + p.tipo, { v: p.v });

const telaDe = p => p.foto ? { foto: p.foto } : p.tela || { d: DEFECTO[p.prenda][0], c: DEFECTO[p.prenda][1] };
const dibujo = p => vista(p.prenda, enteroDe(p), completas(p), p.o, telaDe(p));
const fotoDe = g => globalThis.FOTOS?.[g] || `img/${g}.webp`; // hechas con scripts/fotos.mjs
const mini = g => muestra[g] ??= (() => { const C = PRENDAS[g], tipo = C.tipos.includes('nino') && !['bata', 'circular', 'faldaRecta', 'vestidoSuelto'].includes(g) ? 'nino' : 'mujer', v = tipo === 'nino' ? 116 : 'M', o = Object.fromEntries(Object.entries(C.opciones).map(([k, a]) => [k, a.includes('normal') ? 'normal' : a[0]])); return dibujo({ prenda: g, tipo, v, o, m: medidasIniciales(g, tipo, v, o) }); })();
// Portada: un vestido que se arma con las piezas de su molde y crece con la cinta
const HEROES = [
  { prenda: 'capucha', tipo: 'mujer', k: 'pecho', tela: { d: 'lisa', c: 3 } },
  { prenda: 'camisa', tipo: 'nino', k: 'estatura', tela: { d: 'lisa', c: 6 } },
  { prenda: 'pantalonVestir', tipo: 'hombre', k: 'cintura', tela: { d: 'espiga', c: 0 } },
  { prenda: 'vestido', tipo: 'nino', k: 'estatura', tela: { d: 'flores', c: 1 } },
];
const heroe = { i: 0, v: 116, m: {}, visto: false, tocado: false };
let tHeroe = 0;
const prendaHeroe = (i = heroe.i) => {
  const H = HEROES[i], v = H.tipo === 'nino' ? heroe.v : 'M', o = Object.fromEntries(Object.entries(PRENDAS[H.prenda].opciones).map(([k, a]) => [k, a.includes('normal') ? 'normal' : a.includes('corta') ? 'corta' : a[0]])), m = medidasIniciales(H.prenda, H.tipo, v, o);
  if (H.tipo !== 'nino' && heroe.m[i]) m[H.k] = heroe.m[i]; return { prenda: H.prenda, tipo: H.tipo, v, o, m, tela: H.tela };
};
// La portada pasa por varias prendas hasta que la persona toca algo
function rotar(cada, f) { clearInterval(tHeroe); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; tHeroe = setInterval(() => { if (P || !$('.heroe') || heroe.tocado) return clearInterval(tHeroe); if (hoja.className || document.hidden) return; heroe.i = (heroe.i + 1) % HEROES.length; heroe.t = Date.now(); f(); }, cada); }
const estTxt = v => med(v);
// En la mesa, a los lados del vestido, dos piezas de su propio molde en papel
const papeles = r => [['delantero', -470, 640, -14], ['manga', 455, 250, 16]].map(([id, x, y, g]) => {
  const p = r.piezas.find(q => q.id === id), c = p.caja, d = a => 'M' + a.map(q => q.map(n => n.toFixed(0)).join(' ')).join('L') + 'Z';
  return `<g class="suelto" transform="translate(${x} ${y}) rotate(${g}) translate(${-(c.x0 + c.x1) / 2} ${-(c.y0 + c.y1) / 2})"><path d="${d(p.corte)}"/><path class="cose" d="${d(p.costura)}"/></g>`;
}).join('');
const grande = p => {
  const r = enteroDe(p);
  return p.id || p.tipo !== 'nino' || p.prenda !== 'vestido' ? vista(p.prenda, r, completas(p), p.o, telaDe(p)) : vista(p.prenda, r, p.m, p.o, telaDe(p), { marco: { x0: -330, x1: 330, y0: 0, y1: 930 } }).replace('</defs>', '</defs>' + papeles(r));
};
function armar(svg) { // las piezas de papel se juntan y se vuelven tela
  if (!svg?.getBBox || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const cx = 0, cy = 90;
  for (const e of [...svg.querySelectorAll('.te')]) {
    const b = e.getBBox(), g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), papel = e.cloneNode();
    g.setAttribute('class', 'parte'); g.style.setProperty('--x', `${((b.x + b.width / 2 - cx) * 0.5).toFixed(0)}px`); g.style.setProperty('--y', `${Math.max(0, (b.y + b.height / 2 - cy) * 0.22).toFixed(0)}px`);
    papel.setAttribute('class', 'papel'); papel.removeAttribute('fill'); e.replaceWith(g); g.append(e, papel);
  }
  svg.classList.add('armando'); setTimeout(() => { svg.classList.remove('armando'); svg.querySelectorAll('.papel').forEach(e => e.remove()); }, 2300);
}
// Solo la primera vez: qué es la app y cómo se usa, en tres dibujos
let intro = G.visto || G.moldes.length ? -1 : 0;
const dibIntro = [
  () => `<div class="mide">${figura('pecho', 'nino', 'vestido')}<b>${med(61)}</b></div>`,
  () => { // una pieza de verdad repartida en hojas que se juntan
    const p = prendaHeroe(), r = crear(p.prenda, p.m, p.o, p, 10), q = r.piezas.find(x => x.id === 'delantero'), c = q.caja, W = 216, H = 279, mx = (c.x0 + c.x1) / 2, my = (c.y0 + c.y1) / 2, d = a => 'M' + a.map(z => z.map(n => n.toFixed(0)).join(' ')).join('L') + 'Z', k = Math.min(1.7 * W / (c.x1 - c.x0), 1.75 * H / (c.y1 - c.y0));
    const pieza = `<g transform="scale(${k.toFixed(2)}) translate(${-mx} ${-my})"><path class="corta" d="${d(q.corte)}"/><path class="cose" d="${d(q.costura)}"/></g>`;
    return `<svg class="hojas" viewBox="-290 -350 580 700" aria-hidden="true">${[[-1, -1], [0, -1], [-1, 0], [0, 0]].map(([x, y], i) => `<g class="hj" style="--x:${x ? -50 : 50}px;--y:${y ? -50 : 50}px;--g:${[-7, 5, 6, -8][i]}deg"><clipPath id="hj${i}"><rect x="${x * W}" y="${y * H}" width="${W}" height="${H}"/></clipPath><rect class="pl" x="${x * W}" y="${y * H}" width="${W}" height="${H}"/><g clip-path="url(#hj${i})">${pieza}</g></g>`).join('')}<path class="cinta-pega" d="M0 -190v70M0 110v70M-150 0h70M80 0h70"/></svg>`;
  },
  () => grande(prendaHeroe()),
];
function verIntro() {
  app.className = 'intro';
  app.innerHTML = `<div class="heroe"><header class="portada"><h1>Molde Cabal</h1>${intro < 2 ? `<button class="lk" data-a="introFin">${t('saltar')}</button>` : ''}</header>
  ${intro ? '' : `<nav class="idiomas" aria-label="${t('idioma')}">${IDIOMAS.map(x => `<button data-a="idiomaYa" data-v="${x}" lang="${x}" aria-pressed="${x === idioma()}">${NOMID[x]}</button>`).join('')}</nav>`}
  <div class="dib${tiene3D && intro !== 1 ? ' espera' : ''}">${tiene3D && intro === 1 ? '' : dibIntro[intro]()}</div><p class="lema">${t(intro ? 'in' + intro : 'lema')}</p><p class="lema2">${t(`in${intro}b`)}</p></div>
  <div class="sigue"><p class="van" role="img" aria-label="${intro + 1} / 3">${[0, 1, 2].map(i => `<i${i <= intro ? ' class="ya"' : ''}></i>`).join('')}</p><button class="pri" data-a="${intro < 2 ? 'introSig' : 'introFin'}">${t(intro < 2 ? 'seguir' : 'empezar')}</button></div>`;
  const D = $('.dib'); if (!tiene3D) { if (intro === 2) armar($('.dib .viva')); return; }
  const p = prendaHeroe(), r = armarMolde(p), plan = disponer(r, 330), hojas = () => { D.classList.remove('con3d'); D.innerHTML = dibIntro[1](); };
  if (!intro) rotar(4200, () => { const q = prendaHeroe(), z = armarMolde(q); vestir($('.dib'), datos3D(q, z), { plan: disponer(z, 330) }); }); else clearInterval(tHeroe);
  if (intro === 1) { if (prob) { D.classList.add('con3d'); D.append(prob.lienzo); prob.abrir(plan, () => { if (intro === 1 && D.isConnected) hojas(); }); } else hojas(); } else vestir(D, datos3D(p, r), { plan: intro ? plan : null });
}
// El último que se tocó, no el último que se creó
const ultimo = () => G.moldes.reduce((a, b) => (b.mod || b.fecha || 0) > (a.mod || a.fecha || 0) ? b : a, G.moldes[0]);
let borrando = false; // con esto encendido, tocar un molde de la lista lo borra (se puede deshacer)
function inicio() {
  clearInterval(tHeroe);
  const g = G.moldes, u = ultimo(), p = u || prendaHeroe(), sena = senas(g);
  app.className = 'inicio';
  app.innerHTML = `<div class="heroe${u ? ' vuelve' : ' nuevo'}"><header class="portada"><h1>Molde Cabal</h1><button class="ic" data-a="ajustes" aria-label="${t('ajustes')}">${ic('ajustes')}</button></header>
  ${u ? `<p class="lema">${esc(tituloDe(u))}${u.nombre ? `<small>${esc(u.nombre)}</small>` : ''}</p>` : ''}
  ${u ? `<div class="escena">${u.fotoFin ? `<img src="${u.fotoFin}" alt="">` : grande(u)}</div>` : `<button class="escena${tiene3D ? ' espera' : ''}" data-a="otraPrenda" aria-label="${t('verOtra')}">${grande(p)}</button><button class="fila" data-a="hacer" aria-label="${t('hacerVestido')}"><span id="hn"></span><output id="vh"></output></button>`}</div>
  ${u ? '' : `<div id="hc">${cintaHeroe()}</div>`}
  ${u ? `<button class="pri" data-a="abrirG" data-v="${u.id}">${t('seguirMolde')}</button>` : ''}
  ${u ? `<div class="titmis"><h2>${t('misMoldes')}</h2><button class="lk" data-a="modoBorrar">${t(borrando ? 'listo' : 'borrarMoldes')}</button></div><div class="guardados${borrando ? ' quita' : ''}">${g.map(m => `<button data-a="${borrando ? 'borrarG' : 'abrirG'}" data-v="${m.id}">${m.fotoFin ? `<img src="${m.fotoFin}" alt="">` : dibujo(m)}<span><b>${esc(m.nombre || tituloDe(m))}</b><small>${esc(sena(m))}</small>${borrando ? `<em class="rojo">${t('borrarEste')}</em>` : ''}${m.hecha ? `<i class="hecha">${t('hecha')}</i>` : ''}${creceDe(m) ? `<em>${t('crecio', { n: creceDe(m) })}</em>` : ''}</span></button>`).join('')}</div>` : ''}
  ${personas().length ? `<h2>${t('personas')}</h2><div class="chips gente">${personas().map(x => `<button data-a="verPersona" data-v="${esc(x.nombre)}">${esc(x.nombre)}</button>`).join('')}</div>` : ''}
  <h2 id="queCoser">${paraQuien ? esc(t('queCoserPara', { n: paraQuien })) : t('queCoser')}</h2><div class="fila1">${chips('grupo', Object.keys(GRUPOS), grupo, x => t('gr_' + x))}</div><div class="prendas">${prendasDe()}</div>`; alaVista('.fila1');
  montarCintas(app); if (!u) rotuloHeroe();
  alMover.h = v => { heroe.tocado = true; const H = HEROES[heroe.i]; if (H.tipo === 'nino') { heroe.v = v; G.ult = { ...G.ult, tipo: 'nino', v }; } else heroe.m[heroe.i] = v; rotuloHeroe(); const e = $('.escena'), q = prendaHeroe(); if (prob && e.contains(prob.lienzo)) { ponerlo(datos3D(q)); prob.solo(false); prob.medida(H.k === 'estatura' ? null : H.k); } else e.innerHTML = grande(q); };
  if (!u || !u.fotoFin) { const r = enteroDe(p); vestir($('.escena'), datos3D(p, r), { plan: heroe.visto || u ? null : disponer(r, 330) }); } if (!heroe.visto) { heroe.visto = true; if (!tiene3D) armar($('.escena .viva')); }
  if (!u && !heroe.tocado) rotar(5200, cambiaHeroe);
}
const cintaHeroe = () => { const H = HEROES[heroe.i], p = prendaHeroe(), inU = G.un === 'in'; if (H.k !== 'estatura') { const [a, b] = RANGO[H.k]; return cinta('h', p.m[H.k], inU ? Math.ceil(a / 2.54) * 2.54 : a, b, inU ? 0.3175 : 0.5); } return inU ? cinta('h', Math.round(heroe.v / 2.54) * 2.54, 31 * 2.54, 59 * 2.54, 2.54) : cinta('h', heroe.v, 80, 150, 1); };
function rotuloHeroe() { const H = HEROES[heroe.i], p = prendaHeroe(); $('#hn').innerHTML = `<b>${t('p_' + H.prenda)}</b> · ${t(H.k)}`; $('#vh').textContent = H.k === 'estatura' ? estTxt(heroe.v) : med(p.m[H.k]); }
function cambiaHeroe() { const e = $('.escena'); if (!e || !$('#hc')) return; const p = prendaHeroe(), r = armarMolde(p); $('#hc').innerHTML = cintaHeroe(); montarCintas($('#hc')); rotuloHeroe(); if (prob && e.contains(prob.lienzo)) vestir(e, datos3D(p, r), { plan: disponer(r, 330) }); else { e.innerHTML = grande(p); armar($('.escena .viva')); } }
const creceDe = m => { const n = Math.floor((Date.now() - m.fecha) / 2629800000); return m.tipo === 'nino' && n >= 4 ? n : 0; };
const cuadro = () => P.molde ? mesa(P.r, altoMesa()) : vista(P.prenda, P.r.entero || P.r, P.m, P.o, telaDe(P));
let nR = 0;
const retazo = x => { const id = 'r' + (++nR); return `<svg viewBox="0 0 60 60" aria-hidden="true"><defs>${patron(id, x, x.d === 'escoces' ? 0.6 : x.d === 'mezclilla' ? 1.4 : 0.9)}</defs><rect width="60" height="60" fill="url(#${id})"/></svg>`; };
function resumen() {
  const n = P.plan.hojas.length, L = P.metros;
  return `<div class="datos"><span><b>${n ? nHojas(n) : t('sinImprimir')}</b>${n ? `<small>${t('masGuia')}</small>` : ''}</span><span>${L.cabe ? `<b>${t('telaDe')} ${largoTela()}</b><button class="lk" data-a="anchoTela">${t('telaAprox', { a: anchoTxt() })}</button>` : `<b>${t('telaDe')}</b><button class="lk" data-a="anchoTela">${noCabeTela()}</button>`}</span></div>${PRENDAS[P.prenda].tejido ? `<p class="ojea">${t({ licra: 'estiraLicra', capucha: 'estiraSud' }[P.prenda] || 'estira')}</p>` : ''}`;
}
// Lo que cambió a mano y no calza: se dice en todas las pantallas, no solo al corregir
const avisosMano = (r = P.r, talla = '') => { const e = r.entero || r, s = talla ? `${t('tallaX', { v: talla })}: ` : '', sin = (r.sinCorte || []).map(id => s + t('sinCorte', { p: T.pieza(id) })); if (!e.base0) return sin;
  const q = cambioContorno(e.base0, e);
  return [...sin, ...(q < -20 ? [s + t('quitoAncho', { v: mmT(-q) })] : []), ...Object.entries(e.parte || {}).map(([id, k]) => s + t(k ? 'cambioParte' : 'cambioNo', { p: T.pieza(id), k: Math.round(k * 100) })), ...descuadres(e.base0, P.aj).filter(u => Math.abs(u.mm) > 4).map(u => s + t('descuadre', { k: lt(u.t), v: mmT(Math.abs(u.mm)) }))]; };
const listaMano = l => l.map(x => `<p class="aviso">${esc(x)}</p>`).join('');
// Movió la estatura o la talla, pero lo medido manda: hay que decirlo, o cortaría una prenda del tamaño de antes
const avisoTalla = () => { if (!P.movio || !P.medidas.length) return ''; const b = medidasIniciales(P.prenda, P.tipo, P.v, P.o), l = P.medidas.filter(k => k in b && Math.abs(P.m[k] - b[k]) > 1); return l.length ? `<div class="cambio"><p>${esc(t('noCrece', { k: t(P.tipo === 'nino' ? 'estatura' : 'tallaC').toLowerCase(), l: l.slice(0, 3).map(k => `${t(k).toLowerCase()} ${med(P.m[k])}`).join(', ') + (l.length > 3 ? '…' : '') }))}</p><button class="lk" data-a="usarTipicas">${esc(t('usarTipicas', { v: quienTxt(P) }))}</button></div>` : ''; };
// Medidas que no cuadran: qué casillas y por qué
const POCO = { pecho: 70, cadera: 74, cintura: 52 }; // debajo de esto casi siempre es un número al revés
const raroNino = () => { const b = medidasIniciales(P.prenda, 'nino', P.v, P.o); return P.medidas.filter(k => b[k] && Math.abs(Math.log(P.m[k] / b[k])) > (['largo', 'manga'].includes(k) ? 0.45 : 0.25)).map(k => ({ ks: [k], x: t('a_muyRaro', { k: t(k), v: med(P.m[k]), x: med(b[k]) }) })); };
const muyPoco = () => P.tipo === 'nino' ? raroNino() : Object.keys(POCO).filter(k => P.medidas.includes(k) && P.m[k] < POCO[k]).map(k => ({ ks: [k], x: t('a_muyPoco', { k: t(k), v: med(P.m[k]) }) }));
const avisosMed = () => { const c = chocan(P.m, P.medidas); if (c.length) return c.map(([a, b]) => ({ ks: [a, b], x: t('chocan', { a: `${t(a)} ${med(P.m[a])}`, b: `${t(b)} ${med(P.m[b])}` }) })); /* esto es lo que no deja seguir: va solo */ const m = muyPoco(); return m.length ? m /* lo demás no cuadra por eso mismo */ : [...P.av.map(a => ({ ks: [a.k], x: t('a_' + a.t, { k: t(a.k), v: a.v ? mmT(a.v) : '' }) }))]; };
// Medidas de adulto con "niña o niño" escogido: el molde saldría con proporciones de niño
const avisoAdulto = () => { const C = PRENDAS[P.prenda], tope = P.tipo === 'nino' && medidasIniciales(P.prenda, 'nino', 165, P.o), si = tope && (z => z.length > 1 || z.some(k => P.m[k] > tope[k] * 1.25))(['pecho', 'cintura', 'cadera'].filter(k => P.medidas.includes(k) && P.m[k] > tope[k] * (P.v >= 135 ? 1.18 : 1.07))) /* un niño ancho no es un adulto */, l = si ? ['mujer', 'hombre'].filter(x => C.tipos.includes(x)) : []; return l.length ? `<div class="cambio"><p>${t('pareceAdulto')}</p>${l.map(x => `<button class="lk" data-a="esAdulto" data-v="${x}">${t('esDe', { k: t(x).toLowerCase() })}</button>`).join('')}</div>` : ''; };
// La persona se volvió a medir con otra prenda: este molde todavía lleva lo de antes
const nuevas = () => { if (!P.nombre || !P.id) return []; const mp = medidasPersona(P.nombre), alto = P.tipo === 'nino' && [...G.moldes].filter(x => x.nombre === P.nombre && x.tipo === 'nino').sort((a, b) => (b.mod || 0) - (a.mod || 0))[0]?.v; return [...(alto && Math.abs(alto - P.v) >= 1 ? [['estatura', alto]] : []), ...medidasDe(P.prenda, P.o, P.tipo).filter(k => (k !== 'panza' || P.medidas.includes(k) || mp[k] > P.m[k]) && mp[k] && Math.abs(mp[k] - P.m[k]) > 0.3).map(k => [k, mp[k]])]; };
const avisoNuevas = () => { const n = nuevas(); return n.length ? `<div class="cambio"><p>${esc(t('hayNuevas', { n: P.nombre, l: n.map(([k, x]) => `${t(k).toLowerCase()} ${med(x)}`).join(', ') }))}</p><button class="lk" data-a="usarNuevas">${t('usarlas')}</button></div>` : ''; };
const avisoTrae = () => P.trae && P.medidas.length ? `<div class="cambio"><p>${esc(t('trae', { l: P.medidas.slice(0, 4).map(k => `${t(k).toLowerCase()} ${med(P.m[k])}`).join(', ') + (P.medidas.length > 4 ? '…' : '') }))}</p><button class="lk" data-a="esOtro">${t('esOtro')}</button></div>` : '';
const listaAv = (conMed = true) => (P.fit && Object.keys(P.fit).length ? `<p class="ojea">${esc(t('conPrueba', { l: fitTxt() }))}</p>` : '') + (conMed ? avisoTrae() + avisoNuevas() + avisoAdulto() : '') + avisoTalla() + franjaCambio() + listaMano(avisosMano()) + (conMed ? listaMano(avisosMed().map(a => a.x)) : '');
let tRes = 0;
function refrescar() { recalcular(); const q = (s, h) => { const e = $(s); if (e) e.innerHTML = h; }; if (P.pant === 'prenda') { if (en3D()) ponerlo(datos3D(P, P.r)) || q('#mesa', cuadro()); else q('#mesa', cuadro()); } clearTimeout(tRes); tRes = setTimeout(() => { if (!P) return; q('#res', resumen()); if (!P.id && P.medidas.length) guardarMolde(P.nombre); /* lo que ya cambió no se pierde */ }, 400); q('#avs', listaAv()); destapa(); }
// Lo escogido en una fila que se corre queda a la vista
const alaVista = s => { const f = $(s), b = f?.querySelector('[aria-pressed=true]'); if (b) { const a = f.getBoundingClientRect(), c = b.getBoundingClientRect(); if (c.right > a.right - 8 || c.left < a.left) f.scrollLeft += c.left - a.left - 16; } };
// La primera vez que sale la franja de lo cambiado, que el botón fijo no la tape
function destapa() { const c = $('#avs [data-a=comoAntes]')?.closest('.cambio'); if (!c) { if (P) P.vista = false; return; } if (P.vista) return; P.vista = true; setTimeout(() => { const f = $('#avs [data-a=comoAntes]')?.closest('.cambio'), y = f && f.getBoundingClientRect().bottom - (innerHeight - 92 - ($('#aviso').className ? $('#aviso').offsetHeight + 8 : 0)); if (y > 0) scrollBy({ top: y, behavior: 'smooth' }); }, 500); }
// Con todo medido y sin nada que revisar no hace falta pasar otra vez por las casillas
const yaMedido = () => P.id && P.medidas.length && medidasDe(P.prenda, P.o, P.tipo).every(k => P.medidas.includes(k)) && !avisosMed().length && !nuevas().length && !P.trae;
function prenda() {
  const C = PRENDAS[P.prenda], per = personas().filter(x => C.tipos.includes(x.tipo));
  app.className = 'detalle';
  app.innerHTML = cab(tituloDe(P), `<button class="tx" data-a="guardar">${P.id && (P.nombre || P.anon) ? `${t('yaGuardado')} ✓` : t('guardar')}</button>`) + `
  ${per.length || C.tipos.length > 1 ? `<div class="quien" role="group" aria-label="${t('paraQuien')}">${per.map(x => `<button data-a="persona" data-v="${esc(x.nombre)}" aria-pressed="${x.nombre === P.nombre}">${esc(x.nombre)}</button>`).join('')}${C.tipos.length > 1 || per.length ? TIPOS.filter(x => C.tipos.includes(x)).map(x => `<button data-a="tipo" data-v="${x}" aria-pressed="${!P.nombre && x === P.tipo}">${t(x)}</button>`).join('') : ''}</div>` : ''}
  <div class="tablero"><div id="mesa"${tiene3D && !P.molde ? ' class="espera"' : ''}></div>${tiene3D && !P.molde ? `<button class="ic comparte" data-a="compartir" aria-label="${t('compartir')}">${ic('enviar')}</button>` : ''}<div class="lados" role="group">${['verPrenda', 'verMolde'].map((x, i) => `<button data-a="lado" data-v="${i}" aria-pressed="${!!P.molde === !!i}">${t(x)}</button>`).join('')}</div></div>
  ${tiraMedidas()}
  ${P.molde && P.r.piezas.length ? `<button class="sec editar" data-a="editar">${t('editar')}</button>` : ''}
  <div id="avs">${listaAv()}</div><div id="res">${resumen()}</div>
  ${Object.entries(C.opciones).length ? `<section>${Object.entries(C.opciones).map(([k, a]) => `<h3>${t('o_' + k)}</h3>${chips('op:' + k, a, P.o[k], x => k === 'paleton' ? med(+x) : t('o_' + x))}`).join('')}</section>` : ''}
  <div class="telas" role="group" aria-label="${t('tela')}"><label class="foto${P.foto ? ' si' : ''}" aria-label="${t('miTela')}">${P.foto ? `<img src="${P.foto}" alt="">` : ''}<span>${ic('camara')}${t('miTelaC')}</span><input type="file" accept="image/*" data-foto="tela" aria-label="${t('miTela')}"></label>${TELAS.filter(d => !PRENDAS[P.prenda].tejido || !['mezclilla', 'espiga'].includes(d)).map(d => `<button data-a="tela" data-v="${d}" aria-label="${t('f_' + d)}" aria-pressed="${!P.foto && telaDe(P).d === d}">${retazo({ d, c: telaDe({ ...P, foto: 0 }).c ?? 1 })}</button>`).join('')}</div>
  ${!P.colores || P.foto || telaDe(P).d === 'mezclilla' ? '' : `<div class="colores" role="group" aria-label="${t('color')}">${[...COLORES, '#F6F4EE'].map((c, i) => `<button data-a="color" data-v="${i}" aria-label="${t('color')} ${i + 1}" aria-pressed="${telaDe(P).c === i}"><i style="background:${c}"></i></button>`).join('')}</div>`}
  <div class="alfinal">${botonBorrar()}</div>${yaMedido() ? `<footer class="dos"><button class="sec" data-a="aMedidas">${t('medidas')}</button><button class="pri" data-a="directo">${t('sacar')}</button></footer>` : `<footer><button class="pri" data-a="aMedidas">${t(P.medidas.length ? 'seguir' : 'ponerMed')}</button></footer>`}`;
  const mm = $('#mesa'); mm.innerHTML = cuadro(); if (!P.molde) { vestir(mm, datos3D(P, P.r), { plan: P.volver ? disponer(P.r, altoMesa()) : null, gira: !P.tocada, listo: () => prob.medida(P.tocada ? P.mide : null) }); P.volver = false; }
  montarTira(); alaVista('.quien'); requestAnimationFrame(() => achica()); destapa();
}
// La cinta va debajo de la prenda: se desliza y la prenda cambia en el momento
const claves = () => [P.tipo === 'nino' ? 'estatura' : 'talla', ...medidasDe(P.prenda, P.o, P.tipo)];
const valorDe = k => k === 'estatura' ? estTxt(P.v) : k === 'talla' ? (P.medidas.length ? t('aMedida') : P.v) : med(P.m[k]);
function tiraMedidas() {
  if (!claves().includes(P.mide)) P.mide = claves()[0];
  return `<div class="tira3"><div class="tomas" role="group" aria-label="${t('medidas')}">${claves().map(k => `<button data-a="mide" data-v="${k}" aria-pressed="${k === P.mide}"><small>${t(k === 'talla' ? 'tallaC' : k)}</small><b>${valorDe(k)}</b></button>`).join('')}</div><div id="cintaV">${cintaDe(P.mide)}</div></div>`;
}
const EDADES = [75, 86.4, 95.6, 103, 109.7, 115.5, 121.3, 127, 132.5, 138.2, 144, 150.2, 156.2, 161.5]; // promedio de niñas y niños, tablas de la OMS
const edadTxt = cm => { let n = 0; EDADES.forEach((x, i) => { if (Math.abs(x - cm) < Math.abs(EDADES[n] - cm)) n = i; }); return n ? t('edad', { n: n + 1 }) : t('edad1'); };
const cintaDe = k => { if (k === 'talla') return `<div class="tallas">${TALLAS.map(x => `<button data-a="talla" data-v="${x}" aria-pressed="${x === P.v && !P.medidas.length}">${x}</button>`).join('')}</div>`; if (k === 'estatura') return (G.un === 'in' ? cinta('v', Math.round(P.v / 2.54) * 2.54, 30 * 2.54, 65 * 2.54, 2.54) : cinta('v', Math.round(P.v), 75, 165, 1)) + `<p class="edad">${edadTxt(P.v)}</p>`; const [a, b] = RANGO[k], pa = G.un === 'in' ? 0.3175 : 0.5; return cinta('x', P.m[k], G.un === 'in' ? Math.ceil(a / 2.54) * 2.54 : a, b, pa); };
function montarTira() {
  const act = document.querySelector('.tomas [aria-pressed=true]'), ti = act?.parentElement; if (ti) ti.scrollLeft = act.offsetLeft - ti.offsetLeft - (ti.clientWidth - act.offsetWidth) / 2; // la medida que se está moviendo queda a la vista
  montarCintas($('#cintaV')); const ya = () => { P.tocada = true; for (const b of document.querySelectorAll('.tomas button')) b.querySelector('b').textContent = valorDe(b.dataset.v); refrescar(); if (en3D()) { prob.solo(false); prob.medida(P.mide === 'estatura' ? null : P.mide); } };
  alMover.v = v => { cambiarCuerpo('nino', v); $('.edad').textContent = edadTxt(v); ya(); };
  alMover.x = v => { P.m[P.mide] = v; if (!P.medidas.includes(P.mide)) P.medidas.push(P.mide); completar(); ya(); };
}
// Acepta 36.5, 36,5, 36 1/2, 36-1/2 y 36½
const leeNum = s => { const F = { '⅛': '1/8', '¼': '1/4', '⅜': '3/8', '½': '1/2', '⅝': '5/8', '¾': '3/4', '⅞': '7/8' }, m = s.replace(/["”″]|''|\s*(cm|in)\.?\s*$/gi, '').trim().replace(/[⅛¼⅜½⅝¾⅞]/g, c => ' ' + F[c]).trim().replace(',', '.').match(/^(\d+(?:\.\d+)?|\.\d+)?(?:(?:^|[\s-]+)(\d+)\s*\/\s*([1-9]\d*))?$/); return m && m[0] ? +(m[1] || 0) + (m[2] ? m[2] / m[3] : 0) : NaN; };
// Las medidas se escriben todas en una pantalla, en el orden en que se toman. El dibujo de arriba sigue a la casilla.
const enCampo = cm => G.un === 'in' ? Math.round(cm / 2.54 * 8) / 8 : Math.round(cm * 10) / 10;
function medidas() {
  const ks = medidasDe(P.prenda, P.o, P.tipo), mia = k => P.medidas.includes(k);
  app.className = 'detalle';
  app.innerHTML = cab(t('medidas') + (P.nombre ? ` · ${P.nombre}` : ''), `<div class="unid" role="group" aria-label="${t('unidad')}">${['cm', 'in'].map(u => `<button type="button" data-a="unMed" data-v="${u}" aria-pressed="${G.un === u}">${u}</button>`).join('')}</div>`) + `<div class="toma"><div id="fig"></div><p id="ay"></p>${G.un === 'in' ? `<div class="fracs" role="group" aria-label="${t('fracs')}">${['0', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8'].map(x => `<button type="button" data-f="${x}">${x}</button>`).join('')}</div>` : ''}</div><p class="intro">${t(P.prenda === 'licra' ? 'deCuerpoLicra' : 'deCuerpo')}</p><div class="meds">${P.tipo === 'nino' ? `<label class="med${P.tocada || P.id ? ' mia' : ''}"><span>${t('estatura')}<small>${edadTxt(P.v)}</small></span><input id="est" inputmode="decimal" enterkeyhint="next" autocomplete="off" value="${num(P.v)}"><i>${G.un}</i></label><p class="nm" id="nEst"></p><button class="lk noest" type="button" data-a="porEdad">${t('noSeEst')}</button>` : ''}${ks.map(k => `<label class="med" data-k="${k}"><span>${t(k)}<small></small></span><input data-med="${k}" inputmode="decimal" enterkeyhint="${k === ks.at(-1) ? 'done' : 'next'}" autocomplete="off" value="${num(P.m[k])}"><i>${G.un}</i></label><p class="nm" data-n="${k}"></p>`).join('')}</div><div id="avs"></div><p class="intro">${t('noMedidas')}</p>
  <footer><button class="pri" data-a="sacar">${t('sacar')}</button></footer>`;
  let vIni = P.v; const entro = {}, malas = new Set(), culpa = new Map(avisosMed().map(a => [a.x.replace(/[\d.,/\s]+/g, ''), null])), // de qué casilla salió cada aviso: la última que se tocó, no la que ya estaba bien
    fila = k => app.querySelector(`[data-k=${k}]`), nota = (k, h) => { app.querySelector(`[data-n=${k}]`).innerHTML = h; };
  const estado = k => { fila(k).classList.toggle('mia', mia(k)); fila(k).querySelector('small').textContent = malas.has(k) ? '' : t(mia(k) ? 'medido' : 'tipica'); };
  const resto = () => { for (const i of app.querySelectorAll('[data-med]')) { const k = i.dataset.med; if (!mia(k) && i !== document.activeElement && !malas.has(k)) i.value = num(P.m[k]); } }; // las que nadie ha medido cambian con las otras
  const enfoca = k => { P.mk = k; $('#fig').innerHTML = figura(k, P.tipo, P.prenda); $('#ay').innerHTML = `<b>${t(k)}</b> ${ayudaDe(k)}`; };
  const cierra = k => { // cada aviso va pegado a su casilla: abajo quedaría tapado por el botón
    for (const e of app.querySelectorAll('[data-av]')) e.remove(); const hoy = app.querySelector('[data-a=otraUnidad]') ? [] /* primero se aclara si eran pulgadas: lo demás sale de ahí */ : avisosMed().map(a => ({ ...a, q: a.x.replace(/[\d.,/\s]+/g, '') })); for (const q of [...culpa.keys()]) if (!hoy.some(a => a.q === q)) culpa.delete(q); for (const a of hoy) { if (!culpa.has(a.q)) culpa.set(a.q, k ?? null); const z = culpa.get(a.q) || (a.ks.includes(k) || !a.ks.some(mia) && mia(k) ? k : a.ks.find(mia) || a.ks[0]); if (!malas.has(z)) app.querySelector(`[data-n=${z}]`).insertAdjacentHTML('beforeend', `<span class="aviso" data-av role="status">${esc(a.x)}</span>`); }
    { const h = avisoAdulto(), z = k && fila(k) ? k : ks.findLast(mia); app.querySelector('.meds .cambio')?.remove(); if (h && z) app.querySelector(`[data-n=${z}]`).insertAdjacentHTML('afterend', h); }
    for (const i of app.querySelectorAll('[data-med],#est')) i.toggleAttribute('data-dudosa', malas.has(i.id === 'est' ? 'est' : i.dataset.med)); P.traba = malas.size ? [...malas][0] : chocan(P.m, P.medidas)[0]?.find(mia) || null; $('footer .pri').classList.toggle('no', !!P.traba); $('#avs').innerHTML = P.traba ? '' : listaAv(false); };
  const poner = (k, v) => { const ya = P.m[k]; P.m[k] = v; const era = mia(k), m0 = { ...P.m, [k]: ya }, v0 = P.v; if (!era) P.medidas.push(k); completar(); try { recalcular(); } catch { P.m = m0; P.v = v0; if (!era) P.medidas = P.medidas.filter(z => z !== k); recalcular(); malas.add(k); return nota(k, `<span class="aviso">${t('noCuadra')}</span>`); } if (!P.id) guardarMolde(P.nombre); /* lo medido no se pierde aunque se cierre la app */ estado(k); };
  for (const i of app.querySelectorAll('[data-med]')) {
    const k = i.dataset.med, [a, b] = RANGO[k]; estado(k);
    i.onfocus = () => { if (!malas.has(k)) entro[k] = [P.m[k], mia(k)]; enfoca(k); if (!malas.has(k)) i.value = G.un === 'in' ? num(P.m[k]) : enCampo(P.m[k]); i.select(); };
    i.onblur = () => { if (!malas.has(k)) i.value = num(P.m[k]); }; i.onclick = () => { const v = i.value; setTimeout(() => { if (i.value === v) i.select(); }); }; i.onmousedown = e => { if (document.activeElement === i) { e.preventDefault(); i.select(); } }; // al tocar una casilla se vuelve a escribir entera
    i.oninput = () => {
      if (!i.value.trim()) { malas.delete(k); P.medidas = P.medidas.filter(z => z !== k); if (!P.medidas.length) { P.v = vIni; P.m = medidasIniciales(P.prenda, P.tipo, P.v, P.o); } else { P.m[k] = medidasIniciales(P.prenda, P.tipo, P.v, P.o)[k]; completar(); } recalcular(); entro[k] = [P.m[k], false]; if (!P.id) guardarMolde(P.nombre); nota(k, ''); estado(k); resto(); return cierra(k); } // borrarla es volver a la típica
      const x = leeNum(i.value), v = x * (G.un === 'in' ? 2.54 : 1), otro = G.un === 'in' ? x : x * 2.54, bien = v >= a && v <= b, tip = medidasIniciales(P.prenda, P.tipo, P.v, P.o)[k];
      const raro = bien && Math.abs(Math.log(v / tip)) > 0.5 && Math.abs(Math.log(otro / tip)) < 0.3; // cabe, pero se parece más al otro lado de la cinta
      nota(k, bien && !raro ? '' : otro >= a && otro <= b ? `<button class="lk" data-a="otraUnidad" data-v="${k}:${otro}">${t(G.un === 'in' ? 'eranCm' : 'eranIn', { x, v: med(otro) })}</button>` : /[.,]$/.test(i.value) ? '' : `<span class="aviso">${isNaN(x) ? t('noNumero') : t('fueraRango', { a: med(a), b: med(b) })}</span>`);
      bien ? malas.delete(k) : malas.add(k); if (bien) poner(k, Math.round(v * 1000) / 1000); else if (entro[k] && P.m[k] !== entro[k][0]) { P.m[k] = entro[k][0]; if (!entro[k][1]) P.medidas = P.medidas.filter(z => z !== k); completar(); recalcular(); } estado(k); resto(); cierra(k);
    };
    i.onkeydown = e => { if (e.key !== 'Enter') return; e.preventDefault(); if (malas.has(k)) return; /* pasar de largo no es medir: la casilla sigue siendo típica */ const n = app.querySelector(`[data-med=${ks[ks.indexOf(k) + 1]}]`); n ? n.focus() : i.blur(); };
  }
  // En pulgadas el teclado de números no trae la raya: el pedacito de pulgada se toca aquí
  for (const b of app.querySelectorAll('[data-f]')) { b.onpointerdown = e => e.preventDefault(); b.onclick = () => { const i = document.activeElement?.matches?.('[data-med],#est') ? document.activeElement : app.querySelector(`[data-med=${P.mk || ks[0]}]`), e = Math.floor(leeNum(i.value) || 0); if (document.activeElement !== i) i.focus(); i.value = b.dataset.f === '0' ? e : `${e} ${b.dataset.f}`; i.oninput(); }; }
  const est = $('#est'); if (est) { // la estatura decide todo lo que no se haya medido
    est.onfoco = () => { $('#fig').innerHTML = figura('estatura', P.tipo, P.prenda); $('#ay').innerHTML = `<b>${t('estatura')}</b> ${t('c_estatura')}`; }; est.onfocus = () => { P.mk = ''; est.onfoco(); if (!malas.has('est')) { $('#nEst').innerHTML = ''; est.value = enCampo(P.v); } est.select(); };
    est.oninput = () => { const x0 = leeNum(est.value), x = G.un === 'cm' && /[.,]\d/.test(est.value) && x0 > 0.74 && x0 < 1.66 ? x0 * 100 : x0 /* "1.40": en metros, como se dice */, v = x * (G.un === 'in' ? 2.54 : 1), dicho = est.value.match(/^\s*(\d{1,2})\s*(a[nñ]|y|살|세)/i), nA = dicho ? +dicho[1] : x, an = Number.isInteger(nA) && nA >= 2 && nA <= 14 ? EDADES[nA - 1] : 0, otro = G.un === 'in' ? x : x * 2.54, va = z => z >= 74.5 && z <= 165.5; $('#nEst').innerHTML = va(v) || !est.value.trim() ? '' : an ? `<button class="lk" type="button" id="estAnios">${t('eranAnios', { n: nA, v: estTxt(Math.round(an)) })}</button>` : va(otro) ? `<button class="lk" type="button" id="estOtra">${t(G.un === 'in' ? 'eranCm' : 'eranIn', { x, v: med(otro) })}</button>` : `<span class="aviso">${t('fueraRango', { a: med(75), b: med(165) })}</span>`; const y = $('#estAnios'); if (y) y.onclick = () => { est.value = enCampo(G.un === 'in' ? Math.round(an / 2.54) * 2.54 : Math.round(an)); est.oninput(); }; const o = $('#estOtra'); if (o) o.onclick = () => { est.value = enCampo(otro); est.oninput(); acc.unMed(G.un === 'in' ? 'cm' : 'in'); }; va(v) || !est.value.trim() ? malas.delete('est') : malas.add('est'); if (!va(v)) return cierra(); vIni = Math.round(v * 10) / 10; cambiarCuerpo('nino', vIni); if (!P.id) guardarMolde(P.nombre); P.tocada = true; est.closest('label').classList.add('mia'); est.closest('label').querySelector('small').textContent = edadTxt(P.v); for (const k of ks) estado(k); resto(); cierra(); };
    est.onblur = () => { if (!malas.has('est')) est.value = num(P.v); }; est.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); app.querySelector('[data-med]').focus(); } };
  }
  P.mk && ks.includes(P.mk) ? enfoca(P.mk) : est ? est.onfoco() : enfoca(ks[0]); cierra();
}
const quePedir = () => !P.r.piezas.length && !P.r.pal;
// Cuánto mide la prenda cosida, al lado de lo que mide el cuerpo: así se ve la holgura antes de imprimir
const cosida = () => { const de = { tPecho: 'pecho', tBusto: 'pecho', tCintura: 'cintura', tCadera: 'cadera' }, L = terminadas(P.prenda, P.r, conPrueba(P)).filter(z => de[z.k] && P.m[de[z.k]]).slice(0, 2); return L.length ? `<p class="cosida">${t('yaCosida')} ${L.map(z => `<b>${t(z.k).toLowerCase()} ${mmT(z.v)}</b> (${t('elCuerpo', { v: med(P.m[de[z.k]]) })})`).join(', ')}</p>${L.some(z => ['pecho', 'cintura', 'cadera'].includes(de[z.k]) && P.medidas.includes(de[z.k])) ? `<button class="lk" data-a="dePrenda">${t('eraPrenda')}</button>` : ''}` : ''; };
function salida() {
  if (quePedir()) return trazo();
  app.className = 'detalle';
  const op = (a, x, y, i) => `<button class="opcion" data-a="${a}">${ic(i)}<span><b>${t(x)}</b><small>${y}</small></span></button>`;
  const faltan = medidasDe(P.prenda, P.o, P.tipo).filter(k => !P.medidas.includes(k));
  app.innerHTML = cab(tituloDe(P)) + `<h2>${t('comoSacar')}</h2>${franjaCambio()}${listaMano([...avisosMed().map(a => a.x), ...avisosMano()])}${!P.r.piezas.length ? `<p class="ojea">${t('soloRegla')}</p>` : ''}
  ${op('irImprimir', 'imprimir', `${t('imprimirSub')}. ${nHojas(P.plan.hojas.length)} ${t('masGuia')}`, 'impresora')}
  ${op('irTrazo', 'trazar', t('trazarSub'), 'lapiz')}
  ${cosida()}
  <p class="ojea">${!faltan.length ? '' : t(!P.medidas.length ? 'conTalla' : faltan.length > 3 ? 'conSolo' : 'conTipicas', { k: (faltan.length > 3 ? P.medidas.filter(k => medidasDe(P.prenda, P.o, P.tipo).includes(k)) : faltan).map(k => t(k).toLowerCase()).join(', '), v: quienTxt(P) }) + ' '}${t('probarYa')} <button class="lk" data-a="atras">${t(P.medidas.length ? 'cambiarMed' : 'medirYa')}</button></p>
  ${P.nombre ? `<p class="cost">${esc(t('paraN', { n: P.nombre }))}</p>` : `<button class="lk" data-a="guardar">${t('ponerNombre')}</button>`}
  ${op('pasos', 'verPasos', t((P.hechos || []).length ? 'paso' : 'nPasos', { a: (P.hechos || []).length, b: pasosDe().length }), 'aguja')}
  ${P.r.piezas.length ? op('irTallas', 'tallas', t('tallasQue'), 'capas') : ''}
  <p class="cost">${telaTxt()} <button class="lk" data-a="anchoTela">${t('cambiar')}</button></p>${PRENDAS[P.prenda].tejido ? `<p class="ojea">${t({ licra: 'estiraLicra', capucha: 'estiraSud' }[P.prenda] || 'estira')}</p>` : ''}${P.r.extra.length ? `<p class="cost"><b>${t('materiales')}:</b> ${extras().map(esc).join('. ')}</p>` : ''}
  <p class="cost">${costuraHtml()} <button class="lk" data-a="costura">${t('cambiar')}</button></p>
  <details class="mas"${P.masOp || P.fit && Object.keys(P.fit).length || P.enc ? ' open' : ''}><summary data-a="masOp">${t('masOp')}</summary>
  ${!P.r.piezas.length ? op('irTallas', 'tallas', t('tallasQue'), 'capas') : op('pliego', 'pliego', t('pliegoSub', { w: anchoPliego() }), 'pliego') + op('irProyector', 'proyector', t('proyectorSub'), 'proyector')}
  ${op('arreglar', 'arreglar', P.fit && Object.keys(P.fit).length ? fitTxt() : t('arreglarSub'), 'ajustes')}
  <button class="lk ajuste" data-a="encoge">${t('encoge')}: ${encTxt()}</button>${P.r.piezas.length ? `<button class="lk ajuste" data-a="editar">${t('corregirMano')}</button>` : ''}</details>`;
}
// Una cosa por pantalla: 1 hoja de prueba, 2 medirla, 3 imprimir el molde.
const PAPELES = () => ['carta', 'a4', 'oficio'].filter(x => x !== 'oficio' || idioma() === 'es' || G.papel === x); // el oficio de 13 pulgadas solo se vende por acá
const escalaDistinta = E => E.s.some(k => Math.abs(k - 1) >= 0.004);
function impresion() {
  const E = papelEsc(), un = G.un, W = PRUEBA[un].map(x => x / 10), paso = !P.medir ? 3 : P.paso === 2 ? 2 : 1; // la hoja de prueba es para quien la quiera
  if (!P.med) { P.med = [...W]; P.vio = [false, false]; }
  app.className = 'detalle';
  app.innerHTML = cab(t('imprimir')) + [``, `
  <h3>${t('papel')}</h3>${chips('papel', PAPELES(), G.papel, x => t(x))}
  <h2>${t('paso1')}</h2><p>${t('paso1b')}</p><div class="dos"><button class="sec" data-a="impPrueba">${t('bImprimir')}</button><button class="sec" data-a="envPrueba">${t('bEnviar')}</button></div>
  ${E ? `<button class="lk" data-a="sinEscala">${t('sinEscala')}</button>` : ''}<footer><button class="pri" data-a="aMedirPrueba">${t('yaImpresa')}</button></footer>`, `
  <h2>${t('paso2')}</h2><p>${t('paso2b')}</p>
  ${[0, 1].map(i => `<div class="fila"><h3>${t('linea' + (i + 1))}</h3><output id="l${i}"></output></div>${cinta('l' + i, P.med[i], ...(un === 'in' ? [Math.round(W[i] * 0.84 / 0.15875) * 0.15875, W[i] + 0.15875 * 12, 0.15875] : [Math.floor(W[i] * 0.84), Math.ceil(W[i] * 1.12), 0.1]))}<button class="sec conf" data-a="confLinea" data-v="${i}"></button>`).join('')}
  <p id="res2" class="ok"></p><footer><button class="pri" data-a="usarMedida">${t('seguir')}</button></footer>`, `
  ${E ? `<p class="ok intro">${msgEsc(E.s)} ${t('mismaImpresora')}</p>` : `<p class="ojea">${t('alCien')}</p>`}<h3>${t('papel')}</h3>${chips('papel', PAPELES(), G.papel, x => t(x))}
  <p class="cost">${costuraHtml()}</p>${(R => `<h2>${t(R.hojas.length === 1 ? 'hojaMas1' : 'hojaMas', { n: R.hojas.length, g: P.nG = nGuia() })}</h2>${mapa(R)}`)(P.varias ? repartir(juntarP(porTallas(P.varias)), G.papel, E?.s || [1, 1]) : P.plan)}${P.varias ? `<p>${P.varias.map(rotulo).join(', ')}</p>` : `${conR(P.r).length ? `<p>${esc(t('noEnHojas', { l: [...new Set(conR(P.r).map(q => T.pieza(q.id)))].join(' · ').toLowerCase() }))}</p>` : ''}<details class="pide"${P.pide ? ' open' : ''}><summary data-a="pide">${t('pideTit')}</summary><p>${t('pideAsi', { p: t(G.papel), n: P.plan.hojas.length + (P.nG ?? 2) })}</p>${E && escalaDistinta(E) ? `<p>${t('pideOtra', { b: t('bEnviar'), o: t('enOtra') })}</p>` : ''}</details>${P.r.piezas.length ? `<button class="opcion" data-a="pliego">${ic('pliego')}<span><b>${t('pliego')}</b><small>${t('pliegoSub', { w: anchoPliego() })}</small></span></button>` : ''}`}
  ${E ? `<button class="lk" data-a="medirOtra">${t('otraImpresora')}</button>` : `<button class="opcion" data-a="medirOtra">${ic('ajustes')}<span><b>${t('revisarImp')}</b><small>${t('revisarImpSub')}</small></span></button>`}
  <footer class="dos">${P.salio === firmaPdf() ? `<p class="ok salio" role="status">✓ ${t(enNativo() ? 'archivoListo' : 'enDescargas')}</p>` : ''}<button class="pri" data-a="impMolde">${t('bImprimir')}</button><button class="pri b" data-a="envMolde">${t('bEnviar')}</button></footer>`][paso];
  if (paso === 2) { montarCintas(app); const f = P.fmed = () => { [0, 1].forEach(i => { $('#l' + i).textContent = med2(P.med[i]); const b = document.querySelectorAll('.conf')[i]; b.textContent = P.vio[i] ? '✓ ' + med2(P.med[i]) : t('siMide', { v: med2(P.med[i]) }); b.className = 'sec conf' + (P.vio[i] ? ' hecho' : ''); }); verEsc(); }; [0, 1].forEach(i => { alMover['l' + i] = x => { P.med[i] = x; P.vio[i] = true; f(); }; }); f(); }
}
const ANCHOS = [900, 1150, 1400, 1500, 1600, 1800], anchoTxt = (a = G.ancho) => G.un === 'in' ? ({ 900: 36, 1150: 45, 1400: 55, 1500: 60, 1600: 63, 1800: 72 }[a] || Math.round(a / 25.4)) + ' in' : (a / 1000).toFixed(2) + (idioma() === 'ko' ? 'm' : '\u00a0m'); // en pulgadas, como se vende la tela
const med2 = cm => G.un === 'in' ? (() => { const n = Math.round(cm / 2.54 * 16), e = Math.floor(n / 16), r = n % 16; if (!r) return e + ' in'; let a = r, b = 16; while (a % 2 === 0) { a /= 2; b /= 2; } return `${e} ${a}/${b} in`; })() : cm.toFixed(1) + (idioma() === 'ko' ? 'cm' : ' cm');
const msgEsc = s => { const p = Math.round((s[0] + s[1]) * 500) / 10; return Math.abs(s[0] - 1) < 0.004 && Math.abs(s[1] - 1) < 0.004 ? t('cabal') : t(p < 94 || p > 105 ? 'ajustada' : 'corrige', { p }); };
function verEsc() { const s = escalaDe(...P.med, G.un), vio = P.vio.every(Boolean), bien = escalaValida(s), ok = vio && bien; $('#res2').textContent = !vio ? '' : bien ? msgEsc(s) : t(s.every(k => k >= 0.85 && k <= 1.12) ? 'noConcuerdan' : 'raro'); $('#res2').className = bien ? 'ok' : 'aviso'; $('footer .pri').classList.toggle('no', !ok); }

const entretelaTxt = mm => G.un === 'in' ? (q => [Math.floor(q / 8) || '', ['', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8'][q % 8]].filter(Boolean).join(' ') + ' yd')(Math.ceil(mm / 914.4 * 8 - 0.1)) : `${mm / 10}${idioma() === 'ko' ? '' : ' '}cm`;
const extraTxt = e => extraTxt0(e) + (e.dos ? '. ' + t('entDos').replace(/\.$/, '') : ''), extraTxt0 = e => /^entretela/.test(e.t) ? t('e_' + e.t, { v: entretelaTxt(e.v), an: t('an90', { a: G.un === 'in' ? '36 in' : med(90) }) }) : e.t === 'forroIgual' ? t('e_forroIgual', { v: largoTela(), a: anchoTxt() }) : /^cierre/.test(e.t) && G.un === 'in' ? t('e_' + e.t, { v: Math.round(e.v / 25.4) + ' in' }) : /^botones/.test(e.t) ? t('e_' + e.t, { n: e.v }) : e.t === 'resorte' ? t('e_resorte', { v: largoTxt(e.v), a: anchoTxt() }) : t('e_' + e.t, { v: mmT(e.t === 'elastico' && G.un !== 'in' ? Math.round(e.v / 5) * 5 : e.v) });
const conR = r => !r.piezas.length ? r.rects : r.rects.filter(conRegla); // las que no salen dibujadas en las hojas
const todoPapel = (r, todas) => ({ ...r, piezas: enPapel(r, todas) });
const extras = () => P.r.extra.filter(e => e.t !== 'abertura').map(extraTxt); // la abertura para caminar se dice en su paso, no entre los materiales
const alDoblez = id => P.metros.franjas.some(f => f.L.some(i => i.id === id && i.dob && !i.p)) && !P.r.rects.find(q => q.id === id)?.panos && hiloRect(P.r.rects.find(q => q.id === id)) === 'alto';
const rectTxt = q => `${T.pieza(q.id)}: ${mmT(q.w)} × ${mmT(q.h)}, ${!G.costura && !q.lista ? t('masCost') + ', ' : ''}${t('cortarN', { n: q.copias })}${q.panos ? `. ${t('panos', { l: q.panos.map(x => mmT(x)).join(' + ') })}` : q.nota === 'bies' ? `. ${t('alSesgo')}${P.metros.tiras > 1 ? '. ' + t('biesTiras', { n: P.metros.tiras }) : ''}` : deForro(q) ? ` ${t('deForro')}` : ''}${q.nota === 'elastica' ? `. ${t('loEstira')}` : ''}${q.nota === 'elastica' && !q.cruces ? `. ${t('cuartosEn', { m: mmT((q.w - 2 * P.r.mc) / 4), c: mmT(P.r.mc) })}` : ''}${alDoblez(q.id) ? `. ${t('mitadDoblez', { m: mmT(q.w / 2) })}` : ''}${q.cruces ? `. ${t('marcasEn', { l: q.cruces.map((x, i) => `${mmT(x + P.r.mc)} (${t(q.letras[i])})`).join(', ') })}` : ''}`;
const incluyeMas = () => { const de = f => [...new Set(P.r.piezas.filter(p => !p.sobre && f(p)).flatMap(p => p.lados.filter(l => l.n === 'ruedo' && l.espejo && l.m || l.n === 'ruedo' && l.m > P.r.mc).map(l => mmT(l.m))))].join(' / '), a = de(p => p.id !== 'manga'), b = de(p => p.id === 'manga'), atras = P.r.piezas.some(p => p.lados.some(l => l.n === 'cierre'));
  return [a && t('incluyeRuedo', { v: a }), b && t('incluyeMangas', { v: b }), atras && t(P.prenda === 'basico' ? 'incluyeAtrasB' : 'incluyeAtras', { v: mmT(20) }), P.r.piezas.some(p => p.lados.some(l => l.m0)) && t('incluyeTiro', { v: mmT(P.r.mc + 20), w: mmT(P.r.mc + 20), m: mmT(P.r.mc) })].filter(Boolean).map(x => ' ' + x).join(''); };
const costuraDice = () => G.costura ? t('costuraYa', { m: costuraTxt(G.costura) }) + '.' : t('costuraNo'), costuraHtml = () => G.costura ? t('costuraYa', { m: costuraTxt(G.costura) }) : P.r?.piezas.length ? `<b class="rojo">${t('sinCost')}</b> ${t('lineaCoser')}` : `<b class="rojo">${t('costuraNo')}</b>`;
const incluyeTxt = () => (P.r.piezas.length ? (G.costura ? t('incluye') + ' ' + costuraDice() : [t('sinCost'), t('lineaCoser') + traenTxt(P.r.piezas), t('telaCost')].join(' ')) : G.costura ? t('incluyeR', { m: costuraTxt(G.costura) }) : t('costuraNo')) + incluyeMas();
const incluyeCorte = () => (G.costura ? t('incluyeR', { m: costuraTxt(G.costura) }) : t('costuraNo')) + incluyeMas();
// En yardas, como se pide en la tienda: al cuarto de arriba. En Corea se dice 마.
const yardas = mm => { const q = Math.ceil(mm / 914.4 * 4 - 0.05), e = Math.floor(q / 4), c = ['', '1/4', '1/2', '3/4'][q % 4]; return idioma() === 'ko' && G.un !== 'in' ? (q % 4 === 2 ? (e ? e + '마\u00a0반' : '반\u00a0마') : [e || '', c].filter(Boolean).join('\u00a0') + '마') : [e || '', c].filter(Boolean).join('\u00a0') + '\u00a0yd'; };
const largoTxt = mm => G.un === 'in' ? yardas(mm) : `${(mm / 1000).toFixed(2)}${idioma() === 'ko' ? '' : '\u00a0'}m (${yardas(mm)})`, largoTela = () => largoTxt(P.metros.largo);
const noCabeTela = () => { const b = ANCHOS.find(a => a > G.ancho && tela(P.r, a).cabe); return b ? t('usaAncho', { a: anchoTxt(), b: anchoTxt(b) }) : t('telaAncha', { a: anchoTxt() }); };
const telaTxt = () => P.metros.cabe ? t('telaLinea', { l: largoTela(), a: anchoTxt(), y: '' }) : noCabeTela();
// Los pasos que tocan según lo escogido; `i` es su número de siempre, para no perder lo ya marcado
const trabasDe = () => { const q = P.r.rects.find(x => x.id === 'trabas'), n = 5; return q ? [n, (q.w - 15) / n] : [0, 0]; };
// Cuándo un paso va con su segunda redacción
const otraForma = i => {
  const { prenda, tipo, o } = P;
  if (prenda === 'camisaVestir') return i ? o.mangas === 'larga' : tipo === 'mujer';
  if (prenda === 'vestidoRecto' && i === 3) return !P.r.extra.some(e => e.t === 'abertura');
  return o.mangas === 'sin' || (prenda === 'camisa' && o.mangas === 'larga') || o.cuello === 'capucha' || (prenda === 'pantalonVestir' && (tipo === 'nino' || (!G.costura && i === 9))) || (prenda === 'jumper' && tipo === 'mujer');
};
const pasosDe = () => [...(P.r.entero ? P.cortes || [] : []).flatMap((c, i) => (z => z.length === 2 ? [{ x: t('unePartes', { a: T.pieza(z[0].id), b: T.pieza(z[1].id) }), i: 30 + i }] : [])(P.r.piezas.filter(p => p.de === c.id))), ...pasosBase()], pasosBase = () => pasos(P.prenda).map((x, i) => ({ x: (y => y[otraForma(i) ? 1 : 0] ?? y[0])(x.split('||')).replace('{abre}', mmT(P.r.abre || 0)).replaceAll('{mc}', P.r.mc ? mmT(P.r.mc) : t('suMargen')).replaceAll('{m3}', P.r.mc ? mmT(P.r.mc + 20) : t('suMargen')).replace('{nt}', trabasDe()[0]).replace('{lt}', mmT(trabasDe()[1])), i })).filter(({ i }) => !(['pantalonVestir', 'jumper'].includes(P.prenda) && i === (P.prenda === 'jumper' ? 0 : 1) && !(P.r.entero || P.r).piezas.some(p => p.marcas.some(m => m.t === 'pinza'))) && !(P.prenda === 'vestidoRecto' && P.o.mangas === 'sin' && i === 6) && !(P.prenda === 'pantalonVestir' && i === 5 && P.o.forro === 'sinForro') && !(P.prenda === 'camisa' && P.o.mangas !== 'larga' && (i === 5 || i === 8)) && !(P.prenda === 'camisaVestir' && ((P.o.mangas !== 'larga' && (i === 8 || i === 11)) || (P.o.espalda === 'lisa' && i === 2))));
const palTxt = () => { const p = P.r.pal; return p ? [t('palU'), t('palG', { n: p.n }), t('palT', { n: p.n, m: mmT(p.orilla), a: mmT(p.vis), b: mmT(p.fondo * 2) }), t('palC', { c: mmT(p.visC) })] : []; };
// Lo que va marcado dentro de una pieza, con el nombre que usan los pasos
function marcasDe(p) {
  const de = (t, f = m => m.p) => p.marcas.filter(m => m.t === t).map(f), r = [];
  for (const q of de('pinza')) r.push({ k: 'pinza', q }); for (const m of p.marcas.filter(m => m.t === 'bolsa')) r.push({ k: m.baja ? 'bolsaBaja' : 'bolsa', q: m.p }); for (const q of de('boca')) r.push({ k: 'boca', q }); for (const q of de('abertura')) r.push({ k: 'abertura', q }); if (de('pliegue').length) r.push({ k: 'pliegue', q: de('pliegue').map(z => z[1]) });
  if (de('tabla').length) r.push({ k: 'tabla', q: de('tabla').flat() });
  for (const q of de('costuraJ')) r.push({ k: 'costuraJ', q: [0, 0.35, 0.6, 0.8, 1].map(z => q[Math.round(z * (q.length - 1))]) }); for (const q of de('raya')) r.push({ k: 'raya', q }); if (p.lados.some(l => l.n === 'vista')) r.push({ k: 'doblaAqui', q: [...p.lados.find(l => l.n === 'vista').p].reverse() });
  const b = de('boton', m => m.p[0]); if (b.length) r.push({ k: 'boton', q: b }); if (p.piquetes.length) r.push({ k: 'piquete', q: p.piquetes, n: p.letras?.length && p.letras.every(z => z.t.startsWith('pz')) ? p.letras.map(z => z.t) : p.id === 'manga' ? ['p_hombro', 'p_sisa'] : P.prenda === 'filipina' && p.lados.some(l => l.n === 'costado') ? ['p_sisa', 'p_raja'] : p.lados.some(l => l.n === 'sisa') && p.piquetes.length === 2 && P.prenda !== 'gabacha' ? [(P.r.entero || P.r).piezas.some(x => x.id.startsWith('manga')) ? 'p_sisa' : 'p_sisaSola', 'p_costado'] : P.prenda === 'faldaRecta' && p.id === 'trasero' ? ['p_costado', 'p_cierre', 'p_abertura'] : [] }); return r;
}
function numeros(p) {
  const u = v => num(v / 10);
    const q = puntos(p), k = 1000 / Math.max(q.w, 600), vb = `-14 -26 ${q.w + 40} ${q.h + 44}`, f = Math.max(q.w, 260, q.h * 0.62) / 17;
    const dx = z => [z[0] - q.x0, z[1] - q.y0], mar = marcasDe(p), ABC = 'ABCDEFGHJKLMNPRSTUVWXYZ', let_ = i => ABC[i % ABC.length] + (i >= ABC.length ? Math.floor(i / ABC.length) : ''); // sin I, O ni Q: se confunden con 1 y 0
    let n = 0; const filas = mar.map(m => ({ ...m, q: m.q.map(z => ({ l: let_(n++), z: dx(z), b: m.k === 'boton' })) })), marcas = filas.flatMap(m => m.q), todas = [...q.pts.map(a => [a.x, a.y]), ...marcas.map(m => m.z)];
    // cada número busca un lugar libre cerca de su punto; si queda lejos, una rayita los une
    const puestos = [], donde = (x, y) => { const g0 = Math.atan2(q.h / 2 - y, q.w / 2 - x); let m = null; for (const r of [1.1, 1.6, 2.2, 3, 3.9]) for (let k = 0; k < 16; k++) { const d = Math.ceil(k / 2) * (k % 2 ? 1 : -1) * Math.PI / 8, z = [x + Math.cos(g0 + d) * f * r, y + Math.sin(g0 + d) * f * r], l = Math.min(...puestos.map(w => Math.max(Math.abs(w[0] - z[0]) / 1.25, Math.abs(w[1] - z[1]))), ...todas.map(w => Math.max(Math.abs(w[0] - z[0]) / 0.95, Math.abs(w[1] - z[1]) / 0.8)), z[0] < f * 0.4 || z[0] > q.w - f * 0.4 || z[1] < 0 || z[1] > q.h ? 0 : 1e9); if (!m || l > m.l) m = { l, z, r }; if (l > f * 0.98) { puestos.push(z); return m = { l, z, r }; } } puestos.push(m.z); return m; };
    const rotulo = (x, y, s, c, cl) => { const { z: [X, Y], r } = donde(x, y); return `<path class="gu${r > 1.3 ? '' : ' cerca'}" d="M${x} ${y}L${X} ${Y}"/>${c}<text${cl} x="${X}" y="${Y + f * 0.33}" font-size="${f * 0.92}">${s}</text>`; };
    const svg = `<svg class="mesa" viewBox="${vb}"><defs><pattern id="d" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" class="cuad"/></pattern></defs><rect width="${q.w}" height="${q.h}" fill="url(#d)" class="cuad"/><polygon class="pz" points="${p.corte.map(a => `${a[0] - q.x0},${a[1] - q.y0}`).join(' ')}"/>${lineaDeCoser(p).map(c => `<poly${c.cerrada ? 'gon' : 'line'} class="cs${c.dobla ? ' dobla' : ''}" points="${c.p.map(a => `${a[0] - q.x0},${a[1] - q.y0}`).join(' ')}"/>`).join('')}${q.pts.map((a, i) => rotulo(a.x, a.y, i + 1, `<circle class="pt" cx="${a.x}" cy="${a.y}" r="${f * 0.22}"/>`, '')).join('')}</svg>`;
    void k; const dibM = marcas.map(({ l, z, b }) => rotulo(z[0], z[1], l, `${b ? `<circle class="bt" cx="${z[0]}" cy="${z[1]}" r="${f * 0.3}"/>` : ''}<path class="mc" d="M${z[0] - f * 0.3} ${z[1]}h${f * 0.6}M${z[0]} ${z[1] - f * 0.3}v${f * 0.6}"/>`, ' class="mt"')).join('');
    const lineas = p.marcas.filter(m => m.t !== 'boton').map(m => `<poly${m.t === 'bolsa' ? 'gon' : 'line'} class="mk" points="${m.p.map(dx).join(' ')}"/>`).join(''), [h0, h1] = p.hilo.map(dx), dob = p.doblez && p.lados.find(l => l.n === 'doblez')?.p.map(dx), dy = dob && (dob[0][1] + dob[1][1]) / 2;
    const extra = `${lineas}<path class="hi" d="M${h0}L${h1}"/>${[[h0, h1], [h1, h0]].map(([a, b]) => { const g = Math.atan2(b[1] - a[1], b[0] - a[0]); return `<path class="hi" d="M${[0.45, -0.45].map(k => [a[0] + Math.cos(g + k) * f * 0.6, a[1] + Math.sin(g + k) * f * 0.6].join(' ')).join(`L${a.join(' ')}L`)}"/>`; }).join('')}${dob ? `<path class="db" d="M${dob[0]}L${dob[1]}"/>${Math.abs(dob[0][1] - dob[1][1]) > f * 9 ? `<text class="mt" font-size="${f * 0.85}" transform="translate(${dob[0][0] + f * 0.95} ${dy}) rotate(-90)">${t('doblezTela')}</text>` : ''}` : ''}${dibM}`;
    return `<div class="fijo">${svg.replace('</svg>', extra + '</svg>')}<button class="ic lupa" data-a="lupa" aria-label="${t('verGrande')}">${ic('lupa')}</button></div><p>${t(G.costura ? 'mAyuda2' : 'mAyuda20')}</p>
    <table><thead><tr><th>${t('punto')}</th><th>→ ${t('derecha')}</th><th>↓ ${t('abajo')}</th></tr></thead><tbody>${q.pts.map((a, i) => `<tr><td>${i + 1}${a.esquina ? '' : ` <small>${t('curvaT')}</small>`}</td><td><i>→</i>${u(a.x)}</td><td><i>↓</i>${u(a.y)}</td></tr>`).join('')}</tbody>${filas.map(m => `<tbody><tr><th colspan="3">${t('k_' + m.k)}</th></tr>${m.q.map(({ l, z }, i) => `<tr><td>${l}${m.n?.[i] ? ` <small>${t(m.n[i])}</small>` : ''}</td><td><i>→</i>${u(z[0])}</td><td><i>↓</i>${u(z[1])}</td></tr>`).join('')}</tbody>`).join('')}</table>`;
}
const may = s => s[0].toUpperCase() + s.slice(1);
const traen = p => G.costura || !p?.lados ? [] : [...new Set(p.lados.filter(l => l.m > 0).map(l => `${lt(l.n === 'boca' ? 'bocaBolsa' : l.n).toLowerCase()} ${mmT(l.m)}`))]; // sin costura en el molde, estas orillas igual ya traen su tela
const traenTxt = L => (l => l.length ? ' ' + t('yaTraenG', { l: l.join(', ') }) : '')([...new Set(L.flatMap(traen))]);
const cuantas = p => `${t(p.yForro ? 'cortarF' : 'cortarN', { n: p.copias, m: p.copias })}${deForro(p) ? ' ' + t(p.id === 'forroDelantero' ? 'deForroF' : 'deForro') : ''}${p.doblez ? ' ' + t('enDoblez') : ''}`;
// Los pasos para trazar una pieza: -1 es el rectángulo, luego sus orillas, sus marcas y la pieza terminada
function trazaDe(p) { const S = orillas(p), M = marcasDe(p), q = puntos(p); let n = 0; const A = 'ABCDEFGHJKLMNPRSTUVWXYZ'; return { S, q, M: M.map(m => ({ ...m, mar: m.q.map((z, i) => ({ x: z[0] - q.x0, y: z[1] - q.y0, l: A[n % A.length] + (n++ >= A.length ? 1 : ''), n: m.n?.[i] })) })), total: S.length + M.length + 2 }; }
function pasoTraza(p, menos = 0) {
  const { S, q, M, total } = trazaDe(p), z = P.tz ??= { p: 0, h: {} }, k = Math.min(z.h[p.id] || 0, total - 1), i = k - 1, s = S[i], m = M[i - S.length], fin = k === total - 1, ult = s && s.ids.at(-1) === S[0].de, dx = a => `${+(a[0] - q.x0).toFixed(1)} ${+(a[1] - q.y0).toFixed(1)}`, [h0, h1] = p.hilo;
  const nue = s ? (i ? [] : [s.de]).concat(s.ids.slice(0, ult ? -1 : undefined)).map(x => x + 1) : [], que = !nue.length ? '' : nue.length === 1 ? t('tzUno', { a: nue[0] }) : t(nue.length === 2 ? 'tzDos' : 'tzVarios', { a: nue[0], b: nue.at(-1) }), recta = s && !s.curva;
  const lin = M.slice(0, Math.max(0, i - S.length + 1)).flatMap(x => x.mar.length > 1 && x.k !== 'piquete' && x.k !== 'boton' ? [`<path class="th" d="M${x.mar.map(a => a.x.toFixed(1) + ' ' + a.y.toFixed(1)).join('L')}${/^bolsa/.test(x.k) ? 'Z' : ''}"/>`] : x.mar.map(a => `<circle class="tv" cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="${(q.h / 130).toFixed(1)}"/>`)).join('');
  const hilo = fin ? `<path class="tc" d="${lineaDeCoser(p).map(c => 'M' + c.p.map(dx).join('L') + (c.cerrada ? 'Z' : '')).join('')}"/><path class="ta" d="M${dx(h0)}L${dx(h1)}"/>${[[h0, h1], [h1, h0]].map(([a, b]) => { const g = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.min(q.h, 700) * 0.035; return `<path class="ta" d="M${dx([a[0] + Math.cos(g + 0.5) * l, a[1] + Math.sin(g + 0.5) * l])}L${dx(a)}L${dx([a[0] + Math.cos(g - 0.5) * l, a[1] + Math.sin(g - 0.5) * l])}"/>`; }).join('')}` : '';
  const tit = k === 0 ? t('tzCaja') : s ? t('l_' + s.n) : m ? t('k_' + m.k) : t('tzFin');
  const txt = k === 0 ? t('tzCajaT', { w: mmT(q.w), h: mmT(q.h) }) : s ? [que, s.quiebra ? t('tzQuiebra') : recta ? t('tzRecta', { a: s.de + 1, b: s.ids.at(-1) + 1 }) : t('tzCurva', { l: [s.de, ...s.ids].map(x => x + 1).join('-') }), p.id === 'panelCircular' && s.curva && (!P.enc || P.enc[0] === P.enc[1]) && !(P.aj && hay(P.aj)) ? cordel() : ''].filter(Boolean).join(' ') : m ? (m.mar.length > 2 ? `<span class="tzl">${m.mar.map(a => `<span><b>${a.l}</b> → ${num(a.x / 10)} ↓ ${num(a.y / 10)}</span>`).join('')}</span>` : '') + (m.mar.some(a => a.n) ? m.mar.map(a => `<b>${a.l}</b> ${a.n ? t(a.n) : ''}`).join('<br>') : t(m.k === 'boton' ? 'tzPuntos' : m.mar.length < 2 ? 'tzCruz' : /^(piquete|cruz)/.test(m.k) ? 'tzPuntos' : 'tzUna')) : [t('tzHilo'), !G.costura ? t('lineaCoser') + traenTxt([p]) : p.lados.some(l => l.m) ? t('tzCoser') : '', may(cuantas(p)) + '.'].filter(Boolean).join(' ');
  const L = P.r.piezas, sig = L[L.findIndex(x => x.id === p.id) + 1];
  const alto = innerWidth > innerHeight && innerHeight <= 480 ? innerHeight - 100 : Math.max(innerHeight < 540 ? 150 : 170, Math.min(460, innerHeight - 445 - (G.costura ? 0 : 40))) - (m?.mar.length > 2 && innerHeight < 800 ? 40 : 0) - menos; return `<div class="trz" style="height:${alto}px">${dibujoTraza(p, S, i, { txt: v => num(v / 10), mar: m ? m.mar : [], callado: m?.mar.length > 2, marcas: lin + hilo, ancho: Math.min(innerWidth, 560) - 32, alto, pie: tit })}</div><div class="avance" aria-hidden="true">${Array.from({ length: total }, (_, x) => `<i${x <= k ? ' class="ya"' : ''}></i>`).join('')}</div><div class="que" aria-live="polite"><small>${t('tzVoy', { a: L.findIndex(x => x.id === p.id) + 1, b: L.length, c: k + 1, d: total })}</small><h3>${tit}</h3><p>${txt}</p>${k === 1 ? `<p class="lee">${t('tzLee', { u: t(G.un).toLowerCase() })}</p>` : ''}</div><div class="dos tznav"><button class="sec" data-a="tzVe" data-v="-1"${k ? '' : ' style="visibility:hidden"'}>${t('pasoAnt')}</button>${fin ? (sig ? `<button class="pri" data-a="tzPieza" data-v="${sig.id}">${t('tzOtra', { p: T.pieza(sig.id) })}</button>` : `<button class="pri" data-a="tzTodo">${t('tzTodo')}</button>`) : `<button class="pri" data-a="tzVe" data-v="1">${t('sigTz')}</button>`}</div>`;
}
// Los dos largos del cordel, con lo corregido y lo que encoge la tela
const cordel = () => { const k = 1 / (1 - (P.enc?.[0] || 0) / 100), r = P.r.radio; return t('mCordel', { a: mmT((r - P.r.mc) * k), b: mmT((r + Math.max(conPrueba(P).largo * 10 - 30, 60) + 15) * k) }); };
const reTraza = () => { $('#traza').outerHTML = secTraza(); ajustaPaso(); };
// Lo que dice el paso se lee entero: si los botones lo tapan, el dibujo se achica lo que haga falta
const ajustaPaso = () => { const q = $('#paso .que'), n = $('#paso .tznav'), d = $('#paso .trz'); if (!q || !n || innerWidth > innerHeight) return; const u = q.lastElementChild.getBoundingClientRect().bottom + scrollY - (innerHeight - n.offsetHeight + 6); if (u > 0) $('#paso').innerHTML = pasoTraza(piezaTz(), Math.min(u, d.offsetHeight - 130)); };
const piezaTz = () => P.r.piezas[Math.min(P.tz?.p || 0, P.r.piezas.length - 1)];
function secTraza() {
  const p = piezaTz(); return `<section id="traza">${P.r.piezas.length > 1 ? `<div class="fila1"><div class="chips">${P.r.piezas.map(x => `<button data-a="tzPieza" data-v="${x.id}" aria-pressed="${x === p}">${(P.tz?.h?.[x.id] || 0) >= trazaDe(x).total - 1 ? ic('visto') : ''}${T.pieza(x.id)}</button>`).join('')}</div></div>` : ''}<div class="tzfila"><p class="cuan">${cuantas(p)}</p><details class="tztab"${P.tzTab ? ' open' : ''}><summary data-a="tzTab">${t(P.tzTab ? 'tzDib' : 'tzTabla')}</summary>${numeros(p)}</details></div><div id="paso">${pasoTraza(p)}</div></section>`;
}
// Los paletones a mano, paso por paso: cada paso dice una sola cosa y lleva adelante lo que hay que hacer
const palLista = () => { const p = P.r.pal, q = P.r.rects.find(x => x.id === 'panel') || P.r.rects[0], paso = (k, x) => `<li><b>${t(k)}</b>${x}</li>`;
  return `<ol class="palp">${paso('palP1', t(q.panos ? 'palP1p' : 'palP1u', { l: q.panos ? q.panos.map(x => mmT(x)).join(', ') : mmT(q.w), h: mmT(q.h) }))}${q.panos ? paso('palP2', t('palP2x', { w: mmT(q.w) })) : ''}${paso('palP3', t('palP3x', { p: mmT(p.paso), a: mmT(p.vis) }))}${paso('palP4', t('palP4x', { m: mmT(p.orilla), n: p.n - 1, a: mmT(p.vis), b: mmT(p.fondo * 2) }))}${paso('palP5', t('palC', { c: mmT(p.visC) }))}${P.r.rects.filter(x => x !== q).map(x => `<li><b>${T.pieza(x.id)}</b>${esc(rectTxt(x).slice(T.pieza(x.id).length + 2))}</li>`).join('')}</ol>`; };
function trazo() {
  revisaTz(); app.className = 'detalle'; const pz = P.r.piezas.length ? secTraza() : '';
  const re = P.r.rects.length ? `<section><h2>${t('regla')}</h2>${pz ? '' : `<div id="mesa">${mesa(P.r)}</div>`}${P.r.pal ? palLista() : `<ul>${P.r.rects.map(q => `<li>${esc(rectTxt(q))}</li>`).join('')}</ul>`}</section>` : '';
  app.innerHTML = cab(quePedir() ? tituloDe(P) : t('trazar')) + `<p class="cost junto">${costuraHtml()} <button class="lk" data-a="costura">${t('cambiar')}</button></p>` + (quePedir() ? `<p class="ojea">${t('probarYa')}</p>` : '') + pz + re + (pz ? `<details><summary>${t('antes')}</summary>${secTela()}</details>` : secTela()) + `<button class="sec" data-a="pasos">${t('verPasos')}</button>` + (quePedir() ? `<button class="lk ajuste" data-a="irTallas">${t('tallas')}</button><button class="lk ajuste" data-a="arreglar">${t('arreglar')}</button><button class="lk ajuste" data-a="encoge">${t('encoge')}: ${encTxt()}</button>` : ''); if (P.tz && P.tz.s === undefined) P.tz.s = marcaDe(); ajustaPaso();
}
const otraDe = x => deForro(x) ? 'vaForro' : x.id === 'guiaPaletones' ? 'guiaNo' : 'vaAparte'; // los números que no salen en el dibujo de la tela
const leyTxt = x => T.pieza(x.id) + (q => q ? ` (${q.panos.map(w => mmT(w)).join(' + ')})` : '')(P.r.rects.find(q => q.id === x.id && q.panos)) + (x.nota ? ` (${t(x.nota)})` : '');
// Cómo se acomodan las piezas en la tela doblada, a escala
function tendido() {
  const { W, H, lin, num, ley, cotas } = dibujoTela(P.metros), A = 34, C = { tela: 'fo', pieza: 'pz', doblez: 'fd', doblezF: 'fx', orilla: 'or' }, d = p => 'M' + p.map(q => q.map(n => n.toFixed(0)).join(' ')).join('L');
  return `<svg class="tendido" viewBox="${-A} ${-A} ${W + 2 * A} ${(H + 2 * A).toFixed(0)}" role="img" aria-label="${t('antes')}">${lin.map(l => `<path class="${C[l.t]}" d="${d(l.p)}${l.t === 'tela' || l.t === 'pieza' ? 'Z' : ''}"/>`).join('')}${cotas.map(c => `<text class="cota" x="${(c.x + 8).toFixed(0)}" y="${(c.y + 30).toFixed(0)}" font-size="24">${mmT(c.v)}</text>`).join('')}${num.map(n => `<text x="${(n.fuera || n.x).toFixed(0)}" y="${(n.y + n.f / 3).toFixed(0)}" font-size="${n.f.toFixed(0)}">${n.n}</text>`).join('')}</svg><p class="lista">${ley.map(x => `<span><b>${x.n}</b> ${esc(leyTxt(x))}</span>`).join('')}</p>`;
}
// Cómo se dobla la tela, según lo que de verdad lleva el dibujo
const comoDoblar = () => { const { cabe, franjas, traves } = P.metros, dos = franjas.some(f => f.dos), una = franjas.some(f => !f.dos), dob = P.r.piezas.some(p => p.doblez) || franjas.some(f => f.L.some(i => i.dob)); if (!cabe) return []; const donde = dos ? (L => L.length > 1 ? t('dobTopanV') : t('dobTopan', { l: L[0] }))([...new Set(franjas.filter(f => f.dos).map(f => mmT(f.c)))]) : ''; /* la medida va junto a la orden de doblar en dos */ const lava = t(P.enc ? 'antes1E' : 'antes1'), pone = [t(P.r.piezas.length ? 'antesHilo' : 'antesDib'), dob ? t('antesDob') : ''], facil = !traves.length && !(dos && una); /* primero se dobla y después se ponen las piezas */ return [lava, ...(facil ? [] : pone), traves.length ? t('dobTraves', { l: traves.length && largoTxt(traves[0].l), n: traves[0].p.copias }) : '', ...(q => dos && una && !traves.length ? [q.slice(0, q.indexOf('.') + 1), donde, q.slice(q.indexOf('.') + 1).trim()] : [q, donde])(franjas.length ? t(traves.length ? 'dobResto' : dos && una ? 'dobAmbos' : dos ? 'dobDos' : 'dobUno') : ''), ...(facil ? pone : []), P.metros.giro ? t('vaGiro') : '', P.metros.pretinaTraves ? t('vaTraves') : '', P.metros.justo ? t('justo', { a: anchoTxt() }) : ''].filter(Boolean); };
const doblarPasos = () => comoDoblar().flatMap(x => x.split(/(?<=[.])\s+/)).filter(Boolean); // en la pantalla, una cosa por renglón
const secTela = () => `<section><h2>${t('antes')}</h2><p><b>${telaTxt()}</b> <button class="lk" data-a="anchoTela">${t('cambiar')}</button></p>${P.metros.cabe ? tendido() : ''}<ol>${doblarPasos().map(x => `<li>${x}</li>`).join('')}</ol></section>`;
// Lo ya trazado era de otras medidas: no se da por hecho
const marcaDe = () => { let h = 0; for (const c of huella(P) + G.costura) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
const revisaTz = () => { const z = P.tz, s = marcaDe(); if (!z) return; if (z.s !== undefined && z.s !== s && Object.values(z.h || {}).some(Boolean)) { P.tz = { p: 0, h: {}, s }; setTimeout(() => decir(t('tzOtraVez')), 300); } else z.s = s; };
const secPasos = () => `${P.r.extra.length ? `<section><h2>${t('materiales')}</h2><ul>${extras().map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}<section><h2>${t('pasos')}</h2><p>${incluyeTxt()}</p>${P.selDe && P.r.piezas.length ? `<p>${t('lineasVarias')}</p>` : ''}${pasosDe().map(({ x, i }, n) => { const h = (P.hechos || []).includes(i); return `<button class="tarea" role="checkbox" aria-checked="${h}" data-a="hecho" data-v="${i}"><i>${h ? ic('visto') : n + 1}</i><span>${x}${dibujoPaso(P.prenda, i, P.r)}</span></button>`; }).join('')}</section>${secTerminada([{ r: P.r, m: P.m }])}<button class="pri" data-a="terminar">${t('terminada')}</button>`;
// Tabla para revisar la prenda cosida: en una columna, o una por talla
const tablaDe = r => (r.entero || r).tabla, filasT = ts => { const L = ts.map(x => terminadas(P.prenda, x.r, conPrueba({ ...P, m: x.m, fit: 'fit' in x ? x.fit : P.fit }))); return L[0].map((z, i) => [t(z.k) + (z.a && L.length === 1 ? `, ${t(z.d || 'aBajo', { v: mmT(z.a) })}` : '') + (/^t(Pecho|Busto)$/.test(z.k) && tablaDe(ts[0].r) ? ` (${t('conTabla')})` : ''), ...L.map(l => num(l[i].v / 10))]); };
const secTerminada = ts => `<section><h2>${t('terminada2')}${ts.length > 1 ? ` (${G.un})` : ''}</h2><p>${t('terminadaNota')}</p><div class="ancha"><table>${ts.length > 1 ? `<thead><tr><td></td>${ts.map(x => `<th>${x.talla}</th>`).join('')}</tr></thead>` : ''}<tbody>${filasT(ts).map(([k, ...v]) => `<tr><td>${k}</td>${v.map(x => `<td>${x}${ts.length > 1 ? '' : ' ' + G.un}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
// Lo que se corrige después de probar: se toca lo que se ve y el molde cambia
const conSigno = v => (v > 0 ? '+' : '−') + med(Math.abs(v)), fitTxt = () => Object.entries(P.fit || {}).map(([k, v]) => `${t(k).toLowerCase()} ${conSigno(v)}`).join(', ');
const encTxt = () => P.enc ? t('encogeTxt', { l: P.enc[0], a: P.enc[1] }) : t('encogeNo');
// La corrección no movió ninguna pieza: o cambia solo el elástico, o este molde ya traía ese ancho
const soloExtra = () => { const de = armarMolde({ ...P, fit: null }, G.costura).extra.filter(e => e.t !== 'abertura').map(extraTxt), n = extras().filter(x => !de.includes(x)); return n.length ? t('arrSolo', { l: n.map(esc).join('. ') }) : t('arrIgual'); };
function arreglar() {
  const f = P.fit || {}, m = completas(P), z = conPrueba(P), piezas = cambiadas(armarMolde({ ...P, fit: null }, G.costura), armarMolde(P, G.costura)); app.className = 'detalle';
  app.innerHTML = cab(t('arreglar')) + `<p class="intro">${t('arreglarAy')}</p><div class="senales">${senales(P.prenda, P.o, P.tipo).map(([k, s]) => { const si = Math.sign(f[k] || 0) === s; return `<button class="senal" data-a="senal" data-v="${k}:${s}" aria-pressed="${si}">${t(`s_${k}_${s}`)}</button>${si ? `<div class="mueve"><span>${t('arrCambia', { k: t(k), a: med(m[k]), b: med(z[k]) })}</span><button data-a="senalMas" data-v="${k}:-1" aria-label="${t('menos')}">−</button><output>${med(Math.abs(f[k]))}</output><button data-a="senalMas" data-v="${k}:1" aria-label="${t('mas')}">+</button></div>` : ''}`; }).join('')}</div>
  <p class="${piezas.length ? 'ojea' : ''}" aria-live="polite">${piezas.length ? t('arrCortar', { l: piezas.map(T.pieza).join(' · ').toLowerCase() }) : Object.keys(f).length ? soloExtra() : t('arrNada')}</p>${listaMano(avisosMano())}
  <footer><button class="pri" data-a="arrListo">${t(piezas.length ? 'nuevoMolde' : 'listo')}</button></footer>`;
}
function verPasos() { app.className = 'detalle'; app.innerHTML = cab(t('verPasos')) + `<details class="mas"><summary>${t('antes')}</summary>${secTela()}${conR(P.r).length ? `<section><h2>${t('regla')}</h2>${P.r.pal && !P.conPapel ? palLista() : `<ul>${conR(P.r).map(q => `<li>${esc(rectTxt(q))}</li>`).join('')}</ul>${palTxt().map(x => `<p>${x}</p>`).join('')}`}</section>` : ''}</details>` + secPasos(); }

// ---- varias tallas ----
const talla0 = () => P.tipo === 'nino' ? Math.min(160, Math.max(80, Math.round(P.v / 10) * 10)) : P.v;
const LISTA = () => P.tipo === 'nino' ? [80, 90, 100, 110, 120, 130, 140, 150, 160] : TALLAS;
const rotulo = v => P.tipo === 'nino' ? (G.un === 'in' ? Math.round(v / 2.54) + ' in' : String(v)) : v;
// Tallas normales, o las que suben y bajan desde lo que midió la persona (con asterisco, porque ya no son tallas normales)
const desdeMia = () => propio().length > 0 && P.grad === 'mia';
const paraTallas = () => desdeMia() ? P : { ...P, fit: null }; // lo corregido en una persona no entra en las tallas normales
const notasVarias = () => [...(P.aj && hay(P.aj) ? [t('conCambios')] : []), ...notasFit(desdeMia())];
function porTallas(vs) {
  const b = medidasIniciales(P.prenda, P.tipo, P.v, P.o);
  return vs.map(v => { const m = medidasIniciales(P.prenda, P.tipo, v, P.o), mia = desdeMia(); if (mia) for (const k in m) m[k] = Math.min(RANGO[k][1], Math.max(RANGO[k][0], m[k] + P.m[k] - b[k])); return { talla: rotulo(v) + (mia ? '*' : ''), v, m, fit: mia ? P.fit : null, r: encoger(armarMolde({ ...paraTallas(), v, m }, G.costura), P.enc), rt: G.costura ? null : encoger(armarMolde({ ...paraTallas(), v, m }, 10), P.enc) }; }).map((x, i, L) => { const no = new Set(L.flatMap(z => z.r.sinCorte || [])); if (!no.size) return x; return { ...x, r: { ...encoger(armarMolde({ ...paraTallas(), v: vs[i], m: x.m, cortes: P.cortes.filter(c => !no.has(c.id)) }, G.costura), P.enc), sinCorte: x.r.sinCorte } }; }); // si un corte no cabe en una talla, esa pieza va entera en todas
}
function nido(ts) {
  const L = juntar(ts), A = 30; let x = A, h = 0, s = '';
  for (const p of L) { s += p.capas.map((c, i) => `<polygon class="nido n${i}" points="${c.corte.map(q => `${(q[0] - p.caja.x0 + x).toFixed(1)},${(q[1] - p.caja.y0 + A).toFixed(1)}`).join(' ')}"/>`).reverse().join(''); x += p.caja.w + A; h = Math.max(h, p.caja.h); }
  return L.length ? `<svg class="mesa" viewBox="0 0 ${x.toFixed(0)} ${(h + 2 * A).toFixed(0)}" role="img" aria-label="${t('piezas')}">${s}</svg>` : '';
}
const avisosTallas = ts => ts.flatMap(x => avisosMano(x.r, x.talla));
const notaMia = () => t('tallasNota', { v: rotulo(talla0()) });
// Cuánta tela comprar para varias prendas: la suma de cada una por separado, para que no falte
const telaTotal = ts => { if (!P.total) return `<button class="opcion" data-a="verTotal">${ic('tijera')}<span><b>${t('telaTodas')}</b><small>${t('telaTodasSub')}</small></span></button>`; const de = x => P.cuantas?.[x.v] ?? 1, L = ts.map(x => ({ x, z: tela(x.rt || x.r, G.ancho) })), cabe = L.every(q => q.z.cabe); return `<section class="total"><h2>${t('telaTodas')}</h2>${L.map(({ x, z }) => `<div class="mueve"><span>${x.talla}${z.cabe ? ` · ${largoTxt(z.largo)}` : ''}</span><button data-a="cuantasT" data-v="${x.v}:-1" aria-label="${t('menos')}">−</button><output>${de(x)}</output><button data-a="cuantasT" data-v="${x.v}:1" aria-label="${t('mas')}">+</button></div>`).join('')}<p aria-live="polite"><b>${cabe ? t('totalTela', { l: largoTxt(L.reduce((q, { x, z }) => q + z.largo * de(x), 0)), a: anchoTxt() }) : noCabeTela()}</b> <button class="lk" data-a="anchoTela">${t('cambiar')}</button></p></section>`; };
function pantTallas() {
  const T0 = talla0(), li = LISTA(); P.sel ??= li.filter((x, i) => Math.abs(i - li.indexOf(T0)) <= 1); const ts = porTallas(P.sel), con = P.r.piezas.length;
  app.className = 'detalle';
  app.innerHTML = cab(t('tallas')) + `<h2>${t('cualesTallas')}</h2><div class="chips">${li.map(x => `<button data-a="talla1" data-v="${x}" aria-pressed="${P.sel.includes(x)}">${rotulo(x)}</button>`).join('')}</div>${propio().length ? chips('grad', ['normal', 'mia'], P.grad === 'mia' ? 'mia' : 'normal', x => t(x === 'mia' ? 'tallasP' : 'tallasT')) + `<p>${desdeMia() ? notaMia() : t('tallasNT')}</p>` : ''}${notasVarias().map(x => `<p>${x}</p>`).join('')}
  <p class="cost">${costuraHtml()}</p>${con ? `<div id="mesa" class="nidos">${nido(ts)}</div><p class="ley">${ts.map((x, i) => `<span><svg viewBox="0 0 34 8" aria-hidden="true"><path class="nido n${i}" d="M0 4h34"/></svg>${x.talla}</span>`).join('')}</p>${listaMano(avisosTallas(ts))}` : ''}
  ${con ? `<button class="opcion" data-a="varHojas">${ic('impresora')}<span><b>${t('imprimir')}</b><small>${t(G.costura ? 'soloCorte' : 'soloCorte0')}</small></span></button><button class="opcion" data-a="varPliego">${ic('pliego')}<span><b>${t('pliego')}</b><small>${t('pliegoSub', { w: anchoPliego() })}</small></span></button>` : ''}
  ${telaTotal(ts)}<button class="opcion" data-a="varDxf">${ic('archivo')}<span><b>${t('dxf')}</b><small>${t('dxfSub')}</small></span></button>
  <details class="tablas"><summary>${t('tablasT')}</summary><section><h2>${t('medCuerpo')} (${G.un})</h2><div class="ancha"><table><thead><tr><td></td>${ts.map(x => `<th>${x.talla}</th>`).join('')}</tr></thead><tbody>${medidasDe(P.prenda, P.o, P.tipo).map(k => `<tr><td>${t(k)}</td>${ts.map(x => `<td>${num(x.m[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
  ${secTerminada(ts)}
  ${P.r.rects.length ? `<section><h2>${t('rectas')} (${G.un})</h2><div class="ancha"><table><thead><tr><td></td>${ts.map(x => `<th>${x.talla}</th>`).join('')}</tr></thead><tbody>${P.r.rects.map((q, i) => `<tr><td>${T.pieza(q.id)}</td>${ts.map(x => `<td>${num(x.r.rects[i].w / 10)}<br><small>× ${num(x.r.rects[i].h / 10)}</small><br><small>${t('cortarN', { n: x.r.rects[i].copias })}</small></td>`).join('')}</tr>`).join('')}</tbody></table></div></section>` : ''}</details>`;
}
const datosVarias = (ts, todas) => { const d = datosPdf(), enP = new Set(juntarP(ts, todas).map(p => p.id)), aRegla = P.r.rects.map((q, i) => [q, i]).filter(([q]) => !enP.has(q.id)), limpio = s => s.replace(/[⅛¼⅜½⅝¾⅞]/g, c => ' ' + { '⅛': '1/8', '¼': '1/4', '⅜': '3/8', '½': '1/2', '⅝': '5/8', '¾': '3/4', '⅞': '7/8' }[c]).replace(/×/g, 'x'); const telas = ts.map(x => { const z = tela(x.rt || x.r, G.ancho); return `[${x.talla}] ${z.cabe ? largoTxt(z.largo) : '-'}`; }).join('  '); return { ...d, tela: null, control: { tit: t('terminada2'), nota: t('terminadaNota'), cab: ['', ...ts.map(x => `${x.talla} (${G.un})`)], filas: filasT(ts).map(f => f.map(sinQ)) }, titulo: tituloDe(P) + (P.nombre ? ` · ${P.nombre}` : ''), sub: ts.map(x => x.talla).join(' · '), info: P.nombre || '', pie: [...avisosTallas(ts), ...notasVarias(), incluyeCorte(), t('telaPorTalla', { a: anchoTxt(), l: telas }), t(G.costura ? 'soloCorte' : 'soloCorte0'), ...(desdeMia() ? [notaMia()] : []), ...aRegla.map(([q, i]) => limpio(`${T.pieza(q.id)}: ${ts.map(x => `[${x.talla}] ${mmT(x.r.rects[i].w)} × ${mmT(x.r.rects[i].h)}, ${t('cortarN', { n: x.r.rects[i].copias })}`).join('  ')}`)), t('pasosAparte')].map(limpio), tallas: ts.map(x => x.talla), bloques: [[t('piezas'), [...corregido(), ...avisosTallas(ts), ...notasVarias().map(limpio), limpio(incluyeCorte()), limpio(t('telaPorTalla', { a: anchoTxt(), l: telas })), t(G.costura ? 'soloCorte' : 'soloCorte0'), ...(desdeMia() ? [notaMia()] : []), t('pasosAparte'), t('probar')]], ...(aRegla.length ? [[t('regla'), aRegla.map(([q, i]) => limpio(`${T.pieza(q.id)}: ${ts.map(x => `[${x.talla}] ${mmT(x.r.rects[i].w)} × ${mmT(x.r.rects[i].h)}, ${t('cortarN', { n: x.r.rects[i].copias })}`).join('  ')}`))]] : []), ...(P.r.extra.length ? [[t('materiales'), ts.map(x => limpio(`[${x.talla}] ${x.r.extra.filter(e => e.t !== 'abertura').map(extraTxt).join(', ')}`))]] : [])] }; };

// ---- cambiar las líneas ----
let E = null; // { id, asa, antes: [] }
const todo = () => P.r.entero || P.r; // al corregir se ve la pieza completa, aunque esté partida

function editar() {
  E ??= { id: todo().piezas[0].id, asa: null, antes: [] }; if (!todo().piezas.some(p => p.id === E.id)) E.id = todo().piezas[0].id;
  app.className = 'detalle edicion';
  app.innerHTML = cab(t('editar'), `<button class="tx" data-a="edDeshacer">${t('deshacer')}</button>`) + `${todo().piezas.length > 1 ? '<div class="fila1">' + chips('edPieza', todo().piezas.map(p => p.id), E.id, x => T.pieza(x)) + '</div>' : ''}
  <div class="edmesa"><svg id="ed"></svg></div><div class="edtools"><button data-a="edModo" data-v="punto">${ic('punto')}${t('edPunto')}</button><button data-a="edModo" data-v="corte">${ic('tijera')}${t('edCorte')}</button></div><div id="edinfo"></div>
  <footer><button class="pri" data-a="atras">${t('listo')}</button></footer>`;
  const p = todo().piezas.find(x => x.id === E.id), b = p.caja, m = 55; E.vb = [b.x0 - m, b.y0 - m, b.w + 2 * m, b.h + 2 * m];
  const s = $('#ed'); s.setAttribute('viewBox', E.vb.map(n => n.toFixed(0)).join(' ')); trazarEd();
  let d = null; const esc = () => { const r = s.getBoundingClientRect(); return Math.max(E.vb[2] / r.width, E.vb[3] / r.height); };
  // se arrastra desde donde caiga el dedo: el punto se mueve lo mismo que el dedo y queda a la vista
  s.onpointerdown = e => {
    const r = s.getBoundingClientRect(), k = esc(), x = E.vb[0] + E.vb[2] / 2 + (e.clientX - r.left - r.width / 2) * k, y = E.vb[1] + E.vb[3] / 2 + (e.clientY - r.top - r.height / 2) * k;
    if (E.modo) return tocarModo(x, y, 40 * k);
    const c = asas(todo().piezas.find(z => z.id === E.id), P.aj?.[E.id]).map(a => ({ a, d: Math.hypot(a.q[0] - x, a.q[1] - y) })).sort((a, z) => a.d - z.d)[0];
    if (c.d < 34 * k) E.asa = c.a.id; else if (!E.asa) return;
    s.setPointerCapture(e.pointerId); d = { x: e.clientX, y: e.clientY, k, z: valor(), aj: P.aj }; trazarEd();
  };
  s.onpointermove = e => { if (d) ponerAsa([d.z[0] + (e.clientX - d.x) * d.k, d.z[1] + (e.clientY - d.y) * d.k]); };
  s.onpointerup = s.onpointercancel = () => { if (!d) return; if (JSON.stringify(d.aj) !== JSON.stringify(P.aj)) E.antes.push({ aj: d.aj, cortes: P.cortes }); d = null; recalcular(); asegura(); trazarEd(); $('#edinfo .desc')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
}
const valor = () => P.aj?.[E.id]?.[E.asa] || [0, 0];
const base0 = () => todo().base0 || todo();
const foto = () => ({ aj: P.aj, cortes: P.cortes });
const asegura = () => { if (!P.id && (hay(P.aj) || P.cortes?.length)) guardarMolde(P.nombre); }; // lo corregido a mano se guarda en el momento
function tocarModo(x, y, R) { // agregar un punto, o marcar los dos extremos de un corte
  const p = todo().piezas.find(z => z.id === E.id), c = cerca(p, x, y, E.modo === 'punto' ? libre : undefined); if (!c || c.d > R) return decir(t('edOrilla'));
  if (E.modo === 'punto') { const u = Math.min(0.97, Math.max(0.03, c.u)), k = `p${c.i}@${u.toFixed(3)}`; E.antes.push(foto()); P.aj = { ...P.aj, [E.id]: { ...P.aj?.[E.id], [k]: P.aj?.[E.id]?.[k] || [0, 0] } }; E.asa = k; E.modo = null; }
  else if (!E.uno) E.uno = [c.i, +c.u.toFixed(4)];
  else { const z = { id: E.id, a: E.uno, b: [c.i, +c.u.toFixed(4)] }; E.uno = null; if (!mitades(p, z, G.costura)) return decir(t('edNoCorte')), trazarEd(); E.antes.push(foto()); const ya = (P.cortes || []).some(q => q.id === E.id); P.cortes = [...(P.cortes || []).filter(q => q.id !== E.id), z]; E.modo = null; decir(t(ya ? 'edPartidaY' : G.costura ? 'edPartida' : 'edPartida0')); }
  recalcular(); asegura(); trazarEd();
}
function ponerAsa(v, avisar) {
  const a = asas(base0().piezas.find(p => p.id === E.id), P.aj?.[E.id]).find(x => x.id === E.asa), z = [a.fijoX ? 0 : v[0], v[1]].map(n => Math.max(-TOPE, Math.min(TOPE, Math.round(n))));
  const aj = { ...P.aj, [E.id]: { ...P.aj?.[E.id], [E.asa]: z } }, b = base0();
  if (!cabe(b, aj, E.id)) { if (avisar) decir(t('noCabe')); return false; }
  P.aj = aj; P.r = partir(aplicar(b, aj), P.cortes); trazarEd(); return true;
}
function trazarEd() {
  const s = $('#ed'); if (!s) return; const p = todo().piezas.find(x => x.id === E.id), o = base0().piezas.find(x => x.id === E.id), pts = a => a.map(q => q.map(n => n.toFixed(1)).join(',')).join(' '), R = Math.max(E.vb[2] / 360, E.vb[3] / 400), A = asas(p, P.aj?.[E.id]), a = A.find(x => x.id === E.asa);
  s.innerHTML = `<polygon class="pz" points="${pts(p.corte)}"/>${p === o ? '' : `<polygon class="ed0" points="${pts(o.costura)}"/>`}<polygon class="cs" points="${pts(p.costura)}"/>${p.marcas.map(k => k.t === 'boton' ? '' : `<poly${k.t === 'bolsa' ? 'gon' : 'line'} class="mk" points="${pts(k.p)}"/>`).join('')}${a ? a.lados.map(i => `<polyline class="edl" points="${pts(p.lados[i].p)}"/>`).join('') : ''}${A.map(x => `<${x.id[0] === 'e' ? `rect x="${x.q[0] - 7 * R}" y="${x.q[1] - 7 * R}" width="${14 * R}" height="${14 * R}"` : `circle cx="${x.q[0]}" cy="${x.q[1]}" r="${7 * R}"`} class="asa${x === a ? ' si' : ''}"/>`).join('')}`;
  const cz = (P.cortes || []).find(z => z.id === E.id), mk = z => enLado(p.lados[z[0]], z[1]); if (cz) { const [m, n] = [mk(cz.a), mk(cz.b)]; s.innerHTML += `<path class="edcorte" d="M${m}L${n}"/>`; } if (E.uno) { const m = mk(E.uno); s.innerHTML += `<circle class="asa si" cx="${m[0]}" cy="${m[1]}" r="${9 * R}"/>`; }
  $('[data-a=edDeshacer]').disabled = !E.antes.length;
  document.querySelectorAll('.edtools button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === E.modo));
  if (E.modo) { $('#edinfo').innerHTML = `<p class="intro">${t(E.modo === 'punto' ? 'edPuntoAy' : E.uno ? 'edCorteAy2' : 'edCorteAy')}</p>`; return; }
  const mide = n => `${lt(n)} ${mmT(medida(p, n))}`, dif = n => { const d = Math.round(medida(p, n)) - Math.round(medida(o, n)); return Math.abs(d) < 0.5 ? '' : ` (${d > 0 ? '+' : '−'}${mmT(Math.abs(d))})`; };
  const v = E.asa ? valor() : null, fila = (k, x) => `<div class="mueve"><span>${t(k)}</span><button data-a="edMover" data-v="${x}:-1" aria-label="${t(k)} −">−</button><output>${v[x] < 0 ? '−' : ''}${mmT(Math.abs(v[x]))}</output><button data-a="edMover" data-v="${x}:1" aria-label="${t(k)} +">+</button></div>`;
  const an = todo().base0 ? cambioContorno(todo().base0, todo()) : 0; $('#edinfo').innerHTML = (an < -20 ? `<p class="aviso">${t('quitoAncho', { v: mmT(-an) })}</p>` : '') + descuadres(base0(), P.aj).map(u => `<div class="desc"><p class="aviso">${t('descuadre', { k: lt(u.t), v: mmT(Math.abs(u.mm)) })}</p><button class="sec" data-a="edEmparejar" data-v="${u.t}">${t('emparejar')}</button></div>`).join('')
    + (a ? `<p class="edm">${[...new Set(a.lados.map(i => p.lados[i].n))].filter(n => n !== 'doblez').map(n => mide(n) + dif(n)).join('<br>')}</p>${a.fijoX ? '' : fila('ladoLado', 0)}${fila('arribaAbajo', 1)}${a.id[0] === 'p' ? `<button class="lk" data-a="edQuitar">${t('edQuitar')}</button>` : ''}` : `<p class="intro">${t('editarAyuda')}</p>`)
    + (cz ? `<button class="lk" data-a="edUnir">${t('edUnir')}</button>` : '')
    + (hay(P.aj) ? `<button class="lk" data-a="edOriginal">${t('original')}</button>` : '');
}

// ---- proyector: las piezas en tamaño real sobre la tela ----
function proyector() {
  const L = enPapel(P.r, true), C = G.proy ??= { k: 2, g: 0 }, X = P.proy ??= { i: 0, regla: true }, p = L[X.i % L.length], u = G.un === 'in' ? 25.4 : 10, lado = G.un === 'in' ? 101.6 : 100;
  const ap = innerWidth > innerHeight * 1.15; app.className = 'proy' + (ap ? ' ap' : ''); const W = ap ? innerWidth - 300 : innerWidth, H = innerHeight, c = p.caja, d = a => 'M' + a.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';
  if (X.x == null) { const g = C.g % 180 ? [c.h, c.w] : [c.w, c.h]; X.x = Math.max(0, g[0] * C.k / 2 - W * 0.4); X.y = Math.max(0, g[1] * C.k / 2 - H * 0.36); } // empieza en una esquina de la pieza, no en medio
  const pieza = `<g transform="translate(${W / 2 + X.x} ${H / 2 + X.y}) rotate(${C.g}) scale(${X.esp ? -C.k : C.k} ${C.k}) translate(${-(c.x0 + c.x1) / 2} ${-(c.y0 + c.y1) / 2})"><path class="pc" d="${d(p.corte)}"/><path class="ps" d="${d(p.costura)}"/><path class="ph" d="M${p.hilo[0]}L${p.hilo[1]}"/>${p.marcas.filter(m => m.t !== 'boton').map(m => `<path class="ps" d="M${m.p.map(q => q.join(' ')).join('L')}"/>`).join('')}${p.doblez ? `<path class="pd" d="M0 ${c.y0}V${c.y1}"/>` : ''}</g>`;
  const n = lado / u, l = lado * C.k, x0 = W / 2 - l / 2, y0 = Math.max(12, H * (ap ? 0.5 : H < 700 ? 0.3 : 0.42) - l / 2), regla = `<g class="cua">${Array.from({ length: n + 1 }, (_, i) => `<path d="M${x0 + i * u * C.k} ${y0}v${l}M${x0} ${y0 + i * u * C.k}h${l}"/>`).join('')}</g>`;
  app.innerHTML = `<svg class="luz" width="${W}" height="${H}">${X.regla ? regla : pieza}</svg>${X.regla ? '' : `<svg class="mapa" viewBox="${c.x0 - 12} ${c.y0 - 12} ${c.w + 24} ${c.h + 24}" aria-hidden="true"><path class="pc" d="${d(p.corte)}"/><g id="donde"></g></svg>`}<div class="mando">${X.regla ? `<p>${t('proyRegla', { v: med(lado / 10) })}</p><input type="range" min="0.4" max="14" step="0.01" value="${C.k}" aria-label="${t('tamano')}"><div class="dos"><button data-a="proyFino" data-v="-1">−</button><button data-a="proyFino" data-v="1">+</button></div><button class="pri b" data-a="proyListo">${t('proyMide', { v: med(lado / 10) })}</button><button class="lk" data-a="atras">${t('salirProy')}</button>`
    : `<p><b>${T.pieza(p.id)}</b> ${cuantas(p)}${!G.costura && !p.lista ? ` <b class="alerta">${t('sinCost')}</b>` : ''}<br>${t('proyMueve')}</p><div class="dos tres"><button data-a="proyOtra">${t('proyOtra')}</button><button data-a="proyGira">${t('proyGira')}</button><button data-a="proyEspejo">${t('proyEspejo')}</button></div><div class="dos"><button data-a="proyMedir">${t('proyMedir')}</button><button data-a="atras">${t('salirProy')}</button></div>`}</div>`;
  if (X.regla) proyRegla(); const donde = () => { const g = $('#donde'); if (!g) return; const a = -C.g * Math.PI / 180, q = [[0, 0], [W, 0], [W, H], [0, H]].map(([x, y]) => { const u = x - W / 2 - X.x, v = y - H / 2 - X.y, e = (u * Math.cos(a) - v * Math.sin(a)) / C.k, f = (u * Math.sin(a) + v * Math.cos(a)) / C.k; return [(X.esp ? -e : e) + (c.x0 + c.x1) / 2, f + (c.y0 + c.y1) / 2].map(n => n.toFixed(0)); }); g.innerHTML = `<path class="dd" d="M${q.map(z => z.join(' ')).join('L')}Z"/>`; }; donde();
  const r = $('.mando input'); if (r) r.oninput = () => { C.k = +r.value; proyRegla(); };
  const s = $('.luz'); let o = null; s.onpointerdown = e => { o = [e.clientX - X.x, e.clientY - X.y, e.clientX, e.clientY]; s.setPointerCapture(e.pointerId); }; s.onpointermove = e => { if (!o || X.regla) return; const g = C.g % 180 ? [c.h, c.w] : [c.w, c.h], tope = (v, l, L) => Math.max(-l * C.k / 2 - L / 2 + 90, Math.min(l * C.k / 2 + L / 2 - 90, v)); X.x = tope(e.clientX - o[0], g[0], W); X.y = tope(e.clientY - o[1], g[1], H); s.querySelector('g').setAttribute('transform', s.querySelector('g').getAttribute('transform').replace(/^translate\([^)]*\)/, `translate(${W / 2 + X.x} ${H / 2 + X.y})`)); donde(); };
  s.onpointerup = e => { if (o && Math.hypot(e.clientX - o[2], e.clientY - o[3]) < 6 && !X.regla) { app.classList.toggle('solo', $('.mando').classList.toggle('fuera')); } o = null; };
}
function proyRegla() { const C = G.proy, u = G.un === 'in' ? 25.4 : 10, l = (G.un === 'in' ? 101.6 : 100) * C.k, ap = innerWidth > innerHeight * 1.15, x0 = (ap ? innerWidth - 300 : innerWidth) / 2 - l / 2, y0 = Math.max(12, (ap ? innerHeight : innerHeight - ($('.mando')?.offsetHeight || 0)) / 2 - l / 2); document.querySelectorAll('.cua path').forEach((e, i) => e.setAttribute('d', `M${x0 + i * u * C.k} ${y0}v${l}M${x0} ${y0 + i * u * C.k}h${l}`)); }
addEventListener('resize', () => { if (P?.pant !== 'proyector' || !app.className.startsWith('proy')) return; const g = innerWidth > innerHeight; if (P.proy.ap !== undefined && P.proy.ap !== g && !P.proy.regla) { P.proy.regla = true; decir(t('proyGiro')); } P.proy.ap = g; proyector(); });

const propio = () => { return medidasDe(P.prenda, P.o, P.tipo).filter(k => P.medidas.includes(k)); };
const una = x => num(x).replace(/\u00a0/g, ' ');
const claveMed = () => (l => l.length && P.tipo === 'nino' ? [una(P.v), ...l] : l)(propio().slice(0, 3).map(k => una(P.m[k]))).join(G.un === 'in' ? ' × ' : '/'); // para no confundir el molde de una persona con una talla
const infoMolde = () => { const c = claveMed(), T0 = (P.tipo === 'nino' ? `${t('estatura')} ` : '') + cuerpoTxt(P); const f = fitTxt(), z = f ? ` · ${t('corregidoInfo', { l: f })}` : ''; return (P.nombre ? P.nombre + (c ? ` · ${c}` : '') : c ? `${t('aMedida')} ${c}` : T0) + z; };
const sinQ = s => s.replace(/[⅛¼⅜½⅝¾⅞]/g, c => ' ' + { '⅛': '1/8', '¼': '1/4', '⅜': '3/8', '½': '1/2', '⅝': '5/8', '¾': '3/4', '⅞': '7/8' }[c]);
const notasFit = (fit = true) => [...(fit && P.fit && Object.keys(P.fit).length ? [t('conPrueba', { l: fitTxt() })] : []), ...(P.enc ? [t('encogePdf', { e: encTxt() })] : [])];
const telaPdf = () => { const E = dibujoTela(P.metros); return { ...E, ley: E.ley.map(x => ({ ...x, txt: leyTxt(x) })), otras: ['vaForro', 'guiaNo', 'vaAparte'].map(k => [k, E.otras.filter(x => otraDe(x) === k)]).filter(x => x[1].length).map(([k, l]) => ({ n: l.map(x => x.n).join(', '), txt: t(k) })), cotas: E.cotas.map(c => ({ ...c, txt: sinQ(mmT(c.v)) })) }; };
// Lo que alguien midió va aparte de lo que se rellenó con la talla: quien corta tiene que verlo
const subMedidas = () => { const ks = medidasDe(P.prenda, P.o, P.tipo), mias = propio(), l = a => a.map(k => `${t(k)} ${med(P.m[k]).replace(/[⅛¼⅜½⅝¾⅞]/g, c => ' ' + { '⅛': '1/8', '¼': '1/4', '⅜': '3/8', '½': '1/2', '⅝': '5/8', '¾': '3/4', '⅞': '7/8' }[c])}`).join(' · '), sin = ks.filter(k => !mias.includes(k)); return [P.tipo === 'nino' && !ks.includes('estatura') ? `${t('estatura')} ${med(P.v).replace(/[⅛¼⅜½⅝¾⅞]/g, c => ' ' + { '⅛': '1/8', '¼': '1/4', '⅜': '3/8', '½': '1/2', '⅝': '5/8', '¾': '3/4', '⅞': '7/8' }[c])}` : '', mias.length ? `${t('subMedido')}: ${l(mias)}` : '', sin.length ? `${t(mias.length ? 'subTipico' : 'subTodo')}: ${l(sin)}` : ''].filter(Boolean).join('\n'); };
let sinCorregir = false; // al mandarlo a otra impresora va a tamaño real
const escalaPdf = () => !sinCorregir && papelEsc()?.s || [1, 1], pctEsc = () => Math.round((papelEsc().s[0] + papelEsc().s[1]) * 500) / 10, corregido = () => escalaPdf().some(k => Math.abs(k - 1) >= 0.004) ? [t('corregidoPara', { p: pctEsc() })] : [];
const datosPdf = todas => ({
  mc: P.r.mc, costuraDe: (m, p) => !G.costura ? (p?.lista ? t('yaTrae') : (l => l.length ? t('yaTraen', { l: l.join(', ') }) : '')(traen(p))) : m && Math.abs(m - P.r.mc) > 0.5 ? t('costuraN', { m: costuraTxt(m) }) : '', medida: v => sinQ(mmT(v)), entVista: P.r.extra.some(e => /^entretela/.test(e.t)), total: todas || !P.r.piezas.length ? 0 : P.r.rects.filter(conRegla).length, izq: ['camisa', 'camisaVestir', 'bata', 'filipina'].includes(P.prenda),
  prenda: tituloDe(P), costura: G.costura ? t('costuraN', { m: costuraTxt(G.costura) }) : t('sinCosturaR'),
  titulo: tituloDe(P) + (P.nombre ? ` · ${P.nombre}` : ''), control: { tit: t('terminada2'), nota: t('terminadaNota'), cab: ['', `${t('debe')} (${G.un})`, t('salio')], filas: filasT([{ r: P.r, m: P.m }]).map(f => [...f.map(sinQ), '']) }, fecha: new Date().toLocaleDateString('sv'),
  sub: subMedidas(), info: infoMolde().replace(/[⅛¼⅜½⅝¾⅞]/g, ''), nombre: P.nombre, tela: P.metros.cabe ? telaPdf() : null,
  pie: [...avisosMano(), ...(P.aj && hay(P.aj) ? [t('conCambios')] : []), ...notasFit(), incluyeTxt(), ...(PRENDAS[P.prenda].tejido ? [t({ licra: 'estiraLicra', capucha: 'estiraSud' }[P.prenda] || 'estira')] : []), telaTxt(), ...comoDoblar(), ...P.r.rects.map(rectTxt), ...(P.r.extra.length ? [`${t('materiales')}: ${extras().join('. ')}`] : []), ...pasosDe().map((z, i) => `${i + 1}. ${z.x}`), t('probar')].map(x => x.replace(/[⅛¼⅜½⅝¾⅞]/g, c => ' ' + { '⅛': '1/8', '¼': '1/4', '⅜': '3/8', '½': '1/2', '⅝': '5/8', '¾': '3/4', '⅞': '7/8' }[c]).replace(/×/g, 'x')),
  bloques: [[t('piezas'), [...corregido(), ...avisosMed().map(a => a.x), ...avisosMano(), ...(P.aj && hay(P.aj) ? [t('conCambios')] : []), ...notasFit(), ...(propio().length ? [] : [t('todoTipico', { v: quienTxt(P) })]), incluyeTxt(), t('probar')]], ...((todas ? [] : conR(P.r)).length ? [[t('regla'), [...conR(P.r).map(q => (k => k < 0 ? '' : `(${k + 1}) `)(P.metros.orden.indexOf(q.id)) + rectTxt(q)), ...palTxt()]]] : []), ...(P.r.extra.length ? [[t('materiales'), extras()]] : []), [t('antes'), [...(PRENDAS[P.prenda].tejido ? [t({ licra: 'estiraLicra', capucha: 'estiraSud' }[P.prenda] || 'estira')] : []), telaTxt(), ...comoDoblar()]], [t('pasos'), pasosDe().map(z => z.x)]].map(([a, b]) => [a, b.map(x => x.replace(/[⅛¼⅜½⅝¾⅞]/g, c => ' ' + { '⅛': '1/8', '¼': '1/4', '⅜': '3/8', '½': '1/2', '⅝': '5/8', '¾': '3/4', '⅞': '7/8' }[c]).replace(/×/g, 'x'))]),
});
const limpia = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase().replace(/-$/, '');
const archivo = corto => limpia(t('verMolde') + '-' + tituloDe(P) + (corto ? '' : '-' + infoMolde().replace(/\+/g, ` ${t('masA')} `).replace(/−/g, ` ${t('menosA')} `)));
async function mandar(f, crearB, nombre) { try { await f(crearB(), nombre, G.papel); const g = P && guardado(); if (g && !g.antes) { P.abierto = JSON.stringify(g); P.firme = true; } /* lo que ya salió en papel no se pisa sin avisar */ decir(t(enNativo() ? 'archivoListo' : 'enDescargas')); return true; } catch (e) { if (e?.name !== 'AbortError') { console.error(e); decir(t('noLetras')); } return false; } }
function fijarEscala() { const s = escalaDe(...P.med, G.un); G.esc[G.papel] = { s, med: [...P.med] }; P.medir = false; P.paso = 1; guardarG(); recalcular(); }
const juntarP = (ts, todas) => { const L = ts.map(x => ({ ...x, r: todoPapel(x.r, todas) })), en = id => L.every(x => x.r.piezas.some(p => p.id === id)); return juntar(L.map(x => ({ ...x, r: { ...x.r, piezas: x.r.piezas.filter(p => en(p.id)) } }))); }; // una pretina que solo en una talla cabe en papel va con regla en todas
const nomVarias = ts => archivo(true) + (!desdeMia() ? '' : P.nombre ? '-' + limpia(P.nombre) : claveMed() ? '-' + claveMed().replace(/\//g, '-') : '') + ts.map(x => '-' + String(x.talla).replace(/\s/g, '')).join('');
const anchoPliego = () => { const x = Math.max(0, ...enPapel(P.r, true).map(p => Math.min(p.caja.w, p.caja.h))) + 40, a = x <= 900 ? 900 : Math.ceil(x / 100) * 100; return G.un === 'in' ? Math.round(a / 25.4) + ' in' : a / 10 + ' cm'; };
const pdfAncho = (r, d) => { let a = 900, o = pdfPliego(r, T, d, letras, a); while (!o && a < 2000) o = pdfPliego(r, T, d, letras, a += 100); return o.bytes; };
const armarPdf = () => { const s = escalaPdf(); if (!P.varias) return pdfMolde(todoPapel(P.r), G.papel, s, T, datosPdf(), letras); const ts = porTallas(P.varias); return pdfMolde({ ...P.r, piezas: juntarP(ts) }, G.papel, s, T, datosVarias(ts), letras); };
const nGuia = () => { try { return armarPdf().guia; } catch (e) { console.warn(e); return 2; } };
// Con qué se hizo el último archivo: si algo cambia, ya no es "listo"
const firmaPdf = () => JSON.stringify([G.papel, papelEsc()?.s || 0, G.costura, P.varias || 0, huella(P)]);
async function molde(f, otra) { sinCorregir = !!otra; try { return await sacarMolde(f); } finally { sinCorregir = false; } }
async function sacarMolde(f) {
  if (P.varias) { if (await mandar(f, () => armarPdf().bytes, nomVarias(porTallas(P.varias)))) { P.salio = firmaPdf(); if (P.pant === 'impresion') impresion(); } return; }
  if (await mandar(f, () => armarPdf().bytes, archivo())) { if (!P.id) guardarMolde(P.nombre); P.salio = firmaPdf(); P.conPapel = true; if (P.pant === 'impresion') impresion(); }
}
// ---- hojas inferiores ----
let saltar = 0; // regresos del historial que provoca la propia app
let deAjustes = false; // la hoja se abrió desde los ajustes: atrás regresa ahí
function abrirHoja(h, monta) { cierraAviso(); deAjustes = false; if (!hoja.className) history.pushState({ hoja: 1 }, ''); hoja.innerHTML = `<div class="velo" data-a="cerrar"></div><div class="panel" role="dialog" aria-modal="true"><button class="cx" data-a="cerrar" aria-label="${t('cerrar')}">${ic('cerrar')}</button>${h}</div>`; hoja.className = 'ab'; document.body.classList.add('conhoja'); app.inert = true; monta?.(); }
const cerrarHoja = (porAtras = false) => { deAjustes = false; if (hoja.className && porAtras !== true) { saltar++; history.back(); } hoja.className = ''; document.body.classList.remove('conhoja'); app.inert = false; hoja.innerHTML = ''; };
const ayudaDe = k => k === 'largo' ? t('c_largo_' + (P.prenda === 'gabacha' ? 'gabacha' : DEL_CUELLO.includes(P.prenda) ? 'arriba' : 'abajo')) : t('c_' + k);
function guardarMolde(nombre) {
  const g = { id: P.id || Date.now().toString(36), prenda: P.prenda, tipo: P.tipo, v: P.v, m: { ...P.m }, o: { ...P.o }, medidas: P.medidas || [], tela: P.tela, foto: P.foto, hechos: P.hechos, hecha: P.hecha, tz: P.tz, fotoFin: P.fotoFin, aj: P.aj, cortes: P.cortes, fit: P.fit, enc: P.enc, nombre: nombre.trim(), fecha: Date.now(), mod: Date.now() }; g.fm = fechasDe(P.id && G.moldes.find(x => x.id === P.id), g);
  // Si el molde era de otra persona y ahora se guarda con otro nombre, el de antes se queda como estaba
  const antes = P.id && P.abierto && JSON.parse(P.abierto), otra = antes?.nombre && g.nombre && antes.nombre !== g.nombre && (P.copia || huella(antes) !== huella(g) || G.moldes.some(x => x.nombre === g.nombre));
  if (otra) { g.id = Date.now().toString(36); g.hechos = g.hecha = g.tz = g.fotoFin = undefined; for (const k of ['hechos', 'hecha', 'tz', 'fotoFin']) delete P[k]; } P.copia = false;
  const tipico = x => !x.nombre && !x.medidas?.length && !x.aj && !x.cortes && !x.hecha && !x.hechos?.length, viejos = G.moldes;
  G.moldes = [g, ...G.moldes.map(x => otra && x.id === antes.id ? antes : x).filter(x => x.id !== g.id && !(tipico(g) && tipico(x) && x.prenda === g.prenda && x.tipo === g.tipo && x.v === g.v))]; P.id = g.id; P.nombre = g.nombre; P.abierto = JSON.stringify(g);
  if (guardarG()) return true; G.moldes = viejos; P.id = null; decir(t('sinEspacio')); return false;
}
function guardarNombre(otra) { let n = $('#nom').value.trim(); if (otra) { let i = 2; while (G.moldes.some(x => x.nombre === `${n} ${i}`)) i++; n = `${n} ${i}`; } { const g = guardado(), a = P.firme && P.abierto && JSON.parse(P.abierto); if (n && !P.nombre && g && a && a.id === g.id && !a.nombre && a.v !== P.v) g.antes ??= P.abierto; } if (n && !P.nombre && guardado()?.antes) acc.aparte(); /* con nombre nuevo es otro molde: el que ya tenía hecho se queda como estaba */ const bien = guardarMolde(n); P.firme = !P.copiando; P.anon = bien && !n; if (P.anon) { guardado().anon = true; guardarG(); } cerrarHoja(); pintar(); if (bien) decir(t(n ? 'guardado' : 'sinNombre')); }
const botonBorrar = () => `${P.id ? `<button class="lk rojo" data-a="${P.nombre && G.moldes.filter(x => x.nombre === P.nombre).length === 1 ? 'borrarPersona" data-v="' + esc(P.nombre) : 'borrar'}">${esc(P.nombre && G.moldes.filter(x => x.nombre === P.nombre).length === 1 ? t('borrarA', { n: P.nombre }) : t('borrarEste'))}</button>` : ''}`;
function hojaGuardar() {
  const per = personas(); abrirHoja(`<h2>${t('nombre')}</h2><input id="nom" maxlength="60" autocomplete="off" value="${esc(P.nombre)}" aria-label="${t('nombre')}"><p class="nm" id="nomMax" role="status"></p>${per.length ? chips('nomDe', per.map(x => x.nombre), '', x => x) : ''}<button class="pri" data-a="guardarYa">${t('guardar')}</button>${botonBorrar()}`, () => { const n = $('#nom'); n.oninput = () => { $('#nomMax').textContent = n.value.length >= 60 ? t('nomLargo') : ''; }; n.onkeydown = e => { if (e.key === 'Enter') acc.guardarYa(); }; });
}
// Etiqueta de tela con el nombre: el premio al terminar
function hojaFin() {
  abrirHoja(`<div class="fin">${P.fotoFin ? `<img src="${P.fotoFin}" alt="">` : `<div class="maniqui${tiene3D ? ' espera' : ''}">${vista(P.prenda, P.r.entero || P.r, P.m, P.o, telaDe(P))}</div>`}<div class="etiqueta"><b>${t('etiqueta1')}</b>${P.nombre ? `<span>${esc(t('etiqueta2', { n: P.nombre }))}</span>` : ''}</div></div><div class="dos"><label class="sec foto2">${t('fotoPrenda')}<input type="file" accept="image/*" data-foto="fin"></label><button class="pri" data-a="aCasa">${t('listo')}</button></div><button class="lk" data-a="finArreglar">${t('quedoBien')} ${t('arreglar')}</button>`, () => { const c = hoja.querySelector('.maniqui'); if (c) vestir(c, datos3D(P, P.r), { plan: disponer(P.r, 300) }); });
}
// Una imagen para mandar: la prenda y, abajo, su molde
async function tarjeta() {
  const W = 1080, H = 1440, c = document.createElement('canvas'), g = c.getContext('2d'), im = new Image(); c.width = W; c.height = H; im.src = prob.foto(); await im.decode();
  g.fillStyle = '#1C6B57'; g.fillRect(0, 0, W, H); g.strokeStyle = '#ffffff24'; g.lineWidth = 2; for (let i = 0; i <= W; i += 72) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, H); g.stroke(); } for (let i = 0; i <= H; i += 72) { g.beginPath(); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); }
  const k = Math.min(W / im.width, 830 / im.height) * 1.02; g.drawImage(im, (W - im.width * k) / 2, 30, im.width * k, im.height * k);
  const pl = disponer(P.r, 120), z = pl ? Math.min((W - 100) / pl.W, 330 / pl.H) : 0, x0 = (W - (pl?.W || 0) * z) / 2, y0 = 900 + (330 - (pl?.H || 0) * z) / 2, tr = (a, i) => { g.beginPath(); a.forEach((q, j) => g[j ? 'lineTo' : 'moveTo'](x0 + (q[0] - (i.p ? i.p.caja.x0 : 0) + i.x + pl.dx) * z, y0 + (q[1] - (i.p ? i.p.caja.y0 : 0) + i.y) * z)); g.closePath(); };
  for (const i of pl?.L || []) { tr(i.p ? i.p.corte : [[0, 0], [i.w, 0], [i.w, i.h], [0, i.h]], i); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#17233C'; g.lineWidth = 3; g.setLineDash([]); g.stroke(); if (i.p) { tr(i.p.costura, i); g.strokeStyle = '#C4203A'; g.lineWidth = 2; g.setLineDash([9, 7]); g.stroke(); } } g.setLineDash([]);
  g.fillStyle = '#FFC629'; g.fillRect(0, 1270, W, 170); g.fillStyle = '#17233C'; for (let i = 0; i < 60; i++) g.fillRect(i * 18, 1270, 3, i % 10 ? i % 5 ? 14 : 22 : 32);
  const F = '"Barlow Semi Condensed","Noto Sans KR",sans-serif'; g.font = `700 56px ${F}`; g.fillText(tituloDe(P) + (P.nombre ? ` · ${P.nombre}` : ''), 50, 1370, 700); g.font = `600 32px ${F}`; g.fillText(cuerpoTxt(P), 50, 1414); g.textAlign = 'right'; g.font = `700 36px ${F}`; g.fillText('Molde Cabal', W - 50, 1414);
  return new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9))).arrayBuffer());
}
// Foto reducida para guardarla en el teléfono
async function reducir(f, n) { const b = await createImageBitmap(f), l = Math.min(b.width, b.height), c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').drawImage(b, (b.width - l) / 2, (b.height - l) / 2, l, l, 0, 0, n, n); return c.toDataURL('image/jpeg', 0.72); }
document.addEventListener('change', async e => { if (!e.target.matches?.('[data-copia]')) return; const f = e.target.files?.[0]; if (!f) return; let r = null; try { r = f.size < 3e7 ? juntarCopia(await f.text(), G.moldes) : null; } catch { /* no se pudo leer */ } e.target.value = '';
  if (!r) return decir(t('copiaMal')); if (!r.n) return decir(t('copiaIgual')); const antes = G.moldes; if (!antes.length) { if (COSTURAS.includes(r.aj?.costura)) G.costura = r.aj.costura; if (ANCHOS.includes(r.aj?.ancho)) G.ancho = r.aj.ancho; } /* teléfono nuevo: también vuelven la costura y el ancho de tela */ G.moldes = r.moldes; if (!guardarG()) { G.moldes = antes; guardarG(); return decir(t('sinEspacio')); } cerrarHoja(); if (P) { P = null; } pintar(); scrollTo(0, 0); decir(t('copiaLista', { n: r.n })); });
document.addEventListener('change', async e => { const k = e.target.dataset?.foto, f = e.target.files?.[0]; if (!f || !P) return; try { const u = await reducir(f, k === 'fin' ? 480 : 360); if (k === 'tela') { P.foto = u; P.molde = false; if (!P.id) guardarMolde(P.nombre); recalcular(); prenda(); } else { P.fotoFin = u; recalcular(); hojaFin(); } } catch { decir(t('noFoto')); } });
const cierraAviso = () => { alDeshacer = null; $('#aviso').className = ''; };
let tAv, alDeshacer = null; function decir(s, deshacer) { const de = P; alDeshacer = typeof deshacer === 'function' ? () => { if (P === de) deshacer(); } /* solo deshace en el molde donde se ofreció */ : null; const a = $('#aviso'); a.innerHTML = `<span>${esc(s)}</span>${deshacer ? `<button data-a="deshacer">${t('deshacer')}</button>` : ''}`; a.className = 'ab'; clearTimeout(tAv); tAv = setTimeout(() => { a.className = ''; }, deshacer ? 12000 : Math.max(3200, s.length * 90)); }
function hojaComo() { setTimeout(() => { deAjustes = true; }); abrirHoja(`<h2>${t('comoFunciona')}</h2>${['como1', 'como2', 'como3', 'como4'].map(k => `<h3>${t(k)}</h3><p>${t(k + 'b')}</p>`).join('')}<button class="sec" data-a="verIntro">${t('verBien')}</button><button class="pri" data-a="ajustes">${t('atras')}</button>`); }
function hojaAjustes() { abrirHoja(`<h2>${t('idioma')}</h2>${chips('idioma', IDIOMAS, idioma(), x => NOMID[x])}<h2>${t('unidad')}</h2>${chips('unidad', ['cm', 'in'], G.un, x => t(x))}<h2>${t('papel')}</h2>${chips('papel', PAPELES(), G.papel, x => t(x))}<h2>${t('copia')}</h2><p>${t('copiaNota')}</p><div class="dos"><button class="sec" data-a="copiaGuardar"${G.moldes.length ? '' : ' disabled'}>${t('copiaGuardar')}</button><label class="sec abre">${t('copiaAbrir')}<input type="file" accept=".json,application/json" data-copia></label></div><div class="pie"><button class="lk" data-a="como">${t('comoFunciona')}</button><button class="lk" data-a="privacidad">${t('privacidad')}</button><button class="lk" data-a="creditos">${t('creditos')}</button></div><button class="pri" data-a="cerrar">${t('listo')}</button>`); }
const MIT = 'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.';
// Proyectos ajenos: qué, nombre, licencia y dirección (sin enlace: la app no usa internet)
const CREDITOS = [['crIconos', 'Phosphor Icons', 'MIT, © 2023 Phosphor Icons', 'github.com/phosphor-icons/core'], ['crLetra', 'Barlow', 'SIL OFL 1.1, © The Barlow Project Authors', 'github.com/jpt/barlow'], ['crProbador', 'three.js', 'MIT, © 2010–2025 three.js authors', 'github.com/mrdoob/three.js'], ['crTelas', 'Textures.js', 'MIT, © Riccardo Scalco', 'github.com/riccardoscalco/textures'], ['crMoldes', 'FreeSewing', 'MIT, © Joost De Cock', 'codeberg.org/freesewing/freesewing']];
function hojaPrivacidad() { setTimeout(() => { deAjustes = true; }); const i = IDIOMAS.indexOf(idioma()); abrirHoja(`<h2>${t('privacidad')}</h2><p>${FECHA[i]}</p>${PRIVACIDAD.map(p => `<h3>${p[i]}</h3><p>${p[i + 3]}</p>`).join('')}${CORREO ? `<h3>${CONTACTO[i]}</h3><p>${CORREO}</p>` : ''}<button class="pri" data-a="ajustes">${t('atras')}</button>`); }
function hojaCreditos() { setTimeout(() => { deAjustes = true; }); abrirHoja(`<h2>${t('creditos')}</h2><p>${t('creditosNota')}</p><dl class="creditos">${CREDITOS.map(([q, n, l, u]) => `<dt>${n}</dt><dd>${t(q)}<br>${l}<br>${u}</dd>`).join('')}</dl><p class="legal" lang="en">MIT License. ${MIT}</p><button class="pri" data-a="ajustes">${t('atras')}</button>`); }

// Lo que se sabe de una persona: sus medidas más recientes y lo que se le ha hecho
function hojaPersona(n) {
  const suyos = G.moldes.filter(x => x.nombre === n), m = medidasPersona(n), g = suyos[0], sena = senas(suyos, true); if (!g) return;
  abrirHoja(`<h2>${esc(n)}</h2><p>${esc(cuerpoTxt(g))}</p>${Object.keys(m).length ? `<dl class="ficha">${Object.keys(RANGO).filter(k => m[k] && !(k === 'panza' && m.cadera === m.panza)).map(k => `<div><dt>${nomMed(g, k)}</dt><dd>${med(m[k])}</dd></div>`).join('')}</dl>` : g.tipo === 'nino' ? '' : `<p>${t('sinMedidas')}</p>`}<ul class="suyos">${suyos.map(x => `<li><button class="lk" data-a="abrirG" data-v="${x.id}">${esc(tituloDe(x))}</button> <small>${esc(sena(x))}</small></li>`).join('')}</ul><button class="pri" data-a="coserPara" data-v="${esc(n)}">${t('otraPara')}</button><button class="lk" data-a="renombrar" data-v="${esc(n)}">${t('cambiarNombre')}</button><br><button class="lk rojo" data-a="borrarPersona" data-v="${esc(n)}">${esc(t('borrarA', { n }))}</button>`);
}
let introAj = false, borrados = [], deLista = null; // de qué dibujo de la lista salió, para volver ahí
// Los WebView viejos no conocen :has(); la mesa con números lleva su propia clase
new MutationObserver(() => { const m = $('#mesa'); if (m) m.classList.toggle('connum', !!m.querySelector('.nums')); }).observe(app, { childList: true, subtree: true });
const PANT = { arreglar, prenda, medidas, salida, impresion, trazo, pasos: verPasos, tallas: pantTallas, editar, proyector };
function pintar() { alMover = {}; if (P) asienta(); if (intro >= 0) verIntro(); else if (!P) inicio(); else PANT[P.pant](); document.documentElement.lang = idioma(); }
const vuelve = a => { P = a; G.ult = { tipo: P.tipo, v: P.v, ya: 1 }; recalcular(); const y = scrollY; pintar(); scrollTo(0, y); };
let tIr = 0, tSordo = 0, uX = -99, uY = -99; const ir = p => { tIr = Date.now(); $('#aviso').className = ''; P.pant = p; pintar(); scrollTo(0, 0); history.pushState({ p }, ''); };
function atras() { if (saltar) { saltar--; return; } if (hoja.className && deAjustes) { hojaAjustes(); return history.pushState({ hoja: 1 }, ''); } if (hoja.className) return cerrarHoja(true); if (intro > 0) { intro--; return pintar(); } if (intro === 0 && introAj) { introAj = false; intro = -1; pintar(); return hojaAjustes(); } if (!P) { if (intro < 0 && history.state) history.back(); return; } /* pantallas de una prenda ya cerrada */ const de = P.pant; if (de === 'impresion' && P.medir) { if (P.paso === 2) P.paso = 1; else P.medir = false; impresion(); history.pushState({ p: de }, ''); return; } P.medir = false; if (de === 'prenda') P = null; else if (de === 'editar') { const a = E?.antes[0]; E = null; P.pant = P.desde || 'prenda'; const q = P; if (a) acepta('aj', 'cortes'); if (a) setTimeout(() => P === q && decir(t('formaGuardada'), () => { P.aj = a.aj; P.cortes = a.cortes; recalcular(); acepta('aj', 'cortes'); const y = scrollY; pintar(); scrollTo(0, y); }), 60); } else if (de === 'tallas') P.pant = 'salida'; else if (de === 'pasos' && (quePedir() || P.pasosDe === 'trazo')) P.pant = 'trazo'; else if (de === 'arreglar') P.pant = quePedir() ? 'trazo' : 'salida'; else if (de === 'proyector') { P.pant = 'salida'; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } else if (de === 'impresion' && P.varias) { P.varias = null; P.pant = 'tallas'; } else if (de === 'medidas') P.pant = 'prenda'; else if (de === 'salida' || quePedir()) P.pant = 'medidas'; else P.pant = 'salida'; if (!P) cierraAviso(); pintar(); scrollTo(0, 0); if (!P && deLista) { const e = app.querySelector(`.prendas [data-v=${deLista.v}]`); if (e) scrollTo(0, e.getBoundingClientRect().top - deLista.y); deLista = null; } }
const malNombre = x => { const e = $('#nomMal'); if (e) e.textContent = x; $('#nom').focus(); };
const ponerFit = f => { const a = P.fit; P.fit = Object.keys(f).length ? f : undefined; try { recalcular(); } catch { P.fit = a; recalcular(); decir(t('arrTope')); } if (!P.id && P.fit) guardarMolde(P.nombre); const y = scrollY; arreglar(); scrollTo(0, y); };
const acc = {
  compartir: async () => { try { const b = await tarjeta(); await enviar(b, archivo(), '', 'jpg'); if (!enNativo()) decir(t('enDescargas')); } catch (e) { if (e?.name !== 'AbortError') { console.error(e); decir(t('noFoto')); } } },
  introSig: () => { intro++; pintar(); scrollTo(0, 0); history.pushState({ intro }, ''); },
  grupo: v => { grupo = v; $('.prendas').innerHTML = prendasDe(); $('#queCoser').scrollIntoView({ block: 'start' }); for (const b of document.querySelectorAll('[data-a=grupo]')) b.setAttribute('aria-pressed', b.dataset.v === v); },
  introFin: () => { const n = intro + (introAj ? 1 : 0); introAj = false; intro = -1; heroe.visto = true; G.visto = 1; guardarG(); if (n) { saltar++; history.go(-n); } tIr = Date.now(); tSordo = tIr + 450; pintar(); scrollTo(0, 0); },
  verIntro: () => { cerrarHoja(); setTimeout(() => { intro = 0; introAj = true; history.pushState({ intro: 0 }, ''); pintar(); scrollTo(0, 0); }, 80); },
  otraPrenda: () => { heroe.i = (heroe.i + 1) % HEROES.length; heroe.tocado = true; cambiaHeroe(); },
  hacer: () => { if (Date.now() - heroe.t < 900) heroe.i = (heroe.i + HEROES.length - 1) % HEROES.length; /* la prenda cambió justo bajo el dedo: vale la que estaba viendo */ const h = prendaHeroe(), H = HEROES[heroe.i]; G.ult = { tipo: h.tipo, v: h.v, ya: 1 }; abrir(h.prenda); P.o = h.o; P.m = h.m; if (heroe.m[heroe.i] && H.tipo !== 'nino') { P.medidas = [H.k]; P.mide = H.k; completar(); } P.tela = { ...h.tela }; P.colores = true; recalcular(); pintar(); scrollTo(0, 0); },
  copiaGuardar: async () => { try { await enviar(escribirCopia(G.moldes, { costura: G.costura, ancho: G.ancho }), `molde-cabal-${new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10)}`, '', 'json'); if (!enNativo()) decir(t('enDescargas')); } catch (e) { if (e?.name !== 'AbortError') { console.error(e); decir(t('copiaNo')); } } },
  finArreglar: () => { cerrarHoja(); setTimeout(() => ir('arreglar'), 60); }, arreglar: () => ir('arreglar'),
  senal: v => { const i = v.lastIndexOf(':'), k = v.slice(0, i), s = +v.slice(i + 1), f = { ...P.fit }; if (Math.sign(f[k] || 0) === s) delete f[k]; else f[k] = s * senales(P.prenda, P.o, P.tipo).find(z => z[0] === k && z[1] === s)[2] * (G.un === 'in' ? 1.27 : 1); ponerFit(f); },
  senalMas: v => { const [k, d] = v.split(':'), f = { ...P.fit }, p = G.un === 'in' ? 0.635 : 0.5, x = Math.abs(f[k]) + d * p; if (x < p / 2) delete f[k]; else f[k] = Math.sign(f[k]) * x; ponerFit(f); },
  encoge: () => abrirHoja(`<h2>${t('encoge')}</h2><p>${t('encogeAy')}</p>${['encogeL', 'encogeA'].map((k, i) => `<label class="med"><span>${t(k)}</span><input id="enc${i}" inputmode="decimal" autocomplete="off" value="${num((G.un === 'in' ? 50.8 : 50) * (1 - (P.enc?.[i] || 0) / 100))}"><i>${G.un}</i></label><p class="nm aviso" id="encMal${i}"></p>`).join('')}<button class="pri" data-a="encogeYa">${t('guardar')}</button><button class="lk" data-a="encogeNo">${t('encogeQuitar')}</button>`, () => [0, 1].forEach(i => { const e = $('#enc' + i); e.onfocus = () => e.select(); e.oninput = () => { $('#encMal' + i).textContent = ''; }; })),
  encogeYa: () => { const e = [0, 1].map(i => leeNum($('#enc' + i).value) * (G.un === 'in' ? 2.5 : 1)) /* el cuadro es de 50 cm o de 20 pulgadas */; const mal = e.map(x => !(x >= 42.5 && x <= 50.5)); mal.forEach((m, i) => { $('#encMal' + i).textContent = m ? t('fueraRango', G.un === 'in' ? { a: med(43.18), b: med(50.8) } : { a: med(42.5), b: med(50) }) : ''; }); if (mal.some(Boolean)) return $('#enc' + mal.indexOf(true)).focus(); const p = e.map((x, i) => $('#enc' + i).value === $('#enc' + i).defaultValue ? P.enc?.[i] || 0 : porcientoEncoge(x)); /* lo que no se tocó no se redondea */ P.enc = p.some(Boolean) ? p : undefined; recalcular(); acepta('enc'); cerrarHoja(); pintar(); }, encogeNo: () => { P.enc = undefined; recalcular(); acepta('enc'); cerrarHoja(); pintar(); },
  verPersona: v => hojaPersona(v),
  renombrar: v => abrirHoja(`<h2>${t('cambiarNombre')}</h2><input id="nom" maxlength="60" autocomplete="off" value="${esc(v)}" aria-label="${t('nombre')}"><p class="nm aviso" id="nomMal"></p><button class="pri" data-a="renombrarYa" data-v="${esc(v)}">${t('guardar')}</button>`, () => { $('#nom').onkeydown = e => { if (e.key === 'Enter') acc.renombrarYa(v); }; }),
  renombrarYa: v => { const n = $('#nom').value.trim(); if (!n) return malNombre(t('ponNombre')); if (n === v) return cerrarHoja(); if (personas().some(x => x.nombre === n)) return malNombre(t('yaHay', { n })); for (const x of G.moldes) if (x.nombre === v) x.nombre = n; guardarG(); cerrarHoja(); pintar(); decir(t('guardado')); },
  borrarPersona: v => { const n = G.moldes.filter(x => x.nombre === v).length; abrirHoja(`<h2>${esc(t('seguroT', { n: v }))}</h2><p>${esc(t(n === 1 ? 'seguroB1' : 'seguroB', { n }))}</p><button class="pri" data-a="cerrar">${t('noBorrar')}</button><button class="lk rojo" data-a="borrarYa" data-v="${esc(v)}">${t('siBorrar')}</button>`); },
  borrarYa: v => { const a = G.moldes; G.moldes = a.filter(x => x.nombre !== v); guardarG(); cerrarHoja(); P = null; pintar(); scrollTo(0, 0); decir(t('borradoDe', { n: v }), () => { G.moldes = [...a.filter(x => x.nombre === v), ...G.moldes].sort((x, y) => a.indexOf(x) - a.indexOf(y)); guardarG(); if (!P) pintar(); }); }, coserPara: v => { paraQuien = v; cerrarHoja(); pintar(); setTimeout(() => $('#queCoser')?.scrollIntoView(), 80); },
  prenda: (v, b) => { deLista = b ? { v, y: b.getBoundingClientRect().top } : null; const n = paraQuien; paraQuien = ''; const u = !n && ultimo(); if (u && u.prenda === v && !u.hecha) { acc.abrirG(u.id); P.trae = true; return pintar(); } abrir(v, null, !n); if (n && PRENDAS[v].tipos.includes(personas().find(x => x.nombre === n)?.tipo)) acc.persona(n); else if (n) decir(t('noParaEl', { n })); scrollTo(0, 0); }, abrirG: (v, b) => { if (b) deLista = null; if (hoja.className) cerrarHoja(); const g = G.moldes.find(x => x.id === v); abrir(g.prenda, g); if (g.hechos?.length && !g.hecha) { for (const p of ['medidas', 'salida']) history.pushState({ p }, ''); ir('pasos'); } /* deja atrás las mismas pantallas que recorre "atrás" */ scrollTo(0, 0); }, atras: () => history.back(), cerrar: () => cerrarHoja(), ajustes: hojaAjustes, creditos: hojaCreditos, como: hojaComo, privacidad: hojaPrivacidad,
  esAdulto: v => { P.tipo = v; P.v = 'M'; P.m = { ...medidasIniciales(P.prenda, v, 'M', P.o), ...Object.fromEntries(P.medidas.map(k => [k, P.m[k]])) }; G.ult = { tipo: v, v: 'M', ya: 1 }; completar(); recalcular(); pintar(); }, tipo: v => { if (v === P.tipo && !P.nombre) return; cierraAviso(); const a = (P.medidas.length || (P.aj && hay(P.aj)) || P.cortes?.length) && JSON.parse(JSON.stringify(P)); if (P.nombre) otroMolde(); cambiarCuerpo(v, v === 'nino' ? 110 : 'M'); prenda(); if (a) decir(t('otroTipo'), () => vuelve(a)); }, talla: v => {
    if (!P.medidas.length) { cambiarCuerpo(P.tipo, v); P.tocada = true; return prenda(); }
    if (P.nombre) { const a = JSON.parse(JSON.stringify(P)); otroMolde(); cambiarCuerpo(P.tipo, v); P.tocada = true; prenda(); return decir(t('aparteTalla', { v: rotulo(v), n: a.nombre }), () => vuelve(a)); } // lo guardado con nombre no se pisa con una talla
    const a = { medidas: [...P.medidas], m: { ...P.m }, v: P.v }; P.medidas = []; cambiarCuerpo(P.tipo, v); P.tocada = true; prenda(); // tocar una talla es pedir esa talla; lo medido vuelve con Deshacer
    decir(t('yaTalla', { v }), () => { Object.assign(P, a); recalcular(); const y = scrollY; pintar(); scrollTo(0, y); });
  },
  persona: n => { if (n === P.nombre) return; cierraAviso();
    { const g = personas().find(x => x.nombre === n), mp = medidasPersona(n); // lo que se acaba de medir sin nombre era para ella: se le pone el nombre y no se pierde ni se duplica
      if (!P.nombre && P.medidas.length && g.tipo === P.tipo && (P.tipo !== 'nino' || Math.abs(g.v - P.v) <= 1) && !G.moldes.some(x => x.nombre === n && x.prenda === P.prenda) && !P.medidas.some(k => mp[k] && Math.abs(mp[k] - P.m[k]) > 1)) { P.v = g.v; for (const k in P.m) if (mp[k] && !P.medidas.includes(k)) { P.m[k] = mp[k]; P.medidas.push(k); } completar(); recalcular(); guardarMolde(n); P.firme = true; prenda(); return decir(t('guardado')); } } if (!P.nombre && P.id && P.medidas.length) setTimeout(() => decir(t('quedoGuardado', { n })), 50); const suyo = G.moldes.find(x => x.nombre === n && x.prenda === P.prenda); if (suyo) { P = { ...JSON.parse(JSON.stringify(suyo)), pant: 'prenda', abierto: JSON.stringify(suyo), firme: true }; P.medidas ??= []; P.m = completas(P); recalcular(); return prenda(); } const g = personas().find(x => x.nombre === n); otroMolde(); cambiarCuerpo(g.tipo, g.v); const mp = medidasPersona(n); for (const k in P.m) if (mp[k]) { P.m[k] = mp[k]; P.medidas.push(k); } P.nombre = n; mismoLargo(); completar(); recalcular(); prenda(); },
  otraUnidad: z => { const [k, v] = z.split(':'), i = app.querySelector(`[data-med=${k}]`); i.value = enCampo(+v); i.oninput(); acc.unMed(G.un === 'in' ? 'cm' : 'in'); /* mide con la otra cinta: las demás casillas también */ }, unMed: u => { if (u === G.un) return; const dudas = [...app.querySelectorAll('[data-dudosa]')].map(i => [i.id || i.dataset.med, i.value]); G.un = u; P.med = null; guardarG(); medidas(); /* lo que no cabía en una cinta se vuelve a leer con la otra */ for (const [k, v] of dudas) { const i = app.querySelector(k === 'est' ? '#est' : `[data-med=${k}]`); if (i) { i.value = v; i.oninput(); } } app.querySelector('[data-dudosa]')?.scrollIntoView({ block: 'center' }); }, paso: (v, b) => b.closest('.cinta').mover(+b.dataset.d), guardar: hojaGuardar, pide: () => { P.pide = !$('details.pide').open; }, masOp: () => { P.masOp = !$('details.mas').open; }, nomDe: v => { $('#nom').value = v; acc.guardarYa(); },
  guardarYa: () => {
    { const n0 = comoYa($('#nom').value.trim()), x = n0 && n0 !== P.nombre && personas().find(z => z.nombre === n0); // lo de una persona ya guardada no se pisa con una talla típica
      if (x && x.tipo === P.tipo && !P.medidas.length && !P.tocada) { const mp = medidasPersona(n0); P.tipo = x.tipo; P.v = x.v; P.m = medidasIniciales(P.prenda, P.tipo, P.v, P.o); for (const k in P.m) if (mp[k]) { P.m[k] = mp[k]; P.medidas.push(k); } completar(); recalcular(); $('#nom').value = n0; guardarNombre(false); return decir(t('conSuyas', { n: n0 })); }
      if (x && (x.tipo !== P.tipo || (P.tipo === 'nino' ? Math.abs(x.v - P.v) > 1 : x.v !== P.v && !P.medidas.length && !x.medidas?.length))) { const de = z => z.tipo === 'nino' ? `${t('estatura')} ${med(z.v)}` : cuerpoTxt(z); return abrirHoja(`<h2>${esc(t('yaHay', { n: n0 }))}</h2><p>${esc(t('yaHayB', { n: n0, l: de(x), m: de(P) }))}</p><input id="nom" type="hidden" value="${esc(n0)}"><button class="pri" data-a="${x.tipo === P.tipo ? 'mismaPersona' : 'otraPersona'}">${esc(x.tipo === P.tipo ? t('esMisma', { n: n0 }) : t('esOtra', { n: n0 + ' 2' }))}</button>${x.tipo === P.tipo ? `<button class="sec" data-a="otraPersona">${esc(t('esOtra', { n: n0 + ' 2' }))}</button>` : ''}`); } }
    const n = $('#nom').value = comoYa($('#nom').value.trim()), otra = n && n !== P.nombre && G.moldes.filter(x => x.nombre === n && x.id !== P.id), mp = otra?.length ? medidasPersona(n) : {}, dif = Object.keys(mp).filter(k => k in P.m && P.medidas.includes(k) && Math.abs(mp[k] - P.m[k]) > 1);
    if (dif.length) return abrirHoja(`<h2>${esc(t('yaHay', { n }))}</h2><p>${esc(t('yaHayB', { n, l: dif.slice(0, 3).map(k => `${t(k)} ${med(mp[k])}`).join(', '), m: dif.slice(0, 3).map(k => `${t(k)} ${med(P.m[k])}`).join(', ') }))}</p><input id="nom" type="hidden" value="${esc(n)}"><button class="pri" data-a="mismaPersona">${esc(t('esMisma', { n }))}</button><button class="sec" data-a="otraPersona">${esc(t('esOtra', { n: n + ' 2' }))}</button>`);
    // Con el mismo molde y otro nombre no se sabe si es una corrección o la vecina: se pregunta, para no borrar a nadie
    const de = guardado()?.nombre; if (de && n && n !== de) return abrirHoja(`<h2>${t('soloNombre')}</h2><p>${esc(t('soloNombreB', { a: de }))}</p><input id="nom" type="hidden" value="${esc(n)}"><button class="pri" data-a="guardaOtro">${esc(t('guardaOtro', { n }))}</button><button class="sec" data-a="mismaPersona">${t('cambiaNombre')}</button>`);
    guardarNombre(false);
  }, guardaOtro: () => { P.copia = true; guardarNombre(false); }, esOtro: () => { const v = P.tipo === 'nino' ? P.v : 'M'; otroMolde(); delete P.trae; P.v = v; P.m = medidasIniciales(P.prenda, P.tipo, v, P.o); P.tocada = false; recalcular(); pintar(); scrollTo(0, 0); }, usarTipicas: () => { P.medidas = []; P.m = medidasIniciales(P.prenda, P.tipo, P.v, P.o); P.movio = false; recalcular(); const y = scrollY; pintar(); scrollTo(0, y); }, modoBorrar: () => { borrando = !borrando; const y = scrollY; pintar(); scrollTo(0, y); }, borrarG: v => { P = { id: v }; const y = scrollY; if (G.moldes.length < 2) borrando = false; acc.borrar(); scrollTo(0, y); }, borrar: () => { const b = G.moldes.find(x => x.id === P.id); if (!$('#aviso button')) borrados = []; borrados.push([b, G.moldes.indexOf(b)]); G.moldes = G.moldes.filter(x => x !== b); guardarG(); cerrarHoja(); P = null; pintar(); decir(t('borradoDe', { n: tituloDe(b) + (b.nombre ? ` (${b.nombre})` : '') }), true); }, deshacer: () => { if (alDeshacer) { const f = alDeshacer; alDeshacer = null; $('#aviso').className = ''; return f(); } if (borrados.length) { const [b, i] = borrados.pop(); G.moldes.splice(i, 0, b); guardarG(); $('#aviso').className = ''; if (!P) pintar(); const q = borrados.at(-1)?.[0]; if (q) decir(t('borradoDe', { n: tituloDe(q) + (q.nombre ? ` (${q.nombre})` : '') }), true); } },
  porEdad: () => abrirHoja(`<h2>${t('cuantosAnios')}</h2>${chips('edadEs', EDADES.map((_, i) => String(i + 1)), '', x => x)}<p>${t('edadAyuda')}</p>`), edadEs: n => { cerrarHoja(); const e = $('#est'); if (!e) return; e.value = num(Math.max(75, Math.round(EDADES[n - 1]))); e.oninput(); decir(t('puestaEdad', { v: med(P.v) })); },
  usarNuevas: () => { for (const [k, x] of nuevas()) { if (k === 'estatura') { P.v = x; const b = medidasIniciales(P.prenda, P.tipo, x, P.o); for (const q in b) if (!P.medidas.includes(q)) P.m[q] = b[q]; continue; } P.m[k] = x; if (!P.medidas.includes(k)) P.medidas.push(k); } completar(); recalcular(); acepta('m', 'medidas', 'v'); const y = scrollY; pintar(); scrollTo(0, y); decir(t('guardado')); },
  aMedidas: () => { P.mk = null; ir('medidas'); }, directo: () => { P.traba = null; history.pushState({ p: 'medidas' }, ''); acc.sacar(); }, /* "atrás" pasa por las medidas, como siempre */ dePrenda: () => { // midió la ropa: se busca el cuerpo que da una prenda ya cosida de ese ancho
    const de = { tPecho: 'pecho', tBusto: 'pecho', tCintura: 'cintura', tCadera: 'cadera' }, m0 = { ...P.m }, meta = {}; for (const z of terminadas(P.prenda, P.r, conPrueba(P))) { const k = de[z.k]; if (k && P.medidas.includes(k)) meta[k] = P.m[k]; }
    for (let i = 0; i < 6; i++) { const T = terminadas(P.prenda, armarMolde(P, G.costura), conPrueba(P)); for (const z of T) { const k = de[z.k]; if (k && meta[k]) P.m[k] = Math.min(RANGO[k][1], Math.max(RANGO[k][0], Math.round((P.m[k] + meta[k] - z.v / 10) * 10) / 10)); } completar(); }
    recalcular(); const y = scrollY; pintar(); scrollTo(0, y); decir(t('yaPrenda'), () => { P.m = m0; recalcular(); acepta('m'); pintar(); scrollTo(0, y); }); },
  sigueSiendo: () => { P.siEs = true; cerrarHoja(); acc.sacar(); }, noEsEl: () => { if (guardado()?.antes) { cerrarHoja(); return setTimeout(acc.deOtra, 80); } const g = guardado(); if (g) g.nombre = ''; P.nombre = ''; delete P.abierto; guardarG(); cerrarHoja(); setTimeout(hojaGuardar, 80); },
  sacar: () => { if (P.traba) { const i = P.traba === 'est' ? $('#est') : app.querySelector(`[data-med=${P.traba}]`); if (i) { decir(t('revisaEsta')); i.focus(); return i.scrollIntoView({ block: 'center' }); } } if (P.nombre && P.tipo === 'nino' && !P.siEs) { const a = guardado()?.antes ? JSON.parse(guardado().antes).v : G.moldes.filter(x => x.nombre === P.nombre && x.id !== P.id).sort((x, y) => (y.mod || 0) - (x.mod || 0))[0]?.v; if (a && Math.abs(a - P.v) >= 8) return abrirHoja(`<h2>${esc(t('creceT', { n: P.nombre, v: med(P.v) }))}</h2><p>${esc(t('creceB', { v: med(a) }))}</p><button class="pri" data-a="noEsEl">${t('esOtraPers')}</button><button class="sec" data-a="sigueSiendo">${esc(t('siEsEl', { n: P.nombre }))}</button>`); } /* el molde del hermano no debe cambiarle las medidas a ella */ if (!P.id) guardarMolde(P.nombre); const g0 = guardado(), a0 = g0?.antes && JSON.parse(g0.antes), otroNino = !P.nombre && P.tipo === 'nino' && a0 && Math.abs(a0.v - P.v) >= 5; if (otroNino) acc.aparte(); /* con otra estatura es otro niño: el molde del primero no se pisa */ ir('salida'); if (otroNino) return setTimeout(() => decir(t('quedaron2', { v: med(a0.v) })), 50); if (P.id && !P.firme && !P.enMis) { P.enMis = true; decir(t('enMis')); } }, irImprimir: () => { P.varias = null; P.salio = false; ir('impresion'); }, irTallas: () => { if (P.selDe !== P.tipo) { const L = LISTA(), a = (G.tallas?.[P.tipo] || []).filter(x => L.includes(x)); P.sel = a.length ? a : undefined; } /* lo que ya escogió sigue escogido, también en otra prenda */ ir('tallas'); },
  talla1: v => { P.selDe = P.tipo; const x = P.tipo === 'nino' ? +v : v, li = LISTA(); if (P.sel.includes(x)) { if (P.sel.length > 1) P.sel = P.sel.filter(y => y !== x); else return decir(t('minTallas')); } else if (P.sel.length === 5) return decir(t('maxTallas')); else P.sel = li.filter(y => y === x || P.sel.includes(y)); (G.tallas ??= {})[P.tipo] = [...P.sel]; guardarG(); const y = scrollY; pantTallas(); scrollTo(0, y); },
  cuantasT: z => { const [v, d] = z.split(':'); (P.cuantas ??= {})[v] = Math.min(99, Math.max(0, (P.cuantas[v] ?? 1) + +d)); const y = scrollY; pantTallas(); scrollTo(0, y); }, verTotal: () => { P.total = true; const y = scrollY; pantTallas(); scrollTo(0, y); },
  grad: v => { P.grad = v; const y = scrollY; pantTallas(); scrollTo(0, y); },
  varHojas: () => { P.varias = [...P.sel]; ir('impresion'); }, varPliego: () => { const ts = porTallas(P.sel); mandar(enviar, () => pdfAncho({ ...P.r, piezas: juntarP(ts, true) }, datosVarias(ts, true)), nomVarias(ts) + '-' + limpia(t('grandeArch'))); },
  varDxf: () => { const ts = porTallas(P.sel); mandar(enviarDxf, () => dxf(ts, id => { const [a, n] = id.split('-'); return (X[a === 'trasero' && T.bajo ? 'q_atrasBajo' : 'q_' + a] || [a, a])[idioma() === 'es' ? 0 : 1].replace(/ \(.*/, '') + (n ? ' ' + n : ''); }, (X['p_' + P.prenda] || [])[idioma() === 'es' ? 0 : 1], rotulo(talla0()), desdeMia() ? P.nombre || claveMed().replace(/\//g, '-') : '', idioma() === 'es', new Date().toLocaleDateString('sv'), [P.enc ? `ENLARGED FOR SHRINKAGE: LENGTH ${P.enc[0]}%, WIDTH ${P.enc[1]}%` : '', P.aj && hay(P.aj) ? 'LINES EDITED BY HAND' : '', desdeMia() && P.fit ? 'CORRECTED AFTER FITTING' : ''].filter(Boolean)), nomVarias(ts)); },
  irProyector: () => { P.proy = { i: 0, regla: true, ap: innerWidth > innerHeight }; ir('proyector'); document.documentElement.requestFullscreen?.().catch(() => {}); }, proyFino: v => { G.proy.k = Math.max(0.4, Math.min(14, G.proy.k + v * 0.01)); $('.mando input').value = G.proy.k; proyRegla(); }, proyListo: () => { G.proy.ya = 1; guardarG(); P.proy.regla = false; proyector(); }, proyMedir: () => { P.proy.regla = true; proyector(); }, proyOtra: () => { P.proy.i++; P.proy.x = null; proyector(); }, proyGira: () => { G.proy.g = (G.proy.g + 90) % 360; P.proy.x = null; proyector(); }, proyEspejo: () => { P.proy.esp = !P.proy.esp; proyector(); },
  lupa: (v, b) => abrirHoja(`<div class="grande">${b.parentNode.querySelector('svg').outerHTML}</div>`),
  editar: () => { E = null; P.desde = P.pant; ir('editar'); }, edPieza: v => { E.id = v; E.asa = null; E.modo = E.uno = null; editar(); }, edMover: v => { const [i, d] = v.split(':').map(Number), z = [...valor()], a = P.aj; z[i] += d * (G.un === 'in' ? 3.175 : 5); if (ponerAsa(z, true)) { E.antes.push({ aj: a, cortes: P.cortes }); recalcular(); asegura(); trazarEd(); } },
  edModo: v => { E.modo = E.modo === v ? null : v; E.uno = null; trazarEd(); }, edQuitar: () => { E.antes.push(foto()); const { [E.asa]: _, ...q } = P.aj[E.id]; P.aj = { ...P.aj, [E.id]: q }; E.asa = null; recalcular(); trazarEd(); }, edUnir: () => { E.antes.push(foto()); P.cortes = P.cortes.filter(z => z.id !== E.id); recalcular(); trazarEd(); },
  edDeshacer: () => { if (!E.antes.length) return; Object.assign(P, E.antes.pop()); if (E.asa?.[0] === 'p' && !P.aj?.[E.id]?.[E.asa]) E.asa = null; E.uno = null; recalcular(); trazarEd(); }, edOriginal: () => { E.antes.push(foto()); if (E.asa?.[0] === 'p') E.asa = null; P.aj = undefined; recalcular(); trazarEd(); },
  edEmparejar: v => { const b = base0(), u = descuadres(b, P.aj).find(x => x.t === v), n = emparejar(b, P.aj, u, E.id); if (n === P.aj) return decir(t('noEmpareja')); E.antes.push(foto()); const p = u.b[0][0] in n && n[u.b[0][0]] !== P.aj[u.b[0][0]] ? u.b[0][0] : u.a[0][0]; const q0 = todo().piezas.find(x => x.id === p); P.aj = n; recalcular(); trazarEd(); const q1 = todo().piezas.find(x => x.id === p), lados = q0 && q1 ? [...new Set(q0.lados.map(l => l.n))].filter(x => x !== 'doblez' && x !== u.t).map(x => [x, Math.round(medida(q1, x)) - Math.round(medida(q0, x))]).filter(x => Math.abs(x[1]) >= 2) : []; decir(t('emparejado', { p: T.pieza(p), v: mmT(Math.abs(u.mm)) }) + (lados.length ? ' ' + t('emparejoMas', { l: lados.map(([x, d]) => `${lt(x)} ${d > 0 ? '+' : '−'}${mmT(Math.abs(d))}`).join(', ') }) : '')); }, tzTab: (v, b) => { P.tzTab = !P.tzTab; b.textContent = t(P.tzTab ? 'tzDib' : 'tzTabla'); }, tzVe: v => { const p = piezaTz(), n = trazaDe(p).total; P.tz.h[p.id] = Math.max(0, Math.min(n - 1, (P.tz.h[p.id] || 0) + +v)); recalcular(); if (P.tz.h[p.id] === n - 1 || (+v < 0 && P.tz.h[p.id] === n - 2)) reTraza(); else { $('#paso').innerHTML = pasoTraza(p); ajustaPaso(); } }, tzPieza: v => { P.tz = { h: {}, s: marcaDe(), ...P.tz, p: P.r.piezas.findIndex(x => x.id === v) }; recalcular(); reTraza(); $('#traza').scrollIntoView(); $('#traza .chips [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, tzTodo: () => { const d = app.querySelector('#traza ~ details'); if (d) d.open = true; $('#traza').nextElementSibling?.scrollIntoView({ behavior: 'smooth' }); }, irTrazo: () => ir('trazo'), pasos: () => { P.pasosDe = P.pant; ir('pasos'); },
  papel: v => { G.papel = v; guardarG(); if (P) { P.med = null; P.medir = false; recalcular(); if (P.pant === 'impresion') return impresion(); if (P.pant === 'prenda') refrescar(); } if (hoja.className) hojaAjustes(); },
  sinEscala: () => { delete G.esc[G.papel]; P.medir = false; P.med = null; guardarG(); recalcular(); impresion(); scrollTo(0, 0); decir(t('sinEscalaYa')); }, confLinea: v => { P.vio[v] = true; P.fmed(); }, aMedirPrueba: () => { cierraAviso(); P.paso = 2; P.med = null; impresion(); scrollTo(0, 0); }, usarMedida: () => { if (!P.vio.every(Boolean)) return decir(t('faltaLinea', { l: t('linea' + (P.vio.indexOf(false) + 1)) })); if (!escalaValida(escalaDe(...P.med, G.un))) return $('#res2').scrollIntoView({ block: 'center' }); cierraAviso(); fijarEscala(); impresion(); scrollTo(0, 0); }, medirOtra: () => { cierraAviso(); P.medir = true; P.paso = 1; P.med = null; impresion(); }, impPrueba: () => mandar(imprimir, () => pdfPrueba(G.papel, T, letras, G.un), limpia(t('hojaPrueba'))), envPrueba: () => mandar(enviar, () => pdfPrueba(G.papel, T, letras, G.un), limpia(t('hojaPrueba'))),
  impMolde: () => molde(imprimir), envMolde: () => { const E = papelEsc(), p = E && pctEsc(); if (!E || E.s.every(k => Math.abs(k - 1) < 0.004)) return molde(enviar); abrirHoja(`<h2>${t('dondeImp')}</h2>${[['envOtra', 'enOtra', t('enOtraSub')], ['envMia', 'enMia', t('enMiaSub', { p })]].map(([a, x, y]) => `<button class="opcion" data-a="${a}">${ic('impresora')}<span><b>${t(x)}</b><small>${y}</small></span></button>`).join('')}`); }, envOtra: () => { cerrarHoja(); molde(enviar, true); }, envMia: () => { cerrarHoja(); molde(enviar); }, pliego: () => mandar(enviar, () => pdfAncho(todoPapel(P.r, true), datosPdf(true)), archivo() + '-' + limpia(t('grandeArch'))),
  mide: k => { if (k === P.mide && k !== 'talla') { P.mk = k === 'estatura' ? null : k; ir('medidas'); return (k === 'estatura' ? $('#est') : app.querySelector(`[data-med=${k}]`))?.focus(); } /* tocar otra vez el número es querer escribirlo */ P.mide = k; document.querySelectorAll('.tomas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === k)); $('#cintaV').innerHTML = cintaDe(k); montarTira(); if (en3D()) { P.tocada = true; prob.solo(false); prob.frente(); prob.medida(k === 'estatura' || k === 'talla' ? null : k); } },
  lado: v => {
    const a = +v === 1; if (a === !!P.molde) return; P.molde = a; const y = scrollY, plan = a && en3D() && disponer(P.r, altoMesa());
    if (plan) { document.querySelectorAll('.lados button').forEach((b, i) => b.setAttribute('aria-pressed', i === 1)); prob.abrir(plan, () => { if (P?.pant === 'prenda' && P.molde) { const z = scrollY; prenda(); scrollTo(0, z); } }); return; }
    P.volver = !a; prenda(); scrollTo(0, y);
  }, tela: d => { P.foto = undefined; P.molde = false; P.colores = true; P.tela = { d, c: (P.tela || {}).c ?? DEFECTO[P.prenda][1] }; if (!P.id) guardarMolde(P.nombre); recalcular(); prenda(); }, color: c => { P.molde = false; P.tela = { ...telaDe(P), c: +c }; if (!P.id) guardarMolde(P.nombre); recalcular(); prenda(); },
  hecho: v => { const h = new Set(P.hechos || []); if (h.has(+v)) { h.delete(+v); P.hecha = undefined; } else h.add(+v); P.hechos = [...h]; recalcular(); const y = scrollY; pintar(); scrollTo(0, y); },
  terminar: () => { P.hechos = pasosDe().map(z => z.i); P.hecha = Date.now(); if (!P.id) guardarMolde(P.nombre); recalcular(); hojaFin(); }, aCasa: () => { cerrarHoja(); P = null; pintar(); scrollTo(0, 0); decir(t('guardado')); },
  costura: () => abrirHoja(`<h2>${t('costura')}</h2><p>${t('costuraAyuda')}</p>${chips('costuraEs', COSTURAS.map(String), String(G.costura), x => +x ? med(+x / 10) : t('sinCostura'))}`), anchoTela: () => abrirHoja(`<h2>${t('anchoTela')}</h2><p>${t('anchoAyuda')}</p>${chips('anchoEs', ANCHOS.map(String), String(G.ancho), x => anchoTxt(+x))}`), anchoEs: v => { G.ancho = +v; guardarG(); recalcular(); cerrarHoja(); pintar(); },
  arrListo: () => { const g = guardado(), a = g?.antes && JSON.parse(g.antes); if (a && huella({ ...a, fit: null }) === huella({ ...g, fit: null })) { delete g.antes; guardarG(); P.abierto = JSON.stringify(g); P.firme = true; } /* pidió sacar el molde corregido: ya decidió, no se le pregunta otra vez */ history.back(); },
  comoAntes: () => { const g = guardado(), a = JSON.parse(g.antes); delete a.antes; const pant = P.pant; G.moldes = G.moldes.map(x => x === g ? a : x); guardarG(); P = { medidas: [], ...JSON.parse(JSON.stringify(a)), pant, abierto: JSON.stringify(a), firme: true }; P.m = completas(P); E = null; G.ult = { tipo: P.tipo, v: P.v, ya: 1 }; recalcular(); pintar(); decir(t('yaComoAntes')); }, deOtra: () => abrirHoja(`<h2>${t('nombre')}</h2><input id="nom" maxlength="60" autocomplete="off" aria-label="${t('nombre')}"><p class="nm aviso" id="nomMal"></p><button class="pri" data-a="deOtraYa">${t('guardar')}</button>`, () => { $('#nom').onkeydown = e => { if (e.key === 'Enter') acc.deOtraYa(); }; }), deOtraYa: () => { let n = comoYa($('#nom').value.trim()); if (!n) return malNombre(t('ponNombre')); if (personas().some(x => x.nombre === n)) return malNombre(t('yaHay', { n })); cerrarHoja(); guardado().nombre = P.nombre = ''; acc.aparte(); guardarMolde(n); P.firme = false; pintar(); decir(t('guardado')); }, aparte: () => { const g = guardado(), a = JSON.parse(g.antes); delete a.antes; const n = JSON.parse(JSON.stringify(g)); delete n.antes; n.id = Date.now().toString(36); for (const k of ['hechos', 'hecha', 'tz', 'fotoFin']) { delete n[k]; delete P[k]; } G.moldes = [n, ...G.moldes.map(x => x === g ? a : x)]; P.id = n.id; delete P.abierto; P.firme = false; P.copiando = true; /* la copia se está haciendo: moverla no es cambiar algo guardado */ const y = scrollY; if (guardarG()) decir(t('guardado')); pintar(); scrollTo(0, y); }, dejarAsi: () => { const g = guardado(); delete g.antes; guardarG(); P.abierto = JSON.stringify(g); P.firme = true; const y = scrollY; pintar(); scrollTo(0, y); }, otraPersona: () => { guardarNombre(true); }, mismaPersona: () => { guardarNombre(false); },
  costuraEs: v => { G.costura = +v; guardarG(); recalcular(); cerrarHoja(); pintar(); }, idiomaYa: v => { G.idioma = v; poner(v); guardarG(); pintar(); }, idioma: v => { G.idioma = v; poner(v); guardarG(); pintar(); hojaAjustes(); }, unidad: v => { G.un = v; if (P) P.med = null; guardarG(); pintar(); hojaAjustes(); },
};
document.addEventListener('click', e => {
  const ahora = Date.now(), rebote = ahora < tSordo && Math.hypot(e.clientX - uX, e.clientY - uY) < 25 && e.detail > 0; uX = e.clientX; uY = e.clientY; if (rebote) return; /* tocó dos veces el mismo lugar y la pantalla ya cambió */ const b = e.target.closest('[data-a]'); if (saltar && Date.now() < tSordo) return; /* al salir de la bienvenida, el historial todavía está regresando */ if (!b || b.disabled || (e.detail > 1 && (Date.now() - tIr < 600 || /^(env|imp|var|copiaG)/.test(b.dataset.a)))) return; /* el segundo toque de un doble toque no cae en la pantalla siguiente ni saca dos archivos */ const [a, k] = b.dataset.a.split(':');
  if (a === 'op') { const v = b.dataset.v, antes = medidasIniciales(P.prenda, P.tipo, P.v, P.o), vOp = P.o[k]; if (vOp === v) return; P.o[k] = v; const nue = medidasIniciales(P.prenda, P.tipo, P.v, P.o); const perdidas = [], era = P.deOp ??= {}, vieja = vOp; for (const x of ['largo', 'manga']) if (antes[x] !== nue[x]) { const mia = P.medidas.includes(x), vuelve = era[`${x}:${k}:${v}`]; if (mia) era[`${x}:${k}:${vieja}`] = P.m[x]; if (vuelve) { P.m[x] = vuelve; if (!mia) P.medidas.push(x); continue; } /* lo que midió para esta forma sigue ahí al volver a ella */ if (mia && Math.abs(P.m[x] - nue[x]) <= Math.abs(P.m[x] - antes[x])) continue; /* lo medido ya sirve para esta opción */ if (mia) perdidas.push(`${t(x)} ${med(nue[x])}`); P.m[x] = nue[x]; P.medidas = P.medidas.filter(q => q !== x); } (G.op ??= {})[P.prenda] = { ...P.o }; guardarG(); completar(); recalcular(); const y = scrollY; prenda(); scrollTo(0, y); if (perdidas.length) decir(t('volvioTipica', { m: perdidas.join(', ') })); return; }
  if (a !== 'deshacer' && !$('#aviso button')) $('#aviso').className = ''; // un aviso viejo no se queda sobre lo nuevo
  const y = scrollY; acc[a](b.dataset.v, b); if (['tipo', 'talla', 'persona', 'tela', 'color', 'lado'].includes(a)) scrollTo(0, y);
});
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; // la app sabe dónde iba cada pantalla
addEventListener('popstate', atras);
// Dos pestañas abiertas en la web: se toma lo que guardó la otra, sin perder el molde que está abierto aquí
addEventListener('storage', e => { if (e.key !== CLAVE || !e.newValue) return; try { const L = JSON.parse(e.newValue).moldes, mio = guardado(); if (!Array.isArray(L)) return; G.moldes = mio && !L.some(x => x.id === mio.id) ? [mio, ...L] : L; if (!P && intro < 0) pintar(); } catch { /* la otra pestaña quedó a medias */ } });
// Al bajar a escoger mangas, escote o tela, la prenda se queda arriba en chiquito: así se ve lo que cambia
const achica = () => { const e = $('.tablero'); if (e && P?.pant === 'prenda') { if (!e.classList.contains('chico')) e.style.setProperty('--alto', e.offsetHeight + 'px'); e.classList.toggle('chico', e.getBoundingClientRect().bottom < Math.min(210, e.offsetHeight * 0.62)); } }; addEventListener('scroll', achica, { passive: true });
pintar(); if (roto) setTimeout(() => abrirHoja(`<h2>${t('rotoT')}</h2><p>${t('rotoB')}</p><button class="pri" data-a="cerrar">${t('listo')}</button>`), 300);
if ('serviceWorker' in navigator && location.protocol === 'https:' && !globalThis.Capacitor) navigator.serviceWorker.register('sw.js').catch(() => {});
