// Las pantallas de "Más": días buenos, el mes, la carta, la mano, la cara; el ranking del grupo y pasar los datos a otro teléfono.
import { PARA, bueno, calendario, mes, grupo, cartas } from "./mas.js"; import { arcano, dorso, forma } from "./dibujos.js"; import { empacar, desempacar } from "./pasar.js";
export default x => {
  const { S, L, T, t, b, ic, esc, wa, WEB, animal, barra, error, mio, deEl, hoy, idiomas, go, draw, save, seguir, casa, dice, escrito } = x;
  const M = () => T().mas, m = (k, v = {}) => M()[k].replace(/\{(\w+)\}/g, (_, y) => v[y] ?? "");
  const manda = s => `<a class="lk" target="_blank" rel="noopener" href="${wa(s)}">${t("mandar_dia")}</a>`;
  const volver = v => `<section class="fin">${b("tab:" + v, t("volver"), "sec")}</section>`;
  const corta = j => { const [, mm, d] = S.fecha(j), w = T().dias[S.mod(j + 1, 7)], me = T().meses[mm - 1]; return { es: `${w} ${d} de ${me}`, en: `${w}, ${me} ${d}`, ko: `${me} ${d}일 ${w}` }[x.D.lang]; };
  const razon = r => typeof r === "number" ? M().rel[r] : M()[r];
  const elegidas = c => x.ui.v === c && x.ui.r ? x.ui.r : [];
  // Mano y cara: tres preguntas con dibujos y, al final, tres frases.
  const lector = c => {
    const r = elegidas(c), Q = M()[c + "_q"], n = r.length;
    if (n < 3) return `<main class="flu"><div class="av">${`<button data-a="tab:${casa(x.ui.v)}" class="eq" aria-label="${t("volver")}">${ic("x")}</button>`}<span class="bar"><i style="width:${n * 33}%"></i></span></div><section class="forma"><h1>${Q[n][0]}</h1>${Q[n][1].map((o, i) => b(`parece:${i}`, forma(c, n, i) + `<span>${o}</span>`)).join("")}</section></main>`;
    const fr = r.map((i, q) => Q[q][2][i]);
    return `<main class="e2"><header class="top"><h1>${m(c + "_h")}</h1><div class="tresf">${r.map((i, q) => forma(c, q, i)).join("")}</div></header><section class="cres dice">${fr.map(f => `<p>${f}</p>`).join("")}</section><section class="fin">${b("tab:" + casa(x.ui.v), t("listo"), "go")}${manda(m("m_msg", { h: m(c + "_h"), t: fr.join("\n"), u: WEB }))}${b("otravez", m("otra"), "lk")}<p class="mini">${m("nota")}</p></section>${seguir()}${barra()}</main>`;
  };
  const V = {
    mas() {
      const f = (v, d) => b(v, `${d}<span class="g"><b>${v === "anio" ? t("anio_h", { y: x.ui.y0 }) : m(v)}</b>${v === "anio" ? "" : `<small>${m(v + "_p")}</small>`}</span>${ic("sigue")}`, "per"), [y, mm] = S.fecha(hoy()); x.ui.y0 = mm === 12 ? y + 1 : y;
      return `<main><header class="tit"><h1>${m("h")}</h1></header><section class="cer mas">${x.menu()}${f("dias", arcano(19))}${f("mes", arcano(18))}${f("anio", arcano(10))}${f("carta", arcano(17))}${f("mano", forma("mano", 1, 0))}${f("cara", forma("cara", 1, 0))}</section>${barra()}</main>`;
    },
    dias() {
      const yo = mio(), j0 = hoy(), para = x.ui.para || "amor", lun = x.D.lang === "es", c = calendario(yo, j0, para, lun), si = c.filter(d => d.por !== null), sel = c.some(d => d.j === x.ui.j && !d.fuera) ? x.ui.j : si[0]?.j, por = sel ? bueno(yo, sel, para) : null, esCalma = j => { const [y, mm, n] = S.fecha(j); return mes(yo, y, mm, j0).calma === n; };
      return `<main><header class="tit"><h1>${m("dias")}</h1></header><section class="dias"><div class="tip">${PARA.map(k => b("para:" + k, M().para[k], k === para ? "on" : "")).join("")}</div>
        <p class="mid">${m("hallo", { n: si.length })}</p><div class="cal">${Array.from({ length: 7 }, (_, i) => `<small>${T().dias[(i + (lun ? 1 : 0)) % 7].slice(0, x.D.lang === "ko" ? 1 : 2)}</small>`).join("")}${c.map(d => { const [, mm, n] = S.fecha(d.j), tx = n === 1 ? `<em>${x.D.lang === "ko" ? mm + "월" : T().meses[mm - 1].slice(0, 3)}</em>` : ""; return d.fuera ? `<span class="fu">${tx}${n}</span>` : `<button data-a="dia:${d.j}" class="${d.por !== null ? "si" : ""} ${d.j === sel ? "on" : ""} ${d.j === j0 ? "hy" : ""}" aria-label="${corta(d.j)}">${tx}${n}</button>`; }).join("")}</div>
        ${sel ? `<div class="porq" aria-live="polite"><b>${corta(sel)}</b><p>${por === null ? m(S.ramas(yo.d % 12, S.pilarDia(sel) % 12) === 3 || L.lectura(yo, sel).punt < 55 || esCalma(sel) ? "lento" : "comun") : razon(por)}</p></div>` : ""}</section>${volver(casa("dias"))}${seguir()}${barra()}</main>`;
    },
    mes() {
      let [y, mm] = S.fecha(hoy()); if (x.ui.sig) { mm++; if (mm > 12) { mm = 1; y++; } }
      const q = mes(mio(), y, mm, hoy()), [h, tx] = M().mesRel[q.rel], d = n => x.D.lang === "ko" ? n + "일" : n;
      return `<main class="ini soy anio e${S.elemT(q.p % 10)}"><header class="top"><p>${T().meses[mm - 1]}</p>${animal(q.p % 12)}<h1>${h}</h1><p class="tx">${tx}</p></header><section class="cres"><p>${M().mesRama[q.rama]}</p><div><h2>${m("mejores")}</h2><p class="gd">${q.buenos.map(d).join(", ")}</p><p class="mini">${m("mes_n")}</p></div><div><h2>${m("calma")}</h2><p class="gd">${d(q.calma)}</p></div></section><section class="fin">${b("sigmes", m(x.ui.sig ? "este" : "otro"), "sec")}${b("tab:" + casa(x.ui.v), t("listo"), "go")}</section>${seguir()}</main>`;
    },
    carta() {
      const j = hoy(), c = x.D.carta?.j === j ? x.D.carta.c : null;
      if (c === null) return `<main class="flu"><div class="av">${`<button data-a="tab:${casa(x.ui.v)}" class="eq" aria-label="${t("volver")}">${ic("x")}</button>`}</div><section class="mazo"><h1>${m("c_esc")}</h1><div>${[0, 1, 2].map(i => `<button data-a="saca:${i}" aria-label="${i + 1}">${dorso()}</button>`).join("")}</div></section></main>`;
      const [n, l, q] = M().arcanos[c];
      return `<main class="flu sue e4"><section class="sale"><span class="naipe">${arcano(c)}<b>${n}</b></span><h1>${l}</h1><div class="preg"><span>${m("c_preg")}</span><p>${q}</p></div></section><section class="fin">${b("tab:" + casa(x.ui.v), t("listo"), "go cla")}${manda(m("c_msg", { c: n, t: l, u: WEB }))}<p class="ov">${m("c_man")}</p></section>${seguir()}</main>`;
    },
    mano: () => lector("mano"), cara: () => lector("cara"),
    grupo() {
      const g = [{ n: x.D.nom || m("g_yo"), p: mio(), yo: 1 }, ...x.D.gente.slice(0, 40).map(q => ({ n: q.n || t(q.t), p: deEl(q), q }))]; if (g.length < 3) return ""; // Dos personas con el mismo nombre se distinguen por su animal; si también es igual, por lo que son de vos o por el año.
      const sena = [g => T().animales[g.p.d % 12].toLowerCase(), g => t(g.q.t).toLowerCase(), g => g.q.b?.y || g.q.y, g => g.i]; g.forEach((o, i) => { o.i = i; o.n0 = o.n.toLowerCase(); });
      g.forEach(o => { const l = g.filter(z => z.n0 === o.n0); if (l.length < 2) return; if (o.yo) { if (x.D.nom) o.n += ` (${m("g_yo").toLowerCase()})`; return; } const los = l.filter(z => !z.yo), f = sena.find(f => new Set(los.map(f)).size === los.length); o.n += ` (${f(o)})`; });
      const r = grupo(g), arb = r.arbitro.n < 55 ? "g_arb" : "g_menos", y = { es: " y ", en: " and ", ko: " · " }[x.D.lang], par = z => z.a.n + y + z.b.n, fig = z => `<span class="par">${animal(z.a.p.d % 12)}${animal(z.b.p.d % 12)}</span>`;
      return `<main class="e0"><header class="top"><p>${m("grupo")}</p><h1>${m("g_media", { n: r.media })}</h1></header><section class="premio">${[["g_duo", fig(r.duo), par(r.duo)], ["g_pega", animal(r.pega.p.d % 12), r.pega.n], [arb, fig(r.arbitro), par(r.arbitro)]].map(([k, d, n]) => `<div>${d}<span class="g"><small>${m(k)}</small><b>${esc(n)}</b></span></div>`).join("")}</section>
        <section class="fin"><a class="go wa" target="_blank" rel="noopener" href="${wa(m("g_msg", { n: r.media, duo: par(r.duo), pega: r.pega.n, arb: par(r.arbitro), u: WEB }).replace(m("g_arb"), m(arb)))}">${ic("wa")}${t("mandar")}</a></section><section class="cer lis"><h2>${m("g_todos")}</h2>${(x.ui.todas ? r.pares : r.pares.slice(0, 15)).map(z => `<div class="fila"><p>${esc(par(z))}</p><b>${z.n}</b></div>`).join("")}${r.pares.length > 15 && !x.ui.todas ? b("todas", m("g_mas", { n: r.pares.length }), "sec") : ""}</section>${volver("quien")}${barra()}</main>`;
    },
    pasar() {
      return `<main><header class="tit"><h1>${m("pasar")}</h1><p>${m("pasar_p")}</p></header><section class="form"><textarea id="cod" readonly rows="5" aria-label="${m("pasar")}">${empacar(x.D)}</textarea>${b("copiar", m("copiar"), "go")}${b("cargar", m("tengo"), "sec")}</section>${volver("yo")}${barra()}</main>`;
    },
    cargar() {
      return `<main class="ini"><header class="tit">${x.D.b ? "" : idiomas()}<h1>${m("cargar")}</h1>${x.D.b ? `<p>${m("reemplaza")}</p>` : ""}</header><section class="form"><textarea id="cod" rows="5" placeholder="${m("pegar")}" aria-label="${m("pegar")}">${esc(x.ui.cod || "")}</textarea>${error()}${b("traer", m("cargar"), "go")}${b("atras", t("volver"), "lk")}</section></main>`;
    },
  };
  const A = {
    dias() { go("dias"); }, para(k) { x.ui.para = k; draw(1); }, dia(j) { x.ui.j = +j; draw(1); const e = document.querySelector(".porq"), n = document.querySelector("nav"); if (e.getBoundingClientRect().bottom > n.getBoundingClientRect().top) e.scrollIntoView({ block: "center" }); },
    mes() { go("mes"); }, sigmes() { x.ui.sig = !x.ui.sig; draw(); },
    carta() { go("carta"); }, saca(i) { x.D.carta = { j: hoy(), c: cartas(mio(), hoy())[+i] }; save(); x.marca("carta"); draw(); },
    mano() { go("mano"); }, cara() { go("cara"); }, parece(i) { x.ui.r = [...(x.ui.r || []), +i]; draw(); }, otravez() { x.ui.r = []; draw(); },
    grupo() { go("grupo"); }, todas() { x.ui.todas = 1; draw(1); }, pasar() { go("pasar"); }, cargar() { go("cargar", { campos: escrito().filter(([k]) => k !== "cod") }); },
    async copiar() { const e = document.getElementById("cod"), z = document.querySelector('[data-a="copiar"]'); try { await navigator.clipboard.writeText(e.value); } catch { e.select(); document.execCommand("copy"); } z.textContent = "✓ " + m("copiado"); },
    traer() { const v = document.getElementById("cod").value, d = desempacar(v); if (!d) { x.ui.cod = v; x.avisa("malo"); return draw(1); } x.D = { ...d, lang: x.D.lang }; save(); x.tras(); go("hoy"); dice(m("traido", { a: d.gente.length, b: Object.keys(d.album).length })); },
  };
  const dibujo = k => ({ carta: () => arcano(17), suenos: () => arcano(18), mano: () => forma("mano", 1, 0), cara: () => forma("cara", 1, 0), dias: () => arcano(19), mes: () => arcano(18), quien: () => animal(3) })[k]();
  return { V, A, dibujo };
};
