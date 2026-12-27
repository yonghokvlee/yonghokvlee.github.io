// node scripts/privacidad.mjs → www/privacidad.html (los tres idiomas, sin JavaScript)
import fs from "node:fs"; import { PRIV, cuerpo } from "../www/privacidad.js"; const N = { es: "Español", en: "English", ko: "한국어" };
fs.writeFileSync(new URL("../www/privacidad.html", import.meta.url), `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>¿Quién se comió mi almuerzo? · Política de privacidad</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#fffdf2;color:#2a1330;font:18px/1.55 system-ui,sans-serif}main{max-width:640px;margin:0 auto;padding:24px 20px}h1{font-size:30px;line-height:1.2}h2{font-size:20px;margin:28px 0 4px}p{margin:0}a{color:#2a1330}</style></head>
<body><main><p>${Object.keys(N).map(i => `<a href="#${i}" style="display:inline-block;padding:12px 18px 12px 0">${N[i]}</a>`).join("")}</p>
${Object.keys(N).map(i => `<article style="padding:0 0 48px" id="${i}" lang="${i}"><h1>${PRIV[i].t}</h1>${cuerpo(i)}</article>`).join("\n")}</main></body></html>
`);
