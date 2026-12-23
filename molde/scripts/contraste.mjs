// Compara nuestra playera con Teagan, de FreeSewing (MIT), en las mismas medidas. No forma parte de la app.
// Antes: npm i --no-save @freesewing/teagan @freesewing/models @freesewing/config @freesewing/plugin-transform
import { Teagan } from '@freesewing/teagan';
import * as modelos from '@freesewing/models';
import { crear } from '../www/js/moldes.js';

const linea = (pieza, nombre) => pieza.lados.find(l => Object.values(l).includes(nombre)).p;
const maximo = (puntos, eje) => Math.max(...puntos.map(p => p[eje]));

function deTeagan(cuerpo) {
  const molde = new Teagan({ measurements: cuerpo, sa: 0 }); molde.draft();
  const { ['teagan.front']: frente, ['teagan.sleeve']: manga } = molde.parts[0], p = frente.points, caja = manga.paths.seam.clone().bbox();
  return { contorno: 4 * p.armhole.x, sisa: p.armhole.y - p.neck.y, anchoCuello: p.neck.x, fondoCuello: p.cfNeck.y - p.neck.y, manga: caja.bottomRight.x - caja.topLeft.x };
}
function nuestra(c, tipo) {
  const m = { pecho: c.chest / 10, espalda: c.shoulderToShoulder / 10, cuello: c.neck / 10, largo: 60, manga: 20 };
  const [frente, , manga] = crear('playera', m, { ajuste: 'normal', mangas: 'corta' }, { tipo, v: 'M' }).piezas, sisa = linea(frente, 'sisa'), escote = linea(frente, 'escote');
  return { contorno: 4 * maximo(sisa, 0), sisa: maximo(sisa, 1), anchoCuello: maximo(escote, 0), fondoCuello: maximo(escote, 1), manga: manga.ancho };
}

const diferencias = {};
for (const [tipo, tallas] of [['mujer', modelos.cisFemaleAdult], ['hombre', modelos.cisMaleAdult]]) for (const talla in tallas) {
  const a = deTeagan(tallas[talla]), b = nuestra(tallas[talla], tipo);
  console.log(tipo, talla, Object.keys(a).map(k => `${k} ${Math.round(a[k])}/${Math.round(b[k])}`).join('  '));
  for (const k in a) (diferencias[k] ??= []).push((b[k] / a[k] - 1) * 100);
}
for (const k in diferencias) console.log(k, (diferencias[k].reduce((x, y) => x + y) / diferencias[k].length).toFixed(1) + ' %');
