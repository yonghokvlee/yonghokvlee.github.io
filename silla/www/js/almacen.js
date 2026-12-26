// Guardado. Dos archivos que se turnan: si el teléfono se apaga a medio escribir, el otro sigue entero.
// Además, una copia por día en Documentos, que no se borra al desinstalar la app.
import { abre, empaca, nuevo, ahora, nombresCopia, copiasViejas, rescata } from './core.js';

const cap = globalThis.Capacitor, nativo = !!cap?.isNativePlatform?.();
const Fs = nativo && cap.registerPlugin('Filesystem'), Sh = nativo && cap.registerPlugin('Share');
const DOC = 'Silla Llena', DIAS = 14;
export const enTelefono = nativo;

const mem = {};
const lee = async k => {
  // Que no exista es normal la primera vez; que exista y no se deje leer no se puede confundir con eso
  if (nativo) try { return (await Fs.readFile({ path: `agenda/${k}.json`, directory: 'DATA', encoding: 'utf8' })).data || ' '; } catch (e) { return /exist|not found|FILE-0008/i.test(`${e?.code} ${e?.message}`) ? null : ' '; }
  try { return localStorage.getItem('silla-' + k); } catch { return mem[k] ?? null; }
};
const escribe = async (k, t) => {
  if (nativo) return Fs.writeFile({ path: `agenda/${k}.json`, directory: 'DATA', data: t, encoding: 'utf8', recursive: true });
  try { localStorage.setItem('silla-' + k, t); } catch (e) { if (e?.name === 'QuotaExceededError') throw e; mem[k] = t; }
};

// Señal aparte de que aquí ya hubo una agenda: si faltan los dos archivos, se nota
const hubo = l => { try { if (l) localStorage.setItem('silla-hay', l); return localStorage.getItem('silla-hay') || ''; } catch { return ''; } };

let turno = 'a', aparte = false, dosVeces = false;
/** { s, estado }: 'nueva', 'bien', 'recuperada' si uno de los dos archivos estaba dañado, o 'danada' si no abre ninguno. Los dañados se apartan antes de que un guardado los pise. */
export async function carga() {
  const [a, b] = await Promise.all(['a', 'b'].map(lee)), A = a && abre(a), B = b && abre(b);
  if (!A && !B) {
    if (!a && !b && !hubo()) return { s: nuevo(), estado: 'nueva' };
    for (const [k, t] of [['rota-a', a], ['rota-b', b]]) if (t?.trim()) await escribe(k, t).catch(() => {});
    aparte = dosVeces = true; const l = [a, b].map(rescata).filter(Boolean).sort((p, q) => q.s.cit.length + q.s.cli.length - p.s.cit.length - p.s.cli.length || q.s.rev - p.s.rev);
    return { s: nuevo(), estado: 'danada', lang: hubo(), leido: l[0] || null, crudo: [a, b].filter(t => t?.trim()) };
  }
  const usaA = A && (!B || (A.s.rev || 0) >= (B.s.rev || 0)); turno = usaA ? 'b' : 'a';
  return { s: (usaA ? A : B).s, estado: (a && !A) || (b && !B) ? 'recuperada' : 'bien' };
}

let cola = Promise.resolve(), reloj = 0;
export const estadoCopia = { dia: '', mal: false };
/** Guarda y vuelve a leer lo escrito para comprobarlo. */
export function guarda(s) {
  s.rev = (s.rev || 0) + 1; const t = empaca(s, new Date().toISOString());
  const p = cola.then(async () => {
    const k = turno; await escribe(k, t);
    if (!abre(await lee(k))) throw new Error('guardado incompleto');
    turno = k === 'a' ? 'b' : 'a'; if (!s.cfg.demo) hubo(s.cfg.lang || 'es');
    if (dosVeces) { dosVeces = false; await escribe(turno, t); } // que no quede ninguno dañado
  });
  cola = p.catch(() => {});
  if (nativo && !s.cfg.demo) { clearTimeout(reloj); reloj = setTimeout(() => copiaDiaria(t), 2500); pendiente = t; }
  return p;
}

let pendiente = '';
async function copiaDiaria(t) {
  pendiente = ''; const d = ahora().d;
  try {
    const mira = async () => (await Fs.readdir({ path: DOC, directory: 'DOCUMENTS' })).files.map(f => f.name);
    const [misma, otra] = nombresCopia(await mira().catch(() => []), d, ahora().h);
    const pon = n => Fs.writeFile({ path: `${DOC}/${n}`, directory: 'DOCUMENTS', data: t, encoding: 'utf8', recursive: true });
    // Android no deja escribir encima de un archivo que dejó otra instalación: entonces va con la hora en el nombre, y las que siguen van sobre esa
    if (aparte) { await pon(otra); aparte = false; } else try { await pon(misma); } catch (e) { console.warn('copia: ' + (e?.message || e)); await pon(otra); }
    Object.assign(estadoCopia, { dia: d, mal: false });
    for (const n of copiasViejas(await mira(), DIAS)) await Fs.deleteFile({ path: `${DOC}/${n}`, directory: 'DOCUMENTS' }).catch(() => {});
  } catch { estadoCopia.mal = true; }
}
export const alSalir = () => { if (pendiente) { clearTimeout(reloj); return copiaDiaria(pendiente); } };
/** Las copias de Documentos que abren bien, de la más nueva a la más vieja. */
export async function copias(max = 2) {
  if (!nativo) return []; const l = [];
  try {
    const { files } = await Fs.readdir({ path: DOC, directory: 'DOCUMENTS' });
    for (const f of files.map(f => f.name).filter(n => /^silla-llena-\d.*\.json$/.test(n)).sort((p, q) => q.slice(12, 22).localeCompare(p.slice(12, 22)) || q.length - p.length || q.localeCompare(p))) {
      try { const o = abre((await Fs.readFile({ path: `${DOC}/${f}`, directory: 'DOCUMENTS', encoding: 'utf8' })).data); if (o && !o.s.cfg.demo && o.s.cit.length + o.s.cli.length) l.push(o); } catch { /* de otra instalación */ }
      if (l.length >= max) break;
    }
  } catch { /* sin carpeta */ } return l;
}
export async function miraCopia() {
  if (!nativo) return;
  try { const { files } = await Fs.readdir({ path: DOC, directory: 'DOCUMENTS' }); estadoCopia.dia = files.map(f => /(\d{4}-\d\d-\d\d)(?:-\d{4})?\.json$/.exec(f.name)?.[1]).filter(Boolean).sort().pop() || ''; } catch { /* aún no hay carpeta */ }
}

/** Manda la copia a donde la persona elija. Devuelve si salió. */
export const mandaCopia = (s, titulo) => manda(empaca(s, new Date().toISOString()), titulo, `silla-llena-${ahora().d}.json`);
/** El archivo dañado, tal como está, para que alguien más lo revise. */
export const mandaRoto = (l, titulo) => manda(l.join('\n\n'), titulo, `silla-llena-${ahora().d}-danado.json`);
async function manda(t, titulo, nombre) {
  if (nativo) {
    const { uri } = await Fs.writeFile({ path: nombre, directory: 'CACHE', data: t, encoding: 'utf8' });
    try { await Sh.share({ title: titulo, files: [uri] }); return true; } catch { return false; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'application/json' })); a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true;
}
