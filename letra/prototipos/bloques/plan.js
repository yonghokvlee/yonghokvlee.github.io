// Los primeros tableros: cada dos o tres llega una situación nueva. t: tema, n: palabras, par: borradas mínimas, vis: palabras a la vista, extra: borradas de más
export const sin = w => w.normalize("NFD").replace(/[\u0300-\u0302\u0304-\u036f]/g, m => m === "\u0303" ? m : "").normalize("NFC");
export const PLAN = [
  { t: 0, n: 2, extra: 9 }, { t: 1, n: 3, par: [1, 1], vis: [1, 2], extra: 2, tw: "cae" }, { t: 3, n: 4, par: [1, 1], vis: [2, 3], pensar: 1, extra: 2 },
  { t: 2, n: 4, par: [1, 1], vis: [2, 3], pensar: 1, extra: 0, tw: "una" }, { t: 4, n: 4, par: [1, 2], vis: [1, 3], gomas: 2, extra: 1, tw: "piedra" }, { t: 5, n: 5, par: [2, 2], vis: [2, 4], pensar: 1, extra: 1 },
  { t: 6, n: 5, par: [1, 2], vis: [2, 3], oculto: 4, extra: 1, tw: "oculto" }, { t: 7, n: 5, par: [1, 1], vis: [2, 4], pensar: 1, extra: 0, tw: "una" }, { t: 8, n: 5, par: [1, 2], vis: [2, 4], extra: 1, mist: 1, tw: "mist" },
  { t: 9, n: 6, par: [2, 3], vis: [2, 4], gomas: 2, oculto: 3, pensar: 1, extra: 1 }, { t: 0, n: 6, par: [1, 1], vis: [3, 5], pensar: 1, extra: 0, tw: "una" }, { t: 1, n: 7, par: [2, 3], vis: [3, 5], pensar: 1, extra: 1 },
];
