// Pantallas del árbol sin fin: el marcador de corazones, la elección del plato y el final de la subida.
import { L, cod } from './textos.js';
import { SINFIN } from './historia_sinfin.js';
import { G, guardar } from './guardar.js';
import { hecho, zonas } from './progreso.js';
import { platoDe } from './platos.js';
import { iconoPlato } from './vista/cargar.js';
import { son, tocar, nota } from './sonido.js';
import { PODERES, INICIALES, nueva, preparar, ofrecer, comer, sumar } from './sinfin.js';

const S = () => SINFIN[cod];
const COR = '<svg viewBox="0 0 32 30"><path d="M16 27C6 19 2.500 14.500 2.500 9.500 2.500 5 6 2.500 9.500 2.500c3 0 5.300 1.700 6.500 4.300 1.200-2.600 3.500-4.300 6.500-4.300 3.500 0 7 2.500 7 7 0 5-3.500 9.500-13.500 17.500z"/><path class="luz" d="M7.500 9.500q.3-2.600 2.700-3"/></svg>';
export const corazones = (n, tope) => `<div class="cors">${Array.from({ length: tope }, (_, i) => `<i class="${i < n ? '' : 'no'}">${COR}</i>`).join('')}</div>`;
const disponibles = () => Object.keys(PODERES).filter((k) => INICIALES.includes(k) || hecho(PODERES[k][0]));
const nombrePlato = (k) => L.x.plato(...platoDe(PODERES[k][0]));

export function placa(m) { return `${corazones(m.cor, m.corTope)}<div class="cuenta chica"><span class="pisoN">${S().piso(m.nivel.sinfin)}</span></div>`; }
// Cuánta fruta falta para el próximo corazón
export function cuadro(ui, m) {
  if (m.cor === ui.vCor && m.cuentaCor === ui.vCC) return; const menos = m.cor < ui.vCor; ui.hudEl.querySelectorAll('.cors i').forEach((e, i) => { const no = i >= m.cor; if (no !== e.classList.contains('no')) { e.classList.toggle('no', no); e.classList.add(menos ? 'pierde' : 'gana'); } });
  const b = m.nivel.sinfin && ui.hudEl.querySelector('.met b'); if (b) b.style.width = (m.cor >= m.corTope ? 1 : m.cuentaCor / m.paga) * 100 + '%'; ui.vCor = m.cor; ui.vCC = m.cuentaCor;
}
export const letrero = (ui, c) => ui.cartel(S().piso(c.piso), c.raro ? S().raro[c.raro] : c.piso === 1 ? S().regla : '', c.piso === 1 ? 3 : c.raro ? 2.2 : 1.2);

export function entrar(ui, otra) {
  const jg = ui.juego; let c = !otra && G.subida; if (!c) c = preparar(nueva(zonas(), Date.now())); G.subida = c; guardar();
  if (c.platos.length) ui.telon(() => jg.abrir(c.id, { corrida: c })); else elegir(ui, c, S().antes); // la primera vez se come antes de subir
}
// Se elige un plato de tres y se sigue de una vez.
async function elegir(ui, c, titulo) {
  const jg = ui.juego, t = S(), m = jg.m, l = ofrecer(c, disponibles()); jg.pausa = true; G.subida = c; guardar();
  const ic = Object.fromEntries(await Promise.all([...new Set([...l, ...c.platos])].map(async (k) => [k, await iconoPlato(...ruta(k))]))); if (jg.m !== m) return; son('hoja', { v: 0.6 });
  ui.hudEl.innerHTML = ''; ui.poner(`<div class="velo"><div class="papel-g escoge"><h2>${titulo}</h2>${corazones(c.cor, c.tope)}${c.platos.length ? `<div class="comiste" aria-label="${t.comiste}">${c.platos.map((k) => `<img src="${ic[k]}" alt="${t.p[k]}">`).join('')}</div>` : ''}<p>${t.escoge}</p>${l.map((k, i) => `<button class="plato" data-k="${k}" style="--i:${i}"><img src="${ic[k]}" alt=""><span><b>${t.p[k]}</b><small>${nombrePlato(k)}</small></span></button>`).join('')}<p class="viene">${t.sigue}: ${t.piso(c.piso)}${c.raro ? ' · ' + t.raro[c.raro] : ''}</p></div></div>`);
  ui.al('.plato', (b) => { if (ui.enTelon) return; comer(c, b.dataset.k); G.subida = c; guardar(); b.classList.add('ya'); son('mordida', { v: 0.8 }); nota(c.platos.length, 0.7); ui.telon(() => jg.abrir(c.id, { corrida: c })); });
}
export function descanso(ui, c, m) { sumar(c, m); const p = c.piso; c.piso++; preparar(c); return elegir(ui, c, S().listo(p)); }
const ruta = (k) => { const [o, f] = platoDe(PODERES[k][0]); return [+PODERES[k][0][1], `${o}_${f}`]; };
export async function final(ui, c, m) {
  const jg = ui.juego, t = S(), r = (G.sinfin ||= { mejores: [], n: 0 }), antes = r.mejores[0]?.p || 0; sumar(c, m); G.subida = null;
  const yo = { p: c.piso, f: c.frutas, a: m.animal }; r.n++; r.mejores.push(yo); r.mejores.sort((a, b) => b.p - a.p || b.f - a.f); r.mejores = r.mejores.slice(0, 5); guardar();
  const ic = await Promise.all([...new Set(c.platos)].map(async (k) => [k, await iconoPlato(...ruta(k))])), I = Object.fromEntries(ic); if (jg.m !== m) return; const rec = c.piso > antes && antes > 0; if (rec) tocar('victoria');
  jg.pausa = true; ui.hudEl.innerHTML = ''; ui.poner(`<div class="velo"><div class="papel-g"><h2>${rec ? t.record : t.fin}</h2><div class="total">${t.piso(c.piso)}</div>${!rec && antes > c.piso ? `<p class="viene">${t.falta(antes - c.piso)}</p>` : ''}${c.platos.length ? `<div class="comiste" aria-label="${t.comiste}">${c.platos.map((k) => `<img src="${I[k]}" alt="${t.p[k]}">`).join('')}</div>` : ''}
    <ol class="tabla"><h3>${t.mejor}</h3>${r.mejores.map((q, i) => `<li class="${q === yo ? 'yo' : ''}"><i>${i + 1}</i><img src="${ui.cabeza(q.a)}" alt=""><span>${t.piso(q.p)}</span>${t.frutas(q.f)}</li>`).join('')}</ol>
    <div class="fila"><button class="b papel" id="m">${L.mapa}</button><button class="b" id="o">${t.otra}</button></div></div></div>`);
  ui.al('#m', () => ui.telon(() => jg.abrir(`r${G.mapa || 1}m`))); ui.al('#o', () => entrar(ui, true));
}
// Salir a mitad de un piso guarda la subida con los corazones que quedan.
export function dejar(c, m) { c.cor = Math.max(1, m.cor); G.subida = c; guardar(); }
export const etiqueta = () => { const b = G.sinfin?.mejores[0]?.p; return `<small>${S().nombre}${b ? ' · ' + S().piso(b) : ''}</small>${G.subida ? S().seguir : L.entrar}`; };
export const cuida = () => S().cuida; export const piso = (n) => `${S().listo(n)}`; export const aviso = () => S().aviso;
