# 세 번째 묶음: 은행 내역, 제목 없는 표, 한국 영수증과 세금계산서, 옆으로 찍은 계산서, 요일별 근무표, 항목이 두 칸씩 나란한 양식
import random,json,sys,os
src=open('/tmp/w/docs/gen.py').read().split("docs=[]")[0]
exec(src)
docs=[]
def add(k,html,cols,types,rows,ko=False,giro=0): docs.append(dict(id=f'd{len(docs):02d}',kind=k,html=html,css=css+'.f{font-size:17px}',cols=cols,types=types,rows=rows,hand=False,ko=ko,giro=giro))
def fila(k): return [R.randint(1,900),round(R.uniform(.5,300),2)]
for i in range(4):
    sal=round(R.uniform(5000,90000),2);rows=[];G=[];d=1;m=R.randint(1,12)
    for j in range(R.randint(5,11)):
        d=min(28,d+R.randint(0,3));c=R.choice(['DEPOSITO EFECTIVO','PAGO TARJETA','TRANSF. ACH','CHEQUE PAGADO','RETIRO CAJERO','NOTA DE CREDITO','PAGO PLANILLA']);doc=str(R.randint(10000,9999999));x=round(R.uniform(20,9000),2);cr=R.random()<.45
        sal=round(sal+(x if cr else -x),2);rows.append([f'{d:02d}/{m:02d}/2026',doc,c,'' if cr else m2(x),m2(x) if cr else '',m2(sal)]);G.append([f'2026-{m:02d}-{d:02d}',doc,c,'' if cr else x,x if cr else '',sal])
    html=f'<div class=p><h1>Banco Industrial</h1><div class=m><div>Estado de cuenta monetaria<br>Cuenta: {R.randint(10,99)}-{R.randint(100000,999999)}-{R.randint(0,9)}</div><div>Período: 01/{m:02d}/2026 al 28/{m:02d}/2026</div></div>'+tb(R.choice(['b','l']),['Fecha',R.choice(['Documento','No. Doc.','Referencia']),'Descripción',R.choice(['Débito','Cargos']),R.choice(['Crédito','Abonos']),'Saldo'],rows,{3,4,5})+'</div>'
    add('banco',html,['Fecha','Documento','Descripción','Débito','Crédito','Saldo'],['date','text','text','number','number','number'],G)
for i in range(4):
    rows=[];G=[]
    for t in R.sample(item,R.randint(4,8)):
        q,u=fila(0);a=round(q*u+1e-9,2);rows.append([q,t,m2(u),m2(a)]);G.append([t,q,u,a])
    html='<div class=p>'+tb(R.choice(['b','l','']),['','','',''],rows,{0,2,3}).replace('<tr><th class="n"></th><th class=""></th><th class="n"></th><th class="n"></th></tr>','')+'</div>'
    add('sin-titulo',html,['Descripción','Cantidad','Precio unitario','Total'],['text','number','number','number'],G)
KW=['서울우유 1L','신라면 5입','삼다수 2L','햇반 210g','참치캔 100g','키친타월 4롤','계란 30구','양파 1.5kg','두부 300g','맥심 커피 100입']
for i in range(4):
    d,m,y=date();rows='';G=[];T=0
    for t in R.sample(KW,R.randint(3,8)):
        q=R.randint(1,9);u=R.randint(8,250)*100;a=q*u;T+=a;G.append([f'{y}-{m:02d}-{d:02d}',t,u,q,a]);rows+=f'<tr><td>{t}</td><td class=n>{u:,}</td><td class=n>{q}</td><td class=n>{a:,}</td></tr>'
    html=f'<div class="p t" style="font-family:NG"><div style="text-align:center"><b>{R.choice(["한인마트 과테말라","우리마트","GS25 역삼점"])}</b><br>대표자: 김한국 &nbsp; TEL: 02-555-{R.randint(1000,9999)}<br>[판매일] {y}-{m:02d}-{d:02d} {R.randint(8,21):02d}:{R.randint(10,59)}</div><table><tr><th>상품명</th><th class=n>단가</th><th class=n>수량</th><th class=n>금액</th></tr>{rows}</table><hr><table style="margin:0"><tr><td>과세물품가액</td><td class=n>{round(T/1.1):,}</td></tr><tr><td>부 가 세</td><td class=n>{T-round(T/1.1):,}</td></tr><tr><td><b>합 계</b></td><td class=n><b>{T:,}</b></td></tr></table><p style="text-align:center">감사합니다</p></div>'
    add('ko-ticket',html,['날짜','품명','단가','수량','금액'],['date','text','number','number','number'],G,ko=True)
for i in range(4):
    d,m,y=date();p=R.choice(prov);no=f'{R.choice("ABC")}-{R.randint(1000,99999)}';rows=[];G=[];T=0
    for t in R.sample(item,R.randint(4,8)):
        q,u=fila(0);a=round(q*u+1e-9,2);T+=a;rows.append([q,t,m2(u),m2(a)]);G.append([f'{y}-{m:02d}-{d:02d}',no,p,t,q,u,a])
    html=f'<div class=p><h1>{p}</h1><div class=m><div>Factura No. <b>{no}</b></div><div>Fecha: {d:02d}/{m:02d}/{y}</div></div>'+tb('b',['Cantidad','Descripción','P. Unitario','Total'],rows,{0,2,3},extra=f'<tr><td></td><td><b>TOTAL</b></td><td></td><td class=n>{m2(T)}</td></tr>')+'</div>'
    add('girada',html,['Fecha','Factura','Proveedor','Descripción','Cantidad','Precio unitario','Total'],['date','text','text','text','number','number','number'],G,giro=[90,180,270,90][i])
for i in range(4):
    rows=[];G=[];D=['Lunes','Martes','Miércoles','Jueves','Viernes']
    for n in R.sample(name,R.randint(4,9)):
        h=[R.choice([8,8,8,9,10,7.5,0]) for _ in D];rows.append([n]+[str(x) for x in h]+[f'{sum(h):g}']);G.append([n]+h+[sum(h)])
    html=f'<div class=p><h1>Control de horas</h1><div>Semana del {R.randint(1,20)} al {R.randint(21,28)} de {R.choice(["marzo","mayo","agosto"])} de 2026</div>'+tb('b',['Empleado']+D+['Total horas'],rows,{1,2,3,4,5,6})+'</div>'
    add('semana',html,['Empleado']+D+['Total horas'],['text']+['number']*6,G)
for i in range(4):
    d,m,y=date();n=R.choice(name);no=str(R.randint(1000,99999));a=round(R.uniform(100,9000),2);c=R.choice(['Hilo','Transporte','Reparación de máquina','Alquiler de bodega'])
    html=f'<div class=p><h1>Recibo de caja</h1><table class=b><tr><td>Recibo No.</td><td>{no}</td><td>Fecha</td><td>{d:02d}/{m:02d}/{y}</td></tr><tr><td>Recibí de</td><td>{n}</td><td>Monto</td><td>Q {m2(a)}</td></tr><tr><td>Concepto</td><td>{c}</td><td>Forma de pago</td><td>{R.choice(["Efectivo","Cheque"])}</td></tr></table></div>'
    add('recibo-4',html,['Fecha','Recibo','Recibí de','Concepto','Monto'],['date','text','text','text','number'],[[f'{y}-{m:02d}-{d:02d}',no,n,c,a]])
json.dump([{k:v for k,v in d.items() if k not in('html','css')} for d in docs],open(out+'/truth.json','w'),ensure_ascii=False)
for d in docs: open(f'{out}/{d["id"]}.html','w').write(f'<meta charset=utf8><style>{d["css"]}</style>'+d['html'])
