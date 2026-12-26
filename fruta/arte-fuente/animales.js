// Los cuatro protagonistas. Medidas en 1/4 de unidad del juego: 384 = 96 unidades de alto, pies en (0,0), mirando a la derecha.
import { blob, oval, curve, ribbon, TAU } from './base.js';
import { pinta, brush, TINTA } from './tinta.js';

const CREMA = '#ffecc4';
// Extremidad recta que cuelga del hombro o la cadera; el extremo de arriba es redondo para girar sin huecos.
export function brazo(x, y, largo, w, c, mano, o = {}) {
  const h = w / 2, m = o.mano ?? h * 1.18;
  return g => { pinta(g, blob([[x - h * .7, y - h * .7], [x, y - h], [x + h * .7, y - h * .7], [x + h, y], [x + h * .96, y + largo * .55], [x + m, y + largo - m * .6], [x + m * .6, y + largo + m * .3], [x - m * .6, y + largo + m * .3], [x - m, y + largo - m * .6], [x - h * .96, y + largo * .55], [x - h, y]]), c,
    { size: w * 1.25, line: 6, on: mano && [{ p: oval(x, y + largo - m * .1, m * 1.5, m * 1.02), color: mano }], detail: k => { if (o.dedos !== 0) for (const d of [-.32, .32]) brush(k, curve([[x + d * m, y + largo - m * .1], [x + d * m, y + largo + m * .4]], 4), 4.5, 'rgba(59,26,28,.75)'); } }); };
}
export function pierna(x, y, w, c, pie, o = {}) {
  const h = w / 2, f = o.pie ?? 1;
  return g => pinta(g, blob([[x - h * .7, y - h * .7], [x, y - h], [x + h * .7, y - h * .7], [x + h, y], [x + h * .95, -27], [x + h + 13 * f, -21], [x + h + 21 * f, -9], [x + h + 13 * f, -1], [x, 0], [x - h - 3, -1], [x - h - 6, -13], [x - h, -27]]), c,
    { size: w * 1.2, line: 6, on: pie && [{ p: oval(x + 8, 2, w * 1.1, 24), color: pie }], detail: k => { for (const d of [4, 15]) brush(k, curve([[x + h + d - 5, -13], [x + h + d - 7, -3]], 4), 4.5, 'rgba(59,26,28,.75)'); } });
}
export const cola = (x, y, largo, w0, w1, c, on, o = {}) => g => pinta(g, ribbon(curve([[x, y], [x - largo * .33, y], [x - largo * .66, y], [x - largo, y]]), t => (w0 + (w1 - w0) * t) / 2), c, { size: 40, line: 6, on, ...o });
// Brazo estirado hacia arriba para colgarse: pasa por detras de la cabeza y la mano asoma encima.
export const ALTO = 296;
const brazoAlto = (x, y, w, c, mano, incl) => g => { const h = w / 2, X = x + incl, Y = y - ALTO;
  const p = []; // Base en semicirculo y lados rectos: con curvas suaves los tramos largos hacen ondas.
  for (let i = 0; i <= 14; i++) { const q = i / 14 * Math.PI; p.push([x + Math.cos(q) * h, y + Math.sin(q) * h]); }
  const borde = s => Array.from({ length: 30 }, (_, i) => { const f = (i + 1) / 32; return [x + incl * f + s * h * (1 - .3 * f), y - ALTO * f]; });
  pinta(g, [...p, ...borde(-1), ...borde(1).reverse()], c, { size: w * 1.25, line: 6 });
  pinta(g, blob([[X - h * 1.1, Y + 24], [X - h * 1.2, Y - 2], [X - h * .5, Y - h * 1.1], [X + h * .6, Y - h * 1.1], [X + h * 1.25, Y - 1], [X + h * 1.05, Y + 24], [X, Y + 31]]), mano, { size: w * 1.4, line: 6, detail: k => { for (const d of [-.4, .1, .6]) brush(k, curve([[X + d * h, Y - h], [X + d * h, Y - 2]], 4), 4.5, 'rgba(59,26,28,.75)'); } }); };
export const colgado = (a, w, c, mano, xi, xd, y) => { a.colgado = { w, c, mano };
  a.altos = { brazo_d_alto: { padre: 'cuerpo', z: 5.4, eje: [xd, y], mano: [xd - 22, y - ALTO], pinta: brazoAlto(xd, y, w, c, mano, -22) }, brazo_i_alto: { padre: 'cuerpo', z: 5.5, eje: [xi, y], mano: [xi + 24, y - ALTO], pinta: brazoAlto(xi, y, w, c, mano, 24) } }; };
export const oreja = (p, c, on) => g => pinta(g, blob(p), c, { line: 7, on });
const lado = (p, dx) => p.map(([x, y]) => [x + dx, y]);

/* ---------- Nuno, coati ---------- */
const nP = '#f0752a', nO = '#6a2a28';
export const coati = {
  piel: nP,
  partes: {
    cola: { padre: 'cuerpo', z: 0, rot: .75, eje: [-42, -66], pinta: cola(-34, -66, 262, 42, 30, nP, [68, 118, 168, 218, 268].map((d, i) => ({ p: oval(-34 - d, -66, i === 4 ? 26 : 12, 34), color: nO }))) },
    brazo_d: { padre: 'cuerpo', z: 1, rot: -.42, eje: [56, -126], pinta: brazo(56, -126, 58, 32, nP, nO) },
    pierna_d: { padre: 'cuerpo', z: 2, eje: [30, -50], pinta: pierna(30, -50, 42, nP, nO) },
    pierna_i: { padre: 'cuerpo', z: 3, eje: [-28, -50], pinta: pierna(-28, -50, 42, nP, nO) },
    cuerpo: { padre: null, z: 4, eje: [0, -52], pinta: g => pinta(g, blob([[0, -164], [42, -154], [60, -120], [70, -80], [58, -42], [20, -26], [-28, -27], [-62, -44], [-74, -82], [-62, -122], [-40, -154]]), nP, { on: [{ p: blob([[26, -170], [52, -140], [62, -92], [48, -48], [18, -36], [-10, -48], [-18, -92], [-4, -140]]), color: CREMA, soft: 1 }] }) },
    brazo_i: { padre: 'cuerpo', z: 5, rot: .26, eje: [-48, -126], pinta: brazo(-48, -126, 60, 34, nP, nO) },
    oreja_i: { padre: 'cabeza', z: 6, eje: [-72, -322], pinta: oreja([[-106, -304], [-126, -344], [-112, -382], [-74, -390], [-44, -364], [-48, -318]], nP, [{ p: blob([[-94, -320], [-104, -346], [-92, -368], [-72, -370], [-58, -350], [-62, -322]]), color: CREMA }, { p: oval(-78, -338, 14, 19), color: '#ff9c8c', soft: 2 }]) },
    oreja_d: { padre: 'cabeza', z: 6, eje: [52, -338], pinta: oreja([[20, -334], [16, -370], [36, -396], [68, -392], [84, -358], [72, -322]], nP, [{ p: blob([[32, -340], [30, -364], [44, -380], [62, -376], [70, -354], [62, -334]]), color: CREMA }, { p: oval(51, -350, 12, 17), color: '#ff9c8c', soft: 2 }]) },
    cabeza: { padre: 'cuerpo', z: 7, eje: [2, -150], pinta: g => {
      pinta(g, blob([[-20, -362], [-14, -380], [2, -372], [18, -384], [24, -362], [66, -344], [104, -310], [124, -276], [146, -262], [170, -266], [186, -250], [182, -226], [160, -202], [128, -178], [88, -154], [30, -140], [-40, -141], [-98, -160], [-134, -204], [-132, -270], [-92, -330], [-52, -354]]), nP, { line: 8, on: [
        { p: blob([[-96, -190], [-50, -206], [10, -200], [60, -196], [100, -214], [150, -236], [215, -262], [200, -190], [120, -140], [20, -120], [-80, -132]]), color: CREMA, soft: 1 },
        { p: blob([[-46, -244], [-38, -292], [-2, -314], [36, -302], [52, -262], [46, -216], [10, -190], [-30, -204]]), color: CREMA, soft: 1 },
        { p: blob([[70, -252], [76, -296], [98, -310], [122, -288], [136, -254], [122, -218], [92, -206], [74, -222]]), color: CREMA, soft: 1 },
        { p: blob([[40, -372], [66, -362], [70, -318], [68, -276], [82, -240], [112, -246], [160, -244], [200, -262], [186, -292], [128, -286], [98, -262], [78, -266], [74, -238], [60, -226], [47, -240], [50, -300]].slice(0, 4).concat([[66, -232], [54, -222], [44, -238], [46, -310]])), color: nO, soft: 1.5 },
        { p: blob([[126, -290], [160, -290], [200, -290], [200, -250], [168, -244], [134, -256]]), color: nO, soft: 3 }],
        detail: k => { for (const [x, y] of [[-112, -196], [-104, -176]]) brush(k, curve([[x, y], [x + 16, y + 6], [x + 30, y + 3]]), 5, 'rgba(120,40,20,.5)'); } });
      pinta(g, blob([[152, -272], [170, -286], [192, -278], [198, -256], [184, -240], [162, -246]]), '#4a2230', { line: 6, detail: k => { k.fillStyle = 'rgba(255,255,255,.85)'; k.beginPath(); k.ellipse(170, -272, 9, 5, -.4, 0, TAU); k.fill(); } });
    } },
  },
  cara: { ojoN: { x: 4, y: -250, rx: 32, ry: 39 }, ojoL: { x: 100, y: -254, rx: 25, ry: 36 }, iris: '#c8662a', boca: { x: 96, y: -182, w: 78, r: -.36 }, mejillas: [[-58, -196, 27], [140, -212, 14]], burbuja: [196, -214] },
};

/* ---------- Bombo, capibara ---------- */
const bP = '#cf8640', bO = '#74382a', bC = '#f4c888';
export const capibara = {
  piel: bP,
  partes: {
    brazo_d: { padre: 'cuerpo', z: 1, rot: -.42, eje: [76, -118], pinta: brazo(76, -118, 52, 38, bP, bO) },
    pierna_d: { padre: 'cuerpo', z: 2, eje: [38, -44], pinta: pierna(38, -44, 48, bP, bO) },
    pierna_i: { padre: 'cuerpo', z: 3, eje: [-38, -44], pinta: pierna(-38, -44, 48, bP, bO) },
    cuerpo: { padre: null, z: 4, eje: [0, -52], pinta: g => pinta(g, blob([[0, -168], [56, -158], [84, -118], [94, -74], [78, -34], [28, -18], [-36, -18], [-82, -34], [-98, -76], [-86, -122], [-54, -158]]), bP, { on: [{ p: blob([[30, -170], [66, -140], [80, -84], [62, -40], [20, -28], [-18, -42], [-28, -88], [-8, -140]]), color: bC, soft: 3 }] }) },
    brazo_i: { padre: 'cuerpo', z: 5, rot: .26, eje: [-62, -120], pinta: brazo(-62, -120, 54, 40, bP, bO) },
    oreja_i: { padre: 'cabeza', z: 8, eje: [-66, -344], pinta: oreja([[-90, -338], [-98, -366], [-82, -386], [-58, -380], [-46, -352], [-58, -332]], bP, [{ p: oval(-73, -356, 13, 17, .2), color: bO, soft: 1 }]) },
    oreja_d: { padre: 'cabeza', z: 6, eje: [44, -352], pinta: oreja([[24, -346], [24, -374], [42, -392], [64, -382], [70, -356], [54, -340]], bP, [{ p: oval(48, -364, 11, 15), color: bO, soft: 1 }]) },
    cabeza: { padre: 'cuerpo', z: 7, eje: [2, -146], pinta: g => {
      pinta(g, blob([[-60, -360], [0, -368], [52, -358], [96, -334], [136, -316], [160, -290], [166, -240], [162, -186], [136, -152], [80, -138], [0, -136], [-78, -142], [-122, -172], [-134, -236], [-124, -306], [-98, -344]]), bP, { line: 8, on: [
        { p: blob([[74, -226], [112, -246], [190, -250], [190, -120], [90, -110], [0, -120], [4, -160], [34, -198]]), color: bC, soft: 4 },
        { p: blob([[108, -330], [140, -330], [180, -300], [176, -252], [146, -244], [120, -262], [106, -292]]), color: bO, soft: 2 }],
        detail: k => { for (const x of [130, 154]) { k.fillStyle = '#2c1118'; k.beginPath(); k.ellipse(x, -276, 6, 10, .25, 0, TAU); k.fill(); }
          for (const [x, y] of [[-40, -346], [-18, -352], [6, -352], [-104, -210], [-96, -186]]) brush(k, curve([[x, y], [x + 5, y + 10], [x + 5, y + 20]]), 5, 'rgba(100,45,20,.5)'); } });
    } },
  },
  cara: { ojoN: { x: 0, y: -262, rx: 31, ry: 36 }, ojoL: { x: 88, y: -268, rx: 24, ry: 33 }, iris: '#a85a2c', sueno: .36, serio: 1, boca: { x: 104, y: -192, w: 74, r: -.06 }, mejillas: [[-42, -206, 29], [146, -206, 13]], burbuja: [186, -214] },
};

/* ---------- Tilin, rana de ojos rojos ---------- */
const rP = '#62c93c', rN = '#ff8a2a', rC = '#fff0b8';
const palma = (x, y, s) => { const c = []; for (const d of [-1, 0, 1]) c.push(oval(x + d * 13 * s, y + (d ? 0 : 5) * s, 9.5 * s, 9.5 * s)); return c; };
const brazoR = (x, y) => g => { for (const p of palma(x, y + 66, 1)) pinta(g, p, rN, { line: 5, size: 22 }); pinta(g, blob([[x - 11, y - 11], [x, y - 15], [x + 11, y - 11], [x + 15, y], [x + 12, y + 36], [x + 17, y + 54], [x + 10, y + 64], [x - 10, y + 64], [x - 17, y + 54], [x - 12, y + 36], [x - 15, y]]), rP, { size: 36, line: 6, on: [{ p: oval(x, y + 62, 26, 18), color: rN }] }); };
const piernaR = x => g => { for (const p of [oval(x + 38, -9, 11, 9), oval(x + 24, -7, 11, 8), oval(x - 8, -7, 11, 8)]) pinta(g, p, rN, { line: 5, size: 22 }); pinta(g, blob([[x - 17, -58], [x, -66], [x + 17, -58], [x + 23, -40], [x + 17, -24], [x + 30, -14], [x + 24, -4], [x - 12, -4], [x - 20, -16], [x - 23, -38]]), rP, { size: 44, line: 6, on: [{ p: oval(x + 8, -2, 40, 24), color: rN }] }); };
export const rana = {
  piel: rP,
  partes: {
    brazo_d: { padre: 'cuerpo', z: 1, rot: -.42, eje: [56, -122], pinta: brazoR(56, -122) },
    pierna_d: { padre: 'cuerpo', z: 2, eje: [30, -46], pinta: piernaR(30) },
    pierna_i: { padre: 'cuerpo', z: 3, eje: [-34, -46], pinta: piernaR(-34) },
    cuerpo: { padre: null, z: 4, eje: [0, -50], pinta: g => pinta(g, blob([[0, -166], [42, -156], [60, -120], [66, -78], [54, -42], [20, -26], [-28, -27], [-60, -44], [-72, -82], [-62, -122], [-40, -156]]), rP, { on: [
      { p: blob([[-80, -130], [-46, -128], [-34, -84], [-46, -34], [-90, -30]]), color: '#2f7fd6', soft: 1 }, ...[-112, -86, -60].map(y => ({ p: oval(-54, y, 18, 5.5, .25), color: '#ffd84a', soft: .6 })),
      { p: blob([[22, -170], [50, -140], [60, -92], [46, -46], [16, -34], [-14, -46], [-22, -92], [-8, -140]]), color: rC, soft: 1 }] }) },
    brazo_i: { padre: 'cuerpo', z: 5, rot: .26, eje: [-48, -122], pinta: brazoR(-48, -122) },
    cabeza: { padre: 'cuerpo', z: 7, eje: [2, -146], pinta: g => {
      pinta(g, blob([[-62, -378], [-24, -362], [-4, -326], [18, -318], [40, -330], [60, -366], [98, -378], [128, -352], [136, -306], [146, -262], [152, -214], [130, -170], [82, -146], [10, -138], [-70, -144], [-126, -168], [-146, -214], [-138, -266], [-120, -312], [-104, -358]]), rP, { line: 8, on: [
        { p: blob([[-160, -206], [-80, -190], [10, -184], [90, -192], [170, -212], [160, -130], [10, -110], [-150, -130]]), color: rC, soft: 1 },
        ...[[-30, -292, 7], [14, -286, 5], [-96, -240, 6]].map(([x, y, r]) => ({ p: oval(x, y, r * 1.3, r), color: '#a6ea6a', soft: 1 }))],
        detail: k => { for (const x of [30, 52]) { k.fillStyle = '#2c4a1a'; k.beginPath(); k.ellipse(x, -250, 4.5, 6, .3, 0, TAU); k.fill(); } } });
    } },
  },
  cara: { ojoN: { x: -58, y: -318, rx: 37, ry: 42 }, ojoL: { x: 90, y: -320, rx: 32, ry: 41 }, iris: '#f0332e', rubor: '#ff7f50', boca: { x: 20, y: -204, w: 158, r: -.03 }, mejillas: [[-104, -218, 25], [124, -222, 19]], burbuja: [70, -226] },
};

/* ---------- Motas, cachorro de jaguar ---------- */
const jP = '#ffb52e', jO = '#6a2c1e';
const roseta = (x, y, r, a = 0) => [0, 1, 2].map(i => { const t = a + i * 2.1; return { p: ribbon(curve([0, .35, .7, 1.05].map(d => [x + Math.cos(t + d) * r, y + Math.sin(t + d) * r * .9]), 5), () => r * .27), color: jO }; }).concat({ p: oval(x, y, r * .5, r * .45), color: '#f0902a', soft: 2 });
export const jaguar = {
  piel: jP,
  partes: {
    cola: { padre: 'cuerpo', z: 0, rot: .75, eje: [-44, -62], pinta: cola(-36, -62, 214, 32, 32, jP, [60, 98, 136].map((d, i) => ({ p: oval(-36 - d, i % 2 ? -55 : -69, 10, 7), color: jO })).concat({ p: oval(-240, -62, 34, 30), color: jO }, { p: oval(-186, -62, 6, 30), color: jO })) },
    brazo_d: { padre: 'cuerpo', z: 1, rot: -.42, eje: [56, -122], pinta: brazo(56, -122, 56, 36, jP, CREMA, { mano: 24 }) },
    pierna_d: { padre: 'cuerpo', z: 2, eje: [32, -48], pinta: pierna(32, -48, 46, jP, CREMA) },
    pierna_i: { padre: 'cuerpo', z: 3, eje: [-30, -48], pinta: pierna(-30, -48, 46, jP, CREMA) },
    cuerpo: { padre: null, z: 4, eje: [0, -52], pinta: g => pinta(g, blob([[0, -164], [42, -154], [60, -120], [68, -80], [56, -42], [20, -26], [-28, -27], [-62, -44], [-74, -82], [-62, -122], [-40, -154]]), jP, { on: [{ p: blob([[26, -170], [52, -140], [60, -92], [46, -48], [18, -36], [-6, -48], [-14, -92], [0, -140]]), color: CREMA, soft: 1 }, ...roseta(-46, -92, 12), ...roseta(-34, -58, 9, 1)] }) },
    brazo_i: { padre: 'cuerpo', z: 5, rot: .26, eje: [-48, -122], pinta: brazo(-48, -122, 58, 38, jP, CREMA, { mano: 25 }) },
    oreja_i: { padre: 'cabeza', z: 6, eje: [-76, -320], pinta: oreja([[-114, -306], [-134, -344], [-120, -380], [-82, -388], [-50, -364], [-44, -324]], jP, [{ p: oval(-116, -374, 34, 26), color: jO, soft: 1 }, { p: blob([[-100, -316], [-108, -342], [-94, -362], [-72, -362], [-60, -340], [-66, -314]]), color: CREMA }, { p: oval(-82, -334, 13, 17), color: '#ff9c8c', soft: 2 }]) },
    oreja_d: { padre: 'cabeza', z: 6, eje: [84, -322], pinta: oreja([[50, -328], [54, -366], [80, -390], [114, -384], [130, -350], [118, -308]], jP, [{ p: oval(116, -376, 32, 26), color: jO, soft: 1 }, { p: blob([[68, -326], [68, -348], [82, -366], [102, -362], [110, -342], [104, -318]]), color: CREMA }, { p: oval(88, -338, 12, 16), color: '#ff9c8c', soft: 2 }]) },
    cabeza: { padre: 'cuerpo', z: 7, eje: [2, -148], pinta: g => {
      pinta(g, blob([[0, -362], [58, -352], [108, -320], [136, -270], [146, -222], [132, -176], [90, -148], [20, -138], [-60, -141], [-116, -162], [-150, -196], [-138, -224], [-136, -276], [-104, -326], [-54, -354]]), jP, { line: 8, on: [
        { p: blob([[-8, -222], [30, -236], [58, -230], [92, -238], [124, -222], [134, -186], [110, -150], [60, -132], [6, -136], [-26, -166], [-28, -202]]), color: CREMA, soft: 1 },
        { p: oval(-4, -300, 26, 13, -.1), color: CREMA, soft: 2 }, { p: oval(100, -302, 19, 12, .2), color: CREMA, soft: 2 },
        ...roseta(-104, -252, 15), ...roseta(-94, -196, 11, 1), ...[[52, -346, 7, 12], [30, -338, 6, 10], [74, -334, 6, 10], [52, -318, 6, 9], [-50, -336, 10, 7], [-74, -312, 9, 7]].map(([x, y, a, b]) => ({ p: oval(x, y, a, b), color: jO })),
        ...[[14, -186], [22, -172], [110, -188], [104, -174]].map(([x, y]) => ({ p: oval(x, y, 3.4, 3.4), color: '#b06a4a' }))] });
      pinta(g, blob([[44, -232], [64, -238], [84, -232], [80, -218], [65, -208], [50, -217]]), '#f0607a', { line: 5.5 });
      brush(g, curve([[65, -208], [65, -200], [64, -194]]), 7, TINTA, .8);
    } },
  },
  cara: { ojoN: { x: -20, y: -254, rx: 33, ry: 38 }, ojoL: { x: 102, y: -258, rx: 27, ry: 36 }, iris: '#3f9a4e', boca: { x: 64, y: -186, w: 66, r: -.03 }, mejillas: [[-66, -208, 25], [128, -214, 15]], burbuja: [118, -204] },
};
/* ---------- Armadillo (zona 3) ---------- */
const aP = '#f0a88a', aC = '#8a8fb8', aO = '#5a5f8e';
const bandas = (k, xs, y0, y1, c = 'rgba(60,50,110,.5)') => { for (const [x, d] of xs) brush(k, curve([[x, y0], [x + d, (y0 + y1) / 2], [x, y1]]), 7, c, .6); };
export const armadillo = {
  piel: aP,
  partes: {
    cola: { padre: 'cuerpo', z: 0, rot: .3, eje: [-52, -50], pinta: cola(-44, -50, 130, 34, 12, aC, [40, 66, 90, 112].map(d => ({ p: oval(-44 - d, -50, 4, 30), color: aO }))) },
    brazo_d: { padre: 'cuerpo', z: 1, rot: -.42, eje: [56, -120], pinta: brazo(56, -120, 52, 32, aP, '#ffd2b8') },
    pierna_d: { padre: 'cuerpo', z: 2, eje: [30, -48], pinta: pierna(30, -48, 42, aP, '#ffd2b8') },
    pierna_i: { padre: 'cuerpo', z: 3, eje: [-30, -48], pinta: pierna(-30, -48, 42, aP, '#ffd2b8') },
    cuerpo: { padre: null, z: 4, eje: [0, -52], pinta: g => { pinta(g, blob([[0, -162], [44, -152], [62, -118], [68, -78], [56, -40], [20, -26], [-28, -27], [-60, -42], [-70, -82], [-60, -122], [-38, -152]]), '#ffd2b8', {});
      pinta(g, blob([[-6, -176], [14, -160], [4, -120], [-4, -76], [-2, -40], [-14, -18], [-50, -22], [-84, -50], [-96, -92], [-82, -140], [-46, -172]]), aC, { line: 7, detail: k => bandas(k, [[-22, 6], [-44, -4], [-66, -8]], -168, -26) }); } },
    brazo_i: { padre: 'cuerpo', z: 5, rot: .2, eje: [-34, -118], pinta: brazo(-34, -118, 54, 34, aP, '#ffd2b8') },
    oreja_i: { padre: 'cabeza', z: 8, eje: [-44, -330], pinta: oreja([[-66, -322], [-92, -376], [-78, -416], [-50, -412], [-28, -376], [-28, -326]], aP, [{ p: blob([[-56, -334], [-74, -374], [-66, -400], [-52, -396], [-40, -370], [-40, -336]]), color: '#ff9c8c', soft: 1 }]) },
    oreja_d: { padre: 'cabeza', z: 6, eje: [52, -336], pinta: oreja([[30, -330], [28, -384], [48, -418], [74, -408], [82, -366], [72, -322]], aP, [{ p: blob([[42, -336], [40, -380], [52, -402], [66, -394], [70, -366], [62, -332]]), color: '#ff9c8c', soft: 1 }]) },
    cabeza: { padre: 'cuerpo', z: 7, eje: [2, -148], pinta: g => {
      pinta(g, blob([[-16, -354], [48, -346], [96, -312], [122, -274], [154, -252], [184, -240], [190, -218], [172, -198], [128, -176], [84, -152], [24, -139], [-44, -141], [-98, -160], [-130, -204], [-128, -268], [-94, -324], [-54, -350]]), aP, { line: 8, on: [{ p: blob([[-90, -186], [-20, -198], [60, -192], [110, -206], [200, -230], [180, -170], [80, -130], [-40, -124]]), color: '#ffd2b8', soft: 3 }] });
      pinta(g, blob([[-20, -372], [44, -366], [92, -330], [104, -300], [74, -306], [40, -318], [0, -318], [-40, -300], [-70, -264], [-92, -214], [-126, -196], [-146, -236], [-134, -296], [-92, -346]]), aC, { size: 90, line: 7, detail: k => { for (const p of [[[-100, -336], [-74, -310], [-62, -276]], [[-52, -364], [-36, -334], [-32, -304]], [[8, -374], [10, -342], [8, -318]], [[62, -356], [56, -330], [46, -314]], [[-138, -286], [-108, -266], [-90, -232]]]) brush(k, curve(p), 7, 'rgba(60,50,110,.45)', .6); } });
      pinta(g, blob([[164, -250], [182, -256], [198, -244], [198, -226], [184, -218], [168, -226]]), '#e0607a', { line: 5.5, detail: k => { k.fillStyle = 'rgba(255,255,255,.8)'; k.beginPath(); k.ellipse(178, -244, 7, 4, -.4, 0, TAU); k.fill(); } });
    } },
  },
  extra: { bola: g => pinta(g, oval(0, -100, 104, 100), aC, { line: 8, size: 170, on: [{ p: blob([[60, -190], [110, -150], [116, -70], [70, -10], [40, -50], [46, -140]]), color: aP, soft: 1 }], detail: k => { for (const x of [-70, -36, -2, 30]) brush(k, curve([[x * .6, -196], [x - 18, -100], [x * .6, -4]]), 8, 'rgba(60,50,110,.5)', .6); brush(k, curve([[54, -110], [66, -102], [80, -110]]), 8, TINTA, .5); } }) },
  cara: { ojoN: { x: 0, y: -246, rx: 31, ry: 36 }, ojoL: { x: 94, y: -248, rx: 24, ry: 33 }, iris: '#7a4ab0', boca: { x: 104, y: -178, w: 70, r: -.3 }, mejillas: [[-56, -194, 26], [140, -202, 13]], burbuja: [200, -194] },
};

/* ---------- Perezoso (zona 5) ---------- */
const zP = '#b59a78', zO = '#5f4234', zC = '#ffeccb';
const garras = (x, y, dir) => g => { for (const d of [-13, 0, 13]) pinta(g, blob([[x + d - 5, y - 4], [x + d + 5, y - 4], [x + d + 6, y + 10 * dir], [x + d + 2, y + 24 * dir], [x + d - 4, y + 12 * dir]], 6), '#fff3dc', { size: 14, line: 4 }); };
export const perezoso = {
  piel: zP,
  partes: {
    brazo_d: { padre: 'cuerpo', z: 1, rot: -.34, eje: [58, -122], pinta: g => { garras(58, -42, 1)(g); brazo(58, -122, 70, 36, zP, null, { dedos: 0 })(g); } },
    pierna_d: { padre: 'cuerpo', z: 2, eje: [32, -46], pinta: pierna(32, -46, 46, zP, zO) },
    pierna_i: { padre: 'cuerpo', z: 3, eje: [-32, -46], pinta: pierna(-32, -46, 46, zP, zO) },
    cuerpo: { padre: null, z: 4, eje: [0, -50], pinta: g => pinta(g, blob([[0, -164], [46, -154], [66, -120], [76, -78], [62, -40], [22, -24], [-30, -25], [-68, -42], [-80, -82], [-68, -122], [-44, -154]]), zP, { on: [{ p: blob([[20, -166], [50, -140], [60, -92], [46, -48], [14, -36], [-14, -48], [-22, -92], [-10, -140]]), color: '#dcc6a0', soft: 5 }], detail: k => { for (const [x, y] of [[-50, -110], [-56, -84], [-44, -58]]) brush(k, curve([[x - 8, y - 9], [x, y + 3], [x + 10, y + 7]]), 5, 'rgba(90,60,40,.4)'); } }) },
    brazo_i: { padre: 'cuerpo', z: 5, rot: .2, eje: [-50, -120], pinta: g => { garras(-50, -38, 1)(g); brazo(-50, -120, 72, 38, zP, null, { dedos: 0 })(g); } },
    cabeza: { padre: 'cuerpo', z: 7, eje: [2, -148], pinta: g => {
      pinta(g, blob([[-30, -356], [-22, -378], [-4, -364], [12, -384], [22, -362], [44, -372], [50, -350], [104, -322], [138, -270], [142, -214], [110, -166], [60, -143], [0, -137], [-66, -142], [-114, -166], [-140, -216], [-134, -274], [-100, -326]]), zP, { line: 8, on: [
        { p: blob([[-68, -300], [-20, -326], [40, -322], [90, -326], [124, -290], [132, -232], [112, -180], [60, -156], [0, -154], [-54, -172], [-84, -226]]), color: zC, soft: 1.5 },
        { p: blob([[-120, -232], [-60, -262], [-14, -288], [22, -272], [24, -238], [-4, -222], [-50, -218], [-114, -200]]), color: '#9c6f4e', soft: 2 },
        { p: blob([[60, -274], [92, -290], [118, -272], [160, -248], [160, -206], [124, -224], [84, -224], [64, -242]]), color: '#9c6f4e', soft: 2 }] });
      pinta(g, blob([[30, -228], [50, -236], [72, -228], [68, -212], [51, -203], [35, -211]]), '#4a2a2c', { line: 5, detail: k => { k.fillStyle = 'rgba(255,255,255,.75)'; k.beginPath(); k.ellipse(46, -227, 7, 4, -.2, 0, TAU); k.fill(); } });
    } },
  },
  cara: { ojoN: { x: -18, y: -252, rx: 27, ry: 30 }, ojoL: { x: 94, y: -254, rx: 23, ry: 29 }, iris: '#c08a4a', claro: 1, sueno: .3, boca: { x: 50, y: -186, w: 72, r: 0 }, mejillas: [[-58, -192, 22], [116, -196, 16]], burbuja: [104, -190] },
};
export const ANIMALES = { coati, capibara, rana, jaguar, armadillo, perezoso };
export const orden = a => Object.entries(a.partes).sort((x, y) => x[1].z - y[1].z);
colgado(coati, 34, nP, nO, -46, 48, -122); colgado(capibara, 40, bP, bO, -60, 66, -116); colgado(rana, 30, rP, rN, -46, 50, -118); colgado(jaguar, 38, jP, CREMA, -46, 50, -118);
colgado(armadillo, 32, aP, '#ffd2b8', -40, 48, -116); colgado(perezoso, 38, zP, zO, -48, 52, -116);
