// Escribe privacidad.html, la página que se enlaza en Google Play.
import fs from "fs"; import { PRIVACIDAD, FECHA } from "../www/js/privacidad.js";
const sec = ([l, [h, ps]]) => `<section lang="${l}" id="${l}"><h1>Primer Renglón: ${h}</h1><p class="f">${FECHA}</p>${ps.map(([a, b]) => `<h2>${a}</h2><p>${b}</p>`).join("")}</section>`;
fs.writeFileSync(new URL("../privacidad.html", import.meta.url), `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Primer Renglón: política de privacidad</title>
<style>body{margin:0 auto;max-width:640px;padding:24px 22px 60px;background:#F7F8F3;color:#22317A;font:17px/1.55 system-ui,sans-serif}nav{display:flex;gap:22px}nav a{color:inherit;padding:12px 0;font-weight:600}h1{font-size:28px;line-height:1.15;margin:34px 0 4px}h2{font-size:18px;margin:22px 0 2px}p{margin:0}.f{color:#55608F}section+section{border-top:3px solid #22317A;margin-top:44px}</style></head>
<body><nav><a href="#es">Español</a><a href="#en">English</a><a href="#ko">한국어</a></nav>${Object.entries(PRIVACIDAD).map(sec).join("\n")}</body></html>
`);
