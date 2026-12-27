// La hoja del cuchubal: una sola imagen con todo lo que el grupo pregunta. A quién le toca, cuándo recibe cada quien, quién puso y quién falta.
import { receiver, pot, money, finished, received, daysLeft, shorts, seats, tally, fee, overdue, avisado, poniendose, gave, deHoy, limpia } from "./logic.js";
import { viejos, pending, news, drawText, debtText, shortLines, day, nombre as rotulo, corta, idos, pone, neto, ultima, pendiente } from "./msg.js";
const C = { ink: "#221A1D", soft: "#6B5E62", line: "#E3DADD", grana: "#7A1730", pale: "#F7EEF0", off: "#E3DADD", ok: "#1E6B45", due: "#9A4A00" };
const F = "'Alegreya Sans','Noto Sans KR','Noto Sans',system-ui,sans-serif", W = 1080, P = 64;

export function drawCard(cv, g, t, { names = true } = {}) {
  const n = g.turns.length, end = finished(g), soon = pending(g), some = !end && received(g) > 0, old = viejos(g), late = !end && daysLeft(g) < 0, conf = names ? g.people.filter(p => avisado(g, p.id)) : [], col = end || some || soon || (!end && conf.some(p => deHoy(g, p.id)));
  const cols = n <= 12 ? 1 : n <= 34 ? 2 : 3, rows = Math.ceil(n / cols), rh0 = cols > 1 ? 100 : (old.length && names) || shorts(g).length || (end && Object.values(g.out).some(o => o.own || o.net || o.more)) ? 132 : n > 10 ? 92 : 104;
  const foot = [...(g.draw && !end && !g.round ? [drawText(g, t)] : []), ...news(g, names, t), ...shortLines(g, t, true), ...(names ? idos(g, t) : []), ...(g.how && !(end && limpia(g)) ? [`${t.payTo}: ${g.how}`] : []), ...(!names && pendiente(g) ? [t.oldTotal(money(pendiente(g)))] : [])];
  const c = cv.getContext("2d"); cv.width = W;
  const font = (z, w) => { c.font = `${w} ${z}px ${F}`; };
  const fit = (s, max) => { if (c.measureText(s).width <= max) return s; while (s.length > 1 && c.measureText(s + "…").width > max) s = s.slice(0, -1); return s.trimEnd() + "…"; };
  const txt = (s, x, y, z, col = C.ink, w = 500, max = W - 2 * P, al = "left", min = z) => { font(z, w); while (z > min && c.measureText(s).width > max) font(z -= 2, w); c.fillStyle = col; c.textAlign = al; const f = fit(s, max); c.fillText(f, x, y); return c.measureText(f).width; };
  const wrap = (s, z, max, w = 500, tope = 4) => { font(z, w); const out = [""]; for (const w of s.split(" ")) { const k = out.at(-1) ? out.at(-1) + " " + w : w; if (c.measureText(k).width > max && out.at(-1)) out.push(w); else out[out.length - 1] = k; } return out.slice(0, tope); };
  /** Un nombre largo va en dos renglones, no en letra pequeña. */
  const nombre = (s, x, y, z, max, w, debe) => { font(z, w); if (c.measureText(s).width <= max) return txt(s, x, y - (debe ? 16 : 0), z, C.ink, w, max); const k = 48; font(k, w); const [a, ...q] = wrap(s, k, max, w); if (!q.length) return txt(s, x, y - (debe ? 16 : 3), z, C.ink, w, max, "left", k); if (debe) { txt(a, x, y - 60, k, C.ink, w, max); return txt(q.join(" "), x, y - 16, k, C.ink, w, max, "left", 28); } txt(a, x, y - 27, k, C.ink, w, max); if (q.length) txt(q.join(" "), x, y + 20, k, C.ink, w, max, "left", 28); };
  // Si un nombre no cabe en un renglón, todas las filas crecen para darle dos: cortarlo o hacerlo pequeño lo vuelve ilegible.
  const gap = 40, cw = (W - 2 * P - gap * (cols - 1)) / cols, one = cols === 1, z = one ? 54 : cols === 2 ? 40 : 30, SW = 230, DX = SW + 20, dosR = (s, max, k, w = 500) => { font(k, w); return c.measureText(s).width > max; };
  const anota = s => { const d = names && s.first && old.find(x => x.p === s.q), corto = shorts(g).find(h => h.r === s.i), o = end && g.out[s.i]; return { d, corto, o, menos: o && !d && !corto ? [neto(o, t).slice(2), o.more && gave(o) > o.more.reduce((s, x) => s + x.a, 0) && t.enPartes(o.more.length + 1)].filter(Boolean).join(", ") : "" }; };
  const alta = seats(g).some(s => { const a = anota(s), w = s.i === g.round ? 800 : 500; return one ? (a.d || a.corto || a.menos) && dosR(rotulo(s, t), cw - (col ? DX : 0) - 185 - z * 1.4, z, w) : !!a.d || dosR(rotulo(s, t), cw - z * 1.4 - 44, z * .85, w); }), tres = !one && seats(g).some(s => anota(s).d && dosR(rotulo(s, t), cw - z * 1.4, z * .85, 500)), larga = one && seats(g).some(s => dosR(rotulo(s, t), cw - (col ? DX : 0) - 185 - z * 1.4, 48, 800)), rh = tres ? 176 : alta ? (one ? 168 : 136) : Math.max(rh0, larga ? 136 : 0);
  const grueso = new Set(news(g, names, t, true)), lines = foot.flatMap(s => wrap(s, 46, W - 2 * P, grueso.has(s) ? 800 : 500, 20).map(l => [l, grueso.has(s) ? 800 : 500])), HEAD = some ? 400 : 312, QUE = end ? 0 : 76, TOP = HEAD + QUE + 84, H = Math.max(860, TOP + rows * rh + 40 + lines.length * 58 + 110); cv.height = H;
  c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.textBaseline = "alphabetic";

  // Encabezado
  c.fillStyle = C.grana; c.fillRect(0, 0, W, HEAD); const right = 0;
  txt(`${g.name}. ${money(end ? g.amount : fee(g))} ${t.freq[g.freq]}`, P, 78, 44, "#E9CDD4", 500, W - 2 * P, "left", 34);
  if (end) { txt(t.end, P, 180, 84, "#fff", 800, W - 2 * P, "left", 44); txt(old.length ? t.oldTotal(money(old.reduce((s, d) => s + d.a, 0))) : limpia(g) ? t.allClear : t.quedan, P, 244, 42, "#fff"); }
  else {
    const title = t.gets + " " + receiver(g).name; font(92, 800); const big = c.measureText(title).width <= W - 2 * P - right;
    if (big) txt(title, P, 176, 92, "#fff", 800, W - 2 * P - right); else { txt(t.gets, P, 128, 42, "#fff"); txt(receiver(g).name, P, 192, 64, "#fff", 800, W - 2 * P - right, "left", 34); }
    txt(`${money(pot(g))}, ${day(g, g.round, t, { weekday: "long", day: "numeric", month: "long" })}`, P, 254, 56, "#fff", 500, W - 2 * P - right, "left", 38);
    if (some) { const { n: a, p: b, d } = tally(g); txt(`${t.paidOf(b, a, d)}. ${t.gathered(money(received(g)), money(pot(g)))}`, P, 332, 52, "#fff", 800, W - 2 * P, "left", 34); partes(c, P, 358, W - 2 * P, 16, a, b); }
  }

  // La lista
  for (let k = 0; k < cols; k++) if (one) { if (!end) txt(t.colGets, P + cw - (col ? DX : 0), HEAD + QUE + 56, 38, C.soft, 500, 240, "right"); if (col) txt(end ? t.colGot : t.cuota, P + cw, HEAD + QUE + 56, 38, C.soft, 500, SW, "right", 24); }
  if (!end) txt(pone(g, t), P, HEAD + 68, 50, C.ink, 800, W - 2 * P, "left", 36);
  if (!one) txt(t.fechaCol, P, HEAD + QUE + 56, 36, C.soft);
  for (const s of seats(g)) {
    const { i, q, first, falta, parte, ok: puso } = s, quien = rotulo(s, t), X = P + Math.floor(i / rows) * (cw + gap), Y = TOP + (i % rows) * rh, b = Y + rh * .64;
    const { d, corto, o, menos } = anota(s), mora = d && !poniendose(g, d) && d.rounds.some(x => overdue(g, x.r)), ve = !puso && !!falta && conf.includes(q) && deHoy(g, q.id), dv = d && conf.includes(q), dice = falta && names && soon, doble = one && !!(d || corto || menos), B = doble ? b - 16 : b; // en un renglón doble, el número, la fecha y la cuota van a la altura del nombre
    if (i === g.round) { c.fillStyle = C.pale; c.fillRect(X - 20, Y, cw + 40, rh); }
    txt(String(i + 1), X, B, z, C.grana, 800); const x = X + z * 1.4;
    if (one) {
      const dx = col ? DX : 0, nameMax = cw - dx - 185 - z * 1.4; nombre(quien, x, b, z, nameMax, i === g.round ? 800 : 500, doble);
      if (d) txt(debtText(g, d, t) + (dv ? ", " + t.porConf : ""), x, b + 28, 40, mora && !dv ? C.due : C.soft, mora && !dv ? 800 : 500, nameMax + 170, "left", 32); else if (corto) txt(t.porRecibir(money(corto.a)), x, b + 28, 40, C.ink, 500, nameMax, "left", 32); else if (menos) txt(menos, x, b + 28, 36, C.soft, 500, nameMax + 170, "left", 28);
      txt(o ? ultima(o, t) : day(g, i, t), X + cw - dx, B, 46, i < g.round ? C.soft : C.ink, 500, 175, "right", 34);
      if (end) txt(o ? money(gave(o)) : "", X + cw, B, 46, C.ink, 800, SW, "right", 34); else if (puso) tick(c, X + cw - 50, B - 17, 46, C.ok); else if (ve) txt(t.cap(t.porConf), X + cw, B, 46, C.soft, 500, SW, "right", 34); else if (dice) txt(t.missing(money(falta)), X + cw, B, 46, late ? C.due : C.soft, late ? 800 : 500, SW, "right", 34); else if (names && parte) txt(t.putP(money(parte)), X + cw, B, 44, C.soft, 500, SW, "right", 34);
    } else {
      // Lo de antes y lo de este turno van en renglones aparte: juntos en una sola cantidad, cada quien entiende otra cosa.
      const ancho = mxd => (puso ? mxd - 44 : mxd), st = ve || (dv && !dice) ? t.cap(t.porConf) : dice ? t.missing(money(falta)) : names && parte ? t.putP(money(parte)) : o ? money(gave(o)) : "", dt = day(g, i, t), z2 = z * .86, viejo = d ? t.cap(debtText(g, d, t)) : ""; 
      const w = i === g.round ? 800 : 500, mx = cw - z * 1.4 - (d ? 0 : 44), dosL = alta && dosR(quien, mx, z * .85, w), D = d ? 36 : 0; if (dosL) { const [a, ...q2] = wrap(quien, z * .85, mx, w); txt(a, x, b - 50 - D, z * .85, C.ink, w, mx); txt(q2.join(" "), x, b - 14 - D, z * .85, C.ink, w, mx, "left", z * .7); }
      else txt(quien, x, d ? b - 50 : b - 14, z, C.ink, w, d || puso ? mx : cw - z * 1.4, "left", z * .7); // lo que debe de antes va en su propio renglón: al lado del nombre lo cortaba
      if (d) txt(viejo, x, b - 14, z2, mora ? C.due : C.soft, mora ? 800 : 500, ancho(mx), "left", z * .6); if (puso) tick(c, X + cw - 34, b + (d ? 14 : -20), 30, C.ok);
      const dw = txt(dt, x, b + 21, z2, C.soft, 500, cw * .4, "left", z * .6); if (st) txt(st, X + cw, b + 21, z2, late && !ve ? C.due : C.soft, late && !ve ? 800 : 500, cw - z * 1.4 - dw - 14, "right", z * .65);
    }
    c.fillStyle = C.line; c.fillRect(X, Y + rh - 2, cw, 2);
  }

  let y = TOP + rows * rh + 62; for (const [l, w] of lines) { txt(l, P, y, 46, C.ink, w); y += 58; }
  txt(`${t.al(corta(Date.now(), t))}. ${t.made}`, W - P, H - 46, 34, C.soft, 500, 700, "right", 22); return cv;
}
/** Una parte por persona, llena la de quien ya puso. */
function partes(c, x, y, w, h, n, p) { const gap = n > 1 ? Math.min(8, w / n * .3) : 0, a = (w - gap * (n - 1)) / n; for (let i = 0; i < n; i++) { c.fillStyle = i < p ? "#fff" : "#9E4A60"; c.fillRect(x + i * (a + gap), y, a, h); } }
function tick(c, x, y, s, col) { c.strokeStyle = col; c.lineWidth = s * .19; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * .36, y + s * .36); c.lineTo(x + s, y - s * .42); c.stroke(); c.lineCap = "butt"; }
