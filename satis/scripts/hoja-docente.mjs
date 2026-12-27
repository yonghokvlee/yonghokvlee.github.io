// Hoja para un docente: 50 preguntas al azar (10 por materia, de unidades distintas), sin la respuesta, y la clave aparte. Uso: node scripts/hoja-docente.mjs carpeta
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { FIJAS } from '../src/data/banco.ts';
import { conSemilla, mezclar } from '../src/logic/azar.ts';
const { chromium } = createRequire(import.meta.url)('playwright');
const dir = process.argv[2], r = conSemilla(50), h = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const NOMBRE = { len: 'Lenguaje', mat: 'Matemática', fis: 'Física', qui: 'Química', bio: 'Biología' };
let n = 0;
const partes = Object.entries(NOMBRE).map(([m, nombre]) => {
  // Una por unidad y, cuando se acaban las unidades, se empieza otra vuelta. Ninguna de lectura: el texto no cabe en la hoja.
  const cola = mezclar(FIJAS.filter((p) => p.m === m && !p.l), r), sale = [];
  while (sale.length < 10) { const veces = (t) => sale.filter((p) => p.t === t).length, min = Math.min(...cola.map((p) => veces(p.t))); sale.push(cola.splice(cola.findIndex((p) => veces(p.t) === min), 1)[0]); }
  return { nombre, l: sale.map((p) => ({ p, n: ++n, op: mezclar([p.ok, ...p.no], r) })) };
});
const letra = [400, 600].map((w) => `@font-face{font-family:Barlow;font-weight:${w};src:url(data:font/ttf;base64,${readFileSync(`assets/letras/Barlow_${w}${w === 400 ? 'Regular' : 'SemiBold'}.ttf`).toString('base64')})}`).join('');
const css = `${letra}@page{size:letter;margin:13mm 14mm}*{box-sizing:border-box}body{font:10.4pt/1.32 Barlow,Arial,sans-serif;color:#10201f;margin:0}h1{font-size:17pt;margin:0 0 2pt}h2{font-size:12pt;margin:9pt 0 4pt;border-bottom:1.2pt solid #0f4a4c;color:#0f4a4c;break-after:avoid}p{margin:0 0 5pt}.m{break-before:page;font-size:12pt}.m .q{margin-bottom:12pt}.uno{break-before:auto;margin-top:12pt}.m h2{font-size:17pt;margin-top:0}.c{columns:2;column-gap:9mm}.q{break-inside:avoid;margin:0 0 6.5pt}.q b{font-weight:600}.o{display:block;padding-left:12pt}table{width:100%;border-collapse:collapse}td{padding:2.2pt 5pt 2.2pt 0;vertical-align:top;border-bottom:.4pt solid #ccd5d4}`;
const pagina = (cuerpo) => `<!doctype html><html lang="es"><meta charset="utf-8"><style>${css}</style><body>${cuerpo}</body></html>`;
const hoja = pagina(`<h1>50 preguntas para revisar</h1><p>Son de una app gratis para practicar las pruebas básicas. La app no es de la USAC y estas preguntas no son del examen: las escribimos nosotros y salieron al azar entre ${FIJAS.length.toLocaleString('en-US')}.</p><p><b>Qué le pedimos:</b> marque la respuesta que usted daría. Si una pregunta está mal hecha, tiene dos respuestas o usa una palabra que aquí no se enseña así, escriba <b>X</b> al lado y, si puede, por qué. No hace falta contestar las cinco materias: basta la suya: cada una va en su página. Al terminar, compare con la clave, que viene en otra hoja.</p>${partes.map((s, i) => `<section class="${i ? 'm' : 'm uno'}"><h2>${s.nombre}</h2><div class="c">${s.l.map(({ p, n: k, op }) => `<div class="q"><b>${k}. ${h(p.q)}</b>${op.map((x, i) => `<span class="o">${'abcd'[i]}) ${h(x)}</span>`).join('')}</div>`).join('')}</div></section>`).join('')}`);
const clave = pagina(`<h1>Clave de las 50 preguntas</h1><p>Ábrala después de contestar. La columna de la derecha es la explicación que ve el estudiante cuando falla: también nos sirve saber si está mal o no se entiende.</p>${partes.map((s) => `<h2>${s.nombre}</h2><table>${s.l.map(({ p, n: k, op }) => `<tr><td style="width:8mm">${k}</td><td style="width:62mm"><b>${'abcd'[op.indexOf(p.ok)]}) ${h(p.ok)}</b></td><td>${h(p.x)}</td></tr>`).join('')}</table>`).join('')}`);
mkdirSync(dir, { recursive: true });
const nav = await chromium.launch(), pag = await nav.newPage();
for (const [nombre, html] of [['50-preguntas', hoja], ['50-preguntas-clave', clave]]) { await pag.setContent(html); writeFileSync(`${dir}/${nombre}.pdf`, await pag.pdf({ preferCSSPageSize: true, printBackground: true })); }
await nav.close();
