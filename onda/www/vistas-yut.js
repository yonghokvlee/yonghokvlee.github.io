// Pantallas del yut, de los doce animales y sus cuentos, y la fila que invita a lo siguiente.
import * as Y from "./yut.js"; import { palos, nota, celebra } from "./sonido.js";
export default x => {
  const { S, T, t, b, ic, wa, WEB, animal, barra, mio, hoy, go, draw, save, dibujo } = x;
  const M = () => T().yut, m = (k, v = {}) => M()[k].replace(/\{(\w+)\}/g, (_, y) => v[y] ?? "");
  const pon = (s, v) => s.replace(/\{(\w+)\}/g, (_, y) => v[y] ?? "");
  // En español lleva artículo: "el buey", "la rata".
  const nom = k => x.D.lang === "es" ? (/^(0|5|7)$/.test(k) ? "la " : "el ") + T().animales[k].toLowerCase() : x.D.lang === "en" ? T().animales[k].toLowerCase() : T().animales[k];
  // "Le toca al cerdo", "Le toca a la rata".
  const aEl = k => x.D.lang === "es" ? ("a " + nom(k)).replace(/^a el /, "al ") : x.D.lang === "en" ? nom(k).replace(/^./, c => c.toUpperCase()) : nom(k);
  const May = s => s.replace(/^./, c => c.toUpperCase()), jr = () => x.D.yut = x.D.yut || { gan: [] };
  // Del cerdo, que en el cuento llegó de último, a la rata, que ganó la carrera. Cada rival ve un poco más que el anterior.
  const sig = () => [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].find(k => !jr().gan.includes(k)), rival = () => jr().riv ?? sig() ?? S.pilarDia(hoy()) % 12;
  const equis = v => `<button data-a="tab:${v}" class="eq" aria-label="${t("volver")}">${ic("x")}</button>`, fila = (a, d, h, p = "") => b(a, `${d}<span class="g"><b>${h}</b>${p ? `<small>${p}</small>` : ""}</span>${ic("sigue")}`, "per");

  // Lo que todavía no se ha visto hoy, una cosa a la vez. Si ya vio todo, no insiste.
  const ORDEN = ["carta", "yut", "bicho", "suenos", "quien", "mano", "mes", "cara", "dias"], GRUPO = { juego: "yut", reglas: "yut", fin: "yut", comp: "quien", nuevo: "quien", grupo: "quien", sueno: "suenos", bichos: "bicho" };
  const vistos = () => x.D.vis?.j === hoy() ? x.D.vis.l : [];
  const marca = v => { const k = GRUPO[v] || v; if (k === "carta" && x.D.carta?.j !== hoy()) return; if (!ORDEN.includes(k) || vistos().includes(k)) return; x.D.vis = { j: hoy(), l: [...vistos(), k] }; save(); };
  const enCurso = k => jr().g && jr().riv === k || jr().otras?.[k]; // Hay una partida a medias con ese animal.
  const seguir = () => {
    if (x.ui.v === "hoy" && jr().g) return `<div class="seg">${fila("sigue_g", animal(jr().riv), m("sigue_g", { a: nom(jr().riv) }), m("medias"))}</div>`;
    const k = ORDEN.find(o => !vistos().includes(o) && !(o === "yut" && x.ui.v === "bicho") && !(o === "carta" && x.D.carta?.j === hoy())); if (!k) return "";
    const h = S.pilarDia(hoy()) % 12, r = sig() ?? h, [a, p] = M().s[k].map(s => pon(s, { a: nom(r), b: nom(h) }));
    return `<div class="seg">${fila(k === "yut" ? `reta:${r}` : k === "bicho" ? `bicho:${h}` : k === "quien" || k === "suenos" ? `tab:${k}` : k, k === "yut" ? animal(r) : k === "bicho" ? animal(h) : dibujo(k), a, p)}</div>`;
  };

  /* ---------- partida ---------- */
  let vez = 0, pend = null; const quieto = () => globalThis.ONDA_RAPIDO || matchMedia("(prefers-reduced-motion:reduce)").matches;
  const espera = ms => new Promise(r => setTimeout(r, globalThis.ONDA_RAPIDO ? 0 : ms)), $ = id => document.getElementById(id), suena = f => { if (!x.D.mudo) f(); };
  const sitio = (p, t, k) => { const l = Y.lugar(p); if (l === null) return [10 + k * 11, t ? 6 : 122]; if (l === "FUERA") return [90 - k * 11, t ? 6 : 122]; const [a, c] = Y.POS[l]; return [a, c + 14]; };
  function fichas() {
    const g = jr().g; g.f.forEach((l, t) => l.forEach((p, k) => {
      const e = $(`f${t}${k}`), [a, c] = sitio(p, t, k), n = Y.lugar(p) === null || Y.lugar(p) === "FUERA" ? 0 : l.slice(0, k).filter(q => Y.lugar(q) === Y.lugar(p)).length;
      e.style.left = a + n * 2.4 + "%"; e.style.top = (c - n * 2.4) / 1.28 + "%"; e.classList.toggle("ya", Y.lugar(p) === "FUERA"); e.classList.remove("si"); if (!t) e.disabled = true;
    }));
    $("metas").innerHTML = "";
  }
  const dice = s => { const e = $("dice"); e.textContent = s; e.classList.remove("ve"); void e.offsetWidth; e.classList.add("ve"); };
  const estado = s => { $("que").textContent = s; };
  const boton = si => { const e = document.querySelector('[data-a="tira"]'); e.disabled = !si; e.textContent = m("tirar"); };
  async function tirada() {
    const v = vez, g = jr().g, sigo = () => v === vez && x.ui.v === "juego"; boton(false); pend = null;
    const r = Y.tirar(), z = $("palos"); z.className = "palos"; void z.offsetWidth; z.classList.add("va"); suena(palos);
    await espera(quieto() ? 150 : 620); if (!sigo()) return; [...z.children].forEach((e, i) => e.classList.toggle("pl", !!r.p[i])); z.classList.remove("va"); estado(g.t ? `${May(nom(jr().riv))}. ${M().sale[r.n]}` : (M().saleM || M().sale)[r.n]);
    await espera(g.t ? 550 : 380); if (!sigo()) return;
    const l = Y.jugadas(g, r.n); if (g.t) return mueve(Y.piensa(g, r.n, (11 - jr().riv) / 11), r);
    if (l.length === 1) return mueve(l[0].k, r);
    g.tiro = r; save(); escoge(r, l);
  }
  function escoge(r, l) {
    const g = jr().g; pend = { r, l }; { const e = document.querySelector('[data-a="tira"]'); e.textContent = m("elegi"); e.disabled = false; } estado(`${(M().saleM || M().sale)[r.n]}. ${m("toca_f")}`);
    g.f[0].forEach((p, k) => { if (Y.lugar(p) !== "FUERA") { $("f0" + k).disabled = false; $("f0" + k).classList.add("si"); } });
    $("metas").innerHTML = l.map(({ k, a }) => { const [q, c] = sitio(a, 0, 0), f = Y.lugar(a) === "FUERA"; const come = !f && g.f[1].some(p => Y.lugar(p) === Y.lugar(a)); return `<button data-a="ficha:${k}" class="${come ? "come" : ""}" aria-label="${m("destino")}" style="left:${f ? 90 : q}%;top:${(f ? 122 : c) / 1.28}%"></button>`; }).join("");
  }
  async function mueve(k, r) {
    const v = vez, sigo = () => v === vez && x.ui.v === "juego", g = jr().g, q = g.t, de = g.f[q][k], van = Y.lugar(de) === null ? [k] : g.f[q].map((p, i) => Y.lugar(p) === Y.lugar(de) ? i : -1).filter(i => i >= 0);
    pend = null; $("metas").innerHTML = ""; g.f[0].forEach((_, i) => { $("f0" + i).disabled = true; $("f0" + i).classList.remove("si"); });
    // Avanza casilla por casilla para que se vea el camino.
    for (let i = 1; i <= r.n; i++) { const p = [de[0], Math.min(de[1] + i, Y.RUTAS[de[0]].length - 1)], [a, c] = sitio(p, q, k); van.forEach((f, n) => { const e = $(`f${q}${f}`); e.style.left = a + n * 2.4 + "%"; e.style.top = (c - n * 2.4) / 1.28 + "%"; }); suena(() => nota(i)); if (!quieto()) await espera(q ? 110 : 170); if (!sigo()) return; if (Y.lugar(p) === "FUERA") break; }
    delete g.tiro; const y = Y.mover(g, k, r.n), otra = r.otra || y.come > 0, voz = M().voz[jr().riv]; y.g.t = otra ? q : 1 - q; jr().g = y.g; save(); fichas();
    if (y.come) { suena(() => nota(-3)); try { if (!x.D.mudo) navigator.vibrate?.(40); } catch {} dice(voz[q ? 1 : 2]); estado(m(q ? "te_come" : "le_comes", { a: May(nom(jr().riv)) })); await espera(quieto() ? 900 : 2300); if (!sigo()) return; }
    if (y.g.gana !== null) { await espera(quieto() ? 200 : 700); if (sigo()) termina(y.g.gana); return; }
    const ll = Y.lugar(y.g.f[q][k]), pasa = q || y.come ? "" : ll === 0 ? "casi" : /^(5|10|C)$/.test(ll) && Y.lugar(de) !== ll ? "atajo" : y.llega ? "salio" : ""; if (q && !y.come && /^(5|10)$/.test(ll) && Y.lugar(de) !== ll) { estado(m("atajo_el", { a: May(nom(jr().riv)) })); await espera(quieto() ? 700 : 1300); if (!sigo()) return; } if (pasa) { estado(m(pasa)); await espera(quieto() ? 700 : 1300); if (!sigo()) return; }
    if (otra && y.come) { if (!q) estado(`${m("le_comes")}. ${m("otra")}`); } else if (otra) estado(q ? m("otra_el", { a: May(nom(jr().riv)) }) : r.otra ? m("otra_n", { n: r.n }) : m("otra")); else { await espera(quieto() ? 100 : 200); if (!sigo()) return; estado(q ? m(jr().g.f[0].some(p => Y.lugar(p) === 0) ? "tu_casi" : "tu") : m("el", { a: aEl(jr().riv) })); }
    if (y.g.t) { await espera(quieto() ? 150 : 350); if (sigo()) tirada(); } else boton(true);
  }
  function termina(g) {
    const d = jr(), k = d.riv, nuevo = !g && !d.gan.includes(k), re = g ? null : x.regalo(); if (nuevo) d.gan.push(k); d.g = null; delete d.riv; save(); go("fin", { k, g, re }); if (!g) suena(() => celebra(nuevo ? "si" : ""));
  }
  const monta = () => { vez++; pend = null; const g = jr().g; fichas(); if (g.tiro && !g.t) { boton(false); [...$("palos").children].forEach((e, i) => e.classList.toggle("pl", !!g.tiro.p[i])); return escoge(g.tiro, Y.jugadas(g, g.tiro.n)); } if (g.t) { const v = vez; espera(700).then(() => { if (v === vez && x.ui.v === "juego") tirada(); }); } };
  const tablero = () => { const P = Y.POS, l = (...q) => "M" + q.map(k => P[k].join(" ")).join("L"); return `<svg viewBox="0 -14 100 128" aria-hidden="true"><path d="${l(0, 5, 10, 15, 0)}M8 8L92 92M92 8L8 92"/>${Object.entries(P).map(([k, [a, c]]) => /^(0|5|10|15|C)$/.test(k) ? `<circle class="gd" cx="${a}" cy="${c}" r="5.4"/><circle cx="${a}" cy="${c}" r="3.6"/>` : `<circle cx="${a}" cy="${c}" r="2.6"/>`).join("")}<text x="85" y="100.5">${m("salida")}</text><path class="fle" d="M92 87V80M89.5 82.5L92 79.5l2.5 3"/></svg>`; };
  const reglas = () => `<details><summary>${m("como")}${ic("abajo")}</summary><ol class="reg">${M().reglas.map(r => `<li>${r}</li>`).join("")}</ol></details>`;
  const cuento = k => { const [h, ...p] = M().cu[k]; return `<section class="cue"><h2>${h}</h2>${p.map(s => `<p>${s}</p>`).join("")}</section>`; };
  const doce = () => `<div class="doce">${T().animales.map((a, k) => [11 - k, T().animales[11 - k]]).map(([k, a]) => `<button data-a="bicho:${k}" class="${jr().gan.includes(k) ? "ya" : k === (jr().g ? jr().riv : sig()) ? "on" : ""}">${animal(k)}<small>${a}${k === mio().d % 12 ? `<br>(${T().mas.g_yo.toLowerCase()})` : ""}</small></button>`).join("")}</div>`;

  const V = {
    yut() {
      const n = jr().gan.length, r = rival();
      return `<main><header class="tit"><h1>${m("lobby")}</h1><p>${m(n === 12 ? "todo" : "lobby_p")}</p></header><section class="cer">${jr().g ? b("sigue_g", m("sigue_g", { a: nom(r) }), "go") : b(`reta:${r}`, m(enCurso(r) ? "sigue_g" : "contra", { a: nom(r) }), "go")}${n && n < 12 ? `<p class="mid cen">${m("van", { n })}</p>` : ""}${doce()}</section>${reglas()}${barra()}</main>`;
    },
    juego() {
      const k = jr().riv, g = jr().g;
      return `<main class="flu juego"><div class="av">${equis("yut")}<div class="riv">${animal(k)}<p id="dice" class="ve">${M().voz[k][0]}</p></div><button data-a="reglas" class="eq ayu" aria-label="${m("como")}">?</button></div>
        <div class="tab"><div id="tab">${tablero()}<div id="metas"></div>${[1, 0].map(t => [0, 1, 2].map(i => t ? `<span class="fi riva" id="f1${i}">${animal(k)}</span>` : `<button class="fi" id="f0${i}" data-a="ficha:${i}" aria-label="${m("ficha", { n: i + 1 })}" disabled>${animal(mio().d % 12)}</button>`).join("")).join("")}</div></div>
        <div class="pie"><div class="palos" id="palos"><i></i><i></i><i></i><i></i></div><p id="que" aria-live="polite">${g.t ? m("el", { a: aEl(k) }) : m("tu")}</p>${b("tira", m("tirar"), "go").replace("<button", g.t ? "<button disabled" : "<button")}</div></main>`;
    },
// La primera vez, dos dibujos: casi nadie lee más, y la captura y el atajo se explican cuando pasan. Desde el "?" de la partida, además, la lista completa.
    reglas() {
      const yo = `<span class="fi">${animal(mio().d % 12)}</span>`, el = `<span class="fi riva">${animal(jr().riv)}</span>`, c = '<i class="cas"></i>';
      const esqu = `<svg class="esqu" viewBox="0 0 60 60" aria-hidden="true"><path d="M50 52V10H8M50 10L14 46M14 36v10h10"/><circle cx="50" cy="10" r="6"/></svg>`, dib = [`<span class="palos"><i class="pl"></i><i class="pl"></i><i></i><i></i></span>`, `<span class="cam">${yo}${c}${el}</span>`, `<span class="cam">${esqu}</span>`, `<span class="cam">${yo}${yo}${yo}</span>`];
      return `<main class="flu"><div class="av">${x.ui.de ? equis("yut").replace("tab:yut", "juega") : equis("yut")}</div><section class="tresr"><h1>${m("como")}</h1>${dib.map((d, i) => x.ui.de || i === 0 || i === 3 ? `<div>${d}<p>${M().tres[i]}</p></div>` : "").join("")}</section>${x.ui.de ? `<section><ol class="reg">${M().reglas.map(r => `<li>${r}</li>`).join("")}</ol></section>` : ""}<section class="fin">${b("juega", m(x.ui.de ? "sigue_g" : "contra", { a: nom(jr().riv) }), "go")}</section></main>`;
    },
    fin() {
      const { k, g } = x.ui, r = sig(), [h] = M().cu[k];
      if (g) return `<main class="flu"><div class="av">${equis("yut")}</div><section class="gran finy">${animal(k)}<h1>${m("pierde", { a: nom(k) })}</h1><p>“${M().voz[k][0]}”</p>${b(`reta:${k}`, m("revancha"), "go")}${b("tab:yut", m("lista"), "lk")}</section></main>`;
      return `<main class="e2"><header class="top finy">${animal(k)}<h1>${m("gana")}</h1><p>“${M().voz[k][3]}”</p></header>${x.ui.re === null || x.ui.re === undefined ? "" : `<section class="esq">${x.estampa(x.ui.re, "ya chica")}<div><b>${m("regalo", { x: x.nomEst(x.ui.re) })}</b></div></section>`}${cuento(k)}<section class="fin">${r === undefined ? "" : b(`reta:${r}`, m(enCurso(r) ? "sigue_g" : "contra", { a: nom(r) }), "go")}<a class="lk" target="_blank" rel="noopener" href="${wa(m("y_msg", { a: nom(k), t: h, u: WEB }))}">${t("mandar_dia")}</a>${b("tab:yut", m("lista"), "sec")}</section>${seguir()}${barra()}</main>`;
    },
    bichos() { return `<main><header class="tit"><h1>${m("bichos")}</h1><p>${m("bichos_p")}</p></header><section class="cer">${doce()}</section><section class="fin">${b("tab:" + x.casa("bichos"), t("volver"), "sec")}</section>${barra()}</main>`; },
    bicho() {
      const k = x.ui.k, [como, bien] = M().bi[k], si = jr().gan.includes(k);
      return `<main class="e${[3, 4, 1, 0, 2][k % 5] % 4}"><header class="top finy">${animal(k)}<h1>${T().animales[k]}</h1><p>${como}</p></header><section class="cres"><div><h2>${m("contigo")}</h2><p>${T().ramac[S.ramas(mio().d % 12, k)][0]}</p></div><div><h2>${m("bien")}</h2><p>${bien}</p></div></section>${si ? cuento(k) : `<section class="cue"><h2>${m("cuento")}</h2><p>${m("cerrado")}</p></section>`}<section class="fin">${b(`reta:${k}`, m(enCurso(k) ? "sigue_g" : "contra", { a: nom(k) }), si ? "sec" : "go")}${b("bichos", m("lista"), "lk")}</section>${seguir()}${barra()}</main>`;
    },
  };
  const A = {
    yut() { go("yut"); }, bichos() { go("bichos"); }, bicho(k) { const de = /^(yut|bichos)$/.test(x.ui.v) ? x.ui.v : x.ui.v === "hoy" ? "hoy" : "bichos"; go("bicho", { k: +k, de }); },
    // Cada rival guarda su partida: jugar con otro no la borra. La primera vez se leen antes las reglas.
    reta(k) { const d = jr(); if (d.g) d.otras = { ...d.otras, [d.riv]: d.g }; d.riv = +k; d.g = d.otras?.[k] || Y.nueva(); if (d.otras) delete d.otras[k]; save(); go(d.sabe || d.gan.length ? "juego" : "reglas"); }, sigue_g() { go("juego"); },
    reglas() { go("reglas", { de: 1 }); }, juega() { jr().sabe = 1; save(); go("juego"); },
    tira() { const g = jr().g; if (!g || g.t) return; if (pend) mueve(Y.piensa(g, pend.r.n, 1), pend.r); else tirada(); },
    ficha(k) { if (!pend) return; const f = jr().g.f[0], j = pend.l.find(q => q.k === +k) || pend.l.find(q => Y.lugar(f[q.k]) === Y.lugar(f[+k])); if (j) mueve(j.k, pend.r); },
  };
  return { V, A, seguir, marca, monta, menu: () => fila("yut", animal(sig() ?? 2), m("yut"), m("yut_p")) + fila("bichos", animal(5), m("bichos"), m("bichos_p")) };
};
