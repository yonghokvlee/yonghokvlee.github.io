// Ajusta las metas de cada árbol a lo que logra la gente inventada, no el robot: node herramientas/metas.mjs [/tmp/gente.json]
// meta: puntos que alcanza cerca de un tercio de quienes terminan · tiempo: hasta cuándo hay premio · vuelos: los que usan tres de cada cuatro, y algo más al principio
import fs from 'node:fs';
const DIR = new URL('../src/niveles/bosque/', import.meta.url), G = JSON.parse(fs.readFileSync(process.argv[2] || '/tmp/gente.json')), en = (l, p) => { const s = [...l].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
for (const f of fs.readdirSync(DIR)) {
  const u = new URL(f, DIR), D = JSON.parse(fs.readFileSync(u)); let n = 0;
  for (const [id, d] of Object.entries(D)) { const b = (G[id]?.r || []).filter((x) => x.ok); if (b.length < 5) { if (G[id]) console.log(id, 'pocos', b.length); continue; }
    const t0 = d.tiempo; d.tiempo = Math.round(en(b.map((x) => x.t), 0.5) * 1.5 + 15);
    const puntos = b.map((x) => x.puntos - Math.max(0, (t0 - x.t) * 20) + Math.max(0, (d.tiempo - x.t) * 20)); d.meta = Math.round(en(puntos, 0.66) / 500) * 500;
    if (d.vuelos) { const z = +id[1]; d.vuelos = Math.max(d.frutas.length + 2, en(b.map((x) => x.vuelos), 0.6) + 1 + Math.max(0, 3 - z)); } n++; }
  fs.writeFileSync(u, JSON.stringify(D)); console.log(f, n, 'árboles');
}
