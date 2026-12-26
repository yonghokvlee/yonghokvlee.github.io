// Qué parte de cada pieza se cose en cada paso. "pieza:lado,lado"; "#pinza" es una marca; "r." es una pieza que se corta con regla.
import { caja } from './geom.js';
const CC = 'delantero:costado trasero:costado', HO = 'delantero:hombro trasero:hombro', MA = 'delantero:sisa trasero:sisa manga:sisa', RU = 'delantero:ruedo trasero:ruedo', ES = 'delantero:escote trasero:escote', CI = 'delantero:cintura trasero:cintura';
const PU = ['', HO, ES + ' r.cuelloTira', MA, RU + ' manga:ruedo'];
const GUIA = {
  blusa: ['delantero:#pinza', HO, MA, CC + ' manga:lado', RU], capucha: ['', 'canguro:boca', HO + ' manga:sisa', 'capucha:nuca,orilla', 'capucha:pie ' + ES, CC + ' manga:lado', 'r.puno r.bandaRuedo:arriba'],
  pantalonVestir: ['vistaBragueta: r.pretina r.vivo', 'delantero:#pinza trasero:#pinza', 'trasero:#bolsa r.vivo r.bolsaTrasera', 'delantero:bocaBolsa bolsaAdelante:bocaBolsa', 'vistaBolsa:orilla bolsaAtras:orilla bolsaAdelante:orilla', 'forroDelantero:costado,cintura,entrepierna', 'delantero:tiro vistaBragueta:tiro', 'delantero:#costuraJ r.tapaBragueta', 'delantero:costado,entrepierna trasero:costado,entrepierna', 'trasero:tiro', CI + ' r.pretina r.trabas', 'r.pretina', RU],
  faldaElastico: ['r.panelFalda:lados', 'r.panelFalda:jareta', 'r.panelFalda:elastico', 'r.panelFalda:dobladillo'], gabacha: ['r.bolsa:arriba delantal:#bolsa', 'delantal:sisa', 'delantal:arriba,orilla,ruedo', 'r.tiraCuello r.tiraCintura'],
  pantalon: ['delantero:costado,entrepierna trasero:costado,entrepierna', 'delantero:tiro trasero:tiro', CI, RU], playera: PU, vestidoSuelto: PU,
  paletones: ['r.telaPaletones:abajo', 'r.telaPaletones', 'r.telaPaletones:lados', 'r.telaPaletones:arriba r.pretina:abajo'], camisa: ['bolsa:arriba delantero:#bolsa', 'delantero:vista', HO, 'cuello:orilla,punta', 'cuello:pie ' + ES, 'manga:#abertura,#pliegue r.tiraAbertura', MA, RU + ' manga:ruedo', 'manga:ruedo r.punoCamisa:arriba', 'delantero:#boton,vista r.punoCamisa'],
  vestido: [HO + ' ' + ES, MA, CC + ' r.panelFalda:lados', CI + ' r.panelFalda:arriba', 'trasero:cierre r.panelFalda:abajo'], bata: ['r.bolsaBaja:arriba bolsa:arriba delantero:#bolsa', 'delantero:vista', HO, 'cuello:orilla,punta', 'cuello:pie ' + ES, MA, RU + ' manga:ruedo', 'delantero:#boton,vista'],
  basico: ['delantero:#pinza trasero:#pinza', HO, CC, 'manga:lado delantero:sisa trasero:sisa', 'trasero:cierre', ''],
  filipina: ['r.bolsa:arriba r.bolsaBaja:arriba delantero:#bolsa', HO + ' vistaEscote:hombro vistaEscoteAtras:hombro', 'delantero:escote vistaEscote:escote', MA, CC + ' manga:lado', RU + ' manga:ruedo'],
  jumper: ['delantero:#pinza trasero:#pinza', 'delantero:hombro,escote trasero:hombro,escote r.biesEscote', 'delantero:sisa,costado trasero:sisa,costado', 'r.telaPaletones:abajo', 'r.telaPaletones', CI + ' r.telaPaletones:arriba', 'trasero:cierre r.telaPaletones:lados'],
  chumpa: ['', 'canguro:boca,centro delantero:#bolsa', HO + ' manga:sisa', ES + ' r.cuelloAlto:abajo capucha:nuca,pie', CC + ' manga:lado', 'r.puno r.bandaRuedo:arriba ' + RU, 'delantero:frente'],
  chaleco: ['delantero:', HO, 'delantero:centro,escote,sisa,ruedo trasero:escote,sisa', '', CC, 'trasero:ruedo', 'delantero:#boton'],
  licra: ['', 'delantero:costado,entrepierna trasero:costado,entrepierna', 'delantero:tiro trasero:tiro', CI, RU],
  circular: ['panelCircular:costado', 'panelCircular:cintura r.pretinaElastico', 'r.pretinaElastico', 'panelCircular:ruedo'], faldaRecta: ['delantero:#pinza trasero:#pinza', 'trasero:cierre', CC, CI + ' r.pretina', RU],
};
// Las piezas del paso, una junto a otra y a la misma escala, con la costura en rojo
export function dibujoPaso(prenda, i, r) {
  const puno = prenda === 'camisa' && i === 7 && r.rects.some(q => q.id === 'punoCamisa'); // con puño, la manga no lleva ruedo
  const L = (GUIA[prenda]?.[i] || '').split(' ').filter(x => x && !(puno && x.startsWith('manga'))).map(x => {
    const [id, ls] = x.split(':'), l = ls === undefined ? null : ls.split(',').filter(Boolean);
    if (id.startsWith('r.')) { const q = r.rects.find(z => z.id === id.slice(2)); if (!q) return null; const w = Math.min(q.w, 900), h = q.h, S = { arriba: ['M0 0H' + w], abajo: [`M0 ${h}H${w}`], lados: ['M0 0V' + h, `M${w} 0V${h}`], jareta: [`M0 35H${w * 0.42}M${w * 0.52} 35H${w}`], elastico: [], dobladillo: [`M0 ${h - 30}H${w}`] }, tira = l?.[0] === 'elastico' ? `M${-0.06 * w} 17H${1.06 * w}` : ''; return { w, h, x: 0, y: 0, tira, f: `M0 0H${w}V${h}H0Z`, c: [...(l || []).flatMap(n => S[n] || []), ...(q.id === 'telaPaletones' && i === 1 ? Array.from({ length: Math.floor(w / r.pal.paso) }, (_, k) => `M${((k + 1) * r.pal.paso).toFixed(0)} 0V${h}`) : [])], d: q.id === 'telaPaletones' && i ? Array.from({ length: Math.ceil(w / r.pal.paso) }, (_, k) => `M${(k * r.pal.paso + r.pal.vis).toFixed(0)} 0V${h}`).join('') : '' }; }
    const p = (r.entero || r).piezas.find(z => z.id === id); if (!p) return null; const D = p.doblez ? [1, -1] : [1], pol = (a, s, z = '') => 'M' + a.map(([X, Y]) => `${(X * s).toFixed(0)} ${Y.toFixed(0)}`).join('L') + z, b = caja(D.flatMap(s => p.costura.map(([X, Y]) => [X * s, Y])));
    return { w: b.w, h: b.h, x: b.x0, y: b.y0, f: D.map(s => pol(p.costura, s, 'Z')).join(''), c: (l || []).flatMap(n => n[0] === '#' ? p.marcas.filter(m => m.t === n.slice(1)).flatMap(m => (m.solo || m.t === 'bolsa' && !m.baja && id === 'delantero' ? [1] : D).map(s => pol(m.p, s, m.t === 'bolsa' ? 'Z' : m.t === 'boton' ? 'h1' : ''))) : p.lados.filter(z => z.n === n).flatMap(z => D.map(s => pol(z.p, s)))) };
  }).filter(Boolean);
  if (!L.length) return ''; const G = 70, H = Math.max(...L.map(l => l.h)); let x = 0, s = ''; for (const l of L) { s += `<g transform="translate(${(x - l.x).toFixed(0)} ${((H - l.h) / 2 - l.y).toFixed(0)})"><path class="gp" d="${l.f}"/>${l.d ? `<path class="gp raya" d="${l.d}"/>` : ''}${l.tira ? `<path class="gp raya" d="M0 35H${l.w}"/><path class="tira" d="${l.tira}"/>` : ''}${l.c.length ? `<path class="gc" d="${l.c.join('')}"/>` : ''}</g>`; x += l.w + G; }
  return `<svg class="guia" viewBox="-14 -14 ${(x - G + 28).toFixed(0)} ${(H + 28).toFixed(0)}" aria-hidden="true">${s}</svg>`;
}
