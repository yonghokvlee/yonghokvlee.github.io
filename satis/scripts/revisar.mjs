// Una sola orden para revisar el contenido: banco, segundo cálculo, segunda solución, paso a paso, textos y ficha de la tienda.
import { readFileSync } from 'node:fs';
import { ITEMS } from '../src/data/banco.ts';
import { revisarBanco } from './banco.mjs';
import { comparar } from './ciego.mjs';
import { revisarPasos } from './pasos.mjs';
import { faltan } from './textos.mjs';
const d = JSON.parse(readFileSync('store/ficha.json', 'utf8')), fichas = [d, ...Object.values(d.otrosIdiomas)], n = String(ITEMS.length);
const mal = { banco: Object.values(revisarBanco().f).flat(), ciego: comparar(), pasos: revisarPasos().mal, textos: faltan(), ficha: fichas.filter((x) => !x.descripcion.includes(n) || [...x.descripcionCorta].length > 80 || [...x.nombre].length > 30 || x.descripcion.length > 4000).map((x) => x.nombre) };
console.log(JSON.stringify(mal, null, 1)); process.exit(Object.values(mal).flat().length ? 1 : 0);
