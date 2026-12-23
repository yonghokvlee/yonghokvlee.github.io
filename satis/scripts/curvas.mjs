// Curvas de nivel del fondo. Antes: npm i --no-save d3-contour. Uso: node scripts/curvas.mjs src/curvas.ts
import { contours } from 'd3-contour'; import { writeFileSync } from 'node:fs';
const W=90,H=60,v=[]; const g=(x,y,cx,cy,s,a)=>a*Math.exp(-((x-cx)**2+((y-cy)*1.15)**2)/(2*s*s));
for(let y=0;y<H;y++)for(let x=0;x<W;x++)v.push(g(x,y,64,20,13,10)+g(x,y,74,30,9,4)+g(x,y,22,46,12,6)+g(x,y,12,8,10,3.5)+0.5*Math.sin(x*.31+y*.17)+0.4*Math.sin(y*.42-x*.13)+0.25*Math.sin(x*.7+1.3*Math.sin(y*.3)));
let o='';for(const c of contours().size([W,H]).thresholds([.8,1.7,2.6,3.5,4.5,5.5,6.5,7.5,8.5,9.5])(v))for(const p of c.coordinates)for(const r of p){if(r.length<14)continue; const q=r.filter((_,i)=>i%3===0); 
 // solo tramos de adentro: el borde del cuadro no se dibuja
 let pen=false; for(let i=0;i<=q.length;i++){const [x,y]=q[i%q.length]; const b=x<1||y<1||x>W-1||y>H-1; const [a,c2]=q[(i+1)%q.length]; if(b){pen=false;continue} const mx=((x+a)/2*4).toFixed(0),my=((y+c2)/2*4).toFixed(0); const bb=a<1||c2<1||a>W-1||c2>H-1; if(!pen){o+=`M${(x*4).toFixed(0)} ${(y*4).toFixed(0)}`;pen=true} o+=bb?'':`Q${(x*4).toFixed(0)} ${(y*4).toFixed(0)} ${mx} ${my}`;}}
writeFileSync(process.argv[2],`/** Curvas de nivel de un terreno inventado, hechas con d3-contour (https://github.com/d3/d3-contour, licencia ISC). Las hace scripts/curvas.mjs. Cuadro de 360 × 240. */\nexport const CURVAS = '${o}';\n`);console.log(o.length);
