# 현장 서류의 모양만 흉내 낸 가짜 자료: 합쳐진 칸과 사이즈 열, 줄 기호, 여러 줄 칸, 손글씨 체크 표시, 한 제목에 값 여러 개. 이름과 번호는 모두 지어냈다
# python3 gen5.py 시드 폴더
import random,sys,json,os
R=random.Random(int(sys.argv[1])); D=sys.argv[2]; os.makedirs(D,exist_ok=True); docs=[]; F='/tmp/w/fonts/'
FF=f"@font-face{{font-family:MH;src:url({F}patrick-hand/files/patrick-hand-latin-400-normal.woff2)}}@font-face{{font-family:KR;src:url({F}noto-sans-kr/files/noto-sans-kr-korean-400-normal.woff2)}}"
CSS=FF+"body{margin:0;background:#fff}.p{width:1040px;padding:34px 30px;font:17px Carlito,Inter,KR,sans-serif}h1{font-size:25px;margin:0 0 6px}table{border-collapse:collapse;width:100%;margin-top:14px}td,th{border:1px solid #333;padding:4px 7px;text-align:center}th{background:#ddd}.i td{text-align:left;vertical-align:top}.o th{background:#222;color:#fff}.m{font:30px MH;color:#24337a}.g{background:#ddd}"
def add(k,html,cols,rows,giro=0):
    i=f'e{len(docs):02d}'; docs.append(dict(id=i,kind=k,cols=cols,rows=rows,giro=giro)); open(f'{D}/{i}.html','w').write(f'<meta charset=utf-8><style>{CSS}</style><div class="p">{html}</div>')
tr=lambda c,t='td':'<tr>'+''.join(f'<{t}>{x}</{t}>' for x in c)+'</tr>'
NOM='Rosa Elena,Mario René,Lucía,Óscar Iván,Berta Alicia,Hugo Leonel,Silvia,Édgar,Nora Isabel,Julio'.upper().split(','); APE='Cumes Batz,Sandoval Ruano,Xicay Tun,Paredes Mijangos,Chávez Lima,Barrios Coc,Quintana Sosa,Mejicanos Paz'.upper().split(',')
nom=lambda:R.choice(NOM)+' '+R.choice(APE); dia=lambda:f'{R.randint(1,28)}-{R.choice(["mar","abr","jul","sep"])}'
for z in range(2):
    # A 합쳐진 모델 칸, 빈 사이즈 열, 걸쳐 쓴 메모
    TS=['S','M','L','XL','2XL']; cols=['No.','MODELO','PEDIDO','ENTREGA','COLOR',*TS,'ESTADO']; rows=[]; h=tr(cols,'th'); n=0
    for g in R.sample([1,1,2,3,4,5,6],5):
        mod=str(R.randint(700000,799999))
        for j in range(g):
            n+=1; r=[str(n),mod,str(R.randint(81000000,81999999)),dia(),R.choice(['ROJO','AZUL','VERDE','GRIS'])]; nota=n==4; r+=(['PENDIENTE DE REVISAR','','','',''] if nota else ['ok','','','','']); r+=['ok' if not nota else str(R.randint(100,400))]; rows.append(r)
            h+='<tr><td>'+r[0]+'</td>'+(f'<td rowspan={g} class=g><b>{mod}</b></td>' if j==0 else '')+''.join(f'<td>{x}</td>' for x in r[2:5])+(f'<td colspan=4 style="text-align:left">{r[5]}</td><td></td>' if nota else ''.join(f'<td>{x}</td>' for x in r[5:10]))+f'<td><b>{r[10]}</b></td></tr>'
    add('combinada',f'<h1>PENDIENTES POR PEDIDO</h1>Panadería La Espiga, S.A.<table>{h}</table>',cols,rows)
    # B 옆으로 누운 표, 줄 기호
    cols=['No.','RUTA','CODIGO','NOMBRE','PUESTO','INGRESO']; rows=[[str(20+i),f'{R.choice("KTR")}{R.randint(1,9)}',str(R.randint(30000,39999)),nom(),R.choice(['PILOTO','AUXILIAR']),f'{R.randint(1,28):02d}-{R.randint(1,12):02d}-25'] for i in range(16)]
    add('claves','<table>'+tr(cols,'th')+''.join(map(tr,rows))+'</table>',cols,rows,90 if z else 0)
    # C 한 칸에 여러 줄, 세 언어
    cols=['No.','Área','항목','Resultado','Comentario','코멘트','상태']; B=[('Bodega central','창고 정리','Cumple en parte','The shelves near the door must be labeled before the next visit','문 옆 선반에 이름표를 붙여야 함'),('Área de hornos','온도 기록','No cumple','Temperature logs were not signed by the shift leader every day','온도 기록에 매일 서명이 없음'),('Entrega y rutas','배송 확인','Cumple en parte','Drivers need a copy of the delivery note for each customer','기사마다 납품서 사본이 필요함'),('Limpieza general','청소 일지','Cumple','The cleaning log is complete but the dates are hard to read','청소 일지는 있으나 날짜가 흐림'),('Control de compras','구매 기록','No cumple','Invoices must be attached to the monthly purchase report','월 구매 보고서에 계산서를 붙여야 함'),('Seguridad','비상구 표시','Cumple en parte','The emergency exit sign is missing on the second floor','이층 비상구 표시가 없음'),('Capacitación','교육 계획','Cumple en parte','The training plan does not show who attended each session','교육마다 누가 들었는지 적지 않음')]; R.shuffle(B)
    rows=[[str(i+1),*b,'대기'] for i,b in enumerate(B)]
    add('bloques','<h1>PLAN DE MEJORA</h1><table class="i o"><col width=5%><col width=12%><col width=11%><col width=13%><col width=27%><col width=24%><col width=8%>'+tr(cols,'th')+''.join('<tr style="height:112px">'+''.join(f'<td>{x}</td>' for x in r)+'</tr>' for r in rows)+'</table>',cols,rows)
    # D 손글씨, 위와 같음 표시, 사이즈
    cols=['CANTIDAD','DESCRIPCION','COLOR','TALLA']; it,co=R.choice([('Delantal cocina','Azul marino'),('Gorra panadero','Blanco')]); rows=[[str(R.randint(12,2900)),it,co,s] for s in ['S','M','L','XL','2XL']]
    h=tr(cols,'th')+''.join('<tr>'+''.join(f'<td class=m>{x if i==0 or k in (0,3) else "✓"}</td>' for k,x in enumerate(r))+'</tr>' for i,r in enumerate(rows))+('<tr>'+'<td>&nbsp;</td>'*4+'</tr>')*3
    add('mano',f'<h1>NOTA DE ENVÍO</h1>Panadería La Espiga, S.A.<table>{h}</table>',cols,rows)
    # E 제목 하나에 값이 여러 칸
    cols=['No.','CODIGO','NOMBRE','ZONA A CARGO']; rows=[]; h='<tr>'+''.join(f'<th>{x}</th>' for x in cols[:3])+'<th colspan=3>ZONA A CARGO</th></tr>'
    for i in range(12):
        s=[f'{R.choice("KTR")}{R.randint(1,9)}' for _ in range(R.randint(1,3))]; r=[str(i+1),str(R.randint(30000,39999)),nom()]; rows.append(r+[' '.join(s)]); h+=tr(r+s+['']*(3-len(s)))
    add('encargados',f'<h1>ENCARGADOS POR ZONA</h1>Versión 3 / Actualizado: 15-08-2025<table>{h}</table>',cols,rows)
json.dump(docs,open(D+'/truth.json','w'),ensure_ascii=False)
