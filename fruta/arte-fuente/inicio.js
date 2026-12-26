// Primera escena: de noche, dentro de un tronco hueco, un pepino se pinta de banana frente al espejo.
import { blob, oval, curve, ribbon, rng, TAU, trace, mix, rgba } from './base.js';
import { pinta, brush, TINTA, contour } from './tinta.js';
import { G } from './mundo.js';
const VERDE = blob([[-50, -290], [0, -312], [50, -290], [70, -220], [72, -130], [60, -60], [0, -32], [-60, -60], [-72, -130], [-70, -220]]);
const piel = k => { for (const x of [-34, 30]) brush(k, curve([[x, -280], [x * 1.3, -170], [x, -60]]), 9, 'rgba(190,240,120,.45)'); const R = rng(4); for (let i = 0; i < 30; i++) { const x = (R() - .5) * 116, y = -290 + R() * 240; k.fillStyle = 'rgba(20,80,40,.45)'; k.beginPath(); k.arc(x, y, 4.5, 0, TAU); k.fill(); k.fillStyle = 'rgba(220,255,160,.7)'; k.beginPath(); k.arc(x - 1.5, y - 1.5, 2, 0, TAU); k.fill(); } k.fillStyle = 'rgba(255,255,255,.75)'; k.beginPath(); k.ellipse(-46, -238, 8, 24, .1, 0, TAU); k.fill(); };
const nivel = y => ({ p: [[-90, y], ...curve([[-90, y], [-50, y + 10], [-20, y - 6], [14, y + 12], [46, y - 4], [90, y + 6]], 6), [90, 0], [-90, 0]], color: '#ffd02e' });
const pepino = y => g => pinta(g, VERDE, '#4fae3e', { size: 130, line: 8, on: y ? [nivel(y)] : [], detail: piel });
export const INICIO = {
  // Reemplazan a "cuerpo" de pepinos: mismo sitio, del verde al amarillo.
  cuerpo_0: pepino(0), cuerpo_1: pepino(-110), cuerpo_2: pepino(-190), cuerpo_3: pepino(-330),
  espejo: g => { pinta(g, blob([[-120, 0], [-104, -30], [-40, -44], [40, -44], [104, -30], [120, 0], [0, 8]]), '#a8653a', { size: 60, line: 7 }); pinta(g, blob([[-16, -90], [16, -90], [20, -30], [-20, -30]]), '#a8653a', { size: 34, line: 6 });
    pinta(g, oval(0, -280, 156, 206), '#d99a48', { size: 130, line: 8, detail: k => { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; brush(k, [[Math.cos(a) * 128, -280 + Math.sin(a) * 178], [Math.cos(a) * 140, -280 + Math.sin(a) * 190], [Math.cos(a) * 150, -280 + Math.sin(a) * 200]], 6, 'rgba(120,60,30,.45)', .5); } } });
    pinta(g, oval(0, -280, 124, 174), '#a8e0e8', { size: 120, line: 6, depth: .5, detail: k => { k.fillStyle = 'rgba(255,255,255,.5)'; for (const [x, w] of [[-60, 34], [-8, 16]]) { k.beginPath(); k.moveTo(x, -470); k.lineTo(x + w, -470); k.lineTo(x + w - 110, -90); k.lineTo(x - 110, -90); k.fill(); } } });
    for (const [x, y, a] of [[-60, -470, -.5], [0, -490, 0], [60, -470, .5]]) { pinta(g, blob([[x - 20, y + 10], [x - 14, y - 22], [x, y - 36], [x + 14, y - 22], [x + 20, y + 10]]), '#ffc52e', { size: 34, line: 5 }); } },
  cubo: g => { pinta(g, ribbon(curve([[-62, -92], [-50, -150], [0, -172], [50, -150], [62, -92]]), () => 5), '#8a8fb0', { size: 14, line: 4.5 }); pinta(g, blob([[-68, -96], [68, -96], [54, -8], [0, 4], [-54, -8]]), '#9aa4cc', { line: 7, on: [{ p: blob([[-90, -110], [90, -110], [90, -70], [52, -62], [38, -34], [24, -40], [14, -66], [-10, -70], [-22, -46], [-38, -48], [-46, -72], [-90, -76]]), color: '#ffd02e' }] }); pinta(g, oval(0, -96, 68, 17), '#ffd02e', { size: 34, line: 6 }); },
  brocha: g => { pinta(g, ribbon([[0, 80], [0, 50], [0, 20], [0, 0]], t => 9 - 2 * t), '#d9603a', { size: 20, line: 5 }); pinta(g, blob([[-20, -4], [20, -4], [22, -28], [-22, -28]]), '#a8b0d0', { size: 34, line: 5 }); pinta(g, blob([[-22, -26], [22, -26], [28, -60], [12, -84], [0, -76], [-14, -88], [-28, -60]]), '#ffd02e', { size: 44, line: 6 }); },
  vela: g => { pinta(g, blob([[-16, -70], [16, -70], [18, -4], [-18, -4]]), '#fff0d0', { size: 34, line: 5.5 }); pinta(g, blob([[-44, -8], [44, -8], [34, 8], [-34, 8]]), '#d99a48', { size: 30, line: 5.5 }); brush(g, [[0, -70], [1, -78], [0, -86]], 5); },
  llama: g => { pinta(g, blob([[0, -46], [14, -20], [12, -4], [0, 2], [-12, -4], [-13, -18]]), '#ffb02a', { size: 24, line: 0, on: [{ p: oval(0, -8, 7, 11), color: '#fff6c0', soft: 2 }] }); },
};
export const CUARTO_SUELO = 1180;
export function cuarto(g) { // 1536 x 1536, no se repite; el suelo empieza en y = CUARTO_SUELO
  const S = CUARTO_SUELO; G(g, [[0, 0], [1536, 0], [1536, 1536], [0, 1536]], '#6a3a44', { seed: 3, k: 60, dir: 1.5, sombra: '#2a1448', shade: .5 });
  const R = rng(4); for (let i = 0; i < 70; i++) { const x = R() * 1536, y = R() * S, l = 160 + R() * 420; brush(g, curve([[x, y], [x + (R() - .5) * 50, y + l / 2], [x + (R() - .5) * 30, y + l]]), 8 + R() * 14, R() < .55 ? 'rgba(40,14,50,.3)' : 'rgba(230,140,100,.16)', .15); }
  // Ventana redonda con la luna y el arbol de la isla.
  G(g, oval(1090, 420, 232, 232), '#a8653a', { seed: 5, k: 30, sombra: '#3a1a48' }); g.save(); trace(g, oval(1090, 420, 190, 190)); g.clip(); const q = g.createLinearGradient(0, 230, 0, 610); q.addColorStop(0, '#1a2a6a'); q.addColorStop(1, '#5a5ab0'); g.fillStyle = q; g.fillRect(880, 200, 420, 440); for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,246,214,.85)'; g.beginPath(); g.arc(900 + R() * 380, 240 + R() * 260, 1.5 + R() * 2.5, 0, TAU); g.fill(); } G(g, oval(1165, 345, 56, 56), '#fff4d0', { seed: 1, k: 14, sombra: '#c8b890' }); G(g, blob([[860, 640], [900, 560], [1000, 520], [1120, 556], [1240, 530], [1330, 640]]), '#2a3a7a', { seed: 2, k: 22, sombra: '#141a4a' }); g.restore();
  for (const a of [0, Math.PI / 2]) { g.save(); g.translate(1090, 420); g.rotate(a); G(g, [[-196, -9], [196, -9], [196, 9], [-196, 9]], '#a8653a', { seed: 6, k: 14, sombra: '#3a1a48' }); g.restore(); }
  // Luz de luna y de vela.
  g.save(); g.globalCompositeOperation = 'screen'; const l = g.createLinearGradient(1090, 420, 620, 1400); l.addColorStop(0, 'rgba(150,170,255,.4)'); l.addColorStop(1, 'rgba(150,170,255,0)'); g.filter = 'blur(14px)'; g.fillStyle = l; g.beginPath(); g.moveTo(930, 330); g.lineTo(1250, 510); g.lineTo(900, 1536); g.lineTo(280, 1536); g.fill(); g.restore();
  // Estante con frutas de verdad, para copiar el color.
  G(g, [[150, 560], [600, 560], [600, 592], [150, 592]], '#b87245', { seed: 7, k: 18, sombra: '#3a1a48' });
  for (const [x, c, rx, ry] of [[220, '#ff9a26', 40, 46], [310, '#8edb2f', 36, 38], [525, '#f0503c', 40, 40]]) G(g, oval(x, 560 - ry + 4, rx, ry), c, { seed: x, k: 12, sombra: '#5a1a50' }); G(g, blob([[380, 552], [386, 500], [402, 470], [414, 474], [414, 510], [440, 540], [470, 548], [462, 564], [410, 566]]), '#ffd02e', { seed: 8, k: 12, sombra: '#8a4a30' });
  G(g, [[0, S], ...curve([[0, S], [500, S - 14], [1000, S + 6], [1536, S - 8]]), [1536, 1536], [0, 1536]], '#8f4e42', { seed: 9, k: 46, dir: 0, sombra: '#2a1448' });
  for (let i = 0; i < 6; i++) brush(g, curve([[-20, S + 40 + i * 62], [768, S + 52 + i * 60], [1560, S + 36 + i * 64]]), 7, 'rgba(40,14,50,.32)', .6);
}
