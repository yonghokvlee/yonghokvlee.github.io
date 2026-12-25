// La hoja del cuchubal: una sola imagen con todo lo que el grupo pregunta. A quién le toca, cuándo recibe cada quien, quién puso y quién falta.
import { due, lack, put, debts, person, receiver, turnDate, pot, money, finished, payers, paidList, received, daysLeft } from "./logic.js";
import { near, debtText, shortLines, day } from "./msg.js";
const C = { ink: "#221A1D", soft: "#6B5E62", line: "#E3DADD", grana: "#7A1730", pale: "#F7EEF0", off: "#E3DADD", ok: "#1E6B45", due: "#9A4A00" };
const F = "'Alegreya Sans','Noto Sans KR','Noto Sans',system-ui,sans-serif", W = 1080, P = 64;

export function drawCard(cv, g, t, { names = true } = {}) {
  const n = g.turns.length, end = finished(g), soon = near(g), some = !end && g.pays.some(p => p.r === g.round), old = debts(g), late = !end && daysLeft(g) < 0;
  const cols = n <= 15 ? 1 : n <= 34 ? 2 : 3, rows = Math.ceil(n / cols), rh = cols > 1 ? 76 : old.length && names ? 98 : n > 10 ? 78 : 88;
  const foot = [...(g.changes || []), ...shortLines(g, t), ...(g.how ? [`${t.payTo}: ${g.how}`] : []), ...(!names && old.length ? [t.oldTotal(money(old.reduce((s, d) => s + d.a, 0)))] : [])];
  const c = cv.getContext("2d"); cv.width = W;
  const font = (z, w) => { c.font = `${w} ${z}px ${F}`; };
  const fit = (s, max) => { if (c.measureText(s).width <= max) return s; while (s.length > 1 && c.measureText(s + "…").width > max) s = s.slice(0, -1); return s.trimEnd() + "…"; };
  const txt = (s, x, y, z, col = C.ink, w = 500, max = W - 2 * P, al = "left", min = z) => { font(z, w); while (z > min && c.measureText(s).width > max) font(z -= 2, w); c.fillStyle = col; c.textAlign = al; const f = fit(s, max); c.fillText(f, x, y); return c.measureText(f).width; };
  const wrap = (s, z, max) => { font(z, 500); const out = [""]; for (const w of s.split(" ")) { const k = out.at(-1) ? out.at(-1) + " " + w : w; if (c.measureText(k).width > max && out.at(-1)) out.push(w); else out[out.length - 1] = k; } return out.slice(0, 4); };
  const lines = foot.flatMap(s => wrap(s, 40, W - 2 * P)), TOP = 372, H = Math.max(860, TOP + rows * rh + 40 + lines.length * 50 + 100); cv.height = H;
  c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.textBaseline = "alphabetic";

  // Encabezado
  c.fillStyle = C.grana; c.fillRect(0, 0, W, 292); const right = end ? 0 : 210;
  txt(g.name, P, 82, 40, "#E9CDD4", 500, W - 2 * P - right);
  if (end) { txt(t.end, P, 180, 84, "#fff", 800, W - 2 * P, "left", 44); txt(old.length ? t.oldTotal(money(old.reduce((s, d) => s + d.a, 0))) : t.allClear, P, 244, 42, "#fff"); }
  else {
    const title = t.gets + " " + receiver(g).name; font(82, 800); const big = c.measureText(title).width <= W - 2 * P - right;
    if (big) txt(title, P, 172, 82, "#fff", 800, W - 2 * P - right); else { txt(t.gets, P, 130, 40, "#fff"); txt(receiver(g).name, P, 184, 64, "#fff", 800, W - 2 * P - right, "left", 34); }
    txt(`${money(pot(g))}, ${day(g, g.round, t, { weekday: "long", day: "numeric", month: "long" })}`, P, 242, 44, "#fff", 500, W - 2 * P - right, "left", 30);
    ring(c, W - P - 70, 146, 62, payers(g).length, paidList(g).length);
  }

  // La lista
  const gap = 40, cw = (W - 2 * P - gap * (cols - 1)) / cols, one = cols === 1, z = one ? 44 : cols === 2 ? 36 : 30;
  for (let k = 0; k < cols; k++) if (one) { txt(t.colGets, P + cw - 330, 344, 34, C.soft, 500, 240, "right"); if (!end) txt(t.colPaid(money(g.amount), day(g, g.round, t)), P + cw, 344, 34, C.soft, 500, 310, "right"); }
  const said = new Set();
  g.turns.forEach((id, i) => {
    const X = P + Math.floor(i / rows) * (cw + gap), Y = TOP + (i % rows) * rh, b = Y + rh * .64, p = person(g, id), first = !said.has(id); said.add(id);
    const d = names && first && old.find(x => x.p.id === id), falta = !end && first ? lack(g, id) : 0, puso = !end && first && due(g, id) > 0 && !falta;
    if (i === g.round) { c.fillStyle = C.pale; c.fillRect(X - 20, Y, cw + 40, rh); }
    txt(String(i + 1), X, b, z, C.grana, 800); const x = X + z * 1.4;
    if (one) {
      const nameMax = cw - 330 - 150 - z * 1.4; txt(p.name, x, b - (d ? 16 : 0), z, C.ink, i === g.round ? 800 : 500, nameMax, "left", 30);
      if (d) txt(debtText(g, d, t), x, b + 17, 30, C.due, 800, nameMax + 60);
      txt(day(g, i, t), X + cw - 330, b, 38, i < g.round ? C.soft : C.ink, 500, 170, "right");
      if (puso) tick(c, X + cw - 44, b - 15, 40, C.ok); else if (falta && names && (soon || put(g, id))) txt(t.missing(money(falta)), X + cw, b, 38, late ? C.due : C.soft, late ? 800 : 500, 300, "right");
    } else {
      const st = d ? money(d.a + falta) : falta && names && (soon || put(g, id)) ? money(falta) : "", dt = turnDate(g, i).toLocaleDateString(t.loc, { day: "numeric", month: "short" });
      font(z * .84, 500); const dw = c.measureText(dt).width, sw = puso && !st ? 40 : st ? c.measureText(st).width + 12 : 0;
      txt(p.name, x, b - 14, z, C.ink, i === g.round ? 800 : 500, cw - z * 1.4 - sw, "left", z * .7); txt(dt, x, b + 18, z * .8, C.soft, 500, dw);
      if (puso && !st) tick(c, X + cw - 34, b - 12, 30, C.ok); else if (st) txt(st, X + cw, b - 2, z * .9, d || late ? C.due : C.soft, 800, sw, "right");
    }
    c.fillStyle = C.line; c.fillRect(X, Y + rh - 2, cw, 2);
  });

  let y = TOP + rows * rh + 62; for (const l of lines) { txt(l, P, y, 38); y += 50; }
  if (some) txt(t.gathered(money(received(g)), money(pot(g))), P, H - 48, 34, C.ink, 800, 560); else if (g.draw && !end && !g.round) txt((g.draw.moved ? t.drawnMoved : t.drawn)(new Date(g.draw.at).toLocaleString(t.loc, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }), g.draw.n), P, H - 48, 32, C.ink, 500, 640, "left", 24);
  txt(t.made, W - P, H - 48, 28, C.soft, 500, 380, "right"); return cv;
}
/** Una parte por persona, llena la de quien ya puso. */
function ring(c, x, y, r, n, p) {
  const a = 2 * Math.PI / n, gap = n > 1 ? Math.min(.12, a * .25) : 0; c.lineWidth = 13;
  for (let i = 0; i < n; i++) { c.strokeStyle = i < p ? "#fff" : "#9E4A60"; c.beginPath(); c.arc(x, y, r, i * a - Math.PI / 2 + gap / 2, (i + 1) * a - Math.PI / 2 - gap / 2); c.stroke(); }
}
function tick(c, x, y, s, col) { c.strokeStyle = col; c.lineWidth = s * .19; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * .36, y + s * .36); c.lineTo(x + s, y - s * .42); c.stroke(); c.lineCap = "butt"; }
