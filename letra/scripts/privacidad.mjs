// node scripts/privacidad.mjs → www/privacidad.html (los tres idiomas, sin JavaScript)
import fs from "node:fs"; import { PRIV, cuerpo } from "../www/privacidad.js"; const N = { es: "Español", en: "English", ko: "한국어" };
fs.writeFileSync(new URL("../www/privacidad.html", import.meta.url), `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>¿Con qué letra? · Política de privacidad</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body><main class="hoja" style="max-width:640px;margin:0 auto"><p>${Object.keys(N).map(i => `<a href="#${i}" style="color:var(--sena);display:inline-block;padding:12px 18px 12px 0">${N[i]}</a>`).join("")}</p>
${Object.keys(N).map(i => `<article class="hoja" style="padding:0 0 48px" id="${i}" lang="${i}"><h1>${PRIV[i].t}</h1>${cuerpo(i)}</article>`).join("\n")}</main></body></html>
`);
