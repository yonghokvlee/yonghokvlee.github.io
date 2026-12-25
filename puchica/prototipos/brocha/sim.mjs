// Robots con reflejos humanos: tardan en reaccionar y a veces se equivocan. Miden ritmo, no diversión.
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/')('playwright');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}), p=await b.newPage({viewport:{width:393,height:852}}); p.on('pageerror',e=>console.log(String(e)));
await p.addInitScript(()=>{ localStorage.setItem('brocha','1');localStorage.setItem('brocha-g','{"sabe":["moto","carreta"]}'); }); await p.goto('file:///home/user/jugar3/index.html?l=es'); await p.waitForTimeout(500);
for (const [nom,dem,fallo,tope] of [['nuevo',.28,.22,6],['normal',.2,.1,12],['bueno',.14,.04,20],['codicioso',.2,.1,45]]) {
 console.log(nom, JSON.stringify(await p.evaluate(([dem,fallo,tope])=>{ window.requestAnimationFrame=()=>0; const R=[]; localStorage.setItem('brocha-g','{}');
  for(let v=0;v<60;v++){ __nueva(); let cola=[], ultimo=0, err=false, ped=0, quietos=0, sinN=0, maxSin=0; let n=0; while(__z().est==='juega'&&n++<30000){ const z=__z(),cy=innerHeight/(innerWidth/393)*.70; 
    if(z.t-ultimo>.7){ultimo=z.t;err=Math.random()<fallo;} const an=dem+.1; const pel=!err&&z.cosas.some(o=>['poste','moto','carreta'].includes(o.k)&&o.y<cy+58&&cy-o.y<(z.vel+(o.v||0))*(.24+dem)+40&&!o.dio), hay=z.cosas.some(o=>'p gallina marimba'.includes(o.k)&&o.y<cy+20&&cy-o.y<z.vel*(.33+dem)), par=z.cosas.some(o=>o.k==='parada'&&!o.dio&&z.torre.length>=tope&&Math.abs(o.y-cy)<z.vel*(.33+dem));
    cola.push(!pel&&(hay||par)); __dedo(cola.length>dem/.0167?cola.shift():false); const a=z.torre.length+z.puntos; __paso1(.0167); const c=__z(); if(c.torre.length+c.puntos===a) sinN+=.0167; else {maxSin=Math.max(maxSin,sinN);sinN=0;} }
    const z=__z(); R.push([z.t,z.puntos,z.alta,z.gente,z.paradas,maxSin,__G().tot,__G().enc,z.puntos===0]); let q=0; while(__z().est!=='fin'&&q++<200)__paso1(.0167); }
  const med=(i)=>+R.map(r=>+r[i]).sort((a,b)=>a-b)[30].toFixed(1), p90=i=>+R.map(r=>+r[i]).sort((a,b)=>a-b)[54].toFixed(1); return {seg:[med(0),p90(0)],puntos:[med(1),p90(1)],alta:med(2),gente:med(3),paradas:med(4),sinNada:med(5),cero:R.filter(r=>r[8]).length,tot10:R[9][6],tot60:R[59][6],enc10:R[9][7]}; },[dem,fallo,tope]))); }
await b.close();
