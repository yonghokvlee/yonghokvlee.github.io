// Sirva antes la copia de prueba en http://localhost:8124 (scripts/prueba.sh). Uso: node scripts/pantallas11.test.js
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U='http://localhost:8124/';let mal=0;
const ok=(n,v)=>{if(!v)mal++;console.log(v?'bien':'MAL ',n)};const cx=await b.newContext({viewport:{width:360,height:640},locale:'es-GT'});const p=await cx.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>{mal++;console.log('ERR',e.message)});
const w=n=>p.waitForTimeout(n||400),fi=()=>p.evaluate(()=>Datos.todo().fiestas[0]),per=async n=>(await fi()).inv.find(x=>x.n==n),T=s=>p.textContent(s);
const lee=async x=>{await p.click('[data-a=pegar]');await p.fill('#peg',x);await p.click('[data-a=leer]');await w(100)};
const abre=async n=>{await p.locator('[data-a=persona]',{has:p.locator('b',{hasText:new RegExp('^'+n+'$')})}).click()};
const foto=n=>w(300).then(()=>p.screenshot({path:'/tmp/caigale-fotos/'+n+'.png'}));require('fs').mkdirSync('/tmp/caigale-fotos',{recursive:true});
const H=(d)=>{const x=new Date(Date.now()-d*36e5);return '['+x.getDate()+'/'+(x.getMonth()+1)+', '+String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0')+'] '};

await p.goto(U);await p.click('[data-a=nueva]');await p.click('.tipos [data-v=otra]');await p.fill('#nombre','Cena');await p.fill('#dia','2027-01-16');await p.fill('#hora','19:00');await p.fill('#lugar','Casa');await p.click('[data-a=crear-ok]');await p.click('[data-a=traer-no]');await p.evaluate(()=>{});await p.fill('#tel','55551234');await p.click('[data-a=mandar-wa]');await w();await p.reload();await w();if(await p.locator('[data-a=fiesta]').count())await p.click('[data-a=fiesta]');


await lee('Otto: vamos 3\nWilmer: yo y mi mujer\nTere: ahí con mis dos hijas y el yerno');await foto('a');await p.click('[data-a=l-todo]');await w();ok('dice que faltan',/Falta revisar\s2/.test(await T('#aviso')));await foto('b');
await p.click('[data-a=revisar]');await p.click('[data-a=l-todo]');await w(150);ok('dice que escoja',/Escoja si viene/.test(await T('.leidas'))&&!await p.isVisible('#sinmarca'));
await p.locator('.leidas li',{has:p.locator('input[value="Tere"]')}).locator('[data-a=l-r][data-d=si]').click();await w(150);const li=p.locator('.leidas li',{has:p.locator('input[value="Tere"]')});ok('Tere 4 y pregunta',/^4/.test(await li.locator('input.num').inputValue())&&await li.locator('.son').count()==1);await foto('c');
console.log('fallas',mal);await b.close()})().catch(e=>{console.log('CAYO',e.message.slice(0,500));process.exit(1)});
