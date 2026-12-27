// Animales de dos sílabas. Cada dibujo se corta por el cuello: la cabeza es la primera sílaba y el cuerpo la segunda.
// cola: [x, y] si la cola o el ala suben más que el cuello por la izquierda.
// x: centro del cuello; h: dónde termina la cabeza; b: dónde empieza el cuerpo; a: ancho del cuello [cabeza, cuerpo]; e: escala de la cabeza en cuerpo ajeno (todo de 0 a 1).
export const ANIMALES = {
  pato: { x: .52, h: .43, b: .455, a: [.13, .3], e: 1.12 }, gato: { x: .5, h: .325, b: .335, a: [.24, .3], e: 1.02 }, sapo: { x: .5, h: .325, b: .345, a: [.44, .46], e: 1 }, mono: { x: .5, h: .358, b: .36, a: [.26, .3], e: 1.02 },
  vaca: { x: .5, h: .435, b: .437, a: [.3, .34], e: .92 }, foca: { x: .505, h: .335, b: .35, a: [.31, .33], e: 1.06 }, rana: { x: .5, h: .3, b: .31, a: [.24, .24], e: 1.12 }, loro: { x: .5, h: .4, b: .405, a: [.32, .36], e: .98 },
  puma: { x: .515, h: .305, b: .3, a: [.22, .28], e: 1 }, mula: { x: .5, h: .435, b: .435, a: [.24, .28], e: .94 }, pollo: { x: .535, h: .4, b: .41, a: [.32, .36], e: .92, cola: [.33, .33] }, zorro: { x: .5, h: .345, b: .345, a: [.2, .26], e: 1 }
};
const CAB = { pa: "pato", ga: "gato", sa: "sapo", mo: "mono", va: "vaca", fo: "foca", ra: "rana", lo: "loro", pu: "puma", mu: "mula", po: "pollo", zo: "zorro" }, CUE = { to: "pato", po: "sapo", no: "mono", ca: "vaca", na: "rana", ro: "loro", ma: "puma", la: "mula", llo: "pollo", rro: "zorro" };
export const cabezaDe = c => CAB[c], cuerpoDe = d => CUE[d]; // de qué animal es cada mitad
export const CABEZAS = Object.keys(CAB), CUERPOS = Object.keys(CUE);
const OFENDE = new Set(["vato", "papo", "moro", "loca", "mopo", "paca", "mona", "puto", "poto", "popo", "porro", "forro", "zopo", "zorra", "follo"]); // estos nunca salen
const NO = new Set(["papo", "moro", "loca", "mopo", "paca", "gano", "sano", "vano", "mona", "saca", "moca", "pana", "gana", "sana", "vana", "lona", "paro", "varo", "foro", "raro", "vato", "rapo", "rato", "loto", "puto", "poto", "popo", "porro", "forro", "zopo", "poca", "poro", "zona", "puro", "puna", "pona", "muro", "pala", "gala", "sala", "rala", "mola", "lola", "vala", "loma", "rama", "gama", "fama", "sama", "vama", "poma", "gallo", "fallo", "vallo", "rallo", "mollo", "parro", "sarro", "morro", "garro", "varro", "muca"]); // no salen: ofenden o ya quieren decir otra cosa
const COSAS = { moto: "moto", foto: "camara" }; // palabras de verdad que no son animales
export const existe = (c, d) => c + d in ANIMALES ? "animal" : c + d in COSAS ? "cosa" : "", sirve = (c, d) => !NO.has(c + d) && !OFENDE.has(c + d), cabe = sirve; // las palabras que ya quieren decir otra cosa tampoco salen a la puerta: un sapo-mono no se llama «sano»
const img = (n, estilo) => `<img src="img/fiesta/${n}.webp" alt="" draggable="false" style="${estilo}">`, p = n => (n * 100).toFixed(2) + "%";
// Gola de papel plisado: tapa la unión y hace de traje de fiesta.
const GOLA = (() => { const n = 9, ps = []; for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, X = 60 + u * 50, Y = 20 + (1 - u * u) * 7, an = 8.2 - Math.abs(u) * 1.6, al = 17 - Math.abs(u) * 4; ps.push([Math.abs(u), `<g transform="rotate(${(-u * 24).toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)})"><ellipse cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" rx="${an.toFixed(1)}" ry="${al.toFixed(1)}" fill="#F7F8F3" stroke="#22317A" stroke-width="3"/><path d="M${X.toFixed(1)} ${(Y - al * .45).toFixed(1)}v${(al * .95).toFixed(1)}" stroke="#F4B71E" stroke-width="3.4" stroke-linecap="round"/></g>`]); } return `<svg class="gola" viewBox="0 0 120 48">${ps.sort((a, b) => b[0] - a[0]).map(x => x[1]).join("")}</svg>`; })();
// Otras posturas de los ocho animales, dibujadas aparte: duerme, salta, baila.
export const pose = (n, k) => `<span class="bicho pose p-${k}">${img(n + "-" + k, "")}</span>`;
export function bicho(c, d) {
  if (c + d in ANIMALES) { const A = ANIMALES[c + d], an = Math.max(A.a[0], A.a[1]) + .05, al = an * .4 * 640 / 896; return `<span class="bicho entero">${img(c + d, "")}<span class="cuello" style="left:${p(A.x - an / 2)};width:${p(an)};top:${p(A.b - al * .36)}">${GOLA}</span></span>`; } // todos con gola: que nadie se delate por el traje
  if (COSAS[c + d]) return `<span class="bicho">${img(COSAS[c + d], "").replace("<img", `<img class="cosa c-${c + d}"`)}</span>`; // una palabra de verdad se vuelve la cosa misma: un mono montado en la moto parecía «mono»
  const h = CAB[c], b = CUE[d], H = ANIMALES[h], B = ANIMALES[b], e = H.e, an = Math.max(H.a[0] * e, B.a[1]) + .07, al = an * .4 * 640 / 896;
  return `<span class="bicho">${img(b, B.cola ? `clip-path:polygon(0 ${p(B.cola[1])},${p(B.cola[0])} ${p(B.cola[1])},${p(B.cola[0])} ${p(B.b)},100% ${p(B.b)},100% 100%,0 100%)` : `clip-path:inset(${p(B.b)} 0 0 0)`)}<span class="cab" style="transform-origin:${p(B.x)} ${p(B.b)}">${img(h, `clip-path:inset(0 0 ${p(1 - H.h - .02)} ${p(H.cola ? H.cola[0] : 0)});transform-origin:${p(H.x)} ${p(H.h)};transform:translate(${p(B.x - H.x)},${p(B.b - H.h - .02)}) scale(${e})`)}</span><span class="cuello" style="left:${p(B.x - an / 2)};width:${p(an)};top:${p(B.b - al * .36)}">${GOLA}</span></span>`;
}
// Solo la cabeza o solo el cuerpo, para armar con dibujos en vez de sílabas.
export function mitad(k, sil) { const n = k === "c" ? CAB[sil] : CUE[sil], A = ANIMALES[n], y0 = k === "c" ? .04 : A.b, y1 = k === "c" ? A.h : .96, an = k === "c" ? .62 : .8;
  return `<svg class="mitad" viewBox="${((A.x - an / 2) * 640).toFixed(0)} ${(y0 * 896).toFixed(0)} ${(an * 640).toFixed(0)} ${((y1 - y0) * 896).toFixed(0)}"><image href="img/fiesta/${n}.webp" width="640" height="896"/></svg>`; }
// Dónde cae el centro de la cabeza, para ponerle un sombrero.
export const cuello = x => p((ANIMALES[x.c + x.d] || ANIMALES[CUE[x.d]]).x);
