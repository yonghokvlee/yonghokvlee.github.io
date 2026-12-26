#!/bin/sh
# Corre las cuatro partes a la vez y junta el resultado. Uso: sh tests/quince.sh [v]
cd "$(dirname "$0")/.." && T=$(mktemp -d) && for i in 1 2 3 4; do PARTE=$i/4 node tests/quince.mjs > "$T/$i" & done; wait
cat "$T"/* | node -e '
const l=require("fs").readFileSync(0,"utf8").trim().split("\n").map(JSON.parse).sort((a,b)=>a.min-b.min),m=l.map(x=>x.min),lib=l.filter(x=>!x.corto),p={};l.forEach(x=>p[x.por]=(p[x.por]||0)+1);
for(const x of l)console.log(x.min.toFixed(1).padStart(5),"min",x.n,"|",x.por,"| nuevas",x.nuevas,"repetidas",x.rep,process.argv[1]?JSON.stringify(x.hechas):"",x.err.length?"ERROR "+x.err[0]:"");
console.log("mediana",m[m.length>>1].toFixed(1),"min | con tiempo libre:",lib.filter(x=>x.min>=15).length+"/"+lib.length,"llegan a 15 min | motivos",JSON.stringify(p));
console.log("NOTA 15 MIN:",(100*lib.reduce((a,x)=>a+Math.min(1,x.min/15),0)/lib.length).toFixed(1));' "$1"; rm -r "$T"
