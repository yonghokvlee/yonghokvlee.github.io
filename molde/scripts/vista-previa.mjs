// Junta la app en un solo HTML para probarla sin instalar: node scripts/vista-previa.mjs salida.html
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const W = new URL('../www/', import.meta.url), leer = f => readFileSync(new URL(f, W));
const js = execFileSync('npx', ['--yes', 'esbuild', new URL('js/app.js', W).pathname, '--bundle', '--minify', '--format=iife', '--charset=utf8'], { maxBuffer: 1e8 }).toString();
const css = leer('app.css').toString().replace(/url\(["']?([^"')]+\.woff2)["']?\)/g, (_, f) => `url(data:font/woff2;base64,${leer(f).toString('base64')})`);
const html = leer('index.html').toString()
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\s*/, '')
  .replace(/<link rel="icon"[^>]*><link rel="manifest"[^>]*><link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace(/<script type="module"[^>]*><\/script>/, () => `<script>${js.replace(/<\/script/g, '<\\/script')}</script>`);
const fotos = Object.fromEntries(readdirSync(new URL('img/', W)).map(f => [f.replace('.webp', ''), `data:image/webp;base64,${leer('img/' + f).toString('base64')}`]));
// Dentro de claude.ai la página no puede descargar sola: se lo pide al visor. El DXF va en un zip, porque ese visor no acepta .dxf.
const puente = `(()=>{const crc=u=>{let c=-1;for(const b of u){c^=b;for(let k=0;k<8;k++)c=c>>>1^(c&1?0xEDB88320:0)}return(c^-1)>>>0};
const zip=(n,d)=>{const N=new TextEncoder().encode(n),C=crc(d),cab=(sig,extra)=>{const v=new DataView(new ArrayBuffer(sig===0x02014b50?46:30));let o=0;const w2=x=>{v.setUint16(o,x,true);o+=2},w4=x=>{v.setUint32(o,x,true);o+=4};w4(sig);if(sig===0x02014b50)w2(20);w2(20);w2(0x800);w2(0);w2(0);w2(33);w4(C);w4(d.length);w4(d.length);w2(N.length);w2(0);return v.buffer};
const a=cab(0x04034b50),b=cab(0x02014b50),f=new DataView(new ArrayBuffer(22));f.setUint32(0,0x06054b50,true);f.setUint16(8,1,true);f.setUint16(10,1,true);f.setUint32(12,46+N.length,true);f.setUint32(16,30+N.length+d.length,true);return new Blob([a,N,d,b,N,f.buffer])};
if(!window.claude||!window.claude.use)return;const pide=window.claude.use('downloads');
window.GUARDAR=async f=>{const g=await pide;if(!g)throw new Error('sin descargas');const dxf=/[.]dxf$/.test(f.name);try{await g.save({filename:dxf?f.name.replace(/[.]dxf$/,'-dxf.zip'):f.name,data:dxf?zip(f.name,new Uint8Array(await f.arrayBuffer())):f})}catch(e){if(e&&e.code==='declined'){const x=new Error('no');x.name='AbortError';throw x}throw e}}})();`;
const busca = '<meta name="claude:search" content="App de moldes de costura a la medida. Se escoge una prenda, se ponen las medidas y sale el molde en tamaño real para imprimir en PDF o trazar a mano, con la prenda en 3D, la tela que se necesita y los pasos para coserla. Fondo verde de mesa de corte y cinta métrica amarilla. En español, inglés y coreano. Sewing pattern maker.">';
writeFileSync(process.argv[2], html.replace('</title>', () => `</title>${busca}`).replace('</head>', () => `<script>window.FOTOS=${JSON.stringify(fotos)};${puente}</script></head>`));
