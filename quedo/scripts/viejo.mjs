// Deja una carpeta web lista para WebView viejos (Chrome 83 en adelante). Cambia los archivos EN SU LUGAR: úselo sobre la copia de Android, nunca sobre www.
// Uso, después de `cap sync android`: node scripts/viejo.mjs android/app/src/main/assets/public      (npm i -D esbuild acorn postcss; antes.js va junto a este archivo)
import fs from 'node:fs'; import path from 'node:path'; import * as esbuild from 'esbuild'; import * as acorn from 'acorn'; import postcss from 'postcss';
const dir = process.argv[2], META = 'chrome83'; if (!dir || path.basename(path.resolve(dir)) === 'www') { console.error('Dé la carpeta copiada para Android, no www'); process.exit(1); }
const todos = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? todos(path.join(d, f.name)) : [path.join(d, f.name)]);
const opc = { target: META, charset: 'utf8', legalComments: 'inline', logLevel: 'silent' };
async function js(s, donde) {
  const r = (await esbuild.transform(s, { ...opc, loader: 'js', supported: { 'top-level-await': true } })).code; let a;
  try { a = acorn.parse(r, { ecmaVersion: 'latest', sourceType: 'module' }); } catch { return r; } // guion clásico
  let espera = false; const ve = n => { if (!n || typeof n !== 'object' || espera) return; if (Array.isArray(n)) return n.forEach(ve); if (/Function/.test(n.type || '')) return; if (n.type === 'AwaitExpression' || (n.type === 'ForOfStatement' && n.await)) { espera = true; return; } for (const k in n) if (k !== 'type') ve(n[k]); }; ve(a.body);
  if (!espera) return r;
  // `await` suelto en un módulo (Chrome 89): se envuelve, si nadie importa de él. Si exporta algo que nadie usa, se le quita el export.
  const yo = path.basename(donde), usado = todos(dir).some(f => f !== donde && /\.(m?js|html)$/.test(f) && new RegExp(`(from|import)\\s*\\(?\\s*['"][^'"]*${yo.replace(/\./g, '\\.')}['"]`).test(fs.readFileSync(f, 'utf8')));
  const exp = a.body.filter(n => /^Export/.test(n.type)); if (exp.length && (usado || exp.some(n => n.source || n.type === 'ExportAllDeclaration'))) throw new Error(`${donde}: tiene await suelto y otro archivo importa de él; hay que cambiarlo a mano`);
  const imp = a.body.filter(n => n.type === 'ImportDeclaration'); let resto = r;
  for (const n of [...a.body].reverse()) { if (n.type === 'ImportDeclaration') resto = resto.slice(0, n.start) + resto.slice(n.end); else if (/^Export/.test(n.type)) resto = resto.slice(0, n.start) + (n.declaration ? r.slice(n.declaration.start, n.end) : '') + resto.slice(n.end); }
  return imp.map(n => r.slice(n.start, n.end)).join('\n') + `\n(async () => {\n${resto}\n})();\n`;
}
// `translate`, `rotate` y `scale` sueltos son de Chrome 104: para los viejos se escriben como `transform`, sin tocar los nuevos.
const JUNTA = { translate: v => `translate(${v.replace(/\s+(?![^(]*\))/, ', ')})`, rotate: v => `rotate(${v})`, scale: v => `scale(${v.replace(/\s+(?![^(]*\))/, ', ')})` };
const partes = r => ['translate', 'rotate', 'scale'].map(p => { let v; r.each(d => { if (d.type === 'decl' && d.prop === p) v = d.value; }); return v && v !== 'none' ? JUNTA[p](v) : v ? '' : null; });
function giro(r) { const p = partes(r); if (p.every(x => x === null)) return null; let t = ''; r.each(d => { if (d.type === 'decl' && d.prop === 'transform' && d.value !== 'none') t = d.value; }); return [...p.filter(Boolean), t].filter(Boolean).join(' ') || 'none'; }
// `inset` (87), listas de selectores con uno que el viejo no conoce (botan la regla entera), cqw/cqh (105) y `aspect-ratio` (88, lo aplica antes-viejo.js).
const razon = [], cajas = new Set(), cq = s => s.replace(/(-?[\d.]+)cq([wh])\b/g, 'calc($1 * var(--cq$2))'), peso = s => (s.match(/#/g) || []).length * 100 + (s.match(/[.[]|:(?!:)/g) || []).length * 10 + (s.match(/(^|[\s>+~])[a-z]/g) || []).length;
function arregla(raiz) {
  raiz.walkRules(r => {
    if (/keyframes$/.test(r.parent.name || '')) return; const raro = r.selectors.filter(x => /:(has|is|where|focus-visible)\b/.test(x)), sano = r.selectors.filter(x => !raro.includes(x));
    if (raro.length && sano.length) { r.cloneBefore({ selectors: sano }); r.selectors = raro; }
    if (raro.some(x => /:is\(/.test(x) && !/:(has|where|focus-visible)/.test(x))) r.cloneBefore({ selectors: raro.filter(x => /:is\(/.test(x) && !/:(has|where|focus-visible)/.test(x)).map(x => x.replace(/:is\(/g, ':-webkit-any(')) });
  });
  raiz.walkDecls('inset', d => { const v = postcss.list.space(d.value), [a, b = a, c = a, e = b] = v; ['top', 'right', 'bottom', 'left'].forEach((prop, i) => d.cloneBefore({ prop, value: [a, b, c, e][i] })); d.remove(); });
  raiz.walkDecls(d => {
    if (/\dcq[wh]\b/.test(d.value)) d.value = cq(d.value); if (d.parent.type !== 'rule') return; const sel = d.parent.selectors.filter(x => !/::|:(before|after|has|is|where)\b/.test(x));
    if (/^container(-type)?$/.test(d.prop) && /size/.test(d.value)) sel.forEach(x => cajas.add(x));
    if (d.prop === 'aspect-ratio') { const n = d.value.match(/[\d.]+/g), media = []; for (let p = d.parent.parent; p && p.type === 'atrule'; p = p.parent) if (p.name === 'media') media.push(`(${p.params})`); sel.forEach(x => razon.push([x, n ? +n[0] / +(n[1] || 1) : 0, media.length === 1 ? media[0].slice(1, -1) : media.join(' and '), peso(x) + (d.important ? 1e4 : 0)])); }
  });
}
async function css(s) {
  const raiz = postcss.parse((await esbuild.transform(s, { ...opc, loader: 'css' })).code), viejos = []; arregla(raiz);
  raiz.walkDecls(d => { if (/\d[dsl]v[hwib]|\d[dsl]vm/.test(d.value)) d.cloneBefore({ value: d.value.replace(/(\d)[dsl]v([hw])/g, '$1v$2') }); });
  raiz.walkAtRules(/keyframes$/, k => { if (k.nodes.some(r => giro(r))) { const c = k.clone(); c.each(r => { const g = giro(r); if (g) r.append({ prop: 'transform', value: g }); }); k.parent.type === 'root' ? viejos.push([k, c]) : 0; } });
  raiz.walkRules(r => { if (r.parent.type === 'atrule' && /keyframes$/.test(r.parent.name)) return; const g = giro(r); if (g) viejos.push([r, postcss.rule({ selector: r.selector }).append({ prop: 'transform', value: g })]); });
  for (const [tras, nodo] of viejos) tras.after(postcss.atRule({ name: 'supports', params: 'not (translate: 0)' }).append(nodo));
  return raiz.toString();
}
let n = 0; for (const f of todos(dir)) {
  const s = () => fs.readFileSync(f, 'utf8'); let o;
  if (/\.m?js$/.test(f)) { o = await js(s(), f); if (/\dcq[wh]\b/.test(o)) o = cq(o); if (/\}cq[wh]\b/.test(o)) console.log('OJO, medida cq armada en JS, revisar a mano:', path.relative(dir, f)); } else if (/\.css$/.test(f)) o = await css(s());
  else if (/\.html$/.test(f)) {
    o = s(); for (const [t, abre, dentro, cierra] of [...o.matchAll(/(<script(?![^>]*\bsrc=)[^>]*>)([^]*?)(<\/script>)/g)]) if (dentro.trim() && !/type="(?!module|text\/javascript)/.test(abre)) { const c = await js(dentro, f); o = o.replace(t, () => abre + c + cierra); }
    for (const [t, abre, dentro, cierra] of [...o.matchAll(/(<style[^>]*>)([^]*?)(<\/style>)/g)]) { const c = await css(dentro); o = o.replace(t, () => abre + c + cierra); }
    const sube = path.relative(path.dirname(f), dir) || '.'; if (!o.includes('antes-viejo.js')) o = o.replace(/<head[^>]*>/, m => `${m}\n<script src="${sube}/antes-viejo.js"></script>`);
  } else continue;
  if (o !== s()) { fs.writeFileSync(f, o); n++; }
}
if (cajas.size) for (const f of todos(dir)) if (/\.css$/.test(f) && /var\(--cq[wh]\)/.test(fs.readFileSync(f, 'utf8'))) fs.appendFileSync(f, `\n@supports (width: 1cqw) { :root { --cqw: 1cqw; --cqh: 1cqh; } }\n@supports not (width: 1cqw) { ${[...cajas].join(', ')} { contain: layout size; } }\n`);
fs.writeFileSync(path.join(dir, 'antes-viejo.js'), `window.__viejo = ${JSON.stringify({ razon, cajas: [...cajas] })};\n` + fs.readFileSync(new URL('./antes.js', import.meta.url), 'utf8')); console.log(`Listos para ${META}: ${n} archivos`);
