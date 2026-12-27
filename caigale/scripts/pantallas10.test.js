// Sirva antes la copia de prueba en http://localhost:8124 (scripts/prueba.sh). Uso: node scripts/pantallas10.test.js
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U='http://localhost:8124/';let mal=0;
const ok=(n,v)=>{if(!v)mal++;console.log(v?'bien':'MAL ',n)};const cx=await b.newContext({viewport:{width:360,height:640},locale:'es-GT'});const p=await cx.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>{mal++;console.log('ERR',e.message)});
const w=n=>p.waitForTimeout(n||400),fi=()=>p.evaluate(()=>Datos.todo().fiestas[0]),per=async n=>(await fi()).inv.find(x=>x.n==n),T=s=>p.textContent(s);
const lee=async x=>{await p.click('[data-a=pegar]');await p.fill('#peg',x);await p.click('[data-a=leer]');await w(100)};
const abre=async n=>{await p.locator('[data-a=persona]',{has:p.locator('b',{hasText:new RegExp('^'+n+'$')})}).click()};
const foto=n=>w(300).then(()=>p.screenshot({path:'/tmp/caigale-fotos/'+n+'.png'}));require('fs').mkdirSync('/tmp/caigale-fotos',{recursive:true});
const H=(d)=>{const x=new Date(Date.now()-d*36e5);return '['+x.getDate()+'/'+(x.getMonth()+1)+', '+String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0')+'] '};

await p.goto(U);await p.click('[data-a=nueva]');await p.click('.tipos [data-v=otra]');await p.fill('#nombre','Cena');await p.fill('#dia','2027-01-16');await p.fill('#hora','19:00');await p.fill('#lugar','Casa');await p.click('[data-a=crear-ok]');await p.click('[data-a=traer-no]');await p.evaluate(()=>{});await p.fill('#tel','55551234');await p.click('[data-a=mandar-wa]');await w();await p.reload();await w();if(await p.locator('[data-a=fiesta]').count())await p.click('[data-a=fiesta]');

await lee('Lucía: Primero Dios llegamos');const bx=await p.locator('[data-a=l-n][data-d="1"]').boundingBox();const x=bx.x+bx.width/2,y=bx.y+bx.height/2;await p.mouse.click(x,y);await w(120);await foto('mas');await p.mouse.click(x,y);await w(150);ok('dos toques en el mismo lugar = 3',await p.inputValue('#num-l-n-0')=='3');await p.click('[data-a=l-todo]');await w();
await lee('Marvin Paz: vamos 2 adultos y 2 niños');await p.click('[data-a=l-todo]');await w();ok('resumen con lo que falta',/2 adultos, 2 niños, 3 sin saber/.test(await T('.cuantos')));await foto('resumen');
await lee('Chepe: si llego, solo yo');ok('solo yo',await p.locator('.leidas li.on').count()==1&&!/No dijo cuántos/.test(await T('.leidas')));
console.log('fallas',mal);await b.close()})().catch(e=>{console.log('CAYO',e.message.slice(0,500));process.exit(1)});
