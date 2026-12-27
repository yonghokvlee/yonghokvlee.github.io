import { getStroke } from "./lib/perfect-freehand.js";
// Trazos de cada letra en molde, en el orden en que se escriben. Caja de 100 de ancho; renglón de 40 a 80.
const PALO = x => `M${x} 8L${x} 80`, BOLA = "M70 60A20 20 0 0 0 30 60A20 20 0 0 0 70 60";
export const TRAZOS = {
  a: [BOLA, "M70 40L70 80"], b: [PALO(31), "M31 60A20 20 0 0 1 71 60A20 20 0 0 1 31 60"], c: ["M66 48A20 20 0 1 0 66 72"], d: [BOLA, PALO(70)],
  e: ["M31 60L69 60A20 20 0 1 0 64 74"], f: ["M67 14C55 4 46 12 46 26L46 80", "M32 40L62 40"], g: [BOLA, "M70 40L70 96C70 115 40 116 32 104"], h: [PALO(32), "M32 60C32 34 68 34 68 60L68 80"],
  i: ["M50 40L50 80", "M50 20L50 21"], j: ["M55 40L55 98C55 113 40 113 33 106", "M55 20L55 21"], k: [PALO(34), "M64 40L35 61", "M45 55L66 80"], l: ["M46 8L46 66Q46 80 60 79"],
  m: ["M20 40L20 80", "M20 56C20 35 50 35 50 56L50 80", "M50 56C50 35 80 35 80 56L80 80"], n: ["M32 40L32 80", "M32 60C32 34 68 34 68 60L68 80"], ñ: ["M32 40L32 80", "M32 60C32 34 68 34 68 60L68 80", "M37 25C44 14 55 30 63 20"],
  o: ["M50 40A20 20 0 0 0 50 80A20 20 0 0 0 50 40"], p: ["M31 40L31 112", "M31 60A20 20 0 0 1 71 60A20 20 0 0 1 31 60"], q: [BOLA, "M70 40L70 112"], r: ["M38 40L38 80", "M38 60C39 43 52 37 65 42"],
  s: ["M65 47C58 36 36 37 36 49C37 62 65 57 65 70C65 83 40 84 34 73"], t: ["M48 18L48 66C48 80 58 82 66 77", "M33 40L64 40"], u: ["M32 40L32 62C32 86 68 86 68 62L68 40", "M68 40L68 80"], v: ["M30 40L50 80L70 40"],
  w: ["M16 40L33 80L50 44L67 80L84 40"], x: ["M32 40L68 80", "M68 40L32 80"], y: ["M30 40L51 78", "M71 40L42 112"], z: ["M32 40L68 40L32 80L68 80"]
};
const NS = "http://www.w3.org/2000/svg";
// Monta la letra en el svg y avisa con fin() al completarla. Perdona: basta seguir el camino de cerca.
export function montar(svg, letra, fin) {
  const T = TRAZOS[letra], el = (n, a, h) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); (h || svg).append(e); return e; };
  svg.setAttribute("viewBox", "4 0 92 122"); svg.innerHTML = ""; for (const [y, c] of [[40, "r2"], [80, "r1"], [112, "r2"]]) el("path", { d: `M4 ${y}H96`, class: c });
  T.forEach(d => el("path", { d, class: "molde" })); const crayon = el("path", { class: "crayon" }), guia = el("path", { class: "guia" }), tinta = T.map(d => el("path", { d, class: "tinta" })), punto = el("circle", { r: 5.4, class: "punto" }), num = el("text", { class: "num" });
  // La raya del dedo se ve tal cual, con cuerpo de crayón.
  let raya = [], hechas = ""; const pinta = () => { const o = getStroke(raya, { size: 7, thinning: .55, smoothing: .6, streamline: .4 }); crayon.setAttribute("d", hechas + (o.length ? "M" + o.map(q => q.map(n => n.toFixed(1)).join(" ")).join("L") + "Z" : "")); };
  let i = 0, pts = [], j = 0, largo = 0, dentro = false;
  const paso = () => { if (i >= T.length) { punto.remove(); num.remove(); guia.remove(); svg.classList.add("lista"); fin(); return; }
    const p = tinta[i]; largo = p.getTotalLength(); const n = Math.max(1, Math.round(largo / 3)); pts = Array.from({ length: n + 1 }, (_, k) => p.getPointAtLength(largo * k / n)); j = 0; guia.setAttribute("d", T[i]); num.textContent = T.length > 1 ? i + 1 : ""; mueve(); };
  const mueve = () => { const q = pts[j], p = tinta[i]; punto.setAttribute("cx", q.x); punto.setAttribute("cy", q.y); num.setAttribute("x", q.x); num.setAttribute("y", q.y + 2.6); p.style.visibility = j ? "visible" : "hidden"; p.style.strokeDasharray = `${j ? largo * j / (pts.length - 1) + .1 : 0} 999`; };
  tinta.forEach(p => { p.style.visibility = "hidden"; });
  const xy = ev => { const m = svg.getScreenCTM().inverse(); return new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m); };
  const sigue = ev => { if (!dentro || i >= T.length) return; const a = xy(ev); raya.push([a.x, a.y]); pinta(); let k = j; for (let n = j; n < Math.min(pts.length, j + 4); n++) if (Math.hypot(pts[n].x - a.x, pts[n].y - a.y) < 11) k = n; if (k > j) { j = k; mueve(); } if (j >= pts.length - 2) { j = pts.length - 1; mueve(); i++; svg.dispatchEvent(new Event("trazo")); paso(); if (i < T.length) dentro = Math.hypot(pts[0].x - a.x, pts[0].y - a.y) < 9; } };
  // Dos intentos sin avanzar (empezó en otro lado o al revés): se vuelve a mostrar ese trazo. Idea de hanzi-writer (MIT).
  let fallos = 0, antes = 0, vista = null, mano = null;
  const muestra = (ks, demora) => { vista?.cancel(); mano?.remove(); const m = mano = el("circle", { r: 4, class: "mano" }), P = ks.flatMap(k => { const n = tinta[k].getTotalLength(); return Array.from({ length: 9 }, (_, q) => tinta[k].getPointAtLength(n * q / 8)); }), en = (q, o) => ({ transform: `translate(${q.x}px,${q.y}px)`, opacity: o });
    vista = m.animate(P.flatMap((q, k) => k && k % 9 === 0 ? [en(P[k - 1], 0), en(q, 0)] : [en(q, 1)]), { duration: 900 * ks.length + 500, delay: demora }); vista.onfinish = () => m.remove(); };
  const suelta = () => { dentro = false; if (i >= T.length) return; if (i * 1e3 + j > antes) { fallos = 0; antes = i * 1e3 + j; return; } crayon.setAttribute("d", hechas); svg.dispatchEvent(new Event("fallo")); if (++fallos >= 2) { fallos = 0; svg.dataset.pistas = 1 + +(svg.dataset.pistas || 0); hechas = ""; crayon.setAttribute("d", ""); muestra([i], 100); } };
  svg.onpointerdown = ev => { vista?.cancel(); mano?.remove(); hechas = crayon.getAttribute("d") || ""; raya = []; const a = xy(ev); if (i < T.length && j && Math.hypot(pts[0].x - a.x, pts[0].y - a.y) < 12 && Math.hypot(pts[j].x - a.x, pts[j].y - a.y) > 14) { j = 0; mueve(); } /* también se vale empezar otra vez ese trazo */ if (i < T.length && Math.hypot(pts[j].x - a.x, pts[j].y - a.y) < 20) { dentro = true; try { svg.setPointerCapture(ev.pointerId); } catch { /* dedo ya levantado */ } if (pts.length < 4) { j = pts.length - 1; mueve(); i++; paso(); dentro = false; } else sigue(ev); } };
  svg.onpointermove = ev => { for (const e of ev.getCoalescedEvents?.() ?? [ev]) sigue(e); sigue(ev); }; svg.onpointerup = svg.onpointercancel = suelta;
  svg.puntos = () => T.map((_, k) => { const p = tinta[k], n = p.getTotalLength(); const m = svg.getScreenCTM(); return Array.from({ length: Math.max(2, Math.round(n / 5) + 1) }, (_, q, t = Math.max(2, Math.round(n / 5) + 1)) => { const c = p.getPointAtLength(n * q / (t - 1)); return [c.x * m.a + m.e, c.y * m.d + m.f]; }); }); // para las pruebas
  // Al empezar muestra una vez cómo se escribe, trazo por trazo.
  paso(); muestra(T.map((_, k) => k), 500);
}
