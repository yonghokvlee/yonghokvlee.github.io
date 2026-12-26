// Cham cham cham contra el mono: adivina para qué lado vas a deslizar, solo con lo que ya hiciste. Gana quien llegue a cuatro.
import { patas } from "./cara.js"; import * as Son from "./sfx.js"; import { adivina, mania } from "./mente.js"; import { azar } from "./escena.js";
const META = 4;
const MANO = `<svg class="m" viewBox="0 0 120 230" aria-hidden="true"><path fill="#16181A" opacity=".2" d="M44 5l20-2 5 74 26 9 8 24-12 48v80H34v-80l-24-32-2-26 18-14 14 6z" transform="translate(5 6)"/><path fill="#B9784F" d="M46 6l17-3 5 72 28 10 7 24-11 46-46 3-25-32-2-26 17-14 14 6z"/><path fill="#9C5F3B" d="M68 75l28 10 7 24-24-9zM19 100l17-14 14 6 1 26-14 6zM66 98l4 1-4 24-4-1zM82 102l4 1-4 20-4-1zM94 108l4 1-4 16-4-1z"/><path fill="#F3D9C4" d="M49 9l11-2 1 14-11 1z"/><path fill="#fff" d="M32 150l72-4 3 16-77 4z"/><path fill="#F6C445" d="M30 164l77-4 8 76H22z"/><path fill="#E5437A" d="M28 178l80-4 1 10-82 4z"/></svg>`;
export const flecha = c => `<svg class="fl ${c}" viewBox="0 0 52 52" aria-hidden="true"><path d="${c === "i" ? "M4 26L26 4H42L20 26 42 48H26Z" : "M48 26L26 4H10L32 26 10 48H26Z"}"/></svg>`;
export async function cham(E, t, G) {
  const puntos = () => `<div class="marca"><span>${t.vos}</span>${Array.from({ length: META }, (_, i) => `<i class="a${i < si ? " on" : ""}"></i>`).join("")}<b></b>${Array.from({ length: META }, (_, i) => `<i class="b${i >= META - no ? " on" : ""}"></i>`).join("")}<span>${t.yo}</span></div>`;
  let si = 0, no = 0; const h = [];
  E.ab.innerHTML = ""; E.z.className = "z mesa"; E.z.innerHTML = `${puntos()}<div class="mano">${patas(8)}${flecha("i")}${MANO}${flecha("d")}</div>`; const m = E.z.querySelector(".m");
  let responde = null, x0 = null; const pone = x => m.style.setProperty("--x", x), suelta = d => { if (responde) { const f = responde; responde = null; f(d); } };
  E.a.onpointerdown = e => { const fl = e.target.closest(".fl"); if (fl && responde) return suelta(fl.classList.contains("d") ? 1 : -1); if (responde && m.isConnected && !e.target.closest("button")) x0 = e.clientX; };
  E.a.onpointermove = e => { if (x0 === null) return; const x = Math.max(-95, Math.min(95, e.clientX - x0)); pone(x); if (Math.abs(x) > 50) { x0 = null; suelta(x > 0 ? 1 : -1); } };
  E.a.onpointerup = E.a.onpointercancel = () => { if (x0 !== null) { x0 = null; pone(0); } };
  E.di(t.regla); await E.espera(2600);
  while (si < META && no < META) {
    // Decide antes de que la persona mueva la mano, y voltea al lado contrario.
    const plan = -adivina(G.h); E.pose(""); E.gira(0); pone(0); let d = null; E.a.dataset.plan = plan;
    for (let i = 0; i < 3; i++) { E.di(t.cham.slice(0, i + 1).join(", ")); Son.tambor(i === 2); E.pose("late"); if (i < 2) await E.espera(Math.max(300, 480 - h.length * 18)); }
    const ms = h.length < 2 ? 4000 : 1700; E.z.insertAdjacentHTML("beforeend", `<i class="reloj" style="animation-duration:${ms}ms"></i>`);
    d = await Promise.race([new Promise(r => { responde = r; }), E.espera(E.lento ? 9e5 : ms).then(() => null)]); responde = null; x0 = null; E.z.querySelector(".reloj")?.remove(); E.a.dataset.plan = "";
    if (d === null) { no++; E.pose("pillo rie"); Son.burla(); E.di(t.tarde); }
    else {
      const g = plan === d ? 1 : 0, u = h.at(-1), n = { d, g }; h.push(n); G.h.push(n); G.h = G.h.slice(-60); pone(d * 95); Son.aire(); E.gira(plan); await E.espera(170);
      if (g) { si++; await E.golpe(); E.di(azar(t.ay)); } else { no++; E.pose("pillo rie"); Son.burla(); E.di(u && u.d === d ? u.g ? t.mismo : t.otra : u && !u.g ? t.cambio : azar(t.libra)); }
    }
    E.z.querySelector(".marca").outerHTML = puntos(); await E.espera(950);
  }
  E.a.onpointerdown = E.a.onpointermove = E.a.onpointerup = E.a.onpointercancel = null; E.gira(0); E.z.className = "z"; E.z.innerHTML = "";
  const k = mania(h); E.di((si > no ? t.gana : t.pierde)); E.pose(si > no ? "asusta" : "pillo"); if (t.h[k.k]) E.z.innerHTML = `<p class="dato">${t.h[k.k].replace("{a}", k.a).replace("{b}", k.b)}</p>`;
  if (t.h[k.k]) G.yo = [{ i: 8, h: k.k, a: k.a, b: k.b }, ...G.yo.filter(y => y.h !== k.k)];
  return si > no;
}
