// El árbol de hoy: uno que ya se conoce, visto en espejo y con un cambio que toca según el día.
// Es un reflejo exacto, así que si el original se puede terminar, este también.
const op = (o) => { if (!o) return o; const r = { ...o }; if (r.mov) r.mov = { ...r.mov, ax: -(r.mov.ax || 0) }; if (r.alt) r.alt = [-r.alt[0], r.alt[1]]; if (r.vx) r.vx = -r.vx; return r; };

export function espejo(d) {
  const W = d.ancho, x = (v) => W - v, n = structuredClone(d);
  n.inicio = [x(d.inicio[0]), d.inicio[1]];
  if (d.resorte) n.resorte = x(d.resorte); else if (d.resorte !== null) n.resorte = x(d.inicio[0] + 130);
  if (d.troncos) n.troncos = d.troncos.map(([a, ...r]) => [x(a), ...r]);
  n.ramas = (d.ramas || []).map(([a, h, b, k, o]) => [x(b), k, x(a), h, op(o)]);
  n.frutas = (d.frutas || []).map(([t, a, h, o]) => [t, x(a), h, op(o)]);
  n.verduras = (d.verduras || []).map(([t, a, h, o]) => [t, x(a), h, op(o)]);
  n.doradas = (d.doradas || []).map(([a, h, t, o]) => [x(a), h, t, op(o)]);
  n.hongos = (d.hongos || []).map(([a, h, o]) => [x(a), h, op(o)]);
  n.bloques = (d.bloques || []).map(([a, h, w, k, o]) => [x(a + w), h, w, k, op(o)]);
  n.zonas = (d.zonas || []).map((z) => op({ ...z, x: x(z.x + z.w) }));
  n.andantes = (d.andantes || []).map(([t, s, a, b, v]) => [t, s, x(b), x(a), v]);
  if (d.rival) n.rival = { ...d.rival, p: d.rival.p.map((v, i) => (i % 3 === 0 ? x(v) : v)) };
  return n;
}

// El otro lado de un árbol ya conocido: en espejo, con otra regla y tres hojas aparte. Se abre al vencer al jefe de la región.
export function otroLado(d, id, i) {
  const n = espejo(d); n.id = id; const tapado = n.ambiente.oscuro, sinPiso = d.modo === 'suelo' || d.modo === 'marea' || d.modo === 'bajada';
  let r = ['reloj', 'pluma', 'noche'][i % 3]; if (r === 'noche' && tapado) r = 'reloj'; if (r === 'pluma' && sinPiso) r = 'noche'; if (r === 'noche' && d.modo === 'impostor') r = 'reloj';
  n.ladoB = r; if (r === 'noche') n.ambiente.oscuro = 320; if (r === 'pluma') n.caidas = 3; if (r === 'reloj') n.limite = Math.round(d.tiempo * 1.1); n.meta = Math.round((d.meta * 1.08) / 500) * 500; return n;
}

export const CAMBIOS = ['espejo', 'noche', 'lluvia'];
// clave = 20261226. El mismo día da el mismo árbol en ese teléfono.
export function arbolDeHoy(d, id, cambio) {
  const n = espejo(d); n.id = id; n.diario = cambio;
  if (cambio === 'noche' && !n.ambiente.oscuro) n.ambiente.oscuro = 340;
  if (cambio === 'lluvia') n.ambiente.lluvia = 1;
  return n;
}
