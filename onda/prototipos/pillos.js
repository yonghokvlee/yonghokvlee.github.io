// Conejo, caballo, cabra y cerdo: cada uno hace su trampa a la vista y se le agarra tocando justo donde está.
// Todos devuelven { pillada: 1, w } — w dice si la persona se dio cuenta sola (0) o hubo que enseñarle dónde mirar (1).
import * as Son from "./sfx.js"; import { azar, revuelve, $, vib } from "./escena.js";
const pon = (s, n) => s.replace("{n}", n), pista = (E, s) => { E.z.className = "z"; E.z.innerHTML = `<div class="papel guia2"><p>${s}</p></div>`; };
/* 3 conejo: cambia cuatro cosas de la escena, una por una y tan despacio que casi nadie lo nota. */
export async function conejo(E, t) {
  const T = E.lento ? 18 : 8, a = E.a, c = $("#e .cara"), sol = $(".fondo circle"), y0 = +sol.getAttribute("cy");
  // Cada cambio va de 0 a 1.
  const mezcla = (x, y, v) => `rgb(${x.map((n, i) => Math.round(n + (y[i] - n) * v)).join(",")})`, cambia = [
    v => a.style.setProperty("--bg", mezcla([229, 67, 122], [52, 98, 190], v)), v => c.querySelectorAll(".or").forEach(o => { o.style.transform = `scale(${1 + v * .5},${1 + v * .75})`; }),
    v => { c.querySelector(".bus path").style.fill = mezcla([232, 146, 95], [31, 122, 92], v); }, v => { sol.setAttribute("cy", y0 + v * 20); sol.setAttribute("r", 60 + v * 95); }];
  // Qué parte tocó: el conejo está encima, y el cielo y el sol quedan atrás.
  const donde = e => { if (e.target.closest(".or")) return 1; if (e.target.closest(".bus")) return 2; if (e.target.closest(".cab,.z,.ab,button")) return -1; const r = sol.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width / 2 + 12 ? 3 : 0; };
  let oye = null, solos = 0; const toque = e => { const q = donde(e); oye?.(q); }; a.addEventListener("click", toque); E.di(t.a); await E.botones([t.dale]);
  for (const [k, q] of revuelve([0, 1, 2, 3]).slice(0, 3).entries()) {
    let v = 0, listo = false, ayuda = false, avisa; const visto = new Promise(r => { avisa = r; }), t0 = performance.now(); E.pose(["td", "ti", "td"][k]); E.di(t.habla[k]);
    oye = p => { if (p < 0 || listo) return; if (p === q && (v > .22 || ayuda)) { listo = true; if (!ayuda) solos++; avisa(); } else { Son.papel(); E.di(azar(t.nada)); } };
    while (!listo && v < 1) { v = Math.min(1, (performance.now() - t0) / T / 1000); cambia[q](v); await E.espera(60); }
    if (!listo) { ayuda = true; E.pose("pillo"); E.di(t.b); pista(E, t.guia); while (!listo) { for (const x of [0, 1]) { if (listo) break; cambia[q](x); await Promise.race([visto, E.espera(620)]); } } }
    cambia[q](1); E.z.innerHTML = ""; E.di(t.visto[q]); await E.golpe(); E.pose("asusta"); await E.espera(1100); E.pose("");
  }
  oye = null; a.removeEventListener("click", toque); E.di(t.fin); E.pose("td"); await E.espera(1700); return { pillada: 1, w: solos ? 0 : 1 };
}
/* 6 caballo: cuenta con la pata hasta el número pensado. No lee la mente: para cuando uno suelta el dedo. */
const BOLSA = `<g class="bolsa"><path fill="#16181A" opacity=".2" d="M-84-104H88V92H-84Z" transform="translate(4 6)"/><path fill="#C99A62" d="M-84-104L-66-94-48-104-28-94-8-104 12-94 32-104 52-94 70-104 88-96V92H-84Z"/><path fill="#B08450" d="M60-98L70-104 88-96V92H60Z"/><path fill="#fff" d="M14-34L30-44 50-42 62-28 58-8 40 0 22-6 12-18Z"/><circle cx="38" cy="-21" r="11" fill="#2A1710"/><circle cx="41" cy="-25" r="3" fill="#fff"/><path fill="none" stroke="#16181A" stroke-width="5" stroke-linecap="round" d="M-44-20H-18M-26 42Q0 58 30 40"/></g>`;
export async function caballo(E, t) {
  let etapa = 0, creido = 0, ayudas = 0; E.di(t.a); await E.botones([t.ya]); E.z.className = "z tela";
  const almohada = () => { E.z.className = "z tela"; E.z.innerHTML = `<button class="tapa casco"><b>${t.dedo}</b></button>`; }, cuenta = () => new Promise(ok => { let n = 0, on = false, reloj; const b = E.z.querySelector(".tapa"), num = () => { $(".gran")?.remove(); E.grande(n); };
    const paso = () => { n++; num(); Son.tambor(n % 2); vib(15); $("#e").classList.remove("pisa"); void $("#e").getBoundingClientRect(); $("#e").classList.add("pisa"); if (n < 10) reloj = setTimeout(paso, E.lento ? 900 : 620); else fin(); };
    const fin = () => { if (!on) return; on = false; clearTimeout(reloj); E.a.onpointerup = E.a.onpointercancel = null; b.onpointerdown = null; ok(n); }; b.onpointerdown = () => { if (on) return; on = true; reloj = setTimeout(paso, 350); E.a.onpointerup = E.a.onpointercancel = () => { if (n) fin(); else { on = false; clearTimeout(reloj); } }; }; });
  while (etapa < 3) {
    almohada(); E.di(t.cuento[etapa]); if (etapa === 1) E.pose("duerme espia"); if (etapa === 2 && !$(".bolsa")) { $("#e .cab").insertAdjacentHTML("beforeend", BOLSA); Son.papel(); }
    const n = await cuenta().then(n => E.espera(0).then(() => n)); E.z.innerHTML = ""; E.z.className = "z"; if (etapa === 0) {
      E.pose("pillo"); E.di(pon(t.dice, n)); if (await E.botones([t.si, t.no])) { $(".gran")?.remove(); E.di(t.halla[0]); await E.golpe(); E.pose("asusta"); if (creido > 1) ayudas++; etapa++; await E.espera(1500); } else { $(".gran")?.remove(); E.pose("pillo rie"); E.di(t.presume[Math.min(1, creido++)]); await E.espera(1500); if (creido > 1) { pista(E, t.guia); await E.botones([t.otra]); } else { E.di(t.piensa); await E.botones([t.ya]); } }
    } else {
      E.di(pon(t.ciego[etapa - 1], n)); const e = $("#e"); let falla = 0;
      for (;;) { const tocado = await Promise.race([new Promise(ok => { const f = ev => { e.removeEventListener("click", f); ok(!!ev.target.closest(etapa === 1 ? ".ojo.od" : ".bolsa")); }; e.addEventListener("click", f); }), E.espera(E.lento ? 25000 : 4500).then(() => null)]); await E.espera(0); if (tocado) break; if (!falla++) { ayudas++; pista(E, t.pista[etapa - 1]); } if (tocado === false) { Son.papel(); E.di(t.nada); } }
      $(".gran")?.remove(); E.z.innerHTML = ""; if (etapa === 2) { $(".bolsa").classList.add("cae3"); Son.papel(); } E.di(t.halla[etapa]); await E.golpe(); $(".bolsa")?.remove(); E.pose("asusta"); etapa++; await E.espera(1500);
    }
  }
  E.z.className = "z"; E.z.innerHTML = ""; E.pose("td"); E.di(t.fin); await E.espera(1700); return { pillada: 1, w: ayudas ? 1 : 0 };
}
/* 7 cabra: mientras uno se enreda con la tinta y la palabra, se come la pintura. El color que falta lo trae puesto. */
export async function cabra(E, t) {
  const color = ["#E8302A", "#1F7FC4", "#1B8A5A", "#F6B800"], zonas = revuelve(["barba", "hocico", "cuernos"]), comido = []; let falta = null, zona = null, halla = 0, solos = 0, ant = -1, cola = Promise.resolve(), avisa = null, juega = true;
  const tinta = v => $("#e").querySelectorAll(`.${zona} path:not(.so)`).forEach(p => { p.style.transition = "fill 1.2s"; p.style.fill = v; }), botes = () => { E.z.querySelectorAll(".botes button").forEach(b => b.classList.toggle("vacio", +b.dataset.c === falta)); };
  const pesca = async () => { E.di(t.halla[halla++]); if (juega) solos++; tinta(""); falta = null; botes(); await E.golpe(); E.pose("asusta"); await E.espera(900); E.pose(""); avisa?.(); }; $("#e").addEventListener("click", e => { if (!e.target.closest(".cara")) return; if (falta !== null && e.target.closest(`.${zona}`)) { const f = falta; cola = cola.then(() => falta === f && pesca()); cola.catch(() => {}); } else { E.di(azar(t.nada)); Son.papel(); } });
  E.di(t.a); await E.botones([t.dale]); E.z.className = "z tela"; E.z.innerHTML = `<div class="tinta"></div><div class="botes">${color.map((c, i) => `<button data-c="${i}" style="background:${c}" aria-label="${t.colores[i]}"></button>`).join("")}</div>`;
  for (const z of zonas) {
    juega = true; E.di(halla ? t.sigue[halla - 1] : t.b);
    for (let k = 0; k < 5; k++) {
      const c = azar([0, 1, 2, 3].filter(x => x !== ant && x !== falta)), w = azar([0, 1, 2, 3].filter(x => x !== c)); ant = c; E.z.querySelector(".tinta").innerHTML = `<b style="color:${color[c]}">${t.colores[w]}</b>`; const d = +(await E.toca(E.z.querySelector(".botes"), "button:not(.vacio)")).dataset.c; await cola; if (d !== c) { Son.burla(); E.di(azar(t.mal)); } else Son.nota(k % 4);
      if (k === 1) { zona = z; falta = azar([0, 1, 2, 3].filter(x => !comido.includes(x))); comido.push(falta); botes(); tinta(color[falta]); E.pose("mastica"); Son.papel(); } await E.espera(200);
    }
    await cola; juega = false; if (falta !== null) { E.z.querySelector(".tinta").innerHTML = `<p>${t.guia}</p>`; E.pose("pillo"); E.di(t.falta); await new Promise(ok => { avisa = ok; if (falta === null) ok(); }); avisa = null; await E.espera(0); }
  }
  E.z.className = "z"; E.z.innerHTML = ""; E.di(t.fin); E.pose("td"); await E.espera(1700); return { pillada: 1, w: solos ? 0 : 1 };
}
/* 11 cerdo: le debe diez monedas y las cuenta en voz alta, pero nunca caen las diez. */
const MONEDA = `<svg viewBox="0 0 44 44" aria-hidden="true"><path fill="#16181A" opacity=".25" d="M15 4H31L42 15V31L31 42H15L4 31V15Z"/><path fill="#D99A1E" d="M14 2H30L41 13V29L30 40H14L3 29V13Z"/><path fill="#F6C445" d="M14 2H30L41 13V25L30 36H14L3 25V13Z"/><path fill="#D99A1E" d="M17 14H27V24H17Z"/></svg>`;
export async function cerdo(E, t) {
  let solos = 0; E.di(t.a); await E.botones([t.dale]);
  const trampas = ["hora", "hilo", "boca"];
  for (const [k, tipo] of trampas.entries()) {
    E.pose(""); E.z.className = "z tela"; E.z.innerHTML = `<div class="monedas"></div>`; E.ab.innerHTML = `<div class="bts"><button class="seg" data-alto>${t.alto}</button></div>`; const plato = E.z.querySelector(".monedas"), pasos = revuelve([3, 4, 5, 6, 7, 8]).slice(0, 2 + (k > 1)); let hay = 0, dice = 0, alto = false, avisa = null;
    const caja = E.ab.querySelector("[data-alto]"); caja.onclick = () => { Son.papel(); vib(12); if (dice === hay) E.di(azar(t.bien)); else { alto = true; avisa?.(); } }; E.di(t.empieza[k]); await E.espera(1500);
    const cae = () => { hay++; plato.insertAdjacentHTML("beforeend", `<span>${MONEDA}</span>`); Son.nota(hay % 4); }, ritmo = E.lento ? 1100 : 720;
    while (dice < 10 && !alto) {
      if (tipo === "hora" && dice === 5 && hay === 5) { E.pose("td"); E.di(t.hora); plato.insertAdjacentHTML("afterend", `<div class="frases cuatro2 horas">${[6, 7, 8].map(h => `<button data-h="${h}">${t.horas[h - 6]}</button>`).join("")}</div>`); const h = +(await E.toca(E.z, "[data-h]")).dataset.h; E.z.querySelector(".horas").remove(); E.pose("pillo"); dice = h; }
      dice++; E.di(t.numeros[dice - 1]);
      if (tipo === "hilo" && pasos.includes(dice)) { cae(); const m = plato.lastElementChild; m.classList.add("hilo"); await E.espera(ritmo * .55); m.classList.add("sube2"); Son.aire(); hay--; await E.espera(ritmo * .6); m.remove(); }
      else if (tipo === "boca" && pasos.includes(dice)) { const c = +(getComputedStyle($("#e .cara")).getPropertyValue("--ca") || 0) + 1; $("#e .cara").style.setProperty("--ca", c); E.pose("mastica"); Son.papel(); await E.espera(ritmo); }
      else { cae(); await E.espera(ritmo); }
    }
    if (alto) solos++; else { E.pose("pillo rie"); E.di(t.diez); await Promise.race([new Promise(ok => { avisa = ok; }), E.espera(E.lento ? 9000 : 3200)]); await E.espera(0); if (alto) solos++; else { E.z.insertAdjacentHTML("beforeend", `<div class="papel guia2"><p>${pon(t.guia, hay)}</p></div>`); await new Promise(ok => { avisa = ok; }); await E.espera(0); } }
    E.ab.innerHTML = ""; E.z.querySelector(".guia2")?.remove(); E.di(t.halla[k]); await E.golpe(); E.pose("asusta"); $("#e .cara").style.setProperty("--ca", 0); while (hay < 10) { cae(); await E.espera(110); } await E.espera(1300);
  }
  E.z.className = "z"; E.z.innerHTML = ""; E.pose("td"); E.di(t.fin); await E.espera(1700); return { pillada: 1, w: solos > 1 ? 0 : 1 };
}
