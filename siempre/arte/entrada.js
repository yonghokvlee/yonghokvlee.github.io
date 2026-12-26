import { COMPRAS, bolsa, mesa, banda, orillas, mano, mancha } from './compras.js';
import { foto, THREE, grupo } from './taller.js';
import { VECINOS, vecino } from './gente.js';
import { COSAS } from './cosas.js';
import { REGALOS, ADORNOS } from './recuerdos.js';
import * as L from './lugar.js';
import { CAPAS, TINAS, ESTACION, DINERO, FIESTA, PISOS, pieza } from './comida.js';
window.lista = () => ({ dinero: Object.keys(DINERO), capas: Object.keys(CAPAS), tinas: Object.keys(TINAS), estacion: Object.keys(ESTACION), gente: Object.keys(VECINOS), cosas: Object.keys(COSAS), regalos: Object.keys(REGALOS), adornos: Object.keys(ADORNOS), pisos: Object.keys(PISOS), compras: Object.keys(COMPRAS) });
window.hacer = {
  bolsa: (w, h, f, u = 130) => foto(bolsa(w, h, f), (w + 0.8) * u | 0, (h + 2.6) * u | 0, { alto: h + 2.6, y: 0.55, picado: 0.05, sombra: 5 }),
  mancha: (c, s) => foto(grupo(mancha(c, s)), 220, 260, { alto: 2.6, y: -0.15, picado: 0.02, sombra: 0 }),
  mano: () => foto(mano(), 260, 1300, { alto: 8.17, y: 3.5, picado: 0.02, sombra: 7 }),
  banda: () => foto(banda(), 1200, 350, { alto: 3.5, picado: 0.02, sombra: 7 }),
  orillas: () => foto(orillas(), 1000, 440, { alto: 4.4, picado: 0.02, sombra: 7 }),
  mesa: () => foto(mesa(), 1000, 860, { alto: 8.4, picado: 0.02, sombra: 7 }),
  compra: (k, u = 110) => { const c = COMPRAS[k], w = c.f[0].length + 0.2, h = c.f.length + 0.2; return foto(grupo(c.h()), w * u | 0, h * u | 0, { alto: h, picado: 0.05, sombra: 4 }); },
  piso: (k, w = 420) => foto(pieza(PISOS, k), w, w * 0.42 | 0, { alto: 1.05, picado: 0.13, sombra: 2 }),
  fiesta: (k, w = 256) => foto(pieza(FIESTA, k), w, w, { alto: k === 'pinata' ? 2.9 : 2.1, picado: 0.16 }),
  toldo: (a, b, w = 1200) => foto(L.toldo(a, b), w, w * 0.2 | 0, { alto: 0.92, y: 1.81, picado: 0 }),
  adorno: (id, w = 240) => foto(ADORNOS[id](), w, w, { alto: 2, picado: 0.12 }),
  capa: (k, w = 300) => foto(pieza(CAPAS, k), w, w * 0.62 | 0, { alto: 1.72, y: 0.2, picado: 0.86, sombra: 2 }),
  tina: (k, w = 220) => foto(pieza(TINAS, k), w, w, { alto: 2.1, y: 0.06, picado: 0.5, sombra: 2.4 }),
  plata: (k, w = 180) => /m\d\d/.test(k) ? foto(pieza(DINERO, k), w * 1.3 | 0, w * 0.7 | 0, { alto: 1.12, picado: 0.05 }) : foto(pieza(DINERO, k), w, w, { alto: 1.85, picado: 0.05 }),
  estacion: (k, w = 640) => k === 'tabla' ? foto(pieza(ESTACION, k), w, w * 0.66 | 0, { alto: 2.3, picado: 0.95 }) : foto(pieza(ESTACION, k), w * 1.4 | 0, w * 0.56 | 0, { alto: 1.86, picado: 0.95, sombra: 4 }),
  gente: (id, e, w = 460) => foto(vecino(id, e), w, w * 1.18 | 0, { alto: 2.75, y: 0.62, picado: 0.05 }),
  cosa: (id, w = 256) => foto(COSAS[id](), w, w, { alto: 2.05, picado: 0.2 }),
  regalo: (id, w = 200) => foto(REGALOS[id](), w, w, { alto: 2, picado: 0.2 }),
  calle: (n = 'calle', f = '#ffd9a0', w = 1000, h = 900) => foto(L[n](), w, h, { persp: 34, dist: 11.5, y: 2.05, picado: 0.07, fondo: f, sombra: 8, sol: 2.8, solPos: [-6, 8, 9], amb: 0.6 }),
  reja: (w = 1200) => foto(L.reja(), w, w * 0.2 | 0, { alto: 0.92, y: 1.81, picado: 0 }),
  mostrador: (w = 1000) => foto(L.mostrador(), w, w * 0.17 | 0, { alto: 0.78, y: 0.13, picado: 0.42 }),
  casilla: (w = 300) => foto(L.casilla(), w, w, { alto: 2, picado: 0, persp: 0, sombra: 3, solPos: [0, 4, 7] }),
  persiana: () => foto(L.persiana(), 64, 200, { alto: 2, picado: 0, solPos: [0, 6, 5], sol: 2.2 }),
  gato: (w = 400) => foto(L.gato(), w, w, { alto: 2.2, y: 0.3, picado: 0.08 }),
};
window.hacer.icono = (w = 1024) => { const g = vecino('mirna', 'feliz'); g.rotation.y = -0.05; return foto(g, w, w, { alto: 2.3, y: 1.0, picado: 0.04 }); };
