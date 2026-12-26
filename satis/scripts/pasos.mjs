// Revisa el paso a paso: cada igualdad de números tiene que ser cierta y el último cálculo tiene que dar la respuesta del banco.
import { pathToFileURL } from 'node:url';
import { CALCULOS } from '../src/data/calculo.ts';
import { pasosDe, tienePasos } from '../src/data/pasos.ts';
import { conSemilla } from '../src/logic/azar.ts';
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', valor = (s) => { const e = s.replace(/−/g, '-').replace(/(\d),(?=\d{3})/g, '$1').replace(/×/g, '*').replace(/÷/g, '/').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '**' + [...m].map((c) => SUP.indexOf(c)).join('')); return /^[-+*/().\d\s]+$/.test(e) && /\d/.test(e) ? Function(`return (${e})`)() : null; };
const pelar = (s) => s.replace(/\s|g\/mL|°|cm[²³]?|kg·m\/s|m\/s²|m\/s|N·s|km|kg|mol|[JWNKhsg]$|m²?$|%/g, '');
export function revisarPasos(veces = 200) {
  const mal = [], sin = [];
  for (const c of CALCULOS) {
    if (!tienePasos(c.id)) { if (!/^qui-(6-n|7-b)/.test(c.id)) sin.push(c.id); continue; }
    for (let k = 0; k < veces; k++) {
      const h = c.hacer(conSemilla(k * 31 + 7)), l = pasosDe(c.id, h.v), no = (x) => mal.push(`${c.id} #${k}: ${x} | ${h.q}`); let malo = false;
      if (!l.length || /NaN|undefined|Infinity|\d\.\d{5,}/.test(JSON.stringify(l))) { no(`dato roto ${JSON.stringify(l).slice(0, 200)}`); break; }
      for (const { e } of l) { if (/[>→,]/.test(e.replace(/\d,\d{3}/g, '')) || !e.includes('=')) continue; const v = e.split(' = ').map(valor); if (v.every((x) => x !== null) && v.some((x) => Math.abs(x - v[0]) > 1e-6 * Math.max(1, Math.abs(v[0])))) { no(`igualdad falsa: ${e}`); malo = true; } }
      const fin = pelar(l.map((x) => `${x.e} ${x.t}`).join(' ')); if (!fin.includes(pelar(h.ok).replace(/[mshJNWK]$/, ''))) { no(`no llega a ${h.ok}: ${l.at(-1).e}`); malo = true; } if (malo) break;
    }
  }
  return { mal, sin, con: CALCULOS.filter((c) => tienePasos(c.id)).length };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const x = revisarPasos(); console.log(JSON.stringify(x, null, 1)); process.exit(x.mal.length ? 1 : 0); }
