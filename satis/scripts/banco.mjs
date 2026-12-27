// Revisa el banco de preguntas. Uso: node scripts/banco.mjs
import { abrir, FIJAS, ITEMS } from '../src/data/banco.ts';
import { CALCULOS } from '../src/data/calculo.ts';
import { MATERIAS, ORDEN } from '../src/data/materias.ts';
import { conSemilla } from '../src/logic/azar.ts';
export function revisarBanco() {
  const f = { A1: [], A2: [], A3: [], A4: [] };
  for (const m of ORDEN) MATERIAS[m].temas.forEach((n, t) => { const k = ITEMS.filter((i) => i.m === m && i.t === t).length; if (k < 6) f.A1.push(`${m}: ${n} tiene ${k}`); });
  for (const p of FIJAS) { if (new Set([p.ok, ...p.no].map((s) => s.trim())).size !== 4) f.A2.push(`opciones iguales: ${p.q}`); if (p.x.length < 12) f.A2.push(`sin explicación: ${p.q}`); }
  const vistos = new Set(); for (const p of FIJAS) { const k = p.q + (p.l ?? '') + p.ok; if (vistos.has(k)) f.A2.push(`repetida: ${p.q}`); vistos.add(k); }
  const ids = new Set(ITEMS.map((i) => i.id)); if (ids.size !== ITEMS.length) f.A2.push('llaves repetidas');
  const largas = FIJAS.filter((p) => p.no.every((n) => n.length < p.ok.length)).length / FIJAS.length; if (largas > 0.35) f.A3.push(`${(largas * 100).toFixed(0)} % de las correctas son la opción más larga`);
  for (const c of CALCULOS) for (let s = 0; s < 400; s++) {
    const h = c.hacer(conSemilla(s * 7919 + 13)), o = [h.ok, ...h.no];
    if (o.length !== 4 || new Set(o).size !== 4 || o.some((x) => /NaN|undefined|Infinity/.test(x)) || /NaN|undefined/.test(h.q + h.x)) { f.A4.push(`${c.id}: ${h.q} → ${o.join(' | ')}`); break; }
  }
  return { f, largas, fijas: FIJAS.length, calculos: CALCULOS.length, porMateria: Object.fromEntries(ORDEN.map((m) => [m, ITEMS.filter((i) => i.m === m).length])) };
}
if (import.meta.url.endsWith(process.argv[1].split('/').pop())) { console.log(JSON.stringify(revisarBanco(), null, 1)); void abrir; }
