// Saca de la app los textos en español para el Excel de revisión: node tests/revision.mjs > datos.json
import * as E from "../www/engine.js"; import * as I from "../www/i18n.js"; import * as Vc from "../www/vacunas.js"; import { LUGARES } from "../www/viaje.js";
console.log(JSON.stringify({
  a: E.ACTS.map(a => ({ id: a.id, area: I.AREA_NAMES[a.area][0], step: a.step, min: a.min, mats: a.mats.map(m => I.MAT[m][0]).join(", ") || "Nada", tags: a.tags, es: a.es })),
  proof: Object.entries(I.PROOF).map(([k, p]) => [I.AREA_NAMES[k][0], p[0], p[3]]), red: I.KEYS.red[0], ev: I.KEYS.ev[0], tips: I.TIPS.map(x => [x[0], x[1]]), vac: Vc.VAC.map(v => [v.m, v.es]), src: Vc.VAC_SRC, cen: I.CENTERS, viaje: LUGARES.map(l => [l[1][0], l[2].map(x => x[0]).join("\n")]),
}));
