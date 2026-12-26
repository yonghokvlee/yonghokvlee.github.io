// Caras compartidas por todos los personajes: ojos, boca, cejas y un detalle. Dibujo propio.
export const K = '#3A2116', TR = `stroke="${K}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"`;
export const p = (d, fill = 'none', mas = '') => `<path d="${d}" fill="${fill}" ${TR} ${mas}/>`, el = (x, y, a, b, fill, mas = TR) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" ${mas}/>`, liso = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const OJOS = {
  punto: (x, y) => el(x, y, 43, 52, K, '') + el(x, y + 25, 27, 19, '#8A5434', '') + el(x - 13, y - 19, 17, 19, '#fff', '') + el(x + 15, y + 17, 9, 10, '#fff', ''),
  lado: (x, y) => el(x, y, 48, 54, '#fff') + el(x + 13, y + 2, 31, 37, K, '') + el(x + 5, y - 12, 12, 13, '#fff', '') + el(x + 23, y + 16, 6, 7, '#fff', ''),
  mitad: (x, y) => liso(`M${x - 43} ${y - 4}h86a43 50 0 0 1-86 0z`, K) + el(x, y + 28, 24, 12, '#8A5434', '') + el(x - 13, y + 11, 11, 10, '#fff', '') + p(`M${x - 52} ${y - 6}h104`),
  feliz: (x, y) => p(`M${x - 42} ${y + 18}q42-62 84 0`, 'none', 'style="stroke-width:19"'),
  cerrado: (x, y) => p(`M${x - 42} ${y - 2}q42 46 84 0`, 'none', 'style="stroke-width:19"'),
  corazon: (x, y) => `<g transform="translate(${x} ${y}) scale(1.14)">${p('M0 44C-74 2-50-50-22-42Q-4-38 0-18Q4-38 22-42C50-50 74 2 0 44z', '#FF4F6A')}${el(-24, -18, 9, 11, '#fff', '')}</g>`,
  susto: (x, y) => el(x, y, 52, 57, '#fff') + el(x, y + 3, 21, 24, K, '') + el(x - 7, y - 6, 8, 9, '#fff', ''),
  apretado: (x, y, l) => p(l < 0 ? `M${x - 34} ${y - 26}l62 26l-62 26` : `M${x + 34} ${y - 26}l-62 26l62 26`, 'none', 'style="stroke-width:18"')
};
const BOCA = {
  w: 'M-40-4q20 30 40 0q20 30 40 0', sonrisa: 'M-38-6q38 42 76 0', plana: 'M-30 6h60', mueca: 'M-34 10q44 8 68-20', onda: 'M-46 6q15-24 30 0t30 0t30 0', triste: 'M-34 18q34-38 68 0'
};
function boca(t, x, y) {
  if (BOCA[t]) return `<g transform="translate(${x} ${y}) scale(.8)">${p(BOCA[t], 'none', 'style="stroke-width:14"')}</g>`;
  const g = { abierta: p('M-56-12q56 14 112 0q2 84-56 84t-56-84z', '#7C1C26') + liso('M-32 46q32-26 64 0q-14 20-32 20t-32-20z', '#FF8A8A'), o: p('M-18 2a18 24 0 1 0 36 0a18 24 0 1 0-36 0z', '#7C1C26'), dientes: p('M-58-10q58 10 116 0q8 46-14 50q-44 10-88 0q-22-4-14-50z', '#fff') + p('M-56 16h112M-22-4v46M22-4v46', 'none', 'style="stroke-width:8"') }[t];
  return `<g transform="translate(${x} ${y}) scale(.84)">${g}</g>`;
}
const CEJA = { enojo: (x, y, l) => `M${x - 34} ${y + (l < 0 ? -14 : 14)}l68 ${l < 0 ? 28 : -28}`, pena: (x, y, l) => `M${x - 32} ${y + (l < 0 ? 12 : -12)}l64 ${l < 0 ? -24 : 24}`, una: (x, y, l) => l < 0 ? `M${x - 32} ${y + 10}h64` : `M${x - 34} ${y - 10}q34-30 68 0` };
// [ojos, boca, cejas, detalle]
export const GESTO = { Suspicious: ['lado', 'mueca', 'una'], Calm: ['punto', 'sonrisa'], Blank: ['punto', 'plana'], Smile: ['punto', 'w'], Cheeky: ['mitad', 'mueca'], LoveGrin: ['corazon', 'abierta'], LoveGrinTeeth: ['corazon', 'dientes'], SmileLol: ['feliz', 'abierta', '', 'lagrimas'], Cute: ['punto', 'w', '', 'brillo'], Explaining: ['punto', 'o', 'pena', 'sudor'], ConcernedFear: ['susto', 'onda', 'pena', 'sudor'], Concerned: ['punto', 'triste', 'pena'], Tired: ['mitad', 'plana', 'pena'], EyesClosed: ['cerrado', 'sonrisa'], SmileTeeth: ['feliz', 'dientes'], Driven: ['punto', 'mueca', 'enojo'], Contempt: ['mitad', 'plana', 'una'], SmileBig: ['punto', 'abierta'], VeryAngry: ['apretado', 'dientes', 'enojo'], Solemn: ['cerrado', 'plana'], Angry: ['punto', 'triste', 'enojo'] };
export function cara(g, { x = 400, y = 512, sep = 138, by = 92, bx = 0, rubor = '#FF7E86', cej = 92, medio = '', yr = y + 76 } = {}) {
  const [o, b, c, m] = GESTO[g] || GESTO.Calm, l = [-1, 1];
  return l.map(s => el(x + s * (yr === y + 76 ? sep + 76 : 218), yr, 46, 29, rubor, 'opacity=".6"')).join('') + medio + l.map(s => OJOS[o](x + s * sep, y, s)).join('') + boca(b, x + bx, y + by)
    + (c ? l.map(s => p(CEJA[c](x + s * sep, y - cej, s))).join('') : '')
    + (m === 'lagrimas' ? l.map(s => p(`M${x + s * (sep + 72)} ${y + 22}q${s * 34} 40 0 52q${s * -30}-8 0-52z`, '#8FC1FF', 'style="stroke-width:9"')).join('') : m === 'sudor' ? p(`M${x + 236} ${y - 150}q42 58 0 70q-42-12 0-70z`, '#8FC1FF', 'style="stroke-width:10"') : m === 'brillo' ? [[-245, -190, 1], [250, -150, .7]].map(([a, h, z]) => `<path transform="translate(${x + a} ${y + h}) scale(${z})" d="M0-44Q6-6 44 0Q6 6 0 44Q-6 6-44 0Q-6-6 0-44z" fill="#fff" ${TR} style="stroke-width:10"/>`).join('') : '');
}
export const ROPAS = ['#F0483E', '#2F6BFF', '#17150F', '#FFC02E', '#16A06A', '#FF8FB3', '#fff', '#7B4DDB'];
const TRONCO = 'M196 1300C178 900 236 690 400 690S622 900 604 1300z';
let nid = 0;
// Recorta lo de adentro a la figura y le pone el borde encima.
export const forma = (d, c, den = '') => { const id = 'r' + ++nid; return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}"/><g clip-path="url(#${id})">${den}</g>${p(d)}`; };
export function ropa(t, col, piel) {
  const c = ROPAS[col], o = c === '#fff' || c === '#FFC02E' || c === '#FF8FB3' ? K : '#fff', manga = [-1, 1].map(s => `<ellipse cx="${400 + s * 186}" cy="862" rx="58" ry="112" fill="${t === 3 ? o === K ? '#2F6BFF' : '#FFC02E' : c}" transform="rotate(${s * -24} ${400 + s * 186} 862)" ${TR}/>`).join('');
  const den = { 0: '', 1: [760, 840, 920, 1000].map(y => `<path d="M100 ${y}q300 50 600 0v30q-300 50-600 0z" fill="${o}"/>`).join(''), 2: Array.from({ length: 36 }, (_, k) => el(170 + (k % 6) * 90 + (Math.floor(k / 6) % 2) * 44, 750 + Math.floor(k / 6) * 62, 14, 14, o, '')).join(''), 3: `<path d="M286 660h54v170h120v-170h54v600h-228z" fill="${o === K ? '#2F6BFF' : '#FFC02E'}" ${TR}/>`, 4: `<path d="M400 690l-100 500h200z" fill="#fff" ${TR}/>`, 5: '' }[t];
  return `${t === 3 ? manga.replaceAll(/fill="#\w+"/g, `fill="${c}"`) : manga}${forma(TRONCO, c, den)}${t === 5 ? p('M252 736q148 140 296 0q-20-60-148-60t-148 60z', c) + p('M350 800v80M450 800v80') : p('M318 712q82 56 164 0', piel)}`;
}
// Accesorios: van sobre la cabeza (yc = parte alta) o sobre los ojos (yo).
export function accesorio(i, { yc = 240, yo = 512, sep = 138, x = 400, a = 1, xf = x - 140 * a, ya = yo } = {}) {
  return ['', [-1, 1].map(s => `<circle cx="${x + s * sep}" cy="${yo}" r="78" fill="#fff" fill-opacity=".28" ${TR}/>`).join('') + p(`M${x - sep + 78} ${yo - 8}q${sep - 78}-22 ${2 * sep - 156} 0`),
    `<g transform="translate(${x} ${yc}) scale(${a})">${p('M-190 66C-190-70-90-120 0-120S190-70 190 66z', '#2F6BFF')}${p('M-190 66C-60 20 120 26 268 84C150 104-60 104-190 66z', K)}${el(0, -120, 18, 14, K)}</g>`,
    `<g transform="translate(${x + 120 * a} ${yc + 24}) rotate(18)">${p('M0 0C-90-80-120-20-108 20S-60 70 0 0C90-80 120-20 108 20S60 70 0 0z', '#7B4DDB')}${el(0, 2, 24, 26, '#7B4DDB')}</g>`,
    `<g transform="translate(${xf} ${yc + 50})">${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-42" rx="28" ry="34" fill="#fff" ${TR} transform="rotate(${r})"/>`).join('')}${el(0, 0, 24, 24, '#FFC02E')}</g>`,
    p(`M${x - 292 * a} ${ya}C${x - 300 * a} ${yc - 106} ${x + 300 * a} ${yc - 110} ${x + 292 * a} ${ya}`, 'none', 'style="stroke-width:34"') + [-1, 1].map(s => `<rect x="${x + s * 298 * a - 38}" y="${ya - 68}" width="76" height="140" rx="36" fill="#F0483E" ${TR}/>`).join(''),
    [-1, 1].map(s => `<path d="M${x + s * sep - 84} ${yo - 52}h168q8 118-84 118t-84-118z" fill="${K}" ${TR}/>` + p(`M${x + s * sep - 34} ${yo - 14}l26 34`, 'none', 'style="stroke:#fff;stroke-width:9"')).join('') + p(`M${x - 62} ${yo - 42}h124`)][i];
}
export const marco = (caja, s) => `<svg viewBox="${caja.join(' ')}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${s}</svg>`;
