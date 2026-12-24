// Pantalla del teatro. Recibe lo que necesita de app.js y devuelve sus vistas y acciones.
import * as E from "./escenas.js"; import { UNIDADES, VOZ } from "./datos.js"; import { anota } from "./motor.js";
const f = t => "f:" + t, espera = ms => new Promise(r => setTimeout(r, ms));
export function teatro({ S, t, hoy, dib, iconos, di, calla, ruido, vibra, guarda, pinta, ir }) {
  let desde = Date.now(), descanso = false; // a los 20 minutos, una sola vez, dice que ya leyó bastante
  let F = null; // la función en curso: pista, lo elegido (q, a, d), qué hueco toca y el resultado
  const deEmoji = t => /\p{Extended_Pictographic}/u.test(t), palabra = x => UNIDADES.flatMap(u => u.palabras).find(p => p.t === x);
  const nueva = () => { F = { p: E.pista(S(), hoy()), hueco: "q", vez: 0, r: null }; };
  const conDibujo = x => x.replace(/\p{Extended_Pictographic}\ufe0f?/gu, e => dib(e, "rebus"));
  const cartel = () => F.r ? `<p class="final ${F.r.nuevo ? "nuevo" : ""}" lang="es">${F.r.secreto && F.acto === "fin" ? F.r.secreto.fin : F.r.t}</p>` : `<button class="pista" data-a="tpista" lang="es" aria-label="${t("conoce")}"><span>${conDibujo(F.p.pista)}</span>${iconos.OIR}</button>`;
  const publico = () => { const l = E.quienes(S()).slice(-7); return `<div class="publico" aria-hidden="true">${l.map(x => dib(palabra(x.t).e)).join("")}</div>`; };
  const EF = r => { if (!r?.efecto || F.acto !== "fin") return ""; const { e, ef } = r.efecto, x = e || r.q.e; return ef === "sale" ? dib(x, "sale") : ef === "muchos" ? `<span class="muchos">${Array.from({ length: 7 }, (_, i) => dib(x, "n" + i)).join("")}</span>` : ""; };
  const actores = () => { const q = F.q && palabra(F.q).e, d = F.d && palabra(F.d).e, r = F.r, cambia = r && F.acto === "fin" && r.efecto?.ef === "cambia"; return `<div class="escena ${r ? `${r.d.m} ${F.acto ? "ya" : ""} ${r.a && F.acto ? "v-" + r.a.m : ""} ${F.acto === "fin" && r.efecto ? "e-" + r.efecto.ef : ""}` : ""}">${d ? dib(d, "donde") : ""}${q ? dib(cambia ? r.efecto.e : q, "quien") : ""}${EF(r)}</div>`; };
  const linea = () => { const s = S(), hueco = (k, v) => `<button class="hueco ${v ? "si" : ""} ${F.hueco === k && !F.r ? "aqui" : ""}" data-a="thueco:${k}" ${F.r ? "disabled" : ""}>${v ? (E.lee(s, v) || k === "a" ? v : dib(palabra(v).e, "rebus")) : ""}</button>`; return `<div class="armado" lang="es">${hueco("q", F.q)}${F.p.a || F.a ? hueco("a", F.a) : ""}<i>en</i>${hueco("d", F.d)}</div>`; };
  const tarjetas = () => { const s = S(); if (F.hueco === "a") return `<div class="mazo" lang="es">${E.verbos(s).slice(-6).map(a => `<button class="carta" data-a="tpon:${a.t}">${a.t}</button>`).join("")}</div>`;
    return `<div class="mazo" lang="es">${E.mazo(s, F.hueco, F.p, F.vez).map(x => `<button class="carta" data-a="tpon:${x}">${E.lee(s, x) ? x : dib(palabra(x).e)}</button>`).join("")}</div><div class="fila centro"><button class="enlace" data-a="totras">${t("otras")}</button>${E.verbos(s).length > 1 && F.q ? `<button class="enlace" data-a="thueco:a">${t("verbo")}</button>` : ""}</div>`; };
  const V = {
    teatro: () => { if (!F) nueva(); const s = S(), ab = E.abiertos(s).length, ha = (s.sec || []).length;
      return `<main class="teatro ${F.r ? "abierto" : ""}"><header><button class="icono" data-a="recreo" aria-label="${t("volver")}">${iconos.ATRAS}</button><button class="cuenta" data-a="album">${iconos.ESTRELLA}<b>${ha}</b>/${ab}<span>${t("secretos")}</span></button></header>
      <div class="cartel">${cartel()}</div><section class="tablas"><i class="telon izq"></i><i class="telon der"></i>${F.q || F.d ? "" : `<b class="duda">?</b>`}${actores()}${publico()}</section>
      ${F.descansa && !F.r ? `<p class="lema centro">${t("descanso")}</p>` : ""}${linea()}${F.acto === "fin" ? `<div class="pie">${F.r.nuevo ? `<p class="hallo">${iconos.ESTRELLA}${t("hallo")}</p>` : ""}<button class="gran" data-a="tnueva">${t("otroRenglon")}${iconos.FLECHA}</button><button class="enlace" data-a="tcambia">${t("cambiar")}</button></div>` : F.r ? `<div class="pie"></div>` : tarjetas()}</main>`; },
    album: () => { const s = S(), h = E.hallados(s), u = Math.min(s.u, UNIDADES.length - 1);
      return `<main class="album"><header><button class="icono" data-a="teatro" aria-label="${t("volver")}">${iconos.ATRAS}</button><h1>${t("secretos")}</h1></header>${UNIDADES.map((U, i) => i > u + 1 ? "" : `<section class="${i > u ? "luego" : ""}"><h2 lang="es"><b>${U.muestra}</b></h2><div class="sellos" lang="es">${E.SECRETOS.filter(x => x.u === i).map(x => h.has(x.id) ? `<button class="sello" data-a="trepite:${x.id}"><span class="par">${dib(palabra(x.q).e)}${dib(palabra(x.d).e)}</span><span>${x.fin}</span></button>` : i > u ? `<span class="sello falta"><span class="par">?</span></span>` : `<button class="sello falta" data-a="tbusca:${x.id}"><span class="par">?</span><span>${conDibujo(x.pista)}</span></button>`).join("")}</div>${i > u ? `<p class="lema">${t("conLetra")}</p>` : ""}</section>`).reverse().join("")}</main>`; }
  };
  async function abre() { // sube el telón, pasa la escena y, si había algo escondido, sale
    const s = S(), g = F, vive = () => F === g && g.r; g.r = E.funcion(s, g.p, g.q, g.d, g.a); const r = g.r;
    anota(s, { tipo: "haz", id: "h:" + g.q + " " + g.d, q: r.q, d: r.d, dib: !E.lee(s, g.d) }, true, hoy(), g.ayuda || !r.cumple); if (s.esc.at(-1) === s.esc.at(-2)) s.esc.pop(); guarda(); pinta();
    await di(300, "w:" + g.q, ...(g.a ? ["w:" + g.a] : []), "w:" + g.d); if (!vive()) return; g.acto = "ya"; pinta(); vibra(); ruido(r.d.m); await espera(g.a ? 2300 : 1700); if (!vive()) return;
    g.acto = "fin"; pinta(); if (r.efecto) ruido("sorpresa"); if (r.nuevo) vibra(true); if (r.secreto) await di(250, f(r.secreto.fin));
  }
  const A = {
    teatro: () => { nueva(); ir("teatro"); if (!S().visto) { S().visto = 1; guarda(); di(f(VOZ.teatro)); } }, album: () => { ir("album"); },
    tpista: () => { if (!F || F.r) return; F.ayuda = true; const p = F.p; deEmoji(p.pista) || !p.secreto ? di("w:" + p.q, ...(p.a ? ["w:" + p.a] : []), "w:" + p.d) : di(f(p.pista)); },
    tpon: x => { if (!F || F.r) return; F[F.hueco] = x; ruido("pop"); F.hueco = !F.q ? "q" : F.p.a && !F.a ? "a" : "d"; F.vez = 0; if (F.q && F.d && (!F.p.a || F.a)) return abre(); pinta(); di("w:" + x); },
    thueco: k => { if (!F || F.r) return; F.hueco = k; pinta(); }, totras: () => { F.vez++; pinta(); },
    // si hizo otra cosa, la pista espera un turno más y luego cambia: nunca es obligación
    tnueva: () => { calla(); const { p, r } = F; if (!r?.cumple) { p.veces = (p.veces || 0) + 1; if (p.veces > 1) S().salta = (S().salta || 0) + 1; } nueva(); if (!r?.cumple && p.veces < 2) F.p = p; if (!descanso && Date.now() - desde > 20 * 6e4) descanso = F.descansa = true; pinta(); scrollTo(0, 0); },
    tcambia: () => { calla(); const { p, q, a } = F; F = { p, q, a, hueco: "d", vez: 0, r: null }; pinta(); },
    tbusca: id => { nueva(); F.p = { ...E.SECRETOS.find(x => x.id === id), secreto: true }; ir("teatro"); },
    trepite: id => { const x = E.SECRETOS.find(x => x.id === id); nueva(); Object.assign(F, { q: x.q, d: x.d }); ir("teatro"); abre(); }
  };
  return { V, A, get F() { return F; } };
}
