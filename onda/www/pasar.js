// Guarda y recupera los datos con un código de texto, para cambiar de teléfono sin cuenta ni servidor.
const CAMPOS = ["b", "zona", "nom", "lang", "gente", "album", "sabe", "racha", "primero", "hecho", "yut", "mudo", "carta"];
const suma = s => { let x = 7; for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) % 46656; return x.toString(36).padStart(3, "0"); };
export function empacar(D) {
  const s = JSON.stringify(Object.fromEntries(CAMPOS.filter(k => D[k] !== undefined).map(k => [k, D[k]]))), c = btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return "ONDA1." + c + "." + suma(c);
}
const ent = (x, a, z) => Number.isInteger(x) && x >= a && x <= z;
const fecha = b => b && ent(b.y, 1900, 2100) && ent(b.m, 1, 12) && ent(b.d, 1, 31) && new Date(Date.UTC(b.y, b.m - 1, b.d)).getUTCDate() === b.d ? { y: b.y, m: b.m, d: b.d, h: ent(b.h, 0, 23) ? b.h : null } : null;
const corto = s => typeof s === "string" ? s.slice(0, 40) : "";
// Revisa cada campo: de un código ajeno o roto nunca entra nada raro. Devuelve null si no sirve.
export function desempacar(t) {
  const m = /ONDA1\.([\w-]+)\.([0-9a-z]{3})/.exec(String(t).replace(/\s+/g, "")); if (!m || suma(m[1]) !== m[2]) return null;
  let x; try { x = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)))); } catch { return null; }
  const b = fecha(x?.b); if (!b) return null;
  let zona = "America/Guatemala"; try { new Intl.DateTimeFormat("en", { timeZone: x.zona }); if (typeof x.zona === "string") zona = x.zona; } catch {}
  const gente = (Array.isArray(x.gente) ? x.gente : []).slice(0, 200).flatMap((g, i) => { const f = fecha(g?.b), p = g?.p && ent(g.p.d, 0, 59) && ent(g.p.a, 0, 59) ? { d: g.p.d, a: g.p.a } : null; return f || p ? [{ id: i + 1, n: corto(g.n), t: /^(pareja|crush|amistad|familia|chamba)$/.test(g.t) ? g.t : "amistad", ...(f ? { b: f } : { p }) }] : []; });
  const album = {}; for (const [k, n] of Object.entries(x.album || {})) if (ent(+k, 0, 59) && ent(n, 1, 9999)) album[+k] = n;
  const hecho = {}; for (const k of Object.keys(x.hecho || {})) if (ent(+k, 2e6, 3e6)) hecho[+k] = 1;
  const r = x.racha || {};
  return { b, zona, nom: corto(x.nom), ...(/^(es|en|ko)$/.test(x.lang) ? { lang: x.lang } : {}), gente, album, hecho, sabe: [...new Set((Array.isArray(x.sabe) ? x.sabe : []).filter(i => ent(i, 0, 59)))], racha: { n: ent(r.n, 0, 99999) ? r.n : 0, ult: ent(r.ult, 0, 3e6) ? r.ult : 0, com: ent(r.com, 0, 2) ? r.com : 1 }, yut: { gan: [...new Set((Array.isArray(x.yut?.gan) ? x.yut.gan : []).filter(i => ent(i, 0, 11)))] }, soy: 1, ...(x.mudo ? { mudo: 1 } : {}), ...(ent(x.carta?.j, 2e6, 3e6) && ent(x.carta.c, 0, 21) ? { carta: { j: x.carta.j, c: x.carta.c } } : {}), ...(ent(x.primero, 2e6, 3e6) ? { primero: x.primero } : {}) };
}
