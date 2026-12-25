// Ocho dibujos de papel cortado que usan las cartas, el sobre y la tabla. Todos en 60 x 60, hechos a mano para este juego.
const p = (d, f = "currentColor", x = "") => `<path fill="${f}" d="${d}"${x}/>`, O = "#0002";
export const FIG = {
  flor: p("M30 4L40 14 54 12 50 26 58 38 44 42 38 56 28 46 14 52 14 38 2 30 14 20 14 8 26 12Z") + p("M30 21L38 25 38 34 30 38 22 34 22 25Z", "#fff"),
  luna: p("M38 3L22 9 12 24 14 42 28 55 46 54 54 46 38 44 28 32 28 16Z") + p("M22 9L12 24 14 42 28 55 22 38 22 22Z", O),
  pez: p("M4 30L18 16 36 16 46 27 58 16 55 30 58 44 46 33 36 44 18 44Z") + p("M14 25L19 25 19 30 14 30Z", "#fff") + p("M28 17L36 16 46 27 46 33 36 44 28 43 33 30Z", O),
  hoja: p("M50 6L52 28 42 46 22 52 8 58 5 54 14 44 14 26 28 12Z") + p("M43 14L46 17 11 53 8 50Z", "#fff"),
  taza: p("M8 18H46L43 46 36 54H18L11 46Z") + p("M45 22L57 22 57 38 43 42 44 36 52 34 52 28 44 28Z") + p("M30 18H46L43 46 36 54H28Z", O) + p("M19 4L23 4 21 13 17 13ZM31 4L35 4 33 13 29 13Z"),
  llave: p("M18 4L32 8 36 22 28 32 56 54 50 58 44 53 39 58 34 53 39 48 22 35 8 32 4 18Z") + p("M18 13L26 18 24 25 16 25 13 18Z", "#fff"),
  casa: p("M30 5L57 29 50 34 50 55 10 55 10 34 3 29Z") + p("M24 36H36V55H24Z", "#fff") + p("M30 5L57 29 50 34 30 16Z", O),
  estrella: p("M30 3L37 22 57 23 41 36 47 56 30 44 13 56 19 36 3 23 23 22Z") + p("M30 3L37 22 57 23 41 36 47 56 30 44Z", O),
};
export const NOMBRES = Object.keys(FIG), TINTA = ["#E8302A", "#1F7FC4", "#1B8A5A", "#C77A00"];
export const fig = (n, c = "currentColor", k = "") => `<svg class="fig ${k}" viewBox="0 0 60 60" style="color:${c}" aria-hidden="true">${FIG[n]}</svg>`;
export const carta = ([n, f, c]) => `<span class="nai" style="color:${TINTA[c]}"><b>${n}</b>${fig(f, TINTA[c])}</span>`;
export const sobre = d => `<div class="sobre">${d}<svg viewBox="0 0 120 80" aria-hidden="true"><path fill="#F6E7C1" d="M2 4H118V78H2Z"/><path fill="#E4CC95" d="M2 78L46 40H74L118 78Z"/><path class="tapa" fill="#D9BB7A" d="M2 4H118L60 48Z"/><path class="lacre" fill="#C93227" d="M60 34L70 39 72 50 64 57 53 55 48 46 51 37Z"/></svg></div>`;
