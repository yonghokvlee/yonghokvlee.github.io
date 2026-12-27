// Copia de los moldes y medidas en un archivo que la persona guarda donde quiera. Al abrirla se revisa todo: el archivo pudo pasar por otras manos.
import { PRENDAS, TALLAS, RANGO, medidasIniciales } from './moldes.js';
const num = Number.isFinite, objeto = x => !!x && typeof x === 'object' && !Array.isArray(x);
const punto = z => Array.isArray(z) && z.length === 2 && z.every(num), foto = s => typeof s === 'string' && s.length < 400000 && /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(s) ? s : undefined;
const enteros = a => Array.isArray(a) ? a.filter(z => Number.isInteger(z) && z >= 0 && z < 40) : undefined;

// Un molde guardado, solo con los campos conocidos y con valores que la app puede dibujar; null si no se entiende
export function sano(x) {
  const p = objeto(x) && Object.hasOwn(PRENDAS, x.prenda) && PRENDAS[x.prenda]; if (!p || !p.tipos.includes(x.tipo) || !/^[\w-]{1,40}$/.test(x.id) || !objeto(x.m)) return null;
  const v = x.tipo === 'nino' ? (num(x.v) && x.v >= 60 && x.v <= 180 ? x.v : 110) : TALLAS.includes(x.v) ? x.v : 'M', o = Object.fromEntries(Object.entries(p.opciones).map(([k, a]) => [k, a.includes(x.o?.[k]) ? x.o[k] : a.includes('normal') ? 'normal' : a[0]]));
  const base = medidasIniciales(x.prenda, x.tipo, v, o), bien = k => num(x.m[k]) && x.m[k] >= RANGO[k][0] && x.m[k] <= RANGO[k][1], m = Object.fromEntries(Object.keys(base).map(k => [k, bien(k) ? x.m[k] : base[k]]));
  const r = { id: x.id, prenda: x.prenda, tipo: x.tipo, v, o, m, medidas: (Array.isArray(x.medidas) ? x.medidas : []).filter(k => k in m && bien(k)), nombre: typeof x.nombre === 'string' ? x.nombre.trim().slice(0, 120) : '', fecha: num(x.fecha) ? Math.min(x.fecha, Date.now()) : Date.now() };
  if (objeto(x.fm)) r.fm = Object.fromEntries(Object.entries(x.fm).filter(([k, z]) => k in m && num(z)));
  if (objeto(x.otras)) { const f = Object.fromEntries(Object.entries(x.otras).filter(([k, z]) => Object.hasOwn(RANGO, k) && punto(z) && z[0] >= RANGO[k][0] && z[0] <= RANGO[k][1])); if (Object.keys(f).length) r.otras = f; }
  if (objeto(x.tela) && /^\w{1,20}$/.test(x.tela.d) && Number.isInteger(x.tela.c) && x.tela.c >= 0 && x.tela.c < 7) r.tela = { d: x.tela.d, c: x.tela.c };
  if (foto(x.foto)) r.foto = x.foto; if (foto(x.fotoFin)) r.fotoFin = x.fotoFin; if (enteros(x.hechos)) r.hechos = enteros(x.hechos); if (num(x.hecha)) r.hecha = x.hecha;
  if (objeto(x.aj) && Object.values(x.aj).every(q => objeto(q) && Object.values(q).every(punto))) r.aj = Object.fromEntries(Object.entries(x.aj).filter(([k]) => /^\w{1,40}$/.test(k)));
  if (Array.isArray(x.cortes) && x.cortes.every(c => /^\w{1,40}$/.test(c?.id) && punto(c.a) && punto(c.b))) r.cortes = x.cortes.map(({ id, a, b }) => ({ id, a, b }));
  if (num(x.mod)) r.mod = Math.min(x.mod, Date.now());
  if (objeto(x.fit)) { const f = Object.fromEntries(Object.entries(x.fit).filter(([k, z]) => k in m && num(z) && z && Math.abs(z) <= 20)); if (Object.keys(f).length) r.fit = f; }
  if (punto(x.enc) && x.enc.every(z => z >= 0 && z <= 15) && x.enc.some(Boolean)) r.enc = [...x.enc];
  return r;
}
export const escribirCopia = (moldes, aj) => new TextEncoder().encode(JSON.stringify({ app: 'Molde Cabal', copia: 1, fecha: new Date().toISOString().slice(0, 10), aj, moldes: moldes.map(({ antes: _, tz: _z, ...x }) => x) }));
// Junta la copia con lo que ya hay: lo que falta se agrega y, si un molde está en los dos lados, queda el más nuevo
export function juntarCopia(texto, aqui) {
  let d; try { d = JSON.parse(texto); } catch { return null; } if (!objeto(d) || d.app !== 'Molde Cabal' || !Array.isArray(d.moldes)) return null;
  const mapa = new Map(aqui.map(x => [x.id, x])), clave = x => JSON.stringify([x.v, (x.medidas || []).map(k => [k, x.m[k]]).sort(), x.o, x.aj || null, x.cortes || null, x.fit || null, x.enc || null]); let n = 0;
  for (const y of d.moldes.slice(0, 2000)) { const x = sano(y), ya = x && mapa.get(x.id); if (x && (!ya || (ya.mod || ya.fecha || 0) < (x.mod || x.fecha))) { mapa.set(x.id, x); n++; }
    else if (x && clave(x) !== clave(ya)) { const id = `${x.id.slice(0, 28)}-${(x.mod || x.fecha).toString(36)}`; if (!mapa.has(id)) { const f = new Date(x.mod || x.fecha).toISOString().slice(0, 10); mapa.set(id, { ...x, id, nombre: x.nombre ? `${x.nombre.slice(0, 107)} (${f})` : '' }); n++; } } } // si aquí ya se cambió, el de la copia vuelve aparte: no se pierde ninguno de los dos
  return { moldes: [...mapa.values()].sort((a, b) => (b.fecha || 0) - (a.fecha || 0)), n, total: d.moldes.length, aj: objeto(d.aj) ? d.aj : null };
}
