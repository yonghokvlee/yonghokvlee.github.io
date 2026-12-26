# 샘플 서류 24장: 정답(JSON) + 인쇄/손글씨 HTML -> 이미지 -> 폰 사진처럼 변형
import random, json, sys, os
seed=int(sys.argv[1]); out=sys.argv[2]; os.makedirs(out,exist_ok=True); R=random.Random(seed)
F='/tmp/w/fonts/'
css='''@font-face{font-family:NG;src:url(file://%snanum-gothic/files/nanum-gothic-korean-400-normal.woff2)}@font-face{font-family:NGL;src:url(file://%snanum-gothic/files/nanum-gothic-latin-400-normal.woff2)}
@font-face{font-family:Cav;src:url(file://%scaveat/files/caveat-latin-400-normal.woff2)}@font-face{font-family:Pat;src:url(file://%spatrick-hand/files/patrick-hand-latin-400-normal.woff2)}
@font-face{font-family:Pen;src:url(file://%snanum-pen-script/files/nanum-pen-script-korean-400-normal.woff2)}@font-face{font-family:PenL;src:url(file://%snanum-pen-script/files/nanum-pen-script-latin-400-normal.woff2)}
body{margin:0;width:1100px;background:#fff;color:#1a1a1a;font:21px/1.3 Carlito,NGL,NG}.p{padding:56px}h1{font-size:34px;margin:0 0 6px}table{border-collapse:collapse;width:100%%;margin-top:22px}td,th{padding:9px 10px;text-align:left}
.b td,.b th{border:1.5px solid #333}.l th{border-bottom:2px solid #333}.l td{border-bottom:1px solid #ccc}.n{text-align:right!important}.m{display:flex;justify-content:space-between;gap:30px;margin-top:14px}
.t{font-family:"DejaVu Sans Mono",NG;font-size:19px;width:560px;margin:auto}.h1 .w{font-family:Cav;font-size:32px;color:#1c2f86}.h2 .w{font-family:Pat;font-size:27px;color:#222}.h3 .w{font-family:PenL,Pen;font-size:33px;color:#1c2f86}'''%((F,)*6)
prov=['Textiles San José, S.A.','Hilos y Botones Maya','Distribuidora El Quetzal','Comercial Peña','Importadora Xelajú','Zíperes de Centroamérica']
item=['Hilo poliéster 40/2 negro','Botón 18L blanco','Zíper nylon 7"','Etiqueta tejida talla M','Elástico 1/2 pulgada','Caja corrugada 60x40','Bolsa plástica 12x16','Tela jersey 180g azul','Aguja DBx1 #11','Cinta adhesiva 2"','Entretela fusionable','Hilo spun 30/3 beige','Papel para trazo 72"','Tijera industrial 10"']
kitem=['폴리에스터 재봉사 40/2','단추 18L 흰색','나일론 지퍼 7인치','직조 라벨 M','고무줄 12mm','골판지 박스','비닐 포장지','저지 원단 180g','미싱 바늘 11호','접착 심지']
name=['María López','José Ajanel','Ana Tzoc','Luis Pérez','Carmen Xol','Pedro Chávez','Rosa Gómez','Mario Caal','Lucía Ramírez','Hugo Cojulún']
m2=lambda x:f'{x:,.2f}'
def date(): 
    d=R.randint(1,28);m=R.randint(1,12);return d,m,2026
def tb(cls,H,rows,num,w=False,extra=''):
    s=f'<table class="{cls}"><tr>'+''.join(f'<th class="{"n" if i in num else ""}">{h}</th>' for i,h in enumerate(H))+'</tr>'
    for r in rows: s+='<tr>'+''.join(f'<td class="{"n" if i in num else ""}"><span class="w">{c}</span></td>' for i,c in enumerate(r))+'</tr>'
    return s+extra+'</table>'
docs=[]
def add(kind,html,cols,types,rows,hand=False,ko=False): docs.append(dict(id=f'd{len(docs):02d}',kind=kind,html=html,cols=cols,types=types,rows=rows,hand=hand,ko=ko))
def factura(b,cur='Q',n=None):
    d,m,y=date(); no=f'{R.choice("ABCDEF")}{R.randint(100,999)}-{R.randint(10000,99999)}'; p=R.choice(prov); its=R.sample(item,n or R.randint(4,9)); L=[];T=0;G=[]
    for t in its:
        q=R.choice([R.randint(1,60),R.randint(100,4800)]);u=round(R.uniform(.35,180),2);a=round(q*u+1e-9,2);T+=a;L.append((f'{q:,}',t,m2(u),m2(a)))
        G.append([f'{y}-{m:02d}-{d:02d}',no,p,t,q,u,a])
    H=f'<div class=p><h1>{p}</h1><div>NIT {R.randint(1000000,99999999)}-{R.randint(0,9)} &nbsp; Zona {R.randint(1,18)}, Guatemala</div><div class=m><div><b>FACTURA</b> No. {no}</div><div>Fecha: {d:02d}/{m:02d}/{y}</div></div><div>Cliente: Confecciones del Valle, S.A.</div>'
    H+=tb(b,['Cantidad','Descripción','Precio unitario','Total'],L,{0,2,3},extra=f'<tr><td></td><td></td><td class=n><b>TOTAL {cur}</b></td><td class=n><b>{m2(T)}</b></td></tr>')+'</div>'
    add('factura',H,['Fecha','Factura','Proveedor','Descripción','Cantidad','Precio unitario','Total'],['date','text','text','text','number','number','number'],G)
def recibo():
    d,m,y=date(); no=str(R.randint(10000,999999)); L=[];G=[];T=0
    for t in R.sample(item,R.randint(3,6)):
        q=R.randint(1,12);u=round(R.uniform(2,90),2);a=round(q*u,2);T+=a;L.append((str(q),t[:18],m2(a)));G.append([f'{y}-{m:02d}-{d:02d}',no,t[:18],q,a])
    H=f'<div class="p t"><center><b>FERRETERÍA LA UNIÓN</b><br>6a Avenida 12-31 Zona 1<br>Ticket {no}<br>{d:02d}/{m:02d}/{y}</center>'+tb('',['Cant','Producto','Importe'],L,{0,2},extra=f'<tr><td></td><td><b>TOTAL</b></td><td class=n><b>Q{m2(T)}</b></td></tr>')+'<br><center>¡Gracias por su compra!</center></div>'
    add('ticket',H,['Fecha','Ticket','Producto','Cantidad','Importe'],['date','text','text','number','number'],G)
def packing():
    L=[];G=[];d,m,y=date()
    for k in range(R.randint(8,14)):
        po=f'00{R.randint(10000,99999)}';st=f'UA{R.randint(1300000,1399999)}';c=R.choice(['BLACK','WHITE','NAVY','STEEL','RED']);z=R.choice(['S','M','L','XL','2XL']);q=R.randint(24,4800);ct=max(1,q//48);w=round(ct*R.uniform(6,14),1)
        L.append((po,st,c,z,f'{q:,}',ct,w));G.append([po,st,c,z,q,ct,w])
    add('packing','<div class=p><h1>PACKING LIST</h1><div>Date: %02d/%02d/%d</div>'%(d,m,y)+tb('b',['PO No.','Style','Color','Size','Qty','Cartons','Gross kg'],L,{4,5,6})+'</div>',['PO No.','Style','Color','Size','Qty','Cartons','Gross kg'],['text','text','text','text','number','number','number'],G)
def horas(h):
    L=[];G=[];d,m,y=date()
    for k,nm in enumerate(R.sample(name,R.randint(5,9))):
        a=R.choice([8,8,8,7.5,6]);b=R.choice([0,1,2,2.5,3]);p=R.randint(180,960);L.append((nm,a,b,p));G.append([nm,a,b,p])
    add('mano-horas',f'<div class="p {h}"><h1>Reporte diario de producción</h1><div>Línea: <span class=w>{R.randint(1,20)}</span> &nbsp;&nbsp; Fecha: <span class=w>{d}/{m}/{y}</span></div>'+tb('b',['Nombre','Horas','Extras','Piezas'],L,{1,2,3})+'</div>',['Nombre','Horas','Extras','Piezas'],['text','number','number','number'],G,hand=True)
def korean(h=''):
    d,m,y=date();L=[];G=[];T=0
    for k,t in enumerate(R.sample(kitem,R.randint(4,8))):
        q=R.randint(5,3000);u=R.choice([50,120,350,480,1200,2500,8900]);a=q*u;T+=a;L.append((k+1,t,f'{q:,}',f'{u:,}',f'{a:,}'));G.append([f'{y}-{m:02d}-{d:02d}',t,q,u,a])
    add('ko-mano' if h else 'ko',f'<div class="p {h}" style="font-family:NGL,NG"><h1 style="text-align:center">거 래 명 세 서</h1><div class=m><div>공급자: 대한부자재</div><div>일자: {y}년 {m}월 {d}일</div></div>'+tb('b',['No','품명','수량','단가','금액'],L,{0,2,3,4},extra=f'<tr><td></td><td>합계</td><td></td><td></td><td class=n>{T:,}</td></tr>')+'</div>',['일자','품명','수량','단가','금액'],['date','text','number','number','number'],G,hand=bool(h),ko=True)
def inventario():
    L=[];G=[]
    for k in range(R.randint(14,22)):
        c=f'{R.choice(["MP","TL","AV"])}-{R.randint(100,999)}';t=R.choice(item);s=R.randint(0,12000);e=R.randint(0,900);o=R.randint(0,min(900,s+e));L.append((c,t,f'{s:,}',e,o,f'{s+e-o:,}'));G.append([c,t,s,e,o,s+e-o])
    add('inventario','<div class=p style="font-size:18px"><h1>Inventario de bodega</h1>'+tb('l',['Código','Artículo','Inicial','Entradas','Salidas','Final'],L,{2,3,4,5})+'</div>',['Código','Artículo','Inicial','Entradas','Salidas','Final'],['text','text','number','number','number','number'],G)
for i in range(4): factura('l' if i%2 else 'b')
for i in range(3): recibo()
for i in range(4): packing()
for i in range(3): inventario()
for h in ['h1','h1','h2','h2','h3']: horas(h)
for i in range(3): korean()
for i in range(2): korean('h3')
json.dump([{k:v for k,v in d.items() if k!='html'} for d in docs],open(out+'/truth.json','w'),ensure_ascii=False)
for d in docs: open(f'{out}/{d["id"]}.html','w').write(f'<meta charset=utf8><style>{css}</style>'+d['html'])
