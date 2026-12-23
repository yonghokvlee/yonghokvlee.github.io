// Copia los dibujos de Phosphor Icons (MIT). Antes: npm pack @phosphor-icons/core y descomprimir. Uso: node scripts/dibujos.mjs src/iconos.ts <carpeta assets>
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const P = `${process.argv[3]}/`;
const dato=(n,e)=>{const f=`${P}${e}/${n}${e==='regular'?'':'-'+e}.svg`; if(!existsSync(f)) throw n; const s=readFileSync(f,'utf8'); return [...s.matchAll(/ d="([^"]+)"/g)].map(x=>x[1]).join(' ');};
const ui={sigue:'caret-right',atras:'arrow-left',x:'x',si:'check',llama:['flame','fill'],carpa:'tent',ajustes:'sliders-horizontal',rayo:'lightning',gente:'users-three',hoja:'exam',lista:'mountains'};
const h={coffee:'coffee-bean',plant:'plant',food:'avocado',ruins:'bridge',sign:'signpost',people:'users-three',wind:'wind',echo:'megaphone-simple',tree:'tree-evergreen',hexagon:'hexagon',map:'map-trifold',tent:'tent',shell:'spiral',mountains:'mountains',campfire:'campfire',ear:'ear',chips:'package',snow:'thermometer-cold',feather:'feather',pot:'cooking-pot',lightning:'cloud-lightning',sun:'sun-horizon',pizza:'pizza',rock:'polygon',egg:'egg',diamond:'diamonds-four',water:'waves',fire:'fire',city:'buildings',ant:'bug',bird:'bird',flower:'flower-lotus',moon:'moon-stars'};
let o="/** Phosphor Icons (https://github.com/phosphor-icons/core), licencia MIT. Copiados con scripts/dibujos.mjs. Cuadro de 256 × 256. */\nexport const I = {\n";
for(const [k,v] of Object.entries(ui)) o+=`  ${k}: '${Array.isArray(v)?dato(...v):dato(v,'bold')}',\n`;
o+="};\n/** Lo que aparece en el camino. */\nexport const DIBUJOS: Record<string, string> = {\n"; const falta=[];
for(const [k,v] of Object.entries(h)) try{o+=`  ${k}: '${dato(v,'fill')}',\n`}catch{falta.push(v)}
o+="};\n"; if(falta.length){console.log('falta',falta);process.exit(1)} writeFileSync(process.argv[2],o); console.log(o.length);
