// Caras compartidas por todos los personajes: ojos, boca, cejas y un detalle. Dibujo propio.
export const K = '#17150F', TR = `stroke="${K}" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"`;
export const p = (d, fill = 'none', mas = '') => `<path d="${d}" fill="${fill}" ${TR} ${mas}/>`, el = (x, y, a, b, fill, mas = TR) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" ${mas}/>`, liso = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const OJOS = {
  punto: (x, y) => el(x, y, 31, 39, K, '') + el(x - 9, y - 15, 11, 13, '#fff', '') + el(x + 11, y + 14, 6, 7, '#fff', ''),
  lado: (x, y) => el(x, y, 43, 45, '#fff') + el(x + 15, y + 2, 21, 25, K, '') + el(x + 9, y - 8, 7, 8, '#fff', ''),
  mitad: (x, y) => liso(`M${x - 33} ${y}h66a33 37 0 0 1-66 0z`, K) + el(x - 9, y + 11, 8, 7, '#fff', '') + p(`M${x - 42} ${y - 2}h84`),
  feliz: (x, y) => p(`M${x - 37} ${y + 14}q37-54 74 0`, 'none', 'style="stroke-width:19"'),
  cerrado: (x, y) => p(`M${x - 37} ${y - 6}q37 42 74 0`, 'none', 'style="stroke-width:19"'),
  corazon: (x, y) => p(`M${x} ${y + 44}C${x - 74} ${y + 2} ${x - 50} ${y - 50} ${x - 22} ${y - 42}Q${x - 4} ${y - 38} ${x} ${y - 18}Q${x + 4} ${y - 38} ${x + 22} ${y - 42}C${x + 50} ${y - 50} ${x + 74} ${y + 2} ${x} ${y + 44}z`, '#F0483E'),
  susto: (x, y) => el(x, y, 47, 50, '#fff') + el(x, y + 2, 13, 14, K, ''),
  apretado: (x, y, l) => p(l < 0 ? `M${x - 30} ${y - 24}l56 24l-56 24` : `M${x + 30} ${y - 24}l-56 24l56 24`, 'none', 'style="stroke-width:18"')
};
const BOCA = {
  w: 'M-40-4q20 30 40 0q20 30 40 0', sonrisa: 'M-38-6q38 42 76 0', plana: 'M-30 6h60', mueca: 'M-34 10q44 8 68-20', onda: 'M-46 6q15-24 30 0t30 0t30 0', triste: 'M-34 18q34-38 68 0'
};
function boca(t, x, y) {
  if (BOCA[t]) return `<g transform="translate(${x} ${y})">${p(BOCA[t])}</g>`;
  const g = { abierta: p('M-56-12q56 14 112 0q2 84-56 84t-56-84z', '#7C1C26') + liso('M-32 46q32-26 64 0q-14 20-32 20t-32-20z', '#FF8A8A'), o: p('M-18 2a18 24 0 1 0 36 0a18 24 0 1 0-36 0z', '#7C1C26'), dientes: p('M-58-10q58 10 116 0q8 46-14 50q-44 10-88 0q-22-4-14-50z', '#fff') + p('M-56 16h112M-22-4v46M22-4v46', 'none', 'style="stroke-width:8"') }[t];
  return `<g transform="translate(${x} ${y})">${g}</g>`;
}
const CEJA = { enojo: (x, y, l) => `M${x - 34} ${y + (l < 0 ? -14 : 14)}l68 ${l < 0 ? 28 : -28}`, pena: (x, y, l) => `M${x - 32} ${y + (l < 0 ? 12 : -12)}l64 ${l < 0 ? -24 : 24}`, una: (x, y, l) => l < 0 ? `M${x - 32} ${y + 10}h64` : `M${x - 34} ${y - 10}q34-30 68 0` };
// [ojos, boca, cejas, detalle]
export const GESTO = { Suspicious: ['lado', 'mueca', 'una'], Calm: ['punto', 'sonrisa'], Blank: ['punto', 'plana'], Smile: ['punto', 'w'], Cheeky: ['mitad', 'mueca'], LoveGrin: ['corazon', 'abierta'], LoveGrinTeeth: ['corazon', 'dientes'], SmileLol: ['feliz', 'abierta', '', 'lagrimas'], Cute: ['punto', 'w', '', 'brillo'], Explaining: ['punto', 'o', 'pena', 'sudor'], ConcernedFear: ['susto', 'onda', 'pena', 'sudor'], Concerned: ['punto', 'triste', 'pena'], Tired: ['mitad', 'plana', 'pena'], EyesClosed: ['cerrado', 'sonrisa'], SmileTeeth: ['feliz', 'dientes'], Driven: ['punto', 'mueca', 'enojo'], Contempt: ['mitad', 'plana', 'una'], SmileBig: ['punto', 'abierta'], VeryAngry: ['apretado', 'dientes', 'enojo'], Solemn: ['cerrado', 'plana'], Angry: ['punto', 'triste', 'enojo'] };
export function cara(g, { x = 400, y = 480, sep = 118, by = 100, bx = 0, rubor = '#FF8064', cej = 78, medio = '', yr = y + 68 } = {}) {
  const [o, b, c, m] = GESTO[g] || GESTO.Calm, l = [-1, 1];
  return l.map(s => el(x + s * (yr === y + 68 ? sep + 62 : 200), yr, 38, 24, rubor, 'opacity=".55"')).join('') + medio + l.map(s => OJOS[o](x + s * sep, y, s)).join('') + boca(b, x + bx, y + by)
    + (c ? l.map(s => p(CEJA[c](x + s * sep, y - cej, s))).join('') : '')
    + (m === 'lagrimas' ? l.map(s => p(`M${x + s * (sep + 62)} ${y + 22}q${s * 34} 40 0 52q${s * -30}-8 0-52z`, '#8FC1FF', 'style="stroke-width:9"')).join('') : m === 'sudor' ? p(`M${x + 236} ${y - 150}q42 58 0 70q-42-12 0-70z`, '#8FC1FF', 'style="stroke-width:10"') : m === 'brillo' ? [[-245, -190, 1], [250, -150, .7]].map(([a, h, z]) => `<path transform="translate(${x + a} ${y + h}) scale(${z})" d="M0-44Q6-6 44 0Q6 6 0 44Q-6 6-44 0Q-6-6 0-44z" fill="#fff" ${TR} style="stroke-width:10"/>`).join('') : '');
}
export const ROPAS = ['#F0483E', '#2F6BFF', '#17150F', '#FFC02E', '#16A06A', '#FF8FB3', '#fff', '#7B4DDB'];
const TRONCO = 'M130 1300C130 830 240 690 400 690S670 830 670 1300z';
let nid = 0;
export function ropa(i, col, piel) {
  const c = ROPAS[col], o = c === '#fff' || c === '#FFC02E' || c === '#FF8FB3' ? K : '#fff', id = 'r' + ++nid, t = i, cl = `<clipPath id="${id}"><path d="${TRONCO}"/></clipPath>`;
  const den = { 0: '', 1: [760, 840, 920, 1000].map(y => `<path d="M100 ${y}q300 50 600 0v30q-300 50-600 0z" fill="${o}"/>`).join(''), 2: Array.from({ length: 36 }, (_, k) => el(170 + (k % 6) * 90 + (Math.floor(k / 6) % 2) * 44, 750 + Math.floor(k / 6) * 62, 14, 14, o, '')).join(''), 3: `<path d="M260 660h64v170h152v-170h64v600h-280z" fill="${o === K ? '#2F6BFF' : '#FFC02E'}" ${TR}/>`, 4: `<path d="M400 690l-110 500h220z" fill="#fff" ${TR}/>`, 5: '' }[t];
  return `${cl}<path d="${TRONCO}" fill="${c}"/><g clip-path="url(#${id})">${den}</g>${p(TRONCO)}${t === 5 ? p('M236 730q164 150 328 0q-20-60-164-60t-164 60z', c) + p('M340 800v100M460 800v100') : p('M306 712q94 62 188 0', piel)}`;
}
// Accesorios: van sobre la cabeza (yc = parte alta) o sobre los ojos (yo).
export function accesorio(i, { yc = 215, yo = 480, sep = 118, x = 400, a = 1, xf = x - 140 * a, ya = yo } = {}) {
  return ['', [-1, 1].map(s => `<circle cx="${x + s * sep}" cy="${yo}" r="66" fill="#fff" fill-opacity=".28" ${TR}/>`).join('') + p(`M${x - sep + 66} ${yo - 8}q${sep - 66}-22 ${2 * sep - 132} 0`),
    `<g transform="translate(${x} ${yc}) scale(${a})">${p('M-190 66C-190-70-90-120 0-120S190-70 190 66z', '#2F6BFF')}${p('M-190 66C-60 20 120 26 268 84C150 104-60 104-190 66z', '#17150F')}${el(0, -120, 18, 14, '#17150F')}</g>`,
    `<g transform="translate(${x + 120 * a} ${yc + 24}) rotate(18)">${p('M0 0C-90-80-120-20-108 20S-60 70 0 0C90-80 120-20 108 20S60 70 0 0z', '#7B4DDB')}${el(0, 2, 24, 26, '#7B4DDB')}</g>`,
    `<g transform="translate(${xf} ${yc + 50})">${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-42" rx="28" ry="34" fill="#fff" ${TR} transform="rotate(${r})"/>`).join('')}${el(0, 0, 24, 24, '#FFC02E')}</g>`,
    p(`M${x - 268 * a} ${ya}C${x - 280 * a} ${yc - 110} ${x + 280 * a} ${yc - 110} ${x + 268 * a} ${ya}`, 'none', 'style="stroke-width:34"') + [-1, 1].map(s => `<rect x="${x + s * 272 * a - 38}" y="${ya - 68}" width="76" height="140" rx="36" fill="#F0483E" ${TR}/>`).join(''),
    [-1, 1].map(s => `<path d="M${x + s * sep - 72} ${yo - 46}h144q6 100-72 100t-72-100z" fill="${K}" ${TR}/>` + p(`M${x + s * sep - 34} ${yo - 14}l26 34`, 'none', 'style="stroke:#fff;stroke-width:9"')).join('') + p(`M${x - 60} ${yo - 38}h120`)][i];
}
export const marco = (caja, s) => `<svg viewBox="${caja.join(' ')}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${s}</svg>`;
