// La noche: la persona deja su martillo con un animal, ve unos ojos en la oscuridad y apunta de quién sospecha.
// A la mañana siguiente falta el martillo y hay que descubrir a quien se lo llevó. Quien roba sale de los animales a los que ya les ganó.
import { cara, PUESTO, COSA } from "./cara.js"; import * as Son from "./sfx.js"; import { A, $, azar, revuelve, FUERA, COL, MAZO, vista, escena, fondo, vib } from "./escena.js"; import TN from "./txt-noche.js";
const de = s => s.replace(/\bde el /g, "del "), may = s => s[0].toUpperCase() + s.slice(1), quieto = i => `<i class="k" style="background:${COL[i][0]}">${cara(i)}</i>`;
// Ojos que se parecen a oscuras: siempre hay al menos dos con los que se puede dudar.
const OJOS = [[2, 4, 5, 7, 9], [0, 1, 6, 10, 11], [3, 8, 1]];
export function laNoche({ G, guarda, T, lang, hoy, pon, arriba, abiertos, casa, salta }) {
  const L = () => TN[lang()], an = i => T().animales[i], solo = i => an(i).replace(/^(el|la|the) /, ""), frase = (s, v) => may(de(pon(s, v))), viste = () => { for (const k in PUESTO) delete PUESTO[k]; if (G.puesto) PUESTO[G.puesto.i] = G.puesto.c; };
  // Quién roba y con quiénes se le confunde. Nadie roba dos veces seguidas: quien anda castigado hoy solo despista, y la noche después puede vengarse. La quinta de cada seis noches roba el mismo guardia.
  const trama = (g, su) => { const n = (G.casos ?? 0) < 1 ? 3 : 4, ult = G.ladrones ?? [], p = G.puesto?.i, v = G.rencor?.i, frescos = revuelve(G.gan.filter(i => i !== g && !ult.includes(i))), r = (G.casos ?? 0) % 6 === 4 ? g : v !== undefined && frescos.includes(v) && Math.random() < .5 ? v : frescos[0] ?? G.gan.find(i => i !== g && i !== p) ?? g, l = [...new Set([r, ...(p !== undefined && p !== g ? [p] : []), ...revuelve(G.gan.filter(i => i !== g)), ...abiertos().filter(i => i !== g)])].slice(0, n), par = OJOS.find(x => x.includes(r)), otro = l.some(i => i !== r && par.includes(i)) ? undefined : azar(abiertos().filter(i => i !== g && i !== r && i !== p && par.includes(i))); if (otro !== undefined) l[l.length - 1] = otro; return { dia: hoy(), g, l: r, sos: revuelve(l), su }; };
  const lista = () => G.gan.length > 2 && G.noche?.dia !== hoy(), toca = () => { if (G.robo === hoy() || G.gan.length < 3) return false; if (!G.noche && G.dias.length > 1) { G.noche = { ...trama(G.gan.at(-1)), dia: "" }; guarda(); } return !!G.noche && G.noche.dia !== hoy(); };
  async function noche() {
    const c = revuelve(G.gan).slice(0, 3), t = L(); A.dataset.i = "n"; vista(`${fondo(8)}${arriba()}<div class="boca" id="b">${t.pide}</div><div class="guardias">${c.map(i => `<button data-g="${i}" style="background:${COL[i][0]}">${cara(i)}<span><b>${may(solo(i))}</b>${t.guarda[i][0]}</span></button>`).join("")}</div>`, 8);
    try {
      const g = +(await espera1(".guardias", "[data-g]")).dataset.g, E = escena(g, arriba()), m = trama(g); E.a.classList.add("quieta"); E.z.className = "z tela"; E.z.innerHTML = `<div class="reposa">${MAZO}</div>`; E.di(t.trato); await E.espera(1700); E.pose("duerme"); await E.espera(600);
      E.a.insertAdjacentHTML("beforeend", `<div class="noche ojosn"><p></p></div>`); const n = $(".ojosn"); n.style.setProperty("--x", `${azar([4, 22, 40])}%`); Son.aire(); await E.espera(1100); n.firstChild.textContent = t.ojos; n.insertAdjacentHTML("beforeend", cara(m.l)); Son.tambor(); await E.espera(1500); n.querySelector(".cara").style.setProperty("--mx", 1); await E.espera(900); n.querySelector(".cara").remove(); Son.papel(); await E.espera(700);
      n.className = "noche ojosn elige"; n.firstChild.textContent = t.quien; n.insertAdjacentHTML("beforeend", `<div class="fila">${m.sos.map(i => `<button data-g="${i}">${quieto(i)}<em>${solo(i)}</em></button>`).join("")}</div>`); m.su = +(await E.toca(n, "[data-g]")).dataset.g;
      G.noche = m; guarda(); n.querySelector(".fila").remove(); n.firstChild.textContent = frase(t.anota, { s: an(m.su) }); n.insertAdjacentHTML("beforeend", `<button class="seg">${t.chao}</button>`); if (salta) n.insertAdjacentHTML("beforeend", `<button class="tex salta">${t.salta}</button>`); const x = await E.toca(n, ".seg,.salta"); x.matches(".salta") ? salta() : casa();
    } catch (e) { if (e !== FUERA) throw e; }
  }
  const espera1 = (caja, sel) => new Promise(r => $(caja).addEventListener("click", e => { const x = e.target.closest(sel); if (x) { Son.papel(); vib(12); r(x); } }));
  /* La mañana: el guardia pone su excusa, y entre los sospechosos hay una sola prueba, distinta cada día. */
  async function manana() {
    const m = G.noche, t = L(), nc = G.casos ?? 0, tipo = m.l === m.g ? 0 : [1, 2, 3, 4, 0, 0][nc % 6], suena = (i, x) => i === G.puesto?.i ? t.conesto : x; A.dataset.i = "n"; let E = escena(m.g, arriba()); if (new URLSearchParams(location.search).has("prueba")) window.__caso = { ...m, tipo };
    try {
      E.pose("asusta"); E.z.className = "z tela"; E.z.innerHTML = `<div class="reposa vacia">${MAZO}</div>`; E.di(t.dia[nc % 4]); await E.espera(2000); E.z.className = "z"; E.z.innerHTML = m.dia ? `<div class="papel dicho"><small>${t.anoche}</small><p>${t.guarda[m.g][0]}</p></div>` : `<div class="papel dicho"><p>${t.solo}</p></div>`; E.di(""); await E.espera(1900); E.pose("td"); E.di(t.guarda[m.g][1]); await E.botones([t.yquien]);
      const [dice, prueba] = azar(t.delata), otros = revuelve(t.otros), fila = tipo === 2 || m.sos.length === 3; const pareja = m.sos.filter(i => i !== m.l), coarta = i => i === pareja[0] ? pareja[1] : i === pareja[1] || i === m.l ? pareja[0] : -1; let di = t.guia[tipo], lib = true, mal = 0;
      E = escena(m.g, arriba()); E.a.classList.add("quieta"); $("#e").className = `esc linea${fila ? " una" : ""}`; $("#e").innerHTML = m.sos.map(i => `<button data-g="${i}" aria-label="${an(i)}">${quieto(i)}<em>${solo(i)}</em></button>`).join(""); E.z.innerHTML = `<div class="papel guia2"><p>${tipo === 1 ? `<b>${t.falta}</b> ` : ""}${di}</p></div>`;
      const bs = [...$("#e").children], bl = bs.find(b => +b.dataset.g === m.l), pose = (b, c) => b.querySelector(".cara").setAttribute("class", `cara ${c}`), habla = async () => {
        for (let k = 0; lib; k++) {
          const b = bs[k % bs.length]; if (b.disabled) { if (bs.every(x => x.disabled)) return; continue; } const suyo = b === bl;
          if (tipo !== 2) { bs.forEach(x => x.classList.toggle("dice", x === b)); const c = tipo === 4 ? coarta(+b.dataset.g) : -1; E.di(c >= 0 ? pon(t.con, { x: an(c) }) : suyo && tipo === 1 ? dice : suyo ? otros[0] : suena(+b.dataset.g, otros[1 + bs.indexOf(b)])); pose(b, suyo && tipo === 3 ? "asusta" : "late"); }
          if (!suyo && tipo === 0) { await E.espera(450); if (!lib) return; bl.classList.add("asoma"); await E.espera(1050); bl.classList.remove("asoma"); await E.espera(500); }
          else if (!suyo && tipo === 3) { await E.espera(350); if (!lib) return; pose(bl, "pillo"); await E.espera(500); if (!lib) return; pose(bl, "duerme"); await E.espera(1100); if (lib) pose(bl, ""); } else await E.espera(tipo === 4 ? 2700 : 2100);
          if (lib) pose(b, "");
        }
      };
      let quita = () => {}; if (tipo === 2) E.z.className = "z claro", quita = oscuro(E, bl, (l => l[l.length - 1])(bs.filter(b => b !== bl).sort((x, y) => Math.abs(bs.indexOf(x) - bs.indexOf(bl)) - Math.abs(bs.indexOf(y) - bs.indexOf(bl))))); else habla().catch(e => { if (e !== FUERA) throw e; });
      for (;;) { const b = await E.toca($("#e"), "button"); if (b === bl) break; mal++; b.disabled = true; pose(b, "asusta"); Son.burla(); E.di(azar(t.no)); }
      lib = false; quita(); bs.forEach(b => b.classList.remove("dice")); if (tipo === 1 || tipo === 4) { E.di(tipo === 1 ? prueba : frase(t.cruza, { a: an(pareja[0]), b: an(pareja[1]) })); pose(bl, "asusta"); await E.espera(2300); }
      E = escena(m.l, arriba()); E.pose("asusta"); E.di(t.si[mal ? 0 : 1 + nc % 3]); await E.espera(700); await E.golpe(); await E.espera(900); E.pose("td"); E.z.innerHTML = `<div class="papel dicho"><p>${m.l === m.g ? t.yo : G.rencor?.i === m.l ? frase(t.poreso, { c: t.cosas[G.rencor.c] }) : t.porque[(G.casos ?? 0) % 3]}</p></div>`; await E.espera(2400);
      if (m.su !== undefined) { E.di(m.su === m.l ? t.atino : frase(t.falso, { s: an(m.su) })); E.pose(m.su === m.l ? "asusta" : "pillo rie"); await E.espera(2300); }
      const op = revuelve([0, 1, 2, 3, 4, 5].filter(c => c !== G.puesto?.c)).slice(0, 3); E.di(frase(t.castigo, { x: an(m.l) })); E.z.className = "z tela"; E.z.innerHTML = `<div class="ropero">${op.map(c => `<button data-c="${c}" aria-label="${t.cosas[c]}"><svg viewBox="-70 -120 140 190"><g transform="${AJUSTE[c]}">${COSA[c]}</g></svg></button>`).join("")}</div>`; const c = +(await E.toca(E.z, "[data-c]")).dataset.c;
      G.rencor = G.puesto; G.ladrones = [m.l, ...(G.ladrones ?? [])].slice(0, 2); G.puesto = { i: m.l, c }; G.casos = (G.casos ?? 0) + 1; G.robo = hoy(); G.noche = null; guarda(); viste(); E.z.className = "z"; E.z.innerHTML = ""; $("#e .cara").outerHTML = cara(m.l, "asusta"); Son.triunfo(true); vib([30, 40, 60]); E.di(t.puesto[(G.casos - 1) % 3]); await E.espera(700); E.pose("td"); await E.botones([t.listo]); casa();
    } catch (e) { if (e !== FUERA) throw e; }
  }
  // A oscuras: el dedo es la linterna y las huellas pasan primero por alguien que no fue y siguen hasta quien se llevó el martillo.
  function oscuro(E, bl, paso) {
    const o = document.createElement("div"); o.className = "linterna"; const r0 = A.getBoundingClientRect(), pie = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2 - r0.left, r.bottom - r0.top + 12]; }, mesa = [r0.width / 2, E.z.getBoundingClientRect().top - r0.top - 24];
    const tramo = ([x0, y0], [x1, y1], panza, n) => Array.from({ length: n }, (_, k) => { const q = k / (n - 1), dx = x1 - x0, dy = y1 - y0, w = Math.sin(q * Math.PI) * panza, g = Math.atan2(dy + (panza && !dy ? Math.cos(q * Math.PI) * Math.PI * panza : 0), dx) + Math.PI / 2, s = k % 2 ? 8 : -8; return `<i class="huella" style="left:${x0 + dx * q + Math.cos(g) * s}px;top:${y0 + dy * q + w + Math.sin(g) * s}px;transform:rotate(${g}rad)"></i>`; }).join(""), a = pie(paso), z = pie(bl), sale = [a[0] + Math.sign(z[0] - a[0]) * 26, a[1]];
    A.insertAdjacentHTML("beforeend", `<div class="huellas">${tramo(mesa, a, 0, 6)}${tramo(sale, z, 52, Math.max(5, Math.round(Math.abs(z[0] - a[0]) / 26)))}</div>`); A.append(o); const mueve = e => { const r = A.getBoundingClientRect(); o.style.setProperty("--x", `${e.clientX - r.left}px`); o.style.setProperty("--y", `${e.clientY - r.top - (e.pointerType === "touch" ? 34 : 0)}px`); }; let x, y;
    A.onpointerdown = e => { x = e.clientX; y = e.clientY; mueve(e); }; A.onpointermove = mueve; const tapa = e => { if (Math.hypot(e.clientX - x, e.clientY - y) > 12) e.stopPropagation(); }; A.addEventListener("click", tapa, true);
    return () => { A.removeEventListener("click", tapa, true); o.remove(); A.onpointerdown = A.onpointermove = null; };
  }
  viste(); return { noche, manana, lista, toca, estado: () => G.noche ? frase(L().cuida, { g: an(G.noche.g), s: an(G.noche.su) }) : "", L };
}
// Para que cada cosa quepa entera en su botón.
const AJUSTE = ["translate(0 60) scale(1.15)", "translate(0 55)", "translate(-54 20)", "translate(0 -72) scale(1.02)", "translate(0 65)", "translate(0 -20) scale(.96)"];
