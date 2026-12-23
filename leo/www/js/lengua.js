// Divide palabras españolas en lo que un niño necesita saber para leerlas.
const V = "aeiouáéíóúü", DEB = "iuü";
const TR = /^(pr|br|tr|dr|cr|gr|fr)/, TL = /^(pl|bl|cl|gl|fl)/;
export const partes = t => t.toLowerCase().normalize("NFC").replace(/[^a-zñáéíóúü ]/g, "").split(/\s+/).filter(Boolean);
// Requisitos de una palabra: letras y estructuras (coda, dip, trab_r, trab_l).
export function requisitos(w) {
  const r = new Set(); let i = 0;
  while (i < w.length) {
    const s = w.slice(i);
    if (TR.test(s) || TL.test(s)) { r.add(TR.test(s) ? "trab_r" : "trab_l"); r.add(s[0]); r.add(s[1]); i += 2; continue; }
    const d = ["ch", "ll", "rr"].find(x => s.startsWith(x)); if (d) { r.add(d); i += 2; continue; }
    if (s.startsWith("qu")) { r.add("q"); i += 2; continue; }
    if (/^gu[eiéí]/.test(s)) { r.add("g"); i += 2; continue; }
    const c = s[0];
    if (V.includes(c)) {
      const b = c.normalize("NFD")[0]; r.add(b);
      const n = s[1]; if (n && V.includes(n) && (DEB.includes(c) || DEB.includes(n)) && !/[íú]/.test(c + n) && !(c === n)) r.add("dip");
    } else {
      r.add(c); if (!s[1] || !V.includes(s[1])) if (!(c === "y" && w.length === 1)) r.add("coda");
      if (c === "y" && !s[1] && w.length > 1) r.add("dip");
    }
    i++;
  }
  return r;
}
