// Revisa que los textos de store/ficha.md quepan en Google Play y que las cantidades sean las de la app. Uso: node --no-warnings scripts/ficha.mjs
import { readFileSync } from 'node:fs';
import { SENALES } from '../src/data/senales.ts';
import { hojasDe } from '../src/motor.ts';
const s = readFileSync('store/ficha.md', 'utf8'), mal = [], largo = (t) => [...t].length;
for (const [nombre, tope, r] of [['título', 30, /\*\*(?:Título \(30\)|Title|제목):\*\* (.+)/g], ['corta', 80, /\*\*(?:Descripción corta \(80\)|Short|짧은 설명):\*\* (.+)/g], ['descripción', 4000, /\*\*(?:Descripción|Description|설명)\*\*\n([\s\S]+?)(?=\n## )/g]]) { const v = [...s.matchAll(r)].map((x) => x[1].trim()); if (v.length !== 3) mal.push(`${nombre}: hay ${v.length} de 3`); v.forEach((t) => { console.log(nombre, largo(t), '/', tope); if (largo(t) > tope) mal.push(`${nombre} muy larga: ${t.slice(0, 40)}`); }); }
const n = Object.fromEntries(['C', 'M', 'B', 'A'].map((l) => [l, new Set(hojasDe(l).flatMap((h) => h.preguntas).map((p) => p.id)).size]));
for (const [l, k] of Object.entries(n)) if ((s.match(new RegExp(`\\b${k}(?!\\d)`, 'g')) ?? []).length < 3) mal.push(`licencia ${l}: la app tiene ${k}`);
if ((s.match(new RegExp(`${Object.keys(SENALES).length}(?: señales| road signs|개와)`, 'g')) ?? []).length !== 3) mal.push(`señales: la app tiene ${Object.keys(SENALES).length}`);
console.log(n, mal.length ? mal : 'Sin problemas'); process.exit(mal.length ? 1 : 0);
