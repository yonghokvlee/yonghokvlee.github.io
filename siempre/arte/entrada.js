import { foto, THREE } from './taller.js';
import { VECINOS, vecino } from './gente.js';
import { COSAS } from './cosas.js';
import { REGALOS } from './recuerdos.js';
import * as L from './lugar.js';
window.lista = () => ({ gente: Object.keys(VECINOS), cosas: Object.keys(COSAS), regalos: Object.keys(REGALOS) });
window.hacer = {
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
