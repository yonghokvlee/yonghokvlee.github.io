import './antes.js';
import { ARCO, GLOBO, enMarcha, carretesDe, golpes, tope, valores, camino, ANCHO, ALTO, PASO, HOLGURA, FRENO, curva, preparar, reposo, ocupados, puedeJalar, salidos, FRENO_GATO, traba, listo, estudiar, pista } from './nucleo.js';
import { CAMPANA, DIARIOS } from './niveles.js';
import { TONOS, tono, palido, GROSOR, mezclilla, hebra, encima, boton, alfiler, gata, carrete, pespunte, remache, encaje, motivos, lazo, pinza, ovillo, corteAqui, tijeras } from './pintura.js';
import { pintarPrenda, enLasAgujas, piezaDe } from './prendas.js';
import { cargar, cargarMapa, dibujo } from './lana.js';
import { CAPS, capDe, capNum, prendaDe, recuerdoDe, DIBUJOS, cosasDe, cosaDe, postalDe, pintarPostal, DE_PORTADA, color, recorte, recorteCrudo, tejido, pintarLugar, nudoDe as pieDe } from './mundo.js';
import { ocultosDe, doradoDe, tapado, LLENO, PARCHES, regaloNum, pintarParche, pintarCaja, VECINOS } from './sorpresas.js';
import { GUIA, dibujarGuia } from './guia.js';
import { gataVestida, poner, quitar } from './vestida.js';
import { ICONOS } from './iconos.js';
import { T } from './i18n.js';
import * as S from './sonido.js';

let g = document.getElementById('tela').getContext('2d', { alpha: false }); // cambia un momento al armar capas
const tela = g.canvas, capa = document.getElementById('capa');
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Lo guardado ---------- */
const CLAVE = 'hebra1';
const VACIO = { niv: 0, limpios: {}, dias: {}, sonido: true, musica: true, vibra: true, pend: null, locaMax: 0, loca: false, lang: null, vistos: {}, curso: null, puesta: {}, estilo: 'alegre', regalo: 0, parches: {}, accs: [], diarias: [], mapaNiv: 0, finCap: null, seguidos: 0, seguidosMax: 0 };
let D; try { D = { ...VACIO, ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch { D = { ...VACIO }; }
// El primer moño cambió de rojo a morado: también el de quien ya lo tenía.
for (const p of [...D.accs, D.puesta.mono, D.pend]) if (p?.id === 'mono' && p.c?.[0] === 0) p.c = [7, 1];
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(D)); } catch { /* sin espacio */ } };
const idiomaTel = () => { const l = (navigator.language || 'es').slice(0, 2); return T[l] ? l : 'es'; };
if (typeof D.pend === 'string') D.pend = null;
if (D.curso && D.curso.v !== 5) D.curso = null; // los nudos cambiaron
if (D.curso && D.curso.dia != null) { D.cursoDia = D.curso; D.curso = null; }
let lang = D.lang || idiomaTel();
const t = (k, o = {}) => Object.entries(o).reduce((s, [a, b]) => s.split(`{${a}}`).join(b), T[lang][k]);
const vibra = (p) => { if (D.vibra && navigator.vibrate) navigator.vibrate(p); };
S.sonar(D.sonido); S.musica(D.musica);

const CAP = window.Capacitor?.isNativePlatform?.() ? window.Capacitor : null;

/* ---------- Fechas del encargo diario ---------- */
const hoyClave = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const numDia = (d = new Date()) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5);
/** El vecino que visita hoy: llegan en orden, uno por día jugado. Faltar un día no pierde a nadie. */
const hechoHoy = () => !!D.dias[hoyClave()], visitas = () => Object.keys(D.dias).length;
const vecino = (n = visitas() - (hechoHoy() ? 1 : 0)) => VECINOS[n % VECINOS.length];
const imagen = (n) => window.IMAGENES?.[n] || `img/${n}.webp`;
/** Los vecinos empiezan a visitar cuando ya se entendió el juego. */
const VISITA = 7;
const minus = (s) => s.replace(/^(El|La|The) /, (a) => a.toLowerCase()), vec = (id, k = 0) => T[lang].vec[id][k];

/* ---------- Medidas ---------- */
let W, H, dpr, esc, ox, oy, cy, // cy: mitad de la mesa
   yMuelle, hMuelle, fondo;
let sa = 0, sb = 0, lento = !!D.lento, tardes = 0, cuadros = 0;
function medir() {
  const css = getComputedStyle(document.documentElement); const m = document.createElement('div'); m.style.cssText = 'position:fixed;top:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)'; document.body.append(m);
  sa = parseFloat(getComputedStyle(m).paddingTop) || 0; sb = parseFloat(getComputedStyle(m).paddingBottom) || 0; m.remove(); void css;
  W = innerWidth; H = innerHeight; document.documentElement.classList.toggle('bajita', H < 440); dpr = Math.min(lento ? 1.25 : 2, devicePixelRatio || 1);
  // Cambiar el tamaño borra el lienzo a negro: solo si de verdad cambió.
  const an = Math.floor(W * dpr), al = Math.floor(H * dpr); if (tela.width !== an || tela.height !== al) { tela.width = an; tela.height = al; }
  hMuelle = Math.max(104, Math.min(140, H * 0.155)) + sb; yMuelle = H - hMuelle;
  const arriba = mesaY(), libre = yMuelle - arriba - 8;
  // El enredo se acerca hasta llenar la mesa, aunque tenga pocos hilos.
  let x0 = 0, y0 = 0, x1 = ANCHO, y1 = ALTO; if (J) { x0 = y0 = 1e9; x1 = y1 = -1e9; for (const h of J.n.hilos) for (const [x, y] of h.pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } x0 -= 20; x1 += 20; y0 -= 22; y1 += 20; const p0 = J.n.globos.length ? reposo(J.n, []) : 0; for (const i of J.n.globos) y0 = Math.min(y0, punto(J.n.hilos[i], p0[i])[1] - 58); }
  esc = Math.min((W - 6) / (x1 - x0), libre / (y1 - y0), 1.6); ox = W / 2 - ((x0 + x1) / 2) * esc; cy = arriba + libre / 2; oy = cy - ((y0 + y1) / 2) * esc;
  const lugar = J && J.idx !== null ? capDe(J.idx) : null, tile = mezclilla(256, (lugar || CAPS[0]).tela); fondo = document.createElement('canvas'); fondo.width = tela.width; fondo.height = tela.height;
  const f = fondo.getContext('2d'); f.fillStyle = f.createPattern(tile, 'repeat'); f.scale(dpr / 2, dpr / 2); f.fillRect(0, 0, W * 2, H * 2); f.setTransform(dpr, 0, 0, dpr, 0, 0);
  motivos(f, W, H, J ? 'rgba(255,255,255,.24)' : undefined);
  const luz = f.createRadialGradient(W * 0.4, H * 0.42, 0, W * 0.4, H * 0.42, Math.max(W, H) * 0.75); luz.addColorStop(0, 'rgba(255,255,255,.45)'); luz.addColorStop(0.5, 'rgba(255,255,255,.1)'); luz.addColorStop(1, 'rgba(255,255,255,0)');
  f.fillStyle = luz; f.fillRect(0, 0, W, H); const baja = f.createLinearGradient(0, H * 0.35, 0, H); baja.addColorStop(0, 'rgba(255,214,230,0)'); baja.addColorStop(1, 'rgba(255,214,230,.3)'); f.fillStyle = baja; f.fillRect(0, 0, W, H);
  sucio = true;
}
/** Donde empieza la mesa: debajo de la prenda y del renglón de la meta. */
const mesaY = () => sa + 52 + prendaT() + (H < 680 ? 34 : 44);
const prendaT = () => (innerHeight < 680 ? Math.max(96, innerHeight * 0.19) : Math.min(innerWidth * 0.6, innerHeight * 0.27, 300));

/* ---------- Partida ---------- */
let J = null, escena = 'inicio', sucio = true, ultimo = 0;
const PALETAS = [[5, 1, 0, 2, 3, 6, 4, 7], [0, 2, 5, 1, 7, 3, 4, 6], [1, 4, 3, 5, 2, 0, 7, 6], [6, 5, 2, 7, 1, 3, 0, 4], [3, 2, 0, 1, 5, 4, 6, 7], [2, 0, 1, 5, 3, 7, 6, 4], [4, 3, 1, 2, 5, 0, 7, 6], [7, 1, 3, 2, 0, 5, 6, 4]];
const paletaDe = (i) => PALETAS[(i * 3 + Math.floor(i / 8)) % 8];

/** Tres agujas por nivel desde el segundo capítulo. Cada mal jalón quiebra una; sin agujas, el enredo vuelve a empezar. */
const AGUJAS = 3, conAgujas = () => !J.loca && (J.idx === null ? J.dia < 1000 : J.idx >= 6);
let naceN = 0;
function nuevo(nivel, { idx = null, dia = null, jalados = [], fallos = 0, limpio = true, entrada = true, loca = null, ocu = null } = {}) {
  const n = preparar(nivel), est = estudiar(n), pide = loca ? 0 : nivel.m || Math.min(4, tope(n, est)); jalados = [...jalados];
  while (pide && jalados.length && Math.max(0, ...golpes(n, jalados)) < pide && !camino(n, est, jalados, pide)) jalados.pop();
  const sem = loca ? 700 + loca.tableros * 7 : idx ?? dia + 400, pal = paletaDe(sem);
  const pos = reposo(n, jalados);
  J = { n, idx, dia, loca, van: enMarcha(n, jalados), gata: nivel.g ? { t: 0, ida: salidos(n, reposo(n, jalados)) >= nivel.g[2] ? 9 : 0 } : null, est, jal: jalados, pos, vis: [...pos], vel: n.hilos.map(() => 0), pal, prenda: prendaDe(sem), ranuras: Array(carretesDe(n, pos)).fill(null), limpio, golpes: 0, fallos,
    marcas: {}, tiron: {}, pelusas: [], combo: null, corre: {}, vuelos: [], cosido: {}, chispas: [], textos: [], cadena: 0, mejorCadena: 0, fin: 0, entrada: entrada && !quieto ? 0 : null, puntos: n.hilos.map((h) => h.pts), giro: {}, brillo: {}, sugerido: null, toques: 0, atascos: 0 };
  J.nace = ++naceN; J.meta = pide; J.vale = {}; J.sube = {}; valorar(); J.mejorCadena = Math.max(0, ...golpes(n, jalados)); J.deGolpe = {}; J.logro = J.mejorCadena >= J.meta ? 1 : 0; J.hecho = !!J.logro;
  J.oculto = {}; if (idx !== null) for (const i of ocultosDe(n, idx)) if (!jalados.includes(i) && tapado(n, i, pos) && (!ocu || ocu.includes(i))) J.oculto[i] = true;
  J.cortes = n.tijera ? sitios(n, [n.tijera[1]])[0] : null;
  J.oro = idx !== null && !jalados.length ? doradoDe(n, idx, J.est) : null;
  S.ambiente(D.estilo, ambienteDe(idx !== null ? idx : D.niv));
  for (const c of n.colores) J.cosido[c] = listo(n, pos, c) ? 1 : 0;
  const oc = ocupados(n, J.jal, pos); oc.forEach((c, i) => { J.ranuras[i] = c; });
  if (J.entrada !== null) J.vis = n.hilos.map((h) => (pos[h.id] ? pos[h.id] : h.largo));
  paso = null; escena = 'juego'; clearTimeout(avisoT); capa.innerHTML = ''; medir(); pintarHud(); sucio = true;  if (J.entrada === null && !loca) alEntrar();
}
const C = (c) => (c < 8 ? J.pal[c] : c);
const CH = (h) => (J.oculto[h.id] ? 8 : C(h.color)); // 8: color todavía escondido
function ambienteDe(i) { const c = capDe(i); return { id: c.id, ...c.mus }; }
function destaparColor(i) { delete J.oculto[i]; J.brillo[i] = 1; S.dorado(); vibra(14); const h = J.n.hilos[i], p = punto(h, J.vis[i]); J.chispas.push({ x: p[0], y: p[1], c: C(h.color), t: 0 }); }
const guion = () => J && J.idx === 0; // el primero se juega de la mano

function xRanura(i, k = J.ranuras.length) { return W / 2 + (i - (k - 1) / 2) * Math.min(92, (W - (J.loca ? 40 : 170)) / k); }
const yCarrete = () => yMuelle + (hMuelle - sb) / 2 + 3;
const hCarrete = () => Math.min(74, (hMuelle - sb) * 0.62, ((W - (J?.loca ? 40 : 170)) / (J?.ranuras.length || 3)) * 1.3);

/** El número que lleva cada punta: cuántos hilos saldrían si se jala ahora. */
function valorar() { J.mas = 0; const v = J.loca ? {} : valores(J.n, J.est, J.jal); for (const k in v) if (v[k] > 1 && v[k] > (J.vale[k] || 1)) J.sube[k] = 0; J.vale = v; const m = Math.max(1, ...Object.values(v)); { const k = Object.keys(v).find((q) => v[q] === m), b = m > 1 && k !== undefined ? reposo(J.n, [...J.jal, +k]) : null; J.listos = b ? J.n.hilos.filter((h) => b[h.id] >= h.largo && J.pos[h.id] < h.largo).map((h) => h.id) : []; } if (J.toques && m > (J.maxVale || 1)) S.carga(m); J.maxVale = m; if (conRegalo() && m >= J.meta) { J.mas = m > J.meta ? 2 : camino(J.n, J.est, J.jal, J.meta + 1) ? 1 : 0; if (J.mas === 1 && J.jal.length && !D.vistos.mas) { D.vistos.mas = 1; guardar(); avisar(t('rMas'), 6500); } } S.tension(J.meta && !J.hecho && m > 1 ? Math.min(1, m / J.meta) : 0); }
/** En los niveles donde cabe uno más que la meta, juntarlo llena más rápido el regalo. Es opcional. */
const conRegalo = () => J.idx !== null && J.idx > 10 && J.idx === D.niv && J.n.nivel.b > J.meta && !J.hecho;
/** En los niveles 2 a 8 una estrella marca desde el principio el hilo que va de último: así se aprende a juntar antes de soltar. En el 9 y el 10 solo sale después de equivocarse. */
const guiaEst = () => !!J && J.idx !== null && J.idx > 0 && J.idx < (J.malas || (J.jal.length && (J.maxVale > 1 || quedan() <= 1)) ? 10 : 8) && !J.hecho && !J.fin;
/** ¿Todavía se puede juntar la meta dejando ese hilo de último? Son seis hilos a lo más: se prueban todos los órdenes. */
const alcanza = (u) => { const vio = new Set(), f = (j) => { const k = [...j].sort((a, b) => a - b).join(); if (vio.has(k)) return false; vio.add(k); if (j.includes(u)) return false; if (valores(J.n, J.est, j)[u] >= J.meta) return true; return J.n.hilos.some((h) => h.id !== u && !j.includes(h.id) && puedeJalar(J.n, j, h.id) && f([...j, h.id])); }; return f(J.jal); };
/** Cuántos jalones faltan antes del que suelta todo. */
const quedan = () => { const k = J.jal.join(); if (J.quedK !== k && !J.perdida) { const c = camino(J.n, J.est, J.jal, J.meta); const q = c ? c.length - 1 : 0; J.quedK = k; J.qued = J.quedN < J.jal.length && J.quedN > 0 ? Math.min(q, J.qued) : q; J.quedN = J.jal.length; } /* por un camino más largo la cuenta se queda, no sube */ return J.qued || 0; };
/** Botones llenos: lo andado del camino, aunque haya que jalar más hilos que los que salen al final. */
const llenos = () => { const T = J.total = J.total || Math.max(1, (camino(J.n, J.est, [], J.meta)?.length || 2) - 1); return Math.max(0, Math.min(J.meta - 1, Math.ceil(((T - quedan()) / T) * (J.meta - 1)))); };
const estrellaDe = () => { if (!guiaEst()) return null; const k = J.jal.join(); if (J.estK !== k && !J.perdida) { J.estK = k; if (J.est1 === undefined || J.est1 === null || !alcanza(J.est1)) { const c = camino(J.n, J.est, J.jal, J.meta); J.est1 = c?.length ? c[c.length - 1] : null; } } return J.est1 ?? null; };
/** ¿Ese jalón deja el nivel sin salida? */
const pierde = (i) => { const j = [...J.jal, i], n = J.n; if (J.hecho) return pista(n, J.est, j) === null && !reposo(n, j).every((v, k) => v >= n.hilos[k].largo); return J.meta > 0 && (J.vale[i] || 0) < J.meta && !camino(n, J.est, j, J.meta); };
function jalar(i, solo = false) {
  const { n } = J;
  if (J.fin || J.perdida || J.van.includes(i)) return;
  // Con la pista a la vista, el de la estrella todavía no se deja jalar: seguirla nunca cuesta una aguja.
  if (!solo && J.sugerido !== null && J.llega && J.plan.length > 1 && i === J.plan[J.plan.length - 1]) { avisar(t('guardaEst'), 4200); S.nones(); vibra([20, 30, 20]); if (!quieto) J.tiron[i] = 0; sucio = true; return; }
  if (!solo && (i === estrellaDe() || (i === J.falla?.ultimo && !J.hecho && pierde(i))) && !(J.vale[i] >= J.meta)) { S.nones(); vibra([20, 30, 20]); if (!quieto) J.tiron[i] = 0; J.brillo[i] = 1.2; const c = camino(n, J.est, J.jal, J.meta), q = c && c[0] !== i ? c[0] : n.hilos.find((h) => h.id !== i && !J.van.includes(h.id) && puedeJalar(n, J.jal, h.id) && !pierde(h.id))?.id; J.falla = { mal: null, van: q !== undefined ? [q] : [], t: 0, bajo: [], de: performance.now() }; avisar(t('guarda'), 3600); sucio = true; return; }
  if (!puedeJalar(n, J.jal, i)) {
    S.nones(); vibra([20, 40, 20]); J.tiembla = 1; avisar(t(ocupados(n, J.jal, J.pos).length < carretesDe(n, J.pos) ? 'lleno2' : 'lleno'), 6500); { const oc = ocupados(n, J.jal, J.pos); for (const h of n.hilos) if (oc.includes(h.color) && !J.van.includes(h.id)) J.brillo[h.id] = 1.2; const van = n.hilos.filter((h) => oc.includes(h.color) && !J.van.includes(h.id) && puedeJalar(n, J.jal, h.id)).map((h) => h.id), bien = van.filter((k) => !pierde(k)); J.falla = { mal: null, van: bien.length ? bien : van, t: 0, bajo: [], de: 0 }; } sucio = true; return;
  }
  // En los dos primeros niveles, y con la meta ya lograda, un mal jalón solo se siente: el hilo no cede.
  const mal = !solo && pierde(i); if (mal && (J.hecho || (J.idx !== null && J.idx < 2))) { S.nones(); vibra([20, 30, 20]); if (!quieto) J.tiron[i] = 0; J.brillo[i] = 1.2; if (!J.hecho) avisar(t(J.idx ? 'guarda' : 'guarda1'), 3600); sucio = true; return; }
  const estVista = solo || mal ? undefined : J.falla?.ultimo ?? (J.sugerido !== null && J.llega ? J.plan[J.plan.length - 1] : undefined);
  if (!solo) { J.remateT = 0; J.falla = null; } J.antes = null;
  const faltaban = !solo && !mal && J.meta && !J.hecho && J.jal.length ? quedan() : 0, estAntes = estrellaDe();
  const conPista = !solo && !mal && J.sugerido !== null && J.sugerido !== i;
  const seguia = J.sugerido === i ? J.plan?.length || 0 : 0; J.sugerido = null; J.toques++; J.quieta = 0; J.cadena = 0; const gana = J.vale[i] >= J.meta, antesP = J.pos; J.jal.push(i); J.van = enMarcha(n, J.jal); J.pos = reposo(n, J.jal); if (!solo && J.meta && gana) { J.maxGolpe = J.vale[i]; J.hecho = true; S.estallar(); if (!quieto) J.golpeT = 0; } if (!solo) { const g = { k: 0 }; for (const h of n.hilos) if (J.pos[h.id] >= h.largo && antesP[h.id] < h.largo) J.deGolpe[h.id] = g; } valorar(); S.toque(); vibra(8);
  const desvio = faltaban && !J.hecho && quedan() >= faltaban; if (desvio) J.desvios = (J.desvios || 0) + 1; // no acerca: la cuenta se queda igual y se dice por qué
  if (mal) J.perdida = 0.001; // corre, se ve que no juntó, y se regresa solo
  if (!lento && !quieto) for (const [a, , b] of n.nivel.x) if (a !== b && (a === i || b === i)) { const o = a === i ? b : a; if (J.vis[o] < n.hilos[o].largo && !J.corre[o]) J.tiron[o] = 0; } // los que se cruzan sienten el jalón
  J.rebobina = false; if (!guion()) quitarAviso();
  // Ya jaló dos y la cuenta no sube: se explica por qué, un par de veces.
  if (!mal && !solo && !J.loca && !J.hecho && J.idx > 5 && (D.vistos.suma || 0) < 2 && J.sugerido === null && !seguia && J.maxVale < 2 && J.jal.length > 1) { D.vistos.suma = (D.vistos.suma || 0) + 1; avisar(t('suma', { n: J.meta }), 6500); const v = camino(n, J.est, J.jal, J.meta); if (v && v.length > 1) J.falla = { mal: null, van: [], ultimo: v[v.length - 1], t: 0, bajo: [], de: 0 }; } guardarCurso(); pintarHud(); sucio = true;
  if (!mal && !solo && !J.hecho && estAntes !== null && estrellaDe() !== null && estrellaDe() !== estAntes && !$('.aviso')) avisar(t('estPasa'), 3600);
  // La estrella que ya se vio se queda hasta el final; si por este camino ya no se puede, pasa a otro hilo.
  if (estVista !== undefined && estVista !== i && !J.hecho && J.meta && !guiaEst() && J.sugerido === null) { const v = alcanza(estVista) ? [estVista] : camino(n, J.est, J.jal, J.meta); if (v) { const u = v[v.length - 1]; J.falla = { mal: null, van: [], ultimo: u, t: 0, bajo: [], de: 0 }; if (u !== estVista && !$('.aviso')) avisar(t('estPasa'), 3600); } guardarCurso(); }
  if (desvio && J.desvios < 3 && J.sugerido === null && !$('.aviso')) avisar(t('desvio'), 5200);
  // La primera vez que sale el número de la punta, se dice qué es.
  if (!mal && !solo && !J.hecho && J.idx > 7 && conNumeros() && !guiaEst() && J.maxVale > 1 && !D.vistos.equis) { D.vistos.equis = 1; guardar(); avisar(t('equis', { k: J.maxVale, n: J.meta }), 6500); }
  if (conPista && !J.hecho && !J.pos.every((v, k) => v >= n.hilos[k].largo)) { J.paso = 0; mostrarPista(true); } // se salió del orden: los números se rehacen, no desaparecen
  if (seguia > 1 && !J.pos.every((v, k) => v >= n.hilos[k].largo)) { const queda = J.plan.slice(1); J.paso = (J.paso || 0) + 1; mostrarPista(true); if (J.plan) { const m = J.llega ? J.plan.length : queda.length; J.plan = J.plan.slice(0, m); J.sit = J.sit.slice(0, m); } }
}
function guardarCurso() { if (J.loca) return; if (J.dia === null && J.idx !== D.niv) return; D[J.dia !== null ? 'cursoDia' : 'curso'] = J.fin ? null : { v: 5, idx: J.idx, dia: J.dia, jal: J.jal, limpio: J.limpio, fallos: J.fallos, antes: J.antes || undefined, est: J.falla?.ultimo !== undefined || (J.sugerido !== null && J.llega) || undefined, ocu: Object.keys(J.oculto).map(Number) }; guardar(); }

function regresar(jal) {
  if (J.oro !== null && !jal.includes(J.oro)) J.oroRoto = J.oroOk = false; // deshacer da otra oportunidad
  J.antes = null; J.falla = null; J.jal = jal; J.van = enMarcha(J.n, jal); J.pos = reposo(J.n, jal); if (J.gata) J.gata.ida = salidos(J.n, J.pos) >= J.n.gato[2] ? 9 : 0; J.mejorCadena = Math.max(0, ...golpes(J.n, jal)); J.logro = J.mejorCadena >= J.meta ? 1 : 0; J.hecho = !!J.logro; J.perdida = 0; for (const k in J.deGolpe) if (J.pos[k] < J.n.hilos[k].largo) delete J.deGolpe[k]; J.combo = null; valorar(); J.limpio = false; J.rebobina = true; J.sugerido = null; J.plan = null; J.marcas = {}; J.corre = {}; J.brillo = {}; 
  for (const c of J.n.colores) if (!listo(J.n, J.pos, c)) J.cosido[c] = 0;
  J.vuelos = J.vuelos.filter((v) => listo(J.n, J.pos, v.c));
  const oc = ocupados(J.n, jal, J.pos);
  J.ranuras = J.ranuras.map((c) => (oc.includes(c) ? c : null)).sort((a, b) => (a === null) - (b === null)); J.ranuras.length = Math.min(J.ranuras.length, carretesDe(J.n, J.pos)); while (J.ranuras.length < carretesDe(J.n, J.pos)) J.ranuras.push(null); for (const c of oc) if (!J.ranuras.includes(c)) J.ranuras[J.ranuras.indexOf(null)] = c;
  S.toque(); guardarCurso(); quitarAviso(); pintarHud(); sucio = true;
}
const deshacer = () => { if (!J || J.fin || J.perdida) return; const con = J.sugerido !== null; if (J.antes) regresar(J.antes); else if (J.jal.length) regresar(J.jal.slice(0, -1)); if (con && J.meta && !J.hecho) { J.paso = Math.max(0, (J.paso || 0) - 1); mostrarPista(true); } };
const hayMovimiento = () => Object.values(J.corre).some(Boolean) || J.vuelos.length > 0;
/** La aguja que se acaba de quebrar salta. */
function quebrar(k) { if (quieto) return; const l = [...capa.querySelectorAll('.agujas i')]; for (const e of k > 1 ? l : l.filter((x) => x.className).slice(-1)) e.animate([{ transform: 'none' }, { transform: 'translateY(-9px) rotate(24deg) scale(1.5)' }, { transform: 'none' }], 480); }
/** El jalón que echaba a perder la meta se devuelve solo. */
function devolver() {
  const n = J.n, i = J.jal.at(-1), solos = golpes(n, J.jal).at(-1), sin = !J.est.ver(J.est.mascara(J.jal)).gana, c = T[lang].col[C(n.hilos[i].color)];
  // El mismo hilo no quiebra dos agujas, y la primera vez que faltan carretes solo se explica.
  const primera = conAgujas() && !J.malas; // el primer error de cada nivel solo avisa
  const clave = i, gratis = primera || J.errores?.has(clave) || (sin && !D.vistos.car); (J.errores = J.errores || new Set()).add(clave); if (sin) D.vistos.car = 1;
  const cuenta = conAgujas() && !gratis; if (cuenta) J.fallos++;
  if (cuenta && J.fallos >= AGUJAS) { J.fallos = 0; J.errores = null; regresar([]); S.nones(); vibra([60, 60, 60]); J.tiembla = 1; avisar(t('sinAgujas'), 4200); quebrar(AGUJAS); return; }
  regresar(J.jal.slice(0, -1)); S.nones(); vibra([30, 50, 30]);
  // Brilla lo que faltaba jalar debajo de ese hilo, y no el hilo equivocado.
  const debajo = solos ? [...new Set(n.nivel.x.filter((x) => x[0] === i && x[2] !== i).map((x) => x[2]))].filter((k) => !J.van.includes(k) && puedeJalar(n, J.jal, k) && !pierde(k)).slice(0, 1) : []; if (debajo.length) for (const k of debajo) J.brillo[k] = 3.2; else { const v = camino(n, J.est, J.jal, J.meta); if (v) debajo.push(v[0]); } if (!debajo.length) J.brillo[i] = 1.6; const bajo = solos ? n.nivel.x.filter((x) => x[0] === i && x[2] !== i && debajo.includes(x[2])) : []; J.falla = { mal: i, van: debajo, t: 0, bajo, de: performance.now() };
  // Si en los primeros niveles se traba dos veces, la pista se ofrece sola.
  if ((J.malas = (J.malas || 0) + 1) > 1 && J.idx !== null && J.idx < 10) { J.ofrecida = true; setTimeout(() => $('#pis')?.parentElement.classList.add('late'), 60); }
  if (cuenta) { const p = punto(n.hilos[i], J.vis[i]); J.textos.push({ x: Math.max(70, Math.min(ANCHO - 70, p[0])), y: p[1], t: 0, s: t('menosAguja') }); }
  avisar(t(sin ? (n.par[i] !== undefined ? 'pierdeMono' : 'pierdeCar') : debajo.length && solos > 1 && solos < J.meta ? 'pierdeFalta' : debajo.length && solos === 1 ? 'pierdeUno' : debajo.length ? 'pierdeBajo' : solos ? 'pierdeSolo' : 'perdida', { n: J.meta, k: solos, c }) + (primera ? ` <b>${t('agu1')}</b>` : cuenta && J.fallos === AGUJAS - 1 ? ` <b>${t('ultimaAguja')}</b>` : cuenta ? ` <b>${t('quedanAg', { n: AGUJAS - J.fallos })}</b>` : '')); if (cuenta) quebrar(1); // el porqué se queda hasta el siguiente toque
  if (sin) J.tiembla = 1;
}
/** La pista enseña los toques que siguen, numerados, y explica el primero. */
function darPista() {
  if (J) J.paso = 0;
  if (J.fin || J.entrada !== null || J.perdida) return;
  S.suelta(4); mostrarPista(); guardarCurso();
}
function mostrarPista(sigue = false) {
  const via = J.meta && !J.hecho ? camino(J.n, J.est, J.jal, J.meta) : null, i = via ? via[0] : pista(J.n, J.est, J.jal); if (i === null) { J.sugerido = null; return; }
  J.falla = null; J.limpio = false; J.sugerido = i; J.plan = []; let jal = [...J.jal];
  J.llega = !!via; for (let k = 0; k < (via ? via.length : 3); k++) { const q = via ? via[k] ?? null : pista(J.n, J.est, jal); if (q === null || jal.includes(q)) break; J.plan.push(q); jal = [...jal, q]; }
  J.llega = J.llega && via.length === J.plan.length; J.sit = sitios(J.n, J.plan); const n = J.n, a = reposo(n, J.jal), b = reposo(n, [...J.jal, i]), h = n.hilos[i], nom = (c) => T[lang].col[C(c)];
  const suelto = J.jal.find((q) => b[q] > a[q] && n.hilos[q].color !== h.color), o = { c: nom(h.color) };
  let f = 'h4'; if (suelto !== undefined) { f = 'h2'; o.d = nom(n.hilos[suelto].color); } else if (listo(n, b, h.color)) f = 'h1'; else if (ocupados(n, J.jal, a).includes(h.color)) f = 'h3'; else if (b[i] >= h.largo) f = 'h5';
  if (via) { f = via.length === 1 ? 'h7' : 'h8'; o.n = via.length === 1 ? J.vale[i] : J.meta; }
  if (!sigue || f === 'h7') avisar(t(f, o), f === 'h7' ? 0 : 5600); sucio = true;
}
/** Dónde va cada número de la pista: sobre su propio hilo, en el tramo más despejado de los demás. */
function sitios(n, plan) {
  const puestos = J.gata && !J.gata.ida ? [punto(n.hilos[n.gato[0]], n.gato[1])] : []; if (puestos.length) puestos.push([puestos[0][0] + 25, puestos[0][1] - 19]);
  const van = puestos.length, otros = n.hilos.filter((h) => J.pos[h.id] < h.largo).map((h) => ({ id: h.id, q: h.pts.filter((_, k) => k % 3 === 0 && k * PASO >= J.pos[h.id]) }));
  for (const i of plan) {
    const h = n.hilos[i], fin = h.largo - 26; let mejor = null, md = -1;
    for (let s = Math.min(fin, J.pos[i] + 22); s <= fin; s += 7) {
      const p = punto(h, s); let d = 60; for (const q of puestos) d = Math.min(d, Math.hypot(q[0] - p[0], q[1] - p[1]) - 12); for (const o of otros) if (o.id !== i) { const f = n.hilos[o.id].pts.at(-1); d = Math.min(d, Math.hypot(f[0] - p[0], f[1] - p[1]) - 9); for (const q of o.q) d = Math.min(d, Math.hypot(q[0] - p[0], q[1] - p[1])); }
      if (d > md) { md = d; mejor = p; } if (d >= 34) break;
    }
    puestos.push(mejor || punto(h, h.largo / 2));
  }
  return puestos.slice(van);
}
/* ---------- Un cuadro de la partida ---------- */
const VEL = 760;
function avanzar(dt) {
  const { n } = J; let corriendo = 0, av = 0, vivo = false;
  if (J.golpeT !== undefined) { J.golpeT += dt; if (J.golpeT < 0.4) dt *= 0.22; else if (J.golpeT < 2) dt *= 1.25; else delete J.golpeT; } // el jalón grande toma aire antes de soltarse
  if (J.entrada !== null) {
    J.entrada += dt; let falta = false;
    for (const h of n.hilos) { const meta = J.pos[h.id]; if (J.vis[h.id] > meta) { const ret = h.id * 0.05; if (J.entrada > ret) J.vis[h.id] = Math.max(meta, J.vis[h.id] - dt * 1500); falta = true; } }
    if (!falta) { J.entrada = null; alEntrar(); } return true;
  }
  if (J.gata) {
    const G = J.gata; G.t += dt; vivo = !quieto;
    if (!G.ida && salidos(n, J.vis) >= n.gato[2] && salidos(n, J.pos) >= n.gato[2]) { G.ida = 0.001; S.miau(); vibra([15, 40, 15]); }
    if (G.ida && G.ida < 3) { G.ida += dt; vivo = true; }
  }
  if (J.loca && J.loca.fin) { if (J.pelusas.length) { moverPelusas(dt); J.meneo = (J.meneo || 0) + dt; if (J.tapado && J.meneo > 1.2) destapar(); return true; } J.meneo = (J.meneo || 0) + dt; if (J.tapado && J.meneo > 1.2) destapar(); return false; } if (J.loca && J.toques && !J.espera && !J.loca.fin) { const L = J.loca, a = Math.ceil(L.t); L.t = Math.max(0, L.t - dt); vivo = true; if (Math.ceil(L.t) !== a) { pintarReloj(); if (L.t < 5.5 && L.t > 0) S.toque(); } if (!L.t) { L.fin = true; finLoca(); return true; } }
  J.quieta = (J.quieta || 0) + dt; if (J.quieta > 18 && !J.ofrecida && !J.fin && J.sugerido === null) { J.ofrecida = true; $('#pis')?.parentElement.classList.add('late'); }
  const atras = n.hilos.some((h) => J.vis[h.id] > J.pos[h.id] + 0.01);
  if (atras) { for (const h of n.hilos) if (J.vis[h.id] > J.pos[h.id]) J.vis[h.id] = Math.max(J.pos[h.id], J.vis[h.id] - dt * 2600); S.roce(1, 0.2); return true; }
  // Cada hilo jalado tiene tensión: avanza hasta que algo lo sujeta y sigue solo al soltarse.
  for (const i of J.van) {
    const h = n.hilos[i]; J.corre[i] = false;
    if (J.vis[i] >= h.largo) continue;
    if (h.color < ARCO && !J.ranuras.includes(h.color)) { const l = J.ranuras.indexOf(null); if (l < 0) { vivo = true; continue; } J.ranuras[l] = h.color; }
    const tr = traba(n, h, J.vis), meta = tr ? Math.max(J.vis[i], tr.s - (tr.gato !== undefined ? FRENO_GATO : FRENO)) : h.largo;
    if (meta > J.vis[i] + 0.01) {
      if (J.marcas[i]) { delete J.marcas[i]; J.cadena++; S.suelta(J.cadena + 2); }
      J.vel[i] = Math.min(VEL * (1 + J.cadena * 0.12), Math.max(260, J.vel[i] + dt * 3600));
      { const v = J.vis[i] + J.vel[i] * dt; J.vis[i] = v > meta - 0.05 ? meta : v; } // sin restos de coma flotante: un hilo a 0.0000001 del final nunca salía
       J.corre[i] = true; corriendo++; av = Math.max(av, J.vis[i] / h.largo); J.giro[h.color] = (J.giro[h.color] || 0) + dt * 26; vivo = true;
      if (J.vis[i] >= h.largo) alSalir(h);
    } else if (tr && !J.marcas[i]) { J.marcas[i] = { t: 0, tr }; J.vel[i] = 0; if (J.pos[i] <= J.vis[i] + 1 && h.color !== GLOBO) alTrabar(h, tr); vivo = true; }
  }
  for (const k of Object.keys(J.oculto)) if (J.van.includes(+k) || !tapado(n, +k, J.vis)) { destaparColor(+k); vivo = true; }
  // Lograda la meta, lo que queda se puede jalar por gusto; si nadie lo toca, se descose solo.
  if (J.remate && !J.fin) vivo = true;
  if (J.remate && !J.fin && (J.remateT = (J.remateT || 0) + dt) > 1.1) { vivo = true; if (corriendo < 2) { const q = pista(n, J.est, J.jal); if (q !== null) { J.remateT = 0.96; jalar(q, true); } else J.remate = false; } }
  if (J.oro !== null && !J.oroOk && !J.oroRoto && !quieto) vivo = true;
  if (!quieto && !lento && !J.fin && J.maxVale > 1 && Object.keys(J.marcas).length) vivo = true; // los que esperan tiemblan
  S.roce(corriendo, av);
  for (const k in J.marcas) if (J.marcas[k].t < 0.6) { J.marcas[k].t += dt; vivo = true; }
  for (const k in J.sube) { J.sube[k] += dt; if (J.sube[k] >= 0.45) delete J.sube[k]; vivo = true; }
  for (const k in J.tiron) { J.tiron[k] += dt; if (J.tiron[k] >= 0.3) delete J.tiron[k]; vivo = true; }
  if (J.ondas?.length) { for (const o of J.ondas) o.t += dt * 2.6; J.ondas = J.ondas.filter((o) => o.t < 1); vivo = true; }
  if (J.combo && (J.combo.t += dt) > 1) J.combo = null; else if (J.combo) vivo = true;
  if (moverPelusas(dt)) vivo = true;
  if (yaEsta() && !quieto && (!lento || J.quieta < 6)) vivo = true;
  if (J.meta && !J.hecho && J.maxVale >= J.meta && J.quieta < 2.6) vivo = true;
  if (J.mira) { J.mira.t += dt; vivo = true; }
  if (J.falla) { J.falla.t += dt; if (!quieto && (!lento || J.falla.t < 4)) vivo = true; }
  for (const k in J.brillo) { J.brillo[k] -= dt * 1.5; if (J.brillo[k] <= 0) delete J.brillo[k]; vivo = true; }
  for (const v of J.vuelos) { v.t += dt / 0.5; if (v.t >= 1 && !v.ya) { v.ya = true; S.maquina(); vibra([6, 30, 6, 30, 6]); } if (v.t >= 1) J.cosido[v.c] = Math.min(1, (J.cosido[v.c] || 0) + dt / 0.45); vivo = true; }
  J.vuelos = J.vuelos.filter((v) => J.cosido[v.c] < 1);
  if (J.tijeretazo) { vivo = true; if ((J.tijeretazo.t += dt * 1.6) > 1) J.tijeretazo = null; }
  for (const c of J.chispas) { c.t += dt * 1.8; vivo = true; } J.chispas = J.chispas.filter((c) => c.t < 1);
  for (const c of J.textos) { c.t += dt * 1.1; vivo = true; } J.textos = J.textos.filter((c) => c.t < 1);
  if (J.gata && reloj - (J.gata.susto ?? -9) < 2.8) vivo = true; // se despierta un momento
  if (J.tiembla) { J.tiembla = Math.max(0, J.tiembla - dt * 2.6); vivo = true; }
  if (!corriendo && (J.loca || !J.vuelos.length)) {
    const todo = n.hilos.every((h) => J.vis[h.id] >= h.largo);
    if (!todo) J.espera = 0; else if (!J.espera && !J.fin) fiesta();
    // Un respiro con la mesa vacía antes de pasar a lo que sigue.
    if (todo && !J.fin) { J.espera = (J.espera || 0) + dt; vivo = true; if (J.espera > (J.loca ? 0.8 : 0.45)) { J.fin = 0.001; J.espera = 0; if (!J.loca) ganar(); else { siguienteLoca(); return true; } } }
    else if (!todo && J.perdida) { vivo = true; if (J.perdida === 0.001) { const k = golpes(n, J.jal).at(-1); if (J.meta) J.textos.push({ x: ANCHO / 2, y: ALTO * 0.5, t: 0, s: k ? t('vecN', { n: k, m: J.meta }) : '✕' }); } /* se alcanza a leer que no juntó, y después regresa */ if ((J.perdida += dt) > 0.6) { devolver(); return true; } }
  }
  if (J.fin && J.fin < 1) { J.fin = Math.min(1, J.fin + dt / 0.6); vivo = true; } else if (J.fin) vivo = !quieto;
  // Los botones llegan después de la prenda, para que un toque de más no brinque de nivel.
  if (J.fin) { J.meneo = (J.meneo || 0) + dt; if (J.tapado && J.meneo > 0.9) destapar(); }
  return vivo || J.sugerido !== null || (J.idx !== null && J.idx < 3);
}
/** Los primeros niveles enseñan cuántos soltaría cada punta; después eso lo piensa quien juega. */
const conNumeros = () => J.idx !== null ? J.idx > 0 && J.idx < 10 : J.dia >= 1000;
/** La meta en palabras y con un botón por hilo: se van llenando con los que ya esperan. */
/** Cuántos jalones pide el nivel desde el principio. Los botones son siempre esos: un jalón que no acerca no llena ni agrega ninguno. */
const jalones0 = () => { if (J.T0 === undefined) J.T0 = camino(J.n, J.est, [], J.meta)?.length || 0; return J.T0; };
function pintarMeta() {
  if (!J.meta || J.fin || J.idx === 0) return; const u = J.logroT ?? 1; if (u < 1) { J.logroT = Math.min(1, u + 0.03); sucio = true; }
  const px = W < 350 ? 17 : 20; let txt; const van = J.logro || J.golpeT < 2 ? J.meta : J.jal.length ? Math.min(J.meta, J.maxVale) : 0; txt = van && !J.logro && J.golpeT === undefined ? t(J.mas === 1 && J.sugerido === null ? 'mas1' : J.mas === 2 ? 'mas2' : van === J.meta ? (guiaEst() ? 'masE' : 'mas0') : guiaEst() ? 'metaE' : quedan() ? 'junta' : 'junta1', { k: quedan() + 1, n: J.meta }) : t(guiaEst() && !J.logro && J.golpeT === undefined ? 'metaE' : 'meta', { n: J.meta }); const extra = J.n.nivel.b > J.meta && J.idx !== null && J.idx > 10 && J.idx === D.niv ? 1 : 0; const lleva = J.jal.length ? llenos() : 0, hechos = Math.max(0, jalones0() - 1 - quedan()), cam = !J.logro && !J.hecho && J.golpeT === undefined && hechos + quedan() > 0 && hechos + quedan() <= 13, T = cam ? hechos + quedan() : 0, N = cam ? T + 1 : J.meta; /* un botón por jalón, desde el principio: lleno el hecho, vacío el que falta y la estrella al final */ const hay = cam ? T - quedan() : van === J.meta ? van : lleva; if (hay !== J.vanAntes) { J.vanT = hay > (J.vanAntes || 0) ? reloj : 0; J.vanDe = J.vanAntes || 0; J.vanAntes = hay; } const salta = quieto || !J.vanT ? 1 : Math.min(1, (reloj - J.vanT) / 0.35); if (salta < 1) sucio = true; g.font = `700 ${px}px Bola`;
  if (van === J.meta && !J.logro && g.measureText(txt).width + (J.meta + extra * 1.7) * 14 > W - 34) txt = t('mas0c', { n: J.meta }); // con metas largas, menos letra y más botones
  const a = g.measureText(txt).width, paso = Math.min(18, (W - 34 - a) / (N + extra * 1.7)), r = paso * 0.36, w = a + 14 + (N + extra * 1.7) * paso, x = -w / 2; g.save(); g.translate(W / 2, mesaY() - 17); const e = 1 + (u < 1 ? Math.sin(u * Math.PI) * Math.min(0.25, Math.max(0, (W - 16) / w - 1)) : 0); g.scale(e, e);
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = J.logro ? '#C2366B' : '#4b2f5c'; g.fillText(txt, x, 1);
  for (let k = 0; k < N; k++) { const X = x + a + 14 + paso * (k + 0.5); g.beginPath(); g.arc(X, 0, r * (k < hay && k >= J.vanDe ? 1 + 0.9 * Math.sin(salta * Math.PI) : 1), 0, 7); const q = J.logro || cam ? undefined : van === J.meta ? J.listos?.[k] : undefined, tn = q === undefined ? { base: '#FFC93C', oscuro: '#A8540A' } : tono(CH(J.n.hilos[q])); if (k < hay) { g.fillStyle = tn.base; g.fill(); } g.lineWidth = 1.6; g.setLineDash(k < hay ? [] : [3, 2.4]); g.strokeStyle = k < hay ? tn.oscuro : 'rgba(75,47,92,.5)'; g.stroke(); if (cam && k === N - 1) { g.setLineDash([]); g.fillStyle = '#4b2f5c'; estrella(X, -0.3, r * 0.8); } }
  J.regalito = extra ? [W / 2 + (x + a + 14 + paso * (N + 1)) * e, mesaY() - 17] : null; g.setLineDash([]); if (extra) { const si = J.mas === 2 || (J.hecho && J.maxGolpe > J.meta), X = x + a + 14 + paso * (N + 1), R = Math.min(12, paso * 0.72), e = si && !quieto ? 1 + 0.1 * Math.sin(reloj * 8) : 1; if (J.mas && !quieto) sucio = true; g.beginPath(); g.arc(X, 0, R * 1.25 * e, 0, 7); g.fillStyle = si ? '#FFC93C' : 'rgba(255,255,255,.6)'; g.fill(); g.lineWidth = 1.6; g.setLineDash(si ? [] : [3, 2.4]); g.strokeStyle = si ? '#A8540A' : 'rgba(75,47,92,.5)'; g.stroke(); g.setLineDash([]); pintarCaja(g, X, -R * 0.42 * e, R * 1.75 * e); }
  g.textBaseline = 'alphabetic'; g.restore();
}
/** Pelusas de hilo que saltan: al salir un hilo y, en grande, al terminar la prenda. */
function pelusas(x, y, n, cs, v) { if (quieto || window.hebra.mano) return; for (let i = 0; i < n && J.pelusas.length < (lento ? 30 : 110); i++) { const a = Math.random() * 6.28, q = v * (0.35 + Math.random() * 0.8); J.pelusas.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * 0.5, a, w: (Math.random() - 0.5) * 14, l: 6 + Math.random() * 9, c: cs[i % cs.length], t: 0 }); } }
function moverPelusas(dt) { for (const p of J.pelusas) { p.t += dt; p.vy += 620 * dt; p.vx *= 1 - dt * 1.4; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; } J.pelusas = J.pelusas.filter((p) => p.t < 1.5 && p.y < H + 20); return J.pelusas.length > 0; }
function pintarPelusas() { g.lineCap = 'round'; for (const p of J.pelusas) { const k = tono(p.c), d = Math.cos(p.a) * p.l, e = Math.sin(p.a) * p.l; g.globalAlpha = Math.min(1, (1.5 - p.t) * 3); g.beginPath(); g.moveTo(p.x - d, p.y - e); g.quadraticCurveTo(p.x + e * 0.7, p.y - d * 0.7, p.x + d, p.y + e); g.strokeStyle = k.oscuro; g.lineWidth = 5.5; g.stroke(); g.strokeStyle = k.base; g.lineWidth = 3.6; g.stroke(); } g.globalAlpha = 1; }
function fiesta() { const cs = J.n.colores.map(C), y = sa + 50 + prendaT() / 2; pelusas(W / 2, y, 44, cs, 430); pelusas(W / 2, cy, 26, cs, 360); J.pulso = 1; }
function sacudir(k) { if (quieto || lento) return; const m = Math.min(9, 2 + k * 1.3); tela.animate([[0, 0], [m, -m / 2], [-m, m / 2], [m / 2, m / 3], [0, 0]].map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), 240); }
/** El número de la cadena, en grande y en medio de la mesa. */
function pintarCombo() {
  const { n, t: u, c } = J.combo, e = Math.min(1, u / 0.16), esca = 0.5 + 0.5 * e + Math.sin(e * Math.PI) * 0.35, px = Math.min(150, 58 + n * 13), k = tono(c === 2 ? 1 : c), y = cy;
  g.save(); g.globalAlpha = Math.min(1, (1 - u) * 3); g.translate(W / 2, y); g.rotate(-0.07); g.scale(esca, esca);
  if (n > 2) { g.strokeStyle = '#FFE27A'; g.lineCap = 'round'; g.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, q = px * (0.85 + u * 0.7); g.beginPath(); g.moveTo(Math.cos(a) * q, Math.sin(a) * q); g.lineTo(Math.cos(a) * (q + 18), Math.sin(a) * (q + 18)); g.stroke(); } }
  g.font = `700 ${px}px Bola`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#4b2f5c'; g.lineWidth = 16; g.strokeText('×' + n, 0, 4); g.strokeStyle = k.oscuro; g.lineWidth = 7; g.strokeText('×' + n, 0, 0); g.fillStyle = '#FFF6DC'; g.fillText('×' + n, 0, 0); g.restore();
}
function destapar() { J.tapado = false; for (const b of capa.querySelectorAll('.tarda button')) b.disabled = false; $('.tarda')?.classList.remove('tarda'); }
function atascado() {
  const oc = ocupados(J.n, J.jal, J.pos); if (oc.length < J.ranuras.length) return false;
  return !J.n.hilos.some((h) => oc.includes(h.color) && !J.van.includes(h.id));
}
function alTrabar(h, tr) {
  if (h.id === J.oro) J.oroRoto = true;
  S.traba(); vibra(18);
  if (tr.por !== undefined) J.brillo[tr.por] = 1;
  if (tr.por !== undefined && J.idx > 1 && !J.falla && !D.vistos.pinza && !$('.aviso')) { D.vistos.pinza = 1; guardar(); avisar(t('rPinza'), 5200); }
  if (tr.gato !== undefined) { J.gata.t = 0; J.gata.susto = reloj; if (!J.falla && !(J.maxVale >= J.meta && J.meta)) avisar(t('gata', { n: Math.max(1, tr.gato - salidos(J.n, J.pos)) }), 3600); }
  if (tr.alfiler !== undefined && !D.vistos.alf) { D.vistos.alf = 1; avisar(t('alf', { c: T[lang].col[C(J.n.nivel.p[0][2])] }), 5200); }
}
/** Salió el hilo de las tijeras: el de la marca se corta y sale de una vez. */
function cortar(i) {
  const h = J.n.hilos[i]; if (J.vis[i] >= h.largo) return; const p = J.cortes || punto(h, h.largo / 2);
  if (!J.perdida) for (let s = J.vis[i]; s < h.largo; s += 26) { const [x, y] = aTela(punto(h, s)); pelusas(x, y, 3, [C(h.color)], 150); }
  J.vis[i] = h.largo; J.corre[i] = false; delete J.marcas[i]; J.tijeretazo = { p, t: 0 }; S.tijeretazo(); vibra([8, 40, 8]); alSalir(h);
}
function alSalir(h) {
  const g0 = J.deGolpe[h.id]; if (g0 && ++g0.k > 1 && !J.perdida) {
    J.combo = { n: g0.k, t: 0, c: C(h.color) }; if (g0.k > 2) { sacudir(g0.k); vibra(10 + g0.k * 6); }
    J.mejorCadena = Math.max(J.mejorCadena, g0.k); if (J.meta && !J.logro && g0.k >= J.meta) { J.logro = 1; J.logroT = 0; J.remate = true; S.dorado(); pelusas(W / 2, mesaY() - 18, 18, [1, 2], 260); }
  }
  if (!J.perdida) { const [x, y] = aTela(h.pts.at(-1)); pelusas(x, y, 9, [C(h.color)], 190); }
  if (h.id === J.oro && !J.oroRoto) { J.oroOk = true; S.dorado(); const p = h.pts.at(-1); J.textos.push({ x: p[0], y: p[1], t: 0, s: '★' }); }
  if (J.loca && !J.loca.fin) { J.loca.puntos += J.deGolpe[h.id]?.k || 1; pintarReloj(); }
  const k = J.n.hilos.filter((o) => J.vis[o.id] >= o.largo).length; S.suelta(k - 1); vibra(12);
  const f = h.pts.at(-1); J.chispas.push({ x: f[0], y: f[1], c: C(h.color), t: 0 });
  if (h.id === J.n.extra) { J.ranuras.push(null); S.dorado(); vibra([10, 30, 20]); J.textos.push({ x: f[0], y: f[1], t: 0, s: '+1' }); }
  if (h.color < ARCO && listo(J.n, J.vis, h.color)) {
    const i = J.ranuras.indexOf(h.color), q = aTela(f); if (i >= 0) J.ranuras[i] = null; J.vuelos.push({ c: h.color, x: i >= 0 ? xRanura(i) : q[0], y: i >= 0 ? yCarrete() : q[1], t: 0 }); S.color(Object.values(J.cosido).filter(Boolean).length); if (!guion() && performance.now() - avisoDe > 2600) quitarAviso();
  }
  if (J.n.tijera && h.id === J.n.tijera[0]) cortar(J.n.tijera[1]);
}
function punto(h, s) { const f = Math.min(h.pts.length - 1.001, s / PASO), i = Math.floor(f), u = f - i, a = h.pts[i], b = h.pts[i + 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }

/* ---------- Dibujo ---------- */
const aTela = (p) => [ox + p[0] * esc, oy + p[1] * esc];
function hebraAlAire(P, Q, tn, w, fase, tenso) {
  // Curva del punto que se levanta hasta el carrete, con el latigazo del hilo que corre.
  const pts = [], dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L, N = Math.max(8, Math.round(L / 9));
  for (let i = 0; i <= N; i++) { const u = i / N, a = Math.sin(u * Math.PI) * (tenso ? 2 : 13) * Math.sin(fase * 21 + u * 5) + Math.sin(u * Math.PI) * 16 * Math.sin(fase * 2.3); pts.push([P[0] + dx * u + nx * a, P[1] + dy * u + ny * a]); }
  hebra(g, pts, 0, N, tn, w, { sombra: [7, 13], alfa: 0.24 });
}
/*
 * La tela con los hilos quietos vive en su propia capa. En cada cuadro solo se repara el pedacito
 * que cambió (donde se va levantando el hilo); el resto se copia entero. Así un teléfono barato
 * no repinta trece hilos torcidos sesenta veces por segundo.
 */
let capaT = null, visto = null, dibujados = '';
const enCosa = (h) => { const v = J.tiron[h.id]; if (v !== undefined) return Math.sin(v * 48) * (1 - v / 0.3) * 2.6; const m = J.marcas[h.id]; return m && m.t < 0.35 ? Math.sin(m.t * 70) * (1 - m.t / 0.35) * 2.4 : 0; };
const brilloDe = (h) => { const b = J.brillo[h.id] || 0; return Math.max(0, J.sugerido === h.id ? 0.25 + 0.25 * Math.sin(reloj * 6) : b > 1.6 ? 0.4 + 0.3 * Math.sin(b * 9) : b * 0.47); };
/** Los que ya se jalaron y esperan se ven pálidos: así no se confunden con los que faltan. */
const espera = (h) => J.van.includes(h.id) && !!J.marcas[h.id] && !J.corre[h.id] && !J.fin;
const tonoDe = (h) => espera(h) ? palido(CH(h)) : tono(CH(h));
function cajaDe(h, a, b, m = 24) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const n = h.pts.length - 1; for (let i = Math.max(0, Math.floor(a / PASO)); i <= Math.min(n, Math.ceil(b / PASO)); i++) { const [x, y] = h.pts[i]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0 - m, y0 - m, x1 + m, y1 + m]; }
function pintarZona(c, z) {
  const { n } = J, dentro = (p, m = 0) => !z || (p[0] > z[0] - m && p[0] < z[2] + m && p[1] > z[1] - m && p[1] < z[3] + m);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (z) { const x = Math.floor((ox + z[0] * esc) * dpr), y = Math.floor((oy + z[1] * esc) * dpr), w = Math.ceil((z[2] - z[0]) * esc * dpr) + 2, h = Math.ceil((z[3] - z[1]) * esc * dpr) + 2; c.beginPath(); c.rect(x, y, w, h); c.clip(); c.clearRect(x, y, w, h); }
  else c.clearRect(0, 0, capaT.width, capaT.height);
  c.setTransform(dpr * esc, 0, 0, dpr * esc, ox * dpr, oy * dpr);
  const tramos = (h) => { const a = J.vis[h.id] / PASO, N = h.pts.length - 1; if (!z) return [[a, N]]; const t = []; let ini = null; for (let i = Math.floor(a); i <= N; i++) { const d = dentro(h.pts[i], 26); if (d && ini === null) ini = Math.max(a, i); if (!d && ini !== null) { t.push([ini, i]); ini = null; } } if (ini !== null) t.push([ini, N]); return t; };
  for (const h of n.hilos) if (J.vis[h.id] < h.largo && dentro(h.pts.at(-1), 30)) { const f = h.pts.at(-1); c.fillStyle = 'rgba(75,40,95,0.15)'; c.beginPath(); c.arc(f[0], f[1] + 2, 13, 0, 7); c.fill(); }
  for (const h of n.hilos) if (J.vis[h.id] < h.largo) { const e = enCosa(h); c.save(); if (e) c.translate(e, e * 0.4); for (const [a, b] of tramos(h)) hebra(c, h.pts, a, b, tonoDe(h), GROSOR, { brillo: brilloDe(h) }); c.restore(); }
  for (const [a, sa, b, sb] of n.nivel.x) if (J.vis[a] <= sa + 12 && J.vis[b] < sb + 12 && dentro(punto(n.hilos[a], sa), 30)) { encima(c, n.hilos[a].pts, sa / PASO, 5, J.vis[a] / PASO, tonoDe(n.hilos[a]), GROSOR, brilloDe(n.hilos[a]), true); }
  for (const h of n.hilos) if (J.vis[h.id] < h.largo && dentro(h.pts.at(-1), 30)) { const f = h.pts.at(-1); boton(c, f[0], f[1], 11.5, CH(h)); }
  for (const [i, s, k] of n.nivel.p || []) if (J.vis[i] < s && !(J.cosido[k] > 0)) { const p = punto(n.hilos[i], s); if (dentro(p, 40)) alfiler(c, p[0], p[1], C(k)); }
  c.restore();
}
function repararCapa() {
  const { n } = J, clave = (n.nivel.p || []).map((p) => +(J.cosido[p[2]] > 0)).join() + '|' + W + 'x' + H;
  if (!capaT || capaT.width !== tela.width || capaT.height !== tela.height) { capaT = document.createElement('canvas'); capaT.width = tela.width; capaT.height = tela.height; visto = null; }
  const c = capaT.getContext('2d');
  if (!visto || visto.J !== J || clave !== dibujados || visto.fondo !== fondo || J.entrada !== null || n.hilos.some((h) => J.vis[h.id] < visto.vis[h.id] - 0.01)) pintarZona(c, null);
  else for (const h of n.hilos) {
    const i = h.id, vivo = enCosa(h) || brilloDe(h) ? 1 : 0;
    if (vivo || visto.vivo[i] || visto.esp[i] !== espera(h)) pintarZona(c, cajaDe(h, J.vis[i], h.largo));
    if (J.vis[i] > visto.vis[i]) pintarZona(c, cajaDe(h, visto.vis[i] - 8, J.vis[i] + 12));
  }
  dibujados = clave; visto = { J, fondo, vis: [...J.vis], vivo: n.hilos.map((h) => (enCosa(h) || brilloDe(h) ? 1 : 0)), esp: n.hilos.map(espera) };
}
/** Signos de interrogación sobre los colores escondidos y estrellas que corren por el hilo dorado. */
function pintarSorpresas() {
  if (J.entrada !== null) return; const { n } = J; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const k in J.oculto) { const h = n.hilos[k], p = punto(h, (J.vis[k] + h.largo) / 2); g.fillStyle = 'rgba(75,40,95,0.25)'; g.beginPath(); g.arc(p[0] + 1, p[1] + 3, 14, 0, 7); g.fill(); g.fillStyle = '#4C586D'; g.beginPath(); g.arc(p[0], p[1], 13.5, 0, 7); g.fill(); g.strokeStyle = '#F3EEE2'; g.lineWidth = 1.6; g.setLineDash([3, 2.4]); g.beginPath(); g.arc(p[0], p[1], 10.5, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff'; g.font = '700 18px Bola'; g.fillText('?', p[0], p[1] + 1); }
  g.textBaseline = 'alphabetic';
  const o = J.oro; if (o === null || J.oroRoto || J.vis[o] >= n.hilos[o].largo) return;
  const h = n.hilos[o]; for (let s = h.largo - 26, k = 0; s > J.vis[o] + 12; s -= 44, k++) { const p = punto(h, s), r = 7.5 + (quieto ? 0 : Math.sin(reloj * 4 + k * 1.3) * 2); g.beginPath(); for (let q = 0; q < 8; q++) { const a = (q * Math.PI) / 4, R = q % 2 ? r * 0.38 : r; g[q ? 'lineTo' : 'moveTo'](p[0] + Math.sin(a) * R, p[1] - Math.cos(a) * R); } g.closePath(); g.strokeStyle = '#5a3a00'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke(); g.fillStyle = '#FFE27A'; g.fill(); }
}
/** Lo que llevan los hilos especiales: el globo que jala de la punta, el carrete de regalo y el lazo de los amarrados. */
function pintarReglas() {
  if (J.entrada !== null) return; const { n } = J, vaiven = (k) => (quieto ? 0 : Math.sin(reloj * 2 + k) * 2.5);
  for (const [a, b] of n.nivel.l || []) if (!J.van.includes(a)) {
    lazo(g, n.hilos[a].pts[0], n.hilos[b].pts[0], 1.2);
  }
  // Una pinza de ropa en cada hilo que ya se jaló y espera: así se ve cuáles están en marcha.
  for (const i of J.van) { const h = n.hilos[i], m = J.marcas[i]; if (!m || m.tr.gato !== undefined || J.corre[i] || h.color === GLOBO || J.vis[i] >= h.largo) continue; const s = Math.min(h.largo - 6, J.vis[i] + 9), p = punto(h, s), q = punto(h, Math.min(h.largo, s + 6)); pinza(g, p, Math.atan2(q[1] - p[1], q[0] - p[0]), 0.8 * (quieto ? 1 : Math.min(1, m.t / 0.25))); }
  if (n.tijera && J.vis[n.tijera[0]] < n.hilos[n.tijera[0]].largo && J.vis[n.tijera[1]] < n.hilos[n.tijera[1]].largo) { const [a, b] = n.tijera, p = n.hilos[a].pts.at(-1); corteAqui(g, J.cortes, n.hilos[b].pts, quieto ? 0 : reloj); tijeras(g, p[0], p[1] + vaiven(2) * 0.5, 44, quieto ? 0.4 : 0.4 + 0.12 * Math.sin(reloj * 4)); }
  if (J.tijeretazo) { const { p, t: u } = J.tijeretazo; g.globalAlpha = Math.min(1, (1 - u) * 3); tijeras(g, p[0], p[1], 62, 0.7 * Math.abs(Math.cos(u * 9))); g.globalAlpha = 1; }
  if (n.ovillo && !J.van.includes(n.ovillo.id)) { const h = n.hilos[n.ovillo.id], p = punto(h, J.vis[h.id]); ovillo(g, p[0], p[1] + vaiven(3) * 0.4, 17, tono(CH(h))); }
  for (const i of n.globos) if (J.vis[i] < n.hilos[i].largo) {
    const p = punto(n.hilos[i], J.vis[i]), d = dibujo('d-globo'), t = 76, x = Math.max(24, Math.min(ANCHO - 24, p[0] + vaiven(i))), y = p[1] - 31; if (d?.naturalWidth) g.drawImage(d, x - t / 2, y - t / 2, t, t);
  }
  if (n.extra !== null && J.vis[n.extra] < n.hilos[n.extra].largo) { const p = n.hilos[n.extra].pts.at(-1); g.save(); g.translate(p[0], p[1] + vaiven(1) * 0.5); g.rotate(-0.2); carrete(g, 0, 0, 40, null, 0); g.restore(); }
}
const yaEsta = () => J.meta && !J.hecho && !J.fin && !J.loca && J.entrada === null && J.maxVale >= J.meta && J.jal.length > 0 && J.quieta > (J.mas === 1 ? 4.5 : 2.5) && J.sugerido === null;
/** Tras un mal jalón: una cruz donde se equivocó y un aro que late en el hilo que faltaba, hasta el siguiente toque. */
function pintarFalla() {
  if (J.mira) {
    const { i, van, en } = J.mira, n = J.n, u = quieto ? 0.6 : 0.45 + 0.25 * Math.sin(J.mira.t * 7), linea = (h, a, b, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let s = a; s <= b; s += PASO) { const p = punto(h, s); g.lineTo(p[0], p[1]); } g.stroke(); }; g.lineCap = g.lineJoin = 'round';
    for (const k of van) { const h = n.hilos[k]; linea(h, J.vis[k], h.largo, `rgba(255,255,255,${u})`, GROSOR + 2); }
    const h = n.hilos[i], p = punto(h, J.vis[i]);
    if (en !== null) { linea(h, J.vis[i], en, `rgba(255,255,255,${u})`, 5); const q = punto(h, en); for (const [c, w] of [['#fff', 8], ['#C2366B', 4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(q[0], q[1], 16, 0, 7); g.stroke(); } }
    // El letrero va lejos del dedo, arriba de la mesa.
    const s = van.length > 1 ? t('hilos', { n: van.length }) : t(van.length ? 'hilo1' : 'seTraba'), y = Math.max((mesaY() - oy) / esc + 22, p[1] - 74); g.font = '700 26px Bola'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width + 30, x = Math.max(w / 2 + 4, Math.min(ANCHO - w / 2 - 4, p[0])); g.fillStyle = '#4b2f5c'; g.beginPath(); g.roundRect(x - w / 2, y - 21, w, 42, 21); g.fill(); g.fillStyle = van.length >= J.meta && !J.hecho ? '#ffd84f' : '#fff'; g.fillText(s, x, y + 1); g.textBaseline = 'alphabetic'; return;
  }
  // Ya está todo junto: si pasan unos segundos sin tocar, un aro dorado señala cuál suelta el montón.
  if (yaEsta()) { const e = quieto ? 0 : (Math.sin(reloj * 5) + 1) / 2; for (const k in J.vale) if (J.vale[k] >= J.meta) { const p = punto(J.n.hilos[k], J.vis[k]); for (const [c, w] of [['#fff', 7], ['#F2A900', 3.8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(p[0], p[1], 19 + e * 5, 0, 7); g.stroke(); } if (!guiaEst()) { insignia(p[0], p[1], 14 + e * 2); J.etis[k] = [p[0], p[1], 16]; } } return; }
  const f = J.falla; if (!f || J.fin || J.entrada !== null || Object.values(J.corre).some(Boolean)) return; const e = quieto ? 0 : (Math.sin(f.t * 6) + 1) / 2;
  // Por qué: el tramo que quedaba debajo se marca desde su punta hasta donde lo tapa el otro.
  for (const [, , b, sb] of f.bajo || []) if (!J.van.includes(b) && J.vis[b] < sb) { const h = J.n.hilos[b]; g.lineCap = g.lineJoin = 'round'; for (const [c, w] of [['#C2366B', 6], ['#fff', 3.4]]) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash([1, 9]); g.lineDashOffset = quieto ? 0 : -f.t * 22; g.beginPath(); for (let s = J.vis[b] + 16; s <= sb; s += PASO) { const p = punto(h, s); g.lineTo(p[0], p[1]); } g.stroke(); } g.setLineDash([]); g.lineDashOffset = 0; }
  for (const i of f.van) if (!J.van.includes(i)) { const p = punto(J.n.hilos[i], J.vis[i]); for (const [c, w] of [['#fff', 7], ['#C2366B', 3.4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(p[0], p[1], 19 + e * 5, 0, 7); g.stroke(); } }
  if (f.ultimo !== undefined && !J.van.includes(f.ultimo)) { const h = J.n.hilos[f.ultimo], p = punto(h, J.vis[f.ultimo] + 14); insignia(p[0], p[1], 14 + e * 2); J.etis[f.ultimo] = [p[0], p[1], 16]; }
  if (f.mal === null || f.van.includes(f.mal) || J.van.includes(f.mal)) return; const p = punto(J.n.hilos[f.mal], J.vis[f.mal]); g.fillStyle = '#4b2f5c'; g.beginPath(); g.arc(p[0], p[1], 12, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); for (const k of [-1, 1]) { g.moveTo(p[0] - 4.5, p[1] - 4.5 * k); g.lineTo(p[0] + 4.5, p[1] + 4.5 * k); } g.stroke();
}
/** La estrella dorada: con este salen todos. */
function insignia(x, y, R) { g.fillStyle = 'rgba(75,40,95,0.25)'; g.beginPath(); g.arc(x + 1, y + 3, R + 1, 0, 7); g.fill(); g.fillStyle = '#ffc93c'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = '#4b2f5c'; estrella(x, y - 0.5, 9); }
function estrella(x, y, r) { g.beginPath(); for (let q = 0; q < 10; q++) { const a = (q * Math.PI) / 5, R = q % 2 ? r * 0.45 : r; g[q ? 'lineTo' : 'moveTo'](x + Math.sin(a) * R, y - Math.cos(a) * R); } g.closePath(); g.fill(); }
function pintarNudo() {
  const { n } = J; J.etis = {}; // dónde quedó cada estrella o número: ahí también se toca
  g.save(); g.translate(ox, oy); g.scale(esc, esc);
  for (const h of n.hilos) if (J.vis[h.id] < h.largo && !J.corre[h.id]) puntaSuelta(h, J.vis[h.id], brilloDe(h));
  if (J.gata && J.gata.ida < 3) {
    const [i, s, N] = n.gato, G = J.gata, p = punto(n.hilos[i], s), q = Math.max(0, G.ida - 0.45);
    if (!G.ida) { const z = reloj - (G.susto ?? -9), des = z < 2.7; gata(g, p[0], p[1] - (z < 1.3 && !quieto ? Math.abs(Math.sin(z * 7)) * 9 * (1 - z / 1.3) : 0), des ? { e: 0.92, t: reloj, sueno: 0, mira: 1 } : { e: 0.92, t: reloj }); if (J.sugerido === null && J.idx !== 3) { /* en el nivel que la presenta, sin número */ const f = Math.max(1, N - salidos(n, J.vis)); g.fillStyle = '#4b2f5c'; g.beginPath(); g.arc(p[0] + 25, p[1] - 19, 12, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.font = '700 16px Bola'; g.textAlign = 'center'; g.fillText(f, p[0] + 25, p[1] - 13.5); } }
    else { const d = p[0] > ANCHO / 2 ? 1 : -1; gata(g, p[0] + d * q * 330, p[1] - Math.abs(Math.sin(q * 9)) * 34, { e: 0.92, t: reloj, sueno: 0, mira: -d }); }
  }
  pintarReglas(); pintarSorpresas(); pintarFalla();
  if (J.sugerido !== null && J.plan) [...J.sit].reverse().forEach((p, r) => { const k = J.plan.length - r, clave = J.llega && k === J.plan.length; if (k > 3 && !clave) return; g.fillStyle = 'rgba(75,40,95,0.25)'; g.beginPath(); g.arc(p[0] + 1, p[1] + 3, 15, 0, 7); g.fill(); g.fillStyle = clave ? '#ffc93c' : k === 1 ? '#fff' : '#c9d2e0'; g.beginPath(); g.arc(p[0], p[1], 14, 0, 7); g.fill(); g.fillStyle = '#4b2f5c'; g.font = '700 19px Bola'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (clave) estrella(p[0], p[1] - 0.5, 9); else g.fillText(k + (J.paso || 0), p[0], p[1] + 1); g.textBaseline = 'alphabetic'; });
  if (J.sugerido !== null && J.llega && J.plan?.length === 1) { const f = n.hilos[J.plan[0]].pts.at(-1); g.fillStyle = '#FFC93C'; g.beginPath(); g.arc(f[0], f[1], 10.5, 0, 7); g.fill(); g.fillStyle = '#4b2f5c'; estrella(f[0], f[1], 7); } // en las dos puntas: que no parezca del vecino
  if (!J.fin && J.entrada === null && conNumeros()) for (const k of new Set([...Object.keys(J.vale), ...(estrellaDe() !== null ? [String(estrellaDe())] : [])])) if (!J.van.includes(+k) && (guiaEst() ? +k === estrellaDe() || (J.jal.length && J.vale[k] >= J.meta) : J.vale[k] > 1) && !(J.sugerido !== null && J.plan?.includes(+k)) && !(J.guia === +k && !guion() && !guiaEst())) {
    // Etiqueta de la punta: crece con cada hilo que queda esperando.
    const h = n.hilos[k], a = punto(h, J.vis[k]), b = punto(h, Math.min(h.largo, J.vis[k] + 10)), d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, v = J.vale[k] || 1, lista = v >= J.meta, u = J.sube[k] ?? 1, e = (1 + (u < 0.45 ? Math.sin((u / 0.45) * Math.PI) * 0.5 : 0)) * (lista && !quieto ? 1 + Math.sin(reloj * 7) * 0.06 : 1), R = 17 + Math.min(v, 7) * 1.7;
    const tapaY = (yMuelle - oy) / esc - R - 5, techo = (mesaY() - 2 - oy) / esc + R; let y = a[1] + ((a[1] - b[1]) / d) * (R + 9), x = Math.max(R, Math.min(ANCHO - R, a[0] + ((a[0] - b[0]) / d) * (R + 9))); if (y > tapaY || y < techo) { y = y > tapaY ? tapaY : techo; if (Math.hypot(x - a[0], y - a[1]) < R + 8) x = a[0] + (R + 10) * (a[0] > ANCHO / 2 ? -1 : 1); } if (guiaEst()) { const q = k + ':' + J.jal.join(); if (J.estSit?.q !== q) J.estSit = { q, p: sitios(n, [+k])[0] }; [x, y] = J.estSit.p; } /* la estrella va sobre su propio hilo: al lado parecía del vecino */ J.etis[k] = [x, y, R]; g.save(); g.translate(x, y); g.scale(e, e);
    g.fillStyle = 'rgba(75,40,95,0.25)'; g.beginPath(); g.arc(1.5, 4, R, 0, 7); g.fill(); g.fillStyle = lista ? '#FFC93C' : '#F3EEDF'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.strokeStyle = lista ? '#A8540A' : '#E08A2C'; g.lineWidth = 1.8; g.setLineDash([4, 3]); g.beginPath(); g.arc(0, 0, R - 3.5, 0, 7); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#4b2f5c'; g.font = `700 ${R * 1.05}px Bola`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (guiaEst()) estrella(0, 0, R * 0.62); else g.fillText('×' + v, -0.5, 1.5); g.textBaseline = 'alphabetic'; g.restore();
    if (guiaEst()) { const f = h.pts.at(-1); g.fillStyle = lista ? '#FFC93C' : '#F3EEDF'; g.beginPath(); g.arc(f[0], f[1], 10, 0, 7); g.fill(); g.fillStyle = '#4b2f5c'; estrella(f[0], f[1], 7); } // la misma estrella en la otra punta: se ve cuál hilo es
  }
  for (const c of J.chispas) { g.strokeStyle = tono(c.c).claro; g.lineCap = 'round'; g.globalAlpha = 1 - c.t; g.lineWidth = 3; for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.3, r0 = 10 + c.t * 20, r1 = r0 + 9 * (1 - c.t); g.beginPath(); g.moveTo(c.x + Math.cos(a) * r0, c.y + Math.sin(a) * r0); g.lineTo(c.x + Math.cos(a) * r1, c.y + Math.sin(a) * r1); g.stroke(); } g.globalAlpha = 1; }
  g.restore();
  for (const i of J.van) { const h = n.hilos[i], m = J.marcas[i], q = J.vis[i] < h.largo && destino(h); if (!q || (h.color === GLOBO && !J.corre[i])) continue; if (J.corre[i] || (m && m.t < 0.28)) hebraAlAire(aTela(punto(h, J.vis[i])), q, tono(C(h.color)), GROSOR * esc * 1.06, reloj, !!m); }
  for (const o of J.ondas || []) { g.globalAlpha = 0.5 * (1 - o.t); g.strokeStyle = '#F3EEDF'; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.arc(o.x, o.y, 8 + o.t * 20, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
  if (J.entrada !== null) return;
  for (const c of J.textos) { const [x, y] = aTela([c.x, c.y]); g.globalAlpha = Math.min(1, (1 - c.t) * 2); g.font = `700 ${34 + 8 * Math.min(1, c.t * 6)}px Bola`; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = '#4b2f5c'; g.lineJoin = 'round'; g.strokeText(c.s, x, y - 20 - c.t * 34); g.fillStyle = '#fff'; g.fillText(c.s, x, y - 20 - c.t * 34); g.globalAlpha = 1; }
}
/** A dónde sube el hilo: a su carrete; el arcoíris y el del globo, directo a la prenda. */
function destino(h) { if (h.color >= ARCO) return [W / 2, sa + 50 + prendaT() * 0.6]; const k = J.ranuras.indexOf(h.color); return k < 0 ? null : [xRanura(k), yCarrete() - hCarrete() * 0.05]; }
function pintarEspera() { for (const i of J.van) { const h = J.n.hilos[i], m = J.marcas[i]; if (J.vis[i] >= h.largo || !m || J.corre[i] || m.t < 0.28 || h.color === GLOBO) continue; const q = destino(h); if (q) hebraEnEspera(aTela(punto(h, J.vis[i])), q, tono(C(h.color))); } }
/** Hilo que quedó trabado: sigue tirante hasta su carrete y tiembla, listo para salir. */
function hebraEnEspera(P, Q, tn) {
  g.globalAlpha = 0.6; // no compite con los hilos de la mesa
  const dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy) || 1, f = 1 + Math.max(0, (J.maxVale || 1) - 1) * 0.3, a = quieto ? 0 : Math.sin(reloj * 38 + P[0]) * f; g.lineCap = 'round';
  for (const [w, c, y, d] of [[6, 'rgba(75,40,95,0.14)', 5], [6, tn.oscuro, 0], [4.6, tn.base, 0], [3.4, tn.claro, -0.3, [1.6, 3.6]]]) { g.strokeStyle = c; g.lineWidth = w * Math.min(1.2, esc); if (d) { g.setLineDash(d); g.lineCap = 'butt'; } g.beginPath(); g.moveTo(P[0], P[1] + y); g.quadraticCurveTo((P[0] + Q[0]) / 2 - (dy / L) * a, (P[1] + Q[1]) / 2 + (dx / L) * a + y, Q[0], Q[1]); g.stroke(); } g.setLineDash([]); g.globalAlpha = 1;
}
function puntaSuelta(h, s, b) {
  // La punta se levanta de la tela con una vuelta corta y las fibras abiertas.
  const p = punto(h, s), q = punto(h, Math.min(h.largo, s + 8)), a = Math.atan2(p[1] - q[1], p[0] - q[0]), tn = tono(CH(h));
  const late = J.van.includes(h.id) ? 0 : Math.sin(reloj * 3 + h.id) * 0.12;
  const pts = [[p[0], p[1]]]; let x = p[0], y = p[1], r = a; for (let i = 0; i < 5; i++) { r += 0.2 + late; x += Math.cos(r) * 3; y += Math.sin(r) * 3; pts.push([x, y]); }
  hebra(g, pts, 0, 5, tn, GROSOR, { sombra: [3, 6], brillo: b });
  g.strokeStyle = tn.claro; g.lineCap = 'round'; g.lineWidth = 1.8; for (const d of [-0.55, -0.2, 0.18, 0.5]) { g.beginPath(); g.moveTo(x + Math.cos(r + d) * 4, y + Math.sin(r + d) * 4); g.lineTo(x + Math.cos(r + d * 1.3) * 11, y + Math.sin(r + d * 1.3) * 11); g.stroke(); }
}
function pintarMuelle() {
  // Bolsa del pantalón: pespunte doble, remaches y los carretes disponibles.
  encaje(g, 0, W, yMuelle, 10); g.fillStyle = '#ff9fbc'; g.fillRect(0, yMuelle, W, hMuelle); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, yMuelle, W, 4);
  pespunte(g, 6, yMuelle + 9, W - 6, yMuelle + 9); pespunte(g, 6, yMuelle + 15, W - 6, yMuelle + 15);
}
/** Los carretes van al final: así el hilo entra por detrás. */
function pintarCarretes() {
  const tb = J.tiembla ? Math.sin(J.tiembla * 40) * 6 * J.tiembla : 0;
  J.ranuras.forEach((c, i) => {
    let lleno = 0; if (c !== null) { const hs = J.n.hilos.filter((h) => h.color === c); lleno = hs.reduce((a, h) => a + J.vis[h.id], 0) / hs.reduce((a, h) => a + h.largo, 0); lleno = 0.12 + lleno * 0.88; }
    carrete(g, xRanura(i) + tb, yCarrete(), hCarrete(), c === null ? null : C(c), lleno, J.giro[c] || 0);
    if (c !== null) boton(g, xRanura(i) + tb, yCarrete() + hCarrete() * 0.5 + 3, 8.5, C(c));
  });
}
let prendaC = null;
/** La prenda se teje punto por punto mientras corre el hilo: cada jalón se ve arriba. */
function prendaLista(px) {
  const av = J.n.colores.map((c) => { const hs = J.n.hilos.filter((h) => h.color === c), v = hs.reduce((a, h) => a + J.vis[h.id], 0) / hs.reduce((a, h) => a + h.largo, 0); return Math.max(J.cosido[c] || 0, J.entrada !== null ? 0 : v); });
  if (prendaC?.J !== J || prendaC.px !== px) prendaC = { J, px, a: enLasAgujas(J.prenda, J.n.colores.map(C), tono, px) };
  return prendaC.a.teje(av);
}
/** Al terminar, la prenda se muestra en grande y luego la gata la estrena, al centro. */
let gataC = null;
/** Detrás de la gata: la cosa del mapa que se está tiñendo (con su color subiendo) y la que sigue o la anterior. */
function escenario(g, cx, piso, alto, i, va = 1) {
  const q = cosaDe(i), L = cosasDe(capDe(i)), o = L[q.k ? q.k - 1 : 1], t = alto * 0.42, x = Math.min(alto * 0.42, cx - t * 0.5), de = color(q, i), a = color(q, i + 1);
  g.fillStyle = 'rgba(75,40,95,0.11)'; g.beginPath(); g.ellipse(cx, piso - 2, Math.min(alto * 0.62, cx - 6), alto * 0.05, 0, 0, 7); g.fill();
  tejido(g, o.id, cx + x, piso - t * 0.47, t, q.k ? 1 : 0); tejido(g, q.id, cx - x, piso - t * 0.47, t, de + (a - de) * va);
}
const finY = () => sa + (H < 620 ? 98 : 122), altoFin = () => Math.min(W * 1.2, H - finY() - (H < 620 ? 226 : 262) - (J?.dia != null ? (H < 620 ? 34 : 88) : 0)), tamFin = () => Math.min(W * 0.74, altoFin() * 0.84);
const ESTRENO = 1.9;
/** El lugar que se tiñe, entre dos franjas de mezclilla. `va`: cuánto del color nuevo ya subió. */
let panel = null;
function lugarFinal(u, va) {
  const i = J.idx ?? D.niv, y0 = sa + (H < 620 ? 82 : 96), B = finY() + altoFin() + 7, h = B - y0;
  if (!panel || panel.J !== J || panel.f !== fondo) { const l = document.createElement('canvas'); l.width = tela.width; l.height = Math.ceil(h * dpr); const k = l.getContext('2d'), p = postalDe(i, null, J.dia !== null, J.repite ? D.niv : i); k.scale(dpr, dpr); pintarPostal(k, W, h, h, p); panel = { J, f: fondo, l, q: J.idx === null || J.repite ? null : p.cosas.find((c) => c.actual) }; }
  g.save(); g.globalAlpha = Math.min(1, u * 2.2); g.drawImage(panel.l, 0, y0, W, h); const q = panel.q, m = Math.min(W, h * 1.05);
  if (q && va > 0) { const n = cosaDe(i), de = color(n, i), a = color(n, i + 1), t = q.t * m, s = quieto ? 1 : 1 + Math.sin(va * Math.PI) * 0.1; tejido(g, q.id, q.x * W, B - q.y * h - t * 0.47 * s, t * s, de + (a - de) * va); }
  encaje(g, 0, W, B + 17, -11); encaje(g, 0, W, y0 - 5, 10); g.fillStyle = '#ff9fbc'; g.fillRect(0, B, W, 17); g.fillRect(0, y0 - 5, W, 5); pespunte(g, 6, B + 9, W - 6, B + 9); g.restore();
}
/** El vecino del día, ya con todo su color, brinca de contento. */
function vecinoFinal(u, alto) {
  const id = vecino(), piso = finY() + alto, s = Math.max(0, (J.meneo || 0) - 0.5), brinco = s && !quieto ? Math.abs(Math.sin(Math.min(Math.PI * 3, s * 6))) * alto * 0.05 : 0, t = alto * 0.86;
  lugarFinal(u, 0); g.save(); g.globalAlpha = Math.min(1, u * 2.2); g.fillStyle = 'rgba(75,40,95,0.13)'; g.beginPath(); g.ellipse(W / 2, piso - 4, alto * 0.42, alto * 0.05, 0, 0, 7); g.fill();
  tejido(g, id, W / 2, piso - t * 0.47 - brinco, t, 1); if (s && !J.tenido) { J.tenido = 1; S.dorado(); vibra([12, 30, 20]); }
  g.restore();
}
function gataFinal(u) {
  const alto = altoFin(), px = Math.ceil(alto * dpr);
  if (!gataC || gataC.J !== J || gataC.px !== px) { const [l, p] = [true, false].map((ojos) => { const l = document.createElement('canvas'); l.width = Math.ceil(px * 0.94); l.height = Math.ceil(px * 1.16); gataVestida(l.getContext('2d'), l.width / 2, l.height * 0.988, px * 0.88, J.puesta || D.puesta, tono, { ojos }); return l; }); gataC = { J, px, l, p }; }
  const e = 1 - (1 - u) ** 3, salto = quieto ? 0 : Math.sin(u * Math.PI) * alto * 0.07, w = gataC.l.width / dpr, h = gataC.l.height / dpr;
  g.save(); g.globalAlpha = Math.min(1, u * 2.2); { const w = Math.max(0, Math.min(1, ((J.meneo || 0) - ESTRENO - 0.7) / 0.9)); lugarFinal(u, J.idx === null ? 0 : quieto ? 1 : w); if (w >= 1 && !J.tenido && J.idx !== null) { J.tenido = 1; S.color(3); } } g.translate(W / 2, finY() + alto - 9 - salto); g.scale(1 + (1 - e) * 0.12, 0.88 + e * 0.12); g.drawImage(parpadea() ? gataC.p : gataC.l, -w / 2, -h, w, h); g.restore();
}
/** Cada buen jalón tiñe una franja entera: lo andado entre lo que falta para la meta. */
function tinteVecino() {
  const k = J.jal.join(); if (J.tinteK !== k && !J.perdida) { const c = J.hecho ? [] : camino(J.n, J.est, J.jal, J.meta); J.tinteK = k; J.tinteA = J.hecho ? 1 : c ? J.jal.length / (J.jal.length + c.length) : 0; }
  const d = (J.tinteA || 0) - (J.tinte || 0); if (Math.abs(d) > 0.004) { J.tinte = quieto ? J.tinteA : (J.tinte || 0) + d * 0.07; sucio = true; } return J.tinte || 0;
}
function pintarVuelos(y0, t0) {
  for (const v of J.vuelos) if (v.t < 1) { const e = v.t * v.t * (3 - 2 * v.t), X = v.x + (W / 2 - v.x) * e, Y = v.y + (y0 + t0 / 2 - v.y) * e - Math.sin(e * Math.PI) * 30; g.save(); g.translate(X, Y); g.rotate(e * 6); carrete(g, 0, 0, hCarrete() * (1.15 - 0.6 * e), C(v.c), 1); g.restore(); }
}
function pintarPrendaArriba() {
  const tg = prendaT(), y0 = sa + 50, cabe = J.fin || avisoY === null || !$('.aviso') ? 1 : Math.max(0.42, Math.min(1, (avisoY - y0 - 4) / tg)); J.encoge = J.encoge === undefined || quieto ? cabe : J.encoge + (cabe - J.encoge) * 0.22; if (Math.abs(J.encoge - cabe) > 0.004) sucio = true; else J.encoge = cabe;
  const t0 = tg * J.encoge, x0 = (W - t0) / 2; let x = x0, y = y0, tt = t0, rot = 0, alfa = 1;
  if (J.dia !== null) {
    // El vecino espera arriba en lana cruda y cada hilo que sale le devuelve color.
    const e = 1 - (1 - J.fin) ** 3, A = altoFin(), T1 = A * 0.86; if (J.fin >= 1) { vecinoFinal(1, A); return; } const av = tinteVecino(); tt = t0 * 1.04 + (T1 - t0 * 1.04) * e;
    if (J.pulso) J.pulso = Math.max(0, J.pulso - 0.045); const pu = quieto ? 1 : 1 + 0.08 * Math.sin((J.pulso || 0) * Math.PI), y1 = y0 + t0 * 0.5, cy = y1 + (finY() + A - T1 * 0.47 - y1) * e; tejido(g, vecino(), W / 2, cy, tt * pu, J.fin ? av + (1 - av) * e : av); pintarVuelos(y0, t0); return;
  }
  if (J.fin) {
    // Primero la prenda sola y en grande; después vuela a la gata, que la estrena.
    const e = 1 - (1 - J.fin) ** 3, T1 = tamFin(), A = altoFin(), u = J.estrena ? Math.max(0, Math.min(1, ((J.meneo || 0) - ESTRENO) / 0.6)) : 0, f = u * u * (3 - 2 * u); if (u) { if (!J.miau) { J.miau = 1; if (J.dia === null) S.miau(); } gataFinal(u); if (u === 1) return; }
    const T2 = T1 * (1 - 0.55 * f), yf = finY() + (A - T1) * 0.4; tt = t0 + (T2 - t0) * e; x = (W - tt) / 2; y = y0 + (yf + (finY() + A * 0.5 - yf) * f - y0) * e; alfa = 1 - Math.min(1, Math.max(0, u - 0.35) / 0.4); rot = quieto ? 0 : Math.sin((J.meneo || 0) * 2.4) * 0.05 * e * (1 - f); }
  if (J.pulso) J.pulso = Math.max(0, J.pulso - 0.045); const pu = quieto ? 1 : 1 + 0.09 * Math.sin((J.pulso || 0) * Math.PI);
  g.save(); g.globalAlpha = alfa; g.translate(x + tt / 2, y); g.rotate(rot); if (pu !== 1) { g.translate(0, tt / 2); g.scale(pu, pu); g.translate(0, -tt / 2); } g.drawImage(prendaLista(Math.ceil((J.fin ? tamFin() : tg) * dpr)), -tt * 0.53, -tt * 0.02, tt * 1.06, tt * 1.06); g.restore();
  pintarVuelos(y0, t0);
}

/* ---------- Inicio: el nombre es un hilo ---------- */
const LETRAS = [572, 149, 562, 185, 550, 200, 537, 183, 533, 154, 533, 124, 530, 166, 514, 198, 494, 190, 486, 156, 498, 124, 518, 113, 532, 122, 506, 113, 488, 127, 474, 151, 460, 180, 446, 199, 434, 185, 434, 151, 428, 122, 414, 122, 400, 151, 394, 200, 394, 115, 398, 37, 410, 0, 422, 12, 416, 58, 396, 115, 368, 180, 352, 198, 332, 195, 320, 166, 328, 132, 350, 116, 364, 129, 350, 115, 330, 122, 314, 151, 302, 180, 286, 200, 273, 183, 269, 154, 269, 124, 266, 166, 250, 198, 230, 190, 222, 156, 234, 124, 254, 113, 268, 122, 242, 113, 224, 127, 210, 151, 194, 180, 178, 199, 166, 173, 163, 102, 166, 32, 176, -1, 186, 15, 182, 61, 164, 127, 142, 178, 128, 199, 116, 188, 112, 159, 112, 119, 104, 149, 90, 180, 76, 199, 64, 185, 64, 151, 58, 122, 44, 122, 30, 151, 24, 200, 24, 115, 28, 37, 40, 0, 52, 12, 46, 58, 26, 115, 0, 173], GROSOR_T = 21, ANCHO_T = 572, PUNTO_I = [114, 86];
let titulo = null;
/** La historia se cuenta hasta que se gana el primer nivel, y una vez a quien ya jugaba antes de que existiera. */
const porContar = () => (D.niv === 0 && !D.curso) || !D.vistos.cuento;
function armarTitulo() {
  const pts = curva(LETRAS), xs = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = i + 5; j < pts.length - 1; j++) { const [ax, ay] = pts[i], [bx, by] = pts[j]; if ((ax - bx) ** 2 + (ay - by) ** 2 > 64) continue; const ux = pts[i + 1][0] - ax, uy = pts[i + 1][1] - ay, vx = pts[j + 1][0] - bx, vy = pts[j + 1][1] - by, den = ux * vy - uy * vx; if (!den) continue; const a = ((bx - ax) * vy - (by - ay) * vx) / den, b = ((bx - ax) * uy - (by - ay) * ux) / den; if (a >= 0 && a < 1 && b >= 0 && b < 1 && Math.abs(den) > 3) xs.push(i + a); }
  titulo = { pts, xs, s: 0, u: quieto ? 9 : 0, nueva: porContar(), jala: false, arr: null, extra: null };
}
/** El enredo que se llevó los colores: hilos que cruzan el frente de la aldea. */
function armarExtra() {
  const { B, h } = titulo, c = (...q) => curva(q.map((v, i) => (i % 2 ? B - v * h : v * W)));
  titulo.extra = [
    [0, c(-.08, .20, .12, .10, .30, .21, .48, .07, .66, .17, .82, .06, 1.08, .15)], [5, c(1.08, .27, .90, .15, .72, .24, .55, .10, .36, .13, .20, .02, .06, .06)],
    [2, c(-.08, .05, .10, .17, .26, .04, .42, .16, .60, .03, .78, .14, .94, .03)], [4, c(.30, -.03, .37, .12, .52, .19, .69, .09, .80, .20, 1.08, .05)], [3, c(-.08, .30, .05, .22, .20, .27, .27, .14, .14, .04, .20, -.04)],
  ].map(([k, pts]) => ({ k, pts }));
}
/** u: cuánto del enredo ya salió, de 0 a 1. */
function pintarExtra(u = 1) {
  const w = Math.min(17, W * 0.04);
  titulo.extra.forEach((x, i) => { const n = x.pts.length - 1, v = Math.max(0, Math.min(1, u * 1.5 - i * 0.12)), s = n * v; if (s < 1) return; hebra(g, x.pts, 0, s, tono(x.k), w, { sombra: [2, 5] }); if (v < 1) return; if (x.pts[n][0] > 0 && x.pts[n][0] < W) boton(g, ...x.pts[n], w * 0.95, x.k); });
}
/** La portada tiene dos láminas del tamaño de la pantalla: la aldea con color y en lana cruda. El nombre va encima. */
const ESTRENA = { camisa: { id: 'camisa', c: [5, 1, 0] }, bufanda: { id: 'bufanda', c: [0, 1, 0] } };
function lamina(que, ojos = true) {
  const l = document.createElement('canvas'), G = g; l.width = tela.width; l.height = tela.height; g = l.getContext('2d'); g.drawImage(fondo, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const { B, h } = titulo, alto = Math.min(h * 0.74, W * 0.86), piso = B - h * 0.05;
  g.save(); g.beginPath(); g.rect(0, 0, W, B); g.clip(); pintarPostal(g, W, B, h, titulo.nueva ? postalDe(0, que) : postalDe(D.niv, null, visitas() > 0));
  gataVestida(g, W / 2, piso, alto, titulo.nueva ? (que ? ESTRENA : {}) : D.puesta, tono, { ojos, feliz: !titulo.nueva || !!que });
  const ult = !titulo.nueva && visitas() ? vecino(visitas() - 1) : null; if (ult) { const t = alto * 0.5, x = W * 0.83; g.fillStyle = 'rgba(75,40,95,0.13)'; g.beginPath(); g.ellipse(x, B - 5, t * 0.36, t * 0.06, 0, 0, 7); g.fill(); tejido(g, ult, x, B - 4 - t * 0.46, t, 1); }
  g.restore();
  // Abajo, la bolsa de mezclilla del juego con los letreros.
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(fondo, 0, B * dpr, l.width, l.height - B * dpr, 0, B * dpr, l.width, l.height - B * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g = G; return l;
}
/** Dibuja en otra lámina con las mismas funciones de la pantalla. */
function enCapa(l, f) { const G = g; g = l.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); f(); g = G; }
/** De vez en cuando la gata cierra los ojos: un parpadeo cada cuatro segundos y, a veces, dos. */
const parpadea = () => { if (quieto) return false; const s = reloj % 8.4; return (s > 3 && s < 3.14) || (s > 7.2 && s < 7.33) || (s > 7.5 && s < 7.62); };
function borde() { encaje(g, 0, W, titulo.B + 20, -12); g.fillStyle = '#ff9fbc'; g.fillRect(0, titulo.B, W, 20); pespunte(g, 6, titulo.B + 10, W - 6, titulo.B + 10); }
function nombre(tn, w) {
  const { e, x0, y0 } = titulo, n = titulo.pts.length - 1; g.save(); g.translate(x0, y0); g.scale(e, e); hebra(g, titulo.pts, titulo.s, n, tn, w, { sombra: [4, 9] });
  for (const i of [...titulo.xs].sort((a, b) => b - a)) encima(g, titulo.pts, i, 5, titulo.s, tn, w); boton(g, ...PUNTO_I, 15, 5); g.restore();
}
/** Primera vez: la aldea con todo su color, el enredo que se lo lleva y Dedal que voltea a ver. */
const CUENTO = { quieta: 1.6, baja: 1.7, fin: 3.4 };
function pintarTitulo() {
  const w = GROSOR_T * 1.15, tn = tono(1), n = titulo.pts.length - 1, tapa = (l) => { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(l, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  if (titulo.f !== fondo) { titulo.f = fondo; titulo.capa = null; titulo.e = Math.min((W - 84) / ANCHO_T, (H < 620 ? 0.44 : 0.62), 0.9); titulo.x0 = (W - ANCHO_T * titulo.e) / 2 - 4; titulo.y0 = sa + (H < 620 ? 50 : 60); if (!titulo.jala) titulo.B = Math.min($('.fondo')?.getBoundingClientRect().top - 34 || H, H * 0.82); titulo.h = titulo.B - titulo.y0 - 190 * titulo.e + 6; armarExtra(); }
  const conNombre = (l) => { if (!titulo.jala) enCapa(l, () => nombre(tn, w)); return l; };
  // El nombre va cosido a las láminas; al jalarlo se hacen de nuevo sin él.
  if (!titulo.capa) { const c = titulo.capa = { viva: titulo.nueva && titulo.u >= CUENTO.fin ? null : lamina(1), cruda: titulo.nueva ? lamina(0) : null }; for (const l of [c.viva, c.cruda]) if (l) conNombre(l); }
  const { viva, cruda } = titulo.capa, k = Math.max(0, Math.min(1, (titulo.u - CUENTO.quieta) / CUENTO.baja));
  const enredo = () => { g.save(); g.beginPath(); g.rect(0, 0, W, titulo.B); g.clip(); pintarExtra(k); g.restore(); };
  if (cruda && k === 1) { if (!titulo.capa.enredada) { enCapa(cruda, enredo); titulo.capa.enredada = true; } tapa(cruda); } else if (!cruda || !k) { tapa(viva); if (!cruda && parpadea()) tapa(titulo.capa.cierra = titulo.capa.cierra || conNombre(lamina(1, false))); }
  else {
    // Lo de arriba ya es lana cruda; abajo queda color, con la orilla deshilachada.
    const y = titulo.B * (k * 1.06 - 0.02), p = W / 26, Y = Math.max(0, Math.min(tela.height, Math.round((y + 8) * dpr))), a = Math.max(0, Y - Math.round(16 * dpr)); g.setTransform(1, 0, 0, 1, 0, 0);
    if (Y) g.drawImage(cruda, 0, 0, tela.width, Y, 0, 0, tela.width, Y); if (Y < tela.height) g.drawImage(viva, 0, Y, tela.width, tela.height - Y, 0, Y, tela.width, tela.height - Y); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (Y > a) { g.save(); g.beginPath(); g.moveTo(0, Y / dpr); for (let i = 0; i <= 26; i++) g.lineTo(i * p, y + (i % 2 ? 7 : -7)); g.lineTo(W, Y / dpr); g.closePath(); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(viva, 0, a, tela.width, Y - a, 0, a, tela.width, Y - a); g.restore(); } enredo();
  }
  borde(); if (titulo.jala && titulo.s < n) nombre(tn, w);
  if (titulo.jala) { const P = titulo.pts[Math.min(n, Math.floor(titulo.s))]; if (titulo.s < n) hebraAlAire([titulo.x0 + P[0] * titulo.e, titulo.y0 + P[1] * titulo.e], [W / 2, titulo.B + 40], tn, w * titulo.e, reloj, false); } else colgante(titulo.e, titulo.x0, titulo.y0, w, tn);
}
function colgante(e, x0, y0, w, tn) {
  const P = titulo.pts[0], Q = [x0 + P[0] * e, y0 + P[1] * e];
  // Punta suelta: cuelga, se mece e invita a jalarla.
  const m = quieto ? 0 : Math.sin(reloj * 2.2) * 9, d = titulo.arr, fin = d || [Q[0] - 26 + m, Q[1] + 58], pts = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24, v = 1 - u, c1 = [Q[0] + 26, Q[1] - 26], c2 = [Q[0] + 34 + m * 0.5, fin[1] - 34]; pts.push([v ** 3 * Q[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u ** 3 * fin[0], v ** 3 * Q[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u ** 3 * fin[1]]); }
  hebra(g, pts, 0, 24, tn, w * e, { sombra: [7, 13], alfa: 0.26 });
  const a = pts[24], b = pts[22], r = Math.atan2(a[1] - b[1], a[0] - b[0]); g.strokeStyle = tn.claro; g.lineCap = 'round'; g.lineWidth = 2.6; for (const k of [-0.6, -0.25, 0.1, 0.45]) { g.beginPath(); g.moveTo(a[0] + Math.cos(r + k) * 6, a[1] + Math.sin(r + k) * 6); g.lineTo(a[0] + Math.cos(r + k * 1.2) * 19, a[1] + Math.sin(r + k * 1.2) * 19); g.stroke(); }
  titulo.punta = a;
}
function jalarTitulo() { if (titulo.jala) return; S.despertar(); titulo.jala = true; D.vistos.cuento = 1; guardar(); titulo.u = 9; titulo.f = null; titulo.v = 90; vibra(15); S.toque(); capa.innerHTML = ''; sucio = true; }

/* ---------- Reloj ---------- */
let reloj = 0;
function cuadro(ms) {
  requestAnimationFrame(cuadro); if (window.hebra.mano) return; // las pruebas mueven el reloj
  // Si el teléfono no alcanza mientras corre un hilo, se dibuja con menos puntos.
  if (!lento && J && Object.values(J.corre).some(Boolean)) { cuadros++; if (ms - ultimo > 28) tardes++; if (cuadros >= 20) { if (tardes > 9) { lento = D.lento = true; guardar(); medir(); } cuadros = tardes = 0; } }
  const dt = Math.min(J?.fin ? 0.12 : 0.034, (ms - ultimo) / 1000 || 0); ultimo = ms; tic(dt);
}
function tic(dt) {
  if (document.hidden || hoja || H < 440) return;
  let vivo = false; reloj += dt;
  if (escena === 'inicio') {
    if (titulo.nueva && titulo.u < CUENTO.fin) { titulo.u += dt; if (titulo.u >= CUENTO.fin && titulo.capa) titulo.capa.viva = null; }
    if (titulo.jala) { const n = titulo.pts.length - 1; titulo.v = Math.min(1500, titulo.v + dt * 5000); titulo.s = Math.min(n, titulo.s + titulo.v * dt); S.roce(1, titulo.s / n); if (titulo.s >= n) { S.roce(0, 0); S.color(2); seguirJugando(); tic(0); return; } }
    vivo = !quieto || titulo.jala;
  } else if (escena === 'juego') vivo = avanzar(dt);
  if (!vivo && !sucio) { if (escena !== 'juego' || quieto || (reloj * 20 | 0) % 2) return; }
  sucio = false; if (window.hebra.mano === 'ciego') return;
  g.setTransform(1, 0, 0, 1, 0, 0); if (escena === 'juego' && J && !J.fin) {
    // De abajo hacia arriba: la tela, los hilos que esperan tirantes y el enredo.
    repararCapa(); g.drawImage(fondo, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0); pintarMuelle(); pintarEspera(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(capaT, 0, 0);
  } else if (escena !== 'inicio') g.drawImage(fondo, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (escena === 'inicio') pintarTitulo(); else if (J) { if (!J.fin) { pintarNudo(); pintarCarretes(); } pintarPrendaArriba(); pintarMeta(); if (J.combo && !J.fin) pintarCombo(); if (J.pelusas.length) pintarPelusas(); if (!J.fin) mano(); }
}
const DEDO = new Path2D('M8 13v-8.5a1.5 1.5 0 0 1 3 0v7.5v-2.5a1.500 1.500 0 1 1 3 0v1a1.500 1.500 0 0 1 3 0v1a1.500 1.500 0 0 1 3 0v4.500a6 6 0 0 1 -6 6h-2a6 6 0 0 1 -5 -2.700c-.312 -.479 -1.500 -2.500 -3.500 -6a1.500 1.500 0 0 1 .536 -2.022a1.867 1.867 0 0 1 2.280 .28z');
/** Una mano que toca el punto x,y. */
function dedo(x, y) {
  const k = (reloj * 0.8) % 1, baja = quieto ? 1 : k < 0.35 ? k / 0.35 : k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45;
  if (k > 0.35 || quieto) { g.globalAlpha = quieto ? 0.8 : 1 - (k - 0.35) / 0.65; g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.beginPath(); g.arc(x, y, 12 + (quieto ? 8 : (k - 0.35) * 46), 0, 7); g.stroke(); g.globalAlpha = 1; }
  const e = 2.5; g.save(); g.translate(x - 9.5 * e + (1 - baja) * 12, y - 3 * e + (1 - baja) * 20); g.scale(e, e); g.lineJoin = 'round';
  g.fillStyle = '#fff'; g.fill(DEDO); g.strokeStyle = '#4b2f5c'; g.lineWidth = 1; g.stroke(DEDO); g.beginPath(); g.moveTo(11, 9.5); g.lineTo(11, 13); g.moveTo(14, 10.5); g.lineTo(14, 13); g.moveTo(17, 11.5); g.lineTo(17, 13); g.stroke(); g.restore();
}
/** El primer nudo se enseña solo: la mano toca los que esperan y al final el que los sujeta. En los dos que siguen, solo aparece si alguien se queda quieto. */
let paso = null;
function guiar() {
  if (!J || J.idx === null || J.idx > (J.maxVale >= J.meta ? 7 : 2) || J.entrada !== null || J.fin || J.perdida || J.hecho || J.sugerido !== null || hayMovimiento()) return null;
  const lista = J.jal.length > 0 && J.maxVale >= J.meta; if (!guion() && (J.quieta || 0) < (lista ? 1.6 : 7)) return null;
  return camino(J.n, J.est, J.jal, J.meta)?.[0] ?? null;
}
function mano() {
  const i = guiar(); J.guia = i; if (i === null) return; const k = J.idx * 10 + J.jal.length;
  if (guion() && paso !== k) { paso = k; avisar(t(J.vale[i] >= J.meta ? 'a1b' : J.jal.length ? 'a1c' : 'a1')); }
  const h = J.n.hilos[i], [x, y] = aTela(punto(h, Math.min(h.largo - 10, J.vis[i] + 18))); dedo(x, y);
}

/* ---------- Toques ---------- */
/** El hilo del número de la pista que se tocó, aunque debajo haya un globo o la gata. */
function numeroEn(x, y) {
  if (J.sugerido === null || !J.plan) return null; const m = J.plan.length;
  for (let k = 0; k < m; k++) if ((k < 3 || (J.llega && k === m - 1)) && Math.hypot(J.sit[k][0] - x, J.sit[k][1] - y) < 17 && !J.van.includes(J.plan[k])) return J.plan[k];
  return null;
}
function hiloEn(px, py) {
  const x = (px - ox) / esc, y = (py - oy) / esc, num = numeroEn(x, y); if (num !== null) return num; for (const k in J.etis) if (Math.hypot(J.etis[k][0] - x, J.etis[k][1] - y) < J.etis[k][2] + 3 && !J.van.includes(+k)) return +k; let mejor = null, md = (22 / esc) ** 2;
  for (const h of J.n.hilos) { if (J.pos[h.id] >= h.largo || J.van.includes(h.id)) continue; for (let i = Math.floor(J.vis[h.id] / PASO); i < h.pts.length; i++) { const d = (h.pts[i][0] - x) ** 2 + (h.pts[i][1] - y) ** 2; if (d < md) { md = d; mejor = h.id; } } }
  // Si el dedo cayó más cerca de uno que ya está esperando, tocó ese y no el vecino.
  if (mejor !== null && md > 196) for (const i of J.van) { const h = J.n.hilos[i]; if (J.vis[i] < h.largo && h.pts.some((q, k) => k * PASO >= J.vis[i] && (q[0] - x) ** 2 + (q[1] - y) ** 2 < md * 0.3)) { mejor = null; break; } }
  // La punta suelta sobresale de la tela, y su etiqueta todavía más: también se pueden tocar.
  { let mp = mejor === null ? (34 / esc) ** 2 : Math.min((20 / esc) ** 2, md); for (const h of J.n.hilos) { if (J.pos[h.id] >= h.largo || J.van.includes(h.id)) continue; const a = punto(h, J.vis[h.id]), b = punto(h, Math.min(h.largo, J.vis[h.id] + 10)), l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, L = J.vale[h.id] > 1 && conNumeros() ? 34 : 14, d = (a[0] + ((a[0] - b[0]) / l) * L - x) ** 2 + (a[1] + ((a[1] - b[1]) / l) * L - y) ** 2, e = (a[0] - x) ** 2 + (a[1] - y) ** 2; if (Math.min(d, e) < mp) { mp = Math.min(d, e); mejor = h.id; } } }
  // En un cruce gana el hilo que se ve encima.
  if (mejor !== null) for (const [a, sa, b] of J.n.nivel.x) if (b === mejor && a !== b && !J.van.includes(a) && J.vis[a] < sa) { const p = punto(J.n.hilos[a], sa); if ((p[0] - x) ** 2 + (p[1] - y) ** 2 < 9 ** 2) return a; }
  return mejor;
}
/** ¿Tocó el globo o la gata dormida? Entonces se cuenta qué son, sin jalar el hilo de abajo. */
function adornoEn(px, py) {
  const x = (px - ox) / esc, y = (py - oy) / esc, { n } = J; if (numeroEn(x, y) !== null) return null;
  for (const i of n.globos) if (J.vis[i] < n.hilos[i].largo) { const p = punto(n.hilos[i], J.vis[i]); if (Math.hypot(Math.max(24, Math.min(ANCHO - 24, p[0])) - x, p[1] - 31 - y) < 25) return 'rGlobo'; }
  if (J.gata && !J.gata.ida) { const p = punto(n.hilos[n.gato[0]], n.gato[1]); if (Math.hypot(p[0] - x, p[1] - 4 - y) < 22 || Math.hypot(p[0] + 25 - x, p[1] - 19 - y) < 12) return 'gata'; }
  if (J.regalito && Math.hypot(J.regalito[0] - px, J.regalito[1] - py) < 24) return J.maxVale >= J.meta && J.jal.length ? 'rMas' : 'rMas0';
  for (const k in J.oculto) if (!J.contado) { const h = n.hilos[k], p = punto(h, (J.vis[k] + h.largo) / 2); if (Math.hypot(p[0] - x, p[1] - y) < 15) { J.contado = true; return 'oculto'; } }
  return null;
}
const contar = (k) => { S.toque(); vibra(8); if (k === 'gata') { S.miau(); J.gata.susto = reloj; } avisar(t(k, k === 'gata' ? { n: Math.max(1, J.n.gato[2] - salidos(J.n, J.pos)) } : { n: J.meta }), 5200); };
let baja = null, apunta = null;
/** Dejar el dedo sobre un hilo enseña, sin gastar nada, cuáles saldrían y dónde se trabaría. */
function mirar(i) {
  if (!J || J.fin || escena !== 'juego') return; const n = J.n, a = J.pos, b = reposo(n, [...J.jal, i]), h = n.hilos[i], tr = b[i] < h.largo ? traba(n, h, b) : null;
  J.mira = { i, van: n.hilos.filter((q) => b[q.id] >= q.largo && a[q.id] < q.largo).map((q) => q.id), en: tr ? tr.s : null, t: 0 }; J.quieta = 0; J.falla = null; vibra(10); S.toque(); sucio = true;
}
function soltar(e) { const p = apunta; apunta = null; if (!p) return; clearTimeout(p.t); if (!J) return; const larga = J.mira && !(e && e.timeStamp - p.de < 240); J.mira = null; sucio = true; if (larga) return; // en un teléfono lento manda lo que duró el toque, no el reloj
  if (e && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 26 && escena === 'juego' && !J.fin && !J.perdida) { const van = J.jal.length; jalar(p.h); if (J.jal.length > van) { jaloT = e.timeStamp; jaloP = [p.x, p.y]; } } }
addEventListener('pointercancel', () => soltar());
/* Un segundo toque muy seguido no debe caer en lo que acaba de aparecer: la vista nueva espera un momento. */
let vista = '', vistaT = -9999;
const claveVista = () => [escena, J?.nace || 0, J?.fin ? 1 : 0, hoja?.className || '', $('h2', hoja || capa)?.textContent || ''].join();
new MutationObserver(() => { const k = claveVista(); if (k !== vista) { vista = k; vistaT = performance.now(); } }).observe(document.body, { childList: true, subtree: true });
const recien = () => performance.now() - vistaT < 350 && !window.hebra.mano;
addEventListener('click', (e) => { if (e.isTrusted && e.detail && recien()) { e.stopPropagation(); e.preventDefault(); } }, true);
let jaloT = -9999, jaloP = [0, 0];
tela.addEventListener('pointerdown', (e) => {
  S.despertar(); baja = [e.clientX, e.clientY];
  if (escena === 'inicio') { if (!titulo?.punta) return; if (Math.hypot(e.clientX - titulo.punta[0], e.clientY - titulo.punta[1]) < 90) { titulo.arr = baja; sucio = true; } else if (titulo.nueva && titulo.u < CUENTO.fin) { titulo.u = CUENTO.fin; capa.classList.add('ya'); sucio = true; } return; }
  if (recien()) return;
  if (J.entrada !== null) { J.vis = [...J.pos]; J.entrada = null; alEntrar(); }
  if (J.fin && J.tapado && J.meneo > 0.4) { destapar(); sucio = true; return; } // quien tiene prisa toca y salen los botones
  if (J.fin || J.perdida || (J.falla && performance.now() - J.falla.de < 600)) return; // un toque de más no quiebra otra aguja
  const ad = adornoEn(e.clientX, e.clientY); if (ad) { contar(ad); return; }
  if (e.timeStamp - jaloT < 380 && Math.hypot(e.clientX - jaloP[0], e.clientY - jaloP[1]) < 26) return; // el segundo toque de un doble toque no se lleva el hilo de abajo
  const h = hiloEn(e.clientX, e.clientY); if (h !== null) { apunta = { h, de: e.timeStamp, x: e.clientX, y: e.clientY, t: setTimeout(() => mirar(h), 260) }; J.brillo[h] = 0.7; sucio = true; }
  else { const x = (e.clientX - ox) / esc, y = (e.clientY - oy) / esc; // tocó uno ya jalado: enseñar qué lo sujeta
    const gl = J.n.globos.find((i) => J.vis[i] < J.n.hilos[i].largo && J.n.hilos[i].pts.some((q, k) => k * PASO >= J.vis[i] && (q[0] - x) ** 2 + (q[1] - y) ** 2 < (20 / esc) ** 2)); if (gl !== undefined) { J.brillo[gl] = 1; contar('rGlobo'); return; }
    const p = J.jal.find((i) => J.marcas[i] && J.n.hilos[i].pts.some((q, k) => k * PASO >= J.vis[i] && (q[0] - x) ** 2 + (q[1] - y) ** 2 < (20 / esc) ** 2)); if (p !== undefined) { J.marcas[p] = { t: 0, tr: J.marcas[p].tr }; const tr = J.marcas[p].tr; if (tr.por !== undefined) J.brillo[tr.por] = 1; S.traba(); if (J.idx !== null && !J.fin && !J.hecho && !$('.aviso')) avisar(t(J.maxVale < J.meta ? 'espera' : guiaEst() ? 'masE' : 'esperaYa'), 3000); sucio = true; } else if (!J.jal.length || !quieto) { J.ondas = [...(J.ondas || []), { x: e.clientX, y: e.clientY, t: 0 }].slice(-4); } }
});
// Arrastrar también es jalar: el juego dice «jalá» y mucha gente estira el hilo.
tela.addEventListener('pointermove', (e) => { const p = apunta; if (!p || escena !== 'juego' || Math.hypot(e.clientX - p.x, e.clientY - p.y) < 26) return; if (J && J.mira && J.mira.t > 0.35) return; clearTimeout(p.t); apunta = null; if (!J || J.fin || J.perdida) return; J.mira = null; sucio = true; const van = J.jal.length; jalar(p.h); if (J.jal.length > van) { jaloT = e.timeStamp; jaloP = [e.clientX, e.clientY]; } });
tela.addEventListener('pointermove', (e) => { if (escena === 'inicio' && titulo?.arr && !titulo.jala) { titulo.arr = [e.clientX, e.clientY]; if (Math.hypot(e.clientX - baja[0], e.clientY - baja[1]) > 34) jalarTitulo(); sucio = true; } });
addEventListener('pointerup', (e) => { soltar(e); if (escena === 'inicio' && titulo && baja && !titulo.jala && titulo.arr) jalarTitulo(); baja = null; });
addEventListener('keydown', (e) => { if (escena === 'inicio' && (e.key === 'Enter' || e.key === ' ') && document.activeElement === document.body) jalarTitulo(); if (e.key === 'z' && escena === 'juego') deshacer(); });

/* ---------- Letreros y botones ---------- */
const ico = (n) => ICONOS[n];
const $ = (s, r = capa) => r.querySelector(s);
const on = (s, f) => { const b = $(s); if (b) b.onclick = (e) => { S.despertar(); f(e); }; };
let avisoT = 0, avisoDe = 0, avisoY = null, hoja = null;

/** Nudo i: los primeros vienen hechos; después el teléfono los inventa, ya comprobados. */
/** Después del último nivel siguen los de la segunda mitad vistos en espejo: de lado, de cabeza y las dos cosas. */
const girar = (nv, x, y) => ({ ...nv, t: nv.t.map(([c, p]) => [c, p.map((v, i) => (i % 2 ? (y ? ALTO - v : v) : x ? ANCHO - v : v))]) }), espejo = (nv) => girar(nv, true, false);
const nudoDe = (i) => { const N = CAMPANA.length; if (i < N) return CAMPANA[i]; const k = i - N, v = (Math.floor(k / 120) % 3) + 1; return girar(CAMPANA[80 + ((k * 37) % 120)], v & 1, v & 2); };
const coloresDe = (i) => { const k = Math.max(...nudoDe(i).t.map((q) => q[0]).filter((c) => c < ARCO)) + 1; return Array.from({ length: k }, (_, q) => paletaDe(i)[q]); };

/** La cosa que acaba de recuperar su color; si ya sale en Recuerdos, la que sigue. */
const cosaMapa = () => { const id = cosaDe(Math.max(0, cosaDe(D.niv).ini - 1)).id; return id === Object.keys(D.parches).pop() ? cosaDe(D.niv).id : id; };
/** El botón del idioma abre la lista: un toque de más no cambia nada. */
function elegirIdioma() {
  if ($('.lenguas')) { $('.lenguas').remove(); return; }
  const d = document.createElement('div'); d.className = 'lenguas'; d.innerHTML = Object.keys(T).map((l) => `<button data-l="${l}" aria-pressed="${l === lang}">${T[l].lang}</button>`).join(''); $('.portada').append(d);
  const fuera = (e) => { if (!d.isConnected) { removeEventListener('pointerdown', fuera, true); return; } if (e.target.closest('.lenguas, #idi')) return; d.remove(); removeEventListener('pointerdown', fuera, true); if (e.type !== 'pointerdown' || !document.contains(capa)) return; e.stopPropagation(); const tapa = (q) => { q.stopPropagation(); q.preventDefault(); }; addEventListener('click', tapa, { capture: true, once: true }); setTimeout(() => removeEventListener('click', tapa, true), 700); }; addEventListener('pointerdown', fuera, true);
  d.onclick = (e) => { const l = e.target.dataset.l; if (!l) return; lang = D.lang = l; guardar(); document.documentElement.lang = l; pintarInicio(); };
}
/** Si los letreros cambian de alto (llegó la letra, otro idioma), la postal se acomoda. */
const mide = new ResizeObserver(() => { if (titulo && escena === 'inicio') { titulo.f = null; sucio = true; } });
function pintarInicio() {
  escena = 'inicio'; J = null; capa.classList.remove('ya', 'primero'); armarTitulo(); medir();
  const nuevoJ = porContar(), hecho = hechoHoy();
  capa.innerHTML = `<div class="barra portada"><button class="ico" id="idi" aria-label="${t('idioma')}" style="width:auto;padding:0 12px;font-weight:700">${lang.toUpperCase()}</button><button class="ico" id="aj" aria-label="${t('ajustes')}">${ico('ajustes')}</button></div>
  <div class="fondo">${nuevoJ ? `<h1 class="erase">${t('erase')}</h1><div class="cuento"><h1>${t('intro')}</h1><p>${t('tira')}</p><button class="eti" id="ti">${t('empezar')}</button></div>` : `<div class="fila">${D.niv < VISITA ? '' : hecho ? manana(vecino(visitas())) : `<button class="eti chica visita" id="hoy"><img alt="" src="${imagen('c-' + vecino())}"><span>${t('hoy')}<small>${vec(vecino())}: “${vec(vecino(), 1)}”</small></span></button>`}</div><div class="fila losas"><button class="losa" id="map"><img alt="" src="${imagen('d-' + (D.niv ? cosaMapa() : 'casa'))}"><span>${t('mapa')}</span></button>${D.niv ? `<button class="losa" id="ves"><canvas></canvas><span>${t('ropa')}</span></button>` : ''}${D.niv > 4 ? `<button class="losa" id="rec"><img alt="" src="${imagen(Object.keys(D.parches).length ? 'd-' + Object.keys(D.parches).pop() : visitas() ? 'd-' + vecino(visitas() - 1) : 'c-florecita')}"><span>${t('parchesT')}</span></button>` : ''}${D.loca ? `<button class="losa" id="loc"><canvas></canvas><span>${t('loca').split(':')[0]}</span></button>` : ''}</div>`}</div>`;
  if (nuevoJ && D.vistos.cuento) { titulo.u = CUENTO.fin; capa.classList.add('ya'); } // el cuento se ve una sola vez
  if (!nuevoJ) { $('.fondo').insertAdjacentHTML('afterbegin', `<button class="eti" id="ti">${D.pend ? t('abrirRegalo') : D.finCap !== null ? t('verRecuerdo') : `${t('seguir')} · ${t('nudo', { n: D.niv + 1 })}`}</button>`); }
  on('#ti', D.pend || D.finCap !== null ? pasoSiguiente : jalarTitulo); mide.disconnect(); mide.observe($('.fondo'));
  on('#aj', abrirAjustes); on('#idi', elegirIdioma);
  on('#hoy', jugarDia); on('#loc', rondaLoca); on('#ves', abrirVestidor); on('#rec', () => abrirParches(true)); on('#map', () => abrirMapa()); losas(); S.ambiente(D.estilo, ambienteDe(D.niv)); sucio = true;
}

/** Los dibujos de los botones de la portada: la última prenda y un carrete. */
function losas() {
  const pon = (s, f) => { const c = $(s + ' canvas'); if (!c) return; c.width = c.height = 52 * dpr; const k = c.getContext('2d'); k.scale(dpr, dpr); f(k); };
  if (D.niv) pon('#ves', (k) => { const n = D.niv - 1; pintarPrenda(k, piezaDe(prendaDe(n).id), 0, 0, 52, coloresDe(n), tono); }); pon('#loc', (k) => carrete(k, 26, 26, 46, 0, 1));
}
const AGUJA = '<svg viewBox="0 0 12 30"><path d="M6 1C8 1 8.600 3 8.400 7L6.500 28.500Q6 30 5.500 28.500L3.600 7C3.400 3 4 1 6 1z" fill="currentColor"/><path d="M6 3.500v4" stroke="#4b2f5c" stroke-width="1.500" stroke-linecap="round"/></svg>';
function pintarHud() {
  const hayAviso = $('.aviso')?.outerHTML || '';
  const y = yCarrete();
  capa.innerHTML = `<div class="barra"><button class="ico" id="ini" aria-label="${t('inicio')}">${ico('inicio')}</button><div class="num" ${J.idx !== null ? '' : 'style="font-size:17px"'}></div><span class="derecha">${conAgujas() ? `<span class="agujas" aria-label="${t('agujas', { n: AGUJAS - J.fallos })}">${Array.from({ length: AGUJAS }, (_, k) => `<i class="${k >= AGUJAS - J.fallos ? 'rota' : ''}">${AGUJA}</i>`).join('')}</span>` : ''}<button class="ico" id="otra" aria-label="${t('otra')}" ${J.jal.length ? '' : 'disabled'}>${ico('otra')}</button></span></div>
  <div class="lado" style="left:4px;top:${y - 36}px"><button class="ico" id="des" aria-label="${t('deshacer')}" ${J.jal.length || J.antes ? '' : 'disabled'}>${ico('deshacer')}</button><span>${t('deshacer')}</span></div>
  <div class="lado" style="right:4px;top:${y - 36}px"><button class="ico" id="pis" aria-label="${t('pista')}">${ico('pista')}</button><span>${t('pista')}</span></div>${hayAviso}`;
  if (J.idx !== null && J.idx < 2) capa.classList.add('primero'); else capa.classList.remove('primero');
  if (J.loca) { capa.querySelectorAll('.lado, .derecha').forEach((e) => { e.style.visibility = 'hidden'; }); on('#ini', () => { S.roce(0, 0); pintarInicio(); }); pintarReloj(); return; }
  $('.num').innerHTML = J.idx !== null ? `${t('nudo', { n: J.idx + 1 })}<small>${D.seguidos > 2 && J.idx >= VISITA && J.limpio ? t('seguidos', { n: D.seguidos }) : T[lang].caps[capDe(J.idx).id]}</small>` : t('hoy');
  $('.num').style.cssText += ';position:absolute;left:52px;width:auto;text-align:left';
  on('#ini', salir); on('#des', deshacer); on('#pis', darPista); on('#otra', () => { if (!J.jal.length || J.fin || J.perdida) return; if (J.jal.length > 1 && !(performance.now() - J.pideOtra < 4500)) { J.pideOtra = performance.now(); S.toque(); avisar(t('seguroOtra'), 4500); $('#otra').animate([{ transform: 'none' }, { transform: 'scale(1.25) rotate(-40deg)' }, { transform: 'none' }], 420); return; } const antes = J.jal; regresar([]); J.antes = antes; guardarCurso(); pintarHud(); avisar(`${t('otraVezDe')}${conAgujas() && J.fallos ? ' ' + t('quedanAg', { n: AGUJAS - J.fallos }) : ''}`, 5200); });
}
/** Al salir con la meta ya lograda, el nivel cuenta como terminado aunque falte la fiesta. */
function salir() { S.roce(0, 0); if (J && !J.loca && !J.fin && J.hecho) { J.logro = 1; J.mejorCadena = Math.max(J.mejorCadena, J.meta); ganar(); } const y = J?.mapaY; pintarInicio(); if (y !== undefined) { abrirMapa(); hoja.scrollTop = y; } }
/** Los avisos van sobre la prenda, nunca sobre los hilos ni la meta. Se quitan con un toque. */
function avisar(s, ms = 0) {
  const repite = $('.aviso > span')?.innerHTML; quitarAviso(); avisoDe = performance.now(); capa.insertAdjacentHTML('beforeend', `<div class="aviso" style="bottom:${J && !J.fin ? H - mesaY() + 34 : hMuelle}px"><span>${s}</span></div>`); avisoY = $('.aviso').getBoundingClientRect().top - ($('.aviso em') ? 20 : 0); sucio = true; if (ms) avisoT = setTimeout(quitarAviso, ms);
  if (repite === $('.aviso > span').innerHTML) $('.aviso > span').animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }], 320); // el mismo aviso otra vez: que se note que respondió
}
capa.addEventListener('pointerdown', (e) => { if (e.target.closest('.aviso') && !hoja) { e.preventDefault(); quitarAviso(); } });
function quitarAviso() { clearTimeout(avisoT); $('.aviso')?.remove(); avisoY = null; sucio = true; }
function alEntrar() {
  sucio = true; if (!J.jal.length) {
    if (guion()) return; // lo cuenta mano()
    if (J.dia !== null) { const id = vecino(); avisar(`<em><b>${vec(id)}</b>${vec(id, 1)}</em>`, 6000); $('.aviso').classList.add('habla'); return; }
    const estrena = [['rGlobo', J.n.globos.length], ['rCarrete', J.n.extra !== null], ['rLazo', J.n.nivel.l], ['rArco', J.n.hilos.some((h) => h.color === ARCO)], ['rTijera', J.n.tijera], ['rOvillo', J.n.ovillo]].find(([k, hay]) => hay && !D.vistos[k]);
    if (estrena) { D.vistos[estrena[0]] = 1; guardar(); avisar(t(estrena[0]), 8000); } else if (Object.keys(J.oculto).length && !D.vistos.oculto) { D.vistos.oculto = 1; guardar(); avisar(t('oculto'), 5200); } else if (J.oro !== null && (D.vistos.oro || 0) < 2) { D.vistos.oro = (D.vistos.oro || 0) + 1; guardar(); avisar(t('oro'), 5200); }
    else if (J.n.nivel.p && !D.vistos.alf0) { D.vistos.alf0 = 1; guardar(); avisar(t('alf', { c: T[lang].col[C(J.n.nivel.p[0][2])] }), 5200); } else if (J.gata && !D.vistos.gata) { D.vistos.gata = 1; guardar(); avisar(t('gata', { n: J.n.gato[2] }), 5200); } else if (conAgujas() && !D.vistos.agu) { D.vistos.agu = 1; guardar(); avisar(t('agu0'), 6000); quebrar(AGUJAS); } else if (J.idx === 1) avisar(t('a2', { n: J.meta }), 6000); else if (J.idx === 10 && !D.vistos.sinNum) { D.vistos.sinNum = 1; guardar(); avisar(t('sinNum'), 5600); } else if (J.idx === 2) avisar(t('b1', { n: J.n.carretes }), 6000); 
  }
}
/** Qué le pasó al pueblo con este nivel. */
function avance(i) { const q = cosaDe(i); return i + 1 >= q.fin ? t('tenida', { o: nombreCosa(q) }) : porPintar(q, q.fin - i - 1); }
const porPintar = (q, n) => t(n === 1 ? 'falta1' : 'faltan', { o: nombreCosa(q), n });
/** En un mismo lugar puede haber dos pinos: el segundo se llama «Pino 2». */
const nombreCosa = (q) => { const v = new Set(); for (let i = capDe(q.ini).ini; i < q.ini; i++) if (cosaDe(i).id === q.id) v.add(cosaDe(i).ini); return T[lang].dib[q.id] + (v.size ? ` ${v.size + 1}` : ''); };
/** Quién viene mañana: se ve, pero todavía sin color. */
const manana = (id) => `<div class="manana"><i><img alt="" src="${imagen('c-' + id)}"><img alt="" class="sueno" src="${imagen('d-' + id)}"></i><span>${t('manana', { v: minus(vec(id)) })}<small>“${vec(id, 1)}”</small></span></div>`;
/** El letrero del final va debajo de la gata, sin pisar los botones. También al girar el teléfono. */
function acomodarFinal() { const g1 = $('.gana'); if (!g1) return; const y = finY() + altoFin() + (H < 620 ? 6 : 4), sobre = y + g1.offsetHeight + 6 - $('.fondo').getBoundingClientRect().top; g1.style.top = y - Math.max(0, sobre) + 'px'; }
function ganar() {
  const dia = J.dia !== null; quitarAviso(); S.triunfo(); vibra([20, 40, 20, 40, 60]);
  const nuevoN = dia ? !D.dias[hoyClave()] : J.idx >= D.niv, cap = dia ? null : capDe(J.idx), acaba = nuevoN && !dia && J.idx === cap.ini + cap.n - 1;
  J.repite = !dia && !nuevoN; const sobra = J.mejorCadena > J.meta; if (nuevoN) { D.regalo += dia ? 2 : 1 + (J.oroOk ? 1 : 0) + (sobra ? 1 : 0); if (acaba) D.finCap = cap.k; if (D.regalo >= LLENO) { D.regalo -= LLENO; D.pend = regaloNum(D.accs.length); } }
  if (dia) D.dias[hoyClave()] = J.limpio ? 2 : 1; else { if (J.logro) D.limpios[J.idx] = 1; D.niv = Math.max(D.niv, J.idx + 1); }
  if (nuevoN && !dia && J.idx > 1) { D.seguidos = J.limpio ? D.seguidos + 1 : 0; D.seguidosMax = Math.max(D.seguidosMax, D.seguidos); }
  const regalo = nuevoN && (acaba || D.pend); if (dia) D.cursoDia = null; else if (nuevoN) D.curso = null; if (!dia && nuevoN) D.puesta = poner(D.puesta, { id: J.prenda.id, c: J.n.colores.map(C) }); J.puesta = J.repite ? poner(D.puesta, { id: J.prenda.id, c: J.n.colores.map(C) }) : D.puesta; { const q = { ...J.puesta }; for (const id of ({ pantalon: ['chaqueta'], falda: ['chaqueta'], camisa: ['pantalon', 'falda'] })[J.prenda.id] || []) delete q[id]; J.puesta = q; } /* la recién hecha se estrena a la vista */ J.estrena = true; guardar();
  const lista = !dia && nuevoN && J.idx + 1 === cosaDe(J.idx).fin, det = dia || lista || !(J.oroOk || sobra) ? '' : J.oroOk ? t('oroOk') : t('sobra', { n: J.mejorCadena });
  const quien = dia && vecino(), sigue = dia && vecino(visitas()), loca = !dia && J.idx % 10 === 4 && J.idx > 9; if (loca) { D.loca = true; guardar(); }
  capa.innerHTML = `<div class="gana" style="top:${finY() + altoFin() + (H < 620 ? 6 : 4)}px"><h1>${dia ? vec(quien) : T[lang].pr[J.prenda.id]}</h1><p class="${dia ? '' : 'pueblo'}">${dia ? `“${vec(quien, 2)}”` : J.idx === 0 && !J.repite ? t('ropa1') : det || (J.repite ? (J.limpio ? t('limpio') : '') : avance(J.idx))}</p>${dia ? manana(sigue) : ''}</div>
  <div class="cual">${dia ? t('hoy') : t('nudo', { n: J.idx + 1 })}${nuevoN && D.niv > 1 ? `<div class="cajita"><canvas id="caj"></canvas>${Array.from({ length: LLENO }, (_, i) => `<i class="${D.pend || i < D.regalo ? 'si' : ''}"></i>`).join('')}</div>` : ''}</div>
  <div class="barra" style="right:auto"><button class="ico" id="ini" aria-label="${t('inicio')}">${ico('inicio')}</button></div>
  <div class="fondo tarda"><button class="eti" id="sig" disabled>${D.pend && regalo ? t('abrirRegalo') : acaba ? t('verRecuerdo') : dia ? t('seguir') : J.repite ? `${t('seguir')} · ${t('nudo', { n: D.niv + 1 })}` : t('siguiente')}</button><div class="fila" ${dia ? 'hidden' : D.niv < 5 ? 'style="visibility:hidden"' : ''}>${!dia && D.niv >= VISITA && !hechoHoy() ? `<button class="eti chica visita" id="vis" disabled><img alt="" src="${imagen('c-' + vecino())}"><span>${t('prende')}<small>${vec(vecino())}</small></span></button>` : `<button class="eti chica" id="ves" disabled>${t('vestir')}</button>`}${loca ? `<button class="liso" id="lok" disabled>${t('loca').split(':')[0]}</button>` : D.niv < VISITA ? '' : `<button class="liso" id="com" disabled>${t('compartir')}</button>`}</div></div>`;
  acomodarFinal();
  J.tapado = true; const k = $('#caj'); if (k) { k.width = k.height = 44 * dpr; const q = k.getContext('2d'); q.scale(dpr, dpr); pintarCaja(q, 22, 20, 46); }
  on('#ini', salir); on('#lok', rondaLoca); on('#sig', () => { pasoSiguiente(); }); on('#ves', abrirVestidor); on('#vis', jugarDia); on('#com', compartir);
}
/* ---------- Ronda loca: 30 segundos sin límite de carretes ---------- */
function tableroLoco() { const i = 14 + Math.floor(Math.random() * 90), nv = CAMPANA[i], c = new Set(nv.t.map((q) => q[0])).size; return c > 6 || nv.g || nv.p || nv.l || nv.c || nv.o !== undefined || nv.e !== undefined || nv.t.some((q) => q[0] >= ARCO) ? tableroLoco() : { ...nv, k: c }; }
function rondaLoca() { D.loca = true; nuevo(tableroLoco(), { idx: null, loca: { t: 30, puntos: 0, tableros: 0 } }); avisar(t('locaYa')); }
function siguienteLoca() { const L = J.loca; L.tableros++; const f = J.toques; S.color(4); nuevo(tableroLoco(), { idx: null, loca: L }); J.toques = f; }
function pintarReloj() { const e = $('.num'); if (e) { e.innerHTML = `<span class="tiempo">${Math.ceil(J.loca.t)}</span> <b>${J.loca.puntos === 1 ? t('hilo1') : t('hilos', { n: J.loca.puntos })}</b>`; e.classList.add('loca'); e.style.cssText = ''; } }
function finLoca() {
  const L = J.loca, rec = L.puntos > D.locaMax; if (rec) D.locaMax = L.puntos; guardar(); J.fin = 1; S.roce(0, 0); S.triunfo(); vibra([20, 40, 60]); for (const c of J.n.colores) J.cosido[c] = 1; J.vuelos = []; J.textos = [];
  capa.innerHTML = `<div class="gana" style="top:${finY() + altoFin() + 8}px"><h1>${L.puntos === 1 ? t('hilo1') : t('hilos', { n: L.puntos })}</h1><p>${rec ? t('record') : t('mejor', { n: D.locaMax })}</p></div><div class="fondo tarda"><button class="eti" id="otraL" disabled>${t('otraVez')}</button><div class="fila"><button class="liso" id="sigL" disabled>${t('seguir')} · ${t('nudo', { n: D.niv + 1 })}</button></div></div>`;
  J.estrena = false; J.meneo = 0; J.tapado = true; on('#otraL', rondaLoca); on('#sigL', seguirJugando); sucio = true;
}
/** Después de ganar: el regalo, el recuerdo si terminó el capítulo, y a seguir. */
function pasoSiguiente() {
  if (D.pend) abrirRegalo(D.pend, null, pasoSiguiente);
  else if (D.finCap !== null) { const k = D.finCap, id = recuerdoDe(k); D.finCap = null; abrirRegalo(null, id, () => abrirMapa(k), t('finCap', { l: T[lang].caps[CAPS[k % CAPS.length].id].replace(/^(El|La|The) /, (a) => a.toLowerCase()) })); }
  else { cerrarHoja(); seguirJugando(); }
}
/** La caja se abre sola. acc: accesorio que la gata se pone ahí mismo; parche: recuerdo del capítulo. */
function abrirRegalo(acc, parche, despues, tit = t('regalo')) {
  if (acc) { D.accs.push(acc); D.puesta = poner(D.puesta, acc); D.pend = null; } else D.parches[parche] = Math.min(2, (D.parches[parche] || 0) + 1);
  gataC = null; if (titulo) titulo.capa = null; guardar();
  abrirHoja(tit, `<div class="regalo"><canvas id="cre"></canvas><h3 id="nre">&nbsp;</h3><p id="cua">&nbsp;</p></div><div class="fila"><button class="eti" id="sig2" style="visibility:hidden">${acc ? t('siguiente') : t('alMapa')}</button></div>`);
  deMezclilla(); const c = $('#cre', hoja), L = Math.min(W - 8, H * 0.62, 480), k = c.getContext('2d'); c.width = c.height = L * dpr; c.style.cssText = `width:${L}px;height:${L}px`; c.parentElement.style.paddingTop = Math.max(0, (H - sa - sb - 56 - L - 190) / 2) + 'px'; c.insertAdjacentHTML('beforebegin', '<i class="rayos"></i>');
  const alto = L * 0.83, yg = L * 0.97, sin = acc && quitar(D.puesta, acc.id); let u = 0, t0 = 0, abierta = false;
  const hoy = hoja, sac = (v) => 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2, tramo = (a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));
  const lam = (p) => { const l = document.createElement('canvas'); l.width = l.height = L * dpr; const q = l.getContext('2d'); q.scale(dpr, dpr); escenario(q, L / 2, yg - 2, alto, Math.max(0, D.niv - 1)); gataVestida(q, L / 2, yg, alto, p, tono); return l; }; const antes = acc && lam(sin), luego = acc && lam(D.puesta);
  // Tiempos en segundos: tiembla, se abre, sale el regalo y, si es de la gata, se lo pone.
  const pinta = () => {
    k.setTransform(dpr, 0, 0, dpr, 0, 0); k.clearRect(0, 0, L, L); const ab = tramo(0.8, 1.5), sale = tramo(1.0, 1.5), va = acc ? tramo(2.5, 3) : 0;
    if (acc && va > 0) { k.globalAlpha = va < 1 ? va : 1; k.drawImage(va < 1 ? antes : luego, 0, 0, L, L); k.globalAlpha = 1; }
    if (u < 1.5) pintarCaja(k, L / 2 + (u < 0.8 ? Math.sin(u * 34) * 5 * u : 0), L * 0.5, L * 0.72, ab);
    if (sale > 0 && va < 1) { const e = sac(sale), y = L * 0.46, r1 = L * 0.4; k.globalAlpha = 1 - va; k.strokeStyle = 'rgba(232,147,58,.8)'; k.lineWidth = 5; k.lineCap = 'round'; for (let q = 0; q < 14; q++) { const a = (q * Math.PI) / 7 + u * 0.12, r = r1 * (0.7 + 0.3 * sale); k.beginPath(); k.moveTo(L / 2 + Math.cos(a) * r, y + Math.sin(a) * r); k.lineTo(L / 2 + Math.cos(a) * (r + 16 * sale), y + Math.sin(a) * (r + 16 * sale)); k.stroke(); } k.globalAlpha = 1;
      const a = Math.max(1, L * 0.56 * e * (1 - va * 0.55)), Y = y + (yg - alto * 0.72 - y) * va; if (acc) pintarPrenda(k, piezaDe(acc.id), L / 2 - a / 2, Y - a / 2, a, acc.c, tono); else pintarParche(k, parche, L / 2, y, a, D.parches[parche]); }
  };
  const nombre = () => { if (abierta) return; abierta = true; setTimeout(() => { $('#sig2', hoy).style.visibility = ''; }, window.hebra.mano ? 0 : acc ? 1300 : 700); S.regalo(); vibra([12, 40, 12, 40, 30]); $('#nre', hoy).textContent = acc ? T[lang].acc[acc.id] : T[lang].dib[parche]; $('#cua', hoy).textContent = acc ? t('estrena') : D.parches[parche] > 1 ? t('conOro') : t('van', { n: PARCHES.filter((d) => D.parches[d]).length, m: PARCHES.length }); };
  const FIN = acc ? 3 : 1.6, acabar = () => { u = FIN; nombre(); pinta(); };
  const paso = (ms) => { if (hoja !== hoy || u >= FIN) return; t0 = t0 || ms; u = Math.min(FIN, (ms - t0) / 1000); if (u > 1) nombre(); pinta(); if (u >= 2.95 && acc && !hoy.miau) { hoy.miau = 1; S.miau(); } requestAnimationFrame(paso); };
  if (window.hebra.mano || quieto) acabar(); else { pinta(); requestAnimationFrame(paso); }
  c.onclick = () => { if (u < 1) { t0 -= (1 - u) * 1000; } else acabar(); }; $('#sig2', hoja).onclick = () => { if (u < 1) t0 -= (1 - u) * 1000; else if (u < FIN - 0.5) acabar(); else despues(); };
  $('#cer', hoja).onclick = () => { if (u < 1) { acabar(); return; } cerrarHoja(); if (!J || J.fin) pintarInicio(); };
}
/* ---------- Mapa ---------- */
/** El pueblo de lana: un lugar por pantalla, de abajo hacia arriba. Lo que se jugó desde la última visita se tiñe a la vista. */
function abrirMapa(llega = null) {
  const kA = capDe(D.niv).k, tope = Math.max(CAPS.length - 1, kA + 1), A = Math.min(W, 520), antes = Math.min(D.mapaNiv, D.niv); D.mapaNiv = D.niv; guardar();
  const Hs = Math.round(Math.max(380, Math.min(A * 1.72, H - sa - sb - 56 - 108))), u = A / 100, v = Hs / 140, m = Math.min(u, v), img = imagen;
  let h = ''; for (let k = tope; k >= 0; k--) {
    const c = capNum(k), L = cosasDe(c), ya = D.niv >= c.ini, hechas = L.filter((q) => D.niv >= q.fin).length;
    h += `<section class="lugar" data-c="${k}" style="height:${Hs}px"><canvas></canvas>${k === kA ? '<canvas class="crudo"></canvas>' : ''}${[...L].sort((a, b) => a.y - b.y).map((q) => `<button class="cosa ${D.niv >= q.ini && D.niv < q.fin ? 'toca' : ''}" data-q="${q.k}" aria-label="${T[lang].dib[q.id]}, ${t('nudo', { n: q.ini + 1 })}" style="left:${q.x * u - q.t * m * 0.53}px;top:${q.y * v - q.t * m * 1.0}px;width:${q.t * m * 1.06}px;height:${q.t * m * 1.06}px"><img loading="lazy" alt="" src="${img('c-' + q.id)}"><img loading="lazy" alt="" class="tinte" src="${img('d-' + q.id)}" style="clip-path:${recorte(color(q, antes))}">${D.niv >= q.ini && D.niv < q.fin ? `<img alt="" class="sueno" src="${img('d-' + q.id)}">` : ''}</button>`).join('')}
      ${L.map((q) => { const [x, y] = pieDe(q), aqui = D.niv >= q.ini && D.niv < q.fin, ok = D.niv >= q.fin; return `<i class="nodo ${ok ? 'ok' : aqui ? 'aqui' : ''}" style="left:${x * u}px;top:${y * v}px">${ok ? '' : aqui ? D.niv + 1 : ''}</i>`; }).join('')}
      <div class="letrero"><small>${t('capitulo', { n: k + 1 })}</small>${T[lang].caps[c.id]}${ya ? `<em>${hechas}/${L.length}</em>` : ''}</div>${k === kA && D.niv >= VISITA ? `<button class="focos" aria-label="${t('hoy')}">${focos()}${`<b class="${hechoHoy() ? 'ya' : ''}"><img alt="" src="${imagen('c-' + (hechoHoy() ? vecino(visitas()) : vecino()))}">${hechoHoy() ? t('manana1') : t('prende')}</b>`}</button>` : ''}</section>`;
  }
  const abajo = pieDe(cosaDe(D.niv))[1] > 104, paseo = [2, 1, 0].map((q) => visitas() - 1 - q).map((q, i) => q < 0 || (abajo && !i) ? '' : `<button class="vive" data-v="${VECINOS[q % VECINOS.length]}" aria-label="${vec(VECINOS[q % VECINOS.length])}" style="left:${(62 + i * 14) * u - 9 * m}px;top:${138 * v - 18 * m}px;width:${18 * m}px;height:${18 * m}px"><img alt="" src="${img('d-' + VECINOS[q % VECINOS.length])}"></button>`).join('');
  h = h.replace(`data-c="${kA}" style="height:${Hs}px">`, (a) => a + '<!--v-->'); h = h.replace('<!--v-->', paseo);
  abrirHoja(t('mapa'), `<div class="mapa" style="width:${A}px">${h}<canvas id="ged"></canvas></div><div class="pie">${llega !== null ? '' : `<p>${D.niv === 2 ? t('mapa1') : porPintar(cosaDe(D.niv), cosaDe(D.niv).fin - D.niv)}</p>`}<button class="eti" id="sig2">${llega !== null ? t('vamos', { l: T[lang].caps[capNum(llega + 1).id] }) : t('jugar', { n: D.niv + 1 })}</button>${llega !== null || D.niv < VISITA ? '' : `<button class="eti chica" id="par">${t('parchesT')}</button>`}</div>`);
  hoja.classList.add('conMapa', 'tela'); const hj = hoja, lugarEl = (k) => $(`[data-c="${k}"]`, hj);
  const pinta = (el) => { const q = capNum(+el.dataset.c), e = Math.min(2, dpr); el.querySelectorAll('canvas').forEach((c, j) => { c.width = A * e; c.height = Hs * e; const k = c.getContext('2d'); k.scale(e, e); pintarLugar(k, q, A, Hs, D.niv, j ? true : undefined); }); };
  // Solo existen los fondos que se ven; los demás sueltan su memoria.
  mapaListo.then(() => { if (hoja !== hj) return; const ve = new IntersectionObserver((l) => { for (const { isIntersecting: si, target: el } of l) { if (si && !el.dataset.v) { el.dataset.v = 1; pinta(el); } else if (!si && el.dataset.v) { delete el.dataset.v; el.querySelectorAll('canvas').forEach((c) => { c.width = c.height = 0; }); } } }, { root: hj, rootMargin: '300px' }); hj.querySelectorAll('.lugar').forEach((el) => ve.observe(el)); });
  const jugar = (i) => { const y = hj.scrollTop; S.toque(); cerrarHoja(); if (i === D.niv) seguirJugando(); else { nuevo(nudoDe(i), { idx: i }); J.mapaY = y; } };
  for (const el of hj.querySelectorAll('.cosa')) el.onclick = () => {
    const q = cosasDe(capNum(+el.closest('.lugar').dataset.c))[+el.dataset.q]; S.despertar(); $('.elige', hj)?.remove();
    if (D.niv < q.ini) { S.nones(); decir(t('cerrado', { n: q.ini })); return; }
    S.suelta(q.k); vibra(8); if (!quieto) el.animate([{ transform: 'none' }, { transform: 'scale(1.1,.9)' }, { transform: 'scale(.94,1.1) rotate(-3deg)' }, { transform: 'scale(1.03,.98) rotate(2deg)' }, { transform: 'none' }], 480);
    const l = []; for (let i = q.ini; i < Math.min(q.fin, D.niv + 1); i++) if (nudoDe(i)) l.push(i);
    const d = document.createElement('div'); d.className = 'elige'; d.innerHTML = `<b>${nombreCosa(q)}</b>${l.map((i) => `<button data-i="${i}" class="${i === D.niv ? 'va' : ''}">${i + 1}</button>`).join('')}`; hj.append(d); d.style.bottom = $('.pie', hj).offsetHeight + 12 + 'px'; d.dataset.y = hj.scrollTop; for (const b of d.querySelectorAll('button')) b.onclick = () => jugar(+b.dataset.i);
  };
  for (const b of hj.querySelectorAll('.vive')) b.onclick = () => { S.despertar(); S.suelta(4); vibra(8); if (!quieto) b.animate([{ transform: 'none' }, { transform: 'translateY(-14px) rotate(-6deg)' }, { transform: 'none' }], 380); decir(vec(b.dataset.v, 2)); };
  hj.addEventListener('scroll', () => { const d = $('.elige', hj); if (d && Math.abs(hj.scrollTop - d.dataset.y) > 60) d.remove(); }, { passive: true });
  // Los botones del camino hacen lo mismo que la cosa que tienen al lado.
  for (const e of hj.querySelectorAll('.lugar')) e.querySelectorAll('.nodo').forEach((n, k) => { n.onclick = (v) => { v.stopPropagation(); $(`.cosa[data-q="${cosasDe(capNum(+e.dataset.c))[k].k}"]`, e)?.click(); }; });
  $('.mapa', hj).addEventListener('click', (e) => { if (!e.target.closest('.cosa')) $('.elige', hj)?.remove(); });
  const f = $('.focos', hj); if (f) f.onclick = () => { if (hechoHoy()) { S.color(2); decir(t('manana', { v: minus(vec(vecino(visitas()))) })); } else { cerrarHoja(); jugarDia(); } };
  // Dedal espera junto a lo que toca teñir.
  const ged = $('#ged', hj), al = Math.round(26 * m), gw = Math.round(al * 0.94); ged.width = gw * dpr; ged.height = (al + 8) * dpr; ged.style.cssText = `width:${gw}px;height:${al + 8}px`; { const k = ged.getContext('2d'); k.scale(dpr, dpr); gataVestida(k, gw / 2, al + 4, al, D.puesta, tono); }
  const lugar = (i) => { const c = capDe(i), q = cosaDe(i), [x, y] = pieDe(q); return [x * u + (q.x < 50 ? 10 : -10 - gw), lugarEl(c.k).offsetTop + y * v - al + 6]; };
  const B = lugar(D.niv), Z = llega !== null ? lugar(D.niv - 1) : B, poner1 = (p) => { ged.style.left = p[0] + 'px'; ged.style.top = p[1] + 'px'; }, ver = (k) => lugarEl(k).offsetTop;
  poner1(Z); hj.scrollTop = ver(llega ?? kA); const crudo = $('.crudo', hj); crudo.style.clipPath = recorteCrudo(0); if (llega === null) crudo.remove();
  const tenir = () => { hj.querySelectorAll('.cosa').forEach((el) => { const q = cosasDe(capNum(+el.closest('.lugar').dataset.c))[+el.dataset.q]; $('.tinte', el).style.clipPath = recorte(color(q, D.niv)); }); };
  if (quieto || window.hebra.mano) { tenir(); poner1(B); hj.scrollTop = ver(kA); crudo.remove(); }
  else {
    setTimeout(() => { if (hoja !== hj) return; if (antes < D.niv) S.color(3); tenir(); }, 450);
    if (llega !== null) {
      // El lugar terminado festeja: cada cosa brinca con su nota y se le cose el letrero.
      setTimeout(() => { if (hoja !== hj) return; const sec = lugarEl(llega), L = [...sec.querySelectorAll('.cosa')].sort((a, b) => a.dataset.q - b.dataset.q); L.forEach((el, i) => { setTimeout(() => S.suelta(i % 8), i * 90); el.animate([{ transform: 'none' }, { transform: 'scale(1.12,.86)' }, { transform: 'translateY(-16px) scale(.95,1.1)' }, { transform: 'scale(1.05,.95)' }, { transform: 'none' }], { duration: 520, delay: i * 90 }); }); const b = document.createElement('div'); b.className = 'cosido'; b.textContent = t('lugarListo', { l: T[lang].caps[capNum(llega).id] }); sec.append(b); S.dorado(); vibra([12, 40, 12, 40, 30]); }, 1650);
      setTimeout(() => { if (hoja !== hj) return; S.miau(); const n = 34; ged.animate(Array.from({ length: n + 1 }, (_, i) => { const w = i / n; return { left: Z[0] + (B[0] - Z[0]) * w + 'px', top: Z[1] + (B[1] - Z[1]) * w - Math.abs(Math.sin(w * Math.PI * 4)) * 16 + 'px' }; }), { duration: 1700 }); poner1(B); hj.scrollTo({ top: ver(kA), behavior: 'smooth' }); crudo.style.clipPath = recorteCrudo(1); setTimeout(() => S.dorado(), 1500); }, 3900); }
  }
  $('#sig2', hj).onclick = () => { cerrarHoja(); seguirJugando(); }; if (llega === null) { const b = $('#par', hj); if (b) b.onclick = () => abrirParches(); } else $('#cer', hj).onclick = () => { cerrarHoja(); pintarInicio(); };
}
/** La guirnalda: un foco por vecino recibido, de siete en siete. Los días sin jugar no dejan huecos. */
function focos() {
  const C1 = ['#D9402F', '#F6BE33', '#3E93C4', '#F08DAF', '#3C9A66', '#EE8233', '#8E62C4'], v = visitas(), llenos = v && v % 7 === 0 && hechoHoy() ? 7 : v % 7; let s = '';
  for (let i = 0; i < 7; i++) { const x = 20 + i * 30, y = 7 + Math.sin(((i + 0.5) / 7) * Math.PI) * 11, si = i < llenos; s += `<g class="${si ? 'si' : ''} ${i === llenos && !hechoHoy() ? 'hoy' : ''}"><rect x="${x - 3}" y="${y}" width="6" height="6" fill="#2B3042"/><ellipse cx="${x}" cy="${y + 17}" rx="10.5" ry="12.5" fill="${si ? C1[i] : '#F3EEDF'}"/></g>`; }
  return `<svg viewBox="0 0 220 54"><path d="M0 4Q110 38 220 4" fill="none" stroke="#F3EEDF" stroke-width="3.4"/>${s}</svg>`;
}
function abrirParches(deInicio) {
  abrirHoja(t('parchesT'), `<p>${t('parches', { n: PARCHES.filter((d) => D.parches[d]).length, m: PARCHES.length })}</p><section class="album">${CAPS.map((c) => { const d = c.dib.at(-1); return `<figure class="${D.parches[d] ? 'si' : ''}"><canvas data-d="${d}"></canvas><figcaption>${D.parches[d] ? T[lang].dib[d] : T[lang].caps[c.id]}</figcaption></figure>`; }).join('')}</section><h3>${t('vecinos')}</h3><p>${t('vecN', { n: Math.min(visitas(), VECINOS.length), m: VECINOS.length })}</p><section class="album gente">${VECINOS.map((id, i) => { const si = i < visitas(), sig = i === visitas(); return `<figure class="${si ? 'si' : 'lejos'}"><img loading="lazy" alt="" src="${imagen((si ? 'd-' : 'c-') + id)}"><figcaption>${si || sig ? vec(id) : '?'}</figcaption></figure>`; }).join('')}</section>`);
  deMezclilla(); const h = hoja; mapaListo.then(() => { for (const c of h.querySelectorAll('[data-d]')) { const a = 130; c.width = c.height = a * dpr; const k = c.getContext('2d'), d = c.dataset.d; k.scale(dpr, dpr); if (D.parches[d]) pintarParche(k, d, a / 2, a / 2, a * 0.92, D.parches[d]); else { const toca = capDe(D.niv).dib.at(-1) === d; k.strokeStyle = toca ? '#f2a900' : '#e8cdb4'; k.lineWidth = toca ? 4 : 2.5; k.setLineDash([7, 6]); k.beginPath(); k.arc(a / 2, a / 2, a * 0.44, 0, 7); k.stroke(); k.globalAlpha = toca ? 1 : 0.5; tejido(k, d, a / 2, a / 2, a * (toca ? 0.7 : 0.6), 0); } } });
  h.querySelectorAll('figure').forEach((f, i) => { f.onclick = () => { const si = f.classList.contains('si'), c = CAPS[i], v = VECINOS[i - CAPS.length]; S.despertar(); vibra(8); if (si) { S.suelta(i % 8); if (!quieto) f.animate([{ transform: 'none' }, { transform: 'scale(1.07) rotate(-3deg)' }, { transform: 'scale(.98) rotate(2deg)' }, { transform: 'none' }], 420); decir(c ? t('recDe', { l: T[lang].caps[c.id] }) : vec(v, 2)); } else if (c && D.finCap !== null && capNum(i).k === D.finCap) { cerrarHoja(); pasoSiguiente(); } else { S.nones(); decir(c ? t('recFalta', { n: capNum(i).ini + capNum(i).n }) : i - CAPS.length === visitas() ? t(hechoHoy() ? 'manana' : 'hoyV', { v: hechoHoy() ? minus(vec(v)) : vec(v) }) : t('unoDia')); } }; });
  if (!deInicio) $('#cer', hoja).onclick = () => abrirMapa();
}
/** Postal de 1080x1350 con la prenda terminada. */
function postal() {
  const c = document.createElement('canvas'), A = 1080, B = 1350; c.width = A; c.height = B; const k = c.getContext('2d');
  k.fillStyle = k.createPattern(mezclilla(256, (J && J.idx !== null ? capDe(J.idx) : CAPS[0]).tela), 'repeat'); k.save(); k.scale(1.5, 1.5); k.fillRect(0, 0, A, B); k.restore();
  const luz = k.createRadialGradient(A / 2, 560, 0, A / 2, 560, 900); luz.addColorStop(0, 'rgba(255,255,255,.45)'); luz.addColorStop(1, 'rgba(75,40,95,0.25)'); k.fillStyle = luz; k.fillRect(0, 0, A, B);
  for (const y of [40, 56]) { pespunte(k, 40, y, A - 40, y, 5); pespunte(k, 40, B - y, A - 40, B - y, 5); }
  gataVestida(k, A / 2, 838, 730, D.puesta, tono);
  k.textAlign = 'center'; k.fillStyle = '#4b2f5c'; k.font = '700 84px Bola'; k.fillText(J && Object.keys(D.puesta).length ? T[lang].pr[J.prenda.id] : 'Dedal', A / 2, 935);
  k.fillStyle = '#C2366B'; k.font = '700 62px Bola'; k.fillText(!J ? t('nudo', { n: Math.max(1, D.niv) }) : J.idx !== null ? `${t('nudo', { n: J.idx + 1 })}${J.limpio && J.idx ? ' · ' + t('limpio') : ''}` : t('hoy'), A / 2, 1012);
  const pts = titulo.pts, n = pts.length - 1; k.save(); k.translate(A / 2 - ANCHO_T * 0.45, 1062); k.scale(0.9, 0.9); hebra(k, pts, 0, n, tono(1), GROSOR_T, { sombra: [3, 7] }); for (const i of [...titulo.xs].sort((a, b) => b - a)) encima(k, pts, i, 5, 0, tono(1), GROSOR_T); boton(k, ...PUNTO_I, 15, 0); k.restore();
  return c;
}
async function compartir() {
  const c = postal(), texto = J ? t('texto', { p: T[lang].pr[J.prenda.id], n: J.idx !== null ? t('nudo', { n: J.idx + 1 }) : t('hoy') }) : t('textoGata'), url = c.toDataURL('image/jpeg', 0.9);
  try {
    if (CAP) { const F = await CAP.registerPlugin('Filesystem').writeFile({ path: 'hilacha.jpg', data: url.split(',')[1], directory: 'CACHE' }); await CAP.registerPlugin('Share').share({ text: texto, files: [F.uri] }); return; }
    const f = new File([await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9))], 'hilacha.jpg', { type: 'image/jpeg' });
    if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], text: texto }); return; }
  } catch (e) { if (e?.name === 'AbortError' || /cancel/i.test(e?.message || '')) return; }
  // Aquí no se puede mandar directo: se enseña la imagen para guardarla.
  const ropero = !!(hoja && $('#nada', hoja));
  abrirHoja(t('compartir'), `<p style="margin-bottom:12px">${t(window.IMAGENES ? 'guardaDedo' : 'guardala')}</p><img alt="Dedal" src="${url}" style="width:100%;display:block;-webkit-touch-callout:default;user-select:auto">${window.IMAGENES ? '' : `<a class="eti baja" download="hilacha.jpg" href="${url}">${t('guardaImg')}</a>`}`);
  { const b = $('.baja', hoja); if (b) b.addEventListener('click', () => decir(t('guardada'))); }
  if (ropero) $('#cer', hoja).onclick = abrirVestidor;
}
async function seguirJugando() {
  const c = D.curso, i = D.niv, sigue = c && c.idx === i; let nv = nudoDe(i);
  nuevo(nv, { idx: i, ...(sigue ? { jalados: c.jal, limpio: c.limpio, fallos: c.fallos || 0, ocu: c.ocu } : {}) }); if (sigue && c.est) verUltimo();
  if (sigue) recuperable(c);
}
/** Lo que se quitó con «empezar de nuevo» se puede recuperar aunque se haya cerrado la app. */
/** Vuelve a marcar el que va de último, si estaba a la vista al salir. */
const verUltimo = () => { const v = J.meta && !J.hecho && J.jal.length ? camino(J.n, J.est, J.jal, J.meta) : null; if (v && v.length > 1 && !guiaEst()) J.falla = { mal: null, van: [], ultimo: v[v.length - 1], t: 0, bajo: [], de: 0 }; };
const recuperable = (c) => { if (c.antes && !J.jal.length) { J.antes = c.antes; guardarCurso(); pintarHud(); } };
/** Las primeras visitas son suaves: nudos de la campaña vistos en un espejo. */
const SUAVES = [4, 6, 5, 8];
function jugarDia() {
  const n = visitas(), suave = n < SUAVES.length && !hechoHoy(), d = suave ? 1000 + n : ((numDia() % DIARIOS.length) + DIARIOS.length) % DIARIOS.length, c = D.cursoDia, sigue = c && c.dia === d;
  nuevo(suave ? espejo(CAMPANA[SUAVES[n]]) : DIARIOS[d], { dia: d, jalados: sigue ? c.jal : [], limpio: sigue ? c.limpio : true, fallos: (sigue && c.fallos) || 0 });
  if (sigue) recuperable(c);
}

/** Las hojas de la gata van sobre la misma mezclilla del juego. */
let telaHoja = '';
function deMezclilla() { telaHoja = telaHoja || `url(${mezclilla(256, CAPS[0].tela).toDataURL('image/jpeg', 0.85)})`; hoja.classList.add('tela'); hoja.style.backgroundImage = telaHoja; }
/** Un letrero corto encima de la hoja abierta. */
function decir(s) { $('.dice', hoja)?.remove(); const d = document.createElement('div'); d.className = 'dice'; d.innerHTML = `<span>${s}</span>`; hoja.append(d); setTimeout(() => d.remove(), 2600); }
function abrirHoja(tit, html) { const habia = !!hoja; cerrarHoja(); hoja = document.createElement('div'); hoja.className = habia ? 'hoja sigue' : 'hoja'; hoja.innerHTML = `<div class="barra"><button class="ico" id="cer" aria-label="${t('cerrar')}">${ico('cerrar')}</button><h2>${tit}</h2><span class="ico"></span></div><div class="cuerpo">${html}</div>`; capa.append(hoja); $('#cer', hoja).onclick = () => { cerrarHoja(); if (!J || J.fin) (J && J.fin && escena === 'juego' ? 0 : pintarInicio()); }; S.roce(0, 0); }
let cerrada = 0; // un toque doble en la X no debe apretar lo que queda debajo
capa.addEventListener('click', (e) => { if (!hoja && performance.now() - cerrada < 320) { e.stopPropagation(); e.preventDefault(); } }, true);
function cerrarHoja() { if (hoja) { cerrada = performance.now(); hoja.remove(); hoja = null; sucio = true; } }
/** Vestidor: la gata arriba; abajo los regalos y todas las prendas terminadas. Se tocan para poner o quitar. */
function abrirVestidor() {
  const cosas = [...D.accs].reverse(), vistas = new Set(); for (const q of D.diarias) { const k = q.id + q.c.join(); if (!vistas.has(k)) { vistas.add(k); cosas.push(q); } } for (let n = D.niv - 1; n >= 0; n--) { const q = { id: prendaDe(n).id, c: coloresDe(n) }, k = q.id + q.c.join(); if (!vistas.has(k)) { vistas.add(k); cosas.push(q); } }
  abrirHoja(t('vestir'), `<div class="espejo"><canvas id="esp"></canvas></div><div class="fila aire"><button class="liso" id="nada">${t('desvestir')}</button><button class="liso" id="com2">${t('compartir')}</button></div><div class="ropa">${cosas.map((q, i) => `<button data-n="${i}" aria-label="${T[lang].pr[q.id] || T[lang].acc[q.id]}"><canvas></canvas></button>`).join('')}</div>`);
  deMezclilla(); const esp = $('#esp', hoja), alto = Math.round(Math.min(380, H * 0.44)), ancho = Math.min(W, 560);
  const igual = (q) => { const p = D.puesta[q.id]; return !!p && p.c.join() === q.c.join(); };
  const pintar = () => {
    esp.width = ancho * dpr; esp.height = alto * dpr; esp.style.cssText = `width:${ancho}px;height:${alto}px`; const k = esp.getContext('2d'); k.scale(dpr, dpr); pintarPostal(k, ancho, alto, alto * 0.86, postalDe(Math.max(0, D.niv - 1), null, false, D.niv)); gataVestida(k, ancho / 2, alto - 5, alto * 0.86, D.puesta, tono);
    for (const b of hoja.querySelectorAll('[data-n]')) b.setAttribute('aria-pressed', igual(cosas[+b.dataset.n]));
    $('#nada', hoja).textContent = t(D.previa && !Object.keys(D.puesta).length ? 'devestir' : 'desvestir');
  };
  const cambiar = (q) => { D.puesta = q; guardar(); S.despertar(); S.color(1); vibra(8); pintar(); if (!quieto) esp.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], 260); if (titulo) titulo.capa = null; gataC = null; if (J && J.fin) J.puesta = q; };
  const ve = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { ve.unobserve(e.target); const c = e.target.firstChild, q = cosas[+e.target.dataset.n], a = c.clientWidth; c.width = c.height = a * dpr; const k = c.getContext('2d'); k.scale(dpr, dpr); pintarPrenda(k, piezaDe(q.id), a * 0.05, a * 0.04, a * 0.9, q.c, tono); } }, { rootMargin: '300px' });
  for (const b of hoja.querySelectorAll('[data-n]')) { ve.observe(b); b.onclick = () => { const q = cosas[+b.dataset.n]; cambiar(igual(q) ? quitar(D.puesta, q.id) : poner(D.puesta, q)); }; }
  $('#nada', hoja).onclick = () => { const vacia = !Object.keys(D.puesta).length, v = vacia && D.previa ? D.previa : {}; if (!vacia) D.previa = D.puesta; cambiar(v); }; $('#com2', hoja).onclick = compartir; pintar();
}
/** Reiniciar pide confirmar en una ventana aparte: no se puede deshacer. Los ajustes se quedan como están. */
function confirmarReinicio() {
  const v = document.createElement('div'); v.className = 'velo'; v.innerHTML = `<div class="pregunta" role="alertdialog" aria-modal="true" aria-labelledby="pr1" aria-describedby="pr2"><i class="ramo">${['margarita', 'florecita', 'margarita'].map((q) => `<img alt="" src="${imagen('d-' + q)}">`).join('')}</i><h3 id="pr1">${t('seguro')}</h3><p id="pr2">${t('pierdes')}</p><button class="eti" id="no">${t('dejar')}</button><button class="reinicia" id="si">${t('siBorrar')}</button></div>`;
  hoja.append(v); $('#no', v).focus({ preventScroll: true }); $('#no', v).onclick = () => v.remove(); v.onclick = (e) => { if (e.target === v) v.remove(); };
  $('#si', v).onclick = () => { const { sonido, musica, estilo, vibra } = D; D = { ...VACIO, limpios: {}, dias: {}, vistos: {}, puesta: {}, parches: {}, accs: [], diarias: [], sonido, musica, estilo, vibra, lang }; J = null; guardar(); cerrarHoja(); pintarInicio(); };
}
/** Las reglas que llegan jugando; el instructivo las suma cuando ya se conocieron. */
const REGLAS = ['oculto', 'rGlobo', 'rCarrete', 'rLazo', 'rArco', 'rTijera', 'rOvillo'];
function abrirAjustes() {
  const sino = (k) => `<span class="sel"><button data-k="${k}" class="sw" role="switch" aria-checked="${!!D[k]}" aria-label="${t(k)}"></button></span>`;
  abrirHoja(t('ajustes'), `<div class="op"><b>${t('sonido')}</b>${sino('sonido')}</div><div class="op"><b>${t('musica')}</b><span class="sel">${['alegre', 'calma', 'no'].map((m) => `<button data-m="${m}" aria-pressed="${(D.musica ? D.estilo : 'no') === m}">${m === 'no' ? t('sinMus') : t(m)}</button>`).join('')}</span></div><div class="op"><b>${t('vibra')}</b>${sino('vibra')}</div><div class="op"><b>${t('idioma')}</b><span class="sel">${Object.keys(T).map((l) => `<button data-l="${l}" aria-pressed="${l === lang}">${T[l].lang}</button>`).join('')}</span></div><div class="op"><b>${t('borrar')}</b><button class="reinicia" id="borra">${t('reinicia')}</button></div><h3 style="margin-top:26px">${t('como')}</h3><p class="meta1">${t('mapa1')}</p><ol class="guia">${GUIA.map((_, i) => (i > 5 && !D.vistos[REGLAS[i - 6]] ? '' : `<li><canvas data-g="${i}" aria-hidden="true"></canvas><span>${t(REGLAS[i - 6] || 'r' + (i + 1))}</span></li>`)).join('')}</ol><p class="ayuda">${t('r7')}</p>${window.IMAGENES ? '' : `<a class="op" href="privacidad.html#${lang}">${t('privacidad')}</a><a class="op" href="licencias.html">${t('licencias')}</a>`}<p class="nota">${t('creditos')}</p>`);
  hoja.querySelectorAll('a.op').forEach((a) => { a.onclick = () => { try { sessionStorage.ajustes = 1; } catch { /* sin memoria */ } }; });
  dibujarGuia(hoja, Math.min(3, devicePixelRatio || 1));
  hoja.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { D[b.dataset.k] = !D[b.dataset.k]; guardar(); S.sonar(D.sonido); abrirAjustes(); }; });
  hoja.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { const m = b.dataset.m; D.musica = m !== 'no'; if (D.musica) D.estilo = m; guardar(); S.despertar(); S.musica(D.musica); S.ambiente(D.estilo); abrirAjustes(); }; });
  hoja.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { lang = D.lang = b.dataset.l; document.documentElement.lang = lang; guardar(); abrirAjustes(); }; });
  $('#borra', hoja).onclick = confirmarReinicio;
}

/** Botón Atrás de Android: cierra la hoja, luego vuelve al inicio, luego sale. */
function atras() { const v = $('.velo', hoja || document); if (v) { v.remove(); return true; } if ($('.lenguas')) { $('.lenguas').remove(); return true; } if (hoja) { $('#cer', hoja)?.click(); return true; } if (escena === 'juego') { salir(); return true; } return false; }
// En el navegador, el botón Atrás del teléfono hace lo mismo que en la app en vez de salirse.
if (!CAP) { const marca = () => { try { if (history.state !== 'hilacha') history.pushState('hilacha', ''); } catch { /* sin historial */ } }; addEventListener('pointerdown', marca); addEventListener('popstate', () => { if (atras()) marca(); else history.back(); }); }
if (CAP) { const A = CAP.registerPlugin('App'); A.addListener('backButton', () => { if (!atras()) A.exitApp(); }); }

addEventListener('resize', () => { medir(); if (hoja) $('.elige', hoja)?.remove(); if (titulo) titulo.f = null; if (escena === 'juego' && !J.fin) { pintarHud(); const a = $('.aviso'); if (a) { a.style.bottom = H - mesaY() + 34 + 'px'; avisoY = a.getBoundingClientRect().top - ($('.aviso em') ? 20 : 0); } } else if (escena === 'juego') acomodarFinal(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { S.roce(0, 0); S.dormir(); } });
window.hebra = { mapa: abrirMapa, parches: abrirParches, vestir: () => abrirVestidor(), mano: false, punta: () => titulo.punta, aPantalla: (i, s) => aTela(punto(J.n.hilos[i], s)), get J() { return J; }, get D() { return D; }, jalar, deshacer, darPista, tic, ir: (i) => nuevo(nudoDe(i), { idx: i, entrada: false }), postal, dia: jugarDia, loca: rondaLoca, get escena() { return escena; } };
document.documentElement.lang = lang;
document.fonts?.ready.then(() => { sucio = true; });
const mapaListo = new Promise((si) => { setTimeout(() => cargarMapa([...new Set([vecino(), vecino(Math.max(0, visitas() - 1)), ...DIBUJOS])]).then(() => { if (titulo) titulo.capa = null; sucio = true; si(); }, si), 0); });
Promise.all([cargar(), cargarMapa(!porContar() ? postalDe(D.niv).cosas.map((q) => q.id).concat(visitas() ? vecino(visitas() - 1) : []) : DE_PORTADA)]).then(() => { pintarInicio(); try { if (sessionStorage.ajustes) { delete sessionStorage.ajustes; if (!porContar()) abrirAjustes(); } } catch { /* sin memoria */ } window.hebra.lista = true; requestAnimationFrame(cuadro); });
