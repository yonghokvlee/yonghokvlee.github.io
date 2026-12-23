// Dibuja el icono, la portada y el favicon: un barrilete en punto de cruz sobre añil. Uso: node scripts/iconos.mjs
import { createRequire } from 'node:module'; 
const { chromium } = createRequire(import.meta.url)('playwright');
const m=['.....#','....##','...#.#','..#..#','.#####','..#..#','...#.#','....##','.....#','....#.','.....#'].map(f=>f+[...f.slice(0,-1)].reverse().join(''));
const fig=(k,c)=>{return m.flatMap((f,y)=>[...f].map((ch,x)=>ch==='#'?`<rect x="${x+.06}" y="${y+.06}" width=".88" height=".88" fill="${y===4||(y>8)?c[1]:c[0]}"/>`:'')).join('')};
const n=await chromium.launch(),p=await n.newPage();
const D = 'assets/';
for(const [f,w,k,bg,c] of [['icon',1024,.66,'#22305F',['#fff','#F0758C']],['icon-adaptable',1024,.46,null,['#fff','#F0758C']],['splash',1024,.7,null,['#fff','#F0758C']],['favicon',64,.86,'#22305F',['#fff','#F0758C']]]){await p.setViewportSize({width:w,height:w});const o=(1-k)/2*w;await p.setContent(`<body style="margin:0;background:${bg??'transparent'}"><svg style="position:absolute;left:${o}px;top:${o}px" width="${k*w}" height="${k*w}" viewBox="0 0 11 11">${fig(k,c)}</svg>`);await p.screenshot({path:D+f+'.png',omitBackground:!bg})}
await n.close();
