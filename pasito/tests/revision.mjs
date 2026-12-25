// Saca de la app los textos en español para el Excel de revisión: node tests/revision.mjs > datos.json
import { JUEGOS } from "../www/juegos.js"; import { CLAVES as T, MAT, ALERTAS } from "../www/textos.js"; import { VAC, VAC_SRC } from "../www/vacunas.js";
const e = k => T[k][0];
console.log(JSON.stringify({
  a: JUEGOS.map(j => ({ area: e("p_" + j.area), paso: j.paso, min: j.min, mats: j.mats.map(m => MAT[m][0]).join(", ") || "Nada", tags: j.tags, habla: j.area === "auto" ? [1, 3] : j.habla || [1, 3], cambia: j.cambia, es: j.es })),
  frases: [...ALERTAS[0].map(x => ["Señales para consultar pronto", x]), ...["urge_h", "urge_t", "consulte", "habla_h", "habla_t", "lost_h", "lost_t", "racha_t", "no_t", "llama_t", "copia_t", "ev_t", "doc_t", "medico", "vac_warn", "vac_mito", "vac_out_t"].map(k => [{ u: "Emergencias", c: "Emergencias", h: "Oído y desarrollo", l: "Cuando pierde habilidades", r: "Después de varios días difíciles", n: "Cuando no quiso jugar", e: "Lo que la app dice de sí misma", d: "Cuándo ir al médico", m: "Primera pantalla", v: "Vacunas" }[k[0] === "l" && k !== "lost_h" && k !== "lost_t" || k === "copia_t" ? "n" : k[0]], e(k)])],
  vac: VAC.map(v => [v.m, v.es]), src: VAC_SRC,
}));
