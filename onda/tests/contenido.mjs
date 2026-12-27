// Simula 300 personas durante 90 días y califica las lecturas (100 puntos). Uso: node tests/contenido.mjs [semilla]
import * as S from "../www/saju.js"; import * as L from "../www/lectura.js"; import { tutear, vosea } from "../www/tu.js"; import PRIV from "../www/privacidad.js"; import { pagina } from "../herramientas/privacidad.mjs"; import fs from "node:fs"; import MAS from "../www/txt-mas.js"; import YUT from "../www/txt-yut.js"; import BOL from "../www/bolsitas.js"; import { SUENOS } from "../www/suenos.js";
const T = {}; for (const l of ["es", "en", "ko"]) { T[l] = (await import(`../www/txt-${l}.js`)).default; T[l].mas = MAS[l]; T[l].yut = YUT[l]; }
let z = +(process.argv[2] || 1); const R = () => (z = (z * 48271) % 2147483647) / 2147483647, ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const j0 = S.jdn(2027, 1, 1), N = 300, D = 90;
const gente = Array.from({ length: N }, () => { const j = S.jdn(ri(1965, 2012), ri(1, 12), ri(1, 28)), [y, m, d] = S.fecha(j); return S.pilares({ y, m, d }); });
const pct = x => +(100 * x).toFixed(1); let c = { dias: 0, tit: 0, area: 0, areaN: 0, haz: 0, salto: 0, choque: 0, malas: 0, plano: 0 }; const puntos = [];
for (const p of gente) {
  const dias = Array.from({ length: D }, (_, i) => L.lectura(p, j0 + i)); let racha = 0, mala = false;
  dias.forEach((x, i) => {
    c.dias++; puntos.push(x.punt);
    const antes = (n, f) => dias.slice(Math.max(0, i - n), i).some(y => f(y) === f(x));
    if (antes(30, y => y.dia.join())) c.tit++;
    for (const a of L.AREAS) { c.areaN++; if (antes(14, y => y.frase[a].join())) c.area++; }
    if (antes(14, y => y.haz) || antes(14, y => y.evita)) c.haz++;
    if (i && Math.abs(x.punt - dias[i - 1].punt) >= 6) c.salto++;
    if (i && L.AREAS.every(a => x.niv[a] === dias[i - 1].niv[a])) c.plano++;
    if ((x.rel === 6 && x.punt >= 75) || (x.rama === 3 && x.punt >= 85) || (x.rel === 5 && x.punt < 50)) c.choque++;
    racha = x.punt < 55 ? racha + 1 : 0; if (racha >= 3) mala = true;
  });
  if (mala) c.malas++;
}
puntos.sort((a, b) => a - b); const q = f => puntos[Math.floor(f * (puntos.length - 1))];
const comp = []; for (let i = 0; i < 4000; i++) comp.push(L.compat(gente[ri(0, N - 1)], gente[ri(0, N - 1)])); const banda = [0, 1, 2].map(b => pct(comp.filter(x => x.banda === b).length / comp.length));
// Textos: largo, palabras que prometen o asustan y género.
const plano = (o, r = "") => typeof o === "string" ? [[r, o]] : Object.entries(o).flatMap(([k, v]) => plano(v, r + "/" + k));
const MIEDO = { es: /muert|enferm|accident|dinero fácil|ganarás|te harás ric|lotería|desgrac|maldi|destino|diagn|embaraz|divorci|garantiz/i, en: /\bdeath|\bdie\b|disease|illness|accident|lottery|curse|you will win|guarantee|divorce|pregnan/i, ko: /죽|질병|사고|복권|저주|반드시|이혼|임신|파산/ };
const GEN = /\b(tranquil|cansad|enamorad|content|ocupad|enojad|liger|direct|(le|lo|la) sacas)[oa]?s?\b|\b(estás|estar|ser) (sol|list|segur)[oa]\b/i;
const fallas = [];
for (const l in T) { for (const [k, s] of plano(T[l])) { if (MIEDO[l].test(s)) fallas.push(`${l}${k} asusta: ${s}`); if (l === "es" && !k.startsWith("/ui") && !/arcanos\/\d+\/0$/.test(k) && GEN.test(s)) fallas.push(`es${k} género: ${s}`); }
  for (const [k, s] of plano(T[l].dia)) if ([...s].length > (l === "ko" ? 26 : 50)) fallas.push(`${l}/dia${k} largo ${[...s].length}: ${s}`);
  for (const [k, s] of plano(T[l].area)) if ([...s].length > (l === "ko" ? 26 : 52)) fallas.push(`${l}/area${k} largo ${[...s].length}: ${s}`); }
// La versión de tú: sin restos de vos, y del mismo largo.
const SIN = /^(esté|quizá|sé|sí|mamá|más|ahí|está|estás|aquí|así|qué|después|atrás|además|demás|revés|café|bebé|expliqué|soñé|jamás|quizás|contarás|país|gané|guardé|llegué|mí|dormí|dejé)$/;
const tu = tutear(T.es), otros = [PRIV.es, BOL.es, SUENOS.map(x => [x.es[0], x.es[2], x.es[3]])].map(tutear);
for (const [k, s] of [tu, ...otros].flatMap(x => plano(x))) for (const w of s.toLowerCase().match(/\p{L}+/gu) || []) if (/^(vos|sos)$/.test(w) || /[áéí]s?$/.test(w) && !SIN.test(w)) fallas.push(`tú${k} quedó de vos (${w}): ${s}`);
for (const [k, s] of [...plano(tu.dia), ...plano(tu.area)]) if ([...s].length > 52) fallas.push(`tú${k} largo: ${s}`);
for (const [l, z, v] of [["es-GT", "America/Guatemala", 1], ["es-MX", "America/Guatemala", 1], ["es-US", "America/Guatemala", 1], ["es-GT", "America/New_York", 1], ["es-MX", "America/Mexico_City", 0], ["es-US", "America/Los_Angeles", 0], ["es", "Europe/Madrid", 0]]) if (vosea(l, z) !== !!v) fallas.push(`vos o tú equivocado: ${l} ${z}`);
if (fs.readFileSync(new URL("../www/privacidad.html", import.meta.url), "utf8") !== pagina) fallas.push("privacidad.html no coincide con privacidad.js: correr herramientas/privacidad.mjs");
const m = { titularRepetido30d: pct(c.tit / c.dias), fraseRepetida14d: pct(c.area / c.areaN), hazRepetido14d: pct(c.haz / c.dias), diaDistinto: pct(c.salto / (c.dias - N)), nivelesIguales: pct(c.plano / (c.dias - N)), contradiccion: pct(c.choque / c.dias), rachaMala: pct(c.malas / N), puntaje: [q(0), q(.1), q(.5), q(.9), q(1)], compat: banda, textosMalos: fallas.length };
const nota = 20 * (1 - Math.min(1, m.titularRepetido30d / 20)) + 20 * (1 - Math.min(1, m.fraseRepetida14d / 40)) + 5 * (1 - Math.min(1, m.hazRepetido14d / 20)) + 15 * Math.min(1, m.diaDistinto / 70) + 5 * (1 - Math.min(1, m.nivelesIguales / 20)) + 10 * (1 - Math.min(1, m.contradiccion / 10)) + 10 * (1 - Math.min(1, m.rachaMala / 60)) + 5 * (banda[0] >= 10 && banda[0] <= 30 && banda[2] >= 20 && banda[2] <= 45 ? 1 : 0) + 10 * (1 - Math.min(1, fallas.length / 20));
console.log(JSON.stringify(m)); if (process.argv[3]) console.log(fallas.join("\n")); console.log("NOTA A:", nota.toFixed(1)); console.log(new Date().toISOString());
