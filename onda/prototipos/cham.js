// Cham cham cham contra el mono: siempre voltea para donde le señalan, así que recibe los tres golpes, pero pasa cada punto a su lado. Los robados siguen amarillos.
import { patas } from "./cara.js"; import * as Son from "./sfx.js"; import { azar } from "./escena.js";
const META = 3;
const MANO = `<svg class="m" viewBox="0 0 120 230" aria-hidden="true"><path fill="#16181A" opacity=".2" d="M44 5l20-2 5 74 26 9 8 24-12 48v80H34v-80l-24-32-2-26 18-14 14 6z" transform="translate(5 6)"/><path fill="#B9784F" d="M46 6l17-3 5 72 28 10 7 24-11 46-46 3-25-32-2-26 17-14 14 6z"/><path fill="#9C5F3B" d="M68 75l28 10 7 24-24-9zM19 100l17-14 14 6 1 26-14 6zM66 98l4 1-4 24-4-1zM82 102l4 1-4 20-4-1zM94 108l4 1-4 16-4-1z"/><path fill="#F3D9C4" d="M49 9l11-2 1 14-11 1z"/><path fill="#fff" d="M32 150l72-4 3 16-77 4z"/><path fill="#F6C445" d="M30 164l77-4 8 76H22z"/><path fill="#E5437A" d="M28 178l80-4 1 10-82 4z"/></svg>`;
export const flecha = c => `<svg class="fl ${c}" viewBox="0 0 52 52" aria-hidden="true"><path d="${c === "i" ? "M4 26L26 4H42L20 26 42 48H26Z" : "M48 26L26 4H10L32 26 10 48H26Z"}"/></svg>`;
const espera = ms => new Promise(r => setTimeout(r, ms));
// Devuelve si lo agarraron antes (0) o después (1) de que se declarara ganador.
export async function cham(E, t, G) {
  let si = 0, robo = 0, visto = 0, antes = 0, juega = true, n = 0, avisa = null, cola = Promise.resolve();
  const quedan = () => robo - visto;
  const puntos = () => `<div class="marca"><span>${t.vos}</span>${Array.from({ length: META }, (_, i) => `<i class="a${i < si ? " on" : ""}"></i>`).join("")}<b></b>${Array.from({ length: META }, (_, i) => META - 1 - i < quedan() ? `<button class="robo" aria-label="?"><i></i></button>` : `<i></i>`).join("")}<span>${t.yo}</span></div>`, pinta = () => { const m = E.z.querySelector(".marca"); if (m) m.outerHTML = puntos(); };
  E.ab.innerHTML = ""; E.z.className = "z mesa"; E.z.innerHTML = `${puntos()}<div class="mano">${patas(8)}${flecha("i")}${MANO}${flecha("d")}</div>`; const m = E.z.querySelector(".m");
  const pesca = async () => { visto++; si++; if (juega) antes++; pinta(); E.di(t.halla[Math.min(2, visto - 1)]); await E.golpe(); E.pose("asusta"); await espera(500); avisa?.(); };
  E.z.addEventListener("click", e => { if (e.target.closest(".robo") && quedan()) { cola = cola.then(() => quedan() && pesca()); cola.catch(() => {}); } });
  let responde = null, x0 = null; const pone = x => m.style.setProperty("--x", x), suelta = d => { if (responde) { const f = responde; responde = null; f(d); } };
  E.a.onpointerdown = e => { const fl = e.target.closest(".fl"); if (fl && responde) return suelta(fl.classList.contains("d") ? 1 : -1); if (responde && m.isConnected && !e.target.closest("button")) x0 = e.clientX; };
  E.a.onpointermove = e => { if (x0 === null) return; const x = Math.max(-95, Math.min(95, e.clientX - x0)); pone(x); if (Math.abs(x) > 50) { x0 = null; suelta(x > 0 ? 1 : -1); } };
  E.a.onpointerup = E.a.onpointercancel = () => { if (x0 !== null) { x0 = null; pone(0); } };
  E.di(t.regla); await E.espera(2600);
  while (robo < META) {
    E.pose(""); E.gira(0); pone(0); let d = null; E.a.dataset.plan = "1";
    for (let i = 0; i < 3; i++) { E.di(t.cham.slice(0, i + 1).join(", ")); Son.tambor(i === 2); E.pose("late"); if (i < 2) await E.espera(Math.max(300, 480 - n * 18)); }
    const ms = n++ < 2 ? 4000 : 1900; E.z.insertAdjacentHTML("beforeend", `<i class="reloj" style="animation-duration:${ms}ms"></i>`);
    d = await Promise.race([new Promise(r => { responde = r; }), E.espera(E.lento ? 9e5 : ms).then(() => null)]); responde = null; x0 = null; E.z.querySelector(".reloj")?.remove(); E.a.dataset.plan = ""; 
    if (d === null) { E.pose("pillo rie"); Son.burla(); E.di(t.tarde); await E.espera(1100); continue; }
    pone(d * 95); Son.aire(); E.gira(d); await E.espera(170); si++; await E.golpe(); E.di(t.ay[robo]);
    pinta(); await E.espera(950); await cola;
    // El robo se ve: el punto cruza el marcador mientras él mira para otro lado.
    E.gira(azar([-1, 1])); E.pose("pillo"); const de = [...E.z.querySelectorAll(".marca .a.on")].pop()?.getBoundingClientRect() ?? E.z.querySelector(".marca .a").getBoundingClientRect(); si--; robo++; pinta(); const va = E.z.querySelector(".robo i"), r = va.getBoundingClientRect(), c = E.a.getBoundingClientRect(), v = document.createElement("i"); v.className = "vuela"; v.style.left = `${de.left - c.left}px`; v.style.top = `${de.top - c.top}px`; va.style.visibility = "hidden"; E.a.append(v); Son.aire();
    await v.animate([{ transform: "none" }, { transform: `translate(${(r.left - de.left) / 2}px, -34px) scale(1.5)` }, { transform: `translate(${r.left - de.left}px, ${r.top - de.top}px)` }], { duration: 520, easing: "ease-in-out" }).finished; v.remove(); va.style.visibility = ""; Son.papel(); E.di(t.disimula[robo - 1]); await E.espera(1500); await cola; E.gira(0);
  }
  E.a.onpointerdown = E.a.onpointermove = E.a.onpointerup = E.a.onpointercancel = null; E.gira(0); E.z.querySelector(".mano").remove(); juega = false;
  if (quedan()) { E.pose("pillo rie"); Son.burla(); E.di(t.gana); await E.espera(1900); E.pose("pillo"); E.di(t.revisa); E.z.className = "z mesa revisa"; if (!antes) E.z.insertAdjacentHTML("beforeend", `<div class="papel guia2"><p>${t.guia}</p></div>`); await new Promise(ok => { avisa = () => !quedan() && ok(); }); await E.espera(0); }
  E.z.querySelector(".guia2")?.remove(); E.di(t.fin); E.pose("td"); await E.espera(1500); E.z.className = "z"; E.z.innerHTML = ""; return { pillada: 1, w: antes ? 0 : 1 };
}
