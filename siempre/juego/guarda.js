// La bolsa a medias: se guarda sola para que una llamada, el botón de casa o cerrar la app no borren lo que ya se metió.
const K = { fiesta: 'cabe.bolsa', hoy: 'cabe.bolsahoy', otra: 'cabe.bolsaotra' };
export const VERSION = 1;
const red = v => Math.round(v * 1000) / 1000;
const una = c => [
  c.k,
  red(c.x),
  red(c.y),
  red(Math.atan2(c.M[2], c.M[0])),
  red(c.chico || 1),
  (c.extra ? 1 : 0) | (c.ya ? 2 : 0) | (c.mal ? 4 : 0),
  red(c.ap || 0),
  c.ps.flatMap(p => [Math.round(p.x * 10), Math.round(p.y * 10)]),
  c.S.map(red),
];
// Lo que hace falta para volver a armar la misma bolsa. null si no hay nada que valga la pena guardar.
export function retrato(g, llevada, reto) {
  if (!g || (g.fase !== 'mete' && g.fase !== 'cupo')) return null;
  const s = { v: VERSION, n: g.n, d: reto?.d, i: reto?.i, jefe: g.jefe, come: g.come, l: [...g.l], cs: g.w.cs.map(una), cinta: [] };
  for (const c of g.cinta) s.cinta.push([c.k, c.lugar, c.extra ? 1 : 0]);
  if (llevada && !g.cinta.includes(llevada)) s.cinta.push([llevada.k, 0, llevada.extra ? 1 : 0]);
  for (const o of g.ti?.vuela || []) s.cinta.push([o.c.k, o.c.lugar, o.c.extra ? 1 : 0]);
  if (g.cu) s.cu = [...(g.cu.cae ? [g.cu.cae.k] : []), ...g.cu.l];
  if (g.cn) s.cn = [...g.cn.cae.map(o => o.k), ...g.cn.l];
  if (g.cielo) s.ci = [...g.cielo.cae.map(o => o.k), ...g.cielo.l];
  if (g.co) s.co = g.co.k;
  if (g.gatos?.length) s.gatos = g.gatos.map(o => [o.c.k, o.colado ? 1 : 0]);
  if (g.gi?.a) s.gi = red(g.gi.a);
  if (g.debil != null) s.debil = g.debil;
  if (g.sa) s.sa = [g.sa.n, red(g.sa.gasta)];
  if (g.pi) s.pi = [g.pi.seca ? 1 : 0, red(g.w.agua), g.pi.hoyos.map(h => [red(h.x), red(h.y)])];
  s.pared = g.w.pared.map(l => [...l].map(red));
  s.rasga = g.rasga.map(r => [r.s, r.y]);
  for (const k of ['total', 'tirado', 'extra', 'dados', 'roto', 'porque', 'perdio', 'fuera', 'fase', 'pagado', 'solo', 'pide', 'toco', 'sucio', 'viajo', 'colado', 'volvio', 'entero', 'perdidas', 'ata', 'emp', 'informo'])
    if (g[k]) s[k] = g[k]; // prettier-ignore
  return s;
}
// 1: la de hoy. 2: una que se repite desde la foto, para no borrar la que iba a medias.
const cual = hoy => (hoy === 2 ? K.otra : hoy ? K.hoy : K.fiesta);
export const guardar = (s, hoy) => {
  try {
    s ? localStorage.setItem(cual(hoy), JSON.stringify(s)) : localStorage.removeItem(cual(hoy));
  } catch {}
};
// Una bolsa de un día que ya pasó y que solo faltaba cerrar.
export function deAyer(hoy) {
  try {
    const s = JSON.parse(localStorage.getItem(K.hoy));
    if (!(s?.d < hoy)) return null;
    olvidar(1);
    return s.fase === 'cupo' && Array.isArray(s.cs) && s.cs.length ? s : null;
  } catch {}
  return null;
}
export const olvidar = hoy => guardar(null, hoy);
// Solo sirve si es de la misma bolsa y el juego todavía conoce todo lo que lleva.
export function leer(hoy, vale) {
  try {
    const s = JSON.parse(localStorage.getItem(cual(hoy)));
    if (s?.v === VERSION && Array.isArray(s.cs) && Array.isArray(s.l) && Array.isArray(s.cinta) && vale(s)) return s;
  } catch {}
  return null;
}
