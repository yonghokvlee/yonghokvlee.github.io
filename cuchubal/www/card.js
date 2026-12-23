// La imagen para el grupo de WhatsApp.
import { payers, paidList, pendingList, receiver, turnDate, pot, money, finished, streak, recap, recapRows, received } from "./logic.js";
const PAPEL = { bg: "#FFFFFF", ink: "#221A1D", soft: "#75686C", line: "#E3DADD", grana: "#7A1730", off: "#E9E1E4" };
const GRANA = { bg: "#7A1730", ink: "#FFFFFF", soft: "#E3C3CB", line: "#934058", grana: "#FFFFFF", off: "#934058" };
/** Lo que el grupo ya logró, para la imagen y el mensaje. */
export function feat(g, t) { const n = streak(g); return n > 1 ? t.run(n) : g.round && !finished(g) && pendingList(g).length ? t.recd(g.members[g.round - 1].name) : ""; }
const F = "'Alegreya Sans','Noto Sans KR','Noto Sans',system-ui,sans-serif", W = 1080, H = 1350, P = 84;
const fit = (c, s, w) => { if (c.measureText(s).width <= w) return s; while (s.length > 1 && c.measureText(s + "…").width > w) s = s.slice(0, -1); return s.trimEnd() + "…"; };
const shrink = (c, s, w, size, min) => { do c.font = `800 ${size}px ${F}`; while (c.measureText(s).width > w && (size -= 3) >= min); return fit(c, s, w); };
/** Hilera de puntadas cortadas, como el jaspe de los cortes. */
function jaspe(c, y, col) { c.fillStyle = col; for (let r = 0; r < 3; r++) for (let x = P + (r % 2) * 13; x < W - P - 6; x += 26) c.fillRect(x, y + r * 9, r === 1 ? 6 : 13, 4); }
/** La rueda: una parte por persona. Se llena por cantidad, sin señalar quién falta. */
function wheel(c, x, y, r, n, p, k, w) {
  const a = 2 * Math.PI / n, gap = n > 1 ? Math.min(.075, a * .25) : 0; c.lineWidth = w; c.lineCap = "butt";
  for (let i = 0; i < n; i++) { c.strokeStyle = i < p ? k.grana : k.off; c.beginPath(); c.arc(x, y, r, i * a - Math.PI / 2 + gap / 2, (i + 1) * a - Math.PI / 2 - gap / 2); c.stroke(); }
}
/** El nombre de quien recibe, lo más grande de la imagen. Si es largo, en dos líneas. */
function who(c, name, x, col, y = 535) {
  c.textAlign = "center"; c.fillStyle = col; const one = shrink(c, name, 480, 148, 84), w = name.split(/\s+/);
  if (one === name || w.length < 2) return c.fillText(one === name ? one : shrink(c, name, 480, 84, 46), x, y);
  const wide = i => { const a = [w.slice(0, i).join(" "), w.slice(i).join(" ")]; return [Math.max(...a.map(s => c.measureText(s).width)), a]; };
  const [, ab] = w.slice(1).map((_, i) => wide(i + 1)).sort((p, q) => p[0] - q[0])[0]; let z = 84; do c.font = `800 ${z}px ${F}`; while (Math.max(...ab.map(s => c.measureText(s).width)) > 490 && (z -= 3) > 46);
  c.fillText(fit(c, ab[0], 490), x, y - 43); c.fillText(fit(c, ab[1], 490), x, y - 43 + z * .88);
}
export function drawCard(cv, g, t, o = {}) {
  const k = !o.start && (o.win !== undefined || finished(g) || !pendingList(g).length) ? GRANA : PAPEL, c = cv.getContext("2d"); cv.width = W; cv.height = H;
  const day = (i, x = { weekday: "short", day: "numeric", month: "short" }) => turnDate(g, i).toLocaleDateString(t.loc, x);
  const txt = (s, x, y, size, col, w = 500, max = W - 2 * P, al = "left") => { c.font = `${w} ${size}px ${F}`; c.fillStyle = col; c.textAlign = al; c.fillText(fit(c, s, max), x, y); c.textAlign = "left"; };
  c.fillStyle = k.bg; c.fillRect(0, 0, W, H); c.textBaseline = "alphabetic"; jaspe(c, 60, k.grana);
  const foot = () => txt(t.imgfoot, W - P, H - 62, 28, k.soft, 500, 500, "right");
  if (o.win !== undefined) {
    const n = g.members.length, i = o.win, X = W / 2; txt(g.name, P, 168, 46, k.ink, 800, 640); txt(t.turn(i + 1, n), W - P, 168, 38, k.soft, 500, 270, "right");
    wheel(c, X, 600, 370, n, i + 1, k, 38); txt(t.hooray, X, 470, 54, k.soft, 500, 560, "center"); c.save(); c.translate(X, 635); c.scale(1.25, 1.25); who(c, g.members[i].name, 0, k.ink, 0); c.restore(); if (received(g, i) >= pot(g)) txt(money(received(g, i)), X, 745, 72, k.ink, 500, 480, "center"); txt(day(i), X, 810, 42, k.soft, 500, 440, "center");
    txt(t.got3(i + 1, n), P, 1130, 54, k.ink, 800); if (i + 1 < n) txt(`${t.imgnext}: ${g.members[i + 1].name}, ${day(i + 1)}`, P, 1196, 42, k.soft); foot(); return cv;
  }
  if (finished(g)) { const r = recap(g), n = r.people; wheel(c, W / 2, 500, 280, n, n, k, 34); c.textAlign = "center"; c.fillStyle = k.ink; c.fillText(shrink(c, t.end, 450, 76, 40), W / 2, 500); txt(`${day(0, { month: "short", year: "numeric" })} – ${day(n - 1, { month: "short", year: "numeric" })}`, W / 2, 562, 36, k.soft, 500, 430, "center"); txt(g.name, P, 910, 60, k.ink, 800); recapRows(g, t).forEach((s, q) => txt(s, P, 1000 + q * 66, 46, k.soft)); foot(); return cv; }
  if (o.start) {
    txt(g.name, P, 168, 42, k.soft); c.fillStyle = k.ink; c.fillText(shrink(c, t.imgstart, W - 2 * P, 92, 44), P, 262); txt(`${t.imgeach}: ${money(g.amount)} × ${payers(g, 0).length} = ${money(pot(g))}`, P, 326, 42, k.ink);
    const m = g.members, cols = m.length > 34 ? 3 : m.length > 12 ? 2 : 1, rows = Math.ceil(m.length / cols), rh = Math.min(118, 860 / rows), G = 36, cw = (W - 2 * P - G * (cols - 1)) / cols, fs = Math.min(cols > 1 ? 44 : 58, rh * .62);
    m.forEach((x, i) => { const X = P + Math.floor(i / rows) * (cw + G), Y = 364 + (i % rows) * rh, b = Y + rh * .68, d = cols > 1 ? day(i, { day: "numeric", month: "numeric", ...(turnDate(g, m.length - 1) - turnDate(g, 0) > 3e10 ? { year: "2-digit" } : {}) }) : day(i); c.font = `500 ${fs * .84}px ${F}`; const dw = c.measureText(d).width; c.fillStyle = k.line; c.fillRect(X, Y + rh - 2, cw, 2); txt(String(i + 1), X, b, fs, k.grana, 800); txt(x.name, X + fs * 1.35, b, fs, k.ink, 500, cw - fs * 1.6 - dw); txt(d, X + cw, b, fs * .84, k.soft, 500, dw + 2, "right"); });
    const extra = g.draws ? [g.kept && t.kept(g.kept), g.moved && t.moved].filter(Boolean).join(". ") : ""; if (extra) txt(extra, P, H - 38, 30, k.soft, 500, 640);
    if (g.draws) txt((g.draws > 1 ? t.drawn2 : t.drawn)(new Date(g.drawnAt).toLocaleString(t.loc, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }), g.draws), P, H - (extra ? 80 : 62), g.draws > 1 ? 30 : 34, k.ink, 800, 650); foot(); return cv;
  }
  const n = payers(g).length, p = paidList(g), miss = n - p.length, X = W / 2;
  txt(g.name, P, 168, 46, k.ink, 800, 640); txt(t.turn(g.round + 1, g.members.length), W - P, 168, 38, k.soft, 500, 270, "right");
  wheel(c, X, 510, 290, n, p.length, k, 30);
  txt(t.gets, X, 408, 42, k.soft, 500, 420, "center"); c.textAlign = "center"; who(c, receiver(g).name, X, k.ink); txt(money(pot(g)), X, 622, 60, k.ink, 500, 400, "center"); txt(day(g.round), X, 676, 38, k.soft, 500, 380, "center");
  txt(miss ? t.paidn(p.length, n) : t.all, P, 880, 56, k.ink, 800, 620); if (miss) txt(t.imgmiss(miss), W - P, 880, 40, k.soft, 500, 330, "right");
  if (o.names !== false && p.length) {
    // nombres corridos, como en una libreta
    let fs = 58, lines; do { c.font = `500 ${fs}px ${F}`; lines = [""]; p.forEach((m, i) => { const s = fit(c, m.name, 420) + (i < p.length - 1 ? "," : ""), cur = lines.at(-1); if (cur && c.measureText(cur + " " + s).width > W - 2 * P) lines.push(s); else lines[lines.length - 1] = cur ? cur + " " + s : s; }); } while (lines.length * fs * 1.28 > 182 && (fs -= 2) > 18);
    lines.forEach((s, i) => txt(s, P, 902 + fs + i * fs * 1.28, fs, k.ink, 500, W - 2 * P + 10));
  }
  c.fillStyle = k.line; c.fillRect(P, 1126, W - 2 * P, 2);
  const rows = []; const f = feat(g, t); if (f) rows.push([f, k.grana, 800]); if (g.round + 1 < g.members.length) rows.push([`${t.imgnext}: ${g.members[g.round + 1].name}, ${day(g.round + 1)}`, k.ink, 500]); rows.push([`${t.imgeach}: ${money(g.amount)}`, k.soft, 500]);
  rows.forEach(([s, col, w], i) => txt(s, P, 1178 + i * 50, 40, col, w, i === 2 || (rows.length < 3 && i === rows.length - 1) ? 560 : W - 2 * P)); foot(); return cv;
}
