// La imagen para el grupo de WhatsApp.
import { payers, paidList, pendingList, receiver, turnDate, pot, money, finished, streak } from "./logic.js";
const K = { bg: "#0F4C4A", ink: "#FFFFFF", soft: "#BFE0DA", chip: "#1C6562", hot: "#FFC94A", band: ["#FFC94A", "#E4572E", "#F7F3E8", "#35A79C"] };
const FIESTA = { ...K, bg: "#8E1B4C", soft: "#F6CBDD", chip: "#A93264", band: ["#FFD166", "#06B6A2", "#FFFFFF", "#F26B3A"] };
/** Lo que el grupo ya logró, para la imagen y el mensaje. */
export function feat(g, t) { const n = streak(g); return n > 1 ? "🔥 " + t.run(n) : g.round && !finished(g) && pendingList(g).length ? "🎉 " + t.recd(g.members[g.round - 1].name) : ""; }
const F = "'Trebuchet MS','Noto Sans',system-ui,sans-serif";
const fit = (c, s, w) => { if (c.measureText(s).width <= w) return s; while (s.length > 1 && c.measureText(s + "…").width > w) s = s.slice(0, -1); return s.trimEnd() + "…"; };
const shrink = (c, s, w, size, min) => { do c.font = `800 ${size}px ${F}`; while (c.measureText(s).width > w && (size -= 4) >= min); return fit(c, s, w); };
/** Franja de rombos inspirada en los tejidos. */
function band(c, y, h, k) {
  c.fillStyle = k[3]; c.fillRect(0, y, 1080, h);
  for (let x = -h / 2, i = 0; x < 1080 + h; x += h, i++) { for (const [r, col] of [[.5, k[i % 2]], [.24, k[2]]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x + h / 2, y + h / 2 - h * r); c.lineTo(x + h / 2 + h * r, y + h / 2); c.lineTo(x + h / 2, y + h / 2 + h * r); c.lineTo(x + h / 2 - h * r, y + h / 2); c.fill(); } }
}
export function drawCard(cv, g, t, o = {}) {
  const k = !o.start && (finished(g) || !pendingList(g).length) ? FIESTA : K, c = cv.getContext("2d"), W = 1080, H = 1350, P = 72; cv.width = W; cv.height = H;
  const day = i => turnDate(g, i).toLocaleDateString(t.loc, { weekday: "short", day: "numeric", month: "short" });
  const txt = (s, x, y, size, col, w = 400, max = W - 2 * P) => { c.font = `${w} ${size}px ${F}`; c.fillStyle = col; c.fillText(fit(c, s, max), x, y); };
  c.fillStyle = k.bg; c.fillRect(0, 0, W, H); band(c, 0, 64, k.band); band(c, H - 64, 64, k.band); c.textBaseline = "alphabetic"; c.textAlign = "left";
  txt(g.name, P, 158, 46, k.ink, 700);
  if (finished(g)) { c.fillStyle = k.hot; c.fillText(shrink(c, t.end, W - 2 * P, 92, 48), P, 640); txt(t.endsub, P, 720, 46, k.ink); txt(t.imgfoot, P, H - 96, 30, k.soft); return cv; }
  if (o.start) {
    c.fillStyle = k.hot; c.fillText(shrink(c, t.imgstart, W - 2 * P, 84, 44), P, 262); txt(`${t.imgeach}: ${money(g.amount)} × ${payers(g, 0).length} = ${money(pot(g))}`, P, 326, 40, k.ink, 700);
    const m = g.members, cols = m.length > 30 ? 3 : m.length > 10 ? 2 : 1, rows = Math.ceil(m.length / cols), rh = Math.min(84, 850 / rows), cw = (W - 2 * P) / cols, fs = Math.min(40, rh * .5);
    m.forEach((x, i) => { const X = P + Math.floor(i / rows) * cw, Y = 372 + (i % rows) * rh, b = Y + rh / 2 + fs * .2, dw = cols > 1 ? fs * 2.7 : 260; c.fillStyle = k.chip; c.beginPath(); c.roundRect(X, Y, cw - 14, rh - 8, 14); c.fill(); txt(String(i + 1), X + 16, b, fs, k.hot, 800); txt(x.name, X + 24 + fs * 1.3, b, fs, k.ink, 600, cw - 44 - fs * 1.3 - dw); c.textAlign = "right"; txt(cols > 1 ? turnDate(g, i).toLocaleDateString(t.loc, { day: "numeric", month: "numeric" }) : day(i), X + cw - 30, b, fs * .8, k.soft, 400, dw); c.textAlign = "left"; });
    c.textAlign = "right"; txt(t.imgfoot, W - P, 1262, 26, k.soft); c.textAlign = "left"; return cv;
  }
  const n = payers(g).length, p = paidList(g), miss = pendingList(g).length, who = receiver(g).name;
  txt(t.turn(g.round + 1, g.members.length), P, 210, 36, k.soft);
  txt(t.gets, P, 306, 38, k.soft); const nm = shrink(c, who, W - 2 * P, 124, 60); c.fillStyle = k.hot; c.fillText(nm, P, 418);
  txt(`${money(pot(g))}  ·  ${day(g.round)}`, P, 490, 48, k.ink, 700);
  // avance
  const y = 552, w = W - 2 * P; c.fillStyle = k.chip; c.beginPath(); c.roundRect(P, y, w, 34, 17); c.fill();
  if (p.length) { c.fillStyle = k.hot; c.beginPath(); c.roundRect(P, y, Math.max(34, w * p.length / n), 34, 17); c.fill(); }
  txt(miss ? t.paidn(p.length, n) : t.all, P, 654, 50, k.ink, 800, 620);
  if (miss) { c.textAlign = "right"; txt(t.imgmiss(miss), W - P, 654, 36, k.soft, 400, 330); c.textAlign = "left"; }
  // nombres
  const top = 700, bottom = 1050, show = o.names !== false && p.length;
  if (show) {
    const cols = p.length > 24 ? 4 : p.length > 12 ? 3 : 2, rows = Math.ceil(p.length / cols), rh = Math.min(74, (bottom - top) / rows), cw = w / cols, fs = Math.min(38, rh * .56);
    p.forEach((m, i) => { const x = P + (i % cols) * cw, yy = top + Math.floor(i / cols) * rh; c.fillStyle = k.chip; c.beginPath(); c.roundRect(x, yy, cw - 14, rh - 10, 14); c.fill(); txt("✓", x + 16, yy + rh / 2 + fs * .2, fs, k.hot, 800); txt(m.name, x + 20 + fs, yy + rh / 2 + fs * .2, fs, k.ink, 600, cw - 44 - fs); });
  }
  const f = feat(g, t); if (f) txt(f, P, 1108, 40, k.hot, 700);
  if (g.round + 1 < g.members.length) txt(`${t.imgnext}: ${g.members[g.round + 1].name} · ${day(g.round + 1)}`, P, 1172, 38, k.ink, 600);
  txt(`${t.imgeach}: ${money(g.amount)}`, P, 1222, 34, k.soft); c.textAlign = "right"; txt(t.imgfoot, W - P, 1262, 26, k.soft); c.textAlign = "left";
  return cv;
}
