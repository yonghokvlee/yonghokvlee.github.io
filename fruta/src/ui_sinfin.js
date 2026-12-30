// Pantallas del árbol sin fin: el marcador de corazones, la elección del plato y el final de la subida.
import { L, cod } from './textos.js';
import { SINFIN } from './historia_sinfin.js';
import { G, guardar } from './guardar.js';
import { hecho, zonas } from './progreso.js';
import { platoDe } from './platos.js';
import { img } from './ui.js';
import { iconoPlato, caraVerdura } from './vista/cargar.js';
import { son, tocar, nota } from './sonido.js';
import { PODERES, INICIALES, empezar, preparar, ofrecer, comer, sumar, porEncargo } from './sinfin.js';
import { VERDURAS, ENCARGOS, TODOS_ENCARGOS, encargo, lleva } from './encargos.js';
import { PEDIDOS } from './historia_encargos.js';

const S = () => SINFIN[cod], P = () => PEDIDOS[cod];
const COR = '<svg viewBox="0 0 32 30"><path d="M16 27C6 19 2.500 14.500 2.500 9.500 2.500 5 6 2.500 9.500 2.500c3 0 5.300 1.700 6.500 4.300 1.200-2.600 3.500-4.300 6.500-4.300 3.500 0 7 2.500 7 7 0 5-3.500 9.500-13.500 17.500z"/><path class="luz" d="M7.500 9.500q.3-2.600 2.700-3"/></svg>';
export const corazones = (n, tope) => `<div class="cors">${Array.from({ length: tope }, (_, i) => `<i class="${i < n ? '' : 'no'}">${COR}</i>`).join('')}</div>`;
// Los platos que faltan se ganan de dos maneras: cocinándolos en su árbol o juntando pisos, cada uno cuesta un poco más.
const cerrados = () => Object.keys(PODERES).filter((k) => !INICIALES.includes(k) && !hecho(PODERES[k][0]) && !G.sinfin.platos?.includes(k));
const disponibles = () => Object.keys(PODERES).filter((k) => !cerrados().includes(k));
const cuesta = () => 4 + (G.sinfin.platos?.length || 0) * 2;
const nombrePlato = (k) => L.x.plato(...platoDe(PODERES[k][0]));

export function placa(m, c) {
  const E = encargo(c), jefe = m.jefe ? `<div class="vidas">${'<i></i>'.repeat(m.jefe.vidas)}</div>` : '';
  return `${corazones(m.cor, m.corTope)}<div class="cuenta chica">${E ? `<img src="${img('frutas/' + c.enc[0])}" alt=""><span class="pisoN">${lleva(c, m)}<small>&thinsp;/&thinsp;${E.meta[1]}</small></span>` : `<span class="pisoN">${S().piso(m.nivel.sinfin)}</span>`}</div>${jefe}`;
}
// Cuánta fruta falta para el próximo corazón
export function cuadro(ui, m) {
  const c = ui.juego.corrida, E = encargo(c); if (E && !m.terminado) { const k = lleva(c, m); if (k !== ui.vEnc) { ui.vEnc = k; const q = ui.hudEl.querySelector('.pisoN'); if (q) q.firstChild.textContent = k; } if (k >= E.meta[1] && !m.fallo) { m.salva = null; m.cor = Math.max(1, m.cor); m.terminado = true; m.tFin = m.t; m.eventos.push({ tipo: 'completo' }); } }
  const sv = m.salva ? Math.min(3, m.salva.n) : -1; if (sv !== ui.vSv) { ui.vSv = sv; let e = ui.hudEl.querySelector('.salva'); if (sv < 0) e?.remove(); else { if (!e) { ui.hudEl.querySelectorAll('.nota,.cartel,.grito').forEach((q) => q.remove()); ui.hudEl.insertAdjacentHTML('beforeend', `<div class="salva"><b>${S().ultimo}</b><p>${S().ultimoP}</p><div><i></i><i></i><i></i></div></div>`); e = ui.hudEl.lastElementChild; } e.querySelectorAll('i').forEach((q, i) => q.classList.toggle('si', i < sv)); } }
  if (m.cor === ui.vCor && m.cuentaCor === ui.vCC) return; const menos = m.cor < ui.vCor; ui.hudEl.querySelectorAll('.cors i').forEach((e, i) => { const no = i >= m.cor; if (no !== e.classList.contains('no')) { e.classList.toggle('no', no); e.classList.remove('pierde', 'sana'); void e.offsetWidth; e.classList.add(menos ? 'pierde' : 'sana'); } });
  const b = m.nivel.sinfin && ui.hudEl.querySelector('.met b'); if (b) b.style.width = (m.cor >= m.corTope ? 1 : m.cuentaCor / m.paga) * 100 + '%'; ui.vCor = m.cor; ui.vCC = m.cuentaCor;
}
export const letrero = (ui, c) => c.enc ? ui.cartel(P().meta[encargo(c).meta[0]](encargo(c).meta[1]), reglas(encargo(c)).join(' · '), c.piso === 1 ? 2.6 : 1) : ui.cartel(S().piso(c.piso), c.raro ? S().raro[c.raro] : c.piso === 1 ? S().regla : '', c.piso === 1 ? 3 : c.raro ? 2.2 : 1.2);

const reglas = (E) => { const R = P().regla; return [E.luna && R.luna, (E.oscuro || E.raro === 'noche') && R.noche, E.cor === 1 && R.cor, E.limpio && R.limpio, E.sombra && R.sombra, E.ladron && R.ladron, E.duro && R.duro, E.raro && E.raro !== 'noche' && R[E.raro]].filter(Boolean); };
const abierto = (v) => hecho(`r${VERDURAS.indexOf(v) + 1}c`), van = (v) => G.encargos?.[v] || 0;
// La puerta del árbol: subir por gusto, o ver qué necesitan las verduras.
export async function puerta(ui) {
  const jg = ui.juego, mm = jg.m, F = Object.fromEntries(await Promise.all(VERDURAS.map(async (v) => [v, await caraVerdura(v)]))); if (jg.m !== mm) return;
  const t = P(), b = G.sinfin?.mejores[0]?.p; jg.pausa = true; ui.hudEl.innerHTML = ''; son('hoja', { v: 0.6 });
  ui.poner(`<div class="velo"><div class="papel-g piden"><h2>${S().nombre}</h2>${b ? `<p class="viene">${S().tuRecord(b)}</p>` : ''}<button class="b" id="o">${G.subida ? t.sigue : t.libre}</button><h3>${t.titulo}</h3><div class="verdus">${VERDURAS.map((v) => `<button class="verdu${abierto(v) ? '' : ' no'}" data-v="${v}" aria-label="${v}"><img src="${F[v]}" alt=""><span>${ENCARGOS[v].map((_, i) => `<i class="${van(v) > i ? 'si' : ''}"></i>`).join('')}</span></button>`).join('')}</div><button class="b papel" id="m">${L.mapa}</button></div></div>`);
  ui.al('#o', () => entrar(ui)); ui.al('#m', () => ui.telon(() => jg.abrir(`r${G.mapa || 1}m`))); ui.al('.verdu', (e) => { const v = e.dataset.v; if (abierto(v)) pide(ui, v, Math.min(ENCARGOS[v].length - 1, van(v))); else { son('pedido_no', { v: 0.5 }); ui.capa.querySelector('.piden h3').textContent = t.cerrado; } });
}
async function pide(ui, v, i) {
  const jg = ui.juego, t = P(), E = ENCARGOS[v][i], m = jg.m, ic = await Promise.all((E.platos || []).map(async (k) => [k, await iconoPlato(...ruta(k))])); const cara = await caraVerdura(v, 'boca_nervios'); if (jg.m !== m) return; son('hoja', { v: 0.7 });
  ui.poner(`<div class="velo"><div class="papel-g pide"><img class="cara" src="${cara}" alt=""><p class="dice">${t.dice[v][i]}</p><h2>${t.meta[E.meta[0]](E.meta[1])}</h2>${reglas(E).map((q) => `<p class="regla">${q}</p>`).join('')}${ic.length ? `<div class="comiste">${ic.map(([k, s]) => `<img src="${s}" alt="${S().p[k]}">`).join('')}</div><p class="viene chico">${[...new Set(E.platos)].map((k) => S().p[k]).join('. ')}</p>` : ''}<button class="b" id="o">${t.voy}</button><button class="b papel" id="m">${t.luego}</button></div></div>`);
  ui.al('#o', () => ir(ui, v, i)); ui.al('#m', () => puerta(ui));
}
const ir = (ui, v, i) => { const c = porEncargo(v, i, zonas(), Date.now()); ui.telon(() => ui.juego.abrir(c.id, { corrida: c })); };
// Se cumplió o se acabaron los corazones.
async function cierra(ui, c, m, si) {
  const cara = await caraVerdura(c.enc[0], si ? 'boca_contenta' : 'boca_grita'); if (ui.juego.m !== m) return;
  const jg = ui.juego, t = P(), [v, i] = c.enc, E = encargo(c), k = lleva(c, m), nuevo = si && van(v) === i; if (nuevo) { (G.encargos ||= {})[v] = i + 1; const r = (G.sinfin ||= { mejores: [], n: 0 }); if (cerrados().length) r.suma = (r.suma || 0) + 3; guardar(); }
  const total = VERDURAS.reduce((s, q) => s + van(q), 0), av = Math.min(1, k / E.meta[1]); if (si) tocar('victoria'); jg.pausa = true; ui.hudEl.innerHTML = '';
  ui.poner(`<div class="velo"><div class="papel-g perdida pide"><img class="cara${si ? ' feliz' : ''}" src="${cara}" alt=""><h2>${si ? (total === TODOS_ENCARGOS && nuevo ? t.todos : t.cumplido) : av > 0.8 ? S().casi : S().menos}</h2>${si ? `<div class="verdu sola"><span>${ENCARGOS[v].map((_, q) => `<i class="${van(v) > q ? 'si' : ''}"></i>`).join('')}</span></div>${nuevo && cerrados().length ? `<p class="viene">${t.plato}</p>` : ''}` : `${m.culpa ? culpable(m.culpa) : ''}<div class="avance gr"><i><b style="width:${av * 100}%"></b><em style="left:${av * 100}%;background-image:url(${ui.cabeza(m.animal)})"></em></i></div><p class="viene">${t.meta[E.meta[0]](E.meta[1])} · ${k}/${E.meta[1]}</p>`}<button class="b" id="o">${si ? t.otro : S().otra}</button><button class="b papel" id="m">${L.mapa}</button></div></div>`);
  ui.al('#o', () => (si ? puerta(ui) : ir(ui, v, i))); ui.al('#m', () => ui.telon(() => jg.abrir(`r${G.mapa || 1}m`)));
}
export function entrar(ui, otra) {
  const cu = ui.juego.corrida; if (otra && cu?.enc) return ir(ui, ...cu.enc);
  const jg = ui.juego; let c = !otra && G.subida; const nuevo = !c; if (!c) c = empezar(zonas(), Date.now(), G.sinfin?.mejores[0]?.p || 0, disponibles()); G.subida = c; guardar();
  if (c.platos.length && !nuevo) ui.telon(() => jg.abrir(c.id, { corrida: c })); else elegir(ui, c, c.desde ? S().arriba(c.desde) : S().antes); // la primera vez se come antes de subir
}
// Se elige un plato de tres y se sigue de una vez.
async function elegir(ui, c, titulo) {
  const jg = ui.juego, t = S(), m = jg.m, l = ofrecer(c, disponibles()); jg.pausa = true; G.subida = c; guardar();
  const ic = Object.fromEntries(await Promise.all([...new Set([...l, ...c.platos])].map(async (k) => [k, await iconoPlato(...ruta(k))]))); if (jg.m !== m) return; son('hoja', { v: 0.6 });
  ui.hudEl.innerHTML = ''; ui.poner(`<div class="velo"><div class="papel-g escoge"><h2>${titulo}</h2>${corazones(c.cor, c.tope)}${c.sano ? `<p class="viene presta">${t.sano}</p>` : ''}${c.platos.length ? `<div class="comiste" aria-label="${t.comiste}">${c.platos.map((k) => `<img src="${ic[k]}" alt="${t.p[k]}">`).join('')}</div>` : ''}<p>${t.escoge}</p>${l.map((k, i) => `<button class="plato" data-k="${k}" style="--i:${i}"><img src="${ic[k]}" alt=""><span><b>${t.p[k]}</b><small>${nombrePlato(k)}</small></span></button>`).join('')}<p class="viene">${t.sigue}: ${t.piso(c.piso)}${c.raro ? ' · ' + t.raro[c.raro] : ''}</p></div></div>`);
  ui.al('.plato', (b) => { if (ui.enTelon) return; comer(c, b.dataset.k); G.subida = c; guardar(); b.classList.add('ya'); son('mordida', { v: 0.8 }); nota(c.platos.length, 0.7); ui.telon(() => jg.abrir(c.id, { corrida: c })); });
}
export function descanso(ui, c, m) {
  if (c.enc) { const E = encargo(c); if (lleva(c, m) >= E.meta[1]) return cierra(ui, c, m, true); sumar(c, m); c.piso++; preparar(c); return ui.telon(() => ui.juego.abrir(c.id, { corrida: c })); }
  sumar(c, m); const p = c.piso; c.piso++; preparar(c); return elegir(ui, c, S().listo(p)); }
const ruta = (k) => { const [o, f] = platoDe(PODERES[k][0]); return [+PODERES[k][0][1], `${o}_${f}`]; };
const culpable = (q) => `<p class="culpa">${q[0] === 'verdura' ? `<img src="${img('frutas/' + q[1])}" alt="">` : ''}${S().culpa[q[0]] || ''}</p>`;
export async function final(ui, c, m) {
  if (c.enc) return cierra(ui, c, m, false);
  const jg = ui.juego, t = S(), r = (G.sinfin ||= { mejores: [], n: 0 }), antes = r.mejores[0]?.p || 0; sumar(c, m); G.subida = null;
  const yo = { p: c.piso, f: c.frutas, a: m.animal }; r.n++; r.mejores.push(yo); r.mejores.sort((a, b) => b.p - a.p || b.f - a.f); r.mejores = r.mejores.slice(0, 5);
  // Cada piso subido cuenta para el próximo plato, se pierda como se pierda.
  let q = cerrados(), gana = null; const pc = q.length ? cuesta() : 0; if (q.length) { r.suma = (r.suma || 0) + c.piso - (c.desde || 1); if (r.suma >= pc) { r.suma -= pc; gana = q[0]; (r.platos ||= []).push(gana); q = cerrados(); } } guardar(); const paso = q.length ? [r.suma, cuesta()] : null;
  const ic = await Promise.all([...new Set([...c.platos, ...(gana ? [gana] : [])])].map(async (k) => [k, await iconoPlato(...ruta(k))])), I = Object.fromEntries(ic); if (jg.m !== m) return; const rec = c.piso > antes && antes > 0; if (rec) tocar('victoria');
  jg.pausa = true; ui.hudEl.innerHTML = ''; ui.poner(`<div class="velo"><div class="papel-g"><h2>${rec ? t.record : t.fin}</h2><div class="total">${t.piso(c.piso)}</div>${m.culpa ? culpable(m.culpa) : ''}${!rec && antes > c.piso ? `<p class="viene">${t.falta(antes - c.piso)}</p>` : ''}${c.platos.length ? `<div class="comiste" aria-label="${t.comiste}">${c.platos.map((k) => `<img src="${I[k]}" alt="${t.p[k]}">`).join('')}</div>` : ''}
    ${gana ? `<div class="plato gana2"><img src="${I[gana]}" alt=""><span><b>${t.nuevoPlato}</b><small>${t.p[gana]}</small></span></div>` : paso ? `<div class="avance"><i><b style="width:${Math.min(100, paso[0] / paso[1] * 100)}%"></b></i><p class="viene">${t.faltaPlato(Math.max(1, paso[1] - paso[0]))}</p></div>` : ''}
    <ol class="tabla"><h3>${t.mejor}</h3>${r.mejores.slice(0, innerHeight < 700 ? 3 : 5).map((q, i) => `<li class="${q === yo ? 'yo' : ''}"><i>${i + 1}</i><img src="${ui.cabeza(q.a)}" alt=""><span>${t.piso(q.p)}</span>${t.frutas(q.f)}</li>`).join('')}</ol>
    <div class="fila"><button class="b" id="o">${t.otra}</button><button class="b papel" id="m">${L.mapa}</button></div></div></div>`);
  ui.al('#m', () => ui.telon(() => jg.abrir(`r${G.mapa || 1}m`))); ui.al('#o', () => entrar(ui, true));
}
// Salir a mitad de un piso guarda la subida con los corazones que quedan.
export function dejar(c, m) { if (c.enc) return; c.cor = Math.max(1, m.cor); G.subida = c; guardar(); }
export const etiqueta = () => { const b = G.sinfin?.mejores[0]?.p; return `<small>${S().nombre}${b ? ' · ' + S().tuRecord(b) : ''}</small>${G.subida ? S().seguir : L.entrar}`; };
export const cuida = () => S().cuida; export const salvado = () => S().salvado; export const piso = (n) => `${S().listo(n)}`; export const aviso = () => S().aviso;
// Un árbol o un jefe perdido: qué tan cerca se estuvo, y otra vez con un toque.
export const comoJefe = (z) => S().comoJefe[z];
export async function perdida(ui, m, otra) {
  const jg = ui.juego, t = S(), n = m.nivel, id = n.id, jefe = n.objetivo === 'jefe', cima = n.objetivo === 'cima', av = jefe ? 1 - m.jefe.vidas / m.jefe.vidas0 : cima ? Math.max(0, Math.min(0.98, (n.inicio[1] - (m.cima?.p[0][1] ?? 0)) / Math.abs(n.y0 - n.inicio[1]))) : n.racha ? (m.collares + Math.min(1, m.combo / (n.racha[m.collares] || 1))) / n.racha.length : n.pedido ? m.pedido / n.pedido.length : m.total ? m.frutas / m.total : m.bloques.length ? m.bloques.filter((b) => b.fragil && b.roto).length / m.bloques.filter((b) => b.fragil).length : 0;
  const I = (G.intento ||= {}), antes = I[id] || 0, lejos = antes > 0 && av > antes + 0.02; I[id] = Math.max(antes, av); guardar(); const quedan = n.pedido ? n.pedido.length - m.pedido : m.total - m.frutas, dice = jefe ? t.faltaJefe(m.jefe.vidas) : cima ? (av > 0.6 ? t.faltaArriba : '') : quedan > 0 && m.total && av > 0.35 ? t.faltaban(quedan) : '';
  const presta = m.cor === 0 && (G.fallos?.[1] || 0) >= 2 && m.corTope < 6; jg.pausa = true; ui.hudEl.innerHTML = '';
  // Qué lo tumbó, con cara, y el plato que sigue esperando arriba.
  const lado = L.x.seAcabo[n.ladoB], q = m.cor === 0 && m.culpa, p = platoDe(id), pl = p && !hecho(id) ? await iconoPlato(n.region, `${p[0]}_${p[1]}`) : null; if (jg.m !== m) return;
  const cul = q ? culpable(q) : lado ? `<p class="culpa">${lado}</p>` : '', premio = pl ? `<div class="premio"><img src="${pl}" alt=""><span><small>${t.espera}</small><b>${L.x.plato(...p)}</b></span></div>` : '';
  ui.poner(`<div class="velo"><div class="papel-g perdida"><h2>${lejos ? t.lejos : av > 0.35 ? t.casi : t.menos}</h2>${cul}<div class="avance gr"><i><b style="width:${av * 100}%"></b><em style="left:${av * 100}%;background-image:url(${ui.cabeza(m.animal)})"></em></i></div>${dice ? `<p class="viene">${dice}</p>` : ''}${jefe && t.comoJefe[n.region] ? `<p class="viene truco">${t.comoJefe[n.region]}</p>` : ''}${m.doradas > 0 && !n.diario ? `<p class="viene">${L.x.doradasFin}</p>` : ''}${premio}${presta ? `<p class="viene presta">${COR}${t.presta}</p>` : ''}<button class="b" id="o">${t.otra}</button><button class="b papel" id="m">${t.mapa}</button></div></div>`);
  ui.calma(900); ui.al('#o', () => ui.telon(otra)); ui.al('#m', () => ui.telon(() => jg.abrir(`r${n.diario ? G.mapa || 1 : n.region}m`)));
}
