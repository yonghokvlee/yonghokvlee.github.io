// Arma una copia de la app para abrirla con un enlace: junta voces, música y cartas en un solo archivo. Uso: node pagina.mjs CARPETA
import { cp, mkdir, readdir, readFile, writeFile, rm } from "fs/promises"; import { fileURLToPath } from "url";
const W = fileURLToPath(new URL("../www/", import.meta.url)), D = process.argv[2].replace(/\/?$/, "/"); await mkdir(D, { recursive: true });
const paquete = {}; for (const c of ["voz", "musica", "cartas"]) for (const f of await readdir(W + c)) paquete[`${c}/${f}`] = (await readFile(W + c + "/" + f)).toString("base64");
await writeFile(D + "paquete.json", JSON.stringify(paquete));
for (const f of await readdir(W)) if (/\.(js|css|svg)$/.test(f)) await cp(W + f, D + f); for (const f of ["abril.woff2", "archivo.woff2"]) await cp(W + "letras/" + f, D + f); await cp(W + "privacidad.html", D + "privacidad.html"); await cp(W + "terceros/confetti.js", D + "confetti.js"); for (const f of ["jspdf.js", "jspdf-LICENSE.txt"]) await cp(W + "terceros/" + f, D + "terceros/" + f);
for (const f of ["grano.webp", "papel.png"]) await cp(W + "cartas/" + f, D + f);
await writeFile(D + "estilo.css", (await readFile(W + "estilo.css", "utf8")).replaceAll("letras/", "").replaceAll("cartas/", "")); await writeFile(D + "lluvia.js", (await readFile(W + "lluvia.js", "utf8")).replace("./terceros/", "./"));
await writeFile(D + "app.js", (await readFile(W + "app.js", "utf8")).replace('src="cartas/${id}${chica ? "-p" : ""}.webp"', 'src="${CARTA(`cartas/${id}${chica ? "-p" : ""}.webp`)}"').replace("im.src = `cartas/${q.id}.webp`", "im.src = CARTA(`cartas/${q.id}.webp`)"));
await writeFile(D + "index.html", (await readFile(W + "index.html", "utf8")).replace(/<title>.*<\/title>/, `<title>Maicito, lotería y bingo</title>\n<meta name="claude:search" content="A phone game that calls the 54 lotería cards and bingo numbers aloud in Spanish, and a charades race where one person acts out a card and two sides tap it on a single phone, a card album and printable boards. Hand-printed card art on a corn-yellow table. Spanish, English and Korean.">`).replace('letras/', '').replace('<script type="module" src="app.js"></script>', `<script type="module">
const espera = document.getElementById("app"); espera.innerHTML = '<p style="margin:auto;font:400 28px Abril,serif">Maicito</p>';
const p = await (await fetch("paquete.json")).json(), bytes = k => Uint8Array.from(atob(p[k]), c => c.charCodeAt(0)), urls = {};
globalThis.CARTA = k => urls[k] ??= URL.createObjectURL(new Blob([bytes(k)], { type: "image/webp" }));
const red = globalThis.fetch.bind(globalThis); globalThis.fetch = (u, ...r) => p[u] ? Promise.resolve(new Response(bytes(u))) : red(u, ...r);
await import("./app.js");
</script>`));
