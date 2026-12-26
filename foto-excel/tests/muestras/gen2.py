# 더 어려운 서류: 제목 낱말, 순서, 날짜 표기, 글꼴, 선, 빈칸, 도장, 통화 표시가 제각각. 정답 열 이름은 엑셀 쪽 이름
import random,json,sys,os,re
src=open('/tmp/w/docs/gen.py').read().split("docs=[]")[0]
exec(src)
MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
FONT=['Carlito','Caladea','FreeSans','FreeSerif','Inter','DejaVu Sans','"DejaVu Sans Mono"']
def fd(d,m,y): return R.choice([f'{d:02d}/{m:02d}/{y}',f'{d}-{m}-{y%100:02d}',f'{d} de {MES[m-1]} de {y}',f'{y}-{m:02d}-{d:02d}',f'{d:02d}-{MES[m-1][:3].upper()}-{y}',f'{d:02d}.{m:02d}.{y}'])
docs=[]
S={'q':['CANT.','Cant','Cantidad','QTY','Unidades','CANTIDAD'],'t':['DESCRIPCIÓN','Producto','Detalle','Concepto','Artículo','Descripción del producto'],'u':['P/U','Precio Unit.','P. UNITARIO','Precio','Valor unitario','Unit Price'],'a':['VALOR','TOTAL','Importe','Monto','Sub Total','Total Q'],'c':['CÓDIGO','Cod.','SKU','Ref.'],'k':['Color','COLOR'],'z':['Talla','SIZE','Medida']}
for i in range(24):
    d,m,y=date(); no=R.choice([str(R.randint(1000,9999999)),f'{R.choice("ABCDEF")}-{R.randint(100,99999)}',f'FAC-{y}-{R.randint(1,999):03d}']); p=R.choice(prov+['Almacén La Bendición','Hilos Guatemala, S.A.','Agencias Way','Telas y Más']); kind=R.choice('ABC'); cur=R.choice(['','','Q','Q ','$'])
    use=['q','t','u','a'] if kind=='A' else ['c','t','q','u','a'] if kind=='B' else ['c','k','z','q']
    order=use[:]; 
    if R.random()<.45: R.shuffle(order)
    rows=[];G=[];T=0
    for t in R.sample(item,R.randint(2,12)):
        q=R.choice([R.randint(1,99),R.randint(100,9999)]);u=round(R.uniform(.05,950),2);a=round(q*u+1e-9,2);T+=a;v={'q':(f'{q:,}' if R.random()<.7 else str(q)),'t':t if R.random()<.85 else t+' para máquina plana industrial','u':cur+m2(u),'a':cur+m2(a),'c':f'{R.choice(["A","TX","H"])}{R.randint(100,9999)}','k':R.choice(['Negro','Blanco','Azul marino','Rojo vino']),'z':R.choice(['S','M','L','XL','32','34','10-12'])}
        g={'q':q,'t':v['t'],'u':u,'a':a,'c':v['c'],'k':v['k'],'z':v['z']}; rows.append([v[x] for x in order]); G.append([f'{y}-{m:02d}-{d:02d}',no]+([p] if kind!='C' else [])+[g[x] for x in use])
    H=[R.choice(S[x]) for x in order]; num={k for k,x in enumerate(order) if x in 'qua'} if R.random()<.8 else set()
    lab=R.choice(['FACTURA No. ','Factura: ','ENVÍO No. ','Recibo No. ','Documento: ']); fl=R.choice(['Fecha: ','FECHA ','Fecha de emisión: ','Guatemala, '])
    meta=[f'<div>{lab}<b>{no}</b></div>',f'<div>{fl}{fd(d,m,y)}</div>',f'<div>Cliente: Confecciones del Valle, S.A.</div>',f'<div>NIT: {R.randint(1000000,99999999)}-{R.randint(0,9)}</div>']; R.shuffle(meta)
    box=R.random()<.3
    if box: meta=['<table class=b style="width:60%;margin:8px 0"><tr><td>'+re.sub('<[^>]+>','',lab).strip()+f'</td><td>{no}</td></tr><tr><td>Fecha</td><td>{fd(d,m,y)}</td></tr></table>']
    fs=R.choice([17,19,21,23]); css2=css+f'body{{font-family:{R.choice(FONT)}!important;font-size:{fs}px}}.z tr:nth-child(even){{background:#e8e8e8}}'
    cls=R.choice(['b','l','l z','','b z']); ex=''
    if 'a' in order and R.random()<.8:
        ai=order.index('a'); ex='<tr>'+''.join(f'<td class="{"n" if k in num else ""}">{("<b>"+R.choice(["TOTAL","Total Q","TOTAL A PAGAR"])+"</b>") if k==(0 if ai else len(order)-1) else cur+m2(T) if k==ai else ""}</td>' for k in range(len(order)))+'</tr>'
    html=f'<div class=p><h1>{p}</h1><div>{R.randint(1,20)} calle {R.randint(1,9)}-{R.randint(10,99)} zona {R.randint(1,18)}</div><div class={"m" if R.random()<.5 else "x"}>'+''.join(meta)+'</div>'+tb(cls,H,rows,num,extra=ex)+'<p>'+R.choice(['Gracias por su preferencia','Firma y sello: ________________','Sujeto a pagos trimestrales ISR',''])+'</p></div>'
    N={'q':'Cantidad','t':'Descripción','u':'Precio unitario','a':'Total','c':'Código','k':'Color','z':'Talla'}; TY={'q':'number','t':'text','u':'number','a':'number','c':'text','k':'text','z':'text'}
    docs.append(dict(id=f'd{i:02d}',kind='mix'+kind,html=html,css=css2,cols=['Fecha','Factura']+(['Proveedor'] if kind!='C' else [])+[N[x] for x in use],types=['date','text']+(['text'] if kind!='C' else [])+[TY[x] for x in use],rows=G,hand=False,ko=False))
json.dump([{k:v for k,v in d.items() if k not in('html','css')} for d in docs],open(out+'/truth.json','w'),ensure_ascii=False)
for d in docs: open(f'{out}/{d["id"]}.html','w').write(f'<meta charset=utf8><style>{d["css"]}</style>'+d['html'])
