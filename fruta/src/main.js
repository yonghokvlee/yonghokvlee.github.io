import './antes.js'; // primero: lo que le falta a los teléfonos viejos
import 'pixi.js/unsafe-eval'; // sin eval: algunas páginas y aplicaciones lo prohíben
import { Application } from 'pixi.js';
import { Capacitor } from '@capacitor/core';
import { App as Aparato } from '@capacitor/app';
import { cargarBase, datos } from './vista/cargar.js';
import { Portada, Intro, Elegir, Final, Mesa } from './vista/portada.js';
import { Control } from './control.js';
import { Juego } from './juego.js';
import { UI, prepararCabezas } from './ui.js';
import { abrir, G, guardar } from './guardar.js';
import { hecho, siguiente } from './progreso.js';
import { nivelDe } from './niveles/indice.js';
import { L, ponerIdioma, idiomaInicial, NOMBRE } from './textos.js';
import { despertar, tocar, volumen, callar } from './sonido.js';

document.title = NOMBRE;
if (+(navigator.userAgent.match(/Chrome\/(\d+)/)?.[1] || 999) < 123) document.documentElement.classList.add('sin-orden');
if (!CSS.supports('aspect-ratio: 1')) document.documentElement.classList.add('sin-hueco');
abrir(); ponerIdioma(G.idioma || idiomaInicial()); volumen.musica = G.op.musica; volumen.efectos = G.op.efectos;
// Todo dentro de una función: los WebView viejos no aceptan `await` suelto en el archivo.
(async () => {
const app = new Application();
// Un teléfono muy lento arranca ya con los puntos que le quedaron cómodos la última semana.
let corta = 9; try { const [q, d] = (localStorage.frutaR || '').split(' '); if (Date.now() - d < 6e8) corta = +q; } catch { /* modo privado */ }
if (corta < 1) document.body.classList.add('lento');
await app.init({ resizeTo: window, antialias: corta >= 1, resolution: Math.min(2, devicePixelRatio || 1, corta), autoDensity: true, background: 0x2f9fb4, preference: 'webgl', powerPreference: 'high-performance' });
document.querySelector('#lienzo').append(app.canvas);
// En un teléfono lento se dibuja con menos puntos antes que perder fluidez: si dos segundos seguidos van a menos de 40 cuadros, baja un escalón.
// Si ni así alcanza (menos de 20 cuadros), baja también de un punto por punto.
let lentos = 0, muy = 0, vistos = 0, salto = false; const nitidez = (r) => { app.renderer.resolution = r; app.resize(); try { if (r < 1) localStorage.frutaR = `${r} ${Date.now()}`; } catch { /* modo privado */ } }; // cambiarla cuesta segundos en un teléfono lento: se hace una vez y se recuerda
app.ticker.add((t) => { if (document.hidden || t.elapsedMS > 900) { lentos = muy = vistos = 0; return; } vistos += t.elapsedMS; if (t.elapsedMS > 25 || salto) lentos += t.elapsedMS; if (t.elapsedMS > 50 || salto) muy += t.elapsedMS;
  if (vistos > 2000) { const r = app.renderer.resolution, piso = muy > vistos * 0.6 ? 0.7 : 1; if (piso < 1) document.body.classList.add('lento'); if (lentos > vistos * 0.75 && r > piso) nitidez(piso < 1 ? piso : Math.max(piso, r - 0.35)); lentos = muy = vistos = 0; } });
// La tarjeta gráfica puede ir más despacio que el juego: sin freno, los cuadros se amontonan y el teléfono deja de responder.
// Con dos cuadros sin terminar se salta el dibujo (el juego sigue corriendo) hasta que se desocupe.
{ const gl = app.renderer.gl, dibuja = app.renderer.render.bind(app.renderer), cola = [];
  if (gl?.fenceSync) app.renderer.render = (...d) => {
    if (d[0]?.target || d[1]?.renderTexture || app.renderer.sinFreno) return dibuja(...d);
    while (cola.length && gl.getSyncParameter(cola[0].s, gl.SYNC_STATUS) === gl.SIGNALED) gl.deleteSync(cola.shift().s);
    salto = cola.length >= 2 && performance.now() - cola[0].t < 1500; if (salto) return;
    if (cola.length >= 2) gl.deleteSync(cola.shift().s);
    dibuja(...d); const q = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (q) cola.push({ s: q, t: performance.now() }); gl.flush();
  }; }
const control = new Control(document.querySelector('#toque')), ui = new UI(control), juego = new Juego(app, control, ui);
let escena = null; const cambiar = (e) => { escena?.destruir(); escena = e; };
addEventListener('pointerdown', despertar); addEventListener('keydown', despertar);
document.addEventListener('visibilitychange', () => { callar(document.hidden); if (document.hidden) { juego.guardaMedio(); guardar(); if (juego.escena && !juego.pausa && !juego.fin) ui.pausa(); } });
await Promise.all([cargarBase(), prepararCabezas(datos), document.fonts.load('20px Titulo', 'aA¡'), document.fonts.load('700 20px Texto', 'aA')]);
if (document.fonts) document.fonts.load('20px Titulo', '가').catch(() => {});

const elegir = async () => { juego.cerrar(); const e = await Elegir.abrir(app, G.animal || 'coati'); cambiar(e); ui.hudEl.innerHTML = ''; tocar('portada');
  ui.elegir(G.animal || 'coati', (a) => e.cambiar(a), (a) => { const nuevo = !G.niveles.r1a1?.hecho; G.animal = a; guardar(); ui.telon(async () => { cambiar(null); await juego.abrir(nuevo ? 'r1a1' : `r${G.mapa || 1}m`); }); }); };
ui.alElegir = elegir;
ui.alFinal = async () => { juego.cerrar(); ui.hudEl.innerHTML = ''; ui.limpiar(); tocar('portada'); const e = await Final.abrir(app, G.animal, () => { ui.poner(`<div class="portada"><i></i><div class="pie"><button class="b" id="j">${L.seguir}</button></div></div>`); ui.al('#j', () => ui.telon(async () => { cambiar(null); await juego.abrir('r8m'); })); }); cambiar(e); ui.poner(`<button style="position:absolute;inset:0;width:100%" aria-label="${L.seguir}"></button>`).addEventListener('click', () => e.sigue()); };
// La mesa de la región: `sale` recibe true si se sigue directo al próximo árbol.
ui.verMesa = async (op, sale) => { const quien = G.animal || 'coati'; juego.cerrar(); ui.hudEl.innerHTML = ''; ui.limpiar(); tocar('mapa1'); cambiar(await Mesa.abrir(app, { ...op, animal: quien, hechos: hecho, jefe: hecho(`r${op.z}c`) })); const mesa = escena, toca = (e) => { if (!e.target.closest?.('button')) mesa.toca(e.clientX, e.clientY); }; addEventListener('pointerdown', toca); ui.pieMesa(op, (directo) => ui.telon(async () => { removeEventListener('pointerdown', toca); cambiar(null); await sale(directo); })); };
ui.alJugar = () => {
  // Si la aplicación se cerró a medio árbol, «Seguir» vuelve a ese árbol y lo dice.
  const medio = G.medio;
  if (G.animal && medio?.id && !medio.mapa) return ui.telon(async () => { cambiar(null); await juego.abrir(medio.id); if (!medio.f && !juego.m.jefe) ui.nota(L.x.medio, true); });
  // Quien vuelve otro día amanece a unos pasos del árbol que le toca, no donde se quedó parado.
  if (G.animal) return ui.telon(async () => { cambiar(null); { const z = G.mapa || 1, s = siguiente(`r${z}a0`), p = s && nivelDe(`r${z}m`)?.puertas.find((q) => q.destino === s); if (p) G.mapaX[z] = p.x - 170; } await juego.abrir(G.niveles.r1a1?.hecho ? `r${G.mapa || 1}m` : 'r1a1'); if (G.recado && G.mapa == G.recado[1]) ui.alLlegar(juego, G.recado, true); });
  ui.telon(async () => { let ido = false; const sigue = () => { if (ido) return; if (ui.enTelon) return setTimeout(sigue, 200); ido = true; ui.telon(elegir); }; const e = await Intro.abrir(app, sigue); cambiar(e); ui.poner('<button style="position:absolute;inset:0;width:100%" aria-label="Seguir"></button>').addEventListener('click', () => { if (e.t < 0.3) return; if (e.t < 2.6) e.t = 2.6; else if (e.t > 3) { e.toco = 1; sigue(); } /* un toque pasa a la escena que sigue, no se salta el cuento entero */ }); ui.capa.insertAdjacentHTML('beforeend', `<button class="saltaCuento">${L.x.saltar}</button>`); const bs = ui.capa.lastElementChild; bs.addEventListener('click', sigue); e.alEsperar = () => { bs.textContent = L.seguir + ' ›'; bs.classList.add('listo'); }; });
};
// Botón de atrás del teléfono: cierra lo que esté abierto o pone pausa; desde la portada, sale.
const atras = () => {
  if (ui.enTelon) return; if (ui.hablo) return ui.capa.querySelector('.dicho')?.click(); const hay = ui.capa.firstElementChild; if (juego.escena && !hay) return ui.pausa();
  if (juego.escena) { const v = ui.capa.querySelector('#v') || ui.capa.querySelector('#n') || ui.capa.querySelector('#m') || ui.capa.querySelector('#s'); return v ? v.click() : ui.capa.querySelector('.escoge') ? ui.telon(() => juego.abrir(`r${G.mapa || 1}m`)) : undefined; }
  if (ui.capa.querySelector('.portada #mudo')) return Capacitor.isNativePlatform() && Aparato.exitApp();
  if (ui.capa.querySelector('.elige') && G.niveles.r1a1?.hecho) return ui.telon(async () => { cambiar(null); await juego.abrir(`r${G.mapa || 1}m`); });
  if (ui.capa.querySelector('.elige')) return;
  const b = ui.capa.querySelector('#m') || ui.capa.querySelector('#j') || ui.capa.querySelector('button'); if (b) b.click(); // mesa, final o elegir animal: sigue por su botón
};
if (Capacitor.isNativePlatform()) Aparato.addListener('backButton', atras);
else addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.repeat) atras(); });
cambiar(await Portada.abrir(app, G.animal || 'coati')); ui.portada(); tocar('portada');
if (import.meta.env.DEV || location.hash === '#prueba') Object.assign(window, { app, juego, ui, G, control });
document.body.dataset.listo = '1';
})();
