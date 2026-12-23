// Los doce animales en siluetas de líneas rectas, como recortadas en papel.
// La postura parte de los animales de Noto Emoji (OFL); los puntos y las líneas se eligieron a mano.
// Cada animal: cuerpo / otras líneas / estrellas sueltas (ojos). Coordenadas de 0 a 100.
const T = `
6,38 24,27 28,14 38,12 43,22 52,17 57,26 54,34 70,31 84,44 87,58 78,71 60,72 36,74 38,62 30,50 14,46 6,38/87,58 96,72 82,86 60,80 38,86/31,36
7,39 15,28 8,13 20,22 30,20 36,8 38,24 52,30 74,30 84,42 82,70 82,86 73,86 74,72 69,62 53,66 51,88 42,88 43,70 30,62 26,51 17,46 7,39/84,42 90,62 93,75;30,62 30,85 37,85 37,67/24,32
5,39 12,29 17,17 24,13 30,20 37,13 41,24 50,31 68,31 78,45 82,56 76,66 74,86 61,86 59,66 47,66 43,86 29,86 31,64 26,51 12,50 5,39/82,56 93,50 95,60 86,68;50,31 50,46;59,31 58,47;68,31 65,47/21,34
24,52 29,44 37,34 34,22 41,11 49,20 48,33 60,19 71,17 71,30 56,42 57,50 68,58 80,60 81,72 71,76 70,84 58,88 44,88 32,86 33,74 30,60 24,52//43,47
22,28 30,21 42,19 50,8 52,19 66,18 60,26 70,31 60,36 56,44 28,42 27,36 37,33 36,30 22,28/56,44 60,50 42,62 41,71 48,74 55,61 74,60 74,52 70,42 76,32 80,45 85,58 78,69 64,69 60,80 46,86 32,80 27,66 32,53 44,43;27,66 17,60 19,48;32,80 21,85 17,74;78,69 82,80 70,80;30,21 25,12 36,9/41,27
22,30 30,20 44,18 54,25 56,36 50,47 40,55 37,62 44,67 60,65 74,59 84,49 93,37 95,48 89,64 77,77 58,85 40,85 26,78 20,66 23,53 34,43 39,38 30,38 22,34 22,30/22,32 12,36;5,32 12,36 7,43/41,27
6,44 9,31 17,21 22,9 27,19 40,26 50,36 66,34 78,43 81,56 70,70 66,80 54,89 45,88 56,75 61,61 43,64 30,73 38,84 26,84 22,71 30,60 25,51 27,41 18,43 14,49 6,44/78,43 88,54 96,55 88,66 81,56;25,51 12,55 8,67 15,77;27,19 37,14 43,20 40,26/18,31
22,45 27,34 22,28 33,25 36,16 45,9 42,25 48,17 60,13 52,28 63,29 61,37 66,36 68,26 76,27 74,40 79,52 78,80 69,80 68,64 63,64 62,88 52,88 51,74 49,83 42,83 41,70 38,57 26,54 22,45/36,57 30,66 26,54/38,40
18,38 22,25 36,18 50,22 56,31 64,31 64,42 57,46 50,59 36,62 22,56 12,51 12,41 18,38/50,59 57,57 62,74 70,71 73,60 66,35 66,20 75,11 87,18 86,27 78,20 74,28 82,55 78,76 62,84 46,88 26,88 30,76 30,60;26,52 26,36 36,35 46,30 50,42 48,53 37,57 26,52/33,43 44,40
14,35 24,28 25,17 33,20 35,10 41,18 49,11 46,24 48,37 54,45 57,32 68,25 80,30 86,42 80,50 76,60 68,53 60,68 46,76 32,73 22,60 21,48 25,40 14,35/46,76 49,89 37,89;34,74 31,84 21,83;38,46 35,57 44,65 57,59;25,40 17,48 19,37/31,31
31,16 42,11 53,16 60,30 59,44 50,55 36,55 27,46 25,30 31,16/31,16 21,12 13,22 17,38 25,30;53,16 63,12 70,22 67,35 60,30;27,46 29,68 27,87 39,87 41,68 45,68 45,88 57,87 58,70 66,66 64,81 74,79 76,58 87,49 76,50 60,40/34,34 50,34 42,43
8,52 11,38 14,28 22,20 27,25 45,18 62,17 76,23 85,38 84,52 80,64 79,78 69,78 67,68 49,72 48,86 37,86 36,74 29,74 28,84 19,84 18,70 10,62 8,52/76,23 86,15 93,22 86,28 82,21;16,56 24,52 32,57 28,64 18,62 16,56/21,43 41,47`.trim();
const pt = s => s ? s.split(" ").map(p => p.split(",").map(Number)) : [];
// ¿El punto cae dentro de la figura? Separa los pliegues (adentro) de las patas y colas (afuera).
const dentro = ([x, y], q) => { let d = false; for (let i = 0, k = q.length - 1; i < q.length; k = i++) { const [a, b] = q[i], [c, e] = q[k]; if (b > y !== e > y && x < (c - a) * (y - b) / (e - b) + a) d = !d; } return d; };
// l: todas las líneas; n: cuántas de ellas son cuerpo; p: pliegues; o: ojos. El widget de Android dibuja lo mismo.
export const FIGURAS = T.split("\n").map((r, i) => {
  const [c, o, ojos] = r.split("/"), l = [c, ...o.split(";")].filter(Boolean).map(pt), n = i === 4 || i === 8 ? 2 : i === 10 ? 4 : 1;
  const p = l.slice(n).flatMap(q => q.slice(1).map((z, k) => [q[k], z])).filter(([a, b]) => l.slice(0, n).some(q => dentro([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q)));
  return { l, n, p, o: pt(ojos) };
});
const linea = q => "M" + q.map(p => p.join(" ")).join("L");
// Silueta llena para que el animal se reconozca de un vistazo. El aro solo se ve en tamaño grande.
export const animal = (i, cls = "") => { const { l, n, p, o } = FIGURAS[i], d = q => q.map(linea).join(""); return `<svg class="an ${cls}" viewBox="-3 -1 106 100" aria-hidden="true"><g class="aro"><circle cx="50" cy="49" r="68"/><circle class="gr" cx="50" cy="49" r="65" pathLength="360"/></g><path class="li" pathLength="1" d="${d(l)}"/><path class="velo" d="${d(l.slice(0, n))}"/><path class="ple" d="${d(p)}"/>${o.map(([x, y], k) => `<circle class="h2" style="--f:${k}" cx="${x}" cy="${y}" r="3.2"/>`).join("")}</svg>`; };
// La bolsita de la suerte: cuerpo, pliegues, cordón y una estrella.
export const bolsa = c => `<svg class="bo ${c}" viewBox="0 0 100 100" aria-hidden="true"><path class="h1" d="M36 34C20 46 10 60 12 76c2 14 16 19 38 19s36-5 38-19c2-16-8-30-24-42z"/><path class="h1" d="M37 28L27 11l12 5 11-9 11 9 12-5-10 17z"/><path class="cor" d="M34 31h32M58 31c12-2 20 4 20 14M58 31c8 4 12 10 11 20"/><path class="h2" d="M50 50l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/></svg>`;
// La orilla con grados, como en los calendarios viejos.
export const franja = () => `<svg class="fr" aria-hidden="true" width="100%" height="16"><defs><pattern id="fr" width="60" height="16" patternUnits="userSpaceOnUse"><path d="M.5 16V3M12.5 16v-6M24.5 16v-6M36.5 16v-6M48.5 16v-6"/></pattern></defs><rect width="100%" height="16" fill="url(#fr)"/></svg>`;
