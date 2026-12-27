import { PLATOS } from './platos.js';
import { CONOCIDAS, CON_FOTO, adivinar, propio, partir, leerCosa, puestoDe, POR_PESO } from './conocidas.js';
import { ING, DE_CAJON, SECO } from './ingredientes.js';
import { T } from './textos.js';
import { ico } from './iconos.js';
import { CREDITOS } from './creditos.js';
import { PARECE, vale, conAgua, clave, sumar, tres, rotar, semana, hace, cantidad, paraComprar, necesita } from './menu.js';

const LLAVE = 'hoyhay2';
// diario: { fecha: plato } — lo decidido; al pasar el día queda como lo que comieron.
const S = { idioma: null, comidas: [], propias: [], diario: {}, plan: {}, pasadas: {}, idos: [], probadas: [], quitados: [], listo: false, gente: 4, pedidos: [], suyosHay: {}, dijo: {}, cuanto: {}, sobras: {}, nada: {}, uso: {}, desde: null, despensa: {}, otros: [], ...leer() };
function leer() { try { return JSON.parse(localStorage.getItem(LLAVE)) || {}; } catch { return {}; } }
function guardar() { try { localStorage.setItem(LLAVE, JSON.stringify(S)); } catch { /* sin espacio: la app sigue funcionando */ } }
// Una comida borrada se guarda mientras salga en lo que ya comieron.
S.propias = S.propias.filter((x) => !x.fue || Object.values(S.diario).includes(x.id));
S.propias.forEach(propio); delete S.suyosOk;
if (!T[S.idioma]) S.idioma = { en: 'en', ko: 'ko' }[(navigator.language || 'es').slice(0, 2)] || 'es';

const app = document.getElementById('app');
const N = () => ['es', 'en', 'ko'].indexOf(S.idioma);
const t = () => T[S.idioma];
const LIC = { 'CC BY 2.0': 'by/2.0', 'CC BY-SA 4.0': 'by-sa/4.0' };
const credito = (c) => `${esc(c.autor)}, <a href="${c.url}" target="_blank" rel="noopener">${c.url.includes('flickr') ? 'Flickr' : 'Wikimedia Commons'}</a>, <a href="https://creativecommons.org/licenses/${LIC[c.lic]}/" target="_blank" rel="noopener">${c.lic}</a>`;
const nombre = (id) => PLATOS[id].n[N()];
const corta = (id) => nombre(id).replace(/ \(.*\)/, '');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ahora = () => new Date();

// Después de las 8 de la noche ya se piensa en mañana.
const momento = () => ({ cuando: clave(ahora()), noche: ahora().getHours() >= 20 });
const V = { tab: 'hoy', ...momento(), g: null, ya: [], plato: null, elegir: null, pasos: [], tengo: [], suya: null, ayer: false, ge: null, idas: [], edita: -1, habia: {}, recien: [], marcas: {}, cuantos: false, sacadas: [], barra: null, lee: false };
// Si el teléfono recarga la página a media receta, se vuelve a la misma receta con lo ya marcado.
try { const g = JSON.parse(sessionStorage.getItem(LLAVE)); if (g?.cuando === V.cuando && (!g.plato || PLATOS[g.plato])) Object.assign(V, g); } catch { /* sin sesión previa */ }

const hoyD = () => clave(ahora());
const ayerD = () => clave(sumar(ahora(), -1));
// Hasta las 8 de la noche se decide hoy; después, mañana.
const manana = () => ahora().getHours() >= 20;
const dia = () => sumar(ahora(), manana() ? 1 : 0);
const ing = (x, varios = true) => ING[x][N() * 2 + (N() < 2 && varios ? 1 : 0)];
const suelto = (id) => (x) => { const [, q, u] = PLATOS[id].i.find((y) => y[0] === x); return ing(x, !!u || cantidad(x, q, u, S.gente) > 1); };
const juntar = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + t().y + l[l.length - 1]);
const nuevas = () => CON_FOTO.filter((x) => !S.comidas.includes(x) && !S.quitados.includes(x));
const planeado = (d) => S.pedidos.some((p) => !p.plato && p.d === d);
const antesDe = (d) => clave(sumar(new Date(d + 'T12:00'), -1));
// Ese día se come lo que quedó del día anterior: no hay nada que comprar.
const sobra = (d) => !!S.diario[d] && S.sobras[d] === S.diario[d] && !planeado(d);
const noCocinan = (d) => !!S.nada[d] && !S.diario[d];
const inicio = () => sumar(ahora(), manana() ? 1 : 0);
const reglas = () => ({ comidas: S.comidas, nuevas: nuevas(), diario: S.diario, pasadas: S.pasadas, tarde: !manana() && ahora().getHours() >= 16 });
// Lo propuesto se guarda: la semana no cambia sola de un día para otro.
function laSemana() {
  const r = semana({ desde: inicio(), plan: S.plan, ...reglas() });
  for (const d of Object.keys(r)) if (noCocinan(d)) delete r[d];
  S.plan = Object.fromEntries(Object.entries(r).filter(([d]) => !S.diario[d])); guardar();
  return r;
}
const candidatas = () => ({ ...reglas(), ...(V.g ? { nuevas: [...nuevas(), ...CONOCIDAS.filter((x) => !S.comidas.includes(x) && !S.quitados.includes(x))] } : {}) });
// En la tarde no se propone de primero algo de más de una hora, aunque estuviera en la semana.
// Solo el primer día: después ya se les había dicho "mañana: tal cosa", y tiene que salir.
const deHoy = () => { const id = laSemana()[clave(dia())]; return !id || S.desde === hoyD() && reglas().tarde && PLATOS[id].t > 60 && !pedido(id) ? null : id; };
function lasTres() {
  const pedir = () => tres({ fecha: dia(), g: V.g, ya: V.ya, plan: deHoy(), ...candidatas() });
  let l = pedir();
  if (V.ya.length && l.length < 3) { const resto = V.g ? l : []; V.ya = [...resto]; l = [...resto, ...pedir()].slice(0, 3); } // se acabaron: empieza otra vez
  return l;
}

// 0.5 → ½, 1.25 → 1¼
function num(x) { const e = Math.floor(x), f = { .25: '¼', .5: '½', .75: '¾' }[x - e] || ''; return f || Number.isInteger(x) ? (e ? e + f : f) : String(Math.round(x * 10) / 10); }
function medir(id, q, u) {
  if (u === 'lb' && S.idioma === 'ko') { const g = Math.round(q * 450 / 10) * 10; return g < 1000 ? `${g}g` : `${Math.ceil(g / 100) / 10}kg`; }
  if (!u) return num(q) + (S.idioma === 'ko' ? '개' : '');
  const m = t().medida[u][q > 1 ? 1 : 0];
  return S.idioma === 'ko' ? num(q) + m : `${num(q)} ${m}`;
}

function foto(id, clase = '') {
  const p = PLATOS[id];
  if (p.foto) return `<img class="${clase}" src="${p.foto}" alt="">`;
  return CREDITOS[id] ? `<img class="${clase}" src="fotos/${id}.jpg" alt="">` : `<div class="sinfoto de-${p.g}"><b>${esc(nombre(id))}</b>${ico('cooking-pot')}</div>`;
}

// La lista no guarda cantidades: es lo que piden los platos que faltan por hacer, menos lo ya comprado
// (S.despensa, en la medida de la receta). Así cambia sola con la semana y con las personas, y lo comprado
// sirve para cualquier plato. Un pedido sin plato es "lo que toque ese día".
const suPlato = (p) => p.plato || S.diario[p.d];
function gastar(p) { // el plato ya se hizo. Se guarda lo que se usó unos días, por si al final no lo hicieron
  const uso = { q: {}, suyos: {} };
  for (const x of Object.values(necesita([{ id: suPlato(p), fuera: p.fuera }], S.gente))) {
    const y = S.despensa[x.id], q = y && Math.min(y.q, x.q);
    if (q > 0) { uso.q[x.id] = { ...y, q, visto: false }; y.q -= q; }
  }
  for (const k of Object.keys(S.suyosHay)) if (k.startsWith(`${suPlato(p)}|`)) { uso.suyos[k] = S.suyosHay[k]; delete S.suyosHay[k]; }
  for (const x of p.fuera) if (!SECO.includes(x) && !p.quito?.includes(x)) delete S.dijo[x]; // lo fresco que tenían ya se comió
  S.uso[p.d] = { id: suPlato(p), fuera: p.fuera, quito: p.quito, ...uso };
  for (const d of Object.keys(S.uso)) if (d < clave(sumar(ahora(), -8))) delete S.uso[d];
}
// Ese día no comieron eso: lo que se había descontado regresa.
function usarOtraVez(d, id) {
  const v = S.vuelto?.[d]; if (v?.id !== id) return;
  delete S.vuelto; S.uso[d] = v.uso; const n = necesita([{ id }], S.gente);
  for (const x of Object.keys({ ...v.uso.q, ...n })) if (S.despensa[x]) {
    S.despensa[x].q -= (v.uso.q[x]?.q || 0) + (v.uso.fuera.includes(x) && !v.uso.quito?.includes(x) ? n[x]?.q || 0 : 0);
    if (S.despensa[x].q < .02) delete S.despensa[x];
  }
  for (const k of Object.keys(S.suyosHay)) if (k.startsWith(`${id}|`) && !v.habia[1][k]) delete S.suyosHay[k];
}
function devolver(d, sigue) { // `sigue`: el plato pasa a otro día con lo que ya tenían para él
  const u = S.uso[d], habia = JSON.parse(JSON.stringify([S.despensa, S.suyosHay])); delete S.uso[d]; S.idos = S.idos.filter((x) => x.d !== d);
  if (!u) return;
  for (const [x, y] of Object.entries(u.q)) if (S.despensa[x]) S.despensa[x].q += y.q; else S.despensa[x] = { ...y };
  Object.assign(S.suyosHay, u.suyos);
  S.vuelto = { [d]: { id: u.id, uso: u, habia } }; // si al final sí lo hicieron, se vuelve a descontar
  // Lo que dijeron tener para ese plato tampoco se usó.
  if (!sigue && PLATOS[u.id]) for (const x of u.fuera.filter((y) => !u.quito?.includes(y))) {
    if (x[0] === '*') S.suyosHay[`${u.id}|${x.slice(1)}`] = { cuando: Date.now() };
    else { const n = necesita([{ id: u.id }], S.gente)[x]; if (n) S.despensa[x] = { u: n.u, cuando: Date.now(), ...S.despensa[x], q: (S.despensa[x]?.q || 0) + n.q }; delete S.dijo[x]; }
  }
}
// Lo que escribieron en una comida suya y no se pudo sumar, con la cantidad para las personas que son.
function escrito(c, gente = S.gente) {
  if (!c.q && c.ing && S.idioma !== 'es') return ing(c.ing);
  if (!c.q || !c.forma || c.gente === gente) return c.k;
  const x = c.q * gente / c.gente, n = /paquete|lata|bolsa|botella|caja|cart[oó]n|pack|\bbags?\b|\bcans?\b|bottle|box|봉지|팩|캔|병|대|톨/i.test(c.forma) || !c.u && Number.isInteger(c.q) ? Math.ceil(x - .01) : Math.ceil(x * 2 - .01) / 2;
  return c.forma.replace('{}', num(n)).replace(/(libra|taza|manojo|diente|paquete|lata|bolsa|botella|caja|litro|docena|cucharada|cucharadita|cup|clove|pack|bag)s?(?= |$)/, (_, x) => (n > 1 ? `${x}s` : x));
}
// Lo que falta comprar para un plato de un día: lo comprado alcanza primero para los días de antes.
function faltanPara(d, id) {
  const n = necesita(S.pedidos.filter((p) => p.d <= d).map((p) => ({ id: suPlato(p), fuera: p.fuera })), S.gente), p = S.pedidos.find((x) => x.d === d && suPlato(x) === id);
  if (!p) return [];
  const l = PLATOS[id].i.map((x) => x[0]).filter((x, k, t) => t.indexOf(x) === k && !p.fuera.includes(x) && n[x].q - (S.despensa[x]?.q || 0) > .01);
  return [...l.filter((x) => !DE_CAJON.includes(x)).map(suelto(id)), ...l.filter((x) => DE_CAJON.includes(x)).map(suelto(id)), ...PLATOS[id].compra?.filter((c) => !S.suyosHay[`${id}|${c.k}`] && !p.fuera.includes(`*${c.k}`)).map((c) => esc(escrito(c))) || []];
}
function laLista() {
  const hoy = hoyD(), viejo = clave(sumar(ahora(), -3)), h = clave(dia());
  // Lo que habían escogido para hoy sin ponerlo en la lista entra al llegar el día.
  if (PLATOS[S.diario[h]] && !planeado(h) && !sobra(h)) S.pedidos.push({ d: h, fuera: PLATOS[S.diario[h]].i.map((x) => x[0]).filter((x) => hayEnCasa(x, h) && libre(x)) });
  for (const p of S.pedidos) if (!p.plato && p.d < hoy && PLATOS[suPlato(p)]) { // ese día ya se comió
    const quedo = Object.values(necesita([{ id: suPlato(p), fuera: p.fuera }], S.gente)).some((x) => !DE_CAJON.includes(x.id) && x.q - (S.despensa[x.id]?.q || 0) > .01) && Object.keys(S.despensa).length > 0 && p.d === ayerD();
    gastar(p);
    if (quedo) S.idos = [{ id: suPlato(p), d: p.d }]; // no lo compraron: se pregunta si lo dejaron para después
  }
  const vence = (p) => !PLATOS[suPlato(p)] || p.d < (p.plato ? viejo : hoy);
  // Lo comprado se queda aunque no hayan cocinado ese día. Al otro día ya no sale tachado, sino en "Ya tenés".
  for (const [x, y] of Object.entries(S.despensa)) {
    if (Date.now() - y.cuando > 14 * 864e5 || y.q < .02 && !y.visto) delete S.despensa[x];
    else if (y.visto && clave(new Date(y.cuando)) < hoy) y.visto = false;
  }
  for (const [k, y] of Object.entries(S.suyosHay)) if (Date.now() - y.cuando > 14 * 864e5) delete S.suyosHay[k]; else if (y.visto && clave(new Date(y.cuando)) < hoy) y.visto = false;
  S.pedidos = S.pedidos.filter((p) => !vence(p));
  const n = necesita(S.pedidos.map((p) => ({ id: suPlato(p), fuera: p.fuera })), S.gente), l = [];
  const porDia = [...S.pedidos].sort((a, b) => (a.d < b.d ? -1 : 1)), para = (x, todos) => { // los platos a los que todavía les falta; en lo ya comprado, todos
    let hay = todos ? 0 : S.despensa[x]?.q || 0; const r = new Set();
    for (const p of porDia) { const q = !p.fuera.includes(x) && necesita([{ id: suPlato(p) }], S.gente)[x]?.q; if (q) { hay -= q; if (hay < -.01) r.add(corta(suPlato(p))); } }
    return [...r].join(', ');
  };
  for (const x of Object.values(n)) {
    const hay = S.despensa[x.id]?.q || 0;
    if (x.q - hay > .01) l.push({ clave: x.id, id: x.id, u: x.u, q: x.q - hay, fino: x.fino, mas: !!S.despensa[x.id]?.visto, para: para(x.id) });
    if (hay > .01 && !S.despensa[x.id].visto) l.push({ clave: `${x.id}/hay`, id: x.id, u: x.u, q: hay, fuera: true, hay: true });
    if (x.casa) l.push({ clave: `${x.id}/casa`, id: x.id, u: x.u, q: x.casa, casa: x.id, fuera: true, quito: S.pedidos.every((p) => !p.fuera.includes(x.id) || !PLATOS[suPlato(p)].i.some((y) => y[0] === x.id) || p.quito?.includes(x.id)) });
  }
  for (const [id, y] of Object.entries(S.despensa)) if (y.visto) l.push({ clave: `${id}/ok`, id, u: y.u, q: y.ultimo, ok: true, para: para(id, true) });
  const vistos = new Set();
  for (const p of S.pedidos) for (const c of PLATOS[suPlato(p)].compra || []) {
    const id = suPlato(p), k = `${id}|${c.k}`, h = S.suyosHay[k], mas = h && c.q && c.forma && S.gente > (h.gente || S.gente), x = { suyo: k, txt: escrito(c, mas ? h.gente : S.gente), ing: c.ing, de: corta(id) };
    if (vistos.has(k)) continue;
    vistos.add(k);
    if (mas && !p.fuera.includes(`*${c.k}`)) l.push({ ...x, txt: escrito(c, S.gente - h.gente), clave: `mas/${k}`, suyos: [k], falta: true }); // compraron para menos personas
    if (p.fuera.includes(`*${c.k}`)) l.push({ ...x, clave: `${k}/casa`, casa: `*${c.k}`, fuera: true, quito: p.quito?.includes(`*${c.k}`) });
    else if (h && !h.visto) l.push({ ...x, clave: `${k}/hay`, fuera: true, hay: true });
    else { // "crema" sin cantidad para dos platos es un solo renglón
      const ya = !c.q && l.find((y) => y.suelto === (c.ing || igual(c.k)) && y.ok === !!h);
      const con = !c.q && c.ing && l.find((y) => y.id === c.ing && !y.fuera && !!y.ok === !!h); // va en el renglón que ya pide lo mismo para otro plato
      if (con) { (con.suyos = con.suyos || []).push(k); con.para = [con.para, `${x.de} (${t().sinCantidad})`].filter(Boolean).join(', '); } else if (ya) { ya.suyos.push(k); ya.de += `, ${x.de}`; } else l.push({ ...x, clave: `suyo/${k}`, suyos: [k], suelto: !c.q && (c.ing || igual(c.k)), ok: !!h });
    }
  }
  // Siempre en el mismo orden: lo marcado se queda en su lugar.
  const orden = Object.keys(n), lugar = (x) => { const k = orden.indexOf(x.id || x.ing); return k < 0 ? 99 : k; };
  return [...l.map((x, k) => [lugar(x), k, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]), ...S.otros.map((o, k) => ({ clave: `otro/${k}`, txt: o.txt, ing: leerCosa(o.txt).id, ok: o.ok, otro: k })).filter((o) => !l.some((x) => (o.ok || !x.ok) && mismo(x, o.txt)))]; // "tortillas" sin cantidad no sale dos veces si una receta ya las pide
}
const pedido = (id) => S.pedidos.find((p) => suPlato(p) === id);
// Lo que escribieron sin cantidad y una comida ya pide.
const mismo = (x, txt) => { const c = leerCosa(txt); return !x.fuera && !(x.otro >= 0) && !c.q && (c.id ? (x.id || x.ing) === c.id : !!x.txt && igual(x.txt) === igual(txt)); };
const cuantasFaltan = () => laLista().filter((x) => !x.ok && !x.fuera).length;
function nav() {
  const n = cuantasFaltan();
  return `<nav>${[['hoy', 'cooking-pot', t().hoyTab], ['semana', 'calendar-blank', t().semana], ['lista', 'basket', t().lista]].map(([k, i, x]) =>
    `<button data-a="tab" data-v="${k}" ${V.tab === k ? 'aria-current="page"' : ''}>${ico(i)}${x}${k === 'lista' && n ? `<i>${n}</i>` : ''}</button>`).join('')}</nav>`;
}

// Por qué le toca a este plato. Solo lo que sabemos de verdad.
function motivo(id) {
  const p = PLATOS[id], f = dia(), h = hace(id, clave(f), S.diario), finde = [0, 6].includes(f.getDay());
  if (!p.p.length && !p.propio) return t().compradas;
  if (!S.comidas.includes(id)) return t().nueva;
  if (h) return t().haceDias(h);
  if (p.dias?.includes(f.getDay())) return t().costumbre(t().dias[f.getDay()]);
  if (p.t && p.t <= 30) return t().rapida;
  return p.t > 60 && finde ? t().conTiempo : t().distinta;
}
const minutos = (id) => (PLATOS[id].t > 10 ? t().min(PLATOS[id].t) : '');
const tarjeta = (id, a, nota) => `<button class="opcion" data-a="${a}" data-v="${id}">${foto(id)}<span><strong>${esc(nombre(id))}</strong><small>${nota}</small></span></button>`;

// Lo de ayer se anota solo; aquí se corrige, y lo que probaron se queda o se va.
function deAyer() {
  const d = ayerD(), id = S.diario[d];
  if (id && !S.comidas.includes(id) && !PLATOS[id].fue && !S.quitados.includes(id) && !S.probadas.includes(d)) return `<div class="ayer pregunta"><p>${t().seQueda(esc(nombre(id)))}</p><button class="ficha" data-a="queda" data-v="1">${t().si}</button><button class="ficha" data-a="queda" data-v="0">${t().no}</button></div>`;
  if (id && S.idos.some((x) => x.id === id && x.d === d)) return `<div class="ayer pregunta"><p>${t().seFue(esc(nombre(id)))}</p><button class="ficha" data-a="regresa" data-v="">${t().siHicimos}</button><button class="ficha" data-a="regresa" data-v="${id}">${t().regresa}</button></div>`;
  return `<div class="ayer"><span>${t().ayer}: <b>${id ? esc(nombre(id)) : S.nada[d] ? t().noCocinaron : t().sinAnotar}</b></span><button data-a="cambiar" data-v="${d}">${id ? t().noFue : t().anotar}</button></div>`;
}

function hoy() {
  const f = dia(), d = clave(f), id = S.diario[d], m = manana();
  if (noCocinan(d)) return `<div class="vista"><div class="vacio"><h1>${m ? t().mananaNo : t().hoyNo}</h1><button class="boton suave" data-a="siempreSi" data-v="${d}">${t().siempreSi}</button></div>${otroDia(clave(sumar(f, 1))) + (m ? deEstaNoche() : deAyer())}<button class="enlace verde" data-a="nuestras">${t().suyas}</button></div>${nav()}`;
  if (!PLATOS[id]) {
    const l = lasTres(), antes = PLATOS[S.diario[clave(sumar(f, -1))]]?.g, fam = (x) => PARECE[x] || x;
    const hubo = !V.g && !V.ya.length && antes && !['otro', 'fuera'].includes(antes) && !l.some((x) => fam(PLATOS[x].g) === fam(antes));
    V.tres = l;
    const iba = laSemana()[d], otro = Object.keys(S.plan).find((x) => x !== d && S.plan[x] === l[0]); // la semana enseña lo mismo que esta pantalla
    if (l[0] && l[0] !== iba && !Object.values(S.diario).includes(l[0])) { S.plan[d] = l[0]; if (otro) S.plan[otro] = iba; else recolocar(iba); guardar(); }
    return `<div class="vista"><div class="arribaq cabeza"><div><h1>${m ? t().pregM : t().preg}</h1><p>${hubo ? t().asiQue(m, esc(nombre(S.diario[clave(sumar(f, -1))]))) : m ? t().yaNoche : t().tocaUna}</p></div><button class="redondo" data-a="nuestras" aria-label="${t().suyas}">${ico('squares-four')}</button></div>
      <div class="opciones">${l.map((x) => tarjeta(x, 'decidir', [motivo(x), minutos(x)].filter(Boolean).join(' · '))).join('')}</div>
      ${tira('de', V.g)}
      <div class="botones"><button class="boton suave" data-a="otras" ${l.length < 3 && !V.ya.length ? 'disabled' : ''}>${ico('arrows-clockwise')}${t().otras}</button>${S.gente > 1 ? `<button class="boton suave" data-a="grupo">${ico('whatsapp-logo')}${t().grupo}</button>` : ''}</div>
      ${m ? deEstaNoche() : deAyer() + quedo(d)}</div>${nav()}`;
  }
  laLista();
  const p = PLATOS[id], cosas = faltanPara(d, id), hayQue = p.i.length || p.compra?.length || p.p.length, solo = S.gente === 1;
  const compra = sobra(d) ? `<p class="lleva">${t().esDeAyer}</p>` : sinAnotar(id) ? `<button class="enlace verde" data-a="abrir" data-v="${id}">${t().anotaQue}</button>`
    : cosas.length ? `<p class="lleva">${t().falta(juntar(cosas.length > 6 ? [...cosas.slice(0, 4), t().mas(cosas.length - 4)] : cosas))}</p>` : p.i.length || p.compra?.length ? `<p class="lleva">${t().todoListo}</p>` : p.g === 'fuera' ? `<p class="lleva">${t().yaHecha}</p>` : '';
  return `<div class="vista"><div class="foto" data-a="abrir" data-v="${id}">${foto(id)}<div class="sobre"><span></span><button class="redondo" data-a="nuestras" aria-label="${t().suyas}">${ico('squares-four')}</button></div></div>
    <div class="dice"><div class="hoyhay"><b>${m ? t().manana : t().hoy}</b><span>${sobra(d) ? '' : minutos(id)}</span><button class="ficha rapido" data-a="cambiarla">${t().cambiarla}</button></div><h1${p.foto || CREDITOS[id] ? '' : ' class="oculto"'}>${esc(nombre(id))}</h1>
    ${compra}</div>
    <div class="botones">${hayQue || p.propio ? `<button class="boton ${solo ? 'fuerte' : 'suave'}" data-a="abrir" data-v="${id}">${p.p.length ? t().receta : t().lleva}</button>` : ''}${solo ? '' : `<button class="boton fuerte" data-a="avisar">${ico('whatsapp-logo')}${t().avisar}</button>`}</div>
    ${m ? deEstaNoche() : otroDia(clave(sumar(f, 1))) + deAyer()}</div>${nav()}`;
}
// Lo de ayer alcanzó para hoy.
function quedo(d) {
  const id = S.diario[antesDe(d)];
  return d === hoyD() && id && S.diario[d] !== id && PLATOS[id].g !== 'fuera' ? `<div class="ayer"><span>${t().quedoAyer}</span><button data-a="sobras" data-v="${d}">${t().comerlo}</button></div>` : '';
}
const tira = (a, v, rotulo = t().tengo) => `<div class="tira">${rotulo ? `<b>${rotulo}</b>` : ''}${Object.keys(t().de).map((x) => `<button class="ficha" data-a="${a}" data-v="${x}" aria-pressed="${!!v && v.includes(x)}">${t().de[x]}</button>`).join('')}</div>`;
// De noche ya se piensa en mañana, pero la cena de hoy sigue a mano.
const deEstaNoche = () => (PLATOS[S.diario[hoyD()]] ? otroDia(hoyD()) : `<div class="ayer"><span>${t().diaHoy}: <b>${S.nada[hoyD()] ? t().noCocinaron : t().sinAnotar}</b></span><button data-a="cambiar" data-v="${hoyD()}">${t().anotar}</button></div>`);
// El renglón de abajo: lo que sigue mañana.
function otroDia(d) {
  if (noCocinan(d)) return `<div class="ayer"><span>${queDia(d)}: <b>${t().noCocinan.toLowerCase()}</b></span><button data-a="cambiar" data-v="${d}">${t().cambiar}</button></div>`;
  const id = S.diario[d] || laSemana()[d], carne = d > hoyD() && ['pollo', 'res', 'molida', 'cerdo', 'pescado'].includes(PLATOS[id].g);
  return `<div class="ayer sigue"><button class="opcion" data-a="abrir" data-v="${id}">${foto(id)}<span><small>${queDia(d)}</small><strong>${esc(nombre(id))}</strong></span></button><button data-a="cambiar" data-v="${d}">${t().cambiar}</button></div>${carne && ahora().getHours() >= 16 ? `<p class="nota pista">${t().descongela}</p>` : ''}`;
}

// Escoger las comidas de la casa. Es la primera pantalla y también "Las comidas de su casa".
function verComidas() {
  const n = 4 - S.comidas.length, ficha = (id) => `<button class="ficha" data-a="nuestra" data-v="${id}" aria-pressed="${S.comidas.includes(id)}">${esc(nombre(id))}</button>`;
  return `<div class="vista"><div class="pagina escoger"><div class="arribaq"><h1>${S.listo ? t().suyas : t().tInicio}</h1>${S.listo ? `<button class="redondo" data-a="atras" aria-label="${t().cerrar}">${ico('x')}</button>` : ''}</div><p class="nota">${S.listo ? t().pSuyas : t().pInicio}</p>
    <div class="platos tresc">${CON_FOTO.map((id) => `<button data-a="nuestra" data-v="${id}" aria-pressed="${S.comidas.includes(id)}">${foto(id)}<strong>${nombre(id).replace(/ \(.*\)/, '')}</strong></button>`).join('')}</div>
    <h3>${t().tambien}</h3><div class="fichas">${[...CONOCIDAS, ...S.propias.filter((x) => !x.fue).map((x) => x.id)].map(ficha).join('')}</div>
    ${S.listo && S.propias.some((x) => !x.fue) ? `<h3>${t().editarSuyas}</h3><div class="fichas">${S.propias.filter((x) => !x.fue).map((x) => `<button class="ficha" data-a="abrir" data-v="${x.id}">${esc(x.n)}</button>`).join('')}</div>` : ''}
    <form class="agrega" data-f="suya"><input name="x" maxlength="80" placeholder="${t().suya}" aria-label="${t().suya}" autocomplete="off" enterkeyhint="done"><button aria-label="${t().suya}">${ico('plus')}</button></form></div></div>
    <div class="pie"><button class="boton fuerte" data-a="sigue" ${n > 0 && !S.listo ? 'aria-disabled="true"' : ''}>${S.listo ? t().listo : n > 0 ? t().faltan(n) : t().sigue}</button></div>`;
}
function verAyer() {
  return `<div class="vista"><div class="pagina escoger"><h1>${t().tCuantos}</h1><div class="gente cuantos">${genteBotones()}</div><h1>${t().tAyer}</h1><p class="nota">${t().pAyer}</p><div class="platos tresc">${S.comidas.map((id) => `<button data-a="fueAyer" data-v="${id}">${foto(id)}<strong>${CREDITOS[id] ? nombre(id).replace(/ \(.*\)/, '') : ''}</strong></button>`).join('')}</div></div></div>
    <div class="pie"><button class="boton suave ancho" data-a="fueAyer" data-v="">${t().otraCosa}</button></div>`;
}

const genteBotones = () => `<button data-a="gente" data-v="-1" ${S.gente < 2 ? 'disabled' : ''} aria-label="−1">${ico('minus')}</button>${V.cuantos ? `<form data-f="cuantos"><input name="x" inputmode="numeric" maxlength="3" value="${S.gente}" aria-label="${t().tCuantos}" autocomplete="off" enterkeyhint="done"></form>` : `<button class="cuantas" data-a="cuantos">${t().personas(S.gente)}</button>`}<button data-a="gente" data-v="1" ${S.gente >= 100 ? 'disabled' : ''} aria-label="+1">${ico('plus')}</button>`;
const paso = (x) => conAgua(x[N()], S.gente, num);
// ¿Ya tienen esto para el plato? Lo que marcaron o lo que ya compraron.
function enCasa(id, x) {
  const p = pedido(id);
  if (!p) { // sin pedir todavía: solo cuenta lo comprado que sobra de los demás platos
    if (V.tengo.includes(x) || x[0] === '*' || !S.despensa[x]) return V.tengo.includes(x);
    const usan = necesita(S.pedidos.map((y) => ({ id: suPlato(y), fuera: y.fuera })), S.gente)[x]?.q || 0;
    return S.despensa[x].q - usan >= PLATOS[id].i.filter((y) => y[0] === x).reduce((s, y) => s + y[1], 0) * S.gente / 4 - .01;
  }
  if (p.fuera.includes(x)) return !p.quito?.includes(x);
  if (x[0] === '*') return !!S.suyosHay[`${id}|${x.slice(1)}`];
  return !!S.despensa[x] && !(necesita(S.pedidos.filter((y) => y.d <= p.d).map((y) => ({ id: suPlato(y), fuera: y.fuera })), S.gente)[x].q - S.despensa[x].q > .01);
}
function verPlato() {
  const id = V.plato, p = PLATOS[id];
  const falta = [...p.i.map((x) => x[0]), ...(p.compra || []).map((x) => `*${x.k}`)].filter((x) => !enCasa(id, x));
  const enLista = !!pedido(id) && (p.i.length || p.compra?.length), c = CREDITOS[id], d = clave(dia());
  return `<div class="vista plato"><div class="foto">${foto(id)}</div>
    <div class="titulo"><button class="redondo" data-a="atras" aria-label="${t().atras}">${ico('arrow-left')}</button><h1>${esc(nombre(id))}</h1></div><div class="cuerpo">
    ${S.diario[d] === id ? '' : `<button class="boton fuerte" data-a="hacerla">${manana() ? t().haceManana : t().haceHoy}</button>`}
    ${p.g === 'fuera' && !p.propio ? `<p class="nota">${t().yaHecha}</p>` : p.propio ? datosSuyos(p) : `<div class="gente"><span>${minutos(id)}</span>${genteBotones()}</div>
    ${p.p.length ? `<button class="enlace" data-a="aPasos">${t().aPasos}</button>` : ''}
    ${p.i.length ? `<h3>${t().ingredientes}</h3><p class="nota">${t().marca}</p>` : ''}`}
    ${p.propio && !sinAnotar(id) ? `<div class="gente"><span></span>${genteBotones()}</div>` : ''}${p.i.map(([x, q, u, fino]) => { const n = cantidad(x, q, u, S.gente, fino), peso = p.propio && POR_PESO[x] ? S.idioma === 'ko' ? Math.round(q * S.gente / 4 / POR_PESO[x] * 9) / 9 : Math.ceil(q * S.gente / 4 / POR_PESO[x] * 2 - .3) / 2 : 0; return `<button class="cosa" data-a="tengo" data-v="${x}" aria-pressed="${enCasa(id, x)}"><span>${ing(x, n > 1 || !!u)}</span><em>${medir(x, n, u)}${peso ? ` (${medir(x, peso, 'lb')})` : ''}</em></button>`; }).join('')}
    ${(p.compra || []).map((x) => `<button class="cosa" data-a="tengo" data-v="${esc(`*${x.k}`)}" aria-pressed="${enCasa(id, `*${x.k}`)}"><span>${esc(partes(escrito(x))[0])}</span>${partes(escrito(x))[1] ? `<em>${esc(partes(escrito(x))[1])}</em>` : ''}</button>`).join('')}
    ${p.p.length ? `<p class="nota" style="margin-top:10px">${t().siempre}</p>` : ''}
    ${enLista ? `<button class="boton quieto" data-a="tab" data-v="lista">${ico('check')}${t().enlista}</button>` : falta.length ? `<button class="boton quieto" data-a="alista">${ico('basket')}${t().alista(falta.length)}</button>` : ''}
    ${p.p.length ? `<h3 id="pasos">${t().pasos}${window.speechSynthesis ? `<button class="ficha rapido" data-a="oir" aria-pressed="${V.lee}">${ico(V.lee ? 'stop' : 'speaker-high')}${V.lee ? t().callar : t().oir}</button>` : ''}</h3><p class="nota">${t().tocaPaso}${p.p.some((x) => paso(x) !== x[N()]) ? ` ${t().agua(S.gente)}` : ''}</p>
    <ol>${p.p.map((x, k) => `<li><button data-a="paso" data-v="${k}" aria-pressed="${V.pasos.includes(k)}">${paso(x)}</button></li>`).join('')}</ol>${p.i.some((x) => x[0] === 'arroz') && !['arroz_pollo', 'frijol_arroz', 'huevos_arroz'].includes(id) ? `<p class="nota">${t().arroz}</p>` : ''}` : p.i.length || p.compra?.length ? `<p class="nota" style="margin-top:18px">${p.propio ? t().sinReceta : t().hechos}</p>${p.propio ? '' : `<button class="enlace verde" data-a="enCasaLos">${t().enCasaLos}</button>`}` : ''}
    ${c ? `<p class="credito">${t().foto}: ${credito(c)}</p>` : ''}${p.propio ? `<button class="enlace borra" data-a="borrarSuya">${t().borrarSuya}</button>` : ''}</div></div>`;
}
const datosSuyos = (p) => `<h3>${t().nombre}</h3><form class="agrega" data-f="nombre"><input name="x" maxlength="80" value="${esc(p.n[0])}" aria-label="${t().nombre}" autocomplete="off" enterkeyhint="done"><button aria-label="${t().guardar}">${ico('check')}</button></form>
    <h3>${t().deQue}</h3><div class="fichas">${Object.keys(t().de).filter((x) => x !== 'sin').map((x) => `<button class="ficha" data-a="deQue" data-v="${x}" aria-pressed="${p.g === x}">${t().de[x]}</button>`).join('')}<button class="ficha" data-a="deQue" data-v="otro" aria-pressed="${p.g === 'otro'}">${t().otraCosa}</button></div>
    <h3>${t().queCompra}</h3>${suya()?.compra.length ? `<p class="nota">${t().paraEsos(suya().gente || 4)}</p>` : ''}<form class="agrega" data-f="compra"><input name="x" maxlength="400" value="${esc((suya()?.compra || []).join(', '))}" placeholder="${t().ejCompra}" aria-label="${t().queCompra}" autocomplete="off" enterkeyhint="done"><button aria-label="${t().guardar}">${ico('check')}</button></form>
    <label class="enlace">${t().suFoto}<input type="file" accept="image/*" hidden></label>`;

const queDia = (d) => (d === clave(ahora()) ? t().diaHoy : d === clave(sumar(ahora(), 1)) ? t().diaManana : t().dias[new Date(d + 'T12:00').getDay()]);

const sinAnotar = (id) => PLATOS[id].propio && !PLATOS[id].nada && PLATOS[id].g !== 'fuera' && !PLATOS[id].compra.length && !PLATOS[id].i.length;
function verSemana() {
  const p = laSemana(), dias = Object.keys(p), sinLista = dias.filter((d) => !planeado(d) && !sobra(d)), n = dias.length - sinLista.length, otros = dias.some((d) => d > clave(dia()) && planeado(d));
  // La última semana sale completa, para poder anotar el día que faltó.
  const con = [...Object.keys(S.diario).filter((d) => PLATOS[S.diario[d]]), ...Object.keys(S.nada)].filter((d) => d < clave(inicio())).sort(), ultimos = Array.from({ length: 7 }, (_, k) => clave(sumar(inicio(), -1 - k))).filter((d) => d >= con[0]);
  const antes = [...new Set([...ultimos, ...con])].sort().reverse().slice(0, 28), falta = dias.map((d) => p[d]).find(sinAnotar);
  const cuando = (d) => (d === ayerD() ? t().ayer : d === hoyD() ? t().diaHoy : new Date(d + 'T12:00').toLocaleDateString(S.idioma, d > clave(sumar(ahora(), -7)) ? { weekday: 'short', day: 'numeric' } : { day: 'numeric', month: 'short' }));
  return `<div class="vista"><div class="pagina"><div class="arribaq"><h1>${t().tSemana}</h1><button class="redondo" data-a="ajustes" aria-label="${t().ajustes}">${ico('gear-six')}</button></div><p class="nota">${t().pSemana}</p>${dias.filter((d) => d > clave(dia()) && planeado(d)).length > 2 ? `<button class="enlace verde" data-a="sacarSemana">${t().sacarSemana}</button>` : ''}${Array.from({ length: 7 }, (_, k) => clave(sumar(inicio(), k))).map((d) => [d, p[d]]).map(([d, id]) => !id ? `<div class="dia"><span class="nadie"><small>${queDia(d)}</small><strong>${t().noCocinan}</strong></span><button class="cambia" data-a="cambiar" data-v="${d}">${ico('arrows-clockwise')}${t().cambiar}</button></div>` :
    `<div class="dia"><button data-a="abrir" data-v="${id}">${foto(id)}<span><small>${[queDia(d), sinAnotar(id) ? t().faltaAnotar : sobra(d) ? '' : S.comidas.includes(id) || S.diario[d] === id ? minutos(id) : t().nueva].filter(Boolean).join(' · ')}</small><strong>${esc(nombre(id))}</strong></span></button><button class="cambia" data-a="cambiar" data-v="${d}">${ico('arrows-clockwise')}${t().cambiar}</button></div>`).join('')}
    ${antes.length ? `<h3>${t().yaComieron}</h3><div class="platos cuatro">${antes.map((d) => !PLATOS[S.diario[d]] ? `<button data-a="cambiar" data-v="${d}"><div class="vacia">${ico(S.nada[d] ? 'minus' : 'plus')}</div><small>${cuando(d)}</small><span>${S.nada[d] ? t().noCocinaron : t().anotar}</span></button>` : `<button data-a="cambiar" data-v="${d}">${foto(S.diario[d])}<small>${cuando(d)}</small>${PLATOS[S.diario[d]].foto || CREDITOS[S.diario[d]] ? `<span>${esc(nombre(S.diario[d]).replace(/ \(.*\)/, ''))}</span>` : ''}</button>`).join('')}</div>` : ''}</div></div>
    <div class="pie">${n === dias.length && falta ? `<button class="boton quieto" data-a="abrir" data-v="${falta}">${t().faltaUna}</button>` : n === dias.length ? `<button class="boton quieto" data-a="tab" data-v="lista">${ico('check')}${t().listaHecha}</button>` : `<button class="boton fuerte" data-a="listaSemana">${otros ? t().faltanDias(sinLista.length, queDia(sinLista[0])) : n ? t().listaNueva : t().listaSemana}</button>`}</div>${nav()}`;
}

// Escoger el plato de un día, también de uno que ya pasó.
function verTodos() {
  const d = V.elegir, paso = d < hoyD(), sem = paso ? {} : laSemana(), otrosDias = Object.keys(sem).filter((x) => x !== d);
  const fecha = new Date(d + 'T12:00'), puesta = Object.values(sem), sirve = (x) => x !== S.diario[d] && (V.ge || !puesta.includes(x)) && (!V.ge || vale(x, V.ge));
  const l = rotar({ fecha, comidas: S.comidas, diario: S.diario, g: V.ge }).filter((x) => sirve(x) && (paso || V.ge || x !== S.diario[antesDe(d)])), otras = nuevas().filter(sirve), mas = [...CONOCIDAS, ...S.propias.filter((x) => !x.fue).map((x) => x.id)].filter((x) => !S.comidas.includes(x) && sirve(x));
  const grupo = (titulo, ids) => (ids.length ? `<h3>${titulo}</h3><div class="platos">${ids.map((id) => `<button data-a="poner" data-v="${id}">${foto(id).replace('<img', '<img loading="lazy"')}<strong>${CREDITOS[id] || PLATOS[id].foto ? esc(nombre(id)) : ''}</strong><small>${puesta.includes(id) ? queDia(Object.keys(sem).find((x) => sem[x] === id)) : minutos(id)}</small></button>`).join('')}</div>` : '');
  return `<div class="vista"><div class="pagina"><div class="arribaq"><h1>${d === ayerD() ? t().tAyer : paso ? t().comieronEl(fecha.toLocaleDateString(S.idioma, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')) : t().elegirPara.replace('{d}', S.idioma === 'es' && d !== hoyD() && queDia(d) !== t().diaManana ? `el ${queDia(d)}` : queDia(d) === t().dias[fecha.getDay()] ? queDia(d) : queDia(d).toLowerCase())}</h1><button class="redondo" data-a="atras" aria-label="${t().cerrar}">${ico('x')}</button></div>
    ${!S.nada[d] ? `<button class="enlace verde" data-a="nada" data-v="${d}">${d === hoyD() ? t().nadaHoy : t().nada}</button>` : ''}${otrosDias.length ? `<button class="enlace verde" data-a="aTrueque">${t().trueque}</button>` : ''}${tira('deEse', V.ge, t().con)}${!V.ge ? quedo(d) : ''}
    <form class="agrega" data-f="suya"><input name="x" maxlength="80" placeholder="${t().suya}" aria-label="${t().suya}" autocomplete="off" enterkeyhint="done"><button aria-label="${t().guardar}">${ico('plus')}</button></form>
    ${grupo(t().suyas, l)}${V.ge && !l.length && !otras.length && !mas.length ? `<p class="nota">${t().nadaCon}</p>` : ''}
    ${grupo(t().todos, otras)}${mas.length ? `<h3>${t().tambien}</h3><div class="fichas">${mas.map((x) => `<button class="ficha" data-a="poner" data-v="${x}">${esc(nombre(x))}</button>`).join('')}</div>` : ''}
    ${otrosDias.length && !V.ge ? `<h3 id="trueque">${t().trueque}</h3>${otrosDias.map((x) => `<div class="dia"><button data-a="trocar" data-v="${x}">${foto(sem[x])}<span><small>${queDia(x)}</small><strong>${esc(nombre(sem[x]))}</strong></span></button></div>`).join('')}` : ''}</div></div>`;
}

// Un renglón de la lista: [nombre, cuánto comprar]
function renglon(x) {
  if (!x.id) return [x.txt, x.de ? t().para(x.de) : ''];
  if (x.casa) return [ing(x.id, x.q > 1 || !!x.u), medir(x.id, cantidad(x.id, x.q, x.u, 4), x.u)]; // lo que lleva la receta, no lo que se compra
  if (x.hay) return [ing(x.id, x.q > 1 || !!x.u), medir(x.id, x.u && x.u !== 'lb' && x.u !== 't' ? Math.ceil(x.q - .01) : Math.max(.25, Math.round(x.q * 4) / 4), x.u)]; // lo que sobra, sin redondear para arriba
  const { q, u } = paraComprar(x);
  if (u === 'c') return [ing(x.id), `${medir(x.id, Math.ceil(x.q / 20 - .01), 'f')} (${medir(x.id, Math.ceil(x.q - .01), u)})`];
  if (x.id === 'frijol' && u === 'lb' && q > .25) return [ing(x.id), `${medir(x.id, q, u)} (${t().crudos(medir(x.id, Math.ceil(q / 2.5 * 4 - .01) / 4, u))})`];
  if (u === 'lb' && x.u === 't') return [ing(x.id), `${medir(x.id, q, u)}${x.mas ? ` ${t().masDe}` : ''} (${t().seUsa(medir(x.id, Math.ceil(x.q * 4 - .01) / 4, 't'))})`]; // se compra por libra, se usa por taza
  return [ing(x.id, q > 1 || !!u), q ? medir(x.id, q, u) + (x.mas ? ` ${t().masDe}` : '') + (!u && q >= 8 && POR_PESO[x.id] ? ` (${medir(x.id, Math.ceil(q / POR_PESO[x.id] * 2 - .3) / 2, 'lb')})` : '') : ''];
}

// "3 lbs de costilla" → [costilla, 3 lbs]; "chunto 2 libras" → [chunto, 2 libras]
const CUANTO = '[\\d.,/½¼¾]+(?: [\\d/]+)?', DE_QUE = '(?:libras?|lbs?|tazas?|litros?|paquetes?|bolsas?|latas?|botellas?|cajas?|cartone?s?|cart[oó]n|manojos?|docenas?|cucharad(?:it)?as?|onzas?|cups?|packs?|bags?|cans?|bottles?|bunch(?:es)?|dozen|tbsp|tsp|oz|kg|g|l|ml)';
function partes(txt) {
  const a = txt.match(new RegExp(`^(${CUANTO}(?:\\s*${DE_QUE}(?= ))?) +(?:de |of )?(.+)$`, 'i')), b = a || txt.match(new RegExp(`^(\\D+?) +(${CUANTO} *[^\\s\\d]{0,9})$`));
  return !b ? [txt, ''] : a ? [a[2], a[1]] : [b[1], b[2]];
}
const corto = (x) => (x.casa && x.id ? t().ocupan(...renglon(x)) : x.id ? renglon(x).filter(Boolean).join(' ') : x.txt);
// Lo de un puesto; lo que escribieron sin cantidad va junto a lo mismo de otros platos.
function delPuesto(l, g) {
  const k = l.filter((x) => !x.fuera && (x.id || x.ing ? ING[x.id || x.ing][5] : puestoDe(x.txt)) === g), pos = (x) => (x.id || x.ing ? k.findIndex((y) => (y.id || y.ing) === (x.id || x.ing)) : 999);
  return k.map((x, n) => [pos(x), n, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
}

function verLista() {
  const l = laLista();
  const varios = new Set(S.pedidos.map(suPlato)).size > 1; // con más de una comida se dice para cuál es cada cosa
  const fila = (x) => `<div class="fila">${fila1(x)}</div>`, fila1 = (x) => x.otro >= 0 && x.otro === V.edita ? `<form class="agrega" data-f="edita"><input name="x" maxlength="120" value="${esc(x.txt)}" aria-label="${t().corregir}" autocomplete="off" enterkeyhint="done"><button aria-label="${t().guardar}">${ico('check')}</button></form>` : `<button class="cosa" data-a="compra" data-v="${esc(x.clave)}" aria-pressed="${!!x.ok}"><span>${esc(x.suyo ? partes(x.txt)[0] : renglon(x)[0])}${x.de || x.para && varios ? `<small>${esc(x.de || x.para)}</small>` : x.otro >= 0 && (x.ing || puestoDe(x.txt)) ? `<small>${x.ing && l.some((y) => !y.fuera && !(y.otro >= 0) && (y.id || y.ing) === x.ing) ? t().aparte : t().anotaste}</small>` : ''}</span>${x.id ? `<em>${esc(renglon(x)[1]).replace(/ (\(.*\))$/, '<small>$1</small>')}</em>` : x.suyo && partes(x.txt)[1] ? `<em>${esc(partes(x.txt)[1])}</em>` : ''}</button>${x.otro >= 0 ? `<button class="quita" data-a="edita" data-v="${x.otro}" aria-label="${t().corregir}">${ico('pencil-simple')}</button><button class="quita" data-a="quitaOtro" data-v="${x.otro}" aria-label="${t().quitar}">${ico('x')}</button>` : x.ok ? '' : `<button class="quita" data-a="noCompro" data-v="${esc(x.clave)}" aria-label="${t().quitar}">${ico('x')}</button>`}`;
  const basicos = [/aceite|\boil\b|기름|식용유/i, /\bsal\b|\bsalt\b|소금/i, /pimienta|\bpepper\b|후추/i].map((r, k) => !l.some((x) => x.txt && r.test(x.txt)) && t().basicos[k]).filter(Boolean);
  const paraCual = (k) => { const n = [...new Set(S.pedidos.filter((p) => k.some((x) => p.fuera.includes(x.casa))).map((p) => corta(suPlato(p))))]; return varios && n.length === 1 ? esc(n[0]) : ''; };
  const agregar = `<form class="agrega" data-f="otro"><input name="x" maxlength="120" placeholder="${t().agregar}" aria-label="${t().agregar}" autocomplete="off" enterkeyhint="done" value="${esc(V.escrito || '')}"><button aria-label="${t().agregar}">${ico('plus')}</button></form>`;
  const sinCompra = [...new Set(S.pedidos.map(suPlato))].filter(sinAnotar);
  const avisos = sinCompra.map((x) => `<button class="aviso" data-a="abrir" data-v="${x}">${t().faltaDe(esc(nombre(x)))}</button>`).join('');
  if (!l.length && !avisos) return `<div class="vista"><div class="vacio"><h1>${t().vacia}</h1><p>${t().vaciaTxt}</p><button class="boton fuerte" data-a="tab" data-v="semana">${t().irSemana}</button>${agregar}</div></div>${nav()}`;
  const otros = l.filter((x) => x.txt && !x.ing && !puestoDe(x.txt) && !x.fuera), casa = l.filter((x) => x.fuera && !x.hay && !x.quito), quito = l.filter((x) => x.quito), hay = l.filter((x) => x.hay);
  return `<div class="vista"><div class="pagina lista"><h1>${t().tLista}</h1><div class="gente"><span></span>${genteBotones()}</div>${avisos}${casa.length ? `<p class="nota tenia">${t().yaTenes(paraCual(casa))}</p><div class="fichas">${casa.map((x) => `<button class="ficha" data-a="faltaba" data-v="${esc(x.casa || x.id)}">${esc(corto(x))}</button>`).join('')}</div>` : ''}${quito.length ? `<p class="nota tenia">${t().quitadas(paraCual(quito))}</p><div class="fichas">${quito.map((x) => `<button class="ficha" data-a="faltaba" data-v="${esc(x.casa)}">${esc(x.id ? renglon(x)[0] : x.txt)}</button>`).join('')}</div>` : ''}${hay.length ? `<details class="hay" ${V.hay ? 'open' : ''}><summary>${t().quedo(hay.length)}</summary><p class="nota">${t().quedoTxt}</p><div class="fichas">${hay.map((x) => `<button class="ficha" data-a="seAcabo" data-v="${esc(x.suyo || x.id)}">${esc(corto(x))}</button>`).join('')}</div></details>` : ''}${['m', 'c', 't'].map((g) => { const k = delPuesto(l, g); return k.length ? `<h3>${t().donde[g]}</h3>${g === 'c' && S.pedidos.length > 2 ? `<p class="nota">${t().congelar}</p>` : ''}${k.map(fila).join('')}` : ''; }).join('')}
    ${otros.length ? `<h3>${t().otros}</h3>${otros.map(fila).join('')}` : ''}${S.pedidos.length && basicos.length ? `<p class="nota revisa">${t().revisa(juntar(basicos))}</p>` : ''}${agregar}
    ${l.some((x) => x.ok) ? `<button class="enlace" data-a="limpiar">${t().borrar}</button>` : ''}</div></div>
    <div class="pie"><button class="boton fuerte" data-a="mandar" ${l.every((x) => x.ok || x.fuera) ? 'disabled' : ''}>${ico('whatsapp-logo')}${t().mandar}</button></div>${nav()}`;
}

function verAjustes() {
  return `<div class="vista"><div class="pagina"><div class="arribaq"><h1>${t().ajustes}</h1><button class="redondo" data-a="atras" aria-label="${t().cerrar}">${ico('x')}</button></div>
    <h3>${t().idioma}</h3><div class="idiomas">${[['es', 'Español'], ['en', 'English'], ['ko', '한국어']].map(([k, x]) => `<button data-a="idioma" data-v="${k}" aria-pressed="${S.idioma === k}">${x}</button>`).join('')}</div>
    <p>${t().privado}</p>
    ${S.quitados.length ? `<h3>${t().quitados}</h3><p>${juntar(S.quitados.map(nombre))}</p><button class="enlace" data-a="regresar">${t().regresar}</button>` : ''}
    <details class="hay"><summary>${t().creditos}</summary><p class="nota">${t().recorte}</p>${Object.entries(CREDITOS).map(([k, c]) => `<p class="credito" style="margin-top:8px">${nombre(k)}: ${credito(c)}</p>`).join('')}
    <p class="credito">Overlock, Gothic A1 (SIL OFL 1.1) · Phosphor Icons (MIT)</p></details></div></div>`;
}

// `arriba`: true empieza la pantalla desde arriba; un número, desde donde iba.
function pintar({ arriba = false } = {}) {
  const escribe = document.activeElement?.name === 'x';
  V.escrito = app.querySelector('[data-f=otro] input')?.value || '';
  const suyaA = app.querySelector('[data-f=suya] input')?.value;
  document.documentElement.lang = S.idioma;
  const y = app.querySelector('.vista')?.scrollTop || 0, lado = app.querySelector('.tira')?.scrollLeft || 0;
  if (V.lee && !V.plato) callar();
  app.innerHTML = !S.listo ? (V.ayer ? verAyer() : verComidas()) : V.tab === 'ajustes' ? verAjustes() : V.plato ? verPlato() : V.elegir ? verTodos() : V.nuestras ? verComidas() : { hoy, semana: verSemana, lista: verLista }[V.tab]();
  if (V.barra) {
    const b = Object.assign(document.createElement('div'), { className: 'barra', innerHTML: `<span role="status">${esc(V.barra.txt.replace(/(\.{3}|…)\./g, '…'))}</span>${V.barra.antes ? `<button data-a="deshacer">${t().deshacer}</button>` : ''}` });
    const ancla = Object.assign(document.createElement('div'), { className: 'ancla' }); ancla.append(b);
    app.insertBefore(ancla, app.querySelector('.pie') || app.querySelector('nav')); app.querySelector('.vista').classList.add('conbarra');
    const esta = V.barra; clearTimeout(reloj); esta.hasta = esta.hasta || Date.now() + 8000; reloj = setTimeout(() => { if (V.barra === esta) { V.barra = null; ancla.remove(); } }, Math.max(0, esta.hasta - Date.now()));
  }
  if (suyaA && !arriba && app.querySelector('[data-f=suya] input')) app.querySelector('[data-f=suya] input').value = suyaA;
  app.querySelector('.vista').scrollTop = arriba === true ? 0 : arriba || y;
  if (!arriba && app.querySelector('.tira')) app.querySelector('.tira').scrollLeft = lado;
  if (escribe || V.edita >= 0) { const c = app.querySelector(V.edita >= 0 ? '[data-f=edita] input' : '.agrega input'); if (c) { c.focus(); c.setSelectionRange(c.value.length, c.value.length); } }
  if (arriba) nuevo = Date.now();
  try { sessionStorage.setItem(LLAVE, JSON.stringify({ cuando: V.cuando, g: V.g, ya: V.ya, tab: V.tab, plato: V.plato, elegir: V.elegir, pasos: V.pasos, tengo: V.tengo, nuestras: V.nuestras })); } catch { /* sin sesión */ }
  despierto();
}

// Con una receta abierta la pantalla no se apaga: las manos están ocupadas.
let luz = null;
async function despierto() {
  if (!navigator.wakeLock) return;
  if (V.plato && !luz) { luz = 1; try { luz = await navigator.wakeLock.request('screen'); luz.addEventListener('release', () => { luz = null; }); } catch { luz = null; } }
  else if (!V.plato && luz?.release) luz.release();
}

let reloj = 0; // el aviso de abajo se va solo
let nuevo = 0; // cuándo apareció la pantalla actual, para ignorar el segundo toque de un doble toque
function whatsapp(texto) { window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank', 'noopener'); }
function abrir(id) { Object.assign(V, { plato: id, pasos: V.marcas[id] = V.marcas[id] || [], tengo: [], habia: {} }); entrar(); }
// Entra a otra pantalla y recuerda por dónde iba esta.
function entrar() { V.idas.push(app.querySelector('.vista')?.scrollTop || 0); history.pushState({}, ''); pintar({ arriba: true }); }
const alternar = (l, x) => { const k = l.indexOf(x); if (k < 0) l.push(x); else l.splice(k, 1); };

const igual = (y) => y.normalize('NFD').replace(/[\u0300-\u036f]|\s*\(.*\)/g, '').trim().toLowerCase();
const conNombre = (x) => Object.keys(PLATOS).find((y) => PLATOS[y].n.some((z) => igual(z) === igual(x)));
// Agrega una comida por su nombre; si ya la conocemos, es esa. Devuelve cuál.
function comidaSuya(x) {
  let id = conNombre(x);
  if (!id) { const o = { id: `s${Date.now()}`, n: x[0].toUpperCase() + x.slice(1), g: adivinar(x), compra: [] }; id = o.id; S.propias.push(o); propio(o); }
  else if (PLATOS[id].fue) { const o = S.propias.find((y) => y.id === id); delete o.fue; propio(o); }
  return id;
}
function agregarSuya() {
  const c = app.querySelector('[data-f=suya] input'), x = c?.value.trim();
  if (!x) return;
  c.value = ''; const id = comidaSuya(x);
  if (S.comidas.includes(id)) V.barra = { pasos: 0, txt: t().yaEsta(nombre(id)) }; else A.nuestra(id);
}
function ponerNombre(x) {
  const o = suya(), otra = conNombre(x);
  if (!o || x === o.n) return;
  if (otra && otra !== o.id) { V.barra = { pasos: 0, txt: t().yaSeLlama(nombre(otra)) }; return; }
  o.n = x; propio(o); guardar();
}
const suya = () => S.propias.find((x) => x.id === V.plato);
const pasar = (l) => { for (const x of l) S.pasadas[x] = (S.pasadas[x] || 0) + 1; };
// Los pedidos van con su plato: al cambiar dos días de lugar, lo marcado y lo de la lista se va con cada comida.
function mover(a, b) { // lo que estaba en el día b pasa al a, y lo del a al b
  const de = (d) => ({ id: S.diario[d] || S.plan[d], fijo: !!S.diario[d], p: S.pedidos.find((x) => !x.plato && x.d === d), sobra: sobra(d) });
  const A = de(a), B = de(b), pon = (d, x) => {
    delete S.diario[d]; delete S.plan[d];
    if (!x.id || x.sobra) return; // lo que quedó de ayer es solo de ese día
    if (x.fijo || x.p) S.diario[d] = x.id; else S.plan[d] = x.id;
    if (x.p) S.pedidos.push({ ...x.p, d });
  };
  S.pedidos = S.pedidos.filter((x) => x !== A.p && x !== B.p);
  const na = S.nada[a], nb = S.nada[b]; delete S.nada[a]; delete S.nada[b]; if (na && !A.id) S.nada[b] = na; if (nb && !B.id) S.nada[a] = nb;
  pon(a, B); pon(b, A);
}
// Lo fresco que dijeron tener cuenta dos días; el arroz, la harina y lo que dura, dos semanas.
// Lo fresco que dijeron tener para una comida no alcanza también para otra.
const libre = (x) => SECO.includes(x) || !S.pedidos.some((p) => p.fuera.includes(x) && !p.quito?.includes(x));
const hayEnCasa = (x, d) => !!S.dijo[x] && new Date(d + 'T12:00') - S.dijo[x] < (SECO.includes(x) ? 14 : 2.7) * 864e5;
// Lo propuesto para los días que siguen no repite lo que acaban de anotar.
function sinRepetir(d, id) { for (const x of Object.keys(S.plan)) if (S.plan[x] === id && x > d && new Date(x + 'T12:00') - new Date(d + 'T12:00') < 3.5 * 864e5) delete S.plan[x]; }
// Una comida de la casa que perdió su día toma el de una "para variar"; no se cae de la semana sin decir nada.
function recolocar(id) {
  if (!id || !S.comidas.includes(id) || Object.entries({ ...S.plan, ...S.diario }).some(([x, y]) => x >= hoyD() && y === id)) return;
  const x = Object.keys(S.plan).sort().reverse().find((y) => y > clave(dia()) && !S.comidas.includes(S.plan[y]));
  if (x) S.plan[x] = id;
}
// Decidir un día: si ese plato estaba puesto en otro, los dos días se cambian; y lo que falta va a la lista.
// Si ayer no fue eso, hoy no puede haber quedado: se vuelve a preguntar.
function sinSobra(d) { const h = hoyD(); if (d === antesDe(h) && sobra(h)) { delete S.diario[h]; delete S.sobras[h]; } }
function decidir(d, id, fuera = []) {
  const eraNada = !!S.nada[d]; delete S.nada[d]; delete S.sobras[d];
  if (d < hoyD()) { if (S.diario[d] !== id) { sinSobra(d); devolver(d); if (S.vuelto?.[d]?.id === id) usarOtraVez(d, id); else if (d === ayerD()) gastar({ d, plato: id, fuera: [] }); } S.diario[d] = id; sinRepetir(d, id); return; }
  // Entra a la lista lo de hoy y lo de un día que ya estaba en ella. Escoger para otro día no compra nada todavía.
  const iba = S.plan[d];
  const suelto = S.pedidos.find((x) => x.plato === id), aLista = d === clave(dia()) || planeado(d) || !!suelto;
  const otro = [...Object.keys(S.diario), ...Object.keys(S.plan)].find((x) => x !== d && x >= hoyD() && (S.diario[x] || S.plan[x]) === id);
  if (otro && !(eraNada && S.diario[otro])) {
    const enLista = planeado(otro); mover(d, otro);
    if (!enLista && S.diario[otro]) { S.plan[otro] = S.diario[otro]; delete S.diario[otro]; S.pedidos = S.pedidos.filter((x) => x.plato || x.d !== otro); } // la que quitaron queda propuesta, sin comprarla todavía
  }
  const p = S.pedidos.find((x) => !x.plato && x.d === d && S.diario[d] === id);
  S.pedidos = S.pedidos.filter((x) => x === p || (x.plato ? x.plato !== id : x.d !== d));
  S.diario[d] = id; delete S.plan[d]; delete S.pasadas[id];
  const hay = PLATOS[id].i.map((x) => x[0]).filter((x) => hayEnCasa(x, d) && libre(x));
  if (!p) { if (aLista) S.pedidos.push({ d, fuera: [...new Set([...fuera, ...(suelto ? suelto.fuera : hay)])] }); } else p.fuera = [...new Set([...p.fuera, ...fuera])];
  if (iba !== id) recolocar(iba);
}
const copia = () => JSON.stringify(S), lleva = (id) => PLATOS[id].i.length + (PLATOS[id].compra?.length || 0) > 0;
// Dice qué quedó en el día, a dónde se fue lo que había y si la compra ya entró.
const seSolto = (antes) => (JSON.parse(antes).diario[hoyD()] && !S.diario[hoyD()] ? ` ${t().hoyFalta}` : '');
const avisa = (d, antes, iba) => {
  const otro = d >= hoyD() && iba && Object.entries({ ...S.plan, ...S.diario }).find(([x, id]) => x !== d && x >= hoyD() && id === iba)?.[0], q = (x) => { const n = corta(S.diario[x] || S.plan[x]); return n.length > 32 ? `${n.slice(0, 30).trim()}…` : n; };
  V.barra = { pasos: 0, txt: d < hoyD() ? t().anotado + seSolto(antes) : [t().cambiados(queDia(d), q(d)), d !== clave(dia()) && PLATOS[S.diario[d]] && (sinAnotar(S.diario[d]) ? t().faltaDe(q(d)) : !lleva(S.diario[d]) ? '' : planeado(d) ? !otro && t().enLista : t().sinLista), otro && t().cambiados(queDia(otro), q(otro))].filter(Boolean).map((x) => x[0].toUpperCase() + x.slice(1)).join('\n'), antes };
};
function callar() { V.lee = false; window.speechSynthesis?.cancel(); }
// Lo que hay en casa si dijeron "tengo pollo".
const DE_ESO = { pollo: ['pollo', 'pechuga'], res: ['res', 'hueso', 'falda', 'bistec', 'molida'], huevo: ['huevo'], frijol: ['frijol'], pescado: ['mojarra', 'filete', 'atun'], cerdo: ['cerdo', 'chorizo'] };
const tienen = (id, g) => { const es = (x) => (g || []).some((y) => DE_ESO[y]?.includes(x)); return [...PLATOS[id].i.map((x) => x[0]).filter(es), ...(PLATOS[id].compra || []).filter((c) => es(c.ing)).map((c) => `*${c.k}`)]; };
const conOtra = (l, v) => { const n = [...(l || [])]; alternar(n, v); return n.length ? n : null; };

const A = {
  tab(v) { V.edita = -1; V.idas = []; if (V.tab === 'hoy' && !V.plato && !V.elegir && v !== 'hoy') history.pushState({}, ''); Object.assign(V, { tab: v, plato: null, elegir: null, nuestras: false }); pintar({ arriba: true }); },
  nuestra(v) {
    alternar(S.comidas, v); const va = S.comidas.includes(v);
    // La semana ya propuesta no se revuelve: solo cambia el día de la que quitaron, o los de prueba si agregan una.
    for (const [d, id] of Object.entries(S.plan)) if (va ? !S.comidas.includes(id) : id === v) delete S.plan[d];
    S.quitados = S.quitados.filter((x) => x !== v); if (va) V.recien.push(v); else if (S.listo && CON_FOTO.includes(v) && !V.recien.includes(v)) S.quitados.push(v);
    if (va) V.sacadas = V.sacadas.filter((x) => x !== v); else V.sacadas.push(v);
    const queda = !va && Object.keys(S.diario).find((d) => d >= hoyD() && S.diario[d] === v);
    if (queda) V.barra = { pasos: 0, txt: t().sigueEse(nombre(v), queDia(queda).toLowerCase()) };
    guardar(); pintar();
  },
  esa(v) { app.querySelector('[data-f=suya] input').value = ''; A.nuestra(v); },
  siempreSi(d) { const x = S.nada[d]; delete S.nada[d]; if (PLATOS[x.id]) { if (x.p) { S.diario[d] = x.id; S.pedidos.push(x.p); } else S.plan[d] = x.id; } guardar(); pintar({ arriba: true }); },
  nada(d) { const antes = copia(), solto = d < hoyD() && antesDe(hoyD()) === d && sobra(hoyD()); V.barra = { pasos: 0, txt: t().anotado + (solto ? ` ${t().hoyFalta}` : ''), antes }; const habia = { id: S.diario[d] || S.plan[d], p: S.pedidos.find((x) => !x.plato && x.d === d) }; if (d < hoyD()) { sinSobra(d); devolver(d); } S.pedidos = S.pedidos.filter((x) => x !== habia.p); delete S.plan[d]; delete S.diario[d]; S.nada[d] = habia; guardar(); history.back(); },
  nuestras() { V.nuestras = true; V.recien = []; V.sacadas = []; entrar(); },
  sigue() { agregarSuya(); if (!S.listo && S.comidas.length < 4) { V.barra = { pasos: 0, txt: t().primero }; pintar(); return; } if (S.listo) { for (const d of Object.keys(S.diario)) if (d >= hoyD() && V.sacadas.includes(S.diario[d])) V.barra = { pasos: 0, txt: t().sigueEse(nombre(S.diario[d]), queDia(d).toLowerCase()) }; history.back(); } else { V.ayer = true; history.pushState({}, ''); pintar({ arriba: true }); } },
  fueAyer(v) { if (v) S.diario[ayerD()] = v; S.listo = true; S.desde = hoyD(); V.ayer = false; guardar(); pintar({ arriba: true }); },
  deshacer() { if (!V.barra?.antes) return; Object.assign(S, JSON.parse(V.barra.antes)); S.propias.forEach(propio); for (const x of Object.keys(PLATOS)) if (PLATOS[x].propio && !S.propias.some((y) => y.id === x)) delete PLATOS[x]; V.barra = null; guardar(); pintar(); },
  sobras(d) { const antes = copia(); S.diario[d] = S.sobras[d] = S.diario[antesDe(d)]; S.idos = []; delete S.plan[d]; sinRepetir(d, S.diario[d]); S.pedidos = S.pedidos.filter((x) => x.d !== d); guardar(); avisa(d, antes); if (V.elegir) history.back(); else pintar({ arriba: true }); },
  deEse(v) { V.ge = conOtra(V.ge, v); pintar(); },
  oir() {
    if (V.lee) { callar(); pintar(); return; }
    V.lee = true; speechSynthesis.cancel();
    PLATOS[V.plato].p.forEach((x, k, l) => { const u = new SpeechSynthesisUtterance(paso(x).replace(/½/g, { es: ' y media', en: ' and a half', ko: ' 반' }[S.idioma]).replace(/(^| ) y media/g, '$1media')); u.lang = { es: 'es-MX', en: 'en-US', ko: 'ko-KR' }[S.idioma]; u.rate = .9; if (k === l.length - 1) u.onend = () => { if (V.lee) { V.lee = false; pintar(); } }; speechSynthesis.speak(u); });
    pintar();
  },
  de(v) { V.g = conOtra(V.g, v); V.ya = []; pintar(); },
  otras() { pasar(V.tres); V.ya = [...V.ya, ...V.tres]; guardar(); pintar(); },
  decidir(v) { for (const x of tienen(v, V.g)) if (x[0] !== '*') S.dijo[x] = Date.now(); pasar(V.tres.filter((x) => x !== v)); decidir(clave(dia()), v, tienen(v, V.g)); Object.assign(V, { g: null, ya: [] }); guardar(); pintar({ arriba: true }); },
  cambiarla() { A.cambiar(clave(dia())); },
  queda(v) { const d = ayerD(), id = S.diario[d]; if (v === '1') S.comidas.push(id); else { V.barra = { pasos: 0, txt: t().yaNo(nombre(id)), antes: copia() }; S.quitados.push(id); } S.probadas = [d]; S.idos = []; guardar(); pintar(); },
  avisar() { const m = manana(); whatsapp(t().aviso(nombre(S.diario[clave(dia())]), m)); },
  regresa(v) {
    const antes = copia(), [i] = S.idos; let d;
    if (v) { // no la hicieron: lo que se había descontado regresa y el plato pasa al primer día sin decidir
      const fuera = S.uso[i.d]?.fuera || []; devolver(i.d, true); sinSobra(i.d); delete S.diario[i.d];
      const ya = pedido(v); d = ya ? ya.d : Object.keys(laSemana()).find((x) => !S.diario[x]);
      if (!ya) { S.pedidos.push({ d: hoyD(), plato: v, fuera }); if (d) decidir(d, v); }
    }
    V.barra = { pasos: 0, txt: d ? `${t().cambiados(queDia(d), corta(v))} ${t().enLista}` : t().anotado, antes };
    S.idos = []; guardar(); pintar();
  },
  hacerla() { const antes = copia(), d = clave(dia()), iba = S.diario[d] || S.plan[d]; decidir(d, V.plato, V.tengo); avisa(d, antes, iba); V.tab = 'hoy'; guardar(); V.plato = V.elegir = null; V.nuestras = false; V.idas = []; pintar({ arriba: true }); },
  deQue(v) { const o = suya(); o.g = v; propio(o); guardar(); pintar(); },
  borrarSuya() {
    const id = V.plato, o = suya(); V.barra = { pasos: 0, txt: t().borrada(o.n), antes: copia() };
    o.fue = true; propio(o); S.comidas = S.comidas.filter((x) => x !== id);
    for (const p of [S.diario, S.plan]) for (const d of Object.keys(p)) if (d >= hoyD() && p[d] === id) { delete p[d]; S.pedidos = S.pedidos.filter((x) => x.plato || x.d !== d); }
    S.pedidos = S.pedidos.filter((x) => x.plato !== id); guardar(); history.back();
  },
  // Los tamales que venden hechos, pero en esta casa los hacen: queda como comida suya, con lo que lleva.
  enCasaLos() {
    const v = V.plato, id = comidaSuya(t().deCasa(corta(v))), cambia = (x) => (x === v ? id : x);
    S.comidas = [...new Set([...S.comidas.map(cambia), id])];
    for (const p of [S.diario, S.plan]) for (const d of Object.keys(p)) if (d >= hoyD()) p[d] = cambia(p[d]);
    for (const p of S.pedidos) if (p.plato) p.plato = cambia(p.plato);
    V.plato = id; guardar(); pintar({ arriba: true });
  },
  aTrueque() { V.ge = null; pintar(); document.getElementById('trueque').scrollIntoView({ behavior: 'smooth' }); },
  aPasos() { document.getElementById('pasos').scrollIntoView({ behavior: 'smooth' }); },
  abrir,
  atras() { history.back(); },
  ajustes() { V.antes = V.tab; V.tab = 'ajustes'; entrar(); },
  idioma(v) { S.idioma = v; guardar(); pintar(); },
  regresar() { S.quitados = []; guardar(); pintar(); },
  cuantos() { V.cuantos = true; pintar(); const c = app.querySelector('[data-f=cuantos] input'); c.focus(); c.select(); },
  gente(v) { V.cuantos = false; const n = S.gente, mas = Number(v) > 0; S.gente = mas ? (n < 12 ? n + 1 : Math.min(100, Math.floor(n / 5) * 5 + 5)) : n > 15 ? Math.ceil(n / 5) * 5 - 5 : n > 12 ? 12 : Math.max(1, n - 1); guardar(); pintar(); },
  tengo(v) {
    const p = pedido(V.plato);
    if (!p) { if (!V.tengo.includes(v) && enCasa(V.plato, v)) { V.habia[v] = S.despensa[v]; delete S.despensa[v]; } else if (V.habia[v] && !S.despensa[v]) { S.despensa[v] = V.habia[v]; delete V.habia[v]; } else alternar(V.tengo, v); }
    else if (p.quito?.includes(v)) alternar(p.quito, v);
    else if (p.fuera.includes(v)) alternar(p.fuera, v);
    else if (enCasa(V.plato, v)) { const [l, k] = v[0] === '*' ? [S.suyosHay, `${V.plato}|${v.slice(1)}`] : [S.despensa, v]; V.habia[v] = l[k]; delete l[k]; } // lo habían comprado, pero no hay
    else if (V.habia[v]) { const [l, k] = v[0] === '*' ? [S.suyosHay, `${V.plato}|${v.slice(1)}`] : [S.despensa, v]; l[k] = V.habia[v]; delete V.habia[v]; } // se tocó por error: vuelve lo comprado
    else { p.fuera.push(v); if (v[0] !== '*') { S.dijo[v] = Date.now(); S.cuanto[v] = necesita([{ id: V.plato }], S.gente)[v].q; } }
    if (p && !p.fuera.includes(v)) delete S.dijo[v];
    guardar(); pintar();
  },
  alista() {
    const d = clave(dia());
    const antes = copia(), id = V.plato, suDia = Object.entries(laSemana()).find((x) => x[1] === id)?.[0];
    if (suDia) { S.diario[suDia] = id; delete S.plan[suDia]; S.pedidos.push({ d: suDia, fuera: [...V.tengo] }); avisa(suDia, antes); } else S.pedidos.push({ d, plato: id, fuera: [...V.tengo] });
    guardar(); pintar();
  },
  paso(v) { alternar(V.pasos, Number(v)); pintar(); },
  cambiar(d) { V.elegir = d; V.ge = null; entrar(); },
  poner(id) { const antes = copia(), d = V.elegir, iba = S.diario[d] || S.plan[d], otro = Object.entries(d >= hoyD() ? laSemana() : {}).find(([x, y]) => x !== d && y === id)?.[0]; decidir(d, id); avisa(d, antes, iba || otro && laSemana()[otro]); guardar(); history.back(); },
  trocar(d) { const antes = copia(), a = V.elegir, id = laSemana()[d]; const s = sobra(a), h = clave(dia()), iba = S.diario[a] || S.plan[a]; mover(a, d); if (!S.diario[a] && !S.plan[a]) S.plan[a] = laSemana()[a]; if (a === h || s) decidir(a, id); if (d === h && iba) decidir(d, iba); if (S.plan[a]) { S.diario[a] = S.plan[a]; delete S.plan[a]; } avisa(a, antes, s || !iba ? laSemana()[d] : iba); if (noCocinan(d)) V.barra.txt += `\n${queDia(d)[0].toUpperCase() + queDia(d).slice(1)}: ${t().noCocinan.toLowerCase()}.`; guardar(); history.back(); },
  sacarSemana() { // los otros días siguen escogidos, pero ya no se compran
    const antes = copia(), h = clave(dia());
    S.pedidos = S.pedidos.filter((p) => p.d <= h || p.plato);
    V.barra = { pasos: 0, txt: t().sacada, antes }; guardar(); pintar();
  },
  listaSemana() {
    const antes = copia(), habia = laLista().filter((x) => !x.ok && !x.fuera);
    // Para otra semana no se cuenta con lo fresco de hace días.
    for (const [x, y] of Object.entries(S.despensa)) { y.visto = false; if (!SECO.includes(x) && Date.now() - y.cuando > 4 * 864e5) delete S.despensa[x]; }
    // Si dijeron tener arroz para un plato, vale para otro igual, no para toda la semana.
    const usado = {}, alcanza = (id, x) => { usado[x] = (usado[x] || 0) + necesita([{ id }], S.gente)[x].q; return !S.cuanto[x] || usado[x] <= S.cuanto[x] * 2; };
    let sinDatos = false;
    for (const [d, id] of Object.entries(laSemana())) if (!planeado(d) && !sobra(d)) {
      sinDatos = sinDatos || sinAnotar(id);
      S.diario[d] = id;
      S.pedidos = S.pedidos.filter((p) => p.plato !== id);
      S.pedidos.push({ d, fuera: PLATOS[id].i.map((x) => x[0]).filter((x) => SECO.includes(x) && hayEnCasa(x, d) && alcanza(id, x)) });
    }
    guardar(); V.barra = { pasos: 0, txt: t().agregadas(Math.max(0, cuantasFaltan() - habia.length), laLista().some((x) => x.id && habia.some((y) => y.id === x.id && y.q < x.q - .01)), sinDatos), antes }; A.tab('lista');
  },
  compra(v) {
    const x = laLista().find((y) => y.clave === v);
    const fila = () => app.querySelector(`.cosa[data-v="${CSS.escape(v)}"]`)?.getBoundingClientRect().top, alto = fila();
    if (x.suyos) for (const k of x.suyos) { if (x.ok) delete S.suyosHay[k]; else S.suyosHay[k] = { visto: true, cuando: Date.now(), gente: S.gente }; }
    if (x.otro >= 0) S.otros[x.otro].ok = !x.ok; else for (const o of S.otros) if (mismo(x, o.txt)) o.ok = !x.ok;
    if (x.suyos && x.ing) { if (x.ok) delete S.dijo[x.ing]; else S.dijo[x.ing] = Date.now(); } // sin cantidad: vale también si cambian de comida
    else if (!x.id) { /* solo lo escrito */ } else if (x.ok) { const y = S.despensa[x.id]; y.q = Math.max(0, y.q - y.rinde); y.visto = false; }
    else { const y = S.despensa[x.id], c = paraComprar(x); S.despensa[x.id] = { q: (y?.q || 0) + c.rinde, rinde: c.rinde + (y?.visto ? y.rinde : 0), ultimo: x.q + (y?.visto ? y.ultimo : 0), u: x.u, visto: true, cuando: Date.now() }; }
    guardar(); pintar();
    if (alto !== undefined && fila() !== undefined) app.querySelector('.vista').scrollTop += fila() - alto; // que no se mueva bajo el dedo
  },
  seAcabo(v) { V.barra = { pasos: 0, txt: t().quitaste(S.despensa[v] ? ing(v) : v.slice(v.indexOf('|') + 1)), antes: copia() }; delete S.despensa[v]; delete S.suyosHay[v]; V.hay = true; guardar(); pintar(); },
  faltaba(v) { if (v[0] !== '*' && !S.pedidos.some((p) => p.quito?.includes(v))) for (const k of Object.keys(S.suyosHay)) { const [id, c] = k.split('|'); if (!S.suyosHay[k].visto && PLATOS[id]?.compra?.some((y) => y.k === c && y.ing === v)) delete S.suyosHay[k]; }
    if (!S.pedidos.some((p) => p.quito?.includes(v)) && S.despensa[v] && !S.despensa[v].visto) delete S.despensa[v]; delete S.dijo[v]; for (const p of S.pedidos) for (const k of ['fuera', 'quito']) if (p[k]) p[k] = p[k].filter((x) => x !== v); guardar(); pintar(); },
  noCompro(v) { // no lo van a comprar: sale de la lista y queda arriba por si se arrepienten
    const antes = copia(), x = laLista().find((y) => y.clave === v), k = [x.id, ...(x.suyos || []).map((y) => `*${y.slice(y.indexOf('|') + 1)}`)].filter(Boolean);
    for (const p of S.pedidos) for (const y of k) if (!p.fuera.includes(y) && (y[0] === '*' ? x.suyos.includes(`${suPlato(p)}|${y.slice(1)}`) : PLATOS[suPlato(p)].i.some((z) => z[0] === y))) { p.fuera.push(y); (p.quito = p.quito || []).push(y); }
    V.barra = { pasos: 0, txt: t().quitaste(renglon(x)[0]), antes };
    const otra = [...app.querySelectorAll('.fila .cosa')].find((y, i, l) => l[i - 1]?.dataset.v === v || !l[i + 1] && y.dataset.v !== v)?.dataset.v, donde = () => app.querySelector(`.cosa[data-v="${CSS.escape(otra || '')}"]`)?.getBoundingClientRect().top, alto = donde();
    guardar(); pintar();
    if (alto !== undefined && donde() !== undefined) app.querySelector('.vista').scrollTop += donde() - alto; // lo de abajo no se mueve bajo el dedo
  },
  edita(k) { V.edita = Number(k); pintar(); },
  quitaOtro(k) { V.edita = -1; const antes = copia(), [o] = S.otros.splice(Number(k), 1); V.barra = { pasos: 0, txt: t().quitaste(o.txt), antes }; guardar(); pintar(); },
  limpiar() { V.barra = { pasos: 0, txt: t().quitado, antes: copia() }; S.otros = S.otros.filter((x) => !x.ok); for (const y of [...Object.values(S.despensa), ...Object.values(S.suyosHay)]) y.visto = false; guardar(); pintar(); },
  mandar() {
    const l = laLista().filter((x) => !x.ok && !x.fuera), linea = (x) => `- ${renglon(x).filter(Boolean).join(': ')}`;
    whatsapp([`*${t().paraMandar}*`, ...['m', 'c', 't'].flatMap((g) => { const k = delPuesto(l, g); return k.length ? ['', `*${t().donde[g]}*`, ...k.map(linea)] : []; }), ...(l.some((x) => !x.id && !x.ing && !puestoDe(x.txt)) ? ['', ...l.filter((x) => !x.id && !x.ing && !puestoDe(x.txt)).map(linea)] : [])].join('\n'));
  },
  grupo() { whatsapp([`*${t().votoIni(manana())}*`, ...V.tres.map((x, k) => `${k + 1}. ${nombre(x)}`), t().votoFin].join('\n')); },
};

// Pasear por la app no quita el "Deshacer"; hacer otra cosa, sí.
const QUEDA = ['deshacer', 'tab', 'atras', 'aPasos', 'paso', 'oir', 'cambiar', 'cambiarla', 'nuestras', 'ajustes', 'sigue', 'aTrueque'];
// Quien toca dos veces seguidas en el mismo lugar quiere una sola cosa.
const UNA = ['nuestra', 'noCompro', 'quitaOtro', 'compra', 'tengo', 'faltaba', 'seAcabo', 'paso', 'de', 'deEse', 'edita'];
let toque = { cuando: 0 };
app.addEventListener('click', (e) => {
  if (Date.now() - nuevo < 350) return;
  const b = e.target.closest('[data-a]'), doble = e.detail > 0 && Date.now() - toque.cuando < 400 && Math.abs(e.clientX - toque.x) + Math.abs(e.clientY - toque.y) < 24;
  toque = { cuando: Date.now(), x: e.clientX, y: e.clientY };
  if (doble && UNA.includes(b?.dataset.a)) return;
  if (b && b.tagName !== 'FORM' && !e.target.closest('a')) {
    if (V.barra && (!QUEDA.includes(b.dataset.a) || b.dataset.a !== 'deshacer' && ++V.barra.pasos > 1)) { V.barra = null; app.querySelector('.ancla')?.remove(); } // dura un cambio de pantalla
    A[b.dataset.a](b.dataset.v);
  }
});
// Sin cantidad y ya pedido por una receta: no hace falta otro renglón.
const yaPuesta = (y) => { const c = leerCosa(y); return !c.q && laLista().some((z) => !z.ok && !z.fuera && !(z.otro >= 0) && (c.id ? (z.id || z.ing) === c.id : z.txt && igual(z.txt) === igual(y))); };
function ponerCuantos(x) { V.cuantos = false; const n = parseInt(x, 10); if (n > 0) S.gente = Math.min(100, n); if (n > 100) V.barra = { pasos: 0, txt: t().hasta }; document.activeElement?.blur(); guardar(); pintar(); }
app.addEventListener('submit', (e) => {
  e.preventDefault();
  const c = e.target.x, x = c.value.trim(), que = e.target.dataset.f;
  V.barra = null;
  if (que === 'cuantos') { ponerCuantos(x); return; }
  if (que === 'edita') { const antes = copia(), o = S.otros[V.edita]; V.edita = -1; if (!partir(x).length) { c.blur(); A.quitaOtro(S.otros.indexOf(o)); return; } if (yaPuesta(x) || S.otros.some((z) => z !== o && igual(z.txt) === igual(x))) { S.otros.splice(S.otros.indexOf(o), 1); V.barra = { pasos: 0, txt: t().yaVa(x), antes }; } else o.txt = partir(x).join(', '); guardar(); c.blur(); pintar(); return; }
  if (que === 'nombre') { c.blur(); if (x) ponerNombre(x); pintar(); return; }
  if (que === 'compra') { const o = suya(); if (!o.compra.length || !o.gente) o.gente = S.gente; o.compra = partir(x); propio(o); c.blur(); guardar(); pintar(); return; }
  if (que === 'suya') {
    if (V.elegir) { if (x) { const antes = copia(), id = comidaSuya(x); if (PLATOS[id].propio && !S.comidas.includes(id)) S.comidas.push(id); A.poner(id); if (V.barra) V.barra.antes = antes; } return; }
    agregarSuya(); pintar(); const i = app.querySelector('.agrega input'); i.value = ''; i.focus({ preventScroll: true }); return;
  }
  const puestas = [];
  for (const y of partir(x)) {
    if (yaPuesta(y)) { V.barra = { pasos: 0, txt: t().yaVa(y) }; continue; }
    const ya = S.otros.find((z) => igual(z.txt) === igual(y)); if (ya && !ya.ok) V.barra = { pasos: 0, txt: t().yaVa(y) }; else { if (ya) ya.ok = false; else S.otros.push({ txt: y }); puestas.push(y); } }
  if (puestas.length && !V.barra) V.barra = { pasos: 0, txt: t().seAgrego(puestas.join(', ')) };
  guardar();
  if (x && !puestas.length && !V.barra) V.barra = { pasos: 0, txt: t().nadaPuso };
  c.value = ''; c.focus(); pintar();
  const campo = app.querySelector('[data-f=otro]')?.getBoundingClientRect(), aviso = app.querySelector('.barra')?.getBoundingClientRect(); // que el aviso no tape donde escriben
  if (campo && aviso && campo.bottom > aviso.top - 8) app.querySelector('.vista').scrollTop += campo.bottom - aviso.top + 8;
});
// Mientras escriben el nombre salen las que ya existen y se parecen.
app.addEventListener('input', (e) => {
  if (e.target.form?.dataset.f !== 'suya') return;
  const x = igual(e.target.value), l = x.length < 3 ? [] : Object.keys(PLATOS).filter((y) => !PLATOS[y].fue && PLATOS[y].n.some((n) => ` ${igual(n)}`.includes(` ${x}`)) && (V.elegir ? y !== S.diario[V.elegir] : !S.comidas.includes(y))).slice(0, 5);
  e.target.form.parentNode.querySelector('.parecidas')?.remove();
  if (l.length) e.target.form.insertAdjacentHTML('afterend', `<div class="fichas parecidas">${l.map((y) => `<button class="ficha" data-a="${V.elegir ? 'poner' : 'esa'}" data-v="${y}">${esc(corta(y))}</button>`).join('')}</div>`);
  if (l.length && !V.elegir) app.querySelector('.vista').scrollTop = 1e6; // la casilla está hasta abajo
});
// Lo que escriben en una comida suya se guarda al escribir: no hace falta tocar el cheque.
app.addEventListener('input', (e) => {
  const que = e.target.form?.dataset.f, o = suya();
  if (que === 'compra' && o) { if (!o.compra.length || !o.gente) o.gente = S.gente; o.compra = partir(e.target.value); propio(o); guardar(); }
});
app.addEventListener('change', (e) => { if (e.target.form?.dataset.f === 'cuantos' && V.cuantos) ponerCuantos(e.target.value); if (e.target.form?.dataset.f === 'nombre' && e.target.value.trim()) ponerNombre(e.target.value.trim()); });
window.addEventListener('popstate', () => {
  if (V.nuestras) agregarSuya();
  if (V.tab === 'ajustes') V.tab = V.antes || 'hoy';
  else if (V.plato) V.plato = null;
  else if (V.elegir) V.elegir = null;
  else if (V.nuestras) V.nuestras = false;
  else if (V.ayer) V.ayer = false;
  else V.tab = 'hoy';
  pintar({ arriba: V.idas.pop() || true });
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  const m = momento();
  if (m.cuando !== V.cuando || m.noche !== V.noche) { Object.assign(V, m, { ya: [], g: null, marcas: {} }); pintar(); } else despierto();
});

// La foto de una comida suya se guarda chica, solo en este teléfono.
app.addEventListener('change', async (e) => {
  if (e.target.type !== 'file' || !e.target.files[0]) return;
  const o = suya(), img = await createImageBitmap(e.target.files[0], { imageOrientation: 'from-image' }).catch(() => null);
  if (!img || !o) return;
  const k = Math.min(1, 640 / Math.max(img.width, img.height)), c = Object.assign(document.createElement('canvas'), { width: img.width * k, height: img.height * k });
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  o.foto = c.toDataURL('image/jpeg', .72); propio(o); guardar(); pintar();
});

pintar();
