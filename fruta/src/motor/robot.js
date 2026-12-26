// Robots de prueba: buscan qué frutas se alcanzan y juegan un árbol entero con errores humanos.
import { crearMundo, paso, balanceo, turno, madurez, DT, F } from './mundo.js';

const TIROS = [];
for (const x of [0, 0.35, -0.35, 0.7, -0.7, 1, -1]) for (const justo of [false, true]) for (const luego of ['igual', 'nada', 'vuelve']) TIROS.push({ x, justo, luego });
const SALTOS = [];
for (const x of [0, 1, -1]) for (const carrera of [0, 0.25]) for (const largo of [0.4, 0.12]) SALTOS.push({ x, carrera, largo });

// En un recorte los índices cambian: aquí vuelven a los del árbol entero.
const de = (s) => ({ ...s, i: s.id ?? s.i });
const enZona = (m, tipos) => m.zonas.find((z) => tipos.includes(z.tipo) && m.j.x > z.x && m.j.x < z.x + z.w && m.j.y - 40 > z.y && m.j.y - 40 < z.y + z.h);
function limpia(m) { m.eventos.length = 0; }

// Simula un tiro desde un colgante; devuelve dónde terminó: {colg} o {sup, x}.
export function tirar(m, tiro, tope = 3) {
  const j = m.j, c0 = j.colg; let t = 0, volo = 0;
  while (t < tope) {
    let x = tiro.x, salto = false;
    if (j.estado === 'colgado' && !volo) {
      const b = balanceo(m, j.colg);
      salto = j.tColg > 0.06 && (tiro.justo ? b.justo || j.tColg > 1.6 : j.tColg > 0.09);
      if (m.saltoAntes) salto = false;
    } else { volo += DT; if (tiro.luego === 'nada') x = 0; else if (tiro.luego === 'vuelve' && volo > 0.3) x = -tiro.x; if (tiro.luego !== 'nada' && m.zonas.length && enZona(m, ['agua'])) salto = (volo % 0.45) < 0.1; }
    paso(m, { x, salto }); t += DT; limpia(m);
    if (volo && j.estado === 'colgado' && (j.colg !== c0 || volo > 0.4)) return { colg: j.colg.id ?? j.colg.i, t };
    if (volo && j.estado === 'suelo') return { sup: de(j.sup), x: j.x, t };
  }
  return null;
}

function saltar(m, s, tope = 2.6) {
  const j = m.j; let t = 0;
  while (t < tope) {
    const salto = t >= s.carrera && t < s.carrera + s.largo;
    paso(m, { x: s.x, salto }); t += DT; limpia(m);
    if (j.estado === 'colgado') return { colg: j.colg.id ?? j.colg.i, t };
    if (t > s.carrera + 0.1 && j.estado === 'suelo') return { sup: de(j.sup), x: j.x, t };
  }
  return null;
}

// Solo lo que está cerca del punto de partida: los árboles altos se revisan igual de rápido que los bajos.
function recorte(nivel, y) {
  const R = nivel.recortes ||= new Map(), k = Math.round(y / 300); if (R.has(k)) return R.get(k);
  const cerca = (v, r = 1500) => Math.abs(v - k * 300) < r, colgantes = nivel.colgantes.map((c, id) => ({ ...c, id })).filter((c) => cerca(c.y, 1300));
  const superficies = nivel.superficies.map((s, id) => ({ ...s, id })).filter((s) => cerca(s.p[0][1]) || s.tipo === 'suelo'), bloques = nivel.bloques.map((b, id) => ({ ...b, id })).filter((b) => cerca(b.y + b.h / 2, 1500 + b.h / 2));
  const n = { ...nivel, colgantes, superficies, bloques, andantes: [], fuga: null, jefe: null, marea: null, vigia: null, resorte: null, pedido: null, torre: null, ladron: 0, madura: 0, sombra: 0, hambre: 0, racha: 0, tormenta: 0, vuelos: 0, puertas: [], gente: [] }; R.set(k, n); return n;
}
function poner(nivel0, animal, nodo, tomadas) {
  const cy = nodo.colg !== undefined ? nivel0.colgantes[nodo.colg].y : nodo.y, nivel = recorte(nivel0, cy);
  const m = crearMundo(nivel, animal), j = m.j; m.t = nodo.t0 || 0; m.orden = 99;
  const de = (l, id) => l.find((o) => o.id === id);
  m.total = 0;
  for (const c of m.colg) if (c.clase === 'fruta') c.tomado = tomadas;
  if (nodo.colg !== undefined) {
    const c = de(m.colg, nodo.colg);
    j.x = c.x; j.y = c.y + F.manos; j.vy = 250; j.estado = 'colgado'; j.colg = c; j.tColg = 0; c.vy = 330;
  } else { const s = nodo.sup.p ? de(m.sup, nodo.sup.i) : de(m.bloques, nodo.sup.i); j.x = nodo.x; j.sup = s; j.estado = 'suelo'; j.y = nodo.y; paso(m, { x: 0, salto: false }); }
  return m;
}

// Mapa de alcance: con frutas sin cortar y con todo cortado (brotes).
export function alcance(nivel, animal = 'coati', tomadas = false) {
  nivel.mueve ??= nivel.colgantes.some((c) => c.mov) || nivel.superficies.some((s) => s.pulso) || nivel.zonas.some((z) => z.pulso); const m0 = crearMundo(nivel, animal);
  for (let i = 0; i < 240 && m0.j.estado !== 'suelo'; i++) paso(m0, { x: 0, salto: false });
  const clave = (n) => (n.colg !== undefined ? 'c' + n.colg : `${n.sup.p ? 's' : 'b'}${n.sup.i}:${Math.round(n.x / 120)}`);
  const aristas = new Map(), vistos = new Map(), cola = [{ sup: de(m0.j.sup), x: m0.j.x, y: m0.j.y }];
  vistos.set(clave(cola[0]), { de: null });
  while (cola.length) {
    const nodo = cola.shift(), k = clave(nodo);
    const agrega = (r) => {
      if (!r) return;
      const n = r.colg !== undefined ? { colg: r.colg } : { sup: r.sup, x: r.x, y: m0.j.y };
      if (n.sup) n.y = r.y;
      const kk = clave(n);
      if (!aristas.has(k)) aristas.set(k, new Set()); aristas.get(k).add(kk);
      if (!vistos.has(kk)) { vistos.set(kk, { de: k }); cola.push(n); }
    };
    if (nodo.colg !== undefined) {
      for (const t of TIROS) for (const t0 of nivel.mueve ? [0, 1.3, 2.9] : [0]) { nodo.t0 = t0; const m = poner(nivel, animal, nodo, tomadas); const r = tirar(m, t); if (r && r.sup) r.y = m.j.y; agrega(r); }
    } else {
      for (const s of SALTOS) for (const t0 of nivel.mueve ? [0, 1.3, 2.9] : [0]) { nodo.t0 = t0; const m = poner(nivel, animal, nodo, tomadas); const r = saltar(m, s); if (r && r.sup) r.y = m.j.y; agrega(r); }
      for (const d of [-1, 1]) {
        const m = poner(nivel, animal, nodo, tomadas);
        for (let i = 0; i < 30; i++) paso(m, { x: d, salto: false });
        for (let i = 0; i < 260 && m.j.estado === 'aire'; i++) paso(m, { x: 0, salto: false });
        if (m.j.estado === 'suelo') agrega({ sup: de(m.j.sup), x: m.j.x, y: m.j.y });
        else if (m.j.estado === 'colgado') agrega({ colg: m.j.colg.id ?? m.j.colg.i });
      }
    }
  }
  vistos.aristas = aristas;
  return vistos;
}

const nodoDe = (m) => (m.j.estado === 'colgado' ? 'c' + m.j.colg.i : m.j.sup ? `${m.j.sup.p ? 's' : 'b'}${m.j.sup.i}:${Math.round(m.j.x / 120)}` : null);

// Pasos que faltan desde cada parada hasta la fruta sin cortar más cercana.
function distancias(grafos, metas) {
  const inv = new Map();
  for (const g of grafos) for (const [a, bs] of g.aristas) for (const b of bs) { if (!inv.has(b)) inv.set(b, new Set()); inv.get(b).add(a); }
  const d = new Map(metas.map((k) => [k, 0])), cola = [...metas];
  while (cola.length) { const k = cola.shift(); for (const a of inv.get(k) || []) if (!d.has(a)) { d.set(a, d.get(k) + 1); cola.push(a); } }
  return d;
}

// Lo que falta según la regla del árbol.
function metasDe(m, grafos) {
  const o = m.nivel.objetivo, col = (f) => m.colg.filter((c) => c.clase === 'fruta' && !c.tomado && f(c)).map((c) => 'c' + c.i);
  if (o === 'pedido') return col((c) => c.fruta === m.nivel.pedido[m.pedido]);
  if (m.antojo && m.panza < 0.75) { const k = col((c) => c.fruta === m.antojo && Math.abs(c.y - m.j.y) < 700); if (k.length) return k; }
  if (o === 'cima') { const i = m.sup.findIndex((s) => s.meta), k = new Set(); for (const g of grafos) for (const q of g.keys()) if (q.startsWith(`s${i}:`)) k.add(q); return [...k]; }
  if (o === 'cajas') return col((c) => c.renace && m.bloques.some((b) => b.fragil && !b.roto && Math.abs(b.x + b.w / 2 - c.x) < 150 && b.y > c.y));
  if (m.maxOrden) { const q = turno(m); return col((c) => c === q); }
  if (m.torre?.length && (m.torre.length >= 7 || !col((c) => !c.extra).length)) { const S = new Set(m.sup.filter((s) => s.cesto).map((s) => s.i)), k = new Set(); for (const g of grafos) for (const q of g.keys()) if (q[0] === 's' && S.has(+q.slice(1, q.indexOf(':')))) k.add(q); return [...k]; }
  if (m.ladrones && !col((c) => !c.extra).length) { const k = m.ladrones.filter((l) => l.saco.length && l.c).map((l) => 'c' + l.c.i); if (k.length) return k; }
  if (m.nivel.racha) { const k = m.nivel.giro ? col((c) => c.fruta !== m.previa) : []; return k.length ? k : col((c) => !c.dorada); }
  const f = col((c) => !c.extra); return f.length ? f : col((c) => c.dorada);
}

// Juega un árbol: en cada parada prueba tiros en una copia y elige el que lleva a algo nuevo.
export function jugar(nivel, { animal = 'coati', azar = Math.random, error = 0.12, demora = 0.35, tope = 900, atasco = 1e9, justo = 0.35, grafos, mundo } = {}) {
  const m = mundo || crearMundo(nivel, animal), j = m.j;
  const cinta = [], historia = [], visitas = new Map();
  grafos ||= [alcance(nivel, 'coati', false), alcance(nivel, 'coati', true)];
  let dists = null, antes = -1, nada = 25;
  const n0 = { renacen: nivel.colgantes.some((c) => c.renace) || nivel.pedido };
  const copia = () => { const c = structuredClone({ ...m, nivel: null, eventos: [] }); c.nivel = nivel; return c; };
  const valor = (r, mm) => {
    if (!r) return -nada * 22 - 200;
    const k = nodoDe(mm), dist = dists.get(k) ?? nada;
    let v = -dist * 22 - (visitas.get(k) || 0) * 7;
    v -= (mm.puaj - m.puaj) * 60 + (m.frutas > mm.frutas ? 40 : 0);
    v += (mm.frutas - m.frutas) * 50;
    return v;
  };
  const correr = (e, t) => { for (let i = 0; i < t / DT && !m.terminado; i++) { cinta.push({ x: e.x, salto: !!e.salto, rescate: e.rescate }); paso(m, e); for (const x of m.eventos) if (['fruta', 'puaj', 'golpe', 'marea', 'secreto', 'completo'].includes(x.tipo)) historia.push([+x.t.toFixed(1), x.tipo]); limpia(m); } };
  let tAvance = 0, tope0 = -1, tOrilla = -9, orilla = 1;
  // Ante un guardia, una persona no se lanza si ya casi abre los ojos.
  let tFlota = 0; const yaMira = () => m.vigia && (m.vigia.t % m.vigia.per) > m.vigia.per - m.vigia.abre - 1.1;
  while (!m.terminado && !(m.fallo && m.cor === 0) && m.t < tope && m.t - tAvance < atasco) {
    if (j.estado !== 'aire' && yaMira() && !j.viaje) { correr({ x: 0, salto: false }, DT * 4); continue; }
    if (m.jugo >= 1 && !(m.frenesi > 0) && !m.ultima && j.estado !== 'aire' && !j.viaje && !yaMira() && azar() < 0.35) { correr({ x: 0, salto: false, rescate: 2 }, DT); continue; }
    if (m.rescate?.fruta && j.estado === 'suelo' && azar() < 0.3) { correr({ x: 0, salto: false, rescate: 1 }, DT); while (j.viaje && !m.terminado) correr({ x: 0, salto: false }, DT); continue; }
    if (m.rescate && !m.rescate.fruta && j.estado === 'suelo' && azar() < 0.2) { const y = m.rescate.y, f = metasDe(m, grafos).filter((k) => k[0] === 'c').map((k) => m.colg[+k.slice(1)]); if (!f.length || f.filter((c) => c.y < j.y - 420).length >= f.length * 0.5 || f.every((c) => c.y < y + 300)) { correr({ x: 0, salto: false, rescate: 1 }, DT); while (j.viaje && !m.terminado) correr({ x: 0, salto: false }, DT); continue; } }
    if (j.estado === 'suelo' && j.sup.tipo === 'suelo' && m.resorte && azar() > 0.1 && !(!nivel.objetivo && !m.maxOrden && m.colg.some((c) => c.clase === 'fruta' && !c.extra && !c.tomado && !c.dorada && c.y > j.y - 800) && azar() < 0.85)) {
      // Quien se cae usa la flor para volver arriba
      for (let i = 0; i < 1500 && !j.viaje && j.estado === 'suelo'; i++) correr({ x: yaMira() ? 0 : Math.sign(nivel.resorte[0] - j.x), salto: false }, DT);
      if (j.viaje) while (j.viaje && !m.terminado) correr({ x: 0, salto: false }, DT);
      continue;
    }
    if (j.estado === 'aire' || (j.estado === 'suelo' && m.zonas.length && enZona(m, ['agua']))) {
      // Flotando en agua, burbujas o viento: va hacia la fruta que falta y sale por un lado si ya no hay.
      let x = 0, salto = false;
      if (m.salva && m.salva.t > demora * 0.5) { let d = 1e9, q = null; for (const o of m.sueltas) { const e = Math.abs(o.x - j.x) + Math.abs(o.y - j.y) * 0.4; if (o.leve && e < d) { d = e; q = o; } } if (q && Math.abs(q.x - j.x) > 20) x = azar() < 0.9 - error ? Math.sign(q.x - j.x) : 0; }
      if (m.zonas.length && enZona(m, ['agua', 'burbuja', 'viento'])) {
        // Solo cuenta la fruta que está dentro; si no queda, nada o vuela hacia la orilla más cercana al siguiente destino.
        const z = m.zonas.find((k) => ['agua', 'burbuja', 'viento'].includes(k.tipo) && j.x >= k.x && j.x <= k.x + k.w && j.y - 40 >= k.y - 160 && j.y - 60 <= k.y + k.h), meta = new Set(metasDe(m, grafos));
        let q = null, d = 1e9; if (z) for (const c of m.colg) if (meta.has('c' + c.i) && (z.tipo === 'agua' || c.y < j.y + 60) && c.x > z.x - 60 && c.x < z.x + z.w + 60 && c.y > z.y - 130 && c.y < z.y + z.h) { const e = Math.hypot(c.x - j.x, (c.y - j.y + 112) * (c.y > j.y ? 2 : 1)); if (e < d) { d = e; q = c; } }
        if (m.t - tFlota > 6) q = null; if (m.t - tFlota > 12) tFlota = m.t; // no se alcanza: sale por la orilla, como haría cualquiera
        if (q) { x = Math.abs(q.x - j.x) > 25 ? Math.sign(q.x - j.x) : 0; salto = (m.t % 0.5) < 0.1 && q.y < j.y - 60; }
        else if (z) { if (tOrilla < m.t - 3) { tOrilla = m.t; let px = null, pd = 1e9; for (const c of m.colg) if (meta.has('c' + c.i)) { const e = Math.abs(c.y - j.y + 200) + Math.abs(c.x - j.x) * 0.3; if (e < pd) { pd = e; px = c.x; } } if (px === null && dists) for (const [k, v] of dists) { const p = k[0] === 'c' ? m.colg[+k.slice(1)] : null, u = p ? null : /^[sb](\d+):(-?\d+)/.exec(k), q = p || (u && k[0] === 's' && m.sup[+u[1]]?.p ? { x: +u[2] * 120, y: m.sup[+u[1]].p[0][1] } : null); if (q && q.y > j.y - 480 && q.y < j.y + 40 && (q.x < z.x || q.x > z.x + z.w) && v < pd) { pd = v; px = q.x; } } orilla = px !== null && azar() < 0.75 ? Math.sign(px - j.x) || 1 : azar() < 0.5 ? -1 : 1; } const alto = z.tipo !== 'agua' || j.y < z.y + 110; x = alto ? orilla : 0; salto = (m.t % 0.34) < 0.1; }
      }
      if (!m.salva && !x && !salto && !j.aleteo && j.vy > 420 && azar() < 0.12 * (1 - error * 2) && !m.sup.some((s) => { const y = s.p && Math.abs((s.p[0][0] + s.p.at(-1)[0]) / 2 - j.x) < Math.abs(s.p.at(-1)[0] - s.p[0][0]) / 2 ? s.p[0][1] : null; return y !== null && y > j.y && y < j.y + 320; })) salto = true;
      correr({ x, salto }, DT * 4); if (j.estado !== 'aire') tFlota = m.t; continue;
    }
    tFlota = m.t;
    const cuelga = j.estado === 'colgado';
    if (cuelga && madurez(m, j.colg) === 'verde' && !j.colg.extra && azar() < 0.97) { correr({ x: 0, salto: false }, DT * 6); continue; } // espera a que madure
    { const k = nodoDe(m); visitas.set(k, (visitas.get(k) || 0) + 1); }
    const seña = m.frutas * 1000 + (m.torre ? m.torre.length * 0.3 : 0) + (m.ladrones ? m.ladrones.reduce((s, l) => s + l.saco.length * 0.3 + (l.c?.i || 0) * 0.0001, 0) : 0) + m.pedido * 50 + m.bloques.filter((b) => b.roto).length + (m.ultima ? 7 : 0) + m.doradas * 0.1 + (n0.renacen ? m.colg.filter((c) => c.tomado).length * 0.001 : 0);
    if (antes !== seña) { antes = seña; const av = m.frutas + (m.torre ? m.torre.length * 0.6 : 0) + (nivel.racha ? m.collares * 40 + m.combo : 0) + m.pedido * 3 + m.bloques.filter((b) => b.roto).length * 3 + (nivel.objetivo === 'cima' ? -(m.cima?.p[0][1] ?? 0) / 300 : 0); if (av > tope0 + 0.5) { tope0 = av; tAvance = m.t; } visitas.clear(); dists = distancias(grafos, metasDe(m, grafos)); nada = Math.max(25, ...dists.values()) + 6; }
    let mejor = null;
    const ops = cuelga ? TIROS.filter(() => azar() < 0.6) : [...SALTOS, ...(nivel.mueve ? [0.5, 1, 1.6, 2.3].flatMap((espera) => SALTOS.filter((q) => !q.carrera && q.largo > 0.2).map((q) => ({ ...q, espera }))) : []), ...[0.08, 0.3, 0.8, 1.6].flatMap((t) => [{ camina: 1, t }, { camina: -1, t }])];
    for (const o of ops) {
      const c = copia(); let r;
      if (o.camina) { for (let i = 0; i < o.t / DT && c.j.estado !== 'colgado'; i++) paso(c, { x: o.camina, salto: false }); for (let i = 0; i < 200 && c.j.estado === 'aire'; i++) paso(c, { x: 0, salto: false }); r = c.j.estado === 'colgado' ? { colg: c.j.colg.i } : { sup: c.j.sup }; }
      else { if (o.espera) for (let i = 0; i < o.espera / DT; i++) { paso(c, { x: 0, salto: false }); limpia(c); } r = cuelga ? tirar(c, o) : c.j.estado === 'suelo' ? saltar(c, o) : null; }
      const v = valor(r, c) + azar() * (3 + Math.max(0, (visitas.get(nodoDe(m)) || 0) - 2) * 14) - (o.camina ? o.t * 3 : 0) - (o.justo ? 1 : 0) - (o.espera || 0) * 3;
      if (!mejor || v > mejor.v) mejor = { v, o, meta: r && r.colg, d: dists.get(nodoDe(c)) };
    }
    // Si ningún salto acerca a la meta, camina hasta quedar debajo de la rama que sí.
    if (!cuelga && (mejor.d ?? 99) >= (dists.get(nodoDe(m)) ?? nada)) {
      const aqui = dists.get(nodoDe(m)) ?? nada; let mx = null, md = 1e9;
      for (const c of m.colg) { const d = Math.abs(c.x - j.x); if (c.clase === 'fruta' && (dists.get('c' + c.i) ?? 99) < aqui && c.y > j.y - 340 && c.y < j.y + 60 && d < md) { md = d; mx = c.x; } }
      if (mx !== null && md > 25 && azar() > 0.15) { correr({ x: Math.sign(mx - j.x), salto: false }, Math.min(0.5, md / 400)); continue; }
    }
    const o = mejor.o, meta = mejor.meta !== undefined ? m.colg[mejor.meta] : null, ruido = (azar() - 0.5) * 2 * error;
    // Una persona corrige en el aire mirando a dónde va.
    const guiar = (ex) => {
      const falta = meta.x - j.x, hy = j.y - F.manos;
      const cae = Math.max(0.05, (j.vy + Math.sqrt(Math.max(0, j.vy * j.vy + 2 * F.g * (meta.y - hy)))) / F.g || 0.1);
      const sobra = falta - j.vx * Math.min(cae, 0.8);
      return Math.abs(sobra) < 45 ? (Math.abs(j.vx) > 60 ? Math.max(-1, Math.min(1, j.vx / 400)) : 0) : Math.sign(sobra);
    };
    if (o.camina) { correr({ x: o.camina, salto: false }, o.t); continue; }
    if (cuelga) {
      const c0 = j.colg; let espera = demora * (0.4 + azar() * 0.9), volo = 0;
      const x = Math.max(-1, Math.min(1, o.x + ruido)), buscaJusto = o.justo || azar() < justo;
      while (!m.terminado && volo < 3) {
        let ex = x, salto = false;
        if (j.estado === 'colgado' && !volo) { salto = j.tColg > espera && !yaMira() && (!buscaJusto || balanceo(m, c0).justo || j.tColg > 1.5) && !m.saltoAntes; }
        else { volo += DT; if (o.luego === 'nada') ex = 0; else if (o.luego === 'vuelve' && volo > 0.3) ex = -x; if (meta && volo > 0.25) ex = guiar(ex); }
        correr({ x: ex, salto }, DT);
        if (volo && j.estado !== 'aire' && volo > 0.05) break;
      }
    } else {
      correr({ x: 0, salto: false }, o.espera ? o.espera + (azar() - 0.5) * error : demora * azar());
      for (let t = 0; t < 2.6 && !m.terminado; t += DT) {
        correr({ x: meta && t > o.carrera + 0.25 ? guiar(o.x) : o.x, salto: t >= o.carrera && t < o.carrera + o.largo }, DT);
        if (j.estado === 'colgado' || (t > o.carrera + 0.1 && j.estado === 'suelo')) break;
      }
    }
  }
  return { m, historia, cinta };
}
