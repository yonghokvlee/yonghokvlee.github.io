// Hace la página pública de privacidad (www/privacidad.html) con los mismos textos de la app. Uso: node herramientas/privacidad.mjs
import fs from "node:fs"; import P, { CORREO, FECHA } from "../www/privacidad.js";
const parte = l => `<article id="${l}" lang="${l}"><h1>Doce Animales: ${P[l].t}</h1><p>${FECHA}</p>${P[l].s.map(([h, x]) => `<h2>${h}</h2><p>${x}</p>`).join("")}<p>${P[l].c} ${CORREO ? `<a href="mailto:${CORREO}">${CORREO}</a>` : P[l].falta}</p></article>`;
export const pagina = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Doce Animales: ${P.es.t}</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body class="pub"><nav class="len"><a href="#es">Español</a><a href="#en">English</a><a href="#ko">한국어</a></nav>${["es", "en", "ko"].map(parte).join("")}</body></html>
`;
if (process.argv[1].endsWith("privacidad.mjs")) fs.writeFileSync(new URL("../www/privacidad.html", import.meta.url), pagina);
