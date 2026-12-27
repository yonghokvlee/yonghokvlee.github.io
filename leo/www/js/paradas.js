// Paradas del viaje: lugares con otra regla. En los estorbos se arma la palabra; aquí se lee entera.
// caminos: tres letreros parecidos. hechizo: una sílaba cambia todo. trueque: alguien pide una cosa por escrito. escondite: un papelito dice dónde. piedras: se salta en la palabra que va con las otras. globos: cada globo bien leído levanta al gato.
// Al fallar cambian los otros letreros: probar todos uno por uno no sirve.
import { ruido } from "./voz.js"; import { golpe, toc } from "./marimba.js"; import { COSAS, VIVO } from "./viajes.js";
const L = s => s.split(" ");
export const ORDEN = L("caminos hechizo trueque piedras escondite globos"); // cada viaje estrena una
// Palabras de dos sílabas con dibujo que se entiende a la primera.
export const CLARAS = L("mula oso loro mapa sapo perro lupa ropa puma pato moto rata toro luna mano mono rana melón casa cama coco taco copa roca casco queso dado nido bota nube lobo barco burro balón robot piano caja foca foco vaca vaso vela piña gato gota fuego mango gorra hoja hueso hongo taza llave silla gallo zorro cabra fresa tigre cebra globo plato nave capa cuna jarra manta sopa rosa pera sofá");
export const SOMBREROS = L("gorra casco sombrero corona moño");
export const LUGARES = [["en la", "casa cama caja cuna"], ["en el", "barco avión camión tren"], ["detrás del", "balón melón globo casco"], ["en la", "sopa copa taza canasta"], ["detrás de la", "gorra bota ropa roca"], ["en el", "hotel nido vaso taco"], ["detrás del", "pan pastel queso coco"]].map(([a, l]) => ({ a, l: L(l) }));
const FIERAS = L("mula oso loro sapo perro puma pato rata toro mono rana lobo burro gato vaca foca gallo zorro cabra tigre cebra"), COMIDA = L("pan pera sopa uva coco taco piña melón queso mango fresa hongo huevo"), PUESTA = L("gorra casco ropa bota capa camisa"); const animal = w => VIVO.has(w) || FIERAS.includes(w);
export const GRUPOS = [{ si: COMIDA, no: w => !animal(w) }, { si: FIERAS, no: () => true }, { si: PUESTA, no: w => w !== "manta" }];
const FEM = new Set(L("mano nave foto moto nube llave flor")); export const un = w => (FEM.has(w) || /a$/.test(w) && w !== "mapa" ? "una " : "un ") + w;
const GLOBO = '<svg viewBox="0 0 100 130" aria-hidden="true"><path d="M50 4C20 4 4 26 4 50c0 28 26 44 40 50h12c14-6 40-22 40-50C96 26 80 4 50 4zM50 100l-8 12h16zM50 112q8 8 0 18" fill="#F7F8F3" stroke="#22317A" stroke-width="5"/></svg>';
const cambia = (a, b, i) => { const x = COSAS[a].s, y = COSAS[b].s; return a !== b && x[i] !== y[i] && x[1 - i] === y[1 - i]; };
// Las que se parecen: una comparte el principio y otra el final, para que no alcance con ver la primera letra.
export const parecidas = w => [CLARAS.filter(x => cambia(w, x, 1)), CLARAS.filter(x => cambia(w, x, 0))];
export const METAS = CLARAS.filter(w => { const [a, b] = parecidas(w); return a.length && b.length; });
// Quién se puede embrujar, qué sílaba se suelta y en qué se convierte.
const RARAS = [...CLARAS, ...L("moño auto muro aro mata palo pino uno ramo rayo boca")];
export const HECHIZOS = [...VIVO, "zorro"].flatMap(w => COSAS[w]?.s.length === 2 ? [0, 1].map(i => ({ w, i, l: RARAS.filter(x => cambia(w, x, i)) })) : []).filter(h => h.l.length > 2 || h.w === "zorro" && h.l.length > 1);

export function parada(cual, c) {
  const { V, datos, sub, avance, escribe, fija, figura, actor, ACTORES, pon, S, X, Y, mueve, salta, sacude, cara, dice, habla, revuelve, azar, listo, corre, panel } = c, gato = c.gato(), datosP = datos.leidasP ||= [];
  const nuevo = l => { const x = revuelve(l).sort((a, b) => datosP.indexOf(a) - datosP.indexOf(b))[0]; datosP.push(x); datosP.splice(0, datosP.length - 40); return x; }; // lo que hace más tiempo no sale
  // Si falló y toca otro letrero mientras el gato todavía reacciona, el toque no se pierde: la escena se apura y vale al volver a preguntar.
  let luego = null; const elige = async (donde, sel, sigueIgual = true) => { c.meta(sel); listo(); const era = luego && donde.querySelector(`[data-k="${luego}"]:not([data-ya])`); luego = null; const b = era || await new Promise(r => { donde.onclick = e => { const x = e.target.closest("[data-k]"); if (x && !x.dataset.ya && !c.ocupado()) r(x); }; }); const mal = sigueIgual && !b.matches(sel); c.mal(mal); donde.onclick = e => { const x = e.target.closest("[data-k]"); if (mal && x && x !== b && !x.dataset.ya) { luego = x.dataset.k; x.animate([{ transform: "none" }, { transform: "scale(.94)" }, { transform: "none" }], 180); toc(); c.apura(); } }; corre(); return b; };
  const falla = (x, malas) => dice("w:" + x).then(() => { if (malas < 2 && !luego && !c.pidio()) c.suena("no1"); }); // la voz también dice que no era
  const usada = b => { b.dataset.ya = 1; b.classList.add("vista"); if (!b.querySelector("img")) b.insertAdjacentHTML("afterbegin", `<img src="${figura(b.dataset.k)}" alt="">`); };
  const cosa = (w, x, y, ancho = 24) => pon(`<img class="cosa" src="${figura(w)}" alt="" style="left:${x}%;bottom:${y}%;width:${ancho}%">`), sale = (e, k = 1) => { ruido("pop"); return mueve(e, [{ transform: "scale(0)" }, { transform: `scale(${1.25 * k})` }, { transform: `scale(${k})` }], 360); };

  let dicha = false; const consigna = () => { if (dicha) return escribe(cual); dicha = true; habla(cual); }; // la voz explica al llegar y también al volver; después queda escrito
  // Al fallar se busca lo mismo con otros letreros: se puede corregir, pero no por descarte.
  const trio = (w, no = [], antes, malas) => { if (antes && malas < 2) { const x = no.at(-1), k = antes.indexOf(x), usa = l => l.filter(z => !antes.includes(z) && !no.includes(z)), l = [...antes]; l[k] = azar(usa(parecidas(w).flat())) || azar(usa(CLARAS.filter(z => z[0] === w[0]))) || azar(usa(CLARAS)); return l; } /* a la primera falla, los demás se quedan en su lugar */ const [a, b] = parecidas(w).map(l => l.filter(x => !no.includes(x))), x = azar(a.length ? a : b.length ? b : parecidas(w)[0]), y = azar(b.filter(z => z !== x)) || azar(a.filter(z => z !== x)) || azar(CLARAS.filter(z => z !== w && z !== x && z[0] === w[0])) || azar(CLARAS.filter(z => z !== w && z !== x)); return revuelve([w, x, y]); };
  const pistas = (w, donde) => { let n = 0; return entera => { n = Math.max(n + 1, entera ? 2 : 0); if (entera && n > 2) n = 2; n < 2 && COSAS[w].s[0] !== "no" ? dice("s:" + COSAS[w].s[0]) : (n > 2 && c.guia(donde()), dice("w:" + w)); }; }, ayuda = (w, malas) => { if (malas > 1) dice(malas > 2 ? "w:" + w : "s:" + COSAS[w].s[0]); };
  return {
    // Tres arbustos y tres letreros. El gato busca lo del dibujo; detrás de los otros hay otra cosa.
    async caminos() {
      for (let v = sub.k || 0, malas = 0, w = sub.w || nuevo(METAS), no = [], letr = null, antes = sub.letr; v < 2;) {
        const op = letr = antes || trio(w, no, malas && letr, malas); antes = null; fija({ w, letr }); X(gato, 36, 400);
        const M = op.map((_, k) => pon(`<img class="mata-p" src="${figura("mata")}" alt="" style="left:${4 + k * 34}%">`)); M.forEach((m, k) => sacude(m, 400 + k * 120));
        const p = panel(`<div class="pide-p"><img src="${actor("gato")}" alt=""><button class="lupa-p" data-di="${w}" aria-label="${w}"><img src="${figura(w)}" alt=""></button></div><div class="letreros" lang="es">${op.map(x => `<button data-k="${x}" class="${x.length > 6 ? "larga" : ""}">${x}</button>`).join("")}</div>`); c.pista(pistas(w, () => p.querySelector(`[data-k="${w}"]`))); if (!malas) consigna(); ayuda(w, malas); M.forEach((m, k) => { m.onclick = () => p.querySelectorAll(".letreros button")[k]?.click(); }); // también se puede tocar el árbol
        {
          const e = await elige(p.querySelector(".letreros"), `[data-k="${w}"]`), k = op.indexOf(e.dataset.k), x = op[k], m = M[k], bien = x === w; c.pista(null); if (bien) avance(v + 1); cara("anda"); gato.classList.add("anda"); X(gato, 4 + k * 34 - 2, 600); await Y(gato, 14, 600); gato.classList.remove("anda"); cara(""); await sacude(m, 380);
          const q = cosa(x, 6 + k * 34, 46, 22); await sale(q); bien ? dice("w:" + x) : falla(x, malas + 1);
          if (bien) { escribe("bien"); golpe(1); cara("baila"); await salta(q, 30); await salta(gato, 16); await S(300); mueve(q, [{ opacity: 1 }, { opacity: 0 }], 250); v++; malas = 0; no = []; w = nuevo(METAS); }
          else { malas++; no.push(x); escribe("dice", x); usada(e); cara("uy"); ruido(VIVO.has(x) ? "brinca" : "rueda"); // sale otra cosa y lo corretea; después hay letreros nuevos
          if (VIVO.has(x)) { mueve(q, [{ transform: "none" }, { transform: "translateY(120%) scale(1.3)" }, { transform: "translateY(110%) scale(1.3)" }], 500); X(gato, k > 1 ? 4 : 70, 500); await S(520); } else { await mueve(q, [{ transform: "none" }, { transform: "translateY(-60%) rotate(160deg)" }, { transform: "translateY(130%) rotate(330deg)" }], 620); toc(); await sacude(gato, 350); }
          X(gato, 36, 500); Y(gato, 4, 400); await mueve(q, [{ opacity: 1 }, { opacity: 0 }], 350); q.remove(); cara(""); await S(500); }
        }
        await S(250); if (v < 2) { Y(gato, 4, 350); await S(350); c.limpia(); cara(""); }
      }
    },
    // El zorro convierte a alguien en otra cosa. Cada sílaba que se toca lo vuelve a convertir, al instante.
    async hechizo() {
      const Z = pon(`<img class="zorro-p" src="${actor("zorro")}" alt="">`), con = V.amigos.map(a => a.w).filter(w => HECHIZOS.some(h => h.w === w)), quienes = sub.q || [con.length ? nuevo(con) : "zorro", "gato"]; let antes = sub.op;
      for (const [v, w] of quienes.entries()) {
        if (v < (sub.k || 0)) continue; const h = antes ? HECHIZOS.find(h => h.w === w && h.i === sub.hi) : azar(HECHIZOS.filter(h => h.w === w)), op = antes || revuelve([w, ...revuelve(h.l).slice(0, 5)]), a = V.amigos.find(a => a.w === w), victima = w === "gato" ? gato : w === "zorro" ? Z : a.e; let ahora = azar(op.filter(x => x !== w)); antes = null; fija({ q: quienes, op, hi: h.i });
        const caja = pon('<div class="embrujo"></div>'), muestra = x => { caja.innerHTML = `<img src="${figura(x)}" alt="">${w === "gato" && V.gorro && x !== w ? `<img class="gorro" src="${figura(V.gorro)}" alt="">` : ""}`; ruido("pop"); return mueve(caja, [{ transform: "scale(.3) rotate(-200deg)" }, { transform: "scale(1.2) rotate(8deg)" }, { transform: "none" }], 420); };
        const p = panel(`<div class="pide-p"><button class="lupa-p" data-di="${w}" aria-label="${w}"><img src="${c.cualquiera(w)}" alt=""></button><b class="cambia-p" lang="es"></b></div><div class="silabas ${op.length < 5 ? "de-dos" : ""}" lang="es">${op.map(x => `<button data-k="${x}">${COSAS[x].s[h.i]}</button>`).join("")}</div>`), letras = x => { p.querySelector(".cambia-p").innerHTML = COSAS[x].s.map((s, i) => `<span class="${i === h.i ? "suelta" : ""}">${s}</span>`).join(""); p.querySelectorAll("[data-k]").forEach(b => { b.classList.toggle("puesta", b.dataset.k === x); }); };
        X(gato, w === "gato" ? 24 : 13, 350); await S(350); Z.src = actor("zorro-salta"); await salta(Z, 26); const f = pon('<div class="flash"></div>'); ruido("vuela"); mueve(f, [{ opacity: 1 }, { opacity: 0 }], 450).then(() => f.remove()); victima.style.visibility = "hidden"; if (w !== "zorro") Z.src = actor("zorro-baila"); letras(ahora); await muestra(ahora); consigna(); let sopla = 0, vanas = 0; c.pista(() => sopla++ ? c.guia(p.querySelector(`[data-k="${w}"]`)) : dice("s:" + COSAS[w].s[h.i]));
        while (ahora !== w) { const b = await elige(p, `[data-k="${w}"]`), x = b.dataset.k; if (x === ahora) { listo(); await sacude(caja, 250); dice("w:" + x); continue; } ahora = x; if (x === w) avance(v + 1, { q: quienes }); letras(x); x === w ? dice("w:" + x) : falla(x, ++vanas); await muestra(x); if (x !== w) { escribe("llevo", x); VIVO.has(x) ? await salta(caja, 18) : await sacude(caja, 300); } }
        c.pista(null); golpe(1); await salta(caja, 30); caja.remove(); victima.style.visibility = ""; if (w !== "gato") cara("baila"); else cara("salta"); await salta(victima, 24); Z.src = actor("zorro"); await S(350); cara("");
      }
      ruido("rueda"); Z.src = actor("zorro-salta"); X(Z, 115, 600); await S(500);
    },
    // El pollo del mercado pide por escrito cosas que se armaron en el viaje, y a cambio da un sombrero que se queda puesto.
    async trueque() {
      const P = pon(`<img class="pollo-p" src="${actor("pollo")}" alt="">`), mias = [...new Set([...V.hechas, ...revuelve(datos.armadas)])].filter(w => CLARAS.includes(w) && !animal(w) && !/^(ropa|mano|fuego|luna|nube|roca|hoja|nido)$/.test(w)), raro = L("ropa mano fuego luna nube roca hoja nido"), G = CLARAS.filter(w => !animal(w) && !raro.includes(w)); let antes = sub.op && sub;
      for (let v = sub.k || 0; v < 2; v++) {
        const quiere = antes ? antes.quiere : [nuevo(mias.length > 2 ? mias.slice(0, 6) : G)]; if (v && !antes) quiere.push(nuevo(G.filter(x => x !== quiere[0]))); const otras = [...new Set([...parecidas(quiere[0]).flat().filter(w => !animal(w)), ...revuelve(mias), ...revuelve(G)])].filter(x => !quiere.includes(x)), op = antes ? antes.op : revuelve([...quiere, ...otras.slice(0, 6 - quiere.length)]);
        const p = panel(`<div class="pide-p"><p class="frase-p" lang="es">Quiero ${quiere.map(un).join(" y ")}.</p></div><div class="tienda-p">${op.map(x => `<button data-k="${x}" aria-label="${x}"><img src="${figura(x)}" alt=""></button>`).join("")}</div>`); let falta = antes ? [...antes.falta] : [...quiere], malas = 0; antes = null; fija({ quiere, op, falta }); quiere.filter(x => !falta.includes(x)).forEach(x => { const b = p.querySelector(`[data-k="${x}"]`); b.dataset.ya = 1; b.classList.add("dada"); }); let de = "", sopla = null; c.pista(() => { if (de !== falta[0]) { de = falta[0]; sopla = pistas(de, () => p.querySelector(`[data-k="${de}"]`)); } sopla(); }); consigna();
        while (falta.length) {
          const b = await elige(p.querySelector(".tienda-p"), `.tienda-p [data-k="${falta[0]}"]`), x = b.dataset.k; if (falta.includes(x)) falta.length > 1 ? fija({ falta: falta.filter(y => y !== x) }) : avance(v + 1); const q = cosa(x, 14, 30, 22); await sale(q); falta.includes(x) ? dice("w:" + x) : falla(x, malas + 1); await mueve(q, [{ transform: "none" }, { transform: "translate(110%,-60%) rotate(180deg)" }, { transform: "translate(215%,-10%) rotate(360deg)" }], 600);
          if (falta.includes(x)) { escribe("bien"); falta = falta.filter(y => y !== x); b.dataset.ya = 1; b.classList.add("dada"); golpe(1); P.src = actor("pollo-baila"); await salta(P, 14); mueve(q, [{ transform: "translate(215%,-10%)", opacity: 1 }, { transform: "translate(215%,60%) scale(.3)", opacity: 0 }], 300); }
          else { escribe("llevo", x); P.src = actor("pollo-salta"); ruido("rueda"); await mueve(q, [{ transform: "translate(215%,-10%)" }, { transform: "translate(200%,-120%) rotate(-90deg)" }, { transform: "translate(0%,30%) rotate(-360deg)" }], 650); toc(); cara("uy"); await sacude(gato, 300); cara(""); await mueve(q, [{ opacity: 1 }, { opacity: 0 }], 200); const T = p.querySelector(".tienda-p"); T.replaceChildren(...revuelve([...T.children])); if (++malas > 1) dice("s:" + COSAS[falta[0]].s[0]); } // se lo devuelve de un aletazo
          q.remove(); P.src = actor("pollo");
        }
        c.pista(null); await S(250);
      }
      if (sub.k > 2) return; // ya escogió su regalo
      const op = revuelve(SOMBREROS.filter(w => w !== V.gorro)).slice(0, 3), p = panel(`<div class="pide-p"><span class="lupa-p">${`<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 24h44v30H8z" fill="#F4B71E" stroke="#22317A" stroke-width="4"/><path d="M4 16h52v10H4zM30 16v38M30 16C14 16 14 2 22 4s8 12 8 12 0-10 8-12 8 12-8 12" fill="#F7F8F3" stroke="#22317A" stroke-width="4"/></svg>`}</span></div><div class="letreros ${op.some(x => x.length > 6) ? "largas" : ""}" lang="es">${op.map(x => `<button data-k="${x}" class="${x.length > 6 ? "larga" : ""}">${x}</button>`).join("")}</div>`); habla("regalo"); let cualOigo = 0; c.pista(() => { const b = p.querySelectorAll(".letreros [data-k]")[cualOigo++ % op.length]; c.guia(b); dice("w:" + b.dataset.k); });
      const w = (await elige(p.querySelector(".letreros"), ".letreros [data-k]")).dataset.k; c.pista(null); dice("w:" + w); V.gorro = datos.gorro = w; avance(3); const q = cosa(w, 58, 40, 26); await sale(q); await mueve(q, [{ transform: "none" }, { transform: "translate(-80%,-90%) rotate(-180deg)" }, { transform: "translate(-140%,0) rotate(-360deg) scale(.8)" }], 650); q.remove(); c.gorro(); golpe(1); cara("baila"); await salta(gato, 18); await S(400); cara("");
    },
    // Dos se esconden y dejan un papelito. Se busca tocando el mundo.
    async escondite() {
      const quienes = sub.q || revuelve([...V.amigos.map(a => a.w), ..."pollo sapo".split(" ")]).slice(0, 2), gr = (sub.g || revuelve(LUGARES.map((_, i) => i))).map(i => LUGARES[i]); let antes = sub.op && sub; ruido("brinca"); V.amigos.forEach(z => z.e && X(z.e, 120, 700)); X(gato, 36, 350); Y(gato, 31, 350); await S(600); c.pista(null); let malas = 0;
      for (const [v, w] of quienes.entries()) {
        if (v < (sub.k || 0)) continue; const G = gr[v], img = c.cualquiera(w), baila = ACTORES.has(w) || /^(sapo|pollo)$/.test(w) ? actor(w + "-baila") : img;
        for (let bien = false, prim = true, donde = antes ? antes.donde : nuevo(G.l); !bien; donde = nuevo(G.l.filter(x => x !== donde))) {
          const op = antes ? antes.op : revuelve(G.l); antes = null; fija({ q: quienes, g: gr.map(x => LUGARES.indexOf(x)), op, donde }); const B = op.map((x, k) => pon(`<button class="hueco-p" data-k="${x}" aria-label="${x}" style="left:${1.5 + k * 25}%"><img src="${figura(x)}" alt=""></button>`)); B.forEach((b, k) => { mueve(b, [{ transform: "translateY(130%)" }, { transform: "translateY(-12%)" }, { transform: "none" }], 350 + k * 90); });
          panel(`<div class="papel-p"><img src="${img}" alt=""><p lang="es">Estoy ${G.a} ${donde}.</p></div>`); c.pista(pistas(donde, () => B.find(z => z.dataset.k === donde))); if (prim) consigna(); prim = false;
          const b = await elige(c.cuadro(), `.hueco-p[data-k="${donde}"]`, false), x = b.dataset.k; bien = x === donde; if (bien) avance(v + 1, { q: quienes, g: gr.map(x => LUGARES.indexOf(x)) }); c.pista(null); dice("w:" + x); await sacude(b, 420);
          const asoma = (z, src) => { const q = pon(`<img class="asoma" src="${src}" alt="" style="left:${z.style.left}">`); ruido("pop"); return mueve(q, [{ transform: "translateY(60%) scale(.3)" }, { transform: "translateY(-14%) scale(1.1)" }, { transform: "none" }], 380).then(() => q); };
          if (bien) { escribe("bien"); const q = await asoma(b, baila); golpe(1); cara("baila"); await salta(q, 40); golpe(1); salta(gato, 14); await salta(q, 26); await S(500); q.remove(); }
          else { malas++; b.classList.add("vista"); cara("uy"); toc(); const q = await asoma(B.find(z => z.dataset.k === donde), baila); await S(300); ruido("brinca"); habla("cambio"); await mueve(q, [{ transform: "none" }, { transform: "translateY(-60%)" }, { transform: "translate(60%,90%) scale(.4)", opacity: 0 }], 520); q.remove(); await S(500); } // se ríe desde donde estaba y se cambia
          B.forEach(b => b.remove()); cara("");
        }
      }
      V.amigos.forEach((a, k) => a.e && X(a.e, 3 + k * 8, 500)); await Y(gato, 4, 500);
    },
    // Un río con cuatro piedras. Arriba hay dos cosas que van juntas; se salta en la palabra que va con ellas.
    async piedras() {
      pon(`<div class="agua-p">${"<i></i>".repeat(5)}</div>`); const P = [0, 1, 2, 3].map(k => pon(`<svg class="piedra-p" style="left:${24 + k * 15}%;bottom:${k % 2 ? 15 : 7}%" viewBox="0 0 100 46"><path d="M6 26Q8 4 40 5T94 20Q98 42 52 43T6 26Z" fill="#22317A" stroke="#F4B71E" stroke-width="5"/></svg>`));
      V.amigos.forEach(z => z.e && X(z.e, -34, 500)); gato.classList.add("chico"); X(gato, 1, 400); const G = sub.G || nuevo([0, 1, 2].map(String)), g = GRUPOS[G]; let malas = 0, w = sub.w || nuevo(g.si), antes = sub.tres; if (sub.k) { await S(420); X(gato, 5 + sub.k * 15, 1); Y(gato, sub.k % 2 ? 11 : 19, 1); }
      for (let k = sub.k || 0; k < 4;) {
        let [m1, m2] = revuelve(g.si.filter(x => x !== w)), O = [...CLARAS, "camisa", "tomate"].filter(x => !g.si.includes(x) && g.no(x) && COSAS[x]), cerca = O.filter(x => COSAS[x].s[0] === COSAS[w].s[0] || COSAS[x].s.at(-1) === COSAS[w].s.at(-1)), otras = [...new Set([...revuelve(cerca), ...revuelve(O.filter(x => x[0] === w[0])), ...revuelve(O)])].slice(0, 2); let tres = revuelve([w, ...otras]); if (antes) { [m1, m2, ...tres] = antes; antes = null; } fija({ G, w, tres: [m1, m2, ...tres] });
        const p = panel(`<div class="pide-p">${[m1, m2].map(x => `<button class="lupa-p" data-di="${x}" aria-label="${x}"><img src="${c.cualquiera(x)}" alt=""></button>`).join("")}<span class="lupa-p falta-p" aria-hidden="true">?</span></div><div class="letreros" lang="es">${tres.map(x => `<button data-k="${x}">${x}</button>`).join("")}</div>`); c.pista(pistas(w, () => p.querySelector(`[data-k="${w}"]`))); if (!malas) consigna(); ayuda(w, malas);
        const b = await elige(p.querySelector(".letreros"), `[data-k="${w}"]`), x = b.dataset.k; c.pista(null); if (x === w) avance(k + 1, { G }); x === w ? dice("w:" + x) : falla(x, malas + 1); usada(b); cara("salta"); ruido("brinca"); X(gato, 20 + k * 15, 420); await Y(gato, (k % 2 ? 19 : 11) + 14, 210); await Y(gato, k % 2 ? 19 : 11, 210);
        if (x === w) { escribe("bien"); cara(""); golpe(); k++; malas = 0; w = nuevo(g.si); await S(450); continue; }
        malas++; escribe("dice", x); const q = cosa(x, 24 + k * 15, 42, 18); await sale(q); cara("uy"); ruido("moja"); mueve(P[k], [{ transform: "none" }, { transform: "translateY(120%)" }, { transform: "none" }], 1100); await Y(gato, -9, 350); await sacude(gato, 400); q.remove(); cara("salta"); X(gato, k ? 5 + k * 15 : 1, 450); await Y(gato, 30, 230); await Y(gato, k ? k % 2 ? 11 : 19 : 4, 220); cara(""); await S(200); // al agua, y de vuelta a la piedra anterior
      }
      cara("salta"); ruido("brinca"); X(gato, 78, 450); await Y(gato, 28, 230); await Y(gato, 4, 220); golpe(1); cara("baila"); await salta(gato, 20); await S(300); cara("");
    },
    // Tres globos con palabra. El del dibujo se amarra al gato y lo sube; otro revienta y lo baja.
    async globos() {
      X(gato, 36, 350); V.amigos.forEach((z, k) => z.e && X(z.e, k ? 78 : 2, 350)); const atados = pon('<div class="atados-p"></div>', gato), sube = n => Y(gato, 4 + n * 9, 500), pinta = n => { atados.innerHTML = Array.from({ length: n }, (_, i) => `<span style="left:${[28, -6, 62, 28][i]}%;top:${[-40, -30, -30, -66][i]}%">${GLOBO}</span>`).join(""); }; let malas = 0, w = sub.w || nuevo(METAS), no = [], letr = null, antes = sub.letr, n = sub.k || 0; if (n) { pinta(n); cara("cuelga"); sube(n); }
      while (n < 4) {
        const op = letr = antes || trio(w, no, malas && letr, malas); antes = null; fija({ w, letr }); const B = op.map((x, k) => pon(`<button class="globo-w" lang="es" data-k="${x}" style="left:${1.5 + k * 33}%">${GLOBO}<b>${x}</b></button>`));
        B.forEach((b, k) => { mueve(b, [{ transform: "translateY(420%)" }, { transform: "none" }], 600 + k * 140); }); panel(`<button class="globo-busca" data-di="${w}" aria-label="${w}"><img src="${figura(w)}" alt=""></button>`); c.pista(pistas(w, () => B[op.indexOf(w)])); if (!malas) consigna(); ayuda(w, malas); await S(700);
        const e = await elige(c.cuadro(), `.globo-w[data-k="${w}"]`), x = e.dataset.k; c.pista(null); if (x === w) avance(n + 1); x === w ? dice("w:" + x) : falla(x, malas + 1); B.forEach(z => z !== e && mueve(z, [{ transform: "none" }, { transform: "translateY(-260%)" }], 650).then(() => z.remove()));
        if (x === w) { escribe("bien"); malas = 0; cara("cuelga"); ruido("vuela"); await mueve(e, [{ transform: "none" }, { transform: `translate(${(1 - op.indexOf(x)) * 90}%,110%) scale(.4)` }], 420); e.remove(); pinta(++n); golpe(); w = nuevo(METAS); no = []; await sube(n); }
        else { malas++; no.push(x); escribe("dice", x); toc(); e.remove(); const q = cosa(x, 6 + op.indexOf(x) * 33, 58, 22); await sale(q); cara("uy"); await mueve(q, [{ transform: "none" }, { transform: `translate(${(1 - op.indexOf(x)) * 130}%,60%) rotate(200deg)` }], 450); toc(); n = Math.max(0, n - 1); avance(n); pinta(n); sube(n); await sacude(gato, 450); q.remove(); cara(n ? "cuelga" : ""); }
        await S(250);
      }
      golpe(1); ruido("vuela"); V.amigos.forEach((z, k) => z.e && Y(z.e, 60, 900)); await Y(gato, 120, 1000); atados.remove(); cara(""); X(gato, 130, 1); await S(60); Y(gato, 4, 1); await S(60);
    }
  }[cual]();
}
