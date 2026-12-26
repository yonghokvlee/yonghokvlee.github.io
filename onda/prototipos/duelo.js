// El duelo: tres golpes de tambor. Con el mazo en la mano se le pega adonde se agacha; si lo tiene el animal, hay que esquivarlo.
import * as Son from "./sfx.js"; import { patas, CARAS } from "./cara.js"; import { MAZO, chichon, vib, azar } from "./escena.js"; import { pulso } from "./pulso.js"; import { MANIA, meta } from "./manias.js";
const VIDAS = 3;
// Quien juega, visto de espaldas.
export const YO = `<svg viewBox="0 0 160 170" aria-hidden="true"><path fill="#16181A" opacity=".2" d="M18 108L48 92 112 92 146 110 158 340H8Z" transform="translate(3 -4)"/><path fill="#F2F1EA" d="M16 110L48 92 112 92 144 110 156 340H4Z"/><path fill="#E5437A" d="M4 340L12 128 34 122 26 340ZM156 340L148 128 126 122 134 340Z"/><path fill="#F6C445" d="M26 340L34 122 44 119 40 340ZM134 340L126 122 116 119 120 340Z"/><path fill="#D8D3C4" d="M62 92L98 92 92 108 68 108Z"/><path fill="#B9784F" d="M66 78H94V98L80 104 66 98ZM30 52L38 46 42 68 34 72ZM130 52L122 46 118 68 126 72Z"/><path fill="#2A1710" d="M80 4L108 10 126 32 126 58 114 82 96 92 64 92 46 82 34 58 34 32 52 10Z"/><path fill="#43261A" d="M80 4L108 10 118 22 92 18 66 24 50 14 52 10Z"/><path fill="#E8302A" d="M33 36L80 44 127 36 127 50 80 58 33 50Z"/><path fill="#C01F1C" d="M72 42L88 42 92 58 68 58Z"/><path fill="#E8302A" d="M72 56L80 58 70 92 60 86ZM88 56L80 58 94 88 104 80Z"/></svg>`;
// El mazo con la mano que lo agarra. Quien juega estira el brazo hacia abajo; el animal lo deja caer desde el pecho.
const brazo = (piel, ropa, ang, cls) => `<g class="${cls}" transform="translate(172 176) rotate(${ang})"><path fill="${ropa}" d="M-17 34L17 34 24 424 12 436 -12 436 -24 424Z"/>${[["#F6C445", 34], ["#E5437A", 48], ["#2F7DC9", 62]].map(([c, y]) => `<path fill="${c}" d="M-18 ${y}H18V${y + 14}H-18Z"/>`).join("")}<path fill="${piel}" d="M-12 0H12L14 36H-14Z"/></g>`;
const mano = c => `<path fill="#16181A" opacity=".25" d="M154 164L166 154 184 158 194 172 190 190 176 198 160 192 152 180Z" transform="translate(2 5)"/><path fill="${c}" d="M154 164L166 154 184 158 194 172 190 190 176 198 160 192 152 180Z"/><path fill="#0002" d="M160 170L186 164 187 168 161 174ZM160 180L188 174 188 178 162 184Z"/>`;
const mazo = (cls, piel, ropa, ang, b) => MAZO.replace('class="mazo"', `class="${cls}"`).replace("</svg>", `${brazo(piel, ropa, ang, b)}${mano(piel)}</svg>`);
export const mazoDe = i => mazo("mazo suyo", CARAS[i].par, CARAS[i].ropa[0], -60, "bc");
const PUM = `<svg viewBox="-100 -100 200 200" aria-hidden="true"><path fill="#fff" d="${Array.from({ length: 20 }, (_, k) => { const a = k * Math.PI / 10, r = k % 2 ? 46 : k % 4 ? 82 : 99; return `${k ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join("")}Z"/><path fill="#F6C445" d="${Array.from({ length: 20 }, (_, k) => { const a = k * Math.PI / 10, r = k % 2 ? 30 : k % 4 ? 56 : 70; return `${k ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join("")}Z"/></svg>`;
const HERRA = `<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="#fff" d="M4 6L14 2 14 24 20 28 26 24 26 2 36 6 37 24 28 37 12 37 3 24Z"/></svg>`;
const DEDO = `<svg viewBox="0 0 60 80" aria-hidden="true"><path fill="#16181A" d="M20 6C20-2 36-2 36 6V32L52 38C58 40 58 46 56 52L50 72C49 76 46 78 42 78H26C22 78 19 76 17 73L4 50C1 45 8 40 13 44L20 50Z"/><path fill="#fff" d="M24 7C24 3 32 3 32 7V35L50 42C53 43 53 47 52 51L46 71C45 73 44 74 42 74H27C24 74 22 73 20 71L8 48C8 46 11 46 12 48L24 58Z"/></svg>`;
const RAYO = `<svg viewBox="0 0 60 140" aria-hidden="true"><path fill="#16181A" opacity=".2" d="M34 4L8 74H28L18 138 56 56H34L48 4Z" transform="translate(3 4)"/><path fill="#fff" d="M34 0L8 70H28L18 134 56 52H34L48 0Z"/></svg>`;
const PLUMA = c => `<svg viewBox="0 0 40 80" aria-hidden="true"><path fill="${c}" d="M20 0L34 16 36 40 24 62 20 80 16 62 4 40 6 16Z"/><path fill="#0003" d="M19 10H21V80H19Z"/></svg>`;
const espera = ms => new Promise(r => setTimeout(r, ms));

export async function duelo(E, i, t, G, op = {}) {
  const META = op.meta ?? meta(i), h = [], mem = {}, golpes = G.h; let ch = 0, vidas = op.vidas ?? VIDAS, mio = true;
  E.ab.innerHTML = ""; E.a.classList.add("duelo"); E.z.className = "z ring";
  E.z.innerHTML = `${patas(i)}<div class="yo">${mazo("mio2", "#B9784F", "#F2F1EA", 37, "br")}${YO}<b></b></div>`; const esc = E.a.querySelector("#e"), yo = E.z.querySelector(".yo"), mz = (esc.querySelector(".mazo").remove(), E.a.insertAdjacentHTML("beforeend", mazoDe(i) + mazo("mazo nuestro", "#B9784F", "#F2F1EA", 37, "br")), E.a.querySelector(".suyo")), nz = E.a.querySelector(".nuestro"), K = () => esc.querySelector(".cara");
  E.a.insertAdjacentHTML("beforeend", `<div class="cta"><div class="cz"></div><div class="vd"></div></div><i class="lado i"></i><i class="lado d"></i>`); const cz = E.a.querySelector(".cz"), vd = E.a.querySelector(".vd");
  const marca = () => { cz.innerHTML = Array.from({ length: META }, (_, k) => `<i class="${k < ch ? "on" : ""}"></i>`).join(""); vd.innerHTML = Array.from({ length: op.tope ?? VIDAS }, (_, k) => `<i class="${k < vidas ? "on" : ""}"></i>`).join(""); };
  const pon = (n, v) => K()?.style.setProperty(n, v), quieto = () => { ["--mx", "--g", "--od", "--oi", "--dx"].forEach(n => pon(n, 0)); esc.classList.remove("sinlen"); esc.querySelectorAll(".sen").forEach(x => x.remove()); E.a.querySelector("#b").classList.remove("roja", "verde"); };
  const sen = (cls, html = "") => { esc.insertAdjacentHTML("beforeend", `<span class="sen ${cls}">${html}</span>`); return esc.lastElementChild; };
  const V = {
    ojos: d => pon("--mx", d * 1.9), cierra: () => E.pose("duerme"),
    oreja: (d, ms = 9e3) => { pon(d > 0 ? "--od" : "--oi", ms ? 1 : 0); Son.aire(); if (ms && ms < 9e3) espera(ms).then(() => pon(d > 0 ? "--od" : "--oi", 0)); },
    patea: async (n, f) => { const c = Math.min(pulso.dur * (f ? 1.8 : 1.3) / n, [420, 300, 230][f]), fila = sen("herras"); for (let k = 0; k < n; k++) { const p = E.z.querySelector(k % 2 ? ".pata.i" : ".pata.d"); p.classList.remove("zas"); void p.getBoundingClientRect(); p.classList.add("zas"); fila.insertAdjacentHTML("beforeend", HERRA); E.pose("pisa"); Son.tambor(true); await espera(c); } },
    soplo: d => { sen(`soplo ${d > 0 ? "d" : "i"}`); Son.aire(); }, lengua: d => { if (!d) return; esc.classList.add("sinlen"); sen(`lengua ${d > 0 ? "d" : "i"}`); Son.papel(); },
    cuenta: () => E.pose("late"), globo: p => { esc.querySelector(".globo")?.remove(); if (p) sen(`globo ${p > 0 ? "d" : "i"}`, `<svg viewBox="0 0 90 60" aria-hidden="true"><path fill="#fff" d="M8 4H82L88 12V40L80 47H34L20 60 23 47H9L2 40V11Z"/><path fill="#C93227" d="M20 20H50V10L72 25 50 41V31H20Z"/></svg>`); }, rayo: (d, k) => { const s = sen(`rayo ${d > 0 ? "d" : "i"}`, RAYO); s.style.setProperty("--k", k); E.a.classList.add("flas"); espera(90).then(() => E.a.classList.remove("flas")); Son.tambor(true); if (k === 1) E.pose("asusta"); },
    pasos: (n, k) => sen("pasos", Array.from({ length: n }, (_, j) => `<i class="${j === k ? "on" : ""}"></i>`).join("")),
    palabra: (d, roja) => { E.di(mio ? d > 0 ? t.der : t.izq : d > 0 ? t.pegoder : t.pegoizq); if (roja) esc.querySelector(".cara").classList.add("dedos"); E.a.querySelector("#b").classList.add(roja ? "roja" : "verde"); },
    pluma: (d, c, f) => { const p = sen("pluma", PLUMA(c)), z = f === 2 ? -1 : 1; p.animate([{ transform: "translate(0,-60px)" }, { transform: `translate(${-d * z * 70}px,40px) rotate(${d * 40}deg)` }, { transform: `translate(${d * 40}px,120px) rotate(${-d * 40}deg)` }, { transform: `translate(${d * 125}px,210px) rotate(${d * 70}deg)` }], { duration: pulso.dur * 2, easing: "linear", fill: "forwards" }); },
    monedas: (d, a, b) => { for (const s of [-1, 1]) sen(`monedas ${s > 0 ? "d" : "i"}`, "<i></i>".repeat(s === d ? a : b)); Son.papel(); },
    caen: (d, n) => { esc.querySelector(`.monedas.${d > 0 ? "d" : "i"}`)?.insertAdjacentHTML("beforeend", "<i></i>".repeat(n)); Son.papel(); },
  };
  // El dedo: deslizar o tocar un lado. En el del perro cuenta dónde está la mano mientras suena el tambor.
  let x0 = null, mano = 0, elige = null, abierto = false; const lee = d => { if (abierto && elige) { const f = elige; elige = null; f({ d, en: performance.now() }); } };
  E.a.onpointerdown = e => { if (e.target.closest("button")) return; x0 = e.clientX; };
  E.a.onpointermove = e => { if (x0 === null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 26) { mano = Math.sign(dx); yo.style.setProperty("--m", mano); if (abierto === "cebo") return; x0 = e.clientX; lee(mano); } };
  E.a.onpointerup = E.a.onpointercancel = e => { if (x0 === null) return; const r = E.a.getBoundingClientRect(), toco = Math.abs(e.clientX - x0) < 10; x0 = null; if (toco && abierto !== "cebo") lee(e.clientX < r.left + r.width / 2 ? -1 : 1); };
  E.a.querySelectorAll(".lado").forEach((x, k) => x.dataset.d = k ? 1 : -1);
  const mueve = (el, d) => el.style.setProperty("--dx", d), arma = () => { E.a.classList.toggle("mio", mio); yo.classList.toggle("arm", mio); esc.classList.toggle("arm", !mio); };
  // Dónde queda la coronilla cuando se agacha, para que el mazo caiga ahí y no en el aire.
  const apunta = d => { const e = (K().getBoundingClientRect().height || 380) / 285, h = nz.getBoundingClientRect().height ? innerHeight > 680 ? 190 : 150 : 190; nz.style.setProperty("--l", d); nz.style.setProperty("--px", `${d * (105 * e - h * .72)}px`); nz.style.setProperty("--py", `${172 * e + h * .1}px`); return [d * 105 * e, 176 * e]; };
  const estalla = (x, y, k = 1) => { E.a.insertAdjacentHTML("beforeend", `<span class="estalla" style="left:calc(50% + ${x}px);bottom:calc(var(--r) + ${y}px);--k:${k}">${PUM}</span>`); const p = E.a.lastElementChild; setTimeout(() => p.remove(), 420); };
  const repite = (el, c) => { el.classList.remove(c); void el.getBoundingClientRect(); el.classList.add(c); };
  // El brazo se dibuja del hombro a la mano, así nunca queda suelto.
  const estira = d => { const g = innerHeight > 680, e = (K().getBoundingClientRect().height || 380) / 285, h = g ? 190 : 150, R = g ? 226 : 172, x0 = d * 14, y0 = -(g ? 66 : 52), x1 = d * (105 * e - h * .72), y1 = -(R + 172 * e + h * .1 - 12), L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(x1 - x0, -(y1 - y0)) * 180 / Math.PI; E.a.insertAdjacentHTML("beforeend", `<svg class="brazo" viewBox="0 0 1 1" aria-hidden="true"><g transform="translate(${x0} ${y0}) rotate(${a.toFixed(1)})"><path fill="#16181A" opacity=".16" d="M-15 6L15 6 14 ${-L + 34} -8 ${-L + 34}Z" transform="translate(4 2)"/><path fill="#F2F1EA" d="M-20 8L-12 18 12 18 20 8 14 ${-L + 44} -14 ${-L + 44}Z"/>${["#2F7DC9", "#E5437A", "#F6C445"].map((c, k) => `<path fill="${c}" d="M-15 ${-L + 44 - k * 9}H15V${-L + 35 - k * 9}H-15Z"/>`).join("")}<path fill="#B9784F" d="M-10 ${-L + 18}L10 ${-L + 18} 9 ${-L} -9 ${-L}Z"/></g></svg>`); const b = E.a.lastElementChild; setTimeout(() => b.remove(), 500); };
  // La primera vez en la vida, un dedo enseña hacia dónde deslizar.
  const guia = !G.sabe && !op.sigue; const dedo = d => { E.a.insertAdjacentHTML("beforeend", `<span class="dedo ${d > 0 ? "d" : "i"}">${DEDO}</span>`); E.di(mio ? t.desliza : t.deslizaotro); }, sinDedo = () => E.a.querySelector(".dedo")?.remove();
  marca(); arma(); if (op.pista ?? true) { E.di(t.pista[op.fase ?? 0]); await E.espera(op.sigue ? 1500 : 2100); }
  pulso.arranca(op.ms ?? 560); let vuelta = 0, vista = op.fase ?? 0, gratis = !op.sigue, dicho = false;
  try {
    while (ch < META && vidas > 0) {
      const fase = op.fase ?? Math.min(2, Math.floor(ch / META * 3)), ms = (op.ms ?? [560, 510, 460][fase]) - (op.mas ?? 0);
      if (fase !== vista) { vista = fase; quieto(); E.pose("pillo"); E.di(t.cambia[fase - 1]); Son.burla(); await E.espera(1200); E.pose(""); E.di(t.pista[fase]); await E.espera(2400); }
      pulso.ritmo(E.lento ? 900 : ms); vuelta++; quieto(); E.pose(""); mano = 0; yo.style.setProperty("--m", 0); mueve(yo, 0); arma();
      if (vuelta === 2 && !op.sigue) { E.pose("pillo"); E.di(t.esquiva); await E.espera(1300); E.pose(""); }
      // Con el animal ya leído se cuenta la apuesta: pegar antes del último golpe vale doble, o cuesta una vida.
      if (mio && ch > 0 && !dicho && !G.doble && i !== 8 && i !== 10) { dicho = G.doble = true; E.di(t.doble); await E.espera(2600); }
      const m = MANIA[i](fase, golpes, mio, mem), b = pulso.proximo(2), fin = b + 2 + (m.extra ?? 0);
      let r = null; const ensena = guia && vuelta < 3; esc.classList.toggle("guia", ensena); abierto = ensena ? false : m.cebo ? "cebo" : false; const toque = new Promise(z => { elige = z; }); toque.then(x => { r ??= x; });
      const pronto = () => r && (r.pronto = true);
      await pulso.hasta(b); await E.espera(0); if (!m.cebo && !ensena) abierto = true; E.di(t.voz[0]); E.pose("late"); m.uno(V);
      await Promise.race([pulso.hasta(b + 1), toque]);
      if (!pronto()) {
        await E.espera(0); if (!m.mente) E.pose(fase === 2 && i === 2 ? "duerme" : "late"); if (i !== 7) E.di(`${t.voz[0]} ${t.voz[1]}`); m.dos(V);
        if (m.cebo) { while (pulso.falta(fin) > 130) { V.ojos(mano); await espera(30); } m.d = mano ? -mano : (Math.random() < .5 ? -1 : 1); if (!mio) m.d = -m.d; x0 = null; abierto = true; }
        E.a.dataset.plan = m.d; await Promise.race([pulso.hasta(fin), toque]); if (r && pulso.falta(fin) > 90) r.pronto = true;
      }
      await E.espera(0); const t2 = performance.now(), plazo = E.lento ? 9e5 : [1100, 950, 820][fase] + (vuelta < 3 ? 900 : 0) + (m.cebo ? 250 : 0);
      if (!r) { E.a.dataset.ya = 1; if (i !== 7) E.di(`${t.voz[0]} ${t.voz[1]} ${t.voz[2]}`); if (ensena) { abierto = true; await E.espera(350); dedo(mio ? m.d : -m.d); } await Promise.race([toque, E.espera(ensena ? 9e4 : plazo)]); sinDedo(); if (ensena && !mio) G.sabe = 1; }
      abierto = false; elige = null; E.a.dataset.plan = E.a.dataset.ya = ""; await E.espera(0);
      const d = r?.d ?? 0, pronta = !!r?.pronto && !m.mente && !m.cebo; if (!mio && pronta) m.d = d; // moverse antes de tiempo: el animal corrige el golpe
      const bien = !!r && (mio ? d === m.d : d !== m.d); if (d && i === 8) { golpes.push({ d, g: bien ? 1 : 0 }); G.h = golpes.slice(-60); } h.push({ d, g: bien ? 1 : 0, ms: r && !pronta ? r.en - t2 : null, mal: pronta && !bien ? 1 : 0, leyo: pronta && bien ? 1 : 0, mio, fase });
      esc.querySelectorAll(".sen:not(.monedas):not(.pasos):not(.herras):not(.globo)").forEach(x => x.remove()); let pierde = false;
      if (mio) {
        mueve(K(), m.d); if (d) { const [x, y] = apunta(d); mueve(yo, d * .55); repite(nz, "da"); estira(d); Son.aire(); await E.espera(120); if (bien) estalla(x, y, pronta ? 1.45 : 1); } else await E.espera(60);
        if (bien) { const n = pronta ? 2 : 1; for (let k = 0; k < n; k++) chichon(K(), ch + k); ch += n; E.pose("golpe aplasta"); Son.pio(); if (pronta) Son.triunfo(true); vib(pronta ? [40, 20, 80] : [30]); esc.classList.add("tiembla"); lluvia(d, pronta); E.di(pronta ? azar(t.leiste) : azar(t.ay)); }
        else { Son.burla(); E.pose("pillo rie"); E.di(pronta ? t.caiste : d ? azar(t.libra) : t.tarde); pierde = pronta; }
      } else {
        mueve(yo, d); mueve(K(), m.d * .45); mz.style.setProperty("--l", m.d); repite(mz, "cae"); Son.aire(); await E.espera(130);
        if (bien) { Son.papel(); E.pose("asusta"); E.di(azar(t.esquivo)); } else { if (!d) mueve(yo, m.d); pierde = true; estalla(m.d * 92, innerHeight > 680 ? -46 : -36); E.pose("pillo rie"); E.di(pronta ? t.antes : azar(t.toma)); }
      }
      if (pierde) {
        const perdona = gratis; if (!perdona) vidas--; gratis = false;  Son.pio(); vib([60, 30, 60]); repite(yo, "dolor"); E.a.classList.add("sacude"); if (!perdona) yo.querySelector("b").insertAdjacentHTML("beforeend", "<i></i>");
        marca(); await E.espera(900); esc.classList.remove("tiembla"); E.a.classList.remove("sacude"); mz.classList.remove("cae"); nz.classList.remove("da"); if (vidas > 0) { E.pose(""); E.di((perdona ? t.gratis + " " : "") + t.pista[fase] + (mio ? "" : " " + t.quita)); await E.espera(2600); }
      } else { marca(); await E.espera(440); esc.classList.remove("tiembla"); mz.classList.remove("cae"); nz.classList.remove("da"); await E.espera(ch >= META ? 500 : 280); if (mio && !bien) { E.di(t.pista[fase]); await E.espera(1300); } }
      mio = !mio; op.cada?.({ ch, vidas });
    }
  } finally { if (E.z.isConnected) { pulso.para(); E.a.onpointerdown = E.a.onpointermove = E.a.onpointerup = E.a.onpointercancel = null; E.a.classList.remove("mio", "sacude"); } }
  quieto(); E.a.querySelectorAll(".lado,.cta,.mazo").forEach(x => x.remove()); return { gana: ch >= META, vidas, ch, h, fase: vista };
  // Papelitos y estrellas donde cae el mazo.
  function lluvia(d, oro, polvo, abajo) {
    const c = document.createElement("span"); c.className = "lluvia"; c.style.cssText = `left:${50 + d * 24}%;top:${abajo ? 74 : 40}%`; (abajo ? E.a : E.a).appendChild(c);
    for (let k = 0; k < (oro ? 22 : 12); k++) { const p = document.createElement("i"), a = Math.random() * 6.28, q = 50 + Math.random() * (oro ? 130 : 80); p.style.background = polvo ? "#fff8" : azar(oro ? ["#F6C445", "#fff", "#FFE08A"] : ["#E8302A", "#F6C445", "#fff", "#69B7F2"]); c.appendChild(p); p.animate([{ transform: "scale(1)" }, { transform: `translate(${Math.cos(a) * q}px,${Math.sin(a) * q + 40}px) rotate(${a * 200}deg) scale(.3)`, opacity: 0 }], { duration: 480 + Math.random() * 260, easing: "cubic-bezier(.1,.7,.4,1)", fill: "forwards" }); }
    setTimeout(() => c.remove(), 800);
  }
}
