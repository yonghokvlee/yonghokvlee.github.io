// Compara la blusa, el sudadero y el pantalón de vestir con Bella, Hugo y Charlie, de FreeSewing (MIT). No forma parte de la app.
// Antes: npm i --no-save @freesewing/bella @freesewing/hugo @freesewing/charlie @freesewing/models
import * as modelos from '@freesewing/models'; import { Bella } from '@freesewing/bella'; import { Hugo } from '@freesewing/hugo'; import { Charlie } from '@freesewing/charlie';
import { crear } from '../www/js/moldes.js'; import { medida } from '../www/js/ajuste.js';
const pieza = (r, id) => r.piezas.find(p => p.id === id), maximo = (p, eje) => Math.max(...p.costura.map(q => q[eje])), angulo = (boca, lado) => 2 * Math.asin(boca / 2 / lado) * 180 / Math.PI, notas = {};
const anotar = (que, suyo, nuestro) => (notas[que] ??= []).push([suyo, nuestro]);
const trazar = (Diseno, c) => { const d = new Diseno({ measurements: c, sa: 0 }); d.draft(); return d.parts[0]; };
for (const [tipo, tallas] of [['mujer', modelos.cisFemaleAdult], ['hombre', modelos.cisMaleAdult]]) for (const c of Object.values(tallas)) {
  const cm = k => c[k] / 10, ctx = { tipo, v: 'M' };
  if (tipo === 'mujer') {
    const p = trazar(Bella, c)['bella.frontSideDart'].points, r = crear('blusa', { pecho: cm('chest'), sobrePecho: cm('highBust'), altoBusto: cm('hpsToBust'), cadera: cm('hips'), espalda: cm('shoulderToShoulder'), largo: 62, manga: 20 }, { mangas: 'corta' }, ctx), [a, punta, b] = pieza(r, 'delantero').marcas[0].p;
    void b; anotar('blusa: ángulo de la pinza (°)', angulo(p.bustDartTop.dist(p.bustDartBottom), p.bust.dist(p.bustDartTop)), angulo(r.pinza, Math.hypot(a[0] - punta[0], a[1] - punta[1]) + 25)); anotar('blusa: centro al busto (mm)', c.bustSpan / 2, punta[0] - 25);
  }
  const h = trazar(Hugo, c), s = crear('capucha', { pecho: cm('chest'), espalda: cm('shoulderToShoulder'), cuello: cm('neck'), largo: 66, manga: cm('shoulderToWrist') }, { ajuste: 'normal' }, ctx), ancho = q => { const b = q.paths.seam.clone().bbox(); return b.bottomRight.x - b.topLeft.x; };
  anotar('sudadero: contorno (mm)', 4 * h['hugo.front'].points.armhole.x, 4 * maximo(pieza(s, 'delantero'), 0)); anotar('sudadero: ancho de manga (mm)', ancho(h['hugo.sleeve']), pieza(s, 'manga').ancho);
  const k = trazar(Charlie, c), v = crear('pantalonVestir', { cintura: cm('waist'), cadera: cm('seat'), tiro: cm('crotchDepth'), largo: cm('waistToFloor') - 2 }, { pierna: 'recta' }, ctx), dos = v.piezas.slice(0, 2), bajo = q => q.floorIn.dist(q.floorOut);
  anotar('pantalón: costura del tiro contra el cuerpo (mm)', c.crossSeam, dos.reduce((x, p) => x + medida(p, 'tiro'), 0)); anotar('pantalón: ruedo (mm)', bajo(k['charlie.front'].points) + bajo(k['charlie.back'].points), dos.reduce((x, p) => x + medida(p, 'ruedo'), 0));
}
for (const [k, L] of Object.entries(notas)) { const m = i => L.reduce((s, x) => s + x[i], 0) / L.length; console.log(`${k}: ${m(0).toFixed(0)} / ${m(1).toFixed(0)}`); }
