# 실제로 흔하지만 앞의 생성기에 없던 서류: 과테말라 전자계산서(FEL), 두 줄 영수증, 항목형 양식, 도장 찍힌 계산서, 품명이 줄 바뀐 명세, 영어 발주서
import random,json,sys,os
src=open('/tmp/w/docs/gen.py').read().split("docs=[]")[0]
exec(src)
docs=[]; MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
W=['Coca Cola 2L','Arroz 5 lb','Aceite 800ml','Frijol negro lb','Jabón Protex','Papel higiénico 12u','Pan sandwich','Leche entera 1L','Café molido 400g','Azúcar 2.5kg','Huevos cartón 30','Cloro galón']
SHOP=['Supertienda La Torre','Despensa Familiar','Abarrotería San Juan']
css3=css+'.f{font-size:16px}.f td,.f th{padding:7px 6px}.st{position:absolute;border:5px solid rgba(180,30,40,.55);color:rgba(180,30,40,.55);font-size:44px;font-weight:700;padding:6px 22px;transform:rotate(-14deg);left:45%;top:300px}.kv div{padding:9px 0;border-bottom:1px dotted #888}'
def add(k,html,cols,types,rows,c=css3): docs.append(dict(id=f'd{len(docs):02d}',kind=k,html=html,css=c,cols=cols,types=types,rows=rows,hand=False,ko=False))
for i in range(4):
    d,m,y=date(); iso=f'{y}-{m:02d}-{d:02d}'; p=R.choice(prov); no=str(R.randint(10**8,4*10**9)); rows=[];G=[];T=0
    for j,t in enumerate(R.sample(item,R.randint(1,6))):
        q=R.randint(1,300);u=round(R.uniform(1,400),2);a=round(q*u+1e-9,2);T+=a
        rows.append([j+1,R.choice(['Bien','Servicio']),q,t,m2(u),'0.00','0.00',m2(a),f'IVA {a-a/1.12:.6f}']);G.append([iso,no,p,t,q,u,a])
    H=['#No','B/S','Cantidad','Descripcion','P. Unitario con IVA (Q)','Descuentos (Q)','Otros Descuentos(Q)','Total (Q)','Impuestos']
    html=f'<div class="p"><div class=m><div><h1>{p}</h1>NIT Emisor: {R.randint(1000000,99999999)}<br>{R.randint(1,20)} CALLE {R.randint(1,9)}-{R.randint(10,99)} ZONA {R.randint(1,18)}, GUATEMALA<br>NIT Receptor: 7654321<br>Nombre Receptor: CONFECCIONES DEL VALLE, S.A.</div><div>FACTURA<br><b>NÚMERO DE AUTORIZACIÓN:</b><br>{"%08X-%04X-4%03X-%04X-%012X"%(R.getrandbits(32),R.getrandbits(16),R.getrandbits(12),R.getrandbits(16),R.getrandbits(48))}<br>Serie: {"%08X"%R.getrandbits(32)} Número de DTE: {no}<br>Fecha y hora de emisión: {d:02d}-{MES[m-1]}-{y} {R.randint(8,18):02d}:{R.randint(10,59)}:{R.randint(10,59)}<br>Moneda: GTQ</div></div><div class=f>'+tb('b',H,rows,{2,4,5,6,7},extra=f'<tr><td></td><td></td><td></td><td>TOTALES:</td><td></td><td class=n>0.00</td><td class=n>0.00</td><td class=n>{m2(T)}</td><td>IVA {T-T/1.12:.6f}</td></tr>')+'</div><p>* Sujeto a pagos trimestrales ISR</p></div>'
    add('fel',html,['Fecha','Factura','Proveedor','Descripción','Cantidad','Precio unitario','Total'],['date','text','text','text','number','number','number'],G)
for i in range(4):
    d,m,y=date(); iso=f'{y}-{m:02d}-{d:02d}'; no=str(R.randint(10000,999999)); L='';G=[];T=0
    for t in R.sample(W,R.randint(3,9)):
        q=R.randint(1,12);u=round(R.uniform(3,90),2);a=round(q*u+1e-9,2);T+=a; G.append([iso,no,t,q,u,a])
        L+=f'<div>{t.upper() if i%2 else t}</div><div style="display:flex;justify-content:space-between;padding-left:24px"><span>{q} {"x" if i<2 else "X"} {m2(u)}</span><span>{m2(a)}</span></div>'
    html=f'<div class="p t"><div style="text-align:center"><b>{R.choice(SHOP).upper()}</b><br>{R.randint(1,20)} Calle {R.randint(1,9)}-{R.randint(10,99)} Zona {R.randint(1,18)}<br>Ticket: {no}<br>{d:02d}/{m:02d}/{y} {R.randint(8,18):02d}:{R.randint(10,59)}</div><hr>{L}<hr><div style="display:flex;justify-content:space-between"><b>TOTAL</b><b>Q{m2(T)}</b></div><div style="display:flex;justify-content:space-between"><span>EFECTIVO</span><span>Q{m2(T+20)}</span></div><div style="display:flex;justify-content:space-between"><span>CAMBIO</span><span>Q20.00</span></div><p style="text-align:center">Gracias por su compra</p></div>'
    add('super',html,['Fecha','Ticket','Producto','Cantidad','Precio unitario','Total'],['date','text','text','number','number','number'],G)
for i in range(4):
    d,m,y=date(); iso=f'{y}-{m:02d}-{d:02d}'; no=str(R.randint(10**6,10**8)); n=R.choice(name); cta=f'{R.randint(10,99)}-{R.randint(1000,9999)}-{R.randint(1000,9999)}'; a=round(R.uniform(50,20000),2)
    K=[('Fecha',f'{d:02d}/{m:02d}/{y}'),(R.choice(['Boleta No.','No. de boleta']),no),('Nombre',n),('Cuenta',cta),('Monto','Q '+m2(a))]
    if i%2: html='<div class=p><h1>Boleta de depósito</h1><table class=b>'+''.join(f'<tr><td>{k}</td><td>{v}</td></tr>' for k,v in K)+'</table><p>Firma: ____________</p></div>'
    else: html='<div class=p><h1>Comprobante de pago</h1><div class=kv>'+''.join(f'<div>{k}: <b>{v}</b></div>' for k,v in K)+'</div></div>'
    add('ficha',html,['Fecha','Boleta','Nombre','Cuenta','Monto'],['date','text','text','text','number'],[[iso,no,n,cta,a]])
for i in range(4):
    d,m,y=date(); iso=f'{y}-{m:02d}-{d:02d}'; p=R.choice(prov); no=f'{R.choice("ABC")}-{R.randint(1000,99999)}'; rows=[];G=[];T=0
    for t in R.sample(item,R.randint(4,8)):
        q=R.randint(1,900);u=round(R.uniform(.5,300),2);a=round(q*u+1e-9,2);T+=a; rows.append([q,t,m2(u),m2(a)]);G.append([iso,no,p,t,q,u,a])
    html=f'<div class=p style="position:relative"><h1>{p}</h1><div class=m><div>Factura No. <b>{no}</b></div><div>Fecha: {d:02d}/{m:02d}/{y}</div></div>'+tb('b',['Cantidad','Descripción','P. Unitario','Total'],rows,{0,2,3},extra=f'<tr><td></td><td><b>TOTAL</b></td><td></td><td class=n>{m2(T)}</td></tr>')+f'<div class=st style="top:{R.randint(210,330)}px;left:{R.randint(25,60)}%">{R.choice(["RECIBIDO","PAGADO","CANCELADO"])}</div></div>'
    add('sello',html,['Fecha','Factura','Proveedor','Descripción','Cantidad','Precio unitario','Total'],['date','text','text','text','number','number','number'],G)
for i in range(4):
    d,m,y=date(); iso=f'{y}-{m:02d}-{d:02d}'; no=f'{R.randint(1000,99999)}'; rows=[];G=[]
    for t in R.sample(item,R.randint(4,8)):
        q=R.randint(1,900);c=f'{R.choice("ABH")}{R.randint(1000,9999)}'; L=t+R.choice([' para máquina plana industrial',' color según muestra aprobada','',' caja de 24 unidades surtido']); rows.append([c,L,q]);G.append([iso,no,c,L,q])
    html=f'<div class=p><h1>Nota de envío</h1><div class=m><div>Envío No. {no}</div><div>Fecha: {d:02d}/{m:02d}/{y}</div></div>'+tb(R.choice(['b','l']),['Código','Descripción','Cantidad'],rows,{2}).replace('<table ','<table style="width:640px" ').replace('<th class="">Descripción','<th style="width:300px">Descripción')+'</div>'
    add('dos-lineas',html,['Fecha','Documento','Código','Descripción','Cantidad'],['date','text','text','text','number'],G)
for i in range(4):
    d,m,y=date(); iso=f'{y}-{m:02d}-{d:02d}'; po=str(R.randint(100000,9999999)); rows=[];G=[];T=0
    for j in range(R.randint(3,8)):
        s=f'{R.choice(["ST","KN","W"])}{R.randint(1000,99999)}';c=R.choice(['Black','Heather Grey','Navy','White','Red']);q=R.randint(50,9000);u=round(R.uniform(1,30),2);a=round(q*u+1e-9,2);T+=a
        rows.append([s,c,f'{q:,}','$'+m2(u),'$'+m2(a)]);G.append([iso,po,s,c,q,u,a])
    MN=['January','February','March','April','May','June','July','August','September','October','November','December']
    html=f'<div class=p><h1>PURCHASE ORDER</h1><div class=m><div>PO Number: <b>{po}</b><br>Vendor: Confecciones Demo</div><div>Order Date: {MN[m-1]} {d}, {y}</div></div>'+tb(R.choice(['b','l']),['Style','Color','Qty','Unit Cost','Ext. Amount'],rows,{2,3,4},extra=f'<tr><td><b>Total</b></td><td></td><td></td><td></td><td class=n>${m2(T)}</td></tr>')+'</div>'
    add('po-en',html,['Fecha','PO No.','Style','Color','Qty','Precio unitario','Total'],['date','text','text','text','number','number','number'],G)
json.dump([{k:v for k,v in d.items() if k not in('html','css')} for d in docs],open(out+'/truth.json','w'),ensure_ascii=False)
for d in docs: open(f'{out}/{d["id"]}.html','w').write(f'<meta charset=utf8><style>{d["css"]}</style>'+d['html'])
