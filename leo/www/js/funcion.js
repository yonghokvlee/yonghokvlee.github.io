// Lo que pasa cuando un invitado recibe una cosa. v: el verbo escrito; h: cómo se mueve; donde: dónde se dibuja la cosa.
import { articulo } from "./regalos.js";
const L = s => new Set(s.split(" ")), CASOS = [
  [L("sopa pera tomate pan taco elote melón pastel queso banano sandía huevo piña mango helado"), { v: "come", h: "come", donde: "boca" }],
  [L("café"), { v: "toma", h: "corre", donde: "boca" }], [L("limón sal"), { v: "prueba", h: "pica", donde: "boca" }], [L("barco tren"), { v: "va en", h: "paseo", donde: "pies" }],
  [L("globo barrilete nube"), { v: "vuela con", h: "vuela", donde: "alto" }], [L("guitarra"), { v: "baila con", h: "baila", donde: "lado" }], [L("nota"), { v: "canta", h: "baila", donde: "alto" }],
  [L("pelota"), { v: "juega con", h: "salta", donde: "lado" }], [L("sombrero corona casco"), { v: "usa", h: "luce", donde: "cabeza" }], [L("maleta paquete"), { v: "abre", h: "abre", donde: "lado" }],
  [L("dado"), { v: "tira", h: "tira", donde: "lado" }], [L("cama"), { v: "duerme en", h: "duerme", donde: "pies" }], [L("mapa llave"), { v: "busca", h: "paseo", donde: "lado" }], [L("casa"), { v: "vive en", h: "luce", donde: "alto" }], [L("moneda copa"), { v: "gana", h: "salta", donde: "alto" }], [L("rosa"), { v: "cuida", h: "luce", donde: "lado" }], [L("luna sol"), { v: "ve", h: "luce", donde: "alto" }]
], TIENE = { v: "tiene", h: "luce", donde: "lado" };
export const pasa = w => CASOS.find(([s]) => s.has(w))?.[1] || TIENE;
export const frase = w => [pasa(w).v, pasa(w).v === "va en" || w === "café" ? "" : articulo(w), w].filter(Boolean).join(" "); // "come sopa", "va en barco", "usa un sombrero"
export const suena = w => ["v-" + pasa(w).v.split(" ")[0], ...(pasa(w).v === "va en" || !articulo(w) || w === "café" ? [] : [articulo(w)]), "g-" + w];
// Las estampas que se pueden juntar en el álbum: cada verbo solo y cada manera de recibir algo.
export const ESTAMPAS = ["salta", "baila", "duerme", "corre", "vuela", "gira", ...CASOS.map(c => c[1].v), "tiene", "se despierta"];
